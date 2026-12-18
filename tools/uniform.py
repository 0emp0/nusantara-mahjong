"""One shape for every tile, for the games that stack or grid them.

usage: uniform.py <fixed_dir> <tile-blank.png> <out_dir>
The tile art comes in many shapes (0.54 to 0.82 wide-to-tall), which is fine
for a gallery but not for a solitaire stack or a memory grid. This redraws all
47 designs on the blank tile, so they share its body, bevel and gold frame:

- each design's face is cropped from just inside its own gold frame (the winds
  have no frame, so theirs is cropped to the ink, with a margin),
- scaled so its frame width matches the blank's (motifs keep their relative
  size), shrunk further only if it would overflow the height,
- colour-matched to the blank's paper and blended in with a soft edge,
- written at 200 px wide, about 2x the size the games draw them.

Frame positions are taken per suit (the median across the suit), so a stray
watermark or repainted numeral on one tile can't throw its crop off.
"""
import sys, os, glob
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

FIXED, BLANK, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
OUT_W = 200


def load(path):
    return np.asarray(Image.open(path).convert("RGBA")).astype(np.float32)


def gold_mask(a):
    rgb = a[..., :3]
    return (rgb[..., 0] - rgb[..., 2] > 45) & (rgb.mean(2) < 185) & (a[..., 3] > 250)


def scan(line, start, step):
    """First True from `start` walking by `step`."""
    i = start
    while 0 <= i < len(line):
        if line[i]:
            return i
        i += step
    return None


def inner_run_end(line, lo):
    """In line[lo:], the end of the first run of True: the frame line, which sits
    inside the dark bevel shading on the right and bottom edges."""
    idx = np.nonzero(line[lo:])[0]
    if not len(idx):
        return None
    end = idx[0]
    for i in idx[1:]:
        if i != end + 1:
            break
        end = i
    return lo + end


def frame_offsets(a):
    """Distance of the gold frame from each edge, or None where there's no frame."""
    H, W = a.shape[:2]
    g = gold_mask(a)
    ls, ts, rs, bs = [], [], [], []
    for f in np.linspace(0.42, 0.58, 9):
        y, x = int(H * f), int(W * f)
        l = scan(g[y], 0, 1)
        t = scan(g[:, x], 0, 1)
        ls.append(l if l is not None and l < W * 0.16 else None)
        ts.append(t if t is not None and t < H * 0.12 else None)
        r = inner_run_end(g[y], int(W * 0.84))
        b = inner_run_end(g[:, x], int(H * 0.86))
        rs.append(W - 1 - r if r is not None else None)
        bs.append(H - 1 - b if b is not None else None)

    def med(v):
        v = [q for q in v if q is not None]
        return float(np.median(v)) if len(v) >= 3 else None

    return med(ls), med(ts), med(rs), med(bs)


def suit(name):
    for p in ("bamboo", "char", "dots", "dragon", "flower", "season", "wind", "joker"):
        if name.startswith(p):
            return p
    return name


def ink_box(a, margin):
    """Bounding box of the drawing on a frameless face."""
    H, W = a.shape[:2]
    rgb = a[..., :3]
    inner = np.zeros((H, W), bool)
    inner[int(H * 0.05):int(H * 0.95), int(W * 0.09):int(W * 0.91)] = True
    paper = np.median(rgb[inner].reshape(-1, 3), axis=0)
    ink = (np.abs(rgb - paper).sum(2) > 70) & inner & (a[..., 3] > 250)
    ink = ndi.binary_opening(ink, iterations=1)
    ys, xs = np.nonzero(ink)
    mx, my = margin * W, margin * H
    return (max(xs.min() - mx, W * 0.07), max(ys.min() - my, H * 0.04), min(xs.max() + mx, W * 0.93), min(ys.max() + my, H * 0.96))


files = sorted(f for f in glob.glob(os.path.join(FIXED, "*.png")) if not os.path.basename(f).startswith("orangutan"))
arts = {os.path.basename(f)[:-4]: load(f) for f in files}

# frame offsets as a fraction of the tile size, per suit
per_suit = {}
for n, a in arts.items():
    H, W = a.shape[:2]
    l, t, r, b = frame_offsets(a)
    if None in (l, t, r, b):
        continue
    per_suit.setdefault(suit(n), []).append((l / W, t / H, r / W, b / H))
SUIT_FRAME = {s: np.median(np.array(v), axis=0) for s, v in per_suit.items() if len(v) >= 1}
for s, v in SUIT_FRAME.items():
    print(f"frame {s:7s} l{v[0]:.3f} t{v[1]:.3f} r{v[2]:.3f} b{v[3]:.3f}")

blank = load(BLANK)
BH, BW = blank.shape[:2]
bl, bt, br, bb = frame_offsets(blank)
INSET = 5  # inside the frame line and its anti-aliasing
BX0, BY0, BX1, BY1 = bl + INSET, bt + INSET, BW - br - INSET, BH - bb - INSET
bw, bh = BX1 - BX0, BY1 - BY0
ring = np.zeros((BH, BW), bool)
ring[int(BY0):int(BY1), int(BX0):int(BX1)] = True
ring &= ~ndi.binary_erosion(ring, iterations=10)
blank_paper = np.median(blank[..., :3][ring], axis=0)
print(f"blank frame inner box ({BX0:.0f},{BY0:.0f})-({BX1:.0f},{BY1:.0f}) paper {blank_paper.round()}")

for n, a in arts.items():
    H, W = a.shape[:2]
    s = suit(n)
    if s in SUIT_FRAME:
        fl, ft, fr, fb = SUIT_FRAME[s]
        box = (fl * W + INSET, ft * H + INSET, W - fr * W - INSET, H - fb * H - INSET)
        ref_w = (1 - fl - fr) * W  # the art's frame width, to match the blank's
    else:
        box = ink_box(a, 0.03)
        ref_w = box[2] - box[0]
    x0, y0, x1, y1 = (int(round(v)) for v in box)
    crop = a[y0:y1, x0:x1].copy()
    ch, cw = crop.shape[:2]

    # flatten the paper to the blank's colour. Faces are shaded (some lighter in
    # the middle, the winds whiter overall), so a single colour correction leaves
    # a pale box; instead divide by a smooth map of this face's own paper
    lum = crop[..., :3].mean(2)
    is_paper = (lum > np.percentile(lum, 40)).astype(np.float32)
    sig = max(ch, cw) * 0.08
    weight = ndi.gaussian_filter(is_paper, sig) + 1e-3
    field = np.stack([ndi.gaussian_filter(crop[..., k] * is_paper, sig) for k in range(3)], -1) / weight[..., None]
    crop[..., :3] *= blank_paper / np.maximum(field, 1)

    scale = bw / ref_w if s in SUIT_FRAME else min(bw / cw, bh / ch)
    if ch * scale > bh:
        scale = bh / ch
    if cw * scale > bw:
        scale = bw / cw
    nw, nh = max(1, round(cw * scale)), max(1, round(ch * scale))
    im = Image.fromarray(np.clip(crop, 0, 255).astype(np.uint8), "RGBA").resize((nw, nh), Image.LANCZOS)
    c = np.asarray(im).astype(np.float32)

    # soft edge so the crop's paper melts into the blank's
    m = np.ones((nh, nw), np.float32)
    fe = 18
    ramp = np.linspace(0, 1, fe)
    m[:fe] *= ramp[:, None]
    m[-fe:] *= ramp[::-1][:, None]
    m[:, :fe] *= ramp[None, :]
    m[:, -fe:] *= ramp[::-1][None, :]

    out = blank.copy()
    px = int(round(BX0 + (bw - nw) / 2))
    py = int(round(BY0 + (bh - nh) / 2))
    reg = out[py:py + nh, px:px + nw, :3]
    out[py:py + nh, px:px + nw, :3] = c[..., :3] * m[..., None] + reg * (1 - m[..., None])

    res = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGBA")
    res = res.resize((OUT_W, round(OUT_W * BH / BW)), Image.LANCZOS)
    res.save(os.path.join(OUT, n + ".png"))

print(len(arts), "uniform tiles at", (OUT_W, round(OUT_W * BH / BW)))
