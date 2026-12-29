"""Wo auf der Außenkarte Laub steht: js/park/jahreszeit/kronen.gen.js, für die blühenden und die bunten Bäume des Pakets „jahreszeit“.
Aufruf: python tools/park/saison.py (nach render.py, liest art/park/karte-park). Je Zelle von anderthalb Feldern eine Stelle (stelle() in js/park/jahreszeit/schmuck.js,
dieselbe Rechnung) und eine Ziffer: 0 kein Laub, 1 Laub unter den Figuren, 2 Laub darüber; drei Zellen je Zeichen. Die Nadelbäume der Polarwelt bleiben, wie sie sind."""
import json, pathlib, subprocess
import numpy as np
from PIL import Image

WURZEL = pathlib.Path(__file__).resolve().parents[2]; ART = WURZEL / "art/park/karte-park"; ZIEL = WURZEL / "js/park/jahreszeit/kronen.gen.js"
N, W, R, ABC = 374, 17920, 15, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"          # Zellen je Seite, Pixel je Seite, halbe Kantenlänge der Probe


def ebene(name):
    im = Image.new("RGBA", (W, W))
    for f in ART.glob(f"{name}-0-*.webp"): x, y = map(int, f.stem.split("-")[2:]); im.paste(Image.open(f).convert("RGBA"), (x * 512, y * 512))
    return np.asarray(im)


def main():
    js = "import('./js/park/jahreszeit/schmuck.js').then(m=>{const l=[];for(let i=0;i<%d;i++)l.push(m.stelle(i%%%d,Math.floor(i/%d)));console.log(JSON.stringify(l))})" % (N * N, N, N)
    orte = json.loads(subprocess.run(["node", "-e", js], cwd=WURZEL, capture_output=True, text=True, check=True).stdout)
    polar = "import('./js/park/daten.gen.js').then(m=>console.log(JSON.stringify(m.PARK.orte.polar.umriss.map(p=>p.map(v=>v/m.PARK.karte.feld)))))"
    P = json.loads(subprocess.run(["node", "-e", polar], cwd=WURZEL, capture_output=True, text=True, check=True).stdout)
    def drin(x, y): return sum((a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] for a, b in zip(P, P[1:] + P[:1])) % 2 == 1
    unten, oben = ebene("base"), ebene("top"); out = []
    for x, y in orte:
        X, Y = int(x * 32), int(y * 32); s = (slice(max(0, Y - R), Y + R), slice(max(0, X - R), X + R)); t = oben[s][..., 3:] > 0
        if not t.size or drin(x, y): out.append(0); continue
        c = np.where(t, oben[s][..., :3], unten[s][..., :3]).astype(int); r, g, b = c[..., 0], c[..., 1], c[..., 2]
        laub = (g > r + 14) & (g > b + 14); dunkel = laub & (g < 118)                                                        # Rasen ist gleichmäßig hell, Laub hat dunkle Lücken
        out.append(0 if laub.mean() < 0.74 or dunkel.mean() < 0.12 else 2 if t.mean() > 0.5 else 1)
    out += [0] * (-len(out) % 3); z = "".join(ABC[a + 4 * b + 16 * c] for a, b, c in zip(out[::3], out[1::3], out[2::3]))
    ZIEL.write_text(f"// Erzeugt von tools/park/saison.py, nicht von Hand ändern. Je Zelle (Reihe für Reihe, {N} je Reihe): 0 kein Laub, 1 unter, 2 über den Figuren; drei Zellen je Zeichen\nexport const N = {N};\nexport const LAUB = '{z}';\n", encoding="utf-8", newline="\n")
    print({k: out.count(k) for k in (0, 1, 2)}, ZIEL.stat().st_size, "Bytes"); return orte, out


if __name__ == "__main__": main()
