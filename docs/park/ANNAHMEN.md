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
| `leitstand` 1 | Der Leitstand ist ein Gegenstand (`leitstand-tafel`), den Herr Klemm oder das Pult im Büro ausgibt; danach öffnet ihn auch ein Knopf im Kopf | `js/park/leitstand/index.js` |
| `leitstand` 2 | Alle Knöpfe gehen auch in Casual; nur Entscheidungen legt dort der Betriebsleiter selbst ab | `js/park/leitstand/seiten.js` |
| `leitstand` 3 | Werte von `eigentuemer-jahreszeit`: fehlt = Wintertraum, `fruehling`, `sommer` (Nachtpark), `halloween`; `eigentuemer-phase2`: `an`. Ein Schalter erscheint nur, wenn ein Paket ihn zeigt | `js/park/leitstand/seiten.js` |
| `leitstand` 4 | Vorrang 1 lässt sich im Leitstand nicht abschalten, obwohl der Rechenkern den Befehl annähme; Vorrang 2 (Medizin) nur nach Rückfrage | `js/park/leitstand/seiten.js` `verbraucher` |
| `leitstand` 5 | Das Lager ist gelb, wenn etwas unter dem Meldebestand liegt und noch nicht bestellt ist; bestellt ist grün, steht aber dabei. „Zufriedenheit“ ist die des Tages aus der Leitung, nicht die der Gästezählung | `js/park/leitstand/seiten.js` `stand` |
| `eigentuemer` 1 | Der Stellvertreter heißt Herr Klemm, ist Betriebsleiter und erfunden | `js/park/eigentuemer/klemm.js` |
| `eigentuemer` 2 | Er läuft nur in der Simulation von sich aus mit; in Casual auf Wunsch. Nie mit in Toiletten, Umkleiden, Verstecke, Hotelzimmer, Bad und Schlafraum der Suite | `js/park/eigentuemer/klemm.js` |
| `eigentuemer` 3 | „Teuer“ heißt ab dem 1,25-fachen, „billig“ bis zum 0,75-fachen des Listenpreises | `js/park/eigentuemer/folgen.js` |
| `eigentuemer` 4 | Die Umbenennung ist eine Unterschrift unter die Urkunde im Büro, freiwillig und jederzeit; zurück geht es nicht | `js/park/eigentuemer/index.js` |
| `eigentuemer` 5 | Der Tagesbericht verfällt mit der Öffnung am nächsten Morgen; in Casual läuft Herr Klemm ihm nicht hinterher | `js/park/eigentuemer/klemm.js` |
| `eigentuemer` 6 | Eine Durchsage hört man überall, auch unter der Erde und in der Suite | `js/park/eigentuemer/klemm.js` `nachricht` |
| E1 | `einzug`: Die Ziehung findet in der Lounge statt, am Modell. Los Nummer 274, Losfee Gitti Glück | `js/park/einzug/auftakt.js` |
| E2 | `einzug`: Die alte Direktion heißt Eberhard von Rost, dazu Frau Kessel und Herr Kolben. Sie verlost den Park, weil im Februar sonst Wartung ist | `auftakt.js` |
| E3 | `einzug`: Die Wartung im Februar entfällt ganz oder läuft nachts. Beides ist nur ein Merker, die Simulation rechnet gleich | `einzug-wartung` |
| E4 | `einzug`: Beim Festakt stehen vier Namen zur Wahl, heraus kommt immer Rütherland | `auftakt.js` |
| E5 | `einzug`: Das Schild hängt unter dem Träger des Stahltors, vorher „Imaginelane“, danach „Rütherland“ | `js/park/einzug/tor.js` |
| E6 | `einzug`: Vorgabe ohne Wahl ist Casual. Die erste Entscheidung ist der Eintritt für Erwachsene, Kinder und Familien zugleich | `js/park/einzug/stunde.js` |
| E7 | `einzug`: Die erste Bahn hängt an der gebuchten Welt: Volldampf, Sturmbucht, Familienachterbahn, Flug über die Arktis | `js/park/einzug/schritt.js` `WELTEN` |
| E8 | `einzug`: Das Finale beginnt am 28.2.2027 nach dem Kalender des Handys, zu jeder Parkstunde. Ab dem 26.2. steht es unter „Heute“ und lässt sich über Mappe oder Leitstand früher bestellen. Danach ist der Park zu, eine Nachfrist gibt es nicht. Von Rost gibt den Schlüssel zurück, der Park läuft weiter | `js/park/einzug/finale.js` |
| E9 | `lounge`: Zurück zum Flughafen fährt Uwe, Detlefs Bruder, vom Haupteingang. Ersetzt P30 | `js/park/lounge/index.js` |
| E10 | `lounge`: Übergepäck kostet 12 Euro, eine Schicht am Schalter bringt 600 Sats, beide Fahrten dauern 35 Minuten | `js/park/lounge/index.js` |
| E11 | `lounge`: Eine gebuchte Reisegruppe setzt für den nächsten Tag die Saison der Leitung (Chor: Event, Schulklassen: Hauptsaison, Schaffner: Nebensaison), einmal am Tag | `js/park/lounge/index.js` `GRUPPEN` |
| E12 | `lounge`: Der Lounge-Zettel ist eine eigene Rechnung, bezahlt bei Detlef oder Uwe, nie Zwang | `lounge-rechnung` |
| E13 | `einzug`: Ein Stand, der vor diesem Paket schon im Park war, fängt mit dem Auftakt an und landet in der Lounge | `js/park/einzug/auftakt.js` `nachholen` |
| E14 | `einzug`: Bis zum 28. gerechneten Tag zählen für die Bilanz nur abgeschlossene Tage, mit den Schwellen und dem Stellvertreter-Deckel der Leitung; am ersten Tag der laufende | `js/park/einzug/finale.js` `bilanz` |
| E15 | `einzug`: Alle fünf Rüthers sind bei jedem Schritt dabei, Moshe ab dem Stahltor. Kleidung im Februar: lange Hosen, lange Ärmel | `js/park/einzug/familie.js` |
| E16 | `einzug`: Bordkarten gibt es für die fünf Rüthers und jeden, der sonst noch in der Gruppe ist | `js/park/lounge/index.js` `KARTEN_ZAHL` |
| E17 | `lounge`: Die gebuchte Reisegruppe wartet vor den Drehkreuzen, nicht am Stahltor: Dort stehen Übergabe und Finale | `js/park/lounge/index.js` |
| parkapp-1 | Ein Tipp auf ein Gebäude der Außenkarte zeigt zuerst die Infokarte, „Hineingehen“ führt hinein. Ein Tipp genau auf die Tür geht wie bisher ohne Umweg hinein | `js/park/parkapp/haus.js` |
| parkapp-2 | Alles aus der App (Vorbestellung, Premium, VIP, Essen am reservierten Tisch) steht in Euro auf einer Rechnung. Bezahlt wird in einem Stück, von Hand oder in der Nacht, mit dem Preisniveau 0,025 (30 € sind rund 1.100 Sats). Reichen die Sats nicht, bleibt sie ohne weitere Folge stehen | `daten.js` `PREISNIVEAU`, `essen.js` `zahle` |
| parkapp-3 | Höchstens drei Zeitfenster zugleich, mit Premium fünf. Premium: Fenster in fünf bis fünfzehn Minuten, kein Tisch ist voll, Lounge. VIP: sofort hinein, Tour durch Gänge und Zentrale. Beides gilt bis zum Tageswechsel | `fenster.js`, `vip.js` |
| parkapp-4 | Steht eine Bahn, rückt das Fenster mit; nach 20 Minuten gibt die App eins für die Bahn mit der kürzesten Schlange, zuerst in derselben Welt | `fenster.js` `vergib` |
| parkapp-5 | Vorbestelltes bleibt 45 Minuten warm, macht danach halb so satt und ist nach zwei Stunden weg. Der reservierte Tisch wird 30 Minuten gehalten | `essen.js` |
| parkapp-6 | Allergene und die vegetarischen Gerichte für Hafenkneipe, Kapitänskajüte und Markthalle sind gesetzt (das Detailbuch verlangt sie, nennt aber keine). Hat ein Lokal eine eigene Karte mit Europreisen, gilt deren Karte | `daten.js` `ESSEN`, `VEG`, `speisen` |
| parkapp-7 | Dresscode im Tempelsaal: Wer nichts Schickes trägt, bekommt eine Leihjacke. Abgewiesen wird niemand | `essen.js` |
| parkapp-8 | Schatzsuche: sieben Siegel in fester Reihenfolge, zwei Tipps je Rätsel, Belohnung 2.000 Sats und die Mütze des Kapitäns, einmal je Spielstand | `schatz.js` |
| parkapp-9 | Die App kennt vom ersten Tag an alle 122 Orte des Plans; getarnte Kulissentüren stehen weiterhin nicht darin | `index.js` `alleOrte` |
| parkapp-10 | Sind Premium oder VIP für heute vergeben (Kontingent des Rechenkerns `leitung`) oder ist der Park zu, verkauft die App die Karte für morgen; sie gilt vom Tageswechsel an. Höchstens eine Karte im Voraus | `app.js` `kontingent`, `kaufe` |
| parkapp-11 | Rückt ein Zeitfenster über eine Viertelstunde vor Parkschluss hinaus, geht es zurück und kostet nichts. Zwei Fenster liegen nie auf derselben Zeit, das spätere rückt zehn Minuten weiter | `fenster.js` `naechster` |
| parkapp-12 | Gebaute Blöcke ohne eigenen Namen (Häuserzeilen, Dickicht, Eis) zeigen eine Karte ihrer Welt mit den zwei nächsten benannten Häusern | `haus.js` `KULISSE` |
| parkapp-13 | Die Schatzkiste steht bei Enno auf dem Steg am Leuchtturm (9 bis 21 Uhr), das Siegel des Eises in der vereisten Hälfte der Klimaschleuse, weil die Eisspalte auf der Dschungelseite der Mauer liegt | `schatz.js` `KISTE`, `PUNKTE` |
| parkapp-14 | In der Polarwelt holt man Vorbestelltes an der Kasse im Gastraum ab, die Abholfenster dort liegen in Küche und Spülküche | `daten.js` `LOKALE` |
| dschungel 1 | `dschungel`: Im Bild fällt alle vier Parkminuten (20 Sekunden) ein Boot, der Plan der Bahn sagt eins je Minute: Dazwischen sollen Gischt, Regenbogen und Stille zu sehen sein | `js/park/bild/dschungel.js`, `STURZ` |
| dschungel 2 | `dschungel`: Vor dem Forscherlager steht die „Expedition Morgenthau“ (vier Leute); sie gibt dem Tempelpfad mit dem Forscherbuch einen roten Faden aus fünf Zeichen. Einmalig 1500 Sats, danach einmal am Tag ohne Lohn | `js/park/dschungel/leute.js`, `pfad.js` |
| dschungel 3 | `dschungel`: Zwölf der dreizehn Tiere sind Figurentechnik, der Spatz ist echt; niemand wird gebissen, die Krokodilzähne sind aus Gummi | `js/park/dschungel/tiere.js` |
| dschungel 4 | `dschungel`: Zeremonie am Tempelplatz um 11:30, 14:30 und 17:30 Uhr, zwölf Minuten; Lagerfeuer 18:30 bis 20:15 Uhr, nicht bei Regen | `js/park/dschungel/index.js` |
| dschungel 5 | `dschungel`: In der Information Dschungel sucht ein Kind den Vater, nicht umgekehrt: Der Suchfall mit verlorenem Kind gehört `sicherheit`, und ausgerufen wird auch hier keiner | `js/park/dschungel/haeuser.js` |
| dschungel 6 | `dschungel`: Die Klimaschleuse beschlägt die Linse, wenn man aus der Kälte kommt: fünf Parkminuten lang gelingt kein Foto | `js/park/dschungel/index.js`, `on.ort` |
| dschungel 7 | `dschungel`: Das Idol wacht nur zwischen 9:00 und 19:45 auf, weil die Trommler um 20:15 Feierabend haben und der goldene Dschungel eine halbe Stunde dauert; sonst sagen Idol, Buch und Professorin, ab wann | `js/park/dschungel/gemein.js`, `weckbar` |
| dschungel 8 | `dschungel`: Das dritte Zeichen ist die steinerne Katze an der Wand des Expeditionscafés, wenige Schritte vom Frosch; der schwarze Schakal gegenüber ist Kulisse | `js/park/bild/dschungel.js`, `ZIELE` |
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
| bahnen-1 | Die eigene Fahrt bleibt im Mittel jedes zwölfte Mal stehen, nie die erste und nie im Leuchtturm. Schienenbahnen halten kurz vor einem Blockende, dort steht man, bis das Team da ist | `js/park/bahnen/index.js` `klemmt`, `haltBei` |
| bahnen-2 | Das Team braucht 12 Sekunden bis zum Zug, der Weg über den Steg 14 Sekunden am Bildschirm | `js/park/bahnen/lauf.js` `RUFT`, `STEG` |
| bahnen-3 | Boote, Gondeln und der Turm laufen zwischen den Szenen schneller: Eine Hafenrundfahrt von acht Minuten dauert am Bildschirm gut zwei. Schienenbahnen fahren in echter Zeit, nur das Ausrollen bis zum Bahnsteig ist gerafft | `js/park/bahnen/plan.js` `raffer` |
| bahnen-4 | Vorgehen kostet 2 bis 4 Punkte Ansehen in der Schlange, ab −12 lässt sie keinen Eigentümer mehr durch. Kakao gibt 6 zurück, einmal am Tag | `js/park/bahnen/index.js` `vorbei`, `sperrt` |
| bahnen-5 | Die Stationsleute haben erfundene Namen und Sätze. Regieangaben der Szenen aus der Simulation sind durch kurze Ansagen ersetzt | `js/park/bahnen/worte.js`, `szenen.js` `ANSAGE` |
| bahnen-6 | In jeder Schlange stehen drei bis fünf Figuren zum Ansprechen, dahinter ist die Menge gemalt, so groß wie in der Simulation | `js/park/bahnen/index.js` `REIHE`, `kulisse.js` `warteplaetze` |
| bahnen-7 | Jeder dritte Treffer mit der Wasserkanone am Ufer kommt zurück und macht nass | `js/park/bahnen/index.js` `punkte` |
| bahnen-8 | Lage der Szenen, die der Auftrag nicht nennt: Fischmarkt, Werft, Fenster von Seemannsbraut und Kartograf, Kapelle und Wal am Ufer der Rundfahrt, Piraten auf den Dächern der Sturmbucht | `js/park/bahnen/kulisse.js` `leute`, `KANONEN` |
| bahnen-9 | Der Leuchtturm fährt für Hotelgäste von 20:30 bis 23 Uhr außer der Reihe, bei Gewitter nicht. Die Rüthers zählen als Hotelgäste | `js/park/bahnen/index.js` `nachtfahrt` |
| bahnen-10 | Wer sich anstellt, hat so viele vor sich, wie die Simulation zählt, und wartet ihre Minuten, mindestens zwei, höchstens zwölf: Länger hält die Schlange des Rahmens keinen auf. Vordrängeln bringt ein Zehntel bis ein Viertel der Menge | `js/park/bahnen/index.js` `aufruecken`, `mogel` |
| bahnen-11 | „Zum Ausstieg“ während der Fahrt überspringt den Rest ohne Stempel. Steht die Bahn, bleiben die Bügel zu, bis das Team da ist; dann führt nur der Steg nach unten | `js/park/bahnen/lauf.js` `bleibt` |
| bahnen-12 | Im Immelmann des Sturzes (228 bis 312 m) und in den Schrauben von Volldampf (596 bis 792 m) fährt der Zug auf der gemalten Schiene. Höhe, Tempo und Zeit bleiben die der Simulation | `js/park/bahnen/plan.js` `schiene` |
| bahnen-13 | Der Leuchtturm steht unten nur rund drei Sekunden je Richtung statt der 150 der Simulation, dazwischen läuft er sechsmal so schnell | `js/park/bahnen/plan.js` `raffer` |
| bahnen-14 | Kakao bringt ein Wagen in 13 Sekunden durch die Schlange, die Becher bleiben 22 Sekunden. Solange eine Bahn steht, pendelt er mit Wasser | `js/park/bahnen/kulisse.js` `wagenStelle` |
| P-maschinen 1 | `maschinen`: Die Kohlen-Lore verkauft von 10 bis 18 Uhr, nicht nur zu den Zeiten der mobilen Stände: Sie fährt, und wer sie verpasst, soll sie noch erwischen. Der Zettel wird am Wagen bezahlt; bleibt er offen, geht er beim Tageswechsel vom Konto | `js/park/maschinen/lore.js` |
| P-maschinen 2 | `maschinen`: Halloween in der Horrorzone läuft von 18 bis 23 Uhr, die Maschine bleibt so lange unter Dampf. Der Auftrag nennt nur das Ende | `js/park/maschinen/takt.js` `spukt` |
| P-maschinen 3 | `maschinen`: Das Stahltor steht offen, solange die Maschine läuft, nachts ist es zu. Kommt die Gruppe, geht es auf: Der Park gehört ihr | `js/park/bild/maschinen.js` `torFluegel` |
| P-maschinen 4 | `maschinen`: Abstich in der Gießhalle um Viertel nach und Viertel vor, ein fehlender Kinderwagen an gut jedem zweiten Tag. Der Auftrag nennt keine Zahlen | `takt.js` `abstich`, `wagen.js` |
| P-maschinen 5 | `maschinen`: Der gemalte Kohlen-Stand am Verteilerplatz bleibt stehen, auf einem Abstellgleis. Die Lore fährt über eine Weiche daran vorbei | `art/park/maschinen/bau.py` `weiche`, `gleise.gen.js` |
| P-maschinen 6 | `maschinen`: Zu Halloween fährt die Kohlen-Lore bis 23 Uhr, sonst wären die Kohlenaugen der Nachtschicht nie zu kaufen | `takt.js` `loreBis` |
| P-maschinen 7 | `maschinen`: Steht der blaue Kinderwagen wieder in Bucht eins, geht die Mutter nach 45 Minuten mit ihm heim | `wagen.js` |
| P-maschinen 8 | `maschinen`: Das Lorenkarussell hält alle vier Minuten vier Minuten lang. Treibt die Gruppe das Rad an, fährt es durch | `takt.js` `kinderFahren` |
| P70 | `hafenstadt`: Wintertraum gilt, wenn `eigentuemer-jahreszeit` mit `winter` beginnt; fehlt der Merker, ist normaler Februar. Schalter im Spiel: Frau Petersen, unter dem Tresen der Information Hafen | `js/park/hafenstadt/winter.js` |
| P71 | `hafenstadt`: Die Schatzsuche der Hafenstadt heißt „Das verlorene Logbuch“ und bleibt im Hafen; die Siegelsuche durch alle vier Welten gehört `parkapp`. Beide beginnen an der Information Hafen, bei verschiedenen Leuten | `js/park/hafenstadt/schatz.js` |
| P72 | `hafenstadt`: Kein eigener Deckel. Karten tragen `zettel: true` und `euro`, die Rechnung schreibt `kueche` | `js/park/hafenstadt/markt.js`, `winter.js` |
| P73 | `hafenstadt`: Der Kinderwagenparkplatz liegt südlich der Tür der Information Hafen auf freiem Pflaster (155 bis 158, 219 bis 222), sechs Plätze | `js/park/hafenstadt/hilfe.js` `WAGENPLATZ` |
| P74 | `hafenstadt`: Von 19:00 bis 19:50 Uhr ist das Becken frei von fahrenden Booten; der Leuchtturm ist in der Show aus | `js/park/bild/hafenstadt.js`, `hafenstadt-show.js` |
| P75 | `hafenstadt`: Im Wintertraum fällt der Markt am Ostkai aus. Der Schnee liegt nur im Umriss der Hafenstadt; fällt im ganzen Park Schnee, gilt der dickere von beiden | `js/park/hafenstadt/winter.js`, `js/park/bild/hafenstadt-winter.js` |
| P110 | `hafenstadt`: Eigentümer zahlen am Weihnachtsmarkt kein Tassenpfand; eine zurückgegebene Tasse bringt kein Geld | `js/park/hafenstadt/winter.js` |
| P111 | `hafenstadt`: Die Lichtbilder sind ein Ereignis von 19:45 bis 22:49 Uhr mit zwölf Bildern darin. „Hin“ führt an den Nordkai (182, 175), dort lässt sich auf das nächste warten | `js/park/hafenstadt/show.js` |
| P112 | `hafenstadt`: Hafenkleidung (Streifenhemd, Wollmütze, Tuch) tragen alle, die im Hafen arbeiten; Rike bleibt im Taucheranzug, der Kapitän in Uniform, die Buden am Hansaplatz in Mantel, Schal und Mütze | `js/park/hafenstadt/hilfe.js` `TRACHT` |
| P113 | `hafenstadt`: Der Wetterschutz am Weihnachtsmarkt ist ein Glasdach auf Holzpfosten (169 bis 173, 114,6 bis 117,2). Es wirkt nur, wenn die ganze Gruppe darunter steht | `js/park/hafenstadt/winter.js` `DACH` |
| P114 | `hafenstadt`: Bei Räumung steht der Kapitän als Letzter auf dem Steg, bei Gewitter sitzt er in der Kneipe. Die Lichtbilder ab 20:00 Uhr sagt die Räumung nicht ab | `js/park/hafenstadt/show.js`, `leute.js` |
| P61 | `polar`: Preise am Schokoladenwagen: Schokolade 4,50 Euro, groß 6,50, mit Schuss 7,50, Beerenpunsch 4,90, Waffel 5,50. Bruna schreibt an und kassiert einmal; auf den Deckel passen 14 Striche, wer nichts hat, spült 40 Minuten | `js/park/polar/kaelte.js` `karten` |
| P62 | `polar`: In der Eisbar sind es minus fünf Grad. Kälte läuft von 0 bis 100: im Dorf nach rund 45 Minuten „Fröstelt“, in der Eisbar nach gut 10; jedes Haus wärmt. Folgen sind nur langsamere Beine, blasseres Bild und weniger Glück an der Wand | `kaelte.js` `umwelt`, `zustaende` |
| P63 | `polar`: Der Umhang ist eine Leihgabe ohne Pfand. Zurück geht er an Runa oder an Lauritz in der Klimaschleuse, sonst holt ihn die Eisbar über Nacht | `kaelte.js` `runaWahl`, `on.tag` |
| P64 | `polar`: Das Polarlicht der Halle wechselt alle 20 Minuten Farbe und Form, ab 20 Uhr ruhiger, nach 23 Uhr auf Nachtstufe. Von Hand gestellt hält es 20 Minuten. Die Krone gibt es nur von Hand | `js/park/polar/decke.js` |
| P65 | `polar`: Die Eiswand kostet nichts und ist von 9 bis 20 Uhr offen. Blau, Violett, Weiß sind leicht, mittel, schwer; wer abrutscht, hängt im Seil und steht wieder unten | `js/park/polar/wand.js` |
| P66 | `polar`: Alle Mitmachstationen sind frei. Eine falsch gedeutete Schicht lässt sich am nächsten Tag neu bohren. Ausweis und Jacken gibt es nach allen vier Stationen | `js/park/polar/lager.js` |
| P67 | `polar`: Nachts, wenn alle weg sind, läuft in der Halle ein echter Polarfuchs. Er steht auf keiner Liste | `js/park/polar/figuren.js` |
| P68 | `polar`: Zum Wärmen gibt es am Dorfplatz vier Feuerschalen und unten am Steg das große Feuer. Die übrigen Feuer der Karte stehen im abgezäunten Schnee oder im Reich der Maschinen und gehören nicht dazu. Fotomotive haben je einen Moment (Tag, Dämmerung, Laternen, Farbe der Decke, jemand in der Wand), der Hinweis nennt ihn | `js/park/polar/grund.js` `SCHALEN`, `album.js` `motive` |
| P70 | `kueche`: Bezahlt wird im ganzen Park auf den Eigentümerzettel, je Kopf; abends ab 21:40 Uhr bringt ihn Frau Quittek aus der Buchhaltung | `js/park/kueche/zettel.js` |
| P71 | `kueche`: Preise, Zutaten und Namen des Personals stehen nicht im Auftrag und sind frei gesetzt; jedes Restaurant hat ein sättigendes Gericht ohne Fleisch und Fisch | `js/park/kueche/lokale/` |
| P72 | `kueche`: Feine Kleidung im Tempelsaal heißt Merkmal schick bei jedem; wer keines hat, leiht sich ein Sakko. Sitzungen um 17:00, 18:30 und 20:00 Uhr | `js/park/kueche/lokale/dschungel.js` |
| P73 | `kueche`: Einladung aufs Dach: wer am selben Tag unten in der Kapitänskajüte gegessen hat; Séparées der Hotelbar: wer in den Küchen bekannt ist oder heute fein gegessen hat | `js/park/kueche/lokale/hafen.js` |
| P74 | `kueche`: Vorbestellt wird für 30 Minuten später, nach 45 Minuten ist das Essen kalt | `js/park/kueche/bau.js` |
| P75 | `shops`: Läden 9 bis 20 Uhr, Waren kosten je Stück und nicht je Kopf; die Lieferung dauert eine Stunde | `js/park/shops/laeden.js, bote.js` |
| P76 | `shops`: Andenken und Fotos kommen immer in die Eigentümersuite 528 im Hafenhotel, sechs Plätze und vier Rahmen | `js/park/shops/suite.js` |
| P77 | `shops`: Fotodruck nur an den acht Bahnen, deren Karte einen Fotostand hat; ein Abzug kostet 12 € | `js/park/shops/foto.js` |
| P78 | `shops`: Die vier Karten aus den Läden zeigen die Eingänge der versteckten Unterkünfte als Kreuze im Plan, ohne Namen; im Kästchen, wenn der Eingang unter der Erde oder in einem Haus liegt | `js/park/shops/index.js` |
| P79 | `kueche`: Die fünfzehn mobilen Stände haben von 12 bis 14 Uhr offen, wie im Rechenkern, je mit einem Menschen dahinter | `js/park/kueche/bau.js, lokale/` |
| P80 | `kueche`: Wer abends nicht da ist, findet den Eigentümerzettel morgens unter der Tür | `js/park/kueche/zettel.js` |
| P81 | `kueche`, `shops`: Laune und Ruf gibt es für dieselbe Geste einmal am Tag, die Geste selbst bleibt | `js/park/kueche/bau.js` |
| hotels 1 | `hotels`: Bar, Minibar und Etagenservice stehen auf einer Zimmerrechnung; bezahlt wird bei Frau Petersen an der Rezeption, sonst bleibt sie stehen. Cocktails 14 und 15 Euro, Whisky 18, Bier 6, Burger 24, Austern 27, Kaviar 95: Die Quelle nennt keine Preise | `js/park/hotels/bar.js`, `suite.js` |
| hotels 2 | `hotels`: Sperrstunde heißt: Hahn zu, Séparées zu, Gang zur Halle zu. Durch die Haustür kommen die Rüthers weiter, der Nachtportier schließt auf und schreibt es auf | `js/park/hotels/bar.js`, `polar.js` |
| hotels 3 | `hotels`: Die elf Türen sind nur für den zu, der davorsteht; durch die Fluchtwege aus den Gängen kommt man hintenherum hinein, wer einmal dort geschlafen hat, geht immer durch | `js/park/hotels/naechte.js`, `offenFuer` |
| hotels 4 | `hotels`: Aufwachzeiten der elf Betten und ihre Zustände am nächsten Tag stehen in der Quelle nicht und sind gesetzt; schlafen kann man dort ab 20 Uhr | `js/park/hotels/verstecke.js` |
| hotels 5 | `hotels`: Vor jedem Versteck steht ein Wäschesack mit Zettel. Er ist der Hinweis in der Welt; das Brett an der Rezeption nennt nur Welt und Preis | `js/park/hotels/naechte.js` |
| hotels 6 | `hotels`: Kissen bringt man je Zimmer einmal am Tag und höchstens drei im Haus, danach sind alle versorgt. Schirm, Klavierwunsch und Lotsenpfeife zählen einmal am Tag | `js/park/hotels/leute.js`, `bar.js` |
| hotels 7 | `hotels`: Die Abendshow sieht man aus dem Bürofenster der Suite. Vier Akte zu knapp vier Minuten; bei Gewitter fällt sie aus wie in der Simulation | `js/park/hotels/suite.js`, `bild.js` |
| hotels 8 | `hotels`: Was ein Versteck am Morgen besonders macht, läuft ab der Weckzeit 90 Minuten; Züge und Boote fahren sonst nur von 9 bis 20 Uhr | `js/park/hotels/verstecke.js`, `bild.js` |
| P70 | `besucher`: Bei echter Dichte stünden an einem gewöhnlichen Tag zwei Leute im Bild (0,05 je m²). Unten zeigt das Bild darum mehr Köpfe als die Simulation, oben gleicht es sich an; die Zahlen in Gesprächen sind die echten | `js/park/besucher/menge.js` `koepfeJeFeld` |
| P71 | `besucher`: Die Simulation bewegt 28 Leute je Kohorte 60 Felder je Parkminute. Im Bild gehen eigene Grüppchen in Schrittgeschwindigkeit mit denselben Zielen, Sperren und Schlangen; dieselbe Person findet man nach einem Kartenwechsel nicht wieder | `js/park/besucher/menge.js` |
| P72 | `besucher`: Von der Schlange einer Bahn stehen 22 von 100 draußen, der Rest drinnen im Wartebereich. Für Tische und Toiletten rechnet die Simulation keine Schlange: Dort steht jemand an, sobald es im Haus eng wird | `js/park/besucher/schlangen.js`, `drinnen.js` |
| P73 | `besucher`: Eine Beschwerde zur Zeit, frühestens alle 40 Parkminuten und nur mit Grund (Bahn steht oder ab 10 Minuten Wartezeit, Gedränge, Preise über der Liste, Hunger). Die 15 Minuten aus dem Auftrag laufen im Bild; danach liegt ein Brief beim Gästeservice | `js/park/besucher/leben.js` `grund` |
| P74 | `besucher`: Klasse 4b kommt Montag bis Freitag mit Frau Wiese und zwölf Kindern, der Reisebus wartet jeden Abend bis 20:45 Uhr auf zwei Leute. Der Auftrag nennt beides nur als Wort | `js/park/besucher/leben.js` `KLASSE`, `BUS` |
| P75 | `besucher`: Die Umfrage mit drei Fragen am Ausgang stellt die Gruppe selbst, die Antworten sind Wartezeit und Zufriedenheit einer Kohorte, die die Simulation gerade heimschickt; Herr Dornbusch am Stahltor zählt zusammen | `js/park/besucher/reden.js`, `index.js` |
| P76 | `besucher`: Beim Störfall „Überfüllte Gasse“ zeigt das Bild einen Pulk im genannten Weg, auch wenn die Dichte im Wegenetz der Gäste dort grün ist: Es gilt die Zählung der Zentrale. Der Ordner bleibt danach noch eine halbe Parkstunde | `js/park/besucher/bild.js` `gedraenge` |
| P77 | `besucher`: Nach 20:45 Uhr ist der Reisebus weg, die zwei Nachzügler nehmen ein Taxi | `js/park/besucher/index.js` |
| belegschaft-1 | `belegschaft`: Mannschaftswagen fahren zum Schichtwechsel mit echten 45 km/h eine halbe Parkstunde lang; in der Simulation sind dieselben Leute nach drei Minuten am Platz. Gezeigt wird die Fahrt, gerechnet wird die Simulation | `js/park/belegschaft/wagen.js` |
| belegschaft-2 | `belegschaft`: Wer am Schild einer leeren Stelle selbst einspringt, arbeitet eine halbe Parkstunde, bekommt dafür Ruf beim Personal, und ein freier Springer kommt nach. Unterbesetzt kostet Ruf erst nach 45 Minuten je Station und Tag, höchstens 2 auf einmal | `js/park/belegschaft/tag.js` |
| belegschaft-3 | `belegschaft`: In einem Haus mit zu wenig Personal dauert jedes Warten 1,7-mal so lang; wo man auf nichts warten kann, steht auch nichts davon da | `js/park/belegschaft/tag.js` `zustaende` |
| belegschaft-4 | `belegschaft`: Essen in der Mitarbeiterkantine kostet auch die Eigentümer nichts: 7 bis 23 Uhr, je Wochentag ein Gericht; Currywurst freitags und Suppe nachts erst nach der Entscheidung | `js/park/belegschaft/tag.js` `KARTE` |
| belegschaft-5 | `belegschaft`: 24 benannte Mitarbeiter sind frei erfunden (Namen, Leben, Anliegen); sie zählen an ihrer Station mit und ersetzen dort eine namenlose Figur. Jedes Anliegen hat mindestens zwei Antworten mit Folgen, keine ist falsch | `js/park/belegschaft/{vorn,hinten}.js` |
| belegschaft-6 | `belegschaft`: Betriebsfest: am nächsten Montag um 20:30 in der Kantine, nach Parkschluss; die Nachtschicht arbeitet weiter | `js/park/belegschaft/hinten.js` |
| belegschaft-7 | `belegschaft`: Kallmeyers Zettel zeigt vor der Öffnung, was er unterwegs sieht (unterbesetzte Stationen, ungeprüfte Bahnen), ab neun das Ergebnis der Simulation; um halb neun steht er am Tor, darum geht er um 08:08 im Büro los | `js/park/belegschaft/{stand,vorn}.js` |
| P-sicherheit 1 | `sicherheit`: Eine Entscheidung lässt sich sagen, bevor die Frage dran ist. Die Zentrale wendet sie an, sobald es so weit ist. Schweigt die Familie, entscheidet die Zentrale nach der Vorgabe der Simulation | `js/park/sicherheit/lage.js` `entscheide` |
| P-sicherheit 2 | `sicherheit`: Nach dem Ende eines Störfalls bleibt die Szene 14 Parkminuten stehen und räumt auf. Am nächsten Tag steht von 9 bis 18 Uhr jemand am Ort, am übernächsten nicht mehr | `js/park/sicherheit/lage.js` `NACH`, `gestern` |
| P-sicherheit 3 | `sicherheit`: „Nur diese Welt“ schließt bei der Räumung alle Tore der betroffenen Welt. Die Simulation sagt nur, dass es vier Minuten kostet; bei Rot öffnet sie alle Tore wieder | `js/park/sicherheit/lage.js` `toreDerWelt` |
| P-sicherheit 4 | `sicherheit`: Kurz vor der Landung holt die Feuerwehr die Familie vom Landeplatz, bei Alarmstufe Rot bringt der Sicherheitsdienst sie zum nächsten Sammelplatz. Vom Landeplatz muss sie weg, bei Rot darf sie als Letzte gehen | `js/park/sicherheit/funk.js` `wachen` |
| P-sicherheit 5 | `sicherheit`: Wagen halten vor der Familie, auch mit Blaulicht | `js/park/sicherheit/buehne.js` `fahre` |
| P-sicherheit 6 | `sicherheit`: Fünf Plätze in der Zentrale mit Ablösung um 6 und um 18 Uhr. Drohnen fliegen von 9 bis 20 Uhr, nicht bei Gewitter, dichtem Schnee und Nebel | `js/park/sicherheit/zentrale.js`, `drohnen.js` |
| P-sicherheit 7 | `sicherheit`: Mithelfen geht nur, wo die Sache ist, höchstens zehn Felder von dem, dem man hilft (Kind, Patient, Schlange, Sammelplatz). Wer woanders Dienst hat, bietet es nicht an | `js/park/sicherheit/funk.js` `SACHE`, `helfbar` |
| P-sicherheit 8 | `sicherheit`: „Wir kommen hin“ führt dorthin, wo etwas zu sehen ist, nicht dorthin, von wo aus gelenkt wird. Spielt es an vier Plätzen zugleich, gilt der nächste. Zum Kind geht man nur, wenn man es dort noch antrifft, sonst zum Infopunkt, dorthin kommt es | `js/park/sicherheit/szene.js` `schauplatz` |
| P-sicherheit 9 | `sicherheit`: Drohnen melden je Störfall einmal, was das Wärmebild zeigt. Auf Kranke schauen sie nicht, nur auf den Weg für den Wagen. Ohne Strom auf dem Dach und sobald ein Gewitter gemeldet ist, stehen sie in der Station | `js/park/sicherheit/drohnen.js` |
| P-sicherheit 10 | `sicherheit`: In den Servicegängen hat bei Stromausfall jeder Raum sein eigenes Licht nach der Simulation, der Flur seines. Wo ein schräger Gang durch das Rechteck eines Raums läuft, gehören gut zwei Felder neben der Gangmitte zum Flur | `js/park/sicherheit/bild.js` `raumBei` |
| P90 | `gaenge`: Karts fahren nur vor 9 und nach 20 Uhr hinauf und dort im Schritt; tagsüber bleibt der Fahrzeuglift für Karts zu, zu Fuß geht er immer | `js/park/gaenge/kart.js` |
| P91 | `gaenge`: Man wählt Ziel, Gas und Bremse, die Spur hält das Kart selbst. Drei Rempler an einem Tag kosten die Schlüssel, zwanzig Minuten Unterweisung bei Herrn Radtke bringen sie zurück | `js/park/gaenge/kart.js` |
| P92 | `gaenge`: Brandtore halten nur Fahrzeuge auf, Fußgänger nehmen die Schlupftür. Alle 17 schließen bei Alarmstufe Rot, vier bei Löschgas im Serverraum, eines sechs Parkminuten lang nach der Handprobe | `js/park/gaenge/stand.js` |
| P93 | `gaenge`: Der Röntgenblick kommt als Knopf, sobald man einmal unten war. Unten sieht man ihn nicht | `js/park/gaenge/index.js` |
| P94 | `gaenge`: Der Verkehr unten entsteht rund um die Gruppe nach Tageszeit und ist nicht der gezählte Verkehr aus `betrieb` | `js/park/gaenge/verkehr.js` |
| P95 | `betriebshof`: Der Welttag beginnt um 5:30, darum steht der Lieferwagen von 5:30 bis 6:30 da statt ab 5:00. Etwa jeder vierte hat das falsche Kennzeichen. Wer nicht entscheidet, dem nimmt es die Pforte um 5:52 ab | `js/park/betriebshof/stand.js` |
| P96 | `betriebshof`: Der Park hat keinen eigenen Hubschrauber. Einmal am Tag landet die Luftrettung zur Übung, nur bei Tageslicht und gutem Wetter; ihre echten Einsätze malt das Paket `sicherheit` | `js/park/betriebshof/hof.js` |
| P97 | `betriebshof`: Die beiden Drohnen gehören dem Dach der Verwaltung und fliegen für den Spieler nur als Livebild, zwei Minuten je Ladung. Sie melden, entscheiden tut die Zentrale | `js/park/betriebshof/drohne.js` |
| P98 | `betriebshof`: In der Kantine trägt man selbst: Tablett, Tisch, Rückgabe. Satt wird man am Tisch. Quinoa steht freitags auf dem Plan, bis Christian dem Küchenchef etwas anderes sagt | `js/park/betriebshof/arbeit.js` |
| P99 | `betriebshof`: Lagerunde täglich um 11 Uhr, danach genau eine Anweisung am Tag | `js/park/betriebshof/haus.js` |
| P100 | `betriebshof`: Prüfwerte der Anlieferung: Fisch höchstens 7 Grad, Tiefkühl höchstens −18 Grad, Milch mindestens zwei Tage haltbar | `js/park/betriebshof/stand.js` |
| P101 | `betriebshof`: Einen Druck auf die Blase gibt es im Park nicht. Die Toiletten bieten je Anlage einen Türspruch, den Reinigungsplan und einen Wischmopp | `js/park/betriebshof/wc.js` |
| P102 | `gaenge`: Einen Rempler zählt nur, wer in den letzten anderthalb Sekunden Gas gegeben hat. Fährt ein anderer dem Kart der Gruppe hinein, entschuldigt er sich und es kostet nichts | `js/park/gaenge/fahren.js` |
| P103 | `gaenge`: Karts haben vier Plätze in zwei Reihen; unten fährt nie mehr als eine Gruppe von drei | `js/park/gaenge/kart.js` |
| P104 | `gaenge`: Beim dritten Rempler am Tag ist das Kart sofort weg: aussteigen, ein Kollege fährt es an seinen Platz. Zwanzig Minuten Unterweisung im Kart-Depot bringen den Schlüssel zurück | `js/park/gaenge/kart.js` |
| P105 | `gaenge`: Ein Leitungsschaden heißt nach dem Gang, in dem er liegt, nie nach Koordinaten | `js/park/gaenge/stand.js` |
| P106 | `betriebshof`: Sind die Springer der Fahrgeschäfte alle unterwegs, schickt die Lagerunde einen der Shops; ist auch dort keiner frei, steht die Anweisung nicht zur Wahl | `js/park/betriebshof/haus.js` |

## Offene Punkte, die im Auftrag fehlen

- Namen: Familienachterbahn („Name noch offen“), „Volldampf“ ist Arbeitstitel. Beide bleiben so stehen.
- Zwei Höhlenkapseln sind nicht festgelegt: leere Reserveräume.
- Die zehn Notgassen fehlen in der Karte des Auftrags: alle zehn sind gebaut, Verlauf in `docs/park/karte.md`, „Notgassen“.
- Türlagen der Bauten stehen nicht in den Tabellen: Die Tür liegt an der Seite zum nächsten Weg.
