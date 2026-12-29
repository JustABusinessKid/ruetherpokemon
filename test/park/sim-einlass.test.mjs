// Einlass am Stahltor: 3.600 je Stunde, damit mittags wirklich 10.000 Gäste im Park sind (Sebi, 29.12.2026). Module gaeste und leitung, allein und zusammen; dazu die Helfer am Tor aus betrieb.
// Messwerte stehen als Diagnose in der Ausgabe von node --test.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../../js/park/sim/gaeste/index.js';
import * as L from '../../js/park/sim/leitung/index.js';
import * as B from '../../js/park/sim/betrieb/index.js';
import { EINLASS_JE_STUNDE, SPITZENTAG } from '../../js/park/sim/einlass.js';
import { EINLASS_JE_MINUTE, GEDULD, WETTER } from '../../js/park/sim/leitung/modell.js';
import { PARK, ctxNeu, laufe, uhr } from './sim-hilfe.mjs';

const { AUFTRAG, ANNAHMEN } = G, SEEDS = [1, 2, 3], MODI = ['simulation', 'casual'], MIT = { gaeste: [G], leitung: [L], zusammen: [L, G] };
// Ein Tag, Minute für Minute, leitung vor gaeste wie in docs/park/sim.md, beide lesen einander. art null: der Kalender entscheidet (Tag 6 Samstag, Tag 7 Sonntag). ruf: Zufriedenheit der drei Vortage.
function tag(mit, art, { seed = 1, modus = 'casual', wetter = null, nr = 1, ruf = 100, je } = {}) {
  let gl = null; const l = mit !== 'gaeste' && L.neu(PARK, seed), g = mit !== 'leitung' && G.neu(PARK, seed), ctx = ctxNeu({ modus, seed, lagen: { leitung: () => l ? L.lage(l, ctx) : null, gaeste: () => g ? gl ??= G.lage(g) : null } });
  const r = { l, g, ctx, vorMax: 0, voll: 0, tor: 0, kasse: 0, stunde: 0, mittag: {}, uneins: 0 }, ein = [], zu = [];
  if (l && ruf < 100) l.tage = [3, 2, 1].map(vor => ({ tag: nr - vor, gaeste: 1, umsatz: 0, zufriedenheit: ruf }));
  if (g && art) G.befehl(g, { art: 'tagart', wert: art }, ctx);
  if (l && art) L.befehl(l, { art: 'saison', sorte: art, tag: nr }, ctx);
  if (l && wetter) L.befehl(l, { art: 'wetter', sorte: wetter, tag: nr }, ctx);
  for (let m = 0; m < 1440; m++) {
    for (const M of MIT[mit]) M.tick(M === L ? l : g, { tag: nr, minute: m, dt: 1 }, ctx);
    if (m % 5 === 4) gl = null; je?.(m, r);
    if (l && g) { zu.push(G.lage(g).einlass.grund === 'voll'); if (m >= 545 && m < 1130 && !zu.slice(-6).includes(L.lage(l, ctx).einlass === 'stopp')) r.uneins++; }      // leitung fragt alle fünf Minuten: Ihr Stand des Tors ist einer der letzten fünf Minuten
    if (m === 719) r.mittag = { gaeste: g ? g.n.drin : null, leitung: l ? L.lage(l, ctx).gaeste.imPark : null };
    if (g) { r.vorMax = Math.max(r.vorMax, g.n.vor); if (g.n.vor > AUFTRAG.wartezone) r.voll++; if (!g.ein.stopp) r.tor = Math.max(r.tor, g.ein.wz); ein.push(g.n.eingelassen); r.stunde = Math.max(r.stunde, g.n.eingelassen - (ein[m - 60] ?? 0)); }
    if (l) { const x = L.lage(l, ctx); assert.ok(x.gaeste.imPark <= AUFTRAG.voll); if (x.einlass !== 'stopp') r.kasse = Math.max(r.kasse, x.gaeste.kasseMinuten); if (x.gaeste.kasse > AUFTRAG.wartezone) r.voll++; }
  }
  r.wann = art => ctx.ereignisse.filter(e => e.art === art).length;
  if (g) assert.deepEqual(G.pruefe(g, ctx), []); if (l) assert.deepEqual(L.pruefe(l, ctx), []);
  return r;
}
const mittags = r => Object.values(r.mittag).filter(x => x !== null);

test('Ein Wert für beide Module: 3.600 je Stunde auf drei Achsen', t => {
  assert.equal(EINLASS_JE_STUNDE, 3600); assert.equal(AUFTRAG.einlassProStunde, EINLASS_JE_STUNDE); assert.equal(EINLASS_JE_MINUTE * 60, EINLASS_JE_STUNDE);
  assert.deepEqual(ANNAHMEN.achsen, [40, 15, 5], 'je Minute: doppelt so viele Spuren wie mit 1.800');
  const r = tag('gaeste', 'spitze'); assert.equal(G.lage(r.g, r.ctx).einlass.proStunde, EINLASS_JE_STUNDE);
  assert.ok(r.stunde <= EINLASS_JE_STUNDE + 3 * ANNAHMEN.kohorte && r.stunde > 3170, `${r.stunde} in der stärksten Stunde`);
  t.diagnostic(`stärkste Stunde am Spitzentag: ${r.stunde} eingelassen, höchstens ${EINLASS_JE_STUNDE}`);
});

for (const mit of Object.keys(MIT)) test(`Spitzentag, ${mit}: um 12 Uhr zwischen 9.900 und 10.000 im Park, Stopp und Freigabe, Wartezone hält`, t => {
  const werte = [], vor = [], tor = [], stand = [], stopps = [];
  for (const seed of SEEDS) for (const modus of MODI) { const r = tag(mit, 'spitze', { seed, modus }), wo = `${mit}, Seed ${seed}, ${modus}`;
    for (const n of mittags(r)) { assert.ok(n >= 9900 && n <= 10000, `${wo}: um 12 Uhr ${n}`); werte.push(n); }
    assert.equal(r.voll, 0, `${wo}: ${r.voll} Minuten mehr als ${AUFTRAG.wartezone} vor dem Tor`);
    if (r.g) { assert.ok(r.wann('gaeste-einlassstopp') >= 1 && r.wann('gaeste-einlass-offen') >= 1, wo); assert.ok(r.tor <= 15, `${wo}: ohne Stopp ${r.tor} Minuten`); assert.ok(r.g.sum.torMax <= ANNAHMEN.geduldVorTor + 5, `${wo}: ${r.g.sum.torMax} Minuten`); vor.push(r.vorMax); tor.push(r.tor); stand.push(r.g.sum.torMax); stopps.push(r.wann('gaeste-einlassstopp')); }
    if (r.l && r.g) { assert.equal(r.wann('leitung-einlassstopp') + r.wann('leitung-einlass-frei'), 0, `${wo}: Ein Tor, eine Stimme`); assert.equal(r.uneins, 0, `${wo}: ${r.uneins} Minuten lang nennt leitung einen Stand des Tors, den gaeste in den letzten fünf Minuten nicht hatte`); }
    if (r.l) { assert.ok(r.g || r.wann('leitung-einlassstopp') >= 1 && r.wann('leitung-einlass-frei') >= 1, wo); assert.ok(r.kasse <= 15, `${wo}: ohne Stopp ${r.kasse} Minuten`); assert.ok(r.l.bericht.kasseMinuten <= 2 * GEDULD + 1, `${wo}: ${r.l.bericht.kasseMinuten} Minuten`); vor.push(Math.round(r.kasse * EINLASS_JE_MINUTE)); tor.push(r.kasse); stand.push(r.l.bericht.kasseMinuten); if (!r.g) stopps.push(r.wann('leitung-einlassstopp')); } }
  t.diagnostic(`12 Uhr ${Math.min(...werte)} bis ${Math.max(...werte)} Gäste; vor dem Tor höchstens ${Math.max(...vor)}; längste Wartezeit am Tor ohne Stopp ${Math.max(...tor)} Minuten, im Stopp ${Math.max(...stand)} Minuten; ${Math.min(...stopps)} bis ${Math.max(...stopps)} Stopps am Tag`);
});

test('Samstag und Sonntag aus dem Kalender, jedes Wetter, auch mit dem schlechtesten Ruf: um 12 Uhr zwischen 9.900 und 10.000', t => {
  const zeilen = [], W = Object.keys(WETTER);
  for (const [nr, wetter, ruf] of [[6, null], [7, null], ...W.map(w => [6, w]), ...W.map(w => [6, w, 0])]) { const r = tag('zusammen', null, { nr, wetter, ruf }), n = mittags(r); if (ruf === 0) assert.equal(r.l.heute.fz, 0.8, 'Treue am Boden'); assert.ok(n.every(x => x >= 9900 && x <= 10000), `Tag ${nr}, ${wetter}, Ruf ${ruf}: ${n}`); zeilen.push(`Tag ${nr}${wetter ? ' ' + wetter : ''}${ruf === 0 ? ', Treue 0,8' : ''} ${n.join(' und ')}`); }
  t.diagnostic(`gaeste und leitung um 12 Uhr: ${zeilen.join('; ')}`);
});

test('Werktag, Nebensaison und Event bleiben, was sie sind: Tageszahl gleich, kein Stopp, kurze Wartezeit', t => {
  // Mittag: gaeste zählt rund 500 Hotelgäste mit; der Rahmen folgt aus der Ankunftskurve (72 Prozent bis 12 Uhr), leitung rechnet ohne sie und mit ihrem Dreieck (54 Prozent). Laufen beide zusammen, zählt nur gaeste: leitung nennt dessen Stand, hier höchstens fünf Minuten alt (gl)
  for (const [art, soll] of [['haupt', 8500], ['neben', 3500], ['event', 6500]]) { const zahlen = { gaeste: [], leitung: [] }, warten = [];
    for (const mit of Object.keys(MIT)) for (const seed of SEEDS) for (const modus of MODI) { const r = tag(mit, art, { seed, modus, wetter: 'sonne' }), wo = `${art}, ${mit}, Seed ${seed}, ${modus}`;
      if (r.g) { assert.equal(r.g.n.gekommen, soll, wo); assert.equal(r.g.n.eingelassen, soll, wo); assert.ok(Math.abs(r.mittag.gaeste - r.g.n.hotel - 0.72 * soll) < 0.02 * soll, `${wo}: ${r.mittag.gaeste}`); assert.ok(r.g.sum.torMax <= 15, `${wo}: ${r.g.sum.torMax} Minuten`); assert.equal(r.voll, 0, wo); zahlen.gaeste.push(r.mittag.gaeste); warten.push(r.g.sum.torMax); }
      if (r.l) { assert.equal(r.l.bericht.gaeste, soll, wo); if (r.g) assert.ok(Math.abs(r.mittag.leitung - r.mittag.gaeste) <= 5 * EINLASS_JE_MINUTE, `${wo}: ${r.mittag.leitung} statt ${r.mittag.gaeste}`); else assert.ok(Math.abs(r.mittag.leitung - 0.536 * soll) < 0.02 * soll, `${wo}: ${r.mittag.leitung}`); assert.ok(r.l.bericht.kasseMinuten <= 15, wo); zahlen.leitung.push(r.mittag.leitung); }
      assert.equal(r.wann('gaeste-einlassstopp') + r.wann('leitung-einlassstopp'), 0, wo); }
    t.diagnostic(`${art}, ${soll} am Tag: um 12 Uhr gaeste ${Math.min(...zahlen.gaeste)} bis ${Math.max(...zahlen.gaeste)}, leitung ${Math.min(...zahlen.leitung)} bis ${Math.max(...zahlen.leitung)}; längste Wartezeit am Tor ${Math.max(...warten)} Minuten`); }
});

test('Ausverkauft heißt ausverkauft: Halber Eintritt bringt am Spitzentag nicht mehr Gäste, dreifacher weniger', () => {
  const mit = eintritt => { const ctx = ctxNeu({ lagen: { leitung: { tag: 1, preise: { erwachsene: eintritt } } } }), z = G.neu(PARK, 1); G.befehl(z, { art: 'tagart', wert: 'spitze' }, ctx); laufe(G, z, ctx); return z.n.gekommen; };
  assert.equal(mit(30), SPITZENTAG.karten); assert.equal(mit(59), SPITZENTAG.karten); assert.ok(mit(177) < SPITZENTAG.karten);
});

test('Wer im Einlassstopp steht, wartet: Die Dauer des Stopps zählt im Bericht, in der Lage und im Abzug für die Schlange', t => {
  const r = tag('leitung', 'spitze', { wetter: 'sonne', je: (m, { l, ctx }) => { if (m === 780) { const x = L.lage(l, ctx); assert.equal(x.einlass, 'stopp'); assert.ok(x.gaeste.kasseMinuten > 50, `${x.gaeste.kasseMinuten} Minuten`); assert.equal(x.zufriedenheit.abzuege.kasse, 10); } } }), b = r.l.bericht, werktag = tag('leitung', 'haupt', { wetter: 'sonne' }).l.bericht;
  assert.ok(b.kasseMinuten > 60 && b.abzuege.kasse > 1, `${b.kasseMinuten} Minuten, Abzug ${b.abzuege.kasse}`); assert.equal(werktag.abzuege.kasse, 0);
  const z = tag('zusammen', 'spitze', { wetter: 'sonne' }), l = L.lage(z.l, z.ctx).bericht; assert.ok(l.kasseMinuten > 45 && Math.abs(l.kasseMinuten - z.g.sum.torMax) <= 5, `leitung ${l.kasseMinuten}, gaeste ${z.g.sum.torMax} Minuten`); assert.ok(l.abzuege.kasse > 1);
  t.diagnostic(`Spitzentag, leitung allein: ${b.kasseMinuten} Minuten, Abzug ${b.abzuege.kasse}, Zufriedenheit ${b.zufriedenheit}; mit gaeste: ${l.kasseMinuten} Minuten, Abzug ${l.abzuege.kasse}, Zufriedenheit ${l.zufriedenheit}`);
});

test('Räumung um 12 Uhr am Spitzentag: unter 25 Minuten, und nirgends wird es rot, auch ohne die Notausgänge 3 und 4', t => {
  for (const [name, zu] of [['alle Ausgänge offen', []], ['Notausgang 3 und 4 zu', [3, 4]]]) { const min = [], dichte = [];
    for (let seed = 1; seed <= 12; seed++) { const ctx = ctxNeu({ modus: MODI[seed % 2], seed }), z = G.neu(PARK, seed); G.befehl(z, { art: 'tagart', wert: 'spitze' }, ctx); laufe(G, z, ctx, { minuten: 720 }); assert.ok(z.n.drin >= 9900);
      G.befehl(z, { art: 'raeumung' }, ctx); for (const e of zu) assert.ok(G.befehl(z, { art: 'sperren', abschnitt: G.NETZ.ausgaenge[e].ab }, ctx).ok); let d = 0, m = 720;
      for (; m < 760 && G.lage(z).raeumung.laeuft; m++) { G.tick(z, { tag: 1, minute: m, dt: 1 }, ctx); for (const a of G.lage(z).abschnitte) if (a.art !== 'notgasse' && a.dichte > d) d = a.dichte; }
      const r = G.lage(z).raeumung; assert.equal(z.n.drin, 0, `${name}, Seed ${seed}`); assert.ok(r.leerNachMinuten <= AUFTRAG.raeumungZiel); assert.ok(d < AUFTRAG.rot, `${name}, Seed ${seed}: ${d} Personen je m²`); assert.deepEqual(G.pruefe(z, ctx), []); min.push(r.leerNachMinuten); dichte.push(d); }
    t.diagnostic(`${name}, 12 Läufe: leer nach ${Math.min(...min)} bis ${Math.max(...min)} Minuten, höchste Dichte ${Math.max(...dichte)}`); }
});

// Wie weit kommt ein Helfer in einer Minute? Gemessen ab dem Aufbruch zum Stahltor, auch noch nach der Rückkehr.
function schritte() { const wo = new Map(), war = new Set(); let weit = 0; return { sieh(z) { for (const p of B.personal(z)) { const a = wo.get(p.id); if (p.station === 'einlass' && p.stamm !== 'einlass' && !p.stamm.startsWith('springer')) war.add(p.id); if (a && war.has(p.id)) weit = Math.max(weit, Math.hypot(p.ort[0] - a.ort[0], p.ort[1] - a.ort[1])); wo.set(p.id, p); } }, get weit() { return weit; } }; }

test('Morgens am Tor: 12 Helfer, deren Station noch zu ist; sie gehen hin und zurück, um 12 Uhr stehen alle 395 an ihrem Platz', t => {
  let weit = 0;
  for (const modus of MODI) for (const seed of SEEDS) { const ctx = ctxNeu({ modus, seed }), z = B.neu(PARK, seed), da = {}, S = schritte(); let krank = 0;
    for (let m = 0; m < 840; m++) { B.tick(z, { tag: 1, minute: m, dt: 1 }, ctx); if (m < 520) continue; S.sieh(z); if (m % 5) continue; const l = B.lage(z, ctx), e = l.stationen.einlass; da[m] = e.ist; krank = e.krank; assert.deepEqual(B.pruefe(z, ctx), [], uhr(m));
      const helfer = l.personal.leihen.filter(x => x.nach === 'einlass' && !x.von.startsWith('springer')), n = helfer.reduce((a, x) => a + x.zahl, 0);
      for (const { von } of helfer) assert.ok(l.betriebe[von] ? !l.betriebe[von].offen : !l.staende.offen, `${uhr(m)}: ${von} hilft am Tor und hat selbst offen`);
      if (m >= 550 && m < 710) assert.ok(e.ist >= 24 - e.krank, `${uhr(m)}: ${e.ist} am Tor`);
      if (m >= 710) assert.equal(n, 0, `${uhr(m)}: alle Helfer sind zurück`);
      if (m >= 720) assert.equal(l.personal.soll, 395); }
    assert.ok(S.weit > 20 && S.weit <= 80, `Seed ${seed}, ${modus}: Ein Helfer springt ${Math.round(S.weit)} m`); weit = Math.max(weit, S.weit);
    if (modus === 'casual') t.diagnostic(`Seed ${seed}: am Tor um 8:55 ${da[535]}, um 9:15 ${da[555]}, um 11:00 ${da[660]}, um 12:00 ${da[720]} Leute, krank gemeldet ${krank}`); }
  // Öffnet der Parkleiter das Kesselhaus schon um 10 Uhr, gehen dessen Leute sofort zurück an den Herd, andere springen ein
  const ctx = ctxNeu({ seed: 1 }), z = B.neu(PARK, 1); laufe(B, z, ctx, { minuten: 600 }); const vorher = B.lage(z, ctx); assert.ok(vorher.personal.leihen.some(x => x.von === 'kesselhaus' && x.nach === 'einlass'));
  assert.ok(B.befehl(z, { art: 'oeffnen', betrieb: 'kesselhaus' }, ctx).ok); const S = schritte(); S.sieh(z); for (let m = 600; m < 610; m++) { B.tick(z, { tag: 1, minute: m, dt: 1 }, ctx); S.sieh(z); assert.deepEqual(B.pruefe(z, ctx), [], uhr(m)); } const l = B.lage(z, ctx);
  assert.ok(S.weit <= 80, `Zurück an den Herd: Ein Helfer springt ${Math.round(S.weit)} m`); t.diagnostic(`größter Schritt eines Helfers zwischen 8:40 und 14 Uhr: ${Math.round(weit)} m je Minute`);
  assert.ok(!l.personal.leihen.some(x => x.von === 'kesselhaus' && x.nach === 'einlass')); assert.equal(l.stationen.kesselhaus.fehlt, l.stationen.kesselhaus.krank); assert.ok(l.stationen.einlass.ist >= 24 - l.stationen.einlass.krank);
  // dt = 1 und dt = 30 gleich
  const lauf = dt => { const c = ctxNeu({ seed: 5 }), s = B.neu(PARK, 5); laufe(B, s, c, { dt }); return JSON.stringify(s); }; assert.equal(lauf(30), lauf(1));
});
