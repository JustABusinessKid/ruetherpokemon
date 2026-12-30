// Ibiza-Welt: die Weltuhr. Urlaubszeit, Tagesphasen, Wochentage mit Themenabenden, Ereignisse, Anschluss ans Wetter.
// Alles hängt nur an der Uhr und am Seed (Tagesnummer): Beide Spieler und jeder Neustart sehen dieselbe Welt.
//
// Die Welt hat eine eigene Urlaubszeit. Ein Urlaubstag (05:30 bis 05:00) dauert 117,5 echte Minuten, eine Urlaubsstunde also 5 Minuten.
// Gründe: Mit der echten Uhr sähe jemand, der mittags spielt, nie Frühstück, Show oder Themenabend, und nichts darf verlangen, nach 21 Uhr
// zu spielen. Volle 24 Urlaubsstunden wären 120 Minuten und teilten den echten Tag glatt: Wer immer um dieselbe Zeit spielt, träfe jeden Tag
// dieselbe Tageszeit an. Darum fehlt die halbe Stunde vor 05:30: So verschiebt sie sich jeden echten Tag um sechs Urlaubsstunden. Das Wetter bleibt an der
// echten Uhr (js/quest/ibiza-weather.js, die Ansicht zeichnet es so): Ein Schauer dauert dann einen halben Urlaubstag.
import { REG, TAG0, TAG1, MIN_MS, WT, rnd, hashStr, minuten, verschoben, hhmm, gilt, weltDef } from './kern.js';
import { wetterPlan as weatherAt, showers, forceFix } from '../quest/ibiza-weather.js';
import { windVon } from './wind.js';
import { himmelIm, imPlan, blitze } from './chaos/gewitter.js';
export { himmelIm, imPlan, blitze }; // für den Wetterplan und die Blitzortung einer zweiten Welt

export const TAG_MS = (TAG1 - TAG0) * MIN_MS;
// Urlaubstag 0 beginnt hier und ist ein „Montag“ der Welt (eigene Wochentage: 12 Urlaubstage je echtem Tag). So gelegt, dass die Tagesnummern bis August 2027
// über denen der alten Uhr liegen (95-Minuten-Tage ab 1.1.2026) und sie am 3.8.2027 treffen: Für einen alten Spielstand ist Zeit vergangen, nie zurückgesprungen
const EPOCHE = Date.UTC(2025, 7, 16, 23, 52, 30);
export const WT_NAME = { mo: 'Montag', di: 'Dienstag', mi: 'Mittwoch', do: 'Donnerstag', fr: 'Freitag', sa: 'Samstag', so: 'Sonntag' };
// Die Phasen sind fest (alle Pakete nennen sie in Bedingungen): phase: 'fruehstueck'
export const PHASEN = [
  { id: 'frueh', name: 'Früher Morgen', von: '05:30', bis: '07:00' }, { id: 'fruehstueck', name: 'Frühstück', von: '07:00', bis: '10:30' },
  { id: 'pool', name: 'Poolzeit', von: '10:30', bis: '13:00' }, { id: 'mittag', name: 'Mittagessen', von: '13:00', bis: '15:00' },
  { id: 'siesta', name: 'Siesta', von: '15:00', bis: '17:00' }, { id: 'nachmittag', name: 'Nachmittag', von: '17:00', bis: '18:30' },
  { id: 'abendessen', name: 'Abendessen', von: '18:30', bis: '20:00' }, { id: 'show', name: 'Showzeit', von: '20:00', bis: '21:30' },
  { id: 'nacht', name: 'Nacht', von: '21:30', bis: '00:30' }, { id: 'tief', name: 'Tiefe Nacht', von: '00:30', bis: '05:00' },
].map(p => ({ ...p, a: minuten(p.von), b: minuten(p.bis) }));

// ---------- Urlaubszeit ----------
let versatz = 0; // Test und Vorschau: verschiebt die Weltuhr (stelle)
export const tagBeginn = tag => EPOCHE + tag * TAG_MS; // Welt-ms
export function uhr(ms) {
  const w = ms + versatz, t = w - EPOCHE, tag = Math.floor(t / TAG_MS), min = TAG0 + (t - tag * TAG_MS) / MIN_MS, wt = ((tag % 7) + 7) % 7;
  return { ms: w, tag, wt, min, zeit: hhmm(min), phase: (PHASEN.find(p => min >= p.a && min < p.b) || PHASEN[PHASEN.length - 1]).id };
}
// Weltuhr stellen: { zeit: '18:30', tag: 'sa' } springt vorwärts zur nächsten solchen Zeit; { versatz: 0 } stellt sie zurück
export function stelle({ zeit, tag, versatz: v } = {}, ms = Date.now()) {
  if (v != null) { versatz = +v || 0; return uhr(ms); }
  let u = uhr(ms);
  if (zeit != null) { const z = minuten(zeit); if (z >= TAG0 && z < TAG1) { versatz += (z - u.min) * MIN_MS + (z < u.min ? TAG_MS : 0); u = uhr(ms); } }
  if (tag != null && WT.includes(tag)) { versatz += ((WT.indexOf(tag) - u.wt + 7) % 7) * TAG_MS; u = uhr(ms); }
  return u;
}
export const versatzVon = () => versatz;

// ---------- Wetter: das vorhandene Unwetter plus die Phase „nach der Flut“ ----------
const DAY = 86_400_000, FLUT_AB = 0.3;
export const NACHFLUT_MS = 25 * 60_000; // 25 echte Minuten = fünf Urlaubsstunden Aufräumen
let zwang = null, hoch = false, nachAb = -1e15;
const form = (phase, rain, level, nach, storm = 0) => {
  // Ablaufendes Wasser unter 0,25 zählt schon als „nach der Flut“: Vorher galt dort minutenlang weder Regen noch Flut noch danach, und die
  // Startstellen der Regentage waren mitten im Hochwasser zu
  const regen = rain > 0.15, flut = level > 0.25, nachflut = phase === 'clear' ? nach > 0 : phase === 'drain' && !regen && !flut;
  if (nachflut && !nach) nach = 1;
  return { phase, regen, flut, nachflut, klar: phase === 'clear', schoen: phase === 'clear' && !nachflut, nass: regen || flut || nachflut, aufzug: phase === 'build',
    gewitter: regen && storm > 0.6 && rain > 0.6, staerke: rain, pegel: level, nach, key: `${regen ? 'r' : ''}${flut ? 'f' : ''}${nachflut ? 'n' : ''}${phase === 'build' ? 'a' : ''}${regen && storm > 0.6 && rain > 0.6 ? 'g' : ''}` };
};
const FEST = { schoen: () => form('clear', 0, 0, 0), regen: () => form('pour', 0.9, 0.1, 0, 0.5), flut: () => form('pour', 1, 0.6, 0, 1), nachflut: () => form('clear', 0, 0, 0.8), aufzug: () => form('build', 0.1, 0, 0) };
// Tests und Vorschau: Wetter der Welt festhalten ('schoen' | 'regen' | 'flut' | 'nachflut' | 'aufzug'), null = wieder nach Plan.
// Das Bild der Ansicht geht mit (Regen, Flut, klarer Himmel: forceFix in js/quest/ibiza-weather.js); 'nachflut' zeigt klaren Himmel.
// Eine zweite Welt kann weitere kennen (weltDef().festwetter = ['schnee', …]): Dann rechnet ihr Plan alle Lagen von Hand, er fragt festWetter()
export function setWetter(name) { zwang = FEST[name] || weltDef().festwetter?.includes(name) ? name : null; forceFix(zwang); }
export const festWetter = () => zwang;
export function wetter(real = Date.now(), u) { // u: die Uhr der Lage, nur für den Plan einer zweiten Welt (wer geschlafen hat, ist der echten Zeit voraus)
  if (FEST[zwang] && !weltDef().festwetter) return FEST[zwang](); // eine zweite Welt mit eigenem Festwetter rechnet auch „regen“ selbst: Ihr Pflaster wird nass
  // Zweite Welt: eigener Wetterplan statt Ibizas Unwetter. weltDef().wetter(real, uhr) → { phase, rain, level, storm } wie weatherAt,
  // dazu mehr: { … } = eigene Felder für L.wetter (Schnee, Nebel, …; key hängt sich an die Kennung der Lage).
  // „Nach der Flut“ gibt es dort nicht: Ohne Regen, Hochwasser und Aufzug ist es schön, auch wenn der Plan noch „ease“ oder „drain“ meldet
  const plan = weltDef().wetter;
  if (plan) { const p = plan(real, u) || {}, als = phase => form(phase, p.rain || 0, p.level || 0, 0, p.storm || 0), q = als(p.phase || 'clear'), w = q.regen || q.flut || q.aufzug ? q : als('clear'); return p.mehr ? { ...w, ...p.mehr, key: w.key + (p.mehr.key || '') } : w; }
  const w = weatherAt(real), off = real - new Date(real).getTimezoneOffset() * 60_000, day = Math.floor(off / DAY), t = off - day * DAY;
  let nach = 0;
  for (const s of showers(day)) { const ende = s.at + s.build + s.pour + s.ease + s.drain; if (s.peak >= FLUT_AB && t >= ende && t < ende + NACHFLUT_MS) nach = Math.max(nach, 1 - (t - ende) / NACHFLUT_MS); }
  // von Hand ausgelöstes Unwetter (Knopf der Vorschau) steht in keinem Plan: merken, solange die Sitzung läuft
  if (w.level >= FLUT_AB) hoch = true; else if (w.phase === 'clear' && hoch) { hoch = false; nachAb = real; }
  if (real - nachAb < NACHFLUT_MS) nach = Math.max(nach, 1 - (real - nachAb) / NACHFLUT_MS);
  return form(w.phase, w.rain, w.level, nach, w.storm);
}

// ---------- Ereignisse: geplant (tage + um) oder zufällig je Urlaubstag (chance, Fenster von: [a, b]) ----------
// { id, name, text, tage: ['sa'], um: '11:00' | ['11:00', '16:00'] (mehrmals am Tag), chance: 0.2, von: ['10:00', '17:00'], mal: 3 (so oft
//   im Fenster, jedes Mal mit chance), dauer: 60, wenn: Bedingung der Welt, tagebuch, wirkung,
//   darin: [{ id, name, text, n: 3 | [1, 4] | alle: 20 (Minuten) | ab: 12 (Minuten nach dem Beginn), dauer: 2, chance, wenn, wirkung }] } (Augenblicke im Ereignis: Tore im Spiel)
// → alle Zeiten des Ereignisses an diesem Urlaubstag: [{ von, bis }] (aus dem Seed, für beide gleich)
// Selbst ausgelöste Ereignisse (Wirkung loese, s.eigen = { '<id>': { tag, von, bis } }): zählen wie geplante, nur in dieser Welt; ihre Bedingung wenn wird nicht gefragt
const KEINE = {}; let eigen = KEINE, eigenNr = 0;
export function setEigen(o) { if (!o || !Object.keys(o).length) o = KEINE; if (o !== eigen) { eigen = o; eigenNr++; } }
export function ereignisZeiten(E, tag) {
  const l = planZeiten(E, tag), q = !E.in && eigen[E.id];
  return q?.tag === tag && q.bis > q.von ? [...l.filter(z => z.bis <= q.von || z.von >= q.bis), { von: q.von, bis: q.bis, selbst: true }].sort((a, b) => a.von - b.von) : l;
}
function planZeiten(E, tag) {
  const wt = WT[((tag % 7) + 7) % 7], h = hashStr(E.id), out = [];
  if (E.in) { // Augenblick: in jedem Lauf des Ereignisses darüber n-mal bzw. alle x Minuten, nie dichter als Dauer + 1 Minute
    const P = REG.ereignisse.get(E.in);
    (P ? ereignisZeiten(P, tag) : []).forEach((z, j) => {
      if (E.ab != null) { out.push({ von: z.von + E.ab, bis: Math.min(z.bis, z.von + E.ab + E.dauer) }); return; } // fester Platz im Ablauf (Nummern einer Show)
      const len = z.bis - z.von, n = E.alle ? Math.floor((len - E.dauer) / E.alle) : Array.isArray(E.n) ? E.n[0] + Math.floor(rnd(tag, h, 10 + j) * (E.n[1] - E.n[0] + 1)) : E.n ?? 1, slot = len / Math.max(1, n);
      for (let i = 0; i < n; i++) {
        if (rnd(tag, h, 20 + j * 31 + i) >= (E.chance ?? 1)) continue;
        const von = E.alle ? z.von + (i + 1) * E.alle : Math.round(z.von + i * slot + rnd(tag, h, 50 + j * 31 + i) * Math.max(0, slot - E.dauer - 1));
        if (von + E.dauer <= z.bis && (!out.length || von > out[out.length - 1].bis)) out.push({ von, bis: von + E.dauer });
      }
    });
    return out;
  }
  if (E.tage && !E.tage.includes(wt)) return out;
  const p = E.chance ?? (E.tage || E.um ? 1 : 0.15);
  if (E.um != null) { const A = E.anker?.(); (Array.isArray(E.um) ? E.um : [E.um]).forEach((u, i) => { const von = A ? Math.round(verschoben(minuten(u), A) / 5) * 5 : minuten(u); if (rnd(tag, h, 1 + i * 7) < p) out.push({ von, bis: von + E.dauer }); }); } // anker: der Termin wandert mit den Öffnungszeiten (kern.js verschoben)
  else {
    const a = minuten(E.von?.[0] ?? '10:00'), b = minuten(E.von?.[1] ?? '18:00'), n = Math.max(1, E.mal | 0), slot = (b - a) / n;
    for (let i = 0; i < n; i++) if (rnd(tag, h, 1 + i * 7) < p) { const von = Math.round(a + i * slot + rnd(tag, h, 2 + i * 7) * Math.max(0, slot - E.dauer)); out.push({ von, bis: von + E.dauer }); }
  }
  return out;
}
export const ereignisZeit = (E, tag) => ereignisZeiten(E, tag)[0] || null; // die erste Zeit des Tages
// Was gestern auf dem Programm stand (Bedingung gestern): Ereignisse und Themenabend. Das Wetter von gestern kennt der Plan nicht, wenn zählt also nicht.
const gesternAm = tag => [...new Set(ereignisseAm(tag - 1, 1).map(x => x.E.id)), REG.themen[WT[(((tag - 1) % 7) + 7) % 7]]?.id].filter(Boolean);
// Tagesprogramm: jede Zeit jedes Ereignisses (und Augenblicks), sortiert; je Urlaubstag einmal gerechnet
const programme = [{ tag: null, stand: -1, nr: 0, liste: [] }, { tag: null, stand: -1, nr: 0, liste: [] }]; // heute und gestern
export function ereignisseAm(tag, fach = 0) {
  let programm = programme[fach];
  if (programm.tag !== tag || programm.stand !== REG.stand || programm.nr !== eigenNr) programm = programme[fach] = { tag, stand: REG.stand, nr: eigenNr, liste: [...REG.ereignisse.values()].flatMap(E => ereignisZeiten(E, tag).map(z => ({ E, z }))).sort((a, b) => a.z.von - b.z.von) };
  return programm.liste;
}

// ---------- Wo etwas stattfindet ----------
const WO = { 'familie-familienrat': 'lobby-palace.sitzgruppe', 'gaeste-fruehsport': 'volleyball', 'gaeste-bogenschiessen': 'multisport', 'gaeste-boccia': 'volleyball', 'gaeste-minigolf': 'minigolf', 'gaeste-wassergymnastik': 'pool-palace', 'gaeste-trockengym': 'lobby-palace.salinas', 'gaeste-arschbombe': 'pool-palace',
  'gaeste-dart': 'xtra-time', 'gaeste-aquajogging': 'pool-ovalada', 'gaeste-volleyball': 'volleyball', 'gaeste-bingo': 'lobby-palace.salinas', 'gaeste-tanzkurs': 'the-stage', 'gaeste-quiz': 'lobby-palace.salinas', 'gastro-piano': 'lobby-palace.salinas', 'gastro-happyhour': 'bossa', 'gastro-spiel': 'xtra-time',
  'gastro-darts': 'xtra-time', 'gastro-quiz': 'xtra-time', 'gastro-rennen': 'xtra-time', 'gastro-boxen': 'xtra-time', 'gastro-gitarre': 'sa-figuera', 'gastro-trommeln': 'nassau-tanit', 'zimmer-aufguss': 'spa', 'zimmer-spinning': 'spa', 'entdecken-versteigerung': 'lobby-palace.rezeption', 'entdecken-flamingos': 'salinen',
  'strand-minidisco': 'the-stage', 'strand-einlass': 'the-stage', 'strand-show': 'the-stage', 'strand-seminar': 'kongress', 'strand-bananenboot': 'strand-palace', 'strand-volleyball': 'volleyball', 'strand-burgfest': 'volleyball', 'weltlauf-reisebus': 'vorfahrt-palace', 'weltlauf-shuttle': 'kreisel', 'weltlauf-jga': 'xtra-time', 'weltlauf-hochzeit': 'strand-mitte' };
// Zieht bei allem außer schönem Wetter um (auch bei Wolken und nach der Flut: Dieselbe Bedingung haben die Auftritte)
const DRINNEN = { 'gaeste-tanzkurs': 'lobby-palace.salinas', 'strand-minidisco': 'kids', 'strand-einlass': 'lobby-palace.salinas', 'strand-show': 'lobby-palace.salinas' };
const BEI_REGEN = { 'weltlauf-hochzeit': 'lobby-palace.buehne' }; // zieht erst um, wenn es wirklich regnet
const ERSATZ = { 'gaeste-wassergymnastik': 'gaeste-trockengym' }; // was bei Regen an seiner Stelle läuft
// >>> ibiza:chaos  Warum: Ereignisse neuer Pakete standen ohne Ort im Programm. ort: '<id>' am Ereignis gilt, wenn es oben nicht steht
export const ortVon = (id, l) => { const nass = l.wetter?.schoen === false, show = id.startsWith('strand-show-') ? 'strand-show' : id; return (nass && DRINNEN[show]) || ((l.wetter?.regen || l.wetter?.flut) && BEI_REGEN[id]) || WO[show] || (id.startsWith('strand-thema-') ? 'kongress' : REG.ereignisse.get(id)?.ort || null); };
// <<<

// ---------- Was sich ausschließt ----------
// Ein Ereignis sperrt andere: sperrt: { grund: 'Poolsperrung', orte: ['pool-palace'], ereignisse: ['strand-minidisco', 'gaeste-' (Anfang einer Kennung)],
//   wenn: { wetter: 'regen' } (sperrt nur dann), pausiert: ['gastro-spiel'] (läuft weiter, die Figuren gehen selbst damit um; im Programm steht „unterbrochen“) }.
// Solange es läuft, findet das Programm an diesen Orten nicht statt. Bleibt danach noch REST Zeit, geht es verspätet los oder weiter, sonst fällt es aus.
// Bekannt ist eine Sperre erst, wenn sie da ist: Vorher steht das Programm da wie immer.
const REST = 15, passtAuf = (l, id) => (l || []).some(e => (e.endsWith('-') ? id.startsWith(e) : id === e));
const amOrt = (S, id, l) => { const o = ortVon(id, l); return !!o && (S.orte || []).some(q => o === q || o.startsWith(`${q}.`)); };
// → { grund, art: 'aus' | 'spaeter' | 'pause', ab } | null: was dieser Lauf (z) des Ereignisses im Augenblick davon hat
function sperre(E, z, l) {
  if (z.selbst || (E.sperrt && E.chance != null)) return null;
  for (const { E: B, z: b } of ereignisseAm(l.tag)) {
    if (b.von > l.min) break;
    if (!B.sperrt || b.bis <= z.von || b.von >= z.bis || B === E || !(b.selbst || gilt(B.wenn, { l })) || !gilt(B.sperrt.wenn, { l })) continue;
    const S = B.sperrt, grund = S.grund || B.name;
    if (passtAuf(S.pausiert, E.id)) { if (l.min < b.bis) return { grund, art: 'pause', ab: b.bis, laeuft: true }; continue; }
    if (!passtAuf(S.ereignisse, E.id) && !amOrt(S, E.id, l)) continue;
    if (z.bis - b.bis < REST) return { grund, art: 'aus' };
    if (l.min < b.bis) return { grund, art: z.von < b.von ? 'pause' : 'spaeter', ab: b.bis };
  }
  return null;
}
const wetterGrund = w => (w.flut ? 'Hochwasser' : w.regen ? 'Regen' : w.nachflut ? 'alles nass' : 'es zieht zu');
// Was vom angekündigten Programm heute noch ausfällt, unterbrochen ist, später beginnt oder umzieht: [{ id, name, von, bis, art: 'aus' | 'pause' | 'spaeter' | 'verlegt', grund, ab, ort, statt }]
export function ausfaelle(l) {
  const out = [], trocken = { ...l, wetter: FEST.schoen() };
  for (const { E, z } of ereignisseAm(l.tag)) {
    if (z.selbst || E.in || E.dach || E.chance != null || !E.name || z.bis <= l.min) continue;
    const x = { id: E.id, name: E.name, von: z.von, bis: z.bis }, S = sperre(E, z, l);
    let ok = false; try { ok = gilt(E.wenn, { l }); } catch { continue; }
    if (!ok) { if (gilt(E.wenn, { l: trocken })) { const e = REG.ereignisse.get(ERSATZ[E.id]); out.push({ ...x, grund: E.grund || wetterGrund(l.wetter) /* grund am Ereignis: Es verträgt Regen, nur kein Gewitter */, ...(e && gilt(e.wenn, { l }) ? { art: 'verlegt', statt: e.name, ort: ortVon(e.id, l) } : { art: 'aus' }) }); } }
    else if (S) out.push({ ...x, ...S });
    else if (ortVon(E.id, l) !== ortVon(E.id, trocken)) out.push({ ...x, art: 'verlegt', grund: wetterGrund(l.wetter), ort: ortVon(E.id, l) });
  }
  return out;
}

// ---------- Lage: alles, was die Welt in diesem Augenblick ausmacht ----------
// { ms (Welt-ms), tag, wt, min, zeit, phase, wetter, thema, ereignisse: [Kennungen], gestern: [Kennungen], sig, vor }. sig ändert sich, wenn sich etwas ändert, das
// Tagesabläufe umwirft (Tag, Wetter, Themenabend, Ereignis); die Uhrzeit selbst steht nicht darin. vor = so viele ms ist diese Uhr der
// echten voraus (Schlafen, Test): Was zwei Spieler teilen, rechnet in echter Zeit (ms - vor).
let gesternFach = { tag: null, stand: -1, nr: 0, ids: [] };
export function lage(ms = Date.now(), real = Date.now(), vor = 0) {
  const u = uhr(ms + vor), L = { ...u, wetter: wetter(real, u), wind: null, thema: null, ereignisse: [], gestern: null, vor: vor + versatz, fest: !!zwang }, G = !zwang && !weltDef().wetter && !L.wetter.flut && himmelIm(L.tag, L.min); // fest: Wetter von Hand gestellt (setWetter); eine zweite Welt hat ihren eigenen Himmel
  if (G) L.wetter = !G.phase ? { ...L.wetter, boe: G.boe } : { ...form(G.phase, Math.max(G.rain, L.wetter.staerke), L.wetter.pegel, 0, G.storm), boe: G.boe }; // das geplante Gewitter bringt sein Wetter mit (chaos/gewitter.js)
  if (L.wetter.vonHand) L.fest = true; // so gestellt hat es die zweite Welt selbst: Der geplante Himmel von heute schweigt
  L.wind = windVon(L.tag, L.min, L.wetter);
  if (gesternFach.tag !== L.tag || gesternFach.stand !== REG.stand || gesternFach.nr !== eigenNr) gesternFach = { tag: L.tag, stand: REG.stand, nr: eigenNr, ids: gesternAm(L.tag) };
  L.gestern = gesternFach.ids;
  const T = REG.themen[WT[L.wt]];
  if (T && L.min >= minuten(T.von) && (!T.bis || L.min < minuten(T.bis))) L.thema = T.id;
  for (const { E, z } of ereignisseAm(L.tag)) {
    if (L.min < z.von) break;
    if (L.min >= z.bis || L.ereignisse.includes(E.id)) continue;
    let ok = !!z.selbst;
    if (!ok) try { ok = gilt(E.wenn, { l: L }); } catch { /* Bedingung braucht den Spielstand: gilt in der Welt nie (Prüfpflicht) */ }
    if (!ok) continue;
    const P = E.in ? REG.ereignisse.get(E.in) : E, q = E.in ? ereignisZeiten(P, L.tag).find(q => L.min >= q.von && L.min < q.bis) || z : z, S = sperre(P, q, L); // ein Augenblick fällt mit seinem Ereignis aus
    if (!S || S.laeuft) L.ereignisse.push(E.id);
  }
  L.sig = `${L.tag}|${L.wetter.key}|${L.thema || ''}|${L.ereignisse.join(',')}`;
  return L;
}
// Was heute noch auf dem Programm steht (Aushang, Rezeption, Fernseher): [{ id, von, bis, name }]. Nur Angekündigtes: nichts Gewürfeltes (ein Stromausfall
// hängt nicht aus), nichts, was bei diesem Wetter ausfällt, keine Sammelkennung (dach: true, das Seminar an sich; genannt wird das Thema von heute).
// Was ausfällt, steht nicht darin (ausfaelle nennt es)
export const tagesplan = l => ereignisseAm(l.tag).filter(({ E, z }) => { try { return !z.selbst && !E.in && !E.dach && E.chance == null && E.name && z.bis > l.min && gilt(E.wenn, { l }) && sperre(E, z, l)?.art !== 'aus'; } catch { return false; } }).map(({ E, z }) => ({ id: E.id, von: z.von, bis: z.bis, name: E.name }));
export const phaseName = id => weltDef().phasen?.[id] || PHASEN.find(p => p.id === id)?.name || ''; // eine zweite Welt benennt Phasen um (phasen: { pool: 'Vormittag' }), die Kennungen bleiben
