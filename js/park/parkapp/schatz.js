// Park-Welt, Paket „parkapp“: die Schatzsuche. Start am Informationspunkt Hafen, sieben Siegel an versteckten Stellen, die Rätsel stehen in der App,
// die Belohnung gibt es am Fuß des Leuchtturms, mitten im Hafenbecken: Dort enden alle Wege, die „Hafenbecken“ oder „Leuchtturm“ heißen, und dort steht Tjark (KISTE). Merker parkapp-schatz: fehlt = nicht begonnen, 1 bis 7 = dieses Siegel ist dran, 8 = alle gefunden, 9 = abgeholt.
import { wirke } from '../../ibiza/kern.js';
import { stelleVon } from '../../ibiza/figuren.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { schreibt } from './chat.js';

export const M = 'parkapp-schatz', KISTE = 'park.leuchtturm';
export const stufe = k => k.s.flags[M] || 0;
const R = (ort, platz, was, i, raetsel, tipps, name, fund) => ({ ort, platz, was, i, raetsel, tipps, name, fund });
export const SIEGEL = [
  R('park-kontorhaus', 'geraet', 'globus', 0, 'Ich kenne jedes Meer und habe nie eins gesehen. Wer mich anstößt, dreht die Welt.', ['Im Hafen, dort, wo die Boote abgerechnet werden.', 'Im Kontorhaus steht ein Globus.'], 'Siegel des Kontors', 'Unter dem Südpol klebt ein Siegel aus rotem Wachs.'),
  R('park.schaltzentrale', 'treff', undefined, 0, 'Zwölf Meter hoch bin ich, immer in Bewegung, und trotzdem komme ich nie vom Fleck.', ['Im Reich der Maschinen, am Kesselplatz.', 'Das Schwungrad der Schaltzentrale. Davor nach unten schauen.'], 'Siegel des Schwungrads', 'Zwischen zwei Pflastersteinen steckt ein Siegel aus Messing.'),
  R('park.walzwerk', 'treff', undefined, 0, 'Ich heiße nach Arbeit und habe nie einen Tag gearbeitet. Ich bin nur schön von vorn.', ['Bei den Maschinen, ein Haus ohne Beruf.', 'Das Walzwerk ist reine Kulisse. An seiner Tür kleben Dinge.'], 'Siegel der Kulisse', 'Hinter einem losen Nietkopf: ein Siegel. Die Niete war aufgemalt.'),
  R('park-pyramide.galerie', 'geraet', 'amphoren', 0, 'Wir stehen seit Tausenden von Jahren in der Schlange, sind leer und beschweren uns nicht.', ['Im Dschungel, hinter dicken Mauern.', 'Die Amphoren auf der Galerie der Pyramide.'], 'Siegel der Pyramide', 'In der dritten Amphore: Sand, ein Kassenbon und ein Siegel.'),
  R('park.tempelpfad', 'treff', undefined, 0, 'Alle haben mich vergessen. Es führt aber ein beschilderter Weg zu mir.', ['Im Dschungel, abseits der Schlangen.', 'Der vergessene Tempel, mitten in den Ruinen.'], 'Siegel der Vergessenen', 'Im Mund eines steinernen Affen. Er hat nicht zugebissen.'),
  { ...R('park.weg-eisspalte', undefined, undefined, 0, 'Ich bin so schmal, dass sich hier alle kennenlernen, und so blau, dass keiner lange bleibt.', ['Auf dem Weg vom Dschungel ins Eis.', 'In der Klimaschleuse über dem Dorfplatz, da, wo die Eiszapfen hängen.'], 'Siegel des Eises', 'Eingefroren in der Wand. Eine warme Hand genügt.'), at: [401, 215] }, // die Wegpunkte der Eisspalte liegen noch im Sand oder schon auf dem Dorfplatz
  R('park-leuchtturm-og1.ausguck', 'gecko', undefined, 0, 'Ich bringe alle nach Hause und bleibe selbst oben sitzen.', ['Zurück in den Hafen, und dann nach oben.', 'Im Leuchtturm die Treppe hinauf, in den Lampenraum.'], 'Siegel des Leuchtturms', 'Unter dem Geländer, wo nur der Wärter hinfasst.'),
];
const wo = i => { const s = stelleVon(SIEGEL[i], ORTE); return { karte: s.karte, at: [s.x, s.y] }; };
/** Heiß oder kalt? Wie nah die Gruppe dem Siegel ist: { stufe 0..4, text }. Drinnen zählt erst das Haus, dann der Raum */
export function waerme(k) {
  const i = stufe(k) - 1, u = k.stehen?.()[0]; if (!SIEGEL[i] || !u) return null;
  const Z = wo(i), h = Z.karte === 'park' ? null : ORTE[`park.${Z.karte.replace(/^park-/, '').replace(/-og\d$/, '')}`], hier = k.karte === Z.karte, at = hier ? Z.at : k.karte === 'park' && h ? [(h.rect[0] + h.rect[2]) / 2, (h.rect[1] + h.rect[3]) / 2] : null;
  if (!at) return { stufe: 0, text: 'Eiskalt. Nicht in diesem Haus.' };
  const d = Math.hypot(at[0] - u[0], at[1] - u[1]), n = [4, 16, 50, 120].findIndex(r => d < r), s = n < 0 ? 0 : hier ? 4 - n : Math.min(3, 4 - n);
  return { stufe: s, text: ['Eiskalt. Andere Ecke des Parks.', 'Kalt, aber die Richtung ist nicht dumm.', 'Warm. Hier irgendwo.', hier ? 'Heiß. Augen auf.' : 'Heiß. Es ist in diesem Haus.', 'Es brennt. Ihr steht davor.'][s] };
}
const weiter = i => ({ sammle: { 'parkapp-siegel': `parkapp-siegel-${i + 1}` }, flag: { [M]: i + 2 }, laune: 6, effekt: { art: 'steigt', was: 'stern', n: 6 }, ton: 'quest' });
export const PUNKTE = SIEGEL.map((q, i) => ({ id: `parkapp-siegel-${i + 1}`, ort: q.ort, platz: q.platz, i: q.i, ...(q.was && { was: q.was }), ...(q.at && { at: q.at }), name: 'Etwas Rotes', zeichen: 'lupe', klein: true, wenn: k => stufe(k) === i + 1, tun: { wirkung: weiter(i), sagt: `${q.fund} ${i < 6 ? 'Das nächste Rätsel steht in der App.' : 'Das war das letzte. Unten am Leuchtturm wartet jemand mit einer Kiste.'}` } }));
export const ALBUM = { 'parkapp-siegel': { name: 'Siegel der Schatzsuche', text: 'Sieben Siegel, vier Welten. Begonnen wird am Informationspunkt im Hafen.', eintraege: SIEGEL.map((q, i) => ({ id: `parkapp-siegel-${i + 1}`, name: q.name, text: q.fund, hinweis: q.raetsel })) } };
export const start = k => { if (!stufe(k)) wirke({ flag: { [M]: 1 }, tagebuch: 'Die Schatzsuche hat begonnen.' }, k); };
const belohnung = [{ wirkung: { flag: { [M]: 9 }, sats: 2000, gib: { 'parkapp-muetze': 1 }, trage: 'parkapp-muetze', laune: 20, tagebuch: 'Den Schatz am Hafenbecken gehoben.', effekt: { art: 'fliegt', was: 'ring', farbe: '#F2C94C', n: 14, r: 3, gruppe: true }, ton: 'win' } }, { wirkung: k => schreibt(k, 'schatz') }];
const HANDY = { text: 'Wir haben unser Handy verloren', wenn: { nicht: { hat: 'parkapp-handy' } }, wirkung: { gib: { 'parkapp-handy': 1 } }, sagt: 'Hier, ein Leihgerät. Die App ist schon drauf, das Hintergrundbild ist mein Hund.' };
export const FIGUREN = [
  { id: 'parkapp-schatz-start', name: 'Wencke · Schatzsuche', zeigName: true, tags: ['personal'], look: { hemd: '#B03B2B', hut: 'kappe', hand: 'brief' }, tag: [{ von: '05:30', weg: true }, { von: '09:00', ort: 'park-info-ha.schatzsuche', platz: 'schatzsuche', tut: 'verteilt Schatzkarten' }, { von: '20:00', weg: true }],
    nah: [{ wenn: k => !stufe(k), r: 5, sagt: 'Schatzsuche! Sieben Siegel, ein Schatz, keine Altersgrenze.' }],
    rede: [
      { wenn: k => !stufe(k), sagt: 'Vor 150 Jahren hat hier ein Schmuggler sieben Siegel versteckt. Also, vor zwei Jahren. Ich war dabei. Das erste Rätsel schicke ich euch in die App.', wahl: [{ text: 'Wir suchen', wirkung: k => { start(k); wirke({ blatt: { id: 'parkapp-app', seite: 'schatz' } }, k); }, sagt: 'Dann los. Die App sagt auch, ob ihr heiß oder kalt seid.' }, HANDY, { text: 'Ein andermal' }] },
      { wenn: k => stufe(k) < 8, sagt: k => `${stufe(k) - 1} von 7 Siegeln. ${stufe(k) > 1 ? 'Nicht schlecht. Manche geben beim Globus auf.' : 'Kleiner Rat: Das erste ist gar nicht weit weg.'}`, wahl: [{ text: 'Rätsel ansehen', wirkung: { blatt: { id: 'parkapp-app', seite: 'schatz' } } }, HANDY, { text: 'Wir finden es' }] },
      { wenn: k => stufe(k) === 8, sagt: 'Alle sieben? Dann ab zum Leuchtturm, über den Steg. Tjark wartet da mit der Kiste.', wahl: [{ text: 'Weg zeigen', wirkung: { flag: { 'ziel-ort': KISTE } } }, { text: 'Schon unterwegs' }] },
      { sagt: 'Die Mütze steht euch. Ich sage den anderen, dass es sie wirklich gibt.' },
    ] },
  { id: 'parkapp-schatz-ziel', name: 'Tjark · Schatzwart', zeigName: true, tags: ['personal'], look: { hemd: '#2B4F8A', hut: 'kappe', hand: 'koffer' }, tag: [{ von: '05:30', weg: true }, { von: '09:00', ort: KISTE, tut: 'bewacht eine Kiste' }, { von: '21:00', weg: true }, { von: '05:30', ort: KISTE, at: [[181, 213]], vorrang: true, tut: 'bewacht eine Kiste' }], // vorrang mit at: genau dieses Feld auf dem Steg; wer ankommt, steht zwischen ihm und der Tür
    nah: [{ wenn: k => stufe(k) === 8, r: 6, sagt: 'Sieben Siegel? Ihr seid das! Hierher!' }],
    rede: [
      { wenn: k => stufe(k) === 8, sagt: 'Sieben Siegel, alle echt, eins noch kalt. Dann ist das hier eure Kiste. Sie klemmt etwas, das gehört dazu.', wahl: [{ text: 'Kiste öffnen', wirkung: belohnung, sagt: 'Goldtaler, 2.000 Sats und die Mütze des Kapitäns. Die Mütze ist von heute Morgen, der Kapitän sucht sie noch.' }, { text: 'Kurz die Spannung genießen' }] },
      { wenn: k => stufe(k) === 9, sagt: 'Kiste leer, Rücken heil. Gut, dass ihr sie gehoben habt.' },
      { wenn: k => stufe(k) > 0, sagt: k => `Die Kiste geht erst mit sieben Siegeln auf. Ihr habt ${stufe(k) - 1}.` },
      { sagt: 'Ich bewache eine Kiste. Wer wissen will, was drin ist, fragt drüben an der Information im Hafen.', wahl: [{ text: 'Weg zeigen', wirkung: { flag: { 'ziel-ort': 'park-info-ha' } } }, { text: 'Schweres Amt' }] },
    ] },
];
