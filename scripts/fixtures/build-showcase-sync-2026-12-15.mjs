// One-off: sync Cosmea's showcase into wife-zzz for the agents whose blob build had gone stale (2026-12-15).
//   npm run import -- --file=<wrapped Enka pull of her showcase> --json=<decoded.json>   (dry run, decode only)
//   node scripts/fixtures/build-showcase-sync-2026-12-15.mjs <decoded.json>
//     → scripts/fixtures/showcase-sync-2026-12-15-<slug>.json   (one patch-agent file per agent)
//
// Her showcase that night: Sunbringer (new, own builder), Alice + Miyabi (already matched the blob disc
// for disc, nothing to do) and these three:
//   Ju Fufu   four discs rebuilt onto Bloodwing Nocturne 4pc; engine still Precious Fossilized Core A·R5
//   Phoenix   slot 5 had one substat mislabelled (HP% for DEF); Electro-Lip Gloss is R5 now, not R3
//   Severian  four discs changed, and he has his signature now (Incarcerating Grip S·R1, was a placeholder)
//
// All three carried a `base` that was never hers: A.'s clone with A.'s signature ATK folded in (Ju Fufu,
// Phoenix) or a back-solve against placeholder gear (Severian). There is no fresh character screen for any
// of them, so `base` here is built from the game's own tables instead: Enka's public store
// (EnkaNetwork/API-docs store/zzz avatars.json + weapons.json), character at Lv60 / promotion 6 / core F
// plus the W-Engine at Lv60. Checked first on six agents whose base was solved from a real screen
// (Miyabi, Vivian, Yanagi, Remielle Dan, Seed, Dialyn): every one of the ten stats landed within about 1.
//
//   character stat = floor(Base + 59 × Growth / 10000 + Promotion[6] + Core[F])
//   engine main    = floor(main × 14.87)        (48 → 713, 40 → 594: the Lv60 five-star figure)
//   engine second  = second × 2.5               (additive ones join base; % of ATK/HP/DEF/Impact/AM/ER
//                                                stays out, computeSheet sums it from the engine entry)
//
// `mainStats` is then the sheet computeSheet gives for that base + her discs: a computed character screen,
// not a photographed one. It matters beyond honesty for two of them, because the grader reads the seeded
// row for caps (Severian's CRIT Rate 80, Phoenix's Anomaly Mastery 255) and the old rows were stale.
import fs from "node:fs";
import { computeSheet, discAccum } from "../../src/lib/grading/grading.js";

const cfg = JSON.parse(fs.readFileSync(new URL("../../src/lib/grading/grading-config.json", import.meta.url)));
const decoded = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));

// Enka store rows, copied as published (percent stats are ×100 there). Core = CoreEnhancementProps[6].
const GAME = {
  "Ju Fufu": {
    slug: "jufufu", avatar: 1391,
    base: { HP: 663, ATK: 110, DEF: 48, Impact: 118, CR: 500, CD: 5000, ER: 120, AP: 96, AM: 93 },
    growth: { HP: 900269, ATK: 65027, DEF: 65185 }, promo: { HP: 2276, ATK: 197, DEF: 165 }, core: { ATK: 75, CR: 1440 },
    wengine: { name: "Precious Fossilized Core", rank: "A", refine: "R5" }, // id 13006, UpgradeLevel 5
    engine: { main: 40, second: null },                                      // Impact +15%: multiplicative, lives in the engine entry
    rows: ["HP", "ATK", "DEF", "Impact", "CRIT Rate", "CRIT DMG", "Anomaly Mastery", "Anomaly Proficiency", "PEN Ratio", "Energy Regen"],
  },
  "Phoenix": {
    slug: "phoenix", avatar: 1641,
    base: { HP: 617, ATK: 126, DEF: 49, Impact: 86, CR: 500, CD: 5000, ER: 120, AP: 118, AM: 116 },
    growth: { HP: 837238, ATK: 75860, DEF: 66882 }, promo: { HP: 2117, ATK: 224, DEF: 169 }, core: { ATK: 75, AM: 36 },
    wengine: { name: "Electro-Lip Gloss", rank: "A", refine: "R5" },         // id 13009, UpgradeLevel 5
    engine: { main: 40, second: { AP: 30 } },                                // Anomaly Proficiency +75
    rows: ["HP", "ATK", "DEF", "Impact", "CRIT Rate", "CRIT DMG", "Anomaly Mastery", "Anomaly Proficiency", "PEN Ratio", "Energy Regen"],
  },
  "Severian": {
    slug: "severian", avatar: 1631,
    base: { HP: 629, ATK: 134, DEF: 49, Impact: 94, CR: 500, CD: 5000, ER: 120, AP: 90, AM: 91 },
    growth: { HP: 853932, ATK: 82119, DEF: 66203 }, promo: { HP: 2159, ATK: 240, DEF: 167 }, core: { ATK: 75, CD: 2880 },
    wengine: { name: "Incarcerating Grip", rank: "S", refine: "R1" },        // id 14163, UpgradeLevel 1
    engine: { main: 48, second: { CR: 960 } },                               // CRIT Rate +24%
    rows: ["HP", "ATK", "DEF", "Impact", "CRIT Rate", "CRIT DMG", "Anomaly Mastery", "Anomaly Proficiency", "PEN Ratio", "Energy Regen"],
  },
};

function gameBase(g) {
  const lv = (k) => Math.floor(g.base[k] + (59 * g.growth[k]) / 10000 + g.promo[k] + (g.core[k] || 0));
  const flat = (k) => g.base[k] + (g.core[k] || 0) + ((g.engine.second?.[k] || 0) * 2.5);
  return {
    "HP": lv("HP"),
    "ATK": lv("ATK") + Math.floor(g.engine.main * 14.87),
    "DEF": lv("DEF"),
    "Impact": g.base.Impact,
    "CRIT Rate": flat("CR") / 100,
    "CRIT DMG": flat("CD") / 100,
    "Anomaly Mastery": flat("AM"),
    "Anomaly Proficiency": flat("AP"),
    "PEN Ratio": 0,
    "Energy Regen": g.base.ER / 100,
  };
}

const fmt = (stat, v) => (["CRIT Rate", "CRIT DMG", "PEN Ratio"].includes(stat) ? `${v}%` : stat === "Energy Regen" ? String(v) : Math.round(v).toLocaleString("en-US"));

for (const [name, g] of Object.entries(GAME)) {
  const src = decoded.find((a) => a.name === name);
  if (!src) throw new Error(`${name} is not in ${process.argv[2]}`);
  const base = gameBase(g);

  // Phaethon's Melody 2pc is Anomaly Mastery +8% in game, but setEffects still models it as combat-only
  // Anomaly Buildup, and every base that wears it (A.'s and hers) absorbs the 8% so the sheet reads right.
  // Same convention here until that set entry is fixed for everyone at once.
  const phaethon = src.discs.pieces.filter((p) => p.set === "Phaethon's Melody").length >= 2;
  if (phaethon) {
    const amPct = discAccum(src.discs.pieces, cfg).amPct;
    base["Anomaly Mastery"] = +((base["Anomaly Mastery"] * (1 + (amPct + 8) / 100)) / (1 + amPct / 100)).toFixed(3);
  }

  const agent = { name, section: src.section, discs: src.discs, wengine: g.wengine, base };
  const sheet = computeSheet(agent, cfg);
  const patch = {
    wengine: g.wengine,
    discs: src.discs,
    base,
    mainStats: g.rows.map((stat) => ({ stat, value: fmt(stat, sheet[stat]) })),
  };

  console.log(`\n● ${name}  ${g.wengine.name} ${g.wengine.rank}·${g.wengine.refine}${phaethon ? "  (base AM carries Phaethon's 2pc)" : ""}`);
  console.log(`  sets: ${Object.entries(src.discs.pieces.reduce((a, p) => ((a[p.set] = (a[p.set] || 0) + 1), a), {})).map(([n, c]) => `${n}×${c}`).join(", ")}`);
  console.log(`  base:  ${JSON.stringify(base)}`);
  console.log(`  sheet: ${patch.mainStats.map((r) => `${r.stat} ${r.value}`).join(" · ")}`);

  const out = new URL(`./showcase-sync-2026-12-15-${g.slug}.json`, import.meta.url);
  fs.writeFileSync(out, JSON.stringify(patch, null, 1) + "\n");
  console.log(`  wrote scripts/fixtures/showcase-sync-2026-12-15-${g.slug}.json`);
}
