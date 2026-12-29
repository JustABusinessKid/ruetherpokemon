// Park-Simulation, Modul sicherheit: die Befunde der Prüfung vom 28.12.2026, je Nummer ein Test. Jeder ist am Stand davor gescheitert.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PARK, ctxNeu, laufe, rngAus } from './sim-hilfe.mjs';
import * as M from '../../js/park/sim/sicherheit/index.js';
import * as A from '../../js/park/sim/sicherheit/ablaeufe.js';
import * as P from '../../js/park/sim/sicherheit/plan.js';
import * as R from '../../js/park/sim/sicherheit/regeln.js';
import { EINTREFF as E, eintreff, schichten } from '../../js/park/sim/sicherheit/eintreff.js';

const SEED = 4711, { ABLAEUFE, ARTEN } = A;
const RUHIG = Array.from({ length: 200 }, (_, i) => i + 1).find((tag) => P.tagesplan(SEED, tag).plan.length === 0);
const de = (x, n = 1) => Number(x).toFixed(n).replace('.', ',');
/** Ein ruhiger Tag, gelaufen bis zur Minute `bis`; ab dann gelten die Lagen der anderen Module. weiter(n) lässt n Minuten laufen. */
function tag(modus, bis = 600, lagen = {}) {
  const ctx = ctxNeu({ modus }), z = M.neu(PARK, SEED);
  let m = 0;
  const weiter = (n, dt = 1, vor) => { laufe(M, z, ctx, { tag: RUHIG, minute: m, minuten: n, dt, vor }); m += n; };
  weiter(bis, 30); ctx.lagen = lagen;
  return { z, ctx, weiter, tu: (b) => M.befehl(z, b, ctx), lage: () => M.lage(z, ctx), pruefe: () => M.pruefe(z, ctx) };
}
/** Pfade aller Werte, die kein JSON sind (NaN, Infinity, undefined). */
function keinJson(o, p = 'z', aus = []) {
  if (o === undefined || (typeof o === 'number' && !Number.isFinite(o))) aus.push(p + ' = ' + o);
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) keinJson(v, p + '.' + k, aus);
  return aus;
}
const schwere = (z) => z.ablaeufe.filter((a) => ABLAEUFE[a.art].schwer);

test('Befund 1: Unsinnige Einzelheiten in ausloesen werden abgelehnt, kein Ablauf bleibt hängen', (t) => {
  const unsinn = [
    { ablauf: 'medizin', ort: { name: 'Infopunkt' } }, { ablauf: 'medizin', ort: 'hier' }, { ablauf: 'medizin', ort: { x: 'a', y: 1 } }, { ablauf: 'medizin', ort: 7 },
    { ablauf: 'medizin', ort: { x: -5000, y: 99999 } }, { ablauf: 'medizin', ort: { x: 20, y: 20 } }, { ablauf: 'medizin', befund: 'tot' }, { ablauf: 'medizin', sektor: 'mond' },
    { ablauf: 'strom', ausMin: 'abc' }, { ablauf: 'strom', ausMin: NaN }, { ablauf: 'strom', ausMin: Infinity }, { ablauf: 'strom', ausMin: 1e9 }, { ablauf: 'strom', ausMin: -50 },
    { ablauf: 'gasse', dichte: 'abc' }, { ablauf: 'gasse', dichte: 1e6 }, { ablauf: 'gasse', dichte: -5 }, { ablauf: 'gasse', weg: 999 }, { ablauf: 'gasse', weg: '3' }, { ablauf: 'gasse', weg: 1.5 },
    { ablauf: 'bahn', bahn: 'Geisterbahn' }, { ablauf: 'rohrbruch', stueck: 9999 }, { ablauf: 'kaelte', zweite: 'ja' }, { ablauf: 'kind', sektor: 5 },
    { ablauf: 'raeumung', grund: { a: 1 } }, { ablauf: 'raeumung', echt: 'ja' }, { ablauf: 'constructor' }, { ablauf: 'Kind' }, {},
  ];
  for (const b of unsinn) {
    const x = tag('casual'), vorher = JSON.stringify(x.z), r = x.tu({ art: 'ausloesen', ...b });
    assert.equal(r.ok, false, JSON.stringify(b));
    assert.ok(r.text.length > 10);
    assert.equal(JSON.stringify(x.z), vorher, 'ein abgelehnter Befehl ändert den Zustand nicht: ' + JSON.stringify(b));
  }
  // Gültige Einzelheiten gelten weiter, ein eigener Ort bekommt Name und Sektor aus der Karte.
  const x = tag('casual');
  x.tu({ art: 'ausloesen', ablauf: 'medizin', ort: { x: 225, y: 143 } });
  assert.deepEqual([x.z.ablaeufe[0].ort.sektor, typeof x.z.ablaeufe[0].ort.name], ['hafen', 'string']);
  // Der Plan des Monats läuft danach wie ohne den Befehl.
  const c = ctxNeu({ modus: 'casual' }), z = M.neu(PARK, SEED);
  laufe(M, z, c, { minuten: 600 });
  assert.equal(M.befehl(z, { art: 'ausloesen', ablauf: 'medizin', ort: { name: 'Infopunkt' } }, c).ok, false);
  laufe(M, z, c, { minute: 600, minuten: 28 * 1440 - 600, dt: 30 });
  const geplant = Array.from({ length: 28 }, (_, i) => P.tagesplan(SEED, i + 1).plan.filter((e) => P.SCHWER[e.art]).length).reduce((a, b) => a + b, 0);
  const gelaufen = c.ereignisse.filter((e) => ARTEN.some((a) => e.art === 'sicherheit-' + a && ABLAEUFE[a].schwer)).length;
  assert.equal(z.ablaeufe.length, 0); assert.ok(gelaufen >= geplant - 4, `${gelaufen} von ${geplant}`);
  // Hängt doch einmal ein Ablauf an einer Zeit, die es nicht gibt, meldet pruefe ihn.
  const y = tag('casual');
  y.tu({ art: 'ausloesen', ablauf: 'strom' }); y.z.ablaeufe[0].bis = NaN;
  assert.ok(y.pruefe().some((f) => /a1/.test(f)));
  t.diagnostic(`${unsinn.length} unsinnige Aufrufe abgelehnt; danach ${gelaufen} von ${geplant} geplanten schweren Störfällen in 28 Tagen gelaufen`);
});

test('Befund 1: Unsinnige Zahlen aus den Lagen anderer Module lassen keinen Ablauf hängen', () => {
  for (const zahl of [NaN, Infinity, -1, 'viele']) {
    const x = tag('casual', 780, { gaeste: { imPark: zahl, wege: [{ name: 'Lotsengang', dichte: zahl }] } });
    x.tu({ art: 'raeumung' }); x.weiter(120);
    assert.equal(x.z.ablaeufe.length, 0, String(zahl)); assert.deepEqual(keinJson(x.z), []);
  }
});

test('Befund 2: Zustände anderer Module lösen nie zwei schwere Störfälle zugleich aus', (t) => {
  // Alle 14 Bahnen stehen, weil der Strom weg ist: ein Störfall, nicht fünfzehn.
  const alle = Object.fromEntries(R.fahrgeschaefte(PARK).map((f) => [f.name, { status: 'stillstand' }]));
  const s = tag('casual', 600, { bahnen: alle, netze: { strom: { ok: false } } });
  let zugleich = 0;
  s.weiter(240, 1, () => { zugleich = Math.max(zugleich, schwere(s.z).length); });
  assert.equal(zugleich, 1);
  assert.deepEqual(s.ctx.ereignisse.filter((e) => /^sicherheit-(strom|bahn)$/.test(e.art)).map((e) => e.art), ['sicherheit-strom']);
  // Ohne Stromausfall kommen sie nacheinander. Mehr als vier am Tag fragt niemand den Parkleiter: Die übernimmt die Zentrale.
  const b = tag('simulation', 600, { bahnen: alle });
  let mehr = 0, fragen = new Set();
  b.weiter(840, 1, () => { mehr = Math.max(mehr, schwere(b.z).length); for (const a of b.lage().ablaeufe) if (a.entscheidung && !a.allein) fragen.add(a.id); });
  const bahnen = b.ctx.ereignisse.filter((e) => e.art === 'sicherheit-bahn');
  assert.equal(mehr, 1); assert.ok(bahnen.length > 4); assert.equal(new Set(bahnen.map((e) => e.text)).size, bahnen.length, 'jede Bahn einmal, mit Namen');
  assert.ok(fragen.size <= R.PLAN.hoechstens, `${fragen.size} Fälle fragen den Parkleiter`);
  // Während eines Gewitters wartet der Stillstand einer Hallenbahn, danach beginnt er. Ist er vorher behoben, entfällt er.
  for (const behoben of [false, true]) {
    const g = tag('casual');
    g.tu({ art: 'ausloesen', ablauf: 'gewitter' });
    g.ctx.lagen.bahnen = { 'bahn-eis': { status: 'stillstand' } };
    let hoechst = 0;
    g.weiter(20, 1, () => { hoechst = Math.max(hoechst, schwere(g.z).length); });
    if (behoben) g.ctx.lagen.bahnen = { 'bahn-eis': { status: 'läuft' } };
    g.weiter(300, 1, () => { hoechst = Math.max(hoechst, schwere(g.z).length); });
    assert.equal(hoechst, 1); assert.deepEqual(g.pruefe(), []);
    assert.equal(g.ctx.ereignisse.filter((e) => e.art === 'sicherheit-bahn').length, behoben ? 0 : 1);
  }
  // 28 Tage mit wackligen Nachbarn: Bahnen, Strom, Kälte und Gassen fallen zufällig aus.
  let hoechst = 0, faelle = 0;
  for (const seed of [1, 2, 3]) {
    const r = rngAus(seed), lagen = { bahnen: {}, netze: { strom: { ok: true }, kaelte: { ok: true } }, gaeste: { wege: [] } }, c = ctxNeu({ modus: seed % 2 ? 'casual' : 'simulation', lagen }), z = M.neu(PARK, seed);
    laufe(M, z, c, { minuten: 28 * 1440, dt: 5, vor: () => {
      if (r() < 0.02) lagen.bahnen = Object.fromEntries(R.fahrgeschaefte(PARK).map((f) => [f.name, { status: r() < 0.2 ? 'stillstand' : 'läuft' }]));
      if (r() < 0.01) lagen.netze = { strom: { ok: r() < 0.7 }, kaelte: { ok: r() < 0.7 } };
      if (r() < 0.05) lagen.gaeste = { wege: PARK.wege.map((w) => ({ name: w.name, dichte: r() < 0.05 ? 4 + r() : 1 })) };
      const n = schwere(z).length; hoechst = Math.max(hoechst, n);
      assert.deepEqual(M.pruefe(z, c), []);
    } });
    faelle += c.ereignisse.filter((e) => e.art === 'sicherheit-abschluss').length;
  }
  assert.equal(hoechst, 1);
  t.diagnostic(`MESSWERT Stromausfall mit 14 stehenden Bahnen: ${zugleich} schwerer Ablauf; 14 Bahnen ohne Stromausfall: ${bahnen.length} Abläufe nacheinander, ${fragen.size} davon fragen den Parkleiter; 3 × 28 Tage mit zufälligen Ausfällen der Nachbarn: ${faelle} Fälle, höchstens ${hoechst} schwerer zugleich`);
});

test('Befund 3: pruefe bleibt nach jeder Folge erlaubter Befehle leer', (t) => {
  const a = tag('simulation');
  a.tu({ art: 'alarm', stufe: 'gelb' });
  assert.ok(a.tu({ art: 'team', team: 'st-hafen', ziel: { x: 200, y: 200 } }).ok);
  assert.equal(a.z.einsaetze[0].kraefte, 8, 'bei Gelb gehen beide Besetzungen');
  a.tu({ art: 'alarm', stufe: 'gruen' });
  assert.deepEqual(a.pruefe(), []);
  assert.equal(a.z.einsaetze[0].kraefte, 4, 'bei Grün geht die zweite Besetzung heim');
  const b = tag('simulation', 780);
  b.tu({ art: 'raeumung' }); b.weiter(200, 1, () => { if (b.z.ablaeufe[0]?.schritt === 'danach') b.tu({ art: 'alarm', stufe: 'gruen' }); assert.deepEqual(b.pruefe(), []); });
  // Zufallslauf: 20 Monate, Befehle aller Art, mitten darin Wechsel des Modus.
  const teams = b.lage().teams.map((x) => x.id), bahnen = R.fahrgeschaefte(PARK).map((f) => f.name), verstoss = new Map();
  let befehle = 0, wechsel = 0, nichtJson = 0;
  for (let lauf = 0; lauf < 20; lauf++) {
    const r = rngAus(1000 + lauf), wahl = (l) => l[Math.floor(r() * l.length)], c = ctxNeu({ modus: wahl(['casual', 'simulation']) }), z = M.neu(PARK, lauf);
    laufe(M, z, c, { minuten: 28 * 1440, dt: wahl([5, 10, 30]), vor: () => {
      if (r() < 0.01) { c.modus = c.modus === 'casual' ? 'simulation' : 'casual'; wechsel++; }
      if (r() < 0.04) {
        const f = wahl(z.ablaeufe.length ? M.lage(z, c).ablaeufe : [{ id: 'x' }]);
        M.befehl(z, wahl([
          { art: 'alarm', stufe: 'gruen' }, { art: 'alarm', stufe: 'gelb' }, { art: 'team', team: wahl(teams), ziel: wahl([f.id, { x: 100 + r() * 450, y: 100 + r() * 400 }, 'posten']) },
          { art: 'tor', tor: wahl([0, 1, 2, 3, 4, 5, 'alle']), zu: r() < 0.5 }, { art: 'fernstopp', bahn: wahl([...bahnen, 'aussen']) }, { art: 'freigabe', bahn: 'alle' },
          { art: 'entscheid', ablauf: f.id, wahl: f.entscheidung ? wahl(f.entscheidung.optionen).id : 'x' }, { art: 'luftrettung' }, { art: 'durchsage', text: 'Guten Tag' },
          { art: 'ausloesen', ablauf: wahl(ARTEN) }, r() < 0.2 ? { art: 'raeumung' } : { art: 'entscheid' },
        ]), c); befehle++;
      }
      for (const f of M.pruefe(z, c)) verstoss.set(f, (verstoss.get(f) ?? 0) + 1);
      for (const x of M.lage(z, c).teams) if (x.frei < 0) verstoss.set('negativ', 1);
    } });
    nichtJson += keinJson(z).length;
  }
  assert.deepEqual([...verstoss], []); assert.equal(nichtJson, 0);
  t.diagnostic(`MESSWERT Zufallslauf 20 × 28 Tage: ${befehle} Befehle, ${wechsel} Wechsel des Modus, 0 Verstöße in pruefe, kein Wert außerhalb von JSON`);
});

test('Befund 4: Der Park läuft immer weiter: Nach jeder Räumung öffnet er wieder, keine Folge schließt Bahn oder Betrieb', (t) => {
  // Räumung am Abend: Zentrale (Casual) und Schichtleitung (Simulation ohne Parkleiter) öffnen wieder.
  for (const modus of ['casual', 'simulation']) for (const ab of [780, 1025, 1100]) {
    const x = tag(modus, ab);
    x.tu({ art: 'raeumung' });
    let frage = null;
    x.weiter(1430 - ab, 1, () => { frage ??= x.lage().ablaeufe.find((a) => a.schritt === 'danach')?.entscheidung; });
    assert.ok(!x.ctx.ereignisse.some((e) => e.art === 'sicherheit-park-zu'), `${modus}, Räumung ab ${ab}`);
    assert.ok(x.ctx.ereignisse.some((e) => e.art === 'sicherheit-park-offen'));
    assert.ok(frage.optionen.every((o) => !/schließ/i.test(o.text)), 'keine Wahl schließt den Park');
    assert.ok(!x.z.parkZu); assert.equal(x.z.gestoppt.length, 0);
  }
  // 28 Tage ohne einen Befehl: Die Folgen kosten Zahlen, aber am nächsten Morgen steht keine Bahn und kein Betrieb still.
  let folgen = 0, folgeText = new Set();
  for (const seed of [SEED, 1, 2]) {
    const c = ctxNeu({ modus: 'simulation' }), z = M.neu(PARK, seed);
    laufe(M, z, c, { minuten: 28 * 1440, dt: 10, vor: (u) => {
      if (u.minute !== OEFFNET) return;
      const l = M.lage(z, c);
      assert.deepEqual(l.gestoppt, [], `Tag ${u.tag}, 9 Uhr`);
      for (const f of l.folgen) { folgen++; folgeText.add(f.art); assert.ok(!/öffnet erst|bleibt zu|geschlossen/.test(f.text), f.text); if (f.ziel) assert.equal(f.bis, undefined, f.text); assert.ok(Number.isFinite(f.wert) || f.bis || f.stueck !== undefined, 'jede Folge ist eine Zahl: ' + f.text); }
    } });
  }
  assert.ok(folgen > 100 && folgeText.has('bahn-pruefung') && folgeText.has('eisbar'));
  // Eine Bahn, an der nichts kaputt war, steht nach einer verschleppten Evakuierung nur bis zur Leerfahrt.
  let heil = null;
  for (let i = 0; i < 60 && !heil; i++) { const x = tag('simulation'); x.z.nr += i; x.tu({ art: 'ausloesen', ablauf: 'bahn' }); if (x.z.ablaeufe[0].daten.befund === 'frei') heil = x; }
  heil.weiter(120);
  assert.equal(heil.z.archiv[0].urteil, 'verschleppt'); assert.equal(heil.z.gestoppt.length, 0);
  // Wer seinen Fernstopp vergisst, findet die Bahn am nächsten Morgen wieder offen.
  const v = tag('simulation', 700);
  v.tu({ art: 'fernstopp', bahn: 'Volldampf' }); v.weiter(740); assert.equal(v.z.gestoppt.length, 1);
  v.weiter(515); assert.equal(v.z.gestoppt.length, 0);
  t.diagnostic(`MESSWERT 3 × 28 Tage Simulation ohne Befehl: ${folgen} Folgen (${[...folgeText].join(', ')}), um 9 Uhr steht an keinem Tag eine Bahn`);
});
const OEFFNET = 540;

test('Befund 5: In Casual bleibt die Alarmstufe, die der Parkleiter gesetzt hat', () => {
  const x = tag('casual');
  assert.ok(x.tu({ art: 'alarm', stufe: 'gelb' }).ok);
  x.tu({ art: 'ausloesen', ablauf: 'kind' }); x.weiter(60);
  assert.equal(x.z.ablaeufe.length, 0);
  assert.equal(x.z.stufe, 'gelb', 'ein fremder Ablauf nimmt sie nicht zurück');
  assert.equal(x.lage().alarmEmpfohlen, 'gelb', 'die Automatik der Leitung liest keine Aufforderung, sie zurückzunehmen');
  x.tu({ art: 'ausloesen', ablauf: 'gewitter' }); x.weiter(240);
  assert.equal(x.z.ablaeufe.length, 0); assert.equal(x.z.stufe, 'gelb', 'auch ein Gewitter nicht');
  assert.ok(x.tu({ art: 'alarm', stufe: 'gruen' }).ok); x.weiter(30);
  assert.equal(x.z.stufe, 'gruen');
  // Grün gegen den Bedarf gilt ebenso, bis ein neuer Fall mehr verlangt.
  x.tu({ art: 'ausloesen', ablauf: 'gewitter' }); x.weiter(15); assert.equal(x.z.stufe, 'gelb');
  x.tu({ art: 'alarm', stufe: 'gruen' }); x.weiter(10); assert.equal(x.z.stufe, 'gruen');
  // Ohne Zutun des Parkleiters nimmt die Zentrale ihre eigene Stufe zurück, seine endet mit dem Tag.
  const y = tag('casual'); y.tu({ art: 'alarm', stufe: 'gelb' }); y.weiter(850); assert.equal(y.z.stufe, 'gruen');
});

test('Befund 6: Beim Wechsel zu Casual holt die Zentrale die Alarmstufe nach', () => {
  const x = tag('simulation'), r = x.tu({ art: 'ausloesen', ablauf: 'gewitter' });
  x.weiter(3); x.tu({ art: 'entscheid', ablauf: r.ablauf, wahl: 'schliessen' }); x.weiter(3);
  assert.equal(x.z.stufe, 'gruen'); assert.equal(x.lage().alarmEmpfohlen, 'gelb');
  x.ctx.modus = 'casual'; x.weiter(1);
  assert.equal(x.z.stufe, 'gelb');
  x.weiter(240); assert.equal(x.z.stufe, 'gruen');
  // Umgekehrt: Ein vergessenes Gelb der Zentrale geht zurück, sobald sie wieder allein führt.
  const y = tag('simulation'); y.tu({ art: 'ausloesen', ablauf: 'bahn' }); y.weiter(300);
  assert.equal(y.z.ablaeufe.length, 0); assert.equal(y.z.stufe, 'gelb');
  y.ctx.modus = 'casual'; y.weiter(1); assert.equal(y.z.stufe, 'gruen');
});

test('Befund 7: Solange ein Kind vermisst wird, geht keine freie Durchsage hinaus', () => {
  const x = tag('simulation'), r = x.tu({ art: 'ausloesen', ablauf: 'kind' });
  for (const text of ['Der kleine Tim, 5 Jahre alt, wartet am Infopunkt Hafenstadt.', 'Tim Krause bitte zum Infopunkt', 'Wer hat Lena gesehen? Rotes Kleid, 4 Jahre', 'Ein Bub in blauer Jacke ist allein', 'T i m', 'Achtung']) {
    const a = x.tu({ art: 'durchsage', text }); assert.equal(a.ok, false, text); assert.match(a.text, /nie über Lautsprecher/);
  }
  assert.equal(x.ctx.ereignisse.filter((e) => e.art === 'sicherheit-durchsage').length, 0);
  // Die festen Durchsagen nennen niemanden und gehen weiter, mit Kennung oder Wortlaut.
  for (const [k, text] of Object.entries(R.DURCHSAGEN)) { assert.ok(x.tu({ art: 'durchsage', text: k }).ok); assert.equal(x.ctx.ereignisse.at(-1).text, text); assert.ok(x.tu({ art: 'durchsage', text }).ok); assert.doesNotMatch(text, /Kind|Junge|Mädchen|Eltern/); }
  assert.equal(x.tu({ art: 'durchsage', ablauf: r.ablauf, text: 'show' }).ok, false, 'zu diesem Ablauf nie');
  x.weiter(120); assert.equal(x.z.ablaeufe.length, 0);
  assert.ok(x.tu({ art: 'durchsage', text: 'Tim, du hast deine Mütze vergessen.' }).ok, 'danach geht freier Text wieder');
  for (const text of [{ a: 1 }, '', '   ', 7, null]) assert.equal(x.tu({ art: 'durchsage', text }).ok, false);
});

test('Befund 8: Die Evakuierungszeit einer Bahn ist gerechnet (Plätze, Höhe, Anfahrt), nicht aus dem Zeitziel abgeleitet', (t) => {
  const E8 = R.EVAKUIERUNG, zeilen = [], ueber = [];
  for (const f of R.fahrgeschaefte(PARK)) for (const [nr, s] of f.stellen.entries()) {
    const m = A.evakuierung(PARK, f.name, nr);
    // Von Hand: Anfahrt, dann alle Gäste nacheinander aus den Bügeln (zwei Helferpaare), Steg, Treppe.
    const hand = m.anSek + f.plaetze * (f.name === 'Flug über die Arktis' ? E8.liegendSek : E8.gastSek) / 2 + E8.stegM / E8.stegMs + Math.abs(s.hoehe) / E8.treppeMs;
    assert.ok(Math.abs(m.min - hand / 60) < 0.06, `${f.name}, ${s.name}: ${m.min} gegen ${hand / 60}`);
    if (nr === f.stellen.length - 1) zeilen.push(`${f.name} ${de(m.min)} von ${f.evakMin}`);
    if (m.min > f.evakMin) ueber.push(`${f.name}, ${s.name}: ${de(m.min)} von ${f.evakMin}`);
  }
  // Das Zeitziel geht nicht in die Rechnung ein: Ein anderes Ziel ändert die Zeit nicht.
  const inka = R.fahrgeschaefte(PARK).find((f) => f.name === 'Die Rache der Inka'), vorher = A.evakuierung(PARK, inka.name, 2).min, ziel = inka.evakMin;
  inka.evakMin = 60; assert.equal(A.evakuierung(PARK, inka.name, 2).min, vorher); inka.evakMin = ziel;
  assert.ok(A.evakuierung(PARK, inka.name, 2, 2).min > vorher, 'mit nur einem Helferpaar dauert es länger');
  assert.equal(A.evakuierung(PARK, inka.name, 2, 0).anSek, 0, 'das Bedienpersonal ist schon da');
  // Im Ablauf steht derselbe Wert, und er kann über dem Ziel liegen.
  let n = 0, drueber = 0;
  for (let i = 0; i < 80; i++) {
    const x = tag('casual'); x.z.nr += i; x.tu({ art: 'ausloesen', ablauf: 'bahn' }); x.weiter(60);
    const f = x.z.archiv[0]; if (!f.mess.evakMin) continue;
    n++; if (f.mess.evakMin > f.mess.evakZielMin) { drueber++; assert.match(x.ctx.ereignisse.find((e) => e.schritt === 'evakuierung').text, /nicht gehalten/); }
  }
  t.diagnostic(`MESSWERT Evakuierung an der ungünstigsten Stelle, Minuten ab der Anordnung: ${zeilen.join('; ')}`);
  t.diagnostic(`  über dem Zeitziel: ${ueber.join('; ') || 'keine'}`);
  t.diagnostic(`  ${n} Evakuierungen im Ablauf, ${drueber} über dem Zeitziel`);
});

test('Befund 9: Jede Zelle über 60 Sekunden steht mit Ort und Zeit da, dazu der Anteil über die ganze Außenkarte', (t) => {
  const S = schichten();
  for (const [name, m, ziel, wert] of [['Bereitschaft', E.mess.bereit, 60, (c) => Math.min(S.b1[c], S.b2[c], S.b3[c])], ['Sanitäter', E.mess.sani, 180, (c) => 2 * Math.min(S.s1[c], S.s2[c])]]) {
    const soll = new Map(), kante = E.zelle * E.feld;
    for (let c = 0; c < E.breite * E.hoehe; c++) if (S.b1[c] !== 255 && wert(c) > ziel) soll.set(c, wert(c));
    const genannt = [...m.ueber.park, ...m.ueber.umland.flatMap((g) => g.punkte.map((q) => [...q, g.ort]))];
    for (const [x, y, sek, ort] of genannt) {
      const c = Math.floor(y / kante) * E.breite + Math.floor(x / kante);
      // Punkte sind auf Meter gerundet und können dabei über die Zellkante rutschen: Dann gilt die Nachbarzelle.
      const k = [c, c - 1, c - E.breite, c - E.breite - 1].find((q) => soll.has(q) && (Math.abs(soll.get(q) - sek) <= 2 || (soll.get(q) === 254 && sek > 254)));   // ein Byte endet bei 254, die Liste nicht
      assert.ok(k !== undefined && ort.length > 3, `${name}: ${ort} ${x}/${y} ${sek} s`); soll.delete(k);
    }
    assert.equal(soll.size, 0, `${name}: jede Zelle genau einmal genannt`);
    assert.equal(m.karte.felder, m.park.felder + m.vorplatz.felder + m.umland.felder); assert.equal(m.karte.unter + m.karte.ueber, m.karte.felder);
    t.diagnostic(`MESSWERT ${name}: ${genannt.length} Zellen über ${ziel} s einzeln genannt (${m.ueber.park.length} im Park, ${genannt.length - m.ueber.park.length} im Umland); ganze Außenkarte: ${de(m.karte.anteil)} % von ${m.karte.felder.toLocaleString('de-DE')} Feldern in ${ziel} s, höchstens ${m.karte.max} s`);
  }
  assert.equal(M.lage(tag('casual').z, ctxNeu()).eintreff.bereitAnteilKarte, E.mess.bereit.karte.anteil);
});

test('Befund 10: Die Zaunmeldungen von heute zählen nur heute', () => {
  const c = ctxNeu({ modus: 'casual' }), z = M.neu(PARK, SEED);
  let gesamt = 0;
  for (let d = 1; d <= 28; d++) {
    const ab = c.ereignisse.length; laufe(M, z, c, { tag: d, dt: 5 });
    const heute = c.ereignisse.slice(ab).filter((e) => e.art === 'sicherheit-meldung' && e.ort === 'Zaun').length; gesamt += heute;
    assert.equal(M.lage(z, c).technik.zaun.meldungenHeute, heute, 'Tag ' + d);
  }
  assert.ok(gesamt > 0);
});

test('Befund 11: Dienstfreie Teams rücken nachts nicht aus, die Bereitschaft springt ein', () => {
  const frei = /^(s[12]|notfall|pr-)/;
  for (const art of ARTEN) for (const modus of ['casual', 'simulation']) {
    const x = tag(modus, 1380), r = x.tu({ art: 'ausloesen', ablauf: art });
    assert.ok(r.ok, art);
    const wer = new Set();
    x.weiter(380, 1, () => { if (x.ctx.ereignisse.length && x.z.zeit % 1440 >= 390 && x.z.zeit % 1440 < 1320) return; for (const e of x.z.einsaetze) wer.add(e.team); for (const q of x.lage().teams) assert.ok(q.imDienst || !q.ablauf, `${art}: ${q.id} ist dienstfrei und im Einsatz`); assert.deepEqual(x.pruefe(), []); });
    assert.deepEqual([...wer].filter((id) => frei.test(id)), [], `${art}, ${modus}: niemand kommt aus dem Bett`);
    if (art === 'medizin') assert.ok([...wer].some((id) => /^b\d/.test(id)), 'die Bereitschaft hilft');
  }
  const x = tag('casual', 1385);
  const n = x.tu({ art: 'team', team: 'pr-hafen', ziel: { x: 225, y: 143 } }); assert.equal(n.ok, false); assert.match(n.text, /dienstfrei/);
  assert.ok(x.tu({ art: 'team', team: 'b1a', ziel: { x: 225, y: 143 } }).ok, 'die Bereitschaft ist 24 Stunden da');
  // Wer um 22 Uhr noch an einem Fall arbeitet, macht ihn zu Ende. Ein Auftrag des Parkleiters endet mit der Schicht.
  const y = tag('casual', 1300); y.tu({ art: 'ausloesen', ablauf: 'medizin', befund: 'ernst' }); y.tu({ art: 'team', team: 'pr-polar', ziel: { x: 225, y: 143 } });
  y.weiter(25); assert.ok(y.z.einsaetze.some((e) => /^s\d/.test(e.team))); assert.ok(!y.z.einsaetze.some((e) => e.team === 'pr-polar')); assert.ok(y.lage().teams.every((q) => q.imDienst || !q.ablauf));
  // Die Nachtübung um 1:00 Uhr machen Teams, die da sind.
  const c = ctxNeu(), z = M.neu(PARK, SEED); laufe(M, z, c, { tag: RUHIG, minuten: 70 });
  const u = c.ereignisse.find((e) => e.art === 'sicherheit-uebung').text; assert.doesNotMatch(u, /Notfall- und Evakuierungsteam/); assert.match(u, /Bereitschaft/);
});

test('Befund 12: Es geht das Team, das der Parkleiter schickt', () => {
  const x = tag('simulation'), r = x.tu({ art: 'ausloesen', ablauf: 'kind', sektor: 'hafen' }); x.weiter(10);
  const nah = x.lage().ablaeufe[0], q = x.tu({ art: 'team', team: 'pr-polar', ziel: r.ablauf });
  assert.ok(q.ok); assert.match(q.text, /Polarlichterwelt/); assert.deepEqual(x.z.einsaetze.map((e) => e.team), ['pr-polar']);
  assert.equal(x.z.ablaeufe[0].mess.anSek, q.sek, 'der Ablauf rechnet mit der genannten Zeit');
  assert.equal(nah.schritt, 'schicken');
  const h = tag('simulation'), rh = h.tu({ art: 'ausloesen', ablauf: 'kind', sektor: 'hafen' }); h.weiter(10);
  const qh = h.tu({ art: 'team', team: 'pr-hafen', ziel: rh.ablauf }); assert.ok(qh.sek < q.sek, `aus dem Hafen ${qh.sek} s, aus der Polarlichterwelt ${q.sek} s`);
  for (const team of ['b2b', 'b1a', 'b3b']) {
    const b = tag('simulation'), rb = b.tu({ art: 'ausloesen', ablauf: 'raeumung' }); b.weiter(2);
    const a = b.tu({ art: 'team', team, ziel: rb.ablauf });
    assert.ok(a.ok); assert.deepEqual(b.z.einsaetze.map((e) => e.team), [team]); assert.equal(b.z.ablaeufe[0].mess.bereitSek, a.sek);
  }
  // Ein gebundenes Team kann nichts beantworten.
  const g = tag('simulation'), rg = g.tu({ art: 'ausloesen', ablauf: 'raeumung' }); g.weiter(2); g.tu({ art: 'team', team: 'b2b', ziel: { x: 225, y: 143 } });
  assert.equal(g.tu({ art: 'team', team: 'b2b', ziel: rg.ablauf }).ok, false); assert.equal(g.z.ablaeufe[0].schritt, 'erkunden');
});

test('Befund 13: team nimmt nur Ziele, die es gibt und die jemand erreicht', () => {
  for (const team of ['b1a', 's1', 'st-hafen', 'notfall']) for (const ziel of [{ x: 200 }, { x: 200, y: NaN }, { x: 20, y: 20 }, { x: 1e9, y: 1e9 }, { x: -1, y: 300 }, { x: '200', y: '200' }, {}, null, undefined, 'a99', 7]) {
    const x = tag('simulation'), vorher = JSON.stringify(x.z), r = x.tu({ art: 'team', team, ziel });
    assert.equal(r.ok, false, team + ' ' + JSON.stringify(ziel)); assert.doesNotMatch(r.text, /NaN|Infinity/); assert.equal(JSON.stringify(x.z), vorher);
  }
  const x = tag('simulation'), r = x.tu({ art: 'team', team: 'b1a', ziel: { x: 225, y: 143 } });
  assert.ok(r.ok && Number.isFinite(r.sek)); assert.deepEqual(keinJson(x.z), []);
  assert.deepEqual(eintreff(NaN, 5).bereit, [Infinity, Infinity, Infinity], 'die Abfrage nennt einen Ort, den es nicht gibt, unerreichbar');
});

test('Befund 14: Ein Auftrag endet von selbst, das Team kommt zurück', () => {
  const x = tag('casual'), teams = x.lage().teams.filter((q) => q.id !== 'zentrale');
  for (const q of teams) assert.ok(x.tu({ art: 'team', team: q.id, ziel: { x: 325, y: 394 } }).ok, q.id);
  assert.equal(x.lage().teams.filter((q) => q.id !== 'zentrale' && q.frei > 0).length, 0);
  assert.equal(x.tu({ art: 'team', team: 'zentrale', ziel: { x: 325, y: 394 } }).ok, false, 'die Zentrale ist 24 Stunden besetzt');
  x.weiter(80);
  assert.equal(x.z.einsaetze.length, 0); assert.ok(x.lage().teams.every((q) => q.frei === q.staerke));
  // Eigene Dauer.
  assert.ok(x.tu({ art: 'team', team: 'st-hafen', ziel: { x: 325, y: 394 }, minuten: 200 }).ok); x.weiter(190); assert.equal(x.z.einsaetze.length, 1); x.weiter(30); assert.equal(x.z.einsaetze.length, 0);
  for (const minuten of ['lang', -5, 0, 1e9, NaN]) assert.equal(x.tu({ art: 'team', team: 'st-hafen', ziel: { x: 325, y: 394 }, minuten }).ok, false);
});

test('Befund 15: Nach einer Räumung über 20 Uhr hinaus holt die Zentrale den Torplan nach', () => {
  const x = tag('casual', 1170); x.tu({ art: 'raeumung' });
  x.weiter(100); assert.equal(x.z.ablaeufe.length, 0); assert.deepEqual(x.z.tore.map((q) => q.zu), [false, true, true, true, true, true], 'um 21:10 Uhr');
  x.weiter(100); assert.ok(x.z.tore.every((q) => q.zu), 'um 22:50 Uhr');
  assert.ok(!x.ctx.ereignisse.some((e) => /schritt|entscheidung/.test(e.art) && e.schritt === 'danach' && e.minute >= 1200), 'nach 20 Uhr fragt niemand nach dem Öffnen');
  const y = tag('casual', 1335); y.tu({ art: 'raeumung' }); y.weiter(70); assert.ok(y.z.tore.every((q) => q.zu), 'Räumung über 22:30 Uhr');
  // Am Tag bleiben die Tore nach der Räumung offen.
  const v = tag('casual', 780); v.tu({ art: 'raeumung' }); v.weiter(120); assert.ok(v.z.tore.every((q) => !q.zu));
});

test('Befund 16: Die Frist in lage ist die, die wirklich gilt', () => {
  for (const modus of ['casual', 'simulation']) {
    const x = tag(modus), r = x.tu({ art: 'ausloesen', ablauf: 'gasse' });
    x.weiter(1.5, 1.5);
    const e = x.lage().ablaeufe[0].entscheidung, frist = e.frist;
    assert.equal(e.restMin, Math.round((frist - x.z.zeit) * 10) / 10);
    x.weiter(frist - x.z.zeit - 0.25, 0.25); assert.equal(x.lage().ablaeufe[0].entscheidung.stufe, 0, modus + ': vorher geschieht nichts');
    x.weiter(0.5, 0.25);
    const danach = x.lage().ablaeufe[0];
    if (modus === 'casual') { assert.equal(danach.schritt, 'lenken'); assert.equal(e.restMin, 0.5); } else assert.equal(danach.entscheidung.stufe, 1);
    assert.equal(r.ablauf, danach.id);
  }
});

test('Befund 17: Die Räumzeit zählt den Vorlauf einmal, gemessen an den Ereignissen', (t) => {
  const s = PARK.sicherheit, gemessen = {};
  for (const [zahl, soll] of [[10000, 13.2], [7225, 11.3], [0, 6.6]]) {
    const x = tag('casual', 780, { gaeste: { imPark: zahl } });
    x.tu({ art: 'raeumung' }); x.weiter(90);
    const um = (f) => x.ctx.ereignisse.find(f).minute, rot = um((e) => e.art === 'sicherheit-alarm' && e.stufe === 'rot'), draussen = um((e) => e.schritt === 'kontrolle') - rot;
    // Von Hand (Annahme S17): 2 Minuten Vorlauf, 276 m mit 1 m/s, doppelte Durchflusszeit durch 10 Notgassen zu 3 m und das Tor mit 9 m bei 1,3 Personen je Meter und Sekunde.
    const hand = 2 + 276 / 60 + 2 * zahl / ((s.notausgaenge.length * 3 + 9) * 1.3) / 60;
    assert.ok(Math.abs(hand - soll) < 0.06, `${hand}`); assert.ok(Math.abs(draussen - soll) < 0.11, `${zahl} Gäste: ${draussen} Minuten, von Hand ${soll}`);
    assert.equal(x.z.archiv[0].mess.draussenNachMin, Math.round(draussen * 10) / 10);
    gemessen[zahl] = draussen;
  }
  t.diagnostic(`MESSWERT alle draußen ab Alarm Rot: ${Object.entries(gemessen).map(([n, m]) => `${Number(n).toLocaleString('de-DE')} Gäste ${de(m)} Minuten`).join('; ')} (Zielzeit ${R.RAEUMUNG_ZIEL_MIN}); eine Formel, kein Gästestrom`);
});

test('Befund 18: Verschleiß in ganzen Prozent wird als Prozent gelesen, auch die 1', () => {
  const v = P.verschleiss;
  assert.equal(v({ a: { verschleiss: 1 } }), 0.01);
  assert.equal(v({ a: { verschleiss: 0 }, b: { verschleiss: 1 } }), 0.005);
  assert.equal(v({ a: { verschleiss: 1 }, b: { verschleiss: 80 } }), 0.405, 'eine Lage, eine Einheit');
  assert.equal(v({ a: { verschleiss: 0.5 }, b: { verschleiss: 1 } }), 0.75, 'Anteile bleiben Anteile');
  assert.equal(v({ a: { verschleiss: NaN } }), null); assert.equal(v({ a: { verschleiss: 250 } }), 1);
});

test('Befund 19: tor nimmt nur eine Tornummer und eine klare Ansage', () => {
  for (const tor of [null, '', undefined, [3], [], true, -1, 1.5, 6, NaN, 'Hafen']) {
    const x = tag('simulation'); assert.equal(x.tu({ art: 'tor', tor, zu: true }).ok, false, String(tor)); assert.ok(x.z.tore.every((q) => !q.zu));
  }
  const x = tag('simulation');
  for (const zu of [undefined, null, 'ja', 1]) assert.equal(x.tu({ art: 'tor', tor: 0, zu }).ok, false);
  assert.ok(x.tu({ art: 'tor', tor: 0, zu: true }).ok); assert.ok(x.z.tore[0].zu); assert.ok(x.tu({ art: 'tor', tor: 'alle', zu: false }).ok);
});

test('Einstieg mitten am Tag: Tore stehen nach Plan, die Routine des Vortags läuft nicht nach', () => {
  for (const [minute, zu] of [[600, 0], [1210, 5], [1380, 6], [120, 6]]) {
    const c = ctxNeu(), z = M.neu(PARK, SEED); laufe(M, z, c, { tag: RUHIG, minute, minuten: 5 });
    assert.equal(z.tore.filter((q) => q.zu).length, zu, 'um ' + minute); assert.deepEqual(c.ereignisse.filter((e) => /sicherheit-(tor|uebung|drohne)/.test(e.art) && e.minute < minute + 5 && minute !== 120), []);
    // Danach eine Lücke von drei Tagen (die App war zu).
    laufe(M, z, c, { tag: RUHIG + 3, minute: 600, minuten: 5 }); assert.ok(z.tore.every((q) => !q.zu)); assert.deepEqual(M.pruefe(z, c), []);
  }
});

test('Hinweise zur Schnittstelle: lage liest kein anderes Modul, gaengeGesperrt für betrieb, Gleichlauf auch mit Befehlen', () => {
  const x = tag('casual', 780, { gaeste: { imPark: 6000 } }); x.weiter(1);
  x.ctx.lies = () => { throw new Error('lage darf nicht lesen'); };
  assert.deepEqual(x.lage().technik.zaehlung, { gesamt: 6000, quelle: 'gaeste' }); x.pruefe();
  const r = tag('casual'); r.tu({ art: 'ausloesen', ablauf: 'rohrbruch' }); r.weiter(10);
  assert.deepEqual(r.lage().gaengeGesperrt, [r.z.ablaeufe[0].daten.stueck]);
  const l = x.lage(); assert.equal(l.technik.zaun.hoeheM, 2.8); assert.equal(l.technik.funk, 'Digitalfunk'); assert.equal(l.technik.sichtschutz, true); assert.equal(l.teams.find((q) => q.id === 'notfall').hoeherQualifiziert, 4);
  // Befehle zu festen Zeiten, Wechsel des Modus um 12 und 15 Uhr: dt = 1, 15, 30 und 60 geben dasselbe.
  const lauf = (dt) => {
    const c = ctxNeu({ modus: 'casual' }), z = M.neu(PARK, 5);
    laufe(M, z, c, { minuten: 10 * 1440, dt, vor: (u) => {
      const b = { 600: { art: 'alarm', stufe: 'gelb' }, 660: { art: 'ausloesen', ablauf: 'gewitter' }, 720: { art: 'team', team: 'st-hafen', ziel: { x: 225, y: 143 } }, 840: { art: 'alarm', stufe: 'gruen' }, 1080: { art: 'raeumung' }, 1260: { art: 'fernstopp', bahn: 'aussen' } }[u.minute];
      if (b && u.tag % 2) M.befehl(z, b, c);
      if (u.minute === 720) c.modus = 'simulation'; if (u.minute === 900) c.modus = 'casual';
    } });
    return JSON.stringify([z, c.ereignisse]);
  };
  const eins = lauf(1); for (const dt of [15, 30, 60]) assert.ok(lauf(dt) === eins, 'dt = ' + dt);
});

test('Räumung: Meldet gaeste nach 90 Minuten immer noch Gäste, geht das Team die Welten ab, und der Ablauf endet', () => {
  const x = tag('casual', 780, { gaeste: { imPark: 12, raeumung: { laeuft: true } } }); assert.ok(x.tu({ art: 'raeumung' }).ok); x.weiter(80); assert.equal(x.lage().ablaeufe.filter((a) => a.art === 'raeumung').length, 1, 'nach 80 Minuten wird noch gewartet');
  x.weiter(120); assert.deepEqual(x.lage().ablaeufe.filter((a) => a.art === 'raeumung'), []); assert.deepEqual(x.pruefe(), []);
});
