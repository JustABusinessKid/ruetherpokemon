// Park-Simulation, Modul leitung (docs/park/sim.md, docs/park/sim-leitung.md). Die Tests messen und nennen den Messwert (t.diagnostic).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as L from '../../js/park/sim/leitung/index.js';
import { LISTE, KONTINGENT, SAISON, GLEICHZEITIG, AUSGABE, ZIMMERPREIS, OEFFNUNG, FRIST, ABZUG, GRENZE, STUFEN, ZEITEN, MONAT, SATS_JE_EURO, kenn, preisindex } from '../../js/park/sim/leitung/modell.js';
import { SPRUECHE, ANLAESSE, WER } from '../../js/park/sim/leitung/sprueche.js';
import { fuehle } from '../../js/park/sim/leitung/fuehler.js';
import { PARK, ctxNeu, laufe, rngVon } from './sim-hilfe.mjs';

const K = kenn(PARK);
const arten = (ctx, art) => ctx.ereignisse.filter(e => e.art === art);
const fest = (z, ctx, tag = 1, saison = 'hauptsaison', wetter = 'sonne') => { L.befehl(z, { art: 'saison', sorte: saison, tag }, ctx); L.befehl(z, { art: 'wetter', sorte: wetter, tag }, ctx); };
// Ein Tag mit fester Vorgabe (Hauptsaison, Sonne). tu(z, ctx) vor dem Tag, um[minute](z, ctx) zur Parkminute
function tag(tu, { seed = 1, modus = 'simulation', dt = 30, lagen = {}, um = {}, saison, wetter } = {}) {
  const ctx = ctxNeu({ modus, seed, lagen }), z = L.neu(PARK, seed);
  fest(z, ctx, 1, saison, wetter);
  tu?.(z, ctx);
  laufe(L, z, ctx, { dt, vor: t => um[t.minute]?.(z, ctx) });
  return { z, ctx, b: z.bericht };
}
const vorlage = (sorte, kennung = sorte, mehr = {}) => ({ art: 'vorlage', modul: 'betrieb', kennung, sorte, ort: 'kesselhaus', text: `Vorlage ${kennung}`, befehl: { art: sorte, ziel: kennung }, ...mehr });
const endlich = (o, pfad = '') => Object.entries(o ?? {}).flatMap(([k, x]) => (typeof x === 'number' ? (Number.isFinite(x) ? [] : [pfad + k]) : x && typeof x === 'object' ? endlich(x, `${pfad}${k}.`) : []));
const eintritt = (z, ctx, faktor) => { for (const k of ['erwachsene', 'kinder', 'familie']) L.befehl(z, { art: 'preis', was: k, wert: LISTE[k] * faktor }, ctx); };

test('Schnittstelle laut Vertrag, BEFEHLE vollständig', () => {
  assert.equal(L.MODUL, 'leitung');
  for (const f of ['neu', 'tick', 'befehl', 'lage', 'pruefe']) assert.equal(typeof L[f], 'function', f);
  const ctx = ctxNeu(), z = L.neu(PARK, 1);
  assert.deepEqual(L.pruefe(z, ctx), []);
  for (const [art, text] of Object.entries(L.BEFEHLE)) {
    assert.ok(typeof text === 'string' && text.length > 20, `Kurzbeschreibung: ${art}`);
    const r = L.befehl(z, { art }, ctx); // ohne Angaben: abgelehnt oder harmlos, nie ein Absturz
    assert.equal(typeof r.ok, 'boolean', art); assert.equal(typeof r.text, 'string', art);
  }
  for (const b of [null, {}, { art: 'gibtsnicht' }, { art: 'constructor' }, { art: 'preis', was: 'constructor', wert: 1 }, { art: 'preisstufe', betrieb: 'constructor', stufe: 3 }, { art: 'plus70', was: '__proto__' }, { art: 'wetter', sorte: 'toString' }, { art: 'saison', sorte: 'constructor' }, { art: 'kontingent', was: 'valueOf', wert: 3 }]) assert.equal(L.befehl(z, b, ctx).ok, false, JSON.stringify(b));
  assert.deepEqual(L.pruefe(z, ctx), []);
  const l = L.lage(z, ctx);
  for (const k of ['modus', 'preise', 'sats', 'betriebe', 'kontingent', 'gaeste', 'auslastung', 'umsatz', 'zufriedenheit', 'qualitaet', 'entscheidungen', 'bericht', 'bilanz', 'oeffnung', 'einlassgrenze', 'tagart', 'wetter']) assert.ok(k in l, `lage.${k}`);
  assert.deepEqual(endlich(l), []);
});

test('Zahlen der Dokumente stehen unverändert im Modell', t => {
  assert.deepEqual(LISTE, { erwachsene: 59, kinder: 42, familie: 185, jahreskarte: 150, premium: 45, vip: 200, parken: 6 });
  assert.deepEqual(KONTINGENT, { premium: 200, vip: 5 });
  assert.deepEqual(SAISON, { hauptsaison: 8500, nebensaison: 3500, event: 6500 });
  assert.deepEqual([GLEICHZEITIG, AUSGABE.gastro, AUSGABE.shops, ZIMMERPREIS.hafenhotel, ZIMMERPREIS.polarhotel], [10000, 24, 12, 220, 340]);
  assert.deepEqual(OEFFNUNG, { von: 540, bis: 1200 });
  assert.deepEqual(K.zimmer, { hafenhotel: 150, polarhotel: 80 });
  assert.deepEqual([K.stellplaetze, K.proStunde, K.infopunkte], [3500, 10630, 8]);
  assert.deepEqual(K.unterkuenfte.map(u => u.preis), PARK.unterkuenfte.map(u => u.preis));
  assert.equal(K.unterkuenfte.length, 11);
  const gastro = K.betriebe.filter(b => b.art === 'gastro'), shops = K.betriebe.filter(b => b.art === 'shop');
  assert.deepEqual([gastro.length, shops.length], [17, 4]);
  for (const liste of [gastro, shops]) assert.ok(Math.abs(liste.reduce((a, b) => a + b.anteil, 0) - 1) < 1e-9);
  for (const b of K.betriebe) assert.ok(ZEITEN[b.id], `Öffnungszeit für ${b.name} (${b.id})`);
  assert.equal(new Set(K.betriebe.map(b => b.id)).size, 21);
  const z = L.neu(PARK, 1), l = L.lage(z, ctxNeu());
  for (const k in LISTE) assert.deepEqual([l.preise[k], l.sats[k], l.listenpreise[k]], [LISTE[k], LISTE[k] * SATS_JE_EURO, LISTE[k]]);
  assert.deepEqual([l.preise.gastro, l.preise.shop, l.sats.gastro, l.tagart, l.oeffnung], [24, 12, 24 * SATS_JE_EURO, 'haupt', { von: 540, bis: 1200 }], 'was das Modul gaeste liest');
  t.diagnostic(`Betriebe: ${gastro.length} Gastronomie, ${shops.length} Shops; mit Ort in PARK: ${K.betriebe.filter(b => b.ort).length}`);
});

test('Standardtag: 8.500 Gäste, 24 und 12 Euro je Gast, Park offen', t => {
  const { z, ctx, b } = tag();
  assert.equal(b.gaeste, 8500);
  assert.ok(Math.abs(b.sparten.gastro / b.gaeste - AUSGABE.gastro) < 0.01 && Math.abs(b.sparten.shops / b.gaeste - AUSGABE.shops) < 0.01);
  assert.equal(b.hotels.hafenhotel + b.hotels.polarhotel > 0 && b.sparten.hotels > 0, true);
  assert.deepEqual([b.premium, b.vip], [200, 5]);
  assert.deepEqual(L.pruefe(z, ctx), []); assert.deepEqual(endlich(b), []);
  assert.equal(arten(ctx, 'leitung-tagesbericht').length, 1);
  assert.ok(b.satz && WER[b.satz.wer] && b.satz.text, 'ein Satz der Familie');
  assert.equal(b.sats, Math.round(b.umsatz * SATS_JE_EURO));
  t.diagnostic(`Standardtag: ${b.gaeste} Gäste, ${b.gleichzeitig} gleichzeitig (Auslastung ${b.auslastung}), Umsatz ${b.umsatz} Euro = ${b.sats} Sats, je Gast Gastronomie ${(b.sparten.gastro / b.gaeste).toFixed(2)} und Shops ${(b.sparten.shops / b.gaeste).toFixed(2)} Euro, Kasse höchstens ${b.kasseMinuten} min, Zufriedenheit ${b.zufriedenheit}`);
  t.diagnostic(`Sparten: ${JSON.stringify(b.sparten)}`);
  const spitze = tag(null, { saison: 'spitze' }).b, neben = tag(null, { saison: 'nebensaison' }).b, ereignis = tag(null, { saison: 'event' }).b;
  assert.deepEqual([neben.gaeste, ereignis.gaeste], [3500, 6500]);
  assert.ok(spitze.gleichzeitig <= GLEICHZEITIG && spitze.gleichzeitig > 0.95 * GLEICHZEITIG, `Spitzentag: ${spitze.gleichzeitig} gleichzeitig`);
  t.diagnostic(`Spitzentag: ${spitze.gaeste} Gäste, ${spitze.gleichzeitig} gleichzeitig, Kasse höchstens ${spitze.kasseMinuten} min, abgewiesen ${spitze.abgewiesen}, Zufriedenheit ${spitze.zufriedenheit}; Nebensaison ${neben.gaeste}, Event ${ereignis.gaeste}`);
  // Wochenende ist Spitzentag (Tag 6 und 7), Wetter kommt aus dem Tages-Seed
  const c2 = ctxNeu(), z2 = L.neu(PARK, 3);
  for (let n = 1; n <= 7; n++) laufe(L, z2, c2, { tag: n });
  assert.deepEqual(arten(c2, 'leitung-tagesbericht').map(e => e.bericht.saison), ['hauptsaison', 'hauptsaison', 'hauptsaison', 'hauptsaison', 'hauptsaison', 'spitze', 'spitze']);
});

test('Preise wirken in die erwartete Richtung', t => {
  const reihe = [0.5, 0.75, 1, 1.3, 1.7, 2.5, 3].map(f => ({ f, ...tag((z, ctx) => eintritt(z, ctx, f)).b }));
  for (let i = 1; i < reihe.length; i++) {
    const boden = reihe[i - 1].gaeste <= 0.25 * 8500 + 1; // ab hier kommt das letzte Viertel, gleich wie teuer
    assert.ok(boden ? reihe[i].gaeste === reihe[i - 1].gaeste : reihe[i].gaeste < reihe[i - 1].gaeste, `teurer, weniger Gäste (${reihe[i].f})`);
    assert.ok(reihe[i].kasseMinuten <= reihe[i - 1].kasseMinuten, 'teurer, kürzere Schlange an den Kassen');
    assert.ok(boden || (reihe[i].sparten.gastro < reihe[i - 1].sparten.gastro && reihe[i].sparten.shops < reihe[i - 1].sparten.shops), 'weniger Gäste, weniger Nebenumsatz');
    assert.ok(reihe[i].abzuege.preis >= reihe[i - 1].abzuege.preis, 'teurer, mehr Abzug für den Preis');
  }
  assert.ok(reihe[4].gaeste > 0.25 * 8500 + 1, 'plus 70 Prozent liegt noch über dem Boden');
  const liste = reihe[2];
  assert.ok(reihe[0].kasseMinuten > liste.kasseMinuten, 'halber Preis: sichtbar längere Schlange an den Kassen');
  assert.ok(liste.umsatz > reihe[0].umsatz && liste.umsatz > reihe.at(-1).umsatz, 'die Listenpreise schlagen beide Enden');
  assert.ok(reihe.at(-1).gaeste >= 0.25 * 8500 - 1, 'auch zum dreifachen Preis kommt ein Viertel');
  for (const r of reihe) t.diagnostic(`Eintritt × ${r.f}: ${r.gaeste} Gäste, Kasse ${r.kasseMinuten} min, Umsatz ${Math.round(r.umsatz)} Euro (Eintritt ${Math.round(r.sparten.eintritt)}), Zufriedenheit ${r.zufriedenheit}, Abzug Preis ${r.abzuege.preis}`);

  // Parken, Jahreskarte, Premium, VIP
  const mit = (was, f, o) => tag((z, ctx) => L.befehl(z, { art: 'preis', was, wert: LISTE[was] * f }, ctx), o).b;
  assert.ok(mit('parken', 3).gaeste < liste.gaeste && mit('parken', 0.5).gaeste > liste.gaeste, 'Parken wirkt auf den Andrang');
  assert.ok(mit('jahreskarte', 2).sparten.eintritt < liste.sparten.eintritt && mit('jahreskarte', 0.5).sparten.eintritt < liste.sparten.eintritt, 'Jahreskarte: 150 Euro bringen am meisten');
  const neben = tag(null, { saison: 'nebensaison' }).b, o = { saison: 'nebensaison' };
  assert.ok(mit('premium', 1.5, o).premium < neben.premium && mit('premium', 0.6, o).premium > neben.premium, 'Premium: teurer, weniger Plätze verkauft');
  assert.ok(mit('vip', 2.5, o).vip < neben.vip, 'VIP: teurer, weniger Plätze verkauft');
  assert.ok(mit('premium', 1.4).sparten.premium > liste.sparten.premium, 'ausverkauftes Kontingent: der höhere Preis bringt mehr');
  t.diagnostic(`Premium in der Nebensaison: ${mit('premium', 0.6, o).premium} / ${neben.premium} / ${mit('premium', 1.5, o).premium} Plätze bei 27 / 45 / 67,50 Euro; VIP ${neben.vip} → ${mit('vip', 2.5, o).vip} bei 500 Euro`);

  // Preisstufe je Betrieb: Menge fällt mit dem Preis, der Zweig spürt es
  const stufen = [1, 2, 3, 4, 5].map(s => tag((z, ctx) => { for (const b of K.betriebe) assert.ok(L.befehl(z, { art: 'preisstufe', betrieb: b.id, stufe: s }, ctx).ok); }).b);
  for (let i = 1; i < 5; i++) assert.ok(stufen[i].abzuege.preis > stufen[i - 1].abzuege.preis, 'höhere Stufe, mehr Abzug');
  assert.ok(stufen[2].sparten.shops > stufen[0].sparten.shops && stufen[2].sparten.shops > stufen[4].sparten.shops, 'Shops: Listenpreis bringt am meisten');
  assert.ok(stufen[0].sparten.gastro < stufen[2].sparten.gastro, 'Gastronomie: billig bringt weniger');
  t.diagnostic(`Preisstufen 1 bis 5 überall: Gastronomie ${stufen.map(b => Math.round(b.sparten.gastro)).join(' / ')} Euro, Shops ${stufen.map(b => Math.round(b.sparten.shops)).join(' / ')} Euro`);
  const einer = tag((z, ctx) => L.befehl(z, { art: 'preisstufe', betrieb: 'kesselhaus', stufe: 5 }, ctx));
  assert.equal(L.lage(einer.z, einer.ctx).betriebe.kesselhaus.stufe, 5);
  assert.equal(L.lage(einer.z, einer.ctx).betriebe.hafenkneipe.stufe, 3);
  assert.notEqual(einer.b.sparten.gastro, liste.sparten.gastro);

  // mitten am Tag: der Andrang reagiert sofort
  const mittags = tag(null, { um: { 600: (z, ctx) => eintritt(z, ctx, 2) } }).b;
  assert.ok(mittags.gaeste < liste.gaeste && mittags.gaeste > reihe[5].gaeste, `Preis um 10 Uhr verdoppelt: ${mittags.gaeste} Gäste`);
});

test('Preise und Stellgrößen sind begrenzt, keine Einstellung macht den Park kaputt', t => {
  const ctx = ctxNeu(), z = L.neu(PARK, 1);
  const preis = (was, b) => { const r = L.befehl(z, { art: 'preis', was, ...b }, ctx); return [r.ok, z.preise[was]]; };
  assert.deepEqual(preis('erwachsene', { wert: 1e9 }), [true, 177]);
  assert.deepEqual(preis('erwachsene', { wert: -5 }), [true, 29.5]);
  assert.deepEqual(preis('erwachsene', { wert: NaN }), [false, 29.5]);
  assert.deepEqual(preis('erwachsene', { wert: Infinity }), [false, 29.5]);
  assert.deepEqual(preis('erwachsene', { wert: '70' }), [false, 29.5]);
  assert.deepEqual(preis('erwachsene', { sats: 70 * SATS_JE_EURO }), [true, 70]);
  assert.equal(L.lage(z, ctx).sats.erwachsene, 70 * SATS_JE_EURO);
  assert.equal(L.befehl(z, { art: 'preisstufe', betrieb: 'kesselhaus', stufe: 9 }, ctx).ok, false);
  assert.equal(L.befehl(z, { art: 'preisstufe', betrieb: 'nirgends', stufe: 3 }, ctx).ok, false);
  L.befehl(z, { art: 'oeffnung', von: 0, bis: 0 }, ctx); assert.deepEqual(z.oeffnung, { von: GRENZE.von[0], bis: GRENZE.bis[0] });
  L.befehl(z, { art: 'oeffnung', von: 5000, bis: 5000 }, ctx); assert.deepEqual(z.oeffnung, { von: GRENZE.von[1], bis: GRENZE.bis[1] });
  L.befehl(z, { art: 'einlassgrenze', wert: 0 }, ctx); assert.equal(z.einlassgrenze, 3500);
  L.befehl(z, { art: 'einlassgrenze', wert: 1e9 }, ctx); assert.equal(z.einlassgrenze, 10000);
  L.befehl(z, { art: 'kontingent', was: 'premium', wert: 1e9 }, ctx); L.befehl(z, { art: 'kontingent', was: 'vip', wert: -3 }, ctx); assert.deepEqual(z.kontingent, { premium: 400, vip: 0 });
  L.befehl(z, { art: 'betriebszeit', betrieb: 'kesselhaus', von: 1400, bis: 0 }, ctx);
  assert.ok(z.betriebe.kesselhaus.bis - z.betriebe.kesselhaus.von >= GRENZE.dauer && z.betriebe.kesselhaus.bis <= GRENZE.betrieb[1], 'kein Betrieb lässt sich ganz schließen');
  L.befehl(z, { art: 'kurs', satsJeEuro: -1 }, ctx); assert.equal(z.kurs, GRENZE.kurs[0]);
  assert.deepEqual(L.pruefe(z, ctx), []);

  // das Schlimmste, was Christian einstellen kann, in beide Richtungen
  const teuer = tag((z, ctx) => {
    for (let i = 0; i < 6; i++) L.befehl(z, { art: 'plus70' }, ctx);
    L.befehl(z, { art: 'oeffnung', von: 9999, bis: 0 }, ctx); L.befehl(z, { art: 'einlassgrenze', wert: 0 }, ctx);
    for (const k in KONTINGENT) L.befehl(z, { art: 'kontingent', was: k, wert: 0 }, ctx);
    for (const b of K.betriebe) L.befehl(z, { art: 'betriebszeit', betrieb: b.id, von: 1380, bis: 0 }, ctx);
  }, { wetter: 'gewitter', saison: 'nebensaison' });
  assert.ok(teuer.b.gaeste > 0 && teuer.b.umsatz > 0 && teuer.b.sparten.eintritt > 0, 'der Park läuft');
  assert.ok(teuer.b.sparten.gastro === 0 && teuer.b.abzuege.essen > 0 && teuer.b.zufriedenheit >= 0, 'alle Küchen erst nach Parkschluss offen: kein Umsatz dort, Abzug bei den Gästen');
  assert.deepEqual(L.pruefe(teuer.z, teuer.ctx), []); assert.deepEqual(endlich(teuer.b), []);
  const billig = tag((z, ctx) => {
    for (const k in LISTE) L.befehl(z, { art: 'preis', was: k, wert: 0 }, ctx);
    for (const b of K.betriebe) L.befehl(z, { art: 'preisstufe', betrieb: b.id, stufe: 1 }, ctx);
    for (const k in KONTINGENT) L.befehl(z, { art: 'kontingent', was: k, wert: 1e6 }, ctx);
    L.befehl(z, { art: 'oeffnung', von: 0, bis: 9999 }, ctx);
  }, { saison: 'spitze' });
  assert.ok(billig.b.gleichzeitig <= GLEICHZEITIG && billig.b.umsatz > 0);
  assert.ok(arten(billig.ctx, 'leitung-einlassstopp').length > 0, 'Einlassstopp bei 10.000');
  assert.deepEqual(L.pruefe(billig.z, billig.ctx), []); assert.deepEqual(endlich(billig.b), []);
  t.diagnostic(`Alles auf Anschlag teuer (Nebensaison, Gewitter, 11 bis 17 Uhr): ${teuer.b.gaeste} Gäste, ${Math.round(teuer.b.umsatz)} Euro, Zufriedenheit ${teuer.b.zufriedenheit}`);
  t.diagnostic(`Alles auf Anschlag billig (Spitzentag, 8 bis 23 Uhr): ${billig.b.gaeste} Gäste, ${billig.b.gleichzeitig} gleichzeitig, Kasse ${billig.b.kasseMinuten} min, abgewiesen ${billig.b.abgewiesen}, ${Math.round(billig.b.umsatz)} Euro, Zufriedenheit ${billig.b.zufriedenheit}, Einlassstopps ${arten(billig.ctx, 'leitung-einlassstopp').length}`);
});

test('Wildes Spielen: beliebige Befehle in beliebiger Reihenfolge, der Park bleibt jeden Tag offen', t => {
  const r = rngVon(4711), aus = a => a[Math.floor(r() * a.length)], zahlen = [0, -1, 1, 3, 0.5, 59, 600, 1200, 1e9, -1e9, NaN, Infinity, null, undefined, '70', {}];
  const namen = [...Object.keys(LISTE), ...K.betriebe.map(b => b.id), 'alles', 'gibtsnicht', undefined], sorten = [...Object.keys(FRIST), ...Object.keys(SAISON), 'spitze', 'sonne', 'gewitter', 'quatsch'];
  let befehle = 0, ja = 0, wenig = Infinity;
  for (let lauf = 0; lauf < 25; lauf++) {
    const ctx = ctxNeu({ modus: aus(['simulation', 'casual']), seed: lauf }), z = L.neu(PARK, lauf);
    for (let n = 1; n <= 3; n++) {
      laufe(L, z, ctx, { tag: n, dt: aus([7, 30, 60]), vor: () => {
        if (r() < 0.1) ctx.modus = aus(['simulation', 'casual']);
        for (let i = 0; i < 3; i++) {
          const art = aus(Object.keys(L.BEFEHLE)), b = { art, was: aus(namen), betrieb: aus(namen), wert: aus(zahlen), sats: aus(zahlen), stufe: aus(zahlen), von: aus(zahlen), bis: aus(zahlen), id: aus([...z.offen.map(e => e.id), 0]), wahl: aus([0, 1, '', undefined]), modul: aus(['betrieb', 'bahnen']), kennung: aus(['a', 'b', 'c']), sorte: aus(sorten), tag: aus(zahlen), text: 'Probe', befehl: { art: 'probe' }, satsJeEuro: aus(zahlen) };
          const antwort = L.befehl(z, b, ctx); befehle++; ja += antwort.ok;
          assert.equal(typeof antwort.text, 'string', JSON.stringify(b));
        }
      } });
      assert.deepEqual(L.pruefe(z, ctx), [], `Lauf ${lauf}, Tag ${n}`); assert.deepEqual(endlich(L.lage(z, ctx)), []);
      assert.ok(z.bericht.gaeste > 0 && z.bericht.umsatz > 0, `Lauf ${lauf}, Tag ${n}: ${z.bericht.gaeste} Gäste`);
      wenig = Math.min(wenig, z.bericht.gaeste);
    }
    assert.deepEqual(JSON.parse(JSON.stringify(z)), z, 'Zustand ist JSON');
  }
  t.diagnostic(`${befehle} zufällige Befehle, ${ja} angenommen; der schwächste von 75 Tagen hatte ${wenig} Gäste`);
});

test('Einlassgrenze: Stopp und Freigabe, nie mehr Gäste im Park', t => {
  let hoch = 0;
  const { ctx, b } = tag((z, ctx) => L.befehl(z, { art: 'einlassgrenze', wert: 5000 }, ctx), { dt: 5, um: Object.fromEntries(Array.from({ length: 288 }, (_, i) => [i * 5, (z, c) => { hoch = Math.max(hoch, L.lage(z, c).gaeste.imPark); }])) });
  assert.ok(hoch <= 5000 && b.gleichzeitig <= 5000 && hoch > 4800, `höchstens ${hoch} im Park`);
  assert.ok(arten(ctx, 'leitung-einlassstopp').length >= 1 && arten(ctx, 'leitung-einlass-frei').length >= 1);
  assert.ok(b.gaeste < 8500 && b.kasseMinuten > 20);
  t.diagnostic(`Grenze 5.000: ${b.gaeste} Gäste, höchstens ${hoch} gleichzeitig, Kasse ${b.kasseMinuten} min, abgewiesen ${b.abgewiesen}, Stopps ${arten(ctx, 'leitung-einlassstopp').length}`);
});

test('plus 70 Prozent: einzeln, auf alles, gedeckelt, mit Spruch', () => {
  const ctx = ctxNeu(), z = L.neu(PARK, 1);
  assert.ok(L.befehl(z, { art: 'plus70', was: 'erwachsene' }, ctx).ok);
  assert.deepEqual(z.preise, { ...LISTE, erwachsene: 100.3 });
  assert.ok(L.befehl(z, { art: 'plus70', was: 'kesselhaus' }, ctx).ok);
  assert.deepEqual([z.betriebe.kesselhaus.f, z.betriebe.hafenkneipe.f], [1.7, 1]);
  assert.equal(L.befehl(z, { art: 'plus70', was: 'gibtsnicht' }, ctx).ok, false);
  L.befehl(z, { art: 'listenpreis' }, ctx);
  assert.deepEqual(z.preise, LISTE); assert.equal(z.betriebe.kesselhaus.f, 1);
  assert.ok(L.befehl(z, { art: 'plus70' }, ctx).ok);
  for (const k in LISTE) assert.equal(z.preise[k], Math.round(LISTE[k] * 170) / 100, k);
  for (const b of K.betriebe) assert.equal(z.betriebe[b.id].f, 1.7, b.id);
  const l = L.lage(z, ctx);
  assert.deepEqual([l.preise.familie, l.sats.familie, l.preise.gastro, l.preise.shop], [314.5, 345950, 40.8, 20.4]);
  assert.ok(Math.abs(l.preisindex - 1.7) < 1e-9);
  for (let i = 0; i < 4; i++) L.befehl(z, { art: 'plus70' }, ctx);
  for (const k in LISTE) assert.equal(z.preise[k], 3 * LISTE[k], `Deckel: ${k}`);
  for (const b of K.betriebe) assert.equal(z.betriebe[b.id].f, 3);
  const s = arten(ctx, 'leitung-spruch');
  assert.equal(s.length, 7); assert.ok(s.every(e => e.anlass === 'plus70' && WER[e.wer] && e.text));
  assert.equal(new Set(s.map(e => e.text)).size, 7);
  L.befehl(z, { art: 'listenpreis', was: 'vip' }, ctx); assert.deepEqual([z.preise.vip, z.preise.premium], [200, 135]);
  assert.deepEqual(L.pruefe(z, ctx), []);
});

test('Simulation: was liegen bleibt, erledigt nach der Frist der Stellvertreter, mit Abzug und Kommentar', t => {
  const ohne = tag().b;
  for (const sorte of Object.keys(FRIST)) {
    let vorFrist = null;
    const b = vorlage(sorte), { z, ctx, b: bericht } = tag(null, { dt: 1, um: {
      600: (z, ctx) => assert.ok(L.befehl(z, b, ctx).ok),
      [600 + FRIST[sorte]]: (z, ctx) => { vorFrist = { offen: L.lage(z, ctx).entscheidungen, befehle: arten(ctx, 'leitung-befehl').length }; },
    } });
    assert.equal(vorFrist.offen.length, 1, `${sorte}: bis zur Frist offen`);
    assert.deepEqual([vorFrist.offen[0].sorte, vorFrist.offen[0].frist, vorFrist.offen[0].modul, vorFrist.befehle], [sorte, 0, 'betrieb', 0]);
    const befehle = arten(ctx, 'leitung-befehl'), sv = arten(ctx, 'leitung-stellvertreter');
    assert.equal(befehle.length, 1);
    assert.deepEqual([befehle[0].modul, befehle[0].befehl, befehle[0].von], ['betrieb', b.befehl, 'stellvertreter']);
    assert.deepEqual([sv.length, sv[0].abzug, sv[0].sorte], [1, ABZUG[sorte], sorte]);
    assert.deepEqual(bericht.uebernommen.map(u => [u.sorte, u.minute]), [[sorte, 600 + FRIST[sorte]]], 'genau zur Frist');
    assert.deepEqual([bericht.entscheidungen, bericht.abzugStellvertreter], [{ selbst: 0, automatik: 0, stellvertreter: 1 }, ABZUG[sorte]]);
    assert.ok(Math.abs(ohne.zufriedenheit - bericht.zufriedenheit - ABZUG[sorte]) < 0.11, `Abzug am Tag: ${ohne.zufriedenheit} → ${bericht.zufriedenheit}`);
    const kommentar = arten(ctx, 'leitung-spruch').filter(e => e.anlass === 'stellvertreter' || e.anlass === 'stoerfall-verschleppt');
    assert.ok(kommentar.length >= 1 && WER[kommentar[0].wer], 'ein Familienmitglied kommentiert');
    assert.equal(kommentar[0].anlass, sorte === 'stoerfall' || sorte === 'bahn' ? 'stoerfall-verschleppt' : 'stellvertreter');
    assert.ok(['stellvertreter', 'stoerfall-verschleppt'].includes(bericht.satz.anlass), 'der Satz des Tages nennt es');
    assert.equal(bericht.stoerfaelle, sorte === 'stoerfall' || sorte === 'bahn' ? 1 : 0);
    assert.deepEqual(L.pruefe(z, ctx), []);
    t.diagnostic(`${sorte}: Frist ${FRIST[sorte]} min, Abzug ${ABZUG[sorte]}, Zufriedenheit ${ohne.zufriedenheit} → ${bericht.zufriedenheit}; ${kommentar[0].name}: „${kommentar[0].text}“`);
  }
  // unbekannte Sorte: Frist der Sorte „sonst“; der Abzug ist je Tag gedeckelt
  const viele = tag(null, { um: { 600: (z, ctx) => { for (let i = 0; i < 12; i++) L.befehl(z, vorlage('stoerfall', `s${i}`), ctx); L.befehl(z, vorlage('quatsch'), ctx); } } });
  assert.equal(viele.b.abzugStellvertreter, ABZUG.deckel);
  assert.equal(viele.b.uebernommen.find(u => u.text === 'Vorlage quatsch').sorte, 'sonst');
  assert.equal(viele.b.entscheidungen.stellvertreter, 13);
});

test('Christian entscheidet selbst: Befehl geht an das Modul, kein Abzug; Optionen und Rücknahme', () => {
  const { ctx, b } = tag(null, { um: {
    600: (z, ctx) => {
      L.befehl(z, vorlage('bahn', 'bahn-dive', { modul: 'bahnen', befehl: undefined, optionen: [{ name: 'Neustart', befehl: { art: 'neustart', bahn: 'bahn-dive' } }, { name: 'Evakuierung', befehl: { art: 'evakuierung', bahn: 'bahn-dive' } }] }), ctx);
      L.befehl(z, vorlage('besetzung', 'reinigung'), ctx); L.befehl(z, vorlage('wartung', 'pumpe'), ctx);
      assert.equal(L.befehl(z, vorlage('wartung', 'pumpe'), ctx).text, 'Liegt schon vor.');
      const offen = L.lage(z, ctx).entscheidungen;
      assert.deepEqual(offen.map(e => [e.sorte, e.frist, e.faelligMinute, e.optionen]), [['bahn', 10, 610, ['Neustart', 'Evakuierung']], ['besetzung', 30, 630, ['']], ['wartung', 30, 630, ['']]]);
      assert.equal(L.befehl(z, { art: 'entscheide', id: offen[0].id, wahl: 'Abwarten' }, ctx).ok, false);
      assert.ok(L.befehl(z, { art: 'entscheide', id: offen[0].id, wahl: 'Evakuierung' }, ctx).ok);
      assert.ok(L.befehl(z, { art: 'entscheide', id: offen[1].id }, ctx).ok);
      assert.equal(L.befehl(z, { art: 'entscheide', id: offen[1].id }, ctx).ok, false, 'nur einmal');
      assert.ok(L.befehl(z, { art: 'erledigt', modul: 'betrieb', kennung: 'pumpe' }, ctx).ok);
      assert.equal(L.lage(z, ctx).entscheidungen.length, 0);
    },
    660: (z, ctx) => { // Weiterreichen ohne Vorlage, in der Sprache des Moduls
      assert.ok(L.befehl(z, { art: 'besetzung', station: 'rein-hafen', zahl: 2 }, ctx).ok);
      assert.ok(L.befehl(z, { art: 'bestellung' }, ctx).ok);
      assert.ok(L.befehl(z, { art: 'wartung', anlage: 'kaelte-1' }, ctx).ok);
      assert.ok(L.befehl(z, { art: 'wartung', bahn: 'bahn-dive' }, ctx).ok);
      assert.ok(L.befehl(z, { art: 'stoerfall', ablauf: 'a7', wahl: 'evakuieren' }, ctx).ok);
      assert.ok(L.befehl(z, { art: 'anweisung', modul: 'netze', befehl: { art: 'umschalten', netz: 'strom', kante: 3, offen: true } }, ctx).ok);
      for (const b of [{ art: 'anweisung', modul: 'netze' }, { art: 'besetzung' }, { art: 'wartung' }, { art: 'stoerfall' }]) assert.equal(L.befehl(z, b, ctx).ok, false, JSON.stringify(b));
    },
  } });
  assert.deepEqual(arten(ctx, 'leitung-befehl').map(e => [e.modul, e.befehl, e.von]), [
    ['bahnen', { art: 'evakuierung', bahn: 'bahn-dive' }, 'parkleiter'], ['betrieb', { art: 'besetzung', ziel: 'reinigung' }, 'parkleiter'],
    ['betrieb', { art: 'springer', nach: 'rein-hafen', zahl: 2 }, 'parkleiter'], ['betrieb', { art: 'bestellen', artikel: 'alle' }, 'parkleiter'], ['netze', { art: 'wartung', anlage: 'kaelte-1' }, 'parkleiter'],
    ['bahnen', { art: 'wartung', bahn: 'bahn-dive' }, 'parkleiter'], ['sicherheit', { art: 'entscheid', ablauf: 'a7', wahl: 'evakuieren' }, 'parkleiter'], ['netze', { art: 'umschalten', netz: 'strom', kante: 3, offen: true }, 'parkleiter'],
  ]);
  assert.deepEqual([b.entscheidungen, b.abzugStellvertreter, arten(ctx, 'leitung-stellvertreter').length], [{ selbst: 2, automatik: 0, stellvertreter: 0 }, 0, 0]);
  assert.equal(b.zufriedenheit, tag().b.zufriedenheit);
});

test('Casual: die Automatik entscheidet sofort, ohne Abzug und ohne Vorwurf', () => {
  const ohne = tag(null, { modus: 'casual' }).b;
  const { z, ctx, b } = tag(null, { modus: 'casual', um: { 600: (z, ctx) => {
    for (const sorte of Object.keys(FRIST)) {
      const vorher = arten(ctx, 'leitung-befehl').length, r = L.befehl(z, vorlage(sorte), ctx);
      assert.ok(r.ok); assert.equal(arten(ctx, 'leitung-befehl').length, vorher + 1, 'sofort');
      assert.deepEqual([arten(ctx, 'leitung-befehl').at(-1).von, arten(ctx, 'leitung-befehl').at(-1).befehl], ['automatik', { art: sorte, ziel: sorte }]);
    }
    assert.equal(L.lage(z, ctx).entscheidungen.length, 0);
  } } });
  assert.deepEqual([b.entscheidungen, b.abzugStellvertreter, b.uebernommen], [{ selbst: 0, automatik: 6, stellvertreter: 0 }, 0, []]);
  assert.equal(arten(ctx, 'leitung-stellvertreter').length + arten(ctx, 'leitung-entscheidung').length, 0);
  assert.deepEqual(arten(ctx, 'leitung-spruch').map(e => e.anlass), ['guter-tag'], 'kein Vorwurf');
  assert.equal(b.zufriedenheit, ohne.zufriedenheit);
  assert.equal(b.modus, 'casual'); assert.equal(L.lage(z, ctx).modus, 'casual');
  assert.deepEqual(L.pruefe(z, ctx), []);
});

test('Umschalten mitten am Tag, in beide Richtungen', () => {
  const { z, ctx, b } = tag(null, { dt: 5, um: {
    600: (z, ctx) => { L.befehl(z, vorlage('besetzung'), ctx); L.befehl(z, vorlage('bestellung'), ctx); },
    615: (z, ctx) => { assert.equal(L.lage(z, ctx).entscheidungen.length, 2); assert.equal(L.lage(z, ctx).modus, 'simulation'); ctx.modus = 'casual'; },
    620: (z, ctx) => { assert.equal(L.lage(z, ctx).entscheidungen.length, 0, 'nach dem Umschalten liegt nichts mehr'); assert.equal(L.lage(z, ctx).modus, 'casual'); assert.deepEqual(L.pruefe(z, ctx), []); },
    700: (z, ctx) => { ctx.modus = 'simulation'; },
    720: (z, ctx) => L.befehl(z, vorlage('stoerfall'), ctx),
    725: (z, ctx) => assert.equal(L.lage(z, ctx).entscheidungen.length, 1, 'in der Simulation bleibt es bis zur Frist liegen'),
    730: (z, ctx) => assert.equal(L.lage(z, ctx).entscheidungen.length, 0),
  } });
  assert.deepEqual(arten(ctx, 'leitung-befehl').map(e => e.von), ['automatik', 'automatik', 'stellvertreter']);
  assert.deepEqual([b.entscheidungen, b.abzugStellvertreter], [{ selbst: 0, automatik: 2, stellvertreter: 1 }, ABZUG.stoerfall]);
  assert.deepEqual(L.pruefe(z, ctx), []);
});

const LAGEN = () => ({ // Aufbau wie im Arbeitsstand der Module vom 28.12.2026 (Auszug)
  bahnen: { 'bahn-dive': { name: 'Der Sturz der Maschine', status: 'faehrt', zuege: 3, proStunde: 810, wartezeit: 40 }, 'bahn-mlc': { status: 'faehrt', wartezeit: 20 }, turm: { status: 'faehrt', wartezeit: 30 }, schweber: { status: 'faehrt', wartezeit: 10 } },
  gaeste: { imPark: 6000, gedraenge: { gelb: 0, rot: 0, jetzt: { name: 'Dampfgasse', dichte: 1.5 }, tagesMax: { name: 'Dampfgasse', dichte: 3.9 } }, abschnitte: [{ nr: 0, name: 'Dampfgasse', personen: 300, dichte: 1.5 }, { nr: 1, name: 'Kesselplatz', personen: 200, dichte: 0.4 }],
    orte: [{ nr: 0, name: 'Der Sturz der Maschine', typ: 'fahrt', schlange: 500, wartezeit: 44 }, { nr: 1, name: 'Kesselhaus', typ: 'gastro', schlange: 30, wartezeit: 6 }], hunger: 0.5 },
  betrieb: { personal: { soll: 88, ist: 86, unterbesetzt: [] }, bereiche: { Reinigung: { soll: 20, ist: 18, pause: 2 } },
    stationen: { 'rein-hafen': { name: 'Reinigung Hafen', soll: 4, ist: 3, pause: 1, krank: 0, fehlt: 0 }, 'fahrt-dive': { name: 'Der Sturz der Maschine', soll: 4, ist: 4, pause: 0, krank: 0, fehlt: 0 } },
    lager: { zentral: { kuehl: { name: 'Kühllager', tage: 2, sollTage: 2, bestand: 900, unterMelde: 0 } }, teil: { hafen: { tage: 1, sollTage: 1, bestand: 80, kuechen: 1 } } }, vorschlaege: [],
    sauberkeit: { maschinen: 100, hafen: 100, dschungel: 100, polar: 100, plaetze: 100 }, toiletten: { anlagen: 18, takt: 20, ueberfaellig: [] },
    betriebe: { kesselhaus: { name: 'Kesselhaus', offen: true, ausverkauft: [] }, hafenkneipe: { name: 'Hafenkneipe', offen: true, ausverkauft: [] } } },
  netze: { strom: { ok: true, last: 600, reserve: 400 }, kaelte: { ok: true, last: 50, reserve: 50 }, verbraucher: { polarhalle: { name: 'Polarhalle', versorgt: true } },
    anlagen: { 'kaelte-1': { name: 'Kälteanlage 1', ok: true, verschleiss: 40, auftrag: '' }, 'pumpe-2': { name: 'Pumpe 2', ok: true, verschleiss: 70, auftrag: '' } }, wartung: { ausgefallen: [], faellig: [], schaeden: [] } },
  sicherheit: { alarmstufe: 'gruen', alarmEmpfohlen: 'gruen', ablaeufe: [], offeneEntscheidungen: 0, gestoppt: [], zufriedenheit: 0 },
});

test('Fühler: liest die Lage der anderen Module, mit Vorgabe, wenn eines fehlt', t => {
  const leer = fuehle(ctxNeu());
  assert.deepEqual(leer.werte.fehlt, ['bahnen', 'gaeste', 'betrieb', 'netze', 'sicherheit']);
  assert.deepEqual([leer.werte.wartezeit, leer.werte.dichte, leer.werte.sauberkeit, leer.werte.wetter, leer.vorgaenge.length], [null, null, null, null, 0]);
  const lagen = LAGEN(), voll = fuehle(ctxNeu({ lagen }));
  assert.deepEqual(voll.werte, { wartezeit: 25, dichte: 1.5, hunger: 0.5, sauberkeit: 1, ausfall: 0, essenAus: 0, netzAus: 0, alarm: 0, punkte: 0, wetter: null, fehlt: [] });
  assert.deepEqual(voll.vorgaenge, [], 'wer Pause hat, fehlt nicht; Summen je Bereich sind keine Stationen');
  lagen.bahnen['bahn-dive'].status = 'stillstand'; lagen.bahnen.schweber.status = 'geschlossen';
  lagen.betrieb.stationen['rein-hafen'] = { name: 'Reinigung Hafen', soll: 4, ist: 1, pause: 1, krank: 2, fehlt: 2 }; lagen.betrieb.vorschlaege = [{ artikel: 'pommes', menge: 300 }, { artikel: 'cola-sirup', menge: 40 }];
  lagen.betrieb.sauberkeit.hafen = 50; lagen.betrieb.toiletten.ueberfaellig = ['Toiletten Hafen', 'Toiletten Teergasse', 'Toiletten Hansaplatz']; lagen.betrieb.betriebe.hafenkneipe.ausverkauft = ['Fisch'];
  lagen.netze.kaelte.ok = false; lagen.netze.wartung.ausgefallen = ['kaelte-1']; lagen.netze.wartung.faellig = ['pumpe-2', 'kaelte-1']; lagen.netze.wartung.schaeden = [{ netz: 'wasser', kante: 'k7', art: 'Rohrbruch', auftrag: '' }, { netz: 'strom', kante: 'k9', art: 'Schnitt', auftrag: 'beauftragt' }];
  lagen.sicherheit = { alarmstufe: 'gelb', zufriedenheit: -2, ablaeufe: [{ id: 'a1', art: 'kind', name: 'Verlorenes Kind', schritt: 'suche', ort: { name: 'Infopunkt Hafen' }, entscheidung: null },
    { id: 'a2', art: 'rohrbruch', name: 'Rohrbruch', schritt: 'sperren', ort: { name: 'Servicegang Hafen' }, entscheidung: { frage: 'Rohrbruch: Gang sperren oder weiterfahren lassen?', optionen: [{ id: 'offen', text: 'Offen lassen' }, { id: 'sperren', text: 'Gang sperren' }], vorgabe: 'sperren', restMin: 4 } }] };
  lagen.wetter = { gewitter: true };
  const gestoert = fuehle(ctxNeu({ lagen }));
  assert.deepEqual(gestoert.werte, { wartezeit: 25, dichte: 1.5, hunger: 0.5, sauberkeit: 15 / 18, ausfall: 0.5, essenAus: 0.5, netzAus: 0.5, alarm: 1, punkte: -2, wetter: 'gewitter', fehlt: [] });
  assert.deepEqual(gestoert.vorgaenge.filter(v => v.entscheiden).map(v => [v.modul, v.kennung, v.sorte, v.optionen.map(o => o.befehl)]), [
    ['bahnen', 'bahn-dive', 'bahn', [{ art: 'neustart', bahn: 'bahn-dive' }, { art: 'evakuierung', bahn: 'bahn-dive' }]],
    ['betrieb', 'besetzung:rein-hafen:2', 'besetzung', [{ art: 'springer', nach: 'rein-hafen', zahl: 2 }]],
    ['betrieb', 'bestellung', 'bestellung', [{ art: 'bestellen', artikel: 'alle' }]],
    ['netze', 'kaelte-1', 'wartung', [{ art: 'wartung', anlage: 'kaelte-1' }]],
    ['netze', 'pumpe-2', 'wartung', [{ art: 'wartung', anlage: 'pumpe-2' }]],
    ['netze', 'wasser:k7', 'wartung', [{ art: 'wartung', netz: 'wasser', kante: 'k7' }]],
    ['sicherheit', 'a2#sperren', 'stoerfall', [{ art: 'entscheid', ablauf: 'a2', wahl: 'sperren' }, { art: 'entscheid', ablauf: 'a2', wahl: 'offen' }]],
  ], 'die Vorgabe des Ablaufs steht vorn');
  assert.deepEqual(gestoert.vorgaenge.filter(v => v.fall).map(v => v.kennung), ['bahn-dive', 'a1#suche', 'a2#sperren'], 'Störfälle: Bahn und zwei Abläufe');
  lagen.netze.anlagen['kaelte-1'].auftrag = 'beauftragt';
  assert.ok(!fuehle(ctxNeu({ lagen })).vorgaenge.some(v => v.kennung === 'kaelte-1'), 'beauftragt ist entschieden');
  // nur der Auszug aus docs/park/sim.md, als Listen
  const knapp = fuehle(ctxNeu({ lagen: {
    bahnen: [{ id: 'turm', status: 'Störung', wartezeit: 5 }, { id: 'boot', status: 'fährt', wartezeit: 12 }], gaeste: { bereiche: { hafen: { personen: 900, dichte: 2.4 } } },
    betrieb: { stationen: [{ name: 'Reinigung', soll: 20, ist: 10 }, { name: 'Shops', soll: 15, ist: 15 }], lager: [{ name: 'Teillager Hafen', bestand: 0, meldebestand: 40 }, { name: 'Zentrallager', bestand: 500, meldebestand: 300 }] },
    netze: { strom: { ok: true, last: 1, reserve: 1 }, wasser: { ok: false, last: 1, reserve: 0 } }, sicherheit: { alarmstufe: 2, ablaeufe: [{ id: 7, schritt: 3, wartet: true }] },
  } }));
  assert.deepEqual(knapp.werte, { wartezeit: 12, dichte: 2.4, hunger: null, sauberkeit: 0.5, ausfall: 0.5, essenAus: 0.5, netzAus: 0.5, alarm: 2, punkte: null, wetter: null, fehlt: [] });
  assert.deepEqual(knapp.vorgaenge.map(v => [v.modul, v.kennung, v.sorte, v.optionen[0].befehl]), [
    ['bahnen', 'turm', 'bahn', { art: 'neustart', bahn: 'turm' }], ['betrieb', 'besetzung:Reinigung:10', 'besetzung', { art: 'springer', nach: 'Reinigung', zahl: 10 }],
    ['betrieb', 'lager:Teillager Hafen', 'bestellung', { art: 'bestellen', artikel: 'Teillager Hafen' }], ['sicherheit', '7#3', 'stoerfall', { art: 'entscheid', ablauf: '7', wahl: undefined }],
  ]);

  // im Lauf: die Bahn steht von 10:00 bis 11:00, niemand entscheidet
  const lauf = modus => {
    const lg = LAGEN();
    return tag(null, { modus, lagen: lg, um: { 600: () => { lg.bahnen['bahn-dive'].status = 'stillstand'; }, 660: () => { lg.bahnen['bahn-dive'].status = 'faehrt'; } } });
  };
  const sim = lauf('simulation'), cas = lauf('casual'), gut = tag(null, { lagen: LAGEN() });
  assert.deepEqual(L.lage(sim.z, sim.ctx).fehlt, []);
  assert.deepEqual(arten(sim.ctx, 'leitung-entscheidung').map(e => [e.modul, e.sorte, e.frist, e.text]), [['bahnen', 'bahn', FRIST.bahn, 'Der Sturz der Maschine steht (stillstand)']]);
  assert.deepEqual(arten(sim.ctx, 'leitung-befehl').map(e => [e.modul, e.befehl, e.von]), [['bahnen', { art: 'neustart', bahn: 'bahn-dive' }, 'stellvertreter']], 'ein Befehl je Stillstand, auch wenn die Bahn danach noch eine Weile steht');
  assert.deepEqual(sim.b.uebernommen.map(u => u.minute), [600 + FRIST.bahn]);
  assert.deepEqual(arten(cas.ctx, 'leitung-befehl').map(e => [e.befehl.art, e.von]), [['neustart', 'automatik']], 'Casual: sofort und einmal');
  assert.deepEqual([sim.b.stoerfaelle, cas.b.stoerfaelle, cas.b.abzugStellvertreter, sim.b.abzugStellvertreter], [1, 1, 0, ABZUG.bahn]);
  // steht dieselbe Bahn später wieder, liegt die Entscheidung wieder vor
  const zweimal = (() => { const lg = LAGEN(), an = v => () => { lg.bahnen['bahn-dive'].status = v; }; return tag(null, { lagen: lg, um: { 600: an('stillstand'), 660: an('faehrt'), 900: an('stillstand'), 930: an('faehrt') } }); })();
  assert.deepEqual(zweimal.b.uebernommen.map(u => u.minute), [610, 910]);
  assert.equal(L.lage(sim.z, sim.ctx).entscheidungen.length, 0, 'fährt die Bahn wieder, ist die Entscheidung weg');
  assert.ok(sim.b.zufriedenheit < cas.b.zufriedenheit && cas.b.zufriedenheit < gut.b.zufriedenheit);
  assert.ok(arten(sim.ctx, 'leitung-spruch').some(e => e.anlass === 'bahn-steht'), 'die Familie sieht die stehende Bahn');
  t.diagnostic(`Mit Lagen der anderen Module: Zufriedenheit ${gut.b.zufriedenheit} (Abzüge ${JSON.stringify(gut.b.abzuege)}); Bahn eine Stunde gestanden: Casual ${cas.b.zufriedenheit}, Simulation ohne Entscheidung ${sim.b.zufriedenheit}`);
});

test('Nur entscheidbare Fragen: freie Springer, Bahnen der Zentrale, Alarmstufe zurück, Anlass bleibt bestehen', t => {
  const fragen = lagen => fuehle(ctxNeu({ lagen })).vorgaenge.filter(v => v.entscheiden);
  // Springer: gefragt wird höchstens, so viele frei sind; Shops haben eigene
  const l = LAGEN(), st = l.betrieb.stationen, station = (name, bereich, fehlt) => ({ name, bereich, soll: 4, ist: 4 - fehlt, pause: 0, fehlt });
  Object.assign(st, { 'springer-fahrt': station('Springer Fahrgeschäfte', 'Fahrgeschäfte', 1), 'springer-shop': station('Springer Shops', 'Shops', 4), eis: station('Durch das Eis', 'Fahrgeschäfte', 2), eisbar: station('Eisbar', 'Restaurants', 3), hotelbar: station('Hotelbar', 'Restaurants', 1), mechanikerladen: station('Mechanikerladen', 'Shops', 1) });
  assert.deepEqual(fragen(l).map(v => [v.kennung, v.optionen[0].befehl]), [['besetzung:eis:2', { art: 'springer', nach: 'eis', zahl: 2 }], ['besetzung:eisbar:3', { art: 'springer', nach: 'eisbar', zahl: 1 }]], 'drei Springer für sechs Lücken, keiner für den Shop');
  st['springer-fahrt'].ist = 0; st['springer-shop'].ist = 1;
  assert.deepEqual(fragen(l).map(v => v.kennung), ['besetzung:mechanikerladen:1'], 'kein Springer frei: keine Frage, die niemand beantworten kann');
  // eine Bahn, die die Zentrale angehalten hat, startet niemand über ihren Kopf hinweg neu
  const b = LAGEN(); b.bahnen['bahn-dive'].status = 'stillstand'; b.bahnen.turm.status = 'stoerung';
  assert.deepEqual(fragen(b).map(v => v.kennung), ['bahn-dive', 'turm']);
  b.sicherheit.gestoppt = [{ bahn: 'Der Sturz der Maschine', grund: 'Gewitter', seit: 600, bis: null }];
  assert.deepEqual(fragen(b).map(v => v.kennung), ['turm']);
  // Alarmstufe über dem Bedarf: nach der Frist nimmt der Stellvertreter sie zurück; die Punkte der Zentrale drücken die Zufriedenheit
  const g = LAGEN(); g.sicherheit.alarmstufe = 'gelb';
  const gelb = tag(null, { lagen: g }), rot = tag(null, { lagen: Object.assign(LAGEN(), { sicherheit: { ...LAGEN().sicherheit, zufriedenheit: -6 } }) }), gut = tag(null, { lagen: LAGEN() });
  assert.deepEqual(arten(gelb.ctx, 'leitung-befehl').map(e => [e.ziel, e.befehl, e.von]), [['sicherheit', { art: 'alarm', stufe: 'gruen' }, 'stellvertreter']]);
  assert.deepEqual([gelb.b.abzuege.stoerfall, rot.b.abzuege.stoerfall, gut.b.abzuege.stoerfall], [4, 6, 0]);
  // steht eine Bahn eine Stunde nach dem Entscheid immer noch, liegt sie wieder vor: Sie bleibt nie wegen eines einzigen Fehlgriffs aus
  const steht = LAGEN(); steht.bahnen['bahn-dive'].status = 'stillstand';
  const lang = tag(null, { lagen: steht, um: { 900: () => { steht.bahnen['bahn-dive'].status = 'faehrt'; } } });
  const zeiten = [...lang.b.uebernommen.map(u => u.minute)];
  assert.ok(zeiten.length > 5 && zeiten.slice(1).every((m, i) => m - zeiten[i] === 60 + FRIST.bahn), `alle ${60 + FRIST.bahn} Minuten: ${zeiten.join(', ')}`);
  assert.ok(lang.b.abzugStellvertreter <= ABZUG.deckel);
  t.diagnostic(`Bahn steht von Mitternacht bis 15 Uhr: ${zeiten.length} Neustarts des Stellvertreters, Abzug ${lang.b.abzugStellvertreter}`);
});

test('Zufriedenheit, Umfrage, Beschwerden und Testbesucher reagieren auf Wartezeit, Gedränge, Sauberkeit, Ausfälle, Störfälle', t => {
  const gut = tag((z) => { z.testTag = 1; }, { lagen: LAGEN() });
  const schlecht = tag((z) => { z.testTag = 1; }, { lagen: (() => {
    const l = LAGEN();
    for (const b of Object.values(l.bahnen)) b.wartezeit = 70;
    l.bahnen.turm.status = 'stoerung'; l.gaeste.gedraenge.jetzt.dichte = 3.2; for (const w in l.betrieb.sauberkeit) l.betrieb.sauberkeit[w] = 50; l.betrieb.betriebe.kesselhaus.ausverkauft = ['Burger']; l.sicherheit.alarmstufe = 'rot'; l.gaeste.hunger = 0.9;
    l.betrieb.stationen['rein-hafen'].fehlt = 2;
    return l;
  })() });
  const a = schlecht.b.abzuege;
  for (const k of ['warten', 'gedraenge', 'sauberkeit', 'ausfall', 'essen', 'stoerfall']) assert.ok(a[k] > gut.b.abzuege[k], `Abzug ${k}: ${gut.b.abzuege[k]} → ${a[k]}`);
  assert.ok(schlecht.b.zufriedenheit < gut.b.zufriedenheit - 30 && schlecht.b.zufriedenheit >= 0);
  for (let i = 0; i < 3; i++) assert.ok(schlecht.b.umfrage[i] < gut.b.umfrage[i] && schlecht.b.umfrage[i] >= 1 && gut.b.umfrage[i] <= 5, `Umfrage, Frage ${i + 1}`);
  assert.ok(schlecht.b.antworten > 500 && gut.b.antworten > 500);
  assert.ok(schlecht.b.beschwerden.anzahl > 3 * gut.b.beschwerden.anzahl);
  assert.ok(schlecht.b.beschwerden.inFrist < schlecht.b.beschwerden.anzahl, 'zu viele Beschwerden: nicht mehr alle in 15 Minuten beantwortet');
  assert.equal(gut.b.beschwerden.inFrist, gut.b.beschwerden.anzahl);
  assert.ok(schlecht.b.testbesuch.punkte < gut.b.testbesuch.punkte && schlecht.b.testbesuch.urteil === 'Der Testbesucher bemängelt: Wartezeiten.');
  assert.deepEqual(L.lage(schlecht.z, schlecht.ctx).qualitaet.testbesuch, schlecht.b.testbesuch);
  assert.ok(schlecht.b.sparten.gastro < gut.b.sparten.gastro, 'leere Küche und lange Schlangen kosten Umsatz');
  assert.ok(schlecht.b.entscheidungen.stellvertreter > 0 && L.pruefe(schlecht.z, schlecht.ctx).length === 0);
  t.diagnostic(`Guter Tag: Zufriedenheit ${gut.b.zufriedenheit}, Umfrage ${gut.b.umfrage.join(' / ')}, Beschwerden ${gut.b.beschwerden.anzahl} (in Frist ${gut.b.beschwerden.inFrist}), Testbesucher ${gut.b.testbesuch.punkte} Punkte`);
  t.diagnostic(`Schlechter Tag: Zufriedenheit ${schlecht.b.zufriedenheit}, Abzüge ${JSON.stringify(a)}, Umfrage ${schlecht.b.umfrage.join(' / ')}, Beschwerden ${schlecht.b.beschwerden.anzahl} (in Frist ${schlecht.b.beschwerden.inFrist}), Testbesucher ${schlecht.b.testbesuch.punkte} Punkte: ${schlecht.b.testbesuch.urteil}`);
});

test('Vortage und Wetter wirken auf den Andrang', t => {
  const folge = lagen => { // Tag 1 mit dieser Lage, Tag 2 ohne Störung und mit fester Vorgabe
    const ctx = ctxNeu({ lagen }), z = L.neu(PARK, 1);
    fest(z, ctx, 1); fest(z, ctx, 2);
    laufe(L, z, ctx, { tag: 1 }); ctx.lagen = {}; laufe(L, z, ctx, { tag: 2 });
    return z;
  };
  const l = LAGEN(); for (const b of Object.values(l.bahnen)) b.wartezeit = 70; l.sicherheit.alarmstufe = 'rot';
  const nachGut = folge({}), nachSchlecht = folge(l);
  assert.equal(nachGut.bericht.gaeste, 8500);
  assert.ok(nachSchlecht.bericht.gaeste < 8500 && nachSchlecht.bericht.gaeste >= 0.8 * 8500 - 1);
  assert.ok(nachSchlecht.bericht.hotels.hafenhotel < nachGut.bericht.hotels.hafenhotel);
  const wetter = Object.fromEntries(['sonne', 'schnee', 'regen', 'gewitter'].map(w => [w, tag(null, { wetter: w }).b.gaeste]));
  assert.ok(wetter.sonne > wetter.schnee && wetter.schnee > wetter.regen && wetter.regen > wetter.gewitter && wetter.gewitter > 6000);
  t.diagnostic(`Tag nach Zufriedenheit ${nachSchlecht.tage[0].zufriedenheit}: ${nachSchlecht.bericht.gaeste} statt ${nachGut.bericht.gaeste} Gäste; Wetter: ${JSON.stringify(wetter)}`);
});

test('Öffnungszeiten des Parks und einzelner Betriebe', t => {
  const liste = tag().b;
  const kurz = tag((z, ctx) => L.befehl(z, { art: 'oeffnung', von: 600, bis: 1080 }, ctx)).b;
  const lang = tag((z, ctx) => L.befehl(z, { art: 'oeffnung', von: 480, bis: 1380 }, ctx)).b;
  assert.deepEqual(kurz.oeffnung, { von: 600, bis: 1080 });
  assert.ok(kurz.gaeste > 0 && kurz.sparten.gastro < liste.sparten.gastro && kurz.sparten.shops < liste.sparten.shops);
  assert.ok(lang.sparten.shops > kurz.sparten.shops);
  const zu = tag((z, ctx) => { for (const b of K.betriebe.filter(b => b.art === 'gastro')) L.befehl(z, { art: 'betriebszeit', betrieb: b.id, von: 1260, bis: 1380 }, ctx); });
  assert.ok(zu.b.sparten.gastro < 0.2 * liste.sparten.gastro && zu.b.sparten.shops === liste.sparten.shops);
  const l = L.lage(zu.z, zu.ctx).betriebe;
  assert.deepEqual([l.kesselhaus.von, l.kesselhaus.bis, l.mechanikerladen.von, l.mechanikerladen.bis], [1260, 1380, 540, 1200]);
  t.diagnostic(`Park 10 bis 18 Uhr: ${kurz.gaeste} Gäste, ${Math.round(kurz.umsatz)} Euro; 9 bis 20 Uhr: ${liste.gaeste}, ${Math.round(liste.umsatz)}; 8 bis 23 Uhr: ${lang.gaeste}, ${Math.round(lang.umsatz)}; Gastronomie nur 21 bis 23 Uhr: ${Math.round(zu.b.sparten.gastro)} statt ${Math.round(liste.sparten.gastro)} Euro`);
});

test('28 Tage am Stück mit Monatsbilanz: keine NaN, nichts läuft weg, der Park ist an keinem Tag zu', t => {
  const monat = (modus, tu) => {
    const ctx = ctxNeu({ modus, seed: 2027 }), z = L.neu(PARK, 2027), berichte = [];
    for (let n = 1; n <= MONAT; n++) {
      const von = ctx.ereignisse.length;
      laufe(L, z, ctx, { tag: n, vor: t => tu(n, t.minute, z, ctx) });
      const b = z.bericht, heute = ctx.ereignisse.slice(von);
      assert.equal(b.tag, n);
      assert.ok(b.gaeste > 0 && b.umsatz > 0 && b.gleichzeitig > 0, `Tag ${n}: der Park ist offen (${b.gaeste} Gäste)`);
      assert.ok(b.gleichzeitig <= GLEICHZEITIG && b.zufriedenheit >= 0 && b.zufriedenheit <= 100 && b.kasseMinuten <= 91 && b.umsatz < 3e6, `Tag ${n}: in den Grenzen`);
      assert.deepEqual(endlich(b), [], `Tag ${n}: nur Zahlen`); assert.deepEqual(L.pruefe(z, ctx), [], `Tag ${n}: Selbsttest`);
      const texte = heute.filter(e => e.art === 'leitung-spruch').map(e => e.text);
      assert.equal(new Set(texte).size, texte.length, `Tag ${n}: kein Spruch doppelt`);
      assert.ok(b.satz?.text, `Tag ${n}: ein Satz der Familie`);
      assert.equal(heute.filter(e => e.art === 'leitung-tagesbericht').length, 1);
      berichte.push(b);
    }
    return { z, ctx, berichte };
  };
  // Christian spielt mit: Preise, Grenzen, Zeiten; jede zweite Vorlage entscheidet er, die andere bleibt liegen
  const sorten = Object.keys(FRIST), zug = {
    5: (z, c) => L.befehl(z, { art: 'plus70' }, c), 6: (z, c) => L.befehl(z, { art: 'listenpreis' }, c), 9: (z, c) => L.befehl(z, { art: 'preis', was: 'erwachsene', wert: 30 }, c),
    10: (z, c) => L.befehl(z, { art: 'listenpreis' }, c), 12: (z, c) => L.befehl(z, { art: 'einlassgrenze', wert: 6000 }, c), 13: (z, c) => L.befehl(z, { art: 'einlassgrenze', wert: 10000 }, c),
    15: (z, c) => L.befehl(z, { art: 'oeffnung', von: 600, bis: 1080 }, c), 16: (z, c) => L.befehl(z, { art: 'oeffnung', von: 540, bis: 1200 }, c), 20: (z, c) => L.befehl(z, { art: 'kontingent', was: 'premium', wert: 400 }, c),
    22: (z, c) => L.befehl(z, { art: 'saison', sorte: 'event' }, c), 23: (z, c) => L.befehl(z, { art: 'saison', sorte: 'nebensaison' }, c),
  };
  const spiel = (n, m, z, c) => {
    if (m === 0) zug[n]?.(z, c);
    if (m === 600 || m === 780 || m === 1410) { const r = L.befehl(z, vorlage(sorten[(n + m / 30) % sorten.length], `t${n}-${m}`), c); assert.ok(r.ok); const offen = L.lage(z, c).entscheidungen.at(-1); if (n % 2 === 0 && offen) assert.ok(L.befehl(z, { art: 'entscheide', id: offen.id }, c).ok); } // in Casual ist da schon nichts mehr offen
  };
  const sim = monat('simulation', spiel), cas = monat('casual', spiel);
  // Christian tut das Falsche und sonst nichts: dreimal plus 70 Prozent, stündlich ein Störfall, alles bleibt liegen
  const schlimm = monat('simulation', (n, m, z, c) => { if (n === 1 && m === 0) for (let i = 0; i < 3; i++) L.befehl(z, { art: 'plus70' }, c); if (m % 60 === 0 && m >= 540 && m < 1200) L.befehl(z, vorlage('stoerfall', `s${n}-${m}`), c); });
  for (const [name, lauf] of Object.entries({ Simulation: sim, Casual: cas, 'Alles liegen gelassen': schlimm })) {
    const { z, ctx, berichte } = lauf, bz = z.bilanz, summe = f => berichte.reduce((a, b) => a + f(b), 0);
    assert.equal(arten(ctx, 'leitung-monatsbilanz').length, 1); assert.deepEqual(arten(ctx, 'leitung-monatsbilanz')[0].bilanz, bz);
    assert.deepEqual([bz.tage, bz.offeneTage, z.tage.length], [28, 28, 28]);
    assert.equal(bz.gaeste, summe(b => b.gaeste)); assert.ok(Math.abs(bz.umsatz - summe(b => b.umsatz)) < 0.02);
    assert.equal(bz.sats, Math.round(bz.umsatz * SATS_JE_EURO));
    assert.ok(Math.abs(Object.values(bz.sparten).reduce((a, b) => a + b, 0) - bz.umsatz) < 0.1);
    assert.deepEqual([bz.besterTag.umsatz, bz.schwaechsterTag.umsatz], [Math.max(...berichte.map(b => b.umsatz)), Math.min(...berichte.map(b => b.umsatz))]);
    assert.deepEqual([bz.zufriedensterTag.zufriedenheit, bz.unzufriedensterTag.zufriedenheit], [Math.max(...berichte.map(b => b.zufriedenheit)), Math.min(...berichte.map(b => b.zufriedenheit))]);
    assert.equal(bz.entscheidungen.stellvertreter, summe(b => b.entscheidungen.stellvertreter));
    assert.ok(bz.wertung.titel && bz.wertung.text && !/scheiter|versag|pleite|gefeuert|entlassen|durchgefallen|verloren|katastroph|geschlossen/i.test(bz.wertung.titel + bz.wertung.text), 'die Wertung ist nie ein Scheitern');
    assert.deepEqual(endlich(bz), []);
    assert.ok(bz.testbesuch && bz.testbesuch.tag >= 6 && bz.testbesuch.tag <= 23, 'Testbesucher war da');
    assert.ok(JSON.stringify(z).length < 60000, `Zustand bleibt klein: ${JSON.stringify(z).length} Zeichen`);
    assert.ok(z.offen.length <= 3);
    t.diagnostic(`${name}: ${bz.gaeste} Gäste, ${Math.round(bz.umsatz)} Euro (${bz.sats} Sats), Zufriedenheit ${bz.zufriedenheit}, Auslastung ${bz.auslastung}, Störfälle ${bz.stoerfaelle}, Entscheidungen ${JSON.stringify(bz.entscheidungen)}, bester Tag ${bz.besterTag.tag} (${Math.round(bz.besterTag.umsatz)}), schwächster Tag ${bz.schwaechsterTag.tag} (${Math.round(bz.schwaechsterTag.umsatz)}), Testbesucher Tag ${bz.testbesuch.tag}: ${bz.testbesuch.punkte}, Zustand ${JSON.stringify(z).length} Zeichen; Wertung: „${bz.wertung.titel}. ${bz.wertung.text}“`);
  }
  assert.equal(cas.z.bilanz.entscheidungen.stellvertreter, 0); assert.ok(sim.z.bilanz.entscheidungen.stellvertreter > 0 && sim.z.bilanz.entscheidungen.selbst > 0);
  assert.ok(cas.z.bilanz.zufriedenheit > sim.z.bilanz.zufriedenheit && sim.z.bilanz.zufriedenheit > schlimm.z.bilanz.zufriedenheit);
  assert.ok(schlimm.berichte.every(b => b.abzugStellvertreter <= ABZUG.deckel));
  assert.deepEqual([cas, sim, schlimm].map(l => l.z.bilanz.wertung.titel), ['Parkleiter mit Auszeichnung', 'Der Park lief', 'Der Februar ist geschafft'], 'die Wertung folgt dem Monat: im mittleren entschied der Stellvertreter öfter als Christian');
  assert.ok(sim.berichte.some(b => b.rekord && b.satz.anlass === 'rekord'), 'ein Umsatzrekord wird kommentiert');
  // die Nachtvorlage (23:30 Uhr) zählt zum nächsten Tag
  assert.ok(sim.berichte[0].uebernommen.every(u => u.minute < 1380) && sim.berichte[1].uebernommen.some(u => u.minute === 1410 + FRIST.stoerfall), 'Tag 1, 23:35 Uhr: nach dem Tagesbericht übernommen, steht im Bericht von Tag 2');
  assert.ok(sim.berichte[3].uebernommen.some(u => u.minute === 0), 'Tag 3, 23:30 Uhr, Frist 30 Minuten: um Mitternacht übernommen, Tag 4');
});

test('kein Spruch doppelt am selben Tag, auch wenn alles zugleich schiefgeht', t => {
  const l = LAGEN();
  for (const b of Object.values(l.bahnen)) b.wartezeit = 70;
  l.bahnen.turm.status = 'stoerung'; for (const w in l.betrieb.sauberkeit) l.betrieb.sauberkeit[w] = 40; l.betrieb.betriebe.kesselhaus.ausverkauft = ['Burger']; l.netze.kaelte.ok = false;
  const um = Object.fromEntries(Array.from({ length: 48 }, (_, i) => [i * 30, (z, ctx) => { L.befehl(z, { art: 'plus70' }, ctx); L.befehl(z, vorlage('stoerfall', `s${i}`), ctx); L.befehl(z, vorlage('besetzung', `b${i}`), ctx); }]));
  const { z, ctx, b } = tag(null, { lagen: l, um });
  const s = arten(ctx, 'leitung-spruch');
  assert.equal(new Set(s.map(e => e.text)).size, s.length);
  assert.ok(s.length >= 40, `${s.length} Sprüche an einem Tag`);
  assert.ok(new Set(s.map(e => e.anlass)).size >= 7 && new Set(s.map(e => e.wer)).size === 9);
  assert.deepEqual(L.pruefe(z, ctx), []);
  const billig = tag((z, ctx) => eintritt(z, ctx, 0.5), { saison: 'spitze' }), leer = tag((z, ctx) => eintritt(z, ctx, 3), { wetter: 'gewitter' });
  const anlaesse = new Set([...s, ...arten(billig.ctx, 'leitung-spruch'), ...arten(leer.ctx, 'leitung-spruch'), b.satz, { anlass: 'rekord' }, { anlass: 'guter-tag' }].map(e => e.anlass));
  assert.deepEqual(ANLAESSE.filter(a => !anlaesse.has(a)), [], 'jeder Anlass kommt im Betrieb vor (Rekord und guter Tag: siehe Monat und Standardtag)');
  t.diagnostic(`Chaostag: ${s.length} Sprüche, alle verschieden, Anlässe ${[...new Set(s.map(e => e.anlass))].join(', ')}; Zufriedenheit ${b.zufriedenheit}; Satz des Tages (${b.satz.anlass}) ${b.satz.name}: „${b.satz.text}“`);
});

test('Sprüche: mindestens 90 verschiedene, auf alle verteilt, ohne Marken, ohne Emojis, Regel zu Stefan', t => {
  assert.ok(SPRUECHE.length >= 90, `${SPRUECHE.length} Sprüche`);
  assert.equal(new Set(SPRUECHE.map(s => s.text)).size, SPRUECHE.length, 'alle verschieden');
  const jeWer = Object.fromEntries(Object.keys(WER).map(w => [w, SPRUECHE.filter(s => s.wer === w).length])), jeAnlass = Object.fromEntries(ANLAESSE.map(a => [a, SPRUECHE.filter(s => s.anlass === a).length]));
  assert.deepEqual(Object.keys(WER).sort(), ['christian', 'hildegard', 'joerg', 'maita', 'micha', 'moshe', 'ramona', 'stefan', 'viktor']);
  assert.deepEqual(ANLAESSE.slice().sort(), ['bahn-steht', 'essen-aus', 'guter-tag', 'leer', 'plus70', 'preis-hoch', 'preis-niedrig', 'rekord', 'schlange', 'stellvertreter', 'stoerfall-verschleppt', 'toiletten']);
  for (const [w, n] of Object.entries(jeWer)) assert.ok(n >= 8, `${w}: ${n}`);
  for (const [a, n] of Object.entries(jeAnlass)) { assert.ok(n >= 8, `${a}: ${n}`); assert.ok(new Set(SPRUECHE.filter(s => s.anlass === a).map(s => s.wer)).size >= 8, `${a}: fast alle kommen zu Wort`); }
  const MARKEN = /\b(ps[1-5]|playstation|sony|xbox|nintendo|gap|trollkids|m&ms?|deutsche bank|kieser|coca|cola|pepsi|fanta|mcdonald\w*|burger king|disney\w*|europa-?park|phantasialand|legoland|lego|red bull|amazon|apple|iphone|google|netflix|tesla|haribo|nutella|aldi|lidl|ikea|b&m|mack|vekoma|intamin|bitburger|krombacher|paypal|visa|mastercard|youtube|tiktok|instagram|facebook|whatsapp)\b/i;
  for (const s of SPRUECHE) {
    assert.ok(WER[s.wer] && ANLAESSE.includes(s.anlass));
    assert.ok(!MARKEN.test(s.text), `Marke: ${s.text}`);
    assert.ok(!/\p{Extended_Pictographic}/u.test(s.text), `Emoji: ${s.text}`);
    assert.ok(s.text.length >= 12 && s.text.length <= 90 && /[.!?]$/.test(s.text), `kurzer ganzer Satz: ${s.text}`);
    assert.ok(!/geruch|riech|stink|gestank|müffel/i.test(s.text), `Geruch ist hier kein Thema: ${s.text}`);
    if (s.wer === 'stefan') assert.ok(!/viktor|dusch|wasch|seife|luft/i.test(s.text), `Stefan redet nie über Viktors Geruch: ${s.text}`);
    if (s.wer !== 'moshe') assert.ok(!/moshe/i.test(s.text), `über Moshe redet keiner: ${s.text}`);
    if (s.wer === 'moshe') assert.ok(/kurs|modul|paket|premium|raten|countdown|warteliste|verknappung|vorbesteller|upsell|werbung|erfolgsvideo|frühbucher|bonus|lektion|überschrift/i.test(s.text), `Moshe bleibt bei seinem Geschäft: ${s.text}`);
    if (s.wer === 'joerg') assert.ok(/^Normalerweise /.test(s.text), `Jörg erklärt, was normal ist: ${s.text}`);
    if (s.wer === 'maita') assert.ok(/reservier|termin|uhrzeit|trage/i.test(s.text), `Maita reserviert: ${s.text}`);
  }
  t.diagnostic(`${SPRUECHE.length} Sprüche; je Person ${JSON.stringify(jeWer)}; je Anlass ${JSON.stringify(jeAnlass)}`);
});

test('Gleichlauf: dt = 1, 5, 30 und 60 ergeben denselben Tag', t => {
  const lauf = (dt, modus) => {
    const l = LAGEN(); l.betrieb.stationen['rein-hafen'].fehlt = 1; l.bahnen.turm.status = 'stoerung'; l.betrieb.vorschlaege = [{ artikel: 'pommes', menge: 300 }]; l.netze.wartung.ausgefallen = ['kaelte-1'];
    return tag(null, { dt, modus, seed: 9, lagen: l, saison: 'spitze', wetter: 'regen', um: {
      600: (z, ctx) => { L.befehl(z, vorlage('stoerfall'), ctx); L.befehl(z, vorlage('bestellung'), ctx); },
      720: (z, ctx) => L.befehl(z, { art: 'plus70' }, ctx),
      840: (z, ctx) => { L.befehl(z, { art: 'listenpreis' }, ctx); L.befehl(z, { art: 'preis', was: 'familie', wert: 120 }, ctx); L.befehl(z, { art: 'einlassgrenze', wert: 7000 }, ctx); },
      900: (z, ctx) => L.befehl(z, { art: 'betriebszeit', betrieb: 'kesselhaus', von: 660, bis: 1080 }, ctx),
    } });
  };
  for (const modus of ['simulation', 'casual']) {
    const a = lauf(1, modus), b = lauf(30, modus);
    assert.deepEqual(b.b, a.b, `${modus}: Tagesbericht`);
    assert.deepEqual(b.z, a.z, `${modus}: Zustand`);
    assert.deepEqual(b.ctx.ereignisse.map(e => [e.art, e.text]), a.ctx.ereignisse.map(e => [e.art, e.text]), `${modus}: Ereignisse`);
    for (const dt of [5, 60]) assert.deepEqual(lauf(dt, modus).b, a.b, `${modus}: dt = ${dt}`);
    t.diagnostic(`${modus}: dt = 1 und dt = 30 gleich bis auf die letzte Stelle: ${a.b.gaeste} Gäste, ${a.b.umsatz} Euro, Zufriedenheit ${a.b.zufriedenheit}, ${a.ctx.ereignisse.length} Ereignisse, Stellvertreter ${a.b.entscheidungen.stellvertreter}, Automatik ${a.b.entscheidungen.automatik}`);
  }
});

test('Zustand ist JSON: mitten am Tag speichern, laden, weiterrechnen', () => {
  const ctx = ctxNeu({ seed: 4 }), z = L.neu(PARK, 4);
  laufe(L, z, ctx, { tag: 1 }); L.befehl(z, vorlage('wartung'), ctx);
  laufe(L, z, ctx, { tag: 2, bis: 780 });
  const kopie = JSON.parse(JSON.stringify(z)), c2 = ctxNeu({ seed: 4 });
  assert.deepEqual(kopie, z);
  laufe(L, z, ctx, { tag: 2, von: 780 }); laufe(L, kopie, c2, { tag: 2, von: 780 });
  assert.deepEqual(kopie, z); assert.deepEqual(kopie.bericht, z.bericht);
  // eine Minute wird nie doppelt gerechnet, ein übersprungener Rest des Tages wird abgeschlossen
  const z3 = L.neu(PARK, 4), c3 = ctxNeu({ seed: 4 });
  laufe(L, z3, c3, { tag: 1, bis: 900 }); const vorher = JSON.stringify(z3);
  L.tick(z3, { tag: 1, minute: 600, dt: 30 }, c3); assert.equal(JSON.stringify(z3), vorher);
  L.tick(z3, { tag: 2, minute: 0, dt: 30 }, c3);
  assert.deepEqual([z3.tage.length, z3.bericht.tag, arten(c3, 'leitung-tagesbericht').length], [1, 1, 1]);
  // fehlt der 28. Tag, kommt die Bilanz am nächsten gespielten; und nur einmal
  laufe(L, z3, c3, { tag: 27 }); assert.equal(z3.bilanz, null); laufe(L, z3, c3, { tag: 29 }); laufe(L, z3, c3, { tag: 30 });
  assert.deepEqual([arten(c3, 'leitung-monatsbilanz').length, z3.bilanz.tage], [1, 3]);
  // eine Vorlage vor dem ersten Tag hat ihre volle Frist
  const z4 = L.neu(PARK, 4), c4 = ctxNeu({ seed: 4 });
  L.befehl(z4, vorlage('besetzung'), c4); assert.equal(L.lage(z4, c4).entscheidungen[0].frist, FRIST.besetzung);
  laufe(L, z4, c4, { tag: 1 }); assert.deepEqual(z4.bericht.uebernommen.map(u => u.minute), [FRIST.besetzung]);
});

test('kein Date, kein Math.random, kein DOM im Modul', () => {
  const ordner = new URL('../../js/park/sim/leitung/', import.meta.url);
  for (const datei of readdirSync(ordner)) {
    const code = readFileSync(new URL(datei, ordner), 'utf8');
    for (const [name, re] of Object.entries({ Date: /\bDate\b/, 'Math.random': /Math\s*\.\s*random/, window: /\bwindow\b/, document: /\bdocument\b/, performance: /\bperformance\b/, setTimeout: /\bset(Timeout|Interval)\b/ })) assert.ok(!re.test(code), `${datei}: ${name}`);
  }
});

test('Leistung: ein Tag in unter 50 ms', t => {
  const messe = (dt, lagen) => {
    let best = Infinity;
    for (let i = 0; i < 7; i++) { // der schnellste von sieben Läufen: der Rechner ist selten allein
      const ctx = ctxNeu({ lagen }), z = L.neu(PARK, 1), t0 = performance.now();
      laufe(L, z, ctx, { dt });
      best = Math.min(best, performance.now() - t0);
    }
    return best;
  };
  // Lagen in der Größe des fertigen Parks: 18 Fahrgeschäfte, 140 Abschnitte, 27 Wege, 89 Orte, 60 Stationen, 21 Betriebe, 120 Verbraucher, 60 Anlagen
  const gross = LAGEN();
  for (let i = 0; i < 14; i++) gross.bahnen[`b${i}`] = { status: 'faehrt', zuege: 2, proStunde: 700, wartezeit: 20 + i, g: { max: 3.9, min: -0.8, seit: 12 } };
  gross.gaeste.wege = Array.from({ length: 27 }, (_, i) => ({ nr: i, name: `Weg ${i}`, personen: 50 + i, dichte: 0.3 + i / 100 }));
  gross.gaeste.orte = Array.from({ length: 89 }, (_, i) => ({ nr: i, name: `Ort ${i}`, typ: i < 18 ? 'fahrt' : 'gastro', schlange: i, wartezeit: 10 + (i % 30) }));
  gross.gaeste.abschnitte = Array.from({ length: 140 }, (_, i) => ({ nr: i, name: `Abschnitt ${i}`, personen: 40 + i, dichte: 0.2 + i / 200 }));
  gross.betrieb.stationen = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`s${i}`, { name: `Station ${i}`, soll: 6, ist: 5, pause: 1, fehlt: 0 }]));
  gross.betrieb.betriebe = Object.fromEntries(Array.from({ length: 21 }, (_, i) => [`b${i}`, { name: `Betrieb ${i}`, offen: true, ausverkauft: [] }]));
  gross.netze.verbraucher = Object.fromEntries(Array.from({ length: 120 }, (_, i) => [`v${i}`, { name: `Verbraucher ${i}`, versorgt: true }]));
  gross.netze.anlagen = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`a${i}`, { name: `Anlage ${i}`, ok: true, auftrag: '' }]));
  const werte = { 'dt = 1 ohne andere Module': messe(1), 'dt = 30 ohne andere Module': messe(30), 'dt = 1 mit Lagen aller fünf Module': messe(1, gross), 'dt = 30 mit Lagen aller fünf Module': messe(30, gross) };
  for (const [name, ms] of Object.entries(werte)) { t.diagnostic(`${name}: ${ms.toFixed(1)} ms`); assert.ok(ms < 50, `${name}: ${ms.toFixed(1)} ms`); }
});

test('Sats: jeder Preis und jeder Umsatz, Kurs von außen', () => {
  const { z, ctx, b } = tag((z, ctx) => assert.ok(L.befehl(z, { art: 'kurs', satsJeEuro: 2000 }, ctx).ok));
  const l = L.lage(z, ctx);
  for (const k in LISTE) assert.equal(l.sats[k], LISTE[k] * 2000);
  assert.deepEqual([b.sats, l.umsatz.heuteSats, l.umsatz.monatSats, l.satsJeEuro], [Math.round(b.umsatz * 2000), Math.round(b.umsatz * 2000), Math.round(b.umsatz * 2000), 2000]);
  assert.equal(l.umsatz.monat, b.umsatz);
  assert.ok(Math.abs(preisindex(z.preise) - 1) < 1e-12 && STUFEN[2] === 1);
});
