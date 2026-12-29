# Case study: La Esmeralda

![The training ship Esmeralda sailing at sunset, a 3D scene built with Three.js](../media/hero-ship.jpg)

**Role:** concept, research, creative direction, shot planning and review
**Format:** 30-second vertical video, with original music
**Tools:** Three.js, JavaScript, custom shaders, Python and FFmpeg, with AI-assisted development

[Watch the video](https://nikorinna.github.io/esmeralda.html#film) · [How I made it, in one minute (MP4 download)](https://github.com/nikorinna/esmeralda-3d/raw/main/media/making-of.mp4) · [Techniques](TECHNIQUES.md) · [Back to the project](../README.md)

## The idea

I asked for something simple: the *Esmeralda* sailing at sunset, with the cadets up on the yards, the Chilean flag and rays of sun.

What came back was a flat drawing. The flag floated on its own, the sails were rectangles, the sea was a set of lines, and there was no movement. The colours were beautiful, and that was worth keeping.

![Left: the first flat sketch. Right: the final 3D scene](../media/first-sketch-vs-final.jpg)

*The first version and the final film.*

"Make it more realistic" was not going to fix it. I needed to name what was missing.

## The research

I watched how creators build 3D scenes, including early results made with Claude, and noticed that the same techniques kept coming back: textures with real detail, reflections on water, low sunlight, cloth that reacts to the wind. That gave me a vocabulary and a list of things to test.

It also settled the tools. **Three.js** is a widely used JavaScript library for 3D on the web, and many of the creators I was studying work with it. I chose **Claude** as my coding partner because I had seen it produce this kind of video.

## Practising on something smaller

I set the ship aside and started with a house by the water. One change at a time, looking at the result before the next.

![The same house in four steps: simple boxes, materials, evening light, and water with haze](../media/house-steps.jpg)

*Simple boxes, then materials, then evening light, then water and haze. Rendered from the finished scene, with its layers switched on one by one.*

A river at dusk came next, to explore what the house could not show: current that goes around the rocks, foam, low mist and light that glows only where it should.

![The same river scene with its effects off and on: current, mist and glow](../media/river-before-after.jpg)

*The same scene with current, mist and glow switched off, then on.*

The order that worked became the method for the ship: **shape, materials, water, light, and air last.**

## Directing the ship

I wanted the viewer to feel that the ship was there: cloth with weight, a sea that lifts the hull, light that comes from somewhere. Three choices guided the look:

- **Light:** a low sun, so the sails glow and the shadows describe the shape.
- **Colour:** orange and violet, with the red and blue of the flag as the accent.
- **Rhythm:** seven shots, each with one job.

| Shot | What it is for |
|---|---|
| From above, with the island | Shows the place |
| The flag, close | Gives the ship its identity |
| The name on the hull | Says which ship it is |
| The bow against the sky | Gives it scale |
| The cadets on the yards | Adds a human presence |
| A flight past the sails | Brings the viewer on board |
| The profile against the sun | A calm ending |

## What the reviews changed

The film went through three versions: 17 seconds and three shots, then 25 seconds and seven shots, then 30 seconds with five of the seven shots redone. These notes made the biggest difference.

### The flag was backwards

![The flag before, with the star on the right, and after, with the star on the left](../media/fix-flag.jpg)

The star appeared on the right because the camera was filming the flag from behind. Mirroring the image would have reversed the ship's name, so the camera moved to the other side in every shot. The flag also became simulated cloth, with seams and weight, instead of a regular wave.

### The name was hard to read

![The ship's name before, small and faint, and after, large and clear](../media/fix-name.jpg)

On a phone, it was almost lost. It now has its own close-up, more time on screen and a slower camera.

### The camera felt mechanical

![Illustration of the camera path: sharp turns before, one smooth curve after](../media/fix-camera.jpg)

*An illustration of the change, not the exact path.*

The drone shot crossed between the masts with sharp turns. It now follows one long curve beside the ship, and the camera looks slightly ahead of where it is going.

## The result

A 30-second film with a procedurally built ship, sea, light and music, surfaces that use CC0 textures, and a method I can use for the next scene. I also turned that method into [a skill](../skill/SKILL.md), a set of instructions that an AI assistant can follow.

What I take from it:

- **Naming what was missing worked better than asking for more.** "The flag needs weight" led somewhere; "more realistic" did not.
- **Small tests answered questions early.** The house and the river showed me what each technique was for before I needed it on the ship.
- **Close-ups need another level of detail.** A flag that works from far away does not always work up close.

## Limits

The look is realistic, not photographic. People are small and have no faces, and foam seen up close is not yet convincing. The ship is an artistic recreation, not an exact model: see [what is based on references and what is artistic](HISTORICAL_ACCURACY.md).

## Credits

Concept, research, creative direction and review by Nicole Venegas. Code developed with Claude, with support from ChatGPT and Codex. Textures by Poly Haven (CC0). Unofficial project, not affiliated with the Chilean Navy. [Full credits and licences](PROVENANCE.md).
