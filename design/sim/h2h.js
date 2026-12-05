// Head to head by stage: every pair of hulls (both Yol crews), stage win rate of the first-named ship.
//   node design/sim/h2h.js ["key=value,..."]
process.env.SIM = process.argv[2] || "";
const S = require("./tournament.js"); S.CFG.maxStages = 6; S.CFG.hardEnd = 0; S.CFG.neverEnd = true;
const crew = ["KALI", "TIFS", "IKKAR", "LIJA"], C = { LEMBO: 3, HULK: 4, TREM: 3, TOMA: 2 };
const st = () => ({ how: { sink: 0, relic: 0, draw: 0 }, finaleHow: { sink: 0, relic: 0, draw: 0 }, ab: {}, loot: { relic: 0, piece: 0, scrap: 0 }, shots: 0, hits: 0, locks: 0, steals: 0, rams: 0, digs: 0, traps: 0, broken: 0, installed: 0, scrapped: 0, relicInstalled: 0, legendary: 0, lostPieces: 0 });
const PAIRS = [["LEMBO", "TOMA"], ["LEMBO", "TREM"], ["LEMBO", "HULK"], ["TOMA", "TREM"], ["TOMA", "HULK"], ["HULK", "TREM"]];
for (const [a, b] of PAIRS) {
  const W = [0, 0, 0, 0, 0, 0], L = [0, 0, 0, 0, 0, 0], R = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < (+process.env.REPS || 400); i++) {
    const sw = i % 2, sp = [[a, "YOL", crew.slice(0, C[a])], [b, "YOL", crew.slice(0, C[b])]], r = S.tournament(sw ? sp[1] : sp[0], sw ? sp[0] : sp[1], st());
    r.stages.forEach((s, k) => { const me = sw ? 1 : 0; if (s.w === me) { W[k]++; if (s.how === "relic") R[k]++; } else if (s.w >= 0) L[k]++; });
  }
  console.log(`${a.padEnd(5)} vs ${b.padEnd(5)}: ` + W.map((w, k) => `st${k + 1} ${Math.round(100 * w / (w + L[k] || 1))}% (relic ${Math.round(100 * R[k] / (w || 1))}%)`).join("  "));
}
