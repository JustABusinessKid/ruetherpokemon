// Servicegänge: Kart fahren, Rempler, Brandtore, Rohrbruch auf dem Weg, Fahrzeuglift mit Hubzeit, Warnweste
import test from 'node:test';
import assert from 'node:assert/strict';
import { gang, ohneSim, R, park } from './gaenge-hilfe.mjs';
import { ZIELE, LIFTE, HUB, TOR_S, KARTS, IDS, SITZE, FAHRER, fahreNach, ladung, stehtBei, geparkt } from '../../js/park/gaenge/kart.js';
import { TORE, kmh, weg, stelle, amGang } from '../../js/park/gaenge/netz.js';
import { neu, schritt, ARTEN, RECHTS } from '../../js/park/gaenge/fahren.js';
import { torGrund, stelleVon } from '../../js/park/gaenge/stand.js';
import { naheFrei } from '../../js/ibiza/figuren.js';
import { REG } from '../../js/ibiza/kern.js';

const rein = (T, id = 'gaenge-kart-1') => { T.welt.tun({ wirkung: { steig: id } }); T.sek(0.2); T.welt.zu(); assert.equal(T.s().in, id); };
const ruhig = () => { R.V.takt = () => []; R.V.autos = []; }; // ohne andere Fahrzeuge
const WERKSTATT = ZIELE.find(z => z.art === 'werkstatt'), los = (z = WERKSTATT) => assert.ok(fahreNach(z.p, z.name));

test('Ziel aus dem Blatt „Wohin?“: Die Fahrt hält sich rechts, kommt an, verbraucht Ladung; ausgestiegen bleibt das Kart dort stehen', () => {
  const T = gang(); rein(T); ruhig();
  assert.deepEqual(T.welt.knoepfe().map(k => k.id), ['gaenge-wohin']); T.welt.knopf('gaenge-wohin'); T.wahl('Reich der Maschinen'); T.wahl(WERKSTATT.name);
  assert.equal(T.welt.blatt, null, 'das Blatt ist zu, es fährt'); let schnell = 0; assert.ok(R.eigen.faehrt);
  for (let i = 0; i < 1500 && R.eigen.faehrt; i++) { T.sek(0.1); schnell = Math.max(schnell, kmh(R.eigen.v)); assert.ok(Math.abs(R.eigen.quer - RECHTS) < 0.05, 'immer rechts'); }
  assert.ok(!R.eigen.faehrt, 'angekommen'); assert.ok(schnell > 40 && schnell <= 45.1, `Spitze ${schnell}`);
  assert.ok(Math.hypot(R.eigen.x - WERKSTATT.p[0], R.eigen.y - WERKSTATT.p[1]) < 16, 'vor der Werkstatt'); assert.ok(T.e.gesagt.some(x => String(x).includes('Ihr seid da')));
  assert.ok(ladung(T.s(), T.k().l, 'gaenge-kart-1') < 95); T.welt.steigAus(); T.sek(0.2); assert.ok(!T.s().in);
  const q = stehtBei(T.s(), T.k().l, 'gaenge-kart-1'); assert.ok(Math.hypot(q.x - WERKSTATT.p[0], q.y - WERKSTATT.p[1]) < 16);
});

test('Jedes der sieben Fahrzeuge ist anzutippen: von dem Feld, auf das der Tipp die Gruppe schickt, geht sein Blatt auf, allein und zu dritt, und man sitzt darin', () => {
  for (const id of IDS) for (const n of [1, 3]) {
    const [x, y] = KARTS[id].platz, T = gang(), [a, b] = naheFrei(T.welt.figuren.N.G['park-gaenge'], x, y); T.v = T.view('park-gaenge', a, b, n); T.v.st.units[0].x += 0.5; T.v.st.units[0].y += 0.5; T.v.geh = () => {}; T.sek(1.2); T.welt.tipp(x, y); T.sek(0.1);
    assert.equal(T.welt.blatt?.name, KARTS[id].name, `${id} zu ${n}`); T.wahl('Einsteigen'); T.sek(0.2); assert.equal(T.s().in, id);
  }
});

test('Vier Sitze: zwei Reihen zu zweit, alle im Umriss des Karts; im Blatt steht dieselbe Zahl', () => {
  assert.equal(SITZE.length, 4); assert.equal(new Set(SITZE.map(s => s[0])).size, 2); for (const [vor, quer] of SITZE) assert.ok(Math.abs(vor) + 0.3 < ARTEN.gruppe.l / 2 && Math.abs(quer) + 0.3 < ARTEN.gruppe.b / 2, `${vor}/${quer}`);
  assert.ok(IDS.filter(id => !KARTS[id].art).every(id => /^Viersitzer/.test(KARTS[id].name)));
});

test('Hinweis beim ersten Einsteigen: sagt, wie es geht, genau einmal', () => {
  const T = gang(), mal = () => T.e.gesagt.filter(x => /Ziel antippen/.test(x)).length; rein(T); assert.equal(mal(), 1); T.welt.steigAus(); T.sek(0.3); rein(T); assert.equal(mal(), 1);
});

test('Ohne Gas kommt keiner zu Schaden: 40 Fahrten quer durch das Netz im Verkehr, kein Rempler', () => {
  let z = 7919, km = 0; const w = () => (z = (z * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, T = gang(); rein(T);
  for (let i = 0; i < 40; i++) { T.fach().akku['gaenge-kart-1'] = { p: 100, ab: 0 }; los(ZIELE[Math.floor(w() * ZIELE.length)]); for (let n = 0; n < 4000 && R.eigen.faehrt; n++) T.sek(0.1); assert.ok(!R.eigen.faehrt, `Fahrt ${i} kommt an`); km += R.eigen.s * 1.28 / 1000; }
  assert.equal(T.fach().rempler.n, 0); assert.ok(km > 6, `${km} km`);
});

test('Tipp auf den Boden: Das Kart fährt dorthin; heim auf den Stellplatz, dort lädt es', () => {
  const T = gang(); rein(T); ruhig(); T.v.u.goal = { x: 390, y: 362 }; T.sek(0.1); assert.ok(R.eigen.faehrt); assert.equal(T.v.u.goal, null); T.sek(40); assert.ok(Math.hypot(R.eigen.x - 390, R.eigen.y - 362) < 3);
  const heim = KARTS['gaenge-kart-1'].platz; T.v.u.goal = { x: heim[0], y: heim[1] }; T.sek(45); assert.ok(Math.hypot(R.eigen.x - heim[0], R.eigen.y - heim[1]) < 0.6, 'steht in der Lücke');
  const vor = ladung(T.s(), T.k().l, 'gaenge-kart-1'); T.welt.steigAus(); T.sek(0.2); T.vor(10); assert.ok(ladung(T.s(), T.k().l, 'gaenge-kart-1') > vor);
});

test('Gas überfährt die Schilder und jemand ruft; Bremse steht auf wenigen Metern und lässt eine Spur zurück', () => {
  const lauf = gas => { const T = gang(); rein(T); ruhig(); los(); R.gas = gas; let v = 0; for (let i = 0; i < 260 && R.eigen.faehrt; i++) { T.sek(0.1); for (const m of R.eigen.weg.marken) if (m.art === 'zugang' && Math.abs(m.s - R.eigen.s) < 0.6) v = Math.max(v, kmh(R.eigen.v)); } return { T, v }; };
  const brav = lauf(false); assert.ok(brav.v > 3 && brav.v < 14, `am Zugang ${brav.v}`); assert.equal(brav.T.fach().schnell, 0); const wild = lauf(true); assert.ok(wild.v > 25, `am Zugang ${wild.v}`); assert.ok(wild.T.fach().schnell > 0);
  const T = gang(); rein(T); ruhig(); los(); R.gas = true; for (let i = 0; i < 300 && kmh(R.eigen.v) < 44; i++) T.sek(0.1); const s = R.eigen.s; R.gas = false; R.bremse = true; T.sek(3); assert.equal(R.eigen.v, 0); assert.ok(R.eigen.s - s < 11, `Bremsweg ${R.eigen.s - s}`); assert.ok(R.spuren.at(-1).l > 3, `Spur ${R.spuren.at(-1).l}`);
});

test('Rempler: Der Fahrer steigt aus und redet; beim dritten am selben Tag sind die Schlüssel weg, die Unterweisung bringt sie zurück', () => {
  const T = gang(); rein(T); ruhig();
  for (let i = 1; i <= 3; i++) {
    los(); R.gas = true; for (let n = 0; n < 300 && T.fach().rempler.n < i; n++) { const f = R.eigen; if (!R.V.autos.length && f.v > 5) R.V.autos = [{ ...neu('transporter', 'ware', f.weg, { s: Math.min(f.weg.len - 1, f.s + 3.4), nr: 9, farbe: 0, fahrer: i }), v: 0 }]; T.sek(0.1); }
    assert.equal(T.fach().rempler.n, i); R.V.autos = []; assert.match(T.welt.blatt?.name || '', /Transporter/, 'ein Mensch, kein Satz'); T.welt.zu(); T.sek(0.2);
  }
  assert.ok(T.fach().sperre); assert.ok(!T.s().in, 'ausgestiegen'); assert.ok(!R.eigen); assert.ok(!T.welt.knoepfe().some(k => k.id === 'gaenge-wohin'), 'kein „Wohin?“ mehr'); assert.equal(fahreNach(WERKSTATT.p, ''), false);
  const heim = KARTS['gaenge-kart-1'].platz; assert.deepEqual([stehtBei(T.s(), T.k().l, 'gaenge-kart-1')].map(q => [q.x, q.y])[0], heim, 'das Kart ist auf dem Weg an seinen Platz');
  const S = gang(); S.fach().sperre = true; S.s().in = 'gaenge-kart-1'; S.sek(0.3); assert.ok(!S.s().in, 'auch aus einem alten Stand heraus fährt keiner ohne Schlüssel');
  T.sek(0.3); T.welt.sprich('gaenge-fuhrpark'); T.wahl('Unterweisung'); assert.equal(T.fach().sperre, false);
});

test('Brandtor: Die Handprobe schließt es in acht Sekunden, nach sechs Parkminuten ist es wieder offen; geprüfte Tore werden gesammelt', () => {
  const t = TORE[3], T = gang('10:00', Math.floor(t.at[0]), Math.floor(t.at[1]), 1); ruhig(); T.welt.punkt(`gaenge-${t.id}`); T.wahl('Probe'); T.welt.zu(); const v0 = R.tor[3];
  T.sek(TOR_S / 2); assert.ok(R.tor[3] > v0 + 0.3 && R.tor[3] < 0.8, `${R.tor[3]}`); T.sek(TOR_S / 2 + 1); assert.equal(R.tor[3], 1); assert.ok(JSON.stringify(T.s().alben['gaenge-tore']).includes(`gaenge-${t.id}`));
  T.vor(7); T.sek(TOR_S + 2); assert.equal(R.tor[3], 0);
});

test('Brandtore und die Simulation: Alarmstufe Rot schließt alle 17, das Kart bleibt davor stehen; ohne Simulation ist alles offen', () => {
  const t = TORE[3], T = gang(); rein(T); ruhig(); park(T.k()).befehl('sicherheit', { art: 'alarm', stufe: 'rot' }); T.vor(1); T.sek(TOR_S + 1); assert.equal(park(T.k()).lies('sicherheit').alarmstufe, 'rot'); assert.ok(TORE.every(q => torGrund(T.k(), q.nr) === 'Alarmstufe Rot')); assert.ok(R.tor.every(p => p === 1));
  Object.assign(R.eigen, { x: t.at[0] - t.dir[0] * 14, y: t.at[1] - t.dir[1] * 14 }); R.eigen.xBild = R.eigen.x; R.eigen.yBild = R.eigen.y; assert.ok(fahreNach([t.at[0] + t.dir[0] * 5, t.at[1] + t.dir[1] * 5], '')); T.sek(25);
  assert.ok(T.e.gesagt.some(x => /Brandtor zu: Alarmstufe Rot/.test(x)), 'und es wird gesagt, warum'); assert.ok(R.eigen.v < 0.1);
  ohneSim(() => { const U = gang(); U.sek(1); assert.ok(R.zu.every(x => !x)); assert.deepEqual(R.sperren, []); });
});

test('Rohrbruch in der Simulation: Erst wenn die Ventile zu sind, ist das Gangstück gesperrt; dann nimmt das Kart den Umweg', () => {
  const T = gang(); T.s().flags['sim-modus'] = 'simulation'; T.vor(1); rein(T); ruhig(); const N = () => park(T.k()).lies('netze').wartung.schaeden, q = [R.eigen.x, R.eigen.y];
  assert.ok(park(T.k()).befehl('netze', { art: 'stoerung', was: 'rohrbruch', netz: 'kaelte' }).ok); T.vor(1); T.sek(1); const s = N().find(x => x.netz === 'kaelte'), nr = amGang(stelleVon(s.kante).at).kante; assert.deepEqual(R.sperren, [], 'offenes Leck: nass, aber frei'); assert.equal(R.lecks.length, 1);
  const Z = ZIELE.find(z => weg(q, z.p)?.stuecke.includes(nr) && weg(q, z.p, [nr])?.stuecke.includes(nr) === false); assert.ok(Z, 'ein Ziel hinter dem Leck'); los(Z); assert.ok(R.eigen.weg.stuecke.includes(nr)); const frei = R.eigen.weg.len; R.eigen.faehrt = false;
  assert.ok(park(T.k()).befehl('netze', { art: 'ventil', netz: 'kaelte', kante: s.kante, zu: true }).ok); T.vor(1); T.sek(1); assert.ok(N().find(x => x.kante === s.kante).dicht); assert.deepEqual(R.sperren, [nr]); assert.deepEqual(R.lecks, []);
  los(Z); assert.ok(!R.eigen.weg.stuecke.includes(nr)); assert.ok(R.eigen.weg.len > frei + 5); assert.ok(R.ziel.umweg);
});

test('Fahrzeuglift: zu Fuß geht die Tür erst nach acht Sekunden Hub auf; mit dem Kart nur, wenn oben keine Gäste sind, und oben sitzt man noch darin', () => {
  const l = LIFTE[0], hin = `park:${l.oben[0]},${l.oben[1]}`, T = gang('10:00', Math.floor(l.unten[0]), Math.floor(l.unten[1]), 2); ruhig(); let durch = 0; const auf = () => { if (T.welt.darfDurch(hin, { nochmal: auf })) durch++; };
  auf(); assert.equal(durch, 0); assert.ok(R.hub?.hinauf); T.sek(HUB - 1); assert.equal(durch, 0, 'noch im Schacht'); T.sek(1.5); assert.equal(durch, 1); assert.equal(R.hub, null); auf(); assert.equal(durch, 1, 'die nächste Fahrt dauert wieder');
  const U = gang('10:00', Math.floor(l.unten[0]), Math.floor(l.unten[1])); ruhig(); rein(U); assert.ok(U.welt.knoepfe().some(k => k.id === 'gaenge-lift')); U.welt.knopf('gaenge-lift'); assert.equal(R.hub, null); assert.ok(U.e.gesagt.some(x => /vor neun/.test(x)));
  const N = gang('21:30', Math.floor(l.unten[0]), Math.floor(l.unten[1])); ruhig(); rein(N); N.welt.knopf('gaenge-lift'); assert.ok(R.hub); N.sek(HUB + 0.5); assert.equal(N.e.versetzt.at(-1).karte, 'park');
  N.v = N.view('park', l.oben[0], l.oben[1] + 1, 3); N.sek(0.5); assert.equal(N.s().in, 'gaenge-kart-1', 'oben sitzt man noch im Kart'); assert.equal(N.s().fzg['gaenge-kart-1'].karte, 'park');
  assert.ok(N.welt.knoepfe().some(k => k.id === 'gaenge-lift'), 'und kann wieder hinunter');
});

test('Fahrzeuglift ohne laufendes Bild: kein Hub, die Tür geht sofort auf', () => {
  const T = gang('10:00', 186, 326), ziel = `park:${LIFTE[0].oben.join()}`; R.u = null; R.hub = null; assert.equal(T.welt.darfDurch(ziel, { nochmal() {} }), true); assert.equal(R.hub, null);
});

test('Jeder der vier Lifte ist als Ziel zu wählen, das Kart hält so, dass der Knopf „Lift“ da ist', () => {
  for (const z of ZIELE.filter(q => q.art === 'fahrzeuglift')) { const T = gang(); rein(T); ruhig(); los(z); Object.assign(R.eigen, { s: Math.max(0, R.eigen.weg.len - 8) }); T.sek(12); assert.ok(!R.eigen.faehrt, z.name); assert.ok(T.welt.knoepfe().some(k => k.id === 'gaenge-lift'), `${z.name}: ${R.eigen.x}, ${R.eigen.y}`); }
});

test('Warnweste: Der Transporter hält mit mehr Abstand vor den Leuten', () => {
  const abstand = weste => { // 40 Felder gerader Gang, ein Mensch auf der Spur
    const w = { pts: [[0, 0, 0], [40, 0, 40]], len: 40, marken: [], stuecke: [] }, f = neu('transporter', 'ware', w, { s: 2, v: ARTEN.transporter.v }), p = stelle(w, 25, RECHTS); for (let i = 0; i < 150; i++) schritt(f, 1 / 30, { andere: [], leute: [[p.x, p.y]], weste }); return p.x - f.x; };
  const ohne = abstand(false), mit = abstand(true); assert.ok(ohne > ARTEN.transporter.l / 2, `ohne ${ohne}`); assert.ok(mit > ohne + 0.4, `mit ${mit}, ohne ${ohne}`);
});
