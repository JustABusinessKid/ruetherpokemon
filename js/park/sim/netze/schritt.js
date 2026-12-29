// Park-Simulation, Modul netze: eine Parkminute. tick ruft schritt je Minute, darum rechnen dt = 1 und dt = 30 dasselbe.
// ponytail: fester Schritt von einer Minute, Sekundenabläufe (Generator 15 s, Ventile 20 s) als Anteil der Minute; feiner schneiden, wenn Abläufe unter einer Minute sich überlagern sollen
// Reihenfolge: Technik arbeitet, Verschleiß, Erreichbarkeit, Lasten, Strom, Kälte, Wärme, Wasser, Daten.
import { W, PROFIL, VORRANG, REPARATUR, literJeStunde } from './werte.js';
import { wege } from './bau.js';

// Arbeitsfelder eines Schritts (kein Zustand)
const L = new Float64Array(10), FG = new Uint8Array(64), SEEN = new Uint8Array(512), STAPEL = new Int16Array(512);
const ROHR = { wasser: 1, trinkwasser: 1, waerme: 1, kaelte: 1 };
const GRUPPE = { wasser: 1, trinkwasser: 1, waerme: 2, kaelte: 2, strom: 2, daten: 3, wlan: 3 };
const uhr = m => String((m / 60) | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), komma = (x, n) => x.toFixed(n).replace('.', ',');

export const tagNeu = () => ({ bezug: 0, einspeisung: 0, pv: 0, diesel: 0, getankt: 0, kaelte: 0, abwaerme: 0, kessel: 0, leck: 0, trinkwasser: 0, ohneStrom: 0, halleMax: -99, halleMin: 99 });

// Summen über alle Verbraucher. Sie ändern sich nur mit der halben Stunde, der versorgten oder freigegebenen Stufe, einer Leitung oder einem Schalter,
// darum rechnet der Schritt sie nur dann neu. Kein Zustand: Fehlt der Eintrag, entsteht er aus z.
const summen = new WeakMap();
export const summenNeu = z => summen.delete(z);
function summe(z, S, hh) {
  let c = summen.get(z);
  if (!c) summen.set(z, c = { hh: -1, fuer: -1, last: new Float64Array(10), nlAb: 0, trink: 0, ohne: 0 });
  if (c.hh === hh) return c;
  c.hh = hh; c.last.fill(0); c.nlAb = 0; c.trink = 0;
  const da = z.da.strom, tw = z.da.trinkwasser;
  for (let i = 0; i < S.v.length; i++) {
    const x = S.v[i];
    if (!da[i]) c.nlAb += x.nl; else if (!z.aus[i]) c.last[x.v] += x.kw * x.p[hh];   // nlAb: Notlicht, das der Ring nicht mehr erreicht
    if (tw[i]) c.trink += x.tw * x.p[hh];
  }
  return c;
}

// Welche Knoten erreicht das Netz von q aus? Ergebnis in SEEN. Es sperren Leitungen mit Zustand ab `sperrt`: 1 von Hand getrennt, 2 defekt.
function flute(N, zk, q, sperrt) {
  SEEN.fill(0, 0, N.n);
  let sp = 0;
  SEEN[q] = 1; STAPEL[sp++] = q;
  while (sp) {
    const nb = N.nb[STAPEL[--sp]];
    for (let i = 0; i < nb.length; i += 2) if (zk[nb[i]] < sperrt && !SEEN[nb[i + 1]]) { SEEN[nb[i + 1]] = 1; STAPEL[sp++] = nb[i + 1]; }
  }
}

// Welche Verbraucher hängen mit heiler Leitung an der Quelle ihres Netzes (da), wen hat nur ein Mensch abgetrennt (zu), welche Bruchstelle bekommt noch Wasser (nass)?
export function erreichbar(z, S) {
  summenNeu(z);
  for (const N of S.liste) {
    const zk = z.kanten[N.key], da = z.da[N.key], am = i => SEEN[S.v[i].an[N.key].k];
    const zweit = N.key === 'daten' && z.daten.aktiv === 'zweit', q = zweit ? N.wan : N.quelle;
    flute(N, zk, q, 1);
    for (const i of N.vi) da[i] = am(i);
    if (N.key === 'daten') z.daten.pfad = SEEN[zweit ? N.quelle : N.wan];
    for (const b of z.schaden) if (b.netz === N.key) b.nass = b.rohr && (SEEN[N.kanten[b.e].a] || SEEN[N.kanten[b.e].b]) ? 1 : 0;
    z.zu[N.key] = [];
    if (zk.includes(1)) { flute(N, zk, q, 2); z.zu[N.key] = N.vi.filter(i => !da[i] && am(i)); }
  }
}

// Fehlt Verbraucher i der Strom, weil es ein Mensch so wollte: abgeschaltet, Trennstelle offen, Lastabwurf am gesunden Netz?
export const gewolltAus = (z, S, i, netz) => !!z.aus[i] || (netz && S.v[i].v > z.strom.frei) || z.zu.strom.includes(i);

export function akte(z, S, a, abs, was) {
  const liste = z.akte[a];
  liste.push([abs, was, Math.round(z.aw[a] * 100)]);
  if (liste.length > W.akteMax) liste.shift();
}

// Auftrag an die Technik: Wartung oder Reparatur einer Anlage (a >= 0) oder Reparatur einer Leitung (netz, e). Gibt '' oder den Grund der Ablehnung.
export function auftrag(z, S, a, netz, e, ab) {
  if (a >= 0) {
    if (z.ajob[a]) return 'Auftrag läuft schon';
    const an = S.anl[a], rep = z.aok[a] ? 0 : 1;
    z.jobs.push({ a, netz: '', e: -1, rep, rest: an.dauer * (rep ? REPARATUR : 1), mann: an.mann, g: an.g, ab: ab || 0, lauf: 0, t: 0 });
    z.ajob[a] = 1;
  } else {
    if (z.kanten[netz][e] !== 2) return 'Leitung ist nicht defekt';
    if (z.jobs.some(j => j.netz === netz && j.e === e)) return 'Auftrag läuft schon';
    z.jobs.push({ a: -1, netz, e, rep: 1, rest: ROHR[netz] ? W.bruchDauer : W.schnittDauer, mann: 2, g: GRUPPE[netz], ab: ab || 0, lauf: 0, t: 0 });
  }
  z.jobs.sort((x, y) => y.rep - x.rep);   // Reparaturen vor Wartung, sonst in der Reihenfolge der Aufträge
  return '';
}

export function ausfall(z, S, a, sag, abs, grund) {
  if (!z.aok[a]) return;
  z.aok[a] = 0; z.aw[a] = Math.max(z.aw[a], 1);
  akte(z, S, a, abs, 'Ausfall: ' + grund);
  const job = z.jobs.find(j => j.a === a);   // aus der geplanten Wartung wird die Reparatur, der Termin gilt nicht mehr
  if (job && !job.rep) { job.rep = 1; job.ab = 0; job.rest = S.anl[a].dauer * REPARATUR; z.jobs.sort((x, y) => y.rep - x.rep); }
  sag('anlage-ausfall', 3, S.anl[a].id, `${S.anl[a].name} ist ausgefallen (${grund}).`, { anlage: S.anl[a].id, gruppe: W.gruppen[S.anl[a].g] });
}

// Anlage oder Leitung ist wieder in Ordnung: nach getaner Arbeit der Technik oder weil der Auslöser die Störung beendet
export function anlageFertig(z, S, a, sag, abs, was, mehr) {
  const an = S.anl[a];
  akte(z, S, a, abs, was);
  z.jobs = z.jobs.filter(j => j.a !== a);
  z.aw[a] = 0; z.aok[a] = 1; z.ast[a] = 0; z.ajob[a] = 0;
  if (a === S.A.server) z.daten.brand = 0;
  sag(was === 'Wartung' ? 'wartung-fertig' : 'reparatur-fertig', 1, an.id, `${an.name}: ${was} abgeschlossen.`, { anlage: an.id, ...mehr });
}
export function leitungFertig(z, S, netz, e, sag, abs, mehr) {
  const k = S.netze[netz].kanten[e], b = z.schaden.find(b => b.netz === netz && b.e === e);
  z.jobs = z.jobs.filter(j => j.netz !== netz || j.e !== e);
  z.schaden = z.schaden.filter(x => x !== b); z.kanten[netz][e] = 0; erreichbar(z, S);
  sag('leitung-repariert', 1, k.id, `${S.netze[netz].name}: Leitung repariert, ${k.wo}.` + (b.rohr ? ' Die Ventile sind wieder offen.' : ''), { netz, kante: k.id, dauer: abs - b.seit, ...mehr });
  if (b.rohr && b.zu && S.gangNb.has(S.paarKey(k.a, k.b))) sag('gang-frei', 1, k.id, `Servicegang wieder frei, ${k.wo}.`, { kante: k.id, ...mehr });
}

export function ventileZu(z, S, b, sag, sek) {
  const N = S.netze[b.netz], k = N.kanten[b.e];
  b.zu = 1;
  if (sek && b.netz === 'wasser' && b.nass) { const weg = Math.min(z.wasser.volumen, W.leckM3h * sek / 3600); z.wasser.volumen -= weg; z.heute.leck += weg; }
  sag('ventile-zu', 2, k.id, `Ventile auf beiden Seiten geschlossen, ${k.wo}. Es läuft nichts mehr aus.`, { netz: b.netz, kante: k.id, sek });
  const g = S.gangNb.get(S.paarKey(k.a, k.b));
  if (g === undefined) return;
  const um = wege(S.kn.length, S.gang, k.a, null, g).dist[k.b];
  sag('gang-gesperrt', 2, k.id, `Servicegang gesperrt, ${k.wo}. ` + (um < Infinity ? `Umleitung ${Math.round(um)} m statt ${Math.round(k.m)} m.` : 'Keine Umleitung: Der Gang ist eine Sackgasse.'),
    { kante: k.id, direkt: Math.round(k.m), umleitung: um < Infinity ? Math.round(um) : null, sek });
}

// Casual: Was ein Mensch abgeschaltet, abgesperrt, gestoppt oder vertagt hat, nimmt die Technik wieder auf
function aufraeumen(z, S, sag) {
  const s = z.strom, netz = s.netz && z.aok[S.A.trafo], was = [], n = z.aus.filter(x => x).length;
  let leitungen = 0;
  if (n) { z.aus.fill(0); was.push(n === 1 ? 'einen Verbraucher' : n + ' Verbraucher'); }
  for (const N of S.liste) z.kanten[N.key].forEach((x, e) => { if (x === 1) { z.kanten[N.key][e] = 0; leitungen++; } });
  if (leitungen) was.push(leitungen === 1 ? 'eine Leitung' : leitungen + ' Leitungen');
  if (s.frei < (netz ? 8 : W.pflichtStufe)) { was.push('alles ab Vorrang ' + (s.frei + 1)); s.frei = netz ? 8 : W.pflichtStufe; }
  for (const g of s.gen) if (g.s === 4 || (netz && (g.s === 1 || g.s === 2))) { if (g.s === 4) was.push('einen Generator'); g.s = 0; g.anlauf = 0; }   // gestoppt oder vergessener Probelauf
  z.daten.hand = 0;                                  // zurück auf den Server im Park beim nächsten Abgleich
  for (const j of z.jobs) if (j.rep) j.ab = 0;       // was kaputt ist, wartet nicht auf einen Termin
  if (n || leitungen) erreichbar(z, S);
  if (was.length) sag('technik-schaltet-zu', 1, 'raum-sicherheitszentrale', `Die Technik schaltet wieder zu: ${was.join(', ')}.`, {});
}

export const vonBahnen = (z, S, a) => S.anl[a].akt === 1 && !!z.fv?.[S.anl[a].nr];   // nennt bahnen den Verschleiß dieses Fahrgeschäfts, zählt und wartet hier niemand; ein gestörter Antrieb wird weiter hier repariert

export function schritt(z, S, abs, ctx) {
  const m = abs % 1440, hh = (m / 30) | 0, tag = ((abs / 1440) | 0) + 1, casual = ctx.modus === 'casual';
  const sag = (art, schwere, ort, text, mehr) => ctx.melde({ art: 'netze-' + art, ort, schwere, text, tag, minute: m, ...mehr });
  const v = S.v, nv = v.length, A = S.A, I = S.I, hat = z.hat, aus = z.aus, s = z.strom;
  const offen = m >= W.offenVon && m < W.offenBis, tags = m >= W.tagVon && m < W.tagBis;
  const bereit = a => z.aok[a] && z.ajob[a] !== 2;
  const ende = { tag: m === 1439 ? tag + 1 : tag, minute: (m + 1) % 1440 };   // Uhrzeit am Ende dieser Minute
  z.uhr = abs + 1;
  if (tag !== z.tag) { z.gestern = z.heute; z.heute = tagNeu(); z.tag = tag; }
  const heute = z.heute;

  // 1. Casual: Die Technik plant selbst. Simulation: Aufträge kommen nur vom Parkleiter.
  if (casual) {
    if (z.sim || m === W.autoUhr) aufraeumen(z, S, sag);   // beim Wechsel aus der Simulation sofort, danach beim Rundgang um 6:30 Uhr
    if (m === W.autoUhr || z.aok.includes(0)) for (let a = 0; a < S.anl.length; a++) if (!z.ajob[a] && (!z.aok[a] || (m === W.autoUhr && z.aw[a] >= W.autoWartung && !vonBahnen(z, S, a)))) auftrag(z, S, a, '', -1, 0);
    for (const b of z.schaden) {
      if (b.rohr && !b.zu) ventileZu(z, S, b, sag, 20);
      auftrag(z, S, -1, b.netz, b.e, 0);
    }
  }
  z.sim = casual ? 0 : 1;

  // 2. Techniker einteilen: tagsüber je Gruppe, nachts einer für alles. Die Arbeit dieser Minute zählt am Ende des Schritts.
  if (z.jobs.length) {
    const frei = tags ? W.gruppenStaerke.slice() : null;
    let nacht = W.nachtTechniker;
    for (const job of z.jobs) {
      job.t = 0;
      if (job.ab > abs || (job.a >= 0 && z.daten.loesch > 0 && S.anl[job.a].raum === 'Serverraum')) continue;   // Termin später oder Raum nach der Gaslöschung gesperrt
      if (tags) { if (frei[job.g] >= job.mann) { frei[job.g] -= job.mann; job.t = 1; } }
      else if (nacht > 0) { nacht--; job.t = 1 / job.mann; }
      if (!job.t || job.lauf) continue;
      job.lauf = 1;
      if (job.a >= 0) { if (!S.anl[job.a].weiter) z.ajob[job.a] = 2; sag('wartung-beginn', 1, S.anl[job.a].id, `${W.gruppen[job.g]}: ${job.rep ? 'Reparatur' : 'Wartung'} an ${S.anl[job.a].name} beginnt.`, { anlage: S.anl[job.a].id }); }
      else { const k = S.netze[job.netz].kanten[job.e]; sag('wartung-beginn', 1, k.id, `${W.gruppen[job.g]}: Reparatur der Leitung beginnt, ${k.wo}.`, { netz: job.netz, kante: k.id }); }
      const b = job.a < 0 && z.schaden.find(b => b.netz === job.netz && b.e === job.e);
      if (b && !b.zu) ventileZu(z, S, b, sag, 20);   // Wer das Rohr repariert, sperrt es zuerst ab
    }
  }

  // 3. Fahrgeschäfte: Vorgabe 9 bis 20 Uhr oder der Status aus dem Modul bahnen; ohne Strom, Wasser oder heile Anlage steht die Bahn
  for (let r = 0; r < S.fahrten.length; r++) {
    const f = S.fahrten[r];
    FG[r] = (z.fg[r] < 0 ? offen : z.fg[r]) && bereit(A.fahrt[r]) && hat[f.ort] && (!f.wasser || (z.wasser.frei && z.da.wasser[f.ort])) ? 1 : 0;
  }

  // 4. Verschleiß je Anlage; Sensoren melden Hinweis und Warnung, bevor etwas ausfällt
  for (let a = 0; a < S.anl.length; a++) {
    if (!z.aok[a] || vonBahnen(z, S, a)) continue;
    const an = S.anl[a];
    if (z.ajob[a] === 2 && !an.weiter) continue;
    let akt = 1;
    switch (an.akt) {
      case 1: akt = FG[an.nr]; break;
      case 2: akt = s.gen[an.nr].s === 2 ? 1 : 0; break;
      case 3: akt = z.kaelte.teil[an.nr]; break;
      case 4: akt = z.wasser.laeuft[an.nr]; break;
      case 5: akt = z.waerme.kessel / W.kesselKw; break;
      case 6: akt = z.wasser.fluss / (W.pumpenSoll * W.pumpeM3h); break;
    }
    if (!akt) continue;
    const w = (z.aw[a] += an.rate * z.streu[a] * akt);
    if (w >= 1) ausfall(z, S, a, sag, abs, 'Verschleiß');
    else if (w >= W.warnung && z.ast[a] < 2) { z.ast[a] = 2; akte(z, S, a, abs, 'Sensorwarnung'); sag('sensor-warnung', 2, an.id, `${an.name}: Vibration und Temperatur über der Warnschwelle. Ohne Wartung fällt die Anlage aus.`, { anlage: an.id, verschleiss: Math.round(w * 100) }); }
    else if (w >= W.hinweis && z.ast[a] < 1) { z.ast[a] = 1; sag('sensor-hinweis', 1, an.id, `${an.name}: Verschleiß bei ${Math.round(w * 100)} %. Wartung fällig.`, { anlage: an.id, verschleiss: Math.round(w * 100) }); }
  }

  // 5. Lasten je Verbraucher nach Art und Uhrzeit, dazu Antriebe und Technik aus dem letzten Schritt
  const daS = z.da.strom;
  const sum = summe(z, S, hh), nlAb = sum.nlAb;
  L.set(sum.last);
  const dazu = (i, kw) => { if (daS[i] && !aus[i]) L[v[i].v] += kw; };
  for (let r = 0; r < S.fahrten.length; r++) dazu(S.fahrten[r].ort, S.fahrten[r].kw * (FG[r] ? 1 : W.antriebRuhe));
  dazu(I.kaelte, z.kaelte.pel); dazu(I.wasserauf, z.wasser.pel); dazu(I.kessel, z.waerme.kessel);

  // 6. Strom: Netz über die Trafostation oder Notstrom mit Vorrang
  const netz = s.netz && z.aok[A.trafo] ? 1 : 0;
  if (!netz && s.seit < 0) {
    s.seit = 0; s.frei = W.pflichtStufe; s.stufe = 0;
    sag('strom-ausfall', 4, 'energie', `Stromausfall um ${uhr(m)} Uhr: ` + (s.netz ? 'Trafostation ausgefallen.' : 'Das Netz von außen ist weg.'), { sek: 0, grund: s.netz ? 'trafo' : 'netz' });
    sag('batterie', 2, 'raum-serverraum', 'Batteriepuffer hält Zentrale, Server und Notlicht.', { sek: 0 });
    if (S.fahrten.some((f, r) => FG[r])) sag('bahnen-halt', 3, 'energie', 'Alle Bahnen fahren in den sicheren Halt.', { sek: 0 });
  }
  if (s.netzRest > 0 && --s.netzRest === 0) s.netz = 1;   // Netz von außen kehrt zur nächsten Minute zurück
  if (netz && s.seit >= 0) {
    sag('strom-zurueck', 1, 'energie', `Strom wieder da nach ${s.seit} Minuten. Alle Verbraucher sind zugeschaltet.`, { dauer: s.seit });
    s.seit = -1; s.frei = 8;
    for (const g of s.gen) if (g.s === 1 || g.s === 2 || g.s === 4) { g.s = 0; g.anlauf = 0; }
  }
  let laufend = 0, start = 2, genLauf = 0;
  for (let n = 0; n < s.gen.length; n++) {
    const g = s.gen[n], a = A.gen[n];
    if (!bereit(a)) g.s = 3; else if (g.s === 3) g.s = 0;
    if (s.tank <= 0 && (g.s === 1 || g.s === 2)) g.s = 0;
    if (g.s === 2) laufend++;
    if (g.s === 0 && !netz && s.tank > 0) { g.s = 1; g.anlauf = W.genAnlauf; sag('generator-start', 2, S.anl[a].id, `${S.anl[a].name} startet.`, { sek: 0 }); }
  }
  for (let n = 0; n < s.gen.length; n++) {
    const g = s.gen[n];
    if (g.s === 1) {
      if (g.anlauf < 1) { start = Math.min(start, g.anlauf); g.s = 2; sag('generator-laeuft', 1, S.anl[A.gen[n]].id, `${S.anl[A.gen[n]].name} läuft nach ${Math.round(g.anlauf * 60)} Sekunden.`, { sek: Math.round(g.anlauf * 60) }); g.anlauf = 0; }
      else g.anlauf -= 1;
    }
    if (g.s === 2) genLauf++;
  }
  const luecke = netz || laufend ? 0 : Math.min(start, 1);   // Teil der Minute ohne Quelle am Ring
  const kap = netz ? W.trafoKw : genLauf * W.genKw;
  if (!netz) L[1] += S.nlKw - nlAb;
  s.pflicht = L[1] + L[2] + L[3] + L[4] + (netz ? S.nlKw - nlAb : 0);   // was die Generatoren jetzt tragen müssten
  let last = 0, stufe = 0;
  for (let c = 1; c <= 8; c++) { if (c > s.frei || last + L[c] > kap) break; last += L[c]; stufe = c; }
  const fuer = stufe + 10 * s.frei + 100 * netz;
  if (sum.fuer !== fuer) {
    sum.fuer = fuer; sum.ohne = 0;
    for (let i = 0; i < nv; i++) { hat[i] = !aus[i] && daS[i] && v[i].v <= stufe ? 1 : 0; if (!hat[i] && !gewolltAus(z, S, i, netz)) sum.ohne++; }
  }
  for (const i of [I.server, I.zentrale]) if (hat[i] === 2) hat[i] = 0;   // Batteriebetrieb gilt immer nur für eine Minute
  let ohne = sum.ohne;
  if (stufe !== s.stufe) {
    if (!netz) {
      if (stufe > s.stufe) sag('zuschaltung', 1, 'energie', `Notstrom versorgt jetzt Vorrang 1 bis ${stufe} (${VORRANG[stufe]}).`, { stufe, sek: Math.round(luecke * 60) });
      else sag('lastabwurf', 3, 'energie', stufe ? `Lastabwurf: Notstrom reicht nur noch bis Vorrang ${stufe} (${VORRANG[stufe]}).` : 'Kein Generator am Ring: Nur die Batterien halten Zentrale, Server und Notlicht.', { stufe });
    } else if (stufe < s.frei && stufe < s.stufe) sag('lastabwurf', 3, 'energie', `Trafostation überlastet: Lastabwurf ab Vorrang ${stufe + 1}.`, { stufe });
    s.stufe = stufe;
  }
  // Batterien: Serverraum und Zentrale, getrennt davon das Notlicht
  const usvLast = (hat[I.server] || aus[I.server] ? 0 : v[I.server].kw) + (hat[I.zentrale] || aus[I.zentrale] ? 0 : v[I.zentrale].kw) + (luecke && stufe ? S.usvKw * luecke : 0);
  if (usvLast > 0) {
    if (s.usv > 1e-6 && z.aok[A.usv]) {
      s.usv = Math.max(0, s.usv - usvLast / 60);
      for (const i of [I.server, I.zentrale]) if (!hat[i] && !aus[i]) { if (!gewolltAus(z, S, i, netz)) ohne--; hat[i] = 2; }
      if (s.usv <= 1e-6) sag('batterie-leer', 4, 'raum-serverraum', 'Batteriepuffer leer: Server und Zentrale sind ohne Strom.', {});
    }
  } else s.usv = Math.min(S.usvKwh, s.usv + S.usvKwh * W.ladenProStunde / 60);
  // Notlicht brennt, wo der Strom fehlt: am Generator, sonst aus der eigenen Batterie
  // ponytail: eine Batterie für das Notlicht des ganzen Parks; je Verbraucher rechnen, wenn die Ansicht einzelne dunkle Häuser zeigen soll
  const nlBatterie = netz ? nlAb : stufe ? nlAb + (S.nlKw - nlAb) * luecke : S.nlKw, hatte = s.nl > 1e-6;
  if (nlBatterie > 0) {
    if (hatte) { s.nl = Math.max(0, s.nl - nlBatterie / 60); if (s.nl <= 1e-6) sag('notlicht-aus', 4, 'energie', 'Batterie der Sicherheitsbeleuchtung leer: Das Notlicht ist aus.', {}); }
  } else if (netz) s.nl = Math.min(S.nlKwh, s.nl + S.nlKwh * W.ladenProStunde / 60);
  s.nlAn = (!netz && stufe) || (nlBatterie > 0 && hatte) ? 1 : 0;
  // Photovoltaik, Zähler, Tank
  s.last = last; s.kap = kap; s.quelle = netz ? 'netz' : genLauf ? 'notstrom' : s.usv > 1e-6 ? 'batterie' : 'aus';
  if (netz) {
    s.pv = bereit(A.pv) && m > W.sonneAuf && m < W.sonneUnter ? S.pvKwp * W.pvSpitze * z.wetter.sonne * Math.sin(Math.PI * (m - W.sonneAuf) / (W.sonneUnter - W.sonneAuf)) : 0;
    s.bezug = last - s.pv;
    heute.pv += s.pv / 60;
    if (s.bezug > 0) heute.bezug += s.bezug / 60; else heute.einspeisung -= s.bezug / 60;
    if (genLauf) { const l = literJeStunde(0, genLauf) / 60; s.tank = Math.max(0, s.tank - l); heute.diesel += l; }   // Probelauf
  } else {
    s.pv = 0; s.bezug = 0;
    const jeH = literJeStunde(last, genLauf), l = Math.min(s.tank, jeH * (1 - luecke) / 60);
    s.tank -= l; heute.diesel += l; s.seit += 1;
    if (genLauf && s.tank <= 0) sag('tank-leer', 4, 'energie', 'Der Tank der Notstromgeneratoren ist leer.', { nach: s.seit });
    else if (genLauf && !s.tankWarn && s.tank < 24 * jeH) { s.tankWarn = 1; sag('tank-niedrig', 3, 'energie', 'Der Tank reicht bei dieser Last keine 24 Stunden mehr.', { liter: Math.round(s.tank) }); }
    // Casual: Der Rest kommt Stufe für Stufe dazu, solange Leistung und Kraftstoff über der Pflichtreserve reichen
    if (casual && genLauf && stufe === s.frei && s.seit > 1) {
      const frei = s.tank - Math.max(W.reserveStunden, S.K.notstromStunden - s.seit / 60) * literJeStunde(W.pflichtKw, genLauf), nae = L[s.frei + 1];
      if (s.frei < W.restStufe && last + nae <= kap * 0.9 && frei > nae * W.spez * 4) s.frei++;
      else if (s.frei > W.pflichtStufe && frei <= 0) s.frei = W.pflichtStufe;
    }
  }
  if (netz) s.tankWarn = 0;
  // Kraftstoff kommt mit der Anlieferung. Casual bestellt am Netz nach; während eines Ausfalls zählt die Reserve, bis jemand bestellt.
  if (casual && netz && s.tank < W.tankAuto * S.tankL) s.bestellt = 1;
  if (s.bestellt && m === W.anlieferung) {
    const l = S.tankL - s.tank;
    s.tank = S.tankL; s.bestellt = 0; heute.getankt += l;
    sag('getankt', 1, 'energie', `Kraftstoff angeliefert: ${Math.round(l)} Liter, der Tank ist voll.`, { liter: Math.round(l) });
  }
  heute.ohneStrom += ohne;

  // 7. Kälte: zwei Anlagen, die Halle als Wärmespeicher
  const k = z.kaelte, H = S.halle, kel = hat[I.kaelte] === 1;
  const va = kel && bereit(A.ka) ? 1 : 0, vb = kel && bereit(A.kb) ? 1 : 0, kkap = (va + vb) * W.kaelteKw;
  const Ta = z.wetter.aussen + W.tagAmp * Math.cos((m - 900) * Math.PI / 720);
  const wd = z.da.waerme[I.halle] ? z.waerme.deckung : 0;   // Anteil des Wärmebedarfs, den die Fernwärme zuletzt gedeckt hat
  let intern = (W.hallenGaeste * W.gastKw + W.hallenLichtKw) * PROFIL.park[hh];
  for (const r of H.fahrten) if (FG[r]) intern += S.fahrten[r].kw * W.antriebWaerme;
  if (offen) intern += W.hallenWarteKw * wd;
  const G = H.H * (Ta - k.t) + intern;
  let klein = 0;
  for (const x of S.klein) if (z.da.kaelte[x.i]) klein += x.kw;
  const qKlein = Math.min(kkap, klein), wunsch = G + (k.t - H.soll) * H.C * 60;
  const qH = z.da.kaelte[I.halle] ? Math.min(Math.max(wunsch, 0), kkap - qKlein) : 0;
  const heiz = wunsch < 0 && z.da.waerme[I.halle] ? Math.min(-wunsch, W.hallenHeizKw) : 0;   // Heizbedarf der Halle in kalten Nächten
  k.t += (G - qH + heiz * wd) / (H.C * 60);
  k.q = qH + qKlein; k.bedarf = Math.max(G, 0) + klein; k.kap = kkap; k.klein = qKlein >= klein ? 1 : 0;
  k.pel = k.q > 0 ? k.q / W.cop + W.kaelteHilf : 0;
  const teil = kkap ? k.q / kkap : 0;
  k.teil[0] = va ? teil : 0; k.teil[1] = vb ? teil : 0;
  const kst = va + vb === 2 ? 0 : va + vb === 1 ? 1 : 2;
  if (kst !== k.st) {
    if (kst === 1) sag('kaelte-uebernahme', 2, 'raum-kaeltezentrale', `Kälteanlage ${va ? 'B' : 'A'} steht. Anlage ${va ? 'A' : 'B'} trägt die volle Last.`, { laeuft: va ? 'A' : 'B' });
    else if (kst === 2) sag('kaelte-aus', 4, 'raum-kaeltezentrale', kel ? 'Beide Kälteanlagen stehen. Die Halle wird wärmer.' : 'Kältezentrale ohne Strom. Die Halle wird wärmer.', {});
    else sag('kaelte-normal', 1, 'raum-kaeltezentrale', 'Beide Kälteanlagen laufen wieder.', {});
    k.st = kst;
  }
  if (!k.warm && k.t > H.soll + W.warmAb) { k.warm = 1; sag('halle-warm', 3, 'polarhalle', `Polarlichterhalle bei ${komma(k.t, 1)} Grad statt ${H.soll}.`, { grad: k.t }); }
  else if (k.warm && k.t <= H.soll + 0.2) { k.warm = 0; sag('halle-kalt', 1, 'polarhalle', `Polarlichterhalle wieder bei ${H.soll} Grad.`, {}); }
  if (k.t > heute.halleMax) heute.halleMax = k.t;
  if (k.t < heute.halleMin) heute.halleMin = k.t;
  heute.kaelte += k.q / 60;

  // 8. Wärme: Abwärme der Kälte, Pufferspeicher, Spitzenkessel
  const wm = z.waerme;
  let bedarf = heiz;
  for (const x of S.waerme) {
    if (!z.da.waerme[x.i]) continue;
    if (x.halle) { if (offen) bedarf += W.hallenWarteKw; continue; }
    if (x.immer || offen) bedarf += x.ua * Math.max(0, x.innen - Ta);
    bedarf += x.ww * PROFIL.hotel[hh];
  }
  const abw = k.q * (1 + 1 / W.cop);
  let fehlt = bedarf - abw, kessel = 0, sp = 0;
  if (fehlt <= 0) { wm.speicher = Math.min(W.speicherKwh, wm.speicher - fehlt / 60); fehlt = 0; }
  else {
    sp = Math.min(fehlt, W.speicherKw, wm.speicher * 60);   // der Speicher gibt Abwärme vom Tag zurück
    wm.speicher -= sp / 60; fehlt -= sp;
    if (fehlt > 0 && hat[I.kessel] === 1 && bereit(A.kessel)) { kessel = Math.min(fehlt, W.kesselKw); fehlt -= kessel; }
  }
  wm.bedarf = bedarf; wm.abw = abw; wm.kessel = kessel; wm.fehlt = fehlt; wm.deckung = bedarf > 0 ? 1 - fehlt / bedarf : 1;
  heute.abwaerme += (Math.min(abw, bedarf) + sp) / 60; heute.kessel += kessel / 60;
  if ((fehlt < 0.5 ? 1 : 0) !== wm.ok) {
    wm.ok = fehlt < 0.5 ? 1 : 0;
    if (wm.ok) sag('waerme-normal', 1, 'raum-kaeltezentrale', 'Die Fernwärme deckt den Bedarf wieder.', {});
    else sag('waerme-mangel', 3, 'raum-kaeltezentrale', `Fernwärme: ${Math.round(fehlt)} kW fehlen. Hotels und Wartebereiche kühlen aus.`, { fehlt: Math.round(fehlt) });
  }

  // 9. Wasser: Umwälzung, Leck, Zisterne, Messwerte der Aufbereitung
  // Solange noch eine Wasserfahrt fährt, laufen beide Pumpen, auch nach 20:00 Uhr.
  const wa = z.wasser, wel = hat[I.wasserauf] === 1, soll = PROFIL.park[hh] >= 0.4 || S.fahrten.some((f, r) => f.wasser && z.fg[r] > 0) ? W.pumpenSoll : 1, pegel = wa.volumen / S.wasserM3;
  wa.trocken = pegel < (wa.trocken ? W.saugAn : W.saugAus) ? 1 : 0;
  let verf = 0, lauf = 0;
  for (let n = 0; n < A.pumpen.length; n++) {
    const kann = wel && !wa.trocken && bereit(A.pumpen[n]);
    if (kann) verf++;
    wa.laeuft[n] = kann && lauf < soll ? (lauf++, 1) : 0;
  }
  const wst = lauf === 0 ? 3 : lauf < soll ? 2 : verf < A.pumpen.length ? 1 : 0;
  if (wst !== wa.st) {
    if (wst === 3) sag('umwaelzung-aus', 3, 'raum-wasseraufbereitung', (!wel ? 'Wasseraufbereitung ohne Strom.' : wa.trocken ? `Pegel unter ${W.saugAus * 100} %: Die Pumpen schalten ab, bevor sie Luft saugen.` : 'Keine Pumpe läuft.') + ' Die Wasserfahrten stehen.', {});
    else if (wst === 2) sag('umwaelzung-schwach', 3, 'raum-wasseraufbereitung', `Nur ${lauf} von ${soll} Pumpen laufen.`, { pumpen: lauf });
    else if (wst === 1) sag('pumpe-reserve', 2, 'raum-wasseraufbereitung', 'Eine Pumpe steht. Die Reservepumpe hält die Umwälzung.', { pumpen: lauf });
    else sag('umwaelzung-normal', 1, 'raum-wasseraufbereitung', 'Alle Pumpen sind wieder bereit.', {});
    wa.st = wst;
  }
  const fk = z.aok[A.filter] ? 1 : 0.5, nenn = W.pumpenSoll * W.pumpeM3h, fluss = lauf * W.pumpeM3h * fk, ff = fluss / nenn;
  let leck = 0, leckTrink = 0;
  for (const b of z.schaden) if (b.nass && !b.zu) { if (b.netz === 'wasser') leck += W.leckM3h * (lauf ? 1 : W.leckRuhe * pegel); else if (b.netz === 'trinkwasser') leckTrink += W.leckM3h * 0.2; }
  wa.fluss = fluss; wa.soll = soll * W.pumpeM3h; wa.verf = verf * W.pumpeM3h * fk; wa.pel = lauf * W.pumpeKw;
  wa.druck = W.druckBar * Math.min(1, lauf / soll) * Math.sqrt(fk) * (leck ? 0.35 : 1);
  wa.leck = leck;
  wa.volumen = Math.max(0, wa.volumen - ((offen ? W.verlustTag : W.verlustNacht) + leck) / 60);
  heute.leck += leck / 60;
  if (wa.volumen < S.wasserM3) { const nach = Math.min(S.wasserM3 - wa.volumen, W.nachspeisM3h / 60, wa.zisterne); wa.volumen += nach; wa.zisterne -= nach; }
  wa.zisterne = Math.min(W.zisterneM3, wa.zisterne + z.wetter.regen / 60);
  // Trinkwasser: zuerst Verbraucher und Lecks, die Zisterne bekommt höchstens den Rest des Hausanschlusses (freier Auslauf, keine Rohrverbindung)
  z.trink = sum.trink + leckTrink;
  if (wa.zisterne < 0.15 * W.zisterneM3 && z.da.trinkwasser[I.wasserauf]) { const rest = Math.max(0, W.trinkM3h - z.trink); wa.zisterne += rest / 60; z.trink += rest; }
  heute.trinkwasser += Math.min(z.trink, W.trinkM3h) / 60;
  const tok = z.trink <= W.trinkM3h + 1e-9 ? 1 : 0;
  if (tok !== z.trinkOk) {
    z.trinkOk = tok;
    if (tok) sag('trinkwasser-normal', 1, 'energie', 'Der Hausanschluss deckt den Trinkwasserbedarf wieder.', {});
    else sag('trinkwasser-mangel', 3, 'energie', `Trinkwasser: ${Math.round(z.trink - W.trinkM3h)} m³ je Stunde fehlen. Der Druck fällt im ganzen Netz.`, { fehlt: Math.round(z.trink - W.trinkM3h) });
  }
  wa.tr = Math.max(0, wa.tr + ((offen ? W.trueEintragTag : W.trueEintragNacht) - W.trueAbbau * ff * wa.tr) / 60);
  wa.cl += W.chlorZehrung * ((ff > 0 ? W.chlorZiel : 0) - wa.cl) / 60;
  wa.ph += ((ff > 0 ? W.phMit : W.phOhne) - wa.ph) * W.phTempo / 60;
  const voll = wa.volumen >= W.fahrPegel * S.wasserM3 ? 1 : 0;
  wa.frei = ff >= W.fahrFluss && voll ? 1 : 0;
  if (voll === wa.tief) {
    wa.tief = 1 - voll;
    if (voll) sag('pegel-normal', 1, 'raum-wasseraufbereitung', 'Der Pegel reicht wieder für die Wasserfahrten.', {});
    else sag('pegel-niedrig', 3, 'raum-wasseraufbereitung', `Pegel unter ${W.fahrPegel * 100} %: Die Wasserfahrten stehen.`, {});
  }
  if (!wa.warn && (wa.tr > 1 || wa.cl < 0.2)) { wa.warn = 1; sag('wasserwerte', 2, 'raum-wasseraufbereitung', `Wasserwerte außerhalb des Solls: Trübung ${komma(wa.tr, 2)} NTU, Chlor ${komma(wa.cl, 2)} mg/l.`, {}); }
  else if (wa.warn && wa.tr < 0.6 && wa.cl > 0.35) wa.warn = 0;

  // 10. Daten: Server im Park, Abgleich mit dem Zweitsystem, Übernahme
  const dz = z.daten, sStrom = hat[I.server] > 0;
  if (sStrom && bereit(A.kuehl)) dz.temp = Math.max(W.serverTemp, dz.temp - 0.5);
  else if (dz.laeuft) dz.temp += W.serverHeiz;
  if (dz.loesch > 0) dz.loesch--;
  const primaer = sStrom && bereit(A.server) && dz.temp < W.serverAus && dz.loesch <= 0 ? 1 : 0;
  if (dz.laeuft && !primaer && dz.temp >= W.serverAus) sag('server-heiss', 3, 'raum-serverraum', `Serverraum bei ${dz.temp.toFixed(0)} Grad: Der Server schaltet sich ab.`, {});
  dz.laeuft = primaer;
  if (primaer && dz.wan && dz.pfad && abs % W.abgleich === 0) dz.sync = abs;
  if (dz.aktiv === 'zweit' && !dz.wan) {   // Ohne Leitung nach außen hilft das Zweitsystem niemandem
    dz.aktiv = 'keins'; dz.ausSeit = abs; dz.hand = 0; erreichbar(z, S);
    sag('zweitsystem-aus', 3, 'raum-serverraum', 'Die Leitung nach außen ist weg: Das Zweitsystem ist nicht mehr erreichbar.', {});
  }
  if (dz.aktiv === 'park' && !primaer) {
    dz.aktiv = 'keins'; dz.ausSeit = abs; dz.verlust = abs - dz.sync;
    sag('server-ausfall', 3, 'raum-serverraum', `Server im Park ausgefallen. Letzter Abgleich vor ${dz.verlust} Minuten.`, { verlust: dz.verlust });
  } else if (dz.aktiv === 'keins' && primaer) {   // auch mitten in der Übernahme: Die braucht dann niemand mehr, außer der Parkleiter hat sie selbst befohlen
    dz.aktiv = 'park'; dz.ausSeit = -1; if (!dz.hand) dz.ueb = -1; sag('server-zurueck', 1, 'raum-serverraum', 'Der Server im Park läuft wieder.', {});
  }
  if (casual && dz.aktiv === 'keins' && !primaer && dz.ueb < 0 && dz.wan) dz.ueb = W.uebernahme;
  if (dz.ueb > 0 && dz.wan && --dz.ueb === 0) {
    dz.ueb = -1; dz.aktiv = 'zweit'; erreichbar(z, S);
    sag('zweitsystem-aktiv', 2, 'raum-serverraum', dz.ausSeit >= 0 ? `Das Zweitsystem hat übernommen, ${abs + 1 - dz.ausSeit} Minuten nach dem Ausfall.` : 'Das Zweitsystem führt jetzt.', { minuten: dz.ausSeit >= 0 ? abs + 1 - dz.ausSeit : W.uebernahme, ...ende });
  }
  if (dz.aktiv === 'zweit' && primaer && casual && !dz.hand && dz.ueb < 0 && abs % W.abgleich === 0) {
    dz.aktiv = 'park'; dz.sync = abs; dz.ausSeit = -1; erreichbar(z, S);
    sag('server-zurueck', 1, 'raum-serverraum', 'Abgleich fertig: Der Server im Park führt wieder.', {});
  }
  if (dz.wanRest > 0 && --dz.wanRest === 0) dz.wan = 1;
  const wl = hat[I.kassen] === 1 && bereit(A.wlan) ? 1 : 0;
  if (wl !== z.wlan) { z.wlan = wl; sag(wl ? 'wlan-normal' : 'wlan-aus', wl ? 1 : 2, 'kassen', wl ? 'Das Besucher-WLAN läuft wieder.' : 'Das Besucher-WLAN ist aus.', {}); }

  // 11. Die Arbeit dieser Minute ist getan. Was fertig ist, wirkt ab der nächsten Minute und trägt deren Uhrzeit.
  for (const job of [...z.jobs]) {
    if (!job.t) continue;
    job.rest -= job.t;
    if (job.rest > 1e-9) continue;
    if (job.a >= 0) anlageFertig(z, S, job.a, sag, abs + 1, job.rep ? 'Reparatur' : 'Wartung', ende);
    else leitungFertig(z, S, job.netz, job.e, sag, abs + 1, ende);
  }
}
