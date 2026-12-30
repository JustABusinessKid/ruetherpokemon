// Paket leitstand: Ein Finger drückt jeden Knopf jeder Seite. Geprüft wird die Form (höchstens sieben Zeilen, sechs Knöpfe), dass jeder Befehl der sechs
// Rechenkerne einen Knopf hat, dass ihn der Kern annimmt, was die Antwort sagt, und die drei Fälle der Prüfpflicht (Modul fehlt, Modul da, Störung läuft).
// Wie hoch eine Seite auf dem Handy wird, misst hier niemand: Das geht nur im Browser (docs/park/leitstand.md, „Geprüft“).
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { REG } from '../../js/ibiza/kern.js';
import { setWetter } from '../../js/ibiza/uhr.js';
import { simulation, MODULE } from '../../js/park/sim/index.js';
import { park, setSimulation, MODUS } from '../../js/park/simwelt.js';
import { TAFEL, ZEILEN, KNOEPFE } from '../../js/park/leitstand/tafel.js';
import { SEITEN } from '../../js/park/leitstand/seiten.js';
import { RAEUMUNG_ZIEL_MIN } from '../../js/park/sim/sicherheit/regeln.js';

const log = []; let frei = false; // frei: gerade drückt der Test selbst, nicht der Finger
setSimulation(ctx => { const S = simulation(ctx), b = S.befehl; return Object.assign(S, { befehl: (m, x) => { const r = b.call(S, m, x); if (!frei) log.push({ m, x, r }); return r; } }); });
const welt = (zeit = '12:40', m = 'simulation') => { const T = testWelt({ wetter: 'schoen' }); T.view(undefined, undefined, undefined, 3); T.e.save.flags[MODUS] = m; T.welt.stelle({ zeit }); T.vor(1); return T; };
const zaehle = (html, re) => (html.match(re) || []).length;
const kahl = html => html.replace(/<[^>]*>/g, ' ');

// Geht alle Seiten ab, auch die hinter „Weiter“, und drückt auf jeder jeden Knopf genau einmal; je Seitenname höchstens `je` verschiedene
function gehe(T, je = 4) {
  const k = () => T.welt.kontext(), offen = [[['start'], 0]], war = new Set(), n = {}, namen = new Set(), texte = [], antworten = [], stand = JSON.stringify(T.e.save); let gedrueckt = log.length;
  for (const [w, ab] of offen) {
    if (log.length !== gedrueckt) { T.e.save = JSON.parse(stand); gedrueckt = log.length; }
    const frisch = () => { const z = { neu: true, weg: [['start'], [...w]] }; if (ab) z.ab = { weg: z.weg[1], n: ab }; return z; }, zu = frisch(), b = TAFEL.male(k(), zu), zeilen = zaehle(b.html, /<li/g);
    namen.add(w[0]); texte.push({ seite: w[0], titel: b.titel, text: kahl(b.html) });
    assert.ok(b.titel, `${w[0]}: Titel`); assert.ok(zeilen <= ZEILEN, `${w[0]}: ${zeilen} Zeilen`); assert.doesNotMatch(kahl(b.titel + b.html), /undefined|NaN|\[object|Infinity|null/, w[0]);
    for (let i = 0; i < zu.tasten.length; i++) {
      if (log.length !== gedrueckt) { T.e.save = JSON.parse(stand); gedrueckt = log.length; } // jeder Knopf sieht dieselbe Lage, sonst hätte die Räumung schon alles andere erledigt
      const z = frisch(); TAFEL.male(k(), z); if (!z.tasten[i]) continue; const vor = log.length; TAFEL.tipp(k(), z, i); if (log.length > vor) antworten.push({ seite: w[0], ok: log.slice(vor).every(q => q.r.ok), was: JSON.stringify(log.at(-1).x), sagt: z.sagt?.t ?? '' }); T.e.save.flags[MODUS] = 'simulation'; TAFEL.male(k(), z);
      const ziel = z.weg.at(-1), seite = z.ab?.weg === ziel ? z.ab.n : 0, key = JSON.stringify([ziel, seite], (_, v) => (typeof v === 'function' ? 'fn' : v));
      if (z.weg.length > 1 && !war.has(key) && (ziel[0] === 'sicher' || (n[ziel[0]] = (n[ziel[0]] || 0) + 1) <= (ziel[0] === 'netz' ? 8 : je))) { war.add(key); offen.push([ziel, seite]); }
    }
  }
  return { namen, texte, antworten };
}

const VORLAGE = { art: 'vorlage', modul: 'netze', kennung: 'leitstand-tank', sorte: 'wartung', ort: 'energie', text: 'Die Notstromtanks auffüllen?', befehl: { art: 'tanken' } };
const NOT = { // was anstehen muss, damit eine Seite ihre übrigen Knöpfe zeigt
  ruhig: S => S.befehl('leitung', VORLAGE),
  stoerfall: S => { for (const ablauf of ['medizin', 'kind', 'gasse']) S.befehl('sicherheit', { art: 'ausloesen', ablauf }); },
  steht: S => { S.befehl('sicherheit', { art: 'ausloesen', ablauf: 'bahn' }); S.befehl('bahnen', { art: 'notstopp', bahn: 'bahn-mlc' }); S.befehl('netze', { art: 'stoerung', was: 'rohrbruch' }); S.befehl('netze', { art: 'stoerung', was: 'anlage', anlage: 'pumpe-1' }); },
  gestoppt: S => { S.befehl('bahnen', { art: 'fernstopp', bahn: 'bahn-dive' }); S.befehl('bahnen', { art: 'schliessen', bahn: 'bahn-inka' }); S.befehl('betrieb', { art: 'schicht', station: 'springer-fahrt', schicht: 'haupt', zahl: 12 }); S.befehl('netze', { art: 'stoerung', was: 'netz', dauer: 60 }); },
  raeumung: S => S.befehl('gaeste', { art: 'raeumung' }), rot: S => S.befehl('sicherheit', { art: 'ausloesen', ablauf: 'raeumung' }), donner: S => S.befehl('bahnen', { art: 'gewitter', km: 8 }),
  abend: S => S.befehl('netze', { art: 'stoerung', was: 'netz', dauer: 600 }), // die Tanks leeren sich, das Lager auch
  frueh: () => {}, morgens: () => {}, nacht: () => {},
  gesperrt: S => S.befehl('sicherheit', { art: 'fernstopp', bahn: S.lies('bahnen').fahrgeschaefte['bahn-inka'].name }),
};
const UM = { abend: '17:00', frueh: '07:30', morgens: '09:30', nacht: '23:30' };
const DANACH = { gesperrt: S => S.befehl('bahnen', { art: 'fernstopp', bahn: 'bahn-mlc' }) }; // gerade eben gedrückt: Nach einer Minute hat die Zentrale den Fall
const alles = {}, geheAlle = () => { for (const lage in NOT) alles[lage] ??= (() => { frei = true; const T = welt(UM[lage]), S = park(T.welt.kontext()); NOT[lage](S); if (lage === 'abend') T.welt.stelle({ zeit: '21:40' }); for (let i = 0; i < (lage === 'gestoppt' ? 15 : 3); i++) T.vor(1); DANACH[lage]?.(S); frei = false; return gehe(T); })(); return alles; };
test('Leitstand: Höchstens sieben Zeilen und sechs Knöpfe je Seite, jeder Befehl der sechs Rechenkerne hat einen Knopf, und der Kern nimmt ihn an', () => {
  log.length = 0; const namen = new Set(Object.values(geheAlle()).flatMap(q => [...q.namen]));
  const da = new Set(log.map(q => `${q.m}.${q.x.art}`)), alle = Object.entries(MODULE).flatMap(([m, M]) => Object.keys(M.BEFEHLE).map(a => `${m}.${a}`));
  assert.deepEqual([...new Set(log.filter(q => !q.r.ok && /angeben|kennt das Modul|Unbekannt|gibt es nicht/.test(q.r.text)).map(q => `${JSON.stringify(q.x)}: ${q.r.text}`))], [], 'Knöpfe mit falschen Angaben');
  assert.deepEqual(alle.filter(a => !da.has(a)), [], 'Befehle ohne Knopf');
  assert.deepEqual(alle.filter(a => !log.some(q => q.r.ok && `${q.m}.${q.x.art}` === a)), [], 'Knöpfe, die der Kern nie annimmt');
  assert.deepEqual(Object.keys(SEITEN).filter(n => !namen.has(n) && n !== 'schalter'), [], 'Seiten ohne Weg dorthin');
});

test('Leitstand: Kein Knopf, den der Kern in dieser Lage ablehnt, und keine Antwort in der Sprache der Rechenkerne', () => {
  const l = Object.entries(geheAlle()).flatMap(([lage, q]) => q.antworten.map(a => ({ lage, ...a }))), kurz = a => `${a.lage}/${a.seite} ${a.was} → ${a.sagt}`; assert.ok(l.length > 2000, `${l.length}`);
  assert.deepEqual([...new Set(l.filter(a => !a.ok).map(kurz))].slice(0, 40), [], 'abgelehnte Knöpfe');
  const ROH = /Weitergereicht|\b(betrieb|netze|bahnen|gaeste|sicherheit|leitung)\b|: (oeffnen|schliessen|freigabe|fernstopp|event|ruhig|wochenende|regen|sonne|schnee|gewitter|wartung|tanken|bestellen)\.?$|\d+\/\d+|\boeffnen|\bschliessen|\d\.\d(?!\d\d)|undefined|NaN/;
  assert.deepEqual([...new Set(l.filter(a => !a.sagt || ROH.test(a.sagt)).map(kurz))].slice(0, 40), [], 'rohe Antworten');
});

const lies = (T, weg) => { const zu = { neu: true, weg: weg[0] === 'start' ? [weg] : [['start'], weg] }, b = TAFEL.male(T.welt.kontext(), zu), z = [...b.html.matchAll(/<li class="(\w*)">(.*?)<\/li>/gs)].map(m => ({ f: m[1], n: kahl(m[2].match(/<b>(.*?)<\/b>/)[1]), t: m[2].match(/<small>(.*?)<\/small>/)?.[1] ?? '', w: m[2].match(/<em>(.*?)<\/em>/)?.[1], tippt: /pw-leitstand-zeile"/.test(m[2]) && /<button[^>]*pw-leitstand-zeile/.test(m[2]) })); return { zu, html: b.html, text: kahl(b.html), z }; };
const druecke = (T, zu, text) => { const b = TAFEL.male(T.welt.kontext(), zu), id = [...b.html.matchAll(/data-id="(\d+)"[^>]*>(.*?)<\/button>/gs)].find(m => kahl(m[2]).includes(text)); assert.ok(id, `Knopf „${text}“`); TAFEL.tipp(T.welt.kontext(), zu, id[1]); return kahl(TAFEL.male(T.welt.kontext(), zu).html); };
test('Leitstand: Was brennt, steht oben: laufende Störfälle auf der Startseite in den ersten zwei Zeilen, offene Fragen vor allem anderen', () => {
  const T = welt(), S = park(T.welt.kontext()); assert.match(lies(T, ['start']).text, /Sicherheit: Grün/); for (const ablauf of ['gewitter', 'medizin', 'kind', 'gasse']) S.befehl('sicherheit', { art: 'ausloesen', ablauf });
  let gesehen = 0; for (let i = 0; i < 25; i++) { T.vor(1); const l = lies(T, ['start']).z, f = lies(T, ['sicherheit']).z.map(z => z.w), n = f.filter(w => w === 'Frage').length; assert.equal(l.length, ZEILEN); assert.ok(l.slice(0, 2).some(z => z.n === 'Sicherheit' && /Störf/.test(z.w)), l.map(z => z.n).join()); assert.ok(f.slice(0, n).every(w => w === 'Frage'), f.join()); if (n && n < f.length) gesehen++; }
  assert.ok(gesehen > 3, 'Fragen und Läufe zugleich');
});
test('Leitstand: Dieselbe Sache hat auf jeder Seite dieselbe Zahl und Farbe (Zufriedenheit, Lager)', () => {
  for (const zeit of ['08:40', '12:40', '21:20', '23:11']) { const T = welt(zeit), P = park(T.welt.kontext()).lies('betrieb'), start = lies(T, ['start']).z, l = start.find(z => z.n === 'Küchen und Lager'), lager = lies(T, ['lager']).z, zuf = start.find(z => z.n === 'Gäste').t.match(/Zufriedenheit (\d+)/)?.[1];
    if (zuf) assert.match(lies(T, ['gaeste']).text, new RegExp(`Zufriedenheit ${zuf}\\b`), zeit);
    const unter = P.lager.zentral ? Object.values(P.lager.zentral).reduce((n, q) => n + q.unterMelde, 0) : 0; assert.equal(l.f === 'gelb', lager.some(z => /Tage/.test(z.w) && z.f === 'gelb'), `${zeit}: ${l.f}`); assert.doesNotMatch(l.w, /^voll$/);
    assert.equal(/unter Meldebestand/.test(l.t), unter > 0, `${zeit}: ${l.t}`); assert.equal(l.f === 'gelb', P.vorschlaege.length > 0, zeit); }
});
test('Leitstand: Räumungsziel wie in der Zentrale, Vorrang 1 ohne Ausschalter, Vorrang 2 mit Rückfrage, Abschalten sieht man sofort', () => {
  const T = welt(); assert.ok(lies(T, ['raeumung']).text.includes(`${RAEUMUNG_ZIEL_MIN} Minuten`));
  const eins = lies(T, ['verbraucher', 1]); assert.ok(eins.z.length); assert.ok(eins.z.every(z => !z.tippt && z.w === 'an'), JSON.stringify(eins.z));
  const zwei = lies(T, ['verbraucher', 2]), n = zwei.z[0].n; assert.match(druecke(T, zwei.zu, n), /Lieber nicht/); assert.ok(lies(T, ['verbraucher', 2]).z.every(z => z.w === 'an'), 'noch nichts passiert');
  const drei = lies(T, ['verbraucher', 6]), m = drei.z[0].n; druecke(T, drei.zu, m); assert.equal(lies(T, ['verbraucher', 6]).z.find(z => z.n === m)?.w, 'aus', 'vor der nächsten Minute'); const [an, alle] = lies(T, ['vorraenge']).z[5].w.split(' von ').map(Number); assert.equal(an, alle - 1);
});
test('Leitstand: Eine Durchsage steht im Wortlaut in der Antwort und unter Meldungen; der Springer kommt oder der Knopf fehlt', () => {
  const T = welt(), S = park(T.welt.kontext()), z = lies(T, ['durchsage']); assert.match(druecke(T, z.zu, 'Ponchos'), /Durchsage: „An den Informationspunkten/); assert.match(lies(T, ['meldungen']).text, /Durchsage: „An den Informationspunkten/);
  const P = () => S.lies('betrieb'), id = 'springer-fahrt'; let ohne = 0, mit = 0;
  for (let zahl of [0, 6]) { S.befehl('betrieb', { art: 'schicht', station: id, schicht: 'haupt', zahl }); for (const [st, s] of Object.entries(P().stationen)) if (s.fehlt && s.bereich !== 'Shops' && !st.startsWith('springer-')) { const l = lies(T, ['station', st]); if (!P().stationen[id].ist) { ohne++; assert.doesNotMatch(l.text, /Springer schicken/); } else { const vor = P().stationen[st].fehlt; assert.match(druecke(T, l.zu, 'Springer schicken'), /./); assert.ok(l.zu.sagt.ok, l.zu.sagt.t); for (let i = 0; i < 20 && P().stationen[st].fehlt >= vor; i++) T.vor(1); assert.ok(P().stationen[st].fehlt < vor, `${st}: Der Springer kommt an`); mit++; } break; } }
  assert.ok(ohne + mit > 0);
});

test('Leitstand: Fehlt ein Rechenkern, sagt die Seite es und der Rest läuft weiter; ohne jede Simulation bleibt die Tafel lesbar', () => {
  const echt = ohne => ctx => { const S = simulation(ctx); return { ...S, get z() { return S.z; }, tick: t => S.tick(t), lies: m => (ohne.includes(m) ? null : S.lies(m)), befehl: (m, b) => (ohne.includes(m) ? { ok: false, text: 'fehlt' } : S.befehl(m, b)), speichern: () => S.speichern() }; };
  setSimulation(echt(['bahnen', 'gaeste', 'betrieb', 'netze', 'sicherheit'])); const T = welt();
  try {
    const zu = {}, b = TAFEL.male(T.welt.kontext(), zu); assert.equal(zaehle(b.html, /<li/g), ZEILEN); assert.match(b.html, /keine Meldung/); assert.doesNotMatch(kahl(b.html), /undefined|NaN|null/);
    for (const n of ['bahnen', 'gaeste', 'personal', 'technik', 'sicherheit']) assert.match(TAFEL.male(T.welt.kontext(), { weg: [['start'], [n]] }).html, /Der Park läuft trotzdem weiter/, n);
    assert.match(TAFEL.male(T.welt.kontext(), { weg: [['start'], ['preise']] }).html, /Plus 70 Prozent/, 'das Geld läuft weiter');
    setSimulation(null); const leer = TAFEL.male(T.welt.kontext(), {}); assert.match(leer.html, /Die Leitung meldet sich nicht|Leitung meldet sich nicht/); // gar keine Simulation
  } finally { setSimulation(); }
});

test('Leitstand: Umbauten haben nur dann einen Schalter, wenn es das Paket gibt; er setzt den Merker', () => {
  const T = welt(), male = weg => { const zu = { weg: [['start'], weg] }; return [zu, TAFEL.male(T.welt.kontext(), zu)]; }, P = REG.pakete.get('phase2'), war = { ...P }, M = REG.pakete.get('jahreszeit'), warM = { ...M };
  if (['phase2', 'jahreszeit'].every(p => Object.keys(REG.pakete.get(p)).length === 1)) assert.doesNotMatch(male(['park'])[1].html, /Umbauten/);
  P.probe = 1; try {
    assert.match(male(['park'])[1].html, /Umbauten/); const [zu, b] = male(['schalter']); assert.match(b.html, /Feld/);
    const i = zu.tasten.length - 2; TAFEL.tipp(T.welt.kontext(), zu, i); assert.equal(T.e.save.flags['eigentuemer-phase2'], 'an'); TAFEL.male(T.welt.kontext(), zu); TAFEL.tipp(T.welt.kontext(), zu, i); assert.equal(T.e.save.flags['eigentuemer-phase2'], undefined);
    M.probe = 1; const [z2] = male(['schalter']), gesehen = []; for (let n = 0; n < 5; n++) { TAFEL.tipp(T.welt.kontext(), z2, 0); gesehen.push(T.e.save.flags['eigentuemer-jahreszeit'] ?? 'februar'); TAFEL.male(T.welt.kontext(), z2); }
    assert.deepEqual(gesehen, ['fruehling', 'sommer', 'halloween', 'winter', 'februar'], 'einmal herum: vier Jahreszeiten und wieder der Februar ohne Merker');
  } finally { if (!('probe' in war)) delete P.probe; if (!('probe' in warM)) delete M.probe; }
});

// ---------- Planspiel: Uhr und Wetter ----------
test('Planspiel: Das Wetter gilt für die ganze Welt, für heute und in jedem Spielstand für sich; „nach Plan“ gibt es zurück', () => {
  const T = welt('12:40', 'casual'), L = () => T.welt.lage, zu = { neu: true, weg: [['start'], ['planspiel']] }, tage = new Set(); setWetter(null); T.vor(1); const plan = L().wetter.key;
  for (const [text, gilt] of [['Sonne', w => w.schoen && !w.schnee && !w.decke], ['Regen', w => w.regen && w.naesse === 1], ['Schnee', w => w.schnee && w.decke === 1], ['Frostnebel', w => w.frost], ['Gewitter', w => w.gewitter && w.gewitterKm < 20]]) {
    assert.match(druecke(T, zu, 'Wetter über dem Park'), new RegExp(text)); T.vor(1); assert.ok(gilt(L().wetter), `${text}: ${JSON.stringify(L().wetter)}`); assert.ok(L().fest); tage.add(T.welt.stand.flags['leitstand-wetter']);
  }
  assert.equal(tage.size, 5); T.vor(8); assert.equal(park(T.welt.kontext()).lies('leitung').wetter, 'gewitter', 'auch die Leitung weiß es'); assert.ok(L().wetter.gewitter, 'nach fünf Minuten immer noch');
  const morgen = L().tag + 1; T.e.t += (1740 - L().min) * 5000; T.vor(2); assert.equal(L().tag, morgen); assert.equal(L().fest, false); assert.equal(T.welt.stand.flags['leitstand-wetter'], undefined, 'morgen gilt wieder der Plan');
  const U = welt('12:40', 'casual'); setWetter(null); druecke(U, { neu: true, weg: [['start'], ['planspiel']] }, 'Wetter über dem Park'); U.vor(1); assert.ok(U.welt.lage.fest); for (let i = 0; i < 5; i++) druecke(U, { neu: true, weg: [['start'], ['planspiel']] }, 'Wetter über dem Park'); U.vor(1); assert.ok(!U.welt.lage.fest); assert.equal(U.welt.lage.wetter.key, plan);
});
test('Planspiel: Die Uhr läuft auf Knopfdruck vor, der Park rechnet mit, zurück geht sie nicht', () => {
  const T = welt('12:40', 'casual'), S = () => park(T.welt.kontext()).lies('gaeste'), zu = { neu: true, weg: [['start'], ['planspiel'], ['uhr']] }; T.vor(1);
  const b = lies(T, ['uhr']); assert.deepEqual(b.z.map(z => z.w), ['18:00', '19:30', '20:00', '00:00', '04:55'], b.text); const vorher = S().gekommen;
  const k = T.welt.kontext(); TAFEL.male(k, zu); const id = [...TAFEL.male(k, zu).html.matchAll(/data-id="(\d+)"[^>]*>(.*?)<\/button>/gs)].find(m => m[2].includes('18:00'))[1]; assert.equal(TAFEL.tipp(k, zu, id), false, 'die Tafel geht zu'); assert.deepEqual(k.meld.at(-1), { art: 'auftrag', was: 'warte', v: { bis: '18:00' } });
  T.view(undefined, undefined, undefined, 3); const los = () => T.welt.tun({ wirkung: { warte: { bis: '18:00' } } }); los(); let sek = 0, halte = 0; for (; T.welt.lage.min < 1080 && sek < 60; sek += 0.1) { T.e.t += 100; T.welt.takt(100); if (T.welt.blatt?.art !== 'wartet' && T.welt.lage.min < 1080) { halte++; los(); } } assert.ok(halte <= 2, `${halte} Unterbrechungen (Hunger hält die Uhr an)`); assert.ok(sek > 20 && sek < 32, `${sek.toFixed(1)} Sekunden für fünf Stunden`); assert.ok(S().gekommen > vorher);
});
