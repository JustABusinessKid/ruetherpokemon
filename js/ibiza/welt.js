// Ibiza-Welt: die Laufzeit. Verbindet Kern, Uhr und Figuren mit der Quest-Ansicht (js/quest/view.js, Weltebene) und der Oberfläche
// (ui.js). Ohne DOM: Die Tests fahren die Welt ohne Ansicht (env.ui fehlt, betritt() bekommt eine Attrappe). Pakete fassen diese Datei nie an.
//
// env = { stand: { get, set } (save.ibiza), persist(), sats: { get, add, take }, team() → [Rüther], karten: { out, <raum>: Mission },
//         orte (orte.gen.js), now() → ms, online: { fach(art), send(art, d), ich() }, startMission(start), versetze({ karte, x, y }) (andere Karte),
//         klang({ dumpf }), kulisse(daten | null), ton(name | daten), laut(an?) → ob der Ton an ist (mit Wert: stellt ihn; fehlt laut, fehlt der Knopf in „Mehr“), kurs() → Sats je Euro, ui(stage, welt), rng }
import * as K from './kern.js';
import * as Leute from './leute.js';
import { malSpur } from '../quest/spur.js';
import { lichtFuer, createLicht } from './licht.js';
import { schichten, schichtLicht, SCHICHTEN } from './bild/index.js';
import { maleStoff, wortZu, pflege, pflegeZeile } from './zimmer/stoff.js';
import { unterSchirm } from './bild/schirme.js';
import { lage, tagBeginn, stelle as stelleUhr, setWetter, versatzVon, ereignisZeiten, ausfaelle, setEigen, WT_NAME } from './uhr.js';
import * as F from './figuren.js';
import * as Zei from './zeichen.js';
import { hinweis, zeichenVon, nebenbei, sortiert, rang, heile } from './zustand.js';
import * as Kleider from './kleider.js';
import * as Wege from './wege.js';
import { createEigenleben, figVon } from './eigenleben.js';
import { createVerfolgung } from './verfolgung.js';
import * as Rez from './entdecken/rezeption.js';
import { maleBlick } from './bild/blick.js';
import { schattenVon, sonnig, maleHaut, hautFarbe } from './strand/haut.js';
import { RUETHER_BY_ID } from '../data.js';
import { himmelJetzt } from '../quest/ibiza-weather.js';
import { RUFT } from './redner.js';
import { maleSchlaf, schlafBlatt, streiche, wache } from './zimmer/schlaf.js';

// >>> ibiza:ausflug  Warum: Eine Karte für alle: Wer nicht mit in die Stadt fährt, stünde sonst mit drüben. paket.fort = { an(s), wer(s, l) → [Rüther], entlasse(s), ort(s), zurueck(s), satz(wer, s),
// anruf(k, wer, name, hin), abholung(wer, name, frei, s) }: Solange an(s) eines Pakets gilt, speist es den Trupp „fort“ (fortNeu) statt der Rezeption. createWelt benutzt FORT unter dem Namen Rez
const fortVon = s => { for (const p of K.REG.pakete.values()) if (p.fort?.an(s)) return p.fort; return null; };
const FORT = { ...Rez, sitzt: (s, l) => (fortVon(s) ? fortVon(s).wer(s, l) : Rez.sitzt(s, l)), entlasse: s => (fortVon(s) || Rez).entlasse(s), ortVon: s => (fortVon(s) ? fortVon(s).ort(s) : Rez.ortVon(s)), zurueck: s => (fortVon(s) ? fortVon(s).zurueck(s) : Rez.zurueck(s)),
  satz: (wer, s) => (fortVon(s) ? fortVon(s).satz(wer, s) : Rez.satz(wer, s)), anruf: (k, ...a) => (fortVon(k.s) ? fortVon(k.s).anruf(k, ...a) : Rez.anruf(k, ...a)), abholung: (wer, name, frei, s) => (fortVon(s) ? fortVon(s).abholung(wer, name, frei, s) : Rez.abholung(wer, name, frei, s)) };
// <<<
const INK = '#1E2A22', GOLD = '#F2C94C', PAPER = '#F4E8C8', TEAL = '#3FC1B0';
// Zweite Welt: Schatten, Sonne und Haut gehören dem Paket strand. Ohne das Paket ruft die Laufzeit nichts davon (sonst entstünde sein Fach im fremden Spielstand)
const strandDa = () => K.REG.pakete.has('strand');
export const karteVon = mission => (mission?.id === 'ibiza-preview' ? 'out' : mission?.id?.startsWith('ibiza-') ? mission.id.slice(6) : null);
const WETTER_NAME = ({ wetter: w, wind }) => (w.name ? w.name /* eine zweite Welt nennt ihr Wetter selbst */ : w.flut ? 'Land unter' : w.gewitter ? 'Gewitter' : w.regen ? 'Regen' : w.aufzug ? 'Es zieht zu' : w.nachflut ? 'Nach der Flut' : wind?.st > 2 ? 'Sturm' : wind?.st > 1 ? 'Windig' : 'Sonne');
const ZUHAUSE = 'wing-3000.zimmer-3102'; // das eigene Zimmer (tools/ibiza/NOTES.md v31), steht im Merker zimmer
const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
// Effekte im Bild (Wirkung effekt): Vorgaben je Art. Stelle: ort (+ platz, i) | at (+ karte) | bei: '<figur>' | gruppe: true; ohne Angabe dort,
// wo es passiert (angesprochene Figur, angetippte Stelle), sonst bei der Gruppe.
//   fliegt: n Dinge (was: Ding-Form, farbe) fliegen im Bogen bis r Felder weit und bleiben kurz liegen · spritzt: n Tropfen stieben auseinander
//   steigt: n Zeichen steigen auf (was: 'rauch' | 'herz' | 'note' | 'stern' | 'z' | Ding-Form) · jubelt: Figuren im Umkreis r springen, Arme hoch
//   ruft: text steht ms lang über der Stelle · blitzt: das ganze Bild blitzt in farbe · blende: das Bild wird kurz dunkel (farbe) · bebt: das Bild wackelt
export const EFFEKT_ARTEN = ['fliegt', 'spritzt', 'steigt', 'jubelt', 'ruft', 'blitzt', 'blende', 'bebt'];
const EFFEKTE = { fliegt: { ms: 2600, n: 6, r: 3 }, spritzt: { ms: 900, n: 14, r: 1.6 }, steigt: { ms: 2400, n: 5 }, jubelt: { ms: 3000, r: 6 }, ruft: { ms: 2600 }, blitzt: { ms: 380 }, blende: { ms: 1600 }, bebt: { ms: 500 } };
const TEILCHEN = { rauch: ['#C9C9C9', [1, 1, 4, 4], [3, 0, 3, 3]], herz: ['#E0634C', [0, 1, 2, 2], [3, 1, 2, 2], [0, 2, 5, 2], [1, 4, 3, 1], [2, 5, 1, 1]], note: [INK, [3, 0, 1, 5], [3, 0, 3, 1], [1, 4, 3, 2]], stern: [GOLD, [2, 0, 1, 5], [0, 2, 5, 1], [1, 1, 3, 3]], z: [PAPER, [0, 0, 5, 1], [3, 1, 1, 1], [2, 2, 1, 1], [1, 3, 1, 1], [0, 4, 5, 1]] };
// Fahrzeuge (zeichne.form): [Farbe ('f' = die eigene), x, y, b, h] im Raster um die Mitte, 2 px je Punkt
const FAHRZEUG = {
  tretboot: [[INK, -11, -6, 22, 13], ['f', -10, -5, 20, 11], ['#FFFFFF', -10, -1, 20, 3], [INK, -4, -4, 8, 3], ['#9fd0ea', -3, -3, 6, 1], [INK, -8, 6, 4, 2], [INK, 4, 6, 4, 2]],
  kajak: [[INK, -13, -3, 26, 7], ['f', -12, -2, 24, 5], [INK, -3, -1, 6, 3], ['#8A5D36', -9, -5, 1, 11], ['#8A5D36', 8, -5, 1, 11]],
  caddy: [[INK, -10, -7, 20, 13], ['f', -9, -6, 18, 8], ['#FFFFFF', -9, -8, 18, 2], [INK, -8, 5, 4, 3], [INK, 4, 5, 4, 3], ['#9fd0ea', 5, -5, 3, 4]],
  matratze: [[INK, -11, -5, 22, 11], ['f', -10, -4, 20, 9], ['#FFFFFF', -10, -1, 20, 1], ['#FFFFFF', -10, 2, 20, 1]],
  roller: [[INK, -9, 4, 5, 5], [INK, 5, 4, 5, 5], ['#9AA0A6', -7, 6, 1, 1], ['#9AA0A6', 7, 6, 1, 1], [INK, -7, 2, 15, 3], ['f', -6, 2, 13, 2], [INK, 6, -9, 2, 12], [INK, 3, -10, 7, 2]],
  waeschewagen: [[INK, -10, -8, 20, 14], ['#C9C9C9', -9, -7, 18, 12], ['#FFFFFF', -8, -11, 16, 6], ['f', -8, -9, 6, 3], [INK, -8, 6, 3, 3], [INK, 5, 6, 3, 3]],
  tablett: [[INK, -11, 2, 22, 5], ['f', -10, 3, 20, 3], ['#FFFFFF', -8, 3, 6, 1]],
  schirm: [[INK, -1, -16, 2, 20], [INK, -14, -22, 28, 7], ['f', -13, -21, 26, 5], ['#FFFFFF', -7, -21, 5, 5], ['#FFFFFF', 3, -21, 5, 5], [INK, -5, -25, 10, 3], ['f', -4, -24, 8, 2]],
  keins: [], // nichts zu sehen: Man schwimmt selbst
  wagen: [[INK, -8, -6, 16, 11], ['f', -7, -5, 14, 9], [INK, -7, 5, 3, 3], [INK, 4, 5, 3, 3]],
};

export const FAHRZEUG_FORMEN = Object.keys(FAHRZEUG);

export function createWelt(env0) {
  // >>> ibiza:ausflug  Warum: siehe FORT oben. Alles, was hier Rez heißt, fragt erst die Pakete mit fort
  const Rez = FORT;
  // <<<
  // Das Online-Fach kommt als Kopie des ganzen Stands: je Art höchstens alle zwei Sekunden neu holen (die Liegen fragen je Bild)
  const faecher = new Map(), env = { ...env0, online: env0.online && { ...env0.online, fach(art) { const f = faecher.get(art); if (f && echt - f.t < 2000) return f.v; const v = env0.online.fach(art); faecher.set(art, { t: echt, v }); return v; } } };
  const ORTE = env.orte, sauber = new WeakSet(), rng = env.rng || Math.random;
  K.setOrte(ORTE); K.setKarten(env.karten); for (const [id, m] of Object.entries(env.karten)) Wege.planDazu(id, m.welt?.plan); // Zusatzkarten (js/quest/karten/index.js) bringen ihre Eigenschaften mit: welt.frei, massstab, name, hin, zurueck, tuer
  K.weltDef().mitStand?.(env.stand.get); // zweite Welt: Ihre festen Wörter dürfen vom laufenden Spielstand abhängen (Name des Parks)
  let W = null, L = lage(env.now()), v = null, ui = null, karteId = 'out', orte = new Set(), ortName = '';
  let jeKarte = new Map(), bildRect = null; // Punkte je Karte · Ausschnitt des letzten Bilds (Felder)
  let Licht = null; // Tag und Nacht dieser Karte (licht.js), nur mit Ansicht
  let blatt = null, ziel = null, akt = null, warte = null, wahr = null, gezeigt = [], punkte = null, punkteStand = -1, sichtP = [], sichtAb = 0;
  let spruchAb = 30_000, zuletzt = [], sichernAb = 0, zielAb = 0, hudAb = 0, echt = 0, startFig = new Set();
  // örtlich, nicht im Spielstand: Effekte, Sprechblasen, Haltung der Gruppe, gehaltene und gerufene Figuren, Wachen, Kulisse
  let fx = [], blasen = [], pose = null, gehalten = null, geholt = [], letztOk = null, dichtAb = 0, umAb = 0, plauschAb = 9000, walk0 = null, kulKey = null, meine = new Set(), landung = null;
  // Komfort: unterwegs zu einem Ziel (reise), Zeit vergeht schneller (warten), Zeichen im Bild, zuletzt gesehene Zustände, Wegweiser
  let reise = null, warten = null, zeichenL = [], zeichenAb = 0, zustVor = null, zustWer = null, wegweiser = null, wegAb = 0, vorfallAb = 0, vorfaelle = 0, hudNeu = [];
  const tueren = env.karten.out?.doors || {};
  // Ungefragt öffnet sich kein Blatt: Wer etwas will, ruft es (Sprechblase, kommt herüber), und erst wer ihn antippt, bekommt das Gespräch (anliegen).
  // Nach einem Kartenwechsel, nach einem Blatt und nach dem letzten Anliegen ist eine Weile Ruhe (ruheBis). Ausgenommen sind Wachen, die einen stellen
  let anliegen = null, ruheBis = 0, daAb = 0; // daAb: seit wann die Gruppe auf dieser Karte ist
  const wachPause = new Map(); let wach = new Map(), nahDa = new Set();

  // ---------- Spielstand ----------
  function S() {
    let s = env.stand.get();
    if (!s || !sauber.has(s)) {
      s = K.cleanStand(s); sauber.add(s); env.stand.set(s);
      for (const p of K.REG.pakete.values()) if (p.erstes && s.einmal[`start:${p.id}`] == null) K.wirke({ ...p.erstes, nie: `start:${p.id}` }, K.kontext(s, L, { env }));
      if (!s.flags.zimmer && ORTE[ZUHAUSE]) s.flags.zimmer = ZUHAUSE;
      // Stand von vor dem Hotelplan: Wo man schon bestellt oder etwas gemacht hat, war man auch
      if (!s.kennt.length && s.ort) Wege.lerne(s, Object.keys(s.zaehler).map(z => (z.startsWith('karte:') ? K.REG.karten.get(z.slice(6)) : z.startsWith('akt:') ? K.REG.aktivitaeten.get(z.slice(4)) : null)?.ort).filter(o => ORTE[o]));
    }
    K.fuehre(s, fuehrer()?.id ?? env.team()[0]); // Werte und Kleidung in s.werte, s.an: immer die des Gesteuerten
    return s;
  }
  // ---------- Trupps: jeder für sich oder alle zusammen ----------
  // Ein Trupp sind die Rüther, die gerade dasselbe tun. Ziel, Aktivität, Haltung, Bestellung, Blatt, Weg und Ort hat jeder Trupp für sich; die Uhr, die Werte,
  // die Tasche und die Karte sind für alle dieselben. Die Variablen dieser Datei (ziel, akt, pose …) sind immer die des Trupps `ich`, das ist der, den man
  // steuert. mit(T, fn) rechnet einen anderen Trupp: tauscht seine Werte ein, ohne Oberfläche (sein Blatt bleibt liegen, bis man zu ihm wechselt), und zurück.
  const frisch = ids => ({ ids, tuer: null, ziel: null, akt: null, warte: null, warten: null, pose: null, blatt: null, reise: null, orte: new Set(), ortName: '', letztOk: null, dichtAb: 0, zielAb: 0, gehalten: null, anliegen: null, vorfaelle: 0, vorfallAb: 0, nahDa: new Set(), wach: new Map() });
  let ich = frisch([]), trupps = [ich], hinten = false; // hinten: gerade rechnet ein Trupp, den man nicht steuert · tuer: was er vorhat und allein nicht darf (andere Karte)
  const ablegen = T => Object.assign(T, { ziel, akt, warte, warten, pose, blatt, reise, orte, ortName, letztOk, dichtAb, zielAb, gehalten, anliegen, vorfaelle, vorfallAb, nahDa, wach });
  const aufnehmen = T => { ({ ziel, akt, warte, warten, pose, blatt, reise, orte, ortName, letztOk, dichtAb, zielAb, gehalten, anliegen, vorfaelle, vorfallAb, nahDa, wach } = T); };
  function mit(T, fn) {
    if (T === ich) return fn();
    const vorn = ich, ui0 = ui, h0 = hinten;
    ablegen(ich); ich = T; aufnehmen(T); ui = null; hinten = true;
    try { return fn(); } finally { ablegen(ich); ich = vorn; aufnehmen(vorn); ui = ui0; hinten = h0; S(); }
  }
  const andere = () => trupps.filter(T => T !== ich && !T.fort); // fort: sitzt an der Rezeption (fortNeu), keiner wartet auf sie, und keine Tür fragt nach ihnen
  const fort = () => trupps.find(T => T.fort), dabei = () => { const T = fort(); return T ? v.st.units.filter(u => !T.ids.includes(u.i)) : v.st.units; };
  const von = (T, was) => (T === ich ? { akt, gehalten, wach } : T)[was], gebunden = fig => trupps.some(T => von(T, 'gehalten') === fig || von(T, 'akt')?.fig === fig); // spricht gerade mit einem von uns
  const stand = u => { const T = trupps.length > 1 && trupps.find(t => t.ids.includes(u?.i)); return T && T !== ich ? T : { ids: ich.ids, tuer: ich.tuer, ziel, akt, warte, pose, blatt, reise }; }; // was der Trupp dieser Figur gerade tut
  const wir = () => { const us = v?.st.units; return us ? ich.ids.map(i => us[i]).filter(Boolean) : []; };
  const fuehrer = () => { const l = wir(); return l.find(u => !u.down) || l[0] || null; };
  const nameVon = u => RUETHER_BY_ID[u.id]?.name?.replace(' Rüther', '') || u.id;
  const und = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0] || '');
  const namen = T => und(T.ids.map(i => v.st.units[i]).filter(Boolean).map(nameVon));
  const mitName = (T, t) => (t.startsWith(`${namen(T)} `) ? t : `${namen(T)}: ${t}`); // nicht „Viktor: Viktor diskutiert“
  const vonUns = p => trupps.some(T => T !== ich && T.pose?.pl.some(q => Math.hypot(q.x - (p.x ?? p[0]), q.y - (p.y ?? p[1])) < 0.6)); // da sitzt oder liegt schon einer von uns
  const tutWas = T => (T.leben && !T.akt ? '' /* Eigenleben: er kommt mit, wenn man ihn braucht */ : T.akt?.nick ? `${T.akt.nick.wer.length < T.ids.length ? `${und(T.akt.nick.wer.map(K.rufname))} ` : ''}${T.akt.nick.wer.length > 1 ? 'schlafen' : 'schläft'}` : T.akt ? K.REG.aktivitaeten.get(T.akt.id).name : T.warte ? 'wartet auf die Bestellung' : T.reise ? `unterwegs: ${T.reise.name}` : T.ziel || T.ids.some(i => v.st.units[i]?.path?.length) ? 'unterwegs' : T.pose ? 'ruht sich aus' : T.blatt ? 'im Gespräch' : T.tuer ? 'wartet auf euch' : '');
  function einTrupp() { ich.ids = (v?.st.units || []).map(u => u.i); ich.tuer = null; trupps = [ich]; }
  function brichAb() { if (akt) { const k = kx(); K.aktAbbruch(akt, k); aktEnde(); fertig(k); } warte = null; reise = null; ziel = null; if (blatt) zeige(null); loesePose(); for (const u of wir()) { u.path = []; u.goal = null; u.intent = null; } }
  // Alle in einen Trupp, der gesteuerte führt. her: sie stehen gleich da (die Karte wechselt oder es wird Nacht), sonst laufen sie herüber
  function vereine({ her = false } = {}) {
    const l = andere(); mitgebracht = '';
    if (!l.length) return;
    mitgebracht = l.map(T => mit(T, () => leben.heim(T, true))).filter(Boolean).slice(0, 2).join('. '); ich.bleib = false;
    for (const T of l) { mit(T, brichAb); T.tuer = null; }
    const neue = l.flatMap(T => T.ids), u = fuehrer(), g = G();
    ich.ids = [...ich.ids, ...neue]; trupps = trupps.filter(T => T === ich || T.fort); v.waehle?.(ich.ids); sichtAb = 0;
    if (!u || !g) return;
    const f = S().in ? [Math.floor(u.x), Math.floor(u.y)] : F.naheFrei(g, u.x, u.y, 8);
    if (her) for (const q of neue.map(i => v.st.units[i])) { q.x = f[0] + 0.5; q.y = f[1] + 0.5; } else v.geh(f[0] + 0.5, f[1] + 0.5, neue);
  }
  function sammle() { // Knopf „Alle“
    if (!v || trupps.length < 2) return;
    if (!andere().length) return fortBlatt();
    if (warten) wartenAus(); if (reise) reiseAus();
    const l = und(andere().flatMap(T => T.ids).map(i => nameVon(v.st.units[i]))), n = andere().flatMap(T => T.ids).length;
    vereine(); ui?.hud(hud()); sag(`${l} ${n > 1 ? 'kommen' : 'kommt'} herüber.${mitgebracht && ` ${mitgebracht}.`}`, mitgebracht ? 4600 : 1800);
  }
  // „Viktor, komm mal!“ (redner.js): Wer gerufen wird, lässt alles liegen, läuft herüber und stellt sich zu dem, der gerufen hat
  const wo = wer => { // was er gerade tut und wie weit er weg ist (Meter)
    const q = v.st.units.find(u => u.id === wer), u = fuehrer(), T = stand(q);
    if (!q || T.fort) return null; // sitzt an der Rezeption: Den holt man ab, den ruft man nicht
    const A = T.akt && K.REG.aktivitaeten.get(T.akt.id), m = Math.hypot(q.x - u.x, q.y - u.y) * K.massstab(karteId), ort = T.ortName ?? ortName;
    return { m: Math.max(1, m > 20 ? Math.round(m / 5) * 5 : Math.round(m)), kommt: !!T.reise?.ruf, text: `${T.akt?.nick?.wer.includes(wer) ? 'schläft' : A ? `ist beschäftigt: ${A.name}` : T.pose && !stehtAllein(T.pose, q) ? T.pose.art : T.reise || q.path?.length ? 'läuft' : 'steht'}${ort ? ` (${ort})` : ''}` };
  };
  function rufe(wer) {
    const u = v?.st.units.find(q => q.id === wer), T = u && trupps.find(t => t.ids.includes(u.i)), Z = ich, P = T?.pose, drin = P?.wer.includes(u.i);
    if (!T || T === ich || T.fort) return auffrischen();
    if (S().in) return sag('Erst aussteigen, dann kommt jemand dazu.');
    if (T.reise?.ruf) return sag(`${nameVon(u)} kommt schon.`);
    const war = T.ids.length < 2 ? mit(T, () => leben.heim(T, true)) : ''; // Eigenleben ist damit zu Ende, und was dabei herauskam, erfährt man
    if (T.ids.length < 2 || (drin && !T.ids.some(i => i !== u.i && P.wer.includes(i)))) mit(T, brichAb); // er tat es allein: Es ist zu Ende. Sonst bleiben die anderen dabei
    let M = T;
    if (T.ids.length > 1) {
      mit(T, () => weckeEinen(wer));
      M = frisch([u.i]); T.ids = T.ids.filter(i => i !== u.i); M.orte = new Set(T.orte); M.ortName = T.ortName; trupps.push(M);
      if (T.pose && drin) { T.pose.wer = T.pose.wer.map(i => (i === u.i ? -1 : i)); const f = F.naheFrei(G(), T.pose.zurueck.x, T.pose.zurueck.y, 8); u.x = f[0] + 0.5; u.y = f[1] + 0.5; }
      u.path = []; u.goal = null; u.intent = null;
    }
    M.tuer = null; v.sagt?.(u.i, RUFT[wer]?.[0] || 'Ich komme!', 2600); herbei(M, Z, 6); auffrischen(); if (war) sag(`${war}.`, 3600);
  }
  function herbei(M, Z, n) { // n: so oft läuft er dem noch nach, der inzwischen weitergegangen ist
    const z = v.st.units[Z.ids[0]], f = F.naheFrei(G(), z.x + 1.2, z.y + 0.6, 6);
    const da = () => {
      if (!v || !trupps.includes(M) || !trupps.includes(Z) || M === ich) return; // inzwischen steuert man ihn selbst: Dann entscheidet man selbst
      const u = v.st.units[M.ids[0]], q = v.st.units[Z.ids[0]];
      if (n > 0 && Math.hypot(u.x - q.x, u.y - q.y) > 5) return herbei(M, Z, n - 1);
      Z.ids = [...Z.ids, ...M.ids]; trupps = trupps.filter(t => t !== M); sichtAb = 0;
      if (Z !== ich) return;
      v.waehle?.(ich.ids); v.sagt?.(u.i, RUFT[u.id]?.[1] || 'Da bin ich.', 3000); auffrischen(); ui?.hud(hud());
    };
    const los = mit(M, () => reiseNach({ at: { x: f[0] + 0.5, y: f[1] + 0.5 }, name: `zu ${nameVon(z)}` }, { dann: () => spaeter.unshift({ ab: echt, fn: da }) }) && (reise.legs.length < 2 || (reiseAus(), false)) && (reise.ruf = true));
    if (!los) { setzeGruppe(f[0] + 0.5, f[1] + 0.5, M.ids.map(i => v.st.units[i])); da(); } // kein Weg dorthin (oder nur durch ein Haus): Er steht einfach da
  }
  function auffrischen() { // dasselbe Blatt noch einmal: Was eben blass war, geht jetzt
    if (blatt?.art !== 'rede' || !blatt.knoten || !blatt.wahl.length) return;
    const n = K.frisch(blatt.knoten, kx({ f: blatt.knoten.quelle, ...blatt.extra }));
    blatt = { ...blatt, wahl: ordne([...n.wahl, ...blatt.wahl.filter(o => o.mission || o.herz)]) }; ui?.blatt(blatt);
  }
  // Was nur zusammen geht (andere Karte, Boot, Mission, Schlafen): → true = es geht gleich weiter. Hat einer noch etwas vor, fragt ein Blatt, und dann() macht weiter
  function alleMit(dann) {
    const l = andere(), voll = l.filter(tutWas);
    if (!l.length) return true;
    if (!voll.length) { const n = und(l.flatMap(T => T.ids).map(i => nameVon(v.st.units[i]))), viele = l.flatMap(T => T.ids).length > 1; vereine({ her: true }); sag(`${n} ${viele ? 'kommen' : 'kommt'} mit.${mitgebracht && ` ${mitgebracht}.`}`, mitgebracht ? 4600 : 1800); return true; }
    oeffneRede({ id: 'trupp', name: 'Alle zusammen?', ohneMerk: true, rede: [{ sagt: `Das geht nur gemeinsam. ${voll.map(T => mitName(T, tutWas(T))).join('. ')}.`, wahl: [
      { text: 'Alle mitnehmen', wirkung: () => { zeige(null); vereine({ her: true }); dann(); } }, { text: 'Noch hier bleiben' }] }] });
    return false;
  }
  // Einen Rüther wählen. Steht er mit anderen zusammen, geht er ab jetzt allein; tut sein Trupp gerade etwas, wechselt man erst einmal nur dorthin
  function waehleWer(i) {
    const T = v && trupps.find(t => t.ids.includes(i));
    if (!T) return;
    if (T.fort) return fortBlatt();
    const teilt = T.ids.length > 1 && (T === ich || !(tutWas(T) || T.tuer || T.blatt));
    if (T === ich && !teilt) { v.waehle?.(ich.ids); const wer = v.st.units[i].id; if ((!blatt || blatt.art === 'akt') && Kleider.drang(S(), wer, K.aussen(karteId))) zustaende(wer); return; } // schon gewählt: Die Kamera kommt zurück. Trägt er ein Not-Zeichen, sagt das Blatt, was es heißt und was hilft
    if (S().in) return sag('Erst aussteigen, dann geht jeder seinen Weg.');
    if (mitten()) return;
    if (warten) { if (akt) akt.schnell = false; warten.schlange ? warten = null : wartenAus(); }
    if (anliegen) anliegenAus();
    if (blatt && !['akt', 'warte', 'reise'].includes(blatt.art)) zeige(null);
    if (teilt) mit(T, () => weckeEinen(v.st.units[i].id));
    ablegen(ich);
    let N = T;
    if (teilt) {
      const u = v.st.units[i], g = G(), wer = T.pose?.wer || [], drin = wer.includes(i), rest = T.ids.filter(q => q !== i), nurEr = drin && !rest.some(q => wer.includes(q)); // nurEr: Er liegt oder sitzt allein, die anderen stehen nur dabei: Er behält, was er tut
      const z = drin ? T.pose.zurueck || u : u, f = g && !nurEr && (drin || !g.frei(u.x, u.y)) ? F.naheFrei(g, z.x, z.y, 8) : null, M = frisch(nurEr ? rest : [i]);
      T.ids = nurEr ? [i] : rest; if (T.pose && !nurEr) T.pose.wer = wer.map(q => (q === i ? -1 : q)); // die anderen behalten ihre Plätze
      M.orte = new Set(T.orte); M.ortName = T.ortName; M.nahDa = new Set(T.nahDa); trupps.push(M);
      if (!nurEr) { N = M; if (f) { u.x = f[0] + 0.5; u.y = f[1] + 0.5; } u.path = []; u.goal = null; u.intent = null; }
    }
    ich = N; aufnehmen(N);
    const zurueck = leben.heim(N);
    sichtAb = 0; zeichenAb = 0; umAb = echt + 400; wegweiser = null; wach.clear(); ruheBis = Math.max(ruheBis, echt + 4000);
    v.waehle?.(ich.ids);
    if (akt && blatt?.art === 'akt') blatt = aktBlatt();
    ui?.blatt(blatt); ui?.hud(hud());
    if (teilt && S().einmal['trupp-allein'] == null) { S().einmal['trupp-allein'] = L.tag; sag(`${nameVon(v.st.units[i])} geht jetzt allein los. „Alle“ holt euch wieder zusammen.`, 3600); }
    if (zurueck) sag(`${zurueck}.`, 4600);
    if (ich.tuer) { const f = ich.tuer; ich.tuer = null; f(); }
  }
  // Eigenleben (eigenleben.js): Wer stehen bleibt, geht nach einer Minute seinen Gewohnheiten nach
  let mitgebracht = '';
  const Vf = createVerfolgung({ figuren: () => W, lage: () => L, karte: () => karteId, gitter: () => G(), stand: S, rng, kx: x => kx(x), fertig: k => fertig(k), sag: (t, ms) => sag(t, ms), text: (t, k) => text(t, k), ton: t => env.ton?.(t), effekt: e => effekt(e), blase: (f, t) => blase(f, t), sichern: () => sichern(),
    ids: () => ich.ids, unit: i => v?.st.units[i], alle: () => v?.st.units || [], gebunden, pause: () => !!blatt && !unterwegs(), fahrzeug: () => (S().in ? K.REG.fahrzeuge.get(S().in)?.auf || 'land' : ''), tempo: () => K.REG.fahrzeuge.get(S().in)?.tempo ?? 1, verdeckt: () => !!K.REG.fahrzeuge.get(S().in)?.verdeckt,
    tueren: () => { const M = env.karten[karteId], z = Object.keys(M?.legend || {}), rows = karteId === 'out' ? [] : M.layouts[0].map; return rows.flatMap((r, y) => [...r].flatMap((c, x) => (z.includes(c) ? [[x, y]] : []))); },
    menge: (u, ohne) => (W ? F.sichtbar(W, L, karteId, { x0: u.x - 2.5, y0: u.y - 2.5, x1: u.x + 2.5, y1: u.y + 2.5 }, { n: 0 }).filter(o => !ohne.has(o.fig)).length : 0) + (v?.leute?.()?.nahe(u.x, u.y, 2.5)?.length || 0),
    los() { if (akt) brichAb(); if (warten) wartenAus(); if (reise) reiseAus(); if (warte) warte = null; loesePose(); ziel = null; anliegen = null; if (blatt) zeige(null); }, halt() { for (const u of wir()) { u.path = []; u.goal = null; u.intent = null; } ziel = null; }, bleibt: (fig, ms) => { geholt.push({ fig, bis: echt + ms }); } });
  const leben = createEigenleben({ orte: ORTE, frei: () => !(akt || warte || warten || ziel || reise || blatt || gehalten || anliegen || ich.tuer || S().in), tuer: () => ich.tuer, kx: () => kx(), lage: () => L, karte: () => karteId, figuren: () => W, gitter: () => G(), ansicht: () => v, fuehrer, name: nameVon, leer: (ort, p) => !K.istGemalt(ort, p, kx()) && !besetztVon(ort, p) && !vonUns(p) && !K.vomAnderen(ort, p, kx()) && !(pose && pose.pl.some(q => q.x === p[0] && q.y === p[1])),
    reiseNach: (...a) => reiseNach(...a), reise: () => reise, halt: () => { reise = null; if (blatt?.art === 'reise') blatt = null; }, setzePose: (...a) => setzePose(...a), loesePose: f => loesePose(f), akt: () => akt, starteAkt: id => starteAkt(id), fertig: k => fertig(k, { nurMeld: true }), sag: (t, ms) => sag(t, ms), blase: (...a) => blase(...a), effekt: e => effekt(e), figOrt: id => figOrt(id), fuer: mit, ruft: (f, min) => { const u = fuehrer(); if (!f.lokal) { F.hole(W, f, L, u.x - 1.2, u.y + 0.4, u); geholt.push({ fig: f, bis: echt + min * K.MIN_MS }); } },
    teile: i => { const M = frisch([i]); ich.ids = ich.ids.filter(q => q !== i); if (pose) pose.wer = pose.wer.map(q => (q === i ? -1 : q)); M.orte = new Set(orte); M.ortName = ortName; M.nahDa = new Set(nahDa); trupps.push(M); sichtAb = 0; return M; } });
  function bleibHier() { // Knopf „Bleib hier“: gilt für den Gesteuerten, sobald man wechselt
    if (trupps.length < 2) return;
    ich.bleib = !ich.bleib; const n = namen(ich), viele = ich.ids.length > 1; ui?.hud(hud());
    sag(ich.bleib ? `${n} ${viele ? 'bleiben' : 'bleibt'} genau hier, auch wenn du wechselst.` : `${n} ${viele ? 'dürfen' : 'darf'} sich wieder umsehen, wenn du wechselst.`, 3000);
  }
  const anstehend = fig => trupps.some(T => (T === ich ? akt : T.akt)?.schlange && T.ids.some(i => fig.def.id === figVon(v.st.units[i]?.id))); // zwei Hildegards in einer Schlange: Die eigene genügt
  // >>> ibiza:entdecken (rezeption.js): Wer allein in einer verbotenen Ecke auffiel, sitzt an der Rezeption, bis man ihn holt. Der Spielstand sagt, wer das ist; hier
  // wird daraus ein eigener Trupp (fort): nicht zu steuern und nur in der Lobby zu sehen, auf allen anderen Karten steht er außerhalb des Bilds
  function fortNeu(geholt = false) {
    if (!v) return;
    const us = v.st.units, da = Rez.sitzt(S(), L), alt = fort()?.ids || [];
    if (us.every(u => da.includes(u.id))) { if (da.length) Rez.entlasse(S()); da.length = 0; } // niemand mehr übrig, der sie holen könnte
    const ids = us.filter(u => da.includes(u.id)).map(u => u.i), frei = alt.filter(i => !ids.includes(i));
    if (ids.join() === alt.join()) return;
    trupps = trupps.filter(T => !T.fort);
    for (const T of trupps) T.ids = T.ids.filter(i => !ids.includes(i));
    trupps = trupps.filter(T => T === ich || T.ids.length);
    if (ids.length) {
      const wo = Rez.ortVon(S()) /* Rezeption, festgenommen das Security-Büro */, z = karteId === ORTE[wo].map && W && reiseZiel(wo), g = G(), T = Object.assign(frisch(ids), { fort: true, orte: new Set([ORTE[wo].map, wo]), ortName: ORTE[wo].name });
      ids.forEach((i, n) => { const f = z && F.naheFrei(g, z.x + 2 + n, z.y); setzeGruppe(f ? f[0] + 0.5 : -9 - n, f ? f[1] + 0.5 : -9, [us[i]]); });
      trupps.push(T);
    }
    const u = fuehrer(), g = G();
    if (frei.length && u) {
      ich.ids = [...ich.ids, ...frei];
      if (!geholt) { const f = g ? F.naheFrei(g, u.x + 1, u.y, 8) : [u.x, u.y]; setzeGruppe(f[0] + 0.5, f[1] + 0.5, frei.map(i => us[i])); sag(`${und(frei.map(i => nameVon(us[i])))}: ${Rez.zurueck(S())}`, 3200); }
      sprich({ wer: us[frei[0]].id, sagt: Rez.satz(us[frei[0]].id, S()) });
    }
    sichtAb = 0; v.waehle?.(ich.ids); if (!geholt) auffrischen(); /* ein offenes Gespräch rechnet noch mit ihnen („Einer redet, die anderen gehen weiter“) */ ui?.hud(hud());
  }
  const fortWer = () => fort().ids.map(i => v.st.units[i].id);
  function fortBlatt() { oeffneRede(Rez.anruf(kx(), fortWer(), namen(fort()), () => { zeige(null); if (akt && akt.form !== 'weg') sag('Erst zu Ende bringen, dann abholen.'); else reiseNach(Rez.ortVon(S())); })); }
  function fortSchritt() { // steht die Gruppe bei ihnen, kommt die Frage von selbst, einmal je Besuch
    const T = fort(), u = fuehrer(), q = T && v.st.units[T.ids[0]], nah = !!u && !!q && Math.hypot(q.x - u.x, q.y - u.y) < 3.4;
    if (!T || (T.da && nah) || blatt) return;
    if ((T.da = nah)) oeffneRede(Rez.abholung(fortWer(), namen(T), () => { Rez.entlasse(S()); fortNeu(true); }, S()));
  }
  // <<<
  // >>> ibiza:entdecken (aufhalten.js): Festquatschen. Einer redet, die Figur bleibt stehen und schaut nur ihn an (akt.fig), bis die Aktivität vorbei ist. War er mit
  // anderen unterwegs, steuert man danach sie
  function haltAuf({ haelt, aktivitaet }, f) {
    const fig = W && F.figur(W, f?.id), i = v?.st.units.findIndex(u => u.id === haelt) ?? -1;
    if (!fig || !ich.ids.includes(i)) return;
    geholt = geholt.filter(x => x.fig !== fig);
    for (const R of wachenListe()) wachPause.set(R.id, Math.max(wachPause.get(R.id) || 0, echt + 6000)); // eben standen alle noch davor: Zeit, hinter den Rücken zu gehen
    const u = v.st.units[i], p = F.stand(W, fig, L), neben = p && Math.hypot(u.x - p.x, u.y - p.y) < 0.9 && [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([x, y]) => G().frei(Math.floor(p.x + x), Math.floor(p.y + y)));
    if (neben) { u.x = p.x + neben[0]; u.y = p.y + neben[1]; } // nebeneinander, sonst verdeckt sein Gesicht die Figur
    u.path = []; u.goal = null; u.intent = null;
    const los = () => { starteAkt(aktivitaet); if (akt?.id !== aktivitaet) return F.lasse(W, fig, L); F.halte(W, fig, L, fuehrer()); akt.fig = fig; akt.merke = fig.def.id; };
    if (ich.ids.length < 2) return los();
    const M = Object.assign(frisch([i]), { orte: new Set(orte), ortName });
    trupps.push(M); ich.ids = ich.ids.filter(q => q !== i); if (pose) pose.wer = pose.wer.map(q => (q === i ? -1 : q));
    mit(M, los); v.waehle?.(ich.ids); ui?.hud(hud());
    if (M.akt && p && wir().some(q => Math.hypot(q.x - p.x, q.y - p.y) < 0.9)) { const f = F.naheFrei(G(), p.x - (u.x - p.x) * 1.8, p.y - (u.y - p.y) * 1.8, 4); v.geh(f[0] + 0.5, f[1] + 0.5, ich.ids); } // sie standen auf der Figur: einen Schritt hinter ihren Rücken, sonst sieht man sie nicht
    if (M.akt) sag(`${fig.def.name || 'Diese Person'} sieht ${K.REG.aktivitaeten.get(aktivitaet).min} Minuten lang nur ${nameVon(v.st.units[i])} an. Los, hinter dem Rücken vorbei!`, 4200);
  }
  function quatsche(Z) { // abwechselnd eine Zeile von ihm, eine von der Figur
    if (echt < (akt.redeAb || 0)) return;
    const n = akt.n = (akt.n ?? -1) + 1, t = Z[n % Z.length]; akt.redeAb = echt + 3300;
    if (n % 2) blase(akt.fig, t, 3000); else v?.sagt(ich.ids[0], t, 3000);
  }
  // Wird einer erwischt, während ein anderer jemanden aufhält, weiß das Personal, wer zusammengehört
  function fliegtAuf(fig) {
    const T = andere().find(T => T.akt?.fig);
    if (T) mit(T, () => { const k = kx(); k.f = { id: `akt:${akt.id}`, merke: akt.merke }; K.wirke(K.REG.aktivitaeten.get(akt.id).aufgeflogen, k); if (akt.fig === fig) akt.fig = null; /* die kommt gerade herüber */ aktEnde(); fertig(k); zeige(null); });
  }
  // <<<
  const G = () => W?.N.G[karteId] || null;
  const besetztVon = (ort, p) => { const b = p && W && ORTE[ort] ? F.besetztBei(W, L, ORTE[ort].map, p) : null; return b && !(b.nurDing && S().einmal[`ab:${b.ablage.id}`] === L.tag) ? b : null; };
  // Statisten der Kulisse (leute.js): die Regel, wer gerade da ist, gilt eine Urlaubsminute lang
  let gastR = null, gastKey = '', gastMs = 0, sprung = 0, raffer = 1, schub = 0 /* Urlaubszeit, die noch im Zeitraffer abläuft (Wirkung dauert) */, nassBis = -1 /* Weltzeit des letzten Regens: läuft auch, während man in einer Mission ist */, rufAb = 12_000;
  function gaeste() {
    const innenNass = karteId !== 'out' && (v?.pegel?.() || 0) > 0.03, key = `${karteId}|${L.sig}|${Math.floor(L.min)}|${innenNass}|${nassBis < 0 ? '' : Math.min(100, (L.ms - nassBis) / 1000 | 0)}`;
    if (key === gastKey && gastR) return gastR;
    const k = kx(), hier = karteId; gastKey = key;
    if ((raffer > 10 && !(schub > 0 && schub <= 5 * K.MIN_MS)) /* ein Foto lang läuft jeder einfach weiter */ || Math.abs(L.ms - gastMs) > 3 * K.MIN_MS) sprung++; // Warten im Zeitraffer oder Zeitsprung: alle sind gleich, wo sie um diese Zeit hingehören, statt zusammen zur Tür zu laufen
    gastMs = L.ms;
    return (gastR = Leute.regel(L, { sprung, offen: (ort, d) => K.offen(ort, { ...k, l: { ...L, min: Math.max(K.TAG0, Math.min(L.min + d, K.TAG1 - 0.1)) } }), trocken: nassBis < 0 ? null : (L.ms - nassBis) / 1000, innenNass,
      besetzt: { has: p => { const [x, y] = p.split(','); return meine.has(p) || trupps.some(T => (T === ich ? pose : T.pose)?.pl.some(q => q.x === +x && q.y === +y)) || !!(W && F.besetztBei(W, L, hier, [x, y])); } } }));
  }
  const kx = (x = {}) => K.kontext(S(), L, { gast: (ort, p) => Leute.haelt(ort, p, gaeste()), orte, da: o => trupps.some(T => (T === ich ? orte : T.orte).has(o)) /* steht dort irgendeiner von uns? */, karte: karteId, team: trupps.length > 1 ? wir().map(u => u.id) : env.team(), wer: fuehrer()?.id, alle: env.team(), ...(v && trupps.length > 1 && { wo }), gerade: () => trupps.map(T => (T === ich ? { akt, warte, blatt, schub } : T)) /* was jeder Trupp tut (weltlauf/schluss.js) */, stehen: () => (v ? dabei() : []).map(u => [u.x, u.y]), env, rng, jagd: Vf.jagt(ich.ids), zaehle: o => (W ? F.zaehle(W, L, o) : 0),
    schatten: wer => { const u = v?.st.units.find(q => q.id === wer) || fuehrer(), T = u && stand(u), p = T?.pose?.art === 'liegt' ? T.pose : null, i = p ? p.wer.indexOf(u.i) : -1, q = i < 0 ? u : p.pl[Math.min(i, p.pl.length - 1)]; return !!T && (!!T.fort || karteId === 'out' && strandDa() && !!schattenVon(L, q.x, q.y)); }, // jeder dort, wo er steht oder liegt (zusammengerückt auf einer Liege: die Liege)
    zeuge: r => { const u = fuehrer(), R = r * K.blickVon(S()); return u && W && R > 0 ? F.nahe(W, L, karteId, u.x, u.y, ['personal'], R, true, true)?.def || null : null; }, // wer vom Haus gerade zusieht
    nahe: (tags, r, wacht) => { const u = fuehrer(); return u && W ? F.nahe(W, L, karteId, u.x, u.y, tags, r, false, wacht)?.def || null : null; }, // wacht: nur, wer die Gruppe auch im Blick hat
    besetzt: (ort, platz, i) => { const b = besetztVon(ort, K.stellen(ort, platz)[i]); return b ? { ...b.fig.def, nurDing: b.nurDing, ablage: b.ablage || null } : null; },
    schlange: (id, vor = 0) => { if (!W) return null; if (vor) F.gastVor(W, L, vor); return F.gastStand(W, L); }, ...x });
  const sichern = () => { const u = fuehrer(), s = S(); if (u && !hinten && !landung /* unterwegs auf eine andere Karte: Dort geht es weiter, auch wenn das Spiel beim Laden zugeht */) { s.ort = { karte: karteId, x: Math.floor(u.x), y: Math.floor(u.y) }; if (s.in) s.fzg[s.in] = { tag: L.tag, karte: karteId, x: u.x, y: u.y }; } env.persist?.(); sichernAb = echt + 10_000; };
  // Was nur davon abhängt, wo man gerade steht (Mittagshitze, Siesta im Schatten), meldet sich nicht an jeder Tür und unter jedem Schirm neu, und sein Ende gar nicht
  const gemeldet = new Map(), amOrt = id => /"(draussen|schatten|ort)":/.test(JSON.stringify(K.REG.zustaende.get(id)?.wenn) || '');
  // Meldungen aus Wirkungen zeigen (höchstens drei auf einmal), Aufträge an die Laufzeit ausführen, danach Oberfläche nachziehen
  function fertig(k, { nurMeld = false, reihum = false } = {}) {
    const auf = k.meld.filter(m => m.art === 'auftrag'), t = [...new Set(k.meld.filter(m => m.art !== 'zustand').map(m => m.text).filter(Boolean))] /* je Rüther dieselbe Meldung: einmal reicht */, z = k.meld.filter(m => m.art === 'zustand' && !nebenbei(m.zustand) && !(amOrt(m.zustand) && gemeldet.get(m.zustand) > echt - 600_000));
    const vorn = k.meld.some(m => m.vorn); // Ladenschluss: Das wartet nicht hinter vier Durchsagen
    k.meld.length = 0;
    // Ein neuer Zustand: ein Satz (was, wodurch), und über der Gruppe steigt etwas auf. Tageszeit und Dauerhaftes melden sich nur oben links
    for (const m of z) { gemeldet.set(m.zustand, echt); effekt({ art: 'steigt', was: zeichenVon(m.zustand), n: 4, ms: 2000, gruppe: true }); hudNeu.push(m.zustand); }
    const dort = reihum && !landung && !auf.some(a => a.was === 'versetze'); // was die Uhr gebracht hat, gilt auf der Seite, auf der die Gruppe gerade ist (durchsage: anlage)
    const rueber = v && auf.some(a => a.was === 'versetze' && (stelle(a.v?.zu ?? a.v)?.karte ?? karteId) !== karteId); // die Karte wechselt gleich: Der Satz dazu steht drüben, hier wäre er sofort weg
    if (t.length || z.length) (reihum || rueber ? durchsage : sag)([...t.slice(0, 3), ...(t.length < 2 && z.length ? [hinweis(z[z.length - 1].zustand, z[z.length - 1].nur)] : z.map(m => m.text).slice(0, 1))].join(' · '), z.length || rueber || vorn ? 3600 : 2600, rueber || vorn, dort);
    for (let i = 3; i < t.length; i += 3) durchsage(t.slice(i, i + 3).join(' · '), 2600, false, dort); // ab der vierten Meldung desselben Handgriffs: als nächste Durchsage, nichts fällt weg
    for (const a of auf) AUFTRAG[a.was]?.(a.v, a.f, a.fuer);
    if (vorn && !hinten) auffrischen(); // wer gerade mit dem Personal spricht, kann jetzt gleich helfen oder um Aufschub bitten
    if (!nurMeld) ui?.hud(hud());
    return k;
  }
  // Während die nächste Karte lädt, wartet die letzte Meldung (als Toast läge sie über der Knopfleiste)
  let vorhin = null;
  const sag = (t, ms = 2400) => { if (!t) return; if (hinten) t = mitName(ich, t); if (!v && env.ui) vorhin = { t: vorhin && vorhin.t !== t ? `${vorhin.t.split(' · ').pop()} · ${t}` : t, ms: 3600 }; else { redetBis = echt + ms; (v?.msg || env.toast || (() => {}))(t, ms); } };
  // Durchsagen und Ansagen kommen nacheinander: Beim Wechsel der Tagesphase sind es drei oder vier auf einmal, und nur die letzte war zu lesen.
  // Antworten auf einen Tipp (sag) gehen vor. Ohne Ansicht (Tests) kommt alles sofort.
  let ansagenL = [], redetBis = 0;
  // anlage: was das Haus (oder die Stadt) nur dort durchsagt, wo die Gruppe gerade ist. Steht es noch an, wenn sie die Seite wechselt (Bus in die Stadt, zurück ins Hotel), verfällt es
  // weltDef().ruhe (Weltminuten): So lange wiederholt sich ein Satz der Anlage nicht (22 Pakete im Park melden sich mit derselben Uhr) · stumm(stand): solange das gilt, sagt sie gar nichts
  const durch = new Map(), ohneAltes = t => { const R = K.weltDef().ruhe; if (K.weltDef().stumm?.(S())) return ''; return !R ? t : t.split(' · ').filter(q => !(Math.abs(L.ms - (durch.get(q) ?? -Infinity)) < R * K.MIN_MS) && durch.set(q, L.ms)).join(' · '); };
  const durchsage = (t, ms, zuerst = false, anlage = false) => {
    if (anlage && t) t = ohneAltes(t);
    if (!t || !env.ui) return sag(t, ms);
    if (ansagenL.some(a => a.t.includes(t))) return;
    const rest = ansagenL.filter(a => !t.includes(a.t) && !(zuerst && a.zuerst)), neu = { t, ms: zuerst ? Math.max(ms, t.length * 45) : ms, um: L.ms, zuerst, seite: anlage ? K.fern(karteId) : null };
    ansagenL = zuerst ? [neu, ...rest.slice(-3)] : [...rest, neu].slice(-4);
  };
  const text = (t, k) => { const x = typeof t === 'function' ? t(k) : t; return Array.isArray(x) ? text(x[Math.floor(rng() * x.length)], k) : x || ''; };

  // ---------- Die Gruppe: versetzen, Haltung, Plätze ----------
  function setzeGruppe(x, y, l = wir()) { for (const u of l) { u.x = x; u.y = y; u.path = []; u.goal = null; u.intent = null; } }
  // Haltung: Die Gruppe sitzt, liegt, schwimmt oder steht an festen Stellen, bis die Haltung gelöst wird (dann steht sie wieder, wo sie herkam)
  function setzePose(art, stellen, fuer, einer = false) {
    const u = fuehrer();
    if (!u || !stellen.length) return;
    const frei = stellen.filter(q => !vonUns(q)); // zwei Trupps am selben Tresen: Jeder bekommt seinen Hocker
    pose = { art, pl: frei.length ? frei : [{ ...stellen[0], x: stellen[0].x + 0.7 }], wer: einer ? [u.i] : [...ich.ids], zurueck: pose?.zurueck || { x: u.x, y: u.y }, fuer }; // wer: wer sie eingenommen hat, in dieser Reihenfolge; wer später dazukommt, steht daneben
    haltePose();
  }
  const inPose = () => wir().filter(u => pose.wer.includes(u.i));
  function haltePose() {
    if (!pose || !v) return;
    for (const u of inPose()) { const i = pose.wer.indexOf(u.i), n = pose.pl.length, q = pose.pl[Math.min(i, n - 1)], mehr = Math.max(0, i - n + 1), r = mehr && G()?.wand(q.x + mehr * 0.7, q.y + mehr * 0.25) ? -1 : 1; u.x = q.x + r * mehr * 0.7; u.y = q.y + mehr * 0.25; /* nebeneinander, aber nicht in der Hauswand */ u.path = []; u.goal = null; u.intent = null; }
  }
  function loesePose(fuer = null) {
    if (!pose || (fuer && pose.fuer !== fuer)) return;
    const z = pose.zurueck, g = G(), f = g ? F.naheFrei(g, z.x, z.y, 8, S().in && fzgWasser() ? g.wasser : g.frei) : [Math.floor(z.x), Math.floor(z.y)];
    const l = inPose(); pose = null; setzeGruppe(f[0] + 0.5, f[1] + 0.5, l);
  }
  // die n nächsten freien Stellen einer Art um (x, y): nicht gemalt, keine Figur, kein fremdes Handtuch
  function freiePlaetze(ort, platz, n, um, was = null) {
    const k0 = kx(), frei = K.stellen(ort, platz, was).filter(p => !K.istGemalt(ort, p, k0) && !besetztVon(ort, p) && !vonUns(p)).map(p => ({ x: p[0], y: p[1], d: Math.hypot(p[0] - um.x, p[1] - um.y) })).sort((a, b) => a.d - b.d), out = [];
    for (const p of frei) if (out.length < n && out.every(q => Math.hypot(q.x - p.x, q.y - p.y) >= (F.ENGE[platz] || 0))) out.push(p); // die Gruppe liegt nebeneinander, nicht aufeinander
    return out.length < n ? [...out, ...frei.filter(p => !out.includes(p))].slice(0, n) : out;
  }
  function wasserPlaetze(n, um, ort) { // Felder im Wasser neben (x, y); innen ohne Wasserfelder: am Becken des Orts
    const g = G(), out = [], ringsum = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].every(([a, b]) => g.wasser(x + a, y + b));
    // zuerst Felder, um die herum überall Wasser ist: Das Randfeld eines schrägen Beckens ist zur Hälfte Pflaster, dort schwamm die Gruppe auf den Steinen
    for (const rand of [false, true]) for (let r = 0; r <= 6 && out.length < n; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = Math.floor(um.x + dx) + 0.5, y = Math.floor(um.y + dy) + 0.5; if (out.length < n && Math.max(Math.abs(dx), Math.abs(dy)) === r && g?.wasser(x, y) && (rand || ringsum(x, y)) && !out.some(q => q.x === x && q.y === y) && !vonUns([x, y])) out.push({ x, y }); }
    const b = !out.length && ort ? K.stellen(ort, 'becken')[0] : null;
    if (b) for (let i = 0; i < n; i++) out.push({ x: b[0] + (i - (n - 1) / 2) * 1.1, y: b[1] + (i % 2) * 0.5 });
    return out;
  }
  // Haltung aus den Daten einer Aktivität oder Karte: { haltung: 'sitzt' | 'liegt' | 'schwimmt' | 'steht', platz: Art der Stelle, was, im: 'wasser' }
  function poseAus(D, um, fuer, feste = null) {
    const n = wir().length || 1, u = um || fuehrer(), ort = K.ortRef(D.ort, kx());
    if (!u || !(D.haltung || D.platz || D.im || feste)) return;
    let pl = feste || (D.im === 'wasser' ? wasserPlaetze(n, u, ort) : D.platz && ORTE[ort] ? freiePlaetze(ort, D.platz, n, u, D.was) : [{ x: u.x, y: u.y }]);
    if (!pl.length) pl = [{ x: u.x, y: u.y }]; // alles besetzt: dann eben dort, wo man steht
    if (pl.length) setzePose(D.haltung || (D.im === 'wasser' ? 'schwimmt' : ({ liege: 'liegt', bett: 'liegt', tagesbett: 'liegt', handtuch: 'liegt', sitz: 'sitzt', theke: 'sitzt' })[D.platz] || 'steht'), pl, fuer, D.einer);
  }
  // Stelle auflösen: { ort, platz, i, was } | { at, karte } | '<ort>' | '@merker'
  const stelle = p => { const q = typeof p === 'string' ? { ort: K.ortRef(p, kx()) } : p?.ort ? { ...p, ort: K.ortRef(p.ort, kx()) } : p; const s = F.stelleVon(q, ORTE); return s && { ...s, ort: q.ort || null }; };
  function begehbar(s) { const g = W?.N.G[s.karte]; if (!g) return s; const f = F.naheFrei(g, s.x, s.y, 8); return { karte: s.karte, x: f[0] + 0.5, y: f[1] + 0.5 }; }

  // ---------- Aufträge aus Wirkungen ----------
  const figOrt = id => { const fig = W && F.figur(W, id), p = fig && F.stand(W, fig, L, { n: 1 }); return p ? { karte: p.karte, x: p.x, y: p.y } : null; };
  function quelleOrt(q) {
    if (!q?.id) return null;
    if (q.x != null && q.karte) return { karte: q.karte, x: q.x, y: q.y };
    if (K.REG.figuren.has(q.id)) return figOrt(q.id);
    const p = sichtP.find(z => z.p.id === q.id);
    return p ? { karte: karteId, x: p.x, y: p.y } : null;
  }
  function effektStelle(e, quelle) { const u = fuehrer(), hier = u ? { karte: karteId, x: u.x, y: u.y } : null; return e.gruppe ? hier : e.bei ? figOrt(e.bei) : e.ort || e.at ? stelle(e) : quelleOrt(quelle) || hier; }
  function effekt(e, quelle = null) {
    if (!e || !EFFEKTE[e.art]) return;
    const st = effektStelle(e, quelle);
    if (e.ton) env.ton?.(e.ton);
    if (!st) return;
    if (e.art === 'bebt' && st.karte === karteId) ui?.bebt?.(e.ms || EFFEKTE.bebt.ms);
    fx.push({ ...EFFEKTE[e.art], ...e, karte: st.karte, x: st.x, y: st.y, t0: echt, seed: Math.floor(rng() * 1e9) });
    if (fx.length > 40) fx.shift();
  }
  function versetze(z) {
    const s = stelle(z?.zu ?? z);
    if (!s) return false;
    // >>> ibiza:fahrt  Warum: Balkone hinter verschlossenen Türen gelten als Tasche (gitter in figuren.js) und damit als zu; wer hinüberklettert, landete sonst im Flur. fest: true stellt genau dorthin
    const b = z.fest ? s : begehbar(s), hier = v && b.karte === karteId;
    // <<<
    if (hinten && !hier) { ich.tuer = () => { if (alleMit(() => versetze(z))) versetze(z); }; sag('wartet auf euch.', 3000); return true; } // auf eine andere Karte geht es nur zusammen: sobald man zu ihm wechselt
    if (fuerAlle && hier && z.aus && trupps.length > 1) { fuerAlle = false; for (const T of [...trupps]) mit(T, () => { if (orte.has(z.aus)) versetze(z); }); fuerAlle = true; return true; } // hinaus muss nur, wer drinsteht
    if (v && !hier && !fuerAlle && !z.sauber && !alleMit(() => versetze(z))) return true; // Aufzug, Shuttle: erst fragen, wenn einer noch etwas vorhat
    if (z.sauber) for (const T of trupps) mit(T, () => { if (akt && (T !== ich || akt.form !== 'weg')) aktEnde(); }); // Ladenschluss: Was jeder tat, endet ohne Strafe
    if (trupps.length > 1 && (!hier || fuerAlle)) { vereine({ her: true }); if (mitgebracht) durchsage(`${mitgebracht}.`, 4600); }
    aussteigen(true); loesePose(); pose = null; ziel = null;
    // >>> ibiza:missionen  Warum: Die Wirkung einer Mission (versetze: Viktor steht nach der Hose am Il Palazzo) läuft, wenn keine Welt im Bild ist
    // (v ist null, karteId noch die Karte von vorher). War das dieselbe Karte, ging die Stelle verloren. Ohne Ansicht gilt jetzt der Weg über die App.
    if (v && b.karte === karteId) { setzeGruppe(b.x, b.y); letztOk = null; ortNeu(); sichern(); }
    // <<<
    else { const o = S().ort = { karte: b.karte, x: Math.floor(b.x), y: Math.floor(b.y) }; env.persist?.(); landung = o; env.versetze?.(o); } // andere Karte: die App lädt sie (js/app.js ibizaAn), betritt() stellt die Gruppe genau dorthin
    return true;
  }
  // Schlafen: Der Urlaubstag endet jetzt. Die eigene Uhr springt auf den nächsten Morgen (05:30 oder die genannte Zeit) und ist der Welt
  // danach voraus (stand.vor); nach zehn Minuten Pause gilt wieder die gemeinsame Uhr.
  let fuerAlle = false; // Aufträge aus der Uhr (minute, Zustände) meinen alle: Schließt das Lager, stehen alle draußen
  function schlafe(x) {
    if (hinten) { ich.tuer = () => schlafe(x); return; }
    if (gejagt()) return;
    if (x?.heute) { const s = S(), um = K.minuten(x.um); if (!(um > L.min)) return; x.vorher?.(kx()); s.vor += (um - L.min) * K.MIN_MS; effekt({ art: 'blende', gruppe: true }); takt(0, true); sichtAb = 0; return sichern(); } // nur ein Stück derselben Nacht (Wecker)
    if (!alleMit(() => schlafe(x))) return;
    x?.vorher?.(kx()); // gebucht wird erst, wenn wirklich alle schlafen
    const s = S(), z = x?.um ?? x, um = typeof z === 'string' && Number.isFinite(K.minuten(z)) ? K.minuten(z) : K.TAG0;
    s.vor += tagBeginn(L.tag + 1) + (um - K.TAG0) * K.MIN_MS - L.ms;
    effekt({ art: 'blende', gruppe: true });
    takt(0, true); sichtAb = 0; sichern();
    // Was die Nacht gebracht hat (Kater, Folgen von gestern, Bilanz), stand bisher nur im Tagebuch: Beim Aufwachen liest man es einmal
    const l = s.buch.filter(e => e.tag === L.tag && !e.text.startsWith('Nächte: ')).map(e => e.text); // der Sammelzettel sagt dasselbe wie der Satz danach
    if (ui && l.length) nachher.push({ liegt: x?.liegt, name: `${WT_NAME[K.WT[L.wt]]}, ${L.zeit}`, ohneMerk: true, gleich: true, rede: [{ sagt: l.slice(-4).join(' ') }] });
  }
  function komm(tags) {
    const u = fuehrer(), fig = u && W ? F.nahe(W, L, karteId, u.x, u.y, arr(tags), 40) : null;
    if (fig) { F.hole(W, fig, L, u.x - 1.3, u.y + 0.3, u); geholt.push({ fig, bis: echt + 14_000 }); } // links neben die Gruppe (die eigenen Figuren fächern nach rechts auf)
    return fig;
  }
  // Jemand kommt sichtbar durch die Tür dieser Karte herein, auch wenn sein Plan ihn woanders hätte: geht eine Runde und wieder hinaus, oder kommt zur Gruppe
  let gast = null;
  function besuch(x) {
    const u = fuehrer(), fig = u && W ? F.figur(W, x.figur) : null, l = W?.N.kanten[karteId] || [], t = x.von ? { x: x.von[0], y: x.von[1] } /* Feld der Zimmertür, wo die Haustür weit weg ist */ : l.find(q => q.zu === 'out') || l.reduce((b, q) => (!b || Math.hypot(q.x - u.x, q.y - u.y) < Math.hypot(b.x - u.x, b.y - u.y) ? q : b), null); // die Tür ins Freie, sonst die nächste
    if (!fig || !t || (x.frei && (akt || blatt || reise || hinten))) return; // frei: nur, wenn gerade nichts läuft (der Rufer versucht es in der nächsten Minute wieder)
    if (x.von || F.stand(W, fig, L)?.karte !== karteId) F.setze(fig, karteId, t.x + 0.5, t.y + 0.5, { tut: x.tut || '', als: x.als });
    geholt = geholt.filter(q => q.fig !== fig); gast = null;
    if (!x.rede) { geholt.push({ fig, bis: Infinity }); gast = { fig, wege: [...(x.runde || [])], tuer: [t.x, t.y], danach: x.danach }; return gastSchritt(); }
    const zu = F.hole(W, fig, L, daneben(u), u.y + 0.2, u), w = zu?.leg && F.wegVon(W, zu.leg); if (w?.len > 6) zu.start -= zu.leg.ms * (1 - 6 / w.len); // Die Tür liegt weit weg (große Karte): Er hat den Weg schon hinter sich, die letzten sechs Felder sieht man ihn kommen
    geholt.push({ fig, bis: echt + 60_000 }); blase(fig, text(x.ruft, kx()) || 'Halt!');
    if (akt) brichAb(); ziel = null; if (reise) reiseAus();
    oeffneRede({ id: fig.def.id, name: fig.def.name, gesicht: fig.def.gesicht, bild: fig.def.bild, rede: x.rede, ohneMerk: true }, {}, fig);
  }
  function gastSchritt() {
    const l = gast?.fig.lokal;
    if (gast && (!l || geholt.some(q => q.fig === gast.fig && q.bis < Infinity))) { geholt = geholt.filter(q => q.fig !== gast.fig || q.bis < Infinity); gast = null; } // er hat jemanden gefunden: Die Runde ist vorbei
    if (!gast || gehalten === gast.fig || (l.leg && L.ms < l.start + l.leg.ms)) return;
    const p = l.leg ? l.ziel : l.p, w = gast.wege, n = w.length ? w.splice(w.reduce((b, q, i) => (Math.hypot(q[0] - p.x, q[1] - p.y) < Math.hypot(w[b][0] - p.x, w[b][1] - p.y) ? i : b), 0), 1)[0] : gast.tuer; // immer zur nächsten Stelle, zuletzt zur Tür
    if (n) { if (n === gast.tuer) gast.tuer = null; F.hole(W, gast.fig, L, n[0] + 0.5, n[1] + 0.5); return; }
    const g = gast, k = kx(); gast = null; geholt = geholt.filter(q => q.fig !== g.fig); F.lasse(W, g.fig, L);
    if (g.danach) { K.wirke(g.danach, k); fertig(k); }
  }
  // Einer aus der Gruppe sagt etwas (kurz nach der Figur, die ihn angesprochen hat)
  const spaeter = [];
  const sprich = x => { const i = v?.st.units.findIndex(u => u.id === x.wer) ?? -1; if (i >= 0) spaeter.push({ ab: echt + 1300, fn: () => v?.sagt(i, text(x.sagt, kx()), 3200) }); };
  // Auf die Bühne: Einer verlässt seinen Sitz, die anderen bleiben sitzen; ist das Blatt zu, sitzt er wieder
  function auftritt(x) {
    const us = pose && inPose(), s = stelle(x);
    if (!us?.length || !pose || !s || s.karte !== karteId) return;
    const b = begehbar(s), i = Math.max(0, x.wer ? us.findIndex(u => u.id === x.wer) : 0);
    pose.sitz ||= pose.pl; pose.wer = us.map(u => u.i); pose.pl = us.map((u, j) => (j === i ? { x: b.x, y: b.y, art: 'steht' } : pose.pl[j]?.art === 'steht' ? { ...(pose.sitz[Math.min(j, pose.sitz.length - 1)]) } : { x: u.x, y: u.y }));
    haltePose();
  }
  // In einer Vorstellung (Aktivität mit blick: { karte, at }, mit oder ohne bis) steht das Bild zwischen Sitzplatz und Bühne, bei einem Auftritt auf der Bühne; unten liegt das Blatt
  function blick() {
    for (const x of SCHICHTEN) { const p = x.blick?.(karteId, fuehrer()?.id); if (p) return p; } // eine Bildschicht führt die Kamera (eigene Partie auf dem Sportplatz), solange man den steuert, der spielt
    const B = akt && pose && K.REG.aktivitaeten.get(akt.id).blick, u = fuehrer(), b = B && stelle(B), a = pose?.sitz?.[0] || u;
    if (!b || !u || b.karte !== karteId) return null;
    const g = pose.sitz ? 0.8 : 0.5; return { x: a.x + (b.x - a.x) * g, y: a.y + (b.y - a.y) * g + (blatt?.art === 'rede' ? 4 : 1.5) };
  }
  const abtritt = () => { if (pose?.sitz) { pose.pl = pose.sitz; pose.sitz = null; haltePose(); } };
  const AUFTRAG = { blatt: x => (typeof x === 'string' ? eigenBlatt(x) : eigenBlatt(x.id, x)), jagd: (x, f) => (x === false ? Vf.weg() : Vf.start(x || {}, f?.id && W ? W.figs.find(q => q.def.id === f.id && (q === gehalten || q.lokal)) || null : null)),
    hindernis: (x, f) => { const st = effektStelle(x || {}, f); if (st) Vf.hindernis(x || {}, st); }, steig: x => (x ? steigEin(x.id || x, { hier: true }) : aussteigen(true, null, 40)),
    festnahme: (x, f, fuer) => { const g = typeof x === 'string' ? x : x?.grund || '', k = kx({ f, ...(fuer && { fuer }) }); if (Vf.jagt(ich.ids)) Vf.aus(); K.wirke({ zaehle: 'gefasst' }, k); K.melde('gefasst', k, { wen: K.ziele(k), grund: g, fig: f?.id && W ? F.figur(W, f.id) : null }); fertig(k); },
    auftritt, besuch, effekt, ton: t => env.ton?.(t), versetze, schlafe, komm, sprich, tun: (t, f) => { if (t.frei && reise) reise.dann ||= () => tun(t, f); else if (!t.frei || !blatt) { if (t.frei) ziel = null; /* spricht einen an, bevor man am angetippten Ziel ist: Sonst schöbe sich dessen Blatt darüber (Einchecken) */ tun(t, f); } else if (t.gleich) nachher.push({ ...t.rede, gleich: true }); }, /* frei: nur, wenn gerade nichts offen ist (gleich: sonst danach); unterwegs erst bei der Ankunft */ dauert: min => { if (!hinten) schub = Math.min(schub + min * K.MIN_MS, Math.max(0, K.TAG1 - 2 - L.min) * K.MIN_MS); }, isst: min => { if (!hinten) schub = Math.min(Math.max(schub, min * K.MIN_MS), Math.max(0, K.TAG1 - 2 - L.min) * K.MIN_MS); } /* läuft neben dem her, was schon auf dem Tisch steht */, schlange: n => { if (W) (n > 0 ? F.gastVor(W, L, n) : F.gastRueck(W, L, -n)); }, reise: z => reiseNach(z), warte: x => !hinten && warteBis(typeof x === 'number' ? L.min + x : K.minuten(x.bis)) };

  // ---------- Lage, Ort des Spielers ----------
  const jeOrt = new Map(), auf = karte => jeOrt.get(karte) || jeOrt.set(karte, Object.entries(ORTE).filter(([, O]) => O.map === karte)).get(karte); // Orte einer Karte (ortNeu fragt je Trupp und Bild)
  // Steht ein Flügel schräg (Hafenhotel), ragt das Rechteck eines Zimmers in den Flur. Platz „zimmertuer“ sagt, wo die Tür ist: Was davor liegt und aus dem Rechteck hinausführt, gehört nicht zum Zimmer
  const flure = new Map(), imFlur = (id, O, u) => {
    const g = O.kind === 'zimmer' && O.spots.zimmertuer && G(); if (!g) return false;
    if (!flure.has(id)) { const [x0, y0, x1, y1] = O.rect, drin = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1, flur = new Set(O.spots.zimmertuer.map(q => `${Math.floor(q[0])},${Math.floor(q[1])}`)), da = new Set(flur);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (da.has(`${x},${y}`) || !g.frei(x, y)) continue; const l = [[x, y]]; let raus = false; da.add(`${x},${y}`);
        for (const [a, b] of l) for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (!drin(c, d)) raus ||= g.frei(c, d) && !flur.has(`${c},${d}`); else if (!da.has(`${c},${d}`) && g.frei(c, d)) { da.add(`${c},${d}`); l.push([c, d]); }
        if (raus) for (const q of l) flur.add(q.join()); }
      flure.set(id, flur); }
    return flure.get(id).has(`${Math.floor(u.x)},${Math.floor(u.y)}`); };
  function ortNeu() {
    const u = fuehrer(), neu = new Set();
    if (u) for (const [id, O] of auf(karteId)) if ((id === karteId || (u.x >= O.rect[0] && u.x < O.rect[2] + 1 && u.y >= O.rect[1] && u.y < O.rect[3] + 1 && !imFlur(id, O, u)))) neu.add(id);
    // Wer für eine Aktivität auf einer Stelle des Orts sitzt oder liegt, ist an diesem Ort, auch wenn sie ein Stück über seinen Rand ragt (184 Stellen tun
    // das): Dort brach das Sonnen sonst sofort mit „Abgebrochen“ ab
    const A = akt && pose?.fuer === 'akt' && (akt.ort || K.REG.aktivitaeten.get(akt.id)?.ort), hier = A && K.ortRef(A, { s: S() });
    if (hier && ORTE[hier]?.map === karteId) neu.add(hier);
    const dazu = [...neu].filter(o => !orte.has(o));
    orte = neu;
    const kleinster = [...neu].sort((a, b) => fl(ORTE[a]) - fl(ORTE[b]))[0];
    // an der Hauswand steht man „Am …“ der nächsten Tür: Die Gebäude heißen im Verzeichnis nach allem, was drin ist
    const H = ORTE[kleinster], tuer = H?.kind === 'gebaeude' && [...(H.spots.tuer || [])].sort((a, b) => Math.hypot(a[0] - u.x, a[1] - u.y) - Math.hypot(b[0] - u.x, b[1] - u.y))[0];
    ortName = tuer ? `Vor: ${ORTE[tuer[2]]?.name || H.name}` : K.heisst(H ? kleinster : karteId, H ? H.name : K.kartenName(karteId), S());
    if (dazu.length) Wege.lerne(S(), dazu);
    if (dazu.length) { const k = kx(); for (const o of dazu) K.melde('ort', k, o); fertig(k); }
  }
  const fl = O => (O.rect[2] - O.rect[0]) * (O.rect[3] - O.rect[1]);
  const abgesagt = new Set();
  function lageNeu(alt) {
    const k = kx(), neu = L.ereignisse.filter(id => !alt.ereignisse.includes(id));
    for (const id of neu) { const E = K.REG.ereignisse.get(id); if (Wege.hoertMan(E, L, karteId, fuehrer()) && !(E.dach && neu.some(q => q !== id && q.startsWith(id)))) durchsage(E.text || (E.in ? '' : E.name), 3600, false, true); if (E.tagebuch) K.schreibe(S(), L, E.tagebuch); k.f = { id: `ereignis:${id}` }; K.wirke(E.wirkung, k); }
    if (K.fern(karteId)) return void fertig(k); // in der Stadt: weder Themenabend noch Ausfälle der Anlage
    if (L.thema && L.thema !== alt.thema) { const T = Object.values(K.REG.themen).find(t => t.id === L.thema); durchsage(T.text || `Heute Abend: ${T.name}`, 3600, false, true); }
    if (L.wetter.nachflut && !alt.wetter.nachflut) durchsage('Das Wasser ist weg. Der Rest nicht.', 3200, false, true);
    // Was dadurch ausfällt, später beginnt oder umzieht, sagt die Anlage durch (jedes einmal)
    const weg = ausfaelle(L).filter(a => a.von - L.min <= 240 && !Wege.NICHT_IM_PROGRAMM.has(a.id) && !abgesagt.has(`${L.tag}:${a.id}:${a.von}:${a.art}`));
    for (const a of weg) abgesagt.add(`${L.tag}:${a.id}:${a.von}:${a.art}`);
    if (weg.length) durchsage(Wege.absage(weg, S()), 4200, false, true);
    fertig(k); // was das Ereignis mit der Gruppe macht (gekentert, Bier beim Tor), steht sofort da
  }
  // Wechsel der Tagesphase: Ansagen der Pakete (ansagen: [{ phase, wenn, text, wirkung, tagebuch }]) und ihr Haken on.phase(k, neu, alt)
  function phaseNeu(alt) {
    const k = kx();
    for (const A of K.REG.ansagen) if (arr(A.phase).includes(L.phase) && (!K.fern(karteId) || /stadt/.test(JSON.stringify(A.wenn || ''))) /* in der Stadt nur, was eigens für die Stadt gilt */ && K.gilt(A.wenn, k)) { durchsage(text(A.text, k), 3400, false, true); if (A.tagebuch) K.schreibe(S(), L, A.tagebuch); k.f = { id: `phase:${L.phase}` }; K.wirke(A.wirkung, k); }
    K.melde('phase', k, { neu: L.phase, alt: alt.phase });
    fertig(k, { reihum: true });
  }
  // Eine Tür bleibt zu: Wer dort steht, sagt warum, und es gibt immer einen Ausweg (wege.js auswege). Ohne Oberfläche (Tests) kommt der Grund auch als Meldung
  function tuerZu(ort, z, k = kx()) {
    const fig = z.wer && W && F.figur(W, z.wer), l = Wege.auswege(ort, z, k), w = l.find(o => o.wohin);
    if (fig) blase(fig, z.grund);
    if (!ui) sag(z.grund, 3000);
    if (akt) return ui && sag(z.grund, 3000);
    const id = z.ort || ort;
    oeffneRede({ id: `tuer:${id}`.slice(0, 48), name: fig?.def.name || Wege.nameVon(id, S()), gesicht: fig?.def.gesicht, bild: fig?.def.bild, ohneMerk: true, rede: [{ sagt: z.grund, wahl: [...l.map(({ wohin, ...o }) => (wohin ? { ...o, weiter: 'wohin' } : o)), { text: 'Schon gut' }] },
      ...(w ? [{ id: 'wohin', nur: true, sagt: 'Jetzt offen ist:', wahl: [...w.wohin.map(o => ({ text: `${Wege.nameVon(o, S())} (${Wege.zeitText(o, k)})`, wirkung: { kennt: Wege.planOrt(o, S())?.ort || o, reise: o } })), { text: 'Schon gut' }] }] : [])] });
  }
  // Vor der Tür steht eine Schlange, und daran vorbeizugehen hat Folgen (vorbei an der Aktivität anstehen): Dann fragt ein Blatt, bevor es passiert
  let vorbeiAn = null;
  function schlangeFragt(raum) {
    const k = kx(), A = [...K.REG.aktivitaeten.values()].find(x => x.vorbei?.raum === raum && K.gilt(x.vorbei.wenn, k)), n = A && W ? F.inReihe(W, L, A.schlange) : 0;
    if (!A || !n || akt || karteId === raum) return false;
    if (vorbeiAn === `${raum}:${L.tag}`) { vorbeiAn = null; return false; }
    oeffneRede({ id: `tuer:${raum}`, name: Wege.nameVon(raum, S()), ohneMerk: true, rede: [{ sagt: n === 1 ? 'Einer steht schon an. Er hat euch gesehen.' : `${n} Leute stehen an. Alle schauen, ob ihr das auch seht.`, wahl: [
      { text: 'Hinten anstellen', ...(orte.has(A.ort) ? { tun: { aktivitaet: A.id } } : { wirkung: { reise: A.ort } }) },
      { text: 'Einfach durchgehen', wirkung: () => { vorbeiAn = `${raum}:${L.tag}`; reiseNach(raum); } }, { text: 'Schon gut' }] }] });
    return true;
  }
  // Bereiche mit dicht: true (Zimmertür, Sauna): Wer die Regel nicht erfüllt, kommt nicht hinein und steht wieder davor
  function dichtSchritt(k) {
    const u = fuehrer();
    if (!u || pose || S().in) return;
    for (const o of orte) {
      if (o === karteId || !K.istDicht(o)) continue;
      const z = K.zugang(o, k);
      if (z.ok) continue;
      if (letztOk && ORTE[o] && letztOk.x >= ORTE[o].rect[0] && letztOk.x < ORTE[o].rect[2] + 1 && letztOk.y >= ORTE[o].rect[1] && letztOk.y < ORTE[o].rect[3] + 1 && !K.zugang(o, { ...k, stehen: () => [[letztOk.x, letztOk.y]] }).ok /* sonst sperrt die Regel nur einen Teil (Bauzaun der Burg) */) continue; // war erlaubt drin, als die Regel kippte (Séparée um elf): Er darf bleiben und hinausgehen, nur nicht wieder hinein
      if (letztOk) { setzeGruppe(letztOk.x, letztOk.y); ziel = null; reise = null; ortNeu(); if (echt >= dichtAb) { dichtAb = echt + 2500; tuerZu(o, z); } }
      return;
    }
    if (G()?.frei(u.x, u.y)) letztOk = { x: Math.floor(u.x) + 0.5, y: Math.floor(u.y) + 0.5 };
  }
  // Was Figuren von sich aus tun, wenn die Gruppe in der Nähe ist: nah-Reaktionen (Sprechblase, Wirkung), Wachen, Plausch untereinander
  const blase = (fig, t, ms = 2800, ab = 0) => { if (!t) return; blasen = blasen.filter(b => b.fig !== fig || b.ab !== echt + ab); blasen.push({ fig, text: (t => (t.length > 60 ? `${t.slice(0, 59).trimEnd()}…` : t))(String(t)), ab: echt + ab, bis: echt + ab + ms }); if (blasen.length > 8) blasen.shift(); };
  function sprichtAn(fig, ruft, quelle, wirkung = null, { sek = 14, holen = true } = {}) {
    const u = fuehrer();
    anliegen = { fig, quelle, wirkung, ruft, bis: echt + sek * 1000 }; ruheBis = echt + 45_000;
    if (holen) { F.hole(W, fig, L, daneben(u), u.y + 0.2, u); geholt.push({ fig, bis: echt + sek * 1000 }); }
    fig.schaut = { x: u.x, bis: echt + sek * 1000 }; blase(fig, ruft, sek * 1000);
    if (blatt?.art === 'akt') { blatt = aktBlatt(); ui?.blatt(blatt); }
  }
  function anliegenAus() { anliegen = null; if (blatt?.art === 'akt') { blatt = aktBlatt(); ui?.blatt(blatt); } }
  function antworten() { // darauf eingehen
    const A = anliegen, k = A && kx({ f: A.quelle });
    if (!A) return;
    anliegen = null; blasen = blasen.filter(b => b.fig !== A.fig);
    K.wirke(A.wirkung, k); fertig(k); oeffneRede(A.quelle, {}, akt ? null : A.fig);
  }
  // Wer etwas auf dem Herzen hat (nebenbei) und nicht gerufen hat oder überhört wurde: Im Gespräch kann man danach fragen
  const sieheWache = (R, fig, p, k) => (R.figur ? fig.def.id === R.figur : arr(R.tags).some(t => fig.def.tags?.includes(t) || p?.e?.tags?.includes(t))) && (!R.orte || arr(R.orte).some(o => K.gilt({ ort: o }, k))) && K.gilt(R.wenn, k) && !(R.ausser && K.gilt(R.ausser, k));
  const herz = (fig, p, k) => wachenListe().find(R => R.nebenbei && R.folge?.rede && sieheWache(R, fig, p, k));
  const alsQuelle = (R, fig) => ({ id: fig.def.id, name: fig.def.name || R.name || '', gesicht: fig.def.gesicht, bild: fig.def.bild, rede: R.folge.rede, ohneMerk: true });
  let wachenL = null, wachenStand = -1;
  const wachenListe = () => { if (wachenStand !== K.REG.stand) { wachenStand = K.REG.stand; wachenL = [...K.REG.wachen.values()].sort((a, b) => !!a.nebenbei - !!b.nebenbei); } return wachenL; };
  // Wachen: Figuren mit Blick. Sieht eine den Trupp dort, wo er nicht sein darf, läuft die Frist; danach ist er erwischt. Geprüft wird jeder Trupp, auch wen man
  // gerade nicht steuert (takt, mit): Allein in der Küche fällt man genauso auf. um = die Figuren ringsum, ohne Angabe erst gesucht, wenn eine Regel gilt
  function wachSchritt(dt, um = null) { // → true: erwischt
    const u = fuehrer(), g = G(), s = S();
    const offen = !!blatt && blatt.art !== 'reise'; // ein Gespräch, das an einem Gesicht wartet, schützt in einer verbotenen Ecke nicht
    const liegt = akt && pose?.art === 'liegt'; // wer sich in einer verbotenen Ecke hinlegt oder dort einnickt, wird gefunden; alles andere tut man dort mit dem Personal zusammen
    if (!u || !W || Vf.jagt(ich.ids) || (akt && !liegt) || (offen && !hinten && blatt.art !== 'akt')) return false;
    // >>> ibiza:liegen  Warum: Zustände ändern, wie weit und wie schnell Wachen sehen (kern.js blickVon)
    const blick = K.blickVon(s);
    // <<<
    // nebenbei: true = will nur etwas fragen (Besitzer, Porträt): Wer die Gruppe gerade wegen etwas Ernstem ansieht, ist zuerst dran
    let ernst = false;
    for (const R of wachenListe()) {
      const st = wach.get(R.id) || wach.set(R.id, { t: 0, fig: null }).get(R.id);
      let sieht = null, wen = [];
      if ((offen || liegt || ich.tuer) && !R.abfuehren) continue; // auf ihn wartet schon etwas
      if (R.nebenbei && (hinten || anliegen || reise || echt < ruheBis || s.einmal[`ruf:${R.id}`] === L.tag)) continue; // jeder kommt damit höchstens einmal am Tag von sich aus
      if (echt >= (wachPause.get(R.id) || 0)) {
        const k = kx();
        if (!R.orte || arr(R.orte).some(o => K.gilt({ ort: o }, k))) wen = (R.nebenbei ? [s.wer] : K.ziele(k)).filter(p => K.als(s, p, () => K.gilt(R.wenn, k) && !(R.ausser && K.gilt(R.ausser, k)))); // jeder für sich: Der Kittel tarnt nur den, der ihn trägt
        if (wen.length) {
          um ||= F.sichtbar(W, L, karteId, { x0: u.x - 9, y0: u.y - 9, x1: u.x + 9, y1: u.y + 9 }, { n: 1 });
          sieht = um.find(({ fig, p }) => (R.figur ? fig.def.id === R.figur : arr(R.tags).some(t => fig.def.tags?.includes(t) || p.e?.tags?.includes(t))) && !(R.nebenbei && gebunden(fig)) && Math.hypot(p.x - u.x, p.y - u.y) <= R.r * blick && F.imBlick(fig, p, u.x, u.y) && F.sieht(g, p.x, p.y, u.x, u.y))?.fig || null;
        }
      }
      if (sieht && !R.nebenbei) ernst = true; else if (sieht && ernst) continue;
      if (sieht) { st.fig = sieht; st.t += dt; sieht.schaut = { x: u.x, bis: echt + 600 }; if (st.t >= R.frist * 1000 / blick) { st.t = 0; erwischt(R, sieht, wen); return true; } }
      else { st.t = Math.max(0, st.t - dt * 0.6); if (!st.t) st.fig = null; }
    }
    return false;
  }
  function umSchritt(dt) {
    const u = fuehrer();
    if (!u || !W) return;
    const um = F.sichtbar(W, L, karteId, { x0: u.x - 9, y0: u.y - 9, x1: u.x + 9, y1: u.y + 9 }, { n: 1 }), s = S();
    // nah: [{ wenn, r, sagt, einmal: 'tag' (Vorgabe) | 'immer' | 'besuch', wirkung }] an der Figur. Je Annäherung reagiert sie einmal: mit dem
    // ersten Eintrag, der gilt und noch nicht verbraucht ist.
    const da = new Set();
    for (const { fig, p } of um) {
      const d = Math.hypot(p.x - u.x, p.y - u.y), liste = fig.def.nah || [];
      if (!liste.length || d > Math.max(...liste.map(N => N.r ?? 3))) continue;
      const zuZweit = `besuch:${fig.def.id}`; // zwei von derselben Sorte (Security): einer fragt, nicht beide dasselbe
      da.add(fig.id); da.add(zuZweit);
      if (nahDa.has(fig.id) || (blatt && !unterwegs())) continue;
      for (const [i, N] of liste.entries()) {
        const merk = `nah:${fig.def.id}:${i}`;
        if (d > (N.r ?? 3) || (N.einmal === 'besuch' ? nahDa.has(zuZweit) : N.einmal === 'immer' ? s.einmal[merk] != null : s.einmal[merk] === L.tag)) continue;
        const k = kx({ f: fig.def, bei: p.e?.ort || null, tut: p.e?.tut || null }), wen = Kleider.gemeint(N.wenn, k), einer = wen.length < k.team.length && v.st.units.find(q => q.id === wen[0]); // einer: Es geht nicht alle an (Hut, Kittel, Sonnenbrand)
        if (!wen.length) continue;
        if (einer) k.fuer = wen;
        nahDa.add(fig.id);
        if (N.einmal === 'besuch') nahDa.add(zuZweit); else s.einmal[merk] = N.einmal === 'immer' ? 1e9 : L.tag;
        blase(fig, Kleider.anrede(fig.def, einer && einer !== u && K.rufname(einer.id), K.als(s, wen[0], () => text(N.sagt, k)))); fig.schaut = { x: (einer || u).x, bis: echt + 3000 };
        // kommt: sie kommt zur Gruppe (Katze, die bettelt) · flieht: sie läuft ein Stück weg (Gecko, Möwe); danach zurück in ihren Plan
        if (N.kommt && !fig.lokal) { F.hole(W, fig, L, u.x - 1.2, u.y + 0.4, u); geholt.push({ fig, bis: echt + (N.bleibt ?? 8) * 1000 }); }
        else if (N.flieht && !fig.lokal) { const l = d || 1, w = N.flieht === true ? 5 : +N.flieht; F.hole(W, fig, L, p.x + (p.x - u.x) / l * w, p.y + (p.y - u.y) / l * w); geholt.push({ fig, bis: echt + (N.bleibt ?? 8) * 1000 }); }
        K.als(s, wen[0], () => K.wirke(N.wirkung, k)); fertig(k, { nurMeld: true });
        break;
      }
    }
    for (const key of nahDa) if (!da.has(key)) nahDa.delete(key);
    for (const q of punkteJetzt()) if (q.p.start && !s.flags[`missionen-da-${q.p.start}`] && Math.hypot(q.x - u.x, q.y - u.y) < 7) s.flags[`missionen-da-${q.p.start}`] = true; // ibiza:missionen: entdeckt, steht ab jetzt auf der Übersichtskarte
    if (wachSchritt(dt, um)) return;
    // Plausch: Figuren, die beieinander stehen, reden miteinander (plausch: [['Zeile A', 'Zeile B', …], …] an der Figur)
    if (echt >= plauschAb && (!blatt || unterwegs()) && !blasen.some(b => b.bis > echt)) {
      plauschAb = echt + 7000 + rng() * 6000;
      const kand = um.filter(o => o.fig.def.plausch?.length && Math.hypot(o.p.x - u.x, o.p.y - u.y) < 8);
      const a = kand[Math.floor(rng() * kand.length)], weit = o => Math.hypot(o.p.x - a.p.x, o.p.y - a.p.y), rest = a ? um.filter(o => o.fig !== a.fig).sort((x, y) => weit(x) - weit(y)) : [];
      const mit = z => rest.find(o => (z.mit ? o.fig.def.id === z.mit : weit(o) < 3)); // mit: '<figur>' = nur mit genau dieser: Sonst antwortet, wer gerade am nächsten steht
      const k = a && kx({ f: a.fig.def, bei: a.p.e?.ort || null }), wahl = a ? a.fig.def.plausch.filter(z => mit(z) && (Array.isArray(z) || K.gilt(z.wenn, k))) : [];
      if (wahl.length) {
        const z = wahl[Math.floor(rng() * wahl.length)], b = mit(z);
        arr(z.zeilen || z).forEach((t, i) => blase(i % 2 ? b.fig : a.fig, t, 2400, i * 2300));
      }
    }
    // Ab und zu ruft einer der Statisten in der Nähe etwas herüber
    if (echt >= rufAb && (!blatt || unterwegs()) && !blasen.some(b => b.bis > echt)) {
      rufAb = echt + 14_000 + rng() * 14_000;
      const da = v.leute?.()?.nahe(u.x, u.y, 5) || [], q = da[Math.floor(rng() * da.length)];
      if (q) { v.leute().wach(q, q.art === 'liegt' ? 'auf' : 'redet', v.rt()); blase(q, Leute.ruf(q, L, rng), 2400); }
    }
  }
  const daneben = u => { const r = 1 + wir().length * 0.5; return [u.x - r, u.x + r].find(x => G()?.frei(Math.floor(x), Math.floor(u.y + 0.2))) ?? u.x - 1.3; }; // neben die ganze Reihe der Gesichter, sonst steht dahinter, wer etwas will
  function erwischt(R, fig, wen = []) {
    const u = fuehrer(), k = kx({ f: fig.def }), Fo = R.folge || {};
    wachPause.set(R.id, echt + R.pause * 1000);
    if (R.nebenbei) { // will nur etwas fragen: ruft, kommt her und wartet einen Augenblick
      S().einmal[`ruf:${R.id}`] = L.tag; K.wirke(Fo.ruf, k);
      return sprichtAn(fig, text(R.ruft, k) || 'Moment!', alsQuelle(R, fig), Fo.wirkung);
    }
    fliegtAuf(fig);
    if (hinten && R.abfuehren) { // allein erwischt: an die Rezeption, die anderen holen ihn dort ab (fortNeu)
      const wo = arr(R.orte).find(o => orte.has(o));
      K.wirke({ zaehle: ['erwischt', `wache:${R.id}`] }, k); K.wirke(Fo.wirkung, k); K.wirke(Fo.abgefuehrt, k);
      for (const q of wir()) Rez.setze(k, q.id, wo);
      blase(fig, text(R.ruft, k) || 'Halt!'); brichAb(); fertig(k);
      return sag(`Aufgefallen (${ORTE[wo].name}). Jetzt an der Rezeption: Gesicht antippen.`, 4800);
    }
    if (Fo.jagd) { K.wirke({ zaehle: `wache:${R.id}` }, k); K.wirke(Fo.wirkung, k); fertig(k); if (blatt) zeige(null); return Vf.start({ ruft: R.ruft, grund: R.name, ...Fo.jagd }, fig); } // keiner redet mehr: Er rennt
    if (akt) brichAb(); // er lag da
    F.hole(W, fig, L, daneben(u), u.y + 0.2, u); geholt.push({ fig, bis: echt + (Fo.rede ? 60_000 : 5000) });
    blase(fig, text(R.ruft, k) || 'Halt!'); ziel = null; if (reise) reiseAus(); setzeGruppe(u.x, u.y);
    K.wirke({ zaehle: ['erwischt', `wache:${R.id}`] }, k); // angesprochen (nebenbei) ist nicht erwischt
    anliegen = null;
    K.wirke(Fo.wirkung, k);
    fertig(k);
    if (Fo.rede) oeffneRede({ id: fig.def.id, name: fig.def.name || R.name || '', gesicht: fig.def.gesicht, bild: fig.def.bild, rede: Fo.rede, ohneMerk: true }, {}, fig);
    if (Fo.rede && blatt && wen.length < k.team.length) { blatt = { ...blatt, text: `${blatt.text} Gemeint: ${und(wen.map(K.rufname))}.` }; ui?.blatt(blatt); }
    if (Fo.rede) { if (hinten) sag(text(R.ruft, k) || 'Halt!', 3000); } // das Gespräch wartet an seinem Gesicht
    else sag(text(Fo.sagt, k) || 'Erwischt!', 3000);
    sichern();
  }
  // Geräuschkulisse des Orts: die erste Regel des kleinsten Orts, die gilt (orte: { 'xtra-time': { klang: { wenn, rauschen, musik } } })
  function kulisse() {
    const k = kx();
    let treffer = null;
    for (const o of [...orte].sort((a, b) => fl(ORTE[a]) - fl(ORTE[b]))) { for (const R of K.regelnFuer(o, false)) { treffer = R.klang.find(x => K.gilt(x.wenn, k)); if (treffer) break; } if (treffer) break; }
    const { wenn, ...daten } = treffer || {};
    kulKey = treffer ? JSON.stringify(daten) : '';
    env.kulisse?.(treffer ? daten : null); // js/audio.js merkt selbst, wenn sich nichts geändert hat
  }

  // ---------- Fahrzeuge (auch auf dem Wasser): einsteigen, fahren, aussteigen ----------
  const schwimmt = () => !!K.REG.fahrzeuge.get(S().in)?.schwimmt;
  const fzgWasser = () => K.REG.fahrzeuge.get(S().in)?.auf === 'wasser';
  function fzgOrt(id) { // wo das Fahrzeug heute steht: wo man es gelassen hat, sonst an seinem Platz
    const Fz = K.REG.fahrzeuge.get(id), m = S().fzg[id];
    if (m && (m.tag === L.tag || m.bis >= L.tag)) return m; // bis: bleibt so lange dort liegen (Golfwagen im Becken)
    return Fz ? stelle(Fz) : null;
  }
  function fahrzeugBlatt(id) {
    const Fz = K.REG.fahrzeuge.get(id), k = kx({ f: { id } });
    if (!Fz) return;
    const ok = K.gilt(Fz.wenn, k), z = Fz.kostet ? Object.entries(Fz.kostet).map(([d, n]) => (d === 'sats' ? `${n} Sats` : `${n} ${K.REG.dinge.get(d)?.name || d}`)).join(', ') : '';
    zeige({ art: 'fahrzeug', id, name: Fz.name, text: ok ? text(Fz.text, k) : text(Fz.sperre, k) || 'Gerade nicht.', ok, kostet: z, knopf: Fz.knopf || 'Einsteigen' });
  }
  function steigEin(id = blatt?.id, { hier = null } = {}) { // hier: true | { x, y }: da, wo die Gruppe steht (bzw. ins Wasser an dieser Stelle), ohne Preis und Bedingung
    const u0 = fuehrer(), Fz = K.REG.fahrzeuge.get(id), s = S(), k = kx({ f: { id } }), o = hier ? u0 && { karte: karteId, x: hier.x ?? u0.x, y: hier.y ?? u0.y } : fzgOrt(id), g = G();
    if (!Fz || !o || o.karte !== karteId || !v || s.in) return false;
    if (!hier && !K.gilt(Fz.wenn, k)) { sag(text(Fz.sperre, k) || 'Gerade nicht.'); return false; }
    if (!hier && Fz.kostet && !Object.entries(Fz.kostet).every(([d, n]) => (d === 'sats' ? (env.sats?.get?.() ?? 0) >= n : K.hat(s, d) >= n))) { sag(Fz.pleite || 'Das kannst du dir nicht leisten.'); return false; }
    if (!alleMit(() => steigEin(id, { hier }))) return false;
    for (const [d, n] of Object.entries((!hier && Fz.kostet) || {})) { if (d === 'sats') K.wirke({ sats: -n }, k); else K.nimm(s, d, n); }
    const f = F.naheFrei(g, o.x, o.y, 8, Fz.auf === 'wasser' ? g.wasser : Fz.auf === 'luft' ? () => true : g.frei); // ein Boot wird ins nächste Wasser geschoben
    if (blatt) zeige(null);
    loesePose(); pose = null; ziel = null;
    s.in = id;
    setzeGruppe(f[0] + 0.5, f[1] + 0.5); fahre();
    K.wirke(Fz.ein, k); K.wirke({ zaehle: `fzg:${id}` }, k); fertig(k); sichern();
    return true;
  }
  // unterwegs: auf dem Wasser sind nur Wasserfelder befahrbar (js/quest/engine.js st.walk)
  function fahre() { if (!v) return; walk0 ||= v.st.walk; v.st.walk = fzgWasser() ? new Set(['W']) : K.REG.fahrzeuge.get(S().in)?.auf === 'luft' ? { has: c => !v.st.mission.legend?.[c] } /* über alles hinweg, nur durch keine Tür */ : walk0; v.st.paths?.clear?.(); }
  function aussteigen(still = false, zu = null, weit = 3) {
    const s = S(), id = s.in, Fz = K.REG.fahrzeuge.get(id), u = fuehrer(), g = G();
    if (!id) return true;
    if (!u || !g) { s.in = null; return true; }
    if (Fz?.auf === 'luft') weit = 40; // landet auf dem nächsten freien Feld
    const f = F.naheFrei(g, zu?.x ?? u.x, zu?.y ?? u.y, weit);
    if (!g.frei(f[0], f[1]) || (weit < 9 && Math.hypot(f[0] + 0.5 - u.x, f[1] + 0.5 - u.y) > 4.3)) { if (!still) sag(Fz?.auf === 'wasser' ? 'Erst ans Ufer.' : 'Hier geht das nicht.'); if (!still) return false; }
    const k = kx({ f: { id } }), heim = Fz && stelle(Fz), daheim = heim && heim.karte === karteId && Math.hypot(heim.x - u.x, heim.y - u.y) < 5;
    if (daheim || Fz?.schwimmt || Fz?.weg) delete s.fzg[id]; /* weg: hinterher ist es verschwunden */ else s.fzg[id] = { tag: L.tag, karte: karteId, x: u.x, y: u.y };
    s.in = null;
    if (v) { v.st.walk = walk0 || v.st.walk; v.st.paths?.clear?.(); }
    if (g.frei(f[0], f[1])) setzeGruppe(f[0] + 0.5, f[1] + 0.5);
    if (!still) { K.wirke(Fz?.aus, k); if (daheim) K.wirke(Fz?.zurueck, k); fertig(k); sichern(); }
    return true;
  }

  // ---------- Punkte: antippbare Stellen (aus Paketdaten, Startpunkten der Missionen, Plätzen zum Reservieren, Fahrzeugen) ----------
  function allePunkte() {
    if (punkte && punkteStand === K.REG.stand) return punkte;
    const out = [], stelleP = p => {
      const O = ORTE[p.ort];
      if (p.at) return { karte: p.karte || O?.map || 'out', orte: (Array.isArray(p.at[0]) ? p.at : [p.at]).map(a => [a[0] + 0.5, a[1] + 0.5]) };
      const s = F.stelleVon(p, ORTE);
      return s && { ...s, orte: [[s.x, s.y]] };
    };
    for (const p of K.REG.punkte.values()) {
      // jede: true = an jeder Stelle dieser Art am Ort ein Punkt (jede Minibar, jeder Bildschirm, jede Buffetstation)
      if (p.jede && ORTE[p.ort]) K.stellen(p.ort, p.platz, p.was).forEach((sp, i) => out.push({ ...p, ...(p.platz === 'bildschirm' && F.schirmAn(sp)), id: `${p.id}#${i}`, basis: p.id, nr: i, karte: ORTE[p.ort].map, orte: [[sp[0], sp[1]]] }));
      else if (typeof p.ort === 'string' && p.ort[0] === '@') out.push({ ...p, lose: true, karte: null, orte: [[0, 0]] }); // Ort aus einem Merker ('@zimmer'): erst zur Laufzeit bekannt
      else { const s = stelleP(p); if (s) out.push({ ...p, ...s }); }
    }
    for (const st of K.REG.starts.values()) { if (st.figur) continue; const s = stelleP(st); if (s) out.push({ id: `start:${st.id}`, start: st.id, name: st.name, zeichen: 'ausruf', wenn: [st.zeige, { nicht: { flag: 'ankunft-schritt' } }].filter(Boolean) /* erst ankommen: sonst öffnet sich an der Rezeption eine Mission statt des Eincheckens */, tun: { mission: st.id }, ...s }); }
    for (const A of K.REG.aktivitaeten.values()) if (A.form === 'platz' && ORTE[A.ort]) K.stellen(A.ort, A.platz).forEach((sp, i) => { out.push({ id: `platz:${A.id}:${i}`, paket: A.paket, name: A.name, zeichen: 'tuch', klein: true, wenn: A.zeige, tun: { platz: [A.id, i] }, karte: ORTE[A.ort].map, orte: [[sp[0], sp[1]]] }); });
    // >>> ibiza:fahrt  Warum: Ein geklauter Golfwagen braucht mehr als „Einsteigen“ (kurzschließen, hupen, zurückgeben) und muss in der Jagd erreichbar sein: Fahrzeuge dürfen tun (wie am Punkt; dann ist auch das eigene unter der Gruppe antippbar) und jagd: true haben. Gehört dazu, aber je in einer fremden Zeile: punktStelle und male (das eigene Fahrzeug), Vf.verdeckt, AUFTRAG.jagd (false)
    for (const Fz of K.REG.fahrzeuge.values()) out.push({ id: `fzg:${Fz.id}`, name: Fz.name, fzg: Fz.id, ohneZeichen: true, wenn: Fz.zeige, tun: Fz.tun || { fahrzeug: Fz.id }, bord: !!Fz.tun, jagd: Fz.jagd, reich: Fz.reich, karte: null, orte: [[0, 0]] });
    // <<<
    punkteStand = K.REG.stand; startFig = new Set([...K.REG.starts.values()].map(s => s.figur).filter(Boolean));
    jeKarte = new Map(); for (const p of out) { const key = p.fzg || p.lose ? '*' : p.karte; (jeKarte.get(key) || jeKarte.set(key, []).get(key)).push(p); }
    return (punkte = out);
  }
  // sichtbare Punkte dieser Karte mit ihrer Stelle von heute (wechselt: true = jeden Urlaubstag eine andere aus at); dazu, was Figuren hingelegt haben
  // Draußen sind es Tausende (jede Liege in jedem Zustand): Geprüft wird nur, was im Bild oder nah an der Gruppe ist, einmal je Sekunde
  function punktStelle(p, s) {
    if (p.fzg) { if (s.in === p.fzg) { const u = p.bord && fuehrer(); return u ? [u.x, u.y] : null; } const z = fzgOrt(p.fzg); return z && z.karte === karteId ? [z.x, z.y] : null; }
    if (p.lose) { const z = stelle(p); return z && z.karte === karteId ? [z.x, z.y] : null; }
    return p.karte !== karteId ? null : p.orte.length > 1 && p.wechselt ? p.orte[Math.floor(K.rnd(L.tag, K.hashStr(p.id)) * p.orte.length)] : p.orte[0];
  }
  function punktDa(p, o, k) { k.f = p; if (!K.gilt(p.wenn, k)) return null; const st = p.tun?.platz && p.paket ? K.platzStand(p.tun.platz[0], p.tun.platz[1], k) : null; return st?.wer === 'gemalt' ? null : { p, x: o[0], y: o[1], st }; } // liegt ein Statist darauf, ist es keine Stelle
  // Ein Durchgang kostet auf dem Handy eine Viertelsekunde: Er läuft in Häppchen (feste Zahl je Bild, keine Uhr: Tests laufen immer
  // gleich), bis dahin gilt die letzte Liste. In einem Zug läuft er, wenn sofort frisch gebraucht wird (sichtAb = 0: Ortswechsel, etwas getan) und nach Zeitsprüngen.
  let pruefer = null, pruefBild = -1, gefragt = 0, pruefStand = null;
  function* pruefePunkte() {
    const k = kx(), s = S(), u = fuehrer(), B = bildRect, RAND = 8, nah = 14, out = [];
    const x0 = Math.min(B?.x0 ?? 0, u?.x - nah || 0) - RAND, x1 = Math.max(B?.x1 ?? 1e3, u?.x + nah || 0) + RAND, y0 = Math.min(B?.y0 ?? 0, u?.y - nah || 0) - RAND, y1 = Math.max(B?.y1 ?? 1e3, u?.y + nah || 0) + RAND;
    allePunkte();
    for (const l of [jeKarte.get(karteId), jeKarte.get('*')]) for (const p of l || []) {
      const o = punktStelle(p, s);
      if (!o || o[0] < x0 || o[0] > x1 || o[1] < y0 || o[1] > y1) continue;
      const q = punktDa(p, o, k);
      if (q) out.push(q);
      yield;
    }
    return out;
  }
  const meineNeu = () => { meine = new Set(Object.entries(S().plaetze).filter(([, bis]) => bis > L.ms).map(([key]) => { const [o, pl, i] = key.split(':'), p = ORTE[o]?.map === karteId ? K.stellen(o, pl)[+i] : null; return p ? `${p[0]},${p[1]}` : ''; })); };
  function punkteJetzt() {
    const pruefZuletzt = gefragt; gefragt = echt;
    if (echt < sichtAb || (sichtAb && echt === pruefBild)) return sichtP;
    const ganz = !sichtAb || echt - pruefZuletzt > 400; if (ganz || pruefStand !== S()) pruefer = null; pruefStand = S(); // neu geladen: Ein angefangener Durchgang hielte noch den alten Spielstand
    pruefer ||= pruefePunkte(); pruefBild = echt;
    let r, n = ganz ? Infinity : 30;
    do r = pruefer.next(); while (!r.done && --n > 0);
    if (!r.done) return sichtP;
    pruefer = null; sichtP = r.value; const s = S();
    if (W) for (const a of F.ablagen(W, L, karteId)) if (s.einmal[`ab:${a.id}`] !== L.tag) sichtP.push({ p: { id: `ablage:${a.id}`, name: a.name || 'Handtuch', ablage: a, ohneZeichen: true, klein: true, passiv: !(a.nimm || a.rede), rede: a.rede, tun: a.nimm ? { nimm: a } : null }, x: a.x, y: a.y });
    meineNeu();
    sichtAb = echt + 1000;
    return sichtP;
  }

  // ---------- Blätter: Gespräch, Karte, Tasche, Tagebuch, Album, Aktivität, Mission, Platz, Fahrzeug ----------
  const aktBlatt = () => { const A = K.REG.aktivitaeten.get(akt.id); return { art: 'akt', id: akt.id, form: A.quer ? 'fahrt' : akt.form, ab: A.abKnopf /* statt „Abbrechen“ */, name: A.name, text: A.text || '', k: 0, vor: akt.form === 'anstehen', schnell: !!akt.schnell, schau: !!akt.bis, anruf: anliegen ? { name: anliegen.quelle.name, text: anliegen.ruft } : null, ...(akt.nick && { ...schlafBlatt(kx(), akt), nick: true }) }; };
  const unterwegs = () => blatt?.art === 'reise' || (blatt?.art === 'akt' && blatt.form === 'weg'); // etwas wird gerade irgendwohin gebracht: Man läuft und spricht weiter
  const zeige = b => {
    const zu = !b;
    if (warten && b?.art !== 'wartet' && !warten.schlange) wartenAus();
    if (zu) abtritt();
    if (zu && akt) b = aktBlatt(); // solange etwas läuft, bleibt sein Blatt mit „Abbrechen“ (auch nach einem Gespräch und hinter jeder Tür)
    blatt = b; ui?.blatt(b);
    if (zu) { ruheBis = Math.max(ruheBis, echt + 5000); loesePose('blatt'); if (gehalten) { if (W) F.lasse(W, gehalten, L); geholt = geholt.filter(x => x.fig !== gehalten); gehalten = null; } }
  };
  const zu = () => { if (blatt) { zeige(null); sichern(); } };
  function oeffneRede(quelle, extra = {}, fig = null) {
    const k = kx({ f: quelle, ...extra }), n = quelle.rede?.length ? K.rede(quelle, k) : null, st = [...K.REG.starts.values()].filter(s => s.figur && s.figur === quelle.id && K.missionOffen(s.id, k).ok);
    fertig(k);
    if (fig && W) { const u = fuehrer(); if (gehalten && gehalten !== fig) F.lasse(W, gehalten, L); if (!fig.lokal) F.halte(W, fig, L, u); else if (u) fig.lokal.zu ||= { x: u.x, y: u.y }; gehalten = fig; } // sie bleibt stehen, solange man mit ihr spricht
    blatt = { art: 'rede', name: quelle.name || '', gesicht: quelle.gesicht || null, bild: quelle.bild || null, text: n?.sagt || extra.tut || quelle.text || '…', knoten: n, extra,
      wahl: ordne([...(n?.wahl || []), ...st.map(s => ({ mission: s.id, text: `Mission: ${s.name}` }))]) };
    ui?.blatt(blatt);
  }
  // Verabschieden steht immer unten: Was andere Pakete an ein Gespräch hängen (Trinkgeld, Tipps), stand sonst unter „Nichts, danke.“
  const TSCHUESS = /^(nichts(, danke)?|danke|bis später|schon gut|später|weiter(gehen)?|doch nichts?|noch nicht|lieber nicht|schönen tag|auflegen|zumachen)\.?$/i;
  // Was geht, steht oben; was gerade nicht geht, darunter (die Zeile, die jemanden herbeiruft, bleibt an ihrem Platz)
  const ordne = l => { const r = o => (o.geht || TSCHUESS.test(o.text) ? 2 : o.aus && !o.ruf ? 1 : 0); return [...l].sort((a, b) => r(a) - r(b)); };
  function waehle(i) {
    const b = blatt, o = b?.wahl?.[i];
    if (!o || b.art !== 'rede') return;
    if (o.mission) return missionBlatt(o.mission);
    if (o.herz) { const k = kx({ f: o.fig.def }); K.wirke(o.herz.folge.wirkung, k); fertig(k); return oeffneRede(alsQuelle(o.herz, o.fig), {}, o.fig); }
    if (o.stelle) { zeige(null); return gehZu(o.stelle); }
    if (o.ruf) return rufe(o.ruf);
    if (o.aus) return sag(o.grund || 'Geht gerade nicht.');
    const k = kx({ f: b.knoten.quelle, ...b.extra }), r = K.waehle(b.knoten, o.i, k);
    fertig(k);
    if (blatt !== b) { if (r.sagt && (reise || warten)) sag(r.sagt, 3600); return; } // die Wirkung hat woandershin geführt (versetzt, schläft, unterwegs)
    if (!r.ok) return sag(r.sagt || 'Geht gerade nicht.');
    if (landung && r.sagt && !r.weiter && env.ui) { zeige(null); return durchsage(r.sagt, 4200); } // es geht auf eine andere Karte: Das Blatt wäre gleich weg, die Antwort steht drüben
    const t = [r.sagt, r.weiter?.sagt].filter(Boolean).join(' ');
    if (!t && !r.weiter) { zu(); return r.tun && tun(r.tun, b.knoten.quelle); }
    blatt = { ...b, text: t, knoten: r.weiter || b.knoten, wahl: ordne(r.weiter?.wahl || []), dann: r.tun || null }; ui?.blatt(blatt);
  }
  function weiter() { const b = blatt; zu(); if (b?.dann) tun(b.dann, b.knoten?.quelle); }
  function oeffneKarte(id, sagt = '', um = null) {
    const m = K.karte(id, kx());
    if (!m) return;
    if (!m.ok) return m.zugang?.art ? tuerZu(m.K.ort, m.zugang) : sag(m.grund);
    const an = m.K.isst, u0 = um || fuehrer(); // isst: { ort, platz } = Die Karte gehört zur Theke, gegessen wird an diesen Plätzen, sobald einer in der Nähe ist
    if (an) { if (u0 && pose?.fuer !== 'blatt' && K.stellen(an.ort, an.platz).some(p => Math.hypot(p[0] - u0.x, p[1] - u0.y) < 5)) poseAus({ haltung: 'sitzt', ...an }, um, 'blatt'); }
    else if ((m.K.platz || m.K.haltung) && !(pose?.fuer === 'blatt')) poseAus(m.K, um, 'blatt'); // am Tresen, am Tisch: Die Gruppe sitzt (an den freien Plätzen neben der Stelle), solange die Karte offen ist
    blatt = { art: 'karte', id, name: m.K.name, text: sagt || m.K.text || '', ruf: m.ruf, trinkgeld: !!m.K.ruf && (m.K.trinkgeld?.text || true), posten: m.posten.map(q => ({ id: q.p.id, name: q.p.name, text: q.p.text || '', bild: q.p.bild || null, sats: q.sats, euro: q.euro, nimmt: q.nimmt, rechnung: q.rechnung, aus: q.aus, grund: q.grund, neu: q.neu })) };
    ui?.blatt(blatt);
  }
  function bestelle(pid) {
    if (blatt?.art !== 'karte' || warte) return;
    const b = K.bestelle(blatt.id, pid, kx()), Ka = K.REG.karten.get(blatt.id);
    if (!b.ok) return sag(b.grund);
    warte = { id: blatt.id, pid, wer: trupps.length > 1 ? wir().map(u => u.id) : null /* getrennt bestellt: Kommen die anderen vor dem Kellner dazu, trinkt trotzdem, wer bestellt hat */, von: L.ms, bis: L.ms + b.warteMs /* auf der Uhr der Welt: Vergeht die Zeit schneller, kommt auch der Kellner eher */, bringt: Ka.bringt ? komm(Ka.bringt) : null }; // bringt: ['kellner'] = jemand kommt mit der Bestellung an den Platz
    blatt = { art: 'warte', name: blatt.name, text: Ka.warteText || 'Kommt sofort. Also gleich. Also bald.', von: warte.von, bis: warte.bis }; ui?.blatt(blatt);
  }
  function serviert() {
    const w = warte, da = w.wer && wir().map(u => u.id).filter(id => w.wer.includes(id)), k = kx(da?.length ? { team: da, wer: da[0] } : {});
    warte = null;
    const r = K.serviere(w.id, w.pid, k);
    if (r.ok && w.id === 'familie-reiseapotheke') heile(kx(), 'apotheke');
    fertig(k);
    if (w.bringt) geholt = geholt.map(x => (x.fig === w.bringt ? { ...x, bis: echt + 1200 } : x));
    if (blatt?.art === 'warte') { if (r.ok && !K.karte(w.id, kx()).ok) { zeige(null); sag(r.sagt, 3600); } /* inzwischen ist zu: Es war die letzte Bestellung */ else oeffneKarte(w.id, r.ok ? r.sagt : r.grund); }
    sichern();
  }
  // ---------- Hinkommen: auf dem Hotelplan antippen, zu Fuß im Zeitraffer oder mit dem Bummelzug ----------
  // Die Gruppe läuft ihren Weg wirklich ab (auch durch Türen), nur schneller. Die eigene Uhr läuft im selben Verhältnis mit: Der Weg kostet so viel
  // Urlaubszeit wie zu Fuß, aber nicht so viel echte.
  const REISE = { fuss: { tempo: 13, uhr: 4 }, zug: { tempo: 9, uhr: 2 } };
  // Karten ohne Tür nach draußen (Stadt, Dach, Tunnel, Meer und ihre Räume) hängen nicht am Türnetz: Dorthin und von dort führt kein Fußweg. Statt eines Wegs
  // sagt die Zielkarte, womit man hinkommt (welt.hin), und die eigene, wie es zurückgeht (welt.zurueck); Räume fragen die Karte vor ihrer Tür.
  // Die Hauptkarte einer zweiten Welt (weltDef().haupt) zeigt immer ihren eigenen Plan, auch ohne diese Angaben.
  const inselId = id => { for (let k = id, n = 0; k && n < 6; n++) { const w = env.karten[k]?.welt; if (w?.hin || w?.zurueck || k === K.weltDef().haupt) return k; k = F.heimTuer(env.karten, k)?.karte; } return null; };
  const insel = id => env.karten[inselId(id)]?.welt || null;
  const tuerAuf = (R, karte) => { for (let k = karte, n = 0; k && n < 6; n++) { const h = F.heimTuer(env.karten, k); if (!h) return null; if (h.karte === R) return h; k = h.karte; } return null; }; // die Tür auf Karte R, hinter der diese Karte liegt (auch über Zwischenräume)
  const zielHier = id => inselId(K.ortDaten(id)?.map) === inselId(karteId); // das Ziel der goldenen Spur liegt dort, wo die Gruppe ist (Hotel oder dieselbe Karte ohne Tür nach draußen)
  const keinWeg = zu => { const a = insel(karteId), b = zu ? insel(zu) : null; return (b && b !== a && b.hin) || (a && a !== b && a.zurueck) || 'Da kommt man von hier nicht hin.'; };
  // Zweite Welt: Eine Karte steht für viele Räume (18 Toiletten). Durch welche Tür kam die Gruppe? Dorthin geht es zurück, auch nach dem Neuladen und auf dem Weg anderswohin
  const kam = (zu, t) => { if (t && W?.N.kanten[zu]?.some(e => e.her)) S().her = { zu, karte: t.karte, x: t.x, y: t.y }; };
  const herVon = id => { const h = S().her; return h?.zu === id ? { karte: h.karte, x: h.x, y: h.y } : null; };
  function reiseZiel(ort) {
    const Or = K.ortDaten(ort), g = Or && W.N.G[Or.map];
    if (!g) return null;
    if (Or.map === ort) { const e = W.N.kanten[K.weltDef().haupt || 'out']?.find(q => q.zu === ort) || Object.values(W.N.kanten).flat().find(q => q.zu === ort); return e ? { karte: ort, x: e.zx + 0.5, y: e.zy + 0.5 } : null; } // ein ganzer Raum: gleich hinter seiner Tür
    const P = [Or.kind === 'buffet' ? Or.spots?.buffet?.filter(q => q[2] === 'plates') : null, ...['theke', 'treff', 'einstieg'].map(q => Or.spots?.[q])].find(q => q?.length); // zu den Tellern, vor den Tresen, zum Treffpunkt, an den Beckenrand
    if (P) { const q = P[P.length >> 1], f = F.naheFrei(g, q[0], q[1], 5); if (g.frei(f[0], f[1])) return { karte: Or.map, x: f[0] + 0.5, y: f[1] + 0.5 }; }
    const [x0, y0, x1, y1] = Or.rect, mx = (x0 + x1 + 1) / 2, my = (y0 + y1 + 1) / 2;
    let best = null; // das begehbare Feld, das der Mitte am nächsten ist (die Mitte eines Pools ist Wasser)
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g.frei(x, y)) { const d = Math.hypot(x + 0.5 - mx, y + 0.5 - my); if (!best || d < best.d) best = { d, x: x + 0.5, y: y + 0.5 }; }
    return best && { karte: Or.map, x: best.x, y: best.y };
  }
  function reiseNach(v0, x = {}) {
    if (mitten()) return null;
    const u = fuehrer(), roh = typeof v0 === 'string' ? { ort: v0 } : v0, ort = K.ortRef(roh?.ort, kx()), H = roh?.art === 'zug' && Wege.HALTE.find(h => h.id === roh.halt);
    if (!u || !W || gejagt()) return false;
    if (S().in && !aussteigen(false)) return false;
    const z = roh?.at ? { karte: karteId, ...roh.at } : H ? { karte: 'out', x: H.at[0] + 0.5, y: H.at[1] + 0.5 } : reiseZiel(ort), legs = z ? F.reiseweg(W, { karte: karteId, x: u.x, y: u.y, tuer: herVon(karteId) }, z) : [];
    if (!legs.length) { sag(keinWeg(z?.karte ?? ORTE[ort]?.map), 4200); return false; }
    if (blatt) zeige(null);
    loesePose(); pose = null; ziel = null;
    reise = { ort, art: roh.art || 'fuss', name: roh.name || H?.name || Wege.nameVon(ort, S()), legs, i: 0, s: 0, dann: x.dann || null, spur: [], gezeigt: 0 };
    if (S().flags['ziel-ort'] === ort) delete S().flags['ziel-ort'];
    if (!akt) { blatt = { art: 'reise', name: reise.name, zug: reise.art === 'zug' }; ui?.blatt(blatt); }
    return true;
  }
  // Zu einem Programmpunkt oder Gerücht: genau dorthin, wo man mitmachen kann (der Punkt des Ereignisses, das Zeichen der Mission), sonst zum Ort
  function reiseZum(id, ort) {
    const k = kx(), p = allePunkte().find(q => (q.start === id && !q.lose) || arr(q.wenn?.ereignis).includes(id) && Zei.jetztLos(q) && ['wetter', 'nicht'].every(x => !q.wenn[x] || K.gilt({ [x]: q.wenn[x] }, k)));
    return reiseNach(p ? { ort, at: begehbar({ karte: p.karte, x: p.orte[0][0], y: p.orte[0][1] }) } : ort);
  }
  function reiseAus(t = '') { if (!reise) return; reise = null; if (blatt?.art === 'reise') zeige(null); if (t) sag(t, 1800); sichern(); }
  function reiseSchritt(dt) {
    const R = reise, leg = R.legs[R.i], T = REISE[R.art], us = wir();
    if (!us.length || R.halt || leg.karte !== karteId) return; // die nächste Karte lädt noch
    const w = F.wegVon(W, leg);
    R.s = Math.min(w.len, R.s + T.tempo / (hinten ? T.uhr : 1) * (R.ruf ? 1.7 : 1) /* wer gerufen wird, beeilt sich */ * ( /* wer nicht gesteuert wird, geht im Schritt: Die Uhr läuft für ihn nicht schneller */ R.art === 'fuss' ? Math.max(0.5, Math.min(1.3, wahr?.tempo ?? 1)) : 1) * dt / 1000); // wer hinkt, hinkt auch hier
    us.forEach((q, i) => { const [x, y] = F.aufWeg(w, Math.max(0, R.s - i * (R.art === 'zug' ? 1.7 : 1.05)) / w.len); q.x = x; q.y = y; q.path = []; q.goal = null; q.intent = null; }); // im Gänsemarsch
    if (R.art === 'zug' && R.s - R.gezeigt > 16) { // der Fahrer erklärt, woran man vorbeikommt; ab dann steht es auf dem Plan
      R.gezeigt = R.s;
      const s = S(), u = us[0], P = Wege.PLAN.find(q => { const p = !Wege.kennt(s, q.ort) && Wege.planStelle(q.ort, s, tueren); return p && Math.hypot(p.x - u.x, p.y - u.y) < 13; });
      if (P) { s.kennt.push(P.ort); effekt({ art: 'ruft', gruppe: true, text: [`Links: ${P.name}.`, `Rechts: ${P.name}. Bitte winken.`, `${P.name}. War ich nie drin.`, `Und das da ist ${P.name}.`][Math.floor(rng() * 4)], ms: 2200 }); }
    }
    if (R.s < w.len) return;
    R.i++; R.s = 0;
    const n = R.legs[R.i];
    if (!n) {
      const { dann, art, ort } = R; reise = null;
      if (blatt?.art === 'reise') zeige(null);
      if (art === 'zug') { const k = kx(); K.wirke({ erholung: 5, laune: 3, zaehle: 'bummelzug' }, k); fertig(k); }
      if (ort) Wege.lerne(S(), [ort]);
      ortNeu(); sichern(); dann?.();
    } else {
      if (n.karte !== 'out' && !K.zugang(n.karte, kx()).ok) { reise = null; if (blatt?.art === 'reise') zeige(null); return void darfDurch(n.karte); }
      if (n.karte !== 'out' && schlangeFragt(n.karte)) { reise = null; return; }
      const los = () => { reise = R; R.halt = false; landung = S().ort = { karte: n.karte, x: n.x0, y: n.y0 }; kam(n.karte, { karte: leg.karte, x: leg.x1, y: leg.y1 }); env.persist?.(); env.versetze?.(landung); };
      if (hinten) { R.halt = true; ich.tuer = () => { reise = null; if (blatt?.art === 'reise') zeige(null); if (alleMit(los)) los(); }; return sag('steht an der Tür und wartet auf euch.', 3000); }
      if (trupps.length > 1) { reise = null; if (blatt?.art === 'reise') zeige(null); if (!alleMit(los)) return; }
      los();
    }
  }
  // ---------- Warten: die eigene Uhr läuft schneller, die Welt mit ihr ----------
  // Dasselbe Mittel wie beim Schlafen (stand.vor): Wer wartet, ist der gemeinsamen Uhr danach voraus, bis er Pause macht.
  const SITZE = { liege: 'liegt', tagesbett: 'liegt', bett: 'liegt', handtuch: 'liegt', sitz: 'sitzt', bank: 'sitzt', theke: 'sitzt' };
  function sitzplatz(r) {
    const u = fuehrer(), mein = S().flags.zimmer, k0 = kx();
    let best = null;
    for (const [o, Or] of Object.entries(ORTE)) if (u && Or.map === karteId && (Or.kind !== 'zimmer' || o === mein)) for (const [art, haltung] of Object.entries(SITZE)) for (const p of Or.spots?.[art] || []) {
      const d = Math.hypot(p[0] - u.x, p[1] - u.y);
      if (d < r && (!best || d < best.d) && !K.istGemalt(o, p, k0) && !besetztVon(o, p) && !vonUns(p) && !K.vomAnderen(o, p, k0)) best = { ort: o, art, haltung, x: p[0], y: p[1], d };
    }
    return best;
  }
  // min = Urlaubsminute, bis zu der gewartet wird. suche: true = nur im Sitzen (Bank, Liege, Tresen); steht nichts in der Nähe, geht die Gruppe erst hin
  function warteBis(min, { suche = false } = {}) {
    if (hinten || gejagt()) return false; // die Uhr läuft für alle: schneller nur, wenn der Gesteuerte wartet
    min = Math.min(min, K.TAG1 - 5);
    if (!(min > L.min + 0.5) || !v || akt) { if (akt) sag('Eins nach dem anderen.'); return false; }
    const p = pose ? null : sitzplatz(7);
    if (!pose && !p && suche) {
      const b = sitzplatz(70);
      if (!b) { sag(K.weltWort('kein-warteort', 'Zum Warten fehlt ein Platz: Bank, Liege oder Tresen.'), 3000); return false; }
      const f = F.naheFrei(G(), b.x, b.y); return reiseNach({ at: { x: f[0] + 0.5, y: f[1] + 0.5 }, name: 'nächster Sitzplatz' }, { dann: () => warteBis(min) });
    }
    if (blatt) zeige(null);
    if (p) { const n = wir().length; setzePose(p.haltung, [{ x: p.x, y: p.y }, ...freiePlaetze(p.ort, p.art, n, p).filter(q => q.d > 0.01)].slice(0, n), 'warten'); }
    warten = { von: L.ms, bis: L.ms + (min - L.min) * K.MIN_MS, f: Wege.WARTE_TEMPO };
    blatt = { art: 'wartet', name: 'Warten', text: ['Man sieht den Schatten beim Wandern zu.', 'Nichts tun. Dafür seid ihr hier.', 'Die anderen haben es eilig. Ihr nicht.', 'Ihr sitzt. Der Rest bewegt sich.'][Math.floor(rng() * 4)], bis: K.hhmm(min) }; ui?.blatt(blatt);
    return true;
  }
  function wartenAus(t = '') { if (!warten) return; const s0 = warten.schlange; warten = null; if (!s0) { loesePose('warten'); if (blatt?.art === 'wartet') zeige(null); sichern(); } if (t) sag(t, 3000); }
  // In der Schlange passiert etwas: Vordrängler, Gespräche, Gelegenheiten (vorfaelle der Pakete), höchstens dreimal je Anstehen
  function vorfall() {
    const k = kx(), N = F.nachbarn(W, L), l = K.REG.vorfaelle.filter(x => { const f = N[x.wer || 'vor']?.def; return f && (x.figur ? x.figur === f.id : x.name || !Zei.benannt(f)) && akt.vorne >= (x.ab ?? 1); }).filter(x => S().einmal[`vf:${x.id}`] !== L.tag && (!x.schlange || arr(x.schlange).includes(akt.schlange)) && K.gilt(x.wenn, k)), x = l[Math.floor(rng() * l.length)];
    if (!x) return;
    vorfaelle++; S().einmal[`vf:${x.id}`] = L.tag;
    if (warten?.schlange) warten = null;
    const fig = N[x.wer || 'vor'], d = fig.def;
    sprichtAn(fig, x.ruft || x.sagt.match(/„([^“]+)“/)?.[1] || 'Ähm …', { id: d.id, name: x.name || d.name || (x.wer === 'hinter' ? 'Der hinter euch' : 'Der vor euch'), gesicht: d.gesicht, bild: d.bild, ohneMerk: true, rede: [{ sagt: x.sagt, wahl: x.wahl }] }, null, { sek: 10, holen: false });
  }
  // ---------- Blätter der Orientierung ----------
  const artJetzt = p => { const a = Zei.artVon(p); return a !== 'mission' || !p.start ? a : S().missionen[p.start]?.done ? 'erledigt' : K.missionOffen(p.start, kx()).ok ? a : 'spaeter'; }; // dasselbe Schild wie auf der Karte: „!“, „?“ oder Stern
  const icon = q => (q.fig ? { gesicht: q.fig.def.gesicht || null, bild: q.fig.def.bild || null, look: q.fig.def.gesicht || q.fig.def.bild ? null : F.lookVon(q.fig, null) } : { art: artJetzt(q.p) });
  function waehlbar(l, name, t) { // Auswahl aus Leuten und Stellen: Antippen geht hin
    blatt = { art: 'rede', auswahl: true, name, text: t, wahl: l.map(q => { const A = !q.fig && Zei.ARTEN[artJetzt(q.p)], ok = q.fig || Zei.geht(q.p, kx({ f: q.p })); return { text: (q.fig ? q.fig.def.name : Zei.artVon(q.p) === 'geheim' ? 'Etwas glitzert' : q.p.name) || 'Jemand', klein: q.fig ? '' : `${A.wort}${ok ? '' : ', gerade nicht'}${q.weit ? ` · ${Math.round(q.d * 1.2)} m weiter` : ''}`, icon: icon(q), stelle: q }; }) };
    ui?.blatt(blatt);
  }
  function umschauen() { // Wer und was ist hier? Bekannte zuerst, dann die nächsten Stellen, dann ein paar Fremde
    const u = fuehrer(), da = new Set(), leute = [], sachen = [];
    if (!u || !W) return;
    for (const { fig, p } of F.sichtbar(W, L, karteId, { x0: u.x - 7, y0: u.y - 7, x1: u.x + 7, y1: u.y + 7 }, { n: 2 })) if (fig.def.name && redet(fig)) leute.push({ fig, x: p.x, y: p.y, d: Math.hypot(p.x - u.x, p.y - u.y) + (Zei.benannt(fig.def) ? 0 : 20) });
    for (const q of punkteJetzt()) { const d = Math.hypot(q.x - u.x, q.y - u.y), geheim = Zei.artVon(q.p) === 'geheim'; if (!q.p.passiv && !q.p.ablage && !(q.st && q.st.wer) && q.p.name && d < (geheim ? Zei.GLITZER : Zei.jetztLos(q.p) ? 30 : 7)) sachen.push({ p: q.p, x: q.x, y: q.y, d: Zei.jetztLos(q.p) ? 0 : d + (Zei.heimlich(q.p) ? 4 : 0) }); }
    const nimm = (l, n) => l.sort((a, b) => a.d - b.d).filter(q => { const id = q.fig ? q.fig.def.name : q.p.tun?.platz ? 'platz' : q.p.name; return !da.has(id) && da.add(id); }).slice(0, n), l = [...nimm(leute.filter(q => Zei.benannt(q.fig.def)), 5), ...nimm(sachen, 7), ...nimm(leute.filter(q => !Zei.benannt(q.fig.def)), 3)];
    // Drinnen auch, was weiter hinten wartet (Teller, Buffet, Tresen): Vom Eingang aus sieht man es sonst nicht
    if (!K.aussen(karteId)) { const k = kx(), weit = []; for (const p of jeKarte.get(karteId) || []) if (!p.passiv && !p.ohneZeichen && p.name && Zei.WEITER.has(Zei.artVon(p))) { const o = punktStelle(p, S()), d = o && Math.hypot(o[0] - u.x, o[1] - u.y); if (o && d >= 7 && punktDa(p, o, k)) weit.push({ p, x: o[0], y: o[1], d, weit: true }); } l.push(...nimm(weit, 9)); }
    if (!l.length) return sag('Hier ist gerade niemand. Auch mal schön.');
    waehlbar(l, 'Umschauen', ortName ? `${ortName}. Antippen geht hin.` : 'Antippen geht hin.');
  }
  function heute() { // Tagesprogramm: Wer es liest, kennt danach die Orte darin
    const k = kx(), s = S(); let l = Wege.programm(k).filter(z => Wege.hier(z, k)); const alles = l.length; // nur die eigene Seite (Anlage oder Ibiza-Stadt)
    // >>> ibiza:missionen  Warum: Wo es etwas zu erleben gibt, erfuhr man nur, wenn man zufällig daran vorbeilief. paket.gehoert(k) → [{ jetzt, text, wann, ort }]
    const alle = [...K.REG.pakete.values()].flatMap(p => (p.gehoert?.(k) || []).map(g => ({ id: `${p.id}-gehoert`, paket: p.id, ...g }))); // ohne eigene Kennung trägt der Eintrag die seines Pakets
    // Erst die eigene Seite (zuerst, was auf dieser Karte liegt), dann der Weg hinüber und zurück (Paket ausflug), im Hotel dazu höchstens zwei Hinweise auf die Stadt
    const drueben = alle.filter(g => !Wege.hier(g, k)), weit = g => (ORTE[K.ortRef(g.ort, k)]?.map === karteId ? 0 : 1);
    let gehoert = [...alle.filter(g => Wege.hier(g, k)).sort((a, b) => weit(a) - weit(b)), ...drueben.filter(g => g.paket === 'ausflug'), ...(K.fern(karteId) ? [] : drueben.filter(g => g.paket !== 'ausflug').slice(0, 2))];
    if (K.weltDef().heute) ({ gehoert, l } = Wege.eineSeite(gehoert, l, K.weltDef().heute));
    Wege.lerne(s, [...l, ...gehoert].map(z => z.ort).filter(Boolean));
    // <<<
    zeige({ art: 'heute', spaeter: K.weltDef().heute ? alles - l.reduce((n, z) => n + 1 + (z.auch?.length || 0), 0) : 0, gehoert: gehoert.map(g => ({ ...g, wo: Wege.nameVon(g.ort, s) })), tag: WT_NAME[K.WT[L.wt]], zeit: L.zeit, wetter: `${strandDa() && sonnig(L) && L.wind?.st === 2 ? 'Sonne · ' : ''}${WETTER_NAME(L)}` /* „nur bei Sonne“ steht gleich darunter und gilt auch bei Wind */, punkte: l.map(z => ({ id: z.id, von: K.hhmm(z.von), bis: K.hhmm(z.bis), name: z.name, wo: z.ort ? Wege.nameVon(z.ort, s) : '', ort: z.ort, laeuft: z.laeuft, aus: z.ausfall?.art === 'aus', auch: z.auch?.map(K.hhmm).join(', '), ausfall: Wege.ausfallText(z.ausfall), merkt: s.einmal[`merken:${z.id}`] === L.tag })), warten: Wege.warteZiele(k) });
  }
  function merken(id) { const s = S(), key = `merken:${id}`; if (s.einmal[key] === L.tag) delete s.einmal[key]; else s.einmal[key] = L.tag; heute(); }
  function plan(wahl = null) {
    const k = kx(), s = S(), u = fuehrer(), hier = karteId === 'out' ? u : (() => { const d = tueren[karteId]; return d ? { x: d[0], y: d[1] } : tuerAuf('out', karteId); })();
    const R = inselId(karteId), eb = Wege.planEbenen(R || 'out', k), ebenen = eb.length ? { ebenen: eb } : null; // Ebenen der Pakete über dem Plan dieser Karte (wege.js planEbenen); ohne sie bleibt das Blatt, wie es war
    if (R) { // auf einer Karte ohne Tür nach draußen (Stadt, Dach, Tunnel, Meer) zeigt das Blatt deren eigenen Plan: ihre gebackene Karte und die Orte aus welt.plan
      const M = env.karten[R], g = W?.N.G[R], auf = m => m === R || K.weltDef().deckungsgleich?.[m] === R /* unter R in denselben Feldern: Dann gilt die eigene Stelle, nicht eine Tür */, da0 = auf(karteId) ? u : tuerAuf(R, karteId), alle = Wege.planVon(R).filter(p => ORTE[p.ort]), ms = K.massstab(R);
      const stelle1 = O => (auf(O.map) ? { x: (O.rect[0] + O.rect[2] + 1) / 2, y: (O.rect[1] + O.rect[3] + 1) / 2 } : (t => t && { x: t.x + 0.5, y: t.y + 0.5 })(tuerAuf(R, O.map)));
      const da = alle.filter(p => Wege.kennt(s, p.ort)).map(p => { const z = stelle1(ORTE[p.ort]); return z && { ort: p.ort, name: K.REG.orte.get(p.ort)?.name || p.name, art: p.art, farbe: Wege.FARBE[p.art] || Wege.FARBE.weg, x: z.x, y: z.y, zeit: ['haus', 'essen', 'bar'].includes(p.art) ? Wege.zeitText(p.ort, k) : '', m: da0 ? Math.round(Math.hypot(z.x - da0.x, z.y - da0.y) * ms / 10) * 10 : 0, zug: null }; }).filter(Boolean), dazu = Wege.planOrte(R, k).map(p => ({ zeit: '', zug: null, ...p, farbe: Wege.FARBE[p.art] || Wege.FARBE.weg, m: da0 ? Math.round(Math.hypot(p.x - da0.x, p.y - da0.y) * ms / 10) * 10 : 0 }));
      return zeige({ art: 'plan', titel: K.heisst(R, M.welt?.name || M.name, s), ohneZug: true, orte: [...da, ...dazu].sort((a, b) => a.m - b.m), rest: alle.length - da.length, wahl, leute: auf(karteId) ? [...andere(), ich].map(T => { const q = v?.st.units[T.ids[0]]; return q && { x: q.x, y: q.y, id: q.id }; }).filter(Boolean) : da0 ? [{ x: da0.x, y: da0.y, id: u?.id || env.team()[0] }] : [], b: g?.w || 224, h: g?.h || 224, bilder: M.bake || {}, ...ebenen });
    }
    const orte0 = Wege.PLAN.filter(p => p.ort === '@zimmer' ? Wege.kennt(s, '@zimmer') : ORTE[p.ort]), da = orte0.filter(p => Wege.kennt(s, p.ort)).map(p => { const z = Wege.planStelle(p.ort, s, tueren); return z && { ort: p.ort, name: p.name, art: p.art, farbe: Wege.FARBE[p.art], x: z.x, y: z.y, zeit: ['haus', 'essen', 'bar'].includes(p.art) && p.ort !== '@zimmer' ? Wege.zeitText(p.ort, k) : '', m: hier ? Math.round(Math.hypot(z.x - hier.x, z.y - hier.y) * 2.5 / 10) * 10 : 0, zug: Wege.HALTE.find(h => h.ort === p.ort)?.id || null }; }).filter(Boolean).sort((a, b) => a.m - b.m);
    zeige({ art: 'plan', orte: da, rest: orte0.length - da.length, wahl, leute: karteId === 'out' ? [...andere(), ich].map(T => { const u = v?.st.units[T.ids[0]]; return u && { x: u.x, y: u.y, id: u.id }; }).filter(Boolean) : hier ? [{ x: hier.x, y: hier.y, id: fuehrer()?.id || env.team()[0] }] : [], b: W?.N.G.out?.w || 224, bilder: env.karten.out?.bake || {}, ...ebenen });
  }
  // Eigenes Blatt eines Pakets (kern.js blaetter): x ist, was darin gerade gewählt ist. tu ändert etwas und gibt das neue x zurück, null macht zu
  function eigenBlatt(id, x = {}) { const B = K.REG.blaetter.get(id); if (!B || hinten) return; const k = kx(), m = B.baue(k, x); fertig(k, { nurMeld: true }); zeige({ ...m, art: 'eigen', form: id, x, eigenMin: Math.floor(L.min) }); }
  function eigenTu(was, wert) { const b = blatt, B = b?.art === 'eigen' && K.REG.blaetter.get(b.form); if (!B) return; const k = kx(), x = B.tu(k, was, wert, b.x); fertig(k); if (blatt === b) { if (x === null) zeige(null); else eigenBlatt(b.form, x || b.x); } sichern(); }
  // Tipp auf ein Gebäude der Karte: Ein Paket darf erst etwas zeigen (Paketfeld haus: (k, { x, y, karte, enter }) → Wirkung | null; enter: Karte hinter der nächsten Tür, null ohne Tür)
  function haus(x, y, enter) { const k = kx(); for (const p of K.REG.pakete.values()) { const w = p.haus?.(k, { x, y, karte: karteId, enter: enter ?? null }); if (w) { K.wirke(w, k); fertig(k); return true; } } return false; }
  const zeigWeg = ort => { S().flags['ziel-ort'] = ort; wegweiser = null; zeige(null); ui?.hud(hud()); sag(`Den Punkten nach: ${Wege.nameVon(ort, S())}.`); };
  const wegWeg = () => { delete S().flags['ziel-ort']; wegweiser = null; ui?.hud(hud()); };
  const mehr = () => zeige({ art: 'mehr' });
  const zustaende = (wer = null) => zeige(Kleider.befinden(kx(), wer)); // je Person, Gemeinsames einmal
  function trinkgeld(n = 100) { if (blatt?.art !== 'karte') return; const k = kx(); if (K.trinkgeld(blatt.id, n, k)) { heile(k, 'trinkgeld'); fertig(k); oeffneKarte(blatt.id, 'Danke! Das merkt man sich hier.'); sichern(); } else sag('Dafür reichen die Sats nicht.'); }
  const tasche = (offen = null) => { const s = S(), k = kx(); zeige({ art: 'tasche', offen, band: s.band, pflege: pflegeZeile(s), dinge: Object.entries(s.tasche).map(([id, n]) => { const D = K.REG.dinge.get(id); return { id, n, name: D.name, text: D.text || '', bild: D.bild || null, zeichen: D.zeichen || null, platz: D.platz || null, an: s.an[D.platz] === id, stoff: wortZu(s, id), nutzbar: !!D.benutzen, ...Kleider.anWem(k, id, offen) }; }) }); };
  function benutze(id, wer = null) { // wer: ein Rüther, 'alle' oder nichts (der Gesteuerte)
    const D = K.REG.dinge.get(id), s = S(), k = kx({ f: { id: `ding:${id}` } });
    if (!D || !K.hat(s, id)) return;
    sag(Kleider.nutze(k, id, wer));
    fertig(k); if (blatt?.art === 'tasche') tasche(K.hat(s, id) ? blatt.offen : null); else if (blatt?.art === 'zustaende') zustaende(blatt.wer); sichern();
  }
  const buch = () => { const s = S(); zeige({ art: 'buch', tag: L.tag, heute: s.buch.filter(e => e.tag === L.tag), gestern: s.buch.filter(e => e.tag === L.tag - 1), werte: [...K.REG.groessen].filter(([id, Gr]) => !Gr.still || s.werte[id] >= 1).map(([id, Gr]) => ({ id, name: Gr.name, v: Math.round(s.werte[id]) })), zust: hud().zust, ruf: Object.entries(s.ruf) }); };
  function album(sid = null) {
    const s = S(), k = kx();
    // Eine Sammlung steht da, sobald sie den ersten Eintrag hat (oder ihr wenn gilt: die Kamera liegt in der Tasche); die übrigen warten als Zahl
    const da = [...K.REG.sammlungen.values()].filter(A => Object.keys(s.alben[A.id] || {}).length || (A.wenn && K.gilt(A.wenn, k)));
    if (!sid) return zeige({ art: 'alben', rest: K.REG.sammlungen.size - da.length, liste: da.map(A => ({ id: A.id, name: A.name, text: A.text || '', bild: A.bild || null, ...K.albumStand(s, A.id) })) });
    const A = K.REG.sammlungen.get(sid);
    if (A) zeige({ art: 'album', id: sid, name: A.name, text: A.text || '', ...K.albumStand(s, sid), eintraege: A.eintraege.map(e => { const da = s.alben[sid]?.[e.id] != null; return { id: e.id, da, name: da || !e.geheim ? e.name : '???', text: da ? e.text || '' : e.hinweis || '', bild: da ? e.bild || null : null, male: da && e.male ? cv => e.male(cv, kx()) : null /* eintrag.male(canvas, k): erst hier gemalt (echte Gesichter), nie eine Datei */ }; }),
      belohnung: A.belohnung.map((b, i) => ({ text: b.text || (b.alle ? 'Alle gesammelt' : `${b.ab} gesammelt`), da: !!s.lohn[`${sid}:${i}`] })) });
  }
  const gejagt = () => !hinten && Vf.jagt(ich.ids) && (sag('Nicht jetzt. Da rennt einer hinter euch her.'), true);
  const mitten = () => !!akt && !!K.REG.aktivitaeten.get(akt.id).quer && (sag('Erst ankommen, dann geht jeder seinen Weg.'), true); // aus einer Fahrt über mehrere Karten (quer) löst sich keiner heraus
  function starteAkt(id, x = {}) {
    if (gejagt()) return;
    if (akt) return sag('Eins nach dem anderen.');
    const inReihe = K.REG.aktivitaeten.get(id)?.schlange && andere().find(T => T.akt?.schlange);
    if (inReihe) return sag(`${namen(inReihe)} steht schon an. Einer reicht.`); // die Schlangen der Welt kennen nur eine Gruppe
    const doppelt = !K.REG.aktivitaeten.get(id)?.merke && andere().find(T => T.akt?.id === id);
    if (doppelt) return sag(`${namen(doppelt)} ${doppelt.ids.length > 1 ? 'machen' : 'macht'} das schon.`); // sonst gäbe es denselben Termin und denselben Lohn zweimal
    if (K.REG.aktivitaeten.get(id)?.quer && !alleMit(() => starteAkt(id, x))) return; // sie wechselt die Karte: Das geht nur gemeinsam
    const k = kx(), r = K.starte(id, k, x), A = K.REG.aktivitaeten.get(id);
    fertig(k);
    if (!r.ok) return r.art ? tuerZu(A.ort, r) : sag(r.grund);
    if (!r.lauf) { sichern(); return; }
    akt = r.lauf;
    if (akt.form === 'dauer') poseAus(A, x.um || null, 'akt', x.stellen || null); // die Gruppe sitzt, liegt oder schwimmt, solange es dauert
    vorfaelle = 0; vorfallAb = L.min + 1.5 + rng() * 3;
    if (akt.schlange && W) { const q = F.gastRein(W, L, akt.schlange); if (q && q.karte === karteId) setzePose('steht', [{ x: q.x, y: q.y }], 'akt'); } // hinten anstellen
    blatt = aktBlatt(); ui?.blatt(blatt);
  }
  function weckeEinen(id) { if (!akt?.nick?.wer.includes(id)) return; const k = kx(); wache(k, akt, id); fertig(k); } // er geht weg, die anderen schlafen weiter
  function aktEnde() { if (akt?.nick) { const k = kx(); K.melde('ruhe', k, akt); fertig(k); } /* Ladenschluss, Kartenwechsel: Keiner schlafwandelt */ if (warten?.schlange) warten = null; if (akt?.schlange) anliegen = null; /* wer in der Schlange etwas wollte, bleibt dort stehen */ if (akt?.schlange && W) { F.gastRaus(W); if (pose?.fuer === 'akt') pose.zurueck = { ...pose.pl[0] }; } if (akt?.fig && W) F.lasse(W, akt.fig, L); akt = null; loesePose('akt'); } // aus der Schlange tritt man dort, wo man stand
  const aktStand = akt => { const A = K.REG.aktivitaeten.get(akt.id); const z = akt.bis && ereignisZeiten(K.REG.ereignisse.get(akt.bis), L.tag).find(q => L.min >= q.von && L.min < q.bis); return Math.max(0, Math.min(1, akt.bis ? (z ? (L.min - z.von) / (z.bis - z.von) : 0) : akt.form === 'dauer' ? 1 - akt.rest / (akt.nick?.min ?? A.min ?? 10) : akt.form === 'anstehen' ? (akt.vorne != null ? 1 - akt.vorne / Math.max(1, akt.von) : akt.t / akt.ms) : akt.sek ? akt.t / (akt.sek * 1000) : 0)); };
  function aktSchritt(dt) {
    const k = kx(), A = K.REG.aktivitaeten.get(akt.id);
    const q = akt.schlange && W ? F.gastStand(W, L) : null;
    if (pose) { if (q) { const p = pose.pl[0], d = Math.hypot(q.x - p.x, q.y - p.y), f = q.genau ? 1 : Math.min(1, 1.6 * dt / 1000 / (d || 1)); p.x += (q.x - p.x) * f; p.y += (q.y - p.y) * f; } } // vorrücken
    if (akt.fig && A.zeilen) quatsche(A.zeilen);
    const r = K.aktTakt(akt, k, dt);
    if (akt.nick) { // einer schläft: Zs über ihm, und das Blatt sagt es
      if (k.meld.length) fertig(k); // „… nickt ein.“
      if (!(echt < akt.nick.z)) { akt.nick.z = echt + 2000; effekt({ art: 'steigt', was: 'z', n: 3, gruppe: true }); }
      if (blatt?.art === 'akt' && !blatt.nick) { blatt = aktBlatt(); ui?.blatt(blatt); }
    }
    if (akt.bis && !r.fertig) { // Vorstellung: der Balken ist der Abend, darunter steht die Nummer, und zu jeder gibt es eine Szene
      const E = K.REG.ereignisse.get(akt.bis), z = ereignisZeiten(E, L.tag).find(q => L.min >= q.von && L.min < q.bis), N = L.ereignisse.map(id => K.REG.ereignisse.get(id)).find(q => q.in && A.szenen?.some(s => s.nummer === q.id));
      if (blatt?.art === 'akt') {
        if (z) ui?.fortschritt((L.min - z.von) / (z.bis - z.von), N ? `Gerade: ${N.name}` : 'Umbau. Jemand räuspert sich.');
        const s = A.szenen?.find(q => L.ereignisse.includes(q.nummer) && !akt.gesehen.includes(q.nummer) && K.gilt(q.wenn, k));
        if (s) { akt.gesehen.push(s.nummer); const d = K.REG.figuren.get(s.figur) || {}; oeffneRede({ id: s.figur || akt.id, name: s.name || d.name || A.name, gesicht: s.gesicht || d.gesicht, bild: s.bild || d.bild, rede: s.rede, ohneMerk: true }); }
      }
      return;
    }
    if (blatt?.art === 'akt') ui?.fortschritt(aktStand(akt), A.stand ? A.stand(k) ?? '' /* aktivitaet.stand(k) → Text unter dem Balken (Tempo, Höhe, g einer Fahrt) statt Uhrzeit und Rest */ : akt.form === 'dauer' ? `${L.zeit} Uhr, noch ${Math.max(1, Math.ceil(akt.rest))} Min.` : akt.vorne != null ? `${akt.vorne > 0 ? `Noch ${akt.vorne} vor dir.` : q && !q.offen ? 'Du stehst vorn.' : 'Gleich dran.'}${q && !q.offen && q.auf ? ` Um ${q.auf} geht es los.` : ''}` : '', akt.vorne == null || akt.vorne > 0);
    if (!r.fertig) {
      if (akt.schlange && blatt?.art === 'akt') {
        if (akt.schnell && !hinten && !warten && !anliegen && akt.vorne != null) warten = { schlange: true, bis: Infinity, f: Wege.SCHLANGE_TEMPO };
        if (!hinten && vorfaelle < 3 && akt.vorne > 0 && L.min >= vorfallAb && !anliegen) { vorfallAb = L.min + 7 + rng() * 8; vorfall(); }
      }
      return;
    }
    if (r.fertig === 'ende' && (A.haltung === 'liegt' || SITZE[A.platz] === 'liegt')) heile(k, 'liegen');
    if (r.fertig === 'ende' && (A.im === 'wasser' || A.haltung === 'schwimmt')) heile(k, 'bad');
    aktEnde(); fertig(k);
    if (blatt?.art === 'akt') zeige(null);
    sag(r.sagt || ({ weg: 'Abgebrochen.', zeit: 'Zu spät.', erwischt: 'Erwischt!' })[r.fertig] || '');
    if (r.tun) tun(r.tun);
    sichern();
  }
  function aktKnopf(was) {
    if (!akt) return zu();
    if (was === 'schnell') { akt.schnell = !akt.schnell; if (!akt.schnell && warten?.schlange) warten = null; blatt = aktBlatt(); return ui?.blatt(blatt); }
    if (akt.nick) { if (was === 'streich') return tun({ rede: streiche(kx(), akt) }); akt.rest = 0; return aktSchritt(0); } // wecken geht sofort
    const k = kx();
    if (was === 'vor' && akt.form === 'anstehen') { const r = K.vordraengeln(akt, k); fertig(k); return sag(r.sagt || (r.gut ? 'Durchgemogelt.' : 'Das hat jemand gesehen. Zurück ans Ende.')); }
    if (K.REG.aktivitaeten.get(akt.id).darfAb?.(k) === false) return fertig(k); // aktivitaet.darfAb(k) → false: Hier steigt gerade keiner aus; warum, sagt sie selbst (wirke)
    K.aktAbbruch(akt, k); aktEnde(); fertig(k); zu();
  }
  function platzBlatt(id, i) {
    const A = K.REG.aktivitaeten.get(id), st = K.platzStand(id, i, kx()), geht = K.gilt(A.wenn, kx());
    zeige({ art: 'platz', id, i, name: A.name, mein: st.wer === 'ich', frei: !st.wer && geht, bis: st.bis ? K.hhmm(L.min + (st.bis - L.ms) / K.MIN_MS) : '',
      nehmen: st.wer === 'figur' && st.nurDing && st.figur.ablage?.nimm ? st.figur.ablage.nimm.knopf || 'Einstecken' : '',
      nutzen: st.wer === 'ich' && K.REG.aktivitaeten.has(A.nutzen) ? K.REG.aktivitaeten.get(A.nutzen).knopf || K.REG.aktivitaeten.get(A.nutzen).name : '', raeumen: st.wer === 'figur' && A.verdraengen && (st.nurDing || A.verdraengen.nurDing === false) ? A.verdraengen.knopf || 'Wegräumen' : '',
      text: st.wer === 'ich' ? A.meins || 'Deine. Das Handtuch liegt.' : st.wer === 'spieler' ? `Belegt von ${st.name}.` : st.wer === 'gemalt' ? A.besetzt || 'Besetzt.' : st.wer === 'figur' ? (st.nurDing ? A.reserviert : A.besetzt) || `Belegt: ${st.figur.name || 'jemand'}.`   : (geht ? A.text : A.sperre) || 'Frei.', knopf: A.knopf || 'Reservieren' });
  }
  function platzKnopf(was = '') {
    const b = blatt;
    if (b?.art !== 'platz') return;
    const k = kx(), A = K.REG.aktivitaeten.get(b.id), sp = K.stellen(A.ort, A.platz)[b.i];
    if (was === 'nutzen' && b.mein) { zeige(null); return starteAkt(A.nutzen, { stellen: sp ? [{ x: sp[0], y: sp[1] }, ...freiePlaetze(A.ort, A.platz, 4, { x: sp[0], y: sp[1] }).filter(q => q.d > 0.01)] : null }); }
    if (was === 'nehmen') { const st = K.platzStand(b.id, b.i, k); zeige(null); return st.figur?.ablage ? tun({ nimm: st.figur.ablage }) : null; } // das Handtuch einstecken (legt.nimm am Planeintrag der Figur)
    if (was === 'raeumen') { const r = K.verdraenge(b.id, b.i, k); fertig(k); sag(r.ok ? r.sagt || (r.gut ? 'Jetzt ist es deine.' : 'Das ging schief.') : r.grund); sichtAb = 0; return zu(); }
    if (b.mein) { K.gibFrei(b.id, b.i, k); sag('Freigegeben.'); }
    else {
      const r = K.reserviere(b.id, b.i, k); fertig(k); sag(r.ok ? A.geschafftText || 'Reserviert.' : r.grund);
      // Und jetzt? Gleich das Blatt der eigenen Liege (Hinlegen, Dösen, Lesen): Unter dem Schirm fand man sie danach nicht wieder
      sichtAb = 0;
      const q = r.ok && sp && punkteJetzt().find(z => z.p.rede && !z.p.passiv && !z.p.ablage && Math.hypot(z.x - sp[0], z.y - sp[1]) < 0.1);
      if (q) return oeffnePunkt(q.p, q.x, q.y);
    }
    sichtAb = 0; zu();
  }
  function missionBlatt(id) {
    if (gejagt()) return;
    const m = K.missionOffen(id, kx());
    if (!m.S) return;
    zeige({ art: 'mission', id, name: m.S.name, text: m.ok ? m.S.text || '' : m.grund, ok: m.ok, neu: m.neu, sats: m.ok ? (m.neu ? m.S.sats | 0 : m.S.again ?? Math.round((m.S.sats | 0) * 0.1)) : 0 });
  }
  function missionLos() { const b = blatt; if (b?.art !== 'mission' || !b.ok) return; zeige(null); const los = () => { aussteigen(true); Rez.entlasse(S()); /* zur Mission kommen alle */ sichern(); env.startMission?.(K.REG.starts.get(b.id)); }; if (alleMit(los)) los(); }
  // Eigene Oberfläche eines Pakets über den ganzen Bildschirm (Leitstand): tun: { tafel: T } mit T = { male(k, zu) → { titel, html }, tipp(k, zu, id) }. zu = ihr Zustand, solange sie offen ist (welche Seite);
  // Knöpfe im html tragen data-a="tafel" data-id="…" und landen in tipp. Danach und jede Urlaubsminute zeichnet sie sich neu; gibt tipp false zurück, geht sie zu
  const tafel = (T, zu = {}) => zeige({ art: 'tafel', T, zu, min: Math.floor(L.min), ...T.male(kx(), zu) });
  function tafelTipp(id) {
    const b = blatt; if (b?.art !== 'tafel') return;
    const k = kx(), r = b.T.tipp(k, b.zu, id); if (r === false) zeige(null);
    fertig(k); sichern(); if (blatt === b) tafel(b.T, b.zu); // hat der Tipp woandershin geführt (Gespräch, Reise), bleibt es dabei
  }
  // Was eine Stelle, eine Option oder das Ende einer Aktivität auslöst
  function tun(t, quelle = null) {
    if (!t) return;
    if (t.tafel) return tafel(t.tafel);
    if (t.karte) return oeffneKarte(t.karte, '', quelle?.x != null ? { x: quelle.x, y: quelle.y } : null);
    if (t.haelt) return haltAuf(t, quelle);
    if (t.aktivitaet) return starteAkt(t.aktivitaet, quelle?.x != null ? { um: { x: quelle.x, y: quelle.y } } : {});
    if (t.mission) return missionBlatt(t.mission);
    if (t.platz) return platzBlatt(t.platz[0], t.platz[1]);
    if (t.fahrzeug) return fahrzeugBlatt(t.fahrzeug);
    if (t.heute) return heute();
    if (t.album) return album(t.album === true ? null : t.album);
    if (t.rede) { const R = Array.isArray(t.rede) ? { rede: t.rede } : t.rede, selbst = !R.name || R.name === quelle?.name; return oeffneRede({ id: quelle?.id, ...(selbst && { name: quelle?.name, gesicht: quelle?.gesicht, bild: quelle?.bild }) /* wer unter eigenem Namen spricht, bekommt nicht das Gesicht des anderen */, ...R }); }
    if (t.nimm) { // etwas nehmen, das eine Figur hingelegt hat: heute ist es weg, die Folgen stehen an ihrem Planeintrag (legt.nimm)
      const a = t.nimm, k = kx({ f: a.fig.def });
      S().einmal[`ab:${a.id}`] = L.tag; sichtAb = 0;
      K.wirke(a.nimm.wirkung, k); fertig(k); sag(text(a.nimm.sagt, k)); return sichern();
    }
    const k = kx({ f: quelle });
    K.wirke(t.wirkung, k); fertig(k); sag(typeof t.sagt === 'function' ? t.sagt(k) : t.sagt || ''); sichern();
  }
  const welche = l => waehlbar(l, 'Hier', 'Mehrere Sachen auf einem Fleck. Welche?');
  // Zu einer Figur oder Stelle hingehen und sie ansprechen bzw. benutzen
  function gehZu(q) {
    const g = G();
    ziel = q.fig ? { fig: q.fig, bis: echt + 20_000 } : { p: q.p, x: q.x, y: q.y, zx: Math.floor(q.p.vor?.[0] ?? q.x), zy: Math.floor(q.p.vor?.[1] ?? q.y), auch: q.auch, bis: echt + 20_000 }; zielAb = 0;
    if (ziel.p && g && !g.frei(ziel.zx, ziel.zy)) { const f = nahFrei(g, ziel.zx, ziel.zy); ziel.zx = f[0]; ziel.zy = f[1]; }
    zielSchritt(); return true;
  }
  const oeffnePunkt = (p, x, y) => { Zei.merke(S(), p); zeichenAb = 0; const q = { ...p, x, y, karte: karteId }; return p.rede ? oeffneRede(q) : p.tun ? tun(p.tun, q) : p.schirm ? sag(text(schirmJetzt(p)?.text, kx({ f: q })) || p.name || '') : null; };
  function oeffneFigur(fig) {
    if (anliegen?.fig === fig) return antworten();
    const H = andere().find(T => T.akt?.fig === fig);
    if (H) return sag(`${namen(H)} ist gerade dran. Hinter dem Rücken ist frei.`);
    const p = W && F.stand(W, fig, L);
    oeffneRede(fig.def, { bei: p?.e?.ort || null, tut: p?.e?.tut || null }, fig);
    const R = herz(fig, p, kx());
    if (R) { blatt.wahl = ordne([...blatt.wahl, { text: 'Was wolltest du?', herz: R, fig }]); ui?.blatt(blatt); }
  }

  // ---------- Takt ----------
  const aufgeholt = (s, jetzt) => (s.vor && s.echt && jetzt - s.echt > 600_000 ? Math.max(0, s.vor - (jetzt - s.echt)) : s.vor); // in einer Pause holt die gemeinsame Uhr auf; zurück springt die eigene nie
  // Ein Paket, das nach langer Pause viel nachzurechnen hat (Park: die Simulation), tut das vor dem Betreten in kleinen Stücken hinter der Ladetafel: true = es fehlt noch etwas (js/app.js ibizaAn)
  const vorlauf = () => { const s = S(), jetzt = env.now(); setEigen(s.eigen); const k = kx({ l: lage(jetzt, jetzt, aufgeholt(s, jetzt)) }); return [...K.REG.pakete.values()].some(p => p.vorlauf?.(k)); };
  function takt(dt = 16, paused = false) {
    echt += dt;
    const alt = L, s0 = S(), jetzt = env.now();
    s0.vor = aufgeholt(s0, jetzt);
    // Was man tut, dauert auf der Uhr so lange wie im Urlaub: Solange das Blatt dazu offen ist, läuft sie im Zeitraffer mit (für alle). Im Hintergrund gilt die normale Uhr
    raffer = paused ? 1 : Math.max(1, warten ? warten.f : 1, akt?.form === 'dauer' && blatt?.art === 'akt' ? (akt.bis ? K.REG.aktivitaeten.get(akt.id).tempo ?? 1 : akt.f) : 1, schub > 0 ? Wege.WARTE_TEMPO : 1, reise && v ? REISE[reise.art].uhr : 1);
    const vorsprung = Math.min(dt * (raffer - 1), 0.9 * K.MIN_MS);
    if (!paused) schub = Math.max(0, schub - vorsprung - dt);
    if (raffer > 1) s0.vor += vorsprung; // höchstens eine Urlaubsminute je Schritt: Jede Minute der Welt findet statt
    if (W && s0.echt && Math.abs(jetzt - s0.echt) > 10_000) for (const f of W.figs) if (!f.lokal) f.c = null; // zurück aus einer Mission oder dem Hintergrund: alle dort, wo sie jetzt hingehören. Sonst rannten sie erst bei der Rückkehr vor dem Regen weg
    s0.echt = jetzt;
    setEigen(s0.eigen); L = lage(jetzt, jetzt, s0.vor); // das Wetter folgt derselben Uhr (?date=)
    if (L.wetter.regen || L.wetter.flut) nassBis = L.ms; else if (L.ms < nassBis || L.ms - nassBis > 120_000) nassBis = -1;
    if (anliegen && (echt >= anliegen.bis || S().in)) anliegenAus();
    if (!paused) nachspiel(); // ibiza:missionen
    if (!W || W.stand !== K.REG.stand) W = F.baue(env.karten, ORTE);
    if (L.sig !== alt.sig) lageNeu(alt);
    if (L.phase !== alt.phase || L.tag !== alt.tag) phaseNeu(alt);
    const s = S(), k = kx();
    ortNeu();
    dichtSchritt(k);
    for (const T of andere()) mit(T, () => { ortNeu(); dichtSchritt(kx()); });
    // Uhr und Werte laufen einmal für alle: Es wirkt jeder Ort, an dem einer steht
    const kA = trupps.length > 1 ? kx({ orte: new Set(trupps.flatMap(T => [...(T === ich ? orte : T.orte)])), team: env.team(), hier: orte, leute: trupps.map(T => ({ team: T.ids.map(i => v.st.units[i]?.id).filter(Boolean), orte: T === ich ? orte : T.orte })) }) : k;
    K.lauf(s, kA);
    if (Math.floor(L.min) !== Math.floor(alt.min)) K.melde('minute', kA);
    zustandNeu(s, kA);
    fuerAlle = true; fertig(kA, { nurMeld: true, reihum: true }); fuerAlle = false;
    if (L.tag !== alt.tag && v) sag(`${WT_NAME[K.WT[L.wt]]}. ${K.weltWort('neuerTag', 'Ein neuer Urlaubstag.')}`, 3200);
    ansagenL = ansagenL.filter(a => Math.abs(L.ms - a.um) < 15 * K.MIN_MS && (a.seite == null || landung || a.seite === K.fern(karteId))); // nach einer Viertelstunde (Warten, Schlafen) ist es keine Nachricht mehr
    if (ansagenL.length && v && !landung /* gleich wechselt die Karte: drüben liest man es */ && echt >= redetBis) { const a = ansagenL.shift(); sag(a.t, ansagenL.length && !a.zuerst /* warum man plötzlich woanders steht, muss man zu Ende lesen können */ ? Math.min(a.ms, 2600) : a.ms); }
    if (echt >= hudAb) { hudAb = echt + (Vf.laeuft ? 250 : 500); ui?.hud(hud()); kulisse(); }
    if (blatt?.art === 'tafel' && blatt.min !== Math.floor(L.min) && !ui?.gedrueckt?.()) tafel(blatt.T, blatt.zu);
    ui?.uhr(`${WT_NAME[K.WT[L.wt]].slice(0, 2)} ${K.hhmm(L.min + K.aktivVon(s).reduce((n, id) => n + (K.REG.zustaende.get(id)?.uhr || 0), 0)) /* uhr am Zustand: Die Armbanduhr geht falsch (Blitz) */}`, raffer > 10);
    wahr = K.wahrnehmung(s);
    const A = akt && K.REG.aktivitaeten.get(akt.id), Fz = s.in && K.REG.fahrzeuge.get(s.in);
    if (v) { v.st.speedMult = wahr.tempo * (Fz?.tempo ?? 1) * (Fz?.auf === 'wasser' && L.wind?.st > 1 ? 0.85 : 1) * (akt?.form === 'weg' ? A.tempo ?? 1 : 1); ui?.sicht(wahr); env.klang?.({ dumpf: wahr.dumpf }); }
    haltePose(); for (const T of andere()) mit(T, haltePose);
    if (Fz && v) { const u = fuehrer(); for (const q of dabei()) if (u && q !== u) { q.x = u.x; q.y = u.y; q.path = []; q.goal = null; q.intent = null; } } // im Fahrzeug bleibt die Gruppe beisammen
    if (paused) return;
    Vf.takt(dt);
    if (reise) reiseSchritt(dt);
    if (warten && !warten.schlange) { if (L.ms >= warten.bis) wartenAus(`${L.zeit}. ${Wege.phaseWort(L.phase, karteId)}.`); else ui?.fortschritt((L.ms - warten.von) / (warten.bis - warten.von), L.zeit); }
    if (akt) aktSchritt(dt);
    while (spaeter[0]?.ab <= echt) spaeter.shift().fn();
    erinnere(s);
    if (blatt?.art === 'eigen' && blatt.eigenMin !== Math.floor(L.min)) eigenBlatt(blatt.form, blatt.x); // Zahlen im Blatt gelten für diese Minute
    if (warte) { if (L.ms >= warte.bis) serviert(); else ui?.fortschritt((L.ms - warte.von) / (warte.bis - warte.von)); }
    if (ziel) zielSchritt();
    for (const T of andere()) if (trupps.includes(T)) mit(T, () => { if (reise) reiseSchritt(dt); if (akt) aktSchritt(dt); if (warte && L.ms >= warte.bis) serviert(); if (ziel) zielSchritt(); leben.takt(T, echt); });
    if (v && !blatt) leben.kennt(echt);
    if (echt >= umAb) {
      const um = echt - umAb + 250, b = blatt; umAb = echt + 250;
      umSchritt(um);
      for (const T of andere()) if (trupps.includes(T)) mit(T, () => wachSchritt(um));
      if (blatt !== b) ui?.blatt(blatt); // ein anderer ist erwischt worden, und was man selbst gerade tat, ist damit aufgeflogen
      fortNeu(); fortSchritt();
    }
    if (gast) gastSchritt();
    if (geholt.length) geholt = geholt.filter(x => { if (echt < x.bis || gebunden(x.fig)) return true; if (W) F.lasse(W, x.fig, L); return false; });
    fx = fx.filter(e => echt - e.t0 < e.ms); blasen = blasen.filter(b => b.bis > echt);
    if (v) { const c = bildC(bildRect || { x0: 0, y0: 0, x1: 0, y1: 0 }, echt); for (const x of SCHICHTEN) if (x.takt && (!x.karten || x.karten.includes(karteId))) x.takt(c, dt); }
    if (v && echt >= spruchAb) { // ein eigener Rüther sagt, wie es ihm geht
      spruchAb = echt + 45_000 + rng() * 40_000;
      const sp = (!blatt || unterwegs() || (akt?.bis && blatt.art === 'akt')) && K.spruch(s, kx());
      if (sp && !zuletzt.includes(sp.text)) { zuletzt = [sp.text, ...zuletzt].slice(0, 6); // derselbe Satz nicht gleich noch einmal
        const i = v.st.units.findIndex(u => u.id === sp.wer); v.sagt(i >= 0 ? i : 0, sp.text, 3200); }
    }
    if (echt >= sichernAb) sichern();
  }
  // Was hat sich seit dem letzten Schritt am Befinden geändert? Schlechtes, das vorbei ist, wird gemeldet; Schlechtes, das beginnt, unterbricht das Warten
  function zustandNeu(s, k) {
    const jetzt = K.aktivVon(s), alt = zustWer === s.wer && zustVor;
    zustVor = [...jetzt]; zustWer = s.wer;
    if (!alt) return; // gerade zu einem anderen gewechselt: Dem geht es, wie es ihm geht
    const neu = jetzt.filter(id => !alt.includes(id)), Zu = id => K.REG.zustaende.get(id) || {};
    if (neu.includes('zimmer-geduscht')) heile(kx(), 'dusche');
    if (['zimmer-massiert', 'zimmer-tiefenentspannt', 'strand-geschmeidig'].some(id => neu.includes(id))) heile(kx(), 'massage');
    const weg = alt.find(id => !jetzt.includes(id) && Zu(id).art === 'schlecht' && !nebenbei(id) && !amOrt(id));
    if (weg && !neu.length && !k.meld.some(m => m.text)) sag(Zu(weg).vorbei || `${Zu(weg).name}: vorbei.`, 2000);
    const stoert = warten && !warten.schlange && neu.find(id => id !== 'nass' && rang(id) >= 13); // nur, was wirklich stört (Hunger, Sonnenbrand, betrunken); nass trocknet beim Sitzen
    if (stoert) wartenAus();
  }
  function erinnere(s) { // Programmpunkte, die man sich gemerkt hat: zehn Minuten vorher
    if (Math.floor(L.min) === wegAb || akt?.nick) return; // wer schläft, hört nichts
    wegAb = Math.floor(L.min);
    for (const z of Wege.programm(kx())) if (s.einmal[`merken:${z.id}`] === L.tag && z.ausfall?.art === 'aus') { delete s.einmal[`merken:${z.id}`]; env.ton?.('warn'); sag(`${z.name}: ${Wege.ausfallText(z.ausfall)}.`, 4500); }
    else if (s.einmal[`merken:${z.id}`] === L.tag && !z.laeuft && z.von - L.min <= 10) { delete s.einmal[`merken:${z.id}`]; env.ton?.('quest'); if (warten && !warten.schlange) wartenAus(); sag(`Gleich um ${K.hhmm(z.von)}: ${z.name}${z.ort ? `, ${Wege.nameVon(z.ort, s)}` : ''}.`, 4500); }
  }
  function zielSchritt() {
    const u = fuehrer();
    if (!u || echt > ziel.bis) { ziel = null; return; }
    const p = ziel.fig ? F.stand(W, ziel.fig, L, { n: 1 }) : ziel;
    if (!p || (ziel.fig && p.karte !== karteId)) { ziel = null; return; }
    // Näher geht es nicht (Stuhl zwischen Stühlen, Regal hinter der Theke): Wer in Sichtweite steht und nicht mehr weiterkommt, ist angekommen
    if (ziel.ux == null || Math.hypot(ziel.ux - u.x, ziel.uy - u.y) > 0.15) { ziel.ux = u.x; ziel.uy = u.y; ziel.steht = echt; }
    const fest = echt - ziel.steht > 900 && Math.hypot(p.x - u.x, p.y - u.y) <= 4.2 && F.sieht(G(), u.x, u.y, p.x, p.y);
    if (fest || Math.hypot(p.x - u.x, p.y - u.y) <= (S().in ? 3.4 : ziel.p?.reich || 2.3) || (ziel.p?.vor && Math.hypot(ziel.p.vor[0] - u.x, ziel.p.vor[1] - u.y) <= 2)) { const z = ziel; ziel = null; return z.fig ? oeffneFigur(z.fig) : z.auch ? welche([z, ...z.auch]) : oeffnePunkt(z.p, z.x, z.y); }
    if (echt >= zielAb) { zielAb = echt + 700; const g = W.N.G[karteId], x = Math.floor(p.x), y = Math.floor(p.y); const V = ziel.fig ? ziel.fig.def.vor : ziel.p?.vor && [ziel.zx, ziel.zy], vor = typeof V === 'function' ? V(p) : V; /* park: vor: [x, y] an der Figur = Kunden stehen vor dem Tresen, nicht dahinter; vor: p => [x, y] | null, wenn sie nicht immer dort steht */ v.geh(...(vor ? [vor[0] + 0.5, vor[1] + 0.5] : g.frei(x, y) ? [x + 0.5, y + 0.5] : [p.zx ?? x, p.zy ?? y].map(c => c + 0.5)), ich.ids); }
  }

  // ---------- Weltebene der Ansicht ----------
  const redet = fig => fig.def.rede?.length || fig.def.text;
  function zuruf(fig) { // ein Satz aus dem, was die Figur ohnehin sagt; sonst, was sie gerade tut
    const l = [...arr(fig.def.nah).filter(N => !N.wenn).flatMap(N => arr(N.sagt)), ...arr(fig.def.plausch).filter(z => !z.wenn).flatMap(z => arr(z.zeilen || z))].filter(t => typeof t === 'string');
    return l.length ? l[Math.floor(rng() * l.length)] : `(${F.stand(W, fig, L)?.e?.tut || 'nickt'})`;
  }
  const nebenan = best => { const l = punkteJetzt().filter(q => q.p !== best.p && !q.p.passiv && !q.p.ablage && !best.p.ablage && !(q.p.paket && q.p.paket === best.p.paket) && Math.hypot(q.x - best.x, q.y - best.y) < 0.62 && !(q.p.tun?.karte && q.p.tun.karte === best.p.tun?.karte)); return l.length ? l : null; };
  function tipp(tx, ty, nah = 1.1) {
    if (reise) { reiseAus('Angehalten.'); return true; }
    if (warten && blatt?.art === 'wartet') { wartenAus(); return true; }
    const An = anliegen && gezeigt.find(o => o.fig === anliegen.fig); // wer etwas will, ist samt seiner Sprechblase antippbar, auch aus der Schlange heraus
    if (An && (!blatt || blatt.art === 'akt') && Math.abs(An.p.x - tx) < 1.5 && ty > An.p.y - 2.4 && ty < An.p.y + 0.6) { antworten(); return true; }
    if (blatt && !unterwegs()) { if (blatt.art !== 'akt' && blatt.art !== 'warte') zu(); return true; } // unterwegs (weg) läuft man weiter
    // Alles, was unter dem Finger liegen kann. Benannte gehen vor, Leute aus der Menge treten zurück; liegt mehreres dicht beieinander, fragt ein Blatt
    const kand = [], g = G(), s = S();
    if (Vf.jagt(ich.ids)) { // auf der Flucht läuft man; antippbar ist nur, was dabei hilft (Punkt mit jagd: true)
      const q = punkteJetzt().filter(q => q.p.jagd && Math.hypot(q.x - tx, q.y - ty) < 1.3).sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty))[0];
      if (q) return gehZu(q); if (!g?.wasser(tx, ty)) { ziel = null; return wahr?.tipp ? { x: tx + (rng() - 0.5) * 2 * wahr.tipp, y: ty + (rng() - 0.5) * 2 * wahr.tipp } : false; }
    }
    const zei = nah > 0.6 && zeichenL.filter(q => q.stufe === 'voll' && Math.max(Math.abs(q.sx - tx), Math.abs(q.sy - ty)) < 0.45)[0]; // mitten auf ein Zeichen getippt: genau das
    if (zei && punkteJetzt().some(q => q.p === zei.p)) return gehZu({ p: zei.p, x: zei.x, y: zei.y, auch: nebenan(zei) });
    for (const { fig, p } of gezeigt) { const d = Math.hypot(p.x - tx, p.y - 0.4 - ty), r = !!redet(fig); if (d < nah && (r || p.e?.tut)) kand.push({ fig, x: p.x, y: p.y, d, redet: r }); }
    if (nah > 0.6) for (const x of SCHICHTEN) if (x.tipp && (!x.karten || x.karten.includes(karteId))) kand.push(...x.tipp(tx, ty, kx()) || []); // Leute, die nur eine Bildschicht kennt (Gäste im Park): [{ p: Punkt mit rede, x, y, d }]
    if (nah <= 0.6) for (const x of SCHICHTEN) if (x.tippEng && (!x.karten || x.karten.includes(karteId))) kand.push(...x.tippEng(tx, ty, kx()) || []); // die eigene Gruppe steht davor: nur, was die Schicht genau dort zeigt (Zeichen über einem Gast)
    // Tipp auf ein Möbel (Tresen, Regal, Podest): Gemeint ist die Stelle, die dazugehört, auch wenn sie zwei Felder daneben am Hocker liegt
    const weit = !kand.length && nah > 1 && g && !g.frei(tx, ty) && !g.wasser(tx, ty) ? 2.4 : nah;
    for (const q of punkteJetzt()) { if (q.p.passiv) continue; const d = q.p.start ? Math.min(Math.hypot(q.x - tx, q.y - ty), Math.hypot(q.x - tx, q.y - 0.9 - ty)) - 0.6 : Math.hypot(q.x - tx, q.y - ty); /* ibiza:missionen: Fuß oder Schild der Startmarke; wer davorsteht, fängt den Tipp nicht ab */ if (d < weit && !(q.p.klein && d > nah)) kand.push({ p: q.p, x: q.x, y: q.y, zx: Math.floor(q.p.vor?.[0] ?? q.x), zy: Math.floor(q.p.vor?.[1] ?? q.y), d }); }
    if (kand.some(q => q.p?.tun?.platz)) for (let i = kand.length - 1; i >= 0; i--) if (kand[i].p?.ablage && kand.some(q => q.p?.tun?.platz && Math.hypot(q.x - kand[i].x, q.y - kand[i].y) < 0.05)) kand.splice(i, 1); // das Handtuch auf der Liege gehört zur Liege
    // ein Statist der Kulisse, und nichts Wichtigeres näher am Finger: ein Satz, mehr hat er nicht zu sagen
    const gast = nah > 0.6 && v.leute?.()?.treffer(tx, ty, 0.6);
    if (gast && !kand.some(q => q.d < gast.d + 0.1)) { v.leute().wach(gast.q, gast.q.art === 'liegt' ? 'auf' : 'redet', v.rt()); blase(gast.q, Leute.ruf(gast.q, L, rng)); return true; }
    const l = Zei.treffer(weit > nah ? kand.sort((a, b) => a.d - b.d).slice(0, 1) : kand), best = l[0];
    if (s.in && fzgWasser() && !best && g?.frei(tx, ty)) { aussteigen(false, { x: tx, y: ty }); return true; } // Tipp aufs Ufer: aussteigen
    if (!s.in && !best && g?.wasser(tx, ty)) { const u = fuehrer(), Fz = u && [...K.REG.fahrzeuge.values()].find(z => z.schwimmt && K.gilt(z.wenn, kx())); if (Fz && Math.hypot(u.x - tx, u.y - ty) <= 5) { ziel = null; effekt({ art: 'spritzt', at: [tx, ty], karte: karteId }); steigEin(Fz.id, { hier: { x: tx, y: ty } }); return true; } } // Tipp ins Wasser: hineinspringen (Fahrzeug mit schwimmt: true)
    if (l.length > 1) { ziel = null; waehlbar(l, 'Wen oder was?', 'Hier ist es eng.'); return true; }
    // Zwei Stellen auf einem Fleck (Teller und Tasche, Tafel und Prospekte): Dort angekommen, fragt ein Blatt, welche gemeint war
    if (best?.p) best.auch = nebenan(best);
    if (best?.fig && !best.redet) { blase(best.fig, zuruf(best.fig)); best.fig.schaut = { x: tx, bis: echt + 1500 }; return true; } // wer nichts zu besprechen hat, ruft nur etwas herüber
    if (best) return gehZu(best);
    ziel = null;
    return wahr?.tipp ? { x: tx + (rng() - 0.5) * 2 * wahr.tipp, y: ty + (rng() - 0.5) * 2 * wahr.tipp } : false; // betrunken tippt man daneben
  }
  const nahFrei = (g, x, y) => { for (let r = 1; r < 5; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (g.frei(x + dx, y + dy)) return [x + dx, y + dy]; return [x, y]; };
  const ZEICHEN = { // kleine Pixel-Zeichen über den Punkten: [Farbe, [x, y, w, h] …] im 9er-Raster
    ausruf: [GOLD, [3, 0, 3, 5], [3, 6, 3, 2]], frage: [PAPER, [2, 0, 5, 2], [5, 2, 2, 2], [3, 4, 3, 1], [3, 6, 3, 2]], glas: ['#9fd0ea', [1, 0, 7, 1], [2, 1, 5, 3], [4, 4, 1, 3], [2, 7, 5, 1]],
    teller: [PAPER, [1, 3, 7, 3], [2, 2, 5, 5]], kamera: [PAPER, [0, 2, 9, 6], [3, 1, 3, 1]], stern: [GOLD, [4, 0, 1, 9], [0, 4, 9, 1], [2, 2, 5, 5]], hand: [PAPER, [2, 0, 5, 6], [3, 6, 3, 2]],
    tuch: ['#3F8EF5', [1, 1, 7, 7]], bett: [PAPER, [0, 4, 9, 3], [0, 2, 3, 2], [0, 7, 1, 2], [8, 7, 1, 2]], lupe: [PAPER, [1, 0, 5, 5], [5, 5, 3, 3]], tuer: ['#c99f68', [2, 0, 5, 9]], dose: [GOLD, [3, 1, 3, 7]], karte: [PAPER, [1, 2, 7, 5]],
    tropfen: ['#9fd0ea', [4, 0, 1, 2], [3, 2, 3, 2], [2, 4, 5, 4], [3, 8, 3, 1]], safe: [PAPER, [1, 1, 7, 7], [INK, 4, 4, 2, 2]], pfote: [PAPER, [1, 1, 2, 2], [6, 1, 2, 2], [3, 0, 3, 2], [2, 4, 5, 4]], ball: [PAPER, [2, 1, 5, 7], [1, 2, 7, 5]], musik: [PAPER, [5, 0, 1, 7], [5, 0, 3, 1], [2, 6, 4, 3]],
  };
  function zeichen(g, name, x, y, t, klein) {
    const Z = ZEICHEN[name] || ZEICHEN.frage, u = klein ? 1 : 2, w = 9 * u, by = Math.round(y - (klein ? 6 : 26) + Math.sin(t / 260 + x) * (klein ? 0 : 2)), bx = Math.round(x - w / 2);
    g.fillStyle = INK; g.fillRect(bx - 2, by - 2, w + 4, w + 4);
    g.fillStyle = name === 'ausruf' ? '#B03B2B' : '#2F6B4F'; g.fillRect(bx - 1, by - 1, w + 2, w + 2);
    g.fillStyle = Z[0]; for (let i = 1; i < Z.length; i++) { if (typeof Z[i][0] === 'string') { g.fillStyle = Z[i][0]; g.fillRect(bx + Z[i][1] * u, by + Z[i][2] * u, Z[i][3] * u, Z[i][4] * u); g.fillStyle = Z[0]; } else g.fillRect(bx + Z[i][0] * u, by + Z[i][1] * u, Z[i][2] * u, Z[i][3] * u); }
  }
  // Bildschirm, auf dem etwas läuft: schirm: [{ wenn, zeigt: 'fussball' | 'nachrichten' | 'musik' | 'kurs' | 'rauschen' | 'text' | 'aus', farbe, text }] am Punkt
  const schirmJetzt = p => { const k = kx({ f: p }); return arr(p.schirm).find(e => K.gilt(e.wenn, k)) || null; };
  function maleSchirm(g, e, x, y, t, k = 1) {
    const w = 22 * k, h = 14 * k, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2), z = e?.zeigt || 'aus', R = (c, a, b, ww, hh) => { g.fillStyle = c; g.fillRect(Math.round(x0 + a * k), Math.round(y0 + b * k), Math.max(1, Math.round(ww * k)), Math.max(1, Math.round(hh * k))); };
    g.fillStyle = INK; g.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
    if (z === 'aus') return R('#10151a', 0, 0, 22, 14);
    if (z === 'fussball') { R('#3CA050', 0, 0, 22, 14); R('#FFFFFF', 10.5, 0, 1, 14); R('#FFFFFF', 0, 4, 2, 6); R('#FFFFFF', 20, 4, 2, 6); R('#FFFFFF', 10 + Math.sin(t / 700) * 8, 6 + Math.cos(t / 500) * 4, 2, 2); R('#E0634C', 6 + Math.sin(t / 900 + 1) * 4, 4, 1, 2); R('#3F8EF5', 15 + Math.sin(t / 800 + 2) * 4, 9, 1, 2); }
    else if (z === 'nachrichten') { R('#2b4a7a', 0, 0, 22, 14); R('#F6C9A8', 4, 3, 4, 4); R('#28282F', 3, 7, 6, 4); R('#FFFFFF', 11, 3, 8, 1); R('#FFFFFF', 11, 6, 6, 1); R('#E0634C', 0, 11, 22, 3); R('#FFFFFF', 22 - (t / 60) % 30, 12, 6, 1); }
    else if (z === 'musik') { R('#28282F', 0, 0, 22, 14); for (let i = 0; i < 7; i++) { const hh = 3 + Math.abs(Math.sin(t / 180 + i * 1.7)) * 9; R(i % 2 ? '#F28FB0' : '#3FC1B0', 1 + i * 3, 13 - hh, 2, hh); } }
    else if (z === 'kurs') { R('#10151a', 0, 0, 22, 14); for (let i = 0; i < 10; i++) { const hh = 2 + i * 0.9 + Math.sin(i * 2.3 + Math.floor(t / 900)) * 1.5; R('#F2994A', 1 + i * 2, 12 - hh, 1, 1); R('#F2994A', 1 + i * 2, 13 - hh, 1, hh * 0.3); } }
    // >>> ibiza:gastro  Warum: eigenes Bildschirm-Programm (Darts, Boxen, Rennen, Quiz): { zeigt: 'bild', bild: '<art-Pfad>' } zeichnet ein PNG
    else if (z === 'bild') { R('#10151a', 0, 0, 22, 14); const im = e.bild && v.img(`art/${e.bild}.png`); if (im) g.drawImage(im, x0, y0, w, h); }
    // <<<
    else if (z === 'rauschen') { R('#555', 0, 0, 22, 14); for (let i = 0; i < 24; i++) R(K.rnd(i, Math.floor(t / 80)) > 0.5 ? '#EEE' : '#111', K.rnd(i, Math.floor(t / 80), 1) * 21, K.rnd(i, Math.floor(t / 80), 2) * 13, 1, 1); }
    else { R(e.farbe || '#2F6B4F', 0, 0, 22, 14); R('#FFFFFF', 3, 4, 16, 1); R('#FFFFFF', 3, 7, 12, 1); R('#FFFFFF', 3, 10, 14, 1); }
  }
  function maleUnseres(g, t) { // das Fahrzeug, in dem die Gruppe sitzt
    const s = S(), u = fuehrer(), Fz = s.in && K.REG.fahrzeuge.get(s.in), US = v.st.mission.unitScale || 1, TILE = v.TILE;
    if (Fz && u) { // unter allen, die drinsitzen: Die Gruppe fächert auf, ein Fahrzeug nur unter dem ersten Gesicht war kaum zu sehen
      const l = dabei().map(q => v.upos(q)), n = l.length;
      g.save(); g.translate(Math.round(l.reduce((a, q) => a + q.x, 0) / n * TILE), Math.round(l.reduce((a, q) => a + q.y, 0) / n * TILE + 14 * US)); g.scale(1 + 0.42 * (n - 1), 1);
      maleFahrzeug(g, Fz, 0, 0, t, US * 1.4); g.restore();
    }
  }
  function maleFahrzeug(g, Fz, x, y, t, k = 1) {
    const z = (Array.isArray(Fz.zeichne) ? Fz.zeichne.find(e => K.gilt(e.wenn, kx({ f: Fz }))) : Fz.zeichne) || {}, wippt = Fz.auf === 'wasser' ? Math.sin(t / 420 + x) * 1.5 : 0;
    if (z.bild) { const im = v.img(`art/${z.bild}.png`); if (im) g.drawImage(im, Math.round(x - 24 * k), Math.round(y - 24 * k + wippt), 48 * k, 48 * k); return; }
    for (const [c, a, b, w, h] of FAHRZEUG[z.form] || FAHRZEUG.wagen) { g.fillStyle = c === 'f' ? z.farbe || GOLD : c; g.fillRect(Math.round(x + a * 2 * k), Math.round(y + b * 2 * k + wippt), Math.round(w * 2 * k), Math.round(h * 2 * k)); }
  }
  // Kleidung an den eigenen Rüthern: Overlay um das echte Gesicht (28 px, Mitte x/y), nie ein Ersatz. Was in der Hand ist (platz: 'hand'),
  // trägt die Gruppe sichtbar: zeichne: { form: <Ding-Form aus figuren.js>, farbe }
  function kleidung(g, D, x, y) {
    const z = D.zeichne || {}, c = z.farbe || '#F0D48A', R = (col, a, b, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
    if (z.bild) { const im = v.img(`art/${z.bild}.png`); if (im) g.drawImage(im, Math.round(x - 20), Math.round(y - 22), 40, 40); return; }
    if (z.form === 'strohhut') { R(INK, -19, -19, 38, 6); R(c, -18, -18, 36, 4); R(INK, -11, -28, 22, 10); R(c, -10, -27, 20, 9); R('#B03B2B', -10, -21, 20, 2); }
    else if (z.form === 'kappe') { R(INK, -13, -24, 26, 9); R(c, -12, -23, 24, 7); R(INK, 3, -18, 17, 5); R(c, 4, -17, 15, 3); }
    else if (z.form === 'brille') { g.globalAlpha = 0.78; R(INK, -11, -3, 9, 6); R(INK, 2, -3, 9, 6); g.globalAlpha = 1; R(INK, -2, -2, 4, 2); R(c, -10, -2, 3, 1); R(c, 3, -2, 3, 1); }
    else if (z.form === 'hose') { R(INK, -9, 12, 8, 10); R(INK, 1, 12, 8, 10); R(c, -8, 12, 6, 9); R(c, 2, 12, 6, 9); }
    else if (z.form === 'hemd') { R(INK, -15, 9, 30, 6); R(c, -14, 10, 28, 4); R('#FFFFFF', -2, 10, 4, 4); }
    else if (z.form === 'schuhe') { R(INK, -10, 20, 9, 5); R(INK, 1, 20, 9, 5); R(c, -9, 21, 7, 3); R(c, 2, 21, 7, 3); }
    else if (F.DING_FORM[z.form]) F.maleDing(g, z.form, c, x + 17, y + 6, 2);
  }
  // >>> ibiza:zimmer  Warum: Die Ansicht legt die Gesichter der Gruppe noch einmal halb durchsichtig über Kronen und Schirme (view.js) und
  // deckte damit Hut, Brille, Hemd und Sonnenbrand zu. Alles, was an einer eigenen Figur zu sehen ist (Mitte 0/0), steht deshalb hier für beide.
  const getragen = u => Object.values(K.leibVon(S(), u.id).an).map(id => K.REG.dinge.get(id)).filter(Boolean); // jeder trägt seine eigenen Sachen
  function anFigur(g, u, t, an = getragen(u)) {
    const s = S(), { akt, pose, ids } = stand(u), A = akt?.form === 'weg' && K.REG.aktivitaeten.get(akt.id);
    if (strandDa()) maleHaut(g, s, u);
    maleSchlaf(g, K.aktivVon(s, u.id), t, u, !pose && !u.path?.length);
    if (pose?.art !== 'liegt') for (const D of an) kleidung(g, D, 0, 0);
    if (!['liegt', 'schwimmt'].includes(pose?.art)) maleStoff(g, s, u.id, t); // nass, sandig, Fleck
    leben.anFigur(g, u, stand(u));
    if (A?.traegt && u.i === ids[0]) F.maleDing(g, A.traegt.form || 'tuete', A.traegt.farbe || PAPER, 17, 6, 2); // was die Gruppe gerade schleppt (Aktivität weg)
    if (s.band !== 'ohne' && pose?.art !== 'liegt') { g.fillStyle = INK; g.fillRect(10, 8, 7, 7); g.fillStyle = s.band === 'gold' ? GOLD : '#3F8EF5'; g.fillRect(11, 9, 5, 5); }
    if (pose?.art === 'schwimmt' || schwimmt()) { g.fillStyle = 'rgba(63,142,245,.82)'; g.fillRect(-17, 3, 34, 13); g.fillStyle = 'rgba(255,255,255,.8)'; const w = Math.sin(t / 260 + u.i) * 3; g.fillRect(-17 + w, 3, 12, 2); g.fillRect(4 - w, 3, 11, 2); }
  }
  // <<<
  // Sprechblase in Weltpixeln, auf dem Bildschirm immer 10 bis 13 px Schrift: bricht um, bleibt ganz im Bild, links der Gesichter und Zoom-Knöpfe und unter der Uhr
  let fenster = null; // [Breite, Höhe] der Ansicht (licht)
  const umbruch = new Map(); // Text → Zeilen und Breite, gemessen wird nur einmal
  function zeilenVon(g, t) {
    let Z = umbruch.get(t);
    if (!Z) {
      const breit = x => g.measureText?.(x)?.width ?? x.length * 6, l = [];
      for (const w of t.split(' ')) { const n = l.length ? `${l.at(-1)} ${w}` : w; if (l.length && breit(n) <= 205) l[l.length - 1] = n; else l.push(w); }
      if (umbruch.size > 200) umbruch.clear();
      umbruch.set(t, Z = { l, w: Math.ceil(Math.max(...l.map(breit)) + 10), h: l.length * 13 + 3 });
    }
    return Z;
  }
  function maleBlase(g, x, y, t, boxen = null) {
    g.font = '700 11px sans-serif';
    const Z = zeilenVon(g, String(t)), z = v?.zoom || 1, f = Math.min(2, Math.max(Math.min(1, 13 / 11 / z), 10 / 11 / z)), w = Z.w * f, h = Z.h * f, cam = fenster && v?.cam, L0 = cam && cam.x - fenster[0] / 2 / z, O0 = cam && cam.y - fenster[1] / 2 / z;
    const bx = Math.round(cam ? Math.max(L0 + 8 / z, Math.min(L0 + (fenster[0] - 62) / z - w, x - w / 2)) : x - w / 2);
    let by = Math.round(y - h - 2);
    if (cam && y > O0) by = Math.max(by, Math.round(O0 + 58 / z));
    if (boxen) { // zwei reden zugleich: die spätere Blase steht darüber, Namen darunter fallen weg
      for (let n = 0; n < 8; n++) { const q = boxen.find(b => bx - 2 < b.x1 && bx + w + 2 > b.x0 && by - 2 < b.y1 && by + h + 2 > b.y0); if (!q) break; by = Math.round(q.y0 - h - 7); }
      boxen.push({ x0: bx - 2, x1: bx + w + 2, y0: by - 2, y1: by + h + 2 }); v.decke?.(bx - 2, by - 2, bx + w + 2, by + h + 2);
    }
    const sx = Math.max(5, Math.min(Z.w - 5, Math.round((x - bx) / f)));
    g.save(); g.translate(bx, by); g.scale(f, f);
    g.fillStyle = INK; g.fillRect(-2, -2, Z.w + 4, Z.h + 4); g.fillRect(sx - 3, Z.h, 6, 5);
    g.fillStyle = PAPER; g.fillRect(0, 0, Z.w, Z.h); g.fillRect(sx - 1, Z.h, 2, 3);
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; Z.l.forEach((q, i) => g.fillText?.(q, Z.w / 2, 8.5 + i * 13));
    g.restore();
  }
  function maleFx(g, e, TILE, t, boxen) {
    const k = (echt - e.t0) / e.ms, x0 = e.x * TILE, y0 = e.y * TILE, aus = k > 0.85 ? (1 - k) / 0.15 : 1;
    if (e.art === 'fliegt') for (let i = 0; i < e.n; i++) {
      const a = K.rnd(e.seed, i) * 6.283, d = (0.6 + K.rnd(e.seed, i, 1) * (e.r - 0.6)) * TILE, f = Math.min(1, k / (0.45 + K.rnd(e.seed, i, 2) * 0.25)), h = Math.sin(Math.PI * f) * (24 + K.rnd(e.seed, i, 3) * 26);
      g.globalAlpha = aus; F.maleDing(g, e.was || 'krug', e.farbe || GOLD, x0 + Math.cos(a) * d * f, y0 + Math.sin(a) * d * f * 0.6 - h, 1.5); g.globalAlpha = 1;
      if (f >= 1 && e.pfuetze !== false && (e.was || 'krug') === 'krug') { g.fillStyle = `rgba(242,201,76,${(0.5 * aus).toFixed(2)})`; g.fillRect(Math.round(x0 + Math.cos(a) * d - 5), Math.round(y0 + Math.sin(a) * d * 0.6 + 6), 12, 3); }
    } else if (e.art === 'spritzt') for (let i = 0; i < e.n; i++) {
      const a = K.rnd(e.seed, i) * 6.283, d = (0.3 + K.rnd(e.seed, i, 1)) * e.r * TILE * k, h = Math.sin(Math.PI * k) * (10 + K.rnd(e.seed, i, 2) * 22);
      g.fillStyle = e.farbe || '#9fd0ea'; g.globalAlpha = 1 - k * 0.6; g.fillRect(Math.round(x0 + Math.cos(a) * d), Math.round(y0 + Math.sin(a) * d * 0.5 - h), 3, 3); g.globalAlpha = 1;
    } else if (e.art === 'steigt') for (let i = 0; i < e.n; i++) {
      const kk = (k * 1.4 + i / e.n) % 1, x = x0 + (K.rnd(e.seed, i) - 0.5) * 22 + Math.sin(t / 300 + i) * 4, y = y0 - 14 - kk * 44, Z = TEILCHEN[e.was || 'rauch'];
      g.globalAlpha = (1 - kk) * aus;
      if (Z) { g.fillStyle = e.farbe || Z[0]; for (let j = 1; j < Z.length; j++) g.fillRect(Math.round(x + Z[j][0] * 2), Math.round(y + Z[j][1] * 2), Z[j][2] * 2, Z[j][3] * 2); } else F.maleDing(g, e.was, e.farbe, x, y, 1.5);
      g.globalAlpha = 1;
    } else if (e.art === 'ruft' && e.text) maleBlase(g, x0, y0 - 30 - Math.min(1, k * 6) * 6, e.text, boxen);
  }
  const hopst = p => fx.some(e => e.art === 'jubelt' && e.karte === karteId && Math.hypot(e.x - p.x, e.y - p.y) <= e.r);
  const DURCH = 7;
  // Wo draußen etwas über den Köpfen hängt (Kronen, Schirme, Segel): einmal aus der gröbsten Stufe der Deck-Ebene gelesen, vier Punkte je Feld.
  // Nur dort muss eine Figur doppelt gezeichnet werden. Ohne Bilder (Tests) oder bis sie da sind, gilt überall „darunter“
  let dach = null;
  function dachLaden() {
    const B = env.karten.out?.bake;
    if (dach || typeof document === 'undefined' || !B) return;
    const G0 = W.N.G.out, w = G0.w * 4, h = G0.h * 4;
    dach = { w, h, a: null };
    Promise.all([[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => new Promise((res, nein) => { const im = new Image(); im.onload = () => res([im, x, y]); im.onerror = nein; im.src = `${B.dir}/top-3-${x}-${y}.webp?v=${B.v}`; }))).then(l => {
      const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), q = c.getContext('2d', { willReadFrequently: true });
      for (const z of l) q.drawImage(z[0], z[1] * 512, z[2] * 512);
      const d = q.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
      for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 60 ? 1 : 0;
      dach.a = a;
    }).catch(() => setTimeout(() => { dach = null; }, 5000)); // später noch einmal
  }
  const unterDach = p => { if (unterSchirm(p.x, p.y)) return true; if (!dach?.a) return true; const x = Math.floor(p.x * 4), y = Math.floor((p.y - 0.3) * 4), at = (a, b) => dach.a[(y + b) * dach.w + x + a]; return !!(at(0, 0) || at(-2, -1) || at(2, -1) || at(0, -3)); };
  // Goldene Punkte am Boden zeigen den Weg zum gewählten Ziel (Hotelplan: „Weg zeigen“, Ankunft)
  function maleWegweiser(g, TILE, t) {
    const ort = S().flags['ziel-ort'], u = fuehrer();
    if (!ort || !u || !W) return;
    const id = K.ortRef(ort, kx());
    const Pu = !ORTE[id] && K.ortDaten(id)?.spots.treff[0]; // ein Punkt statt eines Orts: Da ist man erst, wenn man davorsteht
    if (Pu ? K.ortDaten(id).map === karteId && Math.hypot(Pu[0] - u.x, Pu[1] - u.y) < 1.6 : orte.has(id)) { delete S().flags['ziel-ort']; wegweiser = null; return; }
    const w0 = wegweiser, i0 = w0?.i ?? 0, nah = w0?.karte === karteId && w0.ort === id ? Math.hypot(w0.w.pts[i0][0] - u.x, w0.w.pts[i0][1] - u.y) : 99;
    if (nah > 5) { const z = reiseZiel(id), l = z && F.reiseweg(W, { karte: karteId, x: u.x, y: u.y, tuer: herVon(karteId) }, z)[0]; if (!l) { if (zielHier(id)) delete S().flags['ziel-ort']; return; } wegweiser = { ort: id, karte: karteId, w: F.wegVon(W, l), i: 0 }; } // kein Weg: vergessen. Liegt das Ziel nur gerade woanders (Hotel, während die Gruppe in der Stadt, auf dem Dach, im Tunnel oder unter Wasser ist), bleibt es gemerkt
    const R = wegweiser, P = R.w.pts;
    let best = 1e9; for (let i = Math.max(0, R.i - 6); i < Math.min(P.length, R.i + 14); i++) { const d = Math.hypot(P[i][0] - u.x, P[i][1] - u.y); if (d < best) { best = d; R.i = i; } }
    malSpur(g, [[u.x, u.y], ...P.slice(R.i + 1, R.i + 26)], { TILE, t });
  }
  function maleZug(g, x, y, i) { // Lok und Wagen des Bummelzugs, je einer unter jedem Rüther
    const R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x + a), Math.round(y + b), w, h); }, c = i ? ['#F4E8C8', '#F2C94C', '#3FC1B0'][i % 3] : '#B03B2B';
    R(INK, -21, -4, 42, 26); R(c, -19, -2, 38, 18); R('#FFFFFF', -19, 6, 38, 3); for (const a of [-16, 6]) { R(INK, a, 16, 10, 9); R('#9AA0A6', a + 3, 19, 4, 3); }
    if (!i) { R(INK, 12, -16, 8, 14); R('#F2C94C', 14, -14, 4, 4); }
  }
  // Was eine Bildschicht (js/ibiza/bild) wissen muss
  const bildC = (view, t) => ({ L, t, echt, view, TILE: v?.TILE || 32, US: v?.st.mission.unitScale || 1, karte: karteId, s: S(), hell: lichtJetzt(), freie, u: fuehrer(), v, reise: !!reise, W, ORTE, kx, effekt, fertig, sag, blase: (p, text) => blase({ art: 'steht', x: p.x * (v?.TILE || 32), y: p.y * (v?.TILE || 32) - (karteId === 'out' ? 12 : 0) }, text) });
  function male(ebene, g, view, t) {
    const TILE = v.TILE, US = v.st.mission.unitScale || 1, s = S();
    if (ebene === 'boden') {
      schichten('boden', karteId, g, bildC(view, t));
      if (!reise) maleWegweiser(g, TILE, t); // unter allen Figuren, nie auf einem Gesicht
      if (bildRect && (Math.abs(bildRect.x0 - view.x0) > 5 || Math.abs(bildRect.y0 - view.y0) > 5 || Math.abs(bildRect.x1 - view.x1) > 5)) sichtAb = Math.min(sichtAb, echt); // die Kamera ist weitergezogen
      if (!bildRect || sichtAb <= echt) bildRect = { x0: view.x0, y0: view.y0, x1: view.x1, y1: view.y1 };
      for (const q of Vf.hindernisse) if (q.karte === karteId) for (let i = 0; i < 5; i++) F.maleDing(g, q.form, q.farbe, (q.x + (K.rnd(7, i) - 0.5) * q.r * 1.6) * TILE, (q.y + (K.rnd(8, i) - 0.5) * q.r * 1.2) * TILE, 2.2 * US);
      for (const T of trupps) { const f = von(T, 'akt')?.fig; if (f) maleBlick(g, f, G().frei, TILE, t); }
      const u = fuehrer(), k = kx();
      for (const q of punkteJetzt()) {
        if (q.x < view.x0 || q.x > view.x1 || q.y < view.y0 || q.y > view.y1) continue;
        if (q.p.ablage) { const a = q.p.ablage; F.maleDing(g, a.form || 'handtuch', a.farbe || F.lookVon(a.fig, null).hemd, q.x * TILE, q.y * TILE, 3 * US); continue; }
        if (q.p.zeichne?.form) F.maleDing(g, q.p.zeichne.form, q.p.zeichne.farbe, q.x * TILE, q.y * TILE, (q.p.zeichne.gross ?? 2.5) * US); // ein Ding liegt oder steht da (Sandsack, Koffer, Schild)
        if (q.p.fzg) { if (q.p.fzg !== S().in) maleFahrzeug(g, K.REG.fahrzeuge.get(q.p.fzg), q.x * TILE, q.y * TILE, t, US); continue; }
        if (q.p.schirm && q.p.mass) { g.save(); g.translate(Math.round(q.x * TILE), Math.round(q.y * TILE)); g.scale(q.p.mass[0] * TILE / 26, q.p.mass[1] * TILE / 18); maleSchirm(g, schirmJetzt(q.p), 0, 0, t); g.restore(); continue; } // hängt an der Wand: deckt den gemalten Schirm genau ab (26 × 18 mit Rahmen)
        if (q.p.schirm) { maleSchirm(g, schirmJetzt(q.p), q.x * TILE, q.y * TILE - 10, t, US); continue; }
        if (q.p.klein && (!u || Math.hypot(q.x - u.x, q.y - u.y) > 9)) continue; // Liegen und Co. erst aus der Nähe
        if (q.p.bild) { const im = v.img(`art/${q.p.bild}.png`); if (im) g.drawImage(im, Math.round(q.x * TILE - 14 * US), Math.round(q.y * TILE - 14 * US), 28 * US, 28 * US); }
        if (q.p.tun?.platz) {
          const st = q.st || K.platzStand(q.p.tun.platz[0], q.p.tun.platz[1], k);
          if (st.wer === 'ich' || st.wer === 'spieler') { F.maleDing(g, 'handtuch', st.wer === 'ich' ? TEAL : '#E0634C', q.x * TILE, q.y * TILE, 3 * US); continue; }
          if (st.wer) continue; // besetzt: kein Zeichen (da liegt jemand oder ein Handtuch)
        }
      }
    } else if (ebene === 'figuren') {
      const u = fuehrer(), api = { img: v.img, faceFrame: v.faceFrame };
      gezeigt = W ? F.sichtbar(W, L, karteId, view, { n: 3 }, v.st.units.map(q => ({ x: q.x, y: q.y }))).filter(o => !anstehend(o.fig)) : [];
      gezeigt.sort((a, b) => a.p.y - b.p.y); const namenAus = !!blick()?.ohneSchilder; // eine Bildschicht führt die Kamera und will keine Schilder (view.js lässt die Ortsnamen weg): auch keine Namen über den Leuten
      for (const o of gezeigt) {
        let { fig, p } = o;
        if (p.pi >= 0 && meine.has(`${p.x},${p.y}`)) p = o.p = { ...p, x: p.x + 0.75, y: p.y + 0.2, haltung: 'steht', pi: -1, verdraengt: true }; // ihr Platz gehört jetzt der Gruppe: sie steht daneben
        if (fig.schaut?.bis > echt && !p.geht) p = o.p = { ...p, dx: fig.schaut.x - p.x };
        if (hopst(p)) p = o.p = { ...p, hops: true };
        const x = p.x * TILE, y = p.y * TILE + 12;
        if (Vf.dabei(fig) && Vf.wagen()) maleFahrzeug(g, { zeichne: { form: 'caddy', farbe: '#FFFFFF' } }, x, y + 4 * US, t, US * 1.3); // die Security hat auch einen
        F.male(g, fig, p, x, y, t, api, US); if (L.wetter.regen && (K.aussen(karteId) || imFreien(p))) F.maleSchutz(g, fig, p, x, y, US); if (p.haltung !== 'liegt') v.waten?.(p.x, p.y, US * 0.9); // ibiza:missionen: wer im Hochwasser steht, watet
        const nah = u && Math.hypot(p.x - u.x, p.y - u.y) < 7;
        if (nah && !namenAus && fig.def.name && (fig.def.gesicht || fig.def.zeigName) && !(fig.lokal?.zu && trupps.some(T => von(T, 'akt')?.fig === fig)) /* aufgehalten: Da stehen die Sprechblasen */) v.label(x, y - (fig.def.gesicht ? 58 : 46) * US /* über dem echten Gesicht, nicht darauf */, fig.def.name, PAPER, 11);
        if (startFig.has(fig.def.id)) zeichen(g, 'ausruf', x, y - 34 * US, t, false);
      }
      schichten('figuren', karteId, g, bildC(view, t));
      // die Gruppe selbst: Fahrzeug unter ihr, Körper zur Haltung (das echte Gesicht zeichnet die Ansicht darüber)
      for (const q of v.st.units) { const T = stand(q); if (T.reise?.art === 'zug') { const p = v.upos(q); maleZug(g, p.x * TILE, p.y * TILE + 8, T.ids.indexOf(q.i)); } }
      // >>> ibiza:fahrt  Warum: Wer im Wäschewagen sitzt, sitzt darin und nicht davor: verdeckt: true zeichnet das Fahrzeug über die Gesichter (Ebene „oben“)
      if (!K.REG.fahrzeuge.get(s.in)?.verdeckt) maleUnseres(g, t);
      // <<<
      for (const q of v.st.units) {
        const { pose } = stand(q);
        if (!pose || q.versteckt || pose.art === 'steht' || stehtAllein(pose, q)) continue;
        const p = v.upos(q), x = Math.round(p.x * TILE), y = Math.round(p.y * TILE), hemd = getragen(q).find(D => D.platz === 'oben')?.zeichne?.farbe || TEAL, haut = strandDa() ? hautFarbe(s, q.id) : '#F6C9A8', R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x + a * US), Math.round(y + b * US), Math.round(w * US), Math.round(h * US)); };
        if (pose.art === 'sitzt') { R(INK, -9, 10, 18, 11); R(hemd, -8, 11, 16, 9); R(INK, -9, 19, 7, 9); R(INK, 2, 19, 7, 9); R(haut, -8, 20, 5, 7); R(haut, 3, 20, 5, 7); }
        else if (pose.art === 'liegt') { R(INK, 12, -7, 27, 14); R(hemd, 13, -6, 14, 12); R(haut, 27, -5, 11, 4); R(haut, 27, 1, 11, 4); }
      }
    } else if (ebene === 'oben') {
      for (const u of v.st.units) {
        if (u.versteckt) continue; // unit.versteckt: eine Bildschicht zeichnet ihn selbst (Mitfahrer im Zug)
        const p = v.upos(u), x = p.x * TILE, y = p.y * TILE - 2;
        g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(US, US); if (stand(u).pose?.art === 'liegt') g.rotate(haltung(u)?.dreh || 0); // wie das Gesicht darunter
        anFigur(g, u, t);
        g.restore();
      }
      if (K.REG.fahrzeuge.get(S().in)?.verdeckt) maleUnseres(g, t);
    } else if (ebene === 'ganz-oben') { // über Baumkronen und Sonnenschirmen: Was gesagt wird, muss man lesen können
      const u = fuehrer(), api = { img: v.img, faceFrame: v.faceFrame }, hell = lichtJetzt();
      const kante = Licht ? Licht.kante(v.cam, v.zoom) : -Infinity; g.save();
      if (kante > view.y0 * TILE) { g.beginPath(); g.rect(view.x0 * TILE - 99, kante, (view.x1 - view.x0) * TILE + 198, (view.y1 - view.y0) * TILE + 198); g.clip(); } // Fenster und Lampen leuchten nicht in den Himmelsstreifen
      Licht?.punkte(g, hell, view, v.zoom, t);
      schichten('kronen', karteId, g, bildC(view, t)); g.restore();
      // Kronen und Schirme um die Gruppe werden durchscheinend: Wer darunter sitzt, ist noch einmal halb zu sehen (nur nicht über den echten Gesichtern der Gruppe)
      if (karteId === 'out' && u) { dachLaden(); let n = 0; g.globalAlpha = 0.55 * (1 - 0.55 * hell.dunkel); /* liegt über der Nacht */ for (const o of gezeigt) if (Math.hypot(o.p.x - u.x, o.p.y - u.y) < DURCH && unterDach(o.p) && v.st.units.every(q => { const z = v.upos(q); return Math.abs(z.x - o.p.x) > 1.05 || o.p.y - z.y > 1.7 || z.y - o.p.y > 1; }) && n++ < 36) F.male(g, o.fig, o.p, o.p.x * TILE, o.p.y * TILE + 12, t, api, US); g.globalAlpha = 1; }
      if (echt >= zeichenAb) { zeichenAb = echt + 300; zeichenL = Zei.platziere(Zei.auswahl(punkteJetzt(), u, kx()), v.st.units.map(q => v.upos(q))); }
      if (!blatt || unterwegs()) for (let i = zeichenL.length - 1; i >= 0; i--) { const q = zeichenL[i]; if (q.x > view.x0 && q.x < view.x1 && q.y > view.y0 && q.y < view.y1) Zei.male(g, q, q.x * TILE, q.y * TILE, t); }
      const erstes = blatt ? null : zeichenL.find(q => q.stufe === 'voll' && q.d < 2.6); // das nächste hat einen Namen
      if (erstes?.p.name) v.label(erstes.sx * TILE, erstes.sy * TILE - 26, erstes.p.name, PAPER, 12);
      for (const T of trupps) for (const [, st] of von(T, 'wach')) if (st.fig && st.t > 0) { const o = gezeigt.find(q => q.fig === st.fig); if (o) zeichen(g, st.t > 400 ? 'ausruf' : 'frage', o.p.x * TILE, o.p.y * TILE - 26 * US, t, false); }
      for (const q of Vf.zeichen()) zeichen(g, q.name, q.x * TILE, q.y * TILE - 26 * US, t, false);
      if (anliegen) { const o = gezeigt.find(q => q.fig === anliegen.fig); if (o) zeichen(g, 'frage', (o.p.x + 0.9) * TILE, o.p.y * TILE + 4, t, false); }
      const boxen = v.st.units.map(q => { const p = v.upos(q); return { x0: p.x * TILE - 15, x1: p.x * TILE + 15, y0: p.y * TILE - 17, y1: p.y * TILE + 13 }; }); // nie auf einem Gesicht der Gruppe
      for (const e of fx) if (e.karte === karteId) maleFx(g, e, TILE, t, boxen);
      const B = blick(); // ohneBlasen: Aus der Höhe hört man unten keinen reden · vorhang: was das ganze Bild verdeckt (Leinwand, Schacht, Fenster), liegt über allen Schichten, Zeichen und Blasen
      if (!B?.ohneBlasen) for (const b of blasen) { if (b.ab > echt) continue; const o = gezeigt.find(q => q.fig === b.fig) || (b.fig.art && { fig: { def: {} }, p: { x: b.fig.x / TILE, y: (b.fig.y + (karteId === 'out' ? 12 : 0)) / TILE } }); if (o) maleBlase(g, o.p.x * TILE, o.p.y * TILE - (o.fig.def.zeigName || o.fig.def.gesicht ? 50 : 34) * US, b.text, boxen); }
      B?.vorhang?.(g, bildC(view, t));
    }
  }
  // Haltung einer eigenen Figur für die Ansicht (js/quest/view.js drawUnits): liegt = gedreht, sitzt = etwas tiefer
  const stehtAllein = (pose, u) => { const i = pose.wer.indexOf(u?.i); return i < 0 || pose.pl[i]?.art === 'steht'; }; // auf der Bühne oder erst später dazugekommen
  const haltung = u => { const { reise, pose } = stand(u); if (schwimmt()) return { dreh: Math.sin(echt / 500 + (u?.i || 0)) * 0.05, dy: 2, nass: true }; return reise?.art === 'fuss' && !reise.halt ? { dreh: Math.sin(echt / 75 + (u?.i || 0) * 1.7) * 0.1, dy: -Math.abs(Math.sin(echt / 75 + (u?.i || 0) * 1.7)) * 4 } : !pose || stehtAllein(pose, u) ? null : pose.art === 'liegt' ? { dreh: -Math.PI / 2, dy: 0 } : pose.art === 'sitzt' ? { dreh: 0, dy: 3 } : pose.art === 'schwimmt' ? { dreh: Math.sin(echt / 500) * 0.05, dy: 2, nass: true } : { dreh: 0, dy: 0 }; };
  // Tag und Nacht (licht.js), innen schwächer (orte: { '<raum>': { licht: 0..1 } }, Vorgabe 0,45; unter freiem Himmel wie draußen). Ereignisse können den
  // Strom abstellen (ohneStrom: true) oder Sternschnuppen bringen (schnuppen: true)
  const laeuft = was => L.ereignisse.some(id => K.REG.ereignisse.get(id)?.[was]);
  function lichtJetzt() {
    const Rs = karteId === 'out' ? [] : K.regelnFuer(karteId, false);
    const l = lichtFuer(L.min, { draussen: K.aussen(karteId) || Rs.some(R => R.frei), licht: Rs.find(R => R.licht != null)?.licht ?? 0.45, grau: v?.wolken?.() ?? 0, strom: !laeuft('ohneStrom') || (karteId !== 'out' && K.aktivVon(S()).includes('weltlauf-notlicht')) });
    return SCHICHTEN.reduce((a, x) => x.hell?.(a, L, karteId, v) || a, l); // Gewitter: dunkel, taghell, schwarz im Auge
  }
  // Bereiche einer Karte mit Dach, die unter freiem Himmel liegen (orte: { '<bereich>': { frei: true } }): Dort gilt das Licht von draußen, Regen treibt die Schirme auf
  let freie = [];
  const imFreien = p => freie.some(([a, b, c, d]) => p.x >= a && p.x < c + 1 && p.y >= b && p.y < d + 1);
  function licht(vw, vh, t) {
    fenster = [vw, vh];
    const l = lichtJetzt(), extra = v.st.units.map(q => { const p = v.upos(q); return [p.x, p.y, 4.2, [1, 0.92, 0.78], 0.34]; }); // um die Gruppe bleibt es heller
    if (l.dunkel > 0) {
      extra.push(...schichtLicht(karteId, bildC(bildRect || { x0: 0, y0: 0, x1: 0, y1: 0 }, t)));
      for (const { fig, p } of gezeigt) if (fig.def.gesicht || fig.def.zeigName) extra.push([p.x, p.y, 2.2, [1, 0.92, 0.78], 0.5]); // echte Gesichter erkennt man auch nachts
      const B = karteId === 'out' && l.lampen > 0 && L.ereignisse.some(id => /show/.test(id) && Wege.ortVon(id, L) === 'the-stage') && ORTE['the-stage']?.spots?.buehne; // Scheinwerfer wechseln die Farbe, solange auf der Bühne etwas läuft
      for (const [i, q] of (B || []).entries()) extra.push([q[0] + Math.sin(t / 900 + i * 2) * 2, q[1] + 1, 5, [[1, 0.35, 0.5], [0.4, 0.6, 1], [1, 0.85, 0.35], [0.5, 1, 0.6]][(Math.floor(t / 1600) + i) % 4], 0.8]);
    }
    Licht?.male({ l, cam: v.cam, zoom: v.zoom, vw, vh, t, extra, schnuppen: laeuft('schnuppen'), immer: !!warten && !warten.schlange, ...(freie.length && { freie, dort: lichtFuer(L.min, { grau: v?.wolken?.() ?? 0, strom: !laeuft('ohneStrom') }) }) });
  }
  // Blitz und Blende der Effekte (Bildschirmkoordinaten). Das Schwanken und die Farben macht die Oberfläche über CSS (ui.sicht).
  function schirm(g, vw, vh) {
    for (const e of fx) {
      if (e.karte !== karteId || (e.art !== 'blitzt' && e.art !== 'blende')) continue;
      const k = (echt - e.t0) / e.ms, al = e.art === 'blitzt' ? (1 - k) * 0.85 : Math.sin(Math.PI * Math.min(1, k)) ** 0.5;
      g.globalAlpha = Math.max(0, Math.min(1, al)); g.fillStyle = e.farbe || (e.art === 'blitzt' ? '#FFFFFF' : '#0b1016'); g.fillRect(0, 0, vw, vh); g.globalAlpha = 1;
    }
  }
  function hud() {
    const s = S();
    const l = sortiert(s), n = Wege.naechster(kx()), z = s.flags['ziel-ort'], neu = hudNeu; hudNeu = [];
    const stadt = K.fern(karteId), los = stadt ? null : L.ereignisse.map(id => K.REG.ereignisse.get(id)).find(E => E.chance != null && !E.in && E.dauer < 200 && E.paket === 'weltlauf'); // Ungeplantes steht da, solange es läuft (Feueralarm, Stromausfall)
    const leute = (v?.st.units.length > 1 ? v.st.units : []).map(u => { const T = stand(u), vorn = ich.ids.includes(u.i); // je Gesicht: gesteuert? wartet etwas auf ihn? wie weit ist er?
      return { i: u.i, id: u.id, name: nameVon(u), an: vorn, fort: !!T.fort, not: T.fort ? null : Kleider.drang(s, u.id, K.aussen(karteId)), ruf: !vorn && (!!T.fort || !!T.tuer || (!!T.blatt && !['akt', 'warte', 'reise'].includes(T.blatt.art))), schl: K.aktivVon(s, u.id).includes('zimmer-eingenickt'), geht: !vorn && !T.pose && !!(T.reise || T.ziel || u.path?.length), k: T.akt ? Math.round((T.akt.fig ? 1 - aktStand(T.akt) : aktStand(T.akt)) * 10) * 10 /* aufgehalten: läuft ab */ : T.warte ? Math.round((L.ms - T.warte.von) / (T.warte.bis - T.warte.von) * 10) * 10 : null }; });
    for (const l of leute) { const T = trupps.find(t => t.ids.includes(l.i)); l.bleib = !!T?.bleib; l.tut = l.an || !T ? null : leben.zeichen(T); } // Eigenleben: das Zeichen unten links am Gesicht
    return { leute, zeit: L.zeit, tag: WT_NAME[K.WT[L.wt]], phase: los?.name || Wege.phaseWort(L.phase, karteId) /* in der Stadt die Tageszeit statt „Poolzeit“, kein Alarm und kein Themenabend der Anlage */, los: !!los, thema: stadt ? '' : Object.values(K.REG.themen).find(t => t.id === L.thema)?.name || '', wetter: karteId === 'out' && strandDa() && sonnig(L) && kx().schatten(s.wer) ? 'Schatten' : WETTER_NAME(L), ort: ortName,
      zust: l.map(id => ({ id, name: K.REG.zustaende.get(id).name, art: K.REG.zustaende.get(id).art || '' })), neu, naechstes: n ? `${K.hhmm(n.von)} ${n.name}` : '', ziel: z && !K.REG.knoepfe?.some(x => x.ort?.(kx()) === z && K.gilt(x.wenn, kx())) /* Knopf mit ort: Er führt schon dorthin */ && zielHier(K.ortRef(z, kx())) ? Wege.nameVon(z, s) : '', akt: akt ? K.REG.aktivitaeten.get(akt.id).name : '', band: s.band, fzg: s.in ? K.REG.fahrzeuge.get(s.in)?.name || '' : '', jagd: Vf.jagt(ich.ids) ? Vf.hud() : null, knoepfe: api.knoepfe().map(x => x.name).join() /* ändert sich nur ein Knopf, baut ui.js ihn trotzdem gleich neu */ };
  }
  // Die Ansicht meldet eine Ibiza-Karte: Weltebene für diese Karte (null = keine Ibiza-Karte)
  function betritt(st, view) {
    for (const x of SCHICHTEN) x.geht?.(); // die alte Ansicht ist weg: Eine Schicht, die Figuren oder Kamera führt, gibt sie her
    const id = karteVon(st.mission);
    if (!id || !env.karten[id]) return null; // nur die Karten der Welt, keine Mission
    if (reise && reise.legs[reise.i]?.karte !== id) reise = null; // eine Reise geht durch Türen weiter
    if (warten) warten = null;
    v = view; karteId = id; ziel = null; Licht = v.lichtEl ? createLicht(id, st.w, st.h, (x, y) => st.tiles[y * st.w + x], v.lichtEl, ORTE) : null; freie = K.aussen(id) ? [] : Object.keys(ORTE).filter(o => o !== id && ORTE[o].map === id && K.istFrei(o)).map(o => ORTE[o].rect); zeichenL = []; zeichenAb = 0; wegweiser = null; gezeigt = []; sichtAb = 0; bildRect = null; orte = new Set(); pose = null; letztOk = null; walk0 = st.walk || null; fx = []; blasen = []; wach.clear(); nahDa.clear(); umAb = echt + 400; anliegen = null; daAb = echt; ruheBis = Math.max(ruheBis, echt + 8000);
    const quer = !!akt && !!K.REG.aktivitaeten.get(akt.id)?.quer; // aktivitaet.quer: Eine Fahrt führt aus der Halle ins Freie und zurück
    if (akt?.form !== 'weg' && !quer) { if (akt) aktEnde(); akt = null; } // nur „etwas von A nach B bringen“ geht über Türen hinweg
    for (const f of [gehalten, ...trupps.flatMap(T => [von(T, 'gehalten'), von(T, 'akt')?.fig]), ...geholt.map(x => x.fig)]) if (f) f.lokal = f.q = f.c = null; // wer mit uns sprach oder zu uns kam, ist wieder bei seinem Plan (wer uns im Gespräch wegschickte, stand sonst stundenlang da)
    if (W && andere().some(T => T.akt?.schlange)) F.gastRaus(W);
    const jagt = Vf.jagt(ich.ids); gehalten = null; geholt = []; gast = null; einTrupp();
    blatt = null; warte = null;
    for (const f of K.REG.figuren.values()) { if (f.gesicht) v.loadImg?.(`sprites/${f.gesicht}.png`); if (f.bild) v.loadImg?.(`art/${f.bild}.png`); }
    // >>> ibiza:familie  Warum: Die weiteren Bilder einer gezeichneten Figur (bilder, figuren.js male) müssen wie ihr bild vorab geladen sein
    for (const f of K.REG.figuren.values()) for (const b of Object.values(f.bilder || {})) v.loadImg?.(`art/${b}.png`);
    // <<<
    for (const D of [...K.REG.dinge.values(), ...K.REG.punkte.values(), ...K.REG.fahrzeuge.values()]) for (const b of [D.zeichne?.bild, D.bild]) if (b) v.loadImg?.(`art/${b}.png`);
    // >>> ibiza:gastro  Warum: die Bilder dieses Programms vorladen wie alle anderen Bilder der Pakete
    for (const P of K.REG.punkte.values()) for (const e of arr(P.schirm)) if (e.bild) v.loadImg?.(`art/${e.bild}.png`);
    // <<<
    // Die Ansicht braucht 2 × 2 freie Felder zum Absetzen (js/app.js outsideAt), im Zimmer gibt es die nicht: Wer versetzt wurde oder dort weitermacht, steht genau an seiner Stelle
    if (landung?.karte === id) setzeGruppe(Math.floor(landung.x) + 0.5, Math.floor(landung.y) + 0.5);
    landung = null; if (quer) poseAus(K.REG.aktivitaeten.get(akt.id), null, 'akt');
    if (jagt) Vf.karte(id); else Vf.aus();
    ui ||= env.ui?.(view.stage, api) || null;
    ui?.an(view.el);
    takt(0, true); fortNeu(); meineNeu(); // schon im ersten Bild liegt keiner auf unserer Liege
    const s = S(), z = s.in && s.fzg[s.in], g = G();
    if (s.in && z?.karte === id && (z.tag === L.tag || z.bis >= L.tag) && g) { const f = F.naheFrei(g, z.x, z.y, 6, fzgWasser() ? g.wasser : g.frei); setzeGruppe(f[0] + 0.5, f[1] + 0.5); fahre(); ortNeu(); } // man saß im Boot: weiter an Bord
    else s.in = null;
    ui?.hud(hud()); if (akt) zeige(null);
    if (reise && !akt) { blatt = { art: 'reise', name: reise.name, zug: reise.art === 'zug' }; ui?.blatt(blatt); }
    if (vorhin) sag(vorhin.t, vorhin.ms);
    vorhin = null; sichern(); // gleich gespeichert: Wer durch eine Tür geht und neu lädt, steht hinter der Tür
    return { takt, male, schirm, licht, lichtJetzt, blick, dichte: K.weltDef().dichte, tipp, waehleWer, haltung, gaeste, anFigur, umschauen, haus, marken, wort: K.weltWort /* festes Wort der Ansicht: wort(schlüssel, heutiger Text) */, himmel: K.weltDef().wetter && (() => { const { rain = 0, dark = 0, sun = 0, storm = 0, ohneRegen } = K.weltDef().wetter(env.now(), L) || {}, { phase, level, ...G } = himmelJetzt(env.now()) || {} /* das laufende Gewitter malt sein eigenes */; return { rain, dark, sun, storm, ...(ohneRegen && { ohneRegen }), ...G }; }) /* zweite Welt: ihr Wetter im Bild (view.js wxFrame), ohne Phase und Pegel: Die lösen Ibizas Ansagen und die Flut aus */, wer: () => ich.ids, frei: () => !!env.karten[karteId]?.welt?.frei || K.regelnFuer(karteId, false).some(R => R.frei), verlaesst() { sichern(); loesePose(); ui?.aus(); env.klang?.({ dumpf: 0 }); env.kulisse?.(null); kulKey = null; if (v === view) v = null; } };
  }
  // Tür: darf die Reisegruppe in diesen Raum? (Öffnungszeiten, Bändchen, Dresscode, Zustand)
  // wer: diese Figur steht an der Tür · nochmal(): derselbe Schritt noch einmal, wenn vorher einer gefragt oder geholt werden muss
  function darfDurch(ziel0, { wer = null, nochmal = null } = {}) {
    const feld = F.tuerZiel(ziel0), target = feld && feld.karte !== 'out' ? feld.karte : ziel0; // eine Tür auf ein Feld ('<karte>:<x>,<y>') folgt den Regeln der Karte, auf die sie führt; nach draußen fragt keiner
    for (const x of SCHICHTEN) { const nein = x.tuer?.(target, karteId); if (nein) { ziel = null; reise = null; sag(nein); return false; } } // eine Bildschicht, die gerade ein Spiel in der Welt führt (Rennen im Gang), hält die Türen am Rand zu: tuer(ziel, karte) → Satz oder nichts
    const T = wer != null && trupps.find(t => t.ids.includes(wer)), kennt = ORTE[target] || K.REG.orte.has(target), dann = nochmal || (() => { if (kennt) reiseNach(target); });
    if (T && T !== ich) { T.tuer = dann; mit(T, () => sag(`steht vor der Tür${kennt ? ` (${Wege.nameVon(target, S())})` : ''} und wartet auf euch.`, 3000)); return false; } // hinein geht es nur zusammen: Er wartet, bis man zu ihm wechselt
    if (!kennt) return alleMit(dann);
    const z = K.zugang(target, kx());
    if (!z.ok) { ziel = null; reise = null; tuerZu(target, z); return false; }
    if (schlangeFragt(target)) { ziel = null; reise = null; return false; }
    for (const P of K.REG.pakete.values()) if (P.vorTuer && !P.vorTuer(kx(), { ziel: ziel0, nochmal: dann })) return false; // ein Paket hält die Tür auf (Aufzug: erst der Hub) und ruft danach nochmal()
    return alleMit(dann);
  }
  // >>> ibiza:missionen  Warum: Startpunkte findet man an ihrem Ort. Marke: Ausruf = jetzt spielbar, Frage = gerade nicht (Antippen sagt, wann), Stern =
  // geschafft. Die Übersichtskarte (view.js drawMini) zeigt nur, was man schon einmal gesehen hat; was drinnen liegt, an der Tür dorthin.
  const startZeichen = id => (S().missionen[id]?.done ? 'stern' : K.missionOffen(id, kx()).ok ? 'ausruf' : 'frage'); // wie in zeichen.js auswahl
  function marken() {
    allePunkte();
    const s = S(), k = kx(), T = env.karten.out?.doors || {};
    return punkte.filter(p => p.start && s.flags[`missionen-da-${p.start}`] && K.gilt(p.wenn, k)).map(p => { const o = p.karte === karteId ? p.orte[0] : karteId === 'out' ? T[p.karte] : null; return o && { x: o[0], y: o[1], id: p.start, farbe: { stern: TEAL, ausruf: GOLD, frage: PAPER }[startZeichen(p.start)] }; }).filter(Boolean);
  }
  // <<<
  // >>> ibiza:missionen  Warum: ein Nachspiel nach einer Mission (start.danach = [Gesprächsquellen]): öffnet sich von selbst, Seite für Seite,
  // sobald die Gruppe wieder in der Welt steht. Das Finale erzählt damit den Urlaub zurück.
  let nachher = [];
  const nachspiel = () => { if (nachher.length && !blatt && v && (nachher[0].gleich || echt >= daAb + 8000)) { const R = nachher.shift(); oeffneRede(R); if (R.liegt) poseAus(R.liegt, null, 'blatt'); } }; // gleich: der Morgen nach dem Schlafen, den hat man selbst gewollt · liegt: draußen geschlafen, man liegt noch da, bis man es gelesen hat
  // <<<
  function missionEnde(id, summary) { const k = kx(), r = K.missionEnde(id, summary, k); if (r?.ok) nachher = [...(K.REG.starts.get(id).danach || [])]; fertig(k); env.persist?.(); return r; }
  // Zum Testen stellen: { zeit: '18:30', tag: 'sa', wetter: 'regen', werte: { pegel: 70 }, gib: { dosenbier: 3 }, band: 'gold', flag: {…}, neu: true,
  //   ereignis: '<kennung>' (die Uhr springt eine halbe Urlaubsminute vor seinen nächsten Beginn, auch bei Augenblicken) }
  function stelleWelt(x = {}) {
    if (x.neu) { env.stand.set(null); vereine({ her: true }); akt = null; warte = null; pose = null; }
    if (x.zeit != null || x.tag != null || x.versatz != null) stelleUhr(x, env.now() + S().vor);
    const E = x.ereignis && K.REG.ereignisse.get(x.ereignis); let gefunden = !E;
    if (E) for (let tag = L.tag; tag < L.tag + 60; tag++) {
      const z = ereignisZeiten(E, tag).find(q => tagBeginn(tag) + (q.von - K.TAG0) * K.MIN_MS > lage(env.now(), env.now(), S().vor).ms + K.MIN_MS);
      if (z) { gefunden = true; stelleUhr({ versatz: versatzVon() + tagBeginn(tag) + (z.von - 0.5 - K.TAG0) * K.MIN_MS - lage(env.now(), env.now(), S().vor).ms }); break; }
    }
    if ('wetter' in x) setWetter(x.wetter);
    takt(0, true); // neue Lage: Ansagen, Tageswechsel, die übersprungene Zeit vergeht (höchstens vier Stunden)
    const s = S();
    for (const [gr, w] of Object.entries(x.werte || {})) if (K.REG.groessen.has(gr)) for (const p of env.team()) K.als(s, p, () => { s.werte[gr] = +w; s.heute.max[gr] = Math.max(s.heute.max[gr] || 0, +w); });
    K.wirke({ ...(x.gib && { gib: x.gib }), ...(x.band && { band: x.band }), ...(x.flag && { flag: x.flag }) }, K.kontext(s, L));
    if (!gefunden) { const k = kx(); K.wirke({ loese: { [x.ereignis]: E.dauer || 60 } }, k); fertig(k); } // findet nie von selbst statt: gleich hier auslösen
    K.aktive(s, kx()); wahr = K.wahrnehmung(s); sichtAb = 0; ui?.hud(hud());
    return L;
  }
  // Der erste Besuch: Ein Paket (anreise) richtet den Stand ein und sagt, wann und wo es losgeht. Die eigene Uhr geht dafür vor bis zur Anreisezeit.
  // → { karte, x, y } | null (war schon da)
  function anreise() {
    const s = S(), P = [...K.REG.pakete.values()].find(p => p.anreise);
    if (!P || s.ort || s.einmal['ankunft-da'] != null) return null;
    const A = P.anreise, min = K.minuten(A.zeit), l = lage(env.now(), env.now(), s.vor);
    s.vor += ((min - l.min + (min < l.min ? K.TAG1 - K.TAG0 : 0)) * K.MIN_MS); s.echt = env.now(); s.tag = -1;
    L = lage(env.now(), env.now(), s.vor); K.wirke(A.wirkung, kx());
    landung = A.ort; s.ort = { ...A.ort }; env.persist?.();
    return A.ort;
  }
  const api = { laut: env.laut, anreise, vorlauf, betritt, sichern: () => { if (v) sichern(); }, pflege: () => oeffneRede(pflege), darfDurch, lande: o => { landung = o; }, missionEnde, stelle: stelleWelt, takt, tipp, waehle, weiter, zu, oeffneKarte, bestelle, trinkgeld, tasche, benutze, buch, album, umschauen, heute, merken, plan, zeigWeg, wegWeg, mehr, zustaende, eigenTu, haus, bleibHier, reiseNach, reiseZum, reiseAus: () => reiseAus('Angehalten.'), warteBis: min => warteBis(min, { suche: true }), wartenAus: () => wartenAus(), starteAkt, aktKnopf, platzKnopf, missionLos, tun, tafel: tafelTipp, antworten, steigEin, steigAus: () => aussteigen(false), effekt, versetze, marken, waehleWer, sammle, heimTuer: id => herVon(id) || F.heimTuer(env.karten, id), kam /* js/app.js: hinein durch diese Tür */, tuerAnkunft: (von, at, enter) => F.tuerAnkunft(env.karten, von, at, enter) /* Türziel '<karte>:<x>,<y>' und seine Gegenrichtung (figuren.js) */, wort: K.weltWort, get karte() { return karteId; }, get trupps() { ablegen(ich); return trupps; }, get ich() { return ich; },
    get blatt() { return blatt; }, get lage() { return L; }, get stand() { return S(); }, get figuren() { return W; }, get akt() { return akt; }, get warte() { return warte; }, get pose() { return pose; }, get effekte() { return fx; }, get blasen() { return blasen; }, hud, kontext: kx,
    get kulisse() { return kulKey; }, get reise() { return reise; }, get warten() { return warten; }, get raffer() { return raffer; }, get zeichen() { return zeichenL; }, get wachen() { return wach; }, get anliegen() { return anliegen; }, get jagd() { return Vf.laeuft; },
    sprich(id) { const fig = W && F.figur(W, id); if (fig) oeffneFigur(fig); return blatt; }, punkt(id) { const k = kx(), p = allePunkte().find(z => z.id === id), o = p && punktStelle(p, S()), q = p ? o && punktDa(p, o, k) : ((sichtAb = 0), punkteJetzt().find(z => z.p.id === id)); if (q) { sichtAb = 0; oeffnePunkt(q.p, q.x, q.y); } return blatt; } }; // wie ein Tipp: nur, wenn die Stelle gerade da ist
  // >>> ibiza:tauchen  Warum: Knöpfe der Pakete im Kopf der Welt (kern.js knoepfe). knoepfe() = die jetzt gültigen, knopf(id) drückt einen. Gibt eine wirkung-Funktion eine Funktion zurück, läuft die nach den Aufträgen (also nach dem Versetzen)
  // weltDef().knoepfe { hoechstens, reihe: [Kennung …] }: Gelten mehr auf einmal, stehen nur die vordersten der Reihe da (was nicht darin steht, kommt danach)
  const vorderste = (l, R = K.weltDef().knoepfe) => { if (!R) return l; const rang = x => (R.reihe.indexOf(x.id) + 1 || 1e3); return [...l].sort((a, b) => rang(a) - rang(b)).slice(0, R.hoechstens); };
  api.knoepfe = () => { if (!v || blatt) return []; const k = kx(); return vorderste((K.REG.knoepfe || []).filter(x => K.gilt(x.wenn, k))).map(x => ({ id: x.id, name: text(x.name, k) })); }; // name: Text oder k => Text („Weiter: Check-in“)
  api.knopf = id => { const k = kx(), x = (K.REG.knoepfe || []).find(q => q.id === id); if (!x || !v || !K.gilt(x.wenn, k)) return false; const nach = typeof x.wirkung === 'function' ? x.wirkung(k) : void K.wirke(x.wirkung, k); fertig(k); if (typeof nach === 'function') nach(kx()); sichern(); ui?.hud(hud()); return true; };
  // <<<
  return api;
}
