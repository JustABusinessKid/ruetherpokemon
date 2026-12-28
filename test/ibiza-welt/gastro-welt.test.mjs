// Ibiza-Welt, Paket „gastro“: die Punkte 6, 8, 13, 14 und 20 durch die Laufzeit gespielt, jeweils mit den Folgen für später. Dazu ein
// Durchlauf über jede Figur, jede Stelle, jedes Gespräch und jede Aktivität des Pakets.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle, ereignisZeiten } from '../../js/ibiza/uhr.js';
import { spiel, spielstand, QUOTE } from '../../js/ibiza/gastro/xtra.js';
import { offen as schuld, inSats } from '../../js/ibiza/gastro/clubs.js';
import { testWelt, fakeG, ohneZufall, kleide } from './hilfe.mjs';
ohneZufall('weltlauf'); // gewöhnliche Tage: Stromausfall, Alarm und Streik prüft weltlauf selbst

const P = K.REG.pakete.get('gastro');
const frisch = (x = {}) => { stelle({ versatz: 0 }); return testWelt({ sats: 50_000, ...x }); };
const laufe = (T, sek, schritt = 100) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } };
const male = v => { const g = fakeG(); for (const e of ['boden', 'figuren', 'oben']) v.ebene.male(e, g, { x0: 0, y0: 0, x1: 224, y1: 224 }, 1000); v.ebene.schirm(g, 360, 640); };
const an = (T, z) => K.aktivVon(T.welt.stand).includes(z);
const waehle = (T, re) => { const i = T.welt.blatt.wahl.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `${re} steht nicht zur Wahl: ${T.welt.blatt.wahl.map(o => o.text).join(' | ')}`); assert.ok(!T.welt.blatt.wahl[i].aus, `${re}: ${T.welt.blatt.wahl[i].grund}`); T.welt.waehle(i); };
const bestelle = (T, id) => { T.welt.bestelle(id); assert.equal(T.welt.blatt?.art, 'warte', `${id}: ${T.e.gesagt.at(-1)}`); T.welt.takt(31_000); };
const album = (T, sid, id) => T.welt.stand.alben[sid]?.[id] != null;

// ---------- Punkt 6: La Sal ----------
test('Punkt 6, Schlange: füllt sich, die Gruppe stellt sich an, rückt vor, wird bedient und steht drinnen; danach ist sie leer', () => {
  const T = frisch(), v = T.view('out', 56, 50);
  T.welt.stelle({ zeit: '18:25', tag: 'mi' }); T.welt.takt(16);
  T.vor(4);
  const W = T.welt.figuren, Q = W.schlangen.get('gastro-la-sal'), wartend = () => W.figs.filter(f => F.stand(W, f, T.welt.lage, { n: 0 })?.e?.schlange === 'gastro-la-sal').length;
  T.welt.stelle({ zeit: '18:24', tag: 'mi' }); T.vor(1);
  const voll = wartend(); assert.ok(voll >= 3, `${voll} stehen an`);
  T.welt.punkt('gastro-schlange'); assert.equal(T.welt.blatt.art, 'akt'); T.welt.takt(100);
  assert.ok(T.welt.akt.vorne >= 2 && Q.slots.some(s => Math.hypot(s[0] - v.u.x, s[1] - v.u.y) < 0.1), 'die Gruppe steht in der Reihe');
  const e0 = T.e.versetzt.length;
  for (let i = 0; i < 60 && T.welt.akt; i++) { T.vor(1); T.welt.takt(100); }
  assert.ok(!T.welt.akt && T.e.versetzt.length === e0 + 1 && T.e.versetzt.at(-1).karte === 'la-sal', 'dran: die Gruppe steht im La Sal');
  assert.ok(an(T, 'gastro-frisch') && T.welt.stand.einmal['gastro-dran'] === T.welt.lage.tag);
  T.vor(40); assert.equal(wartend(), 0, 'die Schlange ist abgearbeitet');
});
test('Punkt 6, Vordrängeln und Vorbeigehen: Der Kellner merkt es sich (längere Wartezeit, Ruf), Hildegard auch, der Oberkellner spricht es an', () => {
  const T = frisch({ rng: () => 0.9 }); T.view('out', 56, 50);
  T.welt.stelle({ zeit: '18:24', tag: 'mi' }); T.vor(1);
  T.welt.punkt('gastro-schlange'); T.welt.takt(100);
  const vorher = K.warteMs(K.REG.karten.get('gastro-ls-tisch'), T.welt.kontext());
  T.welt.aktKnopf('vor'); T.welt.takt(16);
  assert.ok(an(T, 'gastro-gemerkt') && T.welt.stand.ruf.personal === -2 && T.welt.stand.merk['familie-hildegard'].vorgedraengelt === 1);
  assert.ok(K.warteMs(K.REG.karten.get('gastro-ls-tisch'), T.welt.kontext()) > vorher * 1.4, 'ab jetzt wartet man länger');
  T.welt.aktKnopf('ab');
  // ohne anzustehen in der ersten halben Stunde hinein
  const B = frisch(), vb = B.view('out', 56, 50); B.welt.stelle({ zeit: '07:05', tag: 'mi' }); B.welt.takt(16);
  assert.equal(B.welt.darfDurch('la-sal'), false, 'vor der Tür steht eine Schlange: erst wird gefragt'); B.welt.waehle(B.welt.blatt.wahl.findIndex(o => /Einfach durchgehen/.test(o.text))); B.welt.reiseAus(); vb.ebene.verlaesst(); B.view('la-sal', 30, 24); B.welt.takt(16);
  assert.ok(B.welt.stand.ruf.personal === -2 && B.e.gesagt.some(x => /an der Schlange vorbei/.test(x)));
  B.welt.takt(16); assert.match(B.welt.sprich('gastro-ober').text, /Sie kenne ich/, 'zweites Gespräch: er erinnert sich');
});
test('Punkt 6, Buffet: Teller holen (in der Hand), Stationen je Mahlzeit, am Tisch essen, satt, Fresskoma, Stempel; der Teller verlässt das Lokal nicht', () => {
  const T = frisch(), v = T.view('la-sal', 12, 12, 3);
  T.welt.stelle({ zeit: '08:00', tag: 'mi' }); T.welt.stand.einmal['gastro-dran'] = T.welt.lage.tag; T.welt.takt(16);
  assert.equal(T.welt.punkt('gastro-ls-warm-p#0'), null, 'ohne Teller keine Station');
  T.welt.punkt('gastro-ls-teller#0'); assert.equal(T.welt.stand.an.hand, 'gastro-teller'); male(v);
  assert.equal(T.welt.punkt('gastro-ls-warm-p#0').art, 'karte');
  const namen = T.welt.blatt.posten.map(p => p.id); assert.ok(namen.includes('gastro-ruehrei') && !namen.includes('gastro-schmorbraten'), 'morgens Rührei, kein Schmorbraten');
  T.welt.stelle({ werte: { satt: 50 } }); const satt = 50;
  for (const id of ['gastro-ruehrei', 'gastro-speck', 'gastro-bohnen', 'gastro-wuerstchen', 'gastro-ruehrei', 'gastro-ruehrei']) { bestelle(T, id); }
  assert.equal(T.welt.stand.pakete.gastro.teller.length, 5, 'fünf passen drauf, mehr nicht'); assert.ok(T.welt.stand.werte.satt < satt && T.welt.stand.werte.satt > satt - 8, 'vom Holen wird niemand satt');
  T.welt.zu();
  assert.match(T.welt.punkt('gastro-ls-tische#5').text, /Rührei, Speck/); waehle(T, /Hinsetzen/); 
  assert.equal(T.welt.pose.art, 'sitzt'); male(v);
  for (let i = 0; i < 8; i++) T.welt.takt(1000);
  const s = T.welt.stand;
  assert.ok(s.werte.satt > satt + 40 && !s.tasche['gastro-teller'] && !s.pakete.gastro.teller.length && album(T, 'gastro-buffet', 'gastro-pass-la-sal-frueh') && album(T, 'gastro-speisen', 'gastro-ruehrei'));
  T.welt.takt(16); assert.ok(an(T, 'pappsatt') && an(T, 'gastro-fresskoma') && an(T, 'gastro-grundlage') && v.st.speedMult < 0.6, 'fünf Sachen auf einmal: Fresskoma');
  assert.ok(s.heute.n['gastro-mahl'] === 1);
  // abends anderes am Grill, je Wochentag; in kurzer Hose kommt man nicht hinein
  assert.equal(K.karte('gastro-ls-grill', T.welt.kontext()).ok, true);
  T.welt.stelle({ zeit: '19:30', tag: 'mi' }); assert.equal(T.welt.darfDurch('la-sal'), false);
  T.welt.stelle({ gib: { 'gastro-leihhose': 1 } }); T.welt.benutze('gastro-leihhose'); assert.equal(T.welt.darfDurch('la-sal'), false, 'Christian allein reicht nicht'); kleide(T, 'gastro-leihhose'); assert.equal(T.welt.darfDurch('la-sal'), true);
  const grill = tag => { T.welt.stelle({ zeit: '19:30', tag, gib: { 'gastro-leihhose': 1 } }); kleide(T, 'gastro-leihhose'); return K.karte('gastro-ls-grill', T.welt.kontext()).posten.map(q => q.p.id); };
  assert.deepEqual(['mo', 'sa'].map(t => grill(t).join()), ['gastro-dorade', 'gastro-spanferkel']);
  assert.match(T.welt.sprich('gastro-ober').text, /Spanferkel/); T.welt.zu();
  // Teller mit hinausgenommen: Ein Kellner nimmt ihn ab
  T.welt.stelle({ zeit: '20:10', tag: 'mi', gib: { 'gastro-teller': 1 } }); K.trage(T.welt.stand, 'gastro-teller'); v.ebene.verlaesst();
  const kellner = 'gastro-kellner-salinas#0', vl = T.view('lobby-palace', 10, 20); T.welt.takt(16); laufe(T, 1);
  const p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, kellner), T.welt.lage); vl.u.x = p.x + 1; vl.u.y = p.y + 0.5;
  for (let i = 0; i < 80 && T.welt.stand.tasche['gastro-teller']; i++) { const q = F.stand(T.welt.figuren, F.figur(T.welt.figuren, kellner), T.welt.lage); vl.u.x = q.x + 1; vl.u.y = q.y + 0.5; laufe(T, 0.3); }
  assert.ok(!T.welt.stand.tasche['gastro-teller'] && T.welt.stand.heute.n['wache:gastro-tellerwache'] === 1, 'Teller weg');
});

// ---------- Punkt 7 und 19: an der Theke ----------
test('Punkt 7: am Tresen sitzen, Wirt, Trinkgeld macht schneller, ganze Karte gibt den Ersten am Tag aufs Haus, Folgen im nächsten Gespräch', () => {
  const T = frisch(), v = T.view('lobby-palace', 6, 31, 3); T.welt.stelle({ zeit: '14:00', tag: 'mi' }); T.welt.takt(16);
  assert.equal(T.welt.punkt('gastro-salinas-p').art, 'karte'); assert.equal(T.welt.pose.art, 'sitzt'); male(v);
  bestelle(T, 'gastro-schirmchen'); assert.ok(K.hat(T.welt.stand, 'gastro-schirmchen') && album(T, 'gastro-cocktails', 'gastro-schirmchen'));
  const w0 = K.warteMs(K.REG.karten.get('gastro-salinas'), T.welt.kontext()); for (let i = 0; i < 5; i++) T.welt.trinkgeld(100);
  T.welt.zu(); assert.ok(K.warteMs(K.REG.karten.get('gastro-salinas'), T.welt.kontext()) < w0, 'Trinkgeld beschleunigt');
  assert.equal(T.welt.sprich('gastro-ramon').wahl.find(o => /Geschichte/.test(o.text)).aus, true); waehle(T, /200 Sats/); T.welt.weiter();
  assert.equal(T.welt.sprich('gastro-ramon').wahl.find(o => /Geschichte/.test(o.text)).aus, false, 'nach dem Trinkgeld erzählt er'); T.welt.zu();
  T.welt.stand.alben['gastro-cocktails'] = Object.fromEntries(K.REG.karten.get('gastro-salinas').posten.map(p => [p.id, 1])); T.vor(1);
  assert.ok(T.welt.stand.flags['gastro-karte-salinas'] && album(T, 'gastro-hausrunde', 'gastro-runde-salinas'));
  const pegel = T.welt.stand.werte.pegel; assert.match(T.welt.sprich('gastro-ramon').text, /geht aufs Haus/); assert.ok(T.welt.stand.werte.pegel > pegel); T.welt.zu();
  assert.ok(!/aufs Haus/.test(T.welt.sprich('gastro-ramon').text), 'einmal am Tag');
});
test('Drinks greifen in Gespräche und Zugang ein: Mut hilft beim Vordrängeln, Rausch schließt die Kinderbar, Knoblauch das Wine, Koffein die Nacht', () => {
  const T = frisch(); T.view('out', 138, 76); T.welt.stelle({ zeit: '13:30', tag: 'mi', band: 'gold', gib: { 'gastro-leihhose': 1 } }); kleide(T, 'gastro-leihhose');
  const k = T.welt.kontext(), c0 = K.chance(K.REG.aktivitaeten.get('gastro-anstehen').vor.chance, k);
  K.serviere('gastro-bossa', 'gastro-erstereihe', k); T.welt.takt(16); assert.ok(an(T, 'gastro-mutig') && K.chance(K.REG.aktivitaeten.get('gastro-anstehen').vor.chance, k) > c0 + 0.15);
  assert.equal(K.karte('gastro-toni', k).ok, true); T.welt.stelle({ werte: { pegel: 70 } }); assert.match(K.karte('gastro-toni', T.welt.kontext()).grund, /Kinder/); assert.equal(K.karte('gastro-bossa', T.welt.kontext()).ok, true);
  T.welt.stelle({ werte: { pegel: 0 }, zeit: '20:00', tag: 'mi' }); assert.equal(K.karte('gastro-wine', T.welt.kontext()).ok, true);
  K.wirke({ zustand: { 'gastro-knoblauch': 60 } }, T.welt.kontext()); T.welt.takt(16); assert.match(K.karte('gastro-wine', T.welt.kontext()).grund, /Aioli/);
  T.welt.stelle({ zeit: '20:30' }); K.serviere('gastro-salinas', 'gastro-vicepresident', T.welt.kontext());
  T.welt.stelle({ werte: { 'gastro-koffein': 90 }, zeit: '23:00' }); T.welt.stelle({ zeit: '05:40' }); assert.ok(T.welt.stand.buch.some(e => /an die Decke gestarrt/.test(e.text)));
});

// ---------- Punkt 8: Xtra Time ----------
test('Punkt 8: Tore im Spiel. Bier fliegt, alle springen, der Bildschirm zeigt das Tor, man wird nass (und kommt so nicht ins La Sal); mit gutem Ruf feiert man mit', () => {
  for (const ruf of [0, 8, -9]) {
    const T = frisch(), v = T.view('xtra-time', 12, 8); T.welt.stelle({ zeit: '19:30', tag: 'mi' }); T.welt.stand.ruf.englaender = ruf; T.welt.takt(16);
    const schirm = () => K.REG.punkte.get('gastro-schirm').schirm.find(e => K.gilt(e.wenn, T.welt.kontext()));
    assert.equal(schirm().zeigt, 'bild');
    T.welt.stelle({ zeit: '19:59' }); T.vor(2); T.welt.takt(600); assert.equal(schirm().zeigt, 'fussball'); assert.ok(T.e.kulisse.rauschen.laut >= 0.8, 'Gegröle');
    const S = spiel(T.welt.lage.tag); assert.ok(S.tore.length >= 1 && S.heim !== S.gast); assert.match(schirm().text(T.welt.kontext()), /0:0/);
    T.welt.stelle({ ereignis: 'gastro-tor' }); const nass = T.welt.stand.werte.nass, laune = T.welt.stand.werte.laune; T.vor(1);
    assert.ok(T.welt.lage.ereignisse.includes('gastro-tor') && T.welt.effekte.some(e => e.art === 'fliegt' && e.was === 'krug') && T.welt.effekte.some(e => e.art === 'jubelt') && T.e.toene.includes('win'));
    assert.ok(/p-tor/.test(schirm().bild) && /TOR/.test(schirm().text(T.welt.kontext()))); assert.ok(T.e.gesagt.some(x => /TOOOR/.test(x)) && T.e.gesagt.some(x => new RegExp(S.heim).test(x)));
    T.welt.takt(600); assert.ok(T.e.kulisse.rauschen.laut === 1, 'es wird noch lauter'); male(v);
    const s = T.welt.stand; assert.ok(s.werte.nass > nass + (ruf > 5 ? 8 : 30) && an(T, 'gastro-bierdusche'));
    if (ruf === 8) assert.ok(s.ruf.englaender === 9 && s.werte.laune > laune + 8); if (ruf === 0) { assert.ok(an(T, 'nass')); assert.equal(T.welt.darfDurch('la-sal'), false, 'nass vom Bier'); } if (ruf < 0) assert.ok(T.e.gesagt.some(x => /gezielt/.test(x)));
    const fans = T.welt.figuren.figs.filter(f => f.def.id === 'gastro-fan').map(f => F.stand(T.welt.figuren, f, T.welt.lage)); assert.ok(fans.some(p => p?.e.als?.bewegt === 'jubelt'), 'die Kurve springt');
  }
});
test('Punkt 8: Programm der Woche, Tippzettel mit Gewinn und Verlust, Stammplatz nach drei Abenden, Pubquiz', () => {
  for (const [tag, e] of [['mo', 'gastro-darts'], ['di', 'gastro-spiel'], ['do', 'gastro-quiz'], ['sa', 'gastro-spiel']]) { const T = frisch(); T.welt.stelle({ zeit: '20:30', tag }); assert.ok(T.welt.lage.ereignisse.includes(e), `${tag}: ${e}`); assert.equal(!!spiel(T.welt.lage.tag), e === 'gastro-spiel'); }
  let gut = 0, schlecht = 0;
  for (const w of ['h', 'u', 'a']) {
    const T = frisch(); T.view('xtra-time', 3, 8); T.welt.stelle({ zeit: '19:00', tag: 'fr' }); T.welt.takt(16);
    assert.match(T.welt.punkt('gastro-tippbrett').text, /Heute um acht/); waehle(T, { h: /^Sieg .*Quote 2\)/, u: /Unentschieden/, a: /Quote 2,5/ }[w]);
    assert.ok(T.e.sats === 49_700 && K.hat(T.welt.stand, 'gastro-tippzettel')); T.welt.weiter(); assert.match(T.welt.punkt('gastro-tippbrett').text, /Dein Zettel/); T.welt.zu();
    const tag = T.welt.lage.tag, S = spielstand(tag); T.welt.stelle({ zeit: '21:44' }); T.vor(3);
    assert.ok(!K.hat(T.welt.stand, 'gastro-tippzettel') && T.welt.stand.pakete.gastro.tipp === null);
    if (S.sieger === w) { gut++; assert.equal(T.e.sats, 49_700 + 300 * QUOTE[w]); } else { schlecht++; assert.equal(T.e.sats, 49_700); }
    assert.ok(T.e.gesagt.some(x => x.includes(`${S.h}:${S.a}`)));
  }
  assert.deepEqual([gut, schlecht], [1, 2], 'genau ein Ausgang stimmt');
  const T = frisch(); T.view('xtra-time', 12, 8);
  for (const tag of ['mo', 'mi', 'fr']) { T.welt.stelle({ zeit: '20:10', tag }); T.vor(2); }
  assert.equal(T.welt.stand.zaehler['gastro-spielabend'], 3); assert.equal(T.welt.punkt('gastro-stammhocker'), null);
  assert.match(T.welt.sprich('gastro-mick').text, /Rüter/); T.welt.zu(); T.welt.takt(1100);
  assert.ok(an(T, 'gastro-stammgast')); const w = K.warteMs(K.REG.karten.get('gastro-xtra'), T.welt.kontext());
  assert.equal(T.welt.punkt('gastro-stammhocker').art, 'akt'); for (let i = 0; i < 8; i++) T.welt.takt(1000); assert.ok(T.welt.stand.einmal['gastro-stammbier'] === T.welt.lage.tag && w > 0);
  // Quiz: fünf richtige Antworten
  T.welt.stelle({ zeit: '20:30', tag: 'do' }); T.welt.takt(16); const dosen = K.hat(T.welt.stand, 'dosenbier');
  T.welt.sprich('gastro-mick'); waehle(T, /Teamname/); for (const r of [/^70 Prozent/, /^2019/, /PS3/, /^Butter/, /Viertel vor sechs/]) waehle(T, r);
  assert.match(T.welt.blatt.text, /Fünf von fünf/); assert.equal(K.hat(T.welt.stand, 'dosenbier'), dosen + 6); T.welt.weiter();
  assert.ok(!/Pubquiz/.test(T.welt.sprich('gastro-mick').text), 'einmal am Abend');
});
test('Punkt 8: Verhältnis zu den Engländern. Falsch jubeln macht nass, eine Runde versöhnt, danach grüßen sie anders', () => {
  const T = frisch({ rng: () => 0.95 }); T.view('xtra-time', 12, 8); T.welt.stelle({ zeit: '20:10', tag: 'mi', gib: { dosenbier: 3 } }); T.welt.takt(16);
  T.welt.sprich('gastro-fan#0'); waehle(T, /anderen jubeln/); assert.ok(T.welt.stand.ruf.englaender === -4 && T.welt.stand.werte.nass >= 60); T.welt.weiter();
  T.welt.sprich('gastro-fan#0'); waehle(T, /Runde/); T.welt.weiter(); assert.equal(T.welt.stand.ruf.englaender, 4);
  T.welt.stand.ruf.englaender = 12; assert.match(T.welt.sprich('gastro-fan#0').text, /einer von uns/); assert.ok(K.hat(T.welt.stand, 'dosenbier') >= 2);
});

// ---------- Punkt 13: First und Wine ----------
test('Punkt 13: nur Gold; Wege hinein (Bastelband, Bestechung, Weinlieferung); wer auffliegt, steht draußen und bleibt es für heute', () => {
  const T = frisch({ rng: () => 0.99 }), v = T.view('out', 153, 126); T.welt.stelle({ zeit: '19:30', tag: 'mi', gib: { 'gastro-leihhose': 1 } }); kleide(T, 'gastro-leihhose'); T.welt.takt(16);
  assert.equal(T.welt.darfDurch('first-wine'), false); assert.match(T.e.gesagt.at(-1), /blau/);
  T.welt.stelle({ band: 'gold' }); assert.equal(T.welt.darfDurch('first-wine'), true); T.welt.stelle({ tag: 'di', zeit: '19:30' }); assert.equal(T.welt.darfDurch('first-wine'), false, 'dienstags zu'); T.welt.stelle({ band: 'blau', tag: 'mi', zeit: '19:30' });
  T.welt.stelle({ gib: { 'gastro-leihhose': 1, 'gastro-bastelband': 1 } }); kleide(T, 'gastro-leihhose'); assert.equal(T.welt.darfDurch('first-wine'), true, 'das Bastelband hält aus zwei Metern');
  v.ebene.verlaesst(); const vi = T.view('first-wine', 5, 12); T.welt.takt(16);
  for (let i = 0; i < 200 && T.welt.blatt?.art !== 'rede'; i++) { const q = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'gastro-sommelier'), T.welt.lage); if (q) { vi.u.x = q.x + 1; vi.u.y = q.y + 0.4; } laufe(T, 0.3); }
  assert.match(T.welt.blatt.text, /Lupe/); waehle(T, /Limitierte/);
  assert.ok(!K.hat(T.welt.stand, 'gastro-bastelband') && T.e.versetzt.at(-1).karte === 'out' && T.welt.stand.ruf.personal <= -4);
  assert.equal(T.welt.darfDurch('first-wine'), false); assert.match(T.e.gesagt.at(-1), /bekannt/); T.welt.stelle({ band: 'gold' }); assert.equal(T.welt.darfDurch('first-wine'), false, 'heute hilft auch Gold nicht');
  T.welt.stelle({ zeit: '19:30', tag: 'do' }); kleide(T, 'gastro-leihhose'); assert.equal(T.welt.darfDurch('first-wine'), true, 'am nächsten Tag ist es vergessen');
  // Bestechung am Pult
  const B = frisch({ rng: () => 0.1 }); B.view('out', 153, 126); B.welt.stelle({ zeit: '19:30', tag: 'mi', gib: { 'gastro-leihhose': 1 } }); kleide(B, 'gastro-leihhose'); B.welt.takt(16);
  B.welt.punkt('gastro-first-pult'); waehle(B, /800 Sats/); assert.equal(B.e.sats, 49_200); assert.equal(B.welt.darfDurch('first-wine'), true); B.welt.weiter(); assert.match(B.welt.punkt('gastro-first-pult').text, /Heute ja/);
  // Lieferung: als Lieferant durch die Tür, abgestellt bleibt man drinnen
  const L = frisch(), vl = L.view('out', 164, 156); L.welt.stelle({ zeit: '19:30', tag: 'mi' }); L.welt.takt(16);
  L.welt.punkt('gastro-weinkiste'); waehle(L, /ins First tragen/); L.welt.takt(16); assert.ok(L.welt.akt && an(L, 'gastro-lieferant')); male(vl); assert.equal(L.welt.darfDurch('first-wine'), true, 'auch ohne Hose: Lieferanten fragt keiner');
  vl.ebene.verlaesst(); L.view('first-wine', 5, 26); L.welt.takt(100); L.welt.takt(100); assert.ok(!L.welt.akt && L.welt.stand.einmal['gastro-first-einlass'] === L.welt.lage.tag && L.welt.stand.ruf.personal === 5 && !an(L, 'gastro-lieferant'));
  assert.equal(K.karte('gastro-first', L.welt.kontext()).ok, false, 'an den Tisch aber nur mit Hose');
});

// ---------- Punkt 14: Strandclubs ----------
test('Punkt 14: Euro, alles auf dem Zettel, Rechnung mit Trinkgeld, Zechprellerei mit Wiedersehen, Abwasch, die große Flasche', () => {
  const T = frisch({ sats: 60_000, team: ['christian', 'viktor'], rng: () => 0.99 }), v = T.view('nassau', 12, 9, 2); T.welt.stelle({ zeit: '14:00', tag: 'mi' }); T.welt.takt(16);
  T.welt.punkt('gastro-nassau-t#0'); assert.equal(T.welt.blatt.wahl.find(o => /Rechnung/.test(o.text)).aus, true); waehle(T, /Getränkekarte/);
  assert.ok(T.welt.blatt.posten.every(p => p.euro > 0 && p.sats === 0 && p.rechnung > 0)); assert.equal(T.welt.pose.art, 'sitzt'); bestelle(T, 'gastro-liquiditaet'); assert.match(T.welt.blatt.text, /Christian/); T.welt.zu();
  assert.equal(schuld(T.welt.kontext(), 'nassau'), 24, 'der Drink 15 €, Gedeck 6 € und 15 % Service'); assert.equal(T.e.sats, 60_000, 'gezahlt wird erst mit der Rechnung');
  // gehen, ohne zu zahlen
  v.ebene.verlaesst(); T.view('out', 194, 176); T.vor(1); assert.equal(T.welt.stand.zaehler['gastro-zechprellerei'], undefined, 'der Strand davor gehört noch zum Club'); T.view('out', 170, 150); T.vor(1);
  assert.ok(T.e.gesagt.some(x => /ohne zu zahlen/.test(x)) && T.welt.stand.ruf.personal === -4 && T.welt.stand.zaehler['gastro-zechprellerei'] === 1); T.vor(2); assert.equal(T.welt.stand.zaehler['gastro-zechprellerei'], 1, 'nur einmal');
  const raus = JSON.parse(JSON.stringify(T.welt.stand)); assert.deepEqual(K.cleanStand(raus).pakete.gastro.zeche.nassau.prell, true, 'der Spielstand merkt es sich');
  // wieder hinein: der Geschäftsführer
  const v2 = T.view('nassau', 12, 9, 2); T.welt.takt(16);
  for (let i = 0; i < 200 && T.welt.blatt?.art !== 'rede'; i++) { const q = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'gastro-chef-nassau'), T.welt.lage); v2.u.x = q.x + 1; v2.u.y = q.y + 0.4; laufe(T, 0.3); }
  assert.match(T.welt.blatt.text, /Vom letzten Mal: 24 €/); waehle(T, /Natürlich/); const sats = T.e.sats; waehle(T, /Stimmt so/);
  assert.ok(T.e.sats === sats - inSats(24 * 1.25, T.welt.kontext()) && schuld(T.welt.kontext(), 'nassau') === 0 && K.hat(T.welt.stand, 'gastro-beleg') && T.welt.stand.ruf.personal > -4); T.welt.weiter();
  // Abwasch statt Zahlen
  K.serviere('gastro-nassau-kueche', 'gastro-trueffelpommes', T.welt.kontext()); assert.ok(schuld(T.welt.kontext(), 'nassau') > 0);
  T.welt.sprich('gastro-chef-nassau'); waehle(T, /Rechnung/); waehle(T, /Abspülen/); assert.equal(T.welt.akt.id, 'gastro-abwasch'); for (let i = 0; i < 10; i++) T.welt.takt(1000);
  assert.ok(schuld(T.welt.kontext(), 'nassau') === 0 && T.welt.stand.zaehler['gastro-abgespuelt'] === 1);
  // die teuerste Flasche: der ganze Club steht auf, man erinnert sich
  T.e.sats = 40_000; T.welt.stand.werte.pegel = 0; T.welt.takt(16); T.welt.oeffneKarte('gastro-nassau'); bestelle(T, 'gastro-grosseflasche'); T.welt.takt(16);
  assert.ok(T.e.sats === 40_000 && schuld(T.welt.kontext(), 'nassau') === Math.ceil(890 * 1.15 + 6) && an(T, 'gastro-spendabel') && T.welt.stand.flags['gastro-flasche']); assert.match(T.welt.blatt.text, /Trompete.*Christian/); T.welt.zu();
});
test('Punkt 14: Christian am Nachbartisch reicht (Figur der Familie), ohne ihn rechnet keiner', () => {
  const T = frisch({ team: ['ramona'] }); T.view('nassau', 12, 9); T.welt.stelle({ zeit: '14:00', tag: 'mi' });
  const ohne = T.welt.kontext(), mit = { ...T.welt.kontext(), nahe: () => ({ id: 'familie-christian' }), meld: [] };
  assert.ok(!/Christian/.test(K.serviere('gastro-nassau', 'gastro-mocktail', ohne).sagt)); assert.match(K.serviere('gastro-nassau', 'gastro-mocktail', mit).sagt, /Christian/);
});

// ---------- Punkt 20: Bestellrestaurants ----------
test('Punkt 20: Tisch reservieren (morgens immer, für morgen, bestechen, Schild umdrehen), Dresscode mit Leihhose, drei Gänge, Rechnung, Stempel', () => {
  const T = frisch({ rng: () => 0.99 }), v = T.view('dona-palazzo', 30, 36, 2); T.welt.stelle({ zeit: '19:00', tag: 'fr' }); T.welt.takt(16);
  assert.match(T.welt.punkt('gastro-la-dona-t#0').text, /[Rr]eserviert/); T.welt.zu(); assert.match(K.karte('gastro-la-dona', T.welt.kontext()).grund, /Ohne Tisch/);
  // Il Palazzo ist dicht: ohne lange Hose steht man wieder davor
  const [px, py] = K.stellen('dona-palazzo.il-palazzo-bar', 'tisch')[0]; T.welt.takt(16); v.u.x = px; v.u.y = py; T.welt.takt(16); assert.ok(Math.hypot(v.u.x - px, v.u.y - py) > 1, 'hinausgebeten'); assert.ok(T.e.gesagt.some(x => /langer Hose/.test(x)));
  T.welt.sprich('gastro-maitre'); waehle(T, /Hose für mich/); T.welt.weiter(); assert.ok(K.traegt(T.welt.stand, { tag: 'lange-hose' })); T.welt.sprich('gastro-maitre'); waehle(T, /Ein Schein/); T.welt.weiter(); assert.equal(T.e.sats, 49_500);
  v.u.x = px + 0.5; v.u.y = py + 1; T.welt.takt(16); T.welt.takt(16); T.welt.takt(1100);
  T.welt.punkt('gastro-il-palazzo-t#0'); waehle(T, /Die Karte/); assert.equal(T.welt.pose.art, 'sitzt'); male(v);
  assert.equal(T.welt.blatt.posten.find(p => p.id === 'gastro-limoncello').aus, true, 'Limoncello erst nach dem Hauptgang');
  T.welt.stand.werte.satt = 20; bestelle(T, 'gastro-burrata'); bestelle(T, 'gastro-carbonara'); assert.ok(album(T, 'gastro-buffet', 'gastro-pass-il-palazzo')); assert.ok(!an(T, 'gastro-menue'));
  bestelle(T, 'gastro-tiramisu'); T.welt.takt(16); assert.ok(an(T, 'gastro-menue') && T.welt.stand.werte.satt > 60 && T.welt.stand.heute.n['gastro-menue'] === 1); T.welt.zu();
  const ruf = T.welt.stand.ruf.personal || 0; T.welt.punkt('gastro-il-palazzo-t#0'); waehle(T, /Rechnung/); assert.match(T.welt.blatt.text, /Inklusive/); waehle(T, /300 Sats/); assert.equal(T.welt.stand.ruf.personal, ruf + 4); T.welt.weiter();
  assert.equal(T.welt.punkt('gastro-il-palazzo-t#0').wahl.find(o => /Rechnung/.test(o.text)).aus, true, 'einmal am Tag'); T.welt.zu();
  // Telefon am Morgen; Buchung für morgen gilt am nächsten Tag; die Leihhose ist weg
  v.ebene.verlaesst(); const [zx, zy] = K.stellen('wing-3000.zimmer-3102', 'sitz')[0]; T.view('wing-3000', zx, zy); T.welt.takt(16); T.welt.stelle({ zeit: '09:00', tag: 'sa' }); T.welt.takt(16); assert.ok(!K.hat(T.welt.stand, 'gastro-leihhose'));
  T.welt.punkt('gastro-telefon'); waehle(T, /La Doña für heute/); T.welt.weiter(); T.welt.punkt('gastro-telefon'); waehle(T, /Il Palazzo für morgen/); T.welt.weiter();
  assert.equal(T.welt.stand.einmal['gastro-tisch-la-dona'], T.welt.lage.tag); T.welt.stelle({ zeit: '19:00', tag: 'so' }); assert.ok(T.welt.stand.einmal['gastro-tisch-il-palazzo'] === T.welt.lage.tag && !T.welt.stand.flags['gastro-morgen-il-palazzo']); assert.notEqual(T.welt.stand.einmal['gastro-tisch-la-dona'], T.welt.lage.tag, 'der Tisch von gestern ist weg');
  // ab mittags sind an manchen Tagen alle Tische weg
  let voll = 0, frei = 0; for (let i = 0; i < 14; i++) { T.welt.stelle({ zeit: '13:00', tag: K.WT[i % 7] }); if (T.welt.punkt('gastro-telefon').wahl.find(o => /La Doña für heute/.test(o.text)).aus) voll++; else frei++; T.welt.zu(); } assert.ok(voll > 1 && frei > 1, `${voll} voll, ${frei} frei`);
});

// ---------- alles einmal anfassen ----------
test('Durchlauf: jede Figur zu jeder Zeit ihres Plans, jede Stelle, jede Option jedes Gesprächs, jede Aktivität, alle Bilder gezeichnet', () => {
  const T = frisch({ sats: 1e6, rng: () => 0.4 }); let gespraeche = 0;
  const erkunde = oeffne => { const b = oeffne(); if (!b || b.art !== 'rede') { T.welt.zu(); if (T.welt.akt) T.welt.aktKnopf('ab'); return 0; } assert.ok(b.text && !/undefined|NaN|\[object/.test(b.text), `${b.name}: „${b.text}“`); gespraeche++; const n = b.wahl.length; for (const o of b.wahl) assert.ok(typeof o.text === 'string' && !/undefined|NaN/.test(o.text)); T.welt.zu(); return n; };
  for (const f of P.figuren) for (const e of f.tag.filter(x => !x.weg)) for (const tag of ['mo', 'mi', 'so']) {
    T.welt.stelle({ zeit: K.hhmm(K.minuten(e.von) + 25), tag, wetter: 'schoen', werte: { pegel: 0, satt: 50 } });
    T.view(K.ORTE[(e.runde || [e.ort || 'la-sal-terrasse'])[0]].map, 5, 5); T.welt.takt(16);
    const id = f.n > 1 ? `${f.id}#0` : f.id, n = erkunde(() => T.welt.sprich(id));
    for (let i = 0; i < n; i++) { T.welt.stelle({ werte: { pegel: 0, satt: 50 } }); T.welt.sprich(id); T.welt.waehle(i); const b = T.welt.blatt; if (b?.text) assert.ok(!/undefined|NaN/.test(b.text), `${id}: ${b.text}`); T.welt.zu(); if (T.welt.akt) T.welt.aktKnopf('ab'); }
  }
  assert.ok(gespraeche > 60);
  const nieDa = [];
  for (const p of P.punkte) {
    let da = false;
    for (const l of [['13:30', 'mi'], ['20:10', 'mi'], ['19:10', 'so'], ['17:20', 'fr'], ['08:10', 'mi'], ['20:10', 'sa']]) {
      if (da) break;
      T.welt.stelle({ zeit: l[0], tag: l[1], wetter: 'schoen', werte: { pegel: 0, nass: 0 }, flag: { 'gastro-stammplatz': true } });
      const karte = p.karte || K.ORTE[p.ort === '@zimmer' ? 'wing-3000.zimmer-3102' : p.ort].map; T.view(karte, 5, 5);
      for (const mitTeller of [false, true]) {
        if (mitTeller) { K.gib(T.welt.stand, 'gastro-teller'); K.trage(T.welt.stand, 'gastro-teller'); } else K.nimm(T.welt.stand, 'gastro-teller');
        const id = p.jede ? `${p.id}#0` : p.id; if (p.wenn && !K.gilt(p.wenn, T.welt.kontext())) continue;
        const vorher = T.e.gesagt.length, b = T.welt.punkt(id); da = !!b || T.e.gesagt.length > vorher || !!T.welt.akt; const n = b?.art === 'rede' ? b.wahl.length : 0; T.welt.zu(); if (T.welt.akt) T.welt.aktKnopf('ab');
        for (let i = 0; i < n; i++) { T.welt.punkt(id); if (T.welt.blatt?.art === 'rede') T.welt.waehle(i); const t = T.welt.blatt?.text; assert.ok(!t || !/undefined|NaN/.test(t), `${id}: ${t}`); T.welt.zu(); if (T.welt.akt) T.welt.aktKnopf('ab'); }
      }
      male(T.view(karte, 5, 5));
    }
    if (!da) nieDa.push(p.id);
  }
  assert.deepEqual(nieDa, [], 'jede Stelle tut etwas');
  for (const [id, A] of Object.entries(P.aktivitaeten)) if (A.form === 'dauer') {
    const ort = A.ort || 'nassau'; T.welt.stelle({ zeit: { 'gastro-essen-sa-prunera': '09:00', 'gastro-essen-la-sal': '09:00', 'gastro-essen-terrasse': '09:00' }[id] || (/schauen/.test(id) ? '20:10' : '14:00'), tag: 'mi', werte: { pegel: 0, nass: 0 } });
    const O = K.ORTE[ort]; T.view(O.map, Math.floor((O.rect[0] + O.rect[2]) / 2), Math.floor((O.rect[1] + O.rect[3]) / 2)); T.welt.stand.pakete.gastro.teller = ['gastro-salat', 'gastro-melone']; T.welt.stand.pakete.gastro.zeche = { nassau: { posten: { 'gastro-wagyu': 1 }, extra: 9, ab: 0 } }; T.welt.takt(16);
    const n = T.welt.stand.zaehler[`akt:${id}`] || 0; T.welt.starteAkt(id); assert.ok(T.welt.akt, `${id}: ${T.e.gesagt.at(-1)}`); for (let i = 0; i < 12; i++) T.welt.takt(1000); assert.equal(T.welt.stand.zaehler[`akt:${id}`], n + 1, id);
  }
});
test('Ereignisse des Pakets finden statt und wirken (Piano, Happy Hour, Gitarre, Trommeln, Darts, Rennen, Boxen)', () => {
  for (const E of P.ereignisse) { const T = frisch(); T.view('out', 60, 60); T.welt.stelle({ ereignis: E.id }); T.vor(1); assert.ok(T.welt.lage.ereignisse.includes(E.id), E.id); assert.ok(T.e.gesagt.some(x => x.includes(E.text.slice(0, 20))), `${E.id} wird angesagt`);
    for (const d of E.darin || []) { assert.ok(Array.from({ length: 14 }, (_, i) => ereignisZeiten(K.REG.ereignisse.get(d.id), i)).flat().length, d.id); T.welt.stelle({ ereignis: d.id }); T.vor(1); assert.ok(T.welt.lage.ereignisse.includes(d.id), d.id); } }
});
test('Spielstand: Teller, Tippzettel und offene Rechnungen überstehen Laden und Müll', () => {
  const c = P.clean({ teller: ['gastro-ruehrei', 'quatsch', 7, ...Array(9).fill('gastro-salat')], tipp: { tag: 12.7, wahl: 'h', sats: 1e9 }, zeche: { nassau: { posten: { 'gastro-wagyu': 2.7, 'kaputt!': 3, 'gastro-sake': 'x' }, extra: 5.255, ab: -3, prell: 1, neu: 1 }, mars: { extra: 5 }, beachouse: { offen: 'x' } } });
  assert.deepEqual(c, { teller: ['gastro-ruehrei', ...Array(4).fill('gastro-salat')], tipp: { tag: 12, wahl: 'h', sats: 5000 }, zeche: { nassau: { posten: { 'gastro-wagyu': 2 }, extra: 5.26, ab: 0, prell: true, neu: true } } });
  assert.deepEqual(P.clean({ zeche: { nassau: { euro: 120, offen: 24.4, prell: true } } }).zeche, { nassau: { posten: {}, extra: 24.4, ab: 0, prell: true } }, 'alter Stand: Das Essen war schon bezahlt');
  // Über Nacht wird abgeräumt: Teller mit Inhalt, Eimer, Kokosnuss
  const T = frisch(); T.view('la-sal', 12, 12); T.welt.stelle({ zeit: '20:00', tag: 'mi', gib: { 'gastro-teller': 1, 'gastro-eimer': 1, 'gastro-kokosnuss': 1 } }); T.welt.stand.pakete.gastro.teller = ['gastro-salat'];
  K.trage(T.welt.stand, 'gastro-eimer'); T.welt.takt(16); assert.ok(an(T, 'gastro-eimertraeger'), 'der Eimer am Strohhalm');
  T.welt.stelle({ zeit: '06:00' }); assert.ok(!['gastro-teller', 'gastro-eimer', 'gastro-kokosnuss'].some(d => K.hat(T.welt.stand, d)) && !T.welt.stand.pakete.gastro.teller.length && !T.welt.stand.an.hand);
  assert.deepEqual(P.clean({ tipp: { tag: 'x', wahl: 'q' } }).tipp, null);
});
test('Notausgang: ein Bildschirm zeichnet das Programm-Bild (zeigt: bild), lädt es vor und streckt es auf das Maß der gemalten Fernseher (mass)', () => {
  const T = frisch(), geladen = [], gemalt = [], mass = [], view = T.view('xtra-time', 12, 8);
  view.ebene.verlaesst(); T.welt.stelle({ zeit: '13:00', tag: 'mi' });
  const v2 = { ...view, img: src => ({ src }), loadImg: src => geladen.push(src) }; v2.ebene = T.welt.betritt(v2.st, v2); T.welt.takt(16);
  const g = new Proxy({}, { get: (t, k) => (k === 'drawImage' ? (im, ...r) => gemalt.push([im.src, r[2], r[3]]) : k === 'scale' ? (...r) => mass.push(r) : k in t ? t[k] : () => {}), set: (t, k, x) => { t[k] = x; return true; } });
  v2.ebene.male('boden', g, { x0: 0, y0: 0, x1: 40, y1: 40 }, 0);
  assert.ok(geladen.includes('art/ibiza-welt/gastro/p-golf.png') && gemalt.filter(x => x[0].endsWith('p-golf.png') && x[1] === 22 && x[2] === 14).length === 8, 'acht Bildschirme, Golf am Mittag');
  assert.deepEqual(mass, Array(8).fill([0.75 * 32 / 26, 1.06 * 32 / 18]), 'genau so groß wie der gemalte Fernseher');
});
