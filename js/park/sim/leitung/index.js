// Parkleitung: Christian als Parkleiter. Preise, Öffnung, Kontingente und Einlass als Befehle; Nachfrage und Geld; Zufriedenheit;
// die Liste der offenen Entscheidungen aller Module mit Frist, der Stellvertreter (Simulation) und die Automatik (Casual);
// Sprüche der Familie; Tagesbericht und Monatsbilanz. Vertrag: docs/park/sim.md. Formeln, Annahmen, Messwerte: docs/park/sim-leitung.md.
// Gerechnet wird immer in ganzen Parkminuten, gleich welche Schrittweite der Aufrufer wählt: dt = 1 und dt = 30 ergeben denselben Tag.
import {
  LISTE, PREISNAME, KONTINGENT, SAISON, GLEICHZEITIG, EINLASS_JE_MINUTE, AUSGABE, ZIMMERPREIS, OEFFNUNG, BESCHWERDE_FRIST, WARTEN_ZUGESAGT,
  MONAT, KASSENSTURZ, ANREISE, SATS_JE_EURO, PLUS, STUFEN, GRENZE, MIX, ELAST, WETTER, WETTERLOS, BELEGUNG, FRIST, ABZUG, WIEDER, SCHWERE, KUECHEN_OFFEN, BESCHWERDE, UMFRAGE, ZEITEN,
  LETZTER_EINLASS, GEDULD, FREIGABE, MAHL, clamp, cent, kenn, preisindex, andrang, absatz, treue, ankunft, abgang, vorgabe, abzuege, ueberbuchung, umfrage, stufe, betriebsgewicht,
} from './modell.js';
import { fuehle, AN } from './fuehler.js';
import { SPRUECHE, NUMMERN, WER } from './sprueche.js';

export const MODUL = 'leitung';
export const BEFEHLE = {
  preis: 'Preis setzen: { was: erwachsene | kinder | familie | jahreskarte | premium | vip | parken, wert (Euro) oder sats }; begrenzt auf 50 bis 300 Prozent des Listenpreises',
  preisstufe: 'Preisstufe eines Gastronomiebetriebs oder Shops: { betrieb, stufe: 1 bis 5 }; 3 ist der Listenpreis',
  plus70: 'Christians Knopf, plus 70 Prozent: { was } für einen Preis oder Betrieb, ohne was auf alles; höchstens das Dreifache des Listenpreises',
  listenpreis: 'Zurück zum Listenpreis: { was } für einen Preis oder Betrieb, ohne was für alles',
  oeffnung: 'Öffnungszeit des Parks: { von, bis } in Parkminuten; Öffnung 8 bis 11 Uhr, Schluss 17 bis 23 Uhr',
  betriebszeit: 'Öffnungszeit eines Betriebs: { betrieb, von, bis } in Parkminuten; zwischen 6 und 23 Uhr, mindestens zwei Stunden',
  kontingent: 'Plätze am Tag: { was: premium | vip, wert }; höchstens das Doppelte (400 und 10)',
  einlassgrenze: 'Gäste gleichzeitig, ab denen der Einlass stoppt: { wert }; 3.500 bis 10.000',
  entscheide: 'Offene Entscheidung treffen: { id, wahl }; wahl ist Name oder Nummer einer Option, ohne wahl die erste. Der Befehl geht an das Modul',
  vorlage: 'Offene Entscheidung anmelden (für andere Module und den Rahmen): { modul, kennung, sorte: stoerfall | bahn | wartung | besetzung | bestellung, ort, text, befehl oder optionen: [{ name, befehl }] }',
  erledigt: 'Vorlage zurückziehen, der Anlass ist weg: { modul, kennung }',
  anweisung: 'Beliebigen Befehl an ein anderes Modul weiterreichen: { modul, befehl }',
  besetzung: 'Springer an eine Station schicken, geht an betrieb: { station, zahl }',
  bestellung: 'Bestellen, geht an betrieb: { artikel, menge }; ohne artikel alles, was unter Meldebestand liegt',
  wartung: 'Wartung oder Reparatur beauftragen, geht an netze: { anlage } oder { netz, kante }; mit { bahn } an bahnen',
  stoerfall: 'Entscheidung in einem laufenden Ablauf, geht an sicherheit: { ablauf, wahl }',
  saison: 'Vorgabe des Tages: { sorte: hauptsaison | nebensaison | event | spitze, tag }; ohne tag heute',
  wetter: 'Wetter des Tages: { sorte: sonne | regen | schnee | gewitter, tag }; ohne tag heute',
  kurs: 'Umrechnung für alle Sats-Angaben: { satsJeEuro }',
};

const TEILNAME = { warten: 'Wartezeiten', gedraenge: 'Gedränge', kasse: 'Schlange an den Kassen', sauberkeit: 'Sauberkeit', ausfall: 'stehende Bahnen', essen: 'leere Küchen', preis: 'Preise', stoerfall: 'Störfälle', kontingent: 'volle Lounge' };
const TEILE = Object.keys(TEILNAME);
const SPARTEN = ['eintritt', 'parken', 'premium', 'vip', 'gastro', 'shops', 'hotels'];
const VON = { parkleiter: 'Parkleiter', stellvertreter: 'Stellvertreter', automatik: 'Betriebsleiter' };
const WERTUNG = [ // ab dieser mittleren Zufriedenheit; nie ein Scheitern
  [88, 'Parkleiter mit Auszeichnung', 'Die Gäste kommen wieder, die Zahlen stimmen. Der Schlüssel war in guten Händen.'],
  [75, 'Solide geführt', 'Der Park lief rund. Ein paar Dinge hat der Betriebsleiter still erledigt.'],
  [60, 'Der Park lief', 'Christian hatte den Überblick, der Betriebsleiter die Arbeit.'],
  [0, 'Der Februar ist geschafft', 'Der Park stand jeden Tag offen. Der Betriebsleiter bittet um Urlaub, der Schlüssel bleibt in der Familie.'],
];
const SATZ_ZUM_ABZUG = { warten: 'schlange', kasse: 'schlange', gedraenge: 'schlange', kontingent: 'schlange', ausfall: 'bahn-steht', sauberkeit: 'toiletten', essen: 'essen-aus', preis: 'preis-hoch', stoerfall: 'stoerfall-verschleppt' };

const zahl = Number.isFinite, hat = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), null0 = keys => Object.fromEntries(keys.map(k => [k, 0]));
const rund = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n;
const ganz = n => Math.round(n).toLocaleString('de-DE');
const euro = n => `${n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Euro`;
const gross = s => s[0].toUpperCase() + s.slice(1);
const uhr = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const ja = text => ({ ok: true, text }), nein = text => ({ ok: false, text });
const sats = (z, eur) => Math.round(eur * z.kurs);
const jetzt = z => Math.max(1, z.tag) * 1440 + z.naechste; // vor dem ersten Tag: dessen Mitternacht
const summe = u => SPARTEN.reduce((a, k) => a + u[k], 0);
const tageswert = h => clamp((h.zg ? h.zs / h.zg : 100) - h.abzug, 0, 100);
// Würfel des Tages: einmal am Morgen aus ctx.rng gesetzt, danach eigener Stand im Zustand (gleich viele Züge bei jeder Schrittweite)
function wurf(h) { h.w = (h.w + 0x6D2B79F5) >>> 0; let t = Math.imul(h.w ^ (h.w >>> 15), h.w | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

// Eichung: ein Standardtag (Hauptsaison, Sonne, Listenpreise, kein anderes Modul) durch dasselbe Rechenwerk. Daraus der Maßstab, mit dem
// ein Gast an diesem Tag genau 24 Euro in der Gastronomie und 12 Euro in den Shops lässt, und der Andrang eines Spitzentags.
function eich(PARK) {
  const K = kenn(PARK);
  if (K.eich) return K;
  K.eich = { gastro: 1, shops: 1, spitze: SAISON.hauptsaison };
  const z = neu(PARK, 0), ctx = { modus: 'casual', rng: () => 0.5, lies: () => null, melde() {}, PARK };
  z.plan[1] = { saison: 'hauptsaison', wetter: 'sonne' };
  for (let m = 0; m < 1440; m += 60) tick(z, { tag: 1, minute: m, dt: 60 }, ctx);
  const h = z.heute;
  K.eich = { gastro: AUSGABE.gastro * h.gaeste / h.u.gastro, shops: AUSGABE.shops * h.gaeste / h.u.shops, spitze: GLEICHZEITIG * h.gaeste / h.spitze };
  return K;
}

function tagNeu(w) {
  return {
    saison: 'hauptsaison', wetter: 'sonne', basis: SAISON.hauptsaison, fz: 1, w,
    kasse: 0, kasseMax: 0, imPark: 0, spitze: 0, gaeste: 0, abgewiesen: 0, abgaenge: 0, stopp: false, autos: 0,
    u: null0(SPARTEN), verkauft: { premium: 0, vip: 0 }, rest: { premium: 0, vip: 0 },
    hotel: { hafenhotel: 0, polarhotel: 0, unterkuenfte: [], umsatz: 0, gebucht: false },
    zg: 0, zs: 0, jetzt: 100, teile: null0(TEILE), teileJetzt: null0(TEILE),
    beschwerden: 0, puenktlich: 0, stau: 0,
    faelle: [], selbst: 0, automatik: 0, uebernommen: [], abzug: 0,
    gesagt: [], zuletzt: {}, fertig: false,
  };
}

export function neu(PARK, seed = 1) {
  const K = kenn(PARK);
  seed = (Math.floor(seed) || 0) >>> 0;
  return {
    v: 1, seed, tag: 0, naechste: 0, kurs: SATS_JE_EURO,
    preise: { ...LISTE }, kontingent: { ...KONTINGENT }, einlassgrenze: GLEICHZEITIG, oeffnung: { ...OEFFNUNG },
    betriebe: Object.fromEntries(K.betriebe.map(b => [b.id, { f: 1, von: b.von, bis: b.bis }])),
    plan: {},                                  // Vorgaben für einzelne Tage: { [tag]: { saison, wetter } }
    offen: [], ruhe: {}, lfd: 0,               // offene Entscheidungen; entschiedene Anlässe, die noch in der Lage stehen, mit der Zeit, ab der sie wieder vorliegen; laufende Nummer
    f: { fehlt: [] },                          // zuletzt gefühlte Lage der anderen Module
    heute: { ...tagNeu(seed), fertig: true },  // vor dem ersten Tag: leer und abgeschlossen
    nacht: { uebernommen: [], abzug: 0, gesagt: [] }, // was nach dem Tagesbericht geschieht, zählt zum nächsten Tag
    tage: [], rekord: 0, bericht: null, bilanz: null,
    testTag: 6 + (Math.imul(seed + 1, 0x9E3779B1) >>> 0) % 18, test: null, // Testbesucher: einmal im Monat, unangekündigt zwischen Tag 6 und 23
  };
}

// ---------- Sprüche ----------
function spruch(z, ctx, anlaesse) {
  const h = z.heute;
  for (const a of [].concat(anlaesse)) {
    const frei = NUMMERN[a].filter(i => !h.gesagt.includes(i));
    if (!frei.length) continue;
    const i = frei[Math.floor(wurf(h) * frei.length)], s = SPRUECHE[i];
    h.gesagt.push(i); h.zuletzt[a] = z.naechste;
    if (h.fertig) z.nacht.gesagt.push(i); // nach dem Tagesbericht gesagt: gilt auch am nächsten Tag als gesagt
    const e = { art: 'leitung-spruch', wer: s.wer, name: WER[s.wer], text: s.text, anlass: a, schwere: 1 };
    ctx.melde(e);
    return e;
  }
  return null; // heute ist zu diesem Anlass alles gesagt: lieber still als doppelt
}

// ---------- Offene Entscheidungen ----------
// Befehl an ein anderes Modul: js/park/sim/index.js ruft damit dessen befehl(). von: parkleiter | stellvertreter | automatik
const weiter = (ctx, modul, befehl, von, text, mehr) => ctx.melde({ art: 'leitung-befehl', modul, ziel: modul, befehl, von, schwere: 1, text, ...mehr });

function oeffne(z, ctx, v, quelle) {
  if (z.offen.length >= GRENZE.offen) return null;
  const sorte = hat(FRIST, v.sorte) ? v.sorte : 'sonst', modul = v.modul, t = jetzt(z);
  const optionen = Array.isArray(v.optionen) && v.optionen.length ? v.optionen.map(o => ({ name: String(o.name ?? ''), befehl: o.befehl ?? null })) : [{ name: '', befehl: v.befehl ?? { art: sorte, kennung: v.kennung } }];
  const e = { id: ++z.lfd, key: `${modul}:${v.kennung}`, modul, sorte, ort: v.ort ?? null, text: String(v.text ?? v.kennung).slice(0, 200), seit: t, faellig: t + FRIST[sorte], quelle, optionen };
  z.offen.push(e);
  if (ctx.modus === 'casual') erledige(z, ctx, e, 'automatik');
  else ctx.melde({ art: 'leitung-entscheidung', id: e.id, modul, sorte, ort: e.ort, schwere: SCHWERE[sorte], text: e.text, frist: FRIST[sorte] });
  return e;
}

function erledige(z, ctx, e, von, wahl = 0) {
  const h = z.heute, o = e.optionen[wahl];
  z.offen.splice(z.offen.indexOf(e), 1);
  if (e.quelle === 'lage') z.ruhe[e.key] = jetzt(z) + (WIEDER[e.sorte] ?? WIEDER.sonst); // entschieden: Der Anlass steht noch in der Lage, bis das Modul fertig ist. Dauert er länger, liegt er wieder vor
  if (o.befehl) weiter(ctx, e.modul, o.befehl, von, `${VON[von]}: ${e.text}${o.name ? ` (${o.name})` : ''}`, { id: e.id, sorte: e.sorte, ort: e.ort });
  if (von === 'parkleiter') h.selbst++;
  else if (von === 'automatik') h.automatik++;
  else {
    const ziel = h.fertig ? z.nacht : h, abzug = Math.min(ABZUG[e.sorte], ABZUG.deckel - ziel.abzug);
    ziel.abzug += abzug;
    ziel.uebernommen.push({ sorte: e.sorte, modul: e.modul, text: e.text, minute: z.naechste });
    ctx.melde({ art: 'leitung-stellvertreter', id: e.id, modul: e.modul, sorte: e.sorte, ort: e.ort, schwere: 2, abzug, text: `Frist abgelaufen, der Stellvertreter hat entschieden: ${e.text}` });
    const hart = e.sorte === 'stoerfall' || e.sorte === 'bahn';
    spruch(z, ctx, hart ? ['stoerfall-verschleppt', 'stellvertreter'] : ['stellvertreter', 'stoerfall-verschleppt']);
  }
}

const fall = (z, key) => { const h = z.heute; if (!h.faelle.includes(key) && h.faelle.length < 200) h.faelle.push(key); };

// Lage der anderen Module lesen: Kennzahlen merken, Anlässe mit der Liste abgleichen
function fuehlen(z, ctx) {
  const { werte, vorgaenge } = fuehle(ctx), da = new Set();
  z.f = werte;
  if (hat(WETTER, werte.wetter) && !z.heute.fertig) z.heute.wetter = werte.wetter; // gibt jemand das Wetter vor, gilt es
  for (const v of vorgaenge) {
    const key = `${v.modul}:${v.kennung}`;
    if (v.fall) fall(z, `${v.modul}:${v.fall === true ? v.kennung : v.fall}`);
    if (!v.entscheiden) continue;
    da.add(key);
    if (!(z.ruhe[key] > jetzt(z)) && !z.offen.some(e => e.key === key)) oeffne(z, ctx, v, 'lage');
  }
  z.offen = z.offen.filter(e => e.quelle !== 'lage' || da.has(e.key)); // der Anlass ist von selbst verschwunden
  for (const k in z.ruhe) if (!da.has(k)) delete z.ruhe[k];
}

// ---------- Der Tag ----------
const basis = (saison, K) => SAISON[saison] ?? K.eich.spitze;
const faktor = (z, h) => h.fz * WETTER[h.wetter] * andrang(preisindex(z.preise)); // Gäste gegenüber der Vorgabe

function beginne(z, tag, ctx, K) {
  const plan = z.plan[tag] || {};
  const h = (z.heute = tagNeu((Math.floor((ctx.rng ? ctx.rng() : 0.5) * 4294967296) ^ Math.imul(z.seed + tag, 0x9E3779B1)) >>> 0));
  z.tag = tag; z.naechste = 0;
  for (const k in z.plan) if (+k <= tag) delete z.plan[k];
  h.saison = plan.saison || ((tag - 1) % 7 >= 5 ? 'spitze' : 'hauptsaison'); // Tag 1 ist Montag, der 1.2.2027
  const los = wurf(h); let p = 0;
  h.wetter = plan.wetter || (WETTERLOS.find(([, anteil]) => (p += anteil) > los) || WETTERLOS[0])[0];
  h.basis = basis(h.saison, K);
  const vor = z.tage.slice(-3);
  h.fz = vor.length ? treue(vor.reduce((a, t) => a + t.zufriedenheit, 0) / vor.length) : 1;
  const voll = BELEGUNG[h.saison] * h.fz, ho = h.hotel;
  ho.hafenhotel = Math.round(K.zimmer.hafenhotel * voll); ho.polarhotel = Math.round(K.zimmer.polarhotel * voll);
  const belegt = K.unterkuenfte.filter(() => wurf(h) < BELEGUNG.unterkunft * h.fz);
  ho.unterkuenfte = belegt.map(u => u.name);
  ho.umsatz = ho.hafenhotel * ZIMMERPREIS.hafenhotel + ho.polarhotel * ZIMMERPREIS.polarhotel + belegt.reduce((a, u) => a + u.preis, 0);
  h.uebernommen = z.nacht.uebernommen; h.abzug = z.nacht.abzug; h.gesagt = z.nacht.gesagt; z.nacht = { uebernommen: [], abzug: 0, gesagt: [] };
}

function minute(z, m, ctx, K) {
  const h = z.heute, o = z.oeffnung, t = z.tag * 1440 + m;
  if (z.offen.length && ctx.modus !== 'casual') for (const e of z.offen.filter(e => e.faellig <= t)) erledige(z, ctx, e, 'stellvertreter');
  if (h.fertig) return;

  // Ankunft an den Kassen; wer zu lange stünde, kehrt um
  const index = preisindex(z.preise), kasseMin = h.kasse / EINLASS_JE_MINUTE;
  let an = h.basis * faktor(z, h) * ankunft(m, o);
  if (kasseMin > GEDULD) { const weg = an * Math.min(1, (kasseMin - GEDULD) / GEDULD); an -= weg; h.abgewiesen += weg; }
  h.kasse += an;

  // Einlass: höchstens 1.800 je Stunde; Stopp, wenn der Park an der Einlassgrenze ist und noch jemand ansteht, frei ab 200 freien Plätzen
  let ein = 0;
  if (m >= o.von && m < o.bis - LETZTER_EINLASS) {
    const frei = z.einlassgrenze - h.imPark;
    if (h.stopp && frei >= FREIGABE) { h.stopp = false; ctx.melde({ art: 'leitung-einlass-frei', ort: 'tor', schwere: 2, text: 'Der Einlass ist wieder frei.' }); }
    if (!h.stopp) {
      ein = Math.min(h.kasse, EINLASS_JE_MINUTE, Math.max(0, frei));
      if (frei - ein < 1 && h.kasse - ein >= 1) { h.stopp = true; ctx.melde({ art: 'leitung-einlassstopp', ort: 'tor', schwere: 2, text: `Einlassstopp: ${ganz(h.imPark + ein)} Gäste im Park, ${ganz(h.kasse - ein)} stehen an` }); }
    }
    if (kasseMin > h.kasseMax) h.kasseMax = kasseMin;
  } else if (m >= o.von) { h.abgewiesen += h.kasse; h.kasse = 0; h.stopp = false; }
  if (ein > 0) {
    const p = z.preise, u = h.u;
    h.kasse -= ein; h.imPark += ein; h.gaeste += ein;
    u.eintritt += ein * (MIX.erwachsene * p.erwachsene + MIX.kinder * p.kinder + MIX.familie * p.familie + MIX.jahreskarte * absatz(p.jahreskarte / LISTE.jahreskarte, ELAST.jahreskarte) * p.jahreskarte);
    const autos = Math.min(ein * MIX.parken, K.stellplaetze - h.autos);
    h.autos += autos; u.parken += autos * p.parken;
    for (const k of ['premium', 'vip']) { // ganze Plätze, bis das Kontingent weg ist
      h.rest[k] += ein * MIX[k] * absatz(p[k] / LISTE[k], ELAST[k]);
      while (h.rest[k] >= 1) { h.rest[k] -= 1; if (h.verkauft[k] < z.kontingent[k]) { h.verkauft[k]++; u[k] += p[k]; } }
    }
  }
  if (h.imPark > h.spitze) h.spitze = h.imPark;
  const ab = h.imPark * abgang(m, o);
  h.imPark -= ab; h.abgaenge += ab;

  // Lage der anderen Module, sonst Vorgabe
  const x = vorgabe(h.imPark, K), f = z.f;
  for (const k in x) if (f[k] != null) x[k] = f[k];
  if (m >= o.bis) x.ausfall = 0; // nach Parkschluss stehen die Bahnen planmäßig

  // Ausgaben in Gastronomie und Shops: wer im Park ist, gibt aus; lange Wartezeit lässt weniger Zeit dafür, Hunger treibt, leere Küchen verkaufen nichts
  const g = betriebsgewicht(z.betriebe, K, m), zeit = clamp(1 - Math.max(0, x.wartezeit - WARTEN_ZUGESAGT) / 100, 0.6, 1);
  h.u.gastro += h.imPark * MAHL[m] * g.gastro * (0.7 + 0.6 * x.hunger) * zeit * (1 - x.essenAus) * K.eich.gastro;
  h.u.shops += h.imPark * g.shops * zeit * K.eich.shops;
  if (m >= ANREISE && !h.hotel.gebucht) { h.u.hotels += h.hotel.umsatz; h.hotel.gebucht = true; }

  // Hat Christian fast alle Küchen zu, ist das für die Gäste dasselbe wie leere Küchen (nur für die Zufriedenheit, den Umsatz kostet es schon)
  const hungrig = m >= o.von + 120 && m < o.bis - LETZTER_EINLASS ? Math.max(x.essenAus, 1 - Math.min(1, g.kuechen / KUECHEN_OFFEN)) : x.essenAus;
  // Zufriedenheit, gewichtet mit den Gästen im Park; Beschwerden mit Antwort vor Ort in 15 Minuten
  if (h.imPark >= 1) {
    const a = abzuege({ ...x, essenAus: hungrig, index, faktor: g.faktor, kasse: h.kasse / EINLASS_JE_MINUTE, ueber: ueberbuchung(z.kontingent) });
    h.jetzt = a.wert; h.teileJetzt = a.teile;
    h.zg += h.imPark; h.zs += a.wert * h.imPark;
    for (const k of TEILE) h.teile[k] += a.teile[k] * h.imPark;
    const neue = h.imPark * BESCHWERDE.rate * (100 - a.wert) / 100, kann = K.infopunkte / BESCHWERDE.dauer;
    if (h.stau / kann <= BESCHWERDE_FRIST) h.puenktlich += neue;
    h.beschwerden += neue; h.stau = Math.max(0, h.stau + neue - kann);
  }

  // Die Familie sieht zu: zur vollen Stunde höchstens ein Satz, derselbe Anlass frühestens nach drei Stunden wieder
  if (m % 60 === 0 && m >= o.von && m < o.bis) {
    const anlass = [
      ['bahn-steht', x.ausfall > 0], ['essen-aus', hungrig > 0], ['toiletten', x.sauberkeit < 0.7],
      ['schlange', h.kasse / EINLASS_JE_MINUTE > 20 || x.wartezeit > 40], ['preis-hoch', index > 1.3 || g.faktor > 1.3], ['preis-niedrig', index < 0.8],
      ['leer', m >= o.von + 180 && faktor(z, h) < 0.6],
    ].find(([a, gilt]) => gilt && !(h.zuletzt[a] > m - 180));
    if (anlass) spruch(z, ctx, anlass[0]);
  }
}

function schliesse(z, ctx, K) {
  const h = z.heute;
  if (!h.hotel.gebucht) { h.u.hotels += h.hotel.umsatz; h.hotel.gebucht = true; }
  h.abgewiesen += h.kasse; h.kasse = 0; h.abgaenge += h.imPark; h.imPark = 0; h.stopp = false;
  const zuf = tageswert(h), teile = Object.fromEntries(TEILE.map(k => [k, h.zg ? h.teile[k] / h.zg : 0]));
  const sparten = Object.fromEntries(SPARTEN.map(k => [k, cent(h.u[k])])), umsatz = cent(summe(sparten));
  const rekord = z.tage.length > 0 && umsatz > z.rekord;
  z.rekord = Math.max(z.rekord, umsatz);
  const b = {
    tag: z.tag, saison: h.saison, wetter: h.wetter, modus: ctx.modus === 'casual' ? 'casual' : 'simulation', oeffnung: { ...z.oeffnung },
    gaeste: Math.round(h.gaeste), abgewiesen: Math.round(h.abgewiesen), gleichzeitig: Math.round(h.spitze), auslastung: rund(h.spitze / GLEICHZEITIG, 3), kasseMinuten: Math.round(h.kasseMax),
    umsatz, sats: sats(z, umsatz), sparten, rekord, premium: h.verkauft.premium, vip: h.verkauft.vip,
    hotels: { hafenhotel: h.hotel.hafenhotel, polarhotel: h.hotel.polarhotel, unterkuenfte: h.hotel.unterkuenfte },
    zufriedenheit: rund(zuf), abzuege: Object.fromEntries(TEILE.map(k => [k, rund(teile[k])])), abzugStellvertreter: h.abzug,
    umfrage: umfrage(zuf, teile), antworten: Math.round(UMFRAGE.anteil * h.abgaenge),
    beschwerden: { anzahl: Math.round(h.beschwerden), inFrist: Math.round(h.puenktlich) },
    stoerfaelle: h.faelle.length, entscheidungen: { selbst: h.selbst, automatik: h.automatik, stellvertreter: h.uebernommen.length }, uebernommen: h.uebernommen,
    testbesuch: null, satz: null,
  };
  const groesster = TEILE.reduce((a, k) => (teile[k] > teile[a] ? k : a), TEILE[0]);
  if (z.tag === z.testTag) b.testbesuch = z.test = { tag: z.tag, punkte: Math.round(zuf), urteil: teile[groesster] >= 2 ? `Der Testbesucher bemängelt: ${TEILNAME[groesster]}.` : 'Der Testbesucher hatte nichts auszusetzen.' };
  // Ein Satz der Familie: der wichtigste Anlass des Tages, sonst ein guter Tag
  const reihe = [];
  if (rekord) reihe.push('rekord');
  if (h.uebernommen.length) reihe.push(h.uebernommen.some(u => u.sorte === 'stoerfall' || u.sorte === 'bahn') ? 'stoerfall-verschleppt' : 'stellvertreter', 'stellvertreter');
  if (h.gaeste < 0.6 * h.basis) reihe.push('leer');
  if (teile[groesster] >= 5) reihe.push(SATZ_ZUM_ABZUG[groesster]);
  const s = spruch(z, ctx, [...reihe, 'guter-tag']);
  b.satz = s && { wer: s.wer, name: s.name, text: s.text, anlass: s.anlass };
  h.fertig = true;
  z.tage.push({ tag: b.tag, gaeste: b.gaeste, umsatz, sparten, zufriedenheit: b.zufriedenheit, auslastung: b.auslastung, stoerfaelle: b.stoerfaelle, umfrage: b.umfrage, ...b.entscheidungen });
  if (z.tage.length > 62) z.tage.shift();
  z.bericht = b;
  ctx.melde({ art: 'leitung-tagesbericht', schwere: 1, text: `Tag ${b.tag}: ${ganz(b.gaeste)} Gäste, ${euro(umsatz)} (${ganz(b.sats)} Sats), Zufriedenheit ${Math.round(zuf)}`, bericht: b });
  if (z.tag >= MONAT && !z.bilanz) { z.bilanz = bilanz(z); ctx.melde({ art: 'leitung-monatsbilanz', schwere: 1, text: `Monatsbilanz: ${z.bilanz.wertung.titel}. ${z.bilanz.wertung.text}`, bilanz: z.bilanz }); }
}

function bilanz(z) {
  const T = z.tage.filter(t => t.tag <= MONAT), n = T.length || 1, sum = f => T.reduce((a, t) => a + f(t), 0);
  const aeusserster = (f, richtung) => T.reduce((a, t) => (richtung * (f(t) - f(a)) > 0 ? t : a), T[0]);
  const gaeste = sum(t => t.gaeste), umsatz = cent(sum(t => t.umsatz)), zuf = gaeste ? sum(t => t.zufriedenheit * t.gaeste) / gaeste : 100;
  const stellvertreter = sum(t => t.stellvertreter), entschieden = sum(t => t.selbst + t.automatik);
  // Musste der Stellvertreter öfter als einmal am Tag ran, gibt es keine Auszeichnung; entschied er mehr als Christian, auch kein „Solide geführt“
  const hoechstens = stellvertreter <= n ? 0 : stellvertreter <= entschieden ? 1 : 2;
  const [, titel, text] = WERTUNG[Math.max(hoechstens, WERTUNG.findIndex(([ab]) => zuf >= ab))];
  const tagMit = (t, k) => t && { tag: t.tag, [k]: t[k] };
  return {
    tage: T.length, offeneTage: T.filter(t => t.gaeste > 0).length, gaeste, umsatz, sats: sats(z, umsatz),
    sparten: Object.fromEntries(SPARTEN.map(k => [k, cent(sum(t => t.sparten[k]))])),
    zufriedenheit: rund(zuf), auslastung: rund(sum(t => t.auslastung) / n, 3), stoerfaelle: sum(t => t.stoerfaelle),
    entscheidungen: { selbst: sum(t => t.selbst), automatik: sum(t => t.automatik), stellvertreter },
    besterTag: tagMit(aeusserster(t => t.umsatz, 1), 'umsatz'), schwaechsterTag: tagMit(aeusserster(t => t.umsatz, -1), 'umsatz'),
    zufriedensterTag: tagMit(aeusserster(t => t.zufriedenheit, 1), 'zufriedenheit'), unzufriedensterTag: tagMit(aeusserster(t => t.zufriedenheit, -1), 'zufriedenheit'),
    umfrage: [0, 1, 2].map(i => rund(sum(t => t.umfrage[i]) / n)), testbesuch: z.test,
    wertung: { titel, text },
  };
}

export function tick(z, t, ctx) {
  const K = eich(ctx.PARK), dt = clamp(Math.round(t.dt) || 1, 1, 60);
  if (t.tag !== z.tag) {
    if (!z.heute.fertig) schliesse(z, ctx, K); // der Aufrufer hat den Rest des Vortags übersprungen
    beginne(z, t.tag, ctx, K);
  }
  const ende = Math.min(t.minute + dt, 1440);
  let m = Math.max(t.minute, z.naechste);       // nie eine Minute doppelt
  if (m >= ende) return;
  z.naechste = m;
  if (ctx.modus === 'casual') for (const e of [...z.offen]) erledige(z, ctx, e, 'automatik'); // nach dem Umschalten liegt nichts mehr
  for (; m < ende; m++) {
    z.naechste = m;
    if (m % 5 === 0) fuehlen(z, ctx);           // die anderen Module alle fünf Parkminuten, bei jeder Schrittweite zu denselben Minuten
    minute(z, m, ctx, K);
  }
  z.naechste = ende;
  if (!z.heute.fertig && ende >= KASSENSTURZ) schliesse(z, ctx, K);
}

// ---------- Befehle ----------
const setze = (z, was, wert) => (z.preise[was] = cent(clamp(wert, GRENZE.preis[0] * LISTE[was], GRENZE.preis[1] * LISTE[was])));
const setzeF = (z, id, f) => (z.betriebe[id].f = rund(clamp(f, ...GRENZE.faktor), 3));
const istPreis = k => hat(LISTE, k), istBetrieb = (z, k) => hat(z.betriebe, k);
const name = (K, was) => PREISNAME[was] ?? K.betriebe.find(b => b.id === was)?.name;
const fuerTag = (z, b, feld, wert) => {
  const tag = clamp(zahl(b.tag) ? Math.round(b.tag) : z.tag || 1, z.tag || 1, (z.tag || 1) + 62);
  if (tag === z.tag && !z.heute.fertig) z.heute[feld] = wert; else z.plan[tag] = { ...z.plan[tag], [feld]: wert };
  return tag;
};
const NOETIG = { besetzung: b => b.station != null, bestellung: () => true, wartung: b => b.anlage != null || b.netz != null || b.bahn != null, stoerfall: b => b.ablauf != null };
const reiche = (z, b, ctx) => { // in die Sprache des Moduls übersetzt (fuehler.js: AN)
  if (!NOETIG[b.art](b)) return nein(`Angaben fehlen. ${BEFEHLE[b.art]}`);
  const [modul, befehl] = AN[b.art](b);
  return TUN.anweisung(z, { modul, befehl }, ctx);
};

const TUN = {
  preis(z, b) {
    if (!istPreis(b.was)) return nein(`Diesen Preis gibt es nicht: ${b.was}`);
    const wunsch = zahl(b.wert) ? b.wert : zahl(b.sats) ? b.sats / z.kurs : NaN;
    if (!zahl(wunsch)) return nein('Der Preis fehlt: wert in Euro oder sats.');
    const p = setze(z, b.was, wunsch);
    return ja(`${PREISNAME[b.was]}: ${euro(p)} (${ganz(sats(z, p))} Sats)${Math.abs(p - wunsch) > 0.005 ? ', begrenzt' : ''}`);
  },
  preisstufe(z, b, ctx, K) {
    if (!istBetrieb(z, b.betrieb)) return nein(`Diesen Betrieb gibt es nicht: ${b.betrieb}`);
    if (!STUFEN[b.stufe - 1]) return nein('Preisstufe 1 bis 5.');
    setzeF(z, b.betrieb, STUFEN[b.stufe - 1]);
    return ja(`${name(K, b.betrieb)}: Preisstufe ${b.stufe}`);
  },
  plus70(z, b, ctx, K) {
    const was = b.was ?? 'alles';
    if (was !== 'alles' && !istPreis(was) && !istBetrieb(z, was)) return nein(`Das hat keinen Preis: ${was}`);
    for (const k in LISTE) if (was === 'alles' || was === k) setze(z, k, z.preise[k] * PLUS);
    for (const id in z.betriebe) if (was === 'alles' || was === id) setzeF(z, id, z.betriebe[id].f * PLUS);
    spruch(z, ctx, 'plus70');
    return ja(was === 'alles' ? 'Plus 70 Prozent auf alles.' : `Plus 70 Prozent: ${name(K, was)}`);
  },
  listenpreis(z, b, ctx, K) {
    const was = b.was ?? 'alles';
    if (was !== 'alles' && !istPreis(was) && !istBetrieb(z, was)) return nein(`Das hat keinen Preis: ${was}`);
    for (const k in LISTE) if (was === 'alles' || was === k) z.preise[k] = LISTE[k];
    for (const id in z.betriebe) if (was === 'alles' || was === id) z.betriebe[id].f = 1;
    return ja(was === 'alles' ? 'Alle Preise stehen wieder auf der Liste.' : `Listenpreis: ${name(K, was)}`);
  },
  oeffnung(z, b) {
    const o = z.oeffnung;
    z.oeffnung = { von: Math.round(clamp(zahl(b.von) ? b.von : o.von, ...GRENZE.von)), bis: Math.round(clamp(zahl(b.bis) ? b.bis : o.bis, ...GRENZE.bis)) };
    return ja(`Der Park öffnet von ${uhr(z.oeffnung.von)} bis ${uhr(z.oeffnung.bis)} Uhr.`);
  },
  betriebszeit(z, b, ctx, K) {
    if (!istBetrieb(z, b.betrieb)) return nein(`Diesen Betrieb gibt es nicht: ${b.betrieb}`);
    const s = z.betriebe[b.betrieb], [frueh, spaet] = GRENZE.betrieb;
    s.von = Math.round(clamp(zahl(b.von) ? b.von : s.von, frueh, spaet - GRENZE.dauer));
    s.bis = Math.round(clamp(zahl(b.bis) ? b.bis : s.bis, s.von + GRENZE.dauer, spaet));
    return ja(`${name(K, b.betrieb)}: ${uhr(s.von)} bis ${uhr(s.bis)} Uhr`);
  },
  kontingent(z, b) {
    if (!hat(KONTINGENT, b.was) || !zahl(b.wert)) return nein('Kontingent: { was: premium oder vip, wert }.');
    z.kontingent[b.was] = Math.round(clamp(b.wert, 0, GRENZE.kontingent * KONTINGENT[b.was]));
    return ja(`${PREISNAME[b.was]}: ${z.kontingent[b.was]} Plätze am Tag`);
  },
  einlassgrenze(z, b) {
    if (!zahl(b.wert)) return nein('Einlassgrenze: { wert }.');
    z.einlassgrenze = Math.round(clamp(b.wert, ...GRENZE.einlass));
    return ja(`Einlassstopp bei ${ganz(z.einlassgrenze)} Gästen gleichzeitig`);
  },
  entscheide(z, b, ctx) {
    const e = z.offen.find(e => e.id === b.id);
    if (!e) return nein('Diese Entscheidung ist nicht mehr offen.');
    const wahl = typeof b.wahl === 'string' ? e.optionen.findIndex(o => o.name === b.wahl) : b.wahl ?? 0;
    if (!e.optionen[wahl]) return nein('Diese Wahl gibt es nicht.');
    erledige(z, ctx, e, 'parkleiter', wahl);
    return ja(`Entschieden: ${e.text}`);
  },
  vorlage(z, b, ctx) {
    if (typeof b.modul !== 'string' || b.kennung == null) return nein('Eine Vorlage braucht modul und kennung.');
    const key = `${b.modul}:${b.kennung}`;
    if (z.offen.some(e => e.key === key)) return ja('Liegt schon vor.');
    const e = oeffne(z, ctx, b, 'vorlage');
    if (!e) return nein('Zu viele offene Entscheidungen.');
    if (e.sorte === 'stoerfall' || e.sorte === 'bahn') fall(z, key);
    return ja(ctx.modus === 'casual' ? `Der Betriebsleiter hat entschieden: ${e.text}` : `Liegt vor, Frist ${FRIST[e.sorte]} Minuten: ${e.text}`);
  },
  erledigt(z, b) {
    const i = z.offen.findIndex(e => e.key === `${b.modul}:${b.kennung}`);
    if (i < 0) return nein('Liegt nicht vor.');
    z.offen.splice(i, 1);
    return ja('Zurückgezogen.');
  },
  anweisung(z, b, ctx) {
    if (typeof b.modul !== 'string' || !b.befehl?.art) return nein('Eine Anweisung braucht modul und befehl.');
    weiter(ctx, b.modul, b.befehl, 'parkleiter', `Parkleiter an ${b.modul}: ${b.befehl.art}`);
    return ja(`Weitergereicht an ${b.modul}: ${b.befehl.art}`);
  },
  besetzung: reiche, bestellung: reiche, wartung: reiche, stoerfall: reiche,
  saison(z, b, ctx, K) {
    const sorte = { haupt: 'hauptsaison', neben: 'nebensaison' }[b.sorte] ?? b.sorte; // die Kurzform kennt das Modul gaeste
    if (sorte !== 'spitze' && !hat(SAISON, sorte)) return nein('Vorgabe: hauptsaison, nebensaison, event oder spitze.');
    const tag = fuerTag(z, b, 'saison', sorte);
    if (tag === z.tag && !z.heute.fertig) z.heute.basis = basis(sorte, K);
    return ja(`Tag ${tag}: ${sorte === 'spitze' ? 'Spitzentag' : gross(sorte)}`);
  },
  wetter(z, b) {
    if (!hat(WETTER, b.sorte)) return nein('Wetter: sonne, regen, schnee oder gewitter.');
    return ja(`Tag ${fuerTag(z, b, 'wetter', b.sorte)}: ${gross(b.sorte)}`);
  },
  kurs(z, b) {
    if (!zahl(b.satsJeEuro)) return nein('Kurs: { satsJeEuro }.');
    z.kurs = clamp(b.satsJeEuro, ...GRENZE.kurs);
    return ja(`Ein Euro sind ${ganz(z.kurs)} Sats.`);
  },
};

export function befehl(z, b, ctx) {
  const tu = b && hat(TUN, b.art) && TUN[b.art];
  return tu ? tu(z, b, ctx, eich(ctx.PARK)) : nein(`Unbekannter Befehl: ${b?.art}`);
}

// ---------- Lage für den Leitstand ----------
export function lage(z, ctx) {
  const K = eich(ctx.PARK), h = z.heute, o = z.oeffnung, m = z.naechste, t = jetzt(z);
  const heute = summe(h.u), monat = z.tage.reduce((a, d) => a + d.umsatz, 0) + (h.fertig ? 0 : heute), offen = m >= o.von && m < o.bis;
  const niveau = art => K.betriebe.reduce((a, b) => a + (b.art === art ? b.anteil * z.betriebe[b.id].f : 0), 0);
  const preise = { ...z.preise, gastro: cent(AUSGABE.gastro * niveau('gastro')), shop: cent(AUSGABE.shops * niveau('shop')) };
  return {
    modus: ctx.modus === 'casual' ? 'casual' : 'simulation', tag: z.tag, minute: m,
    offen, oeffnung: { ...o }, einlass: !offen || m >= o.bis - LETZTER_EINLASS ? 'zu' : h.stopp ? 'stopp' : 'offen', einlassgrenze: z.einlassgrenze,
    saison: h.saison, tagart: { hauptsaison: 'haupt', nebensaison: 'neben' }[h.saison] ?? h.saison, wetter: h.wetter, satsJeEuro: z.kurs,
    preise, sats: Object.fromEntries(Object.keys(preise).map(k => [k, sats(z, preise[k])])), // Euro und Sats; gastro und shop: Ausgabe je Gast zum Preisniveau der Betriebe
    listenpreise: { ...LISTE, gastro: AUSGABE.gastro, shop: AUSGABE.shops }, preisnamen: PREISNAME, preisindex: rund(preisindex(z.preise), 3),
    betriebe: Object.fromEntries(K.betriebe.map(b => { const s = z.betriebe[b.id]; return [b.id, { name: b.name, art: b.art, ort: b.ort, stufe: stufe(s.f), faktor: s.f, von: s.von, bis: s.bis, offen: m >= s.von && m < s.bis }]; })),
    kontingent: Object.fromEntries(Object.keys(KONTINGENT).map(k => [k, { plaetze: z.kontingent[k], verkauft: h.verkauft[k] }])),
    gaeste: { heute: Math.round(h.gaeste), erwartet: Math.round(h.basis * faktor(z, h)), imPark: Math.round(h.imPark), kasse: Math.round(h.kasse), kasseMinuten: Math.round(h.kasse / EINLASS_JE_MINUTE), abgewiesen: Math.round(h.abgewiesen) },
    auslastung: rund(h.imPark / GLEICHZEITIG, 3), auslastungSpitze: rund(h.spitze / GLEICHZEITIG, 3),
    umsatz: { heute: cent(heute), heuteSats: sats(z, heute), monat: cent(monat), monatSats: sats(z, monat), sparten: Object.fromEntries(SPARTEN.map(k => [k, cent(h.u[k])])) },
    hotels: { hafenhotel: { zimmer: K.zimmer.hafenhotel, belegt: h.hotel.hafenhotel }, polarhotel: { zimmer: K.zimmer.polarhotel, belegt: h.hotel.polarhotel }, unterkuenfte: { anzahl: K.unterkuenfte.length, belegt: h.hotel.unterkuenfte.length } },
    zufriedenheit: { jetzt: Math.round(h.jetzt), heute: Math.round(tageswert(h)), abzuege: Object.fromEntries(TEILE.map(k => [k, rund(h.teileJetzt[k])])), abzugNamen: TEILNAME, abzugStellvertreter: h.abzug },
    qualitaet: { fragen: UMFRAGE.fragen, umfrage: z.bericht?.umfrage ?? null, testbesuch: z.test, beschwerden: { heute: Math.round(h.beschwerden), inFrist: Math.round(h.puenktlich), stau: Math.round(h.stau) } },
    entscheidungen: z.offen.map(e => ({ id: e.id, modul: e.modul, sorte: e.sorte, ort: e.ort, text: e.text, frist: e.faellig - t, faelligTag: Math.floor(e.faellig / 1440), faelligMinute: e.faellig % 1440, optionen: e.optionen.map(x => x.name) })),
    stellvertreter: { heute: h.uebernommen.length, abzug: h.abzug }, stoerfaelle: h.faelle.length, fehlt: z.f.fehlt,
    bericht: z.bericht, bilanz: z.bilanz,
  };
}

// ---------- Selbsttest ----------
export function pruefe(z, ctx) {
  const K = eich(ctx.PARK), v = [], h = z.heute, t = jetzt(z);
  const endlich = (o, pfad) => { for (const k in o) { const x = o[k]; if (typeof x === 'number') { if (!zahl(x)) v.push(`Keine Zahl: ${pfad}${k}`); } else if (x && typeof x === 'object') endlich(x, `${pfad}${k}.`); } };
  endlich(z, '');
  for (const k in LISTE) if (!(z.preise[k] >= GRENZE.preis[0] * LISTE[k] && z.preise[k] <= GRENZE.preis[1] * LISTE[k])) v.push(`Preis außerhalb der Grenzen: ${k}`);
  for (const b of K.betriebe) {
    const s = z.betriebe[b.id];
    if (!ZEITEN[b.id]) v.push(`Betrieb ohne Öffnungszeit: ${b.name}`);
    if (!s || !(s.f >= GRENZE.faktor[0] && s.f <= GRENZE.faktor[1])) v.push(`Preisfaktor außerhalb der Grenzen: ${b.name}`);
    else if (!(s.von >= GRENZE.betrieb[0] && s.bis <= GRENZE.betrieb[1] && s.bis - s.von >= GRENZE.dauer)) v.push(`Betrieb zu: ${b.name}`);
  }
  const o = z.oeffnung;
  if (!(o.von >= GRENZE.von[0] && o.von <= GRENZE.von[1] && o.bis >= GRENZE.bis[0] && o.bis <= GRENZE.bis[1])) v.push('Öffnungszeit des Parks außerhalb der Grenzen');
  if (!(z.einlassgrenze >= GRENZE.einlass[0] && z.einlassgrenze <= GRENZE.einlass[1])) v.push('Einlassgrenze außerhalb der Grenzen');
  for (const k in KONTINGENT) if (!(z.kontingent[k] >= 0 && z.kontingent[k] <= GRENZE.kontingent * KONTINGENT[k]) || h.verkauft[k] > GRENZE.kontingent * KONTINGENT[k]) v.push(`Kontingent außerhalb der Grenzen: ${k}`);
  if (!(h.imPark >= 0 && h.imPark <= GLEICHZEITIG + 1)) v.push(`Gäste im Park außerhalb der Grenzen: ${h.imPark}`);
  if (!(h.kasse >= 0) || SPARTEN.some(k => !(h.u[k] >= 0))) v.push('Negative Schlange oder negativer Umsatz');
  if (new Set(h.gesagt).size !== h.gesagt.length) v.push('Ein Spruch fiel heute doppelt');
  if (z.offen.length > GRENZE.offen) v.push('Zu viele offene Entscheidungen');
  for (const e of z.offen) if (!zahl(e.faellig) || !e.optionen.length || (ctx.modus !== 'casual' && t - e.faellig > 60)) v.push(`Entscheidung ohne Frist oder überfällig: ${e.text}`);
  for (const d of z.tage) if (!(d.gaeste > 0)) v.push(`Tag ${d.tag}: der Park war zu`);
  if (SPRUECHE.length < 90 || new Set(SPRUECHE.map(s => s.text)).size !== SPRUECHE.length) v.push('Weniger als 90 verschiedene Sprüche');
  try { JSON.stringify(z); } catch { v.push('Der Zustand ist kein JSON'); }
  return v;
}
