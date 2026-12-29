# Nine camera moves

In `scripts/camara.js`. Each receives the centre and length of the subject, and eases in and out. Names and order come from a reference capture by another creator; the code is our own.

| Name | In English | What it communicates | Use it for |
|---|---|---|---|
| `travelling` | Tracking shot | Accompany | Something moving forward |
| `contrapicado` (preset identifier) | Low angle | Grandeur | Bows, towers, façades |
| `grua` | Crane up | Reveal the place | Opening or closing |
| `orbita` | Orbit | Show the whole object | A product, a monument |
| `dron` (preset identifier) | FPV drone | Vertigo, being there | Passing through sails, arches, streets |
| `dronFluido` | Smooth drone | Flying alongside something, unhurried | Tracing a ship, a street, a building |
| `dollyZoom` | Dolly zoom | The place closes in | A tense moment, once |
| `cambioDeFoco` | Rack focus | Moving attention from one thing to another | Two planes with a story |
| `camaraLenta` | Slow motion | Weight, detail | Water, cloth, dust |
| `barrido` | Whip pan | Energy | Joining two shots: cut at the blurriest point |

## So the computer does not show
A camera looks "geometric" when it moves at constant speed, turns at marked points, or always looks at a fixed centre. `dronFluido` avoids this:
- **Two paths:** `camino` sets where it goes; `miradas` sets where it looks. The gaze leads the path.
- **Few points:** five to seven, spaced similarly, on one long curve. Go around, not zigzag.
- **Time smoothing** of both paths, not only of the shape of the curve.
- **Slight roll** when turning, up to 8°, and a pulse of 5 to 10 cm.
- **No gaps:** before the subject leaves the frame, the next element must enter.

A still image cannot prove that a move is smooth. Draw a small frame every half second and look at them in a row.

## Rules
- One shot, one movement, one reason. Nine moves in a short video is dizzying.
- Alternate distances: far, very close, medium. Two similar shots in a row are boring.
- Test the drone frame by frame: the path must pass through real gaps.
- The sun may switch sides between shots if the colour stays consistent. Inside one shot, it may not.
- Close-up of cloth or a face: long lens (`fov` 30 to 45) and shallow depth of field.
- Durations that worked: establishing 4 to 5 s, detail 2.5 to 4 s, text that must be read 5 s or more, drone 5 to 6 s, ending 5 to 6 s.
