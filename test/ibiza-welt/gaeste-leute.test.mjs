// Ibiza-Welt, Paket „gaeste“, Punkte 2 und 3: Engländer, übrige Gäste und Personal durch die Laufzeit. Was man tut, wirkt später:
// in einem zweiten Gespräch, bei einer anderen Figur, am nächsten Urlaubstag.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle } from '../../js/ibiza/uhr.js';
import * as F from '../../js/ibiza/figuren.js';
import { testWelt, fakeG, ohneZufall } from './hilfe.mjs';
import gaeste from '../../js/ibiza/gaeste/index.js';
import { E, tuecher } from '../../js/ibiza/gaeste/englaender.js';
ohneZufall('weltlauf'); // gewöhnliche Tage: Stromausfall, Alarm und Streik prüft weltlauf selbst

const frisch = (x = {}) => { stelle({ versatz: 0 }); return testWelt(x); };
const laufe = (T, sek, schritt = 250) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } };
const wahl = (T, muster) => { const i = T.welt.blatt?.wahl?.findIndex(o => muster.test(o.text)); assert.ok(i >= 0, `Option ${muster} fehlt: ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))}`); return i; };
const nimm = (T, muster) => { T.welt.waehle(wahl(T, muster)); return T.welt.blatt?.text || ''; };
const gibtEs = (T, muster) => !!T.welt.blatt?.wahl?.some(o => muster.test(o.text));
const S = T => T.welt.stand;

test('Punkt 2: Dosenbier besticht; erst dann ist am Tisch in der Sportsbar Platz, und wer dort saß, ist abends angeheitert und bekannt', () => {
  const T = frisch(), v = T.view('xtra-time', 12, 10, 3);
  T.welt.stelle({ zeit: '20:30', tag: 'di' }); T.welt.takt(16);
  T.welt.sprich(E);
  assert.match(nimm(T, /noch Platz/), /No room/, 'ohne Bier kein Stuhl');
  T.welt.zu(); T.welt.stelle({ gib: { dosenbier: 1 } }); T.welt.sprich(E); nimm(T, /Dosenbier geben/); T.welt.zu();
  assert.ok(S(T).merk[E].bier === 1 && S(T).ruf.englaender === 3 && !S(T).tasche.dosenbier && T.welt.effekte.some(e => e.was === 'herz'));
  T.welt.sprich(E); assert.match(nimm(T, /noch Platz/), /Budge up/); T.welt.weiter();
  assert.ok(T.welt.akt?.id === 'gaeste-tischplatz' && T.welt.pose.art === 'sitzt', 'die Gruppe sitzt zwischen den Engländern');
  assert.ok(v.st.units.every(u => K.stellen('xtra-time', 'sitz').some(p => p[0] === u.x && p[1] === u.y)));
  const pegel = S(T).werte.pegel; laufe(T, 8);
  assert.ok(!T.welt.akt && S(T).werte.pegel > pegel + 5 && S(T).merk[E].tisch === 1 && S(T).ruf.englaender === 4 && S(T).buch.some(b => /Tisch der Engländer/.test(b.text)));
  // vier Bier: Stammgast, mit eigenem Gruß
  T.welt.stelle({ gib: { dosenbier: 3 } }); for (let i = 0; i < 3; i++) { T.welt.sprich(E); nimm(T, /Dosenbier geben/); T.welt.zu(); }
  assert.match(T.welt.sprich(E).text, /beer German! Lads!/);
});

test('Punkt 2: ein Handtuch aus Reihe eins einstecken: es ist weg, mittags fragt der Besitzer, lügen fliegt auf, die Poolaufsicht stellt einen', () => {
  const T = frisch({ rng: () => 0.9 }), v = T.view('out', 50, 100);
  T.welt.stelle({ zeit: '08:30', tag: 'di' }); T.welt.takt(16);
  const tuch = F.ablagen(T.welt.figuren, T.welt.lage, 'out').find(a => a.fig.def.id === E), id = `ablage:${tuch.id}`;
  assert.ok(T.welt.punkt(id).wahl.length >= 2); nimm(T, /^Einstecken/); T.welt.zu(); laufe(T, 2);
  assert.ok(S(T).tasche.handtuch === 2 && S(T).ruf.englaender === -3 && T.welt.punkt(id) === null, 'heute liegt dort nichts mehr');
  assert.ok(!T.welt.kontext().besetzt('pool-palace', 'liege', tuch.E.pi), 'und die Liege ist frei');
  T.welt.stelle({ zeit: '13:20' }); T.welt.takt(16);
  assert.match(T.welt.sprich(E).text, /towel’s gone/); assert.match(nimm(T, /Keine Ahnung/), /telling the pool lad/); T.welt.zu();
  assert.ok(S(T).einmal['gaeste-verpfiffen'] === T.welt.lage.tag && S(T).ruf.englaender === -6);
  assert.doesNotMatch(T.welt.sprich(E).text, /towel’s gone/, 'die Sache ist geklärt'); T.welt.zu();
  // die Poolaufsicht (Poolboy oder Security) sieht die Gruppe am Pool
  T.welt.stelle({ zeit: '14:25' }); T.welt.takt(16);
  const boy = F.figur(T.welt.figuren, 'gaeste-poolboy'), p = F.stand(T.welt.figuren, boy, T.welt.lage);
  v.u.x = p.x + 1.5; v.u.y = p.y + 0.5; laufe(T, 6, 100);
  assert.match(T.welt.blatt?.text || '', /vermissen ein Handtuch/); assert.ok(!gibtEs(T, /Fragen Sie die Engländer/), 'sie decken einen nicht');
  nimm(T, /mein Handtuch/);
  assert.ok(S(T).tasche.handtuch === 1 && S(T).ruf.personal <= -3 && S(T).ort.karte === 'lobby-palace', 'Handtuch weg, zur Rezeption gebracht');
});

test('Punkt 2: wer mit den Engländern befreundet ist, wird gedeckt, und morgen früh fehlen in Reihe eins drei Handtücher', () => {
  const T = frisch(), v = T.view('out', 50, 100);
  T.welt.stelle({ zeit: '14:25', tag: 'di' }); T.welt.takt(16);
  K.wirke({ ruf: { englaender: 7 }, einmal: ['gaeste-verpfiffen'] }, T.welt.kontext());
  const boy = F.figur(T.welt.figuren, 'gaeste-poolboy'), p = F.stand(T.welt.figuren, boy, T.welt.lage);
  v.u.x = p.x + 1.5; v.u.y = p.y + 0.5; laufe(T, 6, 100);
  assert.match(nimm(T, /Fragen Sie die Engländer/), /He’s with us/); T.welt.zu();
  assert.equal(S(T).merk[E].gedeckt, 1);
  T.welt.sprich(E); nimm(T, /morgen eine Liege frei/); T.welt.zu();
  assert.equal(S(T).flags['gaeste-liege-deal'], 'englaender'); T.welt.sprich(E); assert.ok(!gibtEs(T, /morgen eine Liege/)); T.welt.zu();
  T.welt.tun({ wirkung: { schlafe: true } }); for (let i = 0; i < 18; i++) T.vor(10); T.welt.takt(1100);
  assert.ok(!S(T).flags['gaeste-liege-deal'] && tuecher(0, 3).every(k => S(T).einmal[k] === T.welt.lage.tag) && S(T).buch.some(b => /Wort gehalten/.test(b.text)));
  const da = F.ablagen(T.welt.figuren, T.welt.lage, 'out').filter(a => a.fig.def.id === E);
  assert.ok(da.length > 8 && da.length <= 21 && !da.some(a => tuecher(0, 3).includes(`ab:${a.id}`)), 'die drei legen heute nichts hin (dazu fehlen die der Langschläfer, bild/fassaden.js)');
  const frei = T.welt.figuren.ablagen.filter(a => tuecher(0, 3).includes(`ab:${a.id}`)); assert.equal(frei.length, 3);
  for (const a of frei) assert.ok(!T.welt.kontext().besetzt('pool-palace', 'liege', a.E.pi), 'diese Liegen sind für die Gruppe frei');
});

test('Punkt 2: Engländer sprechen einen von sich aus an, nehmen Bier unter dem Handtuch wahr, meiden den Handtuchmann und grölen beim Tor', () => {
  const T = frisch({ rng: () => 0 }), v = T.view('xtra-time', 2, 20);
  T.welt.stelle({ zeit: '21:00', tag: 'di', werte: { sonne: 90 } }); T.welt.takt(16);
  const p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, `${E}#3`), T.welt.lage), hin = () => { v.u.x = 2; v.u.y = 20; laufe(T, 1); v.u.x = p.x + 0.8; v.u.y = p.y; laufe(T, 1); return T.welt.blasen.map(b => b.text); };
  assert.ok(hin().includes('One of us! One of us!') && S(T).ruf.englaender >= 1, 'Sonnenbrand verbindet');
  K.wirke({ ruf: { englaender: -20 } }, T.welt.kontext());
  assert.match(T.welt.sprich(E).text, /towel bloke/); T.welt.zu();
  K.wirke({ ruf: { englaender: 20 }, merkeBei: { [E]: { gruss: 1 } } }, T.welt.kontext());
  assert.match(T.welt.sprich(E).text, /left a tinny/); T.welt.zu(); assert.equal(S(T).merk[E].gruss, 0);
  const g = fakeG(); v.ebene.male('figuren', g, { x0: 0, y0: 0, x1: 26, y1: 23 }, 500);
});

test('Punkt 2: sie nehmen auch der Gruppe die reservierte Liege weg, sobald man vom Pool weg ist; das Handtuch gibt es zurück; Freunde behalten ihre', () => {
  const reserviert = (ruf, x, y) => {
    const T = frisch({ rng: () => 0.01 }); T.view('out', x, y); T.welt.stelle({ zeit: '11:00', tag: 'di' }); T.welt.takt(16); K.wirke({ ruf: { englaender: ruf } }, T.welt.kontext());
    const lg = K.stellen('pool-palace', 'liege'), i = lg.findIndex((p, j) => !K.platzStand('liegen-liege', j, T.welt.kontext()).wer); assert.ok(K.reserviere('liegen-liege', i, T.welt.kontext()).ok); for (let m = 0; m < 30; m++) T.vor(1); return T; };
  assert.equal(Object.keys(S(reserviert(0, 50, 100)).plaetze).length, 1, 'wer am Pool bleibt, behält sie'); assert.equal(Object.keys(S(reserviert(8, 60, 60)).plaetze).length, 1, 'Freunde auch');
  const T = reserviert(0, 60, 60); assert.ok(!Object.keys(S(T).plaetze).length && !S(T).tasche.handtuch && S(T).merk[E].klau === 1);
  assert.match(T.welt.sprich(E).text, /That’s the law/); nimm(T, /Mein Handtuch, bitte/); T.welt.zu(); assert.ok(S(T).tasche.handtuch === 1 && S(T).merk[E].klau === 0);
});

test('Punkt 2: die übrigen Gäste: helfen, schenken und raten zahlt sich später aus', () => {
  const T = frisch({ rng: () => 0.01 }), v = T.view('out', 60, 60);
  T.welt.stelle({ zeit: '09:30', tag: 'di' }); T.welt.takt(16);
  T.welt.sprich('gaeste-rentner'); nimm(T, /Kreuzworträtsel/); T.welt.zu();
  assert.ok(S(T).merk['gaeste-rentner'].hilfe === 1 && S(T).tasche['gaeste-chip'] === 1);
  T.welt.sprich('gaeste-rentner'); assert.ok(!gibtEs(T, /Kreuzworträtsel/), 'eins am Tag'); nimm(T, /Sonnencreme/); T.welt.zu(); T.welt.takt(16);
  assert.ok(K.aktivVon(S(T)).includes('gaeste-eingecremt'));
  const s0 = S(T).werte.sonne; K.wirke({ sonne: 20 }, T.welt.kontext()); assert.ok(S(T).werte.sonne - s0 < 10, 'eingecremt wirkt gegen die Sonne');
  // Mann mit Buch gibt den Krimi (der hilft abends beim Quiz), der Krimi wird gelesen
  T.welt.sprich('gaeste-leser'); nimm(T, /Buch übrig/); T.welt.zu(); assert.ok(S(T).tasche['gaeste-krimi'] === 1 && S(T).merk['gaeste-leser'].buch === 1);
  const e0 = S(T).werte.erholung; T.welt.benutze('gaeste-krimi'); assert.ok(S(T).werte.erholung > e0 && S(T).tasche['gaeste-krimi'] === 1); const e1 = S(T).werte.erholung; T.welt.benutze('gaeste-krimi'); assert.equal(S(T).werte.erholung, e1, 'ein Kapitel am Tag');
  // Ente und Schwan sind Tauschware
  T.welt.stelle({ gib: { 'gaeste-ente': 1, 'gaeste-handtuchschwan': 1 } }); T.welt.sprich('gaeste-familie'); nimm(T, /Quietscheente/); T.welt.zu(); assert.ok(S(T).tasche.handtuch === 2 && !S(T).tasche['gaeste-ente']);
  T.welt.benutze('gaeste-handtuchschwan'); assert.ok(S(T).tasche.handtuch === 3 && !S(T).tasche['gaeste-handtuchschwan'], 'aus dem Schwan wird ein Handtuch');
  // Koffer zum Bus: der Page darf es nicht sehen
  T.welt.stelle({ zeit: '09:40' }); T.welt.sprich('gaeste-abreise'); nimm(T, /Koffer helfen/); T.welt.weiter();
  assert.equal(T.welt.akt?.id, 'gaeste-koffer'); const sats = T.e.sats; const hier = [v.u.x, v.u.y];
  const r = K.ORTE.kreisel.rect; let frei = null;
  for (let x = r[0]; x <= r[2] && !frei; x++) for (let y = r[1]; y <= r[3]; y++) if (T.welt.figuren.N.G.out.frei(x, y) && !F.nahe(T.welt.figuren, T.welt.lage, 'out', x + 0.5, y + 0.5, ['page'], 4)) { frei = [x + 0.5, y + 0.5]; break; }
  [v.u.x, v.u.y] = frei; T.welt.takt(300);
  assert.ok(!T.welt.akt && T.e.sats === sats + 250 && S(T).merk['gaeste-abreise'].koffer === 1, `am Bus abgeliefert (${hier} → ${frei})`);
});

test('Punkt 3: Kellner: Trinkgeld, Beschwerde und Tellertrick haben Folgen; wer sich danebenbenimmt, sitzt neben der Küchentür', () => {
  const gut = frisch({ rng: () => 0.01 }); gut.view('la-sal', 20, 20); gut.welt.stelle({ zeit: '08:30', tag: 'di' }); gut.welt.takt(16);
  for (let i = 0; i < 5; i++) { gut.welt.sprich('gaeste-kellner'); nimm(gut, /Trinkgeld/); gut.welt.zu(); }
  assert.ok(gut.e.sats === 4500 && S(gut).ruf.personal === 5 && S(gut).zaehler.trinkgeld === 5);
  assert.match(gut.welt.sprich('gaeste-kellner').text, /3102|Trinkgeld/, 'er kennt den Gast'); assert.match(nimm(gut, /belegt/), /räumt er zwei ab/); gut.welt.zu();
  assert.equal(S(gut).flags['gaeste-liege-deal'], 'poolboy');
  gut.welt.tun({ wirkung: { schlafe: true } }); assert.ok(tuecher(3, 2).every(k => S(gut).einmal[k] === gut.welt.lage.tag), 'am Morgen fehlen zwei Handtücher');
  const schlecht = frisch({ rng: () => 0.99 }); schlecht.view('la-sal', 20, 20); schlecht.welt.stelle({ zeit: '08:30', tag: 'di' }); schlecht.welt.takt(16);
  schlecht.welt.sprich('gaeste-kellner'); nimm(schlecht, /fünf Teller/); schlecht.welt.zu(); schlecht.welt.takt(16);
  assert.ok(K.aktivVon(S(schlecht)).includes('gaeste-blamiert') && S(schlecht).ruf.personal === -1 && schlecht.welt.effekte.some(e => e.was === 'teller'));
  K.wirke({ ruf: { personal: -10 } }, schlecht.welt.kontext());
  const v = schlecht.welt.sprich('gaeste-kellner'); assert.match(v.text, /Küchentür|gleich/); nimm(schlecht, /Kaffeekasse/); assert.equal(S(schlecht).ruf.personal, -7);
});

test('Punkt 3: Security lässt sich bestechen (auch durch das Krokodil), dann ist die Gruppe für den Türsteher Luft; Volltrunkene bringt er aufs Zimmer', () => {
  const T = frisch({ rng: () => 0.5 }), v = T.view('lobby-palace', 30, 20);
  T.welt.stelle({ zeit: '13:00', tag: 'di', werte: { pegel: 95 } }); T.welt.takt(16);
  const p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'gaeste-security'), T.welt.lage); assert.equal(p.karte, 'lobby-palace');
  const G = T.welt.figuren.N.G['lobby-palace']; let q; for (const [dx, dy] of [[-2, 0], [0, 2], [2, 0], [0, -2], [-1, 2], [1, 2]]) if (G.frei(p.x + dx, p.y + dy) && F.sieht(G, p.x, p.y, p.x + dx, p.y + dy)) { q = [p.x + dx, p.y + dy]; break; }
  [v.u.x, v.u.y] = q; laufe(T, 5, 100);
  assert.match(T.welt.blatt?.text || '', /Sie haben genug/); nimm(T, /gehe ja schon/);
  assert.ok(S(T).ort.karte === 'wing-3000' && S(T).zaehler['wache:gaeste-tuersteher'] === 1);
  const B = frisch(), b = B.view('lobby-palace', 5, 5); B.welt.stelle({ zeit: '13:00', tag: 'di' }); B.welt.takt(16);
  B.welt.sprich('gaeste-security'); nimm(B, /nicht gesehen/); B.welt.zu(); assert.equal(B.e.sats, 4500);
  B.welt.stelle({ werte: { pegel: 95 } }); [b.u.x, b.u.y] = q; laufe(B, 5, 100); assert.doesNotMatch(B.welt.blatt?.text || '', /Sie haben genug/, 'er sieht heute schlecht'); B.welt.zu();
  // dreimal erwischt: Rezeption und Security begrüßen einen anders
  for (let i = 0; i < 3; i++) K.wirke({ zaehle: 'erwischt' }, B.welt.kontext());
  assert.match(B.welt.sprich('gaeste-rezeption').text, /Personalgang/); B.welt.zu(); assert.match(B.welt.sprich('gaeste-security').text, /Foto hängt/); B.welt.zu();
});

test('Punkt 3: Putzkolonne, Poolboy, Rezeption, Techniker, Page: handeln mit Folgen bis zum nächsten Morgen', () => {
  const T = frisch({ rng: () => 0.01 }), v = T.view('wing-3000', 21, 14); T.welt.stelle({ zeit: '09:00', tag: 'di' }); T.welt.takt(16);
  T.welt.sprich('gaeste-putzkolonne'); assert.match(nimm(T, /Schwan/), /Keine Zeit/); T.welt.zu();
  T.welt.sprich('gaeste-putzkolonne'); nimm(T, /Trinkgeld/); T.welt.zu(); T.welt.sprich('gaeste-putzkolonne'); nimm(T, /Schwan/); T.welt.zu(); assert.equal(S(T).tasche['gaeste-handtuchschwan'], 1);
  // der Putzwagen fährt mit ihr über den Flur; wer sich bedient, wird irgendwann gezählt
  const w = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'gaeste-putzkolonne-wagen'), T.welt.lage), k = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'gaeste-putzkolonne'), T.welt.lage);
  assert.ok(w.karte === 'wing-3000' && Math.hypot(w.x - k.x, w.y - k.y) < 7, 'der Wagen steht bei ihr');
  for (let i = 0; i < 2; i++) { T.welt.sprich('gaeste-putzkolonne-wagen'); if (i === 0) nimm(T, /Handtuch nehmen/); T.welt.zu(); } K.wirke({ merkeBei: { 'gaeste-putzkolonne': { wagen: '+1' } } }, T.welt.kontext());
  assert.match(T.welt.sprich('gaeste-putzkolonne').text, /Ich zähle jetzt/); T.welt.zu();
  // Poolboy räumt vier Handtücher ab
  T.welt.sprich('gaeste-poolboy'); nimm(T, /belegt/); T.welt.zu(); assert.ok(tuecher(3, 4).every(x => S(T).einmal[x] === T.welt.lage.tag) && S(T).ruf.englaender === -2);
  // Rezeption sorgt für Ruhe, Techniker für eine kühle Nacht
  T.welt.sprich('gaeste-rezeption'); nimm(T, /zu laut/); T.welt.zu(); assert.equal(S(T).einmal['gaeste-ruhe'], T.welt.lage.tag);
  T.welt.stelle({ gib: { dosenbier: 1 } }); T.welt.sprich('gaeste-techniker'); nimm(T, /Klimaanlage/); T.welt.zu(); assert.ok(S(T).flags['gaeste-klima']);
  T.welt.tun({ wirkung: { schlafe: true } }); assert.ok(!S(T).flags['gaeste-klima'] && S(T).buch.some(b => /Kühlhaus/.test(b.text)));
  T.welt.stelle({ zeit: '12:40' }); T.welt.sprich('gaeste-page'); nimm(T, /Shuttle/); nimm(T, /Zentropia/); assert.ok(S(T).ort.karte === 'out' && S(T).merk['gaeste-page'].fahrt === 1, 'der Golfwagen bringt die Gruppe hin'); T.welt.zu();
  // Gärtner → Blüte → Rezeption
  T.welt.sprich('gaeste-gaertner'); nimm(T, /Blüte/); T.welt.zu(); const r = S(T).ruf.personal; T.welt.sprich('gaeste-rezeption'); nimm(T, /Hibiskus/); T.welt.zu(); assert.ok(S(T).ruf.personal === r + 2 && !S(T).tasche['gaeste-blume']);
});

test('Schlange an der Rezeption: Abreisende stehen an, rücken vor und sitzen danach in der Lobby', () => {
  const T = frisch(), v = T.view('lobby-palace', 28, 26); T.welt.stelle({ zeit: '08:45', tag: 'di' });
  const n = () => F.figur(T.welt.figuren, 'gaeste-abreise') && T.welt.figuren.figs.filter(f => f.def.id === 'gaeste-abreise' && F.stand(T.welt.figuren, f, T.welt.lage, { n: 9 })?.e?.schlange).length;
  let max = 0; for (let i = 0; i < 60; i++) { T.vor(1); max = Math.max(max, n()); if (i === 25) v.ebene.male('figuren', fakeG(), { x0: 0, y0: 0, x1: 36, y1: 36 }, 100); }
  assert.ok(max >= 3, `${max} zugleich`); T.welt.stelle({ zeit: '10:15' }); T.vor(5); assert.equal(n(), 0, 'alle abgefertigt');
});

// Jede Figur, jeder Gesprächseintrag, jede Option (Würfel gut und schlecht) einmal durch Kern und Laufzeit: nichts wirft, nichts bleibt stumm, nichts ist folgenlos
test('Alle Gespräche: jeder Eintrag und jede Option jeder Figur läuft durch, antwortet und hat eine Folge oder eine echte Auskunft', () => {
  let optionen = 0, eintraege = 0; const stumm = [];
  for (const gutes of [true, false]) {
    const T = frisch({ rng: () => (gutes ? 0.001 : 0.999), sats: 1e6 }); T.view('out', 60, 60); T.welt.stelle({ zeit: '13:20', tag: 'mi' }); T.welt.takt(16);
    const voll = () => { T.welt.stelle({ gib: Object.fromEntries([...K.REG.dinge.keys()].map(d => [d, 3])) }); T.welt.kontext().s.einmal = {}; };
    for (const f of gaeste.figuren) {
      f.rede.forEach((e, ei) => {
        const k = T.welt.kontext({ f, bei: null, tut: null }), roh = { quelle: f, e, sagt: '', wahl: [] };
        if (typeof e.sagt === 'function' && !e.nur && !K.gilt(e.wenn, k)) return; // Text rechnet mit seiner Bedingung (läuft gerade …): eigener Test in gaeste-animation
        const t = typeof e.sagt === 'function' ? e.sagt(k) : [].concat(e.sagt)[0];
        assert.ok(typeof t === 'string' && t.length, `${f.id} Eintrag ${ei}`); eintraege++;
        (e.wahl || []).forEach((o, i) => {
          if (Object.keys(o.kostet || {}).some(d => d !== 'sats' && !K.REG.dinge.has(d))) return; // Ding eines Pakets, das hier noch Stub ist (Brötchen von liegen)
          voll(); const q = T.welt.kontext({ f, bei: null, tut: null }), vor = JSON.stringify([q.s.werte, q.s.tasche, q.s.merk, q.s.ruf, q.s.flags, q.s.einmal, q.s.zust, q.s.alben, T.e.sats]);
          const o2 = { ...o, wenn: undefined }, r = K.waehle({ ...roh, e: { ...e, wahl: e.wahl.map((x, j) => (j === i ? o2 : x)) } }, i, q); optionen++;
          assert.ok(r.ok, `${f.id}: „${o.text}“ geht nicht`);
          const nach = JSON.stringify([q.s.werte, q.s.tasche, q.s.merk, q.s.ruf, q.s.flags, q.s.einmal, q.s.zust, q.s.alben, T.e.sats]);
          if (!r.sagt && nach === vor && !r.tun && !r.weiter && !q.meld.length && !/gut|gehen|gucken|lassen|nicht/i.test(o.text)) stumm.push(`${f.id}: ${o.text}`);
        });
      });
      T.welt.sprich(f.id); assert.ok(T.welt.blatt?.text && T.welt.blatt.name === f.name, `${f.id} spricht`); T.welt.zu();
    }
  }
  assert.deepEqual(stumm, []); assert.ok(eintraege > 1000 && optionen > 5000, `${eintraege} Einträge, ${optionen} Optionen`);
});

test('Alle ungefragten Reaktionen (nah): jede Bedingung lässt sich prüfen, jede Wirkung läuft; Stefan und Marken kommen nicht vor', () => {
  const T = frisch({ sats: 1e6 }); T.view('out', 60, 60); T.welt.stelle({ zeit: '10:45', tag: 'mi' }); T.welt.takt(16);
  for (const f of gaeste.figuren) for (const n of f.nah || []) { const k = T.welt.kontext({ f }); K.gilt(n.wenn, k); if (typeof n.sagt === 'function') { const t = n.sagt(k); assert.ok([].concat(t).every(x => typeof x === 'string' && x.length <= 60), `${f.id}: ${t}`); } K.wirke(n.wirkung, k); }
  const alt = JSON.stringify(S(T)); assert.deepEqual(JSON.parse(alt).merk, K.cleanStand(JSON.parse(alt)).merk, 'das Gedächtnis übersteht Speichern und Laden');
});
