// Paket „weltlauf“, Punkt 30: sieben Themenabende. Jeder wird angesagt, verändert Deko, Musik, Figuren und Karte, kennt passend und unpassend
// angezogen, hat eine eigene Station mit Folge und zieht bei Regen in die Halle um.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { THEMEN, THEMEN_PLAN } from '../../js/ibiza/weltlauf/themen.js';
import { welt } from './weltlauf-hilfe.mjs';

const abend = (T, t, zeit = '20:30') => { T.welt.stelle({ zeit: '18:20', tag: t.wt }); T.welt.takt(16); T.e.gesagt.length = 0; T.welt.stelle({ zeit: '18:35' }); const a = [...T.e.gesagt]; if (zeit) T.welt.stelle({ zeit }); T.vor(1); T.welt.takt(600); return a; };

test('Sieben Abende, je Wochentag einer: Ansage, Deko, Musik und Gäste sind jeden Abend andere', () => {
  assert.deepEqual(THEMEN.map(t => t.wt), K.WT); assert.deepEqual(THEMEN.map(t => K.REG.themen[t.wt].id), THEMEN.map(t => t.id));
  const musik = new Set(), gast = new Set();
  for (const t of THEMEN_PLAN) {
    const T = welt(); T.geh('out', 98.5, 85.5);
    const a = abend(T, t); assert.ok(a.some(x => x.includes(t.text)), `${t.id}: Ansage zum Abendessen ${a}`);
    assert.equal(T.welt.lage.thema, t.id); assert.equal(T.welt.hud().thema, t.name);
    const k = T.welt.kontext(), deko = [...K.REG.punkte.values()].filter(p => p.id.startsWith('weltlauf-deko-') && K.gilt(p.wenn, k));
    assert.ok(deko.length >= 10 && deko.every(p => p.id.includes(`-${t.kurz}-`)), `${t.id}: nur die eigene Deko (${deko.length})`);
    T.an('gavina'); T.welt.stelle({ zeit: '21:20' }); T.welt.takt(600); // nach der Show: vorher schweigt die Musik des Abends
    if (!T.welt.lage.ereignisse.includes('weltlauf-stromausfall')) { assert.ok(JSON.parse(T.welt.kulisse).musik.noten.length >= 12, t.id); musik.add(T.welt.kulisse); }
    const rico = T.wo('weltlauf-rico'), g = T.wo('weltlauf-themengast'), tanz = T.wo('weltlauf-tanzgast');
    assert.ok(rico[0].ort === 'gavina' && g.length === 10 && tanz.length === 10, `${t.id}: Rico, zehn Gäste, zehn Tänzer`);
    gast.add(g[0].p.e.als.hemd);
    for (const id of [t.stand, t.station]) { const q = K.REG.punkte.get(id); assert.ok(q && T.punkt(id)?.art === (id === t.stand ? 'karte' : 'rede'), `${id} lässt sich öffnen`); }
    for (const x of THEMEN_PLAN) if (x.id !== t.id) { T.welt.zu(); assert.equal(T.welt.punkt(x.stand), null, `${x.stand} gibt es heute nicht`); }
  }
  assert.ok(musik.size >= 6 && gast.size === 7);
});

test('Dresscode: wer passt, wird schneller bedient, bekommt Besonderes, einen Gutschein und Lob; Kleidung von zimmer zählt über Merkmale', () => {
  for (const t of THEMEN) {
    const T = welt(); T.an('gavina'); abend(T, t);
    assert.ok(!T.aktiv('weltlauf-passend')); if (['weiss', 'gala'].includes(t.kurz)) assert.ok(T.aktiv('weltlauf-unpassend'), 'an strengen Abenden fällt man auf');
    const warte = () => K.warteMs(K.REG.karten.get(`weltlauf-karte-${t.kurz}`), T.welt.kontext());
    T.sprich('weltlauf-rico'); T.waehle(/Passt mein Aufzug/); assert.equal(T.welt.blatt.text, t.tadel);
    const w0 = warte(), gesperrt = K.karte(`weltlauf-karte-${t.kurz}`, T.welt.kontext()).posten.filter(p => p.grund === 'Nur für passend Angezogene.').length;
    assert.equal(gesperrt, 1);
    T.welt.stelle({ gib: { [t.ding]: 1 } }); T.welt.benutze(t.ding); T.welt.takt(16);
    assert.ok(T.aktiv('weltlauf-passend') && warte() < w0, `${t.id} mit ${t.ding}`);
    assert.equal(K.karte(`weltlauf-karte-${t.kurz}`, T.welt.kontext()).posten.filter(p => p.grund === 'Nur für passend Angezogene.').length, 0);
    T.sprich('weltlauf-rico'); T.waehle(/Passt mein Aufzug/); assert.ok(T.welt.blatt.text === t.lob && T.s().tasche['weltlauf-gutschein'] === 1);
    T.sprich('weltlauf-rico'); T.waehle(/Passt mein Aufzug/); assert.equal(T.s().tasche['weltlauf-gutschein'], 1, 'ein Gutschein je Abend');
  }
});

test('Jede Verkleidung bekommt man am Abend selbst (Rico oder Station)', () => {
  const hole = { weiss: /Leihhemd/, piraten: /Hut falten/, gala: /Leihfliege/, neunziger: /Neonbrille/, karibik: /Blumenkette/ };
  for (const t of THEMEN) if (hole[t.kurz]) { const T = welt(); T.an('gavina'); abend(T, t); T.welt.stelle({ gib: { dosenbier: 1 } }); T.sprich('weltlauf-rico'); T.waehle(hole[t.kurz]); assert.ok(K.traegt(T.s(), t.ding), t.ding); }
  const T = welt(); T.an('gavina'); abend(T, THEMEN[1]); T.w = 0.01; T.punkt('weltlauf-station-spanisch'); T.waehle(/Mitklatschen/); assert.ok(K.traegt(T.s(), 'weltlauf-rose'));
});

test('Stationen: Foto, Schatz, Trinkspruch, Karaoke, Polonaise, Limbo hinterlassen Ruf, Dinge, Momente und am nächsten Tag ein Echo', () => {
  const T = welt(); T.an('gavina'); T.w = 0.01;
  const M = () => T.s().alben['weltlauf-momente'] || {};
  abend(T, THEMEN[0]); T.punkt('weltlauf-station-weiss'); T.waehle(/Gruppenfoto/); assert.ok(M()['weltlauf-m-weiss'] != null && T.welt.effekte.some(e => e.art === 'blitzt'));
  T.punkt('weltlauf-stand-weiss'); T.welt.bestelle('weltlauf-rotwein'); T.welt.takt(40_000); T.welt.takt(16); assert.ok(T.aktiv('weltlauf-fleck'), 'Rotwein auf Weiß');
  abend(T, THEMEN[2]); assert.equal(T.punkt('weltlauf-schatz'), null, 'ohne Karte kein Kreuz'); T.punkt('weltlauf-station-piraten'); const wo = T.welt.blatt.text; T.waehle(/Suchen/);
  const s0 = T.e.sats; T.punkt('weltlauf-schatz'); assert.ok(T.e.sats === s0 + 800 && T.s().tasche['weltlauf-dublone'] === 3 && /„.+“/.test(wo));
  abend(T, THEMEN[3]); T.punkt('weltlauf-station-gala'); const kr = T.s().ruf.kraemer || 0; T.waehle(/Trinkspruch/); assert.equal(T.s().ruf.kraemer, kr + 2);
  abend(T, THEMEN[4]); T.punkt('weltlauf-station-neunziger'); const en = T.s().ruf.englaender || 0; T.waehle(/Handtuch auf Liege/); assert.equal(T.s().ruf.englaender, en + 2);
  abend(T, THEMEN[5]); T.punkt('weltlauf-station-schlager'); T.waehle(/Einreihen/); assert.equal(T.welt.akt.id, 'weltlauf-polonaise'); assert.ok(T.wo('weltlauf-polonaise').length === 8, 'acht ziehen mit');
  for (const u of T.v.st.units) { u.x = 52.5; u.y = 95.5; } T.welt.takt(300); T.welt.takt(300); assert.ok(!T.welt.akt && K.traegt(T.s(), 'weltlauf-glitzerhut'));
  T.an('gavina'); abend(T, THEMEN[6]); T.punkt('weltlauf-station-karibik'); T.waehle(/Drunter/); T.waehle(/Weiter/); T.waehle(/Alles oder nichts/); assert.ok(T.s().tasche['weltlauf-limbopokal'] === 1 && M()['weltlauf-m-limbo'] != null);
  T.morgen(); T.welt.stelle({ zeit: '10:40', wetter: 'schoen' }); T.welt.takt(16); assert.ok(T.buch(/Limbo-König eingeschlafen/) && T.s().flags['weltlauf-g-limbo']);
  assert.match(T.sprich('weltlauf-rico').text, /Limbo-König von gestern/);
  const U = welt(); U.an('gavina'); U.w = 0.6; abend(U, THEMEN[6]); U.punkt('weltlauf-station-karibik'); U.waehle(/Drunter/); U.waehle(/Weiter/); U.welt.takt(16); assert.ok(U.aktiv('weltlauf-ruecken')); U.morgen(); assert.ok(U.buch(/Rücken vom Limbo/));
});

test('Themenabend-Karte: alle Spezialitäten sind zu bekommen, jede wirkt anders', () => {
  const T = welt(); T.an('gavina'); T.w = 0.99;
  for (const t of THEMEN_PLAN) { abend(T, t); T.welt.stelle({ gib: { [t.ding]: 1, 'weltlauf-gutschein': 2 } }); T.welt.benutze(t.ding); T.welt.takt(16); for (const p of K.REG.karten.get(t.karte).posten) { const v = JSON.stringify(T.s().werte); T.punkt(t.stand); T.welt.bestelle(p.id); T.welt.takt(40_000); assert.ok(T.s().alben['weltlauf-spezial']?.[p.id] != null && JSON.stringify(T.s().werte) !== v, p.id); } }
  assert.ok(T.s().lohn['weltlauf-spezial:0'], 'Belohnung ab sieben');
});

test('Bei Regen zieht der Abend in die Salinas-Halle um: Stand, Station, Gäste, Musik', () => {
  const T = welt({ wetter: 'regen' }); T.geh('lobby-palace', 12, 15);
  for (const t of THEMEN_PLAN) {
    abend(T, t); assert.equal(T.punkt(`${t.stand}-innen`)?.art, 'karte'); assert.equal(T.punkt(`${t.station}-innen`)?.art, 'rede'); T.welt.zu();
    assert.ok(T.wo('weltlauf-rico')[0].karte === 'lobby-palace' && T.wo('weltlauf-tanzgast').every(p => p.karte === 'lobby-palace'), t.id);
  }
  T.geh('lobby-palace', 13, 11.5); T.welt.takt(600); assert.ok(T.welt.lage.ereignisse.includes('weltlauf-stromausfall') || JSON.parse(T.welt.kulisse).musik);
});

test('Rico kündigt mittags an, was abends kommt; das Attest von Dr. Ferrer lässt er gelten', () => {
  const T = welt(); T.an('pool-palace'); T.welt.stelle({ zeit: '10:45', tag: 'mi' }); T.welt.takt(16);
  if (!T.welt.lage.ereignisse.includes('weltlauf-streik')) assert.match(T.sprich('weltlauf-rico').text, /Heute Abend ab halb sieben: Piratenabend/);
  abend(T, THEMEN[2]); T.an('gavina'); T.welt.stelle({ gib: { 'weltlauf-attest': 1 }, werte: { 'weltlauf-trubel': 60 } }); T.sprich('weltlauf-rico'); T.waehle(/Attest/); assert.ok(T.s().werte['weltlauf-trubel'] < 35);
});
