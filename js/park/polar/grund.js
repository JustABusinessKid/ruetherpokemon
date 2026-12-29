// Park-Welt, Paket „polar“: Kennungen, Spielstand und Bedingungen, die alle Dateien des Pakets benutzen.
import { REG, wirke, satsJeEuro } from '../../ibiza/kern.js';
import { schale, OLE, feuerschluss } from '../bild/licht.js';
import { park, schluss } from '../simwelt.js';
import { sektorVon } from '../sim/sicherheit/geo.js';
import { PARK } from '../daten.gen.js';

export const P = id => `polar-${id}`, BILD = id => `park/polar/${id}`;
export const ALBUM = P('entdeckungen'), MOTIVE = P('motive');
export const fund = id => ({ sammle: { [ALBUM]: P(`e-${id}`) } });
export const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const fmt = n => Math.round(n).toLocaleString('de-DE');
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), zahl = (v, a, b, d = 0) => (v != null && Number.isFinite(+v) ? klemm(+v, a, b) : d);

// ---------- Spielstand s.pakete.polar ----------
// deckel: [[Name, Sats], …] bei Bruna · decke: was die Gruppe zuletzt am Polarlicht der Halle gestellt hat (halle.js) · bohrung: { tag, tiefe: [heute gebohrte Tiefen] }
export const FORMEN = ['ruhig', 'vorhang', 'welle', 'krone'], FARBEN = ['gruen', 'blau', 'violett'];
export function clean(raw) {
  const r = plain(raw) ? raw : {}, d = plain(r.decke) ? r.decke : null, b = plain(r.bohrung) ? r.bohrung : null;
  return {
    deckel: (Array.isArray(r.deckel) ? r.deckel : []).filter(p => Array.isArray(p) && typeof p[0] === 'string' && Number.isFinite(+p[1])).slice(-20).map(p => [p[0].slice(0, 40), zahl(Math.round(+p[1]), 0, 9_999_999)]),
    decke: d && FORMEN.includes(d.form) && FARBEN.includes(d.farbe) ? { form: d.form, farbe: d.farbe, ab: zahl(d.ab, 0, 1e14), bis: zahl(d.bis, 0, 1e14) } : null,
    bohrung: b ? { tag: zahl(b.tag, -1, 1e9, -1), tiefe: (Array.isArray(b.tiefe) ? b.tiefe : []).map(Number).filter(n => [1, 2, 3].includes(n)).slice(0, 3) } : { tag: -1, tiefe: [] },
  };
}
export const st = k => (k.s.pakete.polar ||= clean());

// ---------- Der Deckel ----------
export const summe = k => st(k).deckel.reduce((n, p) => n + p[1], 0);
export const VOLL = 14; // so viele Striche passen auf den Deckel
export const strich = (name, euro) => k => { st(k).deckel.push([name, Math.round(euro * satsJeEuro(k))]); };
export const konto = k => k.env?.sats?.get?.() ?? 0;

// ---------- Wo steht die Gruppe? ----------
export const stelle = k => k.stehen?.()?.[0] || null; // [x, y] dessen, der vorangeht
export const imOrt = (k, ...o) => o.some(id => k.orte.has(id));
export const beiMaschinen = (x, y) => sektorVon(PARK, x * PARK.karte.feld, y * PARK.karte.feld) === 'maschinen'; // das Rechteck von park.polar reicht bis in die Kohlengasse, dort ist es warm

// Vier Feuerschalen am Dorfplatz und das große Feuer unten am Steg: [x, y der Flamme (FEUER in js/park/bild/karten.gen.js), Feld davor]. Ole zündet sie ab 18:00 Uhr eine nach der anderen an
// und löscht sie so ab einer halben Stunde nach Parkschluss (js/park/bild/licht.js OLE, schale). Die Feuer im abgezäunten Schnee und im Reich der Maschinen gehören nicht dazu: Da kommt keiner hin
export const SCHALEN = [[386, 232], [405, 232], [405, 247], [405, 248], [388, 246]].map((vor, i) => [...OLE.feuer[i], vor]);
export const brennt = (k, i = null) => (i == null ? SCHALEN.some((_, n) => brennt(k, n)) : schale(i, k.l.min, schluss(k.s)) > 0.5);
export const feuerAus = k => feuerschluss(schluss(k.s)); // ab dieser Minute löscht Ole
export const amFeuer = (k, r = 3.4) => { if (k.karte !== 'park' || !brennt(k)) return false; const q = stelle(k); return !!q && SCHALEN.some(([x, y], i) => Math.hypot(x - q[0], y - q[1]) < r && brennt(k, i)); };

// Halle: Grad aus der Simulation (Soll 13); ohne Simulation 13
export const grad = k => { const v = park(k)?.lies('netze')?.kaelte?.halle; return Number.isFinite(v) ? v : 13; };
export const stromDa = k => { const S = park(k)?.lies('netze')?.strom; return !(S?.notlicht?.an || S?.quelle === 'aus'); };
export { REG, wirke };
