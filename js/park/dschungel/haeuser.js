// Park-Welt, Paket „dschungel“: die beiden Häuser, die kein anderes Paket hat. Information Dschungel: Juna hat ihren Vater verloren, jeden Tag, jedes Mal woanders.
// Pyramide, Vorhalle und Galerie: Eine der vier Ahnenstatuen dreht nachts den Kopf (jede Nacht eine andere), die Sphinx stellt jeden Tag eine Frage
import { schlange, offen } from '../simwelt.js';
import { tagZu, heute, gestern, steht, DA } from './gemein.js';

const I = 'park-info-ds', G = 'park-pyramide.galerie', A = 'dschungel-ahnen', da = id => ({ [A]: `dschungel-a-${id}` }), n = (k, z) => k.s.zaehler[`dschungel-${z}`] || 0;
const sucht = heute('dschungel-suche'), gefunden = heute('dschungel-papa');
const BAHNEN = [['inka', 'Die Rache der Inka', 'park.inka-station'], ['schweber', 'Der Schweber', 'park.schweber-station'], ['wildwasser', 'Die Wildwasserbahn', 'park.pyramide']];
/** Die kürzeste Schlange im Dschungel nach der Simulation: { name, ort, minuten }; läuft keine, der Schweber ohne Minuten */
export function kurz(k) { const l = BAHNEN.map(([id, name, ort]) => ({ name, ort, offen: offen(k, `bahnen-${id}`)?.offen, minuten: schlange(k, `bahnen-${id}`)?.minuten })).filter(b => b.offen && b.minuten != null).sort((a, b) => a.minuten - b.minuten); return l[0] || { name: 'Der Schweber', ort: 'park.schweber-station', minuten: null }; }

// ---------- Die Ahnen in der Galerie ----------
const AHNEN = [
  ['baumeister', 'Ahne Setemheb, Baumeister', [9, 19], 'Ein Lautsprecher räuspert sich. „Ich habe diese Pyramide gebaut. Dreißigtausend Steine. Achtzig davon sind echt. Such.“', 'Einer der Steine neben ihm ist echt. Welcher, sagt er nicht.'],
  ['schreiber', 'Ahne Paneb, Schreiber', [13, 19], '„Ich habe alles aufgeschrieben. Die Bauzeit, die Kosten, die Verspätung. Die Rolle mit der Verspätung ist die lange.“', 'Die lange Rolle reicht bis zur Garderobe.'],
  ['waechter', 'Ahnin Merit, Wächterin', [39, 19], '„Ich bewache den Schatz. Der Schatz ist das Geländer. Bitte festhalten.“', 'Das Geländer ist nie gestohlen worden.'],
  ['koch', 'Ahne Hapu, Mundschenk', [43, 19], '„Unten ist die Bar. Das ist kein Geheimnis, das ist ein Hinweis.“', 'Die Treppe nach unten beginnt in der Vorhalle.'],
].map(([id, name, at, sagt, text], i) => ({ id, name, at, sagt, text, i }));
const dran = k => ((k.l.tag % 4) + 4) % 4; // welche letzte Nacht den Kopf gedreht hat
const wen = id => AHNEN.find(a => a.id === id).name.split(',')[0];
const RAETSEL = [
  ['Was fällt alle paar Minuten und freut sich?', 'Das Boot', ['Ein Wasserglas', 'Der Wechselkurs']], ['Wer trägt eine Mütze und kein Haar?', 'Die Laterne', ['Der Koch', 'Der Pilz']], ['Was ist umso größer, je mehr man davon wegnimmt?', 'Ein Loch', ['Der Hunger', 'Die Rechnung']], ['Wer steht den ganzen Tag und kommt trotzdem voran?', 'Die Schlange', ['Die Palme', 'Das Faultier']],
];
const frage = k => RAETSEL[((k.l.tag % RAETSEL.length) + RAETSEL.length) % RAETSEL.length];

export const HAUSLEUTE = [
  { id: 'dschungel-henni', name: 'Henni, Information', zeigName: true, tags: ['personal'], look: { haut: '#D9A478', haar: '#B4552F', hemd: '#7F9A5A', hose: '#5B4632', brille: true, hand: 'klemmbrett' }, tag: DA('08:45', '20:10', `${I}.information`, 'personal'),
    nah: [{ wenn: k => gefunden(k), r: 4, sagt: 'Vater eingetroffen. Alle vollzählig.', einmal: 'tag' }, { r: 3.5, sagt: ['Pflaster, Kabel, Poncho. Kostet alles nichts.', 'Zum Klo? Immer links.'], einmal: 'tag' }],
    rede: [{ sagt: 'Information Dschungel. Ich weiß, wo alles ist, außer meinem Kuli.', wahl: [
      { text: 'Wo ist es gerade leer?', sagt: k => { const b = kurz(k); return b.minuten == null ? `${b.name}. Da steht fast nie jemand, den findet nämlich keiner.` : b.minuten < 1 ? `${b.name}. Da steht gerade niemand. Lauft.` : `${b.name}. ${Math.round(b.minuten)} Minuten, weniger wird es heute nicht.`; }, wirkung: k => { k.s.flags['ziel-ort'] = kurz(k).ort; if (!k.s.kennt.includes(kurz(k).ort)) k.s.kennt.push(kurz(k).ort); } },
      { text: 'Regenponchos, bitte', wenn: k => !k.s.tasche['dschungel-poncho'], zeige: 'immer', sperre: 'Ihr habt schon welche. Der Regen wird davon nicht mehr.', sagt: 'Fünf Stück, mit Blattmuster. Im Dschungel sieht euch damit keiner mehr. Das ist schon vorgekommen.', wirkung: { gib: { 'dschungel-poncho': 5 }, trage: 'dschungel-poncho' } },
      { text: 'Ein Pflaster', wenn: { einmal: 'dschungel-pflaster' }, zeige: 'immer', sperre: 'Eins am Tag. Sonst seid ihr drüben in der Sanitätsstation richtig.', sagt: 'Mit Krokodil drauf. Hilft doppelt.', wirkung: { einmal: 'dschungel-pflaster', laune: 3 } },
      { text: 'Was ist das Zimmer nebenan?', sagt: k => (gefunden(k) ? 'Der Kinderwarteraum. Gerade sitzt da ein Vater und baut einen Turm. Das Kind hilft.' : 'Der Kinderwarteraum. Da wartet Juna. Nicht auf die Eltern: Der Vater ist weg. Ausgerufen wird bei uns keiner, das ist denen peinlich.') }] }] },
  { id: 'dschungel-juna', name: 'Juna, 7', zeigName: true, tags: ['gast'], bild: 'park/dschungel/juna', tag: DA('09:30', '18:30', `${I}.kinderwarteraum`, 'sitz'),
    nah: [{ wenn: k => gefunden(k), r: 4, sagt: 'Papa, das ist kein Turm. Das ist ein Haufen.', einmal: 'tag' }, { wenn: k => !sucht(k), r: 4.5, sagt: 'Ich hab meinen Papa verloren. Schon wieder.', einmal: 'tag' }, { r: 4, sagt: 'Habt ihr ihn?', einmal: 'besuch' }],
    rede: [
      { wenn: k => gefunden(k) && k.s.flags['dschungel-papa-dank'] !== k.l.tag, sagt: k => (n(k, 'vaeter') > 1 ? `Das ist jetzt das ${n(k, 'vaeter')}. Mal. Ich mach ihm morgen eine Schnur dran.` : 'Da ist er ja. Er hat gesagt, er war nie weg. Das sagen die alle.'), wirkung: [{ wirkung: tagZu('dschungel-papa-dank') }, { wirkung: { sats: 250, laune: 8, ton: 'win', effekt: { art: 'steigt', was: 'herz', n: 6 }, tagebuch: 'Einen Vater zurückgebracht. Das Kind war sehr geduldig mit ihm.' } }], wahl: [{ text: 'Pass gut auf ihn auf', sagt: 'Ich guck einmal weg, und zack.' }] },
      { wenn: k => gefunden(k), sagt: 'Heute lass ich ihn nicht mehr los.' },
      { wenn: k => sucht(k), sagt: k => `Papa ist ganz in Gelb, mit Kappe, und hält den Plan falsch rum. ${wohin(k).tipp}`, wahl: [{ text: 'Wir suchen weiter', wirkung: k => { k.s.flags['ziel-ort'] = wohin(k).weg; }, sagt: 'Nicht rufen. Dann versteckt er sich.' }] },
      { sagt: k => (gestern(k, 'dschungel-papa') ? 'Er ist wieder weg. Ich hab nur kurz aufs Klo gemusst.' : 'Ich hab meinen Papa verloren. Er wollte nur kurz auf den Plan gucken.'), wahl: [
        { text: 'Wir finden ihn', sagt: k => `Er ist ganz in Gelb, mit Kappe, und hält den Plan falsch rum. ${wohin(k).tipp}`, wirkung: k => { k.s.flags['dschungel-suche'] = k.l.tag; k.s.flags['ziel-ort'] = wohin(k).weg; } }, { text: 'Er kommt bestimmt', sagt: 'Letztes Mal waren da schon die Laternen an.' }] }] },
  { id: 'dschungel-pohl', name: 'Herr Pohl', tags: ['gast'], look: { haut: '#E8BE96', haar: '#5B4632', hemd: '#F2C94C', hut: 'kappe', hand: 'zeitung' }, tag: DA('09:30', '18:30', 'park.weg-tempelring', 'treff'),
    nah: [{ wenn: k => gefunden(k), r: 4, sagt: 'Ich war nie weg.', einmal: 'tag' }, { r: 4.5, sagt: ['Der Plan stimmt nicht.', 'Hier müsste ein Leuchtturm sein.', 'Norden ist oben. Wo ist oben?'], einmal: 'besuch' }],
    rede: [
      { wenn: k => gefunden(k), sagt: 'Ich habe nur kurz auf den Plan geguckt. Eine Stunde, höchstens.' },
      { sagt: 'Könnt ihr mal gucken? Laut Plan stehe ich im Hafen.', wahl: [
        { text: 'Juna wartet auf Sie', wenn: k => sucht(k), sagt: 'Juna! Die ist mir weggelaufen! Also, ich ihr. Wo? In der Information? Bin schon unterwegs.', wirkung: [{ wirkung: tagZu('dschungel-papa') }, { wirkung: { loese: { 'dschungel-papa-da': 600 }, zaehle: 'dschungel-vaeter', laune: 3, flag: { 'ziel-ort': I } } }] },
        { text: 'Den Plan umdrehen', sagt: 'Ach. Na, das ändert alles. Dann bin ich jetzt … woanders falsch.', wirkung: { laune: 2 } }, { text: 'Suchen Sie jemanden?', wenn: k => !sucht(k), sagt: 'Ich? Nein. Meine Tochter ist gleich hier. War sie. Eben noch. Wenn ihr sie seht: Sie sitzt immer in der Information.', wirkung: { flag: { 'ziel-ort': I }, kennt: I } }] }] },
  { id: 'dschungel-quast', name: 'Herr Quast, Aufseher', zeigName: true, tags: ['personal'], look: { haut: '#E8BE96', haar: '#B9B4AA', hemd: '#5B4632', hose: '#3A3048', hut: 'kappe', brille: true }, tag: DA('09:00', '20:00', G, 'sitz'),
    nah: [{ r: 4.5, sagt: ['Nicht anlehnen. Viertausend Jahre alt. Also seit März.', 'Hören Sie das Rumpeln? Das ist das Boot über Ihnen.', 'Ich habe nichts gesehen. Ich habe Rücken.'], einmal: 'tag' }],
    rede: [
      { wenn: k => k.s.flags['dschungel-ahne'] === k.l.tag, sagt: k => (n(k, 'ahnen') >= 3 ? 'Ich weiß es jetzt. Ilse, unsere Reinigung. Sie staubt jede Nacht eine ab und dreht ihr dabei den Kopf, damit sie auch mal was anderes sieht. Sagen Sie es keinem.' : 'Für heute ist das geklärt. Morgen dreht sich die nächste.') },
      { sagt: 'Vier Ahnen stehen in dieser Galerie. Eine Statue dreht nachts den Kopf, jede Nacht eine andere. Ich kann mich nicht bücken. Welche war es?', wahl: [
        ...AHNEN.map(a => ({ text: wen(a.id), wenn: { einmal: 'dschungel-ahnentipp' }, sagt: k => (dran(k) === a.i ? 'Tatsächlich. Verwischter Staub, frischer Kratzer. Sie haben ein Auge dafür.' : 'Nein. Die steht genau so da wie gestern. Morgen dürfen Sie noch mal.'), wirkung: [{ wirkung: { einmal: 'dschungel-ahnentipp' } }, { wenn: k => dran(k) === a.i, wirkung: tagZu('dschungel-ahne') }, { wenn: k => dran(k) === a.i, wirkung: { zaehle: 'dschungel-ahnen', sats: 150, laune: 4, ton: 'win' } }, { wenn: k => dran(k) !== a.i, wirkung: { ton: 'lose' } }] })),
        { text: 'Woran sieht man das?', sagt: 'Am Staub auf dem Sockel. Wo einer verwischt ist, war Bewegung. Links stehen zwei, rechts stehen zwei.' }, { text: 'Wir sehen nach' }] }] },
];
// Wo Herr Pohl heute steht (vier Stellen, nach dem Wochentag), und was seine Tochter dazu weiß
const WO = [
  { at: [340, 197], weg: 'park.weg-tempelring-3', tipp: 'Er wollte sehen, wie die Leute ins Wasser fallen.' }, { at: [310, 160], weg: 'park.weg-pfad-der-ahnen-5', tipp: 'Er wollte zu den Gondeln und hat nach oben geguckt.' },
  { at: [288, 185], weg: 'park.weg-schlucht-3', tipp: 'Er hat gesagt, hinter dem Camp ist es kürzer.' }, { at: [313, 178], weg: 'park.tempelplatz', tipp: 'Er wollte sich auf die Sonne stellen. Auf die am Boden.' }];
const wohin = k => WO[k.l.wt % 4], WOCHE = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'];
export const HAUSPLAETZE = [
  steht('dschungel-pohl', { ort: `${I}.kinderwarteraum`, at: [[4, 5]], wenn: { ereignis: 'dschungel-papa-da' }, tut: 'baut einen Turm' }, ...WO.map((w, i) => ({ ort: 'park.weg-tempelring', at: [w.at], wenn: { tag: WOCHE.filter((_, t) => t % 4 === i) }, tut: 'liest den Plan falsch herum' }))),
];
export const HAUSPUNKTE = [
  ...AHNEN.map(a => ({ id: `dschungel-ahne-${a.id}`, karte: 'park-pyramide', at: a.at, name: a.name, zeichen: 'lupe', rede: [{ sagt: k => `${a.name}. ${a.i < 2 ? 'Mit Schakalkopf, das trug man damals im Amt. ' : ''}${dran(k) === a.i ? 'Der Staub auf dem Sockel ist verwischt, und ein Kratzer ist frisch.' : 'Auf dem Sockel liegt gleichmäßig Staub.'}`, wahl: [
    { text: 'Zuhören', sagt: a.sagt, wirkung: { sammle: da(a.id), ton: [{ f: 70, f2: 58, type: 'sine', t: 0.9, g: 0.2 }] } }, { text: 'Weitergehen' }] }] })),
  { id: 'dschungel-sphinx', karte: 'park-pyramide', at: [18, 40], name: 'Sphinx', zeichen: 'frage', rede: [
    { wenn: k => k.s.flags['dschungel-raetsel'] === k.l.tag, sagt: 'Die Sphinx schweigt. Eine Frage am Tag, mehr war im Vertrag nicht drin.' },
    { sagt: k => `Die Sphinx bewegt den Mund, der Ton kommt etwas später. „${frage(k)[0]}“`, wahl: RAETSEL.flatMap((r, i) => [r[2][0], r[1], r[2][1]].map(t => ({ text: t, wenn: k => frage(k) === r, sagt: t === r[1] ? '„Richtig.“ Steinstaub rieselt. Sie hatte offenbar nicht damit gerechnet.' : '„Falsch.“ Sie klingt zufrieden. „Morgen eine neue.“',
      wirkung: [{ wirkung: tagZu('dschungel-raetsel') }, { wirkung: t === r[1] ? { sammle: da('sphinx'), sats: 100, laune: 4, ton: 'win' } : { laune: -1, ton: 'lose' } }] }))) }] },
];
export const AHNENALBUM = { name: 'Stimmen der Pyramide', text: 'Vier Ahnen und eine Sphinx. Alle reden, wenn man fragt.', eintraege: [...AHNEN.map(a => ({ id: `dschungel-a-${a.id}`, name: a.name, text: a.text, hinweis: `In der Galerie der Pyramide, ${a.i < 2 ? 'links' : 'rechts'} hinten.` })), { id: 'dschungel-a-sphinx', name: 'Die Sphinx', text: 'Sie hat verloren. Morgen fragt sie wieder.', hinweis: 'In der Vorhalle der Pyramide. Eine Frage am Tag, richtig beantworten.' }], belohnung: [{ alle: true, text: 'Alle fünf Stimmen', wirkung: { sats: 700, laune: 5 } }] };
export const HAUSKLANG = { 'park-pyramide.galerie': { klang: [{ rauschen: { laut: 0.1, tief: 260, welle: 0.05 } }] }, 'park-pyramide.vorhalle': { klang: [{ rauschen: { laut: 0.14, tief: 420, welle: 0.09 } }] } };
