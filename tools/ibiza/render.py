"""Fenster der Ibiza-Welt zusammensetzen: Boden, Flaechen, Schatten, Gebaeude, Objekte -> (base RGB, top RGBA)."""
import numpy as np
from PIL import Image
import ground, flat, buildings, props, pal as P


def shade(rgb, sh):
    """Schatten: Palettenfarben abdunkeln (ein fester Schattenton je Farbe)."""
    m = sh > 0
    c = rgb[m].astype(np.float32)
    rgb[m] = (c * 0.66 + np.array(P.SHADOW, np.float32) * 0.34).astype(np.uint8)


def window(px0, py0, w, h):
    rgb, cls = ground.paint(px0, py0, w, h)
    flat.pools(rgb, px0, py0)
    im = Image.fromarray(rgb, "RGB")
    flat.vector(im, px0, py0)
    rgb = np.asarray(im).copy()
    sh = np.zeros((h, w), np.uint8)
    buildings.shadows(sh, px0, py0)
    props.shadows(sh, px0, py0)
    shade(rgb, sh)
    base = Image.fromarray(rgb, "RGB").convert("RGBA")
    buildings.draw(base, px0, py0)
    top = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    props.draw(base, top, px0, py0)
    return base, top
