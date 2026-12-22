// Ibiza-Welt: die Weltuhr. Urlaubszeit, Tagesphasen, Wochentage mit Themenabenden, Ereignisse, Anschluss ans Wetter.
// Alles hängt nur an der Uhr und am Seed (Tagesnummer): Beide Spieler und jeder Neustart sehen dieselbe Welt.
//
// Die Welt hat eine eigene Urlaubszeit. Ein Urlaubstag (05:30 bis 00:30) dauert 95 echte Minuten, eine Urlaubsstunde also 5 Minuten;
// die Nacht dazwischen gibt es nicht. Gründe: Mit der echten Uhr sähe jemand, der mittags spielt, nie Frühstück, Show oder Themenabend,
// und nichts darf verlangen, nach 21 Uhr zu spielen. 95 Minuten teilen den echten Tag nicht glatt (15,16 Urlaubstage je Tag): Wer immer
// zur selben echten Zeit spielt, trifft jeden Tag eine um drei Urlaubsstunden verschobene Tageszeit an. Das Wetter bleibt an der
// echten Uhr (js/quest/ibiza-weather.js, die Ansicht zeichnet es so): Ein Schauer dauert dann einen halben Urlaubstag.
import { REG, TAG0, TAG1, MIN_MS, WT, rnd, hashStr, minuten, hhmm, gilt } from './kern.js';
import { weatherAt, showers } from '../quest/ibiza-weather.js';

export const TAG_MS = (TAG1 - TAG0) * MIN_MS;
const EPOCHE = Date.UTC(2026, 0, 1, 4, 0); // Urlaubstag 0 beginnt hier und ist ein „Montag“ der Welt (eigene Wochentage: 15 Urlaubstage je echtem Tag)
export const WT_NAME = { mo: 'Montag', di: 'Dienstag', mi: 'Mittwoch', do: 'Donnerstag', fr: 'Freitag', sa: 'Samstag', so: 'Sonntag' };
// Die Phasen sind fest (alle Pakete nennen sie in Bedingungen): phase: 'fruehstueck'
export const PHASEN = [
  { id: 'frueh', name: 'Früher Morgen', von: '05:30', bis: '07:00' }, { id: 'fruehstueck', name: 'Frühstück', von: '07:00', bis: '10:30' },
  { id: 'pool', name: 'Poolzeit', von: '10:30', bis: '13:00' }, { id: 'mittag', name: 'Mittagessen', von: '13:00', bis: '15:00' },
  { id: 'siesta', name: 'Siesta', von: '15:00', bis: '17:00' }, { id: 'nachmittag', name: 'Nachmittag', von: '17:00', bis: '18:30' },
  { id: 'abendessen', name: 'Abendessen', von: '18:30', bis: '20:00' }, { id: 'show', name: 'Showzeit', von: '20:00', bis: '21:30' },
  { id: 'nacht', name: 'Nacht', von: '21:30', bis: '00:30' },
].map(p => ({ ...p, a: minuten(p.von), b: minuten(p.bis) }));

// ---------- Urlaubszeit ----------
let versatz = 0; // Test und Vorschau: verschiebt die Weltuhr (stelle)
export const tagBeginn = tag => EPOCHE + tag * TAG_MS; // Welt-ms
export function uhr(ms) {
  const w = ms + versatz, t = w - EPOCHE, tag = Math.floor(t / TAG_MS), min = TAG0 + (t - tag * TAG_MS) / MIN_MS, wt = ((tag % 7) + 7) % 7;
  return { ms: w, tag, wt, min, zeit: hhmm(min), phase: (PHASEN.find(p => min >= p.a && min < p.b) || PHASEN[PHASEN.length - 1]).id };
}
// Weltuhr stellen: { zeit: '18:30', tag: 'sa' } springt vorwärts zur nächsten solchen Zeit; { versatz: 0 } stellt sie zurück
export function stelle({ zeit, tag, versatz: v } = {}, ms = Date.now()) {
  if (v != null) { versatz = +v || 0; return uhr(ms); }
  let u = uhr(ms);
  if (zeit != null) { const z = minuten(zeit); if (z >= TAG0 && z < TAG1) { versatz += (z - u.min) * MIN_MS + (z < u.min ? TAG_MS : 0); u = uhr(ms); } }
  if (tag != null && WT.includes(tag)) { versatz += ((WT.indexOf(tag) - u.wt + 7) % 7) * TAG_MS; u = uhr(ms); }
  return u;
}
export const versatzVon = () => versatz;

// ---------- Wetter: das vorhandene Unwetter plus die Phase „nach der Flut“ ----------
const DAY = 86_400_000, FLUT_AB = 0.3;
export const NACHFLUT_MS = 25 * 60_000; // 25 echte Minuten = fünf Urlaubsstunden Aufräumen
let zwang = null, hoch = false, nachAb = -1e15;
const form = (phase, rain, level, nach) => {
  const regen = rain > 0.15, flut = level > 0.25, nachflut = phase === 'clear' && nach > 0;
  return { phase, regen, flut, nachflut, klar: phase === 'clear', schoen: phase === 'clear' && !nachflut, nass: regen || flut || nachflut, aufzug: phase === 'build',
    staerke: rain, pegel: level, nach, key: `${regen ? 'r' : ''}${flut ? 'f' : ''}${nachflut ? 'n' : ''}${phase === 'build' ? 'a' : ''}` };
};
const FEST = { schoen: () => form('clear', 0, 0, 0), regen: () => form('pour', 0.9, 0.1, 0), flut: () => form('pour', 1, 0.6, 0), nachflut: () => form('clear', 0, 0, 0.8), aufzug: () => form('build', 0.1, 0, 0) };
// Tests und Vorschau: Wetter der Welt festhalten ('schoen' | 'regen' | 'flut' | 'nachflut' | 'aufzug'), null = wieder nach Plan.
// Das Bild der Ansicht folgt weiter dem echten Unwetter (dort der Knopf „Regen“); 'nachflut' braucht kein Bild und gilt sofort.
export function setWetter(name) { zwang = FEST[name] ? name : null; }
export function wetter(real = Date.now()) {
  if (zwang) return FEST[zwang]();
  const w = weatherAt(real), off = real - new Date(real).getTimezoneOffset() * 60_000, day = Math.floor(off / DAY), t = off - day * DAY;
  let nach = 0;
  for (const s of showers(day)) { const ende = s.at + s.build + s.pour + s.ease + s.drain; if (s.peak >= FLUT_AB && t >= ende && t < ende + NACHFLUT_MS) nach = Math.max(nach, 1 - (t - ende) / NACHFLUT_MS); }
  // von Hand ausgelöstes Unwetter (Knopf der Vorschau) steht in keinem Plan: merken, solange die Sitzung läuft
  if (w.level >= FLUT_AB) hoch = true; else if (w.phase === 'clear' && hoch) { hoch = false; nachAb = real; }
  if (real - nachAb < NACHFLUT_MS) nach = Math.max(nach, 1 - (real - nachAb) / NACHFLUT_MS);
  return form(w.phase, w.rain, w.level, nach);
}

// ---------- Ereignisse: geplant (tage + um) oder zufällig je Urlaubstag (chance, Fenster von: [a, b]) ----------
// { id, name, text, tage: ['sa'], um: '11:00', chance: 0.2, von: ['10:00', '17:00'], dauer: 60, wenn: Bedingung der Welt, tagebuch }
export function ereignisZeit(E, tag) {
  const wt = WT[((tag % 7) + 7) % 7], h = hashStr(E.id);
  if (E.tage && !E.tage.includes(wt)) return null;
  if (rnd(tag, h, 1) >= (E.chance ?? (E.tage || E.um ? 1 : 0.15))) return null;
  const a = minuten(E.um ?? E.von?.[0] ?? '10:00'), b = E.um ? a : minuten(E.von?.[1] ?? '18:00');
  const von = Math.round(a + rnd(tag, h, 2) * Math.max(0, b - a - E.dauer));
  return { von, bis: von + E.dauer };
}
export const ereignisseAm = tag => [...REG.ereignisse.values()].map(E => ({ E, z: ereignisZeit(E, tag) })).filter(x => x.z).sort((a, b) => a.z.von - b.z.von);

// ---------- Lage: alles, was die Welt in diesem Augenblick ausmacht ----------
// { ms (Welt-ms), tag, wt, min, zeit, phase, wetter, thema, ereignisse: [Kennungen], sig }. sig ändert sich, wenn sich etwas ändert, das
// Tagesabläufe umwirft (Tag, Wetter, Themenabend, Ereignis); die Uhrzeit selbst steht nicht darin.
export function lage(ms = Date.now(), real = Date.now()) {
  const L = { ...uhr(ms), wetter: wetter(real), thema: null, ereignisse: [] };
  const T = REG.themen[WT[L.wt]];
  if (T && L.min >= minuten(T.von) && (!T.bis || L.min < minuten(T.bis))) L.thema = T.id;
  for (const E of REG.ereignisse.values()) {
    const z = ereignisZeit(E, L.tag);
    let ok = false;
    try { ok = !!z && L.min >= z.von && L.min < z.bis && gilt(E.wenn, { l: L }); } catch { /* Bedingung braucht den Spielstand: gilt in der Welt nie (Prüfpflicht) */ }
    if (ok) L.ereignisse.push(E.id);
  }
  L.sig = `${L.tag}|${L.wetter.key}|${L.thema || ''}|${L.ereignisse.join(',')}`;
  return L;
}
export const phaseName = id => PHASEN.find(p => p.id === id)?.name || '';

// Tageslicht als Schleier über dem Bild: [r, g, b, Deckkraft]. Morgens warm, abends golden, nachts blau.
const LICHT = [[330, 255, 170, 90, 0.2], [420, 255, 200, 140, 0], [1050, 255, 180, 90, 0], [1170, 255, 140, 60, 0.18], [1260, 40, 50, 120, 0.4], [1470, 16, 22, 70, 0.5]];
export function tageslicht(min) {
  let i = 1;
  while (i < LICHT.length - 1 && LICHT[i][0] < min) i++;
  const a = LICHT[i - 1], b = LICHT[i], k = Math.max(0, Math.min(1, (min - a[0]) / (b[0] - a[0])));
  return [1, 2, 3, 4].map(j => a[j] + (b[j] - a[j]) * k);
}
