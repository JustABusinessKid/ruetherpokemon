"""Die Innenraeume der Ibiza-Welt (1 Feld = 1,25 m), Aufteilung und Einrichtung nach den offiziellen 3D-Rundgaengen
(docs/superpowers/research/2026-12-15-ibiza-innen.md, „Dritte Runde“). Jedes Modul liefert build() -> {id: Funktion -> Room};
export.py backt die Bilder, game.py schreibt die Spieldaten."""
import rooms_a, rooms_b, rooms_c, rooms_d

MODS = (rooms_a, rooms_b, rooms_c, rooms_d)


def build(only=None):
    out = {}
    for mod in MODS:
        for rid, fn in mod.build().items():
            if only is None or rid in only: out[rid] = fn()
    return out


if __name__ == "__main__":      # python rooms.py <id> <datei.png>: einen Raum zur Kontrolle rendern
    import sys
    from PIL import Image
    r = build([sys.argv[1]])[sys.argv[1]]
    base, top = r.render()
    Image.alpha_composite(base, top).convert("RGB").save(sys.argv[2])
    print(base.size)
    print("\n".join("".join(row) for row in r.g))
