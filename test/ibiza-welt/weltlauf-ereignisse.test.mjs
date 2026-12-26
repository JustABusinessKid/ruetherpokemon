// Paket „weltlauf“, Punkt 31: Zufallsereignisse. Jedes findet statt, wird angesagt, bringt Figuren, ändert Bild, Ton, Zugang oder Karte, lässt
// sich mitmachen und wirkt am nächsten Tag nach.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { ereignisZeiten } from '../../js/ibiza/uhr.js';
import { offenePost, POST } from '../../js/ibiza/weltlauf/index.js';
import { jeTag } from '../../js/ibiza/weltlauf/hilfe.js';
import { welt, mein } from './weltlauf-hilfe.mjs';
import { kleide } from './hilfe.mjs';

// Kennung → [Figuren, die auftreten], [sichtbare Punkte], Ort, an dem sich die Kulisse ändert (oder null)
const PLAN = {
  'weltlauf-reisebus': [['weltlauf-neuling', 'weltlauf-reiseleiterin', 'weltlauf-busfahrer'], ['weltlauf-bus-11']], 'weltlauf-shuttle': [['weltlauf-ausfluegler'], ['weltlauf-shuttlebus-11', 'weltlauf-shuttle-tuer']],
  'weltlauf-jga': [['weltlauf-jga', 'weltlauf-junggeselle'], []], 'weltlauf-hochzeit': [['weltlauf-braut', 'weltlauf-braeutigam', 'weltlauf-trauzeuge', 'weltlauf-gast-a', 'weltlauf-gast-b', 'weltlauf-brautmutter'], ['weltlauf-bogen-11', 'weltlauf-hochzeitstafel', 'weltlauf-gaestebuch'], 'strand-mitte'],
  'weltlauf-promi': [['weltlauf-promi', 'weltlauf-paparazzo'], []], 'weltlauf-sternschnuppen': [['weltlauf-sterngucker', 'weltlauf-astronom'], ['weltlauf-teleskop']],
  'weltlauf-stromausfall': [['weltlauf-elektriker', 'weltlauf-kerzenkellner'], ['weltlauf-kerze-a', 'weltlauf-sicherung', 'weltlauf-notbar', 'weltlauf-tauende-minibar'], 'lobby-palace.sitzgruppe'], 'weltlauf-feueralarm': [['weltlauf-bademantel-0', 'weltlauf-bademantel-1', 'weltlauf-bademantel-2', 'weltlauf-zaehlerin', 'weltlauf-feuerwehrmann'], ['weltlauf-loeschzug-11', 'weltlauf-freies-buffet'], 'platz-lobby-west'],
  'weltlauf-poolsperrung': [['weltlauf-taucher', 'weltlauf-ratlos'], ['weltlauf-poolband', 'weltlauf-poolband-1'], 'pool-palace'], 'weltlauf-wespen': [['weltlauf-wespe', 'weltlauf-wedler'], ['weltlauf-marmelade', 'weltlauf-wespentisch-0'], 'la-sal-terrasse'],
  'weltlauf-sandsturm': [['weltlauf-schirmjaeger'], ['weltlauf-sandhaufen-0'], 'pool-palace'], 'weltlauf-magen': [['weltlauf-bleich', 'weltlauf-arzt'], ['weltlauf-spender-a', 'weltlauf-schonkost']], 'weltlauf-streik': [['weltlauf-streikposten'], ['weltlauf-ersatz'], 'the-stage'],
  'weltlauf-fluglotsen': [['weltlauf-gestrandet'], ['weltlauf-kofferberg-0', 'weltlauf-hotline'], 'lobby-palace.eingang'], 'weltlauf-liegenstapeln': [['weltlauf-stapler'], []], 'weltlauf-nachtruhe': [[], []],
};

test('Jedes Ereignis findet statt, wird angesagt, bringt Figuren und Dinge, klingt anders und endet hörbar', () => {
  assert.deepEqual(Object.keys(PLAN).sort(), mein(K.REG.ereignisse).filter(E => !E.in && !/jawort|brautstrauss/.test(E.id)).map(E => E.id).sort(), 'alle Ereignisse stehen in dieser Liste');
  for (const [id, [figuren, punkte, klangOrt]] of Object.entries(PLAN)) {
    const T = welt(), E = K.REG.ereignisse.get(id), sichtbar = p => K.gilt(K.REG.punkte.get(p).wenn, T.welt.kontext());
    if (klangOrt) T.an(klangOrt); else T.geh('out', 60, 63);
    // Ruhiger Vergleich: ein Tag und eine Zeit, zu der gar nichts läuft
    T.zu(id, 1); T.welt.takt(600);
    assert.ok(T.welt.lage.ereignisse.includes(id), id); assert.ok(T.e.gesagt.some(t => t.includes(E.text)), `${id}: Ansage`); assert.ok(!E.tagebuch || T.buch(new RegExp(E.tagebuch.slice(0, 18).replace(/[.?()]/g, '\\$&'))), `${id}: Tagebuch`);
    T.vor(9);
    for (const f of figuren) assert.ok(T.wo(f).length === (K.REG.figuren.get(f).n || 1), `${id}: ${f} ist da (${T.wo(f).length})`);
    for (const p of punkte) assert.ok(sichtbar(p), `${id}: Punkt ${p}`);
    if (klangOrt) { const kl = T.welt.kulisse; T.welt.stelle({ zeit: '05:35' }); T.welt.takt(600); assert.notEqual(kl, T.welt.kulisse, `${id}: Kulisse`); T.zu(id, 1); }
    // zu Ende: Figuren weg (oder woanders), Punkte weg, Ansage zum Schluss
    const z = ereignisZeiten(E, T.welt.lage.tag).find(q => T.welt.lage.min < q.bis); T.e.gesagt.length = 0; T.vor(1);
    if (z.bis < 1465) { T.vor(z.bis - T.welt.lage.min + 0.5); T.vor(1); assert.ok(!T.welt.lage.ereignisse.includes(id)); for (const p of punkte) if (!/sandhaufen/.test(p)) assert.ok(!sichtbar(p), `${id}: ${p} ist wieder weg`); }
  }
});

test('Häufigkeit: Seltenes ist selten, aber jedes kommt; an fast jedem Tag ist etwas anders', () => {
  const N = 1400, n = {}; let leer = 0;
  for (let tag = 5000; tag < 5000 + N; tag++) { let da = 0; for (const E of mein(K.REG.ereignisse)) if (!E.in && !/liegenstapeln|nachtruhe|shuttle|jawort|brautstrauss/.test(E.id) && ereignisZeiten(E, tag).length) { n[E.id] = (n[E.id] || 0) + 1; da++; } if (!da) leer++; }
  for (const [id, x] of Object.entries(n)) assert.ok(x / N > 0.06 && x / N < 0.32, `${id}: ${(x / N).toFixed(3)}`);
  assert.equal(Object.keys(n).length, 13); assert.ok(leer / N < 0.35, `Tage ganz ohne: ${(leer / N).toFixed(2)}`);
});

test('Reisebus: Koffer tragen über die Tür hinweg, Trinkgeld; der Tipp vom Vortag kommt am nächsten Morgen zurück', () => {
  const T = welt(); T.geh('out', 87, 57); T.zu('weltlauf-reisebus', 3);
  assert.ok(T.wo('weltlauf-neuling').some(p => p.tut === 'steigt aus dem Bus')); T.sprich('weltlauf-neuling'); T.waehle(/falschen Tipp/);
  T.sprich('weltlauf-reiseleiterin'); T.waehle(/Koffer tragen/); assert.equal(T.welt.akt.id, 'weltlauf-koffer');
  T.geh('lobby-palace', 28, 23); T.welt.takt(300); assert.ok(!T.welt.akt && T.e.sats === 50_250 && T.s().merk['weltlauf-neuling'].koffer === 1, 'getragen');
  T.vor(12); assert.ok(T.wo('weltlauf-neuling').filter(p => p.p.e.schlange === 'weltlauf-checkin').length >= 3, 'sie stehen an der Rezeption an');
  T.vor(90); assert.ok(T.wo('weltlauf-neuling').every(p => ['pool-palace', 'bossa'].includes(p.ort) || p.p.geht), 'und dann an den Pool');
  T.morgen(); T.welt.stelle({ zeit: '08:00', wetter: 'schoen' }); T.welt.takt(16); assert.ok(T.wo('weltlauf-neuling').every(p => /^la-sal/.test(p.ort) || p.p.geht));
  assert.match(T.sprich('weltlauf-neuling').text, /Müllcontainer/); T.welt.stelle({ zeit: '16:00' }); assert.ok(T.wo('weltlauf-neuling').some(p => p.p.e.als.rot > 0.9), 'am zweiten Tag rot');
  const U = welt(); U.geh('out', 87, 57); U.zu('weltlauf-reisebus', 3); U.sprich('weltlauf-neuling'); U.waehle(/guten Tipp/); U.morgen(); U.welt.stelle({ zeit: '08:00' }); U.sprich('weltlauf-neuling'); assert.equal(U.s().tasche.dosenbier, 2, 'der gute Tipp zahlt sich aus');
});

test('Shuttle: Seine Tür ist der Linienbus nach Ibiza-Stadt (Paket ausflug): Fahrschein, Fahrt ohne Balken, Ankunft am Hafen; „Heute“ nennt die Fahrt einmal', () => {
  const T = welt(); T.geh('out', 134, 104); T.zu('weltlauf-shuttle');
  T.welt.heute(); assert.deepEqual(T.welt.blatt.punkte.filter(z => /Shuttle/.test(z.name)), [], 'steht nicht mehr im Programm'); assert.deepEqual(T.welt.blatt.gehoert.filter(g => g.id.startsWith('ausflug')).map(g => g.ort), ['kreisel'], 'einmal, unter „Man hört“');
  T.punkt('weltlauf-shuttle-tuer'); T.waehle(/Beim Fahrer lösen/); assert.ok(!T.welt.akt, 'kein Balken'); assert.equal(T.welt.blatt.name, 'Im Bus'); T.welt.waehle(0); T.welt.takt(16);
  assert.equal(T.e.versetzt.at(-1)?.karte, 'stadt', 'kommt in Ibiza-Stadt an'); assert.equal(T.e.sats, 50_000 - 150); assert.equal(T.s().pakete.ausflug.fahrt, undefined, 'die Fahrt ist zu Ende');
  // Den Magneten bringt nur noch der Ausflug mit dem Taxi (strasse.js): Er hilft weiter gegen Heimweh
  T.welt.stelle({ gib: { 'weltlauf-magnet': 1 }, werte: { 'weltlauf-heimweh': 50 } }); T.welt.benutze('weltlauf-magnet'); assert.ok(T.s().werte['weltlauf-heimweh'] < 45 && T.s().tasche['weltlauf-magnet'] === 1);
});

test('Junggesellenabschied und Hochzeit sind eine Geschichte: Wasser am Freitag macht am Samstag zum Gast, am Sonntag weiß es die Brautmutter', () => {
  const T = welt(); T.w = 0.01; T.geh('out', 47, 113); T.zu('weltlauf-jga', 4);
  assert.ok(T.wo('weltlauf-junggeselle')[0].ort === T.wo('weltlauf-jga')[0].ort, 'der Hase ist bei seiner Gruppe'); T.sprich('weltlauf-junggeselle'); T.waehle(/Wasser/);
  T.sprich('weltlauf-junggeselle'); T.waehle(/Bauchladen/); T.welt.bestelle('weltlauf-ohren'); T.welt.takt(40_000); assert.ok(K.traegt(T.s(), { tag: 'weltlauf-jga' })); T.welt.stelle({ zeit: '19:00', band: 'gold' }); kleide(T, 'zimmer-hose'); assert.match(K.zugang('first-wine', T.welt.kontext()).grund, /^Mit Hasenohren nicht. Auch nicht mit schönen/);
  T.sprich('weltlauf-jga'); T.waehle(/Mitziehen/); assert.ok(T.welt.akt.id === 'weltlauf-mitziehen' && T.s().zust['weltlauf-jga-dabei']); for (const u of T.v.st.units) { u.x = 72; u.y = 88.4; } T.welt.takt(300); T.welt.takt(300);
  assert.ok(!T.welt.akt && T.s().flags['weltlauf-h-jga'], JSON.stringify(T.e.gesagt.slice(-3)));
  T.morgen(); assert.ok(T.s().werte.kater >= 20 && T.buch(/Filmriss/), 'der Morgen danach'); T.geh('lobby-palace', 32, 23); assert.match(T.punkt('weltlauf-postfach').text, /Bring dich mit/); assert.equal(T.s().tasche['weltlauf-einladung'], 1);
  T.geh('out', 98, 178); T.zu('weltlauf-hochzeit', 3); assert.match(T.sprich('weltlauf-braeutigam').text, /Ohne dein Wasser/); T.welt.takt(16); assert.ok(T.aktiv('weltlauf-hochzeitsgast'));
  T.punkt('weltlauf-hochzeitstafel'); assert.ok(!T.welt.blatt.posten[0].aus); T.welt.bestelle('weltlauf-hochzeitstorte'); T.welt.takt(40_000);
  T.e.toene.length = 0; T.zu('weltlauf-jawort', 1); assert.ok(T.e.toene.includes('bells') && T.welt.effekte.some(e => e.art === 'fliegt' && e.was === 'blumen'));
  T.zu('weltlauf-brautstrauss', 2);
  assert.equal(T.welt.lage.wt, 5);
});

test('Hochzeit crashen: ohne Einladung hält Sven einen auf; der falsche Cousin fliegt am Sonntag auf', () => {
  const T = welt(); T.geh('out', 90, 172); T.zu('weltlauf-hochzeit', 3); T.punkt('weltlauf-hochzeitstafel'); assert.equal(T.welt.blatt.posten[0].grund, 'Nur für Hochzeitsgäste.'); T.welt.zu();
  const [s] = T.wo('weltlauf-trauzeuge'); T.w = 0.99; for (const u of T.v.st.units) { u.x = s.x + 1; u.y = s.y + 1; } for (let i = 0; i < 30 && !T.welt.blatt; i++) T.welt.takt(250);
  assert.match(T.welt.blatt?.text || '', /Geschlossene Gesellschaft/); T.waehle(/Torben kennt mich/); assert.ok(T.v.u.y > 185, 'hinausbegleitet');
  T.w = 0.01; T.sprich('weltlauf-braut'); T.waehle(/Cousin/); T.welt.takt(16); assert.ok(T.aktiv('weltlauf-hochzeitsgast'));
  T.punkt('weltlauf-hochzeitstafel'); T.welt.bestelle('weltlauf-tortenstueck'); T.welt.takt(40_000); assert.equal(T.s().tasche['weltlauf-torte'], 1);
  T.punkt('weltlauf-gaestebuch'); T.waehle(/Rüthers/);
  T.welt.stelle({ zeit: '18:46' }); T.vor(1); T.punkt('weltlauf-strauss'); T.waehle(/Fangen/); assert.ok(K.traegt(T.s(), 'weltlauf-brautstrauss'));
  T.morgen(); assert.deepEqual(offenePost(T.welt.kontext()).map(b => b.id).filter(b => ['gast', 'tortendieb'].includes(b)), ['gast', 'tortendieb']);
  T.welt.stelle({ zeit: '10:15', wetter: 'schoen' }); assert.match(T.sprich('weltlauf-brautmutter').text, /keinen Cousin/); const n = T.e.sats; T.waehle(/Wahrheit/); assert.equal(T.e.sats, n + 500);
  assert.match(T.sprich('weltlauf-braeutigam').text, /auf jedem Foto/);
});

test('Hochzeit bei Regen: das Paar steht auf der Bühne in der Lobby', () => { const T = welt({ wetter: 'regen' }); T.geh('lobby-palace', 14, 15); T.zu('weltlauf-hochzeit', 3); for (const f of ['weltlauf-braut', 'weltlauf-braeutigam', 'weltlauf-gast-a']) assert.ok(T.wo(f).every(p => p.karte === 'lobby-palace'), f); assert.ok(T.punkt('weltlauf-hochzeitstafel-innen')); });

test('Promi-Gerücht: Geheimnis hüten oder verkaufen, beides kommt am Morgen an; mit Sonnenbrille ist man selbst der Promi', () => {
  for (const verrat of [false, true]) {
    const T = welt(); T.geh('out', 119, 45); T.zu('weltlauf-promi', 3); kleide(T, 'zimmer-hose'); assert.equal(K.zugang('first-wine', T.welt.kontext()).ok, false, 'geschlossene Gesellschaft'); T.sprich('weltlauf-promi'); T.waehle(/Wer bist du/); assert.match(T.welt.blatt.text, /Zahnarzt/); T.waehle(/sicher/); assert.equal(K.zugang('first-wine', T.welt.kontext()).ok, true);
    if (verrat) { T.sprich('weltlauf-paparazzo'); T.waehle(/verraten/); assert.match(T.sprich('weltlauf-promi').text, /Wurzelbehandlung/); }
    T.morgen(); assert.deepEqual(offenePost(T.welt.kontext()).map(b => b.id), [verrat ? 'promi-verrat' : 'promi-schutz']);
  }
  const T = welt(); T.an('pool-palace'); T.zu('weltlauf-promi', 3); T.welt.stelle({ gib: { 'weltlauf-neonbrille': 1 } }); T.welt.benutze('weltlauf-neonbrille'); T.w = 0.5; T.sprich('weltlauf-paparazzo'); T.waehle(/Ich bin es selbst/); T.welt.takt(16); assert.ok(T.aktiv('weltlauf-beruehmt') && K.wahrnehmung(T.s()).warte < 0.7);
});

test('Sternschnuppen: der Wunsch geht nur im Augenblick, einmal je Nacht, und kommt am Morgen an', () => {
  const T = welt(); T.geh('out', 125, 184); T.zu('weltlauf-sternschnuppen', 2); if (!T.welt.lage.ereignisse.includes('weltlauf-schnuppe')) assert.doesNotMatch(T.punkt('weltlauf-teleskop').text, /JETZT/);
  T.zu('weltlauf-schnuppe', 1); assert.ok(T.welt.effekte.some(e => e.art === 'blitzt')); assert.match(T.punkt('weltlauf-teleskop').text, /JETZT/); T.waehle(/70 Prozent/); assert.match(T.punkt('weltlauf-teleskop').text, /Wunsch ist raus/);
  T.morgen(); T.geh('wing-3000', 2, 23); const n = T.e.sats; assert.match(T.punkt('weltlauf-post').text, /plus 70 Prozent/); assert.equal(T.e.sats, n + 700); T.waehle(/Einstecken/); assert.equal(T.punkt('weltlauf-post'), null, 'gelesen ist gelesen');
  const K1 = welt(); K1.geh('out', 125, 184); K1.zu('weltlauf-schnuppe', 1); K1.welt.stelle({ werte: { pegel: 95 } }); K1.punkt('weltlauf-teleskop'); K1.waehle(/Kater/); K1.morgen(); assert.equal(K1.s().werte.kater, 0);
});

test('Stromausfall: innen dunkel und still, Bildschirm aus, Zentropia zu; der richtige Hebel macht Licht, der falsche knallt', () => {
  const T = welt(); T.geh('lobby-palace', 30, 26); T.zu('weltlauf-stromausfall'); T.e.gesagt.length = 0; assert.ok(T.aktiv('weltlauf-dunkel') && K.wahrnehmung(T.s()).hell < 0.6);
  T.punkt('weltlauf-infoschirm'); assert.ok(T.e.gesagt.some(t => /Schwarz/.test(t))); assert.equal(K.zugang('spa', T.welt.kontext()).ok, false); assert.equal(K.zugang('gym', T.welt.kontext()).ok, false);
  T.welt.stelle({ gib: { dosenbier: 1 } }); T.sprich('weltlauf-elektriker'); T.waehle(/Dosenbier/); const tipp = /‚(.+?)‘/.exec(T.welt.blatt.text)[1], k = T.welt.kontext(); assert.equal(tipp, jeTag(['Eis', 'Licht', 'Nicht anfassen'], k, 'hebel'), 'Manolo sagt den richtigen');
  T.geh('personal', 13, 11); T.punkt('weltlauf-sicherung'); const l0 = T.s().werte.laune; T.waehle(new RegExp(`„${['Eis', 'Licht', 'Nicht anfassen'].find(h => h !== tipp)}“`)); assert.ok(T.s().werte.laune < l0 && T.aktiv('weltlauf-dunkel') && T.e.toene.includes('knall'));
  T.punkt('weltlauf-sicherung'); T.waehle(new RegExp(`„${tipp}“`)); T.welt.takt(16); assert.ok(!T.aktiv('weltlauf-dunkel') && T.aktiv('weltlauf-notlicht') && T.s().ruf.personal >= 4); assert.match(T.sprich('weltlauf-elektriker').text, /Einverstanden/);
  T.morgen(); assert.ok(offenePost(T.welt.kontext()).some(b => b.id === 'strom'));
});

test('Stromausfall: die Minibar retten, leeren oder aufgeben, drei Wege mit drei Morgen', () => {
  for (const [re, brief] of [[/runter an die Bar/, 'minibar'], [/sofort essen/, 'minibar-leer'], [/hoffen/, 'minibar-zu']]) {
    const T = welt(); T.geh('wing-3000', 3, 20); T.zu('weltlauf-stromausfall'); T.punkt('weltlauf-tauende-minibar'); T.waehle(re);
    if (brief === 'minibar') { T.welt.weiter(); assert.equal(T.welt.akt.id, 'weltlauf-minibar'); T.geh('lobby-palace', 9, 32); T.welt.takt(300); assert.ok(T.s().ruf.englaender === 4 && T.s().tasche.dosenbier === 3); T.punkt('weltlauf-notbar'); T.welt.bestelle('weltlauf-schmelzeis'); T.welt.takt(40_000); assert.ok(T.s().heute.n['karte:weltlauf-notbar'] === 1); }
    T.morgen(); assert.deepEqual(offenePost(T.welt.kontext()).map(b => b.id), [brief]);
  }
});

test('Feueralarm: keiner kommt von vorn hinein, alle kommen hinaus, durch den Lieferhof ans Buffet, die Feuerwehr führt hinaus', () => {
  const T = welt(); T.an('platz-lobby-west'); T.zu('weltlauf-feueralarm', 2); assert.ok(T.e.toene.includes('alarm'));
  assert.ok(T.wo('weltlauf-bademantel-0').every(p => p.ort === 'platz-lobby-west')); const reihen = new Set(['0', '1', '2'].flatMap(i => T.wo(`weltlauf-bademantel-${i}`).map(p => Math.round(p.y)))); assert.equal(reihen.size, 3, 'drei Reihen');
  for (const h of ['lobby-palace', 'la-sal', 'wing-3000', 'spa']) assert.equal(T.welt.darfDurch(h), false, h); assert.equal(T.welt.darfDurch('personal'), true, 'der Lieferhof ist auch eine Tür');
  T.w = 0.1; T.sprich('weltlauf-zaehlerin'); T.waehle(/Zählen helfen/); assert.equal(T.s().ruf.personal, 3);
  T.geh('personal', 17, 20); assert.equal(T.welt.darfDurch('la-sal'), true); T.geh('la-sal', 42, 20); assert.equal(T.welt.darfDurch('lobby-palace'), true); assert.equal(K.zugang('lobby-palace.bar', T.welt.kontext()).ok, false, 'bedient wird nicht'); T.punkt('weltlauf-freies-buffet'); T.waehle(/Torte mitnehmen/); assert.equal(T.s().tasche['weltlauf-torte'], 2); do T.welt.takt(250); while (T.welt.raffer > 1); // Zählen und Torte dauern: erst läuft die Zeit dafür ab
  for (let i = 0; i < 30 && !T.wo('weltlauf-feuerwehrmann').some(p => p.karte === 'la-sal' && !p.p.geht); i++) T.vor(1);
  T.welt.zu(); const f = T.wo('weltlauf-feuerwehrmann').find(p => p.karte === 'la-sal'); assert.ok(f, 'die Feuerwehr geht durchs Buffet'); for (const u of T.v.st.units) { u.x = f.x + 1; u.y = f.y; } for (let i = 0; i < 30 && !T.e.versetzt.length; i++) T.welt.takt(250);
  assert.equal(T.e.versetzt[0]?.karte, 'out', 'hinausbegleitet'); T.morgen(); assert.deepEqual(offenePost(T.welt.kontext()).map(b => b.id).filter(b => ['alarm', 'torte'].includes(b)), ['alarm', 'torte']);
});

test('Poolsperrung: Becken zu, die Badegäste weichen aus; wer dem Taucher hilft, darf hinein', () => {
  const T = welt(); T.an('pool-palace'); T.zu('weltlauf-poolsperrung', 26); assert.equal(K.zugang('pool-palace', T.welt.kontext()).ok, false); assert.ok(T.wo('weltlauf-badegast').every(p => p.ort === 'pool-ovalada')); assert.equal(T.wo('weltlauf-taucher')[0].p.haltung, 'schwimmt');
  T.w = 0.01; T.sprich('weltlauf-taucher'); T.waehle(/Reinspringen/); assert.ok(T.s().werte.nass > 90); assert.equal(K.zugang('pool-palace', T.welt.kontext()).ok, true); T.morgen(); assert.ok(offenePost(T.welt.kontext()).some(b => b.id === 'pool'));
});

test('Wespen: sie kommen, wenn man süß riecht, stechen, eine Zwiebel hilft, eine Falle beendet es', () => {
  const T = welt(); T.w = 0.3; T.an('la-sal-terrasse'); T.zu('weltlauf-wespen', 2); T.welt.stelle({ gib: { 'weltlauf-torte': 1 } });
  const w = T.wo('weltlauf-wespe')[0]; for (const u of T.v.st.units) { u.x = w.x + 3; u.y = w.y; } for (let i = 0; i < 8; i++) T.welt.takt(250); assert.ok(T.aktiv('weltlauf-gestochen') && T.welt.figuren.figs.some(f => f.def.id === 'weltlauf-wespe' && f.lokal), 'der Schwarm kommt her und sticht');
  T.sprich('weltlauf-wedler'); T.waehle(/Zwiebel drauf/); T.welt.takt(16); assert.ok(!T.aktiv('weltlauf-gestochen')); T.punkt('weltlauf-marmelade'); T.waehle(/Falle/); assert.equal(T.punkt('weltlauf-marmelade'), null); assert.ok(!K.gilt(K.REG.punkte.get('weltlauf-wespentisch-0').wenn, T.welt.kontext())); T.morgen(); assert.ok(offenePost(T.welt.kontext()).some(b => b.id === 'wespen'));
});

test('Sandsturm: ohne Brille sieht man nichts, die Badegäste fliehen, danach liegt Sand da und darunter etwas', () => {
  const T = welt(); T.an('pool-palace'); T.zu('weltlauf-sandsturm', 16); assert.ok(T.aktiv('weltlauf-sandig') && K.wahrnehmung(T.s()).unscharf > 0.5); assert.ok(T.wo('weltlauf-badegast').every(p => p.karte === 'lobby-palace' || p.p.geht));
  T.welt.stelle({ gib: { 'weltlauf-neonbrille': 1 } }); T.welt.benutze('weltlauf-neonbrille'); T.welt.takt(16); assert.ok(!T.aktiv('weltlauf-sandig') && T.aktiv('weltlauf-durchblick'));
  T.vor(32); assert.ok(!T.welt.lage.ereignisse.includes('weltlauf-sandsturm')); T.punkt('weltlauf-sandhaufen-0'); assert.equal(T.s().tasche['weltlauf-muschel'], 1, 'der Haufen liegt nach dem Sturm noch da'); assert.equal(T.punkt('weltlauf-sandhaufen-0'), null); T.morgen(); assert.ok(T.buch(/Sand im Bett/));
});

test('Der Magen geht um: ohne Desinfektion kein Buffet, Anstecken, Tee hilft, sonst wird die Nacht lang', () => {
  const T = welt(); T.w = 0.1; T.geh('out', 54, 48); T.zu('weltlauf-magen', 3); assert.equal(T.welt.darfDurch('la-sal'), false); T.punkt('weltlauf-spender-a'); T.welt.takt(16); assert.ok(T.aktiv('weltlauf-desinfiziert') && T.welt.darfDurch('la-sal'));
  const U = welt(); U.w = 0.1; U.geh('lobby-palace', 30, 29); U.zu('weltlauf-magen', 3); for (let i = 0; i < 40 && !U.s().flags['weltlauf-h-magen']; i++) { const b = U.wo('weltlauf-bleich').find(p => p.karte === 'lobby-palace' && !p.p.geht); if (b) for (const u of U.v.st.units) { u.x = b.x + 0.8; u.y = b.y; } U.welt.takt(250); if (i % 8 === 7) { for (const u of U.v.st.units) { u.x = 30; u.y = 34; } U.welt.takt(300); U.vor(1); } }
  U.welt.takt(16); assert.ok(U.aktiv('weltlauf-grummeln'), 'angesteckt'); U.welt.zu(); U.geh('lobby-palace', 16, 31); assert.equal(U.punkt('weltlauf-schonkost').art, 'karte'); U.welt.bestelle('weltlauf-kamille'); U.welt.takt(40_000); U.welt.takt(16); assert.ok(!U.aktiv('weltlauf-grummeln') && !U.s().flags['weltlauf-h-magen']);
  U.sprich('weltlauf-arzt'); U.waehle(/Attest/); assert.equal(U.s().tasche['weltlauf-attest'], 1);
});

test('Streik: Solidarität und Streikbruch, Rico erinnert sich am nächsten Tag an beides', () => {
  for (const soli of [true, false]) {
    const T = welt(); T.w = 0.01; T.an('gavina'); T.zu('weltlauf-streik', 3); assert.equal(K.zugang('the-stage', T.welt.kontext()).ok, false); assert.equal(T.wo('weltlauf-streikposten').length, 6);
    if (soli) { T.sprich('weltlauf-streikposten'); T.waehle(/Mitlaufen/); T.welt.zu(); for (let i = 0; i < 40; i++) T.welt.takt(250); assert.ok(T.s().flags['weltlauf-h-soli'] && T.s().ruf.personal === 3); } else { T.an('pool-palace'); T.punkt('weltlauf-ersatz'); T.waehle(/Ententanz/); assert.ok(T.s().ruf.personal === -4 && T.e.sats === 50_600); }
    T.morgen(); T.an('pool-palace'); T.welt.stelle({ zeit: '10:50', wetter: 'schoen' }); assert.match(T.sprich('weltlauf-rico').text, soli ? /zu uns gehalten/ : /Streikbrecher von gestern/);
  }
});

test('Fluglotsenstreik: die Lobby ist voll, Bier wird teuer, das Handtuch kommt gewaschen zurück, die Hotline kostet Nerven', () => {
  const T = welt(); T.w = 0.1; T.geh('lobby-palace', 31, 24); T.zu('weltlauf-fluglotsen', 5); assert.ok(K.gilt({ andrang: { ort: 'lobby-palace', ab: 14 } }, T.welt.kontext())); T.welt.stelle({ gib: { dosenbier: 1 } }); T.sprich('weltlauf-gestrandet'); T.waehle(/verkaufen/); assert.equal(T.e.sats, 50_250); T.sprich('weltlauf-gestrandet'); T.waehle(/Handtuch/);
  T.punkt('weltlauf-hotline'); T.waehle(/Warteschleife/); const l = T.s().werte.laune; for (let i = 0; i < 60; i++) T.welt.takt(250); assert.ok(T.e.sats === 50_950 && T.s().alben['weltlauf-momente']['weltlauf-m-hotline'] != null, `Laune ${l}`);
  T.morgen(); T.geh('lobby-palace', 32, 23); assert.match(T.punkt('weltlauf-postfach').text, /Portugal/); assert.ok(T.s().tasche.handtuch >= 1);
});

test('Post: jeder Brief ist erreichbar, wirkt und wird nur einmal zugestellt', () => {
  for (const b of POST) { const T = welt(); T.geh('lobby-palace', 32, 23); T.vor(1); T.s().flags[b.wenn.flag] = true; const v = JSON.stringify([T.s().werte, T.s().tasche, T.e.sats, T.s().ruf, T.s().band]); const x = T.punkt('weltlauf-postfach'); assert.ok(x.text.length > 20, b.id); assert.notEqual(JSON.stringify([T.s().werte, T.s().tasche, T.e.sats, T.s().ruf, T.s().band]), v, b.id); assert.equal(T.punkt('weltlauf-postfach'), null); }
});
