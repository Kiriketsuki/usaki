# Populated widget motion trials

The production frontend displayed Atlas, Birch and Cedar with distinct providers, usage windows and reset times. A mock Tauri transport supplied the accounts and delivered a fourth account for insert and remove. The browser used the normal keyboard, mouse and usage-update handlers. No credentials or live subscription data were used.

## Measurements

Each cell gives the median and full range across ten trials per variant. Short is the shipped variant. Panel duration was 150 or 220 ms, icon hover was 110 or 180 ms, and press was 70 or 140 ms. For account switch, insert and remove, short updated immediately and long added a 150 ms opacity transition to the labels or rows. Insert and remove operated at the end of the list.

| Interaction | Variant | First change, ms | Settled, ms | Frames/s | Shift sum |
|---|---|---:|---:|---:|---:|
| close | long | 4.2 (3.4–4.8) | 236.3 (235.3–237.5) | 60.0 (60.0–63.0) | 0.0 (0.0–0.0) |
| close | short | 4.5 (3.6–42.1) | 153.2 (151.1–199.3) | 63.0 (60.0–63.3) | 0.0 (0.0–0.0) |
| hover | long | 15.2 (13.9–15.9) | 197.4 (196.2–198.4) | 60.0 (60.0–60.0) | 0.0 (0.0–0.0) |
| hover | short | 15.3 (12.8–16.2) | 131.0 (128.2–132.1) | 60.0 (60.0–60.0) | 0.0 (0.0–0.0) |
| insert | long | 4.5 (1.7–6.9) | 158.2 (148.3–167.3) | 60.0 (60.0–63.0) | 0.0 (0.0–0.0) |
| insert | short | 3.9 (2.2–5.3) | 3.9 (2.2–5.3) | 60.0 (57.1–63.0) | 0.0 (0.0–0.0) |
| open | long | 4.2 (3.1–14.5) | 233.8 (230.9–247.3) | 60.0 (60.0–60.0) | 0.0 (0.0–0.0) |
| open | short | 4.4 (3.4–14.5) | 164.8 (147.3–166.4) | 60.0 (60.0–60.0) | 0.0 (0.0–0.0) |
| press | long | 1.7 (1.0–18.0) | 151.5 (150.4–165.6) | 60.0 (60.0–60.0) | 0.0 (0.0–0.0) |
| press | short | 15.8 (1.3–17.4) | 99.0 (84.4–100.4) | 60.0 (60.0–60.0) | 0.0 (0.0–0.0) |
| remove | long | 3.4 (2.7–6.5) | 163.8 (149.3–167.1) | 60.0 (60.0–63.0) | 0.0 (0.0–0.0) |
| remove | short | 3.1 (2.8–4.5) | 3.1 (2.8–4.5) | 60.0 (60.0–60.0) | 0.0 (0.0–0.0) |
| switch | long | 13.6 (10.9–15.2) | 180.0 (163.6–181.5) | 60.0 (60.0–60.0) | 0.0 (0.0–0.0) |
| switch | short | 14.3 (13.1–15.0) | 14.3 (13.1–15.0) | 60.0 (60.0–60.0) | 0.0 (0.0–0.0) |

The browser sampled the relevant surface each animation frame for 330 ms. Each sample checked visible panel identity, content, opacity, transform and button background. First change is the first sample different from the pre-input state. Settled is the last changed sample in that window. Times start at the browser event timestamp, or immediately before delivery for a list update. FPS uses animation frame callbacks. Shift sums every LayoutShift entry, including entries near input. Raw values are in [trials.json](trials.json), in column order.

The shorter panel and icon durations settled sooner. The press had a slower median first sample in the short batch, although both variants change the pressed background immediately. Sampling phase and scheduling enter these measurements. The single 42 ms close and occasional callback rates above 60 are visible in the ranges. The experiment did not trace the scheduler or physical presentation, so their exact cause is unresolved. The dashboard and account names were already readable on the first sample with the immediate updates. Fading the same data added roughly 150 ms without reducing measured shift. These trials compare variants in sequence on one shared host.

## Refresh and accessibility

With a 260 ms fixture delay, ten failed refreshes showed loading in 1.8 ms (1.5–3.4) and failure in 263.8 ms (262.9–265.4). Ten successful retries showed loading in 1.8 ms (1.4–2.3) and the updated status in 263.4 ms (262.8–263.9). These times measure status text mutations from pointer release. Refresh retains the accounts while pending or failed, and prevents duplicate in-flight requests. The updated label is a live status. [Refresh trials](refresh-trials.json)

Press previously lost its icon transform to the hover selector. The hover rule now yields to the pressed state. Keyboard focus uses static contrast. Reduced motion retains immediate status, hover, press and focus feedback. The reduced-motion recording exercised the same input sequence and the final close had zero running animations. The widget has no route or scroll surface. A native drag requires Tauri to hand the window to the desktop compositor. The browser fixture cannot verify compositor movement, native window resizing, native WebKit timing or input-to-photon latency.

## Recordings

Each clip includes a populated rabbit, head switch, open, refresh, list insertion and removal, failed refresh, recovery and close. Baseline used the built source from e6a3a2594544e3b910330d1a39f00059f71efdbf. Timing trials ran without video capture. [Before](baseline.webm) · [After](tuned.webm) · [Reduced motion](reduced.webm)

Carbon recommends short productive motion for controls and separate entry curves. The icon release samples a unit-mass critically damped spring with normalized response time 6. Its damping ratio of 1 prevents overshoot. [IBM Carbon motion](https://carbondesignsystem.com/elements/motion/overview/)

Transform and opacity avoid layout animation. Input feedback is measured separately from time to settle. [Chrome animation guidance](https://web.dev/articles/animations-guide) and [interaction latency](https://web.dev/articles/inp)

Enable movement only when the user permits it. [W3C interaction animation guidance](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
