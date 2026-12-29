# Faults: symptom, cause and fix

## Faults we had
| It looks like | Cause | Fix |
|---|---|---|
| The image is washed out | Too much volumetric light or haze | Lower the rays first, then the haze |
| Hard line at the horizon | Sea and sky with different air colour | The same colour function for both |
| The flag looks like corrugated cardboard | A uniform mathematical wave | `cloth.js` |
| The flag hangs limp | The wind is weaker than the cloth | Raise the wind strength in `cloth.js`; it grows with speed |
| Blue, washed-out night | The sky lights the scene too much | Lower `environmentIntensity` and darken the sky; let the lanterns lead |
| Foam looks like cream | Uniform white around the rock | Break it with two noises of different scale and lower the opacity |
| Rings or dark patches on sails and cloth | The surface shadows itself at grazing light | Raise `shadow.bias`: here it went from −0.0006 to −0.0035 |
| The flag looks reversed | Filmed from the back | Move the camera to the other side; do not mirror the image |
| The camera looks geometric | Many points, constant speed, gaze tied to the path | `droneSmooth` in `camera.md` |
| The camera passes through a sail | Untested path | One frame every half second |
| An empty moment in the middle of a shot | The subject leaves before the next one enters | Move the gaze point ahead |
| People are not visible | Behind a sail or too small | Separate them from the cloth and bring the camera closer |
| A light net burns the image | Unlimited caustics | Cap the brightness |
| The program does not compile a material | A definition lacked a line break before, or a repeated variable | Check the text inserted into the material |

## Known from others, not yet seen in our work
| It looks like | Cause | Fix |
|---|---|---|
| Sparkles that flicker | A very bright single pixel | Cap the brightness before smoothing edges |
| Everything sepia | Warmth applied to the whole image | Warm only the lights; keep shadows cool |
| Shadows that shimmer | Occlusion noise changes each frame | Fixed noise |
| A halo around objects, only in motion | Blur mixes foreground and background | Take distance into account when blurring |
| Near leaves look like polygons | Sharp, with little geometry | Blur them more |
| Grey metal with white edges | Direct highlight with no cap | Soften the maximum highlight |
| Black blocks on some equipment | A negative number raised to a power | Multiply instead of using a power |

The second table summarises, in our own words, part of the catalogue of [threejs-cinematic-skill-for-agents](https://github.com/michaelheina/threejs-cinematic-skill-for-agents) by Michael Heina (MIT licence). We read its text; we did not copy code. For landscape trailers, with volumetric clouds or spaceships, consult it directly.
