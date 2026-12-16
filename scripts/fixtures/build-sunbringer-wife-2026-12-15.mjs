// One-off: build Cosmea's Sunbringer seed for wife-zzz (2026-12-15, the day she came home).
//   npm run import -- --file=<wrapped Enka pull of her showcase> --json=<decoded.json>   (dry run, decode only)
//   node scripts/fixtures/build-sunbringer-wife-2026-12-15.mjs <decoded.json>
//     → scripts/fixtures/sunbringer-wife-2026-12-15.json   (feed to patch-agent --create --profile wife-zzz)
//
// Her own six discs + Dragonfire Mirage S·R1 come from her Enka showcase, the ten character-screen
// stats from A.'s photo of her Base Stats screen the same evening (Lv60, M0). `base` is back-solved
// the same way as A.'s on 12/08 (derive-bases math + the inverse of sheetConvert), then compared
// against A.'s own base: same agent, same level, same core, same signature ⇒ the two must agree
// (mindscape never feeds base). That agreement is the proof her discs decoded right.
import fs from "node:fs";
import { discAccum, setSheetAccum, weaponAdvanceAccum, resolveWengine, computeSheet, sheetConversions } from "../../src/lib/grading/grading.js";

const cfg = JSON.parse(fs.readFileSync(new URL("../../src/lib/grading/grading-config.json", import.meta.url)));
const decoded = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const mine = JSON.parse(fs.readFileSync(new URL("./sunbringer-2026-12-08.json", import.meta.url)));
const num = (v) => parseFloat(String(v).replace(/[^0-9.\-]/g, "")) || 0;

const NAME = "Sunbringer";
const src = decoded.find((a) => a.name === NAME);
if (!src) throw new Error(`${NAME} is not in ${process.argv[2]}`);

// Rows in the order the game lists them (left column then right, top to bottom).
const screen = {
  "HP": "9,245", "Laceration DMG": "150%", "DEF": "2,520", "Impact": "93", "CRIT Rate": "130.6%", "CRIT DMG": "102.8%",
  "Anomaly Mastery": "78", "Anomaly Proficiency": "122", "PEN Ratio": "0%", "Automatic Sharpness Accumulation": "1.5",
};

const agent = {
  rank: "S",
  level: 60,
  faction: src.faction,
  section: src.section,
  attribute: src.attribute,
  mindscape: "M0",
  wengine: { name: "Dragonfire Mirage", rank: "S", refine: "R1" }, // Enka: id 14160, UpgradeLevel 1, Lv60
  relevant: ["DEF", "CRIT Rate", "CRIT DMG"], // the three lit gold on her screen
  mainStats: Object.entries(screen).map(([stat, value]) => ({ stat, value })),
  discs: src.discs,
};

const s = Object.fromEntries(agent.mainStats.map((r) => [r.stat, num(r.value)]));
const plain = { ...s };
for (const c of sheetConversions({ name: NAME }, cfg)) plain[c.to] -= c.ratio * s[c.from];

const d = discAccum(agent.discs.pieces, cfg);
const ss = setSheetAccum(agent.discs.pieces, cfg);
const wa = weaponAdvanceAccum(resolveWengine(agent.wengine, cfg));
const solve = {
  "HP": () => (plain["HP"] - d.flatHp - ss.flatHp) / (1 + (d.hpPct + ss.hpPct + wa.hpPct) / 100),
  "DEF": () => (plain["DEF"] - d.flatDef - ss.flatDef) / (1 + (d.defPct + ss.defPct + wa.defPct) / 100),
  "CRIT Rate": () => plain["CRIT Rate"] - d.crPct - ss.crPct,
  "CRIT DMG": () => plain["CRIT DMG"] - d.cdPct - ss.cdPct,
  "Anomaly Proficiency": () => plain["Anomaly Proficiency"] - d.apFlat - ss.apFlat,
  "Anomaly Mastery": () => plain["Anomaly Mastery"] / (1 + (d.amPct + ss.amPct + wa.amPct) / 100),
  "Impact": () => plain["Impact"] / (1 + (d.impactPct + ss.impactPct + wa.impactPct) / 100),
  "PEN Ratio": () => plain["PEN Ratio"] - d.penRatio - ss.penRatio,
};
const solved = {};
for (const [k, f] of Object.entries(solve)) if (s[k] != null) solved[k] = +f().toFixed(3);

console.log(`\n● ${NAME}  ${agent.mindscape}  ${agent.wengine.name} ${agent.wengine.rank}·${agent.wengine.refine}`);
console.log(`  sets: ${Object.entries(agent.discs.pieces.reduce((a, p) => ((a[p.set] = (a[p.set] || 0) + 1), a), {})).map(([n, c]) => `${n}×${c}`).join(", ")}`);
console.log(`\n  back-solved from HER screen vs A.'s base (12/08):`);
for (const k of Object.keys(solved)) console.log(`  ${k.padEnd(20)} hers ${String(solved[k]).padStart(9)}  A. ${String(mine.base[k]).padStart(9)}  Δ ${(solved[k] - mine.base[k]).toFixed(3)}`);

// Which base ships: pass --base=mine to ship A.'s (the invariant), default = her own back-solve.
agent.base = process.argv.includes("--base=mine") ? { ...mine.base } : solved;
const fwd = computeSheet({ ...agent, name: NAME }, cfg);
let worst = 0;
console.log(`\n  forward check on the base that ships (${process.argv.includes("--base=mine") ? "A.'s" : "hers"}):`);
for (const k of Object.keys(agent.base)) {
  const err = Math.abs(fwd[k] - s[k]);
  console.log(`  ${k.padEnd(20)} screen ${String(s[k]).padStart(8)}  sheet ${String(fwd[k]).padStart(8)}`);
  if (!(err <= worst)) worst = err;
}
console.log(`  worst error: ${+worst.toFixed(3)}`);

const out = new URL("./sunbringer-wife-2026-12-15.json", import.meta.url);
fs.writeFileSync(out, JSON.stringify(agent, null, 1) + "\n");
console.log(`  wrote scripts/fixtures/sunbringer-wife-2026-12-15.json`);
