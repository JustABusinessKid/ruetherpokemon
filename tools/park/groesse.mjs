// Park-Welt: Was kosten 560 × 560 Felder im Rahmen? Misst in einem frischen Prozess Laden, Gitter, Wegsuche, Spielzustand und Speicher.
//   node --expose-gc tools/park/groesse.mjs        letzte Zeile = JSON mit den Messwerten (test/park/karte.test.mjs gibt sie aus)
// Zeiten hängen von der Last des Rechners ab; der Test prüft darum keine Zeit.
import { statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const pfad = p => fileURLToPath(new URL(`../../${p}`, import.meta.url)), mb = n => +(n / 1048576).toFixed(1), ms = n => +n.toFixed(1);
const heap = () => { globalThis.gc?.(); return process.memoryUsage().heapUsed; }, alles = () => { const m = process.memoryUsage(); return m.heapUsed + m.external; };
const M = {};
M['park.gen.js (Karte), kB'] = Math.round(statSync(pfad('js/park/karten/park.gen.js')).size / 1024);
M['park.gen.js (Orte), kB'] = Math.round(statSync(pfad('js/park/orte/park.gen.js')).size / 1024);

let h0 = heap(), t0 = performance.now();
const karte = (await import('../../js/park/karten/park.gen.js')).default;
M['Karte laden, ms'] = ms(performance.now() - t0); M['Karte im Speicher, MB'] = mb(heap() - h0);
h0 = heap(); t0 = performance.now();
const ORTE = (await import('../../js/park/orte/park.gen.js')).default;
M['Orte laden, ms'] = ms(performance.now() - t0); M['Orte im Speicher, MB'] = mb(heap() - h0);
M['Orte'] = Object.keys(ORTE).length; M['Stellen'] = Object.values(ORTE).reduce((n, o) => n + Object.values(o.spots).reduce((a, l) => a + l.length, 0), 0);

// der Rahmen: Gitter (begehbar je Feld, Taschen unter 30 Feldern zu) und die Wegsuche der Figuren und der Reiseplanung (js/ibiza/figuren.js, js/quest/path.js)
const F = await import('../../js/ibiza/figuren.js');
t0 = performance.now(); const G = F.gitter(karte); M['F.gitter, ms'] = ms(performance.now() - t0);
t0 = performance.now(); const W = { N: F.baueNetz({ park: karte }) }; M['F.baueNetz (nur diese Karte), ms'] = ms(performance.now() - t0);
const ziel = ORTE['park.hansaplatz'].spots.treff[0], von = F.naheFrei(G, 30, 548, 9), nord = ORTE['park.sammelplatz-nord'].spots.treff[0];
const suche = (a, b) => { const t = performance.now(), legs = F.reiseweg(W, { karte: 'park', x: a[0], y: a[1] }, { karte: 'park', x: b[0], y: b[1] }), w = legs.length ? F.wegVon(W, legs[0]) : null; return [performance.now() - t, w]; };
h0 = alles();
let [dt, w] = suche(von, ziel);
M['Wegsuche Parkplatz Südwest → Hansaplatz, ms'] = ms(dt); M['Wegsuche Parkplatz Südwest → Hansaplatz: Felder'] = w ? w.pts.length : 0; M['Wegsuche Parkplatz Südwest → Hansaplatz: Meter'] = w ? Math.round(w.len * karte.welt.massstab) : 0;
M['Puffer der Wegsuche (bleiben liegen), MB'] = mb(alles() - h0);
[dt, w] = suche(von, nord); // über den ganzen Parkplatz und um den Park herum
M['Wegsuche Parkplatz Südwest → Sammelplatz Nord, ms'] = ms(dt); M['Wegsuche Parkplatz Südwest → Sammelplatz Nord: Meter'] = w ? Math.round(w.len * karte.welt.massstab) : 0;
[dt, w] = suche(von, ziel); M['dieselbe Wegsuche noch einmal (aus dem Zwischenspeicher), ms'] = ms(dt);

// die Ansicht: Spielzustand der Engine (fünf Felder je 8 Byte je Kartenfeld, Zeichen je Feld, ein Objekt je Tür)
const { createQuest } = await import('../../js/quest/engine.js'), { pickSetup } = await import('../../js/quest/missions.js'), { makeFighter } = await import('../../js/battle.js'), { RUETHER_BY_ID } = await import('../../js/data.js');
const team = ['christian', 'hildegard', 'viktor'].map(id => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level: 5 }));
h0 = alles(); t0 = performance.now();
const st = createQuest({ mission: karte, setup: pickSetup(karte, () => 0), team, rng: () => 0.5 });
M['createQuest (Spielzustand), ms'] = ms(performance.now() - t0); M['Spielzustand, MB'] = mb(alles() - h0);
M['Spielzustand: Türobjekte'] = st.objs.length; M['Spielzustand: Figuren am Start'] = st.units.map(u => `${u.x}/${u.y}`).join(' ');

// Licht bei Nacht: Lampen aus Stellen und Mauern, Wasserflächen (js/ibiza/licht.js; braucht die eingetragene Karte)
const K = await import('../../js/park/index.js'), { lichtquellen } = await import('../../js/ibiza/licht.js'), rows = karte.layouts[0].map;
t0 = performance.now(); const Q = lichtquellen('park', G.w, G.h, (x, y) => rows[y][x], ORTE);
M['lichtquellen, ms'] = ms(performance.now() - t0); M['Lampen bei Nacht'] = Q.lampen.length; M['Wasserfelder als Becken / als Meer'] = `${Q.becken.size} / ${Q.meer.size}`;
// Türliste der Jagd: derselbe Ausdruck wie js/ibiza/welt.js 232 (jedes Feld gegen jedes Zeichen der Legende), einmal je Flucht
t0 = performance.now(); const z = Object.keys(karte.legend), T = rows.flatMap((r, y) => [...r].flatMap((c, x) => (z.includes(c) ? [[x, y]] : [])));
M['Türliste der Jagd (welt.js 232), ms'] = ms(performance.now() - t0); M['Türliste: Türen'] = T.length;
M['Karte ist draußen (K.aussen), Maßstab, Name'] = `${K.aussen('park')}, ${K.massstab('park')}, ${K.kartenName('park')}`;
M['Prozess am Ende: Heap / gesamt, MB'] = `${mb(process.memoryUsage().heapUsed)} / ${mb(process.memoryUsage().rss)}`;
console.log(JSON.stringify(M));
