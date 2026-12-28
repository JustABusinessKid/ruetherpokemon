// Park-Simulation, Modul sicherheit: Abnahmepunkt 21. Jeder der neun Abläufe aus Detailbuch I läuft vom Auslöser bis zum Abschluss,
// in Casual (die Zentrale entscheidet), in der Simulation mit einem Parkleiter, der entscheidet, und in der Simulation ohne Parkleiter.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PARK, ctxNeu, laufe, uhr } from './sim-hilfe.mjs';
import * as M from '../../js/park/sim/sicherheit/index.js';
import { ABLAEUFE, ARTEN } from '../../js/park/sim/sicherheit/ablaeufe.js';
import { tagesplan } from '../../js/park/sim/sicherheit/plan.js';
import { fahrgeschaefte, personal, RAEUMUNG_ZIEL_MIN, GEWITTER_RUHE_MIN, ROHR_REPARATUR_MIN, GENERATOR_SEK, HALLE_GRAD } from '../../js/park/sim/sicherheit/regeln.js';

const SEED = 4711;
// Ein Tag ohne Störfall im Plan, damit nur der ausgelöste Ablauf läuft.
const RUHIG = Array.from({ length: 200 }, (_, i) => i + 1).find((tag) => tagesplan(SEED, tag).plan.length === 0);

/** Löst einen Ablauf um 10 Uhr aus und lässt die Uhr laufen. parkleiter(lageDesAblaufs) gibt die Wahl zurück oder nichts. */
function spiele(art, { modus = 'casual', wunsch = {}, parkleiter, minuten = 830, vorher } = {}) {
  const ctx = ctxNeu({ modus }), z = M.neu(PARK, SEED);
  laufe(M, z, ctx, { tag: RUHIG, minute: 0, minuten: 600, dt: 30 });
  vorher?.(z, ctx);
  ctx.ereignisse.length = 0;
  const r = M.befehl(z, { art: 'ausloesen', ablauf: art, ...wunsch }, ctx);
  assert.ok(r.ok, r.text);
  const fehler = [];
  laufe(M, z, ctx, { tag: RUHIG, minute: 600, minuten, vor: () => {
    const a = M.lage(z, ctx).ablaeufe.find((x) => x.id === r.ablauf);
    if (a) assert.ok(a.schrittOrt.name && a.wer.length && a.text && Number.isFinite(a.schrittOrt.x), 'jeder Schritt hat Ort, Beteiligte und Text');
    if (a?.entscheidung && parkleiter) { const wahl = parkleiter(a, z, ctx); if (wahl) assert.ok(M.befehl(z, { art: 'entscheid', ablauf: a.id, wahl }, ctx).ok); }
    fehler.push(...M.pruefe(z, ctx));
  } });
  const fall = z.archiv.find((f) => f.id === r.ablauf), ereignisse = ctx.ereignisse.filter((e) => e.ablauf === r.ablauf);
  return { z, ctx, id: r.ablauf, fall, ereignisse, fehler, alle: ctx.ereignisse };
}
const brav = (a) => a.entscheidung.vorgabe;
const zeile = (f) => `${f.schritte.length} Schritte (${f.schritte.join(' → ')}), ${String(f.dauerMin).replace('.', ',')} Minuten, ${f.urteil}`;

test('Es gibt genau die neun Abläufe aus Detailbuch I, jeder mit Beteiligten, Zeiten und Fragen an den Parkleiter', (t) => {
  assert.deepEqual(ARTEN, ['kind', 'bahn', 'medizin', 'gewitter', 'strom', 'rohrbruch', 'kaelte', 'gasse', 'raeumung']);
  for (const art of ARTEN) {
    const d = ABLAEUFE[art], fragen = d.schritte.filter((s) => s.frage);
    assert.ok(fragen.length >= 1, art + ' hat eine Entscheidung');
    for (const s of d.schritte) {
      assert.ok(s.wer?.length, `${art}.${s.id}: Beteiligte`);
      assert.ok(!!s.frage !== !!s.dauer, `${art}.${s.id}: Dauer oder Frage`);
      if (s.frage) { assert.equal(s.frage.verfall.length, 3); assert.ok(s.frage.frist > 0); }
    }
    t.diagnostic(`${d.name}: ${d.schritte.length} Schritte, ${fragen.length} Entscheidung(en): ${fragen.map((s) => s.id + ' (Frist ' + s.frage.frist + ' min)').join(', ')}${d.schwer ? ', schwer' : ''}`);
  }
  assert.ok(RUHIG > 0);
});

for (const art of ARTEN) {
  test(`Abnahmepunkt 21: ${ABLAEUFE[art].name} läuft bis zum Abschluss (Casual, Simulation mit und ohne Parkleiter)`, (t) => {
    // Casual: Niemand gibt einen Befehl, die Zentrale entscheidet.
    const c = spiele(art, { modus: 'casual' });
    assert.ok(c.fall, 'Casual: abgeschlossen');
    assert.equal(c.fall.urteil, 'sauber');
    assert.deepEqual(c.fehler, []);
    assert.equal(c.z.ablaeufe.length, 0);
    assert.equal(c.z.einsaetze.filter((e) => e.ablauf).length, 0, 'alle Teams wieder frei');
    assert.equal(c.z.stufe, 'gruen', 'Casual: Die Zentrale nimmt die Stufe zurück');
    assert.ok(c.ereignisse.filter((e) => e.art === 'sicherheit-entschieden').every((e) => e.durch === 'zentrale'));
    assert.equal(c.ereignisse[0].art, 'sicherheit-' + art);
    assert.equal(c.ereignisse.at(-1).art, 'sicherheit-abschluss');
    assert.ok(c.ereignisse.every((e) => e.art.startsWith('sicherheit-') && e.schwere >= 1 && e.schwere <= 4 && e.text && e.ort));
    // Simulation mit einem Parkleiter, der an jeder Stelle sofort das Richtige wählt.
    const s = spiele(art, { modus: 'simulation', parkleiter: brav });
    assert.ok(s.fall, 'Simulation: abgeschlossen');
    assert.equal(s.fall.urteil, 'sauber');
    assert.deepEqual(s.fehler, []);
    assert.ok(s.ereignisse.filter((e) => e.art === 'sicherheit-entschieden').every((e) => e.durch === 'parkleiter'));
    assert.deepEqual(s.fall.schritte, c.fall.schritte, 'gleicher Weg wie in Casual');
    assert.ok(s.fall.dauerMin <= c.fall.dauerMin, 'wer sofort entscheidet, ist nicht langsamer als die Zentrale');
    // Simulation ohne Parkleiter: Der Ablauf wartet, die Lage wird in Stufen schlechter, am Ende entscheidet die Schichtleitung.
    const o = spiele(art, { modus: 'simulation' });
    assert.ok(o.fall, 'ohne Parkleiter: abgeschlossen');
    assert.equal(o.fall.urteil, 'verschleppt');
    assert.ok(o.fall.eskalation >= 3);
    assert.ok(o.ereignisse.filter((e) => e.art === 'sicherheit-eskalation').length >= 3);
    assert.ok(o.ereignisse.some((e) => e.art === 'sicherheit-entschieden' && e.durch === 'schichtleitung'));
    assert.ok(o.z.bilanz.zufriedenheit < c.z.bilanz.zufriedenheit, 'Zufriedenheit leidet');
    assert.ok(o.z.folgenMorgen.some((f) => f.aus === art), 'Folge für den nächsten Tag');
    assert.ok(o.fall.dauerMin > c.fall.dauerMin);
    assert.deepEqual(o.fehler, []);
    t.diagnostic(`Casual: ${zeile(c.fall)}`);
    t.diagnostic(`Simulation, Parkleiter entscheidet: ${String(s.fall.dauerMin).replace('.', ',')} Minuten, ${s.z.bilanz.entscheidungen} Entscheidung(en)`);
    t.diagnostic(`Simulation, niemand entscheidet: ${String(o.fall.dauerMin).replace('.', ',')} Minuten, ${o.fall.eskalation} Fristen verstrichen, Zufriedenheit ${o.z.bilanz.zufriedenheit}, Folge morgen: ${o.z.folgenMorgen.find((f) => f.aus === art).text}`);
  });
}

test('Verlorenes Kind: nie per Lautsprecher', () => {
  const ctx = ctxNeu({ modus: 'simulation' }), z = M.neu(PARK, SEED);
  laufe(M, z, ctx, { tag: RUHIG, minuten: 600, dt: 30 });
  const r = M.befehl(z, { art: 'ausloesen', ablauf: 'kind' }, ctx);
  for (const b of [{ art: 'durchsage', ablauf: r.ablauf, text: 'Achtung' }, { art: 'durchsage', text: 'Die Eltern von Tim bitte zum Infopunkt' }, { art: 'durchsage', text: 'Ein Kind sucht seine Mama' }]) {
    const a = M.befehl(z, b, ctx);
    assert.equal(a.ok, false);
    assert.match(a.text, /nie über Lautsprecher/);
  }
  assert.ok(M.befehl(z, { art: 'durchsage', text: 'Die Abendshow beginnt um 19:30 Uhr.' }, ctx).ok, 'andere Durchsagen gehen');
  laufe(M, z, ctx, { tag: RUHIG, minute: 600, minuten: 120 });
  assert.equal(ctx.ereignisse.filter((e) => e.art === 'sicherheit-durchsage').length, 1);
  assert.ok(z.archiv.some((f) => f.id === r.ablauf));
  // Team schicken ist die Entscheidung.
  const s = spiele('kind', { modus: 'simulation', parkleiter: (a, z2, c2) => { assert.ok(M.befehl(z2, { art: 'team', team: 'pr-hafen', ziel: a.id }, c2).ok); } });
  assert.equal(s.fall.wahl.schicken, 'praevention');
  assert.equal(s.fall.urteil, 'sauber');
  // Dienstkleidung erschreckt das Kind: gilt als Fehler.
  assert.equal(spiele('kind', { modus: 'simulation', parkleiter: () => 'standard' }).fall.urteil, 'holprig');
});

test('Bahnstillstand: Zeitziele 8, 12 und 6 Minuten, Neustart und Evakuierung', (t) => {
  const zeiten = {};
  for (const bahn of ['Der Sturz der Maschine', 'Flug über die Arktis', 'Die Rache der Inka', 'Sturmbucht']) {
    // Solange suchen, bis die Technik einen Defekt findet: Dann bleibt nur die Evakuierung.
    let lauf = null;
    for (let i = 0; i < 40 && !lauf?.fall.schritte.includes('evakuierung'); i++) lauf = spiele('bahn', { wunsch: { bahn }, vorher: (z) => { z.nr += i; } });
    assert.ok(lauf.fall.schritte.includes('evakuierung'), bahn);
    // Kein Soll auf das Zeitziel: Die Zeit ist gerechnet (sim-sicherheit-befunde, Befund 8) und kann darüber liegen. Hier zählt, dass der Schritt so lange dauert, wie er sagt.
    const [ab, bis] = ['evakuierung', 'zeitfenster'].map((s) => lauf.ereignisse.find((e) => e.schritt === s && e.art === 'sicherheit-schritt').minute);
    assert.ok(Math.abs(bis - ab - lauf.fall.mess.evakMin) < 0.02, `${bahn}: ${bis - ab} gegen ${lauf.fall.mess.evakMin}`);
    zeiten[bahn] = lauf.fall.mess;
    const stopp = lauf.alle.find((e) => e.art === 'sicherheit-fernstopp');
    assert.equal(stopp.ziel, 'bahnen'); assert.deepEqual(stopp.bahnen, [bahn]);
    assert.ok(lauf.alle.some((e) => e.art === 'sicherheit-zeitfenster-neu' && e.ziel === 'gaeste'));
    assert.ok(lauf.z.gestoppt.length === 0 || lauf.z.gestoppt[0].grund === 'Technik');
  }
  assert.equal(zeiten['Der Sturz der Maschine'].evakZielMin, 8);
  assert.equal(zeiten['Flug über die Arktis'].evakZielMin, 12);
  assert.equal(zeiten['Die Rache der Inka'].evakZielMin, 6);
  assert.equal(zeiten.Sturmbucht.evakZielMin, 6);
  // Neustart: Die Bahn läuft danach wieder.
  let neu = null;
  for (let i = 0; i < 40 && !(neu?.fall.schritte.includes('neustart') && !neu.fall.schritte.includes('evakuierung')); i++) neu = spiele('bahn', { vorher: (z) => { z.nr += i; } });
  assert.ok(neu.fall.schritte.includes('neustart') && neu.z.gestoppt.length === 0);
  assert.ok(neu.alle.some((e) => e.art === 'sicherheit-freigabe' && e.ziel === 'bahnen'));
  t.diagnostic(`gemessen: ${Object.entries(zeiten).map(([b, m]) => `${b} ${String(m.evakMin).replace('.', ',')} von ${m.evakZielMin} Minuten aus ${m.evakHoeheM} m Höhe${m.evakMin > m.evakZielMin ? ' (NICHT ERREICHT)' : ''}`).join('; ')}`);
});

test('Medizinischer Notfall: Defibrillator, Sanitäter unter 3 Minuten, Notarztwagen, Luftrettung', (t) => {
  const leicht = spiele('medizin', { wunsch: { befund: 'leicht' } }), ernst = spiele('medizin', { wunsch: { befund: 'ernst' } }), kritisch = spiele('medizin', { wunsch: { befund: 'kritisch' } });
  assert.deepEqual([leicht, ernst, kritisch].map((l) => l.fall.wahl.transport), ['station', 'notarzt', 'luftrettung']);
  for (const l of [leicht, ernst, kritisch]) {
    assert.ok(l.fall.mess.saniSek < 180, `Sanitäter nach ${l.fall.mess.saniSek} s`);
    assert.ok(l.fall.mess.defiNr >= 1 && l.fall.mess.defiNr <= 18);
    assert.ok(l.fall.schritte.includes('betreuung'), 'Angehörige werden betreut');
  }
  assert.ok(ernst.fall.mess.nawSek > 0 && ernst.fall.schritte.includes('notarzt'));
  assert.ok(kritisch.fall.schritte.includes('luftrettung') && kritisch.fall.schritte.includes('landung'));
  assert.ok(kritisch.alle.some((e) => e.art === 'sicherheit-luftrettung'));
  assert.equal(kritisch.z.luftrettung, null, 'nach dem Abflug ist der Landeplatz frei');
  // Befehl „Luftrettung anfordern“ schon vor dem Befund: Der Hubschrauber ist früher da.
  const frueh = spiele('medizin', { modus: 'simulation', wunsch: { befund: 'kritisch' }, parkleiter: brav, vorher: () => {} });
  const ctx = ctxNeu({ modus: 'simulation' }), z = M.neu(PARK, SEED);
  laufe(M, z, ctx, { tag: RUHIG, minuten: 600, dt: 30 });
  assert.equal(M.befehl(z, { art: 'luftrettung' }, ctx).ok, false, 'ohne Notfall keine Luftrettung');
  const r = M.befehl(z, { art: 'ausloesen', ablauf: 'medizin', befund: 'kritisch' }, ctx);
  assert.ok(M.befehl(z, { art: 'luftrettung', ablauf: r.ablauf }, ctx).ok);
  laufe(M, z, ctx, { tag: RUHIG, minute: 600, minuten: 200 });
  const vorab = z.archiv.find((f) => f.id === r.ablauf);
  assert.equal(vorab.wahl.transport, 'luftrettung');
  assert.ok(vorab.dauerMin <= frueh.fall.dauerMin);
  // Zu wenig gewählt: Die Sanitäter widersprechen, Zeit geht verloren.
  const falsch = spiele('medizin', { modus: 'simulation', wunsch: { befund: 'kritisch' }, parkleiter: () => 'station' });
  assert.ok(falsch.fall.schritte.includes('nachfordern') && falsch.fall.urteil === 'holprig');
  t.diagnostic(`gemessen: Sanitäter nach ${leicht.fall.mess.saniSek} s (${leicht.fall.mess.station}), Defibrillator Nr. ${leicht.fall.mess.defiNr} in ${leicht.fall.mess.defiWegM} m, Notarztwagen ${ernst.fall.mess.nawSek} s über ${ernst.fall.mess.nawUeber}, Luftrettung: Anflug ${kritisch.fall.mess.anflugMin} Minuten, Weg zum Landeplatz ${Math.round(kritisch.fall.mess.zumLandeplatzSek / 60)} Minuten`);
  t.diagnostic(`Dauer leicht / ernst / kritisch: ${[leicht, ernst, kritisch].map((l) => String(l.fall.dauerMin).replace('.', ',')).join(' / ')} Minuten; Luftrettung vorab angefordert: ${String(vorab.dauerMin).replace('.', ',')} statt ${String(frueh.fall.dauerMin).replace('.', ',')} Minuten`);
});

test('Gewitter: Warnung bei 20 km, Außenbahnen räumen, Freigabe erst nach 30 Minuten ohne Blitz', (t) => {
  const g = spiele('gewitter');
  const aussen = fahrgeschaefte(PARK).filter((f) => f.aussen).map((f) => f.name);
  assert.equal(aussen.length, 9);
  assert.deepEqual(g.alle.find((e) => e.art === 'sicherheit-fernstopp').bahnen, aussen);
  assert.match(g.ereignisse.find((e) => e.schritt === 'warnung').text, /20 km/);
  const freigabe = g.alle.find((e) => e.art === 'sicherheit-freigabe'), frage = g.ereignisse.find((e) => e.schritt === 'freigabe');
  const letzter = g.ereignisse.find((e) => e.schritt === 'abwarten').text.match(/um (\d+):(\d+) Uhr/);
  const letzterMin = +letzter[1] * 60 + +letzter[2];
  assert.ok(frage.minute >= letzterMin + GEWITTER_RUHE_MIN, `Frage um ${uhr(frage.minute)}, letzter Blitz ${uhr(letzterMin)}`);
  assert.ok(freigabe.minute > frage.minute);
  assert.ok(g.alle.some((e) => e.art === 'sicherheit-schutz-suchen' && e.ziel === 'gaeste'));
  // Der Parkleiter kann eine Außenbahn während des Gewitters nicht freigeben.
  const ctx = ctxNeu({ modus: 'casual' }), z = M.neu(PARK, SEED);
  laufe(M, z, ctx, { tag: RUHIG, minuten: 600, dt: 30 });
  M.befehl(z, { art: 'ausloesen', ablauf: 'gewitter' }, ctx);
  laufe(M, z, ctx, { tag: RUHIG, minute: 600, minuten: 15 });
  const nein = M.befehl(z, { art: 'freigabe', bahn: 'Volldampf' }, ctx);
  assert.equal(nein.ok, false); assert.match(nein.text, /Gewitter/);
  assert.equal(M.lage(z, ctx).alarmstufe, 'gelb');
  // Wer erst beobachtet, verstößt gegen die Regel.
  const spaet = spiele('gewitter', { modus: 'simulation', parkleiter: (a) => (a.entscheidung.optionen.some((o) => o.id === 'warten') ? 'warten' : a.entscheidung.vorgabe) });
  assert.ok(spaet.fall.schritte.includes('beobachten') && spaet.fall.urteil === 'holprig');
  t.diagnostic(`gemessen: ${aussen.length} Außenbahnen geschlossen, letzter Blitz ${uhr(letzterMin)} Uhr, Frage zur Freigabe ${uhr(frage.minute)} Uhr, Bahnen frei ${uhr(freigabe.minute)} Uhr`);
});

test('Stromausfall: Batterie, Generator nach 15 Sekunden, sicherer Halt, zuerst Medizin, Kälte, Hotels', (t) => {
  const s = spiele('strom');
  const gen = s.ereignisse.find((e) => e.schritt === 'generator'), aus = s.ereignisse.find((e) => e.schritt === 'ausfall');
  assert.ok(Math.abs((gen.minute - aus.minute) * 60 - GENERATOR_SEK) < 1);
  assert.equal(s.alle.find((e) => e.art === 'sicherheit-fernstopp').bahnen.length, 14, 'alle 14 Fahrgeschäfte im sicheren Halt');
  assert.equal(s.fall.wahl.reihenfolge, 'vorrang');
  assert.ok(s.alle.some((e) => e.art === 'sicherheit-stromausfall' && e.ziel === 'netze') && s.alle.some((e) => e.art === 'sicherheit-strom-zurueck'));
  assert.equal(s.z.gestoppt.length, 0);
  for (const wahl of ['bahnen', 'alles']) {
    const f = spiele('strom', { modus: 'simulation', parkleiter: (a) => (a.schritt === 'reihenfolge' ? wahl : a.entscheidung.vorgabe) });
    assert.ok(f.fall.schritte.includes('lastabwurf') && f.fall.urteil === 'holprig', wahl);
  }
  t.diagnostic(`gemessen: Generator ${Math.round((gen.minute - aus.minute) * 60)} s nach dem Ausfall, Dauer ${String(s.fall.dauerMin).replace('.', ',')} Minuten, Evakuierung der Züge ${s.fall.mess.evakMin ?? 0} Minuten`);
});

test('Rohrbruch: Ventile, Gang gesperrt, Umleitung, Reparatur in 90 Minuten', (t) => {
  let gesperrt = 0, verzug = 0;
  const r = spiele('rohrbruch', { parkleiter: null });
  const ctx = ctxNeu({ modus: 'casual' }), z = M.neu(PARK, SEED);
  laufe(M, z, ctx, { tag: RUHIG, minuten: 600, dt: 30 });
  M.befehl(z, { art: 'ausloesen', ablauf: 'rohrbruch' }, ctx);
  laufe(M, z, ctx, { tag: RUHIG, minute: 600, minuten: 200, vor: () => { const l = M.lage(z, ctx); if (l.gangSperren.length) { gesperrt++; verzug = Math.max(verzug, ...l.bereitVerzugSek); } } });
  assert.ok(gesperrt >= ROHR_REPARATUR_MIN, `Gang ${gesperrt} Minuten gesperrt`);
  assert.equal(M.lage(z, ctx).gangSperren.length, 0);
  const rep = r.ereignisse.find((e) => e.schritt === 'reparatur'), frei = r.ereignisse.find((e) => e.schritt === 'freigabe');
  assert.equal(Math.round(frei.minute - rep.minute), ROHR_REPARATUR_MIN);
  assert.ok(r.alle.some((e) => e.art === 'sicherheit-rohrbruch' && e.ziel === 'netze'));
  const nachts = spiele('rohrbruch', { modus: 'simulation', parkleiter: (a) => (a.schritt === 'wann' ? 'nachts' : a.entscheidung.vorgabe) });
  assert.ok(nachts.fall.schritte.includes('warten') && nachts.fall.ende % 1440 > 1200 + ROHR_REPARATUR_MIN);
  t.diagnostic(`gemessen: Gang ${gesperrt} Minuten gesperrt, Verzug der Bereitschaft höchstens ${verzug} s, Reparatur ${Math.round(frei.minute - rep.minute)} Minuten; nachts repariert: fertig um ${uhr(nachts.fall.ende)} Uhr`);
});

test('Ausfall einer Kälteanlage: Die zweite übernimmt, die Halle bleibt bei 13 Grad', (t) => {
  const k = spiele('kaelte', { wunsch: { zweite: false } });
  assert.equal(k.fall.mess.halleGrad, HALLE_GRAD);
  assert.ok(k.alle.some((e) => e.art === 'sicherheit-kaelte-ausfall' && e.ziel === 'netze') && k.alle.some((e) => e.art === 'sicherheit-kaelte-zurueck'));
  // Ohne Reserve durch den Tag: Fällt auch die zweite aus, wird die Halle wärmer.
  const d = spiele('kaelte', { modus: 'simulation', wunsch: { zweite: true }, parkleiter: () => 'nachts' });
  assert.ok(d.fall.schritte.includes('doppelt') && d.fall.mess.halleGrad === HALLE_GRAD + 4 && d.fall.urteil === 'holprig');
  const n = spiele('kaelte', { modus: 'simulation', wunsch: { zweite: false }, parkleiter: () => 'nachts' });
  assert.ok(n.fall.schritte.includes('warten') && n.fall.mess.halleGrad === HALLE_GRAD);
  t.diagnostic(`gemessen: Hallentemperatur ${k.fall.mess.halleGrad} Grad im ganzen Ablauf (${String(k.fall.dauerMin).replace('.', ',')} Minuten); ohne Reserve und zweiter Ausfall: ${d.fall.mess.halleGrad} Grad`);
});

test('Überfüllte Gasse: ab 4 Personen pro m² Umleitung, App, Personal lenkt', (t) => {
  const g = spiele('gasse', { wunsch: { dichte: 4.3 } });
  const um = g.alle.find((e) => e.art === 'sicherheit-umleitung');
  assert.equal(um.ziel, 'gaeste'); assert.ok(um.ueber && um.weg && um.ueber !== um.weg);
  assert.ok(g.alle.some((e) => e.art === 'sicherheit-umleitung-ende'));
  assert.equal(g.fall.mess.dichteMax, 4.3);
  const ki = g.z.technik.meldungen.find((m) => m.art === 'gedraenge');
  assert.equal(ki.urteil, 'bestätigt'); assert.equal(ki.durch, 'Mensch am Kameraplatz');
  const ab = spiele('gasse', { modus: 'simulation', wunsch: { dichte: 4.3 }, parkleiter: (a) => (a.entscheidung.optionen.some((o) => o.id === 'abwarten') ? 'abwarten' : a.entscheidung.vorgabe) });
  assert.ok(ab.fall.schritte.includes('gedraenge') && ab.fall.urteil === 'holprig' && ab.fall.mess.dichteMax > 4.3);
  t.diagnostic(`gemessen: ${um.weg} mit 4,3 Personen pro m², Umleitung über ${um.ueber}, leer nach ${String(g.fall.dauerMin).replace('.', ',')} Minuten; abgewartet: Höchstwert ${String(ab.fall.mess.dichteMax).replace('.', ',')}`);
});

test('Vollständige Räumung: Rot, Bahnen gestoppt, alle Ausgänge und Tore offen, vier Sammelplätze, Zielzeit 25 Minuten', (t) => {
  let rotMin = 0, gestoppt = 0;
  const ctx = ctxNeu({ modus: 'casual' }), z = M.neu(PARK, SEED);
  laufe(M, z, ctx, { tag: RUHIG, minuten: 780, dt: 30 });
  ctx.ereignisse.length = 0;
  M.befehl(z, { art: 'tor', tor: 3, zu: true }, ctx);
  const r = M.befehl(z, { art: 'ausloesen', ablauf: 'raeumung', echt: true }, ctx);
  laufe(M, z, ctx, { tag: RUHIG, minute: 780, minuten: 200, vor: () => {
    const l = M.lage(z, ctx);
    assert.deepEqual(M.pruefe(z, ctx), []);
    if (l.alarmstufe !== 'rot') return;
    rotMin++; gestoppt = Math.max(gestoppt, new Set(l.gestoppt.map((x) => x.bahn)).size);
    assert.equal(l.polizei, 'alarmiert');
    assert.ok(l.tore.every((x) => !x.zu && x.fluchttueren), 'bei Rot sind alle Sektortore offen');
    if (!['rot', 'raeumung', 'kontrolle', 'leer'].includes(l.ablaeufe[0].schritt)) return;   // danach gibt die Feuerwehr den Park frei
    assert.equal(M.befehl(z, { art: 'alarm', stufe: 'gruen' }, ctx).ok, false);
    assert.equal(M.befehl(z, { art: 'alarm', stufe: 'gelb' }, ctx).ok, false);
    assert.equal(M.befehl(z, { art: 'tor', tor: 0, zu: true }, ctx).ok, false);
  } });
  const fall = z.archiv.find((f) => f.id === r.ablauf), melde = ctx.ereignisse.find((e) => e.art === 'sicherheit-evakuierung');
  assert.ok(fall && rotMin > 20);
  assert.equal(gestoppt, 14);
  assert.equal(melde.ausgaenge, 11); assert.equal(melde.sammelplaetze.length, 4); assert.equal(melde.ziel, 'gaeste');
  assert.match(ctx.ereignisse.find((e) => e.art === 'sicherheit-durchsage').text, /Ruhige Durchsage/);
  assert.equal(z.stufe, 'gruen'); assert.equal(z.gestoppt.length, 0);
  assert.ok(z.folgenMorgen.some((f) => f.art === 'ruf' && f.wert > 0));
  // Befehl „Räumung auslösen“ und Alarmstufe Rot starten denselben Ablauf.
  for (const b of [{ art: 'raeumung' }, { art: 'alarm', stufe: 'rot' }]) {
    const c2 = ctxNeu({ modus: 'simulation' }), z2 = M.neu(PARK, SEED);
    laufe(M, z2, c2, { tag: RUHIG, minuten: 780, dt: 30 });
    assert.ok(M.befehl(z2, b, c2).ok);
    assert.equal(M.lage(z2, c2).alarmstufe, 'rot');
    assert.equal(M.befehl(z2, b, c2).ok, false, 'läuft schon');
    assert.ok(c2.ereignisse.some((e) => e.art === 'sicherheit-fernstopp' && e.bahnen.length === 14));
  }
  // Fehlalarm: Erkundung durch die Bereitschaft, Entwarnung, keine Räumung.
  const fehl = spiele('raeumung', { wunsch: { echt: false } });
  assert.ok(fehl.fall.schritte.includes('entwarnung') && !fehl.fall.schritte.includes('rot'));
  assert.ok(fehl.fall.mess.bereitSek > 0);
  assert.equal(fall.mess.draussenNachMin, Math.round((2 + fall.mess.raeumMin) * 10) / 10);
  t.diagnostic(`gemessen: ${fall.mess.gaeste} Gäste (${fall.mess.gaesteQuelle} des Moduls, kein Gästestrom), alle draußen ${String(fall.mess.draussenNachMin).replace('.', ',')} Minuten nach dem Alarm, Zielzeit ${RAEUMUNG_ZIEL_MIN}: ${fall.mess.draussenNachMin <= RAEUMUNG_ZIEL_MIN ? 'erreicht' : 'NICHT ERREICHT'}; leer gemeldet nach der Kontrolle: ${String(fall.mess.leerNachMin).replace('.', ',')} Minuten; ${rotMin} Minuten Rot, ${gestoppt} Bahnen gestoppt`);
  t.diagnostic(`Fehlalarm: Bereitschaft nach ${fehl.fall.mess.bereitSek} s am Melder, Entwarnung nach ${String(fehl.fall.dauerMin).replace('.', ',')} Minuten`);
});

test('Alarmstufen, Sektortore, Teams, Fernstopp', (t) => {
  const ctx = ctxNeu({ modus: 'simulation' }), z = M.neu(PARK, SEED);
  laufe(M, z, ctx, { tag: RUHIG, minuten: 600, dt: 30 });
  let l = M.lage(z, ctx);
  // Teams wie in Kapitel 11.
  const summe = (art) => l.teams.filter((x) => x.art === art).reduce((s, x) => s + x.staerke, 0);
  assert.deepEqual(['zentrale', 'bereitschaft', 'standard', 'praevention', 'notfall', 'sanitaeter'].map(summe), [5, 10, 20, 20, 12, 4]);
  assert.deepEqual(l.teams.filter((x) => x.art === 'bereitschaft').map((x) => x.staerke), [2, 2, 2, 1, 2, 1], 'Räume mit 4, 3 und 3, zwei Karts je Raum');
  assert.deepEqual(l.teams.filter((x) => x.art === 'standard').map((x) => x.staerke), [4, 3, 4, 4, 3, 2]);
  assert.deepEqual(l.teams.find((x) => x.id === 'zentrale').rollen, personal(PARK).zentrale.rollen);
  assert.ok(l.teams.filter((x) => x.art === 'praevention' || x.art === 'bereitschaft').every((x) => x.zivil));
  assert.deepEqual(l.sektoren.map((s) => s.id), ['eingang', 'maschinen', 'hafen', 'dschungel', 'polar', 'service']);
  assert.equal(l.technik.drohnen.length, 2); assert.ok(l.technik.drohnen.every((d) => d.meldetNur));
  assert.equal(l.technik.patrouillenwagen, 2); assert.equal(l.technik.kameras.entscheidet, 'ein Mensch am Kameraplatz');
  // Gelb: doppelte Besetzung, Polizei informiert.
  assert.equal(l.alarmstufe, 'gruen'); assert.equal(l.polizei, 'keine');
  assert.ok(M.befehl(z, { art: 'alarm', stufe: 'gelb' }, ctx).ok);
  l = M.lage(z, ctx);
  assert.equal(l.polizei, 'informiert'); assert.equal(l.besetzungFaktor, 2); assert.equal(summe('standard'), 40);
  laufe(M, z, ctx, { tag: RUHIG, minute: 600, minuten: 60 });
  assert.equal(M.lage(z, ctx).heute.gelbMin, 60);
  assert.equal(M.lage(z, ctx).heute.zusatzStunden, 20);
  assert.ok(M.befehl(z, { art: 'alarm', stufe: 'gruen' }, ctx).ok);
  assert.equal(M.befehl(z, { art: 'alarm', stufe: 'blau' }, ctx).ok, false);
  // Sektortore: sechs, schließen in 8 Sekunden, Fluchttüren.
  assert.equal(l.tore.length, 6); assert.ok(l.tore.every((x) => x.fluchttueren && x.schliesstInSek === 8 && x.zustand === 'offen'));
  assert.ok(M.befehl(z, { art: 'tor', tor: 2, zu: true }, ctx).ok);
  assert.equal(M.lage(z, ctx).tore[2].zustand, 'schließt');
  laufe(M, z, ctx, { tag: RUHIG, minute: 660, minuten: 1 });
  assert.equal(M.lage(z, ctx).tore[2].zustand, 'zu');
  assert.ok(M.befehl(z, { art: 'tor', tor: 'alle', zu: false }, ctx).ok);
  assert.equal(M.befehl(z, { art: 'tor', tor: 9, zu: true }, ctx).ok, false);
  // Team schicken: Eintreffzeit aus der Karte.
  const hansa = { x: 225, y: 143 };
  const b1 = M.befehl(z, { art: 'team', team: 'b1a', ziel: hansa }, ctx), b3 = M.befehl(z, { art: 'team', team: 'b3a', ziel: hansa }, ctx);
  assert.ok(b1.ok && b3.ok && b1.sek < b3.sek, `Raum 1 ${b1.sek} s, Raum 3 ${b3.sek} s`);
  assert.equal(M.befehl(z, { art: 'team', team: 'b1a', ziel: hansa }, ctx).ok, false, 'gebunden');
  assert.equal(M.lage(z, ctx).teams.find((x) => x.id === 'b1a').frei, 0);
  assert.ok(M.befehl(z, { art: 'team', team: 'b1a', ziel: 'posten' }, ctx).ok);
  assert.equal(M.lage(z, ctx).teams.find((x) => x.id === 'b1a').frei, 2);
  // Fernstopp ruft ctx.melde für bahnen.
  ctx.ereignisse.length = 0;
  assert.ok(M.befehl(z, { art: 'fernstopp', bahn: 'bahn-dive' }, ctx).ok);
  assert.deepEqual(ctx.ereignisse.map((e) => [e.art, e.ziel, e.bahnIds]), [['sicherheit-fernstopp', 'bahnen', ['bahn-dive']]]);
  assert.ok(M.befehl(z, { art: 'freigabe', bahn: 'Der Sturz der Maschine' }, ctx).ok);
  assert.equal(ctx.ereignisse.at(-1).art, 'sicherheit-freigabe');
  assert.ok(M.befehl(z, { art: 'fernstopp', bahn: 'aussen' }, ctx).ok);
  assert.equal(M.lage(z, ctx).gestoppt.length, 9);
  assert.equal(M.befehl(z, { art: 'fernstopp', bahn: 'Geisterbahn' }, ctx).ok, false);
  assert.equal(M.befehl(z, { art: 'tanzen' }, ctx).ok, false);
  assert.deepEqual(Object.keys(M.BEFEHLE), ['alarm', 'team', 'tor', 'fernstopp', 'freigabe', 'raeumung', 'durchsage', 'luftrettung', 'entscheid', 'ausloesen']);
  assert.deepEqual(M.pruefe(z, ctx), []);
  // Torplan der Zentrale: 20 Uhr schließen die Übergänge zwischen den Welten, 22:30 Uhr das Tor zum Eingang, 8:30 Uhr öffnen alle.
  laufe(M, z, ctx, { tag: RUHIG, minute: 661, minuten: 1201 - 661 });
  assert.deepEqual(M.lage(z, ctx).tore.map((x) => x.zu), [false, true, true, true, true, true]);
  laufe(M, z, ctx, { tag: RUHIG, minute: 1201, minuten: 180 });
  assert.ok(M.lage(z, ctx).tore.every((x) => x.zu));
  laufe(M, z, ctx, { tag: RUHIG + 1, minute: 0, minuten: 520, dt: 10 });
  assert.ok(M.lage(z, ctx).tore.every((x) => !x.zu));
  t.diagnostic(`Hansaplatz: Bereitschaft Raum 1 in ${b1.sek} s, Raum 3 in ${b3.sek} s`);
});

test('Kopplung an bahnen, netze und gaeste; Umschalten zwischen Simulation und Casual mitten im Ablauf', () => {
  const ctx = ctxNeu({ modus: 'casual' }), z = M.neu(PARK, SEED);
  laufe(M, z, ctx, { tag: RUHIG, minuten: 600, dt: 30 });
  ctx.lagen.bahnen = { 'bahn-inka': { status: 'stillstand', zuege: 2 }, 'bahn-dive': { status: 'läuft' } };
  ctx.lagen.netze = { strom: { ok: true, last: 0.6, reserve: 0.4 }, kaelte: { ok: false, last: 1, reserve: 0 } };
  ctx.lagen.gaeste = { wege: [{ name: 'Lotsengang', personen: 500, dichte: 4.4 }, { name: 'Dampfgasse', dichte: 1.2 }] };
  laufe(M, z, ctx, { tag: RUHIG, minute: 600, minuten: 5 });
  assert.deepEqual(z.ablaeufe.map((a) => a.art).sort(), ['bahn', 'gasse', 'kaelte']);
  assert.equal(z.ablaeufe.find((a) => a.art === 'bahn').daten.bahn, 'Die Rache der Inka');
  assert.equal(z.ablaeufe.find((a) => a.art === 'gasse').ort.name, 'Lotsengang');
  // Die anderen Module melden den Zustand weiter, auch nachdem die Abläufe hier zu Ende sind: Es bleibt bei einem Ablauf je Zustand.
  laufe(M, z, ctx, { tag: RUHIG, minute: 605, minuten: 300 });
  assert.equal(z.ablaeufe.length, 0);
  assert.equal(z.bilanz.stoerfaelle, 3, 'derselbe Zustand löst nicht zweimal aus');
  // Eigener Fernstopp: Meldet bahnen danach einen Stillstand, ist das kein neuer Störfall.
  M.befehl(z, { art: 'fernstopp', bahn: 'bahn-dive' }, ctx);
  ctx.lagen.bahnen = { 'bahn-dive': { status: 'stillstand' } }; ctx.lagen.netze = null; ctx.lagen.gaeste = null;
  laufe(M, z, ctx, { tag: RUHIG, minute: 905, minuten: 10 });
  M.befehl(z, { art: 'freigabe', bahn: 'bahn-dive' }, ctx);
  laufe(M, z, ctx, { tag: RUHIG, minute: 915, minuten: 10 });
  assert.equal(z.bilanz.stoerfaelle, 3);
  // Der Zustand endet und kommt wieder: neuer Störfall.
  ctx.lagen.bahnen = { 'bahn-dive': { status: 'läuft' } };
  laufe(M, z, ctx, { tag: RUHIG, minute: 925, minuten: 2 });
  ctx.lagen.bahnen = { 'bahn-dive': { status: 'Störung' } };
  laufe(M, z, ctx, { tag: RUHIG, minute: 927, minuten: 2 });
  assert.equal(z.bilanz.stoerfaelle, 4);
  ctx.lagen.bahnen = null;
  laufe(M, z, ctx, { tag: RUHIG, minute: 929, minuten: 300 });
  assert.equal(z.ablaeufe.length, 0);
  // Umschalten: Simulation beginnt, eine Frist verstreicht, dann Casual: Die Zentrale entscheidet, der Ablauf endet.
  const c2 = ctxNeu({ modus: 'simulation' }), z2 = M.neu(PARK, SEED);
  laufe(M, z2, c2, { tag: RUHIG, minuten: 600, dt: 30 });
  const r = M.befehl(z2, { art: 'ausloesen', ablauf: 'gasse' }, c2);
  laufe(M, z2, c2, { tag: RUHIG, minute: 600, minuten: 8 });
  assert.equal(M.lage(z2, c2).ablaeufe[0].entscheidung.stufe, 1);
  assert.ok(M.lage(z2, c2).ablaeufe[0].entscheidung.droht.length > 5);
  c2.modus = 'casual';
  laufe(M, z2, c2, { tag: RUHIG, minute: 608, minuten: 60 });
  const fall = z2.archiv.find((f) => f.id === r.ablauf);
  assert.equal(fall.urteil, 'holprig'); assert.equal(fall.eskalation, 1);
  assert.deepEqual(M.pruefe(z2, c2), []);
});
