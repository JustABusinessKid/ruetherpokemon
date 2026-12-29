// Personalbereiche: Wer nicht hinein darf, wird von jemandem hinausgebracht, den man sieht. Nie nur ein Satz.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../../js/ibiza/figuren.js';
import * as K from '../../js/ibiza/kern.js';
import { figuren as POSTEN, ABLOESUNG } from '../../js/park/personal.js';
import { KARTEN, ORTE, testWelt } from './hilfe.mjs';

const zu = o => ['nur-personal', 'verboten'].some(t => o.tags?.includes(t)), BEREICHE = Object.entries(ORTE).filter(([, o]) => zu(o)), MAPS = [...new Set(BEREICHE.map(([, o]) => o.map))];
const im = (x, y, r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
// alle Felder dieser Bereiche, auf denen man stehen kann
const FELDER = Object.fromEntries(MAPS.map(m => {
  const G = F.gitter(KARTEN[m]), rows = KARTEN[m].layouts[0].map, los = KARTEN[m].layouts[0].gate, da = new Set([los.join()]), q = [los];
  for (const [a, b] of q) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const f = `${a + i},${b + j}`; if (!da.has(f) && G.frei(a + i, b + j)) { da.add(f); q.push([a + i, b + j]); } }
  return [m, q.filter(([x, y]) => ',._:=+P'.includes(rows[y][x]) && BEREICHE.some(([, o]) => o.map === m && im(x, y, o.rect)))];
}));
const uhr = min => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`, ab = K.minuten(ABLOESUNG);
const UHR = [...Array.from({ length: 24 }, (_, h) => uhr(h * 60 + 33)), '05:31', ...[-10, -1, 0, 1, 6, 15].map(d => uhr(ab + d))]; // jede Stunde einmal, dazu der Dienstbeginn und die Ablösung Minute für Minute
const sichtbar = (T, m) => { const R = KARTEN[m].layouts[0].map; return F.sichtbar(T.welt.figuren, T.welt.lage, m, { x0: 0, y0: 0, x1: R[0].length, y1: R.length }, { n: 1 }); };
const ohneSchluessel = T => { T.welt.stand.tasche = {}; };

test('Jeder Personalbereich ist zu jeder Stunde besetzt: Auf jedem Feld sieht einen jemand, höchstens neun Felder entfernt, oder nach vier Schritten', t => {
  const T = testWelt(), soll = Object.fromEntries(MAPS.map(m => [m, POSTEN.filter(f => !f.id.endsWith('-nacht') && ORTE[f.tag[0].ort].map === m).reduce((s, f) => s + f.n, 0)])); let n = 0, spaet = 0;
  const blick = new Map(); // von derselben Aufstellung aus sieht man dieselben Felder: einmal rechnen
  for (const wann of UHR) for (const m of MAPS) {
    T.welt.stelle({ zeit: wann }); T.view(m, ...KARTEN[m].layouts[0].gate); T.welt.takt(16);
    const um = sichtbar(T, m).filter(({ fig }) => fig.def.tags?.includes('posten')), G = F.gitter(KARTEN[m]);
    assert.equal(um.length, soll[m], `${m} ${wann}: jeder Posten genau einmal besetzt`);
    for (const [i, a] of um.entries()) for (const b of um.slice(i + 1)) assert.ok(Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y) >= 1, `${m} ${wann}: ${a.fig.id} und ${b.fig.id} stehen aufeinander`);
    const wo = `${m}|${um.map(({ p }) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).sort().join(' ')}`; if (blick.has(wo)) { n += FELDER[m].length; spaet += blick.get(wo); continue; }
    const vorher = spaet;
    for (const [k, o] of Object.entries(ORTE)) if (o.map === m && !zu(o)) for (const p of [...(o.spots.schlange || []), ...(o.spots.treff || []), ...(o.spots.abholung || [])]) assert.ok(!BEREICHE.some(([, q]) => q.map === m && im(Math.floor(p[0]), Math.floor(p[1]), q.rect)), `${k} ${p}: Gäste stehen hier im Personalbereich`);
    const sieht = ([x, y]) => um.some(({ p }) => Math.hypot(p.x - x - 0.5, p.y - y - 0.5) <= 9 && F.sieht(G, p.x, p.y, x + 0.5, y + 0.5)), hell = FELDER[m].filter(sieht);
    for (const f of FELDER[m]) { n++; if (hell.includes(f)) continue; spaet++; assert.ok(hell.some(h => Math.abs(h[0] - f[0]) + Math.abs(h[1] - f[1]) <= 4), `${m} ${f} ${wann}: hier sieht einen keiner`); }
    blick.set(wo, spaet - vorher);
  }
  t.diagnostic(`${n / UHR.length} Felder in ${BEREICHE.length} Bereichen auf ${MAPS.length} Karten; im Schnitt ${Math.round(spaet / UHR.length)} davon erst nach ein paar Schritten`);
});

test('Ohne Schlüssel: In jedem Bereich, den man betreten kann, spricht einen eine Figur an, die im Bild steht, und bringt einen vor die Tür; der Chef darf bleiben und wird gegrüßt', t => {
  let n = 0;
  for (const [ort, o] of BEREICHE) {
    const f = FELDER[o.map].filter(([x, y]) => im(x, y, o.rect)); if (!f.length) continue; // die Spülküchen der Kneipe und der Kajüte sind ganz verstellt
    const [x, y] = f[f.length >> 1];
    const T = testWelt(), { u } = T.view(o.map, x + 0.5, y + 0.5); ohneSchluessel(T);
    for (let i = 0; i < 60 && !T.welt.blatt; i++) T.welt.takt(100);
    const b = T.welt.blatt; assert.ok(b?.text.startsWith('Hier darf nur das Personal hinein.'), `${ort} ${x}/${y}: keiner sagt etwas (${b?.text})`);
    assert.ok(sichtbar(T, o.map).some(({ fig, p }) => fig.def.name === b.name && fig.def.tags.includes('posten') && Math.hypot(p.x - u.x, p.y - u.y) < 10), `${ort}: ${b.name} ist nicht zu sehen`);
    assert.ok(T.welt.blasen.some(q => /nicht hinein/.test(q.text)), `${ort}: ruft vorher`);
    T.welt.waehle(n % 2);
    const da = T.e.versetzt.at(-1) || { karte: o.map, x: Math.floor(u.x), y: Math.floor(u.y) };
    assert.ok(!BEREICHE.some(([, q]) => q.map === da.karte && im(da.x, da.y, q.rect)) && F.gitter(KARTEN[da.karte]).frei(da.x, da.y), `${ort}: steht danach auf ${da.karte} ${da.x}/${da.y}`);
    const C = testWelt(); C.view(o.map, x + 0.5, y + 0.5); for (let i = 0; i < 60; i++) C.welt.takt(100); assert.equal(C.welt.blatt, null, `${ort}: der Chef wird aufgehalten`);
    n++;
  }
  t.diagnostic(`${n} Bereiche`);
});

test('Der Gruß an den Chef und die Antwort passen zur Uhr, zum Haus und zum Dienst', () => {
  const T = testWelt(), satz = (l, k) => ((l.find(e => K.gilt(e.wenn, k)) || {}).sagt); let n = 0;
  for (const wann of ['06:30', '12:00', '18:30', '21:00', '02:30']) {
    T.welt.stelle({ zeit: wann }); const k = T.welt.kontext(), spaet = ['21:00', '02:30'].includes(wann);
    for (const f of POSTEN) {
      const karte = ORTE[f.tag.find(e => e.ort).ort].map, gruss = satz(f.nah, k), rede = satz(f.rede, k), alles = `${gruss} ${rede}`, wo = `${f.id} ${wann}: ${alles}`; n++;
      assert.ok(gruss && rede, wo);
      assert.doesNotMatch(alles, /Guten (Tag|Morgen|Abend)|Tag, Chef/, wo); // der Dienst dauert länger als jede Tageszeit
      if (/suite/i.test(alles)) assert.match(karte, /hafenhotel/, wo);
      if (/Zimmer,/.test(rede)) assert.match(rede, /hafenhotel/.test(karte) ? /^Hundertfünfzig/ : /^Achtzig/, wo);
      if (f.name === 'Eisverkäufer') assert.doesNotMatch(alles, /heiß|Herd|Küche/, wo);
      if (/schmugglergrotte|eiskiosk|kneipe|markthalle/.test(karte) && spaet) assert.doesNotMatch(alles, /Gleich kommt|heiß|Vorn wollen sie|Feierabend um acht/, wo);
      if (wann === '02:30') assert.doesNotMatch(alles, /heiß|Suite|Gleich kommt|Feierabend um acht/, wo);
    }
  }
  assert.equal(ORTE['park-eiskiosk.kueche'].spots.personal[0][2], 'eis'); assert.equal(POSTEN.find(f => f.id === 'posten-eiskiosk-kueche').name, 'Eisverkäufer');
  assert.equal(n, POSTEN.length * 5);
  // was einer tut, wechselt mit den Sätzen: Nachts steht keiner am heißen Herd
  for (const f of POSTEN) for (const e of f.tag.filter(e => /am Herd|kein(er)? durchs Bild|Eiswannen/.test(e.tut || ''))) assert.ok(K.minuten(e.von) >= 360 && f.tag.some(q => K.minuten(q.von) > K.minuten(e.von)), f.id);
});
