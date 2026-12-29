// Park-Welt, Paket „polar“: das Polarlicht an der Hallendecke. Zentral gesteuert, Grün, Blau, Violett, nachts gedimmt (Detailbuch). Hier steht, was es gerade tut; gemalt wird es in
// js/park/bild/polar.js. Ohne Zutun wandert die Farbe alle zwanzig Minuten weiter; die Station im Forschungslager stellt Form und Farbe eine Weile von Hand.
import { MIN_MS, rnd, hashStr } from '../../ibiza/kern.js';
import { FARBEN, FORMEN, klemm } from './grund.js';

export const VON_HAND = 20; // so viele Urlaubsminuten hält, was man mit den Händen stellt
const H = hashStr('polar-decke'), WECHSEL = 20;
// Helligkeit: volle Kraft zur Parkzeit, Hotelgäste bis 23 Uhr sehen es ruhiger, danach Nachtstufe
const rampe = (m, a, b) => klemm((m - a) / (b - a));
export const helligkeit = (min, zu = 1200) => 0.35 + 0.65 * rampe(min, 500, 540) - 0.35 * rampe(min, zu, zu + 15) - 0.3 * rampe(min, Math.max(zu + 15, 1380), Math.max(zu + 15, 1380) + 15); // zu: Parkschluss
// → { form, farbe, vorher: { form, farbe }, k (0..1: so weit ist überblendet), an (0..1), hand: von Hand gestellt }
export function decke(l, gestellt = null, strom = 'an', zu = 1200) {
  const i = Math.floor(l.min / WECHSEL), eigen = n => { const x = l.tag * 97 + n; return { farbe: FARBEN[((x % 3) + 3) % 3], form: FORMEN[Math.floor(rnd(x, H) * 3)] }; }; // die Krone gibt es nur von Hand
  let jetzt = eigen(i), vorher = eigen(i - 1), k = klemm((l.min - i * WECHSEL) / 3), hand = false;
  if (gestellt && l.ms >= gestellt.ab && l.ms < gestellt.bis) { vorher = jetzt; jetzt = gestellt; hand = true; k = Math.min(klemm((l.ms - gestellt.ab) / 1500), klemm((gestellt.bis - l.ms) / 6000)); }
  return { form: jetzt.form, farbe: jetzt.farbe, vorher: { form: vorher.form, farbe: vorher.farbe }, k, hand, an: (strom === 'an' ? 1 : strom === 'notlicht' ? 0.12 : 0) * (hand ? Math.max(0.8, helligkeit(l.min, zu)) : helligkeit(l.min, zu)) };
}
export const stelleDecke = (S, l, x) => { const alt = S.decke && l.ms < S.decke.bis ? S.decke : decke(l); S.decke = { form: x.form || alt.form, farbe: x.farbe || alt.farbe, ab: l.ms, bis: l.ms + VON_HAND * MIN_MS }; return S.decke; };
