// Ibiza-Welt, Paket „gaeste“: Partien auf den Sportplätzen (js/ibiza/gaeste/sport.js, gemalt in js/ibiza/bild/sport.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import * as M from '../../js/ibiza/gaeste/sport.js';
import SCHICHT from '../../js/ibiza/bild/sport.js';
import { testWelt, fakeG, ohneZufall } from './hilfe.mjs';

ohneZufall();
const T0 = 20_000, woche = Array.from({ length: 7 }, (_, i) => T0 - T0 % 7 + i);
const wo = (ort, a = 0, b = 0) => M.punkt(M.PLATZ[ort], a, b);
// Welt mit Ansicht: Die Schicht bekommt denselben Kontext wie im Spiel, der Ausschnitt liegt um die Gruppe
const buehne = (ort, tag, zeit, x = {}) => {
  const T = testWelt(x), v = T.view('out', ...wo(ort, 0, 6), 3), g = fakeG();
  T.welt.stelle({ tag, zeit, wetter: x.wetter || 'schoen' });
  const bild = () => { const u = v.st.units[0], s = { x0: u.x - 8, y0: u.y - 13, x1: u.x + 8, y1: u.y + 13 }; for (const e of ['boden', 'figuren', 'oben', 'ganz-oben']) v.ebene.male(e, g, s, T.e.t); };
  const lauf = (sek, dt = 100) => { for (let t = 0; t < sek * 1000; t += dt) { T.e.t += dt; T.welt.takt(dt); if (t % 1000 < dt) bild(); } };
  bild(); lauf(3);
  return { T, v, g, lauf, fig: id => F.figur(T.welt.figuren, id), k: () => T.welt.kontext() };
};

test('Der Spielplan: vormittags, spätnachmittags und unter Flutlicht, nie in der Siesta; jede Paarung der Woche kommt vor, sonntags ist Finale', () => {
  const paare = { liga: new Set(), cup: new Set() };
  for (const tag of woche) {
    const P = M.partien(tag).filter(p => p.art !== 'volleyball');
    for (const p of P) { assert.ok(p.bis <= 900 || p.von >= 1020, `${p.id}: Siesta`); for (const id of p.figs) assert.ok(K.REG.figuren.has(id.split('#')[0]) && (!id.includes('#') || K.REG.figuren.get(id.split('#')[0]).n > +id.split('#')[1]), `${p.id}: ${id}`); }
    for (const [ort, a, b] of [['tennis-sand', 600, 670], ['tennis-nord', 1025, 1095], ['fussball', 1055, 1105], ['fussball', 1250, 1300], ['tennis-nord', 1230, 1290], ['multisport', 675, 732]]) assert.ok(P.some(p => p.ort === ort && p.von === a && p.bis === b), `${tag}: ${ort} ${a}`);
    for (const p of P) for (const q of P) assert.ok(p === q || p.ort !== q.ort || p.bis <= q.von || q.bis <= p.von, `${p.id} und ${q.id} zugleich`);
    if (tag % 7 < 6) for (const p of P) if (p.wettbewerb) paare[p.wettbewerb].add([...p.wer].sort().join());
    else if (p.finale) assert.ok(p.wer[0] !== p.wer[1]);
  }
  assert.equal(paare.liga.size, 6); assert.equal(paare.cup.size, 6);
  assert.equal(M.partien(woche[6]).filter(p => p.titel === 'Finale').length, 2);
  assert.deepEqual(M.partien(woche[6]).find(p => p.id.endsWith('-f')).wer, M.tabelle('cup', woche[6]).slice(0, 2).map(z => z.id), 'die ersten zwei der Tabelle');
});

test('Eine Partie folgt nur aus Tag und Uhr: zweimal gerechnet dasselbe, der Ball fliegt ohne Sprung, wer schlägt, steht am Ball, niemand rast', () => {
  for (const tag of woche) for (const P of M.partien(tag)) {
    const S = M.rechne(P), S2 = M.rechne(P), R = M.PLATZ[P.ort];
    assert.deepEqual(S.K, S2.K); assert.ok(S.R.length > 8 && S.dur <= P.dur, `${P.id}: ${S.R.length} Ballwechsel in ${S.dur} von ${P.dur}`);
    S.K.forEach((c, i) => { if (i) assert.ok(c.t > S.K[i - 1].t, `${P.id}: Kontakt ${i}`); if (c.w >= 0) { const s = M.spielerBei(S, c.w, c.t); assert.ok(Math.hypot(s.a - c.a, s.b - c.b) < 0.05, `${P.id}: Spieler ${c.w} trifft bei ${c.t}`); assert.ok(Math.abs(c.a) <= R.hu && Math.abs(c.b) <= R.hv + 0.01, `${P.id}: auf dem Platz (${c.a}, ${c.b})`); } });
    let v = null;
    for (let t = 0; t < P.dur; t += 100) for (let i = 0, b = M.ballBei(S, t); i < P.n * 2; i++) { const s = M.spielerBei(S, i, t); (v ||= [])[i] && assert.ok(Math.hypot(s.a - v[i].a, s.b - v[i].b) < 1.1, `${P.id}: Spieler ${i} rast bei ${t}`); v[i] = s; assert.ok(Number.isFinite(b.a + b.b + b.h) && b.h >= -0.01); }
  }
});

test('Auf dem Platz: Die Figuren aus dem Tagesplan spielen, der Ball rollt, der Rest steht am Rand; bei Regen und in der Siesta ist der Platz leer', () => {
  const { T, fig, lauf, v } = buehne('fussball', 'di', '17:45'), P = M.laeuft('fussball', T.welt.lage), p0 = P.figs.map(id => ({ ...fig(id).lokal?.p }));
  assert.ok(P && p0.every(p => p.pi === 0), p0.map(p => p.pi).join()); lauf(3);
  assert.ok(P.figs.filter((id, i) => Math.hypot(fig(id).lokal.p.x - p0[i].x, fig(id).lokal.p.y - p0[i].y) > 0.3).length >= 4, 'sie laufen');
  const rand = T.welt.figuren.figs.filter(f => f.lokal?.sport && !P.figs.includes(f.id));
  assert.ok(rand.length >= 5, `${rand.length} am Rand`); for (const f of rand) { const [a, b] = M.lokal(M.PLATZ.fussball, f.lokal.p.x, f.lokal.p.y + 0.375); assert.ok(Math.abs(b) > M.PLATZ.fussball.hv - 0.1 || f.c.e.ort !== 'fussball', `${f.id} steht im Feld (${a.toFixed(1)}, ${b.toFixed(1)})`); }
  // Ansprechen hält das Spiel an, danach geht es weiter
  T.welt.sprich(P.figs[1]); assert.ok(fig(P.figs[1])); T.welt.zu();
  T.welt.stelle({ wetter: 'regen' }); lauf(2); assert.equal(M.laeuft('fussball', T.welt.lage), null); assert.ok(!T.welt.figuren.figs.some(f => f.lokal?.sport), 'bei Regen führt die Schicht niemanden');
  T.welt.stelle({ wetter: 'schoen', zeit: '15:30' }); lauf(1); assert.equal(M.partieAn('fussball', T.welt.lage), null);
  // weit weg hält sie niemanden fest
  T.welt.stelle({ zeit: '17:45' }); lauf(1); for (const u of v.st.units) { u.x = 60; u.y = 100; } lauf(2); assert.ok(!T.welt.figuren.figs.some(f => f.lokal?.sport));
  // wer nach drinnen geht, lässt sie auch los: Sonst fehlen sie beim Abendessen
  for (const u of v.st.units) [u.x, u.y] = wo('fussball', 0, 6); lauf(2); assert.ok(T.welt.figuren.figs.some(f => f.lokal?.sport)); T.view('lobby-palace', 20, 20, 3); assert.ok(!T.welt.figuren.figs.some(f => f.lokal?.sport), 'drinnen gehören alle wieder ihrem Plan');
});

test('Wer mitten auf dem Feld steht, wird einmal weggerufen; ein Ball über den Zaun lässt sich zurückwerfen', () => {
  const { T, v, lauf } = buehne('fussball', 'di', '17:40'), [x, y] = wo('fussball', 1, 0); for (const u of v.st.units) { u.x = x; u.y = y; } lauf(30);
  assert.equal(Object.keys(T.welt.stand.einmal).filter(q => q.startsWith('gaeste-imweg:')).length, 1); assert.ok(T.e.gesagt.some(t => /mitten im Spiel/.test(t.text ?? t)));
  let ab = null; for (const tag of woche) for (const P of M.partien(tag)) if (!ab && P.art === 'fussball') { const r = M.simVon(P).R.find(q => q.wie === 'zaun'); if (r) ab = { P, r }; }
  const l = { tag: ab.P.tag, min: ab.P.von + (ab.r.t1 + 1000) / K.MIN_MS, ms: 0, wetter: { schoen: true } }; l.ms = M.zeitIn(ab.P, { ms: 0 }) * -1 + ab.r.t1 + 1000;
  const k = { ...T.welt.kontext(), l: { ...T.welt.lage, ...l }, rng: () => 0 }, q = K.REG.punkte.get('gaeste-ball-fussball');
  assert.ok(M.verloren('fussball', l) && q.wenn(k)); const n = K.rede(q, k); assert.ok(K.waehle(n, 0, k).gut); assert.ok(!q.wenn(k), 'er liegt nicht mehr da');
});

test('Herausfordern: Üben hilft, Trinken nicht; die gezeigte Partie endet wie der Würfel, der Gegner merkt es sich, vier Siege bringen den Pokal', () => {
  const { T, v, lauf, fig } = buehne('tennis-sand', 'di', '11:25', { rng: () => 0 }), s = T.welt.stand, p = () => M.siegchance('gaeste-herbert', T.welt.kontext()), p0 = p();
  s.zaehler['gaeste-sport-satz'] = 5; assert.ok(p() > p0 + 0.1); s.werte.pegel = 60; assert.ok(p() < p0 + 0.1); s.werte.pegel = 0; s.zaehler['gaeste-sport-satz'] = 0;
  const b = T.welt.sprich('gaeste-herbert'); assert.match(b.wahl[0].text, /Herausfordern/); T.welt.waehle(0); lauf(2);
  assert.ok(M.eigen?.id === 'gaeste-herbert'); const u = v.st.units[0], [a] = M.lokal(M.PLATZ['tennis-sand'], u.x, u.y); assert.ok(a < -2.5, `der Rüther steht an der Grundlinie (${a})`); assert.ok(M.lokal(M.PLATZ['tennis-sand'], fig('gaeste-herbert').lokal.p.x, fig('gaeste-herbert').lokal.p.y)[0] > 2);
  assert.ok(SCHICHT.blick('out') && !SCHICHT.blick('lobby-palace')); assert.equal(SCHICHT.blick('out', v.st.units[1].id), null, 'wer einen anderen steuert, behält seine Kamera'); lauf(50);
  assert.deepEqual(Object.keys(s.zustVon['gaeste-beschwingt'] || {}), ['christian'], 'nur wer gespielt hat, ist beschwingt');
  assert.equal(M.eigen, null); assert.deepEqual([s.merk['gaeste-herbert'].sieg, s.merk['gaeste-herbert'].letzt, s.zaehler['gaeste-sport-satz']], [1, 1, 1]);
  assert.ok(s.buch.some(b => /Herbert im Tennis geschlagen, 3:\d/.test(b.text)), JSON.stringify(s.buch.slice(-3))); assert.equal(T.welt.sprich('gaeste-herbert').wahl.find(o => /Herausfordern/.test(o.text)).aus, true, 'eine Partie am Tag'); T.welt.zu();
  const sats = T.e.sats; let kater = false; for (const id of ['silke', 'nigel', 'uschi']) { T.welt.sprich(`gaeste-${id}`); T.welt.waehle(0); lauf(50); T.welt.zu(); if (id === 'silke') { kater = K.REG.nacht.some(n => n.wenn?.heute?.['gaeste-sport-satz'] && K.gilt(n.wenn, T.welt.kontext())); T.welt.stelle({ zeit: '11:25' }); } }
  assert.ok(T.e.sats >= sats + 1000 && K.hat(s, 'gaeste-pokal'), 'alle vier in einer Woche');
  assert.ok(kater, 'zwei Partien an einem Tag: morgen gibt es Muskelkater');
  // Regen bricht ab und kostet nichts, weglaufen merkt sich der Gegner
  T.welt.stelle({ tag: 'mi', zeit: '11:25' }); T.welt.sprich('gaeste-silke'); T.welt.waehle(0); lauf(2); assert.ok(M.eigen); T.welt.stelle({ wetter: 'regen' }); lauf(2); assert.equal(M.eigen, null); assert.equal(s.merk['gaeste-silke'].letzt, 1);
  assert.ok(!K.gilt(fig('gaeste-uschi').def.nah[0].wenn, T.welt.kontext()), 'sie redet nicht von einem halben Satz, den es nie gab');
});

test('Einspringen: nur wenn einer humpelt, der Rüther läuft auf dessen Position mit; danach zählt es als Übung', () => {
  const { T, v, lauf, fig } = buehne('fussball', 'di', '17:50', { rng: () => 0.1 }), H = M.humpelt('fussball', T.welt.lage); assert.ok(H);
  T.welt.starteAkt('gaeste-einspringen-fussball'); lauf(3); const u = v.st.units[0], [a, b] = M.lokal(M.PLATZ.fussball, u.x, u.y); assert.ok(Math.abs(a) < 7.2 && Math.abs(b) < 4, `${a}, ${b}`);
  assert.ok(Math.abs(M.lokal(M.PLATZ.fussball, fig(H.P.figs[H.i]).lokal.p.x, fig(H.P.figs[H.i]).lokal.p.y)[1]) > 2.9, 'der andere sitzt am Rand'); lauf(45);
  assert.equal(M.eigen, null); assert.equal(T.welt.stand.zaehler['gaeste-sport-satz'], 1); assert.ok(K.hat(T.welt.stand, 'dosenbier') >= 1);
});

test('Barry: Einsatz weg, Quote bei Sieg, Einsatz zurück bei Regen und Unentschieden; die Chancen liegen nie über dem Einsatz', () => {
  const { T } = buehne('fussball', 'di', '17:36'), s = T.welt.stand, sats = T.e.sats, b = T.welt.sprich('gaeste-barry'); assert.match(b.text, /Playa-Cup/); T.welt.waehle(0); T.welt.zu();
  assert.equal(T.e.sats, sats - 100); const w = s.flags['gaeste-wette'].split('|'), P = M.partien(+w[0]).find(q => q.id === w[1]), S = M.simVon(P);
  T.welt.stelle({ zeit: '18:40' }); T.welt.takt(16); T.e.t += 5000; T.welt.takt(16); assert.equal(s.flags['gaeste-wette'], undefined);
  assert.equal(T.e.sats, sats - 100 + (S.sieger < 0 ? 100 : S.sieger === 0 ? Math.round(100 * +w[4]) : 0));
  T.welt.stelle({ zeit: '17:45' }); s.flags['gaeste-wette'] = [T.welt.lage.tag, M.partieAn('fussball', T.welt.lage).id, 0, 300, 2].join('|'); const vor = T.e.sats; M.abrechnen(T.welt.kontext()); assert.equal(T.e.sats, vor, 'läuft noch'); T.welt.stelle({ wetter: 'regen' }); M.abrechnen(T.welt.kontext()); assert.equal(T.e.sats, vor + 300, 'Spielabbruch');
  // über viele Tage: Wer blind setzt, gewinnt nichts
  for (const seite of [0, 1]) { let n = 0, aus = 0; for (let tag = T0; tag < T0 + 420; tag++) for (const q of M.partien(tag)) if (q.wettbewerb) { const x = M.simVon(q); if (x.sieger < 0) continue; n++; if (x.sieger === seite) aus += M.quote(q, seite); } console.log(`# Auszahlung je Sat, Seite ${seite}: ${(aus / n).toFixed(2)} (${n} Partien)`); assert.ok(aus / n < 1.12 && aus / n > 0.6, `Seite ${seite}: ${aus / n}`); }
});

test('Leistung: Die Schicht kostet am vollen Platz je Bild wenig', () => {
  const { T, v } = buehne('fussball', 'di', '17:45'), u = v.st.units[0], g = fakeG(), z = [];
  const c = { L: T.welt.lage, t: 0, echt: 0, view: { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }, TILE: 32, US: 0.7, karte: 'out', s: T.welt.stand, u, v, W: T.welt.figuren, ORTE: K.ORTE, kx: T.welt.kontext, effekt() {}, sag() {}, blase() {} };
  for (let i = 0; i < 900; i++) { c.t += 16; c.echt += 16; c.L = { ...c.L, ms: c.L.ms + 16, min: c.L.min + 16 / K.MIN_MS }; const t = performance.now(); SCHICHT.takt(c, 16); SCHICHT.boden(g, c); SCHICHT.figuren(g, c); SCHICHT.kronen(g, c); if (i > 200) z.push(performance.now() - t); }
  const mittel = z.reduce((a, b) => a + b, 0) / z.length; console.log(`# sport: ${mittel.toFixed(3)} ms je Bild`); assert.ok(mittel < 1, `${mittel} ms`);
});
