// Tethys tournament simulation — a design model, not the game.
// Abstract map: ships and wrecks on a plane (units = hexes), the d20 difficulty ladder, loot, theft,
// system damage, faction points and epics, stages, the Bazaar, and the Great Run finale at match point.
// Run:  node design/sim/tournament.js [tournaments per matchup] [seed]
"use strict";

// ---------------- dice and the ladder ----------------
let SEED = +(process.argv[3] || 1);
function rnd() { SEED = (SEED + 0x6D2B79F5) >>> 0; let t = SEED; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const d = n => 1 + Math.floor(rnd() * n);
const pick = a => a[Math.floor(rnd() * a.length)];
const EASY = 0, NORMAL = 1, HARD = 2, EXTREME = 3;
const dcOf = step => 7 + 4 * step;                                // easy 7, normal 11, hard 15, extreme 19 (and beyond)
const CEIL = 9, CEIL_LEG = 13;                                    // +9: normal fails only on a natural 1
const pOk = (bonus, step) => Math.max(0, Math.min(19, 21 - Math.max(2, dcOf(step) - bonus))) / 20;

// ---------------- ships (crew and faction buffs removed: only the hull's own stats) ----------------
const SHIPS = {
  LEMBO: { hull: 12, eng: 3, NAV: 2, BOS: 1, ATK: -1, LOCK: 0, vmax: 4, size: +2, dig: 0, depth: 1, digSpeed: 2, hold: 4, crew: 3, prio: ["NAV", "BOS", "ATK", "LOCK"] },
  HULK:  { hull: 20, eng: 2, NAV: -1, BOS: -2, ATK: 1, LOCK: 0, vmax: 3, size: -2, dig: 2, depth: 2, digSpeed: 1, hold: 8, crew: 4, prio: ["ATK", "HULL", "LOCK", "NAV"] },
  TREM:  { hull: 16, eng: 3, NAV: -1, BOS: 0, ATK: 2, LOCK: 0, vmax: 3, size: 0, dig: 0, depth: 1, digSpeed: 1, hold: 5, crew: 3, twin: true, steal: 2, prio: ["ATK", "LOCK", "HULL", "NAV"] },
  TOMA:  { hull: 11, eng: 4, NAV: 1, BOS: 1, ATK: -1, LOCK: 1, vmax: 3, size: +2, dig: 0, depth: 1, digSpeed: 1, hold: 3, crew: 2, range: 2, sense: true, relicBonus: 3, prio: ["ATK", "LOCK", "NAV", "ENG"] },
};
const FORBIDDEN = { MIRDUN: ["TOMA"], YOL: ["TREM"] };   // (matchups.js ignores this to compare hulls alone)
const STATS = ["NAV", "BOS", "ATK", "LOCK", "HULL", "ENG"];

// ---------------- crew: each carries one ability (cost in faction points, cooldown in own turns) ----------------
// gen = generalist. Points: Mirdun per hit, Vesti per stable drift, Yol per successful boost. Bank 3 (finale 5).
const CREW = {
  MIRDUN: { capt: ["AYAS", "TALO"], crew: ["FILOK", "PEYO", "PANDRA", "TERSY"] },
  VESTI:  { capt: ["EKTO", "KABBA"], crew: ["PARRI", "NYAS", "KASSA", "MAKAO"] },
  YOL:    { capt: ["KALI", "THESSA"], crew: ["IKKAR", "TIFS", "ARGI", "LIJA"] },
};
const AB = {
  AYAS:   { cost: 3, cd: 4, gen: true },   // Iron Rule: all own rolls one step easier this turn
  TALO:   { cost: 2, cd: 3 },              // Deep Forge: dig one step easier, install at once
  FILOK:  { cost: 2, cd: 3 },              // Harpoon: after a hit, enemy speed max 1 next turn
  PEYO:   { cost: 1, cd: 2 },              // Jury-Rig: crippled/broken systems work this turn
  PANDRA: { cost: 1, cd: 2 },              // Surge: +1 energy this turn
  TERSY:  { cost: 2, cd: 3 },              // Booby Trap: the enemy's next dig at its target wreck fails, 3 damage
  EKTO:   { cost: 1, cd: 3 },              // Battle Stations: repeat NAV or ENG
  KABBA:  { cost: 3, cd: 4, gen: true },   // Hold the Line: no theft, damage −2 until next turn
  PARRI:  { cost: 2, cd: 2 },              // Double Tap: fire again
  NYAS:   { cost: 2, cd: 2 },              // Brace: damage −3 until next turn
  KASSA:  { cost: 3, cd: 99, gen: true },  // Sandstorm: all enemy rolls one step harder until next turn (once per stage)
  MAKAO:  { cost: 1, cd: 3 },              // Patch Up: heal 3
  KALI:   { cost: 3, cd: 4, gen: true },   // Song of the Wind: own NAV/BOS one step easier, enemy ATK/LOCK one step harder
  THESSA: { cost: 2, cd: 99 },             // Ram: at range ≤ speed: enemy 6, self 1, steal one item (once per stage)
  IKKAR:  { cost: 1, cd: 2 },              // Afterburn: boost auto-succeeds
  TIFS:   { cost: 1, cd: 2 },              // Evasive: locks on you two steps harder until next turn
  ARGI:   { cost: 1, cd: 2 },              // Spotter: lock one step easier
  LIJA:   { cost: 1, cd: 2 },              // Jam: enemy attacks one step harder until next turn
};

// ---------------- maps ----------------
const MAPS = {
  WRECKS: { start: 10, wrecks: 8, depth: [0.35, 0.45, 0.2], dcAdd: 0 },
  GORGE:  { start: 6,  wrecks: 3, depth: [0.5, 0.4, 0.1],  dcAdd: 0 },
  STORM:  { start: 10, wrecks: 5, depth: [0.4, 0.4, 0.2],  dcAdd: 1, navOnly: true },   // NAV and BOS one step harder
  DEEP:   { start: 9,  wrecks: 4, depth: [0, 0.3, 0.7],    dcAdd: 0 },
};
const FAVORITE = { LEMBO: "WRECKS", HULK: "DEEP", TREM: "GORGE", TOMA: "WRECKS" };   // the loser of a stage picks the next map
const LOOT = [ // on a successful dig, by depth 0 shallow, 1 buried, 2 deep: [relic, piece, scrap]
  [0.10, 0.40, 0.50], [0.30, 0.50, 0.20], [0.55, 0.40, 0.05]];
const CFG = { turns: 28, sunkHull: 0.5, sunkLose: 2, bazaarScrap: 2, scrapHeal: 3, maxStages: 15, digsPerWreck: 3, drawBreaksStreak: true,
  basePts: 0,          // faction points every ship gets each turn, on top of its successes
  digPts: false,       // a successful dig also earns a point (Mirdun salvage captains)
  relicsToWin: 3, relicOdds: 1, dmgBonus: 4,
  relicFound: false,   // win by FINDING 3 relics in a stage (dug or stolen; installing them doesn't undo it)
  narrowHull: false,   // hulls 14 / 18 / 16 / 13 instead of 12 / 20 / 16 / 11
  vestiNormal: false,  // Vesti earn a point only for drifts at normal or harder
  allDigPts: false,    // every faction earns a point for a successful dig
  hardEnd: 0,
  smallShips: false,
  ektoCost: 1, ektoCd: 3, ektoOff: false,   // EKTO's Battle Stations
  wreckMul: 1,         // more wrecks per map
  hulkDig: 2,          // the Hulk's digging bonus
  tomaStack: false,    // each relic the Toma installs gives +1 more than the last
  minStages: 0,
  smallGain: 2,        // levels per piece for the Lembo and the Toma (with smallShips)
  bigGain: 1,
  navDodge: false,     // every 3 NAV make attacks on you one point harder
  atkDmg: false,       // every 3 ATK above the hull's base give +1 damage
  smallHull: 2,
  hulkSize: -2, tremHull: 16,
  roles: false,
  hulkArmor: 0,
  stingSmart: false,   // the sting cripples the system that matters most against that hull, by 3
  stingSlow: false,    // a sting holds the enemy to 1 hex next turn
  stingCrew: false };  // a sting costs the enemy 1 faction point and delays their abilities a turn      // damage the Hulk's plating stops per hit (two half-hits from twin guns are each reduced)      // the computer plays the hull's role: weighs the fight, the Toma evades, the Lembo hunts / stings / races   // the Hulk's 'big target' penalty; the Trem's hull      // hull per HULL piece on a small ship        // levels per piece for the Hulk and the Trem (0.5 = two pieces per level)      // "two in a row" only ends the tournament from this stage on // the Lembo/Toma roles: cheaper upgrades, relic odds and scouting, Toma's high ceiling, Lembo's sting        // >0: the tournament ends after this many stages (most stage wins, then hull)
// overrides from the environment, e.g.  SIM="sunkLose=1,basePts=1"
for (const kv of (process.env.SIM || "").split(",").filter(Boolean)) { const [k, v] = kv.split("="); CFG[k] = v === "true" ? true : v === "false" ? false : isNaN(+v) ? v : +v; }
for (const k of String(CFG.off || "").split("+").filter(Boolean)) AB[k].cost = 99;
for (const kc of String(CFG.cost || "").split("+").filter(Boolean)) { const [k, c] = kc.split(":"); AB[k].cost = +c; }   // SIM="cost=MAKAO:2+PARRI:3"   // SIM="off=PARRI+NYAS": switch abilities off
if (AB.EKTO.cost !== 99) AB.EKTO.cost = CFG.ektoOff ? 99 : CFG.ektoCost; AB.EKTO.cd = CFG.ektoCd; SHIPS.HULK.dig = CFG.hulkDig; SHIPS.HULK.size = CFG.hulkSize; SHIPS.TREM.hull = CFG.tremHull;

// ---------------- a ship in the tournament ----------------
function makeShip(cls, fac, crew) {
  const b = { ...SHIPS[cls] }; if (CFG.narrowHull) b.hull = { LEMBO: 14, HULK: 18, TREM: 16, TOMA: 13 }[cls];
  return { cls, fac, crew, b, maxHull: b.hull, hull: b.hull, eng: b.eng,
    st: { NAV: b.NAV, BOS: b.BOS, ATK: b.ATK, LOCK: b.LOCK }, cap: { NAV: CEIL, BOS: CEIL, ATK: CEIL, LOCK: CEIL },
    installed: [], scrap: 2, hold: [], crip: {}, broken: {}, pts: 0, cd: {}, sunkCount: 0 };
}
const holdUsed = s => s.hold.length;
const relics = s => s.hold.filter(x => x === "RELIC").length;
const relicScore = s => CFG.relicFound ? s.found : relics(s);   // what counts toward the relic win
const statVal = (s, k) => s.st[k] - (s.crip[k] && !s.fx.jury ? (s.crip[k] === true ? 2 : s.crip[k]) : 0) - (s.broken[k] && !s.fx.jury ? 4 : 0);
const small = s => CFG.smallShips && (s.cls === "LEMBO" || s.cls === "TOMA");
const ceil = (s, legendary) => (CFG.smallShips && s.cls === "TOMA" ? 2 : 0) + (legendary ? CEIL_LEG : CEIL);
function install(s, type, amount, legendary) {
  if (type !== "HULL" && type !== "ENG") {                                       // a level costs fewer parts on a small hull
    const big = s.cls === "HULK" || s.cls === "TREM";
    const gain = amount * (small(s) ? CFG.smallGain : big ? CFG.bigGain : 1) + ((s.acc = s.acc || {})[type] || 0);
    amount = Math.floor(gain); s.acc[type] = gain - amount;
    if (amount <= 0) { s.installed.push(type); return true; }
  }
  if (type === "HULL") { const add = Math.min(amount * (small(s) ? CFG.smallHull : 2), s.b.hull + 8 + (legendary ? 4 : 0) - s.maxHull); if (add <= 0) return false; s.maxHull += add; s.hull += add; }
  else if (type === "ENG") { const cap = legendary ? 8 : 6; if (s.eng >= cap) return false; s.eng = Math.min(cap, s.eng + amount); }
  else { const cap = ceil(s, legendary); if (s.st[type] >= cap) return false; s.st[type] = Math.min(cap, s.st[type] + amount); }
  s.installed.push(type); return true;
}
const mastered = (s, k) => s.G && s.G.finale && (k === "HULL" ? s.maxHull >= s.b.hull + 8 : k === "ENG" ? s.eng >= 6 : s.st[k] >= CEIL);
const senses = s => s.b.sense || small(s);

// ---------------- a stage ----------------
function newStage(G, mapKey, lostCargo) {
  const M = MAPS[mapKey]; G.map = mapKey; G.M = M; G.turn = 0; G.wrecks = [];
  for (let i = 0; i < Math.round(M.wrecks * CFG.wreckMul); i++) {
    const a = rnd() * 2 * Math.PI, r = 1 + rnd() * 6, u = rnd(), depth = u < M.depth[0] ? 0 : u < M.depth[0] + M.depth[1] ? 1 : 2;
    G.wrecks.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, depth, digs: CFG.digsPerWreck, trap: null, relicHint: rnd() < LOOT[depth][0] });
  }
  if (lostCargo && lostCargo.length) G.wrecks.push({ x: 0, y: (rnd() - 0.5) * 4, depth: 0, digs: lostCargo.length, trap: null, cargo: [...lostCargo] });
  const [a, b] = G.ships;
  a.x = -M.start / 2; a.y = 0; a.hx = 1; a.hy = 0; b.x = M.start / 2; b.y = 0; b.hx = -1; b.hy = 0;
  for (const s of G.ships) { s.moved = 1; s.pts = 0; s.found = 0; s.cd = {}; s.fx = {}; s.used = {}; s.hold = s.hold.filter(x => x !== "RELIC"); s.cleanDrift = false; s.G = G; }
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function gain(G, s, n) { if (n > 0) { s.pts = Math.min(G.finale ? 5 : 3, s.pts + n); G.stats.earned = G.stats.earned || {}; G.stats.earned[s.fac] = (G.stats.earned[s.fac] || 0) + n; G.stats.turnsBy = G.stats.turnsBy || {}; } }
function canUse(G, s, name) { return s.crew.includes(name) && s.pts >= AB[name].cost && !(s.cd[name] > 0); }
function use(G, s, name) { tr(`    ** ${name}`); s.pts -= AB[name].cost; s.cd[name] = AB[name].cd; G.stats.ab[name] = (G.stats.ab[name] || 0) + 1; }

// one roll on the ladder: own bonus, energy, effects of both ships
function roll(G, s, kind, step, energyWish = 0) {
  const o = other(G, s);
  let st = step;
  if (s.fx.iron) st--;                                        // AYAS Iron Rule
  if (s.fx.song && (kind === "NAV" || kind === "BOS")) st--;  // KALI
  if (o.fx.sand) st++;                                        // KASSA's sandstorm on us
  if (kind === "ATK" && (o.fx.song || o.fx.jam)) st++;
  if (kind === "LOCK" && o.fx.song) st++;
  if (kind === "LOCK" && o.fx.evasive) st += 2;
  if (G.M.navOnly && (kind === "NAV" || kind === "BOS")) st++;
  if (G.finale && kind === "NAV" && mastered(s, "NAV") && st >= EXTREME) st = HARD;
  st = Math.max(-1, st);
  let bonus = kind === "DIG" ? s.b.dig + (s.used.digBonus || 0) : statVal(s, kind);
  const e = Math.min(energyWish, s.energy); s.energy -= e; bonus += e;
  const die = d(20), total = die + bonus;
  tr(`    ${kind} step ${st} dc ${dcOf(st)}: d20 ${die}${bonus >= 0 ? "+" : ""}${bonus} = ${total} ${die !== 1 && total >= dcOf(st) ? "OK" : "fail"}`);
  return { ok: die !== 1 && total >= dcOf(st) + (kind === "ATK" ? 0 : 0), die, total, dc: dcOf(st) };
}
const TRACE = !!process.env.TRACE; const tr = (...a) => { if (TRACE) console.log(...a); };
const tag = s => s.cls[0] + s.fac[0];
const other = (G, s) => G.ships[0] === s ? G.ships[1] : G.ships[0];

// ---------------- the computer's plan ----------------
// Picks a goal and sticks to it until the situation really changes: a relic threat, a kill, danger,
// or a much better wreck. Wrecks are scored by expected loot per turn of travel.
function goal(G, s) {
  const o = other(G, s), myR = relicScore(s), oR = relicScore(o), D = dist(s, o), prev = s.mem;
  const reachable = w => w.digs > 0 && w.trap !== s && w.depth <= s.b.depth + (s.crew.includes("TALO") ? 1 : 0);
  const wrecks = G.wrecks.filter(reachable);
  const killable = o.hull <= 8 + (s.cls === "TREM" ? 2 : 0), threatened = s.hull <= 8 && s.hull < o.hull;
  let g;
  if (oR >= CFG.relicsToWin - 1 && oR > 0) g = { kind: "hunt", t: o, why: "stop the relic win" };
  else if (myR >= CFG.relicsToWin - 1 && wrecks.length) g = { kind: "dig", t: bestWreck(s, wrecks, prev), why: "last relic" };
  else if (threatened && (s.scrap > 0 || D < 4)) g = { kind: "flee", t: o, why: "low hull" };
  else if (killable && D < 7) g = { kind: "hunt", t: o, why: "kill" };
  else if (CFG.roles && stronger(s, o) && D < 8 && !(s.cls === "TOMA" && wrecks.length)) g = { kind: "hunt", t: o, why: "stronger: hunt" };
  else if (CFG.roles && !stronger(s, o) && stronger(o, s) && D < 3.5) g = { kind: "flee", t: o, why: "weaker: evade" };
  else if (CFG.roles && s.cls === "LEMBO" && o.cls === "TREM" && D < 6 && s.hull > o.hull * 0.6) g = { kind: "hunt", t: o, kite: true, why: "sting from range" };
  else {
    const fighter = s.cls === "TREM" || (s.st.ATK >= 4 && s.hull >= o.hull) || (small(s) && s.cls === "LEMBO" && D <= 4 && s.hull > 8);
    const hunting = prev && prev.kind === "hunt" && D < 7;
    if (wrecks.length && !(fighter && (hunting || D < 5))) g = { kind: "dig", t: bestWreck(s, wrecks, prev), why: "loot" };
    else if (!wrecks.length && myR < oR) g = { kind: "hunt", t: o, why: "take their relics" };
    else g = { kind: "hunt", t: o, why: fighter ? "fighter" : "nothing to dig" };
  }
  s.mem = g; return g;
}
// how many own turns s needs to sink o, at range 2 (a rough fight estimate)
function turnsToSink(s, o) {
  const shift = o.b.size + (CFG.navDodge ? Math.floor(Math.max(0, statVal(o, "NAV")) / 3) : 0);
  const p = pOk(statVal(s, "ATK") + Math.min(2, s.eng) - shift, NORMAL);
  const dmg = 3.5 + CFG.dmgBonus - (small(s) && s.cls === "LEMBO" ? 2 : 0) + (CFG.atkDmg ? Math.floor(Math.max(0, s.st.ATK - s.b.ATK) / 3) : 0);
  const perTurn = s.b.twin ? 2 * p * Math.ceil(dmg / 2) : p * dmg;
  return o.hull / Math.max(0.1, perTurn);
}
const stronger = (s, o) => turnsToSink(s, o) < 0.8 * turnsToSink(o, s);
function wreckValue(s, w) {
  const L = LOOT[w.depth], relicP = L[0] * (senses(s) ? (w.relicHint ? 1.4 : 0.6) : 1) * (small(s) ? 1.5 : 1);
  const p = pOk(s.b.dig + 2, w.depth > s.b.depth ? EXTREME : w.depth);
  return p * (relicP * 4 + L[1] * 1.5 + L[2] * 0.5);
}
function bestWreck(s, ws, prev) {
  const o = s.G ? other(s.G, s) : null, shy = CFG.roles && o && stronger(o, s);
  let best = null, bv = -1;
  for (const w of ws) { const turns = 1 + dist(s, w) / Math.max(1, s.b.vmax - 1), v = wreckValue(s, w) / turns * (prev && prev.t === w ? 1.5 : 1) / (shy ? 1 + Math.max(0, 5 - dist(w, o)) / 2 : 1); if (v > bv) { bv = v; best = w; } }
  return best;
}

// ---------------- one turn: NAV, ATK, ENG ----------------
function turn(G, s) {
  const o = other(G, s);
  s.fx = {}; for (const k in s.cd) if (s.cd[k] > 0) s.cd[k]--;
  if (s.harpooned) { s.vcap = 1; s.harpooned = false; } else s.vcap = null;
  s.energy = s.eng;
  s.energy = s.eng + (G.finale && mastered(s, "ENG") ? 0 : 0); s.used = {};
  if (G.finale && mastered(s, "ENG")) gain(G, s, 1);
  gain(G, s, CFG.basePts);
  if (canUse(G, s, "PANDRA") && dist(s, o) <= 3) { use(G, s, "PANDRA"); s.energy++; }
  G.stats.turnsBy = G.stats.turnsBy || {}; G.stats.turnsBy[s.fac] = (G.stats.turnsBy[s.fac] || 0) + 1;
  const g = goal(G, s); s.goal = g;
  tr(`T${G.turn} ${tag(s)} hull ${s.hull}/${s.maxHull} moved ${s.moved} at (${s.x.toFixed(1)},${s.y.toFixed(1)}) pts ${s.pts} relics ${relics(s)} scrap ${s.scrap} | goal ${g.kind} (${g.why})${g.t.depth != null ? " wreck d" + g.t.depth + " " + dist(s, g.t).toFixed(1) + " away" : " enemy " + dist(s, o).toFixed(1) + " away"}`);
  // generalists / pre-turn abilities
  const fight = g.kind === "hunt" && dist(s, o) <= 5;
  if (canUse(G, s, "AYAS") && fight) { use(G, s, "AYAS"); s.fx.iron = true; }
  if (canUse(G, s, "KALI") && (g.kind === "flee" || relicScore(s) >= 2 || (fight && s.hull < o.hull))) { use(G, s, "KALI"); s.fx.song = true; }
  if (canUse(G, s, "KASSA") && (relicScore(o) >= 2 || (dist(s, o) <= 4 && (o.hull <= 9 || s.hull <= 9)))) { use(G, s, "KASSA"); s.fx.sand = true; }
  if (canUse(G, s, "PEYO") && (Object.keys(s.crip).length || Object.keys(s.broken).length) && fight) { use(G, s, "PEYO"); s.fx.jury = true; }
  // the phase order, as a player would pick it
  const onSite = g.kind === "dig" && dist(s, g.t) < 0.6, rNow = Math.ceil(dist(s, o) - 0.01), shotNow = rNow <= 3 && inArc(s, o);
  const order = onSite ? ["ENG", "ATK", "NAV"]
    : shotNow && (g.kind === "flee" || rNow <= 2 || g.kind === "dig") ? ["ATK", "NAV", "ENG"]
    : ["NAV", "ATK", "ENG"];
  tr(`    order ${order.join(" > ")}`);
  if (onSite) s.moved = 0;
  for (const ph of order) {
    if (ph === "NAV") {
      nav(G, s, g);
      if (canUse(G, s, "EKTO") && dist(s, g.t) > 1.5 && !onSite && (g.kind !== "hunt" || dist(s, o) > 3)) { use(G, s, "EKTO"); nav(G, s, g); }
    } else if (ph === "ATK") { if (atk(G, s)) return true; }
    else {
      if (eng(G, s, g)) return true;
      if (canUse(G, s, "EKTO") && s.atWreck) { use(G, s, "EKTO"); if (eng(G, s, g)) return true; }
    }
  }
  // defensive abilities last until our next turn
  const danger = dist(s, o) <= 4;
  if (danger && canUse(G, s, "TIFS")) { use(G, s, "TIFS"); s.fx.evasive = true; }
  if (danger && canUse(G, s, "LIJA") && !s.fx.evasive) { use(G, s, "LIJA"); s.fx.jam = true; }
  if (danger && s.hull <= 12 && canUse(G, s, "NYAS")) { use(G, s, "NYAS"); s.fx.brace = true; }
  if (danger && (relics(s) >= 1 || s.hull <= 10) && canUse(G, s, "KABBA")) { use(G, s, "KABBA"); s.fx.hold = true; }
  if (s.hull <= s.maxHull - 3 && canUse(G, s, "MAKAO")) { use(G, s, "MAKAO"); s.hull = Math.min(s.maxHull, s.hull + 3); }
  return false;
}

// Flying as in the game: each turn either GLIDE (1–2 hexes within two steps of the bow, no roll, the bow may
// swing one step) or BOOST (fly 1..top speed hexes, up to two steps off the bow; a failure overshoots ×1.5),
// then DRIFT (same difficulty): success sets the bow freely, failure spins it one step.
// Ladder for a boost: up to 2 hexes easy, 3 normal, 4 hard, 5+ extreme; a two-step side move one step harder.
// The planner tries every option and takes the best expected result.
const rot = (hx, hy, k) => { const a = Math.atan2(hy, hx) + k * Math.PI / 3; return [Math.cos(a), Math.sin(a)]; };
function moveStep(n, side) { return (n <= 2 ? EASY : n - 2) + (Math.abs(side) >= 2 ? 1 : 0); }
function navScore(G, s, g, x, y) {
  const t = g.t, D = Math.hypot(t.x - x, t.y - y);
  if (g.kind === "dig") return -D + (D < 0.6 ? 3 : 0);
  if (g.kind === "flee") return Math.hypot(other(G, s).x - x, other(G, s).y - y);
  const want = g.kite ? 3 : small(s) && s.cls === "LEMBO" ? 2.5 : s.cls !== "TOMA" ? 1.5 : 1.2; return -Math.abs(D - want);   // the Lembo stings from range 2–3
}
function stepChance(G, s, kind, step) {
  let st = step; if (s.fx.iron) st--; if (s.fx.song) st--; if (other(G, s).fx.sand) st++; if (G.M.navOnly) st++;
  return pOk(statVal(s, kind) + Math.min(1, s.energy), st);
}
function nav(G, s, g) {
  const R = 9, clamp = (x, y) => { const r = Math.hypot(x, y); return r > R ? [x * R / r, y * R / r] : [x, y]; };
  let vmax = s.b.vmax + (G.finale && mastered(s, "BOS") ? 2 : 0); if (s.vcap != null) vmax = Math.min(vmax, s.vcap);
  const opts = [{ kind: "glide", n: 0, side: 0 }];
  for (const off of [0, 1, -1, 2, -2]) for (const n of [1, 2]) opts.push({ kind: "glide", n, side: off });
  if (s.vcap == null || s.vcap > 0) for (let n = 1; n <= vmax; n++) for (const side of [0, 1, -1, 2, -2]) opts.push({ kind: "boost", n, side });
  let best = null, bv = -1e9;
  const here = navScore(G, s, g, s.x, s.y);
  for (const o of opts) {
    const [dx, dy] = rot(s.hx, s.hy, o.side), [x1, y1] = clamp(s.x + dx * o.n, s.y + dy * o.n);
    let v;
    if (o.kind === "glide") v = navScore(G, s, g, x1, y1) + 0.05;          // no roll, no risk
    else {
      const p = canUse(G, s, "IKKAR") && o.n >= 3 ? 1 : stepChance(G, s, "BOS", moveStep(o.n, o.side));
      const [x2, y2] = clamp(s.x + dx * o.n * 1.5, s.y + dy * o.n * 1.5);
      v = p * navScore(G, s, g, x1, y1) + (1 - p) * navScore(G, s, g, x2, y2);
    }
    if (g.kind === "dig" && s.b.digSpeed < o.n && Math.hypot(g.t.x - x1, g.t.y - y1) < 0.6) v -= 2;   // too fast to dig on arrival
    if (v > bv) { bv = v; best = o; }
  }
  const o = best, [dx, dy] = rot(s.hx, s.hy, o.side);
  let n = o.n; s.moved = n; s.cleanDrift = false;
  if (o.kind === "boost") {
    let ok;
    if (canUse(G, s, "IKKAR") && n >= 3) { use(G, s, "IKKAR"); ok = true; }
    else ok = roll(G, s, "BOS", moveStep(n, o.side), n >= 3 ? 1 : 0).ok;
    if (ok) { if (s.fac === "YOL") gain(G, s, 1); } else { n *= 1.5; s.moved = Math.ceil(n); }
  }
  // snap onto a wreck in reach (the hex grid lets a pilot line up the last hex)
  let [x, y] = clamp(s.x + dx * n, s.y + dy * n);
  if (g.kind === "dig" && Math.hypot(g.t.x - x, g.t.y - y) < 0.9) { x = g.t.x; y = g.t.y; }
  s.x = x; s.y = y;
  // the bow: for the next turn, point at the goal (or away from the enemy)
  const t = g.t; let hx = t.x - s.x, hy = t.y - s.y; if (g.kind === "flee") { hx = -hx; hy = -hy; } const L = Math.hypot(hx, hy) || 1; hx /= L; hy /= L;
  if (o.kind === "glide") {           // the bow swings at most one step, no roll
    const df = Math.atan2(hy, hx) - Math.atan2(s.hy, s.hx), d = Math.atan2(Math.sin(df), Math.cos(df));
    if (Math.abs(d) <= Math.PI / 3) { s.hx = hx; s.hy = hy; } else [s.hx, s.hy] = rot(s.hx, s.hy, Math.sign(d));
    return;
  }
  const r = roll(G, s, "NAV", moveStep(o.n, o.side), 1);
  if (r.ok) { s.hx = hx; s.hy = hy; s.cleanDrift = true; if (s.fac === "VESTI" && (!CFG.vestiNormal || moveStep(o.n, o.side) >= NORMAL)) gain(G, s, 1); }
  else [s.hx, s.hy] = rot(s.hx, s.hy, rnd() < 0.5 ? 1 : -1);
}

// Firing arcs as in the game: all round at range 1; about 210° at range 2 and 140° at range 3.
// Trem broadsides: about 270° at range 2 and 260° at 3. Toma: all round at range 1–2, the front arc at 3.
function arcHalf(s, range) {
  if (range <= 1) return 180;
  if (s.cls === "TREM") return range === 2 ? 135 : 130;
  if (s.cls === "TOMA" && range === 2) return 180;
  return range === 2 ? 105 : 70;
}
function inArc(s, o) {
  const D = dist(s, o), range = Math.max(1, Math.ceil(D - 0.01)); if (range > 3) return false;
  const c = ((o.x - s.x) * s.hx + (o.y - s.y) * s.hy) / (D || 1), ang = Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
  return ang <= arcHalf(s, range) + 1e-6;
}
function atk(G, s) {
  const o = other(G, s), D = dist(s, o), range = Math.max(1, Math.ceil(D - 0.01)), maxR = 3;
  // THESSA rams
  if (canUse(G, s, "THESSA") && D <= s.b.vmax + 1 && (o.hull <= 8 || relics(o) >= 1)) {
    use(G, s, "THESSA"); s.x = o.x; s.y = o.y;
    if (hurt(G, o, 6, s)) return true; s.hull -= 1; steal(G, s, o, 1); G.stats.rams++;
  }
  if (range > maxR || !inArc(s, o)) { if (range <= maxR) G.stats.outOfArc = (G.stats.outOfArc || 0) + 1; return false; }
  let shots = 1, lockMode = null;
  // lock: easy on a slow target, hard on one that drifted cleanly
  const lockStep = o.moved <= 1 ? EASY : o.cleanDrift ? HARD : NORMAL;
  let ls = lockStep; if (canUse(G, s, "ARGI")) { use(G, s, "ARGI"); ls--; }
  if (pOk(statVal(s, "LOCK") + 1, ls) > 0.3) {
    const r = roll(G, s, "LOCK", ls, 1);
    if (r.ok) { G.stats.locks++; lockMode = (o.hold.length && !o.fx.hold && (relics(o) || s.b.steal)) ? "steal" : (o.hull > 12 ? "crit" : "aim"); }
  }
  for (let i = 0; i < shots; i++) {
    let st = range === 1 ? EASY : range === 2 ? NORMAL : HARD;
    if (lockMode === "aim") st--;
    const rolls = s.b.twin ? 2 : 1; let dmg = 0;
    for (let k = 0; k < rolls; k++) {
      const r = roll(G, s, "ATK", st, k === 0 ? 2 : 0), dc = r.dc + o.b.size + (CFG.navDodge ? Math.floor(Math.max(0, statVal(o, "NAV")) / 3) : 0);   // small hulls are harder to hit; NAV dodges
      G.stats.shots++;
      if (r.die !== 1 && r.total >= dc) {
        let n = d(6) + CFG.dmgBonus - (small(s) && s.cls === "LEMBO" ? 2 : 0) + (CFG.atkDmg ? Math.floor(Math.max(0, s.st.ATK - s.b.ATK) / 3) : 0); if (G.finale && mastered(s, "ATK") && r.die >= 19) n *= 2; if (s.b.twin) n = Math.ceil(n / 2);
        dmg += n;
      }
    }
    if (dmg > 0) {
      G.stats.hits++;
      if (s.fac === "MIRDUN") gain(G, s, 1);
      if (hurt(G, o, dmg, s)) return true;
      if (lockMode === "steal") steal(G, s, o, (s.b.steal || 1) + (s.fac === "MIRDUN" ? 0 : 0));
      if (small(s) && s.cls === "LEMBO" && lockMode !== "crit") sting(G, s, o);   // the sting: every hit cripples
      if (lockMode === "crit") { const n = G.finale && mastered(s, "LOCK") ? 2 : 1; for (let c = 0; c < n; c++) cripple(G, o); }
      if (canUse(G, s, "FILOK") && o.goal && o.goal.kind !== "hunt") { use(G, s, "FILOK"); o.harpooned = true; }
      lockMode = null;
    }
    if (i === shots - 1 && canUse(G, s, "PARRI") && inArc(s, o)) { use(G, s, "PARRI"); shots++; }
  }
  return false;
}
function hurt(G, t, n, by) {
  if (t.cls === "HULK") n -= CFG.hulkArmor;
  if (t.fx.brace) n -= 3; if (t.fx.hold) n -= 2;
  if (G.finale && mastered(t, "HULL") && !t.fx.firstHitTaken) { n -= 2; t.fx.firstHitTaken = true; }
  t.hull -= Math.max(1, n); tr(`    ${tag(t)} takes ${Math.max(1, n)} (hull ${t.hull})`);
  if (t.hull <= 0) { G.result = { winner: by, how: "sink" }; return true; }
  return false;
}
function steal(G, s, o, n) {
  if (o.fx.hold) return;
  for (let i = 0; i < n && o.hold.length; i++) {
    const idx = o.hold.indexOf("RELIC") >= 0 && (s.fac === "MIRDUN" || s.b.steal || rnd() < 0.6) ? o.hold.indexOf("RELIC") : Math.floor(rnd() * o.hold.length);
    const it = o.hold.splice(idx, 1)[0]; G.stats.steals++;
    if (holdUsed(s) < s.b.hold) s.hold.push(it);
    if (it === "RELIC") { s.found++; o.found--; }
    if (it === "RELIC" && relicScore(s) >= CFG.relicsToWin) { G.result = { winner: s, how: "relic" }; return; }
  }
}
function cripple(G, t, k, amount) {
  k = k || pick(["NAV", "BOS", "ATK", "LOCK"]);
  if (t.crip[k]) { delete t.crip[k]; t.broken[k] = true; G.stats.broken++; } else t.crip[k] = amount || true;
}
// the Lembo's sting: low damage, but every hit hurts what the enemy needs most
const STING_TARGET = { TOMA: "NAV", TREM: "ATK", HULK: "ATK", LEMBO: "NAV" };
function sting(G, s, o) {
  G.stats.stings = (G.stats.stings || 0) + 1;
  if (CFG.stingSmart) cripple(G, o, STING_TARGET[o.cls], 3); else cripple(G, o);
  if (CFG.stingSlow) o.harpooned = true;                                   // next turn: at most 1 hex
  if (CFG.stingCrew) { o.pts = Math.max(0, o.pts - 1); for (const k of o.crew) o.cd[k] = (o.cd[k] || 0) + 1; }   // crew knocked about
}

function eng(G, s, g) {
  const o = other(G, s); s.atWreck = false;
  // repair crippled systems and hull with scrap when it pays
  if (Object.keys(s.crip).length && s.scrap > 0 && !(g.kind === "dig" && dist(s, g.t) < 0.6)) { delete s.crip[Object.keys(s.crip)[0]]; s.scrap--; return false; }
  for (const k of Object.keys(s.broken)) { const i = s.hold.indexOf(k); if (i >= 0) { s.hold.splice(i, 1); delete s.broken[k]; return false; } }
  if (g.kind === "dig" && dist(s, g.t) < 0.6 && s.moved <= s.b.digSpeed) {
    const w = g.t; s.atWreck = true;
    if (w.trap && w.trap !== s) { w.trap = null; G.stats.traps++; if (hurt(G, s, 3, o)) return true; return false; }
    let step = w.depth; if (canUse(G, s, "TALO")) { use(G, s, "TALO"); step--; s.used.forge = true; }
    if (w.depth > s.b.depth && !s.used.forge) step = EXTREME;
    s.used.digBonus = 0;
    const r = roll(G, s, "DIG", step, 2); w.digs--; G.stats.digs++;
    if (r.die === 1) { if (hurt(G, s, 2, o)) return true; return false; }
    if (!r.ok) { if (rnd() < 0.5) s.scrap = Math.min(6, s.scrap + 1); return false; }
    let item;
    if (w.cargo && w.cargo.length) item = w.cargo.shift();
    else { const u = rnd(), L = LOOT[w.depth], hint = (w.relicHint ? 1.4 : 0.6) * CFG.relicOdds * (small(s) ? 1.5 : 1); item = u < L[0] * hint ? "RELIC" : u < L[0] * hint + L[1] ? pick(STATS) : "SCRAP"; }
    if (CFG.digPts || CFG.allDigPts) gain(G, s, 1);
    if (r.total >= r.dc + 5) s.scrap = Math.min(6, s.scrap + 1);
    G.stats.loot[item === "RELIC" ? "relic" : item === "SCRAP" ? "scrap" : "piece"]++;
    if (canUse(G, s, "TERSY") && w.digs > 0) { use(G, s, "TERSY"); w.trap = s; }
    take(G, s, item);
    if (relicScore(s) >= CFG.relicsToWin) { G.result = { winner: s, how: "relic" }; return true; }
    return false;
  }
  if (s.hull < s.maxHull * 0.6 && s.scrap > 0) { s.scrap--; s.hull = Math.min(s.maxHull, s.hull + CFG.scrapHeal); }
  return false;
}
// what to do with a find: relics are kept for the win or installed; pieces installed if they fit the plan, else scrapped
function take(G, s, item) {
  if (item === "SCRAP") { s.scrap = Math.min(6, s.scrap + 1); return; }
  if (item === "RELIC") {
    s.found++;
    const o = other(G, s), keep = CFG.relicFound || (small(s) && s.cls === "TOMA" && relicScore(s) < CFG.relicsToWin - 1) ? false : relics(s) >= 1 || (G.wrecks.filter(w => w.digs > 0).length >= 3 && s.policy !== "builder");
    if (G.finale) {    // in the Great Run a relic only makes an installed piece legendary
      const k = s.installed.find(t => t !== "HULL" && t !== "ENG" && s.st[t] < ceil(s, true));
      if (!keep && k) { s.st[k] = Math.min(ceil(s, true), s.st[k] + (small(s) ? 3 : 2)); G.stats.legendary++; return; }
    } else if (!keep || holdUsed(s) >= s.b.hold) { for (const k of s.b.prio) if (install(s, k, (s.b.relicBonus || 2) + (CFG.tomaStack && s.cls === "TOMA" ? (s.relicsIn = (s.relicsIn || 0) + 1) - 1 : 0))) { G.stats.relicInstalled++; return; } }
    if (holdUsed(s) < s.b.hold) s.hold.push("RELIC");
    return;
  }
  const want = s.b.prio.slice(0, 3).includes(item) || item === "HULL";
  if (want && install(s, item, 1)) { G.stats.installed++; return; }
  if (Object.keys(s.broken).includes(item) && holdUsed(s) < s.b.hold) { s.hold.push(item); return; }
  s.scrap = Math.min(6, s.scrap + 2); G.stats.scrapped++;
}

// ---------------- a stage and a tournament ----------------
function playStage(G, first) {
  G.result = null; let order = first ? [0, 1] : [1, 0];
  for (G.turn = 0; G.turn < CFG.turns && !G.result; G.turn++) {
    const s = G.ships[order[G.turn % 2]];
    if (turn(G, s)) break;
  }
  return G.result || { winner: null, how: "draw" };
}
function betweenStages(G, res) {
  const lost = [];
  for (const s of G.ships) {
    const r = relics(s); s.hold = s.hold.filter(x => x !== "RELIC"); s.scrap = Math.min(8, s.scrap + r * CFG.bazaarScrap);   // the Bazaar buys the relics
    for (const k of Object.keys(s.broken)) { const i = s.hold.indexOf(k); if (i >= 0) { s.hold.splice(i, 1); delete s.broken[k]; } }
    for (let i = s.hold.length - 1; i >= 0; i--) if (s.hold[i] !== "RELIC" && install(s, s.hold[i], 1)) s.hold.splice(i, 1);   // leftover pieces
    if (res.how === "sink" && res.winner !== s) {   // sunk: lose installed pieces into a wreck on the next map
      s.sunkCount++;
      for (let i = 0; i < CFG.sunkLose && s.installed.length; i++) {
        const k = s.installed.splice(Math.floor(rnd() * s.installed.length), 1)[0];
        if (k === "HULL") s.maxHull -= 2; else if (k === "ENG") s.eng--; else s.st[k]--;
        lost.push(k); G.stats.lostPieces++;
      }
      s.hull = Math.max(s.hull, Math.ceil(s.maxHull * CFG.sunkHull));
    }
    s.hull = Math.max(1, Math.min(s.hull, s.maxHull));
    while (s.scrap > 0 && s.hull <= s.maxHull - CFG.scrapHeal) { s.scrap--; s.hull += CFG.scrapHeal; }   // repair with what's left
    for (const k of Object.keys(s.crip)) if (s.scrap > 0) { s.scrap--; delete s.crip[k]; }
  }
  return lost;
}
function tournament(specA, specB, stats) {
  const G = { ships: [makeShip(...specA), makeShip(...specB)], stats, finale: false };
  let streak = { who: null, n: 0 }, lost = [], map = pick(Object.keys(MAPS)), stages = [], finales = 0;
  const wins = [0, 0];
  for (let k = 0; k < (CFG.hardEnd || CFG.maxStages); k++) {
    G.finale = streak.n === 1;                              // match point: the Great Run
    if (G.finale) finales++;
    newStage(G, map, lost);
    const res = playStage(G, k % 2 === 0);
    stages.push({ map, how: res.how, w: res.winner ? G.ships.indexOf(res.winner) : -1, finale: G.finale, snap: G.ships.map(snap) });
    stats.how[res.how]++; if (G.finale) stats.finaleHow[res.how]++;
    lost = betweenStages(G, res);
    if (!res.winner) { if (CFG.drawBreaksStreak) streak = { who: null, n: 0 }; map = pick(Object.keys(MAPS)); continue; }
    const wi = G.ships.indexOf(res.winner); wins[wi]++;
    streak = streak.who === wi ? { who: wi, n: streak.n + 1 } : { who: wi, n: 1 };
    if (streak.n >= 2 && !CFG.neverEnd && k + 1 >= CFG.minStages) return { winner: wi, stages, finales };
    map = FAVORITE[G.ships[1 - wi].cls];
  }
  if (CFG.hardEnd) { const [a, b] = G.ships; return { winner: wins[0] !== wins[1] ? (wins[0] > wins[1] ? 0 : 1) : a.hull !== b.hull ? (a.hull > b.hull ? 0 : 1) : -1, stages, finales, decided: true }; }
  return { winner: -1, stages, finales };
}
const snap = s => ({ NAV: s.st.NAV, BOS: s.st.BOS, ATK: s.st.ATK, LOCK: s.st.LOCK, maxHull: s.maxHull, eng: s.eng, hull: s.hull, pieces: s.installed.length });

function randomCrew(cls, fac) {
  const C = CREW[fac], n = SHIPS[cls].crew, rest = [...C.crew].sort(() => rnd() - 0.5);
  return [pick(C.capt), ...rest.slice(0, n - 1)];
}

// ---------------- run ----------------
if (require.main === module) {
  const N = +(process.argv[2] || 300);
  const entries = [];
  for (const cls in SHIPS) for (const fac of ["MIRDUN", "VESTI", "YOL"]) if (!(FORBIDDEN[fac] || []).includes(cls)) entries.push([cls, fac]);
  const stats = { how: { sink: 0, relic: 0, draw: 0 }, finaleHow: { sink: 0, relic: 0, draw: 0 }, ab: {}, loot: { relic: 0, piece: 0, scrap: 0 },
    shots: 0, hits: 0, locks: 0, steals: 0, rams: 0, digs: 0, traps: 0, broken: 0, installed: 0, scrapped: 0, relicInstalled: 0, legendary: 0, lostPieces: 0 };
  const W = {}, P = {}, len = {}, byStage = [], fin = { t: 0, n: 0 }, mapHow = {}, repeat = { won: 0, again: 0 };
  let T = 0, unresolved = 0;
  for (const A of entries) for (const B of entries) {
    if (A === B) continue;
    for (let i = 0; i < N; i++) {
      const cA = randomCrew(...A), cB = randomCrew(...B).filter(x => !cA.includes(x));
      const r = tournament([A[0], A[1], cA], [B[0], B[1], cB], stats); T++;
      const ka = A.join("/"), kb = B.join("/");
      P[ka] = (P[ka] || 0) + 1; P[kb] = (P[kb] || 0) + 1;
      if (r.winner === 0) W[ka] = (W[ka] || 0) + 1; else if (r.winner === 1) W[kb] = (W[kb] || 0) + 1; else unresolved++;
      len[r.stages.length] = (len[r.stages.length] || 0) + 1; fin.t += r.finales; if (r.finales) fin.n++;
      r.stages.forEach((s, k) => {
        (byStage[k] = byStage[k] || []).push(s.snap);
        (mapHow[s.map] = mapHow[s.map] || { sink: 0, relic: 0, draw: 0 })[s.how]++;
        if (k > 0 && r.stages[k - 1].w >= 0) { repeat.won++; if (s.w === r.stages[k - 1].w) repeat.again++; }
      });
    }
  }
  const pct = (a, b) => (100 * a / Math.max(1, b)).toFixed(0) + "%";
  const totalStages = stats.how.sink + stats.how.relic + stats.how.draw;
  console.log(`\n${T} tournaments, ${totalStages} stages (${N} per matchup, seed ${process.argv[3] || 1})\n`);
  console.log("Stage endings:", Object.entries(stats.how).map(([k, v]) => `${k} ${pct(v, totalStages)}`).join(" · "));
  console.log("Great Run endings:", Object.entries(stats.finaleHow).map(([k, v]) => `${k} ${pct(v, Object.values(stats.finaleHow).reduce((a, b) => a + b, 0))}`).join(" · "));
  console.log("By map:", Object.entries(mapHow).map(([m, h]) => `${m}: sink ${pct(h.sink, h.sink + h.relic + h.draw)} relic ${pct(h.relic, h.sink + h.relic + h.draw)} draw ${pct(h.draw, h.sink + h.relic + h.draw)}`).join(" | "));
  console.log("Tournament length (stages):", Object.entries(len).sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}: ${pct(v, T)}`).join(" · "), `· unresolved after ${CFG.maxStages}: ${pct(unresolved, T)}`);
  console.log(`Great Runs: ${pct(fin.n, T)} of tournaments have one, ${(fin.t / T).toFixed(2)} per tournament`);
  console.log(`Stage winner wins the next stage too: ${pct(repeat.again, repeat.won)}`);
  console.log(`\nHit rate ${pct(stats.hits, stats.shots)} of shots · locks ${(stats.locks / totalStages).toFixed(1)}/stage · steals ${(stats.steals / totalStages).toFixed(2)}/stage · rams ${(stats.rams / totalStages).toFixed(2)}/stage · broken systems ${(stats.broken / totalStages).toFixed(2)}/stage · in range but out of arc ${((stats.outOfArc || 0) / totalStages).toFixed(1)}/stage`);
  console.log(`Digs ${(stats.digs / totalStages).toFixed(1)}/stage · loot: relic ${stats.loot.relic} piece ${stats.loot.piece} scrap ${stats.loot.scrap} · pieces installed ${stats.installed}, scrapped ${stats.scrapped}, relics installed ${stats.relicInstalled}, legendary ${stats.legendary}, lost when sunk ${stats.lostPieces}`);
  console.log("\nWin rate by ship/faction (vs the whole field):");
  Object.keys(P).sort((a, b) => (W[b] || 0) / P[b] - (W[a] || 0) / P[a]).forEach(k => console.log(`  ${k.padEnd(14)} ${pct(W[k] || 0, P[k])}`));
  console.log("\nStats at the end of each stage (mean / max over both ships):");
  byStage.slice(0, 6).forEach((arr, k) => {
    const f = key => { const v = arr.flat().map(x => x[key]); return `${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)}/${Math.max(...v)}`; };
    console.log(`  stage ${k + 1} (n=${arr.length}): NAV ${f("NAV")} BOS ${f("BOS")} ATK ${f("ATK")} LOCK ${f("LOCK")} hullMax ${f("maxHull")} hull ${f("hull")} ENG ${f("eng")} pieces ${f("pieces")}`);
  });
  if (stats.earned) console.log("Faction points earned per own turn:", Object.keys(stats.earned).map(f => `${f} ${(stats.earned[f] / stats.turnsBy[f]).toFixed(2)}`).join(" · "));
  console.log("\nAbilities used per stage:", Object.entries(stats.ab).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / totalStages).toFixed(2)}`).join(" · "));
}
module.exports = { tournament, makeShip, SHIPS, CFG, MAPS, pOk };
