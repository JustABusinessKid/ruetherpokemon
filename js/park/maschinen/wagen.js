// Paket „maschinen“, Kinderwagenparkplatz vor der Information Maschinen: sechs Buchten mit Schild (Bild: ../bild/maschinen.js), Herr Bremser passt auf. An manchen Tagen ist
// ein Wagen weg: Die Mutter steht mit dem Kind auf dem Arm vor der Information, der Wagen irgendwo im Reich. Wer ihn findet, schiebt ihn zurück, durch Gassen voller Leute.
// Danach steht er in Bucht eins, bis die Suche zu Ende ist: Dann geht sie, und der Wagen geht mit (takt.js wagen).
import { rnd } from '../../ibiza/kern.js';
import { M, B, finde, wirke } from './hilfe.js';
import { ANKUNFT } from '../einzug/schritt.js';
import { H, wagen, BUCHTEN, BUCHT_FREI, BLAU, SUCHE, HIER } from './takt.js';

const WEG = M('schieben'), IM = 'park.info-ma';
// Das Ziel des Schiebens steht im Merker: erst die Information, und sobald die Gruppe bei den Buchten ist (hinlaufen, Bucht antippen, die Mutter ansprechen), das Reich selbst, also da.
const ZIEL = M('bucht'), abstellen = { flag: { [ZIEL]: 'park.maschinen' } };
export const VERSTECKE = [ // wo er heute steht, und was Herr Bremser dazu weiß
  { at: [215, 312], wo: 'in der Schlackengasse, vor dem Walzwerk', tipp: 'Einer hat ihn die Schlackengasse hinaufrollen sehen. Allein.' },
  { at: [286, 340], wo: 'in der Seitengasse bei der Turbinenhalle', tipp: 'Bei der Turbinenhalle, in der Seitengasse, steht etwas Blaues.' },
  { at: [260, 295], wo: 'am Anfang der Ventilgasse', tipp: 'Hinter der Schaltzentrale, wo die Ventile anfangen. Da ist es warm, da parken alle.' },
  { at: [224, 346], wo: 'in der Hinterhofgasse', tipp: 'Im Hinterhof. Da schieben Eltern hin, wenn sie glauben, das sei eine Abkürzung.' }];
export const versteck = L => VERSTECKE[Math.floor(rnd(L.tag, 61, H) * VERSTECKE.length)];
const BILD = B(`kinderwagen-${BLAU}`), gesucht = k => k.s.flags[M('wagen-da')] !== k.l.tag, schiebt = k => !!k.s.flags[M('schiebt')];

const mutter = { id: M('mutter'), name: 'Mutter ohne Wagen', bild: B('f-mutter'), tags: ['gast'],
  tag: [{ von: '05:30', weg: true }, { von: '09:30', ort: IM, at: [257, 349], tut: 'sucht ihren Kinderwagen', wenn: { ereignis: SUCHE } }, { von: '09:30', weg: true }, { von: '20:00', weg: true }],
  nah: [{ wenn: k => gesucht(k) && !schiebt(k), r: 7, sagt: 'Entschuldigung! Haben Sie einen blauen Kinderwagen gesehen?', einmal: 'besuch' }, { wenn: k => !gesucht(k), r: 5, sagt: 'Er schläft! Endlich!', einmal: 'tag' }],
  rede: [
    { wenn: k => !gesucht(k), sagt: ['Er schläft. Reden Sie bitte leise. Am besten gar nicht.', 'Zwölf Kilo auf dem Arm. Zwei Stunden. Sie sind ein Engel.'] },
    { wenn: schiebt, sagt: 'Da ist er ja! Bucht eins, da vorn links, die ist frei.', wahl: [{ text: 'Wagen hinstellen', wirkung: abstellen }] },
    { sagt: 'Blau, drei Räder gut, eins quietscht. Ich war nur kurz am Dampf gucken, und weg war er.', wahl: [
      { text: 'Wir suchen ihn', sagt: k => `Danke. Der Herr mit der Mütze sagt: ${versteck(k.l).tipp}`, wirkung: k => wirke({ flag: { [M('sucht')]: k.l.tag }, tagebuch: `Kinderwagen gesucht, blau. ${versteck(k.l).tipp}` }, k) }, { text: 'Tut uns leid' }] }] };
const bremser = { id: M('bremser'), name: 'Herr Bremser', zeigName: true, bild: B('f-bremse'), tags: ['personal', M('personal')],
  tag: [{ von: '05:30', weg: true }, { von: '09:00', ort: IM, at: [250, 351], tut: 'richtet Kinderwagen aus' }, { von: '20:10', weg: true }],
  nah: [{ wenn: schiebt, r: 7, sagt: 'Langsam. Langsam! Bucht eins.', einmal: 'besuch' }, { wenn: k => !schiebt(k), r: 4, sagt: 'Bremse fest?', einmal: 'besuch' }],
  rede: [
    { wenn: [{ ereignis: SUCHE }, gesucht], sagt: k => `Die blaue von vorhin. ${versteck(k.l).tipp} Ich darf hier nicht weg, sonst rollen die anderen auch los.` },
    { sagt: k => { const n = BUCHTEN.filter((_, i) => wagen(k.l, i, k.s) > 0).length; return `${n === 1 ? 'Ein Wagen steht' : `${n} Wagen stehen`} hier, alle mit Bremse. Achterbahn ohne Wagen, Wagen ohne Achterbahn, so ist die Regel.`; }, wahl: [
      { text: 'Was kostet das Parken?', sagt: 'Nichts. Was weg ist, kostet Nerven. Drinnen in der Information gibt es Pflaster und Regenponchos, auch umsonst.', wirkung: { kennt: [IM] } }, { text: 'Bleibt mal einer stehen?', sagt: 'Jeden Abend einer. Zum Schluss sehe ich noch mal hin, dann gehe ich. Hinschauen darf dann jeder.' }, { text: 'Gute Schicht' }] }] };

const suche = k => gesucht(k) && !schiebt(k);
export default {
  figuren: [mutter, bremser],
  punkte: [{ id: M('bucht-1'), karte: 'park', at: BUCHT_FREI.map(Math.floor), name: 'Freie Bucht', bild: BILD, wenn: schiebt, tun: { wirkung: abstellen } }, ...VERSTECKE.map((v, i) => ({ id: M(`wagen-${i + 1}`), karte: 'park', at: v.at, name: 'Blauer Kinderwagen', bild: BILD, wenn: [{ ereignis: SUCHE }, suche, k => versteck(k.l) === v], tun: { aktivitaet: WEG } }))],
  aktivitaeten: { [WEG]: { form: 'weg', name: 'Kinderwagen zurückschieben', text: 'Blau, leer, Bremse locker. Er gehört vor die Information Maschinen, in Bucht eins. Den goldenen Spuren nach.', knopf: 'Schieben', start: { flag: { [M('schiebt')]: true, [ZIEL]: IM, 'ziel-ort': IM }, kennt: [IM], loese: { [SUCHE]: 120 } /* solange jemand schiebt, wartet sie */, ton: [{ f: 1400, f2: 1700, type: 'sine', t: 0.15, g: 0.06 }], zaehle: M('geschoben') }, ziel: `@${ZIEL}`, tempo: 0.8, // Merker schiebt: die Bildschicht malt ihn vor der Gruppe
    geschafft: [{ wirkung: { flagWeg: [M('schiebt'), 'ziel-ort'], sats: 700, laune: 6, ruf: { personal: 2 }, effekt: { art: 'jubelt', ort: IM, r: 8 }, tagebuch: 'Den blauen Kinderwagen zurückgeschoben. Er quietscht hinten links.' } }, { wirkung: k => { k.s.flags[M('wagen-da')] = k.l.tag; wirke({ loese: { [SUCHE]: 45 } }, k); } }, { wirkung: finde('wagen') }], geschafftText: 'Bucht eins, Bremse fest. Das Kind liegt drin, bevor jemand „danke“ sagen kann. Es schläft sofort.',
    abbruch: { flagWeg: [M('schiebt'), 'ziel-ort'], sagt: 'Ihr stellt den Wagen ab. Er rollt dahin zurück, wo er hergekommen ist.' } } },
  ereignisse: [{ id: SUCHE, name: 'Kinderwagen gesucht', text: 'Durchsage der Information Maschinen: Ein blauer Kinderwagen wird vermisst. Ohne Kind.', chance: 0.55, von: ['09:45', '16:30'], dauer: 170, wenn: { nicht: { ereignis: [ANKUNFT, 'einzug-suite', 'einzug-leitstand'] } } /* nicht in Übergabe und Einzug hinein */, tagebuch: 'Bei der Information Maschinen fehlt ein Kinderwagen, blau.' }],
  minute(k) { if (schiebt(k) && HIER.x != null && BUCHTEN.some(([x, y]) => Math.hypot(HIER.x - x, HIER.y - y) < 4)) wirke(abstellen, k); },
};
