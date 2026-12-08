// Rules tests for web/logic.js.  Run:  node web/test/rules.test.js
"use strict";
const assert = require("assert");
const L = require("../logic.js");

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log("  ok   " + name); }
  catch (e) { failed++; console.log("  FAIL " + name + "\n       " + (e.stack || e).toString().split("\n").slice(0, 3).join("\n       ")); }
}

// ---------- helpers ----------
// A new game where Player 1 has already chosen the setup (map, mode, storm).
// set = "MAP:MODE:WEATHER": Player 1 picks map and mode now; Player 2's weather is applied by drafted().
function fresh(seed, set = "WASTE:DUEL:CALM") { const [m, md, wx] = set.split(":"); const G = L.newGame(seed); L.apply(G, `SET:${m}:${md}`); G._wx = wx || "CALM"; return G; }
// Make the next d<sides> roll satisfy pred, by choosing the RNG state.
function force(G, sides, pred) {
  for (let r = 1; r < 100000; r++) {
    const probe = { rng: r };
    if (pred(L.rnd(probe, sides))) { G.rng = r; return; }
  }
  throw new Error("could not force roll");
}
const forceVal = (G, sides, v) => force(G, sides, x => x === v);
// Force a sequence of rolls, e.g. [[20,1],[6,3]] = natural 1, then a 3 on the mishap d6.
function forceSeq(G, seq) {
  for (let r = 1; r < 2000000; r++) { const p = { rng: r }; if (seq.every(([s, v]) => L.rnd(p, s) === v)) { G.rng = r; return; } }
  throw new Error("could not force sequence");
}
// Drafted game: P1 Lembo + EKTO/TIFS/PARRI... with chosen crews.
function drafted({ c1 = "SKIFF", c2 = "SKIFF", f1 = "WIND", f2 = "WIND", crew1 = ["ACE", "GUNNER", "MECHANIC"], crew2, seed = 42, set = "WASTE:DUEL:CALM" } = {}) {
  crew2 = crew2 || ["DRIFTER", "SPOTTER", "TECH", "QM"].slice(0, c2 === "HAULER" ? 4 : c2 === "RELIC" ? 2 : 3);
  if (c1 === "HAULER" && crew1.length < 4) crew1 = [...crew1, "QM"];
  if (c1 === "RELIC") crew1 = crew1.slice(0, 2);
  const G = fresh(seed, set);
  L.apply(G, "C:" + c1 + ":" + f1); L.apply(G, "CREW:" + crew1.join(","));
  L.apply(G, "WX:" + G._wx); L.apply(G, "C:" + c2 + ":" + f2); L.apply(G, "CREW:" + crew2.join(","));
  return G;
}
// Put both ships in the open centre: P1 at (0,1) facing N, P2 at (0,-1) facing S (range 2, in each other's arc).
function face(G) {
  const [a, b] = G.ships;
  Object.assign(a, { q: 0, r: 1, o: 0 }); Object.assign(b, { q: 0, r: -1, o: 3 });
  return G;
}
const plan = (G, ...ph) => ph.forEach(p => L.apply(G, "Q:" + p));
// From the start of a NAV phase: boost straight ahead and hold the drift (forced dice).
function stableDrift(G, heading = "N") { force(G, 20, v => v >= 19); L.apply(G, "B:1:0"); force(G, 20, v => v >= 19); L.apply(G, "DRIFT"); L.apply(G, "H:" + heading); }
const sh = (G, i) => G.ships[i];

console.log("Tethys rules");

// ---------- setup & draft ----------
test("draft: class pick sets hull, energy and parts", () => {
  const G = fresh(7);
  L.apply(G, "C:HAULER:HEART");
  const s = sh(G, 0), c = L.CLASSES.HAULER;
  assert.strictEqual(s.maxHp, c.hull); assert.strictEqual(s.hp, c.hull);
  assert.strictEqual(s.baseEnergy, c.energy); assert.strictEqual(s.parts, c.parts);
});
test("draft: each player picks ship and whole crew in one turn, P1 then P2", () => {
  const G = fresh(7);
  L.apply(G, "C:SKIFF:WIND"); assert.strictEqual(L.actor(G), 0);
  L.apply(G, "CREW:ACE,DRIFTER,SPOTTER"); assert.strictEqual(L.actor(G), 1);
  L.apply(G, "WX:CALM"); L.apply(G, "C:DREAD:HEART"); L.apply(G, "CREW:ACE,GUNNER,CAPTAIN");            // crew may overlap
  assert.strictEqual(G.st, "cmd"); assert.strictEqual(G.active, 0); assert.strictEqual(G.turn, 1);
  assert.deepStrictEqual(G.ships[1].crew.map(c => c.key), ["ACE", "GUNNER", "CAPTAIN"]);
});
test("draft: crew must fill every slot, no duplicates, known names", () => {
  const G = fresh(7); L.apply(G, "C:SKIFF:WIND");
  for (const bad of ["CREW:ACE,DRIFTER", "CREW:ACE,ACE,SPOTTER", "CREW:ACE,DRIFTER,NOBODY", "CREW:ACE,DRIFTER,SPOTTER,QM"])
    assert.throws(() => L.apply(G, bad), /Illegal/, bad);
});
test("draft: only one captain per crew", () => {
  const G = fresh(7); L.apply(G, "C:SKIFF:WIND");
  assert.throws(() => L.apply(G, "CREW:WINDCAPT,CAPTAIN,ACE"), /Illegal/);
  L.apply(G, "CREW:WINDCAPT,ACE,DRIFTER");
});
test("hauler: room for 4 crew", () => {
  const G = fresh(7); L.apply(G, "C:HAULER:HEART");
  assert.throws(() => L.apply(G, "CREW:CAPTAIN,GUNNER,MEDIC"), /Illegal/);
  L.apply(G, "CREW:CAPTAIN,GUNNER,MEDIC,BULWARK"); assert.strictEqual(G.ships[0].crew.length, 4);
});
test("draft: TERSY (Scavenger) brings two extra spare parts", () => {
  const G = drafted({ crew1: ["QM", "ACE", "GUNNER"] });
  assert.strictEqual(sh(G, 0).parts, L.CLASSES.SKIFF.parts + 2);
});

// ---------- planning ----------
test("plan: three phases in chosen order, Undo removes the last", () => {
  const G = drafted();
  L.apply(G, "Q:ENG"); L.apply(G, "Q-"); assert.deepStrictEqual(G.queue, []);
  plan(G, "ATK", "NAV", "ENG");
  assert.deepStrictEqual(G.queue, ["ATK", "NAV", "ENG"]); assert.strictEqual(G.phase, "ATK");
});
test("plan: a phase cannot be picked twice", () => {
  const G = drafted(); L.apply(G, "Q:NAV");
  assert.throws(() => L.apply(G, "Q:NAV"), /Illegal/);
});

// ---------- navigation ----------
test("nav: boost success moves exactly to the chosen hex", () => {
  const G = face(drafted()); plan(G, "NAV", "ATK", "ENG");
  const s = sh(G, 0), opt = L.navOption(s, 1, -1);
  force(G, 20, v => v >= 19);
  L.apply(G, "B:1:-1");
  assert.deepStrictEqual([s.q, s.r], [opt.q, opt.r]); assert.strictEqual(G.st, "nav_drift");
});
test("nav: boost failure overshoots by 50%", () => {
  const G = face(drafted({ crew1: ["GUNNER", "MECHANIC", "TECH"] })); plan(G, "NAV", "ATK", "ENG");
  const s = sh(G, 0); s.q = 0; s.r = 2; G.ships[1].q = 5;           // clear the path
  const opt = L.navOption(s, 2, 0);
  forceVal(G, 20, 2);
  L.apply(G, "B:2:0");
  const want = [Math.round(0 + (opt.q - 0) * 1.5), Math.round(2 + (opt.r - 2) * 1.5)];
  assert.deepStrictEqual([s.q, s.r], want);
});
test("nav: stable drift lets you choose and confirm any heading", () => {
  const G = face(drafted()); plan(G, "NAV", "ATK", "ENG");
  force(G, 20, v => v >= 19); L.apply(G, "B:1:0");
  force(G, 20, v => v >= 19); L.apply(G, "DRIFT");
  assert.strictEqual(G.st, "nav_heading");
  assert.deepStrictEqual(L.legal(G).filter(m => m.startsWith("H:")).length, 6);
  L.apply(G, "H:SW");
  assert.strictEqual(sh(G, 0).o, 4); assert.strictEqual(G.st, "done"); assert.ok(sh(G, 0).f.drift);
});
test("nav: failed drift spins one step and blocks lock-on", () => {
  const G = face(drafted({ crew1: ["GUNNER", "MECHANIC", "TECH"] })); plan(G, "NAV", "ATK", "ENG");
  force(G, 20, v => v >= 19); L.apply(G, "B:1:0");
  forceVal(G, 20, 2); L.apply(G, "DRIFT");
  assert.ok([1, 5].includes(sh(G, 0).o)); assert.strictEqual(G.st, "done"); assert.ok(!sh(G, 0).f.drift);
  L.apply(G, "END"); L.apply(G, "TGT");
  assert.ok(!L.legal(G).includes("LOCK"));
});
test("nav: ramming the other ship costs both 3 hull", () => {
  const G = face(drafted()); plan(G, "NAV", "ATK", "ENG");
  const [a, b] = G.ships, opt = L.navOption(a, 1, 0);
  b.q = opt.q; b.r = opt.r;
  const ha = a.hp, hb = b.hp;
  force(G, 20, v => v >= 19); L.apply(G, "B:1:0");
  assert.strictEqual(a.hp, ha - L.R.CRASH_DMG); assert.strictEqual(b.hp, hb - L.R.CRASH_DMG); assert.strictEqual(L.R.CRASH_DMG, 3);
});
// find a spot (P1 at q,r,o; P2 far away) where `want(option, line)` holds for some course
const hexRoundOk = (s, o, w) => { const f = 1.5, x = s.q + (o.q - s.q) * f, y = s.r + (o.r - s.r) * f; return Number.isInteger(x) && Number.isInteger(y); };
function findCourse(G, want) {
  const s = sh(G, 0); Object.assign(G.ships[1], { q: 30, r: -30 });
  for (let q = -14; q <= 14; q++) for (let r = -14; r <= 14; r++) for (let o = 0; o < 6; o++) {
    if (L.terrain(q, r) !== 0) continue; Object.assign(s, { q, r, o });
    for (const op of L.allNavOptions(s)) if (want(op, L.hexLine(q, r, op.q, op.r))) return op;
  }
  return null;
}
test("rock: scree can be flown over without damage", () => {
  const G = drafted(); plan(G, "NAV", "ATK", "ENG"); const s = sh(G, 0);
  const op = findCourse(G, (o, line) => L.terrain(o.q, o.r) === 0 && line.some(([q, r]) => L.isScree(q, r)));
  assert.ok(op); const hp = s.hp;
  force(G, 20, v => v >= 19); L.apply(G, `B:${op.speed}:${op.side > 0 ? "+" : ""}${op.side}`);
  assert.deepStrictEqual([s.q, s.r], [op.q, op.r]); assert.strictEqual(s.hp, hp);
});
test("rock: ending a move on scree deals 2 damage (KASSA: 1)", () => {
  for (const [crew, dmg] of [[["GUNNER", "MECHANIC", "TECH"], 2], [["ECO", "MECHANIC", "TECH"], 1]]) {
    const G = drafted({ f1: "HEART", crew1: crew }); plan(G, "NAV", "ATK", "ENG"); const s = sh(G, 0);
    const op = findCourse(G, o => L.isScree(o.q, o.r)); assert.ok(op); const hp = s.hp;
    force(G, 20, v => v >= 19); L.apply(G, `B:${op.speed}:${op.side > 0 ? "+" : ""}${op.side}`);
    assert.deepStrictEqual([s.q, s.r], [op.q, op.r]); assert.strictEqual(s.hp, hp - dmg); assert.strictEqual(L.R.SCREE_DMG, 2);
  }
});
test("rock: ending a move on dunes deals 1 damage; dunes run in stripes on every map", () => {
  const G = drafted(); plan(G, "NAV", "ATK", "ENG"); const s = sh(G, 0);
  const op = findCourse(G, o => L.isDune(o.q, o.r)); assert.ok(op); const hp = s.hp;
  force(G, 20, v => v >= 19); L.apply(G, `B:${op.speed}:${op.side > 0 ? "+" : ""}${op.side}`);
  assert.strictEqual(s.hp, hp - 1);
  for (const map of ["WASTE", "LABYRINTH"]) { L.setTerrain(977, map); let n = 0, k = 0;
    for (let q = -12; q <= 12; q++) for (let r = -12; r <= 12; r++) if (L.hexDist(q, r) <= 12) { k++; if (L.isDune(q, r)) n++; }
    assert.ok(n / k > 0.04 && n / k < 0.15, `${map}: dunes ${(n / k).toFixed(2)}`); }
  L.setTerrain(1, "WASTE");
});
test("rock: no shooting through rock; scree and dunes don't block", () => {
  const G = face(drafted()); const [a, b] = G.ships; let blocked = 0, open = 0;
  for (let q = -10; q <= 10; q++) for (let r = -10; r <= 10; r++) for (let o = 0; o < 6; o++) {
    if (L.terrain(q, r) !== 0) continue; const D = [[0, -1], [1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0]][o];
    const tq = q + D[0] * 2, tr = r + D[1] * 2, mq = q + D[0], mr = r + D[1];        // target 2 straight ahead
    if (L.isObstacle(tq, tr)) continue; Object.assign(a, { q, r, o }); Object.assign(b, { q: tq, r: tr });
    if (L.isObstacle(mq, mr)) { assert.strictEqual(L.arcInfo(a, b), null, `rock at ${mq},${mr}`); blocked++; }
    else { assert.ok(L.arcInfo(a, b)); if (L.terrain(mq, mr) !== 0) open++; }
  }
  assert.ok(blocked > 5 && open > 5, `blocked ${blocked}, over scree/dunes ${open}`);
  // the combat menu follows: no TGT while rock is in the way
  face(G); plan(G, "ATK", "NAV", "ENG"); assert.ok(L.legal(G).includes("TGT"));
});
test("rock: rock blocks courses; a failed boost bounces back off it (3 damage)", () => {
  const G = drafted(); plan(G, "NAV", "ATK", "ENG"); const s = sh(G, 0);
  // a course that is clear, but whose 50% overshoot runs into black rock
  const op = findCourse(G, (o, line) => { const w = [Math.round(s.q + (o.q - s.q) * 1.5), Math.round(s.r + (o.r - s.r) * 1.5)];
    const l2 = L.hexLine(s.q, s.r, w[0], w[1]), i = l2.findIndex(([q, r]) => L.isObstacle(q, r));
    return i > 0 && hexRoundOk(s, o, w) && !l2.slice(0, i).some(([q, r]) => L.terrain(q, r) >= 2); });
  assert.ok(op); const hp = s.hp, w = [Math.round(s.q + (op.q - s.q) * 1.5), Math.round(s.r + (op.r - s.r) * 1.5)];
  const l2 = L.hexLine(s.q, s.r, w[0], w[1]), stop = l2[l2.findIndex(([q, r]) => L.isObstacle(q, r)) - 1];
  forceVal(G, 20, 2); L.apply(G, `B:${op.speed}:${op.side > 0 ? "+" : ""}${op.side}`);
  assert.deepStrictEqual([s.q, s.r], stop); assert.strictEqual(s.hp, hp - 3);
});
test("nav: pivot is offered only when rocks block every course", () => {
  const G = face(drafted()); plan(G, "NAV", "ATK", "ENG");
  assert.ok(!L.legal(G).some(m => m.startsWith("PIVOT")));
  // find a spot whose every course is blocked
  L.setTerrainSeed(G.seed);
  const s = sh(G, 0); let found = false;
  for (let q = -40; q <= 40 && !found; q++) for (let r = -40; r <= 40 && !found; r++) for (let o = 0; o < 6 && !found; o++) {
    if (L.isObstacle(q, r)) continue;
    Object.assign(s, { q, r, o });
    if (!L.allNavOptions(s).length) found = true;
  }
  assert.ok(found, "no boxed-in spot found");
  assert.ok(L.legal(G).includes("PIVOT:L")); const o = s.o;
  L.apply(G, "PIVOT:R"); assert.strictEqual(s.o, (o + 1) % 6); assert.strictEqual(G.st, "done");
});
test("nav: a wreck gives +1 spare part, only once", () => {
  const G = face(drafted({ c1: "DREAD", f1: "HEART" })); plan(G, "NAV", "ATK", "ENG");
  L.setTerrainSeed(G.seed);
  const s = sh(G, 0); let spot = null;
  for (let q = -9; q <= 9 && !spot; q++) for (let r = -9; r <= 9 && !spot; r++) if (L.terrain(q, r) === 4) spot = [q, r];
  assert.ok(spot, "no wreck on this map");
  // stand one hex south of it facing north, so speed 1 straight lands on it
  Object.assign(s, { q: spot[0], r: spot[1] + 1, o: 0 }); G.ships[1].q = 30;
  const parts = s.parts;
  force(G, 20, v => v >= 19); L.apply(G, "B:1:0");
  assert.deepStrictEqual([s.q, s.r], spot); assert.strictEqual(s.parts, parts + 1);
  assert.ok(G.looted.includes(spot.join(",")));
});

// ---------- combat ----------
function toAttack(opts) {
  const G = face(drafted(opts)); plan(G, "NAV", "ATK", "ENG");
  force(G, 20, v => v >= 19); L.apply(G, "B:1:0");      // to (0,0)
  force(G, 20, v => v >= 19); L.apply(G, "DRIFT"); L.apply(G, "H:N"); L.apply(G, "END");
  return G;
}
test("crew: PARRI's Double Tap is epic (needs a stable drift); passive +1 attack", () => {
  const G = toAttack({ f1: "HEART", crew1: ["GUNNER", "MECHANIC", "TECH"] }), s = sh(G, 0);   // drifted
  L.apply(G, "TGT"); forceVal(G, 20, 2); L.apply(G, "FIRE"); assert.ok(!L.legal(G).includes("FIRE"));
  assert.ok(L.legal(G).includes("O:1")); L.apply(G, "O:1"); assert.ok(L.legal(G).includes("FIRE"));
  assert.strictEqual(L.CREW_BY.GUNNER.epic, "DRIFT"); assert.strictEqual(L.CREW_BY.GUNNER.passive, "+1 attack rolls");
  const H = face(drafted({ f1: "HEART", crew1: ["GUNNER", "MECHANIC", "TECH"] })); plan(H, "ATK", "NAV", "ENG");  // no drift yet
  L.apply(H, "TGT"); forceVal(H, 20, 2); L.apply(H, "FIRE"); assert.ok(!L.legal(H).includes("O:1"));
});
test("combat: target, lock, cripple weapons, hit for d6+4", () => {
  const G = toAttack(), t = sh(G, 1), hp = t.hp;
  L.apply(G, "TGT");
  force(G, 20, v => v >= 19); L.apply(G, "LOCK");
  assert.strictEqual(G.st, "atk_debuff");
  L.apply(G, "AIM:WEAPONS");
  force(G, 20, v => v >= 19); L.apply(G, "FIRE");
  assert.strictEqual(G.st, "atk_dmg");
  forceVal(G, 6, 3); L.apply(G, "DMG");
  assert.strictEqual(t.hp, hp - (3 + 4)); assert.strictEqual(t.dmg.WEAPONS, 2);   // crippled −2, for good
});
test("combat: a miss wastes the lock and the aimed critical", () => {
  const G = toAttack(), s = sh(G, 0);
  L.apply(G, "TGT"); force(G, 20, v => v >= 19); L.apply(G, "LOCK"); L.apply(G, "AIM:DRIFT");
  forceVal(G, 20, 2); L.apply(G, "FIRE");
  assert.ok(!s.f.locked); assert.strictEqual(s.f.debuff, null); assert.strictEqual(sh(G, 1).dmg.DRIFT, 0);
  assert.ok(!L.legal(G).includes("FIRE"));                    // one shot per phase
});
test("combat: one shot per ATK phase, no ammo and no reload; lock-on needs no roll", () => {
  const G = toAttack(), s = sh(G, 0);
  assert.ok(!L.legal(G).includes("RLD")); L.apply(G, "TGT"); assert.ok(!L.legal(G).includes("RLD"));
  const rng = G.rng; L.apply(G, "LOCK"); assert.strictEqual(G.rng, rng); assert.ok(s.f.locked);   // no dice used
  L.apply(G, "AIM:WEAPONS"); forceVal(G, 20, 2); L.apply(G, "FIRE"); assert.ok(!L.legal(G).includes("FIRE"));
});
test("combat: target outside the front arc cannot be acquired", () => {
  const G = toAttack(); Object.assign(sh(G, 1), { q: 0, r: 3 });   // behind P1
  assert.ok(!L.legal(G).includes("TGT"));
});
test("combat: stun hits a crew member until the end of their next turn", () => {
  const G = toAttack(), t = sh(G, 1);
  L.apply(G, "TGT"); force(G, 20, v => v >= 19); L.apply(G, "LOCK"); L.apply(G, "AIM:CREW");
  force(G, 20, v => v >= 19); L.apply(G, "FIRE"); L.apply(G, "DMG");
  assert.strictEqual(t.crew.filter(c => c.stun).length, 1);
  L.apply(G, "END"); L.apply(G, "END");                         // P1 ends ATK and ENG -> P2's turn
  assert.strictEqual(G.active, 1); assert.strictEqual(t.crew.filter(c => c.stun).length, 1);
  plan(G, "NAV", "ATK", "ENG"); L.apply(G, "END"); L.apply(G, "END"); L.apply(G, "END");
  assert.strictEqual(t.crew.filter(c => c.stun).length, 0);
});
test("combat: last hull point lost ends the game", () => {
  const G = toAttack(), t = sh(G, 1); t.hp = 2;
  L.apply(G, "TGT"); force(G, 20, v => v >= 19); L.apply(G, "FIRE"); L.apply(G, "DMG");
  assert.strictEqual(G.st, "over"); assert.strictEqual(G.winner, 1); assert.deepStrictEqual(L.legal(G), []);
});

// ---------- energy ----------
test("energy: cap drops to 1 under 40% hull and 0 under 20%", () => {
  const G = drafted(), s = sh(G, 0);
  s.hp = Math.floor(s.maxHp * 0.39); assert.strictEqual(L.energyCap(s), 1);
  s.hp = Math.floor(s.maxHp * 0.19); assert.strictEqual(L.energyCap(s), 0);
});
test("energy: allocation capped; engine max 2; power ramps by 1 per system per ENG phase", () => {
  const G = face(drafted()); const s = sh(G, 0); s.sys.eng = 1; plan(G, "ENG", "NAV", "ATK");
  L.apply(G, "+ENG"); assert.strictEqual(s.sys.eng, 2); assert.ok(!L.legal(G).includes("+ENG"));   // max 2
  L.apply(G, "+WPN"); assert.ok(!L.legal(G).includes("+WPN"));               // ramp: +1 this phase
  assert.ok(!L.legal(G).includes("+BST"));                                   // 3/3 used
  L.apply(G, "-WPN"); assert.ok(L.legal(G).includes("+WPN"));                // back to where it started
  s.sys.wpn = 3; s.sys.eng = 0; s.f.sys0 = { ...s.sys };
  L.apply(G, "-WPN"); assert.ok(!L.legal(G).includes("-WPN"));               // down by 1 only, too
});

// ---------- crew orders ----------
test("crew: Battle Stations (Vesti epic) needs a stable drift, then repeats the phase", () => {
  const G = face(drafted({ f1: "HEART", crew1: ["CAPTAIN", "GUNNER", "TECH"] })); plan(G, "NAV", "ATK", "ENG");
  assert.ok(!L.legal(G).includes("O:1"));                                    // no drift yet
  stableDrift(G); L.apply(G, "O:1"); assert.deepStrictEqual(G.queue, ["NAV", "NAV", "ATK", "ENG"]);
  assert.strictEqual(sh(G, 0).crew[0].rest, 3); assert.ok(!L.legal(G).includes("O:1"));
});
test("crew: Battle Stations never repeats the ATK phase", () => {
  const G = toAttack({ f1: "HEART", crew1: ["CAPTAIN", "GUNNER", "TECH"] });   // drifted, now in ATK
  assert.strictEqual(G.phase, "ATK"); assert.ok(!L.legal(G).includes("O:1"));
});
test("crew: Afterburn makes the next boost succeed without a roll", () => {
  const G = face(drafted({ crew1: ["ACE", "GUNNER", "TECH"] })); plan(G, "NAV", "ATK", "ENG");
  L.apply(G, "O:1"); forceVal(G, 20, 2); L.apply(G, "B:1:0");
  assert.ok(G.roll.auto); assert.deepStrictEqual([sh(G, 0).q, sh(G, 0).r], [0, 0]);
});
test("crew: Evasive gives enemy attacks −3", () => {
  const G = toAttack(), t = sh(G, 1); t.evasive = true;
  L.apply(G, "TGT"); forceVal(G, 20, 10); L.apply(G, "FIRE");
  assert.ok(G.roll.mods.some(m => m[0] === -3 && m[1] === "evasive"));
});
test("crew: Double Tap reloads and allows a second shot", () => {
  const G = toAttack();                                         // P1 has GUNNER in slot 2
  L.apply(G, "TGT"); forceVal(G, 20, 2); L.apply(G, "FIRE");
  assert.ok(!L.legal(G).includes("FIRE")); L.apply(G, "O:2"); assert.ok(L.legal(G).includes("FIRE"));
});
test("crew: Auto-Lock locks without a roll", () => {
  const G = toAttack({ crew1: ["SPOTTER", "GUNNER", "TECH"] }), rng = G.rng;
  L.apply(G, "TGT"); L.apply(G, "O:1");
  assert.strictEqual(G.st, "atk_debuff"); assert.strictEqual(G.rng, rng);
});
test("crew: Jam Weapons gives the enemy −2 to lock and attack on their next turn", () => {
  const G = toAttack({ crew1: ["JAMMER", "GUNNER", "TECH"] }); const t = sh(G, 1);
  L.apply(G, "TGT"); L.apply(G, "O:1"); assert.ok(t.jamW);
  L.apply(G, "END"); L.apply(G, "END");
  assert.strictEqual(G.active, 1); assert.strictEqual(L.slotsAllowed(G), 3);                // phases untouched
  plan(G, "ATK", "NAV", "ENG"); L.apply(G, "TGT"); forceVal(G, 20, 10); L.apply(G, "FIRE");
  assert.ok(G.roll.mods.some(m => m[1] === "jammed" && m[0] === -2));
  L.apply(G, "END"); L.apply(G, "END"); L.apply(G, "END"); assert.ok(!t.jamW);
});
test("crew: crippled systems can't be repaired; PEYO's Jury-Rig makes them work until the end of the turn", () => {
  const G = face(drafted()); const s = sh(G, 0); s.dmg = { SPEED: 0, BOOST: 2, DRIFT: 0, WEAPONS: 2 };
  s.hp -= 4; plan(G, "ENG", "NAV", "ATK"); L.apply(G, "REP");
  assert.deepStrictEqual(s.dmg, { SPEED: 0, BOOST: 2, DRIFT: 0, WEAPONS: 2 });          // hull repair leaves them
  L.apply(G, "O:3"); assert.ok(s.jury); L.apply(G, "END");
  forceVal(G, 20, 10); L.apply(G, "B:1:0"); assert.ok(!G.roll.mods.some(m => m[1] === "crippled" && m[0] < 0));
  assert.deepStrictEqual(s.dmg, { SPEED: 0, BOOST: 2, DRIFT: 0, WEAPONS: 2 });          // still crippled afterwards
  for (const m of ["DRIFT"]) if (L.legal(G).includes(m)) L.apply(G, m);
  while (G.active === 0 && G.st !== "over") L.apply(G, L.legal(G).includes("END") ? "END" : L.legal(G)[0]);
  assert.ok(!s.jury);                                                                   // over at the end of the turn
});
test("crew: Surge adds +5 to the next roll only", () => {
  const G = face(drafted({ crew1: ["TECH", "GUNNER", "MECHANIC"] })); plan(G, "ENG", "NAV", "ATK");
  L.apply(G, "O:1"); L.apply(G, "END");
  force(G, 20, v => v >= 19); L.apply(G, "B:1:0");
  assert.ok(G.roll.mods.some(m => m[0] === 5)); assert.strictEqual(sh(G, 0).surge, 0);
});
test("parts: never more than 5 aboard; a part repairs one crippling hit on the system you choose", () => {
  const G = face(drafted({ f1: "MACHINE", crew1: ["QM", "FORGE", "MECHANIC"] })); const s = sh(G, 0);
  assert.strictEqual(L.R.MAX_PARTS, 5); assert.strictEqual(s.parts, 5);           // Lembo 3 + TERSY 2 + TALO 1, capped
  s.dmg = { SPEED: 0, BOOST: 4, DRIFT: 0, WEAPONS: 2 }; plan(G, "ENG", "NAV", "ATK");
  assert.deepStrictEqual(L.legal(G).filter(m => m.startsWith("FIX:")).sort(), ["FIX:BOOST", "FIX:WEAPONS"]);
  L.apply(G, "FIX:BOOST"); assert.strictEqual(s.dmg.BOOST, 2); assert.strictEqual(s.dmg.WEAPONS, 2); assert.strictEqual(s.parts, 4);
  L.apply(G, "FIX:WEAPONS"); assert.strictEqual(s.dmg.WEAPONS, 0); assert.ok(!L.legal(G).includes("FIX:WEAPONS"));
  s.parts = 0; assert.ok(!L.legal(G).some(m => m.startsWith("FIX:")));
});
test("crew: Salvage adds 2 spare parts; orders sit out 2 turns", () => {
  const G = face(drafted({ f1: "MACHINE", crew1: ["QM", "GUNNER", "MECHANIC"] })); const s = sh(G, 0); s.parts = 1; const p = s.parts;
  plan(G, "ENG", "NAV", "ATK"); L.apply(G, "O:1"); assert.strictEqual(s.parts, p + 2);
  ["END", "END", "END"].forEach(m => L.apply(G, m));             // end P1 turn
  plan(G, "NAV", "ATK", "ENG"); ["END", "END", "END"].forEach(m => L.apply(G, m));
  assert.strictEqual(s.crew[0].rest, 2);                         // sits out this turn and the next
  assert.ok(!L.legal(G).includes("O:1"));
});
test("crew: orders only in their station's phase", () => {
  const G = face(drafted({ crew1: ["QM", "GUNNER", "MECHANIC"] })); plan(G, "NAV", "ATK", "ENG");
  assert.ok(!L.legal(G).includes("O:1"));                        // QM is ENG
});


// ---------- factions ----------
test("shut down (engine −1): glide 1-2 hexes but not straight back, no roll; turn one step; no attacks, no orders", () => {
  const G = face(drafted({ f1: "HEART", crew1: ["CAPTAIN", "MEDIC", "ECO"] })); const s = sh(G, 0);
  plan(G, "ENG", "NAV", "ATK"); s.sys.bst = 1;
  assert.ok(L.legal(G).includes("-ENG")); L.apply(G, "-ENG");
  assert.strictEqual(s.sys.eng, -1); assert.strictEqual(s.sys.bst, 0); assert.ok(L.shutDown(s));
  assert.deepStrictEqual(L.legal(G).filter(m => m[0] === "+"), ["+ENG"]); assert.ok(!L.legal(G).some(m => m.startsWith("O:")));
  L.apply(G, "END");                                                             // to NAV
  const moves = L.legal(G); assert.ok(moves.includes("GL:0:0") && !moves.some(m => m.startsWith("B:")));
  for (const m of moves.filter(m => m.startsWith("GL:"))) assert.ok(Math.abs(+m.split(":")[1]) <= 2);   // never straight back
  const rng = G.rng; L.apply(G, "GL:+1:2"); assert.strictEqual(G.rng, rng);     // no roll
  assert.deepStrictEqual([s.q, s.r], [0 + 2, 1 - 2]);                             // NE twice from (0,1)
  assert.deepStrictEqual(L.legal(G).sort(), ["H:N", "H:NE", "H:NW"].sort());      // one step at most
  L.apply(G, "H:NE"); L.apply(G, "END");                                         // to ATK
  assert.deepStrictEqual(L.legal(G), ["END"]);                                    // no attacks
});
test("damage: bonuses count in full, penalties subtract", () => {
  const G = toAttack({ f1: "MACHINE", crew1: ["HARPOON", "MECHANIC", "TECH"] }), t = sh(G, 1), s = sh(G, 0);
  s.sys.wpn = 2; t.brace = true; L.apply(G, "TGT"); const hp = t.hp;
  force(G, 20, v => v >= 19); L.apply(G, "FIRE"); forceVal(G, 6, 3); L.apply(G, "DMG");
  assert.strictEqual(hp - t.hp, 3 + 4 + 2 + 1 + 1 - 3);                          // WPN 2, FILOK 1, Mirdun 1; brace −3
});
test("relic: only a locked-on hit knocks the relic loose", () => {
  for (const lock of [false, true]) {
    const G = toAttack({ f1: "HEART", crew1: ["GUNNER", "MECHANIC", "TECH"] }), t = sh(G, 1);
    t.relic = true; G.relic = { q: t.q, r: t.r, carrier: t.pid };
    L.apply(G, "TGT"); force(G, 20, v => v >= 19);
    if (lock) { L.apply(G, "LOCK"); L.apply(G, "AIM:HIT"); force(G, 20, v => v >= 19); }
    L.apply(G, "FIRE"); forceVal(G, 6, 1); L.apply(G, "DMG");
    assert.strictEqual(t.relic, !lock, lock ? "locked hit drops it" : "plain hit keeps it");
  }
});
test("ships: the Toma has room for 2 crew", () => {
  const G = drafted({ c1: "RELIC", f1: "HEART", crew1: ["GUNNER", "MEDIC"] });
  assert.strictEqual(G.ships[0].crew.length, 2); assert.strictEqual(L.crewSlots(G.ships[0]), 2);
});
test("faction: kindred crew add +1 hull each", () => {
  const G = drafted({ f1: "WIND", crew1: ["ACE", "DRIFTER", "MECHANIC"] });
  assert.strictEqual(L.kindred(sh(G, 0)), 2);
  assert.strictEqual(sh(G, 0).maxHp, L.CLASSES.SKIFF.hull + 2); assert.strictEqual(sh(G, 0).hp, sh(G, 0).maxHp);
});
test("faction: every crew member and ship belongs to a faction", () => {
  assert.strictEqual(L.CREW.length, 18);
  for (const c of L.CREW) assert.ok(L.FACTIONS[c.f], c.key);
  for (const f in L.FACTIONS) assert.strictEqual(L.CREW.filter(c => c.f === f).length, 6, f);
  for (const f in L.FACTIONS) assert.strictEqual(L.CREW.filter(c => c.f === f && c.capt).length, 2, f + " captains");
});
test("faction: Yol get +1 to boost and drift", () => {
  const G = face(drafted({ f1: "WIND", crew1: ["GUNNER", "MECHANIC", "TECH"] })); plan(G, "NAV", "ATK", "ENG");
  forceVal(G, 20, 10); L.apply(G, "B:1:0");
  assert.ok(G.roll.mods.some(m => m[1] === "Yol" && m[0] === 1));
});
test("faction: Mirdun deal +1 damage", () => {
  const G = toAttack({ f1: "MACHINE", crew1: ["GUNNER", "ACE", "TECH"] }), t = sh(G, 1), hp = t.hp;
  L.apply(G, "TGT"); force(G, 20, v => v >= 19); L.apply(G, "FIRE"); forceVal(G, 6, 2); L.apply(G, "DMG");
  assert.strictEqual(t.hp, hp - (2 + 4 + 1));
});
test("faction: Yol orders rest only 1 turn", () => {
  const G = face(drafted({ f1: "WIND", crew1: ["QM", "GUNNER", "TECH"] })); sh(G, 0).parts = 1; plan(G, "ENG", "NAV", "ATK");
  L.apply(G, "O:1"); assert.strictEqual(sh(G, 0).crew[0].rest, 2);
  ["END", "END", "END"].forEach(m => L.apply(G, m)); plan(G, "NAV", "ATK", "ENG"); ["END", "END", "END"].forEach(m => L.apply(G, m));
  assert.strictEqual(sh(G, 0).crew[0].rest, 1);
  plan(G, "NAV", "ATK", "ENG"); ["END", "END", "END"].forEach(m => L.apply(G, m)); plan(G, "NAV", "ATK", "ENG"); ["END", "END", "END"].forEach(m => L.apply(G, m));
  assert.strictEqual(sh(G, 0).crew[0].rest, 0);
});
test("faction: Vesti get +1 to all rolls after a stable drift", () => {
  const G = face(drafted({ f1: "HEART", crew1: ["GUNNER", "ACE", "TECH"] })); plan(G, "NAV", "ATK", "ENG");
  stableDrift(G); L.apply(G, "END"); L.apply(G, "TGT"); forceVal(G, 20, 10); L.apply(G, "FIRE");
  assert.ok(G.roll.mods.some(m => m[1] === "Vesti" && m[0] === 1));
});
test("faction: Mirdun won't sail the Toma, Yol won't sail the Trem", () => {
  const G = fresh(3);
  assert.ok(!L.legal(G).includes("C:RELIC:MACHINE")); assert.ok(!L.legal(G).includes("C:DREAD:WIND")); assert.ok(L.legal(G).includes("C:HAULER:WIND"));
  assert.ok(L.legal(G).includes("C:RELIC:HEART")); assert.ok(L.legal(G).includes("C:HAULER:HEART"));
  assert.throws(() => L.apply(G, "C:RELIC:MACHINE"), /Illegal/);
});
test("faction: the story speaks in the ship's voice", () => {
  const G = toAttack({ f1: "MACHINE" });
  L.apply(G, "TGT"); force(G, 20, v => v >= 19); L.apply(G, "FIRE"); L.apply(G, "DMG");
  assert.ok(/Scrap-iron arrows|rivet guns/.test(G.story.join(" ")), G.story[0]);
});

// ---------- new crew ----------
test("crew: AYAS Knock Them Down! (Mirdun epic) stuns an enemy crew member after a hit, no lock", () => {
  const G = toAttack({ f1: "MACHINE", crew1: ["IRONCAPT", "GUNNER", "TECH"] }), t = sh(G, 1);
  L.apply(G, "TGT"); assert.ok(!L.legal(G).includes("O:1"));                  // no hit yet
  force(G, 20, v => v >= 19); L.apply(G, "FIRE"); assert.ok(G.roll.mods.some(m => m[1] === "AYAS"));
  L.apply(G, "DMG"); assert.ok(!sh(G, 0).f.locked); assert.ok(L.legal(G).includes("O:1"));
  L.apply(G, "O:1"); assert.strictEqual(t.crew.filter(c => c.stun).length, 1);
});
test("crew: FILOK Chain Shot (Mirdun epic) after a hit, no lock: d6 1-4 cripples a system", () => {
  const G = toAttack({ f1: "MACHINE", crew1: ["HARPOON", "GUNNER", "TECH"] }), t = sh(G, 1), hp = t.hp;
  L.apply(G, "TGT"); assert.ok(!L.legal(G).includes("O:1"));
  force(G, 20, v => v >= 19); L.apply(G, "FIRE"); forceVal(G, 6, 2); L.apply(G, "DMG");
  assert.strictEqual(t.hp, hp - (2 + 4 + 1 + 1));                              // + FILOK + Mirdun
  forceVal(G, 6, 4); L.apply(G, "O:1"); assert.strictEqual(t.dmg.WEAPONS, 2);
});
test("crew: FILOK Chain Shot d6 5-6: fire in the engines, enemy loses NAV or ENG", () => {
  const G = toAttack({ f1: "MACHINE", crew1: ["HARPOON", "GUNNER", "TECH"] }), t = sh(G, 1);
  L.apply(G, "TGT"); force(G, 20, v => v >= 19); L.apply(G, "FIRE"); L.apply(G, "DMG");
  // first d6 must be 5-6, second decides NAV (1-3) or ENG (4-6)
  for (let r = 1; r < 100000; r++) { const p = { rng: r }; if (L.rnd(p, 6) >= 5 && L.rnd(p, 6) <= 3) { G.rng = r; break; } }
  L.apply(G, "O:1"); assert.strictEqual(t.lostPhase, "NAV");
  L.apply(G, "END"); L.apply(G, "END");
  assert.strictEqual(L.slotsAllowed(G), 2); assert.ok(!L.legal(G).includes("Q:NAV"));
});
test("crew: NYAS −1 to enemy attacks; Brace −3 damage taken", () => {
  const G = toAttack({ crew2: ["BULWARK", "SPOTTER", "QM"] }), t = sh(G, 1), hp = t.hp; t.brace = true;
  L.apply(G, "TGT"); force(G, 20, v => v >= 19); L.apply(G, "FIRE");
  assert.ok(G.roll.mods.some(m => m[1] === "NYAS" && m[0] === -1));
  forceVal(G, 6, 4); L.apply(G, "DMG"); assert.strictEqual(t.hp, hp - (4 + 4 - 3));
});
test("crew: KASSA Sandstorm (Vesti epic) needs a stable drift; enemy −2 to all rolls next turn", () => {
  const G = face(drafted({ f1: "HEART", crew1: ["ECO", "GUNNER", "TECH"] })); plan(G, "NAV", "ATK", "ENG");
  assert.ok(!L.legal(G).includes("O:1")); stableDrift(G);
  L.apply(G, "O:1"); assert.ok(sh(G, 1).storm);
  ["END", "END", "END"].forEach(m => L.apply(G, m));
  plan(G, "NAV", "ATK", "ENG"); forceVal(G, 20, 10); L.apply(G, L.legal(G).find(m => m.startsWith("B:")));
  assert.ok(G.roll.mods.some(m => m[1] === "sandstorm" && m[0] === -2));
});
test("crew: MAKAO Patch Up (Vesti epic) heals 3 after a stable drift; stunned crew recover", () => {
  const G = face(drafted({ f1: "HEART", crew1: ["MEDIC", "GUNNER", "TECH"] })); const s = sh(G, 0); s.hp -= 10;
  plan(G, "NAV", "ENG", "ATK"); stableDrift(G); L.apply(G, "END");
  const hp = s.hp; L.apply(G, "O:1"); assert.strictEqual(s.hp, hp + 3);
  L.apply(G, "END"); L.apply(G, "END");
  s.crew[1].stun = true;
  plan(G, "NAV", "ATK", "ENG"); ["END", "END", "END"].forEach(m => L.apply(G, m));
  assert.ok(!s.crew[1].stun);
});
test("crew: KALI keeps the helm: a failed drift still lets you set the heading (no lock)", () => {
  const G = face(drafted({ crew1: ["WINDCAPT", "GUNNER", "TECH"] })); plan(G, "NAV", "ATK", "ENG");
  force(G, 20, v => v >= 19); L.apply(G, "B:1:0"); forceVal(G, 20, 2); L.apply(G, "DRIFT");
  assert.strictEqual(G.st, "nav_heading"); assert.ok(!sh(G, 0).f.drift);
});
test("crew: KALI Tailwind lowers boost DC by 4", () => {
  const G = face(drafted({ crew1: ["WINDCAPT", "GUNNER", "TECH"] })); plan(G, "NAV", "ATK", "ENG");
  const dc = L.navOption(sh(G, 0), 1, 0).dc; L.apply(G, "O:1");
  assert.strictEqual(L.navOption(sh(G, 0), 1, 0).dc, dc - 4);
});
test("crew: KALI Song of the Wind (passive epic) below half hull: turns add no DC, +2 boost", () => {
  const G = face(drafted({ crew1: ["WINDCAPT", "GUNNER", "TECH"] })); const s = sh(G, 0);
  const hard = L.navOption(s, 2, 3).dc;                                        // a sharp turn over 2 hexes
  s.hp = Math.floor(s.maxHp / 2) - 1; assert.ok(L.songOfWind(s));
  const easy = L.navOption(s, 2, 3).dc; assert.ok(easy < hard, `${easy} < ${hard}`);
  assert.strictEqual(easy, L.R.DC_BASE + 2);                                 // DC base + hexes, no turn DC
  plan(G, "NAV", "ATK", "ENG"); forceVal(G, 20, 10); L.apply(G, "B:1:0");
  assert.ok(G.roll.mods.some(m => m[1] === "Song of the Wind" && m[0] === 2));
});
test("dreadnought: one shot rolls to hit twice, each hit half damage (+1 before halving)", () => {
  const G = toAttack({ c1: "DREAD", f1: "HEART", crew1: ["SPOTTER", "ACE", "TECH"] }), t = sh(G, 1), s = sh(G, 0);
  L.apply(G, "TGT"); const hp = t.hp;
  force(G, 20, v => v >= 19); L.apply(G, "FIRE");
  assert.ok(!L.legal(G).includes("FIRE"));                                          // one shot per phase
  const hits = G.hits; assert.ok(hits >= 1 && hits <= 2);
  L.apply(G, "DMG"); const dealt = hp - t.hp;
  assert.ok(dealt >= hits * Math.ceil((1 + 4 + 1) / 2) && dealt <= hits * Math.ceil((6 + 4 + 1) / 2), "dealt " + dealt);
});
test("dreadnought: two attack rolls make a clean miss rarer", () => {
  let missOne = 0, missTwin = 0;
  for (let seed = 1; seed <= 300; seed++) {
    for (const c of ["SKIFF", "DREAD"]) {
      const G = toAttack({ c1: c, f1: "HEART", seed }); G.rng = (seed * 2654435761) >>> 0;   // fresh dice per game
      L.apply(G, "TGT"); L.apply(G, "FIRE");
      if (G.st !== "atk_dmg") { if (c === "DREAD") missTwin++; else missOne++; }
    }
  }
  assert.ok(missTwin < missOne * 0.7, `twin misses ${missTwin} vs single ${missOne}`);
});
test("computer: plays whole games with legal moves only", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const G = L.newGame(seed * 101);
    for (let n = 0; n < 30000 && G.st !== "over" && G.turn < 200; n++) L.apply(G, L.aiMove(G));
    assert.strictEqual(G.st, "over", "seed " + seed);
    assert.strictEqual(L.stateHash(L.replay(G.seed, G.moves)), L.stateHash(G));
  }
});
test("computer: setup follows the d6 rule card", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const G = L.newGame(seed), su = L.aiSetup(G), [f, c] = su.rolls;
    assert.strictEqual(su.fac, f <= 2 ? "MACHINE" : f <= 4 ? "HEART" : "WIND");
    const own = { MACHINE: "DREAD", HEART: "HAULER", WIND: "SKIFF" }[su.fac];
    let want = ["SKIFF", "HAULER", "DREAD", "RELIC", own, own][c - 1];
    if (!L.shipAllowed(want, su.fac)) want = own;
    assert.strictEqual(su.cls, want);
  }
});
test("computer: when boxed in it keeps turning the same way (no left-right flip-flop)", () => {
  const G = face(drafted()); plan(G, "NAV", "ATK", "ENG"); L.setTerrain(G.seed, "WASTE");
  const s = sh(G, 0); let found = false;
  for (let q = -40; q <= 40 && !found; q++) for (let r = -40; r <= 40 && !found; r++) for (let o = 0; o < 6 && !found; o++) {
    if (L.isObstacle(q, r)) continue; Object.assign(s, { q, r, o }); if (!L.allNavOptions(s).length) found = true; }
  assert.ok(found);
  let first = L.aiMove(G); while (first.startsWith("O:")) { L.apply(G, first); G.st = "nav_pick"; first = L.aiMove(G); }
  assert.ok(first.startsWith("PIVOT"), first); L.apply(G, first);
  s.o = (s.o + (first === "PIVOT:L" ? 1 : -1) + 6) % 6; G.st = "nav_pick";     // back where it was, still boxed in
  assert.strictEqual(L.aiMove(G), first);
});
test("computer: after a drift it does not face straight into rock", () => {
  const G = face(drafted()); const s = sh(G, 0); let checked = 0;
  for (let seed = 1; seed <= 20; seed++) { L.setTerrain(seed * 31, "CANYON");
    for (let q = -6; q <= 6; q++) for (let r = -12; r <= 12; r++) {
      if (L.isObstacle(q, r)) continue; Object.assign(s, { q, r }); G.st = "nav_heading";
      const d = ["N", "NE", "SE", "S", "SW", "NW"].indexOf(L.aiMove(G).slice(2)), D = [[0, -1], [1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0]][d];
      const anyOpen = [[0, -1], [1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0]].some(([a, b]) => !L.isObstacle(q + a, r + b) && !L.isObstacle(q + 2 * a, r + 2 * b));
      if (anyOpen) { assert.ok(!L.isObstacle(q + D[0], r + D[1]), `faces rock at ${q},${r}`); checked++; }
    } }
  L.setTerrain(1, "WASTE"); assert.ok(checked > 100);
});
test("computer: PANDRA's Surge only with a NAV or ATK phase still to come", () => {
  const G = face(drafted({ f1: "MACHINE", c1: "DREAD", crew1: ["TECH", "MECHANIC", "QM"] })); const s = sh(G, 0);
  plan(G, "NAV", "ATK", "ENG"); L.apply(G, "END"); L.apply(G, "END");          // skip NAV and ATK: ENG is last
  assert.strictEqual(G.phase, "ENG"); assert.ok(L.legal(G).includes("O:1")); assert.notStrictEqual(L.aiMove(G), "O:1");
  const H = face(drafted({ f1: "MACHINE", c1: "DREAD", crew1: ["TECH", "MECHANIC", "QM"] }));
  plan(H, "ENG", "NAV", "ATK"); assert.strictEqual(L.aiMove(H), "O:1");
});
test("computer: THESSA's Ram! only with a course onto the enemy, and then it rams", () => {
  const G = face(drafted({ crew1: ["STORMCAPT", "MECHANIC", "TECH"] })); const [s, o] = G.ships; plan(G, "NAV", "ATK", "ENG");
  Object.assign(o, { q: 6, r: -6 }); assert.ok(L.legal(G).includes("O:1")); assert.ok(!L.aiMove(G).startsWith("O:"));
  const op = L.allNavOptions(s)[0]; Object.assign(o, { q: op.q, r: op.r });
  assert.strictEqual(L.aiMove(G), "O:1"); L.apply(G, "O:1");
  const m = L.aiMove(G); assert.ok(m.startsWith("B:")); const hp = o.hp; force(G, 20, v => v >= 19); L.apply(G, m);
  assert.strictEqual(o.hp, hp - 6);
});
test("computer: KABBA's All Hands only when someone is resting", () => {
  const G = face(drafted({ f1: "HEART", crew1: ["ELDER", "MECHANIC", "QM"] })); const s = sh(G, 0);
  plan(G, "NAV", "ATK", "ENG"); s.f.drift = true;
  assert.ok(!L.legal(G).includes("O:1"));                                         // nobody resting: not even offered
  s.crew[2].rest = 2; assert.ok(L.legal(G).includes("O:1")); assert.strictEqual(L.aiMove(G), "O:1");
});
test("computer: engages on 2+ when healthy, on 4+ when hurt; style 4+ is risky", () => {
  const G = face(drafted());
  for (let t = 0; t < 30; t++) {
    G.turn = t; const s = sh(G, 0);
    s.hp = s.maxHp; let p = L.aiPlan(G); assert.strictEqual(p.engage, p.intent >= 2); assert.strictEqual(p.risky, p.style >= 4);
    s.hp = 1; p = L.aiPlan(G); assert.strictEqual(p.engage, p.intent >= 4);
  }
});

// ---------- skiff ----------
test("skiff: less hull, but speed 4, repairs +2 and double salvage", () => {
  assert.ok(L.CLASSES.SKIFF.hull < L.CLASSES.HAULER.hull);
  const G = face(drafted({ c1: "SKIFF", c2: "HAULER", f2: "HEART", crew1: ["GUNNER", "ACE", "TECH"] }));
  assert.strictEqual(L.maxSpeed(sh(G, 0)), 4); assert.strictEqual(L.maxSpeed(sh(G, 1)), 3);
  plan(G, "ENG", "NAV", "ATK"); const s = sh(G, 0); s.hp = 4;
  forceVal(G, 4, 1); L.apply(G, "REP"); assert.strictEqual(s.hp, 4 + 1 + 2);       // d4 + Lembo 2
});
test("skiff: an old-world wreck gives the Lembo 2 parts", () => {
  const G = face(drafted({ c1: "SKIFF" })); plan(G, "NAV", "ATK", "ENG");
  L.setTerrainSeed(G.seed); const s = sh(G, 0); let spot = null;
  for (let q = -9; q <= 9 && !spot; q++) for (let r = -9; r <= 9 && !spot; r++) if (L.terrain(q, r) === 4) spot = [q, r];
  Object.assign(s, { q: spot[0], r: spot[1] + 1, o: 0 }); G.ships[1].q = 30;
  const parts = s.parts; force(G, 20, v => v >= 19); L.apply(G, "B:1:0");
  assert.strictEqual(s.parts, parts + 2);
});

// ---------- fight length ----------
// ---------- ship handling ----------
test("ships: the Hulk flies like the Trem but never at speed 1; −1 AC", () => {
  const G = face(drafted({ c1: "HAULER", f1: "HEART" })); const s = sh(G, 0), d = { ...s, cls: "DREAD" };
  assert.ok(!L.allNavOptions(s).some(o => o.speed === 1)); assert.ok(L.allNavOptions(d).some(o => o.speed === 1));
  const strip = o => o.map(x => [x.speed, x.side, x.q, x.r, x.dc].join()).sort();
  assert.deepStrictEqual(strip(L.allNavOptions(s)), strip(L.allNavOptions(d).filter(o => o.speed > 1)));
  assert.strictEqual(L.CLASSES.HAULER.ac, -1); assert.strictEqual(L.CLASSES.HAULER.hull, 22);
});
test("ships: the Toma hovers: wide turns cost no DC, it may slide sideways and turn up to 4 steps", () => {
  const G = face(drafted({ c1: "RELIC", f1: "HEART" })); const s = sh(G, 0), d = { ...s, cls: "DREAD" };
  const c = L.navOption(s, 1, 1), n = L.navOption(d, 1, 1);
  assert.ok(c && n); assert.strictEqual(c.dc, n.dc - 1);                              // 60° turn over 1 hex: no extra DC
  assert.ok(L.navOption(s, 1, 2) && !L.navOption(d, 1, 2));                           // 120° slide over 1 hex
  assert.ok(L.allNavOptions(s).some(o => Math.abs(o.side) === 4) && !L.allNavOptions(d).some(o => Math.abs(o.side) === 4));
});
test("ships: firing arcs: Toma all round at range 1-2, Trem broadsides, others front ±3", () => {
  const G = face(drafted()); const s = sh(G, 0);                                     // facing N
  const behind2 = [0, 2], side3 = [3, -1];                                             // straight behind at range 2; abeam at range 3
  for (const [cls, b2, s3] of [["SKIFF", false, false], ["RELIC", true, false], ["DREAD", false, true], ["HAULER", false, false]]) {
    const x = { ...s, cls };
    assert.strictEqual(L.inArc(x, ...behind2), b2, `${cls} behind at range 2`);
    assert.strictEqual(L.inArc(x, ...side3), s3, `${cls} abeam at range 3`);
  }
  assert.ok(L.arcHexes({ ...s, cls: "DREAD" }).length > L.arcHexes(s).length);
});
test("fight length: every ship goes down to 2-3 average hits (the Hulk, a tank, to 4)", () => {
  const avgHit = 3.5 + L.R.DMG_BONUS, maxHit = 6 + L.R.DMG_BONUS + 1;   // d6 + 4 (+1 Trem)
  for (const [k, c] of Object.entries(L.CLASSES)) {
    const toughest = c.hull + (c.crew || 3), most = k === "HAULER" ? 4 : 3;   // all crew kindred
    assert.ok(toughest / avgHit <= most, `${k}: ${toughest} hull needs ${(toughest / avgHit).toFixed(1)} average hits`);
    assert.ok(c.hull > maxHit, `${k}: one max hit (${maxHit}) must not kill a fresh ship`);
  }
});


// ---------- setup ----------
test("setup: Player 1 picks map and mode, Player 2 picks the weather", () => {
  const G = L.newGame(11);
  assert.ok(L.legal(G).every(m => /^SET:\w+:(DUEL|RELIC|TOUR)$/.test(m)));
  L.apply(G, "SET:CANYON:RELIC"); assert.strictEqual(G.cfg.storm, null);
  L.apply(G, "C:SKIFF:WIND"); L.apply(G, "CREW:KALI,ACE,DRIFTER".replace("KALI", "WINDCAPT"));
  assert.strictEqual(L.actor(G), 1); assert.deepStrictEqual(L.legal(G), ["WX:CALM", "WX:STORM"]);
  assert.throws(() => L.apply(G, "C:DREAD:HEART"), /Illegal/);                   // weather first
  L.apply(G, "WX:STORM"); assert.strictEqual(G.cfg.storm, true);
  assert.ok(L.legal(G).some(m => m.startsWith("C:")));
});
test("setup: the computer as Player 2 picks the weather by d6 (5-6 storm)", () => {
  let storms = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const G = L.newGame(seed); L.apply(G, "SET:WASTE:DUEL"); L.apply(G, "C:SKIFF:WIND"); L.apply(G, "CREW:WINDCAPT,ACE,DRIFTER");
    const m = L.aiMove(G); assert.ok(m === "WX:CALM" || m === "WX:STORM"); if (m === "WX:STORM") storms++;
  }
  assert.ok(storms > 5 && storms < 35, "storms " + storms);
});

// ---------- critical rolls ----------
test("crit: a natural 20 gives +3 to the next roll this turn", () => {
  const G = face(drafted()); plan(G, "NAV", "ATK", "ENG");
  forceVal(G, 20, 20); L.apply(G, "B:1:0"); assert.strictEqual(sh(G, 0).momentum, 3);
  forceVal(G, 20, 10); L.apply(G, "DRIFT");
  assert.ok(G.roll.mods.some(m => m[1] === "natural 20" && m[0] === 3)); assert.strictEqual(sh(G, 0).momentum, 0);
});
test("crit: a natural 1 always fails, even with big bonuses", () => {
  const G = face(drafted()); const s = sh(G, 0); s.surge = 30; plan(G, "NAV", "ATK", "ENG");
  forceSeq(G, [[20, 1], [6, 6], [20, 1]]); L.apply(G, "B:1:0");                  // 1, lucky second chance, 1 again
  assert.ok(!G.roll.ok);
});
test("crit: natural 1 on a boost overshoots 2x; mishap 3-4 stalls the engine", () => {
  const G = face(drafted({ crew1: ["GUNNER", "MECHANIC", "TECH"] })); const s = sh(G, 0);
  Object.assign(s, { q: 0, r: 2 }); G.ships[1].q = 5; s.sys.eng = 2;
  plan(G, "NAV", "ATK", "ENG"); const opt = L.navOption(s, 1, 0);
  forceSeq(G, [[20, 1], [6, 3]]); L.apply(G, "B:1:0");
  assert.strictEqual(s.sys.eng, 1);
  const want = [Math.round(0 + opt.q * 2), Math.round(2 + (opt.r - 2) * 2)], line = L.hexLine(0, 2, want[0], want[1]);
  const free = line.findIndex(([q, r]) => L.isObstacle(q, r)); const stop = free < 0 ? want : (free === 0 ? [0, 2] : line[free - 1]);
  assert.deepStrictEqual([s.q, s.r], stop);
});
test("crit: mishap 1-2 turns the stern to the enemy", () => {
  const G = toAttack(); L.apply(G, "TGT"); const s = sh(G, 0);
  forceSeq(G, [[20, 1], [6, 1]]); L.apply(G, "FIRE");
  assert.strictEqual(s.o, 3);                                            // enemy is north, so the stern faces it
});
test("crit: mishap 5 is 1 damage, a crew member down and a lost part", () => {
  const G = toAttack(); L.apply(G, "TGT"); const s = sh(G, 0), hp = s.hp, parts = s.parts;
  forceSeq(G, [[20, 1], [6, 5]]); L.apply(G, "FIRE");
  assert.strictEqual(s.hp, hp - 1); assert.strictEqual(s.parts, parts - 1); assert.strictEqual(s.crew.filter(c => c.stun).length, 1);
});
test("crit: mishap 6 is a lucky second chance", () => {
  const G = toAttack(); L.apply(G, "TGT");
  forceSeq(G, [[20, 1], [6, 6], [20, 19]]); L.apply(G, "FIRE");
  assert.strictEqual(G.st, "atk_dmg");
});
test("crit: THESSA rerolls a natural 1", () => {
  const G = toAttack({ crew1: ["STORMCAPT", "GUNNER", "TECH"] }); L.apply(G, "TGT");
  forceSeq(G, [[20, 1], [20, 19]]); L.apply(G, "FIRE");
  assert.strictEqual(G.st, "atk_dmg");
});

// ---------- captains ----------
test("captains: only your own faction's captain, and only one", () => {
  const G = fresh(7); L.apply(G, "C:SKIFF:WIND");
  assert.throws(() => L.apply(G, "CREW:CAPTAIN,ACE,DRIFTER"), /Illegal/);     // Vesti captain on a Yol ship
  assert.throws(() => L.apply(G, "CREW:WINDCAPT,STORMCAPT,ACE"), /Illegal/);  // two captains
  L.apply(G, "CREW:STORMCAPT,ACE,DRIFTER");
});
test("captains: TALO forges a permanent upgrade after a hit (1 part, each stat once)", () => {
  const G = toAttack({ c1: "DREAD", f1: "MACHINE", crew1: ["FORGE", "GUNNER", "TECH"] }); const s = sh(G, 0);
  assert.strictEqual(s.parts, L.CLASSES.DREAD.parts + 1);                    // TALO brings a part
  L.apply(G, "TGT"); force(G, 20, v => v >= 19); L.apply(G, "FIRE"); L.apply(G, "DMG"); L.apply(G, "END");
  assert.ok(L.legal(G).includes("O:1:WPN")); const parts = s.parts;
  L.apply(G, "O:1:WPN"); assert.strictEqual(s.upg.wpn, 1); assert.strictEqual(s.parts, parts - 1);
  assert.ok(!L.legal(G).some(m => m.startsWith("O:1")));                     // resting now
});
test("lock: +4 to hit OR cripple; one lock per turn (a second shot can't reuse it); a drifting target is −2 to hit", () => {
  const G = toAttack({ f1: "HEART", crew1: ["GUNNER", "MEDIC", "ECO"] }), s = sh(G, 0), t = sh(G, 1);
  L.apply(G, "TGT"); L.apply(G, "LOCK"); assert.ok(L.legal(G).includes("AIM:HIT") && L.legal(G).includes("AIM:WEAPONS"));
  L.apply(G, "AIM:WEAPONS"); forceVal(G, 20, 10); L.apply(G, "FIRE");
  assert.ok(!G.roll.mods.some(m => m[1] === "lock"));                          // cripple chosen: no +4
  if (G.st === "atk_dmg") L.apply(G, "DMG");
  L.apply(G, "O:1"); assert.ok(L.legal(G).includes("FIRE")); assert.ok(!L.legal(G).includes("LOCK"));   // Double Tap: no new lock
  const H = toAttack(); L.apply(H, "TGT"); L.apply(H, "LOCK"); L.apply(H, "AIM:HIT"); forceVal(H, 20, 10); L.apply(H, "FIRE");
  assert.ok(H.roll.mods.some(m => m[1] === "lock" && m[0] === 4));
  const K = toAttack(); K.ships[1].f.drift = true; L.apply(K, "TGT"); forceVal(K, 20, 10); L.apply(K, "FIRE");
  assert.ok(K.roll.mods.some(m => m[1] === "target drifting" && m[0] === -2));
});
test("engine: each level adds 2 hexes of reach; DC = 5 + hexes + turn, the same with or without engine", () => {
  const G = face(drafted()); const s = sh(G, 0);                               // Lembo: speed 4
  assert.strictEqual(L.reach(s), 4); assert.ok(!L.navOption(s, 5, 0));
  const d3 = L.navOption(s, 3, 0).dc; assert.strictEqual(d3, L.R.DC_BASE + 3); assert.strictEqual(L.R.DC_BASE, 5);
  s.sys.eng = 1; assert.strictEqual(L.reach(s), 6); assert.strictEqual(L.navOption(s, 3, 0).dc, d3);   // no overlap penalty
  assert.strictEqual(L.navOption(s, 6, 0).dc, L.R.DC_BASE + 6);
  s.sys.eng = 2; assert.strictEqual(L.reach(s), 8);
});
test("captains: KABBA keeps the crew standing while her drift holds; All Hands resets everyone's rest", () => {
  const G = face(drafted({ f1: "HEART", crew1: ["ELDER", "GUNNER", "MEDIC"] })); const s = sh(G, 0);
  plan(G, "NAV", "ATK", "ENG"); stableDrift(G);
  s.crew[1].rest = 2; s.crew[2].rest = 3;                                   // PARRI and MAKAO resting
  L.apply(G, "O:1"); assert.strictEqual(s.crew[1].rest, 0); assert.strictEqual(s.crew[2].rest, 0);
  assert.ok(s.crew[0].rest > 0);                                            // KABBA herself rests as usual
  L.apply(G, "END"); L.apply(G, "TGT"); assert.ok(!L.legal(G).includes("O:2"));  // Double Tap: fire first
  forceVal(G, 20, 2); L.apply(G, "FIRE"); assert.ok(L.legal(G).includes("O:2")); // PARRI ready again
  L.apply(G, "O:2");
  L.apply(G, "END"); L.apply(G, "END");                                     // enemy turn: try to stun
  plan(G, "ATK", "NAV", "ENG"); L.apply(G, "TGT"); L.apply(G, "O:2");        // P2's ARGI: auto-lock
  L.apply(G, "AIM:CREW"); force(G, 20, v => v >= 19); L.apply(G, "FIRE"); L.apply(G, "DMG");
  assert.strictEqual(s.crew.filter(c => c.stun).length, 0);
});
test("captains: THESSA rams: enemy takes 6, she takes 1", () => {
  const G = face(drafted({ crew1: ["STORMCAPT", "GUNNER", "TECH"] })); plan(G, "NAV", "ATK", "ENG");
  const [a, b] = G.ships, opt = L.navOption(a, 1, 0); b.q = opt.q; b.r = opt.r;
  const ha = a.hp, hb = b.hp; L.apply(G, "O:1");
  force(G, 20, v => v >= 3 && v <= 19); L.apply(G, "B:1:0");
  assert.strictEqual(b.hp, hb - 6); assert.strictEqual(a.hp, ha - 1);
});

// ---------- path rule ----------
test("path: courses through rock are not offered", () => {
  const G = face(drafted()); const s = sh(G, 0);
  for (const o of L.allNavOptions(s)) assert.ok(L.pathClear(s.q, s.r, o.q, o.r));
  L.setTerrain(G.seed, "LABYRINTH");
  let checked = 0;
  for (let q = -10; q <= 10; q++) for (let r = -10; r <= 10; r++) {
    if (L.isObstacle(q, r)) continue; Object.assign(s, { q, r, o: (q + r + 60) % 6 });
    for (const o of L.allNavOptions(s)) { assert.ok(L.pathClear(q, r, o.q, o.r)); checked++; }
  }
  L.setTerrain(G.seed, "WASTE"); assert.ok(checked > 100);
});

// ---------- maps ----------
test("maps: every map keeps starts, centre and exits connected", () => {
  const D = [[0, -1], [1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0]];
  for (const map of Object.keys(L.MAPS)) for (let seed = 1; seed <= 15; seed++) {
    L.setTerrain(seed * 977, map);
    const seen = new Set(["0,5"]), queue = [[0, 5]];
    while (queue.length) { const [a, b] = queue.shift(); for (const [dq, dr] of D) { const k = (a + dq) + "," + (b + dr);
      if (!seen.has(k) && L.hexDist(a + dq, b + dr) <= 18 && !L.isObstacle(a + dq, b + dr)) { seen.add(k); queue.push([a + dq, b + dr]); } } }
    for (const k of ["0,0", "0,-5", "0,12", "0,-12"]) assert.ok(seen.has(k), `${map} seed ${seed}: ${k}`);
  }
  L.setTerrain(1, "WASTE");
});
test("maps: the labyrinth is Swiss cheese: caves of several sizes, tunnels 1 and 3 hexes wide", () => {
  for (const seed of [977, 4242, 31337]) {
    L.setTerrain(seed, "LABYRINTH"); let narrow = 0, wide = 0;
    for (let q = -13; q <= 13; q++) for (let r = -13; r <= 13; r++) {
      if (L.hexDist(q, r) > 13 || L.isObstacle(q, r)) continue;
      // a 1-wide spot: rock on both sides along some axis
      const D = [[0, -1], [1, -1], [1, 0]], free = D.filter(([a, b]) => !L.isObstacle(q + a, r + b) && !L.isObstacle(q - a, r - b)).length;
      if (free === 1 && D.some(([a, b]) => L.isObstacle(q + a, r + b) && L.isObstacle(q - a, r - b))) narrow++;
      if (D.every(([a, b]) => !L.isObstacle(q + a, r + b) && !L.isObstacle(q - a, r - b))) wide++;
    }
    assert.ok(narrow >= 8 && wide >= 30, `seed ${seed}: narrow ${narrow}, wide ${wide}`);
  }
  L.setTerrain(1, "WASTE");
});
test("maps: the canyon is narrow, the labyrinth in between", () => {
  const open = map => { L.setTerrain(4242, map); let o = 0, n = 0; for (let q = -12; q <= 12; q++) for (let r = -12; r <= 12; r++) if (L.hexDist(q, r) <= 12) { n++; if (!L.isObstacle(q, r)) o++; } return o / n; };
  const w = open("WASTE"), c = open("CANYON"), l = open("LABYRINTH"); L.setTerrain(1, "WASTE");
  assert.ok(c < 0.4 && l < w && l > c, `waste ${w.toFixed(2)} canyon ${c.toFixed(2)} labyrinth ${l.toFixed(2)}`);
});

// ---------- Gilt Fleece ----------
test("relic: pick it up at the centre (−1 engine), bring it to your own exit to win", () => {
  const G = face(drafted({ set: "WASTE:RELIC:CALM" })); const s = sh(G, 0);
  assert.deepStrictEqual([G.relic.q, G.relic.r], [0, 0]); assert.strictEqual(G.exits, null);
  plan(G, "NAV", "ATK", "ENG"); force(G, 20, v => v >= 3 && v <= 19); L.apply(G, "B:1:0");   // (0,1) -> (0,0)
  assert.strictEqual(G.relic.carrier, 1); assert.ok(s.relic); assert.ok(G.exits);
  s.sys.eng = 1; assert.strictEqual(require("../logic.js").navOption(s, 1, 0).dc, L.R.DC_BASE + 1);    // engine 1 - relic 1 = no bonus
  // teleport next to the exit and fly in
  Object.assign(s, { q: 0, r: 11, o: 3 }); s.sys.eng = 0; G.st = "nav_pick";
  force(G, 20, v => v >= 3 && v <= 19); L.apply(G, "B:1:0");
  assert.strictEqual(G.st, "over"); assert.strictEqual(G.winner, 1);
});

// ---------- storms ----------
test("storm: wind turns one step clockwise every two rounds", () => {
  const G = face(drafted({ set: "WASTE:DUEL:STORM" })), w0 = G.windStart, seen = [];
  for (let i = 0; i < 8; i++) { seen.push(L.windNow(G)); L.apply(G, "Q:NAV"); L.apply(G, "Q:ATK"); L.apply(G, "Q:ENG"); ["END", "END", "END"].forEach(m => L.apply(G, m)); }
  assert.deepStrictEqual(seen, [0, 0, 0, 0, 1, 1, 1, 1].map(k => (w0 + k) % 6));  // turns 1..8 = rounds 1..4
});
test("storm: into the wind DC +2, with the wind DC −1 plus drag; Hulk turns are harder", () => {
  const G = face(drafted({ set: "WASTE:DUEL:STORM" })); const s = sh(G, 0);
  s.windFrom = 0;                                                            // wind from the north, ship faces north
  const calm = Object.assign({}, s, { windFrom: null });
  assert.strictEqual(L.navOption(s, 1, 0).dc, L.navOption(calm, 1, 0).dc + 2);
  s.o = 3; calm.o = 3; assert.strictEqual(L.navOption(s, 1, 0).dc, L.navOption(calm, 1, 0).dc - 1);
  const h = Object.assign({}, s, { cls: "HAULER", o: 1 }), hc = Object.assign({}, h, { windFrom: null });
  assert.strictEqual(L.navOption(h, 2, 1).dc, L.navOption(hc, 2, 1).dc + 1);
});
test("storm: shots without a lock get −2", () => {
  const G = toAttack(); G.cfg.storm = true; G.windStart = 0;               // storm rises once the ships are in position
  L.apply(G, "TGT"); forceVal(G, 20, 10); L.apply(G, "FIRE");
  assert.ok(G.roll.mods.some(m => m[1] === "storm" && m[0] === -2));
});

// ---------- skiff ----------
test("skiff: small target (+1 AC), easy to fly (+2 drift), easy to patch (3 parts)", () => {
  const c = L.CLASSES.SKIFF; assert.strictEqual(c.ac, 1); assert.strictEqual(c.dft, 2); assert.strictEqual(c.parts, 3);
  const G = face(drafted({ c1: "DREAD", f1: "HEART", c2: "SKIFF", crew1: ["SPOTTER", "ACE", "TECH"] })); plan(G, "NAV", "ATK", "ENG");
  stableDrift(G); L.apply(G, "END"); L.apply(G, "TGT"); forceVal(G, 20, 10); L.apply(G, "FIRE");
  assert.ok(/AC 11/.test(G.roll.vs), G.roll.vs);                             // AC 10 + range 1 (+0) + small (+1)
});

// ---------- terrain ----------
test("terrain: centre and spawn hexes are always open", () => {
  for (let seed = 1; seed < 40; seed++) {
    L.setTerrainSeed(seed);
    for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) if (L.hexDist(q, r) <= 2) assert.ok(!L.isObstacle(q, r));
    for (const [q, r] of [[0, 5], [0, -5]]) assert.ok(!L.isObstacle(q, r));
  }
});
test("terrain: rock gets denser further from the centre", () => {
  L.setTerrainSeed(99);
  const dens = (a, b) => { let n = 0, k = 0; for (let q = -b; q <= b; q++) for (let r = -b; r <= b; r++) { const d = L.hexDist(q, r); if (d >= a && d <= b) { k++; if (L.isObstacle(q, r)) n++; } } return n / k; };
  const inner = dens(3, 8), outer = dens(18, 24);
  assert.ok(outer > inner * 1.8, `inner ${inner.toFixed(2)} outer ${outer.toFixed(2)}`);
});

// ---------- determinism & notation ----------
test("replay: seed + move list reproduces whole games exactly", () => {
  for (let seed = 1; seed <= 30; seed++) {
    const G = fresh(seed); let x = seed;
    const rand = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let n = 0; n < 3000 && G.st !== "over"; n++) { const ls = L.legal(G); L.apply(G, ls[Math.floor(rand() * ls.length)]); }
    assert.strictEqual(L.stateHash(L.replay(seed, G.moves)), L.stateHash(G), "seed " + seed);
  }
});
test("notation: plies group consecutive moves by the same player", () => {
  const G = drafted(); plan(G, "NAV", "ATK", "ENG");
  const ps = L.plies(G.seed, G.moves);
  assert.deepStrictEqual(ps.map(p => p.who), [0, 1, 0]);             // P1 ship+crew, P2 ship+crew, P1 plan
  assert.strictEqual(L.plyText(ps[2]), "Q:NAV,ATK,ENG");
});

// ---------- the Grand Tournament ----------
const tour = (o = {}) => drafted({ set: "WASTE:TOUR:CALM", crew2: ["DRIFTER", "SPOTTER", "TECH"], ...o });
function wreckHex(G, shallowOnly, pred) { for (let d = 0; d < 16; d++) for (let q = -d; q <= d; q++) for (let r = -d; r <= d; r++) if (L.hexDist(q, r) === d && L.terrain(q, r) === 4) { const w = L.wreckAt(G, q, r); if ((!shallowOnly || w.depth === 0) && (!pred || pred(w))) return [q, r]; } throw new Error("no wreck"); }
function onWreck(G, i = 0, shallowOnly, pred) { const [q, r] = wreckHex(G, shallowOnly, pred); Object.assign(sh(G, i), { q, r }); return L.wreckAt(G, q, r); }
const planOf = (G, w) => L.wreckPlan(G, w.k, w.depth, w.hint);
// a wreck whose vault holds a relic, already cleared down to the vault
function relicWreck(G, i = 0) { const w = onWreck(G, i, false, w => planOf(G, w)[w.rooms - 1].find === "RELIC"); G.wrecks[w.k] = { c: w.rooms - 1, stash: [] }; return w; }
// open the vault, then climb out in time (the heist): pass turns until the party acts again, then a natural 20
function delveRelic(G) { forceSeq(G, [[20, 20], [20, 20]]); L.apply(G, "DELVE:1"); climbOut(G); }
function climbOut(G) { const pid = G.active; for (let n = 0; n < 60 && !(G.st === "delve" && G.active === pid); n++) passTurn(G);
  forceSeq(G, [[20, 20], [20, 20]]); L.apply(G, "CLIMB:1"); }
// play out the active player's turn doing nothing
function passTurn(G) { const a = G.active; for (let n = 0; G.active === a && n < 30; n++) { const ls = L.legal(G);
  if (ls.includes("END")) L.apply(G, "END"); else if (G.st === "cmd") { for (const x of ["ENG", "NAV", "ATK"]) if (G.st === "cmd" && L.isLegal(G, "Q:" + x)) L.apply(G, "Q:" + x); } else if (ls.includes("OUT")) L.apply(G, "OUT"); else if (G.st === "loot") L.apply(G, ls.find(m => m === "LOOT:SCRAP") || ls[0]); else L.apply(G, ls[0]); } }

test("tournament: every crew member is unique — P2 cannot take P1's crew", () => {
  const G = fresh(5, "WASTE:TOUR:CALM");
  L.apply(G, "C:SKIFF:WIND"); L.apply(G, "CREW:ACE,GUNNER,MECHANIC"); L.apply(G, "WX:CALM"); L.apply(G, "C:SKIFF:WIND");
  assert.ok(!L.isLegal(G, "CREW:ACE,SPOTTER,TECH"), "IKKAR is taken");
  assert.ok(L.isLegal(G, "CREW:DRIFTER,SPOTTER,TECH"));
});
test("tournament: a party of one rolls with disadvantage below, the ship has advantage aboard; anchored; back aboard: ENG or ATK", () => {
  const G = tour(); const w = onWreck(G, 0, true); plan(G, "ENG", "NAV", "ATK");
  assert.strictEqual(w.rooms, 2, "a shallow wreck: 2 chambers, the vault at the bottom");
  const ls = L.legal(G);
  assert.ok(ls.includes("DELVE:1") && ls.includes("DELVE:1,2") && ls.includes("DELVE:2,1"), "a party of 1 or 2; the first named leads");
  assert.ok(!ls.some(m => /^DELVE:\d,\d,/.test(m)), "never more than 2");
  const r = planOf(G, w)[0], s = sh(G, 0);
  forceSeq(G, [[20, 18], [20, 6]]); L.apply(G, "DELVE:3");                            // disadvantage: 18 and 6 → 6
  const st = s.party.steps[0]; assert.strictEqual(st.mode, "dis"); assert.strictEqual(st.die, 6);
  assert.strictEqual(st.total, 6 + L.DLV.MECHANIC);
  assert.deepStrictEqual(s.top, { m: "adv", left: 2 }, "more hands on deck: advantage aboard, through next turn");
  assert.ok(s.f.anchored); assert.strictEqual(G.phase, "ATK", "NAV is skipped (anchored); 2 crew aboard may still fight");
  passTurn(G); passTurn(G);
  assert.strictEqual(G.active, 0); assert.strictEqual(G.st, "delve", "next turn, the party acts first");
  assert.deepStrictEqual(L.legal(G).filter(m => !m.startsWith("O:")), ["WORK:3", "OUT"]);
  assert.strictEqual(s.top.left, 1);
  L.apply(G, "OUT"); while (G.st === "loot") L.apply(G, L.legal(G).find(m => m === "LOOT:SCRAP") || L.legal(G)[0]);
  assert.ok(!s.party, "back aboard"); assert.strictEqual(G.st, "cmd");
  const c = L.legal(G); assert.ok(c.includes("Q:ENG") && c.includes("Q:ATK") && !c.includes("Q:NAV"), "still anchored this turn: ENG or ATK");
  L.apply(G, "Q:ENG"); assert.strictEqual(G.phase, "ENG");
  assert.ok(!L.legal(G).some(m => m.startsWith("DELVE:")), "no new party the turn they climbed out");
  passTurn(G); passTurn(G); assert.strictEqual(s.top, null, "the effect aboard wears off");
});
test("tournament: two below roll with advantage, the ship has disadvantage aboard; the leader's choice", () => {
  const G = tour(); const w = onWreck(G, 0, true); plan(G, "ENG", "NAV", "ATK");
  const r = planOf(G, w)[0], s = sh(G, 0);
  const one = L.partyOdds(G, s, 2, r, 1), two = L.partyOdds(G, s, 2, r, 2);
  assert.ok(two.find > one.find && two.hurt < one.hurt, "two below: better odds");
  forceSeq(G, [[20, 3], [20, 15]]); L.apply(G, "DELVE:2,1");                          // GUNNER leads: advantage 3 and 15 → 15
  const st = s.party.steps[0]; assert.strictEqual(st.lead, "GUNNER"); assert.strictEqual(st.mode, "adv"); assert.strictEqual(st.die, 15);
  assert.ok(st.ok); assert.strictEqual(L.wreckAt(G, w.q, w.r).c, 1);
  assert.strictEqual(s.top.m, "dis", "short-handed aboard: disadvantage");
  assert.strictEqual(G.active, 1, "1 hand aboard (the Lembo needs 2): the rest of the turn is spent");
  passTurn(G); assert.deepStrictEqual(L.legal(G).filter(m => !m.startsWith("O:")), ["WORK:2", "WORK:1", "OUT"], "each turn: who leads?");
});
test("tournament: a sprung hazard hurts the leader; with nobody left the haul drops; the next crew finds it", () => {
  const G = tour(); const w = onWreck(G, 0, true); plan(G, "ENG", "NAV", "ATK");
  forceSeq(G, [[20, 20], [20, 20]]); L.apply(G, "DELVE:3"); const s = sh(G, 0), haul = s.party.haul.slice();
  passTurn(G); passTurn(G);
  forceSeq(G, [[20, 1], [20, 9]]); L.apply(G, "WORK:3");                             // disadvantage keeps the 1: the hazard springs
  assert.ok(!s.party, "nobody left down there"); assert.ok(s.crew[2].hurt > 0, "the leader is hurt");
  assert.ok(!L.delvers(s).includes(2), "hurt crew cannot delve");
  assert.deepStrictEqual(L.wreckAt(G, w.q, w.r).stash, haul, "the haul waits in chamber 2");
  passTurn(G);
  Object.assign(sh(G, 1), { q: w.q, r: w.r }); sh(G, 1).f.moved = 0; plan(G, "ENG", "NAV", "ATK");
  forceSeq(G, [[20, 20], [20, 20]]); L.apply(G, "DELVE:1");
  assert.ok(G.lastDelve.steps[0].stash, "P2 carries off P1's dropped haul");
});
test("tournament: the ship's own rolls take the delve's advantage or disadvantage", () => {
  const G = face(tour()); const s = sh(G, 0); s.top = { m: "dis", left: 2 };
  plan(G, "NAV", "ATK", "ENG"); stableDrift(G, "N");
  assert.ok(/disadvantage: \d+·\d+/.test(G.roll.label), "the drift roll shows both dice: " + G.roll.label);
});
test("tournament: the Toma sails with nobody aboard, slips past hazards (+3 guard), searches with light hands (+2)", () => {
  const G = tour({ c1: "RELIC", crew1: ["ACE", "GUNNER"] }); const w = onWreck(G, 0, true); plan(G, "ENG", "NAV", "ATK");
  const s = sh(G, 0), r = planOf(G, w)[0]; assert.strictEqual(L.crewToAct(s), 0);
  const [sm, gm] = L.delveChecks(G, s, 0, r, []);
  assert.strictEqual(L.sumM(sm), L.DLV.ACE + 2); assert.strictEqual(L.sumM(gm), 3 + (L.CREW_BY.ACE.f === L.HAZARDS[r.hz].fac ? 3 : 0));
  forceSeq(G, [[20, 20], [20, 20]]); L.apply(G, "DELVE:1,2");
  assert.ok(s.party); assert.strictEqual(L.aboard(s), 0); assert.strictEqual(G.phase, "ATK", "both down, and the Toma still fights");
  const wpn = s.upg.wpn || 0; L.install(G, s, "WPN", 1); assert.strictEqual(s.upg.wpn, wpn + 1, "a piece: +1, any hull");
});
test("tournament: a hand whose faction knows the hazard guards +3; delve skill and the Hulk's tools for the search", () => {
  const G = tour({ c1: "HAULER", f1: "HEART", crew1: ["CAPTAIN", "GUNNER", "MEDIC", "BULWARK"] }); const w = onWreck(G); const r = planOf(G, w)[0], s = sh(G, 0);
  assert.strictEqual(r.hdc, r.sdc - 6);
  s.crew.forEach((c, i) => { const [sm, gm] = L.delveChecks(G, s, i, r, []);
    assert.strictEqual(L.sumM(gm), L.CREW_BY[c.key].f === L.HAZARDS[r.hz].fac ? 3 : 0);
    assert.strictEqual(L.sumM(sm), (L.DLV[c.key] || 0) + 2); });
});
test("tournament: the delve is private: only the delving player's log shows what happens below", () => {
  const G = tour(); onWreck(G, 0, true); plan(G, "ENG", "NAV", "ATK");
  forceSeq(G, [[20, 20], [20, 20]]); L.apply(G, "DELVE:1");
  const anchor = G.log.find(l => /anchors over the wreck/.test(l.t)), lead = G.log.find(l => /leads in the/.test(l.t));
  assert.ok(anchor && !anchor.p, "the enemy sees the ship anchor"); assert.strictEqual(lead.p, 1, "the chamber roll is P1's alone");
  assert.ok(G.log.filter(l => /climbs into|Chamber 1 of/.test(l.t)).every(l => l.p === 1));
});
test("tournament: wrecks use the storyboard rooms; hazards vary and the sentinel is rare", () => {
  const G = tour(), rooms = new Set(), hz = {}; let n = 0;
  for (let k = 0; k < 400; k++) for (const r of L.wreckPlan(G, "w" + k, k % 3, false)) { rooms.add(r.kind); hz[r.hz] = (hz[r.hz] || 0) + 1; n++; }
  for (const k of rooms) assert.ok(["BRIDGE", "MALL", "FACTORY", "PYRAMID", "VENTS", "GATES", "FERRY", "ASPHODEL", "VAULT", "CORE"].includes(k), k);
  assert.deepStrictEqual(Object.keys(hz).sort(), ["ACCIDENT", "COLLAPSE", "GIANTS", "SAND", "SENTINEL", "SHADES", "SIRENS", "WIRES"]);
  for (const f of ["HEART", "MACHINE", "WIND"]) assert.ok(Object.values(L.HAZARDS).some(h => h.fac === f));
  assert.ok(hz.SENTINEL / n < 0.2, "sentinel " + (100 * hz.SENTINEL / n).toFixed(0) + "%");
});
test("tournament: seasoned crews fly easier: boost DC −2, drift DC −4", () => {
  const T = tour(), D = drafted(); plan(T, "NAV", "ATK", "ENG"); plan(D, "NAV", "ATK", "ENG");
  const t = L.allNavOptions(sh(T, 0)).find(o => o.speed === 3 && o.side === 0), d = L.allNavOptions(sh(D, 0)).find(o => o.speed === 3 && o.side === 0);
  assert.strictEqual(t.dc, d.dc - 2);
  force(T, 20, v => v >= 19); L.apply(T, `B:${t.speed}:${t.side}`); assert.strictEqual(T.st, "nav_drift"); assert.strictEqual(T.dc, t.dc - 2);
});
test("tournament: no delve after a long move; pieces +1 on every hull; a relic core +1 energy", () => {
  const G = tour({ c1: "HAULER", f1: "HEART", crew1: ["CAPTAIN", "GUNNER", "MEDIC", "BULWARK"] }); onWreck(G);
  plan(G, "ENG", "NAV", "ATK"); sh(G, 0).f.moved = 1;
  assert.ok(!L.legal(G).some(m => m.startsWith("DELVE")), "moved 1: too late to delve (only the Lembo delves on the move)");
  const s = sh(G, 0); L.install(G, s, "WPN", 1); assert.strictEqual(s.upg.wpn, 1, "big hull: one level a piece");
  const e = s.baseEnergy; L.install(G, s, "ENG", 1); assert.strictEqual(s.baseEnergy, e + 1, "an energy core: +1");
});
test("tournament: 3 relics in the hold win the stage; the loser picks the map; relics go to the Bazaar", () => {
  const G = tour(); relicWreck(G); plan(G, "ENG", "NAV", "ATK");
  sh(G, 0).hold = ["RELIC", "RELIC"]; sh(G, 0).parts = 0;
  delveRelic(G); assert.strictEqual(G.loot.item, "RELIC");
  L.apply(G, "LOOT:KEEP");
  assert.strictEqual(G.st, "stage_over"); assert.deepStrictEqual(G.tour.wins, [1, 0]);
  assert.strictEqual(L.actor(G), 1, "the loser (P2) picks the next map");
  assert.ok(!G.tour.great, "stage 2 is a heat: no Great Run yet");
  assert.ok(!L.isLegal(G, "MAP:LABYRINTH"), "the weather comes with the map");
  sh(G, 1).hp = 3; L.apply(G, "MAP:LABYRINTH:STORM");
  assert.strictEqual(G.cfg.storm, true, "the loser called a storm"); assert.strictEqual(sh(G, 1).hp, sh(G, 1).maxHp, "the loser starts at full hull");
  assert.strictEqual(G.tour.stage, 2); assert.strictEqual(G.cfg.map, "LABYRINTH"); assert.strictEqual(G.st, "cmd");
  assert.strictEqual(L.relicsHeld(sh(G, 0)), 0); assert.ok(sh(G, 0).parts >= 5, "3 relics bought for parts");
  assert.strictEqual(G.active, 1, "the loser flies first");
});
test("tournament: two stage wins in a row take it; a win after a loss is only match point", () => {
  const G = tour();
  const relicWin = pid => { const s = sh(G, pid - 1); G.active = pid - 1; G.st = "cmd"; G.queue = []; relicWreck(G, pid - 1); s.f.moved = 0; s.f.anchored = false; s.party = null; s.hold = ["RELIC", "RELIC"]; plan(G, "ENG", "NAV", "ATK"); delveRelic(G); L.apply(G, "LOOT:KEEP"); };
  relicWin(1); assert.strictEqual(G.st, "stage_over"); L.apply(G, "MAP:WASTE:CALM");
  relicWin(2); assert.strictEqual(G.st, "stage_over"); assert.deepStrictEqual(G.tour.streak, { pid: 2, n: 1 }); assert.ok(G.tour.great); L.apply(G, "MAP:WASTE:CALM");
  relicWin(2); assert.strictEqual(G.st, "over"); assert.strictEqual(G.winner, 2); assert.strictEqual(G.tour.history.length, 3);
});
test("tournament: sinking ends the stage; the sunk ship loses 2 pieces and returns at half hull", () => {
  const G = face(tour({ c1: "DREAD", f1: "MACHINE", crew1: ["IRONCAPT", "HARPOON", "QM"] }));
  const t = sh(G, 1); L.install(G, t, "BST", 1); L.install(G, t, "DFT", 1); L.install(G, t, "HULL", 1);
  t.hp = 1; plan(G, "ATK", "NAV", "ENG"); L.apply(G, "TGT");
  force(G, 20, v => v >= 19); L.apply(G, "FIRE"); L.apply(G, "DMG");
  assert.strictEqual(G.st, "stage_over"); assert.deepStrictEqual(G.tour.wins, [1, 0]);
  L.apply(G, "MAP:WASTE:CALM");
  assert.strictEqual(t.installed.length, 1, "lost 2 of 3 pieces"); assert.strictEqual(t.hp, t.maxHp, "the loser starts at full hull");
});
test("tournament: a locked-on hit steals a relic (the Trem takes two)", () => {
  const G = face(tour({ c1: "DREAD", f1: "MACHINE", crew1: ["IRONCAPT", "HARPOON", "QM"] }));
  sh(G, 1).hold = ["RELIC", "RELIC"]; sh(G, 1).hp = 40; sh(G, 1).maxHp = 40;
  plan(G, "NAV", "ATK", "ENG"); stableDrift(G, "N"); L.apply(G, "END");
  L.apply(G, "TGT"); L.apply(G, "LOCK"); assert.ok(L.legal(G).includes("AIM:STEAL"));
  L.apply(G, "AIM:STEAL"); force(G, 20, v => v >= 19); L.apply(G, "FIRE"); L.apply(G, "DMG");
  assert.strictEqual(L.relicsHeld(sh(G, 0)), 2); assert.strictEqual(L.relicsHeld(sh(G, 1)), 0);
});
test("tournament: the computer plays whole tournaments to a result", () => {
  for (const seed of [3, 11, 29]) {
    const G = L.newGame(seed); L.apply(G, "SET:CANYON:TOUR"); let n = 0;
    while (G.st !== "over" && n++ < 30000) L.apply(G, L.aiMove(G));
    assert.strictEqual(G.st, "over"); assert.ok(G.tour.history.length >= 2 && G.tour.history.length <= 5);
  }
});

test("tournament: faction points — +1 a turn and per faction success, bank 3, abilities cost points", () => {
  const G = face(tour({ c1: "SKIFF", f1: "WIND", crew1: ["WINDCAPT", "ACE", "GUNNER"] }));
  const s = sh(G, 0); assert.strictEqual(s.pts, 1, "+1 at the start of the turn");
  plan(G, "NAV", "ATK", "ENG");
  const i = s.crew.findIndex(c => c.key === "ACE"); L.apply(G, "O:" + (i + 1));      // Afterburn: 1 point
  assert.strictEqual(s.pts, 0); assert.ok(s.crew[i].rest > 0, "cooldown");
  L.apply(G, "B:1:0"); assert.strictEqual(s.pts, 1, "Yol: +1 for a successful boost");
  assert.ok(!L.legal(G).some(m => m === "O:1"), "Song of the Wind needs 3 points");
});
test("tournament: crew passives and faction perks are off", () => {
  const G = tour({ c1: "SKIFF", f1: "HEART", crew1: ["CAPTAIN", "GUNNER", "MEDIC"] });
  const s = sh(G, 0); s.f.drift = true;
  assert.strictEqual(L.CLASSES.SKIFF.hull, s.maxHp, "no kindred hull");
});
test("tournament: Evasive stops lock-on, Hold the Line stops theft, a booby trap blows up the enemy's delve", () => {
  const G = face(tour({ c1: "DREAD", f1: "MACHINE", crew1: ["IRONCAPT", "HARPOON", "QM"] }));
  const t = sh(G, 1); t.evasive = true; t.hold = ["RELIC"];
  plan(G, "NAV", "ATK", "ENG"); stableDrift(G, "N"); L.apply(G, "END"); L.apply(G, "TGT");
  assert.ok(!L.legal(G).includes("LOCK"), "evasive: no lock-on");
  t.evasive = false; t.holdLine = true; L.apply(G, "LOCK");
  assert.ok(!L.legal(G).includes("AIM:STEAL"), "holding the line: no theft");
  // the trap
  const G2 = tour({ c1: "DREAD", f1: "MACHINE", crew1: ["IRONCAPT", "HARPOON", "QM"] }); const w = onWreck(G2, 0); onWreck(G2, 1);
  sh(G2, 0).pts = 3; plan(G2, "ENG", "NAV", "ATK"); const q = sh(G2, 0).crew.findIndex(c => c.key === "QM"); L.apply(G2, "O:" + (q + 1));
  assert.strictEqual(G2.traps[w.k], 1);
  L.apply(G2, "END"); L.apply(G2, "END"); L.apply(G2, "END");                       // P1's turn ends
  const hp = sh(G2, 1).hp; plan(G2, "ENG", "NAV", "ATK"); L.apply(G2, "DELVE:1");
  assert.strictEqual(sh(G2, 1).hp, hp - 3); assert.strictEqual(G2.active, 0, "the delve still took the turn");
});

// THE HEIST: opening the vault wakes the wreck; the party must climb out before the sand clock runs out
const toMyDelve = (G, pid = 0) => { for (let n = 0; n < 60 && !(G.st === "delve" && G.active === pid); n++) passTurn(G); };
test("heist: the vault wakes the wreck — climb, not search; a stuck climb and a natural 1 bury the relic", () => {
  const G = tour(); relicWreck(G); plan(G, "ENG", "NAV", "ATK");
  forceSeq(G, [[20, 20], [20, 20]]); L.apply(G, "DELVE:2,1");                       // PARRI leads, two below: advantage
  const s = sh(G, 0), d = s.party;
  assert.deepStrictEqual([d.esc.left, d.esc.clock], [1, 2], "1 chamber to climb, 2 turns of sand");
  assert.strictEqual(G.st, "delve", "the first climb comes at once");
  const ls = L.legal(G); assert.ok(ls.includes("CLIMB:2") && ls.includes("DROP:1"), "climb or drop the relic");
  assert.ok(!ls.includes("OUT") && !ls.some(m => m.startsWith("WORK")), "no stroll out, no more searching");
  assert.strictEqual(L.sumM(L.climbMods(G, s, 0, d)), 0, "IKKAR: Yol quick feet +3, the relic heavy −3");
  assert.strictEqual(L.sumM(L.climbMods(G, s, 1, d)), -3, "PARRI carries the heavy relic");
  forceSeq(G, [[20, 3], [20, 4]]); L.apply(G, "CLIMB:2");
  assert.deepStrictEqual([d.esc.left, d.esc.clock], [1, 1], "stuck: a turn of sand gone");
  toMyDelve(G); assert.strictEqual(s.party, d);
  forceSeq(G, [[20, 1], [20, 1]]); L.apply(G, "CLIMB:2");
  const r = G.lastDelve; assert.strictEqual(r.end, "buried"); assert.strictEqual(r.lost, "RELIC", "the sand takes the relic");
  assert.ok(s.crew[1].hurt > 0, "the leader is dragged out hurt"); assert.strictEqual(s.party, null); assert.strictEqual(L.relicsHeld(s), 0);
});
test("heist: out in time with the relic; a mad dash; dropping the relic to climb light", () => {
  const G = tour(); relicWreck(G); plan(G, "ENG", "NAV", "ATK");
  forceSeq(G, [[20, 20], [20, 20]]); L.apply(G, "DELVE:1,2");
  forceSeq(G, [[20, 20], [20, 20]]); L.apply(G, "CLIMB:1");
  assert.strictEqual(G.lastDelve.end, "escaped"); assert.ok(G.lastDelve.steps.at(-1).dash, "a natural 20: all the way out");
  assert.strictEqual(G.st, "loot"); assert.strictEqual(G.loot.item, "RELIC");
  const G2 = tour(); relicWreck(G2); plan(G2, "ENG", "NAV", "ATK");
  forceSeq(G2, [[20, 20], [20, 20]]); L.apply(G2, "DELVE:1,2");
  const d = sh(G2, 0).party, o = L.climbOdds(G2, sh(G2, 0), 0), lo = L.climbOdds(G2, sh(G2, 0), 0, true);
  assert.ok(lo.out > o.out, "light is faster");
  forceSeq(G2, [[20, 11], [20, 11]]); L.apply(G2, "DROP:1");
  assert.strictEqual(G2.lastDelve.end, "escaped"); assert.ok(!G2.lastDelve.haul.includes("RELIC") && d.esc.dropped, "the relic is left to the sand");
});
test("rare pieces: the vault's other find is rare, a clean search makes a piece rare; rare = two pieces, 3 parts as scrap", () => {
  const G = tour(); const w = onWreck(G, 0, false, w => planOf(G, w)[w.rooms - 1].find !== "RELIC");
  assert.ok(L.isRare(planOf(G, w)[w.rooms - 1].find), "a vault without a relic holds a rare piece");
  const G2 = tour(); onWreck(G2, 0, false, w => ["BST", "DFT", "WPN", "HULL", "ENG"].includes(planOf(G2, w)[0].find)); plan(G2, "ENG", "NAV", "ATK");
  forceSeq(G2, [[20, 20], [20, 20]]); L.apply(G2, "DELVE:1,2");
  assert.ok(sh(G2, 0).party.haul.some(L.isRare), "a clean search (5 over): old-world make");
  const s = sh(G, 0); s.cls = "DREAD"; G.st = "loot"; G.loot = { item: "WPN+", rest: [] }; const w0 = s.upg.wpn;
  L.apply(G, "LOOT:INSTALL"); assert.strictEqual(s.upg.wpn, w0 + 2, "a rare piece: +2, any hull");
  G.st = "loot"; G.loot = { item: "BST+", rest: [] }; s.parts = 0; L.apply(G, "LOOT:SCRAP"); assert.strictEqual(s.parts, 3);
  assert.deepStrictEqual(["PART", "WPN", "WPN+", "RELIC"].map(L.rarity), ["common", "piece", "rare", "relic"]);
});
test("pieces: hull +1 (rare +2); a natural 20 on a piece is a VERY RARE masterwork, +3 or 4 parts; relics are rarer", () => {
  const G = tour(); const s = sh(G, 0); s.cls = "DREAD"; const h = s.maxHp;
  G.st = "loot"; G.loot = { item: "HULL", rest: [] }; L.apply(G, "LOOT:INSTALL"); assert.strictEqual(s.maxHp, h + 1, "hull piece +1");
  G.st = "loot"; G.loot = { item: "HULL+", rest: [] }; L.apply(G, "LOOT:INSTALL"); assert.strictEqual(s.maxHp, h + 3, "rare hull +2");
  const w0 = s.upg.wpn; G.st = "loot"; G.loot = { item: "WPN++", rest: [] }; L.apply(G, "LOOT:INSTALL"); assert.strictEqual(s.upg.wpn, w0 + 3, "very rare +3");
  G.st = "loot"; G.loot = { item: "DFT++", rest: [] }; s.parts = 0; L.apply(G, "LOOT:SCRAP"); assert.strictEqual(s.parts, 4);
  assert.deepStrictEqual(["WPN++", "WPN+"].map(L.rarity), ["vrare", "rare"]);
  const G2 = tour(); onWreck(G2, 0, false, w => ["BST", "DFT", "WPN", "HULL"].includes(planOf(G2, w)[0].find)); plan(G2, "ENG", "NAV", "ATK");
  forceSeq(G2, [[20, 20], [20, 20]]); L.apply(G2, "DELVE:1,2");
  assert.ok(sh(G2, 0).party.haul.some(x => L.tier(x) === 3), "a natural 20 on a piece: a masterwork");
  assert.ok(L.TOUR.VAULT[0] < 55 && L.TOUR.STRAY[2] < 20, "relics are rarer");
});
test("the Trem hunts in the Olympic race: always engages, never sets a wreck as its goal", () => {
  const G = tour(); const s = sh(G, 0); s.cls = "DREAD";
  assert.ok(L.hunter(G, s)); G.active = 0; assert.strictEqual(L.aiPlan(G).engage, true);
  s.cls = "SKIFF"; assert.ok(!L.hunter(G, s));
});
test("the race: big hulls fly heavier (+2 DC), the Toma is fast (speed 4)", () => {
  const G = tour(); const s = sh(G, 0); const dc = c => { s.cls = c; const o = L.navOption(s, 2, 0); return o && o.dc; };
  assert.strictEqual(dc("DREAD") - dc("SKIFF"), 2); assert.strictEqual(dc("HAULER") - dc("SKIFF"), 2);
  s.cls = "RELIC"; assert.strictEqual(L.maxSpeed(s), 4);
});
test("small hulls get more from a relic core: +2 energy (+3 legendary), room for 2 more", () => {
  const G = tour(); const s = sh(G, 0);
  s.cls = "SKIFF"; assert.strictEqual(L.coreGain(s, false), 2); assert.strictEqual(L.coreGain(s, true), 3);
  s.cls = "HAULER"; assert.strictEqual(L.coreGain(s, false), 1);
  assert.strictEqual(L.engCeil({ cls: "RELIC" }, false) - L.engCeil({ cls: "DREAD" }, false), 2 + L.CLASSES.RELIC.energy - L.CLASSES.DREAD.energy);
});
test("loot by size: small hulls +1 from every piece and higher ceilings, the Hulk a low ceiling; weapons pieces add damage", () => {
  const G = tour(); const s = sh(G, 0); s.cls = "SKIFF"; const w0 = s.upg.wpn;
  G.st = "loot"; G.loot = { item: "WPN", rest: [] }; L.apply(G, "LOOT:INSTALL"); assert.strictEqual(s.upg.wpn, w0 + 2, "small hull: a piece +2");
  assert.ok(L.statCeil({ cls: "SKIFF" }, false) > L.statCeil({ cls: "DREAD" }, false) && L.statCeil({ cls: "HAULER" }, false) < L.statCeil({ cls: "DREAD" }, false));
  assert.strictEqual(L.TOUR.WPN_DMG, 1);
});
test("the race: no champion before stage 3 (the first stages are heats)", () => {
  const G = tour(); G.tour.streak = { pid: 1, n: 1 }; G.tour.wins = [1, 0]; G.tour.stage = 2;
  L.stageEnd(G, 1, "sink"); assert.strictEqual(G.st, "stage_over", "two in a row at stage 2: still racing");
  const G2 = tour(); G2.tour.streak = { pid: 1, n: 1 }; G2.tour.wins = [1, 1]; G2.tour.stage = 3;
  L.stageEnd(G2, 1, "sink"); assert.strictEqual(G2.st, "over"); assert.strictEqual(G2.winner, 1);
});
test("relic-core energy flows freely: a +2 core lets weapons go 0 -> 3 in one ENG phase", () => {
  const G = tour(); const s = sh(G, 0); s.cls = "SKIFF"; s.baseEnergy = L.CLASSES.SKIFF.energy;
  G.st = "loot"; G.loot = { item: "RELIC", rest: [] }; L.apply(G, "LOOT:ENG");
  assert.strictEqual(s.core, 2); assert.strictEqual(L.ramp(s), 3);
  const t = sh(G, 1); assert.strictEqual(L.ramp(t), 1, "no core: one step a phase");
});
test("Toma tech: short-handed a turn less; its lift saves a chamber of the vault climb", () => {
  const G = tour(); const s = sh(G, 0); s.cls = "RELIC"; L.setTop(s, 2); assert.deepStrictEqual(s.top, { m: "dis", left: 1 }, "the Toma: short-handed one turn");
  s.cls = "DREAD"; L.setTop(s, 2); assert.strictEqual(s.top.left, 2);
  const G2 = tour(); const t = sh(G2, 0); t.cls = "RELIC"; onWreck(G2, 0, false, () => true); plan(G2, "ENG", "NAV", "ATK");
  L.apply(G2, "DELVE:1"); const st = t.party.steps[0]; assert.strictEqual(st.mode, "adv", "a lone Toma delver rolls with advantage"); L.setTop(s, 1); assert.deepStrictEqual(s.top, { m: "adv", left: 2 });
});
test("the race: any ship can ram (1 + hexes up to 3 + bow), grabbing a relic; THESSA +3 and 2 relics", () => {
  const G = tour(); const s = sh(G, 0), o = sh(G, 1); s.cls = "DREAD"; s.f.moved = 3;
  assert.strictEqual(L.ramDmg(s, 3), 1 + 3 + 1); s.ram = true; assert.strictEqual(L.ramDmg(s, 3), 8); s.ram = false;
  s.cls = "SKIFF"; assert.strictEqual(L.ramDmg(s, 5), 4, "speed counts up to 3");
  assert.ok(L.ABOVE.GUNNER[0] === 3 && L.ABOVE.FORGE[0] === 0, "crew ratings above ground");
});
test("relics are energy cores: keep, install for +1 energy (+2 legendary) or scrap; no energy pieces", () => {
  const G = tour(); const s = sh(G, 0); s.cls = "DREAD"; s.baseEnergy = L.CLASSES.DREAD.energy; G.st = "loot"; G.loot = { item: "RELIC", rest: [] };
  assert.deepStrictEqual(L.legal(G).filter(m => m.startsWith("LOOT:")).sort(), ["LOOT:ENG", "LOOT:KEEP", "LOOT:SCRAP"]);
  const e = s.baseEnergy; L.apply(G, "LOOT:ENG"); assert.strictEqual(s.baseEnergy, e + 1);
  G.st = "loot"; G.loot = { item: "RELIC", rest: [] }; G.tour.great = true; L.apply(G, "LOOT:ENG"); assert.strictEqual(s.baseEnergy, e + 3, "legendary core +2");
  assert.ok(!L.PIECES.includes("ENG"), "pieces only buff boost, drift, weapons or hull");
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
