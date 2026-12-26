// Ibiza-Welt, Paket „wetten“: Bauhilfen für wetten-*.test.mjs. Alles geht durch die Laufzeit: hingehen, ansprechen, wählen, Uhr laufen lassen.
// Die Weltuhr gehört allen Welten eines Laufs gemeinsam: Wer eine zweite Welt aufmacht, stellt die erste mit. Also nacheinander spielen, nie abwechselnd.
import assert from 'node:assert/strict';
import { REG, WT, installiere } from '../../js/ibiza/index.js';
import wetten from '../../js/ibiza/wetten/index.js';
import { programm } from '../../js/ibiza/wetten/welt.js';
import { RAUM } from '../../js/ibiza/wetten/stand.js';
import { ENG_NR, ENG_FLUR } from '../../js/ibiza/wetten/schieben.js';
import { stellen } from '../../js/ibiza/kern.js';
import { ohneZufall, testWelt } from './hilfe.mjs';

if (!REG.pakete.has('wetten')) installiere(wetten); // bis die Paketliste des Rahmens die Zeile hat
ohneZufall(); // gewöhnliche Tage: kein Stromausfall, kein Alarm, kein Sturm
// mit: '<wette>' = ein Tag, an dem diese Wette an der Tafel steht (die Tafel wechselt täglich; der Wochentag gilt dann nicht)
// der Flur vor dem Zimmer der Engländer (wo sie wohnen, sagt das Paket einbruch): spiel({ ...ENG }) oder S.geh(ENG.x, ENG.y, ENG.karte)
export const ENG = (([x, y]) => ({ karte: ENG_FLUR.split('.')[0], x: Math.floor(x), y: Math.floor(y) - 1, nr: ENG_NR }))(stellen(ENG_FLUR, 'zimmertuer', ENG_NR)[0]);
const DRIN = new Set(['wetten-tomeu', 'wetten-tafel', 'wetten-kasse', 'wetten-fernseher']);
export function spiel({ karte = 'out', x = 70, y = 89, zeit = '09:00', tag = 'di', mit = null, ...o } = {}) {
  const T = testWelt({ sats: 5000, rng: () => 0.1, ...o });
  T.v = T.view(karte, x + 0.5, y + 0.5); T.welt.stelle({ zeit, tag }); T.welt.takt(16);
  for (let i = 0; mit && i < 30 && !programm(T.welt.lage.tag).some(W => W.id === mit); i++) { T.welt.stelle({ tag: WT[(T.welt.lage.wt + 1) % 7] }); T.welt.takt(16); }
  const zu = () => { if (T.welt.blatt) T.welt.zu(); };
  const S = { T, zu, karte, get p() { return T.welt.stand.pakete.wetten; }, get s() { return T.welt.stand; }, get min() { return T.welt.lage.min; }, get tag() { return T.welt.lage.tag; }, get blatt() { return T.welt.blatt; }, get gesagt() { return T.e.gesagt.join('\n'); }, get sats() { return T.e.sats; },
    k: () => T.welt.kontext(),
    geh(a, b, k = 'out') { zu(); if (k !== S.karte) { T.v = T.view(k, a + 0.5, b + 0.5); S.karte = k; } T.v.u.x = a + 0.5; T.v.u.y = b + 0.5; T.welt.takt(16); },
    drin(id) { if (RAUM && DRIN.has(id) && S.karte !== 'hinterzimmer') S.geh(9, 8, 'hinterzimmer'); else if (!RAUM && id === 'wetten-tomeu' && S.karte !== 'out') S.geh(70, 89); }, // Tomeu, Tafel und Kasse stehen im Hinterzimmer, sobald es die Karte gibt
    punkt(id) { zu(); S.drin(id); T.welt.punkt(id); return T.welt.blatt; },
    sprich(id) { zu(); S.drin(id); T.welt.sprich(id); assert.ok(T.welt.blatt, `${id} ist nicht da`); return T.welt.blatt; },
    rede(q) { zu(); T.welt.tun({ rede: q }); return T.welt.blatt; }, // Gespräch einer Figur, die gerade woanders steht
    figur(id) { return S.rede({ id, name: REG.figuren.get(id).name, rede: T.welt.figuren.figs.find(f => f.def.id === id).def.rede }); },
    texte: () => (T.welt.blatt?.wahl || []).map(q => q.text).join(' | '),
    opt: re => (T.welt.blatt?.wahl || []).find(q => re.test(q.text)),
    waehle(re) { const q = S.opt(re); assert.ok(q, `${re} fehlt in: ${S.texte()}`); assert.ok(!q.aus, `${q.text}: ${q.grund}`); T.welt.waehle(T.welt.blatt.wahl.indexOf(q)); return T.welt.blatt; },
    vor(n) { zu(); for (let i = 0; i < n; i++) T.vor(1); },
    bis(zeit) { zu(); T.welt.stelle({ zeit }); T.vor(1); T.vor(1); },
    auf(zeit) { zu(); T.welt.stelle({ zeit }); T.welt.takt(16); }, // genau diese Minute, ohne weiterzulaufen
    hm: min => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`,
    morgen(zeit = '05:40') { zu(); T.vor(Math.ceil(1740 - S.min) + 1); T.vor(1); if (zeit) { T.welt.stelle({ zeit }); T.vor(1); } },
    // bei Tomeu auf eine Seite setzen: Wette (Name auf der Tafel), Seite (Text der Option)
    setze(wette, seite, einsatz = 100) { S.sprich('wetten-tomeu'); S.waehle(/Die Tafel/); S.waehle(wette); while (S.p.einsatz !== einsatz) S.waehle(/Einsatz ändern/); S.waehle(seite); const t = S.blatt.text; S.zu(); return t; },
  };
  return S;
}
