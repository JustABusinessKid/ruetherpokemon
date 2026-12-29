// Park-Simulation, Modul gaeste: Läufe mit Messwert. Abnahmepunkte 4 und 19, Verteilung zur Mittagsspitze, Erhaltung, Gleichlauf, Rechenzeit, Befehle.
// Messwerte stehen als Diagnose in der Ausgabe von node --test. Geprüft wird, was das Modul zusichert; Planzahlen des Auftrags werden gemessen und genannt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PARK } from '../../js/park/daten.gen.js';
import * as G from '../../js/park/sim/gaeste/index.js';
import { A, VORP } from '../../js/park/sim/gaeste/netz.js';
import { FAHRT, HOTELS } from '../../js/park/sim/gaeste/orte.js';

const { NETZ, AUFTRAG } = G;
// Ein kleiner ctx nach docs/park/sim.md. lagen: { leitung: {...} oder () => ({...}) } steht für die Lage anderer Module; fehlt eines, liefert lies null.
const zufall = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ctxNeu = ({ modus = 'simulation', seed = 1, lagen = {} } = {}) => { const ereignisse = []; return { modus, rng: zufall(seed), PARK, ereignisse, lagen, melde: e => { ereignisse.push(e); }, lies: modul => { const l = lagen[modul]; return l === undefined ? null : typeof l === 'function' ? l() : l; } }; };
const laufe = (modul, z, ctx, { tag = 1, von = 0, bis = 1440, dt = 1, jede } = {}) => { for (let m = von; m < bis; m += dt) { const schritt = Math.min(dt, bis - m); modul.tick(z, { tag, minute: m, dt: schritt }, ctx); if (jede) jede(m + schritt); } return z; };
const uhrzeit = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const tag = (tagart, { modus = 'simulation', seed = 7, lagen, dt = 1, bis = 1440, jede } = {}) => { const ctx = ctxNeu({ modus, seed, lagen }), z = G.neu(PARK, seed); G.befehl(z, { art: 'tagart', wert: tagart }, ctx); laufe(G, z, ctx, { dt, bis, jede: jede && (m => jede(m, z, ctx)) }); return { z, ctx }; };
// Mittagslage: Spitzentag bis 12 Uhr gerechnet, dann stellt der Regler den Park auf 10.000 Gäste.
const mittag = (modus = 'simulation', lagen, art = 'spitze') => { const s = tag(art, { modus, lagen, bis: 720 }); s.vorher = G.lage(s.z, s.ctx).imPark; G.befehl(s.z, { art: 'gaeste', wert: AUFTRAG.voll }, s.ctx); return s; };
const anteile = v => { const n = Object.values(v).reduce((s, x) => s + x, 0); return Object.entries(v).map(([k, x]) => `${k} ${x} (${(x / n * 100).toFixed(0)} %)`).join(', '); };
const PLAN = { gassen: 4100, wartebereiche: 3600, fahrgeschaefte: 900, restaurants: 900, shopsHotelsService: 500 };

test('Vertrag: Schnittstelle, Zustand nur aus JSON-Werten, läuft ohne andere Module', () => {
  assert.equal(G.MODUL, 'gaeste');
  for (const f of ['neu', 'tick', 'befehl', 'lage', 'pruefe', 'sichtbar']) assert.equal(typeof G[f], 'function', f);
  const { z, ctx } = tag('haupt', { bis: 780 });
  assert.deepEqual(G.pruefe(z, ctx), []);
  const kopie = JSON.parse(JSON.stringify(z)); assert.deepEqual(kopie, z, 'der Zustand übersteht JSON');
  laufe(G, z, ctx, { von: 780, bis: 900 }); laufe(G, kopie, ctxNeu(), { von: 780, bis: 900 });
  assert.deepEqual(kopie, z, 'ein gespeicherter und geladener Zustand rechnet gleich weiter');
  assert.deepEqual(JSON.parse(JSON.stringify(G.lage(z, ctx))), G.lage(z, ctx), 'die Lage ist JSON');
  assert.equal(G.befehl(z, { art: 'gibtesnicht' }, ctx).ok, false);
  for (const art of Object.keys(G.BEFEHLE)) assert.ok(!G.befehl(G.neu(PARK, 1), { art }, ctxNeu()).text.startsWith('Unbekannter Befehl'), art);
});

test('Erhaltung: niemand verschwindet oder entsteht (Spitzentag, jede Viertelstunde nachgezählt)', t => {
  let proben = 0, hoechst = 0;
  const { z, ctx } = tag('spitze', { jede: (m, z, ctx) => { if (m % 15) return; proben++; assert.deepEqual(G.pruefe(z, ctx), [], uhrzeit(m)); const l = G.lage(z, ctx); hoechst = Math.max(hoechst, l.imPark);
    assert.equal(Object.values(l.verteilung).reduce((s, x) => s + x, 0), l.imPark, 'die fünf Aufenthaltsarten ergeben alle Gäste im Park');
    assert.equal(l.gekommen + l.hotelgaeste, l.imPark + l.vorDemTor + l.gegangen + l.abgewiesen, uhrzeit(m)); assert.ok(l.imPark <= AUFTRAG.voll); } });
  const l = G.lage(z, ctx);
  assert.equal(l.imPark, l.hotelgaeste, 'um Mitternacht sind nur die Hotelgäste im Park');
  assert.equal(l.gegangen + l.abgewiesen, l.gekommen);
  t.diagnostic(`${proben} Zählungen ohne Abweichung. Gekommen ${l.gekommen}, eingelassen ${l.eingelassen}, ohne Einlass gegangen ${l.abgewiesen}, Hotelgäste ${l.hotelgaeste}, höchster Stand ${l.hoechststand} um ${uhrzeit(l.hoechststandUm)}`);
});

test('Gleichlauf: dt = 1 und dt = 30 führen zum selben Tagesergebnis', t => {
  for (const tagart of ['spitze', 'neben']) {
    const a = tag(tagart, { dt: 1 }), b = tag(tagart, { dt: 30 }), c = tag(tagart, { dt: 7 });
    assert.deepEqual(b.z, a.z, `${tagart}: Zustand nach dt = 30 gleich dem nach dt = 1`); assert.deepEqual(c.z, a.z, `${tagart}: dt = 7`);
    assert.deepEqual(G.lage(b.z, b.ctx), G.lage(a.z, a.ctx)); assert.deepEqual(b.ctx.ereignisse, a.ctx.ereignisse, 'dieselben Meldungen');
    const l = G.lage(a.z, a.ctx); t.diagnostic(`${tagart}: Abweichung 0 (Zustand, Lage und ${a.ctx.ereignisse.length} Meldungen gleich); Zufriedenheit ${l.zufriedenheit.gesamt}, Ausgaben ${l.ausgaben.gastro} und ${l.ausgaben.shop} Euro`);
  }
});

test('Tagesarten: 8.500, 3.500 und 6.500 Besucher; am Spitzentag hält der Einlass bei 10.000', t => {
  for (const [art, soll] of Object.entries(AUFTRAG.besucher)) { const { z, ctx } = tag(art), l = G.lage(z, ctx); assert.ok(Math.abs(l.gekommen - soll) <= 1, `${art}: ${l.gekommen}`); assert.deepEqual(G.pruefe(z, ctx), []);
    t.diagnostic(`${art}: ${l.gekommen} Besucher, höchster Stand ${l.hoechststand} um ${uhrzeit(l.hoechststandUm)}, längste Wartezeit am Einlass ${l.einlass.laengsteWartezeit} Minuten, ohne Einlass gegangen ${l.abgewiesen}, Zufriedenheit ${l.zufriedenheit.gesamt}, Ausgaben je Gast ${l.ausgaben.gastro} Euro Gastronomie und ${l.ausgaben.shop} Euro Shops (Ausgangswerte ${AUFTRAG.gastro} und ${AUFTRAG.shop})`); }
  let hoechst = 0, um = 0, eingelassenJeStunde = 0, vorher = 0, mittags = 0;
  const { z, ctx } = tag('spitze', { jede: (m, z, ctx) => { const n = z.n; if (m === 720) mittags = n.drin; if (n.drin > hoechst) { hoechst = n.drin; um = m; } assert.ok(n.drin <= AUFTRAG.voll, `${uhrzeit(m)}: ${n.drin}`); if (m % 60 === 0) { eingelassenJeStunde = Math.max(eingelassenJeStunde, n.eingelassen - vorher); vorher = n.eingelassen; } } });
  const stopp = ctx.ereignisse.find(e => e.art === 'gaeste-einlassstopp'), l = G.lage(z, ctx);
  assert.ok(eingelassenJeStunde <= AUFTRAG.einlassProStunde + 3 * G.ANNAHMEN.kohorte, `Einlass höchstens ${AUFTRAG.einlassProStunde} je Stunde, gemessen ${eingelassenJeStunde}`);
  assert.ok(stopp, 'der Einlassstopp wird gemeldet');
  t.diagnostic(`Spitzentag: Andrang ${l.gekommen}, Einlass höchstens ${eingelassenJeStunde} in einer Stunde (Auftrag ${AUFTRAG.einlassProStunde}), höchster Stand ${hoechst} um ${uhrzeit(um)}, Einlassstopp gemeldet: „${stopp.text}“, längste Wartezeit am Einlass ${l.einlass.laengsteWartezeit} Minuten, ohne Einlass gegangen ${l.abgewiesen}`);
  assert.ok(mittags >= 9900 && mittags <= AUFTRAG.voll, `10.000 Gäste zur Mittagsspitze: um 12 Uhr ${mittags}`);
  t.diagnostic(`10.000 Gäste zur Mittagsspitze um 12 Uhr: erreicht, ${mittags} im Park, davon ${l.hotelgaeste} Hotelgäste. Drei Achsen mit zusammen ${AUFTRAG.einlassProStunde} je Stunde; mit 1.800 waren es höchstens 5.906.`);
});

test('Verteilung zur Mittagsspitze (Messwert gegen die Planungsannahme 4.100 / 3.600 / 900 / 900 / 500)', t => {
  const frei = tag('spitze', { bis: 780 }), lf = G.lage(frei.z, frei.ctx);
  t.diagnostic(`Spitzentag aus dem Tageslauf, 13:00, ${lf.imPark} Gäste: ${anteile(lf.verteilung)}`);
  const s = mittag(), start = G.verteilung(s.z);
  assert.ok(G.lage(s.z, s.ctx).imPark > AUFTRAG.voll - 28 && G.lage(s.z, s.ctx).imPark <= AUFTRAG.voll);
  laufe(G, s.z, s.ctx, { von: 720, bis: 780 });
  const l = G.lage(s.z, s.ctx), v = l.verteilung;
  assert.deepEqual(G.pruefe(s.z, s.ctx), []);
  assert.equal(Object.values(v).reduce((a, b) => a + b, 0), l.imPark);
  const obergrenze = Math.round(FAHRT.reduce((a, o) => a + o.proStunde / 60 * AUFTRAG.fenster, 0));
  assert.ok(v.wartebereiche <= obergrenze, 'in den Wartebereichen stehen nie mehr als 15 Minuten Durchsatz');
  t.diagnostic(`Regler auf 10.000 um 12:00 (vorher ${s.vorher} im Park), Aufstellung: ${anteile(start)}`);
  t.diagnostic(`nach einer Stunde, 13:00, ${l.imPark} Gäste: ${anteile(v)}`);
  for (const [k, soll] of Object.entries(PLAN)) t.diagnostic(`  ${k}: gemessen ${v[k]}, Planungsannahme ${soll}, Abweichung ${v[k] - soll > 0 ? '+' : ''}${v[k] - soll}`);
  t.diagnostic(`  Wartebereiche: nicht erreicht. Bei höchstens 15 Minuten echtem Anstehen fassen sie höchstens ${obergrenze} Personen (10.630 je Stunde mal 15 Minuten); in der virtuellen Schlange stehen ${l.orte.reduce((a, o) => a + (o.virtuell || 0), 0)}, auf dem Weg zum Fenster ${l.orte.reduce((a, o) => a + (o.gerufen || 0), 0)}.`);
  t.diagnostic(`  je Welt Personen und Dichte auf den Wegen: ${Object.entries(l.bereiche).map(([w, x]) => `${w} ${x.personen} (${x.dichte} je m²)`).join(', ')}`);
});

test('Abnahmepunkt 4: 10.000 Gäste laufen eine Stunde, Höchstwert der Dichte je Abschnitt', t => {
  for (const modus of ['simulation', 'casual']) {
    const s = mittag(modus), max = A.map(() => 0); let min = Infinity;
    laufe(G, s.z, s.ctx, { von: 720, bis: 780, jede: m => { const l = G.lage(s.z, s.ctx); min = Math.min(min, l.imPark); l.abschnitte.forEach((a, i) => { if (a.dichte > max[i]) max[i] = a.dichte; }); } });
    assert.deepEqual(G.pruefe(s.z, s.ctx), []);
    const l = G.lage(s.z, s.ctx), reihe = max.map((d, i) => [d, A[i].n]).filter((_, i) => i !== VORP).sort((a, b) => b[0] - a[0]), rot = reihe.filter(r => r[0] >= AUFTRAG.rot), gelb = reihe.filter(r => r[0] >= AUFTRAG.gelb);
    l.abschnitte.forEach((a, i) => assert.ok(a.tagesMax >= max[i] - 0.011, `${a.name}: Tageshöchstwert der Lage deckt die Stichprobe`));
    assert.ok(min > 9500, `es bleiben 10.000 Gäste im Park (kleinster Stand ${min})`);
    t.diagnostic(`${modus}: ${l.imPark} Gäste (kleinster Stand ${min}), 60 Minuten, 77 Abschnitte je Minute gemessen. Höchstwerte: ${reihe.slice(0, 5).map(r => `${r[1]} ${r[0]}`).join('; ')} Personen pro m²`);
    assert.deepEqual(rot, [], 'kein Abschnitt über 4 Personen pro m²');
    t.diagnostic(`${modus}: Abschnitte über 4 Personen pro m²: ${rot.length ? rot.map(r => `${r[1]} ${r[0]}`).join('; ') : 'keiner (erreicht)'}; ab 2 (gelb): ${gelb.length ? gelb.map(r => `${r[1]} ${r[0]}`).join('; ') : 'keiner'}`);
  }
  let hoch = 0, wo = 0, um = 0; const jeStunde = {}; tag('spitze', { jede: (m, z) => { for (let i = 0; i < A.length; i++) { if (i === VORP) continue; const d = z.pers[i] / A[i].fl, h = Math.floor((m - 1) / 60); if (d > hoch) { hoch = d; wo = i; um = m; } if (!(jeStunde[h] >= d)) jeStunde[h] = d; } } });
  t.diagnostic(`ganzer Spitzentag mit Abendshow und Heimweg: Höchstwert ${hoch.toFixed(2)} Personen pro m² (${A[wo].n}, ${uhrzeit(um)}); je Stunde ab 9 Uhr: ${Object.entries(jeStunde).filter(([h]) => h >= 9 && h <= 21).map(([h, d]) => `${h} Uhr ${d.toFixed(1)}`).join(', ')}`);
});

test('Abnahmepunkt 19: Räumung mit 10.000 Gästen aus der Mittagslage, Zeit bis der Park leer ist, je Ausgang Personen und Engstelle', t => {
  for (const modus of ['simulation', 'casual']) {
    const s = mittag(modus), start = G.verteilung(s.z), n0 = G.lage(s.z, s.ctx).imPark;
    const antwort = G.befehl(s.z, { art: 'raeumung' }, s.ctx); assert.ok(antwort.ok);
    assert.equal(G.befehl(s.z, { art: 'raeumung' }, s.ctx).ok, false, 'eine Räumung läuft nur einmal');
    let m = 720; for (; m < 800 && G.lage(s.z, s.ctx).raeumung.laeuft; m++) { G.tick(s.z, { tag: 1, minute: m, dt: 1 }, s.ctx); assert.deepEqual(G.pruefe(s.z, s.ctx), [], uhrzeit(m)); }
    const l = G.lage(s.z, s.ctx), r = l.raeumung;
    assert.equal(l.imPark, 0, 'der Park ist leer'); assert.equal(r.laeuft, false); assert.ok(r.leerNachMinuten > 12, 'die letzten Fahrgäste des Flying Coasters kommen erst nach 12 Minuten von der Bahn (Auftrag Kapitel 11)');
    assert.equal(r.ausgaenge.reduce((a, x) => a + x.personen, 0), n0, 'jede Person ist durch einen Ausgang gegangen');
    assert.equal(r.sammelplaetze.reduce((a, x) => a + x.personen, 0), n0, 'jede Person steht an einem Sammelplatz');
    assert.equal(r.ausgaenge.length, 11); assert.equal(r.sammelplaetze.length, 4);
    assert.ok(s.ctx.ereignisse.some(e => e.art === 'gaeste-raeumung' && e.schwere === 4 && /Ruhige Durchsage/.test(e.text)));
    assert.ok(s.ctx.ereignisse.some(e => e.art === 'gaeste-geraeumt'));
    t.diagnostic(`${modus}: ${n0} Gäste (${anteile(start)}). Park leer nach ${r.leerNachMinuten} Minuten, Ziel ${r.ziel}: ${r.leerNachMinuten <= r.ziel ? 'erreicht' : 'nicht erreicht'}`);
    for (const a of r.ausgaenge) t.diagnostic(`  ${a.name}: ${a.personen} Personen, letzte nach ${a.letzteNachMinuten} Minuten, Engstelle ${a.engstelle.ort}, höchstens ${a.engstelle.hoechstInGasse} in der Gasse, davor ${a.engstelle.davor} mit ${a.engstelle.dichteDavor} Personen pro m², ${a.sammelplatz} ${a.meterZumSammelplatz} m`);
    t.diagnostic(`  Sammelplätze (Luftlinie ab Ausgang): ${r.sammelplaetze.map(x => `${x.name} ${x.personen}, letzte nach ${x.letzteNachMinuten} Minuten`).join('; ')}`);
    assert.ok(G.befehl(s.z, { art: 'entwarnung' }, s.ctx).ok); assert.equal(G.lage(s.z, s.ctx).raeumung, null);
  }
  // Entwarnung mitten in der Räumung: Der Rest bleibt im Park, danach läuft eine zweite Räumung sauber durch
  { const s = mittag(); G.befehl(s.z, { art: 'raeumung' }, s.ctx); laufe(G, s.z, s.ctx, { von: 720, bis: 724 }); assert.match(G.befehl(s.z, { art: 'entwarnung' }, s.ctx).text, /abgebrochen/); assert.deepEqual(G.pruefe(s.z, s.ctx), []);
    laufe(G, s.z, s.ctx, { von: 724, bis: 740 }); assert.deepEqual(G.pruefe(s.z, s.ctx), []); assert.ok(G.verteilung(s.z).fahrgeschaefte > 0, 'die Bahnen fahren wieder'); const rest = G.lage(s.z).imPark;
    G.befehl(s.z, { art: 'raeumung' }, s.ctx); laufe(G, s.z, s.ctx, { von: 740, bis: 770, jede: () => assert.deepEqual(G.pruefe(s.z, s.ctx), []) }); assert.equal(G.lage(s.z).imPark, 0); t.diagnostic(`Entwarnung nach 4 Minuten: um 12:20 sind ${rest} Gäste im Park, die zweite Räumung leert ihn in ${G.lage(s.z).raeumung.leerNachMinuten} Minuten`); }
  // Notausgang 3 und 4 liegen an der Außenwand des Hafenhotels, die Karte hat dort keine innere Gasse: dieselbe Räumung ohne die beiden, dazu eine ohne das Stahltor.
  // Gesperrt wird nach der Durchsage: Die Räumung öffnet jeden Ausgang, ein Ausfall kommt also erst während der Räumung.
  for (const [name, zu] of [['Notausgang 3 und 4 zu', ['Notgasse 3', 'Notgasse 4']], ['Stahltor zu', ['Vorplatz · Wartezone']]]) {
    const s = mittag(); G.befehl(s.z, { art: 'raeumung' }, s.ctx); for (const abschnitt of zu) assert.ok(G.befehl(s.z, { art: 'sperren', weg: abschnitt }, s.ctx).ok, abschnitt);
    let m = 720; for (; m < 840 && G.lage(s.z).raeumung.laeuft; m++) G.tick(s.z, { tag: 1, minute: m, dt: 1 }, s.ctx);
    const r = G.lage(s.z).raeumung; assert.equal(G.lage(s.z).imPark, 0, `${name}: der Park ist leer`); assert.equal(r.ausgaenge.filter(a => zu.some(x => a.engstelle.ort.startsWith(x)) || zu[0].startsWith('Vorplatz') && a.name === 'Stahltor').reduce((x, a) => x + a.personen, 0), 0, `${name}: dort geht niemand hinaus`);
    t.diagnostic(`${name}: leer nach ${r.leerNachMinuten} Minuten (Ziel ${r.ziel}); ${r.ausgaenge.map(a => `${a.name} ${a.personen}`).join(', ')}`);
  }
});

test('Sektortore: schließen in 8 Sekunden, niemand wechselt die Welt, die Räumung geht durch die Fluchttüren', t => {
  const s = mittag(); laufe(G, s.z, s.ctx, { von: 720, bis: 730 });
  const antwort = G.befehl(s.z, { art: 'tore', zu: true }, s.ctx); assert.ok(antwort.ok); assert.match(antwort.text, /8 Sekunden/);
  assert.ok(G.lage(s.z, s.ctx).tore.every(tor => tor.zu && tor.fluchttueren && tor.schliesstInSekunden === 8));
  const welt = k => A[k.ab].welt, vorher = s.z.ko.map(welt), stand = G.lage(s.z, s.ctx).imPark, heim = new Set();      // wer geht, darf durch die Fluchttüren (hm = 1)
  laufe(G, s.z, s.ctx, { von: 730, bis: 760, jede: () => { for (const k of s.z.ko) if (k.hm) heim.add(k.id); } });
  s.z.ko.forEach((k, i) => { if (k.s !== 0 && !heim.has(i) && vorher[i] !== 'eingang') assert.equal(welt(k), vorher[i], `Kohorte ${i} ist in ihrer Welt geblieben`); });
  const gegangen = stand - G.lage(s.z, s.ctx).imPark; assert.equal(gegangen, s.z.ko.filter(k => heim.has(k.id) && k.s === 11).reduce((a, k) => a + k.n, 0), 'hinaus geht nur, wer nach Hause will; hinein kommt niemand');
  assert.deepEqual(G.pruefe(s.z, s.ctx), []);
  G.befehl(s.z, { art: 'raeumung' }, s.ctx);
  let m = 760; for (; m < 860 && G.lage(s.z, s.ctx).raeumung.laeuft; m++) G.tick(s.z, { tag: 1, minute: m, dt: 1 }, s.ctx);
  const r = G.lage(s.z, s.ctx).raeumung; assert.equal(G.lage(s.z, s.ctx).imPark, 0, 'auch bei geschlossenen Toren kommt jeder hinaus');
  t.diagnostic(`alle sechs Tore zu: 30 Minuten lang wechselt von ${stand} Gästen niemand die Welt, der nicht nach Hause geht; ${gegangen} gingen durch die Fluchttüren. Räumung bei geschlossenen Toren: leer nach ${r.leerNachMinuten} Minuten; ${r.ausgaenge.map(a => `${a.name} ${a.personen}`).join(', ')}`);
  // Niemand wird eingeschlossen: Die Zentrale schließt die Tore zwischen den Welten um 20 Uhr, mitten im Heimweg
  const n = tag('haupt', { bis: 1200 }), um20 = G.lage(n.z).imPark; assert.ok(G.befehl(n.z, { art: 'tore', zu: true, tor: [1, 2, 3, 4, 5] }, n.ctx).ok); let leer = 0;
  laufe(G, n.z, n.ctx, { von: 1200, bis: 1440, jede: m => { if (!leer && G.lage(n.z).imPark === G.lage(n.z).hotelgaeste) leer = m; } }); assert.ok(leer > 0 && leer <= 1290, `Heimweg durch die Fluchttüren: ${leer}`); assert.equal(G.verteilung(n.z).shopsHotelsService, G.lage(n.z).hotelgaeste, 'auch die Hotelgäste sind im Hotel');
  t.diagnostic(`Tore zwischen den Welten ab 20 Uhr zu: ${um20} Gäste im Park, um ${uhrzeit(leer)} sind alle Tagesgäste durch die Fluchttüren und das Stahltor gegangen`);
  assert.ok(G.befehl(s.z, { art: 'tore', zu: false, tor: 'Maschinen – Hafen' }, s.ctx).ok); assert.equal(G.lage(s.z, s.ctx).tore[1].zu, false);
  assert.equal(G.befehl(s.z, { art: 'tore', tor: 'Gibt es nicht' }, s.ctx).ok, false);
});

test('Zeitfenster: höchstens 15 Minuten echtes Anstehen bei gleichem Durchsatz, auch für Premium und VIP', t => {
  for (const art of ['haupt', 'spitze']) { const { z, ctx } = tag(art), l = G.lage(z, ctx), w = l.warten;
    assert.ok(w.laengstesAnstehen <= AUFTRAG.fenster, `${art}: ${w.laengstesAnstehen} Minuten`); assert.ok(w.laengstesAnstehenPremium <= AUFTRAG.fenster, `${art}: Premium ${w.laengstesAnstehenPremium} Minuten`);
    const premium = z.ko.filter(k => k.pr === 1).reduce((a, k) => a + k.n, 0), vip = z.ko.filter(k => k.pr === 2).reduce((a, k) => a + k.n, 0);
    assert.equal(premium, AUFTRAG.premium); assert.equal(vip, AUFTRAG.vip);
    t.diagnostic(`${art}: längstes Anstehen an einer Bahn ${w.laengstesAnstehen} Minuten, Premium und VIP ${w.laengstesAnstehenPremium} Minuten (${premium} Premium, ${vip} VIP); ${w.fahrtenJeGast} Fahrten je Gast, im Mittel ${w.mittelMinuten} Minuten Warten am Tag (Einlass und Bahnen)`); }
  // Nachricht 10 Minuten vorher: jede Kohorte verfolgen, vom Aufruf bis sie sich anstellt
  const ruf = new Map(), vorlauf = []; let vipWarten = 0; tag('spitze', { jede: (m, z) => { for (const k of z.ko) { if (k.gr >= 0 && k.ff > 0 && !ruf.has(k.id)) ruf.set(k.id, m); else if (k.gr < 0 && ruf.has(k.id)) { if (k.s === 3) vorlauf.push(m - ruf.get(k.id)); ruf.delete(k.id); } if (k.pr === 2) vipWarten = Math.max(vipWarten, k.wx); } } });
  vorlauf.sort((a, b) => a - b); assert.ok(vorlauf.length > 1000); assert.ok(vorlauf[0] >= AUFTRAG.vorlauf, `frühestens ${vorlauf[0]} Minuten nach der Nachricht`); assert.equal(vipWarten, 0, 'VIP: Sofortzugang');
  t.diagnostic(`Spitzentag: ${vorlauf.length} Aufrufe; angestellt frühestens ${vorlauf[0]}, in der Mitte ${vorlauf[vorlauf.length >> 1]}, in neun von zehn Fällen spätestens ${vorlauf[Math.floor(vorlauf.length * .9)]} Minuten nach der Nachricht. VIP warten ${vipWarten} Minuten`);
  const s = mittag(), l = G.lage(s.z, s.ctx), gebucht = l.orte.filter(o => o.typ === 'fahrt' && o.virtuell > 0);
  assert.ok(gebucht.length > 0, 'bei 10.000 Gästen gibt es Zeitfenster');
  for (const o of l.orte.filter(o => o.typ === 'fahrt')) assert.ok(o.wartezeit <= AUFTRAG.fenster, `${o.name}: ${o.wartezeit} Minuten`);
  t.diagnostic('12:00 bei 10.000 Gästen: ' + l.orte.filter(o => o.typ === 'fahrt').map(o => `${o.name} Schlange ${o.schlange} (${o.wartezeit} min), Fenster ${o.virtuell} (in ${o.fensterIn} min)`).join('; '));
});

test('Tagesablauf: Mittagsspitze in den Restaurants, mobile Stände 12 bis 14 Uhr, Toiletten, Abendshow 19:30, Hotelgäste bis 23 Uhr in ihrer Welt', t => {
  const essen = [], spur = {};
  const { z, ctx } = tag('haupt', { jede: (m, z, ctx) => { if (m % 30 === 0 && m >= 600 && m <= 1200) essen.push([m, G.verteilung(z).restaurants]);
    if ([660, 780, 900, 1183, 1215, 1290, 1379, 1439].includes(m)) spur[m] = G.lage(z, ctx);
    if (m === 1183) spur.show = z.ko.filter(k => k.s === 9).reduce((a, k) => a + k.n, 0);
    if (m === 1290) spur.welten = z.ko.filter(k => k.ho && k.s !== 11).every(k => A[k.ab].welt === NETZ.welten[HOTELS[k.ho - 1].welt]); } });
  const spitze = essen.reduce((b, e) => e[1] > b[1] ? e : b), mittags = Math.max(...essen.filter(e => e[0] >= 720 && e[0] <= 840).map(e => e[1])), vormittags = essen.find(e => e[0] === 630)[1];
  assert.ok(mittags > 2 * vormittags, `mittags ${mittags} in den Restaurants, um 10:30 ${vormittags}`);
  const stand = l => l.staende.reduce((a, x) => a + x.schlange, 0);
  assert.equal(stand(spur[660]), 0, 'vor 12 Uhr sind die Stände zu'); assert.ok(stand(spur[780]) > 0, 'um 13 Uhr stehen Gäste an den Ständen'); assert.equal(stand(spur[900]), 0, 'um 15 Uhr sind sie wieder zu');
  assert.equal(spur[780].staende.length, 15); assert.equal(spur[780].orte.filter(o => o.typ === 'wc').length, 18);
  assert.ok(spur[780].orte.filter(o => o.typ === 'wc').some(o => o.drin > 0), 'Toiletten werden benutzt');
  assert.ok(spur.show > 0, 'die Abendshow hat Zuschauer'); assert.ok(ctx.ereignisse.some(e => e.art === 'gaeste-show'));
  const hafen = spur[1183].bereiche.hafen;
  assert.ok(spur[1215].imPark < spur[1183].imPark, 'ab 20 Uhr gehen die Gäste');
  assert.equal(spur[1290].imPark, spur[1290].hotelgaeste, 'um 21:30 sind nur noch Hotelgäste im Park'); assert.ok(spur.welten, 'Hotelgäste sind nach Parkschluss in ihrer Welt');
  assert.equal(spur[1290].hotelgaeste, Math.round(150 * G.ANNAHMEN.zimmer) + Math.round(80 * G.ANNAHMEN.zimmer));
  assert.equal(spur[1439].verteilung.shopsHotelsService, spur[1439].hotelgaeste, 'nach 23 Uhr sind alle Hotelgäste im Hotel');
  t.diagnostic(`Restaurants: höchster Stand ${spitze[1]} um ${uhrzeit(spitze[0])}, 12 bis 14 Uhr bis ${mittags}, um 10:30 ${vormittags}. Abendshow 19:43: ${spur.show} Zuschauer am Hafenbecken, Hafenstadt ${hafen.personen} Personen, ${hafen.dichte} je m² auf den Wegen. 20:15 noch ${spur[1215].imPark}, 21:30 noch ${spur[1290].imPark} (Hotelgäste), 22:59 auf den Wegen ${spur[1379].verteilung.gassen}, 23:59 im Hotel ${spur[1439].verteilung.shopsHotelsService}`);
});

test('Befehle des Parkleiters: Einlass, Sperren, Umleiten, Stand versetzen, Durchsage', t => {
  const s = tag('haupt', { bis: 600 }), vor = G.lage(s.z, s.ctx);
  assert.ok(G.befehl(s.z, { art: 'einlass', offen: false }, s.ctx).ok);
  laufe(G, s.z, s.ctx, { von: 600, bis: 630 });
  const zu = G.lage(s.z, s.ctx); assert.equal(zu.eingelassen, vor.eingelassen, 'bei gestopptem Einlass kommt niemand hinein'); assert.ok(zu.vorDemTor > vor.vorDemTor); assert.equal(zu.einlass.gesperrt, true);
  assert.ok(G.befehl(s.z, { art: 'einlass', offen: true }, s.ctx).ok); laufe(G, s.z, s.ctx, { von: 630, bis: 720 });
  assert.ok(G.lage(s.z, s.ctx).eingelassen > zu.eingelassen, 'nach dem Öffnen geht es weiter');
  // Sperren: Lotsengang (ohne Türen). Wer drin ist, geht hinaus, niemand geht hinein.
  const lotse = A.map((a, i) => i).filter(i => A[i].n.startsWith('Lotsengang')), auf = z => lotse.reduce((a, i) => a + z.pers[i], 0), davor = auf(s.z);
  const sp = G.befehl(s.z, { art: 'sperren', weg: 'Lotsengang' }, s.ctx); assert.ok(sp.ok, sp.text);
  let letzter = davor; laufe(G, s.z, s.ctx, { von: 720, bis: 760, jede: () => { assert.ok(auf(s.z) <= letzter, 'in den gesperrten Weg geht niemand mehr'); letzter = auf(s.z); } });
  assert.equal(auf(s.z), 0, 'nach 40 Minuten ist der gesperrte Weg leer'); assert.deepEqual(G.lage(s.z, s.ctx).gedraenge.sperren, lotse);
  assert.ok(G.befehl(s.z, { art: 'sperren', weg: 'Lotsengang', an: false }, s.ctx).ok); laufe(G, s.z, s.ctx, { von: 760, bis: 800 });
  let wieder = 0; laufe(G, s.z, s.ctx, { von: 800, bis: 830, jede: () => { wieder = Math.max(wieder, auf(s.z)); } }); assert.ok(wieder > 0, 'nach der Freigabe wird der Weg wieder benutzt');
  assert.equal(G.befehl(s.z, { art: 'sperren', weg: 'Gibtesnichtgasse' }, s.ctx).ok, false);
  // Umleiten: gleicher Tag zweimal, einmal mit Umleitung am Schmugglertor (Zugang Maschinen – Hafen)
  const mittel = umleiten => { const x = tag('haupt', { bis: 720 }); if (umleiten) assert.ok(G.befehl(x.z, { art: 'umleiten', weg: 'Schmugglertor' }, x.ctx).ok); const l = A.map((a, i) => i).filter(i => A[i].n.startsWith('Schmugglertor')); let sum = 0; laufe(G, x.z, x.ctx, { von: 720, bis: 840, jede: () => { sum += l.reduce((a, i) => a + x.z.pers[i], 0); } }); return Math.round(sum / 120); };
  const ohne = mittel(false), mit = mittel(true); assert.ok(mit < ohne * 0.7, `mit Umleitung ${mit}, ohne ${ohne}`);
  // Stand versetzen und Durchsage
  assert.ok(G.befehl(s.z, { art: 'stand', nr: 3, nach: 'Dorfplatz' }, s.ctx).ok); assert.equal(G.lage(s.z, s.ctx).staende[2].name, 'Dorfplatz');
  assert.equal(G.befehl(s.z, { art: 'stand', nr: 16, nach: 'Dorfplatz' }, s.ctx).ok, false); assert.equal(G.befehl(s.z, { art: 'stand', nr: 1, nach: 'Notgasse 3' }, s.ctx).ok, false);
  assert.equal(G.befehl(s.z, { art: 'durchsage' }, s.ctx).ok, false);
  const d = G.befehl(s.z, { art: 'durchsage', text: 'Am Kesselplatz ist es voll. Bitte gehen Sie über die Kohlengasse.', meiden: 'Kesselplatz' }, s.ctx); assert.ok(d.ok);
  assert.ok(s.ctx.ereignisse.some(e => e.art === 'gaeste-durchsage' && e.text.startsWith('Am Kesselplatz')));
  assert.deepEqual(G.lage(s.z, s.ctx).gedraenge.umleitungen, [0]); laufe(G, s.z, s.ctx, { von: 830, bis: 830 + G.ANNAHMEN.meiden + 1 }); assert.deepEqual(G.lage(s.z, s.ctx).gedraenge.umleitungen, [], 'nach 20 Minuten endet das Meiden von selbst');
  assert.deepEqual(G.pruefe(s.z, s.ctx), []);
  t.diagnostic(`Einlass 30 Minuten gestoppt: vor dem Tor ${vor.vorDemTor} auf ${zu.vorDemTor}. Lotsengang gesperrt: von ${davor} Personen auf 0, nach der Freigabe wieder bis ${wieder}. Umleitung am Schmugglertor: im Mittel ${mit} statt ${ohne} Personen dort (12 bis 14 Uhr)`);
});

test('Bahnstillstand und Zusatzabfertigung: Kapazität aus dem Modul bahnen, Wasser und Snacks für Wartende', t => {
  const lauf = modus => { const bahnen = {}, s = mittag(modus, { bahnen: () => bahnen }); laufe(G, s.z, s.ctx, { von: 720, bis: 735 });
    bahnen['bahn-inka'] = { status: 'stillstand', proStunde: 0 }; const inka = () => G.lage(s.z, s.ctx).orte.find(o => o.name === 'Die Rache der Inka'), vorher = inka().schlange;
    laufe(G, s.z, s.ctx, { von: 735, bis: 747 }); return { s, bahnen, inka, vorher }; };
  const sim = lauf('simulation'); assert.ok(sim.vorher > 0, 'vor dem Stillstand steht eine Schlange'); assert.equal(sim.inka().steht, true); assert.equal(sim.inka().proStunde, 0);
  assert.ok(sim.s.ctx.ereignisse.some(e => e.art === 'gaeste-wartende'), 'Simulation: der Parkleiter wird gefragt'); assert.ok(!sim.s.ctx.ereignisse.some(e => e.art === 'gaeste-wasser'), 'Simulation: von selbst verteilt niemand');
  const ohneWasser = tag('spitze', { bis: 1 }); void ohneWasser;
  const kopie = JSON.parse(JSON.stringify(sim.s.z)), ctx2 = ctxNeu({ lagen: { bahnen: () => sim.bahnen } });
  const w = G.befehl(sim.s.z, { art: 'wasser', ort: 'Die Rache der Inka' }, sim.s.ctx); assert.ok(w.ok, w.text); assert.ok(G.lage(sim.s.z, sim.s.ctx).warten.wasserUndSnacks > 0);
  laufe(G, sim.s.z, sim.s.ctx, { von: 747, bis: 765 }); laufe(G, kopie, ctx2, { von: 747, bis: 765 });
  const mitWasser = sim.inka().schlange, ohne = G.lage(kopie, ctx2).orte.find(o => o.name === 'Die Rache der Inka').schlange;
  assert.ok(mitWasser > ohne, `30 Minuten Stillstand: mit Wasser warten noch ${mitWasser}, ohne ${ohne}`);
  const cas = lauf('casual'); assert.ok(cas.s.ctx.ereignisse.some(e => e.art === 'gaeste-wasser' && /Personal/.test(e.text)), 'Casual: das Personal verteilt von selbst');
  delete sim.bahnen['bahn-inka']; sim.bahnen['bahn-dive'] = { status: 'faehrt', proStunde: 405 }; laufe(G, sim.s.z, sim.s.ctx, { von: 765, bis: 767 });
  assert.equal(G.lage(sim.s.z, sim.s.ctx).orte.find(o => o.name === 'Der Sturz der Maschine').proStunde, 405, 'der Durchsatz kommt aus der Lage von bahnen'); assert.equal(sim.inka().steht, false);
  const z1 = G.befehl(sim.s.z, { art: 'zusatz', ort: 'Volldampf' }, sim.s.ctx); assert.ok(z1.ok); const volldampf = G.lage(sim.s.z, sim.s.ctx).orte.find(o => o.name === 'Volldampf'); assert.equal(volldampf.zusatz, true); assert.equal(volldampf.proStunde, Math.round(1160 * G.ANNAHMEN.zusatz));
  const gewitter = ctxNeu({ lagen: { sicherheit: { gewitter: true } } }); assert.equal(G.befehl(sim.s.z, { art: 'zusatz', ort: 'Sturmbucht' }, gewitter).ok, false, 'bei Gewitter keine Kapazitätserhöhung');
  assert.deepEqual(G.pruefe(sim.s.z, sim.s.ctx), []);
  t.diagnostic(`Die Rache der Inka steht: Schlange ${sim.vorher}; nach 30 Minuten Stillstand warten mit Wasser und Snacks noch ${mitWasser}, ohne ${ohne}. Zusatzabfertigung Volldampf: ${volldampf.proStunde} statt 1.160 je Stunde`);
});

test('Simulation und Casual: bei rotem Gedränge lenkt in Casual das Personal um, in der Simulation nur der Parkleiter', t => {
  // Gestellte Lage: 48 stehende Kohorten ohne Zeitfenster werden auf einen Abschnitt gesetzt (Ankergasse 3), das sind über 4 Personen pro m².
  // Nebensaison, vom Regler auf 10.000 gestellt: Am Spitzentag ist der Park um 12 Uhr von selbst voll, dort steht niemand mehr ohne Zeitfenster.
  const stelle = modus => { const s = mittag(modus, undefined, 'neben'), ziel = A.findIndex(a => a.n === 'Ankergasse 3'); let n = 0;
    for (const k of s.z.ko) if (k.s === 2 && n < 48 && k.vz < 0 && k.gr < 0 && A[k.ab].welt !== 'eingang') { s.z.pers[k.ab] -= k.n; k.ab = ziel; s.z.pers[ziel] += k.n; k.bis = 760; n++; }
    assert.deepEqual(G.pruefe(s.z, s.ctx), []); laufe(G, s.z, s.ctx, { von: 720, bis: 724 }); return { s, ziel, l: G.lage(s.z, s.ctx) }; };
  const sim = stelle('simulation'), cas = stelle('casual');
  assert.equal(sim.l.abschnitte[sim.ziel].ampel, 'rot'); assert.ok(sim.s.ctx.ereignisse.some(e => e.art === 'gaeste-gedraenge' && e.schwere === 3 && /Umleiten\?/.test(e.text)));
  assert.deepEqual(sim.l.gedraenge.umleitungen, [], 'Simulation: niemand lenkt um');
  assert.deepEqual(cas.l.gedraenge.umleitungen, [cas.ziel], 'Casual: das Personal leitet um'); assert.ok(cas.s.ctx.ereignisse.some(e => e.art === 'gaeste-gedraenge' && /Personal leitet/.test(e.text)));
  assert.ok(G.befehl(sim.s.z, { art: 'umleiten', abschnitt: sim.ziel }, sim.s.ctx).ok); assert.deepEqual(G.lage(sim.s.z, sim.s.ctx).gedraenge.umleitungen, [sim.ziel]);
  laufe(G, cas.s.z, cas.s.ctx, { von: 724, bis: 800 }); assert.deepEqual(G.lage(cas.s.z, cas.s.ctx).gedraenge.umleitungen, [], 'Casual: ist der Abschnitt wieder frei, endet die Umleitung');
  cas.s.ctx.modus = 'simulation'; laufe(G, cas.s.z, cas.s.ctx, { von: 800, bis: 830 }); assert.deepEqual(G.pruefe(cas.s.z, cas.s.ctx), [], 'Umschalten mitten im Tag geht');
  t.diagnostic(`gestellte Lage Ankergasse 3: ${sim.l.abschnitte[sim.ziel].dichte} Personen pro m², Ampel rot. Simulation: Meldung mit Frage, keine Umleitung. Casual: Umleitung von selbst, nach dem Abfließen wieder aufgehoben`);
});

test('Zufriedenheit und Ausgaben: Preise aus leitung, Sauberkeit aus betrieb', t => {
  const basis = G.lage(...Object.values(tag('haupt'))), wert = lagen => { const s = tag('haupt', { lagen }); return G.lage(s.z, s.ctx); };
  const teuer = wert({ leitung: { preise: { eintritt: 75 } } }), essenTeuer = wert({ leitung: { preise: { gastro: 34, shop: 17 } } }), schmutz = wert({ betrieb: { sauberkeit: 0.5 } });
  for (const k of ['gesamt', 'abzugWartezeit', 'abzugGedraenge', 'abzugHunger', 'abzugPreis', 'abzugSauberkeit', 'unzufrieden']) assert.equal(typeof basis.zufriedenheit[k], 'number', k);
  assert.ok(basis.zufriedenheit.gesamt > 0 && basis.zufriedenheit.gesamt <= 100);
  assert.ok(teuer.gekommen < basis.gekommen, 'höherer Eintritt, weniger Besucher'); assert.ok(teuer.zufriedenheit.abzugPreis > basis.zufriedenheit.abzugPreis);
  assert.ok(essenTeuer.zufriedenheit.abzugPreis > basis.zufriedenheit.abzugPreis); assert.ok(essenTeuer.ausgaben.gastro !== basis.ausgaben.gastro);
  assert.ok(schmutz.zufriedenheit.abzugSauberkeit > basis.zufriedenheit.abzugSauberkeit); assert.ok(schmutz.zufriedenheit.gesamt < basis.zufriedenheit.gesamt);
  assert.deepEqual(basis.ausgaben.ausgangswert, { gastro: 24, shop: 12 });
  const z = b => `${b.zufriedenheit.gesamt} (Abzüge Warten ${b.zufriedenheit.abzugWartezeit}, Gedränge ${b.zufriedenheit.abzugGedraenge}, Hunger ${b.zufriedenheit.abzugHunger}, Preis ${b.zufriedenheit.abzugPreis}, Sauberkeit ${b.zufriedenheit.abzugSauberkeit})`;
  t.diagnostic(`Hauptsaison, Preise des Auftrags: Zufriedenheit ${z(basis)}, Ausgaben je Gast ${basis.ausgaben.gastro} Euro Gastronomie und ${basis.ausgaben.shop} Euro Shops (Ausgangswerte 24 und 12)`);
  t.diagnostic(`Eintritt 75 statt 59 Euro: ${teuer.gekommen} statt ${basis.gekommen} Besucher, Zufriedenheit ${z(teuer)}`);
  t.diagnostic(`Gastronomie 34 statt 24, Shops 17 statt 12: Zufriedenheit ${z(essenTeuer)}, Ausgaben ${essenTeuer.ausgaben.gastro} und ${essenTeuer.ausgaben.shop} Euro`);
  t.diagnostic(`Sauberkeit 0,5 statt 0,9: Zufriedenheit ${z(schmutz)}`);
});

test('Kopplung: Felder der Module leitung, betrieb, sicherheit und bahnen wirken, wie diese Module sie liefern', t => {
  const mit = (lagen, bis = 780) => { const s = tag('haupt', { lagen, bis }); assert.deepEqual(G.pruefe(s.z, s.ctx), []); return { ...s, l: G.lage(s.z) }; }, ort = (l, name) => l.orte.find(o => o.name === name), ohne = mit({});
  const leitung = { tag: 1, tagart: 'haupt', preise: { erwachsene: 59, gastro: 24, shop: 12 }, oeffnung: { von: 540, bis: 1200 }, einlassgrenze: 5000, kontingent: { premium: { plaetze: 100 }, vip: { plaetze: 10 } }, gaeste: { erwartet: 7000 }, betriebe: { kesselhaus: { name: 'Kesselhaus', faktor: 1, von: 840, bis: 1320 }, dschungelcamp: { name: 'Dschungelcamp', faktor: 2, von: 690, bis: 1200 } } };
  const a = mit({ leitung }); assert.ok(a.l.imPark <= 5000 && a.l.einlass.stopp, `Einlassgrenze 5.000: ${a.l.imPark} im Park`); assert.equal(ort(a.l, 'Kesselhaus').drin, 0, 'das Kesselhaus öffnet erst um 14 Uhr'); assert.equal(ort(a.l, 'Kesselhaus').offen, false); assert.ok(ort(ohne.l, 'Kesselhaus').drin > 0);
  assert.equal(a.z.ko.filter(k => k.pr === 1).reduce((x, k) => x + k.n, 0) <= 100, true); assert.equal(a.z.ko.filter(k => k.pr === 2).reduce((x, k) => x + k.n, 0), 10);
  const g = mit({ leitung: { ...leitung, einlassgrenze: 10000 } }, 1440); assert.equal(g.l.gekommen, 7000, 'die Leitung nennt die Besucher des Tages');
  const teuer = mit({ leitung: { ...leitung, einlassgrenze: 10000 } }), normal = mit({ leitung: { ...leitung, einlassgrenze: 10000, betriebe: {} } });
  const betrieb = { sauberkeit: { eingang: 60, maschinen: 60, hafen: 60, dschungel: 60, polar: 60 }, betriebe: { markthalle: { name: 'Markthalle am Kai', vonHand: 'zu' }, dampfkessel: { name: 'Der Dampfkessel', vonHand: null } }, stationen: { dampfkessel: { soll: 3, ist: 0, pause: 0 } } };
  const b = mit({ betrieb }, 900); assert.ok(b.l.zufriedenheit.abzugSauberkeit > 1, `Sauberkeit 60 von 100: Abzug ${b.l.zufriedenheit.abzugSauberkeit}`); assert.equal(ort(b.l, 'Markthalle am Kai').drin + ort(b.l, 'Der Dampfkessel').drin, 0, 'von Hand zu oder niemand im Dienst: kein Verkauf');
  const c = mit({ sicherheit: { ablaeufe: [{ art: 'gewitter' }], gestoppt: [{ bahn: 'Die Rache der Inka', grund: 'Gewitter' }] } }); assert.equal(ort(c.l, 'Die Rache der Inka').steht || ort(c.l, 'Die Rache der Inka').proStunde === 0, true, 'Fernstopp der Zentrale'); assert.equal(G.befehl(c.z, { art: 'zusatz', ort: 'Volldampf' }, c.ctx).ok, false, 'bei Gewitter keine Kapazitätserhöhung');
  const halb = mit({ bahnen: { 'bahn-dive': { status: 'faehrt', proStunde: 405 } } }, 1440); assert.ok(halb.l.warten.laengstesAnstehen <= AUFTRAG.fenster, `halber Durchsatz: ${halb.l.warten.laengstesAnstehen} Minuten`);
  // Was die anderen lesen: imPark, bereiche[welt].personen, essen[betrieb] je Minute, hunger 0 bis 1, orte[].wartezeit, wege[].dichte
  const kuechen = ['kesselhaus', 'dampfkessel', 'schornstein', 'kohlenlore', 'hafenkneipe', 'kajuete', 'markthalle', 'eiskiosk', 'tempelsaal', 'dschungelcamp', 'tempelbar', 'expeditionscafe', 'forschungsstation', 'eisbar', 'polarimbiss', 'arktiscafe', 'hotelbar'];
  assert.deepEqual(Object.keys(ohne.l.essen).sort(), [...kuechen].sort()); assert.ok(ohne.l.hunger > 0 && ohne.l.hunger < 1);
  const portionen = {}; let gegessen = 0; const tagLang = tag('haupt', { jede: (m, z) => { if (m % 15 === 1 && m > 1) for (const [k, v] of Object.entries(G.lage(z).essen)) { portionen[k] = (portionen[k] || 0) + v * 15; gegessen += v * 15; } } }); for (const k of kuechen) assert.ok(portionen[k] > 0, `${k}: am Tag wird gegessen`);
  t.diagnostic(`Einlassgrenze 5.000: ${a.l.imPark} im Park um 13 Uhr. Dschungelcamp zum doppelten Preis: ${ort(teuer.l, 'Dschungelcamp').drin} statt ${ort(normal.l, 'Dschungelcamp').drin} Gäste um 13 Uhr. Portionen am Hauptsaisontag: ${Math.round(gegessen)} für ${G.lage(tagLang.z).gekommen + 506} Gäste (${Object.entries(portionen).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ')}); Hunger um 13 Uhr ${ohne.l.hunger}`);
});

test('Lage und Ansicht: Personen und Dichte je Welt, Platz und Weg; Schlangen je Ort; sichtbar() liefert Figuren mit Art und Richtung', t => {
  const { z, ctx } = tag('haupt', { bis: 780 }), l = G.lage(z, ctx);
  assert.deepEqual(Object.keys(l.bereiche), ['eingang', 'maschinen', 'hafen', 'dschungel', 'polar']); assert.equal(l.plaetze.length, 6); assert.equal(l.wege.length, 27); assert.equal(l.abschnitte.length, A.length);
  for (const typ of [['fahrt', 14], ['wc', 18], ['stand', 15], ['shop', 4], ['hotel', 2], ['info', 4]]) assert.equal(l.orte.filter(o => o.typ === typ[0]).length, typ[1], typ[0]);
  assert.ok(l.orte.filter(o => o.typ === 'gastro' || o.typ === 'theke').length >= 16);
  assert.equal(l.orte.filter(o => o.typ === 'fahrt').reduce((a, o) => a + o.proStunde, 0), 10630, 'Durchsatz aller 14 Fahrgeschäfte aus Detailbuch C1');
  for (const w of l.wege) assert.ok(w.dichte >= 0 && ['gruen', 'gelb', 'rot'].includes(w.ampel), w.name);
  const aufWegen = Object.values(l.bereiche).reduce((a, w) => a + w.aufWegen, 0); assert.equal(aufWegen, l.verteilung.gassen + l.vorDemTor, 'Personen auf den Wegen aller Bereiche sind die Gäste auf Gassen und Plätzen und vor dem Tor'); assert.equal(Object.values(l.bereiche).reduce((a, w) => a + w.personen, 0), l.imPark + l.vorDemTor, 'die Bereiche zusammen ergeben alle Gäste');
  const platz = A.findIndex(a => a.n === 'Kesselplatz'), [fx, fy] = A[platz].m, s = G.sichtbar(z, fx, fy, 30);
  assert.ok(s.figuren.length > 0 && s.personen > 0);
  for (const f of s.figuren) { assert.ok(['familie', 'paar', 'gruppe'].includes(f.art)); assert.ok(f.personen > 0 && f.gruppen > 0); assert.equal(f.feld.length, 2); assert.equal(f.nach.length, 2); assert.equal(typeof f.tut, 'string'); assert.equal(typeof f.ziel, 'string'); assert.ok(Math.hypot(f.feld[0] - fx, f.feld[1] - fy) <= 31); }
  assert.ok(s.figuren.some(f => f.tut === 'geht' && (f.nach[0] !== f.feld[0] || f.nach[1] !== f.feld[1])), 'gehende Figuren haben eine Richtung');
  const nahe = A.map((a, i) => i).filter(i => A[i].pu.some(p => Math.hypot(p[0] - fx, p[1] - fy) <= 30)); assert.ok(s.personen <= nahe.reduce((a, i) => a + z.pers[i], 0), 'nicht mehr Figuren als Personen auf den Abschnitten in der Nähe');
  assert.equal(G.sichtbar(z, 5, 5, 20).figuren.length, 0, 'im Wald steht niemand');
  t.diagnostic(`13:00 Hauptsaison: ${l.imPark} im Park. ${Object.entries(l.bereiche).map(([w, x]) => `${w} ${x.personen} Personen, ${x.dichte} je m² auf den Wegen`).join('; ')}`);
  t.diagnostic(`Plätze: ${l.plaetze.map(p => `${p.name} ${p.personen} (${p.dichte})`).join(', ')}. Dichtester Weg: ${l.wege.reduce((b, w) => w.dichte > b.dichte ? w : b).name}`);
  t.diagnostic(`sichtbar am Kesselplatz, Radius 30 Felder: ${s.personen} Personen in ${s.figuren.length} Figuren, davon ${s.figuren.filter(f => f.tut === 'geht').length} gehend; Dichte ${s.dichte}`);
});

test('Zufällige Befehle: kein Verstoß im Selbsttest, nachts ist kein Tagesgast eingeschlossen', t => {
  const R = zufall(99), W = l => l[Math.floor(R() * l.length)], ab = () => Math.floor(R() * A.length), bahn = () => W(FAHRT).name; let befehle = 0, spaet = 0;
  const art = [() => ({ art: 'einlass', offen: R() < .6 }), () => ({ art: 'sperren', abschnitt: ab(), an: R() < .6 }), () => ({ art: 'umleiten', abschnitt: ab(), an: R() < .5 }), () => ({ art: 'zusatz', ort: bahn() }), () => ({ art: 'stand', nr: 1 + Math.floor(R() * 15), nach: A[ab()].n }),
    () => ({ art: 'wasser', ort: bahn() }), () => ({ art: 'fenster', ort: bahn() }), () => ({ art: 'durchsage', text: 'Bitte außen herum.', meiden: 'Kesselplatz' }), () => ({ art: 'tore', zu: R() < .6, tor: Math.floor(R() * 6) }), () => ({ art: 'raeumung' }), () => ({ art: 'entwarnung' }), () => ({ art: 'gaeste', wert: Math.floor(R() * 10000) })];
  for (let seed = 1; seed <= 24; seed++) { const bahnen = {}, ctx = ctxNeu({ seed, modus: W(['simulation', 'casual']), lagen: { bahnen: () => bahnen } }), z = G.neu(PARK, seed); G.befehl(z, { art: 'tagart', wert: W(G.TAGARTEN) }, ctx);
    for (let m = 0; m < 1440; m += 15) { if (m > 480 && R() < .4) { G.befehl(z, W(art)(), ctx); befehle++; assert.deepEqual(G.pruefe(z, ctx), [], `Tag ${seed}, ${uhrzeit(m)}`); if (R() < .15) bahnen['bahn-inka'] = { status: W(['stillstand', 'faehrt']), proStunde: 1120 }; }
      G.tick(z, { tag: 1, minute: m, dt: 15 }, ctx); assert.deepEqual(G.pruefe(z, ctx), [], `Tag ${seed}, ${uhrzeit(m)}`); }
    const l = G.lage(z); assert.ok(l.imPark <= l.hotelgaeste, `Tag ${seed}: um Mitternacht noch ${l.imPark - l.hotelgaeste} Tagesgäste im Park`); spaet = Math.max(spaet, l.gedraenge.tagesMax.dichte); }
  t.diagnostic(`24 Tage mit ${befehle} zufälligen Befehlen: 0 Verstöße, 0 Eingeschlossene, höchste Dichte ${spaet} Personen pro m²`);
});

test('Rechenzeit: ein ganzer Tag im Mittel in unter 50 ms', t => {
  // Gezählt wird die Prozessorzeit aller 20 Tage nach fünf Anlauftagen, nicht der schnellste Lauf. Die Uhr läuft auf dem geteilten Rechner auch, wenn andere Prozesse dran sind; ihre Mitte steht zum Vergleich dabei.
  const messe = (tagart, dt) => { const ctx = ctxNeu(), z = G.neu(PARK, 7), uhr = []; let cpu = null; G.befehl(z, { art: 'tagart', wert: tagart }, ctx);
    for (let tag = 1; tag <= 25; tag++) { if (tag === 6) cpu = process.cpuUsage(); const t0 = performance.now(); laufe(G, z, ctx, { tag, dt }); uhr.push(performance.now() - t0); }
    const c = process.cpuUsage(cpu), s = uhr.slice(5).sort((a, b) => a - b); return { prozessor: (c.user + c.system) / 1000 / 20, erster: uhr[0], mitte: s[10], langsamster: s[19], ueber: s.filter(x => x > 50).length }; };
  for (const [name, tagart, dt] of [['Hauptsaison, dt = 30', 'haupt', 30], ['Spitzentag, dt = 30', 'spitze', 30], ['Spitzentag, dt = 1', 'spitze', 1]]) { const m = messe(tagart, dt);
    t.diagnostic(`${name}: ${m.prozessor.toFixed(1)} ms Prozessorzeit je Tag (Mittel aus 20 Tagen); nach der Uhr Mitte ${m.mitte.toFixed(1)} ms, langsamster ${m.langsamster.toFixed(1)} ms, ${m.ueber} von 20 über 50 ms; der erste Tag ${m.erster.toFixed(0)} ms`);
    assert.ok(m.prozessor < 50, `${name}: ${m.prozessor.toFixed(1)} ms`); }
  t.diagnostic(`Netz: ${A.length} Abschnitte, Kohorten zu ${G.ANNAHMEN.kohorte} Personen (Spitzentag rund 460 Kohorten)`);
});
