# Host and cluster survey (read-only)

Every command here is read-only (action class A0). Run remote ones as `ssh <alias> '<command>'` from the operator host, and record the host, the command and the UTC time beside each value. Nothing here writes, restarts or benchmarks. A write benchmark (`fio`, `dd` to a file) is load on a live node and needs approval like any A3 step.

The commands assume a Debian-family OS, systemd, a WireGuard mesh on `wg0` and a containerd-based Kubernetes distribution with embedded etcd. Distribution-specific values are placeholders, set once for your project:

| Placeholder | Meaning |
|---|---|
| `<dist>` | `[CUSTOMIZE: the distribution's binary, by full path, for example /usr/local/bin/<name>]` |
| `<dist-config>` | `[CUSTOMIZE: the distribution's config file]` |
| `<dist-unit>` | `[CUSTOMIZE: the server and agent systemd unit names]` |
| `<admin-kubeconfig>` | `[CUSTOMIZE: the admin kubeconfig the distribution writes]` (a secret: never print it) |
| `<registries-config>` | `[CUSTOMIZE: the runtime's registry mirror and auth file]` |
| `<mesh-ip>` | a peer's address on the mesh |

## 0. Reachability, before anything else

Per host, in order. Stop at the first failure and record which layer failed.

```bash
ssh -G <alias> | grep -E '^(hostname|user|port|identityfile) '   # what the alias really resolves to
ip route get <mesh-ip>                                            # which interface would carry the traffic
sudo wg show wg0 latest-handshakes                                # handshake age per peer (public keys only)
timeout 5 bash -c '</dev/tcp/<mesh-ip>/22' && echo tcp22-open     # TCP reachability; ICMP may be dropped
ssh -o BatchMode=yes -o ConnectTimeout=5 <alias> 'hostname; uptime'   # key trust
```

| Result | Meaning |
|---|---|
| no recent handshake for the peer | WireGuard is down for that peer: endpoint, key or the peer's firewall |
| `tcp22-open` does not print | route or firewall: check `ip route`, both ends' firewall, and `wg0` |
| `Permission denied (publickey)` | the route works and the key is not trusted. Restoring trust is an access change (A3), done by someone with console or a working session |
| `Host key verification failed` | the host key changed. Confirm the new fingerprint out of band before accepting it; never use `StrictHostKeyChecking=no` |

Until this passes, every value about that host is RECORDED or UNKNOWN, never MEASURED.

## 1. Host survey

### Identity, OS, time

```bash
hostnamectl; cat /etc/os-release; uname -r; uptime; who -b
timedatectl; chronyc tracking 2>/dev/null | grep -E 'Reference|System time|Leap'
apt list --upgradable 2>/dev/null | wc -l; ls /var/run/reboot-required 2>/dev/null
systemctl is-active unattended-upgrades
```

### Hardware

```bash
systemd-detect-virt
lscpu | grep -E 'Model name|^CPU\(s\)|Thread|Socket|NUMA node\(s\)|Hypervisor'
free -h; swapon --show
lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINT,ROTA
df -hT -x tmpfs -x devtmpfs -x overlay -x squashfs
cat /proc/pressure/cpu /proc/pressure/memory /proc/pressure/io
vmstat 1 5                                # si and so columns: the swap RATE, the real pressure signal
```

A loop-file disk (for example a storage pool backed by a file) shows as `loopN` in `lsblk`: record the backing file with `losetup -l`.

### Network and firewall

```bash
ip -br addr; ip -br link                  # MTU per interface: the uplink, wg0, flannel.1, cni0
ip route
sudo ss -tulpn                            # listening ports with owning process
resolvectl status 2>/dev/null | head -20
sudo wg show wg0                          # peers, endpoints, allowed IPs, transfer (public keys only)
sudo ufw status verbose
sudo iptables-save | grep -c -- '-A '     # rule count; read the INPUT and FORWARD chains when it matters
sudo nft list ruleset 2>/dev/null | head -60
systemctl is-active firewalld 2>/dev/null
sysctl net.ipv4.ip_forward net.bridge.bridge-nf-call-iptables net.core.rmem_max net.core.wmem_max
```

Two firewall stacks on one host is a finding by itself. Report which one decides for port 22, 6443 (API), 2379-2380 (etcd), 8472/udp (VXLAN), 10250 (kubelet) and `[CUSTOMIZE: your application ports that must stay on the mesh only]`.

### Access posture

```bash
sudo sshd -T | grep -E '^(port|permitrootlogin|passwordauthentication|kbdinteractiveauthentication|maxauthtries|pubkeyauthentication|allowusers|allowgroups) '
getent passwd | awk -F: '$3>=1000 && $3<65534 {print $1}'      # human accounts, names only
for f in /root/.ssh/authorized_keys /home/*/.ssh/authorized_keys; do sudo test -f "$f" && echo "$f $(sudo ssh-keygen -lf "$f" 2>/dev/null | wc -l) keys"; done
sudo fail2ban-client status 2>/dev/null | head -3
systemctl is-active auditd
```

Report key counts and fingerprints, never key bodies: their comments often carry a name or an email address.

### Services and logs

```bash
systemctl --failed --no-legend
for u in $(systemctl list-units --type=service --all --no-legend --plain | awk '{print $1}'); do
  n=$(systemctl show -p NRestarts --value "$u"); [ "${n:-0}" -gt 10 ] && echo "$u NRestarts=$n"
done
ls -d /var/log/journal 2>/dev/null || echo "journald volatile"
ls -l /var/log/messages /var/log/syslog 2>/dev/null
lsmod | grep -E 'br_netfilter|overlay|iscsi_tcp|dm_crypt|wireguard'
sysctl vm.swappiness vm.overcommit_memory fs.inotify.max_user_instances fs.inotify.max_user_watches
```

Compare the scripts that host units execute with the copies git records (`[CUSTOMIZE: a check that diffs each unit's ExecStart script against the repository]`). A measured incident: a unit on a shared host ran a stale checkout of its script for two weeks.

### Container runtimes and the cluster distribution

```bash
<dist> --version 2>/dev/null; systemctl is-active <dist-unit> 2>/dev/null
docker version --format '{{.Server.Version}}' 2>/dev/null || echo "no docker"
sudo <dist> ctr -n k8s.io images ls -q | wc -l      # [CUSTOMIZE: or: sudo ctr -n k8s.io images ls -q]
sudo grep -v -i -E 'token|secret|password' <dist-config> 2>/dev/null
sudo systemctl cat <dist-unit> 2>/dev/null | grep -E '^ExecStart|^\s+(server|agent|--)' | grep -v -i token
sudo grep -v -i -E 'password|auth|token' <registries-config> 2>/dev/null
```

Add the distribution's own configuration check if it ships one.

## 2. Cluster survey

From a server node or with a kubeconfig. Enumerate; never filter by name.

```bash
kubectl get nodes -o wide
kubectl get nodes -L [CUSTOMIZE: your role, environment and tier label keys]
kubectl get nodes -o custom-columns=NAME:.metadata.name,TAINTS:.spec.taints
kubectl get --raw '/readyz?verbose' | tail -5
kubectl get ns
kubectl get pods -A -o wide --field-selector=status.phase!=Running
kubectl get pods -A --sort-by='.status.containerStatuses[0].restartCount' | tail -10
kubectl top nodes
kubectl describe nodes | grep -A8 'Allocated resources'
kubectl get sc; kubectl get pv
kubectl -n longhorn-system get nodes.longhorn.io,volumes.longhorn.io 2>/dev/null   # if the storage layer is Longhorn
kubectl get ingressclass; kubectl get certificates -A 2>/dev/null
kubectl get events -A --sort-by=.lastTimestamp | tail -30
sudo KUBECONFIG=<admin-kubeconfig> helm list -A
[CUSTOMIZE: the distribution's etcd snapshot list command] 2>/dev/null | tail -5
ip -d link show flannel.1 | grep -o 'mtu [0-9]*'              # on every node
```

Cluster versions must match across nodes except during a rolling upgrade. The number of servers decides quorum: see `cluster-doctrine.md`.

## 3. Never print

These hold secrets. Count them, fingerprint them or read around them, and never `cat` them:

- `<admin-kubeconfig>` (admin certificate and key), the distribution's server token and node token files, and any environment file of its units
- `/etc/wireguard/*.conf` (the `PrivateKey` line) and `wg showconf`
- the auth blocks of `<registries-config>`
- consensus or signing key files, and anything under a node's data directory named `key`
- `kubectl get secret -o yaml` or `-o json` (`kubectl describe secret` shows sizes only and is safe)
- process environments (`/proc/*/environ`, the `Env` of `docker inspect`) and shell history

If one is printed by accident, stop, say so, and treat the value as exposed: rotation is the owner's call.

## 4. Host Card

```
HOST: <alias>  <hostname>  public <ip>  mesh <ip>      measured <UTC> from <operator host>
ROLE: recorded <role> (<path>, <date>)  |  measured <labels and taints, or "not in a cluster">
HARDWARE: <n> vCPU (<model>), <n> GiB RAM, swap <n>, disks <name size fs mount>, virt <type>
OS: <release>, kernel <x>, reboot-required <y|n>, pending updates <n>, unattended <state>
TIME: synced <y|n>, source <chrony|timesyncd>, offset <ms>
ACCESS: root <value>, password <value>, maxauthtries <n>, fail2ban <state>, auditd <state>, human accounts <n>
NETWORK: <iface mtu> ..., wg0 peers <n>, oldest handshake <age>, listening <ports>
FIREWALL: stacks <ufw|iptables|nft|firewalld>, default in/routed <policy>, rules of note
SERVICES: failed <units>, restart loops <unit NRestarts>, journald <persistent|volatile>
RUNTIME: cluster <version role>, docker <version|none>, images in k8s.io <n>
PRESSURE: load <1m> on <n> cores, PSI mem <avg10>, swap si/so <rate>
DRIFT: <field> recorded <value> (<path>, <date>) measured <value>
RISKS: <each with its evidence>
```

## 5. Cluster Card

```
CLUSTER: <name>  measured <UTC> from <node>
VERSION: <version per node>, servers <n> (tolerates <floor((n-1)/2)> down), agents <n>
NODES: <name  roles  role-label  taints  Ready  kubelet  requested cpu/mem of allocatable>
CNI: flannel iface <wg0?>, flannel.1 mtu per node, pod CIDR, service CIDR
STORAGE: classes (default marked), storage-layer nodes and disks, volumes not healthy
ETCD: readyz <ok?>, newest snapshot <time, location>, off-host copy <where|none>
NAMESPACES: <enumerated>
WORKLOADS: not Running <list>, highest restarts <list>
INGRESS/TLS: class, controller, certificates not Ready
BACKUPS: etcd, each database, each object store: last success and where the copy lives
DRIFT: ...
RISKS: ...
```
