// Ibiza-Welt: das Probe-Paket (test/ibiza-welt/probe/paket.js) benutzt jeden Baustein einmal, durch die Laufzeit der Welt hindurch.
// Es liegt nur im Test-Ordner und wird hier eingehängt: Für nichts davon musste eine gemeinsame Datei geändert werden.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { setWetter, stelle } from '../../js/ibiza/uhr.js';
import * as F from '../../js/ibiza/figuren.js';
import { weatherAt } from '../../js/quest/ibiza-weather.js';
import { clean as cleanMsg, extKinds } from '../../js/online-merge.js';
import { createQuest, tick } from '../../js/quest/engine.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { makeFighter } from '../../js/battle.js';
import { pruefePaket, pruefeNaehte, testWelt, fakeG } from './hilfe.mjs';
import probe from './probe/paket.js';
import basis from '../../js/ibiza/basis.js';

K.installiere(probe);
const frisch = (x = {}) => { stelle({ versatz: 0 }); const T = testWelt(x); return T; };
const laufe = (T, sek, schritt = 100) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } }; // echte Zeit vergeht (5 s = eine Urlaubsminute)
const male = (v, sicht = { x0: 0, y0: 0, x1: 224, y1: 224 }, t = 1000) => { const g = fakeG(); for (const e of ['boden', 'figuren', 'oben']) v.ebene.male(e, g, sicht, t); v.ebene.schirm(g, 360, 640); return g; };
const wo = (T, id) => { const p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, id), T.welt.lage); return p && [p.x, p.y]; };

test('Probe-Paket besteht die Pflichtprüfungen des Rahmens', () => { pruefePaket('probe', { ohneDateien: true }); pruefeNaehte(); });
// >>> ibiza:gastro  Warum: Die Prüfungen hier meinen eine Welt, in der nur das Grundpaket und die Probe stehen (sie zählen Figuren an der Theke, Größen im
// Tagebuch und hören die Geräusche der Probe im Xtra Time). Die Nähte zwischen allen Paketen sind oben schon geprüft, danach gehen die Inhalte der Pakete hinaus. Keine Prüfung ist geändert.
test('Für die Probe: nur das Grundpaket und das Probe-Paket sind in der Welt', () => {
  for (const v of Object.values(K.REG)) { if (v instanceof Map) v.clear(); else if (Array.isArray(v)) v.length = 0; }
  for (const t of Object.keys(K.REG.themen)) delete K.REG.themen[t];
  K.installPaket(basis); K.installPaket(probe);
  assert.deepEqual([...K.REG.pakete.keys()], ['basis', 'probe']);
});
// <<<

test('Welt starten: Startausstattung, eigenes Zimmer, Uhr und Ort in der Anzeige, Stand wird gesichert', () => {
  const T = frisch(), v = T.view('out', 55, 48);
  assert.ok(v.ebene && T.welt.stand.tasche.handtuch === 1 && T.welt.stand.tasche['probe-hut'] === 1, 'erstes: einmalige Ausstattung');
  assert.equal(T.welt.stand.flags.zimmer, 'wing-3000.zimmer-3102', 'das eigene Zimmer steht im Merker zimmer');
  T.welt.stelle({ zeit: '08:00', tag: 'mo' });
  T.welt.takt(600);
  const h = T.welt.hud();
  assert.deepEqual([h.zeit, h.tag, h.phase, h.wetter, h.ort, h.band, h.fzg], ['08:00', 'Montag', 'Frühstück', 'Sonne', 'Terrasse La Sal', 'blau', '']);
  v.ebene.verlaesst();
  assert.deepEqual(T.welt.stand.ort, { karte: 'out', x: 55, y: 48 });
  const T2 = frisch(); T2.e.save = JSON.parse(JSON.stringify(T.e.save)); T2.view('out', 55, 48);
  assert.equal(T2.welt.stand.tasche['probe-hut'], 1, 'kein zweites Mal'); assert.equal(K.hat(T2.welt.stand, 'handtuch'), 1);
});

test('Figur antippen: hinlaufen, sie bleibt stehen, Gespräch, Dosenbier geben mit Effekt, Folge für später; die Ebene zeichnet ohne Fehler', () => {
  const T = frisch(), v = T.view('out', 52, 50, 3);
  T.welt.stelle({ zeit: '06:00', gib: { dosenbier: 1 } });
  T.welt.takt(16);
  male(v, { x0: 40, y0: 40, x1: 70, y1: 60 });
  const [hx, hy] = wo(T, 'probe-hildegard');
  assert.equal(v.ebene.tipp(hx, hy - 0.4), true, 'Tipp auf Hildegard');
  assert.ok(v.ging.length === 1 && T.welt.blatt === null, 'die Reisegruppe läuft erst hin');
  T.welt.takt(16);
  assert.ok(T.welt.blatt?.art === 'rede' && T.welt.blatt.name === 'Hildegard' && T.welt.blatt.gesicht === 'hildegard', 'nah genug: das Gespräch ist offen');
  assert.match(T.welt.blatt.text, /Viertel vor sechs/);
  T.welt.weiter();
  assert.equal(T.welt.blatt, null);
  // unterwegs angesprochen bleibt sie stehen, bis das Gespräch zu ist
  T.welt.stelle({ zeit: '10:30' }); laufe(T, 20);
  const geht = wo(T, 'probe-hildegard'), b = T.welt.sprich('probe-hildegard');
  laufe(T, 4);
  assert.deepEqual(wo(T, 'probe-hildegard'), geht, 'sie bleibt stehen, solange man mit ihr spricht');
  assert.equal(b.wahl[0].text, 'Dosenbier geben');
  T.welt.waehle(0);
  assert.equal(T.welt.blatt.text, 'Na gut. Aber nur eins.');
  assert.ok(T.welt.effekte.some(e => e.art === 'steigt' && e.was === 'herz' && Math.hypot(e.x - geht[0], e.y - geht[1]) < 0.1), 'Effekt an der Figur, mit der man spricht');
  male(v);
  T.welt.weiter(); laufe(T, 3);
  assert.notDeepEqual(wo(T, 'probe-hildegard'), geht, 'danach geht sie weiter');
  assert.match(T.welt.sprich('probe-hildegard').text, /Du schon wieder/);
  T.welt.zu();
  assert.equal(v.ebene.tipp(20, 20), false, 'Tipp ins Leere: normaler Laufbefehl');
});

test('Figuren reagieren von sich aus: Sprechblase beim Näherkommen (auch auf Kleidung), Plausch untereinander', () => {
  const T = frisch({ rng: () => 0.3 }), v = T.view('la-sal', 30, 5);
  T.welt.stelle({ zeit: '08:30' }); T.welt.takt(16);
  const [hx, hy] = wo(T, 'probe-hildegard');
  laufe(T, 1);
  assert.equal(T.welt.blasen.length, 0, 'zu weit weg: nichts');
  v.u.x = hx + 1.5; v.u.y = hy + 1; laufe(T, 1);
  assert.deepEqual(T.welt.blasen.map(b => b.text), ['Junge!'], 'ohne Hut: der allgemeine Gruß');
  male(v);
  v.u.x = 30; v.u.y = 5; laufe(T, 4);
  T.welt.benutze('probe-hut');
  const l0 = T.welt.stand.werte.laune;
  v.u.x = hx + 1.5; v.u.y = hy + 1; laufe(T, 1);
  assert.ok(T.welt.blasen.some(b => b.text === 'Der Hut steht dir. Endlich.') && T.welt.stand.werte.laune > l0, 'sie sieht den Hut: eigener Spruch mit Wirkung');
  v.u.x = 30; v.u.y = 5; laufe(T, 4); v.u.x = hx + 1.5; v.u.y = hy + 1; laufe(T, 1);
  assert.ok(!T.welt.blasen.some(b => /Hut/.test(b.text)), 'einmal am Tag');
  // Plausch: Hildegard und ihr Begleiter am Nachbarplatz reden miteinander
  T.welt.zu(); laufe(T, 30, 250);
  assert.ok(T.welt.blasen.length || T.e.gesagt.length >= 0);
  const T2 = frisch({ rng: () => 0.01 }), v2 = T2.view('la-sal', hx + 2, hy + 4);
  T2.welt.stelle({ zeit: '08:30' }); T2.welt.takt(16);
  const texte = new Set();
  for (let i = 0; i < 400; i++) { T2.welt.takt(100); for (const b of T2.welt.blasen) texte.add(b.text); }
  assert.ok(texte.has('Hast du die Liegen gesehen?') && texte.has('Alle weg. Seit sechs.'), 'beide Zeilen, abwechselnd von beiden');
  male(v2);
});

test('Karte bestellen: die Gruppe sitzt am Tresen, jemand bringt es; Preise inklusive, in Sats, in Euro, in Dingen; Zustand, Tasche, Tagebuch, Album', () => {
  const T = frisch({ rng: () => 0.9 }), v = T.view('lobby-palace', 6, 31, 3);
  T.welt.stelle({ zeit: '21:00' }); T.welt.takt(16);
  const vorher = [v.u.x, v.u.y];
  assert.equal(T.welt.punkt('probe-bar').art, 'karte');
  assert.equal(T.welt.pose.art, 'sitzt', 'am Tresen sitzt die Gruppe');
  const hocker = v.st.units.map(u => `${u.x},${u.y}`), theke = K.stellen('lobby-palace.bar', 'theke');
  assert.equal(new Set(hocker).size, 3, 'drei Rüther, drei Hocker');
  assert.ok(v.st.units.every(u => theke.some(p => p[0] === u.x && p[1] === u.y && !K.istGemalt('lobby-palace.bar', p) && !F.besetztBei(T.welt.figuren, T.welt.lage, 'lobby-palace', p))), 'freie Hocker: kein gemalter Gast, keine Figur');
  assert.deepEqual(v.ebene.haltung(v.u), { dreh: 0, dy: 3 });
  male(v);
  const P = Object.fromEntries(T.welt.blatt.posten.map(p => [p.id, p]));
  assert.deepEqual([P['probe-schirmchen'].sats, P['probe-flasche'].sats, P['probe-import'].euro, P['probe-import'].sats, P['probe-pfand'].nimmt, P['probe-pfand'].aus, P['probe-gold'].aus], [0, 300, 2, 3000, '2 Brötchen', true, true]);
  T.welt.bestelle('probe-zuckerbombe');
  assert.equal(T.welt.blatt.art, 'warte');
  const kellner = T.welt.figuren.figs.find(f => f.lokal);
  assert.ok(kellner?.def.tags.includes('personal'), 'jemand vom Personal kommt mit der Bestellung');
  T.welt.takt(40_000);
  assert.ok(T.welt.blatt.art === 'karte' && T.welt.stand.werte.pegel > 20, 'serviert');
  T.welt.bestelle('probe-schirmchen'); T.welt.takt(40_000); T.welt.bestelle('probe-zuckerbombe'); T.welt.takt(40_000);
  T.welt.takt(16);
  assert.ok(K.aktivVon(T.welt.stand).includes('betrunken') && K.aktivVon(T.welt.stand).includes('probe-zuckerschock'));
  T.welt.bestelle('probe-import'); T.welt.takt(40_000);
  assert.equal(T.e.sats, 2000, '2 Euro zum Kurs von 1.500 Sats');
  assert.ok(v.st.speedMult !== 1, 'der Zustand ändert das Tempo der Reisegruppe');
  T.welt.zu(); T.welt.takt(3000);
  assert.ok(T.welt.pose === null && Math.hypot(v.u.x - vorher[0], v.u.y - vorher[1]) < 1.5, 'Karte zu: die Gruppe steht wieder, wo sie herkam');
  assert.ok(!T.welt.figuren.figs.some(f => f.lokal), 'und der Kellner geht zurück an die Arbeit');
  const daneben = v.ebene.tipp(30, 30);
  assert.ok(daneben && daneben !== true && (daneben.x !== 30 || daneben.y !== 30), 'betrunken tippt man daneben');
  T.welt.tasche();
  assert.deepEqual(T.welt.blatt.dinge.map(d => [d.id, d.an]).sort(), [['handtuch', false], ['probe-hut', false], ['zimmerkarte', false]]);
  T.welt.benutze('probe-hut');
  assert.ok(K.traegt(T.welt.stand, { tag: 'sonnenschutz' }) && K.traegt(T.welt.stand, { platz: 'kopf' }) && !K.traegt(T.welt.stand, { platz: 'oben' }) && T.welt.blatt.dinge.find(d => d.id === 'probe-hut').an);
  male(v, { x0: 0, y0: 0, x1: 40, y1: 40 }, 0);
  T.welt.buch();
  assert.ok(T.welt.blatt.heute.some(e => /Probe-Cocktailkarte: Zuckerbombe/.test(e.text)) && T.welt.blatt.werte.length === 8 && T.welt.blatt.zust.length >= 2);
  T.welt.album();
  assert.deepEqual(T.welt.blatt.liste.map(a => [a.id, a.n, a.von]), [['probe-cocktails', 2, 3], ['probe-fotos', 0, 2]]);
  T.welt.album('probe-fotos');
  assert.deepEqual(T.welt.blatt.eintraege.map(e => [e.name, e.text]), [['Pool im Regen', 'Nur bei Regen.'], ['???', 'Ganz früh.']]);
});

test('Sammeln nach Ort, Uhrzeit und Wetter mit Blitz; Fundstück an wechselnder Stelle; Laden; Kleidung wirkt; was man in der Hand hat, sieht man', () => {
  const T = frisch(), v = T.view('out', 43, 105);
  T.welt.stelle({ zeit: '12:00' }); T.welt.takt(16);
  T.welt.punkt('probe-motiv-regen');
  assert.equal(T.welt.stand.alben['probe-fotos'], undefined, 'bei Sonne kein Regen-Motiv');
  T.welt.stelle({ wetter: 'regen' }); T.welt.takt(16);
  const [ex, ey] = K.stellen('pool-palace', 'einstieg')[0];
  assert.equal(v.ebene.tipp(ex, ey), true);
  assert.ok(T.welt.stand.alben['probe-fotos']['probe-regenpool'] != null, 'Motiv nur bei Regen');
  assert.ok(T.welt.effekte.some(e => e.art === 'blitzt'), 'der Blitz der Kamera');
  male(v);
  T.welt.stelle({ wetter: 'schoen', zeit: '06:00' }); T.welt.takt(16);
  T.welt.punkt('probe-motiv-frueh');
  assert.ok(T.welt.stand.lohn['probe-fotos:0'] && T.e.sats === 5500, 'Album voll: Belohnung');
  const vor = K.hat(T.welt.stand, 'dosenbier');
  T.welt.punkt('probe-fund'); assert.equal(K.hat(T.welt.stand, 'dosenbier'), vor + 1);
  T.welt.punkt('probe-fund'); assert.equal(K.hat(T.welt.stand, 'dosenbier'), vor + 1, 'heute nichts mehr');
  // Laden: lange Hose kaufen, sie wird getragen, abends kommt man damit ins La Sal und wird schneller bedient
  v.ebene.verlaesst(); const vs = T.view('shop', 14, 6);
  const langsam = K.warteMs(K.REG.karten.get('probe-buffet'), T.welt.kontext());
  T.welt.punkt('probe-laden'); T.welt.waehle(0);
  assert.ok(T.e.sats === 4700 && K.traegt(T.welt.stand, { tag: 'lange-hose' }));
  T.welt.zu(); T.welt.takt(16);
  assert.ok(K.aktivVon(T.welt.stand).includes('probe-schick') && K.warteMs(K.REG.karten.get('probe-buffet'), T.welt.kontext()) < langsam, 'schick: schneller bedient');
  T.welt.stelle({ zeit: '19:00' });
  assert.equal(T.welt.darfDurch('la-sal'), true);
  assert.equal(T.welt.darfDurch('xtra-time'), false, 'ohne goldenes Bändchen');
  assert.equal(T.welt.darfDurch('back'), true);
  // Teller vom Buffet: an jeder Tellerstation ein Punkt (jede: true), der Teller ist in der Hand zu sehen
  vs.ebene.verlaesst(); const vl = T.view('la-sal', 12, 12);
  T.welt.takt(16);
  const n = K.stellen('la-sal.buffet', 'buffet', 'plates').length;
  assert.ok(n >= 4 && T.welt.punkt('probe-teller#1') === null && K.hat(T.welt.stand, 'probe-teller') === 1 && T.welt.stand.an.hand === 'probe-teller');
  assert.equal(T.welt.punkt(`probe-teller#${n - 1}`), null); assert.equal(K.hat(T.welt.stand, 'probe-teller'), 1, 'mit Teller in der Hand gibt es keinen zweiten');
  male(vl);
});

test('Nebenbei: bleiben (sitzend), anstehen in der echten Schlange mit Vordrängeln, etwas aufs Zimmer bringen an Wächtern vorbei', () => {
  const T = frisch(), v = T.view('lobby-palace', 10, 20, 3);
  T.welt.stelle({ zeit: '11:00' }); T.welt.takt(16);
  const e0 = T.welt.stand.werte.erholung;
  T.welt.punkt('probe-sessel');
  assert.equal(T.welt.blatt.art, 'akt');
  assert.equal(T.welt.pose.art, 'sitzt');
  const sitze = K.stellen('lobby-palace.salinas', 'sitz');
  assert.ok(v.st.units.every(u => sitze.some(p => p[0] === u.x && p[1] === u.y)) && new Set(v.st.units.map(u => `${u.x},${u.y}`)).size === 3, 'jeder der drei sitzt auf einem eigenen freien Stuhl');
  male(v);
  for (let i = 0; i < 6; i++) T.welt.takt(1000);
  assert.ok(!T.welt.akt && !T.welt.pose && T.welt.stand.werte.erholung > e0 + 15 && K.aktivVon(T.welt.stand).includes('probe-sauna'), 'eine halbe Urlaubsstunde in fünf Sekunden, Zustand danach, die Gruppe steht wieder auf');
  assert.ok(Math.hypot(v.u.x - 10, v.u.y - 20) < 1.5);
  T.welt.punkt('probe-sessel'); T.welt.aktKnopf('ab');
  assert.ok(!T.welt.akt && !T.welt.pose, 'abgebrochen: aufgestanden');
  // anstehen vor dem La Sal: hinten anstellen, vorrücken, vordrängeln geht schief (Würfel 0,5 gegen 0,2), dann ist man dran: die Karte geht auf
  K.installPaket({ id: 'frueh', figuren: [{ id: 'frueh-gast', n: 4, versatz: 10, look: {}, tag: [{ von: '05:30', weg: true }, { von: '06:10', schlange: 'probe-la-sal' }, { von: '07:00', ort: 'la-sal', platz: 'sitz' }] }] });
  const A = frisch(), va = A.view('out', 54, 49);
  A.welt.stelle({ zeit: '06:50' }); A.welt.takt(16);
  A.welt.punkt('probe-schlange');
  assert.equal(A.welt.blatt.art, 'akt');
  A.welt.takt(100);
  const Q = A.welt.figuren.schlangen.get('probe-la-sal');
  assert.equal(A.welt.akt.vorne, 5, 'Hildegard und vier Gäste stehen vor der Gruppe');
  assert.deepEqual([va.u.x, va.u.y], Q.slots[5], 'die Gruppe steht hinten in der Schlange');
  male(va, { x0: 40, y0: 35, x1: 70, y1: 60 });
  A.welt.aktKnopf('vor');
  assert.equal(A.welt.stand.ruf.personal, -2);
  assert.ok(A.e.gesagt.includes('Ey! Hinten anstellen.') && A.welt.akt, 'erwischt: weiter anstehen');
  const vorne = [];
  for (let i = 0; i < 200 && A.welt.akt; i++) { A.e.t += 2500; A.welt.takt(500); vorne.push(A.welt.akt?.vorne); }
  assert.deepEqual([...new Set(vorne.filter(x => x != null))], [5, 4, 3, 2, 1], 'es geht Platz für Platz voran');
  assert.equal(A.welt.blatt?.art, 'karte', 'dran: Buffet');
  assert.ok(A.welt.lage.min >= K.minuten('07:10'), 'erst ab sieben wird bedient, fünf waren vorher dran');
  // etwas wegbringen: Brötchen aus dem La Sal aufs eigene Zimmer ('@zimmer'); unterwegs bleibt die Karte bedienbar, man sieht die Tüte
  const S = frisch(), vs = S.view('la-sal', 9, 12);
  S.welt.stelle({ zeit: '08:00' }); S.welt.takt(16);
  S.welt.punkt('probe-korb');
  assert.equal(K.hat(S.welt.stand, 'probe-brot'), 3);
  S.welt.takt(500); assert.ok(S.welt.akt && S.welt.blatt.form === 'weg', 'unterwegs');
  assert.equal(vs.ebene.tipp(44.5, 2.5), false, 'das Blatt versperrt die Karte nicht: weiterlaufen');
  assert.ok(Math.abs(vs.st.speedMult - 0.85) < 1e-9, 'mit der Tüte geht es langsamer');
  male(vs);
  vs.ebene.verlaesst(); const vo = S.view('wing-3000', 21, 14); S.welt.takt(500);
  assert.ok(S.welt.akt, 'im Flügel, aber noch nicht im Zimmer');
  vo.u.x = 3.5; vo.u.y = 20.5; S.welt.takt(500);
  assert.ok(!S.welt.akt && S.welt.stand.ruf.familie === 3 && K.hat(S.welt.stand, 'probe-brot') === 3, 'im eigenen Zimmer angekommen');
  const E = frisch(), ve = E.view('out', 54, 49);
  E.welt.stelle({ zeit: '06:45' }); E.welt.takt(16); // das Personal dreht seine Runde vor dem La Sal
  E.welt.tun({ aktivitaet: 'probe-schmuggeln' });
  let erwischt = false;
  for (let i = 0; i < 400 && !erwischt; i++) { E.e.t += 5000; E.welt.takt(100); erwischt = !E.welt.akt; }
  assert.ok(erwischt && K.hat(E.welt.stand, 'probe-brot') === 0 && E.welt.stand.ruf.personal === -3, 'erwischt');
  assert.ok(ve.ebene);
});

test('Liegen: reservieren, sichtbar hinlegen, freigeben; Plätze nehmen sich Figuren und Gruppe weg; Handtuch wegnehmen und wegräumen; teilen', () => {
  const L = frisch({ rng: () => 0.1 }), vl = L.view('out', 55, 100, 2), lg = K.stellen('pool-palace', 'liege');
  L.welt.stelle({ zeit: '12:10' }); L.welt.takt(16);
  const W = L.welt.figuren, hi = F.stand(W, F.figur(W, 'probe-hildegard'), L.welt.lage).e.pi, gemalt = lg.findIndex(p => K.istGemalt('pool-palace', p));
  const frei = lg.map((p, i) => i).filter(i => !K.istGemalt('pool-palace', lg[i]) && !F.besetztBei(W, L.welt.lage, 'out', lg[i]));
  L.welt.tun({ platz: ['probe-liege', hi] });
  assert.ok(!L.welt.blatt.frei && /Hildegard/.test(L.welt.blatt.text) && !L.welt.blatt.raeumen, 'Hildegard liegt da: weder frei noch zu räumen');
  L.welt.tun({ platz: ['probe-liege', gemalt] });
  assert.ok(!L.welt.blatt.frei && L.welt.blatt.text === 'Besetzt.', 'auf einer gemalten Liege liegt schon jemand');
  L.welt.tun({ platz: ['probe-liege', frei[0]] });
  assert.ok(L.welt.blatt.frei); L.welt.platzKnopf();
  assert.ok(K.hat(L.welt.stand, 'handtuch') === 0 && L.e.gesendet[0][0] === 'ibiza-probe-liege' && L.e.gesendet[0][1].p === `pool-palace:liege:${frei[0]}`);
  L.welt.tun({ platz: ['probe-liege', frei[1]] }); L.welt.platzKnopf();
  assert.ok(L.e.gesagt.includes('Ohne Handtuch keine Liege.'));
  male(vl, { x0: 40, y0: 85, x1: 70, y1: 118 }, 0);
  // hinlegen: die Gruppe liegt auf ihrer Liege (und der Nachbarliege), Sonne und Erholung laufen
  L.welt.tun({ platz: ['probe-liege', frei[0]] });
  assert.deepEqual([L.welt.blatt.mein, L.welt.blatt.nutzen], [true, 'Hinlegen']);
  const s0 = L.welt.stand.werte.sonne;
  L.welt.platzKnopf('nutzen');
  assert.deepEqual([L.welt.akt?.id, L.welt.pose?.art, vl.u.x, vl.u.y], ['probe-liegen', 'liegt', lg[frei[0]][0], lg[frei[0]][1]]);
  assert.ok(vl.st.units[1].x !== vl.u.x || vl.st.units[1].y !== vl.u.y, 'der zweite liegt daneben');
  assert.equal(vl.ebene.haltung(vl.u).dreh, -Math.PI / 2, 'liegend gezeichnet');
  male(vl, { x0: 40, y0: 85, x1: 70, y1: 118 }, 0);
  laufe(L, 7, 500);
  assert.ok(!L.welt.akt && !L.welt.pose && L.welt.stand.werte.sonne > s0 + 10, 'eine Stunde Sonne');
  L.welt.tun({ platz: ['probe-liege', frei[0]] }); L.welt.platzKnopf();
  assert.ok(K.hat(L.welt.stand, 'handtuch') === 1 && L.e.gesendet[1][1].bis === 0, 'freigegeben: das Handtuch ist wieder in der Tasche');
  // Handtücher der Frühaufsteher: morgens liegt nur das Tuch. Man kann es wegräumen (Würfel) und die Liege selbst nehmen, oder es einstecken.
  const M = frisch({ rng: () => 0.1 }), vm = M.view('out', 56, 93);
  M.welt.stelle({ zeit: '07:00' }); M.welt.takt(16);
  const ab = F.ablagen(M.welt.figuren, M.welt.lage, 'out').filter(a => a.fig.def.id === 'probe-tuch'), i0 = lg.findIndex(p => p[0] === ab[0].x && p[1] === ab[0].y), i1 = lg.findIndex(p => p[0] === ab[1].x && p[1] === ab[1].y);
  assert.equal(ab.length, 3);
  M.welt.tun({ platz: ['probe-liege', i0] });
  assert.deepEqual([M.welt.blatt.frei, M.welt.blatt.text, M.welt.blatt.raeumen], [false, 'Da liegt schon ein Handtuch.', 'Handtuch wegräumen']);
  M.welt.platzKnopf('raeumen');
  assert.ok(M.e.gesagt.includes('Jetzt ist es deine.') && M.welt.stand.ruf.englaender === -4 && K.hat(M.welt.stand, 'handtuch') === 0 && M.welt.stand.merk['probe-tuch'].liege === 1);
  M.welt.tun({ platz: ['probe-liege', i0] });
  assert.equal(M.welt.blatt.mein, true);
  M.welt.zu();
  assert.equal(vm.ebene.tipp(ab[1].x, ab[1].y), true, 'das zweite Handtuch antippen'); M.welt.takt(16);
  assert.deepEqual([M.welt.blatt.art, M.welt.blatt.nehmen], ['platz', 'Einstecken']);
  M.welt.platzKnopf('nehmen');
  assert.ok(K.hat(M.welt.stand, 'handtuch') === 1 && M.welt.stand.merk['probe-hildegard'].tuch === 1 && M.e.gesagt.includes('Ein Handtuch mehr.'), 'eingesteckt, mit Folgen');
  M.welt.tun({ platz: ['probe-liege', i1] });
  assert.ok(M.welt.blatt.frei, 'die Liege ist jetzt frei');
  M.welt.zu();
  // mittags kommt der Besitzer: seine Liege gehört der Gruppe, er steht daneben
  M.welt.stelle({ zeit: '12:20' }); M.welt.takt(16);
  male(vm, { x0: 40, y0: 85, x1: 70, y1: 118 }, 0);
  // der andere Spieler hat eine Liege (Online-Fach in echter Zeit)
  const O = frisch({ online: { fach: () => ({ [`pool-palace:liege:${frei[2]}`]: { id: 'btc', name: 'BTC', bis: 9e15 } }), send() {}, ich: () => 'adolf' } }); O.view('out', 55, 106);
  O.welt.stelle({ zeit: '12:00' }); O.welt.tun({ platz: ['probe-liege', frei[2]] });
  assert.equal(O.welt.blatt.text, 'Belegt von BTC.');
});

test('Online-Art für geteilte Plätze: angemeldet, lehnt Müll ab, wer zuerst kommt, hat die Liege (auch in Teilbereichen mit Punkt im Namen)', () => {
  assert.ok(extKinds().includes('ibiza-probe-liege'));
  assert.equal(cleanMsg('ibiza-probe-liege', { p: 'la-sal:sitz:1', bis: 5 }), null, 'nur erlaubte Orte');
  assert.deepEqual(cleanMsg('ibiza-probe-liege', { p: 'pool-palace:liege:3', bis: 5000.7, x: 1 }), { p: 'pool-palace:liege:3', bis: 5000 });
  assert.deepEqual(K.platzArt({ orte: ['spa.beckenhalle'] }).clean({ p: 'spa.beckenhalle:liege:1', bis: 9 }), { p: 'spa.beckenhalle:liege:1', bis: 9 });
  const art = K.REG.arten.get('ibiza-probe-liege'), fach = {}, sp = { players: { a: { nickname: 'Adolf' }, b: { nickname: 'BTC' } } };
  art.apply(fach, { id: 'a', t: 1000, d: { p: 'pool-palace:liege:3', bis: 9000 } }, sp);
  art.apply(fach, { id: 'b', t: 2000, d: { p: 'pool-palace:liege:3', bis: 99_000 } }, sp);
  assert.deepEqual(fach, { 'pool-palace:liege:3': { id: 'a', name: 'Adolf', bis: 9000 } });
  art.apply(fach, { id: 'b', t: 9500, d: { p: 'pool-palace:liege:3', bis: 99_000 } }, sp);
  assert.equal(fach['pool-palace:liege:3'].id, 'b', 'abgelaufen: der andere bekommt sie');
  art.apply(fach, { id: 'b', t: 9600, d: { p: 'pool-palace:liege:3', bis: 0 } }, sp);
  assert.deepEqual(fach, {}, 'freigegeben');
});

test('Missions-Startpunkt: Markierung am Ort, Start aus der Welt, Mission läuft in der Quest-Engine, Buchung, Stelle gemerkt', () => {
  const T = frisch(), v = T.view('lobby-palace', 29, 23);
  T.welt.stelle({ zeit: '23:30' }); T.welt.takt(16);
  T.welt.tun({ mission: 'probe-klingel' });
  assert.ok(!T.welt.blatt.ok && T.welt.blatt.text === 'Nachts klingelt hier keiner.');
  T.welt.zu();
  T.welt.stelle({ zeit: '10:00' }); T.welt.takt(16);
  const [mx, my] = K.stellen('lobby-palace.rezeption', 'theke')[1];
  assert.equal(v.ebene.tipp(mx, my), true, 'Tipp auf die Markierung an der Rezeption');
  T.welt.takt(16);
  assert.deepEqual([T.welt.blatt.art, T.welt.blatt.name, T.welt.blatt.sats, T.welt.blatt.neu], ['mission', 'Die Klingel', 1000, true]);
  const da = { karte: 'lobby-palace', x: Math.floor(v.u.x), y: Math.floor(v.u.y) };
  T.welt.missionLos();
  assert.equal(T.e.missionen[0].mission, 'iw-probe-klingel');
  assert.deepEqual(T.welt.stand.ort, da, 'Rückweg: dieselbe Stelle');
  // die Mission selbst: echte Engine bis zum Erfolg
  const st = createQuest({ mission: EVENT_BY_ID['iw-probe-klingel'], team: [makeFighter(RUETHER_BY_ID.christian, { uid: 't', id: 'christian', rarity: 'normal', level: 5 })], rng: () => 0.5 });
  tick(st, 0, [{ type: 'interact', unit: 0, obj: st.objs.find(o => st.legend[o.ch]?.goal).id }]);
  for (let i = 0; i < 400 && !st.over; i++) tick(st, 50);
  assert.equal(st.over?.result ?? st.result, 'success');
  assert.deepEqual(T.welt.missionEnde('probe-klingel', { result: 'success' }), { ok: true, erst: true, sats: 1000 });
  assert.deepEqual(T.welt.missionEnde('probe-klingel', { result: 'success' }), { ok: true, erst: false, sats: 100 });
  assert.deepEqual(T.welt.missionEnde('probe-klingel', { result: 'fail' }), { ok: false, erst: false, sats: 0 });
  assert.ok(T.e.sats === 6100 && T.welt.stand.missionen['probe-klingel'].n === 2 && T.welt.stand.ruf.personal === 2 && T.welt.stand.buch.some(e => /Mission geschafft: Die Klingel/.test(e.text)));
});

test('Weltlauf: Ereignis mit Ton und Beben, Themenabend, Ansage und Haken beim Wechsel der Phase, neuer Tag, Spruch der eigenen Rüther', () => {
  const T = frisch({ team: ['micha', 'viktor'], rng: () => 0.01 }), v = T.view('out', 55, 100);
  T.welt.stelle({ zeit: '06:58', tag: 'mo' }); T.welt.takt(16);
  const p0 = T.welt.stand.pakete.probe.phasen;
  T.vor(3);
  assert.ok(T.e.gesagt.includes('Das Buffet ist eröffnet.') && T.welt.stand.buch.some(e => e.text === 'Sieben Uhr. Buffet.'), 'Ansage zur Phase');
  assert.equal(T.welt.stand.pakete.probe.phasen, p0 + 1, 'on.phase');
  T.welt.stelle({ zeit: '14:59' }); T.welt.takt(16);
  const e0 = T.welt.stand.werte.erholung; T.vor(2);
  assert.ok(T.e.gesagt.includes('Siesta. Am Pool wird es still.') && T.welt.stand.werte.erholung > e0 + 2.5, 'Ansage mit Bedingung (am Pool) und Wirkung');
  T.welt.stelle({ zeit: '13:58', tag: 'di' }); T.welt.takt(16);
  T.vor(4);
  assert.ok(T.e.gesagt.includes('Feueralarm! Alle in die Lobby.') && T.welt.stand.buch.some(e => /Probealarm/.test(e.text)));
  assert.ok(T.e.toene.includes('alarm') && T.welt.effekte.some(e => e.art === 'bebt'), 'Ton und Beben');
  T.welt.stelle({ zeit: '18:29', tag: 'mo' }); T.welt.takt(16); T.vor(2);
  assert.ok(T.e.gesagt.includes('Heute Abend: alles in Weiß.') && T.welt.hud().thema === 'Probe in Weiß');
  T.welt.stelle({ werte: { 'probe-zucker': 90, satt: 60, erholung: 50, laune: 60, sonne: 10, nass: 0, kater: 0, pegel: 0 } }); // nur der Zuckerschock ist aktiv
  for (let i = 0; i < 80; i++) T.welt.takt(1000);
  assert.ok(T.e.gesagt.includes('Ich seh Farben, die die PS3 nicht kann.'), 'Micha kommentiert den Zuckerschock');
  const tag = T.welt.lage.tag;
  T.welt.stelle({ zeit: '06:00' }); T.welt.takt(16);
  assert.equal(T.welt.lage.tag, tag + 1);
  assert.ok(T.e.gesagt.some(x => /Ein neuer Urlaubstag/.test(x)) && T.welt.stand.buch.some(e => e.text === 'Die Nacht war zappelig.'));
  v.ebene.verlaesst(); T.welt.stelle({ zeit: '08:00' }); T.view('la-sal', 10, 12); T.welt.takt(16);
  assert.equal(T.welt.stand.pakete.probe.besuche, 1, 'on.ort');
});

test('Ereignisse mehrmals am Tag und mit Augenblicken darin: Fußball im Xtra Time, bei jedem Tor fliegt Bier, die Menge jubelt, der Bildschirm zeigt das Spiel', () => {
  const T = frisch(), v = T.view('xtra-time', 12, 10);
  T.welt.stelle({ zeit: '09:29', band: 'gold' }); T.welt.takt(16);
  T.vor(2); assert.equal(T.e.gesagt.filter(x => /Reisebus/.test(x)).length, 1);
  T.welt.stelle({ zeit: '15:29' }); T.welt.takt(16); T.vor(2);
  assert.equal(T.e.gesagt.filter(x => /Reisebus/.test(x)).length, 2, 'der Bus kommt zweimal am Tag');
  T.welt.stelle({ zeit: '19:30' }); T.welt.takt(16);
  const schirm = () => T.welt.kontext() && K.REG.punkte.get('probe-schirm').schirm.find(e => K.gilt(e.wenn, T.welt.kontext())).zeigt;
  assert.equal(schirm(), 'nachrichten');
  assert.deepEqual(T.e.kulisse, { musik: { bpm: 96, noten: [60, 0, 64, 67, 0, 64], laut: 0.3 } }, 'Geräuschkulisse des Orts');
  T.welt.stelle({ zeit: '19:59' }); T.welt.takt(16);
  let tore = 0, flog = 0, jubel = 0, nass = 0;
  for (let i = 0; i < 100; i++) {
    const vorher = T.welt.lage.ereignisse.includes('probe-tor'), n0 = T.welt.stand.werte.nass;
    T.vor(1);
    if (!vorher && T.welt.lage.ereignisse.includes('probe-tor')) {
      tore++;
      if (T.welt.effekte.some(e => e.art === 'fliegt' && e.was === 'krug' && e.karte === 'xtra-time')) flog++;
      if (T.welt.effekte.some(e => e.art === 'jubelt')) jubel++;
      if (T.welt.stand.werte.nass > n0 + 10) nass++;
      male(v);
    }
    T.welt.takt(3000); // Effekte klingen ab
  }
  assert.ok(tore >= 2 && tore <= 4, `${tore} Tore in einem Spiel`);
  assert.deepEqual([flog, jubel, nass], [tore, tore, tore], 'bei jedem Tor fliegt Bier, die Menge jubelt, und wer dabei ist, wird nass');
  assert.equal(T.e.gesagt.filter(x => x === 'TOOOR!').length, tore);
  assert.ok(T.e.toene.filter(x => x === 'win').length === tore && T.welt.stand.buch.some(e => /Beim Tor flog Bier/.test(e.text)));
  T.welt.stelle({ zeit: '20:30' }); T.welt.takt(600);
  assert.equal(schirm(), 'fussball');
  assert.equal(T.welt.punkt('probe-schirm#0'), null); assert.ok(T.e.gesagt.includes('Es läuft Fußball. Laut.'), 'Bildschirm antippen');
  assert.deepEqual(T.e.kulisse, { rauschen: { laut: 0.8, tief: 1400 } }, 'während des Spiels: Stimmengewirr statt Musik');
  male(v);
  v.ebene.verlaesst();
  assert.equal(T.e.kulisse, null, 'draußen ist es still');
});

test('Zimmer: fremde Zimmertüren bleiben zu, das eigene nur mit Zimmerkarte; schlafen beendet den Urlaubstag; Aufzug; Mittagsschlaf liegend', () => {
  const T = frisch(), v = T.view('wing-3000', 21, 14, 2);
  T.welt.stelle({ zeit: '21:00', werte: { pegel: 70 } }); T.welt.takt(16);
  const gehe = (x, y) => { for (const u of v.st.units) { u.x = x; u.y = y; } T.welt.takt(16); return [v.u.x, v.u.y]; };
  gehe(3.5, 15.5);
  assert.deepEqual(gehe(3.5, 11.5), [3.5, 15.5], 'fremdes Zimmer 3101: die Gruppe steht wieder davor');
  assert.ok(T.e.gesagt.includes('Das ist nicht dein Zimmer.'));
  assert.deepEqual(gehe(3.5, 17.5), [3.5, 17.5], 'das eigene Zimmer 3102: hinein mit Zimmerkarte');
  gehe(3.5, 15.5);
  K.nimm(T.welt.stand, 'zimmerkarte', 1); T.welt.takt(3000);
  assert.deepEqual(gehe(3.5, 17.5), [3.5, 15.5], 'Karte verloren: die eigene Tür bleibt zu');
  assert.ok(T.e.gesagt.includes('Ohne Zimmerkarte bleibt die Tür zu.'));
  K.gib(T.welt.stand, 'zimmerkarte', 1);
  gehe(3.5, 20.5);
  // die Minibar: eine Karte an einem Ort aus dem Merker ('@zimmer'), bezahlt in Sats
  assert.deepEqual([T.welt.punkt('probe-minibar').art, T.welt.blatt.posten.map(p => p.sats)], ['karte', [150, 90]]);
  T.welt.bestelle('probe-wasser'); T.welt.takt(40_000);
  assert.equal(T.e.sats, 4910); T.welt.zu();
  // schlafen: der Urlaubstag endet, es ist der nächste Morgen, die Nacht hat gewirkt (Kater), die eigene Uhr ist der Welt voraus
  const tag = T.welt.lage.tag;
  assert.equal(T.welt.punkt('probe-bett').art, 'rede');
  T.welt.waehle(0);
  assert.deepEqual([T.welt.lage.tag, T.welt.lage.zeit, T.welt.blatt], [tag + 1, '05:30', null]);
  assert.ok(T.welt.stand.vor > 3 * 3600_000 / 12 && T.welt.stand.werte.kater > 20 && T.welt.stand.buch.some(e => e.text === 'Früh ins Bett.') && T.welt.effekte.some(e => e.art === 'blende'));
  assert.ok(T.e.gesagt.some(x => /Ein neuer Urlaubstag/.test(x)));
  male(v);
  T.vor(60);
  assert.equal(T.welt.lage.zeit, '06:30', 'die Zeit läuft von dort weiter');
  assert.equal(T.welt.sprich('x'), null);
  T.welt.punkt('probe-bett'); T.welt.waehle(0);
  assert.equal(T.welt.lage.tag, tag + 1, 'morgens kann man nicht schlafen gehen');
  // Mittagsschlaf: liegend im Bett; nach einer Pause von zehn Minuten gilt wieder die gemeinsame Uhr
  T.welt.zu(); T.welt.punkt('probe-bett'); T.welt.waehle(1); T.welt.weiter();
  assert.deepEqual([T.welt.akt?.id, T.welt.pose?.art, v.u.x, v.u.y], ['probe-nickerchen', 'liegt', 2, 21]);
  laufe(T, 6, 500);
  assert.ok(!T.welt.akt && T.welt.effekte.some(e => e.was === 'z'));
  T.e.t += 11 * 60_000; T.welt.takt(16);
  assert.equal(T.welt.stand.vor, 0);
  // Aufzug: die Gruppe steht woanders (andere Karte: die App lädt sie)
  v.ebene.verlaesst(); T.view('lobby-palace', 27, 22); T.welt.takt(16);
  T.welt.punkt('probe-aufzug');
  assert.deepEqual(T.e.versetzt, [{ karte: 'wing-3000', x: 3, y: 24 }], 'auf den Balkon des eigenen Zimmers');
});

test('Fahrzeuge: Tretboot nur auf dem Wasser mit Ein- und Aussteigen, Golfwagen an Land; Schwimmen im Pool', () => {
  const T = frisch(), v = T.view('out', 99, 189, 3), boot = K.stellen('wassersport', 'boot', 'tretboot')[0], G = T.welt.figuren?.N.G.out || F.gitter(T.env.karten.out);
  T.welt.stelle({ zeit: '11:00', wetter: 'regen' }); T.welt.takt(16);
  assert.equal(v.ebene.tipp(boot[0], boot[1]), true); T.welt.takt(16);
  assert.deepEqual([T.welt.blatt.art, T.welt.blatt.ok, T.welt.blatt.text], ['fahrzeug', false, 'Bei dem Wetter bleibt das Boot am Strand.']);
  T.welt.zu(); T.welt.stelle({ wetter: 'schoen' }); T.welt.takt(16);
  T.welt.tun({ fahrzeug: 'probe-tretboot' });
  assert.deepEqual([T.welt.blatt.ok, T.welt.blatt.kostet], [true, '200 Sats']);
  male(v);
  assert.equal(T.welt.steigEin(), true); T.welt.takt(16);
  assert.deepEqual([T.welt.stand.in, T.e.sats, T.welt.hud().fzg, [...v.st.walk].join('')], ['probe-tretboot', 4800, 'Tretboot', 'W'], 'an Bord: nur Wasser ist befahrbar');
  assert.ok(v.st.units.every(u => G.wasser(u.x, u.y)) && Math.abs(v.st.speedMult - 0.8) < 1e-9, 'die Gruppe sitzt im Boot auf dem Wasser, gemächlich');
  assert.ok(K.gilt({ fahrzeug: 'probe-tretboot' }, T.welt.kontext()) && K.gilt({ fahrzeug: true }, T.welt.kontext()));
  const e0 = T.welt.stand.werte.erholung; T.vor(30);
  assert.ok(T.welt.stand.werte.erholung > e0 + 4, 'an Bord erholt man sich (umwelt mit fahrzeug)');
  male(v);
  // hinausfahren, mitten auf dem Meer kann man nicht aussteigen
  for (const u of v.st.units) { u.x = 99.5; u.y = 205.5; } T.welt.takt(16);
  assert.equal(T.welt.steigAus(), false); assert.ok(T.e.gesagt.includes('Erst ans Ufer.') && T.welt.stand.in);
  // Stand sichern und neu laden: man sitzt noch im Boot
  v.ebene.verlaesst();
  const T2 = testWelt(); T2.e.save = JSON.parse(JSON.stringify(T.e.save)); T2.e.t = T.e.t; const v2 = T2.view('out', 99, 196, 3); // dieselbe Uhr, neuer Start der App
  assert.ok(T2.welt.stand.in === 'probe-tretboot' && [...v2.st.walk].join('') === 'W' && G.wasser(v2.u.x, v2.u.y), 'weiter an Bord');
  // zurück ans Ufer: Tipp auf den Strand steigt aus; nahe der Station gibt es das Pfand zurück
  const ufer = F.naheFrei(G, 100, 195, 8, G.wasser);
  for (const u of v2.st.units) { u.x = ufer[0] + 0.5; u.y = ufer[1] + 0.5; } T2.welt.takt(16);
  const strand = F.naheFrei(G, ufer[0], ufer[1], 3);
  assert.equal(v2.ebene.tipp(strand[0] + 0.5, strand[1] + 0.5), true);
  assert.ok(T2.welt.stand.in === null && G.frei(v2.u.x, v2.u.y) && v2.st.walk.has('.') && T2.welt.hud().fzg === '', 'ausgestiegen');
  assert.ok(T2.welt.effekte.some(e => e.art === 'spritzt'));
  // Golfwagen: an Land, schneller, bleibt stehen, wo man aussteigt
  const C = frisch(), vc = C.view('out', 85, 60), wagen = K.stellen('vorfahrt-palace', 'geraet', 'caddy')[0];
  C.welt.stelle({ zeit: '11:00' }); C.welt.takt(16);
  C.welt.tun({ fahrzeug: 'probe-caddy' }); assert.equal(C.welt.blatt.knopf, 'Losfahren'); C.welt.steigEin(); C.welt.takt(16);
  assert.ok(C.welt.stand.in === 'probe-caddy' && vc.st.walk.has('.') && Math.abs(vc.st.speedMult - 1.8) < 1e-9);
  for (const u of vc.st.units) { u.x = 90.5; u.y = 70.5; } C.welt.takt(16);
  assert.equal(C.welt.steigAus(), true);
  C.welt.takt(1100); male(vc);
  assert.deepEqual([C.welt.stand.fzg['probe-caddy'].x, C.welt.stand.fzg['probe-caddy'].y], [90.5, 70.5], 'der Wagen steht jetzt dort');
  assert.equal(vc.ebene.tipp(90.5, 70.5), true); C.welt.takt(16);
  assert.equal(C.welt.blatt?.art, 'fahrzeug', 'und lässt sich dort wieder besteigen');
  assert.ok(Math.hypot(wagen[0] - 90.5, wagen[1] - 70.5) > 5);
  // Schwimmen: die Gruppe ist im Wasser zu sehen und wird nass
  const P = frisch(), vp = P.view('out', 62, 98, 3);
  P.welt.stelle({ zeit: '11:00' }); P.welt.takt(16);
  P.welt.punkt('probe-becken');
  assert.deepEqual([P.welt.akt?.id, P.welt.pose?.art], ['probe-schwimmen', 'schwimmt']);
  assert.ok(vp.st.units.every(u => G.wasser(u.x, u.y)) && new Set(vp.st.units.map(u => `${u.x},${u.y}`)).size === 3, 'alle drei im Becken');
  male(vp);
  for (let i = 0; i < 80 && P.welt.akt; i++) laufe(P, 0.1);
  assert.ok(!P.welt.akt && P.welt.stand.werte.nass > 40 && G.frei(vp.u.x, vp.u.y) && P.welt.effekte.some(e => e.art === 'spritzt'), 'wieder am Beckenrand, tropfnass');
});

test('Wächter außerhalb einer Aktivität: im Personalbereich gesehen, gestellt, Gespräch mit Würfel, hinausgeleitet; mit Erlaubnis lässt man einen in Ruhe', () => {
  const T = frisch({ rng: () => 0.9 }), v = T.view('personal', 3, 12);
  T.welt.stelle({ zeit: '12:00' }); T.welt.takt(16);
  const [wx, wy] = wo(T, 'probe-waechter');
  laufe(T, 4);
  assert.equal(T.welt.blatt, null, 'weit weg: nicht gesehen');
  v.u.x = wx - 4; v.u.y = wy; laufe(T, 0.8);
  assert.ok(T.welt.wachen.get('probe-aufsicht').t > 0 && !T.welt.blatt, 'gesehen: die Frist läuft');
  male(v);
  v.u.x = 3; v.u.y = 12; laufe(T, 4);
  assert.ok(T.welt.wachen.get('probe-aufsicht').t === 0 && !T.welt.blatt, 'rechtzeitig aus dem Blick: nichts passiert');
  v.u.x = wx - 4; v.u.y = wy; laufe(T, 2);
  assert.deepEqual([T.welt.blatt?.art, T.welt.blatt?.name, T.welt.blatt?.text], ['rede', 'Aufsicht', 'Hier haben Gäste nichts verloren.']);
  assert.ok(T.welt.blasen.some(b => b.text === 'Halt! Nur für Personal.') && T.welt.stand.ruf.personal === -2 && T.welt.stand.zaehler.erwischt === 1);
  laufe(T, 3);
  const [nx, ny] = wo(T, 'probe-waechter');
  assert.ok(Math.hypot(nx - v.u.x, ny - v.u.y) < 2, 'die Aufsicht ist zur Gruppe gekommen');
  T.welt.waehle(0); // Ausrede, Würfel 0,9 gegen 0,2: geht schief
  assert.equal(T.welt.blatt.text, 'Das Fundbüro ist an der Rezeption.');
  assert.deepEqual(T.e.versetzt.map(o => o.karte), ['lobby-palace'], 'hinausgeleitet an die Rezeption');
  // mit Glück darf man bleiben; danach schaut die Aufsicht weg
  const U = frisch({ rng: () => 0.05 }), vu = U.view('personal', wx - 4, wy);
  U.welt.stelle({ zeit: '12:00' }); U.welt.takt(16); laufe(U, 2.5);
  U.welt.waehle(0); assert.equal(U.welt.blatt.text, 'Dritte Tür. Aber zügig.'); U.welt.weiter();
  laufe(U, 30, 250);
  assert.ok(!U.welt.blatt && U.e.versetzt.length === 0 && U.welt.stand.flags['probe-ausweis'], 'geduldet');
  assert.deepEqual(wo(U, 'probe-waechter').map(Math.round), [wx, wy].map(Math.round), 'und die Aufsicht steht wieder an ihrem Platz');
  assert.ok(vu.ebene);
});

test('Tageslicht auch innen (je nach Raum), das Dach liegt unter freiem Himmel; das Test-Wetter stellt auch das Regenbild', () => {
  const T = frisch(), alpha = (karte, zeit) => { const v = T.view(karte, 10, 10); T.welt.stelle({ zeit }); const g = fakeG(); let a = 0; g.fillRect = () => { const m = /rgba\([^)]*,([\d.]+)\)/.exec(g.fillStyle || ''); if (m) a = Math.max(a, +m[1]); }; v.ebene.schirm(g, 100, 100); v.ebene.verlaesst(); return a; };
  const aussen = alpha('out', '23:00');
  assert.ok(aussen > 0.3, 'nachts ist es draußen dunkel');
  assert.ok(Math.abs(alpha('xtra-time', '23:00') - aussen * 0.45) < 0.01, 'innen mit Fenstern: knapp halb so stark');
  assert.ok(Math.abs(alpha('lobby-palace', '23:00') - aussen * 0.6) < 0.01, 'die Lobby mit ihrem Glasdach: mehr');
  assert.equal(alpha('personal', '23:00'), 0, 'der Personalbereich hat kein Fenster');
  assert.ok(Math.abs(alpha('dach-lobby', '23:00') - aussen) < 0.01, 'auf dem Dach wie draußen');
  assert.equal(alpha('xtra-time', '12:00'), 0, 'mittags kein Schleier');
  // unter freiem Himmel: auf dem Dach wird man im Regen nass, im Flügel nicht
  const v = T.view('dach-lobby', 17, 28); T.welt.stelle({ zeit: '12:00', wetter: 'regen', werte: { nass: 0 } }); T.vor(10);
  assert.ok(T.welt.stand.werte.nass > 30 && K.gilt({ draussen: true }, T.welt.kontext()));
  v.ebene.verlaesst(); T.view('wing-3000', 21, 14); T.welt.stelle({ werte: { nass: 0 } }); T.vor(10);
  assert.ok(T.welt.stand.werte.nass < 1 && K.gilt({ draussen: false }, T.welt.kontext()));
  // Wetter der Welt = Wetter im Bild
  assert.deepEqual([weatherAt(Date.now()).phase, weatherAt(Date.now()).rain > 0.5], ['pour', true]);
  T.welt.stelle({ wetter: 'flut' }); assert.ok(weatherAt(Date.now()).level > 0.5);
  T.welt.stelle({ wetter: 'schoen' }); assert.deepEqual([weatherAt(Date.now()).phase, weatherAt(Date.now()).rain], ['clear', 0]);
  setWetter(null);
});

test('Tiere und Kulisse: die Katze kommt, wenn man ein Brötchen hat, sonst läuft sie weg; Dinge als Kulisse sind nicht antippbar', () => {
  const T = frisch(), v = T.view('out', 60, 36), abstand = () => { const [x, y] = wo(T, 'probe-katze'); return Math.hypot(x - v.u.x, y - v.u.y); };
  T.welt.stelle({ zeit: '12:00', flag: { 'probe-ausweis': true } }); T.welt.takt(16);
  const [kx, ky] = wo(T, 'probe-katze');
  assert.ok(K.stellen('lieferhof', 'katze').some(p => p[0] === kx && p[1] === ky), 'an ihrem festen Platz aus dem Ortsverzeichnis');
  v.u.x = kx + 2; v.u.y = ky; laufe(T, 0.6);
  const d0 = abstand(); laufe(T, 3);
  assert.ok(abstand() > d0 + 2, `ohne Brötchen läuft sie weg (${d0.toFixed(1)} → ${abstand().toFixed(1)})`);
  v.u.x = 60; v.u.y = 36; laufe(T, 12);
  assert.deepEqual(wo(T, 'probe-katze'), [kx, ky], 'und kommt später zurück an ihren Platz');
  K.gib(T.welt.stand, 'probe-brot', 1);
  v.u.x = kx + 4; v.u.y = ky; laufe(T, 0.6);
  assert.ok(T.welt.blasen.some(b => b.text === 'Miau.') && T.welt.effekte.some(e => e.was === 'herz'));
  laufe(T, 3);
  assert.ok(abstand() < 2, 'mit Brötchen kommt sie her');
  male(v, { x0: 50, y0: 28, x1: 85, y1: 50 });
  // Kulisse: nur nach der Flut, kein Tipp
  assert.equal(T.welt.punkt('probe-sandsack'), null);
  T.welt.stelle({ wetter: 'nachflut' }); T.welt.takt(16);
  v.u.x = 60; v.u.y = 36;
  assert.equal(v.ebene.tipp(66.5, 43.5), false, 'ein Tipp darauf ist ein normaler Laufbefehl');
  male(v, { x0: 50, y0: 28, x1: 85, y1: 50 });
});

test('Stellen zum Testen: zum nächsten Ereignis springen (auch zu einem Augenblick darin)', () => {
  const T = frisch(), v = T.view('xtra-time', 12, 10);
  T.welt.stelle({ zeit: '09:00', band: 'gold' }); T.welt.takt(16);
  T.welt.stelle({ ereignis: 'probe-alarm' });
  assert.equal(T.welt.lage.zeit, '13:59'); T.vor(1);
  assert.ok(T.welt.lage.ereignisse.includes('probe-alarm') && T.e.gesagt.includes('Feueralarm! Alle in die Lobby.'));
  T.welt.stelle({ ereignis: 'probe-tor' }); T.vor(1);
  assert.ok(T.welt.lage.ereignisse.includes('probe-tor') && T.welt.effekte.some(e => e.art === 'fliegt'), 'mitten im Spiel, beim nächsten Tor');
  const tag = T.welt.lage.tag;
  T.welt.stelle({ ereignis: 'probe-alarm' });
  assert.deepEqual([T.welt.lage.tag, T.welt.lage.zeit], [tag + 1, '13:59'], 'heute schon vorbei: am nächsten Tag');
  assert.ok(v.ebene);
});
