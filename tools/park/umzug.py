"""Umzug einer Park-Karte: aus den Verzeichnissen der Ibiza-Welt in die der Park-Welt. Anleitung: docs/park/karten-umzug.md.

Eine Karte, die tools/ibiza/zusatz.py auf die alte Art geschrieben hat, liegt hier:
  js/quest/karten/<id>.gen.js, js/ibiza/orte/<id>.gen.js, je zwei Zeilen in js/quest/karten/index.js und js/ibiza/orte/index.js, art/ibiza/in-<id>/
Nach dem Umzug liegt sie dort, wohin zusatz.py mit der Park-Ablage (zusatz.park()) sie gleich geschrieben hätte, Byte für Byte gleich:
  js/park/karten/<id>.gen.js, js/park/orte/<id>.gen.js, je zwei Zeilen in js/park/karten/index.js und js/park/orte/index.js, art/park/karte-<id>/
Der Bildpfad in den gen-Dateien (bake.dir) wird dabei umgeschrieben. Sonst fasst das Werkzeug nichts an.

    python tools/park/umzug.py park-gaenge              # eine Karte (oder mehrere Kennungen hintereinander)
    python tools/park/umzug.py alle                     # alle Karten am alten Ort, deren Kennung mit „park“ beginnt
    python tools/park/umzug.py alle --probe             # Probelauf: zeigt nur, was geschähe
    python tools/park/umzug.py alle --wurzel <ordner>   # anderer Arbeitsbaum
    python tools/park/umzug.py selbsttest <ordner>      # schreibt Probekarten in einen leeren Ordner und zieht sie um (test/park/karten.test.mjs)

Ein zweiter Aufruf ändert nichts. Liegt eine Karte an beiden Orten (nach dem Umzug auf die alte Art neu geschrieben), ersetzt der alte Ort den neuen.
Geprüft wird vor dem ersten Schritt: Stimmt bei einer Karte etwas nicht, geschieht bei keiner etwas."""
import hashlib, json, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT / "tools/ibiza"))
import zusatz

ALT, NEU = zusatz.IBIZA, zusatz.PARK
PARK_ID = re.compile(r"^park[a-z0-9-]*$")            # alles, was mit „park“ beginnt; dass es park oder park-<ziel> heißt („Feste Kennungen“), prüft test/park/karten.test.mjs
lies = lambda p: p.read_text(encoding="utf-8")


def fehler(text):
    raise SystemExit(f"umzug.py: {text}")


def _schreibe(p, s):
    p.parent.mkdir(parents=True, exist_ok=True); p.write_text(s, encoding="utf-8", newline="\n")


def _ordner(a, n):
    if n.exists(): shutil.rmtree(n)
    n.parent.mkdir(parents=True, exist_ok=True); shutil.move(str(a), str(n))


def _ohne(s, kid):
    """Text eines Verzeichnisses ohne die Importzeile und die Eintragszeile der Karte"""
    k = re.escape(kid)
    for name in set(re.findall(rf"^import (\w+) from '\./{k}\.gen\.js';$", s, re.M)):
        s = re.sub(rf"^(?:import {name} from '\./{k}\.gen\.js';|[ \t]*(?:'{k}': |\.\.\.){name},)\n", "", s, flags=re.M)
    return s


def kennungen(W):
    """Kennungen des Parks, von denen am alten Ort noch etwas liegt: Datei, Bildordner oder Verzeichniszeile"""
    vor = pathlib.PurePosixPath(ALT["bilder"]).name.format(id="")                                   # „in-“
    ids = {p.name[:-len(".gen.js")] for t in ("karten", "orte") for p in (W / ALT[t]).glob("park*.gen.js")}
    ids |= {p.name[len(vor):] for p in (W / ALT["bilder"]).parent.glob(vor + "park*") if p.is_dir()}
    for t in ("karten", "orte"):
        p = W / ALT[t] / "index.js"
        if p.exists(): ids |= set(re.findall(r"'\./(park[a-z0-9-]*)\.gen\.js'", lies(p)))
    return sorted(k for k in ids if PARK_ID.match(k))


def plan(W, kid):
    """Was für eine Karte zu tun ist -> ([Fehler], [(Text, Funktion)]). Beides leer: Die Karte ist schon umgezogen."""
    F, S = [], []
    rel = lambda p: p.relative_to(W).as_posix()
    alt = {t: W / ALT[t] / f"{kid}.gen.js" for t in ("karten", "orte")}; neu = {t: W / NEU[t] / f"{kid}.gen.js" for t in ("karten", "orte")}
    ab, nb = W / ALT["bilder"].format(id=kid), W / NEU["bilder"].format(id=kid)
    um = lambda s: re.sub(re.escape(ALT["bilder"].format(id=kid)) + r"(?![a-z0-9-])", NEU["bilder"].format(id=kid), s)
    for t in ("karten", "orte"):
        if not alt[t].exists() and not neu[t].exists(): F.append(f"{rel(alt[t])} fehlt, und {rel(neu[t])} gibt es auch nicht")
    k = alt["karten"] if alt["karten"].exists() else neu["karten"]
    if k.exists():                                      # dieselben Bedingungen wie zusatz.schreibe mit der Park-Ablage
        try: m = json.loads(lies(k).split("export default ", 1)[1].rstrip().rstrip(";"))
        except (IndexError, ValueError): m = None
        if not isinstance(m, dict): F.append(f"{rel(k)} ist kein Missionsobjekt, wie zusatz.py es schreibt")
        else:
            if m.get("id") != f"ibiza-{kid}": F.append(f"{rel(k)}: id der Mission muss ibiza-{kid} sein")
            if not (m.get("welt") or {}).get("name"): F.append(f"{rel(k)}: welt.name fehlt (im Park Pflicht, sonst heißt die Karte „Playa Rüther“); die Karte mit welt=dict(name=…) neu schreiben")
            d = (m.get("bake") or {}).get("dir")
            if d and um(d) != NEU["bilder"].format(id=kid): F.append(f"{rel(k)}: bake.dir {d} ist nicht der Bildordner der Karte")
    for t in ("karten", "orte"):
        a, n = alt[t], neu[t]
        if a.exists(): S.append((f"verschiebe {rel(a)} -> {rel(n)}" + (" (ersetzt die Datei dort)" if n.exists() else ""), lambda a=a, n=n: (_schreibe(n, um(lies(a))), a.unlink())))
        elif n.exists() and um(lies(n)) != lies(n): S.append((f"schreibe den Bildpfad in {rel(n)} um", lambda n=n: _schreibe(n, um(lies(n)))))
    if ab.is_dir(): S.append((f"verschiebe {rel(ab)}/ -> {rel(nb)}/ ({sum(1 for _ in ab.iterdir())} Datei(en)" + (", ersetzt den Ordner dort)" if nb.exists() else ")"), lambda: _ordner(ab, nb)))
    for t in ("karten", "orte"):
        p = W / ALT[t] / "index.js"
        if p.exists() and _ohne(lies(p), kid) != lies(p): S.append((f"entferne die Zeilen der Karte aus {rel(p)}", lambda p=p: _schreibe(p, _ohne(lies(p), kid))))
    offen = [f"{NEU[t]}/index.js" for t in ("karten", "orte") if not (W / NEU[t] / "index.js").exists() or f"'./{kid}.gen.js'" not in lies(W / NEU[t] / "index.js")]
    if offen: S.append((f"trage die Karte ein in {' und '.join(offen)}", lambda: zusatz.eintragen(kid, NEU)))
    return F, S


def lauf(W, wer, probe=False):
    """Karten umziehen. wer: Liste von Kennungen oder ["alle"]. -> Anzahl der Schritte (0: Es war nichts zu tun)."""
    zusatz.ZIEL = W
    ids = kennungen(W) if wer == ["alle"] else list(dict.fromkeys(wer))
    for kid in ids:
        if not PARK_ID.match(kid): fehler(f"Kennung {kid!r}: Umgezogen werden nur Karten des Parks (park…). Nichts geändert.")
    P = {kid: plan(W, kid) for kid in ids}
    F = [f"{kid}: {f}" for kid, (fs, _) in P.items() for f in fs]
    if F: fehler("Nichts geändert.\n  " + "\n  ".join(F))
    n = 0
    for kid, (_, S) in P.items():
        if not S: print(f"{kid}: nichts zu tun, liegt schon in {NEU['karten']}/ und {NEU['orte']}/")
        for text, tu in S:
            print(f"{kid}: {'würde: ' if probe else ''}{text}")
            if not probe: tu()
            n += 1
    if not ids: print(f"Nichts zu tun: In {ALT['karten']}/, {ALT['orte']}/ und {pathlib.PurePosixPath(ALT['bilder']).parent}/ liegt keine Karte des Parks.")
    elif n: print(f"{n} Schritt(e) " + ("im Probelauf, nichts geändert." if probe else "ausgeführt. Jetzt: node --test test/park/karten.test.mjs test/ibiza-welt/zusatzkarten.test.mjs"))
    return n


def _baum(W):
    return {p.relative_to(W).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(W.rglob("*")) if p.is_file()}


def selbsttest(ordner):
    """Drei Probekarten auf die alte Art in einen leeren Ordner schreiben (eine der Ibiza-Welt, zwei des Parks) und die des Parks umziehen. Das Ergebnis muss
    Byte für Byte dem gleichen, was zusatz.py mit der Park-Ablage gleich geschrieben hätte (<ordner>/alt gegen <ordner>/neu)."""
    from PIL import Image
    O = pathlib.Path(ordner).resolve()
    if O.exists() and any(O.iterdir()): fehler(f"{O} ist nicht leer")
    feld = lambda *z: ["#" * 12, *("#" + r.ljust(10, ".") + "#" for r in z), "#" * 12]
    K = {"stadt-probe": ("Probestadt", feld("", "..PP", "..PP", ""), None, dict(frei=True, name="Probestadt", hin="Nur im Test.")),
         "park": ("Probepark", feld("....####", "....####", ".....g", "", ".PP", ".PP"), {"g": {"name": "Abgang", "enter": "park-gaenge"}}, dict(frei=True, massstab=1.28, name="Probepark", hin="Nur im Test.")),
         "park-gaenge": ("Probegang", feld("x", "..PP", "..PP"), {"x": {"name": "Aufgang", "enter": "back"}}, dict(name="Probepark"))}
    orte = {"park": {"park.platz": dict(name="Probeplatz", rect=[1, 4, 10, 6], kind="platz", tags=["treffpunkt"], teil="park", spots=dict(treff=[[5.5, 5.5]]))}}

    def baue(W, kid, ablage, grau=160, welt=None):
        zusatz.ZIEL = W
        name, rows, legend, w = K[kid]
        bake = zusatz.backe(kid, (Image.new("RGB", (len(rows[0]) * 32, len(rows) * 32), (120, grau, 110)), None), schnell=True, ablage=ablage)
        zusatz.schreibe(kid, zusatz.mission(kid, name, rows, legend=legend, bake=bake, welt=w if welt is None else welt), orte.get(kid, {}), ablage=ablage)

    A, N, X = O / "alt", O / "neu", O / "fehler"
    for kid in K: baue(A, kid, ALT)                                                                  # alles auf die alte Art
    vor = _baum(A)
    assert lauf(A, ["alle"], probe=True) == 12 and _baum(A) == vor, "der Probelauf ändert nichts"
    assert lauf(A, ["park-gaenge"]) == 6 and (A / "js/park/karten/park-gaenge.gen.js").exists() and (A / "js/quest/karten/park.gen.js").exists(), "eine Kennung: nur diese Karte"
    plan(A, "park")[1][0][1]()                                                                       # abgebrochener Lauf: Von der Karte park ist nur der erste Schritt geschehen
    assert lauf(A, ["alle"]) == 5, "derselbe Aufruf setzt einen abgebrochenen Lauf fort"
    nach = _baum(A)
    assert lauf(A, ["alle"]) == 0 and lauf(A, ["park", "park-gaenge"]) == 0 and _baum(A) == nach, "der zweite Aufruf ändert nichts"
    assert not [f for f in nach if "park" in f and not f.startswith(("js/park/", "art/park/"))], "am alten Ort liegt nichts vom Park mehr"
    assert [f for f in nach if "stadt-probe" in f and f.startswith(("js/quest/karten/", "js/ibiza/orte/", "art/ibiza/in-stadt-probe/"))] == [f for f in nach if "stadt-probe" in f] and "stadt-probe" in lies(A / "js/quest/karten/index.js"), "die Karte der Ibiza-Welt bleibt, wo sie ist"
    s = lies(A / "js/park/karten/park.gen.js")
    assert '"dir":"art/park/karte-park"' in s and "art/ibiza" not in s, "der Bildpfad ist umgeschrieben"
    baue(N, "stadt-probe", ALT); baue(N, "park-gaenge", NEU); baue(N, "park", NEU)                   # dasselbe gleich mit der Park-Ablage geschrieben
    assert _baum(A) == _baum(N), "umgezogen = gleich im Park geschrieben"
    baue(A, "park", ALT, grau=90); baue(N, "park", NEU, grau=90)                                     # nach dem Umzug auf die alte Art neu geschrieben
    assert lauf(A, ["alle"]) == 5 and _baum(A) == _baum(N), "der alte Ort ersetzt den neuen"
    baue(X, "park", ALT); baue(X, "park-gaenge", ALT, welt={}); vor = _baum(X)                       # ohne welt.name: nichts geschieht, auch nicht bei der anderen Karte
    for wer in (["alle"], ["park", "park-gaenge"], ["stadt-probe"], ["park-fehlt"]):
        try: lauf(X, wer)
        except SystemExit: assert _baum(X) == vor, wer
        else: raise AssertionError(f"{wer}: muss abbrechen")
    print("Selbsttest in Ordnung")


if __name__ == "__main__":
    a = sys.argv[1:]
    probe = "--probe" in a; a = [x for x in a if x != "--probe"]
    W = ROOT
    if "--wurzel" in a[:-1]: i = a.index("--wurzel"); W = pathlib.Path(a[i + 1]).resolve(); del a[i:i + 2]
    if len(a) == 2 and a[0] == "selbsttest": selbsttest(a[1])
    elif a and not any(x.startswith("-") for x in a) and ("alle" not in a or a == ["alle"]): lauf(W, a, probe)
    else: print(__doc__)
