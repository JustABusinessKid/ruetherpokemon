// Ibiza-Welt, Paket „tunnel“: Gemeinsames. Kennungen, eigener Teil im Spielstand, Stellen der Karte, Licht je Abschnitt.
// Die Karte „tunnel“ baut tools/ibiza/tunnel.py (alles ausgedacht). Feld unten = (Feld oben − (33, 20)) × 0,7.
import { REG, gilt, hat, wirke } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import KARTE from '../../quest/karten/tunnel.gen.js';

export const N = n => `tunnel-${n}`, O = n => `tunnel.${n}`, BILD = n => `ibiza-welt/tunnel/${n}`;
export const TAGE = 'tunnel-unter-tage', LAMPE = N('lampe'), PLAN = N('plan'), HAKEN = N('haken'), ZANGE = N('zange');
export const ROWS = KARTE.layouts[0].map, BREIT = ROWS[0].length, HOCH = ROWS.length;
export const frei = (x, y) => y >= 0 && y < HOCH && x >= 0 && x < BREIT && '.,:_=+P'.includes(ROWS[y][x]);
// nächstes freies Feld zu einer Stelle (Möbel und Wanddeko sind selbst nicht begehbar)
export function nah(x, y) {
  x = Math.floor(x); y = Math.floor(y);
  for (let r = 0; r < 5; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (Math.max(Math.abs(a), Math.abs(b)) === r && frei(x + a, y + b)) return [x + a, y + b];
  throw new Error(`tunnel: kein freies Feld bei ${x},${y}`);
}
export const ZONEN = Object.entries(ORTE).filter(([id, o]) => o.map === 'tunnel' && id !== 'tunnel').map(([id, o]) => ({ id, name: o.name, rect: o.rect, farbe: (o.tags.find(t => t.startsWith('licht-')) || 'licht-alt').slice(6), spots: o.spots }));
// alle Stellen einer Art auf der Karte: [{ at, was, zone }]
export const stellenU = (art, was = null) => ZONEN.flatMap(Z => (Z.spots[art] || []).filter(p => was == null || p[2] === was).map(p => ({ at: nah(p[0], p[1]), was: p[2], zone: Z.id, roh: [p[0], p[1]] })));
export const U = (art, was = null, i = 0) => { const s = stellenU(art, was)[i]; if (!s) throw new Error(`tunnel: Stelle ${art} ${was ?? ''} fehlt auf der Karte`); return { karte: 'tunnel', at: s.at }; };
export const zoneBei = (x, y) => { let best = null, fl = Infinity; for (const Z of ZONEN) { const [a, b, c, d] = Z.rect, f = (c - a + 1) * (d - b + 1); if (x >= a && x < c + 1 && y >= b && y < d + 1 && f < fl) { best = Z; fl = f; } } return best; };
export const oben = ([x, y]) => [x / 0.7 + 33, y / 0.7 + 20]; // Feld der Hotelkarte über einem Feld des Tunnels

// ---------- eigener Teil im Spielstand (k.s.pakete.tunnel) ----------
// kennt: Ausgänge, die die Gruppe kennt · auf: Ausgänge, die offen bleiben · licht: { <abschnitt>: bis (Tag × 2000 + Minute) } · suche: wo oben gesucht wird { bis, wo }
// depot: versteckte Beute { ding: Zahl } · wein: entnommene Flaschen · code: 1 = Zahl vom Kessel gelesen
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), gz = (v, a, b) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : null);
const KENN = /^[a-z0-9][a-z0-9-]{1,47}$/, liste = v => [...new Set((Array.isArray(v) ? v : []).filter(x => typeof x === 'string' && /^[a-z]{2,12}$/.test(x)))].slice(0, 20);
export function clean(raw) {
  const r = obj(raw), out = { kennt: liste(r.kennt), auf: liste(r.auf), licht: {}, suche: null, depot: {}, wein: gz(r.wein, 0, 6) ?? 0, code: r.code ? 1 : 0 };
  for (const [a, bis] of Object.entries(obj(r.licht)).slice(0, 8)) if (/^[a-z]{2,8}$/.test(a) && gz(bis, 0, 4e9) != null) out.licht[a] = gz(bis, 0, 4e9);
  const s = obj(r.suche); if (gz(s.bis, 0, 4e9) != null && liste(s.wo).length) out.suche = { bis: gz(s.bis, 0, 4e9), wo: liste(s.wo).slice(0, 4) };
  for (const [d, n] of Object.entries(obj(r.depot)).slice(0, 12)) if (KENN.test(d) && gz(n, 1, 99)) out.depot[d] = gz(n, 1, 99);
  return out;
}
export const P = k => (k.s.pakete.tunnel ||= clean(null));
export const jetzt = k => k.l.tag * 2000 + Math.floor(k.l.min); // ganze Minuten: Was im Spielstand steht, übersteht Speichern und Laden unverändert
export const dabei = k => (k.fuer?.length ? k.fuer : k.team);
export const lerne = (k, ...ids) => { const p = P(k); let neu = 0; for (const id of ids) if (!p.kennt.includes(id)) { p.kennt.push(id); neu++; } return neu; };
export const kennt = (k, id) => P(k).kennt.includes(id), istAuf = (k, id) => P(k).auf.includes(id);
export const lassAuf = (k, id) => { if (!istAuf(k, id)) P(k).auf.push(id); };

// ---------- Licht: Jeder Abschnitt hat seine Farbe an der Wand und seinen Schalter mit Zeituhr. Der alte Teil hat keinen Strom. ----------
export const ABSCHNITTE = { rot: 'Hauptgang (rot)', gelb: 'Versorgung (gelb)', gruen: 'Wäsche (grün)', blau: 'Wasser (blau)', orange: 'Technik (orange)', alt: 'alter Teil' };
export const stromlos = l => (l.ereignisse || []).some(id => REG.ereignisse.get(id)?.ohneStrom);
// brennt in diesem Abschnitt Licht? s = Spielstand, l = Lage. Der Hauptgang ist von 06:00 bis 22:00 an, alles andere nur mit Schalter (40 Urlaubsminuten).
export function hell(s, l, farbe) {
  if (farbe === 'alt' || stromlos(l)) return false;
  if (farbe === 'rot' && l.min >= 360 && l.min < 1320) return true;
  return (s.pakete?.tunnel?.licht?.[farbe] || 0) > l.tag * 2000 + l.min;
}
export const lampe = k => !!hat(k.s, LAMPE), handy = k => dabei(k).includes('micha');
export const hier = k => { const p = k.karte === 'tunnel' && k.stehen?.()[0]; return p ? zoneBei(p[0], p[1]) : null; };
// sieht die Gruppe hier etwas (Licht im Abschnitt, Lampe oder Michas Handy)?
export const sieht = k => { const Z = hier(k); return lampe(k) || handy(k) || !Z || hell(k.s, k.l, Z.farbe); };
// sieht man die Gruppe (Licht brennt oder sie leuchtet selbst)?
export const sichtbar = k => { const Z = hier(k); return lampe(k) || !Z || hell(k.s, k.l, Z.farbe); };
export const zeit = (k, von, bis) => gilt({ zeit: [von, bis] }, k);
export const aufmachen = (k, rede) => wirke({ tun: { rede: { ohneMerk: true, ...rede } } }, k);
export const viktor = k => dabei(k).includes('viktor');
