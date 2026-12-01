# Tethys Roadmap

Design notes for the browser game (`web/`). "Done" items are in the game; the rest is planned.

## Setting and names (done)

Tethys is a far-future echo of Homer's Iliad and Odyssey, not a retelling: civilisation has failed, the sea has
dried into a dune sea, and the old motifs come back (the wrath, the siege, the long way home, the hollow gift,
the song that lures ships onto rocks). Add Mad Max grit (water, rust, fuel, warlords) and Treasure Island
adventure (wrecks, salvage, old maps). Nobody has read Homer; the crews half-remember "old songs".

Names have drifted through a hundred mouths and languages, so the old one is still audible:

| Today | Echo of | | Today | Echo of |
|---|---|---|---|---|
| Mirdun (Machine) | Myrmidons | | Vesti (Heart) | Hestia, Vesta |
| Yol (Wind) | Aiolos | | Ilyan Flats | Ilion |
| Skillathroat | Skylla's throat | | Labrint | labyrinthos |
| Gilt Fleece | the Golden Fleece | | Sidon's Breath (storm) | Poseidon |
| Ithik ("home" in the songs) | Ithaka | | Europa | stays: the shore everyone sails for |
| Lembo | lembos (raider) | | Hulk | holkas → hulc → hulk |
| Trem | trieres (trireme) | | Toma | automaton |
| AYAS | Aias (Ajax) | | TALO | Talos |
| FILOK | Philoktetes | | PEYO | Epeios |
| PANDRA (she) | Pandora | | TERSY | Thersites |
| EKTO | Hektor | | KABBA (she) | Hekabe |
| PARRI | Paris | | NYAS (he) | Aineias |
| KASSA (she) | Kassandra | | MAKAO | Machaon |
| KALI (she) | Kalypso | | THESSA (she) | Penthesileia |
| IKKAR | Ikaros | | TIFS | Tiphys |
| ARGI | Argos | | LIJA | Ligeia (a Siren) |

Rules for new names and lines: never quote Homer directly; let names drift; use epic touches sparingly
(an epithet like "rust-fingered dawn", an epic simile, a fragment of an old song). Move codes keep the
internal keys (IRONCAPT, DREAD, ...), so saved and shared games keep working.

Look (done): **Bronze dusk**. Dark umber panels, bronze frames, bone-white text, verdigris for the chronicle and
subtitles; the map's fog is dark earth. Chosen over "Salt and lapis" (light, Aegean) and "Rust and chrome" (Mad Max).

Portraits (done): every faction keeps one original look (Mirdun goggles: PEYO, PANDRA; Vesti hat: NYAS; Yol wrap:
TIFS, LIJA) and gains new ones: Mirdun crested helm (AYAS), forge mask (TALO), mohawk raider (FILOK, TERSY);
Vesti headband (EKTO), headscarf (KABBA), mouth cloth with goggles (PARRI, MAKAO), beaded braid (KASSA);
Yol hood with braid (KALI), plumed helm (THESSA), flight goggles (IKKAR), lens and tattoos (ARGI).

Visual hints (done), same 8-bit style, only hints: eyes painted on the bows of the Lembo, Hulk and Trem (as on old
war galleys; the Toma, an old-world machine, has none); a faint key pattern (meander) along the top of the command
panel (bronze) and the chronicle (verdigris); old letters bleached into the hull plates of wrecks; bronze and
verdigris accents in the palette.

## Faction identity (done)

| | Mirdun (Machine) | Vesti (Heart) | Yol (Wind) |
|---|---|---|---|
| Lore | Aggressive and ruthless. The ship is the living body; mercy is for the weak. | In the middle. At their best when the wind is right and crew and ship work as one. | Flying and fighting is what they are born to. |
| Perk | +1 damage on hits | After a stable drift: +1 to all rolls that turn | +1 to boost and drift rolls |
| Epic orders | Only in a turn where you **hit** the enemy | Only in a turn with a **stable drift** | None: every order can be used after **one turn** of rest |
| Normal rest | 2 turns | 2 turns | 1 turn |
| Won't sail | Toma (relic) | — | Trem (war junk) |

Epic orders (no lock-on needed for the Mirdun ones):
- Mirdun: **AYAS, Knock Them Down!** (after a hit, stun a random enemy crew member) and **FILOK, Chain Shot**
  (after a hit, d6: 1 speed, 2 boost, 3 drift, 4 weapons −1; 5–6 *fire in the engines*: the enemy loses NAV or ENG
  on its next turn, d6 1–3 NAV, 4–6 ENG).
- Vesti: **EKTO, Battle Stations** (repeat this phase), **KASSA, Sandstorm** (enemy −2 to all rolls next turn), **MAKAO, Patch Up** (heal 3), **PARRI, Double Tap** (fire again).
- Yol: **KALI, Song of the Wind** is a *passive* epic: below half hull, turns no longer raise the DC
  and boost rolls get +2. Lore: a wounded Yol shakes off pursuers, especially in difficult terrain.
  KALI also keeps her first passive: a failed drift still lets her ship set its heading.

Crew rules: at most **one captain** per crew (AYAS, EKTO or KALI).

Other changes made with this:
- **LIJA, Jam Weapons** affects only the enemy's weapons: −2 to their lock and attack rolls on their next turn (it no longer removes a phase).
- Trem: hull 17; twin guns roll to hit twice per shot, each hit half damage: steadier, fewer clean misses.
- Online play: the map stays visible while you wait for your opponent.

Why: the "Vesti sustain" build (EKTO, KASSA, MAKAO, NYAS) won 77% against random builds. With epic orders tied
to a stable drift it wins 60–61%, in line with good builds of the other factions (48–63%).
Computer against computer, the factions win 44–56% against each other (before 40–62%).

## Faction looks (done)
- Vesti: wastelanders. Leather jackets, sunglasses, cowboy hats, bandanas.
- Mirdun: helmets, smoke, painted faces, piercings.
- Yol: bedouin-like wraps and scarves. They don't whistle: mouth amplifiers make deep, subwoofer-like bass
  that travels against the wind. The story text uses this.

## Ship looks (done)
- Lembo: small regatta catamaran with a wing sail. Hulk: big Chinese junk with sails and two smokestacks.
  Trem: war junk with sails and a smokestack. Toma: small manta ray. All hover over the dune sea
  (shadow, glow) on ski-like flukes: one under the middle, two at the sides for the Hulk.
- Heading is always visible: a bow arrow in the player's colour. Large side views on the ship choice.
- Colours: desert browns and oranges with small contrasts. Mirdun rust, Vesti colourful, Yol sand and beige.

## Built in this round (done)
- **Critical rolls**: natural 20 = +3 to the next roll this turn; natural 1 = fail + mishap d6
  (1–2 turned around, 3–4 engine stall and a 2× overshoot on a boost, 5 disaster on deck, 6 lucky second chance).
- **Captains**: two per faction, faction-locked, one per crew. New: TALO, Forge-Master (Mirdun, defensive),
  KABBA, Caravan Mother (Vesti, defensive), THESSA, Storm Rider (Yol, offensive). No neutral crew.
- **Path rule** and **three maps**: Ilyan Flats, Skillathroat, Labrint (same size). Player 1 picks the map and mode;
  Player 2 picks the weather (the computer: d6 5–6 storm).
- **Gilt Fleece** (capture the flag) as a mode; exits 12 hexes behind each start; carrier −1 engine.
- **Storms** (optional): wind turns one step clockwise every two rounds.
- **Lembo buff**, keeping it small and fragile: +2 drift (easy to fly), 3 spare parts (easy to assemble),
  small target (+1 AC). It now wins 48–51% on every map (before 46–48%).

- **Computer and cliffs**: it never turns its bow straight into rock after a drift, and when boxed in it keeps
  pivoting one way until a course opens (before: left, right, left… back into the cliff, in 152 of 900 games).

- **Terrain you can fly over**: rock (grey slate, brown mesa) blocks courses (a failed boost bounces back off it,
  3 damage); scree patches can be flown over, but ending a move on them deals 2; dunes run in light stripes
  across the map (about 5 hexes apart, angle set by the seed) and deal 1 when you end a move on them.
  The computer lands where it hurts least.
- **Rock blocks shots** (line of sight); scree and dunes don't. The firing arc shows only visible hexes.
- **Blowing sand follows the weather**: calm = a few slow grains; storm = dense streaks downwind and a dusty haze.
- **Chronicle updated**: lines for each map and the weather, the storm turning, rock hiding the enemy, scree and
  dunes, natural 20s, lucky second chances, THESSA's ram, and the Gilt Fleece per faction. Every crew member,
  all six captains included, now speaks their order in their own voice.
- **Labrint rebuilt as Swiss cheese**: caves of 1–3 hex radius linked by 1-hex tunnels and some 3-hex passages
  (was a narrow mesh of alleys). Starts, centre and exits are always linked by wide passages.

- **PARRI nerf** (a reported Mirdun Hulk build: AYAS, FILOK, PARRI, ARGI): played well, Double Tap is a second
  attack roll every few turns, and PARRI crews won 60% (PARRI + FILOK on Mirdun 65%). Double Tap is now an epic
  order (only in a turn with a stable drift) and PARRI's passive is +1 attack (was +2): PARRI 54%, the combo 57%.
  The computer now also saves Double Tap until after its first shot.

- **Computer orders audit**: it no longer wastes orders. Before, it gave every order the moment it could:
  PANDRA's Surge in the last phase (expired unused), THESSA's Ram! without steering into you, KABBA's All Hands with
  nobody resting, EKTO's Battle Stations on a repeat NAV instead of a second shot, TALO forging boost first, MAKAO
  healing 1 hull, NYAS bracing far from the enemy. Crew win rates against each other now 46–57%.

- **Layout**: the command panel sits right under the map (the chronicle moved below it). On desktop the map
  shrinks to fit the screen height so map and commands are visible together, and the crew column scrolls on its own.

- **Hulk**: hull 18 (was 14) and 2 energy (was 3). Yol now sail the Hulk but not the Trem.
  1,500 random-build games: Hulk 49% (was 48%), Yol on a Hulk 50%, factions 49–51%.

- **Four ships, four play styles** (movement and firing arcs per ship):
  - Lembo, the runner: unchanged (speed 4, +1 AC).
  - Hulk, the tank: 22 hull, −1 AC; straight courses fly 2 hexes further for free; turns at most 2 steps, +1 DC each.
  - Trem, the gun platform: broadside arc (2 steps per range either side, about 270°); keeps twin guns and +1 attack.
  - Toma, the glass cannon: 12 hull; hovers (slides sideways, turns up to 4 steps, wide turns cost no DC);
    fires all round at range 1–2; keeps 5 energy.
  Numbers as designed, not tuned to simulations.

- **Combat and movement fixes (agreed list)**: lock-on needs a stable drift but no roll (ARGI: +2 attack instead of
  +3 lock; LIJA: enemy shots from range 3 −2); no ammo and no reload, one shot per ATK phase (TERSY: +2 parts at the
  start); the Hulk flies like the Trem but never at speed 1 (no straight bonus, no turn limit). Kept on purpose: crash
  damage on a failed boost, the low-hull penalty ("run or get gunned"), twin guns with half damage, crippling.

- **Shut down / glide** (engine −1): every system off, no bonuses, attacks or orders (passives still work); NAV becomes
  a glide of 1–2 hexes in any direction but straight back, no roll, then turn at most one step. The computer uses it
  when boxed in and restarts once a course is open.
- ~~Damage bonuses count half~~: reverted, games got too slow; damage bonuses count in full again.

- **Engine reach**: engine power used to multiply the whole boost DC (×1.5, ×2), so engine 2 needed 26+ on a d20 and
  engine 1 made the Lembo's 3–4 hex courses harder than at engine 0. Now each level adds 2 hexes of reach and every
  course costs DC 8 + hexes + turn, with or without engine. Song of the Wind: turns add no DC (and +2 boost).
- **Double Tap** can only be given after the shot (before it, it did nothing without ammo).

- **Easier flying, slower alpha strikes** (agreed): boost and drift DC = 5 + hexes + turn (was 8), so a speed-3 course
  with full boost power succeeds about 80% (crew can lift it to the natural-1 ceiling of 95%). Against one-turn kills:
  power ramps (each system ±1 per ENG phase, visible on the ship card); a lock gives +4 to hit OR cripples, once per
  turn (a second shot can't reuse it); a stable drift makes you −2 to hit until your next turn.

- **Crippling is harder**: a crippling hit (lock or Chain Shot) gives −2 to that system (was −1). In ENG, a spare part
  fixes one crippling hit on the system you choose. PEYO's Field Fix became **Jury-Rig**: crippled systems work
  normally until the end of the turn. Ships carry at most **5 spare parts**.

- **Gilt Fleece**: a hit from a shot knocks the relic loose; it drops on the sand and goes to whoever ends a move on it.
- **KABBA's All Hands** (epic, after a stable drift): every other crew member's rest resets, so all their orders are
  available again (was: the next order this turn ignores rest).

Balance after this round (bot games, random builds, 1,500 per setting): ships 44–55%, factions 47–54%.
Captains: KALI is the strongest (about 55–63%); KABBA and TALO are slightly below average (about 44–50%).
Simple buffs for KABBA and TALO were tested and made no measurable difference, so the agreed designs were kept.

## Planned next

### Multiplayer: 1v2, 1v3, 2v2, free-for-all (4)
Not built yet: the game assumes exactly two ships in its targeting, the computer, the screens, online codes and the
win check, so this is a large overhaul. The agreed design stays:
- **Turn order:** teams alternate (A1, B1, A2, B2); free-for-all goes P1 → P4.
- **Targeting:** any enemy in your arc. Support orders can help allies.
- **Friendly fire:** off; ramming an ally still damages both ships.
- **Winning:** last team (or ship) standing; Gilt Fleece works per team.
- **Uneven fights (1v2, 1v3):** no extra hull for the single player; balance measured with bots first.
- **Online:** every player posts their move code in a group chat; each code holds the whole game.
- Build in three steps: rules and screens for N ships and teams (one device + computer players) → online
  with more than 2 players → balance for uneven matchups.

## Other ideas (later)

- **Send a turn as a link**: the move code inside a link (`…/web/#TETHYS-…`) so a friend opens it directly;
  optionally "save turn as file". Open question: how a player opening their own link on another device
  keeps their seat.
- **Ship abilities from the setting**: Ghost Run (Lembo), Beacon (Hulk), Martial Law (Trem), Overload (Toma).
- **Resources from the setting**: water (crew and hydrogen engines), Vision (morale, navigation).
- **Campaign**: the opening arc (the raid on the bazaar, stranded, the road, the relic and the Immortals).
- **Python version**: still has the first crew system; bring it in line with the browser rules or retire it.

## Balance notes

Measured with bots (computer's rule card on both sides, random builds), see `web/test/` and the README.
- Fights: once in range, a ship goes down after a median of 2.5 exchanges of fire.
- Random builds: factions 49–52%, ships 46–53%, every crew member 45–57%; moving first gives no advantage.
- Strongest single crew members: TERSY, KASSA, MAKAO (sustain). Weakest: LIJA, FILOK, ARGI.
