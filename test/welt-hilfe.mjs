// Offene Welten: der allgemeine Teil der Testhilfe, als Fabrik. Er kennt nur die Laufzeit (js/ibiza/kern.js, uhr.js, figuren.js, welt.js) und
// keine Füllung: Pakete, Orte, Karten, Startstelle, Startdatum, Missionskennung und Pfade bindet die Hilfe der Welt mit weltHilfe({ … })
// (test/ibiza-welt/hilfe.mjs für Ibiza, test/park/hilfe.mjs für den Park). Die Hilfe der Welt lädt ihre Füllung (js/ibiza/index.js oder
// js/park/index.js) vor dieser Datei: Die Füllung hängt die Pakete ein und setzt das Ortsverzeichnis. Nie beide Füllungen in einem Prozess.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { REG, SCHLUESSEL, WIRK_SCHLUESSEL, WELT_SCHLUESSEL, WT, TAG0, TAG1, PLAETZE_AN, minuten, cleanStand, kontext, stellen, gib, trage, als } from '../js/ibiza/kern.js';
import { lage, setWetter, stelle as stelleUhr, PHASEN } from '../js/ibiza/uhr.js';
import { baue, gitter, stand, stelleVon, DING_FORM } from '../js/ibiza/figuren.js';
import { createWelt, EFFEKT_ARTEN, FAHRZEUG_FORMEN } from '../js/ibiza/welt.js';

const root = new URL('../', import.meta.url);
const datei = p => existsSync(fileURLToPath(new URL(p, root)));
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const FORMEN = ['dauer', 'anstehen', 'weg', 'platz'], HAT = ['strohhut', 'kappe', 'brille', 'hose', 'hemd', 'schuhe'];
// Geruch: Stefan redet nie über Viktors Geruch (Projektregel)
const GERUCH = /geruch|riech|stink|müffel|mief|deo/i;
// Marken: Im Spiel hat nichts eine Marke, Texte nennen keine Markennamen (Hotelketten, Getränke, Läden, Sender, Fluglinien).
// Die Namen der Orte aus dem Ortsverzeichnis und die Insider des Spiels (PS3, M&Ms, Kieser, Bitcoin) sind keine Verstöße.
const MARKEN = /palladium|\btrs\b|hard rock|ushua|pacha|amnesia|coca.?cola|pepsi|\bfanta\b|\bsprite\b|red bull|heineken|san miguel|estrella|\bmahou\b|bacardi|aperol|jägermeister|smirnoff|absolut vodka|havana club|nutella|pringles|haribo|nestl[eé]|\btui\b|ryanair|eurowings|lufthansa|booking\.com|tripadvisor|airbnb|netflix|\bdazn\b|sky sport|adidas|\bnike\b|gucci|prada|rolex|mcdonald|burger king|starbucks|\bikea\b|\baldi\b|\blidl\b|matterport/i;

// Alle ziehen dasselbe an (jeder hat seinen eigenen Körper: Eine Hose für einen reicht an der Tür nicht)
function kleide(T, ding) { const s = T.welt.stand, wir = T.welt.kontext().alle; gib(s, ding, wir.length); for (const p of wir) als(s, p, () => trage(s, ding)); }
// Gewürfelte Ereignisse aus dem Programm nehmen (Stromausfall, Alarm, Magen, Streik …), für Tests, die einen gewöhnlichen Tag brauchen: Sie
// finden dann an keinem Tag statt. ohneZufall('weltlauf') = nur die dieses Pakets.
function ohneZufall(...pakete) { for (const [id, E] of REG.ereignisse) if (E.chance != null && !E.in && (!pakete.length || pakete.includes(E.paket))) REG.ereignisse.set(id, { ...E, tage: [] }); REG.stand++; }
// Zeichenkontext, der alles schluckt (Zeichnen darf in Node nicht werfen)
const fakeG = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });

// ---------- Verweise einsammeln ----------
const walk = (v, fn, pfad = '') => { if (Array.isArray(v)) v.forEach((x, i) => walk(x, fn, `${pfad}[${i}]`)); else if (plain(v)) for (const [k, x] of Object.entries(v)) { fn(k, x, `${pfad}.${k}`); walk(x, fn, `${pfad}.${k}`); } };
const keysOrList = v => (plain(v) ? Object.keys(v) : arr(v).filter(x => typeof x === 'string'));
function verweise(daten) {
  const out = [], add = (art, id, wo) => out.push({ art, id, wo });
  walk(daten, (k, v, wo) => {
    if (['hat', 'gib', 'nimm', 'trage'].includes(k) && !wo.endsWith('.legt.nimm')) for (const d of keysOrList(v)) add('ding', d, wo);
    else if (k === 'kostet') for (const d of keysOrList(v)) { if (d !== 'sats') add('ding', d, wo); }
    else if (k === 'traegt') for (const d of plain(v) ? Object.keys(v).filter(x => x !== 'tag' && typeof v[x] === 'number' && REG.dinge.has(x)) : arr(v).filter(x => typeof x === 'string')) add('ding', d, wo);
    else if (['zustand', 'ohne'].includes(k)) for (const z of keysOrList(v)) add('zustand', z, wo);
    else if (['wert', 'max', 'setze'].includes(k) && plain(v)) for (const g of Object.keys(v)) add('groesse', g, wo);
    else if (['sammle', 'gesammelt'].includes(k) && plain(v)) for (const [s, e] of Object.entries(v)) { add('sammlung', s, wo); for (const x of plain(e) ? e.heute || [] : arr(e)) if (typeof x === 'string') add('eintrag', `${s}/${x}`, wo); }
    else if (['ort', 'bei', 'ziel', 'orte'].includes(k)) for (const o of plain(v) ? [] : arr(v)) { if (typeof o === 'string') add('ort', o, wo); }
    else if (k === 'runde') for (const o of arr(v)) add('ort', o, wo);
    else if (k === 'andrang' && plain(v)) add('ort', v.ort, wo);
    else if (k === 'merkeBei' && plain(v)) for (const f of Object.keys(v)) add('figur', f, wo);
    else if (k === 'merk' && plain(v)) for (const key of Object.keys(v)) { if (key.includes('.')) add('figur', key.split('.')[0], wo); }
    else if (k === 'tun' && plain(v)) { if (v.karte) add('karte', v.karte, wo); if (v.aktivitaet) add('aktivitaet', v.aktivitaet, wo); if (v.mission) add('start', v.mission, wo); if (typeof v.album === 'string') add('sammlung', v.album, wo); if (v.fahrzeug) add('fahrzeug', v.fahrzeug, wo); }
    else if (k === 'schlange' && typeof v === 'string') add('schlange', v, wo);
    else if (k === 'nutzen' && typeof v === 'string') add('aktivitaet', v, wo);
    else if (k === 'fahrzeug') for (const f of arr(v)) { if (typeof f === 'string') add('fahrzeug', f, wo); }
    else if (k === 'mit' && typeof v === 'string') add('figur', v, wo);
    else if (k === 'dran' && plain(v)) { if (v.karte) add('karte', v.karte, wo); if (v.aktivitaet) add('aktivitaet', v.aktivitaet, wo); }
    else if (k === 'mission' && !wo.includes('.tun.') && !wo.includes('.starts')) for (const m of arr(v)) { if (typeof m === 'string' && wo.includes('wenn')) add('start', m, wo); }
    else if (k === 'ereignis') for (const e of arr(v)) { if (typeof e === 'string') add('ereignis', e, wo); }
    else if (k === 'thema' && typeof v === 'string') add('thema', v, wo);
    else if (k === 'gestern' && /\.(wenn|ausser)\b/.test(wo)) for (const e of arr(v)) add('programm', e, wo);
    else if (k === 'team') for (const r of arr(v)) add('ruether', r, wo);
    else if (k === 'sammlung' && typeof v === 'string') add('sammlung', v, wo);
    else if (k === 'figur' && typeof v === 'string') add('figur', v, wo);
    else if (k === 'teilen' && typeof v === 'string') add('art', v, wo);
  });
  return out;
}
const paketVon = id => [...REG.pakete.keys()].filter(p => p !== 'basis').find(p => String(id).split('/').pop().startsWith(`${p}-`) || String(id).startsWith(`${p}-`) || String(id).startsWith(`ibiza-${p}`));
const istStub = p => Object.keys(REG.pakete.get(p) || {}).length <= 1;

// ---------- Bedingungen und Wirkungen: nur bekannte Schlüssel ----------
function bedingung(b, was, nurWelt = false) {
  if (b == null || typeof b === 'function' || typeof b === 'boolean') { assert.ok(!nurWelt || typeof b !== 'function', `${was}: in Tagesabläufen und Ereignissen keine Funktion als Bedingung`); return; }
  for (const x of arr(b)) for (const [k, v] of Object.entries(x)) {
    assert.ok((nurWelt ? WELT_SCHLUESSEL : SCHLUESSEL).includes(k), `${was}: Bedingung „${k}“ ${nurWelt ? 'ist hier nicht erlaubt (nur zeit, tag, phase, wetter, thema, ereignis, gestern und nicht/alle/eins; in Tagesabläufen nie zeit oder phase)' : 'gibt es nicht'}`);
    if (k === 'nicht') bedingung(v, was, nurWelt); else if (k === 'alle' || k === 'eins') for (const y of v) bedingung(y, was, nurWelt);
    if (k === 'tag') for (const t of arr(v)) assert.ok(WT.includes(t), `${was}: Wochentag ${t}`);
    if (k === 'zeit') for (const z of Array.isArray(v[0]) ? v : [v]) assert.ok(minuten(z[0]) >= TAG0 && minuten(z[1]) <= TAG1 && minuten(z[0]) < minuten(z[1]), `${was}: Zeitraum ${z} liegt nicht im Urlaubstag (05:30 bis 05:00)`);
  }
}
function wirkung(w, was) {
  if (w == null || typeof w === 'function') return;
  for (const x of arr(w)) {
    const y = Array.isArray(w) && x.wirkung ? (bedingung(x.wenn, was), x.wirkung) : x;
    for (const [k, v] of Object.entries(y || {})) {
      assert.ok(WIRK_SCHLUESSEL.includes(k) || REG.groessen.has(k), `${was}: Wirkung „${k}“ gibt es nicht (weder Schlüssel noch Größe)`);
      if (k === 'zufall') for (const z of v) wirkung(z.wirkung, was);
    }
  }
}
function rede(q, was) {
  const ids = new Set(q.rede.map(e => e.id).filter(Boolean));
  assert.ok(q.rede.some(e => !e.nur), `${was}: Gespräch ohne Einstieg`);
  q.rede.forEach((e, i) => {
    const w = `${was} Eintrag ${e.id ?? i}`;
    bedingung(e.wenn, w); wirkung(e.wirkung, w);
    assert.ok(e.sagt != null || e.wahl?.length, `${w}: weder sagt noch wahl`);
    for (const o of e.wahl || []) {
      assert.ok(o.text, `${w}: Option ohne Text`);
      bedingung(o.wenn, w); wirkung(o.wirkung, w);
      for (const z of [o, o.gut, o.schlecht].filter(Boolean)) { wirkung(z.wirkung, w); assert.ok(!z.weiter || ids.has(z.weiter), `${w}: weiter „${z.weiter}“ fehlt`); }
      if (o.chance != null) assert.ok(o.gut && o.schlecht, `${w}: Option mit chance braucht gut und schlecht`);
    }
  });
}
const bild = (b, was) => { if (b) assert.ok(datei(`art/${b}.png`), `${was}: art/${b}.png fehlt`); };

// ---------- Fabrik: bindet eine Welt ----------
// orte: Ortsverzeichnis der Füllung, orteDatei: sein Pfad (nur für Meldungen), karten: alle Karten der Welt, start: [karte, x, y] (dort steht die Gruppe,
// wenn view() nichts nennt; die Karte gilt auch für Punkte ohne Ort), t: Startzeit der Testwelt (echte ms), pfade: id => Dateien, die jedes Paket braucht,
// gesichter: Kennungen mit echtem Gesicht (sprites/<id>.png), missionen: { '<id>': Mission } für Startpunkte.
// mission: Karte → Missionskennung der Ansicht (Vorgabe wie karteVon in welt.js), wetterlagen: feste Wetter, bei denen jede Figur eine Stelle haben muss.
// marken: Muster weiterer Markennamen, die in keinem Text dieser Welt stehen dürfen (MARKEN oben gilt immer).
// → { datei, testWelt, kleide, ohneZufall, fakeG, verweise, pruefePaket, pruefeNaehte }
export function weltHilfe({ orte: ORTE, orteDatei = 'dem Ortsverzeichnis der Welt', karten: KARTEN, start: START, t: T0, pfade, gesichter, missionen, mission = karte => `ibiza-${karte}`, wetterlagen = ['schoen', 'regen', 'flut', 'nachflut'], marken = null }) {
  const GESICHTER = new Set(gesichter);
  // Ort in Paketdaten: Kennung aus dem Ortsverzeichnis, '@merker' (Verweis) oder 'kind:<art>' / 'tag:<merkmal>' (alle Orte dieser Art)
  const ortDa = id => !!ORTE[id] || /^@[a-z0-9-]+$/.test(id) || (/^(kind|tag):/.test(id) && Object.values(ORTE).some(O => (id.startsWith('kind:') ? O.kind === id.slice(5) : O.tags.includes(id.slice(4)))));
  const echterOrt = id => (typeof id === 'string' && ORTE[id] ? id : null);

  // Welt ohne Ansicht für Tests: env-Attrappe mit eigenem Stand, Sats und Uhr. view() liefert die Attrappe der Quest-Ansicht.
  // karten: weitere Karten nur für diesen Test (Probekarten, test/ibiza-welt/probe/karten.js), z. B. testWelt({ karten: meldeProbe() }).view('probe-insel', 12, 8)
  // ui: Fabrik der Oberfläche wie js/ibiza/ui.js createUi (Vorgabe: keine), z. B. eine Attrappe, die mitschreibt
  function testWelt({ t = T0, sats = 5000, team = ['christian', 'hildegard', 'viktor'], rng = () => 0.5, online = null, wetter = 'schoen', karten = null, ui = null } = {}) {
    setWetter(wetter); // Tests laufen bei festem Wetter (sonst gälte der echte Regenplan von heute)
    const e = { save: null, sats, t, gesagt: [], missionen: [], gesendet: [], versetzt: [], kulisse: null, toene: [] };
    const env = { stand: { get: () => e.save, set: s => { e.save = s; } }, persist() {}, orte: ORTE, karten: karten ? { ...KARTEN, ...karten } : KARTEN, now: () => e.t, rng, team: () => team, toast: x => e.gesagt.push(x), ...(ui && { ui }),
      sats: { get: () => e.sats, add: n => { e.sats += n; }, take: n => { e.sats = Math.max(0, e.sats - n); } }, startMission: s => e.missionen.push(s),
      versetze: o => e.versetzt.push(o), kulisse: p => { e.kulisse = p; }, ton: x => e.toene.push(x),
      online: online || { fach: () => ({}), send: (k, d) => { e.gesendet.push([k, d]); }, ich: () => 'ich' } };
    const welt = createWelt(env), takt = welt.takt;
    // Lange Schritte laufen wie im Spiel in kleinen Bildern ab, im Zeitraffer (Aktivität, Warten, Essen) noch feiner; die Uhr geht mit, auch wenn der Test sie nicht stellt
    let zuletzt = t;
    welt.takt = (dt = 16, paused = false) => {
      const gestellt = e.t - zuletzt >= dt;
      if (dt > 50) { if (gestellt) e.t -= dt; for (let r = dt; r > 0;) { const s = Math.min(r, welt.raffer > 1 ? 50 : 250); r -= s; e.t += s; takt(s, paused); } } else takt(dt, paused);
      zuletzt = e.t;
    };
    // Attrappe der Ansicht: eine Figur der Reisegruppe steht auf (x, y) der Karte
    // n = so viele Figuren hat die Reisegruppe (Vorgabe eine; die Ansicht führt bis zu drei)
    const view = (karte = START[0], x = START[1], y = START[2], n = 1) => {
      const units = team.slice(0, n).map((id, i) => ({ i, id, x, y, down: false, path: [] })), u = units[0];
      const v = { st: { mission: { id: mission(karte), unitScale: 1 }, units, speedMult: 1, walk: new Set('.DPX~Zki,:=_+'), paths: new Map() }, TILE: 32, stage: null, el: null, u, ging: [],
        msg: x => e.gesagt.push(x), sagt: (i, x) => e.gesagt.push(x), label() {}, img: () => null, loadImg() {}, faceFrame() {}, upos: q => q, fuehrer: () => u, waehle: ids => { v.gewaehlt = ids; }, geh: (a, b, ids = null) => { v.ging.push([a, b]); for (const q of units) if (!ids || ids.includes(q.i)) { q.x = a; q.y = b; } } };
      v.ebene = welt.betritt(v.st, v);
      return v;
    };
    return { welt, e, env, view, vor: min => { e.t += min * 5000; welt.takt(16); } };
  }

  const DA = { ding: id => REG.dinge.has(id), zustand: id => REG.zustaende.has(id), groesse: id => REG.groessen.has(id), sammlung: id => REG.sammlungen.has(id),
    eintrag: id => { const [s, e] = id.split('/'); return !!REG.sammlungen.get(s)?.eintraege.some(x => x.id === e); }, ort: ortDa, figur: id => REG.figuren.has(id), karte: id => REG.karten.has(id),
    fahrzeug: id => REG.fahrzeuge.has(id), schlange: id => REG.schlangen.has(id),
    aktivitaet: id => REG.aktivitaeten.has(id), start: id => REG.starts.has(id), ereignis: id => REG.ereignisse.has(id), thema: id => Object.values(REG.themen).some(t => t.id === id), programm: id => REG.ereignisse.has(id) || Object.values(REG.themen).some(t => t.id === id),
    ruether: id => GESICHTER.has(id), art: id => REG.arten.has(id) };

  // ---------- Pflichtprüfung eines Pakets ----------
  function pruefePaket(id, { paket = REG.pakete.get(id), ohneDateien = false } = {}) {
    assert.ok(paket && REG.pakete.get(id) === paket, `Paket ${id} ist eingehängt`);
    if (!ohneDateien) for (const f of pfade(id)) assert.ok(datei(f), `${f} fehlt`);
    const mein = m => [...m.values()].filter(x => x.paket === id);
    // Verweise auf Eigenes und auf das Grundpaket müssen stimmen; Verweise auf andere Pakete prüft naehte.test.mjs nach dem Zusammenführen
    for (const r of verweise(paket)) { const p = r.art === 'ort' || r.art === 'ruether' ? null : paketVon(r.id); if (!p || p === id) assert.ok(DA[r.art](r.id), `${r.wo}: ${r.art} „${r.id}“ gibt es nicht`); }
    walk(paket, (k, v, wo) => {
      if (k === 'wenn' || k === 'ausser' || k === 'zeige' && plain(v)) bedingung(v, wo, false);
      if (['wirkung', 'ein', 'aus', 'zurueck'].includes(k) && (plain(v) || Array.isArray(v)) && !wo.includes('.kostet')) wirkung(v, wo);
      if (k === 'bild' && typeof v === 'string') bild(v, wo);
      if (k === 'effekt') for (const e of arr(v)) assert.ok(EFFEKT_ARTEN.includes(e?.art), `${wo}: Effekt „${e?.art}“ gibt es nicht (${EFFEKT_ARTEN.join(', ')})`);
      if (typeof v === 'string') assert.ok(!MARKEN.test(v) && !marken?.test(v), `${wo}: „${v}“ nennt einen Markennamen`);
    });

    // Figuren: vollständiger Tag (beginnt um 05:30), bekannte Orte und Plätze, Bedingungen nur aus der Welt, Bilder vorhanden
    for (const f of mein(REG.figuren)) {
      const was = `Figur ${f.id}`;
      assert.ok(f.gesicht || f.bild || f.look || f.n, `${was}: gesicht, bild oder look nötig`);
      if (f.gesicht) assert.ok(GESICHTER.has(f.gesicht) && datei(`sprites/${f.gesicht}.png`), `${was}: echtes Gesicht nur für Rüthers, Moshe und Maita (sprites/${f.gesicht}.png)`);
      assert.equal(Math.min(...f.tag.map(e => minuten(e.von))), TAG0, `${was}: der Tag beginnt um 05:30 (erster Eintrag; „weg: true“ = nicht in der Welt)`);
      f.tag.forEach((e, i) => {
        const w = `${was} Eintrag ${i}`, v = minuten(e.von);
        assert.ok(v >= TAG0 && v < TAG1, `${w}: von ${e.von} liegt nicht im Urlaubstag`);
        assert.ok(e.weg || e.ort || e.runde?.length || e.schlange || e.mit, `${w}: ort, runde, schlange, mit oder weg nötig`);
        for (const o of e.runde || (e.ort ? [e.ort] : [])) { assert.ok(ORTE[o], `${w}: Ort ${o} gibt es nicht`); if (e.platz) assert.ok(stellen(o, e.platz, e.was).length, `${w}: Ort ${o} hat keine Plätze „${e.platz}“${e.was ? ` (${e.was})` : ''}`); }
        if (e.voll) assert.ok(ORTE[e.voll.ort], `${w}: voll.ort ${e.voll.ort} gibt es nicht`);
        if (e.im) assert.equal(e.im, 'wasser', `${w}: im kennt nur 'wasser'`);
        for (const d of [e.als?.hand, e.als?.form, e.legt?.form].filter(Boolean)) assert.ok(DING_FORM[d], `${w}: Ding-Form „${d}“ gibt es nicht (figuren.js DING_FORM)`);
        if (e.legt?.nimm) wirkung(e.legt.nimm.wirkung, w);
        bedingung(e.wenn, w, true);
        for (const x of arr(e.wenn)) assert.ok(!x || (!('zeit' in x) && !('phase' in x)), `${w}: im Tagesablauf regelt „von“ die Zeit, nicht zeit oder phase`);
      });
      assert.ok(f.tag.some(e => !e.wenn && minuten(e.von) === TAG0), `${was}: um 05:30 braucht es einen Eintrag ohne Bedingung (sonst hängt die Figur bei falschem Wetter in der Luft)`);
      if (f.rede) rede(f, was);
      if (f.look?.hand) assert.ok(DING_FORM[f.look.hand], `${was}: Ding-Form „${f.look.hand}“ gibt es nicht`);
      for (const N of f.nah || []) { bedingung(N.wenn, `${was} nah`); wirkung(N.wirkung, `${was} nah`); assert.ok(N.sagt || N.wirkung || N.kommt || N.flieht, `${was}: nah ohne sagt, wirkung, kommt und flieht`); assert.ok([undefined, 'tag', 'immer', 'besuch'].includes(N.einmal), `${was}: nah.einmal ${N.einmal}`); }
      for (const z of f.plausch || []) { const zeilen = Array.isArray(z) ? z : z.zeilen; assert.ok(Array.isArray(zeilen) && zeilen.length >= 2 && zeilen.every(t => typeof t === 'string'), `${was}: plausch braucht mindestens zwei Zeilen`); if (!Array.isArray(z)) bedingung(z.wenn, `${was} plausch`); }
      if (/stefan/.test(f.id)) walk(f, (k, v, wo) => { if (typeof v === 'string') assert.ok(!GERUCH.test(v), `${wo}: Stefan redet nie über Viktors Geruch`); for (const s of arr(v)) if (typeof s === 'string') assert.ok(!GERUCH.test(s), `${wo}: Stefan redet nie über Viktors Geruch`); });
    }
    if (mein(REG.figuren).length) { // der Plan lässt sich bauen; bei jedem Wetter ist jede Figur zu jeder Phase an einer Stelle, die es gibt, oder bewusst weg
      const W = baue(KARTEN, ORTE), meine = W.figs.filter(x => x.def.paket === id);
      for (const fig of meine) assert.ok(fig.plan.length && fig.plan[0].von === TAG0, `Figur ${fig.id}: Plan beginnt um 05:30`);
      for (const fig of meine) for (const E of fig.plan) if (!E.weg) assert.ok(W.N.G[E.karte]?.frei(E.zx, E.zy), `Figur ${fig.id}: Eintrag ${E.ei} (${E.ort}) hat keine begehbare Stelle`);
      // jeder Wochentag, jedes Wetter, jede Phase: Die Figur ist an einer Stelle auf einer Karte der Welt oder bewusst weg, nie im Nichts
      for (const wt of WT) for (const w of wetterlagen) for (const P of PHASEN) {
        stelleUhr({ versatz: 0 }); setWetter(w); stelleUhr({ zeit: P.von, tag: wt }, T0);
        const L = lage(T0 + 200_000, T0);
        for (const fig of meine.slice(0, 40)) {
          let p;
          assert.doesNotThrow(() => { p = stand(W, fig, L, { n: 0 }); }, `Figur ${fig.id}: ${wt}, ${P.id} bei ${w}`);
          assert.ok(p === null || (W.N.G[p.karte] && Number.isFinite(p.x) && Number.isFinite(p.y) && p.e), `Figur ${fig.id}: ${wt}, ${P.id} bei ${w}: keine gültige Stelle`);
        }
      }
      stelleUhr({ versatz: 0 }); setWetter('schoen');
    }
    // Orte mit Funktion
    for (const [oid, o] of Object.entries(paket.orte || {})) {
      assert.ok(ortDa(oid) && !oid.startsWith('@'), `Ort ${oid} steht nicht in ${orteDatei} (oder kind:/tag: ohne Treffer)`);
      for (const kl of arr(o.klang)) { bedingung(kl.wenn, `Ort ${oid} klang`); assert.ok(kl.rauschen || kl.musik, `Ort ${oid}: klang braucht rauschen oder musik`); }
      if (o.licht != null) assert.ok(o.licht >= 0 && o.licht <= 1, `Ort ${oid}: licht 0 bis 1`);
      if (Array.isArray(o.offen)) for (const z of o.offen) assert.ok(minuten(z[0]) < minuten(z[1]), `Ort ${oid}: Öffnungszeit ${z}`);
      for (const z of arr(o.zugang)) { bedingung(z.wenn, `Ort ${oid} Zugang`); assert.ok(z.sonst, `Ort ${oid}: Zugangsregel ohne Text (sonst)`); }
    }
    // Punkte: auffindbar, mit Folge
    for (const p of mein(REG.punkte)) {
      assert.ok(p.at || ortDa(p.ort || '') && !/^(kind|tag):/.test(p.ort), `Punkt ${p.id}: ort oder at nötig`);
      assert.ok(p.tun || p.rede || p.schirm || (p.passiv && (p.bild || p.zeichne?.form)), `Punkt ${p.id}: tun, rede oder schirm nötig (oder passiv: true mit bild bzw. zeichne.form als reine Kulisse)`);
      if (p.zeichne?.form) assert.ok(DING_FORM[p.zeichne.form], `Punkt ${p.id}: Ding-Form „${p.zeichne.form}“ gibt es nicht`);
      if (p.rede) rede(p, `Punkt ${p.id}`);
      if (p.platz && echterOrt(p.ort)) assert.ok(stellen(p.ort, p.platz, p.was).length > (p.jede ? 0 : p.i ?? 0), `Punkt ${p.id}: Ort ${p.ort} hat keine Stelle ${p.platz}${p.was ? ` (${p.was})` : ''} Nr. ${p.i ?? 0}`);
      if (p.jede) assert.ok(p.platz && echterOrt(p.ort), `Punkt ${p.id}: jede braucht ort und platz`);
      for (const e of arr(p.schirm)) { bedingung(e.wenn, `Punkt ${p.id} schirm`); assert.ok(e.zeigt, `Punkt ${p.id}: schirm ohne zeigt`); }
      const O = ORTE[p.ort], G = gitter(KARTEN[p.karte || O?.map || START[0]]);
      for (const a of p.at ? (Array.isArray(p.at[0]) ? p.at : [p.at]) : []) assert.ok(a[0] >= 0 && a[1] >= 0 && a[0] < G.w && a[1] < G.h, `Punkt ${p.id}: ${a} liegt nicht auf der Karte`);
    }
    // Karten: jeder Posten wirkt, die Karte ist irgendwo zu öffnen
    const ziele = verweise([...REG.pakete.values()]);
    for (const K of mein(REG.karten)) {
      assert.ok(K.name && K.posten.length, `Karte ${K.id}: Name und Posten`);
      if (K.ort) assert.ok(ortDa(K.ort) && !/^(kind|tag):/.test(K.ort), `Karte ${K.id}: Ort ${K.ort}`);
      if (K.platz && echterOrt(K.ort)) assert.ok(stellen(K.ort, K.platz, K.was).length, `Karte ${K.id}: Ort ${K.ort} hat keine Plätze ${K.platz}`);
      for (const q of K.posten) for (const d of Object.keys(q.kostet || {})) assert.ok(REG.dinge.has(d) || paketVon(d) !== id, `Karte ${K.id}: Posten ${q.id} kostet ${d}, das gibt es nicht`);
      for (const q of K.posten) { assert.ok(q.id?.startsWith(`${id}-`) && q.name, `Karte ${K.id}: Posten ${q.id} (Kennung beginnt mit ${id}-, Name)`); assert.ok(q.wirkung && (typeof q.wirkung === 'function' || Object.keys(q.wirkung).length), `Karte ${K.id}: Posten ${q.id} ohne Wirkung`); bedingung(q.wenn, `Posten ${q.id}`); }
      assert.equal(new Set(K.posten.map(q => q.id)).size, K.posten.length, `Karte ${K.id}: Posten doppelt`);
      assert.ok(ziele.some(r => r.art === 'karte' && r.id === K.id), `Karte ${K.id} lässt sich nirgends öffnen (tun: { karte })`);
    }
    // Dinge: zu bekommen; Kleidung sieht man
    for (const D of mein(REG.dinge)) {
      assert.ok(D.name, `Ding ${D.id}: Name`);
      if (D.platz) { assert.ok(PLAETZE_AN.includes(D.platz), `Ding ${D.id}: platz ${D.platz}`); assert.ok(HAT.includes(D.zeichne?.form) || (D.platz === 'hand' && DING_FORM[D.zeichne?.form]) || D.zeichne?.bild, `Kleidung ${D.id}: zeichne { form | bild } nötig (man sieht sie an der Figur; in der Hand eine Ding-Form)`); bild(D.zeichne?.bild, `Kleidung ${D.id}`); }
      if (D.benutzen) { bedingung(D.benutzen.wenn, `Ding ${D.id}`); wirkung(D.benutzen.wirkung, `Ding ${D.id}`); }
      assert.ok(id === 'basis' || ziele.some(r => r.art === 'ding' && r.id === D.id && /\.gib/.test(r.wo)), `Ding ${D.id} ist nirgends zu bekommen (gib)`);
    }
    // Sammlungen: jeder Eintrag erreichbar
    for (const S of REG.sammlungen.values()) for (const e of S.eintraege.filter(x => (S.paket === id && !paketVon(x.id)) || x.id.startsWith(`${id}-`))) {
      assert.ok(e.name, `Sammlung ${S.id}: Eintrag ${e.id} ohne Name`);
      assert.ok(e.von || ziele.some(r => (r.art === 'eintrag' && r.id === `${S.id}/${e.id}`)), `Sammlung ${S.id}: Eintrag ${e.id} ist nirgends zu bekommen (sammle)`);
    }
    for (const S of mein(REG.sammlungen)) { assert.ok(S.name && S.eintraege.length, `Sammlung ${S.id}: Name und Einträge`); for (const b of S.belohnung) { assert.ok(b.alle || b.ab > 0, `Sammlung ${S.id}: Belohnung braucht ab oder alle`); wirkung(b.wirkung, `Sammlung ${S.id}`); } }
    // Urlaubsgefühl
    for (const G of mein(REG.groessen)) assert.ok(G.name, `Größe ${G.id}: Name`);
    for (const Z of mein(REG.zustaende)) { assert.ok(Z.name, `Zustand ${Z.id}: Name`); for (const g of [...Object.keys(Z.wirkt || {}), ...Object.keys(Z.mal || {})]) assert.ok(REG.groessen.has(g), `Zustand ${Z.id}: Größe ${g}`); assert.ok(Z.wenn || ziele.some(r => r.art === 'zustand' && r.id === Z.id), `Zustand ${Z.id}: weder Bedingung noch Auslöser`); }
    for (const u of [...REG.umwelt, ...REG.nacht].filter(x => x.paket === id)) { bedingung(u.wenn, 'Umwelt/Nacht'); for (const g of Object.keys(u.wirkt || {})) assert.ok(REG.groessen.has(g), `Umwelt: Größe ${g}`); }
    // Aktivitäten
    for (const A of mein(REG.aktivitaeten)) {
      assert.ok(FORMEN.includes(A.form) && A.name, `Aktivität ${A.id}: form (${FORMEN.join(', ')}) und Name`);
      for (const w of ['start', 'abbruch', 'erwischt', 'geschafft', 'frei'].concat(A.form === 'dauer' ? ['ende'] : [])) wirkung(A[w], `Aktivität ${A.id}.${w}`);
      if (A.form === 'platz') assert.ok(ORTE[A.ort] && stellen(A.ort, A.platz).length, `Aktivität ${A.id}: Ort ${A.ort} hat keine Plätze ${A.platz}`);
      else assert.ok(ziele.some(r => r.art === 'aktivitaet' && r.id === A.id), `Aktivität ${A.id} lässt sich nirgends starten (tun: { aktivitaet } oder nutzen an einem Platz)`);
      if (A.form === 'weg') { assert.ok(ortDa(A.ziel || ''), `Aktivität ${A.id}: Ziel ${A.ziel}`); if (A.traegt) assert.ok(DING_FORM[A.traegt.form || 'tuete'], `Aktivität ${A.id}: traegt.form`); }
      if (A.haltung) assert.ok(['sitzt', 'liegt', 'schwimmt', 'steht'].includes(A.haltung), `Aktivität ${A.id}: haltung ${A.haltung}`);
      for (const z of A.szenen || []) { assert.ok(A.bis && (REG.ereignisse.has(z.nummer) || paketVon(z.nummer) !== id), `Aktivität ${A.id}: Szene ${z.nummer}`); bedingung(z.wenn, `Szene ${z.nummer}`); rede(z, `Szene ${z.nummer}`); }
      if (A.platz && A.form === 'dauer' && echterOrt(A.ort)) assert.ok(stellen(A.ort, A.platz, A.was).length, `Aktivität ${A.id}: Ort ${A.ort} hat keine Plätze ${A.platz}`);
      if (A.verdraengen) for (const z of [A.verdraengen.gut, A.verdraengen.schlecht]) wirkung(z?.wirkung, `Aktivität ${A.id}.verdraengen`);
    }
    // Fahrzeuge, Schlangen, Wachen, Ansagen
    for (const Fz of mein(REG.fahrzeuge)) {
      assert.ok(Fz.name && ['land', 'wasser', 'luft'].includes(Fz.auf), `Fahrzeug ${Fz.id}: Name und auf ('land' | 'wasser' | 'luft')`);
      const s = stelleVon(Fz, ORTE);
      assert.ok(s, `Fahrzeug ${Fz.id}: Stelle (ort + platz + was oder at) gibt es nicht`);
      for (const z of arr(Fz.zeichne || {})) assert.ok(FAHRZEUG_FORMEN.includes(z.form) || z.bild, `Fahrzeug ${Fz.id}: zeichne { form (${FAHRZEUG_FORMEN.join(', ')}) | bild }`); bild(Fz.zeichne?.bild, `Fahrzeug ${Fz.id}`);
      if (Fz.auf === 'wasser') { const G = gitter(KARTEN[s.karte]); let nass = false; for (let dy = -8; dy <= 8 && !nass; dy++) for (let dx = -8; dx <= 8; dx++) if (G.wasser(s.x + dx, s.y + dy)) nass = true; assert.ok(nass, `Fahrzeug ${Fz.id}: kein Wasser in der Nähe seiner Stelle`); }
    }
    for (const Q of mein(REG.schlangen)) {
      assert.ok(stelleVon(Q.kopf || Q, ORTE), `Schlange ${Q.id}: kopf (ort + platz oder at) gibt es nicht`);
      assert.ok(Q.takt > 0, `Schlange ${Q.id}: takt in Urlaubsminuten`);
      assert.ok(ziele.some(r => r.art === 'schlange' && r.id === Q.id), `Schlange ${Q.id}: niemand steht an (Planeintrag schlange oder Aktivität anstehen)`);
    }
    for (const R of mein(REG.wachen)) {
      assert.ok(arr(R.tags).length || REG.figuren.has(R.figur), `Wache ${R.id}: tags oder figur nötig`);
      assert.ok(R.orte || R.wenn, `Wache ${R.id}: orte oder wenn nötig (sonst gilt sie überall und immer)`);
      assert.ok(R.folge && (R.folge.rede || R.folge.sagt || R.folge.wirkung), `Wache ${R.id}: folge { sagt | wirkung | rede } nötig`);
      wirkung(R.folge.wirkung, `Wache ${R.id}`);
      if (R.folge.rede) rede({ rede: R.folge.rede }, `Wache ${R.id}`);
    }
    for (const A of REG.ansagen.filter(x => x.paket === id)) { for (const ph of arr(A.phase)) assert.ok(PHASEN.some(P => P.id === ph), `Ansage: Phase ${ph} gibt es nicht`); assert.ok(A.text || A.wirkung, 'Ansage ohne text und wirkung'); }
    // Weltuhr
    for (const t of Object.values(REG.themen).filter(x => x.paket === id)) assert.ok(t.name && minuten(t.von) >= TAG0, `Themenabend ${t.id}`);
    for (const E of mein(REG.ereignisse)) { assert.ok(E.name && E.dauer > 0, `Ereignis ${E.id}: Name und Dauer`); bedingung(E.wenn, `Ereignis ${E.id}`, true); wirkung(E.wirkung, `Ereignis ${E.id}`); if (E.in) assert.ok(E.n != null || E.alle > 0 || E.ab >= 0, `Augenblick ${E.id}: n, alle oder ab nötig`); }
    // Missionen
    for (const S of mein(REG.starts)) {
      assert.ok(S.name && missionen[S.mission], `Startpunkt ${S.id}: Name und Mission ${S.mission} (quest.missions)`);
      assert.ok(S.figur || S.at || ORTE[S.ort], `Startpunkt ${S.id}: ort, at oder figur nötig`);
      bedingung(S.wenn, `Startpunkt ${S.id}`); wirkung(S.wirkung, `Startpunkt ${S.id}`);
    }
    // Spielstand und Online
    if (paket.clean) for (const mist of [undefined, null, 'x', 7, [], { a: { b: [1e99] } }]) { const c = paket.clean(mist); assert.doesNotThrow(() => JSON.stringify(c), `${id}.clean hält ${JSON.stringify(mist)} aus`); assert.deepEqual(paket.clean(JSON.parse(JSON.stringify(c))), c, `${id}.clean ist stabil`); }
    for (const [name, def] of Object.entries(paket.online?.kinds || {})) for (const mist of [null, 'x', {}, { p: 1 }]) assert.equal(def.clean(mist), null, `Online-Art ${name} lehnt ${JSON.stringify(mist)} ab`);
    // Der Stand hält das Paket aus, die Welt läuft mit ihm einen Urlaubstag durch
    assert.doesNotThrow(() => cleanStand({ pakete: { [id]: 'kaputt' }, tasche: 7, werte: null }));
    const T = testWelt();
    T.view(...START);
    for (let i = 0; i < 40; i++) T.vor(30);
    assert.ok(Number.isFinite(T.welt.stand.werte.satt), `${id}: die Welt läuft einen Tag durch`);
    return kontext(T.welt.stand, lage(T.e.t));
  }
  // Nach dem Zusammenführen: Verweise zwischen den Paketen. Ein Verweis auf ein Paket, das noch Stub ist, zählt (noch) nicht.
  function pruefeNaehte() {
    const fehlt = [];
    for (const [id, p] of REG.pakete) for (const r of verweise(p)) { const ziel = r.art === 'ort' || r.art === 'ruether' ? null : paketVon(r.id); if (ziel && ziel !== id && !istStub(ziel) && !DA[r.art](r.id)) fehlt.push(`${id}${r.wo}: ${r.art} „${r.id}“ fehlt in ${ziel}`); }
    assert.deepEqual(fehlt, [], 'Verweise zwischen den Paketen');
  }
  return { datei, testWelt, kleide, ohneZufall, fakeG, verweise, pruefePaket, pruefeNaehte };
}
