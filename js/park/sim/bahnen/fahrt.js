// Park-Simulation, Modul bahnen: die 14 Fahrgeschäfte als eine Liste. Mitfahren (fahrt), Lage der Züge auf der Karte (zuege),
// Betriebslauf mit Blocksicherung, Leistung je Zugzahl und Dauer der Räumung über die Stege.
// Alles hier ist reine Rechnung ohne Zustand; die Profile entstehen beim ersten Zugriff und bleiben liegen.
import { STRECKEN } from './strecken.gen.js';
import { LINIEN } from './linien.gen.js';
import { kurve } from './kurve.js';
import { profil, schrittZurZeit, zustand } from './physik.js';
import { blocklauf } from './bloecke.js';
import { linienfahrt, bootszustand, bootslauf, turmzustand, zeitBei, rollt } from './boote.js';

const ORT = { 'bahn-dive': 'giesshalle', 'bahn-mlc': 'turbinenhalle', 'bahn-inka': 'inka-station', 'bahn-familie': 'familien-station', 'bahn-schweber': 'schweber-station', 'bahn-flug': 'polarhalle', 'bahn-eis': 'polarhalle' };
// Reihenfolge der Tabelle C1
const REIHE = ['bahn-dive', 'bahn-mlc', 'leuchtturm', 'sturmbucht', 'schmugglergrotte', 'hafenrundfahrt', 'bahn-inka', 'bahn-familie', 'pyramide-grabkammern', 'pyramide-wildwasser', 'bahn-schweber', 'bahn-flug', 'bahn-eis', 'nordlicht'];
export const FAHRGESCHAEFTE = Object.fromEntries(REIHE.map((id) => {
  const s = STRECKEN[id], l = LINIEN[id], q = s || l, zuege = s ? s.zuege : l.einheiten;
  return [id, { id, name: q.tabelle, art: q.art, ort: s ? ORT[id] : l.station, aussen: s ? !s.inHalle : l.aussen, plaetze: q.plaetze, takt: q.takt, tabelle: q.proStunde, groesse: q.groesse, zuege, fahrzeit: q.mess.fahrzeit,
    einheit: s ? (q.art === 'seil' ? 'Gondel' : 'Zug') : l.einheit, umlauf: s ? (q.art === 'seil' ? q.mess.fahrzeit : q.mess.fahrzeit + q.mindesthalt) : l.umlauf, g: { max: q.mess.gHoch, min: q.mess.gTief, seit: q.mess.gQuer }, mess: q.mess, daten: q }];
}));
// Kennung oder Name → Kennung (die anderen Module nennen Fahrgeschäfte beim Namen der Tabelle C1)
const NAMEN = new Map(REIHE.flatMap((id) => [[id, id], [FAHRGESCHAEFTE[id].name, id], [FAHRGESCHAEFTE[id].daten.name, id]]));
export const kennung = (x) => NAMEN.get(x) ?? null;
const hol = (id) => { const f = FAHRGESCHAEFTE[kennung(id)]; if (!f) throw new Error(`Fahrgeschäft unbekannt: ${id}`); return f; };

const PROFILE = new Map();
export function profilVon(id) {
  const f = hol(id); let P = PROFILE.get(f.id);
  if (!P) { P = f.art === 'turm' ? { zeit: f.umlauf } : STRECKEN[f.id] ? profil(f.daten, kurve(f.daten.punkte, 0.5)) : linienfahrt(f.daten); PROFILE.set(f.id, P); }
  return P;
}

// ── Mitfahren ───────────────────────────────────────────────────────────────────────────────────────────────────────────
export const stationen = (id) => { const f = hol(id); return f.daten.szenen.map(([wo, text]) => (f.art === 'turm' ? { sekunde: wo, text } : { meter: wo, text })); };
const szeneBei = (f, wo) => { let i = 0; const S = f.daten.szenen; while (i < S.length - 1 && S[i + 1][0] <= wo + 1e-6) i++; return { nr: i + 1, von: S.length, text: S[i][1] }; };

// Zustand eines Mitfahrers, sekunde ab der Abfahrt. wagen: 0 = vorderster Wagen; ohne Angabe die Zugmitte.
export function fahrt(id, sekunde, wagen = null) {
  const f = hol(id), D = f.daten, P = profilVon(id), t = Math.max(0, Math.min(P.zeit, sekunde)); let z, name, wo;
  if (f.art === 'turm') { z = turmzustand(D, t); name = D.ablauf[z.abschnitt].name; wo = t; }
  else if (!STRECKEN[f.id]) { z = bootszustand(P, t); name = D.abschnitte[z.abschnitt].name; wo = z.meter; }
  else { z = zustand(P, schrittZurZeit(P, t), wagen == null ? 0 : ((D.wagen - 1) / 2 - wagen) * D.wagenLaenge); name = z.abschnitt < 0 ? (f.art === 'seil' ? 'Fahrt am Seil' : 'Freie Fahrt') : D.abschnitte[z.abschnitt].name; wo = z.meter; }
  const steht = f.art !== 'turm' && STRECKEN[f.id] && t > 0 && t < P.zeit && P.halte.some((h) => t >= P.tAn[h.i] && t <= P.tAb[h.i]);
  return { ort: z.ort, richtung: z.richtung, oben: z.oben, tempo: steht ? 0 : z.tempo * 3.6, g: z.g, abschnitt: name, szene: szeneBei(f, wo), meter: z.meter, dauer: P.zeit, fertig: sekunde >= P.zeit };
}

// ── Betriebslauf und Leistung ───────────────────────────────────────────────────────────────────────────────────────────
// Lauf über dauer Sekunden: Schienenbahnen mit Blocksicherung, alle anderen im Takt mit begrenzter Zahl von Einheiten
export function betriebslauf(id, { dauer = 3600, zuege, takt, spur = false } = {}) {
  const f = hol(id), D = f.daten, n = Math.max(1, Math.min(f.zuege, zuege ?? f.zuege)), T = takt ?? f.takt;
  if (D.bloecke) return blocklauf(D, { dauer, zuege: n, takt: T, spur });
  // Gondeln am Umlaufseil: Der Abstand hängt an der Zahl der Gondeln, nicht am Bedienpersonal
  return bootslauf({ plaetze: f.plaetze, umlauf: f.umlauf }, { dauer, einheiten: n, takt: T });
}
const LEISTUNG = new Map();
// Abfahrten und Gäste je Stunde, gemessen am mittleren Abstand der Abfahrten im eingeschwungenen Lauf
export function leistung(id, zuege, takt) {
  const f = hol(id), k = f.id + '|' + zuege + '|' + takt; let l = LEISTUNG.get(k);
  if (!l) { const m = betriebslauf(id, { dauer: 1800, zuege, takt }), a = Number.isFinite(m.abstandMittel) ? 3600 / m.abstandMittel : 0; l = { abfahrten: a, gaeste: a * f.plaetze }; LEISTUNG.set(k, l); }
  return l;
}

// ── Lage der Züge ───────────────────────────────────────────────────────────────────────────────────────────────────────
// Fahrplan einer Bahn mit n Zügen: ein Blocklauf ab der Öffnung. Nach fünf Runden ist er eingeschwungen, ab dann wiederholt sich
// die Zeit zwischen zwei Abfahrten des ersten Zugs. bis: Schritt des Haltepunkts am Ende jedes Blocks (dort steht die Zugmitte).
const FAHRPLAN = new Map();
function fahrplan(f, n) {
  const k = f.id + '|' + n; let F = FAHRPLAN.get(k);
  if (!F) {
    const P = profilVon(f.id), D = f.daten, spur = blocklauf(D, { dauer: 9 * n * 3600 / leistung(f.id, n, f.takt).abfahrten, zuege: n, takt: f.takt, schritt: 0.25, spur: true }).spur;
    const ab = spur[0].filter(([, b]) => b === 0).map(([t]) => t), bis = D.bloecke.map((b) => ((((Math.round(b.mitte / P.ds) - P.q0) % P.m) + P.m) % P.m) || P.m);
    F = { T0: ab[5], periode: ab[6] - ab[5], spur, bis, von: bis.map((_, b) => (b ? bis[b - 1] : 0)) }; FAHRPLAN.set(k, F);
  }
  return F;
}
export const GEPARKT = -1e-6, EINGESCHWUNGEN = 36000; // Stände der Fahrplanuhr: kurz vor der ersten Abfahrt, mitten im vollen Betrieb
export const NOT = { nach: 60, seil: 1.2, turm: 0.5 }; // Räumung mit Notantrieb (Seil) und Notablass (Turm): Sekunden bis zum Beginn, m/s

// Wo ist jede Einheit? e: Fahrplanuhr, Sekunden Betrieb seit der Öffnung ohne die Halte. Alles läuft stetig, nichts springt:
//   halte:  [[Stand der Fahrplanuhr, Sekunden], …] die letzten Halte. Ein Zug, der beim Halt unterwegs war, rollt bis zum Haltepunkt
//           seines Blocks und wartet dort, bis ihn der Fahrplan wieder einholt. Boote, Gondeln und der Turm bleiben, wo sie sind.
//   steht:  true, solange der letzte Halt dauert.
//   heim:   Sekunden seit Betriebsschluss. Jede Einheit fährt bis an ihren Platz: Züge in die Station und an die Haltepunkte davor,
//           Boote und Wagen hintereinander vor den Einstieg; Gondeln am Seil und der Turm beenden ihre Runde.
//   raeumt: Sekunden seit Beginn der Räumung (die Turmgondel sinkt mit dem Notablass).
export function zuegeBei(id, e, { zuege, halte = [], steht = false, heim = null, raeumt = 0 } = {}) {
  const f = hol(id), D = f.daten, P = profilVon(id), n = Math.max(1, Math.min(f.zuege, zuege ?? f.zuege)), aus = [], dann = e + (heim ?? 0), mod = (a, b) => ((a % b) + b) % b;
  const rund = (v) => Math.round(v * 100) / 100, eintrag = (nr, z, faehrt, mehr) => { aus.push({ nr: nr + 1, ort: z.ort.map(rund), richtung: z.richtung.map((v) => Math.round(v * 1000) / 1000), tempo: faehrt ? rund(z.tempo * 3.6) : 0, meter: rund(z.meter), faehrt, ...mehr }); };
  if (f.art === 'turm') {
    const ende = Math.ceil(e / f.umlauf - 1e-9) * f.umlauf, z = turmzustand(D, mod(heim === null ? e : Math.min(dann, ende), f.umlauf));
    if (raeumt > NOT.nach && z.meter > 0) { // sinkt und dreht dabei in die Stellung des Ausstiegs
      const rest = Math.max(0, 1 - (raeumt - NOT.nach) * NOT.turm / z.meter), w = Math.atan2(z.richtung[1], z.richtung[0]) * rest; z.meter *= rest; z.richtung = [Math.cos(w), Math.sin(w), 0]; z.ort = [D.mitte[0] + D.radius * z.richtung[0], D.mitte[1] + D.radius * z.richtung[1], D.unten + z.meter];
    }
    eintrag(0, z, !steht && z.tempo > 0.01); return aus;
  }
  if (D.bloecke) {
    const F = fahrplan(f, n), nB = D.bloecke.length, t0 = e < F.T0 ? e : F.T0 + (e - F.T0) % F.periode, t1 = t0 + (heim ?? 0);
    const lage = F.spur.map((S) => { let i = 0; while (i < S.length - 1 && S[i + 1][0] <= t0 + 1e-9) i++; return { S, i, ziel: S.length - 1 }; });
    if (heim !== null) { // Wer zuerst kommt, bleibt in der Station, der nächste am Haltepunkt davor
      for (const z of lage) { z.ziel = z.i; while (z.S[z.ziel][1] !== nB - 1) z.ziel++; }
      [...lage].sort((a, b) => a.S[a.ziel][0] - b.S[b.ziel][0]).forEach((z, k) => { z.ziel -= k; });
    }
    lage.forEach(({ S, i, ziel }, j) => {
      while (i < ziel && S[i + 1][0] <= t1 + 1e-9) i++;
      const [te, b] = S[i], im = t1 - te, plus = halte.reduce((s, [bei, dauer]) => s + (im >= dann - bei ? dauer : 0), 0); // beim Halt war er schon in diesem Block
      const q = Math.min(F.bis[b], schrittZurZeit(P, Math.min(P.tAb[F.von[b]] + im + plus, P.tAn[F.bis[b]])));
      eintrag(j, zustand(P, q % P.m), q < F.bis[b] - 1e-6, { block: b, blockName: D.bloecke[b].name, wagen: Array.from({ length: D.wagen }, (_, w) => zustand(P, q % P.m, ((D.wagen - 1) / 2 - w) * D.wagenLaenge).ort.map(rund)) });
    });
    return aus;
  }
  const runde = Math.max(f.umlauf, n * f.takt);
  if (f.art === 'seil') { // nach Betriebsschluss noch eine ganze Runde, bis alle ausgestiegen sind und jede Gondel wieder an ihrem Platz hängt
    const t = heim === null ? e : Math.min(dann, (Math.ceil(e / runde - 1e-9) + 1) * runde), faehrt = !steht && (heim === null ? e > GEPARKT : t === dann);
    for (let j = 0; j < n; j++) eintrag(j, zustand(P, schrittZurZeit(P, mod(t - j * f.takt, runde))), faehrt);
    return aus;
  }
  // Boote und Themenwagen im Takt hintereinander. s: Sekunde der Runde; platz: wartet in der Reihe vor dem Einstieg (0 = vorn) und rückt nach
  const lage = Array.from({ length: n }, (_, j) => { const x = e - j * f.takt, s = x % runde; return x < 0 ? { platz: -x / f.takt } : s < P.zeit ? { s, faehrt: !steht } : { platz: 0 }; }), weg = D.bootLaenge * 1.08;
  for (const z of lage) for (const [bei, dauer] of z.platz === undefined ? halte : []) { const s0 = z.s - (e - bei), s = s0 >= 0 ? rollt(P, s0, dauer) : 0; if (s > z.s) { z.s = s; z.faehrt = s === s0 + dauer; } }
  if (heim !== null) [...lage].sort((a, b) => (b.s ?? 1e6 - b.platz) - (a.s ?? 1e6 - a.platz)).forEach((z, k) => {
    if (z.s === undefined) { z.platz = Math.max(k, z.platz - heim / f.takt); return; }
    const ziel = Math.max(z.s, zeitBei(P, P.lang - k * weg)); z.faehrt = z.s + heim < ziel; z.s = Math.min(z.s + heim, ziel);
  });
  lage.forEach((z, j) => { const s = z.s ?? (z.platz ? zeitBei(P, P.lang - z.platz * weg) : 0), b = bootszustand(P, s); eintrag(j, b, !!z.faehrt, D.drehtFrei ? { drehung: Math.round((s * 12 + j * 47 + (D.abschnitte[b.abschnitt].name === 'Strudel' ? s * 40 : 0)) % 360) } : undefined); });
  return aus;
}

// ── Räumung über Stege, Treppen und Notausstiege ────────────────────────────────────────────────────────────────────────
// Annahmen (docs/park/sim-bahnen.md): ein Team aus zwei Kräften je Zug, alle Züge gleichzeitig; 30 s bis zum Aufbruch, 2 m/s zu Fuß,
// 0,4 m/s senkrecht auf der Treppe (hinauf wie hinunter), 25 m Steg mit 0,8 m/s, Bügel lösen und aussteigen 3 s je Gast, in Liegeposition 10 s.
const ZIEL = { 'bahn-dive': 8, 'bahn-flug': 12 };
export function raeumung(id) {
  const f = hol(id), D = f.daten, ziel = ZIEL[f.id] ?? 6; let sek = 0, wo = '', weg = 'werden über Steg und Treppe geführt';
  if (D.bloecke) {
    const st = D.bloecke[D.bloecke.length - 1].halt, jeGast = D.liegend ? 10 : 3;
    for (const b of D.bloecke) { const h = Math.max(0, b.halt[2] - st[2]), s = 30 + Math.hypot(b.halt[0] - st[0], b.halt[1] - st[1]) / 2 + 2 * h / 0.4 + f.plaetze * jeGast + 25 / 0.8; if (s > sek) { sek = s; wo = `Haltepunkt am Ende von „${b.name}“, ${b.halt[2]} m hoch`; } }
  } else if (f.art === 'seil') { sek = NOT.nach + f.mess.laenge / NOT.seil + f.plaetze * 4; wo = 'letzte Gondel, der Notantrieb holt alle mit 1,2 m/s in die Station'; weg = 'kommen mit dem Notantrieb in die Station'; } // Notantrieb statt Steg
  else if (f.art === 'turm') { sek = NOT.nach + (D.oben - D.unten) / NOT.turm + f.plaetze * 2; wo = 'Gondel oben, Notablass mit 0,5 m/s'; weg = 'sinken mit dem Notablass der Gondel zum Ausstieg'; }
  else { const unterwegs = Math.ceil(f.fahrzeit / f.takt), teams = f.id === 'sturmbucht' ? 5 : 2; sek = 60 + Math.ceil(unterwegs / teams) * (15 + f.plaetze * 4) + (D.lift ? (D.lift[3] - D.lift[2]) / 0.5 : 0); wo = `${unterwegs} Einheiten, ${teams} Teams an den Ausstiegen`; }
  return { minuten: Math.round(sek / 6) / 10, ziel, wo, weg };
}
