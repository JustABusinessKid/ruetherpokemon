// Park-Simulation: der Verbund der sechs Rechenkerne. Übergabe: docs/park/sim-bund.md. Mit der Welt hat diese Datei nichts zu tun.
//   LESEN      welches Modul welches Feld in der Lage eines anderen liest (wirkt mit jedem Takt von selbst)
//   BUND       welches Ereignis welches Moduls als welcher Befehl an welches andere Modul geht
//   stelleZu   stellt nach einem Takt zu: jedes Ereignis genau einmal. Was dabei neu entsteht, kommt mit dem nächsten Takt dran, so gibt es keine Schleifen
//   alle       legt alle sechs an (oder setzt einen Speicherstand fort) und taktet sie in fester Reihenfolge
import * as leitung from './leitung/index.js';
import * as netze from './netze/index.js';
import * as sicherheit from './sicherheit/index.js';
import * as betrieb from './betrieb/index.js';
import * as bahnen from './bahnen/index.js';
import * as gaeste from './gaeste/index.js';
import { monatsplan } from './sicherheit/plan.js';

// Reihenfolge der Takte: erst der Tag (Besucherzahl, Preise, Zeiten), dann der Strom, dann die Zentrale, dann Küchen und Personal, dann die Bahnen, zuletzt die Gäste.
export const MODULE = { leitung, netze, sicherheit, betrieb, bahnen, gaeste };
export const REIHENFOLGE = Object.keys(MODULE);

// Wetter des Tages (Kennung aus leitung) in der Sprache der Netze: Tagesmittel in Grad, Sonne 0 bis 1, Regen in m³ je Stunde in die Zisterne (Februar im Rhein-Main-Gebiet, Annahme).
export const WETTER = { sonne: { wort: 'Sonne', aussen: 4, sonne: 0.8, regen: 0 }, regen: { wort: 'Regen', aussen: 5, sonne: 0.2, regen: 4 }, schnee: { wort: 'Schnee', aussen: -1, sonne: 0.3, regen: 1 }, gewitter: { wort: 'Gewitter', aussen: 7, sonne: 0.3, regen: 6 } };

/**
 * Was über die Lage läuft: [von, Feld, an, wozu]. Ein Punkt trennt die Ebenen, * steht für jeden Eintrag; ein Feld ohne weitere Ebene steht für alles darunter.
 * test/park/sim-bund-nacharbeit.test.mjs liest mit: Jede Zeile wird gelesen, und gelesen wird nichts, was hier fehlt.
 */
export const LESEN = [
  ['leitung', 'oeffnung', 'bahnen', 'Öffnung und Schluss der Fahrgeschäfte'],
  ['leitung', 'oeffnung', 'gaeste', 'Einlass und Heimweg'],
  ['leitung', 'oeffnung', 'sicherheit', 'Rundgang, Tore, Streife, Tagdienst, Durchsagen, Reparatur nach Parkschluss'],
  ['leitung', 'oeffnung', 'betrieb', 'Rundgang, Takt der Reinigung, Nachschub, Ende der Spätschicht'],
  ['leitung', 'preise.erwachsene', 'gaeste', 'Zufriedenheit mit dem Preis'],
  ['leitung', 'preise.gastro', 'gaeste', 'Ausgaben beim Essen'],
  ['leitung', 'preise.shop', 'gaeste', 'Ausgaben in den Shops'],
  ['leitung', 'betriebe.*.faktor', 'gaeste', 'Preisniveau je Betrieb'],
  ['leitung', 'betriebe.*.von', 'gaeste', 'Öffnungszeit je Betrieb'],
  ['leitung', 'betriebe.*.bis', 'gaeste', 'Schluss je Betrieb'],
  ['leitung', 'betriebe.*.von', 'betrieb', 'Öffnungszeit der Küche'],
  ['leitung', 'betriebe.*.bis', 'betrieb', 'Schluss der Küche, so lange bleibt ihre Spätschicht'],
  ['leitung', 'einlassgrenze', 'gaeste', 'Einlassstopp'],
  ['leitung', 'kontingent.premium.plaetze', 'gaeste', 'Premium-Zugang'],
  ['leitung', 'kontingent.vip.plaetze', 'gaeste', 'VIP-Begleitung'],
  ['leitung', 'tag', 'gaeste', 'Zu welchem Tag die Besucherzahl gehört'],
  ['leitung', 'gaeste.erwartet', 'gaeste', 'Besucherzahl des Tages'],
  ['leitung', 'gaeste.nachfrage', 'gaeste', 'Besucherzahl nach einer Preisänderung mitten am Tag'],
  ['leitung', 'tagart', 'gaeste', 'Art des Tages'],
  ['leitung', 'tagart', 'betrieb', 'Mehr Ware in den Küchen an Spitzentagen'],
  ['leitung', 'hotels.*.belegt', 'gaeste', 'Hotelgäste nach belegten Zimmern'],
  ['leitung', 'hotels.*.belegt', 'betrieb', 'Hotelwäsche nach belegten Zimmern'],
  ['leitung', 'wetter', 'sicherheit', 'Gewittertag (als eigene Lage „wetter“)'],
  ['netze', 'fahrgeschaefte.*.frei', 'bahnen', 'Strom, Wasser und Antrieb da'],
  ['netze', 'fahrgeschaefte.*.strom', 'bahnen', 'Grund des Stillstands'],
  ['netze', 'fahrgeschaefte.*.wasser', 'bahnen', 'Grund des Stillstands'],
  ['netze', 'ortOhneStrom', 'betrieb', 'Küche ohne Strom'],
  ['netze', 'gaengeGesperrt', 'betrieb', 'Umleitung im Servicegang'],
  ['netze', 'strom.ok', 'sicherheit', 'Störfall Stromausfall'],
  ['netze', 'strom.quelle', 'sicherheit', 'Ganzer Park ohne Netz oder nur ein Kabel'],
  ['netze', 'kaelte.ok', 'sicherheit', 'Störfall Kälteanlage'],
  ['netze', 'anlagen.*.verschleiss', 'sicherheit', 'Störfälle des Tages: mehr Verschleiß, mehr Ausfälle'],
  ['netze', 'wartung.ausgefallen', 'leitung', 'Entscheidung: Reparatur'],
  ['netze', 'wartung.faellig', 'leitung', 'Entscheidung: Wartung'],
  ['netze', 'wartung.schaeden', 'leitung', 'Entscheidung: Reparatur an einer Leitung'],
  ...['strom', 'notstrom', 'kaelte', 'waerme', 'wasser', 'trinkwasser', 'daten', 'wlan'].map((n) => ['netze', n + '.ok', 'leitung', 'Netz gestört: kostet Zufriedenheit']),
  ['sicherheit', 'gestoppt', 'bahnen', 'Stopp und Freigabe der Zentrale'],
  ['sicherheit', 'gestoppt', 'gaeste', 'Fahrgeschäft steht'],
  ['sicherheit', 'gestoppt', 'leitung', 'Nach dem Neustart fragt der Ablauf der Zentrale, nicht die Leitung'],
  ['sicherheit', 'ablaeufe', 'gaeste', 'Gewitter: keine Zusatzabfertigung'],
  ['sicherheit', 'ablaeufe', 'leitung', 'Entscheidung: Störfall'],
  ['sicherheit', 'alarmstufe', 'leitung', 'Zufriedenheit bei Gelb und Rot'],
  ['sicherheit', 'alarmEmpfohlen', 'leitung', 'Entscheidung: Alarmstufe zurücknehmen'],
  ['sicherheit', 'zufriedenheit', 'leitung', 'Punkte des Tages'],
  ['sicherheit', 'gaengeGesperrt', 'betrieb', 'Umleitung im Servicegang'],
  ['betrieb', 'stationen.*.ist', 'bahnen', 'Bedienstand besetzt'],
  ['betrieb', 'stationen.*.soll', 'gaeste', 'Küche ohne Personal: Hier isst niemand'],
  ['betrieb', 'stationen.*.ist', 'gaeste', 'Küche ohne Personal: Hier isst niemand'],
  ['betrieb', 'stationen.*.pause', 'gaeste', 'Küche ohne Personal: Hier isst niemand'],
  ['betrieb', 'stationen', 'leitung', 'Entscheidung: Springer'],
  ['betrieb', 'betriebe.*.satz', 'gaeste', 'Anteil der Bestellungen, der auf den Teller kommt (Ware und Köpfe)'],
  ['betrieb', 'betriebe.*.ohneStrom', 'gaeste', 'Küche kalt: Hier isst gerade niemand'],
  ['betrieb', 'betriebe.*.vonHand', 'gaeste', 'Von Hand geschlossen'],
  ['betrieb', 'betriebe.*.ausverkauft', 'leitung', 'Nur Küchen mit einer Karte zählen beim Essen'],
  ['betrieb', 'betriebe.*.satz', 'leitung', 'Essen aus: Anteil, der fehlt'],
  ['betrieb', 'betriebe.*.ohneStrom', 'leitung', 'Essen aus: Küche kalt'],
  ['betrieb', 'lager', 'leitung', 'Essen aus, wenn keine Küche meldet'],
  ['betrieb', 'vorschlaege', 'leitung', 'Entscheidung: Bestellung'],
  ['betrieb', 'sauberkeit', 'gaeste', 'Zufriedenheit mit der Sauberkeit'],
  ['betrieb', 'sauberkeit', 'leitung', 'Zufriedenheit mit der Sauberkeit'],
  ['betrieb', 'toiletten', 'leitung', 'Überfällige Toiletten zählen als schmutzig'],
  ['bahnen', 'fahrgeschaefte.*.status', 'gaeste', 'Fahrgeschäft fährt oder steht'],
  ['bahnen', 'fahrgeschaefte.*.proStunde', 'gaeste', 'Tempo der Schlange'],
  ['bahnen', 'fahrgeschaefte.*.status', 'sicherheit', 'Störfall Bahnstillstand'],
  ['bahnen', 'fahrgeschaefte.*.festsitzend', 'sicherheit', 'Stillstand mit Gästen an Bord: Dann führt die Zentrale den Ablauf'],
  ['bahnen', 'fahrgeschaefte.*.anBord', 'sicherheit', 'Zahl der Gäste im Ablauf Bahnstillstand'],
  ['bahnen', 'fahrgeschaefte.*.defekt', 'sicherheit', 'Ursache im Ablauf Bahnstillstand'],
  ['bahnen', 'fahrgeschaefte.*.grund', 'sicherheit', 'Ursache im Ablauf Bahnstillstand'],
  ['bahnen', 'fahrgeschaefte.*.sensoren.verschleiss', 'sicherheit', 'Störfälle des Tages: mehr Verschleiß, mehr Ausfälle'],
  ['bahnen', 'fahrgeschaefte.*.status', 'netze', 'Last der Antriebe'],
  ['bahnen', 'fahrgeschaefte.*.sensoren.verschleiss', 'netze', 'Wartungsplan: Den Verschleiß der Fahrgeschäfte zählt nur bahnen'],
  ['bahnen', 'fahrgeschaefte.*.status', 'leitung', 'Entscheidung: Neustart oder Räumung'],
  ['bahnen', 'fahrgeschaefte.*.grund', 'leitung', 'Entscheidung: woran die Bahn steht'],
  ['bahnen', 'fahrgeschaefte.*.wartung', 'leitung', 'Entscheidung: Wartung'],
  ['bahnen', 'fahrgeschaefte.*.festsitzend', 'leitung', 'Evakuieren steht nur zur Wahl, wenn jemand festsitzt'],
  ['bahnen', 'fahrgeschaefte.*.wartezeit', 'leitung', 'Zufriedenheit: Wartezeiten'],
  ['gaeste', 'orte.*.schlange', 'bahnen', 'Auslastung der Züge'],
  ['gaeste', 'orte.*.wartezeit', 'bahnen', 'Wartezeit am Eingang: Anzeige und App sagen dieselbe Zahl'],
  ['gaeste', 'imPark', 'sicherheit', 'Personenzählung, bei einer Räumung bis zum letzten Gast'],
  ['gaeste', 'wege.*.dichte', 'sicherheit', 'Störfall überfüllte Gasse'],
  ['gaeste', 'essen', 'betrieb', 'Portionen je Minute'],
  ['gaeste', 'imPark', 'betrieb', 'Hunger, solange gaeste keine Portionen nennt'],
  ['gaeste', 'bereiche.*.personen', 'betrieb', 'Schmutz, Abfall und Toiletten'],
  ['gaeste', 'schutz.an', 'betrieb', 'Bei Gewitter fällt die Abendshow aus'],
  ['gaeste', 'raeumung', 'betrieb', 'Bei einer Räumung fällt die Abendshow aus'],
  // Gäste, Kasse und Umsatz zählt gaeste, leitung übernimmt den Stand der Minute davor.
  ...['tag', 'imPark', 'gekommen', 'vorDemTor', 'eingelassen', 'abgewiesen', 'gegangen', 'kommenNoch', 'hoechststand', 'einlass'].map((f) => ['gaeste', f, 'leitung', 'Gästezählung am Tor']),
  ['gaeste', 'umsatz', 'leitung', 'Umsatz von Gastronomie und Shops'],
  ['gaeste', 'hunger', 'leitung', 'Zufriedenheit'],
  ['gaeste', 'gedraenge.jetzt.dichte', 'leitung', 'Zufriedenheit: Gedränge'],
  ['gaeste', 'orte.*.typ', 'leitung', 'Wartezeit, wenn bahnen keine nennt'],
  ['gaeste', 'orte.*.wartezeit', 'leitung', 'Wartezeit, wenn bahnen keine nennt'],
];

const stueck = (e, PARK) => { const s = PARK.gaenge.stuecke[e.stueck]; return s && s.map((p) => p.join('/')).join('-'); };
const frage = (e, art, lies) => (lies('sicherheit').gestoppt.some((g) => g.bahn === e.ort) ? null : { art: 'vorlage', modul: 'gaeste', kennung: art + ':' + e.ort, sorte: 'gaeste', ort: e.ort, text: e.text, befehl: { art, ort: e.ort } });
const vomTisch = (e, art, lies) => (lies('leitung').entscheidungen.some((x) => x.modul === 'gaeste' && x.ort === e.ort) ? { art: 'erledigt', modul: 'gaeste', kennung: art + ':' + e.ort } : null);
const kaelte = (e, mehr) => ({ art: 'stoerung', was: 'anlage', anlage: 'kaelte-' + String(e.anlage).toLowerCase(), ...mehr });

/**
 * Was als Befehl läuft: [von, Ereignis, an, Befehl]. an: Modul oder Funktion des Ereignisses. Befehl: (Ereignis, { lies, PARK }) → Befehl oder null (nichts zu tun).
 * Nicht weitergereicht wird, was über die Lage läuft: sicherheit-fernstopp und -freigabe (LESEN: gestoppt). Als Befehl setzte der Stopp eine zweite Sperre von Hand, die niemand löst.
 */
export const BUND = [
  ...['bund-tag', 'bund-wetter'].map((art) => ['bund', art, 'netze', ({ wetter }) => { const { aussen, sonne, regen } = WETTER[wetter]; return { art: 'wetter', aussen, sonne, regen }; }]),
  // Der Tag fängt um 0:00 Uhr mit geschlossenen Toren an, ohne dass die Zentrale eines schließt: Beim Einstieg gleicht gaeste sie ab.
  ['bund', 'bund-tag', 'gaeste', (e, { lies }) => { const tor = lies('sicherheit').tore.flatMap((t, i) => (t.zu && !lies('gaeste').tore[i].zu ? [i] : [])); return tor.length ? { art: 'tore', tor, zu: true } : null; }],
  // An die Zentrale geht mit, wer entschieden hat (durch) und bei einem Störfall der Schritt, zu dem gefragt war (anlass: Ablauf#Schritt): Eine späte Antwort trifft nicht die nächste Frage.
  ['leitung', 'leitung-befehl', (e) => e.modul, (e) => (e.modul !== 'sicherheit' ? e.befehl : { ...e.befehl, durch: e.von, ...(e.befehl.art === 'entscheid' && e.anlass?.includes('#') && { schritt: e.anlass.split('#')[1] }) })],
  // Fragen der Wartenden (nur Simulation, in Casual macht es das Personal). Hat die Zentrale die Bahn gestoppt, fragt ihr Ablauf danach. Fährt sie wieder, ist die Frage vom Tisch.
  ['gaeste', 'gaeste-wartende', 'leitung', (e, { lies }) => frage(e, 'wasser', lies)],
  ['gaeste', 'gaeste-fenster', 'leitung', (e, { lies }) => frage(e, 'fenster', lies)],
  ['bahnen', 'bahnen-offen', 'leitung', (e, { lies }) => vomTisch(e, 'wasser', lies)],
  ['bahnen', 'bahnen-offen', 'leitung', (e, { lies }) => vomTisch(e, 'fenster', lies)],
  ['sicherheit', 'sicherheit-tor', 'gaeste', (e) => (e.tore.length ? { art: 'tore', tor: e.tore, zu: e.zu } : null)],
  ['sicherheit', 'sicherheit-umleitung', 'gaeste', (e) => ({ art: 'umleiten', weg: e.wegNr, an: true })],
  ['sicherheit', 'sicherheit-umleitung-ende', 'gaeste', (e) => ({ art: 'umleiten', weg: e.wegNr, an: false })],
  ['sicherheit', 'sicherheit-zeitfenster-neu', 'gaeste', (e) => ({ art: 'fenster', ort: e.bahn })],
  ['sicherheit', 'sicherheit-wasser-snacks', 'gaeste', (e) => ({ art: 'wasser', ort: e.bahn })],
  ['sicherheit', 'sicherheit-wasser-snacks', 'betrieb', (e, { lies }) => { const n = Object.values(lies('gaeste')?.orte ?? {}).find((o) => o.name === e.bahn)?.schlange; return n ? { art: 'aktion', portionen: n } : null; }],
  ['sicherheit', 'sicherheit-schutz-suchen', 'gaeste', () => ({ art: 'schutz', an: true })],
  ['sicherheit', 'sicherheit-schutz-ende', 'gaeste', () => ({ art: 'schutz', an: false })],
  ['sicherheit', 'sicherheit-evakuierung', 'gaeste', () => ({ art: 'raeumung' })],
  ['sicherheit', 'sicherheit-park-offen', 'gaeste', () => ({ art: 'entwarnung' })],
  ['sicherheit', 'sicherheit-raeumung-ende', 'gaeste', (e, { lies }) => (lies('gaeste')?.raeumung ? { art: 'entwarnung' } : null)],
  // Meldet netze den Ausfall selbst (Trafo), führt die Zentrale nur den Ablauf dazu: Das Netz von außen ist dann gesund und bleibt an. Ein durchtrenntes Kabel zählt nicht dazu, der Park hängt dann noch am Netz.
  ['sicherheit', 'sicherheit-stromausfall', 'netze', (e, { lies }) => (lies('netze')?.strom.quelle === 'netz' ? { art: 'stoerung', was: 'netz', dauer: 0 } : null)],
  ['sicherheit', 'sicherheit-strom-zurueck', 'netze', () => ({ art: 'stoerung', was: 'netz', ende: true })],
  // Der Ablauf meldet sich zweimal unter diesem Namen: beim Beginn ohne Stück (der Sensor hat noch nichts gefunden) und mit dem Fund. Erst der Fund geht weiter.
  ['sicherheit', 'sicherheit-rohrbruch', 'netze', (e, { PARK }) => (e.stueck === undefined ? null : { art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante: stueck(e, PARK) })],
  ['sicherheit', 'sicherheit-rohrbruch-behoben', 'netze', (e, { PARK }) => ({ art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante: stueck(e, PARK), ende: true })],
  ['sicherheit', 'sicherheit-kaelte-ausfall', 'netze', (e, { lies }) => (lies('netze')?.kaelte.anlagen[e.anlage] === 'gestört' ? null : kaelte(e))],
  ['sicherheit', 'sicherheit-kaelte-zurueck', 'netze', (e, { lies }) => (lies('netze')?.kaelte.anlagen[e.anlage] === 'gestört' ? kaelte(e, { ende: true }) : null)],
  ['sicherheit', 'sicherheit-folge', 'betrieb', (e) => (e.folge === 'kuehlware' ? { art: 'verderb' } : e.folge === 'gang' ? { art: 'gang', stueck: e.stueck, offen: false } : null)],
  ['sicherheit', 'sicherheit-folge-ende', 'betrieb', (e) => (e.folge === 'gang' ? { art: 'gang', stueck: e.stueck, offen: true } : null)],
];
const ZEILEN = new Map();
for (const zeile of BUND) { const k = zeile[0] + ' ' + zeile[1]; ZEILEN.set(k, [...(ZEILEN.get(k) ?? []), zeile]); }

/** Stellt zu, was seit dem letzten Mal in z.post liegt. b: { lies, PARK, gib(modul, befehl) → Antwort, zugestellt? }. Rückgabe: Zahl der Befehle. */
export function stelleZu(z, b) {
  const post = z.post; z.post = []; let n = 0;          // erst leeren: Was ein Befehl auslöst, liegt schon im Korb des nächsten Takts
  for (const { von, e } of post) for (const [, , an, befehl] of ZEILEN.get(von + ' ' + e.art)) {
    const ziel = typeof an === 'function' ? an(e) : an, was = MODULE[ziel] ? befehl(e, b) : null;
    if (!was) continue;
    const antwort = b.gib(ziel, was); n++;
    b.zugestellt?.({ von, ereignis: e.art, an: ziel, befehl: was, antwort });
  }
  return n;
}

/** Neuer Stand: reines JSON. rz: Würfel je Modul, post: was der nächste Takt zustellt. */
export function neu(PARK, seed = 1) {
  const z = { v: 1, seed: seed >>> 0, tag: 0, post: [], rz: {}, m: {} };
  REIHENFOLGE.forEach((m, i) => { z.m[m] = MODULE[m].neu(PARK, z.seed); z.rz[m] = (Math.imul(z.seed + 1, 0x9E3779B1) + i * 0x6D2B79F5) | 0; });
  return z;
}

/**
 * Alle sechs Module im Verbund. ctx: { PARK, modus, seed?, stand?, melde?, lies?, zugestellt? }
 * modus wird bei jedem Takt gelesen (umschalten geht jederzeit). stand: ein Speicherstand aus speichern(). melde bekommt jedes Ereignis mit modul, tag und minute.
 * lies: Lagen von außerhalb, heute nur wetter { sorte?, gewitterKm? }; wer es vorgibt, löst auch den Ablauf Gewitter der Zentrale selbst aus (ihr Plan setzt dann keinen). zugestellt: jeder weitergereichte Befehl mit Antwort (Leitstand, Tests).
 */
export function alle(ctx) {
  const { PARK } = ctx, z = ctx.stand ? entpacke(ctx.stand) : neu(PARK, ctx.seed), lagen = {}, C = {}; let t = { tag: z.tag || 1, minute: z.minute ?? 0, dt: 1 };
  const getaktet = new Set(z.tag ? REIHENFOLGE : []);   // Bevor ein Modul seinen ersten Takt hatte, gibt es keine Lage: Dann gilt bei den anderen die Vorgabe
  // Das Wetter des Tages kommt von außen, sonst aus dem Plan der Zentrale (vier Gewittertage im Monat) oder aus dem Wurf der Leitung.
  const wetter = (leser) => {
    const w = ctx.lies?.('wetter') ?? null, fest = monatsplan(z.seed, Math.floor((t.tag - 1) / 28)).gewitter.includes((t.tag - 1) % 28 + 1), sorte = w?.sorte ?? (fest ? 'gewitter' : leser === 'leitung' ? null : lies('leitung')?.wetter);
    return sorte || w ? { ...w, sorte, gewitter: !w && sorte === 'gewitter' } : null;
  };
  const lies = (m, leser) => {
    if (m === 'wetter') return wetter(leser);
    if (!getaktet.has(m)) return null;
    return lagen[m] ??= MODULE[m].lage(z.m[m], C[m]);
  };
  const melde = (von, e) => { ctx.melde?.({ modul: von, tag: t.tag, ...e, minute: Math.floor(e.minute ?? t.minute) }); if (ZEILEN.has(von + ' ' + e.art)) z.post.push({ von, e: { ...e } }); };
  for (const m of REIHENFOLGE) C[m] = {
    PARK, get modus() { return ctx.modus; }, lies: (x) => lies(x, m), melde: (e) => melde(m, e),
    rng() { let a = (z.rz[m] = (z.rz[m] + 0x6D2B79F5) | 0); a = Math.imul(a ^ (a >>> 15), 1 | a); a = (a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ a; return ((a ^ (a >>> 14)) >>> 0) / 4294967296; },
  };
  const gib = (m, b) => { if (!MODULE[m]) return { ok: false, text: `Das Modul ${m} gibt es nicht.` }; const a = MODULE[m].befehl(z.m[m], b, C[m]); delete lagen[m]; return a; };
  return {
    z, lies: (m) => lies(m), befehl: gib,
    tick(neuT) {
      t = { dt: 1, ...neuT }; z.minute = t.minute;
      for (const m of REIHENFOLGE) {
        MODULE[m].tick(z.m[m], t, C[m]); getaktet.add(m); delete lagen[m]; if (m === 'gaeste') delete lagen.bahnen; // sie zeigt die Schlangen dieser Minute, nicht die der letzten
        if (m !== 'leitung') continue;
        const wetter = lies('wetter').sorte, neuerTag = z.tag !== t.tag;
        if (neuerTag) { z.tag = t.tag; melde('bund', { art: 'bund-tag', ort: 'Park', schwere: 1, wetter, text: 'Ein neuer Tag beginnt.' }); }
        else if (z.wetter !== wetter) melde('bund', { art: 'bund-wetter', ort: 'Park', schwere: 1, wetter, text: `Das Wetter schlägt um: ${WETTER[wetter].wort}.` });
        z.wetter = wetter;
      }
      return stelleZu(z, { lies: (m) => lies(m), PARK, gib, zugestellt: ctx.zugestellt });
    },
    pruefe: () => REIHENFOLGE.flatMap((m) => MODULE[m].pruefe(z.m[m], C[m]).map((f) => `${m}: ${f}`)),
    speichern: () => packe(z),
  };
}

// Speicherstand: Die Gäste sind einige hundert gleich gebaute Einträge. Ihre Feldnamen stehen einmal, dahinter je Eintrag nur die Werte.
const packe = (z) => { const { ko, ...rest } = z.m.gaeste, namen = ko.length ? Object.keys(ko[0]) : []; return { ...z, m: { ...z.m, gaeste: { ...rest, ko: { namen, werte: ko.map((k) => namen.map((n) => k[n])) } } } }; };
const entpacke = (s) => { const z = structuredClone(s), { namen, werte } = z.m.gaeste.ko; z.m.gaeste.ko = werte.map((w) => Object.fromEntries(namen.map((n, i) => [n, w[i]]))); return z; };
