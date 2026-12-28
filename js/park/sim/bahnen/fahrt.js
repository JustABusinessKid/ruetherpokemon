// Park-Simulation, Modul bahnen: die 14 Fahrgeschäfte als eine Liste. Mitfahren (fahrt), Lage der Züge auf der Karte (zuege),
// Betriebslauf mit Blocksicherung, Leistung je Zugzahl und Dauer der Räumung über die Stege.
// Alles hier ist reine Rechnung ohne Zustand; die Profile entstehen beim ersten Zugriff und bleiben liegen.
import { STRECKEN } from './strecken.gen.js';
import { LINIEN } from './linien.gen.js';
import { kurve } from './kurve.js';
import { profil, schrittZurZeit, zustand } from './physik.js';
import { blocklauf } from './bloecke.js';
import { linienfahrt, bootszustand, bootslauf, turmzustand } from './boote.js';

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
// Der Betrieb wiederholt sich nach Zugzahl × Takt. Aus einem eingeschwungenen Lauf wird eine Runde abgelesen.
const FAHRPLAN = new Map();
function fahrplan(f, n) {
  const k = f.id + '|' + n; let F = FAHRPLAN.get(k);
  if (!F) { const P = profilVon(f.id), D = f.daten, takt = 3600 / leistung(f.id, n, f.takt).abfahrten, periode = n * takt, T0 = 4 * periode, lauf = blocklauf(D, { dauer: T0 + 2 * periode, zuege: n, takt: f.takt, schritt: 0.25, spur: true });
    const schritt = (s) => (((Math.round(s / P.ds) - P.q0) % P.m) + P.m) % P.m; F = { periode, T0, spur: lauf.spur, von: D.bloecke.map((b) => schritt(b.von)), bis: D.bloecke.map((b) => schritt(b.bis) || P.m) }; FAHRPLAN.set(k, F); }
  return F;
}
const halteOrt = (f, P, F, b) => F.bis[b] % P.m; // Schritt des Haltepunkts am Ende von Block b

// Wo ist jeder Zug? parkminute darf Nachkommastellen haben. lauf: 'faehrt' (Vorgabe), 'haelt' (alle an den Haltepunkten ihrer Blöcke)
// oder 'geparkt' (Betriebsschluss: Station und die Haltepunkte davor).
export function zuegeBei(id, parkminute, { zuege, lauf = 'faehrt' } = {}) {
  const f = hol(id), D = f.daten, P = profilVon(id), n = Math.max(1, Math.min(f.zuege, zuege ?? f.zuege)), t = parkminute * 60, aus = [];
  const rund = (v) => Math.round(v * 100) / 100, eintrag = (nr, z, faehrt, mehr) => { aus.push({ nr: nr + 1, ort: z.ort.map(rund), richtung: z.richtung.map((v) => Math.round(v * 1000) / 1000), tempo: faehrt ? rund(z.tempo * 3.6) : 0, meter: rund(z.meter), faehrt, ...mehr }); };
  if (f.art === 'turm') { const s = lauf === 'faehrt' ? ((t % f.umlauf) + f.umlauf) % f.umlauf : 0, z = turmzustand(D, s); eintrag(0, z, z.tempo > 0.01); return aus; }
  if (D.bloecke) {
    const F = fahrplan(f, n), tau = F.T0 + ((t % F.periode) + F.periode) % F.periode, nB = D.bloecke.length;
    for (let j = 0; j < n; j++) {
      const S = F.spur[j]; let e = 0; while (e < S.length - 1 && S[e + 1][0] <= tau + 1e-9) e++;
      let [te, b] = S[e], q;
      if (lauf === 'geparkt') { b = (nB - 1 - j + nB) % nB; q = halteOrt(f, P, F, b); }
      else if (lauf === 'haelt') q = halteOrt(f, P, F, b);
      else q = Math.min(F.bis[b], schrittZurZeit(P, Math.min(P.tAb[F.von[b]] + tau - te, P.tAn[F.bis[b]])));
      const steht = lauf !== 'faehrt' || q >= F.bis[b] - 1e-6, z = zustand(P, q % P.m);
      eintrag(j, z, !steht, { block: b, blockName: D.bloecke[b].name, wagen: Array.from({ length: D.wagen }, (_, w) => zustand(P, q % P.m, ((D.wagen - 1) / 2 - w) * D.wagenLaenge).ort.map(rund)) });
    }
    return aus;
  }
  // Boote, Themenwagen, Gondeln am Seil: gleichmäßig im Takt hintereinander, wer fertig ist, wartet am Einstieg
  const runde = Math.max(f.umlauf, n * f.takt);
  for (let j = 0; j < n; j++) {
    const s = lauf === 'geparkt' ? 0 : (((t - j * f.takt) % runde) + runde) % runde, faehrt = lauf === 'faehrt' && s < P.zeit;
    const z = D.punkte && !STRECKEN[f.id] ? bootszustand(P, s < P.zeit ? s : 0) : zustand(P, schrittZurZeit(P, s));
    eintrag(j, z, faehrt, D.drehtFrei ? { drehung: Math.round((s * 12 + j * 47 + (D.abschnitte[z.abschnitt].name === 'Strudel' ? s * 40 : 0)) % 360) } : undefined);
  }
  return aus;
}

// ── Räumung über Stege, Treppen und Notausstiege ────────────────────────────────────────────────────────────────────────
// Annahmen (docs/park/sim-bahnen.md): ein Team aus zwei Kräften je Zug, alle Züge gleichzeitig; 30 s bis zum Aufbruch, 2 m/s zu Fuß,
// 0,4 m/s senkrecht auf der Treppe (hinauf wie hinunter), 25 m Steg mit 0,8 m/s, Bügel lösen und aussteigen 3 s je Gast, in Liegeposition 10 s.
const ZIEL = { 'bahn-dive': 8, 'bahn-flug': 12 };
export function raeumung(id) {
  const f = hol(id), D = f.daten, ziel = ZIEL[f.id] ?? 6; let sek = 0, wo = '';
  if (D.bloecke) {
    const st = D.bloecke[D.bloecke.length - 1].halt, jeGast = D.liegend ? 10 : 3;
    for (const b of D.bloecke) { const h = Math.max(0, b.halt[2] - st[2]), s = 30 + Math.hypot(b.halt[0] - st[0], b.halt[1] - st[1]) / 2 + 2 * h / 0.4 + f.plaetze * jeGast + 25 / 0.8; if (s > sek) { sek = s; wo = `Haltepunkt am Ende von „${b.name}“, ${b.halt[2]} m hoch`; } }
  } else if (f.art === 'seil') { sek = 60 + f.mess.laenge / 1.2 + f.plaetze * 4; wo = 'letzte Gondel, der Notantrieb holt alle mit 1,2 m/s in die Station'; } // Notantrieb statt Steg
  else if (f.art === 'turm') { sek = 60 + (D.oben - D.unten) / 0.5 + f.plaetze * 2; wo = 'Gondel oben, Notablass mit 0,5 m/s'; }
  else { const unterwegs = Math.ceil(f.fahrzeit / f.takt), teams = f.id === 'sturmbucht' ? 5 : 2; sek = 60 + Math.ceil(unterwegs / teams) * (15 + f.plaetze * 4) + (D.lift ? (D.lift[3] - D.lift[2]) / 0.5 : 0); wo = `${unterwegs} Einheiten, ${teams} Teams an den Ausstiegen`; }
  return { minuten: Math.round(sek / 6) / 10, ziel, wo };
}
