// Park-Welt, Paket „kueche“: siebzehn Lokale, Eigentümerzettel, Lager, Vorbestellung und die Türen, an denen einer steht (Tempelsaal, Tempelbar, Eisbar, Dach, Séparée)
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, kleide, KARTEN, ORTE } from './hilfe.mjs';
import { REG, hhmm, karte, bestelle, serviere, zugang, stellen, wirke, aktivVon, gilt, cleanStand } from '../../js/ibiza/kern.js';
import { gitter, naheFrei } from '../../js/ibiza/figuren.js';
import { heute, summe, kommentar, zeilen, cleanZettel } from '../../js/park/kueche/zettel.js';
import { bestand } from '../../js/park/kueche/bau.js';
import { losung } from '../../js/park/kueche/lokale/dschungel.js';
import { amTisch, tisch, bestelle as vorbestellen } from '../../js/park/kueche/vor.js';
import { LOKALE as HAEUSER } from '../../js/park/kueche/index.js';
import { simulation } from '../../js/park/sim/index.js';
import { park, setSimulation } from '../../js/park/simwelt.js';

const LOKALE = REG.pakete.get('kueche').sammlungen[0].eintraege.map(e => e.id.replace('kueche-st-', 'kueche-'));
const isst = (T, id, posten) => { const k = T.welt.kontext(), r = serviere(id, posten, k); assert.ok(r.ok, `${id}/${posten}: ${r.grund}`); return k; };
const zeit = (T, z) => T.welt.stelle({ zeit: z });
const waehl = (T, text) => { const b = T.welt.blatt, i = b.wahl.findIndex(w => w.text.includes(text)); assert.ok(i >= 0, `„${text}“ in: ${b.wahl.map(w => w.text).join(' | ')}`); T.welt.waehle(i); return T.welt.blatt; };

test('Siebzehn Lokale: je mindestens sechs Posten, jeder wirkt anders, überall gibt es etwas Vollwertiges ohne Fleisch und Fisch', () => {
  assert.equal(LOKALE.length, 17);
  for (const id of LOKALE) {
    const K = REG.karten.get(id); assert.ok(K.posten.length >= 6, `${id}: ${K.posten.length} Posten`); assert.ok(K.zettel && K.nurEuro, id);
    assert.equal(new Set(K.posten.map(p => JSON.stringify(p.wirkung))).size, K.posten.length, `${id}: zwei Posten wirken gleich`);
    for (const p of K.posten) { assert.ok(p.euro > 0 && p.sagt && p.text && p.drin, `${id}/${p.id}: Preis, Text, Allergene, Satz danach`); assert.ok(Object.keys(p.wirkung).length >= 2, p.id); }
    if (!['kueche-eisbar', 'kueche-tempelbar', 'kueche-eiskiosk'].includes(id)) assert.ok(K.posten.some(p => p.veg && p.wirkung.satt >= 12), `${id}: kein sättigendes Gericht ohne Fleisch und Fisch`);
    assert.ok([...REG.figuren.values()].some(f => f.tags?.includes(`kueche-d-${id.slice(7)}`)), `${id}: niemand bedient`);
  }
});

test('Jede Stelle, an der man bestellt, abholt oder in den Topf sieht, liegt neben einem Feld, das man von der Tür aus erreicht', () => {
  const feld = new Map(), erreicht = karte => { if (feld.has(karte)) return feld.get(karte); const G = gitter(KARTEN[karte]), gate = KARTEN[karte].layouts[0].gate, a = naheFrei(G, ...gate), da = new Set([a.join()]), q = [a]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + dx, y + dy]; if (!da.has(n.join()) && G.frei(...n)) { da.add(n.join()); q.push(n); } } } feld.set(karte, da); return da; };
  const weit = [];
  for (const p of REG.punkte.values()) if (p.paket === 'kueche') {
    const s = p.at || stellen(p.ort, p.platz, p.was)[p.i ?? 0], karte = p.karte || ORTE[p.ort].map, da = erreicht(karte); let d = 99;
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (da.has([Math.floor(s[0]) + x, Math.floor(s[1]) + y].join())) d = Math.min(d, Math.hypot(x, y));
    if (d > 2.3) weit.push(`${p.id} (${karte} ${s.slice(0, 2)}): ${d.toFixed(1)}`);
  }
  assert.deepEqual(weit, []);
});

test('Bezahlt wird nie am Tisch: Alles steht auf dem Eigentümerzettel, je Kopf, und Christian sagt etwas dazu', () => {
  const T = testWelt({ sats: 5000 }); zeit(T, '12:30'); T.view();
  let k = isst(T, 'kueche-kesselhaus', 'kueche-kh-burger');
  assert.equal(T.e.sats, 5000); const n = k.team.length; assert.equal(summe(k), 13 * n);
  isst(T, 'kueche-kesselhaus', 'kueche-kh-burger'); isst(T, 'kueche-kohlenlore', 'kueche-kl-brikett'); k = T.welt.kontext();
  assert.equal(summe(k), 30 * n); assert.equal(heute(k).posten.length, 2, 'Gleiches wird eine Zeile'); assert.match(zeilen(k)[0], new RegExp(`${2 * n} × Kesselburger \\(Kesselhaus\\)`));
  assert.ok(k.s.tasche['kueche-zettel'], 'der Zettel liegt in der Tasche'); assert.ok(kommentar(k).length > 20);
  T.welt.tasche(); T.welt.benutze('kueche-zettel'); assert.match(T.welt.blatt.text ?? T.welt.blatt.knoten.sagt, /Kesselburger/); T.welt.zu();
  zeit(T, '21:50'); T.vor(2); assert.equal(T.welt.blatt?.name, 'Frau Quittek');
  waehl(T, 'Christian unterschreibt'); k = T.welt.kontext(); assert.equal(k.s.flags['kueche-zettel-summe'], 30 * n); assert.ok(k.s.buch.some(e => /Eigentümerzettel unterschrieben/.test(e.text)));
  T.welt.zu(); T.vor(5); assert.equal(T.welt.blatt, null, 'einmal am Abend');
  T.vor(12 * 60); k = T.welt.kontext(); assert.equal(summe(k), 0); assert.equal(k.s.pakete.kueche.tage.at(-1).summe, 30 * n);
  assert.deepEqual(cleanZettel(JSON.parse(JSON.stringify(k.s.pakete.kueche))), cleanZettel(cleanZettel(k.s.pakete.kueche))); assert.ok(cleanStand(JSON.parse(JSON.stringify(k.s))).pakete.kueche.tage.length === 1);
});

test('Öffnungszeiten, Lager und Störung kommen aus der Simulation; ohne sie gelten die eigenen Zeiten', () => {
  const T = testWelt(); T.view(); zeit(T, '08:00'); T.vor(1);
  assert.equal(karte('kueche-kesselhaus', T.welt.kontext()).ok, false); assert.match(karte('kueche-kesselhaus', T.welt.kontext()).grund, /11:00 bis 22:00/);
  assert.equal(karte('kueche-arktiscafe', T.welt.kontext()).ok, true, 'Frühstück ab sieben');
  zeit(T, '13:00'); T.vor(1); const k = T.welt.kontext(), B = park(k).lies('betrieb'); assert.equal(karte('kueche-kesselhaus', k).ok, true);
  assert.match(bestand(k, { sim: 'kesselhaus' }), /Burger: .* Portionen hier/);
  for (const p of [...REG.karten.values()].filter(x => x.paket === 'kueche').flatMap(x => x.posten)) if (p.artikel) assert.ok(B.artikel.some(a => a.id === p.artikel), `Ware ${p.artikel} gibt es im Lager nicht`);
  // Störung: Der Burger ist aus, im Kesselhaus ist der Strom weg. Die echte Simulation, nur die Lage von betrieb sagt etwas anderes
  let dunkel = false;
  const gestoert = b => ({ ...b, betriebe: { ...b.betriebe, kesselhaus: { ...b.betriebe.kesselhaus, ...(dunkel && { offen: false, ohneStrom: true }) } }, artikel: b.artikel.map(a => (a.id === 'kesselhaus:burger' ? { ...a, fehlt: true, bestellt: 50 } : a)) });
  try {
    setSimulation(ctx => { const S = simulation(ctx), lies = S.lies; const zu = g => ({ ...g, orte: g.orte.map(o => (o.name === 'Kesselhaus' ? { ...o, offen: false } : o)) }); return { ...S, lies: n => (n === 'betrieb' && lies(n) ? gestoert(lies(n)) : n === 'gaeste' && dunkel && lies(n) ? zu(lies(n)) : lies(n)) }; });
    const U = testWelt(); U.view(); zeit(U, '13:00'); U.vor(1); let q = U.welt.kontext(), [burger, pork] = karte('kueche-kesselhaus', q).posten;
    assert.ok(burger.aus); assert.match(burger.grund, /Nachschub ist bestellt/); assert.ok(!pork.aus); assert.equal(serviere('kueche-kesselhaus', 'kueche-kh-burger', q).ok, false); assert.equal(summe(q), 0, 'was aus ist, steht nicht auf dem Zettel');
    dunkel = true; U.vor(1); q = U.welt.kontext(); assert.match(karte('kueche-kesselhaus', q).grund, /Kein Strom/); U.view('park-kesselhaus', 8, 10, 3); U.vor(1); U.welt.sprich('kueche-kesselhaus-theke'); assert.match(U.welt.blatt.text ?? U.welt.blatt.knoten.sagt, /Kein Strom/);
    setSimulation(null); // gar keine Simulation
    const V = testWelt(); V.view(); zeit(V, '13:00'); V.vor(1); q = V.welt.kontext();
    assert.equal(park(q), null); assert.equal(karte('kueche-kesselhaus', q).ok, true); assert.ok(karte('kueche-kesselhaus', q).posten.every(p => !p.aus)); assert.equal(bestand(q, { sim: 'kesselhaus' }), null);
  } finally { setSimulation(); }
});

test('Hildegards langer Tisch: Madame Zineb führt um sechs hin, ungeladen nur im Sakko; wem Hildegard Bescheid gesagt hat, der geht durch', () => {
  const saal = T => zugang('park-pyramide.tempelsaal', T.welt.kontext()).ok, neu = () => { const T = testWelt({ team: ['christian', 'micha'] }); T.v = T.view('park-pyramide', 14, 16); zeit(T, '18:00'); T.vor(1); return T; };
  const A = neu(); assert.equal(saal(A), false); A.welt.sprich('kueche-tempelsaal-maitre'); waehl(A, 'Zu Hildegard, an den langen'); assert.equal(saal(A), false, 'noch ohne Sakko');
  waehl(A, 'Sakkos leihen'); assert.equal(saal(A), true); waehl(A, 'Zu Hildegard, bitte'); assert.ok(Math.hypot(A.v.u.x - 8, A.v.u.y - 9) < 2, 'steht am langen Tisch'); assert.equal(summe(A.welt.kontext()), 0);
  const B = neu(); (B.welt.stand.merk['bekannte-hildegard'] ||= {}).auftrag = B.welt.lage.tag; assert.equal(saal(B), true); zeit(B, '19:20'); B.vor(1); assert.equal(saal(B), false, 'danach gilt wieder das Buch');
});

test('Tempelsaal: Tisch bei Madame Zineb, Sakko von der Garderobe, dann die Karte; ohne beides nennt sie den nächsten Schritt', () => {
  const T = testWelt(); zeit(T, '11:00'); T.view('park-pyramide', 8, 17, 3); let k = T.welt.kontext();
  T.welt.sprich('kueche-tempelsaal-maitre'); waehl(T, 'Tisch um'); T.welt.zu(); assert.equal(amTisch(T.welt.kontext()), false); const um = tisch(T.welt.kontext(), 'tempelsaal').um;
  zeit(T, hhmm(um + 5)); T.vor(1); k = T.welt.kontext(); let z = zugang('park-pyramide.tempelsaal', k); assert.equal(z.ok, false); assert.match(z.grund, /Garderobe/);
  T.welt.punkt('kueche-garderobe'); waehl(T, 'Sakko'); T.welt.zu(); k = T.welt.kontext(); z = zugang('park-pyramide.tempelsaal', k); assert.equal(z.ok, true, z.grund);
  isst(T, 'kueche-tempelsaal', 'kueche-ts-lamm'); assert.ok(aktivVon(k.s).includes('kueche-scharf') || (T.vor(1), aktivVon(T.welt.kontext().s).includes('kueche-scharf')));
  isst(T, 'kueche-tempelsaal', 'kueche-ts-datteln'); T.vor(1); assert.ok(!aktivVon(T.welt.kontext().s).includes('kueche-scharf'), 'Joghurt löscht');
  zeit(T, hhmm(um + 125)); T.vor(1); assert.match(zugang('park-pyramide.tempelsaal', T.welt.kontext()).grund, new RegExp(`war um ${hhmm(um)}`));
  T.vor(12 * 60); k = T.welt.kontext(); assert.ok(!k.s.tasche['kueche-leihsakko']); assert.match(zeilen(k).join(), /Leihsakko, nicht zurückgebracht/);
});

test('Tempelbar: Das Rätsel des Tages lässt sich beim ersten Lesen lösen, falsche Antworten öffnen nichts', () => {
  const T = testWelt(); zeit(T, '19:00'); T.view('park-pyramide-ug', 5, 36, 3); T.vor(1);
  assert.match(zugang('park-pyramide-ug.bar', T.welt.kontext()).grund, /Rätsel/);
  T.welt.sprich('kueche-tempelbar-tuer'); const n = losung(T.welt.kontext()), W = ['Kamel', 'Sandsturm', 'Skarabäus', 'Mumie', 'Fata Morgana', 'Pyramide'], b = T.welt.blatt;
  assert.equal(b.wahl.filter(w => /^„/.test(w.text)).length, 3); const falsch = b.wahl.find(w => /^„/.test(w.text) && !w.text.includes(W[n])).text;
  waehl(T, falsch); T.welt.zu(); assert.equal(zugang('park-pyramide-ug.bar', T.welt.kontext()).ok, false);
  T.welt.sprich('kueche-tempelbar-tuer'); waehl(T, W[n]); T.welt.zu(); assert.equal(zugang('park-pyramide-ug.bar', T.welt.kontext()).ok, true, zugang('park-pyramide-ug.bar', T.welt.kontext()).grund);
});

test('Eisbar nur mit Umhang, Forschungsstation abends nur mit Zimmernummer, Dach und Séparée nur mit Einladung', () => {
  const T = testWelt(); zeit(T, '18:00'); T.view('park-polarhalle', 70, 24, 3); T.vor(1);
  assert.match(zugang('park-polarhalle.eisbar', T.welt.kontext()).grund, /Umhänge/); T.welt.sprich('polar-runa'); waehl(T, 'Umhänge anziehen'); T.welt.zu(); assert.equal(zugang('park-polarhalle.eisbar', T.welt.kontext()).ok, true);
  T.welt.sprich('polar-runa'); waehl(T, 'zurückgeben'); T.welt.zu(); assert.ok(!T.welt.kontext().s.tasche['polar-umhang']);
  T.view('park-forschungsstation', 7, 11, 3); T.vor(1); assert.match(zugang('park-forschungsstation.gastraum', T.welt.kontext()).grund, /528/);
  T.welt.sprich('kueche-forschungsstation-empfang'); waehl(T, '528'); T.welt.zu(); assert.equal(zugang('park-forschungsstation.gastraum', T.welt.kontext()).ok, true);
  const dach = 'park-kapitaenskajuete-og1.dachrestaurant'; T.view('park-kapitaenskajuete', 5, 7, 3); T.vor(1); assert.match(zugang(dach, T.welt.kontext()).grund, /Levke/);
  T.welt.sprich('kueche-kajuete-levke'); assert.doesNotMatch(JSON.stringify(T.welt.blatt.wahl), /Einladung annehmen/); T.welt.zu();
  isst(T, 'kueche-kajuete', 'kueche-ka-austern'); T.welt.sprich('kueche-kajuete-levke'); waehl(T, 'Einladung annehmen'); T.welt.zu(); assert.equal(zugang(dach, T.welt.kontext()).ok, true);
  T.welt.stelle({ wetter: 'regen' }); assert.match(zugang(dach, T.welt.kontext()).grund, /Wetter/); T.welt.stelle({ wetter: 'schoen' });
  const s = 'park-hafenhotel.separee-2'; assert.equal(zugang(s, T.welt.kontext()).ok, false); T.view('park-hafenhotel', 10, 134, 3); T.vor(1); T.welt.sprich('hotels-barkeeper'); waehl(T, 'Kordel'); waehl(T, 'Einladung annehmen'); T.welt.zu();
  assert.equal(zugang(s, T.welt.kontext()).ok, true, 'wer fein gegessen hat, wird eingeladen');
  const k = isst(T, 'kueche-separee-2', 'kueche-sp2-stulle'); assert.match(zeilen(k).join(), /Stulle nach Wunsch \(Séparée\)/);
});

test('Trinkgeld steht auf dem Zettel und kommt nicht aus der Tasche', () => {
  const T = testWelt(); zeit(T, '12:00'); T.view('park-kesselhaus', 8, 8, 3); T.vor(1); const sats = T.e.sats, k = T.welt.kontext(); T.welt.oeffneKarte('kueche-kesselhaus'); assert.match(T.welt.blatt.trinkgeld, /5 €/); T.welt.trinkgeld(100);
  assert.equal(T.e.sats, sats); assert.equal(summe(k), 5); assert.match(zeilen(k)[0], /Trinkgeld \(Kesselhaus\), 5 €/);
});

test('Vorbestellen: zur festen Zeit beim Presser am Fenster, zu spät ist es kalt; der getaufte Hummer steht nicht mehr auf der Karte', () => {
  const T = testWelt(); zeit(T, '17:30'); T.view('park-dampfkessel', 8, 6, 3); T.vor(1);
  const l = HAEUSER.find(q => q.id === 'dampfkessel'), vor = (id, um) => { const b = vorbestellen(T.welt.kontext(), l, { [id]: 3 }, um); assert.ok(b.ok, b.text); }, sagt = () => { T.welt.sprich('kueche-dampfkessel-presse'); return T.welt.blatt.text ?? T.welt.blatt.knoten.sagt; };
  assert.equal(vorbestellen(T.welt.kontext(), l, { 'kueche-dk-steak': 1 }, 1055).ok, false, 'fünf Minuten reichen der Küche nicht'); vor('kueche-dk-steak', 1080); const satt = T.welt.stand.werte.satt; sagt(); assert.match(waehl(T, 'Ist unsere Bestellung fertig').text, /18:00 Uhr/); T.welt.zu();
  T.vor(31); assert.match(sagt(), /18:00 Uhr, 3 × .* Auf die Minute/); waehl(T, 'Hier essen'); assert.ok(T.welt.stand.werte.satt > satt + 15); T.welt.zu(); assert.equal(T.welt.kontext().s.pakete.kueche.best.length, 0);
  vor('kueche-dk-ei', 1100); T.vor(75); assert.match(sagt(), /aufgehört zu dampfen/); T.welt.zu();
  T.view('park-kapitaenskajuete', 5, 7, 3); T.vor(1); T.welt.punkt('kueche-hummerbecken'); waehl(T, 'Namen'); T.welt.zu();
  const h = karte('kueche-kajuete', T.welt.kontext()).posten[0]; assert.ok(h.aus); assert.match(h.grund, /Namen/);
});

test('Auf den Zuckerhoch folgt das Loch, Kaffee verhindert es', () => {
  const T = testWelt(); zeit(T, '12:30'); T.view(); isst(T, 'kueche-kohlenlore', 'kueche-kl-diamant'); T.vor(2); assert.ok(aktivVon(T.welt.stand).includes('kueche-zucker'));
  for (let i = 0; i < 30; i++) T.vor(1); assert.ok(aktivVon(T.welt.stand).includes('kueche-loch')); T.welt.stelle({}); wirke({ zustand: { 'kueche-wach': 30 } }, T.welt.kontext()); T.vor(1); assert.ok(!aktivVon(T.welt.stand).includes('kueche-loch'));
});
