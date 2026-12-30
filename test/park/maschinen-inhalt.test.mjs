// Park-Welt, Paket „maschinen“: Was man tut, hat die Folge, die da steht. Jede Kette wird so gespielt, wie der Spieler sie spielt: hingehen, antippen, auswählen, warten.
import test from 'node:test';
import { assert, K, F, M, REG, ORTE, FUNDE, FOTOS, WELTEN, frisch, stell, uhr, tippe, sprich, waehle, hat, flag, gesagt, nahDran, erreichbar } from './maschinen-hilfe.mjs';
import * as U from '../../js/park/maschinen/takt.js';
import { EINTRAEGE, MOTIVE } from '../../js/park/maschinen/sammeln.js';
import { VERSTECKE, versteck } from '../../js/park/maschinen/wagen.js';
import * as KL from '../../js/park/maschinen/klettern.js';
import { rauschen } from '../../js/park/maschinen/klang.js';
import { LORE, RING } from '../../js/park/maschinen/gleise.gen.js';
import { zurLinie } from '../../js/park/sim/sicherheit/geo.js';
import bild, { leuchttafel } from '../../js/park/bild/maschinen.js';
import * as leben from '../../js/park/bild/leben.js';
import { summe, zeilen } from '../../js/park/kueche/zettel.js';
import { zeiten, ampel, SEITE, WECHSEL } from '../../js/park/maschinen/tafeln.js';
import { BAHNEN, bahnLage } from '../../js/park/parkapp/daten.js';
import { baue, html } from '../../js/park/parkapp/app.js';
import { turbo } from '../../js/park/bild/maschinen-innen.js';

const S = T => T.welt.stand, L = T => T.welt.lage, vor = (T, min) => { for (let i = 0; i < min; i++) T.vor(1); };
const kauf = (T, id) => { T.welt.bestelle(M(id)); for (let i = 0; i < 200 && T.welt.blatt?.art === 'warte'; i++) { T.e.t += 250; T.welt.takt(250); } for (let i = 0; i < 12; i++) { T.e.t += 250; T.welt.takt(250); } };
const fertig = T => { for (let i = 0; i < 80 && T.welt.blatt?.art === 'akt'; i++) { T.e.t += 250; T.welt.takt(250); } T.welt.zu(); };

test('Mini-Fabrik: drei Räder zugleich, die Fabrik prägt, die Marke öffnet das Schaltpult, der Hebel löst den Stoß aus', () => {
  const T = frisch(); uhr(T, '10:01');
  assert.match(tippe(T, 'schaltpult').text, /Fabrikmarke/); waehle(T, 'Spur zur Mini-Fabrik'); assert.equal(S(T).flags['ziel-ort'], 'park.mini-fabrik');
  tippe(T, 'rad-1'); assert.match(gesagt(T), /Fehlen noch: Karussellrad und Blasebalgrad/); assert.ok(U.rad(L(T), S(T), 1) > 5);
  vor(T, 7); assert.equal(U.rad(L(T), S(T), 1), 0, 'läuft aus'); tippe(T, 'rad-1'); tippe(T, 'rad-2'); assert.equal(flag(T, 'fabrik'), undefined); tippe(T, 'rad-3');
  assert.ok(flag(T, 'fabrik') != null && U.stanzt(L(T), S(T)) != null, 'die Fabrik läuft'); assert.ok(hat(T, 'fabrik'));
  vor(T, 4); assert.equal(flag(T, 'marke-da'), 1); tippe(T, 'ausgabe'); assert.equal(S(T).tasche[M('marke')], 1); assert.ok(S(T).alben[M('marken')][M('marke-messing')] != null); assert.equal(flag(T, 'marke-da'), undefined);
  uhr(T, '10:31'); sprich(T, 'obermaschinist'); waehle(T, 'Marke abgeben'); assert.equal(flag(T, 'zugelassen'), true); assert.equal(S(T).tasche[M('marke')] || 0, 0);
  uhr(T, '10:32'); assert.ok(U.druck(L(T), S(T)) < U.ROT); tippe(T, 'schaltpult'); waehle(T, 'Trotzdem ziehen'); assert.equal(flag(T, 'stoss'), undefined, 'unter Rot hustet sie nur');
  tippe(T, 'schaltpult'); waehle(T, /^Warten, bis er im Roten/); assert.match(T.welt.blatt.text, /nickt/); for (let i = 0; i < 60 && U.druck(L(T), S(T)) < U.ROT; i++) { T.e.t += 250; T.welt.takt(250); }
  waehle(T, 'Hebel ziehen'); assert.ok(U.handstoss(L(T), S(T)) != null, 'der Stoß steht'); assert.ok(hat(T, 'hebel')); assert.ok(U.druck({ ...L(T), min: flag(T, 'stoss') % 1440 + 0.9 }, S(T)) < 0.6, 'der Druck ist weg');
  assert.ok(K.aktivVon(S(T)).includes(M('bedampft')) || S(T).zust[M('bedampft')], 'bedampft');
});

test('Drei verschiedene Marken, dann die Mütze; Emil und Frieda drehen gegen Süßes eine Dreiviertelstunde', () => {
  const T = frisch(); uhr(T, '10:00');
  for (let i = 0; i < 3; i++) { for (const n of [1, 2, 3]) tippe(T, `rad-${n}`); vor(T, 4); tippe(T, 'ausgabe'); vor(T, 8); }
  assert.equal(Object.keys(S(T).alben[M('marken')]).length, 3); sprich(T, 'aufsicht'); waehle(T, 'Drei Marken tauschen'); assert.equal(S(T).tasche[M('muetze')], 1);
  K.gib(S(T), M('kohle'), 1); sprich(T, 'emil'); waehle(T, 'Zuckerkohle geben'); assert.ok(U.rad(L(T), S(T), 3) > 40); assert.ok(hat(T, 'helfer'));
  sprich(T, 'frieda'); assert.ok(T.welt.blatt.wahl.find(o => /Glutdrops/.test(o.text)).aus, 'ohne Glutdrops kein Dreh'); K.gib(S(T), M('glut'), 1); sprich(T, 'frieda'); waehle(T, 'Glutdrops geben'); tippe(T, 'rad-1'); assert.ok(U.stanzt(L(T), S(T)) != null, 'jetzt genügt das eine Rad');
});

test('Kohlen-Lore: fährt nach Fahrplan, alles steht je Stück auf dem Eigentümerzettel', () => {
  const T = frisch({ sats: 100_000 }); uhr(T, '10:12'); assert.match(tippe(T, 'halt-1').text, /10:18/); waehle(T, /^Auf die Lore warten \(10:18\)/); fertig(T); for (let i = 0; i < 60 && L(T).min < 618; i++) T.vor(0.5);
  assert.match(tippe(T, 'halt-1').text, /steht hier bis 10:24/); waehle(T, 'An den Tresen'); assert.equal(T.welt.blatt.art, 'karte'); const geld = T.e.sats;
  kauf(T, 'p-kohle'); assert.equal(S(T).tasche[M('kohle')], 2); assert.equal(T.e.sats, geld, 'nichts einzeln abgebucht'); assert.equal(summe(T.welt.kontext()), 4.5, 'eine Tüte, nicht eine je Kopf');
  uhr(T, '10:31'); tippe(T, 'halt-2'); waehle(T, 'An den Tresen'); kauf(T, 'p-lakritz'); assert.equal(summe(T.welt.kontext()), 7.4); assert.ok(hat(T, 'lakritz'));
  uhr(T, '11:31'); assert.ok(!tippe(T, 'halt-2').wahl.some(o => /echnung|zahlen/.test(o.text)), 'am Wagen wird nicht kassiert'); assert.match(zeilen(T.welt.kontext()).join(), /Zuckerkohle \(Kohlen-Lore\), 4,50 €/); assert.equal(T.e.sats, geld);
  uhr(T, '19:00'); assert.match(tippe(T, 'halt-0').text, /Für heute ist sie durch/);
});

for (const weg of ['laufen', 'tippen', 'ansprechen']) test(`Kinderwagen: gesucht, gefunden, zurück durch ${weg}; danach steht er in Bucht eins und die Mutter ist ruhig`, () => {
  const T = frisch(); uhr(T, '11:00'); T.welt.stelle({ ereignis: M('wagen-weg') }); T.welt.takt(16); for (let i = 0; i < 5; i++) T.vor(1);
  assert.match(sprich(T, 'mutter').text, /Blau/); waehle(T, 'Wir suchen ihn'); const i = VERSTECKE.indexOf(versteck(L(T))); T.welt.zu();
  for (const [n] of VERSTECKE.entries()) if (n !== i) { tippe(T, `wagen-${n + 1}`); assert.notEqual(T.welt.blatt?.art, 'akt'); T.welt.zu(); }
  tippe(T, `wagen-${i + 1}`); if (T.welt.blatt?.art !== 'akt') T.welt.los?.(); T.welt.takt(16); assert.equal(flag(T, 'schiebt'), true, JSON.stringify(T.welt.blatt)?.slice(0, 200));
  assert.equal(S(T).flags['ziel-ort'], 'park.info-ma', 'die Spur führt hin'); stell(T, 'park', 266, 356); vor(T, 1); assert.equal(flag(T, 'schiebt'), true, 'noch zwanzig Felder weg'); if (weg === 'laufen') { stell(T, 'park', 249, 352); vor(T, 1); } else if (weg === 'tippen') { tippe(T, 'bucht-1'); T.welt.takt(16); } else { sprich(T, 'mutter'); waehle(T, 'Wagen hinstellen'); T.welt.takt(16); }
  assert.equal(flag(T, 'wagen-da'), L(T).tag); assert.equal(flag(T, 'schiebt'), undefined); assert.ok(hat(T, 'wagen')); vor(T, 1); assert.match(sprich(T, 'mutter').text, /schläft|Engel/); T.welt.zu();
  assert.equal(U.wagen(L(T), 0, S(T)), U.BLAU, 'in Bucht eins steht der blaue'); assert.match(sprich(T, 'bremser').text, new RegExp(`${[0, 1, 2, 3, 4, 5].filter(n => U.wagen(L(T), n, S(T))).length} Wagen`), 'Herr Bremser zählt ihn mit'); T.welt.zu();
  vor(T, 50); assert.ok(!L(T).ereignisse.includes(M('wagen-weg'))); assert.equal(U.wagen(L(T), 0, S(T)), 0, 'die Mutter geht, und der Wagen geht mit');
  uhr(T, '20:15'); assert.equal([0, 1, 2, 3, 4, 5].filter(n => U.wagen(L(T), n, S(T))).length, 1, 'nach acht steht nur noch der vergessene'); assert.ok([0, 1, 2, 3, 4, 5].every(n => U.wagen(L(T), n, S(T)) !== U.BLAU));
});

test('Ölrunde, Rohrpost, Schrift und Spind: jede Kette endet mit dem, was sie verspricht', () => {
  const T = frisch(); uhr(T, '11:00');
  sprich(T, 'schmierer'); waehle(T, 'Ölkanne ausleihen'); for (const n of [1, 2, 3, 4]) { tippe(T, `oel-${n}`); assert.ok(U.geoelt(L(T), S(T), n)); } assert.ok(hat(T, 'oel')); const geld = T.e.sats; sprich(T, 'schmierer'); waehle(T, 'Lohn nehmen'); assert.equal(T.e.sats, geld + 400); assert.equal(S(T).tasche[M('oel')] || 0, 0);
  K.gib(S(T), M('kohle'), 1); tippe(T, 'rohrpost-ein'); waehle(T, 'Zuckerkohle hineinlegen'); assert.ok(hat(T, 'rohrpost')); sprich(T, 'heizerin'); waehle(T, 'Danke'); assert.equal(S(T).tasche[M('lampe')], 1);
  uhr(T, '21:00'); assert.match(tippe(T, 'spind').text, /Lampe/); T.welt.zu(); K.trage(S(T), M('lampe')); T.welt.takt(16); for (const id of ['ventil', 'walzwerk', 'tor']) tippe(T, `schrift-${id}`);
  tippe(T, 'spind'); waehle(T, '2 – 8 – 4'); assert.ok(!hat(T, 'spind')); tippe(T, 'spind'); waehle(T, '4 – 8 – 2'); assert.ok(hat(T, 'spind') && hat(T, 'schrift'));
});

test('Schippen, Mauer, Totpunkt, Ventilorgel, Münze, Kater, Gitter, Schatten, Rutsche, Bär, Stahltor', () => {
  const T = frisch(); uhr(T, '14:00');
  sprich(T, 'heizerin'); waehle(T, 'Schippen helfen'); T.welt.los?.(); fertig(T); assert.ok(hat(T, 'schippen')); assert.ok(flag(T, 'geheizt') > U.absMin(L(T))); const a = U.druck({ ...L(T), min: 903 }, { flags: {} }), b = U.druck({ ...L(T), min: 903 }, { flags: { [M('geheizt')]: 1e9 } }); assert.ok(b > a, 'mehr Druck');
  tippe(T, 'waschen'); assert.ok(!K.aktivVon(S(T)).includes(M('russ')));
  for (let i = 0; i < 40 && !hat(T, 'totpunkt'); i++) { const q = U.totpunkt(U.winkel(L(T), S(T))); if (q < 0.05 || q > 0.95) { tippe(T, 'totpunkt'); waehle(T, 'Jetzt!'); } T.e.t += 170; T.welt.takt(16); } assert.ok(hat(T, 'totpunkt'));
  U.VENTILE.forEach((_, n) => tippe(T, `ventil-${n + 1}`)); assert.ok(hat(T, 'orgel')); assert.ok(T.e.toene.some(x => Array.isArray(x) && x.length === 5)); assert.ok(U.absMin(L(T)) - flag(T, 'orgel-klingt') < 1, 'die Bildschicht lässt alle fünf dampfen');
  uhr(T, '14:01'); tippe(T, 'kerbe'); waehle(T, 'Münze hineinlegen'); { const [, h, m] = tippe(T, 'kerbe').text.match(/um (\d\d):(\d\d)/) || [], da = [...Array(21).keys()].map(i => U.lore({ min: h * 60 + +m - 0.5 + i / 20 })); assert.equal(h, '14'); assert.ok(da.some(l => Math.hypot(l.x - U.KERBE[0], l.y - U.KERBE[1]) < 0.6), 'zur angezeigten Zeit ist die Lore an der Kerbe'); assert.equal(U.vorbei(...U.KERBE).length, 2, 'einmal hin, einmal zurück'); } waehle(T, 'Zusehen, bis sie da war'); for (let i = 0; i < 400 && L(T).min < 856; i++) { T.e.t += 250; T.welt.takt(250); } vor(T, 4); tippe(T, 'kerbe'); waehle(T, 'Mitnehmen'); assert.ok(hat(T, 'muenze'));
  uhr(T, '16:00'); sprich(T, 'kolben'); waehle(T, 'Streicheln'); assert.ok(hat(T, 'kater')); tippe(T, 'horchen'); waehle(T, 'Ohr ans Gitter'); assert.ok(hat(T, 'horchen'));
  rutsche(T, 'Blaue Rutsche'); assert.ok(hat(T, 'rutsche')); uhr(T, '18:30'); tippe(T, 'schatten'); waehle(T, 'Ein Zahnrad'); assert.ok(hat(T, 'schatten'));
  uhr(T, '20:30'); const i = [0, 1, 2, 3, 4, 5].find(n => U.wagen(L(T), n)); tippe(T, `letzter-${i + 1}`); waehle(T, 'Bären in der Information abgeben'); assert.ok(hat(T, 'vergessen'));
  stell(T, 'park', 280, 386); T.welt.takt(16); vor(T, 1); assert.ok(hat(T, 'tornacht'));
});

test('Wetterfunde: Schnee zischt, Mauer wärmt, Eisblume, Zeiger im Gewitter, Kakao im Schnee', () => {
  let T = frisch(); uhr(T, '10:00', { wetter: 'schnee' }); tippe(T, 'schneekessel'); waehle(T, 'Schneeball auf den Kessel'); assert.ok(hat(T, 'schneekessel'));
  tippe(T, 'mauer'); T.welt.los?.(); fertig(T); assert.ok(hat(T, 'winterwaerme')); uhr(T, '11:02'); tippe(T, 'halt-0'); waehle(T, 'An den Tresen'); kauf(T, 'p-kakao'); assert.ok(hat(T, 'kakao'));
  T = frisch(); uhr(T, '08:00', { wetter: 'frost' }); tippe(T, 'eisblume'); waehle(T, 'Anhauchen'); assert.ok(hat(T, 'eisblume'));
  T = frisch(); uhr(T, '15:00', { wetter: 'gewitter' }); tippe(T, 'gewitter'); assert.ok(hat(T, 'gewitter'));
});

test('Gießhalle: Abstich um Viertel nach, die Gruppe kippt die Pfanne und ist danach trocken', () => {
  const T = frisch(); uhr(T, '11:05'); assert.match(sprich(T, 'giesser').text, /11:15/); waehle(T, /^Auf den Abstich warten/); T.welt.zu(); for (let i = 0; i < 80 && L(T).min < 675.2; i++) { T.e.t += 500; T.welt.takt(250); }
  T.welt.stelle({ werte: { nass: 80 } }); sprich(T, 'giesser'); waehle(T, 'An die Kette'); T.welt.los?.(); fertig(T); assert.ok(hat(T, 'abstich')); assert.equal(S(T).zaehler[M('gegossen')], 1); assert.ok(!K.aktivVon(S(T)).includes('nass'), 'trocken');
});

test('Halloween: ab 18 Uhr Nachtschicht, vier Darsteller, vier Stempel, Zuschlag; ohne Merker niemand', () => {
  let T = frisch(); uhr(T, '19:00'); vor(T, 2); assert.ok(!L(T).ereignisse?.includes?.(M('nachtschicht'))); assert.ok(!F.stand(T.welt.figuren ?? (stell(T, 'park', 253, 320), T.welt.figuren), F.figur(T.welt.figuren, M('spuk-heizer')), L(T), { n: 0 }), 'niemand spukt');
  T = frisch(); uhr(T, '17:50'); stell(T, 'park', 253, 320); S(T).flags['eigentuemer-jahreszeit'] = 'halloween'; vor(T, 15); assert.match(gesagt(T), /Nachtschicht/);
  sprich(T, 'obermaschinist'); waehle(T, 'Stechkarte nehmen'); assert.equal(S(T).tasche[M('stechkarte')], 1);
  for (const [i, id] of ['heizer', 'frau', 'rad', 'rohr'].entries()) { sprich(T, `spuk-${id}`); waehle(T, i % 2 ? 'Stehen bleiben' : 'Aus vollem Hals schreien'); assert.equal(flag(T, `stempel-${id}`), L(T).tag, id); T.welt.zu(); }
  const geld = T.e.sats; sprich(T, 'obermaschinist'); waehle(T, 'Karte abgeben'); assert.equal(T.e.sats, geld + 1300); assert.ok(hat(T, 'nachtschicht'));
  uhr(T, '22:58'); assert.ok(U.offen(L(T), S(T)), 'bis 23 Uhr offen'); vor(T, 5); assert.ok(!F.stand(T.welt.figuren, F.figur(T.welt.figuren, M('spuk-heizer')), L(T), { n: 0 }), 'um 23 Uhr ist Schluss');
});

test('Album: mindestens 25 Entdeckungen, jede mit Hinweis; jedes Motiv im richtigen Augenblick, sonst nicht', () => {
  assert.ok(EINTRAEGE.length >= 25, `${EINTRAEGE.length}`); assert.ok(EINTRAEGE.every(e => e[3].length > 15));
  const T = frisch(), WANN = { rad: ['11:00'], stoss: ['11:00'], karussell: ['11:04'], fontaene: ['11:00', {}, 'rad-1'], tresen: ['11:32'], fahrt: ['11:15'], schalen: ['18:30'], dach: ['11:16'], schnee: ['11:00', { wetter: 'schnee' }], spiegel: ['11:00', { wetter: 'regen' }], kater: ['16:00'], tor: ['21:00'], wagen: null, spuk: ['19:00'] };
  for (const m of MOTIVE) {
    if (m.id === 'spuk') S(T).flags['eigentuemer-jahreszeit'] = 'halloween';
    const w = WANN[m.id] || [['11:30', '12:30', '13:30', '14:30', '15:30', '16:30'].find(z => { uhr(T, z); return K.gilt(m.wenn, T.welt.kontext()); })]; assert.ok(w[0], `${m.id}: nie zu sehen`);
    uhr(T, w[0], { wetter: 'schoen', ...w[1] }); if (w[2]) tippe(T, w[2]);
    tippe(T, `foto-${m.id}`); assert.ok(S(T).alben[FOTOS]?.[M(`m-${m.id}`)] != null, `${m.id} um ${w[0]} nicht zu bekommen`); assert.ok(T.welt.effekte.some(e => e.art === 'blitzt'));
  }
  uhr(T, '21:00', { wetter: 'schoen' }); S(T).alben[FOTOS] = {}; tippe(T, 'foto-dach'); assert.equal(S(T).alben[FOTOS]?.[M('m-dach')], undefined, 'ohne Abstich kein Bild');
});

test('Mini-Fabrik, Funde am Rad: dreimal am Kupferrad; am Pumpenrad wird nass, wer am Wasser steht, auch wenn ein anderer dreht', () => {
  let T = frisch(); uhr(T, '11:00'); for (let i = 0; i < 3; i++) { assert.ok(!hat(T, 'karussell')); tippe(T, 'rad-2'); vor(T, 6); } assert.ok(hat(T, 'karussell'));
  T = frisch(); uhr(T, '11:00'); tippe(T, 'rad-1'); assert.ok(!hat(T, 'fontaene'), 'alle am Rad: keiner wird nass'); vor(T, 7);
  const p = REG.punkte.get(M('rad-1')); stell(T, 'park', ...nahDran(...p.at)); const [, am] = T.v.st.units; am.x = 196.5; am.y = 361; T.welt.punkt(p.id); T.welt.takt(16); assert.ok(hat(T, 'fontaene'), 'Hildegard stand am Wasser, Christian hat gedreht');
});

test('Mini-Fabrik, Kinder: jedes auf seinem Feld im Hof; vier fahren Karussell und stehen so lange nicht daneben', () => {
  const T = frisch(), HOF = [[190.78, 336.02], [208.28, 334.22], [215.23, 346.48], [212.66, 365.78], [196.02, 370.16], [187.27, 357.03]]; // Mauer: tools/park, Umriss der Mini-Fabrik
  const innen = ({ x, y }) => HOF.every(([ax, ay], i) => { const [bx, by] = HOF[(i + 1) % 6]; return (bx - ax) * (y - ay) - (by - ay) * (x - ax) > 0.4 * Math.hypot(bx - ax, by - ay); });
  uhr(T, '09:40'); stell(T, 'park', 198, 350);
  const da = () => F.sichtbar(T.welt.figuren, L(T), 'park', { x0: 185, y0: 332, x1: 217, y1: 372 }).filter(o => /maschinen-kind-/.test(o.fig.id));
  for (const z of ['09:40', '11:01', '12:30', '14:01', '15:40', '16:05', '18:30']) { uhr(T, z); T.welt.takt(16); const l = da(), faehrt = U.kinderFahren(L(T), S(T)); assert.equal(l.length, faehrt ? 2 : 6, z); assert.ok(l.every(o => innen(o.p)), `${z}: ${l.map(o => [o.fig.id, o.p.x, o.p.y])}`); }
  assert.equal(new Set(T.welt.figuren.figs.filter(f => /maschinen-kind-/.test(f.id)).map(f => f.def.bild)).size, 3, 'nicht alle gleich');
  assert.equal(U.kinderFahren({ min: 664, tag: 1 }, S(T)), true); assert.equal(U.kinderFahren({ min: 661, tag: 1 }, S(T)), false);
});

test('Dampfstoß und Kreuzkopf: Wer auf dem Platz steht, erlebt den Stoß; am Kreuzkopf zeigt die Kamera den Kreuzkopf', () => {
  const T = frisch(); uhr(T, '10:03'); stell(T, 'park', 253, 320); assert.ok(!hat(T, 'stoss')); vor(T, 3); assert.ok(hat(T, 'stoss'));
  assert.equal(bild.blick('park'), null); tippe(T, 'totpunkt'); T.welt.takt(16); const b = bild.blick('park'), q = U.kurbel(U.winkel(L(T), S(T))); assert.ok(b && Math.abs(b.x - (8084 + q.kx) / 32) < 2.5 && b.y > 306 && b.y < 313, 'über dem Blatt'); T.welt.zu(); T.welt.takt(16); assert.equal(bild.blick('park'), null);
});

test('Kohlen-Lore: am gemalten Stand vorbei, wendet erst nach der Hälfte der Haltezeit; zu Halloween verkauft sie bis 23 Uhr', () => {
  const [sx, sy] = ORTE['park.verteilerplatz'].spots.stand[0]; let war = null;
  for (let m = 600; m < 660; m += 0.1) { const l = U.lore({ min: m }); assert.ok(Math.hypot(l.x - sx, l.y - sy) > 2.6, `${m}: fährt durch den Stand`); // beide sind keine drei Felder breit
    if (war && war.halt !== l.halt) assert.ok(war.dx * l.dx + war.dy * l.dy >= -1e-9, `${m}: springt herum`); if (war && war.dx * l.dx + war.dy * l.dy < 0) assert.ok(l.halt === 1 || l.wende > 0.4 && l.wende < 0.6, `${m}: wendet ohne Dampf`); war = l; }
  assert.ok(LORE.some(([x, y], i) => i && Math.abs(y - U.KERBE[1]) < 0.6 && Math.abs(x - U.KERBE[0]) < 0.45), 'die Kerbe ist auf der Schiene');
  const T = frisch(); uhr(T, '11:01'); tippe(T, 'halt-0'); waehle(T, 'An den Tresen'); kauf(T, 'p-spuk'); assert.equal(summe(T.welt.kontext()), 0, 'am Tag keine Kohlenaugen'); T.welt.zu();
  S(T).flags['eigentuemer-jahreszeit'] = 'halloween'; uhr(T, '12:01'); tippe(T, 'halt-0'); waehle(T, 'An den Tresen'); kauf(T, 'p-spuk'); assert.equal(summe(T.welt.kontext()), 0, 'auch zu Halloween nicht vor sechs'); T.welt.zu();
  uhr(T, '20:01'); stell(T, 'park', 253, 322); vor(T, 2); assert.match(sprich(T, 'lore-frau').text, /Zuckerkohle/); tippe(T, 'halt-0'); waehle(T, 'An den Tresen'); kauf(T, 'p-spuk'); assert.equal(summe(T.welt.kontext()), 5.5, 'in der Nachtschicht schon');
  uhr(T, '23:05'); assert.equal(U.lore(L(T), S(T)).offen, false); T.welt.zu(); assert.match(tippe(T, 'halt-0').text, /10:00 bis 23:00.*durch/);
});

test('Ventilorgel: Kein Handrad steht auf einem Stuhl, einem Tisch oder am Stand', () => {
  const plaetze = Object.values(ORTE).filter(o => o.map === 'park').flatMap(o => [...(o.spots.sitz || []), ...(o.spots.stand || [])]);
  for (const [x, y] of U.VENTILE) assert.ok(plaetze.every(p => Math.hypot(p[0] - x - 0.5, p[1] - y - 0.5) > 1.2), `${x}/${y}`);
});

test('Klang: Vom Schwungrad weg wird es auf jedem der drei Wege leiser, ohne Sprung, auch über die Ortsgrenzen', () => {
  const T = frisch(); uhr(T, '11:01');
  const WEGE = { tor: [[257, 320], [266, 333], [271, 345], [272, 356], [278, 370], [279, 383], [279, 396]], hafen: [[240, 310], [226, 314], [210, 310], [196, 303], [187, 293], [180, 280], [172, 268], [164, 262], [159, 247], [159, 236], [156, 220]], polar: [[270, 304], [300, 305], [315, 303], [322, 300], [330, 291], [340, 283], [346, 279]] };
  for (const [name, weg] of Object.entries(WEGE)) {
    let war = null; const orte = new Set();
    for (let i = 1; i < weg.length; i++) { const [a, b] = [weg[i - 1], weg[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let j = 0; j < n; j++) {
      const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n; stell(T, 'park', x, y); for (let q = 0; q < 3; q++) { T.e.t += 250; T.welt.takt(250); } const r = T.e.kulisse?.rauschen; assert.ok(r, `${name} ${x}/${y}: still`); T.welt.kontext().orte.forEach(o => orte.add(o));
      if (war) { assert.ok(r.laut <= war.laut + 0.011, `${name} ${x.toFixed(0)}/${y.toFixed(0)}: lauter, ${war.laut} → ${r.laut}`); assert.ok(war.laut - r.laut <= 0.06 && Math.abs(r.tief - war.tief) < 450, `${name} ${x.toFixed(0)}/${y.toFixed(0)}: springt, ${JSON.stringify(war)} → ${JSON.stringify(r)}`); } war = r; } }
    assert.ok(war.laut <= 0.17, `${name}: am Ende ${war.laut}`); assert.ok([...orte].some(o => /schmugglertor|nordlichtgasse|dampfgasse/.test(o)), `${name}: ${[...orte]}`);
  }
  U.HIER.x = 255; U.HIER.y = 309; assert.ok(rauschen(180).laut < 0.15 && rauschen(720).laut === 0.5, 'nachts steht die Maschine');
});

test('Dampf und Flamme stehen den Bildschichten der Pakete offen (leben.js)', () => { for (const n of ['ballen', 'saeule', 'flamme', 'schein']) assert.equal(typeof leben[n], 'function', n); });

test('Tafeln am Verteilerplatz: der Plan führt in jede Welt, die Leuchttafel zeigt die Zahlen der App und schickt zur kürzesten Schlange', () => {
  const T = frisch(); uhr(T, '12:00'); for (const [text, ort] of [['Zum Kesselplatz', 'kesselplatz'], ['In die Hafenstadt', 'hafenbecken'], ['In den Dschungel', 'tempelplatz'], ['In die Polarwelt', 'dorfplatz'], ['Zur nächsten Toilette', 'wc-ma4']]) { assert.ok(ORTE[`park.${ort}`], ort); tippe(T, 'parkplan'); waehle(T, text); assert.equal(S(T).flags['ziel-ort'], `park.${ort}`); }
  tippe(T, 'parkplan'); waehle(T, 'Den roten Punkt abkratzen'); assert.ok(hat(T, 'punkt'));
  const l = zeiten(T.welt.kontext()); assert.equal(l.length, 14); for (const b of l) { const q = bahnLage(T.welt.kontext(), BAHNEN.find(x => x.id === b.id)); assert.equal(b.min, q.offen ? Math.round(q.min ?? 0) : null, b.name); assert.ok(ORTE[`park.${b.haus}`], b.haus); }
  const frei = l.filter(b => b.min != null).sort((a, b) => a.min - b.min); assert.ok(frei.length > 8, 'mittags fahren die Bahnen'); tippe(T, 'wartetafel'); waehle(T, /^Am kürzesten: /); assert.equal(S(T).flags['ziel-ort'], `park.${frei[0].haus}`);
  tippe(T, 'wartetafel'); waehle(T, 'Alle vierzehn lesen'); for (const b of l) assert.ok(T.welt.blatt.text.includes(`${b.name} ${b.min ?? 'zu'}`), b.name);
  uhr(T, '22:30'); assert.match(tippe(T, 'wartetafel').text, /Vierzehnmal „zu“/);
});

test('Leuchttafel: Jede Zeile nennt ihre Bahn, die Farbe ist die der App, nach Schluss steht vierzehnmal „zu“ da', () => {
  const T = frisch(), gemalt = () => { const l = []; for (let s = 0; s * SEITE < 14; s++) { const t = [], g = new Proxy({}, { get: (q, k) => (k === 'fillText' ? (w, x, y) => t.push([w, y, q.fillStyle]) : k in q ? q[k] : () => {}), set: (q, k, v) => { q[k] = v; return true; } }); leuchttafel(g, { view: { x0: 270, y0: 360, x1: 300, y1: 390 }, L: L(T), t: s * WECHSEL + 5, kx: () => T.welt.kontext() }); for (let i = 0; i < t.length; i += 2) { assert.equal(t[i][1], t[i + 1][1], 'Name und Zahl stehen in einer Zeile'); l.push({ name: t[i][0], zahl: t[i + 1][0], farbe: t[i + 1][2] }); } } return l; };
  uhr(T, '11:03'); const k = T.welt.kontext(), l = zeiten(k), z = gemalt(), app = html(baue(k, { seite: 'zeiten' }), { esc: String, fmt: String }); assert.equal(z.length, 14); assert.equal(new Set(z.map(q => q.name)).size, 14); assert.ok(z.every(q => q.name.length > 3 && q.name.length < 12), z.map(q => q.name).join(' '));
  const farben = {}; l.forEach((b, i) => { assert.equal(z[i].zahl, b.min == null ? 'zu' : String(b.min)); const [, stufe] = app.slice(app.indexOf(`<b>${b.name}</b>`)).match(/<em class="(\w+)">/); assert.equal(ampel(b.min), stufe, `${b.name}, ${b.min} Minuten: Tafel und App`); farben[stufe] ??= z[i].farbe; assert.equal(z[i].farbe, farben[stufe]); }); assert.ok(Object.keys(farben).length > 1, JSON.stringify(farben));
  assert.deepEqual([null, 0, 10, 11, 25, 26, 90].map(ampel), ['zu', 'kurz', 'kurz', 'mittel', 'mittel', 'lang', 'lang']); uhr(T, '22:31'); assert.deepEqual(gemalt().map(q => q.zahl), Array(14).fill('zu'));
});

test('Kessel an der Turbinenhalle: Der Zeiger springt beim nächsten Abschuss von Volldampf, nur für den, der stehen bleibt', () => {
  const T = frisch(); uhr(T, '11:00'); tippe(T, 'kessel'); waehle(T, 'Stehen bleiben und zusehen'); T.welt.zu(); let n = 0; while (!hat(T, 'kessel') && n++ < 40) T.vor(1); assert.ok(n > 0 && n < 30, `Abschuss nach ${n} Parkminuten`); assert.match(gesagt(T), /springt ins Rote/); assert.match(tippe(T, 'kessel').text, /Bescheid/);
  const U2 = frisch(); uhr(U2, '11:00'); tippe(U2, 'kessel'); waehle(U2, 'Stehen bleiben und zusehen'); U2.welt.zu(); stell(U2, 'park', 280, 360); vor(U2, 30); assert.equal(hat(U2, 'kessel'), false, 'wer geht, sieht nichts');
  uhr(T, '22:00'); assert.match(tippe(T, 'kessel').text, /fährt gerade nicht/); assert.deepEqual([null, 1.2, 99].map(turbo), [0, 1, 0], 'die Turbinen heulen auf und beruhigen sich');
});

test('Kletterfabrik: Wer unten ankommt, auch die Kinder, steht mindestens anderthalb Meter neben der Mitte jedes Gleises', t => {
  let eng = Infinity;
  const frei = (x, y, wer) => { const d = 1.28 * Math.min(...[RING, LORE].map(l => zurLinie(l, x, y).d)); eng = Math.min(eng, d); assert.ok(d >= 1.5, `${wer} bei ${x}/${y}: ${d.toFixed(2)} m`); };
  for (const [r, R] of Object.entries(KL.RUTSCHEN)) for (let i = 0; i < 5; i++) frei(R.ziel[0] + R.reihe[0] * i, R.ziel[1] + R.reihe[1] * i, `${r} ${i}`);
  t.diagnostic(`engster Abstand zur Gleismitte: ${eng.toFixed(2)} m`);
});
// Eine Rutsche wählen und bis unten mitgehen → [{ art, x, y }] des Ersten
function rutsche(T, name) {
  const b = tippe(T, 'rutsche'), i = b.wahl.findIndex(o => o.text.startsWith(name)); assert.ok(i >= 0, `${name}: ${b.wahl.map(o => o.text).join(' | ')}`); T.welt.waehle(i); T.welt.zu(); const weg = [];
  for (let n = 0; n < 900 && (KL.lauf || !n); n++) { T.e.t += 50; T.welt.takt(50); if (KL.lauf?.jetzt?.art) weg.push({ ...KL.lauf.jetzt }); } assert.equal(KL.lauf, null, `${name}: unten angekommen`); return weg;
}
test('Kletterfabrik: Netz, Decks, Brücken, drei Rutschen; die ganze Gruppe geht den Weg und landet auf freien Feldern; alle drei geben einen Eintrag; drei Kinder turnen mit', () => {
  const T = frisch(); uhr(T, '14:00');
  for (const [r, R] of Object.entries(KL.RUTSCHEN)) {
    const weg = rutsche(T, R.name), arten = new Set(weg.map(q => q.art)); assert.ok(arten.has('netz') && arten.has('rutsche') && (r === 'messing' || arten.has('bruecke')), `${r}: ${[...arten]}`); assert.ok(weg.every((q, i) => !i || Math.hypot(q.x - weg[i - 1].x, q.y - weg[i - 1].y) < 1.2), `${r}: springt`);
    assert.ok(S(T).flags[M(`rutsche-${r}`)]); for (let i = 0; i < 6; i++) { const x = Math.floor(R.ziel[0] + R.reihe[0] * i), y = Math.floor(R.ziel[1] + R.reihe[1] * i); assert.ok(erreichbar(x, y), `${r}: Platz ${i} bei ${x}/${y} ist verstellt`); }
    for (const u of T.v.st.units) assert.ok(Math.hypot(u.x - R.ziel[0], u.y - R.ziel[1]) < 4.5, `${r}: ${u.id} steht bei ${u.x}/${u.y}`);
  }
  assert.ok(hat(T, 'rutschen'), 'alle drei Rutschen sind ein Fund'); assert.ok(S(T).zaehler[M('gerutscht')] === 3 && /Alle drei Rutschen/.test(gesagt(T)), gesagt(T));
  const da = [...Array(60).keys()].map(i => KL.turnt({ ...L(T), ms: L(T).ms + i * 700 }, S(T))); assert.ok(da.every(l => l.length === 3)); for (const art of ['netz', 'bruecke', 'rutsche']) assert.ok(da.some(l => l.some(q => q.oben && q.art === art)), `Kinder: ${art}`);
});

test('Jeder Fund ist in dieser Datei einmal so vergeben worden, wie ein Spieler ihn bekommt', () => { // zuletzt: braucht die Tests davor
  const da = new Set(WELTEN.flatMap(T => Object.keys(T.welt.stand.alben[FUNDE] || {}))); assert.deepEqual(EINTRAEGE.map(e => e[0]).filter(id => !da.has(M(`e-${id}`))), []);
});

