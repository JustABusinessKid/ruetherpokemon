"""Backt die Karten der Gruppe Betriebshof, Toiletten, Flughafen-Lounge (tools/park/innen_betrieb.py) über tools/ibiza/zusatz.py.
    python tools/park/innen_betrieb_bau.py                      alle Karten backen und eintragen
    python tools/park/innen_betrieb_bau.py park-wc park-lounge  nur diese
    python tools/park/innen_betrieb_bau.py --bild <ordner>      nichts backen: jede Karte aus ihren gebackenen Stücken zu einem PNG zusammensetzen (zum Ansehen)
Danach: node --test test/park/innen-betrieb.test.mjs test/ibiza-welt/zusatzkarten.test.mjs"""
import pathlib, sys

HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER)); sys.path.insert(0, str(HIER.parent / "ibiza"))
import zusatz, innen_betrieb
zusatz.park()          # js/park/karten, js/park/orte, art/park/karte-<id>


def zusammensetzen(kid, ordner):
    """base- und top-Stücke der feinsten Stufe wieder zu einem Bild fügen: So sieht die Karte im Spiel aus (ohne Figuren)"""
    from PIL import Image
    d = zusatz.ROOT / f"art/park/karte-{kid}"
    teile = {}
    for f in [*d.glob("base-0-*-*.webp"), *d.glob("top-0-*-*.webp")]:
        lage, _, x, y = f.stem.split("-")
        teile[(lage, int(x), int(y))] = Image.open(f)
    w = sum(im.width for (lage, x, y), im in teile.items() if lage == "base" and y == 0)
    h = sum(im.height for (lage, x, y), im in teile.items() if lage == "base" and x == 0)
    bild = Image.new("RGBA", (w, h))
    for lage in ("base", "top"):
        for (l, x, y), im in teile.items():
            if l == lage: bild.alpha_composite(im.convert("RGBA"), (x * zusatz.CHUNK, y * zusatz.CHUNK))
    ziel = pathlib.Path(ordner) / f"{kid}.png"
    ziel.parent.mkdir(parents=True, exist_ok=True)
    bild.convert("RGB").resize((w * 2, h * 2), Image.NEAREST).save(ziel)
    return ziel, w, h


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["--bild"]:
        for kid in a[2:] or list(innen_betrieb.build()): print(*zusammensetzen(kid, a[1]))
    else:
        for kid in a or list(innen_betrieb.build()):
            zusatz.raum(innen_betrieb, kid)
            if kid == "park-wc": innen_betrieb.schilder(zusatz.ROOT / "art/park/karte-park-wc")
