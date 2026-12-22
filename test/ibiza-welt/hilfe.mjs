// Ibiza-Welt: gemeinsame Prüfungen für die Pakete. Jedes Paket ruft pruefePaket('<paket>') in seinem Stub-Test; eigene Tests kommen in
// weitere Dateien test/ibiza-welt/<paket>-*.test.mjs. Pakete ändern diese Datei nie.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { REG, ORTE, SCHLUESSEL, WIRK_SCHLUESSEL, WELT_SCHLUESSEL, WT, TAG0, TAG1, PLAETZE_AN, minuten, cleanStand, kontext } from '../../js/ibiza/index.js';
import { lage, setWetter } from '../../js/ibiza/uhr.js';
import { baue, gitter } from '../../js/ibiza/figuren.js';
import { createWelt } from '../../js/ibiza/welt.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import AUSSEN, { INTERIORS } from '../../js/quest/ibiza.js';

const root = new URL('../../', import.meta.url);
export const datei = p => existsSync(fileURLToPath(new URL(p, root)));
export const KARTEN = { out: AUSSEN, ...INTERIORS };
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const GESICHTER = new Set([...Object.keys(RUETHER_BY_ID), 'moshe', 'maita']);
const FORMEN = ['dauer', 'anstehen', 'weg', 'platz'], HAT = ['strohhut', 'kappe', 'brille', 'hose', 'hemd', 'schuhe'];
// Geruch: Stefan redet nie über Viktors Geruch (Projektregel)
const GERUCH = /geruch|riech|stink|müffel|mief|deo/i;

// Welt ohne Ansicht für Tests: env-Attrappe mit eigenem Stand, Sats und Uhr. view() liefert die Attrappe der Quest-Ansicht.
export function testWelt({ t = Date.UTC(2027, 7, 3, 9, 0), sats = 5000, team = ['christian', 'hildegard', 'viktor'], rng = () => 0.5, online = null, wetter = 'schoen' } = {}) {
  setWetter(wetter); // Tests laufen bei festem Wetter (sonst gälte der echte Regenplan von heute)
  const e = { save: null, sats, t, gesagt: [], missionen: [], gesendet: [] };
  const env = { stand: { get: () => e.save, set: s => { e.save = s; } }, persist() {}, orte: ORTE, karten: KARTEN, now: () => e.t, rng, team: () => team, toast: x => e.gesagt.push(x),
    sats: { get: () => e.sats, add: n => { e.sats += n; }, take: n => { e.sats = Math.max(0, e.sats - n); } }, startMission: s => e.missionen.push(s),
    online: online || { fach: () => ({}), send: (k, d) => { e.gesendet.push([k, d]); }, ich: () => 'ich' } };
  const welt = createWelt(env);
  // Attrappe der Ansicht: eine Figur der Reisegruppe steht auf (x, y) der Karte
  const view = (karte = 'out', x = 60, y = 60) => {
    const u = { i: 0, id: team[0], x, y, down: false };
    const v = { st: { mission: { id: karte === 'out' ? 'ibiza-preview' : `ibiza-${karte}`, unitScale: 1 }, units: [u], speedMult: 1 }, TILE: 32, stage: null, el: null, u, ging: [],
      msg: x => e.gesagt.push(x), sagt: (i, x) => e.gesagt.push(x), label() {}, img: () => null, loadImg() {}, faceFrame() {}, upos: q => q, fuehrer: () => u, geh: (a, b) => { v.ging.push([a, b]); u.x = a; u.y = b; } };
    v.ebene = welt.betritt(v.st, v);
    return v;
  };
  return { welt, e, env, view, vor: min => { e.t += min * 5000; welt.takt(16); } };
}
// Zeichenkontext, der alles schluckt (Zeichnen darf in Node nicht werfen)
export const fakeG = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });

// ---------- Verweise einsammeln ----------
const walk = (v, fn, pfad = '') => { if (Array.isArray(v)) v.forEach((x, i) => walk(x, fn, `${pfad}[${i}]`)); else if (plain(v)) for (const [k, x] of Object.entries(v)) { fn(k, x, `${pfad}.${k}`); walk(x, fn, `${pfad}.${k}`); } };
const keysOrList = v => (plain(v) ? Object.keys(v) : arr(v).filter(x => typeof x === 'string'));
export function verweise(daten) {
  const out = [], add = (art, id, wo) => out.push({ art, id, wo });
  walk(daten, (k, v, wo) => {
    if (['hat', 'gib', 'nimm', 'trage'].includes(k)) for (const d of keysOrList(v)) add('ding', d, wo);
    else if (k === 'kostet') for (const d of keysOrList(v)) { if (d !== 'sats') add('ding', d, wo); }
    else if (k === 'traegt') for (const d of plain(v) ? Object.keys(v).filter(x => x !== 'tag' && typeof v[x] === 'number' && REG.dinge.has(x)) : arr(v).filter(x => typeof x === 'string')) add('ding', d, wo);
    else if (['zustand', 'ohne'].includes(k)) for (const z of keysOrList(v)) add('zustand', z, wo);
    else if (['wert', 'max', 'setze'].includes(k) && plain(v)) for (const g of Object.keys(v)) add('groesse', g, wo);
    else if (['sammle', 'gesammelt'].includes(k) && plain(v)) for (const [s, e] of Object.entries(v)) { add('sammlung', s, wo); for (const x of plain(e) ? e.heute || [] : arr(e)) if (typeof x === 'string') add('eintrag', `${s}/${x}`, wo); }
    else if (['ort', 'bei', 'ziel'].includes(k)) for (const o of arr(v)) { if (typeof o === 'string') add('ort', o, wo); }
    else if (k === 'runde') for (const o of arr(v)) add('ort', o, wo);
    else if (k === 'andrang' && plain(v)) add('ort', v.ort, wo);
    else if (k === 'merkeBei' && plain(v)) for (const f of Object.keys(v)) add('figur', f, wo);
    else if (k === 'merk' && plain(v)) for (const key of Object.keys(v)) { if (key.includes('.')) add('figur', key.split('.')[0], wo); }
    else if (k === 'tun' && plain(v)) { if (v.karte) add('karte', v.karte, wo); if (v.aktivitaet) add('aktivitaet', v.aktivitaet, wo); if (v.mission) add('start', v.mission, wo); if (typeof v.album === 'string') add('sammlung', v.album, wo); }
    else if (k === 'dran' && plain(v)) { if (v.karte) add('karte', v.karte, wo); if (v.aktivitaet) add('aktivitaet', v.aktivitaet, wo); }
    else if (k === 'mission' && !wo.includes('.tun.') && !wo.includes('.starts')) for (const m of arr(v)) { if (typeof m === 'string' && wo.includes('wenn')) add('start', m, wo); }
    else if (k === 'ereignis') for (const e of arr(v)) { if (typeof e === 'string') add('ereignis', e, wo); }
    else if (k === 'thema' && typeof v === 'string') add('thema', v, wo);
    else if (k === 'team') for (const r of arr(v)) add('ruether', r, wo);
    else if (k === 'sammlung' && typeof v === 'string') add('sammlung', v, wo);
    else if (k === 'figur' && typeof v === 'string') add('figur', v, wo);
    else if (k === 'teilen' && typeof v === 'string') add('art', v, wo);
  });
  return out;
}
const DA = { ding: id => REG.dinge.has(id), zustand: id => REG.zustaende.has(id), groesse: id => REG.groessen.has(id), sammlung: id => REG.sammlungen.has(id),
  eintrag: id => { const [s, e] = id.split('/'); return !!REG.sammlungen.get(s)?.eintraege.some(x => x.id === e); }, ort: id => !!ORTE[id], figur: id => REG.figuren.has(id), karte: id => REG.karten.has(id),
  aktivitaet: id => REG.aktivitaeten.has(id), start: id => REG.starts.has(id), ereignis: id => REG.ereignisse.has(id), thema: id => Object.values(REG.themen).some(t => t.id === id),
  ruether: id => GESICHTER.has(id), art: id => REG.arten.has(id) };
const paketVon = id => [...REG.pakete.keys()].filter(p => p !== 'basis').find(p => String(id).split('/').pop().startsWith(`${p}-`) || String(id).startsWith(`${p}-`) || String(id).startsWith(`ibiza-${p}`));
const istStub = p => Object.keys(REG.pakete.get(p) || {}).length <= 1;

// ---------- Bedingungen und Wirkungen: nur bekannte Schlüssel ----------
function bedingung(b, was, nurWelt = false) {
  if (b == null || typeof b === 'function' || typeof b === 'boolean') { assert.ok(!nurWelt || typeof b !== 'function', `${was}: in Tagesabläufen und Ereignissen keine Funktion als Bedingung`); return; }
  for (const x of arr(b)) for (const [k, v] of Object.entries(x)) {
    assert.ok((nurWelt ? WELT_SCHLUESSEL : SCHLUESSEL).includes(k), `${was}: Bedingung „${k}“ ${nurWelt ? 'ist hier nicht erlaubt (nur zeit, tag, phase, wetter, thema, ereignis und nicht/alle/eins; in Tagesabläufen nie zeit oder phase)' : 'gibt es nicht'}`);
    if (k === 'nicht') bedingung(v, was, nurWelt); else if (k === 'alle' || k === 'eins') for (const y of v) bedingung(y, was, nurWelt);
    if (k === 'tag') for (const t of arr(v)) assert.ok(WT.includes(t), `${was}: Wochentag ${t}`);
    if (k === 'zeit') for (const z of Array.isArray(v[0]) ? v : [v]) assert.ok(minuten(z[0]) >= TAG0 && minuten(z[1]) <= TAG1 && minuten(z[0]) < minuten(z[1]), `${was}: Zeitraum ${z} liegt nicht im Urlaubstag (05:30 bis 00:30)`);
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

// ---------- Pflichtprüfung eines Pakets ----------
export function pruefePaket(id, { paket = REG.pakete.get(id), ohneDateien = false } = {}) {
  assert.ok(paket && REG.pakete.get(id) === paket, `Paket ${id} ist eingehängt`);
  if (!ohneDateien) for (const f of [`js/ibiza/${id}/index.js`, `css/ibiza/${id}.css`, `docs/ibiza/${id}.md`]) assert.ok(datei(f), `${f} fehlt`);
  const mein = m => [...m.values()].filter(x => x.paket === id);
  // Verweise auf Eigenes und auf das Grundpaket müssen stimmen; Verweise auf andere Pakete prüft naehte.test.mjs nach dem Zusammenführen
  for (const r of verweise(paket)) { const p = r.art === 'ort' || r.art === 'ruether' ? null : paketVon(r.id); if (!p || p === id) assert.ok(DA[r.art](r.id), `${r.wo}: ${r.art} „${r.id}“ gibt es nicht`); }
  walk(paket, (k, v, wo) => { if (k === 'wenn' || k === 'zeige' && plain(v)) bedingung(v, wo, false); if (k === 'wirkung') wirkung(v, wo); if (k === 'bild' && typeof v === 'string') bild(v, wo); });

  // Figuren: vollständiger Tag (beginnt um 05:30), bekannte Orte und Plätze, Bedingungen nur aus der Welt, Bilder vorhanden
  for (const f of mein(REG.figuren)) {
    const was = `Figur ${f.id}`;
    assert.ok(f.gesicht || f.bild || f.look || f.n, `${was}: gesicht, bild oder look nötig`);
    if (f.gesicht) assert.ok(GESICHTER.has(f.gesicht) && datei(`sprites/${f.gesicht}.png`), `${was}: echtes Gesicht nur für Rüthers, Moshe und Maita (sprites/${f.gesicht}.png)`);
    assert.equal(Math.min(...f.tag.map(e => minuten(e.von))), TAG0, `${was}: der Tag beginnt um 05:30 (erster Eintrag; „weg: true“ = nicht in der Welt)`);
    f.tag.forEach((e, i) => {
      const w = `${was} Eintrag ${i}`, v = minuten(e.von);
      assert.ok(v >= TAG0 && v < TAG1, `${w}: von ${e.von} liegt nicht im Urlaubstag`);
      assert.ok(e.weg || e.ort || e.runde?.length, `${w}: ort, runde oder weg nötig`);
      for (const o of e.runde || (e.ort ? [e.ort] : [])) { assert.ok(ORTE[o], `${w}: Ort ${o} gibt es nicht`); if (e.platz) assert.ok(ORTE[o].spots?.[e.platz]?.length, `${w}: Ort ${o} hat keine Plätze „${e.platz}“`); }
      bedingung(e.wenn, w, true);
      for (const x of arr(e.wenn)) assert.ok(!x || (!('zeit' in x) && !('phase' in x)), `${w}: im Tagesablauf regelt „von“ die Zeit, nicht zeit oder phase`);
    });
    assert.ok(f.tag.some(e => !e.wenn && minuten(e.von) === TAG0), `${was}: um 05:30 braucht es einen Eintrag ohne Bedingung (sonst hängt die Figur bei falschem Wetter in der Luft)`);
    if (f.rede) rede(f, was);
    if (/stefan/.test(f.id)) walk(f, (k, v, wo) => { if (typeof v === 'string') assert.ok(!GERUCH.test(v), `${wo}: Stefan redet nie über Viktors Geruch`); for (const s of arr(v)) if (typeof s === 'string') assert.ok(!GERUCH.test(s), `${wo}: Stefan redet nie über Viktors Geruch`); });
  }
  if (mein(REG.figuren).length) { // der Plan lässt sich bauen, jede Figur ist zu jeder vollen Stunde irgendwo oder bewusst weg
    const W = baue(KARTEN, ORTE);
    for (const fig of W.figs.filter(x => x.def.paket === id)) assert.ok(fig.plan.length && fig.plan[0].von === TAG0, `Figur ${fig.id}: Plan beginnt um 05:30`);
  }
  // Orte mit Funktion
  for (const [oid, o] of Object.entries(paket.orte || {})) {
    assert.ok(ORTE[oid], `Ort ${oid} steht nicht in js/ibiza/orte.gen.js`);
    if (Array.isArray(o.offen)) for (const z of o.offen) assert.ok(minuten(z[0]) < minuten(z[1]), `Ort ${oid}: Öffnungszeit ${z}`);
    for (const z of arr(o.zugang)) { bedingung(z.wenn, `Ort ${oid} Zugang`); assert.ok(z.sonst, `Ort ${oid}: Zugangsregel ohne Text (sonst)`); }
  }
  // Punkte: auffindbar, mit Folge
  for (const p of mein(REG.punkte)) {
    assert.ok(p.at || ORTE[p.ort], `Punkt ${p.id}: ort oder at nötig`);
    assert.ok(p.tun || p.rede, `Punkt ${p.id}: tun oder rede nötig`);
    if (p.rede) rede(p, `Punkt ${p.id}`);
    const O = ORTE[p.ort], G = gitter(KARTEN[p.karte || O?.map || 'out']);
    for (const a of p.at ? (Array.isArray(p.at[0]) ? p.at : [p.at]) : []) assert.ok(a[0] >= 0 && a[1] >= 0 && a[0] < G.w && a[1] < G.h, `Punkt ${p.id}: ${a} liegt nicht auf der Karte`);
  }
  // Karten: jeder Posten wirkt, die Karte ist irgendwo zu öffnen
  const ziele = verweise([...REG.pakete.values()]);
  for (const K of mein(REG.karten)) {
    assert.ok(K.name && K.posten.length, `Karte ${K.id}: Name und Posten`);
    if (K.ort) assert.ok(ORTE[K.ort], `Karte ${K.id}: Ort ${K.ort}`);
    for (const q of K.posten) { assert.ok(q.id?.startsWith(`${id}-`) && q.name, `Karte ${K.id}: Posten ${q.id} (Kennung beginnt mit ${id}-, Name)`); assert.ok(q.wirkung && (typeof q.wirkung === 'function' || Object.keys(q.wirkung).length), `Karte ${K.id}: Posten ${q.id} ohne Wirkung`); bedingung(q.wenn, `Posten ${q.id}`); }
    assert.equal(new Set(K.posten.map(q => q.id)).size, K.posten.length, `Karte ${K.id}: Posten doppelt`);
    assert.ok(ziele.some(r => r.art === 'karte' && r.id === K.id), `Karte ${K.id} lässt sich nirgends öffnen (tun: { karte })`);
  }
  // Dinge: zu bekommen; Kleidung sieht man
  for (const D of mein(REG.dinge)) {
    assert.ok(D.name, `Ding ${D.id}: Name`);
    if (D.platz) { assert.ok(PLAETZE_AN.includes(D.platz), `Ding ${D.id}: platz ${D.platz}`); assert.ok(HAT.includes(D.zeichne?.form) || D.zeichne?.bild, `Kleidung ${D.id}: zeichne { form | bild } nötig (man sieht sie an der Figur)`); bild(D.zeichne?.bild, `Kleidung ${D.id}`); }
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
    if (A.form === 'platz') assert.ok(ORTE[A.ort]?.spots?.[A.platz]?.length, `Aktivität ${A.id}: Ort ${A.ort} hat keine Plätze ${A.platz}`);
    else assert.ok(ziele.some(r => r.art === 'aktivitaet' && r.id === A.id), `Aktivität ${A.id} lässt sich nirgends starten (tun: { aktivitaet })`);
    if (A.form === 'weg') assert.ok(ORTE[A.ziel], `Aktivität ${A.id}: Ziel ${A.ziel}`);
  }
  // Weltuhr
  for (const t of Object.values(REG.themen).filter(x => x.paket === id)) assert.ok(t.name && minuten(t.von) >= TAG0, `Themenabend ${t.id}`);
  for (const E of mein(REG.ereignisse)) { assert.ok(E.name && E.dauer > 0, `Ereignis ${E.id}: Name und Dauer`); bedingung(E.wenn, `Ereignis ${E.id}`, true); }
  // Missionen
  for (const S of mein(REG.starts)) {
    assert.ok(S.name && EVENT_BY_ID[S.mission], `Startpunkt ${S.id}: Name und Mission ${S.mission} (quest.missions)`);
    assert.ok(S.figur || S.at || ORTE[S.ort], `Startpunkt ${S.id}: ort, at oder figur nötig`);
    bedingung(S.wenn, `Startpunkt ${S.id}`); wirkung(S.wirkung, `Startpunkt ${S.id}`);
  }
  // Spielstand und Online
  if (paket.clean) for (const mist of [undefined, null, 'x', 7, [], { a: { b: [1e99] } }]) { const c = paket.clean(mist); assert.doesNotThrow(() => JSON.stringify(c), `${id}.clean hält ${JSON.stringify(mist)} aus`); assert.deepEqual(paket.clean(JSON.parse(JSON.stringify(c))), c, `${id}.clean ist stabil`); }
  for (const [name, def] of Object.entries(paket.online?.kinds || {})) for (const mist of [null, 'x', {}, { p: 1 }]) assert.equal(def.clean(mist), null, `Online-Art ${name} lehnt ${JSON.stringify(mist)} ab`);
  // Der Stand hält das Paket aus, die Welt läuft mit ihm einen Urlaubstag durch
  assert.doesNotThrow(() => cleanStand({ pakete: { [id]: 'kaputt' }, tasche: 7, werte: null }));
  const T = testWelt();
  T.view('out', 60, 60);
  for (let i = 0; i < 40; i++) T.vor(30);
  assert.ok(Number.isFinite(T.welt.stand.werte.satt), `${id}: die Welt läuft einen Tag durch`);
  return kontext(T.welt.stand, lage(T.e.t));
}
// Nach dem Zusammenführen: Verweise zwischen den Paketen. Ein Verweis auf ein Paket, das noch Stub ist, zählt (noch) nicht.
export function pruefeNaehte() {
  const fehlt = [];
  for (const [id, p] of REG.pakete) for (const r of verweise(p)) { const ziel = r.art === 'ort' || r.art === 'ruether' ? null : paketVon(r.id); if (ziel && ziel !== id && !istStub(ziel) && !DA[r.art](r.id)) fehlt.push(`${id}${r.wo}: ${r.art} „${r.id}“ fehlt in ${ziel}`); }
  assert.deepEqual(fehlt, [], 'Verweise zwischen den Paketen');
}
