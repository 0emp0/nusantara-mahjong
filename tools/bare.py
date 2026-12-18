"""Aksara tiles without their corner number, for the Baca Angka game.

usage: bare.py <fixed_dir> <out_dir>
Writes char-1-bare.png … char-9-bare.png: the same tile with the printed Arabic
numeral in the top-left corner painted out. The game stacks the original tile
over the bare one and fades it, so only the corner number fades.

The numeral is the largest ink component in the top-left corner (the second is
the gold inner frame, which is left alone). The numerals carry a light emboss
halo, so the erased area is grown well past the ink. It's refilled with a smooth
paper surface fitted to the clean paper around it (a quadratic per channel, so
the face's gentle shading carries through), plus grain matched to that paper.
Plain diffusion from the edge, as in fix.py's erase(), drags the halo and the
frame colour inward and leaves a ghost of the numeral.
"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

FIXED, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)


def numeral_mask(a):
    H, W = a.shape[:2]
    rgb = a[..., :3]
    ink = (rgb.mean(2) < 150) & (rgb[..., 0] - rgb[..., 2] > 40) & (a[..., 3] > 250)
    ink[int(H * 0.36):, :] = False
    ink[:, int(W * 0.5):] = False
    lab, _ = ndi.label(ink)
    sizes = ndi.sum(ink, lab, range(1, lab.max() + 1))
    order = np.argsort(sizes)[::-1] + 1
    numeral, frame = lab == order[0], lab == order[1]
    frame_zone = ndi.binary_dilation(frame, iterations=3)
    # ink plus its emboss halo, but never into the frame
    m = ndi.binary_dilation(numeral, iterations=GROW) & ~frame_zone
    return m, frame_zone


GROW = 6

for n in range(1, 10):
    a = np.asarray(Image.open(os.path.join(FIXED, f"char-{n}.png")).convert("RGBA")).astype(np.float32)
    rgb = a[..., :3]
    M, frame_zone = numeral_mask(a)

    # clean paper around the numeral: a band outside the halo, clear of the frame
    near = ndi.binary_dilation(M, iterations=22)
    paper = near & ~ndi.binary_dilation(M, iterations=3) & ~frame_zone & (a[..., 3] > 250)
    paper &= rgb.mean(2) > np.percentile(rgb[paper].mean(1), 8)  # drop watermark strokes
    ys, xs = np.nonzero(paper)

    def basis(x, y):
        x, y = x / 100.0, y / 100.0
        return np.stack([np.ones_like(x), x, y, x * x, x * y, y * y], 1)

    coef, *_ = np.linalg.lstsq(basis(xs, ys), rgb[ys, xs], rcond=None)
    resid = rgb[ys, xs] - basis(xs, ys) @ coef

    my, mx = np.nonzero(M)
    fill = basis(mx, my) @ coef
    rng = np.random.default_rng(n)
    # the residual also holds shading the quadratic misses, so take half of it
    noise = ndi.gaussian_filter(rng.normal(0, 1, rgb.shape[:2]), 1.1)
    noise *= 0.5 * resid.mean(1).std() / max(noise[M].std(), 1e-6)
    fill += noise[M][:, None]

    work = rgb.copy()
    work[M] = fill
    soft = ndi.gaussian_filter(M.astype(np.float32), 1.0)[..., None]
    a[..., :3] = work * soft + rgb * (1 - soft)
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA").save(os.path.join(OUT, f"char-{n}-bare.png"))
    ys, xs = np.where(M)
    print(f"char-{n}: numeral erased in box ({xs.min()},{ys.min()},{xs.max() + 1},{ys.max() + 1})")
