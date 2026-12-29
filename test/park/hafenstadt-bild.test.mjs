// Hafenstadt: Was die Schichten wirklich zeichnen. Der Test liest mit, welches Stück aus dem Bogen wohin gemalt wird; fehlt eins (Boot, Möwe, Kinderwagen, Lichtbild, Fontäne, Schiff, Blatt), ist er rot.
import './hafenstadt-dom.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeG } from './hilfe.mjs';
import BOGEN from '../../js/park/hafenstadt/bogen.gen.js';
import hafen, { boote, FAHREN } from '../../js/park/bild/hafenstadt.js';
import show, { AKTE, MOTIVE, motivVon, FASSADEN } from '../../js/park/bild/hafenstadt-show.js';
import winterbild from '../../js/park/bild/hafenstadt-winter.js';
import dinge from '../../js/park/bild/hafenstadt-dinge.js';
import { SEITEN } from '../../js/park/hafenstadt/schatz.js';
import { BUDEN, DACH, unterm } from '../../js/park/hafenstadt/winter.js';
import { H, SHOW, KURZ, WINTER, WMARKT, POLLER, WAGENPLATZ } from '../../js/park/hafenstadt/hilfe.js';

const T = 32, NAMEN = new Map(Object.entries(BOGEN).map(([n, [x, y]]) => [`${x},${y}`, n]));
// Zeichenfläche, die mitschreibt: Stücke aus dem Bogen (Name, Mitte in Feldern, Deckkraft), eigene Leinwände (Breite), große Flächen und ob sie beschnitten waren
function blatt() {
  const g = fakeG(), l = { stueck: [], leinwand: [], flaeche: [], text: [] }, st = [{ x: 0, y: 0, clip: false, a: 1, op: 'source-over' }], o = () => st.at(-1);
  Object.defineProperty(g, 'globalAlpha', { get: () => o().a, set: v => { o().a = v; } }); Object.defineProperty(g, 'globalCompositeOperation', { get: () => o().op, set: v => { o().op = v; } });
  g.save = () => { st.push({ ...o() }); }; g.restore = () => { if (st.length > 1) st.pop(); }; g.translate = (x, y) => { o().x += x; o().y += y; }; g.clip = () => { o().clip = true; };
  g.drawImage = (im, a, b, w, h, X, Y, W, Q) => { const n = im?.bogen && NAMEN.get(`${a},${b}`); if (n) l.stueck.push({ n, x: (o().x + X + W / 2) / T, y: (o().y + Y + Q / 2) / T, unten: (o().y + Y + Q) / T, a: o().a }); else l.leinwand.push({ b: im?.width, a: o().a }); };
  g.fillRect = (x, y, w, h) => { l.flaeche.push({ x: x / T, y: y / T, w: w / T, h: h / T, clip: o().clip, a: o().a, f: g.fillStyle }); }; g.fillText = t => l.text.push(t);
  return { g, l, n: re => l.stueck.filter(s => re.test(s.n)) };
}
const bild = { bogen: true }, v = (x = {}) => ({ st: { units: [] }, zoom: 1, loadImg() {}, img: () => bild, ...x }), VIEW = { x0: 140, y0: 90, x1: 236, y1: 230 };
const c = (min, ereignisse = [], x = {}) => ({ L: { min, tag: 3, ms: 9e8, ereignisse, wind: { x: 0.6, y: 0, kraft: 0.2 }, wetter: {}, ...x.L }, t: 5e6, echt: 5e6, view: VIEW, karte: 'park', TILE: T, hell: { dunkel: min > 1050 ? 0.9 : 0, lampen: 1, fenster: 1, sonne: [1, 1, 1] }, s: { flags: {}, alben: {}, einmal: {} }, v: v(), blase() {}, ...x, ...(x.L && { L: { min, tag: 3, ms: 9e8, ereignisse, wind: { x: 0.6, y: 0, kraft: 0.2 }, wetter: {}, ...x.L } }) });
const male = (S, was, q) => { const b = blatt(); S[was](b.g, q); return b; };

test('Boote: jedes fahrende Boot ist zu sehen, genau da, wo es fährt; bei Gewitter liegen alle fest, und keins wird gezählt', () => {
  for (const min of [500, 780, 1200]) {
    const q = c(min); for (let i = 0; i < 50; i++) hafen.takt(q, 100); const soll = boote(q.L, q.echt), ist = male(hafen, 'boden', q).n(/^(kahn|ruder|barkasse|fischer|lichtboot)$/);
    assert.ok(soll.length >= 3, `${min}`); assert.equal(FAHREN.n, soll.length); assert.deepEqual(ist.map(s => s.n).sort(), soll.map(b => b.art).sort()); for (const b of soll) assert.ok(ist.some(s => s.n === b.art && Math.hypot(s.x - b.x, s.y - b.y) < 0.1));
  }
  const g = c(780, [], { L: { wetter: { gewitter: true } } }); for (let i = 0; i < 50; i++) hafen.takt(g, 100); assert.equal(male(hafen, 'boden', g).n(/^(kahn|ruder|barkasse|fischer|lichtboot)$/).length, 0); assert.equal(FAHREN.n, 0);
  for (let i = 0; i < 50; i++) hafen.takt(c(780), 100);
});

test('Möwen: Sie sitzen, bis einer an den Poller tritt; dann fliegt genau diese auf', () => {
  const ruhig = { ...c(780), echt: 100 }; hafen.takt(ruhig, 16); const sitzt = male(hafen, 'figuren', ruhig).n(/^moewesitzt/); assert.ok(sitzt.length >= 6, `${sitzt.length} sitzen`);
  const [x, y] = [sitzt[0].x, sitzt[0].y], nah = q => q.filter(s => Math.hypot(s.x - x, s.y - y) < 1.5).length, p = POLLER.find(q => Math.hypot(q[0] - x, q[1] - y) < 1.5); assert.ok(p);
  const mit = { ...ruhig, echt: 200, v: v({ st: { units: [{ x: p[0] + 0.6, y: p[1] }] } }) }; hafen.takt(mit, 16); const danach = { ...mit, echt: 2200 }, b = male(hafen, 'figuren', danach);
  assert.equal(nah(b.n(/^moewesitzt/)), nah(sitzt) - 1, 'der Platz auf dem Poller ist leer'); assert.ok(b.n(/^moewe[012]$/).length >= 1, 'und sie fliegt');
});

test('Kinderwagen: Sie stehen in ihren Buchten, einer auch nachts, das Schild daneben', () => {
  for (const [min, wenig] of [[700, 2], [1380, 1]]) { const b = male(hafen, 'boden', c(min)), l = b.n(/^wagen\d$/); assert.ok(l.length >= wenig && l.length <= 6, `${l.length} Wagen um ${min}`); for (const s of l) assert.ok(s.x > WAGENPLATZ[0] && s.x < WAGENPLATZ[2] && s.y > WAGENPLATZ[1] - 0.5 && s.y < WAGENPLATZ[3], `${s.x},${s.y}`); assert.equal(b.n(/^schildwagen$/).length, 1); }
});

const STUECK = { wale: /^pwal$/, fische: /^pfisch/, sterne: /^pstern$/, kompass: /^pkompass$/, quallen: /^pqualle$/, anker: /^panker$/, flocken: /^pflocke$/ };
test('Lichtbilder: jedes Motiv kommt dran und ist gemalt, helle Fläche nur auf den Fassaden, nie quer übers Wasser', () => {
  const gesehen = new Set();
  for (const e of [[KURZ], [KURZ, WINTER]]) for (let i = 0; i < 12; i++) {
    const min = 1200 + 15 * i + 2, q = c(min, e); show.takt(q, 16); const b = male(show, 'kronen', q), was = motivVon(q.L, 1200 + 15 * i); gesehen.add(was);
    const l = b.n(STUECK[was]).filter(s => s.a > 0.05); assert.ok(l.length >= 2, `${was}: ${l.length} Stücke um ${min}`);
    const gross = b.l.flaeche.filter(f => f.w > 12 && f.h > 6); assert.ok(gross.length >= 1, 'die Häuser leuchten'); for (const f of gross) assert.ok(f.clip, `${was}: Fläche ${f.w} x ${f.h} ohne Umriss, Kante bei y = ${f.y + f.h}`);
  }
  assert.deepEqual([...gesehen].sort(), [...MOTIVE, 'flocken'].sort());
  const aus = c(1200 + 10, []); show.takt(aus, 16); assert.equal(male(show, 'kronen', aus).l.stueck.length, 0);
});

test('Abendshow im Bild: Wasser in vier Akten, das Schiff fährt von West nach Ost über die Dächer, am Ende steht der Name da', () => {
  const zeig = m => { const q = c(1170 + m, [SHOW]); q.echt = q.t = 5e6 + m * 5000; for (let i = 0; i < 12; i++) show.takt(q, 100); return male(show, 'kronen', q); }, wasser = b => b.l.leinwand.filter(q => q.b === 28 && q.a > 0.5).length;
  assert.equal(wasser(zeig(0.7)), 0, 'in der Stille kommt kein Wasser');
  for (const m of [4, 5.5, 6.5, 7.5, 14]) assert.ok(wasser(zeig(m)) >= 8, `${wasser(zeig(m))} Säulen bei Minute ${m}`);
  const x = [11, 11.7, 12.5].map(m => { const s = zeig(m).n(/^geisterschiff$/); assert.equal(s.length, 1, `Schiff bei Minute ${m}`); assert.ok(s[0].a > 0.5 && s[0].y < 176); return s[0].x; }); assert.ok(x[0] + 10 < x[1] && x[1] + 10 < x[2], x.join());
  assert.ok(zeig(9).n(/^pwal$/).length >= 2 && zeig(9.9).n(/^parm$/).length >= 5); const f = zeig(14); assert.equal(f.l.text.length, 1); assert.ok(f.n(/^pherz$/).length >= 5); assert.equal(AKTE.length, 6); assert.ok(FASSADEN.length >= 6);
  for (const [id, m] of [['fassaden', 9], ['sturm', 3]]) for (const q of zeig(m).l.flaeche.filter(q => q.w > 12 && q.h > 6)) assert.ok(q.clip, id);
});

test('Logbuchseite: Das gesuchte Blatt liegt sichtbar am Fundort, auch drinnen, und nur dieses', () => {
  for (const [i, S] of SEITEN.entries()) for (const karte of new Set(SEITEN.map(q => q.karte))) for (const stufe of [0, i + 1, 7]) {
    const q = { ...c(700), karte, view: { x0: S.at[0] - 8, y0: S.at[1] - 12, x1: S.at[0] + 8, y1: S.at[1] + 12 } }; q.s.flags[H('logbuch')] = stufe; assert.ok(dinge.karten.includes(karte));
    const l = male(dinge, 'boden', q).n(/^seite$/); if (karte !== S.karte || stufe !== i + 1) { assert.equal(l.length, 0); continue; } assert.equal(l.length, 1, S.name); assert.ok(Math.hypot(l[0].x - S.at[0] - 0.5, l[0].y - S.at[1] - 0.3) < 0.9, `${S.name}: gemalt bei ${l[0].x},${l[0].y}`);
  }
});

test('Weihnachtsmarkt im Bild: Buden, Baum, Strahler, Glasdach über den Leuten; wer darunter steht, sieht durch, und es schneit nicht hinein', () => {
  const q = c(960, [WINTER, WMARKT]), eng = { x0: 160, y0: 104, x1: 186, y1: 122 }; for (let i = 0; i < 30; i++) winterbild.takt(q, 100); const b = male(winterbild, 'boden', q); for (const n of [...BUDEN.map(x => `bude${x.id}`), 'baum']) assert.equal(b.l.stueck.filter(s => s.n === n).length, 1, n); assert.equal(b.n(/^heizpilz$/).length, 3); assert.equal(b.n(/^glasdach$/).length, 0, 'das Dach liegt nicht unter den Leuten');
  const dach = units => { const r = male(winterbild, 'figuren', { ...q, view: eng, v: v({ st: { units } }) }), d = r.n(/^glasdach$/); assert.equal(d.length, 1); assert.ok(Math.abs(d[0].unten - DACH[3]) < 0.1 && d[0].x > DACH[0] && d[0].x < DACH[2]); return [d[0].a, r]; };
  const [zu, r] = dach([]), [offen] = dach([{ x: 171.5, y: 116 }]); assert.ok(offen < zu * 0.8); const flocken = r.l.flaeche.filter(f => f.w < 0.2); assert.ok(flocken.length > 40); assert.equal(flocken.filter(f => unterm(f.x + 0.02, f.y + 0.02) && unterm(f.x - 0.02, f.y - 0.02)).length, 0);
  for (let i = 0; i < 30; i++) winterbild.takt(c(960), 100); assert.equal(male(winterbild, 'boden', c(960)).l.stueck.length, 0);
});
