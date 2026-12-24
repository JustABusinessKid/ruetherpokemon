// Ibiza-Welt, Paket „gastro“: was Essen und Trinken mit der Gruppe machen. Fünf eigene Größen, die Zustände daraus und die Zustände
// auf Zeit, die einzelne Posten auslösen (Folgen für Bild, Ton, Tempo, Tippen, Wartezeit, Fundglück, Würfel in Gesprächen, Zugang und
// den nächsten Morgen), dazu die Dinge des Pakets.
import { BILD } from './bau.js';

export const groessen = {
  'gastro-zucker': { leib: true, name: 'Zucker', h: -26, morgen: 0 },
  'gastro-koffein': { leib: true, name: 'Koffein', h: -13, morgen: 0 },
  'gastro-mut': { leib: true, name: 'Mut', h: -16, morgen: 0, plus: [{ wenn: { zustand: 'verkatert' }, mal: 0.5 }] },
  'gastro-schaerfe': { leib: true, name: 'Schärfe', h: -45, morgen: 0 },
  'gastro-saeure': { leib: true, name: 'Säure', h: -11, morgen: 0, plus: [{ wenn: { wert: { satt: 85 } }, mal: 1.4 }] },
};

export const zustaende = {
  // aus den Größen
  'gastro-zuckerschock': { name: 'Zuckerschock', art: 'schlecht', wenn: { wert: { 'gastro-zucker': 55 } }, staerke: { wert: 'gastro-zucker', von: 50, bis: 100 }, wirkt: { laune: 8, erholung: -6, satt: -4 },
    sicht: { saett: 1.45, kontrast: 1.08 }, tempo: 1.2, tipp: 0.3, tagebuch: 'Zuckerschock. Die Farben waren lauter als sonst.',
    sprueche: { alle: ['Ich könnte den Pool leer trinken. Wenn er süß wäre.'], micha: ['Ich seh Farben, die die PS3 nicht kann.'], hildegard: ['Junge, du zappelst.'] } },
  'gastro-koffeinrausch': { name: 'Koffeinrausch', art: 'gut', wenn: { wert: { 'gastro-koffein': 50 } }, staerke: { wert: 'gastro-koffein', von: 45, bis: 95 }, wirkt: { erholung: -5, kater: -10 },
    sicht: { kontrast: 1.12, hell: 1.05 }, tempo: 1.25, warte: 1.15, tipp: 0.35, fund: 1.25, tagebuch: 'Vier Kaffee. Das linke Auge hat einen eigenen Takt.',
    sprueche: { alle: ['Warum dauert hier alles so lange?'], micha: ['Ich könnte jetzt drei PS3 gleichzeitig flashen.'], hildegard: ['Junge, dein Auge zuckt.'], christian: ['Ich hab den Kurs seit einer Minute nicht geprüft. Eine Minute!'] } },
  'gastro-mutig': { name: 'Mutig', art: 'gut', wenn: { wert: { 'gastro-mut': 45 } }, wirkt: { laune: 3 }, tagebuch: 'Mut getrunken. Mal sehen, wofür.',
    sprueche: { alle: ['Wem soll ich was sagen? Ich sag es ihm.'], viktor: ['Ich geh jetzt in den Pool. Nein. Aber fast.'], christian: ['Ich kaufe nach. Jetzt.'] } },
  'gastro-feuer': { name: 'Feuer im Mund', art: 'schlecht', wenn: { wert: { 'gastro-schaerfe': 50 } }, staerke: { wert: 'gastro-schaerfe', von: 45, bis: 95 }, wirkt: { laune: -3, 'gastro-saeure': 14 }, mal: { pegel: 1.3 },
    sicht: { rot: 0.8, saett: 1.15 }, tempo: 1.15, tagebuch: 'Die Habanero hat gewonnen.', sprueche: { alle: ['Wasser. Nein, Milch. Nein, alles.'], hildegard: ['Das kommt davon, wenn man nicht fragt, was das Rote ist.'] } },
  'gastro-sodbrennen': { name: 'Sodbrennen', art: 'schlecht', wenn: { wert: { 'gastro-saeure': 55 } }, wirkt: { laune: -5, erholung: -5 }, tempo: 0.92, tagebuch: 'Sodbrennen. Der Körper schreibt Rezensionen.',
    sprueche: { alle: ['Es brennt. Innen.'], hildegard: ['Hab ich gesagt: nicht so hastig.'] } },
  // auf Zeit, ausgelöst von einzelnen Posten
  'gastro-redselig': { name: 'Redselig', art: 'gut', wirkt: { laune: 4 }, sprueche: { alle: ['Wusstet ihr, dass die Salinen älter sind als das Hotel? Viel älter.'], christian: ['Ich erklär euch jetzt mal Bitcoin. Von vorn.'] } },
  'gastro-tanzlaune': { name: 'Tanzlaune', art: 'gut', wirkt: { laune: 6, erholung: -2 }, tempo: 1.12, sicht: { saett: 1.15 }, sprueche: { alle: ['Wo ist hier Musik? Egal. Ich höre welche.'], viktor: ['Ich wippe nur. Das ist kein Tanzen.'] } },
  'gastro-schluckauf': { name: 'Schluckauf', art: 'schlecht', wirkt: { laune: -2 }, tipp: 0.6, sprueche: { alle: ['Hicks.', 'Hi-hicks. Entschuldigung.'] } },
  'gastro-hirnfrost': { name: 'Hirnfrost', art: 'schlecht', tempo: 0.55, sicht: { hell: 1.35, saett: 0.6, unscharf: 0.8 }, klang: { dumpf: 0.6 }, sprueche: { alle: ['Aaah. Stirn. Aaah.'] } },
  'gastro-blaustich': { name: 'Blaue Zunge', art: 'gut', wirkt: { laune: 2 }, sicht: { farbton: 150, saett: 1.2 }, sprueche: { micha: ['Alles blau. Wie der Bildschirm der PS3 vor dem Absturz.'], ramona: ['Die Farbe hatten die M&Ms auch mal.'] } },
  'gastro-rosabrille': { name: 'Rosa Brille', art: 'gut', wirkt: { laune: 5 }, sicht: { farbton: -35, saett: 1.25, hell: 1.05 }, sprueche: { alle: ['Eigentlich ist es hier ganz schön.'] } },
  'gastro-goldblick': { name: 'Goldblick', art: 'gut', sicht: { farbton: 22, hell: 1.12, kontrast: 1.1 }, fund: 1.3, sprueche: { christian: ['Gold ist Bitcoin für Leute ohne Internet.'], alle: ['Da hinten glitzert was.'] } },
  'gastro-gruenefee': { name: 'Grüne Fee', art: 'schlecht', wirkt: { erholung: -3 }, sicht: { farbton: 80, schwank: 0.35, unscharf: 0.4 }, tipp: 0.4, sprueche: { alle: ['Die Palme hat mir zugenickt.'] } },
  'gastro-knoblauch': { name: 'Knoblauchfahne', art: 'schlecht', sprueche: { alle: ['Warum halten alle Abstand?'], hildegard: ['Mit mir redest du heute über den Tisch.'] } },
  'gastro-weinselig': { name: 'Weinselig', art: 'gut', wirkt: { laune: 5, erholung: 3 }, tempo: 0.92, warte: 0.9, sicht: { saett: 1.12, farbton: -8 }, sprueche: { alle: ['Der Abend hat Zeit.'], christian: ['Früher, bei der Bank, gab es den zum Mittag.'] } },
  'gastro-grundlage': { name: 'Gute Grundlage', art: 'gut', mal: { pegel: 0.7 } },
  'gastro-fresskoma': { name: 'Fresskoma', art: 'schlecht', wirkt: { erholung: 14, laune: -2 }, mal: { pegel: 0.6 }, tempo: 0.6, sicht: { unscharf: 0.5, hell: 0.92 }, klang: { dumpf: 0.4 }, tagebuch: 'Fresskoma. Der dritte Teller war einer zu viel.',
    sprueche: { alle: ['Tragt mich.', 'Ich leg mich nur kurz neben das Buffet.'], hildegard: ['Aufessen war richtig. Trotzdem.'], viktor: ['Ich hab noch M&Ms. Aber jetzt nicht.'] } },
  'gastro-vitamin': { name: 'Vitaminschub', art: 'gut', wirkt: { kater: -14, erholung: 3 }, mal: { sonne: 0.85 }, fund: 1.15 },
  'gastro-bierdusche': { name: 'Riecht nach Bier', art: 'schlecht', wirkt: { laune: -1 }, tagebuch: 'Bierdusche abbekommen.', sprueche: { viktor: ['Bier ist kein Wasser. Das zählt nicht.'], hildegard: ['Du riechst wie dein Onkel.'], alle: ['Das Hemd klebt.'] } },
  'gastro-gemerkt': { gruppe: true, name: 'Vorgemerkt', art: 'schlecht', warte: 1.6, tagebuch: 'Der Kellner hat sich das Gesicht gemerkt.' },
  'gastro-menue': { name: 'Drei Gänge', art: 'gut', wirkt: { erholung: 8, laune: 4 }, mal: { pegel: 0.75 }, tempo: 0.9, sprueche: { alle: ['Ein Espresso noch. Und dann nie wieder etwas.'] } },
  'gastro-frisch': { name: 'Erste Wahl', art: 'gut', mal: { satt: 1.15 }, wirkt: { laune: 3 } },
  'gastro-zen': { name: 'Tiefenentspannt', art: 'gut', wirkt: { erholung: 6 }, warte: 0.85, tempo: 0.95, sicht: { saett: 1.08 }, sprueche: { alle: ['Ich atme in den Bauch. Der Bauch atmet zurück.'] } },
  'gastro-kuehl': { name: 'Abgekühlt', art: 'gut', wirkt: { sonne: -12 }, mal: { sonne: 0.5 } },
  'gastro-durst': { name: 'Durst', art: 'schlecht', wirkt: { laune: -1 }, mal: { pegel: 1.2 }, sprueche: { alle: ['Das war salzig. Ich brauche etwas Großes.'] } },
  'gastro-aufgepumpt': { name: 'Aufgepumpt', art: 'gut', wirkt: { erholung: -2 }, tempo: 1.1, sprueche: { alle: ['Ich bin so breit. Ich pass kaum durch die Lobby.'] } },
  'gastro-grossspurig': { name: 'Vice President', art: 'gut', warte: 0.75, wirkt: { laune: 3 }, sprueche: { alle: ['Ich war mal wichtig. Das merkt man noch.'], christian: ['Endlich ein Drink auf meinem Gehaltsniveau. Von damals.'] } },
  'gastro-plus70': { name: 'Plus 70 Prozent', art: 'gut', mal: { laune: 1.7 }, sicht: { saett: 1.2 }, sprueche: { alle: ['Der Pool ist 70 Prozent blauer.'], christian: ['Plus 70 Prozent. Ich sag es seit Jahren.'] } },
  'gastro-abstand': { name: 'Man hält Abstand', art: 'schlecht', warte: 0.7, wirkt: { laune: -1 }, sprueche: { alle: ['Warum ist um uns herum immer frei?'], viktor: ['Endlich riecht hier jemand nach Erfolg.'] } },
  'gastro-schwarzweiss': { name: 'Schwarzweißfilm', art: 'gut', wirkt: { erholung: 4 }, sicht: { saett: 0.08, kontrast: 1.2 }, sprueche: { alle: ['Seit wann ist hier alles grau?'], micha: ['Das Videosignal ist nur noch ein Kanal. Klassischer Kabelfehler.'] } },
  'gastro-seegang': { name: 'Seegang', art: 'schlecht', wirkt: { laune: -2 }, sicht: { schwank: 0.55 }, tempo: 0.9, sprueche: { alle: ['Wir haben doch gar kein Boot.'], viktor: ['Wasser. Sogar an Land.'] } },
  'gastro-huepfer': { name: 'Hüpft', art: 'gut', wirkt: { erholung: -3, laune: 4 }, tempo: 1.3, tipp: 0.4, sprueche: { alle: ['Boing.', 'Ich kann nicht stehen bleiben.'] } },
  'gastro-zeitlupe': { name: 'Zeitlupe', art: 'gut', wirkt: { erholung: 5 }, tempo: 0.65, warte: 0.75, klang: { dumpf: 0.35 }, sicht: { saett: 0.9 }, sprueche: { alle: ['Haaallooo.', 'Der Vogel da steht in der Luft.'] } },
  'gastro-nostalgie': { name: 'Früher war besser', art: 'gut', wirkt: { erholung: 4 }, sicht: { saett: 0.6, farbton: 14, hell: 1.05 }, sprueche: { hildegard: ['Früher gab es zum Frühstück eine Marmelade. Eine.'], christian: ['Bei der Deutschen Bank hatten wir solche Gläser. In groß.'], ramona: ['2019 war auch ein gutes Jahr. Für M&Ms.'], alle: ['So ein Licht gab es früher öfter.'] } },
  'gastro-empfang': { name: 'Fünf Balken', art: 'gut', fund: 1.6, sicht: { kontrast: 1.08 }, sprueche: { micha: ['Fünf Balken! Keiner bewegt sich!'], alle: ['Ich habe Empfang. Im Kopf.'] } },
  'gastro-koffeinkick': { name: 'Neustart', art: 'gut', tempo: 1.35, tipp: 0.2, wirkt: { erholung: -4 }, sprueche: { micha: ['Bitte Konsole nicht ausschalten.'], alle: ['Lüfter auf Maximum.'] } },
  'gastro-gluecksstraehne': { name: 'Glückssträhne', art: 'gut', fund: 1.4, wirkt: { laune: 3 }, sprueche: { alle: ['Heute gewinne ich gegen den Automaten. Und gegen Hildegard.'] } },
  'gastro-heiser': { name: 'Heiser', art: 'schlecht', wirkt: { 'gastro-saeure': 3 }, warte: 1.2, sprueche: { alle: ['Krrr.', 'Ich hab nur mitgesungen.'] } },
  'gastro-rechenschmerz': { name: 'Rechenschmerz', art: 'schlecht', wirkt: { laune: -6 }, sprueche: { christian: ['In zehn Jahren ist diese Limo ein Einfamilienhaus.', 'Ich trinke hier Rendite. Mit Eis.'], alle: ['Christian rechnet wieder laut.'] } },
  'gastro-spendabel': { name: 'Große Geste', art: 'gut', warte: 0.5, wirkt: { laune: 8 }, sicht: { hell: 1.08, saett: 1.15 }, sprueche: { alle: ['Alle schauen. Zu Recht.'], christian: ['Ich habe weggesehen. Ich sehe es trotzdem.'] } },
  'gastro-hochnaesig': { name: 'Nase oben', art: 'gut', warte: 0.8, wirkt: { laune: 2, erholung: 3 }, sicht: { kontrast: 1.05 }, sprueche: { alle: ['Im La Sal? Mit Teller? Selbst?'], ramona: ['Hier gibt es bestimmt auch Kundenkarten.'] } },
  'gastro-meeresbrise': { name: 'Meeresbrise', art: 'gut', wirkt: { erholung: 7, sonne: -3 }, sicht: { hell: 1.04 }, sprueche: { alle: ['Man schmeckt das Salz. In der Luft diesmal.'] } },
  'gastro-lieferant': { name: 'Weinlieferant', art: 'gut', sprueche: { alle: ['Vorsicht, Wein! Vorsicht, wichtig!'], hildegard: ['Heb aus den Knien.'] } },
  // aus dem, was die Gruppe trägt oder wo sie Stammgast ist
  'gastro-eimertraeger': { name: 'Eimer am Strohhalm', art: 'schlecht', wenn: { traegt: 'gastro-eimer' }, wirkt: { pegel: 16, laune: 4, 'gastro-zucker': 8 }, tempo: 0.9, tagebuch: 'Mit dem Sangria-Eimer unterwegs gewesen.',
    sprueche: { alle: ['Der Eimer wird nicht leerer. Ich schon.'], hildegard: ['Aus einem Eimer. In deinem Alter.'] } },
  'gastro-kokos': { name: 'Kokosnuss in der Hand', art: 'gut', wenn: { traegt: 'gastro-kokosnuss' }, wirkt: { laune: 3 }, tempo: 0.95 },
  'gastro-stammgast': { name: 'Stammgast', art: 'gut', wenn: { ort: ['xtra-time', 'xtra-time-terrasse'], flag: 'gastro-stammplatz' }, warte: 0.6, wirkt: { laune: 6, erholung: 3 } },
  'gastro-feinschmecker': { name: 'Feinschmecker', art: 'gut', wenn: { flag: 'gastro-feinschmecker' }, warte: 0.85 },
};

export const umwelt = [
  { wenn: { ort: 'xtra-time', ereignis: 'gastro-spiel' }, wirkt: { laune: 6, erholung: -3 } },
  { wenn: { ort: ['bossa', 'shake-it', 'olivera'], wetter: 'schoen' }, wirkt: { erholung: 4 } },
  { wenn: { ort: 'first-wine' }, wirkt: { erholung: 5 } },
  { wenn: { ort: ['nassau', 'nassau-tanit', 'beachouse'] }, wirkt: { laune: 5 } },
  { wenn: { ort: 'lobby-palace.salinas', ereignis: 'gastro-piano' }, wirkt: { erholung: 8 } },
];

// Der nächste Morgen (nach dem Kater des Grundpakets)
export const nacht = [
  { wenn: { max: { 'gastro-zucker': 80 } }, wirkung: { tagebuch: 'Die Nacht war zappelig. Zucker.', erholung: -10 } },
  { wenn: { max: { 'gastro-koffein': 70 } }, wirkung: { tagebuch: 'Bis drei an die Decke gestarrt. Der letzte Espresso war einer zu viel.', erholung: -14 } },
  { wenn: { max: { 'gastro-saeure': 60 } }, wirkung: { tagebuch: 'Sodbrennen bis vier.', erholung: -8, laune: -4 } },
  { wenn: { max: { 'gastro-schaerfe': 75 } }, wirkung: { tagebuch: 'Die Habanero meldete sich nachts noch einmal.', satt: -10, laune: -3 } },
  { wenn: { heute: { 'gastro-drink': 6 } }, wirkung: { tagebuch: 'Sechs verschiedene Gläser. Der Kopf führt Buch.', kater: 15 } },
  { wenn: { heute: { 'gastro-wasser': 2 } }, wirkung: { tagebuch: 'Zwischendurch Wasser getrunken. Der Morgen dankt.', kater: -15 } },
  { wenn: { heute: { 'gastro-mahl': 2 } }, wirkung: { tagebuch: 'Zweimal ordentlich gegessen. Gute Grundlage.', kater: -10, erholung: 4 } },
  { wenn: { wert: { satt: 88 } }, wirkung: { tagebuch: 'Mit vollem Bauch geschlafen. Schlecht geträumt, vom Buffet.', erholung: -5 } },
];

export const sprueche = [
  { wenn: { heute: { 'gastro-drink': [3, 3] } }, sagt: ['Der dritte. Ab jetzt schwankt die Karte.'] },
  { wenn: { ort: ['nassau', 'nassau-tanit', 'beachouse'] }, wer: 'christian', sagt: ['Hier steht alles in Euro. Ich rechne. Mir wird schlecht.', 'Das ist kein Strandclub. Das ist ein Abwärtstrend.', 'All inclusive gilt bis zur Düne. Dahinter gilt der Markt.'] },
  { wenn: { ort: 'la-sal', zeit: ['07:00', '10:30'] }, wer: 'hildegard', sagt: ['Ich war um Viertel vor sechs hier. Wo warst du?', 'Nimm Obst. Nein, richtiges.'] },
  { wenn: { ort: ['bossa', 'shake-it', 'olivera'] }, wer: 'viktor', sagt: ['Die Bar steht halb im Wasser. Wer baut so etwas.'] },
  { wenn: { ort: 'xtra-time' }, wer: 'micha', sagt: ['Gibt es hier WLAN? Auf den Bildschirmen läuft nur Sport.', 'Den Fernseher da oben könnte ich flashen.'] },
  { wenn: { ort: ['la-sal', 'sa-prunera'] }, wer: 'ramona', sagt: ['Falls das Buffet nichts ist: Ich hab M&Ms dabei.'] },
  { wenn: { ort: 'first-wine' }, wer: 'christian', sagt: ['Goldenes Bändchen. Endlich Leute auf Augenhöhe.'] },
  { wenn: { ort: 'la-sal', zustand: 'pappsatt' }, wer: 'christian', sagt: ['Das Buffet ist bezahlt. Aufhören wäre Verlust.'] },
];

const B = BILD;
export const dinge = {
  'gastro-teller': { name: 'Teller', text: 'Vom Buffet. Bis zu fünf Sachen passen drauf. Gegessen wird am Tisch.', platz: 'hand', stapel: 1, bild: `${B}d-teller`, zeichne: { form: 'teller', farbe: '#E0634C' } },
  'gastro-kokosnuss': { name: 'Kokosnuss mit Strohhalm', text: 'Halb leer. Sieht trotzdem nach Urlaub aus.', platz: 'hand', stapel: 1, bild: `${B}g-kokos`, zeichne: { form: 'ball', farbe: '#8A5D36' } },
  'gastro-eimer': { name: 'Sangria-Eimer', text: 'Fünf Strohhalme. Solange du ihn trägst, trinkst du.', platz: 'hand', stapel: 1, bild: `${B}g-eimer`, zeichne: { form: 'eimer', farbe: '#B03B2B' } },
  'gastro-becher': { name: 'Becher zum Mitnehmen', text: 'Plastik. Hält bis zur Liege.', stapel: 3, bild: `${B}g-becher`, benutzen: { wirkung: { pegel: 16, laune: 3, sonne: -2, zaehle: 'gastro-drink', dauert: 10 }, sagt: 'Lauwarm. Trotzdem gut.' } },
  'gastro-eis': { name: 'Eis in der Waffel', text: 'Tropft schon.', stapel: 2, bild: `${B}e-eis`, benutzen: { wirkung: { satt: 6, 'gastro-zucker': 16, laune: 5, zustand: { 'gastro-kuehl': 30 }, dauert: 5 }, sagt: 'Kalt. Süß. Weg.' } },
  'gastro-doggybag': { name: 'Eingepackte Reste', text: 'Aus dem Il Palazzo. In Alufolie, als Schwan gefaltet.', stapel: 2, bild: `${B}d-doggybag`, benutzen: { wirkung: { satt: 24, 'gastro-saeure': 8, dauert: 15 }, sagt: 'Kalt schmeckt es ehrlicher.' } },
  'gastro-leihhose': { name: 'Leihhose', text: 'Größe 58. Für alle. Mit Gummizug und Geschichte.', platz: 'beine', tags: ['lange-hose'], stapel: 8, bild: `${B}d-leihhose`, zeichne: { form: 'hose', farbe: '#8A6A3E' } },
  'gastro-schirmchen': { name: 'Cocktailschirmchen', text: 'Hinterm Ohr getragen. Für Fortgeschrittene.', platz: 'kopf', tags: ['sonnenschutz'], schutz: { sonne: 0.9 }, stapel: 1, bild: `${B}d-schirmchen-icon`, zeichne: { bild: `${B}d-schirmchen` } },
  'gastro-bastelband': { name: 'Goldbändchen, gebastelt', text: 'Goldpapier, Kleber, Glitzer. Aus zwei Metern echt.', stapel: 1, bild: `${B}d-bastelband` },
  'gastro-tippzettel': { name: 'Tippzettel', text: 'Einsatz 300 Sats. Wert: zeigt sich nach dem Abpfiff.', stapel: 1, bild: `${B}d-tippzettel` },
  'gastro-beleg': { name: 'Beleg vom Strandclub', text: 'Lang. Sehr lang.', stapel: 3, bild: `${B}d-beleg`, benutzen: { bleibt: true, wirkung: { laune: -1 }, sagt: 'Gedeck. Service. Musikbeitrag. Unten steht: Danke.' } },
  'gastro-goldgabel': { name: 'Goldene Gabel', text: 'Für den vollen Buffet-Pass. Zum Essen zu schade.', stapel: 1, bild: `${B}d-goldgabel` },
};
