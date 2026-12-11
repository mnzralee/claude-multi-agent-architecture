# Cluster design doctrine

Principles for designing and changing a small production cluster: a containerd-based Kubernetes distribution with embedded etcd, on a WireGuard mesh, with replicated block storage. Each principle says what to check, so a design can be tested against it. Where a project document or ADR already decided something, cite it; that decision stands until the owner changes it (`.claude/rules/anti-entropy.md` rule 3).

## 1. Quorum arithmetic

When more than one consensus system shares the same machines, each has its own arithmetic.

| System | Needs to make progress | Tolerates | Worked values |
|---|---|---|---|
| etcd, embedded in the cluster servers | a majority, `floor(n/2) + 1` | `floor((n-1)/2)` servers down | 3 tolerates 1; 4 still tolerates 1; 5 tolerates 2 |
| A BFT consensus layer, if the project runs one | `ceil(2n/3)` signers | `floor((n-1)/3)` Byzantine | 4 tolerates 1; 6 still tolerates 1; 7 tolerates 2 |

Consequences:

- Run an odd number of cluster servers. A fourth server adds a machine that can fail without adding tolerance; add capacity as agents instead.
- Count consensus members per failure domain. Losing the node, provider or site that holds `k` members must leave at least `ceil(2n/3)` online. Six members at two per node on three nodes survive one node loss with no margin left, so one further crash halts the network.
- One provider in one datacenter is one failure domain whatever the node count. Record a multi-provider or multi-region spread as an explicit open item in the bring-up plan if it is not done yet.
- Reboot or upgrade one server at a time, and confirm etcd health (`kubectl get --raw '/readyz?verbose'`) before the next.

## 2. Node roles and scheduling

- Give nodes role labels (for example `data`, `compute` and a dedicated tier), with `NoSchedule` taints for the dedicated tiers and `PreferNoSchedule` for compute, so an unlabeled workload still schedules. `[CUSTOMIZE: your label key and roles, and the ADR that decided them]`. Labels and taints come from a versioned script, never from hand edits.
- A tier pinned to one node by a taint has no node-level failover. A primary and its replica on the same node are not HA. For a replicated stateful tier, at least two nodes must carry its role, with anti-affinity across them.
- Cluster-wide add-ons (the storage layer, the sealed-secrets controller, cert-manager, the ingress controller, monitoring DaemonSets) need tolerations for every tainted node they must run on. One working form: `tolerations: [{key: <role-label-key>, operator: Exists}]`.
- Priority classes decide who is evicted first under pressure. The tiers whose loss costs money or consensus must outrank everything that can wait.

## 3. Network

- Node traffic crosses the WireGuard mesh `wg0`. The cluster must use it: the node IP set to the mesh address and the CNI bound to `wg0` (with flannel, the `--flannel-iface wg0` option or its equivalent in your distribution).
- The MTU chain: the uplink at 1500, then `wg0` at 1420, then the flannel VXLAN overhead of 50, so pods get 1370. Prove it with a don't-fragment ping between pods on different nodes at payload `MTU - 28` (1342 for 1370), and prove 1343 fails. Small pings passing proves nothing.
- Firewall: default deny from the internet. Allow the mesh subnet (`[CUSTOMIZE: mesh CIDR]`). Between nodes over `wg0`: 6443/tcp (API), 2379-2380/tcp (etcd, servers only), 10250/tcp (kubelet), 8472/udp (VXLAN). Add scoped route allows for the pod CIDR and the service CIDR (`[CUSTOMIZE: pod and service CIDRs, the distribution's defaults unless changed]`). Peer-to-peer ports of a consensus layer open between its members only; its RPC on the mesh only, never public.
- Allowlisted operator IPs go stale when hosts are replaced. Re-read every source address in the SSH allow rules against the current host table: an allowlisted address the project no longer owns may now belong to someone else.
- Keep WireGuard buffer tuning and any tx-drop monitor in the versioned host-tuning folder, with the postmortem that motivated them.
- Cluster DNS: in a measured case, CoreDNS instability on a meshed cluster was settled by adding NodeLocal DNSCache. If yours runs it, keep it in any rebuild.

## 4. Storage

- Replicated block storage (for example Longhorn) replicates volumes across nodes that have pool disks. The replica count cannot exceed the number of such nodes, and two replicas on two nodes survive one of them failing.
- Longhorn needs `open-iscsi`, `nfs-common`, `cryptsetup`, and the `iscsi_tcp` and `dm_crypt` modules on every node. Run the preflight check that ships with the pinned storage version before installing.
- Replication is not backup. Each database, cache and object store needs its own backups, copied off the cluster, with a rehearsed restore (`[CUSTOMIZE: your restore drill runbook]`, and `.claude/rules/database-safety.md`).
- etcd backups stay on local storage plus an off-host copy. Keep them off the replicated storage layer: it depends on the very cluster the snapshot exists to restore.
- A loop file as a pool disk is a workable stopgap with weaker I/O isolation than a real block device. Record it as such in the Host Card.

## 5. Capacity

- Budget per node: reserve system and kubelet overhead first (a measured plan reserved 1 CPU and 2 GiB per node), then sum requests, not limits.
- Keep N-1 headroom: with the largest node gone, the workloads that can move must still fit their requests on the nodes left, or a node loss becomes an outage. Taints limit where a workload can move, so check it per tier.
- Measure with `kubectl describe nodes` (Allocated resources) and PSI, not with the plan. A capacity plan written for fewer nodes than the cluster now has needs re-deriving against the live cluster.

## 6. Versions, upgrades, change

- Keep the cluster version identical on every node, except during a rolling upgrade. Pin it in the installer's version variable and upgrade one minor version at a time, servers before agents, draining each node and taking an etcd snapshot first.
- An installer script fetched from the vendor at run time is not pinned by pinning the version: the version pins the binary, not the script. For production, keep a reviewed copy of the installer and verify its checksum.
- OS updates and kernel reboots go serially, with a quorum check between nodes (`[CUSTOMIZE: your node update and hardening scripts]`).
- The hostname is set before the cluster is installed, and never changed on a live node.

## 7. Backup and recovery

- etcd: the distribution takes scheduled snapshots of embedded etcd. Confirm the schedule, the retention and where the copies go, and copy them off-host. Rehearse the restore on a scratch cluster before relying on it.
- Read the recovery runbook against the HA design. A measured case: an operations runbook rebuilt the cluster by joining two former servers as agents, which contradicted the three-server HA design it claimed to restore. Fix such a step before anyone follows it in an emergency.
- The sealed-secrets controller key must be escrowed offline. Without it, every sealed secret in git becomes unrecoverable after a cluster loss (`[CUSTOMIZE: your key escrow and restore drill runbooks]`).
- A host rebuilds from the versioned scripts, host-configs and host-tuning folders. Test that by rebuilding one node.

## 8. Security baseline

- SSH: keys only, `PermitRootLogin prohibit-password`, `MaxAuthTries 3`, auditd, fail2ban and unattended security updates (`[CUSTOMIZE: your hardening runbook]`).
- Secrets at rest: sealed secrets in git, plus encryption at rest in etcd or a vault when the project decides it; until then, record the gap and its compensating controls as an open item (`.claude/rules/security-standards.md`).
- Images: pulled from the production registry and pinned by digest (`.claude/rules/container-image-naming.md`). Admission policies may exist in the repository; whether they are enforced is a measurement.
- Consensus or signing keys: plain-text keys on disk with no HSM or MPC block a production launch until the custody design is chosen. Host design must leave room for whatever custody design the owner picks.

## 9. Image stores and provenance

The dual image store trap. On a node where Docker and the kubelet use different containerd instances or namespaces (common on single-node lightweight distributions), they do not share an image store. `docker build` lands in Docker's store (for example the `moby` namespace) while the kubelet pulls from its own (for example `k8s.io` on the cluster runtime's socket). A pod that references a tag `docker images` shows as present can still get `ImagePullBackOff`.

- Default: push to the registry and let the kubelet pull.
- To skip the registry on a single node, import into the kubelet's store explicitly: `docker save <image>:<tag> | [CUSTOMIZE: your runtime's import, for example ctr --address <kubelet containerd socket> -n k8s.io images import -]`. An import into the default namespace, or with a plain `ctr` that targets another socket, puts the image back where Kubernetes cannot see it.
- Prove it from the kubelet's side before rolling out: `[CUSTOMIZE: for example sudo crictl images | grep <image>]` lists the tag.

Provenance. Stamp and check the `org.opencontainers.image.revision` label as `.claude/rules/container-image-naming.md` requires (its "verify-the-running-build" discipline). A check that the named commit exists does not prove the image was built from it. Never build from an uncommitted tree (`git status --porcelain` empty before `docker build`), so the revision label names the bytes that were built.
