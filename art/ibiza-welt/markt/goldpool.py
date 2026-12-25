"""Goldener Pool: die Wasserfläche des Pool Palace aus der gebackenen Karte, in Gold umgefärbt (Muster und Lichtlinien bleiben), sonst durchsichtig.
Aufruf im Projektordner: python art/ibiza-welt/markt/goldpool.py -> goldpool.png (halbe Auflösung, 16 Bildpunkte je Feld), Lage: Feld (40, 88)."""
import pathlib
import numpy as np
from PIL import Image, ImageFilter
R = pathlib.Path(__file__).resolve().parents[3]; X0, Y0, X1, Y1, T, C = 40, 88, 66, 116, 32, 512
im = Image.new("RGB", ((X1 - X0) * T, (Y1 - Y0) * T))
for cy in range(Y0 * T // C, (Y1 * T - 1) // C + 1):
    for cx in range(X0 * T // C, (X1 * T - 1) // C + 1): im.paste(Image.open(R / f"art/ibiza/base-0-{cx}-{cy}.webp").convert("RGB"), (cx * C - X0 * T, cy * C - Y0 * T))
a = np.asarray(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
m = Image.fromarray(((b > 190) & (b - r > 28) & (g > 130)).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(21)).filter(ImageFilter.MaxFilter(13))  # Löcher zu, Blütenblätter daneben weg
hell = (a.sum(axis=2) / 765.0)[..., None]
gold = np.clip(np.array([150, 96, 8]) + hell * np.array([120, 150, 120]), 0, 255)
out = np.dstack([gold.astype(np.uint8), np.asarray(m)])
Image.fromarray(out, "RGBA").resize((im.width // 2, im.height // 2), Image.NEAREST).quantize(48).save(pathlib.Path(__file__).with_name("goldpool.png"), optimize=True)
