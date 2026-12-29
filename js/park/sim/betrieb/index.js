// Park-Simulation, Modul betrieb: Personal nach Schichtplan, Tagesablauf, Warenweg, Wäsche, Reinigung, Abfall, Verkehr unten, Kantine.
// Vertrag: docs/park/sim.md. Übergabe mit Befehlen, Kennzahlen, Annahmen und Messwerten: docs/park/sim-betrieb.md.
// Die Zeit läuft innen in ganzen Parkminuten: tick rechnet jede Minute von t.minute bis t.minute + dt einzeln, dt = 1 und dt = 30 ergeben denselben Tag.
import { PARK } from '../../daten.gen.js';
import { STATIONEN, SCHICHTEN, SCHICHT_NR, NR, H, NACHT, KOEPFE, ARTIKEL, BETRIEBE, tabellenFehler, hole, mz, TOR_AUF, TOR_ZU } from './stationen.js';
import { KANTEN, KNOTEN, ZUGAENGE, knotenBei } from './gaenge.js';
import { RAEUME } from './wege.gen.js';
import { neuPersonal, tagesbeginn as tagesbeginnPersonal, besetzung, luecke, leihe, kuerzeLeihen, unterwegsNach, hilftAmTor, LEIH_WEG, wegZur, ortDer, personal as personalVon, SPAET_BIS, RUNDGANG_MIN } from './personal.js';
import { neuDienste, tagesbeginnDienste, minuteDienste, TOUR, fahre, angekommen, verkehrLage, reinigungLage, bahnLage, uhrzeit, umVon, PROGRAMM, VORRANG } from './dienste.js';
import { neuWare, tagesbeginnWare, minuteWare, TOUR_WARE, BEFEHL_WARE, ANSCHLUSS, betriebOffen, zahlVon, wareLage } from './ware.js';

export const MODUL = 'betrieb';
export const BEFEHLE = {
  schicht: 'Schichtplan ändern: { station, schicht: frueh | haupt | spaet | nacht, zahl }',
  versetzen: 'Person versetzen, dauerhaft: { von, nach, schicht, zahl? }',
  springer: 'Springer schicken, bis zum Ende seiner Schicht: { nach, zahl? }',
  reinigung: 'Reinigung umlenken, bis zum Ende der Schicht: { von, nach, zahl? } mit maschinen | hafen | dschungel | polar | plaetze',
  bestellen: 'Bestellen: { artikel, menge? }; artikel ist ein Artikel, ein Betrieb, ein Lager (kuehl, tk, trocken, getraenke, reinigung) oder "alle" (dann alles unter Meldebestand)',
  dauerbestellung: 'Dauerbestellung einrichten oder beenden: { artikel, an? }; artikel wie bei bestellen',
  lieferfenster: 'Lieferfenster setzen: { von, bis } in ganzen Minuten oder "HH:MM", frühmorgens vor der Öffnung, mindestens 28 Minuten',
  oeffnen: 'Betrieb öffnen: { betrieb, nachPlan? }; nachPlan gibt ihn an die Öffnungszeiten zurück',
  schliessen: 'Betrieb schließen: { betrieb }',
  verderb: 'Kühlkette gerissen: {} wirft die Frischware eines Tages aus dem Zentrallager weg (Folge eines verschleppten Stromausfalls)',
  aktion: 'Aktion für Wartende: { portionen? } kostenlos aus dem Zusatzbestand des Dampfkessels, höchstens der Zusatz eines Tages',
  gang: 'Servicegang sperren oder freigeben: { stueck: Nummer des Teilstücks in PARK.gaenge.stuecke, offen }',
  fahrt: 'Fahrt unten anmelden: { klasse: rettung | sicherheit | technik | ware | reinigung, von, nach } mit Zugang, Raum oder [x, y] in Metern',
};
const TOUREN = { ...TOUR, ...TOUR_WARE };

export function neu(park = PARK, seed = 1) {
  return { modul: MODUL, fassung: 1, seed, uhr: -1, tag: 0, rev: 0, oeffnung: { auf: TOR_AUF, zu: TOR_ZU }, p: neuPersonal(), w: neuWare(), ...neuDienste() };
}

// Besetzung zur letzten vollen Fünf-Minuten-Marke; abgeleitet aus dem Zustand, nicht Teil davon.
const stand = new WeakMap();
function besetzt(z, uhr) {
  const marke = uhr - uhr % 5;
  let s = stand.get(z);
  if (!s || s.marke !== marke || s.rev !== z.rev) { s = { marke, rev: z.rev, b: besetzung(z.p, marke, z.v.gesperrt) }; stand.set(z, s); }
  return s.b;
}
function rechenstand(z, uhr, ctx, gaeste, hotels) {
  const tag = Math.floor(uhr / 1440) + 1, minute = uhr % 1440, b = besetzt(z, uhr);
  return { z, ctx, uhr, tag, minute, gaeste, belegt: h => Math.min(h.zimmer, hotels?.[h.id]?.belegt ?? h.zimmer), b, casual: ctx.modus === 'casual', ist: id => b.ist[NR[id]], da: id => b.ist[NR[id]] + b.pause[NR[id]],
    melde: (art, schwere, text, mehr) => ctx.melde && ctx.melde({ art: 'betrieb-' + art, schwere, text, tag, minute, ...mehr }) };
}

// Am Morgen hat jede der drei Einlassachsen doppelt so viele Spuren (../einlass.js). Zu den 12 eigenen Leuten kommen ab 8:45 Uhr 12 Helfer, deren Station noch zu ist:
// Küchen, die erst ab 11 Uhr öffnen, dann die mobilen Stände (Haupt). Jeder geht 10 Minuten vor der eigenen Öffnung zurück und ist 5 Minuten später dort, um 12 Uhr stehen alle 395 an ihrem Platz (eigene Annahme).
const TORHILFE = { zahl: 12, ab: 525, zurueck: 10 };
const TORHELFER = STATIONEN.map((s, i) => { const b = BETRIEBE.find(x => x.id === s.betrieb); return { i, b, auf: s.stand ? 720 : b ? b.zeiten[0][0] : 0 }; }).filter(h => h.auf >= 660 && h.auf <= 720).sort((a, b) => b.auf - a.auf);
function torhilfe(z, uhr) {
  const p = z.p, minute = uhr % 1440, offen = h => h.b && betriebOffen(z.w, h.b, minute);
  if (minute < TORHILFE.ab || minute >= 720 || minute % 5) return;
  for (const l of p.leihen) if (hilftAmTor(l) && l.bis > uhr && TORHELFER.some(h => h.i === l.von && offen(h))) { l.bis = Math.max(uhr, l.ab + 1); l.heim = l.bis + LEIH_WEG; z.rev++; }      // früher von Hand geöffnet: Die Küche braucht ihre Leute, sie gehen gleich los
  const fehlt = TORHILFE.zahl - p.leihen.reduce((a, l) => a + (hilftAmTor(l) && l.bis > uhr + LEIH_WEG ? l.zahl : 0), 0); let geschickt = 0;      // gezählt wird, wer in fünf Minuten dort steht: So löst einer den anderen ohne Lücke ab
  for (const h of TORHELFER) if (fehlt > geschickt && h.auf - minute >= 30 && !offen(h)) geschickt += leihe(p, uhr, h.i, NR.einlass, fehlt - geschickt, z.v.gesperrt, LEIH_WEG, uhr - minute + h.auf - TORHILFE.zurueck);
  if (geschickt) z.rev++;
}

// Unterbesetzte Stationen melden; im Modus Casual schickt der Betriebsleiter vorher Springer: für jede Lücke an Fahrgeschäften und in Shops, sonst dorthin,
// wo gar niemand steht (etwa im Zentrallager vor dem Nachschub). Ein geschlossener Betrieb braucht niemanden.
function besetzungMelden(u) {
  const { z, uhr } = u, p = z.p;
  const fehlt = i => luecke(u.b, i) - unterwegsNach(p, i, uhr), eigene = s => s.bereich === 'Fahrgeschäfte' || s.bereich === 'Shops';
  if (u.casual) STATIONEN.forEach((s, i) => {
    if (s.springer || fehlt(i) <= 0 || (!eigene(s) && fehlt(i) < u.b.soll[i]) || (s.betrieb && !betriebOffen(z.w, BETRIEBE.find(b => b.id === s.betrieb), u.minute))) return;
    const n = leihe(p, uhr, NR[s.bereich === 'Shops' ? 'springer-shop' : 'springer-fahrt'], i, fehlt(i), z.v.gesperrt);
    if (n) { z.rev++; u.melde('springer', 1, `${n} Springer unterwegs: ${s.name}.`, { ort: s.id }); }
  });
  STATIONEN.forEach((s, i) => {
    if (s.springer) return;
    const f = fehlt(i), da = u.b.ist[i] + u.b.pause[i], voll = u.b.soll[i] > 0 && !luecke(u.b, i);
    if (f > 0 && !(p.gemeldet[i] >= f)) { p.gemeldet[i] = f; u.melde('unterbesetzt', f * 2 >= u.b.soll[i] ? 3 : 2, `Zu wenig Personal: ${s.name}, ${da} von ${u.b.soll[i]} im Dienst.`, { ort: s.id, soll: u.b.soll[i], ist: da }); }
    else if (p.gemeldet[i] && !u.b.soll[i]) delete p.gemeldet[i];             // Schichtende: Die Lücke hat sich erledigt, ohne dass jemand kam
    else if (p.gemeldet[i] && voll) { delete p.gemeldet[i]; u.melde('besetzt', 1, `${s.name} ist wieder voll besetzt.`, { ort: s.id }); }
  });
}

function minuteSchritt(z, uhr, ctx, gaeste, hotels) {
  const tag = Math.floor(uhr / 1440) + 1;
  torhilfe(z, uhr);
  if (z.tag !== tag) {                                             // Tagesbeginn: Abschluss von gestern, Krankmeldungen von heute
    const erster = z.tag === 0;
    z.tag = tag; z.rev++;
    if (!erster) tagesbeginnWare(z);
    tagesbeginnDienste(z);
    const k = tagesbeginnPersonal(z.p, uhr, ctx.rng);
    ctx.melde && ctx.melde({ art: 'betrieb-krank', schwere: 1, tag, minute: uhr % 1440, krank: k, text: `Krankmeldungen heute: Früh ${k[0]}, Haupt ${k[1]}, Spät ${k[2]}, Nacht ${k[3]}.` });
  }
  let u = rechenstand(z, uhr, ctx, gaeste, hotels);
  if (u.minute % 5 === 0) { const rev = z.rev; besetzungMelden(u); if (rev !== z.rev) u = rechenstand(z, uhr, ctx, gaeste, hotels); }
  minuteWare(u);
  minuteDienste(u);
  const touren = z.v.touren;
  for (let i = 0; i < touren.length; i++) { const t = touren[i]; if ((t.f != null ? angekommen(z, t.f, uhr) : uhr >= t.bis) && !TOUREN[t.art](u, t)) touren.splice(i--, 1); }
  if (z.v.fahrten.length && u.minute % 5 === 0) z.v.fahrten = z.v.fahrten.filter(f => f.an > uhr - 5);
}

// Sperren aus anderen Modulen: gelesen werden die Nummern der Teilstücke aus netze (gaengeGesperrt) und sicherheit (gangSperren).
function sperren(z, ctx, uhr, eigen = z.v.eigen || []) {
  const fremd = [];
  for (const m of ['netze', 'sicherheit']) { const l = ctx.lies ? ctx.lies(m) : null, zu = l?.gaengeGesperrt ?? l?.gangSperren; if (Array.isArray(zu)) fremd.push(...zu); }
  const alle = [...new Set([...eigen, ...fremd])].filter(k => KANTEN[k]).sort((a, b) => a - b);
  z.v.eigen = eigen;
  if (alle.join() === z.v.gesperrt.join()) return null;
  z.v.gesperrt = alle; z.rev++;
  const wege = STATIONEN.map((s, i) => wegZur(i, alle)), um = wege.filter(w => w.umleitung && !w.aussen).length, aussen = wege.filter(w => w.aussen).length;
  const text = alle.length ? `Servicegang gesperrt (${mz(alle.length, 'Teilstück', 'Teilstücke')}). Umleitung für ${mz(um, 'Station', 'Stationen')}${aussen ? `, ${aussen} nur über die Außenroute` : ''}.` : 'Alle Servicegänge sind wieder frei.';
  ctx.melde && ctx.melde({ art: 'betrieb-umleitung', schwere: alle.length ? 2 : 1, text, tag: Math.floor(uhr / 1440) + 1, minute: uhr % 1440, gesperrt: alle.slice(), umleitung: um, aussen });
  return text;
}

// Küchen ohne Strom verkaufen nichts, bis er wieder da ist: aus netze (ortOhneStrom, Kennungen der Verbraucher).
function kuechenStrom(z, ctx, uhr) {
  const aus = ctx.lies?.('netze')?.ortOhneStrom ?? [], kalt = BETRIEBE.filter(b => aus.includes(ANSCHLUSS[b.id])).map(b => b.id);
  if (kalt.join() === z.w.kalt.join()) return;
  const weg = kalt.filter(k => !z.w.kalt.includes(k)), da = z.w.kalt.filter(k => !kalt.includes(k)), namen = l => l.length > 4 ? `${l.length} Küchen` : l.map(k => BETRIEBE.find(b => b.id === k).name).join(', ');
  z.w.kalt = kalt; z.rev++;
  const melde = (art, schwere, l, text) => l.length && ctx.melde?.({ art: 'betrieb-' + art, schwere, text, tag: Math.floor(uhr / 1440) + 1, minute: uhr % 1440, kuechen: l });
  melde('kueche-ohne-strom', 3, weg, `Ohne Strom: ${namen(weg)}. Die Küche bleibt kalt.`);
  melde('kueche-wieder-da', 1, da, `Wieder am Strom: ${namen(da)}.`);
}

// Öffnungszeiten des Parks und der Betriebe aus leitung; ohne leitung gelten die Vorgaben. Die Mittagspause eines Betriebs (Dschungelcamp) bleibt.
// Wo nach 22 Uhr noch offen ist, bleibt die Spätschicht: im Betrieb bis zu seinem Schluss, an allen anderen Stationen bis zum Schluss des Parks.
function oeffnungszeiten(z, L) {
  const gilt = q => q?.von >= 0 && q.bis > q.von, o = L?.oeffnung;
  if (gilt(o)) z.oeffnung = { auf: o.von, zu: o.bis };
  for (const q of Object.values(L?.betriebe ?? {})) {
    const b = BETRIEBE.find(x => x.name === q.name);
    if (b && gilt(q)) z.w.zeiten[b.id] = b.zeiten.length < 2 ? [[q.von, q.bis]] : [[q.von, Math.min(q.bis, b.zeiten[0][1])], [Math.max(q.von, b.zeiten[1][0]), q.bis]].filter(([von, bis]) => bis > von);
  }
  z.p.rundgang = z.oeffnung.auf - RUNDGANG_MIN;
  const laenger = STATIONEN.map(s => Math.max(0, Math.min(60, (s.betrieb ? (z.w.zeiten[s.betrieb]?.at(-1)[1] ?? 0) + 15 : z.oeffnung.zu) - SPAET_BIS)));   // 15: Die letzten Bestellungen nennt gaeste erst eine Viertelstunde später
  if (laenger.join() !== z.p.laenger.join()) { z.p.laenger = laenger; z.rev++; }
}

// Springt die Uhr weit, wandert der Stand um ganze Tage mit: Die übersprungenen Tage hat es nicht gegeben, alles Laufende (Bestellungen, Fahrten, Leihen) bleibt gleich fern.
function verschiebe(z, tage) {
  const m = tage * 1440, w = z.w, rueck = (o, ...felder) => { if (o) for (const k of felder) if (o[k] >= 0) o[k] += m; };
  z.uhr += m; z.tag += tage; z.p.tag += tage; z.rev++;
  for (const b of w.bestellungen) b.tag += tage;
  if (w.nachschub) w.nachschub.tag += tage;
  if (z.rundgang) z.rundgang.tag += tage;
  rueck(w.lieferung, 'ab', 'bis', 'seit');
  for (const l of z.p.leihen) rueck(l, 'los', 'ab', 'bis', 'heim');
  for (const f of z.v.fahrten) rueck(f, 'ab', 'an');
  for (const t of z.v.touren) rueck(t, 'bis');
  z.r.wc = z.r.wc.map(v => v < 0 ? v : v + m);
}

export function tick(z, t, ctx) {
  const start = (t.tag - 1) * 1440 + t.minute, ende = start + (t.dt || 1);
  // Jeder Tag läuft ab 0:00 Uhr ganz durch: Ein neuer Stand holt den Morgen nach, eine Lücke bis zu zwei Tagen rechnet tick voll nach. Springt die Uhr weiter,
  // verschiebt sich der Stand um ganze Tage und tick rechnet den Rest. Schon gerechnete Minuten (bis zu einem Tag zurück) rechnet es nicht noch einmal.
  if (z.uhr >= 0 && (z.uhr - start > 1440 || start - z.uhr > 2880)) verschiebe(z, Math.max(-Math.floor(z.uhr / 1440), Math.floor((start - z.uhr) / 1440)));
  let uhr = z.uhr < 0 ? start - start % 1440 : z.uhr;
  if (uhr >= ende) return;
  const gaeste = ctx.lies ? ctx.lies('gaeste') : null, leitung = ctx.lies?.('leitung'), hotels = leitung?.hotels;
  z.w.spitze = leitung?.tagart === 'spitze';
  oeffnungszeiten(z, leitung); sperren(z, ctx, uhr); kuechenStrom(z, ctx, uhr);
  for (; uhr < ende; uhr++) minuteSchritt(z, uhr, ctx, gaeste, hotels);
  z.uhr = ende;
}

const knotenVon = v => Array.isArray(v) ? (v.length === 2 && v.every(Number.isFinite) ? knotenBei(v) : null) : typeof v !== 'string' || !v ? null : ZUGAENGE.find(q => q.name === v)?.knoten ?? Object.entries(RAEUME).find(([n]) => n.startsWith(v))?.[1].knoten;
const REIN_ID = w => typeof w === 'string' ? hole(NR, 'rein-' + w) : null;
export function befehl(z, b, ctx) {
  if (!b || typeof b !== 'object' || !hole(BEFEHLE, b.art)) return { ok: false, text: `Befehl „${b && typeof b === 'object' ? b.art : b}“ kennt das Modul betrieb nicht.` };
  const uhr = Math.max(0, z.uhr), u = rechenstand(z, uhr, ctx, null), p = z.p;
  const station = id => hole(NR, id), x = hole(SCHICHT_NR, b.schicht), zahl = zahlVon(b.zahl, 1);
  let erg;
  switch (b.art) {
    case 'schicht': {
      const si = station(b.station), zahl = zahlVon(b.zahl, NaN, 0);
      if (si == null || x == null || !(zahl <= 40)) erg = { ok: false, text: 'Schichtplan: Station, Schicht (frueh, haupt, spaet, nacht) und eine Zahl von 0 bis 40 angeben.' };
      else { p.plan[si * 4 + x] = zahl; kuerzeLeihen(p, si, x, uhr); erg = { ok: true, text: `${STATIONEN[si].name}, ${SCHICHTEN[x].name}schicht: ${mz(zahl, 'Kopf', 'Köpfe')} im Plan (Soll ${STATIONEN[si].soll[x]}).` }; }
      break;
    }
    case 'versetzen': {
      const von = station(b.von), nach = station(b.nach);
      if (von == null || nach == null || von === nach || x == null || !(zahl > 0)) erg = { ok: false, text: 'Versetzen: von, nach (zwei Stationen) und Schicht angeben, zahl ab 1.' };
      else if (p.plan[von * 4 + x] < zahl) erg = { ok: false, text: `${STATIONEN[von].name} hat in der ${SCHICHTEN[x].name}schicht nur ${mz(p.plan[von * 4 + x], 'Kopf', 'Köpfe')}.` };
      else { p.plan[von * 4 + x] -= zahl; p.plan[nach * 4 + x] += zahl; kuerzeLeihen(p, von, x, uhr); erg = { ok: true, text: `${zahl} versetzt: ${STATIONEN[von].name} → ${STATIONEN[nach].name}, ${SCHICHTEN[x].name}schicht.` }; }
      break;
    }
    case 'springer': case 'reinigung': {
      const rein = b.art === 'reinigung', nach = rein ? REIN_ID(b.nach) : station(b.nach);
      const von = rein ? REIN_ID(b.von) : b.von != null ? station(b.von) : nach != null ? NR[STATIONEN[nach].bereich === 'Shops' ? 'springer-shop' : 'springer-fahrt'] : null;
      if (von == null || nach == null || von === nach || !(zahl > 0)) { erg = { ok: false, text: rein ? 'Reinigung umlenken: von und nach mit maschinen, hafen, dschungel, polar oder plaetze angeben.' : 'Springer schicken: nach (eine Station) angeben.' }; break; }
      if (!rein && !STATIONEN[von].springer) { erg = { ok: false, text: `${STATIONEN[von].name} hat keine Springer.` }; break; }
      const n = leihe(p, uhr, von, nach, zahl, z.v.gesperrt);
      erg = n ? { ok: true, text: `${rein ? mz(n, 'Reinigungskraft', 'Reinigungskräfte') : `${n} Springer`} unterwegs: ${STATIONEN[von].name} → ${STATIONEN[nach].name}, bis Schichtende.` } : { ok: false, text: `${STATIONEN[von].name}: Niemand ist frei.` };
      break;
    }
    case 'gang': {
      const k = Number.isInteger(b.stueck) ? b.stueck : -1, eigen = (z.v.eigen || []).filter(q => q !== k);
      if (!KANTEN[k]) { erg = { ok: false, text: `Teilstück ${b.stueck} gibt es nicht (0 bis ${KANTEN.length - 1}).` }; break; }
      if (b.offen === false) eigen.push(k);
      erg = { ok: true, text: sperren(z, ctx, uhr, eigen) || 'Keine Änderung.' };
      break;
    }
    case 'fahrt': {
      const von = knotenVon(b.von), nach = knotenVon(b.nach);
      if (!VORRANG.includes(b.klasse) || von == null || nach == null) { erg = { ok: false, text: `Fahrt: klasse (${VORRANG.join(', ')}), von und nach angeben.` }; break; }
      const f = fahre(z, b.klasse, von, nach, uhr, b.text || `${b.klasse}: ${b.von} → ${b.nach}`);
      erg = { ok: true, text: `Fahrt angemeldet, Ankunft nach ${mz(Math.round((f.an - uhr) * 60), 'Sekunde', 'Sekunden')}${f.aussen ? ' über die Außenroute' : f.umleitung ? ' mit Umleitung' : ''}.`, sekunden: Math.round((f.an - uhr) * 60), knoten: f.kn.map(k => KNOTEN[k].slice()) };
      break;
    }
    default: erg = BEFEHL_WARE[b.art](u, b);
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
  const w = wegZur(NR[id], z.v.gesperrt), kopie = l => l.map(p => p.slice());
  return { unten: kopie(w.unten), oben: kopie(w.oben), zugang: w.zugang >= 0 ? ZUGAENGE[w.zugang].name : null, minuten: w.ruest, umleitung: !!w.umleitung, aussen: !!w.aussen };
}

export function lage(z, ctx) {
  const uhr = Math.max(0, z.uhr), minute = uhr % 1440, tag = Math.floor(uhr / 1440) + 1, b = besetzung(z.p, uhr, z.v.gesperrt), stationen = {}, bereiche = {};
  let soll = 0, ist = 0, pause = 0, krank = 0, besetztePlaetze = 0, amPlatz = 0;
  const unterbesetzt = [];
  STATIONEN.forEach((s, i) => {
    const fehlt = luecke(b, i);
    stationen[s.id] = { name: s.name, bereich: s.bereich, welt: s.welt, soll: b.soll[i], ist: b.ist[i], pause: b.pause[i], krank: b.krank[i], fehlt, sollSchicht: s.soll.slice(), plan: z.p.plan.slice(i * 4, i * 4 + 4), ort: ortDer(i).slice(), ebene: s.raum ? 'gang' : 'oben' };
    const q = bereiche[s.bereich] || (bereiche[s.bereich] = { soll: 0, ist: 0, pause: 0 });
    q.soll += b.soll[i]; q.ist += b.ist[i]; q.pause += b.pause[i];
    soll += b.soll[i]; ist += b.ist[i]; pause += b.pause[i]; krank += b.krank[i]; besetztePlaetze += b.soll[i] - fehlt; amPlatz += Math.min(b.soll[i], b.ist[i]);
    if (fehlt && !s.springer) unterbesetzt.push(s.id);
  });
  return {
    tag, minute, uhrzeit: uhrzeit(minute), offen: minute >= z.oeffnung.auf && minute < z.oeffnung.zu, laternen: minute >= 1080 || minute < 360, abendshow: minute >= 1170 && minute < 1185 && z.tat.abendshow !== 'ausgefallen',
    staende: { offen: minute >= 720 && minute < 840, zahl: STATIONEN.filter(s => s.stand).length, besetzt: STATIONEN.filter((s, i) => s.stand && b.ist[i] > 0).length },
    personal: { soll, ist, pause, krank, besetztePlaetze, amPlatz, unterbesetzt, koepfe: z.p.plan.reduce((a, n) => a + n, 0), sollKoepfe: KOEPFE, mittagsspitze: H['Zusammen'].zahl, nachts: Object.values(NACHT).reduce((a, n) => a + n, 0), leihen: z.p.leihen.filter(l => l.bis > uhr).map(l => ({ von: STATIONEN[l.von].id, nach: STATIONEN[l.nach].id, zahl: l.zahl, bis: uhrzeit(l.bis) })) },
    bereiche, stationen,
    ...wareLage(z, tag, minute),
    ...reinigungLage(z, uhr),
    abfall: { welt: Object.fromEntries(Object.entries(z.a.welt).map(([w, t]) => [w, { rest: Math.round(t.rest), wertstoffe: Math.round(t.wert), speisereste: Math.round(t.speise), voll: !!z.a.voll[w] }])), presse: Math.round(z.a.hof.presse), wertstoffe: Math.round(z.a.hof.wert), speisereste: Math.round(z.a.hof.speise), abgeholt: Math.round(z.a.abgeholt) },
    waesche: { regal: runden(z.k.regal), schmutz: runden(z.k.schmutz), ohneKostuem: z.k.ohne, hotel: z.k.hotel.map(h => ({ name: h.name, vorrat: Math.round(h.vorrat), schmutz: Math.round(h.schmutz) })), inDerWaesche: Math.round(z.k.wasch), fertig: Math.round(z.k.fertig), zimmerOhneWaesche: z.k.ohneWaesche },
    kantine: { offen: minute >= 420 && minute < 1380, essen: z.kantine.essen, ohneEssen: z.kantine.ohne },
    verkehr: verkehrLage(z, uhr),
    bahnen: bahnLage(z, minute), rundgang: z.rundgang && { ...z.rundgang, maengel: z.rundgang.maengel.slice() }, nacht: { ...z.nacht },
    programm: PROGRAMM.map(q => ({ um: uhrzeit(umVon(z, q)), art: q.art, text: q.text, stand: z.tat[q.art] || 'offen', erledigt: z.tat[q.art] === 'erledigt' })),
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
    if (t < s.von || t >= s.bis + 60 + (q.schicht === 'spaet' ? Math.max(...z.p.laenger) : 0)) f.push(`Person außerhalb ihrer Schicht im Park: ${q.id} um ${uhrzeit(minute)}`);
  }
  STATIONEN.forEach((s, i) => {
    if (gezaehlt[i] !== b.ist[i] + b.pause[i]) f.push(`${s.name}: ${gezaehlt[i]} Personen am Platz, gezählt sind ${b.ist[i] + b.pause[i]}`);
    if (b.ist[i] < 0 || b.pause[i] < 0) f.push(`${s.name}: Besetzung unter null`);
    if (s.soll[3] > 0 && z.p.plan[i * 4 + 3] > 0 && z.p.plan[i * 4] > 0 && z.p.plan[i * 4 + 2] > 0 && b.ist[i] + b.pause[i] < 1 && b.krank[i] < 1 && !z.p.leihen.some(l => l.von === i && uhr >= l.los && uhr < l.heim))   // verliehen auf Befehl ist kein Fehler des Modells
      f.push(`${s.name} ist rund um die Uhr zu besetzen und steht um ${uhrzeit(minute)} leer`);
  });
  for (const l of z.p.leihen) if (!(l.zahl > 0) || l.von === l.nach || l.bis <= l.ab || !(l.heim >= l.bis)) f.push('Leihe ohne Sinn: ' + JSON.stringify(l));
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
