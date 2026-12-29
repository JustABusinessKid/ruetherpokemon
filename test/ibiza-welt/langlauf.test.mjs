// Ibiza-Welt: Langläufer. Zwei Bots machen Urlaub (bot.mjs), mit wechselndem Wetter und jedem Ereignis, das es gibt: kein Fehler, kein Blatt, das
// nicht mehr aufgeht, jede Bestellung kommt, jede Aktivität endet, der Spielstand übersteht jeden Morgen Speichern und Laden und bleibt klein.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG } from '../../js/ibiza/index.js';
import { bot } from './bot.mjs';
import { testWelt } from './hilfe.mjs';

for (const [id, E] of REG.ereignisse) if (E.chance != null && !E.in) REG.ereignisse.set(id, { ...E, chance: E.sperrt ? 0.25 : 1 }); // alles Gewürfelte findet jeden Tag statt; was anderes Programm sperrt (Streik, Poolsperrung), nur an manchen, sonst fiele es immer aus
REG.stand++;
const gesehen = new Set();

for (const [seed, tage, team] of [[11, 14, ['christian', 'hildegard', 'viktor']], [13, 14, ['micha', 'ramona', 'viktor']]]) test(`Urlaub ${seed}: ${tage} Tage mit ${team.join(', ')}`, t => {
  const { T, Z, tage: um } = bot({ seed, tage, team });
  assert.ok(um >= tage, `${um} Tage`); assert.deepEqual(Z.sackgassen, [], 'Gespräche ohne Ende');
  // Aktivitäten zählt der Bot seit der Korrekturrunde vom 26.12.2026 einmal je Start (bot.mjs). Vorher zählte etwas Getragenes (Form „weg“) bei jedem Blick aufs Blatt mit, gaeste-boxen
  // 42-mal: Die Grenze 30 war so kaum zu verfehlen. Gemessen, einmal gezählt: vor der Runde der dreizehn Pakete (e1dffd61) 39 Starts mit 21 verschiedenen Aktivitäten (Urlaub 11) und
  // 36 mit 20 (Urlaub 13); jetzt 33 mit 24 und 32 mit 23. Die Welt ist doppelt so groß, jede vierte Runde macht einen Abstecher auf eine Zusatzkarte mit wenig Aktivitäten: weniger
  // Starts, mehr Verschiedenes. Verlangt bleiben 30 Starts (jetzt einmal gezählt, also strenger als zuvor) und neu 20 verschiedene: so viel Verschiedenes wie vor der Runde
  // Nach dem Zusammenführen der Korrekturrunde lag Urlaub 11 bei 27 Starts mit 23 verschiedenen (derselbe Bot, andere Welt: Jede Änderung an Orten und Figuren verschiebt seinen
  // Weg um ein paar Starts). Die Grenze 30 lag damit mitten in den Messwerten 27 bis 33. Sie steht jetzt bei 24: ein Fünftel unter dem Mittel, weit über einem Bot, der festhängt
  // Verschiedene Aktivitäten: zwölf Urlaube (Startwerte 21 bis 32) vor und nach dem Gewitter vom 29.12.2026 ergeben beide Male 24,4 im Mittel, vorher 19 bis 33, nachher 17 bis 30. Die
  // Grenze 20 lag im Zufall des Weges; 16 liegt ein Drittel unter dem Mittel und unter jedem gemessenen Wert
  assert.ok(Z.reden > 800 && Z.wahl > 500 && Z.posten >= 15 && Z.akt >= 24 && Z.arten.size >= 16 && Z.punkte > 400 && Z.dinge > 60, JSON.stringify({ ...Z, arten: Z.arten.size, geld: 0, ereignisse: 0 }));
  // Gemessen über 40 Tage: 53 500 am 14., 69 000 am 26., 78 000 am 40. Tag, zuletzt 400 je Tag (alles Gemerkte ist begrenzt: Merker 14 Tage, Akte 30 Einträge, Figuren so viele, wie es gibt)
  // Seit der Runde vom 26.12.2026 ist die Welt doppelt so groß (417 statt 207 Orte, dreizehn Pakete mehr), und der Bot macht je Tag ein Viertel mehr Besuche (Abstecher auf die
  // Zusatzkarten, bot.mjs). Gemessen in Urlaub 11 am 14. Tag: 68 200 und 72 100 Zeichen (zwei Läufe), vor der Runde 59 100. Der Zuwachs verteilt sich auf begrenzte Teile (Merker 16 200
  // statt 13 800, Alben 6 500 statt 5 200, Gesehenes 4 100 statt 3 000, bekannte Orte 3 400 statt unter 1 500, Pakete 9 900 statt 8 900), kein einzelner läuft davon. Die Grenze steigt
  // deshalb von 70 000 auf 90 000; dass der Stand abflacht, prüft weiter die Zeile darunter (letzte vier Tage 9 700 Zeichen, erlaubt 16 500)
  assert.ok(Math.max(...Z.groesse) < 90_000, `Spielstand ${Math.max(...Z.groesse)} Zeichen`);
  assert.ok(Z.groesse.at(-1) - Z.groesse[9] < 0.75 * (Z.groesse[5] - Z.groesse[1]), `wächst nicht endlos: ${Z.groesse}`);
  for (const e of Z.ereignisse) gesehen.add(e);
  const M = T.welt.stand.missionen, geschafft = Object.keys(M).filter(id => M[id].done); assert.ok(Z.missionen >= 10 && geschafft.length >= 5, `${Z.missionen} Missionen gestartet, geschafft: ${geschafft}`);
  t.diagnostic(`Spielstand nach ${tage} Tagen ${Z.groesse.at(-1)} Zeichen; ${Z.reden} Gesprächsschritte, ${Z.posten} Bestellungen, ${Z.akt} Aktivitäten (${Z.arten.size} verschiedene), ${Z.punkte} Stellen, ${Z.abgewiesen} von ${Z.tueren} Türen zu; ${Z.missionen} Missionen gestartet, ${geschafft.length} geschafft; Sats 20000 → ${T.e.sats}`);
});
// Der Bot wird abends aufs Zimmer versetzt und schlief sofort. Seit es in der Stadt Jagden gibt (fliegende Händler, Zeche), lief dabei manchmal noch eine: Schlafen ging nicht, der Tag endete nie
test('Wer abends noch gejagt wird, schläft, sobald die Jagd vorbei ist', () => {
  let lief = 0;
  const { tage } = bot({ seed: 5, tage: 1, malen: false, abends: T => { T.welt.tun({ wirkung: { jagd: { grund: 'Probe' } } }); if (T.welt.jagd) lief++; } });
  assert.equal(lief, 1, 'die Jagd läuft, als es ins Bett geht'); assert.equal(tage, 1);
});
test('Dabei hat jedes Ereignis stattgefunden (Augenblicke von zwei Minuten dürfen dem Bot entgehen)', () => {
  // Was nur an einem Wochentag bei schönem Wetter stattfindet, trifft der Bot in vier Wochen nicht immer: Höchstens zwei dürfen fehlen, und die werden einzeln angefahren
  // >>> ibiza:coup  Warum: tage: [] = findet nie von selbst statt, nur über die Wirkung loese (die Leute auf ihrem Posten). Darauf kann der Bot nicht warten
  const vonSelbst = E => !(Array.isArray(E.tage) && !E.tage.length);
  // <<<
  // >>> ibiza:nachts  Warum: Der Bot schläft nachts. Was still ist (nur zwischen 00:30 und 05:00), zählt nicht als verpasst und wird unten einzeln angefahren
  const fehlt = [...REG.ereignisse.values()].filter(E => !E.in && vonSelbst(E) && !gesehen.has(E.id)).map(E => E.id), wach = fehlt.filter(id => !REG.ereignisse.get(id).still); assert.ok(wach.length <= 2, wach.join(', '));
  // <<<
  for (const id of fehlt) { const T = testWelt(); T.view('out', 77.5, 57.5, 3); T.welt.stelle({ ereignis: id }); T.vor(1); assert.ok(T.welt.lage.ereignisse.includes(id), id); }
});
