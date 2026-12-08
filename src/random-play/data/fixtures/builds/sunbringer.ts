// Sunbringer — A.'s roster (seeded 2026-12-08, M2, Dragonfire Mirage R1). The coach-pack snapshot predates
// her, so there is no generated detail to spread: discs, sheet and goals come live from his blob in the
// dashboard. This fixture carries what the blob can't yet: skills and core, off his in-game skills screen
// (2026-12-08) and matching the Enka showcase pulled the same morning.
import type { BuildDetail } from "../../types";

export const sunbringer: BuildDetail = {
  slug: "sunbringer",
  sheetSource: "NOT IN THIS SNAPSHOT · LIVE FROM HIS BLOB", // no sheet here on purpose; the dashboard labels its own
  skillSource: "IN-GAME · 12/08",
  skills: [
    { name: "Basic Attack", level: 9, max: 12 }, { name: "Dodge", level: 6, max: 12 }, { name: "Assist", level: 11, max: 12 },
    { name: "Special Attack", level: 12, max: 12 }, { name: "Chain Attack", level: 12, max: 12 },
  ],
  core: ["A", "B", "C", "D", "E", "F"],
};
