# Prompts for the next sketches

Sheets A–H (moments, crew orders, portraits) are done and in the game. **Open: sheets I–M below** (the vault heist,
the hazards that still borrow a crop, the Olympic race, loot icons, the Toma).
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
