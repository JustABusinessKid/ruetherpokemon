// Ibiza-Welt, Paket „zimmer“: gemeinsame Helfer der Teile (Zuhause, Shops, Rezeption, Zentropia, Handtuch-Tiere).
// Der eigene Teil im Spielstand (k.s.pakete.zimmer) hält, was sich nicht als Merker sagen lässt: Schrank, Safe-Inhalt, Spind, Minibar.
// Alles Einfache steht als Merker „zimmer-…“ in k.s.flags (so können Bedingungen in den Daten danach fragen).
import { REG, wirke, gib, nimm, trage, lege, hat, jeder, traeger, leibVon, ziele, als, gilt, rufname } from '../kern.js';
import { RUETHERS } from '../../data.js';

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const zahlen = (o, ok, max = 99) => Object.fromEntries(Object.entries(plain(o) ? o : {}).filter(([k, v]) => ok(k) && Number.isFinite(+v) && +v >= 1).slice(0, 60).map(([k, v]) => [k, Math.min(max, Math.floor(+v))]));
const PLAETZE = ['kopf', 'augen', 'oben', 'beine', 'fuss', 'hand'];
const worte = o => Object.fromEntries(Object.entries(plain(o) ? o : {}).filter(([k, v]) => PLAETZE.includes(k) && typeof v === 'string' && REG.dinge.has(v)));
// schrank/safe: Ding → Anzahl · spind/an: je Rüther Kleidungsplatz → Ding · bar: Posten der Minibar → heute entnommen · tag: letzter Urlaubstag
const NACHT = { bett: 1, strand: 1, liege: 1, halle: 1, durch: 1 }, nachtVon = n => (plain(n) && NACHT[n.art] === 1 && Number.isFinite(+n.tag) ? { tag: Math.floor(+n.tag), art: n.art, von: Math.floor(+n.von) || 1320, ...(n.ruhe != null && { ruhe: Math.max(0, Math.min(60, +n.ruhe || 0)), muede: Math.max(0, Math.min(60, +n.muede || 0)) }) } : null); // die letzte Nacht (schlaf.js)
const jeWer = o => Object.fromEntries(Object.entries(plain(o) ? o : {}).filter(([, v]) => plain(v)).slice(0, 14).map(([p, v]) => [p, worte(v)]));
export function clean(raw) {
  const r = plain(raw) ? raw : {}, ding = k => REG.dinge.has(k);
  return { schrank: zahlen(r.schrank, ding), safe: zahlen(r.safe, ding), spind: { ...(Object.keys(worte(r.spind)).length && { '*': worte(r.spind) }), ...jeWer(r.spind) }, an: jeWer(r.an), // '*': aus der Zeit, als sich die Gruppe einen Spind teilte
    bar: zahlen(r.bar, k => /^zimmer-[a-z0-9-]{1,40}$/.test(k), 9),
    tag: Number.isFinite(+r.tag) ? Math.floor(+r.tag) : -1, ...(nachtVon(r.nacht) && { nacht: nachtVon(r.nacht) }) };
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
  const an = []; // jeder nimmt sich, was noch keiner anhat
  jeder(k, () => {
    for (const p of weg) if (k.s.an[p] && !hatTag(k.s.an[p], tags)) lege(k.s, p);
    for (const id of kleider(k)) { const D = ding(id); if (nur.includes(D.platz) && hatTag(id, tags) && !hatTag(k.s.an[D.platz] || '', tags) && traeger(k.s, id).length < hat(k.s, id)) { trage(k.s, id); an.push(D.name); } }
  });
  merkeAn(k);
  return [...new Set(an)];
}
// Was jeder an Oberteil und Hose trägt, merkt sich das Paket: Wer woanders als im Zimmer, in der Umkleide oder im Laden wechselt, fällt auf
const hatAn = (k, wer) => { const an = leibVon(k.s, wer).an; return Object.fromEntries(['oben', 'beine'].filter(p => an[p]).map(p => [p, an[p]])); };
const wir = k => k.alle || k.team;
export const merkeAn = k => { P(k).an = Object.fromEntries(wir(k).map(wer => [wer, hatAn(k, wer)])); };
export const umgezogenSind = k => wir(k).filter(wer => { const a = P(k).an[wer], b = hatAn(k, wer); return a && (a.oben !== b.oben || a.beine !== b.beine); });
// Umziehen, aber nur einer: dieselbe Auswahl je Rüther. nurEiner[0] kommt in die Auswahl, der Rest sind die Schritte dahinter
export const nurEiner = (wahl, davor) => [
  { text: 'Nur einer zieht sich um', wenn: k => ziele(k).length > 1, weiter: 'wer' },
  { id: 'wer', nur: true, sagt: 'Wer?', wahl: [...RUETHERS.map(r => ({ text: r.name, wenn: k => ziele(k).includes(r.id), weiter: `nur-${r.id}` })), { text: 'Doch keiner' }] },
  ...RUETHERS.map(r => ({ id: `nur-${r.id}`, nur: true, sagt: `${rufname(r.id)} ${davor}`, wahl: [...wahl.map(o => ({ ...o, wenn: o.wenn && (k => als(k.s, r.id, () => gilt(o.wenn, { ...k, fuer: [r.id] }))), wirkung: k => { const q = { ...k, fuer: [r.id] }; wirke(o.wirkung, q); k.zt = q.zt; } })), { text: 'Doch nicht' }] }))];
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
