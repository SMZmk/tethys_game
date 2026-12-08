# Tethys art style directive (experiment branch)

The ink-and-sepia sketches in `art/sketches/` set the direction for the look of the game. The game itself stays
**pixel art**: the sketches are the reference, and everything that goes into the game is redrawn or converted
into pixels in the Bronze dusk palette.

Status: **pilot drafts**. Nothing here is wired into the game yet.

## Mood
- A dry sea of dunes between flat-topped mesas and canyon walls. Hazy sky, low sun, dust everywhere.
- Ships are scrap-built sand sailers: hulls on skis, outriggers, patched sails, deck guns, antennas, cranes.
- People are wrapped against sand and sun: hoods, scarves over the mouth, goggles, cloaks, bits of armour.
- Old-world remains everywhere: tank hulls turned into bazaar stalls, cliff towers, stripped wrecks, ruins in gorges,
  and whole cities of leaning towers swallowed by the canyons (`ruined-city`): the fallen Ilion of this cycle.
- The far-future echo of Homer (see `ROADMAP.md`): motifs, never quotes.

## Palette
Bronze dusk, as in the game. For the story plates a 9-step ramp from dark umber to bone:
`#140d08 #2e2015 #4a3421 #6a4c2e #8e663c #b58750 #d6b076 #ecd6ac #f6ecd6`.
Verdigris (`#6fbfa4`) only as an accent in the interface, never in plates (it speckles in the dither).

## Story plates
- The sketches converted with `art/tools/pixelate.py`: hand-lettered title cropped (deeper where the lettering is larger), 320 px wide, mapped to the
  ramp with the same 4×4 Bayer dither as the map. Shown at 2–3× with nearest-neighbour scaling.
- Results: `art/drafts/plates/*.png` (1×) and `*@3x.png`.
- Proposed use:

| Plate | Moment in the game |
|---|---|
| `ruined-city` | Title screen: "The old world is sand and scrap." A lone rider in a canyon of fallen towers; also the chronicle's "old songs" |
| `bazaar` | Intro 1: "The bazaar burns behind you…" |
| `departure-canyon` | Intro 2: leaving through the canyon; also the victory screen |
| `deck-battle` | First shots fired in a game |
| `storm-camp-wreck` | The storm (Sidon's Breath) begins |
| `salvage-wreck` | First wreck salvaged |
| `ruins-gorge` | The Labrint map, or the relic taken in the Gilt Fleece |
| `lembo-repair` | Ship choice: the Lembo; or a repair |

In the art preview (this branch) the plates are built in: `art/tools/embed_plates.py` writes `web/plates.js`
(9-colour PNGs, about 180 KB for all eight), which `web/build.sh` adds to the page.
- **Title screen:** `ruined-city` beside the title.
- **Intro** (new games, skippable, "don't show again" is remembered): `ruined-city` → `bazaar` → `departure-canyon`.
- **Chronicle:** a plate beside the text for the latest key moment: shots fired `deck-battle`, storm turns
  `storm-camp-wreck`, wreck salvaged `salvage-wreck`, repairs `lembo-repair`, relic taken or dropped `ruins-gorge`,
  game over `departure-canyon`. Before any of these: the storm, the Labrint or the open dunes.

### Event plates
The seven event panels (`art/sketches/event-*.jpg`, cut from the storyboard sheet) converted like the other plates:
`event-crash` (into the rock), `event-ram` (hulls collide), `event-sandstorm` (KASSA's Sandstorm), `event-relic`
(the gilded hide at dusk), `event-fire` (fire in the engines), `event-victory` (away with the relic), `event-lost`
(a ship lost). The chronicle shows them at those moments.
`art/tools/scenes.py` can still compose pixel event plates in code, as stand-ins for moments without a sketch.

### The room: the UI frame (bridge mock)
`art/sketches/bridge-room.jpg` (the user's drawing of the porthole room, no crew) is the look of the UI.
`art/tools/room.py` enlarges the centre strip (porthole, ring, cables, console) 1.9x so the window is big enough
for the map, moves the walls with the monitors outward, cuts to 560 px wide with the sepia ramp plus the green
of the screens, and makes the glass transparent. In the mock the map shows through the glass; the drawn monitors
show the ship's systems (LED rows), the last roll, the hull, a radar with the enemy, power and parts; the bulb
turns red on an alarm. The console shows a camera feed of the room for the phase: bridge (NAV), rear gun (ATK),
engines (ENG), transmitter (waiting for an online move).

### Setup pictures
The chronicle during setup: the bazaar (map and mode), the storm camp (weather), the stranded ship being stripped
and mended (`stranded-repair`, ship choice), the fight on deck (`deck-fight`, crew choice).

### The title plate
`drifters-gorge` (the user's own drawing: sail-ships drifting past a ruined city on a gorge) is the title picture and the first intro plate.

### Crew portraits, orders and moments (from the sketch sheets)
`art/tools/cut_sheets.py` cuts the eight sheets (portraits, orders and moments) into 52 panels in `art/sketches/crew/`.
- **Portraits** (`art/drafts/portraits/`, 48 px): a square around the face, the sepia ramp with a softer dither, and a
  few accent colours kept where the sketch has real colour (rust, rose, ochre, auburn, brass, pale gold, the green of
  the mouth-amps). In the preview they replace the crew faces on the crew cards and in the crew choice.
- **Orders** (`order-KEY`): shown in the chronicle when that crew member's order is given.
- **Moments** (`moment-*`): the chronicle changes its plate only on key moments, so a fight is not a slide show:
  story events (relic, crash, ram, fire, a ship lost, victory, storm), a crippled system, a shut-down, each crew order
  the first time it is given, and the dice that matter: a natural 20 (perfect boost, drift or shot) or a natural 1
  (overshoot, spin-out, wild miss) and its mishap (turned around, engine stall, disaster on deck). Ordinary hits and
  misses keep the plate. Before the first event the lookout shows the enemy on the horizon, close or hidden; the gate
  shows when the relic carrier nears it. The lookout's malformed hand was retouched: the arm now passes behind the mast.

## Ships
Drafts in `art/drafts/ships.png` (today next to the draft) and as sprite grids in `art/drafts/sprites.json`
(same format as `SHIP_ART` / `SHIP_SIDE` in `web/ui.js`).

| Ship | From the sketches | Draft |
|---|---|---|
| **Lembo** | `lembo-repair` (the name), but as a **modern racing catamaran** | two low slim hulls with forward-raked bows, a tall rigid wing sail (reaching well above the hull) raked aft with a trailing flap, a cockpit pod on the crossbeam, foils instead of skis |
| **Hulk** | `bazaar`: a great cylinder tank on skids with a gun turret, a ragged sail and a cargo crane | ringed tank hull, turret, ladder, crane with hook, tattered sail |
| **Trem** | `deck-battle`, `ruins-gorge`, `salvage-wreck`: a hub hull with tall lateen sails and long outrigger blades down to skis | hub hull, **two small rigid wing sails** like the Lembo's, blades sweeping to skis (oars frozen mid-stroke), a **bronze ram** at the waterline like a trireme's, bow gun; top-down an X of four blades |
| **Toma** | `toma.jpg` (sheet M): an old-world jet on skids, swept wings, bubble canopy, nose intake | top-down: delta wings, tail fin, canopy; side: low jet with tail fin, canopy and intake |

Homeric hints on every ship (never more than hints):
- a **painted eye** on each bow (white, pupil, white), as on ancient war galleys;
- a **meander** (running key pattern) painted along the hull in rust;
- the Trem's **bronze ram**; the Mirdun helmet's **horsehair crest** (crew).

Which sketch is which ship is still open; the drafts are a first reading.

## Crew
Drafts in `art/drafts/crew.png` and `sprites.json` (16×16, same format as `PORTRAITS`).
- **Mirdun:** crested respirator helm with goggles (a far echo of a Greek helmet); brow-plated scavenger with a scarf.
- **Vesti:** hooded traveller with a veil; turbaned elder with a beard.
- **Yol:** wind-hood with goggles pushed up and a flying scarf; scout wrapped to the eyes, with mouth-amp.

Rules: wrapped heads, scarves and goggles first; faces partly hidden; cloth in sand and umber; the faction colour
only as an accent (scarf, veil, sash). No cowboy hats.

## Next steps
1. Pick the ship readings (which sketch is which ship), then refine the sprites (more detail allowed at 2× size).
2. Pick portrait directions per faction; then redraw all 18 crew in that language.
3. Build the intro (2–3 plates, skippable) and the story plates in the chronicle.
