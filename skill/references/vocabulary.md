# Render terms: what they do and when to use them

Status: **E** tested in the La Esmeralda video · **L** tested in the lab (house) · **R** tested in the river scene · **—** not yet tested here.

Note: items marked "not confirmed" were named in this list but are not verified in the code. Do not claim them as tested.

## Form and motion
| Term | What it does | When | Where it is | Status |
|---|---|---|---|---|
| Procedural modelling | Creates tiles, shutters, sails or rigging from rules | Many similar pieces | `ship.js`, `laboratorio.js` | E L |
| Noise displacement | Deforms a surface with noise | Rocks, terrain | `main.js`, the lighthouse rock | E |
| Hydraulic erosion | Simulated droplets carve gullies into a hill | Background mountains | `erosionar()` | L |
| Fractal branching | Each branch splits into smaller branches | Trees | `ramificar()` | L |
| Instancing | Repeats thousands of leaves or people without slowing the scene | Foliage, crowds. 42,000 grass blades in `rio.js` | `InstancedMesh` | E L |
| Procedural waves | Ocean computed from physics, not a repeating animation | Open sea | `ocean.js`, `wind` 6 calm to 12 rough | E |
| Wind animation | Moves leaves and distant cloth with gusts | Outdoors, background | `VIENTO`, sails and small flags | E L |
| Cloth simulation | Wind pushes the cloth, weight pulls it down, the seam holds it | Flag, sail or cape **in the foreground** | `tela.js` (Verlet) | E |
| Bezier curves, catenary | Curved eaves, cables hanging under their own weight | Roofs, power lines, slack rigging | — | — |
| Shape grammar | Rules that assemble different buildings from the same pieces | Streets and cities | — | — |
| Greebles | Small details that give scale: pipes, boxes, antennas | Façades, ships, ports | — | — |
| Real map data (OpenStreetMap) | Raises a city's buildings from real footprints | A recognisable city | Needs network access and the credit "© OpenStreetMap contributors" | — |

## Surface
| Term | What it does | Useful values | Status |
|---|---|---|---|
| PBR materials | Real colour, relief and gloss for each material | Poly Haven textures, 1k | E L |
| Procedural noise | Stains and age without image files | `fbm(p*2.3)`, vary 20 to 40 % | E L |
| Normal mapping | Relief of each brick or plank | Scale 0.3 to 0.8 | E L |
| Roughness map | Decides what is dry and what is wet | Dry 0.7 to 0.9; wet 0.06 | E L |
| Weathering, surface imperfections | Peeling paint, rust, damp at the base of a wall | Little: too much looks dirty | E L |
| Subsurface scattering | Light passing through leaves, sails, lamp glass | `TRASPASO`, 0.6 for sails. An approximation | E L |
| Fresnel rim light | A line of light on the object's edge | `BORDE`, power 3.4, strength 0.16 | L |
| Interior mapping | Fakes rooms behind a flat window | Buildings at night | — |
| Canvas texture | Draws text or an image and applies it to a surface | Names, flags, posters, covers. This is how the ship's name was made | E |
| Parallax occlusion mapping | Sinks joints and cobbles without extra geometry | Ground seen up close | — |
| Snow by orientation | Covers only faces that point upward | Roofs, branches, stones | — |

## Water
| Term | What it does | Key | Status |
|---|---|---|---|
| Planar reflection | Reflects the scene truthfully | A second camera under the water | E L |
| Fresnel reflections | Head-on you see the bottom; at a grazing angle, the reflection | Power 5 | E L |
| Water refraction | Distorts and tints what is submerged | Greener with depth | L |
| Water caustics | Net of light over what is submerged | `CAUSTICAS`. Soft if the reflection dominates | L |
| Flow map | The current follows the channel, goes around rocks and leaves foam behind | Rivers, canals. Two out-of-phase copies stop the pattern from stretching. `rio.js` | R |
| Wetness map, rain ripples | Puddles and rain rings on the ground | Wet street. The wet base is tested; the rings are not | — |
| Droplet refraction | Droplets on glass that invert what is behind | Train or car windows | — |

## Light and air
| Term | What it does | Key | Status |
|---|---|---|---|
| Golden hour lighting | Low, warm sun; long, cool shadows | Sun 6° to 25° above the horizon | E L |
| Soft directional shadows | Ground the objects on the floor | Map of 3072 or 4096 | E L |
| Ambient occlusion | Darkens corners and junctions | `OCLUSION`, radius 0.5 m | L |
| Global illumination | Light that bounces and tints nearby surfaces | Here it is approximate: sky, ground and lamp | L |
| Volumetric light (sun shafts) | Visible rays cut by sails or trees | Not confirmed in the code. There is only a comment in `main.js`. Lower this first if the image washes out | Not confirmed |
| Distance fog (exponential) | Distant objects lose contrast and take the colour of the air | `addFog` in `main.js`: density 0.0004 in open sea; 0.0034 in a short scene. Not volumetric | E L |
| Emissive bloom | Halo on windows, lighthouses and the sun | Only above a brightness of 1.25 | E L |
| Atmospheric scattering | Sky colour from the sun's altitude | Dawns, flights | — |
| Volumetric clouds | Clouds with volume that can be flown through | Flights. Very slow without a graphics card | — |
| Height fog | Mist that stays low and is tinted near a lantern | Valleys, rivers, early sea. Start with little: `BRUMA` in `rio.js` | R |
| Practical lights, low key | Few lights, all visible in the scene: lanterns, windows | Night. One warm light per lantern and the rest cool and dark | R |
| Soft particles | Dew and fireflies that fade when they touch something, with no hard edge | Bring the air to life. Fire, rain and snow are not yet done | R partial |
| Selective bloom | Glow only on what gives light | Lanterns and fireflies are drawn separately; the rest is black so the bloom only picks them up. Better than a general night glow | R |
| Image-based lighting | The sky lights the whole scene | Already in use without the name: `scene.environment`. If the scene looks blue and washed out, lower its intensity | E R |
| Sky shader | A sky painted with code, for any hour | `skyc()` | E L R |

## Camera and colour
| Term | What it does | Key | Status |
|---|---|---|---|
| Depth of field | Blurs what does not matter | `DESENFOQUE`, aperture 0.006 to 0.05 | E L |
| Motion blur | Trail according to camera speed | Today only in `barrido`. Missing in the others | E partial |
| Camera pulse | A minimal sway, as if held by a person | 5 to 10 cm. More looks like an error | E |
| Halation, lens grain | Reddish halo on strong lights and film grain | Very little. The grain is there; the reddish halo is not | E partial |
| ACES filmic tone mapping | Strong lights keep their detail | Exposure 0.8 to 1.0 | E L |
| Colour grading | Cool shadows, warm lights, vignette, grain | Always last | E L |

## How to ask for it
"Golden hour, with the sun behind the ship. Sails that let light through. Procedural sea with Fresnel reflection. Light rays cut by the sails. Aerial perspective over the lighthouse."

## Where this list came from
Assembled from reference reels by creators who are not named here. A second batch came from transcripts and captures of reference material; a third batch from reel scripts. Each technique was then tested in our scenes, and the status column shows where.
