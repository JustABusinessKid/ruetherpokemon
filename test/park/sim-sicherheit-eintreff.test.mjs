// Park-Simulation, Modul sicherheit: Abnahmepunkte 17 (Eintreffzeit) und 18 (Zählungen). Gemessen wird, nichts wird auf ein Soll gebogen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PARK } from './sim-hilfe.mjs';
import { rechne, alsDatei } from '../../tools/park/sim_sicherheit.mjs';
import { EINTREFF as E, eintreff, schichten, gangVerzug, eintreffLage } from '../../js/park/sim/sicherheit/eintreff.js';
import { FAHRT, fahrzeit } from '../../js/park/sim/sicherheit/gangnetz.js';
import { zaehlung, personal } from '../../js/park/sim/sicherheit/regeln.js';
import { mitte, zurLinie } from '../../js/park/sim/sicherheit/geo.js';

const frisch = rechne();
const S = schichten(), zellen = E.breite * E.hoehe;
const z = (n) => n.toLocaleString('de-DE');
const pz = (x) => x.toFixed(1).replace('.', ',');

test('eintreff.gen.js ist der Stand des Werkzeugs (aus dem Raster neu gerechnet)', () => {
  assert.equal(alsDatei(frisch), fs.readFileSync(new URL('../../js/park/sim/sicherheit/eintreff.gen.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n'));   // Git legt die Datei unter Windows mit CRLF ab
});

test('Gangnetz: Weglängen ab der Sicherheitszentrale stimmen mit den Angaben der Karte', (t) => {
  let groesste = 0;
  for (const p of E.mess.probe) { groesste = Math.max(groesste, Math.abs(p.json - p.graph)); assert.ok(Math.abs(p.json - p.graph) <= 2, `${p.name}: Karte ${p.json} m, Graph ${p.graph} m`); }
  assert.equal(E.mess.probe.length, 27);
  t.diagnostic(`27 Zugänge (23 Treppen, 4 Lifte), größte Abweichung ${groesste} m`);
});

test('Eine Kette von Hand nachgerechnet: Raum 2 bis oben am Haupteingang', (t) => {
  // Raummitte → nächster Punkt am Gang zu Fuß, dann mit dem Kart aus dem Stand bis zum Halt am Zugang, dann 8 Sekunden hinauf.
  const raum = mitte(PARK.gaenge.raeume.find((r) => r.name.startsWith('Bereitschaftsraum 2')).umriss);
  const am = zurLinie([[358, 461], [358, 493]], raum[0], raum[1]), fahrt = Math.hypot(am.p[0] - 358, am.p[1] - 493);
  const hand = am.d / E.annahmen.fussBereit + 2 * Math.sqrt(fahrt / FAHRT.beschl) + FAHRT.hubSek;
  const nr = E.zugaenge.findIndex((x) => x.name === 'Haupteingang');
  assert.equal(E.zugaenge[nr].tuerWegM, 0);
  assert.ok(Math.abs(hand - E.raeume[1].obenSek[nr]) < 0.15, `von Hand ${hand.toFixed(2)} s, Datei ${E.raeume[1].obenSek[nr]} s`);
  assert.ok(Math.abs(fahrzeit(fahrt, 0, 0) - 2 * Math.sqrt(fahrt / FAHRT.beschl)) < 1e-9);
  // 100 m frei: anfahren, 45 km/h halten, bremsen.
  assert.ok(Math.abs(fahrzeit(100, 0, 0) - (12.5 / 2.5 * 2 + (100 - 2 * 31.25) / 12.5)) < 1e-9);
  t.diagnostic(`zu Fuß zum Kart ${am.d.toFixed(1)} m, Fahrt ${fahrt.toFixed(1)} m, oben nach ${hand.toFixed(1)} s`);
});

test('Abnahmepunkt 17: Bereitschaft in 60 Sekunden an jedem Punkt, sonst Punkte nennen', (t) => {
  const b = E.mess.bereit;
  // Jede Zelle über 60 Sekunden steht in der Liste: Zählung aus den Schichten gegen die Listen.
  let ueber = 0, begehbar = 0;
  for (let c = 0; c < zellen; c++) { if (S.b1[c] === 255) continue; begehbar++; if (Math.min(S.b1[c], S.b2[c], S.b3[c]) > b.ziel) ueber++; }
  const genannt = b.ueber.park.length + b.ueber.umland.reduce((s, g) => s + g.zellen, 0);
  assert.equal(genannt, ueber, 'Zellen über 60 s in den Schichten und in der Liste');
  for (const [x, y, sek, ort] of b.ueber.park) { assert.ok(sek > b.ziel && ort.length > 3 && x > 0 && y > 0); assert.ok(Math.min(...eintreff(x, y).bereit) >= sek - 1, `${ort} ${x}/${y}`); }
  assert.equal(b.park.unter + b.park.ueber, b.park.felder);
  assert.equal(b.jeWelt.reduce((s, w) => s + w.felder, 0), b.park.felder);
  assert.ok(b.park.max >= b.ueber.park[0][2] - 1 && b.park.max <= b.ueber.park[0][2] + 1);
  // Keine Zeit kann unter dem liegen, was Hubzeit und der kürzeste Weg zum Kart verlangen.
  let kleinste = 255;
  for (let c = 0; c < zellen; c++) kleinste = Math.min(kleinste, S.b1[c], S.b2[c], S.b3[c]);
  assert.ok(kleinste >= FAHRT.hubSek + 3, `kleinste Zeit ${kleinste} s`);

  const erreicht = b.park.ueber === 0;
  t.diagnostic(`MESSWERT Park (vier Welten und Betriebshof): ${z(b.park.felder)} begehbare Felder, ${pz(b.park.anteil)} % in höchstens 60 s, ${z(b.park.ueber)} Felder darüber, Median ${b.park.median} s, höchstens ${b.park.max} s (${b.park.maxOrt.name} ${b.park.maxOrt.x}/${b.park.maxOrt.y})`);
  for (const w of b.jeWelt) t.diagnostic(`  ${w.name}: ${pz(w.anteil)} % von ${z(w.felder)} Feldern, höchstens ${w.max} s (${w.maxOrt.name})`);
  t.diagnostic(`  Vorplatz: ${pz(b.vorplatz.anteil)} % von ${z(b.vorplatz.felder)} Feldern, höchstens ${b.vorplatz.max} s. Umland (Parkplätze, Ringstraße, Felder): ${pz(b.umland.anteil)} % von ${z(b.umland.felder)} Feldern, höchstens ${b.umland.max} s`);
  t.diagnostic(`  ${b.ueber.park.length} Zellen (10,24 m) über 60 s im Park, je mit Ort und Zeit in eintreff.gen.js; ${begehbar} begehbare Zellen auf der ganzen Karte, ${ueber} über 60 s`);
  t.diagnostic(`  Abnahmepunkt 17: ${erreicht ? 'erreicht' : 'NICHT ERREICHT'}`);
  t.diagnostic(`  Wirkung der Annahmen: ${b.varianten.map((v) => `${v.name}: ${pz(v.anteil)} %`).join('; ')}`);
  t.diagnostic(`  Ausrückezeit (im Auftrag nicht genannt): ${b.mitVorlauf.map((v) => `+${v.vorlaufSek} s: ${pz(v.anteil)} %`).join('; ')}`);
  t.diagnostic(`  Hallen ohne Raumplan, Luftlinie ab Zugang im Haus bis zur fernsten Ecke: ${b.hallen.map((h) => `${h.name} ${h.sek} s`).join('; ')}`);
});

test('Abnahmepunkt 17, zweiter Teil: Sanitäter unter 3 Minuten', (t) => {
  const s = E.mess.sani;
  let ueber = 0;
  for (let c = 0; c < zellen; c++) if (S.s1[c] !== 255 && Math.min(S.s1[c], S.s2[c]) * 2 > s.ziel) ueber++;
  assert.equal(s.ueber.park.length + s.ueber.umland.reduce((a, g) => a + g.zellen, 0), ueber);
  assert.equal(E.stationen.length, 2);
  assert.equal(personal(PARK).sanitaeterJeStation * E.stationen.length, 4);
  t.diagnostic(`MESSWERT Park: ${pz(s.park.anteil)} % von ${z(s.park.felder)} Feldern in höchstens 180 s, höchstens ${s.park.max} s (${s.park.maxOrt.name}), Median ${s.park.median} s`);
  t.diagnostic(`  nur zu Fuß, ohne Kart: ${pz(s.nurZuFuss.park.anteil)} %, höchstens ${s.nurZuFuss.park.max} s. Umland: ${pz(s.umland.anteil)} % von ${z(s.umland.felder)} Feldern, höchstens ${s.umland.max} s`);
  t.diagnostic(`  Sanitäter im Park: ${s.park.ueber === 0 ? 'erreicht' : 'NICHT ERREICHT'} (${z(s.park.ueber)} Felder darüber)`);
});

test('Abnahmepunkt 18: 18 Defibrillatoren, 12 Tourniquet-Spender, 18 Toiletten, 4 Infopunkte, 2 Stationen', (t) => {
  const zl = zaehlung(PARK);
  assert.deepEqual(zl, { defibrillatoren: 18, tourniquets: 12, toiletten: 18, infopunkte: 4, stationen: 2 });
  // Nächster Defibrillator und nächste Station je Zelle.
  const genutzt = new Set();
  for (let c = 0; c < zellen; c++) {
    if (S.b1[c] === 255) { assert.equal(S.nah[c], 255); continue; }
    assert.ok((S.nah[c] & 31) < 18 && (S.nah[c] >> 5) < 2);
    genutzt.add(S.nah[c] & 31);
  }
  assert.equal(genutzt.size, 18, 'jeder Defibrillator ist für mindestens eine Zelle der nächste');
  PARK.sicherheit.defibrillatoren.forEach((p, i) => { const e = eintreff(p[0], p[1]); assert.ok(e.defi.wegM <= 30, `Defibrillator ${i + 1}: ${e.defi.wegM} m`); });
  E.stationen.forEach((st, i) => { const e = eintreff(st.at[0], st.at[1]); assert.equal(e.station.nr, i); assert.ok(e.sani[i] <= 12); });
  const d = E.mess.defi, s = E.mess.station;
  t.diagnostic(`MESSWERT gezählt aus PARK: ${zl.defibrillatoren} Defibrillatoren, ${zl.tourniquets} Tourniquet-Spender, ${zl.toiletten} Toiletten, ${zl.infopunkte} Infopunkte, ${zl.stationen} Stationen: erreicht`);
  t.diagnostic(`  Weg zum nächsten Defibrillator in den vier Welten: Median ${d.welten.median} m, höchstens ${d.welten.max} m (${d.welten.maxOrt.name}); Betriebshof über das Gelände höchstens ${d.betrieb.max} m`);
  t.diagnostic(`  Weg zur nächsten Station in den vier Welten: Median ${s.welten.median} m, höchstens ${s.welten.max} m (${s.welten.maxOrt.name})`);
});

test('Abfrage je Punkt, Notarztwagen und Verzug bei gesperrtem Gang', (t) => {
  const tor = PARK.sicherheit.sektortore[0].at, e = eintreff(tor[0], tor[1]);
  assert.ok(e.bereit[1] < e.bereit[0] && e.bereit[1] < e.bereit[2], 'am Haupteingang ist Raum 2 der schnellste');
  assert.equal(e.naw.ueber, 'Haupteingang');
  // Punkt mitten in der Polarlichterhalle: kein begehbares Feld der Außenkarte, die nächste Zelle zählt mit Luftlinie.
  const halle = mitte(PARK.orte.polarhalle.umriss), h = eintreff(halle[0], halle[1]);
  assert.ok(Number.isFinite(h.bereit[2]) && h.bereit[2] > 20);
  assert.deepEqual(gangVerzug(PARK, []), [0, 0, 0]);
  const groesster = PARK.gaenge.stuecke.map((_, i) => ({ i, v: gangVerzug(PARK, [i]) })).sort((a, b) => Math.max(...b.v) - Math.max(...a.v))[0];
  assert.ok(PARK.gaenge.stuecke.every((_, i) => gangVerzug(PARK, [i]).every((v) => v >= 0)));
  const l = eintreffLage();
  assert.equal(l.bereitZielSek, 60);
  t.diagnostic(`Haupteingang: Bereitschaft ${e.bereit.join(' / ')} s je Raum, Sanitäter ${e.sani.join(' / ')} s, Notarztwagen ${e.naw.sek} s`);
  t.diagnostic(`größter Verzug durch ein gesperrtes Gangstück: Stück ${groesster.i} (${PARK.gaenge.stuecke[groesster.i].map((p) => p.join('/')).join(' bis ')}), ${groesster.v.join(' / ')} s je Raum`);
});
