// Park-Paket „bahnen“: Was gerade fährt, ohne DOM. Zwei Dinge:
//   Fahrplanuhren  je Bahn eine Uhr in echten Sekunden; sie folgt dem Stand der Simulation (offen, Halt, Räumung, zu). einheiten(b) sagt, wo jeder Zug, jedes Boot, jede Gondel ist.
//                  (zuege() der Simulation zählt in Parkminuten: zwölfmal zu schnell zum Zuschauen)
//   eigene Fahrt   neueFahrt(b, wer) und fahre(F, ms, …): Szenen, Fotos, Kartenwechsel, Halt, Räumung kommen als Meldungen in F.post, das Bild (js/park/bild/bahnen.js) zeigt sie
import { EINGESCHWUNGEN, GEPARKT, fahrt, profilVon, zuegeBei } from '../sim/bahnen/fahrt.js';
import { park } from '../simwelt.js';
import { faelle } from '../sicherheit/lage.js';
import { wirke } from '../../ibiza/kern.js';
import { ALLE, dauer, echtzeit, fahrzeit, karteBei, rate, sekBeiMeter, szeneBei, wagenBei, wagenLage } from './plan.js';

// ---------- Stand der Bahn ----------
const STEHT = ['stoerung', 'stillstand', 'notstopp', 'fernstopp'];
export const stopp = x => `bahnen-stopp-${x}`; // Ereignis: Diese Bahn hält an
export const STOPP = 'Die Bahn steht. Die Technik ist dran.'; // sagen Station, App und App-Einlass gleich
// Führt die Zentrale den Stillstand (Paket „sicherheit“)? Dann gelten ihre Schritte und Antworten auch an der Bahn: → der Störfall oder null
export const zentrale = (k, b) => faelle(k).find(f => f.art === 'bahn' && f.d.bahn === b.name) || null; // der Name: Eine Kennung hat dort nicht jede Bahn
/** Gibt es Wasser für die Schlange? Hält die Bahn von selbst kurz an, immer; führt die Zentrale den Fall, erst wenn der Parkleiter Ja gesagt hat */
export const wasser = (k, b) => { const f = zentrale(k, b); return !f || f.wahl.wasser === 'ja'; };
// 'faehrt' | 'steht' | 'raeumt' | 'heim' (alle Einheiten an ihren Plätzen). Ohne Simulation gilt die Öffnungszeit
export function artVon(k, b) {
  const F = park(k)?.lies('bahnen')?.fahrgeschaefte?.[b.sim], halt = k.l.ereignisse.includes(stopp(b.x));
  if (!F) return halt ? 'steht' : k.l.min >= 540 && k.l.min < 1200 ? 'faehrt' : 'heim';
  if (F.status === 'evakuierung') return 'raeumt';
  if (STEHT.includes(F.status)) return F.anBord || F.festsitzend ? (zentrale(k, b)?.schritt === 'evakuierung' ? 'raeumt' : 'steht') : 'heim'; // eine Störung am Morgen: Es sitzt keiner im Zug
  if (F.status === 'offen') return halt ? 'steht' : 'faehrt';
  return F.status === 'pruefung' && F.phase === 'Leerfahrt' ? 'leer' : 'heim';
}
// Betrieb = es darf eingestiegen werden
export const faehrt = (k, b) => artVon(k, b) === 'faehrt';

// ---------- Fahrplanuhren ----------
let uhren = new Map();
export const vergiss = () => { uhren = new Map(); haengt = null; STELLEN.clear(); }; // Tests
export const uhr = b => uhren.get(b.x) || null;
export function stelleUhr(b, art) { // einmal je Weltminute mit dem Stand der Bahn
  let U = uhren.get(b.x);
  if (!U) uhren.set(b.x, U = { e: EINGESCHWUNGEN + (ALLE.indexOf(b) * 37) % 60, halte: [], steht: false, heim: art === 'heim' ? 1e6 : null, raeumt: 0, art });
  if (U.art === art && !(art === 'steht' && !U.steht && U.heim === null)) return U;
  const haelt = art === 'steht' || art === 'raeumt';
  if (haelt && U.heim === null && !U.steht) { U.steht = true; U.halte.push([U.e, 0]); if (U.halte.length > 3) U.halte.shift(); }
  if (!haelt) { U.steht = false; U.raeumt = 0; }
  if (art === 'heim') U.heim ??= 0;
  else if (!haelt && U.heim !== null) { U.e = GEPARKT; U.halte = []; U.heim = null; } // geparkt steht alles dort, wo die erste Abfahrt beginnt
  U.art = art; return U;
}
export function laufe(b, sek) { const U = uhren.get(b.x); if (!U) return; if (U.heim !== null) U.heim += sek; else if (U.steht) { U.halte.at(-1)[1] += sek; if (U.art === 'raeumt') U.raeumt += sek; } else U.e += sek; }
// Die Schicht „bahnen“ lässt die Uhren der Bahnen laufen, die sie zeichnet. Wer woanders wissen will, wo ein Boot ist (Donner des Sturzes im ganzen Dschungel, Fotomotiv am See, Vorfahrt im Hafenbecken), holt die
// Uhr bis zur Weltzeit ms nach; was so schon vergangen ist, rechnet die Schicht im nächsten Bild nicht noch einmal
export function bis(b, ms, k = null /* Kontext: stellt die Uhr nach dem Stand der Bahn */) { if (k) stelleUhr(b, artVon(k, b)); const U = uhren.get(b.x); if (!U) return; const d = Math.max(0, Math.min(600, (ms - (U.ms ?? ms)) / 1000)); U.ms = ms; if (d) { U.vor = (U.vor || 0) + d; laufe(b, d); } }
export function takte(b, sek, ms) { const U = uhren.get(b.x); if (!U) return; const d = Math.max(0, sek - (U.vor || 0)); U.vor = 0; U.ms = ms; laufe(b, d); }
/** Die Einheit, die als letzte an Meter m vorbei ist oder in weniger als `gleich` Sekunden dort ankommt → { nr der Abfahrt, s: Sekunden seither, vorher negativ } oder null */
export function vorbei(b, m, gleich = 0) {
  const U = uhren.get(b.x); if (!U) return null; const sm = sekBeiMeterFest(b, m); let r = null;
  for (const z of einheiten(b)) { if (z.meter < 1) continue; const sek = sekBeiMeter(b, z.meter), s = sek - sm; if (s >= -gleich && (!r || s < r.s)) r = { nr: Math.round((U.e - sek) / b.takt), s }; }
  return r;
}
export function einheiten(b, spaeter = 0) { const U = uhren.get(b.x); return U ? zuegeBei(b.sim, U.e + spaeter, { halte: U.halte, steht: U.steht, heim: U.heim, raeumt: U.raeumt }) : []; }
// Die Uhr auf die nächste Abfahrt stellen (unter der Blende beim Einsteigen) → Nummer der Einheit, die dann abfährt: Sie wird zur eigenen
export function naechsteAbfahrt(b) {
  const U = stelleUhr(b, 'faehrt'), an = () => zuegeBei(b.sim, U.e, { halte: U.halte }), spaet = z => z.meter < 3 || b.art === 'turm';
  let vor = an(); U.e = Math.ceil(U.e * 2) / 2;
  for (let i = 0; i < 2 * b.takt + 40; i++) { const l = an(), z = l.find(q => q.faehrt && spaet(q) && (vor.find(p => p.nr === q.nr)?.faehrt === false || vor.find(p => p.nr === q.nr)?.meter > q.meter + 5)); if (z) return z.nr; vor = l; U.e += 0.5; }
  return vor[0]?.nr ?? 1;
}
/** Wo bei einem Halt wirklich ein Zug hängt: Dorthin fährt die Technik der Zentrale. Zuerst zählt die eigene Fahrt, sonst die Einheit, die `nahe` am nächsten steht. fall: Kennung des Störfalls; die Stelle bleibt, auch wenn
 *  die Bahn danach wieder fährt. → { karte: 'park', x, y } oder null (alle in der Halle) */
let haengt = null; const STELLEN = new Map();
/** Hängt die Gruppe gerade selbst in dieser Bahn? Dann stehen Steg und Team schon an ihrem Zug (bild/bahnen.js), und die Zentrale schickt kein zweites */
export const haengtSelbst = name => haengt?.b.name === name, losgelassen = () => { haengt = null; };
export function haltestelle(name, nahe, fall) {
  const b = ALLE.find(q => q.name === name), eigen = !!b && haengtSelbst(name) && haengt; if (!b) return null; if (!eigen && STELLEN.has(fall)) return STELLEN.get(fall);
  if (!uhr(b) || (!uhr(b).steht && uhr(b).heim === null)) stelleUhr(b, 'steht'); const U = uhr(b); if (!U.steht && !eigen) return null;
  const l = eigen ? wagenBei(b, eigen.sek) : zuegeBei(b.sim, U.e, { halte: [...U.halte.slice(0, -1), [U.halte.at(-1)[0], 1e4]], steht: true }).map(z => wagenLage(b, z)[0]), w = l.filter(q => q.karte === 'park').sort((p, q) => Math.hypot(p.x - nahe.x, p.y - nahe.y) - Math.hypot(q.x - nahe.x, q.y - nahe.y))[0];
  const o = w ? { karte: 'park', x: w.x, y: w.y } : null; if (STELLEN.size > 20) STELLEN.clear(); STELLEN.set(fall, o); return o;
}
/** Nachts fährt nur, wer geprüft wird: die Einheit, die geparkt in der Station steht. Die Uhr der Bahn bleibt, wie sie ist */
export function geparkt(b) { if (!uhr(b)) stelleUhr(b, 'heim'); const weg = z => (z.meter < 4 ? 0 : b.mess.laenge - z.meter); return einheiten(b).sort((p, q) => weg(p) - weg(q))[0]?.nr ?? 1; }

// ---------- Eigene Fahrt ----------
// Haltepunkte der Blocksicherung in Metern ab der Station: Bis dorthin rollt ein Zug bei einem Halt noch
const PUNKTE = new Map();
export function haltepunkte(b) {
  let l = PUNKTE.get(b.x); if (l) return l;
  const P = profilVon(b.sim), D = P.m ? fahrt(b.sim, 1e6).meter : 0, B = b.daten?.bloecke;
  l = B ? B.map(q => ((((Math.round(q.mitte / P.ds) - P.q0) % P.m) + P.m) % P.m) * P.ds).filter(m => m > 1 && m < D - 1).sort((x, y) => x - y) : [];
  PUNKTE.set(b.x, l); return l;
}
const NOTFAHRT = b => b.art === 'seil' || b.art === 'turm'; // Räumung mit dem Notantrieb, nicht über den Steg
export const STEG = 14, RUFT = 12; // Sekunden am Bildschirm: der Weg über den Steg · so lange steht der Zug, bis das Team da ist
export function neueFahrt(b, wer, sitz = 0) { return { b, wer: [...wer], sitz, sek: 0, szene: 0, fotos: [], post: [], stand: 'faehrt', seit: 0, stand0: 0, ziel: null, team: false, not: false, frei: null, fertig: null, z: fahrt(b.sim, 0), tempo: 0, karte: karteBei(b, 0) }; }
export const weit = F => (F.fertig ? 1 : Math.min(0.999, echtzeit(F.b, F.sek) / fahrzeit(F.b)));
const melde = (F, art, x = {}) => F.post.push({ art, ...x });
// ms Weltzeit vergehen. karte: auf welcher Karte die Welt gerade steht (die Fahrt wartet auf den Kartenwechsel; null = egal), art: Stand der Bahn (artVon)
export function fahre(F, ms, { karte = null, art = 'faehrt' } = {}) {
  for (let rest = Math.max(0, ms) / 1000; rest > 0 && !F.fertig; rest -= 0.1) schritt(F, Math.min(0.1, rest), karte, art);
  haengt = !F.fertig && F.stand !== 'faehrt' ? F : null;
  return weit(F);
}
function schritt(F, d, karte, art) {
  const { b } = F, D = dauer(b);
  if (F.stand === 'steg') { F.seit += d; F.tempo = 0; if (F.seit >= STEG) { F.fertig = 'steg'; melde(F, 'ende'); } return; }
  const soll = karteBei(b, b.art === 'turm' ? 1 : F.z.meter);
  if (karte && soll !== karte) { if (F.karte !== soll || !F.wartet || (F.wartKarte += d) > 4 /* noch einmal: Lädt gerade eine andere Karte, verfällt der Wechsel (js/app.js), und die Fahrt hinge fest */) { F.wartKarte = 0; melde(F, 'karte', { karte: soll }); } F.karte = soll; F.wartet = true; return; }
  F.wartet = false; F.karte = soll;
  const halt = (art === 'steht' || art === 'raeumt') && !F.not;
  if (halt && F.stand === 'faehrt' && F.sek < D - 6) {
    const p = haltepunkte(b).find(m => m > F.z.meter + 1);
    F.stand = 'haelt'; F.ziel = b.art === 'schiene' ? (p ? sekBeiMeter(b, p) : D) : F.sek + 1.2; melde(F, 'halt');
  }
  if (!halt && (F.stand === 'steht' || F.stand === 'haelt')) { F.stand = 'faehrt'; F.team = false; F.seit = 0; melde(F, 'weiter'); }
  if (F.stand === 'steht') {
    F.tempo = 0; F.seit += d; F.stand0 += d;
    if (F.seit > RUFT && !F.team) { F.team = true; if (NOTFAHRT(b)) { F.not = true; F.stand = 'faehrt'; melde(F, 'notfahrt'); } else melde(F, 'team'); }
    else if (art === 'raeumt' && F.team) { F.alle = true; aussteigen(F); } // die Zentrale räumt: Jetzt bleibt keiner mehr sitzen
    return;
  }
  let v = rate(b, F.sek) * (F.not ? 3 : 1), da = false;
  if (F.stand === 'haelt') { const weg = F.ziel - F.sek; v = Math.min(v, Math.max(0.12, weg / 1.5)); da = weg <= d * v; }
  const vor = F.sek; F.sek = Math.min(D, vor + d * v);
  F.z = fahrt(b.sim, F.sek); F.g = Math.max(F.g || 1, F.z.g.vertikal); F.tempo = sichtbar(b, F.z, F.sek) * (F.stand === 'haelt' ? Math.min(1, v / rate(b, F.sek)) : 1); F.max = Math.max(F.max || 0, F.tempo);
  for (const nr = szeneBei(b, F.z); F.szene < nr;) { F.szene++; melde(F, 'szene', { nr: F.szene }); }
  b.foto.forEach((m, i) => { const s = sekBeiMeterFest(b, m); if (vor < s && F.sek >= s) { F.fotos.push({ nr: i, tempo: Math.round(F.tempo), h: Math.round(F.z.ort[2]) + 0 /* nie -0 */, g: Math.round(F.z.g.vertikal * 10) / 10 }); melde(F, 'foto', { nr: i }); } });
  if (da) { F.stand = 'steht'; F.seit = 0; F.tempo = 0; melde(F, 'steht'); }
  if (F.sek >= D) { F.fertig = F.not ? 'not' : 'ziel'; F.tempo = 0; melde(F, 'ende'); }
}
// Das Tempo, das man sieht: Boote, Gondeln und der Turm laufen zwischen den Szenen b.raffer-mal so schnell. Solange sich dort etwas bewegt, steht nie „0 km/h“ da
const sichtbar = (b, z, sek) => (b.raffer && z.tempo > 0.05 ? Math.max(1, z.tempo * Math.min(rate(b, sek), b.raffer)) : z.tempo);
const FOTOS = new Map(), sekBeiMeterFest = (b, m) => { const q = `${b.x}|${m}`; if (!FOTOS.has(q)) FOTOS.set(q, sekBeiMeter(b, m)); return FOTOS.get(q); };
// Über den Steg: Die Gruppe steigt aus und geht mit dem Team hinunter
export function aussteigen(F) { if (F.stand !== 'steht' || !F.team) return false; F.stand = 'steg'; F.seit = 0; melde(F, 'steg'); return true; }
// Das Team steht am Zug und redet; wer „Zum Ausstieg“ tippt, bekommt dasselbe Gespräch noch einmal
export const TEAM = 'Das Evakuierungsteam', teamWort = sagt => ({ id: 'bahnen-team', name: TEAM, ohneMerk: true, rede: [{ sagt, wahl: [{ text: 'Gut' }] }] });
export const teamRede = F => ({ id: 'bahnen-team', name: TEAM, ohneMerk: true, rede: [{ sagt: `„Helme auf, Geländer links. ${F.b.boot ? 'Wir gehen über den Betriebssteg zurück' : F.z.ort[2] > 6 ? `Es sind ${Math.round(F.z.ort[2])} Meter, aber die Treppe ist breit` : 'Es sind nur ein paar Stufen'}. Oder Sie warten, bis die Technik fertig ist.“`,
  wahl: [{ text: 'Über den Steg gehen', wirkung: k => { if (!aussteigen(F)) wirke({ sagt: 'Zu spät: Die Bügel klicken, es geht weiter.' }, k); } }, { text: 'Sitzen bleiben', sagt: '„Wie Sie wollen. Wir bleiben auch hier.“' }] }] });
// Darf man gerade aussteigen? null = ja (es rollt, man macht die Augen zu bis zum Bahnsteig), sonst eine Wirkung, die sagt, warum nicht
export function bleibt(F) {
  if (F.stand === 'steg') return { sagt: 'Ihr seid schon ausgestiegen. Der Steg führt nach unten.' };
  if (F.stand === 'steht' && F.team) return { tun: { rede: teamRede(F) } };
  if (F.stand === 'steht' || F.stand === 'haelt' || F.not) return { sagt: NOTFAHRT(F.b) ? `„Bitte sitzen bleiben.“ ${F.b.art === 'turm' ? 'Der Notablass bringt euch hinunter. Nur wenn der klemmt, nehmt ihr die Treppe im Schaft.' : 'Der Notantrieb holt euch. Nur wenn auch der steht, geht es über die Stege an der Strecke.'}` : F.b.boot ? '„Bitte sitzen bleiben.“ Das Team ist schon auf dem Steg.' : '„Die Bügel bleiben zu.“ Das Team ist schon auf der Treppe.', ton: 'warn' };
  return null;
}
export const hoehe = F => (F.stand === 'steg' ? F.z.ort[2] * Math.max(0, 1 - F.seit / STEG * 1.15) : F.z.ort[2]);
