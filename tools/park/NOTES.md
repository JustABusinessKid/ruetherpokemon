# Parkkarte zeichnen: Anleitung für die Maler (`tools/park/`)

Das Gerüst (`render.py`) setzt die Karte des Freizeitparks aus der Geometrie (`karte.py`, `data/imaginelane-karte.json`), den Kulissenhäusern (`data/haeuser.json`) und den
Bausteinen `k_*.py` zusammen, wie `tools/stadt/` die Stadt. Jeder Bereich hat **eine Datei, die nur sein Maler anfasst**: `v_maschinen.py`, `v_hafen.py`, `v_dschungel.py`,
`v_polar.py` (die vier Zonen der JSON) und `v_rand.py` (alles andere). Die Karte sieht schon ohne sie vollständig aus; dort steht, was abweicht und was dazukommt.

## Grundsätze

- **Koordinaten sind Felder der Karte** (560 × 560, Kommazahlen erlaubt, `x.5` = Feldmitte, ganze Zahl = Feldecke). 1 Feld = 1,28 m = 32 Pixel. Größen der Bausteine sind Pixel
  (`R=40`, `hoehe=68`). Aus Metern der JSON: `K.feld([x, y])` oder `fenster.pm(x, y)`.
- **Oben ist Norden.** Fassaden zeigen nach Süden (Bildunterkante), Licht von links oben, Schatten nach rechts unten. Höhe zeigt sich als Fassade und Schatten, nie als Versatz am Boden.
- **Zwei Ebenen:** `base` liegt unter den Figuren, `top` darüber. Häuser stehen ganz in `base`; in `top` gehört, worunter jemand durchgeht (Kronen, Bögen, hohe Schienen, Vordächer, Leinen).
- **Das Feldraster gilt.** Auf der Mitte eines begehbaren Felds steht nichts Festes. Festes gehört an die Wand, auf Grün und Hinterhof, auf Feldecken (Masten, Stämme) oder an eine Stelle
  des Ortsverzeichnisses (`sitz`, `gecko`, `stand`). Flaches und alles in `top` darf überall liegen. Die Geometrie (Raster, Umrisse, Türen, Mittellinien) ist verbindlich.
- **Steht doch ein fester Körper auf begehbaren Feldern** (Autos, Busse, Drehkreuze, Verkaufsstände, Türme und Karussell im Fabrikhof, Feuerschalen), meldet ihn sein Zeichner in `fest()`:
  `[(Grund, x, y), …]`, gerechnet aus denselben Zahlen wie das Bild. `python tools/park/festes.py` sammelt sie in `data/festes.json`, `spiel.py` macht sie auf der Spielkarte zu `T`; der Boden im Bild bleibt.
  Rechnet der Zeichner in Pixeln oder steht der Körper höher als sein Grundriss, kommt er zusätzlich in `festes.PROBEN`: Dann misst `gemessen()` am Bild nach, und jedes gedeckte, begehbare Feld muss im Test stehen (`UNTER`).
  Danach die gezählte Liste `FESTES` in `test/park/karte.test.mjs` nachziehen. Fest ist, was die Mitte eines Felds verdeckt; Körper darum auf Felder rücken (Verkaufsstand: 2 × 2 Felder, `K.standplatz()`).
- **Gleicher Aufruf, gleiches Bild.** Nichts aus dem Ausschnitt ableiten: kein Zufall ohne festen Startwert, kein „Mitte des Fensters“, Muster nach Weltpixeln (`X + fenster.x0`).
  Gebacken wird in Blöcken von 2048 Pixeln mit 224 Pixeln Rand. Nach Änderungen an `ZEICHNE` läuft `bake.py naht`.
- **Nur im eigenen Bereich.** `DINGE` mit Fußpunkt außerhalb entfallen mit einer Meldung. Überhängen (Kronen, Leinen, Rohre) ist erlaubt.
- Menschenleer, keine Schrift mit Namen, keine Marken. Schilder zeigen Zeichen. Züge, Boote der Bahnen und Gondeln zeichnet das Spiel zur Laufzeit.

## Schnee, Umland, Nachtlicht: `wetterkarte.py`

Backt aus dem fertigen Bild der Karte in eigene Ordner (`art/park/karte-lage-schnee`, `-rand`, `-nacht`) und schreibt `js/park/bild/karten.gen.js`; die Bildstücke der Karte fasst es nicht an. **Nach jedem `bake.py all` oder `teil`**
neu laufen lassen: `schnee 3` (rund vier Minuten), `nacht 3`, `stuetzen`, bei Änderungen am Kartenrand auch `umland 3` (rund neun Minuten). Ansehen: `probe X Y W H datei.png`, `umlandprobe X Y W H zoom datei.png`.
Wo Dächer, Schornsteine und Ventile sind, erfährt es aus den Zeichnern selbst (`_haken()`): Ein neuer Schornstein aus `k_*.py` raucht damit von allein. Danach `test/park/bild-licht.test.mjs`.

## Befehle (aus dem Projektordner; vorher `export PYTHONIOENCODING=utf-8`)

```
python tools/park/bake.py view X Y W H [zoom] [datei] [plan] [nur=boden,bauten]    Ausschnitt in Feldern
python tools/park/bake.py welt <bereich> datei.png [zoom] [prozesse]                ganzer Bereich, außerhalb abgedunkelt (Vorgabe zoom 0.25, 3 Prozesse)
python tools/park/bake.py vorlage X Y W H datei.png [zoom]                           derselbe Ausschnitt aus der Draufsicht, gleich groß (zum Danebenlegen)
python tools/park/bake.py wer X Y                Bereich, Zeichen, Haus, Gebäude, Orte an einem Feld
python tools/park/bake.py haeuser <bereich>      Kulissenhäuser: Nummer, Lage, was die Regeln gewählt haben
python tools/park/bake.py gebaeude <bereich>     benannte Gebäude: Kennung, Rechteck, Höhe, Türen, Angaben
python tools/park/bake.py regeln <bereich>       was die Regeln setzen (Name für WEG)
python tools/park/bake.py bausteine [modul]      alle Bausteinnamen
python tools/park/bake.py naht                   Selbstprüfung an 20 Stellen
python tools/park/k_bau.py demo datei.png        Musterbogen der Häuser und Dächer; ebenso k_wald.py demo, tools/stadt/k_gruen.py demo, k_boden, k_hafen, k_mauern, k_haeuser
python tools/park/bake.py all [prozesse]         ganze Karte (macht nur, wer backt)
python tools/park/bake.py teil X0 Y0 X1 Y1 [prozesse]    nur die Blöcke dieses Rechtecks neu, Rest bleibt
python tools/park/bake.py grenzen [prozesse]     nach all: alle Blockgrenzen gegen die gebackenen Bilder
python tools/park/bake.py stufen                 nach all: Farben der gröberen Stufen gegen Stufe 0, Sprünge an Stückgrenzen gegen die Stückmitte
python tools/park/festes.py                      Festes auf begehbaren Feldern sammeln (danach spiel.py)
python tools/park/k_eingang.py datei.png         Musterbogen der Vorbauten
```

`view … plan` blendet ein: Gitter alle 10 Felder, Orte als Rahmen, Stellen als Punkte (rot Tür, blau Sitz, gelb Laterne, grau Schlange, braun Stand, orange Theke), Türfelder rot, feste Felder mit
Kreuz (`T`) oder Punkt (`#`), Hausnummern. `nur=` zeichnet einzelne Schritte (`boden`, `bewuchs`, `verkehr`, `bauten`, `bahnen`, `dinge`, `bereiche`, `kulissen`, `eingaenge`).

**Die Draufsicht** liegt unter `D:/GPTDev/ruetherpokemon/park-quelle/draufsicht.webp` und misst 3840 × 3840 Pixel: **Feld × 6,857 = Pixel der Vorlage** (3,571 gilt nur für eine auf 2000 Pixel
verkleinerte Fassung). Ansehen und vermessen ist erlaubt; ins Repo kommt sie nie, auch nicht in Ausschnitten (`vorlage` weigert sich, dorthin zu schreiben). Sie zeigt Gäste und Fahrzeuge der Bahnen, die Karte nicht.

## Bereiche

| Datei | Felder | Grenze |
|---|---|---|
| `v_maschinen.py` | x 110 bis 351, y 225 bis 390 | Vieleck der Zone in der JSON |
| `v_hafen.py` | x 105 bis 258, y 62 bis 267 | ebenso |
| `v_dschungel.py` | x 225 bis 455, y 48 bis 239 | ebenso |
| `v_polar.py` | x 301 bis 458, y 210 bis 351 | ebenso |
| `v_rand.py` | der Rest, auch der Betriebshof | alles außerhalb der vier Vielecke |

`bake.py wer X Y` nennt den Bereich eines Felds, `bake.py welt` zeigt die Grenze. Ein benanntes Gebäude gehört dem Bereich, den die JSON nennt. Die Tore gehören zu maschinen (`tor`, `tor-kohle`),
hafen (`tor-hafen`), dschungel (`tor-schlucht`, `tor-dschungel`), polar (`tor-eis`).

## Was das Gerüst schon tut (Reihenfolge in `render.SCHRITTE`)

1. **boden**: jede Klasse (`flaechen.py`: wasser, pflaster, asphalt, steg, rasen, gruen, hof) mit dem Belag des Bereichs. Wegkanten sind Geraden durch das Raster, Kaikanten, Bordsteine und Ufer kommen dazu.
2. **bewuchs**: Bäume auf `gruen` und `hof`, nie unter Häusern. Kronen in Reichweite eines Wegs liegen in `top`, der Rest des Walds in `base`.
3. **verkehr**: Mittellinien, 3.500 Stellplätze aus dem Ortsverzeichnis, drei kleine Parkplätze, geparkte Autos, Bauminseln, Ladeplätze.
4. **bauten**: 721 Kulissenhäuser, 70 benannte Gebäude, dazu Leuchtturm (Schaft in `top`), Zahnräder der Schaltzentrale, Bögen der sechs Tore (`top`), Hubschrauberlandeplatz, Vordächer an Türen,
   die nicht in einer Südfassade liegen.
5. **bahnen**: Schienen, Stützen, Einfahrten der fünf Strecken im Freien. Unter 3 m in `base`, darüber in `top`, in Gebäuden unsichtbar. Beide Hallenbahnen fehlen, sie fahren innen.
6. **dinge**: Regeln und `DINGE`, von hinten nach vorn.
7. **bereiche**: `ZEICHNE` und `LICHT`.
8. **kulissen**: die 27 getarnten Türen in die Servicegänge (`gaenge_plan.TUEREN`, Baustein `kulisse:tuer`), dazu Defibrillatoren und Tourniquet-Spender in Hafen und Polar. Liegt über allem in `base`.

## Die Bereichsdatei

Alles ist freiwillig.

```python
STIL = dict(
    boden=dict(pflaster="russ", hof="hofdunkel"),                                  # Belag je Klasse
    flaechen=[("kesselplatz", "backsteinplatz"),                                   # Umriss eines Orts, Rechteck (x0, y0, x1, y1) oder Vieleck [(x, y), …]; später Genanntes gewinnt
              ((246, 387, 314, 437), "platz", "pflaster"), ([(240, 300), (250, 300), (245, 320)], "erde", "gruen", "hof")],     # dahinter: nur diese Klassen (ohne: alles Begehbare)
    bewuchs=dict(gruen=("hof", 1.0), hof=None), lichtung=["mini-fabrik", (120, 300, 130, 310)],      # Art oder (Art, Dichte); lichtung = hier wächst nichts
    geschosse=(2, 4), stile={"ziegel": ("backstein", "klinker"), "blech": ("eisen",)},              # Stile je gemessener Dachart, je Haus gewürfelt
    laterne="mast", stand="los", tisch="metall",                                   # Wahlwerte aus k_gruen
    haus={390: dict(stil="fachwerk", dach="patina", geschosse=3, zeug=[("zahnrad", 0, .5)]), 384: dict(weg=True)},
    bahn={"bahn-mlc": dict(schiene=KU._l("F0B48C", "D08A5C", "A65E3A", "7A4228"))},
)
GEBAEUDE = {"kesselhaus": dict(stil="backstein", dach="patina", hoehe=96, zeug=[("tank", -.5, -.5)]),     # siehe unten
            "dampfkessel": mein_kessel, "leuchtturm": None}
DINGE = [("bau:rohrbruecke", 250.0, 296.0, dict(nach=(262.0, 296.0))), ("gruen:bank", 244.5, 300.2), ("platz:auto", 300.0, 420.0, dict(richtung=0))]
LICHT = [(250.0, 299.2), (252.0, 300.0, "schrift", dict(farbe="orange", b=30, h=8, ab="17:00")), (231, 229.2, "kette", dict(nach=(236, 229.4)))]
WEG = ["bank", ("laterne", 240.0, 310.0), ("auto", 30, 430, 90, 470)]              # Regel ganz, an einer Stelle (höchstens 1 Feld daneben) oder in einem Rechteck

def ZEICHNE(base, top, fenster):
    if fenster.drin(255, 320):                                                     # nur rechnen, wenn die Stelle im Ausschnitt liegt (oder 5 Felder daneben)
        fenster.ding(base, top, "wald:baum.linde", 255.0, 322.0)
        fenster.bau(base, top, [dict(mitte=(255, 330), lang=8, breit=6, winkel=30, stil="klinker", dach="patina", geschosse=2)])     # Körper in Feldern, Nachtlicht der Fenster inklusive
        fenster.leuchte(255, 320, "feuer", "orange")
```

`stil()` legt die Angaben über `VORGABE` in `render.py`: Wörterbücher werden zusammengelegt, `flaechen` hinten angehängt, alles andere ersetzt.

**`fenster`** (Klasse `render.Fenster`): `px(x, y)` Feld → Bildpixel · `P([…])` · `pm(x, y)` aus Metern · `feld(bx, by)` zurück · `drin(x, y, rand=5)` · `sieht(x0, y0, x1, y1)` ·
`flaeche(form)` Maske eines Orts, Rechtecks oder Vielecks · `maske(bereich)`, `klasse` (`F.WASSER` …), `begehbar`, `bereich` je Pixel · `ding`, `bau`, `leuchte` · `x0, y0, w, h` in Weltpixeln.

**`WEG`, Namen der Regeln:** `laterne`, `bank`, `muelleimer`, `tisch`, `stand`, `notausgang`, `stellplatz`, `auto`, `bewuchs` (oder `bewuchs-gruen`, `bewuchs-hof`), `sonder-<kennung>`
(leuchtturm, schaltzentrale, heli, die sechs Tore); nur in `v_rand.py` gelten `auto` und die Kennung einer Bahn (`bahn-inka`).

### Kulissenhäuser

`data/haeuser.json` hält 721 gedrehte Rechtecke; Lage, Richtung und Dachart sind an der Draufsicht gemessen (`haeuser.py messen`). Die Nummern sind fest: **Die Datei wird nicht neu gerechnet**, sonst
stimmen die Einträge in `STIL["haus"]` nicht mehr. Nummer finden: `view … plan` oder `wer X Y`. Angaben je Nummer: alles, was `k_bau` kennt, dazu `mitte`, `lang`, `breit` in Feldern, `weg=True`.
`polygon` steht als einzige Angabe in Weltpixeln, nicht in Feldern. Unter einer Bahn kürzt `render._bahn_ueber` die Geschosse. Häuser enden an Wegen, Wasser und benannten Gebäuden von selbst. Was zwischen ihnen frei bleibt, ist Hinterhof (`hof`).

### Ein benanntes Gebäude überschreiben

`GEBAEUDE[kennung]` (Kennung wie in der JSON, `bake.py gebaeude <bereich>`):

- **dict**: wird über die Vorgabe gelegt (`render.GEB_STIL`, `GEB_VORGABE`). `stil`, `dach`, `form` (`sattel`, `walm`, `flach`), `hoehe` (Pixel Fassade, Vorgabe aus der Höhe in Metern), `winkel`
  (Richtung des Firsts), `zeug`, `schild` (Farbe), `teile=(4, 3)` mit `daecher=(…)`, `stile=(…)` (Umriss mit vier Ecken in Teile mit eigenem Dach), `zeile=dict(linie=…, breit=…, tief=…)` (Häuserzeile). Die Türen setzt das Gerüst.
- **Funktion** `(base, top, fenster, ort)`: zeichnet das Gebäude selbst, nach allen anderen Körpern. `ort["umriss"]`, `ort["rect"]` in Feldern, `ort["hoehe"]` in Metern. `render.tuerlage()` nennt die Türen.
- **None**: nichts (dann `ZEICHNE`).

### Türen

Eine Tür in einer sichtbaren Südfassade zeichnet das Haus (`tueren`). Alle anderen, auf Nord- und Schmalseiten, hinter Rohren, in schrägen Fassaden, bekommen einen **Vorbau** (`k_eingang.py`, letzter Schritt `eingaenge`,
also vor Schienen und Rohrbrücken): erleuchtete Doppeltür im Türfeld, Vordach im Stoff der Welt, Tafel mit Bildzeichen, zwei Lampen, Läufer mit Winkeln und Lichtschein auf dem Weg davor. Wer einen will, trägt die Kennung in
`k_eingang.TUEREN` ein; das Portal in der Fassade entfällt dann. Eine Tür auf Nord- oder Schmalseite ohne Eintrag bricht das Zeichnen ab. Wo es hinausgeht, sagt `K.hinaus()`, für den Läufer im Bild und für Schlange und Treffpunkt im Spiel; die Winkel darauf zeigen zur Tür. Wer etwas über eine Gasse spannt oder eine Krone setzt, fragt vorher `K.tuerfrei(a, b)`.

Der Grundriss bleibt der Umriss der JSON. Ein Körper zeigt seine Fassade innerhalb des Umrisses, das Dach wird um sie kürzer.

## Bausteine

| Modul | Was | Beispiel |
|---|---|---|
| `k_bau` (`KU`, `bau:`) | Häuser und Hallen: 17 Stile, 15 Dächer, 16 Dachsachen; Schornstein, Zahnrad, Leuchtturm, Rohrbrücke, Vordach | `KU.bauten(base, top, [dict(polygon=…)])` in Pixeln, `("bau:zahnrad", x, y, dict(R=60, metall="kupfer"))` |
| `k_grund` | Beläge des Parks: schnee, schneeweg, schneeplatz, steg, steg_h, acker, korn, raps, stoppel, wiese, rasen, waldboden, russ, backsteinplatz, lehm, tempelplatten, beton, schotter, kanal; dazu hofdunkel, felsboden | `k_grund.neu("name", funktion, "hart")`, `k_grund.getoent("gasse", farbe, .3)` |
| `k_wald` (`KW`, `wald:`) | Kronendach als Fläche, einzelne Bäume | `KW.setze(base, top, maske, "dschungel", seed, ox=fenster.x0, oy=fenster.y0, oben=maske)`, `("wald:baum.tanne", x, y)` |
| `k_platz` (`KP`, `platz:`) | Autos, Busse, Stellplätze, Mittellinie, Landeplatz, Solardach, Ladesäule, Schranke, Notausgang | `("platz:solardach", x, y, dict(w=380, h=170))` |
| `k_eingang` (`KE`) | Vorbau einer Tür: fünf Stile, Bildzeichen aus drei Modulen | `KE.vorbau(base, top, x, y, (0, 1), "polar", "flocke")` in Pixeln |
| `k_bahn` (`KA`) | Schienen; Farben je Strecke | `STIL["bahn"]` |
| Stadt: `k_boden` (`KB`), `k_gruen` (`KG`), `k_haeuser` (`KH`), `k_hafen` (`KF`), `k_mauern` (`KM`) | alles aus `tools/stadt/NOTES.md`, dieselben Aufrufe (`gruen:laterne`, `hafen:poller`, `KF.boot`, `mauern:brunnen` …) | nur importieren, nicht ändern |

Die vollständigen Angaben stehen im Kopf jedes Moduls. Ein eigener Baustein eines Malers steht in seiner `v_`-Datei oder in einer neuen Datei `v_<bereich>_<thema>.py`, nicht in `k_*.py`: Die teilen sich alle.
Maßstab: Bausteine der Stadt sind für 16 Pixel je Meter gezeichnet und passen zu den Figuren (Türen, Bänke, Laternen, Stände). Autos und Schienen haben eigene Bausteine im Maßstab der Karte (25 Pixel je Meter).

**Belegte Namen:** `nach`, `ecken`, `punkte`, `linie`, `polygon`, `plaetze` sind Koordinaten (Felder, `render.KOORD_OPT`); ein Baustein kann keine andere Angabe so nennen.

**Nähte:** Muster nach Randabstand (`k.rand`) reichen höchstens 128 Pixel (`render.BODENRAND`). Teilen, Runden und breite PIL-Linien nie nach Bildpixeln: `(x + fenster.x0) // 9`, lange Linienzüge einmal als eigenes Bild (`v_rand_umland._waldweg`). `KB.flaeche` und jedes Muster in Bildpixeln wandern mit dem Fenster. Flächen füllt `KB.fuelle(base, maske, belag, seed, ox=fenster.x0, oy=fenster.y0)`. Koordinaten vor dem Zeichnen auf ganze
Pixel runden (`fenster.px` tut das); PIL rundet negative Zahlen anders als positive.

## Licht

Von selbst leuchten: Laternen der Regeln, Fenster aller Häuser, Türen, Leuchtturm, Tore, Landeplatz. `LICHT` und `fenster.leuchte` wie in der Stadt (Arten `laterne`, `fenster`, `schrift`, `kette`, `kerze`, `feuer`; Farben in
`render.LICHTFARBE`). `bake.py all` oder `licht` schreibt `js/ibiza/park/licht.gen.js` in derselben Form wie `js/ibiza/stadt/licht.gen.js`.

## Bekannte Grenzen des Gerüsts

- `haeuser.json` hat 721 statt 731 Häuser, 506 davon stehen (der Rest ist Fels und Eis); 14 Prozent der Baumasse sind Hinterhof.
- Eine Anmeldestelle für eigene Fassaden, Dächer, Dachsachen und Bewuchsarten fehlt. Die Bereichsdateien hüllen `KU._bau`, `KU.fassade`, `KU.dach`, `KW.setze` beim Laden ein und reichen Fremdes unverändert weiter.
- `render.stuetzen` hält Häuser mit `weg=True` weiter für belegt.
- 404 von 313.600 Feldern (0,13 %) zeigen durch die geglätteten Kanten in ihrer Mitte den Nachbarboden (`python tools/park/flaechen.py`). Begehbar bleibt, was das Raster sagt.
- Dampf zeichnet niemand. `render.stellplaetze()` kennt eigene Ladeplätze und Inseln; gezeichnet wird der Parkplatz nach `v_rand_parken.plaetze()`.
- Stützen stehen nur, wo beide Füße auf Grün oder Hinterhof passen; über dichter Bebauung fehlen sie.
- Hohe Schienen liegen in `top` und verdecken Figuren, die darunter gehen, für einen Moment.
