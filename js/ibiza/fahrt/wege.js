// Ibiza-Welt, Paket „fahrt“, Punkt 14: Zu jedem Ziel ein offizieller und ein dämlicher Weg. Die Tabelle ist die Quelle für die Sammlung „Schleichwege“, für das Gekritzel
// vor Ort und für docs/ibiza/fahrt.md. Hier stehen auch zwei Wege, die keine eigene Datei brauchen: Rankgitter zum First/Wine und schiffbrüchig in den Strandclub.
import { wirke, gilt } from '../kern.js';
import { erreichbar } from '../entdecken/hilfen.js';
import { WEGE, FLUCHT, weg, abgehaengt, flucht } from './hilfe.js';
import { aussicht } from './klettern.js';

const vergeben = new Set();
function bei(karte, x, y) { // nächstes erreichbares Feld (Türen und eigene Zettel ausgenommen)
  const N = erreichbar(karte); let best = null, d = 9;
  for (let b = y - 6; b <= y + 6; b++) for (let a = x - 6; a <= x + 6; a++) { const e = Math.hypot(a - x, b - y); if (e < d && N.frei(a, b) && !vergeben.has(`${karte}:${a},${b}`)) { best = [a, b]; d = e; } }
  vergeben.add(`${karte}:${best}`); return { karte, at: best };
}
// id = Eintrag fahrt-w-<id> · zettel = wo der Hinweis klebt · kritzel = was darauf steht
const W = (id, ziel, offiziell, daemlich, risiko, reiz, zettel, kritzel) => ({ id, ziel, offiziell, daemlich, risiko, reiz, zettel, kritzel });
export const TABELLE = [
  W('zimmer', 'Eigenes Zimmer', 'Zimmerkarte, sonst Ersatz an der Rezeption', 'Regenrinne am Flügel 3000 hinauf, dann Balkon für Balkon', 'Busch, Pool oder Frau Stamm', 'Die Karte darf im Safe bleiben', ['out', 74, 116], 'Karte weg? Regenrinne, linke Ecke. Hält. Gruß, 3104'),
  W('fremd', 'Fremde Zimmer', 'gar nicht: Die Karte passt nur ins eigene', 'Außen hoch (Palme, Segel, Rinne, Gitter) und am Geländer entlang', 'Bewohner, die sich erinnern; Einbruch steht in der Akte', 'Vierzig Balkone, jedes Zimmer anders', ['out', 60, 73], 'Die Palme lehnt sich an 2102. Sie meint es ernst.'),
  W('dach', 'Dach der Lobby', '10 bis 11:30 und 14 bis 18 Uhr über das Treppenhaus', 'Lüftung: an der großen Kreuzung der frischen Luft nach', 'Stecken bleiben, staubig ankommen', 'Der einzige Weg hinauf nach 18 Uhr', ['lobby-palace', 25, 5], 'Dach zu? Dem Wind nach. Gitter hinten an der Wand.'),
  W('kueche', 'Küche', 'Am Herd vorbei darf nur, wer geduldet ist oder Kittel trägt', 'Lüftung Richtung Knoblauch, oder im Wäschewagen', 'Doña Carmen hat einen Löffel', 'Ankommen, wo die Kroketten sind', ['la-sal', 18, 6], 'Die Küche riecht man im Schacht zuerst. Links halten.'),
  W('personal', 'Personalbereich', 'Kittel, Einladung oder Führung', 'Wäscherutsche im Flur der Flügel 2000, 3000, 4000 und 7000', 'Landung vor Montse', 'Huiii', ['wing-3000', 24, 15], '„Nur Wäsche“ ist ein Vorschlag. Huiii!'),
  W('waesche', 'Durch alle bewachten Türen', 'Jede einzeln, mit Grund', 'Im Wäschewagen, selbst gerollt oder von Montse geschoben', 'Jemand hebt den Deckel', 'Man liegt weich und keiner schaut', ['personal', 20, 12], 'Wagen zwei ist groß genug. Ich habe geschlafen. — H.'),
  W('wine', 'First/Wine (Goldbereich)', 'Goldenes Bändchen, 18:30 bis 23:30, dienstags zu', 'Rankgitter an der Seite der Terrasse hinauf', 'Dornen, und der Kellner zählt Gäste', 'Ein Glas, das keiner auf der Liste hat', ['out', 155, 125], 'Gold trägt man am Arm. Oder man nimmt die Rosen.'),
  W('theater', 'The Stage, hinter der Bühne', 'Zur Probe mitmachen, wenn das Animationsteam fragt', 'Lüftung nach Osten, bis jemand singt', 'Auftritt ohne Text', 'Man kennt das Programm vor allen anderen', ['out', 90, 73], 'Wer hinten rauskommt, muss nicht vorn klatschen.'),
  W('spa', 'Spa', '8 bis 21 Uhr durch die Tür, nüchtern', 'Lüftung nach Osten, Eukalyptus', 'Staub im Ruheraum fällt auf', 'Nachts ganz allein', ['out', 119, 44], 'Eukalyptus zieht nach oben. Ihr müsst nach unten.'),
  W('gym', 'Fitnessraum', '6 bis 22 Uhr', 'Lüftung nach Osten, Eisen auf Eisen', 'Viktor passt danach noch schlechter', 'Alle Geräte frei', ['out', 112, 52], 'Nach zehn ist keiner da. Außer durch die Decke.'),
  W('kongress', 'Kongresszentrum', '8 bis 20 Uhr, Namensschild hilft', 'Lüftung nach Osten, Kaffee und Teppich', 'Man wird für einen Redner gehalten', 'Kekse ohne Anmeldung', ['out', 97, 106], 'Kekse Saal 2. Eingang Decke.'),
  W('lasal', 'La Sal nach Küchenschluss', '7 bis 10:30, 13 bis 15, 18:30 bis 21:30', 'Lüftung nach Westen, Teller klappern', 'Das Buffet ist abgedeckt, der Koch nicht', 'Reis und Gefrierbeutel rund um die Uhr', ['out', 55, 47], 'Zu? Die Küchennische hat ein Gitter. Von oben.'),
  W('xtra', 'Xtra Time am Vormittag', '5:30 bis 7 und ab 12 Uhr', 'Lüftung nach Westen, dem Torjubel nach', 'Drei Leute schauen Curling und wollen nicht gestört werden', 'Der beste Platz ist frei', ['out', 69, 80], 'Vor zwölf hilft nur das Gitter.'),
  W('kids', 'Kinderclub', '8:45 bis 19:15, zu groß ist zu groß', 'Lüftung nach Osten oder Montses Wäschewagen', 'Knete', 'Kinder verraten nichts', ['out', 130, 62], 'Zu groß für die Tür? Der Wäschewagen hat keine Größe.'),
  W('nassau', 'Strandclub Nassau', '11 bis 0:30 durch die Tür, am Türsteher vorbei', 'Vom Meer her, tropfnass, als Schiffbrüchige', 'Man muss wirklich nass sein', 'Decke, Getränk, Mitgefühl', ['out', 192, 178], 'Wer aus dem Meer kommt, steht nicht auf der Liste. Wer untergeht, auch nicht.'),
  W('insel', 'Insel im ovalen Pool', 'Überfahrt beim Poolboy, 10 bis 18 Uhr, 40 Sats', 'Hinschwimmen', 'Alles in den Taschen wird nass', 'Der Herr mit der Zeitung, und keiner findet einen', ['out', 74, 125], 'Er sagt, er holt Wasser. Seit Dienstag.'),
  W('pool', 'Mitten im Pool', 'Vom Beckenrand, mit Badesachen, vor 21 Uhr', 'Mit dem Golfwagen, geradeaus', 'Der Mitfahrer, die Bergung, das Schild', 'Es gibt danach ein Schild', ['out', 42, 96], 'Hier fehlt ein Geländer. Ich sage es nur.'),
  W('boot', 'Aufs Meer', 'Boot bei Pepe mieten, mit Pfand', 'In Juttas und Bernds Tretboot umsteigen', 'Pepe rechnet nach. Am nächsten Tag', 'Bernd blüht auf', ['out', 105, 189], 'Mieten kostet. Mitfahren kostet später.'),
];
export const hinweis = z => `Offiziell: ${z.offiziell}. Dämlich: ${z.daemlich}.`;
const FLUCHTEN = [['wagen', 'Im Golfwagen', 'Der Golfwagen ist schneller als zu Fuß. Die Security hat auch einen.'], ['boot', 'Im Tretboot', 'Am Strand legt ab zehn ein Boot ab, in dem schon jemand sitzt.'], ['wasser', 'Schwimmend', 'Ins Wasser kommt keiner nach. Uniformen laufen ein.'], ['waesche', 'Als Bettwäsche', 'In der Wäscherei steht ein Wagen, in den man passt.'], ['roller', 'Auf dem Roller', 'An der Vorfahrt steht ein Roller. Stufen meiden.'], ['balkon', 'Über den Balkon', 'Regenrinnen sind für Regen. Und für euch.'], ['schacht', 'Durch die Lüftung', 'Ein Gitter genügt. Danach diskutiert die Security.'], ['fuss', 'Zu Fuß', 'Rennen, um die Ecke, stillstehen.']];
export const sammlungen = {
  [WEGE]: { name: 'Schleichwege', text: 'Zu jedem Ziel gibt es einen offiziellen Weg. Und den anderen.', eintraege: TABELLE.map(z => ({ id: `fahrt-w-${z.id}`, name: z.ziel, text: `${z.daemlich}. Lohn: ${z.reiz}.`, hinweis: hinweis(z), von: z.daemlich })),
    belohnung: [{ ab: 4, text: 'Vier Schleichwege: Die Security legt eine Karte an', wirkung: { sats: 300 } }, { ab: 10, text: 'Zehn Schleichwege: Rafa von der Technik nickt', wirkung: { sats: 800, ruf: { personal: 6 } } }, { alle: true, text: 'Alle Schleichwege: Man könnte euch beschäftigen', wirkung: { sats: 2000, flag: 'fahrt-alle-wege' } }] },
  [FLUCHT]: { name: 'Entkommen', text: 'Womit man davonkommt.', eintraege: FLUCHTEN.map(([id, name, h]) => ({ id: `fahrt-f-${id}`, name, text: 'Hat geklappt. Einmal reicht als Beweis.', hinweis: h, von: h })),
    belohnung: [{ ab: 3, text: 'Dreimal anders entkommen', wirkung: { sats: 300 } }, { alle: true, text: 'Auf jede Art entkommen: Der Sicherheitschef will ein Autogramm', wirkung: { sats: 1500, ruf: { personal: 4 } } }] },
};
const MITTEL = { 'fahrt-tretboot': 'boot', 'fahrt-schwimmen': 'wasser', 'fahrt-waeschewagen': 'waesche', 'fahrt-roller': 'roller' };
export const punkte = [
  ...TABELLE.map(z => ({ id: `fahrt-zettel-${z.id}`, ...bei(...z.zettel), name: 'Gekritzel', zeichen: 'lupe', art: 'geheim', geheim: true, ohneMerk: true, rede: [{ sagt: k => `Mit Filzstift an der Wand: „${z.kritzel}“${gilt({ gesammelt: { [WEGE]: `fahrt-w-${z.id}` } }, k) ? ' Darunter ein Haken. Der ist von euch.' : ''}`, wahl: [
    { text: 'Merken', wenn: { flag: { [`fahrt-z-${z.id}`]: false } }, sagt: `Notiert. ${hinweis(z)} Risiko: ${z.risiko}.`, wirkung: { flag: `fahrt-z-${z.id}`, tagebuch: `Schleichweg, ${z.ziel}. ${hinweis(z)}` } }, { text: 'Weitergehen' }] }] })),
  { id: 'fahrt-ranken', ...bei('out', 158, 126), name: 'Rankgitter mit Rosen', zeichen: 'hand', jagd: true, ohneMerk: true, rede: [{ sagt: 'Rosen bis zum Fenster vom First/Wine. Oben klirren Gläser, unten nur ihr.', wahl: [
    { text: 'Hinaufklettern', wirkung: k => { if (k.rng() < aussicht(k, 0.5)) { abgehaengt(k, 'balkon'); wirke({ versetze: { ort: 'first-wine.wine', platz: 'tisch', i: 3 }, laune: 5, zaehle: 'fahrt-ranken', sagt: gilt({ zeit: ['18:30', '23:30'], nicht: { tag: 'di' } }, k) ? 'Durchs Fenster, an den Tisch. Der Kellner zählt noch mal. Dann bringt er ein Glas mehr.' : 'Durchs Fenster. Keiner da. Auf dem Tisch steht ein Glas, halb voll, ganz allein.', pegel: 6, tagebuch: 'Über die Rosen ins First/Wine. Ohne Gold.' }, k); weg(k, 'wine'); } else wirke({ zustand: { 'fahrt-blaetter': 60 }, laune: -1, ton: 'hit', sagt: 'Rosen haben eine Meinung zu Hosen. Ihr sitzt im Beet.' }, k); } },
    { text: 'An den Rosen riechen', sagt: 'Rosen. Und Knoblauch, von oben.', wirkung: { laune: 1 } }, { text: 'Weitergehen' }] }] },
  { id: 'fahrt-schiffbruch', ...bei('out', 195, 183), name: 'Treibholz vor dem Nassau', zeichen: 'tropfen', jagd: true, ohneMerk: true, rede: [
    { wenn: { wert: { nass: 40 } }, sagt: 'Ihr tropft. Der Türsteher schaut herüber. Ein guter Moment, um zu husten.', wahl: [{ text: '„Wir sind gekentert!“', chance: { kunst: 'mitleid', basis: 0.6 }, gut: { sagt: 'Zwei Decken, zwei Gläser, kein Eintritt. „Die Armen“, sagt jemand an der Bar.', wirkung: k => { abgehaengt(k, 'wasser'); wirke({ versetze: { ort: 'nassau.terrasse' }, nass: -50, erholung: 6, laune: 6, pegel: 6, zaehle: 'fahrt-schiffbruch', tagebuch: 'Als Schiffbrüchige ins Nassau. Mit Decke.' }, k); weg(k, 'nassau'); } }, schlecht: { sagt: '„Sie sind gestern schon gekentert.“ Er hält euch die Tür auf. Von außen.', wirkung: { laune: -1 } } }, { text: 'Weitertropfen' }] },
    { sagt: 'Ein Stück Treibholz, sehr dekorativ. Der Strandclub lässt nur Leute mit trockenem Hemd oder mit einer sehr nassen Geschichte hinein.', wahl: [{ text: 'Erst ins Meer', sagt: 'Drei Schritte nach Süden wird es nass.' }, { text: 'Weitergehen' }] }] },
  { id: 'fahrt-brandung', ...bei('out', 194, 191), name: 'Meer vor dem Nassau: ins Wasser', zeichen: 'tropfen', jagd: true, ohneMerk: true, wenn: { fahrzeug: false, nicht: { wetter: 'flut' } }, rede: [{ sagt: 'Das Wasser ist warm. Der Strandclub schaut zu.', wahl: [{ text: 'Hineinspringen und schwimmen', wenn: { nicht: { zustand: 'voll' } }, zeige: 'immer', sperre: 'Nicht mit dem Pegel. Erst etwas essen, dann schwimmen.', wirkung: { steig: 'fahrt-schwimmen' } }, { text: 'Trocken bleiben' }] }] },
];
export const on = {
  // Womit man entkommen ist: das Mittel, das abgehängt hat, sonst das Fahrzeug, sonst die Füße
  entkommen(k) { const art = flucht.art || (k.s.in?.startsWith('fahrt-golfwagen') ? 'wagen' : MITTEL[k.s.in]) || (k.s.in ? null : 'fuss'); flucht.art = null; if (art) wirke({ sammle: { [FLUCHT]: `fahrt-f-${art}` }, zaehle: 'fahrt-entkommen' }, k); },
  gefasst() { flucht.art = null; },
};
