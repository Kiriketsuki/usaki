# Widget motion measurements

The Chromium preview ran the production frontend with empty account data. The preview had no Tauri backend. Each panel trial alternated three Enter opens with three Escape closes. The harness sampled 17 consecutive animation frames per transition. The latency proxy counts from synthetic key dispatch to the second animation frame. It includes a rendering opportunity. It does not measure the display hardware.

| Open and close variant | Median frame rate | Median latency proxy | Layout shift entries |
| --- | ---: | ---: | ---: |
| Instant | 60 fps | 33 ms | 0 |
| 150 ms | 60 fps | 33 ms | 0 |
| 220 ms | 60 fps | 33 ms | 0 |

Keep 150 ms. It gives the eye a change of surface and settles 70 ms sooner at the same measured cadence. For four additional browser pointer clicks, Event Timing reported interaction durations of 16 to 24 ms for the events above its reporting threshold. Recording changed the timing. The tuned clip ran at 42 to 46 sampled frames/s and the instant clip at 51 to 60. Both returned to 60 without capture. Recording and animating the translucent surface together incurred extra cost in this preview. The clips compare panel duration on the same build.

| Refresh hover | First sampled transform | Pointer entry to transition end |
| --- | ---: | ---: |
| 180 ms | 15 ms | 198 ms |
| 110 ms | 15 ms | 131 ms |

Keep 110 ms. Both variants gave feedback in one frame. The shorter one settled 67 ms earlier. Each hover variant had one pointer trial. Press changes the background immediately and compresses the artwork. Keyboard focus uses a static outline on controls and a lighter glass fill on the rabbit. Drag keeps compositor tracking with a grabbing cursor. Pin and auto redraw immediately. List changes replace rows on data arrival. Animating new DOM nodes would replay on the 15 s countdown redraw. Loading, success and error use the existing empty, updated and stale displays. The frontend has no routes or scroll surface. Reduced motion keeps color, cursor and outline feedback.

Carbon recommends short productive motion for controls and separate entry curves. The icon release samples a unit-mass critically damped spring with normalized response time 6. Its damping ratio of 1 prevents overshoot. [IBM Carbon motion](https://carbondesignsystem.com/elements/motion/overview/)

Transform and opacity avoid layout animation. Input feedback is measured separately from time to settle. [Chrome animation guidance](https://web.dev/articles/animations-guide) and [interaction latency](https://web.dev/articles/inp)

Enable movement only when the user permits it. [W3C interaction animation guidance](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
