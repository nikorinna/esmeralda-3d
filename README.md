# La Esmeralda: 3D exploration with code

Three Three.js scenes built to learn one technique at a time: a house by the water, a river at dusk, and a 30-second vertical video of the training ship *Esmeralda* at sunset.

![The training ship Esmeralda at sunset, rendered with Three.js](media/hero-ship.jpg)

**Unofficial recreation, for educational purposes.** This is not official material of the Chilean Navy and has no affiliation with it. The ship's name and flag belong to their owners; they appear here only as part of the recreation.

> Status: in preparation. This repository is not published yet.

## What is here

| Folder | Contents |
|---|---|
| `scripts/` | The scenes (`main.js` ship, `laboratorio.js` house, `rio.js` river), standalone pieces (`cloth.js`, `ocean.js`, `camara.js`, `efectos.js`), the renderer, the join script and the original music |
| `skill/` | The `escena-3d-realista` skill: the method, a vocabulary of techniques with values, the camera moves, and a table of faults with their fixes |
| `media/` | The 30-second video, the house layers, the river layers and the camera-move guide |
| `docs/` | Provenance of the material and the results of the checks |

## The video

[`media/esmeralda.mp4`](media/esmeralda.mp4): 30.1 seconds, vertical, 720 × 1280 pixels, 30 fps, H.264 video and AAC stereo audio at 48 kHz. The sound is the original score, `music.wav` (see Music below).

## Practice first: one house, one change at a time

Before the ship, each technique was tested on a house by the water. Each layer adds one thing, and the result is checked before the next.

| Layer | Technique | What changes |
|---|---|---|
| 1 | Blockout | Simple boxes to place the scene |
| 2 | Form | Tiles, shutters, branches and leaves |
| 3 | Material | Brick, worn plaster and stone with PBR textures |
| 4 | Light | Low sun and lit windows |
| 5 | Water | Reflection and depth. Optional experimental caustics are available with `?caustics=1`, off by default |
| 6 | Air and colour | Haze, glow and a film finish |

The ship followed the same order: form, then material, then water, and finally light and air.

Each layer, in order:

| Layer 1: blockout | Layer 2: form |
|---|---|
| ![Blockout](media/lab-toy.webp) | ![Form](media/lab-shape.webp) |
| **Layer 3: material** | **Layer 4: light** |
| ![Material](media/lab-material.webp) | ![Light](media/lab-light.webp) |
| **Layer 5: water** | **Layer 6: air and colour** |
| ![Water](media/lab-water.webp) | ![Air and colour](media/lab-final.webp) |

## The river, layer by layer

The river shows five layers of the same scene. Each one adds one effect:

1. **Base:** the channel, the bridge, the lanterns and the grass.
2. **Current:** a flow map makes the water follow the channel, flow around each rock, and leave foam.
3. **Low mist:** height fog that takes on the lanterns' colour near the light.
4. **Soft particles:** dew and fireflies that fade without a hard edge.
5. **Selective glow:** a halo only on the lanterns and fireflies.

![Layer 0: base](media/river-layer-0.jpg)
![Layer 1: current](media/river-layer-1.jpg)
![Layer 2: low mist](media/river-layer-2.jpg)
![Layer 3: soft particles](media/river-layer-3.jpg)
![Layer 4: selective glow](media/river-layer-4.jpg)

Layers 0 to 4 are in `media/river-layer-*.jpg`.

## Techniques: what is seen, where it is, and whether it was tested

Status: **tested in the video** · **tested in the house** · **tested in the river** · **not tested**.

| What is seen | Technique | Where in the code | Status |
|---|---|---|---|
| Sea with waves that do not repeat | Procedural waves, computed | `ocean.js` | Tested in the video |
| Ship rising and falling with the waves | Buoyancy: the hull follows the sea's height | `main.js` | Tested in the video |
| Main flag rippling | Cloth simulation (Verlet): mass-spring with turbulent wind | `cloth.js`, used in `ship.js` | Tested in the video |
| Sails and small flags moving | Wind animation in the vertex shader (procedural, not physical) | `WIND` in `efectos.js` | Tested in the video |
| Repeated rigging, leaves and blades | Instancing: many copies sharing one geometry | `InstancedMesh` in `ship.js`, `laboratorio.js`, `rio.js` | Tested in the video and the house |
| Tiles, shutters, sails and rigging | Procedural modelling from rules | `ship.js`, `laboratorio.js` | Tested in the video and the house |
| Wood, metal, cloth and rock with detail | PBR materials: colour, relief and gloss | `ship.js`, Poly Haven textures | Tested in the video and the house |
| Brick and cloth relief | Normal mapping | `ship.js` | Tested in the video and the house |
| Dry and wet areas | Roughness map | `ship.js` | Tested in the video and the house |
| Ship's name and painted flags | Canvas texture: text drawn on a canvas and applied | `ship.js` | Tested in the video |
| Golden sunset light | Low sun, 6° to 25° above the horizon | `main.js` | Tested in the video |
| Soft shadows on the deck | Directional shadows with a 3072 or 4096 map | `main.js` | Tested in the video and the house |
| Distant objects lose contrast | Exponential distance fog (not volumetric) | `addFog` in `main.js` | Tested in the video |
| Sunset-coloured sky | Sky shader with the sun's position | `skyc` in `main.js` | Tested in the video |
| Reflection on the water | Mirror camera under the surface, plus sky reflection | `main.js` | Tested in the video |
| Depth of field | Blur by distance | `DOF` in `main.js` | Tested in the video |
| Film colour | ACES tone mapping and colour grading at the end | `main.js` | Tested in the video |
| Vignette and grain | Final colour pass | Colour pass in `laboratorio.js` and `rio.js` | Tested in the house and the river |
| Slight camera pulse | A sway of a few centimetres | `camara.js` | Tested in the video |
| Camera moves | Tracking, orbit, drone, dolly zoom, rack focus, whip pan | `camara.js`, `SHOTS` list in `main.js` | Tested in the video |
| Glow on lanterns and windows | Emissive materials | `main.js`, `ship.js` | Tested in the video |
| Caustics under water (experimental, off by default) | A net of light over submerged surfaces, written for this project. Enabled only with `?caustics=1` in the house scene; when the flag is off, the function is not added to the shader | `CAUSTICAS` in `efectos.js`, `CAUSTICS_ON` in `laboratorio.js` | Experimental. Judged less convincing than without it, so off by default. Not used in the video |
| Subsurface light in sails | Light passing through cloth (approximate) | `TRANSMISSION` in `efectos.js` | Tested in the house |
| Current that goes around rocks | Flow map | `rio.js` | Tested in the river |
| Low mist | Height fog, tinted by lanterns | `BRUMA` in `rio.js` | Tested in the river |
| Fireflies and dew | Soft particles | `rio.js` | Tested in the river |
| Selective glow | Glow only on lights: drawn separately and blurred | `rio.js` | Tested in the river |

Bloom on bright areas: `main.js` adds a bright-pass and six blurred levels to the final image. Implemented; visible in the video around the sun and the lamp, but not tested on its own.

**Lighthouse beam (partly verified).** In `main.js`, a post-process pass (about lines 120 to 132) marches each view ray through a rotating double cone of light around the lamp, adds haze noise, and adds a glow at the lamp. The beam's strength is set per shot (`bp`, from 0.8 to 1.0). In the frames inspected from the delivered video (2 s and 25 s, full resolution), the glow at the lighthouse lamp is visible. A distinct rotating beam cone was not identified. Eight frames were sampled at low resolution and two at full resolution, not every frame, so the beam is implemented but its visibility across the video is not verified.

Not found in the code: volumetric fog with variable density. Exponential distance fog is used instead.

## Video versions and the problems we fixed

| Version | Length | What it had | Problems and changes |
|---|---|---|---|
| Sketch | — | A flat drawing with almost no motion | Discarded: the work had to be in 3D |
| 1 | 17 s, 3 shots | Sea, sun, cadets | Ship seen from far away, no lighthouse; a close-up of the flag and hull, and a view from above were requested |
| 2 | 25.5 s, 7 shots | Flag, name, drone | The flag was backwards; the name was hard to read; **the drone moved too fast** with an uneven path |
| 3 | 30 s, 7 shots | Flag as simulated cloth, drone on a smooth curve, lighthouse on the island | Five shots were redrawn. Flag filmed from the correct side, name slower, drone on one smooth curve, sail shadows corrected |

## Reproduce

Requirements: Node.js 22 or later, FFmpeg 6 or later (tested with 6.1.1), Python 3 with `numpy` and `scipy` (only for the music), and Chromium or Chrome installed.

```sh
npm ci                                             # pinned: three 0.170.0, esbuild 0.28.2, puppeteer-core 26.3.0
node scripts/texturas.mjs                          # downloads CC0 textures from Poly Haven (needs network)
npx esbuild scripts/main.js --bundle --outfile=b.js
CHROME=/path/to/chrome node scripts/render.mjs still 6 720 1280
```

- `CHROME` sets the browser path and is required. `render.mjs` exits with a message if it is missing.
- `render.mjs` checks FFmpeg's exit status. If FFmpeg fails or cannot start, it prints `FAILED`, removes the temporary file, and exits with status 1. No `part_*.mp4` is written in that case.
- House: `npx esbuild scripts/laboratorio.js --bundle --outfile=b.js`, then `CAPAS=1 CHROME=... node scripts/render.mjs still 0,4,8 720 900`.
- River: `npx esbuild scripts/rio.js --bundle --outfile=b.js`, then `Q="layer=N" CHROME=... node scripts/render.mjs still 1 720 900`, with N from 0 to 4.

### Music

- `python3 scripts/music.py` writes **`music.wav`**: the musical score (male choir without words, low strings, drum, sea and wind). This is the version in the delivered video.
- `python3 scripts/music.py sea` writes **`sea.wav`**: sea and wind only, without the score.

The delivered video's audio track was compared with the regenerated `music.wav` (the score is deterministic: fixed random seed). The correlation was 0.99 with `music.wav` and 0.33 with `sea.wav`.

### Rendering and joining the full video (without regenerating it now)

The full video takes about an hour to render. The steps below produce it in segments that can be joined later, or re-rendered one shot at a time.

The delivered video has 903 frames at 30 fps (30.1 s) and a size of 720 × 1280. Use the same size for every segment.

1. Build the scene: `npx esbuild scripts/main.js --bundle --outfile=b.js`.
2. Render frame ranges as segments. Each call writes `part_<start>.mp4`:
   ```sh
   CHROME=... node scripts/render.mjs video 0,301 720 1280
   CHROME=... node scripts/render.mjs video 301,602 720 1280
   CHROME=... node scripts/render.mjs video 602,903 720 1280
   ```
3. Create the audio track: `python3 scripts/music.py` (writes `music.wav`).
4. Join the segments and add the audio, from the folder where the `part_*.mp4` files are:
   ```sh
   sh /path/to/esmeralda-3d/scripts/unir.sh music.wav final.mp4
   ```
   The script sorts the `part_*.mp4` files by their starting frame, joins them without re-encoding, and muxes the audio.
5. To correct one shot only, render that range again and run step 4.

The join step was tested by splitting `media/esmeralda.mp4` into two segments, joining them with `scripts/unir.sh`, and checking the result: 30.1 s, with video and audio. The renderer's failure path was tested: with FFmpeg missing from the PATH, it reported the error, wrote no output and exited with status 1. The full video was not re-rendered for this release.

## Limits

- It has a realistic look, not a photograph. Faces, hands and very close foam still do not convince.
- People are small and have no faces.
- Rendering is slow: a 25-second video took about an hour. Test frames are not.
- The lighthouse on the island is invented; it does not represent a real lighthouse.
- The ship's hull lettering, its stripes and the sail plan are not verified against photographs or plans. See `docs/HISTORICAL_ACCURACY.md`.

## Historical Accuracy & Artistic Choices

This project is an independent artistic interpretation inspired by the Chilean Navy's training ship Esmeralda. It was developed as an experiment in procedural 3D graphics, animation and AI-assisted creative workflows. It is not a historically accurate or blueprint-based reconstruction. The prominent ship-name lettering was added for visual identification, and other visual details reflect artistic choices and technical simplifications.

Camera preset names in `scripts/camara.js` are English (`travelling`, `lowAngle`, `crane`, `orbit`, `drone`). The URL parameters `capa` and `capas` in `scripts/rio.js` keep their original Spanish names so existing render commands still work.

This is an **independent artistic recreation**. It is not a technical or historically exact reconstruction of the ship, and it has no affiliation with the Chilean Navy.

- **Visual check:** the planned comparison with official photographs was not completed. The three references could not be compared (one showed only its text metadata; two addresses were not found). See `docs/HISTORICAL_ACCURACY.md`.
- **Unverified:** the position, size and typeface of the hull name; the green band and gold line; the number of sails and the rigging.
- **Based on references:** the four-masted barquentine rig, the approximate mast height, the white steel hull, the brass portholes and the Chilean flags on the masts.
- **Artistic choices:** the name "ESMERALDA" on the hull, which was placed and sized to make the ship easy to identify; the dark green band and gold line; the simplified sail arrangement; the invented lighthouse; the lighting, sky and music; and the cadets, who have no faces.

The full list, with sources, is in [`docs/HISTORICAL_ACCURACY.md`](docs/HISTORICAL_ACCURACY.md).

## Provenance and licence

See [`docs/PROVENANCE.md`](docs/PROVENANCE.md) and [`docs/CHECKS.md`](docs/CHECKS.md).

Proposed licences, pending the owner's final confirmation:

- Code and the skill: **MIT** (see `LICENSE`).
- Media (the video, the images and the river and house layers): **CC BY-NC 4.0** (see `LICENSE-CONTENT.md`). This keeps commercial use reserved.
- Third-party material keeps its own licence. The Poly Haven textures are CC0 and are downloaded, not included. Three.js is MIT. The rest is listed in `docs/PROVENANCE.md`.

The caustics function was replaced with our own code in this revision, so no third-party caustic shader remains. It is added to the house shader only with `?caustics=1`. See `docs/PROVENANCE.md`.
