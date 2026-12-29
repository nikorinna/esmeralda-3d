# Build and render

How to run the scenes, render still images and join the full video. What each technique does is in [Techniques](TECHNIQUES.md), and the test results are in [Checks](CHECKS.md).

## Set up and render test frames

Requirements: Node.js 22 or later, FFmpeg 6 or later (tested with 6.1.1), Python 3 with `numpy` and `scipy` (only for the music), and Chromium or Chrome installed.

```sh
npm ci                                             # pinned: three 0.170.0, esbuild 0.28.2, puppeteer-core 26.3.0
node scripts/textures.mjs                          # downloads CC0 textures from Poly Haven (needs network)
npx esbuild scripts/main.js --bundle --outfile=b.js
CHROME=/path/to/chrome node scripts/render.mjs still 6 720 1280
```

- `CHROME` sets the browser path and is required. `render.mjs` exits with a message if it is missing.
- `render.mjs` checks FFmpeg's exit status. If FFmpeg fails or cannot start, it prints `FAILED`, removes the temporary file, and exits with status 1. No `part_*.mp4` is written in that case.
- House: `npx esbuild scripts/house.js --bundle --outfile=b.js`, then `LAYERS=1 CHROME=... node scripts/render.mjs still 0,4,8 720 900`.
- River: `npx esbuild scripts/river.js --bundle --outfile=b.js`, then `Q="layer=N" CHROME=... node scripts/render.mjs still 1 720 900`, with N from 0 to 4.

## Music

- `python3 scripts/music.py` writes **`music.wav`**: the musical score (male choir without words, low strings, drum, sea and wind). This is the version in the delivered video.
- `python3 scripts/music.py sea` writes **`sea.wav`**: sea and wind only, without the score.

The delivered video's audio track was compared with the regenerated `music.wav` (the score is deterministic: fixed random seed). The correlation was 0.99 with `music.wav` and 0.33 with `sea.wav`.

## Render and join the full video

The video is rendered in segments, which can be joined later or rendered again one at a time.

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
   sh /path/to/esmeralda-3d/scripts/join.sh music.wav final.mp4
   ```
   The script sorts the `part_*.mp4` files by their starting frame, joins them without re-encoding, and muxes the audio.
5. To correct one shot only, render that range again and run step 4.

The join step was tested by splitting `esmeralda.mp4` into two segments, joining them with `scripts/join.sh`, and checking the result: 30.1 s, with video and audio. The renderer's failure path was tested: with FFmpeg missing from the PATH, it reported the error, wrote no output and exited with status 1. The full video was not re-rendered for this release.
