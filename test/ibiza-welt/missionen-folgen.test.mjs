// Ibiza-Welt: was nach den Missionen in der Welt ankommt. Jede beteiligte Figur spricht die Gruppe einmal bald und einmal frühestens am nächsten
// Urlaubstag an; vorher gibt es Hinweise, solange der Startpunkt nicht entdeckt ist; die Zettelwand nennt nur Unentdecktes.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { FOLGEN, HINWEISE, ZETTEL, zettelHeute } from '../../js/ibiza/missionen/folgen.js';
import { testWelt, ohneZufall } from './hilfe.mjs';

ohneZufall('weltlauf');
const { REG } = K, figs = wer => (wer[0] === '#' ? [...REG.figuren.values()].filter(f => f.tags?.includes(wer.slice(1))) : [REG.figuren.get(wer)]);
// Die Gruppe trifft die Figur, wo sie laut Plan gerade ist (nur wenn sie heute irgendwo steht); alle Sprechblasen dieser Figur
function treffen(T, wer, erwartet, tag) {
  const ids = new Set(figs(wer).map(f => f.id));
  for (let m = 335; m < 1460; m += 25) {
    T.welt.stelle({ zeit: K.hhmm(m % 1440), tag });
    for (const f of T.welt.figuren.figs.filter(x => ids.has(x.def.id)).slice(0, 4)) {
      const p = F.stand(T.welt.figuren, f, T.welt.lage, { n: 1 }); if (!p) continue;
      T.view(p.karte, p.x + 0.8, p.y + 0.8); T.welt.zu();
      for (let i = 0; i < 3; i++) { T.e.t += 500; T.welt.takt(500); T.welt.zu(); if (T.welt.blasen.some(b => b.text === erwartet)) return true; }
    }
  }
  return false;
}

test('Zu jeder Mission sprechen einen mindestens zwei Beteiligte an, alle Pakete mit Figuren kommen vor, jeder Satz passt in die Blase', () => {
  const missionen = [...REG.starts.keys()].filter(id => !/hose-|abreise-[123]/.test(id));
  for (const id of missionen) assert.ok(FOLGEN.filter(([n]) => `missionen-${n}` === id).length >= 2, id);
  for (const [n, wer, a, b] of FOLGEN) { assert.ok(REG.starts.has(`missionen-${n}`), n); assert.ok(figs(wer)[0], wer); for (const t of [a, b]) assert.ok(t.length <= 60, `${t.length}: ${t}`); }
  for (const [n, wer, t] of HINWEISE) { assert.ok(REG.starts.has(`missionen-${n}`) && figs(wer)[0], n); assert.ok(t.length <= 60, `${t.length}: ${t}`); }
  assert.deepEqual([...new Set(FOLGEN.flatMap(([, wer]) => figs(wer).map(f => f.paket)))].sort(), ['entdecken', 'familie', 'gaeste', 'gastro', 'strand', 'weltlauf', 'zimmer']);
  for (const [n] of ZETTEL) assert.ok(REG.starts.has(`missionen-${n}`), n);
});

for (const [n, wer, kurz, spaeter] of FOLGEN) test(`${n}: ${wer} sagt es einmal bald und einmal später`, () => {
  const wetter = wer === 'weltlauf-paco' ? 'regen' : 'schoen', T = testWelt({ wetter }); T.view('out', 60, 60); T.welt.stelle({ zeit: '06:00', tag: 'di' });
  const w = T.welt; assert.equal(treffen(T, wer, kurz, 'di'), false, 'vor der Mission schweigt sie');
  w.missionEnde(`missionen-${n}`, { result: 'success' });
  assert.ok(treffen(T, wer, kurz, 'mi'), `„${kurz}“ fällt nie`);
  T.e.t += 117.5 * 60_000; w.takt(16); // ein Urlaubstag später
  assert.ok(treffen(T, wer, spaeter, 'fr'), `„${spaeter}“ fällt nie`);
});

test('Hinweise: nur solange der Startpunkt weder entdeckt noch geschafft ist', () => {
  for (const [n, wer] of HINWEISE) {
    const N = REG.figuren.get(figs(wer)[0].id), e = K.mitAnhang(N).nah.find(x => HINWEISE.some(h => h[0] === n && h[2] === x.sagt)), T = testWelt(); T.view('out', 60, 60);
    const an = () => { let i = 0; for (let t = 0; t < 12; t++) { const k = T.welt.kontext({ f: N }); if (K.gilt(e.wenn, { ...k, l: { ...k.l, tag: k.l.tag + t } })) i++; } return i; };
    assert.ok(an() >= 2 && an() < 12, `${n}: an manchen Tagen`); T.welt.stand.flags[`missionen-da-missionen-${n}`] = true; assert.equal(an(), 0);
    delete T.welt.stand.flags[`missionen-da-missionen-${n}`]; T.welt.stand.missionen[`missionen-${n}`] = { n: 1, done: true }; assert.equal(an(), 0);
  }
});

test('Zettelwand: zwei Zettel am Tag, über die Tage alle, Entdecktes hängt nicht mehr; am Ende ist sie leer', () => {
  const T = testWelt(); T.view('lobby-palace', 31.5, 27); const alle = new Set();
  for (let i = 0; i < 10; i++) { const l = zettelHeute(T.welt.kontext()); assert.equal(l.length, 2); l.forEach(z => alle.add(z[0])); T.vor(1410); }
  assert.equal(alle.size, ZETTEL.length);
  const b = T.welt.punkt('missionen-zettelwand'); assert.match(b.text, /„/); assert.equal(b.wahl.length, 2); T.welt.waehle(0); assert.match(T.welt.blatt.text, /„/); T.welt.zu();
  for (const [n] of ZETTEL) T.welt.stand.flags[`missionen-da-missionen-${n}`] = true; assert.match(T.welt.punkt('missionen-zettelwand').text, /abgerissen/);
});

test('Nach dem Liegen-Krieg klauen die Engländer die Liege seltener', () => {
  const oft = flag => { let n = 0; for (let i = 0; i < 40; i++) { const T = testWelt({ rng: () => ((i * 7919 + n) % 100) / 1000 }); T.view('out', 58, 104); T.welt.stelle({ zeit: '10:30', tag: 'di', ...(flag && { flag: { 'missionen-pool-koenig': true } }) }); const k = T.welt.kontext(); k.s.plaetze['pool-palace:liege:3'] = k.l.ms + 9e6; T.view('spa', 6, 20); for (let m = 0; m < 60; m++) T.vor(1); if (T.welt.stand.heute.n['liegen-geschnappt']) n++; } return n; };
  const ohne = oft(false), mit = oft(true); assert.ok(mit < ohne, `${mit} statt ${ohne}`);
});

test('„Heute“, „Man hört“: jede offene Mission wird genannt, sobald sie geht, mit Ort und Weg dorthin; Geschafftes nicht mehr', () => {
  const gesehen = new Set();
  for (const wetter of ['schoen', 'regen']) for (const zeit of ['06:00', '10:30', '17:00', '19:00']) {
    const T = testWelt({ wetter }); T.view('out', 75, 114); T.welt.stelle({ zeit, tag: 'di' }); T.welt.heute(); const l = T.welt.blatt.gehoert.filter(g => g.id.startsWith('missionen-')); // andere Pakete sagen dort auch etwas
    assert.ok(l.length >= 1 && l.length <= 4); for (const g of l) { if (g.jetzt) gesehen.add(g.text); assert.ok(g.wo && g.wo !== g.ort && g.wann, g.text); }
    for (const g of l) { T.welt.zu(); assert.ok(T.welt.reiseNach(g.ort), `kein Weg: ${g.ort}`); T.welt.zu(); }
  }
  assert.ok(gesehen.size >= 9, [...gesehen].join('\n'));
  const T = testWelt(); T.view('out', 75, 114); T.welt.missionEnde('missionen-hose-karte', { result: 'success' }); T.welt.zu(); T.welt.stelle({ zeit: '18:30', tag: 'di' }); T.welt.heute();
  const t = T.welt.blatt.gehoert.map(g => g.text); assert.ok(t.includes('Lange Hose Pflicht: Die Wäsche') && !t.some(x => /Il Palazzo komm/.test(x)), t.join('\n'));
  assert.ok(!t.some(x => /Abreise/.test(x)), 'die Abreise kommt erst, wenn sie dran ist');
});
