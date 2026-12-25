// Ibiza-Welt, Paket „entdecken“, Punkt 22: verbotene Ecken. In jeder passt jemand auf, Erwischtwerden hat gestufte Folgen, in jeder gibt
// es etwas, und in jede kommt man auf einem beschriebenen Weg ungesehen.
import test from 'node:test';
import { K, F, REG, frisch, laufe, stell, punktFeld, waehle, naechsterTag, figAn, assert } from './entdecken-hilfe.mjs';
import { ECKEN, AUFPASSER, STRAUSSWAHL, WEGKUNDIG } from '../../js/ibiza/entdecken/ecken.js';
import { E, VERMERK, GEDULDET, HAUSVERBOT, ABGELENKT, SCHLUESSEL, STRAUSS, HINWEISE, erreichbar } from '../../js/ibiza/entdecken/hilfen.js';

const orte = o => [].concat(o.ort), karteVon = o => K.ORTE[orte(o)[0]].map;
const feldIn = (o, um = null) => { // freies Feld in der Ecke, möglichst nah an (um)
  const N = erreichbar(karteVon(o)), l = [];
  for (const id of orte(o)) { const [a, b, c, d] = K.ORTE[id].rect; for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) if (N.frei(x, y)) l.push([x, y, um ? Math.hypot(x + 0.5 - um.x, y + 0.5 - um.y) : Math.hypot(x - (a + c) / 2, y - (b + d) / 2)]); }
  return l.sort((p, q) => p[2] - q[2])[0];
};
const ZEITEN = Array.from({ length: 73 }, (_, i) => K.hhmm(330 + i * 15));
const waechterVon = o => REG.wachen.get(E(`wache-${o.kurz}`));
// Aufpasser, der gerade in Sichtweite der Ecke steht
const wache = (T, o) => AUFPASSER().concat([REG.figuren.get(E('ferrer'))]).map(f => ({ f, p: figAn(T, f.id) })).find(({ f, p }) => p && p.karte === karteVon(o) && !p.geht && waechterVon(o).tags.some(t => f.tags?.includes(t) || p.e?.tags?.includes(t)) && orte(o).some(id => { const R = K.ORTE[id].rect; return p.x >= R[0] && p.x < R[2] + 1 && p.y >= R[1] && p.y < R[3] + 1; }));
const vorbereitet = (o, x = {}) => { const T = frisch({ rng: () => 0.99, sats: 1000, ...x }); T.welt.stelle({ wetter: 'schoen' }); if (o.nurWenn) T.welt.stand.zust[E('auf-der-buehne')] = 9e15; return T; };
const erwischen = o => { for (const z of ZEITEN) { const T = vorbereitet(o); T.welt.stelle({ zeit: z }); stell(T, 'out', 77, 57); const w = wache(T, o); if (!w) continue; const f = feldIn(o, w.p); stell(T, karteVon(o), f[0], f[1]); if (o.nurWenn) T.welt.stand.zust[E('auf-der-buehne')] = T.welt.lage.ms + 9e6; laufe(T, 6); if (T.welt.stand.zaehler.erwischt) return { T, w, z }; } return null; };

test('Alle Bereiche mit dem Merkmal „verboten“ sind abgedeckt; jede Ecke hat etwas, das sich lohnt, und ein Motiv', () => {
  const bewacht = new Set(ECKEN.flatMap(orte)), mit = Object.entries(K.ORTE).filter(([id, O]) => O.tags.includes('verboten') && id !== 'personal' && id !== 'dach-lobby').map(([id]) => id);
  for (const id of mit) assert.ok(bewacht.has(id), `${id} ist unbewacht`);
  assert.ok(ECKEN.length >= 14 && bewacht.has('lobby-palace.buehne') && bewacht.has('the-stage'));
  const P = [...REG.punkte.values()].filter(p => ['entdecken', 'fahndung'].includes(p.paket)); // Security-Büro, Vernehmungszimmer und Direktion richtet „fahndung“ ein
  for (const o of ECKEN) { const da = P.filter(p => orte(o).includes(p.zu)); assert.ok(da.some(p => !p.id.startsWith(E('m-'))), `${o.kurz}: nichts zu holen`); assert.ok(da.some(p => p.id.startsWith(E('m-'))), `${o.kurz}: kein Motiv`); }
});

test('In jeder Ecke passt jemand auf: gesehen, angesprochen, Zähler; „Gehen“ führt hinaus', () => {
  for (const o of ECKEN) {
    const r = erwischen(o); assert.ok(r, `${o.kurz}: hier wird man nie erwischt`);
    const { T } = r;
    assert.ok(T.welt.blatt.art === 'rede' && T.welt.stand.zaehler[`wache:${E(`wache-${o.kurz}`)}`] === 1, `${o.kurz} um ${r.z}`);
    assert.ok(T.welt.blatt.wahl.length >= 4, 'Ausreden, Rennen, Gehen'); assert.equal(T.welt.blatt.text, o.sagt);
    const ruf = T.welt.stand.ruf.personal || 0; waehle(T, 'Schon gut, ich gehe.');
    assert.ok(T.welt.stand.ruf.personal < ruf && !(T.welt.stand.flags[VERMERK] > 0), 'beim ersten Mal nur Ruf');
    const z = T.e.versetzt[0]; // andere Karte: die App lädt sie; gleiche Karte: die Gruppe steht schon woanders
    if (z) assert.ok(z.karte !== T.karte && erreichbar(z.karte).frei(z.x, z.y), `${o.kurz}: Ziel des Rauswurfs`); else { T.welt.takt(16); assert.ok(o.nurWenn || !orte(o).some(id => T.welt.kontext().orte.has(id)), `${o.kurz}: steht noch da`); }
  }
});

test('Jede Ecke hat einen Weg, ungesehen durchzukommen (Pause der Runde, Kittel, Schlüssel), und jemand verrät ihn', () => {
  for (const o of ECKEN) {
    const T = vorbereitet(o), s = T.welt.stand; assert.ok(o.tipp.length > 20);
    if (o.weg.schluessel) K.gib(s, SCHLUESSEL, 1);
    let zeit = o.weg.zeit;
    if (o.weg.traegt) { T.welt.kontext().alle.forEach((p, i) => { const d = [E('kittel'), 'zimmer-kittel', 'gaeste-teamshirt'][i]; K.gib(s, d, 1); K.als(s, p, () => K.trage(s, d)); }); /* jeder braucht einen: Er tarnt nur den, der ihn trägt */ T.welt.stelle({ zeit: '11:45' }); stell(T, 'out', 77, 57); zeit = null; const w = wache(T, o); assert.ok(w, `${o.kurz}: um 11:45 steht einer da, der Kittel muss wirken`); }
    if (zeit) T.welt.stelle({ zeit });
    const f = feldIn(o); stell(T, karteVon(o), f[0], f[1]); if (o.nurWenn) s.zust[E('auf-der-buehne')] = T.welt.lage.ms + 9e6;
    for (const id of orte(o)) assert.ok(K.zugang(id, T.welt.kontext()).ok, `${o.kurz}: um ${zeit} kommt man hinein`);
    laufe(T, 40); assert.equal(s.zaehler.erwischt || 0, 0, `${o.kurz}: trotz des Wegs erwischt (${T.welt.lage.zeit}, ${T.welt.blatt?.name})`);
  }
});

test('Die Wege erfährt man von Leuten, und sie stehen danach im Tagebuch', () => {
  const T = frisch(), gehoert = new Set(); T.welt.stelle({ zeit: '07:30', wetter: 'schoen' }); stell(T, 'out', 77, 57);
  for (let i = 0; i < 160; i++) { T.welt.stelle({ zeit: ['09:00', '11:00', '13:30', '16:00'][i % 4], wetter: 'schoen' }); for (const id of WEGKUNDIG) { T.welt.zu(); const b = T.welt.sprich(id), w = b?.wahl?.find(o => /hinter die Kulissen/.test(o.text)); if (w) gehoert.add(waehle(T, w.text)); } }
  assert.deepEqual(ECKEN.filter(o => !gehoert.has(o.tipp)).map(o => o.kurz), [], 'jeden Weg verrät irgendwann jemand');
  assert.ok(T.welt.stand.buch.some(b => b.text.startsWith('Gehört: ')));
});

test('Gestufte Folgen: Ausrede mit Würfel (schlechter mit Pegel, besser im Kittel), Vermerk, Hausverbot, Rezeption, ein ruhiger Tag streicht einen', () => {
  const o = ECKEN[0], r = erwischen(o), { T } = r, s = T.welt.stand, wahl = REG.wachen.get(E('wache-gang')).folge.rede.at(-1).wahl[0], k = T.welt.kontext();
  const p0 = K.chance(wahl.chance, k); T.welt.stelle({ werte: { pegel: 70 } }); const p1 = K.chance(wahl.chance, T.welt.kontext()); K.gib(s, E('kittel'), 1); K.trage(s, E('kittel')); const p2 = K.chance(wahl.chance, T.welt.kontext());
  assert.ok(p1 < p0 && p2 > p1, `${p0} ${p1} ${p2}`); K.nimm(s, E('kittel'), 1); T.welt.stelle({ werte: { pegel: 0 } });
  waehle(T, wahl.text); assert.equal(s.flags[VERMERK], 1, 'misslungene Ausrede: Vermerk'); assert.ok(s.buch.some(b => /Rausgeworfen/.test(b.text)));
  const nochmal = () => { T.welt.zu(); const w = wache(T, o); const f = feldIn(o, w?.p || figAn(T, r.w.f.id)); stell(T, 'personal', f[0], f[1]); for (let i = 0; i < 40 && T.welt.blatt?.art !== 'rede'; i++) { laufe(T, 2); const p = figAn(T, r.w.f.id); if (p?.karte === 'personal') { const g = feldIn(o, p); T.v.u.x = g[0] + 0.5; T.v.u.y = g[1] + 0.5; } } return T.welt.blatt; };
  assert.match(nochmal().text, /^Schon wieder/); waehle(T, 'Schon gut, ich gehe.'); assert.equal(s.flags[VERMERK], 2);
  assert.match(nochmal().text, /Hausverbot/); waehle(T, 'Hinausbegleiten lassen'); T.welt.zu(); T.welt.takt(16);
  assert.ok(s.flags[VERMERK] === 3 && K.aktivVon(s).includes(HAUSVERBOT) && K.aktivVon(s).includes(E('vermerkt')));
  stell(T, 'lobby-palace', 32, 23); assert.equal(T.welt.darfDurch('personal'), false, 'die Tür bleibt zu'); K.gib(s, E('kittel'), 1); K.trage(s, E('kittel')); assert.equal(T.welt.darfDurch('personal'), true, 'außer im Kittel');
  T.welt.stelle({ zeit: '16:00' }); T.welt.sprich(E('ferrer')); assert.match(T.welt.blatt.text, /Hausverbot|dreimal in meinem Buch/);
  T.welt.zu(); naechsterTag(T); assert.ok(!K.aktivVon(s).includes(HAUSVERBOT), 'am nächsten Morgen vorbei'); assert.equal(s.flags[VERMERK], 3);
  naechsterTag(T); assert.equal(s.flags[VERMERK], 2, 'ein Tag ohne Erwischtwerden');
  // gelungen: geduldet, dieselbe Wache lässt einen in Ruhe
  const g = erwischen(o).T; const T2 = g; const kx = T2.welt.kontext(); kx.rng = () => 0; const n = K.rede({ id: 'x', rede: REG.wachen.get(E('wache-gang')).folge.rede, ohneMerk: true }, kx); K.waehle(n, 0, kx); T2.welt.zu(); T2.welt.takt(16);
  assert.ok(K.aktivVon(T2.welt.stand).includes(GEDULDET)); laufe(T2, 60); assert.equal(T2.welt.stand.zaehler.erwischt, 1);
});

test('Türen: Personal bis halb zwölf, Lager und Dach nur zu Zeiten oder mit Schlüssel, Lieferhof nachts zu; niemand sitzt fest', () => {
  const T = frisch(); stell(T, 'lobby-palace', 32, 23); const s = T.welt.stand, ok = (z, id) => { T.welt.stelle({ zeit: z, wetter: 'schoen' }); return K.zugang(id, T.welt.kontext()).ok; };
  assert.deepEqual([ok('12:00', 'personal'), ok('23:45', 'personal'), ok('10:30', 'dach-lobby'), ok('12:30', 'dach-lobby'), ok('19:00', 'dach-lobby'), ok('10:00', 'personal.lager'), ok('13:30', 'personal.lager'), ok('12:00', 'lieferhof'), ok('22:30', 'lieferhof')], [true, false, true, false, false, true, false, true, false]);
  K.gib(s, SCHLUESSEL, 1); assert.deepEqual([ok('23:45', 'personal'), ok('19:00', 'dach-lobby'), ok('13:30', 'personal.lager')], [true, true, true]); K.nimm(s, SCHLUESSEL, 1);
  T.welt.stelle({ wetter: 'flut', zeit: '10:30' }); assert.equal(T.welt.darfDurch('dach-lobby'), false, 'Unwetter');
  stell(T, 'dach-lobby', 20, 10); T.welt.stelle({ zeit: '23:50' }); assert.equal(T.welt.darfDurch('personal'), true, 'vom Dach kommt man immer herunter');
  const H = frisch(); H.welt.stelle({ zeit: '21:55', wetter: 'schoen' }); const o = ECKEN.find(x => x.kurz === 'lieferhof'), f = feldIn(o); H.welt.stand.zust[GEDULDET] = 9e15; stell(H, 'out', f[0], f[1]); assert.ok(H.welt.kontext().orte.has('lieferhof'));
  for (let i = 0; i < 14; i++) H.vor(0.6); assert.ok(!H.welt.kontext().orte.has('lieferhof'), 'um zehn wird man hinausgeschoben');
  const L = frisch(), l = feldIn(ECKEN.find(x => x.kurz === 'lager')); L.welt.stelle({ zeit: '12:57' }); L.welt.stand.zust[GEDULDET] = 9e15; stell(L, 'personal', l[0], l[1]); for (let i = 0; i < 12; i++) L.vor(0.6); assert.ok(!L.welt.kontext().orte.has('personal.lager'));
});

test('Gefallen und Ablenkung: Spülen, Falten, Leiter, Klingel, Strauß, Dosenbier öffnen Wege; Funkgerät und Schichtplan nennen den Stand des Personals', () => {
  for (const [akt, figur, merk] of [['spuelen', 'iker', 'hilfe'], ['falten', 'montse', 'gefaltet'], ['leiter', 'rafa', 'leiter']]) {
    const T = frisch(); T.welt.stelle({ zeit: '10:30' }); stell(T, 'personal', 10, 12); T.welt.stand.zust[GEDULDET] = T.welt.lage.ms + 9e6; T.welt.tun({ aktivitaet: E(akt) }); assert.ok(T.welt.akt, akt); laufe(T, 10);
    assert.ok(K.aktivVon(T.welt.stand).includes(GEDULDET) && T.welt.stand.merk[E(figur)][merk] === 1 && T.welt.stand.ruf.personal >= 3, akt);
    if (akt === 'leiter') { T.welt.stelle({ zeit: '20:00', wetter: 'schoen' }); assert.ok(K.zugang('dach-lobby', T.welt.kontext()).ok, 'die Dachtür bleibt heute offen'); }
  }
  const T = frisch(); T.welt.stelle({ zeit: '09:00' }); const q = punktFeld(REG.punkte.get(E('lieferklingel'))); stell(T, 'personal', q.x, q.y); T.welt.stand.zust[GEDULDET] = T.welt.lage.ms + 20_000; T.welt.punkt(E('lieferklingel')); waehle(T, 'Drücken'); T.welt.zu(); T.welt.takt(16);
  assert.ok(K.aktivVon(T.welt.stand).includes(ABGELENKT)); laufe(T, 60); assert.equal(T.welt.stand.zaehler.erwischt || 0, 0, 'abgelenkt: eine Minute mitten im Bereich');
  assert.match(HINWEISE.funk(T.welt.kontext()), /Doña Carmen: Küche/); T.welt.stelle({ zeit: '15:45' }); assert.match(HINWEISE.funk(T.welt.kontext()), /Iker: Spülküche \(guckt nicht\)/);
  for (const [id, o] of Object.entries(STRAUSSWAHL)) { const S = frisch({ sats: 0 }); S.welt.stelle({ zeit: '09:30' }); stell(S, 'out', 77, 57); K.gib(S.welt.stand, STRAUSS, 1); S.welt.stand.flags[VERMERK] = 2; S.welt.sprich(id); if (!S.welt.blatt.wahl.some(w => w.text === o.text)) { S.welt.zu(); S.welt.sprich(id); } waehle(S, o.text); assert.ok(!K.hat(S.welt.stand, STRAUSS) && S.welt.stand.merk[id].blumen === 1, id); if (id === E('ferrer')) assert.ok(!S.welt.stand.flags[VERMERK]); }
});

test('Was es nur dort gibt: jede Auswahl an jedem Punkt der Ecken läuft und ändert etwas; Folgen am nächsten Tag', () => {
  const punkte = [...REG.punkte.values()].filter(p => p.paket === 'entdecken' && p.rede && ECKEN.some(o => orte(o).includes(p.zu)) && !p.id.startsWith(E('o-')));
  assert.ok(punkte.length >= 25, `${punkte.length}`);
  const bild = T => { const s = T.welt.stand; return JSON.stringify([s.werte, s.tasche, s.flags, s.zust, s.merk, s.ruf, s.zaehler, s.einmal, T.e.sats, T.e.versetzt, !!T.welt.akt, T.v.u.x]); };
  for (const p of punkte) {
    const f = punktFeld(p), start = () => { const T = frisch({ sats: 900, rng: () => 0.2 }); T.welt.stelle({ zeit: '10:40', wetter: 'schoen' }); T.welt.stand.zust[GEDULDET] = T.welt.lage.ms + 9e6; T.welt.stand.flags[VERMERK] = 1; stell(T, f.karte, f.x, f.y); return T; };
    const T0 = start(); T0.welt.punkt(p.id); assert.ok(T0.welt.blatt?.text, p.id);
    T0.welt.blatt.wahl.forEach((o, i) => { if (o.aus) return; const T = start(); T.welt.punkt(p.id); const v = bild(T); T.welt.waehle(i); if (T.welt.blatt?.dann) T.welt.weiter(); if (i < T0.welt.blatt.wahl.length - 1) assert.notEqual(bild(T), v, `${p.id}: „${o.text}“ tut nichts`); });
  }
  const K1 = frisch({ sats: 0 }); K1.welt.stelle({ zeit: '09:40' }); const q = punktFeld(REG.punkte.get(E('trinkgeldkasse'))); stell(K1, 'personal', q.x, q.y); K1.welt.punkt(E('trinkgeldkasse')); waehle(K1, 'Hineingreifen'); assert.equal(K1.e.sats, 900); naechsterTag(K1); assert.ok(K1.welt.stand.ruf.personal <= -6 && K1.welt.stand.flags[VERMERK] === 1, 'am Morgen wissen es alle');
  const S = frisch(); S.welt.stelle({ zeit: '15:40' }); const t = punktFeld(REG.punkte.get(E('kuechentopf'))); stell(S, 'personal', t.x, t.y); S.welt.punkt(E('kuechentopf')); waehle(S, 'Nachsalzen'); naechsterTag(S); S.welt.stelle({ zeit: '09:00' }); assert.match(S.welt.sprich(E('carmen')).text, /versalzen/);
});

test('Alarm und Stromausfall: niemand passt auf; Sichtlinie: hinter der Wand sieht einen keiner', () => {
  const W = REG.wachen.get(E('wache-gang')), T = frisch(); stell(T, 'personal', 10, 12); T.welt.stelle({ zeit: '11:00' });
  assert.ok(K.gilt(W.wenn, T.welt.kontext())); const k = T.welt.kontext(); k.l = { ...k.l, ereignisse: ['weltlauf-feueralarm'] }; assert.ok(!K.gilt(W.wenn, k));
  assert.ok(F.sieht(T.welt.figuren.N.G.personal, 5, 12.5, 12, 12.5) && !F.sieht(T.welt.figuren.N.G.personal, 5, 12.5, 5, 5));
});
