// Ibiza-Welt, Paket „hafen“: Jede Figur, jeder Punkt, jede Karte, jede Aktivität geht einmal durch die Laufzeit (da sein, ansprechen, öffnen, starten).
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, WT, starte } from '../../js/ibiza/index.js';
import { hafen, geh, zu, steht, sprich, ortVon, stelleZeit, H } from './hafen-hilfe.mjs';

const meine = reg => [...reg.values()].filter(x => x.paket === 'hafen');
const ZEITEN = ['05:40', '06:45', '07:30', '08:35', '10:30', '12:15', '13:40', '15:30', '17:30', '19:15', '20:45', '21:30', '23:00', '01:00', '03:30'];

test('Jede Figur des Hafens ist an einem Mittwoch (Kreuzfahrttag) irgendwann da, steht auf einem begehbaren Feld und lässt sich ansprechen', () => {
  const T = hafen({ tag: 'mi', zeit: '05:40' }), offen = new Set(meine(REG.figuren).map(f => f.id)), G = T.welt.figuren.N.G;
  for (const zeit of ZEITEN) {
    stelleZeit(T, zeit);
    for (const id of [...offen]) { const p = steht(T, id); if (!p) continue; assert.ok(G[p.karte], `${id}: Karte ${p.karte}`); const b = sprich(T, id); assert.ok(b.text || b.wahl?.length, `${id} sagt etwas`); zu(T); offen.delete(id); }
  }
  assert.deepEqual([...offen], [], 'alle Figuren waren da');
});

test('Jeder Punkt öffnet etwas, jede Karte hat Posten, jede Aktivität lässt sich unter ihrer Bedingung starten', () => {
  const T = hafen({ tag: 'mi', zeit: '21:30' });
  T.welt.stelle({ gib: { [H('lieferkiste')]: 1 } });
  for (const p of meine(REG.punkte)) {
    if (p.passiv) continue;
    const s = ortVon(p.id); assert.ok(s, `${p.id}: Stelle`);
    if (p.wenn) continue; // bedingte Punkte prüfen die anderen Dateien unter ihrer Bedingung
    geh(T, s.karte, s.x, s.y); T.welt.punkt(p.id); assert.ok(T.welt.blatt || T.welt.akt, `${p.id} öffnet etwas: ${T.e.gesagt.slice(-1)}`); if (T.welt.akt) T.welt.abbruch?.(); zu(T);
  }
  for (const K of meine(REG.karten)) assert.ok(K.posten.length >= 4 && K.posten.every(q => q.wirkung), K.id);
  assert.deepEqual(meine(REG.aktivitaeten).map(a => a.id).sort(), ['angeln', 'anstehen', 'ausfahrt', 'gucken', 'molesitzen', 'netze', 'stufen', 'whirlpool'].map(H).sort());
  assert.ok(meine(REG.ereignisse).length >= 5 && meine(REG.wachen).length === 3 && meine(REG.fahrzeuge).length === 1);
});

test('Die Sammlung „Hafen“: jeder Eintrag hat eine Stelle im Paket, die ihn vergibt', async () => {
  const S = REG.sammlungen.get(H('album')), fs = await import('node:fs'), quelle = ['yachten', 'bord', 'fischer', 'faehre', 'wasser', 'hilfe'].map(f => fs.readFileSync(new URL(`../../js/ibiza/hafen/${f}.js`, import.meta.url), 'utf8')).join('\n');
  assert.ok(S.eintraege.length >= 45);
  for (const e of S.eintraege) { const kurz = e.id.replace('hafen-a-', ''); assert.ok(quelle.includes(`klebe('${kurz}')`) || quelle.includes('klebe(`treib-${id}`)') && kurz.startsWith('treib-'), `Eintrag ${kurz} wird vergeben`); assert.ok(e.hinweis, `${kurz}: Hinweis`); }
  for (const m of quelle.matchAll(/klebe\('([a-z0-9-]+)'\)/g)) assert.ok(S.eintraege.some(e => e.id === H(`a-${m[1]}`)), `klebe('${m[1]}') steht in der Sammlung`);
});
