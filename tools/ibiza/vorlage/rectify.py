"""Schraegbild (Dollhouse-Standbild eines Rundgangs) auf die Bodenebene entzerren. Kameralage aus den Bild-Metadaten (Koordinaten
linkshaendig: x rechts, y oben, z vorn; Kamera blickt entlang +z). python rectify.py <mp_json> <bildindex> <bild> <fovV> <out> [x0 z0 x1 z1 ppm]"""
import sys, json, math
import numpy as np
from PIL import Image
d = json.load(open(sys.argv[1], encoding="utf-8")); m = json.loads(d["images"][int(sys.argv[2])]["metadata"])
im = Image.open(sys.argv[3]).convert("RGB"); fov = float(sys.argv[4]); out = sys.argv[5]
x0, z0, x1, z1, ppm = (float(v) for v in sys.argv[6:11]) if len(sys.argv) > 10 else (-32, -18, 26, 12, 20)
C = np.array([m["camera_position"][k] for k in "xyz"]); q = m["camera_quaternion"]; qx, qy, qz, qw = q["x"], q["y"], q["z"], q["w"]
R = np.array([[1 - 2 * (qy * qy + qz * qz), 2 * (qx * qy - qw * qz), 2 * (qx * qz + qw * qy)],
              [2 * (qx * qy + qw * qz), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz - qw * qx)],
              [2 * (qx * qz - qw * qy), 2 * (qy * qz + qw * qx), 1 - 2 * (qx * qx + qy * qy)]])
right, up, fwd = R[:, 0], R[:, 1], R[:, 2]
W, H = im.size; f = (H / 2) / math.tan(math.radians(fov) / 2)
w, h = int((x1 - x0) * ppm), int((z1 - z0) * ppm)
X, Zs = np.meshgrid(x0 + (np.arange(w) + 0.5) / ppm, z1 - (np.arange(h) + 0.5) / ppm)     # Bild oben = +z? nein: Schirm y = -z -> oben = z1
P = np.stack([X - C[0], np.zeros_like(X) - C[1], Zs - C[2]], -1)
xc, yc, zc = P @ right, P @ up, P @ fwd
u = W / 2 + f * xc / zc; v = H / 2 - f * yc / zc
a = np.asarray(im); ok = (zc > 0) & (u >= 0) & (u < W - 1) & (v >= 0) & (v < H - 1)
o = np.zeros((h, w, 3), np.uint8); o[ok] = a[v[ok].astype(int), u[ok].astype(int)]
Image.fromarray(o).save(out, quality=90); print(out, o.shape, "fwd", fwd.round(2))
