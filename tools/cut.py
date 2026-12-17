"""Cut individual tiles out of the composite sheets into transparent PNGs.

usage: cut.py <src_dir> <out_dir>
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

SHEETS = {
    "tile-3.jpg": ["dragon-red", "dragon-white", "dragon-green"],
    "tile-4.jpg": [f"bamboo-{i}" for i in range(1, 10)],
    "tile-5.jpg": [f"season-{i}" for i in range(1, 5)],
    "tile-6.jpg": [f"flower-red-{i}" for i in range(1, 5)] + [f"flower-blue-{i}" for i in range(1, 5)],
    "tile-7.jpg": ["joker"],
    "tile-8.jpg": [f"dots-{i}" for i in range(1, 10)],
    "tile-9.jpg": [f"char-{i}" for i in range(1, 10)],
    "tile-2.jpg": ["orangutan", "orangutan-flat"],
}


def tile_mask(im, dark_bg=False, thr=12):
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    if dark_bg:
        m = (r + g + b) > 120
    else:
        m = (r - b) > thr
    m = ndi.binary_opening(m, iterations=2)
    m = ndi.binary_fill_holes(m)
    return m


def components(m, H, W):
    lab, n = ndi.label(m)
    objs = ndi.find_objects(lab)
    res = []
    for i, sl in enumerate(objs, 1):
        comp = lab[sl] == i
        if comp.sum() < 0.01 * H * W:
            continue
        res.append((sl, comp))
    # reading order: rows (by y bucket) then x
    res.sort(key=lambda t: (round(t[0][0].start / 60), t[0][1].start))
    return res


def trim_edges(comp, ratio=0.78):
    """Drop edge rows/columns that are mostly empty: slivers of shadow or of a
    neighbouring highlight that the mask picked up along a tile edge."""
    cols, rows = comp.sum(axis=0), comp.sum(axis=1)
    x0, x1, y0, y1 = 0, comp.shape[1], 0, comp.shape[0]
    while x0 < x1 and cols[x0] < ratio * cols.max(): x0 += 1
    while x1 > x0 and cols[x1 - 1] < ratio * cols.max(): x1 -= 1
    while y0 < y1 and rows[y0] < ratio * rows.max(): y0 += 1
    while y1 > y0 and rows[y1 - 1] < ratio * rows.max(): y1 -= 1
    return y0, y1, x0, x1


def save(rgb, comp, sl, name):
    ty0, ty1, tx0, tx1 = trim_edges(comp)
    comp = comp[ty0:ty1, tx0:tx1]
    sl = (slice(sl[0].start + ty0, sl[0].start + ty1), slice(sl[1].start + tx0, sl[1].start + tx1))
    y0, x0 = sl[0].start, sl[1].start
    crop = rgb[sl[0], sl[1]].astype(np.uint8)
    # smooth the alpha edge: close small notches, then feather ~1px
    comp = ndi.binary_opening(comp, iterations=6)
    comp = ndi.binary_closing(comp, iterations=2)
    comp = ndi.binary_fill_holes(comp)
    a = Image.fromarray((comp * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9))
    a = np.asarray(a).astype(np.float32)
    # pull the edge in slightly so no background halo survives
    a = np.clip((a - 70) * 255 / (255 - 70), 0, 255).astype(np.uint8)
    out = np.dstack([crop, a])
    Image.fromarray(out, "RGBA").save(os.path.join(OUT, name + ".png"))
    print(name, crop.shape[1], "x", crop.shape[0])


for fn, names in SHEETS.items():
    rgb = np.asarray(Image.open(os.path.join(SRC, fn)).convert("RGB")).astype(np.int16)
    H, W = rgb.shape[:2]
    m = tile_mask(rgb, dark_bg=(fn == "tile-2.jpg"))
    comps = components(m, H, W)
    assert len(comps) == len(names), (fn, len(comps), len(names))
    for (sl, comp), name in zip(comps, names):
        save(rgb, comp, sl, name)

# Winds: four tiles nearly touching on linen. Split on the darkest vertical seams.
rgb = np.asarray(Image.open(os.path.join(SRC, "tile-10.jpg")).convert("RGB")).astype(np.int16)
H, W = rgb.shape[:2]
m = tile_mask(rgb, thr=14)
lab, n = ndi.label(m)
big = max(range(1, n + 1), key=lambda i: (lab == i).sum())
band = lab == big
band[810:, :] = False
sl = ndi.find_objects(band.astype(int))[0]
y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
# face rows only (exclude the shadow under the row): rows where the band is wide
lum = rgb.sum(axis=2)
face = band.copy()
# seams: columns inside the band with lowest mean luminance in the face area
cols = lum[y0 + 40:y0 + 300, :].mean(axis=0)
seams = []
for guess in (x0 + (x1 - x0) * k // 4 for k in (1, 2, 3)):
    win = range(guess - 30, guess + 30)
    seams.append(min(win, key=lambda c: cols[c]))
edges = [x0] + seams + [x1]
print("wind seams", edges)
for k, name in enumerate(["wind-e", "wind-s", "wind-w", "wind-n"]):
    a, b = edges[k], edges[k + 1]
    sub = band[:, a:b].copy()
    sub[:, :2] = False
    sub[:, -2:] = False
    sub = ndi.binary_opening(sub, iterations=3)
    labs, nn = ndi.label(sub)
    biggest = max(range(1, nn + 1), key=lambda i: (labs == i).sum())
    sub = ndi.binary_fill_holes(labs == biggest)
    s2 = ndi.find_objects(sub.astype(int))[0]
    full = (slice(s2[0].start, s2[0].stop), slice(a + s2[1].start, a + s2[1].stop))
    save(rgb, sub[s2], full, name)
