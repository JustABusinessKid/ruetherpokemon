// Hafenhotel (Park-Welt, Hafenstadt): Erdgeschoss und fünf Obergeschosse, gebaut von tools/park/innen_hafenhotel.py.
// Geprüft wird gegen die Karten-JSON (Umriss, Türfeld, Treppe zum Servicegang) und gegen Auftrag und Detailbuch (Zimmer, Bereiche), mit Messwerten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { KARTEN } from '../../js/quest/karten/index.js';
import { ZUSATZ_ORTE as ORTE } from '../../js/ibiza/orte/index.js';

const wurzel = new URL('../../', import.meta.url);
const J = JSON.parse(readFileSync(new URL('tools/park/data/imaginelane-karte.json', wurzel), 'utf8'));
const O = J.aussen.orte.hafenhotel, [X0, Y0, X1, Y1] = O.rechteck, W = X1 - X0 + 1, H = Y1 - Y0 + 1, TUER = J.aussen.gebaeude_eingang.hafenhotel;
const FELD = 1.28, M2 = FELD * FELD, EG = 'park-hafenhotel', IDS = [EG, ...[1, 2, 3, 4, 5].map(n => `${EG}-og${n}`)];
const SOLL = { standard: [105, 24], familie: [30, 34], suite: [15, 55] }; // Auftrag Kapitel 8, Detailbuch F1: Anzahl, m²
const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]], k = (x, y) => y * W + x;
const rows = id => KARTEN[id].layouts[0].map, feld = (id, x, y) => rows(id)[y]?.[x] ?? '#';
const offen = c => c !== '#' && c !== 'H', orteVon = id => Object.entries(ORTE).filter(([, o]) => o.map === id);
const zimmer = IDS.flatMap(id => orteVon(id).filter(([, o]) => o.kind === 'zimmer').map(([oid, o]) => ({ id, oid, o, art: o.tags[0], nr: o.spots.zimmertuer?.[0]?.[2], tuer: o.spots.zimmertuer?.[0]?.slice(0, 2).map(Math.floor) })));
const eigen = zimmer.find(z => z.o.tags.includes('eigentuemer'));
const wo = (id, ch) => { const y = rows(id).findIndex(r => r.includes(ch)); return y < 0 ? null : [rows(id)[y].indexOf(ch), y]; };

function flut(id, start, weiter, sperre = new Set()) { // Felder, die man von start aus erreicht → Map Feld → Schritte
  const da = new Map([[k(...start), 0]]), q = [start];
  for (const [x, y] of q) for (const [a, b] of NB) {
    const n = k(x + a, y + b);
    if (!da.has(n) && !sperre.has(n) && weiter(feld(id, x + a, y + b))) { da.set(n, da.get(k(x, y)) + 1); q.push([x + a, y + b]); }
  }
  return da;
}
const tuerfelder = id => new Set(zimmer.filter(z => z.id === id).map(z => k(...z.tuer)));
const raumVon = z => { // Felder eines Zimmers samt Möbeln: von der Tür nach innen, bis Wände und Türen kommen
  const T = tuerfelder(z.id), [x, y] = z.tuer;
  return NB.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => feld(z.id, a, b) !== '#').map(p => flut(z.id, p, c => c !== '#', T)).sort((a, b) => a.size - b.size)[0];
};

test('sechs Karten: Größe wie das Rechteck der JSON, Ausgang, welt.tuer am Türfeld, Maßstab, Bilder', () => {
  assert.deepEqual([W, H], [99, 150]);
  let mb = 0;
  for (const id of IDS) {
    const m = KARTEN[id];
    assert.ok(m, `${id} steht im Verzeichnis`);
    assert.equal(m.id, `ibiza-${id}`);
    assert.deepEqual([rows(id)[0].length, rows(id).length], [W, H], `${id}: Größe`);
    assert.equal(m.legend.x.enter, 'back', `${id}: Ausgang`);
    assert.deepEqual(m.welt.tuer, { karte: 'park', at: TUER }, `${id}: welt.tuer = Türfeld der JSON`);
    assert.equal(m.welt.massstab, FELD);
    assert.match(m.welt.name, /^Hafenhotel/);
    assert.ok(ORTE[id]?.kind === 'hotel');
    const dir = new URL(`${m.bake.dir}/`, wurzel);
    for (const f of readdirSync(dir)) mb += statSync(new URL(f, dir)).size / 1e6;
  }
  console.log(`Bilder der sechs Karten: ${mb.toFixed(1)} MB`);
});

test('deckungsgleich mit dem Umriss der JSON: Boden nur innerhalb, das Haus füllt ihn', () => {
  const P = O.umriss_meter, drin = (x, y) => { let c = false; for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length]; if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c; } return c; };
  const mitte = (x, y) => drin((X0 + x + 0.5) * FELD, (Y0 + y + 0.5) * FELD);
  let umriss = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) umriss += mitte(x, y);
  assert.ok(Math.abs(umriss * M2 - O.flaeche_m2) / O.flaeche_m2 < 0.01, `Umriss gerastert ${(umriss * M2).toFixed(0)} m², JSON ${O.flaeche_m2} m²`);
  for (const id of IDS) {
    let n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (feld(id, x, y) !== '#') { n++; assert.ok(mitte(x, y), `${id}: Feld ${x},${y} liegt außerhalb des Umrisses`); }
    console.log(`${id}: ${n} Bodenfelder von ${umriss} im Umriss (${Math.round(n / umriss * 100)} %)`);
    assert.ok(n / umriss > 0.6, `${id}: das Haus füllt den Umriss`);
  }
  // Der Haupteingang sitzt in der Wand, die dem Türfeld am nächsten liegt (höchstens ein Feld weiter als das nächste Wandfeld überhaupt)
  const [tx, ty] = [TUER[0] - X0, TUER[1] - Y0], weit = (x, y) => Math.hypot(x - tx, y - ty), aus = wo(EG, 'x');
  let nah = Infinity;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (feld(EG, x, y) === '#' && NB.some(([a, b]) => offen(feld(EG, x + a, y + b)))) nah = Math.min(nah, weit(x, y));
  console.log(`Haupteingang ${aus}: ${weit(...aus).toFixed(1)} Felder vom Türfeld der JSON, nächstes Wandfeld ${nah.toFixed(1)}`);
  assert.ok(weit(...aus) <= nah + 1);
});

test('die begehbare Fläche jeder Karte hängt zusammen', () => {
  for (const id of IDS) {
    const da = flut(id, KARTEN[id].layouts[0].gate, offen);
    let n = 0;
    for (const r of rows(id)) for (const c of r) n += offen(c);
    assert.equal(da.size, n, `${id}: ${n - da.size} Felder sind abgeschnitten`);
  }
});

test('150 Zimmer: 105 Standard, 30 Familie, 15 Suiten, jedes mit Nummer, Tür zum Flur, Bett und Bad, Fläche nach Detailbuch', () => {
  assert.equal(zimmer.length, 150);
  assert.equal(new Set(zimmer.map(z => z.nr)).size, 150, 'jede Nummer einmal');
  const belegt = new Map();
  for (const [art, [anzahl, m2]] of Object.entries(SOLL)) {
    const Z = zimmer.filter(z => z.art === art), F = [];
    assert.equal(Z.length, anzahl, art);
    for (const z of Z) {
      const s = z.o.spots, R = raumVon(z), stock = IDS.indexOf(z.id);
      assert.equal(z.oid, `${z.id}.zimmer-${z.nr}`);
      assert.equal(Math.floor(z.nr / 100), stock, `${z.oid}: Nummer nennt das Stockwerk`);
      assert.equal(z.o.teil, z.id);
      for (const f of R.keys()) { const key = `${z.id}:${f}`; assert.ok(!belegt.has(key), `${z.oid} und ${belegt.get(key)} teilen ein Feld`); belegt.set(key, z.oid); }
      const [x, y] = z.tuer, davor = NB.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => offen(feld(z.id, a, b)) && !R.has(k(a, b)));
      assert.ok(davor.length, `${z.oid}: Tür führt nicht zum Flur`);
      if (z !== eigen) {
        const need = { bett: art === 'familie' ? 3 : 1, dusche: 1, wc: 1, safe: 1, minibar: 1, geraet: 1, sitz: 1 };
        for (const [was, n] of Object.entries(need)) assert.ok((s[was]?.length || 0) >= n, `${z.oid}: ${was} ${s[was]?.length || 0} statt ${n}`);
        for (const p of s.bett) assert.ok(R.has(k(Math.floor(p[0]), Math.floor(p[1]))), `${z.oid}: Bett ${p} steht nicht im Zimmer`);
        F.push(R.size * M2);
      }
    }
    const mittel = F.reduce((a, b) => a + b, 0) / F.length;
    console.log(`${art}: ${Z.length} Zimmer, ${Math.min(...F).toFixed(1)} bis ${Math.max(...F).toFixed(1)} m², im Mittel ${mittel.toFixed(1)} m² (Soll ${m2})`);
    assert.ok(F.every(f => Math.abs(f - m2) / m2 < 0.12), `${art}: Fläche`);
  }
  console.log('je Geschoss: ' + IDS.slice(1).map(id => Object.keys(SOLL).map(a => zimmer.filter(z => z.id === id && z.art === a).length).join(' + ')).join(' | '));
});

test('Eigentümersuite: Wohnraum, Schlafraum, Bad, Büro, Diele, eigener Aufzug ins Erdgeschoss', () => {
  assert.ok(eigen && eigen.id === `${EG}-og5` && zimmer.filter(z => z.o.tags.includes('eigentuemer')).length === 1, 'genau eine, ganz oben');
  const teil = n => ORTE[`${eigen.id}.suite-${n}`];
  for (const n of ['wohnraum', 'schlafraum', 'bad', 'buero', 'diele', 'aufzug']) assert.ok(teil(n)?.tags.includes('eigentuemer'), n);
  assert.ok(teil('schlafraum').spots.bett.length >= 5, 'Doppelbett und vier Kojen: Platz für fünf Rüthers');
  assert.ok(teil('bad').spots.dusche && teil('bad').spots.wc && teil('buero').spots.aussicht);
  assert.ok(teil('buero').spots.geraet.some(p => p[2] === 'leitstand') && teil('buero').spots.geraet.some(p => p[2] === 'parkmodell'));
  assert.equal(KARTEN[eigen.id].legend.O.enter, EG); assert.equal(KARTEN[EG].legend.O.enter, eigen.id);
  assert.deepEqual(wo(eigen.id, 'O'), wo(EG, 'O'), 'der Schacht steht senkrecht');
  assert.ok(ORTE[`${EG}.privatdiele`].tags.includes('eigentuemer'));
  console.log(`Eigentümersuite ${eigen.nr}: ${(raumVon(eigen).size * M2).toFixed(0)} m² Boden`);
});

test('Erdgeschoss: Bereiche und Stellen des Detailbuchs', () => {
  const B = n => { const o = ORTE[`${EG}.${n}`]; assert.ok(o, `Bereich ${n} fehlt`); return o; }, hat = (n, art, was, min = 1) => { const l = (B(n).spots[art] || []).filter(p => !was || p[2] === was); assert.ok(l.length >= min, `${n}: ${art} ${was || ''} ${l.length} statt ${min}`); return l.length; };
  hat('kontorhalle', 'geraet', 'stehpult', 3); hat('kontorhalle', 'geraet', 'seekarte'); hat('kontorhalle', 'geraet', 'schiffsmodell');
  hat('rezeption', 'personal', 'rezeption', 3); hat('rezeption', 'schalter', 'check-in', 3); hat('rezeption', 'schlange');
  hat('gepaeckraum', 'geraet', 'gepaeckregal', 2); hat('halle', 'aufzug', null, 5);
  hat('kueche', 'geraet', 'warenaufzug'); hat('kueche', 'geraet', 'herd'); hat('spuelkueche', 'geraet', 'spuele', 2); hat('kuehlzelle', 'geraet', 'kuehlschrank'); hat('muellschleuse', 'geraet', 'muellschleuse');
  hat('abholfenster', 'schalter', 'abholung'); hat('abholfenster', 'schlange');
  for (const i of [1, 2, 3]) { assert.ok(B(`separee-${i}`).tags.includes('einladung')); hat(`separee-${i}`, 'sitz', null, 3); }
  hat('hotelbar', 'personal', 'barkeeper', 2); hat('hotelbar', 'aussicht', null, 2); hat('hotelbar', 'regal', 'spirituosen', 3);
  const theke = hat('hotelbar', 'theke', null, 6), bar = hat('hotelbar', 'sitz', null, 12), sep = [1, 2, 3].reduce((n, i) => n + B(`separee-${i}`).spots.sitz.length, 0), terr = hat('terrasse', 'sitz', null, 14);
  console.log(`Sitzplätze: Hotelbar ${bar} an Tischen und ${theke} am Tresen, Séparées ${sep}, Terrasse ${terr}, Lobby und Rezeption ${B('lobby').spots.sitz.length + B('rezeption').spots.sitz.length}`);
  assert.ok(!orteVon(EG).some(([, o]) => /frühstück/i.test(o.name)), 'kein Frühstücksraum (Frühstück gibt es in den Cafés des Parks)');
});

test('hinter der Fassade: Personalflur, Wäscheschacht, Lastenaufzug, Etagenservice, Treppe zum Servicegang am Feld der JSON', () => {
  for (const id of IDS) {
    const E = ORTE[`${id}.etagenservice`], G = E.spots.geraet.map(p => p[2]);
    assert.ok(E.tags.includes('verboten') && G.includes('waescheschacht') && G.includes('lastenaufzug'), `${id}: Etagenservice`);
  }
  assert.ok(ORTE[`${EG}.personalflur`].tags.includes('verboten'));
  const gaenge = J.innen.servicegaenge.tueren.filter(t => { const m = /^out:(\d+),(\d+)$/.exec(t.fuehrt_nach); return m && +m[1] >= X0 && +m[1] <= X1 && +m[2] >= Y0 && +m[2] <= Y1 && t.name === 'Hafenhotel'; });
  assert.equal(gaenge.length, 1);
  const [ax, ay] = gaenge[0].fuehrt_nach.slice(4).split(',').map(Number), G = KARTEN[EG].legend.G;
  assert.deepEqual(wo(EG, 'G'), [ax - X0, ay - Y0], 'genau auf dem Feld der JSON');
  assert.equal(G.enter, 'park-gaenge'); assert.equal(G.name, 'Hafenhotel');
  assert.ok(ORTE[`${EG}.etagenservice`].spots.tuer.some(p => p[2] === 'park-gaenge'), 'im Personalbereich, nicht in der Halle');
});

test('Türen zwischen den Geschossen: jede hat eine Gegentür, Treppen und Aufzüge stehen übereinander', () => {
  for (const id of IDS) for (const [ch, D] of Object.entries(KARTEN[id].legend)) {
    assert.ok(wo(id, ch), `${id}: Tür ${ch} steht auf der Karte`);
    if (!D.enter.startsWith(EG)) continue;
    assert.ok(Object.values(KARTEN[D.enter].legend).some(q => q.enter === id), `${id}: ${D.name} hat drüben keine Gegentür`);
  }
  IDS.forEach((id, n) => {
    const L = KARTEN[id].legend;
    if (n) assert.equal(L.D.enter, IDS[n - 1]);
    if (n < 5) assert.equal(L.U.enter, IDS[n + 1]);
    assert.deepEqual('ABCEI'.split('').map(c => L[c].enter), IDS.filter(q => q !== id), `${id}: der Aufzug fährt in alle anderen Geschosse`);
    for (const c of 'ABCEIN') assert.deepEqual(wo(id, c), wo(EG, c), `Schacht ${c}`);
    // Ankunft: Der Rahmen nimmt die erste Tür der Legende, die zurücknennt. Zwischen Nachbargeschossen ist das die Treppe
    if (n) assert.equal(Object.keys(L).find(c => L[c].enter === IDS[n - 1]), 'D');
  });
});

test('Rettungswege: aus jedem Flur zwei getrennte Wege hinaus, ohne durch ein Zimmer zu gehen', () => {
  // Weg über den Flur (diagonal mit √2) bis in ein Treppenhaus oder an einen Ausgang; 35 m ist das übliche Höchstmaß bis zum Treppenraum
  const weg = (id, ziele, sperre) => {
    const d = new Map(ziele.map(([x, y]) => [k(x, y), 0])), q = ziele.map(p => [0, ...p]);
    while (q.length) {
      let i = 0; for (let j = 1; j < q.length; j++) if (q[j][0] < q[i][0]) i = j;
      const [e, x, y] = q.splice(i, 1)[0];
      if (e > d.get(k(x, y)) || sperre.has(k(x, y))) continue;
      for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) {
        if ((!a && !b) || !offen(feld(id, x + a, y + b)) || (a && b && !(offen(feld(id, x + a, y)) && offen(feld(id, x, y + b))))) continue;
        const n = e + Math.hypot(a, b), f = k(x + a, y + b);
        if (n < (d.get(f) ?? Infinity)) { d.set(f, n); q.push([n, x + a, y + b]); }
      }
    }
    return d;
  };
  let weitest = [0];
  for (const id of IDS) {
    const T = tuerfelder(id), L = KARTEN[id].legend, raus = Object.keys(L).filter(c => L[c].enter === 'back');
    assert.ok(raus.length >= 3, `${id}: ${raus.length} Ausgänge ins Freie`);
    const vonAusgang = raus.map(c => flut(id, wo(id, c), offen, T));
    for (const [oid, o] of orteVon(id).filter(([, q]) => ['flur', 'halle', 'lobby', 'bar'].includes(q.kind))) {
      const [x0, y0, x1, y1] = o.rect;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (vonAusgang[0].has(k(x, y))) assert.ok(vonAusgang.filter(d => d.has(k(x, y))).length >= 2, `${oid}: Feld ${x},${y}`);
    }
    const ziele = raus.map(c => wo(id, c));
    for (const [, o] of orteVon(id).filter(([, q]) => ['treppe', 'halle'].includes(q.kind))) for (let y = o.rect[1]; y <= o.rect[3]; y++) for (let x = o.rect[0]; x <= o.rect[2]; x++) if (offen(feld(id, x, y))) ziele.push([x, y]);
    const d = weg(id, ziele, T);
    for (const z of zimmer.filter(q => q.id === id)) {
      const m = (d.get(k(...z.tuer)) ?? Infinity) * FELD;
      if (m > weitest[0]) weitest = [m, z.oid];
      assert.ok(m <= 35, `${z.oid}: ${m.toFixed(0)} m bis zum nächsten Treppenhaus oder Ausgang`);
    }
    for (const c of raus.filter(q => q !== 'x')) assert.ok(orteVon(id).some(([, o]) => (o.spots.notausgang || []).length), `${id}: Notausgang ${c} ist als Stelle eingetragen`);
  }
  console.log(`längster Weg von einer Zimmertür bis zum nächsten Treppenhaus oder Ausgang: ${weitest[0].toFixed(0)} m (${weitest[1]})`);
});

test('jede Stelle grenzt an ein begehbares Feld, und in keinem Geschoss gibt es denselben Salon', () => {
  for (const id of IDS) for (const [oid, o] of orteVon(id)) for (const [art, liste] of Object.entries(o.spots)) for (const [x, y] of liste) {
    const a = Math.floor(x), b = Math.floor(y);
    assert.ok([-1, 0, 1].some(i => [-1, 0, 1].some(j => offen(feld(id, a + i, b + j)))), `${oid}: ${art} ${x},${y}`);
  }
  const salons = IDS.slice(1).map(id => ORTE[`${id}.salon`].name);
  assert.equal(new Set(salons).size, 5, salons.join(', '));
});
