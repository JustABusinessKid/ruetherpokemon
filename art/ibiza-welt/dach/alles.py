"""Paket dach: kleine Bilder (64 x 64, durchsichtig), alle hier gezeichnet. Aufruf: python art/ibiza-welt/dach/alles.py"""
import pathlib
from PIL import Image, ImageDraw
H = pathlib.Path(__file__).resolve().parent
INK = (30, 42, 34, 255)


def bild(name, fn):
    im = Image.new("RGBA", (64, 64), (0, 0, 0, 0)); fn(ImageDraw.Draw(im)); im.save(H / f"{name}.png"); print(name)


def moewe(d):
    d.ellipse([18, 26, 48, 44], fill=(244, 244, 240), outline=INK); d.polygon([(22, 30), (46, 28), (52, 38), (30, 40)], fill=(150, 158, 170), outline=INK)
    d.ellipse([12, 16, 28, 30], fill=(250, 250, 246), outline=INK); d.polygon([(12, 22), (4, 25), (12, 26)], fill=(242, 190, 60), outline=INK); d.point([18, 21], fill=INK); d.point([19, 21], fill=INK)
    d.line([30, 44, 30, 52], fill=(242, 150, 60), width=2); d.line([38, 44, 38, 52], fill=(242, 150, 60), width=2); d.line([27, 52, 33, 52], fill=(242, 150, 60), width=2); d.line([35, 52, 41, 52], fill=(242, 150, 60), width=2)
    d.polygon([(48, 34), (58, 30), (56, 40)], fill=(60, 66, 76), outline=INK)


def taube(d):
    d.ellipse([20, 28, 48, 46], fill=(150, 156, 170), outline=INK); d.ellipse([14, 18, 30, 32], fill=(130, 138, 156), outline=INK); d.rectangle([19, 30, 27, 34], fill=(90, 160, 130))
    d.polygon([(14, 24), (8, 26), (14, 28)], fill=(220, 200, 170), outline=INK); d.point([20, 23], fill=(230, 120, 60)); d.polygon([(46, 34), (58, 36), (48, 42)], fill=(96, 102, 116), outline=INK)
    d.line([28, 34, 44, 38], fill=(70, 76, 90), width=2); d.line([30, 46, 30, 52], fill=(210, 110, 110), width=2); d.line([38, 46, 38, 52], fill=(210, 110, 110), width=2)


def katze(d):
    d.ellipse([18, 30, 50, 52], fill=(128, 132, 140), outline=INK); d.ellipse([12, 16, 34, 36], fill=(140, 144, 152), outline=INK)
    d.polygon([(14, 20), (16, 8), (22, 17)], fill=(140, 144, 152), outline=INK); d.polygon([(26, 16), (31, 12), (32, 20)], fill=(140, 144, 152), outline=INK)       # das rechte Ohr ist nur halb da
    d.ellipse([17, 23, 21, 27], fill=(220, 200, 80), outline=INK); d.ellipse([25, 23, 29, 27], fill=(220, 200, 80), outline=INK); d.polygon([(22, 29), (24, 29), (23, 31)], fill=(210, 130, 130))
    d.arc([44, 28, 60, 48], 270, 90, fill=(128, 132, 140), width=4); d.line([24, 40, 44, 40], fill=(96, 100, 108)); d.line([26, 45, 44, 45], fill=(96, 100, 108))


def schluessel(d):
    d.ellipse([10, 20, 30, 40], outline=(200, 160, 60), width=5); d.line([28, 30, 54, 30], fill=(200, 160, 60), width=5); d.line([46, 30, 46, 40], fill=(200, 160, 60), width=4); d.line([53, 30, 53, 38], fill=(200, 160, 60), width=4)
    d.rectangle([14, 42, 34, 54], fill=(232, 240, 60), outline=INK); d.line([18, 48, 30, 48], fill=INK)


def dreizehner(d):
    d.line([16, 48, 46, 18], fill=(176, 184, 188), width=8); d.line([18, 47, 45, 20], fill=(226, 232, 234), width=2)
    d.ellipse([40, 8, 58, 26], fill=(176, 184, 188), outline=INK); d.polygon([(48, 8), (60, 8), (60, 20), (52, 14)], fill=(0, 0, 0, 0)); d.ellipse([8, 42, 24, 58], outline=(176, 184, 188), width=5)


def fernglas(d):
    for x in (12, 34):
        d.rectangle([x, 20, x + 18, 46], fill=(50, 54, 62), outline=INK); d.ellipse([x, 40, x + 18, 54], fill=(60, 110, 160), outline=INK); d.ellipse([x + 3, 14, x + 15, 24], fill=(36, 40, 46), outline=INK)
    d.rectangle([28, 26, 36, 34], fill=(80, 86, 96), outline=INK); d.line([38, 44, 48, 52], fill=(230, 240, 250)); d.line([42, 44, 46, 47], fill=(230, 240, 250))


def feder(d):
    d.polygon([(14, 52), (20, 30), (34, 14), (48, 8), (44, 24), (32, 40), (18, 54)], fill=(246, 246, 242), outline=INK); d.line([14, 54, 46, 10], fill=(170, 176, 186), width=2)
    for i in range(5): d.line([22 + i * 5, 44 - i * 7, 30 + i * 5, 42 - i * 7], fill=(200, 206, 214))


for n, f in dict(moewe=moewe, taube=taube, katze=katze, schluessel=schluessel, dreizehner=dreizehner, fernglas=fernglas, feder=feder).items(): bild(n, f)
