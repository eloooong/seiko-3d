<div align="center">
  <h1>Seiko 3D</h1>
  <p>Explore six Seiko mechanical watches in an interactive 3D exhibition. Open the caseback, follow the gear train, and see how each movement keeps time.</p>

  <p>
    <img src="https://img.shields.io/badge/Three.js-r160-111111?logo=threedotjs&amp;logoColor=white" alt="Three.js r160" />
    <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&amp;logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&amp;logoColor=white" alt="Vite" />
    <a href="https://github.com/eloooong/seiko-srpd55k1/actions/workflows/checks.yml"><img src="https://github.com/eloooong/seiko-srpd55k1/actions/workflows/checks.yml/badge.svg" alt="Exhibition checks" /></a>
  </p>

  <p>
    <a href="https://seiko-3d.vercel.app/"><strong>Open Seiko 3D ↗</strong></a> ·
    <a href="#collection">Collection</a> ·
    <a href="#features">Features</a> ·
    <a href="#getting-started">Getting started</a> ·
    <a href="#deployment">Deployment</a>
  </p>
</div>

![Seiko 3D landing page with a black-dial Seiko 5 Sports watch in the studio](docs/images/seiko-3d-exhibition.jpg)

## Collection

| Reference | Watch                  | Caliber | Detail to look for                     |
| --------- | ---------------------- | ------- | -------------------------------------- |
| SRPD55K1  | 5 Sports               | 4R36    | Black dial and elapsed-time bezel      |
| SRPD53K1  | 5 Sports Pepsi         | 4R36    | Two-tone bezel and day-date display    |
| SSK003K1  | 5 Sports GMT Blueberry | 4R34    | Independent GMT hand and 24-hour bezel |
| SRPE93K1  | Prospex Turtle         | 4R36    | Cushion case and solid steel caseback  |
| SPB121J1  | Prospex Alpinist       | 6R35    | Internal compass ring and second crown |
| SSA405J1  | Presage Blue Moon      | 4R38    | Open-heart dial and exposed balance    |

## Features

| View or control         | What you can explore                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------------------- |
| **Collection**          | Compare six procedural models, orbit the watch, and zoom into the dial.                                   |
| **Caseback**            | View the rotor through an exhibition window where fitted, or remove and refit the caseback.               |
| **Movement**            | Follow the mainspring, gears, escapement, and balance at normal or reduced speed.                         |
| **Exploded view**       | Separate the assembly, toggle labels, and select parts for descriptions.                                  |
| **X-ray and blueprint** | Look through the assembled case or switch to a technical wireframe.                                       |
| **Model controls**      | Wind and set the hands, adjust supported calendars, and operate the GMT or compass controls where fitted. |

![An exploded Seiko SSK003K1 in the mechanism viewer](docs/images/seiko-3d-movement.jpg)

Open a model and select **Explore mechanism**. Use **Views → Rear** to see the caseback. Drag to orbit, scroll or pinch to zoom, and select a component for details. Arrow keys switch watches in the collection or step through parts during inspection. Escape closes the detail panel or returns to the collection. [Open the GMT mechanism](https://seiko-3d.vercel.app/#mechanism-SSK003K1).

## Getting started

Use Node.js 22.12 or later and a browser with WebGL 2.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. The project builds its geometry, materials, and studio lighting in the browser. It requires no API keys or runtime CDN.

| Command             | Purpose                                                             |
| ------------------- | ------------------------------------------------------------------- |
| `npm run build`     | Build the static exhibition into `dist/`.                           |
| `npm run preview`   | Serve the latest production build locally.                          |
| `npm run typecheck` | Check the strict TypeScript modules.                                |
| `npm run lint`      | Check source and tests with ESLint.                                 |
| `npm run format`    | Format source, tests, and configuration.                            |
| `npm test`          | Run unit tests for the gear train, catalogue, animation, and cache. |
| `npm run test:e2e`  | Run the browser tests against the production build.                 |

For the browser suite, run `npx playwright install chromium firefox webkit`, then `npm run build` and `npm run test:e2e`. The suite checks all six deep links, inspection modes, watch changes, and responsive controls. Add `-- --project=chromium` for a focused run.

## Source guide

| Directory                                                                                   | Responsibility                                                              |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| [`src/core`](src/core/)                                                                     | WebGL renderer, frame scheduling, viewport, and shared state.               |
| [`src/watches`](src/watches/)                                                               | Watch catalogue, procedural geometry, assembly, and model cache.            |
| [`src/movement`](src/movement/)                                                             | Caliber data, movement geometry, and mechanical simulation.                 |
| [`src/materials`](src/materials/) and [`src/shaders`](src/shaders/)                         | Studio light, generated finishes, contact shadows, and crystal reflections. |
| [`src/animation`](src/animation/)                                                           | Camera, tour, model transitions, and exploded layers.                       |
| [`src/interaction`](src/interaction/), [`src/ui`](src/ui/), and [`src/styles`](src/styles/) | Touch input, component picking, controls, and responsive layout.            |

[Development guide](docs/development.md) · [Performance measurements](docs/performance.md)

## Deployment

The primary exhibition runs on [Vercel](https://seiko-3d.vercel.app/). [`vercel.json`](vercel.json) builds the site at the domain root.

GitHub Pages serves the root of `main`. The [Exhibition workflow](.github/workflows/checks.yml) runs unit and browser checks before publishing the generated `index.html` and `release/` files. The Pages build uses relative asset URLs so it can load from the repository's project path. Edit [`src/index.html`](src/index.html) and the source modules for application changes.

## About this project

Seiko 3D is an independent educational exhibition. The movements are procedural reconstructions with simplified geometry and clearances. Use manufacturer documentation for service or repair.
