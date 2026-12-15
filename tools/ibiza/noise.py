"""Deterministisches Rauschen auf Weltpixeln (nahtlos ueber Stueckgrenzen)."""
import numpy as np


def hash2(X, Y, seed=0):
    """Gleichverteilt [0,1) je ganzzahligem (X, Y)."""
    X = np.asarray(X, np.int64); Y = np.asarray(Y, np.int64)
    n = (X * 374761393 + Y * 668265263 + seed * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    n = n ^ (n >> 16)
    return (n & 0xFFFFFF) / float(0x1000000)


def value(X, Y, scale, seed=0):
    """Weiches Rauschen [0,1], Zellgroesse scale Pixel, bilinear mit Glaettung."""
    fx, fy = X / scale, Y / scale
    x0, y0 = np.floor(fx).astype(np.int64), np.floor(fy).astype(np.int64)
    tx, ty = fx - x0, fy - y0
    tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty)
    a, b = hash2(x0, y0, seed), hash2(x0 + 1, y0, seed)
    c, d = hash2(x0, y0 + 1, seed), hash2(x0 + 1, y0 + 1, seed)
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty


def fbm(X, Y, scale, seed=0, octaves=3):
    v = 0.0; amp = 0.5; tot = 0.0
    for o in range(octaves):
        v = v + amp * value(X, Y, scale / (2 ** o), seed + o * 17); tot += amp; amp *= 0.5
    return v / tot


def rnd(seed):
    """Kleiner Zufallsgenerator fuer Objekte (reproduzierbar je Objekt)."""
    return np.random.default_rng(int(seed) & 0x7FFFFFFF)


def cells(X, Y, size, seed=0):
    """Zellrauschen: Abstand zum naechsten und zweitnaechsten Kern, Versatz zum naechsten Kern, Zufallswert der Zelle."""
    cx, cy = X // size, Y // size
    d1 = np.full(X.shape, 1e9); d2 = np.full(X.shape, 1e9)
    ox = np.zeros(X.shape); oy = np.zeros(X.shape); idv = np.zeros(X.shape)
    for jy in (-1, 0, 1):
        for jx in (-1, 0, 1):
            gx, gy = cx + jx, cy + jy
            px = (gx + hash2(gx, gy, seed)) * size; py = (gy + hash2(gx, gy, seed + 7)) * size
            dx, dy = X - px, Y - py
            d = np.sqrt(dx * dx + dy * dy)
            nearer = d < d1
            d2 = np.where(nearer, d1, np.minimum(d2, d))
            ox = np.where(nearer, dx, ox); oy = np.where(nearer, dy, oy)
            idv = np.where(nearer, hash2(gx, gy, seed + 13), idv)
            d1 = np.where(nearer, d, d1)
    return d1, d2, ox, oy, idv
