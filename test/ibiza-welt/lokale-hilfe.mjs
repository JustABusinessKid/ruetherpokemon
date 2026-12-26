// Ibiza-Welt, Paket „lokale“: Bauhilfen für lokale-*.test.mjs. Alles geht durch die Laufzeit: hingehen, antippen, wählen, bestellen, Uhr laufen lassen.
// Die Weltuhr gehört allen Welten eines Laufs gemeinsam: nacheinander spielen, nie zwei Welten abwechselnd.
import assert from 'node:assert/strict';
import { REG, ORTE, installiere, stellen } from '../../js/ibiza/index.js';
import lokale from '../../js/ibiza/lokale/index.js';
import { ohneZufall, testWelt } from './hilfe.mjs';

if (!REG.pakete.has('lokale')) installiere(lokale); // bis die Paketliste des Rahmens die Zeile hat
ohneZufall(); // gewöhnliche Tage: kein Stromausfall, kein Alarm, kein Sturm
export const ORT = nn => `stadt.lokal-${nn}`;
// spiel({ ort, platz, zeit, tag, n, team, sats, rng }) → Welt mit der Gruppe an dieser Stelle der Stadt
export function spiel({ ort = 'stadt.anleger', platz = 'treff', zeit = '13:30', tag = 'di', n = 3, ...o } = {}) {
  const T = testWelt({ sats: 20_000, rng: () => 0.1, ...o });
  const stelle = (o, p = 'treff', i = 0) => { const l = stellen(o, p); assert.ok(l.length, `${o} hat keine Stelle ${p}`); return l[Math.min(i, l.length - 1)]; };
  const [x0, y0] = stelle(ort, platz);
  T.v = T.view(ORTE[ort].map, x0, y0, n); T.welt.stelle({ zeit, tag }); T.welt.takt(16);
  const zu = () => { if (T.welt.blatt) T.welt.zu(); };
  const S = { T, zu, karte: ORTE[ort].map, get s() { return T.welt.stand; }, get p() { return T.welt.stand.pakete.lokale || { zettel: {} }; }, get blatt() { return T.welt.blatt; }, get sats() { return T.e.sats; }, get min() { return T.welt.lage.min; }, get gesagt() { return T.e.gesagt.join('\n'); },
    k: () => T.welt.kontext(), flag: f => T.welt.stand.flags[f], zettel: nn => (T.welt.stand.pakete.lokale?.zettel[nn] || []), summe: nn => S.zettel(nn).reduce((a, p) => a + p[1], 0),
    wert: (g, wer = T.welt.stand.wer) => T.welt.kontext().wert?.(g) ?? T.welt.stand.werte?.[g],
    // an eine Stelle gehen (wechselt die Karte, wenn der Ort auf einer anderen liegt)
    geh(o, p = 'treff', i = 0) { zu(); const [x, y] = stelle(o, p, i), m = ORTE[o].map; if (m !== S.karte) { T.v = T.view(m, x, y, n); S.karte = m; } for (const u of T.v.st.units) { u.x = x; u.y = y; u.path = []; } T.welt.takt(16); },
    um(zeit, tg) { zu(); T.welt.stelle({ zeit, ...(tg && { tag: tg }) }); T.welt.takt(16); },
    punkt(id) { zu(); T.welt.punkt(id); return T.welt.blatt; },
    sprich(id) { zu(); T.welt.sprich(id); assert.ok(T.welt.blatt, `${id} ist nicht da`); return T.welt.blatt; },
    texte: () => (T.welt.blatt?.wahl || []).map(q => `${q.text}${q.aus ? ' (aus)' : ''}`).join(' | '),
    opt: re => (T.welt.blatt?.wahl || []).find(q => re.test(q.text)),
    waehle(re) { const q = S.opt(re); assert.ok(q, `${re} fehlt in: ${S.texte()}`); assert.ok(!q.aus, `${q.text}: ${q.grund}`); T.welt.waehle(T.welt.blatt.wahl.indexOf(q)); return T.welt.blatt; },
    laufe(ms, schritt = 250) { for (let t = 0; t < ms; t += schritt) { T.e.t += schritt; T.welt.takt(schritt); } },
    // am Tisch oder an der Theke: Karte öffnen (Blatt „karte“), Posten bestellen und warten, bis serviert und aufgegessen ist
    posten: () => (T.welt.blatt?.art === 'karte' ? T.welt.blatt.posten : []),
    bestelle(re) { assert.equal(T.welt.blatt?.art, 'karte', `keine Karte offen (${T.welt.blatt?.art}: ${T.welt.blatt?.text || ''})`); const q = S.posten().find(x => re.test(x.id) || re.test(x.name)); assert.ok(q, `${re} steht nicht auf der Karte: ${S.posten().map(x => x.id).join(', ')}`); assert.ok(!q.aus, `${q.name}: ${q.grund}`);
      T.welt.bestelle(q.id); for (let i = 0; i < 400 && T.welt.blatt?.art === 'warte'; i++) S.laufe(250); assert.equal(T.welt.blatt?.art, 'karte', 'serviert'); S.laufe(300, 100); for (let i = 0; i < 400 && T.welt.raffer > 1; i++) S.laufe(250); S.laufe(100, 100); return q; }, // danach läuft die Zeit zum Essen im Zeitraffer ab
    vor(minuten) { zu(); for (let i = 0; i < minuten; i++) T.vor(1); },
    morgen(zeit = '09:00') { zu(); T.vor(Math.ceil(1740 - S.min) + 1); T.vor(1); T.welt.stelle({ zeit }); T.vor(1); },
  };
  return S;
}
