// Paket „einzug“: Auftakt und erste Stunde durch die Laufzeit gespielt, nur mit dem Knopf „Weiter“ und den Antworten, die dastehen
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { REG, ortDaten, weltWort } from '../../js/park/index.js';
import { spiel, F } from './einzug-spiel.mjs';
import { setSimulation, park } from '../../js/park/simwelt.js';
import { WELTEN, schritt, stunde, aktuell } from '../../js/park/einzug/schritt.js';

test('Ankunft: vom Los bis zum Festakt, der nächste Schritt steht immer da, am Ende heißt der Park Rütherland', () => {
  const s = spiel(), T = s.T, tasche = () => T.welt.stand.tasche;
  assert.equal(schritt(s.k()), 1); assert.ok(!tasche().generalschluessel, 'den Schlüssel gibt es erst am Tor');
  assert.match(T.welt.knoepfe()[0].name, /^Weiter: Das Gewinnlos/);
  for (let n = 1; n < 8; n++) { assert.ok(s.bis(q => schritt(q.k()) !== n), `Schritt ${n} geht weiter`); assert.equal(schritt(s.k()), n + 1); T.welt.zu(); assert.equal(T.welt.knoepfe()[0]?.name, `Weiter: ${aktuell(s.k()).name}`, `Schritt ${n + 1} steht oben`); assert.match(REG.pakete.get('einzug').gehoert(s.k())[0].text, new RegExp(`${n + 1} von 8`)); if (n === 6) assert.equal(s.k().karte, 'park'); }
  assert.equal(tasche().generalschluessel, 1); assert.equal(tasche()['einzug-urkunde'], 1); assert.ok(!tasche()['lounge-bordkarte'], 'Detlef sammelt die Bordkarten');
  assert.ok(!s.flags()['eigentuemer-umbenannt']); assert.ok(s.bis(q => !schritt(q.k()))); assert.equal(s.flags()['eigentuemer-umbenannt'], true);
  assert.equal(ortDaten('park').name, 'Rütherland'); assert.equal(weltWort('ort'), 'Rütherland'); assert.ok(s.texte.some(t => /RÜTHERLAND/.test(t))); T.welt.zu(); assert.equal(stunde(s.k()), 1); assert.match(T.welt.knoepfe()[0].name, /Eigentümersuite/);
});
test('Name: hängt am Spielstand, ein anderer Stand sieht wieder den alten', () => { const T = testWelt(); T.welt.vorlauf(); assert.equal(ortDaten('park').name, 'Imaginelane'); T.welt.stand.flags['eigentuemer-umbenannt'] = true; T.welt.vorlauf(); assert.equal(ortDaten('park').name, 'Rütherland'); delete T.welt.stand.flags['eigentuemer-umbenannt']; T.welt.vorlauf(); assert.equal(weltWort('ort'), 'Imaginelane'); });
test('Erste Stunde: Suite, Leitstand, erste Fahrt in der gebuchten Welt, erste Entscheidung mit Folge am nächsten Morgen', () => {
  const s = spiel(), T = s.T;
  assert.ok(s.bis(q => !schritt(q.k()), [/Dschungelabenteuer:/])); assert.equal(s.flags()['lounge-erste-welt'], 'dschungel');
  assert.ok(s.bis(q => stunde(q.k()) === 2, [/^Hildegard$/])); assert.equal(s.k().karte, 'park-hafenhotel-og5'); assert.equal(s.flags()['einzug-bett'], 'hildegard');
  assert.ok(s.bis(q => stunde(q.k()) === 3, [/^Simulation:/])); assert.equal(s.flags()['sim-modus'], 'simulation'); assert.equal(T.welt.stand.tasche['einzug-mappe'], 1);
  assert.match(aktuell(s.k()).name, /Familienachterbahn/);
  assert.ok(s.bis(q => stunde(q.k()) === 4)); assert.equal(s.k().karte, 'park-familien-station');
  const preis = () => park(s.k()).lies('leitung').preise.erwachsene, vorher = preis();
  assert.ok(s.bis(q => !stunde(q.k()), [/Plus 70/])); assert.ok(Math.abs(preis() / vorher - 1.7) < 0.02, `${vorher} → ${preis()}`);
  T.welt.zu(); s.takt(); assert.deepEqual(T.welt.knoepfe(), []); assert.equal(T.welt.stand.flags['ziel-ort'], undefined);
  const tag = T.welt.lage.tag; for (let i = 0; i < 60 && T.welt.lage.tag === tag; i++) { T.vor(30); T.welt.zu(); } T.vor(2);
  const buch = T.welt.stand.buch.map(x => x.text).join('\n'); assert.match(buch, /Hildegard hat das große Bett gemacht/); assert.match(buch, /Plus 70 Prozent: weniger Gäste/);
});
test('Ankunft überspringen: an jeder Stelle, an der es dasteht, ist danach alles in der Tasche und der Park offen', () => {
  for (const ab of [1, 2, 7, 8]) {
    const s = spiel(), T = s.T; assert.ok(s.bis(q => schritt(q.k()) === ab)); assert.ok(s.bis(q => q.T.welt.blatt?.wahl?.some(o => o.text === 'Ankunft überspringen')), `Schritt ${ab} bietet es an`);
    s.antwort(/Ankunft überspringen/); s.takt(); T.welt.zu(); s.takt();
    assert.equal(schritt(s.k()), 0); assert.equal(s.k().karte, 'park'); assert.equal(s.flags()['eigentuemer-umbenannt'], true);
    for (const d of ['generalschluessel', 'einzug-urkunde', 'einzug-mappe']) assert.equal(T.welt.stand.tasche[d], 1, d);
    assert.ok(!T.welt.stand.tasche['einzug-los']); assert.equal(stunde(s.k()), 1);
  }
});
test('Glastür der Lounge: ohne Los geht es zurück, ohne Bordkarte ist man bei der Übergabe', () => {
  const s = spiel(), T = s.T; s.v = T.view('park', 280, 420); for (let i = 0; i < 20 && s.k().karte === 'park'; i++) s.takt(1000);
  assert.equal(s.k().karte, 'park-lounge'); assert.equal(schritt(s.k()), 1);
  const z = spiel(); assert.ok(z.bis(q => schritt(q.k()) === 3)); z.T.welt.zu(); z.v = z.T.view('park', 280, 420); for (let i = 0; i < 20 && schritt(z.k()) === 3; i++) z.takt(1000); assert.equal(schritt(z.k()), 7);
});
test('Der Generalschlüssel fehlt nicht, wenn das Spiel mittendrin geschlossen wird: Die Figuren stehen nach Mitternacht wieder da', () => {
  const s = spiel(), T = s.T; assert.ok(s.bis(q => schritt(q.k()) === 7)); T.welt.zu(); const tag = T.welt.lage.tag;
  for (let i = 0; i < 80 && T.welt.lage.tag === tag; i++) { T.vor(20); T.welt.zu(); } T.vor(2); assert.ok(F(T, 'einzug-rost'), 'von Rost wartet noch');
});
test('Ohne Simulation und bei stehender Bahn: Jede erste Bahn lässt sich abschließen', () => {
  for (const [w, W] of Object.entries(WELTEN)) for (const lage of ['keine', 'steht']) {
    setSimulation(lage === 'keine' ? null : undefined);
    try {
      const T = testWelt(); T.view(...W.at); Object.assign(T.welt.stand.flags, { 'lounge-erste-welt': w, 'einzug-schritt': 3, 'eigentuemer-umbenannt': true }); T.vor(1); T.vor(1);
      if (lage === 'steht') T.welt.stelle({ zeit: '22:30' }); T.vor(1);
      assert.ok(F(T, `einzug-chef-${w}`), `${w}: Der Fahrtleiter ist zu sehen`); T.welt.zu(); T.welt.knopf('einzug-weiter');
      for (let i = 0; i < 40 && T.welt.reise; i++) T.welt.takt(500);
      assert.equal(T.welt.blatt?.art, 'rede', `${w}, ${lage}`); const steht = T.welt.blatt.wahl.some(o => o.text === 'Probesitzen'); if (lage === 'steht') assert.ok(steht, `${w} steht nachts`);
      for (let i = 0; i < 12 && stunde(T.welt.kontext()) === 3; i++) { const l = T.welt.blatt.wahl; T.welt.waehle(l.findIndex(o => !o.aus && o.text !== 'Gleich')); }
      assert.equal(stunde(T.welt.kontext()), 4, `${w}, ${lage}`);
    } finally { setSimulation(); }
  }
});
test('Umschalten jederzeit: am Pult in der Suite, im Büro und aus der Mappe', () => {
  const T = testWelt(); T.view('park-hafenhotel-og5', 10, 144); T.welt.stand.tasche['einzug-mappe'] = 1; T.vor(1);
  const um = (auf, zu) => { auf(); const i = T.welt.blatt.wahl.findIndex(o => zu.test(o.text)); assert.ok(i >= 0, `${zu}`); T.welt.waehle(i); T.welt.zu(); };
  um(() => T.welt.punkt('einzug-pult-suite'), /Auf Simulation/); assert.equal(T.welt.stand.flags['sim-modus'], 'simulation');
  um(() => T.welt.benutze('einzug-mappe'), /Auf Casual/); assert.equal(T.welt.stand.flags['sim-modus'], 'casual');
  T.view('park-gaenge', 272, 196); T.vor(1); um(() => T.welt.punkt('einzug-pult-buero'), /Auf Simulation/); assert.equal(T.welt.stand.flags['sim-modus'], 'simulation');
});
test('Hat das Paket bahnen die Fahrt gebaut, wird sie gefahren; nach dem Aussteigen führt die Fahrtleitung weiter', () => {
  const id = 'bahnen-mlc-fahrt', alt = REG.aktivitaeten.get(id); if (!alt) REG.aktivitaeten.set(id, { id, paket: 'probe', form: 'dauer', name: 'Probefahrt', haltung: 'steht', min: 3, sek: 3, ende: { laune: 1 } });
  try {
    const T = testWelt(); T.view(...WELTEN.maschinen.at); Object.assign(T.welt.stand.flags, { 'lounge-erste-welt': 'maschinen', 'einzug-schritt': 3, 'eigentuemer-umbenannt': true }); T.welt.stelle({ zeit: '11:00' }); T.vor(1); T.vor(1); T.welt.zu(); T.welt.knopf('einzug-weiter');
    for (let i = 0; i < 40 && T.welt.reise; i++) T.welt.takt(500);
    const l = T.welt.blatt.wahl.filter(o => /Erste Reihe/.test(o.text)); assert.equal(l.length, 1); T.welt.waehle(T.welt.blatt.wahl.findIndex(o => /Erste Reihe/.test(o.text)));
    assert.equal(T.welt.kontext().akt?.()?.id ?? id, id); assert.equal(stunde(T.welt.kontext()), 3);
    for (let i = 0; i < 400 && !(T.welt.stand.zaehler[`akt:${id}`] > 0); i++) T.welt.takt(500); assert.ok(T.welt.stand.zaehler[`akt:${id}`] > 0, 'gefahren');
    for (let i = 0; i < 60 && !/Zum Büro/.test(JSON.stringify(T.welt.blatt?.wahl ?? [])); i++) T.welt.takt(500); const w = T.welt.blatt.wahl; T.welt.waehle(w.findIndex(o => /Zum Büro/.test(o.text))); assert.equal(stunde(T.welt.kontext()), 4);
  } finally { if (!alt) REG.aktivitaeten.delete(id); }
});
test('Alter Stand: Wer schon im Park war, bevor es den Auftakt gab, bekommt ihn nach; ein fertiger Stand bleibt, wo er ist', () => {
  const s = spiel({ alt: true }), T = s.T; assert.equal(schritt(s.k()), 1); for (let i = 0; i < 20 && s.k().karte === 'park'; i++) s.takt(1000);
  assert.equal(s.k().karte, 'park-lounge'); assert.match(T.e.gesagt.join('\n'), /gehört euch noch gar nicht/); assert.doesNotMatch(T.e.gesagt.join('\n'), /Ohne Gewinn/); T.welt.zu(); assert.equal(T.welt.knoepfe()[0]?.name, 'Weiter: Das Gewinnlos');
  assert.ok(s.bis(q => !schritt(q.k()))); assert.equal(s.flags()['eigentuemer-umbenannt'], true); assert.equal(T.welt.stand.tasche.generalschluessel, 1);
  s.flags()['einzug-schritt'] = 0; T.welt.vorlauf(); assert.equal(schritt(s.k()), 0, 'zweites Betreten fängt nicht von vorn an');
});
test('Stahltor: Wer vor der Übergabe hindurchläuft, wird zurückgepfiffen; ist der Hebel umgelegt, darf er', () => {
  const s = spiel(); assert.ok(s.bis(q => schritt(q.k()) === 7)); s.T.welt.zu(); s.v.u.y = 380; for (let i = 0; i < 20 && s.v.u.y < 388; i++) s.takt(1000);
  assert.ok(s.v.u.y >= 388, 'wieder vor dem Tor'); assert.match(s.T.e.gesagt.join('\n'), /Hiergeblieben/);
  s.T.welt.zu(); s.flags()['einzug-tor'] = 1; s.v.u.y = 380; for (let i = 0; i < 10; i++) s.takt(1000); assert.equal(s.v.u.y, 380);
});
test('Zahlen und Worte: Bordkarten für alle, die mitkommen; auf der Sturmbucht keine Reihe, kein Bügel, ein eigenes Foto', () => {
  for (const [team, wort] of [[['christian', 'hildegard', 'viktor'], 'Fünf'], [['christian', 'moshe'], 'Sechs']]) { const s = spiel({ team }); assert.ok(s.bis(q => schritt(q.k()) === 6)); assert.ok(s.texte.some(t => t.includes(`${wort} Bordkarten`)), `${team}: ${wort}`); }
  for (const [w, reihe] of [['hafen', false], ['maschinen', true]]) {
    setSimulation(null); try {
      const s = spiel(); assert.ok(s.bis(q => stunde(q.k()) === 4, [new RegExp(`${WELTEN[w].name}:`), /^(Ins nächste Boot|Erste Reihe), sofort/, /Arme hoch/])); const l = s.texte.join('\n'), tasche = s.T.welt.stand.tasche;
      if (reihe) assert.match(l, /erste Reihe/i); else assert.doesNotMatch(l, /erste Reihe|Bügel(?!eisen)|im Zug|Kette klackt/i);
      assert.equal(tasche['einzug-foto-boot'] || 0, reihe ? 0 : 1); assert.equal(tasche['einzug-foto'] || 0, reihe ? 1 : 0);
    } finally { setSimulation(); }
  }
});
