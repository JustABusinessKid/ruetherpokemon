// Park-Welt, Pakete „kueche“ und „shops“: Wer da steht, steht auf seinem Platz, reicht die richtige Karte, heißt wie kein anderer, und dieselbe Geste hebt die Laune nur einmal am Tag
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { testWelt, KARTEN, ORTE } from './hilfe.mjs';
import { REG, stellen, gilt, hhmm, mitAnhang, wirke } from '../../js/ibiza/kern.js';
import { figur, sichtbar, stand as wo } from '../../js/ibiza/figuren.js';
import { schreibeAn, stand, cleanZettel, summe } from '../../js/park/kueche/zettel.js';
import { stand as laden } from '../../js/park/shops/stand.js';
import { STAENDE as STAENDE_FOTO } from '../../js/park/shops/foto.js';

const EIGEN = ['kueche', 'shops'], eigen = m => [...m.values()].filter(x => EIGEN.includes(x.paket)), satz = b => b.text ?? b.knoten?.sagt;
const waehl = (T, text) => { const b = T.welt.blatt, i = b.wahl.findIndex(w => w.text.includes(text)); assert.ok(i >= 0, `„${text}“ in: ${b.wahl.map(w => w.text).join(' | ')}`); T.welt.waehle(i); return T.welt.blatt; };
const karten = def => (def.rede || []).flatMap(e => [e.tun?.karte, ...(e.wahl || []).map(o => o.tun?.karte)]).filter(Boolean);
const STELLBAR = [...REG.dinge].filter(([, d]) => d.paket === 'shops' && /Suite 528/.test(d.text)).map(([id]) => id);
const STAENDE = eigen(REG.punkte).filter(p => /^kueche-(.+-mobil|kohlenlore)-s\d$/.test(p.id));

test('Jede Figur bekommt den Platz aus ihrem Dienstplan, und keiner steht auf dem anderen', () => {
  const T = testWelt(); T.view(); const W = T.welt.figuren, ohne = [], eng = [];
  for (const f of W.figs) if (EIGEN.includes(f.def.paket)) for (const E of f.plan) if (!E.weg && f.def.tag[E.ei]?.platz && E.pi < 0) ohne.push(`${f.id} ab ${hhmm(E.von)}`);
  assert.deepEqual(ohne, []);
  const orte = new Set(W.figs.filter(f => EIGEN.includes(f.def.paket)).flatMap(f => f.plan.filter(E => !E.weg).map(E => E.karte)));
  for (let m = 330; m < 1740; m += 30) { T.welt.stelle({ zeit: hhmm(m) }); for (const karte of orte) {
    const l = sichtbar(W, T.welt.lage, karte, { x0: 0, y0: 0, x1: KARTEN[karte].layouts[0].map[0].length, y1: KARTEN[karte].layouts[0].map.length }, { n: 99 }).filter(o => !o.p.geht), unser = l.filter(o => EIGEN.includes(o.fig.def.paket));
    for (const a of unser) for (const b of l) if (a !== b && (b.fig.def.paket !== a.fig.def.paket || a.fig.id < b.fig.id)) { const d = Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y); if (d < 0.75) eng.push(`${hhmm(m)} ${karte}: ${a.fig.id} und ${b.fig.id}, ${d.toFixed(2)}`); }
  } }
  assert.deepEqual(eng, []);
});

test('Der Shantychor singt nebeneinander: vier Leute auf vier Feldern in der Ecke, den ganzen Abend', () => {
  const T = testWelt(), R = ORTE['park-hafenkneipe.shanty'].rect; for (const zeit of ['18:30', '19:15', '20:00', '21:30', '22:20']) { T.welt.stelle({ zeit }); T.view('park-hafenkneipe', 8, 11); T.vor(1);
    const p = [0, 1, 2, 3].map(i => wo(T.welt.figuren, figur(T.welt.figuren, `kueche-hafenkneipe-chor#${i}`), T.welt.lage)); for (const [i, a] of p.entries()) { assert.ok(a.x >= R[0] && a.x < R[2] + 1 && a.y >= R[1] && a.y < R[3] + 1, `${zeit}: ${a.x}/${a.y}`); for (const b of p.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 0.95, zeit); } }
});

test('Wer bedient, reicht die Karte des Ortes, an dem er steht; auf dem Dach nur mit Einladung', () => {
  const falsch = []; for (const f of eigen(REG.figuren)) for (const id of karten(f)) { const K = REG.karten.get(id); assert.ok(K, id); const da = new Set(f.tag.filter(t => t.ort).flatMap(t => [ORTE[t.ort].map, t.ort.replace('.', '-') /* die Terrasse vor dem Haus gehört zum Haus */])), haus = K.ort && ORTE[K.ort].map; if (haus && !da.has(haus) && !f.id.startsWith('kueche-forschungsstation') /* ein Haus, drei Etagen, eine Küche */) falsch.push(`${f.id} auf ${[...da]}: ${id}`);
    const hier = eigen(REG.karten).filter(q => f.tag.some(t => t.ort && t.ort === q.ort)).map(q => q.id); if (hier.length && !hier.includes(id)) falsch.push(`${f.id}: ${id} statt ${hier}`); }
  assert.deepEqual(falsch, []);
  const T = testWelt(); T.welt.stelle({ zeit: '18:10', wetter: 'schoen' }); T.view('park-kapitaenskajuete-og1', 7, 7, 3); T.vor(1);
  for (const id of ['kueche-kajuete-sommelier', 'kueche-kajuete-tammo']) { T.welt.sprich(id); assert.match(satz(T.welt.blatt), /Levke/, id); assert.ok(!T.welt.blatt.wahl.some(w => /Karte/.test(w.text)), id); T.welt.zu(); }
  wirke({ gib: 'kueche-einladung' }, T.welt.kontext());
  for (const id of ['kueche-kajuete-sommelier', 'kueche-kajuete-tammo']) { T.welt.sprich(id); assert.equal(waehl(T, 'Die Karte')?.id, 'kueche-dach', id); assert.ok(T.welt.blatt.posten.some(p => /Leuchtfeuer/.test(p.name))); T.welt.zu(); }
  T.welt.sprich('kueche-kajuete-sommelier'); assert.match(satz(waehl(T, 'Was ist da drin')), /Leuchtfeuer/); T.welt.zu();
  T.welt.stelle({ wetter: 'regen' }); T.vor(1); T.welt.sprich('kueche-kajuete-sommelier'); assert.match(satz(T.welt.blatt), /Dach zu/);
});

test('Levke steht frei an der Spüle: Ein Tipp auf sie trifft sie, und nach dem Essen schreibt sie die Einladung', () => {
  const T = testWelt(); T.welt.stelle({ zeit: '18:10', wetter: 'schoen' }); T.view('park-kapitaenskajuete', 7, 5, 3); T.vor(1); const W = T.welt.figuren, p = wo(W, figur(W, 'kueche-kajuete-levke'), T.welt.lage);
  const nah = sichtbar(W, T.welt.lage, 'park-kapitaenskajuete', { x0: 0, y0: 0, x1: 14, y1: 14 }, { n: 99 }).filter(o => o.fig.id !== 'kueche-kajuete-levke').map(o => Math.hypot(o.p.x - p.x, o.p.y - p.y)); assert.ok(Math.min(...nah) >= 1.5, `der Nächste steht ${Math.min(...nah)} Felder weg`);
  T.welt.sprich('kueche-kajuete-levke'); assert.equal(T.welt.blatt.name, 'Küchenchefin Levke');
});

test('Fünfzehn mobile Stände: von 12 bis 14 Uhr steht an jedem einer und reicht die Karte des Wagens, sonst ist zu', () => {
  assert.equal(STAENDE.length, 15); const T = testWelt(), W = () => T.welt.figuren;
  for (const [zeit, offen] of [['10:30', false], ['12:05', true], ['13:55', true], ['15:00', false]]) { T.welt.stelle({ zeit }); T.view(); T.vor(1); const k = T.welt.kontext();
    for (const p of STAENDE) { const s = stellen(p.ort, p.platz, p.was)[p.i ?? 0], da = W().figs.filter(f => karten(f.def).includes(p.tun.karte)).map(f => wo(W(), f, T.welt.lage)).filter(q => q?.karte === 'park' && Math.hypot(q.x - s[0], q.y - s[1]) < 2);
      assert.equal(gilt(p.wenn, k), offen, `${p.id} um ${zeit}`); assert.equal(da.length, offen ? 1 : 0, `${p.id} um ${zeit}: ${da.length} Leute`); } }
  T.welt.stelle({ zeit: '13:00' }); T.view('park', 187, 116, 3); T.vor(1); T.welt.sprich('kueche-markthalle-mobil-1'); assert.equal(waehl(T, 'Die Karte')?.id, 'kueche-markthalle-mobil');
  T.welt.zu(); T.welt.stelle({ zeit: '14:20' }); T.vor(1); T.welt.sprich('kueche-markthalle-mobil-1'); assert.match(satz(T.welt.blatt), /12:00 bis 14:00/);
});

// Sätze ab vier Wörtern, die in den Quelltexten eines Pakets mehr als einmal stehen. Wegweiser dürfen sich wiederholen, Pointen nicht
const WEGWEISER = /im Plan, Ebene$|in den Servicegängen$/;
async function doppelteSaetze(pakete) {
  const G = new Map();
  for (const p of pakete) { const ort = new URL(`../../js/park/${p}/`, import.meta.url); for (const f of (await readdir(ort, { recursive: true })).filter(n => n.endsWith('.js'))) {
    const zeilen = (await readFile(new URL(f.replaceAll('\\', '/'), ort), 'utf8')).split(/\r?\n/);
    zeilen.forEach((z, i) => { if (/^\s*(\/\/|\*|\/\*)/.test(z)) return; for (const m of z.matchAll(/'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) for (const s of (m[1] ?? m[2]).split(/(?<=[.!?:“])\s+|„/)) { const q = s.replace(/[„“.!?:]/g, '').trim(); if (/^\p{Lu}/u.test(q) && !/[{}=]/.test(q) && q.split(/\s+/).length >= 4 && !WEGWEISER.test(q)) (G.get(q) || G.set(q, []).get(q)).push(`${f}:${i + 1}`); } });
  } }
  return [...G].filter(([, w]) => w.length > 1).map(([s, w]) => `„${s}“ ${w.join(', ')}`);
}
test('Kein Name zweimal, kein Satz zweimal', async () => {
  const namen = eigen(REG.figuren).map(f => f.name.split(' ').at(-1)), doppelt = l => l.filter((x, i) => l.indexOf(x) !== i); assert.deepEqual(doppelt(namen), []);
  assert.deepEqual(await doppelteSaetze(EIGEN), []);
});

test('Laune und Ruf gibt es für dieselbe Geste nur einmal am Tag: Wer alles viermal antippt, bekommt beim vierten Mal nichts mehr', () => {
  const quellen = [...eigen(REG.punkte), ...eigen(REG.figuren)].filter(q => q.rede), endlos = new Set(), gesehen = new Set(), text = (o, k) => (typeof o.text === 'string' ? o.text : o.text(k)), ding = Object.fromEntries([...REG.dinge].filter(([id, d]) => EIGEN.includes(d.paket) && id !== 'kueche-einladung').map(([id]) => [id, 2]));
  for (const [zeit, karte, x, y] of [['10:30', 'park-hafenkneipe', 8, 11], ['12:30', 'park', 187, 116], ['16:20', 'park-hafenhotel-og5', 8, 137], ['18:40', 'park-kapitaenskajuete-og1', 7, 7], ['19:40', 'park-hafenkneipe', 8, 11], ['22:40', 'park-hafenhotel', 20, 20]]) for (const voll of [0, 1, 2]) {
    const T = testWelt(); T.welt.stelle({ zeit, wetter: 'schoen' }); T.view(karte, x, y); T.vor(1); const k = T.welt.kontext();
    if (voll) { wirke([{ gib: { ...ding, 'kueche-einladung': 1 } }, { ruf: { kueche: 40, shops: 40 } }], k); for (const { b } of STAENDE_FOTO) (k.s.pakete.bahnen.bild ??= {})[b] = { wer: [...k.team], sitz: 0, wahl: 0, tag: k.l.tag, min: Math.floor(k.l.min), fotos: [{ nr: 0, tempo: 60, h: 10, g: 1 }] };
      laden(k).regal = STELLBAR.slice(voll === 1 ? 0 : -6); laden(k).pakete = ['hotel', 'ausgang'].map(wo => ({ d: 'shops-becher', n: 1, wo, ab: 0, da: true })); }
    for (const q of quellen) { k.f = q; k.s.einmal = {}; for (let runde = 1; runde <= 4; runde++) for (const e of q.rede) for (const o of e.wahl || []) {
      if (q.rede.find(z => gilt(z.wenn, k)) !== e || !gilt(o.wenn, k) || !gilt(q.wenn, k) || o.kostet) continue; gesehen.add(`${q.id}|${text(o, k)}`);
      k.s.werte.laune = 40; const ruf = { ...k.s.ruf }; for (const w of [o.wirkung, o.gut?.wirkung]) wirke(w, k); const plus = [k.s.werte.laune - 40, (k.s.ruf.kueche || 0) - (ruf.kueche || 0), (k.s.ruf.shops || 0) - (ruf.shops || 0)];
      if (runde === 4 && plus.some(p => p > 0.01)) endlos.add(`${q.id}: ${text(o, k)} ${plus}`); } }
  }
  assert.ok(gesehen.size > 300, `${gesehen.size} Gesten geprüft`); assert.deepEqual([...endlos], []);
});

test('Wer früh schläft, bekommt den Zettel morgens: Christians Satz fällt nicht aus, und Herr Klemm hat ihn auf dem Tagesbericht', () => {
  const T = testWelt(); T.welt.stelle({ zeit: '19:00' }); T.view(); T.vor(1); let k = T.welt.kontext(); schreibeAn(k, { name: 'Hummer, halb', wo: 'Kapitänskajüte', euro: 33, zahl: 3 }); const tag = k.l.tag;
  const klemm = mitAnhang({ id: 'eigentuemer-klemm', tags: [], rede: [{ sagt: 'Der Tagesbericht.' }] }), frage = klemm.rede[0].wahl.at(-1); assert.match(frage.text, /Zettel/);
  assert.equal(!!gilt(frage.wenn, k), false, 'erst wenn er sich vorgestellt hat'); k.s.flags['eigentuemer-da'] = 'ja'; assert.ok(gilt(frage.wenn, k)); assert.match(frage.sagt(k), /99 €.*Christian/);
  T.e.gesagt.length = 0; T.welt.stelle({ zeit: '20:30' }); T.vor(1); k = T.welt.kontext(); k.s.einmal['kueche-abend'] = undefined; const buch = k.s.buch.length;
  for (let i = 0; i < 24 && T.welt.kontext().l.tag === tag; i++) { T.welt.zu(); T.vor(60, { still: true }); k = T.welt.kontext(); delete k.s.einmal['kueche-abend']; } // keiner macht Quittek auf
  k = T.welt.kontext(); assert.equal(k.l.tag, tag + 1); assert.equal(summe(k), 0); const t = stand(k).tage.at(-1); assert.equal(t.summe, 99); assert.ok(t.satz.length > 20);
  assert.ok(k.s.buch.slice(buch).map(e => e.text).join(' ').includes(`Unter der Tür lag der Eigentümerzettel von gestern: 3 Posten, zusammen 99 €. Christian: „${t.satz}“`), JSON.stringify(k.s.buch.slice(-4))); assert.match(JSON.stringify(T.e.gesagt), /Unter der Tür/);
  assert.ok(gilt(frage.wenn, k)); assert.ok(frage.sagt(k).includes(t.satz)); assert.equal(cleanZettel(JSON.parse(JSON.stringify(stand(k)))).tage.at(-1).satz, t.satz);
});
