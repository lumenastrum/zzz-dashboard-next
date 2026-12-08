// One-off: build Sunbringer's and Robin's seeds for andres-zzz (2026-12-08).
//   npm run import -- --file=<wrapped showcase> --json=<decoded.json>      (decode the Enka pull)
//   node scripts/fixtures/build-seed-2026-12-08.mjs <decoded.json>
//     → scripts/fixtures/sunbringer-2026-12-08.json + robin-2026-12-08.json  (feed to patch-agent --create)
//
// Discs + W-Engines come from A.'s Enka showcase (scripts/fixtures/showcase-1001327696-1208b.json),
// the ten character-screen stats from his in-game screenshots the same morning. `base` is back-solved
// with the derive-bases math, plus the inverse of any agentOverrides.sheetConvert (Sunbringer's
// CRIT DMG → CRIT Rate), so computeSheet reproduces his screen.
import fs from "node:fs";
import { discAccum, setSheetAccum, weaponAdvanceAccum, resolveWengine, computeSheet, sheetConversions } from "../../src/lib/grading/grading.js";

const cfg = JSON.parse(fs.readFileSync(new URL("../../src/lib/grading/grading-config.json", import.meta.url)));
const decoded = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const num = (v) => parseFloat(String(v).replace(/[^0-9.\-]/g, "")) || 0;

// Rows in the order the game lists them (left column then right, top to bottom).
const SCREENS = {
  Sunbringer: {
    file: "sunbringer-2026-12-08.json",
    rank: "S",
    relevant: ["DEF", "CRIT Rate", "CRIT DMG"], // the three lit gold on his screen
    wengine: { name: "Dragonfire Mirage", rank: "S", refine: "R1" },
    // Armorer sheet: no ATK row, Laceration DMG in its place, Sharpness instead of Energy.
    screen: {
      "HP": "9,521", "Laceration DMG": "150%", "DEF": "2,364", "Impact": "93", "CRIT Rate": "131.1%", "CRIT DMG": "83.6%",
      "Anomaly Mastery": "78", "Anomaly Proficiency": "95", "PEN Ratio": "0%", "Automatic Sharpness Accumulation": "1.5",
    },
  },
  Robin: {
    file: "robin-2026-12-08.json",
    rank: "S",
    relevant: ["HP"],
    wengine: { name: "Original Transmorpher", rank: "A", refine: "R5" }, // Enka: id 13007, UpgradeLevel 5, Lv59
    screen: {
      "HP": "26,897", "ATK": "1,812", "DEF": "1,013", "Impact": "90", "CRIT Rate": "24.2%", "CRIT DMG": "112.4%",
      "Anomaly Mastery": "96", "Anomaly Proficiency": "95", "PEN Ratio": "0%", "Energy Regen": "1.2",
    },
  },
};

for (const src of decoded) {
  const spec = SCREENS[src.name];
  if (!spec) continue;
  const agent = {
    rank: spec.rank,
    level: 60,
    faction: src.faction,
    section: src.section,
    attribute: src.attribute,
    mindscape: src.mindscape,
    wengine: spec.wengine,
    relevant: spec.relevant,
    mainStats: Object.entries(spec.screen).map(([stat, value]) => ({ stat, value })),
    discs: src.discs,
  };

  const s = Object.fromEntries(agent.mainStats.map((r) => [r.stat, num(r.value)]));
  // undo the kit conversions first: what's left is the plain base + disc + set sheet
  const plain = { ...s };
  for (const c of sheetConversions({ name: src.name }, cfg)) plain[c.to] -= c.ratio * s[c.from];

  const d = discAccum(agent.discs.pieces, cfg);
  const ss = setSheetAccum(agent.discs.pieces, cfg);
  const wa = weaponAdvanceAccum(resolveWengine(agent.wengine, cfg));
  const solve = {
    "ATK": () => (plain["ATK"] - d.flatAtk - ss.flatAtk) / (1 + (d.atkPct + ss.atkPct + wa.atkPct) / 100),
    "HP": () => (plain["HP"] - d.flatHp - ss.flatHp) / (1 + (d.hpPct + ss.hpPct + wa.hpPct) / 100),
    "DEF": () => (plain["DEF"] - d.flatDef - ss.flatDef) / (1 + (d.defPct + ss.defPct + wa.defPct) / 100),
    "CRIT Rate": () => plain["CRIT Rate"] - d.crPct - ss.crPct,
    "CRIT DMG": () => plain["CRIT DMG"] - d.cdPct - ss.cdPct,
    "Anomaly Proficiency": () => plain["Anomaly Proficiency"] - d.apFlat - ss.apFlat,
    "Anomaly Mastery": () => plain["Anomaly Mastery"] / (1 + (d.amPct + ss.amPct + wa.amPct) / 100),
    "Impact": () => plain["Impact"] / (1 + (d.impactPct + ss.impactPct + wa.impactPct) / 100),
    "Energy Regen": () => plain["Energy Regen"] / (1 + (d.erPct + ss.erPct + wa.erPct) / 100),
    "PEN Ratio": () => plain["PEN Ratio"] - d.penRatio - ss.penRatio,
  };
  agent.base = {};
  for (const [k, f] of Object.entries(solve)) if (s[k] != null) agent.base[k] = +f().toFixed(3); // only stats his screen lists

  const fwd = computeSheet({ ...agent, name: src.name }, cfg); // name keys the agentOverrides lookup; the fixture itself carries none
  let worst = 0;
  console.log(`\n● ${src.name}  ${agent.mindscape}  ${agent.wengine.name} ${agent.wengine.rank}·${agent.wengine.refine}`);
  for (const k of Object.keys(agent.base)) {
    const err = Math.abs(fwd[k] - s[k]);
    console.log(`  ${k.padEnd(20)} screen ${String(s[k]).padStart(8)}  sheet ${String(fwd[k]).padStart(8)}  base ${agent.base[k]}`);
    if (!(err <= worst)) worst = err;
  }
  console.log(`  worst error: ${+worst.toFixed(3)}`);
  console.log(`  sets: ${Object.entries(agent.discs.pieces.reduce((a, p) => ((a[p.set] = (a[p.set] || 0) + 1), a), {})).map(([n, c]) => `${n}×${c}`).join(", ")}`);
  console.log(`  engine pools: ${JSON.stringify(wa)}`);

  const out = new URL(`./${spec.file}`, import.meta.url);
  fs.writeFileSync(out, JSON.stringify(agent, null, 1) + "\n");
  console.log(`  wrote scripts/fixtures/${spec.file}`);
}
