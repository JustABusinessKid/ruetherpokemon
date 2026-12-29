// Paket „nacht“: Fahrten im Dunkeln, Kartrennen, Übung, Drohnenrunde, Nachtschicht und alles, was es nur nachts gibt, durchgespielt über die Blätter
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ORTE, KARTEN } from './hilfe.mjs';
import { REG } from '../../js/park/index.js';
import { gitter } from '../../js/ibiza/figuren.js';
import { fahrt } from '../../js/park/sim/bahnen/index.js';
import { setSimulation } from '../../js/park/simwelt.js';
import { BAHNEN, laeuft } from '../../js/park/nacht/fahrten.js';
import * as R from '../../js/park/nacht/rennen.js';
import { GAESTE, fliegt } from '../../js/park/nacht/uebung.js';
import { FUNDE, NUR, FAHRTEN } from '../../js/park/nacht/nacht.js';
import { N, welt, um, naechste, bild, geh, waehle, kann, punkt, sprich, steht, laufe, fertig, hatte } from './nacht-hilfe.mjs';

const nur = (T, id) => hatte(T, NUR, N(`o-${id}`));

test('Fahrten: Swantje zieht durch fünf Stationen, die Gruppe sitzt auf der Schiene und steigt am Zugang wieder aus', () => {
  for (const [b, B] of Object.entries(BAHNEN)) {
    const T = welt({ zeit: B.um[0], n: 3 }); T.vor(8); T.welt.zu(); assert.equal(steht(T, N('swantje')).ort, B.ort, b);
    sprich(T, N('swantje')); waehle(T, b === 'kanal' ? /^Einsteigen$/ : /Scheinwerfer/); assert.ok(T.welt.akt && laeuft(), b);
    laufe(T, 6); const z = laeuft(), q = fahrt(B.bahn, z.s, 0).ort, u = T.v.st.units[0];
    assert.ok(Math.hypot(u.x - q[0] / 1.28, u.y - q[1] / 1.28) < 1.5, `${b}: vorn im Zug`); assert.equal(new Set(T.v.st.units.map(x => `${x.x.toFixed(1)}/${x.y.toFixed(1)}`)).size, 3, `${b}: jeder hat einen Platz`);
    fertig(T); assert.equal(laeuft(), null); assert.ok(hatte(T, FAHRTEN, N(`f-${b}`)), b); assert.ok(!nur(T, 'dunkel'));
    const a = T.e.versetzt.at(-1) || T.v.u, t = ORTE[B.ort].spots.treff[0]; assert.ok(Math.hypot((a.x ?? a.at?.[0]) - t[0], (a.y ?? a.at?.[1]) - t[1]) < 3 || Math.hypot(T.v.u.x - t[0], T.v.u.y - t[1]) < 3, `${b}: zurück am Zugang`);
  }
});
test('Fahrten: „Alles aus“ löscht die Lampen im Park nur für die Fahrt, bei Gewitter fährt nichts, Abbrechen führt an den Zugang', () => {
  let T = welt({ zeit: '20:30' }); sprich(T, N('swantje')); waehle(T, /alles aus/); laufe(T, 2); assert.equal(T.v.ebene.lichtJetzt().lampen, 0); assert.equal(T.v.ebene.lichtJetzt().fenster, 0); fertig(T); assert.ok(nur(T, 'dunkel')); assert.ok(T.v.ebene.lichtJetzt().lampen > 0);
  T = welt({ zeit: '20:30', wetter: 'gewitter' }); sprich(T, N('swantje')); assert.ok(!kann(T, /Mitfahren/));
  T = welt({ zeit: '20:30' }); sprich(T, N('swantje')); waehle(T, /Scheinwerfer/); laufe(T, 3); T.welt.aktKnopf('ab'); T.welt.takt(16); assert.equal(laeuft(), null); assert.ok(!hatte(T, FAHRTEN, N('f-sturz')));
});
test('Kartrennen: Die Strecke liegt ganz im Gang, der Belag wechselt je Nacht, Kalle wird mit jedem Sieg schneller', () => {
  const G = gitter(KARTEN['park-gaenge']); assert.ok(R.RUNDE > 560 && R.RUNDE < 640);
  for (let d = 0; d < R.RUNDE; d += 0.5) { const p = R.punkt(d); assert.ok(G.frei(p.x, p.y), `frei bei ${d}`); }
  for (let tag = 1; tag < 20; tag++) for (const b of R.belag(tag)) assert.ok(G.frei(b.x, b.y));
  assert.notDeepEqual(R.belag(1), R.belag(2));
  const zeit = s => { let t = 0; while (R.kalle(t, s) < R.RUNDE) t += 0.1; return t; }; assert.ok(zeit(0) > zeit(1) && zeit(1) > zeit(2) && zeit(2) > zeit(3)); assert.ok(zeit(3) > R.RUNDE / (3 * 3.9 * 1.25), 'auch der schnellste Kalle ist zu schlagen');
  assert.equal(R.weit(...Object.values(R.punkt(100)).slice(0, 2), 95).toFixed(0), '100'); assert.equal(R.weit(300, 300, 95), 95, 'neben der Strecke zählt nichts');
});
test('Rahmen: Eine Bildschicht kann Türen zuhalten (tuer), solange sie ein Spiel führt', () => {
  const T = welt({ zeit: '21:30', karte: 'park-gaenge', x: 380, y: 366 }), ziel = 'park-dschungelcamp-kueche', da = REG.orte?.has?.(ziel) || KARTEN[ziel] ? ziel : 'park-kantine';
  sprich(T, N('doerte')); waehle(T, /Gegen Kalle/); assert.equal(T.welt.darfDurch(da), false); assert.match(T.e.gesagt.at(-1), /keine Tür/); T.S().in = null; laufe(T, 4); assert.equal(R.rennen(), null); assert.notEqual(T.welt.darfDurch(da), false);
});
const rennen = (T, tempo) => { sprich(T, N('doerte')); waehle(T, /Gegen Kalle|Revanche/); assert.equal(T.S().in, R.KART); let d = 2, i = 0; for (; i < 4000 && R.rennen(); i++) { laufe(T, 0.05, 50); if (R.rennen()?.t > 0) { d = Math.min(R.RUNDE - 0.5, d + tempo * 0.05); const p = R.punkt(d); for (const u of T.v.st.units) { u.x = p.x; u.y = p.y; } } } assert.ok(i < 4000); };
test('Kartrennen: gewinnen und verlieren, Bestzeit bleibt im Stand, Aussteigen beendet das Rennen', () => {
  let T = welt({ zeit: '21:30', karte: 'park-gaenge', x: 380, y: 366 }); rennen(T, 11.4); assert.equal(T.S().merk[N('doerte')].siege, 1); assert.ok(T.S().tasche[N('wimpel')]); assert.ok(nur(T, 'kart')); const best = T.S().pakete.nacht.best; assert.ok(best > 45 && best < 60, String(best));
  T.v.u.x = 370; rennen(T, 5); assert.equal(T.S().merk[N('doerte')].siege, 1); assert.equal(T.S().merk[N('doerte')].letztes, 'zweiter'); assert.equal(T.S().pakete.nacht.best, best);
  T = welt({ zeit: '21:30', karte: 'park-gaenge', x: 380, y: 366 }); sprich(T, N('doerte')); waehle(T, /Gegen Kalle/); laufe(T, 6); assert.ok(R.rennen()); T.welt.aussteigen?.(); if (T.S().in) T.S().in = null; laufe(T, 1); assert.equal(R.rennen(), null);
  assert.deepEqual(REG.pakete.get('nacht').clean({ best: 'x', uebung: 12.4, fremd: 1 }), { uebung: 12 });
});
test('Evakuierungsübung: vier Leute, je ein passender Satz, dann melden am Sammelplatz', () => {
  const T = welt({ zeit: '01:45' }); sprich(T, N('brandmeier')); assert.ok(kann(T, /machen mit/)); um(T, '02:00'); sprich(T, N('brandmeier')); waehle(T, /machen mit/);
  for (const g of GAESTE) { assert.equal(T.S().flags['ziel-ort'], g.ort, `Wegweiser zu ${g.name}`); sprich(T, N(`g-${g.id}`)); const falsch = T.welt.blatt.wahl.findIndex(o => o.text === g.daneben[0][0]); T.welt.waehle(falsch); T.welt.takt(16); T.welt.zu(); assert.notEqual(T.S().merk[N(`g-${g.id}`)]?.raus, T.L().tag); sprich(T, N(`g-${g.id}`)); waehle(T, new RegExp(g.passt[0].slice(1, 14))); T.welt.zu(); }
  assert.equal(T.S().flags['ziel-ort'], 'park.sammelplatz-sued'); laufe(T, 5); assert.equal(steht(T, N('brandmeier')).ort, 'park.sammelplatz-sued'); sprich(T, N('brandmeier')); assert.match(T.welt.blatt.text, /Alle vier/);
  assert.ok(nur(T, 'uebung')); assert.ok(T.S().tasche[N('weste')]); assert.ok(T.S().pakete.nacht.uebung > 0);
  assert.ok(new Set(GAESTE.map((g, i) => [1, 0, 2, 1][i])).size > 1, 'die Antwort steht nicht immer an derselben Stelle');
});
test('Drohnenrunde: Die Kamera fliegt mit, am Ende zeigt der Weg auf etwas, das noch fehlt; am Boden sieht man vier und wird nur gegrüßt', () => {
  const T = welt({ zeit: '03:31' }); sprich(T, N('enno')); waehle(T, /Mitfliegen/); const wo = [];
  for (let i = 0; i < 5; i++) { laufe(T, 6); const b = REG.pakete.get('nacht').schichten.find(s => s.id === 'nacht-drohnen').blick('park'); if (b) wo.push(b); } assert.ok(fliegt()); assert.ok(Math.hypot(wo[0].x - wo.at(-1).x, wo[0].y - wo.at(-1).y) > 60); assert.equal(REG.pakete.get('nacht').schichten.find(s => s.id === 'nacht-drohnen').blick('park-gaenge'), null);
  fertig(T); assert.equal(fliegt(), null); assert.ok(nur(T, 'drohne')); assert.ok(ORTE[T.S().flags['ziel-ort']]);
});
test('Nachtschicht: Rosis sechs Funde gehören sechs Leuten, wer alle zurückgibt, bekommt die Jacke', () => {
  const T = welt({ zeit: '22:40' }), WO = { swantje: '22:40', doerte: '22:40', luettich: '22:40', enno: '22:40', addi: '23:35', ole: '20:10' };
  for (let i = 0; i < 6; i++) {
    um(T, '22:40'); sprich(T, N('rosi')); waehle(T, /Kiste/); T.welt.zu(); const w = Object.keys(FUNDE).find(f => T.S().tasche[N(`f-${f}`)]); assert.ok(w, `Nacht ${i}`);
    um(T, WO[w]);
    sprich(T, N(w)); waehle(T, /Gehört das Ihnen/); T.welt.zu(); assert.equal(T.S().tasche[N(`f-${w}`)] || 0, 0); naechste(T, '22:40');
  }
  sprich(T, N('rosi')); assert.ok(T.S().tasche[N('jacke')]); assert.ok(nur(T, 'fundkiste'));
});
test('Ole lässt einen Platz hell: Dort macht die Kolonne Pause, und der Fuchs bleibt weg', () => {
  const T = welt({ zeit: '21:25' }); assert.equal(steht(T, N('ole')).ort, 'park.hansaplatz'); sprich(T, N('ole')); waehle(T, /hell lassen/); T.welt.zu(); assert.equal(T.S().merk[N('ole')].ort, 'park.hansaplatz'); assert.ok(nur(T, 'laterne'));
  um(T, '22:00'); assert.equal(steht(T, N('fuchs')), null); um(T, '01:10'); assert.equal(steht(T, N('rosi')).ort, 'park.hansaplatz');
  const U = welt({ zeit: '22:00' }); assert.equal(steht(U, N('fuchs')).ort, 'park.hansaplatz'); um(U, '01:10'); assert.equal(steht(U, N('rosi')).ort, 'park.kantine');
});
test('Nur nachts: alle 22 Einträge lassen sich wirklich erleben', () => {
  const T = welt({ zeit: '20:47', rng: () => 0.01 }), da = [];
  const tu = (zeit, id, re, i) => { um(T, zeit); punkt(T, N(id), i); if (re) waehle(T, re); if (T.welt.akt) fertig(T); T.welt.zu(); };
  tu('21:00', 'eule', /Zwei Mal/); tu('21:05', 'stein', /flach/); tu('21:10', 'schatten', /Hasen/); tu('21:15', 'schiene', /aufstehen/); tu('21:20', 'fleder', /Leise zählen/); tu('21:25', 'echo', /Hallo/); tu('21:30', 'himmel', /Hinlegen/);
  um(T, '21:35'); const at = REG.punkte.get(N('ballon')).at; let ok = false; for (let i = 0; i < at.length && !ok; i++) { geh(T, 'park', ...at[i]); T.welt.punkt(N('ballon')); ok = T.welt.blatt?.art === 'rede' && /Ballon/.test(T.welt.blatt.text); if (ok) waehle(T, /fliegen lassen/i); T.welt.zu(); } assert.ok(ok, 'Ballon');
  tu('21:50', 'tausch', /100 Sats/); assert.ok(!nur(T, 'tausch')); um(T, '22:00'); sprich(T, N('fuchs')); waehle(T, /Hinhocken/); T.welt.zu(); geh(T, 'park-gaenge', 379, 366); sprich(T, N('doerte')); waehle(T, /Suppe/); T.welt.zu();
  tu('23:35', 'nordlicht-p', /Stehen bleiben/); tu('00:05', 'ventil', /Langsam/); um(T, '02:45'); sprich(T, N('luettich')); waehle(T, /Zuhören/); tu('03:35', 'test', /Die dritte/); tu('04:10', 'eisblume', /Herz/); assert.match(punkt(T, N('eisblume')).text, /Herz/); T.welt.zu();
  naechste(T, '08:00'); assert.match(punkt(T, N('eisblume-tag')).text, /taut/); tu('22:00', 'tausch', /Nehmen/);
  for (const [id] of [['eule'], ['stein'], ['schatten'], ['schiene'], ['fledermaus'], ['echo'], ['schnuppe'], ['ballon'], ['nordlicht'], ['ventil'], ['selbsttest'], ['eisblume'], ['tausch'], ['funk'], ['fuchs'], ['suppe']]) { assert.ok(nur(T, id), id); da.push(id); }
  assert.equal(da.length + ['dunkel', 'kart', 'uebung', 'drohne', 'fundkiste', 'laterne'].length, REG.sammlungen.get(NUR).eintraege.length, 'die übrigen sechs stehen in den Tests darüber');
  assert.ok(T.S().tasche[N('stirnlampe')], 'ab zwölf die Stirnlampe');
});
test('Tagsüber ist nichts davon zu sehen, und jede Schicht zeichnet zu jeder Stunde ohne Fehler', () => {
  const T = welt({ zeit: '12:00' }); for (const f of REG.figuren.values()) if (f.paket === 'nacht') assert.equal(steht(T, f.id), null, f.id);
  for (const zeit of ['20:10', '22:00', '23:40', '00:10', '02:10', '03:35', '04:50']) for (const [karte, x, y] of [['park', 198, 347], ['park', 397, 238], ['park-gaenge', 370, 371.5]]) { um(T, zeit); geh(T, karte, x, y); bild(T); assert.ok(T.v.ebene.lichtJetzt()); }
});
test('Ohne Simulation fährt alles trotzdem', () => {
  setSimulation(null);
  try { const T = welt({ zeit: '20:30' }); sprich(T, N('swantje')); assert.ok(kann(T, /Scheinwerfer/)); um(T, '23:40'); sprich(T, N('addi')); assert.match(T.welt.blatt.text, /Büro/); } finally { setSimulation(); }
  const T = welt({ zeit: '23:00' }); laufe(T, 1); um(T, '23:40'); sprich(T, N('addi')); assert.match(T.welt.blatt.text, /Leute waren heute da|Büro/);
});
test('Herr Lüttich steht die ganze Nacht sichtbar in der Toröffnung und liest pünktlich um 02:40', () => {
  const T = welt({ zeit: '19:30' }); assert.equal(steht(T, N('luettich')), null);
  for (const [zeit, tut] of [['20:30', 'wacht'], ['23:50', 'wacht'], ['02:41', 'liest vor'], ['03:08', 'liest vor'], ['03:12', 'wacht'], ['05:20', 'wacht']]) { um(T, zeit); const p = steht(T, N('luettich')); assert.deepEqual([p?.x, p?.y, p?.tut], [281.5, 388.5, tut], zeit); }
  naechste(T, '05:40'); assert.equal(steht(T, N('luettich')), null);
});
