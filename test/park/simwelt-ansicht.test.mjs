// Park-Welt: Was die Welt von der Simulation zeigt (js/park/simwelt.js, „Was die Welt zeigt“), je Funktion gegen die echte Lage der Rechenkerne geprüft.
import test from 'node:test';
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { testWelt, ORTE as WELT_ORTE, PROBE } from './hilfe.mjs';
import { PARK } from '../../js/park/daten.gen.js';
import { park, parkuhr, gaeste, dichte, schlange, offen, personal, stoerfaelle, licht, setSimulation } from '../../js/park/simwelt.js';

const BAHNEN = ['dive', 'mlc', 'inka', 'familie', 'schweber', 'flug', 'eis', 'turm', 'rafting', 'grotte', 'rundfahrt', 'grabkammern', 'wildwasser', 'nordlicht'].map(x => `bahnen-${x}`); // docs/park/welt.md, „Feste Kennungen“
const um = (zeit, tag) => { const T = testWelt({ wetter: 'schoen' }); T.view(undefined, undefined, undefined, 3); T.welt.stelle({ zeit, ...(tag && { tag }) }); T.vor(1); const k = () => T.welt.kontext(); return { T, k, S: () => park(k()), weiter: n => { for (let i = 0; i < n; i++) T.vor(1); } }; };
const inFeldern = o => ['park', 'park-gaenge'].includes(o.karte) && o.x >= 0 && o.x < 560 && o.y >= 0 && o.y < 560, summe = (l, f) => l.reduce((n, x) => n + f(x), 0);
const mittag = um('14:00');

test('parkuhr: dieselbe Uhr wie oben in der Leiste, mit Öffnung aus der Leitung', () => {
  const { T, k, S } = mittag, u = parkuhr(k()), L = S().lies('leitung');
  assert.deepEqual([u.zeit, u.wochentag, u.auf, u.zu, u.offen, u.hinkt], [T.welt.lage.zeit, T.welt.lage.wt, L.oeffnung.von, L.oeffnung.bis, true, 0]); assert.equal(u.tag, L.tag);
  const n = um('23:30'); assert.equal(parkuhr(n.k()).offen, false); n.weiter(60); assert.deepEqual([parkuhr(n.k()).zeit, parkuhr(n.k()).tag], [n.T.welt.lage.zeit, n.S().lies('leitung').tag]);
});

test('gaeste und dichte: im Bild steht, was gezählt ist', () => {
  const { k, S } = mittag, G = S().lies('gaeste'), voll = G.abschnitte.filter(a => a.art === 'platz').sort((a, b) => b.personen - a.personen)[0], P = PARK.orte[{ Kesselplatz: 'kesselplatz', Dorfplatz: 'dorfplatz', Tempelplatz: 'tempelplatz', Hansaplatz: 'hansaplatz' }[voll.name]], B = P && gaeste(k(), (P.rect[0] + P.rect[2]) / 2, (P.rect[1] + P.rect[3]) / 2, 20);
  if (P) { assert.ok(B.personen > 0 && B.figuren.length > 0 && B.dichte > 0); for (const f of B.figuren) assert.ok(f.personen > 0 && f.feld.length === 2 && ['geht', 'steht', 'steht an', 'schaut', 'steht am Stand', 'wartet am Einlass', 'räumt'].includes(f.tut)); }
  assert.deepEqual(gaeste(k(), 5, 5, 3).figuren, [], 'am Rand der Karte ist niemand');
  for (const w of ['maschinen', 'hafen', 'dschungel', 'polar']) assert.deepEqual([dichte(k(), w).personen, dichte(k(), `park.${w}`).dichte], [G.bereiche[w].personen, G.bereiche[w].dichte]);
  assert.equal(dichte(k(), 'park.kesselplatz').personen, G.abschnitte.find(a => a.name === 'Kesselplatz').personen);
  assert.equal(dichte(k(), 'park.weg-schlackengasse').dichte, G.wege[1].dichte); assert.equal(dichte(k(), 'park.weg-schlackengasse-3').dichte, G.wege[1].dichte, 'ein Stück zeigt seinen Weg');
  assert.deepEqual([dichte(k(), 'park.weg-seitengasse-reich-der-maschinen-2').personen, G.wege[6].name], [G.wege[6].personen, 'Seitengasse Reich der Maschinen'], 'gleiche Namen durchgezählt wie auf der Karte');
  const K = G.orte.find(o => o.name === 'Kesselhaus'); assert.deepEqual(dichte(k(), 'park-kesselhaus-og1'), { personen: K.drin, wartend: K.schlange, frei: K.frei });
  assert.equal(dichte(k(), 'park-pyramide').personen, summe(G.orte.filter(o => ['Pyramide: Grabkammern', 'Pyramide: Wildwasserbahn', 'Tempelsaal', 'Tempelbar', 'Der Tempelwächter'].includes(o.name)), o => o.drin)); assert.equal(dichte(k(), 'park.wolke'), null);
});

test('schlange: Länge und Wartezeit je Fahrgeschäft und Theke', () => {
  const { k, S } = mittag, G = S().lies('gaeste'), F = Object.values(S().lies('bahnen').fahrgeschaefte), namen = new Set();
  for (const b of BAHNEN) { const s = schlange(k(), b); assert.ok(s, b); const o = G.orte.find(x => x.typ === 'fahrt' && !namen.has(x.name) && x.schlange === s.wartende && x.wartezeit === s.minuten && x.proStunde === s.proStunde && isDeepStrictEqual(schlange(k(), x.name), s) /* zwei Bahnen können gleich lang anstehen */); assert.ok(o, b); namen.add(o.name); assert.ok(F.some(f => f.name === o.name)); assert.deepEqual(schlange(k(), o.name), s); }
  assert.equal(namen.size, 14); assert.equal(schlange(k(), 'park-eiskiosk').wartende, G.orte.find(o => o.name === 'Eiskiosk am Leuchtturm').schlange); assert.equal(schlange(k(), 'park-pyramide'), null, 'dort stehen mehrere'); assert.equal(schlange(k(), 'park-kesselhaus'), null, 'dort gibt es Tische'); assert.equal(schlange(k(), 'park.heli'), null);
});

test('offen: Tore, Bahnen und Betriebe, mit einem Grund, den der Spieler versteht', () => {
  const { k, S } = mittag, F = S().lies('bahnen').fahrgeschaefte;
  for (const [id, b] of [['bahn-mlc', 'bahnen-mlc'], ['leuchtturm', 'bahnen-turm'], ['nordlicht', 'bahnen-nordlicht']]) assert.equal(offen(k(), b).offen, F[id].status === 'offen', b);
  S().lies('sicherheit').tore.forEach((t, i) => assert.equal(offen(k(), `park.${['tor', 'tor-hafen', 'tor-schlucht', 'tor-dschungel', 'tor-eis', 'tor-kohle'][i]}`).offen, !t.zu));
  assert.deepEqual(offen(k(), 'park-kesselhaus'), { offen: true, grund: '' }); assert.deepEqual(offen(k(), 'park-mechanikerladen'), { offen: true, grund: '' }); assert.equal(offen(k(), 'park-pyramide.tempelsaal').offen, S().lies('gaeste').orte.find(o => o.name === 'Tempelsaal').offen); assert.equal(offen(k(), 'park.heli'), null);
  const T = um('14:00'); assert.ok(T.S().befehl('bahnen', { art: 'schliessen', bahn: 'Volldampf' }).ok); assert.ok(T.S().befehl('sicherheit', { art: 'tor', tor: 1, zu: true }).ok, 'Tor zu'); T.weiter(3);
  assert.equal(offen(T.k(), 'bahnen-mlc').offen, false); assert.ok(offen(T.k(), 'bahnen-mlc').grund.endsWith('.')); assert.deepEqual(offen(T.k(), 'park.tor-hafen'), { offen: false, grund: 'Das Tor ist zu.' });
  const N = um('23:30'); assert.equal(offen(N.k(), 'park-kesselhaus').grund, 'Geöffnet von 11:00 bis 22:00 Uhr.'); assert.equal(offen(N.k(), 'bahnen-dive').offen, false);
});

test('personal: jeder im Dienst einmal, mit seinem Platz auf der Karte', () => {
  const { k, S } = mittag, l = personal(k()), B = S().lies('betrieb'); assert.equal(new Set(l.map(p => p.id)).size, l.length); assert.ok(l.length > 300); for (const p of l) assert.ok(inFeldern(p.ort), JSON.stringify(p));
  assert.equal(personal(k()), l, 'in derselben Minute wird nicht neu gerechnet');
  for (const [wo, st] of [['park-kesselhaus', 'kesselhaus'], ['bahnen-mlc', 'volldampf'], ['kajuete', 'kajuete']]) { const da = personal(k(), wo).filter(p => p.station === st && p.status === 'dienst'); assert.ok(da.length > 0 && da.length <= B.stationen[st].ist, `${wo}: ${da.length} von ${B.stationen[st].ist}`); }
  const { rect } = PARK.orte.kesselhaus, p = personal(k(), 'park-kesselhaus').find(x => x.status === 'dienst').ort; assert.ok(p.karte === 'park' && p.x >= rect[0] - 3 && p.x <= rect[2] + 3 && p.y >= rect[1] - 3 && p.y <= rect[3] + 3, 'wer dort Dienst hat, steht dort');
  assert.ok(l.some(x => x.ort.karte === 'park-gaenge'), 'unten arbeitet auch jemand');
});

test('stoerfaelle: jeder der neun mit Ort, Schritt und dem Ereignis des Pakets sicherheit', () => {
  const EREIGNISSE = { kind: 'kind', bahn: 'stillstand', medizin: 'notfall', gewitter: 'gewitter', strom: 'stromausfall', rohrbruch: 'rohrbruch', kaelte: 'kaelte', gasse: 'gedraenge', raeumung: 'rauchmelder' /* bis es Rot wird, sieht nur einer nach */ }, unten = new Set();
  for (const [art, name] of Object.entries(EREIGNISSE)) {
    const T = um('13:00'); assert.ok(T.S().befehl('sicherheit', { art: 'ausloesen', ablauf: art }).ok, art); T.weiter(2);
    const f = stoerfaelle(T.k()).find(x => x.ereignis === `sicherheit-${name}`), a = T.S().lies('sicherheit').ablaeufe.find(x => x.art === art); assert.ok(f, art);
    assert.deepEqual([f.id, f.text, f.schritt, f.nr, f.von, f.rest], [a.id, a.text, a.schritt, a.schrittNr, a.schritte, a.restMin]); assert.ok(inFeldern(f.ort) && inFeldern(f.bei) && f.nr >= 1 && f.nr <= f.von && f.text, art);
    for (const [o, q] of [[f.ort, a.ort], [f.bei, a.schrittOrt]]) assert.deepEqual([Math.round(o.x * 1.28), Math.round(o.y * 1.28), o.name], [q.x, q.y, q.name], `${art}: dieselbe Stelle in Feldern zu 1,28 m`);
    if (f.ort.karte === 'park-gaenge') unten.add(art);
    if (art === 'strom') { assert.deepEqual([licht(T.k(), 'park-kesselhaus').strom, licht(T.k(), 'park-kesselhaus').licht], [false, 'notlicht']); assert.equal(licht(T.k(), 'park-gaenge.sicherheitszentrale').strom, true, 'die Zentrale hängt am Notstrom'); assert.equal(offen(T.k(), 'park-kesselhaus').grund, 'Kein Strom.'); }
  }
  assert.deepEqual([...unten].sort(), ['gewitter', 'kaelte', 'rohrbruch', 'strom']);
  // Spielt ein Schritt woanders als der Störfall (Stromausfall: Zentrale, zugeschaltet wird in der Energiezentrale), sagt bei, wo
  const T = um('13:00'); T.S().befehl('sicherheit', { art: 'ausloesen', ablauf: 'strom' }); let f = null; for (let i = 0; i < 40 && !f; i++) { T.weiter(1); f = stoerfaelle(T.k()).find(x => x.bei.name !== x.ort.name); }
  const a = T.S().lies('sicherheit').ablaeufe.find(x => x.id === f?.id); assert.ok(a, 'ein Schritt spielt woanders'); assert.deepEqual([f.bei.karte, Math.round(f.bei.x * 1.28), Math.round(f.bei.y * 1.28), f.bei.name], ['park', a.schrittOrt.x, a.schrittOrt.y, a.schrittOrt.name]); assert.ok(Math.hypot(f.bei.x - f.ort.x, f.bei.y - f.ort.y) > 20);
});

test('licht: jeder Raum, jedes Haus, jeder Platz hängt am Netz; draußen brennt es nur im Dunkeln', () => {
  const { k, S } = mittag, V = S().lies('netze').verbraucher; assert.deepEqual(licht(k(), 'park-kesselhaus'), { strom: V.kesselhaus.strom, licht: 'an' }); assert.deepEqual(licht(k(), 'hafen'), { strom: true, licht: 'aus' });
  const A = um('19:00'); for (const w of ['eingang', 'maschinen', 'hafen', 'dschungel', 'polar', 'betrieb', 'park.hansaplatz']) assert.equal(licht(A.k(), w).licht, 'an', w);
  for (const o of Object.keys(PARK.orte)) assert.ok(licht(k(), `park.${o}`), o);
  if (!PROBE) for (const o of Object.keys(WELT_ORTE)) if (/^park-(?!lounge|wc)/.test(o)) assert.ok(licht(k(), o), o);
});

test('Ohne Simulation und vor dem ersten Takt: null und leere Listen, kein Fehler', () => {
  setSimulation(null);
  try { const k = testWelt().welt.kontext(); assert.deepEqual([parkuhr(k), gaeste(k, 1, 1), dichte(k, 'hafen'), schlange(k, 'bahnen-mlc'), offen(k, 'park.tor'), personal(k), stoerfaelle(k), licht(k, 'hafen')], [null, null, null, null, null, [], [], null]); } finally { setSimulation(); }
});
