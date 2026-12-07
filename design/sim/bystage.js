// Stage win rate of each hull by stage number (does a ship get stronger as the tournament goes on?)
//   node design/sim/bystage.js ["key=value,..."]   — plays every stage up to 6, ignoring the end rule
process.env.SIM = process.argv[2] || "";
const S = require("./tournament.js");
S.CFG.maxStages = 6; S.CFG.hardEnd = 0;
const crew = { MIRDUN: ["AYAS", "FILOK", "TERSY", "PEYO"], VESTI: ["EKTO", "PARRI", "NYAS", "KASSA"], YOL: ["KALI", "TIFS", "IKKAR", "LIJA"] };
const C = { LEMBO: 3, HULK: 4, TREM: 3, TOMA: 2 }, H = Object.keys(C), W = {}, N = {};
const st = () => ({ how: { sink: 0, relic: 0, draw: 0 }, finaleHow: { sink: 0, relic: 0, draw: 0 }, ab: {}, loot: { relic: 0, piece: 0, scrap: 0 }, shots: 0, hits: 0, locks: 0, steals: 0, rams: 0, digs: 0, traps: 0, broken: 0, installed: 0, scrapped: 0, relicInstalled: 0, legendary: 0, lostPieces: 0 });
S.CFG.neverEnd = true;
for (const a of H) for (const b of H) if (a !== b) for (let i = 0; i < (+process.env.REPS || 300); i++) {
  const r = S.tournament([a, "YOL", crew.YOL.slice(0, C[a])], [b, "YOL", crew.YOL.slice(0, C[b])], st());
  r.stages.forEach((s, k) => { for (const [j, h] of [[0, a], [1, b]]) { const key = h + k; N[key] = (N[key] || 0) + 1; if (s.w === j) W[key] = (W[key] || 0) + 1; } });
}
for (const h of H) console.log(h.padEnd(6), [0, 1, 2, 3, 4, 5].map(k => `st${k + 1} ${Math.round(100 * (W[h + k] || 0) / (N[h + k] || 1))}%`).join("  "));
