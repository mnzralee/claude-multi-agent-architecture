# Motion, animation and interaction

Load this in design mode at step 7 when the design has any motion, and in review mode for category 9. The skill designs and specifies advanced motion. It does not treat animation as decoration. The tier and the budgets come from the charter ([ux-charter.md](../templates/ux-charter.md)).

## 1. Motion capabilities

The skill can design and specify all of these.

| Group | Capabilities |
| --- | --- |
| Basic | CSS transitions; keyframe animation; transform animation; opacity and compositing; scale and spatial transitions |
| Shape and surface | clip-path animation; masks; gradients and animated gradients; filters; backdrop effects; blur transitions |
| Timing and sequence | spring-like motion through appropriate easing; staggered entrances; progressive reveal |
| Continuity | shared-element transitions; morphing shapes; animated borders; state transitions; view transitions |
| Input and load | scroll-linked effects where appropriate; hover, focus and press states; gesture feedback; skeleton and loading motion |
| Access | reduced-motion alternatives |

## 2. What motion must communicate

Every animation communicates one or more of these nine things. An animation that communicates none is removed.

- spatial relationship
- cause and effect
- state change
- hierarchy
- continuity
- feedback
- progress
- orientation
- delight that is appropriate to the product

## 3. Purpose, duration, easing, interruption and fallback

- Never introduce animation merely because it is technically possible.
- Each animation has a purpose, an appropriate duration, an easing, an interruption behavior and a fallback behavior. The specification in section 5 holds all five.
- Decorative motion does not make an interface better. Motion that delays or obstructs the user is a defect.

## 4. What to consider

For every animation, consider these ten things.

| Consideration | Ask |
| --- | --- |
| Performance | Does it hold its frame rate on the reference device? |
| GPU and compositing cost | Does it animate only cheap properties (transform, opacity) or force layout or paint? |
| Battery impact | Does it run continuously, or only on an event? |
| Input latency | Does it ever delay the response to a tap, key or click? |
| Accessibility | Does it cause harm to users sensitive to motion, and does the reduced-motion path keep every state change? |
| prefers-reduced-motion | Is the reduced alternative specified, not left to chance? |
| Low-powered devices | What degrades first, and to what? |
| Mobile bandwidth | Does any asset (a video, a large image, a motion file) cost bytes the budget cannot spare? |
| Animation interruption | What happens if the user acts mid-animation? |
| Focus behavior during transitions | Where does focus sit before, during and after the transition? It never jumps to the top of the page or is lost |

## 5. The animation specification

One row per animation, in the contract's motion table ([handoff-contract.md](../templates/handoff-contract.md)).

| Field | Content |
| --- | --- |
| Trigger | The event that starts it |
| Property | What changes: transform, opacity, clip-path, and so on |
| Duration | In milliseconds |
| Easing | The curve, by name or values |
| Interruption | What happens on a second trigger or on user input mid-run |
| Purpose | One of the nine in section 2 |
| Reduced-motion replacement | See section 6 |

Defaults. They are ASSUMED, and the owner may change them. They follow the template's motion rules, so a contract that keeps them agrees with `uiux-designer`, `motion-director` and `design-critic`.

| Kind | Duration | Source |
| --- | --- | --- |
| Press and toggle feedback | Pressed state within 100 ms of pointer down, running about 100 to 150 ms | [hig-design-principles.md](../../../rules/hig-design-principles.md) section 5; [motion-director](../../motion-director/SKILL.md), Values, "Press" |
| Transitions, and enter and exit of a sheet, dialog, popover or step | 150 to 300 ms for most | hig section 10; motion-director, Values, "Enter and exit" |
| Exits | Shorter than the matching entrance (for example a 100 ms popover exit) | motion-director, Values, "Enter and exit" |
| Ceilings | Chrome under 400 ms; anything over 300 ms is listed with its reason | motion-director, Values, "Ceilings", and the "Longer than 300 ms" line of its storyboard header |

- Every animation is interruptible and never blocks input.
- Nothing flashes more than 3 times in any one second.
- A duration longer than 300 ms (a panel or page-level movement the eye must track, for example) is the "not most" case: it needs a stated reason in its row and is listed with that reason.
- Easing comes from the design system's motion tokens: ease-out to enter and to exit ([frontend-design-system](../../frontend-design-system/references/08-interaction-and-states.md) section 9, the easing source hig section 10 hands to).
- The charter records the values in force. A project rule may set others, and then they win.

## 6. Reduced motion

- Honor the user's reduced-motion setting on every surface that has one.
- The replacement drops the movement and keeps the state change. A fade, an instant swap, a color or outline change or a static progress indicator can do it. The replacement is never just "none", because then the user loses the signal.
- Scroll-linked effects, parallax, large-scale zooms and looping motion are removed or made static under reduced motion.
- Auto-playing motion that lasts more than five seconds gets a pause control.
- Test the reduced path as its own path. A page can look correct with motion on and lose a state change with motion off.

## 7. Morphing and expressive interaction

Where the product benefits from expressive interaction, morphing and shape transformation may be used deliberately. Examples:

- a button transforming into progress or status
- a card expanding into detail
- an icon morphing between meaningful states
- a navigation element transforming between compact and expanded forms
- a visual object changing shape as its semantic state changes

A morph must preserve the user's orientation. It must not make an object appear to become something unrelated unless the relationship is clear. Test: name what the object was, what it becomes and why they are the same thing to the user. If you cannot, use a plain transition.

Every morph has a non-morph fallback that keeps the same state change (section 6). Focus stays on the same logical control through the morph, or moves to the control that replaces it, and this is stated.

## 8. Performance budget

- A performance claim needs a recorded budget and a reference device. With neither, the claim is UNKNOWN.
- Default for a public web product, ASSUMED: Core Web Vitals at the 75th percentile, with LCP at most 2.5 s, INP at most 200 ms and CLS at most 0.1, on a mid-range phone with throttled CPU and network.
- An internal tool declares a desktop floor instead.
- Measure on a production build.
- Costly effects (blur, filters, large gradients, web fonts) state their cost: what they add in bytes, paint or main-thread time.
- The budget has a place in the charter. A design that cannot meet it is a finding for Scope or Architect, not something to hide.
- "Performance acceptable" in a validation plan means this budget on this device. Nothing else.

## 9. Interaction states and input modes

- Every interactive element specifies its states: hover, focus-visible, active or pressed, disabled, and any loading or selected state it has. The canonical list is in [exploration-and-handoff.md](./exploration-and-handoff.md) section 7.
- Gesture feedback confirms the gesture as it happens: a drag shows what is dragged and where it can land. Every gesture has a non-gesture alternative (a button or a key).
- Touch and pointer: hover is not available on touch. Never hide a required action behind hover. Give touch targets their floor size and spacing.
- Keyboard: every action is reachable and operable by keyboard, with a visible focus indicator that is never hidden by a sticky element. The order of focus follows the visual order.
- Micro-interactions confirm an action or show a state. They are short, quiet and skippable. They are never the only way a state is shown.
- Loading motion (skeletons, progress) describes real progress. A skeleton that never resolves, or a spinner that hides an error, is a defect.
