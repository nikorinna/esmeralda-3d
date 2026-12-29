# Provenance and licences

Where each part of this project comes from, and the conditions for using it.

## Material in the repository

| Material | Origin | Licence or condition |
|---|---|---|
| Code in `scripts/` (scenes, camera, cloth, ocean, renderer, join script) | Written for this project, with AI assistance (ChatGPT, Claude and Codex under Nicole Venegas's direction) | MIT (`LICENSE`). |
| Skill in `skill/` (`SKILL.md`, four references) | Written for this project. The second table in `skill/references/troubleshooting.md` summarises ideas from a third-party MIT catalogue (see below) | MIT. |
| Media in `media/` (video, main image, process images, house and river layers, camera-move guide) | Rendered from the scenes in this repository | CC BY-NC 4.0 (`LICENSE-CONTENT.md`). |
| Comparison images in `media/` | The flag and name images are frames from an earlier version and the final film. The house and river images are renders of the finished scenes with layers switched on. The camera image is an illustration, not the measured path | Same as the media |
| `media/making-of.mp4` | Edited from the final film, the comparison images and the first drawing, with music, sea and bell sounds synthesised for this project. The drone paths are illustrations. Fonts: Young Serif and Instrument Sans (SIL OFL 1.1). Icons: [Lucide](https://lucide.dev) (ISC) | Same as the media, except the closing NV logo, which is Nicole Venegas's personal mark and is not licensed for reuse |
| Music `music.wav` and sound `river.wav` | Synthesised by `scripts/music.py` and `scripts/river_sound.py`. No recorded samples, no melodies or lyrics copied | Same as the media. |
| Geometry of the ship, house, river and lighthouse | Procedural, written for this project. No third-party models | Not applicable |
| Ship's name "ESMERALDA" and the Chilean flag | The name and a national symbol. Not owned by this project. The name is an artistic identification choice (see `HISTORICAL_ACCURACY.md`) | Presented as an unofficial recreation. Not covered by the repository licence |

## Shaders and functions: origin

| Function | File | Origin and status |
|---|---|---|
| **Caustics** `caustic` / `CAUSTICS` | `scripts/effects.js` (optional, used only in the house, `house.js`, added to the shader only with `?caustics=1`; off by default, so the function is not compiled otherwise) | Our own construction (three families of warped ridges, light where a ridge is near zero). An earlier test version followed the Shadertoy shader MdlXz8; it was removed and is not included. Not used in `main.js`, so the delivered video is not affected. Experimental |
| Value noise `vn`, `fbm`, and the hash `h1` (`NOISE` in `effects.js`, `NOISE` in `main.js`) | `effects.js`, `main.js`, `house.js`, `river.js` (through `NOISE`) | **Origin not established.** `vn` and `fbm` are the standard value-noise and fractal-sum construction, written in our own code. The hash `h1` (`fract(p*vec2(123.34,456.21))`, then `p+=dot(p,p+45.32)`) is a common shader hash, but the source of these exact constants was not found. A second hash `h` (constants 443.897 and 441.423 in `main.js`, 443.9 and 441.4 in `house.js`) is a similar shader hash with the same status. |
| Smoothstep-style fade `f*f*f*(f*(f*6-15)+10)` in `main.js` | `main.js` | The quintic fade of Ken Perlin's gradient noise, a standard formula. No credit needed beyond the citation |
| Tone mapping in `main.js`: `aces()` | `scripts/main.js` (final pass) | Stephen Hill's fitted ACES: the input and output 3×3 matrices and the `RRTAndODTFit` curve, as published in [`ACES.hlsl` in BakingLab](https://github.com/TheRealMJP/BakingLab/blob/master/BakingLab/ACES.hlsl) (MIT, Copyright (c) 2016 MJP), whose header credits Stephen Hill. The matrices are the ACES colour transforms of the Academy's [aces-dev repository](https://github.com/ampas/aces-dev) (Copyright © 2015 A.M.P.A.S., [licence](https://github.com/ampas/aces-dev/blob/v1.3/LICENSE.md)). **Credit:** ACES approximation after Stephen Hill (BakingLab), with ACES matrices from the Academy's aces-dev. Notices in [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md) |
| Tone mapping in `house.js` and `river.js`: `aces()` | `scripts/house.js`, `scripts/river.js` | Krzysztof Narkowicz's 2015 curve `x(2.51x+0.03)/(x(2.43x+0.59)+0.14)`, published in his post [ACES Filmic Tone Mapping Curve](https://knarkowicz.wordpress.com/2016/01/06/aces-filmic-tone-mapping-curve/), which offers the code under CC0 or MIT. **Credit:** ACES filmic curve by Krzysztof Narkowicz (2015) |

## Textures and third-party code

| Item | Origin | Licence or condition |
|---|---|---|
| Textures: `blue_metal_plate`, `brick_wall_10`, `cliff_side`, `fine_grained_wood`, `rough_linen`, `wood_floor_deck`, `wood_shutter` | Poly Haven. Not included: `scripts/textures.mjs` downloads them | CC0 per https://polyhaven.com/license, checked 28 December 2026. No attribution required; credited here anyway |
| **[threejs-cinematic-skill-for-agents](https://github.com/michaelheina/threejs-cinematic-skill-for-agents)** by Michael Heina | Its catalogue informed the summary table in `skill/references/troubleshooting.md`. Our text is in our own words; no code was copied | MIT. Attribution kept |
| Three.js 0.170.0 | Dependency, not included | MIT |
| esbuild 0.28.2 | Dependency, not included | MIT |
| puppeteer-core 26.3.0 | Dependency, not included | Apache-2.0 |
| FFmpeg 6.1.1 | External tool, not included. Used for encoding and joining | Check the licence of your build (LGPL or GPL, depending on options) |
| numpy and scipy | Python dependencies for the music scripts, not included | BSD-style |
