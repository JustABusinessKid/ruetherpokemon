// Ibiza-Welt („Playa Rüther“): Kern des Welt-Rahmens. Ohne DOM, läuft in Node (Tests, GitHub Action).
// Hier liegen die Registry der Pakete und alle Regeln, die nur Daten und den Spielstand brauchen: Bedingungen, Wirkungen,
// Urlaubszustand, Tasche, Kleidung, Bändchen, Sammlungen, Tagebuch, Gespräche, Orte, Karten, Nebenbei-Aktivitäten, Missionsbuchung.
// Zeit und Wetter: uhr.js. Figuren: figuren.js. Laufzeit über der Quest-Ansicht: welt.js. Oberfläche: ui.js.
// Anleitung für Pakete: docs/ibiza-welt.md. Pakete fassen diese Datei nie an.
import { redner, vorher, nachher, gruss, ruflinie, mitBesserem } from './redner.js';

// ---------- Zeit-Grundlagen (die Uhr selbst steht in uhr.js) ----------
export const TAG0 = 330, TAG1 = 1740;      // ein Urlaubstag läuft von 05:30 bis 05:00 (Minuten seit Mitternacht; nach Mitternacht 24:xx). Die halbe Stunde dazwischen fehlt mit Absicht (uhr.js)
export const SPERRSTUNDE = 1470;           // 00:30: Danach schläft das Hotel. Wer dann noch auf der Karte ist, hat nachts etwas vor (figuren.js mitNacht)
export const MIN_MS = 5000;                // eine Urlaubsminute dauert 5 echte Sekunden (eine Urlaubsstunde 5 Minuten, ein Tag 117,5 Minuten)
export const WT = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'];
export const BAENDER = ['ohne', 'blau', 'gold']; // Bändchen-Stufen: ohne (nichts inklusive), blau (all inclusive), gold (First, Wine und Co.)
export const PLAETZE_AN = ['kopf', 'augen', 'oben', 'beine', 'fuss', 'hand']; // Kleidungsplätze an der Figur

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const fin = v => Number.isFinite(+v);
const KENN = /^[a-z0-9][a-z0-9-]{1,47}$/;
// Zufall ohne Zustand: gleiche Eingabe, gleiche Zahl (für beide Spieler und jeden Neustart)
export const rnd = (a, b = 0, c = 0) => { let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) >>> 0; n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const hashStr = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
// 'HH:MM' → Minuten; Zeiten vor 05:30 gehören zum Ende des Urlaubstags (00:15 = 24:15)
export function minuten(z) {
  if (typeof z === 'number') return z;
  const m = /^(\d{1,2}):(\d{2})$/.exec(z || '');
  if (!m) return NaN;
  const v = +m[1] * 60 + +m[2];
  return v < TAG0 ? v + 1440 : v;
}
export const hhmm = min => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(Math.floor(min % 60)).padStart(2, '0')}`;
// Wandernde Pläne: anker: () => [[Planzeit, Uhrzeit], …] | null an einer Figur, einer Schlange oder einem Ereignis (Park: Öffnungszeiten der Jahreszeit). Geschrieben ist ihr Plan
// für einen gewöhnlichen Tag; zwischen den Stützpunkten wird er gestreckt, davor und danach verschoben, der Tagesanfang bleibt. Ändert sich das Ergebnis, zählt das Paket REG.stand hoch
export function verschoben(m, A) {
  if (!A || !(m > TAG0)) return m;
  const n = A.length - 1, i = A.findIndex(p => p[0] > m), [a, b] = i === 0 ? [A[0], null] : i < 0 ? [A[n], null] : [A[i - 1], A[i]];
  return Math.max(TAG0 + 1, Math.min(1735, b ? a[1] + (m - a[0]) * (b[1] - a[1]) / (b[0] - a[0]) : m + a[1] - a[0]));
}
const inZeit = (min, v) => (Array.isArray(v?.[0]) ? v.some(x => inZeit(min, x)) : min >= minuten(v?.[0]) && min < minuten(v?.[1]));
// Zahl gegen Vorgabe: 5 = mindestens 5 · [2, 8] = von bis · { ab, bis, ist } · true/false · 'text'
function passt(x, v) {
  if (typeof v === 'number') return (+x || 0) >= v;
  if (typeof v === 'boolean') return !!x === v;
  if (typeof v === 'string') return x === v;
  if (Array.isArray(v)) return (+x || 0) >= v[0] && (+x || 0) <= v[1];
  if (plain(v)) return (v.ab == null || (+x || 0) >= v.ab) && (v.bis == null || (+x || 0) <= v.bis) && (!('ist' in v) || x === v.ist);
  return false;
}

// ---------- Registry: was die Pakete einhängen ----------
export const REG = {
  pakete: new Map(), figuren: new Map(), orte: new Map(), punkte: new Map(), karten: new Map(), dinge: new Map(), sammlungen: new Map(),
  groessen: new Map(), zustaende: new Map(), umwelt: [], nacht: [], sprueche: [], aktivitaeten: new Map(), themen: {}, ereignisse: new Map(),
  starts: new Map(), arten: new Map(), stand: 0, // stand zählt hoch, wenn sich die Registry ändert (figuren.js baut dann neu)
  fahrzeuge: new Map(), wachen: new Map(), schlangen: new Map(), ansagen: [],
  vorfaelle: [], // was in einer Schlange passieren kann: [{ id, wenn, wer: 'vor' | 'hinter', figur: '<nur sie>', ab: so viele stehen mindestens davor, sagt, wahl }]
  frueher: {}, // umbenannte Zustände: { <alte Kennung>: <neue> }, damit alte Spielstände sie behalten
  anhang: [], rufworte: {}, // Notausgang liegen (unten: mitAnhang, rufWort)
  engpaesse: [], // Notausgang chaos (unten: karte)
  blaetter: new Map(), // eigene Blätter der Pakete (installPaket, welt.js eigenBlatt)
};
// ---------- Zweite Welt: Weltregeln als Daten (docs/ibiza-welt.md „Zweite Welt: Haken“) ----------
// Dieselbe Laufzeit trägt eine zweite Füllung. Deren Einstiegsdatei ruft setWelt(def), die Ibiza-Welt ruft es nie. Jede Lesestelle fragt weltDef().<feld> und hält
// als Vorgabe, was heute gilt: Ohne Aufruf ändert sich nichts. Felder: id, stand (für js/app.js), phasen: { <phase>: Name }, mahlzeiten: [[von, bis, Name, Ort]], themenOrt: [trocken, nass], fern: [Karten, auf denen die Anlage nicht zu hören ist],
// wetter(real) → { phase, rain, level, storm }, licht: { becken: false, tag: { auf, unter } }, worte: { <schlüssel>: Text }, heisst(id, s) → Name
let WELTDEF = {};
export function setWelt(def) { WELTDEF = plain(def) ? def : {}; }
export const weltDef = () => WELTDEF;
export const weltWort = (key, vorgabe = '') => WELTDEF.worte?.[key] ?? vorgabe; // festes Wort der Oberfläche: das der Welt, sonst der heutige Text
export const heisst = (id, name, s) => WELTDEF.heisst?.(id, s) || name; // Ort oder Karte, die im Lauf der Geschichte umgetauft wird; sonst der Name aus den Daten
// ---------- Ortsverzeichnis (js/ibiza/orte.gen.js; index.js und welt.js melden es an) ----------
// Stellen sind [x, y, …] in Feldern mit Kommastelle (Feld = abgerundet). Jede Stelle steht bei genau einem Ort, dem kleinsten; ein
// Innenraum sammelt hier die Stellen seiner Teilbereiche mit ein ('la-sal' = alle Stühle aller Bereiche des La Sal).
let ORTE = {};
const stellenCache = new Map();
export function setOrte(o) { if (o && o !== ORTE) { ORTE = o; stellenCache.clear(); } }
const punktOrt = p => { const at = p?.vor || p?.at; return p?.karte && Number.isFinite(at?.[0]) ? { name: p.name, map: p.karte, kind: 'punkt', tags: [], rect: [at[0], at[1], at[0], at[1]].map(Math.floor), spots: { treff: [[Math.floor(at[0]) + 0.5, Math.floor(at[1]) + 0.5]] } } : null; };
export const ortDaten = id => ORTE[id] || punktOrt(REG.punkte.get(id)); // auch die Kennung eines Punkts mit fester Stelle: So führt die goldene Spur (ziel-ort) bis genau vor ihn
// ---------- Karten der Welt ----------
// 'out' (das Resort), die Innenkarten aus js/quest/ibiza.js und die Zusatzkarten (js/quest/karten/index.js). Eine Zusatzkarte trägt ihre Eigenschaften im
// Missionsobjekt unter welt: { frei, massstab, name, hin, zurueck, tuer } (docs/ibiza-welt.md „Zusatzkarten: so geht es“). index.js meldet die Zusatzkarten an,
// welt.js alle Karten seiner Welt (auch die Probekarte der Tests).
const WELT = {}, KARTE_HEISST = {};
export function setKarten(karten) { for (const [id, m] of Object.entries(karten || {})) if (m?.welt) { WELT[id] = m.welt; KARTE_HEISST[id] = m.name || ''; } }
export const karteWelt = id => WELT[id] || null;
export const aussen = id => id === 'out' || !!WELT[id]?.frei;                      // wie draußen: Tageslicht und Nacht, Regen, Wind, Sonne (die Flut gibt es nur auf 'out')
export const massstab = id => WELT[id]?.massstab ?? (id === 'out' ? 2.5 : 1.2);    // Meter je Feld (Anzeigen)
export const fern = id => /^stadt(-|$)/.test(id || '') || !!WELTDEF.fern?.includes(id);                            // nicht auf der Anlage (Ibiza-Stadt und ihre Räume): Dort sagt das Hotel nichts durch
export const kartenName = id => WELT[id]?.name ?? (id === 'out' ? 'Playa Rüther' : KARTE_HEISST[id] || ''); // ohne welt.name heißt eine Zusatzkarte wie ihre Karte (Souvenir Imperio) // Ortsname, wenn man in keinem Ort des Verzeichnisses steht
export function stellen(id, art, was = null) {
  const key = `${id}|${art}|${was == null ? '' : arr(was).join(',')}`;
  let l = stellenCache.get(key);
  if (!l) {
    l = [...(ORTE[id]?.spots?.[art] || [])];
    for (const O of Object.values(ORTE)) if (O.teil === id) l.push(...(O.spots?.[art] || []));
    if (was != null) l = l.filter(p => arr(was).includes(p[2]));
    stellenCache.set(key, l);
  }
  return l;
}
// Plätze, die einem Statisten der Kulisse gehören oder auf denen ein Auto steht (Art belegt: gleiche Koordinaten wie der Platz). Mit k zählt nur, wer
// gerade da ist (leute.js: Öffnungszeit, Tageszeit, Wetter, Ereignis); ohne k gehört ihm der Platz den ganzen Tag (so verteilt figuren.js)
export const gemalt = id => { let g = stellenCache.get(`${id}|#`); if (!g) stellenCache.set(`${id}|#`, g = new Set(stellen(id, 'belegt').map(p => `${p[0]},${p[1]}`))); return g; };
export const istGemalt = (id, p, k = null) => gemalt(id).has(`${p[0]},${p[1]}`) && (!k?.gast || k.gast(id, p));
// Ort als Verweis: '@zimmer' = der Ort, der im Merker zimmer steht („mein Zimmer“)
export const ortRef = (v, k) => (typeof v === 'string' && v[0] === '@' ? k.s.flags[v.slice(1)] ?? null : v);
// Steht die Reisegruppe in diesem Ort? Auch 'tag:verboten' (irgendein Ort mit dem Merkmal) und 'kind:zimmer' (irgendeiner dieser Art)
const inOrt = (m, k) => { m = ortRef(m, k); if (!m) return false; if (k.orte.has(m)) return true; const [art, x] = m.split(':'); return x != null && [...k.orte].some(o => (art === 'tag' ? ORTE[o]?.tags.includes(x) : art === 'kind' && ORTE[o]?.kind === x)); };
// Regeln, die für einen Ort gelten: seine eigenen, die seines Raums, seiner Art ('kind:zimmer') und seiner Merkmale ('tag:verboten')
export function regelnFuer(id, mitRaum = true) {
  const O = ORTE[id], keys = O ? [id, mitRaum && O.teil, `kind:${O.kind}`, ...O.tags.map(t => `tag:${t}`)] : [id];
  return keys.map(key => key && REG.orte.get(key)).filter(Boolean);
}
const fail = (p, text) => { throw new Error(`Ibiza-Paket ${p?.id}: ${text}`); };
// Jede Kennung, die ein Paket anlegt, beginnt mit „<paket>-“ (so stoßen acht Agenten nie zusammen). Ausnahme: das Grundpaket „basis“.
const eigen = (p, id, was) => { if (!KENN.test(id || '') || (p.id !== 'basis' && !id.startsWith(`${p.id}-`))) fail(p, `${was} „${id}“: Kennung muss mit „${p.id}-“ beginnen`); };
const neu = (p, map, id, was) => { eigen(p, id, was); if (map.has(id)) fail(p, `${was} „${id}“ gibt es schon`); };
const liste = (v, id = 'id') => (Array.isArray(v) ? v : Object.entries(v || {}).map(([k, x]) => ({ ...x, [id]: k })));

export function installPaket(p) {
  if (!KENN.test(p?.id || '') || REG.pakete.has(p.id)) throw new Error(`Ibiza-Paket ${p?.id} geht nicht`);
  for (const f of p.figuren || []) { neu(p, REG.figuren, f.id, 'Figur'); if (!Array.isArray(f.tag) || !f.tag.length) fail(p, `Figur ${f.id} ohne Tagesablauf`); REG.figuren.set(f.id, { ...f, paket: p.id }); }
  for (const [id, o] of Object.entries(p.orte || {})) { // Funktion eines Ortes; die Lage steht in orte.gen.js. Mehrere Pakete dürfen denselben Ort erweitern.
    const alt = REG.orte.get(id) || { id, zugang: [], wirkt: {}, tags: [], klang: [] };
    if (o.offen && alt.offen) fail(p, `Ort ${id}: Öffnungszeiten hat schon ${alt.offenVon}`);
    // Ein Paket darf einen Ort benennen (Parzellen der Stadt: Das Verzeichnis kennt nur „Laden 7“). Der Name gilt überall, wo der Ort genannt wird
    if (o.name) { if (alt.name && alt.name !== o.name) fail(p, `Ort ${id}: heißt schon „${alt.name}“ (${alt.nameVon})`); if (ORTE[id]) ORTE[id].name = o.name; }
    REG.orte.set(id, { ...alt, ...(o.offen && { offen: o.offen, zu: o.zu, offenVon: p.id }), ...(o.name && { name: o.name, nameVon: p.id }), zugang: [...alt.zugang, ...arr(o.zugang)], tags: [...new Set([...alt.tags, ...arr(o.tags)])],
      // >>> ibiza:gegner  Warum: Ins Zimmer des anderen kommt man auf einem Umweg, obwohl die Zugangsregeln der Zimmertür (Paket zimmer) nein sagen. einlass: [Bedingung …] = wer eine erfüllt, kommt trotz zugang hinein (ziel in der Bedingung = der Ort)
      einlass: [...(alt.einlass || []), ...arr(o.einlass)],
      // <<<
      ...(o.dicht != null && { dicht: !!o.dicht }), ...(o.licht != null && { licht: +o.licht }), ...(o.frei != null && { frei: !!o.frei }),
      // >>> ibiza:weltlauf  Warum: Ereignis und Themenabend müssen die Grundkulisse eines Orts übertönen können, egal welches Paket früher eingehängt wurde: klang-Einträge mit vor: true stehen vorn (das Feld vor selbst bleibt nicht in den Daten)
      klang: [...arr(o.klang).filter(x => x.vor).map(({ vor, ...x }) => x), ...alt.klang, ...arr(o.klang).filter(x => !x.vor)],
      // <<<
      wirkt: Object.fromEntries([...new Set([...Object.keys(alt.wirkt), ...Object.keys(o.wirkt || {})])].map(g => [g, (alt.wirkt[g] || 0) + (o.wirkt?.[g] || 0)])) });
  }
  for (const x of p.punkte || []) { neu(p, REG.punkte, x.id, 'Punkt'); REG.punkte.set(x.id, { ...x, paket: p.id }); }
  for (const x of liste(p.karten)) { neu(p, REG.karten, x.id, 'Karte'); if (!Array.isArray(x.posten)) fail(p, `Karte ${x.id} ohne posten`); REG.karten.set(x.id, { ...x, paket: p.id }); }
  for (const x of liste(p.dinge)) { neu(p, REG.dinge, x.id, 'Ding'); REG.dinge.set(x.id, { ...x, paket: p.id }); }
  for (const x of liste(p.sammlungen)) {
    if (REG.sammlungen.has(x.id)) { // Einträge in die Sammlung eines anderen Pakets hängen (eigene Einträge mit eigener Kennung)
      for (const e of x.eintraege || []) eigen(p, e.id, `Eintrag in ${x.id}`);
      const alt = REG.sammlungen.get(x.id); REG.sammlungen.set(x.id, { ...alt, eintraege: [...alt.eintraege, ...(x.eintraege || [])] });
    } else { eigen(p, x.id, 'Sammlung'); REG.sammlungen.set(x.id, { belohnung: [], ...x, eintraege: [...(x.eintraege || [])], paket: p.id }); }
  }
  for (const x of liste(p.groessen)) { neu(p, REG.groessen, x.id, 'Größe'); REG.groessen.set(x.id, { start: 0, h: 0, ...x, paket: p.id }); }
  for (const x of liste(p.zustaende)) { neu(p, REG.zustaende, x.id, 'Zustand'); REG.zustaende.set(x.id, { ...x, paket: p.id }); }
  for (const x of p.umwelt || []) REG.umwelt.push({ ...x, paket: p.id });
  for (const x of p.nacht || []) REG.nacht.push({ ...x, paket: p.id });
  for (const x of p.sprueche || []) REG.sprueche.push({ ...x, paket: p.id });
  for (const x of liste(p.aktivitaeten)) { neu(p, REG.aktivitaeten, x.id, 'Aktivität'); REG.aktivitaeten.set(x.id, { ...x, paket: p.id }); }
  for (const [wt, t] of Object.entries(p.themen || {})) { if (!WT.includes(wt) || REG.themen[wt]) fail(p, `Themenabend ${wt} geht nicht`); eigen(p, t.id, 'Themenabend'); REG.themen[wt] = { von: '18:30', ...t, paket: p.id }; }
  for (const x of p.ereignisse || []) {
    neu(p, REG.ereignisse, x.id, 'Ereignis'); REG.ereignisse.set(x.id, { dauer: 60, ...x, paket: p.id });
    // darin: Augenblicke innerhalb des Ereignisses (Tore während des Spiels). Jeder ist selbst ein Ereignis mit eigener Kennung.
    for (const d of x.darin || []) { neu(p, REG.ereignisse, d.id, 'Augenblick'); REG.ereignisse.set(d.id, { dauer: 2, ...d, in: x.id, paket: p.id }); }
  }
  for (const x of liste(p.fahrzeuge)) { neu(p, REG.fahrzeuge, x.id, 'Fahrzeug'); REG.fahrzeuge.set(x.id, { auf: 'land', ...x, paket: p.id }); }
  for (const x of liste(p.schlangen)) { neu(p, REG.schlangen, x.id, 'Schlange'); REG.schlangen.set(x.id, { takt: 2, abstand: 0.9, laenge: 14, ...x, paket: p.id }); }
  for (const x of p.wachen || []) { neu(p, REG.wachen, x.id, 'Wache'); REG.wachen.set(x.id, { r: 5, frist: 2.5, pause: 20, ...x, paket: p.id }); }
  for (const x of p.ansagen || []) REG.ansagen.push({ ...x, paket: p.id });
  for (const x of p.vorfaelle || []) { eigen(p, x.id, 'Vorfall'); REG.vorfaelle.push({ ...x, paket: p.id }); }
  for (const x of p.anhang || []) REG.anhang.push({ ...x, paket: p.id }); // siehe mitAnhang
  for (const x of p.engpaesse || []) REG.engpaesse.push({ ...x, paket: p.id }); // siehe karte
  // >>> ibiza:tauchen  Warum: Abtauchen muss überall gehen, wo man schwimmt, nicht an einer festen Stelle. knoepfe: [{ id, name, wenn, wirkung, ort? }] = Knopf im Kopf der Welt (ort(k): Dahin führt er; solange er dasteht, entfällt „Weg: …“ für dasselbe Ziel) neben „Aussteigen“, solange wenn gilt (welt.js knoepfe, knopf)
  for (const x of p.knoepfe || []) { eigen(p, x.id, 'Knopf'); (REG.knoepfe ||= []).push({ ...x, paket: p.id }); }
  // <<<
  // blaetter: { '<paket>-…': { baue(k, x) → Modell (reine Daten), html(Modell, { esc, kopf, fmt }) → Text, tu(k, was, wert, x) → neues x | null (zu), male(el, Modell) } }: ein Blatt mit eigenem
  // Aussehen (Park-App). Offen mit der Wirkung blatt: '<id>' oder { id, …x }; Knöpfe darin: data-a="eigen" data-id="<was>" data-w="<wert>". x merkt sich, was gewählt ist; jede Minute baut es sich neu
  for (const x of liste(p.blaetter)) { neu(p, REG.blaetter, x.id, 'Blatt'); REG.blaetter.set(x.id, { ...x, paket: p.id }); }
  Object.assign(REG.rufworte, p.rufworte); // siehe rufWort
  Object.assign(REG.frueher, p.frueher);
  for (const x of p.starts || []) { neu(p, REG.starts, x.id, 'Startpunkt'); REG.starts.set(x.id, { ...x, paket: p.id }); }
  for (const [name, def] of Object.entries(p.online?.kinds || {})) { if (!name.startsWith('ibiza-')) fail(p, `Online-Art ${name}: Kennung muss mit „ibiza-“ beginnen`); neu({ id: 'ibiza' }, REG.arten, name, 'Online-Art'); REG.arten.set(name, def); }
  // Karten mit sammlung: jeder Posten ist ein Eintrag der Sammlung (Cocktailkarte, Buffet-Pass), gesammelt wird beim Bestellen
  for (const K of liste(p.karten)) if (K.sammlung) {
    const S = REG.sammlungen.get(K.sammlung);
    if (!S) fail(p, `Karte ${K.id}: Sammlung ${K.sammlung} fehlt (im selben Paket vor der Karte anlegen oder Kennung prüfen)`);
    for (const q of K.posten) if (!q.ohneEintrag && !S.eintraege.some(e => e.id === q.id)) S.eintraege.push({ id: q.id, name: q.name, text: q.text, bild: q.bild, von: K.id });
  }
  REG.pakete.set(p.id, p); REG.stand++;
  return p;
}
// >>> ibiza:liegen  Warum: Trinkgeld und Ruf gelten bei jedem Personal, dessen Figuren einem anderen Paket gehören (Punkt 27), und der Ruf soll nirgends als nackte Zahl stehen.
// anhang: [{ tags: ['personal'] | figur: '<id>', wahl: [Option …], rede: [Eintrag mit id und nur …], nah: [ … ] }]: Ein Paket hängt etwas an alle
// Figuren mit einem Merkmal. Optionen stehen am Ende jedes Einstiegs, mit vorn: true am Anfang (was nur jetzt geht: Ladenschluss) (statt: 'Wort' = nur, wenn dort noch keine Option das Wort nennt), nah kommt zuerst dran.
export function mitAnhang(def) {
  const A = REG.anhang.filter(x => (x.figur ? x.figur === def.id : arr(x.tags).some(t => def.tags?.includes(t))));
  if (!A.length) return def;
  const wahl = A.flatMap(x => x.wahl || []), dazu = e => wahl.filter(o => !o.statt || !(e.wahl || []).some(q => typeof q.text === 'string' && q.text.includes(o.statt)));
  const eigene = def.rede?.length ? def.rede : [{ sagt: def.text || '' }];
  return { ...def, tag: mitVorrang(def.tag, A), nah: [...A.flatMap(x => x.nah || []), ...(def.nah || [])], rede: [...eigene.map(e => (e.nur || !wahl.length ? e : { ...e, wahl: [...dazu(e).filter(o => o.vorn), ...(e.wahl || []), ...dazu(e).filter(o => !o.vorn)] })), ...A.flatMap(x => x.rede || [])] };
}
// >>> ibiza:chaos  Warum: Bei einem Ereignis sollen Figuren anderer Pakete wirklich umziehen (alle an die Bar, Engländer hinter die Barrikade), ohne dass jeder Plan davon weiß.
// anhang: { tags, tag: [Planeintrag …] } (ohne von, ohne platz, wenn aus der Welt). Solange sein wenn gilt, geht ein solcher Eintrag dem eigenen Plan vor (figuren.js planIndex). Er steht hinten: Die Nummern der eigenen Einträge bleiben
// Ein Eintrag mit eigenem von ist ein gewöhnlicher Planeintrag für diese Uhrzeit und steht vorn (Hildegard sucht vormittags hier, nachmittags dort).
const mitVorrang = (tag, A) => { const dazu = A.flatMap(x => x.tag || []); return dazu.length && tag ? [...dazu.filter(e => e.von), ...tag, ...dazu.filter(e => !e.von).map(e => ({ ...e, von: '05:30', vorrang: true }))] : tag; };
// <<<
// rufworte: { personal: { name: 'Personal', stufen: [[30, 'Liebling des Hauses'], …, [-50, 'verrufen']] } } (absteigend) → Wort statt Zahl; ohne Worte die Zahl
export const rufWort = (kreis, n) => REG.rufworte[kreis]?.stufen.find(([ab]) => n >= ab)?.[1] ?? String(Math.round(n));
export const rufName = kreis => REG.rufworte[kreis]?.name || kreis;
// <<<
// ---------- Spielstand save.ibiza ----------
// Alles, was die Welt behält, steht hier. cleanStand hält jeden Unsinn aus (alter, kaputter oder bearbeiteter Stand): Es kommt immer
// ein gültiger Stand heraus, nie ein Fehler. Pakete speichern Eigenes unter pakete[<paket>] (paket.clean prüft es) oder als Merker (flag).
export function neuerStand() {
  return verleibe({ v: 1, t: 0, tag: -1, werte: Object.fromEntries([...REG.groessen].map(([id, g]) => [id, g.start || 0])), zust: {}, zustVon: {}, flags: {}, tasche: {}, leib: {}, band: 'blau',
    ruf: {}, merk: {}, alben: {}, lohn: {}, buch: [], einmal: {}, heute: { max: {}, n: {} }, zaehler: {}, plaetze: {}, missionen: {}, pakete: {}, ort: null,
    vor: 0, echt: 0, in: null, fzg: {}, eigen: {}, akte: [], kennt: [], gesehen: [] }); // vor: so weit ist die eigene Uhr der Welt voraus (Schlafen), echt: letzte echte Zeit · in: Fahrzeug, in dem die Gruppe sitzt · fzg: wo Fahrzeuge heute stehen · kennt: Orte auf dem Hotelplan · gesehen: benutzte Stellen (Kurzform, zeichen.js)
}
// ---------- Eigener Körper: Hunger, Pegel, Sonne, Nässe, Kater und Kleidung hat jeder Rüther für sich ----------
// Größen mit leib: true, ihre Tageshöchstwerte und das, was einer anhat, stehen in s.leib[<rüther>] = { werte, max, an }. s.werte.pegel, s.heute.max.pegel und
// s.an zeigen immer auf den, der gerade handelt (s.wer, nicht gespeichert). '*' ist der Körper ohne Namen: Vorlage für jeden, der zum ersten Mal auftaucht.
// Laune, Erholung und alle übrigen Größen teilt sich die Gruppe. Zustände auf Zeit: s.zust[id] = Ende, s.zustVon[id] = { <rüther>: Ende }, wenn nicht alle ihn haben.
const amLeib = g => !!REG.groessen.get(g)?.leib;
export function leibVon(s, wer = s.wer) {
  if (!s.leib[wer]) { // Kleidung gibt es nur so oft, wie sie in der Tasche steckt: Wer zuerst kommt, hat den Hut
    const V = s.leib['*'];
    s.leib[wer] = { werte: { ...V.werte }, max: { ...V.max }, an: Object.fromEntries(Object.entries(V.an).filter(([, id]) => traeger(s, id).length < hat(s, id))) };
  }
  return s.leib[wer];
}
const ansicht = (o, s, fach) => { for (const [g, G] of REG.groessen) if (G.leib) Object.defineProperty(o, g, { get: () => leibVon(s)[fach][g], set: v => { leibVon(s)[fach][g] = v; }, enumerable: true, configurable: true }); return o; };
function verleibe(s) {
  Object.defineProperty(s, 'wer', { value: '*', writable: true, enumerable: false });
  s.leib['*'] ||= { werte: Object.fromEntries([...REG.groessen].filter(([, G]) => G.leib).map(([g, G]) => [g, G.start || 0])), max: {}, an: {} };
  Object.defineProperty(s, 'an', { get: () => leibVon(s).an, set: v => { leibVon(s).an = v; }, enumerable: true, configurable: true });
  ansicht(s.werte, s, 'werte'); ansicht(s.heute.max, s, 'max');
  const gemein = o => Object.fromEntries(Object.entries(o).filter(([g]) => !amLeib(g)));
  Object.defineProperty(s, 'toJSON', { value: () => ({ ...s, an: undefined, werte: gemein(s.werte), heute: { ...s.heute, max: gemein(s.heute.max) } }), enumerable: false }); // im Spielstand stehen die Körper nur in leib
  return s;
}
let tief = 0;
export function als(s, wer, fn) { const alt = s.wer; s.wer = wer; tief++; try { return fn(); } finally { tief--; s.wer = alt; } } // so lange handelt und fühlt dieser eine
export const fuehre = (s, wer) => { if (!tief && wer) s.wer = wer; }; // wer ab jetzt handelt (welt.js: der Gesteuerte); mitten in als() bleibt es dabei
export const ziele = k => k.fuer ?? (k.team.length ? k.team : [k.s.wer]); // wen eine Wirkung trifft: k.fuer (gewählt) oder alle, die gerade zusammen handeln
export const jeder = (k, fn) => ziele(k).map(wer => als(k.s, wer, () => fn(wer, { ...k, fuer: [wer] })));
const alleVon = k => (k.alle?.length ? k.alle : k.team.length ? k.team : [k.s.wer]);
const truppsVon = k => (k.leute || [{ team: k.team.length ? k.team : [k.s.wer], orte: k.orte }]).map(T => ({ team: T.team, k: { ...k, team: T.team[0] === '*' ? [] : T.team, orte: T.orte } }));
export const rufname = id => id.charAt(0).toUpperCase() + id.slice(1);
const und = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0] || '');
export const traeger = (s, id) => Object.keys(s.leib).filter(p => (p !== '*' || s.wer === '*') && Object.values(s.leib[p].an).includes(id)); // wer das Ding gerade anhat

const zahl = (v, a, b, d = 0) => (fin(v) ? clamp(+v, a, b) : d);
const prim = v => typeof v === 'string' ? v.slice(0, 80) : typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'boolean' ? v : null;
const map = (o, key, val, max = 400) => Object.fromEntries(Object.entries(plain(o) ? o : {}).filter(([k]) => typeof k === 'string' && k.length <= 64 && key(k)).slice(0, max).map(([k, v]) => [k, val(v, k)]).filter(([, v]) => v != null));
export function cleanStand(raw) {
  const r = plain(raw) ? raw : {}, s = neuerStand();
  s.t = zahl(r.t, 0, 1e14); s.tag = fin(r.tag) ? Math.floor(+r.tag) : -1;
  for (const [id, g] of REG.groessen) if (!g.leib) s.werte[id] = zahl(r.werte?.[id], g.min ?? 0, g.max ?? 100, g.start || 0);
  const heute = o => { const n = {}; for (const [k, v] of Object.entries(plain(o) ? o : {})) { const q = REG.frueher[k] || k; n[q] = plain(v) ? { ...n[q], ...v } : Math.max(n[q] ?? v, v); } return n; };
  s.zust = map(heute(r.zust), k => REG.zustaende.has(k), v => (fin(v) ? +v : null));
  s.zustVon = map(heute(r.zustVon), k => s.zust[k] != null, v => (plain(v) ? map(v, k => KENN.test(k), x => (fin(x) ? +x : null), 12) : null));
  s.flags = map(r.flags, k => KENN.test(k), prim);
  s.tasche = map(r.tasche, k => REG.dinge.has(k), (v, k) => (zahl(v, 0, REG.dinge.get(k).stapel ?? 99) | 0) || null);
  // Stand von vor den eigenen Körpern: Werte und Kleidung der Gruppe werden zur Vorlage für jeden
  const leiber = plain(r.leib) && plain(r.leib['*']) ? r.leib : { '*': { werte: r.werte, max: r.heute?.max, an: r.an } };
  for (const [wer, b] of Object.entries(leiber).filter(([p, b]) => (p === '*' || KENN.test(p)) && plain(b)).slice(0, 14)) {
    s.leib[wer] = { werte: Object.fromEntries([...REG.groessen].filter(([, G]) => G.leib).map(([g, G]) => [g, zahl(b.werte?.[g], G.min ?? 0, G.max ?? 100, G.start || 0)])), max: map(b.max, amLeib, v => zahl(v, 0, 100)), an: {} };
    s.leib[wer].an = map(b.an, k => PLAETZE_AN.includes(k), (v, k) => (REG.dinge.get(v)?.platz === k && (wer === '*' ? s.tasche[v] : traeger(s, v).filter(p => p !== '*').length < (s.tasche[v] || 0)) /* die Vorlage zählt nicht mit: Sonst verlöre beim zweiten Laden der seinen Hut, der ihn von ihr hat */ ? v : null));
  }
  s.band = BAENDER.includes(r.band) ? r.band : 'blau';
  s.ruf = map(r.ruf, k => KENN.test(k), v => (fin(v) ? zahl(v, -50, 100) : null), 40);
  s.merk = map(r.merk, k => k.length <= 48, v => { const m = map(v, k => k.length <= 24, prim, 60); return Object.keys(m).length ? m : null; });
  s.alben = map(r.alben, k => REG.sammlungen.has(k), (v, k) => map(v, e => REG.sammlungen.get(k).eintraege.some(x => x.id === e), x => (fin(x) ? +x : null)), 60);
  s.lohn = map(r.lohn, k => k.length <= 64, v => (v ? true : null));
  s.buch = (Array.isArray(r.buch) ? r.buch : []).filter(e => plain(e) && fin(e.tag) && fin(e.min) && typeof e.text === 'string').slice(-80).map(e => ({ tag: +e.tag, min: +e.min, text: e.text.slice(0, 160) }));
  s.einmal = map(r.einmal, k => k.length <= 64, v => (fin(v) ? +v : null), 2000);
  s.heute = { max: ansicht(map(r.heute?.max, k => REG.groessen.has(k) && !amLeib(k), v => zahl(v, 0, 100)), s, 'max'), n: map(r.heute?.n, k => k.length <= 48, v => zahl(v, 0, 1e6), 400) };
  s.zaehler = map(r.zaehler, k => k.length <= 48, v => zahl(v, 0, 1e9), 900);
  s.plaetze = map(r.plaetze, k => k.length <= 64, v => (fin(v) ? +v : null), 40);
  s.missionen = map(r.missionen, k => k.length <= 48, v => (plain(v) ? { n: zahl(v.n, 0, 1e6) | 0, done: !!v.done } : null), 80);
  for (const [id, p] of REG.pakete) if (typeof p.clean === 'function') { try { s.pakete[id] = p.clean(r.pakete?.[id]); } catch { s.pakete[id] = p.clean(undefined); } }
  s.ort = plain(r.ort) && typeof r.ort.karte === 'string' && r.ort.karte.length <= 32 && fin(r.ort.x) && fin(r.ort.y) ? { karte: r.ort.karte, x: +r.ort.x, y: +r.ort.y } : null;
  s.vor = zahl(r.vor, 0, 30 * 86_400_000); s.echt = zahl(r.echt, 0, 1e14);
  s.in = REG.fahrzeuge.has(r.in) ? r.in : null;
  s.fzg = map(r.fzg, k => REG.fahrzeuge.has(k), v => (plain(v) && fin(v.tag) && typeof v.karte === 'string' && v.karte.length <= 32 && fin(v.x) && fin(v.y) ? { tag: +v.tag, karte: v.karte, x: +v.x, y: +v.y, ...(fin(v.bis) && { bis: +v.bis }), ...(typeof v.art === 'string' && { art: v.art.slice(0, 16) }) } : null), 60);
  s.eigen = map(r.eigen, k => REG.ereignisse.has(k), v => (plain(v) && fin(v.tag) && fin(v.von) && fin(v.bis) && v.tag >= s.tag - 1 ? { tag: +v.tag, von: zahl(v.von, TAG0, TAG1), bis: zahl(v.bis, TAG0, TAG1) } : null), 20); // selbst ausgelöste Ereignisse
  s.akte = (Array.isArray(r.akte) ? r.akte : []).filter(t => plain(t) && typeof t.was === 'string' && fin(t.tag) && fin(t.min) && Array.isArray(t.wer)).slice(-30).map(t => ({ was: t.was.slice(0, 80), schwere: zahl(t.schwere, 0, 100, 10), zeuge: typeof t.zeuge === 'string' ? t.zeuge.slice(0, 64) : null, wer: t.wer.filter(w => typeof w === 'string' && w.length <= 24).slice(0, 9), tag: +t.tag, min: +t.min })); // Taten (Wirkung tat)
  const texte = (v, ok, max) => [...new Set((Array.isArray(v) ? v : []).filter(x => typeof x === 'string' && ok(x)))].slice(-max);
  s.kennt = texte(r.kennt, x => /^@?[a-z0-9.-]{2,48}$/.test(x), 400);
  s.gesehen = texte(r.gesehen, x => /^[a-z0-9]{1,8}$/.test(x), 2500);
  return s;
}

// ---------- Kontext: womit Bedingungen und Wirkungen rechnen ----------
// k = { s: Stand, l: Lage (uhr.js), f: Figur oder Punkt, an dem gerade etwas passiert, orte: Set der Orte, in denen der Spieler steht,
//       karte: 'out' | Innenraum, team: [Rüther, die gerade zusammen handeln], alle: [alle auf der Reise], wer: der Gesteuerte, fuer: [nur sie trifft die Wirkung],
//       leute: [{ team, orte }] (wer sonst noch wo ist; tick rechnet jeden dort, wo er steht), env: { sats: { get, add, take } }, meld: [Meldungen], rng, zaehle(ort) }
export function kontext(s, l, x = {}) { fuehre(s, x.wer ?? x.team?.[0]); return { s, l, f: null, orte: new Set(), karte: 'out', team: [], env: null, meld: [], rng: Math.random, zaehle: () => 0, bei: null, tut: null, ...x }; }
const IMMER = 1e9; // Merker in einmal, der nie verfällt
const AKTIV = new WeakMap(); // Stand → { <rüther>: Kennungen seiner gerade aktiven Zustände } (nicht im Spielstand)
export const aktivVon = (s, wer = s.wer) => AKTIV.get(s)?.[wer] || [];
const setzeAktiv = (s, l) => { let A = AKTIV.get(s); if (!A) AKTIV.set(s, A = {}); A[s.wer] = l; };
const bandNr = b => Math.max(0, BAENDER.indexOf(b));
export const hat = (s, id) => s.tasche[id] || 0;
export const traegt = (s, x) => (plain(x) && x.platz ? arr(x.platz).some(p => !!s.an[p]) : Object.values(s.an).some(id => id === x || (plain(x) && REG.dinge.get(id)?.tags?.includes(x.tag)))); // Ding · { tag } · { platz: 'oben' } = irgendetwas an diesem Platz
const merkVon = (k, key) => { const [a, b] = key.includes('.') ? key.split('.') : [k.f?.id, key]; return k.s.merk[a]?.[b]; };

// ---------- Bedingungen ----------
// Eine Bedingung ist ein Objekt; alle genannten Schlüssel müssen gelten. Liste = alle. Funktion (k) → bool ist der Notbehelf.
// Schlüssel der Welt (auch in Tagesabläufen erlaubt): zeit, tag, phase, wetter, thema, ereignis, gestern, nicht, alle, eins.
export const WELT_SCHLUESSEL = ['zeit', 'tag', 'phase', 'wetter', 'wind', 'thema', 'ereignis', 'gestern', 'nicht', 'alle', 'eins'];
const PRUEFER = {
  zeit: (v, k) => inZeit(k.l.min, v),
  tag: (v, k) => arr(v).includes(WT[k.l.wt]),
  phase: (v, k) => arr(v).includes(k.l.phase),
  wetter: (v, k) => arr(v).some(w => k.l.wetter?.[w]),
  wind: (v, k) => passt(k.l.wind?.st, v),                      // 0 still, 1 leicht, 2 windig, 3 stürmisch: wind: 2 = mindestens windig, wind: { bis: 1 }
  thema: (v, k) => (v === true ? !!k.l.thema : arr(v).includes(k.l.thema)),
  ereignis: (v, k) => (v === true ? k.l.ereignisse.length > 0 : arr(v).some(e => k.l.ereignisse.includes(e))),
  gestern: (v, k) => arr(v).some(e => k.l.gestern?.includes(e)), // Ereignis oder Themenabend stand gestern auf dem Programm (uhr.js; für beide Spieler gleich, auch wer nicht dabei war)
  ort: (v, k) => arr(v).some(o => inOrt(o, k)),                 // auch '@zimmer' (Merker), 'tag:verboten', 'kind:zimmer'
  ziel: (v, k) => arr(v).some(o => ortRef(o, k) === k.ziel),    // (in Zugangsregeln) der Ort, um den es geht: ziel: '@zimmer' = das eigene Zimmer
  fahrzeug: (v, k) => (typeof v === 'boolean' ? !!k.s.in === v : arr(v).includes(k.s.in)), // die Gruppe sitzt in diesem (true: irgendeinem) Fahrzeug
  raum: (v, k) => arr(v).includes(k.karte),                     // 'out' oder Kennung des Innenraums, in dem der Spieler ist
  bei: (v, k) => arr(v).some(o => o === k.bei || (k.bei && o === ORTE[k.bei]?.teil)), // Ort (oder dessen Raum), an dem die angesprochene Figur laut Plan gerade ist
  tut: (v, k) => arr(v).includes(k.tut),                        // was sie dort tut (tut des Planeintrags)
  draussen: (v, k) => (aussen(k.karte) || istFrei(k.karte) || [...k.orte].some(istFrei)) === v, // unter freiem Himmel (auch Zusatzkarten mit welt.frei und Orte mit frei: true, das Dach; ein Bereich mit frei: true auf einer Karte mit Dach, die Terrasse)
  jagd: (v, k) => !!k.jagd === v,                                 // jemand ist gerade hinter diesem Trupp her (verfolgung.js)
  schatten: (v, k) => !!k.schatten?.(k.s.wer) === v,             // wo dieser eine gerade steht oder liegt: Baum, Segel, Vordach, offener Schirm (strand/haut.js)
  zustand: (v, k) => arr(v).some(z => aktivVon(k.s).includes(z)),
  ohne: (v, k) => !arr(v).some(z => aktivVon(k.s).includes(z)),
  wert: (v, k) => Object.entries(v).every(([g, x]) => passt(k.s.werte[g], x)),
  max: (v, k) => Object.entries(v).every(([g, x]) => passt(k.s.heute.max[g], x)),
  hat: (v, k) => (plain(v) ? Object.entries(v).every(([d, n]) => hat(k.s, d) >= n) : arr(v).every(d => hat(k.s, d) > 0)),
  traegt: (v, k) => arr(v).some(x => traegt(k.s, x)),
  band: (v, k) => bandNr(k.s.band) >= bandNr(v),
  ruf: (v, k) => Object.entries(v).every(([kreis, x]) => passt(k.s.ruf[kreis] || 0, x)),
  merk: (v, k) => Object.entries(v).every(([key, x]) => passt(merkVon(k, key), x)),
  flag: (v, k) => (plain(v) ? Object.entries(v).every(([f, x]) => passt(k.s.flags[f], x)) : arr(v).every(f => !!k.s.flags[f])),
  team: (v, k) => arr(v).some(r => k.team.includes(r)),
  gesammelt: (v, k) => Object.entries(v).every(([sid, x]) => (typeof x === 'number' ? Object.keys(k.s.alben[sid] || {}).length >= x : arr(x).every(e => k.s.alben[sid]?.[e] != null))),
  einmal: (v, k) => k.s.einmal[v] !== k.l.tag,                 // heute noch nicht geschehen (gesetzt mit der Wirkung einmal)
  nie: (v, k) => k.s.einmal[v] == null,                        // überhaupt noch nie (gesetzt mit der Wirkung nie)
  mission: (v, k) => arr(v).every(m => k.s.missionen[m]?.done),
  sats: (v, k) => (k.env?.sats?.get?.() ?? 0) >= v,
  zaehler: (v, k) => Object.entries(v).every(([z, x]) => passt(k.s.zaehler[z] || 0, x)),
  heute: (v, k) => Object.entries(v).every(([z, x]) => passt(k.s.heute.n[z] || 0, x)),
  andrang: (v, k) => passt(k.zaehle(v.ort), v.ab ?? v),       // wie viele Figuren gerade an einem Ort sind
  // Tagesform: je Urlaubstag und Salz fest (für beide Spieler gleich). [0.3, 'salz'] oder [0.3, 'salz', 'fund'] (mal Fundchance des Zustands)
  zufall: (v, k) => rnd(k.l.tag, hashStr(v[1] ?? k.f?.id ?? '')) < v[0] * (v[2] === 'fund' ? wahrnehmung(k.s).fund : 1),
  nicht: (v, k) => !gilt(v, k),
  alle: (v, k) => v.every(x => gilt(x, k)),
  eins: (v, k) => v.some(x => gilt(x, k)),
};
export const SCHLUESSEL = Object.keys(PRUEFER);
export function gilt(b, k) {
  if (b == null || b === true) return true;
  if (b === false) return false;
  if (typeof b === 'function') return !!b(k);
  if (Array.isArray(b)) return b.every(x => gilt(x, k));
  for (const [key, v] of Object.entries(b)) if (!PRUEFER[key]?.(v, k)) return false; // unbekannter Schlüssel gilt nie
  return true;
}

// ---------- Tasche, Kleidung, Bändchen ----------
export function gib(s, id, n = 1) { const D = REG.dinge.get(id); if (!D || !(n > 0)) return 0; const neuN = Math.min(D.stapel ?? 99, hat(s, id) + n), d = neuN - hat(s, id); s.tasche[id] = neuN; return d; }
export function nimm(s, id, n = 1) {
  if (hat(s, id) < n) return false;
  s.tasche[id] -= n;
  if (!s.tasche[id]) delete s.tasche[id];
  for (let l; (l = traeger(s, id)).length > hat(s, id);) delete s.leib[l.includes(s.wer) ? s.wer : l.at(-1)].an[REG.dinge.get(id).platz]; // eins weniger da, als getragen wird
  return true;
}
// Anziehen: Gibt es das Stück nicht oft genug, gibt es ein anderer her
export function trage(s, id) {
  const D = REG.dinge.get(id);
  if (!D?.platz || !hat(s, id)) return false;
  const l = traeger(s, id);
  if (!l.includes(s.wer) && l.length >= hat(s, id)) delete s.leib[l.at(-1)].an[D.platz];
  s.an[D.platz] = id;
  return true;
}
export function lege(s, platz) { if (!s.an[platz]) return false; delete s.an[platz]; return true; }

// ---------- Tagebuch ----------
export function schreibe(s, l, text) { if (!text) return; s.buch.push({ tag: l.tag, min: Math.floor(l.min), text: String(text).slice(0, 160) }); if (s.buch.length > 80) s.buch.splice(0, s.buch.length - 80); }

// ---------- Sammlungen ----------
export function sammle(s, sid, eid, k) {
  const S = REG.sammlungen.get(sid);
  if (plain(eid) && Array.isArray(eid.heute)) eid = eid.heute[Math.floor(rnd(k.l.tag, hashStr(sid)) * eid.heute.length)]; // „jeden Tag ein anderes“
  const E = S?.eintraege.find(e => e.id === eid);
  if (!E || s.alben[sid]?.[eid] != null) return false;
  (s.alben[sid] ||= {})[eid] = k.l.tag;
  k.meld.push({ art: 'sammlung', text: `${S.name}: ${E.name}`, sid, eid });
  schreibe(s, k.l, E.tagebuch || `${S.name}: ${E.name}.`);
  const n = Object.keys(s.alben[sid]).length;
  S.belohnung.forEach((b, i) => { // Belohnungen: { ab: 5, wirkung } oder { alle: true, wirkung }, jede einmal
    if (s.lohn[`${sid}:${i}`] || !(b.alle ? n >= S.eintraege.length : n >= b.ab)) return;
    s.lohn[`${sid}:${i}`] = true;
    k.meld.push({ art: 'belohnung', text: b.text || `${S.name}: Belohnung` });
    wirke(b.wirkung, k);
  });
  return true;
}
export const albumStand = (s, sid) => { const S = REG.sammlungen.get(sid); return S ? { n: Object.keys(s.alben[sid] || {}).length, von: S.eintraege.length } : { n: 0, von: 0 }; };

// ---------- Wirkungen ----------
// Eine Wirkung ist ein Objekt. Schlüssel, die eine Größe benennen, ändern sie um den Wert ({ satt: 30, pegel: 12 }); dazu die Schlüssel
// unten. Meldungen landen in k.meld (die Oberfläche zeigt sie). Funktion (k) ist der Notbehelf.
function mal(g, k) { // Faktor auf Zuwachs einer Größe: Regeln der Größe, getragene Sachen, aktive Zustände
  let f = 1;
  for (const r of REG.groessen.get(g)?.plus || []) if (gilt(r.wenn, k)) f *= r.mal;
  for (const id of Object.values(k.s.an)) f *= REG.dinge.get(id)?.schutz?.[g] ?? 1;
  for (const z of aktivVon(k.s)) f *= REG.zustaende.get(z)?.mal?.[g] ?? 1;
  return f;
}
// Eine Körpergröße ändert sich bei jedem, den die Wirkung trifft, mit seinen eigenen Faktoren; die gemeinsamen einmal
export function aendere(s, g, d, k) { if (k && amLeib(g)) jeder(k, () => stelleUm(s, g, d, k)); else stelleUm(s, g, d, k); }
function stelleUm(s, g, d, k) {
  const G = REG.groessen.get(g);
  if (!G || !fin(d)) return;
  const v = clamp((s.werte[g] ?? G.start ?? 0) + (d > 0 && k ? d * mal(g, k) : d), G.min ?? 0, G.max ?? 100);
  s.werte[g] = v; s.heute.max[g] = Math.max(s.heute.max[g] || 0, v);
}
const rechne = (alt, v) => (typeof v === 'string' && /^[+-]\d+$/.test(v) ? (+alt || 0) + +v : v);
// Zustand auf Zeit: bei denen, die es trifft (gruppe: true am Zustand = betrifft immer alle, etwa abgelenktes Personal)
const trifftAlle = (k, id) => REG.zustaende.get(id)?.gruppe || alleVon(k).every(p => ziele(k).includes(p));
function beginne(k, id, bis) {
  const s = k.s;
  if (trifftAlle(k, id)) { s.zust[id] = bis; delete s.zustVon[id]; return; }
  const von = (s.zustVon[id] ||= s.zust[id] > k.l.ms ? Object.fromEntries(alleVon(k).map(p => [p, s.zust[id]])) : {});
  for (const p of ziele(k)) von[p] = bis;
  s.zust[id] = Math.max(...Object.values(von));
}
export function beende(k, id) {
  const s = k.s;
  if (!trifftAlle(k, id) && s.zust[id] != null) {
    const von = (s.zustVon[id] ||= Object.fromEntries(alleVon(k).map(p => [p, s.zust[id]])));
    for (const p of ziele(k)) delete von[p];
    if (Object.keys(von).length) { s.zust[id] = Math.max(...Object.values(von)); return; }
  }
  delete s.zust[id]; delete s.zustVon[id];
}
const WIRKER = {
  setze: (v, k) => { for (const [g, x] of Object.entries(v)) if (REG.groessen.has(g)) { const los = () => { const n = typeof x === 'function' ? x(k) : x; k.s.werte[g] = 0; stelleUm(k.s, g, n); }; if (amLeib(g)) jeder(k, los); else los(); } },
  zustand: (v, k) => { for (const [id, min] of Object.entries(plain(v) ? v : { [v]: 60 })) if (REG.zustaende.has(id)) beginne(k, id, k.l.ms + min * MIN_MS); },
  ende: (v, k) => { for (const id of arr(v)) beende(k, id); },
  gib: (v, k) => { for (const [d, n] of Object.entries(plain(v) ? v : { [v]: 1 })) if (gib(k.s, d, n)) k.meld.push({ art: 'ding', text: `+${n > 1 ? `${n} ` : ''}${REG.dinge.get(d).name}`, ding: d }); },
  nimm: (v, k) => { for (const [d, n] of Object.entries(plain(v) ? v : { [v]: 1 })) nimm(k.s, d, n); },
  trage: (v, k) => { for (const d of arr(v)) { jeder(k, wer => { const l = traeger(k.s, d); if (!l.includes(wer) && l.length < hat(k.s, d)) trage(k.s, d); }); if (!ziele(k).some(p => traeger(k.s, d).includes(p))) als(k.s, ziele(k)[0], () => trage(k.s, d)); } }, // jeder, für den eins da ist; sonst der Erste
  lege: (v, k) => { for (const p of arr(v)) jeder(k, () => lege(k.s, p)); },
  band: (v, k) => { if (BAENDER.includes(v)) { k.s.band = v; k.meld.push({ art: 'band', text: `${weltWort('band', 'Bändchen')}: ${v}` }); } },
  sats: (v, k) => { if (v > 0) k.env?.sats?.add?.(v); else if (v < 0) k.env?.sats?.take?.(-v); if (v) k.meld.push({ art: 'sats', text: `${v > 0 ? '+' : '−'}${Math.abs(v)} Sats` }); },
  ruf: (v, k) => { for (const [kreis, d] of Object.entries(v)) k.s.ruf[kreis] = clamp((k.s.ruf[kreis] || 0) + d, -50, 100); },
  merke: (v, k) => { if (k.f?.id) for (const [key, x] of Object.entries(v)) (k.s.merk[k.f.id] ||= {})[key] = rechne(k.s.merk[k.f.id]?.[key], x); },
  merkeBei: (v, k) => { for (const [f, m] of Object.entries(v)) for (const [key, x] of Object.entries(m)) (k.s.merk[f] ||= {})[key] = rechne(k.s.merk[f]?.[key], x); },
  flag: (v, k) => { for (const [f, x] of Object.entries(plain(v) ? v : Object.fromEntries(arr(v).map(f => [f, true])))) k.s.flags[f] = rechne(k.s.flags[f], x); },
  flagWeg: (v, k) => { for (const f of arr(v)) delete k.s.flags[f]; },
  zaehle: (v, k) => { for (const z of arr(v)) { k.s.zaehler[z] = (k.s.zaehler[z] || 0) + 1; k.s.heute.n[z] = (k.s.heute.n[z] || 0) + 1; } },
  sammle: (v, k) => { for (const [sid, e] of Object.entries(v)) for (const eid of (plain(e) ? [e] : arr(e))) sammle(k.s, sid, eid, k); },
  tagebuch: (v, k) => schreibe(k.s, k.l, v),
  sagt: (v, k) => k.meld.push({ art: 'text', text: v }),
  einmal: (v, k) => { for (const key of arr(v)) k.s.einmal[key] = k.l.tag; },
  nie: (v, k) => { for (const key of arr(v)) k.s.einmal[key] = IMMER; },
  zufall: (v, k) => { let r = k.rng(); for (const z of v) { if (r < z.p) return wirke(z.wirkung, k); r -= z.p; } }, // [{ p: 0.3, wirkung }, …], der Rest: nichts
  // Aufträge an die Laufzeit (welt.js führt sie aus, sobald die Wirkung durch ist; ohne Ansicht stehen sie nur in k.meld)
  effekt: (v, k) => { for (const e of arr(v)) k.meld.push({ art: 'auftrag', was: 'effekt', v: e, f: k.f }); },   // etwas fliegt, spritzt, blitzt, jubelt (siehe welt.js EFFEKTE)
  ton: (v, k) => k.meld.push({ art: 'auftrag', was: 'ton', v }),                                               // Ton aus js/audio.js (sfx.play)
  versetze: (v, k) => k.meld.push({ art: 'auftrag', was: 'versetze', v }),                                     // die Gruppe steht woanders: { ort, platz, i } | '@zimmer' | { karte, at }
  schlafe: (v, k) => k.meld.push({ art: 'auftrag', was: 'schlafe', v }),                                       // der Urlaubstag endet jetzt, weiter am nächsten Morgen (true | 'HH:MM')
  komm: (v, k) => k.meld.push({ art: 'auftrag', was: 'komm', v }),                                             // die nächste Figur mit einem dieser Tags kommt zur Gruppe
  kennt: (v, k) => { for (const o of arr(v)) if (o && !k.s.kennt.includes(o)) k.s.kennt.push(o); },             // Orte stehen ab jetzt auf dem Hotelplan (Hinweis bekommen)
  tun: (v, k) => k.meld.push({ art: 'auftrag', was: 'tun', v, f: k.f }),                                       // danach etwas öffnen (dieselben Formen wie tun am Punkt)
  besuch: (v, k) => k.meld.push({ art: 'auftrag', was: 'besuch', v }),                                         // diese Figur kommt durch die Tür dieser Karte herein: { figur, tut, runde: [[x, y], …] = geht diese Stellen ab und wieder hinaus, danach: Wirkung } oder { figur, ruft, rede } = kommt zur Gruppe und spricht
  blatt: (v, k) => k.meld.push({ art: 'auftrag', was: 'blatt', v }), // eigenes Blatt eines Pakets öffnen (installPaket, blaetter)
  auftritt: (v, k) => k.meld.push({ art: 'auftrag', was: 'auftritt', v }),                                     // einer aus der Gruppe steht auf der Bühne, bis das Blatt zugeht: { karte, at, wer: 'hildegard' (sonst der Erste) }
  schlange: (v, k) => k.meld.push({ art: 'auftrag', was: 'schlange', v }),                                     // in der Schlange n Plätze vor (> 0) oder zurück (< 0)
  sprich: (v, k) => k.meld.push({ art: 'auftrag', was: 'sprich', v }),                                         // einer aus der Gruppe sagt etwas: { wer: 'hildegard', sagt: 'Text' }
  reise: (v, k) => k.meld.push({ art: 'auftrag', was: 'reise', v }),                                           // die Gruppe macht sich auf den Weg: '<ort>' oder { ort, art: 'zug' }
  warte: (v, k) => k.meld.push({ art: 'auftrag', was: 'warte', v }),                                           // Zeit vergehen lassen: Minuten oder { bis: 'HH:MM' }
  dauert: (v, k) => k.meld.push({ art: 'auftrag', was: 'dauert', v }),                                         // so viele Urlaubsminuten hat das gedauert: Die Uhr läuft sie im Zeitraffer ab, ohne eigenes Blatt (Spiel, Behandlung, Essen)
  isst: (v, k) => k.meld.push({ art: 'auftrag', was: 'isst', v }),                                             // so viele Urlaubsminuten braucht ein Teller oder Glas. Was zugleich auf dem Tisch steht, wird zugleich gegessen: Es zählt das Längste, nicht die Summe
  tat: (v, k) => { // etwas Verbotenes: 'Handtuch geklaut' | { was, schwere: 10, r: 8 (so weit sieht es einer), zeuge: true (sicher) | false (nie) }. Kommt in die Akte; gesehen steigt die Fahndung dessen, der es tat. Haken on.tat(k, { was, schwere, zeuge, wer })
    const x = plain(v) ? v : { was: v }, wer = ziele(k), schwere = x.schwere ?? 10, zeuge = x.zeuge === false ? null : x.zeuge === true ? 'jemand' : k.zeuge?.(x.r ?? 8)?.id || null, T = { was: String(x.was).slice(0, 80), schwere, zeuge, wer };
    k.s.akte = [...k.s.akte, { ...T, tag: k.l.tag, min: Math.floor(k.l.min) }].slice(-30);
    if (zeuge) { wirke({ fahndung: schwere }, k); k.meld.push({ art: 'tat', text: 'Das hat einer gesehen.' }); }
    melde('tat', k, T);
  },
  jagd: (v, k) => k.meld.push({ art: 'auftrag', was: 'jagd', v, f: k.f }),                                     // jemand rennt der Gruppe hinterher: { von, n, sek, grund, entkommen, gefasst } (verfolgung.js)
  hindernis: (v, k) => k.meld.push({ art: 'auftrag', was: 'hindernis', v, f: k.f }),                           // etwas fällt um und liegt Verfolgern im Weg: { at | ort (sonst hier), r, sek, halt, ruft, form, farbe }
  festnahme: (v, k) => k.meld.push({ art: 'auftrag', was: 'festnahme', v, f: k.f, fuer: k.fuer }),             // gefasst ohne Jagd: 'Grund' | { grund } → Haken on.gefasst
  steig: (v, k) => k.meld.push({ art: 'auftrag', was: 'steig', v }),                                           // die Gruppe sitzt sofort in diesem Fahrzeug, da wo sie steht, ohne Preis und Bedingung; false = steigt aus
  loese: (v, k) => { for (const [id, min] of Object.entries(plain(v) ? v : { [v]: null })) { const E = REG.ereignisse.get(id), von = Math.floor(k.l.min); if (E && !E.in) k.s.eigen = { ...k.s.eigen, [id]: { tag: k.l.tag, von, bis: Math.min(TAG1, von + (min ?? E.dauer)) } }; } }, // ein Ereignis selbst auslösen: '<id>' | { '<id>': Minuten } (läuft ab sofort, nur in dieser Welt)
  loeseAus: (v, k) => { for (const id of arr(v)) if (k.s.eigen[id]?.tag === k.l.tag) k.s.eigen = { ...k.s.eigen, [id]: { ...k.s.eigen[id], bis: Math.min(k.s.eigen[id].bis, Math.floor(k.l.min)) } }; }, // … und beenden
  wenn: () => {}, // { wenn, wirkung }-Listen laufen über wirke unten
};
export const WIRK_SCHLUESSEL = Object.keys(WIRKER);
export function wirke(w, k) {
  if (!w) return k;
  regung++;
  if (typeof w === 'function') { w(k); return k; }
  if (Array.isArray(w)) { for (const x of w) if (!x.wenn || gilt(x.wenn, k)) wirke(x.wirkung || x, k); return k; } // Liste: jede mit eigener Bedingung
  for (const [key, v] of Object.entries(w)) {
    if (REG.groessen.has(key)) aendere(k.s, key, v, k);
    else WIRKER[key]?.(v, k);
  }
  return k;
}

// ---------- Urlaubsgefühl: Zustände, Wahrnehmung, Zeit vergeht, die Nacht ----------
const staerke = (Z, s) => (Z.staerke ? clamp((s.werte[Z.staerke.wert] - Z.staerke.von) / ((Z.staerke.bis - Z.staerke.von) || 1)) : 1);
export function aktive(s, k) { for (const T of truppsVon(k)) for (const p of T.team) als(s, p, () => fuehlt(s, T.k)); return aktivVon(s); }
function fuehlt(s, k) {
  const out = []; // Zustände dürfen sich auf andere beziehen (Stand des letzten Schritts)
  for (const [id, Z] of REG.zustaende) if ((Z.wenn && gilt(Z.wenn, k)) || (s.zust[id] > k.l.ms && !(s.zustVon[id] && !(s.zustVon[id][s.wer] > k.l.ms)))) out.push(id);
  for (const id of Object.keys(s.zust)) if (!(s.zust[id] > k.l.ms)) delete s.zust[id];
  for (const id of Object.keys(s.zustVon)) if (s.zust[id] == null) delete s.zustVon[id];
  setzeAktiv(s, out);
  return out;
}
// Was die aktiven Zustände mit Bild, Ton und Spiel machen. sicht: schwank 0..1 (Bild schwankt), saett/hell/kontrast (Faktoren),
// farbton (Grad), unscharf (px), rot 0..1 (Sonnenbrand an der Figur) · klang: dumpf 0..1 · tempo, warte, fund (Faktoren), tipp (Kacheln Streuung)
export function wahrnehmung(s) {
  const w = { schwank: 0, saett: 1, hell: 1, kontrast: 1, farbton: 0, unscharf: 0, rot: 0, dumpf: 0, tempo: 1, warte: 1, fund: 1, tipp: 0 };
  for (const id of aktivVon(s)) {
    const Z = REG.zustaende.get(id), a = staerke(Z, s), S = Z.sicht || {};
    for (const key of ['schwank', 'unscharf', 'rot']) if (S[key]) w[key] = Math.max(w[key], S[key] * a);
    for (const key of ['saett', 'hell', 'kontrast']) if (S[key] != null) w[key] *= 1 + (S[key] - 1) * a;
    if (S.farbton) w.farbton += S.farbton * a;
    if (Z.klang?.dumpf) w.dumpf = Math.max(w.dumpf, Z.klang.dumpf * a);
    if (Z.tipp) w.tipp = Math.max(w.tipp, Z.tipp * a);
    for (const key of ['tempo', 'warte', 'fund']) if (Z[key] != null) w[key] *= Z[key];
  }
  return w;
}
// Wahrnehmung: Ein CSS-Filter über der ganzen Bühne kostet auf dem Handy mehr als das Zeichnen selbst (in Firefox gemessen: 81 statt 209 Bilder je Sekunde).
// Darum färben Zustände, die lange anhalten (Hitze, Sonnenbrand, gute Laune), mit durchscheinenden Flächen; den Filter gibt es nur für die kurzen, starken.
const stark = w => w.saett < 0.45 || w.saett > 1.6 || Math.abs(w.farbton) > 60 || w.unscharf > 0.8;
export function filterFuer(w) {
  if (!stark(w)) return 'none';
  return [w.saett !== 1 && `saturate(${w.saett.toFixed(2)})`, w.hell !== 1 && `brightness(${w.hell.toFixed(2)})`, w.kontrast !== 1 && `contrast(${w.kontrast.toFixed(2)})`, w.farbton && `hue-rotate(${Math.round(w.farbton)}deg)`, w.unscharf > 0.05 && `blur(${w.unscharf.toFixed(1)}px)`].filter(Boolean).join(' ');
}
export function tonFuer(w) {
  if (stark(w)) return 'none';
  const l = [], f = (rgb, a) => { a = Math.min(0.6, a); if (a > 0.01) l.push(`linear-gradient(rgba(${rgb},${a.toFixed(2)}) 0 0)`); };
  if (w.hell > 1) f('255,250,225', (w.hell - 1) * 0.35); else f('10,14,30', 1 - w.hell);
  if (w.saett > 1) f('255,150,40', (w.saett - 1) * 0.15); else f('150,150,150', (1 - w.saett) * 0.5);
  f(w.farbton > 0 ? '120,190,60' : '230,90,120', Math.abs(w.farbton) / 200);
  return l.join(',') || 'none';
}
// >>> ibiza:liegen  Warum: Der Ruf entscheidet, wie genau das Personal hinsieht (Punkt 27). blick am Zustand = Faktor auf Sichtweite und Tempo von Wachen und Wächtern (ohne: 1)
export const blickVon = s => aktivVon(s).reduce((f, id) => f * (REG.zustaende.get(id)?.blick ?? 1), 1);
// <<<
// dt Urlaubsminuten vergehen: Größen laufen (eigene Rate, aktive Zustände, Umwelt, Orte), Zustände beginnen und enden
// Zustände, die seit vor (je Rüther) begonnen haben: Tagebuch und Meldung. Trifft es nur manche, stehen ihre Namen dabei
function beginnt(s, L, k, vor) {
  const neu = new Map(); let n = 0;
  for (const T of L) for (const wer of T.team) { n++; als(s, wer, () => { for (const id of fuehlt(s, T.k)) if (!vor[wer].includes(id)) neu.set(id, [...(neu.get(id) || []), wer]); }); }
  for (const [id, wer] of neu) {
    const Z = REG.zustaende.get(id), nur = wer.length < n ? und(wer.map(rufname)) : '';
    if (Z.tagebuch && s.einmal[`z:${id}`] !== k.l.tag) { s.einmal[`z:${id}`] = k.l.tag; schreibe(s, k.l, `${nur && `${nur}: `}${Z.tagebuch}`); }
    k.meld.push({ art: 'zustand', text: `${Z.beginn || Z.name}${nur && ` (${nur})`}`, zustand: id, wer, nur });
  }
}
// Jeder für sich, dort, wo er steht; die gemeinsamen Größen bekommen das Mittel aus allen
export function tick(s, k, dt) {
  dt = clamp(dt, 0, 240);
  const L = truppsVon(k), n = L.reduce((m, T) => m + T.team.length, 0);
  for (let rest = dt; rest > 0.001; rest -= 10) {
    const d = Math.min(10, rest) / 60, vor = {}, gem = {};
    for (const T of L) for (const wer of T.team) als(s, wer, () => {
      vor[wer] = aktivVon(s);
      const akt = fuehlt(s, T.k), rate = {}, plus = wirkt => { for (const [g, r] of Object.entries(wirkt || {})) rate[g] = (rate[g] || 0) + r; };
      for (const [g, G] of REG.groessen) { rate[g] = G.h || 0; if (G.mitte != null) rate[g] += Math.sign(G.mitte - s.werte[g]) * Math.min(G.zug ?? 2, Math.abs(G.mitte - s.werte[g]) / d); }
      for (const id of akt) plus(REG.zustaende.get(id).wirkt);
      for (const u of REG.umwelt) if (gilt(u.wenn, T.k)) plus(u.wirkt);
      for (const o of T.k.orte) for (const R of regelnFuer(o, false)) plus(R.wirkt);
      for (const [g, r] of Object.entries(rate)) if (!amLeib(g)) gem[g] = (gem[g] || 0) + r / n; else if (r) stelleUm(s, g, r * d, T.k);
    });
    for (const [g, r] of Object.entries(gem)) if (r) stelleUm(s, g, r * d, k);
    beginnt(s, L, k, vor);
  }
}
// Neuer Urlaubstag: erst die Regeln der Nacht (Kater …), dann der Morgen. Lag mehr als ein Tag dazwischen, beginnt ein frischer Tag.
export function tageswechsel(s, k, tage) {
  const wir = alleVon(k), leiber = [...new Set([...Object.keys(s.leib), ...wir])];
  if (tage === 1) {
    // Eine Regel der Nacht gilt einmal, aber nur für die, auf die sie zutrifft (Kater bekommt, wer getrunken hat)
    for (const n of REG.nacht) { const wen = wir.filter(p => als(s, p, () => gilt(n.wenn, k))); if (wen.length) als(s, wen[0], () => wirke(n.wirkung, { ...k, fuer: wen })); }
    const morgen = (g, G) => clamp(typeof G.morgen === 'function' ? G.morgen(s.werte[g], s) : G.morgen, G.min ?? 0, G.max ?? 100);
    for (const [g, G] of REG.groessen) if (G.morgen != null) {
      if (G.leib) for (const p of leiber) als(s, p, () => { s.werte[g] = morgen(g, G); });
      else s.werte[g] = wir.reduce((m, p) => m + als(s, p, () => morgen(g, G)), 0) / wir.length;
    }
  } else for (const [g, G] of REG.groessen) if (G.bleibt) continue; else if (G.leib) for (const p of leiber) als(s, p, () => { s.werte[g] = G.start || 0; }); else s.werte[g] = G.start || 0;
  for (const p of leiber) { const b = leibVon(s, p); b.max = { ...b.werte }; }
  s.heute = { max: ansicht(Object.fromEntries(Object.entries(s.werte).filter(([g]) => !amLeib(g))), s, 'max'), n: {} }; s.zust = {}; s.zustVon = {};
  // Tagesmerker verfallen, Merker für immer (IMMER) bleiben. Die des Rahmens (Gespräch, nah, Zustand, Handtuch) zählen nur am selben Tag, die der Pakete dürfen als Datum gelesen werden
  for (const key of Object.keys(s.einmal)) if (s.einmal[key] < k.l.tag - (/^(r|nah|z|ab|ruf):/.test(key) ? 0 : 14)) delete s.einmal[key];
  // >>> ibiza:rollen  Warum: Selbst ausgelöste Ereignisse verfallen im laufenden Spiel wie beim Laden (cleanStand); sonst ist der geladene Stand ein anderer als der gespeicherte
  s.eigen = Object.fromEntries(Object.entries(s.eigen).filter(([, z]) => z.tag >= k.l.tag - 1));
  // <<<
  for (const key of Object.keys(s.plaetze)) if (!(s.plaetze[key] > k.l.ms)) delete s.plaetze[key];
  melde('tag', k);
}
let regung = 0; // zählt jede Wirkung (wirke)
const GEPRUEFT = new WeakMap(); // Stand → { key, ms }: wann seine Zustände zuletzt geprüft wurden
// Der Takt des Spielstands: so viel Urlaubszeit nachholen, wie seit dem letzten Mal vergangen ist (höchstens vier Stunden)
export function lauf(s, k) {
  const l = k.l;
  if (s.tag !== l.tag) {
    const tage = s.tag < 0 ? 0 : l.tag - s.tag;
    s.tag = l.tag; aktive(s, k);
    if (tage) tageswechsel(s, k, tage);
    s.t = l.ms - Math.min(240, Math.max(0, l.min - TAG0)) * MIN_MS * (tage ? 1 : 0);
  }
  const dt = (l.ms - s.t) / MIN_MS;
  if (dt < 0) s.t = l.ms;
  else if (dt >= 0.2) { tick(s, k, dt); s.t = l.ms; }
  else {
    // Alle Zustände von allen zu prüfen war das Teuerste an jedem Bild: Hat sich nichts gerührt (Wirkung, Werte, Ruf, Ort), genügt es viermal je Sekunde
    const L = truppsVon(k), G = GEPRUEFT.get(s), vor = {}; let key = regung;
    for (const x of Object.values(s.ruf)) key += x;
    for (const T of L) for (const p of T.team) { for (const x of Object.values(leibVon(s, p).werte)) key += x; key += T.k.orte.size; }
    if (G && G.key === key && l.ms - G.ms < 250) return k;
    GEPRUEFT.set(s, { key, ms: l.ms });
    for (const T of L) for (const p of T.team) vor[p] = AKTIV.get(s)?.[p] ?? als(s, p, () => fuehlt(s, T.k)); beginnt(s, L, k, vor); // auch, was ein Drink oder ein Bad eben ausgelöst hat (sonst begann es unbemerkt)
  }
  return k;
}
// Spruch eines eigenen Rüthers zum Zustand der Reisegruppe: { wer, text } | null. Zustände tragen sprueche: { alle: […], christian: […] },
// Pakete hängen freie Regeln ein (sprueche: [{ wenn, wer, sagt }]).
export function spruch(s, k) {
  const kand = [], wem = new Map(); // jeder sagt nur, was ihm selbst fehlt
  for (const wer of ziele(k)) for (const id of aktivVon(s, wer)) wem.set(id, [...(wem.get(id) || []), wer]);
  for (const [id, l] of wem) { const sp = REG.zustaende.get(id).sprueche; if (!sp) continue; for (const wer of l) for (const t of sp[wer] || []) kand.push({ wer, text: t }); for (const t of sp.alle || []) kand.push({ wer: k.team.length ? l[Math.floor(k.rng() * l.length)] : null, text: t }); }
  for (const r of REG.sprueche) if ((r.wer && k.team.includes(r.wer) ? als(s, r.wer, () => gilt(r.wenn, k)) : gilt(r.wenn, k)) && (!r.wer || k.team.includes(r.wer))) for (const t of arr(r.sagt)) kand.push({ wer: r.wer || k.team[Math.floor(k.rng() * k.team.length)] || null, text: t });
  return kand.length ? kand[Math.floor(k.rng() * kand.length)] : null;
}

// ---------- Orte: Öffnungszeiten und Zugang ----------
// offen: [['07:00', '10:30'], …] | { mo: […], sonst: […] } | Bedingung · zugang: [{ wenn, sonst: 'Text', wer: Figur }]
// Schlüssel in orte: Kennung aus orte.gen.js, 'kind:<art>' (alle Orte dieser Art) oder 'tag:<merkmal>'. Ein Bereich erbt die Regeln seines Raums.
const offenRegel = (o, k) => {
  if (!o) return true;
  if (Array.isArray(o)) return inZeit(k.l.min, o);
  if (o.sonst || WT.some(w => o[w])) { const z = o[WT[k.l.wt]] ?? o.sonst; return z === true || (Array.isArray(z) && inZeit(k.l.min, z)); }
  return gilt(o, k);
};
export const offen = (id, k) => regelnFuer(ortRef(id, k)).every(R => offenRegel(R.offen, k));
export function zugang(id, k) {
  id = ortRef(id, k);
  const alt = k.ziel;
  k.ziel = id; // Regeln dürfen nach dem Ort fragen, um den es geht (ziel: '@zimmer')
  try {
    // >>> ibiza:gegner  Warum: siehe einlass in installPaket
    if (regelnFuer(id).some(R => R.einlass?.some(b => gilt(b, k)))) return { ok: true };
    // <<<
    for (const R of regelnFuer(id)) {
      // >>> ibiza:coup  Warum: Die Öffnungszeit des ganzen Raums gilt an seiner Außentür. Wer schon drin ist, scheitert an den dichten Räumen innen nicht mehr an ihr (nachts im Personalgang)
      const innen = R === REG.orte.get(k.karte) && ORTE[id]?.teil === k.karte;
      // <<<
      if (!innen && !offenRegel(R.offen, k)) return { ok: false, grund: wort(R.zu, k) || 'Geschlossen.', art: 'zu', ort: id }; // zu und sonst: Text oder k => Text (die Zeiten, die gerade gelten)
      for (const z of R.zugang) { // hinein geht es nur zusammen: Die Regel gilt für jeden (Hose, nass, Pegel), mit einer: true reicht einer (der im Kittel geht voran)
        const wen = ziele(k).filter(p => !als(k.s, p, () => gilt(z.wenn, k)));
        if (z.einer ? wen.length === ziele(k).length : wen.length) return { ok: false, grund: `${wort(z.sonst, k) || 'Hier kommst du so nicht rein.'}${wen.length < ziele(k).length ? ` Gemeint: ${und(wen.map(rufname))}.` : ''}`, wer: z.wer || null, art: 'regel', ort: id, regel: z, wen };
      }
    }
    return { ok: true };
  } finally { k.ziel = alt; }
}
// Bereiche mit dicht: true lassen die Gruppe gar nicht erst hinein (Zimmertür, Sauna); sonst gelten Regeln nur an Raumtüren, Karten, Aktivitäten
export const istDicht = id => regelnFuer(id, false).some(R => R.dicht);
export const istFrei = id => regelnFuer(id, false).some(R => R.frei); // unter freiem Himmel: ein ganzer Raum (das Dach) oder nur ein Bereich darin (die Terrasse)

// ---------- Gespräche und Auswahl ----------
// quelle = { id, rede: [Eintrag …] }. Der erste Eintrag, dessen wenn gilt, ist dran. Eintrag: { id?, wenn, einmal: 'tag' | 'immer', sagt,
// wirkung, wahl: [Option …] }. Option: { text, wenn, zeige: 'immer' + sperre (Text oder k => Text, wie sagt), kostet: { ding: n } | { sats: n }, chance + gut/schlecht,
// sagt, wirkung, weiter: 'id', tun: { karte | aktivitaet | mission | rede | album } }.
const wort = (t, k, salz = 0) => { const v = typeof t === 'function' ? t(k) : t; return Array.isArray(v) ? wort(v[Math.floor(rnd(k.l.tag, hashStr(k.f?.id || ''), salz + (k.s.merk[k.f?.id]?.n || 0)) * v.length)], k, salz) : v || ''; }; // auch in einer Liste darf eine Zeile eine Funktion sein
const kannZahlen = (c, k) => !c || Object.entries(c).every(([d, n]) => (d === 'sats' ? (k.env?.sats?.get?.() ?? 0) >= n : hat(k.s, d) >= n));
const zahle = (c, k) => { for (const [d, n] of Object.entries(c || {})) { if (d === 'sats') { k.env?.sats?.take?.(n); k.meld.push({ art: 'sats', text: `−${n} Sats` }); } else nimm(k.s, d, n); } };
// Chance 0..1: Zahl oder { basis, wert: { pegel: -0.004 }, zustand: { betrunken: -0.2 }, traegt: { '<ding|tag>': 0.2 }, ruf: { personal: 0.02 }, hat: { ding: 0.1 } }
// kunst: 'handeln' | 'bluff' | 'mitleid' | 'ausdauer' | 'technik' = es redet, wer es von den Anwesenden am besten kann (redner.js); das Blatt sagt vorher, wer, und nachher, warum
export function chance(c, k) {
  if (typeof c === 'number') return clamp(c);
  if (c.kunst && k.team?.length) return redner(c, k).p;
  let p = c.basis ?? 0.5;
  for (const [g, f] of Object.entries(c.wert || {})) p += (k.s.werte[g] || 0) * f;
  for (const [z, f] of Object.entries(c.zustand || {})) if (aktivVon(k.s).includes(z)) p += f;
  for (const [d, f] of Object.entries(c.traegt || {})) if (traegt(k.s, d) || traegt(k.s, { tag: d })) p += f;
  for (const [kreis, f] of Object.entries(c.ruf || {})) p += (k.s.ruf[kreis] || 0) * f;
  for (const [d, f] of Object.entries(c.hat || {})) if (hat(k.s, d)) p += f;
  return clamp(p, c.min ?? 0.02, c.max ?? 0.98);
}
function knoten(quelle, e, k, sagt = null) {
  let fern = false; // höchstens eine blasse Zeile je Blatt, die einen Abwesenden ruft (redner.js)
  return { quelle, e, sagt: sagt ?? wort(e.sagt, k), wahl: mitBesserem(e, (e.wahl || []).map((o, i) => {
    const ok = gilt(o.wenn, k), zahlbar = kannZahlen(o.kostet, k), ruf = !ok && !fern && ruflinie(o, k, () => wort(o.text, k, i + 1));
    if (ruf) { fern = true; return ruf; }
    return ok || o.zeige === 'immer' ? { i, text: wort(o.text, k, i + 1), aus: !ok || !zahlbar, grund: !ok ? wort(o.sperre, k) : !zahlbar ? wort(o.pleite, k) || 'Das hast du nicht.' : '', ...(ok && o.chance?.kunst && { klein: vorher(o.chance, k) }), ...(!['wirkung', 'tun', 'weiter', 'sagt', 'chance', 'kostet', 'dauert'].some(x => o[x]) && { geht: true }) /* tut nichts: Verabschieden */ } : null;
  }).filter(Boolean), k) };
}
export const frisch = (n, k) => { k.f = n.quelle; return knoten(n.quelle, n.e, k, n.sagt); }; // dasselbe Blatt noch einmal, ohne Folgen: Es ist jemand dazugekommen
export function rede(quelle, k, ab = null) {
  k.f = quelle;
  const key = e => `r:${quelle.id}:${e.id ?? quelle.rede.indexOf(e)}`;
  const e = ab ? quelle.rede.find(x => x.id === ab) : quelle.rede.find(x => !x.nur && gilt(x.wenn, k) && (!x.einmal || (x.einmal === 'immer' ? k.s.einmal[key(x)] == null : k.s.einmal[key(x)] !== k.l.tag)));
  if (!e) return null;
  const n = knoten(quelle, e, k); // erst der Text (er darf sich auf das Gedächtnis vor diesem Gespräch beziehen), dann die Folgen
  if (!ab) n.sagt = [gruss(k), n.sagt].filter(Boolean).join(' ');
  if (e.einmal) k.s.einmal[key(e)] = e.einmal === 'immer' ? IMMER : k.l.tag;
  if (!ab && quelle.id && !quelle.ohneMerk) { const m = (k.s.merk[quelle.id] ||= {}); m.n = (m.n || 0) + 1; m.tag = k.l.tag; }
  wirke(e.wirkung, k);
  return n;
}
// Option i wählen → { sagt, weiter: Knoten | null, tun, ok }. Kosten und Wirkungen sind danach gebucht.
export function waehle(n, i, k) {
  k.f = n.quelle;
  const o = n.e.wahl?.[i];
  if (!o || !gilt(o.wenn, k) || !kannZahlen(o.kostet, k)) return { ok: false, sagt: wort(o?.sperre, k), weiter: n, tun: null };
  zahle(o.kostet, k);
  let z = o, gut = null, warum = '';
  if (o.chance != null) { const R = redner(o.chance, k); gut = k.rng() < (R ? R.p : chance(o.chance, k)); warum = nachher(o.chance, k, R, gut); z = { ...(gut ? o.gut : o.schlecht) }; wirke(o.wirkung, k); }
  wirke(z.wirkung, k);
  if (o.dauert) wirke({ dauert: o.dauert }, k);
  const sagt = [wort(z.sagt, k, 50 + i), warum].filter(Boolean).join(' '), ziel = z.weiter ? rede(n.quelle, k, z.weiter) : null;
  return { ok: true, gut, sagt, weiter: ziel, tun: z.tun || null };
}

// ---------- Karten: Speisen, Getränke, Läden ----------
// Karte: { id, name, ort, ai: true (all inclusive ab band, Vorgabe blau), band, preis, warte: Urlaubsminuten, ruf: 'personal', sammlung,
//          posten: [{ id, name, text, bild, preis, band, wenn, sperre, wirkung, tagebuch, sagt }] }
// Preis eines Postens: kostet: { ding: n } (Gutschein, Stempel) · euro: 14 (zum Tageskurs in Sats, beide Zahlen stehen auf der Karte; hat die Karte
// einen zettel, wird nichts abgebucht: Der Posten schreibt sich selbst an, gezahlt wird später) ·
// preis: Sats · rechnung: Sats, die der Posten erst später kostet (Zimmerrechnung; bucht seine Wirkung selbst) · sonst all inclusive ab Bändchen (ai) oder der Preis der Karte
export const satsJeEuro = k => Math.max(1, Math.round(k.env?.kurs?.() ?? 1500));
export function preis(K, p, k) {
  if (p.kostet) return { sats: 0, kostet: p.kostet };
  if (p.euro != null) { const sats = Math.round(p.euro * satsJeEuro(k) * (K.faktor ?? 1)); return K.zettel ? { sats: 0, rechnung: K.nurEuro ? 0 : sats, euro: p.euro } : { sats, euro: p.euro }; } // faktor: Preisniveau der Karte fürs Spiel; nurEuro: Der Zettel steht in Euro, unter dem Preis steht sein Name statt der Sats
  if (p.preis != null) return { sats: p.preis };
  if (K.ai) return bandNr(k.s.band) >= bandNr(p.band || K.band || 'blau') ? { sats: 0 } : { sats: 0, grund: p.bandText || K.bandText || `Nur mit ${weltWort('band', 'Bändchen')} „${p.band || K.band || 'blau'}“.` };
  return { sats: K.preis ?? 0 };
}
export function karte(id, k, bestellt = false) { // bestellt: vor Ladenschluss aufgegeben, das kommt auch noch, wenn inzwischen zu ist
  const K = REG.karten.get(id);
  if (!K) return null;
  let z = K.ort ? zugang(K.ort, k) : { ok: true };
  if (bestellt && z.art === 'zu') z = { ok: true };
  // >>> ibiza:chaos  Warum: Ohne Strom kocht keiner, und ein leeres Fass ist an jeder Theke leer, egal, welchem Paket die Karte gehört.
  // engpaesse: [{ wenn, trifft: (Posten, Karte, k) => bool, grund: 'Text' | k => Text }] = diese Posten stehen auf der Karte, sind aber nicht zu bekommen
  const E = REG.engpaesse.filter(x => gilt(x.wenn, k)), eng = p => { const x = E.find(x => x.trifft(p, K, k)); return x && (typeof x.grund === 'function' ? x.grund(k) : x.grund); };
  // <<<
  return { K, ok: z.ok, grund: z.grund || '', zugang: z, ruf: K.ruf ? k.s.ruf[K.ruf] || 0 : null, posten: K.posten.filter(p => !p.versteckt || gilt(p.wenn, k)).map(p => {
    const pr = preis(K, p, k), leer = eng(p), ok = !leer && gilt(p.wenn, k), arm = (k.env?.sats?.get?.() ?? 0) < pr.sats || !kannZahlen(pr.kostet, k);
    const nimmt = pr.kostet ? Object.entries(pr.kostet).map(([d, n]) => `${n} ${REG.dinge.get(d)?.name || d}`).join(', ') : '';
    return { p, sats: pr.sats, euro: pr.euro ?? null, kostet: pr.kostet || null, nimmt, aus: !z.ok || !ok || !!pr.grund || arm, grund: leer || (!ok ? wort(p.sperre, k) || 'Gibt es gerade nicht.' : pr.grund || (arm ? p.pleite || (pr.kostet ? 'Das hast du nicht.' : 'Zu teuer.') : '')), rechnung: pr.rechnung ?? ((typeof p.rechnung === 'function' ? p.rechnung(k) : p.rechnung) || 0), neu: !!K.sammlung && !p.ohneEintrag && k.s.alben[K.sammlung]?.[p.id] == null };
  }) };
}
// Wartezeit in echten ms: Grundzeit mal Andrang am Ort, Ruf beim Personal (Trinkgeld) und Zustand (wer sich danebenbenimmt, wartet)
export function warteMs(K, k) {
  const ruf = K.ruf ? k.s.ruf[K.ruf] || 0 : 0, andrang = K.ort ? k.zaehle(K.ort) : 0;
  return Math.round(clamp((K.warte ?? 2) * MIN_MS * (1 + Math.min(1.5, andrang * 0.04)) * clamp(1.2 - ruf / 30, 0.35, 2.5) * wahrnehmung(k.s).warte, 900, 30_000));
}
export function bestelle(id, pid, k, bestellt = false) {
  const v = karte(id, k, bestellt), q = v?.posten.find(x => x.p.id === pid);
  if (!v || !q) return { ok: false, grund: 'Das steht nicht auf der Karte.' };
  if (!v.ok) return { ok: false, grund: v.grund };
  if (q.aus) return { ok: false, grund: q.grund };
  return { ok: true, warteMs: warteMs(v.K, k), sats: q.sats, kostet: q.kostet };
}
export function serviere(id, pid, k) {
  const b = bestelle(id, pid, k, true);
  if (!b.ok) return b;
  const K = REG.karten.get(id), p = K.posten.find(x => x.id === pid);
  k.f = { id: `karte:${id}` };
  if (b.sats) { k.env?.sats?.take?.(b.sats); k.meld.push({ art: 'sats', text: `−${b.sats} Sats` }); }
  zahle(b.kostet, k);
  wirke(p.wirkung, k);
  wirke({ zaehle: [`karte:${id}`, K.art ? `art:${K.art}` : 'bestellt'] }, k);
  if (K.sammlung && !p.ohneEintrag) sammle(k.s, K.sammlung, p.id, k);
  else schreibe(k.s, k.l, p.tagebuch || `${p.name} (${K.name}).`);
  wirke({ isst: verzehr(id, pid) }, k); // nicht dauert: Zwölf Posten für drei Leute sind ein Essen, keine dreieinhalb Stunden
  melde('serviert', k, { K, p }); // Flecken (zimmer/stoff.js)
  return { ok: true, sagt: wort(p.sagt, k) };
}
// Urlaubsminuten, bis Teller oder Glas leer sind. dauert am Posten oder an der Karte geht vor; sonst zählt, wie satt es macht. Am Buffet wird nur geholt (gegessen wird am Tisch, das ist eine Aktivität)
const TRINKT = ['pegel', 'kater', 'gastro-koffein', 'gastro-zucker', 'gastro-saeure'];
export function verzehr(id, pid) {
  const K = REG.karten.get(id), p = K?.posten.find(x => x.id === pid);
  if (!p) return 0;
  if ((p.dauert ?? K.dauert) != null) return p.dauert ?? K.dauert;
  if (K.art === 'buffet') return 2;
  const l = arr(p.wirkung).map(w => (plain(w?.wirkung) ? w.wirkung : w)).filter(plain), satt = Math.max(0, ...l.map(w => +w.satt || 0));
  return satt >= 25 ? 30 : satt >= 12 ? 20 : satt >= 5 ? 12 : l.some(w => TRINKT.some(g => w[g])) ? 10 : 3;
}
// Trinkgeld: Sats gegen Ruf im Kreis der Karte (100 Sats = 1 Punkt, höchstens 5 je Gabe)
export function trinkgeld(id, sats, k) {
  const K = REG.karten.get(id);
  if (!K?.ruf || !(sats > 0)) return false;
  if (K.trinkgeld) K.trinkgeld.wirkt(k, K); // steht auf dem Zettel statt aus der Tasche (Park)
  else if ((k.env?.sats?.get?.() ?? 0) < sats) return false;
  else k.env.sats.take(sats);
  wirke({ ruf: { [K.ruf]: Math.min(5, sats / 100) }, zaehle: 'trinkgeld', laune: 2 }, k);
  return true;
}

// ---------- Nebenbei-Aktivitäten ----------
// Vier Formen statt eigener Minispiele. Auswahl mit Würfel (mitmachen, Bingo, Bogenschießen) ist ein Gespräch mit chance.
//  dauer:    { …, bis: '<ereignis>', tempo: 5, ab: 20, szenen: [{ nummer: '<augenblick>', wenn, figur, rede }] } = eine Vorstellung: dauert, bis das Ereignis vorbei ist,
//            die eigene Uhr läuft tempo-mal so schnell, zu jedem Augenblick öffnet sich seine Szene; gesehen (ende) ist sie ab so vielen Urlaubsminuten
//  dauer:    solange: Bedingung (Regen bricht die Partie ab: abbruch wirkt, umzug sagt es) · einer: true = nur der Gesteuerte nimmt die Haltung ein, die anderen stehen dabei
//  dauer:    { form: 'dauer', name, text, min: Urlaubsminuten, sek: so viele echte Sekunden läuft die Uhr dafür im Zeitraffer, ort, wirkt: { erholung: 60 } je Stunde, ende, abbruch, haltung }
//  anstehen: { form: 'anstehen', name, ort, min: Grundzeit, ruf, dran: tun, vor: { chance, gut, schlecht } }
//  weg:      { form: 'weg', name, text, start: Wirkung, ziel: Ort, waechter: ['personal'], r: 3.5, sek, erwischt, geschafft, abbruch }
//  platz:    { form: 'platz', name, ort, platz: 'liege', kostet: { handtuch: 1 }, min: 240, teilen: 'ibiza-…' (Online-Art), frei: Wirkung, besetzt: 'Text' }
export function starte(id, k, x = {}) {
  const A = REG.aktivitaeten.get(id);
  if (!A) return { ok: false, grund: 'Das gibt es nicht.' };
  if (!gilt(A.wenn, k)) return { ok: false, grund: wort(A.sperre, k) || 'Geht gerade nicht.' };
  if (A.ort && A.form !== 'weg') { const z = zugang(A.ort, k); if (!z.ok) return z; }
  if (!kannZahlen(A.kostet, k) && A.form !== 'platz') return { ok: false, grund: A.pleite || 'Dafür fehlt dir etwas.' };
  if (A.form !== 'platz') zahle(A.kostet, k);
  k.f = { id: `akt:${id}` };
  const ort = A.ort, merke = A.merke?.(k); // eine Aktivität ohne festen Ort (Liegen) gilt, wo sie begonnen hat: Zwei können zugleich auf zwei Liegen liegen
  if (A.form === 'dauer' && A.bis) return { ok: true, lauf: { id, ort, form: 'dauer', bis: A.bis, rest: 1, min: 0, ms: k.l.ms, t: 0, gesehen: [] } };
  if (A.form === 'dauer') return { ok: true, lauf: { id, ort, merke, form: 'dauer', rest: A.min ?? 10, ms: k.l.ms, los: [], f: clamp((A.min ?? 10) * MIN_MS / 1000 / (A.sek ?? clamp((A.min ?? 10) * 1.2, 4, 40)), 1, 90), t: 0 } }; // f: So viel schneller läuft die Uhr, solange man zusieht
  // anstehen: mit schlange stellt sich die Gruppe wirklich hinten an (welt.js meldet über k.schlange, wie viele noch vor ihr stehen)
  if (A.form === 'anstehen') return { ok: true, lauf: { id, form: 'anstehen', ms: warteMs({ warte: A.min ?? 3, ruf: A.ruf, ort: A.ort }, k), t: 0, schlange: REG.schlangen.has(A.schlange) ? A.schlange : null, vorne: null, von: null } };
  if (A.form === 'weg') { wirke(A.start, k); return { ok: true, lauf: { id, form: 'weg', t: 0, sek: A.sek ?? 0 } }; }
  if (A.form === 'platz') return reserviere(id, x.i ?? 0, k);
  return { ok: false, grund: `Form ${A.form} gibt es nicht.` };
}
// dtMs echte ms vergehen → { fertig: 'ende' | 'erwischt' | 'geschafft' | 'dran' | 'zeit' | 'weg', tun }. k.nahe(tags, r) → Figur | null
export function aktTakt(lauf, k, dtMs) {
  const A = REG.aktivitaeten.get(lauf.id);
  k.f = { id: `akt:${lauf.id}`, merke: lauf.merke };
  lauf.t += dtMs;
  if (lauf.form === 'dauer') {
    if (lauf.ort && !inOrt(lauf.ort, k)) { wirke(A.abbruch, k); return { fertig: 'weg' }; }
    if (A.solange && !gilt(A.solange, k)) { wirke(A.abbruch, k); return { fertig: 'weg', sagt: A.umzug || '' }; }
    const ms = k.l.ms - lauf.ms, min = clamp(ms / MIN_MS, 0, lauf.bis ? 60 : lauf.rest); lauf.ms = k.l.ms; // gemessen an der Uhr der Welt: Eine Stunde Schlaf ist eine Stunde
    if (lauf.bis) {
      lauf.min += min;
      for (const [g, r] of Object.entries(A.wirkt || {})) aendere(k.s, g, r * min / 60, k);
      if (!k.l.ereignisse.includes(lauf.bis)) { const sah = schauEnde(lauf, k); return { fertig: 'ende', sagt: sah ? A.fertig || '' : '' }; }
      if (!gilt(A.wenn, k)) { schauEnde(lauf, k); return { fertig: 'weg', sagt: A.umzug || '' }; } // Regen mitten in der Vorstellung
      return { fertig: null };
    }
    for (const [g, r] of Object.entries(A.wirkt || {})) aendere(k.s, g, r * min / 60, k);
    if (A.weit) lauf.rest = (A.min ?? 10) * (1 - clamp(A.weit(k, Math.max(0, ms), lauf), 0, 1)); else /* aktivitaet.weit(k, ms, lauf) → 0..1: Eine Fahrt sagt selbst, wie weit sie ist (sie kann stehen bleiben) */ lauf.rest -= min;
    for (const e of k.l.ereignisse) if (!lauf.los.includes(e)) lauf.los.push(e);
    if (lauf.rest <= 1e-6) melde('ruhe', k, lauf); // wer müde ist, schläft dabei ein: Dann geht sie weiter (zimmer/schlaf.js)
    if (lauf.rest <= 1e-6) { if (A.im === 'wasser') jeder(k, (wer, kw) => aendere(k.s, 'nass', Math.max(0, 80 - k.s.werte.nass), kw)); /* wer aus dem Becken steigt, tropft */ wirke(A.ende, { ...k, l: { ...k.l, ereignisse: lauf.los } }); /* was währenddessen los war (Aufguss, Streife), zählt, auch wenn es inzwischen vorbei ist */ wirke({ zaehle: `akt:${lauf.id}` }, k); return { fertig: 'ende', sagt: A.fertig || '' }; }
  } else if (lauf.form === 'anstehen') {
    if (A.ort && !inOrt(A.ort, k)) return { fertig: 'weg' };
    const q = lauf.schlange && k.schlange?.(lauf.schlange);
    if (q) { // echte Schlange: dran ist, wer vorn steht, sobald bedient wird
      lauf.vorne = q.vorne; lauf.von = Math.max(lauf.von ?? 0, q.vorne);
      if (q.vorne <= 0 && q.offen) return { fertig: 'dran', tun: A.dran || null };
    } else if (lauf.t >= lauf.ms) return { fertig: 'dran', tun: A.dran || null };
  } else if (lauf.form === 'weg') {
    const w = A.waechter?.length ? k.nahe?.(A.waechter, (A.r ?? 3.5) * blickVon(k.s), true) : null;
    if (w) { k.f = w; wirke(A.erwischt, k); return { fertig: 'erwischt', wer: w, sagt: A.erwischtText || '' }; }
    if (k.orte.has(ortRef(A.ziel, k))) { wirke(A.geschafft, k); wirke({ zaehle: `akt:${lauf.id}` }, k); return { fertig: 'geschafft', sagt: A.geschafftText || '' }; }
    if (lauf.sek && lauf.t >= lauf.sek * 1000) { wirke(A.abbruch, k); return { fertig: 'zeit' }; }
  }
  return { fertig: null };
}
function schauEnde(lauf, k) { const A = REG.aktivitaeten.get(lauf.id), sah = lauf.min >= (A.ab ?? 0); wirke(sah ? A.ende : A.abbruch, k); if (sah) wirke({ zaehle: `akt:${lauf.id}` }, k); return sah; }
export function aktAbbruch(lauf, k) { const A = REG.aktivitaeten.get(lauf.id); if (lauf.nick) { melde('ruhe', k, lauf); wirke(A.ende, k); return void wirke({ zaehle: `akt:${lauf.id}` }, k); } /* ihre Zeit war schon um, als einer dabei einschlief */ if (lauf.bis) return void schauEnde(lauf, k); if (lauf.form !== 'anstehen') wirke(A.abbruch, k); }
// Vordrängeln in der Schlange: klappt es, ist man sofort dran
export function vordraengeln(lauf, k) {
  const A = REG.aktivitaeten.get(lauf.id), v = A.vor || { chance: 0.4, schlecht: { wirkung: { ruf: { [A.ruf || 'personal']: -2 }, laune: -3 } } };
  const gut = k.rng() < chance(v.chance ?? 0.4, k);
  wirke((gut ? v.gut : v.schlecht)?.wirkung, k);
  if (lauf.schlange && k.schlange) k.schlange(lauf.schlange, gut ? v.plaetze ?? 3 : -(v.zurueck ?? 99)); // ein paar Plätze nach vorn oder zurück ans Ende
  else if (gut) lauf.t = lauf.ms; else lauf.ms += 0.5 * lauf.ms;
  return { gut, sagt: (gut ? v.gut : v.schlecht)?.sagt || '' };
}
// Hat der andere Spieler diese Stelle p des Orts reserviert? Wer von allein irgendwo hingeht (eigenleben.js), legt sich nicht auf sein Handtuch
export const vomAnderen = (ort, p, k) => [...REG.aktivitaeten].some(([id, A]) => A.teilen && A.ort === ort && stellen(ort, A.platz).some((q, i) => q[0] === p[0] && q[1] === p[1] && platzStand(id, i, k).wer === 'spieler'));
// Plätze (Liegen): belegt von einer Figur (k.besetzt), vom anderen Spieler (Online-Fach der Art teilen) oder von mir
export const platzKey = (A, i) => `${A.ort}:${A.platz}:${i}`;
export function platzStand(id, i, k) {
  const A = REG.aktivitaeten.get(id), key = platzKey(A, i), f = A.teilen ? k.env?.online?.fach?.(A.teilen)?.[key] : null;
  if (k.s.plaetze[key] > k.l.ms) return { wer: 'ich', bis: k.s.plaetze[key] };
  // Das Online-Fach rechnet in echter Zeit (die eigene Uhr kann der Welt voraus sein: k.l.vor)
  if (f && f.bis + (k.l.vor || 0) > k.l.ms && f.id !== k.env?.online?.ich?.()) return { wer: 'spieler', name: f.name || 'der andere', bis: f.bis + (k.l.vor || 0) };
  const p = stellen(A.ort, A.platz)[i];
  if (p && istGemalt(A.ort, p, k)) return { wer: 'gemalt' }; // dort sitzt gerade ein Statist
  const fig = k.besetzt?.(A.ort, A.platz, i); // Figur sitzt oder liegt dort, oder ihr Handtuch ({ …Figur, nurDing: true })
  return fig ? { wer: 'figur', figur: fig, nurDing: !!fig.nurDing } : { wer: null };
}
export function reserviere(id, i, k) {
  const A = REG.aktivitaeten.get(id), st = platzStand(id, i, k);
  if (st.wer === 'ich') return { ok: false, grund: 'Das ist schon deine.' };
  if (st.wer) return { ok: false, grund: A.besetzt || 'Besetzt.', von: st };
  if (!gilt(A.wenn, k)) return { ok: false, grund: wort(A.sperre, k) || 'Gerade nicht.' };
  if (!kannZahlen(A.kostet, k)) return { ok: false, grund: A.pleite || 'Dafür fehlt dir etwas.' };
  zahle(A.kostet, k);
  const bis = k.l.ms + (A.min ?? 240) * MIN_MS;
  k.s.plaetze[platzKey(A, i)] = bis;
  if (A.teilen) k.env?.online?.send?.(A.teilen, { p: platzKey(A, i), bis: bis - (k.l.vor || 0) });
  wirke(A.frei, k); wirke({ zaehle: `akt:${id}` }, k);
  return { ok: true, bis };
}
// Einen Platz räumen, auf dem nur das Ding einer Figur liegt (ihr Handtuch): verdraengen: { wenn, sperre, chance, gut: { wirkung, sagt },
// schlecht: { wirkung, sagt }, nurDing: false (auch wenn sie selbst da liegt) }. Klappt es, gehört der Platz der Gruppe, und die Figur
// findet ihn später besetzt vor. k.f ist dabei die Figur (merke landet in ihrem Gedächtnis).
export function verdraenge(id, i, k) {
  const A = REG.aktivitaeten.get(id), V = A?.verdraengen, st = V && platzStand(id, i, k);
  if (!V || st.wer !== 'figur' || (V.nurDing !== false && !st.nurDing)) return { ok: false, grund: A?.besetzt || 'Besetzt.' };
  k.f = st.figur;
  if (!gilt(V.wenn, k)) return { ok: false, grund: wort(V.sperre, k) || 'Lieber nicht.' };
  if (!kannZahlen(A.kostet, k)) return { ok: false, grund: A.pleite || 'Dafür fehlt dir etwas.' };
  const gut = k.rng() < chance(V.chance ?? 1, k), z = (gut ? V.gut : V.schlecht) || {};
  wirke(z.wirkung, k);
  if (gut && st.nurDing && st.figur.ablage) k.s.einmal[`ab:${st.figur.ablage.id}`] = k.l.tag; // das fremde Handtuch ist weg, auch im Bild
  if (gut) { zahle(A.kostet, k); k.s.plaetze[platzKey(A, i)] = k.l.ms + (A.min ?? 240) * MIN_MS; wirke({ zaehle: `akt:${id}` }, k); }
  return { ok: true, gut, sagt: z.sagt || '' };
}
// Platz wieder freigeben: was er gekostet hat (das Handtuch), kommt zurück in die Tasche
export function gibFrei(id, i, k) {
  const A = REG.aktivitaeten.get(id), key = platzKey(A, i);
  if (!(k.s.plaetze[key] > k.l.ms)) return false;
  delete k.s.plaetze[key];
  if (A.teilen) k.env?.online?.send?.(A.teilen, { p: key, bis: 0 });
  if (A.zurueck !== false) for (const [d, n] of Object.entries(A.kostet || {})) if (d !== 'sats') gib(k.s, d, n);
  return true;
}
// Fertige Online-Art für geteilte Plätze: fach[platz] = { id, name, bis }. Wer zuerst kommt, hat ihn, bis die Zeit um ist; der
// Besitzer darf verlängern oder freigeben (bis: 0). orte = erlaubte Anfänge des Schlüssels, max = längste Dauer in echten ms.
export function platzArt({ orte = [], max = 6 * 3600_000 } = {}) {
  return {
    clean: d => (typeof d?.p === 'string' && /^[a-z0-9:.-]{3,64}$/.test(d.p) && (!orte.length || orte.some(o => d.p.startsWith(`${o}:`))) && fin(d.bis) && +d.bis >= 0 ? { p: d.p, bis: Math.floor(+d.bis) } : null),
    apply(fach, { id, t, d }, { players }) {
      const alt = fach[d.p];
      if (alt && alt.id !== id && alt.bis > t) return; // gehört noch dem anderen
      if (!(d.bis > t)) { if (alt?.id === id) delete fach[d.p]; return; }
      fach[d.p] = { id, name: players?.[id]?.nickname || '', bis: Math.min(d.bis, t + max) };
      for (const key of Object.keys(fach)) if (!(fach[key].bis > t)) delete fach[key];
    },
  };
}

// ---------- Missionen: Startpunkte buchen ----------
// start = { id, mission (Kennung der Quest-Mission), name, text, ort + platz | at, figur, wenn, sperre, sats, again, wirkung, tagebuch }
export function missionOffen(id, k) {
  const S = REG.starts.get(id);
  if (!S) return { ok: false, grund: 'Unbekannt.' };
  const zu = k.env?.zu?.(id); // die App hält einen Startpunkt zu (im August die Abreise bis zu ihrem Termin): Text oder null
  if (zu) return { ok: false, grund: zu, S };
  return gilt(S.wenn, k) ? { ok: true, S, neu: !k.s.missionen[id]?.done } : { ok: false, grund: wort(S.sperre, k) || 'Gerade nicht.', S };
}
export function missionEnde(id, summary, k) {
  const S = REG.starts.get(id);
  if (!S) return null;
  const m = (k.s.missionen[id] ||= { n: 0, done: false }), ok = summary?.result === 'success', erst = ok && !m.done;
  if (!ok) return { ok: false, erst: false, sats: 0 };
  m.n++; m.done = true;
  const sats = erst ? S.sats | 0 : S.again ?? Math.round((S.sats | 0) * 0.1);
  k.f = { id: `mission:${id}` };
  if (sats) wirke({ sats }, k);
  wirke(S.wirkung, k);
  schreibe(k.s, k.l, S.tagebuch || `Mission geschafft: ${S.name}.`);
  return { ok: true, erst, sats };
}
// Ereignis an die Pakete (on: { tag, ort, minute, phase, serviert }), für Logik, die sich nicht als Daten sagen lässt
export function melde(was, k, x) { for (const p of REG.pakete.values()) { try { p.on?.[was]?.(k, x); } catch (e) { console.warn(`Ibiza-Paket ${p.id} on.${was}`, e); } } }
