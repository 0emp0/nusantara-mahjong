"""Background, tile back and blank tile.

usage: extras.py <paisley.png> <fixed_dir> <out_dir>
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as ndi

PAISLEY, FIXED, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)

p = Image.open(PAISLEY).convert("RGB")
W, H = p.size

# 1. seamless background: trim the rounded corners, mirror 2x2, upscale 2x
k = 12
core = p.crop((k, k, W - k, H - k))
cw, ch = core.size
quad = Image.new("RGB", (cw * 2, ch * 2))
quad.paste(core, (0, 0))
quad.paste(core.transpose(Image.FLIP_LEFT_RIGHT), (cw, 0))
quad.paste(core.transpose(Image.FLIP_TOP_BOTTOM), (0, ch))
quad.paste(core.transpose(Image.ROTATE_180), (cw, ch))
big = quad.resize((quad.width * 2, quad.height * 2), Image.LANCZOS)
big = big.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
big.save(os.path.join(OUT, "paisley-bg.png"))
print("paisley-bg", big.size, "css size", quad.size)

# 2. tile back: the paisley itself is a tile back (same 343x449 as the orangutan tile)
r = 34
mask = Image.new("L", (W * 4, H * 4), 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, W * 4 - 1, H * 4 - 1), radius=r * 4, fill=255)
mask = mask.resize((W, H), Image.LANCZOS)
back = p.copy()
back.putalpha(mask)
back.save(os.path.join(OUT, "tile-back.png"))
print("tile-back", back.size)

# 3. blank tile: white Komodo tile with the dragon inpainted away
a = np.asarray(Image.open(os.path.join(FIXED, "dragon-white.png")).convert("RGBA")).astype(np.float32)
rgb = a[..., :3]
Ht, Wt = rgb.shape[:2]
# inner face sits inside the gold frame; inpaint a box well inside it
M = np.zeros((Ht, Wt), bool)
M[78:500, 62:Wt - 62] = True
work = rgb.copy()
# start from the face's own colour, then diffuse inward from the untouched border
work[M] = np.median(rgb[60:72, 80:Wt - 80].reshape(-1, 3), axis=0)
for i in range(900):
    bl = np.stack([ndi.gaussian_filter(work[..., c], 3) for c in range(3)], -1)
    work[M] = bl[M]
rng = np.random.default_rng(7)
noise = ndi.gaussian_filter(rng.normal(0, 1, (Ht, Wt)), 1.2) * 3.2
work[M] += noise[M][:, None]
soft = ndi.gaussian_filter(M.astype(np.float32), 4)[..., None]
a[..., :3] = work * soft + rgb * (1 - soft)
Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA").save(os.path.join(OUT, "tile-blank.png"))
print("tile-blank", (Wt, Ht))
