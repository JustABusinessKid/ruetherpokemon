// Pakete „einzug“ und „lounge“: Wer von der Familie nicht in der Gruppe ist, steht bei jedem Schritt da, wo der Text ihn etwas tun lässt; keiner steht im anderen
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { REG } from '../../js/park/index.js';
import { figur, stand } from '../../js/ibiza/figuren.js';
import { AN, ST, FIN, WELT, WELTEN, PERSONEN, SZENEN, aktuell } from '../../js/park/einzug/schritt.js';
import { figuren as familie, SZENEN_FAMILIE } from '../../js/park/einzug/familie.js';

const EIGENE = ['einzug', 'lounge'].flatMap(p => REG.pakete.get(p).figuren);
const LAGEN = [...Array.from({ length: 8 }, (_, i) => [`Ankunft ${i + 1}`, { [AN]: i + 1 }]), ['Suite', { [ST]: 1 }], ['Leitstand', { [ST]: 2 }], ...Object.keys(WELTEN).map(w => [`Bahn ${w}`, { [ST]: 3, [WELT]: w }]), ['Büro', { [ST]: 4 }], ['Finale', { [FIN]: true }]];
const RUETHERS = PERSONEN.filter(p => p !== 'moshe');
// Die Szene dieses Schritts: alle Figuren der beiden Pakete auf der Karte der Gruppe
function szene(flags, team = ['christian']) {
  const T = testWelt({ team }), dann = { 'eigentuemer-umbenannt': flags[AN] ? undefined : true, ...flags }; T.view('park', 280, 420);
  for (const [f, w] of Object.entries(dann)) if (w !== undefined) T.welt.stand.flags[f] = w; T.welt.stand.einmal['ankunft-da'] = 0; T.welt.stelle({ zeit: '11:00' });
  const q = aktuell(T.welt.kontext()); T.view(...q.at); for (let i = 0; i < 4; i++) { T.vor(1); T.welt.zu(); }
  const W = T.welt.figuren, da = EIGENE.flatMap(d => Array.from({ length: d.n || 1 }, (_, i) => figur(W, d.n > 1 ? `${d.id}#${i}` : d.id)).filter(Boolean)).map(f => [f.id, f.def, stand(W, f, T.welt.lage, { n: 0 })]).filter(([, , s]) => s && s.karte === q.at[0]);
  return { T, q, da, leute: p => da.filter(([, d]) => d.gesicht === p) };
}

test('Familie: bei jedem Schritt sind alle fünf Rüthers dabei, in der Gruppe oder als Figur; am Tor und an den Bahnen auch Moshe', () => {
  for (const [name, flags] of LAGEN) for (const team of [['christian'], ['hildegard', 'micha', 'ramona']]) {
    const { q, leute } = szene(flags, team), soll = name === 'Büro' ? ['hildegard', 'christian', 'micha'] : q.at[0] === 'park' || /^Bahn/.test(name) ? PERSONEN : RUETHERS;
    for (const p of soll) { const l = leute(p); assert.equal(l.length, team.includes(p) ? 0 : 1, `${name}, Gruppe ${team}: ${p}`); if (l.length && name !== 'Ankunft 3' /* verteilt auf vier Nischen */ && !(name === 'Leitstand' && /viktor|ramona/.test(p)) /* bleiben in der Suite nebenan */) assert.ok(Math.abs(l[0][2].x - q.at[1] - 0.5) <= 6.6 && Math.abs(l[0][2].y - q.at[2] - 0.5) <= 9, `${name}: ${p} ist bei 412 Bildpunkten im Bild`); }
  }
  assert.deepEqual(SZENEN_FAMILIE.filter(s => !SZENEN.includes(s)), []); assert.equal(SZENEN_FAMILIE.length, SZENEN.length, 'jede Szene hat ihre Familie');
});
test('Familie: niemand steht im anderen oder in der Gruppe, auch nicht mit der Reisegruppe und der alten Direktion', () => {
  for (const [name, flags] of LAGEN) {
    const { T, q, da } = szene(flags); if (q.at[0] === 'park') { Object.assign(T.welt.stand.flags, { 'lounge-gruppe': 'chor', 'lounge-gruppe-tag': T.welt.lage.tag - 1 }); T.vor(1); T.vor(1); }
    const l = [...da.map(([id, , s]) => [id, s.x, s.y]), ['die Gruppe', q.at[1] + 0.5, q.at[2] + 0.5]];
    for (const [i, a] of l.entries()) for (const b of l.slice(i + 1)) assert.ok(Math.hypot(a[1] - b[1], (a[2] - b[2]) * 1.2) >= 0.75, `${name}: ${a[0]} (${a[1]}, ${a[2]}) und ${b[0]} (${b[1]}, ${b[2]})`);
  }
  const W = szene({ [FIN]: true }); Object.assign(W.T.welt.stand.flags, { 'lounge-gruppe': 'chor', 'lounge-gruppe-tag': W.T.welt.lage.tag - 1 }); W.T.vor(1); W.T.vor(1); W.T.vor(1);
  const chor = Array.from({ length: 20 }, (_, i) => `lounge-gruppe-1#${i}`).concat('lounge-gruppe-1').map(id => figur(W.T.welt.figuren, id)).filter(Boolean).map(f => stand(W.T.welt.figuren, f, W.T.welt.lage, { n: 0 })).filter(Boolean); assert.ok(chor.length, 'die Reisegruppe ist da');
  for (const c of chor) for (const [id, , s] of W.da) if (!id.startsWith('lounge-')) assert.ok(Math.hypot(c.x - s.x, c.y - s.y) > 4, `Reisegruppe (${c.x}, ${c.y}) und ${id}`);
});
test('Festakt: Die Kapelle spielt im Bild, neben der Bühne, mit Instrument', () => { const { q, da } = szene({ [AN]: 8 }), l = da.filter(([id]) => id.startsWith('einzug-kapelle-')); assert.equal(l.length, 4); for (const [id, d, s] of l) { assert.ok(Math.abs(s.x - q.at[1] - 0.5) <= 6.4, `${id} bei ${s.x}`); assert.ok(d.look.hand); } });
test('Februar: Wer draußen steht, trägt lange Hosen und lange Ärmel', () => { for (const d of [...familie, ...EIGENE.filter(d => /^(einzug-(kapelle|monteur)|lounge-gruppe)/.test(d.id))]) assert.ok(d.look.kurz === false && d.look.aermel === true, d.id); });
test('Reden: Vor dem Festakt verrät keiner den neuen Namen, Ramona hat beim Los die Packung', () => {
  for (const [name, flags] of LAGEN.slice(0, 8)) { const { T, da } = szene(flags, ['hildegard']); for (const [id, d] of da) if (d.gesicht) { T.welt.sprich(id); assert.ok(T.welt.blatt?.text, `${name}: ${id} sagt etwas`); assert.doesNotMatch(T.welt.blatt.text, /Rütherland/, `${name}: ${id}`); T.welt.zu(); } }
  const { T } = szene({ [AN]: 1 }, ['hildegard']); T.welt.sprich('einzug-f-ramona-lounge'); const i = T.welt.blatt.wahl.findIndex(o => /Zeig mal her/.test(o.text)); assert.ok(i >= 0); T.welt.waehle(i); for (let j = 0; j < 5 && !T.welt.blatt; j++) T.welt.takt(100); assert.match(T.welt.blatt.text, /M&Ms|Packung|Los/);
});
test('Keine Doppelten: Solange eine Szene spielt, sind die Rüthers und Moshe aus dem Paket bekannte fort, auch die aus der Gruppe; Rubberts, Krämers und Käufer kommen erst nach dem Festakt', () => {
  const wer = (T, p) => stand(T.welt.figuren, figur(T.welt.figuren, `bekannte-${p}`), T.welt.lage, { n: 0 }), FREMDE = ['stefan', 'vater', 'mutter', 'joerg', 'maita', 'jana', 'finn'];
  for (const [name, flags] of LAGEN) { const { T } = szene(flags, ['christian', 'moshe']); for (const p of PERSONEN) assert.equal(wer(T, p), null, `${name}: ${p}`); if (flags[AN]) for (const p of FREMDE) assert.equal(wer(T, p), null, `${name}: ${p}`); }
  const { T } = szene({ [AN]: 8 }); assert.equal(T.welt.stand.pakete.bekannte.phase, ''); assert.doesNotMatch(T.e.gesagt.join(' '), /goldenem Band/); delete T.welt.stand.flags[AN]; T.vor(1); T.vor(1); assert.ok(FREMDE.filter(p => wer(T, p)).length >= 5, 'nach dem Festakt sind sie da'); T.vor(60); assert.equal(T.welt.stand.pakete.bekannte.phase, '', 'Moshe verkauft erst am nächsten Tag');
});
test('Erste Stunde: Wer seinen eigenen Weg geht, trifft die Familie bei ihrem Tagesablauf, in der Szene steht sie erst, wenn man dort ist', () => {
  const T = testWelt({ team: ['christian'] }), da = (id, p) => stand(T.welt.figuren, figur(T.welt.figuren, id), T.welt.lage, { n: 0 }) != null; Object.assign(T.welt.stand.flags, { [ST]: 1, 'eigentuemer-umbenannt': true }); T.welt.stand.einmal['ankunft-da'] = 1e9;
  T.view('park', 288, 196); T.welt.stelle({ zeit: '12:00' }); for (let i = 0; i < 3; i++) T.vor(1); assert.ok(da('bekannte-hildegard')); assert.ok(!da('einzug-f-hildegard-suite')); assert.ok(da('einzug-polster'), 'Rosi wartet trotzdem');
  T.view('park-hafenhotel-og5', 8, 131); for (let i = 0; i < 3; i++) T.vor(1); assert.ok(!da('bekannte-hildegard')); assert.ok(da('einzug-f-hildegard-suite'));
  T.view('park', 288, 196); for (let i = 0; i < 3; i++) T.vor(1); assert.ok(da('bekannte-hildegard')); assert.ok(!da('einzug-f-hildegard-suite'));
});
