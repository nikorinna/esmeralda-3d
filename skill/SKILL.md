---
name: escena-3d-realista
description: Build short, realistic-looking 3D videos or images with code (Three.js), for example a ship, a house, a landscape, a lighthouse or a sunset, with art direction, camera moves, materials, light and original sound. Use for requests like "3D video", "make it realistic", "cinematic scene" or "move the camera like this" (requests in Spanish also apply). Not for flat drawings, pixel art, illustrated characters or editing recorded video.
version: 1.3
---

# Realistic 3D scene

The idea leads; the technical words serve it. "Make it realistic" says nothing. Say what is seen, with what light, and what the camera does.

Read as needed:
- `references/art-direction.md`: **always**, before building.
- `references/vocabulary.md`: which technique to use, and with which values.
- `references/camara.md`: the camera moves and how to make them smooth.
- `references/fallas.md`: when something looks fake or strange, look up the symptom here.

## 1. Understand
- Look at the frames of the reference video and the photos. A transcript is not enough.
- If the object exists, check its facts: number of masts, colours, name, flag.
- State in one sentence what the viewer should feel. Ask only about what would change the result.

## 2. Shot list, in words
Show a table with seconds, what is seen, movement and light, before generating the video. Any piece about something with an identity includes:
- a shot that places the whole location;
- a close-up of what identifies it: name, flag, product face;
- a human detail or a texture detail;
- a calm ending.

## 3. Build in layers
Form, motion, materials, wear, light, water, air, colour. In that order: each layer depends on the previous one. Do not use every word; choose the ones the scene needs.

- **Ugly first.** Simple blocks with the final camera. If the composition fails this way, no texture will save it.
- **One change at a time**, and look at the image after each one. If there is a reference, put it side by side.
- **Save each version** before a big change. The version the person approved is the base.
- All motion depends on the video's time, so any single frame can be drawn on its own.

`scripts/` contains two complete scenes as a starting point:
- `main.js`, `ship.js`, `ocean.js`: a ship at sea. Shots are in the `SHOTS` list.
- `laboratorio.js`: a house by the water, with layers 0 to 8 to compare.
- `rio.js`: a river at dusk with a bridge and lanterns, in five layers (`Q=layer=0` to `4`; `Q=layers=2.6` shows them one after another). Base for running water, grass, mist and night.
- `efectos.js`, `camara.js` and `cloth.js`: standalone pieces for another scene.

```sh
npm ci                                   # pinned dependencies
node scripts/texturas.mjs                # CC0 textures from Poly Haven
npx esbuild scripts/main.js --bundle --outfile=b.js
CHROME=/path/to/chrome node scripts/render.mjs still 1,6,12 540 960   # test frames
CHROME=/path/to/chrome node scripts/render.mjs video 0,150 720 1280   # a range of frames
python3 scripts/music.py                 # original music; needs numpy and scipy
```

`CHROME` is required in every render command: it is the path to a Chrome or Chromium binary.

Lab: `npx esbuild scripts/laboratorio.js --bundle --outfile=l.js` and `CHROME=/path/to/chrome JS=l.js CAPAS=1 node scripts/render.mjs still 0,4,8 720 900`. The nine camera moves: `CHROME=/path/to/chrome JS=b.js Q=nueve=2.2 node scripts/render.mjs still 0 720 1280`.

Poly Haven needs network permission for `api.polyhaven.com` and `dl.polyhaven.org`. Without it, draw the textures with code and say so.

## 4. Look before generating
Draw the start, middle and end of **each** shot at small size and look at them. Correct there. Look for: a camera passing through something, a cut-off subject, a washed-out image, floating instead of touching the water, reversed text, stiff cloth, the same colour in lights and shadows.

Then check the **motion**: one frame every half second, in a row. Some faults only appear there. `CHROME=/path/to/chrome Q=solo=5 node scripts/render.mjs still 0,0.5,1 360 640` draws a single shot with its own clock (the first is shot 0).

## 5. Generate and check
- Without a graphics card, 3 to 5 seconds per frame at 720 × 1280 (the size of the delivered video). A 30-second video takes well over an hour. Warn before starting. Generate once, in the background and in segments.
- **A correction does not require repeating everything.** Generate only the changed shot (`CHROME=/path/to/chrome Q=solo=N node scripts/render.mjs video 0,FRAMES 720 1280`) and join again. See `scripts/unir.sh` in the repository.
- Join with ffmpeg (`concat`, `-c:v copy`) and add the sound.
- Check duration, volume and real motion between frames. Do not say it moves without comparing frames.
- Deliver a light copy for phones. Do not replace earlier versions.

## When a new reference arrives
If someone shares a video or capture to learn a technique, compare it with `references/vocabulary.md` and `references/camara.md`. Say whether we already have it. If it is new, test it on a still image before proposing to add it.

## Limits
- People: small and without faces. Never a recognisable real person.
- Music: original, or with verified permission. Do not copy anthems or recordings from the internet.
- Do not reproduce other people's characters or designs. From a reference video you learn the technique, not the scene.
- It has a realistic look, not a photograph. Faces, hands and very close foam still do not convince.

## Routes that exist but have not been tested
- Passing the 3D video through an image or video model (for example, Figma Weave) to give it another finish. It is a separate service, may cost money and can change details such as names and flags. Ask first.
- Using an image model as art director: show it a frame, ask for a "cinematic" version, and note the differences to correct the scene.

Version 1.3
