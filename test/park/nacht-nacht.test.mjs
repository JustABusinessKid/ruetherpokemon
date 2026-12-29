// Paket „nacht“: Fahrten im Dunkeln, Kartrennen, Übung, Drohnenrunde, Nachtschicht und alles, was es nur nachts gibt, durchgespielt über die Blätter
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ORTE, KARTEN } from './hilfe.mjs';
import { REG } from '../../js/park/index.js';
import { gitter } from '../../js/ibiza/figuren.js';
import { bildVon } from '../../js/park/bahnen/foto.js';
import { zustand } from '../../js/park/bild/bahnen.js';
import { setSimulation } from '../../js/park/simwelt.js';
import { BAHNEN } from '../../js/park/nacht/fahrten.js';
import * as R from '../../js/park/nacht/rennen.js';
import { GAESTE, fliegt } from '../../js/park/nacht/uebung.js';
import { FUNDE, NUR, FAHRTEN, PLAN, OFFEN, heuteNacht } from '../../js/park/nacht/nacht.js';
import { SCHNUERT } from '../../js/park/nacht/nurnachts.js';
import { FLAGGE } from '../../js/park/jahreszeit/jahr.js';
import { gilt, ortDaten } from '../../js/ibiza/kern.js';
import { N, welt, um, naechste, bild, geh, waehle, kann, punkt, sprich, steht, laufe, folge, fertig, hatte, schicht, imBlick, treff } from './nacht-hilfe.mjs';

const LOHN = (T, vor) => T.e.sats - vor;
const nur = (T, id) => hatte(T, NUR, N(`o-${id}`));

// Einsteigen über Swantje und die Platzwahl der Bahn, dann so lange fahren, bis der Zug draußen ist
const einsteigen = (T, re) => { sprich(T, N('swantje')); waehle(T, re); waehle(T, /Erste Reihe|^Einsteigen$|Ohne Viktor/); for (let i = 0; i < 80 && !(T.welt.akt?.fahrt?.sek > 1 && T.welt.akt.fahrt.karte === 'park' && !T.welt.akt.fahrt.wartet); i++) { laufe(T, 0.5); folge(T); } return T.welt.akt?.fahrt; };
const amZugang = (T, b) => { const a = T.e.versetzt.at(-1) || { karte: T.welt.karte ?? 'park', ...T.v.u }, t = ORTE[BAHNEN[b].ort].spots.treff[0]; assert.ok(a?.karte === 'park' && Math.hypot(a.x - t[0], a.y - t[1]) < 3, `${b}: zurück am Zugang (${JSON.stringify(a)})`); };
test('Fahrten: Swantje zieht durch fünf Stationen, die Gruppe fährt dieselbe Fahrt wie am Tag, mit Kanistern statt Gästen, und steigt am Zugang wieder aus', () => {
  for (const [b, B] of Object.entries(BAHNEN)) {
    const T = welt({ zeit: B.um[0], n: 3 }); T.vor(8); T.welt.zu(); assert.equal(steht(T, N('swantje')).ort, B.ort, b);
    const F = einsteigen(T, b === 'kanal' ? /^Einsteigen$/ : /Scheinwerfer/); assert.equal(F?.b, B.b, b); assert.ok(F.kanister && !F.dunkel);
    laufe(T, 1); folge(T); const Q = zustand().Z.filter(q => q.b === B.b && q.z.faehrt); assert.equal(Q.length, 1, `${b}: nachts fährt nur dieser Zug`); assert.ok(Q[0].eigen && zustand().kamera, `${b}: die Mitfahrkamera führt`);
    assert.deepEqual(F.wer, b === 'kanal' ? ['christian', 'hildegard'] : ['christian', 'hildegard', 'viktor'], `${b}: Viktor steigt in kein Boot`);
    fertig(T); assert.ok(hatte(T, FAHRTEN, N(`f-${b}`)), b); assert.ok(!nur(T, 'dunkel')); assert.ok(hatte(T, 'bahnen-pass', B.b.x), `${b}: Stempel im Mitfahr-Pass`); assert.ok(bildVon({ s: T.S() }, B.b.x)?.fotos.length, `${b}: das Foto liegt im selben Album`); amZugang(T, b);
  }
});
test('Fahrten: „Alles aus“ löscht die Lampen im Park nur für die Fahrt, bei Gewitter fährt nichts, Abbrechen führt an den Zugang', () => {
  let T = welt({ zeit: '20:30' }); let F = einsteigen(T, /alles aus/); laufe(T, 1); assert.ok(F.dunkel); assert.equal(T.v.ebene.lichtJetzt().lampen, 0); assert.equal(T.v.ebene.lichtJetzt().fenster, 0); fertig(T); assert.ok(nur(T, 'dunkel')); folge(T); laufe(T, 0.2); assert.ok(T.v.ebene.lichtJetzt().lampen > 0);
  T = welt({ zeit: '20:30', wetter: 'gewitter' }); sprich(T, N('swantje')); assert.ok(!kann(T, /Mitfahren/));
  T = welt({ zeit: '20:30' }); F = einsteigen(T, /Scheinwerfer/); assert.ok(!F.dunkel); assert.ok(T.v.ebene.lichtJetzt().lampen > 0); T.e.versetzt.length = 0; T.welt.aktKnopf('ab'); T.welt.takt(16); assert.equal(T.welt.akt, null); assert.ok(!hatte(T, FAHRTEN, N('f-sturz'))); amZugang(T, 'sturz');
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
  for (const g of GAESTE) {
    // Die Spur liegt noch, nachdem das Spiel gemalt hat, oder der Nächste ist schon zu sehen; an ihrem Ende steht er
    const Z = N(`z-${g.id}`), wo = steht(T, N(`g-${g.id}`)), da = () => { bild(T); return T.S().flags['ziel-ort'] === Z; }; assert.ok(da() || imBlick([T.v.u.x, T.v.u.y], wo), `von ${T.v.u.x}/${T.v.u.y} aus zu ${g.name}`);
    const ende = ortDaten(Z).spots.treff[0]; T.S().flags['ziel-ort'] = Z; geh(T, 'park', ende[0] + 4, ende[1]); assert.ok(da(), `${g.name}: vier Felder davor liegt sie noch`); geh(T, 'park', ...ende); assert.ok(!da()); assert.ok(Math.hypot(ende[0] - wo.x, ende[1] - wo.y) < 1.5, `${g.name} steht am Ende der Spur`);
    sprich(T, N(`g-${g.id}`)); const falsch = T.welt.blatt.wahl.findIndex(o => o.text === g.daneben[0][0]); T.welt.waehle(falsch); T.welt.takt(16); T.welt.zu(); assert.notEqual(T.S().merk[N(`g-${g.id}`)]?.raus, T.L().tag); sprich(T, N(`g-${g.id}`)); waehle(T, new RegExp(g.passt[0].slice(1, 14))); T.welt.zu();
  }
  assert.equal(T.S().flags['ziel-ort'], 'park.sammelplatz-sued'); laufe(T, 5); assert.equal(steht(T, N('brandmeier')).ort, 'park.sammelplatz-sued'); sprich(T, N('brandmeier')); assert.match(T.welt.blatt.text, /Alle vier/);
  assert.ok(nur(T, 'uebung')); assert.ok(T.S().tasche[N('weste')]); assert.ok(T.S().pakete.nacht.uebung > 0);
  assert.ok(new Set(GAESTE.map((g, i) => [1, 0, 2, 1][i])).size > 1, 'die Antwort steht nicht immer an derselben Stelle');
});
test('Wer auf einem festen Feld steht, steht auf keiner Stelle: Antippen trifft den Menschen, nicht die Fledermäuse über ihm', () => {
  let n = 0; const T = welt({ zeit: '20:10' }), stellen = [...REG.punkte.values()].filter(p => p.karte === 'park' && !p.passiv && !p.ort).flatMap(p => (Array.isArray(p.at[0]) ? p.at : [p.at]).map(at => [p, at]));
  for (const f of REG.figuren.values()) if (['nacht', 'jahreszeit', 'phase2'].includes(f.paket)) for (const e of f.tag) if (e.at && !Array.isArray(e.at[0])) { n++; um(T, e.von); for (const [p, at] of stellen) if (gilt(p.wenn, T.welt.kontext())) assert.ok(Math.hypot(at[0] - e.at[0], at[1] - e.at[1]) > 1.2, `${f.id} um ${e.von} auf ${p.id}`); }
  assert.ok(n > 25, `${n} feste Felder`);
});
test('Übung: Die Minuten im Satz, die Prämie und die Bestzeit sind dieselbe Zahl', () => {
  for (const [t, zahl, lohn] of [[24.4, 24, 900], [25.4, 25, 900], [25.6, 26, 400], [38.9, 39, 400]]) {
    const T = welt({ zeit: '02:00' }); sprich(T, N('brandmeier')); waehle(T, /machen mit/); T.welt.zu(); um(T, '02:45'); for (const g of GAESTE) T.S().merk[N(`g-${g.id}`)] = { raus: T.L().tag }; T.S().merk[N('brandmeier')].start = T.L().min - t; const vor = T.e.sats;
    sprich(T, N('brandmeier')); assert.match(T.welt.blatt.text, new RegExp(`^Alle vier\\. ${zahl} Minuten\\. ${lohn === 900 ? 'Das ist besser' : 'Der Park brennt'}`), String(t)); assert.equal(T.S().pakete.nacht.uebung, zahl); assert.match(JSON.stringify(T.S().buch), new RegExp(`überredet, ${zahl} Minuten`)); const plus = LOHN(T, vor); assert.equal(plus, lohn, `${t} Minuten`);
  }
});
test('Übung: Um zehn nach drei ist Schluss. Bis dahin bleiben alle stehen, danach sagt Frau Brandmeier es an und die Spur ist weg', () => {
  const T = welt({ zeit: '02:00' }); um(T, '02:19'); sprich(T, N('brandmeier')); waehle(T, /machen mit/); T.welt.zu(); sprich(T, N('g-wuttke')); waehle(T, /Die Karte gilt/); T.welt.zu();
  um(T, '03:08'); T.vor(1); for (const g of GAESTE) assert.equal(steht(T, N(`g-${g.id}`))?.ort, g.id === 'wuttke' ? 'park.sammelplatz-sued' : g.ort, g.id); assert.equal(steht(T, N('brandmeier')).ort, 'park.sammelplatz-sued'); assert.equal(T.S().flags['ziel-ort'], N('z-siebert')); assert.ok(!/vorbei/.test(T.e.gesagt.join(' ')));
  const vor = T.e.sats; T.vor(3); assert.match(T.e.gesagt.join(' '), /die Übung ist vorbei\. Einer von vier/); assert.equal(T.S().flags['ziel-ort'], undefined); assert.equal(LOHN(T, vor), 100); assert.equal(steht(T, N('g-siebert')), null); const n = T.e.gesagt.length; T.vor(3); assert.ok(!T.e.gesagt.slice(n).some(s => /vorbei/.test(s)), 'nur einmal');
  const U = welt({ zeit: '02:21' }); assert.equal(steht(U, N('g-siebert')), null, 'ohne Übung wartet nach zwanzig nach zwei keiner mehr'); sprich(U, N('brandmeier')); assert.ok(!kann(U, /machen mit/)); assert.ok(!heuteNacht(U.welt.kontext()).some(z => z.id === N('uebung')));
});
test('Drohnenrunde: Die Kamera fliegt mit, am Ende zeigt der Weg auf etwas, das noch fehlt; am Boden sieht man zwei und wird nur gegrüßt', () => {
  const T = welt({ zeit: '03:31' }); sprich(T, N('enno')); waehle(T, /Mitfliegen/); const wo = [];
  for (let i = 0; i < 5; i++) { laufe(T, 6); const b = REG.pakete.get('nacht').schichten.find(s => s.id === 'nacht-drohnen').blick('park'); if (b) wo.push(b); } assert.ok(fliegt()); assert.ok(Math.hypot(wo[0].x - wo.at(-1).x, wo[0].y - wo.at(-1).y) > 60); assert.equal(REG.pakete.get('nacht').schichten.find(s => s.id === 'nacht-drohnen').blick('park-gaenge'), null);
  fertig(T); assert.equal(fliegt(), null); assert.ok(nur(T, 'drohne')); assert.ok(ortDaten(T.S().flags['ziel-ort']));
});
test('Drohnen: Es sind zwei, auch wenn jemand mitfliegt; danach führt die Spur nur zu etwas, das es jetzt gleich gibt, sonst sagt Enno, wann; am Morgen liegt keine Spur mehr', () => {
  const S = schicht('nacht', 'nacht-drohnen'), lichter = T => S.licht({ t: T.e.t, L: T.L(), s: T.S() }).length, flieg = T => { sprich(T, N('enno')); waehle(T, /Mitfliegen/); laufe(T, 3); assert.equal(lichter(T), 2); fertig(T); return T.S().flags['ziel-ort']; };
  const T = welt({ zeit: '03:20' }); assert.equal(lichter(T), 0); um(T, '03:31'); assert.equal(lichter(T), 2); assert.match(sprich(T, N('enno')).text, /Beide|Eine/); T.welt.zu();
  for (const runde of [0, 1]) {
    for (let i = 0; i < 12; i++) { // alles, wohin er schickt, ist noch in dieser Nacht zu haben: hingehen, antippen, Eintrag nachtragen, nächste Nacht
      if (T.S().merk[N('enno')]) T.S().merk[N('enno')].runden = runde; const Z = flieg(T); if (!Z) break; assert.notEqual(Z, N('ventil')); assert.notEqual(Z, N('nordlicht-p'));
      if (Z === 'park.hansaplatz') { sprich(T, N('fuchs')); T.S().alben[NUR][N('o-fuchs')] = 1; } else { punkt(T, Z); T.S().alben[NUR][N(`o-${{ fleder: 'fledermaus', himmel: 'schnuppe' }[Z.slice(6)] || Z.slice(6)}`)] = 1; } T.welt.zu(); naechste(T, '03:31');
    }
    assert.match(T.e.gesagt.join(' '), /schreibt euch etwas auf: „Kesselplatz, Punkt zwölf\.“/);
  }
  const U = welt({ zeit: '03:31' }), Z = flieg(U); assert.ok(Z); naechste(U, '08:00'); U.vor(1); assert.equal(U.S().flags['ziel-ort'], undefined);
});
test('Hat der Park länger auf, beginnt die Nacht erst mit dem Schluss: keine Prüffahrt, kein Schrubben, kein Fuchs, volle Laternen; danach geht es los', () => {
  for (const [jahr, zu, wort] of [['halloween', '23:00', 'elf'], ['winter', '22:00', 'zehn']]) {
    const T = welt({ zeit: '11:30' }); T.S().flags[FLAGGE] = jahr; T.vor(2); for (const z of ['14:00', '17:00', '19:57']) { um(T, z); T.vor(1); } const L = () => T.v.ebene.lichtJetzt(), offen = () => T.L().ereignisse.includes(OFFEN);
    for (const zeit of ['20:20', '21:10', '21:55']) { um(T, zeit); T.vor(1); assert.ok(offen(), zeit); for (const f of ['swantje', 'ole', 'rosi', 'fuchs']) assert.equal(steht(T, N(f)), null, `${jahr} ${zeit} ${f}`); geh(T, 'park', 200, 215); T.vor(0.1); assert.equal(L().lampen, 1, `${jahr} ${zeit}`); assert.equal(L().ruhe, 0); T.welt.punkt(N('eule')); assert.notEqual(T.welt.blatt?.art, 'rede'); }
    assert.match(sprich(T, N('luettich')).text, new RegExp(`bis ${wort} auf`)); waehle(T, /heute Nacht los/); assert.doesNotMatch(T.welt.blatt.text, new RegExp(`ab (20|21)(?!:00\\))|Halle`)); T.welt.zu();
    for (const z of heuteNacht(T.welt.kontext())) if (z.id !== N('kart')) assert.ok(z.wann.slice(0, 5) >= zu || z.wann < '05', `${z.id} ${z.wann}`);
    um(T, zu); T.vor(2); assert.ok(!offen()); assert.ok(steht(T, N('swantje'))); assert.match(sprich(T, N('luettich')).text, /Uhr früh|Zaun|Dorf/); T.welt.zu(); um(T, '23:20'); T.vor(1); assert.ok(L().lampen <= 0.5); assert.equal(steht(T, N('ole')).ort, 'park.kesselplatz'); sprich(T, N('ole')); waehle(T, /hell lassen/); T.welt.zu(); assert.ok(nur(T, 'laterne'));
  }
  const T = welt({ zeit: '20:20' }); T.vor(1); assert.ok(!T.L().ereignisse.includes(OFFEN), 'im Februar ist um acht zu'); assert.ok(steht(T, N('swantje'))); setSimulation(null); try { const O = welt({ zeit: '20:20' }); O.vor(1); assert.ok(steht(O, N('swantje'))); } finally { setSimulation(); }
});
test('„Man hört“: Wer auf „Hin“ tippt, hat dort vor Augen, wovon der Satz spricht', () => {
  const WER = { sturz: 'swantje', volldampf: 'swantje', inka: 'swantje', familie: 'swantje', kanal: 'swantje', laterne: 'ole', kart: 'doerte', putz: 'rosi', uebung: 'brandmeier', drohnen: 'enno' }, da = new Set();
  const T = welt({ zeit: '20:10' }); for (const zeit of ['20:16', '20:55', '21:38', '22:08', '22:35', '23:35', '00:05', '00:50', '02:05', '02:30', '03:32']) { um(T, zeit); for (const z of heuteNacht(T.welt.kontext()).filter(z => z.jetzt)) { const id = z.id.slice(6), q = treff(z.ort), p = WER[id] ? steht(T, N(WER[id])) : (([x, y]) => ({ karte: 'park', x: x + 0.5, y: y + 0.5 }))(REG.punkte.get(N({ nordlicht: 'nordlicht-p', selbsttest: 'test' }[id] || id)).at); da.add(id); assert.ok(p, `${zeit} ${id}: niemand da`); assert.equal(p.karte, q.karte); assert.ok(imBlick([q.x, q.y], p), `${zeit} ${id}: ${q.x}/${q.y} gegen ${p.x}/${p.y}`); } }
  assert.equal(da.size, new Set(PLAN.map(z => z[0])).size, 'jede Zeile des Plans kam vor');
});
test('Bei Gewitter wird nichts angesagt, was dann ausfällt', () => {
  for (const [zeit, id] of [['23:40', 'nordlicht'], ['03:32', 'selbsttest'], ['03:32', 'drohnen'], ['02:05', 'uebung']]) for (const wetter of ['schoen', 'gewitter']) { const T = welt({ zeit, wetter }); T.vor(0.2); assert.equal(heuteNacht(T.welt.kontext()).some(z => z.id === N(id)), T.L().ereignisse.includes(N(id)), `${id} bei ${wetter}`); }
});
test('Der Fuchs schnürt über den ganzen Hansaplatz: jede Viertelstunde ein anderes begehbares Feld', () => {
  const T = welt({ zeit: '21:55' }), G = gitter(KARTEN.park), R = ORTE['park.hansaplatz'].rect, orte = []; for (let i = 0; i < 24; i++) { const m = 1322 + i * 15; um(T, `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`); const p = steht(T, N('fuchs')); assert.ok(p, `${m}`); orte.push(`${p.x}/${p.y}`); assert.ok(p.x > R[0] && p.x < R[2] && p.y > R[1] && p.y < R[3]); }
  assert.ok(new Set(orte).size >= SCHNUERT.length, orte.join(' ')); for (let i = 1; i < orte.length; i++) assert.notEqual(orte[i], orte[i - 1]); for (const [x, y] of SCHNUERT) assert.ok(G.frei(x + 0.5, y + 0.5), `${x}/${y}`);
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
test('Wilko lässt einen Platz hell: Dort macht die Kolonne Pause, und der Fuchs bleibt weg', () => {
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
