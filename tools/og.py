"""Compose public/og.jpg (1200x630 social card) from the tiles and the paisley."""
from PIL import Image, ImageDraw, ImageFont, ImageEnhance

W, H = 1200, 630
bg = Image.open("public/assets/paisley-bg.webp").convert("RGB")
bg = bg.resize((bg.width * 2 // 3, bg.height * 2 // 3))
card = Image.new("RGB", (W, H))
for y in range(0, H, bg.height):
    for x in range(0, W, bg.width):
        card.paste(bg, (x, y))
card = ImageEnhance.Brightness(card).enhance(0.42)
shade = Image.new("L", (W, H))
d = ImageDraw.Draw(shade)
for x in range(W):
    d.line([(x, 0), (x, H)], fill=int(235 * max(0, 1 - x / (W * 0.72))))
card.paste(Image.new("RGB", (W, H), (9, 19, 41)), (0, 0), shade)

def tile(name, width, angle, cx, cy):
    im = Image.open(f"public/assets/tiles/{name}.webp").convert("RGBA")
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    sh.putalpha(im.getchannel("A").point(lambda a: a * 0.55))
    for layer, off in ((sh, (10, 22)), (im, (0, 0))):
        r = layer.rotate(angle, resample=Image.BICUBIC, expand=True)
        card.paste(r, (cx - r.width // 2 + off[0], cy - r.height // 2 + off[1]), r)

tile("dragon-red", 150, 17, 735, 350)
tile("bamboo-1", 130, 8, 830, 318)
tile("flower-red-3", 140, -17, 1085, 350)
tile("dots-1", 145, -8, 990, 318)
tile("joker", 205, 0, 910, 295)

draw = ImageDraw.Draw(card)
serif = "/System/Library/Fonts/Supplemental/Georgia.ttf"
serif_b = "/System/Library/Fonts/Supplemental/Georgia Bold.ttf"
draw.text((70, 150), "INDONESIAN MAHJONG TILES", font=ImageFont.truetype(serif_b, 20), fill=(214, 179, 115))
draw.text((66, 190), "Mahjong,", font=ImageFont.truetype(serif, 76), fill=(246, 236, 214))
draw.text((66, 270), "drawn from the", font=ImageFont.truetype(serif, 76), fill=(246, 236, 214))
draw.text((66, 350), "archipelago.", font=ImageFont.truetype("/System/Library/Fonts/Supplemental/Georgia Italic.ttf", 76), fill=(214, 179, 115))
draw.text((70, 470), "Nusantara Mahjong", font=ImageFont.truetype(serif_b, 26), fill=(246, 236, 214))
card.save("public/og.jpg", quality=86)
print("public/og.jpg")
