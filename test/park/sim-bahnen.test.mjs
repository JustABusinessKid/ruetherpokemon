// Park-Simulation, Modul bahnen: Betrieb über den Tag, Blocklauf, Kapazität, Status und Befehle (Abnahmepunkte 6 und 7).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/park/sim/bahnen/index.js';
import { STRECKEN } from '../../js/park/sim/bahnen/strecken.gen.js';
import { profilVon } from '../../js/park/sim/bahnen/fahrt.js';
import { PARK, ctxNeu, laufe, uhr } from './sim-hilfe.mjs';

const ALLE = Object.keys(M.FAHRGESCHAEFTE), C1 = PARK.tabellen.detailbuch.find((t) => t.ueber.startsWith('C1')).zeilen, zahl = (s) => parseInt(s.replace('.', ''), 10);
const bis = (z, ctx, tag, von, ende, dt = 1) => laufe(M, z, ctx, { tag, minute: von, minuten: ende - von, dt });
// Ein Tag, an dem von selbst nichts ausfällt: der erste Tages-Seed ohne Störung an den Tagen 1 und 2
const RUHIG = (() => { for (let seed = 1; ; seed++) { const z = M.neu(PARK, 3), ctx = ctxNeu({ seed }); laufe(M, z, ctx, { minuten: 2880, dt: 60 }); if (!ctx.ereignisse.some((e) => /still|stoer/.test(e.art))) return seed; } })();
const offenUm = (minute, modus = 'simulation', lagen = {}) => { const z = M.neu(PARK, 3), ctx = ctxNeu({ modus, seed: RUHIG, lagen }); bis(z, ctx, 1, 0, minute); return [z, ctx]; };
const status = (z, ctx, id) => M.lage(z, ctx).fahrgeschaefte[id].status;
// Läuft Tag für Tag, bis eine Bahn mit Gästen an Bord liegen bleibt
function bisStillstand(modus = 'simulation') {
  const z = M.neu(PARK, 11), ctx = ctxNeu({ modus: 'casual', seed: 11 });
  for (let m = 0; m < 1440 * 40; m++) { ctx.modus = m % 1440 < 560 ? 'casual' : modus; M.tick(z, { tag: Math.floor(m / 1440) + 1, minute: m % 1440, dt: 1 }, ctx); const e = ctx.ereignisse.at(-1); if (e?.art === 'bahnen-stillstand' && e.zeit === m && m % 1440 > 600 && m % 1440 < 1000) return [z, ctx, e, m]; }
  assert.fail('in 40 Tagen kein Stillstand');
}

test('Vertrag: Schnittstelle, Zustand nur aus JSON-Werten, alle 14 Fahrgeschäfte der Tabelle C1', () => {
  assert.equal(M.MODUL, 'bahnen'); for (const f of ['neu', 'tick', 'befehl', 'lage', 'pruefe', 'fahrt', 'zuege']) assert.equal(typeof M[f], 'function');
  const z = M.neu(PARK, 1); assert.deepEqual(JSON.parse(JSON.stringify(z)), z);
  assert.deepEqual(ALLE.map((id) => [M.FAHRGESCHAEFTE[id].name, M.FAHRGESCHAEFTE[id].plaetze, M.FAHRGESCHAEFTE[id].takt, M.FAHRGESCHAEFTE[id].tabelle, M.FAHRGESCHAEFTE[id].groesse]), C1.map((c) => [c[0], parseInt(c[1], 10), parseInt(c[2], 10), zahl(c[3]), c[4].replace(' [V]', '')]));
  assert.equal(M.befehl(z, { art: 'quatsch' }, ctxNeu()).ok, false); assert.equal(M.befehl(z, { art: 'neustart', bahn: 'Mondfahrt' }, ctxNeu()).ok, false);
});

test('Abnahme 6: eine Stunde Blocklauf je Schienenbahn, nie zwei Züge im selben Block', (t) => {
  for (const [id, S] of Object.entries(STRECKEN)) {
    const l = M.betriebslauf(id, { spur: true }); assert.equal(l.gaeste, l.abfahrten * S.plaetze);
    if (!S.bloecke) { t.diagnostic(`${S.name}: ${S.zuege} Gondeln am Seil, ${l.abfahrten} Abfahrten, ${l.gaeste} Gäste (Tabelle ${S.proStunde})`); assert.equal(l.gaeste, S.proStunde); continue; }
    // Nachgerechnet aus den Einfahrten: Ein Block ist belegt von der Einfahrt bis der letzte Wagen im nächsten ist
    let enge = Infinity; const belegung = S.bloecke.map(() => []);
    for (const z of l.spur) z.forEach(([t0, b], i) => { const weiter = z[i + 1]; belegung[b].push([t0, weiter ? weiter[0] + S.bloecke[b].raeumt : Infinity]); });
    for (const B of belegung) { B.sort((a, b) => a[0] - b[0]); for (let i = 1; i < B.length; i++) enge = Math.min(enge, B[i][0] - B[i - 1][1]); }
    t.diagnostic(`${S.name}: ${S.bloecke.length} Blöcke, ${l.zuege} Züge, ${l.abfahrten} Abfahrten = ${l.gaeste} Gäste (Tabelle ${S.proStunde}), Block mindestens ${Math.round(enge * 10) / 10} s leer, Halte auf freier Strecke ${l.halteStrecke}, Warten vor der Station ${Math.round(l.warteVorStation / l.abfahrten)} s je Fahrt`);
    assert.ok(enge >= 0, `${id}: zwei Züge im selben Block`); assert.equal(l.verstoesse, 0); assert.equal(l.maxImBlock, 1);
    assert.ok(Math.abs(l.gaeste - S.proStunde) <= S.plaetze, `${id}: ${l.gaeste} statt ${S.proStunde}`);
  }
});

test('Züge auf der Karte: nie zwei im selben Block, Wagen hintereinander, der Fahrplan läuft ohne Sprung', (t) => {
  for (const [id, S] of Object.entries(STRECKEN)) {
    if (!S.bloecke) continue; let vor = null, sprung = 0;
    for (let s = 0; s < 400; s++) {
      const Z = M.zuege(id, 700 + s / 60); assert.equal(Z.length, S.zuege); assert.equal(new Set(Z.map((z) => z.block)).size, Z.length, `${id}: zwei Züge in Block ${Z.map((z) => z.block)}`);
      for (const z of Z) { assert.equal(z.wagen.length, S.wagen); for (let w = 1; w < z.wagen.length; w++) { const d = Math.hypot(...z.wagen[w].map((v, k) => v - z.wagen[w - 1][k])); assert.ok(d > 0.8 * S.wagenLaenge && d < 1.05 * S.wagenLaenge, `${id}: Wagen ${d} m auseinander`); } }
      if (vor) Z.forEach((z, j) => { sprung = Math.max(sprung, Math.hypot(...z.ort.map((v, k) => v - vor[j].ort[k])) - Math.max(z.tempo, vor[j].tempo) / 3.6); });
      vor = Z;
    }
    t.diagnostic(`${S.name}: größter Sprung in einer Sekunde über das Tempo hinaus ${Math.round(sprung * 100) / 100} m`); assert.ok(sprung < 4, `${id}: springt ${sprung} m`);
  }
  assert.equal(M.zuege('Sturmbucht', 700).length, 30); assert.equal(M.zuege('leuchtturm', 700).length, 1); assert.equal(M.zuege('bahn-schweber', 700).length, 18);
});

test('Abnahme 7: Kapazität aller 14 Fahrgeschäfte zusammen, gemessen in einer Stunde Lauf', (t) => {
  let summe = 0; for (const id of ALLE) { const l = M.betriebslauf(id), f = M.FAHRGESCHAEFTE[id]; summe += l.gaeste; t.diagnostic(`${f.name}: ${l.abfahrten} Abfahrten × ${f.plaetze} Plätze = ${l.gaeste} (Tabelle ${f.tabelle})`); }
  const soll = C1.reduce((s, c) => s + zahl(c[3]), 0); t.diagnostic(`Summe ${summe} Gäste pro Stunde, Auftrag ${soll}`); assert.equal(soll, 10630); assert.ok(Math.abs(summe - soll) <= 20, `${summe}`);
});

test('Tagesablauf: Morgenprüfung mit zwei Personen, Leerfahrt, Freigabe, offen von 9 bis 20 Uhr', (t) => {
  const z = M.neu(PARK, 3), ctx = ctxNeu({ modus: 'simulation', seed: RUHIG }), folge = []; let vor = '';
  laufe(M, z, ctx, { dt: 1, vor: (T) => { const f = M.lage(z, ctx).fahrgeschaefte['bahn-inka'], s = f.status + (f.phase ? ` (${f.phase})` : ''); if (s !== vor) folge.push(`${uhr(T.minute)} ${s}`); vor = s; } });
  t.diagnostic(folge.join(' → ')); assert.deepEqual(folge.map((x) => x.replace(/^\S+ /, '')), ['geschlossen', 'pruefung (Zwei Personen prüfen)', 'pruefung (Leerfahrt)', 'bereit (Freigabe erteilt)', 'offen', 'geschlossen']);
  assert.ok(folge[1].startsWith('7:0') && folge[4].startsWith('9:0') && folge[5].startsWith('20:0'));
  const l = M.lage(z, ctx); t.diagnostic(`Gäste an einem Tag ohne Störung: Rache der Inka ${l.fahrgeschaefte['bahn-inka'].gaesteHeute}, alle zusammen ${l.gaesteHeute}`);
  const ohne = offenUm(600, 'simulation', { betrieb: { stationen: ALLE.map((id) => ({ name: M.FAHRGESCHAEFTE[id].name, soll: 4, ist: 0 })) } }); assert.equal(status(...ohne, 'bahn-inka'), 'pruefung'); // ohne Bedienpersonal keine Freigabe
});

test('Gleichlauf: dt = 1 und dt = 30 kommen zum selben Zustand, ein Tag unter 50 ms', (t) => {
  for (const modus of ['simulation', 'casual']) {
    const L = [1, 7, 30, 60].map((dt) => { const z = M.neu(PARK, 21), ctx = ctxNeu({ modus, seed: 21 }), ms = []; for (let tag = 1; tag <= 12; tag++) { ms.push(laufe(M, z, ctx, { tag, dt })); } return { dt, z, ms: ms.sort((a, b) => a - b), n: ctx.ereignisse.length }; });
    for (const l of L.slice(1)) { assert.deepEqual(l.z, L[0].z, `${modus}: dt ${l.dt}`); assert.equal(l.n, L[0].n); }
    t.diagnostic(`${modus}: Median je Tag ${L.map((l) => `dt ${l.dt}: ${l.ms[6].toFixed(1)} ms (längster ${l.ms[11].toFixed(1)})`).join(', ')}; ${L[0].n} Ereignisse in 12 Tagen`);
    for (const l of L) assert.ok(l.ms[6] < 50, `${l.ms[6]} ms`);
  }
});

test('Simulation: Ein Stillstand bleibt, bis jemand handelt; Neustart und geführte Räumung', (t) => {
  const [z, ctx, e, m] = bisStillstand(), id = e.bahn, tag = Math.floor(m / 1440) + 1, min = m % 1440 + 1;
  t.diagnostic(`${uhr(min)} Uhr: ${e.text}`); let f = M.lage(z, ctx).fahrgeschaefte[id];
  assert.equal(f.status, 'stillstand'); assert.ok(f.festsitzend > 0 && f.proStunde === 0 && f.defekt); assert.deepEqual(M.pruefe(z, ctx), []);
  const stehen = JSON.stringify(M.zuege(id, min, z)); assert.equal(JSON.stringify(M.zuege(id, min + 9, z)), stehen, 'die Züge stehen in ihren Blöcken');
  bis(z, ctx, tag, min, min + 120); assert.equal(status(z, ctx, id), 'stillstand', 'niemand hat gehandelt');
  const kopie = structuredClone(z), a = M.befehl(z, { art: 'neustart', bahn: id }, ctx); assert.equal(a.ok, true); t.diagnostic(a.text);
  bis(z, ctx, tag, min + 120, min + 180); assert.equal(status(z, ctx, id), 'offen'); assert.equal(M.lage(z, ctx).fahrgeschaefte[id].festsitzend, 0);
  const b = M.befehl(kopie, { art: 'evakuierung', bahn: M.FAHRGESCHAEFTE[id].name }, ctx); assert.equal(b.ok, true); assert.equal(status(kopie, ctx, id), 'evakuierung');
  bis(kopie, ctx, tag, min + 120, min + 140); f = M.lage(kopie, ctx).fahrgeschaefte[id]; assert.equal(f.status, 'stoerung'); assert.equal(f.festsitzend, 0); assert.equal(M.befehl(kopie, { art: 'evakuierung', bahn: id }, ctx).ok, false);
});

test('Simulation: Nach Schluss sitzt niemand fest, nach zwei Tagen hilft die Werkstatt (der Park läuft weiter)', (t) => {
  const [z, ctx, e, m] = bisStillstand(), tag = Math.floor(m / 1440) + 1, seit = m;
  bis(z, ctx, tag, m % 1440 + 1, 1290); assert.equal(M.lage(z, ctx).fahrgeschaefte[e.bahn].festsitzend, 0); assert.equal(status(z, ctx, e.bahn), 'stoerung');
  let abs = (tag - 1) * 1440 + 1290; while (M.lage(z, ctx).fahrgeschaefte[e.bahn].defekt && abs < seit + 5 * 1440) { M.tick(z, { tag: Math.floor(abs / 1440) + 1, minute: abs % 1440, dt: 30 }, ctx); abs += 30; }
  t.diagnostic(`ohne jede Entscheidung steht ${M.FAHRGESCHAEFTE[e.bahn].name} ${Math.round((abs - seit) / 144) / 10} Tage`); assert.ok(abs - seit > 1440 && abs - seit < 4 * 1440);
});

test('Casual: Die Technik kümmert sich, Störung und Wartung laufen von selbst', (t) => {
  const [z, ctx, e, m] = bisStillstand('casual'), tag = Math.floor(m / 1440) + 1, min = m % 1440 + 1; let ab = min; while (status(z, ctx, e.bahn) !== 'offen' && ab < 1190) { bis(z, ctx, tag, ab, ab + 1); ab++; }
  t.diagnostic(`${e.text} Wieder offen nach ${ab - min} Minuten.`); assert.ok(ab - min < 90);
  const y = M.neu(PARK, 4), c = ctxNeu({ modus: 'casual', seed: 4 }); let schlimm = 0; for (let k = 1; k <= 28; k++) laufe(M, y, c, { tag: k, dt: 30, vor: (T) => { const v = M.pruefe(y, c); assert.deepEqual(v, []); schlimm = Math.max(schlimm, ...ALLE.map((id) => y.b[id].ver)); } });
  const n = (a) => c.ereignisse.filter((x) => x.art === 'bahnen-' + a).length; t.diagnostic(`28 Tage: ${n('stillstand')} Stillstände, ${n('stoerung')} Funde bei der Prüfung, ${n('gewartet')} Wartungen, ${n('geraeumt')} Räumungen, höchster Verschleiß ${Math.round(schlimm * 100)} Prozent`); assert.ok(n('gewartet') > 5 && schlimm < 0.8);
});

test('Gewitter: Außenbahnen schließen unter 20 km, Freigabe frühestens 30 Minuten nach dem letzten Blitz', () => {
  const [z, ctx] = offenUm(700), aussen = ALLE.filter((id) => M.FAHRGESCHAEFTE[id].aussen); assert.equal(aussen.length, 9);
  M.befehl(z, { art: 'gewitter', km: 25 }, ctx); bis(z, ctx, 1, 700, 705); assert.ok(aussen.every((id) => status(z, ctx, id) === 'offen'));
  M.befehl(z, { art: 'gewitter', km: 12 }, ctx); for (const id of ALLE) assert.equal(status(z, ctx, id), aussen.includes(id) ? 'wettersperre' : 'offen', id);
  assert.equal(M.lage(z, ctx).festsitzend, 0); assert.equal(M.befehl(z, { art: 'zuege', bahn: 'bahn-eis', zahl: 1 }, ctx).ok, true); assert.equal(M.befehl(z, { art: 'zuege', bahn: 'bahn-eis', zahl: 2 }, ctx).ok, false, 'keine Kapazitätserhöhung');
  bis(z, ctx, 1, 705, 730); M.befehl(z, { art: 'gewitter' }, ctx); bis(z, ctx, 1, 730, 745); assert.equal(M.befehl(z, { art: 'freigabe', bahn: 'bahn-inka' }, ctx).ok, false);
  const casual = structuredClone(z), cc = ctxNeu({ modus: 'casual' });
  bis(z, ctx, 1, 745, 790); assert.equal(status(z, ctx, 'bahn-inka'), 'wettersperre', 'Simulation: ohne Freigabe bleibt zu'); assert.equal(M.befehl(z, { art: 'freigabe', bahn: 'alle' }, ctx).ok, true); bis(z, ctx, 1, 790, 796); assert.ok(aussen.every((id) => status(z, ctx, id) === 'offen')); assert.deepEqual(M.pruefe(z, ctx), []);
  bis(casual, cc, 1, 745, 770); assert.ok(aussen.every((id) => status(casual, cc, id) === 'offen'), 'Casual: öffnet von selbst');
});

test('Fernstopp, Notstopp und die Zentrale des Moduls sicherheit', () => {
  const lagen = {}, [z, ctx] = offenUm(700, 'simulation', lagen);
  assert.equal(M.befehl(z, { art: 'fernstopp', bahn: 'Volldampf' }, ctx).ok, true); let f = M.lage(z, ctx).fahrgeschaefte['bahn-mlc']; assert.equal(f.status, 'fernstopp'); assert.ok(f.festsitzend > 0);
  assert.equal(M.befehl(z, { art: 'neustart', bahn: 'bahn-mlc' }, ctx).ok, false); assert.equal(M.befehl(z, { art: 'freigabe', bahn: 'bahn-mlc' }, ctx).ok, true); assert.equal(status(z, ctx, 'bahn-mlc'), 'offen');
  assert.equal(M.befehl(z, { art: 'notstopp', bahn: 'bahn-dive' }, ctx).ok, true); bis(z, ctx, 1, 700, 760); assert.equal(status(z, ctx, 'bahn-dive'), 'notstopp'); M.befehl(z, { art: 'neustart', bahn: 'bahn-dive' }, ctx); bis(z, ctx, 1, 760, 770); assert.equal(status(z, ctx, 'bahn-dive'), 'offen');
  assert.equal(M.befehl(z, { art: 'fernstopp', bahn: 'alle' }, ctx).ok, true); assert.equal(M.lage(z, ctx).offen, 0); assert.equal(M.lage(z, ctx).proStunde, 0); M.befehl(z, { art: 'freigabe', bahn: 'alle' }, ctx); assert.equal(M.lage(z, ctx).offen, 14);
  lagen.sicherheit = { gestoppt: [{ bahn: 'Sturmbucht', grund: 'Stillstand' }] }; bis(z, ctx, 1, 770, 780); assert.equal(status(z, ctx, 'sturmbucht'), 'fernstopp'); assert.equal(M.befehl(z, { art: 'freigabe', bahn: 'sturmbucht' }, ctx).ok, false, 'die Zentrale hält sie');
  lagen.sicherheit = { gestoppt: [] }; bis(z, ctx, 1, 780, 790); assert.equal(status(z, ctx, 'sturmbucht'), 'offen');
  lagen.netze = { fahrgeschaefte: { 'Durch das Eis': { strom: false, wasser: true, anlage: true, frei: false } } }; bis(z, ctx, 1, 790, 795); f = M.lage(z, ctx).fahrgeschaefte['bahn-eis']; assert.equal(f.status, 'fernstopp'); assert.equal(f.grund, 'Stromausfall');
  lagen.netze = null; bis(z, ctx, 1, 795, 800); assert.equal(status(z, ctx, 'bahn-eis'), 'offen'); assert.deepEqual(M.pruefe(z, ctx), []);
});

test('Meldungen: Kein Name steht gebeugt im Satz („an Der Sturz der Maschine“), an keiner der 14 Bahnen', () => {
  const [z, ctx] = offenUm(700), l = []; for (const bahn of ALLE) for (const art of ['evakuierung', 'notstopp', 'technik', 'neustart']) l.push(M.befehl(z, { art, bahn }, ctx).text); bis(z, ctx, 1, 700, 760); for (const r of Object.values(z.b)) r.ver = 0.9; bis(z, ctx, 1, 760, 840);
  l.push(...ctx.ereignisse.map((e) => JSON.stringify(e))); for (const t of ['Notstopp: Der Sturz der Maschine.', 'Der Sturz der Maschine: Hier sitzt niemand fest.', 'Der Sturz der Maschine: Zwei Techniker sind vor Ort.', 'Der Sturz der Maschine: Die Sensoren melden Verschleiß']) assert.ok(l.some((q) => q?.includes(t)), `fehlt: ${t}`); for (const t of l) assert.doesNotMatch(t || '', /\b(an|An|in|In|bei|Bei|von|Von|zu|Zu|mit|Mit|auf|Auf) (Der|Die) /);
});

test('Räumung über Stege hält das Zeitziel (8, 12, sonst 6 Minuten)', (t) => {
  for (const id of ALLE) { const e = M.raeumung(id); t.diagnostic(`${M.FAHRGESCHAEFTE[id].name}: ${e.minuten} Minuten, Ziel ${e.ziel} (${e.wo})`); assert.ok(e.minuten <= e.ziel); }
  assert.equal(M.raeumung('bahn-dive').ziel, 8); assert.equal(M.raeumung('bahn-flug').ziel, 12); assert.equal(M.raeumung('bahn-inka').ziel, 6);
});

test('Züge, Personal, Schlange, Schließen und Wartung wirken auf die Kennzahlen', (t) => {
  const lagen = {}, [z, ctx] = offenUm(780, 'simulation', lagen), l0 = M.lage(z, ctx).fahrgeschaefte; t.diagnostic('Wartezeit um 13 Uhr ohne Modul gaeste: ' + ALLE.map((id) => `${l0[id].name} ${l0[id].wartezeit}`).join(', ') + ' Minuten');
  M.befehl(z, { art: 'zuege', bahn: 'bahn-dive', zahl: 1 }, ctx); const eins = M.lage(z, ctx).fahrgeschaefte['bahn-dive'].proStunde; t.diagnostic(`Sturz der Maschine mit einem Zug: ${eins} Gäste pro Stunde`); assert.ok(eins < 500); assert.equal(M.zuege('bahn-dive', 780, z).length, 1); assert.equal(M.befehl(z, { art: 'zuege', bahn: 'bahn-dive', zahl: 4 }, ctx).ok, false);
  lagen.betrieb = { stationen: { x: { name: 'Die Rache der Inka', soll: 4, ist: 2 } } }; lagen.gaeste = { orte: [{ name: 'Die Rache der Inka', schlange: 560 }] }; bis(z, ctx, 1, 780, 785); const f = M.lage(z, ctx).fahrgeschaefte['bahn-inka']; assert.equal(f.personalSoll, 4); assert.equal(f.schlange, 560); assert.ok(f.proStunde < 700 && f.wartezeit > 45, `${f.proStunde} ${f.wartezeit}`);
  assert.equal(M.befehl(z, { art: 'schliessen', bahn: 'nordlicht' }, ctx).ok, true); bis(z, ctx, 1, 785, 1440); laufe(M, z, ctx, { tag: 2, minuten: 700, dt: 10 }); assert.equal(status(z, ctx, 'nordlicht'), 'geschlossen'); M.befehl(z, { art: 'oeffnen', bahn: 'nordlicht' }, ctx); laufe(M, z, ctx, { tag: 2, minute: 700, minuten: 10 }); assert.equal(status(z, ctx, 'nordlicht'), 'pruefung', 'erst prüfen zwei Personen'); laufe(M, z, ctx, { tag: 2, minute: 710, minuten: 60 }); assert.equal(status(z, ctx, 'nordlicht'), 'offen');
  assert.equal(M.befehl(z, { art: 'wartung', bahn: 'bahn-dive' }, ctx).ok, true); const vor = z.b['bahn-dive'].ver; laufe(M, z, ctx, { tag: 2, minute: 770, minuten: 1040, dt: 10 }); assert.ok(z.b['bahn-dive'].ver < 0.1 && vor > 0.1); assert.equal(M.lage(z, ctx).fahrgeschaefte['bahn-dive'].wartung, '');
});

test('Mitfahren: Ort, Richtung, Tempo, g, Abschnitt und Szene für jede Sekunde', (t) => {
  for (const id of ALLE) {
    const S = M.stationen(id), P = profilVon(id); assert.ok(S.length >= 4 && S.every((s) => s.text.length > 4)); for (let i = 1; i < S.length; i++) assert.ok((S[i].meter ?? S[i].sekunde) >= (S[i - 1].meter ?? S[i - 1].sekunde), id);
    let nr = 1; const gesehen = new Set(); for (let s = 0; s <= P.zeit; s++) { const f = M.fahrt(id, s); assert.equal(f.ort.length, 3); assert.ok([...f.ort, ...f.richtung, f.tempo, f.g.vertikal, f.g.quer, f.g.laengs].every(Number.isFinite), `${id} ${s}`); assert.ok(Math.abs(Math.hypot(...f.richtung) - 1) < 1e-3); assert.ok(f.abschnitt && f.szene.nr >= nr); nr = f.szene.nr; gesehen.add(nr); }
    assert.deepEqual(S.filter((_, i) => !gesehen.has(i + 1)).map((s) => s.text), [], `${id}: Diese Szenen zeigt fahrt() zu keiner Sekunde`); assert.equal(M.fahrt(id, 1e6).fertig, true);
  }
  const h = M.fahrt('Der Sturz der Maschine', 51); t.diagnostic(`Sturz der Maschine, Sekunde 51: ${h.ort[2].toFixed(1)} m hoch, ${h.tempo.toFixed(0)} km/h, „${h.szene.text}“`);
});
