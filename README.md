# La Esmeralda

![The training ship Esmeralda sailing at sunset, a 3D scene built with Three.js](media/hero-ship.jpg)

A 30-second film of a tall ship at sunset, procedurally built with Three.js and CC0 textures. An exploration of how far a 3D scene can go when you build it one decision at a time.

Created and directed by **Nicole Venegas**, with AI-assisted development.

**[Watch the video](https://nikorinna.github.io/esmeralda.html#film) · [How I made it, in one minute (MP4 download)](https://github.com/nikorinna/esmeralda-3d/raw/main/media/making-of.mp4) · [Read the case study](docs/CASE_STUDY.md) · [See the techniques](docs/TECHNIQUES.md)**

## Why I made it

I wanted to see the *Esmeralda*, Chile's training ship, sailing at sunset: the cadets up on the yards, the flag in the wind, the sun coming through the sails.

My first attempt was a flat drawing with no movement. The colours were lovely, but nothing in it felt like the sea. So I turned the project into a question: **what makes a scene feel real?**

![Left: the first flat sketch. Right: the final 3D scene](media/first-sketch-vs-final.jpg)

*The first version and the final film.*

## How I got there

**I practised on something small.** Before going back to the ship, I built a house by the water and changed one thing at a time: shape, then materials, then light, then water and air. Seeing each change alone taught me what it was for.

![The same house in four steps: simple boxes, materials, evening light, and water with haze](media/house-steps.jpg)

**Then I tried moving water and mist.** A river at dusk was the place to test current, foam, low fog and the glow of the lanterns.

![The same river scene with its effects off and on: current, mist and glow](media/river-before-after.jpg)

*The house and river images are renders of the finished scenes with their layers switched on step by step.*

**Then I returned to the ship**, planned it shot by shot, and reviewed every version until the details held up.

## What I changed along the way

| Before and after | The decision |
|---|---|
| ![The flag before and after](media/fix-flag.jpg) | **The flag was backwards.** The camera was filming it from behind. I moved the camera to the other side of the ship and had the flag rebuilt as simulated cloth, so it has weight. |
| ![The ship's name before and after](media/fix-name.jpg) | **The name was hard to read.** I gave it its own close-up and more time on screen. |
| ![Illustration of the camera path before and after](media/fix-camera.jpg) | **The camera felt mechanical.** One long, smooth curve replaced a path full of sharp turns. *(Illustration, not the exact path.)* |

The [case study](docs/CASE_STUDY.md) tells the full story, including the research and the shot list.

## What you can learn from it

This is an educational project, and the material is here to explore:

- **[Case study](docs/CASE_STUDY.md):** the idea, the research, the decisions and the results.
- **[Techniques](docs/TECHNIQUES.md):** every effect, step by step, with its place in the code.
- **[Build and render](docs/BUILD.md):** how to run the scenes on your computer.
- **[The skill](skill/SKILL.md):** the method written as instructions that an AI assistant can follow to build another scene.

## Made with

[Three.js](https://threejs.org), a JavaScript library for 3D on the web, with custom shaders for the wind, water and light. The music is original and also generated with code. Claude was my coding partner, with support from ChatGPT and Codex.

## Good to know

This is an **unofficial artistic recreation**. It is not affiliated with the Chilean Navy and is not an exact model of the ship: the lettering, the colour bands and the sails are simplified, and the lighthouse is invented. See [what is based on references and what is artistic](docs/HISTORICAL_ACCURACY.md).

The look is realistic, not photographic. People are small and have no faces, and foam seen up close is still a weak point.

## Credits and licence

Code and skill: [MIT](LICENSE). Video, images and music: [CC BY-NC 4.0](LICENSE-CONTENT.md). Textures by [Poly Haven](https://polyhaven.com) (CC0). Full details in [provenance and credits](docs/PROVENANCE.md), [third-party notices](THIRD_PARTY_NOTICES.md) and [checks](docs/CHECKS.md).
