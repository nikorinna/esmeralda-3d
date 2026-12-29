# Provenance and licences

Status: candidate for review, not published. Items marked **Owner decision** need Nicole's confirmation.

## Material in the repository

| Material | Origin | Licence or condition |
|---|---|---|
| Code in `scripts/` (scenes, camera, cloth, ocean, renderer, join script) | Written for this project, with AI assistance (ChatGPT, Claude and Codex under the owner's direction) | Proposed: MIT (`LICENSE`). **Owner decision** |
| Skill in `skill/` (`SKILL.md`, four references) | Written for this project. The second table in `skill/references/fallas.md` summarises ideas from a third-party MIT catalogue (see below) | Proposed: MIT. **Owner decision** |
| Media in `media/` (video, cover, house and river layers, camera-move guide) | Rendered from the scenes in this repository | Proposed: CC BY-NC 4.0 (`LICENSE-CONTENT.md`). **Owner decision** |
| Music `music.wav` and sound `rio.wav` | Synthesised by `scripts/music.py` and `scripts/river_sound.py`. No recorded samples, no melodies or lyrics copied | Same as the media. **Owner decision** |
| Geometry of the ship, house, river and lighthouse | Procedural, written for this project. No third-party models | Not applicable |
| Ship's name "ESMERALDA" and the Chilean flag | The name and a national symbol. Not owned by this project. The name is an artistic identification choice (see `HISTORICAL_ACCURACY.md`) | Presented as an unofficial recreation. Not covered by the repository licence |

## Shaders and functions: origin

| Function | File | Origin and status |
|---|---|---|
| **Caustics** `caustic` / `CAUSTICAS` | `scripts/efectos.js` (optional, used only in the house, `laboratorio.js`, added to the shader only with `?caustics=1`; off by default, so the function is not compiled otherwise) | **Historical attribution:** the first version closely followed the Shadertoy shader **MdlXz8** ("tileable water caustic"). Its author and licence were not confirmed. That version was removed before the first public release. **Current function:** our own construction (three families of warped ridges, light where a ridge is near zero). It is not derived from MdlXz8 and is not used by default. Not used in `main.js`, so the delivered video is not affected. **Still open:** the owner has judged it less convincing than without it; it stays experimental |
| Value noise `vn`, `fbm`, and the hash `h1` (`NOISE` in `efectos.js`, `NOISE` in `main.js`) | `efectos.js`, `main.js`, `laboratorio.js`, `rio.js` (through `NOISE`) | **Origin not established.** `vn` and `fbm` are the standard value-noise and fractal-sum construction, written in our own code. The hash `h1` (`fract(p*vec2(123.34,456.21))`, then `p+=dot(p,p+45.32)`) is a common shader hash, but the source of these exact constants was not found. A second hash `h` (constants 443.897 and 441.423 in `main.js`, 443.9 and 441.4 in `laboratorio.js`) is a similar shader hash with the same status. **Recommended resolution:** keep the code only if its author confirms it wrote it; otherwise replace all hashes with one hash we write and document, and re-test the render. Hash functions are not copyrightable in the same way as artistic code, but credit or rewrite removes the doubt |
| Smoothstep-style fade `f*f*f*(f*(f*6-15)+10)` in `main.js` | `main.js` | The quintic fade of Ken Perlin's gradient noise, a standard formula. No credit needed beyond the citation |
| Tone mapping in `main.js`: `aces()` | `scripts/main.js` (final pass) | Stephen Hill's fitted ACES: the input and output 3×3 matrices and the `RRTAndODTFit` curve, from his public ACES approximation. The curve appears in his shared code, reproduced by Unity and others. The matrices are the ACES colour transforms of the Academy's ACES dev repository (Copyright 2015 AMPAS, permissive licence). **Attribution to add:** "ACES approximation after Stephen Hill (BakingLab), with ACES matrices from the Academy's aces-dev" |
| Tone mapping in `laboratorio.js` and `rio.js`: `aces()` | `scripts/laboratorio.js`, `scripts/rio.js` | Krzysztof Narkowicz's 2015 curve `x(2.51x+0.03)/(x(2.43x+0.59)+0.14)`, published in his blog post and gist "ACES Fitting". **Attribution to add:** "ACES filmic curve by Krzysztof Narkowicz (2015)" |

## Textures and third-party code

| Item | Origin | Licence or condition |
|---|---|---|
| Textures: `blue_metal_plate`, `brick_wall_10`, `cliff_side`, `fine_grained_wood`, `rough_linen`, `wood_floor_deck`, `wood_shutter` | Poly Haven. Not included: `scripts/texturas.mjs` downloads them | CC0 per https://polyhaven.com/license, checked 28 December 2026. No attribution required; credited here anyway |
| **threejs-cinematic-skill-for-agents** by Michael Heina | Its catalogue informed the summary table in `skill/references/fallas.md`. Our text is in our own words; no code was copied | MIT. Attribution kept |
| Three.js 0.170.0 | Dependency, not included | MIT |
| esbuild 0.28.2 | Dependency, not included | MIT |
| puppeteer-core 26.3.0 | Dependency, not included | Apache-2.0 |
| FFmpeg 6.1.1 | External tool, not included. Used for encoding and joining | Check the licence of your build (LGPL or GPL, depending on options) |
| numpy and scipy | Python dependencies for the music scripts, not included | BSD-style |

## Items still to decide or do

1. **Caustics.** Experimental, off by default. Our own function, excluded from the shader source unless `?caustics=1` is set. Checked by hash: the default still is unchanged by the gate. No further shader iterations are planned.
2. **Hashes and noise.** Confirm authorship, or replace with one documented hash.
3. **ACES attributions.** Add the wording above to `README.md` and the skill.
4. **Licences.** Owner confirmation of MIT for code and skill, and CC BY-NC 4.0 for media.
5. **Reference creators.** Their handles were removed from the skill references. Techniques are credited generically.
