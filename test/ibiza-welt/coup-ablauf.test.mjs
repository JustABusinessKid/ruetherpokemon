// Paket „coup“: der große Coup, durch die Laufzeit gespielt (Punkte, Gespräche, Karte, Uhr, Jagd). Je Auftragspunkt die Folge, dazu der ganze Weg am Stück.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { testWelt, ohneZufall } from './hilfe.mjs';
import { code, dienstText, luecke, clean } from '../../js/ibiza/coup/hilfen.js';
import { ROLLEN, LEUTE } from '../../js/ibiza/coup/rollen.js';

ohneZufall();
const KITTEL = 'entdecken-kittel', SA = 'weltlauf-stromausfall', FA = 'weltlauf-feueralarm';
function welt({ team = ['christian', 'hildegard'], karte = 'lobby-palace', x = 30.5, y = 24.5, zeit = '12:00', sats = 9000, rng = () => 0.4, flag = {}, gib = {} } = {}) {
  stelle({ versatz: 0 });
  const T = testWelt({ team, rng, sats });
  T.v = T.view(karte, x, y, team.length);
  T.welt.stelle({ zeit, tag: 'di', neu: true, gib, flag }); T.welt.takt(16); T.welt.zu(); T.vor(1); T.welt.zu(); // die Figuren gehen auf ihre Plätze
  T.f = () => T.welt.stand.flags; T.schritt = () => T.f()['coup-schritt'] || 0; T.hat = d => T.welt.stand.tasche[d] || 0; T.N = () => T.welt.stand.pakete.coup?.nacht;
  T.geh = (a, b) => { for (const u of T.v.st.units) { u.x = a + 0.5; u.y = b + 0.5; u.path = []; } T.e.t += 20; T.welt.takt(20); };
  T.auf = (k, a, b) => { T.v = T.view(k, a + 0.5, b + 0.5, team.length); T.welt.takt(16); };
  T.nach = () => { const o = T.e.versetzt.at(-1); assert.ok(o, 'es ging auf eine andere Karte'); T.auf(o.karte, o.x, o.y); }; // die App hat die nächste Karte geladen
  T.sag = (...l) => { for (const t of l) { const w = T.welt.blatt?.wahl || [], i = w.findIndex(o => !o.aus && (t instanceof RegExp ? t.test(o.text) : o.text === t)); assert.ok(i >= 0, `Option ${t} fehlt: ${w.map(o => `${o.text}${o.aus ? ' (aus)' : ''}`).join(' | ') || `kein Blatt (${T.e.gesagt.slice(-2)})`}`); T.welt.waehle(i); } return T.welt.blatt?.text || ''; };
  T.kann = t => (T.welt.blatt?.wahl || []).some(o => !o.aus && t.test(o.text));
  T.punkt = (id, ...l) => { T.welt.zu(); T.welt.punkt(id); return T.sag(...l); };
  T.mit = (id, ...l) => { T.welt.zu(); T.welt.sprich(id); return T.sag(...l); };
  T.plan = (...l) => { T.welt.zu(); T.welt.benutze('coup-plan'); return T.sag(...l); };
  T.warte = min => { for (let i = 0; i < min; i++) { T.vor(1); if (T.welt.blatt?.name && /coup-z-/.test(T.welt.blatt.knoten?.quelle.id || '')) return T.welt.blatt.knoten.quelle.id; } return null; };
  T.renn = (max = 120_000) => { let ms = 0; for (; T.welt.jagd && ms < max; ms += 50) { T.e.t += 50; T.welt.takt(50); } return ms; };
  T.tag = n => { for (let i = 0; i < n; i++) { const alt = T.welt.lage.tag; while (T.welt.lage.tag === alt) { T.vor(30); T.welt.zu(); } } };
  return T;
}
const VOLL = { 'coup-plan': 1, 'coup-schichtplan': 1, 'coup-schluessel': 1, [KITTEL]: 1 };
const bereit = (o = {}) => { const T = welt({ zeit: '00:40', ...o, gib: { ...VOLL, ...o.gib }, flag: { 'coup-schritt': 1, 'coup-fluchtweg': 'lobby', ...o.flag } }); T.vor(1); return T; };
const los = T => T.plan('Es geht los', 'Ganz sicher');
const hinein = T => { T.punkt('coup-personaltuer', 'Aufschließen'); T.nach(); };
const knack = T => { const c = code(T.welt.kontext()); T.punkt('coup-tresor', 'An den Rädern drehen', String(c[0]), String(c[1]), String(c[2])); };
const nimm = (T, spur = 'Nichts. Profis.') => T.sag('Die Kassette nehmen', spur);

test('Anstoß: vier Wege, danach liegt der Plan in der Tasche und nennt den nächsten Schritt', () => {
  // 1. mithören: Wer nachmittags an der Rezeption vorbeigeht, bekommt den Schichtwechsel mit
  let T = welt({ zeit: '14:40' });
  assert.deepEqual(K.REG.pakete.get('coup').gehoert(T.welt.kontext()), [], 'es steht vorher nirgends');
  for (let i = 0; i < 40 && !/Schichtwechsel/.test(T.welt.blatt?.name || ''); i++) { T.geh(24 + i % 10, 22); T.vor(0.5); if (!/Schichtwechsel/.test(T.welt.blatt?.name || '')) T.welt.zu(); }
  assert.match(T.welt.blatt?.text || '', /vierzig|Vierzig/); T.sag('Vierzig Stück, sagen Sie.'); T.welt.weiter();
  assert.equal(T.schritt(), 1); assert.equal(T.hat('coup-plan'), 1); assert.match(T.welt.blatt.text, /Offen, Reihenfolge egal: Schichtplan, Schlüssel zur Direktion, Kittel, Fluchtweg/, 'der Plan schlägt sich auf');
  // 2. der Lieferschein · 3. Krämers · 4. der Tresor selbst
  T = welt({ karte: 'personal', x: 37.5, y: 20.5 }); T.punkt('coup-lieferschein', /Aufschreiben/); assert.equal(T.schritt(), 1);
  T = welt(); T.mit('familie-maita', /Woher habt ihr/); assert.equal(T.schritt(), 1);
  T = welt({ karte: 'personal', x: 64.5, y: 4.5, gib: { 'coup-schluessel': 1 } }); T.punkt('coup-tresor', 'Auf einen Bierdeckel schreiben'); assert.equal(T.schritt(), 1); assert.equal(T.hat('coup-plan'), 1);
  // nachzulesen, mit Weg: Der Pfeil zeigt zum Ort, der Tagesplan sagt, wo die Person gerade ist
  const g = K.REG.pakete.get('coup').gehoert(T.welt.kontext())[0];
  assert.match(g.text, /noch offen: Schichtplan/); assert.ok(g.ort && g.wann);
  T.plan('Offen: Kittel', /Weg 1 zeigen: Wäscherei/); assert.equal(T.f()['ziel-ort'], 'personal.waescherei');
});

test('Vorbereitung: jedes der vier Dinge auf mehrere Arten, der Plan hakt ab', () => {
  const W = o => welt({ karte: 'personal', x: 31.5, y: 6.5, flag: { 'coup-schritt': 1 }, gib: { 'coup-plan': 1, dosenbier: 6 }, ...o });
  // Schichtplan: abschreiben, Ortega beim Feierabend, Iker für Sats oder als Kollege
  let T = W(); T.punkt('coup-dienstplan', 'Abschreiben'); assert.equal(T.hat('coup-schichtplan'), 1); assert.ok(T.welt.stand.akte.some(a => /Dienstplan/.test(a.was)), 'steht in der Akte');
  T = welt({ zeit: '18:40', x: 34.5, y: 12.5, flag: { 'coup-schritt': 1 }, gib: { dosenbier: 1 } }); T.vor(5); T.mit('entdecken-ortega', /nachts Schluss/); assert.equal(T.hat('coup-schichtplan'), 1); assert.equal(T.hat('dosenbier'), 0);
  T = W(); T.mit('entdecken-iker', /300 Sats/); assert.equal(T.hat('coup-schichtplan'), 1); assert.equal(T.e.sats, 8700);
  T = W(); T.welt.stand.merk['entdecken-iker'] = { hilfe: 1 }; T.mit('entdecken-iker', 'Wer hat hier nachts Dienst?'); assert.equal(T.e.sats, 9000);
  // Schlüssel: Montse (gefaltet), Rafa (Bier, Sats, Leiter), vom Brett (Kittel oder Glück)
  T = W(); T.welt.stand.merk['entdecken-montse'] = { gefaltet: 1 }; T.mit('entdecken-montse', /Ersatzschlüssel/); assert.equal(T.hat('coup-schluessel'), 1);
  T = W(); T.mit('entdecken-rafa', /zwei Dosenbier/); assert.equal(T.hat('coup-schluessel'), 1);
  T = W({ rng: () => 0.01 }); T.punkt('coup-schluesselbrett', 'Schnell greifen'); assert.equal(T.hat('coup-schluessel'), 1);
  T = W({ rng: () => 0.99 }); T.punkt('coup-schluesselbrett', 'Schnell greifen'); assert.equal(T.hat('coup-schluessel'), 0); T.welt.zu(); T.welt.punkt('coup-schluesselbrett'); assert.match(T.welt.blatt.text, /Morgen noch einmal/, 'Grund und Weg');
  // Kittel: Moshe verkauft einen, Montse hat einen übrig, der Haken in der Wäscherei gehört dem Paket entdecken
  T = W(); T.mit('familie-moshe', /Arbeitskleidung/); assert.equal(T.hat(KITTEL), 1);
  T = W(); T.punkt('entdecken-kittelhaken'); assert.ok(T.welt.blatt || T.hat(KITTEL), 'der Haken ist da');
  // Fluchtweg: drei Wege, je selbst oder gefragt; der letzte gilt
  T = W(); T.punkt('coup-keil', /Bierdeckel/); assert.equal(T.f()['coup-fluchtweg'], 'hof');
  T.punkt('coup-fluchtwagen', /Decke/); assert.equal(T.f()['coup-fluchtweg'], 'waesche'); T.punkt('coup-tuerkontakt', /Kaugummi/); assert.equal(T.f()['coup-fluchtweg'], 'lobby');
  T.mit('entdecken-paco', /Hoftor nachts/); assert.equal(T.f()['coup-fluchtweg'], 'hof');
  T = welt({ zeit: '19:00', flag: { 'coup-schritt': 1 }, rng: () => 0.01 }); T.mit('gaeste-rezeption-spaet', /Personaltür piept/); assert.equal(T.f()['coup-fluchtweg'], 'lobby');
  // alles da: Schritt 2, der Plan sagt wann und wo
  T = bereit({ zeit: '20:00' }); assert.equal(T.schritt(), 2); assert.match(K.REG.pakete.get('coup').gehoert(T.welt.kontext())[0].text, /Es geht los/);
  T.plan('Bis halb eins warten'); for (let i = 0; i < 400 && T.welt.lage.min < 1470; i++) T.vor(1); assert.ok(T.welt.lage.min >= 1470, 'gewartet bis halb eins');
});

test('Der Schichtplan rechnet aus den Tagesplänen, wann der Gang leer ist', () => {
  const T = bereit({ zeit: '20:00' }), k = T.welt.kontext(), l = luecke(k);
  assert.deepEqual(l, [1470, 1560], 'ab 02:00 kommt der Bäcker (Paket nachts)'); assert.match(dienstText(k), /22:00 .*Ortega \(Personalgang\)/); assert.match(dienstText(k), /Leer ist es von 00:30 bis 02:00/);
  T.welt.benutze('coup-schichtplan'); assert.match(T.welt.blatt.text, /Leer ist es/);
  T.welt.zu(); const P = K.REG.ereignisse.get('nachts-party'); K.REG.ereignisse.set(P.id, { ...P, tage: ['mi', 'sa'] }); // ohneZufall() hat sie abgeschaltet
  assert.doesNotMatch(dienstText({ ...k, l: { ...k.l, wt: 1 } }), /feiert/); assert.match(dienstText({ ...k, l: { ...k.l, wt: 2 } }), /Ab 01:00 feiert/, 'mittwochs Party im Personalraum'); K.REG.ereignisse.set(P.id, P);
  // Kommt eine Nachtwache dazu, sagt er etwas anderes
  const F = K.REG.figuren.get('gaeste-security-nacht'), alt = F.tag;
  try { K.REG.figuren.set(F.id, { ...F, tag: [{ von: '05:30', ort: 'personal.gang' }] }); assert.equal(luecke(k), null); assert.match(dienstText(k), /Ganz leer ist es nie/); } finally { K.REG.figuren.set(F.id, { ...F, tag: alt }); }
});

test('Rollen: Wer nicht zur Gruppe gehört, wird angeworben, steht nachts auf dem Posten und wirkt', () => {
  const T = bereit({ zeit: '12:00', gib: { dosenbier: 1 } });
  T.plan('Rollen verteilen', /^Kamera/); assert.ok(!T.kann(/^Micha$/), 'noch nicht gefragt'); T.sag('Zurück', 'Wen könnten wir noch fragen?'); assert.match(T.welt.blatt.text, /Micha \(/);
  T.mit('familie-micha', /ein Dosenbier/); assert.ok(T.f()['coup-dabei-micha']);
  T.plan('Rollen verteilen', /^Kamera/, 'Micha', /^Ablenkung/, 'Hildegard'); assert.equal(T.f()['coup-rolle-kamera'], 'micha');
  T.sag(/^Flucht/, 'Hildegard'); assert.equal(T.f()['coup-rolle-ablenkung'], undefined, 'jeder kann nur eins'); T.sag(/^Ablenkung/, 'Hildegard');
  T.welt.stelle({ zeit: '00:40' }); T.vor(1); los(T); const N = T.N();
  assert.equal(N.kamera, 1, 'Micha hat die Kamera ausgeschaltet'); assert.equal(N.bis - N.von, 85, '45 + 20 (Schichtplan) + 20 (Hildegard)');
  assert.ok(T.welt.lage.ereignisse.includes('coup-micha-kamera') || (T.vor(1), T.welt.lage.ereignisse.includes('coup-micha-kamera')));
  hinein(T); T.welt.sprich('coup-f-micha'); assert.match(T.welt.blatt.text, /Schleife/, 'er steht im Gang und sagt, was er tut'); T.welt.zu();
  T.plan('Abblasen. Für heute.'); T.vor(2); assert.ok(!T.welt.lage.ereignisse.includes('coup-micha-kamera'), 'danach geht er schlafen');
});

test('Rollen: alle dreißig Besetzungen sind spielbar, und verschiedene haben verschiedene Folgen', () => {
  for (const [r, R] of Object.entries(ROLLEN)) { assert.deepEqual(Object.keys(R.wer).sort(), Object.keys(LEUTE).sort()); for (const p of Object.keys(LEUTE)) {
    const T = bereit({ team: ['christian'], flag: { [`coup-dabei-${p}`]: true, [`coup-rolle-${r}`]: p } }); los(T); assert.equal(T.schritt(), 3, `${p} als ${r}`); T.vor(3); assert.ok(T.N(), `${p} als ${r}: die Nacht läuft`); } }
  const mit = (r, p) => { const T = bereit({ team: ['hildegard'], flag: { [`coup-dabei-${p}`]: true, [`coup-rolle-${r}`]: p } }); los(T); return T; };
  assert.ok(mit('ablenkung', 'micha').N().laerm >= 20, 'Micha blinkt, das hört man fast'); assert.equal(mit('kamera', 'moshe').N().film, 1, 'Moshe hat die Kamera verkauft, der Käufer filmt');
  assert.ok(mit('kamera', 'christian').N().war.includes('wasser'), 'der andere Stecker war die Eismaschine'); assert.ok(mit('aufzug', 'ramona').N().tuerAb < mit('aufzug', 'christian').N().tuerAb);
  // Viktor im Aufzug: steckt, man holt ihn, und die Direktion ist offen
  const T = mit('aufzug', 'viktor'); hinein(T); assert.equal(T.warte(12), 'coup-z-viktor'); T.sag('Von oben ziehen'); T.vor(1); assert.equal(T.welt.stand.einmal['coup-tuer-auf'], T.welt.lage.tag);
  // Christian rechnet: Er kennt danach den ganzen Code
  const C = bereit({ team: ['christian'], flag: { 'coup-rolle-safe': 'christian' } }); los(C); hinein(C); C.geh(64, 4); C.punkt('coup-tresor', 'Christian machen lassen'); assert.equal(C.welt.stand.pakete.coup.wissen.length, 3); assert.match(C.welt.blatt.text, /Minigolf, Platz \d/);
  // Christian als Fluchthelfer: Das Taxi hupt, also wird gerannt, auch mit Fluchtweg
  const X = bereit({ team: ['hildegard'], flag: { 'coup-dabei-christian': true, 'coup-rolle-flucht': 'christian' } }); los(X); hinein(X); X.geh(64, 4); knack(X); nimm(X); X.auf('lobby-palace', 33, 20); assert.ok(X.welt.jagd, 'das Taxi hat gehupt');
});

test('Der ganze Weg: vom Lieferschein bis zum Gold am Arm, ohne Jagd', () => {
  const T = welt({ karte: 'personal', x: 37.5, y: 20.5, gib: { handtuch: 1, dosenbier: 3 } });
  T.punkt('coup-lieferschein', /Aufschreiben/); T.punkt('coup-dienstplan', 'Abschreiben'); T.mit('entdecken-rafa', /zwei Dosenbier/); T.mit('familie-moshe', /Arbeitskleidung/); T.punkt('coup-tuerkontakt', /Kaugummi/); T.welt.zu(); T.vor(8);
  assert.equal(T.schritt(), 2, 'alles beisammen'); T.plan('Rollen verteilen', /^Ablenkung/, 'Hildegard', /^Tresor/, 'Christian');
  T.auf('lobby-palace', 30, 24); T.welt.stelle({ zeit: '00:35' }); T.vor(1); T.welt.zu();
  assert.match(los(T), /Personaltür an der Rezeption/, 'der Plan sagt, wo es weitergeht'); assert.equal(T.f()['ziel-ort'], 'lobby-palace.rezeption');
  T.welt.zu(); for (const y of [20.5, 21.5]) assert.equal(T.welt.tipp(35.5, y), true, 'Tipp auf die Tür führt zur Personaltür, nicht ins Leere');
  hinein(T); assert.equal(T.v.st.mission.id, 'ibiza-personal');
  T.punkt('coup-kamera', 'Ein Handtuch darüberhängen'); T.welt.zu(); assert.equal(T.N().kamera, 1); T.geh(63, 9); T.geh(63, 6); assert.ok(T.welt.kontext().orte.has('personal.direktion'), 'mit dem Schlüssel durch die Tür'); assert.equal(T.N().film, 0);
  T.punkt('coup-foto', 'Merken'); T.punkt('coup-kalender', 'Merken'); T.punkt('coup-akte', 'Merken'); knack(T); assert.match(T.welt.blatt.text, /Kassette/);
  nimm(T, 'Ein Hustenbonbon aus Jörgs Apotheke'); T.welt.zu();
  assert.equal(T.hat('coup-kassette'), 1); assert.ok(T.welt.stand.akte.some(a => a.was === 'Der große Coup' && a.schwere === 40)); assert.equal(T.f()['ziel-ort'], 'lobby-palace', 'der Pfeil zeigt zum Fluchtweg');
  T.auf('lobby-palace', 33, 20); T.vor(1);
  assert.equal(T.schritt(), 4); assert.equal(T.welt.stand.zaehler['coup-gelungen'], 1); assert.ok(!T.welt.jagd && !T.N());
  T.plan('Die Kassette aufmachen'); assert.equal(T.hat('coup-goldband'), 6); assert.equal(T.hat('coup-kassette'), 0);
  T.welt.zu(); T.welt.benutze('coup-goldband'); assert.equal(T.welt.stand.band, 'gold'); assert.equal(T.hat('coup-goldband'), 5);
});

test('Die Nacht: Zeitdruck, Kamera, Lärm, falscher Code; ohne Fluchtweg piept die Tür und es wird gerannt', () => {
  const T = bereit({ flag: { 'coup-fluchtweg': null } }); los(T); assert.equal(T.N().bis - T.N().von, 65); hinein(T);
  T.geh(63, 6); assert.equal(T.N().film, 1, 'die Kamera sah sie'); const l = T.N().laerm; assert.ok(l > 0);
  const c = code(T.welt.kontext()); T.punkt('coup-tresor', 'An den Rädern drehen'); T.sag(T.welt.blatt.wahl.map(o => o.text).find(t => /^\d$/.test(t) && t !== String(c[0])), String(c[1]), String(c[2]));
  assert.equal(T.N().offen, 0); assert.ok(T.N().laerm > l, 'falsch gedreht: Lärm'); knack(T); const f = T.welt.stand.werte.fahndung; nimm(T); T.welt.zu(); assert.ok(T.welt.stand.werte.fahndung > f, 'gefilmt: gesucht');
  T.auf('lobby-palace', 33, 20); assert.ok(T.welt.jagd, 'die Tür hat gepiept'); assert.equal(T.welt.stand.an.hand ?? T.welt.stand.leib.christian?.an.hand, 'coup-kassette', 'mit der Kassette in der Hand');
  T.geh(5, 5); T.renn(); assert.ok(!T.welt.jagd);
  assert.ok(T.schritt() === 4 || T.schritt() === 1, 'entkommen oder gefasst');
  // Frist verstrichen: Frühschicht, Jagd im Haus
  const F = bereit(); los(F); hinein(F); let z; while (F.N() && !F.welt.jagd && F.welt.lage.min < 1700) { F.vor(1); if (F.welt.blatt) F.welt.zu(); } assert.ok(F.welt.jagd, 'nach der Frist kommt jemand');
  // draußen vertrödelt: still vorbei, nichts verloren, morgen wieder
  const D = bereit(); los(D); while (D.N()) D.vor(5); assert.equal(D.hat('coup-schluessel'), 1); D.vor(1); assert.equal(D.schritt(), 2); assert.match(D.plan(), /Morgen Nacht wieder/); assert.ok(!D.kann(/Es geht los/)); D.tag(1); D.welt.stelle({ zeit: '00:40' }); D.vor(1); D.plan(); assert.ok(D.kann(/Es geht los/));
});

test('Scheitern: Kassette weg, ein Teil der Vorbereitung weg, der Code bleibt im Kopf, morgen Nacht wieder', () => {
  const T = bereit(); los(T); hinein(T); T.geh(63, 6); T.punkt('coup-foto', 'Merken'); knack(T); nimm(T); T.welt.zu();
  T.N().bis = T.welt.lage.min; T.vor(1); assert.ok(T.welt.jagd, 'Frühschicht'); T.renn(200_000); assert.equal(T.welt.stand.zaehler.gefasst, 1, 'wer in der Direktion sitzen bleibt, wird gefunden');
  assert.ok(!T.N(), 'die Nacht ist vorbei'); assert.equal(T.hat('coup-kassette'), 0); assert.equal(T.hat('coup-schluessel'), 0); assert.equal(T.hat('coup-schichtplan'), 1); assert.equal(T.hat(KITTEL), 1); assert.equal(T.f()['coup-fluchtweg'], 'lobby');
  T.vor(1); assert.equal(T.schritt(), 1); assert.deepEqual(T.welt.stand.pakete.coup.wissen, ['foto']); assert.match(T.plan(), /Offen, Reihenfolge egal: Schlüssel zur Direktion/); assert.equal(T.welt.stand.zaehler['coup-gelungen'], undefined);
});

test('Zwischenfälle hängen an der Vorbereitung: Ohne Schichtplan kommt Ortega zurück, mit Schichtplan nicht', () => {
  const T = bereit({ gib: { 'coup-schichtplan': 0 } }); T.welt.stand.tasche['coup-schichtplan'] = 0; los(T); hinein(T); assert.equal(T.warte(15), 'coup-z-ortega');
  T.sag('Aufgeben. Mit Würde.'); assert.ok(!T.N(), 'festgenommen'); assert.equal(T.welt.stand.zaehler.gefasst, 1);
  const M = bereit(); los(M); hinein(M); const war = []; while (M.N() && !M.welt.jagd) { const z = M.warte(1); if (z) { war.push(z); M.sag(/./); M.welt.zu(); } if (M.welt.lage.min > 1700) break; } assert.ok(war.length >= 2, `${war}`); assert.ok(!war.includes('coup-z-ortega'), 'im Schichtplan stand er');
  const H = bereit({ flag: { 'coup-rolle-flucht': 'hildegard' } }); los(H); hinein(H); const w = []; while (H.N() && !H.welt.jagd && H.welt.lage.min < 1560) { const z = H.warte(1); if (z) { w.push(z); H.sag(/./); H.welt.zu(); } } assert.ok(w.includes('coup-z-kekse') || H.welt.jagd, `Hildegard bringt Kekse: ${w}`);
});

test('Ablenkung selbst auslösen: Der Stromausfall macht Kamera und Schloss tot, der Feueralarm die Türen stumm', () => {
  const T = bereit({ gib: { 'coup-schluessel': 0 }, flag: { 'coup-fluchtweg': null } }); T.welt.stand.tasche['coup-schluessel'] = 0; los(T);
  T.punkt('coup-personaltuer', /Spätschicht/); T.nach(); T.vor(1); const vor = K.zugang('personal.direktion', T.welt.kontext()); assert.ok(!vor.ok); assert.match(vor.grund, /Montse.*Speiseaufzug/s);
  T.punkt('coup-sicherung', /ausschalten/); T.vor(1); T.welt.zu(); assert.ok(T.welt.lage.ereignisse.includes(SA)); assert.ok(K.zugang('personal.direktion', T.welt.kontext()).ok);
  T.geh(63, 6); assert.equal(T.N().film, 0, 'ohne Strom sieht die Kamera nichts'); knack(T); nimm(T); T.welt.zu();
  T.punkt('coup-feuermelder', 'Drücken'); T.vor(1); T.welt.zu(); assert.ok(T.welt.lage.ereignisse.includes(FA)); T.auf('lobby-palace', 33, 20); T.vor(1); assert.equal(T.schritt(), 4, 'alles piept, keiner merkt die Tür');
});

test('Rahmen (Notausgang kern.js zugang): Die Öffnungszeit gilt an der Außentür, nicht an den Türen innen', () => {
  const T = bereit(), k = T.welt.kontext(); assert.ok(!K.zugang('personal', k).ok, 'von der Lobby aus ist nachts zu'); assert.ok(!K.zugang('personal.direktion', k).ok, 'auch mit Schlüssel nicht durch die Außentür');
  T.auf('personal', 60, 12); assert.ok(K.zugang('personal.direktion', T.welt.kontext()).ok, 'wer schon drin ist, braucht nur noch den Schlüssel'); T.welt.stand.tasche['coup-schluessel'] = 0; assert.ok(!K.zugang('personal.direktion', T.welt.kontext()).ok);
});

test('Speiseaufzug: ein echter Weg aus der Küche in die Direktion, mit Gewichtsgrenze', () => {
  const T = welt({ karte: 'personal', x: 21.5, y: 17.5 }); T.punkt('coup-aufzug-unten', /hochfahren/); T.vor(1);
  assert.ok(T.welt.kontext().orte.has('personal.direktion'), 'oben'); assert.ok(K.zugang('personal.direktion', T.welt.kontext()).ok, 'die Tür geht von innen auf'); T.geh(63, 5); assert.ok(T.welt.kontext().orte.has('personal.direktion'), 'niemand wird hinausgeworfen');
  T.punkt('coup-aufzug-oben', /hinunterfahren/); T.vor(1); assert.ok(T.welt.kontext().orte.has('personal.kueche'));
  // Viktor steckt: wählbar, mit Folgen, und immer mit Ausweg
  const V = welt({ team: ['viktor'], karte: 'personal', x: 21.5, y: 17.5, rng: () => 0.99 }); V.punkt('coup-aufzug-unten', 'Trotzdem einsteigen'); assert.match(V.welt.blatt.text, /Viktor steckt/); V.e.t += 300; V.welt.takt(16); assert.ok(K.aktivVon(V.welt.stand, 'viktor').includes('coup-steckt'));
  V.sag('Luft anhalten und schieben'); assert.match(V.welt.blatt.text, /eingeatmet/); V.sag('Um Hilfe rufen'); V.welt.zu(); V.vor(0.2); assert.ok(!K.aktivVon(V.welt.stand, 'viktor').includes('coup-steckt')); assert.equal(V.welt.stand.ruf.personal, -2); assert.equal(V.welt.stand.zaehler['coup-steckt'], 1);
  V.vor(3); V.welt.punkt('coup-aufzug-unten'); assert.match(V.welt.blatt.text, /außer Betrieb/); assert.equal(V.welt.stand.merk['entdecken-carmen']['coup-steckt'], 1, 'Carmen vergisst das nicht');
  // Blatt zugemacht: Man steckt noch, ein Tipp auf den Aufzug hilft; von selbst endet es nach zwölf Minuten
  const Z = welt({ team: ['viktor'], karte: 'personal', x: 21.5, y: 17.5 }); Z.punkt('coup-aufzug-unten', 'Trotzdem einsteigen'); Z.welt.zu(); Z.vor(0.2); Z.welt.punkt('coup-aufzug-unten'); assert.match(Z.welt.blatt.text, /steckt/); Z.welt.zu(); Z.vor(13); assert.ok(!K.aktivVon(Z.welt.stand, 'viktor').includes('coup-steckt'));
  // zu zweit kurbelt Viktor
  const Q = welt({ team: ['viktor', 'ramona'], karte: 'personal', x: 21.5, y: 17.5 }); Q.punkt('coup-aufzug-unten', /Viktor kurbelt/); Q.vor(1); assert.ok(Q.welt.kontext().orte.has('personal.direktion'));
  // pappsatt zählt auch
  const S = welt({ team: ['ramona'], karte: 'personal', x: 21.5, y: 17.5 }); S.welt.stelle({ werte: { satt: 100 } }); S.vor(1); S.welt.punkt('coup-aufzug-unten'); assert.match(S.welt.blatt.text, /pappsatt/); assert.ok(!S.kann(/hochfahren/));
});

test('Drei Fluchtwege: Hoftor, Wäschewagen, Lobbytür; der vorbereitete ist still', () => {
  for (const [weg, hinaus] of [['hof', T => T.auf('out', 67, 41)], ['waesche', T => { T.punkt('coup-wagenflucht', /rollen lassen/); T.nach(); }], ['lobby', T => T.auf('lobby-palace', 33, 20)]]) {
    const T = bereit({ flag: { 'coup-fluchtweg': weg } }); los(T); hinein(T); T.geh(63, 6); knack(T); nimm(T); T.welt.zu(); hinaus(T); T.vor(1); assert.equal(T.schritt(), 4, weg); assert.ok(!T.welt.jagd, `${weg}: still`);
  }
});

test('Beute und Nachspiel: Bändchen verschenken und verkaufen, falsche Verdächtige, neues Schloss', () => {
  const T = welt({ gib: { 'coup-goldband': 5, 'coup-plan': 1 }, flag: { 'coup-schritt': 4, 'coup-spur': 'moshe', 'coup-rolle-ablenkung': 'hildegard' } }); T.f()['coup-tag'] = T.welt.lage.tag;
  T.mit('familie-viktor', /Bändchen, für dich/); assert.equal(T.welt.stand.merk['familie-viktor']['coup-gold'], 1); assert.equal(T.hat('coup-goldband'), 4); assert.ok(T.welt.stand.ruf.familie > 0);
  T.mit('familie-moshe', /zu verkaufen/); assert.equal(T.e.sats, 9500);
  T.tag(1); T.welt.stelle({ zeit: '12:00' }); T.vor(1); T.welt.zu();
  assert.ok(T.welt.stand.buch.some(b => /sucht einen Dieb/.test(b.text))); T.mit('familie-viktor', /Wie lebt es sich/); assert.match(T.welt.blatt.text, /Statik/, 'am nächsten Tag erzählt er davon');
  T.mit('gaeste-rezeption', 'Was ist denn hier passiert?'); T.welt.zu(); T.welt.punkt('coup-aushang'); assert.match(T.welt.blatt.text, /lächelnden Herrn/); assert.match(T.welt.blatt.text, /über ein Kissen beschwert/, 'die Rolle taucht als Zeugenaussage auf');
  T.mit('familie-moshe', 'Man sucht Sie.'); T.mit('gaeste-rezeption', /bestimmt nicht/); assert.equal(T.f()['coup-spur'], 'direktor'); T.mit('familie-moshe', /entlastet/); assert.equal(T.e.sats, 9500 + 250 + 300);
  T.mit('familie-maita', 'Wo ist denn euer Gold?'); assert.match(T.welt.blatt.text, /Eingezogen/); T.mit('familie-maita', /1\.500 Sats/); assert.equal(T.hat('coup-goldband'), 2);
  const P = welt({ karte: 'personal', x: 64.5, y: 4.5, gib: { 'coup-schluessel': 1 }, flag: { 'coup-schritt': 4 } }); P.f()['coup-tag'] = P.welt.lage.tag; P.welt.punkt('coup-tresor'); assert.match(P.welt.blatt.text, /Neues Schloss/);
  const D = K.REG.dinge.get('coup-kassette'); assert.ok(D.tags.includes('diebesgut') && D.hehler > 6 * K.REG.dinge.get('coup-goldband').hehler);
});

test('Nach vier Tagen: die zweite Beute, am Tag, mit Auftrag, Kittel und Ananas; danach steht der Tresor offen', () => {
  const start = () => { const T = welt({ gib: { 'coup-plan': 1, dosenbier: 4, [KITTEL]: 2 }, flag: { 'coup-schritt': 4 }, rng: () => 0.01 }); T.f()['coup-tag'] = T.welt.lage.tag; T.tag(4); T.welt.stelle({ zeit: '10:00' }); T.vor(1); T.welt.zu(); return T; };
  let T = start(); assert.equal(T.schritt(), 5); assert.match(T.plan(), /Goldene Ananas/); T.sag('Offen: Wartungsauftrag'); assert.match(T.welt.blatt.text, /Rafa/);
  T.mit('entdecken-rafa', /Tresorwartung\? \(zwei/); T.mit('entdecken-carmen', /Ananas/); T.plan('Offen: Goldpapier', 'Hildegard fragen'); assert.deepEqual(['coup-auftrag', 'coup-ananas-echt', 'coup-goldpapier'].map(T.hat), [1, 1, 1]);
  T.welt.zu(); T.auf('personal', 63, 11); T.welt.stelle({ zeit: '10:00' }); assert.ok(!K.zugang('personal.direktion', T.welt.kontext()).ok, 'ohne Kittel an bleibt die Tür zu'); T.welt.tun({ wirkung: { trage: KITTEL } }); assert.ok(K.zugang('personal.direktion', T.welt.kontext()).ok); T.geh(63, 6);
  T.punkt('coup-tresor', /Tresorwartung/, /Notizblock/); T.vor(1); assert.equal(T.schritt(), 6); assert.equal(T.hat('coup-ananas'), 1); assert.equal(T.welt.stand.zaehler['coup-gelungen'], 1); assert.ok(!T.welt.jagd);
  T.welt.zu(); T.tag(3); T.vor(1); assert.equal(T.schritt(), 7); T.welt.zu(); T.welt.stelle({ zeit: '10:00', gib: { 'coup-schluessel': 1 } }); T.geh(63, 6); T.punkt('coup-tresor', 'Das Pausenbrot nehmen'); assert.equal(T.welt.stand.zaehler['coup-pausenbrot'], 1); T.welt.zu(); T.welt.punkt('coup-tresor'); assert.ok(!T.kann(/Pausenbrot nehmen/));
  // falsches Gewicht: Jagd am hellen Tag; gefasst = Ananas weg, neuer Anlauf möglich
  T = start(); T.welt.stelle({ gib: { 'coup-auftrag': 1, 'coup-ananas-echt': 1, 'coup-goldpapier': 1 } }); T.auf('personal', 63, 11); T.welt.stelle({ zeit: '10:00' }); T.welt.tun({ wirkung: { trage: KITTEL } }); T.geh(63, 6); T.punkt('coup-tresor', /Tresorwartung/, 'Einfach tauschen'); assert.ok(T.welt.jagd, 'die Waage heult'); T.renn(200_000);
  assert.ok(T.schritt() === 6 || (T.schritt() === 5 && !T.hat('coup-ananas') && T.hat('coup-goldpapier') === 1), 'entkommen oder neuer Anlauf');
});

test('Wache: Wer mit der Kassette in der Hand herumläuft, fällt der Security auf', () => {
  const R = K.REG.wachen.get('coup-wache-kassette'), T = welt({ gib: { 'coup-kassette': 1 } });
  assert.ok(!K.gilt(R.wenn, T.welt.kontext()), 'in der Tasche sieht sie keiner'); T.welt.tun({ wirkung: { trage: 'coup-kassette' } }); assert.ok(K.gilt(R.wenn, T.welt.kontext())); assert.equal(R.folge.jagd.grund, 'Der große Coup'); T.welt.tun({ wirkung: { nimm: { 'coup-kassette': 1 } } }); assert.ok(!K.gilt(R.wenn, T.welt.kontext()));
});

test('Spielstand: Mitten in der Nacht neu geladen, geht es weiter; Müll wird verworfen', () => {
  const T = bereit(); los(T); const N = JSON.parse(JSON.stringify(T.welt.stand.pakete.coup)); assert.deepEqual(clean(N), N);
  assert.deepEqual(clean({ nacht: { tag: 'x' }, wissen: [1, '<b>'] }), { wissen: [], nacht: null });
});
