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
export const WETTER = { sonne: { aussen: 4, sonne: 0.8, regen: 0 }, regen: { aussen: 5, sonne: 0.2, regen: 4 }, schnee: { aussen: -1, sonne: 0.3, regen: 1 }, gewitter: { aussen: 7, sonne: 0.3, regen: 6 } };

/** Was über die Lage läuft: [von, Feld, an, wozu]. Ein Punkt trennt die Ebenen, * steht für jeden Eintrag. */
export const LESEN = [
  ['leitung', 'oeffnung.von', 'bahnen', 'Öffnung und Schluss der Fahrgeschäfte'],
  ['leitung', 'oeffnung.von', 'gaeste', 'Einlass und Heimweg'],
  ['leitung', 'preise.erwachsene', 'gaeste', 'Zufriedenheit mit dem Preis'],
  ['leitung', 'preise.gastro', 'gaeste', 'Ausgaben beim Essen'],
  ['leitung', 'preise.shop', 'gaeste', 'Ausgaben in den Shops'],
  ['leitung', 'betriebe.*.faktor', 'gaeste', 'Preisniveau je Betrieb'],
  ['leitung', 'betriebe.*.von', 'gaeste', 'Öffnungszeit je Betrieb'],
  ['leitung', 'einlassgrenze', 'gaeste', 'Einlassstopp'],
  ['leitung', 'kontingent.premium.plaetze', 'gaeste', 'Premium-Zugang'],
  ['leitung', 'gaeste.erwartet', 'gaeste', 'Besucherzahl des Tages'],
  ['leitung', 'tagart', 'gaeste', 'Art des Tages'],
  ['leitung', 'hotels.hafenhotel.belegt', 'gaeste', 'Hotelgäste nach belegten Zimmern'],
  ['leitung', 'hotels.polarhotel.belegt', 'betrieb', 'Hotelwäsche nach belegten Zimmern'],
  ['leitung', 'wetter', 'sicherheit', 'Gewittertag'],
  ['netze', 'fahrgeschaefte.*.frei', 'bahnen', 'Strom, Wasser und Antrieb da'],
  ['netze', 'ortOhneStrom', 'betrieb', 'Küche ohne Strom'],
  ['netze', 'gaengeGesperrt', 'betrieb', 'Umleitung im Servicegang'],
  ['netze', 'strom.ok', 'sicherheit', 'Störfall Stromausfall'],
  ['netze', 'strom.quelle', 'sicherheit', 'Ganzer Park ohne Netz oder nur ein Kabel'],
  ['netze', 'kaelte.ok', 'sicherheit', 'Störfall Kälteanlage'],
  ['netze', 'wartung.ausgefallen', 'leitung', 'Entscheidung: Reparatur'],
  ['sicherheit', 'gestoppt', 'bahnen', 'Stopp und Freigabe der Zentrale'],
  ['sicherheit', 'gestoppt', 'gaeste', 'Fahrgeschäft steht'],
  ['sicherheit', 'ablaeufe', 'gaeste', 'Gewitter: keine Zusatzabfertigung'],
  ['sicherheit', 'ablaeufe', 'leitung', 'Entscheidung: Störfall'],
  ['sicherheit', 'zufriedenheit', 'leitung', 'Punkte des Tages'],
  ['sicherheit', 'gangSperren', 'betrieb', 'Umleitung im Servicegang'],
  ['betrieb', 'stationen.*.ist', 'bahnen', 'Bedienstand besetzt'],
  ['betrieb', 'stationen.*.ist', 'leitung', 'Entscheidung: Springer'],
  ['betrieb', 'betriebe.*.satz', 'gaeste', 'Anteil der Bestellungen, der auf den Teller kommt (Ware und Köpfe)'],
  ['betrieb', 'betriebe.*.ohneStrom', 'gaeste', 'Küche kalt: Hier isst gerade niemand'],
  ['betrieb', 'betriebe.*.ausverkauft', 'leitung', 'Essen aus'],
  ['betrieb', 'vorschlaege', 'leitung', 'Entscheidung: Bestellung'],
  ['betrieb', 'sauberkeit', 'gaeste', 'Zufriedenheit mit der Sauberkeit'],
  ['bahnen', 'fahrgeschaefte.*.status', 'gaeste', 'Fahrgeschäft fährt oder steht'],
  ['bahnen', 'fahrgeschaefte.*.proStunde', 'gaeste', 'Tempo der Schlange'],
  ['bahnen', 'fahrgeschaefte.*.status', 'sicherheit', 'Störfall Bahnstillstand'],
  ['bahnen', 'fahrgeschaefte.*.status', 'netze', 'Last der Antriebe'],
  ['bahnen', 'fahrgeschaefte.*.status', 'leitung', 'Entscheidung: Neustart oder Räumung'],
  ['gaeste', 'orte.*.schlange', 'bahnen', 'Auslastung der Züge'],
  ['gaeste', 'imPark', 'sicherheit', 'Personenzählung, bei einer Räumung bis zum letzten Gast'],
  ['gaeste', 'wege.*.dichte', 'sicherheit', 'Störfall überfüllte Gasse'],
  ['gaeste', 'essen', 'betrieb', 'Portionen je Minute'],
  ['gaeste', 'bereiche.*.personen', 'betrieb', 'Schmutz, Abfall und Toiletten'],
  ['gaeste', 'hunger', 'leitung', 'Zufriedenheit'],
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
  ['bund', 'bund-tag', 'netze', (e) => ({ art: 'wetter', ...WETTER[e.wetter] })],
  // Der Tag fängt um 0:00 Uhr mit geschlossenen Toren an, ohne dass die Zentrale eines schließt: Beim Einstieg gleicht gaeste sie ab.
  ['bund', 'bund-tag', 'gaeste', (e, { lies }) => { const tor = lies('sicherheit').tore.flatMap((t, i) => (t.zu && !lies('gaeste').tore[i].zu ? [i] : [])); return tor.length ? { art: 'tore', tor, zu: true } : null; }],
  // anlass nennt bei einem Störfall den Schritt, zu dem gefragt war (Ablauf#Schritt): Eine späte Antwort trifft nicht die nächste Frage.
  ['leitung', 'leitung-befehl', (e) => e.modul, (e) => (e.befehl.art === 'entscheid' && e.anlass?.includes('#') ? { ...e.befehl, schritt: e.anlass.split('#')[1] } : e.befehl)],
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
  // Meldet netze den Ausfall selbst (Trafo, Kabel), führt die Zentrale nur den Ablauf dazu: Das Netz von außen ist dann gesund und bleibt an.
  ['sicherheit', 'sicherheit-stromausfall', 'netze', (e, { lies }) => (lies('netze')?.strom.ok ? { art: 'stoerung', was: 'netz', dauer: 0 } : null)],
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
 * lies: Lagen von außerhalb, heute nur wetter { sorte?, gewitterKm? }. zugestellt: jeder weitergereichte Befehl mit Antwort (Leitstand, Tests).
 */
export function alle(ctx) {
  const { PARK } = ctx, z = ctx.stand ? entpacke(ctx.stand) : neu(PARK, ctx.seed), lagen = {}, C = {}; let t = { tag: z.tag || 1, minute: 0, dt: 1 };
  const getaktet = new Set(z.tag ? REIHENFOLGE : []);   // Bevor ein Modul seinen ersten Takt hatte, gibt es keine Lage: Dann gilt bei den anderen die Vorgabe
  // Das Wetter des Tages kommt von außen, sonst aus dem Plan der Zentrale (vier Gewittertage im Monat) oder aus dem Wurf der Leitung.
  const wetter = (leser) => {
    const w = ctx.lies?.('wetter') ?? null, fest = monatsplan(z.seed, Math.floor((t.tag - 1) / 28)).gewitter.includes((t.tag - 1) % 28 + 1), sorte = w?.sorte ?? (fest ? 'gewitter' : leser === 'leitung' ? null : lies('leitung')?.wetter);
    return sorte || w ? { ...w, sorte, gewitter: sorte === 'gewitter' } : null;
  };
  const lies = (m, leser) => {
    if (m === 'wetter') return wetter(leser);
    if (!getaktet.has(m)) return null;
    return lagen[m] ??= MODULE[m].lage(z.m[m], C[m]);
  };
  const melde = (von, e) => { ctx.melde?.({ modul: von, tag: t.tag, minute: t.minute, ...e }); if (ZEILEN.has(von + ' ' + e.art)) z.post.push({ von, e: { ...e } }); };
  for (const m of REIHENFOLGE) C[m] = {
    PARK, get modus() { return ctx.modus; }, lies: (x) => lies(x, m), melde: (e) => melde(m, e),
    rng() { let a = (z.rz[m] = (z.rz[m] + 0x6D2B79F5) | 0); a = Math.imul(a ^ (a >>> 15), 1 | a); a = (a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ a; return ((a ^ (a >>> 14)) >>> 0) / 4294967296; },
  };
  const gib = (m, b) => { if (!MODULE[m]) return { ok: false, text: `Das Modul ${m} gibt es nicht.` }; const a = MODULE[m].befehl(z.m[m], b, C[m]); delete lagen[m]; return a; };
  return {
    z, lies: (m) => lies(m), befehl: gib,
    tick(neuT) {
      t = { dt: 1, ...neuT };
      for (const m of REIHENFOLGE) {
        MODULE[m].tick(z.m[m], t, C[m]); getaktet.add(m); delete lagen[m];
        if (m === 'leitung' && z.tag !== t.tag) { z.tag = t.tag; melde('bund', { art: 'bund-tag', ort: 'Park', schwere: 1, wetter: lies('wetter').sorte, text: 'Ein neuer Tag beginnt.' }); }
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
