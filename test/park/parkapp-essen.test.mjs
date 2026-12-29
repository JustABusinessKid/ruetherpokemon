// Park-App: Vorbestellen mit Abholzeit, Tische, Tickets, Rechnung
import test from 'node:test';
import assert from 'node:assert/strict';
import { los } from './parkapp-hilfe.mjs';
import { ORTE } from './hilfe.mjs';
import * as F from '../../js/ibiza/figuren.js';
import { LOKALE, speisen, satsVon, uhr } from '../../js/park/parkapp/daten.js';
import { TISCHE } from '../../js/park/parkapp/essen.js';

const min = T => T.welt.lage.min;
test('Speisekarten: jedes Lokal hat ein vegetarisches Gericht, Text und Preis, Allergene sind benannt', () => {
  const T = los({ zeit: '12:30' }), k = T.welt.kontext();
  for (const l of LOKALE) { const S = speisen(k, l); assert.ok(S.length, l.id); assert.ok(S.some(p => p.veg), `${l.id}: nichts Vegetarisches`); for (const p of S) { assert.ok(p.euro > 0 && p.text, `${l.id}: ${p.name}`); assert.ok(p.wirkung); } }
  assert.ok(LOKALE.flatMap(l => speisen(k, l)).filter(p => p.drin.length).length > 30);
});
test('Vorbestellen: Korb, Abholzeit, Rechnung, Nachricht, Abholung bei der Figur, hier essen', () => {
  const T = los({ zeit: '12:00' }); T.app('lokal', { lokal: 'kesselhaus' }); let b = T.welt.blatt; assert.ok(b.offen && b.zeiten.length > 3, JSON.stringify([b.offen, b.grund, b.zeiten]));
  const p = b.posten.find(q => !q.aus); T.tu('plus', p.id); T.tu('plus', p.id); T.tu('plus', p.id); T.tu('minus', p.id); T.tu('um', b.zeiten[1].um); assert.equal(T.welt.blatt.summe, p.euro * 2); T.bild();
  const um = b.zeiten[1].um, sats = T.e.sats; T.tu('bestelle'); assert.match(T.welt.blatt.sagt, /Abholung um/); T.bild(); assert.equal(T.st().best.length, 1); assert.equal(T.e.sats, sats, 'nichts wird einzeln abgebucht'); assert.equal(T.st().rechnung[0].euro, p.euro * 2);
  T.hin('park-kesselhaus.theke', 'abholung'); assert.match(T.rede('parkapp-holt-kesselhaus').text, /in Arbeit/);
  T.welt.zu(); while (min(T) <= um) T.vor(1); assert.ok(T.e.gesagt.some(t => /steht im .* bereit/.test(t)), T.e.gesagt.slice(-4).join(' | '));
  const satt = T.welt.stand.werte.satt; assert.match(T.rede('parkapp-holt-kesselhaus').text, /Auf die Minute/); T.sag('Hier essen'); assert.equal(T.st().best.length, 0); assert.ok(T.welt.stand.werte.satt > satt); assert.equal(T.welt.stand.zaehler['parkapp-abgeholt'], 1);
});
test('Zu spät: erst kalt, dann räumt die Küche ab; einpacken geht', () => {
  const T = los({ zeit: '12:00' }), bestell = () => { T.app('lokal', { lokal: 'hafenkneipe' }); const p = T.welt.blatt.posten.find(q => !q.aus); T.tu('plus', p.id); T.tu('bestelle'); T.welt.zu(); return T.st().best.at(-1).um; };
  T.hin('park-hafenkneipe.abholfenster', 'abholung'); let um = bestell(); while (min(T) <= um + 50) T.vor(1); assert.match(T.rede('parkapp-holt-hafenkneipe').text, /aufgehört zu dampfen/); T.sag('Einpacken'); assert.equal(T.welt.stand.tasche['parkapp-tuete'], 1);
  um = bestell(); while (min(T) <= um + 122) T.vor(1); assert.equal(T.st().best.length, 0); assert.ok(T.e.gesagt.some(t => /selbst gegessen/.test(t)));
});
test('Jede Abholfigur steht zur Öffnungszeit an ihrem Fenster und spricht', () => {
  for (const l of LOKALE) { const [a, b] = l.zeiten.at(-1), z = Math.min(Math.max(a + 30, 545), b - 20); const T = los({ zeit: uhr(z) }); const f = T.welt.figuren.figs.find(q => q.id === `parkapp-holt-${l.id}` || q.def.id === `parkapp-holt-${l.id}`); assert.ok(f, l.id); const p = F.stand(T.welt.figuren, f, T.welt.lage), O = ORTE[l.holt]; assert.ok(p && p.karte === O.map && p.x >= O.rect[0] && p.x <= O.rect[2] + 1 && p.y >= O.rect[1] && p.y <= O.rect[3] + 1, `${l.id}: ${JSON.stringify([p?.karte, p?.x, p?.y])} statt ${l.holt}`); assert.ok(!/küche/i.test(O.name), `${l.id} holt man in der Küche ab`); T.hin(l.holt, l.steht || 'abholung'); const r = T.rede(`parkapp-holt-${l.id}`); assert.ok(r.text, l.id); T.sag('In der App bestellen'); assert.equal(T.welt.blatt.form, 'parkapp-app'); assert.equal(T.welt.blatt.id, l.id); }
});
test('Tisch: reservieren, Dresscode mit Leihjacke, zum Tisch, Karte auf die Rechnung; die Nacht holt die Jacke', () => {
  const T = los({ zeit: '16:30' }); T.app('tisch', { lokal: 'tempelsaal' }); const z = T.welt.blatt.zeiten; assert.ok(z.length > 4); assert.ok(z.some(t => t.voll) && z.some(t => !t.voll)); const um = z.find(t => !t.voll).um;
  T.tu('leute', 3); T.tu('reserviere', um); assert.equal(T.st().tisch.n, 3); assert.match(T.bild(), /Dresscode/); T.tu('reserviere', z.find(t => t.voll).um); assert.equal(T.st().tisch.um, um);
  T.welt.zu(); while (min(T) < um - 9) T.vor(1); assert.ok(T.e.gesagt.some(t => /Euer Tisch im Lokal/.test(t))); assert.equal(T.welt.stand.flags['ziel-ort'], 'park-pyramide.tempelsaal');
  T.hin('park-pyramide.empfang', 'personal'); const b = T.rede('parkapp-tisch-tempelsaal'); assert.match(b.text, /Leihjacken/); T.sag('Leihjacke anziehen'); assert.equal(T.welt.stand.an.oben, 'parkapp-leihjacke'); T.sag('Mitgehen'); T.v = T.view('park-pyramide', 25, 20, 3); T.vor(0); if (T.welt.blatt?.dann) T.welt.weiter();
  assert.equal(T.st().tisch.da, true); assert.equal(T.welt.stand.zaehler['parkapp-am-tisch'], 1);
  const S = T.e.sats; if (T.welt.blatt?.art !== 'karte') T.welt.oeffneKarte('parkapp-tisch-tempelsaal'); assert.equal(T.welt.blatt.art, 'karte'); for (const p of T.welt.blatt.posten.filter(p => p.euro)) assert.equal(p.rechnung, satsVon(T.welt.kontext(), p.euro), 'die Tischkarte nennt denselben Betrag wie die App'); assert.ok(T.welt.blatt.posten.some(p => p.rechnung > 0)); T.welt.bestelle(T.welt.blatt.posten[0].id); T.vor(4); assert.equal(T.e.sats, S, 'am Tisch wird nichts abgebucht'); assert.ok(T.st().rechnung.length >= 1);
  T.app('rechnung'); const offen = T.welt.blatt.sats; T.tu('zahle'); assert.equal(T.e.sats, S - offen); assert.equal(T.st().rechnung.length, 0); T.bild();
});
test('Tisch verfällt nach einer halben Stunde; Premium findet immer einen', () => {
  const T = los({ zeit: '16:30' }); T.app('tisch', { lokal: 'kajuete' }); const um = T.welt.blatt.zeiten.find(t => !t.voll).um; T.tu('reserviere', um); T.welt.zu(); while (min(T) < um + 32) T.vor(1); assert.equal(T.st().tisch, null); assert.ok(T.e.gesagt.some(t => /weitergegeben/.test(t)));
  const P = los({ zeit: '10:30' }); P.app('tickets'); P.tu('kaufe', 'premium'); assert.equal(P.st().karte?.art, 'premium'); P.welt.zu(); P.welt.stelle({ zeit: '16:30' }); P.vor(1); let n = 0; for (const l of TISCHE) { P.app('tisch', { lokal: l.id }); n += P.welt.blatt.zeiten.length; assert.ok(P.welt.blatt.zeiten.every(t => !t.voll), l.id); } assert.ok(n > 12, 'Zeiten sind da'); // gekauft wird morgens: Nachmittags ist das Kontingent weg
});
test('Premium und VIP: Preis auf der Rechnung, fünf Fenster, kurze Wartezeit, Lounge, Tour mit Begleitung unter die Erde', () => {
  const T = los({ zeit: '11:00' }); T.app('tickets'); assert.equal(T.welt.blatt.premium.euro, 45); assert.equal(T.welt.blatt.vip.euro, 200); T.tu('kaufe', 'premium'); assert.equal(T.st().rechnung[0].euro, 45); T.bild();
  T.app('bahn', { bahn: 'dive' }); assert.equal(T.welt.blatt.hoechstens, 5); assert.ok(T.welt.blatt.slots[0].um - min(T) <= 15);
  T.hin('park-premium-lounge.bar', 'personal'); T.rede('parkapp-lounge'); T.sag('Heiße Schokolade'); assert.equal(T.welt.stand.zaehler['parkapp-lounge'], 1); assert.match(T.rede('parkapp-lounge').text, /morgen/);
  T.app('tickets'); T.tu('kaufe', 'vip'); assert.equal(T.st().karte.art, 'vip'); T.hin('park.verteilerplatz', 'treff'); T.rede('parkapp-begleitung'); T.sag('Hinter die Kulissen');
  assert.equal(T.e.versetzt.at(-1).karte, 'park-gaenge'); assert.equal(T.st().karte.tour, 1);
  const an = () => { const v = T.e.versetzt.at(-1); if (T.welt.karte !== v.karte) { T.v = T.view(v.karte, v.x, v.y, 3); } T.welt.takt(16); };
  for (let i = 1; i <= 5; i++) { an(); assert.equal(T.welt.blatt?.art, 'rede', `Station ${i}`); assert.match(T.welt.blatt.name, /Kessler/); assert.equal(T.st().karte.tour, i); if (i < 5) T.sag('Zur nächsten Station'); }
  T.sag('„Achtung“ sagen'); assert.equal(T.welt.stand.zaehler['parkapp-tour'], 1); T.sag('Nach oben'); assert.equal(T.e.versetzt.at(-1).karte, 'park'); T.v = T.view('park', 255, 360, 3); T.welt.takt(16); assert.notEqual(T.welt.blatt?.name, 'Frau Kessler');
  T.rede('parkapp-einlass-inka'); assert.match(T.welt.blatt.text, /Sofortzugang/);
});
test('Die Nacht bucht die Rechnung ab; fehlen Sats, bleibt sie stehen', () => {
  for (const [sats, bleibt] of [[900000, false], [3, true]]) {
    const T = los({ zeit: '18:00', sats }); T.st().rechnung.push({ was: 'Probe', euro: 40, tag: T.welt.lage.tag }); T.st().karte = { art: 'premium', tag: T.welt.lage.tag, tour: 0 }; const S = satsVon(T.welt.kontext(), 40);
    const tag = T.welt.lage.tag; for (let i = 0; i < 60 && T.welt.lage.tag === tag; i++) T.vor(20); assert.notEqual(T.welt.lage.tag, tag); T.vor(1);
    assert.equal(T.st().rechnung.length, bleibt ? 1 : 0); if (!bleibt) assert.ok(T.e.sats <= sats - S); assert.equal(T.st().karte, null); assert.ok(T.e.gesagt.some(t => (bleibt ? /noch offen/ : /in einem Stück/).test(t)));
  }
});
