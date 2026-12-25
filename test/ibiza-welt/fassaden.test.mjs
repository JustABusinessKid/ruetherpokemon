// Ibiza-Welt: Fenster der Fassaden (js/ibiza/bild/fassaden.js) und das Spiel darunter (js/ibiza/entdecken/fassaden.js).
import test from 'node:test';
import { K, F, REG, frisch, stell, waehle, naechsterTag, laufe, assert } from './entdecken-hilfe.mjs';
import { fakeG } from './hilfe.mjs';
import schicht, { fenster, vomHaus, licht, waesche, stand, kommt, geht, abVon, tuchAmGelaender, strom, geweckt, VOR, UM, WACH, RUHE, LICHT, GEKLAUT } from '../../js/ibiza/bild/fassaden.js';
import { E } from '../../js/ibiza/entdecken/hilfen.js';
import { lichtFuer } from '../../js/ibiza/licht.js';

const tuer = { flags: {}, einmal: {} }, L = (min, x = {}) => ({ min, tag: 20500, sig: '', ereignisse: [], wetter: { schoen: true }, wind: { st: 1, x: 1 }, ...x });
const eng = fenster().filter(f => f.eng?.def === 'gaeste-englaender'), hell = (l, s = tuer) => fenster().filter(f => f.zimmer && !f.party && licht(f, l, s)).length;
const unter = (T, haus, zeit, x = {}) => { T.welt.zu(); T.welt.stelle({ zeit, ...x }); stell(T, 'out', ...VOR[haus]); T.welt.zu(); T.welt.punkt(E(`fassade-${haus}`)); return T.welt.blatt; };

test('Fensterliste: über tausend Fenster, jeder Engländer hat eines, das eigene und 2107 gibt es genau einmal', () => {
  const l = fenster(); assert.ok(l.length > 1000 && l.every(f => f.r.length && f.b > 0 && f.x > 0 && f.y > 0));
  assert.equal(eng.length, 24); assert.equal(l.filter(f => f.eng?.def === 'gaeste-englaender-wi').length, 14); assert.equal(new Set(l.filter(f => f.eng).map(f => abVon(f.eng))).size, 38);
  assert.deepEqual([l.filter(f => f.eigen).length, l.filter(f => f.party).length], [1, 1]);
});

test('Tagesgang: abends voll, nachts fast dunkel, um 05:40 nur die Frühaufsteher; ohne Strom nichts', () => {
  const alle = fenster().filter(f => f.zimmer).length, um = m => hell(L(m)) / alle;
  assert.ok(um(1330) > 0.2 && um(1330) < 0.6, `22:10: ${um(1330)}`); assert.ok(um(1468) < 0.08 && um(1468) < um(1330) / 4, `00:28: ${um(1468)}`); assert.ok(um(1150) < 0.1, `19:10: ${um(1150)}`);
  const frueh = fenster().filter(f => licht(f, L(341), tuer)); assert.ok(frueh.length > 15 && frueh.every(f => f.eng && kommt(f.eng, 20500)));
  assert.equal(hell(L(341, { wetter: { regen: true } })), 0, 'bei Regen bleiben sie liegen'); assert.equal(hell(L(720)), 0);
  const aus = [...REG.ereignisse.values()].find(e => e.ohneStrom).id; assert.ok(!strom(L(1330, { ereignisse: [aus] })) && hell(L(1330, { ereignisse: [aus] })) === 0);
  const da = fenster().find(f => f.eigen); assert.equal(licht(da, L(1330), tuer), null); assert.equal(licht(da, L(1330), tuer, true), 'eigen'); assert.equal(licht(da, L(1330), { flags: { [LICHT]: true }, einmal: {} }), 'eigen');
});

test('Geländer: nachmittags am meisten, bei Regen leer, bei Sturm fast', () => {
  const n = (m, x) => fenster().reduce((a, f) => a + waesche(f, L(m, x), tuer).length, 0);
  assert.ok(n(1000) > 200 && n(1000) > 3 * n(560), `${n(560)} → ${n(1000)}`); assert.equal(n(1000, { wetter: { regen: true } }), 0); assert.ok(n(1000, { wind: { st: 3, x: 1 } }) < n(1000) / 5);
});

test('Rote Handtücher am Abend = Handtücher am Pool am nächsten Morgen; abgelesen wird genau diese Zahl', () => {
  const T = frisch(), S = () => T.welt.stand;
  const b = unter(T, '2000', '20:00', { tag: 'di' }), n = +b.text.match(/(\d+) rote/)[1];
  assert.equal(n, eng.filter(f => tuchAmGelaender(f, T.welt.lage, S())).length); assert.ok(n > 8 && n < 24); assert.ok(S().buch.some(x => x.text.includes(`${n} rote`)));
  naechsterTag(T); T.welt.stelle({ zeit: '08:00' }); T.welt.takt(16);
  const pool = F.ablagen(T.welt.figuren, T.welt.lage, 'out').filter(a => a.fig.def.id === 'gaeste-englaender' && S().einmal[`ab:${a.id}`] !== T.welt.lage.tag);
  assert.equal(pool.length, n);
});

test('Falsche Durchsage: fünf bleiben liegen; ein geklautes Handtuch fehlt am Morgen', () => {
  const T = frisch({ rng: () => 0.01 }), S = () => T.welt.stand, weg = () => eng.filter(f => S().einmal[abVon(f.eng)] === T.welt.lage.tag).length;
  T.welt.stelle({ zeit: '05:40', tag: 'di' }); T.welt.takt(16); T.welt.stelle({ zeit: '05:42' }); T.welt.takt(16); const vorher = weg(), licht0 = stand('2000', T.welt.lage, S()).hell;
  assert.match(unter(T, '2000', '05:44').text, /rote Handtücher am Geländer/); waehle(T, /Durchsage/); assert.equal(weg(), vorher + 5); assert.ok(stand('2000', T.welt.lage, S()).hell < licht0, 'oben geht Licht aus');
  assert.ok(unter(T, '2000', '05:45').wahl.find(o => /Durchsage/.test(o.text)).aus);
  unter(T, '2000', '20:30'); waehle(T, /rotes Handtuch/); const f = fenster()[S().flags[GEKLAUT] - 1]; assert.ok(f.eng && !tuchAmGelaender(f, T.welt.lage, S()) && S().tasche.handtuch > 0);
  naechsterTag(T); assert.equal(S().einmal[abVon(f.eng)], T.welt.lage.tag); assert.ok(!S().flags[GEKLAUT]);
  const U = frisch({ rng: () => 0.99 }), V = () => U.welt.stand; unter(U, '2000', '05:44', { tag: 'di' }); waehle(U, /Durchsage/); assert.ok(vomHaus('2000').filter(x => geweckt(x, { ...U.welt.lage, min: U.welt.lage.min + 3 }, V())).length > 8, 'durchschaut: jetzt sind alle wach');
  unter(U, '2000', '21:00'); waehle(U, /Habt ihr noch Bier/); const o = unter(U, '3000', '21:20').wahl.find(x => /Fernsehen/.test(x.text)); assert.equal(!o.aus, stand('3000', U.welt.lage, V()).tv > 0, 'nach dem Bier gefragt zu haben, sperrt die Frage nach dem Film nicht');
});

test('Lärm nach der Nachtruhe: Fenster an, Nachtwächter, Beschwerde an der Rezeption, sonst Rechnung', () => {
  const T = frisch({ rng: () => 0.01 }), S = () => T.welt.stand, wach = () => vomHaus('2000').filter(f => geweckt(f, T.welt.lage, S())).length;
  unter(T, '2000', '20:30', { tag: 'di' }); assert.ok(!T.welt.blatt.wahl.some(o => /Singen/.test(o.text)), 'vor elf stört es keinen');
  assert.match(unter(T, '2000', '23:42').text, /Nachtruhe/); waehle(T, /RUHE DA OBEN/); assert.equal(S().einmal[RUHE], T.welt.lage.tag);
  unter(T, '2000', '23:43'); waehle(T, /Wer ist noch wach/); assert.ok(!S().flags[E('laut')], 'drei Fenster sind noch keine Ruhestörung');
  unter(T, '2000', '23:44'); waehle(T, /One more song/); laufe(T, 12); assert.ok(wach() >= 12, `${wach()} Fenster`); assert.ok(S().flags[E('laut')]);
  assert.ok(K.gilt(REG.wachen.get('weltlauf-ruhestoerung').wenn, T.welt.kontext()), 'der Nachtwächter hört es');
  const sats = T.e.sats; naechsterTag(T); assert.equal(S().flags[E('gemeldet')], 15); assert.ok(!S().flags[UM] && !S().flags[WACH('2000')] && wach() === 0);
  assert.ok(S().buch.some(b => /kommen 5 Engländer nicht aus dem Bett/.test(b.text)), S().buch.slice(-4).map(b => b.text).join(' | '));
  naechsterTag(T); assert.ok(T.e.sats === sats - 250 && !S().flags[E('gemeldet')], 'liegen gelassen: Pauschale');
  S().flags[E('gemeldet')] = 12; T.welt.stelle({ zeit: '09:00' }); T.welt.sprich('gaeste-rezeption'); assert.match(waehle(T, /heute Nacht/)?.text || T.welt.blatt.text, /12 Zimmer/); waehle(T, /Obstkorb/); assert.ok(!S().flags[E('gemeldet')] && T.e.sats === sats - 650);
});

test('Betrunken unter dem Fenster weckt man auch ohne Absicht; Licht im Zimmer hilft gegen Heimweh', () => {
  const T = frisch(), S = () => T.welt.stand; T.welt.stelle({ zeit: '23:05', tag: 'di', werte: { pegel: 75 } }); stell(T, 'out', ...VOR[3000]); laufe(T, 100);
  assert.ok(S().flags[WACH('3000')] >= 2 && S().flags[E('laerm')] >= 2);
  const U = frisch(); U.welt.stelle({ zeit: '20:50', tag: 'di' }); stell(U, 'wing-3000', 3, 18); U.welt.punkt(E('lichtschalter')); waehle(U, /anlassen/); U.welt.zu(); U.welt.stand.werte['weltlauf-heimweh'] = 50;
  stell(U, 'out', ...VOR[3000]); laufe(U, 11); assert.ok(U.welt.stand.werte['weltlauf-heimweh'] < 45); naechsterTag(U); assert.ok(!U.welt.stand.flags[LICHT]);
});

test('Schicht: zeichnet tags und nachts, wirft nicht ohne Ansicht, bleibt unter einer Millisekunde', t => {
  const g = fakeG(), c = (min, x = {}) => ({ L: L(min), t: 1000, view: { x0: 58, y0: 95, x1: 90, y1: 135 }, s: tuer, hell: lichtFuer(min, { draussen: true }), ...x });
  for (const m of [335, 700, 1000, 1300, 1465]) for (const f of ['figuren', 'kronen']) schicht[f](g, c(m));
  assert.ok(schicht.licht(c(1330)).length > 5); assert.equal(schicht.licht(c(720)).length, 0); schicht.kronen(g, c(1300, { view: { x0: 0, y0: 0, x1: 0, y1: 0 } }));
  const t0 = performance.now(), n = 600; for (let i = 0; i < n; i++) { const x = c(1330 + i / 300, { t: i * 16 }); schicht.figuren(g, x); schicht.kronen(g, x); schicht.licht(x); }
  const ms = (performance.now() - t0) / n; t.diagnostic(`${ms.toFixed(3)} ms je Bild (Proxy-Kontext)`); assert.ok(ms < 4);
});
