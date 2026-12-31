"""Looks after finished thumbnails, covers and carousel pages: a JPG small enough to upload, and a sheet that shows them as small as people see them."""
import subprocess
from PIL import Image, ImageDraw, ImageFilter, ImageStat
from common import ROOT


def jpg(png, most=1.95e6):
    """YouTube takes 2 MB from every device; larger limits exist only in some places."""
    im = Image.open(png).convert("RGB"); f = png.with_suffix(".jpg")
    for q in range(94, 50, -4):
        im.save(f, quality=q, subsampling=0 if q > 85 else 2, optimize=True)
        if f.stat().st_size <= most: return q, f.stat().st_size
    return q, f.stat().st_size


def sheet(ids):
    """Each picture small on dark and on light, as in a feed; upright covers also cut to 3:4 as in the profile grid."""
    rows = []
    for i in ids:
        im = Image.open(ROOT / "out" / f"{i}.png").convert("RGB"); w, h = im.size; parts = [im.resize((round(w * 300 / h), 300), Image.LANCZOS), im.resize((round(w * 94 / h), 94), Image.LANCZOS) if w > h else im.resize((94, round(h * 94 / w)), Image.LANCZOS)]
        if h > w * 1.4: c = w * 4 // 3; parts.append(im.crop((0, (h - c) // 2, w, (h + c) // 2)).resize((158, 210), Image.LANCZOS))
        rows.append((i, parts))
    W = max(sum(p.width + 24 for p in ps) for _, ps in rows) + 24; out = Image.new("RGB", (W * 2, 356 * len(rows)), "#0f0f0f"); d = ImageDraw.Draw(out); d.rectangle((W, 0, W * 2, out.height), fill="#ffffff")
    for r, (name, ps) in enumerate(rows):
        for side in (0, W):
            x = side + 24
            for p in ps: out.paste(p, (x, r * 356 + 40)); x += p.width + 24
        d.text((24, r * 356 + 12), name, fill="#ffffff")
    f = ROOT / "work" / "pictures.jpg"; f.parent.mkdir(exist_ok=True); out.save(f, quality=92); return f


def main(ids, thumbs):
    for i in ids:
        q, size = jpg(ROOT / "out" / f"{i}.png"); print(f"out/{i}.jpg  {size / 1e6:.2f} MB{'' if size <= 2e6 else '  WRONG: over 2 MB'}")
    if thumbs:
        for i in thumbs:
            # Light and dark have to be far apart even when the picture is tiny.
            small = Image.open(ROOT / "out" / f"{i}.png").convert("L").resize((120, 68), Image.LANCZOS); spread = ImageStat.Stat(small).stddev[0]; print(f"{i}: contrast when small {spread:.0f} ({'ok' if spread > 32 else 'WRONG: flat, make letters or object lighter or darker than the ground'})")
    print(f"look at {sheet(ids).relative_to(ROOT)}")
