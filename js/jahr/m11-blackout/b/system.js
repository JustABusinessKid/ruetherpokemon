// Blackout, Agent B: Logik des Systems „Netz zurück“ und der Lichtquellen. Rein, ohne DOM (läuft in Node: Tests, GitHub Action).
// Alle Zahlen stehen hier (LICHT). Der Plan nennt keine; sie sind eine Entscheidung von Agent B (docs/jahr/m11-blackout-b.md).
import { von } from '../../kern.js';

// Die sieben Umspannwerke in der Reihenfolge des Plans. ab = „ab dem 3.11. alle 3 Tage eins“ (die Mission selbst legt Agent A an;
// dieser Termin steuert nur, ab wann der Stadtteil im eigenen Screen steht: vorher ist er nirgends zu sehen).
export const WERKE = [
  { k: 'mitte', mission: 'm11-werk-mitte', name: 'Hagen Mitte', ab: '2027-11-03', team: 'Christian und Micha' },
  { k: 'haspe', mission: 'm11-werk-haspe', name: 'Haspe', ab: '2027-11-06', team: 'Viktor allein' },
  { k: 'hohenlimburg', mission: 'm11-werk-hohenlimburg', name: 'Hohenlimburg', ab: '2027-11-09', team: 'Hildegard und Ramona' },
  { k: 'boele', mission: 'm11-werk-boele', name: 'Boele', ab: '2027-11-12', team: 'Micha allein' },
  { k: 'eilpe', mission: 'm11-werk-eilpe', name: 'Eilpe', ab: '2027-11-15', team: 'Christian und Viktor' },
  { k: 'wehringhausen', mission: 'm11-werk-wehringhausen', name: 'Wehringhausen', ab: '2027-11-18', team: 'Ramona allein' },
  { k: 'worringen', mission: 'm11-werk-worringen', name: 'Worringen, Schanze', ab: '2027-11-21', team: 'alle fünf' },
];
export const FINALE = 'm11-licht-an', ART = 'm11-netz';
export const NETZ = [...WERKE.map(w => w.k), 'licht']; // Merker der Online-Art: sieben Stadtteile und der Hauptschalter

const MIN = 60_000;
export const LICHT = {
  blind: 14,                // Meter ohne Licht („leere Batterie heißt fast blind“)
  stufe: 9,                 // Meter mehr je Stadtteil am Netz, für jede Quelle
  quellen: {
    aus: { name: 'Licht aus', r: 0, voll: 0 },
    handy: { name: 'Handy-Licht', r: 38, voll: 20 * MIN },      // gratis, kleiner Radius, leert den Akku
    lampe: { name: 'Taschenlampe', r: 95, voll: 12 * MIN, braucht: 'batterie' },      // je Batterie
    grube: { name: 'Grubenlampe', r: 130, voll: 30 * MIN, braucht: 'grubenlampe' },   // je Grubenlampe (Arenasieg)
  },
  laden: 1 / 3,             // Akku lädt, solange das Handy-Licht aus ist: voll in 60 Minuten
  takt: 5000,               // mehr als so viel zählt ein Sekundentakt nie als Leuchtzeit (Kampf, Quest, App zu: Pause)
  kerze: { r: 45, ms: 3_600_000, max: 30 },   // angezündeter Stop: 1 Stunde Lichtinsel
  fenster: 9,               // Kerze hinter einer Scheibe (Deko): kleiner Schein
  batterie: { stop: 2, fang: 3 },             // jeder 2. Stop und jeder 3. Fang bringt eine Batterie
  grube: { chance: 0.2, sicher: 7 },          // Grubenlampe je Arenasieg, spätestens beim 7. Sieg ohne
  senden: 30 * MIN,         // frühestens so oft dieselbe Meldung an die Online-Welt
};

const zahl = (v, min, max, d = min) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.floor(v))) : d);
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);

// Prüfung beim Laden: raw kann alles sein
export function clean(raw) {
  const r = plain(raw) ? raw : {}, Q = LICHT.quellen, netz = plain(r.netz) ? r.netz : {}, ges = plain(r.gesendet) ? r.gesendet : {};
  return {
    t: zahl(r.t, 0, 1e14), auftakt: r.auftakt === true,
    quelle: typeof r.quelle === 'string' && Object.hasOwn(Q, r.quelle) ? r.quelle : 'handy',
    akku: zahl(r.akku, 0, Q.handy.voll, Q.handy.voll), lampe: zahl(r.lampe, 0, Q.lampe.voll), grube: zahl(r.grube, 0, Q.grube.voll),
    kerzen: (Array.isArray(r.kerzen) ? r.kerzen : []).filter(k => plain(k) && [k.lat, k.lon, k.bis].every(Number.isFinite) && Math.abs(k.lat) <= 90 && Math.abs(k.lon) <= 180 && k.bis > 0)
      .slice(-LICHT.kerze.max).map(k => ({ lat: k.lat, lon: k.lon, bis: Math.floor(k.bis) })),
    netz: Object.fromEntries(WERKE.filter(w => Object.hasOwn(netz, w.k) && netz[w.k] === true).map(w => [w.k, true])),
    gesendet: Object.fromEntries(NETZ.filter(k => Object.hasOwn(ges, k) && zahl(ges[k], 0, 1e14) > 0).map(k => [k, zahl(ges[k], 0, 1e14)])),
    an: r.an === true, anTag: typeof r.anTag === 'string' && /^\d{4}-\d\d-\d\d$/.test(r.anTag) ? r.anTag : '', gefeiert: r.gefeiert === true, ruether: r.ruether === true, ohne: r.ohne === true, gerochen: r.gerochen === true,
    verbraucht: zahl(r.verbraucht, 0, 1e6), stops: zahl(r.stops, 0, 1e6), faenge: zahl(r.faenge, 0, 1e6),
    siege: zahl(r.siege, 0, 1e6), kerzenN: zahl(r.kerzenN, 0, 1e6),
  };
}

// Kalendertag 'JJJJ-MM-TT' (Ortszeit): s.anTag merkt den Tag, an dem das Licht anging (Stromrechnung in der Nachfrist des Finales)
export const tagVon = t => { const d = new Date(+t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ---------- Licht ----------
export const stufe = s => WERKE.filter(w => s.netz[w.k]).length;                 // Stadtteile am Netz, 0 bis 7
const rest = s => ({ aus: 0, handy: s.akku, lampe: s.lampe, grube: s.grube }[s.quelle]);
export const leuchtet = s => rest(s) > 0;                                        // die gewählte Quelle hat noch Saft
export const radius = s => (leuchtet(s) ? LICHT.quellen[s.quelle].r : LICHT.blind) + LICHT.stufe * stufe(s);
export const kerzenAn = (s, jetzt) => s.kerzen.filter(k => k.bis > jetzt);

// Sekundentakt: Die gewählte Quelle brennt herunter, das Handy lädt, wenn es aus ist. inv = api.inv. Liefert 'leer', wenn die Quelle
// in diesem Takt ausgegangen ist (und kein Nachschub da war), sonst null.
export function lichtTick(s, jetzt, inv) {
  const dt = s.t ? Math.max(0, jetzt - s.t) : 0, wach = Math.min(dt, LICHT.takt), Q = LICHT.quellen, vorher = leuchtet(s);
  s.t = jetzt;
  s.kerzen = kerzenAn(s, jetzt);
  const ruhe = s.quelle === 'handy' ? dt - wach : dt;
  if (s.quelle === 'handy') s.akku = Math.max(0, s.akku - wach);
  s.akku = Math.min(Q.handy.voll, Math.floor(s.akku + ruhe * LICHT.laden));
  const feld = { lampe: 'lampe', grube: 'grube' }[s.quelle];
  if (feld) {
    for (let offen = wach; ;) {
      if (s[feld] <= 0 && !nachlegen(s, s.quelle, inv)) break; // nächste Batterie bzw. Lampe, solange welche da sind
      if (offen <= 0) break;
      const n = Math.min(offen, s[feld]);
      s[feld] -= n; offen -= n;
    }
  }
  return vorher && !leuchtet(s) ? 'leer' : null;
}
function nachlegen(s, q, inv) {
  const Q = LICHT.quellen[q];
  if (!inv.take(Q.braucht)) return false;
  s[q] = Q.voll;
  if (q === 'lampe') s.verbraucht++;
  return true;
}
// Quelle wählen (Knopf im Screen). { ok, text }
export function waehle(s, q, inv) {
  const Q = LICHT.quellen[q];
  if (!Q) return { ok: false, text: '' };
  if (Q.braucht && s[q] <= 0 && !nachlegen(s, q, inv)) {
    return { ok: false, text: q === 'lampe' ? 'Keine Batterie. Batterien gibt es nur für Fänge, Stops und Missionen.' : 'Keine Grubenlampe. Die gibt es nur für Arenasiege, und selten.' };
  }
  s.quelle = q;
  return { ok: true, text: q === 'aus' ? 'Licht aus. Das Handy lädt.' : q === 'handy' && s.akku <= 0 ? 'Akku leer. Das Handy lädt erst, wenn das Licht aus ist.' : `${Q.name} an.` };
}

// ---------- Ereignisse ----------
// Stop gedreht: Die Kerze brennt eine Stunde (Lichtinsel), jeder 2. Stop bringt eine Batterie. { batterie }
export function beiStop(s, e, jetzt, inv) {
  if (Number.isFinite(e?.lat) && Number.isFinite(e?.lon)) {
    s.kerzen = [...s.kerzen.filter(k => k.lat !== e.lat || k.lon !== e.lon), { lat: e.lat, lon: e.lon, bis: jetzt + LICHT.kerze.ms }].slice(-LICHT.kerze.max);
    s.kerzenN++;
  }
  s.stops++;
  const batterie = s.stops % LICHT.batterie.stop === 0;
  if (batterie) inv.add('batterie');
  return { batterie };
}
// Fang: jeder 3. bringt eine Batterie; Viktor im Dunkeln gefangen = am Geruch gefunden. { batterie, gerochen }
export function beiFang(s, e, inv) {
  s.faenge++;
  const batterie = s.faenge % LICHT.batterie.fang === 0, gerochen = e?.id === 'viktor' && !s.gerochen;
  if (batterie) inv.add('batterie');
  if (gerochen) s.gerochen = true;
  return { batterie, gerochen };
}
// Arenasieg: selten eine Grubenlampe. true = gefunden
export function beiSieg(s, inv, rng = Math.random) {
  s.siege++;
  if (rng() >= LICHT.grube.chance && s.siege < LICHT.grube.sicher) return false;
  s.siege = 0;
  inv.add('grubenlampe');
  return true;
}

// ---------- Netz zurück ----------
// Stand aus den eigenen Missionen und dem gemeinsamen Fach der Online-Welt zusammenführen. Liefert, was neu ist:
// [{ art: 'werk', w, von (Kennung aus dem Fach | null), ich }, { art: 'an' }, { art: 'ruether' }]
export function netzTick(s, api) {
  const fach = api.online.fach(ART) || {}, out = [];
  for (const w of WERKE) {
    const ich = api.done(w.mission);
    if (s.netz[w.k] || !(ich || plain(fach[w.k]))) continue;
    s.netz[w.k] = true;
    out.push({ art: 'werk', w, von: fach[w.k]?.von ?? null, ich });
  }
  if (!s.an && (api.done(FINALE) || plain(fach.licht))) {
    s.an = true;
    s.anTag = tagVon(api.now());
    s.ohne = s.verbraucht === 0 && WERKE.some(w => api.done(w.mission)); // Erfolg „Ohne Batterie durch“
    out.push({ art: 'an' });
  }
  if (!s.ruether && stufe(s) === WERKE.length) { s.ruether = true; out.push({ art: 'ruether' }); }
  return out;
}
// Eigene Erfolge an die Online-Welt melden: höchstens eine Nachricht je Takt, dieselbe frühestens nach LICHT.senden wieder
// (falls sie nicht ankam). Liefert den gesendeten Merker oder null.
export function sendeTick(s, api, jetzt) {
  if (!api.online.live) return null;
  const fach = api.online.fach(ART) || {};
  const k = [...WERKE.filter(w => api.done(w.mission)).map(w => w.k), ...(api.done(FINALE) ? ['licht'] : [])]
    .find(x => !plain(fach[x]) && Math.abs(jetzt - (s.gesendet[x] || 0)) >= LICHT.senden);
  if (!k) return null;
  s.gesendet[k] = jetzt;
  Promise.resolve(api.online.send(ART, { k })).catch(() => {});
  return k;
}
// Wer hat den Stadtteil geschaltet? Name aus der Online-Welt, 'dir' für die eigene Mission, '' wenn unbekannt
export function schalter(w, api) {
  if (api.done(w.mission)) return 'dir';
  const von = api.online.fach(ART)?.[w.k]?.von;
  return (von && api.online.players().find(p => p.id === von)?.nickname) || '';
}
export const sichtbar = (w, s, jetzt) => !!s.netz[w.k] || jetzt >= von(w.ab); // vor seinem Termin steht ein Werk nirgends

// ---------- Kartendeko: dunkle Fenster mit Kerze, Notstromaggregate ----------
// Feste Plätze in einem Raster um den Spieler (bleiben stehen, wenn er weitergeht): [{ id, art: 'fenster' | 'aggregat', lat, lon }]
const ZELLE = 0.0015, BREIT = 1.6;
const hash = (x, y, k) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(k + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function dekoUm(pos) {
  if (!pos || !Number.isFinite(pos.lat) || !Number.isFinite(pos.lon)) return [];
  const cx = Math.round(pos.lon / (ZELLE * BREIT)), cy = Math.round(pos.lat / ZELLE), out = [];
  for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) {
    const h = hash(x, y, 0);
    if (h >= 0.42) continue;
    const art = h < 0.3 ? 'fenster' : 'aggregat';
    out.push({ id: `${art}-${x}-${y}`, art, lat: (y + (hash(x, y, 1) - 0.5) * 0.8) * ZELLE, lon: (x + (hash(x, y, 2) - 0.5) * 0.8) * ZELLE * BREIT });
  }
  return out;
}
