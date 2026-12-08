// Robin — A.'s roster (seeded 2026-12-08, M0, Original Transmorpher R5). Same deal as Sunbringer: no
// generated detail in this snapshot, the dashboard reads her build live from his blob. Skills and core
// are off his in-game skills screen (2026-12-08), matching the Enka showcase pulled the same morning.
import type { BuildDetail } from "../../types";

export const robin: BuildDetail = {
  slug: "robin",
  sheetSource: "NOT IN THIS SNAPSHOT · LIVE FROM HIS BLOB", // no sheet here on purpose; the dashboard labels its own
  skillSource: "IN-GAME · 12/08",
  skills: [
    { name: "Basic Attack", level: 3, max: 12 }, { name: "Dodge", level: 4, max: 12 }, { name: "Assist", level: 7, max: 12 },
    { name: "Special Attack", level: 11, max: 12 }, { name: "Chain Attack", level: 9, max: 12 },
  ],
  core: ["A", "B", "C", "D", "E", "F"],
};
