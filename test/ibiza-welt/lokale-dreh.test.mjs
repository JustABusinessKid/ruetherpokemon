// Ibiza-Welt, Paket „lokale“: der eigene Dreh jedes Lokals, jeweils mit Folge. Schlepper, Reis zu zweit, Zahnstocher, Nachtzuschlag, Bäckerei,
// Mittagsmenü, Bodega mit zwei Karten, Kater-Kur, Schlange am Imbiss, Vicents Topf, das Café zum Sitzenbleiben, Peps Netz, die Vinothek.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, WT, zugang, aktivVon, leibVon, installPaket, hat } from '../../js/ibiza/index.js';
import { spiel, ORT } from './lokale-hilfe.mjs';

// Fisch vom Fischerkai gehört dem Paket hafen (Merkmal hafen-fang). Hier ein Probefisch mit demselben Merkmal, dazu der Kreuzfahrttag, falls hafen ihn noch nicht bringt
if (!REG.pakete.has('lokalprobe')) installPaket({ id: 'lokalprobe', dinge: { 'lokalprobe-fisch': { name: 'Drachenkopf', tags: ['hafen-fang'], stapel: 3 } } });
if (!REG.pakete.has('hafen')) installPaket({ id: 'hafen', ereignisse: [{ id: 'hafen-kreuzfahrt', name: 'Kreuzfahrttag', chance: 0, dauer: 480 }] }); // nur solange das Paket hafen fehlt
const tisch = (S, nn) => S.punkt(`lokale-${nn}-tisch#0`);
const karte = (S, nn) => { tisch(S, nn); S.waehle(/^Die Karte, bitte/); return S.posten(); };
const iss = (S, nn, re) => { karte(S, nn); const q = S.bestelle(re); S.zu(); return q; };
const werte = (S, wer = S.s.wer) => leibVon(S.s, wer).werte;
const warteAufBlatt = (S, ms = 6000) => { for (let t = 0; t < ms && !S.blatt; t += 250) S.laufe(250); return S.blatt; };

test('Schlepper: Hungrige fängt er von weitem, Satte nur aus der Nähe; wer hungrig Nein sagt, sitzt trotzdem, mit Platzgebühr auf dem Zettel', () => {
  const stell = (S, d) => { S.geh(ORT('01'), 'schlange'); for (const u of S.T.v.st.units) { u.y += d; } S.T.welt.takt(16); };
  const A = spiel({ ort: 'stadt.kai-west', zeit: '12:00', rng: () => 0.5 }); A.laufe(9000); stell(A, 6); assert.equal(warteAufBlatt(A), null, 'satt und sechs Felder weg: Er lässt einen gehen');
  const B = spiel({ ort: 'stadt.kai-west', zeit: '12:00', rng: () => 0.5 }); B.T.welt.stelle({ werte: { satt: 5 } }); B.laufe(9000); assert.ok(aktivVon(B.s).includes('hungrig')); stell(B, 6);
  let b = warteAufBlatt(B); assert.equal(b?.name, 'Tolo', 'hungrig: Er hat einen schon aus sechs Feldern'); assert.equal(B.s.zaehler['lokale-abgefangen'], 1);
  b = B.waehle(/Nein, danke/); assert.match(b.text, /Der Magen hat Ja gesagt/); B.laufe(500);
  assert.deepEqual(B.zettel('01'), [['Platzgebühr', 200]]); const u = B.T.v.st.units[0], sitz = REG.pakete.size && B.T.welt.kontext(); void sitz;
  assert.ok(u.x >= 283 && u.x <= 292 && u.y >= 274 && u.y <= 277, 'die Gruppe steht an einem Tisch des Mirador');
  tisch(B, '01'); assert.ok(B.opt(/Aufstehen und gehen \(der Zettel liegt noch da\)/), 'einfach gehen ist jetzt schon Zechprellerei'); B.zu();
  B.T.welt.heute(); assert.ok(B.blatt.gehoert.some(g => /Im Mirador del Capità liegt noch ein Zettel: 200 Sats/.test(g.text))); B.zu();
  // satt und dicht dran: Er spricht einen an, aber Nein heißt Nein
  const C = spiel({ ort: 'stadt.kai-west', zeit: '12:00', rng: () => 0.5 }); C.laufe(9000); stell(C, 2); b = warteAufBlatt(C, 9000); assert.equal(b?.name, 'Tolo'); b = C.waehle(/Nein, danke/); assert.match(b.text, /Er lässt los/); assert.deepEqual(C.zettel('01'), []);
  // Hildegard lässt sich das Brot versprechen und erinnert an der Rechnung daran
  const H = spiel({ ort: 'stadt.kai-west', zeit: '12:00', rng: () => 0.5 }); H.laufe(9000); stell(H, 2); warteAufBlatt(H, 9000); H.waehle(/Hildegard fragt, was das Brot kostet/); H.laufe(500); assert.equal(H.flag('lokale-brot-01'), true);
  iss(H, '01', /wasser/); tisch(H, '01'); H.waehle(/Rechnung, bitte/); b = H.waehle(/Hildegard erinnert an das geschenkte Brot/); assert.ok(!H.zettel('01').some(p => p[0] === 'Brot und Oliven')); assert.match(b.text, /Brot ist Geschenk/);
});

test('Arròs a Banda: Reis nur ab zwei Personen und mit vierzig Minuten Geduld; allein bleibt die Mikrowelle, und die liegt quer', () => {
  const S = spiel({ ort: ORT('02'), platz: 'sitz', zeit: '13:30' }); const t0 = S.min; iss(S, '02', /banda/); S.laufe(6000); assert.ok(S.min - t0 >= 40, `${S.min - t0} Minuten`);
  assert.ok(S.s.alben['lokale-gegessen']['lokale-g-arros'] != null, 'Küche der Insel');
  const E = spiel({ ort: ORT('02'), platz: 'sitz', zeit: '13:30', team: ['viktor'], n: 1 }); const p = karte(E, '02').find(q => /banda/.test(q.id)); assert.ok(p.aus); assert.match(p.grund, /nur ab zwei Personen/);
  E.bestelle(/expres/); assert.ok(aktivVon(E.s).includes('lokale-reisbauch'));
});

test('Es Palillo: Zahnstocher verschwinden lassen macht die Rechnung kleiner und kommt in die Akte; fliegt es auf, wird es teurer', () => {
  const S = spiel({ ort: ORT('03'), platz: 'sitz', zeit: '13:30', rng: () => 0.1 }); tisch(S, '03'); assert.ok(S.opt(/Zahnstocher verschwinden/).aus, 'erst ab drei Spießen'); S.zu();
  for (const re of [/tortilla/, /gilda/, /pop/]) iss(S, '03', re); tisch(S, '03'); S.waehle(/Zahnstocher verschwinden/); assert.deepEqual(S.zettel('03'), [['Tintenfisch auf Kartoffel', 420]]);
  assert.equal(S.s.akte.at(-1).was, 'Zahnstocher unterschlagen (Es Palillo)'); assert.equal(S.s.akte.at(-1).zeuge, null);
  const P = spiel({ ort: ORT('03'), platz: 'sitz', zeit: '13:30', rng: () => 0.95 }); for (const re of [/tortilla/, /gilda/, /pop/]) iss(P, '03', re); tisch(P, '03'); const b = P.waehle(/Zahnstocher verschwinden/);
  assert.match(b.text, /Elf Teller, drei Stäbchen/); assert.deepEqual(P.zettel('03').at(-1), ['Zählfehler des Gastes', 500]); assert.equal(P.s.ruf.wirte, -3); assert.equal(P.s.merk['lokale-wirt-03'].gezaehlt, 1);
});

test('Forn de Mitjanit: nach Mitternacht Nachtzuschlag; wer nachts noch Pizza isst, wacht mit weniger Kater auf', () => {
  const S = spiel({ ort: ORT('04'), platz: 'sitz', zeit: '23:30' }); assert.equal(karte(S, '04').find(p => /blech/.test(p.id)).rechnung, 450); S.bestelle(/blech/); S.zu();
  assert.equal(S.s.heute.n['lokale-nachtpizza'], 1);
  S.um('00:30'); assert.equal(karte(S, '04').find(p => /blech/.test(p.id)).rechnung, 680, 'die Hälfte mehr'); S.zu();
  assert.equal(S.zettel('04')[0][1], 450, 'was vor zwölf bestellt war, bleibt beim alten Preis');
  S.morgen('09:00'); assert.ok(S.s.buch.some(z => /Die Pizza nach Mitternacht hat das Schlimmste verhindert/.test(z.text)));
  const T = spiel({ ort: ORT('04'), platz: 'sitz', zeit: '19:00' }); iss(T, '04', /blech/); assert.equal(T.s.heute.n['lokale-nachtpizza'] || 0, 0, 'abends zählt es nicht');
});

test('Bäckerei: ab halb sechs offen, um elf ist das Gute weg, abends die Tüte von heute Morgen; die Schachtel ist ein Ding für später', () => {
  const S = spiel({ ort: ORT('06'), platz: 'theke', zeit: '06:00' }); S.punkt('lokale-06-theke'); assert.ok(!S.posten().find(p => /ensaimada/.test(p.id)).aus); assert.ok(S.posten().find(p => /tuete/.test(p.id)).aus);
  S.bestelle(/schachtel/); S.bestelle(/proviant/); assert.equal(hat(S.s, 'lokale-ensaimada'), 1); assert.equal(hat(S.s, 'lokale-bocata'), 1); S.zu();
  S.um('12:00'); S.punkt('lokale-06-theke'); const e = S.posten().find(p => /ensaimada/.test(p.id)); assert.ok(e.aus); assert.match(e.grund, /Ausverkauft\. Seit elf/); S.zu();
  S.um('15:00'); assert.equal(zugang(ORT('06'), S.k()).ok, false, 'nachmittags zu');
  S.um('17:30'); S.punkt('lokale-06-theke'); assert.ok(!S.posten().find(p => /tuete/.test(p.id)).aus); S.zu();
  const satt = werte(S).satt; S.T.welt.benutze('lokale-bocata'); S.laufe(3000); assert.ok(werte(S).satt > satt); assert.equal(hat(S.s, 'lokale-bocata'), 0);
  // auf den Stühlen vor der Tür wird bestellt wie an der Theke
  S.um('08:00'); S.geh(ORT('06'), 'sitz'); S.punkt('lokale-06-platz#0'); assert.equal(S.blatt?.art, 'karte');
  // Hildegard und die Bäckerin
  S.sprich('lokale-wirt-06'); S.waehle(/Hildegard vergleicht die Brötchen/); assert.equal(hat(S.s, 'lokale-bocata'), 1); assert.equal(S.flag('lokale-stamm-06'), 1);
});

test('Sa Taula Coixa: mittags das Menü, abends nur die Karte; Micha macht den Tisch fest und ist seitdem Stammgast', () => {
  const S = spiel({ ort: ORT('08'), platz: 'sitz', zeit: '13:00', team: ['micha', 'viktor'], rng: () => 0.1 }); assert.ok(!karte(S, '08').find(p => /menu/.test(p.id)).aus); S.zu();
  tisch(S, '08'); const b = S.waehle(/Micha klemmt etwas unter das Tischbein/); assert.match(b.text, /Der Tisch steht/); assert.equal(S.flag('lokale-stamm-08'), 2);
  tisch(S, '08'); assert.match(S.blatt.text, /Der gute Tisch|Tisch ist frei/); assert.ok(!S.opt(/Micha klemmt/), 'nur einmal im Leben'); S.zu();
  S.um('20:30'); const m = karte(S, '08').find(p => /menu/.test(p.id)); assert.ok(m.aus); assert.match(m.grund, /Menü gibt es mittags/);
  const P = spiel({ ort: ORT('08'), platz: 'sitz', zeit: '13:00', team: ['micha', 'viktor'], rng: () => 0.99 }); tisch(P, '08'); P.waehle(/Micha klemmt/); assert.deepEqual(P.zettel('08'), [['Glasbruch', 150]]);
});

test('Celler Can Pola: Fremde bekommen die Karte für Touristen; der richtige Satz, drei Besuche oder Trinkgeld öffnen die andere', () => {
  const S = spiel({ ort: ORT('09'), platz: 'sitz', zeit: '20:00' }); let b = tisch(S, '09'); assert.match(b.text, /Para turistas/); assert.ok(!S.opt(/Die richtige/) && !S.opt(/sense gel/));
  S.waehle(/^Die Karte, bitte\.$/); assert.match(S.blatt.name, /Karte für Touristen/); assert.ok(S.posten().every(p => !/Hierbas/.test(p.name))); S.bestelle(/t-sangria/); S.zu(); assert.equal(S.zettel('09')[0][1], 900);
  tisch(S, '09'); b = S.waehle(/Fragen, was die Einheimischen trinken/); assert.match(b.text, /Vielleicht weiß ein anderer Wirt/);
  // ein Stammwirt verrät den Satz (hier: der Merker, den der Stadtklatsch setzt)
  S.T.welt.stelle({ flag: { 'lokale-wissen-herbes': true } }); tisch(S, '09'); b = S.waehle(/Unes herbes, sense gel/); S.T.welt.weiter(); assert.equal(S.blatt?.art, 'karte'); assert.equal(S.blatt.name, 'Celler Can Pola');
  assert.ok(S.posten().some(p => /Hierbas ibicencas/.test(p.name))); S.bestelle(/hierbas/); S.zu(); assert.equal(S.zettel('09').at(-1)[1], 320, 'ein Drittel vom Karton'); assert.equal(S.flag('lokale-pola'), true);
  assert.ok(S.s.alben['lokale-gegessen']['lokale-g-hierbas'] != null);
  S.morgen('20:00'); S.geh(ORT('09'), 'sitz'); b = tisch(S, '09'); assert.ok(S.opt(/Die Karte, bitte\. Die richtige\./), 'beim nächsten Besuch von selbst'); assert.match(b.text, /Die richtige Karte liegt schon da/);
});

test('Suc i Prou: Wer verkatert vorbeikommt, bekommt einmal am Tag die Kur aufs Haus; die Reparatur wirkt auch gegen Geld', () => {
  const S = spiel({ ort: ORT('10'), platz: 'theke', zeit: '10:00' }); S.T.welt.stelle({ werte: { kater: 70 } }); S.laufe(500); assert.ok(aktivVon(S.s).includes('verkatert'));
  let k0 = werte(S).kater; const b = S.sprich('lokale-wirt-10'); assert.match(b.text, /Das geht aufs Haus/); S.laufe(1500); assert.ok(werte(S).kater <= k0 - 20); assert.equal(S.s.zaehler['lokale-kur'], 1);
  S.sprich('lokale-wirt-10'); assert.doesNotMatch(S.blatt.text, /aufs Haus/, 'einmal am Tag');
  k0 = werte(S).kater; S.punkt('lokale-10-theke'); const v = S.sats; S.bestelle(/reparatur/); assert.equal(S.sats, v - 520); assert.ok(werte(S).kater < k0 - 15);
});

test('Bocata Ràpid: Vor der Luke steht eine Schlange; die Gruppe stellt sich an, ist nach ein paar Minuten dran und zahlt gleich', () => {
  const S = spiel({ ort: ORT('11'), platz: 'treff', zeit: '12:40' }); S.laufe(3000);
  const hungrige = S.T.welt.figuren.figs.filter(f => f.def.id === 'lokale-hungrige'); assert.equal(hungrige.length, 5);
  S.punkt('lokale-11-theke'); assert.equal(S.T.welt.akt?.id, 'lokale-anstehen'); assert.equal(S.blatt.art, 'akt'); const t0 = S.min;
  for (let i = 0; i < 600 && S.blatt?.art !== 'karte'; i++) S.laufe(250); assert.equal(S.blatt?.art, 'karte', 'dran'); assert.ok(S.min - t0 >= 2, 'es hat gedauert');
  const v = S.sats; S.bestelle(/dose/); assert.equal(S.sats, v - 280); assert.equal(hat(S.s, 'dosenbier'), 1, 'Dosenbier über die Luke');
  S.sprich('lokale-wirt-11'); assert.ok(!S.opt(/^Die Karte/), 'an der Schlange vorbei gibt es nichts'); assert.ok(S.opt(/Anstellen/));
});

test('Can Vicent: Es gibt, was es gibt (je Wochentag); wer fragt, was es sonst gibt, isst heute woanders; Hildegards Lob bringt Nachschlag', () => {
  for (const [tag, re] of [['di', /Arròs de matança/], ['mi', /Sofrit pagès/], ['so', /Kaninchen/]]) {
    const S = spiel({ ort: ORT('12'), platz: 'sitz', zeit: '13:30', tag }), heute = karte(S, '12').filter(p => !p.aus && /^(Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag):/.test(p.name));
    assert.equal(heute.length, 1, `${tag}: genau ein Gericht`); assert.match(heute[0].name, re); assert.match(S.posten().find(p => p.aus).grund, /Heute gibt es, was es gibt/);
  }
  const S = spiel({ ort: ORT('12'), platz: 'sitz', zeit: '13:30', tag: 'di' }); assert.equal(karte(S, '12').find(p => /-brot$/.test(p.id)).rechnung, 0, 'Brot kostet hier nichts'); S.zu();
  tisch(S, '12'); const s0 = werte(S).satt; S.waehle(/Hildegard lobt die Küche/); S.laufe(300, 100); assert.ok(werte(S).satt > s0); assert.equal(S.flag('lokale-stamm-12'), 1);
  tisch(S, '12'); const b = S.waehle(/Fragen, was es sonst noch gibt/); assert.match(b.text, /Sonst gibt es die Tür/); assert.equal(zugang(ORT('12'), S.k()).ok, false); assert.match(zugang(ORT('12'), S.k()).grund, /bedient dich heute nicht mehr/);
  assert.equal(S.s.merk['lokale-wirt-12'].beleidigt, 1); S.morgen('13:30'); assert.equal(zugang(ORT('12'), S.k()).ok, true, 'morgen ist es vergessen');
});

test('Cafè de s’Estona: mit einem Kaffee anderthalb Stunden sitzen; zweimal gesessen ist man Stammgast; gezahlt wird unter die Tasse', () => {
  const S = spiel({ ort: ORT('13'), platz: 'sitz', zeit: '10:00' }); tisch(S, '13'); S.waehle(/Sitzen bleiben/); assert.equal(S.T.welt.akt, null); assert.match(S.gesagt, /Erst etwas bestellen/);
  iss(S, '13', /solo/);
  for (const n of [1, 2]) { tisch(S, '13'); S.waehle(/Sitzen bleiben/); assert.equal(S.T.welt.akt?.id, 'lokale-sitzen'); const t0 = S.min; for (let i = 0; i < 300 && S.T.welt.akt; i++) S.laufe(250); assert.ok(S.min - t0 >= 85, `${S.min - t0} Minuten`); assert.equal(S.flag('lokale-stamm-13'), n); S.zu(); }
  assert.deepEqual(S.zettel('13'), [['Kaffee, schwarz und klein', 220]], 'drei Stunden, ein Kaffee'); assert.equal(S.s.zaehler['lokale-gesessen'], 2);
  tisch(S, '13'); const v = S.sats; S.waehle(/Geld auf den Tisch legen und gehen \(220 Sats\)/); assert.equal(S.sats, v - 220); assert.deepEqual(S.zettel('13'), []);
  // die Rechnung auf dem üblichen Weg dauert
  iss(S, '13', /leche/); tisch(S, '13'); const t1 = S.min; S.waehle(/Die Rechnung, bitte/); S.laufe(4000); assert.ok(S.min - t1 >= 18, 'Bartomeu braucht zwanzig Minuten');
});

test('Sa Barca Vella: Auf der Tafel steht nur, was heute im Netz war; Pep kocht den Fang, den man mitbringt (Merkmal hafen-fang)', () => {
  const tage = new Set(), immer = [];
  for (const tag of WT) { const S = spiel({ ort: ORT('14'), platz: 'sitz', zeit: '13:00', tag }), da = karte(S, '14').filter(p => !p.aus).map(p => p.id); tage.add(da.join()); immer.push(da.includes('lokale-14-gerret')); for (const p of S.posten().filter(q => q.aus)) assert.match(p.grund, /War heute nicht im Netz/); }
  assert.ok(tage.size >= 4, 'die Tafel wechselt'); assert.ok(immer.every(Boolean), 'kleine Fische gibt es immer');
  const S = spiel({ ort: ORT('14'), platz: 'treff', zeit: '13:00' }); S.sprich('lokale-wirt-14'); assert.ok(S.opt(/Ich habe Fisch dabei/).aus); assert.match(S.opt(/Ich habe Fisch dabei/).grund, /Fischer am Kai/); S.zu();
  S.T.welt.stelle({ gib: { 'lokalprobe-fisch': 1 } }); const s0 = werte(S).satt, v = S.sats; S.sprich('lokale-wirt-14'); const b = S.waehle(/Ich habe Fisch dabei/); assert.match(b.text, /Drachenkopf\. Von heute\. Gut\./); S.laufe(4000);
  assert.equal(hat(S.s, 'lokalprobe-fisch'), 0); assert.equal(S.sats, v - 300); assert.ok(werte(S).satt > s0 + 20); assert.ok(S.s.alben['lokale-gegessen']['lokale-g-fang'] != null); assert.equal(S.flag('lokale-stamm-14'), 1);
});

test('Vinya Alta: Wer etwas Kluges über den Wein sagt, trinkt umsonst; die Flasche zum Mitnehmen ist ein Ding; am Kreuzfahrttag kostet der Hafen mehr', () => {
  const S = spiel({ ort: ORT('15'), platz: 'theke', zeit: '19:00', rng: () => 0.05 }); const p0 = werte(S).pegel; S.sprich('lokale-wirt-15'); const b = S.waehle(/Etwas Kluges über den Wein sagen/); assert.match(b.text, /Das zahlen Sie nicht/);
  S.laufe(300, 100); assert.ok(werte(S).pegel > p0); assert.equal(S.flag('lokale-stamm-15'), 1); S.sprich('lokale-wirt-15'); assert.ok(S.opt(/Etwas Kluges/).aus, 'einmal am Tag'); S.zu();
  S.punkt('lokale-15-theke'); S.bestelle(/-flasche$/); assert.equal(hat(S.s, 'lokale-wein'), 1);
  const H = spiel({ ort: ORT('01'), platz: 'sitz', zeit: '13:00' }); assert.equal(karte(H, '01').find(p => /bier/.test(p.id)).rechnung, 700); H.zu();
  H.T.welt.tun({ wirkung: { loese: 'hafen-kreuzfahrt' } }); H.laufe(500); assert.equal(karte(H, '01').find(p => /bier/.test(p.id)).rechnung, 880, 'ein Viertel mehr am Kai'); H.zu();
  H.geh(ORT('08'), 'sitz'); assert.equal(karte(H, '08').find(p => /kroketten/.test(p.id)).rechnung, 520, 'oben in Dalt Vila nicht');
});

// ---------- Abnahme auf dem zusammengeführten Stand ----------
test('Pep nimmt den echten Fang vom Fischerkai (Ding hafen-fang des Pakets hafen), den Fisch von gestern nicht', () => {
  assert.ok(REG.dinge.has('hafen-fang') && REG.dinge.has('hafen-fisch-gestern'), 'das Paket hafen bringt beide Dinge');
  const S = spiel({ ort: ORT('14'), platz: 'treff', zeit: '13:00' }); S.T.welt.stelle({ gib: { 'hafen-fisch-gestern': 1 } });
  S.sprich('lokale-wirt-14'); assert.ok(S.opt(/Ich habe Fisch dabei/).aus, 'Fisch von gestern kocht er nicht'); S.zu();
  S.T.welt.stelle({ gib: { 'hafen-fang': 1 } }); const v = S.sats; S.sprich('lokale-wirt-14'); S.waehle(/Ich habe Fisch dabei/); S.laufe(4000);
  assert.equal(hat(S.s, 'hafen-fang'), 0); assert.equal(hat(S.s, 'hafen-fisch-gestern'), 1); assert.equal(S.sats, v - 300); assert.ok(S.s.alben['lokale-gegessen']['lokale-g-fang'] != null);
});
test('Die Schlange am Imbiss steht auf dem Gehweg, nicht auf der Fahrbahn der Avinguda', async () => {
  const map = (await import('../../js/quest/karten/stadt.gen.js')).default.layouts[0].map, S = spiel({ ort: ORT('11'), platz: 'tuer', zeit: '12:40' });
  const Q = S.T.welt.figuren.schlangen.get('lokale-imbiss'); assert.equal(Q.slots.length, 10);
  for (const [x, y] of Q.slots) assert.equal(map[Math.floor(y)][Math.floor(x)], '.', `Stellplatz ${x.toFixed(1)}/${y.toFixed(1)} liegt auf „${map[Math.floor(y)][Math.floor(x)]}“`);
});
test('Am Imbiss stehen zur Essenszeit wirklich Leute an: mittags, abends und nachts mindestens drei hintereinander', async () => {
  const F = await import('../../js/ibiza/figuren.js');
  for (const zeit of ['12:36', '13:06', '21:06', '21:36', '01:06']) { const S = spiel({ ort: ORT('11'), platz: 'tuer', zeit }); S.laufe(2000); const n = F.inReihe(S.T.welt.figuren, S.T.welt.lage, 'lokale-imbiss'); assert.ok(n >= 3, `${zeit}: ${n} in der Schlange`); }
});
