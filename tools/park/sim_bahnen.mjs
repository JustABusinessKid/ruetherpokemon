// Park-Simulation, Modul bahnen: erzeugt die abgeleiteten Daten unter js/park/sim/bahnen/.
//   node tools/park/sim_bahnen.mjs            alles: strecken.gen.js, linien.gen.js, stuetzen.gen.js und tools/park/sim_bahnen_aenderungen.json
//   node tools/park/sim_bahnen.mjs --bericht  dazu die Messwerte als Text
// Quelle: js/park/daten.gen.js (PARK, bleibt unberührt), tools/park/data/imaginelane-karte.json (Raster), sim_bahnen_plan.mjs (Betriebsplan).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PARK } from '../../js/park/daten.gen.js';
import { profil } from '../../js/park/sim/bahnen/physik.js';
import { kurve } from '../../js/park/sim/bahnen/kurve.js';
import { blocklauf, kuerzesterTakt } from '../../js/park/sim/bahnen/bloecke.js';
import { PLAN } from './sim_bahnen_plan.mjs';
import { baueBahn, rundungAusgleichen, definiere, verstoesse, kennzahlen, suche, r2 } from './sim_bahnen_strecke.mjs';
import { baueLinien } from './sim_bahnen_linien.mjs';
import { baueStuetzen, EIGEN, inVieleck, abstandZu, feldAbstand } from './sim_bahnen_stuetzen.mjs';

const HIER = path.dirname(fileURLToPath(import.meta.url)), ZIEL = path.join(HIER, '..', '..', 'js', 'park', 'sim', 'bahnen');
const KARTE = JSON.parse(fs.readFileSync(path.join(HIER, 'data', 'imaginelane-karte.json'), 'utf8'));
const bericht = process.argv.includes('--bericht'), log = (...a) => console.log(...a);
const r3 = (x) => Math.round(x * 1000) / 1000;
const C1 = Object.fromEntries(PARK.tabellen.detailbuch.find((t) => t.ueber.startsWith('C1')).zeilen.map((z) => [z[0], { plaetze: parseInt(z[1], 10), takt: parseInt(z[2], 10), proStunde: parseInt(z[3].replace('.', ''), 10), groesse: z[4] }]));

// ── 1. Die sieben Schienenbahnen ────────────────────────────────────────────────────────────────────────────────────────
const STRECKEN = {}, AENDERUNGEN = {}, PROFILE = {};
// Raum für das Entflechten: Durchgang über begehbaren Feldern (außerhalb der eigenen Gebäude), Hallendach, fertige Nachbarbahnen
const RASTER = KARTE.aussen.raster, FELD = 1.28, feldZeichen = (cx, cy) => (RASTER[cy] || '')[cx] || '#';
const raumFuer = (id) => {
  const eigen = Object.keys(EIGEN[id] || {}).map((k) => PARK.orte[k]), halle = PARK.bahnen.find((b) => b.id === id).inHalle ? PARK.orte.polarhalle.hoehe - 2.5 : Infinity;
  const fremd = Object.values(PARK.orte).filter((o) => o.hoehe && o.umriss.length >= 3 && !eigen.includes(o));
  // kleinste Schienenhöhe an einem Ort: Dach fremder Gebäude plus Lichtraum, Durchgang über begehbaren Feldern plus Lichtraum
  const mindest = (x, y) => {
    let h = -Infinity, art = '';
    for (const o of fremd) { if (Math.abs(o.umriss[0][0] - x) > 150 || Math.abs(o.umriss[0][1] - y) > 150) continue; const d = Math.max(0, abstandZu(x, y, o.umriss) - 0.3); if (d < 2.5 && o.hoehe + Math.sqrt(6.25 - d * d) > h) { h = o.hoehe + Math.sqrt(6.25 - d * d); art = 'g'; } }
    if (eigen.some((o) => inVieleck(x, y, o.umriss))) return [h, art];
    const cx = Math.floor(x / FELD), cy = Math.floor(y / FELD);
    if (h < 7.6) for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if ('.,=_DP'.includes(feldZeichen(cx + i, cy + j)) && feldAbstand(x, y, cx + i, cy + j) < 2.6) return [7.6, 'w'];
    return [h, art];
  };
  const hindernisse = []; for (const [o, { K }] of Object.entries(PROFILE)) for (let q = 0; q < K.m; q += 2) hindernisse.push([K.x[q], K.y[q], K.z[q]]);
  return { mindest, decke: halle, hindernisse };
};
const REIHE = ['bahn-dive', 'bahn-mlc', 'bahn-inka', 'bahn-familie', 'bahn-schweber', 'bahn-eis', 'bahn-flug']; // Durch das Eis vor dem Flug: Der Flug weicht aus
for (const b of REIHE.map((id) => PARK.bahnen.find((x) => x.id === id))) {
  const plan = PLAN[b.id], c1 = C1[plan.tabelle], t0 = performance.now();
  if (c1.plaetze !== plan.plaetze) throw new Error(`${b.id}: Plätze im Plan (${plan.plaetze}) und im Detailbuch C1 (${c1.plaetze}) verschieden`);
  log(`${b.id} (${b.name})`);
  let def, K, P, punkte, grund = new Map(), zusatz = [];
  if (plan.seil) { // Gondeln am Umlaufseil: festes Tempo, Abstand der Gondeln = Takt
    punkte = rundungAusgleichen(b.linie.map((p) => [...p])).map((p) => p.map(r3)); K = kurve(punkte, 0.5);
    const tempo = K.L / (plan.gondeln * c1.takt);
    def = { punkte, start: r2(suche(K, plan.start)), abschnitte: [], seil: tempo, wagen: 1, wagenLaenge: 0, rollen: [], kopf: [] };
    P = profil(def, K);
  } else {
    const erg = baueBahn(plan, b.linie, { log: bericht ? log : undefined, raum: raumFuer(b.id) });
    ({ grund, zusatz } = erg); punkte = erg.punkte.map((p) => p.map(r3)); // ab hier mit den Zahlen, die in der Datei stehen
    ({ def, K } = definiere(plan, punkte, zusatz, plan.figuren)); P = profil(def, K);
    if (P.steht >= 0 || verstoesse(P).length) throw new Error(`${b.id}: ${verstoesse(P).length} Stellen über der Grenze, Zug steht bei ${P.steht}`);
  }
  // Änderungen: jeder Punkt, der nicht mehr dort liegt, wo PARK ihn hat
  const liste = []; let groesste = 0, bei = -1;
  punkte.forEach((p, i) => { const o = b.linie[i], d = Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]); if (d < 0.0005) return; if (d > groesste) { groesste = d; bei = i; }
    liste.push([i, o, p.map(r3), grund.get(i) ? grund.get(i) + ' (nach Ausgleich der Rundung)' : 'Rundung der Quelle auf 0,1 m ausgeglichen, damit die Krümmung nicht zittert']); });
  AENDERUNGEN[b.id] = liste;
  // Blöcke: Jeder endet an einem Haltepunkt. Dort steht die Zugmitte (mitte); die Grenze (von, bis) liegt 1 m vor der Zugspitze,
  // damit der haltende Zug mit allen Wagen in seinem Block bleibt. Haltepunkte liegen mindestens Zuglänge + 2 m auseinander.
  const { m, ds, q0 } = P, sVon = (i) => r2((((q0 + i) % m) * ds)), A = def.abschnitte.map((a, k) => ({ ...a, k }));
  const schritt = (s) => (((Math.round(s / ds) - q0) % m) + m) % m;
  let bloecke = null, zuege = plan.zuege, taktMin = [], lauf = null;
  if (!plan.seil) {
    const grenzen = [{ i: 0, name: A[0]?.name || 'Ausfahrt' }];
    const zug = plan.wagen * plan.wagenLaenge, vorn = Math.ceil((zug / 2 + 1) / ds), platz = Math.ceil((zug + 2) / ds);
    const dazu = (i, name, wart) => { if (i >= grenzen[grenzen.length - 1].i + platz && i <= m - platz) grenzen.push({ i, name, wart }); else if (i > grenzen[grenzen.length - 1].i && i < m) log(`  kein Haltepunkt bei ${sVon(i)} m (${name}): Der Block wäre kürzer als der Zug mit 2 m Abstand`); };
    for (const a of A) { const i0 = schritt(a.von); let i1 = schritt(a.bis); if (i1 <= i0) i1 = m;
      if (a.art === 'lift') { dazu(i0, a.name); dazu(i1, 'Fahrt'); } else if (a.art === 'halt') dazu(i1, 'Fahrt'); else if (a.art === 'launch') dazu(i0, a.name); else if (a.art === 'bremse') dazu(i1, 'Warteposition', true); }
    const lang = vorn + Math.ceil(zug / 2 / ds); // so weit fährt die Zugmitte, bis der letzte Wagen über der Grenze ist
    bloecke = grenzen.map((g, k) => { const e = k + 1 < grenzen.length ? grenzen[k + 1].i : m;
      const qe = (q0 + e) % m;
      return { name: k === grenzen.length - 1 ? 'Station' : g.name, halt: [r2(K.x[qe]), r2(K.y[qe]), r2(K.z[qe])], wart: grenzen[k + 1]?.wart, mitte: sVon(e % m), von: sVon(g.i + vorn), bis: sVon(e + vorn), zeit: r2(P.tAb[e] - P.tAb[g.i] - (e === m ? P.tAb[m] - P.tAn[m] : 0)), raeumt: r2(Math.max(1, e + lang <= m ? P.tAn[e + lang] - P.tAb[e] : P.tAn[lang])) }; });
    const S = { bloecke, plaetze: plan.plaetze, mindesthalt: plan.mindesthalt ?? 25 };
    // Züge: Vorgabe aus dem Detailbuch (drei Züge) oder die kleinste Zahl, die den Takt ohne Halt auf der Strecke hält
    if (!zuege) for (zuege = 1; zuege < bloecke.length - 1; zuege++) { const l = blocklauf(S, { takt: c1.takt, zuege }); if (l.abfahrten >= Math.floor(3600 / c1.takt)) break; }
    for (let z = 1; z < bloecke.length; z++) taktMin.push(r2(kuerzesterTakt(S, z)));
    lauf = blocklauf(S, { takt: c1.takt, zuege });
  }
  const mess = kennzahlen(P);
  STRECKEN[b.id] = {
    name: b.name, tabelle: plan.tabelle, art: plan.seil ? 'seil' : 'schiene', inHalle: b.inHalle, plaetze: plan.plaetze, takt: c1.takt, proStunde: c1.proStunde, groesse: c1.groesse,
    zuege: plan.seil ? plan.gondeln : zuege, wagen: plan.wagen, wagenLaenge: plan.wagenLaenge, haengend: !!plan.haengend, liegend: !!plan.liegend, mindesthalt: plan.mindesthalt ?? 25,
    reibung: plan.reibung, luft: plan.luft, seil: def.seil ? r3(def.seil) : undefined, start: def.start,
    abschnitte: def.abschnitte.map(({ art, von, bis, tempo, ziel, dauer, ab, auf, name, auto }) => ({ art, von, bis, tempo, ziel: ziel && r3(ziel), dauer, ab, auf, name, auto })),
    rollen: def.rollen, kopf: def.kopf, bloecke, taktMin, soll: plan.soll, mess, szenen: plan.szenen, punkte: punkte.map((p) => p.map(r3)),
  };
  PROFILE[b.id] = { K, P, def };
  log(`  Länge ${mess.laenge} m (Auftrag ${plan.soll.laenge}), Fahrzeit ${mess.fahrzeit} s, Höchsttempo ${mess.tempoKmh} km/h${plan.soll.tempo ? ' (Auftrag ' + plan.soll.tempo + ')' : ''}, g +${mess.gHoch} / ${mess.gTief} / quer ${mess.gQuer}, Inversionen ${mess.inversionen}, Höhe ${mess.hoehe} m`);
  log(`  ${liste.length} Punkte verschoben, größte Verschiebung ${r2(groesste)} m (Punkt ${bei}); ${zusatz.length} gesetzte Antriebe`);
  if (lauf) log('  Blöcke: ' + bloecke.map((x) => `${x.name} ${x.von}–${x.bis} m ${x.zeit} s (räumt ${x.raeumt} s)`).join(' | '));
  if (lauf) log(`  ${bloecke.length} Blöcke, ${zuege} Züge: ${lauf.abfahrten} Abfahrten/h = ${lauf.gaeste} Gäste/h (Tabelle ${c1.proStunde}), Halte auf der Strecke ${lauf.halteStrecke} (${lauf.warteStrecke} s), Warten vor der Station ${lauf.warteVorStation} s, höchstens ${lauf.maxImBlock} Zug je Block; kürzester Takt je Zugzahl ${taktMin.join(' / ')} s  [${(performance.now() - t0).toFixed(0)} ms]`);
}

// ── 2. Boote, Themenfahrten, Turm ───────────────────────────────────────────────────────────────────────────────────────
const LINIEN = baueLinien(PARK, KARTE, C1, log);

// ── 3. Stützen und Lichtraum ────────────────────────────────────────────────────────────────────────────────────────────
const { STUETZEN, LICHTRAUM } = baueStuetzen(PARK, KARTE, PROFILE, LINIEN, log);

// ── Schreiben ───────────────────────────────────────────────────────────────────────────────────────────────────────────
const kopf = (was) => `// Erzeugt von tools/park/sim_bahnen.mjs. Nicht von Hand ändern.\n// ${was}\n`;
const schreibe = (name, text) => { fs.mkdirSync(ZIEL, { recursive: true }); fs.writeFileSync(path.join(ZIEL, name), text.replace(/\r\n/g, '\n'), 'utf8'); log(`${name}: ${Buffer.byteLength(text)} Bytes`); };
const js = (o) => JSON.stringify(o, (k, v) => (v === undefined ? undefined : v));
schreibe('strecken.gen.js', kopf('Gefahrene Strecken der sieben Schienenbahnen: Verlaufspunkte [x, y, Höhe] in Metern nach Ausgleich und Entschärfung, Abschnitte, Blöcke, Messwerte. PARK.bahnen bleibt unberührt.')
  + PARK.bahnen.map((b) => `const ${b.id.replace(/-/g, '_')} = ${js(STRECKEN[b.id])};\n`).join('')
  + `export const STRECKEN = { ${PARK.bahnen.map((b) => `'${b.id}': ${b.id.replace(/-/g, '_')}`).join(', ')} };\nexport default STRECKEN;\n`);
const gruende = [...new Set(Object.values(AENDERUNGEN).flatMap((l) => l.map((a) => a[3])))];
fs.writeFileSync(path.join(HIER, 'sim_bahnen_aenderungen.json'), JSON.stringify({ hinweis: 'Erzeugt von sim_bahnen.mjs. Jede Änderung an den Verlaufspunkten: [Punkt, vorher (PARK), nachher (gefahren), Nummer des Grunds].', gruende,
  bahnen: Object.fromEntries(Object.entries(AENDERUNGEN).map(([id, l]) => [id, l.map(([i, o, p, g]) => [i, o, p, gruende.indexOf(g)])])) }).replace(/\],\[(?=\d+,\[)/g, '],\n[') + '\n', 'utf8');
schreibe('linien.gen.js', kopf('Fahrlinien der Boote, Themenfahrten und des Turms in Metern. Wo PARK keine Linie hat, liegt sie im Umriss des Gebäudes (Annahme, siehe docs/park/sim-bahnen.md).')
  + `export const LINIEN = {\n${Object.entries(LINIEN).map(([id, l]) => `  '${id}': ${js(l)}`).join(',\n')}\n};\nexport default LINIEN;\n`);
schreibe('stuetzen.gen.js', kopf('Stützen je Bahn als [x, y, Höhe an der Schiene, Fuß x, Fuß y] und das Ergebnis der Lichtraumprüfung gegen das Raster der Karte.')
  + `export const STUETZEN = {\n${Object.entries(STUETZEN).map(([id, l]) => `  '${id}': ${js(l)}`).join(',\n')}\n};\nexport const LICHTRAUM = ${JSON.stringify(LICHTRAUM, null, 1)};\nexport default STUETZEN;\n`);
