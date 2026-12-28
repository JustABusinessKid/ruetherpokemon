// Park-Simulation, Modul betrieb: Personal nach Schichtplan, Tagesablauf, Warenweg, Wäsche, Reinigung, Abfall, Verkehr unten, Kantine.
// Vertrag: docs/park/sim.md. Übergabe mit Befehlen, Kennzahlen, Annahmen und Messwerten: docs/park/sim-betrieb.md.
// Die Zeit läuft innen in ganzen Parkminuten: tick rechnet jede Minute von t.minute bis t.minute + dt einzeln, dt = 1 und dt = 30 ergeben denselben Tag.
import { PARK } from '../../daten.gen.js';
import { STATIONEN, SCHICHTEN, SCHICHT_NR, NR, H, NACHT, KOEPFE, ARTIKEL, tabellenFehler, TOR_AUF, TOR_ZU } from './stationen.js';
import { KANTEN, KNOTEN, ZUGAENGE, knotenBei } from './gaenge.js';
import { RAEUME } from './wege.gen.js';
import { neuPersonal, tagesbeginn as tagesbeginnPersonal, besetzung, leihe, unterwegsNach, wegZur, ortDer, personal as personalVon } from './personal.js';
import { neuDienste, tagesbeginnDienste, minuteDienste, TOUR, fahre, angekommen, verkehrLage, reinigungLage, bahnLage, uhrzeit, PROGRAMM, VORRANG } from './dienste.js';
import { neuWare, tagesbeginnWare, minuteWare, TOUR_WARE, BEFEHL_WARE, wareLage } from './ware.js';

export const MODUL = 'betrieb';
export const BEFEHLE = {
  schicht: 'Schichtplan ändern: { station, schicht: frueh | haupt | spaet | nacht, zahl }',
  versetzen: 'Person versetzen, dauerhaft: { von, nach, schicht, zahl? }',
  springer: 'Springer schicken, bis zum Ende seiner Schicht: { nach, zahl? }',
  reinigung: 'Reinigung umlenken, bis zum Ende der Schicht: { von, nach, zahl? } mit maschinen | hafen | dschungel | polar | plaetze',
  bestellen: 'Bestellen: { artikel, menge? }; artikel ist ein Artikel, ein Betrieb, ein Lager (kuehl, tk, trocken, getraenke, reinigung) oder "alle" (dann alles unter Meldebestand)',
  dauerbestellung: 'Dauerbestellung einrichten oder beenden: { artikel, an? }; artikel wie bei bestellen',
  lieferfenster: 'Lieferfenster setzen: { von, bis } in Minuten oder "HH:MM", frühmorgens vor der Öffnung',
  oeffnen: 'Betrieb öffnen: { betrieb, nachPlan? }; nachPlan gibt ihn an die Öffnungszeiten zurück',
  schliessen: 'Betrieb schließen: { betrieb }',
  aktion: 'Aktion für Wartende: { portionen? } kostenlos aus dem Zusatzbestand des Dampfkessels',
  gang: 'Servicegang sperren oder freigeben: { stueck: Nummer des Teilstücks in PARK.gaenge.stuecke, offen }',
  fahrt: 'Fahrt unten anmelden: { klasse: rettung | sicherheit | technik | ware | reinigung, von, nach } mit Zugang, Raum oder [x, y] in Metern',
};
const TOUREN = { ...TOUR, ...TOUR_WARE };

export function neu(park = PARK, seed = 1) {
  return { modul: MODUL, fassung: 1, seed, uhr: -1, tag: 0, rev: 0, p: neuPersonal(), w: neuWare(), ...neuDienste() };
}

// Besetzung zur letzten vollen Fünf-Minuten-Marke; abgeleitet aus dem Zustand, nicht Teil davon.
const stand = new WeakMap();
function besetzt(z, uhr) {
  const marke = uhr - uhr % 5;
  let s = stand.get(z);
  if (!s || s.marke !== marke || s.rev !== z.rev) { s = { marke, rev: z.rev, b: besetzung(z.p, marke, z.v.gesperrt) }; stand.set(z, s); }
  return s.b;
}
function rechenstand(z, uhr, ctx, gaeste) {
  const tag = Math.floor(uhr / 1440) + 1, minute = uhr % 1440, b = besetzt(z, uhr);
  return { z, ctx, uhr, tag, minute, gaeste, b, casual: ctx.modus === 'casual', ist: id => b.ist[NR[id]], da: id => b.ist[NR[id]] + b.pause[NR[id]],
    melde: (art, schwere, text, mehr) => ctx.melde && ctx.melde({ art: 'betrieb-' + art, schwere, text, tag, minute, ...mehr }) };
}

// Unterbesetzte Stationen melden; im Modus Casual schickt der Betriebsleiter vorher die Springer für Fahrgeschäfte und Shops.
function besetzungMelden(u) {
  const { z, uhr } = u, p = z.p;
  const fehlt = i => u.b.soll[i] - u.b.ist[i] - u.b.pause[i] - unterwegsNach(p, i, uhr);
  if (u.casual) STATIONEN.forEach((s, i) => {
    if (s.springer || (s.bereich !== 'Fahrgeschäfte' && s.bereich !== 'Shops') || fehlt(i) <= 0) return;
    const n = leihe(p, uhr, NR[s.bereich === 'Shops' ? 'springer-shop' : 'springer-fahrt'], i, fehlt(i), z.v.gesperrt);
    if (n) { z.rev++; u.melde('springer', 1, `${n} Springer unterwegs: ${s.name}.`, { ort: s.id }); }
  });
  STATIONEN.forEach((s, i) => {
    if (s.springer) return;
    const f = fehlt(i), da = u.b.ist[i] + u.b.pause[i];
    if (f > 0 && !(p.gemeldet[i] >= f)) { p.gemeldet[i] = f; u.melde('unterbesetzt', f * 2 >= u.b.soll[i] ? 3 : 2, `${s.name} ist unterbesetzt: ${da} von ${u.b.soll[i]} im Dienst.`, { ort: s.id, soll: u.b.soll[i], ist: da }); }
    else if (f <= 0 && p.gemeldet[i]) { delete p.gemeldet[i]; u.melde('besetzt', 1, `${s.name} ist wieder voll besetzt.`, { ort: s.id }); }
  });
}

function minuteSchritt(z, uhr, ctx, gaeste) {
  const tag = Math.floor(uhr / 1440) + 1;
  if (z.tag !== tag) {                                             // Tagesbeginn: Abschluss von gestern, Krankmeldungen von heute
    const erster = z.tag === 0;
    z.tag = tag; z.rev++;
    if (!erster) tagesbeginnWare(z);
    tagesbeginnDienste(z);
    const k = tagesbeginnPersonal(z.p, uhr, ctx.rng);
    ctx.melde && ctx.melde({ art: 'betrieb-krank', schwere: 1, tag, minute: uhr % 1440, krank: k, text: `Krankmeldungen heute: Früh ${k[0]}, Haupt ${k[1]}, Spät ${k[2]}, Nacht ${k[3]}.` });
  }
  let u = rechenstand(z, uhr, ctx, gaeste);
  if (u.minute % 5 === 0) { const rev = z.rev; besetzungMelden(u); if (rev !== z.rev) u = rechenstand(z, uhr, ctx, gaeste); }
  minuteWare(u);
  minuteDienste(u);
  const touren = z.v.touren;
  for (let i = 0; i < touren.length; i++) { const t = touren[i]; if ((t.f != null ? angekommen(z, t.f, uhr) : uhr >= t.bis) && !TOUREN[t.art](u, t)) touren.splice(i--, 1); }
  if (z.v.fahrten.length && u.minute % 5 === 0) z.v.fahrten = z.v.fahrten.filter(f => f.an > uhr - 5);
}

// Sperren aus anderen Modulen: gelesen wird das Feld gaengeGesperrt (Nummern der Teilstücke) aus den Lagen von netze und sicherheit.
function sperren(z, ctx, eigen = z.v.eigen || []) {
  const fremd = [];
  for (const m of ['netze', 'sicherheit']) { const l = ctx.lies ? ctx.lies(m) : null; if (Array.isArray(l?.gaengeGesperrt)) fremd.push(...l.gaengeGesperrt); }
  const alle = [...new Set([...eigen, ...fremd])].filter(k => KANTEN[k]).sort((a, b) => a - b);
  z.v.eigen = eigen;
  if (alle.join() === z.v.gesperrt.join()) return null;
  z.v.gesperrt = alle; z.rev++;
  const wege = STATIONEN.map((s, i) => wegZur(i, alle)), um = wege.filter(w => w.umleitung && !w.aussen).length, aussen = wege.filter(w => w.aussen).length;
  const text = alle.length ? `Servicegang gesperrt (${alle.length} Teilstücke). Umleitung für ${um} Stationen${aussen ? `, ${aussen} nur über die Außenroute` : ''}.` : 'Alle Servicegänge sind wieder frei.';
  ctx.melde && ctx.melde({ art: 'betrieb-umleitung', schwere: alle.length ? 2 : 1, text, gesperrt: alle, umleitung: um, aussen });
  return text;
}

export function tick(z, t, ctx) {
  const start = (t.tag - 1) * 1440 + t.minute, ende = start + (t.dt || 1);
  // Schon gerechnete Minuten rechnet tick nicht noch einmal, eine Lücke bis zu zwei Tagen holt es nach; springt die Uhr weiter, beginnt es am neuen Ort.
  let uhr = z.uhr < 0 || z.uhr - start > 1440 || start - z.uhr > 2880 ? start : z.uhr;
  if (uhr >= ende) return;
  sperren(z, ctx);
  const gaeste = ctx.lies ? ctx.lies('gaeste') : null;
  for (; uhr < ende; uhr++) minuteSchritt(z, uhr, ctx, gaeste);
  z.uhr = ende;
}

const knotenVon = v => Array.isArray(v) ? knotenBei(v) : ZUGAENGE.find(q => q.name === v)?.knoten ?? Object.entries(RAEUME).find(([n]) => n.startsWith(v))?.[1].knoten;
const REIN_ID = w => NR['rein-' + w];
export function befehl(z, b, ctx) {
  const uhr = Math.max(0, z.uhr), u = rechenstand(z, uhr, ctx, null), p = z.p;
  const station = id => NR[id] == null ? null : NR[id], x = SCHICHT_NR[b.schicht], zahl = b.zahl == null ? 1 : Math.floor(b.zahl);
  let erg;
  switch (b.art) {
    case 'schicht': {
      const si = station(b.station);
      if (si == null || x == null || !(zahl >= 0 && zahl <= 40)) erg = { ok: false, text: 'Schichtplan: Station, Schicht (frueh, haupt, spaet, nacht) und eine Zahl von 0 bis 40 angeben.' };
      else { p.plan[si * 4 + x] = zahl; erg = { ok: true, text: `${STATIONEN[si].name}, ${SCHICHTEN[x].name}schicht: ${zahl} Köpfe im Plan (Soll ${STATIONEN[si].soll[x]}).` }; }
      break;
    }
    case 'versetzen': {
      const von = station(b.von), nach = station(b.nach);
      if (von == null || nach == null || von === nach || x == null || !(zahl > 0)) erg = { ok: false, text: 'Versetzen: von, nach (zwei Stationen) und Schicht angeben.' };
      else if (p.plan[von * 4 + x] < zahl) erg = { ok: false, text: `${STATIONEN[von].name} hat in der ${SCHICHTEN[x].name}schicht nur ${p.plan[von * 4 + x]} Köpfe.` };
      else { p.plan[von * 4 + x] -= zahl; p.plan[nach * 4 + x] += zahl; erg = { ok: true, text: `${zahl} versetzt: ${STATIONEN[von].name} → ${STATIONEN[nach].name}, ${SCHICHTEN[x].name}schicht.` }; }
      break;
    }
    case 'springer': case 'reinigung': {
      const rein = b.art === 'reinigung', nach = rein ? REIN_ID(b.nach) : station(b.nach);
      const von = rein ? REIN_ID(b.von) : b.von != null ? station(b.von) : nach != null ? NR[STATIONEN[nach].bereich === 'Shops' ? 'springer-shop' : 'springer-fahrt'] : null;
      if (von == null || nach == null || von === nach || !(zahl > 0)) { erg = { ok: false, text: rein ? 'Reinigung umlenken: von und nach mit maschinen, hafen, dschungel, polar oder plaetze angeben.' : 'Springer schicken: nach (eine Station) angeben.' }; break; }
      if (!rein && !STATIONEN[von].springer) { erg = { ok: false, text: `${STATIONEN[von].name} hat keine Springer.` }; break; }
      const n = leihe(p, uhr, von, nach, zahl, z.v.gesperrt);
      erg = n ? { ok: true, text: `${n} ${rein ? 'Reinigungskräfte' : 'Springer'} unterwegs: ${STATIONEN[von].name} → ${STATIONEN[nach].name}, bis Schichtende.` } : { ok: false, text: `${STATIONEN[von].name}: Niemand ist frei.` };
      break;
    }
    case 'gang': {
      const k = +b.stueck, eigen = (z.v.eigen || []).filter(q => q !== k);
      if (!KANTEN[k]) { erg = { ok: false, text: `Teilstück ${b.stueck} gibt es nicht (0 bis ${KANTEN.length - 1}).` }; break; }
      if (b.offen === false) eigen.push(k);
      erg = { ok: true, text: sperren(z, ctx, eigen) || 'Keine Änderung.' };
      break;
    }
    case 'fahrt': {
      const von = knotenVon(b.von), nach = knotenVon(b.nach);
      if (!VORRANG.includes(b.klasse) || von == null || nach == null) { erg = { ok: false, text: `Fahrt: klasse (${VORRANG.join(', ')}), von und nach angeben.` }; break; }
      const f = fahre(z, b.klasse, von, nach, uhr, b.text || `${b.klasse}: ${b.von} → ${b.nach}`);
      erg = { ok: true, text: `Fahrt angemeldet, Ankunft nach ${Math.round((f.an - uhr) * 60)} Sekunden${f.aussen ? ' über die Außenroute' : f.umleitung ? ' mit Umleitung' : ''}.`, sekunden: Math.round((f.an - uhr) * 60), knoten: f.kn.map(k => KNOTEN[k]) };
      break;
    }
    default: erg = BEFEHL_WARE[b.art] ? BEFEHL_WARE[b.art](u, b) : { ok: false, text: `Befehl „${b.art}“ kennt das Modul betrieb nicht.` };
  }
  if (erg.ok) z.rev++;
  return erg;
}

// Wer ist wo: alle Personen im Park zur Parkminute (0 bis 1439) des laufenden Tages, für die Ansicht.
export function personal(z, parkminute, ctx) {
  const uhr = Math.max(0, z.uhr), jetzt = parkminute == null ? uhr : uhr - uhr % 1440 + parkminute;
  return personalVon(z.p, jetzt, z.v.gesperrt);
}
// Weg einer Station für die Ansicht: Linienzug unten und oben in Metern, Zugang, Minuten.
export function weg(z, id) {
  const w = wegZur(NR[id], z.v.gesperrt);
  return { unten: w.unten, oben: w.oben, zugang: w.zugang >= 0 ? ZUGAENGE[w.zugang].name : null, minuten: w.ruest, umleitung: !!w.umleitung, aussen: !!w.aussen };
}

export function lage(z, ctx) {
  const uhr = Math.max(0, z.uhr), minute = uhr % 1440, tag = Math.floor(uhr / 1440) + 1, b = besetzung(z.p, uhr, z.v.gesperrt), stationen = {}, bereiche = {};
  let soll = 0, ist = 0, pause = 0, krank = 0, besetztePlaetze = 0;
  const unterbesetzt = [];
  STATIONEN.forEach((s, i) => {
    const fehlt = Math.max(0, b.soll[i] - b.ist[i] - b.pause[i]);
    stationen[s.id] = { name: s.name, bereich: s.bereich, welt: s.welt, soll: b.soll[i], ist: b.ist[i], pause: b.pause[i], krank: b.krank[i], fehlt, sollSchicht: s.soll, plan: z.p.plan.slice(i * 4, i * 4 + 4), ort: ortDer(i), ebene: s.raum ? 'gang' : 'oben' };
    const q = bereiche[s.bereich] || (bereiche[s.bereich] = { soll: 0, ist: 0, pause: 0 });
    q.soll += b.soll[i]; q.ist += b.ist[i]; q.pause += b.pause[i];
    soll += b.soll[i]; ist += b.ist[i]; pause += b.pause[i]; krank += b.krank[i]; besetztePlaetze += Math.min(b.soll[i], b.ist[i] + b.pause[i]);
    if (fehlt && !s.springer) unterbesetzt.push(s.id);
  });
  return {
    tag, minute, uhrzeit: uhrzeit(minute), offen: minute >= TOR_AUF && minute < TOR_ZU, laternen: minute >= 1080 || minute < 360, abendshow: minute >= 1170 && minute < 1185,
    staende: { offen: minute >= 720 && minute < 840, zahl: STATIONEN.filter(s => s.stand).length, besetzt: STATIONEN.filter((s, i) => s.stand && b.ist[i] > 0).length },
    personal: { soll, ist, pause, krank, besetztePlaetze, unterbesetzt, koepfe: z.p.plan.reduce((a, n) => a + n, 0), sollKoepfe: KOEPFE, mittagsspitze: H['Zusammen'].zahl, nachts: Object.values(NACHT).reduce((a, n) => a + n, 0), leihen: z.p.leihen.filter(l => l.bis > uhr).map(l => ({ von: STATIONEN[l.von].id, nach: STATIONEN[l.nach].id, zahl: l.zahl, bis: uhrzeit(l.bis) })) },
    bereiche, stationen,
    ...wareLage(z, tag, minute),
    ...reinigungLage(z, uhr),
    abfall: { welt: Object.fromEntries(Object.entries(z.a.welt).map(([w, t]) => [w, { rest: Math.round(t.rest), wertstoffe: Math.round(t.wert), speisereste: Math.round(t.speise), voll: !!z.a.voll[w] }])), presse: Math.round(z.a.hof.presse), wertstoffe: Math.round(z.a.hof.wert), speisereste: Math.round(z.a.hof.speise), abgeholt: Math.round(z.a.abgeholt) },
    waesche: { regal: runden(z.k.regal), schmutz: runden(z.k.schmutz), ohneKostuem: z.k.ohne, hotel: z.k.hotel.map(h => ({ name: h.name, vorrat: Math.round(h.vorrat), schmutz: Math.round(h.schmutz) })), inDerWaesche: Math.round(z.k.wasch), fertig: Math.round(z.k.fertig), zimmerOhneWaesche: z.k.ohneWaesche },
    kantine: { offen: minute >= 420 && minute < 1380, essen: z.kantine.essen, ohneEssen: z.kantine.ohne },
    verkehr: verkehrLage(z, uhr),
    bahnen: bahnLage(z, minute), rundgang: z.rundgang, nacht: z.nacht,
    programm: PROGRAMM.map(q => { const um = q.art === 'anlieferung' ? z.w.fenster[0] : q.um; return { um: uhrzeit(um), art: q.art, text: q.text, erledigt: minute >= um }; }),
  };
}
const runden = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v)]));

// Selbsttest: Verstöße als Texte, leer = in Ordnung. Geprüft wird, ob das Modell stimmt, nicht, ob der Parkleiter gut wirtschaftet.
export function pruefe(z, ctx) {
  const f = tabellenFehler(), uhr = Math.max(0, z.uhr), b = besetzung(z.p, uhr, z.v.gesperrt), w = z.w, endlich = v => typeof v === 'number' && Number.isFinite(v);
  // Personal arbeitet nach Schichtplan: Die Zählung je Station stimmt mit den einzelnen Personen überein, niemand steht doppelt, niemand außerhalb seiner Schicht.
  const leute = personalVon(z.p, uhr, z.v.gesperrt), gezaehlt = new Array(STATIONEN.length).fill(0), ids = new Set(), minute = uhr % 1440;
  for (const q of leute) {
    if (ids.has(q.id)) f.push(`Person doppelt im Park: ${q.id}`);
    ids.add(q.id);
    if (!(endlich(q.ort[0]) && endlich(q.ort[1])) || (q.ebene !== 'oben' && q.ebene !== 'gang')) f.push(`Person ohne Ort: ${q.id}`);
    if (q.status === 'dienst' || q.status === 'pause' || q.status === 'rundgang') gezaehlt[NR[q.station]]++;
    const s = SCHICHTEN[SCHICHT_NR[q.schicht]], t = q.schicht === 'nacht' && minute < 720 ? minute + 1440 : minute;
    if (t < s.von || t >= s.bis + 60) f.push(`Person außerhalb ihrer Schicht im Park: ${q.id} um ${uhrzeit(minute)}`);
  }
  STATIONEN.forEach((s, i) => {
    if (gezaehlt[i] !== b.ist[i] + b.pause[i]) f.push(`${s.name}: ${gezaehlt[i]} Personen am Platz, gezählt sind ${b.ist[i] + b.pause[i]}`);
    if (b.ist[i] < 0 || b.pause[i] < 0) f.push(`${s.name}: Besetzung unter null`);
    if (s.soll[3] > 0 && z.p.plan[i * 4 + 3] > 0 && z.p.plan[i * 4] > 0 && z.p.plan[i * 4 + 2] > 0 && b.ist[i] + b.pause[i] < 1 && b.krank[i] < 1) f.push(`${s.name} ist rund um die Uhr zu besetzen und steht um ${uhrzeit(minute)} leer`);
  });
  for (const l of z.p.leihen) if (!(l.zahl > 0) || l.von === l.nach || l.bis <= l.ab) f.push('Leihe ohne Sinn: ' + JSON.stringify(l));
  // Ware: kein Bestand unter null, Bestellungen und offene Mengen passen, nichts verschwindet.
  let bestand = 0;
  ARTIKEL.forEach((a, i) => {
    for (const feld of ['zl', 'tl', 'ku']) { if (!endlich(w[feld][i]) || w[feld][i] < -1e-6) f.push(`${a.name}: Bestand ${feld} = ${w[feld][i]}`); bestand += w[feld][i]; }
    const offen = w.bestellungen.reduce((n, q) => n + (q.a === i && (q.status === 'angemeldet' || q.status === 'rampe') ? q.menge : 0), 0);
    if (Math.abs(offen - w.offen[i]) > 1e-6) f.push(`${a.name}: offene Bestellungen ${offen}, geführt ${w.offen[i]}`);
  });
  const sollBestand = w.bilanz.anfang + w.bilanz.geliefert - w.bilanz.verkauft - w.bilanz.verworfen - w.bilanz.verbraucht;
  if (Math.abs(bestand - sollBestand) > 1e-4 * Math.max(1, w.bilanz.anfang)) f.push(`Warenbilanz: Bestand ${bestand.toFixed(2)}, erwartet ${sollBestand.toFixed(2)}`);
  // Kostüme: Regal, Wäsche und getragene Garnituren ergeben den Fundus.
  for (const k in z.k.fundus) { const n = z.k.regal[k] + z.k.schmutz[k] + z.k.getragen.reduce((a, g) => a + (g[k] || 0), 0); if (Math.abs(n - z.k.fundus[k]) > 1e-6) f.push(`Kostüme „${k}“: ${n} statt ${z.k.fundus[k]} im Umlauf`); }
  for (const q of z.v.fahrten) if (!(q.an >= q.ab)) f.push('Fahrt kommt vor der Abfahrt an: ' + q.text);
  for (const k in z.r.schmutz) if (!endlich(z.r.schmutz[k]) || z.r.schmutz[k] < 0 || z.r.schmutz[k] > 100) f.push(`Sauberkeit ${k} außerhalb 0 bis 100`);
  for (const t of Object.values(z.a.welt)) if (t.rest < 0 || t.wert < 0 || t.speise < 0) f.push('Abfall unter null');
  if (!Number.isInteger(z.uhr)) f.push('Uhr steht nicht auf einer ganzen Minute');
  return f;
}

export { STATIONEN, SCHICHTEN, PROGRAMM };
