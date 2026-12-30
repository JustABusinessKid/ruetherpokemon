// Paket „einzug“: Auftakt und erste Stunde durch die Laufzeit gespielt, nur mit dem Knopf „Weiter“ und den Antworten, die dastehen
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { REG, ortDaten, weltWort } from '../../js/park/index.js';
import { spiel, F, folge } from './einzug-spiel.mjs';
import { setSimulation, park } from '../../js/park/simwelt.js';
import { WELTEN, schritt, stunde, aktuell } from '../../js/park/einzug/schritt.js';
import { anlass } from '../../js/park/eigentuemer/klemm.js';
import { vergiss } from '../../js/park/bahnen/lauf.js';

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
  assert.ok(!s.flags()['eigentuemer-da'], 'Herr Klemm hat sich noch nicht vorgestellt'); assert.equal(anlass(s.k()), null, 'und läuft auch keinem hinterher'); assert.equal(F(T, 'eigentuemer-klemm')?.karte, 'park-hafenhotel-og5', 'Er wartet am Leitstand');
  assert.ok(s.bis(q => stunde(q.k()) === 3, [/^Simulation:/])); assert.equal(s.flags()['sim-modus'], 'simulation'); assert.equal(s.flags()['eigentuemer-da'], 'ja'); assert.equal(T.welt.stand.tasche['leitstand-tafel'], 1); assert.equal(anlass(s.k()), null, 'die erste Stunde gehört der Gruppe');
  assert.match(aktuell(s.k()).name, /Familienachterbahn/);
  assert.ok(s.bis(q => stunde(q.k()) === 4)); assert.equal(s.k().karte, 'park-familien-station'); assert.equal(T.welt.stand.zaehler['akt:bahnen-familie-fahrt'], 1, 'gefahren wird die echte Bahn, genau einmal');
  const preis = () => park(s.k()).lies('leitung').preise.erwachsene, vorher = preis();
  assert.ok(s.bis(q => !stunde(q.k()), [/Plus 70/])); assert.ok(Math.abs(preis() / vorher - 1.7) < 0.02, `${vorher} → ${preis()}`);
  T.welt.zu(); s.takt(); assert.deepEqual(T.welt.knoepfe().filter(x => /^einzug/.test(x.id)), []); assert.equal(T.welt.stand.flags['ziel-ort'], undefined);
  const tag = T.welt.lage.tag; for (let i = 0; i < 60 && T.welt.lage.tag === tag; i++) { T.vor(30); T.welt.zu(); } T.vor(2);
  assert.equal(s.texte.filter(t => /oder soll ich\?/.test(t)).length, 1, 'wer den Park führt, wird genau einmal gefragt'); assert.ok(['folgt', 'offen', 'bericht', null].includes(anlass(s.k()))); assert.notEqual(anlass(s.k()), 'gruss');
  const buch = T.welt.stand.buch.map(x => x.text).join('\n'); assert.match(buch, /Hildegard hat das große Bett gemacht/); assert.match(buch, /Plus 70 Prozent: weniger Gäste/);
});
test('Ankunft überspringen: an jeder Stelle, an der es dasteht, ist danach alles in der Tasche und der Park offen', () => {
  for (const ab of [1, 2, 7, 8]) {
    const s = spiel(), T = s.T; assert.ok(s.bis(q => schritt(q.k()) === ab)); assert.ok(s.bis(q => q.T.welt.blatt?.wahl?.some(o => o.text === 'Ankunft überspringen')), `Schritt ${ab} bietet es an`);
    s.antwort(/Ankunft überspringen/); s.takt(); T.welt.zu(); s.takt();
    assert.equal(schritt(s.k()), 0); assert.equal(s.k().karte, 'park'); assert.equal(s.flags()['eigentuemer-umbenannt'], true);
    for (const d of ['generalschluessel', 'einzug-urkunde']) assert.equal(T.welt.stand.tasche[d], 1, d);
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
      vergiss(); /* neue Welt, neue Fahrplanuhren der Züge und Boote */ const T = testWelt(); let v = T.view(...W.at); Object.assign(T.welt.stand.flags, { 'lounge-erste-welt': w, 'einzug-schritt': 3, 'eigentuemer-umbenannt': true }); T.vor(1); T.vor(1);
      T.welt.stelle({ zeit: lage === 'steht' ? '22:30' : '11:00' }); T.vor(1);
      assert.ok(F(T, `einzug-chef-${w}`), `${w}: Der Fahrtleiter ist zu sehen`); T.welt.zu(); T.welt.knopf('einzug-weiter');
      for (let i = 0; i < 40 && T.welt.reise; i++) T.welt.takt(500);
      assert.equal(T.welt.blatt?.art, 'rede', `${w}, ${lage}`); const steht = T.welt.blatt.wahl.some(o => o.text === 'Probesitzen'); if (lage === 'steht') assert.ok(steht, `${w} steht nachts`);
      for (let i = 0; i < 4000 && stunde(T.welt.kontext()) === 3; i++) { const l = T.welt.blatt?.wahl; if (T.welt.blatt?.art === 'rede') T.welt.waehle(l.findIndex(o => !o.aus && !/^Gleich|^Hinten/.test(o.text))); T.welt.takt(500); v = folge(T, v); }
      assert.equal(T.welt.stand.zaehler[`akt:${W.id}-fahrt`] || 0, lage === 'steht' ? 0 : 1, `${w}, ${lage}: fährt sie, wird gefahren`);
      assert.equal(stunde(T.welt.kontext()), 4, `${w}, ${lage}`);
    } finally { setSimulation(); }
  }
});
test('Etage 5: Der Flur führt an den Zimmern vorbei. Wer im Flur steht, ist in keinem Zimmer, auch wenn dessen Rechteck hineinragt; hinter der Tür bleibt es dabei: bitte nicht stören', () => {
  const T = testWelt(); T.view('park-hafenhotel-og5', 30, 60); T.welt.stelle({ zeit: '11:00' }); T.vor(1); T.welt.zu(); // Zimmer 519: Rechteck 22/59 bis 29/62, Tür 29/59
  const geh = (x, y) => { const v = T.view('park-hafenhotel-og5', 30.5, 60.5); T.welt.takt(16); v.u.x = x + 0.5; v.u.y = y + 0.5; for (let i = 0; i < 4; i++) T.welt.takt(300); const b = T.welt.blatt?.text || ''; T.welt.zu(); T.welt.takt(3000); return [v.u.x, v.u.y, b]; };
  for (const [x, y] of [[29, 60], [29, 61], [28, 62], [28, 63]]) assert.deepEqual(geh(x, y), [x + 0.5, y + 0.5, ''], `${x}/${y}`);
  const [x, , text] = geh(25, 60); assert.notEqual(x, 25.5); assert.match(text, /Bitte nicht stören/);
});
test('Lounge und Übergabe: Vom Betrieb des Parks hört man in Frankfurt nichts, und vor dem Festakt sucht niemand einen Kinderwagen', () => {
  let n = 0; const s = spiel(); assert.ok(s.bis(q => { assert.ok(!schritt(q.k()) || !q.T.welt.knoepfe().some(x => /App|Leitstand/.test(x.name)), 'vor der Übergabe keine Park-App und kein Leitstand'); if (schritt(q.k())) n = q.T.e.gesagt.length; return !schritt(q.k()); })); assert.deepEqual(s.T.e.gesagt.slice(0, n).filter(t => /Durchsage|Kinderwagen|Schichtwechsel|Herr Klemm|Park-App|Familienchat/.test(t)), []);
  s.T.vor(1); assert.ok(s.T.e.gesagt.some(t => /Park-App ist da/.test(t)));
  s.bis(q => { const b = q.T.welt.blatt; if (b?.name === 'Herr Klemm') assert.equal(b.bild, null, 'nicht das Gesicht von Rosi Polster'); assert.ok(!/Kinderwagen/.test(q.T.e.gesagt.join())); return stunde(q.k()) === 3; }); assert.equal(stunde(s.k()), 3);
  s.T.welt.zu(); for (let i = 0; i < 9 && s.T.welt.reise; i++) { s.T.welt.reiseAus(); s.takt(); } assert.ok(s.flags()['ziel-ort']); assert.match(s.T.welt.knoepfe()[0].name, /^Weiter/); assert.equal(s.T.welt.hud().ziel, '', 'der Knopf führt hin, „Weg: …“ steht nicht noch einmal da');
});
test('Der Leitstand gehört Herrn Klemm: Das Pult der Suite führt zu ihm, danach zur Tafel; umgeschaltet wird bei ihm oder dort; der Rundgang lässt sich beenden', () => {
  const T = testWelt(); T.view('park-hafenhotel-og5', 10, 144); Object.assign(T.welt.stand.flags, { 'einzug-schritt': 2, 'eigentuemer-umbenannt': true }); T.vor(1); T.vor(1); T.welt.zu();
  const waehl = re => { const i = T.welt.blatt.wahl.findIndex(o => !o.aus && re.test(o.text)); assert.ok(i >= 0, `${re}: ${T.welt.blatt.wahl.map(o => o.text)}`); T.welt.waehle(i); };
  assert.ok(!T.welt.punkt('leitstand-suite'), 'die Tafel erst, wenn er sie übergeben hat'); T.welt.punkt('einzug-pult-suite'); waehl(/Fragen/); waehl(/rote Knopf/); waehl(/^Casual:/); assert.equal(stunde(T.welt.kontext()), 3);
  waehl(/allein weiter/); assert.equal(stunde(T.welt.kontext()), 0); assert.ok(T.welt.stand.einmal['einzug-fertig'] != null); T.welt.zu(); T.vor(1); assert.deepEqual(T.welt.knoepfe().filter(x => /^einzug/.test(x.id)), []);
  assert.equal(T.welt.punkt('leitstand-suite')?.art, 'tafel'); T.welt.zu(); assert.ok(!T.welt.punkt('einzug-pult-suite'), 'ein Leitstand, nicht zwei'); T.welt.benutze('leitstand-tafel'); assert.equal(T.welt.blatt?.art, 'tafel'); T.welt.zu();
  T.welt.stand.flags['sim-modus'] = 'simulation'; T.welt.stelle({ zeit: '12:40' }); T.vor(1); assert.ok(anlass(T.welt.kontext()), 'ohne Rundgang ist er gleich dabei');
});
test('Erste Fahrt: Es ist die echte. Nach vorn heißt: das Gespräch am Bügel; nach dem Aussteigen oder dem Notausstieg geht der Rundgang weiter, wer schon früher gefahren ist, fährt trotzdem', () => {
  for (const abbruch of [false, true]) {
    const id = 'bahnen-mlc-fahrt', T = testWelt(); let v = T.view(...WELTEN.maschinen.at); Object.assign(T.welt.stand.flags, { 'lounge-erste-welt': 'maschinen', 'einzug-schritt': 3, 'eigentuemer-umbenannt': true }); T.welt.stand.zaehler['akt:bahnen-mlc-fahrt'] = 2;
    T.welt.stelle({ zeit: '11:00' }); for (let i = 0; i < 3; i++) T.vor(1); assert.equal(stunde(T.welt.kontext()), 3, 'alte Fahrten zählen nicht'); T.welt.zu(); T.welt.knopf('einzug-weiter'); for (let i = 0; i < 40 && T.welt.reise; i++) T.welt.takt(500);
    const waehl = re => T.welt.waehle(T.welt.blatt.wahl.findIndex(o => !o.aus && re.test(o.text))); waehl(/^Nach vorn/); assert.match(T.welt.blatt.text, /Welche Reihe/); waehl(/Erste Reihe/);
    const faehrt = () => T.welt.kontext().gerade().some(t => t.akt?.id === id); assert.ok(faehrt()); assert.equal(stunde(T.welt.kontext()), 3); T.vor(1); if (abbruch) T.welt.aktKnopf('ab'); for (let i = 0; i < 900 && faehrt(); i++) { T.welt.takt(500); v = folge(T, v); } assert.ok(!faehrt()); T.welt.zu(); for (let i = 0; i < 20 && stunde(T.welt.kontext()) === 3; i++) T.welt.takt(500);
    assert.equal(stunde(T.welt.kontext()), 4, abbruch ? 'auch nach dem Notausstieg' : 'nach der Fahrt'); assert.equal(T.welt.stand.zaehler['akt:bahnen-mlc-fahrt'], abbruch ? 2 : 3); for (let i = 0; i < 60 && !/Zum Büro/.test(JSON.stringify(T.welt.blatt?.wahl ?? [])); i++) T.welt.takt(500);
    assert.match(T.welt.blatt.text, /Bis morgen, Herr Direktor/); waehl(/Zum Büro/); assert.ok(T.welt.reise || T.welt.kontext().karte === 'park-gaenge');
  }
});
test('Alter Stand: Wer schon im Park war, bevor es den Auftakt gab, bekommt ihn nach; ein fertiger Stand bleibt, wo er ist', () => {
  const s = spiel({ alt: true }), T = s.T; assert.equal(schritt(s.k()), 1); for (let i = 0; i < 20 && s.k().karte === 'park'; i++) s.takt(1000);
  assert.equal(s.k().karte, 'park-lounge'); assert.match(T.e.gesagt.join('\n'), /gehört euch noch gar nicht/); assert.doesNotMatch(T.e.gesagt.join('\n'), /Ohne Gewinn/); T.welt.zu(); assert.equal(T.welt.knoepfe()[0]?.name, 'Weiter: Das Gewinnlos');
  assert.ok(s.bis(q => !schritt(q.k()))); assert.equal(s.flags()['eigentuemer-umbenannt'], true); assert.equal(T.welt.stand.tasche.generalschluessel, 1);
  s.flags()['einzug-schritt'] = 0; T.welt.vorlauf(); assert.equal(schritt(s.k()), 0, 'zweites Betreten fängt nicht von vorn an');
});
test('Alter Stand mit allem: umbenannt, Klemm kennt ihn, Modus, Tafel, fünf Fahrten. Getauft, vorgestellt, gefragt und gefahren wird trotzdem genau einmal, im Auftakt', () => {
  const s = spiel({ alt: { flags: { 'eigentuemer-umbenannt': true, 'eigentuemer-da': 'ja', 'eigentuemer-folgt': true, 'sim-modus': 'simulation', 'eigentuemer-lounge': 'zu' }, tasche: { 'leitstand-tafel': 1 }, zaehler: { 'bahnen-mlc': 5, 'akt:bahnen-mlc-fahrt': 5 } } }), T = s.T, S = T.welt.stand;
  for (const f of ['eigentuemer-umbenannt', 'eigentuemer-da', 'eigentuemer-folgt', 'sim-modus', 'eigentuemer-lounge']) assert.equal(S.flags[f], undefined, f); assert.ok(!S.tasche['leitstand-tafel']);
  assert.ok(s.bis(q => schritt(q.k()) === 8)); assert.ok(!S.flags['eigentuemer-umbenannt']); assert.ok(s.bis(q => !schritt(q.k()))); assert.equal(S.flags['eigentuemer-umbenannt'], true);
  assert.ok(s.bis(q => !stunde(q.k()), [/^Casual/], 6000)); assert.equal(s.texte.filter(t => /Führen Sie ihn selbst/.test(t)).length, 1); assert.equal(S.flags['sim-modus'], 'casual'); assert.equal(S.tasche['leitstand-tafel'], 1); assert.equal(S.zaehler['akt:bahnen-mlc-fahrt'], 6);
});
test('Stahltor: Wer vor der Übergabe hindurchläuft, wird zurückgepfiffen; ist der Hebel umgelegt, darf er', () => {
  const s = spiel(); assert.ok(s.bis(q => schritt(q.k()) === 7)); s.T.welt.zu(); s.v.u.y = 380; for (let i = 0; i < 20 && s.v.u.y < 388; i++) s.takt(1000);
  assert.ok(s.v.u.y >= 388, 'wieder vor dem Tor'); assert.match(s.T.e.gesagt.join('\n'), /Hiergeblieben/);
  s.T.welt.zu(); s.flags()['einzug-tor'] = 1; s.v.u.y = 380; for (let i = 0; i < 10; i++) s.takt(1000); assert.equal(s.v.u.y, 380);
});
test('Zahlen und Worte: Bordkarten für alle, die mitkommen; auf der Sturmbucht keine Reihe, kein Bügel; Viktor steigt dort nicht freiwillig ein', () => {
  for (const [team, wort] of [[['christian', 'hildegard', 'viktor'], 'Fünf'], [['christian', 'moshe'], 'Sechs']]) { const s = spiel({ team }); assert.ok(s.bis(q => schritt(q.k()) === 6)); assert.ok(s.texte.some(t => t.includes(`${wort} Bordkarten`)), `${team}: ${wort}`); }
  for (const [w, reihe] of [['hafen', false], ['maschinen', true]]) {
    const s = spiel(); assert.ok(s.bis(q => stunde(q.k()) === 4, [new RegExp(`${WELTEN[w].name}:`)]), w); const l = s.texte.join('\n');
    if (reihe) assert.match(l, /Welche Reihe/); else { assert.doesNotMatch(l, /Welche Reihe|Bügel(?!eisen)|im Zug/i); if (s.k().team.includes('viktor')) assert.match(l, /Viktor/); }
  }
});
