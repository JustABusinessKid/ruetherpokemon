// Paket eigentuemer: Herr Klemm stellt sich vor, läuft in der Simulation hinterher, hält Entscheidungen hin, trifft sie nach der Frist und bringt den Tagesbericht.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import * as F from '../../js/ibiza/figuren.js';
import { park, setSimulation, MODUS } from '../../js/park/simwelt.js';
import { KLEMM, anlass, folge, offene } from '../../js/park/eigentuemer/klemm.js';

const welt = (zeit = '12:40') => { const T = testWelt({ wetter: 'schoen' }); T.v = T.view(undefined, undefined, undefined, 3); T.welt.stelle({ zeit }); T.vor(1); T.k = () => T.welt.kontext(); T.f = T.e.save.flags; return T; };
const fig = T => F.figur(T.welt.figuren, KLEMM), quelle = T => ({ id: KLEMM, name: 'Herr Klemm', rede: fig(T).def.rede });
const sprich = T => { const k = T.k(); return { k, n: K.rede(quelle(T), k) }; }, wahl = (n, re) => { const i = n.e.wahl.findIndex(o => re.test(typeof o.text === 'function' ? o.text(n.k ?? {}) : o.text)); assert.ok(i >= 0, String(re)); return i; };
const VORLAGE = { art: 'vorlage', modul: 'netze', kennung: 'probe', sorte: 'wartung', ort: 'energie', text: 'Den Kessel warten?', befehl: { art: 'wartung', anlage: 'kessel' } };
// Die Bildschicht ohne Bild: 60 Bilder je Sekunde braucht sie nicht, ein Takt je 0,4 s reicht. Die Weltuhr geht mit (1 echte Sekunde = 12 Urlaubssekunden)
function lauf(T, c, sek, u = c.u) { for (let i = 0; i < sek * 2.5; i++) { c.echt += 400; c.L = { ...c.L, ms: c.L.ms + 400, min: c.L.min + 400 / 5000 }; c.u = u; folge.takt(c); } const p = F.stand(c.W, fig(T), c.L); return p && { ...p, d: p.karte === c.karte ? Math.hypot(p.x - u.x, p.y - u.y) : Infinity }; }
let echt = 1e6; // die Schicht merkt sich, wann sie zuletzt dran war: Die echte Zeit läuft über alle Tests weiter
const bild = (T, x = 280.5, y = 392.5, karte = 'park') => ({ L: T.welt.lage, s: T.welt.stand, W: T.welt.figuren, karte, u: { x, y }, v: T.v, TILE: 32, t: 0, echt: (echt += 1e6), view: { x0: x - 6, y0: y - 12, x1: x + 6, y1: y + 12 }, kx: () => ({ ...T.k(), karte }), gesagt: [], blase(p, t) { this.gesagt.push(t); } });

test('Klemm stellt sich vor, gibt die Tafel, und die Antwort entscheidet, wer den Park führt', () => {
  const T = welt(); assert.equal(anlass(T.k()), 'gruss');
  const { k, n } = sprich(T); assert.match(n.sagt, /Klemm, Betriebsleiter/); assert.equal(T.e.save.tasche['leitstand-tafel'], 1);
  K.waehle(n, wahl(n, /führen den Park selbst/), k); assert.equal(T.f[MODUS], 'simulation'); assert.equal(anlass(T.k()), 'folgt', 'in der Simulation läuft er mit');
  T.f[MODUS] = 'casual'; assert.equal(anlass(T.k()), null, 'in Casual hat er seinen eigenen Tag'); assert.match(sprich(T).n.sagt, /Läuft alles/);
});

test('Klemm hält die dringendste Entscheidung hin; die Antwort geht an den Rechenkern, und danach ist sie weg', () => {
  const T = welt(); T.f['eigentuemer-da'] = 'ja'; T.f[MODUS] = 'simulation'; T.vor(1);
  assert.ok(park(T.k()).befehl('leitung', VORLAGE).ok); T.vor(1); assert.equal(anlass(T.k()), 'offen'); const vor = offene(T.k()).length;
  const { k, n } = sprich(T); assert.match(n.sagt, /Den Kessel warten\? Noch \d+ Minuten, danach nehme ich/);
  const r = K.waehle(n, 0, k); assert.ok(r.ok); assert.ok(r.sagt.length > 5); assert.equal(offene(T.k()).length, vor - 1); T.vor(1); T.vor(1);
  assert.ok(park(T.k()).lies('netze').anlagen.kessel.auftrag, 'die Technik hat den Auftrag');
});

test('Aus mehreren Antworten nimmt er die erste und sagt ihren Namen; ein Anlass ohne Satzzeichen bekommt eins; er weiß, wo es brennt', () => {
  const T = welt(); T.f['eigentuemer-da'] = 'ja'; T.f[MODUS] = 'simulation'; T.vor(1); park(T.k()).befehl('leitung', { ...VORLAGE, kennung: 'wahl', sorte: 'bahn', modul: 'bahnen', ort: 'bahn-dive', text: 'Der Probelauf: 1 von 2 fehlen', optionen: [{ name: 'Erst prüfen', befehl: null }, { name: 'Sofort fahren', befehl: null }] }); T.vor(1);
  const { k, n } = sprich(T); assert.match(n.sagt, /Der Probelauf: 1 von 2 fehlen\. Noch \d+ Minuten, danach nehme ich „Erst prüfen“/); const c = bild(T); lauf(T, c, 14); assert.ok(c.gesagt.some(t => /^Noch (\d+ Minuten|eine Minute): Der Probelauf: 1 von 2 fehlen\.$/.test(t)), c.gesagt.join(' | '));
  k.meld.length = 0; K.waehle(n, wahl({ ...n, k }, /Hinlaufen/), k); assert.ok(k.meld.some(m => m.was === 'reise' && /^park\./.test(m.v)), JSON.stringify(k.meld));
  T.e.gesagt.length = 0; for (let i = 0; i < 25; i++) T.vor(1); assert.ok(T.e.gesagt.some(t => /„Der Probelauf: 1 von 2 fehlen\. Die Frist war um, ich habe entschieden: Erst prüfen\.“/.test(t)), T.e.gesagt.slice(0, 5).join(' | '));
});

test('Wer die Frist verstreichen lässt, hört, was der Stellvertreter entschieden hat; in Casual liegt nie etwas an', () => {
  const T = welt(); T.f['eigentuemer-da'] = 'ja'; T.f[MODUS] = 'simulation'; T.vor(1); park(T.k()).befehl('leitung', VORLAGE); const vor = park(T.k()).lies('leitung').stellvertreter.heute;
  T.e.gesagt.length = 0; for (let i = 0; i < 32; i++) T.vor(1);
  assert.ok(T.e.gesagt.some(t => /Herr Klemm: „Den Kessel warten\? Die Frist war um, ich habe entschieden: Beauftragen\.“/.test(t)), T.e.gesagt.slice(0, 5).join(' | ')); assert.ok(park(T.k()).lies('leitung').stellvertreter.heute > vor);
  T.f[MODUS] = 'casual'; T.vor(1); park(T.k()).befehl('leitung', { ...VORLAGE, kennung: 'probe2' }); T.vor(1); assert.equal(offene(T.k()).length, 0); assert.notEqual(anlass(T.k()), 'offen');
});

test('Er läuft hinterher: kommt vom Bildrand, bleibt zwei Schritte dahinter, kommt durch die Tür nach, wartet vor Toiletten, geht auf Wunsch', () => {
  const T = welt(); T.f['eigentuemer-da'] = 'ja'; T.f[MODUS] = 'simulation'; const c = bild(T); lauf(T, c, 1);
  let p = lauf(T, c, 14); assert.ok(p.d < 3, `bei der Gruppe: ${p.d}`); assert.equal(folge.stand().meiner, true);
  p = lauf(T, c, 12, { x: 280.5, y: 376.5 }); assert.ok(p.d < 3.4, `16 Felder weiter: ${p.d}`);
  folge.geht(c); c.karte = 'park-kesselhaus'; p = lauf(T, c, 9, { x: 8.5, y: 7.5 }); assert.equal(p.karte, 'park-kesselhaus'); assert.ok(p.d < 3.4, `drinnen: ${p.d}`);
  folge.geht(c); c.karte = 'park-wc'; p = lauf(T, c, 6, { x: 5.5, y: 5.5 }); assert.notEqual(p?.karte, 'park-wc'); assert.equal(folge.stand().meiner, false);
  // Suite: Am eigenen Leitstand ist er dabei, ins Bad und in den Schlafraum kommt er nicht mit; auf den Fluren ja, in die Zimmer nicht
  folge.geht(c); c.karte = 'park-hafenhotel-og5'; p = lauf(T, c, 9, { x: 10.5, y: 146.5 }); assert.equal(p.karte, c.karte); assert.ok(p.d < 3.6, `im Büro der Suite: ${p.d}`); c.gesagt.length = 0;
  for (const u of [{ x: 13.5, y: 132.5 }, { x: 5.5, y: 132.5 }]) { p = lauf(T, c, 60, u); assert.ok(p.x < 15.9 && p.y > 134.9, `bleibt draußen: ${p.x}, ${p.y}`); } assert.deepEqual(c.gesagt, [], 'und schweigt');
  folge.geht(c); c.karte = 'park-hafenhotel-og2'; p = lauf(T, c, 9, { x: 46.5, y: 30.5 }); assert.equal(p.karte, c.karte, 'Flure und Hallen der Etagen');
  c.karte = 'park'; lauf(T, c, 12, { x: 280.5, y: 392.5 }); assert.equal(folge.stand().meiner, true); T.f['eigentuemer-folgt'] = 'nein'; lauf(T, c, 1); assert.equal(folge.stand().meiner, false); assert.equal(fig(T).lokal, null, 'er geht seinen eigenen Tag');
});

test('Abends der Bericht: Er bringt ihn einmal, Lob und Tadel haben Folgen, dann ist er abgeheftet', () => {
  const T = welt('22:50'); T.f['eigentuemer-da'] = 'ja'; T.f[MODUS] = 'simulation'; for (let i = 0; i < 14; i++) T.vor(1);
  for (const e of offene(T.k())) park(T.k()).befehl('leitung', { art: 'entscheide', id: e.id, wahl: 0 }); assert.equal(anlass(T.k()), 'bericht'); const c = bild(T); lauf(T, c, 90); assert.equal(c.gesagt.filter(t => /Tagesbericht|Unterschrift/.test(t)).length, 1, 'einmal rufen reicht');
  const ruf = T.e.save.ruf.personal || 0, { k, n } = sprich(T); assert.match(n.sagt, /Der Tagesbericht, Tag \d+\. Gäste [\d.]+, Umsatz [\d.,]+ €, Zufriedenheit \d+/); K.waehle(n, 0, k);
  assert.equal(T.e.save.ruf.personal, ruf + 2); assert.notEqual(anlass(T.k()), 'bericht');
});

test('Der Bericht läuft niemandem nach: in Casual nie, in der Simulation nur bis zur Öffnung am nächsten Morgen', () => {
  const T = welt('23:05'); T.f['eigentuemer-da'] = 'ja'; T.f[MODUS] = 'casual'; T.vor(1); assert.equal(anlass(T.k()), null); assert.match(sprich(T).n.sagt, /Der Tagesbericht, Tag \d+/, 'wer ihn anspricht, bekommt ihn');
  const still = () => { for (const e of offene(T.k())) park(T.k()).befehl('leitung', { art: 'entscheide', id: e.id, wahl: 0 }); return anlass(T.k()); };
  T.f[MODUS] = 'simulation'; assert.equal(still(), 'bericht'); T.vor(120); assert.ok(T.welt.lage.min < 180 || T.welt.lage.min > 1440, `${T.welt.lage.zeit}`); assert.equal(still(), 'bericht', 'nachts noch');
  T.vor(600); assert.ok(park(T.k()).lies('leitung').offen, T.welt.lage.zeit); assert.notEqual(still(), 'bericht'); assert.doesNotMatch(sprich(T).n.sagt, /Tagesbericht/); T.f[MODUS] = 'casual'; assert.equal(anlass(T.k()), null); assert.match(sprich(T).n.sagt, /Läuft alles/);
});

test('In Casual hat er einen Arbeitstag: Direktion, 8:30 Uhr der Gang durch alle Bereiche, Kantine, Tor, Bericht, Feierabend', () => {
  const T = welt('06:00'); T.f['eigentuemer-da'] = 'ja'; T.f[MODUS] = 'casual'; const wo = zeit => { T.welt.stelle({ zeit }); T.vor(1); return F.stand(T.welt.figuren, fig(T), T.welt.lage); };
  assert.deepEqual(['07:00', '09:00', '13:20', '15:00', '18:00', '20:00', '21:30', '00:30'].map(z => wo(z)?.karte ?? null), ['park-zentrale-og1', 'park', 'park-kantine', 'park', 'park-zentrale-og1', 'park', 'park-zentrale-og1', null]);
  const orte = new Set(['08:35', '08:55', '09:15', '09:35', '09:55', '10:15'].map(z => { const p = wo(z); return `${Math.round(p.x / 25)},${Math.round(p.y / 25)}`; })); assert.ok(orte.size >= 4, [...orte].join(' '));
});

test('Ohne Simulation steht niemand im Weg: kein Anlass, die Schicht wirft nicht, das Gespräch geht', () => {
  setSimulation(null); try { const T = welt(); assert.equal(anlass(T.k()), null); lauf(T, bild(T), 4); assert.equal(folge.stand().meiner, false); T.f['eigentuemer-da'] = 'ja'; assert.match(sprich(T).n.sagt, /Läuft alles/); } finally { setSimulation(); }
});
