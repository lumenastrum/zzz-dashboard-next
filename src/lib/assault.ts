// Deadly Assault logs — the second, rotating endgame mode (sibling to shiyu.ts, same editorial
// pattern: in-code, profile-keyed, newest cycle first). A cycle is a boss trio; each room is a
// 3-minute score attack against one boss. Score = Damage Score + Performance Points (perf caps
// at 5,000). Each room's Challenge Target ladder (6,000 / 14,000 / 20,000 pts) awards up to 3
// pips (ui/da-pip.webp); a full cycle is 9. Per A., each room records the recommended
// attribute(s) + the powerful-enemy resistance(s) + the boss's specialty suitability + a one-line
// gimmick — not the full Enemy Details text.

import { PROFILE_KEY } from "./supabase";

export interface AssaultMember {
  slug: string; // roster slug -> /assets/teamcards/<slug>.webp + /r/<slug>/
  name: string;
}

export interface AssaultBoss {
  name: string;
  tag?: string; // variant label, e.g. "Notorious"
  slug: string; // -> /assets/enemies/<slug>.webp (full-body render, staged by stage-assault.py)
  level: number;
}

export interface AssaultRoom {
  room: number;
  // The room's in-game name when it isn't a plain numbered target. Version 3.1 split the mode
  // into three "Trial Mode" challenges + a harder "Adversity Mode" node with its own goalposts,
  // so the header reads this instead of "Target N" when set.
  label?: string;
  boss: AssaultBoss;
  timeLimit?: string; // the room's clock, e.g. "03m 00s" — a time LIMIT, not a clear time
  recommended: string[]; // recommended attribute(s), e.g. ["Ice", "Ether"]; [] renders "None"
  specialty?: string; // "Suitable for Agents with X specialty" — e.g. "Anomaly", "Stun"
  resistance: string[]; // powerful-enemy resistance(s); [] renders as "None"
  gimmick?: string; // one-line Enemy Details mechanic, abridged
  // The Current Buff A. ran. slug -> /assets/ui/da-buff-<slug>.webp — an icon ARCHETYPE
  // (element/atk/ruin) the game reuses across rotations under fresh names; desc = wiki effect
  // text (fandom Deadly_Assault/<date> page), surfaced as the chip's tooltip.
  buff?: { name: string; slug: string; desc?: string };
  pips: number; // challenge-target pips earned, 0–3
  targets?: [number, number, number]; // score thresholds; defaults to ASSAULT_TARGETS
  scores: { total: number; damage: number; performance: number };
  // Set when the boss actually DIED inside the time limit instead of the clock running out.
  // A kill maxes the damage score at DAMAGE_MAX (60,000); performance already caps at 5,000,
  // so a killed room reads exactly 65,000 — a perfect, not a coincidence. Worth a stamp.
  killed?: boolean;
  team: AssaultMember[]; // the 3 agents that ran it
  bangboo?: { name: string; slug: string }; // 4th slot -> /assets/bangboo/<slug>.webp
}

// Career medal tallies from the result screen's badge plate — crown = top-tier medal, shield =
// second tier (A.-confirmed 2026-07-01). Account-wide totals, not per-cycle.
export interface AssaultMedals {
  crown: number;
  // Trial Mode's plate shows two tallies; Adversity Mode's shows only a crowned badge (its
  // second slot displays the best score, not a second medal count), so this stays optional.
  shield?: number;
}

// Adversity Mode — Version 3.1's separate "extra hard" Deadly Assault node. It runs alongside
// the three Trial Mode targets but is scored entirely in its own right: its own total, its own
// ranking percentile, its own badge plate (A.-confirmed 2026-08-01). Its score does NOT pool
// into the Trial Mode best total, which is why it lives BESIDE `rooms` and never inside it —
// folding it in would silently inflate `bestTotal` and push the pip tally to 12 when Trial Mode
// is scored out of 9.
export interface AssaultAdversity {
  room: AssaultRoom; // same poster shape; carries its own `targets` ladder
  bestTotal: number;
  rank: string;
  medals?: AssaultMedals;
}

export interface AssaultCycle {
  id: string;
  label: string; // rotation name — we name cycles by the headline boss
  date?: string; // cycle start date, YYYY-MM-DD (when A. supplies it)
  bestTotal: number; // sum of the Trial Mode trio's best scores — Adversity is NOT included
  rank: string; // percentile string, e.g. "2.47%"
  medals?: AssaultMedals;
  rooms: AssaultRoom[]; // Trial Mode targets only
  adversity?: AssaultAdversity; // 3.1+ rotations only
}

// The standard Trial Mode Challenge Target ladder; per-room `targets` overrides it.
export const ASSAULT_TARGETS: [number, number, number] = [6000, 14000, 20000];

// Adversity Mode's own, harder ladder (Version 3.1).
export const ADVERSITY_TARGETS: [number, number, number] = [10000, 20000, 30000];

// Score ceilings for a Trial Mode room. Killing the boss inside the limit maxes the damage
// score outright — A.-confirmed 2026-08-01 when Remielle's squad killed Girtablullu and the
// room read exactly 60,000 + 5,000. So 65,000 is a perfect room, and the meters should say so.
// The 60,000 kill-zone PREDATES 3.1 (A.-confirmed same day), which is why the Damage VU bar
// scales against it for every logged rotation, not just 3.1+ ones. Nobody had ever reached it
// before — the previous best single room was 48,170 (07/17, Notorious Pompey).
export const DAMAGE_MAX = 60000;
export const PERFORMANCE_MAX = 5000;

// Newest cycle first. CYCLES[0] gets the marquee; older entries demote to the history shelf
// (via toHistory). To log a new rotation: author it HERE at the top — done.
//
// Girtablullu rotation fully authored 2026-07-01: lineups + bangboos + medal semantics from
// A., buffs + dates from the fandom wiki (icons matched against his result screenshots).
// Scores/pips/attributes/gimmicks are screenshot-exact. Nothing pending.
const CYCLES: AssaultCycle[] = [
  // 12/04 rotation — authored 2026-12-08 from A.'s screenshots: the season card (total, ranking,
  // medal plate, three room scores) and each room's card with its full Enemy Details text, plus
  // the buff picker. Named for the headline boss (house rule; A.'s to veto).
  //
  // The story: Sunbringer's first rotation. A. pulled her M2 with Dragonfire Mirage and Robin
  // beside her, and Version 3.4 handed her a room built for it: an Armorer-suited boss, Fire
  // recommended, a Sharp DMG stack mechanic and Temper in the buff pool. Sunbringer / Ju Fufu /
  // Robin took the Newborn Chain to 46,578. The Blight trio's Phoenix shape set a new best on the
  // Blasphemer (57,567, +799 over 10/23's 56,768). Scorched Horizon is the soft room: 30,561 for
  // the Miyabi core, its lowest there on file. The card explains part of it: Into Flames cuts
  // CRIT DMG taken 25% a stack until Anomalies strip the stacks, and his Miyabi is crit-built.
  // 134,706 at 2.14% is the second-best percentile in the book, behind 09/11's 1.75%.
  //
  // Sourcing: scores, splits, pips, attributes and card text are screenshot-exact; the three room
  // scores sum to Best Total. Buff text is the picker's wording. Temper wears the `sharp` icon,
  // Encircle and Blazing Oblivion both wear `element` (matched against the staged set). Bangboos
  // are on the room cards. Posters for the Newborn Chain and the Blasphemer are the wiki renders
  // (see stage-assault.py). Room 1's card was captured one line down, so anything above "Suitable
  // for Agents with Armorer specialty" is unread; Room 2's has one unread line after the
  // Performance Points sentence.
  {
    id: "da-newbornchain-2026-12",
    label: "Newborn Chain Rotation",
    date: "2026-12-04",
    bestTotal: 134706,
    rank: "2.14%",
    medals: { crown: 30, shield: 9 },
    rooms: [
      {
        room: 1,
        boss: { name: "Newborn Chain - ???", slug: "newbornchain", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Fire"],
        specialty: "Armorer",
        resistance: ["Ice"],
        gimmick:
          "A Defensive Assist that breaks the boss's enhanced part, or stunning its split clones, grants a stack of Fractured Core (max 2): each raises its Stun DMG Multiplier 10% and gives the squad +15% Sharp DMG. The boss takes 40% less Anomaly DMG.",
        buff: {
          name: "Temper",
          slug: "sharp",
          desc: "Armorer specialty Agents' DEF +7.5% and Fire DMG +35%. When an Agent triggers a critical hit, Laceration DMG +10% for 5s (repeated triggers reset the duration).",
        },
        pips: 3,
        // Sunbringer's first logged room, on the build seeded the same morning (A · 71.8%).
        scores: { total: 46578, damage: 41578, performance: 5000 },
        team: [
          { slug: "sunbringer", name: "Sunbringer" },
          { slug: "jufufu", name: "Ju Fufu" },
          { slug: "robin", name: "Robin" },
        ],
        bangboo: { name: "Sleepwalkerboo", slug: "sleepwalkerboo" },
      },
      {
        room: 2,
        boss: { name: "??? of the Scorched Horizon", slug: "scorchedhorizon", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Wind", "Ice"],
        specialty: "Anomaly",
        resistance: ["Physical"],
        gimmick:
          "After Gale Scorcher the boss gains 5 stacks of Into Flames: each +10% DMG dealt and -25% CRIT DMG taken. Each Anomaly strips a stack and raises Abloom DMG taken 10% for 15s (max 3). Perf: Impairing it during Gale Scorcher banks 1,250.",
        buff: {
          name: "Encircle",
          slug: "element",
          desc: "Anomaly specialty Agents' ATK +15%, and their Ice DMG and Ether DMG +30%. Anomaly specialty Agents' Disorder DMG +35% and Abloom DMG +20%.",
        },
        pips: 3,
        // The Miyabi core's lowest Scorched Horizon on file: 33,191 on 07/17 (with Yuzuha's slot
        // on Astra then too), 30,561 here. Remielle-led trios hold the room's top scores (60,688
        // on 10/09, 59,721 on 11/20), but this rotation they were needed on the Blasphemer.
        scores: { total: 30561, damage: 25561, performance: 5000 },
        team: [
          { slug: "miyabi", name: "Miyabi" },
          { slug: "nangongyu", name: "Nangong Yu" },
          { slug: "astra", name: "Astra Yao" },
        ],
        bangboo: { name: "Biggest Fan", slug: "biggestfan" },
      },
      {
        room: 3,
        boss: { name: "Blasphemer", slug: "blasphemer", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Fire"],
        specialty: "Anomaly",
        resistance: ["Ice"],
        gimmick:
          "Hits on the boss get +10% Anomaly Buildup Rate; 3 Afterglow Marks (one per Anomaly) put it in Wax Wings for 30s: +30% Attribute Anomaly DMG taken, +5% Daze per Anomaly, no new marks. A Stun enters or resets Wax Wings. Perf: Chain Parry 1,000 each; Spatial Barrier golden-area Defensive Assist 1,500 each (cap 5,000).",
        buff: {
          name: "Blazing Oblivion",
          slug: "element",
          desc: "Agent Fire DMG +20% and Fire Anomaly Buildup Rate +10%. When an Agent's Attribute Anomaly DMG triggers a critical hit, the whole squad's Attribute Anomaly DMG +20% for 15s (repeated triggers reset the duration).",
        },
        pips: 3,
        // Room best: 57,567 beats 56,768 (10/23) and 54,968 (11/06), all three by this trio.
        scores: { total: 57567, damage: 52567, performance: 5000 },
        team: [
          { slug: "remielledan", name: "Remielle Dan" },
          { slug: "phoenix", name: "Phoenix" },
          { slug: "velina", name: "Velina" },
        ],
        bangboo: { name: "Ariel", slug: "ariel" },
      },
    ],
    // Adversity — Integrated - Kusarikku, cleared 2026-12-08 at 30,014: fourteen points over the
    // third star (A.: "BY THE SKIN OF MY TEETH"). He had climbed from 20k to 27k over a few days
    // and stalled, then posted his builds (this dashboard's tapes) to r/SunbringerMainsZZZ asking
    // for help. Checking the thread's advice against his live discs showed the wall: Ju Fufu's
    // Bloodwing Nocturne 4pc only gives the squad its +8% Sharp DMG while the wearer is at 50%+
    // CRIT Rate, and she sat at 33.8% (he confirmed it in game). Slot 4 went to a CRIT Rate main,
    // she read 57%, and the clear came within the half hour. Her Tiger's Roar wants ATK (cap
    // 3,400) but pays out CRIT DMG, which Sunbringer's Sharp DMG does not use, so the ATK he gave
    // up cost this team nothing.
    //
    // Sourcing: the Adversity season card (best total, 18% ranking, crown x8 on its own plate)
    // and the room card with its full Enemy Details text, plus the result screen (Total Time
    // 00:03:01; combat record: Sunbringer 2,941 · Ju Fufu 512 · Robin 46). Buff icon matches
    // Room 1's (Temper, `sharp`). The render is the wiki's own Integrated - Kusarikku cutout.
    adversity: {
      bestTotal: 30014,
      rank: "18%",
      medals: { crown: 8 },
      room: {
        room: 4,
        label: "Adversity Mode",
        boss: { name: "Integrated - Kusarikku", slug: "integratedkusarikku", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Fire"],
        specialty: "Armorer",
        resistance: [],
        targets: ADVERSITY_TARGETS,
        gimmick:
          "A Defensive Assist against Rift Assault applies a stack of Exposed (a Stun applies 2; max 4, 30s): each raises Laceration DMG taken 5% and squad Sharp DMG 15%. Perf: during Corruptive Barrier, a Defensive Assist that counters Rift Assault and leaves it Impaired banks 1,000; any Rift Assault counter 700; a Shutdown on its Control Skill 2,000 (cap 5,000).",
        buff: {
          name: "Temper",
          slug: "sharp",
          desc: "Armorer specialty Agents' DEF +7.5% and Fire DMG +35%. When an Agent triggers a critical hit, Laceration DMG +10% for 5s (repeated triggers reset the duration).",
        },
        pips: 3,
        scores: { total: 30014, damage: 25014, performance: 5000 },
        team: [
          { slug: "sunbringer", name: "Sunbringer" },
          { slug: "jufufu", name: "Ju Fufu" },
          { slug: "robin", name: "Robin" },
        ],
        bangboo: { name: "Sleepwalkerboo", slug: "sleepwalkerboo" },
      },
    },
  },
  // 10/23 rotation — authored 2026-10-23 the night it happened, room cards from A.'s
  // screenshots, every run read off his ShadowPlay recordings (result cards + 1 fps HUD crops).
  // Named for the headline boss (house rule; A.'s to veto).
  //
  // The story: a face-off — "Clio's Pick vs Andres' Pick", same buff pool, package vs package.
  // Clio drafted Remielle/Aria/Velina into Discordant Solo and a Phoenix anomaly shell into the
  // Blasphemer; A. put the Blight trio (Phoenix in Aria's slot) on the Blasphemer and the old
  // 04/10 Discordant Solo team into Room 3. Room 2 was agreed. Clio's package: 15,569 + 39,057
  // + 51,797 = 106,423 (8/9). A.'s: 51,657 + 39,057 + 35,027 = 125,741 (9/9) — +19,318, and
  // his package is what's banked (Room 3 reset to field it). He ate 16.8k in Room 3 to win 36k
  // in Room 1: Law 6, run better than its author. Phoenix's first Trial Mode outing.
  //
  // What the timelines proved: the Blasphemer's card never says it, but damage score does not
  // move while its blue shield is up (A.: "it seems we get no points unless that breaks").
  // Clio's shells sat at 7–10 points for 1:13 (Phoenix/Jane/Yuzuha) and ~2:08 (with Burnice,
  // which wiped) before a one-second +2.5k jump at the break; the Blight trio scored from 0:04
  // and lost only one ~26 s stall. Three different attributes = Disorder on tap = the shield is
  // a speed bump, not a wall. Draft the Blight trio here first. Ranking unseen at capture
  // (rank "—"). Adversity: A. found it "harder than previous times" and broke 30k the same
  // night (30,200; see the adversity block below). Bangboos for Rooms 1–2 weren't confirmed
  // on screen, so they're omitted.
  //
  // Sourcing: scores/pips exact from the result cards in the recordings. Buff text is the
  // picker's wording; all three wear the `element` icon (matched against the staged set). The
  // Blasphemer and Discordant Solo posters arrived 2026-12-08 (wiki renders, see stage-assault.py).
  {
    id: "da-blasphemer-2026-10",
    label: "Blasphemer Rotation",
    date: "2026-10-23",
    bestTotal: 130852, // 125,741 until the 10/23 night rerun of Room 1 (+5,111)
    rank: "—", // not seen at capture — refresh from the next result screen
    rooms: [
      {
        room: 1,
        boss: { name: "Blasphemer", slug: "blasphemer", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Fire"],
        specialty: "Anomaly",
        resistance: ["Ice"],
        gimmick:
          "Hits on the boss get +10% Anomaly Buildup Rate; 3 Afterglow Marks (one per Anomaly) put it in Wax Wings for 30s — +30% Attribute Anomaly DMG taken, +5% Daze per Anomaly. A Stun enters or resets Wax Wings. Perf: Chain Parry 1,000 each; Spatial Barrier golden-area Defensive Assist 1,500 each. Unlisted: no damage score while its blue shield is up.",
        buff: {
          name: "Blazing Descent",
          slug: "element",
          desc: "2/3 Anomaly-specialty Agents grant the squad +20/+50 Anomaly Proficiency. When an Anomaly-specialty Agent's Attribute Anomaly DMG crits, squad Attribute Anomaly DMG +20% and Fire Attribute Anomaly DMG +10% for 15s.",
        },
        pips: 3,
        // RERUN, same night: 56,768 (51,768 + 5,000 — perf capped this time), +5,111 over the
        // first run. Same trio, "with the new tricks" (A.), meaning the research night's rotation
        // notes (docs/phoenix-trio-rotation.md). The +1,000 perf = the Chain Parry the first run missed.
        // Combat record 👍 Velina 1,656 (MVP) · Phoenix 1,029 · Remielle 814. The card's Total
        // Time reads 00:03:16 against a 03m 00s limit (as shown; cause unknown).
        // First run, kept for the record: 51,657 (47,657 + 4,000 — one Chain Parry short of the cap).
        // Timeline: 754 by 0:04, ~1,367 by 0:11, flat ~26 s (shield), +4,000 in one second at
        // ~0:47, 11,742 by 1:09. Clio's two shells on the same buff: Phoenix/Jane/Burnice 9,873
        // (4,873 + 5,000, B, one pip, WIPEOUT — score frozen at 7 until ~2:08); Phoenix/Jane/
        // Yuzuha 15,569 (10,569 + 5,000, A, two pips — frozen at 10 until 1:13, then ~50/s).
        // Chasing Blazing's 3/3 tier with Burnice cost 5,696 against Yuzuha at 2/3.
        scores: { total: 56768, damage: 51768, performance: 5000 },
        team: [
          { slug: "remielledan", name: "Remielle Dan" },
          { slug: "phoenix", name: "Phoenix" },
          { slug: "velina", name: "Velina" },
        ],
      },
      {
        room: 2,
        boss: { name: "Unknown Corruption Complex", slug: "complexcorrupted", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Electric", "Ether"],
        resistance: [],
        gimmick:
          "Enough DMG to the boss's legs triggers Impaired; breaking them restores 1,000 Decibels and stacks Disintegration (20s, ×4), each stack adding +25% CRIT DMG on hit. Each successful impair banks 800 Performance Points (cap 5,000).",
        buff: {
          name: "Radiant Sky",
          slug: "element",
          desc: "Stun-specialty Agents' Daze +20%, Energy generation +20%. After an EX Special or Special Attack, Sharp DMG +30% and attacks ignore 20% of Electric and Ether RES for 15s.",
        },
        pips: 3,
        // Both packages, one run: 39,057 (34,257 + 4,800 — six impairs, the seventh is the
        // last 200). 10,751 under 07/29's 49,808 on Heartcrusher (CRIT DMG +30%, Basic +30%) —
        // Clio priced the missing CRIT DMG line at "a few thousand" and was off by 3×. Leg
        // breaks at ~0:21/0:31/0:42/0:51, then 41 s and 54 s gaps: the back legs hide behind
        // the body (A.: "awkward getting around his big ass crab body"). Slow stretches
        // (1:56–1:39 left at ~36/s, 0:52–0:44 at ~20/s) line up with the gaps. A. estimates ~1k
        // of headroom; reruns pending.
        scores: { total: 39057, damage: 34257, performance: 4800 },
        team: [
          { slug: "yeshunguang", name: "Ye Shunguang" },
          { slug: "dialyn", name: "Dialyn" },
          { slug: "sunna", name: "Sunna" },
        ],
      },
      {
        room: 3,
        boss: { name: "Discordant Solo - ???", slug: "discordantsolo", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Ether", "Wind"],
        specialty: "Anomaly",
        resistance: ["Fire", "Ice"],
        gimmick:
          "Agent Anomaly Buildup Rate +15% and Anomaly DMG to the boss +30%; in Ether Veil its Stun DMG Multiplier +30%. Perf: 350 per counter during a Control Skill, 750 for a Shutdown or final-strike counter (Impaired); a Counter Assist Shutdown banks the skill's remainder (cap 5,000).",
        buff: {
          name: "Perfect Rhythm",
          slug: "element",
          desc: "Stun-specialty Agents' Daze +15%; hitting a Stunned enemy slows its Stun recovery 10% for 15s. Attribute Anomaly DMG +15%, and a further +25% against Stunned enemies.",
        },
        pips: 3,
        // A.'s pick: 35,027 (30,027 + 5,000), Nangong Yu MVP — 5,387 under the same trio's
        // 40,414 here on 04/10. Clio's pick, Remielle/Aria/Velina + Ariel on Blazing Descent
        // (3/3), did 51,797 (46,797 + 5,000), scoring from 0:03 with no shield — the room's
        // best-ever by 11,383 — and was reset so the Blight trio could take Room 1.
        scores: { total: 35027, damage: 30027, performance: 5000 },
        team: [
          { slug: "aria", name: "Aria" },
          { slug: "nangongyu", name: "Nangong Yu" },
          { slug: "yuzuha", name: "Yuzuha" },
        ],
        bangboo: { name: "Biggest Fan", slug: "biggestfan" },
      },
    ],
    // Adversity — first stabs stalled under 30k on the Blight trio with Phoenix in Aria's
    // slot. The fix, same night: tap Basic right after Phoenix's Ultimate. The Ult burns her HP
    // into Wither and Quick-Assists out; Basic fires Soul-Searching Blaze (Abloom, +40% CRIT DMG
    // on Sear) instead of letting it lapse. A.: "WAIT. I DID IT. 30,200!! by tapping basic after
    // Phoenix's ULT". Third pip on the trio's first real Adversity run. Research behind it:
    // docs/phoenix-trio-rotation.md (Gemini-chan digests of four Adversity runs, 42,436 top).
    //
    // Sourcing: total from A.'s message only, no result card or recording yet. ⚠️ The
    // damage/performance split is PENDING: 25,200 + 5,000 assumes max perf, which both trio
    // runs Gemini watched hit (Kappaz 42,436, MATTOFAKT 26,936), but A. hasn't confirmed it.
    // Rank, buff, bangboo and medals are unseen. The boss name and card come from those
    // videos' captures, not A.'s screen. The 3.3 card's Blight Mark text is truncated in every
    // capture. Resistance reads disagree ("None" vs "Ether"), so it's left empty.
    adversity: {
      bestTotal: 30200,
      rank: "—", // not seen — refresh from the result screen
      room: {
        room: 4,
        label: "Adversity Mode",
        boss: { name: "Integrated - Stagnant Aberrant", slug: "girtablullustagnantaberrant", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Fire"],
        resistance: [],
        targets: ADVERSITY_TARGETS,
        gimmick:
          "Each Attribute Anomaly gives the boss a Blight Mark of that attribute (max 3; rest of card unread). Corruptive Barrier: Defensive Assists break it faster, and the break Shutdowns the boss. Perfect Dodge/Assist on the Control Skill's first phase banks +500; a charging phase must be burst down.",
        pips: 3,
        scores: { total: 30200, damage: 25200, performance: 5000 }, // ⚠️ split pending A.'s result card
        team: [
          { slug: "remielledan", name: "Remielle Dan" },
          { slug: "phoenix", name: "Phoenix" },
          { slug: "velina", name: "Velina" },
        ],
      },
    },
  },
  // 09/25 rotation — authored 2026-09-25 the night it happened, and the first cycle read
  // straight off the game screen and his recordings instead of pasted screenshots: room cards
  // via computer-use screenshots (ZZZ runs elevated, so clicks never land — he clicks, Clio
  // reads), scores + combat records via 1 fps ffmpeg crops of the HUD's live "Score:" line.
  // Every room below has a second-by-second score timeline behind it. Drafted as "Kusarikku
  // Rotation II" per precedent; A. vetoed within the hour — "We should change the rotation's
  // name to The Shill's Hill 😒" — for the Sharp DMG line on every card and a Kusarikku
  // that only Claret can fully answer. The id keeps the boss slug; the label is his.
  //
  // The story: the buff pool had NO CRIT DMG line — Ultimate Edge (Sharp DMG, Claret-bait),
  // Cinders of Corrosion, and Collapse (Physical/Ether +25%, stun mult +40%, stuns 15%
  // longer) — and both crit teams felt it: the Thrall 861 under 09/11 on the same bodies,
  // Kusarikku 4,836 under. The Blight trio, freed from Girtablullu, posted 59,289 on the
  // Miasmic Fiend — the highest NON-CAPPED room in account history (+6,574 over Remielle's
  // 52,715 debut), 5,711 short of the cap on a boss whose shield wipes the stacks. Kusarikku
  // was a two-team test: Yixuan first (31,249 — Collapse's Ether line poured into her full
  // disc-5 bucket, the 08/21 receipt repeating), reset, then Cissia 32,489: weaker bursts,
  // 3× the off-stun damage. Both teams ate the same 36-second Control Skill dead phase and
  // got exactly two stuns — the boss's script, not theirs (r/ZZZ that night: "after the fixed
  // opening his moveset is random"). "This cycle's buffs are rough for us, babe." 139,609.
  //
  // What the timelines proved: DA has no time multiplier — a point at 2:59 is a point at
  // 0:01 — so the lever is dead seconds, never timing. And boss scripts don't move: the
  // Thrall's Weakened landed at ~1:30 in both runs regardless of the opening (Clio coached
  // "get it earlier" — a lever the team doesn't have, filed). Ranking was LOCKED at capture
  // (rank + medals below are placeholders — refresh from the next result screen).
  //
  // Sourcing: scores/pips/combat records exact (result cards on screen 2026-09-25; the Thrall
  // run-1 card was hidden under the NVIDIA overlay, so run 1 is the HUD's final tick + his
  // paste). Room cards re-read on screen and identical to 09/11 (Kusarikku, Thrall) and 07/17
  // (Fiend). Buff text is the picker's wording. Collapse wears a NEW fifth buff-icon
  // archetype (`stun`, yellow jaw glyph), cropped from the picker at 156px like `sharp`.
  {
    id: "da-kusarikku-ii-2026-09",
    label: "The Shill's Hill",
    date: "2026-09-25",
    bestTotal: 139609,
    rank: "—", // Ranking: Locked at capture — refresh when it unlocks
    medals: { crown: 24, shield: 9 }, // unchanged at capture — refresh with the rank
    rooms: [
      {
        room: 1,
        boss: { name: "Kusarikku", slug: "kusarikku", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Fire", "Electric"],
        specialty: "Armorer",
        resistance: ["Ice"],
        gimmick:
          "Attribute Anomaly DMG taken is cut 40%. A Defensive Assist against Rift Assault stacks Exposed (a Stun adds 2; ×4, 30s) — each stack raises Laceration DMG taken 10%, and only Armorer agents deal Laceration.",
        buff: {
          name: "Collapse",
          slug: "stun",
          desc: "Agent Ether DMG and Physical DMG +25%. Stun-specialty Agents deal +20% Daze. After an Agent stuns an enemy, its Stun DMG Multiplier +40% and it recovers from Stun 15% slower for 20s.",
        },
        pips: 3,
        // Two teams, both on Collapse. Yixuan/Ju Fufu/Lucia + Belion first: 31,249 (26,249 +
        // 5,000) — Rupture skipped the anomaly tax, but 64% of her damage came from 39 seconds
        // of stun windows and the other 141 s ran at ~80/s; Ju Fufu's passive clock plus the
        // Control Skill phase allowed exactly two stuns. Room reset. Cissia/Seed/Astra: run A
        // abandoned at 24,766, run B 32,489 (27,689 + 4,800 — four counters, no Control Skill
        // Shutdown, 200 left). Cissia's bursts were WEAKER than Yixuan's (228–343/s vs
        // 322–498/s) but her off-stun floor was 3× higher (154/s vs 54/s in the lulls) —
        // that's the whole 1,240 gap. Combat record: Cissia 44.2% DMG / 71.4% Daze, Seed 53.5%
        // DMG, Astra 1.5%. 4,836 under 09/11's 37,325 — the missing +30% CRIT DMG line.
        scores: { total: 32489, damage: 27689, performance: 4800 },
        team: [
          { slug: "cissia", name: "Cissia" },
          { slug: "seed", name: "Seed" },
          { slug: "astra", name: "Astra Yao" },
        ],
        bangboo: { name: "Plugboo", slug: "plugboo" },
      },
      {
        room: 2,
        boss: { name: "Miasmic Fiend - Unfathomable", slug: "miasmicfiend", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Physical", "Ether"],
        specialty: "Anomaly",
        resistance: ["Fire"],
        gimmick:
          "Each Attribute Anomaly stacks +8% Anomaly DMG taken (×6); casting Miasmic Shield consumes the stacks, each raising the shield's reduction efficiency 2.5%.",
        buff: {
          name: "Cinders of Corrosion",
          slug: "element",
          desc: "2/3 Anomaly-specialty Agents grant the squad +20/+60 Anomaly Proficiency and +10%/+20% Anomaly Buildup Rate. Inflicting an Attribute Anomaly cuts the enemy's DEF 10% for 10s.",
        },
        pips: 3,
        // Highest non-capped room ever: 59,289, one run, clock 03:19 with the cinematics.
        // +11,528 over Jane/Velina/Yuzuha's 47,761 on this boss (07/17, two-Anomaly tier of a
        // weaker buff). Timeline: 31% of all damage inside the first stun + chain + ults
        // (0:45–1:05, ~830/s); the red-arena phase (1:11–1:41) was 30 s of zero damage that
        // paid the full 5,000 perf; the two lulls (~18 s at ~100/s) are the 5.7k to the cap.
        // Combat record: Remielle 43.5% DMG / 29.9% Daze / 0% buildup, Jane 17.7% / 29.8% /
        // 65.6% (the stack engine), Velina 38.6% / 35.9% / 31.8%, Ariel 0.2%. Collapse was
        // priced and rejected here: its +25% reaches only Physical/Ether, so Velina would get
        // nothing — Cinders buffs all three.
        scores: { total: 59289, damage: 54289, performance: 5000 },
        team: [
          { slug: "remielledan", name: "Remielle Dan" },
          { slug: "janedoe", name: "Jane Doe" },
          { slug: "velina", name: "Velina" },
        ],
        bangboo: { name: "Ariel", slug: "ariel" },
      },
      {
        room: 3,
        boss: { name: "Ye Shiyuan the Thrall", slug: "yeshiyuanthethrall", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Ice", "Physical", "Wind"],
        specialty: "Stun",
        resistance: ["Electric"],
        gimmick:
          "As Sobek and the Thrall alternate turns, the Thrall stacks Contract (+15% Anomaly Buildup RES each) and Self-Sacrifice (+10% Stun DMG Multiplier each), up to 3; stunned, he takes +50% CRIT DMG.",
        buff: {
          name: "Collapse",
          slug: "stun",
          desc: "Agent Ether DMG and Physical DMG +25%. Stun-specialty Agents deal +20% Daze. After an Agent stuns an enemy, its Stun DMG Multiplier +40% and it recovers from Stun 15% slower for 20s.",
        },
        pips: 3,
        // Two runs: 47,368 (42,368 + 5,000) → 47,831 (42,831 + 5,000), +463 entirely from a
        // third stun squeezed into the last 20 s. Same team, same buff, phase-by-phase within
        // noise: Sobek phase ~180–200/s, two dead zones at ~70/s (45 s in run 1, 54 s in run
        // 2 — "the boss moves sooooo damn much"), two bursts at 500–560/s, 52% of all damage
        // in 51 s of stun windows. The Thrall's Weakened landed ~1:30 in BOTH runs whatever
        // the opening — boss script. Collapse was the best of a pool with no CRIT DMG line
        // (Ye Shunguang's known hole); 861 under 09/11's Gleaming Frost run, 1,349 under her
        // 08/13 record. Combat record (run 1): Ye Shunguang 90.6% DMG / 8.1% Daze / 45.5%
        // buildup, Dialyn 6.1% / 78.8% / 31.6%, Sunna 2.2% / 11.1% / 12.5%. Honed Edge
        // counts as Physical for the +25% (A.-confirmed: "the blue is decorative").
        scores: { total: 47831, damage: 42831, performance: 5000 },
        team: [
          { slug: "yeshunguang", name: "Ye Shunguang" },
          { slug: "dialyn", name: "Dialyn" },
          { slug: "sunna", name: "Sunna" },
        ],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
    ],
    // Adversity — the same Integrated - Scorched Horizon card as 09/11, and Clio's draft died
    // on it: Cissia/Seed/Astra + Plugboo on Collapse (on-element, stun lines everywhere) did
    // 13,101 (8,101 + 5,000), B, one pip — ~40/s for the whole fight, two runs the same shape.
    // "Integrated" means a Corruptive Barrier, and crit teams bounce off it; the card was
    // priced on its stun lines without asking what the boss is made of. Doctrine in COACH.md.
    // The Encore trio (Remielle/Aria/Velina + Ultra Jake, Cinders) then did 23,904 damage on
    // the same boss the same night — 3× — across three runs (3,692 and 17,969 abandoned;
    // 28,904 kept). 1,096 short of the third pip. A. is taking more stabs tomorrow; this is
    // the interim board. Timeline: ~30 s near-zero opening in EVERY run (boss script), two
    // Misty Veils of zero damage (24 s / 14 s), and the damage lives in Remielle's ult
    // cinematics (+2,594 at 1:10, +2,955 at 0:37). A.'s plan over the coach's: fire every
    // Remie ult the moment it's up and let the windows catch what they catch — there's no
    // time multiplier to hold for.
    //
    // Sourcing: Enemy Details fully read on screen this time (the "Stun DMG Multiplier +20%"
    // tail and the perf rules — Defensive Assist during Misty Veil 1,500 · Control Skill
    // Shutdown 2,000 · cap 5,000 — are the card's own wording, not Game8's). Plate reads
    // ♛4 · 28904.
    adversity: {
      bestTotal: 28904,
      rank: "—", // Ranking: Locked at capture
      medals: { crown: 4 },
      room: {
        room: 4,
        label: "Adversity Mode",
        boss: { name: "Integrated - Scorched Horizon", slug: "scorchedhorizon", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Electric"],
        resistance: ["Physical"],
        targets: ADVERSITY_TARGETS,
        gimmick:
          "Impaired or Shutdown grants the squad +40% Sharp DMG for 60s (Armorer-only damage — dead weight for this squad). Hits on a non-Stunned target deal +15% Daze; while Stunned, its Stun DMG Multiplier +20%. Defensive Assists during Misty Veil (1,500 each) and a Control-Skill Shutdown (2,000) bank the Performance Points.",
        buff: {
          name: "Cinders of Corrosion",
          slug: "element",
          desc: "2/3 Anomaly-specialty Agents grant the squad +20/+60 Anomaly Proficiency and +10%/+20% Anomaly Buildup Rate. Inflicting an Attribute Anomaly cuts the enemy's DEF 10% for 10s.",
        },
        pips: 2,
        scores: { total: 28904, damage: 23904, performance: 5000 },
        team: [
          { slug: "remielledan", name: "Remielle Dan" },
          { slug: "aria", name: "Aria" },
          { slug: "velina", name: "Velina" },
        ],
        bangboo: { name: "Ultra Jake", slug: "ultrajet" },
      },
    },
  },
  // 09/11 rotation — authored 2026-09-11 from A.'s screenshots, live, room by room, while he
  // played (Clio on the couch). Named for the headline boss (house rule; A.'s to veto).
  //
  // The story: Kusarikku is 3.2's new boss and the first Armorer-specialty room — "Attribute
  // Anomaly DMG taken reduced by 40%", aimed squarely at an account whose best shell is the
  // Blight trio, and A. owns no Armorer. He ran Cissia/Seed/Astra into it anyway. The buff pick
  // became a live A/B on identical bodies and a full clock: Sharp Rupture 31,533 → polished to
  // 33,817, then Gleaming Frost 37,325 (+3,508, +12.2% damage). Clio had priced them a coin
  // flip with Sharp Rupture a hair ahead — wrong twice over: Cissia is a de facto stunner
  // (67–71% of the daze, so the stun-multiplier line was live), and "ignores 15% Electric RES"
  // on a boss ALREADY weak to Electric was worth close to nothing. Doctrine corollary in
  // COACH.md. A. also settled a standing question: "DA buffs are never locked, baby" — every
  // room picks freely from the rotation's pool, no one-use constraint.
  //
  // 151,017 is the third-best rotation ever (157,923 / 155,461 / 151,017) and 1.75% the
  // second-best percentile (1.59% Angelfall). The Blight trio capped Girtablullu for the
  // FOURTH consecutive rotation. The Thrall came in 23 points short of passing 08/28's
  // 147,531 — and instead of a re-run there, the Kusarikku science run found the points.
  //
  // Sourcing: scores/pips/attributes/specialties/resistances screenshot-exact (room card,
  // buff picker, result screens, combat records — 2026-09-11). Buff text is the picker's
  // wording, tails completed from Game8 where the card cut off. Renders: Kusarikku +
  // Girtablullu - Stagnant Aberrant both pulled off the wikia CDN (computable-md5 path),
  // 484×668 native — the Stagnant Aberrant variant was a red link in July and now exists, so
  // this room stages the exact variant fought (earlier cycles keep the plain `girtablullu`
  // slug). Kusarikku's rail banner is a head crop of that render (the asset rip is 06/21 and
  // predates 3.2 — swap in IconMonster_* when a fresh rip lands). Sharp Rupture wears a NEW
  // fourth buff-icon archetype (`sharp`), cropped from the picker; Cinders = element,
  // Gleaming Frost = atk (both matched pixel-for-pixel against the staged icons).
  {
    id: "da-kusarikku-2026-09",
    label: "Kusarikku Rotation",
    date: "2026-09-11",
    bestTotal: 151017,
    rank: "1.75%",
    medals: { crown: 24, shield: 9 }, // 22→24: 08/28 and this rotation both crowned
    rooms: [
      {
        room: 1,
        boss: { name: "Kusarikku", slug: "kusarikku", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Fire", "Electric"],
        specialty: "Armorer",
        resistance: ["Ice"],
        gimmick:
          "Attribute Anomaly DMG taken is cut 40%. A Defensive Assist against Rift Assault stacks Exposed (a Stun adds 2; ×4, 30s) — each stack raises Laceration DMG taken 10%, and only Armorer agents deal Laceration.",
        buff: {
          name: "Gleaming Frost",
          slug: "atk",
          desc: "Attack-specialty Agents deal +20% Ice DMG. Agent CRIT DMG +30%. Hitting a Stunned enemy raises its Stun DMG Multiplier a further 20% for 20s.",
        },
        pips: 3,
        // Three runs: Sharp Rupture 31,533 (26,533 + 5,000) → 33,817 (28,817 + 5,000, same
        // buff, rotation polish) → Gleaming Frost 37,325. Combat record on the keeper: Cissia
        // 46.5% DMG / 66.7% Daze, Seed 51.3% DMG (up from 44% under Sharp Rupture — she's the
        // one whose kit lives on CRIT DMG), Astra 1.6%. Best-ever room in a specialty A.
        // doesn't own.
        scores: { total: 37325, damage: 32325, performance: 5000 },
        team: [
          { slug: "cissia", name: "Cissia" },
          { slug: "seed", name: "Seed" },
          { slug: "astra", name: "Astra Yao" },
        ],
        bangboo: { name: "Plugboo", slug: "plugboo" },
      },
      {
        room: 2,
        boss: { name: "Girtablullu - Stagnant Aberrant", slug: "girtablullustagnantaberrant", level: 70 },
        timeLimit: "03m 00s",
        recommended: [],
        specialty: "Anomaly",
        resistance: [],
        gimmick:
          "Each Attribute Anomaly stacks a matching Blight Mark (30s, ×2) — every stack raises Attribute Anomaly DMG taken 8% and Corruptive Barrier DMG taken 8%; inflicting Impaired or Shutdown grants the squad +60 Anomaly Proficiency for 30s.",
        buff: {
          name: "Cinders of Corrosion",
          slug: "element",
          desc: "2/3 Anomaly-specialty Agents grant the squad +20/+60 Anomaly Proficiency and +10%/+20% Anomaly Buildup Rate. Inflicting an Attribute Anomaly cuts the enemy's DEF 10% for 10s.",
        },
        pips: 3,
        killed: true, // FOURTH consecutive rotation the Blight trio killed him (08/01, 08/13, 08/28, 09/11)
        // Cinders is a straight downgrade from United Strength (+60 AP vs +70, buildup rate
        // instead of +25% anomaly DMG, DEF −10% instead of all-RES −15%) and it changed
        // nothing. Combat record: Jane 17% DMG / 65.1% anomaly buildup — she is the Blight
        // Mark engine, not a carry; Velina MVP at 39.9% DMG / 38.3% Daze / 32.7% buildup;
        // Remielle 42.9% DMG with zero buildup of her own.
        scores: { total: 65000, damage: 60000, performance: 5000 },
        team: [
          { slug: "remielledan", name: "Remielle Dan" },
          { slug: "janedoe", name: "Jane Doe" },
          { slug: "velina", name: "Velina" },
        ],
        bangboo: { name: "Ariel", slug: "ariel" },
      },
      {
        room: 3,
        boss: { name: "Ye Shiyuan the Thrall", slug: "yeshiyuanthethrall", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Ice", "Physical", "Wind"],
        specialty: "Stun",
        resistance: ["Electric"],
        gimmick:
          "As Sobek and the Thrall alternate turns, the Thrall stacks Contract (+15% Anomaly Buildup RES each) and Self-Sacrifice (+10% Stun DMG Multiplier each), up to 3; stunned, he takes +50% CRIT DMG.",
        buff: {
          name: "Gleaming Frost",
          slug: "atk",
          desc: "Attack-specialty Agents deal +20% Ice DMG. Agent CRIT DMG +30%. Hitting a Stunned enemy raises its Stun DMG Multiplier a further 20% for 20s.",
        },
        pips: 3,
        // 488 damage under Ye Shunguang's own 08/13 record on this boss (44,180 with Frost
        // Reins — ATK +25% / stun mult +40% vs Gleaming Frost's CRIT DMG +30% / stun mult
        // +20%; the Ice line misses her either way, Honed Edge counts as Physical). 92.7% of
        // the damage, Dialyn 66.4% of the daze, perfect performance. 23 points short of
        // passing 08/28 — the points came from Room 1 instead.
        scores: { total: 48692, damage: 43692, performance: 5000 },
        team: [
          { slug: "yeshunguang", name: "Ye Shunguang" },
          { slug: "dialyn", name: "Dialyn" },
          { slug: "sunna", name: "Sunna" },
        ],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
    ],
    // Adversity — A.'s gut over Clio's draft, again. The coach drafted the Electric crit trio
    // (boss weak to Electric, resists Physical); A. re-ran "last cycle's Encore team" — the
    // 08/28 Adversity squad, Remielle/Aria/Velina + Ultra Jake — on a matchup that is neutral
    // for Lumiflux/Ether/Wind, and cleared all three targets at 32,942: above 08/28's 32,386
    // on this node, under Dynasty's 34,853. Lesson filed: the strongest PROVEN shell on a
    // neutral matchup beats a weaker shell that happens to be on-element. Fourth Adversity
    // crown (plate reads ♛4 · 32942). Buff = Cinders of Corrosion — A.: "Adversity carries
    // over the same buffs as Trial mode" (one pool per rotation, free pick per room).
    //
    // Sourcing: the room card (2026-09-11) carries the split, chips, Enemy Details and the
    // buff icon — the post-run result detail was closed before capture and can't be reopened.
    // Enemy Details cut off mid-sentence at "the Stun…"; the tail ("DMG Multiplier increases
    // by 20%") and the performance rules (Defensive Assist during Misty Veil 1,500 · Shutdown
    // on the Control Skill 2,000 · cap 5,000) are Game8's wording. No wiki render for the
    // Integrated variant → the room reuses the Phaethon `scorchedhorizon` slug, same as
    // Integrated Girtablullu did on Angelfall.
    adversity: {
      bestTotal: 32942,
      rank: "15%",
      medals: { crown: 4 },
      room: {
        room: 4,
        label: "Adversity Mode",
        boss: { name: "Integrated - Scorched Horizon", slug: "scorchedhorizon", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Electric"],
        resistance: ["Physical"],
        targets: ADVERSITY_TARGETS,
        gimmick:
          "Impaired or Shutdown grants the squad +40% Sharp DMG for 60s (Armorer-only damage — dead weight for this squad). Hits on a non-Stunned target deal +15% Daze; while Stunned, its Stun DMG Multiplier +20%. Defensive Assists during Misty Veil and a Control-Skill Shutdown bank the Performance Points.",
        buff: {
          name: "Cinders of Corrosion",
          slug: "element",
          desc: "2/3 Anomaly-specialty Agents grant the squad +20/+60 Anomaly Proficiency and +10%/+20% Anomaly Buildup Rate. Inflicting an Attribute Anomaly cuts the enemy's DEF 10% for 10s.",
        },
        pips: 3,
        scores: { total: 32942, damage: 27942, performance: 5000 },
        team: [
          { slug: "remielledan", name: "Remielle Dan" },
          { slug: "aria", name: "Aria" },
          { slug: "velina", name: "Velina" },
        ],
        bangboo: { name: "Ultra Jake", slug: "ultrajet" },
      },
    },
  },
  // 08/13 rotation — authored 2026-08-15 from A.'s screenshots, the night it happened.
  //
  // Named for the record, Angelfall-style (the name is A.'s to veto): 157,923 is the new
  // all-time rotation best, +2,462 over Angelfall's 155,461, with a PERFECT 5,000-performance
  // sweep across all three targets — the second sweep ever, back-to-back with Angelfall's
  // first. "Regime change" was 08/01; this is the dynasty.
  //
  // The story: Target 2 and 3 were won with "The Andres Line" (无脑E) — the Enlightened Mind
  // entry-cycling rotation A. invented mid-fight ON THIS CYCLE against the entire published
  // consensus, then A/B-verified across DA and Shiyu inside 24 hours (receipts:
  // Claude Space/research/ysg-m2-rotation-receipts.md). Target 3's road to the record ran
  // 40,237 → 41,267 (FOURTEEN points short of the record) → 43,357 → 43,743 across four runs
  // in one evening. Target 1 is A.-confirmed literally identical to Angelfall's — same buff,
  // same shell, same enemy details — and the Blight trio capped it again like a standing
  // appointment.
  //
  // Sourcing: scores/pips/attributes/specialties/resistances/buff text screenshot-exact
  // (enemy-intel + result screens, 2026-08-15). Date is cadence-derived from Angelfall's
  // wiki-confirmed 08/13 03:59 end — this cycle's own wiki page unverified. Rank + medals
  // were captured on the 151,799 board BEFORE the last two Target re-runs (+6,124), so 2.89%
  // is a floor — refresh from the next result screen. Target 2's Enemy Details also carried a
  // cut-off "3 Defensive Assists" clause not captured in the gimmick line below.
  {
    id: "da-dynasty-2026-08",
    label: "Dynasty Rotation",
    date: "2026-08-13",
    bestTotal: 157923,
    rank: "2.89%",
    medals: { crown: 22, shield: 9 }, // 21→22: this rotation crowned
    rooms: [
      {
        room: 1,
        boss: { name: "Girtablullu - Stagnant Aberrant", slug: "girtablullu", level: 70 },
        timeLimit: "03m 00s",
        recommended: [],
        specialty: "Anomaly",
        resistance: [],
        gimmick:
          "Each Attribute Anomaly stacks a matching Blight Mark (30s, ×2) — every stack raises Attribute Anomaly DMG taken 8% and Corruptive Barrier DMG taken 8%; inflicting Impaired or Shutdown grants the squad +60 Anomaly Proficiency for 30s.",
        buff: {
          name: "United Strength",
          slug: "element",
          desc: "2/3 Anomaly-specialty Agents grant the squad +30/+70 Anomaly Proficiency and +10%/+25% Attribute Anomaly DMG. Inflicting an Attribute Anomaly cuts the enemy's All-Attribute RES 15% for 10s.",
        },
        pips: 3,
        killed: true, // second consecutive rotation the Blight trio killed him — cap, again
        scores: { total: 65000, damage: 60000, performance: 5000 },
        team: [
          { slug: "remielledan", name: "Remielle Dan" },
          { slug: "janedoe", name: "Jane Doe" },
          { slug: "velina", name: "Velina" },
        ],
        bangboo: { name: "Ariel", slug: "ariel" },
      },
      {
        room: 2,
        boss: { name: "Ye Shiyuan the Thrall", slug: "yeshiyuanthethrall", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Ice", "Physical", "Wind"],
        specialty: "Stun",
        resistance: ["Electric"],
        gimmick:
          "As Sobek and the Thrall alternate turns, the Thrall stacks Contract (+15% Anomaly Buildup RES each) and Self-Sacrifice, up to 3; stunned, he takes +50% CRIT DMG.",
        buff: {
          name: "Frost Reins",
          slug: "atk",
          desc: "Attack-specialty Agent ATK +25%; their Basic Attacks, EX Specials, and Chain Attacks ignore 30% of the target's Ice RES and Ether RES. Hitting a Stunned enemy raises its Stun DMG Multiplier 40% for 5s (repeat triggers reset the duration).",
        },
        pips: 3,
        // 46,562 was the run that BIRTHED the Andres Line (the brainless-E revelation); the
        // 49,180 keeper is the refined hybrid — Ye Shunguang's best room ever bar one, vs her
        // own brother, in a stun-shill room with a stun-less team and a perfect performance.
        scores: { total: 49180, damage: 44180, performance: 5000 },
        team: [
          { slug: "yeshunguang", name: "Ye Shunguang" },
          { slug: "dialyn", name: "Dialyn" },
          { slug: "sunna", name: "Sunna" },
        ],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
      {
        room: 3,
        boss: { name: "Miasma Priest", slug: "miasmapriest", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Ether"],
        specialty: "Rupture",
        resistance: ["Ice"],
        gimmick:
          "Each phase switch stacks +10% Anomaly Buildup RES and +30% CRIT DMG taken on the Priest (×2), cleared when his Miasmic Shield breaks — the payout window keeps hiding behind shield phases.",
        buff: {
          name: "Breakthrough",
          slug: "ruin",
          desc: "Rupture-specialty Agent Sheer DMG +15%, and they reduce the Miasma Shield 30% faster. While in an Ether Veil, Agent Ether DMG +25%, and hitting an enemy raises its Stun DMG Multiplier 25% for 10s (repeat triggers reset the duration).",
        },
        pips: 3,
        // Four runs in one evening: 40,237 → 41,267 (14 short of the record — the cruelest
        // number in the log) → 43,357 (record broken, 4,000 perf) → 43,743 keeper, buying the
        // perfect performance BACK while gaining another +386. A love-letter Rupture buff and
        // the Priest still made Yixuan earn every tick of it.
        scores: { total: 43743, damage: 38743, performance: 5000 },
        team: [
          { slug: "yixuan", name: "Yixuan" },
          { slug: "jufufu", name: "Ju Fufu" },
          { slug: "lucia", name: "Lucia" },
        ],
        bangboo: { name: "Belion", slug: "belion" },
      },
    ],
    // Dynasty's Adversity node, screenshots landed 2026-08-15 mid-commit (A.'s timing).
    // Second crowned badge (1→2). Aria takes Jane Doe's slot from the Angelfall squad.
    //
    // ⚠️ SPLIT MISMATCH: the board + badge plate both read best 34,853, but the detail
    // panel A. captured reads 34,227 (29,227 + 5,000) — the tonight-shaped explanation is a
    // re-run AFTER the detail screenshot. `bestTotal` carries the board truth; the room's
    // scores carry the only split we have. True up damage/performance from a fresh detail
    // panel next time the mode is open.
    adversity: {
      bestTotal: 34853,
      rank: "8.30%",
      medals: { crown: 2 },
      room: {
        room: 4,
        label: "Adversity Mode",
        boss: { name: "Sanguine Sweeper", tag: "Rewritten", slug: "rewrittensanguinesweeper", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Ice"],
        resistance: ["Physical"],
        targets: ADVERSITY_TARGETS,
        // The Enemy Details block truncated mid-sentence after "Upon triggering a special
        // stagger, the whole squad's..." — the visible Shutdown clause is complete, the
        // stagger clause is not captured.
        gimmick:
          "Landing Shutdown cuts the enemy's All-Attribute RES 10% and grants Attack-specialty Agents +20% ATK, +25% PEN Ratio, and +60% Ice and Ether CRIT DMG; special staggers grant a further squad-wide bonus.",
        buff: {
          name: "United Strength",
          slug: "element",
          desc: "2/3 Anomaly-specialty Agents grant the squad +30/+70 Anomaly Proficiency and +10%/+25% Attribute Anomaly DMG. Inflicting an Attribute Anomaly cuts the enemy's All-Attribute RES 15% for 10s.",
        },
        pips: 3,
        scores: { total: 34227, damage: 29227, performance: 5000 },
        team: [
          { slug: "remielledan", name: "Remielle Dan" },
          { slug: "aria", name: "Aria" },
          { slug: "velina", name: "Velina" },
        ],
        bangboo: { name: "Ariel", slug: "ariel" },
      },
    },
  },
  // 07/29 rotation — Version 3.1 "The Long Goodbye". The patch reset the mode MID-CADENCE:
  // it superseded the 07/17 cycle on 07/29 05:59, twelve days in, not the fourteen the cadence
  // implied. 3.1 also renamed the three targets "Trial Mode" and added a separately-scored
  // Adversity Mode alongside them (see AssaultAdversity).
  //
  // Named for the kill, not the boss — A.'s call, and it earns it. Remielle Dan came home on
  // 07/29 and five days later put Girtablullu on the floor: the first boss DEATH in the whole
  // log. A kill maxes the damage score at DAMAGE_MAX, so Target 1 reads a perfect 65,000.
  // Two more firsts: 155,461 is a ~22k rotation PB (old best 133,373) and 1.59% is the best
  // ranking ever (old best 1.81%). All three targets were led by a Void Hunter — Remielle,
  // Miyabi, Ye Shunguang, three of the four we own, one per room.
  //
  // Sourcing note: A.'s screenshots are PRIMARY here. The fandom page's Stage Details block
  // reads "Weakness: None" on every challenge, but that field is NOT the in-game Recommended
  // Attributes row — the wiki carries real weaknesses as enemy-card icons instead. Target 1
  // genuinely is None; Targets 2 and 3 are not. Use the wiki for buff/mechanic prose only.
  {
    id: "da-angelfall-2026-07",
    label: "Angelfall Rotation",
    date: "2026-07-29", // runs 07/29 10:00 UTC+8 → 08/13 03:59 server time (fandom wiki)
    bestTotal: 155461,
    rank: "1.59%",
    medals: { crown: 21, shield: 9 }, // 20→21: this rotation crowned
    rooms: [
      {
        room: 1,
        boss: { name: "Girtablullu - Stagnant Aberrant", slug: "girtablullu", level: 70 },
        timeLimit: "03m 00s",
        recommended: [], // screen reads "None" — this one really is attribute-agnostic
        specialty: "Anomaly",
        resistance: [],
        gimmick:
          "Each Attribute Anomaly stacks a matching Blight Mark (30s, ×2) — every stack raises Attribute Anomaly DMG taken 8% and Corruptive Barrier DMG taken 8%; inflicting Impaired or Shutdown grants the squad +60 Anomaly Proficiency for 30s.",
        buff: {
          name: "United Strength",
          slug: "element",
          desc: "2/3 Anomaly-specialty Agents grant the squad +30/+70 Anomaly Proficiency and +10%/+25% Attribute Anomaly DMG. Inflicting an Attribute Anomaly cuts the enemy's All-Attribute RES 15% for 10s.",
        },
        pips: 3,
        killed: true, // the boss DIED — damage maxed, hence the exactly-round 65,000
        scores: { total: 65000, damage: 60000, performance: 5000 },
        team: [
          { slug: "remielledan", name: "Remielle Dan" },
          { slug: "janedoe", name: "Jane Doe" },
          { slug: "velina", name: "Velina" },
        ],
        bangboo: { name: "Ariel", slug: "ariel" },
      },
      {
        room: 2,
        boss: { name: "Dead End Butcher", tag: "Notorious", slug: "notoriousdeadendbutcher", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Ice", "Ether"],
        resistance: [],
        gimmick:
          "Attribute Anomaly deals +50% DMG to boss enemies. In its Ether Enhanced state the Butcher takes 15% less DMG and 30% less Daze — triggering Disorder forces it out immediately, and each Disorder banks 300 Performance Points (cap 5,000).",
        buff: {
          name: "Sneak Attack",
          slug: "atk",
          desc: "Agent ATK +10%, Anomaly Proficiency +30, CRIT DMG +40%. Inflicting an Attribute Anomaly cuts the enemy's DEF 10% for 10s.",
        },
        pips: 3,
        scores: { total: 40653, damage: 35653, performance: 5000 },
        team: [
          { slug: "miyabi", name: "Miyabi" },
          { slug: "nangongyu", name: "Nangong Yu" },
          { slug: "astra", name: "Astra Yao" },
        ],
        bangboo: { name: "Biggest Fan", slug: "biggestfan" },
      },
      {
        room: 3,
        boss: { name: "Unknown Corruption Complex", slug: "complexcorrupted", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Electric", "Ether"],
        resistance: [],
        gimmick:
          "Enough DMG to the boss's legs triggers Impaired; breaking them restores 1,000 Decibels and stacks Disintegration (20s, ×4), each stack adding +25% CRIT DMG on hit. Each successful impair banks 800 Performance Points (cap 5,000).",
        buff: {
          name: "Heartcrusher",
          slug: "atk", // same archetype icon as Sneak Attack — correct, the game reuses it
          desc: "Agent CRIT DMG +30%. Attack-specialty Agents gain +10% ATK and +30% Basic Attack DMG, and their Basic Attacks ignore 15% of enemy DEF.",
        },
        pips: 3,
        // A. ran the in-element Seed/Cissia/Astra shell first for ~40k, then threw the
        // off-element Ye Shunguang Void Hunter shell at it and beat the Electric team outright.
        // 49,808 also breaks that shell's own all-time room record (48,170 vs Pompey, 07/17).
        scores: { total: 49808, damage: 44808, performance: 5000 },
        team: [
          { slug: "yeshunguang", name: "Ye Shunguang" },
          { slug: "dialyn", name: "Dialyn" },
          { slug: "sunna", name: "Sunna" },
        ],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
    ],
    // 3.1's separate "extra hard" node — its own board, so none of this touches bestTotal above.
    // A. 3-pipped it on the harder 10k/20k/30k ladder with the same squad that killed Target 1.
    // Its badge plate differs from Trial's: one crowned badge (×1) and a second slot that shows
    // the best score rather than a second tally — hence no `shield`.
    adversity: {
      bestTotal: 34308,
      rank: "7.54%",
      medals: { crown: 1 },
      room: {
        room: 4, // keeps the anchor id unique; `label` suppresses the "Target 4" header + watermark
        label: "Adversity Mode",
        boss: { name: "Integrated - Girtablullu", slug: "girtablullu", level: 70 },
        timeLimit: "03m 00s",
        recommended: [],
        resistance: [],
        targets: ADVERSITY_TARGETS,
        gimmick:
          "Every Agent hit stacks 1 Dissonance (max 1/s per Agent); at 10 the stacks clear and the boss enters Dissonant — +40% Attribute Anomaly DMG taken for 10s. Inflicting an Attribute Anomaly grants the squad Transmutation (+15% DMG dealt, +20 Anomaly Proficiency, 10s). Parries, Chain Parries and a fast Corruptive Barrier break bank Performance Points (cap 5,000).",
        buff: {
          name: "United Strength",
          slug: "element",
          desc: "2/3 Anomaly-specialty Agents grant the squad +30/+70 Anomaly Proficiency and +10%/+25% Attribute Anomaly DMG. Inflicting an Attribute Anomaly cuts the enemy's All-Attribute RES 15% for 10s.",
        },
        pips: 3,
        // ⚠️ UNVERIFIED: the Damage meter on this card scales against the Trial DAMAGE_MAX
        // (60,000) because Adversity's own kill-zone has never been observed. Its goalposts are
        // 1.5× Trial's, so its real ceiling is plausibly higher — meaning this bar may understate
        // how close the run got. Confirm the first time a kill lands here, then either give the
        // room its own ceiling or leave it. Nothing else depends on the number.
        scores: { total: 34308, damage: 29308, performance: 5000 },
        team: [
          { slug: "remielledan", name: "Remielle Dan" },
          { slug: "janedoe", name: "Jane Doe" },
          { slug: "velina", name: "Velina" },
        ],
        bangboo: { name: "Ariel", slug: "ariel" },
      },
    },
  },
  // 07/17 rotation, authored from A.'s screenshots 2026-07-17 (day one — the fandom wiki page
  // for this cycle doesn't exist yet, so screenshots are the primary source this time; the boss
  // text was cross-verified word-for-word against the 05/08 page, which unmasks "???" as
  // Phaethon). Scorched Horizon headlines again after 05/08 — hence the "II".
  {
    id: "da-scorchedhorizon-2026-07",
    label: "Scorched Horizon Rotation II",
    // ran 07/17 04:00 → 07/29 05:59, NOT the 07/31 the 14-day cadence implied: Version 3.1
    // dropped on 07/29 and cut the rotation short (wiki-confirmed 2026-08-01). The cadence is
    // not a reliable date oracle across a version boundary — read the rotation's wiki page.
    date: "2026-07-17",
    bestTotal: 129122,
    rank: "2.34%",
    medals: { crown: 20, shield: 9 }, // 18→20: both cycles logged 2026-07-17 crowned
    rooms: [
      {
        room: 1,
        boss: { name: "??? of the Scorched Horizon", slug: "scorchedhorizon", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Wind", "Ice"],
        specialty: "Anomaly",
        resistance: ["Physical"],
        gimmick:
          "Gale Scorcher grants 5 stacks of Into Flames — each is +10% DMG dealt and −25% CRIT DMG taken; every Anomaly inflicted strips a stack and raises Abloom DMG taken 10% for 15s (stacks ×3).",
        buff: {
          name: "Deconstruction",
          slug: "element",
          desc: "Agent Anomaly Proficiency +45. Inflicting an Attribute Anomaly cuts the enemy's DEF 10% for 10s; triggering Disorder cuts an additional 15% for 10s.",
        },
        pips: 3,
        scores: { total: 33191, damage: 28691, performance: 4500 },
        team: [
          { slug: "miyabi", name: "Miyabi" },
          { slug: "nangongyu", name: "Nangong Yu" },
          { slug: "astra", name: "Astra Yao" },
        ],
        bangboo: { name: "BaddieBoo", slug: "baddieboo" },
      },
      {
        room: 2,
        boss: { name: "Pompey", tag: "Notorious", slug: "notoriouspompey", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Fire"],
        resistance: ["Electric"],
        gimmick:
          "Defensive Assists and Chain Attacks each apply a 20s stack of Weakening (durations tracked separately) — Agent CRIT DMG +15% per stack on the target.",
        buff: {
          name: "Oblivion",
          slug: "atk",
          desc: "Agent Daze +20%; Ultimates and Chain Attacks ignore 30% of the enemy's All-Attribute RES. After a Chain Attack, squad ATK +10% and CRIT DMG +15% for 20s (stacks ×3).",
        },
        pips: 3,
        scores: { total: 48170, damage: 46770, performance: 1400 },
        team: [
          { slug: "yeshunguang", name: "Ye Shunguang" },
          { slug: "dialyn", name: "Dialyn" },
          { slug: "sunna", name: "Sunna" },
        ],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
      {
        room: 3,
        boss: { name: "Miasmic Fiend - Unfathomable", slug: "miasmicfiend", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Physical", "Ether"],
        specialty: "Anomaly",
        resistance: ["Fire"],
        gimmick:
          "Each Attribute Anomaly stacks +8% Anomaly DMG taken (×6); casting Miasmic Shield consumes the stacks, each raising the shield's reduction efficiency 2.5%.",
        buff: {
          name: "Frostbite Breath",
          slug: "element",
          desc: "Agent Wind and Ice DMG +20%, Anomaly Proficiency +20. Inflicting an Attribute Anomaly cuts the enemy's All-DMG RES 10% and raises the squad's Attribute Anomaly DMG 10% for 15s.",
        },
        pips: 3,
        scores: { total: 47761, damage: 42761, performance: 5000 },
        team: [
          { slug: "janedoe", name: "Jane Doe" },
          { slug: "velina", name: "Velina" },
          { slug: "yuzuha", name: "Yuzuha" },
        ],
        bangboo: { name: "Ultra Jake", slug: "ultrajet" },
      },
    ],
  },
  {
    id: "da-girtablullu-2026-06",
    label: "Girtablullu Rotation",
    date: "2026-06-19", // runs 06/19 04:00 → 07/03 03:59 server time (fandom wiki)
    bestTotal: 133373,
    rank: "2.47%",
    medals: { crown: 18, shield: 9 },
    rooms: [
      {
        room: 1,
        boss: { name: "Girtablullu", slug: "girtablullu", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Wind"],
        specialty: "Anomaly",
        resistance: [],
        gimmick:
          "Each Anomaly inflicted stacks Shadow — the boss takes +7.5% Anomaly DMG and +5% Vortex DMG per stack, up to 3.",
        buff: {
          name: "Northern Wind",
          slug: "element",
          desc: "Agent ATK +10%. Inflicting Vortex raises the squad's ATK +5% and Anomaly Proficiency +10 for 15s (stacks ×3). Wind/Ice Anomalies cut the enemy's DEF 10% for 20s.",
        },
        pips: 3,
        scores: { total: 47282, damage: 42282, performance: 5000 },
        team: [
          { slug: "aria", name: "Aria" },
          { slug: "velina", name: "Velina" },
          { slug: "yuzuha", name: "Yuzuha" },
        ],
        bangboo: { name: "Ultra Jake", slug: "ultrajet" },
      },
      {
        room: 2,
        boss: { name: "Marionette", tag: "Notorious", slug: "notoriousmarionette", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Ice", "Ether"],
        resistance: [],
        gimmick:
          "Boss DMG +25%; destroying a clone (or stunning the main body) stacks On Thin Ice — each cuts boss DMG 5% and raises its Ice/Ether DMG taken 10%.",
        buff: {
          name: "Shatter",
          slug: "ruin",
          desc: "Agent Sheer DMG +20%, HP +15%. After an EX Special, Rupture agents deal +40% CRIT DMG and their EX Special/Ultimate ignore 15% of enemy Physical and Ether RES for 15s.",
        },
        pips: 3,
        scores: { total: 45086, damage: 40886, performance: 4200 },
        team: [
          { slug: "yixuan", name: "Yixuan" },
          { slug: "jufufu", name: "Ju Fufu" },
          { slug: "lucia", name: "Lucia" },
        ],
        bangboo: { name: "Belion", slug: "belion" },
      },
      {
        room: 3,
        boss: { name: "Ye Shiyuan the Thrall", slug: "yeshiyuanthethrall", level: 70 },
        timeLimit: "03m 00s",
        recommended: ["Ice", "Physical", "Wind"],
        specialty: "Stun",
        resistance: ["Electric"],
        gimmick:
          "As Sobek and the Thrall alternate turns, the Thrall stacks Contract (+15% Anomaly Buildup RES each) and Self-Sacrifice, up to 3; stunned, he takes +50% CRIT DMG.",
        buff: {
          name: "Onslaught",
          slug: "atk",
          desc: "Attack agents' Ether and Ice DMG +35%. Basic Attacks and Ultimates deal +20% DMG ignoring 10% DEF. After a Chain or EX Special, CRIT DMG +45% for 20s.",
        },
        pips: 3,
        scores: { total: 41005, damage: 36005, performance: 5000 },
        team: [
          { slug: "yeshunguang", name: "Ye Shunguang" },
          { slug: "dialyn", name: "Dialyn" },
          { slug: "sunna", name: "Sunna" },
        ],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
    ],
  },
];

// One target row on a history card — the in-game history screen shows boss + pips + team + score
// per target, so (unlike Shiyu's history, which drops enemy data) we keep the full row.
export interface AssaultHistoryTarget {
  boss: string; // display name as the history card shows it, e.g. "Discordant Solo - ???"
  // -> /assets/bosses/<slug>.webp — the in-game target-rail head banner (staged by
  // stage-assault.py). Optional: unmapped bosses just render without a mugshot.
  bossSlug?: string;
  score: number;
  pips: number; // 0–3
  team: AssaultMember[];
  bangboo?: { name: string; slug: string };
}

// Adversity Mode on a history card (3.1+ rotations): the same row shape as a target plus its
// own percentile. It is scored APART from the trio — never folded into `score` or `pips`.
export interface AssaultHistoryAdversity extends AssaultHistoryTarget {
  rank: string;
}

// A compact history entry — demoted full cycles + the pre-editorial scorebook below.
export interface AssaultHistoryEntry {
  id: string;
  date: string; // cycle unlock date, YYYY-MM-DD
  label: string; // our rotation name (headline = first target's boss)
  score: number;
  rank: string;
  pips: number; // of 9
  targets?: AssaultHistoryTarget[]; // per-target rows, in target order
  adversity?: AssaultHistoryAdversity; // the separate hard node, when the rotation had one
}

// Pre-editorial scorebook (A.'s in-game history screen + compiled rosters, 2026-07-01).
// 14-day cadence, every target 3-pipped across all five rotations. NB: A.'s notes said
// "05/28" for one cycle — the screenshot reads 05/08 Unlocked and the cadence + team match
// confirm it, so 05/08 is canon. Per-cycle score sums verified against Best Total, all five.
const HISTORY: AssaultHistoryEntry[] = [
  // 11/20 and 11/06 cycles, authored history-direct 2026-12-08 from A.'s two in-game history cards
  // (neither was logged live). History screens carry no room specs, buffs, dmg/perf split or
  // Adversity node, so none are recorded (unknown, not absent). Lineups matched portrait-by-portrait
  // against the endgame + bangboo asset sheets (pixel match first, eyes second); each cycle's three
  // room scores sum to its Best Total exactly. Labels follow the house rule: headline = first
  // target's boss, a repeat headline gets a numeral (Blasphemer also led 10/23).
  // Receipts: the Blight trio's Phoenix-era shape (Remielle/Phoenix/Velina) took Scorched Horizon
  // to 59,721 on 11/20, 967 under Remielle/Aria/Velina's 60,688 (10/09), and the Blasphemer to
  // 54,968 on 11/06, 1,800 under its own 56,768 from 10/23. Infernal Revenant: Cissia/Seed/Astra
  // 38,006 (11/20) beat the Miyabi core's 34,055 (11/06) and 32,859 (10/09). Kusarikku fell to
  // 29,299 under the Shungus core, well off its 42,041 there on 10/09 (buffs unknown, so no verdict).
  {
    id: "da-infernalrevenant-2026-11", date: "2026-11-20", label: "Infernal Revenant Rotation", score: 127026, rank: "3.50%", pips: 9,
    targets: [
      {
        boss: "Infernal Revenant", score: 38006, pips: 3,
        team: [{ slug: "cissia", name: "Cissia" }, { slug: "seed", name: "Seed" }, { slug: "astra", name: "Astra Yao" }],
        bangboo: { name: "Plugboo", slug: "plugboo" },
      },
      {
        boss: "Kusarikku", bossSlug: "kusarikku", score: 29299, pips: 3,
        team: [{ slug: "yeshunguang", name: "Ye Shunguang" }, { slug: "dialyn", name: "Dialyn" }, { slug: "sunna", name: "Sunna" }],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
      {
        boss: "??? of the Scorched Horizon", bossSlug: "scorchedhorizon", score: 59721, pips: 3,
        team: [{ slug: "remielledan", name: "Remielle Dan" }, { slug: "phoenix", name: "Phoenix" }, { slug: "velina", name: "Velina" }],
        bangboo: { name: "Ultra Jake", slug: "ultrajet" },
      },
    ],
  },
  {
    id: "da-blasphemer-ii-2026-11", date: "2026-11-06", label: "Blasphemer Rotation II", score: 128491, rank: "3.53%", pips: 9,
    targets: [
      {
        boss: "Blasphemer", score: 54968, pips: 3,
        team: [{ slug: "phoenix", name: "Phoenix" }, { slug: "velina", name: "Velina" }, { slug: "remielledan", name: "Remielle Dan" }],
        bangboo: { name: "Ariel", slug: "ariel" },
      },
      {
        boss: "Infernal Revenant", score: 34055, pips: 3,
        team: [{ slug: "miyabi", name: "Miyabi" }, { slug: "nangongyu", name: "Nangong Yu" }, { slug: "astra", name: "Astra Yao" }],
        bangboo: { name: "Biggest Fan", slug: "biggestfan" },
      },
      {
        boss: "Autonomous Assault Unit - Typhon Destroyer", score: 39468, pips: 3,
        team: [{ slug: "yeshunguang", name: "Ye Shunguang" }, { slug: "dialyn", name: "Dialyn" }, { slug: "sunna", name: "Sunna" }],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
    ],
  },
  // 10/09 cycle, authored history-direct 2026-10-23 from A.'s two history cards — we forgot to
  // log it live, and history screens carry no room specs, buffs or dmg/perf split, so none are
  // recorded (unknown, not absent). Lineups matched face-by-face against the endgame + bangboo
  // asset sheets; room scores sum to Best Total exactly. Third Scorched Horizon headline, hence
  // the "III". Receipts: the Shungus core moved onto Kusarikku for 42,041 — +4,716 over Cissia/
  // Seed/Astra's best there (37,325, 09/11); Remielle/Aria/Velina took Scorched Horizon to 60,688
  // vs Miyabi core's 33,191 on 07/17. Infernal Revenant is a first sighting (no mugshot staged)
  // and the weakest room at 32,859. Adversity = Phoenix's first recorded run, re-run the night
  // she was pulled and built (B, 57%): Phoenix in Jane's slot on Integrated - Girtablullu,
  // 30,309 at 21% — 3,999 under the Jane trio's 34,308 on 07/29. n=1 and buffs unknown, so a
  // fresh-build data point, not a verdict.
  {
    id: "da-scorchedhorizon-2026-10", date: "2026-10-09", label: "Scorched Horizon Rotation III", score: 135588, rank: "3.10%", pips: 9,
    targets: [
      {
        boss: "??? of the Scorched Horizon", bossSlug: "scorchedhorizon", score: 60688, pips: 3,
        team: [{ slug: "remielledan", name: "Remielle Dan" }, { slug: "aria", name: "Aria" }, { slug: "velina", name: "Velina" }],
        bangboo: { name: "Ariel", slug: "ariel" },
      },
      {
        boss: "Infernal Revenant", score: 32859, pips: 3,
        team: [{ slug: "miyabi", name: "Miyabi" }, { slug: "nangongyu", name: "Nangong Yu" }, { slug: "yuzuha", name: "Yuzuha" }],
        bangboo: { name: "Biggest Fan", slug: "biggestfan" },
      },
      {
        boss: "Kusarikku", bossSlug: "kusarikku", score: 42041, pips: 3,
        team: [{ slug: "yeshunguang", name: "Ye Shunguang" }, { slug: "dialyn", name: "Dialyn" }, { slug: "sunna", name: "Sunna" }],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
    ],
    adversity: {
      boss: "Integrated - Girtablullu", bossSlug: "girtablullu", score: 30309, rank: "21%", pips: 3,
      team: [{ slug: "remielledan", name: "Remielle Dan" }, { slug: "phoenix", name: "Phoenix" }, { slug: "velina", name: "Velina" }],
      bangboo: { name: "Ariel", slug: "ariel" },
    },
  },
  // 08/28 cycle, authored history-direct 2026-09-11 from A.'s two result screens (the 09/11
  // reset had already superseded it, so — like 07/03 — it skips the marquee). Dead End Butcher
  // headlines for the second time since 05/22, hence the "II". Buffs aren't on the history
  // screen and A. didn't keep them; lineups are his ("Miyabi core / Blight trio / Shungus
  // core"), bangboos matched against the result thumbnails + the bangboo asset sheet.
  // 147,531 is the account's third-highest rotation total and 2.19% its third-best percentile;
  // Girtablullu capped 65,000 for the THIRD consecutive rotation. Adversity re-ran the 08/13
  // node (Rewritten Sanguine Sweeper) with Aria in for Jane: 32,386 at 12%.
  {
    id: "da-deadendbutcher-2026-08", date: "2026-08-28", label: "Dead End Butcher Rotation II", score: 147531, rank: "2.19%", pips: 9,
    targets: [
      {
        boss: "Dead End Butcher", bossSlug: "notoriousdeadendbutcher", score: 40279, pips: 3,
        team: [{ slug: "miyabi", name: "Miyabi" }, { slug: "nangongyu", name: "Nangong Yu" }, { slug: "astra", name: "Astra Yao" }],
        bangboo: { name: "Biggest Fan", slug: "biggestfan" },
      },
      {
        boss: "Girtablullu", bossSlug: "girtablullu", score: 65000, pips: 3,
        team: [{ slug: "remielledan", name: "Remielle Dan" }, { slug: "janedoe", name: "Jane Doe" }, { slug: "velina", name: "Velina" }],
        bangboo: { name: "Ariel", slug: "ariel" },
      },
      {
        boss: 'Primordial Nightmare - "The Creator"', bossSlug: "nineveh", score: 42252, pips: 3,
        team: [{ slug: "yeshunguang", name: "Ye Shunguang" }, { slug: "dialyn", name: "Dialyn" }, { slug: "sunna", name: "Sunna" }],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
    ],
    adversity: {
      boss: "Rewritten - Sanguine Sweeper", bossSlug: "sanguinesweeper", score: 32386, rank: "12%", pips: 3,
      team: [{ slug: "remielledan", name: "Remielle Dan" }, { slug: "aria", name: "Aria" }, { slug: "velina", name: "Velina" }],
      bangboo: { name: "Ultra Jake", slug: "ultrajet" },
    },
  },
  // 07/03 cycle, authored history-direct 2026-07-17 from A.'s result screen (the 07/17 reset
  // superseded it the same day, so it never needed the full marquee treatment). Girtablullu
  // headlines a second consecutive rotation — hence the "II".
  {
    id: "da-girtablullu-2026-07", date: "2026-07-03", label: "Girtablullu Rotation II", score: 128846, rank: "1.81%", pips: 9,
    targets: [
      {
        boss: "Girtablullu", bossSlug: "girtablullu", score: 46894, pips: 3,
        team: [{ slug: "janedoe", name: "Jane Doe" }, { slug: "velina", name: "Velina" }, { slug: "yuzuha", name: "Yuzuha" }],
        bangboo: { name: "Ultra Jake", slug: "ultrajet" },
      },
      {
        boss: 'Primordial Nightmare - "The Creator"', bossSlug: "nineveh", score: 46467, pips: 3,
        team: [{ slug: "yeshunguang", name: "Ye Shunguang" }, { slug: "dialyn", name: "Dialyn" }, { slug: "sunna", name: "Sunna" }],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
      {
        boss: "Ye Shiyuan the Thrall", bossSlug: "yeshiyuanthethrall", score: 35485, pips: 3,
        team: [{ slug: "yixuan", name: "Yixuan" }, { slug: "jufufu", name: "Ju Fufu" }, { slug: "lucia", name: "Lucia" }],
        bangboo: { name: "Belion", slug: "belion" },
      },
    ],
  },
  {
    id: "da-miasmicfiend-2026-06", date: "2026-06-05", label: "Miasmic Fiend Rotation", score: 117112, rank: "4.05%", pips: 9,
    targets: [
      {
        boss: "Miasmic Fiend - Unfathomable", bossSlug: "miasmicfiend", score: 42366, pips: 3,
        team: [{ slug: "janedoe", name: "Jane Doe" }, { slug: "velina", name: "Velina" }, { slug: "yuzuha", name: "Yuzuha" }],
        bangboo: { name: "Ultra Jake", slug: "ultrajet" },
      },
      {
        boss: "Ye Shiyuan the Thrall", bossSlug: "yeshiyuanthethrall", score: 38238, pips: 3,
        team: [{ slug: "yeshunguang", name: "Ye Shunguang" }, { slug: "dialyn", name: "Dialyn" }, { slug: "sunna", name: "Sunna" }],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
      {
        boss: "The Defiler", bossSlug: "isoldethedefiler", score: 36508, pips: 3,
        team: [{ slug: "seed", name: "Seed" }, { slug: "cissia", name: "Cissia" }, { slug: "astra", name: "Astra Yao" }],
        bangboo: { name: "Snap", slug: "snap" },
      },
    ],
  },
  {
    id: "da-deadendbutcher-2026-05", date: "2026-05-22", label: "Dead End Butcher Rotation", score: 97949, rank: "5.51%", pips: 9,
    targets: [
      {
        boss: "Notorious - Dead End Butcher", bossSlug: "notoriousdeadendbutcher", score: 31160, pips: 3,
        team: [{ slug: "miyabi", name: "Miyabi" }, { slug: "vivian", name: "Vivian" }, { slug: "astra", name: "Astra Yao" }],
        bangboo: { name: "Robin", slug: "robin" },
      },
      {
        boss: "Ye Shiyuan the Thrall", bossSlug: "yeshiyuanthethrall", score: 30295, pips: 3,
        team: [{ slug: "yidhari", name: "Yidhari" }, { slug: "dialyn", name: "Dialyn" }, { slug: "lucia", name: "Lucia" }],
        bangboo: { name: "Ms. Esme", slug: "msesme" },
      },
      {
        boss: "Discordant Solo - ???", bossSlug: "discordantsolo", score: 36494, pips: 3,
        team: [{ slug: "aria", name: "Aria" }, { slug: "nangongyu", name: "Nangong Yu" }, { slug: "yuzuha", name: "Yuzuha" }],
        bangboo: { name: "Biggest Fan", slug: "biggestfan" },
      },
    ],
  },
  {
    id: "da-scorchedhorizon-2026-05", date: "2026-05-08", label: "Scorched Horizon Rotation", score: 98817, rank: "7.78%", pips: 9,
    targets: [
      {
        boss: "??? of the Scorched Horizon", bossSlug: "scorchedhorizon", score: 32792, pips: 3,
        team: [{ slug: "miyabi", name: "Miyabi" }, { slug: "nangongyu", name: "Nangong Yu" }, { slug: "astra", name: "Astra Yao" }],
        bangboo: { name: "Robin", slug: "robin" },
      },
      {
        boss: "Wandering Hunter", bossSlug: "wanderinghunter", score: 32490, pips: 3,
        team: [{ slug: "yidhari", name: "Yidhari" }, { slug: "dialyn", name: "Dialyn" }, { slug: "lucia", name: "Lucia" }],
        bangboo: { name: "Ms. Esme", slug: "msesme" },
      },
      {
        boss: "The Defiler", bossSlug: "isoldethedefiler", score: 33535, pips: 3,
        team: [{ slug: "seed", name: "Seed" }, { slug: "cissia", name: "Cissia" }, { slug: "sunna", name: "Sunna" }],
        bangboo: { name: "Snap", slug: "snap" },
      },
    ],
  },
  {
    id: "da-sanguinesweeper-2026-04", date: "2026-04-24", label: "Sanguine Sweeper Rotation", score: 104840, rank: "3.91%", pips: 9,
    targets: [
      {
        boss: "Sanguine Sweeper", bossSlug: "sanguinesweeper", score: 37122, pips: 3,
        team: [{ slug: "aria", name: "Aria" }, { slug: "nangongyu", name: "Nangong Yu" }, { slug: "sunna", name: "Sunna" }],
        bangboo: { name: "Biggest Fan", slug: "biggestfan" },
      },
      {
        boss: 'Primordial Nightmare - "The Creator"', bossSlug: "nineveh", score: 29461, pips: 3,
        team: [{ slug: "yeshunguang", name: "Ye Shunguang" }, { slug: "dialyn", name: "Dialyn" }, { slug: "zhao", name: "Zhao" }],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
      {
        boss: "The Defiler", bossSlug: "isoldethedefiler", score: 38257, pips: 3,
        team: [{ slug: "seed", name: "Seed" }, { slug: "cissia", name: "Cissia" }, { slug: "astra", name: "Astra Yao" }],
        bangboo: { name: "Plugboo", slug: "plugboo" },
      },
    ],
  },
  {
    id: "da-discordantsolo-2026-04", date: "2026-04-10", label: "Discordant Solo Rotation", score: 124329, rank: "2.58%", pips: 9,
    targets: [
      {
        boss: "Discordant Solo - ???", bossSlug: "discordantsolo", score: 40414, pips: 3,
        team: [{ slug: "aria", name: "Aria" }, { slug: "nangongyu", name: "Nangong Yu" }, { slug: "yuzuha", name: "Yuzuha" }],
        bangboo: { name: "Biggest Fan", slug: "biggestfan" },
      },
      {
        boss: "Unknown Corruption Complex", bossSlug: "complexcorrupted", score: 40572, pips: 3,
        team: [{ slug: "seed", name: "Seed" }, { slug: "cissia", name: "Cissia" }, { slug: "astra", name: "Astra Yao" }],
        bangboo: { name: "Plugboo", slug: "plugboo" },
      },
      {
        boss: "Ye Shiyuan the Thrall", bossSlug: "yeshiyuanthethrall", score: 43343, pips: 3,
        team: [{ slug: "yeshunguang", name: "Ye Shunguang" }, { slug: "dialyn", name: "Dialyn" }, { slug: "sunna", name: "Sunna" }],
        bangboo: { name: "Sprout", slug: "sprout" },
      },
    ],
  },
];

const BY_PROFILE: Record<string, AssaultCycle[]> = {
  [PROFILE_KEY]: CYCLES,
};

const HISTORY_BY_PROFILE: Record<string, AssaultHistoryEntry[]> = {
  [PROFILE_KEY]: HISTORY,
};

export function assaultCyclesFor(profileKey: string): AssaultCycle[] {
  return BY_PROFILE[profileKey] ?? [];
}

// Demote a full editorial cycle to a history card — target rows come along for free.
function toHistory(c: AssaultCycle): AssaultHistoryEntry {
  return {
    id: c.id,
    date: c.date ?? "",
    label: c.label,
    score: c.bestTotal,
    rank: c.rank,
    pips: c.rooms.reduce((n, r) => n + r.pips, 0),
    targets: c.rooms.length
      ? c.rooms.map((r) => ({
          boss: r.boss.tag ? `${r.boss.tag} - ${r.boss.name}` : r.boss.name,
          // room slugs double as boss-icon slugs (stage-assault.py stages both under them),
          // so demoted cycles keep their history mugshots for free
          bossSlug: r.boss.slug,
          score: r.scores.total,
          pips: r.pips,
          team: r.team,
          bangboo: r.bangboo,
        }))
      : undefined,
    // Adversity rides along too — without this a demoted 3.1+ cycle silently lost its node.
    adversity: c.adversity
      ? {
          boss: c.adversity.room.boss.tag
            ? `${c.adversity.room.boss.tag} - ${c.adversity.room.boss.name}`
            : c.adversity.room.boss.name,
          bossSlug: c.adversity.room.boss.slug,
          score: c.adversity.bestTotal,
          rank: c.adversity.rank,
          pips: c.adversity.room.pips,
          team: c.adversity.room.team,
          bangboo: c.adversity.room.bangboo,
        }
      : undefined,
  };
}

// Everything below the marquee: demoted full cycles + the pre-editorial scorebook, newest first.
// (ISO dates sort lexicographically.)
export function assaultHistoryFor(profileKey: string): AssaultHistoryEntry[] {
  const demoted = (BY_PROFILE[profileKey] ?? []).slice(1).map(toHistory);
  const legacy = HISTORY_BY_PROFILE[profileKey] ?? [];
  return [...demoted, ...legacy].sort((x, y) => y.date.localeCompare(x.date));
}

export function hasAssault(profileKey: string): boolean {
  return (BY_PROFILE[profileKey]?.length ?? 0) > 0;
}

// Total pips across a cycle's rooms (out of rooms × 3) — the season readout's 9/9.
export function cyclePips(c: AssaultCycle): { earned: number; max: number } {
  return { earned: c.rooms.reduce((n, r) => n + r.pips, 0), max: c.rooms.length * 3 };
}
