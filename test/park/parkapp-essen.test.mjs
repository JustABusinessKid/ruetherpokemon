// Park-App und Küche: ein Bestand für Vorbestellung und Tische, dieselben Speisen und Zeiten an Tür, App, Karte und in der Simulation, alles auf dem Eigentümerzettel
import test from 'node:test';
import assert from 'node:assert/strict';
import { los } from './parkapp-hilfe.mjs';
import { ORTE } from './hilfe.mjs';
import * as F from '../../js/ibiza/figuren.js';
import { REG, karte, zugang } from '../../js/ibiza/kern.js';
import { park, offen } from '../../js/park/simwelt.js';
import { summe, zeilen } from '../../js/park/kueche/zettel.js';
import { LOKALE, speisen, lokalLage, uhr } from '../../js/park/parkapp/daten.js';
import { TISCHE } from '../../js/park/parkapp/essen.js';

const min = T => T.welt.lage.min, auf = T => { if (T.welt.blatt?.dann) T.welt.weiter(); };
const holt = l => (l.abholung.wer ? `kueche-${l.id}-${l.abholung.wer}` : `kueche-${l.id}-holt`), zettel = T => zeilen(T.welt.kontext()).join(' | ');
test('Speisekarten: Die App liest die Karte des Lokals, jedes hat ein vegetarisches Gericht, Allergene sind benannt', () => {
  const T = los({ zeit: '12:30' }), k = T.welt.kontext(); assert.equal(LOKALE.length, 16);
  for (const l of LOKALE) { const S = speisen(k, l), K = REG.karten.get(`kueche-${l.id}`); assert.deepEqual(S.map(p => [p.id, p.euro]), K.posten.filter(p => p.euro > 0).map(p => [p.id, p.euro]), l.id); assert.ok(S.some(p => p.veg), `${l.id}: nichts Vegetarisches`); for (const p of S) assert.ok(p.euro > 0 && p.text && Array.isArray(p.drin), `${l.id}: ${p.name}`); }
  assert.ok(LOKALE.flatMap(l => speisen(k, l)).filter(p => p.drin.length).length > 30);
});
test('Öffnungszeiten: Tür, App, Karte und Simulation sagen zu jeder halben Stunde dasselbe', () => {
  const T = los({ zeit: '06:30' }), anders = [];
  for (let m = 390; m < 1440; m += 30) { T.welt.stelle({ zeit: uhr(m) }); T.vor(0); const k = T.welt.kontext(), B = park(k).lies('betrieb').betriebe;
    for (const l of LOKALE) { const Z = B[l.sim].zeiten.map(z => z.split(' bis ').map(t => +t.slice(0, 2) * 60 + +t.slice(3))), soll = offen(k, l.name).offen, plan = Z.some(([a, b]) => m >= a && m < b), app = lokalLage(k, l), tuer = zugang(l.theke, k).art !== 'zu', q = karte(`kueche-${l.id}`, k); assert.deepEqual(app.zeiten, Z, l.id); if (app.offen !== soll || tuer !== soll || (q.zugang.art !== 'zu') !== soll || (soll && !plan)) anders.push(`${uhr(m)} ${l.id}: Simulation ${soll}, App ${app.offen}, Tür ${tuer}, Karte ${q.zugang.art ?? 'offen'} ${app.grund}`); } }
  assert.deepEqual(anders, []);
});
test('Vorbestellen: Korb, Abholzeit, Zettel, Nachricht, Abholung bei der Figur, hier essen', () => {
  const T = los({ zeit: '12:00' }); T.app('lokal', { lokal: 'kesselhaus' }); let b = T.welt.blatt; assert.ok(b.offen && b.zeiten.length > 3, JSON.stringify([b.offen, b.grund, b.zeiten]));
  const p = b.posten.find(q => !q.aus); T.tu('plus', p.id); T.tu('plus', p.id); T.tu('plus', p.id); T.tu('minus', p.id); T.tu('um', b.zeiten[1].um); assert.equal(T.welt.blatt.summe, p.euro * 2); T.bild();
  const um = b.zeiten[1].um, sats = T.e.sats; T.tu('bestelle'); assert.match(T.welt.blatt.sagt, /Abholung um/); T.bild(); assert.equal(T.kueche().best.length, 1); assert.equal(T.e.sats, sats, 'nichts wird einzeln abgebucht'); assert.equal(summe(T.welt.kontext()), p.euro * 2); assert.match(T.app('zettel'), /Kesselhaus/);
  T.hin('park-kesselhaus.theke', 'abholung'); T.rede('kueche-kesselhaus-holt'); assert.match(T.sag('Ist unsere Bestellung fertig?').text, /in Arbeit/);
  T.welt.zu(); while (min(T) <= um) T.vor(1); assert.ok(T.e.gesagt.some(t => /steht bereit \(Kesselhaus\)/.test(t)), T.e.gesagt.slice(-4).join(' | '));
  const satt = T.welt.stand.werte.satt; assert.match(T.rede('kueche-kesselhaus-holt').text, /Auf die Minute/); T.sag('Hier essen'); assert.equal(T.kueche().best.length, 0); assert.ok(T.welt.stand.werte.satt > satt); assert.equal(T.welt.stand.zaehler['kueche-abgeholt'], 1); assert.equal(summe(T.welt.kontext()), p.euro * 2, 'steht nur einmal auf dem Zettel');
  assert.ok(T.welt.stand.alben['kueche-stempel']['kueche-st-kesselhaus'] != null, 'auch abgeholt zählt als dort gegessen');
});
test('Zu spät: erst kalt, dann räumt die Küche ab; einpacken geht, und die Familie schreibt dazu', () => {
  const T = los({ zeit: '12:00' }), bestell = () => { T.app('lokal', { lokal: 'hafenkneipe' }); const p = T.welt.blatt.posten.find(q => !q.aus); T.tu('plus', p.id); T.tu('bestelle'); T.welt.zu(); return T.kueche().best.at(-1).um; };
  T.hin('park-hafenkneipe.abholfenster', 'abholung'); let um = bestell(); while (min(T) <= um + 50) T.vor(1); assert.match(T.rede('kueche-hafenkneipe-holt').text, /aufgehört zu dampfen/); T.sag('Einpacken'); assert.equal(T.welt.stand.tasche['kueche-tuete'], 1);
  um = bestell(); while (min(T) <= um + 122) T.vor(1); assert.equal(T.kueche().best.length, 0); assert.ok(T.e.gesagt.some(t => /selbst gegessen/.test(t))); assert.ok(T.st().chat.some(c => /lässt Essen nicht warten/.test(c.text)));
});
test('Jede Abholung hat genau eine Figur, die zur Öffnungszeit nah am Fenster steht und in die App führt', () => {
  for (const l of LOKALE.filter(q => q.holt)) { const [a, b] = l.zeiten.at(-1).map(t => +t.slice(0, 2) * 60 + +t.slice(3)), z = Math.min(Math.max(a + 30, 545), b - 20), T = los({ zeit: uhr(z) }), f = T.welt.figuren.figs.find(q => q.id === holt(l)); assert.ok(f, l.id); const O = ORTE[l.holt]; T.hin(l.holt, l.abholung.platz); const p = F.stand(T.welt.figuren, f, T.welt.lage), d = Math.hypot(p.x - T.v.u.x, p.y - T.v.u.y);
    assert.ok(p.karte === O.map && d < 4.2, `${l.id}: ${p.karte}, ${d.toFixed(1)} Felder weg`); assert.ok(!/küche/i.test(O.name), `${l.id} holt man in der Küche ab`);
    T.rede(holt(l)); T.sag('Etwas vorbestellen'); assert.equal(T.welt.blatt.form, 'parkapp-app'); assert.equal(T.welt.blatt.id, l.id); }
});
test('Tisch: in der App reserviert, bei Madame Zineb gültig, mit Leihsakko zum Tisch, die Karte auf den Zettel', () => {
  const T = los({ zeit: '16:30' }); T.app('tisch', { lokal: 'tempelsaal' }); const z = T.welt.blatt.zeiten; assert.ok(z.length > 4); assert.ok(z.some(t => t.voll) && z.some(t => !t.voll)); const um = z.find(t => !t.voll).um;
  T.tu('leute', 3); T.tu('reserviere', um); assert.equal(T.kueche().tisch.n, 3); assert.match(T.bild(), /Leihsakko/); T.tu('reserviere', z.find(t => t.voll).um); assert.equal(T.kueche().tisch.um, um);
  T.welt.zu(); while (min(T) < um - 14) T.vor(1); assert.ok(T.e.gesagt.some(t => /Euer Tisch \(Tempelsaal\)/.test(t))); assert.equal(T.welt.stand.flags['ziel-ort'], 'park-pyramide.empfang'); while (min(T) < um) T.vor(1);
  T.hin('park-pyramide.empfang', 'theke'); assert.match(T.rede('kueche-tempelsaal-maitre').text, /Garderobe/); T.sag('Sakkos leihen'); assert.equal(T.welt.stand.an.oben, 'kueche-leihsakko'); T.sag('Zum Tisch, bitte.'); auf(T);
  assert.equal(T.kueche().tisch.da, true); assert.equal(T.welt.stand.zaehler['kueche-am-tisch'], 1); assert.equal(T.welt.blatt?.id, 'kueche-tempelsaal', JSON.stringify(T.welt.blatt)?.slice(0, 200));
  const S = T.e.sats; T.welt.bestelle('kueche-ts-tajine'); T.vor(15); assert.equal(T.e.sats, S, 'am Tisch wird nichts abgebucht'); assert.match(zettel(T), /Tajine.*Tempelsaal/);
});
test('Am Empfang reserviert steht in der App; Kajüte und Forschungsstation bringen an den Tisch', () => {
  const T = los({ zeit: '16:00' }); T.hin('park-pyramide.empfang', 'theke'); T.rede('kueche-tempelsaal-maitre'); T.welt.waehle(T.welt.blatt.wahl.findIndex(w => /^Tisch um/.test(w.text))); T.welt.zu(); assert.match(T.app('tisch', { lokal: 'tempelsaal' }), /Tempelsaal, \d\d:\d\d Uhr/); T.tu('storno', 't'); assert.equal(T.kueche().tisch, null);
  for (const [id, wer] of [['kajuete', 'empfang'], ['forschungsstation', 'empfang']]) { T.welt.stelle({ zeit: '17:20' }); T.app('tisch', { lokal: id }); const um = T.welt.blatt.zeiten.find(t => !t.voll).um; T.tu('reserviere', um); T.welt.zu(); T.welt.stelle({ zeit: uhr(um - 5) }); T.hin(LOKALE.find(l => l.id === id).theke, 'personal', 'empfang'); T.kueche().tisch.da = false; assert.match(T.rede(`kueche-${id}-${wer}`).text, /Ich gehe vor/, id); T.sag('Mitgehen'); auf(T); assert.equal(T.welt.blatt?.id, `kueche-${id}`); T.welt.zu(); }
});
test('Tisch verfällt nach einer halben Stunde; Premium findet immer einen', () => {
  const T = los({ zeit: '16:30' }); T.app('tisch', { lokal: 'kajuete' }); const um = T.welt.blatt.zeiten.find(t => !t.voll).um; T.tu('reserviere', um); T.welt.zu(); while (min(T) < um + 32) T.vor(1); assert.equal(T.kueche().tisch.weg, true); assert.ok(T.e.gesagt.some(t => /weitergegeben/.test(t))); T.app('start'); assert.ok(!T.welt.blatt.dran.some(q => q.art === 'tische'));
  const P = los({ zeit: '10:30' }); P.app('tickets'); P.tu('kaufe', 'premium'); assert.equal(P.st().karte?.art, 'premium'); P.welt.zu(); P.welt.stelle({ zeit: '16:30' }); P.vor(1); let n = 0; for (const l of TISCHE) { P.app('tisch', { lokal: l.id }); n += P.welt.blatt.zeiten.length; assert.ok(P.welt.blatt.zeiten.every(t => !t.voll), l.id); } assert.ok(n > 12, 'Zeiten sind da'); // gekauft wird morgens: Nachmittags ist das Kontingent weg
});
test('Premium und VIP: Preis auf dem Zettel, fünf Fenster, kurze Wartezeit, Lounge auch ohne Gold, Tour mit Begleitung unter die Erde', () => {
  const T = los({ zeit: '11:00' }); T.welt.stand.band = 'blau'; assert.equal(zugang('park-premium-lounge.bar', T.welt.kontext()).ok, false); T.app('tickets'); assert.equal(T.welt.blatt.premium.euro, 45); assert.equal(T.welt.blatt.vip.euro, 200); T.tu('kaufe', 'premium'); assert.match(zettel(T), /Premium Day \(Park-App\), 45 €/); T.bild();
  T.app('bahn', { bahn: 'dive' }); assert.equal(T.welt.blatt.hoechstens, 5); assert.ok(T.welt.blatt.slots[0].um - min(T) <= 15);
  assert.equal(zugang('park-premium-lounge.bar', T.welt.kontext()).ok, true); const L = karte('kueche-lounge', T.welt.kontext()); assert.ok(L.posten.length > 3 && L.posten.every(p => !p.aus && !p.sats), 'in der Lounge ist alles enthalten');
  T.app('tickets'); T.tu('kaufe', 'vip'); assert.equal(T.st().karte.art, 'vip'); T.hin('park.verteilerplatz', 'treff'); T.rede('parkapp-begleitung'); T.sag('Hinter die Kulissen');
  assert.equal(T.e.versetzt.at(-1).karte, 'park-gaenge'); assert.equal(T.st().karte.tour, 1);
  const an = () => { const v = T.e.versetzt.at(-1); if (T.welt.karte !== v.karte) { T.v = T.view(v.karte, v.x, v.y, 3); } T.welt.takt(16); };
  for (let i = 1; i <= 5; i++) { an(); assert.equal(T.welt.blatt?.art, 'rede', `Station ${i}`); assert.match(T.welt.blatt.name, /Tillmann/); assert.equal(T.st().karte.tour, i); if (i < 5) T.sag('Zur nächsten Station'); }
  T.sag('„Achtung“ sagen'); assert.equal(T.welt.stand.zaehler['parkapp-tour'], 1); T.sag('Nach oben'); assert.equal(T.e.versetzt.at(-1).karte, 'park'); T.v = T.view('park', 255, 360, 3); T.welt.takt(16); assert.notEqual(T.welt.blatt?.name, 'Frau Tillmann');
  T.rede('parkapp-einlass-inka'); assert.match(T.welt.blatt.text, /Sofortzugang/);
});
test('Die Nacht räumt auf: Bestellung, Tisch und Tageskarte sind weg, der Zettel liegt im Tagesbericht, kein Sat fehlt', () => {
  const T = los({ zeit: '18:00', sats: 900 }), tag = T.welt.lage.tag; T.app('lokal', { lokal: 'kesselhaus' }); T.tu('plus', T.welt.blatt.posten.find(q => !q.aus).id); T.tu('bestelle'); T.app('tisch', { lokal: 'kajuete' }); T.tu('reserviere', T.welt.blatt.zeiten.find(t => !t.voll).um); T.st().karte = { art: 'premium', tag, tour: 0 }; const S = summe(T.welt.kontext()), sats = T.e.sats; T.welt.zu();
  for (let i = 0; i < 60 && T.welt.lage.tag === tag; i++) T.vor(20); assert.notEqual(T.welt.lage.tag, tag); T.vor(1);
  assert.deepEqual([T.kueche().best.length, T.kueche().tisch, T.st().karte], [0, null, null]); assert.equal(T.kueche().tage.at(-1).summe, S); assert.ok(T.e.sats >= sats);
});
