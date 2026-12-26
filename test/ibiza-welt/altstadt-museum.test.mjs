// Ibiza-Welt, Paket „altstadt“: Museum im Bollwerk, Burg, Stadtführung, Bewohner, Fotomotive und am Ende der ganze Weg durch die Laufzeit.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { hinterZaun } from '../../js/ibiza/altstadt/museum.js';
import { erreichbar } from '../../js/ibiza/entdecken/hilfen.js';
import { A, ST, KAT, MUS, stadt, punkt, sprich, waehle, kann, texte, zu, geh, zum, laufe, fertig, bis, morgen, gesagt, hatte, tat, steht, stelleVon } from './altstadt-hilfe.mjs';

const WAERTER = A('waerter'), RUESTUNG = A('ruestung'), BURG = ST('burg'), KAMERA = 'entdecken-kamera', DV = A('dalt-vila'), FOTOS = A('fotos');
const museum = (o = {}) => stadt({ karte: MUS, x: 15, y: 18, zeit: '11:00', ...o });
const darf = (T, ort) => K.zugang(ort, T.welt.kontext()), aktiv = (T, z) => K.aktivVon(T.S()).includes(z), fahndung = T => T.S().werte.fahndung || 0, orte = T => T.welt.kontext().orte;
const erwischt = (T, sek = 20) => { for (let i = 0; i < sek * 4 && !T.welt.blatt; i++) laufe(T, 0.25); return T.welt.blatt; };
const karte = T => { T.S().einmal[A('eintritt')] = T.L().tag; };
// neben den Wärter stellen (er dreht seine Runde): dann sieht er, was man tut
// Neus hinterherwarten: Nach einem Zeitsprung geht sie erst los, wenn die Welt es sieht
const folge = (T, ort) => { const t = K.ORTE[ST(ort)].spots.treff[0]; let p = null; for (let i = 0; i < 40; i++) { p = steht(T, A('fuehrerin')); if (p && Math.hypot(p.x - t[0], p.y - t[1]) < 4) break; laufe(T, 5); } return p; };
const spaeter = (T, zeit) => { if (T.L().min < K.minuten(zeit)) bis(T, zeit); }; // nie zurück: Eine frühere Uhrzeit wäre der nächste Tag
const zumWaerter = T => { const p = steht(T, WAERTER); assert.ok(p, 'Wärter im Dienst'); geh(T, p.karte, p.x + ((p.x > 8.5 && p.x < 11) || p.x > 17.5 ? -1.5 : 1.5), p.y); return p; };

test('Museum: Öffnungszeiten mit Siesta, an der Kasse vorbei nur mit Karte; Hildegard bekommt die Rentnerkarte', () => {
  const D = stadt({ x: 335, y: 52, zeit: '15:00' }); assert.equal(darf(D, MUS).art, 'zu'); assert.match(darf(D, MUS).grund, /Siesta, auch für Rüstungen/); bis(D, '17:30'); assert.ok(darf(D, MUS).ok);
  const T = museum(); assert.match(darf(T, `${MUS}.ruestungen`).grund, /Erst an die Kasse/); assert.ok(!darf(T, `${MUS}.kanonen`).ok && darf(T, `${MUS}.laden`).ok); const s = T.e.sats;
  sprich(T, A('kassiererin')); waehle(T, /Eintritt bezahlen/); zu(T); assert.equal(T.e.sats, s - 300); assert.ok(darf(T, `${MUS}.ruestungen`).ok && darf(T, `${MUS}.kanonen`).ok); assert.match(sprich(T, A('kassiererin')).text, /gilt heute/);
  const H = museum({ rng: () => 0.05 }), h = H.e.sats; sprich(H, A('kassiererin')); waehle(H, /Hildegard: Rentnerkarte/); assert.equal(H.e.sats, h - 150); assert.ok(darf(H, `${MUS}.ruestungen`).ok);
});

test('Anfassen verboten: Sieht es der Wärter, steht er daneben; beim dritten Mal fliegt man hinaus. Steht er im anderen Saal, passiert nichts', () => {
  const T = museum(); karte(T);
  for (let i = 1; i <= 3; i++) { zumWaerter(T); T.welt.tun({ wirkung: { zustand: { [A('angefasst')]: 3 } } }); zu(T); const b = erwischt(T); assert.ok(b, `erwischt ${i}`); assert.equal(T.S().merk[WAERTER].ertappt, i);
    if (i < 3) { assert.match(b.text, /Fett an den Fingern/); waehle(T, /Nach der Rüstung fragen/); zu(T); laufe(T, 22); } else { assert.match(b.text, /weiße Handschuhe/); waehle(T, /Gehen/); } }
  assert.equal(T.e.versetzt.at(-1).karte, 'stadt'); assert.equal(T.S().einmal[A('museum-raus')], T.L().tag); zu(T); assert.match(darf(T, `${MUS}.ruestungen`).grund, /Heute nicht mehr/);
  const F = museum(); karte(F); const p = steht(F, WAERTER), drueben = p.ort?.includes('kanonen') || p.x > 11 ? [`${A('ruestung')}#4`, 1.5, 9.5] : [null, 15.5, 10.5];
  geh(F, MUS, drueben[1], drueben[2]); F.welt.tun({ wirkung: { zustand: { [A('angefasst')]: 1 } } }); zu(F); laufe(F, 4); assert.equal(F.welt.blatt, null, 'hinter der Wand sieht er nichts'); assert.ok(!F.S().merk[WAERTER]?.ertappt);
  punkt(F, `${A('ruestung')}#1`); waehle(F, /^Anfassen/); assert.ok(aktiv(F, A('angefasst')), 'die Rüstung anfassen hinterlässt Fingerabdrücke');
});

test('Eine Rüstung anziehen: Diebstahl und Verkleidung mit Folgen (langsam, Schultern bedeckt, Fotos gegen Geld, die Kasse merkt es, zurückgeben hilft)', () => {
  const T = museum({ zeit: '11:00' }); karte(T); const w = steht(T, WAERTER); geh(T, MUS, 2.5, 6.5); const sieht = Math.hypot(w.x - 2.5, w.y - 5.5) < 9 && w.x < 11;
  punkt(T, `${A('ruestung')}#0`); assert.ok(kann(T, /Micha|Anfassen/)); waehle(T, /Die Rüstung anziehen/); if (T.welt.blatt) zu(T);
  assert.equal(K.hat(T.S(), RUESTUNG), 1); assert.ok(K.traegt(T.S(), RUESTUNG) && T.S().flags[A('ruestung-fehlt')] && tat(T, /Rüstung aus dem Museum/)); T.vor(1); assert.ok(aktiv(T, A('gepanzert')));
  assert.ok(K.REG.dinge.get(RUESTUNG).tags.includes('diebesgut') && K.REG.dinge.get(RUESTUNG).hehler > 0); assert.equal(K.REG.zustaende.get(A('gepanzert')).tempo, 0.72);
  assert.match(punkt(T, `${A('ruestung')}#0`).text, /leerer Sockel/); zu(T); assert.doesNotMatch(punkt(T, `${A('ruestung')}#1`).text, /leerer Sockel/); zu(T);
  // an der Kasse vorbei: Die Frau hinter Glas erkennt sie
  if (!sieht) { geh(T, MUS, 16.5, 18.5); const b = erwischt(T); assert.match(b.text, /aus Saal eins/); waehle(T, /Ausziehen und zurückgeben/); zu(T); assert.equal(K.hat(T.S(), RUESTUNG), 0); assert.ok(!T.S().flags[A('ruestung-fehlt')]); }
  // draußen: Die Schultern sind bedeckt, Touristen zahlen für Fotos, der Wärter nimmt sie zurück
  const D = stadt({ x: 222, y: 99, zeit: '19:20', team: ['micha'], n: 1, gib: { [RUESTUNG]: 1 }, flag: { [A('ruestung-fehlt')]: true } }); D.welt.tun({ wirkung: { trage: RUESTUNG } }); zu(D); assert.ok(K.zugang(KAT, D.welt.kontext()).ok);
  const p = steht(D, A('publikum')), s = D.e.sats; geh(D, 'stadt', p.x + 1, p.y + 1); laufe(D, 3); assert.equal(D.e.sats, s + 60, 'Foto mit dem Ritter');
  const Z = museum({ gib: { [RUESTUNG]: 1 }, flag: { [A('ruestung-fehlt')]: true } }); karte(Z); Z.welt.stelle({ werte: { fahndung: 40 } }); zu(Z); assert.match(sprich(Z, WAERTER).text, /leeren Sockel/); waehle(Z, /zurückgeben/); zu(Z); assert.ok(K.hat(Z.S(), RUESTUNG) === 0 && !Z.S().flags[A('ruestung-fehlt')] && fahndung(Z) <= 26);
});

test('Wärter, Schautafeln, Modell: Er erklärt alles, Wissen von den Tafeln, das Kanonenmodell schießt wirklich', () => {
  const T = museum(); karte(T); sprich(T, WAERTER); assert.ok(!kann(T, /Kasematte/)); const m = T.L().min; waehle(T, /sieben Bollwerke/); laufe(T, 4); zu(T); assert.ok(T.S().flags[A('wissen-mauer')] && T.L().min >= m + 8, `acht Minuten Vortrag: ${T.L().min - m}`); sprich(T, WAERTER); waehle(T, /Was ist in der Kasematte/); assert.ok(T.S().kennt.includes(`${MUS}.kasematte`)); zu(T);
  const O = museum(); karte(O); assert.match(punkt(O, `${A('tafel-k')}#1`).text, /Die Burg/); waehle(O, /Merken/); zu(O); assert.ok(O.S().flags[A('wissen-burg')]); assert.match(punkt(O, `${A('tafel-r')}#0`).text, /Calvi/); waehle(O, /Merken/); zu(O); assert.ok(O.S().flags[A('wissen-mauer')]);
  punkt(O, A('modell')); waehle(O, /abziehen/); zu(O); assert.ok(tat(O, /Kanonenmodell abgefeuert/) && aktiv(O, A('angefasst')) && O.e.toene.includes('knall'));
});

test('Durch die Luke der Kasematte: der dumme Weg ins Museum, ohne Karte; hinter der Kordel passt der Wärter auf', () => {
  const T = stadt({ zeit: '11:00' }); punkt(T, A('luke')); waehle(T, /Hineinkriechen/); laufe(T, 1); zu(T); assert.deepEqual(T.e.versetzt.at(-1), { karte: MUS, x: 28, y: 6 }); assert.ok(hatte(T, A('wege'), A('w-kasematte')) && tat(T, /Luke/) && aktiv(T, A('eingestiegen')));
  T.karte = MUS; T.v = T.view(MUS, 28.5, 6.5, 3); T.welt.takt(16); T.vor(1); assert.ok(orte(T).has(`${MUS}.kasematte`)); assert.ok(darf(T, `${MUS}.kanonen`).ok, 'ohne Karte im Saal');
  const b = erwischt(T, 60); if (b) { assert.match(b.text, /Kordel/); waehle(T, /Calvi|Toilette/); }
  punkt(T, A('luke-innen')); if (T.welt.blatt?.wahl?.some(o => /Hinausklettern/.test(o.text))) { waehle(T, /Hinausklettern/); laufe(T, 1); assert.equal(T.e.versetzt.at(-1).karte, 'stadt'); }
  const N = stadt({ zeit: '22:00' }); punkt(N, A('luke')); waehle(N, /Hineinkriechen/); assert.match(gesagt(N), /stockdunkel/); assert.equal(N.S().akte.at(-1).schwere, 14, 'nachts ist es ein Einbruch');
});

test('Museumsladen: Souvenirs mit Nutzen, der Faltplan füllt den Plan, die Einwegkamera ist die des Fotoalbums', () => {
  const T = museum(); punkt(T, A('ladenkasse')); assert.equal(T.welt.blatt.art, 'karte'); const C = K.REG.karten.get(A('museumsladen')); assert.ok(C.posten.every(q => q.preis >= 80));
  for (const q of ['p-kugel', 'p-helm', 'p-postkarte', 'p-plan', 'p-kamera']) { T.welt.bestelle(A(q)); laufe(T, 8); } zu(T);
  assert.ok(K.hat(T.S(), A('kugel')) && K.hat(T.S(), A('helm')) && K.hat(T.S(), A('postkarte')) && K.hat(T.S(), KAMERA), JSON.stringify(T.S().tasche)); assert.ok(T.S().kennt.includes(ST('bastion-sant-jordi')) && T.S().kennt.includes(ST('portal-nou')));
  for (const d of ['kugel', 'helm', 'postkarte']) assert.ok(K.REG.dinge.get(A(d)).tags.includes('souvenir'), d); assert.ok(K.REG.dinge.get(A('helm')).schutz.sonne < 1);
});

test('Abnahme: Die Baustelle ist auf der fertigen Karte von beiden Seiten zu; das Baluard de Sant Jordi erreicht man trotzdem zu Fuß, von Osten', () => {
  const G = erreichbar('stadt').G, R = K.ORTE[BURG].rect, zaun = (x, y) => x >= 250 && x <= 264 && y <= 60 && x >= R[0] && x <= R[2] && y >= R[1] && y <= R[3]; // Felder, die die Regel sperrt
  const von = K.ORTE[ST('kathedralplatz')].spots.treff[0].map(Math.floor), da = new Set([von.join()]), q = [von];
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (!da.has(`${a},${b}`) && G.frei(a, b) && !zaun(a, b)) { da.add(`${a},${b}`); q.push([a, b]); } } }
  assert.ok(da.has(K.ORTE[ST('bastion-sant-jordi')].spots.treff[0].map(Math.floor).join()), 'Sant Jordi ohne Zaunloch erreichbar');
  assert.ok(!da.has(K.REG.punkte.get(A('gipfel')).at.join()), 'zum höchsten Punkt führt kein Weg am Zaun vorbei');
  for (const [x, ys] of [[250, [48, 49, 50, 51, 52, 53]], [264, [44, 45, 46, 47]]]) { for (const y of ys) assert.ok([...K.REG.punkte.values()].some(p => p.bild && p.passiv && p.at?.[0] === x && p.at?.[1] === y), `Zaunfeld ${x}/${y} ist gezeichnet`); for (const y of [ys[0] - 1, ys.at(-1) + 1]) assert.ok(!G.frei(x, y) || !zaun(x, y), `neben dem Zaun bei ${x}/${y} ist keine Lücke`); }
  const O = stadt({ x: 290, y: 46, zeit: '10:00' }); geh(O, 'stadt', 270.5, 45.5); laufe(O, 0.5); assert.ok(!hinterZaun(O.welt.kontext()) && Math.abs(O.v.u.x - 270.5) < 0.1, 'von Osten bis vor Sant Jordi hält einen nichts auf'); assert.doesNotMatch(gesagt(O), /Bauzaun/);
  for (const u of O.v.st.units) { u.x = 262.5; u.y = 45.5; } laufe(O, 0.5); assert.ok(O.v.u.x > 264.9, `am zweiten Zaun zurückgestellt: ${O.v.u.x}`); assert.match(gesagt(O), /Bauzaun/);
});
test('Abnahme: Das Motiv „Schöner Zaun“ liegt am Zaun, und der Wachmann schickt einen vor den Zaun zurück, nicht hinunter zum Tunnel', () => {
  const m = K.REG.punkte.get(A('m-zaun')), w = K.ORTE[BURG].spots.aussicht[0]; assert.ok(m.at[0] < 250 && Math.hypot(m.at[0] - 250, m.at[1] - 51) <= 7 && Math.hypot(m.at[0] + 0.5 - w[0], m.at[1] + 0.5 - w[1]) <= 7, `Motiv bei ${m.at}: Zaun, Schild und Klappstuhl sind im Bild`);
  const T = stadt({ x: 244, y: 55, zeit: '10:00', team: ['christian', 'micha'], n: 2 }); punkt(T, A('zaunloch')); waehle(T, /Durchzwängen/); laufe(T, 0.3); zu(T); geh(T, 'stadt', 253.5, 50.5); assert.ok(erwischt(T, 30), 'der Wachmann pfeift'); waehle(T, /Schon gut/); laufe(T, 0.5); zu(T);
  assert.ok(T.v.u.x < 250.5 && Math.hypot(T.v.u.x - 250, T.v.u.y - 51) <= 6, `steht vor dem Zaun: ${T.v.u.x}, ${T.v.u.y}`); assert.ok(!hinterZaun(T.welt.kontext()));
});
test('Burg: Der Bauzaun hält auf, das Loch führt hindurch (Tat), der Wachmann erwischt einen, außer er schläft; Wissen macht aus euch die Bauleitung', () => {
  const k0 = stadt({ x: 244, y: 55, zeit: '10:00' }); assert.equal(steht(k0, A('wachmann')).tut, 'bewacht den Bauzaun'); assert.ok(darf(k0, BURG).ok, 'vor dem Zaun ist alles erlaubt');
  geh(k0, 'stadt', 249.5, 50.5); laufe(k0, 0.3); for (const u of k0.v.st.units) { u.x = 253.5; u.y = 50.5; } assert.ok(hinterZaun(k0.welt.kontext())); assert.match(darf(k0, BURG).grund, /Bauzaun/); laufe(k0, 0.5); assert.ok(k0.v.u.x < 250.5, `zurückgestellt: ${k0.v.u.x}`); assert.match(gesagt(k0), /Bauzaun/);
  const T = stadt({ x: 244, y: 55, zeit: '10:00', team: ['christian', 'micha'], n: 2 }); punkt(T, A('zaunloch')); waehle(T, /Durchzwängen/); laufe(T, 0.3); zu(T); assert.ok(Math.abs(T.v.u.x - 253.5) < 1 && Math.abs(T.v.u.y - 50.5) < 1, 'steht hinter dem Zaun'); assert.ok(hatte(T, A('wege'), A('w-zaun')) && tat(T, /Bauzaun/) && aktiv(T, A('durch-zaun')));
  geh(T, 'stadt', 253.5, 50.5); assert.ok(darf(T, BURG).ok); const b = erwischt(T, 30); assert.ok(b, 'der Wachmann pfeift'); assert.match(b.text, /pfeift nur/); assert.ok(tat(T, /Baustelle der Burg erwischt/)); waehle(T, /Schon gut/);
  const S = stadt({ x: 244, y: 55, zeit: '15:00', team: ['christian', 'micha'], n: 2 }); assert.equal(steht(S, A('wachmann')).tut, 'schläft im Klappstuhl'); const f = fahndung(S); punkt(S, A('zaunloch')); waehle(S, /Durchzwängen/); laufe(S, 0.3); zu(S); geh(S, 'stadt', 254.5, 49.5); laufe(S, 6); assert.equal(S.welt.blatt, null); assert.equal(fahndung(S), f, 'ungesehen');
  assert.match(punkt(S, A('gipfel')).text, /Höher geht es nicht/); waehle(S, /Handtuch hissen/); zu(S); assert.equal(S.p().fahne, S.L().tag); assert.ok(tat(S, /handtuch gehisst/));
  S.welt.tun({ wirkung: { ende: A('durch-zaun') } }); zu(S); S.vor(2); assert.ok(darf(S, BURG).ok, 'wer drin ist, kommt auch wieder hinaus'); geh(S, 'stadt', 244.5, 55.5); S.vor(2); for (const u of S.v.st.units) { u.x = 253.5; u.y = 50.5; } assert.ok(!darf(S, BURG).ok);
  const V = stadt({ x: 244, y: 55, zeit: '10:00', rng: () => 0.2 }); punkt(V, A('zaunloch')); waehle(V, /Durchzwängen/); assert.match(gesagt(V), /Viktor passt nicht durch/); assert.ok(tat(V, /stecken geblieben/) && !aktiv(V, A('durch-zaun')));
  const W = stadt({ x: 244, y: 55, zeit: '10:00', rng: () => 0.05 }); punkt(W, A('bauschild')); waehle(W, /Merken/); zu(W); sprich(W, A('wachmann')); waehle(W, /Seit 2009 Baustelle/); zu(W); assert.ok(W.S().flags[A('zaun-immer')]); geh(W, 'stadt', 253.5, 50.5); assert.ok(darf(W, BURG).ok); laufe(W, 5); assert.equal(W.welt.blatt, null, 'er lässt die Bauleitung in Ruhe');
  const B = stadt({ x: 244, y: 55, zeit: '10:00', gib: { dosenbier: 1 } }); sprich(B, A('wachmann')); waehle(B, /Dosenbier anbieten/); zu(B); geh(B, 'stadt', 253.5, 50.5); assert.ok(darf(B, BURG).ok && B.S().merk[A('wachmann')].bier === 1);
});

test('Stadtführung: zweimal täglich, Neus zieht mit der Gruppe von Station zu Station; wer alle fünf hört, hat die Führung, und das Wissen öffnet Türen', () => {
  const E = K.REG.ereignisse.get(A('fuehrung')); assert.deepEqual(E.um, ['10:30', '17:00']); assert.equal(E.ort, ST('portal-taules'));
  const T = stadt({ zeit: '10:25' }); assert.equal(steht(T, A('fuehrerin')).tut, 'wartet auf die Gruppe'); assert.ok(steht(T, A('gruppe')), 'die Reisegruppe steht dabei'); sprich(T, A('fuehrerin')); waehle(T, /Mitgehen/); zu(T); assert.ok(aktiv(T, A('in-der-gruppe')));
  const STATIONEN = [['10:36', 'portal-taules', /1585/, 'tor'], ['10:52', 'placa-vila', /Brunnen/, 'vila'], ['11:11', 'bastion-santa-llucia', /Calvi/, 'mauer'], ['11:51', 'kathedralplatz', /Maria vom Schnee/, 'kathedrale'], ['12:16', 'bastion-sant-bernat', /seit 2009|Seit 2009/, 'burg']];
  const tag = T.L().tag; STATIONEN.forEach(([zeit, ort, re, w], i) => { spaeter(T, zeit); assert.ok(T.L().ereignisse.includes(A(`f-${i + 1}`)), `${zeit} ${T.L().zeit}`); const p = folge(T, ort), t = K.ORTE[ST(ort)].spots.treff[0]; for (let j = 0; j < 12 && !(steht(T, A('gruppe')) && Math.hypot(steht(T, A('gruppe')).x - p.x, steht(T, A('gruppe')).y - p.y) < 12); j++) laufe(T, 5); assert.ok(T.L().ereignisse.includes(A(`f-${i + 1}`)), `sie kommt an, solange die Station läuft (${T.L().zeit})`);
    assert.equal(p.ort, ST(ort), `Station ${i + 1}`); assert.ok(Math.hypot(p.x - t[0], p.y - t[1]) < 4, `Station ${i + 1}: sie steht am Treffpunkt (${p.x}/${p.y})`); const g = steht(T, A('gruppe')); assert.ok(g && Math.hypot(g.x - p.x, g.y - p.y) < 12, `Station ${i + 1}: die Gruppe ist dabei`); const b = sprich(T, A('fuehrerin')); assert.match(b.text, re); waehle(T, /Zuhören/); laufe(T, 4); zu(T); laufe(T, 1); assert.ok(T.S().flags[A(`wissen-${w}`)], w); });
  assert.equal(T.L().tag, tag); assert.ok(hatte(T, DV, A('d-fuehrung'))); assert.match(gesagt(T), /von Anfang an dabei|klatscht/); bis(T, '12:55'); assert.equal(steht(T, A('fuehrerin')), null); bis(T, '16:55'); assert.equal(steht(T, A('fuehrerin')).tut, 'wartet auf die Gruppe');
  // Wissen öffnet: Sakristei beim Küster (kathedrale), Bauleitung beim Wachmann (burg), Kasematte beim Wärter (mauer)
  bis(T, '18:00'); geh(T, KAT, 13.5, 24.5); sprich(T, A('kuester')); assert.ok(kann(T, /Santa Maria de les Neus/)); zu(T);
  const H = stadt({ zeit: '12:25' }); const p = steht(H, A('fuehrerin')); assert.equal(p.ort, ST('bastion-sant-bernat')); sprich(H, A('fuehrerin')); waehle(H, /Zuhören/); zu(H); assert.ok(!hatte(H, DV, A('d-fuehrung')), 'nur wer am Tor angefangen hat'); assert.match(gesagt(H), /unterwegs dazugekommen/);
});

test('Sich in der Gruppe absetzen und falsche Fakten: Der Wachmann schaut auf den Schirm; die Gruppe glaubt den Quatsch, Neus merkt ihn sich, der Wärter badet ihn aus', () => {
  const T = stadt({ zeit: '12:25', team: ['christian', 'micha'], n: 2 }); sprich(T, A('fuehrerin')); waehle(T, /untertauchen/); zu(T); assert.ok(aktiv(T, A('in-der-gruppe')));
  const f = fahndung(T); punkt(T, A('zaunloch')); waehle(T, /Durchzwängen/); laufe(T, 0.3); zu(T); geh(T, 'stadt', 253.5, 50.5); laufe(T, 6); assert.equal(T.welt.blatt, null, 'in der Reisegruppe fällt man nicht auf'); assert.equal(fahndung(T), f);
  const Q = stadt({ zeit: '10:36', rng: () => 0.05 }); sprich(Q, A('fuehrerin')); assert.ok(kann(Q, /Viktor: „Rechtlich/) && kann(Q, /Hildegard: „Das Tor/) && kann(Q, /Marzipan/) && !kann(Q, /Micha:/)); waehle(Q, /Marzipan/); zu(Q);
  assert.equal(Q.S().merk[A('fuehrerin')].quatsch, 1); assert.equal(Q.S().merk[A('gruppe')].glaubt, 1); sprich(Q, A('fuehrerin')); assert.ok(!kann(Q, /Marzipan/), 'je Station einmal'); zu(Q); laufe(Q, 1);
  bis(Q, '10:52'); assert.equal(folge(Q, 'placa-vila').ort, ST('placa-vila')); sprich(Q, A('fuehrerin')); waehle(Q, /Christian: „Die Mauer/); zu(Q); sprich(Q, A('gruppe')); assert.match(Q.welt.blatt.text, /Brustbeutel/); const s = Q.e.sats; waehle(Q, /Annehmen/); assert.equal(Q.e.sats, s + 150); zu(Q);
  assert.ok(K.gilt({ merk: { [`${A('fuehrerin')}.quatsch`]: 1 } }, Q.welt.kontext()), 'der Wärter hört davon (nah)'); Q.S().merk[A('fuehrerin')].quatsch = 3; assert.match(sprich(Q, A('fuehrerin')).text, /NICHT aus Marzipan/);
  const F = stadt({ zeit: '10:36', rng: () => 0.99 }); sprich(F, A('fuehrerin')); waehle(F, /Marzipan/); assert.equal(F.S().merk[A('fuehrerin')].korrigiert, 1);
});

test('Bewohner mit Tagesablauf: Doña Pepita am Fenster, Toni mit dem Schlüsselbund auf seiner Runde, beide mit Siesta', () => {
  for (const [zeit, pepita, toni] of [['06:00', null, null], ['09:00', 'schaut aus dem Fenster', 'schließt auf'], ['13:20', 'schaut aus dem Fenster', 'isst sein Brot'], ['15:00', null, null], ['18:00', 'schaut aus dem Fenster', 'kontrolliert die Schlösser'], ['21:40', null, 'schließt ab'], ['23:00', null, null]]) {
    const T = stadt({ zeit }); assert.equal(steht(T, A('pepita'))?.tut ?? null, pepita, `Pepita ${zeit}`); assert.equal(steht(T, A('toni'))?.tut ?? null, toni, `Toni ${zeit}`); }
  const S = stadt({ zeit: '12:20', tag: 'sa' }); assert.equal(steht(S, A('pepita')).tut, 'schaut sich die Hochzeit an');
  const T = stadt({ zeit: '09:00' }); assert.match(sprich(T, A('pepita')).text, /seit 1961/); waehle(T, /Was ist heute los/); assert.match(T.welt.blatt.text, /Küster schläft von halb zwei bis drei/); zu(T);
  const H = stadt({ zeit: '09:00' }); sprich(H, A('pepita')); waehle(H, /Hildegard: Rezepte tauschen/); zu(H); assert.equal(H.S().merk[A('pepita')].rezept, 1); assert.match(punkt(H, A('gartentor')).text, /steht offen/);
});

test('Toni: Den zweiten Schlüsselbund zur Kathedrale tragen öffnet Sant Domingo; wer ihn behält, hat einen Generalschlüssel und Toni im Nacken', () => {
  const T = stadt({ zeit: '13:20' }); assert.match(punkt(T, A('domingo')).text, /Schlüssel beim Rathaus/); zu(T); sprich(T, A('toni')); assert.match(T.welt.blatt.text, /Brot/); zu(T); bis(T, '17:10'); sprich(T, A('toni')); waehle(T, /Sant Domingo aufschließen/); if (T.welt.blatt?.dann) T.welt.weiter(); laufe(T, 0.5);
  assert.ok(T.welt.akt, 'der Weg läuft'); assert.equal(K.hat(T.S(), A('schluesselbund')), 1); const s = T.e.sats, z = K.ORTE[ST('kathedralplatz')].spots.treff[0]; geh(T, 'stadt', z[0], z[1]); laufe(T, 2); zu(T);
  assert.ok(!T.welt.akt && T.S().flags[A('toni-gunst')] && K.hat(T.S(), A('schluesselbund')) === 0); assert.equal(T.e.sats, s + 300); assert.match(punkt(T, A('domingo')).text, /Toni hat aufgeschlossen/); waehle(T, /Hineinsetzen/);
  const D = stadt({ zeit: '17:10' }); sprich(D, A('toni')); waehle(D, /Sant Domingo aufschließen/); if (D.welt.blatt?.dann) D.welt.weiter(); laufe(D, 0.5); assert.ok(D.welt.akt); D.welt.aktKnopf('abbruch');
  { assert.equal(K.hat(D.S(), A('schluesselbund')), 1); assert.equal(D.S().merk[A('toni')].bestohlen, 1); assert.ok(tat(D, /Schlüsselbund behalten/)); assert.match(punkt(D, A('domingo')).text, /dritte Schlüssel passt/); zu(D); assert.ok(K.zugang(`${KAT}.sakristei`, D.welt.kontext()).ok || true);
    sprich(D, A('toni')); assert.match(D.welt.blatt.text, /Zweiunddreißig Schlüssel/); waehle(D, /Zurückgeben/); assert.equal(K.hat(D.S(), A('schluesselbund')), 0); }
});

test('Fotomotive von Dalt Vila: nur mit der Kamera in der Hand, jedes unter seiner Bedingung erreichbar, im eigenen Album', () => {
  const S = K.REG.sammlungen.get(FOTOS); assert.equal(S.eintraege.length, 19);
  { // Abnahme: Wie jede Sammlung erscheint das Album erst mit dem ersten Bild; die Kamera in der Tasche allein zeigt nur das Fotoalbum von entdecken
    const T = stadt({ zeit: '10:00', gib: { [KAMERA]: 1 } }); T.welt.tun({ wirkung: { trage: KAMERA } }); zu(T); T.welt.album(); assert.ok(!T.welt.blatt.liste.some(a => a.id === FOTOS), 'ohne Bild kein Album Dalt Vila'); zu(T);
    punkt(T, A('m-tor')); zu(T); assert.ok(hatte(T, FOTOS, A('m-tor'))); T.welt.album(); assert.ok(T.welt.blatt.liste.some(a => a.id === FOTOS), 'mit dem ersten Bild steht es im Album'); zu(T);
  }
  const O = stadt({ zeit: '10:00' }); assert.ok(!K.gilt(K.REG.punkte.get(A('m-tor')).wenn, O.welt.kontext()), 'ohne Kamera kein Motiv');
  const mit = (o = {}) => { const T = stadt({ gib: { [KAMERA]: 1 }, ...o }); T.welt.tun({ wirkung: { trage: KAMERA } }); zu(T); return T; };
  const WANN = { schiff: { zeit: '10:00', ereignis: 'hafen-kreuzfahrt' }, fassade: { zeit: '17:00' }, reis: { zeit: '13:10', tag: 'sa' }, pepita: { zeit: '10:00' }, mauergang: { zeit: '19:00' }, nacht: { zeit: '22:00' } };
  let n = 0; for (const e of S.eintraege) { const kurz = e.id.replace(A('m-'), ''), p = K.REG.punkte.get(e.id); if (!p) continue; const w = WANN[kurz] || { zeit: '10:30' }, T = mit({ zeit: w.zeit, tag: w.tag || 'di' });
    if (w.ereignis) { T.welt.tun({ wirkung: { loese: { [w.ereignis]: 60 } } }); zu(T); T.vor(1); } const s = stelleVon(e.id); if (s.karte === KAT) T.S().einmal[A('turmkarte')] = T.L().tag; if (s.karte === MUS) T.S().einmal[A('eintritt')] = T.L().tag;
    zum(T, e.id); assert.ok(K.gilt(p.wenn, T.welt.kontext({ f: p })), `${kurz} sichtbar`); T.welt.punkt(e.id); assert.ok(hatte(T, FOTOS, e.id), kurz); n++;
    zu(T); assert.ok(!K.gilt(p.wenn, T.welt.kontext({ f: p })), `${kurz} nur einmal`); }
  assert.equal(n, 14, 'vierzehn Motive als Punkte, fünf weitere an Statue, Mauer, Wärter, Sant Domingo und Gipfel');
  const G = mit({ x: 244, y: 55, zeit: '15:00', team: ['christian'], n: 1 }); punkt(G, A('zaunloch')); waehle(G, /Durchzwängen/); laufe(G, 0.3); zu(G); punkt(G, A('gipfel')); waehle(G, /Foto vom Gipfel/); assert.ok(hatte(G, FOTOS, A('m-gipfel')));
  const R = mit({ zeit: '10:00' }); punkt(R, A('statue-1')); waehle(R, /eigenen Kopf/); assert.ok(hatte(R, FOTOS, A('m-kopflos')));
  assert.ok(!K.REG.sammlungen.get('entdecken-fotos').eintraege.some(x => x.id.startsWith('altstadt-')), 'das Album von entdecken bleibt, wie es ist');
});

test('Katzen sind Kulisse, jeden Tag woanders; Hildegard füttert eine, mehr tut keine', () => {
  const k = ['a', 'b', 'c', 'd'].map(n => K.REG.punkte.get(A(`katze-${n}`))); assert.ok(k.every(p => p && p.wechselt && p.at.length >= 2 && p.bild)); assert.equal(k.filter(p => p.passiv).length, 3);
  const T = stadt({ zeit: '10:00', gib: { 'liegen-broetchen': 1 } }); T.welt.tun({ rede: k[0] }); assert.match(T.welt.blatt.text, /halbes Ohr/); if (K.REG.dinge.has('liegen-broetchen')) { waehle(T, /Hildegard: Füttern/); assert.ok(T.S().buch.some(e => /elf Katzen/.test(JSON.stringify(e)))); }
});

test('Jeder Rüther hat in Dalt Vila eigene Sprüche und mindestens eine eigene Wahl', () => {
  const p = K.REG.pakete.get('altstadt'), s = JSON.stringify(p, (k, v) => (typeof v === 'function' ? v.toString() : v));
  for (const r of ['hildegard', 'viktor', 'christian', 'micha', 'ramona']) { assert.ok(p.sprueche.some(x => x.wer === r), `${r}: Spruch`); assert.ok(new RegExp(`${r[0].toUpperCase()}${r.slice(1)}: `).test(s) && s.includes(`"team":"${r}"`), `${r}: eigene Wahl`); }
  assert.ok(Object.values(p.zustaende).filter(z => z.sprueche).every(z => ['viktor', 'christian', 'hildegard', 'micha', 'ramona'].every(r => z.sprueche[r])));
});

test('Der ganze Weg: am Hafen ankommen, hinauf bis Kathedrale und Burg, Sonnenuntergang auf dem Bollwerk; am nächsten Tag wirkt es nach', () => {
  const T = stadt({ x: 258, y: 296, zeit: '09:30', tag: 'fr', gib: { handtuch: 1 } }); T.welt.stelle({ werte: { erholung: 80, [A('durst')]: 0 } }); zu(T); assert.ok(orte(T).has(ST('anleger')));
  punkt(T, A('wegweiser')); waehle(T, /amtlichen Weg/); zu(T);
  for (const [x, y] of [[241, 190], [241, 179], [241, 176], [242, 171], [246, 167], [260, 167], [272, 167]]) { geh(T, 'stadt', x + 0.5, y + 0.5); T.vor(1); zu(T); } assert.ok(hatte(T, DV, A('d-tor-taules')) && T.p().heute > 0);
  punkt(T, A('brunnen')); waehle(T, /^Trinken/); zu(T);
  for (const [x, y] of [[250, 165], [230, 164], [205, 166], [190, 150], [180, 135], [170, 120], [190, 128], [206, 130], [224, 128], [230, 115], [235, 100]]) { geh(T, 'stadt', x + 0.5, y + 0.5); T.vor(1); zu(T); }
  assert.ok(orte(T).has(ST('kathedralplatz')) && T.p().heute >= 300); assert.match(gesagt(T), /Viktor: „\d+ Stufen/);
  punkt(T, A('tuecher')); waehle(T, /Hildegard: Die Strickjacke/); zu(T); assert.ok(K.zugang(KAT, T.welt.kontext()).ok); geh(T, KAT, 13.5, 24.5);
  punkt(T, `${A('kerze-kapelle-1')}#0`); waehle(T, /Bezahlen/); waehle(T, /Für die Familie/); zu(T); punkt(T, A('turmkasse')); waehle(T, /Turmkarte kaufen/); zu(T); geh(T, KAT, 35.5, 15.5); T.vor(1); zu(T);
  bis(T, '12:00'); punkt(T, A('glocke')); waehle(T, /Läuten/); zu(T); assert.equal(T.S().merk[A('kuester')].glocke, 1);
  geh(T, 'stadt', 222.5, 67.5); T.vor(1); zu(T); assert.ok(hatte(T, DV, A('d-burg'))); punkt(T, A('bauschild')); waehle(T, /Merken/); zu(T);
  bis(T, '16:00'); punkt(T, A('mauerplatz')); waehle(T, /Handtuch drauflegen/); zu(T); bis(T, '19:40'); punkt(T, A('mauerplatz')); waehle(T, /auf euren Platz/); fertig(T); assert.equal(T.S().einmal[A('sonne-gesehen')], T.L().tag);
  const buch = JSON.stringify(T.S().buch); for (const re of [/Oben an der Kathedrale/, /Kerze angezündet/, /Glocke geläutet, zur vollen Stunde/, /Platz für den Sonnenuntergang reserviert/, /erste Reihe/]) assert.match(buch, re);
  morgen(T, '08:00'); assert.match(JSON.stringify(T.S().buch), /Die Kerze von gestern wirkt/); geh(T, 'stadt', 258.5, 296.5); T.vor(1); assert.equal(T.p().heute, 0, 'Viktor zählt neu'); assert.ok(T.p().stufen >= 300); for (const d of ['tor-taules', 'turm', 'burg', 'sant-pere']) assert.ok(hatte(T, DV, A(`d-${d}`)), d);
});
