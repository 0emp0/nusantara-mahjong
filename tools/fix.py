"""Patch artefacts in the cut tiles.

usage: fix.py <cut_dir> <out_dir>
- clones over the Gemini sparkle watermarks (offset picked by matching a ring of context)
- rebuilds the missing "4" on the Spring tile and the faded "4" on blue flower 4
  from the clean red flower-4 numeral, recoloured
- repairs the garbled "SP" in SPRING (S from SUMMER, P from the R in RING)
"""
import sys, os, shutil, glob
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

CUT, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
for f in glob.glob(os.path.join(CUT, "*.png")):
    shutil.copy(f, OUT)


def load(n):
    return np.asarray(Image.open(os.path.join(OUT, n + ".png")).convert("RGBA")).astype(np.float32)


def save(n, a):
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA").save(os.path.join(OUT, n + ".png"))


def soft_mask(h, w, feather=3.0):
    yy, xx = np.mgrid[0:h, 0:w]
    cy, cx = (h - 1) / 2, (w - 1) / 2
    d = ((yy - cy) / (h / 2)) ** 2 + ((xx - cx) / (w / 2)) ** 2
    m = (d <= 1).astype(np.float32)
    m = ndi.gaussian_filter(m, feather)
    return np.clip(m * 1.6, 0, 1)[..., None]


def clone(n, x0, y0, x1, y1, search=70, fixed=None):
    a = load(n)
    rgb = a[..., :3]
    H, W = rgb.shape[:2]
    pad = 8
    X0, Y0, X1, Y1 = max(x0 - pad, 0), max(y0 - pad, 0), min(x1 + pad, W), min(y1 + pad, H)
    ring = np.ones((Y1 - Y0, X1 - X0), bool)
    ring[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = False
    target = rgb[Y0:Y1, X0:X1]
    if fixed:
        best = fixed
    else:
        best, bc = None, 1e18
        for dy in range(-search, search + 1):
            for dx in range(-search, search + 1):
                if abs(dx) < (x1 - x0) and abs(dy) < (y1 - y0):
                    continue
                sy0, sx0 = Y0 + dy, X0 + dx
                if sy0 < 0 or sx0 < 0 or sy0 + (Y1 - Y0) > H or sx0 + (X1 - X0) > W:
                    continue
                if a[sy0:sy0 + Y1 - Y0, sx0:sx0 + X1 - X0, 3].min() < 250:
                    continue
                src = rgb[sy0:sy0 + Y1 - Y0, sx0:sx0 + X1 - X0]
                c = ((src - target) ** 2)[ring].sum()
                if c < bc:
                    bc, best = c, (dx, dy)
    dx, dy = best
    h, w = y1 - y0, x1 - x0
    m = soft_mask(h, w)
    src = rgb[y0 + dy:y1 + dy, x0 + dx:x1 + dx]
    rgb[y0:y1, x0:x1] = src * m + rgb[y0:y1, x0:x1] * (1 - m)
    save(n, a)
    print(f"clone {n} box=({x0},{y0},{x1},{y1}) from offset {best}")


# --- sparkle watermarks -----------------------------------------------------
clone("bamboo-9", 160, 274, 192, 314)
clone("char-9", 138, 264, 182, 314)
clone("dots-9", 255, 238, 294, 284)
clone("flower-blue-4", 188, 220, 218, 252)
clone("season-4", 176, 432, 212, 482, fixed=(-44, 0))
clone("dragon-green", 284, 484, 316, 526, fixed=(-46, 0))


# --- numerals -----------------------------------------------------------------
def ink_alpha(rgb, paper):
    """0 where the pixel matches the paper, 1 where it is fully inked."""
    lum = rgb.mean(axis=2)
    p = paper.mean()
    return np.clip((p - lum) / (p - 60), 0, 1)


def paper_of(rgb):
    return np.median(rgb.reshape(-1, 3), axis=0)


def erase(n, x0, y0, x1, y1, dx=None):
    """Inpaint a box by diffusion from its border, plus a little paper grain."""
    a = load(n)
    rgb = a[..., :3]
    M = np.zeros(rgb.shape[:2], bool)
    M[y0:y1, x0:x1] = True
    work = rgb.copy()
    work[M] = rgb[~M].mean(axis=0)
    for _ in range(400):
        bl = np.stack([ndi.gaussian_filter(work[..., c], 2) for c in range(3)], -1)
        work[M] = bl[M]
    rng = np.random.default_rng(1)
    grain = rng.normal(0, 1.4, M.sum())[:, None]
    work[M] += grain
    soft = ndi.gaussian_filter(M.astype(np.float32), 1.2)[..., None]
    a[..., :3] = work * soft + rgb * (1 - soft)
    save(n, a)


def stamp_numeral(dst, box, ink_rgb, scale, at):
    """Copy red flower-4's numeral (box in that tile) onto dst at `at`, recoloured."""
    srcA = load("flower-red-4")[..., :3]
    x0, y0, x1, y1 = box
    glyph = srcA[y0:y1, x0:x1]
    paper = paper_of(srcA[y0:y1, x1:x1 + 20])
    al = ink_alpha(glyph, paper)
    # keep the inline highlight: use green channel (red ink is dark in G)
    g = glyph[..., 1]
    al = np.clip((paper[1] - g) / (paper[1] - 40), 0, 1)
    al = np.clip((al - 0.18) / 0.82, 0, 1)
    im = Image.fromarray((al * 255).astype(np.uint8))
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    al = np.asarray(im).astype(np.float32)[..., None] / 255
    d = load(dst)
    ax, ay = at
    h, w = al.shape[:2]
    reg = d[ay:ay + h, ax:ax + w, :3]
    d[ay:ay + h, ax:ax + w, :3] = np.array(ink_rgb, np.float32) * al + reg * (1 - al)
    save(dst, d)


def ink_color(n, box):
    a = load(n)[..., :3]
    x0, y0, x1, y1 = box
    reg = a[y0:y1, x0:x1].reshape(-1, 3)
    lum = reg.mean(axis=1)
    return np.median(reg[lum < 110], axis=0)


# locate the red 4 numeral: dark-red pixels in the top-left corner
r4 = load("flower-red-4")[..., :3]
corner = r4[:95, :80]
redmask = (corner[..., 0] - corner[..., 2] > 80) & (corner[..., 2] < 90)
ys, xs = np.where(redmask)
RBOX = (xs.min() - 3, ys.min() - 3, xs.max() + 4, ys.max() + 4)
print("red 4 box", RBOX)
gh = RBOX[3] - RBOX[1] - 7  # tight glyph height


def numeral_box(n, colour_test):
    a = load(n)[..., :3][:120, :120]
    m = colour_test(a)
    m = ndi.binary_opening(m, iterations=1)
    ys, xs = np.where(m)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


# Spring: ghost numeral → erase, then stamp a navy 4 sized like the "3" on Winter
s3 = numeral_box("season-3", lambda a: (a[..., 2] >= a[..., 0]) & (a.mean(axis=2) < 120))
print("season-3 numeral box", s3)
navy = np.array([32., 38., 72.])  # measured by eye; the antialiased median skews brown
print("season navy", navy)
erase("season-4", 46, 44, 86, 98, dx=58)
scale = (s3[3] - s3[1]) / gh
stamp_numeral("season-4", RBOX, navy, scale, at=(s3[0] - 4, s3[1] - 2))

# Blue flower 4: faded numeral → erase, stamp a blue 4 matching blue flower 3's ink
b3 = numeral_box("flower-blue-3", lambda a: (a[..., 2] - a[..., 0] > 30) & (a.mean(axis=2) < 150))
print("blue-3 numeral box", b3)
blue = ink_color("flower-blue-3", b3)
print("flower blue", blue)
b4 = numeral_box("flower-blue-4", lambda a: (a[..., 2] - a[..., 0] > 12) & (a.mean(axis=2) < 200))
print("blue-4 faded box", b4)

erase("flower-blue-4", b4[0] - 9, b4[1] - 2, b4[2] + 3, b4[3] + 3, dx=b4[2] - b4[0] + 12)
scale = (b3[3] - b3[1]) / gh
stamp_numeral("flower-blue-4", RBOX, blue, scale, at=(b3[0] - 2, b3[1] - 2))


# --- SPRING label: S and P are garbled -----------------------------------------
def glyph_alpha(n, x0, y0, x1, y1):
    rgb = load(n)[..., :3]
    reg = rgb[y0:y1, x0:x1]
    paper = np.percentile(rgb[y0 - 6:y1 + 6, x0 - 4:x1 + 4].reshape(-1, 3), 90, axis=0)
    lum = reg.mean(axis=2)
    al = np.clip((paper.mean() - lum) / (paper.mean() - 55), 0, 1)
    return np.clip((al - 0.12) / 0.88, 0, 1)


def stamp_alpha(n, al, x, y, ink):
    d = load(n)
    h, w = al.shape
    reg = d[y:y + h, x:x + w, :3]
    d[y:y + h, x:x + w, :3] = np.array(ink, np.float32) * al[..., None] + reg * (1 - al[..., None])
    save(n, d)


LY0, LY1 = 396, 424
label_ink = ink_color("season-4", (124, LY0, 192, LY1))
print("label ink", label_ink)
S_al = glyph_alpha("season-1", 81, LY0, 97, LY1)
R_al = glyph_alpha("season-4", 123, LY0, 140, LY1)
P_al = R_al.copy()
LEG_Y = int(sys.argv[3]) if len(sys.argv) > 3 else 13
P_al[LEG_Y:, 6:] = 0  # drop the R's leg, keep stem and bowl
erase("season-4", 84, LY0 + 1, 121, LY1 - 1)
stamp_alpha("season-4", S_al, 85, LY0, label_ink)
stamp_alpha("season-4", P_al, 104, LY0, label_ink)
