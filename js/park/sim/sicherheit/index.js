// Park-Simulation, Modul sicherheit (Auftrag Kapitel 11 und 13, Detailbuch I): Teams, Alarmstufen, Sektortore, die neun Abläufe,
// Störfälle nach Zeitplan, Eintreffzeiten. Vertrag: docs/park/sim.md. Übergabe: docs/park/sim-sicherheit.md.
// Gezeigt wird nur der Schutz aus Kapitel 11: keine Waffen, keine Abwehr gegen Menschen.
// Die Zeit läuft intern in Parkminuten seit Tag 1, 0 Uhr. Alles geschieht zu seinem genauen Zeitpunkt, die Schrittweite dt ändert kein Ergebnis.
import { ABLAEUFE, ARTEN, einzelheiten } from './ablaeufe.js';
import { tagesplan, verschleiss, SCHWER } from './plan.js';
import { SEKTOREN, WELTEN, ortAn, abstand } from './geo.js';
import { eintreff, eintreffLage, gangVerzug, schichten, anfahrt, ortAus, EINTREFF } from './eintreff.js';
import {
  STUFEN, STUFE_TEXT, POLIZEI, TOR_ZU_SEK, FRIST_FAKTOR, REAKTION_MIN, GEWITTER_KM, STUFEN_BIS_NOTLOESUNG, PLAN, OEFFNUNG, DIENST, FRUEHSTUECK, RUNDGANG, DICHTE_ROT, GRENZEN, DURCHSAGEN, AUFTRAG_MIN,
  NOTFALL_HOEHER, ZAUN_M, uhr, stunde, zufall, aus, personal, fahrgeschaefte, punkte, zaehlung, gaesteVorgabe,
} from './regeln.js';

export const MODUL = 'sicherheit';
export { eintreff, schichten, EINTREFF };

export const BEFEHLE = {
  alarm: 'Alarmstufe setzen: { stufe: "gruen" | "gelb" | "rot" } (Rot stoppt die Bahnen und startet die Räumung)',
  team: 'Team schicken: { team, ziel: Kennung eines Ablaufs | { x, y } in Metern | "posten", minuten? } (ohne minuten bleibt es ' + AUFTRAG_MIN + ' Minuten)',
  tor: 'Sektortor schließen oder öffnen: { tor: 0 bis 5 | "alle", zu: true | false }',
  fernstopp: 'Bahn aus der Zentrale stoppen: { bahn: Name | Kennung | "alle" | "aussen" }',
  freigabe: 'Fernstopp des Parkleiters aufheben: { bahn: Name | Kennung | "alle" }',
  raeumung: 'Vollständige Räumung auslösen: { grund? }',
  durchsage: 'Durchsage: { text, ablauf? }, text frei oder fest: ' + Object.keys(DURCHSAGEN).join(' | ') + ' (nach einem verlorenen Kind wird nie gerufen: solange eines vermisst wird, nur fest)',
  luftrettung: 'Luftrettung anfordern: { ablauf? } (braucht einen laufenden medizinischen Notfall)',
  entscheid: 'Entscheidung in einem Ablauf: { ablauf, wahl, schritt?, durch? } (mit schritt gilt sie nur, solange der Ablauf dort steht; durch: parkleiter | stellvertreter | automatik)',
  ausloesen: 'Ablauf von Hand auslösen (Übung, Probe): { ablauf: ' + ARTEN.join(' | ') + ', … }',
};

const TAG = 1440;
const tagVon = (zeit) => Math.floor(zeit / TAG) + 1;
// Was an der Öffnung des Parks hängt: der Rundgang davor, das Ende des Tagdienstes und das Tor zum Eingang danach. Schließt der Park früher als 22 Uhr, haben die Restaurants im Reich der Maschinen noch offen.
const offenUm = (z, m) => m >= z.oeffnung.auf && m < z.oeffnung.zu;
const rundgang = (o) => o.auf - (OEFFNUNG.auf - RUNDGANG), dienstBis = (o) => Math.max(DIENST.bis, o.zu), torEingangZu = (o) => Math.max(OEFFNUNG.maschinenZu, o.zu) + 30;
const stufeNr = (s) => STUFEN.indexOf(s);
const bilanzNeu = () => ({ zufriedenheit: 0, stoerfaelle: 0, vonSelbst: 0, sauber: 0, holprig: 0, verschleppt: 0, fristen: 0, entscheidungen: 0, durchsagen: 0, gelbMin: 0, rotMin: 0 });

// Wer in einem Ablauf entschieden hat. Die ersten drei kommen von außen (Befehl), die beiden anderen sitzen in der Zentrale und nehmen notfalls die erste Wahl.
const WER = { parkleiter: 'Parkleiter', stellvertreter: 'Stellvertreter', automatik: 'Betriebsleiter', zentrale: 'Zentrale', schichtleitung: 'Schichtleitung' }, INNEN = ['zentrale', 'schichtleitung'];

export function neu(PARK, seed) {
  return {
    modul: MODUL, v: 1, seed: seed ?? 1, zeit: null, tag: 0,
    stufe: 'gruen', stufeSeit: 0, stufeGrund: 'Normalbetrieb', polizei: POLIZEI.gruen, auflageBis: null,
    stufeHand: null,        // Stufe, die der Parkleiter gegen die Zentrale gesetzt hat: gilt in Casual, bis er sie ändert oder der Tag endet
    tore: PARK.sicherheit.sektortore.map(() => ({ zu: false, seit: 0 })),
    einsaetze: [],          // gebundene Kräfte: { team, ablauf, kraefte, ort, text, bis?, tuer?, befohlen? }
    ablaeufe: [], archiv: [], nr: 0,
    plan: [],               // Störfälle des Tages: { art, zeit, status, nr } aus dem Zeitplan, dazu { key, wunsch } aus dem Zustand anderer Module
    klein: [], routine: [],                                // routine: Nummern aus ROUTINE, die heute noch dran sind
    oeffnung: { auf: OEFFNUNG.auf, zu: OEFFNUNG.zu },       // aus leitung, sonst die Vorgabe
    gestoppt: [],           // { bahn, key, grund, seit, bis }
    gangSperren: [], gekoppelt: {},
    luftrettung: null,
    gaeste: null,           // Personenzählung am Ende des letzten Schritts: { zahl, quelle }
    technik: { drohnen: ['Station', 'Station'], poller: { ost: 'oben', west: 'oben' }, meldungen: [], zaun: 0 },
    folgen: [], folgenMorgen: [],
    bilanz: bilanzNeu(), gestern: null,
  };
}

// ───────────────────────────── Teams ─────────────────────────────
const kaderMerk = new WeakMap();
/** Alle Teams mit Stärke und Posten, aus der Personaltabelle des Detailbuchs. */
function kader(PARK) {
  if (kaderMerk.has(PARK)) return kaderMerk.get(PARK);
  const p = personal(PARK), o = punkte(PARK), teams = [];
  teams.push({ id: 'zentrale', art: 'zentrale', name: 'Sicherheitszentrale', staerke: p.zentrale.staerke, rollen: p.zentrale.rollen, posten: o.zentrale, nachts: true });
  p.bereitschaft.forEach((n, r) => {
    // Zwei Karts je Raum: zwei Trupps.
    [Math.ceil(n / 2), Math.floor(n / 2)].forEach((k, i) => teams.push({ id: `b${r + 1}${'ab'[i]}`, art: 'bereitschaft', name: `Bereitschaft Raum ${r + 1}, Kart ${'AB'[i]}`, staerke: k, raum: r, posten: o.bereitschaft[r], streife: i ? ortAn(PARK, ...EINTREFF.streifen[r].at, EINTREFF.streifen[r].name) : null, zivil: true, nachts: true }));
  });
  const tor = PARK.sicherheit.sektortore[0].at, ost = PARK.sicherheit.serviceeingaenge[0].at;
  for (const [wo, n] of Object.entries(p.standard)) {
    const posten = wo === 'eingang' ? ortAn(PARK, tor[0], tor[1], 'Stahltor') : wo === 'zaun' ? ortAn(PARK, ost[0], ost[1], 'Zaun (mobil, zwei Patrouillenwagen)') : o.weltMitte[wo];
    teams.push({ id: 'st-' + wo, art: 'standard', name: 'Standardsicherheit ' + (SEKTOREN[wo] ?? 'Zaun'), staerke: n, posten, nachts: true });
  }
  for (const w of WELTEN) teams.push({ id: 'pr-' + w, art: 'praevention', name: 'Präventionsteam ' + SEKTOREN[w], staerke: p.praeventionJeWelt, posten: o.weltMitte[w], zivil: true });
  teams.push({ id: 'notfall', art: 'notfall', name: 'Notfall- und Evakuierungsteam', staerke: p.notfall, hoeherQualifiziert: NOTFALL_HOEHER, posten: o.sanitaet });
  o.stationen.forEach((s, i) => teams.push({ id: 's' + (i + 1), art: 'sanitaeter', name: 'Sanitäter ' + s.name, staerke: p.sanitaeterJeStation, station: i, posten: s }));
  kaderMerk.set(PARK, teams);
  return teams;
}
/** Was ein Team tut, wenn es nicht gebunden ist (Auftrag Kapitel 11). */
const AUFGABE = { zentrale: 'Lagewand: Kameras, Funk, Bahnstatus, Eingänge', bereitschaft: 'Bereitschaft am Kart', standard: 'Posten und Streife', praevention: 'früh erkennen, ansprechen, beruhigen', notfall: 'Bereitschaft', sanitaeter: 'Station besetzt' };
const gebunden = (z, id) => z.einsaetze.reduce((s, e) => s + (e.team === id ? e.kraefte : 0), 0);
/** Gelb heißt doppelte Besetzung: Die Standardsicherheit zählt doppelt. */
const staerke = (z, t) => t.staerke * (t.art === 'standard' && z.stufe !== 'gruen' ? 2 : 1);
const imDienst = (z, t) => { const m = (z.zeit ?? 0) % TAG; return !!t.nachts || (m >= DIENST.von && m < dienstBis(z.oeffnung)); };
/** Solange der Park offen ist, geht von jedem Bereitschaftsraum der Trupp mit Kart B in Zivil Streife. Er läuft von dort zu Fuß los, die anderen fahren aus ihrem Raum. */
const aufStreife = (z, t) => !!t.streife && offenUm(z, (z.zeit ?? 0) % TAG);
/** Freie Kräfte. Wer dienstfrei ist, rückt nicht aus. */
const frei = (z, t) => (imDienst(z, t) ? Math.max(0, staerke(z, t) - gebunden(z, t.id)) : 0);
/** Sinkt die Stufe, geht die zweite Besetzung heim: zuerst aus Aufträgen, dann aus Abläufen, die zuletzt Geschickten zuerst. */
function kuerze(z, PARK) {
  for (const t of kader(PARK)) {
    let zuviel = gebunden(z, t.id) - staerke(z, t);
    if (zuviel > 0) for (const e of z.einsaetze.filter((x) => x.team === t.id).reverse().sort((x, y) => (x.ablauf ? 1 : 0) - (y.ablauf ? 1 : 0))) { const k = Math.min(e.kraefte, zuviel); e.kraefte -= k; zuviel -= k; }
  }
  z.einsaetze = z.einsaetze.filter((e) => e.kraefte > 0);
}

// ───────────────────────────── Kontext für die Abläufe ─────────────────────────────
function kontext(z, ctx) {
  const PARK = ctx.PARK, teams = kader(PARK), team = (id) => teams.find((t) => t.id === id);
  const K = {
    z, ctx, PARK, casual: ctx.modus === 'casual',
    get zeit() { return z.zeit; },
    melde: (e) => ctx.melde({ tag: tagVon(z.zeit), minute: Math.round((z.zeit % TAG) * 100) / 100, ...e }),
    zuf: (n) => { z.bilanz.zufriedenheit += n; },
    pr: (ort) => 'pr-' + (WELTEN.includes(ort.sektor) ? ort.sektor : 'maschinen'),
    st: (ort) => 'st-' + (WELTEN.includes(ort.sektor) || ort.sektor === 'eingang' ? ort.sektor : 'zaun'),
    dienst: (id) => imDienst(z, team(id)),
    offen: () => offenUm(z, z.zeit % TAG),
    /** Sekunden, bis ein Team von seinem Posten aus an einem Ort ist. */
    anmarsch(t, ort) {
      if (aufStreife(z, t)) return eintreff(ort.x, ort.y).streife[t.raum];
      if (t.art === 'bereitschaft') return Math.round(eintreff(ort.x, ort.y).bereit[t.raum] + gangVerzug(PARK, z.gangSperren)[t.raum]);
      if (t.art === 'sanitaeter') return Math.round(eintreff(ort.x, ort.y).sani[t.station]);
      if (t.art === 'notfall') return anfahrt(PARK, t.posten, ort, z.gangSperren);
      return Math.round(1.3 * abstand([t.posten.x, t.posten.y], [ort.x, ort.y]) / 1.5);
    },
    /** Schnellste Ankunft der Bereitschaft an einem Ort, egal welcher Raum. */
    bereitSek: (ort) => Math.min(...teams.filter((t) => t.art === 'bereitschaft').map((t) => K.anmarsch(t, ort))),
    /** Bindet Kräfte an einen Ablauf, höchstens so viele wie frei sind. Rückgabe: wie viele gehen. */
    binde(a, id, kraefte, ort, mehr = {}) {
      const k = Math.min(kraefte, frei(z, team(id)));
      if (k > 0) z.einsaetze.push({ team: id, ablauf: a?.id ?? null, kraefte: k, ort, text: a ? ABLAEUFE[a.art].name : 'Auftrag', ...mehr });
      return k;
    },
    /** Schickt ein Team. Ist es dienstfrei oder ganz gebunden, springt die Bereitschaft ein (24 Stunden besetzt). Rückgabe: { sek, name, team, ersatz? }. */
    schicke(a, id, kraefte, ort) {
      if (!K.binde(a, id, kraefte, ort)) { a.daten.ersatz = true; return { ...K.schickeBereit(a, ort), ersatz: true }; }
      return { sek: K.anmarsch(team(id), ort), name: team(id).name, team: id };
    },
    loese: (a) => { z.einsaetze = z.einsaetze.filter((e) => e.ablauf !== a.id); },
    /** Der Trupp, den der Parkleiter geschickt hat, sonst der schnellste freie; sind alle sechs gebunden, kommt der schnellste zwei Minuten später. */
    schickeBereit(a, ort) {
      const trupps = teams.filter((t) => t.art === 'bereitschaft').map((t) => ({ t, sek: K.anmarsch(t, ort), frei: frei(z, t) > 0 })).sort((x, y) => x.sek - y.sek);
      const b = trupps.find((x) => x.frei && x.t.id === a.daten.geschickt) ?? trupps.find((x) => x.frei) ?? { ...trupps[0], sek: trupps[0].sek + 120 };
      const tuer = EINTREFF.zugaenge.map((zg) => ({ zg, d: abstand(zg.tuer, [ort.x, ort.y]) })).sort((x, y) => x.d - y.d)[0].zg.name;
      K.binde(a, b.t.id, b.t.staerke, ort, { tuer });
      return { sek: b.sek, name: b.t.name, team: b.t.id };
    },
    /** Schnellstes freies Paar Sanitäter; sind beide gebunden, kommt das schnellste zwei Minuten später. Nachts sind die Stationen nicht besetzt: Dann geht die Bereitschaft. */
    schickeSani(a, ort) {
      const paare = teams.filter((t) => t.art === 'sanitaeter' && imDienst(z, t)).map((t) => ({ t, sek: K.anmarsch(t, ort), frei: frei(z, t) > 0 })).sort((x, y) => x.sek - y.sek);
      if (!paare.length) { a.daten.ersatz = true; return K.schickeBereit(a, ort); }
      const s = paare.find((x) => x.frei) ?? { ...paare[0], sek: paare[0].sek + 120 };
      K.binde(a, s.t.id, s.t.staerke, ort);
      return { sek: s.sek, name: s.t.posten.name, team: s.t.id, station: s.t.station };
    },
    /** Stufe, die ein Ablauf braucht. Casual: Die Zentrale setzt sie. Simulation: nur Empfehlung, ohne sie dauert das Lenken länger. */
    stufeSoll(a, s) {
      if (stufeNr(s) > stufeNr(a.stufeSoll)) a.stufeSoll = s;
      if (K.casual && stufeNr(z.stufe) < stufeNr(s)) { z.stufeHand = null; setzeStufe(z, K, s, anlass(a)); }   // ein neuer Fall hebt ein Grün des Parkleiters auf
    },
    /** Blitz im Umkreis, den die Welt gerade meldet (Lage wetter, gewitterKm): Entfernung in km oder null. */
    blitzKm: () => { const km = ctx.lies('wetter')?.gewitterKm; return Number.isFinite(km) && km < GEWITTER_KM ? km : null; },
    langsam: (a) => (stufeNr(z.stufe) < stufeNr(a.stufeSoll) ? 1.5 : 1),
    rot(a) { a.stufeSoll = 'gelb'; if (z.stufeHand === 'gruen') z.stufeHand = null; setzeStufe(z, K, 'rot', anlass(a)); },   // nach dem Rot bleibt Gelb bis zum Abschluss
    entwarnung() { if (z.stufe === 'rot') setzeStufe(z, K, 'gelb', 'Räumung beendet'); },
    toreAuf() { const zu = z.tore.map((t, i) => (t.zu ? i : -1)).filter((i) => i >= 0); if (zu.length) tore(z, K, zu, false); },
    stoppe(namen, grund, a, bis = null) {
      const key = a?.id ?? 'befehl', neuGestoppt = [];
      for (const bahn of namen) {
        const alt = z.gestoppt.find((g) => g.bahn === bahn && g.key === key);
        if (alt) { alt.grund = grund; alt.bis = bis; continue; }
        if (!z.gestoppt.some((g) => g.bahn === bahn)) neuGestoppt.push(bahn);
        z.gestoppt.push({ bahn, key, grund, seit: z.zeit, bis });
      }
      if (neuGestoppt.length) K.melde({ art: 'sicherheit-fernstopp', ziel: 'bahnen', schwere: 2, bahnen: neuGestoppt, bahnIds: ids(PARK, neuGestoppt), grund, ort: 'Sicherheitszentrale', text: `Stopp (${grund}): ${neuGestoppt.join(', ')}.` });
      return neuGestoppt;
    },
    gibFrei(namen, a) {
      const key = a?.id ?? 'befehl', vorher = new Set(z.gestoppt.map((g) => g.bahn));
      z.gestoppt = z.gestoppt.filter((g) => !(g.key === key && namen.includes(g.bahn)));
      const frei2 = namen.filter((b) => vorher.has(b) && !z.gestoppt.some((g) => g.bahn === b));
      if (frei2.length) K.melde({ art: 'sicherheit-freigabe', ziel: 'bahnen', schwere: 1, bahnen: frei2, bahnIds: ids(PARK, frei2), ort: 'Sicherheitszentrale', text: `Freigabe: ${frei2.join(', ')}.` });
      return frei2;
    },
    sperreGang(nr, zu) { z.gangSperren = z.gangSperren.filter((x) => x !== nr); if (zu) z.gangSperren.push(nr); },
    kiMeldung(art, ort, urteil) { z.technik.meldungen.push({ zeit: z.zeit, art, ort: ort.name, urteil, durch: 'Mensch am Kameraplatz' }); if (z.technik.meldungen.length > 20) z.technik.meldungen.shift(); },
    durchsage(text, a) { z.bilanz.durchsagen++; K.melde({ art: 'sicherheit-durchsage', schwere: 1, ablauf: a?.id ?? null, ort: 'Park', text }); },
    luftrettung(a) {
      z.luftrettung = a ? { ablauf: a.id, angefordert: a.daten.gerufen, landung: a.daten.landung } : null;
      z.technik.poller.ost = a ? 'unten' : 'oben';
      if (a) K.melde({ art: 'sicherheit-luftrettung', schwere: 3, ablauf: a.id, ort: punkte(PARK).landeplatz.name, text: `Luftrettung angefordert. Landung am Hubschrauberlandeplatz um ${uhr(a.daten.landung)} Uhr.` });
    },
    gaeste() {
      const g = ctx.lies('gaeste'), zahl = [g?.imPark, g?.gesamt, g?.gaeste].find((v) => Number.isFinite(v) && v >= 0);
      return zahl === undefined ? { zahl: gaesteVorgabe(z.zeit), quelle: 'Vorgabe' } : { zahl, quelle: 'gaeste' };
    },
    /** Wer bei einer Räumung noch im Park ist, wie gaeste zählt. Ohne das Modul oder vor seinem ersten Takt der Räumung: 0. */
    nochImPark() { const g = ctx.lies('gaeste'); return g?.raeumung?.laeuft ? g.imPark : 0; },
    waehle: (a, wahl, durch) => waehle(z, K, a, wahl, durch),
  };
  return K;
}
/** Was als Grund einer Alarmstufe genannt wird: der Melder oder die Anordnung, sonst der Name des Ablaufs. */
const anlass = (a) => a.daten.anlass ?? ABLAEUFE[a.art].name;
const nameVon = (a) => (a.art === 'raeumung' && !a.daten.geraeumt ? 'Rauchmelder' : ABLAEUFE[a.art].name); // Räumung heißt es erst, wenn wirklich alle gehen: Neun von zwanzig Meldern haben recht
const ids = (PARK, namen) => namen.map((n) => fahrgeschaefte(PARK).find((f) => f.name === n)?.id ?? null);

function setzeStufe(z, K, stufe, grund) {
  if (z.stufe === stufe) return;
  if (z.stufe !== 'gruen') z.bilanz[z.stufe + 'Min'] += z.zeit - z.stufeSeit;
  z.stufe = stufe; z.stufeSeit = z.zeit; z.stufeGrund = grund; z.polizei = POLIZEI[stufe];
  kuerze(z, K.PARK);
  K.melde({ art: 'sicherheit-alarm', schwere: { gruen: 1, gelb: 3, rot: 4 }[stufe], stufe, ort: 'Sicherheitszentrale', text: STUFE_TEXT[stufe] + '. Grund: ' + grund.replace(/\.$/, '') + '.' });
}
/** Höchste Stufe, die ein laufender Ablauf braucht. Rot gilt bis zur Entwarnung im Abschluss der Räumung. */
const stufeBedarf = (z) => z.ablaeufe.reduce((m, a) => Math.max(m, a.daten.geraeumt && a.schritt !== 'abschluss' ? 2 : stufeNr(a.stufeSoll)), z.auflageBis !== null ? 1 : 0);
/** Dasselbe mit dem Gelb, das der Parkleiter selbst gesetzt hat. */
const stufeZiel = (z) => Math.max(stufeBedarf(z), z.stufeHand === 'gelb' ? 1 : 0);
/** Casual: Die Zentrale führt die Stufe nach, hinauf wie hinunter. Was der Parkleiter gesetzt hat, bleibt. */
function fuehreNach(z, K, grund) {
  if (z.stufeHand === 'gruen' && !stufeBedarf(z)) z.stufeHand = null;   // sein Grün galt dem Fall, der jetzt vorbei ist
  if (K.casual && z.stufeHand !== 'gruen' && stufeNr(z.stufe) !== stufeZiel(z)) setzeStufe(z, K, STUFEN[stufeZiel(z)], grund);
}
const raeumungLaeuft = (z) => z.ablaeufe.some((a) => a.daten.geraeumt);
const schwererLaeuft = (z) => z.ablaeufe.some((a) => ABLAEUFE[a.art].schwer);

// ───────────────────────────── Abläufe: starten, weiterschalten, entscheiden, beenden ─────────────────────────────
const schrittVon = (a) => ABLAEUFE[a.art].schritte.find((s) => s.id === a.schritt);
const frist = (s) => s.frage.frist * FRIST_FAKTOR;

/** mehr: { vonSelbst } = kam ohne Befehl, { allein } = die Zentrale entscheidet auch in der Simulation selbst. */
function starte(z, K, art, wunsch, r, mehr = {}) {
  const def = ABLAEUFE[art];
  const a = { id: 'a' + (++z.nr), art, start: z.zeit, ort: null, daten: null, schritt: null, seit: z.zeit, bis: null, offen: null, wahl: {}, eskalation: 0, fehler: 0, notloesung: false, stufeSoll: 'gruen', mess: {}, verlauf: [], vonSelbst: false, allein: false, ...mehr };
  const d = def.neu(K, r, wunsch ?? {});
  a.ort = d.ort; delete d.ort; a.daten = d;
  z.ablaeufe.push(a); z.bilanz.stoerfaelle++; if (a.vonSelbst) z.bilanz.vonSelbst++;
  K.melde({ art: 'sicherheit-' + art, schwere: def.schwere, ablauf: a.id, ort: a.ort.name, text: def.beginn?.(a, K) ?? `${def.name}: ${a.daten.bahn ?? a.ort.name}.` });
  betritt(z, K, a, def.start ? def.start(a) : def.schritte[0].id);
  return a;
}

function betritt(z, K, a, id) {
  const s = ABLAEUFE[a.art].schritte.find((x) => x.id === id);
  a.schritt = id; a.seit = z.zeit; a.bis = null; a.offen = s.frage ? { ab: z.zeit, stufe: 0 } : null;
  a.verlauf.push({ id, von: z.zeit });
  s.ein?.(a, K);
  if (a.schritt !== id || a.ende !== undefined) return;   // ein hat schon entschieden
  if (!s.frage) a.bis = z.zeit + Math.max(0, s.dauer(a, K));
  const text = s.frage ? s.frage.text(a, K) : s.text(a, K);
  a.verlauf[a.verlauf.length - 1].text = text;
  K.melde({ art: s.frage ? 'sicherheit-entscheidung' : 'sicherheit-schritt', schwere: s.frage && !K.casual && !a.allein ? 2 : 1, ablauf: a.id, schritt: id, ort: (s.wo?.(a, K) ?? a.ort).name, text });
}

/** Wann ist dieser Ablauf wieder dran: Ende des Schritts, Entscheidung der Zentrale (Casual) oder nächste Frist des Parkleiters (Simulation). */
function faellig(a, K) {
  if (!a.offen) return a.bis;
  return K.casual || a.allein ? a.offen.ab + REAKTION_MIN : a.offen.ab + (a.offen.stufe + 1) * frist(schrittVon(a));
}

function weiter(z, K, a) {
  const def = ABLAEUFE[a.art], s = schrittVon(a);
  if (!a.offen) {
    if (s.warte?.(a, K)) { a.bis = z.zeit + 1; return; }
    a.verlauf[a.verlauf.length - 1].bis = z.zeit;
    s.aus?.(a, K);
    return nach(z, K, a, s.dann?.(a, K));
  }
  if (K.casual || a.allein) return waehle(z, K, a, s.frage.vorgabe(a, K), 'zentrale');
  // Simulation: Die Frist ist um, die Lage wird schlechter. Nach der letzten Stufe entscheidet die Schichtleitung der Zentrale.
  const st = ++a.offen.stufe;
  a.eskalation++; z.bilanz.fristen++; K.zuf(def.schwer ? -2 : -1);
  K.melde({ art: 'sicherheit-eskalation', schwere: Math.min(4, def.schwere + (st >= 2 ? 1 : 0)), ablauf: a.id, schritt: s.id, stufe: st, ort: a.daten.geraeumt ? 'Park' : a.ort.name, text: s.frage.verfall[st - 1] });
  if (st === 2 && def.schwer && a.stufeSoll === 'gruen') a.stufeSoll = 'gelb';
  if (st === 2 && def.schwer && z.stufe === 'gruen') setzeStufe(z, K, 'gelb', `${anlass(a)}. Niemand entscheidet, die Zentrale ruft Gelb aus`);
  if (st >= STUFEN_BIS_NOTLOESUNG) { a.notloesung = true; waehle(z, K, a, (s.frage.not ?? s.frage.vorgabe)(a, K), 'schichtleitung'); }
}

function nach(z, K, a, ziel) {
  const liste = ABLAEUFE[a.art].schritte, id = ziel ?? liste[liste.findIndex((s) => s.id === a.schritt) + 1]?.id;
  if (id) betritt(z, K, a, id); else beende(z, K, a);
}

function waehle(z, K, a, wahl, durch) {
  const s = schrittVon(a);
  if (!a.offen || !s.frage) return { ok: false, text: 'In diesem Ablauf ist gerade nichts zu entscheiden.' };
  const optionen = s.frage.optionen(a, K), opt = optionen.find((o) => o.id === wahl) ?? (INNEN.includes(durch) ? optionen[0] : null);
  if (!opt) return { ok: false, text: 'Diese Wahl gibt es hier nicht: ' + wahl + '.' };
  wahl = opt.id;
  a.wahl[s.id] = wahl; a.offen = null;
  Object.assign(a.verlauf[a.verlauf.length - 1], { bis: z.zeit, wahl, durch, antwort: opt.text });
  if (durch === 'parkleiter') z.bilanz.entscheidungen++;
  s.frage.nach?.(a, K, wahl);
  K.melde({ art: 'sicherheit-entschieden', schwere: 1, ablauf: a.id, schritt: s.id, wahl, durch, ort: a.ort.name, text: `${WER[durch]}: ${opt.text}.` });
  nach(z, K, a, s.dann?.(a, K));
  return { ok: true, text: opt.text };
}

function beende(z, K, a) {
  const def = ABLAEUFE[a.art], morgen = z.tag + 1;
  a.ende = z.zeit;
  K.loese(a);
  const urteil = a.notloesung ? 'verschleppt' : a.eskalation || a.fehler ? 'holprig' : 'sauber';
  z.bilanz[urteil]++;
  // Wer schlampt, hat Folgen am nächsten Tag.
  if (urteil === 'verschleppt') { K.zuf(-2); z.folgenMorgen.push({ tag: morgen, aus: a.art, ...def.folge(a) }); }
  else if (urteil === 'holprig' && def.schwer) z.folgenMorgen.push({ tag: morgen, aus: a.art, art: 'ruf', wert: -1, text: `${def.name} gestern: Es lief nicht rund. Gäste schreiben darüber.` });
  else if (a.daten.geraeumt && a.daten.echt !== false) z.folgenMorgen.push({ tag: morgen, aus: a.art, art: 'ruf', wert: 1, text: 'Die Räumung gestern lief ruhig. Das spricht sich herum.' });
  z.archiv.push({ id: a.id, art: a.art, name: nameVon(a), ort: a.ort.name, start: a.start, ende: a.ende, dauerMin: Math.round((a.ende - a.start) * 10) / 10, urteil, eskalation: a.eskalation, fehler: a.fehler, wahl: a.wahl, mess: a.mess, schritte: a.verlauf.map((v) => v.id) });
  z.ablaeufe = z.ablaeufe.filter((x) => x !== a);
  K.melde({ art: 'sicherheit-abschluss', schwere: 1, ablauf: a.id, urteil, ort: a.ort.name, text: `${nameVon(a)} abgeschlossen nach ${Math.round(a.ende - a.start)} Minuten: ${urteil}.` });
  // Casual: Die Zentrale nimmt die Stufe zurück, sobald kein Ablauf sie mehr braucht.
  fuehreNach(z, K, 'kein Ablauf braucht mehr');
  // Tore, die der Plan während der Räumung geschlossen hätte, schließen jetzt.
  if (a.daten.geraeumt) torplan(z, K);
  // Schwere Fälle, die gewartet haben, kommen zehn Minuten später. Die aus dem Zeitplan entfallen, wenn der Tag zu Ende ist; ein Zustand, den ein anderes Modul meldet, bleibt.
  if (def.schwer) for (const e of z.plan) if (e.status === 'wartet') { e.zeit = z.zeit + 10; e.status = !e.key && e.zeit % TAG > PLAN.bis ? 'entfallen' : 'offen'; }
}

// ───────────────────────────── Zeitplan, Routine, Tageswechsel ─────────────────────────────
function tagesbeginn(z, K) {
  const tag = tagVon(z.zeit), beginn = (tag - 1) * TAG;
  if (z.stufe !== 'gruen') { z.bilanz[z.stufe + 'Min'] += beginn - Math.min(beginn, z.stufeSeit); z.stufeSeit = Math.max(z.stufeSeit, beginn); }
  if ((!z.tag || z.zeit > beginn) && !raeumungLaeuft(z)) { const zu = torplanZu(z.oeffnung, z.zeit % TAG); z.tore.forEach((t, i) => { t.zu = zu.includes(i); t.seit = beginn; }); }   // Einstieg mitten am Tag: Tore nach Plan
  if (z.tag) z.gestern = { tag: z.tag, ...z.bilanz, faelle: z.archiv.map((f) => ({ art: f.art, urteil: f.urteil, dauerMin: f.dauerMin })) };
  z.tag = tag; z.bilanz = bilanzNeu(); z.archiv = []; z.auflageBis = null; z.stufeHand = null; z.technik.zaun = 0;
  for (const e of z.plan) if (e.key && (e.status === 'wartet' || e.status === 'offen')) delete z.gekoppelt[e.key];   // wartet noch: Der nächste Schritt meldet ihn neu
  z.folgen = z.folgenMorgen; z.folgenMorgen = [];
  // Schichtwechsel der Nacht: Die Stufe geht zurück, wenn kein Ablauf sie braucht.
  if (stufeNr(z.stufe) > stufeBedarf(z)) setzeStufe(z, K, STUFEN[stufeBedarf(z)], 'Tageswechsel');
  for (const f of z.folgen) {
    if (f.art === 'auflage') { z.auflageBis = beginn + f.bis; if (z.stufe === 'gruen') setzeStufe(z, K, 'gelb', 'Auflage der Aufsicht bis ' + uhr(f.bis) + ' Uhr'); }
    K.melde({ art: 'sicherheit-folge', schwere: 2, folge: f.art, ...(f.stueck !== undefined && { stueck: f.stueck }), ort: 'Park', text: f.text });
  }
  fuehreNach(z, K, 'Tageswechsel');
  const p = tagesplan(z.seed, tag, { gewitter: K.ctx.lies('wetter')?.gewitter, bahnen: verschleiss(K.ctx.lies('bahnen')), netze: verschleiss(K.ctx.lies('netze')) });
  z.plan = p.plan.map((e) => ({ ...e, zeit: beginn + e.minute, status: beginn + e.minute < z.zeit ? 'entfallen' : 'offen' }));
  z.klein = p.klein.map((e) => ({ ...e, zeit: beginn + e.minute, fertig: beginn + e.minute < z.zeit }));
  z.routine = ROUTINE.map((r, i) => i).filter((i) => beginn + ROUTINE[i][0](z.oeffnung) >= z.zeit);
}

/** Der Parkleiter hat die Öffnungszeit geändert: Tore, die nur der alte Plan zuhält, gehen auf, und umgekehrt. Was nach dem neuen Plan noch kommt, steht wieder an. */
function neueZeiten(z, K, o) {
  const alt = z.oeffnung, m = z.zeit % TAG;
  z.oeffnung = o;
  if (z.tag !== tagVon(z.zeit)) return;   // der Tagesbeginn stellt alles nach dem neuen Plan
  const war = torplanZu(alt, m), soll = torplanZu(o, m), auf = war.filter((i) => !soll.includes(i) && z.tore[i].zu), zu = soll.filter((i) => !war.includes(i) && !z.tore[i].zu);
  if (!raeumungLaeuft(z)) for (const [liste, wert] of [[auf, false], [zu, true]]) if (liste.length) tore(z, K, liste, wert);
  ROUTINE.forEach(([wann], i) => { if (wann(o) !== wann(alt) && wann(o) > m && !z.routine.includes(i)) z.routine.push(i); });
}

/**
 * Ein Störfall ist dran, aus dem Zeitplan oder aus dem Zustand eines anderen Moduls (e.key). Nie zwei schwere zugleich, höchstens PLAN.hoechstens
 * am Tag für den Parkleiter: Darüber entfällt, was nur im Zeitplan steht; was ein anderes Modul wirklich meldet, führt die Zentrale allein.
 */
function planFaellig(z, K, e) {
  const voll = z.bilanz.vonSelbst >= PLAN.hoechstens;
  const m = z.zeit % TAG, ruhig = m < z.oeffnung.auf + PLAN.von - OEFFNUNG.auf || m > z.oeffnung.zu + PLAN.bis - OEFFNUNG.zu;   // der Park hat später auf oder früher zu als nach Vorgabe
  if (e.key ? !z.gekoppelt[e.key] : voll || ruhig || raeumungLaeuft(z)) { e.status = 'entfallen'; return; }
  if (SCHWER[e.art] && schwererLaeuft(z)) { e.status = 'wartet'; return; }
  e.status = 'gestartet';
  e.ablauf = starte(z, K, e.art, e.wunsch ?? {}, e.key ? zufall(z.seed, 'kopplung', e.key, z.tag, e.minute) : zufall(z.seed, 'fall', z.tag, e.nr), { vonSelbst: true, allein: !!e.key && voll }).id;
}

/** Kleine Meldungen der Technik: Ein Mensch am Kameraplatz entscheidet, niemand muss den Parkleiter fragen. */
function kleinFaellig(z, K, e) {
  e.fertig = true;
  const r = zufall(z.seed, 'klein', z.tag, e.nr), PARK = K.PARK, m = z.zeit % TAG, offen = K.offen();
  const w = aus(r, PARK.wege), p = w.linie[Math.floor(r() * w.linie.length)], ort = ortAn(PARK, p[0], p[1], w.name), kurz = (team, k, min) => K.binde(null, team, k, ort, { bis: z.zeit + min, text: 'Nachsehen' });
  if (e.was === 'gegenstand' && offen) {
    K.kiMeldung('gegenstand', ort, 'bestätigt'); kurz(K.pr(ort), 1, 10);
    K.melde({ art: 'sicherheit-meldung', schwere: 1, ort: ort.name, text: `Die Kamera meldet einen verlassenen Gegenstand: ${ort.name}. Ein Mensch am Kameraplatz sieht hin. Eine Präventionskraft bringt den Rucksack ins Fundbüro.` });
  } else if (e.was === 'sturz' && offen) {
    K.kiMeldung('sturz', ort, 'verworfen');
    K.melde({ art: 'sicherheit-meldung', schwere: 1, ort: ort.name, text: `Die Kamera meldet einen Sturz: ${ort.name}. Ein Mensch am Kameraplatz sieht hin: Ein Kind bindet sich die Schuhe. Verworfen.` });
  } else if (e.was === 'tuer') {
    const zg = aus(r, EINTREFF.zugaenge), o = ortAn(PARK, zg.tuer[0], zg.tuer[1]);
    K.binde(null, K.st(o), 1, o, { bis: z.zeit + 5, text: 'Tür schließen', tuer: zg.name });
    K.melde({ art: 'sicherheit-meldung', schwere: 1, ort: zg.name, text: `Die Kulissentür am Zugang ${zg.name} steht offen und meldet sich in der Zentrale. Die Standardsicherheit schließt sie.` });
  } else if (e.was === 'zaun') {
    z.technik.zaun++;
    const nachts = m < DIENST.von || m >= dienstBis(z.oeffnung);
    if (!nachts) K.binde(null, 'st-zaun', 2, kader(PARK).find((t) => t.id === 'st-zaun').posten, { bis: z.zeit + 10, text: 'Zaun prüfen' });
    K.melde({ art: 'sicherheit-meldung', schwere: 1, ort: 'Zaun', text: nachts ? 'Ein Zaunsensor meldet sich. Die Drohne sieht mit dem Wärmebild nach: ein Reh. Sie meldet nur.' : 'Ein Zaunsensor meldet sich. Der Patrouillenwagen fährt hin: ein Ast im Zaun.' });
  }
}

// Feste Zeiten des Tages (Auftrag Kapitel 13): Routine der Zentrale in beiden Modi, der Parkleiter kann jedes Tor selbst stellen.
const tore = (z, K, liste, zu) => { for (const i of liste) if (z.tore[i].zu !== zu) { z.tore[i].zu = zu; z.tore[i].seit = z.zeit; } K.melde({ art: 'sicherheit-tor', ziel: 'gaeste', schwere: 1, tore: liste, zu, ort: 'Sektortore', text: `Sektortore ${zu ? 'geschlossen' : 'geöffnet'}: ${liste.map((i) => K.PARK.sicherheit.sektortore[i].name).join(', ')}.` }); };
/**
 * Torplan der Zentrale, bei der vorgegebenen Öffnung von 9 bis 20 Uhr (sonst nach z.oeffnung): Um 20:00 schließen die Übergänge zwischen den Welten (Hotelgäste bleiben in ihrer Welt), um 22:30 das Tor zum Eingang (nach den
 * Restaurants im Reich der Maschinen). Um 7:00 öffnen die Übergänge wieder, dann öffnen die Cafés für die Hotelgäste; das Tor zum Eingang bleibt bis zum Rundgang um 8:30 zu.
 */
const torplanZu = (o, m) => [...(m >= torEingangZu(o) || m < rundgang(o) ? [0] : []), ...(m >= o.zu || m < FRUEHSTUECK ? [1, 2, 3, 4, 5] : [])];
const torplan = (z, K) => { const zu = torplanZu(z.oeffnung, z.zeit % TAG).filter((i) => !z.tore[i].zu); if (zu.length && !raeumungLaeuft(z)) tore(z, K, zu, true); };   // während einer Räumung bleibt alles offen, danach wird nachgeholt
const ROUTINE = [   // [Minute des Tages zur Öffnung o, was geschieht]
  [() => 60, (z, K) => K.melde({ art: 'sicherheit-uebung', schwere: 1, ort: 'Park', text: `Nachtübung von Bereitschaft und Standardsicherheit: Räumen über den Steg an ${fahrgeschaefte(K.PARK)[z.tag % fahrgeschaefte(K.PARK).length].name}.` })],
  [() => 120, (z, K) => { z.technik.drohnen = ['Runde am Zaun', 'Runde über den Welten']; K.melde({ art: 'sicherheit-drohne', schwere: 1, ort: 'Verwaltungsdach', text: 'Drohnenrunde mit Wärmebild. Die Drohnen melden nur.' }); }],
  [() => 150, (z) => { z.technik.drohnen = ['Station', 'Station']; }],
  [() => 300, (z) => { z.technik.poller.ost = 'unten'; }],     // 5:00 Anlieferung
  [() => 390, (z) => { if (!z.luftrettung) z.technik.poller.ost = 'oben'; }],
  [() => FRUEHSTUECK, (z, K) => tore(z, K, [1, 2, 3, 4, 5], false)],
  // 8:30 Der Betriebsleiter geht den Park ab: Alle Tore auf, ein Fernstopp von gestern ist geprüft und aufgehoben.
  [rundgang, (z, K) => { tore(z, K, z.tore.map((t, i) => i), false); K.gibFrei(z.gestoppt.filter((g) => g.key === 'befehl' && g.seit < (z.tag - 1) * TAG).map((g) => g.bahn), null); }],
  [(o) => o.zu, (z, K) => { torplan(z, K); for (const f of z.folgen) if (f.art === 'gang') K.melde({ art: 'sicherheit-folge-ende', schwere: 1, folge: f.art, stueck: f.stueck, ort: 'Park', text: 'Die Leitungstrasse ist geflickt, der Gang ist wieder frei.' }); }],
  // 22:00 Schichtende: Wer dienstfrei wird, bringt seinen Fall zu Ende, ein Auftrag des Parkleiters endet.
  [dienstBis, (z, K) => { z.einsaetze = z.einsaetze.filter((e) => !e.befohlen || K.dienst(e.team)); }],
  [torEingangZu, torplan],
];

/**
 * Zustand der anderen Module: Eine Bahn steht, ein Netz ist ausgefallen, eine Gasse ist voll, ohne dass hier ein Ablauf läuft.
 * Jeder solche Zustand löst genau einen Ablauf aus, solange er ohne Unterbrechung gemeldet wird. Er geht denselben Weg wie ein Fall aus dem
 * Zeitplan (planFaellig): Ein zweiter schwerer wartet, und ist er vorbei, bevor er dran war, entfällt er.
 */
function koppeln(z, K) {
  const PARK = K.PARK, gesehen = new Set();
  const sehe = (key, versorgt, art, wunsch = {}) => {
    gesehen.add(key);
    if (z.gekoppelt[key]) return;
    z.gekoppelt[key] = true;
    if (versorgt) return;
    const e = { minute: Math.floor(z.zeit % TAG), art, nr: z.plan.length, zeit: z.zeit, status: 'offen', key, wunsch };
    z.plan.push(e); planFaellig(z, K, e);
  };
  // Wo die Einträge stehen, ist bekannt (stelle: fahrgeschaefte, wege). Hat eine Lage diese Stelle nicht, wird sie drei Ebenen tief durchsucht, das ist teuer.
  const eintraege = (ganz, stelle, feld) => { const e = [], lage = ganz?.[stelle] ?? ganz, tief = lage === ganz ? 3 : 1; (function such(o, name, tiefe) { if (!o || typeof o !== 'object') return; if (feld in o) e.push([o.name ?? name, o]); if (tiefe < tief) for (const [k, v] of Object.entries(o)) such(v, k, tiefe + 1); })(lage, '', 0); return e; };
  // Strom zuerst: Ist das Netz weg, stehen die Bahnen deshalb. Das ist ein Störfall, nicht fünfzehn.
  const netze = K.ctx.lies('netze'), netz = (art) => netze?.[art] ?? netze?.netze?.[art], aus = (art) => netz(art)?.ok === false && !(art === 'strom' && netz(art).quelle === 'netz');   // quelle netz: Ein Kabel ist durch, der Rest des Parks hat Strom
  for (const art of ['strom', 'kaelte']) if (aus(art)) sehe(art, z.ablaeufe.some((a) => a.art === art), art);
  for (const [name, o] of eintraege(K.ctx.lies('bahnen'), 'fahrgeschaefte', 'status')) {
    const f = fahrgeschaefte(PARK).find((x) => x.name === name || x.id === name || (o.id && x.id === o.id));
    // Sitzt niemand fest (festsitzend 0: bei der Prüfung aufgefallen, schon geräumt), repariert die Technik ohne Ablauf der Zentrale.
    if (f && o.festsitzend !== 0 && /still|st(ö|oe)r|defekt|ausfall/i.test(String(o.status))) sehe('bahn:' + f.name, aus('strom') || z.gestoppt.some((g) => g.bahn === f.name), 'bahn', { bahn: f.name });
    else if (f && o.status === 'fernstopp' && o.festsitzend > 0) sehe('fest:' + f.name, aus('strom') || z.gestoppt.some((g) => g.bahn === f.name), 'bahn', { bahn: f.name, befund: 'defekt' });
  }
  for (const [name, o] of eintraege(K.ctx.lies('gaeste'), 'wege', 'dichte')) {
    const weg = PARK.wege[o.nr]?.name === name ? o.nr : PARK.wege.findIndex((w) => w.name === name);   // vier Seitengassen teilen sich Namen, gaeste nennt die Nummer dazu
    // Bei einer Räumung sind volle Gassen der Zweck, kein Störfall.
    if (weg >= 0 && Number.isFinite(o.dichte) && o.dichte >= DICHTE_ROT && !raeumungLaeuft(z)) sehe('gasse:' + weg, z.ablaeufe.some((a) => a.art === 'gasse' && a.daten.weg === weg), 'gasse', { weg, dichte: Math.min(GRENZEN.dichte[1], Math.round(o.dichte * 10) / 10) });
  }
  for (const k of Object.keys(z.gekoppelt)) if (!gesehen.has(k)) { delete z.gekoppelt[k]; for (const e of z.plan) if (e.key === k && (e.status === 'wartet' || e.status === 'offen')) e.status = 'entfallen'; }
}

/** Das nächste fällige Ereignis. Bei gleicher Zeit gilt die Reihenfolge hier. */
function naechstes(z, K) {
  let best = null;
  const kandidat = (zeit, tu) => { if (zeit !== null && zeit !== undefined && (!best || zeit < best.zeit)) best = { zeit, tu }; };
  const heute = z.tag === tagVon(z.zeit);
  kandidat(heute ? z.tag * TAG : z.zeit, () => tagesbeginn(z, K));
  if (z.auflageBis !== null) kandidat(z.auflageBis, () => { z.auflageBis = null; if (stufeNr(z.stufe) > stufeZiel(z)) setzeStufe(z, K, STUFEN[stufeZiel(z)], 'Auflage erfüllt'); });
  if (heute) for (const i of z.routine) kandidat((z.tag - 1) * TAG + ROUTINE[i][0](z.oeffnung), () => { z.routine = z.routine.filter((x) => x !== i); ROUTINE[i][1](z, K); });
  if (heute) for (const e of z.plan) if (e.status === 'offen') kandidat(e.zeit, () => planFaellig(z, K, e));
  if (heute) for (const e of z.klein) if (!e.fertig) kandidat(e.zeit, () => kleinFaellig(z, K, e));
  for (const a of z.ablaeufe) kandidat(faellig(a, K), () => weiter(z, K, a));
  for (const g of z.gestoppt) if (g.bis !== null) kandidat(g.bis, () => { z.gestoppt = z.gestoppt.filter((x) => x !== g); if (!z.gestoppt.some((x) => x.bahn === g.bahn)) K.melde({ art: 'sicherheit-freigabe', ziel: 'bahnen', schwere: 1, bahnen: [g.bahn], bahnIds: ids(K.PARK, [g.bahn]), ort: 'Sicherheitszentrale', text: `Freigabe nach ${g.grund}: ${g.bahn}.` }); });
  for (const e of z.einsaetze) if (e.bis !== undefined) kandidat(e.bis, () => { z.einsaetze = z.einsaetze.filter((x) => x !== e); });
  return best;
}

/**
 * Blitzortung der Welt: Solange sie Blitze im Umkreis meldet, zählen die 30 Minuten Ruhe neu, und eine Freigabe, die schon lief, geht zurück auf Schließen.
 * Meldet niemand Blitze (Übung aus dem Leitstand, eigener Gewittertag der Zentrale), gilt die Vorhersage aus dem ersten Schritt.
 */
function blitzortung(z, K, ziel) {
  const a = z.ablaeufe.find((x) => x.art === 'gewitter'), km = a ? K.blitzKm() : null;
  if (!a || (km === null && !a.daten.blitzt)) return;
  const neu = km === null || !a.daten.blitzt; a.daten.blitzt = km !== null;
  if (km !== null) {
    a.daten.km = km; a.daten.letzterBlitz = ziel;
    if (['freigabe', 'anlauf', 'abschluss'].includes(a.schritt)) { a.daten.wieder = true; a.verlauf[a.verlauf.length - 1].bis = z.zeit; return betritt(z, K, a, 'raeumen'); }
  }
  if (a.schritt !== 'abwarten') return;
  const s = schrittVon(a), text = a.verlauf[a.verlauf.length - 1].text = s.text(a, K); a.bis = z.zeit + s.dauer(a, K);
  if (neu) K.melde({ art: 'sicherheit-schritt', schwere: 1, ablauf: a.id, schritt: a.schritt, ort: a.ort.name, text });
}

export function tick(z, t, ctx) {
  const beginn = (t.tag - 1) * TAG + t.minute, ziel = beginn + t.dt, K = kontext(z, ctx);
  if (z.zeit === null || beginn > z.zeit + TAG) z.zeit = beginn;   // erster Schritt oder Lücke über einen Tag: dort weitermachen
  const { von, bis } = ctx.lies('leitung')?.oeffnung ?? {};
  if (von >= 0 && bis > von && (von !== z.oeffnung.auf || bis !== z.oeffnung.zu)) neueZeiten(z, K, { auf: von, zu: bis });
  if (z.tag === tagVon(z.zeit)) { fuehreNach(z, K, 'Die Zentrale führt die Stufe'); koppeln(z, K); }   // fuehreNach greift nur nach einem Wechsel zu Casual
  blitzortung(z, K, ziel);
  for (let n = naechstes(z, K); n && n.zeit < ziel; n = naechstes(z, K)) { z.zeit = Math.max(z.zeit, n.zeit); n.tu(); }
  z.zeit = Math.max(z.zeit, ziel);
  z.gaeste = K.gaeste();
}

// ───────────────────────────── Befehle ─────────────────────────────
export function befehl(z, b, ctx) {
  if (z.zeit === null) z.zeit = 0;
  const K = kontext(z, ctx), PARK = ctx.PARK, nein = (text) => ({ ok: false, text }), ja = (text) => ({ ok: true, text });
  const ablauf = (art) => z.ablaeufe.find((a) => a.id === b.ablauf) ?? (b.ablauf ? null : z.ablaeufe.find((a) => (!art || a.art === art)));
  const durch = Object.hasOwn(WER, b?.durch) && !INNEN.includes(b.durch) ? b.durch : 'parkleiter', anordnung = `Anordnung des ${WER[durch]}s`;
  const raeumt = z.ablaeufe.find((a) => a.daten.geraeumt && a.schritt !== 'abschluss' && a.schritt !== 'danach'), grund = typeof b?.grund === 'string' && b.grund.trim() ? b.grund : undefined;
  switch (b?.art) {
    case 'alarm': {
      if (!STUFEN.includes(b.stufe)) return nein('Stufen: gruen, gelb, rot.');
      if (b.stufe === 'rot') return befehl(z, { art: 'raeumung', grund, durch }, ctx);
      if (raeumt) return nein('Die Räumung läuft. Die Stufe bleibt Rot, bis der Park leer gemeldet ist.');
      if (b.stufe === 'gruen' && z.auflageBis !== null) return nein('Auflage der Aufsicht: Gelb bis ' + uhr(z.auflageBis) + ' Uhr.');
      // Setzt er etwas anderes, als die Abläufe brauchen, gilt sein Wort auch in Casual. Ein Gelb in Casual ist immer sein Wille, dort setzt die Zentrale das Nötige selbst.
      z.stufeHand = stufeNr(b.stufe) !== stufeBedarf(z) || (K.casual && b.stufe === 'gelb') ? b.stufe : null;
      setzeStufe(z, K, b.stufe, grund ?? anordnung);
      return ja(STUFE_TEXT[b.stufe] + '.');
    }
    case 'raeumung': {
      const a = z.ablaeufe.find((x) => x.art === 'raeumung');
      if (a?.daten.geraeumt) return nein('Die Räumung läuft schon.');
      if (a?.offen) return waehle(z, K, a, 'raeumen', durch);
      if (a) { a.verlauf[a.verlauf.length - 1].bis = z.zeit; K.loese(a); betritt(z, K, a, 'rot'); } else starte(z, K, 'raeumung', { grund: grund ?? anordnung + '.' }, zufall(z.seed, 'hand', z.nr));
      return ja('Vollständige Räumung ausgelöst. Alarmstufe Rot.');
    }
    case 'entscheid': {
      const a = z.ablaeufe.find((x) => x.id === b.ablauf) ?? (b.ablauf ? null : z.ablaeufe.filter((x) => x.offen).length === 1 ? z.ablaeufe.find((x) => x.offen) : null);
      if (a && b.schritt !== undefined && a.schritt !== b.schritt) return nein('Das ist schon entschieden.');
      return a ? waehle(z, K, a, b.wahl, durch) : nein('Ablauf nicht gefunden.');
    }
    case 'ausloesen': {
      if (!ARTEN.includes(b.ablauf)) return nein('Abläufe: ' + ARTEN.join(', ') + '.');
      const { name, einmal } = ABLAEUFE[b.ablauf];
      if (einmal && z.ablaeufe.some((x) => x.art === b.ablauf)) return nein(name + ' läuft schon.');
      const { wunsch, fehler } = einzelheiten(PARK, b.ablauf, b);
      if (fehler) return nein(`${name}: ${fehler}`);
      const a = starte(z, K, b.ablauf, wunsch, zufall(z.seed, 'hand', z.nr, b.ablauf));
      return { ok: true, text: `${name} ausgelöst: ${a.ort.name}.`, ablauf: a.id };
    }
    case 'luftrettung': {
      const a = ablauf('medizin');
      if (!a || a.art !== 'medizin') return nein('Kein medizinischer Notfall läuft.');
      if (a.offen && a.schritt === 'transport') return waehle(z, K, a, 'luftrettung', 'parkleiter');
      if (a.wahl.transport || a.daten.vorab) return nein('Der Transport ist schon entschieden.');
      a.daten.vorab = true; a.daten.gerufen = z.zeit;
      return ja(`Luftrettung angefordert. Anflug ${a.daten.anflugMin} Minuten.`);
    }
    case 'durchsage': {
      const a = z.ablaeufe.find((x) => x.id === b.ablauf), kind = z.ablaeufe.some((x) => x.art === 'kind');
      if (typeof b.text !== 'string' || !b.text.trim()) return nein('Die Durchsage braucht einen Text.');
      // Kein Wortfilter: Einem freien Text sieht niemand sicher an, ob er das Kind meint. Solange eines vermisst wird, gehen nur die festen Durchsagen.
      const text = Object.hasOwn(DURCHSAGEN, b.text) ? DURCHSAGEN[b.text].replace('um 20 Uhr', `um ${stunde(z.oeffnung.zu)} Uhr`) : b.text, fest = Object.hasOwn(DURCHSAGEN, b.text) || Object.values(DURCHSAGEN).includes(text);
      if (a?.art === 'kind' || (kind && !fest)) return nein('Nach einem verlorenen Kind wird nie über Lautsprecher gerufen. Kamera, dann Präventionsteam. Bis es gefunden ist, gehen nur die festen Durchsagen: ' + Object.keys(DURCHSAGEN).join(', ') + '.');
      K.durchsage(text, a);
      return ja('Durchsage läuft.');
    }
    case 'tor': {
      const liste = b.tor === 'alle' ? z.tore.map((t, i) => i) : [b.tor];
      if (liste.some((i) => !Number.isInteger(i) || !z.tore[i])) return nein('Tore: 0 bis ' + (z.tore.length - 1) + ' oder "alle".');
      if (typeof b.zu !== 'boolean') return nein('zu: true schließt, false öffnet.');
      if (b.zu && raeumt) return nein('Bei einer Räumung bleiben alle Sektortore offen.');
      tore(z, K, liste, b.zu);
      return ja(b.zu ? `Tor schließt in ${TOR_ZU_SEK} Sekunden. Die Fluchttüren öffnen von beiden Seiten ohne Schlüssel.` : 'Tor offen.');
    }
    case 'fernstopp': case 'freigabe': {
      const alle = fahrgeschaefte(PARK), liste = b.bahn === 'alle' ? alle : b.bahn === 'aussen' ? alle.filter((f) => f.aussen) : alle.filter((f) => f.name === b.bahn || (f.id && f.id === b.bahn));
      if (!liste.length) return nein('Bahn nicht gefunden: ' + b.bahn + '.');
      const namen = liste.map((f) => f.name);
      if (b.art === 'fernstopp') { K.stoppe(namen, grund ?? 'Fernstopp des Parkleiters', null); return ja(`Gestoppt: ${namen.join(', ')}.`); }
      const freiNun = K.gibFrei(namen, null), haengt = z.gestoppt.filter((g) => namen.includes(g.bahn));
      if (!freiNun.length && haengt.length) return nein(`${haengt[0].bahn} bleibt gestoppt: ${haengt[0].grund}.`);
      return ja(freiNun.length ? `Freigegeben: ${freiNun.join(', ')}.` : 'Keine dieser Bahnen war vom Parkleiter gestoppt.');
    }
    case 'team': {
      const t = kader(PARK).find((x) => x.id === b.team);
      if (!t) return nein('Team nicht gefunden. Teams: ' + kader(PARK).map((x) => x.id).join(', ') + '.');
      if (b.ziel === 'posten') { z.einsaetze = z.einsaetze.filter((e) => !(e.team === t.id && e.befohlen)); return ja(`${t.name}: zurück auf den Posten.`); }
      const a = z.ablaeufe.find((x) => x.id === b.ziel), min = b.minuten ?? AUFTRAG_MIN, [von, bis] = GRENZEN.minuten;
      // Passt das Team zu einer offenen Frage des Ablaufs, ist das Schicken die Entscheidung. Es geht genau dieses Team, dorthin, wo der Schritt spielt.
      const opt = a?.offen && schrittVon(a).frage.optionen(a, K).find((o) => o.id === t.art || o.team === t.art);
      const p = a ? (opt && schrittVon(a).wo?.(a, K)) || a.ort : ortAus(PARK, b.ziel);
      if (!p) return nein('Ziel: Kennung eines Ablaufs, "posten" oder { x, y } in Metern auf begehbarem Gelände.');
      if (!Number.isFinite(min) || min < von || min > bis) return nein(`minuten: ${von} bis ${bis}.`);
      if (t.art === 'zentrale') return nein('Die Sicherheitszentrale ist 24 Stunden besetzt.');
      if (!imDienst(z, t)) return nein(`${t.name} ist dienstfrei. Dienst ist von ${uhr(DIENST.von)} bis ${uhr(dienstBis(z.oeffnung))} Uhr.`);
      if (!frei(z, t)) return nein(`${t.name} ist gebunden.`);
      const sek = K.anmarsch(t, p);
      if (opt) { a.daten.geschickt = t.id; waehle(z, K, a, opt.id, 'parkleiter'); delete a.daten.geschickt; } else K.binde(a ?? null, t.id, frei(z, t), p, { befohlen: true, text: 'Auftrag des Parkleiters', ...(a ? {} : { bis: z.zeit + sek / 60 + min }) });
      return { ok: true, text: `${t.name} ist in ${sek} Sekunden da: ${p.name}.`, sek };
    }
    default: return nein('Unbekannter Befehl. Befehle: ' + Object.keys(BEFEHLE).join(', ') + '.');
  }
}

// ───────────────────────────── Lage und Selbsttest ─────────────────────────────
export function lage(z, ctx) {
  const PARK = ctx.PARK, K = kontext(z, ctx), jetzt = z.zeit ?? 0, m = jetzt % TAG, nacht = m < DIENST.von || m >= dienstBis(z.oeffnung);
  const ablaeufe = z.ablaeufe.map((a) => {
    const def = ABLAEUFE[a.art], s = schrittVon(a), nr = def.schritte.indexOf(s) + 1, zentrale = K.casual || a.allein, frist = a.offen ? faellig(a, K) : null;
    const wer = a.daten.ersatz ? [...new Set(s.wer.map((w) => (/^(Präventionsteam|Sanitäter|Notfall)/.test(w) ? 'Bereitschaftsteam' : w)))] : s.wer;
    return {
      id: a.id, art: a.art, name: nameVon(a), geraeumt: !!a.daten.geraeumt, schwere: def.schwere, schwer: !!def.schwer, ort: a.ort, start: a.start, seitMin: Math.round(jetzt - a.start),
      schritt: a.schritt, schrittNr: nr, schritte: def.schritte.length, text: a.verlauf[a.verlauf.length - 1].text, wer, schrittOrt: s.wo?.(a, K) ?? a.ort, bis: a.bis, restMin: a.bis === null ? null : Math.max(0, Math.round((a.bis - jetzt) * 10) / 10),
      entscheidung: a.offen ? { frage: s.frage.text(a, K), optionen: s.frage.optionen(a, K).map((o) => ({ id: o.id, text: o.text })), vorgabe: s.frage.vorgabe(a, K), stufe: a.offen.stufe, frist, restMin: Math.max(0, Math.round((frist - jetzt) * 10) / 10), selbst: zentrale, droht: zentrale ? 'Die Zentrale entscheidet selbst.' : s.frage.verfall[a.offen.stufe] } : null, vonSelbst: a.vonSelbst, allein: a.allein,
      eskalation: a.eskalation, stufeSoll: a.stufeSoll, mess: { ...a.mess }, verlauf: a.verlauf.map((v) => ({ ...v })),
    };
  });
  const teams = kader(PARK).map((t) => {
    const e = z.einsaetze.filter((x) => x.team === t.id), da = imDienst(z, t) || e.length > 0;   // wer seinen Fall zu Ende bringt, ist noch im Dienst
    return { id: t.id, art: t.art, name: t.name, staerke: staerke(z, t), frei: frei(z, t), imDienst: da, hoeherQualifiziert: t.hoeherQualifiziert ?? 0, zivil: !!t.zivil && (t.art !== 'bereitschaft' || !nacht), rollen: t.rollen ?? null, ort: e[0]?.ort ?? (aufStreife(z, t) ? t.streife : t.posten), aufgabe: e[0]?.text ?? (aufStreife(z, t) ? 'Streife in Zivil' : da ? AUFGABE[t.art] : 'dienstfrei'), ablauf: e[0]?.ablauf ?? null };
  });
  const gelbMin = z.bilanz.gelbMin + (z.stufe === 'gelb' ? jetzt - z.stufeSeit : 0), rotMin = z.bilanz.rotMin + (z.stufe === 'rot' ? jetzt - z.stufeSeit : 0);
  const g = z.gaeste ?? { zahl: gaesteVorgabe(jetzt), quelle: 'Vorgabe' };   // aus dem Zustand: lage liest nie ein anderes Modul, sonst lesen sich zwei Lagen im Kreis
  return {
    tag: z.tag, minute: m,
    alarmstufe: z.stufe, alarmText: STUFE_TEXT[z.stufe], alarmSeit: z.stufeSeit, alarmGrund: z.stufeGrund, alarmEmpfohlen: STUFEN[K.casual ? stufeZiel(z) : stufeBedarf(z)], alarmVonHand: z.stufeHand, polizei: z.polizei,
    besetzungFaktor: z.stufe === 'gruen' ? 1 : 2, zusatzKraefte: z.stufe === 'gruen' ? 0 : Object.values(personal(PARK).standard).reduce((s, n) => s + n, 0),
    ablaeufe, offeneEntscheidungen: ablaeufe.filter((a) => a.entscheidung).length,
    teams,
    sektoren: Object.entries(SEKTOREN).map(([id, name]) => ({ id, name })),
    tore: PARK.sicherheit.sektortore.map((t, i) => ({ nr: i, name: t.name, at: t.at, zustand: !z.tore[i].zu ? 'offen' : jetzt - z.tore[i].seit < TOR_ZU_SEK / 60 ? 'schließt' : 'zu', zu: z.tore[i].zu, schliesstInSek: TOR_ZU_SEK, fluchttueren: true })),
    gestoppt: z.gestoppt.map((x) => ({ bahn: x.bahn, grund: x.grund, seit: x.seit, bis: x.bis })),
    gangSperren: [...z.gangSperren], gaengeGesperrt: [...z.gangSperren],   // gaengeGesperrt: so lesen es betrieb und netze
    bereitVerzugSek: gangVerzug(PARK, z.gangSperren),
    luftrettung: z.luftrettung ? { ...z.luftrettung } : null,
    technik: {
      kameras: { aktiv: true, auchInGaengen: true, meldet: ['Sturz', 'Gedränge', 'verlassener Gegenstand'], entscheidet: 'ein Mensch am Kameraplatz' },
      meldungen: z.technik.meldungen.map((x) => ({ ...x })),
      zaehlung: { gesamt: g.zahl, quelle: g.quelle },
      drohnen: z.technik.drohnen.map((d, i) => ({ nr: i + 1, status: d, meldetNur: true })),
      zaun: { hoeheM: ZAUN_M, sensoren: true, meldungenHeute: z.technik.zaun },
      funk: 'Digitalfunk', sichtschutz: true, patrouillenwagen: 2, poller: { ...z.technik.poller },
      tuerenOffen: z.einsaetze.filter((e) => e.tuer).map((e) => e.tuer),
    },
    eintreff: eintreffLage(),
    zaehlung: zaehlung(PARK),
    folgen: z.folgen.map((f) => ({ ...f })), folgenMorgen: z.folgenMorgen.map((f) => ({ ...f })),
    heute: { ...z.bilanz, gelbMin: Math.round(gelbMin), rotMin: Math.round(rotMin), zusatzStunden: Math.round(gelbMin / 60 * Object.values(personal(PARK).standard).reduce((s, n) => s + n, 0) * 10) / 10, faelle: z.archiv.map((f) => ({ id: f.id, art: f.art, name: f.name, ort: f.ort, start: f.start, dauerMin: f.dauerMin, urteil: f.urteil, mess: { ...f.mess } })) },
    zufriedenheit: z.bilanz.zufriedenheit,
    gestern: z.gestern ? { ...z.gestern } : null,
  };
}

export function pruefe(z, ctx) {
  const PARK = ctx.PARK, f = [], p = personal(PARK), teams = kader(PARK), summe = (art) => teams.filter((t) => t.art === art).reduce((s, t) => s + t.staerke, 0);
  const soll = { zentrale: p.zentrale.staerke, bereitschaft: p.bereitschaft.reduce((a, b) => a + b, 0), standard: Object.values(p.standard).reduce((a, b) => a + b, 0), praevention: p.praeventionJeWelt * WELTEN.length, notfall: p.notfall, sanitaeter: p.sanitaeterJeStation * punkte(PARK).stationen.length };
  for (const [art, n] of Object.entries(soll)) if (summe(art) !== n) f.push(`Team ${art}: ${summe(art)} statt ${n} Kräfte.`);
  if (!STUFEN.includes(z.stufe)) f.push('Alarmstufe unbekannt: ' + z.stufe);
  if (z.polizei !== POLIZEI[z.stufe]) f.push(`Polizei ist „${z.polizei}“ bei Stufe ${z.stufe}.`);
  if (z.tore.length !== PARK.sicherheit.sektortore.length) f.push('Zahl der Sektortore stimmt nicht.');
  const rot = z.ablaeufe.some((a) => a.daten.geraeumt && a.schritt !== 'abschluss' && a.schritt !== 'danach');
  if (rot && z.stufe !== 'rot') f.push('Räumung läuft ohne Alarmstufe Rot.');
  if (rot && z.tore.some((t) => t.zu)) f.push('Bei der Räumung ist ein Sektortor zu.');
  if (rot && fahrgeschaefte(PARK).some((b) => !z.gestoppt.some((g) => g.bahn === b.name))) f.push('Bei Rot läuft noch eine Bahn.');
  for (const t of teams) if (gebunden(z, t.id) > staerke(z, t)) f.push(`${t.name}: mehr Kräfte gebunden als da sind.`);
  for (const e of z.einsaetze) if (e.ablauf && !z.ablaeufe.some((a) => a.id === e.ablauf)) f.push(`Einsatz von ${e.team} hängt an einem beendeten Ablauf.`);
  for (const a of z.ablaeufe) {
    const s = schrittVon(a);
    if (!s) f.push(`${a.id}: Schritt ${a.schritt} gibt es nicht.`);
    else if (!!s.frage !== !!a.offen || (!s.frage && !Number.isFinite(a.bis)) || (a.offen && !Number.isFinite(a.offen.ab))) f.push(`${a.id}: Schritt ${a.schritt} hat weder Dauer noch Frage und endet nie.`);
  }
  for (const e of z.einsaetze) if (!Number.isFinite(e.ort?.x) || !Number.isFinite(e.ort?.y)) f.push(`Einsatz von ${e.team} hat keinen Ort.`);
  if (z.ablaeufe.filter((a) => ABLAEUFE[a.art].schwer && a.vonSelbst).length > 1) f.push('Zwei schwere Störfälle, die von selbst kamen, laufen zugleich.');
  if (z.plan.filter((e) => !e.key).length > PLAN.hoechstens) f.push('Mehr Störfälle im Tagesplan als erlaubt.');
  const zl = zaehlung(PARK);
  for (const [k, n] of Object.entries({ defibrillatoren: 18, tourniquets: 12, toiletten: 18, infopunkte: 4, stationen: 2 })) if (zl[k] !== n) f.push(`Zählung ${k}: ${zl[k]} statt ${n}.`);
  return f;
}
