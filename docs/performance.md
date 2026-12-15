# Migration measurements

Benchmarked the previous [single-file release](https://github.com/eloooong/seiko-srpd55k1/commit/3e1b2f4beced889f5327bf4f084272252f93e331) and a production Vite build in an isolated Brave session on Windows with hardware acceleration, a 1,200 × 760 viewport, pixel ratio 1 and touch emulation. The measurements below describe this machine. They do not predict performance on a physical phone.

## Rendering

Each view of SRPD55K1 ran for 11 seconds with the simulation active. The camera remained still. The measurement script recorded animation callback intervals, WebGL triangle submissions and JavaScript heap samples. Draw and triangle counts are medians per frame, **including shadow passes**. Heap is a point sample, not a measurement of GPU memory.

| View     | Build    | FPS | p95 ms | p99 ms | Draws | Triangles | JS heap MiB |
| -------- | -------- | --: | -----: | -----: | ----: | --------: | ----------: |
| Dial     | Original | 144 |   7.10 |   7.20 |   105 |   173,852 |          30 |
| Dial     | Modular  | 144 |   7.20 |   7.40 |   105 |   173,852 |          32 |
| Rear     | Original | 144 |   7.10 |   7.30 |   396 |   686,522 |          34 |
| Rear     | Modular  | 144 |   7.10 |   7.40 |   396 |   686,522 |          40 |
| Exploded | Original | 144 |   7.30 |   7.40 |   207 |   346,484 |          40 |
| Exploded | Modular  | 144 |   7.30 |   7.50 |   207 |   346,484 |          41 |

Average cadence remained display-limited. Frame intervals and heap samples were slightly higher in the new build. The sample is too short to establish long-term memory behavior.

## Loading and distribution

| Measure                             |  Original |   Modular |
| ----------------------------------- | --------: | --------: |
| Uncompressed files                  | 432,830 B | 749,759 B |
| Sum of per-file gzip sizes          | 240,732 B | 222,326 B |
| Time to viewer ready, one local run |  5,006 ms |  3,831 ms |

The old page contains an already compressed fallback copy of Three.js. Its external CDN requests were blocked for this run. The modular site served the dependencies from the build. The local test fulfilled asset requests from disk, so the timing difference is not a network speed claim. Gzip sizes describe local compression and exclude HTTP headers. The new build separates application, controls, Three.js, GSAP and CSS assets for browser caching. Sizes were recalculated after the caseback correction.

## Visual checks

Compared the original and built application at 930 × 645 in headless Brave, with reduced motion and the mechanical clock paused on the first ready frame. The comparison used mean absolute RGB channel differences across each full screenshot.

- Six references × four views — front, rear, exploded and blueprint.
- The initial comparison caught a changed Turtle cover radius. The corrected catalogue now uses 1.84 scene units for that cover and a unit test guards the value.
- All 24 comparisons measured 0.000 at three decimal places after retesting the corrected Turtle.
- The first exploded label page on each reference had no intersecting label boxes at this viewport.

For future changes, compare with the same browser, viewport, pixel ratio, camera preset and clock position. Check animated movement and touch separately. A still-image match cannot verify the motion of gears or the feel of a transition.
