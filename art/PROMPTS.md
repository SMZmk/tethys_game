# Prompts for the next sketches

Sheets A–M are done and in the game. **Open: sheets N–R at the end** (the underworld below the wrecks, and the new
instruments: the engine switchboard, the helm, the targeting glass, the delve scanner).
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

---

# Sheets I–M (December 2026) · delivered and wired

All five sheets arrived and are in the game: the heist (I) and hazards (J) as delve plates (`art/sketches/delve/`),
the Olympic race (K) as chronicle plates `race-*` (`art/sketches/race/`), the loot icons (L) as 40 px colour icons
(`art/tools/icons.py` → `web/iconart.js`; the energy cell marks the "Install the core" button), and the Toma (M) as
the top-down and side sprites. The prompts are kept below for reference and re-rolls.

Same style line and sheet layout as above. The **key** is the file name the game looks for. Panels can come as one sheet per group or as single images named by key.

## Sheet I · The heist: lifting the relic and escaping the vault (6, landscape)
| Label / key | Prompt | Shown when | Stand-in today |
|---|---|---|---|
| THE LIFT · `delve-LIFT` | two hooded delvers heaving a gilded hide out of a half-open wheel-locked vault door; warm gold light spills over their goggles; dust lifts off the floor and the whole chamber is starting to tilt | the vault opens: "A RELIC! The wreck wakes" | the vault door |
| THE SAND CLOCK · `delve-ESCAPE` | a steep, tilted shaft inside the wreck; sand pouring in torrents through cracks above; one delver hauling the relic up on a rope, the other bracing on a ladder; a lamp swinging | each turn of the climb | the sand breach |
| OUT IN TIME · `delve-OUT` | the crew bursting out of a hatch on the wreck's hull in a geyser of sand, relic in arms, rolling onto the dune; their own ship anchored beside, hands reaching down | out in time | the salvage on the sand |
| BURIED · `delve-BURIED` | the vault door half drowned in sand; a gold glint sinking out of reach; one delver dragging the other back by the collar | the sand clock runs out: the relic is lost | the sand breach |
| LET IT GO · `delve-DROP` | a delver letting the rope slip, the gilded hide sliding back down into the dark, sand streaming after it | the relic dropped to climb light | (none) |
| THE HAUL ON DECK · `delve-HAUL` | the haul laid out on the deck under the low sun: a gilded hide, old-world gears green with patina, bolts and plates; the whole crew crowded round grinning, someone holding a piece up to the light | sorting the loot | the salvage on the sand |

## Sheet J · Hazards that still borrow a crop (3, landscape)
| Label / key | Prompt | Stand-in today |
|---|---|---|
| COLLAPSE · `delve-COLLAPSE` | a roof of cracked glass and steel girders caving in under the dune; delvers diving aside; signs and moving stairs half buried | the top of the mall panel |
| ACCIDENT · `delve-ACCIDENT` | a rusted chain snapping on a catwalk over a long drop; one delver falling, the other grabbing a wrist; hooks swinging | the top of the factory panel |
| BOOBY TRAP · `delve-TRAP` | the hatch of a wreck blowing up in a burst of sand and scrap; a thin wire tied to the hatch wheel; delvers thrown back onto the hull | the breach panel |

## Sheet K · The Olympic race (6, landscape)
| Label / key | Prompt | Shown when |
|---|---|---|
| THE START · `race-start` | two sand ships side by side at a start line of old-world pylons; crowds on the mesa rims under awnings and banners; a starter on a pillar blowing a long horn | a new stage begins |
| THE GREAT RUN · `race-great` | the deciding stage at dusk: ships racing through a narrow canyon lit by torches along the rim, the crowd's fires above | match point: the Great Run |
| THE PITS · `race-pits` | between stages: bazaar pit crews patching a hull and swapping parts; a merchant weighing a gilded relic on bronze scales | between stages (the Bazaar buys the relics) |
| TOWED OUT · `race-towed` | a wrecked sand ship towed out of the race by a line of beasts or a big hauler, its crew walking alongside, smoke still rising | a ship sunk in a stage |
| THE THEFT · `race-steal` | a harpoon line ripping a crate with a gilded hide off the enemy deck; the enemy crew grabbing after it | a relic stolen by a locked-on hit |
| THE CHAMPION · `race-champion` | the winning crew on deck at sunset, wreaths of dry desert thorn on their heads, holding up a bronze tripod (the old prize of the games), the crowd on the mesa cheering | the Olympic race is won |

## Sheet L · Loot icons (9, small square panels, plain paper behind)
The loot cards use small pixel icons coloured by rarity (bone = salvage, bronze = piece, verdigris = rare, gilt = relic).
Today they are simple placeholder icons (a nut, a gear, a hide). Draw each as one object, centred, strong silhouette:
| Label / key | Prompt |
|---|---|
| RELIC · `icon-relic` | a gilded hide (fleece) folded over a pole, gold thread catching the light |
| LEGENDARY · `icon-legend` | the same hide, glowing from within, small rays around it |
| RARE PIECE · `icon-rare` | an old-world gear, finely made, crusted with green patina |
| BOOST · `icon-BST` | a flared engine nozzle with a fuel line |
| DRIFT · `icon-DFT` | a ski runner with a fin |
| WEAPONS · `icon-WPN` | a gun breech with a shell |
| HULL · `icon-HULL` | a riveted armour plate |
| ENERGY · `icon-ENG` | a jar-shaped old-world power cell |
| SPARE PARTS · `icon-parts` | a handful of bolts, a nut and a bent spring |

## Sheet M · The Toma (open design)
The Toma is the only ship without a sketch. Two panels: **top-down** (for the map sprite) and **side view** (for the
crew cards): a small old-world machine shaped like a manta ray, hovering a hand's breadth over the sand, faint glow
from seams along its back, a tiny cockpit blister, two scavengers riding it. Optional third panel: the Toma slipping
past a sentinel in a wreck (its "slips past" ability).


---

# Sheets N–R (December 2026) · open

## Rules that keep the phone layout intact (read first)

The game is played in portrait on phones about **360 px wide**. The action panel under the board is the only place
these pieces live, so every piece must fit in it:

- **No lettering inside the art.** Labels, numbers and odds come from the game, in its own font. A hand-lettered
  label *above* each panel on the sheet is fine (it is cut off), as on the earlier sheets.
- **Plain, flat paper behind every piece** (or pure white), no scene, no shadow on the paper: the game cuts the
  paper away and lays the piece on its dark panel.
- **One piece per panel, centred, with a margin of about 10 % all round**, nothing touching the frame.
- **Fixed shapes:** the instruments are drawn for these boxes on the phone. Keep to the aspect ratio:
  - wide strip **2:1** (shown at 320 × 160),
  - square **1:1** (shown at 140 × 140),
  - tall **1:2** (shown at 70 × 140).
- **Readable when small:** strong silhouettes, thick outlines, few fine lines. Each piece must still read at a
  quarter of its size (the game pixelates it to the sepia ramp, like the plates).
- **States as separate panels:** when a part moves (a switch, a lever, a wheel), draw each position as its own
  panel, same framing, same size, only the moving part changes. The game swaps them; it does not redraw them.
- **Instrument style line** (instead of the scene style line for sheets O–R): "Ink and sepia wash technical sketch
  on warm paper, old-world instrument salvaged and repaired by desert crews: brass, bakelite, riveted steel, cloth
  tape and wire wraps, small glass lamps; front view, flat, no perspective, plain paper behind."

## Sheet N · The underworld below the wrecks (6, landscape 16:10, scene style line) · DELIVERED, in the game

Homeric hints, never spelled out. These become new delve plates (hazards and rooms); keys in brackets.

| Label / key | Prompt |
|---|---|
| **The Cyclops** `delve-CYCLOPS` | "Inside a buried old-world factory hall, a towering sentinel machine with one huge round glowing lens for an eye wakes up among hanging chains; two hooded delvers freeze in its single beam, one pressed flat behind a crate. The eye is the brightest thing in the picture." |
| **The giants' shore** `delve-GIANTS` | "From the rim of a narrow canyon harbour of rusted hulls, enormous scavenger giants in rags and scrap armour hurl boulders down at a small sand ship trapped in the gorge; crew run for the hatch; dust and falling rock; the giants are huge dark silhouettes against the low sun." |
| **The shades** `delve-SHADES` | "A dark flooded hall of the old world, where flickering pale holograms of people from the past stand in rows, half transparent, faces turned toward two hooded delvers carrying a lamp; some reach out; scan lines and gaps in their bodies; eerie, quiet, a pit of light in the middle of the floor." |
| **The ferryman** `delve-FERRY` | "A drowned old-world transit tunnel turned river of black sand; a half-sunken monorail car glides along it, and at its front a tall hooded hologram ferryman holds a long pole; two delvers wait on the platform, one holding out a glowing coin-like disc." |
| **The fields of shades** `delve-ASPHODEL` | "A vast underground plaza under a cracked dome, grey with dust and pale flowering weeds, filled with faint hologram crowds frozen mid-step, a festival of the dead; far away the glow of a vault door; two small delvers cross it in silence." |
| **The singing beacon** `delve-SIRENS` | "A shaft deep in a wreck where an old-world beacon still sings: rings of sound drawn as rippling lines fill the air; one delver walks toward it entranced, the other ties him to a pillar with rope and wraps cloth over his own ears." |

## Sheet O · The engine switchboard (wide strip 2:1, instrument style line) · DELIVERED, in the game

The ENG panel becomes a switchboard: four heavy switches, ENGINE, BOOST, DRIFT, WEAPONS (the game writes the names).

| Label / key | Prompt |
|---|---|
| **Board** `eng-board` | "A long riveted brass and bakelite switch panel, front view, four empty switch sockets in a row with a column of four small round glass lamps above each socket, a pressure gauge at the left end, wire bundles taped along the bottom edge." |
| **Switch 0 … 3** `eng-sw-0` … `eng-sw-3` | Four panels: "One heavy knife-switch lever on a round bakelite base, front view: (0) thrown fully down, (1) a quarter up, (2) three quarters up, (3) fully up, hard against its stop." Same size and framing in all four. |
| **Lamp off / on** `eng-lamp-0`, `eng-lamp-1` | "A small round glass indicator lamp in a brass ring, front view: dark and empty / glowing warm amber with a bright core." |
| **Free-flow core** `eng-core` | "A small cylindrical old-world energy core clipped into a brass cradle with a glass window, glowing with a pale blue-white light, wires running out both ends." (shown on the board when relic-core power flows freely) |

## Sheet P · The helm: wheel and throttle (square and tall, instrument style line) · DELIVERED, in the game

The NAV choice becomes a ship's wheel for the turn and a throttle lever for the speed.

| Label / key | Prompt |
|---|---|
| **Wheel 0** `helm-wheel-0` | "A ship's steering wheel built from scrap, front view: an iron rim wrapped with cloth tape, eight spokes ending in turned wooden handles, a brass hub with a painted eye; one handle is marked with a red rag; the red-rag handle points straight up." |
| **Wheel L1–L4, R1–R4** `helm-wheel-l1` … `helm-wheel-r4` | Eight panels: the same wheel turned so the red-rag handle points 30°, 60°, 90°, 120° to the left, and the same to the right. Same size, same framing, only the wheel turns. |
| **Throttle 1–4** `helm-throttle-1` … `helm-throttle-4` | Four tall panels: "A tall throttle lever in a notched brass quadrant with four notches, front view, a worn leather grip on top; the lever sits in notch 1 (lowest) / 2 / 3 / 4 (top, red zone painted on the quadrant)." |
| **Boost / drift** `helm-boost`, `helm-drift` | "A big round push-button with a hinged safety cover flipped open, front view" / "a short stubby side lever with a ratchet, front view" (the two ways to fly the move). |

## Sheet Q · The targeting glass (square 1:1, instrument style line) · Lembo DELIVERED; the other three: sheets Q2–Q4 at the end (the game shows the Lembo glass for every target until then)

The attack arc shows the enemy as a small blueprint; tapping a part picks what to aim at (hull, speed, boost, drift,
weapons, crew). One panel per hull, all four drawn the same way.

| Label / key | Prompt |
|---|---|
| **Lembo / Hulk / Trem / Toma** `aim-SKIFF`, `aim-HAULER`, `aim-DREAD`, `aim-RELIC` | "A blueprint seen through a round brass targeting glass with a fine crosshair: the [ship] drawn from above in clean pale lines on a dark blue-grey ground, its parts clearly separated by gaps: the hull body, the engines at the stern, the sails or fins, the gun, the crew deck. No lettering." Ships as in the reference line above. |
| **Part highlights** `aim-hl-hull` … `aim-hl-crew` | For one hull (the Trem), six more panels of the same blueprint in which only one part is filled with a bright amber hatch: hull, engines, sails, gun, crew deck. (The game uses these as the pattern for the others.) |
| **Ring** `aim-ring` | "Only the round brass targeting glass with crosshair and range ticks at 1, 2 and 3, empty inside." |

## Sheet R · The delve scanner (wide strip 2:1, instrument style line) · DELIVERED, in the game

The delve panel becomes an old-world handheld scanner held in gloved hands: it shows signals, never words. The game
draws the waves on its screen; the sketch gives the instrument and the reference pictures for each kind of signal.

| Label / key | Prompt |
|---|---|
| **Scanner** `scan-frame` | "Seen from the holder's eyes: two gloved hands holding a battered old-world scanner, a wide oval screen in the middle (left empty, plain paper), a round needle gauge on the left, a row of three small lamps on the right, an antenna taped with cloth on top, scratches and a cracked corner." |
| **Calm** `scan-calm` | "The scanner's oval screen alone: a slow, low, even sine wave, a few faint dots." (nothing much down there) |
| **Rooms ahead** `scan-rooms` | "The scanner's screen: rings spreading out from the bottom like sonar, three echo arcs at different depths." (more chambers below) |
| **Loot** `scan-loot` | "The scanner's screen: a calm wave broken by tall, sharp, bright spikes in a cluster." (something worth having) |
| **Energy signature** `scan-core` | "The scanner's screen: one huge bright pulse in the centre with radiating lines, the rest of the wave pulled toward it." (a relic or core) |
| **Danger** `scan-danger` | "The scanner's screen: a jagged, broken, noisy wave with static blocks and a thick dark band across it." (a hazard ahead) |
| **Needle low / high** `scan-needle-0`, `scan-needle-1` | "The round needle gauge alone, front view: needle resting far left / needle swung hard right into a hatched zone." |

## Sheet S · The delve console (frame, 8-bit chamber map, sensor; three style lines) · DELIVERED, in the game (the middle frame is used as a stretching screen for the log, not stacked)

The delve window becomes a handheld console: a brass frame around several small screens. The main screen shows the
painted plate (as now); a second screen draws the wreck as an **8-bit map**, chamber by chamber; a third holds a
**sensor** whose bars ping and fizzle with what lies in the next chamber. The game writes all text and numbers
(the DCs, the names).

The window is **as wide as the phone (about 360 px) and grows downward**, so the frame comes in three slices that the
game stacks: a top cap, a middle that repeats as often as needed, and a bottom cap. All three are the same width and
must line up at the joins.

**Frame style line:** the instrument style line above, plus "the openings for the screens are left empty, plain
paper".
**Pixel style line** (map tiles and sensor only): "8-bit pixel art, crisp square pixels, no anti-aliasing, only four
colours: black, dark green, mid green, bright phosphor green, flat, front view, no lettering."

| Label / key | Shape | Prompt |
|---|---|---|
| **Top cap** `dcon-top` | wide 4:1 | "The top of a battered handheld scanning console, front view: a thick riveted brass rim with rounded corners, a stubby antenna and a small dish taped on at the right, three tiny round glass lamps at the left, a blank brass name plate in the middle; along the bottom edge the top of a big empty rectangular screen opening begins (plain paper inside)." |
| **Middle** `dcon-mid` | wide 4:1, **tiles top to bottom** | "The two side rails of the same console, front view: riveted brass strips at left and right with cable bundles and cloth tape running down them, the whole middle left empty (plain paper). The top and bottom edges cut straight across so the strip can be stacked on itself without a seam." |
| **Bottom cap** `dcon-bot` | wide 4:1 | "The bottom of the same console, front view: the rails close into a thick rounded brass base with a round speaker grille at left, two knurled knobs, a toggle switch and a strap loop; the top edge continues the side rails, the middle above them left empty (plain paper)." |
| **Screen bezel** `dcon-bezel` | square 1:1 | "A small square screen bezel of the same console, front view: dark bakelite rim with four screws, rounded corners, the screen itself left empty (plain paper)." (Used around the map and the sensor.) |
| **Map: the ship** `map-ship` | square 1:1, pixel style | "A tiny sand ship seen from the side, sitting on a line of dunes, a rope ladder hanging down into a dark hole." |
| **Map: shaft** `map-shaft` | tall 1:2, pixel style | "A short vertical shaft of broken metal walls, a ladder down its middle." (Joins one chamber to the next.) |
| **Map: unknown chamber** `map-dark` | square 1:1, pixel style | "A chamber outline drawn in dotted dark green, empty and black inside, a faint question of shapes." |
| **Map: chamber here** `map-here` | square 1:1, pixel style | "A chamber lit by a lamp: walls of rusted plates, two tiny delvers standing in the middle, a soft halo around them." |
| **Map: chamber found** `map-found` | square 1:1, pixel style | "The same chamber, empty of people, with an open crate and a bright tick-shaped glint." |
| **Map: chamber hurt** `map-hurt` | square 1:1, pixel style | "The same chamber with a jagged crack across it and falling rubble." |
| **Map: stripped** `map-gone` | square 1:1, pixel style | "The same chamber, dim and bare, its walls stripped, a few loose bolts on the floor." |
| **Map: vault** `map-vault` | square 1:1, pixel style | "A heavy round wheel-locked vault door set in thick walls at the bottom of the shaft." |
| **Map: vault open** `map-vault-open` | square 1:1, pixel style | "The same vault door swung open, a bright core glowing inside." |
| **Map: sand** `map-sand` | square 1:1, pixel style | "A chamber filling with sand from the top, diagonal streams pouring in." (the climb) |
| **Sensor bars 0–4** `sens-0` … `sens-4` | wide 2:1, pixel style | "A signal meter of five upright bars rising from left to right, like a phone signal; (0) all bars dark, (1) one lit, (2) two lit, (3) three lit, (4) four lit." Same framing in all five panels. |
| **Sensor ping** `sens-ping-a`, `sens-ping-b` | square 1:1, pixel style | "A small round radar scope with a sweep line: (a) the sweep at twelve o'clock, empty; (b) the sweep past it, one bright blip with a ring around it." (The game blinks a and b.) |
| **Sensor static** `sens-fizz-a`, `sens-fizz-b` | wide 2:1, pixel style | "The same signal meter drowned in static: random bright noise pixels and broken horizontal lines across it; (a) and (b) are two different noise patterns." (The game flickers between them for danger.) |
| **Wave strips** `wave-calm`, `wave-peaks`, `wave-pulse`, `wave-noise` (each `-a`, `-b`) | wide 4:1, pixel style | "A single line of an oscilloscope trace across a black screen: (calm) a slow even sine; (peaks) an even line broken by a cluster of tall sharp spikes; (pulse) one huge spike in the middle with smaller echoes either side; (noise) a ragged, broken, jittering line. Draw each twice, (a) and (b), shifted by a quarter wave, so the game can make it crawl." |

How the game will use them: the top cap, then the plate in the big opening, then as many middle slices as the
text needs, then the bottom cap. Inside the middle: the map screen (the chambers stacked down the shaft, the party
where it stands) and, beside it, the sensor screen, which reads the next chamber: bars and a calm wave for light
salvage, peaks and more bars for dense metal, the pulse with the ping blinking for a core, static and fizzle for
an awake hazard. (No sound for now.)

## Sheet T · The wreck in cross-section (3 screens, portrait 3:4, pixel style line)

The empty space in the delve console becomes one big screen: a cut through the ground. Above, the ship anchored
beside the wreck; below, the chambers hang from a shaft like roots, down to the vault. The game lays a **pulsing
orange square** over the chamber the party is in, so the art itself has **no orange, no people in the chambers, no
lettering**. Wrecks have 2, 3 or 4 chambers (shallow, buried, deep): one screen for each.

Rules for all three, so the game can find the chambers:
- **Portrait 3:4**, shown about 340 px wide on a phone. Same framing in all three.
- **The ground line sits at one quarter of the height**, flat across the whole picture.
- **Each chamber is a clear, separate rectangle** (a little wider than tall, about a fifth of the picture wide),
  dark inside, with a bright outline, not overlapping anything. The vault is always the lowest one.
- **One shaft** links them: from the hole in the wreck's hull straight down, then branching sideways like roots to
  each chamber, a ladder in the vertical parts.
- Leave a little empty margin all round.

| Label / key | Prompt |
|---|---|
| **Shallow wreck** `xsec-2` | "8-bit pixel art, crisp square pixels, no anti-aliasing, only four colours: black, dark green, mid green, bright phosphor green; a cross-section through a desert, front view. Top quarter: a night sky and dunes; on the dune line a small futuristic sand ship with sails and skids, anchored beside the half-buried hull of a huge old-world wreck, a rope ladder from the ship into a cut hole in the wreck. Below the ground line, layers of sand and rock in stripes; from the hole a single shaft with a ladder goes down and branches like a root to two chambers: one rectangular chamber on the left, a third of the way down, and the vault at the bottom centre, a heavy round wheel-locked door inside its chamber. Nothing else in the chambers. No lettering." |
| **Buried wreck** `xsec-3` | The same picture, same ship, same wreck and same ground line, but the shaft branches to **three** chambers: left a third of the way down, right half way down, the vault at the bottom centre. |
| **Deep wreck** `xsec-4` | The same picture, but the shaft winds deeper through more rock layers to **four** chambers: left a third of the way down, right a little lower, left again lower still, and the vault at the very bottom centre. Old bones of other wrecks and roots of dead trees in the rock. |

## Sheet Q2–Q4 · The targeting glass for the Hulk, the Trem and the Toma (6 square panels each, instrument style line)

Draw each sheet exactly like the delivered Lembo glass (`art/sketches/instruments/aim.jpg`): a 3 × 2 grid of square
panels, each a round brass porthole with eight screws, a thin crosshair with range ticks, a pale grey-brown glass,
and the ship as a **top-down blueprint** in fine dark lines, bow up, centred, filling about two thirds of the glass.
In five panels **one part glows in turquoise**, the rest stays plain; the sixth is the plain blueprint on lighter
glass. Same order on every sheet, so the game can cut them the same way:

1. **hull** (the body that takes the hits, and what holds the drift: outriggers, skids or skirt) ·
2. **engines** (at the stern) · 3. **sail** · 4. **gun** · 5. **crew deck** · 6. **plain** (no glow).

Keys: `aim-<SHIP>-hull`, `-speed`, `-sail`, `-weapons`, `-crew`, `-ring` with SHIP = HAULER, DREAD, RELIC.

Common prompt (put the ship line in the brackets): "Ink and sepia wash technical sketch on warm paper: six square
panels in a 3 by 2 grid, each a round brass targeting porthole with eight screws and a fine crosshair with range
ticks, front view, flat. Inside each glass the same top-down blueprint of [SHIP], bow up, in fine dark technical
lines with rivets and panel seams. Panel 1: only the [HULL] glows turquoise. Panel 2: only the [ENGINES] glow.
Panel 3: only the [SAIL] glows. Panel 4: only the [GUN] glows. Panel 5: only the [CREW DECK] glows. Panel 6: no
glow, lighter glass. Same size and position of the ship in all six. No lettering, plain paper between the panels."

| Sheet / ship | [SHIP] | [HULL] | [ENGINES] | [SAIL] | [GUN] | [CREW DECK] |
|---|---|---|---|---|---|---|
| **Q2 · Hulk** `aim-HAULER-*` | "the Hulk: a broad old-world tank hull on two long skids, a turret amidships, a crane arm folded along one side, a ragged square sail on a short mast" | "the broad armoured hull and both skids" | "the two big exhaust stacks and track drives at the stern" | "the short mast and ragged square sail" | "the turret and its long barrel" | "the open crew well behind the turret, with the crane's cab" |
| **Q3 · Trem** `aim-DREAD-*` | "the Trem: a round hub hull with four long oar-like outrigger blades reaching out like legs, two small wing sails, a bronze ram at the bow" | "the round hub hull and the four outrigger blades" | "the twin engine pods at the stern" | "the two small wing sails" | "the twin broadside guns, one on each beam" | "the crew ring around the hub's hatch" |
| **Q4 · Toma** `aim-RELIC-*` | "the Toma: a small old-world machine shaped like a manta ray, smooth wide wings, seams along its back, a tiny cockpit blister" | "the smooth wing body and its rim, where it floats on the air" | "the glowing vents at the tail" | "the thin fin along the spine (its only sail)" | "the small round emitter under the nose" | "the tiny cockpit blister with two seats" |

## Sheet U · The console's wall (tiles and props, instrument style line, colour like your mock-up)

The case around the delve screens becomes a rusty riveted wall with pipes and gauges, as in the painted mock-up.
The game stacks the screens on top, so the wall must **repeat**: it is built from tiles and a few props.

| Label / key | Shape | Prompt |
|---|---|---|
| **Wall tile** `wall-tile` | square 1:1, **seamless on all four sides** | "Seamless tileable texture, front view, flat: old riveted steel wall plates, dark grey-brown with rust streaks and stains, plate seams and rivets at the corners, scratches, no big features, even lighting. Its left edge must continue its right edge and its top edge its bottom edge." |
| **Cable run** `wall-pipes` | tall 1:4, **seamless top to bottom** | "Two thick pipes and a bundle of three cables running straight down, held to the wall by riveted brackets, front view, plain paper on both sides; the top edge must continue the bottom edge." (Drawn down both sides of the console.) |
| **Gauge** `wall-gauge` | square 1:1 | "A round brass pressure gauge with a cracked glass and a needle, on a short pipe stub, front view, plain paper behind." |
| **Valve** `wall-valve` | square 1:1 | "A small red-brown valve wheel on a pipe junction, front view, plain paper behind." |
| **Switch box** `wall-box` | tall 1:2 | "A small riveted switch box with one toggle and one round lamp, cables coming out of the bottom, front view, plain paper behind." |

## Sheets V1–V4 · The chronicle's moments, one set per ship (16 landscape panels per ship, two sheets of 8, scene style line) · **delivered** (all four ships, both sheets)

Today every ship shares one picture per moment (a boost, a hit, a spin-out …). With these, the chronicle shows the
ship that actually did it. One set per ship, the same 16 moments, so the game picks `moment-boost-DREAD` for a Trem
boost and falls back to the shared picture where one is missing.

**Format:** the scene style line, landscape 16:10 panels, a hand-lettered label above each (cut away), 8 panels per
sheet: sheet *a* = moving, sheet *b* = fighting. **Keys:** `<moment>-<SHIP>` with SHIP = SKIFF, HAULER, DREAD, RELIC.

**Keep the ship the same in every panel** (start each prompt with its identity line), and **vary everything else**:
camera (low over the sand, high from a mesa, from the enemy's deck, close on the crew, far and tiny), ground (open
dunes, salt flats with cracked crust, canyon floors, ruined highway, wreck fields), light (dawn haze, white noon,
long red evening, blue night with lanterns, dust storm), and the crew's reactions.

### The ships (identity lines)

| Ship | Identity line (paste in front of every panel) | How it moves, how it fights |
|---|---|---|
| **Lembo** (SKIFF) | "the Lembo: a small, light racing catamaran on two long skis, a tall rigid wing sail striped in faded cloth, a big eye painted on each bow, a crew of three in scarves and goggles" | nimble, leaps and skims; boosts throw it into the air; drifts are tight, carved arcs; a small bow gun |
| **Hulk** (HAULER) | "the Hulk: a huge old-world tank hull on two wide skids, a gun turret amidships, a folded crane arm, a ragged patched square sail, exhaust stacks belching black smoke, a crowd of crew on its decks" | slow and heavy; boosts are a roar of smoke and a wall of sand; drifts are ponderous slides; shrugs off hits |
| **Trem** (DREAD) | "the Trem: a round armoured hub hull with four long oar-like outrigger blades that dig into the sand like legs, two small wing sails, a bronze ram at the bow, twin broadside guns" | a predator; the blades claw and row through the sand; turns by digging one side in; rams and broadsides |
| **Toma** (RELIC) | "the Toma: a small old-world machine shaped like a manta ray, hovering a hand's breadth over the sand, faint light along the seams of its back, a thin spine fin, a tiny cockpit blister with two scavengers" | silent and quick; no skis, it floats; a boost is a pulse of light and a ripple in the sand below it; a drift is a smooth weightless slide |

### Sheet a · moving

| Label / key | Prompt (after the identity line) |
|---|---|
| **BOOST** `moment-boost-*` | "…bursting forward at full power, sand spraying in a long fan behind it, the crew braced and grinning; low camera at sand level, the ship coming almost at us." |
| **OVERSHOOT** `moment-overshoot-*` | "…skating far past its mark, the crew clinging to the rails and looking back at the turn they missed, a long gouge in the sand behind; high wide camera from a mesa." |
| **DRIFT** `moment-drift-*` | "…carving a wide sliding arc, a curved wall of sand thrown up along its outer side, sails taut, the helmsman leaning hard on the wheel; seen from above and to the side, evening light." |
| **SPIN-OUT** `moment-spinout-*` | "…spinning sideways out of control in a cloud of dust, something torn loose and flying, a crewman sliding across the deck; seen from behind a rock, noon glare." |
| **DUNE** `moment-dune-*` | "…ploughing nose-first into the crest of a dune, sand bursting over the bow, the crew thrown forward; dawn haze, the sun a pale disc." |
| **SCREE** `moment-scree-*` | "…grinding down a slope of loose stones in a canyon, sparks and grit under it, the crew wincing at the noise; shadowed canyon walls, a thin strip of sky." |
| **GLIDING** `moment-shutdown-*` | "…with its engines dead and dark, gliding silently on momentum alone, the crew hunched over the open engine hatch with lanterns; blue night, stars, a long trail in the sand." |
| **INTO THE ROCK** `event-crash-*` | "…crashed into a tall rock spire, the bow crumpled, plates and splinters scattered, crew climbing out dazed; heavy dust hanging in the air, red evening light." |

### Sheet b · fighting

| Label / key | Prompt (after the identity line) |
|---|---|
| **LOCK-ON** `moment-lockon-*` | "…seen over the shoulder of its spotter behind a brass rangefinder on its own deck, the enemy small and sharp in the crosshair far across the sand." |
| **FIRE** `moment-fire-*` | "…firing its gun: muzzle flash, smoke rolling over the deck, the gunner thrown back by the recoil; side view, salt flats, white noon." |
| **HIT** `moment-hit-*` | "…struck by a shell on its flank, plates and splinters flying, crew ducking behind the rail; close camera, debris toward us." |
| **MISS** `moment-miss-*` | "…untouched while a shell bursts in the sand just beside it, a fountain of dust, a crewman shaking a fist at the enemy; far camera from the enemy's position." |
| **CRIPPLED** `moment-crippled-*` | "…limping on with one system wrecked (a broken sail, a dead engine or a bent gun, whatever fits the ship), the crew patching it under fire; overcast, wind-blown sand." |
| **CREW DOWN** `moment-stunned-*` | "…close on its deck after a hit: one crew member down and dazed, another dragging them to cover, smoke, a cracked lantern." |
| **RAM** `event-ram-*` | "…smashing its bow into an enemy ship, both hulls buckling, sparks and splinters, crews thrown off their feet; low dramatic angle, dust storm." |
| **FIRE ABOARD** `event-fire-*` | "…with flames pouring from its engines and black smoke trailing far behind, the crew fighting the fire with sand and blankets; night, the fire the only light." |

Optional ninth and tenth panels per ship, if a sheet has room: **LOST** `event-lost-*` ("…a burnt-out wreck half sunk
in the sand, its sail in tatters, the crew walking away in a line toward the horizon") and **AWAY** `event-victory-*`
("…sailing away toward a huge low sun, the crew on the rail, the relic glowing in its hold").
