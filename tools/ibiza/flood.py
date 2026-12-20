"""Flutkarte der Ibiza-Welt -> art/ibiza/flood.png (Graustufen, 2 px/m): Gelaendehoehe 0..254 fuer Starkregen und Ueberschwemmung,
255 = fest (Gebaeude, Meer: dort steht nie Flutwasser). Pools laufen mit ueber: Sie liegen so hoch wie ihr Beckenrand (v30, Sebi:
„warum bleiben die Pools blau“), das Lehmwasser deckt sie zu, sobald ihre Umgebung geflutet ist. Das Spiel flutet alles, was unter dem Pegel liegt (js/quest/ibiza-weather.js).
Die Hoehe ist erfunden, aber aus dem echten Belag abgeleitet: Asphalt und Pflaster liegen tief, Rasen mittel, Sand schluckt, Beete, Decks
und Duenen bleiben lange trocken; dazu weite Senken (Rauschen) und Rinnsale ueber den Strand zum Meer."""
import pathlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F, scene as S

BASE = {S.ASPH: .10, S.DIRT: .22, S.PAVE: .30, S.EARTH: .34, S.TERRA: .36, S.SOIL: .46, S.FARM: .50, S.LAWN: .52, S.SAND: .60,
        S.FOREST: .66, S.SCRUB: .70, S.PINE: .70, S.BED: .72, S.DECK: .80, S.DUNE: .88}


def noise(seed, sigma, stretch=1.0):
    """Weiches Rauschen -1..1 mit Wellenlaenge ~4 sigma (Meter); stretch > 1 zieht es entlang y (zum Meer) lang."""
    r = np.random.default_rng(seed).standard_normal((S.GH, S.GW)).astype(np.float32)
    n = ndi.gaussian_filter(r, (sigma * S.GP * stretch, sigma * S.GP), mode="wrap")
    return n / np.abs(n).max()


def field():
    G = S.ground()
    pool = S.mask_poly([p["m"] for p in S.pools()])
    solid = S.building_mask() | np.isin(G, S.WATER)
    h = np.full(G.shape, .5, np.float32)
    for c, v in BASE.items():
        h[G == c] = v
    free = (~(solid | pool)).astype(np.float32)              # weich, ohne dass feste Flaechen oder Becken hineinbluten
    h = ndi.gaussian_filter(h * free, 5) / np.maximum(ndi.gaussian_filter(free, 5), 1e-3)
    h += noise(11, 22) * .16 + noise(12, 7) * .06            # weite Senken und kleine Mulden
    sand = np.isin(G, (S.SAND, S.DUNE))
    d = S.shore_dist()
    h -= np.where(sand, .26 * np.clip(1 - d / 7, 0, 1), 0)   # Brandung laeuft bei Sturm den Strand hoch
    rill = np.clip(1 - np.abs(noise(13, 5, 4)) / .07, 0, 1)   # Rinnsale: Taeler eines laengs gezogenen Rauschens
    h -= np.where(sand, .34 * rill, 0)
    # Pools: Hoehe des naechsten Bodens am Beckenrand (plus ein Hauch, damit erst der Rand nass wird)
    idx = ndi.distance_transform_edt(pool | solid, return_distances=False, return_indices=True)
    h = np.where(pool & ~solid, h[idx[0], idx[1]] + .012, h)
    return np.clip(h, .02, .97), solid


def write():
    h, solid = field()
    k = 2                                                     # 4 px/m -> 2 px/m
    f = (~solid).astype(np.float32).reshape(S.GH // k, k, S.GW // k, k).sum(axis=(1, 3))
    hs = (h * ~solid).reshape(S.GH // k, k, S.GW // k, k).sum(axis=(1, 3)) / np.maximum(f, 1)
    out = np.where(f >= 2, np.round(hs * 254), 255).astype(np.uint8)
    p = F.ROOT / "art/ibiza/flood.png"
    Image.fromarray(out).save(p, optimize=True)
    return p, out


if __name__ == "__main__":
    p, out = write()
    free = out < 255
    print(p, out.shape, p.stat().st_size, "Bytes;", " ".join(f"Pegel {L:.2f}: {100 * (out[free] < L * 255).mean():.0f} %" for L in (.2, .35, .5, .65, .8, 1)))
