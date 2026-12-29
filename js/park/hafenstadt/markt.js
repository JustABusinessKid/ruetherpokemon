// Park-Welt, Paket „hafenstadt“: der Markt am Ostkai (10 bis 18 Uhr, vier Schirme): Fischfrau, Seiler, Kartenzeichnerin, Laternenmacher. Was sie verkaufen, wird im Hafen gebraucht:
// Hering (Möwen, Kater, Robbe, eine sehr kleine Tür), Tau (Netz, Dingi), Seekarte (das nächste Kreuz im Hafenbuch), Laterne (für die Hand). Alles kommt auf den Eigentümerzettel.
import { wirke } from '../../ibiza/kern.js';
import { H, MARKT, WINTER, TRACHT, davor, fuettere, w } from './hilfe.js';
import { FUNDE, BUCH, fund } from './funde.js';

const GEWITTER = { wetter: 'gewitter' }, STEHT = { fisch: [205, 203], tau: [203, 208], karte: [201, 214], laterne: [197, 217] }; // links neben dem Tisch
export const ereignis = { id: MARKT, name: 'Markt am Ostkai', um: '10:00', dauer: 480, ort: 'park.hafenbecken', wenn: { nicht: GEWITTER }, grund: 'Gewitter' };
const haendler = (id, name, wann, look, rest) => ({ id: H(id), name, zeigName: true, versatz: 0, tags: ['personal', 'haendler'], look, vor: davor(['park', STEHT[wann], STEHT[wann].map(q => q + 2)]),
  tag: [{ von: '05:30', weg: true }, { von: '09:15', ort: 'park-markthalle.stehtische', platz: 'sitz', tut: 'trinkt noch einen Kaffee' }, { von: '09:35', ort: 'park.hafenbecken', at: STEHT[wann], wenn: { nicht: { eins: [GEWITTER, { ereignis: WINTER }] } }, tut: 'baut den Stand auf' } /* um zehn steht jeder schon da */, { von: '18:00', ort: 'park-hafenkneipe.gastraum', platz: 'sitz', tut: 'zählt die Einnahmen' }, { von: '20:30', weg: true },
    { von: '05:30', vorrang: true, wenn: { ereignis: MARKT }, ort: 'park.hafenbecken', at: [STEHT[wann]], tut: 'verkauft' }], ...rest });
const kaufen = (karte, text = 'Was gibt es?') => ({ text, wenn: { ereignis: MARKT }, zeige: 'immer', sperre: 'Der Stand ist gerade zu.', tun: { karte: H(karte) } });
const feierabend = sagt => ({ wenn: { nicht: { ereignis: MARKT } }, sagt });

// Die nächste Stelle, die noch nicht im Hafenbuch steht: Hinweis lesen, Weg zeigen
export const offen = k => FUNDE.filter(F => k.s.alben[BUCH]?.[H(`e-${F.id}`)] == null);
export function kreuz(k) { const F = offen(k)[0]; if (!F) return k.meld.push({ art: 'text', text: 'Kein Kreuz mehr frei. Die Karte ist voll, der Hafen auch.' }); wirke({ flag: { 'ziel-ort': H(`f-${F.id}`) }, kennt: F.wo, sagt: `Ein Kreuz auf der Karte. ${F.buch[2]}` }, k); }

export const figuren = [
  haendler('fischfrau', 'Telse vom Fischstand', 'fisch', { ...TRACHT('#2E8FB0', ['#2E8FB0', '#7CC0D6']), haar: '#C98A3C', kurz: false, hand: 'eimer', handFarbe: '#9FB4C0' }, {
    nah: [{ wenn: { ereignis: MARKT }, r: 3.5, einmal: 'tag', sagt: ['Hering! Frisch von heute! Also, seit heute!', 'Hering! Er guckt euch schon an!', 'Zwei Hering, ein Preis! Der Preis ist für einen!'] }],
    rede: [feierabend('Feierabend. Wenn jetzt noch einer Hering sagt, schrei ich.'), { sagt: ['Hering, Rollmops, Krabben. Die Möwen nehmen Hering. Die Ratte auch, aber sie zahlt.', 'Der Kater da? Der arbeitet hier. Er prüft die Ware. Er war noch nie zufrieden.', 'Frisch? Der Fisch hat mich heute Morgen gegrüßt.'], wahl: [kaufen('fischstand'),
      { text: 'Einen Hering in die Luft halten', wenn: { hat: H('hering') }, zeige: 'immer', sperre: 'Dafür bräuchtet ihr einen Hering in der Hand.', kostet: { [H('hering')]: 1 }, wirkung: w(fund('moewen'), fuettere(203.5, 201.5), { laune: 8, tagebuch: 'Einen Hering in die Luft gehalten. Danach war er weg, und neun Möwen waren da.' }, { effekt: { art: 'ruft', gruppe: true, text: 'WEG DA! DAS IST UNSERER!' } }), sagt: 'Eine Sekunde lang passiert nichts. Dann sind es neun. Der Hering ist weg, die Mütze auch, die Mütze kommt zurück. Telse filmt.' },
      { text: 'Krabben, sind die gepult?', sagt: '„Von wem denn, von dir?“ Sie drückt euch eine Schüssel in die Hand. Ihr pult. Ihr wisst nicht, wie das passiert ist.', wenn: { einmal: H('pulen') }, wirkung: { einmal: H('pulen'), dauert: 10, laune: 4, satt: 6, ruf: { personal: 3 } } }] }] }),
  haendler('seiler', 'Knut, Seiler', 'tau', { ...TRACHT('#8A6434', ['#8A6434', '#B08A54']), haar: '#D8D2C4', kurz: true }, {
    nah: [{ wenn: { ereignis: MARKT }, r: 3.5, einmal: 'tag', sagt: ['Tau. Hält.', 'Seil. Auch gut.'] }],
    rede: [feierabend('Knoten auf, Tag zu.'), { sagt: ['Tau, geschlagen. Drei Stränge, vier Hände Wartezeit. Hält, bis es nicht mehr hält. Das ist lange.', 'In der Netzmachergasse hängt ein Loch mit etwas Netz drumherum. Ich sag nur.'], wahl: [kaufen('seilstand'),
      { text: 'Zeig uns einen Knoten.', wenn: { einmal: H('knoten') }, chance: { basis: 0.5, zustand: { betrunken: -0.4 } }, wirkung: { einmal: H('knoten') }, gut: { sagt: 'Ein Palstek. Beim dritten Mal hält er. Knut zieht dran, nickt, zieht noch mal. „Kannst bleiben.“', wirkung: { laune: 7, ruf: { personal: 3 } } }, schlecht: { sagt: 'Euer Daumen steckt mit drin. Knut braucht zwei Minuten, um euch wieder vom Tisch zu lösen. Er spricht dabei kein Wort.', wirkung: { laune: 2 } } }] }] }),
  haendler('kartenfrau', 'Lene, Kartenzeichnerin', 'karte', { ...TRACHT('#3C6B4A', ['#3C6B4A', '#6E9C78']), haar: '#5A3A24', brille: true, kurz: false }, {
    nah: [{ wenn: { ereignis: MARKT }, r: 3.5, einmal: 'tag', sagt: ['Hier fehlt noch etwas auf meiner Karte. Ihr wart da schon, oder?', 'Seekarten! Mit Kreuzen! Die Kreuze stimmen meistens!'] }],
    rede: [feierabend('Die Tinte trocknet. Morgen ab zehn wieder.'), { wenn: k => offen(k).length === 0, sagt: 'Ihr habt alles gefunden. Alles. Ich zeichne euch als Legende ein. Unten rechts, neben dem Maßstab.', wirkung: k => { if (k.s.einmal[H('legende')] == null) wirke({ nie: H('legende'), laune: 10, ruf: { personal: 5 }, tagebuch: 'Lene hat uns als Legende in ihre Hafenkarte gezeichnet.' }, k); } },
      { sagt: k => `Ich zeichne den Hafen. ${offen(k).length} Stellen kennt ihr noch nicht, das sehe ich an den Schuhen.`, wahl: [kaufen('kartenstand'), { text: 'Einen Tipp, bitte.', wenn: { einmal: H('tipp') }, zeige: 'immer', sperre: 'Einer am Tag. Den Rest zeichnet sie nur auf Papier.', wirkung: w({ einmal: H('tipp') }, kreuz), sagt: 'Sie malt euch ein Kreuz auf den Handrücken.' }] }] }),
  haendler('laternenmacher', 'Momme, Laternenmacher', 'laterne', { ...TRACHT('#7A1E2E', ['#7A1E2E', '#B0505E']), haar: '#28282F' }, {
    nah: [{ wenn: { ereignis: MARKT }, r: 3.5, einmal: 'tag', sagt: ['Laternen! Bei Tag sieht man sie nicht! Darum ja!', 'Rot, grün, gelb! Backbord, Steuerbord, Kiosk!'] }],
    rede: [feierabend('Jetzt wäre die beste Zeit für Laternen. Und jetzt hab ich zu. So ist das.'), { sagt: ['Eine Laterne ist ein kleines Haus für ein Licht. Mehr kann man über Laternen nicht sagen. Ich rede seit dreißig Jahren darüber.', 'Um fünf geht Fiete los und zündet die Gassen an. Lauft mal mit.'], wahl: [kaufen('laternenstand'), { text: 'Mitten am Tag eine anmachen?', sagt: 'Er macht sie an. Man sieht nichts. „Seht ihr?“, sagt er. Ihr seht nichts.', wirkung: { laune: 3 } }] }] }),
];
const po = (id, name, euro, text, mehr) => ({ id: H(id), name, euro, text, ohneEintrag: true, ...mehr });
export const karten = {
  [H('fischstand')]: { name: 'Fischstand', ort: 'park.hafenbecken', zettel: 'auf den Zettel', nurEuro: true, wo: 'Markt am Ostkai', stueck: true, warte: 0, art: 'markt', text: 'Alles schaut einen an. Auch der Rollmops, und der hat keine Augen.', posten: [
    po('p-hering', 'Hering am Stück', 2, 'Zum Mitnehmen. Hände weg von den Möwen, oder gerade nicht.', { wirkung: { gib: { [H('hering')]: 1 } }, sagt: 'In Zeitung gewickelt. Drei Möwen lesen mit.' }),
    po('p-rollmops', 'Rollmops', 3, 'Das ehrlichste Frühstück nach einem unehrlichen Abend.', { wirkung: { satt: 9, kater: -20, laune: 2 }, sagt: 'Es zieht euch alles zusammen, auch die Gedanken.' }),
    po('p-krabben', 'Krabben, gepult', 9, 'Gepult von jemandem, der nur kurz gefragt hat.', { wirkung: { satt: 22, laune: 6 }, sagt: 'Süß, salzig, weg.' })] },
  [H('seilstand')]: { name: 'Seilerei Knut', ort: 'park.hafenbecken', zettel: 'auf den Zettel', nurEuro: true, wo: 'Markt am Ostkai', stueck: true, warte: 0, art: 'markt', text: 'Vom Schnürsenkel bis zum Festmacher. Dazwischen nichts.', posten: [
    po('p-tau', 'Tau, vier Meter', 6, 'Zum Festmachen, Flicken und Ziehen.', { wirkung: { gib: { [H('tau')]: 1 } }, sagt: 'Aufgerollt wie eine schlafende Schlange.' }),
    po('p-senkel', 'Schnürsenkel, geteert', 3, 'Reißen nie. Gehen auch nie wieder auf.', { wirkung: { laune: 4, ruf: { personal: 1 } }, sagt: 'Die Schuhe sitzen jetzt. Für immer.' })] },
  [H('kartenstand')]: { name: 'Seekarten von Lene', ort: 'park.hafenbecken', zettel: 'auf den Zettel', nurEuro: true, wo: 'Markt am Ostkai', stueck: true, warte: 0, art: 'markt', text: 'Handgezeichnet. Der Maßstab ist eine Frage der Laune.', posten: [
    po('p-seekarte', 'Seekarte der Hafenstadt', 8, 'Zeigt immer die nächste Stelle, die ihr noch nicht kennt.', { wenn: k => !k.s.tasche[H('seekarte')], sperre: 'Ihr habt schon eine. Sie rollt sich gerade in der Tasche auf.', wirkung: { gib: { [H('seekarte')]: 1 } }, sagt: 'Zusammengerollt, mit Band. In der Tasche auf „Kreuz suchen“ tippen.' }),
    po('p-postkarte', 'Postkarte „Gruß vom Kai“', 2, 'Eine Möwe, ein Turm, viel Himmel.', { wirkung: { laune: 3, tagebuch: 'Eine Postkarte aus der Hafenstadt geschrieben: „Wetter gut, Fisch schaut.“' }, sagt: 'Ihr schreibt sie sofort und werft sie in einen Kasten. Es war ein Vogelhaus.' })] },
  [H('laternenstand')]: { name: 'Laternen von Momme', ort: 'park.hafenbecken', zettel: 'auf den Zettel', nurEuro: true, wo: 'Markt am Ostkai', stueck: true, warte: 0, art: 'markt', text: 'Vier Farben. Sie leuchten alle gelb.', posten: [
    po('p-laterne', 'Handlaterne', 14, 'Messing und Glas. Für die Hand.', { wirkung: { gib: { [H('laterne')]: 1 }, trage: H('laterne') }, sagt: 'Warm, schwer, sofort feierlich.' })] },
};
export const dinge = {
  [H('hering')]: { name: 'Hering', stapel: 6, bild: 'park/hafenstadt/hering', text: 'In Zeitung gewickelt. Für Möwen, Kater, Robbe und eine sehr kleine Tür.', benutzen: { text: 'Selbst essen', wirkung: { satt: 7, laune: -1 }, sagt: 'Roh, am Schwanz gehalten, Kopf in den Nacken. Zwei Leute filmen.' } },
  [H('tau')]: { name: 'Tau', stapel: 4, bild: 'park/hafenstadt/tau', text: 'Vier Meter, dreifach geschlagen. Zum Flicken und Festmachen.' },
  [H('seekarte')]: { name: 'Seekarte der Hafenstadt', stapel: 1, bild: 'park/hafenstadt/seekarte', text: 'Zeigt die nächste Stelle im Hafen, die ihr noch nicht kennt.', benutzen: { text: 'Kreuz suchen', wirkung: kreuz, bleibt: true } },
  [H('laterne')]: { name: 'Handlaterne', stapel: 5, bild: 'park/hafenstadt/laterne', platz: 'hand', zeichne: { form: 'lampe', farbe: '#F2C94C' }, text: 'Leuchtet warm. Fiete nickt, wenn er sie sieht.' },
};
