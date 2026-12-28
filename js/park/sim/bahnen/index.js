// Park-Simulation, Modul bahnen: Betrieb der 14 Fahrgeschäfte über den Tag (docs/park/sim.md, docs/park/sim-bahnen.md).
// Gerechnet wird in Parkminuten: tick läuft innen immer Minute für Minute, deshalb ist dt = 1 und dt = 30 dasselbe.
// Der Zufall kommt aus einem Wurf von ctx.rng je Tag; daraus hängt jede Störung nur an Tag, Minute und Fahrgeschäft.
import { FAHRGESCHAEFTE, kennung, leistung, raeumung, betriebslauf, zuegeBei } from './fahrt.js';
import { GRENZE } from './physik.js';

export { fahrt, stationen, betriebslauf, leistung, raeumung, kennung, FAHRGESCHAEFTE } from './fahrt.js';
export const MODUL = 'bahnen';
export const BEFEHLE = {
  schliessen: 'Fahrgeschäft schließen, die Züge fahren noch aus: { bahn }, bahn = Kennung, Name oder "alle"',
  oeffnen: 'Geschlossenes Fahrgeschäft wieder öffnen: { bahn }',
  zuege: 'Zahl der Züge oder Boote im Einsatz: { bahn, zahl }',
  fernstopp: 'Fernstopp aus der Zentrale, die Züge halten an den Haltepunkten ihrer Blöcke: { bahn }',
  freigabe: 'Fernstopp oder Wettersperre aufheben: { bahn }. Nach Gewitter erst 30 Minuten nach dem letzten nahen Blitz',
  notstopp: 'Notstopp am Bedienstand: { bahn }',
  technik: 'Technik prüft und repariert, das Fahrgeschäft bleibt danach stehen: { bahn }',
  neustart: 'Technik prüft und repariert, danach fährt das Fahrgeschäft wieder an: { bahn }',
  evakuierung: 'Gäste geführt über Steg und Treppe aussteigen lassen: { bahn }',
  wartung: 'Wartung in der nächsten Nacht: { bahn }, mit sofort: true gleich (120 Minuten geschlossen)',
  gewitter: 'Entfernung des Gewitters melden: { km }, ohne km: kein Gewitter',
};
// Status, wie ihn lage meldet. Die Wörter sind so gewählt, dass gaeste, netze, sicherheit und leitung sie als „steht“ erkennen.
export const STATUS = ['geschlossen', 'wartung', 'pruefung', 'bereit', 'offen', 'stoerung', 'stillstand', 'evakuierung', 'wettersperre', 'fernstopp', 'notstopp'];

// Zahlen des Auftrags (Kapitel 11 und 13, Detailbuch G6, H und I)
const OEFFNUNG = { von: 540, bis: 1200 }, PRUEFUNG = 420, GEWITTER_KM = 20, RUHE = 30, WARTEND = 3600;
// Annahmen des Moduls (docs/park/sim-bahnen.md), an dieser einen Stelle änderbar
export const P = {
  pruefMin: 45, leerfahrten: 3, anlauf: 4, quittung: 5,          // Morgenprüfung durch zwei Personen, Leerfahrten, Leerfahrt nach einer Störung, Prüfung nach Notstopp (Minuten)
  wartungMin: 120, wartungAb: 1320, wartungFrisch: 0.05, warnung: 0.7,   // Wartung nachts ab 22 Uhr; ab 70 Prozent Verschleiß melden sich die Sensoren
  tageBisWarnung: { schiene: 14, seil: 28, turm: 28, sonst: 21 },
  stoerungTage: 20, casualRuf: 2, casualEvak: 20, nachSchluss: 15,       // eine Störung je Fahrgeschäft in 20 Betriebstagen; Casual: Technik nach 2 Minuten, Räumung, wenn es länger als 20 dauert
  werkstattNach: 2880,                                                   // weiche Simulation: Steht etwas zwei Tage, ohne dass jemand handelt, repariert es die Nachtschicht der Werkstatt
  andrang: [[540, 0.35], [600, 0.7], [690, 1], [960, 1], [1080, 0.75], [1200, 0.3]],   // Schlange ohne das Modul gaeste: Anteil an 3.600 Wartenden
};
const TEILE = { // Bauteil, Reparatur in Minuten
  schiene: [['Sensor an der Blockbremse', 12], ['Reibrad an der Bremse', 35], ['Kontakt an einem Bügel', 10], ['Rechner der Blocksicherung', 25]],
  strom: [['Pumpe im Wasserkreislauf', 30], ['Schieber am Anleger', 15], ['Förderband', 40]], motor: [['Antrieb einer Barkasse', 30], ['Schieber am Anleger', 15]],
  kette: [['Kettenzug unter dem Boden', 35], ['Figur im Fahrweg', 15]], seil: [['Rolle am Umlaufseil', 30], ['Türkontakt an einer Gondel', 8]], turm: [['Seilwinde', 40], ['Türkontakt der Gondel', 8]],
};
const LISTE = Object.values(FAHRGESCHAEFTE), WARTENDE = LISTE.reduce((s, f) => s + f.tabelle, 0);
for (const f of LISTE) {
  const arten = new Set((f.daten.abschnitte || []).map((a) => a.art)); f.unterwegs = Math.min(f.zuege, Math.ceil(f.fahrzeit / f.takt));
  f.teile = [...TEILE[f.art], ...(arten.has('lift') ? [['Kette am Lift', 50]] : []), ...(arten.has('launch') ? [['Antrieb am Launch', 45]] : []), ...(arten.has('hub') ? [['Winde am Bootslift', 45]] : [])];
  f.jeFahrt = P.warnung / ((P.tageBisWarnung[f.art] ?? P.tageBisWarnung.sonst) * (OEFFNUNG.bis - OEFFNUNG.von) * 60 / f.takt);
  f.leerMin = Math.ceil(P.leerfahrten * f.umlauf / 60);
}
const zahl = (v) => typeof v === 'number' && Number.isFinite(v), r1 = (v) => Math.round(v * 10) / 10, uhr = (m) => Math.floor(m % 1440 / 60) + ':' + String(Math.floor(m % 60)).padStart(2, '0');
// Zufall 0 bis 1 aus drei ganzen Zahlen
const wurf = (a, b, c) => { let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x632BE5AB, 0xC2B2AE35) ^ Math.imul(c + 1, 0x27D4EB2F); h = Math.imul(h ^ (h >>> 15), 0x2C1B3C6D); h = Math.imul(h ^ (h >>> 12), 0x297A2D39); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const kurveBei = (K, m) => { if (m <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (m <= K[i][0]) return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * (m - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[K.length - 1][1]; };

// Personal je Fahrgeschäft aus der Tabelle H (Bedienung je Bauart)
let SOLL = null;
function personalSoll(PARK, f) {
  if (!SOLL) { const t = PARK.tabellen.detailbuch.flatMap((x) => x.zeilen).find((r) => r[0] === 'Fahrgeschäfte')[1], n = (r) => +t.match(r)[1]; SOLL = { bahn: n(/Achterbahnen × (\d+)/), wasser: n(/Wasserbahnen × (\d+)/), dunkel: n(/Dark Rides × (\d+)/), sonst: n(/Schweber × (\d+)/) }; }
  return f.art === 'schiene' ? SOLL.bahn : f.id === 'sturmbucht' || f.id === 'pyramide-wildwasser' ? SOLL.wasser : ['seil', 'turm', 'motor'].includes(f.art) ? SOLL.sonst : SOLL.dunkel;
}

export function neu(PARK, seed = 1) {
  const z = { v: 1, seed: seed >>> 0, uhr: 0, tag: 0, wurf: 0, km: null, blitz: -1e6, b: {} };
  LISTE.forEach((f, i) => { z.b[f.id] = { s: 'geschlossen', seit: 0, phase: '', grund: '', n: f.zuege, zu: false, sperre: '', zentrale: false, fern: '', wetter: false, defekt: null, auftrag: '', rest: 0, fest: 0, ver: Math.round((0.05 + 0.5 * wurf(z.seed, 77, i)) * 1000) / 1000, gemeldet: false, wart: false, q: 0, voll: 1, fahrten: 0, gaeste: 0, aus: 0, geprueft: 0, akte: [] }; });
  return z;
}

// Was die anderen Module sagen. Fehlt eines, gilt die Vorgabe: Öffnung 9 bis 20 Uhr, volles Personal, Strom da, eigene Schlange.
function umfeld(ctx) {
  const lies = (m) => ctx.lies?.(m) ?? null, L = lies('leitung'), B = lies('betrieb'), N = lies('netze'), S = lies('sicherheit'), G = lies('gaeste'), W = lies('wetter');
  const U = { casual: ctx.modus === 'casual', von: L?.oeffnung?.von ?? OEFFNUNG.von, bis: L?.oeffnung?.bis ?? OEFFNUNG.bis, km: W && 'gewitterKm' in W ? (zahl(W.gewitterKm) ? W.gewitterKm : null) : undefined, PARK: ctx.PARK, je: {} };
  const stopp = new Map((Array.isArray(S?.gestoppt) ? S.gestoppt : []).map((g) => [kennung(g.bahn), g.grund || 'Fernstopp']));
  const reihe = (x) => (Array.isArray(x) ? x : x && typeof x === 'object' ? Object.values(x) : []), finde = (l, f) => l.find((o) => o && (o.name === f.name || o.id === f.id));
  const st = reihe(B?.stationen), orte = reihe(G?.orte), netz = N?.fahrgeschaefte;
  for (const f of LISTE) { const p = finde(st, f), o = finde(orte, f), n = netz?.[f.name] ?? netz?.[f.id]; U.je[f.id] = { zentrale: stopp.has(f.id), stopp: stopp.get(f.id) || (n && n.frei === false ? (n.strom === false ? 'Stromausfall' : n.wasser === false ? 'Wasser fehlt' : 'Technik steht') : ''), ist: zahl(p?.ist) ? p.ist : null, schlange: zahl(o?.schlange) ? o.schlange : null }; }
  return U;
}

const setze = (r, abs, s, grund = '', phase = '', rest = 0) => { r.s = s; r.seit = abs; r.grund = grund; r.phase = phase; r.rest = rest; };
const melde = (ctx, f, abs, art, schwere, text, mehr) => ctx.melde?.({ art: 'bahnen-' + art, ort: f.name, bahn: f.id, schwere, text, zeit: abs, uhr: uhr(abs), ...mehr });
const akte = (r, abs, was) => { r.akte.push([abs, was]); if (r.akte.length > 12) r.akte.shift(); };
const anBord = (r, f) => Math.round(Math.min(r.n, f.unterwegs) * f.plaetze * r.voll);
const offenZeit = (U, abs) => { const m = abs % 1440; return m >= U.von && m < U.bis; };

// Vor dem Öffnen: einmal am Tag prüfen zwei Personen, danach genügt eine Leerfahrt
const tagVon = (abs) => Math.floor(abs / 1440) + 1;
const pruefen = (r, abs) => (r.geprueft === tagVon(abs) ? setze(r, abs, 'pruefung', '', 'Leerfahrt', P.anlauf) : setze(r, abs, 'pruefung', '', 'Zwei Personen prüfen', P.pruefMin));
// Nach dem Ende einer Störung oder Sperre: Züge mit Gästen fahren weiter, sonst Leerfahrt; außerhalb der Öffnung bleibt zu
function weiter(r, f, abs, U, ctx) {
  if (r.defekt) return setze(r, abs, r.fest ? 'stillstand' : 'stoerung', r.defekt.teil);
  if (!offenZeit(U, abs)) { r.fest = 0; return setze(r, abs, 'geschlossen'); }
  if (r.fest) { r.fest = 0; setze(r, abs, 'offen'); melde(ctx, f, abs, 'offen', 1, `${f.name} fährt wieder. Die Gäste an Bord kommen in die Station.`); } else pruefen(r, abs);
}
// Sperre von außen (Fernstopp, Gewitter, Strom) setzen, ändern oder aufheben. neuGrund '' = frei. Führt das Modul sicherheit den Fall
// (r.zentrale), hat ihre Technik beim Aufheben schon repariert und ihr Team die Gäste geräumt.
function sperre(r, f, neuGrund, abs, U, ctx) {
  const zentrale = r.zentrale; r.zentrale = U.je[f.id].zentrale; if (neuGrund === r.sperre) return;
  const wetter = /gewitter/i.test(neuGrund), alt = r.sperre; r.sperre = neuGrund;
  if (neuGrund && (!alt || r.s === 'offen')) {
    if (r.s === 'offen') { r.fest = wetter ? 0 : anBord(r, f); setze(r, abs, wetter ? 'wettersperre' : 'fernstopp', neuGrund); melde(ctx, f, abs, wetter ? 'wetter' : 'fernstopp', 2, wetter ? `${f.name} schließt wegen Gewitter. Die Züge fahren die Runde zu Ende.` : `${f.name} gestoppt: ${neuGrund}. Alle Einheiten halten sicher in ihren Blöcken, ${r.fest} Gäste an Bord.`, { festsitzend: r.fest }); }
  } else if (neuGrund) { if (neuGrund === 'Technik') { r.fest = 0; if (r.s === 'stillstand') setze(r, abs, 'stoerung', r.grund); } if (r.s === 'fernstopp' || r.s === 'wettersperre') r.grund = neuGrund; } // „Technik“: Die Zentrale hat geräumt
  else {
    if (zentrale && r.defekt) { akte(r, abs, `${r.defekt.teil} repariert (Zentrale)`); r.defekt = null; r.auftrag = ''; }
    if (['fernstopp', 'wettersperre'].includes(r.s) || (zentrale && ['stillstand', 'stoerung'].includes(r.s))) weiter(r, f, abs, U, ctx);
  }
}
function raeume(r, f, abs, ctx, wer) {
  const e = raeumung(f.id); setze(r, abs, 'evakuierung', r.defekt?.teil || r.grund, wer, Math.max(1, Math.ceil(e.minuten)));
  melde(ctx, f, abs, 'evakuierung', 3, `${f.name}: ${r.fest} Gäste werden über Steg und Treppe geführt (${e.minuten} Minuten, Zeitziel ${e.ziel}).`, { festsitzend: r.fest, minuten: e.minuten, ziel: e.ziel });
}
function stoere(r, f, abs, z, U, ctx, imLauf) {
  const teil = f.teile[Math.floor(wurf(z.wurf, abs, 500 + LISTE.indexOf(f)) * f.teile.length)];
  r.defekt = { teil: teil[0], minuten: teil[1], seit: abs }; r.auftrag = ''; r.fest = imLauf ? anBord(r, f) : 0; akte(r, abs, `Störung: ${teil[0]}`);
  setze(r, abs, r.fest ? 'stillstand' : 'stoerung', teil[0]);
  melde(ctx, f, abs, r.fest ? 'stillstand' : 'stoerung', r.fest ? 3 : 2, r.fest ? `${f.name} steht: ${teil[0]}. Die Blöcke halten sicher, ${r.fest} Gäste sitzen in den Zügen.` : imLauf ? `${f.name} steht: ${teil[0]}. An Bord ist niemand.` : `${f.name}: ${teil[0]} ist bei der Prüfung aufgefallen. Die Bahn bleibt zu.`, { festsitzend: r.fest });
}
function beauftrage(r, f, abs, ctx, was) {
  r.auftrag = was; r.rest = r.defekt ? r.defekt.minuten : r.s === 'notstopp' ? P.quittung : 1; r.phase = 'Technik arbeitet';
  melde(ctx, f, abs, 'technik', 1, `Zwei Techniker sind an ${f.name}: ${r.defekt ? r.defekt.teil : 'Prüfung vor Ort'}, etwa ${r.rest} Minuten.`);
}

function minute(z, f, i, abs, U, ctx) {
  const r = z.b[f.id], m = abs % 1440, um = U.je[f.id], ab = U.bis;
  // Wetter: Außenbahnen schließen, sobald Blitze näher als 20 km sind; frei nach 30 Minuten Ruhe (Casual von selbst, Simulation auf Befehl, sonst am nächsten Morgen)
  if (f.aussen && z.km !== null && z.km < GEWITTER_KM) r.wetter = true;
  else if (r.wetter && abs - z.blitz >= RUHE && (U.casual || m === PRUEFUNG)) r.wetter = false;
  sperre(r, f, um.stopp || r.fern || (r.wetter ? 'Gewitter' : ''), abs, U, ctx);
  // Nach Schluss bleibt niemand in einem Zug: Die Nachtschicht räumt, in beiden Modi
  if (r.fest && r.s !== 'evakuierung' && r.s !== 'offen' && (m >= ab + P.nachSchluss || m < PRUEFUNG)) return raeume(r, f, abs, ctx, 'Nachtschicht');
  if (!['geschlossen', 'wartung', 'bereit', 'pruefung', 'offen'].includes(r.s) && offenZeit(U, abs)) r.aus++;

  if (r.s === 'geschlossen') {
    r.q = 0;
    if (r.wart && (m >= P.wartungAb || m < PRUEFUNG - P.wartungMin || r.wart === 'sofort')) { setze(r, abs, 'wartung', 'Wartung', '', P.wartungMin); return; }
    if (m >= PRUEFUNG && m < ab && !r.zu) { if (r.defekt) setze(r, abs, 'stoerung', r.defekt.teil); else pruefen(r, abs); }
  } else if (r.s === 'wartung') {
    if (--r.rest <= 0) { r.ver = P.wartungFrisch; r.wart = false; r.gemeldet = false; r.geprueft = 0; akte(r, abs, 'Wartung'); setze(r, abs, 'geschlossen'); melde(ctx, f, abs, 'gewartet', 1, `${f.name} ist gewartet, die Sensoren sind ruhig.`); }
  } else if (r.s === 'pruefung') {
    if (r.phase !== 'Leerfahrt' && um.ist !== null && um.ist < 1) { r.grund = 'Niemand am Bedienstand'; // zu zweit: einer vom Bedienstand, einer von der Technik
      if (m >= ab) setze(r, abs, 'geschlossen'); return; }
    r.grund = '';
    if (--r.rest > 0) return;
    if (r.phase !== 'Leerfahrt') { if (wurf(z.wurf, abs, 900 + i) < 0.005 + 0.15 * Math.max(0, r.ver - 0.6)) stoere(r, f, abs, z, U, ctx, false); else { r.geprueft = tagVon(abs); r.phase = 'Leerfahrt'; r.rest = f.leerMin; } }
    else setze(r, abs, 'bereit', '', 'Freigabe erteilt');
  } else if (r.s === 'bereit') {
    if (m >= ab || r.zu) setze(r, abs, 'geschlossen');
    else if (r.sperre) { if (m >= U.von) setze(r, abs, /gewitter/i.test(r.sperre) ? 'wettersperre' : 'fernstopp', r.sperre); }
    else if (um.ist !== null && um.ist < 1) r.grund = 'Personal fehlt';
    else if (m >= U.von) { setze(r, abs, 'offen'); melde(ctx, f, abs, 'offen', 1, `${f.name} öffnet.`); }
  } else if (r.s === 'offen') {
    if (m >= ab || m < U.von) { setze(r, abs, 'geschlossen'); return; }
    if (um.ist !== null && um.ist < 1) { setze(r, abs, 'bereit', 'Personal fehlt'); melde(ctx, f, abs, 'personal', 2, `${f.name} steht: Niemand am Bedienstand.`); return; }
    betreibe(z, r, f, i, abs, U, ctx);
  } else if (r.s === 'evakuierung') {
    if (--r.rest <= 0) { const n = r.fest; r.fest = 0; akte(r, abs, `${n} Gäste geräumt`); melde(ctx, f, abs, 'geraeumt', 2, `${f.name} ist leer: ${n} Gäste sind nach ${abs - r.seit} Minuten unten.`, { minuten: abs - r.seit });
      if (r.defekt) { setze(r, abs, 'stoerung', r.defekt.teil); r.auftrag = ''; } else if (r.sperre) setze(r, abs, 'fernstopp', r.sperre); else weiter(r, f, abs, U, ctx); }
  } else if (r.s === 'fernstopp' || r.s === 'wettersperre') { if (!r.fest && m >= ab) setze(r, abs, 'geschlossen'); }
  else { // stoerung, stillstand, notstopp
    if (r.auftrag) {
      if (--r.rest > 0) return;
      if (r.defekt) { akte(r, abs, `${r.defekt.teil} repariert`); r.defekt = null; }
      const los = r.auftrag === 'neustart'; r.auftrag = ''; r.phase = 'repariert, wartet auf den Neustart';
      if (/gewitter/i.test(r.sperre)) { r.fest = 0; setze(r, abs, 'wettersperre', r.sperre); } // repariert: Die Züge fahren noch in die Station
      else if (r.sperre) setze(r, abs, 'fernstopp', r.sperre); else if (los) weiter(r, f, abs, U, ctx);
    } else if (r.defekt && abs - r.defekt.seit >= P.werkstattNach && m < PRUEFUNG - P.wartungMin) beauftrage(r, f, abs, ctx, 'neustart');
    else if (U.casual && !um.stopp) { // Casual: Die Technik kümmert sich. Führt die Zentrale den Fall (Fernstopp), wartet das Modul auf sie
      if (r.fest && r.defekt && r.defekt.minuten > P.casualEvak) { if (abs - r.seit >= P.casualRuf + 3) raeume(r, f, abs, ctx, 'Notfall- und Evakuierungsteam'); }
      else if (abs - r.seit >= P.casualRuf) beauftrage(r, f, abs, ctx, 'neustart');
    }
  }
  if (U.casual && r.ver >= P.warnung && !r.wart) r.wart = 'nacht';
}

const taktVon = (f, r, U) => { const ist = U.je[f.id].ist; return ist === null || f.art === 'seil' ? f.takt : r1(f.takt * Math.max(1, personalSoll(U.PARK, f) / Math.max(1, ist))); };
function betreibe(z, r, f, i, abs, U, ctx) {
  const l = leistung(f.id, r.n, taktVon(f, r, U)), je = l.gaeste / 60, um = U.je[f.id];
  // Schlange: vom Modul gaeste, sonst Vorgabe aus der Verteilung am Spitzentag (3.600 Wartende, nach Leistung der Fahrgeschäfte)
  if (um.schlange !== null) r.q = um.schlange; else r.q += (WARTEND * f.tabelle / WARTENDE * kurveBei(P.andrang, abs % 1440) * f.tabelle / Math.max(1, l.gaeste) - r.q) / 15;
  const mit = Math.min(je, r.q); r.voll = je ? mit / je : 0; r.gaeste += mit; r.fahrten += l.abfahrten / 60; r.ver = Math.min(1, r.ver + f.jeFahrt * l.abfahrten / 60);
  if (r.ver >= P.warnung && !r.gemeldet) { r.gemeldet = true; melde(ctx, f, abs, 'wartung-faellig', 1, `Die Sensoren an ${f.name} melden Verschleiß: Vibration ${sensoren(r).vibration} mm/s. Wartung ist fällig.`); }
  const d = Math.max(0, r.ver - 0.5);
  if (wurf(z.wurf, abs, i) < (1 + 30 * d * d) / (P.stoerungTage * (OEFFNUNG.bis - OEFFNUNG.von))) stoere(r, f, abs, z, U, ctx, true);
}
const sensoren = (r) => ({ vibration: r1(r.s === 'offen' || r.s === 'pruefung' ? 1.1 * (1 + 3 * r.ver * r.ver) : 0), temperatur: Math.round(r.s === 'offen' ? 42 + 34 * r.ver : 18), verschleiss: Math.round(r.ver * 100) / 100 });

export function tick(z, t, ctx) {
  const abs0 = (t.tag - 1) * 1440 + t.minute, U = umfeld(ctx);
  if (U.km !== undefined) z.km = U.km;
  for (let k = 0; k < (t.dt || 1); k++) {
    const abs = abs0 + k, tag = tagVon(abs);
    if (tag !== z.tag) { z.tag = tag; z.wurf = Math.floor(ctx.rng() * 2147483647); for (const f of LISTE) { const r = z.b[f.id]; r.fahrten = 0; r.gaeste = 0; r.aus = 0; } }
    if (z.km !== null && z.km < GEWITTER_KM) z.blitz = abs;
    LISTE.forEach((f, i) => minute(z, f, i, abs, U, ctx));
    z.uhr = abs + 1;
  }
}

export function befehl(z, b, ctx) {
  const ja = (text) => ({ ok: true, text }), nein = (text) => ({ ok: false, text }), abs = z.uhr, U = umfeld(ctx);
  if (!b || !BEFEHLE[b.art]) return nein('Diesen Befehl kennt der Fahrbetrieb nicht.');
  if (b.art === 'gewitter') {
    if (b.km != null && !(zahl(b.km) && b.km >= 0)) return nein('Die Entfernung ist eine Zahl in Kilometern.');
    z.km = b.km ?? null; if (z.km !== null && z.km < GEWITTER_KM) { z.blitz = abs; for (const f of LISTE) if (f.aussen) { const r = z.b[f.id]; r.wetter = true; sperre(r, f, r.sperre || 'Gewitter', abs, U, ctx); } return ja(`Gewitter in ${z.km} km: Die Außenbahnen schließen.`); }
    return ja(z.km === null ? 'Kein Gewitter gemeldet.' : `Gewitter in ${z.km} km. Geschlossen wird unter ${GEWITTER_KM} km.`);
  }
  const wer = b.bahn ?? b.id, alle = wer === 'alle', fs = alle ? LISTE : [FAHRGESCHAEFTE[kennung(wer)]].filter(Boolean);
  if (!fs.length) return nein('Dieses Fahrgeschäft gibt es nicht.');
  if (alle && !['fernstopp', 'freigabe', 'schliessen', 'oeffnen'].includes(b.art)) return nein('Das geht nur für ein einzelnes Fahrgeschäft.');
  const erg = fs.map((f) => einzeln(z, z.b[f.id], f, b, abs, U, ctx));
  if (!alle) return erg[0][0] ? ja(erg[0][1]) : nein(erg[0][1]);
  const n = erg.filter((e) => e[0]).length; return n ? ja(`${n} von ${fs.length} Fahrgeschäften: ${b.art}.`) : nein(erg[0][1]);
}
function einzeln(z, r, f, b, abs, U, ctx) {
  const steht = ['stoerung', 'stillstand', 'notstopp'].includes(r.s);
  switch (b.art) {
    case 'schliessen': { if (r.zu) return [false, `${f.name} ist schon geschlossen.`]; r.zu = true; if (['offen', 'bereit', 'pruefung'].includes(r.s)) setze(r, abs, 'geschlossen', 'Vom Parkleiter geschlossen'); return [true, `${f.name} schließt. Die letzten Züge fahren aus.`]; }
    case 'oeffnen': { if (!r.zu) return [false, `${f.name} ist nicht geschlossen worden.`]; r.zu = false; return [true, `${f.name} öffnet nach der Prüfung wieder.`]; }
    case 'zuege': {
      if (!Number.isInteger(b.zahl) || b.zahl < 1 || b.zahl > f.zuege) return [false, `${f.name}: 1 bis ${f.zuege} sind möglich.`];
      if (b.zahl > r.n && z.km !== null && z.km < GEWITTER_KM) return [false, 'Gewitter: keine Kapazitätserhöhung.'];
      if (['stillstand', 'fernstopp', 'notstopp', 'evakuierung'].includes(r.s)) return [false, `${f.name} steht. Züge wechseln geht erst, wenn die Strecke leer ist.`];
      r.n = b.zahl; return [true, `${f.name}: ${b.zahl} im Einsatz, ${Math.round(leistung(f.id, r.n, taktVon(f, r, U)).gaeste)} Gäste je Stunde.`];
    }
    case 'fernstopp': { if (r.fern) return [false, `${f.name} ist schon gestoppt.`]; r.fern = 'Fernstopp aus der Zentrale'; sperre(r, f, U.je[f.id].stopp || r.fern, abs, U, ctx); return [true, `Fernstopp: ${f.name}. ${r.fest ? `${r.fest} Gäste halten in den Blöcken.` : 'Niemand an Bord.'}`]; }
    case 'freigabe': {
      if (!r.fern && !r.wetter) return [false, U.je[f.id].stopp ? `${f.name} bleibt gestoppt: ${U.je[f.id].stopp}.` : `${f.name} ist nicht gesperrt.`];
      if (r.wetter && abs - z.blitz < RUHE) { if (!r.fern) return [false, `Der letzte Blitz ist ${abs - z.blitz} Minuten her. Freigabe erst nach ${RUHE} Minuten.`]; } else r.wetter = false;
      r.fern = ''; sperre(r, f, U.je[f.id].stopp || (r.wetter ? 'Gewitter' : ''), abs, U, ctx); return [true, r.sperre ? `Fernstopp aufgehoben, ${f.name} bleibt zu: ${r.sperre}.` : `${f.name} ist frei.`];
    }
    case 'notstopp': { if (r.s !== 'offen') return [false, `${f.name} fährt gerade nicht.`]; r.fest = anBord(r, f); setze(r, abs, 'notstopp', 'Notstopp am Bedienstand'); akte(r, abs, 'Notstopp'); melde(ctx, f, abs, 'notstopp', 3, `Notstopp an ${f.name}: ${r.fest} Gäste halten in den Blöcken.`, { festsitzend: r.fest }); return [true, `Notstopp: ${f.name} steht.`]; }
    case 'technik': case 'neustart': {
      if (!steht) return [false, r.s === 'offen' ? `${f.name} läuft.` : r.sperre ? `${f.name} ist gesperrt: ${r.sperre}.` : `${f.name}: Hier ist nichts zu reparieren.`];
      if (r.auftrag) { r.auftrag = b.art; return [true, `Die Technik arbeitet schon, noch ${r.rest} Minuten.`]; }
      beauftrage(r, f, abs, ctx, b.art); return [true, `${r.defekt ? `${r.defekt.teil}: Die Technik braucht ${r.rest} Minuten.` : `Prüfung vor Ort, ${r.rest} Minuten.`}${b.art === 'neustart' ? ' Danach fährt die Bahn wieder an.' : ''}`];
    }
    case 'evakuierung': { if (r.s === 'evakuierung') return [false, `${f.name} wird schon geräumt.`]; if (!r.fest) return [false, `An ${f.name} sitzt niemand fest.`]; raeume(r, f, abs, ctx, 'Notfall- und Evakuierungsteam'); return [true, `Räumung läuft: ${r.fest} Gäste, etwa ${r.rest} Minuten.`]; }
    default: { // wartung
      if (r.s === 'wartung') return [false, `${f.name} wird gerade gewartet.`];
      if (b.sofort && r.fest) return [false, `Erst müssen die Gäste aus ${f.name} heraus.`];
      r.wart = b.sofort ? 'sofort' : 'nacht'; if (b.sofort && ['offen', 'bereit', 'pruefung'].includes(r.s)) setze(r, abs, 'geschlossen');
      return [true, b.sofort ? `${f.name}: Wartung ab jetzt, ${P.wartungMin} Minuten.` : `${f.name}: Wartung in der nächsten Nacht.`];
    }
  }
}

export function lage(z, ctx) {
  const U = umfeld(ctx), fahrgeschaefte = {}, km = z.km; let jetzt = 0, offen = 0, fest = 0, drin = 0, gaeste = 0;
  for (const f of LISTE) {
    const r = z.b[f.id], je = r.s === 'offen' ? leistung(f.id, r.n, taktVon(f, r, U)).gaeste : 0, e = raeumung(f.id);
    if (je) { offen++; drin += anBord(r, f); } jetzt += je; fest += r.fest; gaeste += r.gaeste;
    fahrgeschaefte[f.id] = { id: f.id, name: f.name, ort: f.ort, status: r.s, phase: r.phase, grund: r.grund, seit: r.seit, zuege: r.n, zuegeMax: f.zuege, proStunde: Math.round(je), soll: f.tabelle, wartezeit: je ? r1(r.q / je * 60) : null, schlange: Math.round(r.q), g: { ...f.g },
      plaetze: f.plaetze, takt: f.takt, groesse: f.groesse, aussen: f.aussen, personalSoll: personalSoll(ctx.PARK, f), gaesteHeute: Math.round(r.gaeste), fahrtenHeute: Math.floor(r.fahrten + 1e-6), ausfallMinuten: r.aus, festsitzend: r.fest, defekt: r.defekt ? r.defekt.teil : null,
      rest: ['stoerung', 'stillstand', 'notstopp'].includes(r.s) && !r.auftrag ? null : r.rest, sensoren: sensoren(r), wartung: r.s === 'wartung' ? 'laeuft' : r.wart ? 'geplant' : r.ver >= P.warnung ? 'faellig' : '', raeumung: { minuten: e.minuten, ziel: e.ziel } };
  }
  return { fahrgeschaefte, offen, gesamt: LISTE.length, proStunde: Math.round(jetzt), sollProStunde: WARTENDE, inFahrt: drin, festsitzend: fest, gaesteHeute: Math.round(gaeste), gewitterKm: km, zentralSperre: LISTE.filter((f) => z.b[f.id].fern).length };
}

export function pruefe(z, ctx) {
  const aus = [], U = umfeld(ctx);
  for (const f of LISTE) {
    const r = z.b[f.id], sagt = (t) => aus.push(`${f.name}: ${t}`);
    if (!r) { sagt('fehlt im Zustand'); continue; }
    if (!STATUS.includes(r.s)) sagt(`Status „${r.s}“ gibt es nicht`);
    if (!(r.n >= 1 && r.n <= f.zuege)) sagt(`${r.n} Einheiten im Einsatz, möglich sind 1 bis ${f.zuege}`);
    if (r.fest && ['offen', 'geschlossen', 'bereit', 'pruefung', 'wartung', 'wettersperre', 'stoerung'].includes(r.s)) sagt(`${r.fest} Gäste sitzen fest, obwohl der Status „${r.s}“ ist`);
    if (r.s === 'offen' && r.sperre) sagt(`fährt trotz Sperre: ${r.sperre}`);
    if (r.s === 'offen' && f.aussen && z.km !== null && z.km < GEWITTER_KM) sagt(`fährt bei Gewitter in ${z.km} km`);
    if (r.s === 'offen' && r.defekt) sagt('fährt mit einem Defekt');
    for (const k of ['q', 'gaeste', 'fahrten', 'ver', 'fest', 'aus']) if (!(r[k] >= 0)) sagt(`${k} = ${r[k]}`);
    if (f.g.max > GRENZE.hoch || f.g.min < GRENZE.tief || f.g.seit > GRENZE.quer) sagt(`g-Werte über der Grenze: ${f.g.max} / ${f.g.min} / ${f.g.seit}`);
    const e = raeumung(f.id); if (e.minuten > e.ziel) sagt(`Räumung dauert ${e.minuten} Minuten, Zeitziel ${e.ziel}`);
    const l = betriebslauf(f.id, { zuege: r.n, takt: taktVon(f, r, U) }); if (l.verstoesse) sagt(`${l.verstoesse}-mal zwei Züge im selben Block`);
  }
  return aus;
}

// Wo ist jeder Zug? id = Kennung oder Name, parkminute mit Nachkommastellen (Sekunden). Mit z zeigt die Funktion den wirklichen Betrieb:
// Wer steht, steht an den Haltepunkten seiner Blöcke; geschlossene Bahnen parken in der Station. Ohne z: Fahrplan bei vollem Betrieb.
export function zuege(id, parkminute, z = null) {
  const f = FAHRGESCHAEFTE[kennung(id)]; if (!f) throw new Error(`Fahrgeschäft unbekannt: ${id}`);
  const r = z?.b[f.id]; if (!r) return zuegeBei(f.id, parkminute);
  if (r.s === 'offen') return zuegeBei(f.id, parkminute, { zuege: r.n });
  if (r.s === 'pruefung' && r.phase === 'Leerfahrt') return zuegeBei(f.id, parkminute, { zuege: 1 });
  if (['stillstand', 'fernstopp', 'notstopp', 'evakuierung'].includes(r.s)) return zuegeBei(f.id, r.seit % 1440, { zuege: r.n, lauf: 'haelt' });
  return zuegeBei(f.id, parkminute, { zuege: r.n, lauf: 'geparkt' });
}
