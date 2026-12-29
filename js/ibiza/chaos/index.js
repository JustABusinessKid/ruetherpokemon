// Ibiza-Welt, Paket „chaos“ (Punkte 18, 22): Katastrophen selbst auslösen, Unwetter als Spielplatz. Bausteine und Kennungen: docs/ibiza-welt.md, Übergabe: docs/ibiza/chaos.md.
// hebel.js (zehn Auslöser) · kette.js (Strom, Küche, Durst, Bier, Aufstand) · sturm.js (Sturm, Schirmflug) · flut.js (Tablett, Boote) · strandgut.js · folgen.js (Tag danach, Sammlungen)
// · stand.js (Spielstand, Bremse). Das Bild dazu: ../bild/chaos.js
import { gib } from '../kern.js';
import { vereine } from '../weltlauf/hilfe.js';
import hebel, * as H from './hebel.js';
import kette, * as K from './kette.js';
import sturm from './sturm.js';
import flut, * as F from './flut.js';
import strandgut, * as G from './strandgut.js';
import folgen, { tag, gehoert } from './folgen.js';
import gewitter, * as W from './gewitter-welt.js'; // was das Gewitter mit der Welt macht; gewitter.js: Akte, Blitze, Donner (reine Rechnung)
import { clean, teil, sag } from './stand.js';

const TEILE = [gewitter, kette, hebel, sturm, flut, strandgut, folgen]; // die Kette zuerst: Wer beim Aufstand mitzieht, steht nicht vor der Bühne und tanzt (anhang: der erste passende Eintrag gilt)
// Stände bis zum 28.12.2026: Hüte, die der Sturm vom Kopf geholt hatte
function huete(k) {
  const p = teil(k), l = p.hut;
  if (!l) return;
  delete p.hut;
  for (const x of l) gib(k.s, x.ding, 1);
  sag(k, l.length > 1 ? 'Eure Hüte sind wieder da. Alle. Nur etwas flacher.' : 'Euer Hut ist wieder da. Nur etwas flacher.');
}
export default {
  ...vereine(...TEILE), id: 'chaos', clean, gehoert: k => [...W.gehoert(k), ...gehoert(k)], funde: strandgut.funde, landung: sturm.landung, dank: folgen.dank, geblitzt: gewitter.folge, // Tabellen: nur damit die Pflichtprüfung sieht, was in ihnen steckt
  anhang: TEILE.flatMap(t => t.anhang || []), engpaesse: kette.engpaesse,
  on: { tag, minute(k) { const p = teil(k); if (p.tag < 0) p.tag = k.l.tag; huete(k); H.minute(k); K.minute(k); F.minute(k); G.minute(k); W.minute(k); } },
};
