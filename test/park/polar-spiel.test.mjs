// Park-Paket „polar“: Kälte, Deckel, Schleuse, Decke, Forschungslager, Entdeckungen, so wie man sie im Spiel erreicht
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import * as F from '../../js/ibiza/figuren.js';
import { setSimulation } from '../../js/park/simwelt.js';
import polar from '../../js/park/polar/index.js';
import { summe, zeilen } from '../../js/park/kueche/zettel.js';
import { ALBUM, MOTIVE, SCHALEN, brennt, clean, st, beiMaschinen } from '../../js/park/polar/grund.js';
import { FEUER } from '../../js/park/bild/karten.gen.js';
import { kletterer } from '../../js/park/polar/wand.js';
import { KALT, UMHANG, schritt, gradSchleuse } from '../../js/park/polar/kaelte.js';
import { kalt as kaltAtem } from '../../js/park/bild/polar.js';
import { decke, stelleDecke, helligkeit } from '../../js/park/polar/decke.js';
import { schleusenklang, kuehlhausklang, glut, uebergang } from '../../js/park/polar/klang.js';
import { meldung, offene, BOHRT, zeig } from '../../js/park/polar/lager.js';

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

test('Polar: Zustände folgen der Kälte, Schokolade kommt auf Brunas Deckel, und der ist der Eigentümerzettel', () => {
  const T = an('12:00', 'park', 394, 238, { sats: 200_000 });
  T.welt.stelle({ werte: { [KALT]: 80, satt: 80 } }); assert.ok(K.aktivVon(T.welt.stand).includes('polar-durchgefroren')); zu(T);
  T.welt.punkt('polar-wagen'); assert.equal(T.welt.blatt.art, 'karte'); const vorher = T.e.sats;
  T.welt.bestelle('polar-s-schoko-gross'); T.welt.takt(31_000); zu(T);
  assert.ok(kalt(T) < 20, `die große Tasse: ${kalt(T)}`); assert.ok(K.aktivVon(T.welt.stand).includes('polar-aufgewaermt')); assert.ok(hat(T, 'schokolade'));
  assert.equal(T.e.sats, vorher, 'nichts wird einzeln abgebucht'); const n = summe(T.welt.kontext()); assert.ok(n > 0);
  T.welt.punkt('polar-wagen'); T.welt.bestelle('polar-s-waffel'); T.welt.takt(31_000); zu(T);
  assert.equal(summe(T.welt.kontext()), 12 * 3, 'je Kopf eine große Tasse und eine Waffel');
  T.welt.sprich('polar-bruna'); if (T.welt.blatt.wahl.some(o => /schauen/.test(o.text))) { waehle(T, /schauen/); zu(T); T.welt.sprich('polar-bruna'); }
  assert.match(T.welt.blatt.text, /Auf dem Deckel: 3 × Große Schokolade, 3 × Herzwaffel/); assert.ok(!T.welt.blatt.wahl.some(o => /zahlen/i.test(o.text)), 'bezahlt wird bei Bruna nie'); assert.equal(T.e.sats, vorher); assert.match(zeilen(T.welt.kontext())[0], /Brunas Schokoladenwagen\), 19,50 €/);
  waehle(T, /Spülen helfen/); zu(T); T.welt.sprich('polar-bruna'); assert.ok(!T.welt.blatt.wahl.some(o => /Spülen/.test(o.text)), 'einmal am Tag');
});

test('Polar: Umhang bei Runa, zurück bei Lauritz; wer ihn behält, zahlt ihn am Morgen über den Zettel', () => {
  const T = an('12:00', H, 72, 33); T.welt.sprich('polar-runa'); waehle(T, /anziehen/); zu(T);
  assert.equal(T.welt.stand.tasche[UMHANG], 3, 'einer für jeden'); assert.ok(hat(T, 'umhang'));
  T.welt.sprich('polar-runa'); waehle(T, /zurückgeben/); zu(T); assert.ok(!T.welt.stand.tasche[UMHANG]);
  T.welt.sprich('polar-runa'); waehle(T, /anziehen/); zu(T); T.welt.stelle({ versatz: undefined }); T.vor(1440); assert.ok(!T.welt.stand.tasche[UMHANG], 'am nächsten Morgen weg'); assert.match(zeilen(T.welt.kontext()).join(), /3 × Umhang der Eisbar, nicht zurückgebracht \(Leihgabe\), 75 €/);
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
  for (const r of [...wind, ]) assert.ok(r.laut >= 0 && r.laut <= 1 && r.tief > 0, JSON.stringify(r));
  assert.ok(glut(345, 280) < 0.15 && glut(327, 296) > 0.85);
  for (let i = 0; i <= 40; i++) { v.u.x = 345 - 19 * i / 40; v.u.y = 279.5 + 17 * i / 40; T.welt.takt(300); } assert.ok(hat(T, 'kuehlhaus')); assert.equal(uebergang(T.welt.kontext()), false, 'zählt einmal je Durchgang');
});

test('Polar: Das Polarlicht wandert, blendet über, ist nachts gedimmt und lässt sich stellen; ohne Strom bleibt es dunkel', () => {
  const l = (min, ms = min * 5000) => ({ min, ms, tag: 3 }), farben = new Set(); let alt = null;
  for (let m = 330; m < 1740; m += 0.25) { const d = decke(l(m)); farben.add(d.farbe); assert.ok(d.an >= 0.3 && d.an <= 1 && d.k >= 0 && d.k <= 1); if (alt) assert.ok(d.farbe === alt.farbe && d.form === alt.form ? true : d.k < 0.1 && d.vorher.farbe === alt.farbe, `Sprung um ${m}`); alt = d; }
  assert.equal(farben.size, 3); assert.ok(helligkeit(720) === 1 && helligkeit(1410) < 0.4, 'gedimmter Nachtmodus');
  assert.equal(decke(l(720), null, 'aus').an, 0); assert.ok(decke(l(720), null, 'notlicht').an < 0.2);
  const S = clean(); stelleDecke(S, l(720), { form: 'krone', farbe: 'gruen' }); assert.equal(decke(l(721), S.decke).form, 'krone'); assert.notEqual(decke(l(745), S.decke).form, 'krone', 'nach zwanzig Minuten läuft es wieder von allein');
  assert.equal(clean({ decke: { form: 'quatsch', farbe: 'gruen' } }).decke, null);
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

test('Polar: Feuerschalen brennen, sobald Ole da war, bis eine halbe Stunde nach Parkschluss; davor sagt die Schale, wann', () => {
  const um = (min, jahr) => ({ l: { min }, s: { flags: jahr ? { 'eigentuemer-jahreszeit': jahr } : {}, pakete: {} } }), an5 = (min, jahr) => SCHALEN.filter((_, i) => brennt(um(min, jahr), i)).length;
  assert.deepEqual([1079, 1083, 1087, 1091, 1095, 1099, 1229, 1235, 1243, 1251, 1258, 1267].map(m => an5(m)), [0, 1, 2, 3, 4, 5, 5, 4, 3, 2, 1, 0], 'eins nach dem anderen, an und aus');
  assert.deepEqual([1300, 1409, 1447].map(m => an5(m, 'halloween')), [5, 5, 0]); assert.deepEqual([1109, 1147].map(m => an5(m, 'fruehling')), [5, 0]);
  assert.equal(SCHALEN.length, 5); const G = an('12:00', 'park', 396, 240).welt.figuren.N.G.park;
  for (const [i, [x, y, vor]] of SCHALEN.entries()) {
    assert.ok(FEUER.some(([fx, fy, , , an]) => an && Math.hypot(fx / 32 - x, fy / 32 - y) < 0.05), `${i}: Dort steht auf der Karte ein Feuer`); assert.ok(!beiMaschinen(x, y), `${i}: liegt in der Polarlichterwelt`);
    const d = Math.hypot(vor[0] + 0.5 - x, vor[1] + 0.5 - y); assert.ok(G.frei(...vor) && d > 1.4 && d < 3.4, `${i}: davor ist Platz, nicht im Feuer und nah genug zum Wärmen (${d})`);
    for (const [zeit, art] of [['19:00', 'akt'], ['12:00', 'rede']]) { // antippen wie mit dem Finger
      const T = an(zeit, 'park', ...vor), u = T.welt.tipp(x, y); assert.ok(u, `${i}: der Tipp trifft`); const bis = () => { for (let n = 0; n < 8 && !T.welt.blatt; n++) T.welt.takt(250); }; bis(); if (T.welt.blatt?.name === 'Wen oder was?') { waehle(T, /^(Feuerschale|Großes Feuer)$/); bis(); } /* ein Gast steht davor */ assert.equal(T.welt.blatt?.art, art, `Schale ${i} um ${zeit}`);
      if (art === 'rede') { assert.match(T.welt.blatt.text, /18 Uhr/); continue; }
      T.welt.takt(500); const q = T.welt.kontext().stehen(); assert.ok(q.every(([a, b]) => Math.hypot(a - x, b - y) > 1), `${i}: Keiner steht in der Schale`);
      if (!i) { for (let n = 0; n < 400 && !hat(T, 'feuer'); n++) { T.welt.takt(500); T.e.t += 500; } assert.ok(hat(T, 'feuer')); }
    }
  }
});

test('Polar: Fotomotive nur im richtigen Moment, Abdrücken zählt einmal', () => {
  const T = an('12:00', H, 63, 41), S = st(T.welt.kontext());
  for (const f of ['gruen', 'blau', 'violett']) { S.decke = { form: 'vorhang', farbe: f, ab: T.welt.lage.ms - 60_000, bis: T.welt.lage.ms + 600_000 }; for (const g of ['gruen', 'blau', 'violett']) if (g !== f) assert.ok(!T.welt.punkt(`polar-motiv-${g}`), `${g} bei ${f}`); T.welt.punkt(`polar-motiv-${f}`); waehle(T, /Abdrücken/); zu(T); assert.ok(hat(T, f, MOTIVE), f); assert.ok(!T.welt.punkt(`polar-motiv-${f}`), 'einmal'); }
  S.decke = { form: 'krone', farbe: 'gruen', ab: T.welt.lage.ms - 60_000, bis: T.welt.lage.ms + 600_000 }; T.welt.punkt('polar-motiv-krone'); waehle(T, /stellen sich/); zu(T); assert.ok(hat(T, 'krone', MOTIVE));
});

test('Polar: Ole zündet an, die Frierenden bekommen Schokolade, nachts kommt der Fuchs', () => {
  const O = an('18:06', 'park', 397, 240, { rng: () => 0.01 }); O.welt.sprich('polar-ole'); waehle(O, /auch mal/); zu(O); assert.ok(hat(O, 'anzuenden'));
  O.welt.sprich('polar-frost'); waehle(O, /Streicheln/); zu(O); assert.ok(hat(O, 'frost'));
  const G = an('12:00', 'park', 397, 240); G.welt.sprich('polar-frierer-1'); assert.ok(G.welt.blatt.wahl.find(o => /Zwei Umhänge/.test(o.text)).aus, 'ohne Umhänge grau, mit Grund'); waehle(G, /Zwei heiße/); assert.equal(G.welt.blatt.name, 'Bruna', 'Bruna bringt sie selbst'); zu(G); assert.ok(hat(G, 'frierer')); assert.ok(summe(G.welt.kontext()) > 0); G.welt.sprich('polar-frierer-1'); assert.match(G.welt.blatt.text, /Schokolade hat uns gerettet/);
  const U = an('12:00', 'park', 397, 240); K.wirke({ gib: { [UMHANG]: 3 } }, U.welt.kontext()); U.welt.sprich('polar-frierer-1'); waehle(U, /Zwei Umhänge/); zu(U); assert.equal(U.welt.stand.tasche[UMHANG], 1); U.welt.sprich('polar-frierer-1'); assert.match(U.welt.blatt.text, /Umhänge haben uns gerettet/);
  const N = an('22:30', H, 71, 66, { rng: () => 0.01 }); N.welt.sprich('polar-fuchs'); waehle(N, /still hocken/); for (let i = 0; i < 40 && !hat(N, 'fuchs'); i++) { N.welt.takt(1000); N.e.t += 1000; } assert.ok(hat(N, 'fuchs'));
  const M = an('12:00', H, 71, 66); assert.equal(F.stand(M.welt.figuren, F.figur(M.welt.figuren, 'polar-fuchs'), M.welt.lage)?.karte ?? null, null, 'tagsüber sieht ihn keiner');
});

test('Polar: Die beiden Frierenden bleiben zusammen, Ole geht um sechs von Feuer zu Feuer', () => {
  const wo = (T, id) => F.stand(T.welt.figuren, F.figur(T.welt.figuren, id), T.welt.lage);
  for (const zeit of ['10:45', '11:30', '13:00', '13:58', '15:00']) { const T = an(zeit, 'park', 397, 238), a = wo(T, 'polar-frierer-1'), b = wo(T, 'polar-frierer-2'), d = Math.hypot(a.x - b.x, a.y - b.y); assert.equal(a.karte, b.karte); assert.ok(d > 0.3 && d < 1.6, `${zeit}: ${d.toFixed(1)} Felder`); }
  const nah = SCHALEN.map(() => 99), T = an('18:00', 'park', 397, 238);
  for (let m = 0; m < 20; m += 0.25) { zu(T); T.vor(0.25); const q = wo(T, 'polar-ole'); SCHALEN.forEach(([x, y], i) => { nah[i] = Math.min(nah[i], Math.hypot(q.x - x, q.y - y)); }); }
  assert.ok(nah.every(d => d < 3.4), `Oles Abstand zu jedem Feuer: ${nah.map(d => d.toFixed(1))}`);
});

test('Polar: Im Reich der Maschinen ist es warm, auch wo das Rechteck der Polarlichterwelt hinreicht; im ganzen Dorf ist es kalt', () => {
  const T = testWelt(), v = T.view('park', 396, 240), G = T.welt.figuren.N.G.park, n = { kalt: 0, warm: 0 }; T.welt.stelle({ zeit: '12:00' });
  const U = polar.umwelt[0].wenn; // Dorf
  for (let y = 226; y <= 350; y += 3) for (let x = 302; x <= 456; x += 3) { if (!G.frei(x, y)) continue; v.u.x = x + 0.5; v.u.y = y + 0.5; T.welt.takt(300); const k = T.welt.kontext(), tor = k.orte.has('park.tor-kohle'), glut = beiMaschinen(x + 0.5, y + 0.5); assert.equal(U(k), !tor && !glut, `${x}, ${y}`); if (glut) assert.ok(!kaltAtem('park', x + 0.5, y + 0.5), `Atem bei ${x}, ${y}`); n[glut ? 'warm' : 'kalt']++; }
  assert.ok(n.kalt > 100 && n.warm > 15, JSON.stringify(n));
});

test('Polar: Jedes Fotomotiv hat einen Moment, in dem es da ist, und einen, in dem es fehlt', () => {
  const T = an('12:00', 'park', 397, 238), k = T.welt.kontext(), motive = polar.punkte.filter(p => p.id.startsWith('polar-motiv-')); assert.equal(motive.length, 14);
  const wetter = [k.l.wetter, { ...k.l.wetter, schnee: true, schoen: false }], da = new Map(motive.map(p => [p.id, new Set()])), S = st(k);
  for (const w of wetter) for (const form of [null, 'krone']) for (let min = 330; min < 1740; min += 5) { const l = { ...k.l, min, zeit: K.hhmm(min), ms: k.l.ms + (min - k.l.min) * K.MIN_MS, wetter: w }; S.decke = form && { form, farbe: 'gruen', ab: l.ms - 60_000, bis: l.ms + 600_000 }; const q = { ...k, l }; for (const p of motive) da.get(p.id).add(K.gilt(p.wenn, q)); }
  for (const [id, s] of da) assert.ok(s.has(true) && s.has(false), `${id}: ${[...s]}`);
  const wand = motive.find(p => p.id === 'polar-motiv-wand'); assert.equal(kletterer({ ...k.l, min: 1320 }).length, 0); assert.ok(!K.gilt(wand.wenn, { ...k, l: { ...k.l, min: 1320 } }), 'um 22 Uhr hängt keiner in der Wand');
});

test('Polar: Der Fuchs rennt weg, wenn das Knie knackt, und bleibt sitzen, wenn er vertraut', () => {
  for (const [wuerfel, was] of [[0.99, 'weg'], [0.01, 'bleibt']]) {
    const T = an('22:30', H, 71, 66, { rng: () => wuerfel }), W = T.welt.figuren, fig = F.figur(W, 'polar-fuchs'), wo = () => F.stand(W, fig, T.welt.lage), p0 = wo(), v = T.view(H, Math.floor(p0.x), Math.floor(p0.y) + 2);
    zu(T); T.welt.takt(16); zu(T); T.welt.sprich('polar-fuchs'); waehle(T, /still hocken/); assert.equal(zeig.fuchs, was); assert.match(T.welt.blatt.text, was === 'weg' ? /ist weg/ : /bleibt sitzen/);
    const start = wo(), lauf = n => { for (let i = 0; i < n; i++) { T.e.t += 100; T.welt.takt(100); } }; lauf(20); if (T.welt.blatt) T.welt.zu(); lauf(40);
    const p = wo(), d = Math.hypot(p.x - v.u.x, p.y - v.u.y); if (was === 'weg') assert.ok(d > 14, `aus dem Bild: ${d.toFixed(1)}`); else assert.ok(Math.hypot(p.x - start.x, p.y - start.y) < 0.6, 'sitzt noch da');
    if (was === 'bleibt') { v.u.x = 40; v.u.y = 40; lauf(300); assert.ok(!fig.lokal, 'geht die Gruppe, geht er seiner Wege'); } else { lauf(500); assert.ok(!fig.lokal, 'er kommt wieder'); }
    T.welt.verlaesst?.();
  }
});

test('Polar: Texte halten, was sie sagen: Bohrzeit, Skulptur, Logbuch, Wechsel der Decke', () => {
  assert.ok(BOHRT[1] < BOHRT[2] && BOHRT[2] < BOHRT[3]);
  for (const [n, re] of [[1, /^Zwei Meter/], [3, /^Dreißig Meter/]]) { const T = an('12:00', H, 71, 60); T.welt.punkt('polar-bohrer'); const m = T.welt.lage.min; waehle(T, re); for (let i = 0; i < 100; i++) { T.welt.takt(100); T.e.t += 100; } const um = T.welt.lage.min - m; assert.ok(um > BOHRT[n] && um < BOHRT[n] + 3, `${n}: ${um.toFixed(1)} Minuten`); }
  const S = an('13:00', H, 81, 25); S.welt.punkt('polar-skulptur'); assert.match(S.welt.blatt.text, /Bär/); assert.ok(K.stellen(`${H}.eisbar`, 'geraet', 'eisskulptur')[0][0] === 82.5, 'der Bär steht an der ersten Stelle (tools/park/innen_polar_halle.py)'); waehle(S, /natürlich/); assert.equal(S.welt.blatt.name, 'Runa', 'Runa kommt selbst');
  const L = an('12:00', H, 48, 22); L.welt.punkt('polar-logbuch'); assert.match(L.welt.blatt.text, /Tag 42[^.]*\. Danach ist Platz/); assert.match(polar.sammlungen[ALBUM].eintraege.find(e => e.id === 'polar-e-logbuch').text, /Tag 42/);
  assert.match(JSON.stringify(polar.figuren.find(f => f.id === 'polar-fotografin').rede), /alle zwanzig Minuten/); const a = decke({ min: 720, ms: 0, tag: 3 }), b = decke({ min: 740, ms: 0, tag: 3 }); assert.notEqual(a.farbe, b.farbe);
});

test('Polar: Ole steht am Feuer, wenn es angeht und wenn es ausgeht, auch zu Halloween; danach ist er weg', () => {
  for (const [jahr, aus] of [[null, 1230], ['halloween', 1410]]) {
    const T = an('17:58', 'park', 397, 238), wo = id => F.stand(T.welt.figuren, F.figur(T.welt.figuren, id), T.welt.lage); if (jahr) { T.welt.stelle({ flag: { 'eigentuemer-jahreszeit': jahr } }); T.vor(1); zu(T); }
    const k = () => T.welt.kontext(), an5 = () => SCHALEN.map((_, i) => brennt(k(), i)); let war = an5(); const wechsel = [];
    for (const [von, bis] of [[1079, 1102], [aus - 1, aus + 45]]) { T.welt.stelle({ zeit: K.hhmm(von) }); T.vor(0.1); zu(T); war = an5(); while (T.welt.lage.min < bis) { T.vor(0.2); zu(T); const jetzt = an5(); jetzt.forEach((b, i) => { if (b !== war[i]) { const q = wo('polar-ole'), f = wo('polar-frost'); wechsel.push(b); assert.ok(q && Math.hypot(q.x - SCHALEN[i][0], q.y - SCHALEN[i][1]) < 3.6, `${jahr}: Feuer ${i} geht ${b ? 'an' : 'aus'} um ${T.welt.lage.zeit}, Ole ist ${q && Math.hypot(q.x - SCHALEN[i][0], q.y - SCHALEN[i][1]).toFixed(1)} Felder weg`); assert.ok(f && Math.hypot(f.x - q.x, f.y - q.y) < 6, 'Frost geht mit'); } }); war = jetzt; } }
    assert.deepEqual(wechsel, [...Array(5).fill(true), ...Array(5).fill(false)]); assert.ok(!wo('polar-ole') && !wo('polar-frost'), 'Feierabend');
  }
});

test('Polar: „Umschauen“ in der Halle nennt von weitem, was man dort tun kann: Eiswand und Geräte des Lagers', () => {
  const T = an('14:00', H, 55, 75); T.welt.umschauen(); const l = T.welt.blatt.wahl.filter(o => /Ausprobieren/.test(o.klein)).map(o => o.text); for (const re of [/^Eiswand/, /^Funkgerät/, /^Polarlicht steuern/, /^Eisbohrer/]) assert.ok(l.some(t => re.test(t)), `${re}: ${l.join(', ')}`);
});
