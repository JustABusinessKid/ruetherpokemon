// Ibiza-Welt, Paket „chaos“: das Gewitter, reine Rechnung ohne DOM. Akte, Blitze, Donner, Wolkenkante und Regenwand folgen nur aus Tag, Uhr und rnd(): Beide Spieler
// sehen denselben Blitz zur selben Zeit, und wer mitten hinein lädt, steht mitten darin. Zwei Quellen: das Ereignis chaos-sturm (zweimal die Woche, 90 Urlaubsminuten) und das
// echte Unwetter (js/quest/ibiza-weather.js, showers). Das Bild dazu: ../bild/gewitter.js, was die Welt daraus macht: gewitter-welt.js.
// uhr.js (himmelIm) und wind.js lesen diese Datei: Sie darf darum oben nichts aus uhr.js benutzen, nur zur Laufzeit.
import { rnd, hashStr, REG, weltDef } from '../kern.js';
import { ereignisZeiten, tagBeginn } from '../uhr.js';
import { schauerBei, showers } from '../../quest/ibiza-weather.js';
import { PALMEN } from '../bild/kronen.gen.js';

export const GEWITTER = 'chaos-sturm', AKTE = ['aufzug', 'front', 'hoch', 'abzug', 'danach'], FELD_M = 2.5; // ein Feld der Karte = 2,5 m (tools/ibiza/frame.py)
const H = hashStr('gewitter'), MIN = 5000, SCHALL = 343, STAUCH = 2; // STAUCH: Spielmaß, der Donner braucht nur die halbe Zeit
export const PLAN = { aufzug: 0, front: 20, hoch: 28, abzug: 60, danach: 76, ende: 90 }, NACH = 45; // Urlaubsminuten nach Beginn; NACH: so lange dampft und tropft es hinterher
// Eine zweite Welt bringt ihr eigenes Gewitter mit: weltDef().gewitter = { ziele (Form wie ZIELE), feldM, hoehe (Zeilen der Hauptkarte), plan (wie PLAN), zeiten(tag) → [{ von }],
// bei(b, view, karte) → Einschlag im Bild | null, rufe (wie RUFE in gewitter-welt.js), hoehen(v) → Höhenkarte um den Ausschnitt | null (../bild/gewitter-malen.js hoehenkarte), still(karte) = dort sieht man nichts davon }. Ohne das gilt überall Ibiza
const eigen = () => weltDef().gewitter, HOEHE = 224;
export const feldM = () => eigen()?.feldM ?? FELD_M, hoehe = () => eigen()?.hoehe ?? HOEHE, planVon = () => eigen()?.plan ?? PLAN, zieleVon = () => eigen()?.ziele ?? ZIELE;
const zeiten = tag => { const E = REG.ereignisse.get(GEWITTER); return eigen()?.zeiten(tag) ?? (E ? ereignisZeiten(E, tag) : []); };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a || 1)); return t * t * (3 - 2 * t); };

// ---------- Wo es einschlägt: echte Stellen der Karte, um jeden Hauptplatz vier, dazu abgelegene ----------
// at = Fußpunkt in Feldern · hoch = so viele Felder darüber trifft der Blitz (Mastspitze, Krone). Die vier eines Platzes liegen so, dass man sie von dort auf dem Handy
// im Bild hat (fünf Felder zur Seite, sieben hinauf, zehn hinunter; weiter oben hängen Wolken und Anzeigen davor): Wer das Gewitter über an einem Hauptplatz steht, sieht drei Einschläge mit Bolzen
const P = (id, name, x, y) => { const p = PALMEN.map(([a, b, R, art]) => ({ x: a / 32, y: b / 32, R, art, d: Math.hypot(a / 32 - x, b / 32 - y) })).sort((a, b) => a.d - b.d)[0]; return { id, name, art: 'palme', at: [p.x, p.y + 0.8], hoch: 0.8, palme: p }; };
const Z = (id, name, art, x, y, hoch = 0) => ({ id, name, art, at: [x, y], hoch });
export const ZIELE = {
  vorfahrt: [Z('schirm-vorfahrt', 'Sonnenschirm an der Vorfahrt', 'mast', 87.7, 66.3, 0.9), P('palme-lobby', 'Palme vor der Lobby', 83.8, 62.2), Z('bordstein', 'Bordstein an der Vorfahrt', 'platz', 84.8, 60.8), Z('vorplatz', 'Pflaster vor der Lobby', 'platz', 85.5, 65.5)],
  pool: [P('palme-pool', 'Palme am großen Pool', 61.5, 110.8), Z('becken', 'Großer Pool', 'meer', 57.5, 100.8), Z('schirm-pool', 'Sonnenschirm in Reihe zwei', 'mast', 55.4, 106.8, 0.9), Z('pflaster', 'Pflaster am großen Pool', 'platz', 60.5, 104.5)],
  oval: [P('palme-oval', 'Palme am ovalen Pool', 76, 117), Z('becken-oval', 'Ovaler Pool', 'meer', 81.5, 121.5), Z('schirm-oval', 'Sonnenschirm am ovalen Pool', 'mast', 78.3, 117.9, 0.9), Z('wiese-oval', 'Wiese am ovalen Pool', 'platz', 76.5, 128.5)],
  insel: [P('palme-wi', 'Palme am Pool White Island', 175.5, 139.9), Z('becken-wi', 'Pool White Island', 'meer', 166, 144.5), P('palme-wi-sued', 'Palme hinter dem Pool White Island', 174.1, 145.9), Z('schirm-wi', 'Sonnenschirm am Pool White Island', 'mast', 169.2, 137.2, 0.9)],
  turm: [Z('turm', 'Rettungsturm', 'mast', 127, 181.5, 2), Z('meer-turm', 'Meer vor dem Rettungsturm', 'meer', 121, 194.5), Z('sand-turm', 'Sand neben dem Rettungsturm', 'platz', 120.5, 184.5), Z('schirm-turm', 'Sonnenschirm am Wasser', 'mast', 125.1, 189, 0.9)],
  strand: [Z('meer', 'Meer vor dem Strand', 'meer', 103, 194.8), Z('schirm-strand', 'Sonnenschirm am Strandclub', 'mast', 106.6, 187.6, 0.9), Z('ufer', 'Ufer mitten am Strand', 'platz', 101.5, 190.5), Z('sand', 'Sand mitten am Strand', 'platz', 109.5, 184.5)],
  westen: [Z('meer-west', 'Meer vor dem Palace', 'meer', 53, 201.5), Z('schirm-west', 'Sonnenschirm am Strand Palace', 'mast', 51.1, 196.3, 0.9), Z('sand-west', 'Sand am Strand Palace', 'platz', 46.5, 187.5), Z('tuch-west', 'Vergessenes Handtuch am Strand Palace', 'platz', 54.2, 192.4)],
  fern: [Z('mast', 'Fahnenmast an der Vorfahrt', 'mast', 94.8, 54.4, 2.4), Z('ableiter', 'Blitzableiter der Lobby', 'dach', 74.5, 57.5, 1.6), Z('tennis-nord', 'Tennisplatz', 'platz', 107, 27.5), Z('wing-3000', 'Dach von Flügel 3000', 'dach', 70, 107, 1.2), Z('savina', 'Dach des White Island', 'dach', 166, 116, 1.2), Z('badeinsel', 'Badeinsel', 'insel', 86.5, 203.5)],
};
export const alleZiele = () => Object.values(ZIELE).flat();

// ---------- Welches Gewitter läuft gerade? ----------
// → { key, saat, quelle: 'plan' | 'echt' | 'fest', t (ms seit Beginn), von: { <akt>: ms, ende, aus }, akt, q (0..1 im Akt), hagel: [von, bis] | null } | null
const gemerkt = { L: null, G: null };
const mach = (key, saat, quelle, t, von) => {
  if (!(t >= 0 && t < von.aus)) return null;
  const akt = AKTE.findLast(a => t >= von[a]), i = AKTE.indexOf(akt), bis = akt === 'danach' ? von.aus : von[AKTE[i + 1]], len = von.abzug - von.hoch;
  return { key, saat, quelle, t, von, akt, q: clamp((t - von[akt]) / (bis - von[akt])), hagel: rnd(saat, H, 1) < 0.65 ? [von.hoch + len * 0.3, von.hoch + len * 0.3 + Math.min(60_000, len * 0.4)] : null };
};
let planFach = null;
const planMs = () => { const P = planVon(); return planFach?.P === P ? planFach.ms : (planFach = { P, ms: { ...Object.fromEntries(Object.entries(P).map(([a, m]) => [a, m * MIN])), aus: (P.ende + NACH) * MIN } }).ms; };
export function imPlan(tag, min) { // das Ereignis und seine Nachwirkung
  const z = zeiten(tag).findLast(q => min >= q.von && min < q.von + planVon().ende + NACH);
  return z ? mach(`p${tag}:${Math.round(z.von)}`, tag * 7 + 3, 'plan', (min - z.von) * MIN, planMs()) : null;
}
const FRONT = 40_000, HOCH = 240_000; // echtes Unwetter: so lange läuft die Wand über die Karte · HOCH: von Hand gestelltes Wetter wiederholt sich alle vier Minuten
export const echtVon = s => ({ aufzug: 0, front: s.build, hoch: s.build + FRONT, abzug: s.build + s.pour, danach: s.build + s.pour + s.ease, ende: s.build + s.pour + s.ease + s.drain, aus: s.build + s.pour + s.ease + s.drain });
export function gewitterVon(L) {
  if (!L) return null;
  if (gemerkt.L === L) return gemerkt.G;
  let G = L.fest && L.ereignisse && !L.ereignisse.includes(GEWITTER) ? null : imPlan(L.tag, L.min); // fest: Wetter von Hand gestellt; dann gilt es ohne Nachwirkung
  if (!G) {
    const real = L.ms - (L.vor || 0), S = L.wetter?.phase !== 'clear' && !L.fest && !eigen() ? schauerBei(real) : null;
    if (S) G = mach(`e${S.tag}:${S.i}`, S.tag * 31 + S.i, 'echt', S.t, echtVon(S.s));
    else if (L.wetter?.gewitter) { const n = Math.floor(real / HOCH), v = echtVon({ build: 60_000, pour: FRONT + HOCH, ease: 60_000, drain: 60_000 }); G = mach(`f${n}`, n, 'fest', v.hoch + real - n * HOCH, v); }
  }
  gemerkt.L = L; gemerkt.G = G;
  return G;
}
// Das Wetter, das ein geplantes Gewitter mitbringt (uhr.js lage): dieselben Felder wie weatherAt, dazu boe = Windkraft 0..1 (nur boe: sonst gewöhnliches Wetter). null = kein geplantes
export function himmelIm(tag, min) {
  const G = imPlan(tag, min);
  if (!G) return null;
  const { akt, q } = G;
  if (akt === 'danach') return { boe: 0.47 }; // danach gilt wieder das gewöhnliche Wetter, dazu ein frischer Wind
  if (akt === 'aufzug') return { phase: 'build', rain: 0.1 * ss(0.55, 1, q), storm: 0, boe: q < 0.85 ? 0.08 : 0.08 + (q - 0.85) * 3 }; // die Luft steht
  if (akt === 'front') return { phase: 'pour', rain: 0.3 + 0.7 * ss(0, 0.6, q), storm: 1, boe: 1 };
  if (akt === 'hoch') return { phase: 'pour', rain: 1, storm: 1, boe: 0.86 };
  return { phase: 'ease', rain: 1 - 0.88 * ss(0, 1, q), storm: 1 - ss(0, 0.8, q), boe: 0.7 - 0.45 * q };
}
export const naechstes = (tag, min = -1) => { for (let d = 0; d < 7; d++) for (const z of zeiten(tag + d)) if (d || z.von > min) return { tag: tag + d, in: d, von: z.von, da: z.von + planVon().front }; return null; };

// ---------- Wolkenkante und Regenwand: beide kommen vom Meer (unten) und laufen über die Karte nach Norden ----------
export const kanteY = G => (G.akt === 'aufzug' ? hoehe() + 10 - (hoehe() + 40) * ss(0.12, 0.85, G.q) : -99);       // Weltzeile (Felder), unter der die Wolke schon steht
export const wandY = G => (G.akt === 'aufzug' ? 999 : G.akt === 'front' ? hoehe() + 8 - (hoehe() + 24) * G.q : -99); // Weltzeile, bis zu der die Regenwand gekommen ist
// Wie dunkel ist es an der Weltzeile y (0..1)? Unter der Wolke dämmrig, hinter der Wand grünschwarz
export function dunkelBei(G, y) {
  if (!G) return 0;
  const { akt, q } = G;
  if (akt === 'aufzug') return 0.55 * ss(-16, 18, y - kanteY(G));
  if (akt === 'front') return 0.55 + 0.45 * ss(-14, 8, y - wandY(G));
  return akt === 'hoch' ? 1 : akt === 'abzug' ? 1 - 0.6 * ss(0.1, 1, q) : 0.4 * (1 - ss(0, 0.12, q));
}
export function regenBei(G, y) { // 0..1: erste Tropfen, Wand, Wolkenbruch in Wellen, Ausklang
  if (!G) return 0;
  const { akt, q, t } = G;
  return akt === 'aufzug' ? 0.1 * ss(0.55, 1, q) : akt === 'front' ? (y > wandY(G) ? 1 : 0.12) : akt === 'hoch' ? 0.88 + 0.12 * Math.sin(t / 5300) : akt === 'abzug' ? 1 - 0.88 * ss(0, 1, q) : 0;
}
export const hagelt = G => (G?.hagel && G.akt === 'hoch' ? ss(0, 2500, G.t - G.hagel[0]) * (1 - ss(-4000, 0, G.t - G.hagel[1])) : 0);
export const nass = G => (!G ? 0 : G.akt === 'aufzug' ? 0 : G.akt === 'front' ? 0.5 * G.q : G.akt === 'hoch' ? 0.5 + 0.5 * ss(0, 0.5, G.q) : G.akt === 'abzug' ? 1 : 1 - ss(0.35, 1, G.q)); // Pfützen
export const koerner = G => (!G?.hagel || G.t < G.hagel[0] ? 0 : ss(0, 9000, G.t - G.hagel[0]) * (G.akt === 'danach' ? 1 - ss(0.05, 0.6, G.q) : 1)); // Hagelkörner am Boden

// ---------- Blitze ----------
// → [{ n, t (ms seit Beginn, Hauptschlag), art: 'leuchten' | 'himmel' | 'einschlag', m (Entfernung in Metern, am Himmel), x (0..1 am Himmel), nach (Nachzucken 0..2), kraft 0..1, ziel, strom, nr (der wievielte Einschlag) }]
export const LEIT = 150, DAUER = 950, ABSTAND = 2600; // ms: Leitblitz vor dem Hauptschlag, sichtbare Dauer, kleinster Abstand zweier Blitze (so bleibt es bei höchstens drei Helligkeitssprüngen je Sekunde)
const listen = new Map();
export function blitze(G) {
  if (!G) return [];
  const key = `${G.key}:${G.von.abzug}`;
  let out = listen.get(key);
  if (out) return out;
  out = [];
  const V = G.von, R = (i, k) => rnd(G.saat, H + i, k), dazu = (t, art, m, x = {}) => { const i = out.length; out.push({ t: Math.round(t), art, m: Math.round(m), x: 0.12 + 0.76 * R(i, 5), nach: Math.floor(R(i, 6) * 3), kraft: art === 'einschlag' ? 1 : clamp(1.08 - m / 6500, 0.12, 0.95), ...x }); };
  const streue = (a, b, von, bis, [nah, weit], art) => { for (let t = a + R(out.length, 7) * weit, i = 0; t < b && i < 300; i++) { const k = (t - a) / (b - a); dazu(t, art, (von + (bis - von) * k) * (0.75 + 0.5 * R(out.length, 8)), art === 'leuchten' ? { nach: 0 } : {}); t += nah + (weit - nah) * R(out.length, 9); } };
  streue(V.aufzug + (V.front - V.aufzug) * 0.3, V.front - 1500, 17_000, 9500, [5200, 9500], 'leuchten');  // Wetterleuchten: zu weit weg für Donner
  streue(V.front, V.hoch, 5200, 1400, [4200, 7000], 'himmel');
  // Höhepunkt: Einschläge reihum durch die acht Gegenden (24 im Plan, also drei an jedem Hauptplatz), jede Stelle höchstens einmal, dazwischen zuckt der Himmel
  const ZIEL = zieleVon(), GEGEND = Object.keys(ZIEL), len = V.abzug - V.hoch, J = GEGEND.length, n = clamp(Math.floor(len / 6600), J, 4 * J), ab = Math.floor(R(1, 2) * J), je = GEGEND.map((g, j) => ZIEL[g].map((z, i) => [R(40 + j * 8 + i, 3), z]).sort((a, b) => a[0] - b[0]).map(z => z[1]));
  let strom = R(1, 4) < 0.6;
  for (let i = 0; i < n; i++) { const ziel = je[(i + ab) % J][Math.floor(i / J)], s = strom && ziel.id === 'ableiter'; if (s) strom = false; dazu(V.hoch + (i + 0.25 + 0.5 * R(i, 11)) * len / n, 'einschlag', 0, { ziel, nr: i, nach: 1 + Math.floor(R(i, 12) * 2), ...(s && { strom: true }) }); }
  streue(V.hoch, V.abzug, 1500, 900, [3600, 6400], 'himmel');
  streue(V.abzug, V.danach + (V.aus - V.danach) * 0.1, 1800, 11_000, [6500, 12_500], 'himmel');
  // Zu dicht beieinander: Der Einschlag bleibt, das Zucken am Himmel fällt weg
  out.sort((a, b) => a.t - b.t);
  for (let i = 1; i < out.length; i++) if (out[i].t - out[i - 1].t < ABSTAND) { if (out[i].art === 'einschlag' && out[i - 1].art !== 'einschlag') { out.splice(i - 1, 1); i = Math.max(0, i - 2); } else if (out[i].art !== 'einschlag') out.splice(i--, 1); }
  out.forEach((b, i) => { b.n = i; });
  if (listen.size > 6) listen.clear();
  listen.set(key, out);
  return out;
}
export const einschlaege = G => blitze(G).filter(b => b.art === 'einschlag');
// Der Blitz, der gerade zu sehen ist, samt Leitblitz: [Blitz, ms seit dem Hauptschlag (negativ = Leitblitz)] | null
export function blitzJetzt(G) { if (!G) return null; const b = blitze(G).findLast(q => q.t - LEIT <= G.t); return b && G.t - b.t < DAUER ? [b, G.t - b.t] : null; }
export const naechsterBlitz = (G, ab = 0) => blitze(G).find(b => b.t > G.t + ab) || null;
// Helligkeit 0..1 dt ms nach dem Hauptschlag. nach = Nachzucken (höchstens zwei): zusammen nie mehr als drei Sprünge. sanft = prefers-reduced-motion: einmal weich auf und ab
export function helligkeit(b, dt, sanft = false) {
  if (sanft) return dt < -LEIT || dt > DAUER ? 0 : 0.45 * b.kraft * Math.sin(Math.PI * (dt + LEIT) / (DAUER + LEIT)) ** 2;
  if (dt < 0 || dt >= DAUER) return 0;
  const zuck = (ab, hoch, weg) => (dt < ab ? 0 : hoch * Math.exp(-Math.max(0, dt - ab - 45) / weg));
  if (b.art === 'leuchten') return b.kraft * Math.sin(Math.PI * dt / DAUER);
  return b.kraft * (1 - ss(DAUER - 250, DAUER, dt)) * Math.max(zuck(0, 1, 95), b.nach > 0 ? zuck(210, 0.85, 90) : 0, b.nach > 1 ? zuck(430, 0.6, 130) : 0);
}
export const spruenge = (l, ab = 0.12) => { let n = 0; for (let i = 1; i < l.length; i++) if (l[i] - l[i - 1] > ab) n++; return n; }; // Prüfung: steile Anstiege in einer Reihe von Helligkeiten

// ---------- Donner ----------
export const entfernung = (b, x, y) => (b.ziel ? Math.max(8, Math.hypot(b.ziel.at[0] - x, b.ziel.at[1] - y) * feldM()) : b.m); // Meter bis zum Hörer
export const donnerNach = m => m / SCHALL / STAUCH * 1000;                                                                    // ms bis zum Donner
export const donnerArt = m => (m > 9000 ? '' : m < 160 ? 'nah' : m < 2000 ? 'mittel' : 'fern');                               // '' = Wetterleuchten, man hört nichts
export const zaehle = b => Math.max(1, Math.round(b.m / SCHALL)); // „einundzwanzig, zweiundzwanzig …“: Urlaubssekunden zwischen Blitz und Donner

// ---------- Spuren: Was getroffen wurde, sieht man bis zum nächsten Urlaubstag ----------
// → [{ ziel, seit (ms) }]. Rein aus der Uhr: kein Spielstand, für beide gleich, am nächsten Morgen weg
export function spuren(L) {
  const out = [], nimm = (G, t) => { for (const b of einschlaege(G)) if (b.t <= t) out.push({ ziel: b.ziel, seit: t - b.t }); };
  if (!L.fest || L.ereignisse?.includes(GEWITTER)) for (const z of zeiten(L.tag)) if (L.min >= z.von + planVon().hoch) nimm(mach(`p${L.tag}:${Math.round(z.von)}`, L.tag * 7 + 3, 'plan', 0, planMs()), (L.min - z.von) * MIN);
  if (!L.fest && !eigen()) { // echte Schauer: alles, was seit dem Beginn dieses Urlaubstags getroffen hat
    const real = L.ms - (L.vor || 0), ab = tagBeginn(L.tag) - (L.vor || 0), heute = Math.floor((real - new Date(real).getTimezoneOffset() * 60_000) / 86_400_000), null0 = heute * 86_400_000 + new Date(real).getTimezoneOffset() * 60_000;
    showers(heute).forEach((s, i) => { const t = real - null0 - s.at, v = echtVon(s); if (t > v.hoch && t < v.aus + 86_400_000) nimm({ key: `e${heute}:${i}`, saat: heute * 31 + i, von: v }, t); });
    return out.filter(x => real - x.seit >= ab);
  }
  const E = gewitterVon(L); if (E?.quelle === 'fest') nimm(E, E.t);
  return out;
}
