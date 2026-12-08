# Stage Deadly Assault assets: mode chrome + full-body boss renders for the /assault tab.
#
#   python scripts/stage-assault.py     (or: py scripts/stage-assault.py on Windows)
#
# Sources live OUTSIDE the repo (the Macbook Air Share design stash). Idempotent, same
# conventions as stage-shiyu.py: PNGs -> lossless WebP, stash .webp renders -> straight copy.
# NB: the two career-medal badges (ui/da-medal-*.webp) are NOT staged here — they were
# hand-cropped from A.'s 2026-06 result screenshot (no clean asset in the stash yet);
# a real IconMedal_*.png landing in the stash should take over this job.
import os
import glob
import shutil
from PIL import Image

SRC = r"C:\Users\pined\Documents\Claude Space\Macbook Air Share\zzz-design-ideas"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ENEMY_DST = os.path.join(ROOT, "public", "assets", "enemies")
UI_DST = os.path.join(ROOT, "public", "assets", "ui")
BOO_DST = os.path.join(ROOT, "public", "assets", "bangboo")
BOSS_ICON_DST = os.path.join(ROOT, "public", "assets", "bosses")

# Bangboo full-body sprites new to this mode (Shiyu's trio came via stage-shiyu.py; the folders
# merge). Generic GarageRole ids -> friendly slug, names from A..
BANGBOO = {
    "BangbooGarageRole36.png": "belion",
    "BangbooGarageRole46.png": "biggestfan",
    "BangbooGarageRole19.png": "plugboo",
    "BangbooGarageRole31.png": "robin",
    "BangbooGarageRole37.png": "msesme",
    "BangbooGarageRole30.png": "snap",
    # Ariel — released 2026-08-01 (Version 3.1), too new for the asset rip's GarageRole set.
    # Pulled off the fandom file store instead; `Ariel_Portrait.png` is the full-body 512x512
    # sprite (the same spec as the rips). NB the sibling `Bangboo_Ariel_Icon.png` is a 142x142
    # CIRCLE CROP — wrong for this slot, it renders edge-to-edge next to full-body neighbours.
    "Ariel_Portrait.png": "ariel",
    # Sleepwalkerboo — 3.4's new Bangboo (A. ran it with Sunbringer, 12/04 rotation). Straight from
    # the 2026-12-08 patch rip; identified by the game's own CardBangbooSleepwalkerboo sprite.
    "BangbooGarageRole49.png": "sleepwalkerboo",
}

# Full-body enemy renders (transparent, 484x668 — same spec as the Shiyu set) for the room
# posters, keyed by the AssaultBoss slug they render. .webp sources straight-copy; .png sources
# convert (the wiki stores renders in whichever format the uploader used).
ENEMIES = {
    "Enemy_Girtablullu.webp": "girtablullu",
    "Enemy_Notorious_-_Marionette.webp": "notoriousmarionette",
    "Enemy_Ye_Shiyuan_the_Thrall.webp": "yeshiyuanthethrall",
    # the wiki unmasks "??? of the Scorched Horizon" as Phaethon; render pulled from the
    # fandom file store 2026-07-17 (484x668 native, the same spec as the rest)
    "Enemy_Phaethon_of_the_Scorched_Horizon.webp": "scorchedhorizon",
    # CF-challenge workaround: wikia image URLs are computable (path hashes = md5 of the
    # filename), so renders can be curl'd off static.wikia.nocookie.net without the wiki UI
    "Enemy_Notorious_-_Pompey.webp": "notoriouspompey",
    "Enemy_Miasmic_Fiend_-_Unfathomable.webp": "miasmicfiend",
    # 2026-07-29 rotation. NB the cycle's two Girtablullu variants ("Stagnant Aberrant" and
    # "Integrated") have NO render on the wiki yet (both are red links) — those rooms reuse the
    # plain `girtablullu` slug, same data-carries-the-name / slug-carries-the-render convention
    # the Komano Manato flip-flop set.
    "Enemy_Notorious_-_Dead_End_Butcher.png": "notoriousdeadendbutcher",
    "Enemy_Unknown_Corruption_Complex.png": "complexcorrupted",
    # 08/13 rotation (Dynasty). Pulled off the wikia CDN via the computable-md5-path trick
    # 2026-08-15 — exact 484x668 spec, real alpha (the pink bloom is the character's own
    # miasma effects, verified channel-level, not a baked background).
    "Enemy_Miasma_Priest.png": "miasmapriest",
    # Dynasty's Adversity node. The wiki carries BOTH the base and Rewritten variants as real
    # files (no red-link reuse needed this time, unlike the Girtablullu variants) — we stage
    # the exact variant fought.
    "Enemy_Rewritten_-_Sanguine_Sweeper.png": "rewrittensanguinesweeper",
    # 09/11 rotation. Kusarikku = 3.2's Armorer boss; the Stagnant Aberrant variant of
    # Girtablullu finally has its own wiki render (it was a red link in July — earlier cycles
    # keep the plain `girtablullu` slug). Both off the wikia CDN, 484x668 native, 2026-09-11.
    "Enemy_Kusarikku.png": "kusarikku",
    "Enemy_Girtablullu_-_Stagnant_Aberrant.png": "girtablullustagnantaberrant",
    # 12/04 rotation (2026-12-08). The wiki list came through camoufox (api.php allimages), the
    # files off the wikia CDN by A. (they are WebP bytes whatever the name says, so they're stashed
    # as .webp). All 484x668 with real alpha. The wiki unmasks two names: "Newborn Chain - ???" is
    # Nameless Kelim, and the Blasphemer is filed as "Etheric Other - Truvia" (matched by eye to
    # A.'s room card: the hooded figure with the thorn halo and purple blades).
    "Enemy_Newborn_Chain_-_Nameless_Kelim.webp": "newbornchain",
    "Enemy_Etheric_Other_-_Truvia.webp": "blasphemer",
    "Enemy_Integrated_-_Kusarikku.webp": "integratedkusarikku",
    "Enemy_Discordant_Solo_-_Vesper.webp": "discordantsolo",
    "Enemy_Infernal_Revenant.webp": "infernalrevenant",
    "Enemy_Autonomous_Assault_Unit_-_Typhon_Destroyer.webp": "typhondestroyer",
}

# In-game target-rail head banners (IconMonster_*, ~180x64 RGBA — the icons the game's own DA
# bottom rail shows), keyed by the slug the dashboard knows the boss under (boss.slug on the
# marquee rail; AssaultHistoryTarget.bossSlug on history rows). In-game codenames often differ
# from display names — the full ??? decoder ring (A.-confirmed 2026-07-03): Awakener IS
# Ye Shiyuan (face-matched against his render), ComplexCorrupted = "Unknown Corruption Complex",
# GraymaneCenturion = "Sanguine Sweeper", Vesper = "Discordant Solo - ???", Mutant = "??? of
# the Scorched Horizon", NamelessOne = "Miasmic Fiend - Unfathomable", MentorMevorakh =
# "Miasma Priest" (A.-found in ui_raw 2026-08-15 when the Dynasty rail shipped a black box).
# New codenames live in the asset rip's ui_raw (174 candidates).
BOSS_ICONS = {
    "IconMonster_Girtablu.png": "girtablullu",
    "IconMonster_NotoriousMarionette.png": "notoriousmarionette",
    "IconMonster_Awakener.png": "yeshiyuanthethrall",
    "IconMonster_NotoriousDeadEndButcher.png": "notoriousdeadendbutcher",
    "IconMonster_ComplexCorrupted.png": "complexcorrupted",
    "IconMonster_IsoldetheDefiler.png": "isoldethedefiler",
    "IconMonster_WanderingHunter.png": "wanderinghunter",
    "IconMonster_Nineveh.png": "nineveh",  # 'Primordial Nightmare - "The Creator"'
    "IconMonster_GraymaneCenturion.png": "sanguinesweeper",
    "IconMonster_Vesper.png": "discordantsolo",
    "IconMonster_Mutant.png": "scorchedhorizon",
    "IconMonster_NamelessOne.png": "miasmicfiend",
    "IconMonster_NotoriousPompey.png": "notoriouspompey",  # NOT TyrantPompey (other variant)
    "IconMonster_MentorMevorakh.png": "miasmapriest",
    # 2026-12-08 patch rip (12/04 rotation). Transgressor = "Newborn Chain - ???" (the purple mask on
    # A.'s room card; the wiki unmasks it as "Newborn Chain - Nameless Kelim"). The same rip has two
    # hooded HollowHeretics banners that are NOT mapped: neither matches the Blasphemer's card art
    # for certain, and the wiki's Infernal Revenant render is an armoured figure, not a hooded one.
    "IconMonster_Transgressor.png": "newbornchain",
}

# Mode chrome: the in-game Deadly Assault wordmark (black-on-transparent, ghosted via invert
# like the Shiyu badge) + the challenge-goal pip (each room grants up to 3) + the three buff
# icons. Buff icons are ARCHETYPES (element/atk/ruin) reused across rotations under different
# buff names — AssaultRoom.buff.slug points at the archetype. Sourced from the fandom wiki
# (Deadly_Assault/<cycle-date> page) into the stash under their wiki filenames.
UI = {
    "IconDeadly.png": "da-logo",
    "IconChallengeGoal.png": "da-pip",
    "Icon_Deadly_Assault_Buff_(Element).png": "da-buff-element",
    "Icon_Deadly_Assault_Buff_(ATK).png": "da-buff-atk",
    "Icon_Deadly_Assault_Buff_(Ruin).png": "da-buff-ruin",
    # NB: a FOURTH archetype, `da-buff-sharp` (Sharp Rupture, 09/11 — the Armorer-flavoured
    # buff), is NOT staged here: the wiki had no file for it on day one, so it was cropped from
    # A.'s buff-picker screenshot straight into public/assets/ui/. Same for
    # bosses/kusarikku.webp (a head crop of the Enemy_Kusarikku render — the rip is 06/21 and
    # predates 3.2) and bosses/girtablullustagnantaberrant.webp (alias of the Girtablu banner).
    # A real Icon_Deadly_Assault_Buff_(...).png / IconMonster_*.png landing here should take
    # those jobs over.
}


def save_webp(im, path):
    im.save(path, format="WEBP", lossless=True, quality=100, method=6)


def main():
    os.makedirs(ENEMY_DST, exist_ok=True)
    e = 0
    for fn, slug in ENEMIES.items():
        path = os.path.join(SRC, fn)
        if not os.path.exists(path):
            print(f"  [skip] missing {fn}")
            continue
        dst = os.path.join(ENEMY_DST, f"{slug}.webp")
        if fn.lower().endswith(".webp"):
            shutil.copyfile(path, dst)
            size = Image.open(path).size
        else:
            im = Image.open(path).convert("RGBA")
            save_webp(im, dst)
            size = im.size
        print(f"  enemies/{slug:24} {size[0]}x{size[1]} <- {fn}")
        e += 1
    print(f"[ok] staged {e} enemy render(s) -> {ENEMY_DST}\n")

    os.makedirs(BOO_DST, exist_ok=True)
    g = 0
    for fn, slug in BANGBOO.items():
        path = os.path.join(SRC, fn)
        if not os.path.exists(path):
            print(f"  [skip] missing {fn}")
            continue
        im = Image.open(path).convert("RGBA")
        save_webp(im, os.path.join(BOO_DST, f"{slug}.webp"))
        print(f"  bangboo/{slug:14} {im.size[0]}x{im.size[1]}")
        g += 1
    print(f"[ok] staged {g} bangboo(s) -> {BOO_DST}\n")

    os.makedirs(BOSS_ICON_DST, exist_ok=True)
    b = 0
    for fn, slug in BOSS_ICONS.items():
        path = os.path.join(SRC, fn)
        if not os.path.exists(path):
            print(f"  [skip] missing {fn}")
            continue
        im = Image.open(path).convert("RGBA")
        save_webp(im, os.path.join(BOSS_ICON_DST, f"{slug}.webp"))
        print(f"  bosses/{slug:24} {im.size[0]}x{im.size[1]}")
        b += 1
    print(f"[ok] staged {b} boss icon(s) -> {BOSS_ICON_DST}\n")

    os.makedirs(UI_DST, exist_ok=True)
    u = 0
    for fn, name in UI.items():
        path = os.path.join(SRC, fn)
        if not os.path.exists(path):
            print(f"  [skip] missing {fn}")
            continue
        im = Image.open(path).convert("RGBA")
        save_webp(im, os.path.join(UI_DST, f"{name}.webp"))
        print(f"  ui/{name:16} {im.size[0]}x{im.size[1]}")
        u += 1
    print(f"[ok] staged {u} ui asset(s) -> {UI_DST}")


if __name__ == "__main__":
    main()
