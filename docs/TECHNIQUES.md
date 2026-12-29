# Techniques

What you see in each scene, how it is made, and where to find it in the code. The scenes are the ship (`main.js`), the house (`house.js`) and the river (`river.js`), all in [`scripts/`](../scripts).

For the story behind these choices, read the [case study](CASE_STUDY.md). To run the code, see [Build and render](BUILD.md).

## The house, one change at a time

| Step | Technique | What changes |
|---|---|---|
| <img src="../media/lab-toy.webp" alt="Blockout" width="200"> | Blockout | Simple boxes to place the scene |
| <img src="../media/lab-shape.webp" alt="Form" width="200"> | Form | Tiles, shutters, branches and leaves |
| <img src="../media/lab-material.webp" alt="Material" width="200"> | Material | Brick, worn plaster and stone |
| <img src="../media/lab-light.webp" alt="Light" width="200"> | Light | Low sun and lit windows |
| <img src="../media/lab-water.webp" alt="Water" width="200"> | Water | Reflection and depth |
| <img src="../media/lab-final.webp" alt="Air and colour" width="200"> | Air and colour | Haze, glow and a film finish |

## The river, one effect at a time

| Step | Technique | What changes |
|---|---|---|
| <img src="../media/river-layer-0.jpg" alt="Base" width="200"> | Base | The channel, the bridge, the lanterns and the grass |
| <img src="../media/river-layer-1.jpg" alt="Current" width="200"> | Flow map | Water follows the channel, goes around each rock and leaves foam |
| <img src="../media/river-layer-2.jpg" alt="Mist" width="200"> | Height fog | Low mist that takes the lanterns' colour near the light |
| <img src="../media/river-layer-3.jpg" alt="Particles" width="200"> | Soft particles | Dew and fireflies that fade without a hard edge |
| <img src="../media/river-layer-4.jpg" alt="Glow" width="200"> | Selective bloom | A halo only on the lanterns and fireflies |

## Camera moves

<img src="../media/camera-moves.webp" alt="Nine camera moves tried on the ship" width="480">

Tracking, low angle, crane, orbit, drone, dolly zoom, rack focus, slow motion and whip pan. Each one is a function in `camera.js`.

## Full list

| What is seen | Technique | Where in the code | Status |
|---|---|---|---|
| Sea with waves that do not repeat | Procedural waves, computed | `ocean.js` | Tested in the video |
| Ship rising and falling with the waves | Buoyancy: the hull follows the sea's height | `main.js` | Tested in the video |
| Main flag rippling | Cloth simulation (Verlet): mass-spring with turbulent wind | `cloth.js`, used in `ship.js` | Tested in the video |
| Sails and small flags moving | Wind animation in the vertex shader (procedural, not physical) | `WIND` in `effects.js` | Tested in the video |
| Repeated rigging, leaves and blades | Instancing: many copies sharing one geometry | `InstancedMesh` in `ship.js`, `house.js`, `river.js` | Tested in the video and the house |
| Tiles, shutters, sails and rigging | Procedural modelling from rules | `ship.js`, `house.js` | Tested in the video and the house |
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
| Vignette and grain | Final colour pass | Colour pass in `house.js` and `river.js` | Tested in the house and the river |
| Slight camera pulse | A sway of a few centimetres | `camera.js` | Tested in the video |
| Camera moves | Tracking, orbit, drone, dolly zoom, rack focus, whip pan | `camera.js`, `SHOTS` list in `main.js` | Tested in the video |
| Glow on lanterns and windows | Emissive materials | `main.js`, `ship.js` | Tested in the video |
| Caustics under water (experimental, off by default) | A net of light over submerged surfaces, written for this project. Enabled only with `?caustics=1` in the house scene; when the flag is off, the function is not added to the shader | `CAUSTICS` in `effects.js`, `CAUSTICS_ON` in `house.js` | Experimental. Judged less convincing than without it, so off by default. Not used in the video |
| Subsurface light in sails | Light passing through cloth (approximate) | `TRANSMISSION` in `effects.js` | Tested in the house |
| Current that goes around rocks | Flow map | `river.js` | Tested in the river |
| Low mist | Height fog, tinted by lanterns | `MIST` in `river.js` | Tested in the river |
| Fireflies and dew | Soft particles | `river.js` | Tested in the river |
| Selective glow | Glow only on lights: drawn separately and blurred | `river.js` | Tested in the river |

**Lighthouse beam:** the code draws a rotating beam. The glow at the lamp is visible in the video; the beam itself was not checked in every frame.
