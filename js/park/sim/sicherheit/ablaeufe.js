// Park-Simulation, Modul sicherheit: die neun Abläufe aus Detailbuch I als Zustandsautomaten.
// Ein Ablauf: neu() zieht einmal die Einzelheiten, schritte laufen der Reihe nach (dann = Sprung). Ein Schritt hat eine Dauer in Parkminuten
// oder eine Frage an den Parkleiter (frist in Minuten je Stufe, vorgabe = was die Zentrale wählt, verfall = was je Stufe schlechter wird).
// K ist der Kontext aus index.js (Teams, Meldungen, Alarmstufe, Bahnen). Texte sind kurz, deutsch und ohne Marken.
import { SEKTOREN, WELTEN, sektorVon, ortAn, abstand, feldMeter, mitte } from './geo.js';
import {
  aus, zwischen, uhr, stunde, fahrgeschaefte, punkte, GEHEN, AUSGANG,
  GEWITTER_KM, GEWITTER_RUHE_MIN, GENERATOR_SEK, ROHR_REPARATUR_MIN, HALLE_GRAD, DICHTE_GELB, DICHTE_ROT, RAEUMUNG_ZIEL_MIN, RAEUMUNG_HOECHSTENS_MIN, SANI_ZIEL_SEK, EVAKUIERUNG, ABLASS, GRENZEN,
} from './regeln.js';
import { EINTREFF, eintreff, gangVerzug, anfahrt, ortAus } from './eintreff.js';

const min = (sek) => sek / 60;
const rund = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n;
const welt = (o) => SEKTOREN[o.sektor] ?? 'Park';
const de = (x) => String(x).replace('.', ',');   // Zahlen im Text mit Komma

/** Zufälliger Punkt auf einem Weg, wahlweise nur in einer Welt. */
function aufWeg(PARK, r, sektor) {
  const wege = PARK.wege.map((w, i) => ({ w, i })).filter(({ w }) => !sektor || sektorVon(PARK, ...w.linie[Math.floor(w.linie.length / 2)]) === sektor);
  const { w, i } = aus(r, wege), s = Math.min(w.linie.length - 2, Math.floor(r() * (w.linie.length - 1))), t = r();
  const x = w.linie[s][0] + t * (w.linie[s + 1][0] - w.linie[s][0]), y = w.linie[s][1] + t * (w.linie[s + 1][1] - w.linie[s][1]);
  return { weg: i, ...ortAn(PARK, x, y, w.name) };
}
/** Der Weg, über den umgeleitet wird: der andere Weg, der den beiden Enden am nächsten kommt (kein Stichweg zu einem Bau). */
function umleitung(PARK, nr) {
  const hier = PARK.wege[nr], enden = [hier.linie[0], hier.linie[hier.linie.length - 1]];
  let best = null;
  PARK.wege.forEach((w, i) => {
    if (i === nr || w.name === hier.name || w.name.startsWith('Zugang')) return;
    const d = enden.reduce((s, e) => s + Math.min(...w.linie.map((p) => abstand(p, e))), 0);
    if (!best || d < best.d) best = { d, name: w.name };
  });
  return best.name;
}
/** Stücke des Gangnetzes, an denen der Wasserkreislauf hängt: [{ s, i }]. */
function wasserStuecke(P) {
  const ab = P.leitungen.findIndex((l) => l.name.startsWith('Wasserkreislauf')), bis = P.leitungen.findIndex((l, i) => i > ab && l.name);
  const wasser = P.leitungen.slice(ab, bis < 0 ? undefined : bis).flatMap((l) => l.linie.slice(1).map((p, i) => [l.linie[i], p])), nah = (a, b) => abstand(a, b) < 3;
  return P.gaenge.stuecke.map((s, i) => ({ s, i })).filter(({ s }) => wasser.some(([a, b]) => (nah(a, s[0]) && nah(b, s[1])) || (nah(a, s[1]) && nah(b, s[0]))));
}
const bahnNach = (PARK, b) => fahrgeschaefte(PARK).find((f) => f.name === b || (f.id && f.id === b));

/**
 * Evakuierung einer Bahn in Minuten ab der Anordnung: Anfahrt des Evakuierungsteams, Gäste nacheinander aus den Bügeln (je Helferpaar einer),
 * der letzte geht über den Steg und die Treppe. Das Zeitziel des Auftrags geht nicht ein, es wird daran gemessen.
 * kraefte: wie viele vom Evakuierungsteam kommen. Bei 0 räumt das Bedienpersonal, das schon da ist, mit einem Helferpaar.
 */
export function evakuierung(PARK, bahn, stelle, kraefte = 4, gesperrt = []) {
  const b = bahnNach(PARK, bahn), v = EVAKUIERUNG, hoehe = Math.abs(b.stellen[stelle].hoehe), paare = Math.max(1, Math.floor(kraefte / 2)), anSek = kraefte ? anfahrt(PARK, punkte(PARK).sanitaet, b.ort, gesperrt) : 0;
  const sek = anSek + b.plaetze * (b.name === 'Flug über die Arktis' ? v.liegendSek : v.gastSek) / paare + v.stegM / v.stegMs + hoehe / v.treppeMs;
  return { anSek, min: rund(min(sek)), hoehe };
}

/**
 * Wie viele vom Evakuierungsteam an eine stehende Bahn fahren: vier, und zwei mehr, solange das Zeitziel sonst nicht hält, höchstens das ganze Team (12).
 * Am Turm holt niemand die Gäste oben ab: Die Gondel sinkt mit dem Notablass zum Einstieg (dieselben Werte wie in bahnen), das Team steigt unten zu.
 */
export function einsatz(PARK, bahn, stelle, kraefte, gesperrt = []) {
  const b = bahnNach(PARK, bahn), turm = b.name === 'Leuchtturm der Winde', oben = b.stellen[stelle].hoehe;
  const e = evakuierung(PARK, bahn, turm ? 0 : stelle, kraefte, gesperrt);
  return { ...e, hoehe: Math.abs(oben), min: turm ? rund(e.min + Math.max(0, ABLASS.nachSek + oben / ABLASS.ms - e.anSek) / 60) : e.min };
}
export function trupp(PARK, bahn, stelle, gesperrt) { let n = 4; while (n < 12 && einsatz(PARK, bahn, stelle, n, gesperrt).min > bahnNach(PARK, bahn).evakMin) n += 2; return n; }

/** Einzelheiten, die ausloesen annimmt: je Feld die Prüfung (Rückgabe: der Wert, undefined = geht nicht) und was erlaubt ist. */
const WELT = [(P, v) => (WELTEN.includes(v) ? v : undefined), WELTEN.join(', ')], JANEIN = [(P, v) => (typeof v === 'boolean' ? v : undefined), 'true oder false'];
const spanne = ([von, bis]) => [(P, v) => (Number.isFinite(v) && v >= von && v <= bis ? v : undefined), `${von} bis ${bis}`];
const EINZELHEITEN = {
  kind: { sektor: WELT },
  bahn: { bahn: [(P, v) => bahnNach(P, v)?.name, 'Name oder Kennung eines Fahrgeschäfts'] },
  medizin: { ort: [ortAus, '{ x, y } in Metern auf begehbarem Gelände'], sektor: WELT, befund: [(P, v) => (Object.hasOwn(BEFUND, v) ? v : undefined), 'leicht, ernst, kritisch'] },
  gewitter: {},
  strom: { ausMin: spanne(GRENZEN.ausMin) },
  rohrbruch: { stueck: [(P, v) => wasserStuecke(P).find((e) => e.i === v)?.i, 'Nummer eines Gangstücks mit Wasserleitung'] },
  kaelte: { zweite: JANEIN },
  gasse: { weg: [(P, v) => (Number.isInteger(v) && P.wege[v] ? v : undefined), 'Nummer eines Wegs'], dichte: spanne(GRENZEN.dichte) },
  raeumung: { grund: [(P, v) => (typeof v === 'string' && v.trim() ? v : undefined), 'ein Text'], echt: JANEIN },
};
/** Prüft die Einzelheiten eines Befehls: { wunsch } mit den geprüften Werten oder { fehler } als Text. */
export function einzelheiten(PARK, art, b) {
  const wunsch = {};
  for (const [feld, [pruefung, erlaubt]] of Object.entries(EINZELHEITEN[art])) {
    if (b[feld] === undefined || b[feld] === null) continue;
    wunsch[feld] = pruefung(PARK, b[feld]);
    if (wunsch[feld] === undefined || wunsch[feld] === null) return { fehler: `${feld} passt nicht. Erlaubt: ${erlaubt}.` };
  }
  return { wunsch };
}

const BEFUND = { leicht: 'Kreislauf, ansprechbar, keine Lebensgefahr', ernst: 'Verdacht auf Bruch und Gehirnerschütterung, muss ins Krankenhaus', kritisch: 'Herzstillstand, der Defibrillator hat geschockt, Kreislauf wieder da' };

/** Warten auf den Parkschluss. Verlängert der Parkleiter inzwischen die Öffnung, wartet der Schritt weiter. */
const BIS_SCHLUSS = { dauer: (a, K) => Math.max(0, K.z.oeffnung.zu - (K.zeit % 1440)), warte: (a, K) => K.offen() };

export const ABLAEUFE = {
  // ───────────────────────────── 1. Verlorenes Kind ─────────────────────────────
  kind: {
    name: 'Verlorenes Kind', schwere: 2,
    neu(K, r, w) {
      const sektor = w.sektor ?? aus(r, WELTEN), info = punkte(K.PARK).info[sektor], fund = aufWeg(K.PARK, r, sektor);
      return { ort: info, fund, alter: zwischen(r, 3, 9), sucheMin: zwischen(r, 2, 6) };
    },
    folge: () => ({ art: 'ruf', wert: -1, text: 'Die Familie von gestern hat sich beschwert: Ihr Kind stand zu lange allein.' }),
    schritte: [
      { id: 'meldung', wer: ['Information (2 Mitarbeiter)', 'Zentrale: Funk'], dauer: () => 2,
        text: (a) => `Eltern melden am Infopunkt ${welt(a.ort)}: Ihr Kind (${a.daten.alter} Jahre) fehlt. Die Beschreibung geht per Funk an die Zentrale. Keine Durchsage.` },
      { id: 'kamera', wer: ['Zentrale: Kameras'], dauer: (a) => a.daten.sucheMin, wo: (a, K) => punkte(K.PARK).zentrale,
        text: (a) => `Die Zentrale sucht per Kamera. Nach ${a.daten.sucheMin} Minuten gefunden: ${a.daten.fund.name}.` },
      { id: 'schicken', wer: ['Parkleiter'], wo: (a) => a.daten.fund,
        frage: {
          text: (a) => `Das Kind steht allein an: ${a.daten.fund.name}. Wer geht hin?`,
          optionen: (a, K) => [
            ...(K.dienst('pr-' + a.ort.sektor) ? [{ id: 'praevention', text: `Präventionsteam ${welt(a.ort)} in Zivil: ruhig ansprechen` }] : []),
            { id: 'bereitschaft', text: 'Bereitschaftsteam mit dem Kart (bindet einen Trupp)' },
            { id: 'standard', text: 'Standardsicherheit in Dienstkleidung' },
          ],
          frist: 8, vorgabe: (a, K) => (K.dienst('pr-' + a.ort.sektor) ? 'praevention' : 'bereitschaft'),
          verfall: ['Die Eltern werden unruhig und suchen selbst.', 'Die Eltern verlangen eine Durchsage. Die bleibt verboten. Der Infopunkt ist blockiert.', 'Die Schichtleitung schickt jemanden in Zivil hin.'],
        } },
      { id: 'hin', wer: ['Präventionsteam'], wo: (a) => a.daten.fund,
        ein(a, K) {
          const wahl = a.wahl.schicken, wer = a.daten.geschickt ?? { praevention: 'pr-', standard: 'st-' }[wahl] + a.ort.sektor;
          a.mess.anSek = (wahl === 'bereitschaft' ? K.schickeBereit(a, a.daten.fund) : K.schicke(a, wer, wahl === 'standard' ? 2 : 1, a.daten.fund)).sek;
          if (wahl === 'standard' && !a.daten.ersatz) { a.fehler++; K.zuf(-1); }
        },
        dauer: (a) => min(a.mess.anSek) + 2,
        text: (a) => (a.wahl.schicken === 'standard' && !a.daten.ersatz
          ? 'Zwei Kräfte in Dienstkleidung gehen hin. Das Kind erschrickt und weint. Erst die Präventionskraft, die dazukommt, kniet sich hin und beruhigt es.'
          : `${a.wahl.schicken === 'bereitschaft' || a.daten.ersatz ? 'Der Bereitschaftstrupp in Zivil' : 'Eine Präventionskraft'} ist nach ${Math.round(a.mess.anSek)} Sekunden da, kniet sich auf Augenhöhe und beruhigt das Kind.`) },
      { id: 'zusammen', wer: ['Präventionsteam', 'Information'], dauer: (a) => min(1.3 * abstand([a.daten.fund.x, a.daten.fund.y], [a.ort.x, a.ort.y]) / GEHEN.kind),
        text: (a) => `Das Team bringt das Kind zum Infopunkt ${welt(a.ort)}. Die Eltern warten im Kinderwarteraum. Zusammenführung.` },
      { id: 'abschluss', wer: ['Zentrale: Leitung'], dauer: () => 1, text: () => 'Protokoll in der Zentrale. Das Team ist wieder frei. Es gab keine Durchsage.' },
    ],
  },

  // ───────────────────────────── 2. Bahnstillstand mit Evakuierung ─────────────────────────────
  bahn: {
    name: 'Bahnstillstand', schwere: 3, schwer: true,
    neu(K, r, w) {
      // Was bahnen weiß, gilt: wer an Bord sitzt und was kaputt ist. Aus dem Zeitplan trifft es eine Bahn, in der gerade jemand sitzt. Ohne das Modul: eine volle Einheit, Ursache offen.
      const lage = Object.values(K.ctx.lies('bahnen')?.fahrgeschaefte ?? {}), von = (f) => lage.find((o) => o.name === f.name), alle = fahrgeschaefte(K.PARK), besetzt = alle.filter((f) => von(f)?.anBord > 0);
      const b = bahnNach(K.PARK, w.bahn) ?? aus(r, besetzt.length ? besetzt : alle), o = von(b), wurf = r(), stelle = zwischen(r, 0, b.stellen.length - 1);
      return { ort: b.ort, bahn: b.name, bahnId: b.id, plaetze: b.plaetze, anBord: o?.anBord ?? b.plaetze, ursache: o?.defekt ?? (o?.festsitzend > 0 && o.grund ? o.grund : null), zielMin: b.evakMin, einheit: b.einheit, stelleNr: stelle, stelle: b.stellen[stelle].name,
        befund: w.befund ?? (wurf < 0.35 ? 'frei' : wurf < 0.65 ? 'unsicher' : 'defekt'), klappt: r() < 0.5, pruefMin: zwischen(r, 6, 12), sperreMin: zwischen(r, 45, 120) };
    },
    // Weich: Die Bahn öffnet am nächsten Tag pünktlich, der Fehler kostet Überstunden und Ruf.
    folge: (a) => ({ art: 'bahn-pruefung', bahn: a.daten.bahn, bahnId: a.daten.bahnId, wert: -1, ueberstunden: 16, text: `Sonderprüfung nach dem verschleppten Stillstand: Zwei Techniker haben die Nacht an ${a.daten.bahn} verbracht, 16 Überstunden. Die Bahn öffnet pünktlich.` }),
    schritte: [
      { id: 'halt', wer: ['Zentrale: Bahnstatus', 'Bedienstand'], dauer: () => 0.5, ein: (a, K) => K.stoppe([a.daten.bahn], 'Stillstand', a),
        text: (a) => `Die Blocksicherung hält ${a.daten.bahn} sicher an. ${a.daten.einheit} steht ${a.daten.stelle}, ${!a.daten.anBord ? 'an Bord ist niemand' : `${a.daten.anBord > a.daten.plaetze ? 'insgesamt ' : ''}${a.daten.anBord} Gäste an Bord`}.` },
      { id: 'durchsage', wer: ['Bedienstand'], dauer: () => 1, text: () => 'Durchsage vom Bedienstand an die Fahrgäste: Alle bleiben sitzen, die Bügel bleiben zu, Hilfe ist unterwegs.' },
      { id: 'technik', wer: ['Technik: Bahnen (2)'], dauer: (a) => a.daten.pruefMin,
        text: (a) => `Zwei Techniker fahren mit dem Kart hin und prüfen ${a.daten.pruefMin} Minuten lang.` },
      { id: 'wasser', wer: ['Parkleiter'],
        frage: {
          text: (a, K) => `Die Wartenden stehen seit ${Math.round(K.zeit - a.start)} Minuten. Wasser und Snacks ausgeben?`,
          optionen: () => [{ id: 'ja', text: 'Ja, aus dem Zusatzbestand im Dampfkessel' }, { id: 'nein', text: 'Nein' }],
          frist: 8, vorgabe: () => 'ja',
          verfall: ['Im Wartebereich wird gemurrt.', 'Die ersten Gäste verlangen ihr Geld zurück.', 'Die Schichtleitung lässt Wasser ausgeben.'],
          nach(a, K, wahl) { K.zuf(wahl === 'ja' ? 1 : -1); if (wahl === 'ja') K.melde({ art: 'sicherheit-wasser-snacks', ziel: 'betrieb', schwere: 1, bahn: a.daten.bahn, ort: a.ort.name, text: `Wasser und Snacks für die Wartenden an ${a.daten.bahn}.` }); },
        } },
      { id: 'weiter', wer: ['Parkleiter', 'Technik: Bahnen'],
        frage: {
          text: (a) => `Befund der Technik: ${a.daten.ursache ?? { frei: 'Sensor hatte einen Aussetzer', unsicher: 'Ursache unklar', defekt: 'Bremse defekt' }[a.daten.befund]}, ${{ frei: 'die Bahn ist in Ordnung', unsicher: 'ein Neustart kann klappen', defekt: 'kein Neustart möglich' }[a.daten.befund]}. Neustart oder Evakuierung?`,
          optionen: (a) => [...(a.daten.befund === 'defekt' ? [] : [{ id: 'neustart', text: 'Neustart mit Leerfahrt' }]), { id: 'evakuierung', text: `Geführte Evakuierung über den Steg (Zeitziel ${a.daten.zielMin} Minuten)` }],
          frist: 6, vorgabe: (a) => (a.daten.befund === 'frei' ? 'neustart' : 'evakuierung'), not: () => 'evakuierung',
          verfall: ['Die Fahrgäste werden unruhig.', 'Ein Fahrgast klagt über den Kreislauf.', 'Die Schichtleitung ordnet die Evakuierung an.'],
        },
        dann: (a) => a.wahl.weiter },
      { id: 'neustart', wer: ['Technik: Bahnen', 'Bedienstand'], dauer: () => 4,
        ein(a) { a.daten.neustartOk = a.daten.befund === 'frei' || a.daten.klappt; if (!a.daten.neustartOk) a.fehler++; },
        text: (a) => (a.daten.neustartOk ? 'Neustart: Die Fahrgäste kommen in die Station. Leerfahrt, dann Freigabe im System.' : 'Der Neustart schlägt fehl. Die Bahn steht weiter. Jetzt bleibt nur die Evakuierung.'),
        dann: (a) => (a.daten.neustartOk ? 'zeitfenster' : 'evakuierung') },
      { id: 'evakuierung', wer: ['Notfall- und Evakuierungsteam (4 bis 12)', 'Bedienpersonal'],
        ein(a, K) {
          const n = K.binde(a, 'notfall', trupp(K.PARK, a.daten.bahn, a.daten.stelleNr, K.z.gangSperren), a.ort), e = einsatz(K.PARK, a.daten.bahn, a.daten.stelleNr, n, K.z.gangSperren);
          a.daten.evakuiert = true; a.daten.helfer = n ? `Das Notfall- und Evakuierungsteam ist mit ${n} Kräften nach ${e.anSek} Sekunden da und` : 'Das Evakuierungsteam ist nicht frei. Das Bedienpersonal';
          a.mess.evakAnSek = e.anSek; a.mess.evakHoeheM = rund(e.hoehe); a.mess.evakMin = e.min; a.mess.evakZielMin = a.daten.zielMin; K.stufeSoll(a, 'gelb');
          if (e.min > a.daten.zielMin) K.zuf(-1);
        },
        dauer: (a) => a.mess.evakMin,
        text: (a) => `${a.daten.helfer} ${a.daten.anBord ? `führt ${a.daten.anBord} Gäste über Steg und Treppe hinunter` : 'geht die Strecke ab, an Bord ist niemand'}. Gerechnet: ${de(a.mess.evakMin)} Minuten ab der Anordnung${a.daten.anBord > a.daten.plaetze ? ' je Einheit' : ''}, Zeitziel ${a.daten.zielMin}${a.mess.evakMin > a.daten.zielMin ? ': nicht gehalten' : ''}.` },
      { id: 'zeitfenster', wer: ['Zentrale: Bahnstatus'], dauer: () => 2,
        ein: (a, K) => K.melde({ art: 'sicherheit-zeitfenster-neu', ziel: 'gaeste', schwere: 1, bahn: a.daten.bahn, bahnId: a.daten.bahnId, ort: a.ort.name, text: `Zeitfenster für ${a.daten.bahn} werden neu vergeben.` }),
        text: (a) => `Die Zeitfenster der Wartenden an ${a.daten.bahn} werden neu vergeben.` },
      { id: 'abschluss', wer: ['Zentrale: Leitung'], dauer: () => 1,
        // War nichts kaputt, reicht nach der Evakuierung eine Leerfahrt.
        ein(a, K) { if (a.daten.befund === 'frei') a.daten.sperreMin = 10; if (a.daten.evakuiert) K.stoppe([a.daten.bahn], 'Technik', a, K.zeit + a.daten.sperreMin); else K.gibFrei([a.daten.bahn], a); },
        text: (a) => (a.daten.evakuiert ? `${a.daten.bahn} bleibt ${a.daten.sperreMin} Minuten zu, bis die Technik sie freigibt.` : `${a.daten.bahn} läuft wieder.`) },
    ],
  },

  // ───────────────────────────── 3. Medizinischer Notfall ─────────────────────────────
  medizin: {
    name: 'Medizinischer Notfall', schwere: 3, schwer: true,
    neu(K, r, w) {
      const ort = w.ort ?? aufWeg(K.PARK, r, w.sektor), wurf = r();
      return { ort, befund: w.befund ?? (wurf < 0.55 ? 'leicht' : wurf < 0.88 ? 'ernst' : 'kritisch'), begleitung: aus(r, ['allein', 'mit Partner', 'mit zwei Kindern']), anflugMin: zwischen(r, 9, 14), quelle: aus(r, ['kamera', 'funk']) };
    },
    folge: () => ({ art: 'ruf', wert: -3, text: 'Der Notfall von gestern steht in der Zeitung: Die Leitung habe gezögert.' }),
    schritte: [
      { id: 'meldung', wer: ['Zentrale: Kameras', 'Zentrale: Funk'], dauer: () => 1,
        ein(a, K) { if (a.daten.quelle === 'kamera') K.kiMeldung('sturz', a.ort, 'bestätigt'); },
        text: (a) => (a.daten.quelle === 'kamera' ? `Die Kamera meldet einen Sturz: ${a.ort.name}. Ein Mensch am Kameraplatz sieht hin und bestätigt.` : `Ein Mitarbeiter meldet per Funk eine reglose Person: ${a.ort.name}.`) },
      { id: 'ersthelfer', wer: ['Mitarbeiter vor Ort (Ersthelfer)'],
        ein(a, K) {
          const e = eintreff(a.ort.x, a.ort.y), s = K.schickeSani(a, a.ort);
          a.mess.defiNr = e.defi.nr + 1; a.mess.defiWegM = e.defi.wegM; a.mess.defiSek = Math.round(2 * e.defi.wegM / GEHEN.helfer);
          a.mess.saniSek = s.sek; a.mess.station = EINTREFF.stationen[s.station ?? e.station.nr].name; a.daten.alarm = K.zeit;
          a.daten.helfer = s.station === undefined ? s.name + ', nachts für die Sanitäter' : 'Sanitäter, ' + s.name;
        },
        dauer: (a) => Math.max(0.5, min(a.mess.defiSek)),
        text: (a) => `Ein Mitarbeiter beginnt mit der Ersten Hilfe. Ein zweiter holt Defibrillator Nr. ${a.mess.defiNr}: ${a.mess.defiWegM} m hin, nach ${a.mess.defiSek} Sekunden zurück.` },
      { id: 'sanitaeter', wer: ['Sanitäter (2)'], dauer: (a, K) => Math.max(0, a.daten.alarm + min(a.mess.saniSek) - K.zeit),
        text: (a) => `Hilfe ist ${a.mess.saniSek} Sekunden nach dem Alarm da (${a.daten.helfer}). Ziel: unter ${SANI_ZIEL_SEK}.` },
      { id: 'versorgung', wer: ['Sanitäter (2)'], dauer: () => 3, text: (a) => `${a.daten.ersatz ? 'Die Bereitschaft versorgt' : 'Die Sanitäter versorgen'}. Befund: ${BEFUND[a.daten.befund]}.` },
      { id: 'transport', wer: ['Parkleiter', 'Sanitäter'],
        ein(a, K) { if (a.daten.vorab) K.waehle(a, 'luftrettung', 'parkleiter'); },
        frage: {
          text: (a) => `Befund: ${BEFUND[a.daten.befund]}. Wie geht es weiter?`,
          optionen: (a) => [
            { id: 'station', text: `In die ${a.mess.station} bringen` },
            { id: 'notarzt', text: 'Notarztwagen über die Ringstraße' },
            { id: 'luftrettung', text: 'Luftrettung anfordern, Landung am Hubschrauberlandeplatz' },
          ],
          frist: 5, vorgabe: (a) => ({ leicht: 'station', ernst: 'notarzt', kritisch: 'luftrettung' }[a.daten.befund]),
          verfall: ['Die Helfer fragen über Funk nach.', 'Die Angehörigen werden laut. Schaulustige bleiben stehen.', 'Der Notarzt entscheidet selbst.'],
          nach(a, K, wahl) {
            const rang = { station: 0, notarzt: 1, luftrettung: 2 }, soll = { leicht: 0, ernst: 1, kritisch: 2 }[a.daten.befund];
            a.daten.zuWenig = rang[wahl] < soll; a.daten.zuViel = wahl === 'luftrettung' && soll < 2;
            if (a.daten.zuWenig || a.daten.zuViel) a.fehler++;
            if (a.daten.zuWenig) { K.zuf(-2); a.daten.weg = ['station', 'notarzt', 'luftrettung'][soll]; } else a.daten.weg = wahl;
            if (a.daten.weg === 'luftrettung') a.daten.gerufen ??= K.zeit;
          },
        },
        dann: (a) => (a.daten.zuWenig ? 'nachfordern' : a.daten.weg) },
      { id: 'nachfordern', wer: ['Sanitäter', 'Notarzt'], dauer: () => 5,
        text: (a) => `Die Helfer widersprechen: Das reicht nicht. Fünf Minuten gehen verloren, dann wird nachgefordert: ${a.daten.weg === 'luftrettung' ? 'Luftrettung' : 'Notarztwagen'}.`,
        ein(a, K) { if (a.daten.weg === 'luftrettung') a.daten.gerufen = K.zeit + 5; },
        dann: (a) => a.daten.weg },
      { id: 'station', wer: ['Sanitäter (2)'], wo: (a, K) => punkte(K.PARK).stationen.find((s) => s.name === a.mess.station) ?? a.ort,
        ein(a) { a.mess.stationWegM = eintreff(a.ort.x, a.ort.y).station.wegM; },
        dauer: (a) => min(a.mess.stationWegM / GEHEN.trage) + 5,
        text: (a) => `${a.daten.ersatz ? 'Die Bereitschaft bringt' : 'Die Sanitäter bringen'} die Person mit der Trage in die Station (${a.mess.stationWegM} m). Dort wird sie weiter versorgt.`,
        dann: () => 'betreuung' },
      { id: 'notarzt', wer: ['Notarztwagen', 'Standardsicherheit (Zaun)'],
        ein(a, K) { const n = eintreff(a.ort.x, a.ort.y).naw; a.mess.nawSek = n.sek; a.mess.nawUeber = n.ueber; K.binde(a, 'st-zaun', 2, a.ort); },
        dauer: (a) => min(a.mess.nawSek) + 6,
        text: (a) => `Der eigene Notarztwagen fährt von Station 1 über die Ringstraße zum ${a.mess.nawUeber} und im Schritttempo weiter: ${a.mess.nawSek} Sekunden. Übergabe, Abfahrt ins Krankenhaus.`,
        dann: () => 'betreuung' },
      { id: 'luftrettung', wer: ['Zentrale: Funk', 'Parkfeuerwehr', 'Notarztwagen'],
        ein(a, K) {
          const n = eintreff(a.ort.x, a.ort.y).naw;
          a.mess.nawSek = n.sek; a.mess.zumLandeplatzSek = n.sek + 240 + n.zumLandeplatzSek; a.mess.anflugMin = a.daten.anflugMin;
          a.daten.landung = a.daten.gerufen + a.daten.anflugMin;
          K.luftrettung(a); K.stufeSoll(a, 'gelb'); K.binde(a, 'st-zaun', 2, punkte(K.PARK).landeplatz);
        },
        dauer: (a) => min(a.mess.zumLandeplatzSek),
        text: (a) => `Die Luftrettung ist angefordert, Anflug ${a.daten.anflugMin} Minuten. Die Parkfeuerwehr sichert den Landeplatz. Der Notarztwagen holt die Person und fährt über die Ringstraße zum Landeplatz: ${Math.round(a.mess.zumLandeplatzSek / 60)} Minuten.` },
      { id: 'landung', wer: ['Luftrettung', 'Parkfeuerwehr'], wo: (a, K) => punkte(K.PARK).landeplatz, dauer: (a, K) => Math.max(0, a.daten.landung - K.zeit) + 6,
        text: (a) => `Der Rettungshubschrauber landet um ${uhr(a.daten.landung)} Uhr. Übergabe, Abflug.`, aus: (a, K) => K.luftrettung(null) },
      { id: 'betreuung', wer: ['Präventionsteam (1)', 'Information'], dauer: () => 10, ein: (a, K) => { a.daten.betreuer = K.schicke(a, K.pr(a.ort), 1, a.ort).ersatz ? 'Eine Kraft der Bereitschaft' : 'Eine Präventionskraft'; },
        text: (a) => ({ allein: `Die Person war allein. ${a.daten.betreuer} ruft die Angehörigen an.`, 'mit Partner': `${a.daten.betreuer} bleibt beim Partner und organisiert die Fahrt ins Krankenhaus.`, 'mit zwei Kindern': `Zwei Kinder bleiben zurück. Sie sind keine Minute allein: ${a.daten.betreuer} bleibt bei ihnen im Kinderwarteraum, bis Angehörige da sind.` }[a.daten.begleitung]) },
      { id: 'abschluss', wer: ['Sanitäter', 'Zentrale: Leitung'], dauer: () => 2, text: () => 'Einsatzstelle frei. Material aufgefüllt, Protokoll geschrieben.' },
    ],
  },

  // ───────────────────────────── 4. Gewitter ─────────────────────────────
  gewitter: {
    name: 'Gewitter', schwere: 3, schwer: true, einmal: true,   // einmal: trifft den ganzen Park, läuft nie doppelt
    neu(K, r) {
      const tempo = zwischen(r, 25, 45), nah = zwischen(r, 0, 8), drin = Math.round(2 * (GEWITTER_KM - nah) / tempo * 60 * (0.6 + 0.4 * r()));
      return { ort: punkte(K.PARK).zentrale, tempo, nah: K.blitzKm() ?? nah, km: K.blitzKm(), blitzMin: drin, aussen: fahrgeschaefte(K.PARK).filter((f) => f.aussen).map((f) => f.name) };
    },
    beginn: (a, K) => (K.offen() ? 'Gewitter zieht auf. Die Bahnen im Freien schließen, in den Hallen geht es weiter.' : 'Gewitter zieht auf.'),
    folge: () => ({ art: 'auflage', bis: 720, text: 'Nach dem Gewitter von gestern verlangt die Aufsicht doppelte Besetzung bis 12 Uhr.' }),
    schritte: [
      // Der letzte Blitz ist eine Vorhersage. Meldet die Welt Blitze, gilt ihre Ortung (blitzortung in index.js)
      { id: 'warnung', wer: ['Zentrale: Bahnstatus'], dauer: () => 1, ein: (a, K) => { a.daten.letzterBlitz = a.daten.km == null ? K.zeit + a.daten.blitzMin : K.zeit; },
        text: (a) => (a.daten.km == null ? `Blitzortung: Gewitter in ${GEWITTER_KM} km, zieht mit ${a.daten.tempo} km/h heran.` : `Blitzortung: Blitze ${a.daten.km} km vom Park.`) },
      { id: 'schliessen', wer: ['Parkleiter'],
        frage: {
          text: (a, K) => `Blitze näher als ${GEWITTER_KM} km (jetzt etwa ${a.daten.km ?? Math.max(a.daten.nah, Math.round(GEWITTER_KM - a.daten.tempo * (K.zeit - a.start) / 60))} km). Außenbahnen schließen?`,
          optionen: (a) => [{ id: 'schliessen', text: 'Außenbahnen jetzt schließen und räumen' }, ...(a.daten.gewartet ? [] : [{ id: 'warten', text: 'Noch fünf Minuten beobachten' }])],
          frist: 5, vorgabe: () => 'schliessen', not: () => 'schliessen',
          verfall: ['Das Gewitter kommt näher. Die Bahnen fahren noch.', 'Erste Böen. Der Leuchtturm schwankt im Wind.', 'Die Schichtleitung stoppt die Außenbahnen aus der Zentrale.'],
          nach(a, K, wahl) { if (wahl === 'warten') { a.daten.gewartet = true; a.fehler++; } },
        },
        dann: (a) => (a.wahl.schliessen === 'warten' ? 'beobachten' : 'raeumen') },
      { id: 'beobachten', wer: ['Zentrale: Bahnstatus'], dauer: () => 5, text: () => 'Fünf Minuten später: Das Gewitter ist näher. Die Regel sagt: schließen, sobald Blitze näher als 20 km sind.', dann: () => 'schliessen' },
      { id: 'raeumen', wer: ['Bedienstände', 'Zentrale: Bahnstatus'],
        ein(a, K) { a.daten.zuSpaet = !a.daten.wieder && a.eskalation >= 3; K.stoppe(a.daten.aussen, 'Gewitter', a); K.stufeSoll(a, 'gelb'); if (a.daten.zuSpaet) K.zuf(-3); },
        dauer: (a) => (a.daten.zuSpaet ? 16 : 6),
        text: (a) => (a.daten.zuSpaet
          ? `Fernstopp für ${a.daten.aussen.length} Außenbahnen. Züge stehen auf der Strecke und werden im Regen über die Stege geräumt.`
          : `${a.daten.wieder ? 'Es blitzt wieder. ' : ''}${a.daten.aussen.length} Außenbahnen fahren die Runde zu Ende und schließen: ${a.daten.aussen.join(', ')}. Keine Kapazitätserhöhung, solange die Zelle bestätigt ist.`) },
      { id: 'leiten', wer: ['Präventionsteam', 'Standardsicherheit', 'Zentrale: Funk'],
        ein(a, K) { for (const w of WELTEN) { K.binde(a, 'pr-' + w, 2, punkte(K.PARK).weltMitte[w]); K.binde(a, 'st-' + w, 2, punkte(K.PARK).weltMitte[w]); } K.durchsage('Ruhige Durchsage: Ein Gewitter zieht auf. Bitte gehen Sie in die Hallen und Restaurants.', a); K.melde({ art: 'sicherheit-schutz-suchen', ziel: 'gaeste', schwere: 2, ort: 'Park', text: 'Gäste gehen in Hallen und Restaurants.' }); },
        dauer: (a, K) => 10 * K.langsam(a),
        text: (a, K) => `Ruhige Durchsage und Hinweis in der App: Gäste gehen in Hallen und Restaurants. Prävention und Standardsicherheit lenken.${K.langsam(a) > 1 ? ' Ohne doppelte Besetzung dauert das länger.' : ''}` },
      { id: 'abwarten', wer: ['Zentrale: Bahnstatus'], dauer: (a, K) => Math.max(0, a.daten.letzterBlitz + GEWITTER_RUHE_MIN - K.zeit), ein: (a, K) => K.loese(a),
        aus: (a, K) => K.melde({ art: 'sicherheit-schutz-ende', ziel: 'gaeste', schwere: 1, ort: 'Park', text: 'Das Gewitter ist vorbei. Die Gäste kommen aus den Hallen.' }),
        text: (a) => a.daten.blitzt ? `Das Gewitter steht über dem Park, Blitze in ${a.daten.km} km. Freigabe erst nach ${GEWITTER_RUHE_MIN} Minuten ohne Blitz.` : `Das Gewitter zieht durch. Letzter Blitz im Umkreis um ${uhr(a.daten.letzterBlitz)} Uhr. Freigabe frühestens um ${uhr(a.daten.letzterBlitz + GEWITTER_RUHE_MIN)} Uhr: ${GEWITTER_RUHE_MIN} Minuten ohne Blitz.` },
      { id: 'freigabe', wer: ['Parkleiter'],
        frage: {
          text: () => `Seit ${GEWITTER_RUHE_MIN} Minuten kein Blitz. Außenbahnen freigeben?`,
          optionen: () => [{ id: 'freigeben', text: 'Außenbahnen freigeben' }],
          frist: 10, vorgabe: () => 'freigeben',
          verfall: ['Der Himmel ist ruhig. Die Bahnen stehen.', 'Gäste fragen an den Stationen nach.', 'Die Schichtleitung gibt die Bahnen frei.'],
        } },
      { id: 'anlauf', wer: ['Bedienstände', 'Technik: Bahnen'], dauer: () => 5, ein: (a, K) => K.gibFrei(a.daten.aussen, a),
        text: (a, K) => (K.offen() ? 'Leerfahrt auf jeder Außenbahn, dann öffnen die Stationen wieder.' : 'Die Außenbahnen sind frei. Sie öffnen wieder mit dem Park.') },
      { id: 'abschluss', wer: ['Zentrale: Leitung'], dauer: () => 1, text: () => 'Keine Außenbahn ist mehr gesperrt. Protokoll geschrieben.' },
    ],
  },

  // ───────────────────────────── 5. Stromausfall ─────────────────────────────
  strom: {
    name: 'Stromausfall', schwere: 3, schwer: true, einmal: true,
    beginn: (a, K) => (K.offen() ? 'Stromausfall. Die Bahnen halten sicher, das Notlicht brennt.' : 'Stromausfall. Das Notlicht brennt.'),
    neu(K, r, w) {
      const alle = fahrgeschaefte(K.PARK), schienen = alle.filter((f) => f.id), zuege = zwischen(r, 2, 4), haengt = [];
      for (let i = 0; i < zuege; i++) { const b = schienen.splice(zwischen(r, 0, schienen.length - 1), 1)[0]; haengt.push({ bahn: b.name, stelle: zwischen(r, 0, b.stellen.length - 1) }); }
      return { ort: punkte(K.PARK).zentrale, zuege, haengt, ursache: aus(r, ['Kabelfehler in der Ringleitung', 'Schutzschalter im Trafo hat ausgelöst', 'Störung beim Netzbetreiber']), ausMin: w.ausMin ?? zwischen(r, 20, 50), alle: alle.map((f) => f.name) };
    },
    folge: () => ({ art: 'kuehlware', ziel: 'betrieb', wert: 1, text: 'Die Kühlräume liefen gestern zu lange auf Batterie: Die Frischware eines Tages ist verdorben.' }),
    schritte: [
      { id: 'ausfall', wer: ['Zentrale', 'Technik: Energie'], dauer: () => min(GENERATOR_SEK), wo: (a, K) => punkte(K.PARK).energie,
        ein(a, K) { a.daten.netzDa = K.zeit + a.daten.ausMin; K.stoppe(a.daten.alle, 'Stromausfall', a); K.stufeSoll(a, 'gelb'); K.melde({ art: 'sicherheit-stromausfall', ziel: 'netze', schwere: 2, ort: 'Energiezentrale', text: 'Netz ausgefallen.' }); },
        text: () => 'Das Netz ist weg. Der Batteriepuffer hält Zentrale und Notlicht.' },
      { id: 'generator', wer: ['Technik: Energie'], dauer: () => 1, wo: (a, K) => punkte(K.PARK).energie, text: () => `Nach ${GENERATOR_SEK} Sekunden laufen beide Generatoren. Notstrom für Zentrale, Medizin, Notlicht, Hotels und Kälte.` },
      { id: 'halt', wer: ['Bedienstände', 'Zentrale: Bahnstatus'], dauer: () => 2, text: (a) => `Alle Bahnen stehen im sicheren Halt. ${a.daten.zuege} Züge stehen auf der Strecke (${a.daten.haengt.map((h) => h.bahn).join(', ')}), die übrigen in den Stationen.`,
        aus: (a, K) => K.stoppe(a.daten.alle.filter((b) => !a.daten.haengt.some((h) => h.bahn === b)), 'Stromausfall, geräumt', a) },   // in den Stationen steigen die Gäste aus
      { id: 'reihenfolge', wer: ['Parkleiter', 'Technik: Energie'],
        frage: {
          text: () => 'Die Technik kann zuschalten. In welcher Reihenfolge?',
          optionen: () => [{ id: 'vorrang', text: 'Zuerst Medizin, Kälte und Hotels, danach der Rest' }, { id: 'bahnen', text: 'Zuerst die Bahnen, damit die Züge zurückfahren' }, { id: 'alles', text: 'Alles zugleich' }],
          frist: 5, vorgabe: () => 'vorrang',
          verfall: ['Die Technik wartet auf die Reihenfolge.', 'Im Hotel stehen die Aufzüge. Die Kühlräume laufen nur auf Batterie.', 'Die Schichtleitung schaltet nach Plan zu: Medizin, Kälte, Hotels.'],
          nach(a, K, wahl) { if (wahl !== 'vorrang') { a.fehler++; K.zuf(-1); } },
        },
        dann: (a) => (a.wahl.reihenfolge === 'vorrang' ? 'zuschalten' : 'lastabwurf') },
      { id: 'lastabwurf', wer: ['Technik: Energie'], dauer: (a) => (a.wahl.reihenfolge === 'alles' ? 8 : 6),
        text: (a) => (a.wahl.reihenfolge === 'alles' ? 'Überlast: Ein Generator schaltet ab. Neustart, acht Minuten verloren. Danach nach Plan.' : 'Die Generatoren tragen die Bahnen nicht. Lastabwurf, sechs Minuten verloren. Danach nach Plan.') },
      { id: 'zuschalten', wer: ['Technik: Energie'], dauer: () => 4, wo: (a, K) => punkte(K.PARK).energie,
        text: (a, K) => `Medizin, Kälte und Hotels sind versorgt. Ursache: ${a.daten.ursache}. Das Netz kommt voraussichtlich um ${uhr(a.daten.netzDa)} Uhr zurück (in ${Math.max(0, Math.round(a.daten.netzDa - K.zeit))} Minuten).` },
      { id: 'zuege', wer: ['Parkleiter'],
        frage: {
          text: (a, K) => `${a.daten.zuege} Züge stehen auf der Strecke. Netz in etwa ${Math.max(0, Math.round(a.daten.netzDa - K.zeit))} Minuten. Evakuieren oder warten?`,
          optionen: () => [{ id: 'evakuieren', text: 'Züge über die Stege evakuieren' }, { id: 'warten', text: 'Auf das Netz warten' }],
          frist: 6, vorgabe: (a, K) => (a.daten.netzDa - K.zeit > 20 ? 'evakuieren' : 'warten'), not: () => 'evakuieren',
          verfall: ['Die Gäste in den Zügen rufen nach unten.', 'Ein Kind im Zug weint. Die Eltern am Boden sind außer sich.', 'Die Schichtleitung lässt evakuieren.'],
          nach(a, K, wahl) { if (wahl === 'warten' && a.daten.netzDa - K.zeit > 20) { a.fehler++; K.zuf(-2); } },
        },
        dann: (a) => (a.wahl.zuege === 'evakuieren' ? 'evakuierung' : 'netz') },
      { id: 'evakuierung', wer: ['Notfall- und Evakuierungsteam (12)', 'Bedienpersonal'],
        // Vier Kräfte je Zug: Die Trupps nehmen sich den nächsten Zug, sobald sie fertig sind. Ohne freien Trupp räumt das Bedienpersonal jeder Bahn selbst.
        ein(a, K) {
          const n = Math.floor(K.binde(a, 'notfall', 12, a.ort) / 4), trupps = Array(n || a.daten.zuege).fill(0);
          for (const m of a.daten.haengt.map((h) => evakuierung(K.PARK, h.bahn, h.stelle, n ? 4 : 0, K.z.gangSperren).min).sort((x, y) => y - x)) trupps[trupps.indexOf(Math.min(...trupps))] += m;
          a.mess.evakMin = rund(Math.max(...trupps)); a.daten.helfer = n ? 'Das Notfall- und Evakuierungsteam' : 'Das Bedienpersonal';
        },
        dauer: (a) => a.mess.evakMin,
        text: (a) => `${a.daten.helfer} räumt ${a.daten.zuege} Züge über die Stege. Gerechnet: ${de(a.mess.evakMin)} Minuten.`,
        aus: (a, K) => K.stoppe(a.daten.haengt.map((h) => h.bahn), 'Stromausfall, geräumt', a) },
      { id: 'netz', wer: ['Technik: Energie'], dauer: (a, K) => Math.max(0, a.daten.netzDa - K.zeit), wo: (a, K) => punkte(K.PARK).energie,
        text: (a) => `Die Technik behebt den Fehler. Das Netz ist um ${uhr(a.daten.netzDa)} Uhr zurück. Die Generatoren laufen nach und schalten dann ab.`,
        aus: (a, K) => K.melde({ art: 'sicherheit-strom-zurueck', ziel: 'netze', schwere: 1, ort: 'Energiezentrale', text: 'Netz wieder da.' }) },
      { id: 'rest', wer: ['Technik', 'Bedienstände'], dauer: () => 10, text: () => 'Danach der Rest: Bahnen mit Leerfahrt, Küchen, Shops, Licht.', aus: (a, K) => K.gibFrei(a.daten.alle, a) },
      { id: 'abschluss', wer: ['Zentrale: Leitung'], dauer: () => 1, text: () => 'Alles läuft wieder am Netz. Protokoll geschrieben.' },
    ],
  },

  // ───────────────────────────── 6. Rohrbruch im Servicegang ─────────────────────────────
  rohrbruch: {
    name: 'Rohrbruch', schwere: 2,
    neu(K, r, w) {
      const P = K.PARK, stuecke = wasserStuecke(P), { s, i } = stuecke.find((e) => e.i === w.stueck) ?? aus(r, stuecke), m = [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2];
      return { ort: { ...ortAn(P, m[0], m[1]), sektor: 'service', name: 'Servicegang unter: ' + ortAn(P, m[0], m[1]).name }, stueck: i };
    },
    folge: (a) => ({ art: 'gang', ziel: 'betrieb', stueck: a.daten.stueck, text: 'Der Gang stand gestern zu lange unter Wasser: Schaden an der Leitungstrasse. Der Nachschub fährt heute Umwege.' }),
    schritte: [
      { id: 'sensor', wer: ['Zentrale', 'Technik: Wasser'], dauer: () => 1, ein: (a, K) => K.melde({ art: 'sicherheit-rohrbruch', ziel: 'netze', schwere: 2, stueck: a.daten.stueck, ort: a.ort.name, text: 'Druckabfall im Wasserkreislauf.' }),
        text: (a) => `Ein Sensor meldet Druckabfall im Wasserkreislauf. Ort: ${a.ort.name}.` },
      { id: 'ventile', wer: ['Technik: Wasser'], dauer: () => 2, text: () => 'Die Ventile vor und hinter der Stelle schließen. Kanäle und Wasserbahnen laufen aus der Zisterne weiter.' },
      { id: 'sperren', wer: ['Parkleiter'],
        frage: {
          text: () => 'Wasser steht im Gang. Sperren und umleiten?',
          optionen: () => [{ id: 'sperren', text: 'Gang sperren, Umleitung über die Außenroute' }, { id: 'offen', text: 'Offen lassen, langsam durchfahren' }],
          frist: 6, vorgabe: () => 'sperren', not: () => 'sperren',
          verfall: ['Karts fahren durch das Wasser.', 'Ein Kart rutscht weg. Niemand ist verletzt.', 'Die Schichtleitung sperrt den Gang.'],
          nach(a, K, wahl) { if (wahl === 'offen') { a.fehler++; K.zuf(-1); } },
        },
        dann: (a) => (a.wahl.sperren === 'offen' ? 'panne' : 'umleitung') },
      { id: 'panne', wer: ['Technik'], dauer: () => 5, text: () => 'Ein Transporter bleibt im Wasser stehen. Der Gang ist jetzt ohnehin dicht und wird gesperrt.' },
      { id: 'umleitung', wer: ['Zentrale: Leitung'], dauer: () => 2,
        ein(a, K) { K.sperreGang(a.daten.stueck, true); a.mess.umwegSek = Math.max(...gangVerzug(K.PARK, K.z.gangSperren)); },
        text: (a) => `Der Gang ist gesperrt. Der Leitstand zeigt die Umleitung, Fahrten weichen auf die Außenroute aus. Verzug der Bereitschaft: höchstens ${a.mess.umwegSek} s.` },
      { id: 'wann', wer: ['Parkleiter', 'Technik: Wasser'],
        frage: {
          text: () => `Die Reparatur dauert ${ROHR_REPARATUR_MIN} Minuten. Jetzt oder nach Parkschluss?`,
          optionen: () => [{ id: 'jetzt', text: `Jetzt reparieren (${ROHR_REPARATUR_MIN} Minuten)` }, { id: 'nachts', text: 'Nach Parkschluss reparieren, der Gang bleibt bis dahin gesperrt' }],
          frist: 10, vorgabe: () => 'jetzt',
          verfall: ['Die Technik wartet auf den Auftrag.', 'Der Nachschub für die Küchen staut sich an der Sperre.', 'Die Schichtleitung beauftragt die Reparatur.'],
        },
        dann: (a) => (a.wahl.wann === 'nachts' ? 'warten' : 'reparatur') },
      { id: 'warten', wer: ['Technik: Wasser'], ...BIS_SCHLUSS, text: (a, K) => `Der Gang bleibt gesperrt. Die Reparatur beginnt nach Parkschluss um ${stunde(K.z.oeffnung.zu)} Uhr.` },
      { id: 'reparatur', wer: ['Technik: Wasser (3)'], dauer: () => ROHR_REPARATUR_MIN, text: () => `Die Technik setzt ein neues Rohrstück ein: ${ROHR_REPARATUR_MIN} Minuten.` },
      { id: 'freigabe', wer: ['Technik: Wasser', 'Zentrale'], dauer: () => 3, text: () => 'Druckprobe bestanden. Ventile auf, Gang frei.',
        aus(a, K) { K.sperreGang(a.daten.stueck, false); K.melde({ art: 'sicherheit-rohrbruch-behoben', ziel: 'netze', schwere: 1, stueck: a.daten.stueck, ort: a.ort.name, text: 'Wasserkreislauf wieder dicht.' }); } },
      { id: 'abschluss', wer: ['Zentrale: Leitung'], dauer: () => 1, text: () => 'Umleitung aufgehoben. Protokoll geschrieben.' },
    ],
  },

  // ───────────────────────────── 7. Ausfall einer Kälteanlage ─────────────────────────────
  kaelte: {
    name: 'Ausfall einer Kälteanlage', schwere: 2, einmal: true,
    neu(K, r, w) {
      const p = K.PARK.gaenge.raeume.find((x) => x.name.startsWith('Kältezentrale')), m = mitte(p.umriss);
      return { ort: { name: p.name, x: Math.round(m[0]), y: Math.round(m[1]), sektor: 'service' }, anlage: aus(r, ['A', 'B']), reparaturMin: zwischen(r, 60, 110), zweite: w.zweite ?? r() < 0.3 };
    },
    folge: () => ({ art: 'eisbar', wert: -1, ueberstunden: 8, text: 'Nach dem Kälteausfall von gestern wurde das Eis der Eisbar in der Nacht neu aufgebaut: 8 Überstunden. Die Eisbar öffnet pünktlich, aber noch ohne Eisfiguren.' }),
    schritte: [
      { id: 'ausfall', wer: ['Zentrale', 'Technik: Gebäude'], dauer: () => 0.5,
        ein(a, K) { a.daten.andere = a.daten.anlage === 'A' ? 'B' : 'A'; a.mess.halleGrad = HALLE_GRAD; K.melde({ art: 'sicherheit-kaelte-ausfall', ziel: 'netze', schwere: 2, anlage: a.daten.anlage, ort: a.ort.name, text: `Kälteanlage ${a.daten.anlage} ausgefallen.` }); },
        text: (a) => `Ein Sensor meldet: Verdichter von Kälteanlage ${a.daten.anlage} überhitzt und schaltet ab.` },
      { id: 'uebernahme', wer: ['Technik: Gebäude'], dauer: () => 2, text: (a) => `Anlage ${a.daten.andere} übernimmt die volle Last. Die Halle bleibt bei ${HALLE_GRAD} Grad. Reserve: keine.` },
      { id: 'auftrag', wer: ['Parkleiter', 'Technik: Gebäude'],
        frage: {
          text: (a) => `Anlage ${a.daten.andere} trägt alles allein. Reparatur jetzt oder in der Nacht?`,
          optionen: (a) => [{ id: 'jetzt', text: `Jetzt reparieren (${a.daten.reparaturMin} Minuten)` }, { id: 'nachts', text: 'Nachts reparieren, tagsüber ohne Reserve fahren' }],
          frist: 10, vorgabe: () => 'jetzt',
          verfall: ['Die zweite Anlage läuft unter Volllast.', 'Die zweite Anlage meldet hohe Temperatur.', 'Die Schichtleitung schickt die Technik.'],
        },
        // Wer wartet oder zu lange zögert, fährt ohne Reserve: Dann kann auch die zweite Anlage ausfallen.
        dann: (a) => (a.daten.zweite && (a.wahl.auftrag === 'nachts' || a.eskalation >= 2) ? 'doppelt' : a.wahl.auftrag === 'nachts' ? 'warten' : 'reparatur') },
      { id: 'doppelt', wer: ['Technik: Gebäude (alle)'], dauer: () => 40,
        ein(a, K) { a.fehler++; a.mess.halleGrad = HALLE_GRAD + 4; K.zuf(-3); K.melde({ art: 'sicherheit-kaelte-ausfall', ziel: 'netze', schwere: 3, anlage: a.daten.andere, ort: a.ort.name, text: 'Beide Kälteanlagen ausgefallen.' }); },
        text: (a) => `Auch Anlage ${a.daten.andere} fällt aus. Die Halle wird wärmer: ein Grad je zehn Minuten, die Eisbar schließt. Die Technik bringt in 40 Minuten eine Anlage zurück: Höchstwert ${HALLE_GRAD + 4} Grad.`,
        aus: (a, K) => K.melde({ art: 'sicherheit-kaelte-zurueck', ziel: 'netze', schwere: 1, anlage: a.daten.andere, ort: a.ort.name, text: `Kälteanlage ${a.daten.andere} läuft wieder.` }),
        dann: () => 'reparatur' },
      { id: 'warten', wer: ['Technik: Gebäude'], ...BIS_SCHLUSS, text: (a) => `Anlage ${a.daten.andere} fährt bis Parkschluss allein. Die Halle bleibt bei ${HALLE_GRAD} Grad.` },
      { id: 'reparatur', wer: ['Technik: Gebäude (2)'], dauer: (a) => a.daten.reparaturMin,
        text: (a) => `Die Technik tauscht den Verdichter von Anlage ${a.daten.anlage}: ${a.daten.reparaturMin} Minuten.${a.mess.halleGrad > HALLE_GRAD ? ' Die Halle kühlt wieder ab.' : ` Die Halle bleibt bei ${HALLE_GRAD} Grad.`}` },
      { id: 'probelauf', wer: ['Technik: Gebäude'], dauer: () => 10, text: () => 'Probelauf. Beide Anlagen laufen, jede trägt wieder allein die volle Last. Die Abwärme heizt Hotels und Wartebereiche.',
        aus: (a, K) => K.melde({ art: 'sicherheit-kaelte-zurueck', ziel: 'netze', schwere: 1, anlage: a.daten.anlage, ort: a.ort.name, text: 'Beide Kälteanlagen laufen.' }) },
      { id: 'abschluss', wer: ['Zentrale: Leitung'], dauer: () => 1, text: (a) => `Höchste Hallentemperatur im Ablauf: ${a.mess.halleGrad} Grad. Protokoll geschrieben.` },
    ],
  },

  // ───────────────────────────── 8. Überfüllte Gasse ─────────────────────────────
  gasse: {
    name: 'Überfüllte Gasse', schwere: 2,
    neu(K, r, w) {
      const eng = K.PARK.wege.map((x, i) => ({ x, i })).filter(({ x, i }) => (w.weg === undefined ? x.breite <= 8.2 : i === w.weg));
      const { x, i } = aus(r, eng), p = x.linie[Math.floor(x.linie.length / 2)];
      return { ort: ortAn(K.PARK, p[0], p[1], x.name), weg: i, breite: x.breite, dichte: w.dichte ?? rund(DICHTE_ROT + 0.1 + 0.7 * r()), ueber: umleitung(K.PARK, i) };
    },
    folge: (a) => ({ art: 'ruf', wert: -2, text: `Bilder vom Gedränge machen die Runde: ${a.ort.name}.` }),
    schritte: [
      { id: 'messung', wer: ['Zentrale: Kameras', 'Zentrale: Eingänge'], dauer: () => 1, ein: (a, K) => K.kiMeldung('gedraenge', a.ort, 'bestätigt'),
        text: (a) => `Die Personenzählung meldet ${de(a.daten.dichte)} Personen pro m²: ${a.ort.name} (${de(a.daten.breite)} m breit, rot ab ${DICHTE_ROT}). Die Kamera meldet Gedränge. Ein Mensch am Kameraplatz bestätigt.` },
      { id: 'umleiten', wer: ['Parkleiter'],
        frage: {
          text: (a) => `${de(a.daten.dichte)} Personen pro m²: ${a.ort.name}. Umleitung über: ${a.daten.ueber}?`,
          optionen: (a) => [{ id: 'umleitung', text: `Umleitung über: ${a.daten.ueber}. Hinweis in der App, Personal lenkt` }, { id: 'abwarten', text: 'Abwarten, das verläuft sich' }],
          frist: 5, vorgabe: () => 'umleitung', not: () => 'umleitung',
          verfall: ['Die Dichte steigt weiter.', 'Ein Gast stürzt im Gedränge. Die Sanitäter sind unterwegs.', 'Die Schichtleitung leitet um.'],
          nach(a, K, wahl) { if (wahl === 'abwarten') { a.fehler++; K.zuf(-2); } },
        },
        dann: (a) => (a.wahl.umleiten === 'abwarten' ? 'gedraenge' : 'lenken') },
      { id: 'gedraenge', wer: ['Standardsicherheit'], dauer: () => 5, ein: (a) => { a.daten.dichte = rund(a.daten.dichte + 0.6); },
        text: (a) => `Es verläuft sich nicht: ${de(a.daten.dichte)} Personen pro m². Ein Kind wird an eine Wand gedrückt und weint. Die Zentrale leitet jetzt um.` },
      { id: 'lenken', wer: ['Standardsicherheit (2)', 'Präventionsteam (2)'], dauer: () => 3,
        ein(a, K) { a.mess.dichteMax = rund(a.daten.dichte + 0.3 * a.eskalation); K.binde(a, K.st(a.ort), 2, a.ort); K.binde(a, K.pr(a.ort), 2, a.ort); K.melde({ art: 'sicherheit-umleitung', ziel: 'gaeste', schwere: 2, weg: a.ort.name, wegNr: a.daten.weg, ueber: a.daten.ueber, ort: a.ort.name, text: `Umleitung von ${a.ort.name} über: ${a.daten.ueber}.` }); },
        text: (a) => `Standardsicherheit und Prävention sperren den Zufluss und lenken um über: ${a.daten.ueber}. Die App zeigt den Umweg.` },
      { id: 'abfluss', wer: ['Standardsicherheit (2)', 'Präventionsteam (2)'], dauer: (a) => Math.ceil((a.mess.dichteMax - (DICHTE_GELB - 0.1)) / 0.25),
        text: (a) => `Die Gasse leert sich: von ${de(a.mess.dichteMax)} auf unter ${DICHTE_GELB} Personen pro m².` },
      { id: 'aufheben', wer: ['Zentrale: Leitung'], dauer: () => 1, text: (a) => `Unter ${DICHTE_GELB} Personen pro m². Die Umleitung ist aufgehoben.`,
        ein: (a, K) => K.melde({ art: 'sicherheit-umleitung-ende', ziel: 'gaeste', schwere: 1, weg: a.ort.name, wegNr: a.daten.weg, ort: a.ort.name, text: `Umleitung aufgehoben: ${a.ort.name}.` }) },
    ],
  },

  // ───────────────────────────── 9. Vollständige Räumung ─────────────────────────────
  raeumung: {
    name: 'Vollständige Räumung', schwere: 4, schwer: true, einmal: true,
    neu(K, r, w) {
      const P = K.PARK, grund = w.grund ? { text: w.grund, ort: punkte(P).zentrale } : aus(r, [
        { text: 'Brandmelder in der Pyramide: Der Wassernebel hat ausgelöst.', ort: fahrgeschaefte(P).find((f) => f.name.startsWith('Pyramide')).ort, echt: 'Ein Kabel im Technikraum schmort. Sprinkler und Wassernebel halten das Feuer klein.', falsch: 'Dampf aus der Küche des Tempelsaals hat den Melder ausgelöst.' },
        { text: 'Rauchmelder im Kesselhaus: Rauch in der Küche.', ort: ortAn(P, ...feldMeter(P, P.orte.kesselhaus.tuer), 'Kesselhaus'), echt: 'Eine Fritteuse brennt. Die Löschanlage der Küche hat ausgelöst, Rauch zieht in den Gastraum.', falsch: 'Angebrannte Burger. Die Abluft war aus.' },
        { text: 'Rauchmelder in der Polarlichterhalle.', ort: fahrgeschaefte(P).find((f) => f.name === 'Flug über die Arktis').ort, echt: 'Ein Projektor ist überhitzt und qualmt. Der Wassernebel läuft.', falsch: 'Die Nebelmaschine der Eisbar lief zu lange.' },
      ]);
      return { ort: grund.ort, grund: grund.text, anlass: w.grund ?? grund.text.split(':')[0].replace(/\.$/, ''), echtText: grund.echt, falschText: grund.falsch, echt: w.grund ? null : (w.echt ?? r() < 0.45), befohlen: !!w.grund };
    },
    beginn: (a) => (a.daten.befohlen ? `Vollständige Räumung: ${a.daten.grund.replace(/\.$/, '')}.` : `${a.daten.grund} Die Zentrale prüft.`),
    folge: (a) => ({ art: 'auflage', bis: 720, text: a.daten.geraeumt ? 'Nach der verschleppten Räumung von gestern verlangt die Aufsicht doppelte Besetzung bis 12 Uhr.' : 'Ein Brandmelder stand gestern zu lange an, ohne dass jemand nachsah. Die Aufsicht verlangt doppelte Besetzung bis 12 Uhr.' }),
    start: (a) => (a.daten.befohlen ? 'rot' : 'meldung'),
    schritte: [
      { id: 'meldung', wer: ['Zentrale: Leitung'], dauer: () => 0.5, ein: (a, K) => K.stufeSoll(a, 'gelb'), text: (a) => a.daten.grund },
      { id: 'erkunden', wer: ['Parkleiter'],
        frage: {
          text: (a) => `${a.daten.grund} Erst erkunden oder sofort den ganzen Park räumen?`,
          optionen: (a, K) => [{ id: 'erkunden', team: 'bereitschaft', text: `Bereitschaft erkundet (etwa ${K.bereitSek(a.ort)} Sekunden bis dort)` }, { id: 'raeumen', text: 'Sofort räumen: Alarmstufe Rot' }],
          frist: 4, vorgabe: () => 'erkunden', not: () => 'erkunden',
          verfall: ['Der Melder steht weiter an.', 'Gäste riechen Rauch und fragen an den Infopunkten nach.', 'Die Schichtleitung schickt die Bereitschaft.'],
          nach(a, K, wahl) { if (wahl === 'raeumen' && !a.daten.echt) a.fehler++; },
        },
        dann: (a) => (a.wahl.erkunden === 'raeumen' ? 'rot' : 'erkundung') },
      { id: 'erkundung', wer: ['Bereitschaftsteam'],
        ein(a, K) { const b = K.schickeBereit(a, a.ort); a.mess.bereitSek = b.sek; a.mess.trupp = b.name; },
        dauer: (a) => min(a.mess.bereitSek) + 2,
        text: (a) => `${a.mess.trupp} ist nach ${a.mess.bereitSek} Sekunden da und erkundet. ${a.daten.echt ? 'Es brennt wirklich: ' + a.daten.echtText : 'Fehlalarm: ' + a.daten.falschText}`,
        dann: (a) => (a.daten.echt ? 'ausloesen' : 'entwarnung') },
      { id: 'entwarnung', wer: ['Zentrale: Leitung', 'Technik: Gebäude'], dauer: () => 3, text: () => 'Entwarnung. Der Melder wird getauscht. Kein Gast hat etwas bemerkt.', dann: () => 'abschluss' },
      { id: 'ausloesen', wer: ['Parkleiter'],
        frage: {
          text: () => 'Bestätigt. Vollständige Räumung auslösen?',
          optionen: () => [{ id: 'raeumen', text: 'Ja: Alarmstufe Rot, alle Ausgänge auf' }, { id: 'bereich', text: 'Nur die betroffene Welt sperren' }],
          frist: 4, vorgabe: () => 'raeumen', not: () => 'raeumen',
          verfall: ['Die Bereitschaft wartet auf die Entscheidung.', 'Rauch ist von der Gasse aus zu sehen. Gäste filmen.', 'Die Schichtleitung löst die Räumung aus.'],
          nach(a, K, wahl) { if (wahl === 'bereich') { a.fehler++; K.zuf(-2); } },
        },
        dann: (a) => (a.wahl.ausloesen === 'bereich' ? 'bereich' : 'rot') },
      { id: 'bereich', wer: ['Standardsicherheit', 'Feuerwehr'], dauer: () => 4, text: () => 'Der Rauch zieht in die Nachbarwelt. Die Feuerwehr verlangt die vollständige Räumung. Vier Minuten verloren.' },
      { id: 'rot', wer: ['Zentrale', 'Polizei', 'Feuerwehr', 'Bedienstände'], dauer: () => 2, wo: (a, K) => punkte(K.PARK).zentrale,
        ein(a, K) {
          a.daten.geraeumt = true; a.daten.rotAb = K.zeit;
          K.rot(a); K.stoppe(fahrgeschaefte(K.PARK).map((f) => f.name), 'Räumung', a); K.toreAuf();
          for (const t of ['notfall', ...WELTEN.flatMap((w) => ['st-' + w, 'pr-' + w]), 'st-eingang']) K.binde(a, t, 99, punkte(K.PARK).weltMitte[t.slice(3)] ?? a.ort);
          // Nachts hat das Evakuierungsteam frei: Dann geht die Bereitschaft die Welten ab.
          if (!K.dienst('notfall')) { a.daten.ersatz = true; for (const t of ['b1a', 'b1b', 'b2a', 'b2b', 'b3a', 'b3b']) K.binde(a, t, 99, a.ort); }
          K.durchsage('Ruhige Durchsage: Der Park schließt jetzt. Bitte gehen Sie in Ruhe zum nächsten Ausgang. Das Personal zeigt Ihnen den Weg.', a);
          const g = K.gaeste(), s = K.PARK.sicherheit, breite = s.notausgaenge.length * AUSGANG.notgasseM + AUSGANG.torM;
          a.mess.gaeste = g.zahl; a.mess.gaesteQuelle = g.quelle;
          // Ab dem Ende dieses Schritts: Seine zwei Minuten sind der Vorlauf (Bahnen fahren ein, die Leute sehen sich um).
          a.mess.raeumMin = rund(min(EINTREFF.mess.raeumung.maxWegM / GEHEN.raeumung) + 2 * min(g.zahl / (breite * AUSGANG.proMeterSek)));
          a.mess.raeumZielMin = RAEUMUNG_ZIEL_MIN;
          K.melde({ art: 'sicherheit-evakuierung', ziel: 'gaeste', schwere: 2, ausgaenge: s.notausgaenge.length + 1, sammelplaetze: s.sammelplaetze.map((p) => p.name), ort: 'Park', text: 'Vollständige Räumung: alle Ausgänge offen, vier Sammelplätze.' });
        },
        text: () => 'Alarmstufe Rot. Polizei und Feuerwehr sind alarmiert. Alle Bahnen fahren in die Station und stoppen. Ruhige Durchsage, alle Ausgänge und Sektortore sind offen.' },
      { id: 'raeumung', wer: ['Notfall- und Evakuierungsteam (12)', 'Standardsicherheit', 'Präventionsteam'], dauer: (a) => a.mess.raeumMin, wo: (a, K) => punkte(K.PARK).sammel,
        warte: (a, K) => K.nochImPark() > 0 && K.zeit - a.daten.rotAb < RAEUMUNG_HOECHSTENS_MIN,   // gaeste zählt noch jemanden im Park
        text: (a, K) => `${a.mess.gaeste} Gäste gehen durch ${K.PARK.sicherheit.notausgaenge.length} Notausgänge und das Stahltor zu den vier Sammelplätzen West, Nord, Ost und Süd. Gerechnet: ${de(a.mess.raeumMin)} Minuten Weg, dazu der Vorlauf. Zielzeit ab dem Alarm: ${RAEUMUNG_ZIEL_MIN}.` },
      { id: 'kontrolle', wer: ['Notfall- und Evakuierungsteam (12)'], dauer: () => 10, ein(a, K) { a.mess.draussenNachMin = rund(K.zeit - a.daten.rotAb); },
        text: (a, K) => `${a.daten.ersatz ? 'Die Bereitschaft' : 'Das Evakuierungsteam'} geht alle Welten ab: ${Object.values(K.PARK.orte).filter((o) => o.art === 'wc').length} Toiletten, Wartebereiche, Kinderbereiche, Unterkünfte. Zählung an den Sammelplätzen.` },
      { id: 'leer', wer: ['Feuerwehr', 'Zentrale: Leitung'], dauer: () => 15,
        ein(a, K) { a.mess.leerNachMin = rund(K.zeit - a.daten.rotAb); },
        text: (a) => `Alle Gäste waren nach ${de(a.mess.draussenNachMin)} Minuten draußen (Zielzeit ${RAEUMUNG_ZIEL_MIN}). Park leer gemeldet: ${de(a.mess.leerNachMin)} Minuten nach dem Alarm. ${a.daten.echt === false ? 'Es war ein Fehlalarm.' : a.daten.echt ? 'Die Feuerwehr übernimmt die Einsatzstelle.' : 'Die Zählung an den Sammelplätzen stimmt.'}`,
        dann: (a, K) => (K.offen() ? 'danach' : 'abschluss') },   // nach 20 Uhr ist nichts mehr zu öffnen
      { id: 'danach', wer: ['Parkleiter', 'Feuerwehr'],
        frage: {
          // Weich: Der Park läuft immer weiter. Offen ist nur, wann der Parkleiter ihn freigibt.
          text: (a, K) => `Die Feuerwehr gibt den Park frei. Es ist ${uhr(K.zeit)} Uhr. Wieder öffnen?`,
          optionen: () => [{ id: 'oeffnen', text: 'Wieder öffnen' }],
          frist: 10, vorgabe: () => 'oeffnen',
          verfall: ['Tausende Gäste warten an den Sammelplätzen.', 'Die ersten Gäste gehen zum Parkplatz.', 'Die Schichtleitung öffnet den Park wieder.'],
          nach(a, K) { K.zuf(1); K.melde({ art: 'sicherheit-park-offen', ziel: 'gaeste', schwere: 2, ort: 'Park', text: 'Der Park öffnet wieder.' }); },
        } },
      { id: 'abschluss', wer: ['Zentrale: Leitung'], dauer: () => 2,
        ein(a, K) { if (a.daten.geraeumt) { K.gibFrei(fahrgeschaefte(K.PARK).map((f) => f.name), a); K.entwarnung(); K.melde({ art: 'sicherheit-raeumung-ende', ziel: 'gaeste', schwere: 1, ort: 'Park', text: 'Die Räumung ist beendet.' }); } },
        text: (a) => (a.daten.geraeumt ? 'Entwarnung. Die Alarmstufe geht zurück. Protokoll für Polizei und Feuerwehr.' : 'Protokoll geschrieben.') },
    ],
  },
};

export const ARTEN = Object.keys(ABLAEUFE);
