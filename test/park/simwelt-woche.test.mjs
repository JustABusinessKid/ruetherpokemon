// Park-Welt: Der echte Verbund läuft sieben Urlaubstage in der echten Welt (Laufzeit, Pakete und Karten der Testhilfe), Minute für Minute, und übersteht alles, was am Handy
// geschieht: Umschalten mitten am Tag, Speichern und Laden, Schlaf, eine Woche Pause, eine zurückgestellte Uhr. Nach jeder Stunde wird der ganze Stand geprüft.
// Begonnen wird an einem Regentag: Das Wetter der Welt folgt der echten Uhr, sieben Urlaubstage sind rund zwölf Stunden, und Schauer gibt es zwischen 9 und 20 Uhr.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { cleanStand } from '../../js/ibiza/kern.js';
import { showers } from '../../js/quest/ibiza-weather.js';
import { simulation, REIHENFOLGE } from '../../js/park/sim/index.js';
import { park, modus, parkzeit, setSimulation, MODUS } from '../../js/park/simwelt.js';

const REGENTAG = new Date(2027, 1, 22, 8).getTime(); assert.equal(showers(Math.floor(Date.UTC(2027, 1, 22) / 86_400_000)).length, 2, 'am 22.2. ziehen zwei Schauer durch, um 9:42 und um 17 Uhr');
const kopie = x => JSON.parse(JSON.stringify(x)), z = T => T.e.save.pakete.sim;
/** Erste Zahl im Baum, die keine ist (JSON.stringify machte aus NaN still ein null), als Pfad; dazu alles, was in JSON verloren ginge. */
function kaputt(v, pfad = 'stand') {
  if (typeof v === 'number') return Number.isFinite(v) ? null : `${pfad} = ${v}`;
  if (v === undefined || typeof v === 'function') return `${pfad} ist ${typeof v}`;
  if (v && typeof v === 'object') for (const k of Object.keys(v)) { const f = kaputt(v[k], `${pfad}.${k}`); if (f) return f; }
  return null;
}

for (const start of ['casual', 'simulation']) test(`Sieben Urlaubstage in der echten Welt, begonnen in ${start}: kein Verstoß, kein NaN, Tag und Minute immer gültig`, t => {
  let ende = null, takte = 0, fern = 0; const andere = start === 'casual' ? 'simulation' : 'casual';
  // Zwischen Brücke und Verbund: Jeder Takt hält den Zeitvertrag (docs/park/sim.md), keiner rechnet hinter das schon Gerechnete zurück
  setSimulation(ctx => { const S = simulation(ctx); return { ...S, tick(p) {
    const ab = (p.tag - 1) * 1440 + p.minute; takte++; if (p.dt > 1) fern++;
    assert.ok(Number.isInteger(p.tag) && p.tag >= 1 && Number.isInteger(p.minute) && p.minute >= 0 && p.minute < 1440 && p.dt >= 1 && p.dt <= 60 && (ende === null || ab >= ende), `${JSON.stringify(p)}, gerechnet war bis ${ende}`);
    ende = ab + p.dt; return S.tick(p);
  } }; });
  try {
    const T = testWelt({ wetter: null, t: REGENTAG }), nass = { regen: 0, gewitter: 0, frei: 0 }; let blitz = null; T.view(undefined, undefined, undefined, 3); T.e.save.flags[MODUS] = start; T.welt.stelle({ zeit: '05:30' });
    const k = () => T.welt.kontext(), S = () => park(k());
    const pruefe = was => {
      const p = parkzeit(T.welt.lage, z(T).tag0), wo = `${was}, Tag ${p.tag} ${Math.floor(p.minute / 60)}:${p.minute % 60}`;
      assert.ok(p.tag >= 1 && p.minute >= 0 && p.minute < 1440, wo); assert.equal(z(T).bis, (p.tag - 1) * 1440 + p.minute + 1, `${wo}: bis hierher gerechnet`); assert.equal((p.tag - 1) % 7, (T.welt.lage.wt + (T.welt.lage.min >= 1440)) % 7, `${wo}: Wochentag`);
      assert.deepEqual(S().pruefe(), [], wo); assert.equal(kaputt(z(T)), null, wo); for (const m of REIHENFOLGE) assert.equal(kaputt(kopie(S().lies(m)), m), null, wo);
      for (const e of z(T).log) assert.ok(e.tag >= 1 && Number.isInteger(e.minute) && e.minute >= 0 && e.minute < 1440, JSON.stringify(e));
      assert.equal(S().lies('leitung').tag, p.tag, wo); assert.equal(S().lies('leitung').modus, modus(k()), wo);
    };
    // Gewittert es, läuft der Ablauf der Zentrale, und im Freien fährt nichts; frei gibt sie erst 30 Minuten nach dem letzten Blitz der Welt
    const himmel = () => {
      const w = T.welt.lage.wetter, jetzt = z(T).bis, a = S().lies('sicherheit').ablaeufe.find(x => x.art === 'gewitter'); if (w.regen) nass.regen++;
      if (w.gewitter) { nass.gewitter++; assert.ok(a, `Tag ${T.welt.lage.tag} ${T.welt.lage.zeit}: Es blitzt, und die Zentrale weiß nichts davon`); if (blitz === jetzt - 1) assert.deepEqual(Object.values(S().lies('bahnen').fahrgeschaefte).filter(f => f.aussen && f.status === 'offen').map(f => f.name), [], T.welt.lage.zeit); blitz = jetzt; }
      else if (a && ['freigabe', 'anlauf', 'abschluss'].includes(a.schritt)) { nass.frei++; assert.ok(jetzt - blitz >= 30, `${T.welt.lage.zeit}: ${a.schritt} ${jetzt - blitz} Minuten nach dem letzten Blitz`); }
    };
    const minuten = n => { for (let i = 0; i < n; i++) { T.vor(1); himmel(); if (Math.floor(T.welt.lage.min) % 60 === 0) pruefe('Alltag'); } }, bis = uhr => { const ziel = uhr * 60, l = () => Math.floor(T.welt.lage.min); while (l() < ziel) minuten(1); };
    const laden = () => { const vorher = z(T).stand; T.e.save = cleanStand(kopie(T.e.save)); assert.deepEqual(z(T).stand, kopie(vorher)); }, gaeste = [];
    T.vor(1); pruefe('erster Besuch'); assert.ok(takte < 330 && fern >= 8, 'der Morgen in groben Schritten');
    for (let tag = 1; tag <= 7; tag++) {
      bis(11); T.e.save.flags[MODUS] = tag % 2 ? andere : start; // jeden Tag einmal umschalten, zu wechselnder Stunde
      bis(12 + tag % 4); T.vor(0.4); laden(); minuten(1); pruefe('geladen'); gaeste.push(S().lies('gaeste').imPark);
      if (tag === 3) S().befehl('sicherheit', { art: 'ausloesen', ablauf: 'strom' });
      if (tag === 4) { S().befehl('sicherheit', { art: 'ausloesen', ablauf: 'raeumung', echt: true }); minuten(9); laden(); }
      if (tag % 2) { bis(23); const heute = T.welt.lage.tag; T.welt.zu(); T.welt.tun({ wirkung: { schlafe: true } }); assert.equal(T.welt.lage.tag, heute + 1, 'geschlafen bis zum Morgen'); assert.equal(Math.floor(T.welt.lage.min), 330); pruefe('ausgeschlafen'); }
      else { bis(28.9); minuten(8); assert.ok(T.welt.lage.min < 400); } // durchgemacht: über 05:00 hinweg
    }
    assert.ok(nass.regen > 60 && nass.gewitter > 60 && nass.frei > 0, `es hat geregnet und geblitzt, und danach ging es weiter: ${JSON.stringify(nass)}`);
    assert.ok(Math.min(...gaeste) > 1500, `mittags sind Gäste da: ${gaeste}`);
    // Eine Woche Pause: der angefangene Tag zu Ende, dann der heutige ab 0 Uhr
    bis(14); laden(); const vor = takte, tagVor = parkzeit(T.welt.lage, z(T).tag0).tag; T.vor(1410 * 7); pruefe('eine Woche weg'); assert.ok(parkzeit(T.welt.lage, z(T).tag0).tag >= tagVor + 5, 'der Vorsprung aus den Nächten verfällt in der Pause');
    assert.ok(takte - vor < 520, `${takte - vor} Takte für die Rückkehr`); minuten(120);
    // Uhr zurück: drei Tage, dann zehn Minuten
    ende = null; const n = S().lies('leitung').tag; T.e.t -= 3 * 1410 * 5000; T.vor(1); T.vor(1); pruefe('drei Tage zurück'); assert.ok(S().lies('leitung').tag >= n, 'der Park läuft vorwärts'); minuten(120);
    const da = z(T).bis; T.e.t -= 10 * 5000; T.vor(2); assert.equal(z(T).bis, da, 'zehn Minuten zurück: er wartet'); minuten(12); pruefe('eingeholt');
    laden(); minuten(3); pruefe('am Ende');
    const kB = JSON.stringify(z(T)).length / 1000; assert.ok(kB < 200, `${kB} kB`); // docs/park/welt.md, „Kosten am Handy“
    t.diagnostic(`${takte} Takte, davon ${fern} grobe; Gäste mittags ${gaeste.join(', ')}; Regen ${nass.regen}, Gewitter ${nass.gewitter} Minuten; Spielstand ${kB.toFixed(0)} kB`);
  } finally { setSimulation(); }
});
