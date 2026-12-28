// Park-Simulation, Modul netze: je Fehler der Prüfung vom 28.12.2026 (Stand e1936560) ein Test, dazu Handrechnungen mit festen Zahlen.
// Die Handrechnungen lesen werte.js absichtlich nicht: Eine verstellte Annahme soll hier auffallen.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as N from '../../js/park/sim/netze/index.js';
import { PARK, ctxNeu, laufe } from './sim-hilfe.mjs';

const S = N.aufbau(PARK);
const start = (modus = 'casual', bis = 0, wetter) => {
  const ctx = ctxNeu({ modus }), z = N.neu(PARK, 1);
  if (wetter) N.befehl(z, { art: 'wetter', ...wetter }, ctx);
  if (bis) laufe(N, z, ctx, { minuten: bis });
  return { ctx, z, abs: bis };
};
const weiter = (o, minuten, jeMinute) => {
  for (let i = 0; i < minuten; i++) { N.tick(o.z, { tag: ((o.abs / 1440) | 0) + 1, minute: o.abs % 1440, dt: 1 }, o.ctx); o.abs++; if (jeMinute) jeMinute(i); }
};
const ok = (o, b) => { const r = N.befehl(o.z, b, o.ctx); assert.equal(r.ok, true, r.text); return r; };
const nein = (o, b) => { const r = N.befehl(o.z, b, o.ctx); assert.equal(r.ok, false, JSON.stringify(b) + ': ' + r.text); return r; };
const lage = o => N.lage(o.z, o.ctx);
const art = (o, name) => o.ctx.ereignisse.filter(e => e.art === 'netze-' + name);
const abs = e => (e.tag - 1) * 1440 + e.minute;
const [BRUCH1, BRUCH2] = ['213/309-188/305', '336/240-379/249'];   // zwei Äste des Wasserkreislaufs

test('Fehler 1: Der Wasserkreislauf wird nie negativ, die Pumpen laufen nicht trocken, die Bilanz geht auf', t => {
  const o = start('simulation', 600), heil = start('simulation', 600);
  for (const kante of [BRUCH1, BRUCH2]) ok(o, { art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante });
  // Bilanz je Minute: Becken und Zisterne ändern sich um Regen und Trinkwasser minus Leck und Verdunstung
  let min = 1e9, trocken = 0, trockenlauf = 0, soll = o.z.wasser.volumen + o.z.wasser.zisterne, fehler = 0;
  const reihe = [];
  weiter(o, 10 * 1440, i => {
    N.tick(heil.z, { tag: ((heil.abs / 1440) | 0) + 1, minute: heil.abs % 1440, dt: 1 }, heil.ctx); heil.abs++;
    const w = o.z.wasser, m = (o.abs - 1) % 1440;
    soll += (1 + (o.z.trink - heil.z.trink) - w.leck - (m >= 540 && m < 1200 ? 1.5 : 0.3)) / 60;
    fehler = Math.max(fehler, Math.abs(w.volumen + w.zisterne - soll));
    min = Math.min(min, w.volumen);
    if (w.volumen < 0.5 * S.wasserM3 - 10) { trocken++; if (w.fluss) trockenlauf++; }
    if (i % 1440 === 1439) reihe.push(`${lage(o).wasserwerte.pegel} %`);
  });
  assert.ok(min >= 0, `kleinstes Volumen ${min} m³`);
  assert.equal(trockenlauf, 0, 'unter halbem Pegel fördert keine Pumpe');
  assert.deepEqual(N.pruefe(o.z, o.ctx), []);
  assert.ok(fehler < 1e-6, `Bilanzfehler ${fehler} m³`);
  assert.equal(lage(o).fahrgeschaefte['Sturmbucht'].wasser, false, 'die Wasserfahrten stehen');
  // Reparatur nach zehn Tagen: Wie lange füllt der Hausanschluss nach?
  for (const kante of [BRUCH1, BRUCH2]) ok(o, { art: 'wartung', netz: 'wasser', kante });
  const ab = o.abs;
  while (!o.z.wasser.frei && o.abs < ab + 20 * 1440) weiter(o, 1);
  const tage = (o.abs - ab) / 1440;
  assert.ok(o.z.wasser.frei, 'nach der Reparatur fahren die Boote wieder');
  // 28 Tage liegen lassen, dazu eine vorsätzlich kaputte Zahl: pruefe merkt sie
  const lang = start('simulation', 600);
  for (const kante of [BRUCH1, BRUCH2]) ok(lang, { art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante });
  let tief = 1e9;
  weiter(lang, 28 * 1440, () => { tief = Math.min(tief, lang.z.wasser.volumen); });
  assert.ok(tief >= 0); assert.deepEqual(N.pruefe(lang.z, lang.ctx), []);
  lang.z.wasser.volumen = -1;
  assert.match(N.pruefe(lang.z, lang.ctx).join(), /Wasserstand/);
  t.diagnostic(`Zwei offene Rohrbrüche: Pegel am Ende von Tag 1 bis 10 ${reihe.join(', ')}; Minuten ohne Umwälzung unter 50 % ${trocken}; Bilanzfehler ${fehler.toExponential(1)} m³; tiefster Stand in 28 Tagen ${(tief / S.wasserM3 * 100).toFixed(1)} %`);
  t.diagnostic(`Reparaturauftrag nach zehn Tagen: Wasserfahrten frei nach ${tage.toFixed(1)} Tagen; Meldungen umwaelzung-aus ${art(o, 'umwaelzung-aus').length}, pegel-niedrig ${art(o, 'pegel-niedrig').length}, pegel-normal ${art(o, 'pegel-normal').length}`);
});

test('Fehler 2: Trinkwasser gibt höchstens 80 m³/h ab; reicht der Hausanschluss nicht, ist ok falsch', t => {
  // ungestörter Tag: Der Hausanschluss trägt den Park zu jeder Stunde
  const heil = start('simulation'); let spitze = 0;
  weiter(heil, 1440, () => { const l = lage(heil).trinkwasser; assert.equal(l.ok, true); spitze = Math.max(spitze, l.last); });
  // ein offener Bruch im Kreislauf: Die Nachspeisung nimmt nur, was übrig ist
  const o = start('simulation', 600);
  ok(o, { art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante: BRUCH1 });
  let max = 0, voll = 0, bis90 = 0;
  weiter(o, 3 * 1440, i => {
    const l = lage(o).trinkwasser;
    max = Math.max(max, l.last); if (l.reserve === 0) voll++;
    assert.ok(l.last <= 80 && l.reserve >= 0, `Minute ${i}: ${l.last} m³/h`);
    assert.equal(l.ok, true); assert.equal(l.ohne, 0);
    if (!bis90 && !o.z.wasser.frei) bis90 = i;
  });
  assert.ok(voll > 1000, 'die Zisterne wird aus dem Hausanschluss gefüllt');
  // Bruch im Trinkwassernetz zur Mittagsspitze: Das Leck nimmt mehr, als der Anschluss hergibt
  const l = start('simulation', 720);
  ok(l, { art: 'stoerung', was: 'rohrbruch', netz: 'trinkwasser', kante: '408/249-448/206' }); weiter(l, 2);
  const knapp = lage(l).trinkwasser;
  assert.ok(knapp.last > 80 && knapp.reserve < 0);
  assert.equal(knapp.ok, false); assert.ok(knapp.fehlt > 0);
  assert.equal(lage(l).verbraucher.hafenhotel.trinkwasser, false, 'der Druck fällt im ganzen Netz');
  assert.equal(art(l, 'trinkwasser-mangel').length, 1);
  const tag0 = l.z.heute.trinkwasser; weiter(l, 60);
  assert.ok(l.z.heute.trinkwasser - tag0 <= 80 + 1e-9, 'gezählt wird, was wirklich fließt');
  ok(l, { art: 'ventil', netz: 'trinkwasser', kante: '408/249-448/206', zu: true }); weiter(l, 1);
  assert.equal(lage(l).verbraucher.hafenhotel.trinkwasser, true); assert.equal(art(l, 'trinkwasser-normal').length, 1);
  t.diagnostic(`Ungestört höchstens ${spitze} von 80 m³/h. Ein offener Bruch im Kreislauf, drei Tage: höchstens ${max} m³/h, ${voll} Minuten am Anschlag, 0 darüber; Wasserfahrten stehen ab ${(bis90 / 60).toFixed(1)} Stunden nach dem Bruch`);
  t.diagnostic(`Bruch im Trinkwassernetz um 12:00 Uhr: Bedarf ${knapp.last} m³/h, es fehlen ${knapp.fehlt}, ok ${knapp.ok}`);
});

test('Fehler 3: Läuft der Server im Park, führt er, auch wenn die Übernahme an der toten Leitung hängt', t => {
  for (const modus of ['casual', 'simulation']) {
    const o = start(modus, 600);
    ok(o, { art: 'stoerung', was: 'anlage', anlage: 'server' });
    if (modus === 'simulation') { ok(o, { art: 'zweitsystem', an: true }); ok(o, { art: 'wartung', anlage: 'server' }); }
    weiter(o, 2);
    ok(o, { art: 'stoerung', was: 'wan', dauer: 0 });
    let ohne = 0;
    weiter(o, 7 * 1440, i => { if (lage(o).daten.ohne) ohne++; if (i < 130) assert.notEqual(o.z.daten.aktiv, 'zweit', 'ohne Leitung nach außen übernimmt niemand'); });
    assert.equal(o.z.daten.aktiv, 'park');
    assert.ok(ohne <= 135, `${modus}: ${ohne} Minuten ohne Daten, die Reparatur dauert 135`);
    assert.deepEqual(N.pruefe(o.z, o.ctx), []);
    ok(o, { art: 'stoerung', was: 'wan', ende: true }); weiter(o, 30);
    assert.equal(o.z.daten.aktiv, 'park', 'die abgelöste Übernahme lebt nicht wieder auf');
    t.diagnostic(`${modus}: Server aus um 10:00 Uhr, Leitung nach außen ab 10:02 Uhr für immer weg: ${ohne + 2} Minuten ohne Daten, danach führt der Server im Park`);
  }
  // Eine hängende Übernahme lässt sich abbrechen; ohne Leitung nennt der Befehl den Grund
  const o = start('simulation', 600);
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'server' }); ok(o, { art: 'zweitsystem', an: true }); weiter(o, 1);
  ok(o, { art: 'stoerung', was: 'wan', dauer: 0 });
  assert.match(nein(o, { art: 'zweitsystem', an: true }).text, /Keine Verbindung/);
  ok(o, { art: 'zweitsystem', an: false });
  ok(o, { art: 'stoerung', was: 'wan', ende: true }); weiter(o, 10);
  assert.equal(o.z.daten.aktiv, 'keins');
});

test('Fehler 4: Was der Parkleiter selbst abwirft oder trennt, ist kein Stromausfall', t => {
  for (let ab = 2; ab <= 8; ab++) {
    const o = start('simulation', 630);
    ok(o, { art: 'lastabwurf', ab }); weiter(o, 2);
    const l = lage(o), weg = S.v.filter(c => c.v >= ab);
    assert.equal(l.strom.ok, true, 'ab ' + ab); assert.equal(l.strom.ohne, 0); assert.equal(l.strom.abgeschaltet, weg.length);
    for (const c of weg) assert.deepEqual([l.verbraucher[c.id].strom, l.verbraucher[c.id].abgeschaltet], [false, true], c.id);
    // Fällt danach das Netz aus, ist es ein Stromausfall, und die Verbraucherminuten zählen
    const vor = o.z.heute.ohneStrom;
    ok(o, { art: 'stoerung', was: 'netz', dauer: 0 }); weiter(o, 10);
    assert.equal(lage(o).strom.ok, false);
    assert.equal(o.z.heute.ohneStrom - vor, 10 * S.v.filter(c => c.v > 4).length, 'ab ' + ab);
  }
  // Trennstelle in einer Stichleitung: gewollt. Kabelschnitt an derselben Stelle: Störung.
  const stich = '408/249-448/206', hand = start('simulation', 600), schnitt = start('simulation', 600);
  ok(hand, { art: 'umschalten', netz: 'strom', kante: stich, offen: true }); weiter(hand, 2);
  ok(schnitt, { art: 'stoerung', was: 'schnitt', netz: 'strom', kante: stich }); weiter(schnitt, 2);
  const a = lage(hand).strom, b = lage(schnitt).strom;
  assert.deepEqual([a.ok, a.ohne, b.ok, b.abgeschaltet], [true, 0, false, 0]);
  assert.equal(a.abgeschaltet, b.ohne);
  assert.equal(hand.z.heute.ohneStrom, 0);
  // Server von Hand vom Ring getrennt: Er läuft am Batteriepuffer, der Zähler wird nicht negativ
  const s = start('simulation', 600), kn = S.v[S.I.server].an.strom.k;
  for (const k of S.netze.strom.kanten) if (k.a === kn || k.b === kn) ok(s, { art: 'umschalten', netz: 'strom', kante: k.id, offen: true });
  weiter(s, 5);
  assert.equal(s.z.hat[S.I.server], 2); assert.ok(s.z.heute.ohneStrom >= 0); assert.equal(lage(s).strom.ok, true);
  t.diagnostic(`Lastabwurf ab Stufe 2 bis 8 am gesunden Netz: strom.ok wahr, ohne 0, abgeschaltet ${[2, 3, 4, 5, 6, 7, 8].map(n => S.v.filter(c => c.v >= n).length).join(', ')}; Trennstelle ${stich} offen: ${a.abgeschaltet} abgeschaltet, ok; Kabelschnitt dort: ${b.ohne} ohne Strom, nicht ok`);
});

test('Fehler 5: Nach dem Wechsel zu Casual nimmt die Technik alles Offene auf', t => {
  const o = start('simulation', 600);
  ok(o, { art: 'lastabwurf', ab: 2 });
  ok(o, { art: 'ventil', netz: 'trinkwasser', kante: 0, zu: true });
  ok(o, { art: 'umschalten', netz: 'daten', kante: '408/249-448/206', offen: true });
  ok(o, { art: 'schalten', was: 'raum-wasseraufbereitung', an: false });
  ok(o, { art: 'generator', nr: 1, an: true });            // Probelauf, den niemand beendet
  ok(o, { art: 'zweitsystem', an: true });
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'pumpe-1' });
  ok(o, { art: 'wartung', anlage: 'pumpe-1', tag: 20 });   // Reparatur auf Tag 20 vertagt
  weiter(o, 60);
  assert.equal(lage(o).verbraucher['medizin-1'].strom, false);
  o.ctx.modus = 'casual'; weiter(o, 2);
  let l = lage(o);
  assert.deepEqual([l.strom.freigabeBis, l.strom.ohne, l.strom.abgeschaltet, l.trinkwasser.ohne, l.trinkwasser.abgeschaltet, l.daten.abgeschaltet], [8, 0, 0, 0, 0, 0]);
  assert.equal(l.verbraucher['medizin-1'].strom, true); assert.equal(l.verbraucher.hafenhotel.strom, true);
  assert.equal(l.notstrom.generatoren[0].status, 'bereit', 'der Probelauf ist beendet');
  const e = art(o, 'technik-schaltet-zu');
  assert.equal(e.length, 1);
  weiter(o, 16);
  assert.equal(lage(o).daten.aktiv, 'park');
  weiter(o, 1440);
  l = lage(o);
  assert.deepEqual([l.wartung.ausgefallen, l.wartung.offen, l.wartung.schaeden], [[], [], []]);
  assert.ok(Math.abs(l.hallentemperatur - 13) < 0.01);
  assert.ok(Object.values(l.fahrgeschaefte).every(f => f.frei));
  // Von Hand gestoppte Generatoren während eines Ausfalls
  const g = start('simulation', 600);
  ok(g, { art: 'stoerung', was: 'netz', dauer: 0 }); weiter(g, 5);
  for (const nr of [1, 2]) ok(g, { art: 'generator', nr, an: false });
  weiter(g, 5); assert.equal(lage(g).strom.quelle, 'batterie');
  g.ctx.modus = 'casual'; weiter(g, 2);
  assert.equal(lage(g).strom.quelle, 'notstrom');
  // In Casual gilt, was man selbst schaltet, bis zum Rundgang der Technik um 6:30 Uhr
  const c = start('casual', 600);
  ok(c, { art: 'schalten', was: 'ladepunkte', an: false }); weiter(c, 1440 + 390 - 600);
  assert.equal(lage(c).verbraucher.ladepunkte.strom, false);
  weiter(c, 1);
  assert.equal(lage(c).verbraucher.ladepunkte.strom, true);
  // In der Simulation schaltet niemand von selbst zu
  const s = start('simulation', 600);
  ok(s, { art: 'lastabwurf', ab: 7 }); weiter(s, 3 * 1440);
  assert.equal(lage(s).strom.freigabeBis, 6);
  t.diagnostic(`Wechsel zu Casual um 11:00 Uhr: „${e[0].text}“; nach zwei Minuten 0 Verbraucher ohne Strom, 0 ohne Trinkwasser; einen Tag später Halle ${l.hallentemperatur} Grad, alle 14 Fahrgeschäfte frei`);
});

test('Fehler 6: befehl wirft nie, lehnt Unsinn ab und lässt den Zustand JSON-gleich', t => {
  const o = start('simulation', 600), vor = JSON.stringify({ ...o.z, rev: 0 });
  for (const b of [{ art: 'ventil', netz: 'wasser', kante: 1.5, zu: true }, { art: 'umschalten', netz: 'strom', kante: 1.5, offen: true }, { art: 'stoerung', was: 'schnitt', netz: 'strom', kante: 1.5 }, { art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante: 1.5 },
    { art: 'ventil', netz: 'constructor', kante: 1, zu: true }, { art: 'wartung', netz: 'constructor', kante: 1 }, { art: 'wartung', netz: 'toString' }, { art: 'stoerung', was: 'schnitt', netz: 'valueOf' }, { art: 'stoerung', was: 'rohrbruch', netz: 'valueOf' },
    { art: 'wartung', anlage: 'trafo', tag: 'abc' }, { art: 'wartung', anlage: 'trafo', tag: 2, minute: 'x' }, { art: 'wartung', anlage: 'trafo', tag: -3 }]) nein(o, b);
  assert.equal(JSON.stringify({ ...o.z, rev: 0 }), vor, 'abgelehnte Befehle ändern nichts');
  // jeder Befehl mit jedem Feld und jedem unpassenden Wert
  const werte = [undefined, null, true, -1, 0, 1, 1.5, 3e9, NaN, Infinity, 1e300, '', 'x', '1', 'constructor', '__proto__', 'wasser', 'strom', 'netz', 'trafo', 'server', [], {}, [1]];
  const felder = { generator: ['nr', 'an'], schalten: ['was', 'an'], lastabwurf: ['ab'], ventil: ['netz', 'kante', 'zu'], wartung: ['anlage', 'netz', 'kante', 'tag', 'minute'], umschalten: ['netz', 'kante', 'offen'], tanken: [], zweitsystem: ['an'], stoerung: ['was', 'netz', 'kante', 'anlage', 'dauer', 'ende', 'grund'], wetter: ['aussen', 'sonne', 'regen'] };
  assert.deepEqual(Object.keys(felder).sort(), Object.keys(N.BEFEHLE).sort());
  const grund = { netz: 'wasser', kante: 0, anlage: 'trafo', was: 'rohrbruch' };
  let n = 0;
  for (const [name, f] of Object.entries(felder)) for (const was of name === 'stoerung' ? ['netz', 'wan', 'schnitt', 'rohrbruch', 'anlage', 'serverbrand'] : ['ladepunkte']) for (const feld of f) for (const w of werte) {
    const p = { ctx: ctxNeu({ modus: 'simulation' }), z: JSON.parse(vor), abs: 600 };
    const r = N.befehl(p.z, { ...grund, art: name, was, ...(was === 'schnitt' || name === 'umschalten' ? { netz: 'strom' } : {}), [feld]: w }, p.ctx);
    n++;
    assert.equal(typeof r.ok, 'boolean'); assert.equal(typeof r.text, 'string');
    weiter(p, 3); N.linien(p.z, p.ctx); JSON.stringify(lage(p));
    assert.deepEqual(JSON.parse(JSON.stringify(p.z)), p.z, `${name} ${feld} = ${String(w)}: Zustand bleibt JSON`);
    assert.deepEqual(N.pruefe(p.z, p.ctx), [], `${name} ${feld} = ${String(w)}`);
  }
  // nur die Uhrzeit genannt: heute
  ok(o, { art: 'wartung', anlage: 'bahn-flug', minute: 1260 }); weiter(o, 659); assert.equal(art(o, 'wartung-beginn').length, 0);
  weiter(o, 2); assert.equal(art(o, 'wartung-beginn').length, 1);
  t.diagnostic(`${n} Befehle mit unpassenden Werten: 0 Ausnahmen, Zustand jedes Mal JSON-gleich, pruefe leer`);
});

test('Fehler 7: serverbrand mit ende: true löscht den Brand und legt keinen neuen', () => {
  const o = start('simulation', 600);
  nein(o, { art: 'stoerung', was: 'serverbrand', ende: true });
  assert.equal(art(o, 'gasloeschung').length, 0); assert.equal(lage(o).anlagen.server.ok, true);
  ok(o, { art: 'stoerung', was: 'serverbrand' }); weiter(o, 5);
  nein(o, { art: 'stoerung', was: 'serverbrand' });
  ok(o, { art: 'stoerung', was: 'serverbrand', ende: true }); weiter(o, 2);
  const l = lage(o);
  assert.deepEqual([l.anlagen.server.ok, l.daten.gesperrt, l.daten.aktiv, l.daten.ok], [true, 0, 'park', true]);
  assert.equal(art(o, 'gasloeschung').length, 1);
  nein(o, { art: 'stoerung', was: 'serverbrand', ende: true });
  // Fällt der Server aus anderem Grund aus, beendet serverbrand ihn nicht
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'server' });
  nein(o, { art: 'stoerung', was: 'serverbrand', ende: true });
  assert.equal(o.z.aok[S.A.server], 0);
});

test('Fehler 8: Eine ungültige Dauer wird abgelehnt und nicht zu „ohne Ende“', t => {
  for (const was of ['netz', 'wan']) {
    const o = start('simulation', 600);
    for (const dauer of [-5, 'x', 3e9, 0.4, NaN, Infinity, {}, '30']) nein(o, { art: 'stoerung', was, dauer });
    weiter(o, 25 * 60);
    assert.equal(lage(o).strom.quelle, 'netz'); assert.equal(lage(o).daten.zweitsystem, true);
    ok(o, { art: 'stoerung', was, dauer: 45 }); weiter(o, 46);
    assert.equal(lage(o).strom.quelle, 'netz'); assert.equal(lage(o).daten.zweitsystem, true);
    ok(o, { art: 'stoerung', was, dauer: 0 }); weiter(o, 600);
    assert.equal(was === 'netz' ? lage(o).strom.quelle : lage(o).daten.zweitsystem, was === 'netz' ? 'notstrom' : false);
    ok(o, { art: 'stoerung', was, ende: true, dauer: 'x' });
  }
  t.diagnostic('dauer -5, "x", 3e9, 0,4, NaN, unendlich: abgelehnt, 25 Stunden später läuft der Park am Netz');
});

test('Fehler 9: Ein abgesperrtes Rohr leckt nicht', t => {
  const o = start('simulation', 600), hinten = '408/249-448/206';
  ok(o, { art: 'ventil', netz: 'wasser', kante: '379/249-408/249', zu: true });
  ok(o, { art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante: hinten }); weiter(o, 30);
  const w = lage(o).wasserwerte;
  assert.deepEqual([w.leck, w.druck, o.z.heute.leck], [0, 2.5, 0]);
  assert.equal(lage(o).wasser.ok, false, 'der Schaden bleibt ein Schaden');
  ok(o, { art: 'ventil', netz: 'wasser', kante: '379/249-408/249', zu: false }); weiter(o, 1);
  assert.equal(lage(o).wasserwerte.leck, 150, 'Ventil wieder offen: Jetzt läuft es aus');
  // Zweiter Bruch hinter dem ersten: Es leckt nur der erste. Ist er dicht, bleibt der zweite trocken.
  ok(o, { art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante: BRUCH2 }); weiter(o, 1);
  assert.equal(lage(o).wasserwerte.leck, 150);
  ok(o, { art: 'ventil', netz: 'wasser', kante: BRUCH2, zu: true }); weiter(o, 1);
  assert.equal(lage(o).wasserwerte.leck, 0);
  // dasselbe im Trinkwasser: Dort kommt das Wasser von der anderen Seite
  const t2 = start('simulation', 600);
  ok(t2, { art: 'ventil', netz: 'trinkwasser', kante: '493/249-408/249', zu: true }); weiter(t2, 1);
  const ohne = t2.z.trink;
  ok(t2, { art: 'stoerung', was: 'rohrbruch', netz: 'trinkwasser', kante: hinten }); weiter(t2, 1);
  assert.equal(t2.z.trink, ohne);
  ok(t2, { art: 'ventil', netz: 'trinkwasser', kante: '493/249-408/249', zu: false }); weiter(t2, 1);
  assert.ok(t2.z.trink > ohne + 20);
  t.diagnostic(`Bruch hinter geschlossenem Ventil: Leck ${w.leck} m³/h, Druck ${w.druck} bar`);
});

test('Fehler 10: Der Tank reicht an der Auslegungslast 72 Stunden, die Reichweite rechnet den Leerlauf mit', t => {
  // Hand: 1.700 kW mal 0,27 l/kWh, dazu 18 l/h je laufendem Generator
  const hand = 1700 * 0.27 + 2 * 18, stunden = S.tankL / hand;
  assert.ok(stunden >= 72, `${S.tankL} l reichen ${stunden.toFixed(1)} Stunden`);
  const o = start('simulation', 1080, { aussen: -12 });
  assert.ok(Math.abs(lage(o).tankstand.reichweite - stunden) < 0.06, `Anzeige am Netz ${lage(o).tankstand.reichweite} h, Hand ${stunden.toFixed(1)} h`);
  ok(o, { art: 'stoerung', was: 'netz', dauer: 0 }); weiter(o, 1);
  weiter(o, 600, () => {
    const vor = o.z.strom.tank; weiter(o, 1);
    assert.ok(Math.abs(vor - o.z.strom.tank - (o.z.strom.last * 0.27 + 2 * 18) / 60) < 1e-6, 'Verbrauch je Minute nach Hand');
    assert.ok(Math.abs(lage(o).tankstand.reichweite - o.z.strom.tank / (o.z.strom.last * 0.27 + 36)) < 0.06);
  });
  // Wie kalt darf es werden?
  const zeilen = [];
  for (const aussen of [-12, -15, -20]) for (const modus of ['simulation', 'casual']) {
    const f = start(modus, 1080, { aussen });
    ok(f, { art: 'stoerung', was: 'netz', dauer: 0 });
    let dunkel = 0, last = 0;
    weiter(f, 72 * 60, i => { if (i && S.pflicht.some(k => !f.z.hat[k])) dunkel++; last += f.z.strom.pflicht / (72 * 60); });
    zeilen.push(`${aussen} Grad ${modus}: Pflichtlast im Mittel ${last.toFixed(0)} kW, Rest ${f.z.strom.tank.toFixed(0)} l, Pflichtverbraucher ohne Strom ${dunkel} Minuten`);
    if (last <= 1700) assert.equal(dunkel, 0, `${aussen} Grad ${modus}`);
  }
  t.diagnostic(`Tank ${S.tankL} l, an der Auslegungslast ${stunden.toFixed(1)} Stunden`);
  for (const z of zeilen) t.diagnostic(z);
});

test('Fehler 11: Im gasgesperrten Serverraum arbeitet niemand', t => {
  const o = start('casual', 600);
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'usv' });   // steht im selben Raum, andere Gruppe
  weiter(o, 10);
  const rest = o.z.jobs[0].rest;
  ok(o, { art: 'stoerung', was: 'serverbrand' }); weiter(o, 30);
  assert.equal(o.z.jobs.find(j => j.a === S.A.usv).rest, rest, 'die laufende Reparatur am Batteriepuffer ruht');
  assert.equal(art(o, 'wartung-beginn').filter(e => e.anlage === 'server').length, 0);
  weiter(o, 200);
  const beginn = art(o, 'wartung-beginn').find(e => e.anlage === 'server'), fertig = art(o, 'reparatur-fertig').find(e => e.anlage === 'server');
  assert.deepEqual([abs(beginn) - 610, abs(fertig) - 610], [30, 30 + 135]);
  assert.equal(lage(o).daten.ok, true);
  // Andere Räume derselben Gruppe sind frei
  const w = start('casual', 600);
  ok(w, { art: 'stoerung', was: 'serverbrand' }); ok(w, { art: 'stoerung', was: 'anlage', anlage: 'wlan' }); weiter(w, 1);
  assert.equal(art(w, 'wartung-beginn').filter(e => e.anlage === 'wlan').length, 1);
  // Defekte Löschanlage: Das Notfallteam löscht von Hand, der Raum ist länger zu
  const d = start('casual', 600);
  ok(d, { art: 'stoerung', was: 'anlage', anlage: 'gasloeschanlage' }); ok(d, { art: 'stoerung', was: 'serverbrand' }); weiter(d, 1);
  assert.ok(lage(d).daten.gesperrt > 30);
  t.diagnostic(`Brand um 10:10 Uhr: Raum 30 Minuten gesperrt, Reparatur ab 10:40 Uhr, Server fertig nach ${abs(fertig) - 610} Minuten`);
});

test('Kopplung bahnen: Alle 14 Fahrgeschäfte werden erkannt, auch nach Namen, und jedes Wort für „steht“ gilt', t => {
  // Form und Wörter wie in js/park/sim/bahnen/index.js: ein Verzeichnis nach eigener Kennung, der Name steht im Eintrag
  const lauf = status => {
    const lage = { fahrgeschaefte: Object.fromEntries(S.fahrten.map((f, i) => ['eigene-kennung-' + i, { name: f.name, status }])), offen: 0 };
    const ctx = ctxNeu({ modus: 'simulation', lagen: { bahnen: lage } }), z = N.neu(PARK, 1);
    N.tick(z, { tag: 1, minute: 720, dt: 1 }, ctx);
    return z.fg;
  };
  for (const s of ['geschlossen', 'wartung', 'pruefung', 'Prüfung', 'bereit', 'stoerung', 'Störung', 'stillstand', 'evakuierung', 'wettersperre', 'fernstopp', 'notstopp']) assert.deepEqual(lauf(s), S.fahrten.map(() => 0), s);
  assert.deepEqual(lauf('offen'), S.fahrten.map(() => 1));
  t.diagnostic('14 von 14 Fahrgeschäften nach Namen gefunden, 12 Wörter für „steht“ und „offen“ richtig gelesen');
});

test('Handrechnungen mit festen Zahlen: Nachspeisung, Umwälzung, Wärmebedarf', t => {
  // Zwei Lecks zu 150 m³/h, die Zisterne gibt höchstens 200 m³/h: Nach 30 Minuten fehlen 50 m³, dazu 0,75 m³ Verdunstung
  const o = start('simulation', 600), v0 = o.z.wasser.volumen;
  for (const kante of [BRUCH1, BRUCH2]) ok(o, { art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante });
  weiter(o, 30);
  const weg = v0 - o.z.wasser.volumen;
  assert.ok(Math.abs(weg - (300 - 200 + 1.5) / 2) < 0.1, `${weg} m³`);
  // Zwei Pumpen zu 450 m³/h: Der Kreislauf läuft mindestens einmal am Tag durch die Filter
  const p = start('simulation', 720), stunden = S.wasserM3 / p.z.wasser.fluss;
  assert.equal(p.z.wasser.fluss, 900); assert.ok(stunden < 24);
  // 3:00 Uhr, 3 Grad im Mittel, also -1 Grad: Hotels 1,2 W je m² und Kelvin gegen 20 Grad, 230 Zimmer mit 0,4 kW Warmwasser zur Hälfte
  const w = start('simulation', 181), bgf = S.v[S.vmap.get('hafenhotel')].bgf + S.v[S.vmap.get('polarhotel')].bgf;
  const hotels = bgf * 1.2 / 1000 * 21 + 230 * 0.4 * 0.5;
  // Halle: 11,94 kW je Kelvin gegen 13 Grad, minus ein Zehntel der inneren Last (400 kW)
  const halle = 11.94 * 14 - 0.1 * 400;
  assert.ok(Math.abs(w.z.waerme.bedarf - hotels - halle) < 2, `gerechnet ${w.z.waerme.bedarf}, Hand ${hotels + halle}`);
  t.diagnostic(`Zwei Lecks nach 30 Minuten: ${weg.toFixed(2)} m³ unter Soll (Hand 50,75); Umwälzung ${p.z.wasser.fluss} m³/h, einmal durch die Filter in ${stunden.toFixed(1)} Stunden; Wärmebedarf um 3:00 Uhr ${w.z.waerme.bedarf.toFixed(0)} kW, Hand ${(hotels + halle).toFixed(0)} kW`);
});
