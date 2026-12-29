// Park-Welt, Paket „maschinen“: Was man tut, hat die Folge, die da steht. Jede Kette wird so gespielt, wie der Spieler sie spielt: hingehen, antippen, auswählen, warten.
import test from 'node:test';
import { assert, K, F, M, REG, FUNDE, FOTOS, frisch, stell, uhr, tippe, sprich, waehle, hat, flag, gesagt, nahDran } from './maschinen-hilfe.mjs';
import * as U from '../../js/park/maschinen/takt.js';
import { EINTRAEGE, MOTIVE, VENTILE } from '../../js/park/maschinen/sammeln.js';
import { VERSTECKE, versteck } from '../../js/park/maschinen/wagen.js';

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

test('Kohlen-Lore: fährt nach Fahrplan, schreibt an, wird einmal bezahlt oder am nächsten Tag abgerechnet', () => {
  const T = frisch({ sats: 100_000 }); uhr(T, '10:12'); assert.match(tippe(T, 'halt-1').text, /10:18/); waehle(T, /^Auf die Lore warten \(10:18\)/); fertig(T); for (let i = 0; i < 60 && L(T).min < 618; i++) T.vor(0.5);
  assert.match(tippe(T, 'halt-1').text, /steht hier bis 10:24/); waehle(T, 'An den Tresen'); assert.equal(T.welt.blatt.art, 'karte'); const geld = T.e.sats;
  kauf(T, 'p-kohle'); assert.equal(S(T).tasche[M('kohle')], 2); assert.equal(T.e.sats, geld, 'nichts einzeln abgebucht'); assert.equal(flag(T, 'rechnung'), 450);
  uhr(T, '10:31'); tippe(T, 'halt-2'); waehle(T, 'An den Tresen'); kauf(T, 'p-lakritz'); assert.equal(flag(T, 'rechnung'), 740); assert.ok(hat(T, 'lakritz'));
  uhr(T, '11:31'); tippe(T, 'halt-2'); waehle(T, /^Rechnung bitte \(7,40 Euro\)/); assert.equal(flag(T, 'rechnung'), undefined); assert.equal(T.e.sats, geld - Math.round(7.4 * K.satsJeEuro({ env: T.env })));
  uhr(T, '11:35'); tippe(T, 'halt-2'); waehle(T, 'An den Tresen'); kauf(T, 'p-glut'); const v = T.e.sats; T.welt.zu(); uhr(T, '23:59'); uhr(T, '05:30'); vor(T, 2); assert.equal(flag(T, 'rechnung'), undefined); assert.ok(T.e.sats < v, 'über Nacht abgerechnet');
  uhr(T, '19:00'); assert.match(tippe(T, 'halt-0').text, /Für heute ist sie durch/);
});

for (const weg of ['laufen', 'tippen', 'ansprechen']) test(`Kinderwagen: gesucht, gefunden, zurück durch ${weg}; danach steht er in Bucht eins und die Mutter ist ruhig`, () => {
  const T = frisch(); uhr(T, '11:00'); T.welt.stelle({ ereignis: M('wagen-weg') }); T.welt.takt(16); for (let i = 0; i < 5; i++) T.vor(1);
  assert.match(sprich(T, 'mutter').text, /Blau/); waehle(T, 'Wir suchen ihn'); const i = VERSTECKE.indexOf(versteck(L(T))); T.welt.zu();
  for (const [n] of VERSTECKE.entries()) if (n !== i) { tippe(T, `wagen-${n + 1}`); assert.notEqual(T.welt.blatt?.art, 'akt'); T.welt.zu(); }
  tippe(T, `wagen-${i + 1}`); if (T.welt.blatt?.art !== 'akt') T.welt.los?.(); T.welt.takt(16); assert.equal(flag(T, 'schiebt'), true, JSON.stringify(T.welt.blatt)?.slice(0, 200));
  assert.equal(S(T).flags['ziel-ort'], 'park.info-ma', 'die Spur führt hin'); stell(T, 'park', 266, 356); vor(T, 1); assert.equal(flag(T, 'schiebt'), true, 'noch zwanzig Felder weg'); if (weg === 'laufen') { stell(T, 'park', 249, 352); vor(T, 1); } else if (weg === 'tippen') { tippe(T, 'bucht-1'); T.welt.takt(16); } else { sprich(T, 'mutter'); waehle(T, 'Wagen hinstellen'); T.welt.takt(16); }
  assert.equal(flag(T, 'wagen-da'), L(T).tag); assert.equal(flag(T, 'schiebt'), undefined); assert.ok(hat(T, 'wagen')); vor(T, 1); assert.match(sprich(T, 'mutter').text, /schläft|Engel/);
});

test('Ölrunde, Rohrpost, Schrift und Spind: jede Kette endet mit dem, was sie verspricht', () => {
  const T = frisch(); uhr(T, '11:00');
  sprich(T, 'schmierer'); waehle(T, 'Ölkanne ausleihen'); for (const n of [1, 2, 3, 4]) { tippe(T, `oel-${n}`); assert.ok(U.geoelt(L(T), S(T), n)); } assert.ok(hat(T, 'oel')); const geld = T.e.sats; sprich(T, 'schmierer'); waehle(T, 'Lohn nehmen'); assert.equal(T.e.sats, geld + 400); assert.equal(S(T).tasche[M('oel')] || 0, 0);
  K.gib(S(T), M('kohle'), 1); tippe(T, 'rohrpost-ein'); waehle(T, 'Zuckerkohle hineinlegen'); sprich(T, 'heizerin'); waehle(T, 'Danke'); assert.equal(S(T).tasche[M('lampe')], 1);
  uhr(T, '21:00'); assert.match(tippe(T, 'spind').text, /Lampe/); T.welt.zu(); K.trage(S(T), M('lampe')); T.welt.takt(16); for (const id of ['ventil', 'walzwerk', 'tor']) tippe(T, `schrift-${id}`);
  tippe(T, 'spind'); waehle(T, '2 – 8 – 4'); assert.ok(!hat(T, 'spind')); tippe(T, 'spind'); waehle(T, '4 – 8 – 2'); assert.ok(hat(T, 'spind') && hat(T, 'schrift'));
});

test('Schippen, Mauer, Totpunkt, Ventilorgel, Münze, Kater, Gitter, Schatten, Rutsche, Bär, Stahltor', () => {
  const T = frisch(); uhr(T, '14:00');
  sprich(T, 'heizerin'); waehle(T, 'Schippen helfen'); T.welt.los?.(); fertig(T); assert.ok(hat(T, 'schippen')); assert.ok(flag(T, 'geheizt') > U.absMin(L(T))); const a = U.druck({ ...L(T), min: 903 }, { flags: {} }), b = U.druck({ ...L(T), min: 903 }, { flags: { [M('geheizt')]: 1e9 } }); assert.ok(b > a, 'mehr Druck');
  tippe(T, 'waschen'); assert.ok(!K.aktivVon(S(T)).includes(M('russ')));
  for (let i = 0; i < 40 && !hat(T, 'totpunkt'); i++) { const q = U.totpunkt(U.winkel(L(T), S(T))); if (q < 0.05 || q > 0.95) { tippe(T, 'totpunkt'); waehle(T, 'Jetzt!'); } T.e.t += 170; T.welt.takt(16); } assert.ok(hat(T, 'totpunkt'));
  VENTILE.forEach((_, n) => tippe(T, `ventil-${n + 1}`)); assert.ok(hat(T, 'orgel')); assert.ok(T.e.toene.some(x => Array.isArray(x) && x.length === 5));
  tippe(T, 'kerbe'); waehle(T, 'Münze hineinlegen'); vor(T, 62); tippe(T, 'kerbe'); waehle(T, 'Mitnehmen'); assert.ok(hat(T, 'muenze'));
  uhr(T, '16:00'); sprich(T, 'kolben'); waehle(T, 'Streicheln'); assert.ok(hat(T, 'kater')); tippe(T, 'horchen'); waehle(T, 'Ohr ans Gitter'); assert.ok(hat(T, 'horchen'));
  tippe(T, 'rutsche'); waehle(T, 'Rutschen'); assert.ok(hat(T, 'rutsche')); uhr(T, '18:30'); tippe(T, 'schatten'); waehle(T, 'Ein Zahnrad'); assert.ok(hat(T, 'schatten'));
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
