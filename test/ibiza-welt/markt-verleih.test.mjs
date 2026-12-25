// Ibiza-Welt, Paket „markt“: Liegen-Verleih, Dave, Razzia, Kassenbuch und der ganze Weg an einem Stück, durch die Laufzeit gespielt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { wirke } from '../../js/ibiza/index.js';
import { stand, tuch, vermiete, V, RABATT, grenze } from '../../js/ibiza/markt/verleih.js';
import { schritt } from '../../js/ibiza/markt/buch.js';
import { BEUTE } from '../../js/ibiza/markt/beute.js';
import { heissWare, preis, verkaufe } from '../../js/ibiza/markt/handel.js';
import { RAZZIA } from '../../js/ibiza/markt/razzia.js';
import { spiel } from './markt-hilfe.mjs';

const K = i => `markt-kunde-${i}`, nah = (a, b, r = 1.2) => a && Math.hypot(a.x - b.x, a.y - b.y) < r;
const verleih = (x = {}) => { const S = spiel({ zeit: '08:00', ...x }); S.T.welt.stelle({ gib: { 'markt-tuchberg': 1 } }); S.auslegen(); return S; };
const buch = S => { S.zu(); S.T.welt.benutze('markt-kassenbuch'); return S.T.welt.blatt; };

test('Verleih: zehn Handtücher auf zehn Liegen, Kunden stehen ab zehn an, liegen auf ihrer Liege, wollen etwas, zahlen, abends Kasse', () => {
  const S = verleih(); assert.ok(S.T.welt.lage.ereignisse.includes(V)); assert.equal(stand(S.k()).frei.length, 10);
  const liegen = Array.from({ length: 10 }, (_, i) => S.T.welt.figuren.figs.find(f => f.id === K(i)).plan.find(e => e.platz === 'liege'));
  assert.equal(new Set(liegen.map(e => `${e.x},${e.y}`)).size, 10, 'zehn verschiedene Liegen'); assert.ok(liegen.every(e => e.karte === 'out'));
  assert.equal(S.wo(K(0)), null, 'vor zehn kommt keiner'); S.bis('10:01'); S.vor(2); assert.ok(nah(S.wo(K(0)), { x: 37.5, y: 100.5 }, 2), 'steht an der Tafel');
  S.sprich(K(0)); S.waehle(/^30 je Stunde/); S.vor(10); assert.ok(nah(S.wo(K(0)), liegen[0]), 'liegt auf genau seiner Liege'); assert.equal(stand(S.k()).belegt.length, 1);
  S.vor(10); assert.match(S.gesagt, /winkt/); assert.match(schritt(S.k())[0], /Liege 1/); S.sprich(K(0)); assert.match(S.blatt.text, /Schatten/); assert.match(S.opt(/Sonnenschirm/).grund, /steht einer unbenutzt/); S.waehle(/Schirm von nebenan/); assert.equal(S.p.miete.lage[0].ok, 1);
  assert.equal(S.T.e.sats, 1000, 'gezahlt wird beim Aufstehen'); S.bis('12:10'); assert.equal(S.p.miete.kasse, 69, 'zwei Stunden zu 30, mit Trinkgeld');
  S.bis('18:01'); S.vor(1); S.geh(38, 99); assert.match(S.punkt('markt-tafel').text, /69 Sats/); S.waehle(/Kasse machen/); assert.equal(S.T.e.sats, 1069); assert.equal(S.p.heute, 69);
  assert.equal(S.T.e.gesendet.length, 0, 'nichts davon geht online hinaus'); assert.ok(!Object.keys(S.s.eigen).some(id => id.startsWith('markt-miete')), 'Mieten räumen sich auf');
});

test('Verleih: Beschwerden kosten, zu teuer schreckt ab, der Poolboy räumt freie Handtücher, Trinkgeld hält ihn ab, Regen beendet alles', () => {
  const S = verleih(); S.bis('10:01'); S.vor(1); S.sprich(K(0)); S.waehle(/^30 je/); S.vor(80); assert.ok(S.p.miete.klagen === 1 && S.p.miete.lage[0].ok === -1 && /beschwert/.test(S.gesagt));
  S.geh(38, 99); S.punkt('markt-tafel'); S.waehle(/Preis: 45/); S.sprich(K(1)); assert.match(S.waehle(/^45 je/).text, /überlege/); assert.match(S.sprich(K(1)).text, /überlege noch/); S.waehle(/Und für 35/); assert.equal(S.p.miete.lage[1].sats, 105);
  S.bis('11:31'); S.vor(1); assert.equal(stand(S.k()).weg.length, 1, 'Runde um halb zwölf'); assert.ok(S.s.flags['liegen-abgabe'] >= 1, 'liegt wieder an der Ausgabe');
  S.T.welt.stelle({ gib: { handtuch: 1 } }); S.punkt('markt-tafel'); S.waehle(/nachlegen/); assert.equal(stand(S.k()).weg.length, 0);
  S.sprich('gaeste-poolboy'); S.waehle(/gelben Handtücher/); S.bis('13:01'); S.vor(1); assert.equal(stand(S.k()).weg.length, 0, 'er ist heute farbenblind');
  S.T.welt.stelle({ wetter: 'regen' }); S.vor(2); assert.ok(!S.T.welt.lage.ereignisse.includes(V) && S.p.miete.kasse > 0 && /Regen/.test(S.gesagt));
});

test('Dave: Tagesablauf, unterbietet und zieht wartende Kunden ab, die man zurückholen kann', () => {
  const S = verleih(); S.geh(66, 100); S.bis('10:00'); assert.ok(nah(S.wo('markt-dave'), { x: 67.5, y: 102.5 })); S.bis('13:10'); assert.ok(!nah(S.wo('markt-dave'), { x: 67.5, y: 102.5 }, 5), 'Mittagspause');
  S.bis('15:00'); S.vor(4); assert.ok(S.T.welt.lage.ereignisse.includes(RABATT)); const w = [0, 1, 2, 3, 4].map(K); assert.ok(w.every(id => { const p = S.wo(id); return p && p.y > 100 && p.x > 50; }), 'sie stehen bei Dave');
  assert.match(S.sprich(K(1)).text, /nur 15/); S.waehle(/Bei mir 10/); assert.ok(stand(S.k()).belegt.includes(1)); S.bis('15:50'); S.vor(1); assert.ok(!stand(S.k()).wartet.includes(3) && stand(S.k()).wartet.includes(2), 'ein Teil bleibt bei ihm hängen');
});

test('Dave: Bier, Partner, Krieg, Frieden, ausbooten, verpfeifen; hält über Tage und steht an seinem Stand', () => {
  const S = spiel({ x: 66, y: 100, zeit: '10:00' }), g0 = grenze(S.k(), 0); S.T.welt.stelle({ gib: { dosenbier: 3 } });
  assert.match(S.sprich('markt-dave') && S.opt(/zusammen/).grund, /Dosenbier/); S.waehle(/Dosenbier für Dave/); S.sprich('markt-dave'); S.waehle(/zusammen/); assert.equal(S.p.dave.st, 'partner'); assert.ok(S.punkt('markt-stand-partner') && !S.punkt('markt-stand-neutral')); assert.ok(grenze(S.k(), 0) > g0, 'bringt Leute, die mehr zahlen');
  S.morgen('19:00'); assert.equal(S.p.dave.st, 'partner', 'am nächsten Tag noch'); S.p.miete.kasse = 100; S.geh(38, 99); S.punkt('markt-tafel'); S.waehle(/Kasse machen/); assert.equal(S.T.e.sats, 1070, '30 Prozent für Dave');
  S.morgen('10:00'); S.geh(66, 100); S.sprich('markt-dave'); S.waehle(/Schluss/); assert.match(S.punkt('markt-stand-krieg').text, /CHEAPER/); S.sprich('markt-dave'); S.waehle(/Frieden/); assert.equal(S.p.dave.st, 'neutral');
  assert.match(S.punkt('markt-stand-neutral') && S.opt(/abschrauben/).grund, /Zwischen 13 und 14/); S.bis('13:15'); S.punkt('markt-stand-neutral'); S.waehle(/abschrauben/); assert.ok(S.s.tasche['markt-daves-schild'] === 1 && S.p.dave.st === 'krieg');
  S.bis('14:10'); S.sprich('markt-dave'); S.waehle(/altes Schild/); assert.ok(S.p.dave.st === 'neutral' && !S.s.tasche['markt-daves-schild']);
  S.p.dave.siege = 2; S.T.e.sats = 900; S.sprich('markt-dave'); S.waehle(/übernehme/); S.vor(2); assert.ok(S.wo('markt-dave') === null && /holiday/.test(S.punkt('markt-stand-weg').text) && S.T.e.sats === 600);
  for (let i = 0; i < 3; i++) { S.morgen('10:00'); assert.equal(S.wo('markt-dave'), null, `Tag ${i + 1}`); } S.morgen('10:00'); assert.ok(S.p.dave.st === 'neutral' && S.wo('markt-dave'), 'nach vier Tagen zurück');
  S.p.gesamt = 10; S.sprich('gaeste-security'); S.waehle(/vermietet Liegen/); S.vor(2); assert.ok(S.wo('markt-dave') === null && S.s.ruf.englaender < 0); S.morgen(); S.morgen('10:00'); assert.equal(S.p.dave.st, 'krieg', 'er weiß, wer es war');
});

test('Dave im Krieg verpfeift einen: Die Razzia kommt noch am selben Tag', () => {
  const S = verleih(); S.p.dave.st = 'krieg'; for (const z of ['11:00', '12:30', '14:00', '15:40']) { S.bis(z); S.vor(1); } assert.ok(S.p.dave.pfiff === 1 && S.p.razzia.um > 0 && /Dave telefoniert/.test(S.gesagt));
});

const geplant = (o = {}) => { const S = spiel({ zeit: '10:00', x: 49, y: 119, ...o }); S.p.razzia = { tag: S.T.welt.lage.tag, um: 640, warn: 0, da: 0, pause: 0 }; S.T.welt.stelle({ gib: { 'markt-klingel': 1, 'markt-kassenbuch': 1 } }); return S; };
const kontrolle = S => { S.bis('10:39'); S.vor(3); assert.ok(S.T.welt.lage.ereignisse.includes(RAZZIA)); for (let i = 0; i < 1500 && !S.T.welt.blatt; i++) { const q = S.wo('markt-kontrolle#0'); if (q?.karte === 'out') { S.T.v.u.x = q.x + 1; S.T.v.u.y = q.y; } S.T.e.t += 250; S.T.welt.takt(250); } assert.match(S.T.welt.blatt?.text || '', /Routine/, 'die Kontrolle spricht einen an'); };
test('Razzia: Der Golfwagen warnt vorher, die Ware ist in der Kiste, die Tafel umgedreht: nichts verloren', () => {
  const S = geplant({ zeit: '09:00' }); S.T.welt.stelle({ gib: { 'markt-tuchberg': 1 } }); S.auslegen(); assert.equal(S.punkt('markt-streife'), null); S.bis('10:20'); S.vor(1);
  assert.match(S.punkt('markt-streife').text, /10:40/); assert.match(schritt(S.k())[0], /Kontrolle um 10:40/); S.punkt('markt-tafel'); S.waehle(/umdrehen/); S.p.miete.kasse = 100; S.geh(49, 123); S.punkt('markt-kiste'); S.waehle(/verstecken/); assert.equal(heissWare(S.k()).length, 0);
  S.geh(49, 119); kontrolle(S); S.waehle(/Taschen öffnen/); assert.ok(S.p.miete.kasse === 100 && S.p.kiste['markt-klingel'] === 1 && S.T.e.sats === 1000, 'nichts gefunden'); assert.match(S.gesagt, /Familientreffen/);
});
test('Razzia: Ware in der Tasche kostet; schmieren, weglaufen und Festnahme sind echte Wege', () => {
  let S = geplant(); kontrolle(S); S.waehle(/Taschen öffnen/); assert.ok(!S.s.tasche['markt-klingel'] && S.T.e.sats < 1000 && S.p.buch.some(b => /beschlagnahmt/.test(b.text)));
  S = geplant(); kontrolle(S); S.waehle(/Klemmbrett/); assert.ok(S.s.tasche['markt-klingel'] === 1 && S.T.e.sats === 850);
  S = geplant(); kontrolle(S); S.waehle(/Weglaufen/); S.zu(); S.T.e.t += 500; S.T.welt.takt(500); assert.ok(S.T.welt.jagd, 'die Jagd läuft');
  S = geplant({ rng: () => 0.99 }); kontrolle(S); S.waehle(/Klemmbrett/); assert.ok(!S.s.tasche['markt-klingel'] && S.s.heute.n.gefasst >= 1, 'Bestechung schlägt fehl: Festnahme');
});
test('Razzia wird häufiger, je genauer das Haus hinsieht; ohne Geschäft kommt keine', async () => {
  const Z = await import('../../js/ibiza/markt/razzia.js'), S = spiel(), k = S.k(), n = (hitze, gesamt = 100) => { let z = 0; for (let t = 1; t <= 300; t++) { k.l = { ...k.l, tag: t, min: 331 }; Object.assign(S.p, { hitze, gesamt }); Z.neuerTag(k); if (S.p.razzia.um) z++; } return z; };
  const a = n(0), b = n(60); assert.ok(n(100, 0) === 0 && a > 10 && a < 60 && b > a * 3, `${a} und ${b} von 300 Tagen`);
});

test('Der ganze Weg: nur nach dem Kassenbuch gespielt, vom ersten Aschenbecher über Verleih und Verkauf bis zum Goldbändchen', () => {
  const S = spiel({ x: 56, y: 115, zeit: '07:00' }); S.punkt('markt-tuchberg'); S.waehle(/einstecken$/); S.zu();
  assert.match(buch(S).text, /Als Nächstes: Verkaufen\./); S.waehle(/Lager/); assert.match(S.blatt.text, /Handtuchberg/); S.waehle(/Zurück/); S.waehle(/Weg zeigen/); assert.ok(S.s.flags['ziel-ort']); S.zu();
  S.auslegen(); S.bis('10:01'); for (const z of ['10:12', '10:42', '11:22', '11:48']) { S.bis(z); for (const i of stand(S.k()).wartet) if (tuch(S.k(), i)) { S.sprich(K(i)); S.waehle(/^30 je|^Und für 20/); } }
  assert.match(buch(S).text, /winkt|wartet|warten/); S.waehle(/Mieten und Dave/); assert.match(S.blatt.text, /Liege \d+ bis/); S.zu(); S.bis('18:01'); S.vor(1); assert.match(schritt(S.k())[0], /Kasse machen/);
  S.geh(38, 99); S.punkt('markt-tafel'); S.waehle(/Kasse machen/); assert.ok(S.T.e.sats > 1100); S.geh(66, 96); S.punkt('markt-sonnenschirm'); S.waehle(/einstecken$/); assert.match(schritt(S.k())[0], /Verkaufen/);
  S.geh(49, 123); S.punkt('markt-kiste'); S.waehle(/Etwas verkaufen/); S.waehle(/Sonnenschirm/); S.waehle(/Abgemacht/); S.waehle(/Danke/); buch(S); S.waehle(/Letzte Buchungen/); assert.match(S.blatt.text, /Sonnenschirm verkauft \(\+\d+\).*Kasse vom Liegen-Verleih/); assert.ok(S.p.heute > 200);
  S.geh(8, 16, 'la-sal'); S.punkt('markt-folie'); S.waehle(/Taler/); assert.match(schritt(S.k())[0], /Mini-Club/); const stein = JSON.stringify(S.s); assert.deepEqual(JSON.parse(stein).pakete.markt, S.p, 'der Stand übersteht das Speichern');
});

test('Größenordnung: Ein ganzer Tag bringt höchstens so viel wie ein paar Missionen, auch wenn einer überall zugleich ist', () => {
  const S = spiel({ x: 120, y: 60, zeit: '09:30' }); wirke({ loese: { [V]: 510 } }, S.k()); S.vor(1); // ohne Wege: jeder Kunde sofort zum Höchstpreis, jeder Wunsch erfüllt
  while (S.min < 1081) { S.T.vor(1); const k = S.k(), s = stand(k); for (const i of s.wartet) if (tuch(k, i)) vermiete(k, i, grenze(k, i) + 15); for (const i of s.will) S.p.miete.lage[i].ok = 1; assert.ok(Object.keys(S.s.eigen).length <= 14); }
  const liegen = S.p.miete.kasse, k = S.k(); let beute = 0; k.l = { ...k.l, ereignisse: [], gestern: [] };
  for (const B of [...BEUTE].sort((a, b) => preis(k, b.ding) - preis(k, a.ding))) { k.s.tasche[B.ding] = 1; beute += verkaufe(k, B.ding); }
  assert.ok(liegen > 1200 && liegen < 2600, `Liegen ${liegen}`); assert.ok(beute > 1000 && beute < 2200, `Beute ${beute}`); console.log(`# Obergrenze: Liegen ${liegen}, alle zwanzig Dinge ${beute}`);
});
