# Annahmen und Abweichungen: Freizeitpark „Imaginelane“ in Rüther GO

Alles hier hat Claude entschieden, nicht Sebi. Jede Zeile ist so gebaut, dass sie sich an einer Stelle ändern lässt.
Stand der Arbeit: `docs/park/STAND.md`.

## Vorgaben von Sebi (28.12.2026)

- „Der Rüther gewinnt einen eigenen Freizeitpark in einem MM gewinnspiel und ist dann wie bei ibiza einen monat im park.“
- „Soll an sich Konzept wie Ibiza sein von Map-Design usw.“ und „Karte soll wie Ibiza sein vom Design her“.
- Beide Dokumente vollständig lesen, `imaginelane-karte.json` als Geometrie, alle 13 Stufen ohne Rückfragen, `STAND.md` führen.
- Der Park belegt den Februar 2027. Die Ostsee-Kur zieht dafür in den Mai („Mai.“).
- Im Debug-Menü heißt der Einstieg zum Testen nur „Project Stealth“, „keine weiteren Spoiler“: kein Parkname, kein Hinweis auf den Inhalt, nirgends im Spiel etwas vor dem 1.2.2027.
- Der Park läuft im Februar normal, mit vollen Gästen und vollem Betrieb (Sebi wählte das am 28.12.2026 aus drei Möglichkeiten; im Entwurf ist der Februar der Wartungsmonat).
- „Bei Fragen immer fragen“: Offene Gestaltungsfragen gehen an Sebi, eine je Nachricht.
- „Christian wird wirklich parkleiter, also muss alles managen (da soll insgesamt zwischen simulation und casual gewechselnt werden können)“.
- Gewählt aus zwölf Vorschlägen zum Inhalt (28.12.2026): 2 Preise in Christians Hand, 4 Störfälle kommen von selbst, 5 Mitfahr-Pass mit Onride-Foto, 6 elf Nächte in elf versteckten Unterkünften, 7 Moshe verkauft VIP-Pakete, 8 Stefan und die Rubberts mit Jahreskarte, 9 Krämers als VIP-Gäste, 10 nachts gehört der Park der Familie, 11 Auftakt am 1.2. (M&M-Packung, Ziehung, Flughafen-Lounge), 12 Abschluss am 28.2. (Bilanz, Schlüsselübergabe). **Nicht gewählt und nicht wieder vorschlagen:** 1 Morgenrunde, 3 jeder bekommt ein Ressort.
- Ordner und Commit-Texte im Repo dürfen den Park nennen („Vollkommen egal guckt niemand rein“); geheim bleibt nur, was man im Spiel sieht.
- Karneval 2027 entfällt (Sebi wählte am 28.12.2026 „3“ aus: parallel lassen / in den Park holen / streichen). Der Februar gehört allein dem Park.
- Name: Der Park heißt beim Gewinn „Imaginelane“; nach der Übernahme tauft Christian ihn um (Sebi wählte am 28.12.2026 „3“ aus: Imaginelane / Rüther-Name / erst Imaginelane, dann umbenannt). Der neue Name ist „Rütherland“ (von Sebi gewählt).
- Jeder Spieler leitet seinen eigenen Park (Sebi wählte am 28.12.2026 „1“ aus: jeder seinen eigenen / ein gemeinsamer). Verglichen wird über die Rangliste (Umsatz, Bilanz).
- Härte der Simulation: weich (Sebi wählte am 28.12.2026 „1“ aus weich / mittel / hart): Schlechtes Management kostet Zahlen und bringt Sprüche der Familie, der Park läuft aber immer weiter.
- Einlass (Sebi entschied am 29.12.2026): Der Einlass wird erhöht, damit mittags wirklich 10.000 Gäste im Park sind. Der Auftrag nennt 1.800 je Stunde und 10.000 um 12 Uhr, beides zusammen ging nicht (höchstens 5.906).
- Verbrauch: Der Park darf das Wochenlimit ganz ausschöpfen; lieber viele Läufe gleichzeitig als ein Rechner, der tagelang läuft.

## Abweichungen vom Auftrag

| Nr. | Auftrag | Hier | Grund |
|---|---|---|---|
| A1 | Three.js, WebGL2, Vite, `config.ts` | gebackene Pixel-Welt im Rahmen der Ibiza-Welt, reines JavaScript ohne Build | Sebis Vorgabe „wie Ibiza“; das Spiel hat keinen Build |
| A2 | 731 Kulissenbauten mit Maßen in der JSON | die JSON enthält die Kulissenbauten nur als zusammenhängende Baumassen (66 Körper im Raster); die einzelnen Häuser und Dächer entstehen beim Backen nach der Draufsicht | so steht es in der Datei |
| A3 | 10.000 animierte Gäste | Gästestrom als Rechnung auf dem Wegenetz, sichtbar sind die Figuren in der Nähe der Gruppe | 10.000 Figuren zeichnet die Ansicht auf einem Handy nicht |
| A4 | GLB-Export | entfällt | es gibt kein 3D-Modell |
| A5 | Ansichten Drohne, Übersicht, Röntgenblick, Planmodus, Investorenflug | Plan mit Ebenen, Gang-Ebene über der Karte, Kamerafahrt (Tabelle in `STAND.md`) | Entsprechung in einer Welt von oben |
| A6 | Hersteller als Bauart genannt | im Spiel steht kein Hersteller | Regel des Spiels: keine Marken |
| A7 | Februar geschlossen: Wartungsmonat | der Park läuft im Februar | siehe Prämisse P1 |
| A8 | drei Einlassachsen mit zusammen 1.800 Personen je Stunde | drei Einlassachsen mit doppelt so vielen Spuren, zusammen 3.600 je Stunde (`js/park/sim/einlass.js`) | Sebis Entscheidung vom 29.12.2026: 10.000 Gäste um 12 Uhr |

## Annahmen zur Welt

| Nr. | Annahme | Ändern in |
|---|---|---|
| P1 | **Prämisse** (dass der Park läuft, hat Sebi bestätigt; die Begründung ist von Claude). Gewonnen wird der Park über die M&Ms (Insider des Spiels), und zwar für den Februar: den Monat, in dem er laut Betriebsplan zur Wartung geschlossen ist. Christian sagt die Wartung ab („Wartung ist Umsatzverlust“), der Park öffnet mit Sommerzeiten 9 bis 20 Uhr | Texte des Park-Pakets `ankunft` |
| P2 | Die vier Welten und alle Orte behalten nach der Umbenennung in „Rütherland“ ihre Namen aus dem Auftrag | Namen in `tools/park/daten.json` |
| P3 | Die Rüthers sind Eigentümer: Eigentümersuite im Hafenhotel, Büro neben der Sicherheitszentrale, Generalschlüssel für die Gänge, Leitstand | Paket `eigentuemer` |
| P4 | Die Spielkarte ist das Raster der JSON: 1,28 m je Feld, 560 × 560 Felder für die ganze Karte samt Parkplatz, Vorplatz und Ringstraße; Türen, Orte, Gänge und Bahnen wie dort | `tools/park/data/imaginelane-karte.json` |
| P5 | Zeit wie auf Ibiza: Urlaubszeit, eine Minute = 5 Sekunden, nichts verlangt Spielen nach 21 Uhr echter Zeit | Rahmen |
| P6 | Fahrphysik: Energiebilanz entlang der Verlaufspunkte mit ihren Höhen; g-Kräfte gerechnet und beim Mitfahren angezeigt; gefahren wird in der Ansicht von oben | Paket `bahnen` |
| P7 | Sicherheit zeigt nur, was Kapitel 11 nennt; keine Waffen, keine Abwehr gegen Menschen | Paket `sicherheit` |
| P8 | Mit Karneval entfällt auch, was an ihm hing: Aschermittwoch und Christians Dosenbier-Fasten bis Ostern. Der Code bleibt über die Git-Historie erreichbar | `js/jahr/index.js` |
| P9 | Ostsee-Kur in Zingst: 11. bis 28.5.2027, Missionen am 11., 15., 19., 23. und 28.5., Fischbuden gehen in diesem Fenster vor | Zingst-Monat in `js/jahr/` |
| P10 | Auftrag, Detailbuch und Draufsicht liegen außerhalb des Repos (`D:/GPTDev/ruetherpokemon/park-quelle/`); im Repo stehen die Karten-JSON (`tools/park/data/`), die ausgelesenen Tabellen und daraus Gebautes | – |
| P11 | Was die Welt an Figuren mit echten Gesichtern zeigt, sind wie überall nur die fünf Rüthers, Moshe und Maita; Personal, Gäste, Kapitän Sturmwind und alle anderen sind gezeichnet | Regel des Spiels |
| P12 | Was der Auftrag mit **[V]** als Vorschlag kennzeichnet, wird so gebaut und hier nicht noch einmal aufgeführt | Detailbuch |
| P13 | `pk-einlass`: Am Spitzentag (Samstag, Sonntag) gibt es 11.000 Tageskarten, 40 Prozent mehr Leute wollten eine; 91,5 Prozent kommen bis 12 Uhr. Ein Event bleibt bei 6.500 Besuchern am Tag (Detailbuch), 10.000 um 12 Uhr gehen damit nicht: Soll ein Event voll sein, bekommt der Tag die Vorgabe `spitze`. Dauert ein Einlassstopp, zählt seine Dauer in `leitung` zur Wartezeit, nach 90 Minuten geht, wer noch steht | `js/park/sim/einlass.js` |
| P14 | `pk-einlass`: Morgens helfen 12 Leute am Stahltor, deren Station noch zu ist; um 11:50 Uhr gehen die letzten zurück, um 11:55 Uhr stehen sie an ihrem Platz | `js/park/sim/betrieb/index.js` `TORHILFE` |
| P15 | `pk-einlass`: Am Spitzentag senken Wetter und Ruf die Besucherzahl nicht, sie zehren höchstens den Überhang auf: Die Karten sind im Vorverkauf weg. Nur ein höherer Preis senkt sie | `js/park/sim/leitung/index.js` `faktor` |
| P16 | `pk-einlass`: Laufen `gaeste` und `leitung` zusammen, gilt am Stahltor der Stand von `gaeste`, und nur `gaeste` meldet Einlassstopp und Freigabe | `js/park/sim/leitung/index.js` `torJetzt` |
| P17 | `pk-einlass`: Bei einer Räumung lässt das Personal niemanden in einen Abschnitt mit 3,9 Personen je m² (Rot beginnt bei 4) | `js/park/sim/gaeste/kern.js` `P.raeumDichte` |
| P18 | `pk-karte`: Fest gezeichnetes ist fest, auch wo die JSON Boden hat: Sebi will nicht über Autos laufen. 12.799 Felder werden auf der Spielkarte `T` (gezählt je Grund in `test/park/karte.test.mjs`). Die Lücke zwischen zwei Autos zählt nicht als Gasse; Sitzplätze an Tischen, Flaches und Kleines auf Feldecken bleiben begehbar | `fest()` in den Zeichnern, `tools/park/festes.py` |
| P19 | `pk-karte`: Stellplätze liegen im Bild im Zwei-Felder-Raster, die 3.500 Stellen `parkplatz` der JSON bleiben, wo sie sind (höchstens ein Feld daneben ist Boden) | `v_rand_parken._rasten` |
| P20 | `pk-karte`: Die Gassen der Notausgänge 3 und 4 führen zwischen zwei Häusern des Hafenhotels hindurch, die von Nr. 3 auf einem Steg über den Kanal der Hafenrundfahrt. Die Regel „nie durch einen benannten Ort“ gilt für die anderen acht weiter | `spiel.DURCH` |
| P21 | `pk-karte`: Fünf der 15 Verkaufsstände stehen bis zu drei Felder neben ihrer Lage in den Tabellen, damit Türen, Bogen und 3,5 m Gasse frei bleiben | `karte.STAND_WEG` |
| P22 | `pk-karte`: 47 Türen, die in keiner gut sichtbaren Südfassade sitzen, bekommen einen Vorbau mit Bildzeichen; Namen stehen nicht darauf (das Türschild des Spiels nennt sie) | `k_eingang.TUEREN` |
| P23 | `pk-karte`: Die gröberen Bildstufen runden Farben (Schritt 10, 8, 5, 4) statt einer Palette je Stück: 107,9 statt 88,6 MB, dafür keine Farbsprünge | `bake.RUNDEN` |
| P24 | `pk-karte`: Ein Kletterturm ist so fest, wie er im Bild hoch ist; der rechte Turm steht dafür ein Feld weiter östlich. Zwischen den äußeren Torpfeilern und den Häusern am Einlass sperren Querstangen, damit niemand am Drehkreuz vorbeigeht | `v_maschinen_orte.py`, `v_rand_vorplatz.SPERRE` |
| P25 | `pk-karte`: Schlange und Treffpunkt liegen dort, wohin der Läufer der Tür zeigt, nach Norden nur ohne anderen Weg | `karte.hinaus` |
| P26 | `pk-sim-bund`: Zusammenspiel der sechs Rechenkerne: Tore zwischen den Welten ab 7:00 Uhr offen, weil die Cafés dann öffnen (das Tor zum Eingang ab 8:30 Uhr); solange der Park offen ist, steht je Bereitschaftsraum ein Trupp in Zivil draußen (Abnahmepunkt 17); an eine stehende Bahn fahren vier bis zwölf vom Evakuierungsteam, so viele das Zeitziel braucht; ein kurzer Schub vor dem zweiten Launch von Volldampf bringt den Zug auf die 45 km/h des Auftrags; bei Gewitter fassen die fünf Hallen ein Drittel ihrer Fläche; Ware je Betrieb nach dem gemessenen Zulauf; Gäste und Umsatz am Tag zählt `gaeste`, die Öffnungszeiten setzt `leitung`, alle anderen richten sich danach; wo nach 22 Uhr noch offen ist, bleibt die Spätschicht bis zum Schluss; eine Küche kocht nach dem Schluss höchstens 45 Minuten nach, was noch bestellt war; Die Kohlen-Lore hat von 12 bis 14 Uhr offen wie die mobilen Stände; bei Gewitter fällt die Abendshow aus | `docs/park/sim-bund.md`, S33 bis S35, G16 |
| P27 | `bau`: Die 18 Toiletten führen in einen Raum; der Ausgang geht dorthin, wo man hineinkam, auch nach dem Neuladen. Im Leuchtkasten hängt das Zeichen der Welt | `js/park/index.js` `netz`, `js/park/basis.js` |
| P28 | `bau`: Steht über einer Treppe der Gänge ein Gebäude mit Innenraum (19 von 27), führt die Kulissentür draußen hinunter und die Treppe hinauf in diesen Raum | `tools/park/anschluss.py` |
| P29 | `bau`: Die Wegsuche meidet Gänge, Toiletten und Unterkünfte und rechnet jede Tür als 30 Felder, damit niemand über das Treppenhaus geht, wenn der Aufzug nebenan ist. Notausgänge und der Aufzug des Eigentümers gehen auf, stehen aber nicht in der Wegsuche | `js/ibiza/figuren.js` `TUERZEIT`, Merkmal `ohneWeg` |
| P30 | `bau`: Die Lounge ist eine Einbahnstraße. Der Auftrag nennt nur den Transfer zum Park, keinen Rückweg | `park-lounge` |
| P31 | `bau`: In jedem Personalbereich steht Tag- und Nachtdienst, Ablösung um 18 Uhr am selben Platz. Das sind Posten zusätzlich zur Schicht des Moduls `betrieb`; ohne Generalschlüssel (den hat Christian ab dem ersten Tag) wird man hinausgebracht, eine Strafe gibt es nicht | `js/park/personal.js` |
| P32 | `bau`: Regal und Steinwand der Pyramide zeigen ab drei Feldern Abstand eine Fuge mit Licht. Ohne sie fände sie niemand | `js/park/basis.js` `fuge` |
| P33 | `bau`: Alle anderen getarnten Türen der Unterkünfte zeigen ihr Versteck aus dem Auftrag als eigenes Bild, zur Laufzeit gemalt statt gebacken. Die Luke der Eishöhle, die Bautüren der Reserveräume und die grünen Fluchttüren sind erfunden | `tools/park/verstecke.py`, `anschluss.BILD` |
| P34 | `bau`: Fünf Zugänge sind um bis zu 9 m verlegt (Dschungelversteck 388/117, Wasserfall 260/127, Wurzelhöhle 299/148, Wasserfallgrotte 271/150, Reserveraum 1 208/154), weil Baumkrone, Steg oder Rohre die Tür verdeckten oder kein Fels daneben stand | `LAGE` in `innen_unterkunft.py` |
| P35 | `bau`: Personal in Küche, Eiskiosk, Leuchtturm und Schmugglergrotte spricht ab 20 Uhr (Parkschluss) die Sätze der Nacht, in Hotels und Kapitänskajüte ab 23 Uhr | `js/park/personal.js` `offen` |
| P40 | `pk-bau-sim`: Das Wetter kommt immer aus der Welt, die Zentrale plant kein eigenes Gewitter. Schlaf und erster Besuch werden in Fünf-Minuten-Schritten nachgerechnet, die letzte Stunde Minute für Minute, verteilt auf mehrere Bilder. Jeder Spieler zählt seine Parktage ab seinem ersten Besuch. Lokale mit Tischen haben keine Schlange, dort zählen freie Plätze | `docs/park/welt.md`, „Brücke zur Simulation“ |
| P41 | `pk-bau-sim`: Verschleiß zählt nur `bahnen`, `netze` liest ihn. Die Monatsbilanz kommt einmal, nach 28 gerechneten Tagen; der Kalender der Welt bleibt davon unberührt. Schließt der Park spät, fahren zwei aus der Reinigung den Nachschub zu Ende. An Spitzentagen holen die Küchen ein Fünftel mehr Ware. Die Kohlen-Lore bekommt eine zweite Fuhre, wenn sie länger offen ist als nach Plan. Kommt die Entwarnung vor 15 Uhr, stehen die Tagesgäste im Lauf einer Stunde wieder am Stahltor, ihr Ticket gilt weiter; wem dann keine Stunde mehr bliebe, der fährt heim | `docs/park/sim-bund.md`, `docs/park/sim-betrieb.md` 19 bis 19b, `docs/park/sim-gaeste.md` G15 |
| P42 | `pk-bau-sim`: Blitzt es in der Welt, gilt ihre Ortung statt der Vorhersage der Zentrale: frei erst 30 Minuten nach dem letzten Blitz, und eine begonnene Freigabe geht zurück, wenn es wieder blitzt. Räumt die Zentrale den ganzen Park, sagt sie es allein an, die 14 Sätze der Bahnen stehen nur im Protokoll. In einer Parkminute kommen höchstens neun Durchsagen, die wichtigste zuerst. „Offen“ heißt am Stahltor, dass Gäste eingelassen werden. Die Wartezeit einer Bahn ist die der Gästezählung | `docs/park/welt.md`, „Brücke zur Simulation“; `docs/park/sim-sicherheit.md`, „Gewitter“ |
| P50 | `pk-bau-bild`: Februar-Wetter je Woche statt je Tag gewürfelt: ein Gewittertag, drei schöne Tage, je mindestens ein Regen- und ein Schneetag. Die Leitung würfelt ohne Welt 45/25/25/5, die Zentrale plant vier Gewittertage im Monat; das passt nur zu 14 % Gewitter | `js/park/wetter.js` |
| P51 | `pk-bau-bild`: Schneefall und Frostnebel zählen als `schoen`: Der Park bleibt offen, die Leute bleiben draußen | `js/park/wetter.js` |
| P52 | `pk-bau-bild`: Alles, was der Blitz trifft, hat einen Blitzableiter: Funken, Rauch und Donner, kein Brandfleck, kein Schaden. Der Park ist 717 m groß, darum verästelt sich jeder Einschlag: Wer irgendwo steht, sieht im Mittel drei bis acht Bolzen je Gewitter, nie zwei an derselben Stelle. Reihenfolge: Schornsteine und Stützen, Dächer, Wasser und Kronen, Laternen, auf leeren Plätzen das Pflaster | `js/park/gewitter.js` |
| P53 | `pk-bau-bild`: Laternen gehen um 18 Uhr an und um 20:00 Uhr, bei Parkschluss, auf niedrige Stufe, Fenster zwischen 21:00 und 23:40 Uhr nach und nach aus; Zeiten in `ZEITEN` | `js/park/bild/licht.js` |
| P54 | `pk-bau-bild`: Neben der Karte liegen im Norden und Westen Wald, sonst Felder und Hecken; 64 Felder nach Osten und Westen, 384 nach Norden und Süden, damit auch die ganz herausgezogene Karte auf dem Handy keine Kante zeigt | `tools/park/wetterkarte.py` |
| P55 | `pk-bau-bild`: Gut die Hälfte der Hausschornsteine raucht; am Kesselplatz geht alle fünf Parkminuten der große Dampfstoß hoch, von 9 bis 20 Uhr jedes Mal mit Pfeife | `js/park/bild/leben.js` |
| P56 | `pk-bau-bild`: Feuerschalen und Fackeln brennen von 18:00 bis 20:30 Uhr, danach liegen sie kalt. Der Auftrag nennt nur den Beginn; eine halbe Stunde nach Parkschluss ist niemand mehr da, der aufpasst. Öfen, Goldglanz und Grubenlampen sind keine offenen Feuer und bleiben an | `js/park/bild/licht.js` `ZEITEN.feuerAus` |
| P57 | `pk-bau-bild`: Wege, Plätze, Stege und Fahrbahnen sind bei Schnee geräumt: am Rand ein Wall, der in Matsch ausläuft, in der Fläche ein Schleier. Auf Dächern, Beeten, Kronen, Möbeln und benannten Bauten liegt er. Kahl bleiben die Schaltzentrale (geheizt), Solarfelder und der Turm des Leuchtturms | `tools/park/wetterkarte.py` `schnee()`, `_eigene()` |
| P58 | `pk-bau-bild`: Nach Parkschluss liegt das Wasser schwarz und still, ab 7 Uhr wird es wieder blau. Die beiden Wasserfälle bleiben hell | `js/park/bild/licht.js` `ZEITEN.ruhe` |
| P59 | `pk-bau-bild`: Das Pflaster wird in einer Viertelstunde nass und trocknet in gut einer Stunde. Wo Schnee fällt, ist der Himmel zu: kein Mond, keine Sterne, kein Polarlicht | `js/park/wetter.js` `naesseAm`, `js/park/bild/licht.js` `hell` |
| P60 | `pk-bau-bild`: Auf den beiden Dachkarten liegt ringsum die Stadt aus der Außenkarte, unscharf und dunkler, weil sie tiefer liegt | `tools/park/wetterkarte.py` `daecher()` |
| N1 | `nacht`: Mitfahren nachts heißt Prüffahrt: Swantje fährt jede Nacht fünf Bahnen nacheinander ab, sonst sitzen Wasserkanister im Zug. Zeiten 20:15, 21:45, 23:15, 00:45, 02:15 | `js/park/nacht/fahrten.js` |
| N2 | `nacht`: Das Kartrennen läuft in den Servicegängen (599 Felder über acht Kreuzungen) gegen Kalle aus der Nachtlogistik; Karts fahren Gäste nur von 21:00 bis 04:30 Uhr | `js/park/nacht/rennen.js` |
| N3 | `nacht`: Die Übung um 2 Uhr läuft ohne Lautsprecher, wegen der Hotels. Vier Kollegen spielen Gäste, die nicht gehen wollen; Sammelplatz ist Süd | `js/park/nacht/uebung.js` |
| N4 | `nacht`: Kein echtes Polarlicht über Ostwestfalen: Die Polarlichterhalle prüft um 23:30 Uhr ihre Projektoren bei offenem Dach | `js/park/nacht/nurnachts.js` |
| N5 | `nacht`: Fledermäuse halten im Februar Winterschlaf, darum hängen sie und werden gezählt, statt zu fliegen | `js/park/nacht/nurnachts.js` |
| J1 | `eigentuemer-jahreszeit`: `fruehling`, `sommer` (Nachtpark), `halloween`, `winter`; fehlt der Merker, ist Februar. Umgestellt wird am Jahresrad im Büro oder am Leitstand | `js/park/jahreszeit/jahr.js` |
| J2 | Nachtpark 10 bis 23 statt 18 bis 24 Uhr, Wintertraum 11 bis 22 statt 14 bis 22 Uhr: mehr lässt der Rechenkern nicht zu; das Rad sagt es | `js/park/jahreszeit/jahr.js` |
| J3 | Am Verteilerplatz wird je Jahreszeit mitgemacht (Beet, Lampions, Kürbisse, Baum), ein Stück am Tag, acht Plätze, es bleibt stehen | `js/park/jahreszeit/index.js` |
| Q1 | `eigentuemer-phase2`: `an` = Baustelle auf der Westwiese, fehlt er (oder `aus`), ist dort Feld mit Bauschild. Umgelegt mit dem Spatenstich, am Modell im Büro oder am Leitstand; Rückbau geht jederzeit | `js/park/phase2/index.js` |
| Q2 | Flächenbedarf von Phase 2 nach Vorbildern im Park: Hypercoaster = Umriss vom Sturz der Maschine mal (75/45)², Felsenbahn wie die Familienachterbahn, Höhlenfahrt wie die Schmugglergrotte, Hotel wie das Polarhotel, drei Restaurants wie Kesselhaus, Dschungelcamp, Forschungsstation. Frei angenommen: Launch Tower 30 × 30 m, 15 Prozent Wege. Ergebnis 35.484 m², es fehlen 11.174 m² | `js/park/phase2/flaeche.js` |
| Q3 | Es passt nur, wenn Höhlenfahrt, Hotel und Restaurants in den Berg kommen und die Bahn auf 60 m sinkt; dann steht 60 auf dem Schild | `js/park/phase2/flaeche.js` |
| Q4 | Bauer Brinkmeier (Nachbar, erfunden) gibt je Tag höchstens einen Quadratmeter dazu; die Zahl auf dem Schild zählt mit | `js/park/phase2/index.js` |
| N6 | `nacht`: Die Nacht beginnt mit dem Schluss des Parks. Hat er länger auf, fallen Prüffahrten vor dem Schluss an dem Abend aus und rücken nicht nach; das Kartrennen unter dem Park beginnt trotzdem um 21 Uhr | `js/park/nacht/nacht.js` |
| N7 | `nacht`: Die Übung lässt sich bis 02:20 beginnen und endet um 03:10. Wer nicht fertig wird, bekommt 100 Sats für jeden, der draußen ist; bis 25 Minuten gibt es 900, sonst 400 | `js/park/nacht/uebung.js` |
| N8 | `nacht`: Zwei Drohnen, wie Auftrag und Rechenkern sagen, je Runde eine; geflogen wird um 03:30 (Betriebsplan), nicht um 2 | `js/park/nacht/uebung.js` |
| J4 | `jahreszeit`: Eine Schulklasse sind sechs Kinder und ein Lehrer auf festen Feldern dicht beieinander | `js/park/jahreszeit/klassen.js` |
| J5 | `jahreszeit`: „Man hört“ nennt das Jahresrad, solange Februar ist und noch nie bei einer Jahreszeit mitgemacht wurde | `js/park/jahreszeit/index.js` |
| Q5 | `phase2`: Wird die Bahn auf 60 m gekürzt, nennen alle Tafeln und Leute die 60; auf der Tafel der Bahn steht, dass die Zahl überklebt ist | `js/park/phase2/index.js` |

## Offene Punkte, die im Auftrag fehlen

- Namen: Familienachterbahn („Name noch offen“), „Volldampf“ ist Arbeitstitel. Beide bleiben so stehen.
- Zwei Höhlenkapseln sind nicht festgelegt: leere Reserveräume.
- Die zehn Notgassen fehlen in der Karte des Auftrags: alle zehn sind gebaut, Verlauf in `docs/park/karte.md`, „Notgassen“.
- Türlagen der Bauten stehen nicht in den Tabellen: Die Tür liegt an der Seite zum nächsten Weg.
