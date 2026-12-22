// Ibiza-Welt, Paket „zimmer“: gemeinsame Helfer der Teile (Zuhause, Shops, Rezeption, Zentropia, Handtuch-Tiere).
// Der eigene Teil im Spielstand (k.s.pakete.zimmer) hält, was sich nicht als Merker sagen lässt: Schrank, Safe-Inhalt, Spind, Minibar.
// Alles Einfache steht als Merker „zimmer-…“ in k.s.flags (so können Bedingungen in den Daten danach fragen).
import { REG, wirke, gib, nimm, trage, lege } from '../kern.js';

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const zahlen = (o, ok, max = 99) => Object.fromEntries(Object.entries(plain(o) ? o : {}).filter(([k, v]) => ok(k) && Number.isFinite(+v) && +v >= 1).slice(0, 60).map(([k, v]) => [k, Math.min(max, Math.floor(+v))]));
const PLAETZE = ['kopf', 'augen', 'oben', 'beine', 'fuss', 'hand'];
const worte = o => Object.fromEntries(Object.entries(plain(o) ? o : {}).filter(([k, v]) => PLAETZE.includes(k) && typeof v === 'string' && REG.dinge.has(v)));
// schrank/safe: Ding → Anzahl · spind/an: Kleidungsplatz → Ding · bar: Posten der Minibar → heute entnommen · tag: letzter Urlaubstag
export function clean(raw) {
  const r = plain(raw) ? raw : {}, ding = k => REG.dinge.has(k);
  return { schrank: zahlen(r.schrank, ding), safe: zahlen(r.safe, ding), spind: worte(r.spind), an: worte(r.an), bar: zahlen(r.bar, k => /^zimmer-[a-z0-9-]{1,40}$/.test(k), 9),
    tag: Number.isFinite(+r.tag) ? Math.floor(+r.tag) : -1 };
}
export const P = k => (k.s.pakete.zimmer ||= clean());
// Merker lesen und setzen (ohne Vorsilbe): m(k, 'ordnung') · setze(k, 'ordnung', 80) · setze(k, 'dnd', null) löscht
export const m = (k, key) => k.s.flags[`zimmer-${key}`];
export const zahl = (k, key) => +k.s.flags[`zimmer-${key}`] || 0;
export const setze = (k, key, v) => { if (v == null || v === false || v === 0 || v === '') delete k.s.flags[`zimmer-${key}`]; else k.s.flags[`zimmer-${key}`] = v; };
export const sag = (k, text) => { if (text) k.meld.push({ art: 'text', text }); };
// Zeitpunkt als Zahl (Urlaubstag und Minute), jetzt plus x Minuten · seit(k, 'karte-weg') = Urlaubsminuten seit diesem Merker (negativ: liegt noch vor uns)
export const stempel = (k, plus = 0) => k.l.tag * 2000 + Math.floor(k.l.min + plus);
export const seit = (k, key) => { const v = zahl(k, key), t = Math.floor(v / 2000); return v ? (k.l.tag - t) * 1140 + Math.floor(k.l.min) - (v - t * 2000) : 0; };
export const imZimmer = k => !!k.s.flags.zimmer && k.orte.has(k.s.flags.zimmer);
export const sats = k => k.env?.sats?.get?.() ?? 0;
export const ding = id => REG.dinge.get(id);
export const mit = (k, wer) => k.team.includes(wer);
export const ordnung = (k, d) => setze(k, 'ordnung', Math.max(1, Math.min(100, (m(k, 'ordnung') == null ? 80 : zahl(k, 'ordnung')) + d)));
export const ordnungVon = k => (m(k, 'ordnung') == null ? 80 : zahl(k, 'ordnung'));

// Kleidung: alle eigenen Stücke in der Tasche, die an einen Platz gehören (nicht die Hand)
export const kleider = k => Object.keys(k.s.tasche).filter(id => { const D = ding(id); return D?.platz && D.platz !== 'hand'; });
const hatTag = (id, tags) => tags.some(t => ding(id)?.tags?.includes(t));
// Garnitur anziehen: je Platz das erste Stück mit einem der Merkmale; Plätze aus „weg“ werden sonst geleert, „nur“ begrenzt die Plätze. → Namen der angezogenen Stücke
export function garnitur(k, tags, weg = [], nur = PLAETZE) {
  const an = [];
  for (const p of weg) if (k.s.an[p] && !hatTag(k.s.an[p], tags)) lege(k.s, p);
  for (const id of kleider(k)) { const D = ding(id); if (nur.includes(D.platz) && hatTag(id, tags) && !hatTag(k.s.an[D.platz] || '', tags)) { trage(k.s, id); an.push(D.name); } }
  merkeAn(k);
  return an;
}
// Was die Gruppe an Oberteil und Hose trägt, merkt sich das Paket: Wer woanders als im Zimmer, in der Umkleide oder im Laden wechselt, fällt auf
export const merkeAn = k => { P(k).an = Object.fromEntries(['oben', 'beine'].filter(p => k.s.an[p]).map(p => [p, k.s.an[p]])); };
// Dinge zwischen Tasche und einem Fach (schrank, safe) bewegen
export function lagere(k, fach, id, n = 1) { if (!nimm(k.s, id, n)) return false; P(k)[fach][id] = (P(k)[fach][id] || 0) + n; return true; }
export function hole(k, fach, id) { const f = P(k)[fach], n = f[id] || 0; if (!n) return 0; const d = gib(k.s, id, n); if (d >= n) delete f[id]; else f[id] = n - d; return d; }
export const imFach = (k, fach, id) => P(k)[fach][id] || 0;

// Verschenken: Wer in der Nähe steht, bekommt das Ding. Die Figur merkt es sich (merk.geschenk), ihr Kreis rechnet es an.
const KREISE = ['familie', 'kraemer', 'englaender', 'personal'];
export function schenke(k, id, wert = 2, texte = {}) {
  const f = k.nahe?.(KREISE, 3.5), kreis = f && KREISE.find(t => f.tags?.includes(t));
  if (!f || !kreis) { sag(k, 'Niemand in der Nähe, dem man das schenken könnte.'); return false; }
  if (!nimm(k.s, id, 1)) return false;
  wirke({ merkeBei: { [f.id]: { geschenk: '+1' } }, ruf: { [kreis]: wert }, laune: 3, effekt: { art: 'steigt', was: 'herz', bei: f.id }, tagebuch: `${ding(id).name} verschenkt${f.name ? ` an ${f.name}` : ''}.` }, k);
  sag(k, texte[kreis] || `${f.name || 'Jemand'} freut sich. Sichtlich.`);
  return true;
}
