# Reproducibility and checks

Date: 28 December 2026. Environment: Linux, Node.js 22.24.0, FFmpeg 6.1.1, system Chrome.

| Check | Result |
|---|---|
| `npm ci` in a new folder, with pinned versions | Pass. three 0.170.0, esbuild 0.28.2, puppeteer-core 26.3.0 (`package-lock.json`) |
| `node scripts/textures.mjs` (download from Poly Haven) | Pass. The textures in `PROVENANCE.md` were downloaded |
| Build of `scripts/main.js` (ship) | Pass. Bundle in 74 ms |
| Render of one ship frame (`still 6`, 540 × 960) | Pass. Flag in cloth and a sunset sky. 8.4 s |
| Build of `scripts/house.js` (house) and render of layer 1 (`still 8`, 720 × 900) | Pass. 8.1 s |
| Render of river layers 0 to 4 (`river.js`, 720 × 900) | Pass. The five layers differ and follow the order described |
| Join script `scripts/join.sh` | Pass. Two segments split from `media/esmeralda.mp4` were joined: 30.1 s, video and audio |
| Chrome path | Required through `CHROME`. `render.mjs` exits with a message if it is missing |
| FFmpeg failure path | Pass. With FFmpeg missing from PATH, `render.mjs` printed `FAILED`, removed the temporary file, wrote no `part_*.mp4` and exited with status 1 |
| Missing texture | `render.mjs` answers 404 and prints a message; the scene still renders, without that texture |
| Video format | `ffprobe`: 720 × 1280, H.264, 30 fps, 30.1 s; audio AAC, 48 kHz, stereo |
| Video audio source | Cross-correlation of the video's audio with regenerated scores: 0.99 with `music.wav`, 0.33 with `sea.wav`. So the delivered audio is the musical version |
| `music.py` default output | Default run writes `music.wav`; the argument `sea` writes `sea.wav` |
| Lighthouse | Eight frames sampled at low resolution; two (2 s and 25 s) inspected at full resolution. Lamp glow visible. A distinct beam cone was not identified (see [Techniques](TECHNIQUES.md)) |
| Build of `main.js`, `river.js` and `house.js` after the changes | Pass |
| Caustics gated behind `?caustics=1` | The function is added to the house shader only when the flag is on. Default still at layer 6 is byte-identical before and after the change (SHA-256 `2c54ae3c…`). With `?caustics=1` the still differs (`d3853f7a…`) and renders without a shader error. Used only in the house, not in the video |
| Render after the final file and variable names | Pass. 26 test frames (ship, camera moves, house and river) are identical to those of the earlier version. Rendered without the downloaded textures |

## Not checked

- A full new render of the 30-second video with the current code.
- The lighthouse beam in every frame.
- Windows and macOS.
