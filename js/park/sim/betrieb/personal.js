// Personal nach Schichtplan: Besetzung je Station (Soll, Ist, Pause, krank), Krankmeldungen und Pausen nach Zufall, Springer und Leihen,
// und für die Ansicht: wer ist wo (Umkleide, Kostümausgabe, Gang, Zugang, Station).
import { STATIONEN, SCHICHTEN, PAUSE, PAUSE_MIN, KLEIDUNG, kleidVon, NR, RAUM } from './stationen.js';
import { KNOTEN, ZUGAENGE, route, laenge, punktAuf, FUSS } from './gaenge.js';
import { RAEUME, WEGE, PLATZ, ZUGANG_OBEN, RUNDGANG } from './wege.gen.js';

export const UMKLEIDE_MIN = 5, AUSGABE_MIN = 3;   // Umziehen und Kostümausgabe (eigene Annahme)
export const KRANKENQUOTE = 0.03;                 // Krankmeldung je Kopf und Tag (eigene Annahme)
export const LEIH_WEG = 5;                        // Minuten, bis ein Springer oder eine umgelenkte Kraft an der neuen Station steht (eigene Annahme)
export const RUNDGANG_AB = 510, RUNDGANG_MIN = 30;// 8:30 Uhr, der Betriebsleiter geht den Park ab (Auftrag Kapitel 13); öffnet der Park zu einer anderen Zeit, eine halbe Stunde davor (p.rundgang)
export const RAMPE = NR.rampe;                    // Einsatzort ohne eigene Köpfe: Wer dort prüft, ist von seiner Station abgeordnet
const TOR = NR.einlass;
export const hilftAmTor = l => l.nach === TOR && !STATIONEN[l.von].springer;   // Morgenhilfe am Stahltor (torhilfe in index.js): Ihr Platz wandert mit, ein Springer füllt dagegen eine Lücke
const N = STATIONEN.length, UMK = RAEUME[RAUM('Umkleiden').name], UMK_AT = RAUM('Umkleiden').at, KANTINE_AT = STATIONEN[NR.kantine].at;
const um = l => l.slice().reverse();
// Ort einer Station für die Ansicht: Stationen im Freien stehen auf begehbaren Feldern (PLATZ), alle anderen im Haus oder im Raum unten.
export const ortDer = si => PLATZ[STATIONEN[si].id] ? PLATZ[STATIONEN[si].id][0] : STATIONEN[si].at;
const amPlatz = (si, i) => { const s = STATIONEN[si], f = PLATZ[s.id]; return f ? f[i % f.length] : [s.at[0] + Math.cos(i * 2.4) * (1.5 + 0.3 * i), s.at[1] + Math.sin(i * 2.4) * (1.5 + 0.3 * i)]; };

// Weg einer Station: Umkleide → Stichweg → Gangnetz → Zugang → oben zur Tür. Ist der Gang zum ersten Zugang gesperrt, gilt der zweite;
// gibt es unten gar keinen Weg, geht es außen herum (Luftlinie mal 1,6 zu Fuß, eigene Annahme für die Außenroute).
const wegMerk = new Map();
export function wegZur(si, gesperrt = []) {
  const schluessel = gesperrt.length ? si + '|' + gesperrt.join(',') : si;
  let w = wegMerk.get(schluessel);
  if (w) return w;
  const s = STATIONEN[si];
  if (s.raum === RAUM('Umkleiden').name) w = { unten: [s.at], tUnten: 0, zugang: -1, oben: [], tOben: 0 };
  else if (s.raum) {
    const ziel = RAEUME[s.raum], r = route(UMK.knoten, ziel.knoten, gesperrt);
    if (r) w = { unten: [...UMK.weg, ...r.knoten.slice(1).map(k => KNOTEN[k]), ...um(ziel.weg).slice(1)], tUnten: (UMK.m + ziel.m) / FUSS + r.min, zugang: -1, oben: [], tOben: 0, umleitung: r.m > route(UMK.knoten, ziel.knoten).m + 1 };
  } else for (const [n, c] of WEGE[s.id].entries()) {
    const r = route(UMK.knoten, ZUGAENGE[c.zugang].knoten, gesperrt);
    if (!r) continue;
    const oben = c.oben.length ? [ZUGANG_OBEN[c.zugang], ...c.oben, ortDer(si)] : [ZUGAENGE[c.zugang].at, s.at];   // leer: Der Zugang kommt im Haus der Station herauf
    w = { unten: [...UMK.weg, ...r.knoten.slice(1).map(k => KNOTEN[k])], tUnten: UMK.m / FUSS + r.min, zugang: c.zugang, oben, tOben: laenge(oben) / FUSS, umleitung: n > 0 || r.m > route(UMK.knoten, ZUGAENGE[c.zugang].knoten).m + 1 };
    break;
  }
  if (!w) w = { unten: [], tUnten: 0, zugang: -1, oben: [UMK_AT, ortDer(si)], tOben: 1.6 * Math.hypot(s.at[0] - UMK_AT[0], s.at[1] - UMK_AT[1]) / FUSS, aussen: true, umleitung: true };
  w.fahrt = w.tUnten + (w.zugang >= 0 ? ZUGAENGE[w.zugang].min : 0) + w.tOben;
  w.ruest = Math.ceil(UMKLEIDE_MIN + AUSGABE_MIN + w.fahrt);
  wegMerk.set(schluessel, w);
  return w;
}

export function neuPersonal() {
  return { tag: 0, plan: STATIONEN.flatMap(s => s.soll), krank: new Array(N * 4).fill(0), krankAlt: new Array(N).fill(0), versatz: 0, versatzAlt: 0, leihen: [], gemeldet: {}, laenger: new Array(N).fill(0), rundgang: RUNDGANG_AB };   // laenger: Minuten, die die Spätschicht nach 22 Uhr noch bleibt
}

// Krankmeldungen einer Schicht aus einem einzigen Wurf (Binomialverteilung, von unten aufsummiert): So zieht jeder Schichtplan gleich viele Zufallszahlen,
// und eine geänderte Station lässt alle anderen Stationen und Module unberührt.
function kranke(n, wurf) {
  let k = 0, p = (1 - KRANKENQUOTE) ** n;
  for (let s = p; k < n && 1 - wurf > s; s += p) { p *= (n - k) / (k + 1) * KRANKENQUOTE / (1 - KRANKENQUOTE); k++; }
  return k;
}
// Tagesbeginn: die Nachtschicht von gestern läuft weiter, für alle Schichten des neuen Tages fallen die Krankmeldungen. Zufall nur hier, also unabhängig von dt.
export function tagesbeginn(p, uhr, rng) {
  const summe = [0, 0, 0, 0];
  p.tag = Math.floor(uhr / 1440) + 1;
  for (let si = 0; si < N; si++) p.krankAlt[si] = p.krank[si * 4 + 3];
  for (let j = 0; j < N * 4; j++) summe[j & 3] += p.krank[j] = kranke(p.plan[j], rng());
  p.versatzAlt = p.versatz; p.versatz = Math.floor(rng() * 1e6);   // die Nachtschicht von gestern behält ihren Wurf: wer krank ist und wer wann pausiert
  p.leihen = p.leihen.filter(l => l.heim > uhr);
  return summe;
}

// Zeit einer Schicht auf der Achse ihres Beginns: Die Nachtschicht von gestern läuft bis in den Morgen (dann t + 1440 und die Krankmeldungen von gestern).
const schichtzeit = (x, minute) => x === 3 && minute < 720 ? minute + 1440 : minute;
// Um 0:00 Uhr, bevor der neue Tag begonnen hat, stehen die Werte der laufenden Nacht noch in krank.
const vonGestern = (p, x, uhr) => x === 3 && uhr % 1440 < 720 && p.tag === Math.floor(uhr / 1440) + 1;
const krankVon = (p, si, x, uhr) => vonGestern(p, x, uhr) ? p.krankAlt[si] : p.krank[si * 4 + x];
const wurfVon = (p, x, uhr) => vonGestern(p, x, uhr) ? p.versatzAlt : p.versatz;
const istKrank = (v, i, n, k) => k > 0 && (i + v) % n < k;
const pauseAb = (v, si, x, i) => SCHICHTEN[x].von + PAUSE[x].ab + ((i + v + si) % PAUSE[x].plaetze) * PAUSE_MIN;
// Die Spätschicht bleibt an Stationen mit Nachtdienst, bis die Nachtschicht da ist (Übergabe am Platz), und überall, bis ihr Betrieb oder der Park schließt: höchstens eine Stunde, um 23 Uhr ist alles zu (eigene Annahmen).
export const SPAET_BIS = SCHICHTEN[2].bis;
const bleibt = (p, si, x, ruest) => x === 2 ? Math.max(p.plan[si * 4 + 3] > 0 ? ruest : 0, p.laenger[si]) : 0;
// Verliehene Köpfe: Sie zählen an der neuen Station von der Ankunft (ab) bis zum Ende der Hilfe (bis) und fehlen an der eigenen vom Aufbruch (los) bis zur Rückkehr (heim).
const geliehen = (p, si, x, uhr, feld) => { let n = 0; for (const l of p.leihen) if (l[feld] === si && (feld === 'nach' ? uhr >= l.ab && uhr < l.bis : l.x === x && uhr >= l.los && uhr < l.heim)) n += l.zahl; return n; };
export const angekommenAn = (p, si, uhr) => geliehen(p, si, 0, uhr, 'nach');
export const unterwegsNach = (p, si, uhr) => { let n = 0; for (const l of p.leihen) if (l.nach === si && uhr < l.ab && uhr >= l.los) n += l.zahl; return n; };

// Besetzung aller Stationen zur Minute: soll, ist (am Platz), pause, krank, rampe (zur Anlieferung abgeordnet), da (je Station und Schicht: im Dienst und nicht verliehen).
export function besetzung(p, uhr, gesperrt = []) {
  const minute = ((uhr % 1440) + 1440) % 1440, soll = new Array(N).fill(0), ist = new Array(N).fill(0), pause = new Array(N).fill(0), krank = new Array(N).fill(0), rampe = new Array(N).fill(0), da = new Array(N * 4).fill(0);
  for (const l of p.leihen) if (l.nach === RAMPE && uhr >= l.los && uhr < l.bis) rampe[l.von] += l.zahl;
  for (let si = 0; si < N; si++) {
    const s = STATIONEN[si], R = wegZur(si, gesperrt).ruest;
    let tags = false;
    for (let x = 0; x < 4; x++) {
      const t = schichtzeit(x, minute), B = SCHICHTEN[x].von, E = SCHICHTEN[x].bis + bleibt(p, si, x, R);
      if (t < B + R || t >= E) continue;
      soll[si] += s.soll[x]; if (x < 2 && s.soll[x]) tags = true;
      const n = p.plan[si * 4 + x];
      if (!n) continue;
      const k = Math.min(n, krankVon(p, si, x, uhr)), weg = Math.min(n - k, geliehen(p, si, x, uhr, 'von')), v = wurfVon(p, x, uhr);
      let imDienst = n - k - weg, inPause = 0;
      if (t >= B + PAUSE[x].ab && t < B + PAUSE[x].ab + PAUSE[x].plaetze * PAUSE_MIN) {
        for (let i = 0, gesund = 0; i < n; i++) {
          if (istKrank(v, i, n, k)) continue;
          if (gesund++ >= n - k - weg) break;                                // die letzten Gesunden sind verliehen und pausieren nicht
          const ab = pauseAb(v, si, x, i); if (t >= ab && t < ab + PAUSE_MIN) inPause++;
        }
      }
      krank[si] += k;
      da[si * 4 + x] = imDienst; ist[si] += imDienst - inPause; pause[si] += inPause;
    }
    if (tags) soll[si] = Math.min(soll[si], s.plaetze);   // solange Früh oder Haupt im Dienst sind, gelten die Plätze der Mittagsspitze: Die Spätschicht löst ab
    ist[si] += geliehen(p, si, 0, uhr, 'nach');
  }
  for (const l of p.leihen) if (hilftAmTor(l) && uhr >= l.los && uhr < l.heim) { soll[l.von] = Math.max(0, soll[l.von] - l.zahl); if (uhr >= l.ab && uhr < l.bis) soll[TOR] += l.zahl; }
  return { soll, ist, pause, krank, rampe, da };
}
// Köpfe, die einer Station fehlen: Pause und Abordnung an die Rampe gehören zum Dienst und zählen nicht als Lücke.
export const luecke = (b, si) => Math.max(0, b.soll[si] - b.ist[si] - b.pause[si] - b.rampe[si]);

// Leihe: Köpfe einer Station helfen bis zum Ende ihrer Schicht an einer anderen aus (Springer schicken, Reinigung umlenken, Rampe), am Stahltor nur bis zur Minute spaetestens.
// los: Aufbruch, ab: Ankunft, bis: Ende der Hilfe, heim: wieder an der eigenen Station (endet die Schicht dort, ist es dasselbe).
export function leihe(p, uhr, von, nach, zahl, gesperrt, weg = LEIH_WEG, spaetestens = Infinity) {
  const b = besetzung(p, uhr, gesperrt), minute = uhr % 1440;
  let rest = zahl, geschickt = 0;
  for (let x = 0; x < 4 && rest > 0; x++) {
    const n = Math.min(rest, b.da[von * 4 + x]);
    if (n <= 0) continue;
    const ende = uhr - minute + SCHICHTEN[x].bis + bleibt(p, von, x, 0) - (x === 3 && minute < 720 ? 1440 : 0), bis = Math.min(spaetestens, ende);
    if (bis <= uhr + weg) continue;
    p.leihen.push({ von, nach, x, zahl: n, los: uhr, ab: uhr + weg, bis, heim: Math.min(ende, bis + weg) });
    rest -= n; geschickt += n;
  }
  return geschickt;
}

// Nach einer Änderung im Schichtplan bleibt höchstens verliehen, wer noch eingeteilt und gesund ist.
export function kuerzeLeihen(p, si, x, uhr) {
  const n = p.plan[si * 4 + x];
  let da = n - Math.min(n, krankVon(p, si, x, uhr));
  p.leihen = p.leihen.filter(l => { if (l.von !== si || l.x !== x || uhr >= l.heim) return true; l.zahl = Math.min(l.zahl, da); da -= l.zahl; return l.zahl > 0; });
}

// Wie viele Köpfe treten zur Minute eine Schicht an (ziehen ein Kostüm) oder gehen in die Pause? Für Wäsche und Kantine.
export function antritt(p, x, zaehle) {
  for (let si = 0; si < N; si++) { const n = p.plan[si * 4 + x] - Math.min(p.plan[si * 4 + x], p.krank[si * 4 + x]); if (n > 0) zaehle(kleidVon(STATIONEN[si], x), n); }
}
export function pausenBeginn(p, uhr) {
  const minute = uhr % 1440;
  let zahl = 0;
  for (let x = 0; x < 4; x++) {
    const t = schichtzeit(x, minute), ab = t - SCHICHTEN[x].von - PAUSE[x].ab;
    if (ab < 0 || ab % PAUSE_MIN || ab >= PAUSE[x].plaetze * PAUSE_MIN) continue;
    for (let si = 0, v = wurfVon(p, x, uhr); si < N; si++) { const n = p.plan[si * 4 + x], k = Math.min(n, krankVon(p, si, x, uhr)); for (let i = 0; i < n; i++) if (!istKrank(v, i, n, k) && pauseAb(v, si, x, i) === t) zahl++; }
  }
  return zahl;
}

// --- Für die Ansicht: wer ist wo --------------------------------------------------------------------------------------
// Ort auf dem Weg zur Station nach e Minuten Fahrt (0 bis w.fahrt); rueck = Rückweg. Unten gilt Rechtsverkehr: ein Meter rechts der Gangmitte.
function ortAufWeg(w, e, rueck) {
  const zug = w.zugang >= 0 ? ZUGAENGE[w.zugang].min : 0;
  if (e < w.tUnten && w.unten.length > 1) {
    const q = punktAuf(w.unten, e / w.tUnten), a = w.unten[q[2] - 1], b = w.unten[q[2]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = rueck ? -1 : 1;
    return { ort: [q[0] - (b[1] - a[1]) / d * r, q[1] + (b[0] - a[0]) / d * r], ebene: 'gang', status: rueck ? 'rueckweg' : 'anfahrt' };
  }
  if (e < w.tUnten + zug) return { ort: ZUGAENGE[w.zugang].at, ebene: 'gang', status: 'zugang' };
  const q = w.oben.length > 1 ? punktAuf(w.oben, w.tOben ? (e - w.tUnten - zug) / w.tOben : 1) : w.oben[0] || w.unten.at(-1);
  return { ort: [q[0], q[1]], ebene: w.oben.length ? 'oben' : 'gang', status: rueck ? 'rueckweg' : 'anfahrt' };
}
const eins = p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];

// Alle Personen, die zur Minute im Park sind: { id, station, stamm, name, schicht, welt, kleid, kleidung, status, ort: [x, y] in Metern, ebene: 'oben' | 'gang' }.
// status: umkleide, ausgabe, anfahrt, zugang, dienst, pause, rundgang, unterwegs (Springer und Helfer auf dem Weg, hin und zurück), rueckweg, rueckgabe.
export function personal(p, uhr, gesperrt = []) {
  const minute = ((uhr % 1440) + 1440) % 1440, erg = [];
  for (let si = 0; si < N; si++) {
    const s = STATIONEN[si], w = wegZur(si, gesperrt), R = w.ruest;
    for (let x = 0; x < 4; x++) {
      const t = schichtzeit(x, minute), B = SCHICHTEN[x].von, L = SCHICHTEN[x].bis + bleibt(p, si, x, R), n = p.plan[si * 4 + x];
      if (!n || t < B || t >= L + R) continue;
      const k = Math.min(n, krankVon(p, si, x, uhr)), v = wurfVon(p, x, uhr), leihen = p.leihen.filter(l => l.von === si && l.x === x && uhr >= l.los && uhr < l.heim);
      let frei = n - k - leihen.reduce((a, l) => a + l.zahl, 0), gesund = 0;
      for (let i = 0; i < n; i++) {
        if (istKrank(v, i, n, k)) continue;
        const kleid = kleidVon(s, x), e = { id: `${s.id}:${SCHICHTEN[x].id}:${i}`, station: s.id, stamm: s.id, name: s.name, schicht: SCHICHTEN[x].id, welt: s.welt, kleid, kleidung: KLEIDUNG[kleid] };
        let wo;
        if (gesund >= frei) {                                                // verliehen (Springer, umgelenkte Reinigung, Rampe): geht jeder anderen Lage vor, auch wenn sich der eigene Weg durch eine Sperre verlängert
          let rest = gesund - frei, l = leihen.find(q => (rest -= q.zahl) < 0) || leihen.at(-1);
          const z = STATIONEN[l.nach], rueck = uhr >= l.bis, a = rueck ? 1 - (uhr - l.bis) / (l.heim - l.bis) : Math.min(1, Math.max(0, (uhr - l.los) / (l.ab - l.los)));   // a: 0 an der eigenen Station, 1 an der neuen
          const von = amPlatz(si, i), nach = amPlatz(l.nach, i + 7 + (l.nach === TOR ? l.von : 0)), wz = wegZur(l.nach, gesperrt);
          if (!rueck) { e.station = z.id; e.name = z.name; e.welt = z.welt; }
          if (a >= 1 && !rueck) wo = { ort: nach, ebene: z.raum ? 'gang' : 'oben', status: 'dienst' };
          else if (s.springer) wo = { ...ortAufWeg(wz, a * wz.fahrt, false), status: 'unterwegs' };          // Springer starten am Pausenraum und nehmen den Weg der Station
          else if (s.raum && wz.zugang >= 0) wo = { ort: ZUGAENGE[wz.zugang].at, ebene: 'gang', status: 'unterwegs' };   // aus einem Raum unten: mit dem Aufzug herauf
          else wo = { ort: [von[0] + (nach[0] - von[0]) * a, von[1] + (nach[1] - von[1]) * a], ebene: 'oben', status: 'unterwegs' };   // umgelenkte Reinigung, Helfer am Stahltor hin und zurück: Luftlinie
        }
        else if (t < B + UMKLEIDE_MIN || t >= L + R - UMKLEIDE_MIN) wo = { ort: UMK_AT, ebene: 'gang', status: 'umkleide' };
        else if (t < B + UMKLEIDE_MIN + AUSGABE_MIN) wo = { ort: [UMK_AT[0] + 4, UMK_AT[1]], ebene: 'gang', status: 'ausgabe' };
        else if (t >= L + R - UMKLEIDE_MIN - AUSGABE_MIN) wo = { ort: [UMK_AT[0] + 4, UMK_AT[1]], ebene: 'gang', status: 'rueckgabe' };
        else if (t < B + R) wo = ortAufWeg(w, Math.min(w.fahrt, t - B - UMKLEIDE_MIN - AUSGABE_MIN), false);
        else if (t >= L) wo = ortAufWeg(w, Math.max(0, w.fahrt - (t - L)), true);
        else {
          const ab = pauseAb(v, si, x, i), d = t - ab, hin = Math.min(w.fahrt, PAUSE_MIN / 3);
          if (d >= 0 && d < PAUSE_MIN) wo = d < hin ? ortAufWeg(w, w.fahrt * (1 - d / hin), true) : d >= PAUSE_MIN - hin ? ortAufWeg(w, w.fahrt * (1 - (PAUSE_MIN - d) / hin), false)
            : minute >= 420 && minute < 1380 ? { ort: KANTINE_AT, ebene: 'oben' } : { ort: UMK_AT, ebene: 'gang' };   // Kantine 7 bis 23 Uhr, sonst Pausenraum
          if (wo) wo.status = 'pause';
          else if (s.id === 'bereichsleitung' && x === 0 && gesund === 0 && minute >= p.rundgang && minute < p.rundgang + RUNDGANG_MIN) wo = { ort: punktAuf(RUNDGANG.weg, (minute - p.rundgang) / RUNDGANG_MIN), ebene: 'oben', status: 'rundgang' };
          else wo = { ort: amPlatz(si, i), ebene: s.raum ? 'gang' : 'oben', status: 'dienst' };
        }
        gesund++;
        erg.push({ ...e, status: wo.status, ort: eins(wo.ort), ebene: wo.ebene });
      }
    }
  }
  return erg;
}
