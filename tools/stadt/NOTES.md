# Stadtkarte zeichnen: Anleitung für die Viertel (`tools/stadt/`)

Das Gerüst (`render.py`) setzt die Karte von Ibiza-Stadt aus dem Plan (`docs/ibiza/stadt-plan.md`) und den Bausteinen `k_*.py` zusammen. Jedes Viertel hat eine
Datei `v_<viertel>.py` (hafen, marina, penya, west, tor, oben, mauer). Dort steht, was vom Gerüst abweicht und was dazukommt. Diese Anleitung sagt, wie.
Der Kopfkommentar jeder `v_*.py` nennt dieselben Namen in Kurzform.

## Grundsätze

- **Koordinaten in den Viertel-Dateien sind Felder der Karte** (435 × 390, Kommazahlen erlaubt, `x.5` = Feldmitte, ganze Zahl = Feldecke). 32 Pixel je Feld,
  2 m je Feld. Längen und Größen der Bausteine bleiben Pixel (`laenge=96`, `R=40`). In `ZEICHNE` rechnet `fenster.px(x, y)` um.
- **Unten ist Norden und bergab.** Fassaden zeigen zum unteren Bildrand, Licht von links oben, Schatten nach rechts unten.
- **Das Feldraster gilt.** Wo ein Feld begehbar ist, steht nichts Festes mitten darauf. Festes gehört an die Hauswand, auf nicht begehbare Felder (Hof, Grün,
  Hang, Fels), auf **Feldecken** (ganzzahlige Koordinaten: Masten, Stämme, Poller; die Figuren laufen über Feldmitten) oder an eine **Stelle des Plans**
  (Bank und Tisch am `sitz`, Stand am `stand`). Flaches (Teppich, Kanaldeckel, Rosette, Podest, Netz) und alles in `top` (Markise, Segel, Leine, Krone) darf überall liegen.
- **Zwei Ebenen:** `base` liegt unter den Figuren, `top` darüber. Wer hinter etwas verschwinden soll, braucht es in `top`.
- **Kleinkram am Boden** (`boden:kanaldeckel_*`, `fleck_*`, `riss`, `moos`, `laub`, `podest`, `KB.streue`) würfelt seit dem Zusammenführen nach Weltpixeln
  (`KB.URSPRUNG`, setzt das Gerüst je Fenster) und ist damit nahtfest; die Steigrichtung von Treppen kommt für die ganze Karte aus `render._auf_feld()`.
- **Gleicher Aufruf, gleiches Bild.** Nichts aus dem Ausschnitt ableiten (keine Zufallszahl ohne festen Startwert, kein „Mitte des Fensters“): Die Karte wird in
  Blöcken von 2048 Pixeln mit 192 Pixeln Rand gebacken; was in zwei Blöcken verschieden aussähe, ergibt eine Naht.
- **Nur im eigenen Viertel.** `DINGE` mit Fußpunkt außerhalb entfallen mit einer Meldung. Kronen, Markisen und Leinen dürfen über die Grenze hängen.
  Welches Feld wem gehört: `python tools/stadt/viertel.py datei.png` oder `bake.py wer X Y`.
- Menschenleer, keine Schrift mit echten Namen, keine Marken. Schilder zeigen Zeichen.

## Befehle (aus dem Projektordner; vorher `export PYTHONIOENCODING=utf-8`)

```
python tools/stadt/bake.py view X Y W H [zoom] [datei] [plan] [nur=boden,haeuser]   Ausschnitt in Feldern (60 × 45 Felder: rund 12 s)
python tools/stadt/bake.py viertel <name> datei.png [zoom]                          das ganze Viertel, außerhalb abgedunkelt (Vorgabe zoom 0.5; mehrere Minuten)
python tools/stadt/bake.py haeuser <viertel>       Häuser: Kennung, Felder, Kiste, was die Regeln gewählt haben, Name aus OSM
python tools/stadt/bake.py plaetze <viertel>       Parzellen (Tür, Seite des Hauses), Liegeplätze, alle Stellen des Plans, was die Regeln setzen
python tools/stadt/bake.py wer X Y                 Viertel, Bodenklasse, begehbar, Höhe, Haus, Orte an einem Feld
python tools/stadt/bake.py bausteine [modul]       alle Bausteinnamen (gruen, hafen, mauern, boden, haeuser)
python tools/stadt/bake.py roh X Y W H [zoom] [datei]    Rohkarte des Plans (Bodenklassen, Orte, Plätze)
python tools/stadt/bake.py all [ordner] [prozesse]       ganze Karte backen (nur `bau`): Bilder, Spieldaten, licht.gen.js
python tools/stadt/bake.py naht                          Selbstprüfung: überlappende Fenster sind Pixel für Pixel gleich (nach Änderungen an ZEICHNE laufen lassen)
python tools/stadt/k_gruen.py demo datei.png [zoom] [Gruppe]     Musterbogen eines Moduls; ebenso k_boden, k_haeuser, k_hafen, k_mauern (`demo`, `szene`)
```

`view … plan` blendet ein: Gitter alle 10 Felder mit Zahlen, Orte als Rahmen, Stellen als Punkte (rot Tür, orange Personal und Theke, blau Sitz, violett
Verkauf, grau Schlange, schwarz Treff, türkis Aussicht, dunkelblau Liegeplatz, braun Stand, gelb Halt), nicht begehbare Felder mit Kreuz (`T`) oder Punkt
(`#`), Hausnummern in Rot. `nur=` zeichnet nur einzelne Schritte (`boden`, `bewuchs`, `hafen`, `festung`, `haeuser`, `fronten`, `dinge`, `viertel`; der Boden ist immer dabei).

## Was das Gerüst schon tut (Reihenfolge in `render.SCHRITTE`)

1. **boden**: jede Bodenklasse mit ihrem Belag (`k_boden.boden`), Höhen aus dem Geländemodell (Treppen und Rampen steigen richtig), Wasser mit Tiefe,
   Kaikante, Bordsteine, Übergänge. Begehbare Felder zeigen immer begehbaren Boden.
2. **bewuchs**: Pflanzen auf Hang, Grün, Fels, Hof (`k_gruen.bewuchs`), nie auf begehbaren Feldern.
3. **hafen**: Schwimmstege entlang der Steg-Linien, an jedem `liegeplatz` ein Boot (Art nach Länge und Ort).
4. **festung**: Stadtmauer entlang der Kronenlinie (Höhe aus dem Plan, gekappt, bevor sie ein begehbares Feld darunter träfe), Stützmauern (an Wegen offen),
   Portal de ses Taules mit Zugbrücke; die übrigen Durchgänge liegen als Tunnel in `top`. Wachttürmchen an jeder Bollwerkspitze.
5. **haeuser**: jeder Grundriss aus OSM (`k_haeuser.haeuser`), Geschosse und Putz aus den Vorgaben des Viertels, große Grundrisse als Häuserzeile, am Hang mit
   Sockel. Kathedrale, Mercat Vell, Sant Domingo, Fährterminal als besondere Bauten im Rechteck um ihren Grundriss.
6. **fronten**: an jeder Parzelle die Front ihrer Art (Haus über dem Türfeld: Ladenfront auf der Fassade; Haus daneben oder darunter: Sonnensegel und
   Zeichen am Eingang), Terrasse an den `sitz`-Plätzen.
7. **dinge**: Regeln (unten) und `DINGE` der Viertel, von hinten nach vorn.
8. **viertel**: `ZEICHNE` und `LICHT` jeder Viertel-Datei.

**Regeln** (Name für `WEG`): `laterne` (Wandlaterne alle 7 Felder, wo über einer Gasse ein Haus steht; Mastlaterne alle 10 Felder an Feldecken am Rand von
Promenade, Kai, Platz), `baum` (71 Bäume aus OSM), `poller` (an der Kaikante alle 5 Felder), `bank` (jeder `sitz` außerhalb der Parzellen), `stand`
(jeder `stand` auf Markt und Platz), `haendler` (Decke der fliegenden Händler), `kanone`, `fahne`, `fernrohr` (erste Aussicht jedes Bollwerks), `brunnen`,
`denkmal` (Obelisk, Denkmal an der Vara de Rey, Leuchtfeuer, Standbild), `wachtturm`, `bewuchs` (oder `bewuchs-hof`, `-hang`, `-gruen`, `-fels`).
Was wo steht: `bake.py plaetze <viertel>`, Abschnitt „Regeln“.

## Die Viertel-Datei

Alles ist freiwillig; was fehlt, gilt als leer.

### `STIL`: Vorgaben des Viertels und Ausnahmen

```python
STIL = dict(
    geschosse=(2, 4), stile=("weiss", "weiss", "kalk", "ocker"), dach=None,          # je Haus gewürfelt (fester Startwert aus der Hausnummer)
    reihe=240, breite=(80, 144),                                                      # Grundrisse ab 240 m² werden Häuserzeile; Hausbreite in Pixeln
    boden={"gasse": "gasse_steil", "promenade": "promenade_karo"},                    # Belag je Bodenklasse im ganzen Viertel
    flaechen=[(231, 202, 254, 228, "platz_rot"), (335, 167, 420, 235, "promenade_welle", "promenade")],   # Rechteck (x0, y0, x1, y1), Belag[, nur diese Klasse]
    bewuchs={"hof": ("garten", 0.6), "hang": "macchia", "gruen": "palmen", "fels": None},
    haus={1066921167: dict(geschosse=4, stil="ocker", dach="ziegel", sockel=0, seed=3, dachzeug=["antenne", "klima"]),
          326419421: dict(reihe=dict(breite=(64, 96), fronten=["eis", None, "mode"], geschosse=(3, 4), stile=("weiss", "lachs"))),
          173542977: dict(bau="kathedrale", kiste=(219, 84, 241, 97)), 374849949: dict(bau="weg")},
    mauer={47854892: dict(scharten=96, bewuchs=0.7)}, tor={"portal-taules": dict(hoehe=120)}, steg={803900929: dict(art="holz")},
)
```

- Putz (`k_haeuser.STILE`): `weiss`, `kalk` (alt, grauer Sockel), `ocker`, `sand`, `lachs`, `himmel`, `stein` (Quader), `blausockel`; oder
  `dict(stil="ocker", laden=[…], tuer=[…], alter=0.8)`. Dach: `flach`, `terrasse`, `ziegel`, `grau`. `dachzeug`: `True`, `False` oder Namen aus `KH.DACHZEUG`.
- Bodenklassen (`scene.NAMES`, klein geschrieben): wasser, kai, promenade, gasse, platz, treppe, rampe, strasse, mauerkrone, bollwerk, hof, gruen, hang, fels, pfad.
  Beläge (`k_boden.FUELLER`): die Klassen selbst, dazu `meer`, `flachwasser`, `gasse_steil`, `treppengasse`, `festung`, `bollwerk`, `erde`, `gras`, `macchia`,
  `geroell`, `boeschung`, `promenade_welle`, `promenade_karo`, `platz_grau`, `platz_rot`.
- Bewuchs (`k_gruen.BEWUCHS`): `hang`, `macchia`, `fels`, `garten`, `pinien`, `oliven`, `palmen`, `beet`, `efeu`; `("garten", 1.5)` setzt dichter.
- **Ein Gebäude ansprechen:** `bake.py haeuser <viertel>` oder `view … plan` zeigt die Kennung (OSM-Nummer; Teile eines zerschnittenen Grundrisses heißen
  `"<nummer>-1"`). `haus={kennung: dict(…)}` setzt Geschosse, Putz, Dach, Sockel, Startwert, eine Front (`front="tapas"`), eine Häuserzeile (`reihe=dict(…)`
  oder `reihe=False`) oder einen besonderen Bau: `bau=` `kathedrale`, `burg`, `bischofspalast` (`k_mauern`), `kirche`, `markthalle`, `faehrterminal`,
  `rathaus`, `hotel` (`k_haeuser`). Der besondere Bau füllt das Rechteck um den Grundriss; `kiste=(x0, y0, x1, y1)` in Feldern setzt es selbst. Was davon auf
  begehbare Felder fiele, wird weggelassen: Die Kiste so legen, dass sie in der festen Fläche bleibt. `bau="weg"` zeichnet das Haus gar nicht (dann `ZEICHNE`).
- Mauern: Nummern aus `S.mauern()` (Stadtmauer 47854892 = der Ring, 173543030, 607136381, 1057717422; Stützmauern siehe `bake.py view … plan`).
  `art` `festung`, `stuetz`, `kalk`, `alt`; `scharten` (Abstand in Pixeln, 0 = keine); `zinnen`; `bewuchs` 0 … 1; `hoch` (Faktor auf die Höhe); `weg=True`.
- Tore (`plan.TORE`): `portal-taules`, `portal-nou`, `tunnel-sant-joan`, `tunnel-catedral`, `tunnel-ajuntament`. Einen Torbau gibt es nur, wo die Mauer zum
  Betrachter zeigt (Portal de ses Taules); `art=` erzwingt einen (`taules`, `nou`, `pforte`, `tunnel`, `kasematte`), `hoehe=` in Pixeln, `weg=True`.

### `FRONTEN`: je Parzelle

```python
FRONTEN = {"laden-03": dict(art="keramik", farbe=(46, 96, 150), auslage=True, breite=96, seed=3, licht="tuerkis"),
           "lokal-01": dict(terrasse=dict(art="decke", schirm="weinrot", schirme="alle", podest=True, versatz=(0, 0), stuehle=4)),
           "bar-04": dict(weg=True)}
```

Kennung ohne `stadt.` (Liste: `bake.py plaetze <viertel>`). Arten: Läden `souvenir`, `keramik`, `mode`, `schmuck`, `leder`, `hut`, `galerie`, `likör`,
`markt`, `decke`; Lokale `fisch`, `paella`, `tapas`, `pizza`, `eis`, `bäckerei`, `saft`, `imbiss`, `fein`, `bodega`; Bars `cocktail`, `pub`, `live`, `tanz`
(bei Tag Rollladen unten, Leuchtkasten aus). Die Art des Plans gilt, wenn nichts dasteht. Tische: `holz`, `korb`, `metall`, `plastik`, `decke`, `steh`,
`fass`, `lounge`; Schirme wie `sonnenschirm`. `terrasse=False` lässt die Tische weg. Die Tische stehen genau auf den `sitz`-Plätzen des Plans:
dort setzen sich Figuren hin. `licht=` Farbe des Schilds bei Nacht. `farbe=` nimmt ein (r, g, b) oder eine Dreierreihe aus `pal_haeuser` (`KH.C.BLAU`).

### `DINGE`: Bausteine an einer Stelle

```python
DINGE = [("gruen:laterne", 240.0, 181.0, dict(typ="doppel")), ("hafen:poller", 250.5, 299.9, dict(tau=True)),
         ("gruen:topfgruppe", 233.0, 229.9, dict(n=5, seed=4)), ("gruen:lichterkette", 231.0, 229.2, dict(nach=(236.0, 229.4), bunt=True)),
         ("gruen:sonnensegel", 258.0, 240.0, dict(ecken=[(258, 240), (262, 240), (262, 243), (258, 243)], farbe="creme")),
         ("hafen:teppich", 303.5, 334.0, dict(laenge=72, lage="unten", z=-1)), ("mauern:kanone", 162.5, 195.5, dict(richtung=120, art="eisen")),
         ("boden:rosette", 242.0, 204.0, dict(r=44)), ("gruen:roller", 270.0, 233.0, dict(typ="moped", richtung=90, helm=True))]
```

`(name, x, y)` oder `(name, x, y, dict(…))`. Name mit Modul; ohne Modul wird in `gruen`, `hafen`, `mauern`, `boden`, `haeuser` gesucht (mehrdeutig sind
`poller`, `brunnen`, `polizei`, `sonnensegel`, `rampe`, `podest`: Modul nennen). (x, y) ist der Fußpunkt des Bausteins (siehe Modulkopf: bei Tischen die
Mitte, bei Ständen die Mitte der Vorderkante, bei `obelisk` und `denkmal` die linke obere Ecke). Die Angaben `nach`, `ecken`, `punkte`, `linie`, `polygon`,
`plaetze` sind Felder und werden umgerechnet. `z=-1` zeichnet zuerst (Flaches), `z=1` zuletzt; sonst von hinten (kleines y) nach vorn.
Bausteine, die keinen Fußpunkt nehmen (`k_mauern.mauer`, `k_haeuser.haus`, `front`, `leine`, `k_gruen.terrasse`, `k_hafen.boot`), ruft `ZEICHNE` direkt auf.

### `BOOTE`: je Liegeplatz

```python
BOOTE = {"kai-ost:1": dict(art="super-heli", laenge=56, rumpf="anthrazit", seed=4), "yachtsteg-2:6": dict(art="super-pool", laenge=42, dy=4), "kai-west:2": dict(weg=True)}
```

Kennung `<ort>:<nummer>` (`bake.py plaetze hafen`). `laenge` in Metern, `lage` (`unten`, `oben`, `links`, `rechts` = wohin der Bug zeigt), `dreh` (Grad),
`anker` (`heck`, `mitte`, `bug`), `dx`, `dy` (Pixel), alles Weitere geht an `k_hafen.boot` (`rumpf=`, `persenning=`, `fender=False`, `farbe=` …). Arten und
ihre Längen stehen im Kopf von `k_hafen.py`. Die Party-Yacht liegt am Liegeplatz `yachtsteg-2:6` (Kopf des Stegs, Tür `stadt-yacht` bei 303 / 336,
Rumpf-Felder 302–305 / 337–351 und der Bug 303–304 / 352–355 sind fest, `game.RUMPF`): Das Boot muss diese Felder decken.

### `ZEICHNE(base, top, fenster)`: freies Zeichnen, zuletzt

```python
def ZEICHNE(base, top, fenster):
    if fenster.drin(241.5, 172.0, 8):                                   # nur rechnen, wenn die Stelle im Ausschnitt liegt (oder 8 Felder daneben)
        x, y = fenster.px(241.5, 172.0)
        KM.tor(base, top, x, y, 120, "taules", seed=1)
        KH.leine(base, top, *fenster.px(230, 228.4), *fenster.px(236, 228.2), "waesche", seed=4)
        KG.terrasse(base, top, fenster.P([(250.5, 270.5), (252.5, 270.5)]), "korb", 3, schirm="tuerkis")
        fenster.ding(base, top, "gruen:fahne", 240.0, 170.0, typ="wand", farben="spanien")
        fenster.leuchte(241.5, 171.0, "schrift", "warm", b=30, h=8)
    m = fenster.maske("hafen") & (fenster.klasse == S.WASSER) & fenster.rechteck(60, 300, 90, 330)        # Masken je Pixel (numpy bool)
```

`fenster` (Klasse `render.Fenster`): `px(x, y)` Feld → Bildpixel · `P([(x, y), …])` · `pm(x, y)` aus Metern · `feld(bx, by)` zurück · `drin(x, y, rand=5)` ·
`maske(viertel)`, `rechteck(x0, y0, x1, y1)`, `begehbar`, `klasse` (`scene.WASSER` …), `hoehe` (Meter), `viertel` (Index) als Felder in Bildgröße ·
`ding(base, top, name, x, y, **opt)` wie ein Eintrag in `DINGE` · `leuchte(x, y, art, farbe, r, **mehr)` · `x0, y0, w, h` Ausschnitt in Weltpixeln.
In der Viertel-Datei sind `S` (scene), `KB`, `KG`, `KH`, `KF`, `KM` schon eingebunden (Boden, Grün, Häuser, Hafen, Mauern); Flächenfüller brauchen
`ursprung=(fenster.x0, fenster.y0)` bzw. `ox=fenster.x0, oy=fenster.y0`, sonst entstehen Nähte.

### `LICHT`: was nachts leuchtet

```python
LICHT = [(240.0, 179.2), (231.5, 228.4, "schrift", dict(farbe="pink", b=30, h=8, ab="21:00", bis="03:00")),
         (231.0, 229.2, "kette", dict(nach=(236.0, 229.4), farbe="warm")), dict(x=40.5, y=378.0, art="feuer", farbe="gruen", blink=3000)]
```

Von selbst leuchten: Laternen der Regeln, Fenster aller Häuser, Schilder der Lokale und Bars (Bars ab 21 Uhr), Kerzen auf jeder dritten Terrasse, das
Leuchtfeuer der Mole. Dazu kommen die Einträge hier (Stelle = wo das Licht sitzt, also der Lampenkopf, nicht der Fuß). Arten: `laterne` (Lichtpunkt und
Schein am Boden), `fenster`, `schrift` (leuchtendes Rechteck `b` × `h` Pixel mit Schein), `kette` (Birnen bis `nach`), `kerze`, `feuer` (blinkt).
Farben: `warm`, `kalt`, `gelb`, `rot`, `gruen`, `blau`, `pink`, `tuerkis`, `orange`, `lila`, `weiss` oder `(r, g, b)`. `r` = Radius des Scheins in Feldern
(Vorgabe 2,6), `ab`/`bis` = Uhrzeit (ohne: solange es dunkel ist), `blink` = Millisekunden. Wer in `DINGE` eine Laterne setzt, trägt ihr Licht hier ein
(Kopf einer Mastlaterne: 58 Pixel = 1,8 Felder über dem Fuß; `doppel` 62, `wand` 30, `kugel` 44, `modern` 66).
Gebacken wird das Licht mit der Karte (`bake.py all` → `js/ibiza/stadt/licht.gen.js`); im Bild von `view` sieht man es nicht.

### `WEG`: Regeln abschalten

```python
WEG = ["poller", ("laterne", 240.0, 181.0), ("baum", 300, 280, 320, 300), "bewuchs-hof"]
```

Ganz (Name), an einer Stelle (höchstens 1 Feld daneben) oder in einem Rechteck. Parzellen, Boote, Häuser, Mauern, Tore schaltet man in `FRONTEN`, `BOOTE`,
`STIL` mit `weg=True` ab.

## Die Bausteine (vollständige Angaben im Kopf jedes Moduls)

| Modul | Was | Aufruf in `ZEICHNE` | Beispiel |
|---|---|---|---|
| `k_boden` (`KB`) | Beläge, Treppen, Rampen, Kanten, Kleinkram am Boden | `KB.fuelle(base, maske, "platz_rot", seed, hoehe, ox, oy)`, `KB.treppe(base, top, x, y, w, h, auf="oben")`, `KB.streue(base, maske, "moos", 0.5, seed, ox, oy)` | `("boden:kanaldeckel_rund", 244.0, 230.0)`, `("boden:zebra_h", 372.0, 318.0, dict(w=64, h=96))` |
| `k_gruen` (`KG`) | Pflanzen, Stadtmöbel, Terrassen, Stände, Straßenkunst, Fahrzeuge | `KG.ding(base, top, x, y, "palme", seed, R=40)`, `KG.terrasse(base, top, plaetze, "holz", seed)`, `KG.stand(base, top, x, y, "batik", seed)`, `KG.bewuchs(base, top, maske, "garten", seed, ursprung)` | `("gruen:platane", 370.0, 200.0, dict(scheibe="bank"))`, `("gruen:muelleimer", 250.0, 290.0, dict(typ="trenn"))` |
| `k_haeuser` (`KH`) | Häuser, Häuserzeilen, Hanghäuser, Fronten, Leinen, Segel, Markthalle, Fährterminal, Kirche, Rathaus, Hotel | `KH.haus(base, top, polygon, 3, "ocker", seed, front="mode")`, `KH.reihe(base, top, polygon, seed, fronten=[…])`, `KH.front(base, top, x, y, 96, "paella", seed)`, `KH.leine(base, top, x0, y0, x1, y1, "waesche")` | `STIL["haus"][nr] = dict(bau="rathaus")` |
| `k_hafen` (`KF`) | 19 Bootsarten, Stege, 37 Dinge am Kai | `KF.boot(base, top, x, y, 640, "unten", "super-heli", seed, anker="heck")`, `KF.steg(base, top, x, y, 480, "unten", "holz")`, `KF.ding(base, top, x, y, "stromsaeule", kabel=(30, 60))`, `KF.leine(base, top, x0, y0, x1, y1)` | `("hafen:fischkisten", 66.0, 283.0)`, `("hafen:netz", 70.0, 286.0, dict(laenge=96))`, `("hafen:kran", 60.0, 290.0)` |
| `k_mauern` (`KM`) | Stadtmauer, Bollwerk, Wehrgang, Stützmauer, Rampe, Tore, Zugbrücke, Kanonen, Fahnen, Brunnen, Denkmäler, Kathedrale, Burg, Bischofspalast | `KM.mauer(base, top, linie, hoehe, "rechts", seed, scharten=96)`, `KM.tor(base, top, x, y, 150, "taules")`, `KM.kathedrale(base, top, x, y, w, h)` | `("mauern:kugelstapel", 163.0, 196.0, dict(n=3))`, `("mauern:infotafel", 196.0, 100.0, dict(art="pult"))`, `("mauern:sonnenuhr", 235.0, 101.0)` |

Alle Namen: `python tools/stadt/bake.py bausteine`. Varianten heißen in `k_gruen` `name.variante` (`laterne.doppel`, `tisch.korb`, `stand.obst`), in
`k_mauern` und `k_boden` `name_variante` (`tor_nou`, `kanone_eisen`, `treppe_schacht_oben`). Jeder Baustein nimmt `seed` (andere Zahl, andere Variante).

## Eine Parzelle ansprechen, Schritt für Schritt

1. `python tools/stadt/bake.py plaetze marina` → `laden-03 laden keramik Tür 265/228 Haus l`: Das Türfeld ist 265 / 228, das Haus steht links davon.
2. `python tools/stadt/bake.py view 255 220 22 16 2 bild.png plan` → Lage von Tür (rot), Theke (orange), Auslage (violett), Schlange, Treff, Hausnummer.
3. In `v_marina.py`: `FRONTEN = {"laden-03": dict(art="keramik", farbe=(46, 96, 150))}`; dazu `DINGE` an der Wand (Töpfe an Feldecken, Hängeschild in `top`),
   `LICHT` für das Schild. Das Haus dahinter über `STIL["haus"][nummer]`.
4. Wieder `view` ohne `plan`, ansehen, verbessern. Am Ende das ganze Viertel: `bake.py viertel marina bild.png`.

## Prüfen

- Jede Runde: backen, Bild ansehen, Mängel aufschreiben, beheben. Ausschnitte in zoom 2 zeigen, was der Spieler sieht (das Spiel zeigt 1 Feld mit etwa 32 Bildpunkten und mehr).
- Mit `plan` prüfen: Steht etwas Festes auf einem begehbaren Feld (Feld ohne Kreuz und Punkt)? Passen Tische zu `sitz`, Auslagen zu `verkauf`, Schilder zur `tuer`?
- Ränder: einen Ausschnitt über die Viertelgrenze legen. Meldungen auf der Konsole (`! v_<name>: … entfällt`) lesen.
- Fehler in einer Viertel-Datei: Ein `DINGE`-Eintrag mit falschem Namen oder falscher Angabe wird gemeldet und übersprungen; ein Fehler in `ZEICHNE` bricht ab.
- Geschwindigkeit: `ZEICHNE` läuft für jeden Block, der das Viertel berührt. Teures hinter `fenster.drin(…)` stellen.

## Bekannte Grenzen des Gerüsts

- Mauerhöhen sind gekappt, wo unter der Mauer ein Weg läuft (am Portal de ses Taules rund 90 Pixel). Höher geht nur, wenn darunter nichts Begehbares liegt.
- Besondere Bauten (Kathedrale, Kirche, Markthalle, Fährterminal) stehen im Rechteck um ihren schrägen Grundriss; begehbare Felder schneiden sie an.
  Mit `kiste=` passend legen oder mit `bau="weg"` und `ZEICHNE` selbst bauen.
- Das Denkmal an der Vara de Rey (5 × 4 Felder) und der Obelisk sind größer als ihr fester Sockel im Plan (2 × 2): Die Felder darum sperrt `game.FEST_DAZU`.
- Fahrbahn, die ein Viertel über `STIL flaechen` als Pflaster zeichnet, braucht denselben Eintrag in `game.PFLASTER` (Feldzeichen `.` statt `_`).
- Boote liegen gerade im Bild, auch wo der Kai schräg läuft; `dreh` in `BOOTE` richtet sie aus.
- Parzellen, deren Haus neben oder unter dem Türfeld steht, haben keine Ladenfront (die Fassade zeigt nicht zum Betrachter), nur Segel und Zeichen.
