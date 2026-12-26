// Ibiza-Welt, Korrektur „ansicht“ (26.12.2026), Figuren: Wechselt die Lage mitten im Weg, geht keiner durch die Wand; in der Stadt steht keiner auf der
// Fahrbahn; ein Ort, dessen Mitte ein Dach ist, hat seinen Treffpunkt. Eigene kleine Karten, damit die Prüfung nicht an der gebackenen Stadt hängt.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { lage, stelle, setWetter } from '../../js/ibiza/uhr.js';
import * as F from '../../js/ibiza/figuren.js';
import { allein } from './probe/allein.mjs';

// 60 × 30: links und rechts Pflaster, dazwischen ein Block von 21 × 21 Feldern (Mitte 30/12, elf Felder bis zum nächsten freien Feld); oben und unten
// führt ein Weg herum. Unten links ein Gehweg (Zeile 24) über drei Zeilen Fahrbahn, unten rechts nur Fahrbahn.
const zeile = y => [...Array(60)].map((_, x) => (x === 0 || x === 59 || y === 0 || y === 29 ? '#' : x >= 20 && x <= 40 && y >= 2 && y <= 22 ? '#' : y >= 25 && y <= 27 && (x <= 18 || x >= 42) ? '_' : '.')).join('');
const karte = { layouts: [{ map: [...Array(30)].map((_, y) => zeile(y)) }], legend: {} };
const ort = (map, rect, spots = {}) => ({ map, rect, name: 'Probe', kind: 'platz', tags: [], spots });
const ORTE = {
  'av-a': ort('stadt', [2, 12, 4, 12]), 'av-b': ort('stadt', [55, 12, 57, 12]), 'av-c': ort('stadt', [2, 3, 4, 3]),
  'av-gehweg': ort('stadt', [2, 24, 18, 27]), 'av-strasse': ort('stadt', [42, 25, 58, 27]), 'av-hotelweg': ort('out', [2, 24, 18, 27]),
  'av-burg': ort('stadt', [20, 2, 40, 22], { treff: [[19.5, 12.5]] }), 'av-dach': ort('stadt', [20, 2, 40, 22]), 'av-platz': ort('stadt', [2, 2, 18, 22], { treff: [[3.5, 3.5]] }),
};
allein();
K.setOrte(ORTE);
K.installPaket({ id: 'av', figuren: [
  { id: 'av-laeufer', name: 'Läufer', look: {}, n: 12, versatz: 0, tag: [{ von: '09:00', ort: 'av-a' }, { von: '12:00', ort: 'av-c', wenn: { wetter: 'regen' } }, { von: '12:00', ort: 'av-b' }] },
  { id: 'av-steher', name: 'Händler', look: {}, n: 40, tag: [{ von: '09:00', ort: 'av-gehweg' }] },
  { id: 'av-fahrer', name: 'Fahrer', look: {}, n: 6, tag: [{ von: '09:00', ort: 'av-strasse' }] },
  { id: 'av-gast', name: 'Gast', look: {}, n: 40, tag: [{ von: '09:00', ort: 'av-hotelweg' }] }] });
const T0 = Date.UTC(2027, 7, 3, 9, 0), KARTEN = { out: karte, stadt: karte }, W = F.baue(KARTEN, ORTE), G = W.N.G.stadt;
const um = (zeit, plus = 0) => { stelle({ versatz: 0 }); setWetter('schoen'); stelle({ zeit }, T0); return lage(T0 + plus, T0); };
const von = id => W.figs.filter(f => f.def.id === id);

test('Die Lage wechselt, während eine Figur unterwegs ist: Sie geht vom nächsten freien Feld weiter, nicht von der Luftlinie durch das Haus', () => {
  const alle = von('av-laeufer'); assert.equal(alle.length, 12);
  for (const fig of alle) F.stand(W, fig, um('12:00', 1000)); // der Weg von A nach B beginnt (um den Block herum)
  let geprueft = 0;
  for (const fig of alle) {
    const c = fig.c, mitte = (c.start + c.ende) / 2 - um('12:00').ms; assert.ok(c.legs.length === 1 && c.ende > c.start, 'unterwegs von A nach B');
    um('12:00'); setWetter('regen'); const L = lage(T0 + mitte, T0), p0 = F.stand(W, fig, L), n = fig.c; // Regen auf halbem Weg: Jetzt gilt der Eintrag für Regen
    assert.equal(n.e.ort, 'av-c'); assert.ok(n.von && n.von !== c.von && n.von !== c.ziel, 'sie geht von dort los, wo sie gerade ist');
    assert.ok(G.frei(n.von.zx, n.von.zy), `${fig.id}: Der neue Weg beginnt auf ${n.von.zx}/${n.von.zy} (${karte.layouts[0].map[n.von.zy][n.von.zx]})`);
    assert.ok(Math.max(Math.abs(n.von.zx - 30), Math.abs(n.von.zy - 12)) <= 12, 'und zwar nahe der Stelle, an der sie war (Mitte des Blocks: elf Felder bis zum Rand)');
    for (let ms = L.ms; ms < n.ende + 500; ms += 400) { const p = F.stand(W, fig, lage(T0 + mitte + ms - L.ms, T0)); assert.ok(p && G.frei(p.x, p.y), `${fig.id}: steht bei ${p?.x.toFixed(1)}/${p?.y.toFixed(1)} in der Wand`); geprueft++; }
    assert.ok(p0);
  }
  assert.ok(geprueft > 200, `${geprueft} Proben`);
  setWetter('schoen');
});

test('Herumstehen in der Stadt: nicht auf der Fahrbahn, solange der Ort Gehweg hat; im Hotel bleibt jede Stelle, wo sie war', () => {
  const L = um('10:00'), feld = p => karte.layouts[0].map[Math.floor(p.y)][Math.floor(p.x)], steht = id => von(id).map(f => F.stand(W, f, L));
  const haendler = steht('av-steher'); assert.equal(haendler.length, 40);
  for (const p of haendler) assert.equal(feld(p), '.', `Händler auf ${p.x}/${p.y}`);
  assert.ok(new Set(haendler.map(p => `${p.x},${p.y}`)).size >= 10, 'verteilt über den Gehweg');
  for (const p of steht('av-fahrer')) assert.equal(feld(p), '_', 'ein Ort, der nur Fahrbahn hat, bleibt besetzt');
  const gaeste = steht('av-gast'); // dieselbe Fläche auf der Karte des Resorts: dort ist „_“ ein Weg wie jeder andere
  assert.ok(gaeste.filter(p => feld(p) === '_').length >= 20, `${gaeste.filter(p => feld(p) === '_').length} von 40`);
});

test('Ort ohne Platz: Ist die Mitte ein Dach und ringsum nichts begehbar, gilt der Treffpunkt des Orts; sonst bleibt es bei der Mitte', () => {
  assert.ok(!G.frei(30, 12) && !G.frei(...F.naheFrei(G, 30, 12, 8)), 'von der Mitte der Burg aus findet versetze nichts');
  assert.deepEqual(F.stelleVon({ ort: 'av-burg' }, ORTE, W.N), { karte: 'stadt', x: 19.5, y: 12.5 });
  assert.deepEqual(F.stelleVon({ ort: 'av-burg' }, ORTE), { karte: 'stadt', x: 19.5, y: 12.5 }, 'auch so, wie die Welt fragt (ohne Netz: das der gebauten Welt)');
  assert.deepEqual(F.stelleVon({ ort: 'av-dach' }, ORTE), { karte: 'stadt', x: 30.5, y: 12.5 }, 'ohne Treffpunkt: wie bisher');
  assert.deepEqual(F.stelleVon({ ort: 'av-platz' }, ORTE), { karte: 'stadt', x: 10.5, y: 12.5 }, 'Mitte begehbar: die Mitte, nicht der Treffpunkt');
  assert.deepEqual(F.stelleVon({ ort: 'av-burg' }, { ...ORTE }), { karte: 'stadt', x: 30.5, y: 12.5 }, 'ein Verzeichnis ohne gebaute Welt: wie bisher');
  assert.deepEqual(F.stelleVon({ ort: 'av-burg', platz: 'treff' }, ORTE), { karte: 'stadt', x: 19.5, y: 12.5 });
});
