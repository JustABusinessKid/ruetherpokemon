"""Innenraeume der Hafenstadt bauen und ansehen.
    python tools/park/innen_hafen_bau.py probe <ordner> [kennung …]   Raeume rendern (ohne Schreiben) und als PNG in den Ordner legen, Feldraster ausgeben
    python tools/park/innen_hafen_bau.py bau [kennung …]              Bilder backen, Karten und Orte schreiben (tools/ibiza/zusatz.py park raum)
    python tools/park/innen_hafen_bau.py bild <ordner> [kennung …]    gebackene Stuecke je Karte wieder zu einem PNG zusammensetzen
Ohne Kennungen: alle Karten aus innen_hafen.build()."""
import pathlib, sys

HIER = pathlib.Path(__file__).resolve().parent
ROOT = HIER.parent.parent
sys.path.insert(0, str(HIER)); sys.path.insert(0, str(HIER.parent / "ibiza"))
from PIL import Image
import zusatz, sprites as SPR
zusatz.park()          # js/park/karten, js/park/orte, art/park/karte-<id>
import innen_hafen as M
import innen_hafen_basis as B


def probe(ordner, kennungen):
    SPR.PEOPLE = False
    for kid in kennungen:
        try: r = M.build()[kid]()
        except AssertionError as e: print(f"{kid}: FEHLER {e}"); continue
        base, top = r.render()
        im = Image.alpha_composite(base, top)
        if max(im.size) < 700: im = im.resize((im.width * 2, im.height * 2), Image.NEAREST)
        im.save(pathlib.Path(ordner) / f"{kid}.png")
        k = B.felder(r)
        print(f"{kid}: {r.w} x {r.h} Felder, begehbar {k['boden']}, Wasser {k['wasser']}, Moebel {k['moebel']}, Stellen {({a: len(b) for a, b in r.spots.items()})}")
        for j, row in enumerate(r.g): print(f"{j:3d} " + "".join(row))


def bild(ordner, kennungen):
    for kid in kennungen:
        d = ROOT / f"art/park/karte-{kid}"
        xs = sorted({int(f.stem.split("-")[2]) for f in d.glob("base-0-*.webp")}); ys = sorted({int(f.stem.split("-")[3]) for f in d.glob("base-0-*.webp")})
        teile = {(x, y): Image.open(d / f"base-0-{x}-{y}.webp") for x in xs for y in ys}
        W = sum(teile[(x, 0)].width for x in xs); Hh = sum(teile[(0, y)].height for y in ys)
        im = Image.new("RGBA", (W, Hh))
        for (x, y), t in teile.items():
            im.paste(t.convert("RGBA"), (x * 512, y * 512))
            o = d / f"top-0-{x}-{y}.webp"
            if o.exists(): im.alpha_composite(Image.open(o).convert("RGBA"), (x * 512, y * 512))
        if max(im.size) < 700: im = im.resize((im.width * 2, im.height * 2), Image.NEAREST)
        im.save(pathlib.Path(ordner) / f"{kid}-gebacken.png")
        print(f"{kid}: {W} x {Hh} Pixel, {sum(f.stat().st_size for f in d.glob('*.webp')) / 1e6:.2f} MB")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] == "probe": probe(a[1], a[2:] or list(M.build()))
    elif a and a[0] == "bild": bild(a[1], a[2:] or list(M.build()))
    elif a and a[0] == "bau":
        for kid in a[1:] or list(M.build()): zusatz.raum(M, kid)
    else: print(__doc__)
