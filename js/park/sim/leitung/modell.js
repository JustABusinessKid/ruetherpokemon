// Parkleitung: Zahlen und Formeln, reine Funktionen ohne Zustand. Begründung jeder Formel: docs/park/sim-leitung.md.
// „Dokument“: wörtlich aus Auftrag (Kapitel 2, 3, 12, 13) oder Detailbuch (F, H, J), steht nicht in PARK. Was PARK enthält
// (Betriebe und ihre Uhrzeiten, Premium-Plätze, Zimmer, Unterkünfte, Stellplätze, Durchsatz der Bahnen, Personal), liest kenn() dort. „Annahme“: hat dieses Modul entschieden.
import { EINLASS_JE_STUNDE, SPITZENTAG, anteilBis } from '../einlass.js';

// ---------- Dokument ----------
export const LISTE = { erwachsene: 59, kinder: 42, familie: 185, jahreskarte: 150, premium: 45, vip: 200, parken: 6 }; // Euro
export const PREISNAME = { erwachsene: 'Eintritt Erwachsene', kinder: 'Eintritt Kinder', familie: 'Familienkarte', jahreskarte: 'Jahreskarte', premium: 'Premium Day', vip: 'VIP', parken: 'Parken' };
export const VIP_PLAETZE = 5;                                                // am Tag; die Premium-Plätze stehen in PARK
export const SAISON = { hauptsaison: 8500, nebensaison: 3500, event: 6500 }; // Gäste am Tag
export const GLEICHZEITIG = 10000;                                           // Spitzentag: Gäste gleichzeitig, Einlassstopp
export const EINLASS_JE_MINUTE = EINLASS_JE_STUNDE / 60;                     // drei Einlassachsen zusammen (Wert und Begründung: ../einlass.js)
export const AUSGABE = { gastro: 24, shops: 12 };                            // Euro je Gast
export const ZIMMERPREIS = { hafenhotel: 220, polarhotel: 340 };             // Euro im Schnitt
export const VERTEILUNG = { wege: 4100, warten: 3600, flaeche: 24600 };      // Spitzentag: Gäste auf Gassen und Plätzen, in Wartebereichen; m² Gassen und Plätze
export const OEFFNUNG = { von: 540, bis: 1200 };                             // 9 bis 20 Uhr
export const BESCHWERDE_FRIST = 15;                                          // Antwort vor Ort, Minuten
export const WARTEN_ZUGESAGT = 15;                                           // „höchstens 15 Minuten echtes Anstehen“

// ---------- Annahme ----------
export const MONAT = 28, KASSENSTURZ = 1380, ANREISE = 900;                  // Tagesbericht um 23 Uhr (Hotelgäste verlassen die Welten), Hotelnacht zählt ab 15 Uhr
export const SATS_JE_EURO = 1100;
export const PLUS = 1.7;                                                     // Christians Knopf
export const STUFEN = [0.8, 0.9, 1, 1.15, 1.3];                              // Preisstufe 1 bis 5 eines Betriebs, 3 = Listenpreis
export const GRENZE = {
  preis: [0.5, 3], faktor: [STUFEN[0], 3],                                   // Anteil am Listenpreis
  von: [480, 840], bis: [1020, 1380],                                        // Park: Öffnung 8 bis 14 Uhr (Wintertraum, Auftrag 13), Schluss 17 bis 23 Uhr
  betrieb: [360, 1380], dauer: 120,                                          // Betriebe: zwischen 6 und 23 Uhr, mindestens zwei Stunden
  kontingent: 2,                                                             // höchstens das Doppelte des Dokuments
  einlass: [SAISON.nebensaison, GLEICHZEITIG], kurs: [100, 100000], offen: 40,
};
// Verkäufe je eingelassenem Gast zum Listenpreis: 38 % Erwachsene einzeln, 10 % Kinder einzeln, 36 % auf Familienkarten (vier Personen),
// der Rest Jahreskarten und Kinder unter 3; 0,4 % kaufen eine neue Jahreskarte; 70 % kommen mit dem Auto, 3,2 Personen je Auto.
export const MIX = { erwachsene: 0.38, kinder: 0.10, familie: 0.36 / 4, jahreskarte: 0.004, parken: 0.7 / 3.2, premium: 0.035, vip: 0.001 };
export const ELAST = { eintritt: 0.55, jahreskarte: 1, premium: 0.8, vip: 0.5, gastro: 0.7, shop: 1 };
export const WETTER = { sonne: 1, regen: 0.85, schnee: 0.9, gewitter: 0.75 };
export const WETTERLOS = [['sonne', 0.45], ['regen', 0.25], ['schnee', 0.25], ['gewitter', 0.05]]; // Februar
export const BELEGUNG = { hauptsaison: 0.85, spitze: 0.95, event: 0.8, nebensaison: 0.55, unterkunft: 0.6 };
export const FRIST = { stoerfall: 5, bahn: 10, wartung: 30, besetzung: 30, bestellung: 120, sonst: 60 };     // Minuten bis zum Stellvertreter
export const ABZUG = { stoerfall: 4, bahn: 3, wartung: 2, besetzung: 1, bestellung: 1, sonst: 1, deckel: 20 }; // Punkte der Tageszufriedenheit
export const WIEDER = { bahn: 60, sonst: 1440 };                              // Minuten nach dem Entscheid, ab denen derselbe Anlass wieder vorliegt, wenn er noch besteht
export const SCHWERE = { stoerfall: 3, bahn: 3, wartung: 2, besetzung: 2, bestellung: 1, sonst: 1 };
export const KUECHEN_OFFEN = 0.25;                                           // ist mittags weniger als ein Viertel der Gastronomie offen, zählt es wie leere Küchen
export const BESCHWERDE = { rate: 0.00024, dauer: 10 };                      // je Gast, Minute und Anteil Unzufriedenheit; Minuten je Antwort
export const UMFRAGE = { fragen: ['Wie hat Ihnen der Tag gefallen?', 'Waren die Wartezeiten in Ordnung?', 'Stimmen Preis und Leistung?'], anteil: 0.12 };
const H = 60;
// Öffnungszeiten der Betriebe [von, bis, Pause ab, Pause bis] in Minuten, wo Detailbuch D nur Worte hat („abends“, „mittags“) oder nichts; null = Öffnung oder Schluss des Parks.
// Was D als Zahl nennt („7 bis 11 Uhr“, „ab 7 Uhr“, „bis 2 Stunden nach Parkschluss“), liest plan() dort, es geht vor.
export const ZEITEN = {
  kesselhaus: [11 * H, null], dampfkessel: [10 * H, null], 'schornstein-lounge': [null, null], 'kohlen-lore': [12 * H, 14 * H],   // mobile Stände (Auftrag Kapitel 12)
  hafenkneipe: [11 * H, 23 * H], kapitaenskajuete: [17 * H, 23 * H], 'markthalle-am-kai': [10 * H, null], 'eiskiosk-am-leuchtturm': [null, null],
  tempelsaal: [17 * H, 22 * H], dschungelcamp: [11.5 * H, null, 14.5 * H, 17 * H], tempelbar: [18 * H, 23 * H], expeditionscafe: [null, null],
  forschungsstation: [11.5 * H, 22 * H], eisbar: [12 * H, 23 * H], 'polarimbiss-und-forscherlunch': [10 * H, null], 'arktisches-cafe': [null, null],
  'hotelbar-im-hafenhotel': [16 * H, 23 * H],
  mechanikerladen: [null, null], schiffskammer: [null, null], tempelwaechter: [null, null], arktisstation: [null, null],
};
function plan(id, text = '') { // nach: Minuten nach Parkschluss
  const [von, bis, ...pause] = ZEITEN[id] ?? [null, null], fest = /(\d+) bis (\d+) Uhr/.exec(text), ab = /ab (\d+) Uhr/.exec(text), nach = /bis (\d+) Stunden nach Parkschluss/.exec(text);
  return { von: fest ? fest[1] * H : ab ? ab[1] * H : von, bis: fest ? fest[2] * H : bis, nach: nach ? nach[1] * H : 0, pause };
}

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const cent = x => Math.round(x * 100) / 100;
export const slug = s => s.toLowerCase().replace(/^(der|die|das) /, '').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/é/g, 'e').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- Was in PARK steht ----------
const CACHE = new WeakMap();
export function kenn(PARK) {
  let k = CACHE.get(PARK);
  if (k) return k;
  const tab = n => PARK.tabellen.detailbuch.find(t => t.ueber.startsWith(n)).zeilen;
  const zahl = s => +String(s).replace(/\./g, '').match(/\d+/)[0];
  const personal = Object.fromEntries(tab('H.').map(z => [z[0], z[1]]));
  const jeWelt = Object.fromEntries([...personal['Restaurants, Bars, Cafés'].matchAll(/([A-Za-zÄÖÜäöü]+) (\d+)/g)].map(m => [m[1], +m[2]]));
  const kraefte = Object.values(jeWelt).reduce((a, b) => a + b, 0);
  const lokale = Object.entries(PARK.orte).filter(([, o]) => o.art === 'gastro' || o.art === 'shop').map(([id]) => id);
  const betrieb = (name, art, welt, text) => { const id = slug(name); return { id, name, art, welt, plan: plan(id, text), ort: lokale.find(o => o === id || id.startsWith(o + '-')) || null }; };
  const gastro = tab('D.').map(z => betrieb(z[0], 'gastro', /^Hotelbar/.test(z[0]) ? 'Hotelbar' : z[1], z[3]));
  // Anteil am Umsatz: nach den Kräften je Welt (Detailbuch H), in einer Welt zu gleichen Teilen
  for (const b of gastro) b.anteil = jeWelt[b.welt] / kraefte / gastro.filter(x => x.welt === b.welt).length;
  const shops = tab('E.').map(z => betrieb(z[0], 'shop', null));
  for (const b of shops) b.anteil = 1 / shops.length;
  k = {
    betriebe: [...gastro, ...shops],
    zimmer: { hafenhotel: zahl(PARK.orte.hafenhotel.info), polarhotel: zahl(PARK.orte.polarhotel.info) },
    unterkuenfte: PARK.unterkuenfte.map(u => ({ name: u.name, preis: u.preis })),
    stellplaetze: zahl(PARK.orte.parkplatz.info),
    kontingent: { premium: zahl(PARK.orte['premium-lounge'].info), vip: VIP_PLAETZE },
    proStunde: tab('C1.').reduce((a, z) => a + zahl(z[3]), 0),                     // alle Fahrgeschäfte zusammen
    infopunkte: +/(\d+) an vier Infopunkten/.exec(personal['Eingang und Information'])[1], // Kräfte, die Beschwerden beantworten
    eich: null,
  };
  CACHE.set(PARK, k);
  return k;
}

// ---------- Nachfrage ----------
// Preisindex: was ein Gast für Eintritt und Parken zahlt, geteilt durch dasselbe zu Listenpreisen
const KOPF = ['erwachsene', 'kinder', 'familie', 'parken'];
const KOPF_LISTE = KOPF.reduce((a, k) => a + MIX[k] * LISTE[k], 0);
export const preisindex = p => KOPF.reduce((a, k) => a + MIX[k] * p[k], 0) / KOPF_LISTE;
export const andrang = index => clamp(1 - ELAST.eintritt * (index - 1), 0.25, 1.3);      // Gäste gegenüber der Vorgabe
export const absatz = (faktor, e, boden = 0.1) => clamp(1 - e * (faktor - 1), boden, 1.5); // verkaufte Menge bei Preisfaktor
export const treue = zufriedenheit => clamp(1 - 0.005 * (100 - zufriedenheit), 0.8, 1);    // Zufriedenheit der Vortage

// Ankunft an den Kassen: Dreieck von 30 Minuten vor Öffnung bis 150 Minuten vor Schluss, Spitze 75 Minuten nach Öffnung.
// Am Spitzentag gilt die Kurve aus ../einlass.js, mit der Öffnung verschoben.
// Geliefert wird, welcher Teil der noch Ausstehenden in Minute m kommt: Wer da ist, kommt nicht noch einmal, wenn sich die Öffnungszeit am Tag ändert.
const dreieck = (x, a, c, b) => (x <= a ? 0 : x >= b ? 1 : x < c ? (x - a) ** 2 / ((b - a) * (c - a)) : 1 - (b - x) ** 2 / ((b - a) * (b - c)));
const bisZur = (m, o, spitze) => (spitze ? anteilBis(SPITZENTAG.kurve, m - o.von + OEFFNUNG.von) : dreieck(m, o.von - 30, o.von + 75, o.bis - 150));
export function ankunft(m, o, spitze) { const bisher = bisZur(m, o, spitze); return bisher < 1 ? (bisZur(m + 1, o, spitze) - bisher) / (1 - bisher) : 0; }
export const ankunftVorbei = (m, o, spitze) => bisZur(m, o, spitze) >= 1;
export const LETZTER_EINLASS = 60, GEDULD = 45, FREIGABE = 200;                           // Minuten vor Schluss; ab dieser Wartezeit kehren Ankommende um; freie Plätze, ab denen ein Einlassstopp endet
// Abgang: Anteil der Gäste im Park, der in Minute m geht. Bis viereinhalb Stunden nach Öffnung keiner, dann steigend bis Parkschluss
// (ein Fünftel der Frühen bleibt bis zum Schluss), danach leert sich der Park.
export function abgang(m, auf, bis) { if (m >= bis) return 0.05; const s = auf + 270; return m <= s ? 0 : 0.008 * (m - s) / (bis - s); }
// Essenszeiten: Mittag um 13 Uhr, Abend um 18:30 Uhr, Frühstück um 8:30 Uhr
const glocke = (m, mitte, breite) => Math.exp(-(((m - mitte) / breite) ** 2) / 2);
export const MAHL = Array.from({ length: 1440 }, (_, m) => 0.5 + 1.5 * glocke(m, 780, 55) + glocke(m, 1110, 60) + 0.3 * glocke(m, 510, 45));

// ---------- Vorgaben, wenn ein Modul fehlt ----------
export function vorgabe(imPark, K) {
  return {
    wartezeit: (VERTEILUNG.warten / GLEICHZEITIG) * imPark / (K.proStunde / 60),         // Gäste in Wartebereichen durch Durchsatz aller Fahrgeschäfte
    dichte: 4 * (VERTEILUNG.wege / GLEICHZEITIG) * imPark / VERTEILUNG.flaeche,          // engste Gasse viermal so voll wie der Schnitt
    hunger: 0.5, sauberkeit: 1, ausfall: 0, essenAus: 0, netzAus: 0, alarm: 0, punkte: 0, // Plan erfüllt, nichts gestört
  };
}

// ---------- Zufriedenheit: 100 minus Abzüge, jeder Abzug gedeckelt ----------
export function abzuege(x) {
  const teile = {
    warten: Math.min(20, 0.5 * Math.max(0, x.wartezeit - WARTEN_ZUGESAGT)),
    gedraenge: Math.min(20, 8 * Math.max(0, x.dichte - 1)),                              // gelb (2) kostet 8, rot (4) den Deckel
    kasse: Math.min(10, 0.25 * Math.max(0, x.kasse - 10)),
    sauberkeit: Math.min(15, 30 * (1 - x.sauberkeit)),
    ausfall: Math.min(15, 40 * x.ausfall + 8 * x.netzAus),
    essen: Math.min(10, 20 * x.essenAus),
    preis: clamp(20 * (x.index - 1), -5, 15) + clamp(12 * (x.faktor - 1), -3, 10),       // billig bringt einen kleinen Bonus
    stoerfall: Math.min(20, ([0, 4, 12][x.alarm] || 0) + Math.max(0, -x.punkte)),        // Alarmstufe und die Punkte der Zentrale (falsche Wahl, verstrichene Frist)
    kontingent: x.ueber,
  };
  let summe = 0;
  for (const k in teile) summe += teile[k];
  return { teile, wert: clamp(100 - summe, 0, 100) };
}
// Mehr Premium- und VIP-Plätze als im Dokument: Lounge und Begleitung reichen nicht mehr
export const ueberbuchung = (k, soll) => 3 * Math.max(0, k.premium / soll.premium - 1) + 2 * Math.max(0, k.vip / soll.vip - 1);
// Umfrage am Ausgang, drei Fragen, Noten 1 bis 5 aus der Tageszufriedenheit und den mittleren Abzügen
export const umfrage = (zufriedenheit, t) => [
  1 + 4 * zufriedenheit / 100,
  5 - 4 * Math.min(1, (t.warten + t.kasse + t.gedraenge + t.ausfall) / 40),
  clamp(5 - 4 * (t.preis + t.sauberkeit + t.essen) / 30, 1, 5),
].map(n => Math.round(n * 10) / 10);

// ---------- Betriebe ----------
export const stufe = f => 1 + STUFEN.reduce((best, s, i) => (Math.abs(s - f) < Math.abs(STUFEN[best] - f) ? i : best), 0);
// Geplante Öffnungszeit zu den Zeiten o des Parks; nach 23 Uhr hat nichts offen, dann verlassen auch die Hotelgäste die Welten
export const planzeit = (b, o) => ({ von: b.plan.von ?? o.von, bis: Math.min(b.plan.bis ?? o.bis + b.plan.nach, GRENZE.betrieb[1]) });
// Geltende Öffnungszeit: was Christian gesetzt hat (s.von, s.bis), sonst der Plan; mindestens zwei Stunden
export function offenzeit(b, s, o) { const p = planzeit(b, o), von = s.von ?? p.von; return { von, bis: Math.max(s.bis ?? p.bis, von + GRENZE.dauer) }; }
// Hat der Betrieb in Minute m offen? Die Mittagspause gilt auch, wenn Christian die Zeiten verschiebt.
export function hatOffen(b, s, o, m) { const { von, bis } = offenzeit(b, s, o), [ab, wieder] = b.plan.pause; return m >= von && m < bis && !(m >= ab && m < wieder); }
// Durch Christians Zeit gerade zu, obwohl der Plan offen vorsieht, und zwar mehr als die Hälfte der geplanten Zeit: ein Managementfehler, kein Zeitplan
export function ausgesperrt(b, s, o, m) {
  if (s.von == null && s.bis == null) return false;
  const p = planzeit(b, o), { von, bis } = offenzeit(b, s, o);
  return m >= p.von && m < p.bis && (m < von || m >= bis) && Math.min(bis, p.bis) - Math.max(von, p.von) < (p.bis - p.von) / 2;
}
// Was die offenen Betriebe in Minute m vom Umsatz ihres Zweigs holen, und ihr mittlerer Preisfaktor
export function betriebsgewicht(betriebe, K, m, o) {
  let gastro = 0, shops = 0, anteil = 0, faktor = 0, kuechen = 0;
  for (const b of K.betriebe) {
    const s = betriebe[b.id];
    if (!hatOffen(b, s, o, m)) continue;
    const menge = b.anteil * s.f * absatz(s.f, ELAST[b.art], 0.2);
    if (b.art === 'gastro') { gastro += menge; kuechen += b.anteil; } else shops += menge;
    anteil += b.anteil; faktor += b.anteil * s.f;
  }
  return { gastro, shops, kuechen, faktor: anteil ? faktor / anteil : 1 };
}
