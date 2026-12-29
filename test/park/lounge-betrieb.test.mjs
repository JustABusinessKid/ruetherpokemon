// Paket „lounge“: was nach der Ankunft in der Lounge zu tun ist, Rechnung, Rückweg, Nischen
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, fakeG } from './hilfe.mjs';
import { spiel, F } from './einzug-spiel.mjs';
import { park, setSimulation } from '../../js/park/simwelt.js';
import { schritt } from '../../js/park/einzug/schritt.js';
import bild from '../../js/park/lounge/bild.js';
import { aufSeite } from '../../js/park/leitstand/tafel.js';
import lounge from '../../js/park/lounge/index.js';

const los = (opt = {}, x = 9, y = 9) => { const T = testWelt(opt); T.view('park-lounge', x, y); T.welt.stand.flags['eigentuemer-umbenannt'] = true; T.vor(1); return T; };
const wahl = (T, m) => { const i = T.welt.blatt.wahl.findIndex(o => !o.aus && m.test(o.text)); assert.ok(i >= 0, `${m} fehlt in ${T.welt.blatt.wahl.map(o => o.text)}`); T.welt.waehle(i); };
const morgen = T => { const tag = T.welt.lage.tag; for (let i = 0; i < 80 && T.welt.lage.tag === tag; i++) { T.vor(20); T.welt.zu(); } T.vor(1); };

test('Rückweg: Uwe fährt vom Park in die Lounge, Detlef zurück; beide sind zu sehen', () => {
  const T = testWelt(); T.view('park', 280, 420); T.welt.stand.flags['eigentuemer-umbenannt'] = true; T.vor(1); assert.equal(F(T, 'lounge-uwe').karte, 'park');
  T.welt.sprich('lounge-uwe'); wahl(T, /Zur Lounge/); T.welt.takt(100); assert.equal(T.e.versetzt.at(-1).karte, 'park-lounge');
  T.view('park-lounge', 9, 10); T.vor(1); assert.equal(F(T, 'lounge-detlef').karte, 'park-lounge'); T.welt.sprich('lounge-detlef'); wahl(T, /Einsteigen/); T.welt.takt(100); assert.equal(T.e.versetzt.at(-1).karte, 'park');
});
test('Leitstand: Unter „Park und Tag“ geht die Lounge zu und wieder auf. Zu heißt: kein Bus, Uwe sagt es, in der Lounge bringt Detlef einen noch zurück; die Ankunft bleibt davon frei', () => {
  const T = testWelt(); T.view('park', 280, 420); T.welt.stand.flags['eigentuemer-umbenannt'] = true; T.vor(1);
  const schalte = () => { T.welt.zu(); T.welt.tun({ tafel: aufSeite('park') }); const m = [...T.welt.blatt.html.matchAll(/data-id="(\d+)"[^>]*>([^<]*)</g)].find(q => /^Lounge am Flughafen/.test(q[2])); T.welt.tafel(m[1]); const h = T.welt.blatt.html; T.welt.zu(); T.vor(1); T.vor(1); return h; };
  const bus = () => { const l = [], G = fakeG(); G.drawImage = im => l.push(im); const c = { karte: 'park', view: { x0: 280, y0: 410, x1: 295, y1: 425 }, TILE: 32, echt: 0, u: { x: 280, y: 422 }, s: T.welt.stand, v: { img: () => ({ width: 200, height: 90 }), loadImg() {} } }; bild.boden(G, c); return l.length + bild.licht(c).length; };
  assert.equal(bus(), 2); assert.match(schalte(), /Lounge am Flughafen: zu/); assert.equal(bus(), 0); assert.match(JSON.stringify(lounge.gehoert(T.welt.kontext())), /ist zu/);
  T.welt.sprich('lounge-uwe'); assert.match(T.welt.blatt.text, /Lounge ist zu/); assert.ok(!T.welt.blatt.wahl.some(o => /Zur Lounge/.test(o.text))); T.welt.zu();
  T.view('park-lounge', 9, 10); T.vor(1); for (const id of ['sommer', 'waage', 'bar', 'tasche']) assert.equal(F(T, `lounge-${id}`), null, id); T.welt.sprich('lounge-detlef'); assert.match(T.welt.blatt.text, /auf Ihre Anordnung/); wahl(T, /Einsteigen/); T.welt.takt(100); assert.equal(T.e.versetzt.at(-1).karte, 'park');
  T.view('park', 280, 420); T.vor(1); T.welt.sprich('lounge-uwe'); wahl(T, /wieder öffnen/); T.welt.zu(); T.vor(1); T.vor(1); assert.equal(bus(), 2); assert.ok(F(T, 'lounge-sommer')); assert.match(schalte(), /: zu/); assert.match(schalte(), /: offen/);
});
test('Rechnung: Kaffee ist frei, die Brezel kommt auf den Zettel, abgebucht wird erst bei Detlef', () => {
  const T = los({}, 10, 4), S = T.welt.stand; const nimm = id => { T.welt.oeffneKarte('lounge-bar'); T.welt.bestelle(id); for (let i = 0; i < 60 && T.welt.warte; i++) T.welt.takt(1000); T.welt.zu(); };
  nimm('lounge-kaffee'); assert.ok(!S.flags['lounge-rechnung']); nimm('lounge-brezel'); const n = S.flags['lounge-rechnung']; assert.ok(n > 1000); assert.equal(T.e.sats, 5000);
  nimm('lounge-lachs'); assert.ok(S.flags['lounge-rechnung'] > n); const alles = S.flags['lounge-rechnung']; T.e.sats = 50_000; T.welt.sprich('lounge-detlef'); assert.match(T.welt.blatt.text, /Zettel/); wahl(T, /Zettel zahlen/); assert.equal(T.e.sats, 50_000 - alles); assert.ok(!S.flags['lounge-rechnung']);
  S.flags['lounge-rechnung'] = 9000; T.e.sats = 400; T.welt.zu(); T.welt.sprich('lounge-detlef'); wahl(T, /Zettel zahlen, 400 von 9\.000 Sats/); assert.match(T.welt.blatt.text, /Bleiben 8\.600/); assert.doesNotMatch(T.welt.blatt.text, /Stimmt so|durch/); assert.equal(T.e.sats, 0); assert.equal(S.flags['lounge-rechnung'], 8600, 'der Rest bleibt stehen');
  T.welt.zu(); T.welt.sprich('lounge-detlef'); assert.ok(!T.welt.blatt.wahl.some(o => /Zettel zahlen/.test(o.text)), 'ohne Geld nichts zu zahlen'); T.welt.zu(); T.e.sats = 8600; T.welt.sprich('lounge-detlef'); wahl(T, /Zettel zahlen, 8\.600 Sats$/); assert.match(T.welt.blatt.text, /Stimmt so/); assert.ok(!S.flags['lounge-rechnung']);
});
test('Buchung nach der Ankunft: Die Gruppe steht am nächsten Tag am Tor, die Leitung kennt den Tag; einmal am Tag', () => {
  const T = los(); T.welt.sprich('lounge-sommer'); wahl(T, /Kirchenchor/); T.welt.zu();
  const saison = () => park(T.welt.kontext()).lies('leitung').saison; assert.notEqual(saison(), 'event');
  T.welt.sprich('lounge-sommer'); assert.ok(!T.welt.blatt.wahl.some(o => /Kirchenchor/.test(o.text) && !o.aus)); wahl(T, /Wer kommt morgen/); assert.match(T.welt.blatt.text, /Kirchenchor/); T.welt.zu();
  assert.equal(F(T, 'lounge-gruppe-1'), null); morgen(T); T.welt.stelle({ zeit: '10:30' }); T.vor(1); T.vor(1); assert.equal(saison(), 'event'); assert.equal(F(T, 'lounge-gruppe-1')?.karte, 'park'); T.welt.stelle({ zeit: '16:00' }); T.vor(1); T.vor(1); assert.equal(F(T, 'lounge-gruppe-1'), null);
  const k0 = park(T.welt.kontext()).lies('leitung').kontingent.premium.plaetze; T.welt.sprich('lounge-sommer'); wahl(T, /Premium Day/); assert.equal(park(T.welt.kontext()).lies('leitung').kontingent.premium.plaetze, k0 + 50);
});
test('Schicht am Schalter: drei Gäste, Trinkgeld, einmal am Tag, morgen andere', () => {
  const T = los(), S = T.welt.stand, dran = () => { const l = []; T.welt.sprich('lounge-waage'); wahl(T, /Schicht/); for (let i = 0; i < 3; i++) { l.push(T.welt.blatt.text.split('Gast ')[1]); T.welt.waehle(i % 2); } wahl(T, /Gern/); T.welt.zu(); return l; };
  const n = T.e.sats, a = dran(); assert.equal(T.e.sats, n + 600); assert.equal(new Set(a).size, 3); T.welt.sprich('lounge-waage'); assert.ok(!T.welt.blatt.wahl.some(o => /Schicht/.test(o.text) && !o.aus)); T.welt.zu();
  const tage = new Set([a.join()]); for (let i = 0; i < 4; i++) { morgen(T); tage.add(dran().join()); } assert.ok(tage.size > 1); assert.equal(S.zaehler['lounge-schichten'], 5);
});
test('Nischen: vor der Übergabe null Gäste, danach die Zahlen der Simulation; ohne Simulation auch; alle vier geben die Schneekugel', () => {
  const s = spiel(); assert.ok(s.bis(q => schritt(q.k()) === 4, [/^Weiter:/])); assert.equal(s.T.welt.stand.tasche['lounge-kugel'], 1); assert.ok(s.texte.some(t => /Gäste heute: 0/.test(t))); assert.ok(!s.texte.some(t => /Gerade sind/.test(t)));
  const T = los(); T.welt.stelle({ zeit: '14:00' }); T.vor(1); T.welt.punkt('lounge-nische-hafen'); assert.match(T.welt.blatt.text, /Gerade sind [\d.]+ Leute dort/); wahl(T, /Ausprobieren/); assert.equal(Object.keys(T.welt.stand.alben['lounge-welten']).length, 1);
  setSimulation(null); try { const O = los(); O.welt.punkt('lounge-nische-polar'); assert.match(O.welt.blatt.text, /Flug über die Arktis/); O.welt.zu(); O.welt.sprich('lounge-sommer'); wahl(O, /Premium/); O.welt.zu(); O.welt.punkt('lounge-modell'); assert.ok(O.welt.blatt.text); } finally { setSimulation(); }
});
test('Übergepäck: anziehen, aufessen oder zahlen, jedes Mal geht es weiter; nur Zahlen kostet', () => {
  for (const [m, wo] of [[/Umpacken/, 'angezogen'], [/Stullen aufessen/, 'gegessen'], [/Übergepäck zahlen/, 'gezahlt']]) { const s = spiel(); assert.ok(s.bis(q => schritt(q.k()) === 6, [m, ...(wo === 'gegessen' ? [/Was ist da drin/] : [])])); assert.equal(s.flags()['lounge-gepaeck'], wo); assert.equal(!!s.flags()['lounge-rechnung'], wo === 'gezahlt'); assert.equal(s.T.welt.stand.tasche['lounge-bordkarte'], 1); }
});
test('Bildschicht: Der Bus steht im Park, verdeckt, wer hinter ihm steht, und liegt unter dem, der davor steht; Lämpchen in der Lounge', () => {
  let n = []; const G = fakeG(); G.drawImage = () => n.push('bus'); G.fillRect = () => n.push('r');
  const c = (karte, y, mit = true) => ({ karte, echt: 5000, view: { x0: 270, y0: 405, x1: 300, y1: 430 }, u: { x: 288, y }, v: mit ? { img: () => ({ width: 128, height: 64 }), loadImg() {} } : null });
  const male = (was, x) => { n = []; bild[was](G, x); return n.includes('bus'); };
  assert.ok(male('boden', c('park', 422))); assert.ok(!male('kronen', c('park', 422))); assert.ok(male('kronen', c('park', 418))); assert.ok(!male('boden', c('park', 418))); assert.doesNotThrow(() => male('boden', c('park', 422, false)));
  assert.doesNotThrow(() => { bild.takt(c('park-lounge', 5)); male('boden', c('park-lounge', 5)); });
});
test('„Heute“: Die Lounge nennt, was für morgen offen ist, was gebucht ist und wann die Gruppe da ist; bei der Ankunft schweigt sie', () => {
  const T = los(), hoert = () => lounge.gehoert(T.welt.kontext()); assert.match(hoert()[0].text, /noch keine Reisegruppe/); assert.equal(hoert()[0].ort, 'park-lounge.buchung'); T.welt.stand.flags['einzug-schritt'] = 1; assert.deepEqual(hoert(), []); delete T.welt.stand.flags['einzug-schritt'];
  T.welt.sprich('lounge-sommer'); wahl(T, /Kirchenchor/); T.welt.zu(); assert.match(hoert()[0].text, /^Morgen ab halb zehn.*Kirchenchor/); morgen(T); T.view('park', 280, 420); T.welt.stelle({ zeit: '10:30' }); T.vor(1); assert.match(hoert()[0].text, /bis 14 Uhr.*Kirchenchor/); T.welt.stelle({ zeit: '15:00' }); T.vor(1); assert.match(hoert()[0].text, /Uwes Bus/); assert.ok(!hoert()[0].ort);
});
