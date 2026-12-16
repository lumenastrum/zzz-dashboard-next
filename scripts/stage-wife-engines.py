"""Stage the two W-Engine icons Cosmea's tapes were missing (2026-12-15).

    py scripts/stage-wife-engines.py

Incarcerating Grip (Severian's signature, weapon 14163): Weapon_S_1631Big from the 2026-10-20 weapon rip
(../zzz-asset-rip/work/wpn_1020/Sprite), staged the same way as Dragonfire Mirage (400px square, webp q92).

Electro-Lip Gloss (her Phoenix): the art was already here as wengine_electrolip_gloss.webp, the old
Soundsystem slug. Random Play slugs the hyphen to an underscore and asks for electro_lip_gloss, so her
engine card had been an empty box since 10/25. Same bytes under the name the framework wants; the old
file stays for anything that still reads it.

Idempotent. After it: random-play `npm run assets`, then `npm run rp:vendor` here.
"""
import os
import shutil

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
GD = os.path.dirname(REPO)
RIP_W = os.path.join(GD, "zzz-asset-rip", "work", "wpn_1020", "Sprite")
ICONS = os.path.join(REPO, "public", "assets", "icons")


def fit(im, size):
    """Trim to the alpha box, scale to fit a size x size transparent square, centred."""
    im = im.crop(im.getbbox())
    k = min(size / im.width, size / im.height)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(im, ((size - im.width) // 2, (size - im.height) // 2), im)
    return canvas


out = os.path.join(ICONS, "wengine_incarcerating_grip.webp")
im = fit(Image.open(os.path.join(RIP_W, "Weapon_S_1631Big.png")).convert("RGBA"), 400)
im.save(out, "WEBP", quality=92, method=6)
print("  icons/wengine_incarcerating_grip.webp  %dx%d  %d B" % (im.width, im.height, os.path.getsize(out)))

src = os.path.join(ICONS, "wengine_electrolip_gloss.webp")
out = os.path.join(ICONS, "wengine_electro_lip_gloss.webp")
shutil.copyfile(src, out)
print("  icons/wengine_electro_lip_gloss.webp   copy of wengine_electrolip_gloss.webp  %d B" % os.path.getsize(out))
