// Park-Welt, Paket „besucher“: Was die Gäste zeigen und sagen, folgt der Lage. Alles auf der echten Simulation, nichts von Hand hingestellt
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { park, parkuhr, heimwaerts, BAHNEN } from '../../js/park/simwelt.js';
import { fall, entscheide } from '../../js/park/sicherheit/lage.js';
import { PARK } from '../../js/park/daten.gen.js';
import { A } from '../../js/park/sim/gaeste/netz.js';
import { findPath } from '../../js/quest/path.js';
import * as B from '../../js/park/besucher/bild.js';
import * as L from '../../js/park/besucher/leben.js';
import { gespraech, stand, thema, fakten, lobRuf } from '../../js/park/besucher/reden.js';
import { bilanz, vollste } from '../../js/park/besucher/index.js';
import { zielVon, geo, ACHSEN, ZEICHEN, neueMenge } from '../../js/park/besucher/menge.js';

const auf = (zeit, [x, y], o = {}) => {
  const T = testWelt({ wetter: o.wetter || 'schoen' }); T.v = T.view(o.karte || 'park', x, y, 3); T.welt.stelle({ zeit, ...(o.tag && { tag: o.tag }) }); T.vor(1); T.vor(1); T.k = () => T.welt.kontext(); T.u = T.v.st.units[0];
  T.lauf = (s, fn) => { for (let i = 0; i < s * 20 && !fn?.(i); i++) T.welt.takt(50); }; T.min = (n, fn) => { for (let i = 0; i < n && !fn?.(i); i++) { T.vor(1); T.lauf(5); } }; T.lauf(2); return T; }; // min: Parkminuten in voller Länge, fünf Sekunden je Stück
const zu = T => { if (T.welt.blatt) T.v.ebene.tipp(1, 1); assert.ok(!T.welt.blatt, 'Blatt bleibt offen'); }, KP = [254, 312], red = (T, g) => gespraech(B.M, g, T.k(), L.tu(B.M, B.frei, T.k())), sagt = (e, k) => (typeof e.sagt === 'function' ? e.sagt(k) : e.sagt), wahl = (r, re) => r.rede.flatMap(e => e.wahl).find(o => re.test(o.text));
const reihen = () => [...(B.M.schlangen?.values() || []), ...(B.M.haus?.reihen || [])], koepfe = () => [...B.M.gruppen.flatMap(g => g.koepfe), ...reihen().flatMap(S => S.leute)], frei = g => !g.sonder && !g.draussen && !g.dann && !g.fest;
const schweber = () => { const t = geo().tuer.get('schweber-station'); return [Math.floor(t.x), Math.floor(t.y) + 2]; };

test('Jedes Thema übersteht jede Lage: anderes Ziel, kein Ziel, zu, Sonne nach Regen; kein Gespräch bricht ab', () => {
  const alle = ['regen', 'kalt', 'hunger', 'wc', 'weg', 'muede', 'fenster', 'budget', 'zu', 'preis', 'gedraenge', 'teller', 'laden', 'lob', 'stamm', 'danke', 'gleich', 'warten', 'steht', 'einlass', 'abschied', 'raeumung'], gesehen = new Set();
  for (const [zeit, wo, o] of [['13:00', KP, {}], ['16:30', KP, {}], ['14:00', KP, { wetter: 'regen' }], ['18:30', [280, 395], {}], ['08:50', [280, 404], {}], ['13:00', [8, 9], { karte: 'park-kesselhaus' }], ['13:00', [6, 8], { karte: 'park-wc' }]]) {
    const T = auf(zeit, wo, o); if (o.karte === 'park-wc') T.min(4, () => B.M.gruppen.length > 0); const k = T.k(), l = B.M.gruppen.slice(0, 12); for (const S of reihen()) if (S.leute[0]) l.push(L.ausReihe(B.M, S, S.leute[0])); assert.ok(l.length > (o.karte === 'park-wc' ? 0 : 3), `${zeit} ${o.karte}`);
    const Z = B.M.haus ? [null] : [null, zielVon('Ausgang'), zielVon('Abendshow'), zielVon('Kesselplatz'), zielVon('Volldampf'), zielVon('Toiletten Reich der Maschinen'), zielVon('Vogelbeobachtungshütte')].filter((z, i) => !i || z);
    for (const g of l) for (const ziel of Z) for (const th of alle) { const vor = [g.ziel, g.thema]; g.ziel = ziel; g.thema = th; const r = red(T, g); gesehen.add(r.thema);
      for (const e of r.rede) { if (e.sagt) assert.ok(sagt(e, k).length > 3 && !/undefined|NaN|null/.test(sagt(e, k)), `${th} → ${r.thema}: ${sagt(e, k)}`); assert.ok(e.wahl.length, `${r.thema} ohne Antwort`); for (const w of e.wahl) assert.ok(w.text && !/undefined|NaN/.test(w.text + (typeof w.sagt === 'string' ? w.sagt : '')), `${r.thema}: ${w.text} ${w.sagt}`); }
      [g.ziel, g.thema] = vor; }
  }
  for (const t of ['regen', 'hunger', 'wc', 'weg', 'muede', 'fenster', 'budget', 'preis', 'lob', 'abschied', 'teller', 'einlass']) assert.ok(gesehen.has(t), `Thema ${t} nie gefragt`);
});

test('Tippen statt einfrieren: Eine Gruppe wollte zu einer Bahn, hat inzwischen ein anderes Ziel, und der Tipp öffnet trotzdem ein Gespräch', () => {
  const T = auf('13:00', KP), g = B.M.gruppen.filter(frei).sort((a, b) => Math.hypot(a.x - T.u.x, a.y - T.u.y) - Math.hypot(b.x - T.u.x, b.y - T.u.y))[0]; for (const th of ['weg', 'zu']) { g.thema = th; g.ziel = null; T.u.x = g.x + 1.5; T.u.y = g.y; T.v.ebene.tipp(g.koepfe[0].x, g.koepfe[0].y - 0.2); T.lauf(8, () => !!T.welt.blatt); assert.equal(T.welt.blatt?.art, 'rede', th); zu(T); T.lauf(1); }
});

test('Niemand löst sich auf: Wer im Bild war, ist einen Schritt später noch da oder an einer Tür', () => {
  for (const [zeit, wo] of [['09:20', [280, 400]], ['13:00', [186, 303]], ['13:00', schweber()], ['13:00', [175, 122]], ['18:30', [280, 395]]]) {
    const T = auf(zeit, wo), V = { x0: wo[0] - 6, y0: wo[1] - 11, x1: wo[0] + 6, y1: wo[1] + 11 }, tueren = geo().tueren.map(t => [t.tx, t.ty]); let vor = new Map(), weg = 0;
    T.lauf(40, () => { const da = new Set(koepfe()); for (const k of da) assert.ok(Number.isFinite(k.x) && Number.isFinite(k.y), `${zeit} ${wo}: Kopf ohne Ort`); for (const [k, [x, y]] of vor) if (!da.has(k) && x > V.x0 && x < V.x1 && y > V.y0 && y < V.y1 && !tueren.some(t => Math.hypot(t[0] - x, t[1] - y) < 2)) weg++; vor = new Map([...da].map(k => [k, [k.x, k.y]])); });
    assert.equal(weg, 0, `${zeit} ${wo}: mitten im Bild verschwunden`);
  }
});

test('Einlass: Die drei Achsen liegen, wie die Karte sie malt; die Wartehallen sind besetzt, keine Schlange reicht auf die Straße, hinein und hinaus geht es über freies Feld', () => {
  auf('08:50', [280, 404]); const S = B.M.schlangen, bereich = { 'einlass-1': [261, 274], 'einlass-2': [276, 284], 'einlass-3': [286, 299] }; let halle = 0;
  for (const [key, [a, b]] of Object.entries(bereich)) { const q = S.get(key); assert.ok(q.leute.length >= 2, key); for (const [x, y] of q.plaetze) { assert.ok(x >= a && x <= b, `${key}: ${x}`); assert.ok(y > 401 && y < 414.5, `${key}: Reihe bei y ${y}, dort ist der Überweg`); assert.ok(B.frei(x, y), `${key}: ${x},${y} gesperrt`); } }
  for (const k of S.get('einlass-1').leute) if (k.x >= 261 && k.x < 275 && k.y >= 405 && k.y < 414) halle++; assert.ok(halle >= 30, `linke Wartehalle: ${halle}`); assert.ok(S.get('einlass-1').leute.length > S.get('einlass-2').leute.length && S.get('einlass-2').leute.length > S.get('einlass-3').leute.length, 'acht, drei, eine Achse');
  for (const [key, { durch }] of Object.entries(ACHSEN)) for (let i = 1; i < durch.length; i++) for (let t = 0; t <= 1; t += 0.02) { const x = durch[i - 1][0] + (durch[i][0] - durch[i - 1][0]) * t, y = durch[i - 1][1] + (durch[i][1] - durch[i - 1][1]) * t; assert.ok(B.frei(x, y), `${key}: Weg durch ${x.toFixed(1)},${y.toFixed(1)}`); }
});

test('Zeichen: Wer darauf tippt, trifft die Gruppe darunter, auf jedem Punkt des Zeichens, auch wenn die eigene Gruppe davorsteht', () => {
  let n = 0; for (const [zeit, wo] of [['13:00', KP], ['13:00', schweber()], ['13:30', [316, 182]]]) {
    const T = auf(zeit, wo), k = T.k(); for (const g of B.M.gruppen.filter(frei).filter(g => Math.hypot(g.x - T.u.x, g.y - T.u.y) < 11)) { g.beschwerde = 'hunger'; const h = g.koepfe[0];
      for (const [dx, dy] of [[0, 0], [-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8]]) { const x = h.x + dx * ZEICHEN.breit / 32, y = h.y - (ZEICHEN.unten + ZEICHEN.hoch / 2 + dy * ZEICHEN.hoch / 2) / 32; for (const eng of [false, true]) { const q = L.tipp(B.M, x, y, k, T.u, B.frei, eng); assert.equal(q?.[0].p.name, 'Beschwerde'); assert.deepEqual([q[0].x, q[0].y], [h.x, h.y], 'falsche Gruppe'); n++; } }
      assert.equal(L.tipp(B.M, h.x, h.y + 0.2, k, T.u, B.frei, true), null, 'auf den Füßen der eigenen Gruppe: kein Gast gemeint'); g.beschwerde = null; } }
  assert.ok(n > 300, String(n));
});

test('Beschwerde an einer laufenden Bahn: Sie treten neben die Schlange, warten fünfzehn Parkminuten, sind antippbar, und die Antwort wirkt', () => {
  const fang = () => { const T = auf('13:00', schweber()); T.min(40, () => /warten|steht/.test(stand(T.k()).offen?.art)); const g = B.M.klage; assert.ok(g, 'keine Beschwerde'); return [T, g]; };
  let [T, g] = fang(); const S = g.S, kopf = g.koepfe[0], ort = [g.x, g.y]; assert.equal(stand(T.k()).offen.wo, 'Der Dschungel-Schweber'); assert.ok(!S.leute.includes(kopf)); T.min(6); assert.equal(B.M.klage, g); assert.ok(Number.isFinite(g.x) && Math.hypot(g.x - ort[0], g.y - ort[1]) < 3, 'steht noch neben der Schlange'); assert.ok(!S.leute.some(k => Math.hypot(k.tx - g.mx, k.ty - g.my) < 0.6), 'nicht mitten in der Schlange');
  T.u.x = g.x + 2; T.u.y = g.y + 1; T.v.ebene.tipp(kopf.x, kopf.y - (ZEICHEN.unten + ZEICHEN.hoch / 2) / 32); T.lauf(8, () => !!T.welt.blatt); assert.equal(T.welt.blatt?.art, 'rede'); assert.match(T.welt.blatt.text, /So geht das nicht/);
  const i = T.welt.blatt.wahl.findIndex(o => /mehr Züge|Wasser und Kekse/.test(o.text)); assert.ok(i >= 0, T.welt.blatt.wahl.map(o => o.text).join()); T.welt.waehle(i); assert.equal(stand(T.k()).offen, null); assert.equal(stand(T.k()).heute.geholfen, 1); zu(T); T.u.x += 12; T.min(4); assert.ok(S.leute.includes(kopf) || koepfe().every(k => k !== kopf), 'zurück in der Schlange oder schon eingestiegen'); assert.equal(B.M.klage, null);
  [T, g] = fang(); const post = stand(T.k()).post.length; T.min(17); assert.equal(stand(T.k()).post.length, post + 1, 'ohne Antwort ein Brief'); assert.ok(!g.beschwerde && !g.S, 'und sie gehen');
});

test('Beschwerde übersteht den Kartenwechsel: Wer kurz ins Haus geht, findet sie draußen wieder', () => {
  const T = auf('13:00', KP); park(T.k()).befehl('leitung', { art: 'preisstufe', betrieb: 'kesselhaus', stufe: 5 }); T.min(12, () => !!stand(T.k()).offen); const p = stand(T.k()).offen, ort = [p.x, p.y]; assert.equal(p.karte, 'park');
  T.v = T.view('park-kesselhaus', 8, 9, 3); T.min(2); assert.ok(!B.M.klage, 'drinnen steht sie nicht'); assert.ok(stand(T.k()).offen); T.v = T.view('park', ...KP, 3); T.min(2); assert.ok(B.M.klage?.beschwerde, 'draußen steht wieder jemand mit Zeichen'); assert.ok(Math.hypot(B.M.klage.x - ort[0], B.M.klage.y - ort[1]) < 13);
});

test('Überfüllte Gasse: der Störfall der Zentrale ist im Bild, mit Funk, Pulk, Ordner, Umleitung und Seite im Gästebuch; bei Grün gilt kein „Im Gedränge“', () => {
  const T = auf('13:00', KP), weg = PARK.wege.findIndex(w => w.name === 'Ventilgasse'), v0 = T.v.st.speedMult; T.min(3); assert.equal(B.M.voll.size, 0); assert.ok(!B.M.eng); assert.ok(!B.M.gruppen.some(g => g.sonder === L.ORDNER));
  const S = park(T.k()), a = S.befehl('sicherheit', { art: 'ausloesen', ablauf: 'gasse', weg, dichte: 4.6 }); assert.ok(a.ok, a.text); T.vor(1); T.lauf(1); const funk = () => T.e.gesagt.filter(t => /Ventilgasse ist zu voll, 4,6 Leute auf dem Quadratmeter/.test(t)); assert.equal(funk().length, 1, 'einmal gemeldet');
  const [ab, V] = [...B.M.voll][0]; assert.match(A[ab].n, /^Ventilgasse/); assert.equal(V.ampel, 'rot'); assert.equal(V.dichte, 4.6); assert.equal(vollste(T.k()).name, 'Ventilgasse'); assert.ok(vollste(T.k()).ort); const q = L.mitte(ab); for (const u of T.v.st.units) { u.x = q.x; u.y = q.y + 1; }
  // Die Frage stellt der Trupp des Pakets sicherheit (Funk und Schauplatz). Der Ordner kommt erst danach: nie zwei, die dasselbe fragen
  let langsam = 0, rot = 0, viele = 0, umgeleitet = false; T.min(25, () => { const f = fall(T.k(), a.ablauf); if (f) assert.ok(!B.M.gruppen.some(g => g.sonder === L.ORDNER), 'kein Ordner neben dem Trupp'); viele = Math.max(viele, L.enge(B.M, T.u)); if (T.v.st.speedMult < v0) langsam++; if (B.M.eng) assert.notEqual(B.M.voll.get(ab)?.ampel, 'gruen'); if (B.M.voll.get(ab)?.ampel === 'rot') rot++; if (f?.frage && !umgeleitet) { assert.match(f.frage.frage, /4,6 Personen/); const r = entscheide(T.k(), f, 'umleiten', 'umleitung'); assert.ok(r.ok, r.text); assert.ok(T.welt.stand.alben['besucher-buch']?.gedraenge != null); umgeleitet = true; } return !f; });
  assert.equal(funk().length, 1, 'nur einmal gemeldet'); assert.ok(viele >= 13, `nur ${viele} Leute um einen`); assert.ok(langsam > 2, 'nie langsamer'); assert.ok(rot > 1); assert.ok(umgeleitet, 'keine Umleitung');
  T.min(2); assert.ok(!B.M.eng, 'wieder grün'); assert.ok(B.M.gruppen.some(g => g.sonder === L.ORDNER), 'er bleibt noch'); assert.match(sagt(red(T, B.M.gruppen.find(g => g.sonder === L.ORDNER)).rede[0], T.k()), /Vorhin waren es 4,6/); T.min(34); assert.ok(!B.M.gruppen.some(g => g.sonder === L.ORDNER), 'nach einer halben Stunde geht er');
});

test('Lob passt zum Ort und zur Uhrzeit: keine Bank in der Toilette, kein Zahnrad im Dschungel, kein „ganzer Tag“ am Morgen', () => {
  const ruf = (zeit, wo, o) => { const T = auf(zeit, wo, o); if (o?.karte === 'park-wc') T.min(8, () => B.M.gruppen.length > 2); return new Set(B.M.gruppen.flatMap(g => { g.thema = 'lob'; return [...lobRuf(B.M, g, T.k()), sagt(red(T, g).rede[0], T.k())]; })); }, hat = (s, re) => [...s].some(t => re.test(t));
  const wc = ruf('13:30', [6, 8], { karte: 'park-wc' }); assert.ok(wc.size >= 3 && !hat(wc, /Bank|Zahnrad|gefahren|Zuckerwatte/), [...wc].join()); const frueh = ruf('09:40', KP); assert.ok(!hat(frueh, /ganzen Tag|seit elf|dreimal/), [...frueh].join()); assert.ok(hat(ruf('13:30', KP), /Zahnrad/)); assert.ok(!hat(ruf('13:00', schweber()), /Zahnrad/)); assert.ok(!hat(ruf('13:00', [8, 9], { karte: 'park-kesselhaus' }), /Zahnrad|Opa/));
});

test('Zurufe: Derselbe Satz kommt nie zweimal kurz hintereinander, auch nicht nach einer neuen Beschwerde, und die Blase lässt das Zeichen frei', () => {
  let T, l, c; for (const [wo, arten] of [[KP, 8], [schweber(), 4]]) { T = auf('13:00', wo); l = []; c = { kx: T.k, blase: (q, t) => l.push({ t, q }) }; for (let i = 0; i < 200; i++) { T.lauf(0.5); B.M.rufAb = 0; L.zurufe(B.M, c, T.u); }
    assert.ok(l.length > 15, String(l.length)); for (let i = 1; i < l.length; i++) for (let j = Math.max(0, i - 2); j < i; j++) assert.notEqual(l[i].t, l[j].t, `${l[i].t} doppelt`); assert.ok(new Set(l.map(q => q.t)).size >= arten, [...new Set(l.map(q => q.t))].join()); }
  const g = B.M.gruppen.find(frei); g.beschwerde = 'hunger'; g.koepfe[0].x = g.x = T.u.x; g.koepfe[0].y = g.y = T.u.y; B.M.klage = g; B.M.rufAb = 0; l.length = 0; L.zurufe(B.M, c, T.u); const unten = l[0].q.y * 32 - 34, oben = g.koepfe[0].y * 32 - ZEICHEN.unten - ZEICHEN.hoch - 2; assert.ok(unten <= oben, `Blase bis ${unten}, Zeichen ab ${oben}`);
});

test('Umfrage: Jede Antwort gehört zu einer Kohorte, die die Simulation gerade heimschickt', () => {
  const T = auf('18:30', [280, 395]), k = T.k(), l = heimwaerts(k); assert.ok(l.length > 5); let n = 0; for (const g of B.M.gruppen.filter(g => g.draussen)) { const r = red(T, g), o = wahl(r, /Drei Fragen/); if (!o) continue; const h = g.heim; assert.ok(l.some(q => q.art === h.art && q.gewartet === h.gewartet && q.zufrieden === h.zufrieden)); if (l.some(q => q.art === g.art)) assert.equal(h.art, g.art); assert.match(o.sagt, new RegExp(`^${h.gewartet} Minuten`)); assert.equal(/^Ja/.test(wahl(r, /wieder\?/).sagt), h.zufrieden >= 70); assert.equal(red(T, g).rede[0].wahl[0].sagt, o.sagt, 'fragt man noch einmal, sagen sie dasselbe'); n++; } assert.ok(n > 2, String(n));
});

test('Herr Lüders und Herr Dornbusch wissen, wie spät es ist', () => {
  const T = auf('20:50', [280, 390]); T.welt.sprich('besucher-busfahrer'); assert.match(T.welt.blatt.text, /Reihe sieben bleibt leer/); zu(T);
  const F = auf('08:51', [280, 390]); assert.match(bilanz(F.k()), /Noch ist keiner drin/); F.welt.sprich('besucher-einlass'); assert.ok(!F.welt.blatt.wahl.some(o => /vollsten/.test(o.text))); const M = auf('13:00', [280, 390]); M.welt.sprich('besucher-einlass'); M.welt.waehle(M.welt.blatt.wahl.findIndex(o => /vollsten/.test(o.text))); assert.match(M.welt.blatt.text, /Leute auf den Quadratmeter/); assert.match(M.welt.stand.flags['ziel-ort'] || 'park.', /^park\./);
});

test('Reisebus: der ganze Weg vom Platz bis zum Stahltor in Gehgeschwindigkeit, die zwei bleiben dran, der Bus ist voll', () => {
  let T = auf('18:40', KP); const q = L.mitte(A.findIndex(a => a.n === L.busWo(parkuhr(T.k())))); T = auf('18:40', [q.x, q.y + 3]); const k = T.k(), g = B.M.gruppen.find(g => g.sonder === L.NACHZUEGLER); assert.ok(g.koepfe.every(h => h.fig.def.look.haar === '#D8D4CC'), 'zwei ältere Herrschaften');
  T.u.x = g.x + 1.5; T.u.y = g.y; T.v.ebene.tipp(g.koepfe[0].x, g.koepfe[0].y - 0.2); T.lauf(8, () => !!T.welt.blatt); assert.equal(T.welt.blatt?.name, L.NACHZUEGLER); T.welt.waehle(T.welt.blatt.wahl.findIndex(o => /Kommt mit/.test(o.text))); zu(T); assert.ok(g.folgt);
  const N = T.welt.figuren.N.G.park, l = findPath(N.w, N.h, (x, y) => N.frei(x, y), Math.floor(T.u.x), Math.floor(T.u.y), 280, 387, 1); assert.ok(l?.length > 100, 'kein Weg'); let i = 0, weit = 0;
  T.lauf(400, n => { let s = 0.2; while (s > 0 && i < l.length) { const dx = l[i].x + 0.5 - T.u.x, dy = l[i].y + 0.5 - T.u.y, d = Math.hypot(dx, dy); if (d <= s) { T.u.x += dx; T.u.y += dy; s -= d; i++; } else { T.u.x += dx / d * s; T.u.y += dy / d * s; s = 0; } } for (const u of T.v.st.units) { u.x = T.u.x; u.y = T.u.y; } if (n % 100 === 99) T.vor(1); weit = Math.max(weit, Math.hypot(g.x - T.u.x, g.y - T.u.y)); return !g.folgt; });
  assert.ok(!g.folgt, 'nie angekommen'); assert.ok(weit < 14, `verloren: ${weit}`); assert.equal(stand(k).bus.was, 'da'); assert.ok(T.welt.stand.alben['besucher-buch']?.bus != null);
});

test('Schlangenende: Ein Stand ohne Tür bekommt seine Schlange, und ist eine Schlange voll, stauen sich dahinter keine Leute', () => {
  const T = auf('13:00', [175, 122]), S = B.M.schlangen.get('stand-15'); assert.ok(S, 'Stand fehlt'); let n = 0; S.leute.length = 0; T.min(12, () => (n = Math.max(n, S.leute.length)) >= 2); assert.ok(n >= 2, `am Stand stehen ${n} von ${S.soll}`);
  const Q = auf('13:00', schweber()), V = B.M.schlangen.get('schweber-station'); let stau = 0; Q.min(12, () => { stau = Math.max(stau, B.M.gruppen.filter(g => g.z === 'steht' && g.dann === 'schlange').reduce((a, g) => a + g.koepfe.length, 0)); }); assert.ok(V.leute.length > 5); assert.ok(stau <= 5, `${stau} stehen am Ende der vollen Schlange herum`);
});

test('Nach der Antwort: Wer sich beschwert hat, geht weiter, auch wenn die Gruppe daneben stehen bleibt', () => {
  const T = auf('13:00', KP), g = B.M.gruppen.find(g => frei(g)); Object.assign(g, { z: 'steht', mx: g.x, my: g.y, bis: Infinity, fest: true, beschwerde: 'hunger' }); B.M.klage = g; for (const u of T.v.st.units) { u.x = g.x + 1; u.y = g.y; }
  assert.ok(L.tipp(B.M, g.koepfe[0].x, g.koepfe[0].y, T.k(), T.v.st.units[0], B.frei)); assert.ok(g.spricht > B.M.takt); g.beschwerde = null; T.min(3); assert.ok(g.bis !== Infinity && g.fest == null, `steht noch: ${g.z}, bis ${g.bis}`);
});
