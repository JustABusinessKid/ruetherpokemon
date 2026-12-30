// Servicegänge: jeder Raum tut etwas (Befehl an die Simulation und seine Folge), Zutritt, Streifen, offene Türen, Leute, Plan-Ebenen, Röntgenblick. Drei Lagen: ohne Simulation, mit, mit Störung
import test from 'node:test';
import assert from 'node:assert/strict';
import { gang, ohneSim, R, park } from './gaenge-hilfe.mjs';
import { KARTEN, ORTE, fakeG } from './hilfe.mjs';
import { REG, wirke, nimm, hhmm } from '../../js/ibiza/kern.js';
import G from '../../js/park/gaenge/index.js';
import B from '../../js/park/betriebshof/index.js';
import { FAHRER } from '../../js/park/gaenge/kart.js';
import { clean, buche, protokollVon, lies, torGrund, fach, stelleVon } from '../../js/park/gaenge/stand.js';
import { TORE } from '../../js/park/gaenge/netz.js';
import { akteVon, schirm } from '../../js/park/gaenge/raeume.js';
import * as Fig from '../../js/ibiza/figuren.js';

const zu = (T, p) => { T.welt.zu(); T.welt.punkt(p); assert.equal(T.welt.blatt?.art, 'rede', p); return T.welt.blatt; };
const befehl = (T, m, b) => { const a = park(T.k()).befehl(m, b); assert.ok(a.ok, JSON.stringify(a)); return a; };
const lage = (T, m) => lies(T.k(), m);

test('Jeder Punkt lässt sich öffnen und liest seine Werte; ohne Simulation steht da, dass nichts kommt, und nichts wirft', () => {
  const lauf = T => { const r = {}; for (const p of G.punkte) { T.welt.zu(); if (p.wenn) continue; T.welt.punkt(p.id); const b = T.welt.blatt; assert.ok(b, `${p.id} öffnet nichts`); r[p.id] = b.text || ''; if (b.art === 'rede') { assert.ok(b.text && !/undefined|NaN|null/.test(b.text), `${p.id}: ${b.text}`); for (const w of b.wahl || []) assert.ok(w.text && !/undefined|NaN/.test(w.text), `${p.id}: ${w.text}`); } } return r; };
  const mit = lauf(gang()), ohne = ohneSim(() => lauf(gang())); let schwarz = 0; for (const [id, t] of Object.entries(ohne)) if (/schwarz/.test(t)) { schwarz++; assert.ok(!/schwarz/.test(mit[id]), `${id} liest nichts`); } assert.ok(schwarz >= 18, `${schwarz} lesen die Simulation`);
});

test('Texte in jeder Lage: Kein Leitungsstück steht als Zahlenreihe da, eins ist nie viele, keine Auswahl steht doppelt', () => {
  const alles = T => { const t = []; for (const f of [...G.figuren, ...B.figuren, ...G.punkte, ...B.punkte]) for (const e of f.rede || []) { const k = T.k(); if (typeof f.wenn === 'function' && !f.wenn(k)) continue; if (e.wenn && typeof e.wenn === 'function' && !e.wenn(k)) continue; for (const s of [e.sagt].flat()) t.push([f.id, typeof s === 'function' ? s(k) : s]); const w = (e.wahl || []).filter(o => typeof o.wenn !== 'function' || o.wenn(k)).map(o => (typeof o.text === 'function' ? o.text(k) : o.text)); assert.equal(new Set(w).size, w.length, `${f.id}: ${w}`); for (const s of w) t.push([f.id, s]); } return t; };
  const pruef = T => { for (const [id, t] of alles(T)) { assert.ok(!/\d+\/\d+-\d+/.test(t), `${id}: ${t}`); assert.ok(!/(^|[^\d.,])1 (Lieferungen|Tagen|Betriebe|Entscheidungen|Sachen|Krankmeldungen|Artikel gehen|Wartungen|Minuten)\b/.test(t), `${id}: ${t}`); } };
  const T = gang('09:00'); T.s().flags['sim-modus'] = 'simulation'; T.vor(1); for (let i = 0; i < 12; i++) { pruef(T); T.vor(240); }
  for (const netz of ['wasser', 'trinkwasser', 'waerme', 'kaelte']) befehl(T, 'netze', { art: 'stoerung', was: 'rohrbruch', netz }); for (const netz of ['strom', 'daten']) befehl(T, 'netze', { art: 'stoerung', was: 'schnitt', netz }); T.vor(1); pruef(T); ohneSim(() => pruef(gang()));
});

test('Namen: Kein Mensch in Gängen und Betriebshof heißt wie ein anderer im Park, auch kein Fahrer', () => {
  const wer = new Map(); for (const f of REG.figuren.values()) if (/^(Herr|Frau) /.test(f.name || '')) wer.set(f.name, [...(wer.get(f.name) || []), f.id]); const unsere = l => l.some(id => /^(gaenge|betriebshof)-/.test(id));
  assert.deepEqual([...wer].filter(([, l]) => l.length > 1 && unsere(l)), []); assert.equal(new Set(FAHRER).size, FAHRER.length); for (const n of FAHRER) { assert.ok(!wer.has(n), n); assert.ok(![...wer.keys()].some(m => m.split(' ').at(-1) === n.split(' ').at(-1)), `Nachname ${n}`); }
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
  const T = gang(); wirke({ flag: { 'sim-modus': 'simulation' } }, T.k()); T.vor(1); befehl(T, 'netze', { art: 'stoerung', was: 'rohrbruch', netz: 'wasser' }); T.vor(1); const s = lage(T, 'netze').wartung.schaeden.find(x => x.netz === 'wasser'); assert.ok(s, 'es gibt einen Schaden'); zu(T, 'gaenge-messwerte'); assert.match(T.welt.blatt.text, /Rohrbruch/); assert.ok(!/grünen Bereich/.test(T.welt.blatt.text), T.welt.blatt.text); const wo = stelleVon(s.kante); assert.ok(T.welt.blatt.text.includes(wo.name) && ORTE[wo.id].name === wo.name, 'der Gang steht dabei'); T.wahl('Hingehen'); assert.equal(T.welt.blatt?.art, 'reise', JSON.stringify(T.welt.blatt)); T.welt.reiseAus(); zu(T, 'gaenge-messwerte'); assert.match(T.welt.blatt.text, /Da ist ein Leck/); T.wahl('Ventile zu'); assert.match(T.welt.blatt.text, /Ventile an Gang .* geschlossen/); assert.ok(!/\d+\/\d+-|Da ist ein Leck/.test(T.welt.blatt.text), T.welt.blatt.text); T.vor(1); assert.ok(lage(T, 'netze').wartung.schaeden.find(x => x.kante === s.kante).dicht); zu(T, 'gaenge-messwerte'); T.wahl('Reparatur beauftragen'); assert.ok(lage(T, 'netze').wartung.schaeden.find(x => x.kante === s.kante).auftrag);
  const U = gang('10:00', 176, 241); zu(U, 'gaenge-probe'); U.wahl('Probe ziehen'); const m = U.k().l.min; for (let i = 0; i < 200 && U.s().einmal['gaenge-probe'] == null; i++) U.sek(0.1, 100); assert.equal(U.s().einmal['gaenge-probe'], U.k().l.tag); assert.ok(U.k().l.min - m >= 9);
  zu(U, 'gaenge-probe'); assert.ok(U.welt.blatt.wahl[0].aus || U.welt.blatt.wahl[0].sperre || U.welt.blatt.wahl[0].zu, JSON.stringify(U.welt.blatt.wahl[0]));
});

test('Bahnwerkstatt: Der Wagen mit dem meisten Verschleiß hängt oben, die Wartung landet bei den Bahnen', () => {
  const T = gang(); zu(T, 'gaenge-hebebuehne'); const name = T.welt.blatt.text.match(/„([^“]+)“/)[1], b = Object.values(lage(T, 'bahnen').fahrgeschaefte); assert.equal(name, b.reduce((x, y) => (y.sensoren.verschleiss > x.sensoren.verschleiss ? y : x)).name); T.wahl('Wartung heute Nacht'); assert.match(T.welt.blatt?.text || T.e.gesagt.join(), /Wartung|Nacht/);
});

test('Lager: Was abends knapp ist, lässt sich am Regal und bei der Annahme bestellen; danach ist nichts mehr offen. Der gerufene Transporter kommt den Gang herunter', () => {
  const abend = () => { const T = gang(); T.s().flags['sim-modus'] = 'simulation'; for (let i = 0; i < 12; i++) T.vor(60); T.welt.zu(); assert.ok(lage(T, 'betrieb').vorschlaege.length > 5, 'abends fehlt Frisches'); return T; }; // in der Simulation bestellt nur der Parkleiter
  const T = abend(), vor = lage(T, 'betrieb').bestellungen.length; zu(T, 'gaenge-lager-kuehl'); T.wahl('Was knapp ist'); assert.ok(lage(T, 'betrieb').bestellungen.length > vor + 5); zu(T, 'gaenge-lager-kuehl'); assert.ok(!T.welt.blatt.wahl.some(w => /Was knapp ist/.test(w.text)), 'zweimal bestellt keiner'); assert.match(T.welt.blatt.text, /Angemeldet für die nächste Nacht: \d+ Lieferungen/);
  const U = abend(), n = lage(U, 'betrieb').bestellungen.length; U.welt.sprich('gaenge-lager-nacht'); assert.match(U.welt.blatt.text, /gehen zur Neige/); U.wahl('Alles Knappe'); assert.ok(lage(U, 'betrieb').bestellungen.length > n + 5); assert.equal(lage(U, 'betrieb').vorschlaege.length, 0);
  U.welt.zu(); zu(U, 'gaenge-teillager-polar'); U.wahl('Transporter'); assert.equal(R.V.ruf, 'ware'); U.welt.zu(); U.sek(20); assert.equal(R.V.ruf, null); assert.ok(R.V.autos.some(a => a.klasse === 'ware'));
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

test('Kostüm und Weste: Jeder bekommt eins, ausgezogen hängt es wieder da; das Tagebuch behauptet keinen Tag', () => {
  const T = gang(); zu(T, 'gaenge-stange-hafen'); T.wahl('Anziehen'); assert.ok(T.s().tasche['gaenge-kostuem-hafen'] >= 3); assert.ok(JSON.stringify(T.s().alben['gaenge-kostueme']).includes('gaenge-kostuem-hafen')); zu(T, 'gaenge-stange-hafen'); T.wahl('Ausziehen'); assert.ok(!T.s().tasche['gaenge-kostuem-hafen']); assert.ok(!/an einem Tag/.test(JSON.stringify(G.sammlungen['gaenge-kostueme'])));
  T.welt.zu(); T.welt.sprich('gaenge-fuhrpark'); assert.equal(T.welt.blatt.wahl.filter(w => /weste/i.test(w.text)).length, 1, 'eine Weste, eine Frage');
});

test('Plan-Ebenen: sieben Ebenen mit Linien; ein Rohrbruch steht als Punkt; ohne Schlüssel keine, ohne Simulation nur die aus dem Plan', () => {
  const T = gang(), E = G.planEbenen('park', T.k()); assert.deepEqual(E.map(e => e.name), ['Gänge', 'Strom', 'Wasser', 'Wärme', 'Daten', 'Sicherheit', 'Rettung']); for (const e of E) assert.ok((e.linien.length || e.name === 'Sicherheit') && e.punkte.length + e.linien.length > 3, e.name); for (const e of E) for (const l of e.linien) for (const p of l) assert.ok(p.every(Number.isFinite), e.name);
  const vor = E[2].punkte.length; befehl(T, 'netze', { art: 'stoerung', was: 'rohrbruch', netz: 'wasser' }); T.vor(1); const F = G.planEbenen('park', T.k()), rot = F.at(-1); assert.ok(F[2].punkte.length > vor); assert.equal(rot.name, 'Schaden (1)'); assert.equal(rot.punkte.length, 1); assert.ok(rot.linien[0].flat().every(Number.isFinite)); assert.equal(F.length, 8); assert.deepEqual(G.planEbenen('out', T.k()), []);
  ohneSim(() => assert.deepEqual(G.planEbenen('park', gang().k()).map(e => e.name), ['Gänge', 'Sicherheit', 'Rettung'])); nimm(T.s(), 'generalschluessel', 1); assert.deepEqual(G.planEbenen('park', T.k()), []);
});

test('Röntgenblick: Liegt unter dem Bild kein Gang, zeigt er Richtung und Meter zum nächsten', async () => {
  const { wegweiser } = await import('../../js/park/bild/gaenge.js'), um = (x, y) => ({ x0: x - 6.5, x1: x + 6.5, y0: y - 12, y1: y + 12 });
  const w = wegweiser(um(265.5, 363.5), { x: 265.5, y: 363.5 }); assert.ok(w && w.m > 8 && w.m < 90, JSON.stringify(w)); assert.equal(wegweiser(um(367, 368), { x: 367, y: 368 }), null);
});
test('Röntgenblick: Wer einmal unten war, hat oben den Knopf; er schaltet um, die Schicht malt Gänge, Rohre und Verkehr', () => {
  const T = gang('10:00', 367, 368, 1, 'park'); assert.ok(!T.welt.knoepfe().some(k => k.id === 'gaenge-roentgen')); fach(T.s()).unten = true; T.welt.knopf('gaenge-roentgen'); assert.ok(T.s().flags['eigentuemer-roentgen']); T.sek(3);
  const male = () => { const g = fakeG(), view = { x0: 355, y0: 350, x1: 380, y1: 380 }; const S = G.schichten.find(s => s.id === 'gaenge-roentgen'); let n = 0; const p = new Proxy(g, { get: (o, k) => (k === 'stroke' || k === 'fillRect' ? (...a) => { n++; return o[k]?.(...a); } : o[k]), set: (o, k, v) => { o[k] = v; return true; } }); S.kronen(p, { L: T.k().l, t: 1000, view, TILE: 32, s: T.s(), u: T.v.u, v: T.v, karte: 'park' }); return n; };
  const an = male(); assert.ok(an > 40, `${an} Striche`); T.welt.zu(); T.welt.knopf('gaenge-roentgen'); assert.ok(!T.s().flags['eigentuemer-roentgen']); assert.equal(male(), 0);
});

test('Spielstand: Müll wird aufgeräumt, zweimal Aufräumen ändert nichts', () => {
  const c = clean({ log: [{ wo: 'X', tag: 3, min: 5 }, null, 7], tore: { 3: 5, 4: 'x' }, akku: { a: { p: 400, ab: -1 }, b: 3 }, rempler: 'x', sperre: 1, schnell: NaN, zu: [1] }); assert.deepEqual(clean(JSON.parse(JSON.stringify(c))), c); assert.equal(c.log.length, 1); assert.equal(c.schnell, 0); assert.deepEqual(clean(null), clean(undefined));
});

test('Defekter Leser: Das Ticket ist in derselben Minute da, die Technik kommt, die Zentrale weiß es, abwischen hilft; Hand statt Karte ist freiwillig', async () => {
  const L = await import('../../js/park/gaenge/leser.js'), F = await import('../../js/ibiza/figuren.js'), T = gang('08:00'), d = L.heute(T.welt.lage), um = m => { T.welt.stelle({ zeit: hhmm(m) }); T.sek(0.3); };
  assert.equal(L.stand(T.k()), null); um(d.ab + 1); assert.equal(L.stand(T.k()), 'offen'); assert.match(L.zeile(T.k()), new RegExp(`${d.name}.*${d.ticket}`)); const p = L.punkte.find(q => q.wenn(T.k())); assert.equal(p.ort, d.id);
  T.v = T.view('park-gaenge', d.x, d.y + 2, 1); um(d.ab + 12); const f = F.figur(T.welt.figuren, 'gaenge-leser-technik'); assert.equal(L.stand(T.k()), 'technik'); assert.ok(f.lokal && Math.hypot(f.lokal.p.x - d.x, f.lokal.p.y - d.y) < 1.6, 'sie steht davor'); assert.equal(T.welt.figuren.N.G['park-gaenge'].frei(f.lokal.p.x, f.lokal.p.y), true, 'auf freiem Boden');
  zu(T, p.id); T.wahl('Mit dem Ärmel'); assert.equal(L.stand(T.k()), 'fertig'); T.sek(0.3); assert.equal(f.lokal, null); assert.match(L.zeile(T.k()), /erledigt/); assert.ok(L.heute({ tag: 1 }).ticket !== L.heute({ tag: 2 }).ticket);
  zu(T, 'gaenge-leser'); T.wahl('Hand statt'); G.on.ort(T.k(), 'park-gaenge.zugang-verwaltung'); assert.match(T.fach().log.at(-1).wer, /^Hand/);
});

test('6:45 Uhr: Aus jedem Teillager holen zwei Leute die Ware für die Küchen, gehen zum Aufzug und zurück; um halb acht ist Ruhe', () => {
  const T = gang('06:55'), F0 = T.welt.figuren, l = F0.figs.filter(f => f.id.startsWith('gaenge-kueche-')); assert.equal(l.length, 8); const wege = new Map(l.map(f => [f.id, []]));
  const steht = () => { for (const f of l) { const p = Fig.stand(F0, f, T.welt.lage, { n: 0 }); if (p) wege.get(f.id).push([p.x, p.y]); } }; for (let i = 0; i < 28; i++) { steht(); T.sek(5, 250); }
  for (const [id, w] of wege) { const weit = Math.max(...w.map(p => Math.hypot(p[0] - w[0][0], p[1] - w[0][1]))); assert.ok(w.length > 15 && weit > 6, `${id}: ${w.length} mal da, ${weit.toFixed(0)} Felder unterwegs`); }
  T.welt.stelle({ zeit: '07:40' }); T.sek(0.2); assert.ok(l.every(f => !Fig.stand(F0, f, T.welt.lage, { n: 0 })));
});

test('Prüfbuch: Alle dreißig Anlagen lassen sich aufschlagen, auch Fahrgeschäfte und Notstrom', () => {
  const T = gang(), alle = Object.values(lage(T, 'netze').anlagen).map(a => a.name), gesehen = new Set(); assert.equal(alle.length, 30); zu(T, 'gaenge-kaeltebuch'); T.wahl('Akte aufschlagen'); const erste = T.welt.blatt.wahl[0].text;
  for (let s = 1; s <= 6; s++) { assert.match(T.welt.blatt.text, new RegExp(`Seite ${s} von 6`)); const n = T.welt.blatt.wahl.length - 2; for (let i = 0; i < n; i++) { const name = T.welt.blatt.wahl[i].text; T.welt.waehle(i); assert.ok(T.welt.blatt.text.startsWith(`${name}. Verschleiß`), T.welt.blatt.text); gesehen.add(name); if (!T.welt.blatt.wahl.some(w => /Weiterblättern/.test(w.text))) T.welt.waehle(0); } T.wahl('Weiterblättern'); }
  assert.deepEqual([...gesehen].sort(), [...alle].sort()); assert.equal(T.welt.blatt.wahl[0].text, erste, 'nach der letzten Seite wieder die erste');
});
test('Protokoll: Dreißig Türen an einem Tag bleiben alle stehen, nach neunzig Tagen ist jede weg, auch ohne neuen Durchgang', () => {
  const T = gang(), s = T.s(), am = tag => ({ tag, min: 600 }); for (let i = 0; i < 30; i++) buche(s, { tag: 3, min: 600 + i }, `Tür ${i}`); assert.equal(fach(s).log.length, 30); assert.equal(clean(JSON.parse(JSON.stringify(fach(s)))).log.length, 30, 'auch nach dem Laden');
  buche(s, am(50), 'Verwaltung'); assert.equal(fach(s).log.length, 31); assert.equal(protokollVon(s, am(92)).length, 31); assert.equal(protokollVon(s, am(93)).length, 1); assert.equal(protokollVon(s, am(140)).length, 0);
});
test('Leser: An allen 27 Zugängen kann einer ausfallen, auch an den vier Fahrzeugliften; davor ist Platz für Technik und Familie', async () => {
  const L = await import('../../js/park/gaenge/leser.js'), T = gang(), Net = T.welt.figuren.N.G['park-gaenge'], dran = new Map(); assert.equal(L.punkte.length, 27); assert.equal(new Set(L.punkte.map(p => p.id)).size, 27);
  for (let tag = 0; tag < 2000; tag++) { const d = L.heute({ tag }); dran.set(d.id, d); } assert.equal(dran.size, 27); assert.equal([...dran.keys()].filter(id => id.includes('.lift-')).length, 4);
  for (const d of dran.values()) { const p = L.punkte.find(q => q.ort === d.id); assert.ok(p.at ? Net.frei(...p.at) && Math.hypot(p.at[0] + 0.5 - d.x, p.at[1] + 0.5 - d.y) < 0.1 : ORTE[d.id].spots[p.platz]?.[0], d.id); const q = L.davor(d, Net); assert.ok(Net.frei(...q) && Math.hypot(q[0] - d.x, q[1] - d.y) > 0.8, `${d.id}: Frau Orlowski steht in der Wand oder auf dem Leser`); }
  assert.ok(!/achthundert/.test(JSON.stringify(L.protokoll)));
});

test('Prüfbuch: Jede Anlage hat eine Akte; eine beauftragte Wartung steht danach mit Uhrzeit darin', () => {
  const T = gang(); zu(T, 'gaenge-kaeltebuch'); T.wahl('Akte aufschlagen'); const name = T.welt.blatt.wahl[0].text; T.welt.waehle(0); assert.match(T.welt.blatt.text, new RegExp(`${name.slice(0, 8)}.*Verschleiß \\d+ %`));
  const id = lage(T, 'netze').wartung.plan.find(a => a.name === name).anlage; park(T.k()).befehl('netze', { art: 'wartung', anlage: id }); for (let i = 0; i < 200 && !/(Heute|Gestern) \d+:\d+: /.test(akteVon(T.k(), id)); i++) T.vor(2); assert.match(akteVon(T.k(), id), /(Heute|Gestern) \d+:\d+: \S+/);
});

test('Wasseraufbereitung: Der Schirm an der Wand zeigt pH, Chlor, Druck und Pegel aus der Simulation', () => {
  const T = gang('12:00'), w = lage(T, 'netze').wasserwerte, l = [], c = { s: T.welt.kontext().s, L: T.welt.lage, view: { x0: 168, y0: 230, x1: 184, y1: 250 } }; schirm.boden({ fillRect() {}, fillText: t => l.push(t) }, c);
  assert.deepEqual(l.filter((_, i) => i % 2 === 0), ['pH', 'Chlor', 'Druck', 'Pegel']); assert.equal(l[1], w.ph.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
});
