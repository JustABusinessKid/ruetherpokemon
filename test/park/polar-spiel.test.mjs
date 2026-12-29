// Park-Paket „polar“: Kälte, Deckel, Schleuse, Decke, Forschungslager, Entdeckungen, so wie man sie im Spiel erreicht
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import * as F from '../../js/ibiza/figuren.js';
import { setSimulation } from '../../js/park/simwelt.js';
import polar from '../../js/park/polar/index.js';
import { ALBUM, MOTIVE, summe, brennt, clean, st } from '../../js/park/polar/grund.js';
import { KALT, UMHANG, schritt, gradSchleuse } from '../../js/park/polar/kaelte.js';
import { decke, stelleDecke, helligkeit } from '../../js/park/polar/decke.js';
import { schleusenklang, kuehlhausklang, glut, uebergang } from '../../js/park/polar/klang.js';
import { meldung, offene } from '../../js/park/polar/lager.js';

const H = 'park-polarhalle', kalt = T => T.welt.stand.werte[KALT];
const hat = (T, id, a = ALBUM) => T.welt.stand.alben[a]?.[`polar-${a === ALBUM ? 'e' : 'm'}-${id}`] != null;
const waehle = (T, re) => { const B = T.welt.blatt, i = B?.wahl?.findIndex(o => re.test(o.text)) ?? -1; assert.ok(i >= 0, `${re} steht nicht zur Wahl: ${JSON.stringify(B?.wahl?.map(o => o.text) ?? B?.art)}`); T.welt.waehle(i); };
const zu = T => { for (let i = 0; i < 9 && T.welt.blatt; i++) T.welt.zu(); };
const an = (zeit, karte, x, y, opt) => { const T = testWelt(opt); T.view(karte, x, y); T.welt.stelle({ zeit }); T.welt.takt(16); zu(T); return T; };

test('Polar: Kälte steigt im Dorf und in der Halle, am schnellsten in der Eisbar; Feuer, Haus und Umhang helfen', () => {
  const nach = (zeit, karte, x, y, min, x2 = {}) => { const T = an(zeit, karte, x, y); T.welt.stelle({ werte: { [KALT]: x2.start ?? 0, satt: 80 } }); if (x2.gib) K.wirke({ gib: { [UMHANG]: 1 }, trage: UMHANG }, T.welt.kontext()); for (let i = 0; i < min; i++) { zu(T); T.vor(1); } return kalt(T); };
  const dorf = nach('12:00', 'park', 402, 234, 60), halle = nach('12:00', H, 40, 42, 60), bar = nach('13:00', H, 77, 30, 20), warm = nach('12:00', 'park-arktisches-cafe', 8, 8, 30, { start: 60 }), feuer = nach('18:30', 'park', 388, 230, 15, { start: 80 }), umhang = nach('12:00', 'park', 402, 234, 60, { gib: true });
  assert.ok(dorf > 38 && dorf < 70, `Dorf nach einer Stunde ${dorf}`); assert.ok(halle > 28 && halle < 60, `Halle ${halle}`); assert.ok(bar > 40, `Eisbar nach 20 Minuten ${bar}`);
  assert.ok(warm < 35, `im Café taut man auf: ${warm}`); assert.ok(feuer < 40, `an der Feuerschale: ${feuer}`); assert.ok(umhang < dorf / 4, `mit Umhang ${umhang} statt ${dorf}`);
});

test('Polar: Zustände folgen der Kälte, Schokolade kommt auf den Deckel, gezahlt wird am Ende in einem Betrag', () => {
  const T = an('12:00', 'park', 394, 238, { sats: 200_000 });
  T.welt.stelle({ werte: { [KALT]: 80, satt: 80 } }); assert.ok(K.aktivVon(T.welt.stand).includes('polar-durchgefroren')); zu(T);
  T.welt.punkt('polar-wagen'); assert.equal(T.welt.blatt.art, 'karte'); const vorher = T.e.sats;
  T.welt.bestelle('polar-s-schoko-gross'); T.welt.takt(31_000); zu(T);
  assert.ok(kalt(T) < 20, `die große Tasse: ${kalt(T)}`); assert.ok(K.aktivVon(T.welt.stand).includes('polar-aufgewaermt')); assert.ok(hat(T, 'schokolade'));
  assert.equal(T.e.sats, vorher, 'nichts wird einzeln abgebucht'); const n = summe(T.welt.kontext()); assert.ok(n > 0);
  T.welt.punkt('polar-wagen'); T.welt.bestelle('polar-s-waffel'); T.welt.takt(31_000); zu(T);
  assert.ok(summe(T.welt.kontext()) > n); const offen = summe(T.welt.kontext());
  T.welt.sprich('polar-bruna'); if (T.welt.blatt.wahl.some(o => /schauen/.test(o.text))) { waehle(T, /schauen/); zu(T); T.welt.sprich('polar-bruna'); }
  assert.match(T.welt.blatt.text, /Auf dem Deckel: Große Schokolade, Herzwaffel/); waehle(T, /^Deckel zahlen/); zu(T);
  assert.equal(T.e.sats, vorher - offen); assert.equal(summe(T.welt.kontext()), 0);
  T.e.sats = 0; T.welt.punkt('polar-wagen'); T.welt.bestelle('polar-s-schoko'); T.welt.takt(31_000); zu(T); T.welt.sprich('polar-bruna'); waehle(T, /nicht genug/); zu(T); assert.equal(summe(T.welt.kontext()), 0, 'wer nicht zahlen kann, spült');
});

test('Polar: Umhang bei Runa, zurück bei Lauritz, sonst holt ihn die Eisbar über Nacht', () => {
  const T = an('12:00', H, 72, 33); T.welt.sprich('polar-runa'); waehle(T, /anziehen/); zu(T);
  assert.equal(T.welt.stand.tasche[UMHANG], 3, 'einer für jeden'); assert.ok(hat(T, 'umhang'));
  T.welt.sprich('polar-runa'); waehle(T, /zurückgeben/); zu(T); assert.ok(!T.welt.stand.tasche[UMHANG]);
  T.welt.sprich('polar-runa'); waehle(T, /anziehen/); zu(T); T.welt.stelle({ versatz: undefined }); T.vor(1440); assert.ok(!T.welt.stand.tasche[UMHANG], 'am nächsten Morgen weg');
  const L = an('12:00', 'park', 402, 212); K.wirke({ gib: { [UMHANG]: 3 }, trage: UMHANG }, L.welt.kontext());
  for (let i = 0; i < 400 && L.welt.stand.tasche[UMHANG]; i++) { const q = F.stand(L.welt.figuren, F.figur(L.welt.figuren, 'polar-lauritz'), L.welt.lage), u = L.welt; if (q) { const v = L.vv || (L.vv = L.view('park', Math.floor(q.x), Math.floor(q.y) + 2)); v.u.x = q.x; v.u.y = q.y + 1.5; } zu(L); u.takt(250); L.e.t += 250; }
  assert.ok(!L.welt.stand.tasche[UMHANG], 'Lauritz nimmt sie an der Schleuse ab');
});

test('Polar: Klimaschleuse in acht Schritten: Grade, Klang, einmal ganz hindurch', () => {
  const T = testWelt(), v = T.view('park', 402, 200), n = [];
  for (let y = 198; y <= 224; y++) { v.u.x = 402.5; v.u.y = y + 0.5; T.welt.takt(300); const k = T.welt.kontext(); n.push(schritt(k)); }
  assert.equal(new Set(n).size, 9, 'null bis acht'); assert.ok(n.every((s, i) => !i || (s >= n[i - 1] && s - n[i - 1] <= 1)), 'nie zwei auf einmal'); assert.ok(hat(T, 'schleuse'), 'die Bildschicht merkt, dass man hindurch ist');
  assert.equal(gradSchleuse(0, 0), 24); assert.equal(gradSchleuse(1, -4), -4);
  const laut = Array.from({ length: 9 }, (_, i) => schleusenklang(i).musik?.laut || 0), wind = Array.from({ length: 9 }, (_, i) => schleusenklang(i).rauschen);
  assert.ok(laut.every((l, i) => !i || l <= laut[i - 1]) && laut[0] > 0.5 && laut[8] === 0, 'die Trommeln werden leiser'); assert.ok(wind[8].laut < wind[4].laut, 'Wind, dann Windstille');
  for (const r of [...wind, ...Array.from({ length: 7 }, (_, i) => kuehlhausklang(i).rauschen)]) assert.ok(r.laut >= 0 && r.laut <= 1 && r.tief > 0, JSON.stringify(r));
  assert.ok(glut(345, 280) < 0.15 && glut(327, 296) > 0.85);
  for (let i = 0; i <= 40; i++) { v.u.x = 345 - 19 * i / 40; v.u.y = 279.5 + 17 * i / 40; T.welt.takt(300); } assert.ok(hat(T, 'kuehlhaus')); assert.equal(uebergang(T.welt.kontext()), false, 'zählt einmal je Durchgang');
});

test('Polar: Das Polarlicht wandert, blendet über, ist nachts gedimmt und lässt sich stellen; ohne Strom bleibt es dunkel', () => {
  const l = (min, ms = min * 5000) => ({ min, ms, tag: 3 }), farben = new Set(); let alt = null;
  for (let m = 330; m < 1740; m += 0.25) { const d = decke(l(m)); farben.add(d.farbe); assert.ok(d.an >= 0.3 && d.an <= 1 && d.k >= 0 && d.k <= 1); if (alt) assert.ok(d.farbe === alt.farbe && d.form === alt.form ? true : d.k < 0.1 && d.vorher.farbe === alt.farbe, `Sprung um ${m}`); alt = d; }
  assert.equal(farben.size, 3); assert.ok(helligkeit(720) === 1 && helligkeit(1410) < 0.4, 'gedimmter Nachtmodus');
  assert.equal(decke(l(720), null, 'aus').an, 0); assert.ok(decke(l(720), null, 'notlicht').an < 0.2);
  const S = clean(); stelleDecke(S, l(720), { form: 'krone', farbe: 'gruen' }); assert.equal(decke(l(721), S.decke).form, 'krone'); assert.notEqual(decke(l(745), S.decke).form, 'krone', 'nach zwanzig Minuten läuft es wieder von allein');
  assert.equal(clean({ decke: { form: 'quatsch', farbe: 'gruen' } }).decke, null); assert.deepEqual(clean({ deckel: [['a', 5], 'x', ['b', 'y']] }).deckel, [['a', 5]]);
});

test('Polar: vier Mitmachstationen, dann Ausweis und Jacken von Dr. Edda Frost', () => {
  const T = an('12:00', H, 71, 60, { sats: 200_000, rng: () => 0.01 }), k = () => T.welt.kontext();
  assert.equal(offene(k()).length, 4);
  T.welt.punkt('polar-bohrer'); for (const [tief, loesung] of [[/^Zwei Meter/, /angetaut/], [/^Neun Meter/, /Vulkan/], [/^Dreißig Meter/, /Luft von damals/]]) { waehle(T, tief); waehle(T, loesung); if (T.welt.blatt && !T.welt.blatt.wahl?.length) T.welt.weiter(); }
  zu(T); assert.ok(hat(T, 'bohrkern'));
  T.welt.punkt('polar-funkgeraet'); for (const n of [/Kanal 1/, /Kanal 2/, /Kanal 3/]) { waehle(T, n); assert.match(T.welt.blatt.text, /Ende/); }
  waehle(T, /Knopf drehen/); waehle(T, /Kanal 4/); assert.ok(hat(T, 'funk') && hat(T, 'bellen')); assert.ok(summe(k()) > 0, 'die Kanne steht auf dem Deckel');
  for (let i = 0; i < 200 && !hat(T, 'kanne'); i++) { T.welt.takt(250); T.e.t += 250; } assert.ok(hat(T, 'kanne'), 'Nils bringt sie'); zu(T);
  const v = T.view(H, 71, 72); T.welt.punkt('polar-haende'); for (const n of [/heben/, /wiegen/, /Beide Arme/]) waehle(T, n);
  assert.ok(hat(T, 'krone')); assert.equal(decke(T.welt.lage, st(k()).decke).form, 'krone'); zu(T);
  for (const [t, name] of [['fuchs', 'Polarfuchs'], ['baer', 'Eisbär'], ['hase', 'Schneehase'], ['rentier', 'Rentier']]) { T.welt.punkt(`polar-spur-${t}`); assert.ok(T.welt.blatt, t); waehle(T, new RegExp(`^${name}$`)); zu(T); }
  assert.ok(hat(T, 'spurenleser')); assert.equal(offene(k()).length, 0);
  T.welt.punkt('polar-spur-frisch'); assert.ok(T.welt.blatt, 'die fünfte Fährte ist da'); zu(T); assert.ok(hat(T, 'fuenfte'));
  T.welt.sprich('polar-edda'); waehle(T, /anziehen/); assert.ok(hat(T, 'forscher')); assert.equal(T.welt.stand.tasche['polar-jacke'], 5); assert.ok(v);
});

test('Polar: falsch gedeutet ist kein Beinbruch: dieselbe Tiefe erst morgen, die anderen gleich', () => {
  const T = an('12:00', H, 71, 60); T.welt.punkt('polar-bohrer'); waehle(T, /^Zwei Meter/); waehle(T, /Glas$/); assert.ok(!T.welt.stand.flags['polar-kern-1']);
  if (T.welt.blatt && !T.welt.blatt.wahl?.length) T.welt.weiter(); if (!T.welt.blatt) T.welt.punkt('polar-bohrer');
  assert.ok(T.welt.blatt.wahl.find(o => /^Zwei Meter/.test(o.text)).aus, 'heute ist das Loch gebohrt'); assert.ok(!T.welt.blatt.wahl.find(o => /^Neun Meter/.test(o.text)).aus);
});

test('Polar: Funk Kanal 1 liest die Simulation vor, und schweigt sinnvoll, wenn sie fehlt', () => {
  const T = an('12:00', H, 71, 60); try {
    setSimulation(null); assert.match(meldung(T.welt.kontext()), /Zentrale/);
  } finally { setSimulation(); }
  T.vor(2); assert.match(meldung(T.welt.kontext()), /Polarlichterwelt|Zentrale an alle/);
});

test('Polar: mindestens 25 Entdeckungen und vierzehn Motive, jede in den Daten erreichbar', () => {
  const E = polar.sammlungen[ALBUM].eintraege, M = polar.sammlungen[MOTIVE].eintraege; assert.ok(E.length >= 25, `${E.length}`); assert.equal(M.length, 14);
  for (const e of [...E, ...M]) assert.ok(e.hinweis && !/\(fehlt\)/.test(e.hinweis), `${e.id} hat einen Hinweis`);
});

const ORTE = [ // was am Ort steckt: [Punkt, Uhrzeit, Karte, x, y, Antwort, Eintrag]
  ['kompass', '12:00', 'park', 396, 241, /Kreis/], ['robbe', '12:00', H, 33, 51, /Orrr/], ['rentier', '12:00', H, 18, 50, /Läuten/], ['raupe', '12:00', H, 12, 73, /Hupen/], ['oberlicht', '12:00', H, 77, 76, /Winken/],
  ['seismograf', '12:00', H, 34, 62, /springen/], ['logbuch', '12:00', H, 48, 22, /schreiben/], ['wettermast', '12:00', H, 30, 62, /pusten/], ['skulptur', '13:00', H, 76, 32, /natürlich/],
  ['theodolit', '20:30', 'park-forschungsstation-og2', 6, 4, /Durchsehen/],
];
test('Polar: Entdeckungen am Ort haben eine Handlung mit Folge', () => {
  for (const [id, zeit, karte, x, y, re] of ORTE) {
    const T = an(zeit, karte, x, y, { rng: () => 0.01 }); T.welt.punkt(`polar-${id}`); assert.ok(T.welt.blatt, `${id}: nicht da`); waehle(T, re); zu(T); assert.ok(hat(T, id), `${id}: kein Eintrag`);
  }
  const T = an('12:00', H, 62, 74); T.welt.punkt('polar-iglu#0'); waehle(T, /kriechen/); assert.equal(T.welt.blatt.art, 'akt'); for (let i = 0; i < 400 && !hat(T, 'iglu'); i++) { T.welt.takt(500); T.e.t += 500; } assert.ok(hat(T, 'iglu'));
  const N = an('23:30', H, 40, 42); N.vor(1); assert.ok(hat(N, 'nachtlicht'));
});

test('Polar: Feuerschalen von 18:00 bis 20:30 Uhr, davor sagt die Schale, wann', () => {
  assert.ok(!brennt({ min: 1079 }) && brennt({ min: 1085 }) && brennt({ min: 1225 }) && !brennt({ min: 1235 }));
  const T = an('19:00', 'park', 388, 230); T.welt.punkt('polar-schale'); assert.equal(T.welt.blatt?.art, 'akt'); for (let i = 0; i < 400 && !hat(T, 'feuer'); i++) { T.welt.takt(500); T.e.t += 500; } assert.ok(hat(T, 'feuer'));
  const M = an('12:00', 'park', 388, 230); M.welt.punkt('polar-schale-kalt'); assert.match(M.welt.blatt.text, /18 Uhr/);
});

test('Polar: Fotomotive nur im richtigen Moment, Abdrücken zählt einmal', () => {
  const T = an('12:00', H, 63, 41), S = st(T.welt.kontext());
  for (const f of ['gruen', 'blau', 'violett']) { S.decke = { form: 'vorhang', farbe: f, ab: T.welt.lage.ms - 60_000, bis: T.welt.lage.ms + 600_000 }; for (const g of ['gruen', 'blau', 'violett']) if (g !== f) assert.ok(!T.welt.punkt(`polar-motiv-${g}`), `${g} bei ${f}`); T.welt.punkt(`polar-motiv-${f}`); waehle(T, /Abdrücken/); zu(T); assert.ok(hat(T, f, MOTIVE), f); assert.ok(!T.welt.punkt(`polar-motiv-${f}`), 'einmal'); }
  S.decke = { form: 'krone', farbe: 'gruen', ab: T.welt.lage.ms - 60_000, bis: T.welt.lage.ms + 600_000 }; T.welt.punkt('polar-motiv-krone'); waehle(T, /stellen sich/); zu(T); assert.ok(hat(T, 'krone', MOTIVE));
});

test('Polar: Ole zündet an, die Frierenden bekommen Schokolade, nachts kommt der Fuchs', () => {
  const O = an('18:06', 'park', 397, 240, { rng: () => 0.01 }); O.welt.sprich('polar-ole'); waehle(O, /auch mal/); zu(O); assert.ok(hat(O, 'anzuenden'));
  O.welt.sprich('polar-frost'); waehle(O, /Streicheln/); zu(O); assert.ok(hat(O, 'frost'));
  const G = an('12:00', 'park', 397, 240); G.welt.sprich('polar-frierer-1'); assert.ok(G.welt.blatt.wahl.find(o => /Zwei Umhänge/.test(o.text)).aus, 'ohne Umhänge grau, mit Grund'); waehle(G, /Zwei heiße/); zu(G); assert.ok(hat(G, 'frierer')); assert.ok(summe(G.welt.kontext()) > 0); G.welt.sprich('polar-frierer-1'); assert.match(G.welt.blatt.text, /gerettet/);
  const N = an('22:30', H, 71, 66, { rng: () => 0.01 }); N.welt.sprich('polar-fuchs'); waehle(N, /still hocken/); for (let i = 0; i < 40 && !hat(N, 'fuchs'); i++) { N.welt.takt(1000); N.e.t += 1000; } assert.ok(hat(N, 'fuchs'));
  const M = an('12:00', H, 71, 66); assert.equal(F.stand(M.welt.figuren, F.figur(M.welt.figuren, 'polar-fuchs'), M.welt.lage)?.karte ?? null, null, 'tagsüber sieht ihn keiner');
});
