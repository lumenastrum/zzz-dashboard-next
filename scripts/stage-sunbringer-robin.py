"""Stage Sunbringer + Robin art from the 2026-12-08 patch rip (3.4 blocks, AnimeStudio).

    py scripts/stage-sunbringer-robin.py

Sources: ../zzz-asset-rip/work/icons_1208/Sprite (agents, engines, class/element icons, emotes) and
../zzz-asset-rip/work/icons_1208b/Sprite (disc-set icon, faction crests). Idempotent. Also copies the
agent sprites into ../zzz-asset-rip/tools/newer_out/Sprite, where random-play's assemble-assets.py
looks for IconRoleGeneral/IconRoleSelect/IconRoleCircle/IconEmoji.
"""
import os
import shutil

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
GD = os.path.dirname(REPO)
RIP_A = os.path.join(GD, "zzz-asset-rip", "work", "icons_1208", "Sprite")
RIP_B = os.path.join(GD, "zzz-asset-rip", "work", "icons_1208b", "Sprite")
NEWER = os.path.join(GD, "zzz-asset-rip", "tools", "newer_out", "Sprite")
OUT = os.path.join(REPO, "public", "assets")

AGENTS = {"sunbringer": 1601, "robin": 1661}
# Chat stickers (IconEmoji series): 10129-30 Robin, 10133-38 the three Sunbringers (two each).
# 10137 is Eldreda with the spear, the one on the tape's portrait.
EMOTES = {"sunbringer": "IconEmoji10137", "robin": "IconEmoji10130"}


def rgba(path):
    return Image.open(path).convert("RGBA")


def save(im, *parts, **kw):
    out = os.path.join(OUT, *parts)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    im.save(out, "WEBP", **kw)
    print("  %-52s %4dx%-4d %7d B" % ("/".join(parts), im.width, im.height, os.path.getsize(out)))


def fit(im, size):
    """Trim to the alpha box, scale to fit a size x size transparent square, centred."""
    im = im.crop(im.getbbox())
    k = min(size / im.width, size / im.height)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(im, ((size - im.width) // 2, (size - im.height) // 2), im)
    return canvas


for slug, n in AGENTS.items():
    print(slug)
    save(rgba(os.path.join(RIP_A, "IconRole%d.png" % n)), "tall", slug + ".webp", quality=90, method=6)
    save(rgba(os.path.join(RIP_A, "IconRoleCircle%d.png" % n)), "endgame", slug + ".webp", quality=92, method=6)
    save(rgba(os.path.join(RIP_A, EMOTES[slug] + ".png")), "emotes", slug + ".webp", lossless=True)
    for stem in ("IconRole", "IconRoleCircle", "IconRoleGeneral", "IconRoleSelect"):
        shutil.copyfile(os.path.join(RIP_A, "%s%d.png" % (stem, n)), os.path.join(NEWER, "%s%d.png" % (stem, n)))
    shutil.copyfile(os.path.join(RIP_A, EMOTES[slug] + ".png"), os.path.join(NEWER, EMOTES[slug] + ".png"))

print("icons")
save(fit(rgba(os.path.join(RIP_A, "Weapon_S_1601Big.png")), 400), "icons", "wengine_dragonfire_mirage.webp", quality=92, method=6)
save(fit(rgba(os.path.join(RIP_A, "IconGenesisFlare.png")), 72), "icons", "element_genesis_flare.webp", lossless=True)
save(fit(rgba(os.path.join(RIP_A, "IconArmorer.png")), 64), "icons", "type_armorer.webp", lossless=True)
# Disc-set art = the game's round Suit<Name> sprites (152x152, same as Thorned Rose's).
save(rgba(os.path.join(RIP_B, "SuitMonumentoftheStar.png")), "icons", "set_monument_of_the_star.webp", lossless=True)
save(rgba(os.path.join(RIP_B, "SuitBunnyinWonderland.png")), "icons", "set_bunny_in_wonderland.webp", lossless=True)
save(rgba(os.path.join(RIP_B, "SuitBloodwingNocturne.png")), "icons", "set_bloodwing_nocturne.webp", lossless=True)  # A.'s Ju Fufu + Trigger
# Faction crests as the game ships them: IconCampRSC = Roscaelifer, IconCampUnknownRealm = Unknown Realm.
save(rgba(os.path.join(RIP_B, "IconCampRSC.png")), "icons", "faction_roscaelifer.webp", quality=92, method=6)
save(rgba(os.path.join(RIP_A, "IconCampUnknownRealm.png")), "icons", "faction_unknown_realm.webp", quality=92, method=6)
