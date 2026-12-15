# The Art of Time

[Explore the collection](https://eloooong.github.io/seiko-srpd55k1/) · [Inspect the GMT movement](https://eloooong.github.io/seiko-srpd55k1/#mechanism-SSK003K1) · [Performance notes](docs/performance.md)

An independent interactive study of six Seiko mechanical watches. The browser builds the case, dial, bracelet, winding train and escapement from dimensions, profiles and procedural textures. All six watches share a renderer, a simulation clock and a single WebGL canvas.

| Reference | Watch     | Movement | Details to explore                |
| --------- | --------- | -------- | --------------------------------- |
| SRPD55K1  | 5 Sports  | 4R36     | Black dial, rotating timing bezel |
| SRPD53K1  | Pepsi     | 4R36     | Two-tone bezel, day and date      |
| SSK003K1  | Blueberry | 4R34     | GMT hand, 24-hour bezel           |
| SRPE93K1  | Turtle    | 4R36     | Cushion case, solid steel back    |
| SPB121J1  | Alpinist  | 6R35     | Compass ring, second crown        |
| SSA405J1  | Blue Moon | 4R38     | Open heart, radial dial           |

Select a watch, choose **Explore mechanism**, then open **Views**. Try **Rear** to see the rotor or **Remove caseback** to expose the movement. Drag to orbit, scroll or pinch to zoom, and select a component for details. Arrow keys change watches in the collection and step through parts during inspection. Escape closes details or returns to the collection. The tour yields control on drag or zoom.

## Local development

Use Node.js 22.12 or later and a browser with hardware-accelerated WebGL. Clone the repository and run the following commands from its root.

```sh
npm ci
npm run dev
```

Open the Vite URL ending in `/seiko-srpd55k1/`. Serve the application over HTTP. The HTML in the root is the generated GitHub Pages entry point. Edit [src/index.html](src/index.html) and the modules in [src](src/) instead. The build bundles Three.js r160, OrbitControls, the easing library and the shaders locally. The viewer makes no runtime CDN requests.

| Command             | Purpose                                               |
| ------------------- | ----------------------------------------------------- |
| `npm install`       | Install dependencies when updating the lockfile       |
| `npm run dev`       | Start Vite with hot reloading                         |
| `npm run typecheck` | Check the strict TypeScript modules                   |
| `npm run lint`      | Check source and tests with ESLint                    |
| `npm run format`    | Format source, tests and configuration with Prettier  |
| `npm test`          | Test the train, catalogue, animation curves and cache |
| `npm run build`     | Build the static site in `dist/`                      |
| `npm run preview`   | Serve the current production build                    |
| `npm run test:e2e`  | Run Playwright against the production build           |

### Browser tests

```sh
npx playwright install chromium firefox webkit
npm run build
npm run test:e2e
```

Playwright starts the preview server automatically. Use `npm run test:e2e -- --project=chromium` for a focused run. Set `CHROMIUM_PATH` to an existing Chromium-family executable if needed. The optional `TEST_STATIC=1` mode intercepts the preview URLs and responds with the same built files when localhost is unavailable. Clear that variable for a real HTTP test.

The browser suite covers all six deep links, caseback controls, reassembly, labels, lume where present, X-ray, blueprint, tour interruption and browser history. It resizes touch views to phone and tablet dimensions. Chromium requires WebGL 2. Firefox and WebKit report skips when the runner has no WebGL 2 context. Check the run summary before claiming coverage. Test reduced motion and normal speed separately when changing transitions.

## Source guide

| Location                                                    | Responsibility                                                                             |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [main.ts](src/main.ts) and [bootstrap.ts](src/bootstrap.ts) | Load the viewer, register controls and release GPU and audio resources on exit             |
| [core](src/core/)                                           | Renderer, view sizing, render passes, frame scheduler, state and model cache               |
| [watches](src/watches/)                                     | Model catalogue, staged assembly, independent part builders, batching and picking metadata |
| [movement](src/movement/)                                   | Caliber data, train equations, mechanical meshes and animation                             |
| [materials](src/materials/) and [shaders](src/shaders/)     | Physical finishes, studio lighting, generated maps, crystal highlights and contact shadows |
| [animation](src/animation/)                                 | Tour, camera interpolation, layer travel and cached model changes                          |
| [interaction](src/interaction/)                             | OrbitControls, touch input, raycasting and component inspection                            |
| [ui](src/ui/) and [styles](src/styles/)                     | Collection, storytelling, controls, callouts, sound and responsive layout                  |

The application uses strict TypeScript for the entry points, renderer, state, catalogue, factory and numerical routines. The procedural geometry and several interaction controllers remain ES modules in JavaScript. ESLint covers both languages. Native scroll position drives the story with a GSAP easing curve. This keeps touch and history navigation under browser control.

### Frame lifecycle

1. The engine samples elapsed time. The mechanical clock advances independently from the capped camera timestep.
2. Story mode or inspection updates the camera, simulation and component transforms.
3. Visibility and material passes resolve the current cutaway. Front and back shadow maps refresh when their casters change.
4. The renderer draws the scene. Labels are projected after camera updates. A paused, stationary inspection can skip the draw.

The model cache keeps two completed assemblies. A new selection builds in bounded stages and uploads meshes before the glide begins. Repeated selections replace pending work or queue the next destination. Keep expensive construction outside the frame loop. Use the quality controller for adaptive resolution and the browser performance panel to investigate cold switches separately from steady motion.

### Add a watch

1. Add a unique reference to [catalogue.ts](src/watches/catalogue.ts). Use millimetres and an existing design when it fits. Add a new design variant only for a different geometry family.
2. Select a caliber in [calibers.ts](src/movement/calibers.ts). For a new movement, document the beat frequency, reserve, dimensions, gear ratios and any layout changes in the movement builder.
3. Set the appropriate construction flags in [factory.ts](src/watches/factory.ts). Keep reference-specific dimensions out of the renderer. Check the rear aperture, crystal, crown placement and date alignment at macro scale.
4. Verify the thumbnail, model link and movement link. Catalogue-driven tests pick up the new reference automatically. Review the hero copy and rail capacity if the collection size changes.

### Add a component or finish

Use the `part` helper in [createTools.js](src/watches/createTools.js) to create the part group, stable ID, description, rest position, travel vector and label anchor. The dial lies in XY and +Z points toward the crystal. At the reference scale one scene unit is ten millimetres. Register the part in the inspection order in [finishAssembly.js](src/watches/finishAssembly.js). Add a lead in [layers.ts](src/animation/layers.ts) if it needs a specific separation order. Preserve independently moving transforms during batching.

Use the assembly texture owner for generated canvas maps so eviction releases them. Crystal GLSL is imported as raw text by the lens builder. The contact shader is inserted into the standard material lighting pass. After changing shaders, inspect both faces, oblique views, X-ray and blueprint. Recheck the shader insertion point before upgrading Three.js.

## Publishing and rollback

GitHub Pages serves the root of `main`. The source lives under `src/`. The generated root HTML and `release/` are versioned together so the public URL can serve a complete build without a separate hosting service. Git marks both as generated. The Vite base path must match the repository name.

The [Exhibition workflow](.github/workflows/checks.yml) installs the lockfile, checks types, runs ESLint and Vitest, builds once and hands the same artifact to each browser job. Pull requests validate without publishing. The publish job synchronizes only the generated files after successful checks. A changed release on main requests a Pages build. To repeat a deployment, run the workflow from the Actions tab on main.

To roll back, create a branch from main, revert the source change that introduced the regression, and submit the revert through the same checks. For a merge commit use `git revert -m 1 <merge-sha>`. Restore generated files from the matching release together. The last single-file version is [3e1b2f4](https://github.com/eloooong/seiko-srpd55k1/commit/3e1b2f4beced889f5327bf4f084272252f93e331). Reverting the migration merge restores that layout without rewriting history.

## Scope

This project is an independent visualization. The internal clearances, hidden profiles, rotor dynamics and gear geometry are educational approximations. The dimensions are unsuitable for manufacturing or watch service. The optical model uses a procedural studio environment and an angle-dependent crystal shader. The Turtle has a solid back by design. The Presage lacks the lume control. First-time model builds can still produce short stalls on constrained hardware.
