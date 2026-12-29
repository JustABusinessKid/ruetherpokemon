// Park-Simulation, Modul gaeste: Fehler aus der Prüfung vom 28.12.2026, je Nummer ein Test. Jeder scheitert am Stand 5ae2c0ea und besteht danach.
// Nummer 16 (Rechenzeit) steht in sim-gaeste.test.mjs, Nummer 17 war ein Kommentar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PARK } from '../../js/park/daten.gen.js';
import * as G from '../../js/park/sim/gaeste/index.js';
import { A } from '../../js/park/sim/gaeste/netz.js';
import { FAHRT } from '../../js/park/sim/gaeste/orte.js';

const { NETZ, AUFTRAG } = G, P = G.ANNAHMEN;
const zufall = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const park = (tagart = 'spitze', { modus = 'simulation', seed = 7, lagen = {} } = {}) => {
  const ev = [], ctx = { modus, rng: zufall(seed), PARK, melde: e => { ev.push(e); }, lies: m => typeof lagen[m] === 'function' ? lagen[m]() : lagen[m] ?? null }, z = G.neu(PARK, seed), p = { z, ctx, ev,
    tu: b => G.befehl(z, b, ctx), lage: () => G.lage(z), verstoesse: () => G.pruefe(z, ctx),
    lauf: (von, bis, { tag = 1, dt = 5, jede } = {}) => { for (let m = von; m < bis; m += dt) { const n = Math.min(dt, bis - m); G.tick(z, { tag, minute: m, dt: n }, ctx); if (jede) jede(m + n); } return p; } };
  p.tu({ art: 'tagart', wert: tagart }); return p; };
const ab = name => A.findIndex(a => a.n === name), ort = (p, name) => p.lage().orte.find(o => o.name === name), hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const mittag = (opt, art = 'spitze') => { const p = park(art, opt).lauf(0, 720); p.tu({ art: 'gaeste', wert: 10000 }); return p; };

test('1: Die Räumung öffnet jeden Ausgang, auch gesperrte und das geschlossene Stahltor', t => {
  const p = mittag(); assert.ok(p.tu({ art: 'sperren', weg: 'Notgasse 5' }).ok); assert.ok(p.tu({ art: 'tore', zu: true, tor: 0 }).ok); p.tu({ art: 'raeumung' });
  const meldung = p.ev.find(e => e.art === 'gaeste-raeumung').text; p.lauf(720, 780, { dt: 1 }); const r = p.lage().raeumung;
  assert.ok(r.ausgaenge[5].personen > 1000, `Notausgang 5 zählt ${r.ausgaenge[5].personen} Personen`); assert.match(meldung, /wieder geöffnet: Stahltor, Notausgang 5/); assert.equal(p.lage().tore[0].zu, false);
  // Alle elf Ausgänge gesperrt
  const q = park('spitze').lauf(0, 720); for (let i = 1; i <= 10; i++) assert.ok(q.tu({ art: 'sperren', weg: `Notgasse ${i}` }).ok); assert.ok(q.tu({ art: 'sperren', weg: 'Vorplatz · Wartezone' }).ok);
  const n = q.lage().imPark; q.tu({ art: 'raeumung' }); assert.deepEqual(q.verstoesse(), []); q.lauf(720, 780, { dt: 1 }); assert.equal(q.lage().imPark, 0, `von ${n} Gästen ist niemand mehr im Park`);
  // Mitten in der Räumung: Ausgänge dürfen ausfallen, aber nie alle; pruefe sieht den Fall
  const s = mittag(); s.tu({ art: 'raeumung' }); for (let i = 1; i <= 10; i++) assert.ok(s.tu({ art: 'sperren', weg: `Notgasse ${i}` }).ok); const letzter = s.tu({ art: 'sperren', weg: 'Vorplatz · Wartezone' }); assert.equal(letzter.ok, false, 'der letzte Ausgang bleibt offen');
  s.lauf(720, 780, { dt: 1 }); assert.equal(s.lage().imPark, 0);
  const f = mittag(); f.tu({ art: 'raeumung' }); for (const a of NETZ.ausgaenge) f.z.sp[a.ab] = 2; assert.ok(f.verstoesse().some(x => /kein Ausgang/.test(x)));
  t.diagnostic(`Notgasse 5 und Stahltor vorher zu: Notausgang 5 zählt ${r.ausgaenge[5].personen}, das Stahltor ${r.ausgaenge[0].personen}, leer nach ${r.leerNachMinuten} Minuten. Alle elf vorher gesperrt, ${n} Gäste: leer nach ${q.lage().raeumung.leerNachMinuten} Minuten. Nur das Stahltor offen, 9.979 Gäste: ${s.lage().raeumung.leerNachMinuten} Minuten`);
});

test('2: Nummern bei platz, weg und abschnitt treffen, was sie nennen', () => {
  const sperre = b => { const p = park(); assert.ok(p.tu({ art: 'sperren', ...b }).ok, JSON.stringify(b)); return p.lage().gedraenge.sperren; };
  PARK.plaetze.forEach((x, i) => { assert.deepEqual(sperre({ platz: i }).map(a => A[a].n), [x.name], `platz ${i}`); assert.deepEqual(sperre({ platz: x.name }).map(a => A[a].n), [x.name]); });
  PARK.wege.forEach((x, i) => { const l = sperre({ weg: i }), eigene = A.map((_, a) => a).filter(a => A[a].w === i); assert.deepEqual(l, eigene.length ? eigene : [NETZ.wegMitte[i]], `weg ${i}: ${x.name}`); });
  A.forEach((a, i) => assert.deepEqual(sperre({ abschnitt: i }), [i]));
  for (const b of [{ platz: 6 }, { platz: -1 }, { weg: 27 }, { abschnitt: 78 }, { abschnitt: 1.5 }]) assert.equal(park().tu({ art: 'sperren', ...b }).ok, false, JSON.stringify(b));
  const p = park(); assert.ok(p.tu({ art: 'stand', nr: 3, nach: ab('Dorfplatz') }).ok); assert.equal(p.lage().staende[2].name, 'Dorfplatz', 'nach: Nummer wie in lage.abschnitte');
});

test('3: Der Regler lehnt unsinnige Werte ab und schickt niemanden heim', t => {
  const p = park().lauf(0, 720), vorher = JSON.stringify(p.z), n = p.lage().imPark;
  for (const wert of [undefined, null, 'abc', '', NaN, -5, 3e9, 10001, Infinity, {}, true]) { const a = p.tu({ art: 'gaeste', wert }); assert.equal(a.ok, false, `${wert}: ${a.text}`); assert.equal(JSON.stringify(p.z), vorher, `${wert} ändert nichts`); }
  for (const nr of [4294967299, 2.9, 'x', null]) assert.equal(p.tu({ art: 'stand', nr, nach: 'Dorfplatz' }).ok, false, `Stand ${nr}`);
  const a = p.tu({ art: 'gaeste', wert: 4000 }); assert.ok(a.ok); const gehen = p.z.ko.filter(k => k.en === -1).reduce((s, k) => s + k.n, 0); assert.match(a.text, new RegExp(`${gehen} davon gehen`)); assert.ok(n - gehen <= 4000 && n - gehen > 4000 - P.kohorte);
  // Der Regler setzt einen Stand, keine Differenz: gleich wieder hoch, und niemand geht
  assert.ok(p.tu({ art: 'gaeste', wert: '10000' }).ok); assert.equal(p.z.ko.filter(k => k.en === -1).length, 0); p.lauf(720, 735); assert.ok(p.lage().imPark > 9500, `15 Minuten später ${p.lage().imPark}`); assert.deepEqual(p.verstoesse(), []);
  t.diagnostic(`von ${n} auf 4.000: „${a.text}“; danach auf 10.000: um 12:15 ${p.lage().imPark} im Park`);
});

test('4: Eine Änderung der Öffnungszeit am laufenden Tag lässt die Besucherzahl gleich', t => {
  const zeilen = [];
  for (const [von, neu, um] of [[540, 540, 0], [540, 600, 660], [540, 480, 500], [600, 540, 560], [480, 660, 700], [660, 480, 700], [660, 480, 1100], [540, 660, 1000]]) {
    const L = { tag: 1, oeffnung: { von, bis: 1200 }, preise: {}, gaeste: { erwartet: 8500 } }, p = park('haupt', { seed: 3, lagen: { leitung: () => L } }); let sprung = 0, vor = 0;
    p.lauf(0, um); vor = p.z.n.gekommen; L.oeffnung.von = neu; p.lauf(um, 1440, { jede: () => { sprung = Math.max(sprung, p.z.n.gekommen - vor); vor = p.z.n.gekommen; } }); assert.equal(p.z.n.gekommen, 8500, `${hm(von)} auf ${hm(neu)} um ${hm(um)}: ${p.z.n.gekommen}`); assert.deepEqual(p.verstoesse(), []);
    zeilen.push(`${hm(von)} auf ${hm(neu)} um ${hm(um)}: ${p.z.n.gekommen}, höchstens ${sprung} in fünf Minuten`); }
  t.diagnostic(zeilen.join('; '));
});

test('5: Sperren, Tore, Einlassstopp und Räumung gelten über Mitternacht; in Casual räumt das Personal auf und meldet es', t => {
  const abend = modus => { const p = park('haupt', { modus }).lauf(0, 1260); p.tu({ art: 'sperren', weg: 'Lotsengang' }); p.tu({ art: 'umleiten', platz: 'Hansaplatz' }); p.tu({ art: 'tore', zu: true }); p.tu({ art: 'einlass', offen: false }); return p.lauf(1260, 1440); };
  const sim = abend('simulation'), vorher = sim.lage(); assert.equal(vorher.gedraenge.sperren.length, 2); sim.ev.length = 0; sim.lauf(0, 300, { tag: 2 }); let l = sim.lage();
  assert.deepEqual(l.gedraenge.sperren, vorher.gedraenge.sperren); assert.deepEqual(l.gedraenge.umleitungen, [ab('Hansaplatz')]); assert.equal(l.tore.filter(x => x.zu).length, 6); assert.equal(l.einlass.gesperrt, true);
  sim.lauf(300, 600, { tag: 2 }); assert.equal(sim.lage().eingelassen, 0, 'niemand hat den Einlass geöffnet'); assert.ok(sim.ev.some(e => e.art === 'gaeste-einlass-zu' && /öffnet, aber/.test(e.text)), 'um 9 Uhr sagt es der Leitstand');
  sim.tu({ art: 'tore', zu: false }); sim.tu({ art: 'einlass', offen: true }); sim.lauf(600, 660, { tag: 2 }); assert.ok(sim.lage().eingelassen > 0); assert.deepEqual(sim.verstoesse(), []);
  const cas = abend('casual'); cas.ev.length = 0; cas.lauf(0, 300, { tag: 2 }); l = cas.lage(); assert.deepEqual([l.gedraenge.sperren, l.gedraenge.umleitungen, l.einlass.gesperrt], [[], [], false]); assert.equal(l.tore.filter(x => x.zu).length, 6, 'die Tore führt die Zentrale, in beiden Modi');
  const m = cas.ev.find(e => e.art === 'gaeste-morgen'); assert.match(m.text, /Einlass.*Sperren/);
  // Räumung ohne Entwarnung: Der Park bleibt leer, bis jemand sie aufhebt. Eine Räumung kurz vor Mitternacht läuft zu Ende
  const r = park('haupt').lauf(0, 1435); r.tu({ art: 'raeumung' }); r.lauf(1435, 1440).lauf(0, 600, { tag: 2 }); l = r.lage(); assert.equal(l.raeumung.laeuft, false); assert.equal(l.raeumung.ausgaenge.reduce((s, x) => s + x.personen, 0), l.hotelgaeste); assert.equal(l.imPark, 0); assert.equal(l.einlass.grund, 'raeumung'); assert.deepEqual(r.verstoesse(), []);
  r.tu({ art: 'entwarnung' }); r.lauf(600, 720, { tag: 2 }); l = r.lage(); assert.ok(l.eingelassen > 0); assert.equal(r.z.ko.filter(k => k.ho && k.s !== 11).reduce((s, k) => s + k.n, 0), l.hotelgaeste); assert.deepEqual(r.verstoesse(), []);
  // Gleichlauf über Mitternacht
  for (const modus of ['simulation', 'casual']) { const lauf = dt => { const g = park('haupt', { modus }).lauf(0, 1260, { dt }); g.tu({ art: 'sperren', platz: 0 }); g.tu({ art: 'einlass', offen: false }); g.lauf(1260, 1410, { dt }); g.tu({ art: 'raeumung' }); g.lauf(1410, 1440, { dt }).lauf(0, 600, { tag: 2, dt }); g.tu({ art: 'entwarnung' }); g.lauf(600, 1440, { tag: 2, dt }); return JSON.stringify([g.z, g.ev]); }; assert.equal(lauf(30), lauf(1), `${modus}: dt = 30 gleich dt = 1`); }
  t.diagnostic(`Simulation Tag 2, 5:00: 2 Abschnitte gesperrt, 6 Tore zu, Einlass gestoppt. Casual: „${m.text}“ Räumung um 23:55: leer nach ${l.raeumung?.leerNachMinuten ?? r.ev.find(e => e.art === 'gaeste-geraeumt').minuten} Minuten, gilt am Morgen noch`);
});

test('6: Bei Bahnstillstand werden Zeitfenster neu vergeben', t => {
  const stand = (modus, dann) => { const bahnen = {}, p = park('spitze', { modus, seed: 2, lagen: { bahnen: () => bahnen } }).lauf(0, 900), i = FAHRT.find(o => o.name === 'Sturmbucht').i, haengen = () => p.z.ko.filter(k => k.vz === i || k.gr === i).reduce((s, k) => s + k.n, 0), vorher = haengen();
    bahnen.sturmbucht = { status: 'stillstand', proStunde: 0 }; const spur = []; p.lauf(900, 1080, { dt: 1, jede: m => { if (dann && m === 915) spur.push(p.tu({ art: 'fenster', ort: 'Sturmbucht' })); assert.equal(p.z.ovp[i] + p.z.ount[i], haengen()); if ([915, 922, 959, 962, 1080].includes(m)) spur.push(haengen()); } }); assert.deepEqual(p.verstoesse(), []); return { p, vorher, spur, i }; };
  const cas = stand('casual'); assert.ok(cas.vorher > 100); assert.equal(cas.spur[1], 0, 'Casual: nach 20 Minuten hat niemand mehr ein Fenster an der stehenden Bahn'); assert.ok(cas.p.ev.some(e => e.art === 'gaeste-fenster-neu' && /Personal/.test(e.text)));
  const sim = stand('simulation'); assert.ok(sim.p.ev.some(e => e.art === 'gaeste-fenster' && /neu vergeben\?/.test(e.text)), 'Simulation: der Parkleiter wird gefragt'); assert.ok(sim.spur[2] > 0, 'von selbst passiert nichts'); assert.equal(sim.spur[3], 0, 'nach einer Stunde geben die Gäste selbst auf'); assert.ok(!sim.p.ev.some(e => e.art === 'gaeste-fenster-neu' && /Personal/.test(e.text)));
  const bef = stand('simulation', true); assert.ok(bef.spur[0].ok, bef.spur[0].text); assert.equal(bef.spur[2], 0, 'auf Befehl sofort'); assert.equal(bef.p.z.oq[bef.i], 0, 'auch wer ansteht, wählt neu');
  assert.equal(bef.p.tu({ art: 'fenster', ort: 'Volldampf' }).ok, false, 'an einer fahrenden Bahn gibt es nichts zu vergeben'); assert.equal(bef.p.tu({ art: 'fenster', ort: '' }).ok, false);
  t.diagnostic(`Sturmbucht steht ab 15:00. Gebucht oder gerufen vorher, nach 15, 22, 59, 62 und 180 Minuten: Casual ${[cas.vorher, ...cas.spur].join(', ')}; Simulation ${[sim.vorher, ...sim.spur].join(', ')}; Befehl um 15:15: ${[bef.vorher, ...bef.spur.slice(1)].join(', ')}`);
});

test('7: Anstehen bei Stillstand und sinkendem Durchsatz (Messwerte); Premium hält 15 Minuten, solange die Bahn fährt', t => {
  // Ohne Störung gilt die Zusage für jeden, auch für Hotelgäste (die Lage zählte sie früher nicht mit: Lauf 35 hatte 16 Minuten)
  { let w = 0; for (const seed of [33, 34, 35, 36]) { const p = park('haupt', { seed }).lauf(0, 1440, { dt: 10 }); w = Math.max(w, ...p.z.ko.map(k => k.wx)); assert.ok(p.lage().warten.laengstesAnstehen >= Math.max(...p.z.ko.filter(k => !k.pr).map(k => k.wx)), 'die Lage kennt das längste Anstehen aller Gäste'); } assert.ok(w <= AUFTRAG.fenster, `ohne Störung ${w} Minuten`); }
  const faelle = { 'Durchsatz ab 12 Uhr halbiert': [720, 1440, .5], 'Durchsatz ab 12 Uhr auf ein Drittel': [720, 1440, 1 / 3], 'Stillstand 15 Minuten': [720, 735, 0], 'Stillstand 35 Minuten': [720, 755, 0] };
  for (const modus of ['simulation', 'casual']) for (const [name, [von, bis, teil]] of Object.entries(faelle)) { let w = 0, wp = 0, f = 0, fp = 0, lang = 0;
    for (let seed = 1; seed <= 6; seed++) { let an = false; const lage = Object.fromEntries(FAHRT.map(o => [o.id, { status: teil ? 'offen' : 'stillstand', proStunde: o.proStunde * teil }])), p = park('spitze', { modus, seed, lagen: { bahnen: () => an ? lage : null } });
      const jede = () => { for (const o of FAHRT) if (p.z.ops[o.i] > 0 && p.z.oan[o.i] - p.z.oab[o.i] > P.kohorte) lang = Math.max(lang, (p.z.oan[o.i] - p.z.oab[o.i]) / (p.z.ops[o.i] / 60)); };
      p.lauf(0, von, { dt: 1, jede }); an = true; p.lauf(von, bis, { dt: 1, jede }); an = false; p.lauf(bis, 1440, { dt: 1, jede }); assert.deepEqual(p.verstoesse(), []); const x = p.lage().warten; w = Math.max(w, x.laengstesAnstehen); wp = Math.max(wp, x.laengstesAnstehenPremium); f = Math.max(f, x.laengstesAnstehenOhneStillstand); fp = Math.max(fp, x.laengstesAnstehenOhneStillstandPremium); }
    assert.ok(lang <= AUFTRAG.fenster + 1e-9, `${modus}, ${name}: Niemand hat mehr als 15 Minuten Schlange vor sich, gemessen ${lang.toFixed(1)}`);
    if (teil) assert.ok(wp <= AUFTRAG.fenster, `${modus}, ${name}: Premium steht ${wp} Minuten an`);
    assert.ok(fp <= AUFTRAG.fenster, `${modus}, ${name}: Premium ${fp} Minuten ohne Stillstand`); if (!teil) assert.ok(f <= AUFTRAG.fenster, `${modus}, ${name}: ${f} Minuten ohne Stillstand`); if (teil) assert.equal(w, f, 'ohne Stillstand sind beide Werte gleich');
    t.diagnostic(`${modus}, ${name} (alle Bahnen, 6 Läufe): längstes Anstehen ${w} Minuten, davon in Fahrt ${f}; Premium ${wp}, davon in Fahrt ${fp}; längste Schlange ${lang.toFixed(1)} Minuten Durchsatz${teil && f > AUFTRAG.fenster ? '. Zusage von 15 Minuten: nicht erreicht' : ''}`); }
});

test('8: Wasser und Snacks nur bei Stillstand und einmal je Stillstand', () => {
  const bahnen = {}, p = park('spitze', { lagen: { bahnen: () => bahnen } }).lauf(0, 720), inka = 'Die Rache der Inka', wasser = () => p.tu({ art: 'wasser', ort: inka }), zuf = () => p.lage().zufriedenheit.gesamt; assert.ok(ort(p, inka).schlange > 0);
  const vorher = zuf(); assert.equal(wasser().ok, false, 'die Bahn fährt'); assert.equal(zuf(), vorher);
  bahnen['bahn-inka'] = { status: 'stillstand', proStunde: 0 }; p.lauf(720, 725); assert.ok(wasser().ok); const einmal = zuf(), n = p.lage().warten.wasserUndSnacks; for (let i = 0; i < 20; i++) assert.equal(wasser().ok, false); assert.equal(zuf(), einmal); assert.equal(p.lage().warten.wasserUndSnacks, n);
  delete bahnen['bahn-inka']; p.lauf(725, 780); bahnen['bahn-inka'] = { status: 'stillstand', proStunde: 0 }; p.lauf(780, 785); assert.ok(wasser().ok, 'beim nächsten Stillstand wieder');
});

test('9: Leere, sinnlose und mehrdeutige Namen treffen nichts', () => {
  const p = park().lauf(0, 720); for (const w of ['', ' ', '!!!', '?', 'e', 'er', 'Toiletten', 'Mobiler Stand', {}, [], true]) { for (const feld of ['weg', 'platz', 'abschnitt']) assert.equal(p.tu({ art: 'sperren', [feld]: w }).ok, false, `sperren ${feld} ${JSON.stringify(w)}`); assert.equal(p.tu({ art: 'stand', nr: 1, nach: w }).ok, false); for (const art of ['zusatz', 'wasser']) assert.equal(p.tu({ art, ort: w }).ok, false, `${art} ${JSON.stringify(w)}`); assert.equal(p.tu({ art: 'durchsage', text: 'Bitte außen herum.', meiden: w }).ok, false, `meiden ${JSON.stringify(w)}`); }
  assert.equal(p.tu({ art: 'durchsage', text: 'Bitte außen herum.', meiden: 'Gibtsnicht' }).ok, false); assert.equal(p.tu({ art: 'durchsage', text: {} }).ok, false); assert.deepEqual([...p.lage().gedraenge.sperren, ...p.lage().gedraenge.umleitungen], []);
  for (const w of ['Volldampf', 'volldampf', 'bahn-mlc', 'Inka', 'Nordlicht']) assert.ok(p.tu({ art: 'zusatz', ort: w }).ok, w); assert.ok(p.tu({ art: 'sperren', weg: 'Kesselhaus' }).ok, 'ein Ort nennt seinen Abschnitt'); assert.ok(p.tu({ art: 'durchsage', text: 'Willkommen.' }).ok);
  assert.ok(p.tu({ art: 'stand', nr: 4, nach: 'Hansaplatz' }).ok); p.tu({ art: 'sperren', weg: 'Mobiler Stand 4' }); assert.ok(p.lage().gedraenge.sperren.includes(ab('Hansaplatz')), 'ein versetzter Stand nennt seinen neuen Platz');
});

test('10 und 11: Einlass sagt die Wahrheit, als Antwort und in der Lage', t => {
  const p = park('spitze').lauf(0, 540); let m = 540; while (!p.z.ein.stopp && m < 900) p.lauf(m, ++m, { dt: 1 }); assert.ok(p.z.ein.stopp, 'am Spitzentag hält der Einlass'); const n = p.z.n.eingelassen, a = p.tu({ art: 'einlass', offen: true }); assert.equal(a.ok, false); assert.match(a.text, /Einlassstopp/); p.lauf(m, m + 10); assert.equal(p.z.n.eingelassen, n);
  p.tu({ art: 'einlass', offen: false }); const b = p.tu({ art: 'einlass', offen: true }); assert.ok(b.ok); assert.match(b.text, /freigegeben.*Einlassstopp/); assert.equal(p.lage().einlass.grund, 'voll');
  const q = park('haupt'); assert.equal(q.tu({ art: 'einlass', offen: true }).ok, false, 'nachts'); assert.equal(q.lage().einlass.grund, 'zeit');
  // Den ganzen Tag jede Minute: Sagt die Lage „zu“, kommt in der nächsten Minute niemand hinein; sagt sie „offen“ und warten Gäste, kommt in fünf Minuten jemand
  let offenSeit = 0, zuMinuten = 0, vorher = 0, war = q.lage().einlass.offen; q.lauf(0, 1440, { dt: 1, jede: x => { if (x === 600) q.tu({ art: 'tore', zu: true, tor: 0 }); if (x === 630) q.tu({ art: 'tore', zu: false, tor: 0 }); const ein = q.z.n.eingelassen; if (!war) { zuMinuten++; assert.equal(ein, vorher, `${hm(x)}: laut Lage zu`); offenSeit = 0; } else { offenSeit = ein > vorher || q.z.n.vor === 0 ? 0 : offenSeit + 1; assert.ok(offenSeit < 5, `${hm(x)}: laut Lage offen, aber niemand kommt hinein`); } vorher = ein; war = q.lage().einlass.offen; } });
  const um = (minute, tun) => { const x = park('haupt').lauf(0, minute); if (tun) x.tu(tun); return x.lage().einlass; }; assert.equal(um(180).offen, false); assert.equal(um(1300).offen, false); assert.equal(um(600).offen, true); assert.equal(um(600, { art: 'tore', zu: true, tor: 0 }).grund, 'tor'); assert.equal(um(600, { art: 'raeumung' }).grund, 'raeumung');
  t.diagnostic(`Antwort im Einlassstopp: „${a.text}“ Hauptsaison: ${zuMinuten} von 1.440 Minuten laut Lage zu, in keiner davon kam jemand hinein`);
});

test('12: Eine Umleitung des Personals endet auch nach einer Räumung', () => {
  const p = mittag({ modus: 'casual' }, 'neben'), ziel = ab('Ankergasse 3'); let n = 0;      // Nebensaison: Der Regler holt sieben von zehn Gästen frisch in den Park, sie stehen noch ohne Zeitfenster
  for (const k of p.z.ko) if (k.s === 2 && n < 48 && k.vz < 0 && k.gr < 0 && A[k.ab].welt !== 'eingang') { p.z.pers[k.ab] -= k.n; k.ab = ziel; p.z.pers[ziel] += k.n; k.bis = 760; n++; }
  p.lauf(720, 724, { dt: 1 }); assert.deepEqual(p.lage().gedraenge.umleitungen, [ziel]); p.tu({ art: 'raeumung' }); p.lauf(724, 745, { dt: 1 }); assert.equal(p.lage().imPark, 0); p.tu({ art: 'entwarnung' }); p.lauf(745, 760); assert.deepEqual(p.lage().gedraenge.umleitungen, []); assert.ok(p.ev.some(e => e.art === 'gaeste-umleitung-ende'));
});

test('13: Hotelgäste kommen nach der Entwarnung zurück in ihr Hotel', t => {
  const da = p => p.z.ko.filter(k => k.ho && k.s !== 11).reduce((s, k) => s + k.n, 0), zeilen = [];
  for (const um of [720, 1290, 1400]) { const p = park('haupt').lauf(0, um), h = p.lage().hotelgaeste; p.tu({ art: 'raeumung' }); p.lauf(um, um + 20, { dt: 1 }); assert.equal(p.lage().imPark, 0); assert.equal(da(p), 0); p.tu({ art: 'entwarnung' }); const unterwegs = p.lage().hotelgaesteUnterwegs; let zurueck = 0;
    p.lauf(um + 20, 1440, { dt: 1, jede: m => { assert.deepEqual(p.verstoesse(), [], hm(m)); if (!zurueck && da(p) === h) zurueck = m; } }); const l = p.lage(); assert.equal(l.imPark, h, `um Mitternacht sind ${l.imPark} von ${h} Hotelgästen im Park`); assert.ok(zurueck > um + 20); assert.equal(unterwegs, h); assert.equal(l.verteilung.shopsHotelsService, h); assert.equal(l.gegangen + l.abgewiesen, l.gekommen); assert.equal(l.zufriedenheit.gaeste, l.eingelassen + h, 'jeder zählt einmal');
    zeilen.push(`Räumung ${hm(um)}: ${h} Hotelgäste sind ${zurueck - um - 20} Minuten nach der Entwarnung zurück`); }
  // Zweite Räumung, während sie noch unterwegs sind; der Regler rechnet sie mit
  const p = mittag(); p.tu({ art: 'raeumung' }); p.lauf(720, 740, { dt: 1 }); p.tu({ art: 'entwarnung' }); p.tu({ art: 'gaeste', wert: 10000 }); p.lauf(740, 742, { dt: 1 }); p.tu({ art: 'raeumung' }); p.lauf(742, 770, { dt: 1, jede: () => assert.deepEqual(p.verstoesse(), []) }); assert.equal(p.lage().imPark, 0); p.tu({ art: 'entwarnung' }); p.tu({ art: 'gaeste', wert: 10000 });
  p.lauf(770, 900, { dt: 1, jede: () => { assert.deepEqual(p.verstoesse(), []); assert.ok(p.z.n.drin <= AUFTRAG.voll); } }); assert.equal(da(p), p.lage().hotelgaeste); t.diagnostic(zeilen.join('; '));
});

test('13b: Tagesgäste kommen zurück, wenn die Entwarnung vor 15 Uhr kommt, und zahlen kein zweites Ticket', t => {
  for (const [um, wieder] of [[720, true], [860, true], [880, false]]) { const p = park('haupt').lauf(0, um), v = p.lage(), h = v.hotelgaeste; p.tu({ art: 'raeumung' }); p.lauf(um, um + 20, { dt: 1 }); assert.equal(p.lage().imPark, 0); p.tu({ art: 'entwarnung' });
    const l = p.lage(), text = p.ev.find(e => e.art === 'gaeste-entwarnung').text, ko = p.z.ko.length; assert.equal(l.tagesgaesteUnterwegs > 0, wieder); assert.match(text, wieder ? /Tagesgäste kommen in der nächsten Stunde wieder/ : /Die Tagesgäste fahren heim/); assert.equal(l.eingelassen, v.eingelassen);
    if (wieder) assert.ok(l.tagesgaesteUnterwegs > (v.imPark - h) * .7, `${l.tagesgaesteUnterwegs} von ${v.imPark - h}`);
    p.lauf(um + 20, 1440, { dt: 1, jede: m => { assert.deepEqual(p.verstoesse(), [], hm(m)); if (m === um + 150) t.diagnostic(`Räumung ${hm(um)} mit ${v.imPark} Gästen: ${hm(m)} sind ${p.lage().imPark} im Park`); } });
    const e = p.lage(), alte = p.z.ko.filter(k => !k.ho && k.id < ko && k.an > um + 20); assert.equal(alte.length > 0, wieder); assert.equal(e.tagesgaesteUnterwegs, 0); assert.equal(e.gegangen + e.abgewiesen, e.gekommen); assert.equal(e.zufriedenheit.gaeste, e.eingelassen + h, 'jeder zählt einmal'); }
  // Zweite Räumung, während ein Teil vor dem Tor steht und ein Teil unterwegs ist
  const p = mittag(); p.tu({ art: 'raeumung' }); p.lauf(720, 740, { dt: 1 }); p.tu({ art: 'entwarnung' }); p.lauf(740, 765, { dt: 1 }); assert.ok(p.lage().vorDemTor > 0 && p.lage().tagesgaesteUnterwegs > 0); p.tu({ art: 'raeumung' }); p.lauf(765, 790, { dt: 1, jede: () => assert.deepEqual(p.verstoesse(), []) }); assert.equal(p.lage().imPark, 0);
  p.tu({ art: 'entwarnung' }); p.lauf(790, 1440, { dt: 1, jede: () => assert.deepEqual(p.verstoesse(), []) }); const e = p.lage(); assert.ok(e.hoechststand > 5000); assert.equal(e.gegangen + e.abgewiesen, e.gekommen); assert.equal(e.zufriedenheit.gaeste, e.eingelassen + e.hotelgaeste);
});

test('14: Gehende Figuren bleiben auf dem Pflaster, Wartende stehen am Fahrgeschäft', t => {
  const R = JSON.parse(fs.readFileSync(new URL('../../tools/park/data/imaginelane-karte.json', import.meta.url), 'utf8')).aussen.raster, frei = ([x, y]) => '.,=_DP'.includes(R[Math.floor(y)]?.[Math.floor(x)] ?? '#');
  let gehend = 0, daneben = 0, strecken = 0, durchsHaus = 0, wartend = 0, fehlend = 0;
  for (const art of ['haupt', 'spitze']) { const p = park(art); p.lauf(0, 1380, { dt: 10, jede: m => { const s = G.sichtbar(p.z, 280, 280, 400), v = G.verteilung(p.z); if (s.wartend !== v.wartebereiche) fehlend++; wartend += s.wartend; assert.equal(s.personen, v.gassen + p.z.n.vor, `${hm(m)}: jede Person auf den Wegen ist sichtbar`);
    for (const f of s.figuren) { if (f.tut !== 'geht') { if (!frei(f.feld)) daneben++; continue; } gehend++; if (!frei(f.feld)) daneben++; const d = Math.hypot(f.nach[0] - f.feld[0], f.nach[1] - f.feld[1]); strecken++; for (let k = 0; k <= d * 4; k++) if (!frei([f.feld[0] + (f.nach[0] - f.feld[0]) * k / Math.max(1, d * 4), f.feld[1] + (f.nach[1] - f.feld[1]) * k / Math.max(1, d * 4)])) { durchsHaus++; break; } } } }); }
  assert.equal(daneben, 0, `${daneben} Figuren stehen auf Haus, Pflanzung oder Wasser`); assert.equal(durchsHaus, 0, `${durchsHaus} von ${strecken} Strecken bis zum nächsten Knick führen durch ein Haus`); assert.equal(fehlend, 0, 'jeder Wartende ist sichtbar'); assert.ok(wartend > 0);
  const p = park('haupt').lauf(0, 780), inka = PARK.orte['inka-station'].tuer, s = G.sichtbar(p.z, inka[0], inka[1], 6), an = s.figuren.filter(f => f.tut === 'steht an' && f.ziel === 'Die Rache der Inka'); assert.equal(an.reduce((a, f) => a + f.personen, 0), ort(p, 'Die Rache der Inka').schlange); assert.ok(an.length > 0);
  // Schrittweise: Eine gehende Figur springt nicht. Größter Weg je Minute gegen das freie Tempo (80,4 m), Umwege um Ecken eingerechnet
  let sprung = 0; const alt = new Map(); p.lauf(780, 840, { dt: 1, jede: () => { for (const k of p.z.ko) { if (k.s !== 1) { alt.delete(k.id); continue; } const f = G.sichtbar({ ...p.z, ko: [k] }, 280, 280, 400).figuren[0].feld, v = alt.get(k.id); if (v) sprung = Math.max(sprung, Math.hypot(f[0] - v[0], f[1] - v[1]) * NETZ.feld); alt.set(k.id, f); } } });
  assert.ok(sprung < 160, `größter Schritt ${sprung.toFixed(0)} m in einer Minute`);
  t.diagnostic(`${gehend} gehende Figuren an zwei Tagen, ${daneben} neben dem Pflaster, ${durchsHaus} Strecken durch ein Haus; größter Schritt einer Figur ${sprung.toFixed(0)} m je Minute (freies Tempo 80 m)`);
});

test('15: Jede Annahme des Moduls steht in der Übergabe', () => {
  const text = fs.readFileSync(new URL('../../docs/park/sim-gaeste.md', import.meta.url), 'utf8'), fehlt = [...Object.keys(P).map(k => `P.${k}`), ...Object.keys(G.ANNAHMEN_ORTE ?? { keine: 0 }).map(k => `ANNAHMEN_ORTE.${k}`)].filter(k => !text.includes(`\`${k}\``));
  assert.deepEqual(fehlt, []); for (const o of G.ORTE.filter(o => o.kueche && o.typ !== 'stand')) assert.ok(text.includes(`${o.name} ${hm(o.von)} bis ${hm(o.bis)}`), `Öffnungszeit ${o.name}`);
  for (const b of Object.keys(G.BEFEHLE)) assert.ok(text.includes(`\`${b}\``), `Befehl ${b}`); for (const m of ['sicherheit-zeitfenster-neu', 'sicherheit-schutz-suchen', 'sicherheit-raeumung-ende']) assert.ok(text.includes(m), m);
});
