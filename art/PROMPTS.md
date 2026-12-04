# Prompts for the next sketches

Everything that has no plate yet: the rest of a game's events, every crew order, and the 18 crew portraits.
Each finished sketch becomes a pixel plate the same way as the others (`art/tools/pixelate.py`).

**Style line** (put in front of every prompt, as for the event storyboard):
"Ink and sepia wash sketch on warm paper, loose confident linework, post-apocalyptic dune sea, scrap-built sand ships
on skis and outriggers, crews wrapped in hoods, scarves, goggles and cloaks, mesas and canyon walls, hazy low sun."

**Sheets:** a grid of framed panels with a hand-lettered label above each, like the event storyboard: thin dark frame
lines and paper between the panels, so the panels can be cut out automatically. Landscape panels (about 16:10) for
events and orders, square panels for portraits. Up to 8 panels per sheet.

Ships for reference: **Lembo** = small racing catamaran with a tall rigid wing sail and an eye painted on each bow;
**Hulk** = old-world tank hull on skids with a gun turret, crane and ragged sail; **Trem** = hub hull on four
oar-like outrigger blades, two small wing sails, a bronze ram; **Toma** = small old-world machine shaped like a manta
ray, hovering, faintly glowing (no sketch yet, open for design).

---

## Sheet A · Moments of a turn (8)
| Label | Prompt | Shown when |
|---|---|---|
| BOOST | a catamaran leaping forward over the dunes, engines roaring, sand spraying from the skis | a boost succeeds |
| OVERSHOOT | a ship skating far past its mark, crew clinging to the rails, a long gouge in the sand | a boost fails |
| DRIFT | a ship carving a wide sliding arc, a curved wall of sand thrown up behind it, sails taut | a stable drift |
| SPIN-OUT | a ship spinning sideways in a cloud of dust, a sail torn loose | a drift fails |
| LOCK-ON | close-up of a hooded spotter behind a brass rangefinder, the enemy ship small in the crosshair | lock-on |
| HIT | a shell striking a hull side, splinters and plates flying, crew ducking behind the rail | a shot hits |
| MISS | a shot throwing up a fountain of sand just beside a racing ship | a shot misses |
| SHUT DOWN | a ship gliding silently on dead engines between rocks, sails slack, crew holding still | engine −1, glide |

## Sheet B · The world around the fight (8)
| Label | Prompt | Shown when |
|---|---|---|
| ON THE HORIZON | a lookout on a mast scanning the horizon, a thin dust plume far away | turn start, enemy far |
| CLOSE | two ships passing close, crews staring at each other across the sand, weapons ready | turn start, enemy near |
| HIDDEN | a ship idling behind a huge rock, the mast of another ship just visible beyond it | rock between the ships |
| SCREE | a ship grinding to a halt on loose rubble, stones scraping the hull | landing on scree |
| DUNE | a ship ploughing nose-first into a dune, sand bursting over the deck | landing on a dune |
| CRIPPLED | an engineer kneeling at a smoking, dented engine block, sparks, a broken gear | a system crippled |
| STUNNED | a crew member knocked down on deck, another dragging them to cover | crew stunned |
| GATE | an old-world arch half buried in the sand, glowing faintly, a ship racing toward it with a golden hide on deck | the relic carried to the exit |

## Sheets C–E · Crew orders (18, one sheet per faction)
### Sheet C · Mirdun (the Machine)
| Label | Crew | Prompt |
|---|---|---|
| KNOCK THEM DOWN | AYAS, Iron Captain | a crested, masked captain pointing a gauntlet at the enemy deck, gunners firing grape shot across it |
| FORGE | TALO, Forge-Master | a burly smith with a welding mask flipped up, hammering a glowing plate onto the hull at a deck forge |
| CHAIN SHOT | FILOK, Harpooner | a mohawked harpooner firing a chain of iron balls that wraps round the enemy's mast |
| JURY-RIG | PEYO, Engineer | an engineer in goggles holding a smoking engine together with wire, belts and both hands |
| SURGE | PANDRA, Reactor Tech | a reactor tech opening a heavy valve, light and steam bursting out of an old-world jar-shaped reactor |
| SALVAGE | TERSY, Scavenger | a grinning scavenger dragging a crate of scrap and parts out of a half-buried wreck |

### Sheet D · Vesti (the Heart)
| Label | Crew | Prompt |
|---|---|---|
| BATTLE STATIONS | EKTO, Captain | a bearded captain with a headband raising his arm on the bow, every crew member running to their post |
| ALL HANDS | KABBA, Caravan Mother | an old woman in a headscarf raising a staff, the whole crew, children too, grabbing ropes together |
| DOUBLE TAP | PARRI, Soldier | a soldier with goggles and a red mouth cloth firing two shots in a row from a long rifle braced on the rail |
| BRACE | NYAS, Bulwark | a broad man in a wide hat bracing a huge riveted shield against the rail as shells strike it |
| SANDSTORM | KASSA, Ecologist | a seer with a beaded braid and a feather throwing sand into the wind, a storm rising behind the enemy |
| PATCH UP | MAKAO, Medic | a medic in a pink mouth cloth bandaging a wounded crew member on deck |

### Sheet E · Yol (the Wind)
| Label | Crew | Prompt |
|---|---|---|
| TAILWIND | KALI, Wind Captain | a woman captain with a long braid and a hood lifting her scarf to the wind, the sails filling behind her |
| RAM | THESSA, Storm Rider | a warrior woman in a plumed helm at the helm, steering straight into the enemy's flank |
| AFTERBURN | IKKAR, Ace Pilot | a young pilot in a flight cap and big goggles slamming a throttle forward, flames from the engine |
| EVASIVE | TIFS, Wayfinder | a wrapped wayfinder reading the dune ripples and swinging the ship into a weaving zigzag |
| AUTO-LOCK | ARGI, Spotter | a shaved-headed spotter with tattoos and one big brass lens over the eye, aiming without blinking |
| JAM WEAPONS | LIJA, Jammer | a scout wrapped to the eyes humming through a mouth-amplifier, the enemy's gun sights cracking |

## Sheets F–H · Crew portraits (18, one sheet per faction, square panels, label = name)
Head and shoulders, three-quarter view, against plain paper; faces partly hidden by wraps, masks or goggles.
| Name | Prompt |
|---|---|
| AYAS | Mirdun captain: crested war helm with cheek guards, respirator mask, rust-stained armour |
| TALO | Mirdun forge-master: welding mask flipped up, burly, thick beard, leather apron |
| FILOK | Mirdun harpooner: mohawk, a band of war paint across the eyes, nose ring, spiked shoulder plates |
| PEYO | Mirdun engineer: goggle helmet, smudged face, tools on a harness |
| PANDRA | Mirdun reactor tech, a woman: goggle helmet with a breathing mask, glowing cables on her collar |
| TERSY | Mirdun scavenger: mohawk, red paint across the eyes, a grin, scrap trinkets on cords |
| EKTO | Vesti captain: long hair under a headband, full beard, a calm hard look |
| KABBA | Vesti caravan mother, an old woman: headscarf wrapped under the chin, earrings, deep lines |
| PARRI | Vesti soldier: goggles pushed up, a red cloth over mouth and nose |
| NYAS | Vesti bulwark, a man: wide-brimmed hat, broad shoulders, a yellow neckerchief |
| KASSA | Vesti ecologist and seer, a woman: auburn hair, a beaded braid with a feather |
| MAKAO | Vesti medic: goggles pushed up, a pink cloth over the mouth |
| KALI | Yol wind captain, a woman: an open hood, a long braid over the shoulder, a small mouth-amplifier |
| THESSA | Yol storm rider, a woman: an open helm with a tall plume, a ponytail, a fierce look |
| IKKAR | Yol ace pilot: flight cap, big round goggles, a scarf flying in the wind |
| TIFS | Yol wayfinder: wrapped in desert cloth, a green-glowing mouth-amplifier |
| ARGI | Yol spotter: shaved head with line tattoos, one big brass lens over one eye |
| LIJA | Yol jammer: wrapped to the eyes, a mouth-amplifier glowing faint green |

Portraits would be converted to small pixel portraits (for the crew cards) and larger ones (for the crew choice).
