// Servicegänge, Kart selbst fahren: Ziel wählen (Blatt „Wohin?“ oder Tipp auf den Boden), das Kart hält die rechte Spur und die Schilder ein; „Gas“ drückt alles durch,
// „Bremse“ ist eine Vollbremsung mit Spur auf dem Beton. Dazu der Verkehr der anderen, die Brandtore und die Hubzeit der vier Fahrzeuglifte.
// Rechnet je Bild in takt (Bildschicht ../bild/gaenge.js), malt nichts. R ist flüchtig: Nach dem Laden steht das Kart, wo es war. Tests: test/park/gaenge-kart.test.mjs
import { rnd, wirke, traeger } from '../../ibiza/kern.js';
import { stoerfaelle, parkuhr } from '../simwelt.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { weg, stelle, amGang, TORE, KANTEN, ZUGAENGE, kmh, feld, VOLL } from './netz.js';
import { schritt, bremsweg, neu as wagen, ARTEN, RECHTS } from './fahren.js';
import { verkehr } from './verkehr.js';
import { fach, jetzt, torGrund, gesperrt, lies, stelleVon } from './stand.js';

export const UNTEN = 'park-gaenge', HUB = 8, TOR_S = 8; // Sekunden: Hub eines Lifts (Legende hub), Laufzeit eines Brandtors
ARTEN.gruppe = { l: 2.5, b: 1.5, v: VOLL }; ARTEN.kehrgross = { l: 3, b: 1.3, v: feld(12) };
const JE_FELD = 1 / 30, LAEDT = 1.5, MATT = 10; // Ladung: Prozent je Feld (3,8 km mit einer Ladung), je Urlaubsminute an der Säule; darunter kriecht es
// Viersitzer: Kennung, Name, Farbe, Platz [x, y] in Feldern, Blickrichtung
export const KARTS = {
  'gaenge-kart-1': { name: 'Viersitzer 1 · Depot', farbe: '#C8432F', platz: [373.7, 366.9], w: 0 }, 'gaenge-kart-2': { name: 'Viersitzer 2 · Depot', farbe: '#2F6FB4', platz: [377.6, 366.9], w: 0 },
  'gaenge-kart-maschinen': { name: 'Viersitzer Maschinen', farbe: '#CE6830', platz: [207, 322.2], w: 0 }, 'gaenge-kart-hafen': { name: 'Viersitzer Hafen', farbe: '#3474B8', platz: [144.4, 191.2], w: 0 },
  'gaenge-kart-dschungel': { name: 'Viersitzer Dschungel', farbe: '#3E8E4E', platz: [307.1, 136.2], w: 0 }, 'gaenge-kart-polar': { name: 'Viersitzer Polar', farbe: '#70B0D6', platz: [395.4, 232.2], w: 0 },
  'gaenge-kehrmaschine': { name: 'Aufsitz-Reinigungsmaschine', farbe: '#2E9E93', platz: [381.9, 366.9], w: 0, art: 'kehrgross' },
};
export const IDS = Object.keys(KARTS);
// Ziele für das Blatt „Wohin?“, je Gegend: die Räume und Zugänge aus dem Ortsverzeichnis
const ZIEL_ART = new Set(['zentrale', 'buero', 'technik', 'bereitschaft', 'lager', 'umkleide', 'depot', 'werkstatt', 'ruheraum', 'fahrzeuglift', 'zugang']);
const GEGEND = { betrieb: 'Betriebshof', maschinen: 'Reich der Maschinen', hafen: 'Hafenstadt', dschungel: 'Dschungelabenteuer', polar: 'Polarlichterwelt' };
export const ZIELE = Object.entries(ORTE).filter(([id, o]) => id.startsWith(`${UNTEN}.`) && ZIEL_ART.has(o.kind)).map(([id, o]) => ({ id, name: o.name.split(' · ')[0], art: o.kind, gegend: Object.keys(GEGEND).find(g => o.tags.includes(g)) || 'betrieb', p: o.kind === 'zugang' ? [o.rect[0] + 1.5, o.rect[1] + 1.5] : o.kind === 'fahrzeuglift' ? [o.rect[0] + 2.5, o.rect[1] + 2.5] : [(o.rect[0] + o.rect[2] + 1) / 2, (o.rect[1] + o.rect[3] + 1) / 2] }));
const BUEHNE = { maschinen: [185.6, 329.2], hafen: [206.7, 139.8], dschungel: [318.8, 198.0], polar: [394.1, 337.4] }; // Mitte der gemalten Bühne (tools/park/gaenge_raeume.py LIFTE), die Tür liegt davor
export const LIFTE = Object.entries(ORTE).filter(([, o]) => o.kind === 'fahrzeuglift').map(([id, o]) => ({ id, name: o.name, buehne: BUEHNE[id.split('lift-')[1]], unten: o.spots.lift[0].slice(0, 2), oben: o.spots.tuer[0][2].split(':')[1].split(',').map(Number) }));

let salz = 0; const wuerfel = () => rnd(++salz, 4711);
export const R = neu();
function neu() { return { V: verkehr(wuerfel), eigen: null, id: '', gas: false, bremse: false, ziel: null, spuren: [], tor: TORE.map(() => 0), zu: TORE.map(() => ''), sperren: [], lecks: [], hub: null, mit: null, durch: null, weiter: null, u: null, lageAb: 0, einsatz: false, tore: false, min: 600, gemeldet: {}, t: 0, naechste: null, akku: 100 }; }
export const zuruecksetzen = () => { salz = 0; Object.assign(R, neu()); }; // Tests

// ---------- Ladung ----------
export function ladung(s, l, id) { const a = fach(s).akku[id]; return !a ? 100 : a.ab ? Math.min(100, a.p + (jetzt(l) - a.ab) * LAEDT) : a.p; } // ab: hängt seither an der Säule
export const anSaeule = (s, l, id) => { fach(s).akku[id] = { p: ladung(s, l, id), ab: jetzt(l) }; };
// Wo ein Kart gerade steht (ohne das, in dem die Gruppe sitzt): heute abgestellt oder an seinem Platz
export const stehtBei = (s, l, id) => { const m = s.fzg[id], K = KARTS[id]; return m?.tag === l.tag ? { karte: m.karte, x: m.x, y: m.y, w: m.w ?? 0 } : { karte: UNTEN, x: K.platz[0], y: K.platz[1], w: K.w }; };
export const geparkt = (s, l, karte) => IDS.filter(id => id !== s.in).map(id => ({ id, ...stehtBei(s, l, id) })).filter(q => q.karte === karte);

// ---------- Losfahren ----------
/** Ziel setzen: p Felder, name fürs Schild. Ein Ziel hinter der Bucht (heimwärts) endet auf dem Stellplatz, jedes andere auf der Spur davor. → Weg gefunden? */
export function fahreNach(p, name = '', park = null) {
  const f = R.eigen; if (!f) return false;
  const zu = [...R.sperren, ...TORE.filter(t => R.zu[t.nr]).map(t => t.kante)], w = weg([f.x, f.y], p, zu) || weg([f.x, f.y], p, R.sperren) || weg([f.x, f.y], p);
  if (!w) return false;
  const q = stelle(w, 0, RECHTS), e = stelle(w, w.len, RECHTS), dreht = Math.cos(q.w - f.w) < 0.2;
  Object.assign(f, { weg: w, s: 0, quer: RECHTS, spur: null, wartet: 0, um: 0, v: dreht ? 0 : f.v, ab: [f.x - q.x, f.y - q.y], hin: park ? [park[0] - e.x, park[1] - e.y] : null, faehrt: true });
  R.ziel = { p, name, umweg: w.len > (weg([f.x, f.y], p)?.len ?? 0) + 5 }; return true;
}
const mischt = (d, l) => { const u = Math.max(0, Math.min(1, d / l)); return u * u * (3 - 2 * u); };
function lage(s) { // this: das Kart. Stelle im Bild bei s: Spur, dazu am Anfang der Rest des Wegs aus der Bucht, am Ende der in den Stellplatz
  const f = this, wo = t => { const q = stelle(f.weg, t, f.quer), la = Math.hypot(...f.ab) * 1.4 + 0.01, a = 1 - mischt(t, la), lh = f.hin ? Math.hypot(...f.hin) * 1.4 + 0.01 : 1, h = f.hin ? mischt(t - (f.weg.len - lh), lh) : 0; return { x: q.x + f.ab[0] * a + (f.hin ? f.hin[0] * h : 0), y: q.y + f.ab[1] * a + (f.hin ? f.hin[1] * h : 0), w: q.w }; };
  const p = wo(s), v = wo(Math.min(f.weg.len, s + 0.15)), dx = v.x - p.x, dy = v.y - p.y; return Math.hypot(dx, dy) > 0.004 ? { ...p, w: Math.atan2(dy, dx) } : p;
}
const lenkt = (f, dt) => { const d = Math.atan2(Math.sin(f.w - f.wBild), Math.cos(f.w - f.wBild)); if (f.v > 0.05) f.wBild += Math.max(-9 * dt, Math.min(9 * dt, d)); f.w = f.wBild; };

// ---------- Was unterwegs geschieht ----------
const sagGleich = (c, k, w) => { wirke(w, k); c.fertig(k); };
const ruft = (p, text) => ({ art: 'ruft', karte: UNTEN, at: [Math.floor(p[0]), Math.floor(p[1])], text, ms: 2200 });
function geschah(c, k, f, l) {
  const z = fach(c.s);
  for (const was of l) {
    if (was === 'quietscht') { if (!f.quietscht) { sagGleich(c, k, { ton: [{ f: 1500, t: 0.35, f2: 900, type: 'sawtooth' }] }); R.spuren.push({ x: f.x, y: f.y, w: f.w, l: 0, t: R.t }); if (R.spuren.length > 14) R.spuren.shift(); } f.quietscht = 0.25; }
    else if (was === 'vorbei' || was === 'hupt') { if (was === 'hupt' && R.t > (f.hupt || 0)) { f.hupt = R.t + 3; sagGleich(c, k, { ton: 'alarm' }); } }
    else if (was.schritt && R.t > (R.gemeldet.schritt || 0)) { R.gemeldet.schritt = R.t + 4; z.schnell++; const Z = ZUGAENGE.find(q => q.name === was.schritt); sagGleich(c, k, { effekt: ruft(Z.at, ['Schritttempo!', 'He! Hier kommen Leute raus!', 'Neun km/h! Neun!'][z.schnell % 3]) }); }
    else if (was.tor != null && R.t > (R.gemeldet.tor || 0)) { R.gemeldet.tor = R.t + 12; c.sag(`Brandtor zu: ${R.zu[was.tor]}. Fahrzeuge bleiben davor, zu Fuß geht es durch die Schlupftür.`, 3600); }
    else if (was === 'rempelt') rempler(c, k, f);
    else if (was === 'gestreift' && R.t > (R.gemeldet.gestreift || 0)) { R.gemeldet.gestreift = R.t + 3; const o = naechster(f); if (o) sagGleich(c, k, { effekt: ruft([o.x, o.y], 'Mein Fehler! Fahrt ihr zuerst.') }); }
    else if (was === 'da') { f.faehrt = false; R.gas = false; const n = R.ziel?.name; R.ziel = null; if (n) c.sag(`${n}. Ihr seid da.`, 2200); }
  }
}
// Zusammenstoß: Es bebt, der Fahrer steigt aus dem Wagen und will etwas dazu hören. Beim dritten am selben Tag steigt die Gruppe aus, und der Fuhrpark hat die Schlüssel
export const FAHRER = ['Herr Rabe', 'Frau Sievers', 'Herr Okafor', 'Frau Tietz', 'Herr Tarnow', 'Frau Marquardt'];
const naechster = f => R.V.autos.filter(q => Math.hypot(q.x - f.x, q.y - f.y) < 6).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0];
function rempler(c, k, f) {
  const z = fach(c.s), o = naechster(f), id = R.id;
  if (z.rempler.tag !== c.L.tag) z.rempler = { tag: c.L.tag, n: 0 }; const n = ++z.rempler.n; R.gas = false; f.v = 0; z.sperre = n >= 3;
  const wer = o ? FAHRER[o.fahrer % FAHRER.length] : 'Jemand', was = { transporter: 'Transporter', kehr: 'Reinigungsmaschine', rettung: 'Rettungswagen' }[o?.art] || 'Kart'; if (o) { o.raus = 20; o.v = 0; }
  if (z.sperre) nimmWeg(c, k, id);
  sagGleich(c, k, { ton: 'hit', laune: -4, effekt: [{ art: 'bebt', gruppe: true }, { art: 'fliegt', gruppe: true, was: 'schild', n: 3, r: 2 }], zaehle: 'gaenge-rempler', tun: { frei: true, rede: { id: 'gaenge-fahrer', name: `${wer} · ${was}`, ohneMerk: true, rede: [z.sperre
    ? { sagt: 'Das war heute der dritte. Danke, aussteigen. Mein Kollege fährt euer Kart zurück, den Schlüssel bekommt Herr Radtke im Kart-Depot.', wahl: [{ text: 'Zu Herrn Radtke.', wirkung: { reise: `${UNTEN}.kart-depot` } }, { text: 'Ich bin der Eigentümer.', wirkung: { ruf: { personal: -2 } }, sagt: 'Dann gehört Ihnen die Beule. Der Schlüssel liegt trotzdem bei Herrn Radtke.' }, { text: 'Dann gehen wir zu Fuß.', wirkung: { ruf: { personal: 1 } }, sagt: 'Links halten. Da kommt immer einer.' }] }
    : { sagt: [`Rechts fahren! ${was}, vier Meter lang, den übersieht man nicht.`, 'Das war heute schon der zweite. Beim dritten sind die Schlüssel weg.'][n - 1],
      wahl: [{ text: 'Unsere Schuld. Geht es Ihnen gut?', wirkung: { ruf: { personal: 1 } }, sagt: 'Mir ja. Ihm nicht. Weiterfahren, rechts bleiben.' }, { text: 'Ich bin der Eigentümer.', wirkung: { ruf: { personal: -2 } }, sagt: 'Dann gehört Ihnen die Beule.' }] }] } } });
}
// Kein Schlüssel, kein Kart: Die Gruppe steigt aus, ein Kollege fährt es heim auf seinen Platz
function nimmWeg(c, k, id) {
  const f = R.eigen, heim = f && weg([f.x, f.y], KARTS[id].platz, R.sperren); sagGleich(c, k, { steig: false }); delete c.s.fzg[id];
  if (heim) R.V.autos.push(wagen(f.art, 'technik', heim, { nr: ++R.V.nr, farbe: 0, fahrer: R.V.nr, lack: KARTS[id].farbe, raus: 4, ohneMann: true }));
}
export const inKart = s => (KARTS[s.in] ? s.in : '');
/** An welchem Lift steht die Gruppe (mit oder ohne Kart)? */
export const amLift = (karte, x, y, r = 5) => LIFTE.find(l => { const p = karte === UNTEN ? l.unten : [l.oben[0] + 0.5, l.oben[1] + 0.5]; return Math.hypot(p[0] - x, p[1] - y) < r; }) || null;
/** Hub: acht Sekunden, dann dann(). Solange steht alles still. Unten fahren alle auf der Bühne mit, oben steht man vor der Kulissentür */
export function hebe(lift, hinauf, dann) { if (R.hub || !R.u) return false; const [x, y] = hinauf ? lift.buehne : [R.u.x, R.u.y]; R.hub = { lift, hinauf, rest: HUB, dann, x, y }; return true; }

// ---------- Ein Bild ----------
const RETTUNG = new Set(['sicherheit-notfall', 'sicherheit-kind', 'sicherheit-gedraenge']);
export function lageNeu(k) { // zweimal je Sekunde: Tore, Sperren, Störfälle
  TORE.forEach(t => { R.zu[t.nr] = torGrund(k, t.nr); }); R.sperren = gesperrt(k); R.lecks = (lies(k, 'netze')?.wartung?.schaeden || []).filter(s => s.art === 'Rohrbruch' && !s.dicht).map(s => stelleVon(s.kante).at); R.einsatz = stoerfaelle(k).some(a => RETTUNG.has(a.ereignis)); R.tore = R.zu.some(Boolean); R.min = parkuhr(k)?.minute ?? k.l.min % 1440;
}
const still = c => { for (const u of c.v.st.units) { u.path = []; u.goal = null; u.intent = null; } c.v.st.speedMult = 0; };
export function takt(c, dt) {
  const s = c.s, unten = c.karte === UNTEN; dt = Math.min(dt, 250) / 1000; R.t += dt; R.u = c.u;
  if (R.weiter) { const f = R.weiter, k = c.kx(); R.weiter = null; f(k); c.fertig(k); return; }
  if (R.t >= R.lageAb) { R.lageAb = R.t + 0.5; lageNeu(c.kx()); }
  R.tor = R.tor.map((p, i) => Math.max(0, Math.min(1, p + (R.zu[i] ? dt : -dt) / TOR_S)));
  if (R.hub) { // ein Kart rollt auf die Bühne, wer zu Fuß ist, geht hinauf
    const h = R.hub, U = c.v.st.units; still(c); if (U.some(u => Math.hypot(u.x - h.x, u.y - h.y) > 9)) { R.hub = null; return; } // versetzt: Der Lift fährt leer
    if (h.hinauf && s.in && R.eigen) { const f = R.eigen, z = Math.min(1, dt * 4), x = f.x, y = f.y; f.x += (h.x - f.x) * z; f.y += (h.y - f.y) * z; f.xBild = f.x; f.yBild = f.y; if (Math.hypot(f.x - x, f.y - y) > 0.01) f.wBild = Math.atan2(f.y - y, f.x - x); setzHin(c, f); } else if (h.hinauf) U.forEach((u, i) => { const z = Math.min(1, dt * 5); u.x += (h.x + (i % 3 - (Math.min(U.length, 3) - 1) / 2) * 1.05 - u.x) * z; u.y += (h.y + 0.3 + Math.floor(i / 3) - u.y) * z; });
    if ((h.rest -= dt) <= 0) { R.hub = null; h.dann(); } return;
  }
  if (R.mit && R.mit.karte === c.karte) { // das Kart ist mit durch den Lift gekommen: Die Gruppe sitzt schon wieder darin
    const { id, w } = R.mit; R.mit = null; s.fzg[id] = { tag: c.L.tag, karte: c.karte, x: c.u.x, y: c.u.y, w }; const k = c.kx(); wirke({ steig: id }, k); c.fertig(k);
  }
  if (inKart(s) && fach(s).sperre) nimmWeg(c, c.kx(), inKart(s)); // so geladen oder hineingesetzt: ohne Schlüssel fährt keiner
  const id = inKart(s);
  if (id !== R.id) { if (R.eigen) { if (s.fzg[R.id]) s.fzg[R.id].w = R.eigen.wBild; if (Math.hypot(R.eigen.x - KARTS[R.id].platz[0], R.eigen.y - KARTS[R.id].platz[1]) < 5) anSaeule(s, c.L, R.id); /* nah am Platz stellt der Rahmen es zurück */ } R.id = id; R.eigen = null; R.ziel = null; R.gas = R.bremse = false; }
  if (!unten) { if (id) { c.v.st.speedMult = 1.1; obenFahren(c, id); } return; }
  if (!R.um) fach(s).unten = true; // im Investorenflug ist nur die Kamera hier
  const p = c.u ? [c.u.x, c.u.y] : null; if (!p) return;
  if (id && !R.eigen) { const q = stehtBei(s, c.L, id), nah = Math.hypot(q.x - p[0], q.y - p[1]) < 8, x = nah ? q.x : p[0], y = nah ? q.y : p[1]; R.eigen = { eigen: true, art: KARTS[id].art || 'gruppe', klasse: 'technik', x, y, w: q.w, wBild: q.w, v: 0, s: 0, quer: RECHTS, weg: null, faehrt: false, ab: [0, 0], lage }; for (const a of [fach(s).akku[id] ||= { p: 100, ab: 0 }]) { a.p = ladung(s, c.L, id); a.ab = 0; } if (!fach(s).fahrschule) { fach(s).fahrschule = true; c.sag('Ziel antippen, das Kart fährt hin und hält sich rechts. Gas fährt schneller, als die Schilder erlauben. Bremse hält sofort.', 7000); } }
  const f = R.eigen, z = fach(s), n = Math.max(1, Math.ceil(dt / 0.034)), h = dt / n;
  if (f) {
    const u = c.u, ziel = u.goal || (u.path?.length ? { x: u.path.at(-1)[0] ?? u.path.at(-1).x, y: u.path.at(-1)[1] ?? u.path.at(-1).y } : null); // Tipp auf den Boden: Dorthin geht es, auf der richtigen Spur
    if (ziel && Math.hypot(ziel.x - f.x, ziel.y - f.y) > 2) { const heim = KARTS[id].platz, zuHaus = Math.hypot(ziel.x - heim[0], ziel.y - heim[1]) < 4; fahreNach([ziel.x, ziel.y], '', zuHaus ? heim : null); }
    still(c); R.akku = z.akku[id].p;
  }
  const leute = f ? [] : c.v.st.units.map(u => [u.x, u.y]), weste = !f && traeger(s, 'gaenge-warnweste').length > 0;
  const steht = geparkt(s, c.L, UNTEN).filter(q => amGang([q.x, q.y]).d < 1.6).map(q => ({ ...q, art: KARTS[q.id].art || 'gruppe', klasse: 'technik', eigen: true, v: 0, still: 99 })); // auf der Fahrbahn abgestellt: Die anderen fahren links vorbei
  for (let i = 0; i < n; i++) {
    for (const e of R.V.takt(h, { p: R.um || p, min: R.min, eigen: f?.weg ? f : null, steht, leute, weste, zu: nr => R.tor[nr] > 0.25, gesperrt: R.sperren, einsatz: R.einsatz, tore: R.tore })) andere(c, e);
    if (f && !f.faehrt) { f.hat = []; f.still = (f.still || 0) + h; } // steht: hält keine Kreuzung mehr frei
    if (!f?.faehrt) continue;
    f.gas = R.gas; f.bremse = R.bremse; f.vmax = z.akku[id].p < MATT ? feld(10) : undefined; const s0 = f.s;
    const l = schritt(f, h, { andere: [...R.V.autos, ...steht].filter(o => !(o.raus > 0 && Math.hypot(o.x - f.x, o.y - f.y) < 6)), zu: nr => R.tor[nr] > 0.25 }); lenkt(f, h);
    z.akku[id].p = Math.max(0, z.akku[id].p - (f.s - s0) * JE_FELD); f.quietscht = Math.max(0, (f.quietscht || 0) - h); if (f.quietscht > 0 && R.spuren.length) { const q = R.spuren.at(-1); q.l = Math.hypot(f.x - q.x, f.y - q.y); }
    if (R.spuren.length && f.quietscht > 0 && R.spuren.at(-1).l > bremsweg(VOLL) + 1) f.quietscht = 0;
    geschah(c, c.kx(), f, l);
  }
  if (f && inKart(s) === id) { // vorn links sitzt, wer steuert
    setzHin(c, f);
    s.fzg[id] = { tag: c.L.tag, karte: UNTEN, x: f.x, y: f.y, w: f.wBild };
    const m = f.faehrt && f.weg.marken.find(q => q.s > f.s + 0.5 && (q.art !== 'tor' || R.zu[q.nr])); R.naechste = m ? { ...m, d: (m.s - f.s) * 1.28 } : null;
  }
}
export const SITZE = [[0.32, -0.38], [0.32, 0.38], [-0.68, -0.38], [-0.68, 0.38]]; // vier Plätze: Felder nach vorn, nach rechts
function setzHin(c, f) { const l = [c.u, ...c.v.st.units.filter(u => u !== c.u)], dx = Math.cos(f.wBild), dy = Math.sin(f.wBild); l.forEach((u, i) => { const a = SITZE[i % 4][0], q = SITZE[i % 4][1]; u.x = f.x + dx * a - dy * q; u.y = f.y + dy * a + dx * q - 0.25; }); }
function obenFahren(c, id) { const u = c.u, m = c.s.fzg[id] ||= { tag: c.L.tag, karte: c.karte, x: u.x, y: u.y, w: 0 }, d = Math.hypot(u.x - m.x, u.y - m.y); if (d > 0.02) m.w = Math.atan2(u.y - m.y, u.x - m.x); Object.assign(m, { tag: c.L.tag, karte: c.karte, x: u.x, y: u.y }); }
function andere(c, { auto: o, was }) { // was die anderen Fahrer tun, sieht und hört man in der Nähe
  const d = Math.hypot(o.x - c.u.x, o.y - c.u.y); if (d > 12) return;
  const k = c.kx();
  if (was === 'hupt') sagGleich(c, k, { ton: [{ f: 420, t: 0.18 }, { f: 420, t: 0.25 }], effekt: ruft([o.x, o.y], ['Platz da!', 'Rechts gehen!', 'Achtung, Verkehr!', 'Der Gang ist kein Spielplatz.'][o.fahrer % 4]) });
  else if (was === 'schiebt' && !R.eigen && !c.s.in) { const g = amGang([c.u.x, c.u.y]), q = KANTEN[g.kante], nx = -Math.sin(o.w), ny = Math.cos(o.w), links = -1; if (q) c.v.geh?.(Math.floor(g.x + nx * links * 1.5), Math.floor(g.y + ny * links * 1.5)); } // zur Seite, auf die linke Spur des Fahrers
}
export { kmh, GEGEND };
