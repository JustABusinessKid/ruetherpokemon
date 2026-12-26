// Ibiza-Welt, Paket „tunnel“: was es unten gibt und was es oben auslöst. Licht, Schilder, Plan, Fassleitung, Pumpen, gefluteter Abschnitt, Lager, Depot,
// die Leute unten, die Aufsicht, die Sammlung „Unter Tage“ und das Ziel unter „Man hört“.
import test from 'node:test';
import assert from 'node:assert/strict';
import { K, F, N, ICH, los, S, M, punkt, nimm, kann, an, hatte, gesagt, geh, laufe, zu } from './tunnel-hilfe.mjs';
import { AUSGAENGE } from '../../js/ibiza/tunnel/ausgaenge.js';
import { ZONEN, stellenU, hell } from '../../js/ibiza/tunnel/hilfe.js';

const lampe = T => { S(T).tasche[N('lampe')] = 1; }, aktiv = (T, z) => K.aktive(S(T), T.welt.kontext()).includes(N(z));
const steht = (T, id) => { const W = T.welt.figuren, f = W.figs.find(q => q.def.id === id || q.def.id.startsWith(`${id}#`)), p = f && F.stand(W, f, T.welt.lage); return p; };
const ereignis = (T, id) => { T.e.t += 16; T.welt.takt(16); return T.welt.lage.ereignisse.includes(id); };

test('Licht: Im dunklen Abschnitt ist man „Im Finstern“ (langsamer); der Schalter macht hell, die Handlampe von der Kellertreppe auch, Micha hat sein Handy', () => {
  const T = los({ at: [22, 46] }); T.vor(1); assert.ok(aktiv(T, 'finster'), 'Getränkelager ohne Licht'); assert.equal(K.REG.zustaende.get(N('finster')).tempo, 0.7);
  const i = stellenU('schalter').findIndex(s => s.zone === 'tunnel.getraenkelager'); let b = punkt(T, N(`schalter-${i}`)); assert.match(b.text, /Versorgung \(gelb\).*vierzig Minuten/); nimm(T, /Licht an/);
  assert.ok(hell(S(T), T.welt.lage, 'gelb')); T.vor(1); assert.ok(!aktiv(T, 'finster')); T.welt.zu(); punkt(T, N(`schalter-${i}`)); nimm(T, /Licht aus/); T.vor(1); assert.ok(aktiv(T, 'finster'));
  geh(T, 'tunnel', 23, 33); T.vor(1); assert.ok(!aktiv(T, 'finster'), 'der Hauptgang und die Treppe sind tagsüber hell');
  geh(T, 'tunnel', 22, 46); punkt(T, N('haken-lampe')); assert.equal(K.hat(S(T), N('lampe')), 1); geh(T, 'tunnel', 22, 46); T.vor(1); assert.ok(!aktiv(T, 'finster'), 'mit Lampe sieht man überall');
  const Mi = los({ at: [80, 67], team: ['micha'] }); Mi.vor(1); assert.ok(!aktiv(Mi, 'finster'), 'Michas Handy reicht');
  const A = los({ at: [80, 67] }); A.vor(1); assert.ok(aktiv(A, 'finster'), 'der alte Teil hat keinen Strom'); assert.ok(!stellenU('schalter').some(s => ZONEN.find(z => z.id === s.zone).farbe === 'alt'));
});
test('Schilder zeigen die vier nächsten Ausgänge mit Richtung und Metern; wer liest, kennt sie und sieht sie oben; ohne Licht ist das Schild ein Rechteck', () => {
  const T = los({ zeit: '23:30' }); punkt(T, N('schild-0')); assert.match(gesagt(T), /Ohne Licht ist es ein Rechteck/); assert.equal(M(T).kennt.length, 0);
  lampe(T); punkt(T, N('schild-0')); assert.match(gesagt(T), /[←→↑↓] .+ \d+ m · .*Gemerkt/); assert.equal(M(T).kennt.length, 4);
  assert.ok(M(T).kennt.every(id => id === 'personal' || K.gilt(K.REG.punkte.get(N(`ein-${id}`))?.wenn ?? true, T.welt.kontext())));
});
test('Der Plan hängt in der Werkstatt: abzeichnen oder Micha fotografiert; danach kennt man jeden Ausgang und jeden Ort, und das Ding sagt, welche zu sind', () => {
  const T = los({ zeit: '20:00' }); lampe(T); let b = punkt(T, N('wandplan')); assert.ok(kann(T, /Abzeichnen/) && !kann(T, /Micha/)); const min = T.welt.lage.min; nimm(T, /Abzeichnen/); laufe(T, 3);
  assert.equal(M(T).kennt.length, AUSGAENGE.length); assert.equal(K.hat(S(T), N('plan')), 1); assert.ok(hatte(T, 't-plan') && T.welt.lage.min >= min + 10); for (const z of ZONEN) assert.ok(S(T).kennt.includes(z.id), z.id);
  T.welt.zu(); b = punkt(T, N('wandplan')); assert.match(b.text, /Personalgang: frei.*Kongresszentrum: zu/);
  const Mi = los({ team: ['micha', ICH] }); punkt(Mi, N('wandplan')); nimm(Mi, /Micha fotografiert/); assert.equal(M(Mi).kennt.length, AUSGAENGE.length);
});
test('Poolpumpe: Stufe 3 macht oben Wellen, Abstellen sperrt den Pool (Ereignisse in der Welt); beides ist eine Tat', () => {
  const T = los(); lampe(T); punkt(T, N('pumpe')); nimm(T, /Stufe 3/); assert.ok(ereignis(T, N('wellen'))); assert.ok(hatte(T, 't-pumpe')); assert.equal(S(T).akte.at(-1).was, 'Die Poolpumpe verstellt');
  T.welt.zu(); punkt(T, N('pumpe')); assert.ok(!kann(T, /Stufe 3/)); nimm(T, /Pumpen abstellen/); assert.ok(ereignis(T, N('pumpe-aus'))); assert.equal(K.REG.ereignisse.get(N('pumpe-aus')).leert, 'pool-palace');
  T.welt.zu(); punkt(T, N('fenster')); assert.ok(hatte(T, 'r-fenster')); assert.match(gesagt(T), /Pool Palace von unten|Becken von unten/);
});
test('Gefluteter Abschnitt: ohne Hilfe kommt man nicht hinein (der Text nennt Pumpe und Badesachen); leergepumpt ist er heute frei, und der Kinderpool oben ist gesperrt', () => {
  const T = los({ at: [22, 81] }); lampe(T); const k = () => T.welt.kontext();
  let z = K.zugang('tunnel.flut', k()); assert.equal(z.ok, false); assert.match(z.grund, /grüne Pumpe.*Badesachen/); assert.ok(K.istDicht('tunnel.flut'));
  punkt(T, N('lenzpumpe')); const min = T.welt.lage.min; nimm(T, /Leerpumpen/); laufe(T, 4); assert.ok(T.welt.lage.min >= min + 15); assert.ok(K.zugang('tunnel.flut', k()).ok); assert.ok(ereignis(T, N('kinderpool')) && hatte(T, 't-lenz'));
  geh(T, 'tunnel', 30, 81); T.vor(1); assert.ok(hatte(T, 'r-flut')); assert.ok(K.leibVon(S(T), ICH).werte.nass < 30, 'trocken hindurch');
  const V = los({ at: [22, 81], team: ['viktor'] }); assert.ok(K.zugang('tunnel.flut', V.welt.kontext()).ok, 'Viktor geht einfach durch'); geh(V, 'tunnel', 30, 81); V.vor(1); assert.ok(K.leibVon(S(V), 'viktor').werte.nass > 60 && hatte(V, 'r-flut'));
  const N2 = los({ at: [22, 81] }); N2.welt.stelle({ zeit: '12:00', tag: 'do' }); assert.equal(K.zugang('tunnel.flut', N2.welt.kontext()).ok, false, 'am nächsten Tag steht es wieder voll');
});
test('Sicherung im Hauptgang: Der rote Hebel nimmt oben den Strom (Tat mit 10), dann brennt auch unten nichts mehr; hinter der Tresorwand steht die mittlere Zahl des Coups', () => {
  const T = los(); punkt(T, N('sicherung')); nimm(T, /roten Hebel/); assert.ok(hatte(T, 't-licht')); assert.equal(S(T).akte.at(-1).schwere, 10);
  if (K.REG.ereignisse.has('weltlauf-stromausfall')) { assert.ok(ereignis(T, 'weltlauf-stromausfall')); assert.ok(!hell(S(T), T.welt.lage, 'rot')); T.welt.zu(); punkt(T, N('sicherung')); assert.ok(!kann(T, /roten Hebel/)); }
  const C = los(); S(C).flags['coup-code'] = '417'; punkt(C, N('tresorwand')); assert.match(gesagt(C), /mittlere Zahl ist umkringelt: 1/); assert.ok(hatte(C, 'r-tresor'));
});
test('Lager mit Dingen, die oben fehlen: Werkzeug (Tat, außer Nofre duzt einen), Wein (eine am Tag, sechs insgesamt), Konserve, Golfbälle, Fundkammer; alles nur mit Licht', () => {
  const T = los({ zeit: '20:00' }); let b = punkt(T, N('regal')); assert.match(b.text, /Zu dunkel/); assert.ok(!kann(T, /Bolzenschneider/)); T.welt.zu(); lampe(T);
  punkt(T, N('regal')); nimm(T, /Bolzenschneider/); assert.equal(K.hat(S(T), N('zange')), 1); assert.equal(S(T).akte.at(-1).was, 'Werkzeug aus der Werkstatt genommen');
  const D = los({ zeit: '20:00' }); lampe(D); S(D).merk[N('nofre')] = { du: 1 }; punkt(D, N('regal')); nimm(D, /Deckelheber/); assert.equal(K.hat(S(D), N('haken')), 1); assert.equal(S(D).akte.length, 0, 'geliehen');
  punkt(T, N('weinregal')); nimm(T, /Flasche mitnehmen/); assert.equal(K.hat(S(T), N('wein')), 1); assert.ok(hatte(T, 'r-wein')); T.welt.zu(); punkt(T, N('weinregal')); assert.ok(!kann(T, /Flasche mitnehmen/), 'heute keine zweite'); M(T).wein = 6; assert.match(K.REG.punkte.get(N('weinregal')).rede[0].sagt(T.welt.kontext()), /Staub in Flaschenform/);
  punkt(T, N('konserven')); assert.equal(K.hat(S(T), N('konserve')), 1); assert.ok(hatte(T, 'r-luftschutz')); punkt(T, N('golf')); assert.equal(K.hat(S(T), N('golfball')), 3); assert.ok(hatte(T, 'r-golf'));
  for (const [p, d] of [['fund-hut', 'hut'], ['fund-brille', 'taucherbrille'], ['fund-akte', 'akte']]) { punkt(T, N(p)); assert.equal(K.hat(S(T), N(d)), 1, d); } assert.ok(hatte(T, 'r-fund'));
  assert.ok(K.REG.dinge.get(N('hut')).tags.includes('sonnenschutz')); punkt(T, N('kiste-bier')); assert.equal(K.hat(S(T), 'dosenbier'), 2);
  punkt(T, N('liste')); assert.match(gesagt(T), /Platz 14: „Rüther, H\.“ Hildegard/);
});
test('Beute: unter der Diele im Strandkeller liegt sie sicher und kommt wieder heraus; die Müllpresse vernichtet sie und senkt die Fahndung', () => {
  const beute = [...K.REG.dinge.values()].find(d => d.tags?.includes('diebesgut')); assert.ok(beute, 'es gibt Diebesgut in der Welt');
  const T = los(); lampe(T); K.gib(S(T), beute.id, 2); const n = K.hat(S(T), beute.id); assert.ok(n >= 1); punkt(T, N('depot')); nimm(T, /Beute hineinlegen/); assert.equal(K.hat(S(T), beute.id), 0); assert.deepEqual(M(T).depot, { [beute.id]: n }); assert.ok(hatte(T, 't-depot'));
  const c = K.REG.pakete.get('tunnel').clean(JSON.parse(JSON.stringify(M(T)))); assert.deepEqual(c.depot, { [beute.id]: n }, 'übersteht Speichern und Laden');
  T.welt.zu(); punkt(T, N('depot')); assert.match(T.welt.blatt.text, new RegExp(`${n} × ${beute.name}`)); nimm(T, /Alles herausholen/); assert.equal(K.hat(S(T), beute.id), n); assert.deepEqual(M(T).depot, {});
  K.leibVon(S(T), ICH).werte.fahndung = 30; T.welt.zu(); punkt(T, N('presse')); nimm(T, /Beute hineinwerfen/); assert.equal(K.hat(S(T), beute.id), 0); assert.ok(K.leibVon(S(T), ICH).werte.fahndung <= 20.5);
  assert.ok(K.REG.punkte.get(N('depot')).jagd, 'auch auf der Flucht');
});
test('Aktivitäten mit Dauer an sieben Stellen: im Kühlraum abkühlen (zehn Minuten, weniger Sonne), am Kessel trocknen, Sofa, Feldbett, Weinprobe, Fenster, am Meer sitzen', () => {
  const T = los(); lampe(T); K.leibVon(S(T), ICH).werte.sonne = 60; punkt(T, N('kuehltuer')); assert.ok(T.welt.akt || T.welt.blatt, gesagt(T).slice(-100)); if (T.welt.blatt && !T.welt.akt) T.welt.starte?.();
  const min = T.welt.lage.min; for (let i = 0; i < 400 && T.welt.akt; i++) laufe(T, 0.5); assert.ok(T.welt.lage.min >= min + 9, 'zehn Urlaubsminuten'); assert.ok(K.leibVon(S(T), ICH).werte.sonne < 45);
  const alle = ['abkuehlen', 'grotte-sitzen', 'pause', 'weinprobe', 'trocknen', 'feldbett', 'zuschauen'];
  for (const a of alle) { const A = K.REG.aktivitaeten.get(N(a)); assert.ok(A.form === 'dauer' && A.min >= 10 && K.ORTE[A.ort], a); const p = [...K.REG.punkte.values()].find(q => q.tun?.aktivitaet === N(a)); assert.ok(p, `${a} hat eine Stelle`); const [x0, y0, x1, y1] = K.ORTE[A.ort].rect; assert.ok(p.at[0] >= x0 && p.at[0] <= x1 && p.at[1] >= y0 && p.at[1] <= y1, `${a}: die Stelle liegt im Ort`); }
  const N2 = los(); lampe(N2); K.leibVon(S(N2), ICH).werte.nass = 90; punkt(N2, N('p-trocknen')); assert.ok(N2.welt.akt); for (let i = 0; i < 400 && N2.welt.akt; i++) laufe(N2, 0.5); assert.ok(K.leibVon(S(N2), ICH).werte.nass < 20, 'am Kessel trocken geworden');
});
test('Leben unten: Nofre, Wäscherei, Lieferanten und Raucher nach Plan; nachts ist der Tunnel leer', () => {
  const T = los({ zeit: '07:00' }); const p = steht(T, N('nofre')); assert.equal(p.karte, 'tunnel'); assert.equal(p.e.ort, 'tunnel.werkstatt');
  const da = zeit => { T.welt.stelle({ zeit }); T.vor(1); return T.welt.figuren.figs.filter(f => f.def.paket === 'tunnel').map(f => ({ id: f.def.id, p: F.stand(T.welt.figuren, f, T.welt.lage) })).filter(x => x.p && x.p.karte === 'tunnel'); };
  const frueh = da('08:30'); assert.ok(frueh.length >= 5, `um halb neun: ${frueh.length}`); assert.ok(frueh.some(x => /waescher/.test(x.id)) && frueh.some(x => /lieferant/.test(x.id)));
  const pause = da('13:10'); assert.ok(pause.filter(x => x.p.e?.ort === 'tunnel.raucherecke').length >= 3, 'mittags stehen sie in der Raucherecke');
  assert.equal(da('02:00').length, 0, 'nachts fast leer: niemand');
});
test('Wer hier nichts verloren hat, fällt auf: Nofre stellt einen, wenn Licht brennt; im Dunkeln ohne Lampe sieht er nichts; der Kittel und ein Dosenbier helfen', () => {
  const T = los({ zeit: '07:00', at: [72, 14] }); T.vor(1); const p = steht(T, N('nofre')); geh(T, 'tunnel', Math.floor(p.x) + 3, Math.floor(p.y)); laufe(T, 4);
  assert.equal(T.welt.blatt, null, 'Werkstatt dunkel, keine Lampe: nicht gesehen'); assert.ok(!S(T).zaehler.erwischt);
  M(T).licht.orange = T.welt.lage.tag * 2000 + T.welt.lage.min + 40; laufe(T, 4);
  assert.equal(T.welt.blatt?.art, 'rede', 'mit Licht gestellt'); assert.match(T.welt.blatt.text, /Wie seid ihr hier heruntergekommen/); assert.equal(S(T).zaehler.erwischt, 1);
  nimm(T, /Schon gut, wir gehen/); assert.equal(T.e.versetzt.at(-1).karte, 'personal', 'hinausgebracht in den Personalgang');
  const B = los({ zeit: '07:00', at: [72, 14] }); S(B).tasche.dosenbier = 1; M(B).licht.orange = 1e9; B.vor(1); const q = steht(B, N('nofre')); geh(B, 'tunnel', Math.floor(q.x) + 1, Math.floor(q.y)); B.welt.zu();
  B.welt.sprich(B.welt.figuren.figs.find(f => f.def.id === N('nofre')).id); nimm(B, /Dosenbier geben/); assert.equal(S(B).merk[N('nofre')].du, 1); assert.ok(aktiv(B, 'geduldet'));
  B.welt.zu(); const e = S(B).zaehler.erwischt || 0; laufe(B, 5); assert.equal(S(B).zaehler.erwischt || 0, e, 'geduldet: keiner stellt einen');
  B.welt.zu(); B.welt.sprich(B.welt.figuren.figs.find(f => f.def.id === N('nofre')).id); nimm(B, /Wo kommt man hier überall heraus/); assert.ok(M(B).kennt.includes('strandbar'));
  const W = K.REG.wachen?.get?.(N('aufsicht')) || [...(K.REG.wachen || [])].find(w => w.id === N('aufsicht')); assert.ok(JSON.stringify(W.ausser).includes('kittel'));
});
test('Sammlung „Unter Tage“: jeder Eintrag hat einen Weg, ab 13 Einträgen gibt es den Helm (zählt als Kittel); „Man hört“ führt erst zur Kellertür, dann zum Plan', () => {
  const Sm = K.REG.sammlungen.get('tunnel-unter-tage'); assert.equal(Sm.name, 'Unter Tage'); assert.ok(Sm.eintraege.length >= 25);
  const T = los({ karte: 'out', at: [70, 60] }); let g = K.REG.pakete.get('tunnel').gehoert(T.welt.kontext()); assert.equal(g.length, 1); assert.equal(g[0].ort, 'personal.gang'); assert.match(g[0].text, /Keller · Technik/);
  S(T).flags[N('drin')] = true; g = K.REG.pakete.get('tunnel').gehoert(T.welt.kontext()); assert.equal(g[0].ort, 'tunnel.werkstatt'); S(T).tasche[N('plan')] = 1; assert.equal(K.REG.pakete.get('tunnel').gehoert(T.welt.kontext()).length, 0);
  const k = T.welt.kontext(); for (const e of Sm.eintraege.slice(0, 13)) K.wirke({ sammle: { 'tunnel-unter-tage': e.id } }, k); T.e.t += 16; T.welt.takt(16);
  assert.equal(K.hat(S(T), N('helm')), 1, 'Belohnung ab 13'); assert.ok(K.REG.dinge.get(N('helm')).tags.includes('kittel'));
  const U = los(); geh(U, 'tunnel', 76, 59); U.vor(1); assert.ok(hatte(U, 'r-luftschutz') && S(U).flags[N('drin')], 'Räume zählen beim Betreten');
});
