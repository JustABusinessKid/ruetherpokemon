// Ibiza-Welt, Paket „fahrt“: gemeinsame Helfer (eigener Teil im Spielstand, Tat mit Verfolgern, Wegesammlung, erreichbare Stellen).
import { wirke, REG, beende, jeder, aktive, aktivVon } from '../kern.js';
import { neben } from '../entdecken/hilfen.js';

export const BILD = n => `ibiza-welt/fahrt/${n}`;
export const WEGE = 'fahrt-wege', FLUCHT = 'fahrt-flucht';
export const auftritt = (...e) => [{ von: '05:30', weg: true }, ...e.map(x => ({ von: '05:31', ...x }))];
export const stelle = (ort, platz, i, was) => { const { karte, at } = neben(ort, platz, i, was); return { karte, at }; };

// ---------- eigener Teil im Spielstand (k.s.pakete.fahrt) ----------
// wagen: { <id>: { akku, auf: Tag (heute fahrbereit), wie, vermisst } } · pool: der Wagen im Becken { id, wo, tag, stufe } · nass: in Reis gelegte Geräte { ding: Tag } · balkon: { <nr>: Besuche } · spruenge: Gäste, die heute zur Seite mussten
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), gz = (v, a, b) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : null);
const TAG = [-1e7, 1e7], KENN = /^[a-z0-9][a-z0-9-]{1,47}$/;
export function clean(raw) {
  const r = obj(raw), out = { wagen: {}, pool: null, nass: {}, balkon: {}, spruenge: gz(r.spruenge, 0, 999) ?? 0 };
  for (const [id, w] of Object.entries(obj(r.wagen)).slice(0, 8)) if (KENN.test(id)) { const q = obj(w); out.wagen[id] = { akku: gz(q.akku, 0, 100) ?? 100, auf: gz(q.auf, ...TAG), wie: ['kabel', 'schluessel', 'geliehen'].includes(q.wie) ? q.wie : null, vermisst: !!q.vermisst }; }
  const p = obj(r.pool); if (KENN.test(p.id || '') && ['palace', 'ovalada', 'insel'].includes(p.wo) && gz(p.tag, ...TAG) != null) out.pool = { id: p.id, wo: p.wo, tag: gz(p.tag, ...TAG), stufe: gz(p.stufe, 0, 3) ?? 0 };
  for (const [d, t] of Object.entries(obj(r.nass)).slice(0, 8)) if (KENN.test(d) && gz(t, ...TAG) != null) out.nass[d] = gz(t, ...TAG);
  for (const [n, z] of Object.entries(obj(r.balkon)).slice(0, 80)) if (/^\d{4}$/.test(n) && gz(z, 0, 999)) out.balkon[n] = gz(z, 0, 999);
  return out;
}
export const mein = k => (k.s.pakete.fahrt ||= clean(null));
export const wo = k => k.stehen?.()[0] || null; // Felder des Gesteuerten
export const nahBei = (k, at, r, karte = 'out') => { const p = wo(k); return !!p && k.karte === karte && Math.hypot(p[0] - at[0], p[1] - at[1]) <= r; };
export const laeuft = (k, id) => k.l.ereignisse.includes(id);
// Etwas Verbotenes; hat es einer gesehen, kommt er gleich hinterher
export function erwischt(k, was, schwere, x = {}) {
  wirke({ tat: { was, schwere, r: x.r ?? 8, ...(x.zeuge != null && { zeuge: x.zeuge }) } }, k);
  const gesehen = !!k.s.akte.at(-1)?.zeuge;
  if (gesehen && !k.jagd) wirke({ jagd: { von: 'security', n: x.n || 2, ruft: x.ruft || 'Halt! Hiergeblieben!', grund: was } }, k);
  return gesehen;
}
// dämlicher Weg geschafft: Eintrag in der Sammlung, beim ersten Mal mit Namen
export const weg = (k, id) => wirke({ sammle: { [WEGE]: `fahrt-w-${id}` } }, k);
// Flucht geglückt: womit (für die Sammlung, siehe wege.js). Wer abgehängt ist, wird es sofort los
export const flucht = { art: null };
export const abgehaengt = (k, art) => { if (k.jagd) { flucht.art = art; wirke({ jagd: false }, k); } };
export const loswerden = (k, z) => { jeder(k, (wer, q) => { if (aktivVon(k.s, wer).includes(z)) beende(q, z); }); aktive(k.s, k); };
export const raus = (k, id = k.s.in) => wirke({ steig: false, tun: { wirkung: REG.fahrzeuge.get(id)?.aus } }, k); // steig: false allein steigt still aus, ohne die Folgen des Fahrzeugs
export const aufmachen = (k, rede) => wirke({ tun: { rede: { ohneMerk: true, ...rede } } }, k); // Gespräch, das sich erst jetzt ergibt
