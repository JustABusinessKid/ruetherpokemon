"""Zusatzkarten der Ibiza-Welt: Karten ausserhalb von js/quest/ibiza.js (Ibiza-Stadt, Dach, Tunnel, Meer, einzelne Raeume).
Dieses Werkzeug schreibt je Karte zwei Dateien und traegt sie in zwei Verzeichnisse ein, sonst fasst es nichts an
(js/quest/ibiza.js und js/ibiza/orte.gen.js bleiben, wie sie sind):
  js/quest/karten/<id>.gen.js   Missionsobjekt wie ein Eintrag in INTERIORS, dazu welt = Eigenschaften der Karte
  js/ibiza/orte/<id>.gen.js     Orte dieser Karte wie in orte.gen.js (map = <id>)
  js/quest/karten/index.js, js/ibiza/orte/index.js   je eine Importzeile und eine Eintragszeile
  art/ibiza/in-<id>/            gebackene Bilder (backe)
Anleitung mit Kleinstbeispiel: docs/ibiza-welt.md, „Zusatzkarten: so geht es“.

Wohin geschrieben wird, sagt die Ablage (drei Angaben: Verzeichnis der Karten, Verzeichnis der Orte, Bildordner). Vorgabe ist IBIZA, also die Zeilen oben.
Die Park-Welt hat eigene Verzeichnisse (PARK, Anleitung: docs/park/karten-umzug.md):
  js/park/karten/<id>.gen.js, js/park/orte/<id>.gen.js, js/park/karten/index.js, js/park/orte/index.js, art/park/karte-<id>/
Dort ist welt.name Pflicht, und jede Karte trägt mission.wetter (fehlt es, setzt schreibe WETTER ein). Schalter für alles, was danach kommt: zusatz.park().
Für einen einzelnen Aufruf: backe(…, ablage=zusatz.PARK), schreibe(…, ablage=zusatz.PARK), raum(…, ablage=zusatz.PARK). Eine eigene Ablage ist ein dict wie IBIZA.

Aus Python (eigene Backstrasse, z. B. tools/stadt/):
    import sys; sys.path.insert(0, "tools/ibiza"); import zusatz
    bake = zusatz.backe("stadt", fenster, groesse=(9600, 8320))      # oder zusatz.backe("tunnel", (base, top))
    m = zusatz.mission("stadt", "Ibiza-Stadt", rows, legend={"k": {"name": "Kathedrale", "enter": "stadt-kathedrale"}}, bake=bake,
                       welt=dict(frei=True, massstab=2, name="Ibiza-Stadt", hin="Mit dem Bus vom Kreisel oder dem Boot vom Strand."))
    zusatz.schreibe("stadt", m, orte)                                # orte = {"stadt.bushalt": {"name": …, "rect": …, "kind": …, "tags": […], "spots": {…}}, …}

Von der Kommandozeile:
    python tools/ibiza/zusatz.py raum <python-modul> <id>            # ein Raum des Raumbaukastens (inroom.py) als Zusatzkarte
    python tools/ibiza/zusatz.py selbsttest <ordner>                 # baut drei Probekarten in einen leeren Ordner (test/ibiza-welt/zusatzkarten.test.mjs)
    python tools/ibiza/zusatz.py park raum <python-modul> <id>       # „park“ vorweg: dasselbe mit der Park-Ablage
    ZUSATZ_NUR_DATEN=1 python …                                     # nur Karte und Orte, die gebackenen Bilder bleiben
    python tools/ibiza/zusatz.py park selbsttest <ordner>            # zwei Probekarten mit der Park-Ablage (test/park/karten.test.mjs)
Das Modul fuer „raum“ sieht aus wie tools/ibiza/rooms_d.py: build() -> {id: Funktion -> Room}; dazu, beides freiwillig,
WELT = {id: {…Eigenschaften der Karte…}}, ART = {id: (Art, [Merkmale])} fuer den Ort des ganzen Raums und THEME = {id: "ibiza"} fuer einen
„Raum“ unter freiem Himmel, der sich wie eine Aussenkarte bedienen soll (Tueren unsichtbar, Tipp aufs Gebaeude)."""
import hashlib, importlib, importlib.util, json, math, os, pathlib, re, shutil, sys

HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER))
ROOT = HIER.parent.parent
ZIEL = ROOT                 # dorthin wird geschrieben (der Selbsttest nimmt einen eigenen Ordner)
CHUNK = 512                 # Kantenlaenge eines Bildstuecks, wie tools/ibiza/export.py
KENN = re.compile(r"^[a-z0-9][a-z0-9-]{1,31}$")
WELT = ("frei", "massstab", "name", "hin", "zurueck", "tuer", "plan")
BEGEHBAR = set(".,:_=+P")
# Ablage: wohin Karten, Orte und Bilder kommen (Pfade ab ZIEL; {id} = Kennung der Karte). IBIZA ist die Vorgabe und das Verhalten von jeher.
IBIZA = {"karten": "js/quest/karten", "orte": "js/ibiza/orte", "bilder": "art/ibiza/in-{id}"}
# Park-Welt. Der Bildordner heißt nicht „in-<id>“: Daran erkennt js/quest/ibiza-leute.js (kartenId) die Karten, auf denen die Statisten des Resorts stehen.
# streng: welt.name ist Pflicht (ohne Namen setzt mission() „Playa Rüther“ als place), bake.dir muss der eigene Bildordner sein, und jede Karte trägt wetter.
PARK = {"karten": "js/park/karten", "orte": "js/park/orte", "bilder": "art/park/karte-{id}", "streng": True}
# mission.wetter geht dem Unwetterplan vor (js/quest/flut.js missionsWetter). Ohne das Feld zeigt js/quest/view.js auf jeder Mission „ibiza-…“, also auch auf jeder
# Karte des Parks, Ibizas Unwetter samt Ansage „Gabrielle ist zurück“. WETTER = trocken; mission(…, wetter={…}) geht vor.
WETTER = {"rain": 0, "dark": 0, "storm": 0}
ABLAGE = IBIZA
# Steht in den Park-Verzeichnissen hinter der Klammer (die der Ibiza-Welt haben genug Einträge zwischen Import- und letzter Eintragszeile)
ABSTAND = (
    "  // Diese drei Zeilen bleiben stehen: Beim Zusammenführen (merge=union) fasst Git Änderungen zusammen, zwischen denen höchstens drei Zeilen liegen.\n"
    "  // Ohne sie stünde die Zeile „export const“ doppelt da, sobald zwei Branches in das fast leere Verzeichnis je eine Karte eintragen.\n"
    "  // Einträge kommen darunter.\n")
KOPF = {
    "js/quest/karten/index.js": (
        "// Zusatzkarten der Ibiza-Welt: Karten außerhalb von js/quest/ibiza.js (Ibiza-Stadt, Dach, Tunnel, Meer, einzelne Räume). Je Karte eine Datei\n"
        "// js/quest/karten/<id>.gen.js (Missionsobjekt wie ein Eintrag in INTERIORS, dazu welt: { frei, massstab, name, hin, zurueck, tuer }) und hier genau\n"
        "// eine Importzeile und eine Eintragszeile. Geschrieben von tools/ibiza/zusatz.py (docs/ibiza-welt.md „Zusatzkarten: so geht es“), nicht von Hand.\n"
        "\nexport const KARTEN = {\n};\n"),
    "js/ibiza/orte/index.js": (
        "// Orte der Zusatzkarten (js/quest/karten/index.js): je Karte eine Datei js/ibiza/orte/<id>.gen.js (Orte wie in orte.gen.js, map = Kennung der Karte) und\n"
        "// hier genau eine Importzeile und eine Eintragszeile. js/ibiza/orte.gen.js nimmt sie in ORTE auf. Geschrieben von tools/ibiza/zusatz.py, nicht von Hand.\n"
        "\nexport const ZUSATZ_ORTE = {\n};\n"),
    "js/park/karten/index.js": (
        "// Karten der Park-Welt (docs/park/karten-umzug.md). Je Karte eine Datei js/park/karten/<id>.gen.js (Missionsobjekt wie eine Zusatzkarte der Ibiza-Welt:\n"
        "// id 'ibiza-<id>', dazu welt: { frei, massstab, name, hin, zurueck, tuer, plan }; welt.name ist hier Pflicht) und hier genau eine Importzeile und eine\n"
        "// Eintragszeile. Geschrieben von tools/ibiza/zusatz.py mit der Park-Ablage oder umgezogen von tools/park/umzug.py, nicht von Hand.\n"
        "\nexport const KARTEN = {\n" + ABSTAND + "};\n"),
    "js/park/orte/index.js": (
        "// Orte der Park-Welt (Karten: js/park/karten/index.js). Je Karte eine Datei js/park/orte/<id>.gen.js (Orte wie in js/ibiza/orte.gen.js, map = Kennung der\n"
        "// Karte) und hier genau eine Importzeile und eine Eintragszeile. Der Name ZUSATZ_ORTE ist derselbe wie in js/ibiza/orte/index.js, damit Werkzeug und\n"
        "// Umzug dieselben Zeilen schreiben; im Park sind das alle Orte. Geschrieben von tools/ibiza/zusatz.py oder tools/park/umzug.py, nicht von Hand.\n"
        "\nexport const ZUSATZ_ORTE = {\n" + ABSTAND + "};\n"),
}
dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))


def fehler(text):
    raise SystemExit(f"zusatz.py: {text}")


def park():
    """Schalter: Ab hier schreiben backe, schreibe und raum in die Verzeichnisse der Park-Welt (PARK). Einmal nach dem Import aufrufen."""
    global ABLAGE
    ABLAGE = PARK


def _tuer(name, enter, aussen):
    return {"art": "q-tuerschild", "name": name, "ms": 300 if aussen else 150, "n": 1e9, "cd": 600, "enter": enter, "quiet": True}


def mission(kid, name, rows, legend=None, bake=None, welt=None, theme=None, gate=None, labels=(), **mehr):
    """Missionsobjekt einer Zusatzkarte.
    rows    Feldraster, eine Zeichenkette je Zeile: '#' Wand, '.,:_=+' begehbar, 'W' Wasser, 'H' Moebel, 'P' Start (2 x 2 Felder), Zeichen der
            Legende = Tuer. Alle Zeilen gleich lang.
    legend  {zeichen: {"name": "Eingang", "enter": Ziel}} (oder ein fertiger Legendeneintrag). Ziel: Kennung einer anderen Karte,
            "back" (zurueck an die Tuer, durch die man kam; sonst welt.tuer) oder "out:<x>,<y>" (Feld der Resort-Karte); im Park "<karte>:<x>,<y>".
            Weitere Felder bleiben am Eintrag: getarnt (nur ein Tipp genau aufs Feld), ohneWeg (steht nicht im Tuernetz: Notausgang, Privateingang).
    bake    Ergebnis von backe(); ohne bake malt die Ansicht Felder (nur fuer Proben).
    welt    Eigenschaften: frei (unter freiem Himmel), massstab (Meter je Feld), name (Ortsname), hin / zurueck (Satz statt eines Wegs, wenn die
            Karte keine Tuer nach draussen hat), tuer {"karte": "out", "at": [x, y]} (dorthin fuehrt "back", wenn keine Tuer hereinfuehrt),
            plan [[ort, name, art], …] (Eintraege des eigenen Plans; art: haus | essen | bar | baden | sport | weg).
    theme   "ibiza" = Aussenkarte (Tueren unsichtbar, Tipp aufs Gebaeude geht durch die naechste Tuer) | "ibizain" = Raum (Tuerschilder);
            Vorgabe: "ibiza", wenn welt.frei, sonst "ibizain".
    mehr    weitere Felder der Mission, z. B. unitScale=1.2, zoom=1, life={…}."""
    if not KENN.match(kid): fehler(f"Kennung {kid!r} geht nicht (klein, Ziffern, Bindestrich, 2 bis 32 Zeichen)")
    rows = ["".join(r) for r in rows]
    if len(rows) < 3 or len({len(r) for r in rows}) != 1: fehler(f"{kid}: Feldraster ist kein Rechteck")
    welt = dict(welt or {})
    for k in welt:
        if k not in WELT: fehler(f"{kid}: welt.{k} kennt der Rahmen nicht (erlaubt: {', '.join(WELT)})")
    theme = theme or ("ibiza" if welt.get("frei") else "ibizain")
    if gate is None:
        gate = next(([x, y] for y, r in enumerate(rows) for x, c in enumerate(r) if c == "P"), None)
    if gate is None: fehler(f"{kid}: kein Startfeld P im Feldraster (2 x 2 Felder, dort setzt die Ansicht die Gruppe ab)")
    leg = {}
    for ch, D in (legend or {}).items():
        if len(ch) != 1 or ch in "#.,:_=+PWH ": fehler(f"{kid}: Legendenzeichen {ch!r} geht nicht")
        if not any(ch in r for r in rows): fehler(f"{kid}: Legendenzeichen {ch!r} steht nicht im Feldraster")
        leg[ch] = dict(D) if "art" in D else {**_tuer(D.get("name", "Tür"), D["enter"], theme == "ibiza"), **{k: v for k, v in D.items() if k not in ("name", "enter")}}
    return {"id": f"ibiza-{kid}", "name": name, "place": welt.get("name") or "Playa Rüther", "theme": theme, "timeMs": None, "nofight": True, "mirror": False, "zoom": 1,
            **mehr, "objective": {"type": "reach", "label": "Erkunden"}, "intro": "", "hint": "", "texts": {"success": "", "fail": "Vorschau beendet."},
            "legend": leg, "labels": [list(l) for l in labels], **({"bake": bake} if bake else {}), "welt": welt,
            "layouts": [{"id": "innen", "name": name, "gate": list(gate), "map": rows, "variants": [{"id": "sommer", "name": "Sommertag", "desc": "", "enemies": []}]}]}


def _eintragen(rel, kid, vor, zeile):
    """Eine Importzeile und eine Eintragszeile ins Verzeichnis; was schon da ist, bleibt."""
    p = ZIEL / rel
    if not p.exists():
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(KOPF.get(rel) or "\nexport const %s = {\n};\n" % ("KARTEN" if vor == "k_" else "ZUSATZ_ORTE"), encoding="utf-8", newline="\n")
    s = p.read_text(encoding="utf-8")
    if f"'./{kid}.gen.js'" in s: return
    name = vor + re.sub(r"[^a-z0-9]", "_", kid)
    i = s.index("\nexport const ") + 1; j = s.rindex("};")
    s = s[:i] + f"import {name} from './{kid}.gen.js';\n" + s[i:j] + zeile.format(id=kid, name=name) + s[j:]
    p.write_text(s, encoding="utf-8", newline="\n")


def eintragen(kid, ablage=None):
    """Die Zeilen einer Karte in beide Verzeichnisse der Ablage; was schon da ist, bleibt (schreibe ruft das, tools/park/umzug.py auch)."""
    A = ablage or ABLAGE
    _eintragen(f"{A['karten']}/index.js", kid, "k_", "  '{id}': {name},\n")
    _eintragen(f"{A['orte']}/index.js", kid, "o_", "  ...{name},\n")


def schreibe(kid, m, orte, ablage=None):
    """Karte und Orte schreiben und in die Verzeichnisse eintragen. orte: {ort: {name, rect [x0, y0, x1, y1] in Feldern (einschliesslich), kind,
    tags, teil?, spots {art: [[x, y, …], …]}}}; map wird gesetzt. Der Ort ueber die ganze Karte (Kennung = Kennung der Karte) kommt dazu, wenn er fehlt.
    ablage: wohin (Vorgabe ABLAGE, also IBIZA, solange niemand park() gerufen hat)."""
    A = ablage or ABLAGE
    if m.get("id") != f"ibiza-{kid}": fehler(f"{kid}: id der Mission muss ibiza-{kid} sein")
    if A.get("streng"):
        if not (m.get("welt") or {}).get("name"): fehler(f"{kid}: welt.name ist in dieser Ablage Pflicht (ohne Namen hieße die Karte „Playa Rüther“)")
        if m.get("bake") and m["bake"].get("dir") != A["bilder"].format(id=kid): fehler(f"{kid}: bake.dir {m['bake'].get('dir')!r} ist nicht der Bildordner dieser Ablage ({A['bilder'].format(id=kid)}); backe mit derselben Ablage rufen")
        m.setdefault("wetter", dict(WETTER))
    rows = m["layouts"][0]["map"]; w, h = len(rows[0]), len(rows)
    aus = {}
    if kid not in orte: aus[kid] = {"name": m["name"], "map": kid, "rect": [0, 0, w - 1, h - 1], "kind": "karte", "tags": [], "spots": {}}
    for oid, o in orte.items():
        x0, y0, x1, y1 = (int(v) for v in o["rect"])
        if not (0 <= x0 <= x1 < w and 0 <= y0 <= y1 < h): fehler(f"{kid}: Ort {oid}: Rechteck {o['rect']} liegt nicht auf der Karte ({w} x {h})")
        if o.get("map", kid) != kid: fehler(f"{kid}: Ort {oid} gehoert zu Karte {o['map']} (eine Datei je Karte)")
        if not o.get("name") or not isinstance(o.get("kind"), str): fehler(f"{kid}: Ort {oid} braucht name und kind")
        spots = {k: [list(p) for p in v] for k, v in (o.get("spots") or {}).items() if v}
        aus[oid] = {"name": o["name"], "map": kid, "rect": [x0, y0, x1, y1], "kind": o["kind"], "tags": list(o.get("tags") or []), **({"teil": o["teil"]} if o.get("teil") else {}), "spots": spots}
    if aus[kid]["rect"] != [0, 0, w - 1, h - 1]: fehler(f"{kid}: Der Ort {kid} muss die ganze Karte decken")
    kopf = f"// Erzeugt von tools/ibiza/zusatz.py (Zusatzkarte „{m['name']}“). Nicht von Hand ändern.\n"
    k = ZIEL / f"{A['karten']}/{kid}.gen.js"; k.parent.mkdir(parents=True, exist_ok=True)
    k.write_text(kopf + f"export default {dump(m)};\n", encoding="utf-8", newline="\n")
    o = ZIEL / f"{A['orte']}/{kid}.gen.js"; o.parent.mkdir(parents=True, exist_ok=True)
    o.write_text(kopf + "export default {\n" + ",\n".join(f"  {dump(a)}: {dump(b)}" for a, b in aus.items()) + ",\n};\n", encoding="utf-8", newline="\n")
    eintragen(kid, A)
    n = sum(len(v) for a in aus.values() for v in a["spots"].values())
    print(f"Zusatzkarte {kid}: {w} x {h} Felder, {len(aus)} Orte, {n} Stellen -> {k.relative_to(ZIEL).as_posix()}, {o.relative_to(ZIEL).as_posix()}")
    return aus


def backe(kid, quelle, groesse=None, stufen=None, schnell=False, block=2048, ablage=None):
    """Bilder einer Zusatzkarte nach art/ibiza/in-<id>/ (Bildordner der Ablage; Park: art/park/karte-<id>/) -> bake-Objekt fuer mission(). 32 Pixel je Feld.
    quelle   (base, top) als PIL-Bilder: base = alles unter den Figuren, top = was sie verdeckt (durchsichtig, wo nichts ist; None = nichts).
             Oder eine Funktion fenster(x0, y0, w, h) -> (base, top) fuer grosse Karten, die nie ganz im Speicher liegen; dann groesse=(W, H) in Pixeln.
    stufen   Anzahl der Stufen (jede halbiert); Vorgabe: so viele, dass die groebste hoechstens 2048 Pixel misst. Die Ansicht laedt die groebste ganz.
    schnell  schwaecher packen (nur fuer Proben)."""
    from PIL import Image
    if not KENN.match(kid): fehler(f"Kennung {kid!r} geht nicht")
    if callable(quelle):
        W, H = groesse; fenster = quelle
    else:
        base, top = quelle; W, H = base.size
        fenster = lambda x, y, w, h: (base.crop((x, y, x + w, y + h)), top.crop((x, y, x + w, y + h)) if top is not None else None)
    if stufen is None: stufen = max(1, min(6, math.ceil(math.log2(max(W, H) / 2048)) + 1)) if max(W, H) > 2048 else 1
    if math.ceil(W / CHUNK) > 100: fehler(f"{kid}: hoechstens 100 Bildstuecke je Zeile (51.200 Pixel)")
    ordner = (ablage or ABLAGE)["bilder"].format(id=kid); d = ZIEL / ordner
    if d.exists(): shutil.rmtree(d)
    d.mkdir(parents=True)
    kw = dict(lossless=True, quality=100, method=0 if schnell else 6)
    tops = {L: [] for L in range(stufen)}
    for by in range(0, H, block):
        for bx in range(0, W, block):
            b, t = fenster(bx, by, min(block, W - bx), min(block, H - by))
            b = b.convert("RGB")
            for cy in range(0, b.height, CHUNK):
                for cx in range(0, b.width, CHUNK):
                    X, Y = (bx + cx) // CHUNK, (by + cy) // CHUNK; box = (cx, cy, min(cx + CHUNK, b.width), min(cy + CHUNK, b.height))
                    b.crop(box).save(d / f"base-0-{X}-{Y}.webp", **kw)
                    if t is not None:
                        q = t.convert("RGBA").crop(box)
                        if q.getextrema()[3][1] > 0: q.save(d / f"top-0-{X}-{Y}.webp", **kw); tops[0].append(Y * 100 + X)
    for L in range(1, stufen):                       # jede Stufe aus den vier Stuecken der Stufe davor (wie export.pyramid)
        wl, hl = math.ceil(W / (1 << (L - 1))), math.ceil(H / (1 << (L - 1)))
        for layer in ("base", "top"):
            for Y in range(math.ceil(math.ceil(H / (1 << L)) / CHUNK)):
                for X in range(math.ceil(math.ceil(W / (1 << L)) / CHUNK)):
                    im = Image.new("RGB" if layer == "base" else "RGBA", (CHUNK * 2, CHUNK * 2)); da = False
                    for dy in (0, 1):
                        for dx in (0, 1):
                            f = d / f"{layer}-{L - 1}-{2 * X + dx}-{2 * Y + dy}.webp"
                            if f.exists(): im.paste(Image.open(f), (dx * CHUNK, dy * CHUNK)); da = True
                    if not da: continue
                    im = im.crop((0, 0, min(CHUNK * 2, wl - 2 * X * CHUNK), min(CHUNK * 2, hl - 2 * Y * CHUNK))).reduce(2)
                    im.save(d / f"{layer}-{L}-{X}-{Y}.webp", **kw)
                    if layer == "top": tops[L].append(Y * 100 + X)
    hsh = hashlib.sha256()
    for f in sorted(d.glob("*.webp")): hsh.update(f.name.encode()); hsh.update(f.read_bytes())
    n = len(list(d.glob("*.webp"))); mb = sum(f.stat().st_size for f in d.glob("*.webp")) / 1e6
    print(f"Zusatzkarte {kid}: {W} x {H} Pixel, {stufen} Stufe(n), {n} Bildstuecke, {mb:.1f} MB -> {ordner}/")
    return {"dir": ordner, "chunk": CHUNK, "levels": stufen, "top": {L: sorted(v) for L, v in tops.items()}, "v": hsh.hexdigest()[:8]}


def _modul(name):
    if not isinstance(name, str): return name
    p = pathlib.Path(name)
    if p.suffix == ".py" or "/" in name or "\\" in name:
        p = p.resolve(); sys.path.insert(0, str(p.parent))
        spec = importlib.util.spec_from_file_location(p.stem, p); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        return mod
    return importlib.import_module(name)


def bake_da(kid, ablage=None):
    """bake-Angaben der Karte, wie sie eingetragen ist (die Bilder bleiben liegen)"""
    t = (ZIEL / f"{(ablage or ABLAGE)['karten']}/{kid}.gen.js").read_text(encoding="utf-8")
    return json.loads(t[t.index("export default ") + 15:t.rindex(";")])["bake"]


def raum(modul, kid, welt=None, schnell=False, ablage=None):
    """Einen Raum des Raumbaukastens als Zusatzkarte bauen: Bilder, Karte, Orte (Bereiche und Plaetze, wie orte.py sie fuer die Raeume des Resorts ableitet).
    Tueren des Raums (walls={"T": dict(enter=…, name=…)}): enter ist die Kennung einer anderen Karte, "back" oder "out:<x>,<y>" in Feldern der Resort-Karte;
    getarnt und ohneWeg wandern mit in die Legende. BODENTUEREN = {id: [(x, y, zeichen, Legendeneintrag)]} im Modul: Tueren auf begehbarem Boden (Luke), ohne Bild.
    Umgebung ZUSATZ_NUR_DATEN=1: nur Karte und Orte neu, die gebackenen Bilder bleiben (Tuerziele, Namen, Stellen). Gilt fuer jedes innen_*-Skript."""
    import orte as O, sprites as SPR
    mod = _modul(modul)
    bau = mod.build()
    if kid not in bau: fehler(f"{getattr(mod, '__name__', modul)}.build() kennt {kid!r} nicht (bekannt: {', '.join(bau)})")
    SPR.PEOPLE = False                                   # gebacken wird menschenleer, wie im Resort
    r = bau[kid]()
    if not hasattr(r, "exit"): fehler(f"{kid}: Der Raum braucht einen Ausgang (Plan.exit)")
    for c, v in r.doors.items():
        if v["enter"] == "out": fehler(f"{kid}: Tuer {c}: enter 'out' mit at (Meter) gibt es nur im Resort; nimm " + ("'<karte>:<x>,<y>' in Feldern einer Karte des Parks" if (ablage or ABLAGE).get("streng") else "'out:<x>,<y>' in Feldern der Resort-Karte"))
    base, top = r.render()
    bake = backe(kid, (base, top), schnell=schnell, ablage=ablage) if not os.environ.get("ZUSATZ_NUR_DATEN") else bake_da(kid, ablage)
    legend = {"x": {"name": "Ausgang", "enter": r.exit_to}, **{c: {"name": v.get("name", "Tür"), "enter": v["enter"], **{k: v[k] for k in ("getarnt", "ohneWeg") if v.get(k)}} for c, v in r.doors.items()}}
    boden = getattr(mod, "BODENTUEREN", {}).get(kid, []); rows = [list(z) for z in r.g]
    for x, y, c, D in boden:
        if rows[y][x] not in BEGEHBAR or c in legend: fehler(f"{kid}: Bodentuer {c} bei {x},{y}: Feld {rows[y][x]!r}")
        rows[y][x] = c; legend[c] = dict(D)
    w = {**getattr(mod, "WELT", {}).get(kid, {}), **(welt or {})}
    m = mission(kid, r.name, rows, legend=legend, bake=bake, welt=w, theme=getattr(mod, "THEME", {}).get(kid, "ibizain"), labels=r.labels)
    if r.exit_to == "back" and not w.get("tuer"): print(f"  {kid}: Der Ausgang fuehrt zurueck an die Tuer einer anderen Karte mit enter '{kid}'. Gibt es keine, braucht die Karte welt.tuer.")
    alt = O.RAUM.get(kid)
    O.RAUM[kid] = tuple(getattr(mod, "ART", {}).get(kid, ("raum", [])))
    try: K = O.innen(kid, r, m["legend"], {kid: r.name})
    finally:
        if alt is None: del O.RAUM[kid]
        else: O.RAUM[kid] = alt
    if K.lost: print(f"  {kid}: nicht eingetragen {dict(K.lost)}")
    schreibe(kid, m, K.orte, ablage=ablage)
    return m


def selbsttest(ordner):
    """Drei Probekarten in einen leeren Ordner: aus Daten, ein Raum des Baukastens (der Fitnessraum unter anderem Namen), ein Raum von 120 x 80 Feldern."""
    global ZIEL
    import types, rooms_d
    from inroom import Room, Plan
    ZIEL = pathlib.Path(ordner).resolve()
    if any(ZIEL.iterdir()) if ZIEL.exists() else False: fehler(f"{ZIEL} ist nicht leer")
    ZIEL.mkdir(parents=True, exist_ok=True)
    rows = ["########", "#......#", "#..PP..#", "#..PP..#", "#......#", "#......#", "#......#", "########"]
    if ABLAGE.get("streng"):                             # Schalter park(): eine Karte aus Daten mit Bild, ein Raum des Baukastens; nichts landet bei der Ibiza-Welt
        from PIL import Image
        w = dict(massstab=1.28, name="Probepark")
        bake = backe("park-probe", (Image.new("RGB", (8 * 32, 8 * 32), (120, 160, 110)), None), schnell=True)
        m = mission("park-probe", "Probehalle", rows, bake=bake, welt=w)
        assert bake["dir"] == "art/park/karte-park-probe" and m["place"] == "Probepark"
        for _ in "ab": schreibe("park-probe", m, {})                                                  # zweimal: bleibt eine Zeile
        raum(types.SimpleNamespace(__name__="selbsttest", build=lambda: {"park-raum": rooms_d.gym}, WELT={"park-raum": dict(tuer=dict(karte="park-probe", at=[2, 2]), **w)}), "park-raum", schnell=True)
        for bad in (lambda: schreibe("park-probe", mission("park-probe", "x", rows), {}),            # welt.name fehlt
                    lambda: schreibe("park-probe", mission("park-probe", "x", rows, bake={**bake, "dir": "art/ibiza/in-park-probe"}, welt=w), {})):   # Bilder im Ordner des Resorts
            try: bad()
            except SystemExit: pass
            else: raise AssertionError("fehlerhafte Angaben muessen abbrechen")
        assert not any((ZIEL / p).exists() for p in ("js/quest", "js/ibiza", "art/ibiza")), "die Park-Ablage schreibt nichts in die Verzeichnisse der Ibiza-Welt"
        print("Selbsttest Park in Ordnung"); return
    m = mission("probe-daten", "Probedaten", rows, welt=dict(frei=True, massstab=2, name="Probedaten", hin="Nur im Test."))
    assert m["theme"] == "ibiza" and m["layouts"][0]["gate"] == [3, 2]
    schreibe("probe-daten", m, {"probe-daten.platz": dict(name="Platz", rect=[2, 2, 5, 5], kind="platz", tags=["treffpunkt"], teil="probe-daten", spots=dict(treff=[[3.5, 3.5]]))})
    schreibe("probe-daten", m, {"probe-daten.platz": dict(name="Platz", rect=[2, 2, 5, 5], kind="platz", tags=["treffpunkt"], teil="probe-daten", spots=dict(treff=[[3.5, 3.5]]))})   # zweimal: bleibt eine Zeile

    def gross():
        p = Plan(120, 80)
        for x in range(10, 110, 10): p.r(x, 10, x, 60, "#")          # Gaenge mit Durchlass unten
        p.exit(60)
        return Room("Probetunnel", str(p), floor="grey", wall="grey")
    mod = types.SimpleNamespace(__name__="selbsttest", build=lambda: {"probe-raum": rooms_d.gym, "probe-gross": gross},
                                WELT={"probe-raum": dict(tuer=dict(karte="out", at=[88, 57]), massstab=0.75), "probe-gross": dict(tuer=dict(karte="out", at=[88, 57]))}, ART={"probe-raum": ("fitness", ["sport"])})
    raum(mod, "probe-raum", schnell=True)
    g = raum(mod, "probe-gross", schnell=True)
    assert g["bake"]["levels"] == 2 and len(g["layouts"][0]["map"]) == 80
    for bad in (lambda: mission("Probe", "x", rows), lambda: mission("probe-x", "x", rows, welt=dict(gross=1)), lambda: mission("probe-x", "x", rows[:-1] + ["###"])):
        try: bad()
        except SystemExit: pass
        else: raise AssertionError("fehlerhafte Angaben muessen abbrechen")
    print("Selbsttest in Ordnung")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["park"]: park(); a = a[1:]
    if len(a) == 3 and a[0] == "raum": raum(a[1], a[2])
    elif len(a) == 2 and a[0] == "selbsttest": selbsttest(a[1])
    else: print(__doc__)
