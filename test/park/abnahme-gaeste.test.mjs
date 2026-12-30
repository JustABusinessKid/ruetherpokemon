// Abnahme des Bereichs „Gäste, Essen, Shops, Hotels und Angebote“ (docs/park/STAND.md): was über mehrere Pakete geht, gemessen in der laufenden Welt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { park } from '../../js/park/simwelt.js';
import * as B from '../../js/park/besucher/bild.js';
import { HOCKER, terrasse } from '../../js/park/besucher/terrasse.js';
import { frisch, waehle, wahl, punkt, fertig, S } from './hotels-hilfe.mjs';
import { heute, schick } from '../../js/park/kueche/zettel.js';
import polar from '../../js/park/hotels/polar.js';
import { ZUSATZ_ORTE as ORTE } from '../../js/park/orte/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { REG } from '../../js/ibiza/kern.js';
import { BAHNEN } from '../../js/park/bahnen/plan.js';
import { PARK } from '../../js/park/daten.gen.js';
import { LOKALE } from '../../js/park/kueche/index.js';
import { kamerasVon, zustand } from '../../js/park/bild/bahnen.js';

const steh = (T, karte, x, y, zeit) => { T.v = T.view(karte, x, y, 3); T.welt.stelle({ zeit }); T.vor(1); T.vor(1); for (let i = 0; i < 60; i++) T.welt.takt(50); };
const drin = (T, name) => park(T.welt.kontext()).lies('gaeste').orte.find(o => o.name === name).drin;

test('Terrasse am Dampfkessel: 80 Hocker, den ganzen Tag sitzen so viele da, wie die Simulation zählt (bei Regen zwei Fünftel), sonst niemand', () => {
  assert.equal(HOCKER.flat().length, 80); const T = testWelt({ wetter: 'schoen' }), am = () => B.M.gruppen.filter(g => g.tisch), koepfe = () => am().reduce((n, g) => n + g.koepfe.length, 0);
  steh(T, 'park', 247, 315, '12:30'); const sim = drin(T, 'Der Dampfkessel'); assert.ok(sim >= 28 && Math.abs(koepfe() - Math.min(80, sim)) <= 12, `${koepfe()} am Tisch, Simulation ${sim}`);
  for (const g of am()) for (const k of g.koepfe) assert.ok(HOCKER.flat().some(([x, y]) => Math.hypot(x - k.sitz[0], y - k.sitz[1]) < 0.01), 'jeder auf einem eigenen Hocker'); assert.equal(new Set(am().flatMap(g => g.koepfe.map(k => k.sitz.join()))).size, koepfe());
  for (const wetter of ['schoen', 'regen']) { const S = testWelt({ wetter }); let leer = 0; for (let m = 600; m < 1320; m += 20) { // über den ganzen Tag: Wen die Simulation nicht zählt, der sitzt auch nicht da
    const zeit = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; S.v = S.view('park', 247, 315, 3); S.welt.stelle({ zeit }); S.vor(1); S.welt.takt(50); const zahl = Math.min(80, drin(S, 'Der Dampfkessel')) * (S.welt.kontext().l.wetter.regen ? 0.4 : 1), da = koepfe();
    if (!zahl) { leer++; assert.equal(da, 0, `${wetter} ${zeit}: ${da} am Tisch, Simulation 0`); } else assert.ok(Math.abs(da - zahl) <= 5, `${wetter} ${zeit}: ${da} am Tisch, ${zahl} erwartet`);
  } assert.ok(leer >= 6, `nach Parkschluss leer: ${leer}`); }
  steh(T, 'park', 247, 315, '12:30'); assert.ok(koepfe() > 20); for (let i = 0; i < 120; i++) { B.M.takt += 1400; terrasse(B.M, { frei: B.frei }, 0, false); } assert.equal(koepfe(), 0, 'zählt die Simulation keinen mehr, steht auch der letzte Tisch auf');
  steh(T, 'park', 247, 315, '23:30'); assert.equal(koepfe(), 0);
  const G = testWelt({ wetter: 'gewitter' }); steh(G, 'park', 247, 315, '15:30'); assert.ok(G.welt.kontext().l.wetter.gewitter, 'es gewittert'); assert.equal(koepfe(), 0);
});

test('Hotelgäste: morgens ist die Schornstein-Lounge besetzt, abends nach Parkschluss Kneipe, Hotelbar und Eisbar', () => {
  const T = testWelt({ wetter: 'schoen' }); let fruehstueck = 0; for (const zeit of ['07:30', '08:00', '08:30', '09:00']) { steh(T, 'park', 247, 315, zeit); fruehstueck = Math.max(fruehstueck, drin(T, 'Schornstein-Lounge')); } assert.ok(fruehstueck >= 28, `Frühstück ${fruehstueck}`);
  const abend = {}; for (const zeit of ['20:30', '21:00', '21:30']) { steh(T, 'park', 247, 315, zeit); for (const n of ['Hafenkneipe', 'Hotelbar im Hafenhotel', 'Eisbar']) abend[n] = Math.max(abend[n] ?? 0, drin(T, n)); }
  for (const n in abend) assert.ok(abend[n] >= 28, JSON.stringify(abend));
});

test('Butlerservice im Herz der Pyramide: Bad, Getränk auf den Zettel, Sakkos, Schuhe', () => {
  const T = frisch('18:00', ['park-u-herz-der-pyramide', 14, 9]), k = () => T.welt.kontext(), los = re => { T.welt.zu(); T.welt.sprich('hotels-butler'); waehle(T, re); };
  los(/trinken/); assert.deepEqual(heute(k()).posten.map(p => [p.n, p.e]), [['Cognac vom Butler', 14]]);
  los(/Feines/); assert.ok(schick(k()), 'alle fein'); T.welt.zu(); T.welt.sprich('hotels-butler'); assert.ok(!wahl(T).some(t => /Feines/.test(t)));
  los(/Schuhe/); T.vor(1); T.welt.zu(); T.welt.sprich('hotels-butler'); assert.ok(!wahl(T).some(t => /Schuhe/.test(t)), 'einmal am Tag');
  T.welt.zu(); punkt(T, 'hotels-butlerbad'); fertig(T, 'hotels-butlerbad'); assert.equal(S(T).einmal['hotels-butlerbad'], T.welt.lage.tag);
});

test('Polarforschungsstation: In jeder der 80 Kabinen und im Funkraum hört man Funk', () => {
  const zimmer = Object.keys(ORTE).filter(o => /^park-polarhotel-og\d\.zimmer-/.test(o)), ohne = zimmer.filter(o => !polar.orte[o]?.klang?.[0].musik); assert.equal(zimmer.length, 80); assert.deepEqual(ohne, []); assert.ok(polar.orte['park-polarhotel-og1.funkraum'].klang[0].musik.noten.some(n => n > 0));
});

test('Kassenhalle: zwei Kassen und der Gästeservice sind besetzt und nennen die Preise der Dokumente', () => {
  const T = testWelt({ wetter: 'schoen' }); steh(T, 'park-kassen', 5, 4, '10:00'); T.welt.sprich('besucher-kasse-1'); waehle(T, /kostet/); assert.equal(T.welt.blatt.text, 'Erwachsene 59 Euro, Kinder von drei bis elf 42, darunter frei. Familie 185. Jahreskarte 150. Premium Day 45 dazu, VIP 200. Parken 6.');
  for (const id of ['besucher-kasse-2', 'besucher-service']) { T.welt.zu(); T.welt.sprich(id); assert.ok(T.welt.blatt?.text.length > 10, id); }
});

test('Onride-Kameras: an jeder großen Achterbahn stehen zwei Masten neben der Strecke, und sie blitzen, wenn ein Zug vorbeifährt', () => {
  for (const x of ['dive', 'mlc', 'inka', 'familie', 'flug', 'eis']) { const l = kamerasVon(BAHNEN[x]); assert.equal(l.length, 2, x); assert.ok(l.every(q => Number.isFinite(q.x + q.y) && Math.hypot(q.zx, q.zy) > 0.99), x); }
  const b = BAHNEN.inka, p = ORTE[b.ein[0]].spots.einstieg[0], T = testWelt({ wetter: 'schoen', team: ['christian'] }); T.welt.stelle({ zeit: '13:00' }); T.v = T.view(b.halle, p[0], p[1], 1); T.vor(1); zustand().blitz.clear(); T.welt.starteAkt(`${b.id}-fahrt`);
  for (let i = 0; i < 900 && T.welt.akt; i++) { T.e.t += 250; T.welt.takt(250); for (const o of T.e.versetzt.splice(0)) T.v = T.view(o.karte, o.x, o.y, 1); } assert.deepEqual([...zustand().blitz.keys()].filter(q => q.startsWith('inka')), ['inka0', 'inka1']);
});

test('Informationspunkte: an allen vier gibt es Pflaster, Sonnencreme, Ladekabel und Ponchos umsonst, daneben passt jemand auf wartende Kinder auf', () => {
  const T = testWelt({ wetter: 'schoen' }); T.welt.stelle({ zeit: '12:30' });
  for (const [wo, karte] of [['ma', 'park-info-ma'], ['ds', 'park-info-ds'], ['po', 'park-info-po']]) {
    const o = Object.values(ORTE).find(o => o.map === karte).rect; T.view(karte, o[0] + 4, o[1] + 4, 3); T.vor(1); T.welt.zu(); T.welt.punkt(`besucher-gratis-${wo}`); assert.equal(T.welt.blatt.name, 'Kostenlos');
    for (const was of [/poncho/i, /Pflaster/, /Sonnencreme/, /Ladekabel/]) assert.ok(T.welt.blatt.wahl.some(w => was.test(w.text)), `${wo} ${was}`);
  }
  const vor = T.welt.kontext().s.geld; T.welt.waehle(0); const s = T.welt.kontext().s; assert.equal(s.tasche['besucher-poncho'], 5); assert.equal(s.geld, vor); T.welt.zu(); T.welt.punkt('besucher-gratis-po'); const w = T.welt.blatt.wahl.find(w => /poncho/i.test(w.text)); assert.ok(w.aus); assert.match(w.grund, /schon/);
  // Am Hafen liegt es nicht in vier Fächern: Frau Petersen gibt drei Dinge aus, Sönke das Kabel
  const da = re => assert.ok(T.welt.blatt.wahl.some(w => re.test(w.text) && !w.aus), `Hafen: ${re}`); T.v = T.view('park-info-ha', 5, 4, 3); T.vor(1); T.welt.zu(); T.welt.sprich('hafenstadt-petersen'); waehle(T, /Auskunft/); for (const was of [/poncho/i, /Pflaster/, /Sonnencreme/]) da(was);
  waehle(T, /Pflaster/); T.welt.zu(); T.welt.sprich('hafenstadt-soenke'); da(/Ladekabel/); waehle(T, /Ladekabel/); assert.equal(T.welt.kontext().s.geld, vor, 'kostet nichts');
  for (const [id, karte] of [['besucher-warten-ma', 'park-info-ma'], ['besucher-warten-po', 'park-info-po'], ['hafenstadt-gesa', 'park-info-ha-og1'], ['dschungel-juna', 'park-info-ds']]) { const f = REG.figuren.get(id); assert.ok(f.tag.some(t => t.ort && ORTE[t.ort].map === karte), id); T.welt.zu(); T.welt.sprich(id); assert.ok(T.welt.blatt?.text, id); }
});

test('Detailbuch D: Alle 17 Betriebe führen jede Ware ihrer Zeile, haben die Plätze des Dokuments und eine Küche mit Aufzug, Spüle, Kühlzelle und Müllschleuse', () => {
  const T = testWelt(); T.view(); T.welt.stelle({ zeit: '12:30' }); T.vor(1); const B = park(T.welt.kontext()).lies('betrieb'), Z = PARK.tabellen.detailbuch.find(t => /GASTRONOMIE/.test(t.ueber)).zeilen; assert.equal(Z.length, 17);
  const haus = l => (l.raum || ORTE[l.theke].map).replace(/-(og|ug)\d*$/, ''), stellen = (h, f) => Object.values(ORTE).filter(o => o.map === h || o.map.startsWith(`${h}-og`) || o.map.startsWith(`${h}-ug`)).flatMap(f);
  for (const [name] of Z) {
    const l = LOKALE.find(l => l.name.endsWith(name.replace(/^Die /, ''))); assert.ok(l, name); const waren = B.artikel.filter(a => a.betrieb === l.sim); assert.ok(waren.length, name);
    for (const a of waren) assert.ok(l.posten.some(p => p.artikel?.endsWith(a.id)), `${name}: ${a.name} steht nicht auf der Karte`);
    if (!l.raum && !l.theke) continue; // die Kohlen-Lore ist ein Grubenwagen
    for (const [was, f] of [['Aufzug', o => [...(o.spots?.aufzug || []), ...(o.spots?.geraet || []).filter(s => /aufzug/.test(s[2]))]], ['Kühlzelle', o => [...(o.spots?.kuehlzelle || []), ...(/kuehlzelle/i.test(o.name) || /Kühl/.test(o.name) ? [1] : [])]], ['Müllschleuse', o => [...(o.spots?.muellschleuse || []), ...['geraet', 'muell'].flatMap(w => o.spots?.[w] || []).filter(s => /schleuse/.test(s[2]))]], ['Spüle', o => (o.spots?.geraet || []).filter(s => /spuel/.test(s[2]))]]) if (!(was === 'Spüle' && l.id === 'eiskiosk' /* gibt nur Becher aus */)) assert.ok(stellen(haus(l), f).length, `${name}: ${was}`);
  }
  const sitze = h => stellen(h, o => o.spots?.sitz || []).length; assert.deepEqual([sitze('park-kesselhaus'), HOCKER.flat().length, sitze('park-schornstein-lounge'), ORTE['park-pyramide.tempelsaal'].spots.sitz.length, sitze('park-forschungsstation')], [200, 80, 60, 180, 160]);
});
test('Detailbuch E: Die vier Läden führen, was ihre Zeile nennt', () => {
  const SORTIMENT = { mechanikerladen: [/zahnrad/i, /Mini-Dampfmaschine/, /Weste|Schiebermütze/, /Emaillebecher/], schiffskammer: [/Dreimaster|Buddelschiff/, /mütze/, /Seekarte/], tempelwaechter: [/Tropenhelm|Expedition/, /Grabungsset|Papyrus/], arktisstation: [/Parka/, /Schneekugel/, /Polarlichtfoto/] };
  for (const [id, was] of Object.entries(SORTIMENT)) for (const w of was) assert.ok(REG.karten.get(`shops-${id}`).posten.some(p => w.test(p.name)), `${id} ${w}`);
});

test('Kinderwarteräume: Die Betreuung redet nur von Kindern, die gerade da sind, und aufpassen kann man nur auf jemanden', () => {
  const T = testWelt({ wetter: 'schoen' }), zahl = { frueh: 0, voll: 0 };
  for (const [id, karte] of [['besucher-warten-ma', 'park-info-ma'], ['besucher-warten-po', 'park-info-po'], ['hafenstadt-gesa', 'park-info-ha-og1']]) for (const zeit of ['08:50', '09:45', '12:30', '19:00', '19:40']) {
    const o = Object.values(ORTE).find(o => o.map === karte).rect; T.v = T.view(karte, o[0] + 4, o[1] + 4, 3); T.welt.zu(); T.welt.stelle({ zeit }); T.vor(1);
    const n = F.sichtbar(T.welt.figuren, T.welt.lage, karte, null, { n: 0 }).filter(q => q.fig.def.tags?.includes('kind')).length; T.welt.sprich(id); const B = T.welt.blatt, text = B.text, mit = B.wahl.some(w => /aufpassen|erzählen/.test(w.text)), wo = `${id} ${zeit}, ${n} Kinder: ${text}`;
    assert.equal(mit, n > 0, wo); if (n) zahl.voll++; else { zahl.frueh++; assert.match(text, /keiner da|Alle abgeholt/, wo); }
    if (karte !== 'park-info-ha-og1' && n) assert.equal(/^Eins /.test(text), n === 1, wo); assert.doesNotMatch(text, /seit elf/);
  }
  assert.ok(zahl.frueh >= 6 && zahl.voll >= 8, JSON.stringify(zahl));
  const vorn = REG.figuren.size && [...REG.figuren.values()].filter(f => /, Kinderwarteraum$/.test(f.name)).map(f => f.name.split(',')[0]), andere = [...REG.figuren.values()].filter(f => !/^(besucher|hafenstadt)-/.test(f.id)).map(f => f.name || '');
  for (const n of vorn.filter(n => n !== 'Gesa')) assert.ok(!andere.some(a => a.split(/[ ,]+/).includes(n)), `${n} gibt es zweimal`);
});
