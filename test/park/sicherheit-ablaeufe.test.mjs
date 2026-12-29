// Paket sicherheit: Jeder der neun Störfälle läuft in der Welt von der Meldung bis zum Schluss, in jedem Schritt stehen die richtigen Leute an begehbaren Stellen,
// Entscheidungen der Familie kommen in der Simulation an, und am nächsten Tag ist davon etwas zu sehen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, pruefePaket, datei, fakeG } from './hilfe.mjs';
import * as F from '../../js/ibiza/figuren.js';
import { REG, cleanStand, rede, waehle, zugang } from '../../js/ibiza/kern.js';
import { park } from '../../js/park/simwelt.js';
import { ABLAEUFE } from '../../js/park/sim/sicherheit/ablaeufe.js';
import { ARTEN, EREIGNIS, FRAGEN, faelle, fall, frageZu, entscheide, fach, gestern, jetzt, clean } from '../../js/park/sicherheit/lage.js';
import { szene, nachtag, haltAn, stationVon, PLAETZE, HALLEN, SAMMEL } from '../../js/park/sicherheit/szene.js';
import { spiel } from '../../js/park/sicherheit/buehne.js';
import { VORRAT } from '../../js/park/sicherheit/figuren.js';
import bild, { flug } from '../../js/park/sicherheit/bild.js';

const kopie = x => JSON.parse(JSON.stringify(x));
export const welt = (zeit = '10:00') => { const T = testWelt({ wetter: 'schoen' }); T.view(undefined, undefined, undefined, 1); T.welt.stelle({ zeit }); T.vor(1); T.vor(1); return T; };
const K = T => T.welt.kontext(), los = (T, art, w = {}) => { const r = park(K(T)).befehl('sicherheit', { art: 'ausloesen', ablauf: art, ...w }); assert.ok(r.ok, `${art}: ${r.text}`); T.vor(0.2); return fall(K(T), art); };

test('Paket: Pflichtprüfungen des Rahmens', () => pruefePaket('sicherheit'));

test('Drehbuch: jeder Störfall in jedem Schritt, mit jeder Wahl: genug Leute, Bilder da, Stellen endlich, Texte ohne Lücke', () => {
  const T = welt(), W = T.welt.figuren ?? null; let schritte = 0; const formen = new Set(), leer = [], ohne = new Set();
  for (const art of ARTEN) {
    const ids = ABLAEUFE[art].schritte.map(s => s.id), f0 = los(T, art, art === 'raeumung' ? { echt: true } : {});
    assert.ok(f0, art);
    const F = Object.entries(FRAGEN[art]).reduce((l, [s, q]) => l.flatMap(w => q.optionen.map(o => ({ ...w, [s]: o[0] }))), [{}]);
    for (const wahl of F) for (const [n, schritt] of [...ids, 'nach'].entries()) for (const hilfe of [false, true]) {
      const nach = schritt === 'nach', um = f0.start + 10, f = { ...f0, schritt: nach ? ids.at(-1) : schritt, seit: um - 3, rest: 2, wahl: Object.fromEntries(Object.entries(wahl).filter(([s]) => ids.indexOf(s) < n)), verlauf: ids.slice(0, n + 1).map(id => ({ id, von: um })), d: { ...f0.d, ...(art === 'medizin' && { landung: um + 1, begleitung: ['allein', 'mit Partner', 'mit zwei Kindern'][n % 3] }), ...(art === 'raeumung' && { geraeumt: n >= ids.indexOf('rot') }), ...(art === 'gewitter' && { aussen: ['Volldampf', 'Sturmbucht'] }) } };
      const S = szene(f, { um, nach: nach ? 1 : null, hilfe }), was = `${art}/${schritt}`; schritte++;
      if (!S.leute.length) leer.push(was);
      assert.equal(new Set(S.leute.map(q => q.key)).size, S.leute.length, `${was}: zwei Leute mit derselben Kennung`);
      if (!nach && frageZu(K(T), f) && !S.leute.some(q => q.leiter)) ohne.add(was);
      for (const q of S.leute) { assert.ok(VORRAT[q.rolle], `${was}: Rolle ${q.rolle}`); assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y) && q.karte, `${was}: ${q.key}`); assert.ok(q.tut && !/undefined|NaN|null/.test(q.tut), `${was}: ${q.key} „${q.tut}“`); }
      for (const o of [...S.dinge, ...S.fahrten]) { assert.ok(Number.isFinite(o.x) && Number.isFinite(o.y), `${was}: ${o.key}`); formen.add(o.form); }
    }
    T.welt.stelle({ zeit: '10:00' });
  }
  assert.deepEqual([...ohne], [], 'steht eine Frage an, steht dort einer, der sie stellt (Fragezeichen)'); assert.deepEqual(leer, [], 'jeder Schritt zeigt jemanden'); assert.ok(schritte > 400);
  for (const f of formen) assert.ok(['wasser', 'strahl', 'rauch', 'frost', 'tropfen', 'warnlicht'].includes(f) || datei(`art/park/sicherheit/${f}.png`), `Bild ${f}`);
});

// Die Schicht malt mit Bildern, die da sind, bei Tag und im Dunkeln. Hier zählt nur, dass sie nicht wirft und dass Licht nur endliche Werte hat
const male = (T, v) => { const u = v.u, t = T.e.t % 1e6, c = { L: T.welt.lage, t, echt: t, view: { x0: u.x - 8, y0: u.y - 14, x1: u.x + 8, y1: u.y + 14 }, TILE: 32, karte: T.karte, s: T.e.save, hell: { dunkel: 0.6, ohneStrom: false }, u, v: { img: () => ({ width: 80, height: 50 }) }, W: T.welt.figuren, kx: () => K(T) }, g = fakeG();
  for (const e of ['boden', 'figuren', 'kronen']) bild[e](g, c); for (const l of bild.licht(c)) assert.ok(l.length === 5 && [l[0], l[1], l[2], l[4]].every(Number.isFinite), JSON.stringify(l)); return bild.licht(c).length; };
// Wo man stehen muss, um etwas zu sehen
const sehplatz = (T, f, S) => { const q = S.leute.find(x => x.leiter && !x.strom) ?? S.leute[0]; const G = T.welt.figuren.N.G[q.karte]; for (let r = 2; r < 14; r++) for (let i = 0; i < 16; i++) { const x = Math.floor(q.x + Math.cos(i * 0.4) * r) + 0.5, y = Math.floor(q.y + Math.sin(i * 0.4) * r) + 0.5; if (G.frei(x, y)) return [q.karte, x, y]; } throw new Error(`kein Platz bei ${q.key}`); };

for (const art of ARTEN) test(`Ablauf ${art}: läuft in der Welt von selbst zu Ende, sichtbar vom ersten bis zum letzten Schritt`, () => {
  const T = welt(), f0 = los(T, art, art === 'raeumung' ? { echt: true } : art === 'medizin' ? { befund: 'kritisch' } : {}); assert.ok(f0, 'läuft');
  let v = null, wo = ''; const gesehen = new Map(), fahrten = new Set(), dinge = new Set(); let akte = null;
  for (let i = 0; i < 420 && !akte; i++) {
    const k = K(T), f = fall(k, f0.id);
    if (f) { const S = spiel(k, k.l, k.s), mein = { leute: S.leute.filter(q => q.fall === f0.id) }; const [karte, x, y] = sehplatz(T, f, mein); const key = `${karte},${x},${y}`; if (key !== wo) { v = T.view(karte, x, y); T.karte = karte; wo = key; } }
    T.vor(0.5); T.welt.takt(300); T.welt.takt(300); if (i % 3 === 0) male(T, v);
    const W = T.welt.figuren, L = T.welt.lage; const noch = fall(K(T), f0.id); if (f && noch) assert.ok(L.ereignisse.includes(noch.ereignis) || i < 3, `${art}: Ereignis ${noch.ereignis} steht in der Lage`); if (noch && art === 'raeumung') assert.equal(noch.ereignis === EREIGNIS.raeumung, noch.d.geraeumt === true, 'eine Räumung ist es erst bei Rot');
    const da = W.figs.filter(q => q.def.paket === 'sicherheit' && q.lokal);
    for (const q of da) { const p = q.lokal.ziel ?? q.lokal.p; assert.ok(W.N.G[p.karte].frei(p.x, p.y), `${art}/${f?.schritt}: ${q.def.id} steht auf ${p.x},${p.y} (${p.karte}) nicht auf dem Weg`); assert.ok(p.e.tut); }
    if (noch) gesehen.set(noch.schritt, Math.max(gesehen.get(f.schritt) ?? 0, da.length));
    akte = fach(k.s).akten.find(a => a.id === f0.id);
  }
  assert.ok(akte, 'zu Ende'); assert.equal(akte.urteil, 'sauber');
  const leer = [...gesehen].filter(([, n]) => !n).map(([s]) => s); assert.deepEqual(leer, [], 'in jedem Schritt steht jemand da'); assert.ok(gesehen.size >= Math.min(5, ABLAEUFE[art].schritte.length - 3), [...gesehen.keys()].join());
  assert.ok(T.e.gesagt.some(t => t.includes('Vorbei')), 'das Ende wird gesagt'); assert.ok(T.e.save.buch.some(b => b.text.startsWith(akte.name))) /* aus dem Rauchmelder ist inzwischen eine Räumung geworden */;
  T.vor(1); T.vor(1); assert.ok(!T.welt.lage.ereignisse.includes(EREIGNIS[art]) || fall(K(T), art), 'das Ereignis ist vorbei');
  assert.deepEqual(kopie(T.e.save.pakete.sicherheit), clean(kopie(T.e.save.pakete.sicherheit)), 'der Stand übersteht das Laden');
});

test('Räumung in allen Paketen: Keiner steht mehr an, sitzt beim Tee oder wartet auf eine Führung; die Bekannten sammeln sich, das Haus mit dem Rauch ist zu und leer, danach ist alles wie vorher', () => {
  const T = welt('14:00'), G = ['gast', 'besucher', 'hotels-gast', 'kaeufer', 'kind', 'bahnen-gast'], wer = () => T.welt.figuren.figs.filter(f => !f.def.id.startsWith('sicherheit-') && f.def.tags?.some(t => G.includes(t))).map(f => [f, F.stand(T.welt.figuren, f, T.welt.lage, { n: 99 })]).filter(([, p]) => p?.karte && !/Parkplatz/.test(p.e?.tut ?? '')), vorher = wer().length; assert.ok(vorher > 80, `${vorher} Gäste vorher`);
  const f = los(T, 'raeumung', { echt: true }), haus = /Kesselhaus/.test(f.ort.name) ? 'park-kesselhaus' : /Pyramide/.test(f.ort.name) ? 'park-pyramide' : 'park-polarhalle'; T.v = T.view(haus); T.vor(1);
  assert.match(T.welt.blatt?.text ?? '', /Der Rauchmelder\./, `${haus}: einer holt die Familie heraus`); T.welt.waehle(0); assert.equal(T.e.versetzt.at(-1).karte, 'park'); assert.equal(zugang(haus, K(T)).ok, false);
  T.v = T.view('park', 280, 420); while (fall(K(T), f.id).schritt !== 'kontrolle') T.vor(1); assert.deepEqual(wer().map(([q, p]) => `${q.def.id}: ${p.e?.tut}`), []);
  for (const n of ['vater', 'mutter', 'joerg', 'jana', 'finn', 'ramona', 'viktor', 'micha', 'hildegard', 'moshe', 'stefan', 'maita']) { const p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, `bekannte-${n}`), T.welt.lage, { n: 99 }); assert.equal(p.karte, 'park', n); }
  while (fall(K(T), f.id)) T.vor(2); T.vor(2); assert.ok(zugang(haus, K(T)).ok); assert.ok(wer().length > 60, `${wer().length} Gäste danach`);
});
