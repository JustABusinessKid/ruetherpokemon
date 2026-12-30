// Paket sicherheit: die zwei Patrouillenwagen auf der Ringstraße
import test from 'node:test';
import assert from 'node:assert/strict';
import { KARTEN, ORTE, testWelt, fakeG } from './hilfe.mjs';
import * as St from '../../js/park/sicherheit/streife.js';
import * as F from '../../js/ibiza/figuren.js';
import { park } from '../../js/park/simwelt.js';
import { jetzt } from '../../js/park/sicherheit/lage.js';
import { klein, letzteMeldung } from '../../js/park/sicherheit/klein.js';
import { spiel } from '../../js/park/sicherheit/buehne.js';
import * as Stege from '../../js/park/sicherheit/stege.js';
import { ALLE, sekBeiMeter, wagenBei } from '../../js/park/bahnen/plan.js';
import { haltepunkte } from '../../js/park/bahnen/lauf.js';
import { TAFEL } from '../../js/park/leitstand/tafel.js';

const R = KARTEN.park.layouts[0].map, was = (x, y) => R[Math.floor(y)]?.[Math.floor(x)];
test('Streife: Der Ring liegt auf der Straße, hat rund 1,8 km und kommt an neun der zehn Notausgänge vorbei', t => {
  let n = 0, neben = 0; const { RING } = St;
  RING.forEach((a, i) => { const b = RING[(i + 1) % RING.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < l; s += 0.5) { n++; const x = a[0] + (b[0] - a[0]) * s / l, y = a[1] + (b[1] - a[1]) * s / l; assert.ok(!'#TW'.includes(was(x, y)), `${x.toFixed(1)}/${y.toFixed(1)} ist ${was(x, y)}`); if (was(x, y) !== '_') neben++; } });
  assert.ok(neben / n < 0.01, `${neben} von ${n} Stellen neben dem Asphalt`);
  assert.equal(St.TORE.length, 9); for (const T of St.TORE) assert.ok(T.weit < 16, `${T.name}: ${T.weit.toFixed(1)} Felder vom Ring`);
  // Breite quer zur Fahrt: 6,7 m verlangt der Auftrag
  const breit = RING.flatMap((a, i) => { const b = RING[(i + 1) % RING.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, m = []; for (let s = 0; s < l; s += 2) { let n = 0; for (const v of [1, -1]) for (let r = 0; r < 12 && was(a[0] + (b[0] - a[0]) * s / l + nx * r * v, a[1] + (b[1] - a[1]) * s / l + ny * r * v) === '_'; r += 0.1) n += 0.1; m.push(n * 1.28); } return m; }).sort((a, b) => a - b), mitte = breit[breit.length >> 1];
  assert.ok(mitte > 6.2 && mitte < 7.4 && breit[Math.ceil(breit.length * 0.05)] > 5.5, `${mitte.toFixed(1)} m, ${breit.slice(0, 9).map(b => b.toFixed(1))}`); t.diagnostic(`Ringstraße: ${mitte.toFixed(1)} m breit (Median aus ${breit.length} Schnitten)`);
  t.diagnostic(`Ringstraße ${St.laenge} m, ${neben} von ${n} Stellen auf Pflaster statt Asphalt, Notausgänge höchstens ${(Math.max(...St.TORE.map(T => T.weit)) * 1.28).toFixed(0)} m vom Ring`);
});
const da = (T, v) => ms => { for (let r = ms; r > 0; r -= 100) { T.e.t += 100; const u = v.u, r0 = { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }; for (const e of ['boden', 'figuren']) v.ebene.male(e, fakeG(), r0, T.e.t); T.welt.takt(100); } };
test('Streife: Zwei Wagen fahren Tag und Nacht, halten am Notausgang, bremsen vor der Familie und nehmen sie bis zum nächsten Tor mit', t => {
  const T = testWelt(); T.welt.stelle({ zeit: '03:00' }); const v = T.view('park', 465.5, 300.5); v.st.objs = []; v.st.legend = {}; const bild = da(T, v); bild(200);
  const [a, b] = St.wagen(), s0 = [a.s, b.s]; bild(4000); assert.ok(a.s !== s0[0] && b.s !== s0[1], 'beide fahren, auch um drei Uhr nachts');
  // fünf Felder vor dem Tor: hält, der Fahrer steht daneben und prüft
  const tor = a.tor; a.s = Math.max(0, tor.s - 5); a.v = 3; bild(4000); assert.equal(a.zuletzt?.name, tor.name); assert.ok(a.draussen); const f = F.figur(T.welt.figuren, 'sicherheit-streife-0'); assert.ok(f.lokal && Math.hypot(f.lokal.p.x - a.q.x, f.lokal.p.y - a.q.y) < 2);
  bild(12000); assert.ok(!a.draussen && !f.lokal && a.v > 1, 'eingestiegen, weitergefahren');
  // die Familie steht auf der Straße: Der Wagen bleibt stehen, bevor er sie berührt, und der Fahrer steigt aus
  const q = a.q; v.u.x = q.x + q.dx * 9; v.u.y = q.y + q.dy * 9; bild(5000); assert.ok(a.v < 0.5 && Math.hypot(a.q.x - v.u.x, a.q.y - v.u.y) > 1.2, `Abstand ${Math.hypot(a.q.x - v.u.x, a.q.y - v.u.y).toFixed(1)}`); assert.ok(a.draussen, 'er steigt aus und redet');
  // mitfahren: Die Gruppe sitzt im Wagen, ist am nächsten Tor und wieder frei
  const nach = a.tor, x0 = v.u.x; T.welt.starteAkt('sicherheit-streife-mit'); bild(3000);  assert.ok(Math.hypot(v.u.x - a.q.x, v.u.y - a.q.y) < 1.2 && T.welt.akt, 'sitzt im Wagen'); for (let i = 0; i < 90 && T.welt.akt; i++) bild(1000);
  assert.ok(!T.welt.akt, 'angekommen'); assert.equal(a.zuletzt.name, nach.name); assert.ok(Math.hypot(v.u.x - a.q.x, v.u.y - a.q.y) < 3.2, `steht neben dem Wagen: ${v.u.x}/${v.u.y} und ${a.q.x}/${a.q.y}`); assert.equal(T.welt.stand.zaehler['sicherheit-streife'], 1); assert.ok(T.e.gesagt.some(x => /geprüft/.test(`${x}`)), `${T.e.gesagt.slice(-3)}`);
  t.diagnostic(`von ${x0.toFixed(0)} bis ${nach.name}`);
});
test('Streife: Meldet sich tags der Zaunsensor, fährt der nähere Wagen ohne Halt hin und der Fahrer zieht den Ast heraus; bei Gelb steigt ein Zweiter mit aus', t => {
  for (const Z of St.ZAUN) { assert.equal(was(Z.x, Z.y), 'T'); assert.equal(was(Z.a, Z.b), 'T', 'davor steht man im Grünen'); assert.ok(Math.hypot(Z.x - Z.a, Z.y - Z.b) < 1.4); }
  const T = testWelt(); T.view(); T.welt.stelle({ versatz: 0 }); T.welt.stelle({ zeit: '09:10' }); T.vor(1); const L = () => park(T.welt.kontext()).lies('sicherheit'), dran = () => L().teams.find(q => q.id === 'st-zaun').aufgabe === 'Zaun prüfen';
  for (let i = 0; i < 9 * 720 && !dran(); i++) { if (T.welt.lage.min > 1190) T.welt.stelle({ zeit: '09:10' }); T.vor(1); } assert.ok(dran(), 'der Sensor meldet sich in neun Tagen einmal'); assert.ok(L().technik.zaun.meldungenHeute > 0);
  const v = T.view('park', 300, 200); v.st.objs = []; v.st.legend = {}; const bild = da(T, v); bild(200); const A = St.wagen().ast; assert.ok(A, 'der Wagen hat den Auftrag'); const w = St.wagen()[A.nr], b = St.wagen()[1 - A.nr], tor = w.zuletzt; assert.ok(A.s >= 0);
  let sek = 0, schnell = 0; for (; sek < 100 && !A.da; sek++) { bild(1000); schnell = Math.max(schnell, w.v); } assert.ok(A.da, `nach ${sek} Sekunden noch nicht da`); assert.ok(schnell > 9, 'zügig'); assert.equal(w.zuletzt, tor, 'kein Halt am Tor davor'); assert.ok(sek + 11 <= 50, `${sek} Sekunden: länger als die zehn Parkminuten der Simulation`);
  const f = F.figur(T.welt.figuren, `sicherheit-streife-${A.nr}`); bild(4500); assert.ok(Math.hypot(f.lokal.p.x - A.a, f.lokal.p.y - A.b) < 0.1, 'er steht am Zaun'); assert.equal(f.lokal.p.e.tut, 'zieht einen Ast aus dem Zaun'); bild(9000); assert.equal(St.wagen().ast, null, 'erledigt'); assert.ok(!w.draussen && w.v > 1, 'fährt weiter'); bild(8000); assert.equal(St.wagen().ast, null, 'einmal je Meldung'); assert.ok(b.v > 0 || b.halt > 0);
  // Stufe Gelb: am nächsten Tor stehen zwei neben dem Wagen, bei Grün wieder einer
  const zwei = nr => F.figur(T.welt.figuren, `sicherheit-streife-zweit-${nr}`), halt = stufe => { park(T.welt.kontext()).befehl('sicherheit', { art: 'alarm', stufe }); w.halt = 0; bild(6000); w.halt = 0; bild(300); w.s = w.tor.s - 4; bild(5000); assert.ok(w.draussen, stufe); };
  halt('gelb'); const p = zwei(A.nr).lokal?.p; assert.ok(p && Math.hypot(p.x - f.lokal.p.x, p.y - f.lokal.p.y) < 1.5 && Math.hypot(p.x - f.lokal.p.x, p.y - f.lokal.p.y) > 0.8, 'der Zweite steht daneben'); halt('gruen'); assert.equal(zwei(A.nr).lokal, null); t.diagnostic(`am Ast nach ${sek} Sekunden, Tempo bis ${(schnell * 1.28 * 3.6).toFixed(0)} km/h`);
});
test('Kleine Meldungen: Der Rucksack steht auf der Karte, einer schaut, einer in Zivil holt ihn; der Sturz ist ein Kind an seinen Schuhen; der Kameraplatz sagt, was es war', t => {
  const T = testWelt(); T.view(); T.welt.stelle({ versatz: 0 }); T.welt.stelle({ zeit: '09:10' }); T.vor(1); const gesehen = new Set(), L = () => park(T.welt.kontext()).lies('sicherheit'); let n = 0;
  for (let i = 0; i < 4 * 1440 && !(gesehen.has('gegenstand') && gesehen.has('sturz')); i++) {
    if (T.welt.lage.min > 1190) { T.welt.stelle({ zeit: '09:10' }); } T.vor(1); const l = L(), um = jetzt(T.welt.lage, T.e.save), m = l.technik.meldungen.at(-1); if (!m || um - m.zeit > 0.5 || gesehen.has(m.art)) continue; n++;
    if (m.art === 'gegenstand') { const da = d => klein(L(), m.zeit + d), a = da(0.5), b = da(4), c = da(8); assert.deepEqual([a.dinge.length, a.leute.length, b.dinge.length, b.leute.length, c.dinge.length, c.leute.length], [1, 1, 1, 2, 0, 2]); assert.ok(b.leute.some(q => q.rolle === 'zivil')); const o = a.dinge[0]; assert.ok(o.x > 90 && o.x < 480 && o.y > 40 && o.y < 420, 'im Park'); assert.match(letzteMeldung(l), new RegExp(`Verlassener Gegenstand, ${m.ort}`)); const S = spiel(T.welt.kontext(), T.welt.lage, T.e.save); assert.ok(S.dinge.some(q => q.form === 'rucksack'), 'auf der Bühne'); gesehen.add('gegenstand'); }
    if (m.art === 'sturz' && m.urteil === 'verworfen') { const a = klein(l, m.zeit + 1); assert.ok(a.leute.some(q => q.rolle === 'kindzwei' && q.haltung === 'sitzt')); assert.match(letzteMeldung(l), /Schuhe/); gesehen.add('sturz'); }
  }
  assert.equal(gesehen.size, 2, `${[...gesehen]} nach ${n} Meldungen`); t.diagnostic(`${n} Meldungen gesehen`);
});
test('Stege: An jedem Haltepunkt jeder Schienenbahn und alle fünfzig Meter an Booten, Seil und Themenwagen liegt ein Steg neben der Strecke; jede Treppe endet auf dem Boden', t => {
  const l = Stege.default.karten.flatMap(k => Stege.stege(k)), N = (T => (T.view(), T.welt.figuren.N))(testWelt()), gelaende = [];
  for (const b of ALLE) { const n = l.filter(s => s.bahn === b.x).length; if (b.art === 'schiene') assert.deepEqual(l.filter(s => s.bahn === b.x).map(s => Math.round(s.meter)).sort((x, y) => x - y), haltepunkte(b).map(Math.round).sort((x, y) => x - y), b.x); else if (b.art !== 'turm') assert.ok(n >= 2 && b.mess.laenge / n < 62, `${b.x}: ${n} auf ${b.mess.laenge.toFixed(0)} m`); }
  assert.ok(ORTE['park-leuchtturm.treppe'].spots.tuer.length && ORTE['park-leuchtturm.wartebereich'].spots.tuer.length, 'der Turm hat seine Treppe im Schaft und eine Tür nach draußen');
  const erreicht = new Uint8Array(N.G.park.w * N.G.park.h), offen = [ORTE['park.verteilerplatz'].spots.treff[0].slice(0, 2).map(Math.floor)]; while (offen.length) { const [x, y] = offen.pop(), i = y * N.G.park.w + x; if (erreicht[i] || !N.G.park.frei(x, y)) continue; erreicht[i] = 1; offen.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  for (const s of l) {
    const wer = `${s.bahn} ${s.meter.toFixed(0)}`, G = N.G[s.karte], b = ALLE.find(q => q.x === s.bahn), w = wagenBei(b, sekBeiMeter(b, s.meter - (b.art === 'schiene' ? 3 : 1.2)) /* Mitte des Zugs */)[0], d = Math.min(...s.bretter.map(([x, y]) => Math.hypot(x - w.x, y - w.y)));
    if (w.x > 0.4) assert.ok(d > 1 && d < 1.8, `${wer}: ${d.toFixed(1)} Felder vom Gleis`); else assert.ok(Math.min(...s.bretter.map(q => q[0])) < 1, `${wer}: beginnt am Tunnel`); // hinter der Kartenkante
    assert.ok(s.bretter.length >= (b.art === 'schiene' && w.x > 0.4 ? 8 : 1), `${wer}: ${s.bretter.length} Bretter`); s.bretter.forEach((p, i) => { if (i && Math.hypot(p[0] - s.bretter[i - 1][0], p[1] - s.bretter[i - 1][1]) > 0.8) assert.ok(s.bretter.slice(0, i).some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.9), `${wer}: Lücke`); });
    // die Treppe von der ersten Stufe bis zum Fuß: überall Boden, auf dem man stehen kann, und unten kommt man weg
    const lang = Math.hypot(s.fuss[0] - s.treppe[0], s.fuss[1] - s.treppe[1]), stufen = []; for (let q = 0.5; q < lang; q += 0.1) stufen.push([s.treppe[0] + s.r[0] * q, s.treppe[1] + s.r[1] * q]); // ab der ersten Stufe
    if (G.frei(...s.fuss)) { for (const p of stufen) assert.ok(G.frei(...p), `${wer}: Treppe steht auf ${G.rows[Math.floor(p[1])][Math.floor(p[0])]}`); if (s.karte === 'park') assert.ok(erreicht[Math.floor(s.fuss[1]) * G.w + Math.floor(s.fuss[0])], `${wer}: Sackgasse`); }
    else { gelaende.push(wer); for (const p of [...stufen, s.fuss]) assert.equal(G.rows[Math.floor(p[1])][Math.floor(p[0])], 'T', `${wer}: weder Weg noch Gelände`); }
  }
  assert.deepEqual(gelaende.sort(), ['dive 646', 'dive 669', 'rafting 72', 'rundfahrt 288'], 'nur hier endet die Treppe auf dem Betriebsgelände statt auf einem Weg');
  let n = 0; for (const e of ['boden', 'kronen']) Stege.default[e]({ fillRect() { n++; } }, { karte: 'park', view: { x0: 0, y0: 0, x1: 560, y1: 560 }, hell: { sonne: [0.3, 0.3, 0.4] } }); assert.ok(n > 500); t.diagnostic(`${l.length} Stege, ${l.length - gelaende.length} Treppen enden auf einem Weg oder Hallenboden, ${gelaende.length} auf dem Gelände der Bahn`);
});
test('Zaun und Sichtschutz: Hinaus geht es nur durch Stahltor, zehn Notausgänge und zwei Serviceeingänge; vom Besucherbereich sieht keiner in den Betriebshof', t => {
  const T = testWelt(); T.view(); const G = T.welt.figuren.N.G.park, tore = Object.entries(ORTE).filter(([id, o]) => o.map === 'park' && (['notausgang', 'serviceeingang'].includes(o.kind) || id === 'park.tor')), start = ORTE['park.verteilerplatz'].spots.treff[0].map(Math.floor); assert.equal(tore.length, 13);
  const lauf = zu => { const e = new Uint8Array(G.w * G.h), S = [start]; while (S.length) { const [x, y] = S.pop(), i = y * G.w + x; if (x < 0 || y < 0 || x >= G.w || y >= G.h || e[i] || zu(x, y) || !G.frei(x, y)) continue; e[i] = 1; S.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } return e; }, in_ = l => (x, y) => l.some(([, o]) => x >= o.rect[0] && x <= o.rect[2] && y >= o.rect[1] && y <= o.rect[3]);
  const innen = lauf(in_(tore)), alles = lauf(() => false), draussen = ([x, y]) => alles[Math.floor(y) * G.w + Math.floor(x)] && !innen[Math.floor(y) * G.w + Math.floor(x)]; assert.ok(St.RING.every(draussen), 'die Ringstraße liegt vor dem Zaun'); assert.ok(innen.reduce((a, b) => a + b, 0) > 10000);
  // Sichtlinien: jedes siebte Feld des Hofs gegen jedes neunte der Besucherwege, bis 140 Meter
  const [x0, y0, x1, y1] = ORTE['park.betrieb'].rect, hof = [], gast = []; for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) { const i = y * G.w + x; if (innen[i]) { assert.ok(!(x >= x0 && x <= x1 && y >= y0 && y <= y1), 'kein Besucherweg im Hof'); if ((x * 7 + y) % 9 === 0) gast.push([x, y]); } else if (alles[i] && x >= x0 && x <= x1 && y >= y0 && y <= y1 && (x * 5 + y) % 7 === 0) hof.push([x, y]); }
  hof.push(...tore.filter(([, o]) => o.kind === 'serviceeingang').map(([, o]) => [(o.rect[0] + o.rect[2]) >> 1, (o.rect[1] + o.rect[3]) >> 1])); let n = 0; for (const [x, y] of hof) for (const [a, b] of gast) { const d = Math.hypot(a - x, b - y); if (d > 110) continue; n++; let zu = false; for (let q = 0.5; q < d && !zu; q += 0.5) zu = '#T'.includes(was(x + 0.5 + (a - x) * q / d, y + 0.5 + (b - y) * q / d)); assert.ok(zu, `${a}/${b} sieht ${x}/${y}`); }
  assert.ok(hof.length > 200 && n > 10000, `${hof.length} ${n}`); t.diagnostic(`${n} Sichtlinien, keine offen`);
});
test('Personenzählung: Die Zentrale kennt die Zahl im Park, der Leitstand zeigt sie je Welt, und beide zählen dieselben Gäste', () => {
  const T = testWelt(); T.view(); T.e.save.flags['sim-modus'] = 'simulation'; T.welt.stelle({ zeit: '12:40' }); T.vor(1); const k = T.welt.kontext(), G = park(k).lies('gaeste'), Z = park(k).lies('sicherheit').technik.zaehlung, welten = Object.entries(G.bereiche);
  assert.ok(welten.length >= 4 && welten.every(([, b]) => b.personen > 0), JSON.stringify(G.bereiche)); assert.ok(Math.abs(Z.gesamt - G.imPark) <= G.imPark * 0.02, `${Z.gesamt} in der Zentrale, ${G.imPark} im Park`); const summe = welten.reduce((n, [, b]) => n + b.personen, 0); assert.ok(Math.abs(summe - G.imPark) <= G.imPark * 0.02, `${summe} in den Welten, ${G.imPark} im Park`);
  const b = TAFEL.male(k, { neu: true, weg: [['gaeste']] }), text = b.html.replace(/<[^>]*>/g, ' '); for (const [, w] of welten.filter(([id]) => id !== 'eingang' && id !== 'betrieb')) assert.ok(text.includes(w.personen.toLocaleString('de-DE')), `${w.personen} fehlt: ${text}`);
});
