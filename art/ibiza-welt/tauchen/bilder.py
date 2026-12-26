"""Bilder des Pakets tauchen (nur Dinge, keine Personen): python -B art/ibiza-welt/tauchen/bilder.py  -> 64 x 64 PNG in diesem Ordner."""
import pathlib
from PIL import Image, ImageDraw
HIER = pathlib.Path(__file__).resolve().parent
INK = (22, 36, 30, 255)


def neu():
    im = Image.new("RGBA", (64, 64), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)


def schnorchel():
    im, d = neu()
    d.line([40, 8, 40, 40], fill=INK, width=9); d.line([40, 8, 40, 40], fill=(242, 153, 74, 255), width=5)
    d.arc([18, 28, 44, 54], 0, 180, fill=INK, width=9); d.arc([20, 30, 42, 52], 0, 180, fill=(242, 153, 74, 255), width=5)
    d.rectangle([12, 36, 24, 46], fill=INK); d.rectangle([14, 38, 22, 44], fill=(40, 40, 48, 255)); d.rectangle([37, 6, 43, 10], fill=(255, 255, 255, 255))
    return im


def lampe():
    im, d = neu()
    d.polygon([(8, 20), (26, 24), (26, 40), (8, 44)], fill=INK); d.polygon([(10, 23), (24, 26), (24, 38), (10, 41)], fill=(255, 226, 120, 255))
    d.rectangle([26, 24, 56, 40], fill=INK); d.rectangle([28, 26, 54, 38], fill=(235, 87, 87, 255)); d.rectangle([28, 26, 54, 29], fill=(255, 150, 140, 255)); d.rectangle([38, 22, 44, 26], fill=INK)
    for y in (14, 32, 50): d.line([2, y, 6, y if y == 32 else (y + (4 if y < 32 else -4))], fill=(255, 240, 180, 255), width=2)
    return im


def ring():
    im, d = neu()
    d.ellipse([16, 22, 48, 54], outline=INK, width=8); d.ellipse([18, 24, 46, 52], outline=(244, 206, 90, 255), width=4)
    d.polygon([(32, 6), (42, 16), (32, 26), (22, 16)], fill=INK); d.polygon([(32, 9), (39, 16), (32, 23), (25, 16)], fill=(160, 230, 255, 255)); d.line([29, 14, 32, 11], fill=(255, 255, 255, 255))
    return im


def karte():
    im, d = neu()
    d.rounded_rectangle([8, 16, 56, 48], 4, fill=INK); d.rounded_rectangle([10, 18, 54, 46], 3, fill=(246, 246, 238, 255)); d.rectangle([10, 28, 54, 34], fill=(212, 170, 70, 255))
    for x, y in ((16, 40), (30, 22), (44, 41), (48, 22)): d.ellipse([x, y, x + 5, y + 3], fill=(150, 200, 230, 255))
    return im


def muenze():
    im, d = neu()
    d.ellipse([10, 10, 54, 54], fill=INK); d.ellipse([13, 13, 51, 51], fill=(150, 170, 120, 255)); d.ellipse([17, 17, 47, 47], fill=(196, 190, 110, 255))
    d.ellipse([25, 22, 39, 36], fill=(150, 150, 90, 255)); d.rectangle([28, 36, 36, 44], fill=(150, 150, 90, 255)); d.arc([22, 18, 42, 34], 200, 340, fill=(90, 130, 70, 255), width=3)
    return im


def amphore():
    im, d = neu()
    d.ellipse([18, 20, 46, 54], fill=INK); d.ellipse([20, 22, 44, 52], fill=(176, 110, 70, 255)); d.rectangle([26, 8, 38, 24], fill=INK); d.rectangle([28, 10, 36, 24], fill=(176, 110, 70, 255))
    d.rectangle([24, 6, 40, 10], fill=INK); d.arc([12, 12, 30, 34], 90, 270, fill=INK, width=4); d.arc([34, 12, 52, 34], 270, 90, fill=INK, width=4); d.rectangle([24, 26, 28, 44], fill=(214, 150, 100, 255))
    d.rectangle([30, 44, 38, 47], fill=(60, 140, 100, 255))
    return im


def kiste():
    im, d = neu()
    d.rectangle([8, 18, 56, 52], fill=INK); d.rectangle([10, 20, 54, 50], fill=(142, 104, 62, 255))
    for x in (20, 32, 44): d.line([x, 20, x, 50], fill=(84, 58, 36, 255), width=2)
    d.rectangle([10, 32, 54, 36], fill=(84, 58, 36, 255)); d.rectangle([10, 20, 54, 23], fill=(176, 136, 86, 255)); d.line([32, 4, 32, 18], fill=(170, 146, 100, 255), width=3)
    return im


def koffer():
    im, d = neu()
    d.rounded_rectangle([8, 18, 56, 54], 5, fill=INK); d.rounded_rectangle([10, 20, 54, 52], 4, fill=(47, 128, 237, 255)); d.rectangle([10, 34, 54, 38], fill=(30, 90, 170, 255))
    d.arc([22, 8, 42, 28], 180, 360, fill=INK, width=4); d.rectangle([28, 32, 36, 40], fill=(242, 201, 76, 255))
    for x, y in ((14, 24), (46, 44), (40, 24)): d.rectangle([x, y, x + 5, y + 2], fill=(60, 160, 110, 255))
    return im


def abstieg():                      # liegt auf der Karte „meer“ dort, wo die Gruppe ankommt (mission.padArt): ein paar Blasen statt einer Fussmatte
    im, d = neu()
    for x, y, r in ((14, 20, 3), (30, 10, 2), (48, 18, 3), (54, 38, 2), (40, 52, 3), (20, 48, 2), (9, 36, 2)):
        d.ellipse([x - r, y - r, x + r, y + r], outline=(226, 250, 255, 150)); d.point((x - 1, y - 1), fill=(255, 255, 255, 200))
    return im


if __name__ == "__main__":
    for name, f in dict(schnorchel=schnorchel, lampe=lampe, ring=ring, karte=karte, muenze=muenze, amphore=amphore, kiste=kiste, koffer=koffer, abstieg=abstieg).items():
        f().save(HIER / f"{name}.png"); print(name)
