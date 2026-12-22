// Punkt 15: Kinderclub, Minidisco und Theater. Jede Vorstellung findet statt, wird angesagt, füllt und leert die Reihen, läuft sichtbar
// und hörbar auf der Bühne; Einlass und Platzwahl, auf die Bühne geholt werden, Zwischenrufe, hinter die Bühne; Viktor abgeben und abholen.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { ereignisZeiten, setWetter } from '../../js/ibiza/uhr.js';
import { frisch, laufe, waehle } from './strand-hilfe.mjs';
import { ohneZufall } from './hilfe.mjs';
ohneZufall('weltlauf'); // gewöhnliche Tage: Stromausfall, Alarm und Streik prüft weltlauf selbst

const da = (T, ort, f) => T.welt.figuren.figs.filter(x => { const p = F.stand(T.welt.figuren, x, T.welt.lage); return p && !p.geht && (p.e?.ort === ort || p.e?.raum === ort) && f(x); }).length;
const vonMir = x => x.def.paket === 'strand', publikum = x => x.def.tags?.includes('strand-publikum');
const album = (T, a) => Object.keys(T.welt.stand.alben[a] || {});
const SHOWS = { mo: ['zauber', 'strand-zauberer'], di: ['musical', 'strand-musical'], mi: ['gaeste', 'strand-moderator'], do: ['karaoke', 'strand-moderator'], fr: ['hypnose', 'strand-hypnotiseur'], sa: ['akrobatik', 'strand-akrobaten'], so: ['feuer', 'strand-feuerspucker'] };

for (const [tag, [show, wer]] of Object.entries(SHOWS)) test(`Show am ${tag}: angesagt, Künstler auf der Bühne, Leute strömen hin und weg, Effekte und Ton, Heft`, () => {
  const T = frisch(), v = T.view('out', 97, 78, 3);
  T.welt.stelle({ zeit: '19:00', tag });
  assert.equal(da(T, 'the-stage', publikum), 0, 'vor dem Einlass ist es leer');
  assert.ok(T.e.gesagt.some(x => /Heute Abend im Theater/.test(x)) || T.welt.lage.phase === 'abendessen');
  T.welt.stelle({ zeit: '19:59' }); T.vor(2);
  assert.ok(T.welt.lage.ereignisse.includes(`strand-show-${show}`) && T.welt.lage.ereignisse.includes('strand-show'));
  assert.ok(T.e.gesagt.some(x => /^Heute im Theater/.test(x)), 'angesagt');
  T.vor(4);
  assert.ok(da(T, 'the-stage', x => vonMir(x) && publikum(x)) > 90, 'die Reihen sind voll');
  const k = T.welt.figuren.figs.find(f => f.def.id === wer), p = F.stand(T.welt.figuren, k, T.welt.lage);
  assert.ok(p.e.ort === 'the-stage' && Math.hypot(p.x - 100.5, p.y - 80.5) < 2.5 && p.e.als.bewegt, 'der Künstler steht auf der Bühne und bewegt sich');
  T.welt.takt(600);
  assert.ok(T.e.kulisse?.musik, 'die Show ist zu hören');
  // jeder Augenblick dieser Show findet statt und tut etwas auf der Bühne
  const E = K.REG.ereignisse.get(`strand-show-${show}`), arten = new Set();
  for (const d of E.darin) { const z = ereignisZeiten(K.REG.ereignisse.get(d.id), T.welt.lage.tag); assert.ok(z.length >= 1, `${d.id} findet statt`); }
  for (let i = 0; i < 74; i++) { T.vor(1); for (const e of T.welt.effekte) if (e.karte === 'out' && e.x > 95) arten.add(e.art); }
  assert.ok(arten.size >= 2, `Effekte auf der Bühne: ${[...arten]}`);
  // zuschauen: sitzen, Laune, Heft
  T.welt.stelle({ zeit: '20:10', tag, werte: { laune: 40 } }); T.welt.zu();
  v.u.x = 97.5; v.u.y = 78.5; T.vor(1); T.welt.punkt('strand-reihe-mitte'); waehle(T, 'Hinsetzen'); if (T.welt.blatt?.dann) T.welt.weiter();
  assert.equal(T.welt.pose?.art, 'sitzt', 'die Gruppe sitzt in der Reihe');
  laufe(T, 11);
  assert.ok(T.welt.stand.werte.laune > 48 && album(T, 'strand-programmheft').includes(`strand-p-${show}`), 'gesehen: Laune und Programmheft');
  T.welt.stelle({ zeit: '21:55' }); T.vor(1);
  assert.equal(da(T, 'the-stage', publikum), 0, 'danach strömen sie wieder weg');
});

test('Bei Regen zieht die Show in die Lobby: Künstler, Publikum, Zuschauen dort; das Theater bleibt leer', () => {
  const T = frisch({ wetter: 'regen' }), v = T.view('lobby-palace', 14, 12, 2);
  T.welt.stelle({ zeit: '20:10', tag: 'mo' }); T.vor(6);
  assert.equal(da(T, 'the-stage', vonMir), 0);
  assert.equal(da(T, 'lobby-palace', x => x.def.id === 'strand-zauberer'), 1);
  assert.match(T.welt.punkt('strand-lobbyshow').text, /in der Lobby/); waehle(T, 'Zuschauen'); if (T.welt.blatt?.dann) T.welt.weiter();
  laufe(T, 10);
  assert.ok(album(T, 'strand-programmheft').includes('strand-p-zauber') && v.st.units.length === 2);
});

test('Einlass lohnt sich: früh sitzt man vorn, später ist vorn dicht; mit Dosenbier bei den Engländern oder als Stammgast nicht; Handtuch klauen rächt sich', () => {
  const T = frisch({ rng: () => 0.9 }); T.view('out', 99, 79);
  T.welt.stelle({ zeit: '19:35', tag: 'sa' }); T.vor(1);
  assert.match(T.welt.punkt('strand-reihe-vorn').text, /Noch ist Einlass/); T.welt.zu();
  T.welt.stelle({ zeit: '20:10' }); T.vor(6);
  assert.match(T.welt.punkt('strand-reihe-vorn').text, /voll oder mit Handtüchern/);
  const r0 = T.welt.stand.ruf.englaender || 0; assert.match(waehle(T, 'Trotzdem'), /Vier Knie/); assert.ok((T.welt.stand.ruf.englaender || 0) < r0); T.welt.weiter();
  T.welt.stelle({ gib: { dosenbier: 1 } }); T.welt.sprich('strand-platzhalter'); assert.match(waehle(T, 'Dosenbier gegen Platz'), /Der Platz neben uns/); T.welt.weiter();
  assert.match(T.welt.punkt('strand-reihe-vorn').text, /Von hier sieht man den Schweiß/, 'jetzt ist vorn frei'); T.welt.zu();
  T.welt.stand.flags['strand-stammgast'] = true; T.welt.stelle({ zeit: '20:10' }); T.vor(6);
  assert.match(T.welt.punkt('strand-reihe-vorn').text, /Von hier/, 'Stammgast: immer ein Platz'); T.welt.zu();
  // die Abordnung legt vor dem Einlass Handtücher in Reihe eins; wer eins einsteckt, wird darauf angesprochen
  const U = frisch(); U.view('out', 99, 80); U.welt.stelle({ zeit: '18:58', tag: 'di' }); U.vor(1);
  const a = F.ablagen(U.welt.figuren, U.welt.lage, 'out').filter(x => x.fig.def.id === 'strand-platzhalter');
  assert.ok(a.length >= 4 && a.every(x => x.x > 95), 'sechs Leute, sechs Handtücher, erste Reihe');
  U.welt.tun({ nimm: a[0] }); assert.equal(U.welt.stand.tasche.handtuch, 2);
  U.welt.stelle({ zeit: '20:20' }); U.vor(3);
  assert.match(U.welt.sprich('strand-platzhalter').text, /Hier lag ein Handtuch/);
});

test('Auf die Bühne geholt: wer vorn sitzt, landet beim Zauberer; Autogramm nach der Show; wer den Trick verrät, muss erst Bier geben', () => {
  const T = frisch({ rng: () => 0 }), v = T.view('out', 103, 82);
  T.welt.stelle({ ereignis: 'strand-zauber-freiwillig' }); v.u.x = 102.5; v.u.y = 81.5; T.vor(2);
  assert.ok(K.aktivVon(T.welt.stand).includes('strand-rampenlicht') && T.welt.stand.zaehler['strand-buehne'] === 1, 'der Magier hat gezeigt');
  const s0 = T.e.sats; assert.match(T.welt.sprich('strand-zauberer').text, /Freiwilliger/); waehle(T, 'Den Trick verraten'); T.welt.zu();
  assert.ok(T.welt.stand.merk['strand-zauberer'].entlarvt === 1 && T.e.sats === s0);
  T.welt.stelle({ zeit: '21:30' }); T.vor(2);
  assert.match(T.welt.sprich('strand-zauberer').text, /Der mit dem Ärmel/, 'er hat sich das Gesicht gemerkt'); T.welt.zu();
  T.welt.stelle({ gib: { dosenbier: 1 } }); T.welt.sprich('strand-zauberer'); waehle(T, 'Dosenbier'); T.welt.zu();
  assert.deepEqual(album(T, 'strand-autogramme'), ['strand-a-zauberer']);
  // hinten bleibt man unbehelligt
  const H = frisch({ rng: () => 0 }), h = H.view('out', 92, 75); H.welt.stelle({ ereignis: 'strand-zauber-freiwillig' }); h.u.x = 92.5; h.u.y = 74.5; H.vor(2);
  assert.ok(!H.welt.stand.zaehler['strand-buehne']);
});

test('Gästeshow: eintragen, drankommen, gewinnen; die Urkunde bleibt', () => {
  const T = frisch({ rng: () => 0 }), v = T.view('out', 101, 83);
  T.welt.stelle({ zeit: '19:40', tag: 'mi' }); T.vor(1); T.welt.punkt('strand-anmeldeliste');
  T.welt.stelle({ ereignis: 'strand-gaeste-dran' }); v.u.x = 92; v.u.y = 75; T.vor(2);
  assert.match(T.welt.sprich('strand-moderator').text, /Nummer sieben/); waehle(T, 'Hildegard singt'); T.welt.zu();
  assert.deepEqual(album(T, 'strand-urkunden'), ['strand-u-talent']);
});

test('Drei Zwischenrufe: der Ordner bringt einen hinaus; hinter die Bühne nur mit Ausrede; das Lichtpult macht alles dunkel', () => {
  const T = frisch({ rng: () => 0.99 }), v = T.view('out', 93, 75);
  T.welt.stelle({ zeit: '20:12', tag: 'di' }); T.vor(4);
  for (let i = 0; i < 3; i++) { T.welt.punkt('strand-reihe-hinten'); waehle(T, 'Zwischenruf'); T.welt.weiter(); }
  assert.equal(T.welt.stand.heute.n['strand-zwischenruf'], 3);
  laufe(T, 12);
  assert.ok(T.welt.stand.zaehler['wache:strand-saalverweis'] === 1 && !T.welt.kontext().orte.has('the-stage'), `hinausgeführt: ${v.u.x}/${v.u.y}`);
  const B = frisch({ rng: () => 0 }), b = B.view('out', 103, 84); B.welt.stelle({ zeit: '20:12', tag: 'mo' }); B.vor(2);
  assert.equal(B.welt.punkt('strand-lichtpult'), null, 'ohne Erlaubnis nicht zu sehen');
  B.welt.sprich('strand-ordner'); waehle(B, 'Ich gehöre zur Show'); B.welt.zu(); B.vor(1);
  B.welt.punkt('strand-requisiten'); waehle(B, 'Pendel'); B.welt.zu(); assert.equal(B.welt.stand.tasche['strand-pendel'], 1);
  B.welt.punkt('strand-lichtpult'); waehle(B, 'Den Hebel'); assert.ok(B.welt.effekte.some(e => e.art === 'blitzt') && b);
});

test('Minidisco am Nachmittag: Animateure und Kinder tanzen, Mitmachen wirkt je nach Pegel und Begleitung, Ohrwurm; bei Regen im Kinderclub', () => {
  const T = frisch({ rng: () => 0.5 }); T.view('out', 100, 81, 3);
  T.welt.stelle({ ereignis: 'strand-minidisco' }); T.vor(8);
  assert.ok(T.welt.lage.ereignisse.includes('strand-minidisco') && T.e.gesagt.some(x => /^Minidisco/.test(x)));
  assert.ok(da(T, 'the-stage', x => x.def.tags?.includes('strand-kind')) >= 12 && da(T, 'the-stage', x => ['strand-betreuerin', 'strand-maskottchen'].includes(x.def.id)) === 2, 'Kinder, Nuria und der Flamingo tanzen');
  T.welt.takt(600); assert.equal(T.e.kulisse.musik.bpm, 138);
  const c = opt => K.chance(K.REG.punkte.get('strand-tanzflaeche').rede[1].wahl[0].chance, T.welt.kontext());
  const nuechtern = c(); T.welt.stelle({ werte: { pegel: 70 } }); const blau = c(); T.welt.stelle({ werte: { pegel: 95 } }); const voll = c();
  assert.ok(blau > nuechtern && voll < nuechtern, 'angetrunken tanzt es sich leichter, voll nicht mehr');
  T.welt.stelle({ werte: { pegel: 0, laune: 50 } });
  T.welt.punkt('strand-tanzflaeche'); assert.ok(T.welt.blatt.wahl.some(o => o.text === 'Viktor vorschicken') && !T.welt.blatt.wahl.some(o => o.text === 'Micha vorschicken'), 'wer mitreist, kann vorgeschickt werden');
  waehle(T, 'Mittanzen'); T.welt.weiter(); T.welt.takt(100);
  assert.ok(K.aktivVon(T.welt.stand).includes('strand-ohrwurm') && album(T, 'strand-programmheft').includes('strand-p-minidisco'));
  assert.match(T.welt.punkt('strand-tanzflaeche').text, /heute schon getanzt/); T.welt.zu();
  const R = frisch({ wetter: 'regen' }); R.view('kids', 20, 18); R.welt.stelle({ ereignis: 'strand-minidisco' }); setWetter('regen'); R.vor(8);
  assert.equal(da(R, 'the-stage', vonMir), 0); assert.ok(da(R, 'kids', x => x.def.tags?.includes('strand-kind')) >= 12); assert.ok(R.welt.punkt('strand-tanzflaeche-innen')?.text);
});

test('Viktor im Kinderclub: abgeben gibt Ruhe, er tanzt bei der Minidisco mit, abholen nur mit Zettel; vergessen kostet am nächsten Morgen', () => {
  const T = frisch(); T.view('kids', 20, 18);
  T.welt.stelle({ zeit: '09:10', tag: 'di' }); T.vor(2);
  assert.match(T.welt.sprich('strand-betreuerin').text, /Wen geben wir ab/); waehle(T, 'Viktor'); T.welt.zu(); T.welt.takt(16);
  assert.ok(K.aktivVon(T.welt.stand).includes('strand-kinderfrei') && T.welt.stand.tasche['strand-abholzettel'] === 1);
  T.e.gesagt.length = 0; T.welt.stelle({ ereignis: 'strand-minidisco' }); T.vor(2);
  assert.ok(T.e.gesagt.some(x => /zwischen den Fünfjährigen: Viktor/.test(x)));
  T.welt.stelle({ zeit: '18:20' }); T.vor(3); assert.match(T.welt.sprich('strand-betreuerin').text, /Der Große/); waehle(T, 'Viktor abholen'); T.welt.zu();
  assert.ok(T.welt.stand.tasche['strand-viktorbild'] === 1 && !T.welt.stand.flags['strand-viktor-da'] && !T.welt.stand.tasche['strand-abholzettel']);
  // vergessen: am nächsten Morgen 300 Sats Spätabholung und ein Eintrag im Tagebuch
  const V = frisch(); V.view('kids', 20, 18); V.welt.stelle({ zeit: '09:10', tag: 'mi' }); V.vor(2); V.welt.sprich('strand-betreuerin'); waehle(V, 'Viktor'); V.welt.zu();
  V.welt.stelle({ zeit: '23:30' }); const s0 = V.e.sats; V.vor(90);
  assert.equal(V.e.sats, s0 - 300); assert.ok(V.welt.stand.buch.some(e => /Rezeption abgegeben/.test(e.text)) && !V.welt.stand.flags['strand-viktor-da']);
});

test('Kinderclub: Programm in vier Bereichen über den Tag, Muschelkette, Tiger schminken wirkt bei Kindern und am Einlass; nach 19:15 zu', () => {
  const T = frisch(); T.view('kids', 20, 18);
  const ort = z => { T.welt.stelle({ zeit: z, tag: 'do' }); T.vor(6); return F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'strand-betreuerin'), T.welt.lage)?.e.ort; };
  assert.deepEqual([ort('09:00'), ort('10:10'), ort('12:10'), ort('15:10')], ['kids.anmeldung', 'kids.mini-club', 'kids.junior-club', 'kids.mini-club']);
  T.welt.sprich('strand-betreuerin'); waehle(T, 'Als Tiger'); T.welt.zu(); T.welt.takt(16); assert.ok(K.aktivVon(T.welt.stand).includes('strand-geschminkt'));
  T.welt.stelle({ zeit: '10:20', gib: { 'strand-muschel': 3 } }); T.vor(6); T.welt.sprich('strand-betreuerin'); waehle(T, 'Kette basteln'); T.welt.zu(); assert.equal(T.welt.stand.tasche['strand-muschelkette'], 1);
  const J = frisch(), v = J.view('kids', 1, 1), p = K.stellen('kids.junior-club', 'sitz')[0]; v.u.x = p[0]; v.u.y = p[1]; J.welt.stelle({ zeit: '12:20', tag: 'do' }); J.vor(1); J.welt.punkt('strand-kino'); laufe(J, 9);
  assert.ok(album(J, 'strand-programmheft').includes('strand-p-kino'));
  J.welt.stelle({ zeit: '19:30' }); assert.equal(J.welt.darfDurch('kids'), false); J.welt.stelle({ zeit: '10:00' }); assert.equal(J.welt.darfDurch('kids'), true);
});
