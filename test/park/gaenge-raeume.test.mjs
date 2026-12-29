// Servicegänge: jeder Raum tut etwas (Befehl an die Simulation und seine Folge), Zutritt, Streifen, offene Türen, Leute, Plan-Ebenen, Röntgenblick. Drei Lagen: ohne Simulation, mit, mit Störung
import test from 'node:test';
import assert from 'node:assert/strict';
import { gang, ohneSim, R, park } from './gaenge-hilfe.mjs';
import { KARTEN, ORTE, fakeG } from './hilfe.mjs';
import { REG, wirke, nimm } from '../../js/ibiza/kern.js';
import G from '../../js/park/gaenge/index.js';
import { clean, lies, torGrund, fach } from '../../js/park/gaenge/stand.js';
import { TORE } from '../../js/park/gaenge/netz.js';

const zu = (T, p) => { T.welt.zu(); T.welt.punkt(p); assert.equal(T.welt.blatt?.art, 'rede', p); return T.welt.blatt; };
const befehl = (T, m, b) => { const a = park(T.k()).befehl(m, b); assert.ok(a.ok, JSON.stringify(a)); return a; };
const lage = (T, m) => lies(T.k(), m);

test('Jeder Punkt lässt sich öffnen und liest seine Werte; ohne Simulation steht da, dass nichts kommt, und nichts wirft', () => {
  const lauf = T => { const r = {}; for (const p of G.punkte) { T.welt.zu(); if (p.wenn) continue; T.welt.punkt(p.id); const b = T.welt.blatt; assert.ok(b, `${p.id} öffnet nichts`); r[p.id] = b.text || ''; if (b.art === 'rede') { assert.ok(b.text && !/undefined|NaN|null/.test(b.text), `${p.id}: ${b.text}`); for (const w of b.wahl || []) assert.ok(w.text && !/undefined|NaN/.test(w.text), `${p.id}: ${w.text}`); } } return r; };
  const mit = lauf(gang()), ohne = ohneSim(() => lauf(gang())); let schwarz = 0; for (const [id, t] of Object.entries(ohne)) if (/schwarz/.test(t)) { schwarz++; assert.ok(!/schwarz/.test(mit[id]), `${id} liest nichts`); } assert.ok(schwarz >= 18, `${schwarz} lesen die Simulation`);
});

test('Serverraum: Das Zweitsystem übernimmt auf Befehl und gibt zurück; Löschgas schließt die Tür-Tafel und vier Brandtore', () => {
  const T = gang(); zu(T, 'gaenge-server'); T.wahl('Zweitsystem'); assert.ok(lage(T, 'netze').daten.uebernahmeIn > 0 || lage(T, 'netze').daten.aktiv === 'zweit' || (T.vor(1), lage(T, 'netze').daten.uebernahmeIn > 0)); for (let i = 0; i < 12; i++) T.vor(1);
  assert.equal(lage(T, 'netze').daten.aktiv, 'zweit'); zu(T, 'gaenge-server'); assert.match(T.welt.blatt.text, /Zweitsystem führt/); T.wahl('Zurück auf'); for (let i = 0; i < 12; i++) T.vor(1); assert.equal(lage(T, 'netze').daten.aktiv, 'park');
  befehl(T, 'netze', { art: 'stoerung', was: 'serverbrand' }); T.vor(1); assert.ok(lage(T, 'netze').daten.gesperrt > 0); zu(T, 'gaenge-server'); assert.match(T.welt.blatt.text, /Löschgas im Raum/); assert.equal(TORE.filter(t => torGrund(T.k(), t.nr) === 'Löschgas im Serverraum').length, 4);
});

test('Kälte: Fällt Anlage A aus, steht es da; die Reparatur ist ein Auftrag im Rechenkern', () => {
  const T = gang(); wirke({ flag: { 'sim-modus': 'simulation' } }, T.k()); T.vor(1); befehl(T, 'netze', { art: 'stoerung', was: 'anlage', anlage: 'kaelte-a' }); T.vor(1); zu(T, 'gaenge-kaelte-a'); assert.match(T.welt.blatt.text, /ausgefallen/); T.wahl('Anlage A reparieren'); assert.ok(lage(T, 'netze').anlagen['kaelte-a'].auftrag || lage(T, 'netze').wartung.offen.length, 'Auftrag'); zu(T, 'gaenge-kaelte-a'); assert.ok(!T.welt.blatt.wahl.some(w => /Anlage A reparieren/.test(w.text)), 'nicht zweimal');
});

test('Wasser: Rohrbruch, Ventile zu, Reparatur; die Laborprobe geht einmal am Tag und kostet zehn Minuten', () => {
  const T = gang(); wirke({ flag: { 'sim-modus': 'simulation' } }, T.k()); T.vor(1); befehl(T, 'netze', { art: 'stoerung', was: 'rohrbruch', netz: 'wasser' }); T.vor(1); const s = lage(T, 'netze').wartung.schaeden.find(x => x.netz === 'wasser'); assert.ok(s, 'es gibt einen Schaden'); zu(T, 'gaenge-messwerte'); assert.match(T.welt.blatt.text, /Rohrbruch/); T.wahl('Ventile zu'); T.vor(1); assert.ok(lage(T, 'netze').wartung.schaeden.find(x => x.kante === s.kante).dicht); zu(T, 'gaenge-messwerte'); T.wahl('Reparatur beauftragen'); assert.ok(lage(T, 'netze').wartung.schaeden.find(x => x.kante === s.kante).auftrag);
  const U = gang('10:00', 176, 241); zu(U, 'gaenge-probe'); U.wahl('Probe ziehen'); const m = U.k().l.min; for (let i = 0; i < 200 && U.s().einmal['gaenge-probe'] == null; i++) U.sek(0.1, 100); assert.equal(U.s().einmal['gaenge-probe'], U.k().l.tag); assert.ok(U.k().l.min - m >= 9);
  zu(U, 'gaenge-probe'); assert.ok(U.welt.blatt.wahl[0].aus || U.welt.blatt.wahl[0].sperre || U.welt.blatt.wahl[0].zu, JSON.stringify(U.welt.blatt.wahl[0]));
});

test('Bahnwerkstatt: Der Wagen mit dem meisten Verschleiß hängt oben, die Wartung landet bei den Bahnen', () => {
  const T = gang(); zu(T, 'gaenge-hebebuehne'); const name = T.welt.blatt.text.match(/„([^“]+)“/)[1], b = Object.values(lage(T, 'bahnen').fahrgeschaefte); assert.equal(name, b.reduce((x, y) => (y.sensoren.verschleiss > x.sensoren.verschleiss ? y : x)).name); T.wahl('Wartung heute Nacht'); assert.match(T.welt.blatt?.text || T.e.gesagt.join(), /Wartung|Nacht/);
});

test('Lager: Bestellen legt eine Bestellung an, der gerufene Transporter kommt den Gang herunter', () => {
  const T = gang(); const vor = lage(T, 'betrieb').bestellungen.length; zu(T, 'gaenge-lager-tk'); const w = T.welt.blatt.wahl.find(x => /bestellen/.test(x.text)); if (w) { T.wahl('Was knapp ist'); assert.ok(lage(T, 'betrieb').bestellungen.length > vor); }
  T.welt.sprich('gaenge-lager'); if (T.welt.blatt.wahl.some(x => /Alles Knappe/.test(x.text))) { T.wahl('Alles Knappe'); assert.ok(lage(T, 'betrieb').bestellungen.length > vor); } T.welt.zu(); zu(T, 'gaenge-teillager-polar'); T.wahl('Transporter'); assert.equal(R.V.ruf, 'ware'); T.welt.zu(); T.sek(20); assert.equal(R.V.ruf, null); assert.ok(R.V.autos.some(a => a.klasse === 'ware'));
});

test('Zutritt: Ohne Generalschlüssel öffnet keine der 27 Türen; wer ohne ihn unten erwischt wird, steht danach oben', () => {
  const T = gang('10:00', 373, 366), hin = Object.values(KARTEN.park.legend).filter(L => /^park-gaenge/.test(L.enter || '')).map(L => L.enter); assert.equal(hin.length, 27); for (const h of hin.filter(x => !/186,|204,|319,|395,3/.test(x))) assert.notEqual(T.welt.darfDurch(h, { nochmal() {} }), false, h);
  nimm(T.s(), 'generalschluessel', 1); for (const h of hin) assert.equal(T.welt.darfDurch(h, { nochmal() {} }), false, h);
  const f = REG.figuren.get('gaenge-streife-betrieb'); assert.ok(f && REG.figuren.get('gaenge-streife-betrieb-nacht')); const o = ORTE['park-gaenge.kreuzung-b1'].rect; T.v = T.view('park-gaenge', o[0] + 2, o[1] + 2, 1); for (let i = 0; i < 1500 && T.welt.blatt?.name !== 'Streife' && !/Servicegang/.test(T.welt.blatt?.text || ''); i++) T.sek(0.1, 100);
  assert.match(T.welt.blatt?.text || '', /Ohne Karte/); T.wahl('Schon gut'); assert.equal(T.e.versetzt.at(-1).karte, 'park');
});

test('Buch und offene Türen: Durchgänge stehen mit Uhrzeit in der Zentrale; eine offene Tür zeigt sich an ihr und lässt sich zudrücken', () => {
  const T = gang(); G.on.ort(T.k(), 'park-gaenge.zugang-verwaltung'); G.on.ort(T.k(), 'park-gaenge.kart-depot'); assert.equal(T.fach().log.length, 1); zu(T, 'gaenge-leser'); T.wahl('Buch'); assert.match(T.welt.blatt.text, /10:0\d Verwaltung/);
  const p = G.punkte.find(q => q.id === 'gaenge-tuer-verwaltung'), S = lage(T, 'sicherheit'), k = T.k(); assert.equal(p.wenn(k), S.technik.tuerenOffen.includes('Verwaltung')); S.technik.tuerenOffen.push('Verwaltung'); if (p.wenn(k)) { wirke(p.tun.wirkung, k); assert.equal(p.wenn(k), false); }
});

test('Leute: Tag und Nacht ist jeder Platz mit Personal besetzt, jeder redet; die Kaffeemaschine kostet nichts', () => {
  for (const zeit of ['10:00', '23:00']) { const T = gang(zeit, 253, 196); for (const id of ['gaenge-it', 'gaenge-kaelte', 'gaenge-labor', 'gaenge-lager', 'gaenge-kostuem', 'gaenge-fuhrpark']) { T.welt.zu(); T.welt.sprich(zeit === '23:00' ? `${id}-nacht` : id); assert.ok(T.welt.blatt?.text?.length > 20, `${id} ${zeit}`); } }
  const T = gang(), sats = T.e.sats; T.welt.oeffneKarte('gaenge-kaffee'); T.welt.bestelle('gaenge-kaffee-schwarz'); T.sek(1); assert.equal(T.e.sats, sats);
});

test('Kostüm und Weste: Jeder bekommt eins, ausgezogen hängt es wieder da', () => {
  const T = gang(); zu(T, 'gaenge-stange-hafen'); T.wahl('Anziehen'); assert.ok(T.s().tasche['gaenge-kostuem-hafen'] >= 3); assert.ok(JSON.stringify(T.s().alben['gaenge-kostueme']).includes('gaenge-kostuem-hafen')); zu(T, 'gaenge-stange-hafen'); T.wahl('Ausziehen'); assert.ok(!T.s().tasche['gaenge-kostuem-hafen']);
});

test('Plan-Ebenen: sieben Ebenen mit Linien; ein Rohrbruch steht als Punkt; ohne Schlüssel keine, ohne Simulation nur die aus dem Plan', () => {
  const T = gang(), E = G.planEbenen('park', T.k()); assert.deepEqual(E.map(e => e.name), ['Gänge', 'Strom', 'Wasser', 'Wärme', 'Daten', 'Sicherheit', 'Rettung']); for (const e of E) assert.ok((e.linien.length || e.name === 'Sicherheit') && e.punkte.length + e.linien.length > 3, e.name); for (const e of E) for (const l of e.linien) for (const p of l) assert.ok(p.every(Number.isFinite), e.name);
  const vor = E[2].punkte.length; befehl(T, 'netze', { art: 'stoerung', was: 'rohrbruch', netz: 'wasser' }); T.vor(1); assert.ok(G.planEbenen('park', T.k())[2].punkte.length > vor); assert.deepEqual(G.planEbenen('out', T.k()), []);
  ohneSim(() => assert.deepEqual(G.planEbenen('park', gang().k()).map(e => e.name), ['Gänge', 'Sicherheit', 'Rettung'])); nimm(T.s(), 'generalschluessel', 1); assert.deepEqual(G.planEbenen('park', T.k()), []);
});

test('Röntgenblick: Wer einmal unten war, hat oben den Knopf; er schaltet um, die Schicht malt Gänge, Rohre und Verkehr', () => {
  const T = gang('10:00', 367, 368, 1, 'park'); assert.ok(!T.welt.knoepfe().some(k => k.id === 'gaenge-roentgen')); fach(T.s()).unten = true; T.welt.knopf('gaenge-roentgen'); assert.ok(T.s().flags['eigentuemer-roentgen']); T.sek(3);
  const male = () => { const g = fakeG(), view = { x0: 355, y0: 350, x1: 380, y1: 380 }; const S = G.schichten.find(s => s.id === 'gaenge-roentgen'); let n = 0; const p = new Proxy(g, { get: (o, k) => (k === 'stroke' || k === 'fillRect' ? (...a) => { n++; return o[k]?.(...a); } : o[k]), set: (o, k, v) => { o[k] = v; return true; } }); S.kronen(p, { L: T.k().l, t: 1000, view, TILE: 32, s: T.s(), u: T.v.u, v: T.v, karte: 'park' }); return n; };
  const an = male(); assert.ok(an > 40, `${an} Striche`); T.welt.zu(); T.welt.knopf('gaenge-roentgen'); assert.ok(!T.s().flags['eigentuemer-roentgen']); assert.equal(male(), 0);
});

test('Spielstand: Müll wird aufgeräumt, zweimal Aufräumen ändert nichts', () => {
  const c = clean({ log: [{ wo: 'X', tag: 3, min: 5 }, null, 7], tore: { 3: 5, 4: 'x' }, akku: { a: { p: 400, ab: -1 }, b: 3 }, rempler: 'x', sperre: 1, schnell: NaN, zu: [1] }); assert.deepEqual(clean(JSON.parse(JSON.stringify(c))), c); assert.equal(c.log.length, 1); assert.equal(c.schnell, 0); assert.deepEqual(clean(null), clean(undefined));
});
