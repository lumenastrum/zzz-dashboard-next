// Every agent's BuildDetail: generated from the dashboard's sources (scripts/build-details.ts →
// generated.json), with hand-built fixtures winning where they carry fresher in-game truth.
import type { BuildDetail } from "../../types";
import generated from "./generated.json";
import { remielledan } from "./remielledan";
import { phoenix } from "./phoenix";
import { severian } from "./severian";
import { sunbringer } from "./sunbringer";
import { robin } from "./robin";

export const BUILD_DETAILS: Record<string, BuildDetail> = {
  ...(generated.details as unknown as Record<string, BuildDetail>),
  remielledan,
  phoenix,
  severian,
  sunbringer,
  robin,
};
