"""Schreibt docs/ibiza/stadt-plan.md aus dem Plan (Tabellen der Orte, Passpunkte, Viertel, Hoehen, Uebergaenge). Aufruf: python tools/stadt/doku.py
Der feste Text steht hier in der Datei; die Zahlen kommen aus plan.py, scene.py, viertel.py und game.py, die Uebergabe kann also nicht vom Plan abweichen."""
import collections, math, pathlib, sys
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F, scene as S, viertel as V, plan, game, pruef

OUT = F.ROOT / "docs/ibiza/stadt-plan.md"
VIERTEL_TEXT = {
    "hafen": "Hafenbecken, Kai West und Ost, Stege, Pier Es Martell mit dem Fährterminal, Obelisk, Anleger, Fischerkai, Mole mit Leuchtfeuer, die vorderste Häuserzeile zum Wasser",
    "marina": "La Marina zwischen Hafenzeile und Mauer mit Hippiemarkt (Plaça d’Antoni Riquer, Plaça de sa Tertúlia); zweiter, getrennter Teil: Plaça de sa Riba an der Ostspitze",
    "penya": "Sa Penya: die Gassen östlich des Carrer des Passadís unter dem Baluard de Santa Llúcia bis zur Felsspitze, mit Carrer de la Mare de Déu und Carrer d’Enmig",
    "west": "Passeig de Vara de Rey, Plaça del Parc, die Straßenblöcke westlich davon, Westkai mit Bushaltestelle, Taxistand",
    "tor": "vor der Mauer: Plaça de la Constitució mit Mercat Vell, Sa Peixateria, Rampe; innen: Portal de ses Taules, Pati d’Armes, Plaça de Vila, Sa Carrossa, Plaça del Sol, Sant Domingo, Rathausplatz, Baluard de Santa Llúcia, Es Revellí",
    "oben": "Carrer Major, Kathedralplatz, Kathedrale, Burg, Baluard de Santa Tecla und de Sant Bernat",
    "mauer": "der Mauerring selbst (Band von 6,5 m beiderseits der Kronenlinie), die Bollwerke Sant Joan, Sant Pere, Sant Jaume, Sant Jordi, Portal Nou, alles außerhalb der Mauer im Süden, Westen und Osten (Hänge, Es Soto, Parc Reina Sofia), das Meer links und oben",
}


def tab(kopf, zeilen):
    return "\n".join(["| " + " | ".join(kopf) + " |", "|" + "---|" * len(kopf)] + ["| " + " | ".join(str(c) for c in z) + " |" for z in zeilen])


def main():
    K = game.karte(); O = K["orte"]; R = K["raster"]; kl = R["kl"]; hf = S.hoehe_feld(); vf = V.feld()
    h_at = lambda x, y: float(hf[int(np.clip(y, 0, F.HT - 1)), int(np.clip(x, 0, F.WT - 1))])
    T = []
    T.append("""# Stadtplan von Ibiza-Stadt (`plan`): Geometrie, Orte, Kennungen

Erzeugt von `python tools/stadt/doku.py` aus dem Plan; nicht von Hand ändern (Text und Tabellen stehen in `tools/stadt/doku.py` und `tools/stadt/plan.py`).
Diese Datei beschreibt, wie die Stadt im Spiel liegt: Rahmen, Viertel, Bodenklassen, Höhen, Mauern und Tore, alle Orte `stadt.<name>` mit Plätzen, die sechs Türen,
die Befehle der Backstraße `tools/stadt/` und was vereinfacht, verschoben oder erfunden ist. Karte: `stadt` (`js/quest/karten/stadt.gen.js`), Orte: `js/ibiza/orte/stadt.gen.js`.
Die Karte hängt am Rahmen für Zusatzkarten (Leitfaden „Zusatzkarten: so geht es“): `game.py` schreibt beide Dateien über `tools/ibiza/zusatz.py`, die Verzeichnisse
`js/quest/karten/index.js` und `js/ibiza/orte/index.js` nennen `stadt` und die sechs Innenräume. Geprüft von `test/ibiza-welt/stadt-karte.test.mjs` (Abschnitt „Geprüft und berichtigt“).

Quellen: Grundrisse, Wege, Mauern, Plätze © OpenStreetMap-Mitwirkende (ODbL), Ausschnitt in `docs/superpowers/research/stadt-osm.json` (Stand """ + str(__import__("json").loads((F.ROOT / "docs/superpowers/research/stadt-osm.json").read_text(encoding="utf-8")).get("stand")) + """).
Höhen: MDT05 des Instituto Geográfico Nacional (CC BY 4.0, scne.es), umgerechnet nach `tools/stadt/data/hoehe.png` (1 Pixel je Feld, Grauwert = Meter). Luftbild (PNOA, IGN)
nur als Vorlage in der Zwischenablage, nicht im Repo.
""")
    # ------------------------------------------------------------------ Rahmen
    ec = [(F.X0, F.Y0), (F.X1, F.Y0), (F.X0, F.Y1), (F.X1, F.Y1)]
    T.append(f"""## Rahmen der Karte (`tools/stadt/frame.py`)

- **Hafen unten, Burg oben.** Bildschirm-rechts zeigt nach Peilung {F.ROT:.0f}° (West-Nordwest), unten nach {(F.ROT + 90) % 360:.0f}° (Nord-Nordost), oben nach {(F.ROT + 270) % 360:.0f}° (Süd-Südwest).
  **Osten liegt links, Westen rechts** (gedreht, nicht gespiegelt): So sieht man die Stadt vom Hafenbecken aus. Sa Penya und die Mole sind links, Vara de Rey ist rechts,
  die Kathedrale steht fast senkrecht über dem Obelisken. Die Kaikante bildet ein flaches V mit der Pier Es Martell im Scheitel (Ostkai steigt nach links um etwa 12°,
  Westkai nach rechts um etwa 10°); waagerechter geht es nicht, weil der Kai in echt einen Knick hat.
- **Ursprung** (0 m / 0 m): Breite {F.LAT0}, Länge {F.LON0} (mitten in Dalt Vila, nahe Plaça de Vila). x nach rechts, y nach unten, in Metern.
- **Ausschnitt:** x {F.X0:.0f} … {F.X1:.0f} m, y {F.Y0:.0f} … {F.Y1:.0f} m = {F.X1 - F.X0:.0f} × {F.Y1 - F.Y0:.0f} m.
- **{F.RES:.1f} m je Feld, {F.TP} Pixel je Feld** (16 Pixel je Meter): **{F.WT} × {F.HT} Felder**, gebacken {F.WP} × {F.HP} Pixel, Stücke zu 512 Pixel ({math.ceil(F.WP / 512)} × {math.ceil(F.HP / 512)} auf Stufe 0), 4 Stufen.
- Umrechnen: Feld = ((x − ({F.X0:.0f})) / 2, (y − ({F.Y0:.0f})) / 2); Meter = ({F.X0:.0f} + 2 · Feld x, {F.Y0:.0f} + 2 · Feld y). In Python: `F.ll2m`, `F.m2ll`, `F.m2t`, `F.t2m`, `F.ll2t`, `F.t2ll`, `F.m2px`.
  Ecken des Ausschnitts (Breite, Länge): oben links {F.m2ll(*ec[0])[0]:.5f}, {F.m2ll(*ec[0])[1]:.5f} · oben rechts {F.m2ll(*ec[1])[0]:.5f}, {F.m2ll(*ec[1])[1]:.5f} · unten links {F.m2ll(*ec[2])[0]:.5f}, {F.m2ll(*ec[2])[1]:.5f} · unten rechts {F.m2ll(*ec[3])[0]:.5f}, {F.m2ll(*ec[3])[1]:.5f}.
- Im Bild: unten das Hafenbecken (zwischen Kai und unterem Rand {int((F.Y1 - 283) / 2)} bis {int((F.Y1 - 205) / 2)} Felder, links unten die Mole bis zum Leuchtfeuer), Kaipromenade, La Marina, Sa Penya,
  rechts Vara de Rey und Plaça del Parc, der ganze Mauerring mit sieben Bollwerken und Es Revellí, Kathedrale und Burg, darüber der Südhang (Es Soto); Meer am linken Rand und oben links.
- Rechts unten (Westkai, Avinguda de Santa Eulària) und rechts oben (Neustadt, Puig des Molins) ist die Karte Randgebiet: begehbar, aber ohne Pflichtorte.
""")
    # ------------------------------------------------------------------ Passpunkte
    pp = pruef.passpunkte()
    T.append("## Passpunkte\n\nSoll ist die Koordinate aus OSM (Knoten oder Mitte des Umrisses), Ist die Mitte des Orts im Plan (bei Toren, Denkmälern, Leuchtfeuer und Haltestelle die Stelle selbst). "
             "Die Abweichung misst also nur, wie genau der Ort im Plan auf dem echten liegt; dass OSM selbst stimmt, wurde am Orthofoto geprüft (Umrisse am Portal de ses Taules, an Sant Joan, "
             "Sant Pere, Kathedrale und Es Revellí liegen auf 1 bis 2 m deckungsgleich).\n\n" +
             tab(["Ort", "echter Ort", "Breite", "Länge", "Feld (Soll)", "Abweichung"], [[f"`stadt.{p[0]}`", p[1], f"{p[2]:.5f}", f"{p[3]:.5f}", f"{p[4]:.0f} / {p[5]:.0f}", f"{p[6]:.1f} m"] for p in pp]) + "\n")
    # ------------------------------------------------------------------ Viertel
    vz = []
    for i, n in enumerate(V.NAMEN):
        ys, xs = np.nonzero(vf == i)
        vz.append([f"`{n}`", V.ZEICHEN[i], int((vf == i).sum()), f"{xs.min()}–{xs.max()} / {ys.min()}–{ys.max()}", VIERTEL_TEXT[n]])
    grob = "\n".join("".join(V.ZEICHEN[int(np.bincount(vf[y:y + 6, x:x + 5].ravel(), minlength=7).argmax())] for x in range(0, F.WT, 5)) for y in range(0, F.HT, 6))
    T.append("## Die sieben Viertel (`tools/stadt/viertel.py`)\n\nJedes Feld gehört zu genau einem Viertel. Abfragen: `V.von(x, y)` (Meter), `V.von_feld(tx, ty)`, `V.feld()` (Raster), im Spiel "
             "`karte.viertel` (zeilenweise lauflängenkodiert: Zeichen + Anzahl; Zeichen siehe Tabelle). Bild: `python tools/stadt/viertel.py datei.png`. Am Ort steht das Viertel als Merkmal `viertel-<name>`.\n\n" +
             tab(["Viertel", "Zeichen", "Felder", "Felder x / y", "Inhalt"], vz) +
             "\n\nGrob (ein Zeichen = 5 × 6 Felder; h Hafen, m Marina, p Penya, w West, t Tor, o Oben, a Mauer):\n\n```\n" + grob + "\n```\n")
    # ------------------------------------------------------------------ Bodenklassen
    G = S.ground()
    bz = []
    chars = {S.STRASSE: "_", S.STEG: "=", S.PFAD: ":"}
    for i, n in enumerate(S.NAMES):
        geh = i in S.BEGEHBAR
        bz.append([i, f"`S.{n}`", "ja" if geh else "nein", f"`{chars.get(i, '.') if geh else 'W' if i == S.WASSER else '#' if i in S.FEST else 'T'}`", f"`{S.FUELLE.get(i, '–')}`", int((kl == i).sum()), int((G == i).sum() / S.GP ** 2)])
    T.append("## Bodenklassen (`tools/stadt/scene.py`)\n\n`S.ground()` liefert die Klasse je Rasterzelle (4 Zellen je Meter, " + f"{S.GW} × {S.GH}" + "), `game.raster()['kl']` die Klasse je Feld "
             "(nach dem Stempeln der Wege; maßgeblich für die Kollision). „fuelle“ ist der Name für `k_boden.fuelle`.\n\n" +
             tab(["Nr.", "Klasse", "begehbar", "Feldzeichen", "fuelle", "Felder", "Fläche m²"], bz) + """

- **Gassen** folgen den OSM-Linien, sind aber 5,2 m breit gezeichnet (Treppen 5,2 m, Rampe 6 m, Stege 4,4 m, Trampelpfade 4,6 m) und im Feldraster mindestens 2 Felder breit gestempelt:
  entlang jeder Linie 2 × 2-Blöcke. Häuser weichen dem Weg in seiner Breite (`S.haeuser()` liefert die gestutzten Grundrisse; `gestutzt` nennt den Anteil). Hof näher als 3 m an einem Weg
  bekommt dessen Belag, damit die Gasse von Hauswand zu Hauswand reicht.
- **Fahrstraßen** sind nur in `west` und `mauer` Asphalt (`STRASSE`, `_`), am Hafen Promenade, in der Altstadt Gasse. Neben Asphalt liegt 2,6 m Gehsteig (`PROMENADE`).
- **Hof, Grün, Hang, Fels** sind nicht begehbar (`T`). Auf dem Hang im Süden (Es Soto) sind nur die Trampelpfade aus OSM begehbar (`PFAD`, `:`).
- **Kai** ist der Streifen von 7 m am Hafenwasser und die Piers; **Promenade** die übrige offene Fläche im Viertel `hafen`.
- **Sockel**: fester Fuß von Obelisk, Denkmal an der Vara de Rey, Leuchtfeuer und Standbild an Sa Carrossa (je rund 2 × 2 Felder).
- Felder am Kartenrand sind fest. Begehbare Flächen ohne Anschluss an den Start wurden zu Hof (""" + str(R["inseln"]) + """ Felder). Begehbar und erreichbar: """ + f"{int(R['seen'].sum())} Felder, davon {int(R['fett'].sum())} ({100 * R['fett'].sum() / R['seen'].sum():.1f} %) mit drei Figuren nebeneinander (ein 2 × 2-Block kommt vom Start dorthin)." + """
- **Engstellen** (`game._breiter`, `game._aufweiten`): Nach dem Stempeln der Wege werden 1 Feld breite Stücke verbreitert (Hof, Grün, Hang, Fels, Hausrand weichen) und Flächen,
  die nur über einen 1 Feld breiten Durchlass am Netz hingen, 2 Felder breit angeschlossen (auch durch eine Stützmauer, nie durch die Stadtmauer, Wasser oder einen Sockel):
  zusammen """ + str(R["aufgeweitet"]) + """ Felder. 1 Feld breit bleiben nur Reste zwischen zwei Mauern und der Streifen der Mole zur See (dort bleibt die Mauer in der Mitte ganz,
  `game.KEIN_AUFWEITEN`). **Das Feldraster gilt:** Wo ein Feld begehbar ist, zeichnet niemand eine Mauer oder ein Haus darüber (Mauern bekommen dort ihre Lücke).
""" + "\n".join("  - " + t for t in R["meldungen"]) + "\n")
    # ------------------------------------------------------------------ Hoehen
    hz = []
    for o in plan.ORTE:
        if o["kind"] in ("laden", "lokal", "stadtbar"): continue
        t = O["stadt." + o["id"]]["spots"]["treff"][0]
        hz.append((h_at(t[0], t[1]), o["id"]))
    hz.sort()
    T.append(f"""## Höhen (`S.hoehe_feld()`, `S.stufe_feld()`, `S.hoehe(x, y)`)

Meter über dem Meer je Feld aus dem Höhenmodell (5 m Raster, auf Felder umgerechnet und leicht geglättet; Gebäude und Mauern sind darin eingeebnet, Sprünge an Mauern also verschliffen).
**Stufe = gerundet(Höhe / {S.STUFE_M:.0f} m)**: 0 am Hafen, {int(S.stufe_feld().max())} ganz oben. Im Spiel `karte.stufen` (lauflängenkodiert, a = 0, b = 1 …, z = 25, A = 26 …). Die Rohkarte tönt jede zweite Stufe ab.
Die Höhe sperrt nichts: Begehbar ist, was im Feldraster begehbar ist. Zwischen den Ebenen kommt man nur über Wege, Treppen, Rampen und Tore (unten), weil Häuser, Höfe, Hänge und Mauern fest sind.

Höhe am Treffpunkt (Meter / Stufe), von unten nach oben: """ + " · ".join(f"`{i}` {h:.0f} / {round(h / S.STUFE_M)}" for h, i in hz) + "\n")
    # ------------------------------------------------------------------ Mauern, Tore, Treppen
    mz = []
    for w in S.mauern():
        if w["art"] == "stadtmauer":
            L = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(w["m"], w["m"][1:]))
            mz.append([w["id"], f"{L:.0f} m", f"{min(w['hoch']):.0f} bis {max(w['hoch']):.0f} m", f"{w['tief']} m"])
    tz = []
    for t in plan.TORE:
        a, b = t["weg"][0], t["weg"][-1]
        tz.append([f"`{t['id']}`", t["name"], f"{F.m2t(*a)[0]:.0f} / {F.m2t(*a)[1]:.0f} ({V.von(*a)})", f"{F.m2t(*b)[0]:.0f} / {F.m2t(*b)[1]:.0f} ({V.von(*b)})", f"{S.hoehe(*a):.0f} → {S.hoehe(*b):.0f} m", S.NAMES[t.get('kl', S.GASSE)].lower()])
    tr = collections.defaultdict(list)
    for w in S.wege():
        if w["kl"] in (S.TREPPE, S.RAMPE) and any(F.X0 < q[0] < F.X1 and F.Y0 < q[1] < F.Y1 for q in w["m"]): tr[(w["name"] or "ohne Namen", w["kl"])].append(w)
    sz = []
    for (name, k), ws in sorted(tr.items(), key=lambda q: (q[0][0] == "ohne Namen", q[0][0])):
        if name == "ohne Namen": continue
        pts = [q for w in ws for q in w["m"]]; hs = [S.hoehe(*q) for q in pts]
        sz.append([name, S.NAMES[k].lower(), V.von(*pts[len(pts) // 2]), f"{min(F.m2t(*q)[0] for q in pts):.0f}–{max(F.m2t(*q)[0] for q in pts):.0f} / {min(F.m2t(*q)[1] for q in pts):.0f}–{max(F.m2t(*q)[1] for q in pts):.0f}", f"{min(hs):.0f} bis {max(hs):.0f} m"])
    ohne = len(tr.get(("ohne Namen", S.TREPPE), []))
    T.append("## Mauern, Tore, Übergänge\n\n**Stadtmauer** (`S.mauern()`, art `stadtmauer`): Die OSM-Linie ist die Außenkante der Krone. Im Grundriss ist die Mauer ein Band von der Kronenlinie nach außen "
             "(`tief` = 0,3 × Höhe, höchstens 7 m: die geböschte Wand, die man von vorn sieht) plus 1 m Brüstung nach innen; im Feldraster ist dieses Band fest, **kein Weg stempelt es auf**. "
             "`hoch` je Punkt = Höhenunterschied zwischen innen und außen (je 9 m neben der Linie) + 3 m, mindestens 6, höchstens 25 m: eine Schätzung aus dem Höhenmodell.\n\n" +
             tab(["OSM-Weg", "Länge", "Höhe (geschätzt)", "Tiefe im Grundriss"], mz) +
             "\n\n**Stützmauern und Mauern** (OSM `retaining_wall`, `wall`; 1,2 m breit): Jedes Feld, durch das die Linie läuft, ist fest. Kreuzt ein Weg die Mauer, öffnet sie sich dort 2 Felder breit; "
             "läuft die Mauer neben dem Weg, bleibt sie (Rampe am Portal de ses Taules, Pati d’Armes).\n\n"
             "**Tore** (`plan.TORE`): die einzigen Durchgänge durch die Stadtmauer; in OSM sind es die Knoten, die Weg und Mauer teilen. Die Selbstprüfung belegt: ohne Tore ist der Kathedralplatz "
             "vom Hafen aus nicht erreichbar, mit jedem Tor einzeln schon.\n\n" +
             tab(["Kennung", "Tor", "außen (Feld, Viertel)", "innen (Feld, Viertel)", "Höhe", "Belag"], tz) + """

- **Der amtliche Weg nach oben:** Anleger → Plaça d’Antoni Riquer → Plaça de la Constitució (Mercat Vell) → Rampe → Portal de ses Taules → Pati d’Armes → Plaça de Vila → Sa Carrossa oder die
  Treppengassen → Carrer de Santa Maria → Kathedralplatz → Carrer de la Universitat → Burg. Mit nur diesem Tor geht er durchgehend mit drei Figuren nebeneinander (geprüft).
- **Portal Nou:** von der Plaça del Sol durch den Tunnel neben Sant Pere hinaus zum Parc Reina Sofia (Viertel `mauer`) und weiter zur Vara de Rey.
- **Tunnel im Baluard de Sant Joan:** die Fahrstraße Carrer de la Murada führt von unten (La Marina) durch die Flanke auf das Bollwerk und weiter zur Plaça de Vila.
- **Der dumme Weg:** außen herum über Es Soto (Trampelpfade am Südosthang) zum Túnel de la Catedral, einer Treppe durch die Mauer am Baluard de Sant Bernat, direkt unter Burg und Kathedrale.
  Der Túnel es Soto Fosc läuft von dort innen an der Südmauer entlang bis Sant Jaume (in echt unterirdisch, hier ein offener Gang, Klasse `MAUERKRONE`).
- **Túnel al Ajuntament:** vom Einschnitt zwischen Es Revellí und Santa Tecla (von außen über den Hang erreichbar) hinauf auf den Rathausplatz.

**Treppen und Rampen mit Namen** (dazu """ + str(ohne) + """ Treppenstücke ohne Namen; alle aus OSM `highway=steps`):

""" + tab(["Weg", "Art", "Viertel", "Felder x / y", "Höhe"], sz) + "\n")
    # ------------------------------------------------------------------ Orte
    def plaetze(sp):
        return ", ".join(f"{k} {len(v)}" if len(v) > 1 else k for k, v in sp.items())
    gruppen = [("Ankommen, Hafen, Plätze und Dalt Vila", lambda o: o["kind"] not in ("laden", "lokal", "stadtbar")), ("Läden (`laeden`)", lambda o: o["kind"] == "laden"),
               ("Lokale (`lokale`)", lambda o: o["kind"] == "lokal"), ("Bars (`nachtleben`)", lambda o: o["kind"] == "stadtbar")]
    T.append(f"""## Orte (`js/ibiza/orte/stadt.gen.js`)

{len(O) - 1} Orte `stadt.<name>` auf der Karte `stadt`, dazu `stadt` selbst (die ganze Karte; trägt lose Bänke, Katzen und Möwen). Aufbau wie in `js/ibiza/orte.gen.js`:
`{{ name, map: 'stadt', rect: [x0, y0, x1, y1] (Felder, einschließlich), kind, tags, teil: 'stadt', spots }}`. Jeder Ort trägt die Merkmale `stadt` und `viertel-<name>`, Parzellen dazu ihre Art.
**Arten (`kind`) heißen in der Stadt bewusst anders als im Hotel**, damit Hotelregeln nicht greifen: `laden`, `lokal`, `stadtbar` (nicht `bar`, `restaurant`), `stadtplatz` (nicht `platz`),
`bollwerk`, `kai`, `steg`, `tor`, `haltestelle`, `anleger`, `faehre`, `markt`, `markthalle`, `denkmal`, `mole`, `promenade`, `gasse`, `kirche`, `burg`, `wehrgang`, `waffenhof`, `hang`.
Namen der Parzellen sind Platzhalter („Laden 3“); das Paket benennt sie über `orte: {{ 'stadt.laden-03': {{ name: '…' }} }}`.

**Stellen** (alle in Feldern, `x.5` = Feldmitte; jede liegt auf einem erreichbaren Feld oder grenzt an eines):
`tuer [x, y(, ziel)]` Feld vor dem Eingang · `personal [x, y, rolle]` im Eingang bzw. hinter der Theke (`verkauf`, `kellner`, `bar`, `schalter`) · `theke` Stehplatz am Tresen neben der Tür ·
`verkauf` Auslage vor dem Laden, Decke des fliegenden Händlers, Fischverkauf · `schlange` Anfang der Schlange · `sitz` Terrasse (jedes zweite Feld vor der Front), Bank, Sockelstufe ·
`treff` Treffpunkt (immer auf einem begehbaren Feld; jeder Ort hat einen) · `aussicht [x, y, wohin]` · `kanone` · `liegeplatz [x, y, Bootslänge in m, 'heck' | 'laengs' | 'kopf'(, Seite 'l' | 'r' | 'u')]`
Feld am Kai bzw. auf dem Steg, vor dem das Boot liegt · `stand` Marktstand · `halt [x, y, 'bus' | 'taxi' | 'boot' | 'faehre']` · `tor`, `statue`, `denkmal`, `brunnen`, `leuchtfeuer`, `fahne` ·
`stadtkatze`, `stadtmoewe` (ausgedacht; nicht `katze` und `moewe`, das sind die Stellen der Tiere des Resorts, die das Paket `entdecken` zählt). Bänke aus OSM stehen als `sitz` am kleinsten Ort, in dem sie liegen.

Spalten: Feld = Treffpunkt; Höhe am Treffpunkt.
""")
    for titel, f in gruppen:
        z = []
        for o in plan.ORTE:
            if not f(o): continue
            E = O["stadt." + o["id"]]; t = E["spots"]["treff"][0]
            z.append([f"`stadt.{o['id']}`", o["name"], o.get("echt", ""), o["_viertel"], f"`{o['paket']}`", o["kind"] + (" · " + o["art"] if o.get("art") else ""), plaetze(E["spots"]),
                      f"{t[0]:.0f} / {t[1]:.0f}", f"{E['rect'][0]}–{E['rect'][2]} / {E['rect'][1]}–{E['rect'][3]}", f"{h_at(t[0], t[1]):.0f} m"])
        T.append(f"### {titel}\n\n" + tab(["Kennung", "Name", "echter Ort bzw. Gasse", "Viertel", "Paket", "Art", "Plätze", "Feld", "Rechteck x / y", "Höhe"], z) + "\n")
    n = collections.Counter((o["kind"], o["_viertel"]) for o in plan.ORTE if o["kind"] in ("laden", "lokal", "stadtbar"))
    T.append("Verteilung der Parzellen: " + " · ".join(f"{k} in `{v}`: {c}" for (k, v), c in sorted(n.items())) + ".\n")
    # ------------------------------------------------------------------ Tueren
    dz = []
    for ch, L in K["legend"].items():
        x, y = K["doors"][L["enter"]]
        ort = next("stadt." + o["id"] for o in plan.ORTE if o.get("enter") == L["enter"])
        dz.append([f"`{L['enter']}`", f"`{ch}`", f"{x} / {y}", f"`{ort}`", L["name"], V.von_feld(x, y)])
    T.append("## Die sechs Türen\n\nLegende mit `enter`. Das Türfeld liegt in der Hauswand bzw. in der Mauer (bei der Yacht im Wasser am Stegkopf; die 4 × 4 Felder darunter sind als Rumpf fest, damit ein Tipp auf die Yacht zur Tür führt) und ist im Spiel die Tür: begehbar, wer es betritt, wechselt die Karte. Das Feld davor steht als `tuer [x, y, ziel]` am Ort. Hinter jeder Tür liegt anfangs ein leerer Platzhalter-Raum (`tools/stadt/platzhalter.py`, 12 × 9 Felder, Ausgang `back`), damit die Türen von Anfang an gehen und `zusatzkarten.test.mjs` besteht. Das Paket ersetzt ihn unter derselben Kennung: `python tools/ibiza/zusatz.py raum tools/<paket>/raeume.py <kennung>` (altstadt: `stadt-kathedrale`, `stadt-museum`; hafen: `stadt-yacht`; nachtleben: `stadt-club`; laeden: `stadt-laden`; lokale: `stadt-lokal`). Die Verzeichniszeilen stehen schon. "
             "`karte.doors` nennt je Ziel das Türfeld.\n\n" + tab(["Ziel", "Zeichen", "Türfeld", "Ort", "Schild", "Viertel"], dz) + "\n")
    # ------------------------------------------------------------------ Werkzeuge
    T.append("""## Befehle und Schnittstellen (`tools/stadt/`)

```
python tools/stadt/game.py                              # Feldraster, Türen, Orte -> js/quest/karten/stadt.gen.js und js/ibiza/orte/stadt.gen.js über tools/ibiza/zusatz.py, mit bake für die Bilder unter art/ibiza/in-stadt/ (so steht es im Repo)
python tools/stadt/game.py ohne                         # dasselbe ohne bake (die Ansicht malt dann aus Feldern)
node --test test/ibiza-welt/stadt-karte.test.mjs        # Test der Karte im Spiel (nach jeder Änderung am Feldraster), dazu zusatzkarten.test.mjs
python tools/stadt/platzhalter.py                       # die sechs Platzhalter-Räume neu bauen (nur solange ein Raum noch Platzhalter ist)
python tools/stadt/pruef.py                             # Selbstprüfung (Pflichtorte, Plätze, Türen, Wege, Mauer dicht, Tore, Passpunkte); Fehler = Abbruch
python tools/stadt/bake.py roh X Y W H [zoom] [datei]   # Rohkarte, Ausschnitt in FELDERN, mit Orten, Plätzen, Feldgitter (Linien alle 10 Felder)
python tools/stadt/bake.py view X Y W H [zoom] [datei] [plan]   # die gezeichnete Karte (`bau`, tools/stadt/NOTES.md); „plan“ blendet Orte, Plätze und Gitter ein
python tools/stadt/bake.py all [ordner] [prozesse]      # ganze gezeichnete Karte backen: art/ibiza/in-stadt/, Spieldaten mit bake, js/ibiza/stadt/licht.gen.js (rund 15 Minuten)
python tools/stadt/viertel.py datei.png                 # Karte der Viertel
python tools/stadt/doku.py                              # diese Datei neu schreiben
python tools/stadt/osm_holen.py [rohdatei.json]         # OSM-Ausschnitt neu holen und eindampfen
python tools/stadt/vorlage/hoehe.py [ordner]            # Höhenmodell holen -> tools/stadt/data/hoehe.png (nach jeder Änderung des Ausschnitts)
python tools/stadt/vorlage/pnoa.py ordner               # Orthofoto als Vorlage in die Zwischenablage (luft.png: 4 Pixel je Meter im Rahmen)
```

**Die gezeichnete Karte steht im Repo** (`art/ibiza/in-stadt/`, gebacken von `bau`: `tools/stadt/render.py`, Übergabe `docs/ibiza/stadt.md`), `stadt.gen.js` trägt ihr `bake`.
Neu backt nur, wer die Karte zeichnet (`bau`, die Viertel über `bau`). Wer den Plan ändert, ruft `python tools/stadt/game.py`: Die Angaben zu den Bildern bleiben, wie sie auf der Platte liegen.

Die Rohkarte zeigt flache Farben je Klasse, feste Felder mit Punkt, nicht begehbare mit Kreuz, Orte als Rahmen, Plätze als farbige Punkte (rot Tür, orange Personal und Theke, blau Sitz,
violett Verkauf, grau Schlange, schwarz Treff, türkis Aussicht, dunkelblau Liegeplatz, braun Stand, gelb Halt), Türfelder rot umrandet.

Für Zeichner (`render.py`, Viertel-Dateien), alles in `scene.py` (`import scene as S`), Koordinaten in Metern des Rahmens, Bildpixel = `F.m2px`:
- `S.ground()` Klasse je Rasterzelle (4 je Meter); `S.sample(feld, X, Y)` tastet ein Raster an Weltpixeln ab (wie `tools/ibiza/scene.py`). `S.FUELLE[klasse]` = Name für `k_boden.fuelle`.
- `S.haeuser()` → `[{ id, osm, m (Polygon, gestutzt), flaeche, mitte, viertel, hoehe, stufe, art, name, gestutzt }]`; `S.haus_nr()` Hausnummer je Rasterzelle (Index + 1 in `S.haeuser_roh()`).
  Besondere Bauten über `name`/`osm`: Catedral d’Eivissa 173542977, Mercat Vell 374849949, Sa Peixateria 322870524, Sant Domingo 322866354, Fährterminal 1549870924, Museu d’Art Contemporani 309426287,
  Es Polvorí 309664564 (auf Santa Llúcia), Teatro Pereyra 323506060, Església de Sant Elm 173542980.
- `S.mauern()` → `[{ id, art, m (Linienzug), hoch (je Punkt), tief, aussen (+1 links / −1 rechts der Laufrichtung), name }]`; `S.mauer_maske()`; `V.BOLLWERK` Umrisse der acht Bollwerke; `V.ring()` der Mauerring.
- `S.wege()` → `[{ id, m, kl, breit, name, hw }]` (alle Gassen, Treppen, Straßen, Stege mit Klasse und Breite); `plan.TORE` die Tore mit Linienzug von außen nach innen.
- `S.hoehe_feld()`, `S.stufe_feld()`, `S.hoehe(x, y)`; `S.wasser()` Wassermaske.
- `plan.ORTE` (nach dem Lauf von `game.karte()` mit `_viertel`, `_rect`, `_spots` in Feldern), `plan.TUEREN`, `game.karte()` → `{ rows, legend, labels, doors, start, orte, raster }`,
  `game.raster()` → `{ kl, rows, start, seen, fett, aufgeweitet, meldungen }`, `game.mission(bake)` das Missionsobjekt, `game.bild_da()` Angaben zu vorhandenen Bildern. Liegeplätze, Stände, Terrassen, Kanonen, Aussichten stehen als Stellen an den Orten (Tabelle oben).
- Die teuren Raster (`ground`, `haus_nr`) liegen nach dem ersten Lauf im Temp-Ordner (`stadt-<Prüfsumme>-*.npy`); ändert sich `frame.py`, `viertel.py`, `plan.py`, `scene.py`, die OSM-Datei oder
  `data/hoehe.png`, wird neu gerechnet (rund 25 s).
- **Fassaden gehören in den Grundriss** (wie auf der Hotelkarte): Begehbare Felder dürfen nicht übermalt werden. Die Stadtmauer hat dafür ihr Band (bis 7 m tief).

## Vereinfacht, verschoben, erfunden, unsicher

- **Gassenbreite.** Echte Gassen sind 2 bis 4 m breit, hier mindestens 5,2 m (2 Felder plus Rand); die Häuser sind dafür gestutzt, im Mittel um wenige Dezimeter je Seite, in Sa Penya mehr.
- **Mercat Vell und Sa Peixateria.** OSM beschriftet die achteckige Mauer als „Mercat Vell“. Im Plan ist der Mercat Vell die rechteckige Halle mitten auf der Plaça de la Constitució (die Säulenhalle
  am Fuß der Rampe), das Achteck daneben die alte Fischhalle Sa Peixateria. Das beruht auf allgemeiner Kenntnis der Stadt und dem Orthofoto, nicht auf einer zweiten Quelle.
- **Fährterminal.** Das Gebäude auf der Pier Es Martell (in OSM `commercial`, Fährknoten „Eivissa“ an der Pierspitze). Die Fähren nach Formentera fahren heute vom Terminal weiter nordwestlich ab,
  das außerhalb der Karte liegt.
- **Fischerkai.** An den Fuß der Mole bei Sa Riba gelegt (altes Fischerviertel); der heutige Fischereihafen liegt außerhalb der Karte. Lage der Fischerboote erfunden.
- **Taxistand.** An der Avinguda de Bartomeu de Rosselló nach Kenntnis der Stadt gesetzt; OSM führt einen Taxistand am Kai vor der Pier (Feld 239 / 302) und zwei am Formentera-Terminal.
- **Bushaltestelle.** Die Haltestelle „Port“ an der Avinguda de Santa Eulària (OSM), im Spiel dem Viertel `west` zugeschlagen (der Streifen am Westkai).
- **Anleger.** Am Westkai neben dem Obelisken; die genaue Anlegestelle der Hafenboote ist nicht belegt.
- **Yachtstege.** Steg 1 und 2 sind die beiden Stege der Marina am Westkai (OSM), Steg 3 der Schwimmsteg innen an der Mole. Stege 4,4 m breit statt rund 3 m. Liegeplätze, Bootslängen und die
  Party-Yacht am Kopf von Steg 2 (Tür `stadt-yacht` als Wasserfeld) sind erfunden. Am Ostkai liegen in echt die großen Yachten längs; drei Liegeplätze gesetzt.
- **Museum.** Tür `stadt-museum` in der Wand des Baluard de Sant Jaume (Vorgabe: Bollwerk im Westen); der Eingang in eine Kasematte dort ist angenommen. Das echte Museu d’Art Contemporani steht auf Sant Joan.
- **Tunnel.** Túnel es Soto Fosc und Túnel de la Catedral sind in echt unterirdisch; hier ein offener Gang bzw. eine Treppe. Ob sie für Besucher offen sind, ist nicht geprüft.
- **Hippiemarkt.** Auf die Plaça d’Antoni Riquer und Plaça de sa Tertúlia gelegt (abendlicher Markt von La Marina); die Standplätze sind erfunden. Vier weitere Stände auf der Plaça de sa Riba.
- **Parzellen.** Jede liegt an einer echten Gasse oder einem echten Platz mit Läden bzw. Lokalen (Spalte „echter Ort“); welches Haus genau, ist gewählt, nicht belegt. Art je Parzelle nach dem,
  was dort üblich ist (Lokale mit Terrasse am Hafen und an den Plätzen, Bars in Sa Penya, Galerie und feines Lokal an der Plaça de Vila). Die beiden Händler mit Decke und die Bar am Fels sind erfunden.
- **Brunnen** auf der Plaça del Parc: angenommen. Der Brunnen auf der Plaça de Vila ist die Wasserstelle aus OSM. **Katzen und Möwen:** ausgedacht.
- **Schmaler „breakwater“-Streifen vor dem Ostkai** (OSM 803900931) weggelassen: Im Orthofoto liegt dort eine Yacht, kein Bauwerk.
- **Höhen** aus einem Geländemodell mit 5 m Raster: Mauerhöhen und Stufen an Mauern sind Schätzungen. Stufen dienen dem Zeichnen und dem Text, nicht der Kollision.
- **Viertelgrenzen** sind von Hand gezogen (keine amtlichen Grenzen): Sa Penya beginnt hier am Carrer des Passadís; die vorderste Häuserzeile zählt zum Hafen; die Plaça de sa Riba zählt nach Vorgabe zu `marina`.
- **Kathedrale, Burg, Sant Domingo** sind feste Gebäude aus OSM; nur die Kathedrale hat eine Tür. Die Burg hat keinen Eingang (Baustelle); ihr Ort ist die ganze Anlage (Umriss `historic=castle`), Treffpunkt an der Plaça de l’Almudaina zwischen Kathedrale und Burg, Aussicht an der Ronda de l’Almudaina.

## Im Spiel (Rahmen für Zusatzkarten)

`js/quest/karten/stadt.gen.js` ist ein Missionsobjekt im Format des Rahmens (`zusatz.mission`), Feldzeichen `#` fest, `W` Wasser, `T` nicht begehbar (Hof, Grün, Hang, Fels; versperrt keine Sicht),
`. _ = :` begehbar, `P` Start (2 × 2 Felder am Kai beim Obelisken), `a` bis `f` die sechs Türen. Dazu, über den Rahmen hinaus (liest nur, wer will):

- `welt`: `frei`, `massstab` 2, `name` „Ibiza-Stadt“, `hin` und `zurueck` (vorläufige Sätze; das Paket `ausflug` kennt die Fahrpläne), `plan` (alle Orte der Stadt und die sechs Räume für das Blatt „Plan“:
  Läden und Sehenswürdigkeiten `haus`, Lokale `essen`, Bars `bar`, alles andere `weg`; ein Name, den ein Paket vergibt, gilt auch dort).
- `doors`: `{ '<ziel>': [x, y] }` Türfeld je Innenraum.
- `tore`: `[{ id, name, zu: [x0, y0, x1, y1] }]` die fünf Durchgänge der Stadtmauer; `zu` ist das Rechteck (5 × 5 Felder), das den Durchgang verschließt. Sperrt man alle, ist genau Dalt Vila abgeschnitten.
- `viertel`: `{ zeichen: { h: 'hafen', … }, rle: [Zeile, …] }`, `stufen`: `{ meter: 3, rle: […] }`; entpacken: `zeile.replace(/(\\D)(\\d+)/g, (_, c, n) => c.repeat(n))`, dann `[y][x]`.

Ausprobieren (Adresse mit `?debug=1&slot=7`; für Bilder vorher einmal `python tools/stadt/bake.py all`):

```js
__welt.versetze({ ort: 'stadt.anleger' })                  // oder { karte: 'stadt', at: [241, 180] } (vor dem Portal de ses Taules)
__welt.stelle({ zeit: '23:30' }); __welt.stelle({ zeit: '13:00', wetter: 'regen' })
__welt.plan()                                               // Plan der Stadt
__welt.reiseNach('stadt-lokal')                             // zu Fuß durch die Tür in den Raum; __welt.reiseNach('stadt.burg') zurück und hinauf
__welt.heimTuer('stadt-kathedrale')                         // { karte: 'stadt', x: 221, y: 98 }
```

## Geprüft und berichtigt (`plan-pruef`)

Geprüft als Gegner des Plans; festgehalten in `test/ibiza-welt/stadt-karte.test.mjs` (sechs Tests), dazu `tools/stadt/pruef.py`.

- **Lage.** Unabhängig von `frame.py` nachgerechnet (Peilung 284° nach rechts, 14° nach unten): 22 Passpunkte aus der OSM-Datei (acht Bollwerke als Knoten, Burg, Kathedralplatz, Plätze, Obelisk,
  Sant Domingo, Mercat Vell, Sa Peixateria, Fährterminal) liegen in ihren Orten oder höchstens 6 m daneben. Nichts ist gespiegelt oder vertauscht: Osten links, Westen rechts, wie vom Hafen aus
  gesehen; Santa Llúcia links, Sant Joan rechts vom Portal de ses Taules; die Burg oberhalb und rechts der Kathedrale; Südseite von links Santa Tecla, Sant Bernat, Sant Jordi, Sant Jaume;
  Mercat Vell unter dem Tor, Obelisk am Kai, Fähre auf der Pier. Kein Fehler gefunden. Das Meer links (östlich von Dalt Vila und Sa Penya, x unter 140 bis y 230) ist richtig.
- **Format.** Der Plan schrieb die Dateien selbst und nicht im Format des Rahmens (eigener Kopf, `STAND`, immer ein `bake` ohne Bilder, nur ein Startfeld, kein `zurueck`, kein `plan`).
  Jetzt schreibt `zusatz.schreibe`; Start 2 × 2; `bake` nur mit Bildern; `tore` neu.
- **Türen.** Fünf Ziele gab es nicht (der Rahmen-Test verlangt zu jedem `enter` eine Karte): sechs Platzhalter-Räume. Die Tür der Yacht grenzte an kein festes Feld: Rumpf 4 × 4 Felder.
- **Stellen.** Katzen und Möwen standen als `katze` und `moewe` im Verzeichnis, wie die Tierstellen des Resorts; damit brach `entdecken-tiere.test.mjs` („die Stellen katze und moewe sind
  bewohnt“ zählt über alle Orte). Jetzt `stadtkatze` und `stadtmoewe`. Gemeinsame Arten mit dem Resort gibt es sonst nur `haltestelle`, gemeinsame Merkmale `bus`, `taxi`, `ankunft`, `aussicht`,
  `mode`, `pizza`, `saft`, `wein`: Wer Regeln nach `kind:` oder `tag:` schreibt, trifft damit beide.
- **Breite.** 1129 begehbare Felder waren nur über 1 Feld breite Stellen angebunden, darunter das ganze Baluard de Sant Pere (340 Felder), der Garten unter der Kathedrale (212), Sackgassen und
  Treppenstücke. Jetzt verbreitert bzw. angeschlossen (Liste oben bei „Engstellen“); am Baluard de Sant Pere ist dafür ein Feld des Mauerbands an der Kehle offen (`plan.MAUER_OFFEN`, beide Seiten
  liegen innerhalb der Mauer). Übrig: rund 70 Felder in Resten zwischen zwei Mauern und 190 Felder auf dem Streifen der Mole zur See; jeder Treffpunkt und jedes Feld vor einer Tür geht zu dritt.
- **Begehbarkeit.** Vom Anleger, vom Bushalt und vom Taxistand zu jedem Treffpunkt, vor jede Tür und zu jedem Türfeld; keine Insel; kein begehbarer Fleck fällt unter die Taschenregel des Spiels
  (unter 30 Felder). Mit allen Toren zu ist genau Dalt Vila abgeschnitten, jedes Tor allein öffnet alles, der amtliche Weg geht zu dritt bis zur Burg.
- **Im Firefox** (Rohkarte): bei Tag Anleger, Plaça de la Constitució, Portal de ses Taules, Kathedralplatz, Plaça de Vila, Yachtsteg 2 und Sa Penya; nachts Kathedralplatz, Kai West und
  Sa Penya (Mond, Licht an Türen); Regen in Sa Penya; Plan der Stadt; durch die Tür ins Restaurant
  (Platzhalter) und zurück auf die Plaça de Vila. Keine Fehler in der Seite.

## Offen und ungeprüft

- Die gezeichnete Karte hat `bau` gebacken (`docs/ibiza/stadt.md`); der Plan selbst hat nur die Rohkarte angesehen.
- Mit eingetragener Stadt liefen die 22 Testdateien, die über alle Orte oder Karten gehen (228 Tests, bestanden; die Leistungsmessung in `figuren.test.mjs` nur einzeln, sie hängt an der Last
  des Rechners). Die ganze Suite lief nicht durch (über zehn Minuten); das macht der Hauptagent nach dem Zusammenführen.
- Nicht am Handy geprüft. Bildrate auf der großen Karte nicht gemessen (435 × 390 Felder, 947 Bildstücke).
- Im Firefox gesehen und nicht Sache des Plans: In der Stadt laufen Durchsagen und das Tagesprogramm des Hotels weiter („Poolzeit“, „Spanischer Abend“); der Plan der Stadt sagt „Bummelzug fahren“.
- Die Sätze `welt.hin` und `welt.zurueck` sind vorläufig. Namen der sechs Räume im Plan („Kathedrale“, „Museum im Bollwerk“, „Yacht“, „Club“, „Souvenirladen“, „Restaurant“) sind Platzhalter.
- Der Rumpf der Yacht (4 × 4 Felder unter der Gangway) ist gesetzt, bevor das Boot gezeichnet ist: `v_hafen` legt die Party-Yacht am Liegeplatz „kopf“ so, dass sie diese Felder deckt.
- Wo Engstellen aufgeweitet sind, läuft in OSM eine Stützmauer oder ein Hausrand: Die Zeichner lassen dort die Lücke (Liste bei „Engstellen“).
- Masken aus dem Luftbild (Grün, Dachton) sind nicht abgeleitet; Bäume und Dachfarben müssen die Zeichner aus OSM (`natural=tree`, 71 Knoten) und eigenen Regeln nehmen.
- Fronten der Parzellen sind an die Fassade gerückt und auf dem Rohbild stichprobenhaft angesehen (Hafen West, La Marina, Sa Penya, Tor, Westen), nicht jede einzeln.
- Der rechte Rand (Neustadt) und der Westkai sind nur aus OSM übernommen, nicht nachgesehen. Taxistand und Anleger sind gesetzt, nicht belegt (siehe oben).
- Die Prüfung der Lage stützt sich auf OSM und allgemeine Kenntnis der Stadt; das Orthofoto hat nur `plan` angesehen.
""")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("\n".join(T), encoding="utf-8", newline="\n")
    print(OUT, OUT.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
