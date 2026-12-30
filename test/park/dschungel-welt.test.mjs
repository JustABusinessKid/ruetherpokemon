// Park-Welt, Paket „dschungel“: gespielt durch die Laufzeit, wie es ein Spieler täte: hingehen, antippen, wählen, warten. Was danach anders ist, steht im Stand oder in der Welt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, fakeG, KARTEN, ORTE } from './hilfe.mjs';
import * as F from '../../js/ibiza/figuren.js';
import * as K from '../../js/ibiza/kern.js';
import paket from '../../js/park/dschungel/index.js';
import { setSimulation } from '../../js/park/simwelt.js';
import { programm } from '../../js/ibiza/wege.js';
import { FUNDE } from '../../js/park/dschungel/funde.js';
import { FOTOS, BLUETEN } from '../../js/park/dschungel/pfad.js';
import { zeremonien } from '../../js/park/dschungel/gemein.js';
import { simulation } from '../../js/park/sim/index.js';
import { sturz, STURZ, ZIELE, KALEBASSE, faehrt } from '../../js/park/bild/dschungel.js';

const G = F.gitter(KARTEN.park), D = 'dschungel-';
const start = (o = {}) => { const T = testWelt(o); T.view('park', 300, 142, 3); T.welt.stelle({ zeit: '12:00', gib: { generalschluessel: 1 } }); return T; };
const S = T => T.e.save, alb = (T, a) => Object.keys(S(T).alben[D + a] || {}).map(x => x.replace(/^dschungel-[a-z]-/, '')), flag = (T, f) => S(T).flags[D + f];
const texte = T => T.welt.blatt?.wahl?.map(o => o.text) || [], gesagt = (T, t) => T.e.gesagt.some(x => x.includes(t));
function waehle(T, text) { const i = texte(T).findIndex(t => t === text); assert.ok(i >= 0, `„${text}“ steht nicht zur Wahl: ${texte(T).join(' | ')} (${T.welt.blatt?.text})`); T.welt.waehle(i); return T.welt.blatt?.text || T.e.gesagt.at(-1) || ''; }
const hin = (T, x, y) => { T.welt.zu(); T.view('park', x, y, 3); T.vor(0.1); };
const lauf = (T, sek, schritt = 250) => { for (let t = 0; t < sek * 1000; t += schritt) { T.e.t += schritt; T.welt.takt(schritt); } };
const fig = (T, id) => F.figur(T.welt.figuren, D + id), wo = (T, id) => { const p = F.stand(T.welt.figuren, fig(T, id), T.welt.lage); return p && { ...p, x: Math.floor(p.x), y: Math.floor(p.y) }; };
const rede = (T, id) => { T.welt.zu(); const b = T.welt.sprich(D + id); assert.ok(b, `${id} redet nicht`); return b.text; };
const punkt = (T, id) => { T.welt.zu(); T.welt.punkt(D + id); return T.welt.blatt; };
const morgen = (T, zeit = '12:00') => { T.welt.zu(); const tag = T.welt.lage.tag; T.welt.stelle({ zeit: '04:50' }); T.vor(15); T.welt.stelle({ zeit }); assert.ok(T.welt.lage.tag > tag, 'neuer Tag'); };
const akt = (T, max = 60) => { for (let i = 0; i < max * 12 && T.welt.akt; i++) lauf(T, 0.5, 250); assert.equal(T.welt.akt, null, 'die Aktivität geht zu Ende'); };

test('Wer wo steht: Jede Figur steht zu ihrer Zeit auf ihrem Feld, und von dort ist ein freies Feld in Sprechweite', () => {
  const T = start(), nah = (x, y) => { const f = F.naheFrei(G, x, y, 6); return Math.hypot(f[0] - x, f[1] - y); };
  const platz = { amalia: [280, 107], ottokar: [274, 105], ruprecht: [298, 180], tau: [269, 112], runa: [254, 159], knut: [400, 206], elster: [342, 197], holger: [272, 143], mats: [270, 142], tukan: [289, 110], affe: [261, 158], katze: [293, 183], python: [260, 125], ameisen: [303, 149], leguan: [304, 174], papagei: [282, 107], krokodil: [265, 98], kolibri: [301, 110], spatz: [276, 135] };
  for (const [id, [x, y]] of Object.entries(platz)) { const p = wo(T, id); assert.ok(p && p.karte === 'park' && Math.abs(p.x - x) <= 1 && Math.abs(p.y - y) <= 1, `${id}: ${p?.karte} ${p?.x}/${p?.y} statt ${x}/${y}`); assert.ok(nah(x, y) <= 4.2, `${id} ist zu weit vom Weg`); }
  T.welt.stelle({ zeit: '19:00' }); assert.equal(wo(T, 'kolibri')?.karte ?? null, null, 'der Kolibri lädt'); assert.ok(wo(T, 'flughund')); assert.equal(wo(T, 'leguan')?.karte ?? null, null);
  T.welt.stelle({ zeit: '21:30' }); T.vor(20); for (const id of ['amalia', 'tukan', 'runa', 'tau']) assert.equal(wo(T, id)?.karte ?? null, null, `${id} hat Feierabend`); assert.equal(wo(T, 'doerte').karte, 'park', 'die Figurentechnik fängt an');
});

test('Gewitter: Die Leute gehen ins Expeditionscafé, die Tiere bleiben sitzen', () => {
  const T = start({ wetter: 'gewitter' }); T.vor(20);
  for (const id of ['amalia', 'ottokar', 'ruprecht', 'elster', 'mats']) assert.equal(wo(T, id).karte, 'park-expeditionscafe', id); assert.equal(wo(T, 'tukan').karte, 'park');
  T.view('park-expeditionscafe', 6, 9, 3); T.vor(1); assert.match(rede(T, 'amalia'), /Gewitter/);
});

test('Das Forscherbuch von vorn: Jeder Schritt steht im Buch, die goldene Spur zeigt hin, am Ende ist das Idol wach und der Hut auf dem Kopf', () => {
  const T = start(), ziel = () => S(T).flags['ziel-ort']; hin(T, 279, 108);
  rede(T, 'amalia'); waehle(T, 'Was sucht ihr hier?'); assert.match(waehle(T, 'Wir machen das'), /Die Sonne.*Bogen/s); assert.equal(flag(T, 'schritt'), 1); assert.equal(S(T).tasche[`${D}forscherbuch`], 1);
  // Die Spur liegt noch, wenn man losgeht (die Ansicht löscht sie am Ziel), und endet auf einem freien Feld, von dem man das Zeichen antippt
  const male = () => { const v = T.view('park', T.welt.stand.ort.x, T.welt.stand.ort.y, 3), u = v.st.units[0]; v.st.objs ||= []; v.ebene.male('boden', fakeG(), { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }, 0); };
  const amZiel = (n, [x, y] = ZIELE[n]) => { T.welt.zu(); T.vor(0.1); male(); const o = K.ortDaten(ziel()); assert.ok(o, `Spur zu Schritt ${n}`); const [a, b] = o.rect; assert.ok(G.frei(a, b) && Math.hypot(a + 0.5 - x, b + 0.5 - y) < 4, `die Spur endet beim Zeichen ${n}: ${ziel()}`); };
  amZiel(1); T.welt.benutze(`${D}forscherbuch`); assert.ok(gesagt(T, 'Die Sonne hat Durst')); assert.equal(S(T).tasche[`${D}forscherbuch`], 1, 'das Buch bleibt');
  hin(T, 265, 118); punkt(T, 'z-sonne'); waehle(T, 'Zum Lager drehen'); assert.equal(flag(T, 'schritt'), 1, 'falsch herum'); punkt(T, 'z-sonne'); waehle(T, 'Zum Teich drehen'); assert.equal(flag(T, 'schritt'), 2); amZiel('2, Wasser', KALEBASSE);
  hin(T, 268, 137); punkt(T, 'z-frosch'); delete S(T).flags['ziel-ort']; punkt(T, 'z-frosch'); assert.match(T.welt.blatt.text, /Kalebasse/); waehle(T, 'Die Kalebasse hineinleeren'); assert.equal(flag(T, 'schritt'), 2, 'ohne Wasser geht es nicht'); assert.ok(gesagt(T, 'am Teich')); amZiel('2, Wasser', KALEBASSE); delete S(T).flags['ziel-ort']; T.welt.benutze(`${D}forscherbuch`); assert.ok(gesagt(T, 'Erst Wasser holen')); amZiel('2, Wasser', KALEBASSE);
  hin(T, 267, 104); punkt(T, 'kalebasse'); assert.equal(S(T).tasche[`${D}wasser`], 1); amZiel(2); hin(T, 268, 137); punkt(T, 'z-frosch'); waehle(T, 'Die Kalebasse hineinleeren'); assert.equal(flag(T, 'schritt'), 3); assert.equal(S(T).tasche[`${D}wasser`] || 0, 0); amZiel(3);
  hin(T, 271, 136); punkt(T, 'z-katze'); waehle(T, 'Anfassen'); T.welt.zu(); punkt(T, 'z-katze'); assert.match(T.welt.blatt.text, /Augen zu/); T.vor(6); punkt(T, 'z-katze'); waehle(T, 'Zurückstarren'); if (T.welt.blatt?.art === 'rede') T.welt.weiter(); assert.equal(T.welt.akt?.id, `${D}starren`); akt(T); assert.equal(flag(T, 'schritt'), 4); amZiel(4);
  hin(T, 294, 141); punkt(T, 'z-trommel'); waehle(T, 'Kurz'); waehle(T, 'Lang'); assert.match(T.welt.blatt.text, /Falsch/); waehle(T, 'Noch mal'); waehle(T, 'Kurz'); waehle(T, 'Kurz'); waehle(T, 'Lang'); assert.equal(flag(T, 'schritt'), 5); amZiel(5);
  hin(T, 294, 109); const sats = T.e.sats; punkt(T, 'z-idol'); waehle(T, 'Hand auf die Stirn'); T.vor(0.2); assert.ok(T.e.sats >= sats + 1500); assert.ok(T.welt.lage.ereignisse.includes(`${D}erwacht`)); assert.equal(flag(T, 'schritt'), 6);
  T.vor(4); assert.equal(wo(T, 'amalia').x, 293, 'die Expedition kommt zum Idol'); assert.match(rede(T, 'amalia'), /Gold/); assert.equal(wo(T, 'trommler#0')?.y ?? wo(T, 'trommler').y, 182);
  T.vor(26); hin(T, 279, 108); assert.match(rede(T, 'amalia'), /geweckt/); assert.equal(S(T).tasche[`${D}hut`], 1); T.welt.zu(); punkt(T, 'z-idol'); assert.match(T.welt.blatt.text, /Zweimal am Tag/);
  morgen(T); hin(T, 294, 109); const vorher = T.e.sats; punkt(T, 'z-idol'); waehle(T, 'Hand auf die Stirn'); T.vor(0.2); assert.ok(T.welt.lage.ereignisse.includes(`${D}erwacht`), 'am nächsten Tag wieder'); assert.equal(T.e.sats, vorher, 'die Belohnung gibt es einmal');
});

test('Der Antrag: Mit dem Schlüssel des Chefs wird er bewilligt, ohne ihn nicht; die Professorin vergisst es nie', () => {
  for (const chef of [true, false]) { const T = start(); T.welt.stelle({ flag: { [`${D}schritt`]: 6, [`${D}hut`]: true } }); if (!chef) K.nimm(S(T), 'generalschluessel', 1); hin(T, 279, 108); rede(T, 'amalia'); waehle(T, 'Bewilligt, zwei Jahre'); assert.equal(flag(T, 'antrag'), chef ? 'ja' : undefined); if (chef) assert.match(rede(T, 'amalia'), /zweites Zelt/); else assert.ok(gesagt(T, 'Parkleitung')); }
});

test('Die Tiere: Jedes lässt sich ein, jede Antwort bringt es ins Album; dreizehn Stück mit dem Spatz', () => {
  const tiere = paket.figuren.filter(f => f.tags.includes('tier')), wann = { flughund: '19:00', frosch: '12:00' }; assert.equal(tiere.length, 13);
  for (const f of tiere) { const id = f.id.slice(D.length); if (id === 'spatz') continue;
    for (const [n, o] of f.rede.at(-1).wahl.entries()) { const T = start({ wetter: id === 'frosch' ? 'regen' : 'schoen' }); T.welt.stelle({ zeit: wann[id] || '12:00' }); const p = wo(T, id); assert.ok(p, `${id} ist da`); hin(T, ...F.naheFrei(G, p.x, p.y, 6)); rede(T, id); if (typeof o.wenn === 'function' && !o.wenn(K.kontext(S(T), T.welt.lage))) continue; waehle(T, texte(T)[n]); assert.deepEqual(alb(T, 'tiere'), [id], `${id}, Antwort ${n + 1}`); } }
  const T = start(); hin(T, 278, 134); T.welt.stelle({ zeit: '10:00' }); punkt(T, 'kruemel-p'); assert.equal(T.welt.akt?.id, `${D}kruemel`); akt(T); assert.deepEqual(alb(T, 'tiere'), ['spatz']); assert.match(rede(T, 'elster'), /Spatz/);
});

test('Frosch und Nebel: Trocken ist er nicht da. Der Nebelmeister hört auf den Chef, dann kommt er heraus, und Mats bekommt seine Auskunft', () => {
  const T = start(); assert.equal(wo(T, 'frosch')?.karte ?? null, null); hin(T, 268, 111); rede(T, 'tau'); waehle(T, 'Alle Düsen auf einmal'); T.vor(0.5); assert.ok(T.welt.lage.ereignisse.includes(`${D}nebelstoss`)); T.vor(3); assert.ok(wo(T, 'frosch'), 'der Frosch hält es für Regen');
  hin(T, 268, 137); rede(T, 'frosch'); waehle(T, 'Leise fotografieren'); hin(T, 271, 142); assert.match(rede(T, 'mats'), /Wo\?/); waehle(T, 'Vor dem Steinfrosch am Wasserfall, wenn es nass ist'); assert.ok(alb(T, 'fotos').includes('farn')); T.vor(1); assert.match(rede(T, 'mats'), /Bilder|Eis/); assert.match(rede(T, 'holger'), /Frosch gezeigt/);
  rede(T, 'tau'); assert.ok(!texte(T).includes('Weitermachen')); waehle(T, 'Dichter Nebel'); assert.equal(flag(T, 'nebel'), 2); assert.match(rede(T, 'ruprecht'), /Nebel/); K.nimm(S(T), 'generalschluessel', 1); rede(T, 'tau'); assert.ok(!texte(T).includes('Weniger Nebel'), 'ohne Schlüssel hört er auf niemanden');
});

test('Der Affe klaut das Dosenbier, hält es hoch, und am nächsten Tag hat es der Koch', () => {
  const T = start(); T.welt.stelle({ gib: { dosenbier: 1 } }); hin(T, 262, 161); lauf(T, 2); assert.equal(S(T).tasche.dosenbier || 0, 0, 'weg ist sie'); lauf(T, 9); assert.equal(wo(T, 'affe').als.ansicht, 'dose'); assert.match(rede(T, 'affe'), /hält die Dose hoch/); waehle(T, 'Gut, behalt sie');
  morgen(T); hin(T, 275, 109); assert.match(rede(T, 'ottokar'), /Affe hat gestern/); waehle(T, 'Ja, danke'); assert.equal(S(T).tasche.dosenbier, 1); assert.doesNotMatch(rede(T, 'ottokar'), /Affe/);
  for (const [r, n] of [[0.1, 1], [0.9, 0]]) { const T2 = start({ rng: () => r }); T2.welt.stelle({ gib: { dosenbier: 1 } }); hin(T2, 262, 161); lauf(T2, 2); rede(T2, 'affe'); waehle(T2, 'Zurückholen'); assert.equal(S(T2).tasche.dosenbier || 0, n); T2.welt.zu(); T2.vor(0.5);
    assert.notEqual(wo(T2, 'affe').als?.ansicht, 'dose', 'er hält keine Dose mehr hoch'); assert.match(rede(T2, 'affe'), n ? /Kapuzineraffe/ : /riecht nach Bier/); morgen(T2); hin(T2, 275, 109); const o = rede(T2, 'ottokar'); if (n) assert.doesNotMatch(o, /Affe/); else { assert.match(o, /Leer/); assert.ok(!texte(T2).includes('Ja, danke'), 'eine leere Dose gibt es nicht voll zurück'); assert.doesNotMatch(rede(T2, 'ottokar'), /Affe/); } }
});

test('Was man heute tut, merkt man morgen: Papagei, Faultier, Tukan nach der Ölung, Opferschale, Linsen', () => {
  const T = start(); hin(T, 281, 108); rede(T, 'papagei'); waehle(T, '„Der Chef zahlt!“ beibringen'); hin(T, 296, 140); rede(T, 'faultier'); waehle(T, 'Anfeuern'); hin(T, 268, 91); const sats = T.e.sats; punkt(T, 'f-altar-p'); waehle(T, '100 Sats opfern'); assert.equal(T.e.sats, sats - 100);
  hin(T, 275, 109); rede(T, 'ottokar'); waehle(T, 'Umrühren'); rede(T, 'ottokar'); const satt = S(T).werte.satt; waehle(T, 'Einen Löffel probieren'); assert.ok(S(T).werte.satt > satt); rede(T, 'ottokar'); waehle(T, 'Einen Löffel probieren'); assert.ok(gesagt(T, 'Ein Löffel am Tag'));
  T.welt.zu(); T.welt.stelle({ zeit: '21:30' }); T.vor(20); const p = wo(T, 'doerte'); T.view('park', p.x, p.y, 3); rede(T, 'doerte'); waehle(T, 'Die Taschenlampe halten');
  morgen(T); hin(T, 279, 108); T.welt.stelle({ flag: { [`${D}schritt`]: 1 } }); assert.match(rede(T, 'amalia'), /Zeichen/); assert.match(rede(T, 'tukan'), /bis zum Boden/); assert.match(rede(T, 'faultier'), /weiter vorn/); hin(T, 268, 91); assert.match(punkt(T, 'f-altar-p').text, /Reinigung/); hin(T, 281, 109); T.welt.stelle({ werte: { satt: 90 } }); const laut = []; for (let i = 0; i < 24; i++) { lauf(T, 0.25); laut.push(...T.welt.blasen.map(b => b.text)); } assert.ok(laut.includes('Der Chef zahlt! Der Chef zahlt!'), `der Papagei kann es: ${[...new Set(laut)].join(' | ')}`);
});

test('Versteckte Stellen: Jede ist zu Fuß erreichbar, jede bringt einen Eintrag; Lindwurm und die Ameisen führen zur nächsten', () => {
  assert.ok(FUNDE.length >= 12); const T = start({ rng: () => 0.1 });
  hin(T, 298, 181); rede(T, 'ruprecht'); waehle(T, 'Was gibt es noch zu finden?'); assert.equal(S(T).flags['ziel-ort'], 'dschungel-f-truhe-p');
  hin(T, 303, 173); punkt(T, 'ohr'); waehle(T, '„Hinter dir steht ein Faultier.“');
  for (const f of FUNDE) { assert.deepEqual(K.ortDaten(f.weg)?.rect.slice(0, 2), f.vor, `${f.weg}: die Spur endet davor`); assert.ok(f.at && Math.hypot(f.at[0] - f.vor[0], f.at[1] - f.vor[1]) < 7.5, `${f.id}: vom Standplatz aus zu sehen`); const [x, y] = F.naheFrei(G, ...f.vor, 2); hin(T, x, y); const b = punkt(T, `${f.id.slice(D.length)}-p`); assert.ok(b, f.id); assert.ok(b.text.length > 30); const o = f.wahl.find(w => JSON.stringify([w.wirkung, w.gut]).includes('dschungel-funde')); waehle(T, o.text); assert.ok(alb(T, 'funde').includes(f.id.slice(12)), f.id); }
  assert.equal(alb(T, 'funde').length, FUNDE.length); hin(T, 298, 181); rede(T, 'ruprecht'); assert.match(waehle(T, 'Was gibt es noch zu finden?'), /fertig/); hin(T, 279, 108); T.welt.stelle({ flag: { [`${D}schritt`]: 6, [`${D}hut`]: true, [`${D}antrag`]: 'ja' } }); assert.match(rede(T, 'amalia'), /Schwester/);
  assert.ok(gesagt(T, 'Karte ist fertig') || T.e.sats > 5000, 'die Karte wird belohnt');
});

test('Der Flüsterkopf sagt den Satz, den man dem anderen ins Ohr gesagt hat', () => {
  const T = start(); hin(T, 289, 185); assert.match(punkt(T, 'f-kopf-p').text, /wartet er auf Text/); hin(T, 303, 173); punkt(T, 'ohr'); waehle(T, '„Wer das hört, zahlt das Eis.“'); hin(T, 289, 185); assert.match(punkt(T, 'f-kopf-p').text, /Wer das hört, zahlt das Eis/);
});

test('Fotos: Jedes Motiv hat seine Zeit. Der Sturz gelingt nur, wenn das Boot fällt, der Regenbogen nur im Dunst', () => {
  setSimulation(null); try {
    const wann = { fallnacht: ['18:40'], nebel: ['07:00'], reif: ['12:00', 'frost'], trommeln: ['11:33'], regenbogen: ['12:30'] };
    for (const f of FOTOS) { const id = f.id.slice(12), [zeit, wetter] = wann[id] || ['12:00'], T = start({ wetter: wetter || 'schoen' }), O = f.ort && ORTE[f.ort].spots[f.platz][0];
      if (['expedition'].includes(id)) T.welt.stelle({ flag: { [`${D}schritt`]: 1 } }); T.welt.zu(); T.view(f.ort ? ORTE[f.ort].map : 'park', ...(O ? [Math.floor(O[0]), Math.floor(O[1])] : F.naheFrei(G, ...f.at, 2)), 3); T.welt.stelle({ zeit }); if (id === 'gold') { T.welt.stelle({ ereignis: `${D}erwacht` }); T.vor(0.2); }
      const s = () => sturz(T.welt.lage).s; if (f.nur) { while (s() > 0.5) { T.e.t += 200; T.welt.takt(200); } assert.equal(f.nur({ l: T.welt.lage, s: S(T) }), false); punkt(T, `${f.id.slice(D.length)}-p`); assert.deepEqual(alb(T, 'fotos'), [], `${id}: zu früh`); while (!f.nur({ l: T.welt.lage, s: S(T) })) { T.e.t += 200; T.welt.takt(200); } }
      punkt(T, `${f.id.slice(D.length)}-p`); assert.deepEqual(alb(T, 'fotos'), [id]); }
  } finally { setSimulation(); }
});

test('Der Sturz richtet sich nach der Simulation: Störung heißt kein Boot und kein Motiv, fehlt sie, gilt die Uhr', () => {
  setSimulation(null); try { const T = start(); assert.equal(faehrt(T.welt.kontext()), true); T.welt.stelle({ zeit: '20:30' }); assert.equal(faehrt(T.welt.kontext()), false); } finally { setSimulation(); }
  let status = 'offen'; const bahn = f => ({ ...f, status, grund: '', defekt: status === 'offen' ? '' : 'Bergförderer klemmt' });
  setSimulation(ctx => { const X = simulation(ctx); return { ...X, lies(n) { const r = X.lies(n); return n !== 'bahnen' ? r : { ...r, fahrgeschaefte: Object.fromEntries(Object.entries(r.fahrgeschaefte).map(([id, f]) => [id, f.name === 'Pyramide: Wildwasserbahn' ? bahn(f) : f])) }; } }; });
  try { const T = start(); T.vor(1); hin(T, 353, 196); assert.equal(faehrt(T.welt.kontext()), true, 'sie fährt'); assert.ok(punkt(T, 'm-sturz-p') !== undefined && gesagt(T, 'Klick') || gesagt(T, 'KLICK'), 'das Motiv ist da');
    status = 'stoerung'; T.vor(1); assert.equal(faehrt(T.welt.kontext()), false, 'sie steht'); const n = T.e.gesagt.length; punkt(T, 'm-sturz-p'); assert.equal(T.e.gesagt.slice(n).some(x => /klick/i.test(x)), false, 'kein Motiv');
  } finally { setSimulation(); }
});

test('Lagerfeuer: vier Abende, vier Geschichten, der Reihe nach; die Expedition sitzt drum herum', () => {
  const Z = start(); hin(Z, 275, 108); Z.welt.stelle({ zeit: '18:00' }); lauf(Z, 170, 500); assert.ok(Z.welt.lage.ereignisse.includes(`${D}lagerfeuer`)); for (const [id, x] of [['amalia', 279], ['ottokar', 278], ['ruprecht', 274]]) assert.equal(wo(Z, id).x, x, `${id} sitzt um 18:34 am Feuer`);
  const T = start(), soll = ['linsen', 'karte', 'kiste', 'schwester'];
  for (let i = 0; i < 4; i++) { if (i) morgen(T, '18:35'); else T.welt.stelle({ zeit: '18:35' }); hin(T, 275, 108); T.vor(3); if (!i) { assert.ok(T.welt.lage.ereignisse.includes(`${D}lagerfeuer`)); assert.equal(wo(T, 'ruprecht').x, 274); assert.equal(wo(T, 'wanja').x, 273); } punkt(T, 'sitz-feuer'); assert.equal(T.welt.akt?.id, `${D}feuer`); akt(T); assert.deepEqual(alb(T, 'geschichten'), soll.slice(0, i + 1)); }
  punkt(T, 'sitz-feuer'); akt(T); assert.equal(alb(T, 'geschichten').length, 4); assert.ok(gesagt(T, 'Heute erzählt keiner mehr'), 'zweimal am selben Abend');
  const neu = []; for (let i = 0; i < 4; i++) { morgen(T, '18:35'); hin(T, 275, 108); T.vor(3); const n = T.e.gesagt.length; punkt(T, 'sitz-feuer'); akt(T); T.vor(0.5); neu.push(T.e.gesagt.slice(n).find(x => /von vorn|noch einmal|Kiste neun|Sandkasten/.test(x))); } assert.equal(new Set(neu.filter(Boolean)).size, 4, `ab dem fünften Abend geht es von vorn los, jedes Mal anders: ${neu}`);
  const R = start({ wetter: 'regen' }); R.welt.stelle({ zeit: '18:35' }); assert.ok(!R.welt.lage.ereignisse.includes(`${D}lagerfeuer`), 'bei Regen brennt nichts');
});

test('Trommeln: dreimal am Tag ziehen die drei zum Tempelplatz, die vierte Trommel ist frei; mitgemacht heißt: der Rhythmus sitzt', () => {
  const alle = T => ['trommler#0', 'trommler#1', 'trommler#2'].map(i => wo(T, i)), Z = start(); hin(Z, 316, 182); Z.welt.stelle({ zeit: '11:05' }); assert.ok(alle(Z).every(p => p.y < 100)); lauf(Z, 127, 500); // ohne Sprung: elf Uhr einunddreißig
  assert.ok(Z.welt.lage.ereignisse.includes(`${D}trommeln`)); assert.deepEqual(alle(Z).map(p => p.y > 175 && !p.geht), [true, true, true], 'zu Beginn stehen alle drei an ihren Trommeln');
  const T = start(); T.welt.stelle({ zeit: '11:00' }); const prog = programm(T.welt.kontext()).filter(z => z.id.startsWith(D)).map(z => z.id); assert.ok(prog.includes(`${D}trommeln`) && !prog.includes(`${D}aufzug`), `im Tagesprogramm steht die Zeremonie, nicht der Anmarsch: ${prog}`); for (const zeit of ['11:33', '14:33', '17:33']) { T.welt.stelle({ zeit }); T.vor(0.5); assert.equal(T.welt.lage.ereignisse.includes(`${D}trommeln`), !T.welt.lage.ereignisse.includes('sicherheit-raeumung'), `${zeit}: getrommelt wird immer, nur nicht bei einer Räumung`); }
  T.vor(3); hin(T, 316, 182); assert.ok(wo(T, 'trommler').y > 175); punkt(T, 'vierte-trommel'); assert.equal(T.welt.akt?.id, `${D}kreis`); akt(T); assert.equal(flag(T, 'takt'), true);
  rede(T, 'trommler'); T.welt.stelle({ zeit: '18:20' }); hin(T, 321, 97); T.vor(4); rede(T, 'trommler'); T.e.toene.length = 0; waehle(T, 'Den Rhythmus vormachen'); assert.equal(T.e.toene.flat().length, 3, 'kurz, kurz, lang ist zu hören');
});

test('Eine Kiste tragen, am Wasserfall sitzen, Wege zeigen lassen', () => {
  const T = start(); T.vor(1); const p = wo(T, 'wanja'); T.view('park', p.x, p.y, 3); rede(T, 'wanja'); waehle(T, 'Eine Kiste tragen'); if (T.welt.blatt?.art === 'rede') T.welt.weiter(); assert.equal(T.welt.akt?.id, `${D}tragen`); const sats = T.e.sats;
  T.view('park', 315, 178, 3); lauf(T, 3); assert.equal(T.e.sats, sats + 150); assert.match(rede(T, 'wanja'), /Für heute/);
  hin(T, 268, 141); const e = S(T).werte.erholung; punkt(T, 'sitz-wasserfall'); assert.equal(T.welt.pose?.haltung ?? T.welt.pose?.art, 'sitzt'); akt(T); assert.ok(S(T).werte.erholung > e + 6);
  hin(T, 254, 161); rede(T, 'runa'); waehle(T, 'Dahin, wo man den Sturz sieht'); assert.equal(S(T).flags['ziel-ort'], 'park.weg-tempelring-3');
});

test('Übergänge: Der Klang wächst und fällt Gassenstück für Gassenstück, die Schleuse zählt mit, und aus der Kälte zurück beschlägt die Linse', () => {
  const T = start(), laut = (x, y) => { hin(T, x, y); lauf(T, 1.2); const q = T.e.kulisse; return (typeof q === 'string' ? JSON.parse(q) : q)?.rauschen?.laut ?? 0; };
  const herein = [[241, 164], [252, 161], [262, 157]].map(p => laut(...p)); assert.ok(herein[0] > 0 && herein[0] < herein[1] && herein[1] < herein[2], `Hafen: ${herein}`);
  const hinaus = [[388, 186], [404, 200], [401, 218]].map(p => laut(...p)); assert.ok(hinaus[0] > hinaus[1] && hinaus[1] > hinaus[2], `Polar: ${hinaus}`); assert.ok(S(T).heute.n[`${D}schleuse`] >= 1);
  hin(T, 401, 240); lauf(T, 1); hin(T, 401, 206); lauf(T, 1); hin(T, 388, 186); lauf(T, 1); assert.ok(gesagt(T, 'Linse beschlägt')); T.welt.stelle({ zeit: '18:30' }); T.welt.stelle({ zeit: '18:30' }); S(T).zust[`${D}beschlagen`] = T.welt.lage.ms + 20_000; hin(T, 266, 147); punkt(T, 'm-fallnacht-p'); assert.deepEqual(alb(T, 'fotos'), []); T.vor(6); lauf(T, 1); punkt(T, 'm-fallnacht-p'); assert.deepEqual(alb(T, 'fotos'), ['fallnacht']);
});

test('Frühlingserwachen: Ohne den Merker keine Blüte und kein Album, mit ihm vier', () => {
  const T = start(), da = b => { hin(T, ...F.naheFrei(G, ...b.at.map(Math.floor), 4)); return punkt(T, `${b.id.slice(D.length)}-p`); };
  for (const b of BLUETEN) assert.equal(da(b), null, `${b.id} blüht im Winter nicht`); T.welt.stelle({ flag: { 'eigentuemer-jahreszeit': 'fruehlingserwachen' } }); for (const [i, b] of BLUETEN.entries()) { assert.ok(da(b), b.id); waehle(T, i % 2 ? 'Daran riechen' : 'Ein Bild fürs Forscherbuch'); } assert.equal(alb(T, 'blueten').length, 4);
});

test('Information Dschungel: Juna sucht ihren Vater. Sie sagt, wo; dort steht er, geht zu Fuß zurück, und sie bedankt sich; am nächsten Tag ist er wieder weg, woanders', () => {
  const T = start({ rng: () => 0.4 }), orte = []; let geld;
  for (let tag = 0; tag < 2; tag++) { if (tag) morgen(T); T.view('park-info-ds', 9, 6, 3); T.vor(0.1); assert.match(rede(T, 'juna'), tag ? /wieder weg/ : /Papa verloren/); const tipp = waehle(T, 'Wir finden ihn'); const ziel = S(T).flags['ziel-ort']; assert.ok(ORTE[ziel]);
    const p = wo(T, 'pohl'); assert.equal(p.karte, 'park'); orte.push(`${p.x}/${p.y}`); assert.ok(tipp.length > 60); const [a, b, c, d] = ORTE[ziel].rect; assert.ok(p.x >= a - 5 && p.x <= c + 5 && p.y >= b - 5 && p.y <= d + 5, `die Spur führt zu ihm: ${ziel}, er steht ${p.x}/${p.y}`);
    hin(T, ...F.naheFrei(G, p.x, p.y, 6)); rede(T, 'pohl'); waehle(T, 'Juna wartet auf Sie'); assert.equal(S(T).flags['ziel-ort'], 'park-info-ds'); T.welt.zu(); lauf(T, 100, 500); const q = wo(T, 'pohl'); assert.equal(q.karte, 'park-info-ds', 'er ist da'); T.view('park-info-ds', 9, 6, 3); T.vor(0.1); geld = T.e.sats; assert.match(rede(T, 'juna'), tag ? /2\. Mal/ : /nie weg/); T.vor(0.1); assert.equal(T.e.sats, geld + 250); assert.match(rede(T, 'juna'), /nicht mehr los/); }
  assert.notEqual(orte[0], orte[1], 'jeden Tag woanders');
  rede(T, 'henni'); waehle(T, 'Regenponchos, bitte'); assert.equal(S(T).tasche['dschungel-poncho'], 5); rede(T, 'henni'); waehle(T, 'Wo ist es gerade leer?'); assert.ok(ORTE[S(T).flags['ziel-ort']]);
});

test('Pyramide: Eine der vier Statuen hat nachts den Kopf gedreht, der Aufseher will wissen welche; die Sphinx fragt einmal am Tag', () => {
  const T = start(), gal = () => { T.welt.zu(); T.view('park-pyramide', 24, 20, 3); T.vor(0.1); }, ids = ['baumeister', 'schreiber', 'waechter', 'koch']; let geld;
  for (let tag = 0; tag < 3; tag++) { if (tag) morgen(T); const auf = []; for (const id of ids) { T.welt.zu(); T.view('park-pyramide', ...{ baumeister: [9, 20], schreiber: [13, 20], waechter: [39, 20], koch: [43, 20] }[id], 3); T.vor(0.1); const b = punkt(T, `ahne-${id}`); if (/verwischt/.test(b.text)) auf.push(b.text.match(/Ahn\w+ \S+?(?=,)/)[0]); if (!tag) { waehle(T, 'Zuhören'); } }
    assert.equal(auf.length, 1, 'genau eine'); gal(); geld = T.e.sats; rede(T, 'quast'); waehle(T, auf[0]); assert.equal(T.e.sats, geld + 150); assert.match(rede(T, 'quast'), tag === 2 ? /Ilse/ : /geklärt/); }
  assert.equal(alb(T, 'ahnen').length, 4); T.welt.zu(); T.view('park-pyramide', 17, 41, 3); T.vor(0.1); punkt(T, 'sphinx'); const richtig = texte(T).find(t => ['Das Boot', 'Die Laterne', 'Ein Loch', 'Die Schlange'].includes(t)); waehle(T, richtig); assert.equal(alb(T, 'ahnen').length, 5); assert.match(punkt(T, 'sphinx').text, /schweigt/);
  const U = start(); U.view('park-pyramide', 24, 20, 3); U.vor(0.1); rede(U, 'quast'); const falsch = texte(U)[(U.welt.lage.tag + 1) % 4]; waehle(U, falsch); rede(U, 'quast'); assert.ok(!texte(U).includes(falsch), 'ein Tipp am Tag');
});

test('Entdeckungen: mindestens 25 ohne den Frühling, jede mit Hinweis; das Album und die Plan-Ebenen zeigen den Stand', () => {
  const n = ['tiere', 'fotos', 'funde', 'geschichten', 'ahnen'].map(a => paket.sammlungen[D + a].eintraege); assert.ok(n.flat().length >= 25, `${n.flat().length}`); for (const e of n.flat()) assert.ok(e.name && e.text && e.hinweis?.length > 12, e.id);
  const T = start(), k = () => T.welt.kontext(); assert.deepEqual(paket.planEbenen('park', k()), []); T.welt.stelle({ flag: { [`${D}schritt`]: 2 } }); assert.deepEqual(paket.planEbenen('park', k())[0].punkte, [KALEBASSE]); T.welt.stelle({ gib: { [`${D}wasser`]: 1 } }); assert.deepEqual(paket.planEbenen('park', k())[0].punkte, [ZIELE[2]]); assert.deepEqual(paket.planEbenen('park-kantine', k()), []);
});

test('Wer mit wem redet: Fragen und Antworten kommen vom richtigen Mund, auch wenn der Papagei näher steht', () => {
  const hoere = (x, y, zeit, wetter) => { let z = 7; const T = start({ wetter, rng: () => (z = z * 16807 % 2147483647) / 2147483647 }), l = []; T.welt.stelle({ zeit }); hin(T, x, y); for (let i = 0; i < 1600; i++) { lauf(T, 0.25); for (const b of T.welt.blasen) if (b.fig?.def) l.push([b.fig.def.id.slice(D.length), b.text]); } return new Map(l.map(([w, t]) => [t, w])); };
  const lager = hoere(278, 108, '10:00'), pfad = hoere(270, 140, '12:40'), nass = hoere(278, 108, '10:00', 'regen');
  for (const [t, wer] of [['Ottokar, was gibt es heute?', 'amalia'], ['Linsen.', 'ottokar'], ['Welcher?', 'ottokar']]) assert.equal(lager.get(t), wer, t); assert.equal(nass.get('Mein Zelt ist undicht.'), 'ottokar');
  for (const [t, wer] of [['Papa, da!', 'mats'], ['Das ist ein Gast mit grünem Pulli.', 'holger'], ['Kann es nicht mal regnen?', 'mats'], ['Es regnet nicht nach Wunsch, Mats.', 'holger']]) assert.equal(pfad.get(t), wer, t);
});

test('Sprechblasen: Jeder Satz passt hinein, der Rahmen kappt bei sechzig Zeichen', () => {
  const l = [], alle = s => [s].flat().filter(t => typeof t === 'string'); for (const f of paket.figuren) { for (const n of f.nah || []) l.push(...alle(n.sagt)); for (const z of f.plausch || []) l.push(...alle(z.zeilen || z)); } for (const s of paket.sprueche) l.push(...alle(s.sagt));
  assert.ok(l.length > 100); assert.deepEqual(l.filter(t => t.length > 60), []);
});

test('Das Idol wacht nur auf, solange die Trommler da sind; sonst sagt es, wann. Geweckt trommeln sie bis zum Schluss', () => {
  for (const [zeit, geht] of [['08:40', false], ['09:05', true], ['19:40', true], ['20:00', false], ['21:00', false], ['02:00', false]]) {
    const T = start(); T.welt.stelle({ zeit, flag: { [`${D}schritt`]: 5 }, gib: { [`${D}forscherbuch`]: 1 } }); hin(T, 294, 109); punkt(T, 'z-idol'); assert.equal(texte(T).includes('Hand auf die Stirn'), geht, zeit); if (!geht) { assert.match(T.welt.blatt.text, /ab neun/); T.welt.benutze(`${D}forscherbuch`); assert.ok(gesagt(T, 'ab neun'), 'auch das Buch sagt es'); continue; }
    waehle(T, 'Hand auf die Stirn'); T.welt.zu(); for (const m of [6, 20]) { T.vor(m); assert.ok(T.welt.lage.ereignisse.includes(`${D}erwacht`)); assert.equal(wo(T, 'trommler')?.y, 182, `${zeit}: Trommler am Platz`); }
  }
  const T = start(); T.welt.stelle({ zeit: '20:00', flag: { [`${D}schritt`]: 5 } }); hin(T, 279, 108); assert.match(rede(T, 'amalia'), /Ab neun/);
});

test('Die Trommler nennen die nächste Zeremonie, die noch kommt', () => {
  const nah = paket.figuren.find(f => f.id === `${D}trommler`).nah.at(-1).sagt.at(-1), um = paket.ereignisse.find(e => e.id === `${D}trommeln`).um; assert.deepEqual(zeremonien(3).map(K.hhmm), um);
  assert.deepEqual([600, 700, 960, 1140].map(min => nah({ l: { min, tag: 3 } })), ['Um halb zwölf wieder am Tempelplatz.', 'Um halb drei wieder am Tempelplatz.', 'Um halb sechs wieder am Tempelplatz.', 'Morgen um halb zwölf wieder am Tempelplatz.']);
});
