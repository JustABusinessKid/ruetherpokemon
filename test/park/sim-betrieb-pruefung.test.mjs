// Park-Simulation, Modul betrieb: je Fehler aus der Prüfung vom 28.12.2026 ein Test, der ihn nachstellt (Nummern wie im Prüfbericht).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as B from '../../js/park/sim/betrieb/index.js';
import { STATIONEN, SCHICHTEN, BETRIEBE, ARTIKEL, NR } from '../../js/park/sim/betrieb/stationen.js';
import { KANTEN, KNOTEN, ZUGAENGE } from '../../js/park/sim/betrieb/gaenge.js';
import { innerhalb } from '../../js/park/sim/betrieb/stationen.js';
import { PARK } from '../../js/park/daten.gen.js';
import { ctxZumTesten, rngVon } from './sim-betrieb-hilfe.mjs';

const GESUND = () => 0.999;
const neu = (opt = {}) => { const ctx = ctxZumTesten(opt); return { ctx, z: B.neu(ctx.PARK, opt.seed || 1) }; };
const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
// Rechnet ab `ab` (sonst ab dem Stand) bis zur Parkminute `minute` an Tag `tag`, ausschließlich.
function bis({ z, ctx }, tag, minute, { dt = 1, ab = Math.max(0, z.uhr), je = null } = {}) {
  const ziel = (tag - 1) * 1440 + minute;
  for (let u = ab; u < ziel; u += dt) { const t = { tag: Math.floor(u / 1440) + 1, minute: u % 1440, dt: Math.min(dt, ziel - u) }; B.tick(z, t, ctx); if (je) je(t); }
  return B.lage(z, ctx);
}
const art = (q, a) => q.ctx.ereignisse.filter(e => e.art === 'betrieb-' + a);
const plan = (q, station, zahlen) => zahlen.forEach((zahl, x) => { if (zahl != null) assert.equal(B.befehl(q.z, { art: 'schicht', station, schicht: SCHICHTEN[x].id, zahl }, q.ctx).ok, true); });
const personal = (q, minute) => B.personal(q.z, minute, q.ctx);

test('1 · aktion mit unbrauchbarer Zahl ändert nichts und hinterlässt kein NaN', () => {
  const q = neu({ rng: GESUND });
  bis(q, 1, 600);
  const vorher = JSON.stringify(q.z);
  for (const portionen of ['abc', NaN, {}, [], true, '', -5, 0, Infinity]) {
    assert.equal(B.befehl(q.z, { art: 'aktion', portionen }, q.ctx).ok, false, String(portionen));
    assert.equal(JSON.stringify(q.z), vorher, `Zustand nach portionen: ${String(portionen)}`);
  }
  for (const menge of ['abc', NaN, {}, -1, 0]) assert.equal(B.befehl(q.z, { art: 'bestellen', artikel: 'kesselhaus:burger', menge }, q.ctx).ok, false, `menge ${String(menge)}`);
  for (const zahl of ['abc', NaN, {}, true, -1, undefined]) assert.equal(B.befehl(q.z, { art: 'schicht', station: 'dive', schicht: 'frueh', zahl }, q.ctx).ok, false, `zahl ${String(zahl)}`);
  assert.equal(JSON.stringify(q.z), vorher);
  assert.equal(Math.round(bis(q, 2, 1439).warenweg.umsatz), 240000);
  assert.deepEqual(B.pruefe(q.z, q.ctx), []);
});

test('2 · Lieferfenster nimmt nur ganze Minuten oder "HH:MM"; ein verschobenes Fenster verschluckt keine Lieferung', () => {
  const q = neu({ rng: GESUND }), vorher = JSON.stringify(q.z);
  for (const [von, b] of [[300.5, 360], [null, '06:00'], ['', '06:00'], [true, 360], ['04:75', '06:00'], ['25:00', '26:00'], [[300], 360], [NaN, 360], [300, '360x'], [300, undefined], [360, 300], [300, 541]]) {
    assert.equal(B.befehl(q.z, { art: 'lieferfenster', von, bis: b }, q.ctx).ok, false, JSON.stringify([von, b]));
    assert.equal(JSON.stringify(q.z), vorher);
  }
  assert.equal(B.befehl(q.z, { art: 'lieferfenster', von: '06:00', bis: '07:00' }, q.ctx).ok, true);
  bis(q, 2, 330);
  assert.equal(B.befehl(q.z, { art: 'lieferfenster', von: '05:00', bis: '07:00' }, q.ctx).ok, true, 'um 5:30 auf 5:00 vorgezogen');
  bis(q, 3, 0);
  assert.deepEqual(art(q, 'ware-eingelagert').map(e => e.tag), [2], 'die Lieferung von Tag 2 kommt trotzdem, einmal');
  assert.equal(art(q, 'programm').filter(e => e.tag === 2 && e.punkt === 'anlieferung').length, 1);
});

test('3 · Beginn und Uhrsprung mitten am Tag: Küchen haben Ware, Bahnen sind geprüft, der Umsatz stimmt', t => {
  const werte = [];
  for (const minute of [400, 410, 600]) {
    const q = neu({ rng: GESUND }), l = bis(q, 1, 1439, { ab: minute, dt: 5 });
    werte.push(`neu ab ${hm(minute)}: ${l.warenweg.umsatz}`);
    assert.equal(l.warenweg.umsatz, 240000, `neuer Stand ab ${hm(minute)}`);
    assert.equal(art(q, 'ausverkauft').length, 0); assert.equal(l.kantine.ohneEssen, 0);
    assert.ok(Object.values(l.bahnen).every(b => b.frei)); assert.deepEqual(B.pruefe(q.z, q.ctx), []);
  }
  for (const [vonTag, vonMin, tag, minute] of [[3, 0, 6, 600], [2, 840, 7, 540], [2, 1230, 9, 700], [2, 305, 20, 1100], [5, 720, 2, 480], [9, 1420, 1, 610]]) {
    const q = neu({ rng: GESUND });
    bis(q, vonTag, vonMin);
    const n = q.ctx.ereignisse.length;
    const heute = bis(q, tag, 1439, { ab: (tag - 1) * 1440 + minute, dt: 5 }), name = `Sprung Tag ${vonTag} ${hm(vonMin)} → Tag ${tag} ${hm(minute)}`;
    const morgen = bis(q, tag + 1, 1439, { dt: 5 }), dann = bis(q, tag + 2, 1439, { dt: 5 });
    werte.push(`${name}: ${heute.warenweg.umsatz}, ${morgen.warenweg.umsatz}, ${dann.warenweg.umsatz}`);
    for (const l of [heute, morgen, dann]) assert.ok(l.warenweg.umsatz > 238000, name + ': höchstens eine Mindermenge der Rampe fehlt');
    assert.deepEqual(B.pruefe(q.z, q.ctx), [], name);
    assert.ok(q.ctx.ereignisse.slice(n).every(e => e.tag >= tag - 1), name + ': keine Meldungen aus übersprungenen Tagen');
    assert.ok(dann.verkehr.fahrten.length === 0 && q.z.v.touren.length <= 4, name + ': nichts bleibt hängen');
  }
  t.diagnostic('Umsatz in Euro: ' + werte.join(' | '));
});

test('4 · Spätschicht im Zentrallager fehlt: Casual schickt Springer, in der Simulation holt die Frühschicht den Nachschub nach', t => {
  const c = neu({ modus: 'casual', rng: GESUND });
  plan(c, 'lager', [null, null, 0]);
  const cu = [1, 2, 3].map(tag => bis(c, tag, 1439, { dt: 5 }).warenweg.umsatz);
  assert.deepEqual(cu, [240000, 240000, 240000]);
  assert.ok(art(c, 'springer').some(e => e.ort === 'lager'));
  const s = neu({ modus: 'simulation', rng: GESUND });
  B.befehl(s.z, { art: 'dauerbestellung', artikel: 'alle' }, s.ctx);
  plan(s, 'lager', [null, null, 0]);
  bis(s, 2, 0);
  assert.ok(art(s, 'nachschub-verschoben').length === 1, 'die Lücke wird gemeldet');
  const frueh = bis(s, 2, 540), su = bis(s, 2, 1439).warenweg.umsatz;
  assert.equal(art(s, 'nachschub').filter(e => e.tag === 2 && e.minute < 540).length, 4, 'vor 9:00 sind alle vier Teillager gefüllt');
  assert.ok(Object.values(frueh.lager.teil).every(q => q.kuechen > 0.8), 'um 9:00 haben die Küchen aller Welten ihre Ware: ' + JSON.stringify(frueh.lager.teil));
  assert.ok(su > 230000, `Umsatz an Tag 2: ${su}`);
  // ganz ohne Lager fällt der Nachschub mit der Öffnung aus und wird gemeldet: Die Folge bleibt in der Simulation spürbar
  const o = neu({ modus: 'simulation', rng: GESUND });
  plan(o, 'lager', [0, 0, 0]);
  const ou = bis(o, 2, 1439).warenweg.umsatz;
  assert.equal(art(o, 'nachschub-aus').length, 1); assert.ok(ou < 50000);
  t.diagnostic(`Lager Spät 0 Köpfe: Casual ${cu.join(', ')} Euro; Simulation Tag 2 ${su} Euro, Nachschub fertig ${hm(Math.max(...art(s, 'nachschub').filter(e => e.tag === 2 && e.minute < 720).map(e => e.minute)))}; Lager ganz ohne Personal: ${ou} Euro`);
});

test('5 · Die Besetzung der Gastronomie wirkt auf den Verkauf', t => {
  const lauf = zahlen => { const q = neu({ modus: 'simulation', rng: GESUND }); if (zahlen) plan(q, 'kesselhaus', zahlen); const l = bis(q, 1, 1439); return { ...l.betriebe.kesselhaus, q }; };
  const voll = lauf(null), zwei = lauf([4, 4, 4]), halb = lauf([3, 2, 3]), einer = lauf([1, 0, 1]);
  assert.equal(voll.entgangen, 0);
  assert.equal(zwei.entgangen, 0, 'mit zwei Dritteln der Köpfe schafft die Küche einen Tag nach Plan');
  assert.ok(einer.verkauft < halb.verkauft && halb.verkauft < voll.verkauft && einer.verkauft < voll.verkauft * 0.5);
  assert.ok(Math.abs(einer.verkauft + einer.entgangen - voll.verkauft) <= 2, 'was fehlt, ist entgangen');
  assert.deepEqual(einer.ausverkauft, [], 'zu wenig Personal ist nicht ausverkauft');
  assert.equal(einer.q.ctx.ereignisse.filter(e => e.art === 'betrieb-kueche-knapp' && e.ort === 'kesselhaus').length, 1);
  const alle = neu({ modus: 'simulation', rng: GESUND });
  for (const b of BETRIEBE) STATIONEN[b.station].soll.forEach((n, x) => { if (n > 1) plan(alle, b.id, [0, 1, 2, 3].map(y => y === x ? 1 : null)); });
  const umsatz = bis(alle, 1, 1439).warenweg.umsatz;
  assert.ok(umsatz < 240000 * 0.75, `46 Köpfe statt voller Mannschaft: ${umsatz}`);
  const voller = neu({ modus: 'simulation', rng: GESUND, lagen: { gaeste: { imPark: 15000 } } });
  bis(voller, 1, 1439);
  assert.equal(voller.ctx.ereignisse.filter(e => e.art === 'betrieb-kueche-knapp').length, 0, 'die volle Mannschaft schafft auch 15.000 Gäste');
  t.diagnostic(`Kesselhaus verkauft/entgangen: Köpfe 6/5/6 ${voll.verkauft}/${voll.entgangen}, 4/4/4 ${zwei.verkauft}/${zwei.entgangen}, 3/2/3 ${halb.verkauft}/${halb.entgangen}, 1/0/1 ${einer.verkauft}/${einer.entgangen}; alle 17 Betriebe mit einem Kopf je Schicht: ${umsatz} Euro`);
});

test('6 · Toiletten, die niemand reinigt, zählen im längsten Abstand mit', t => {
  const q = neu({ modus: 'simulation', rng: GESUND });
  plan(q, 'rein-maschinen', [0, null, 0]);
  const drei = bis(q, 1, 900).toiletten, abends = bis(q, 1, 1210).toiletten;
  assert.ok(drei.laengsterAbstand >= 900 - 540, `15:00: ${drei.laengsterAbstand}`);
  assert.ok(abends.laengsterAbstand >= 660, `20:10: ${abends.laengsterAbstand}`);
  const g = neu({ modus: 'simulation', rng: GESUND });
  for (const w of ['maschinen', 'hafen', 'dschungel', 'polar', 'plaetze']) plan(g, 'rein-' + w, [0, null, 0]);
  assert.equal(bis(g, 1, 1000).toiletten.ueberfaellig.length, 18);
  const gar = bis(g, 1, 1210).toiletten;
  assert.equal(gar.reinigungen, 0); assert.ok(gar.laengsterAbstand >= 660);
  const voll = neu({ rng: GESUND }), v = bis(voll, 1, 1210).toiletten;
  assert.ok(v.laengsterAbstand > 0 && v.laengsterAbstand <= 20);
  t.diagnostic(`längster Abstand: Maschinen ohne Reinigung 15:00 ${drei.laengsterAbstand}, 20:10 ${abends.laengsterAbstand}; ganzer Park ohne Reinigung ${gar.laengsterAbstand}; volle Besetzung ${v.laengsterAbstand} Minuten`);
});

test('7 · Programm: erledigt heißt getan, nicht nur vorbei', () => {
  const stand = l => Object.fromEntries(l.programm.map(p => [p.art, p.stand])), erledigt = l => l.programm.filter(p => p.erledigt).map(p => p.art);
  const q = neu({ modus: 'simulation', rng: GESUND });
  plan(q, 'tech-gebaeude', [null, null, null, 0]); plan(q, 'zentrale', [null, null, null, 0]); plan(q, 'bereichsleitung', [0]);
  let l = bis(q, 2, 700);
  for (const a of ['wartung', 'drohnen', 'rundgang', 'anlieferung']) { assert.equal(stand(l)[a], 'ausgefallen', a); assert.ok(!erledigt(l).includes(a), a); }
  assert.equal(stand(l).uebung, 'erledigt'); assert.equal(stand(l).fruehstueck, 'erledigt'); assert.equal(stand(l).mittag, 'offen');
  const text = q.ctx.ereignisse.find(e => e.tag === 2 && e.art === 'betrieb-programm' && e.punkt === 'anlieferung').text;
  assert.match(text, /^05:00 Heute kommt keine Lieferung/, 'ohne Bestellung keine Meldung über Frischware');
  const c = neu({ modus: 'casual', rng: GESUND });
  l = bis(c, 2, 310); assert.equal(stand(l).anlieferung, 'laeuft');
  l = bis(c, 2, 1439);
  assert.deepEqual(l.programm.filter(p => p.stand !== 'erledigt').map(p => p.art), [], 'ein normaler Tag ist am Ende ganz erledigt');
  assert.equal(erledigt(l).length, 17);
  const n = neu({ modus: 'simulation', rng: GESUND });
  plan(n, 'lager', [null, null, 0]); for (const w of ['maschinen', 'hafen', 'dschungel', 'polar']) plan(n, 'rein-' + w, [null, null, null, 0]);
  l = bis(n, 1, 1439);
  assert.deepEqual(['nachschub', 'muell', 'nachtreinigung'].map(a => stand(l)[a]), ['ausgefallen', 'ausgefallen', 'ausgefallen']);
});

test('8 · Um 9:00 Uhr stehen Einlass, Infopunkte und Shops nicht leer', t => {
  const q = neu({ rng: GESUND }), ids = ['einlass', 'info-maschinen', 'info-hafen', 'info-dschungel', 'info-polar', 'mechanikerladen', 'schiffskammer', 'tempelwaechter', 'arktisstation'];
  const spur = [];
  for (let m = 540; m <= 1199; m += 5) {
    const l = bis(q, 1, m);
    for (const id of ids) { const s = l.stationen[id]; assert.ok(s.soll > 0 && s.ist + s.pause >= s.soll, `${id} um ${hm(m)}: ${s.ist} von ${s.soll}`); }
    if ([540, 550, 555].includes(m)) spur.push(`${hm(m)} Einlass ${l.stationen.einlass.ist}/${l.stationen.einlass.soll}, Info ${l.stationen['info-hafen'].ist}/${l.stationen['info-hafen'].soll}, Shop ${l.stationen.mechanikerladen.ist}/${l.stationen.mechanikerladen.soll}`);
  }
  const s = neu({ modus: 'simulation', rng: GESUND });
  plan(s, 'einlass', [0]);
  const l = bis(s, 1, 540);
  assert.ok(l.personal.unterbesetzt.includes('einlass'));
  assert.ok(art(s, 'unterbesetzt').some(e => e.ort === 'einlass' && e.minute < 540), 'ein leerer Einlass wird vor der Öffnung gemeldet');
  t.diagnostic('Ist/Soll: ' + spur.join('; '));
});

test('9 · „wieder voll besetzt“ kommt nur, wenn die Station wirklich voll besetzt ist', t => {
  let alle = 0;
  for (const [modus, seed] of [['simulation', 3], ['simulation', 8], ['casual', 5]]) {
    const q = neu({ modus, seed });
    let n = 0;
    bis(q, 4, 0, { je: () => { for (; n < q.ctx.ereignisse.length; n++) { const e = q.ctx.ereignisse[n]; if (e.art !== 'betrieb-besetzt') continue; alle++; const s = B.lage(q.z, q.ctx).stationen[e.ort]; assert.ok(s.soll > 0 && s.ist + s.pause >= s.soll, `Tag ${e.tag} ${hm(e.minute)} ${e.text} Soll ${s.soll}, Ist ${s.ist}`); } } });
  }
  assert.ok(alle > 5);
  t.diagnostic(`${alle} Meldungen „besetzt“ in neun Tagen, 0 falsch`);
});

test('10 · Raumangaben aus Detailbuch D sind keine Ware', () => {
  assert.deepEqual(ARTIKEL.filter(a => /Barbereich|Grillstation/.test(a.name)).map(a => a.id), []);
  for (const b of BETRIEBE) assert.ok(Math.abs(b.artikel.reduce((n, i) => n + ARTIKEL[i].plan * ARTIKEL[i].preis, 0) - 240000 * b.anteil) < 1e-6, b.name + ': Umsatzanteil bleibt');
});

test('11 · Nach gültigen Befehlen meldet der Selbsttest nichts', t => {
  const q = neu({ modus: 'simulation', rng: GESUND });
  bis(q, 1, 600);
  assert.equal(B.befehl(q.z, { art: 'reinigung', von: 'polar', nach: 'maschinen', zahl: 4 }, q.ctx).ok, true);
  assert.deepEqual(B.pruefe(q.z, q.ctx), []);
  bis(q, 1, 1000, { je: () => assert.deepEqual(B.pruefe(q.z, q.ctx), []) });
  // Springer unterwegs, danach streicht der Schichtplan ihre Stellen
  const p = neu({ modus: 'simulation', rng: GESUND });
  bis(p, 1, 600);
  assert.equal(B.befehl(p.z, { art: 'springer', nach: 'dive', zahl: 3 }, p.ctx).ok, true);
  plan(p, 'springer-fahrt', [1, 1]);
  for (const m of [601, 606, 700]) { const l = bis(p, 1, m); assert.deepEqual(B.pruefe(p.z, p.ctx), []); if (m > 604) assert.equal(l.stationen.dive.ist, 5); }
  // Reinigung umgelenkt, danach verlängert eine Sperre den Weg der eigenen Station über den Schichtbeginn hinaus
  const g = neu({ modus: 'simulation', rng: GESUND });
  plan(g, 'rein-hafen', [0]);
  const an = 780 + B.weg(g.z, 'rein-hafen').minuten;
  bis(g, 1, an);
  assert.equal(B.befehl(g.z, { art: 'reinigung', von: 'hafen', nach: 'polar', zahl: 2 }, g.ctx).ok, true);
  bis(g, 1, an + 5);
  const vorher = B.weg(g.z, 'rein-hafen').minuten;
  for (let k = 0; k < KANTEN.length; k++) B.befehl(g.z, { art: 'gang', stueck: k, offen: false }, g.ctx);
  assert.ok(B.weg(g.z, 'rein-hafen').minuten > vorher + 5, `${B.weg(g.z, 'rein-hafen').minuten} statt ${vorher} Minuten`);
  for (let m = an + 5; m < an + 30; m++) { bis(g, 1, m); assert.deepEqual(B.pruefe(g.z, g.ctx), []); }
  // Mitternacht: Um 24:00 Uhr gelten für die laufende Nacht noch ihre eigenen Krankmeldungen, nicht die der Nacht davor
  for (let seed = 1; seed <= 6; seed++) {
    const r = neu({ modus: 'simulation', seed });
    for (const tag of [1, 2, 3]) {
      bis(r, tag, 1439);
      const nachts = personal(r, 1439).map(p => p.id).sort();
      bis(r, tag + 1, 0); assert.deepEqual(personal(r, 0).map(p => p.id).sort(), nachts, `Seed ${seed}, Tag ${tag}, 24:00 Uhr`);
      bis(r, tag + 1, 1); assert.deepEqual(personal(r, 1).map(p => p.id).sort(), nachts, `Seed ${seed}, Tag ${tag + 1}, 0:01 Uhr`);
    }
  }
  // Zufallsbefehle, gültige und unsinnige
  const rf = rngVon(99), pick = a => a[Math.floor(rf() * a.length)], n = k => Math.floor(rf() * k), ids = STATIONEN.map(s => s.id), sch = SCHICHTEN.map(s => s.id), welten = ['maschinen', 'hafen', 'dschungel', 'polar', 'plaetze'];
  const wahl = [() => ({ art: 'schicht', station: pick(ids), schicht: pick(sch), zahl: n(12) }), () => ({ art: 'versetzen', von: pick(ids), nach: pick(ids), schicht: pick(sch), zahl: 1 + n(3) }), () => ({ art: 'springer', nach: pick(ids), zahl: 1 + n(4) }),
    () => ({ art: 'reinigung', von: pick(welten), nach: pick(welten), zahl: 1 + n(4) }), () => ({ art: 'bestellen', artikel: pick(['alle', 'kuehl', 'kesselhaus', 'kantine:essen']), menge: rf() * 500 }), () => ({ art: 'gang', stueck: n(49), offen: rf() < 0.6 }),
    () => ({ art: 'aktion', portionen: n(400) }), () => ({ art: pick(['oeffnen', 'schliessen']), betrieb: pick(BETRIEBE).id }), () => { const von = n(500); return { art: 'lieferfenster', von, bis: von + n(120) }; },
    () => ({ art: 'fahrt', klasse: 'ware', von: pick(['Zentrallager', '']), nach: [n(700), n(700)] }), () => ({ art: pick(['schicht', 'springer', 'aktion', 'gang', 'toString']), station: 'constructor', nach: null, portionen: 'x', stueck: null, zahl: 'y' })];
  let befehle = 0, pruefungen = 0; const arten = new Set();
  for (let lauf = 0; lauf < 6; lauf++) {
    const r = neu({ modus: lauf % 2 ? 'casual' : 'simulation', seed: lauf + 1 });
    bis(r, 4, 0, { dt: 11, je: () => { if (rf() < 0.6) { B.befehl(r.z, pick(wahl)(), r.ctx); befehle++; } pruefungen++; for (const f of B.pruefe(r.z, r.ctx)) arten.add(f); } });
    (function zahlen(o, pfad) { for (const k in o) { if (typeof o[k] === 'number') assert.ok(Number.isFinite(o[k]), pfad + k); else if (o[k] && typeof o[k] === 'object') zahlen(o[k], pfad + k + '.'); } })(r.z, '');
  }
  assert.deepEqual([...arten].slice(0, 5), []);
  t.diagnostic(`${befehle} Zufallsbefehle in 6 Läufen über drei Tage, ${pruefungen} Selbsttests, 0 Verstöße, 0 Abstürze`);
});

test('12 · Unbekannte Schlüssel, geerbte Namen und leere Befehle werden abgelehnt, ohne den Zustand anzufassen', () => {
  const q = neu({ rng: GESUND });
  bis(q, 1, 600);
  const vorher = JSON.stringify(q.z);
  for (const b of [null, undefined, 5, 'schicht', {}, [], { art: 'constructor' }, { art: 'toString' }, { art: '__proto__' }, { art: null }, { art: 'schicht', station: 'constructor', schicht: 'frueh', zahl: 1 }, { art: 'schicht', station: 'dive', schicht: 'toString', zahl: 1 },
    { art: 'schicht', station: ['dive'], schicht: 'frueh', zahl: 1 }, { art: 'versetzen', von: 'toString', nach: 'dive', schicht: 'frueh' }, { art: 'versetzen', von: 'dive', nach: 'valueOf', schicht: 'frueh' }, { art: 'springer', nach: 'valueOf' }, { art: 'springer', von: 'constructor', nach: 'dive' },
    { art: 'reinigung', von: null, nach: 'hafen' }, { art: 'bestellen', artikel: 'constructor' }, { art: 'dauerbestellung', artikel: 'constructor' }, { art: 'dauerbestellung', artikel: '__proto__' }, { art: 'oeffnen', betrieb: 'constructor' }, { art: 'schliessen' },
    { art: 'gang', stueck: null, offen: false }, { art: 'gang', stueck: '', offen: false }, { art: 'gang', stueck: 'x', offen: false }, { art: 'gang', stueck: 3.5, offen: false }, { art: 'gang', stueck: 49, offen: false },
    { art: 'fahrt', klasse: 'ware', von: '', nach: 'Sanität' }, { art: 'fahrt', klasse: 'ware', von: [NaN, 1], nach: [1, 2] }, { art: 'fahrt', klasse: 'ware', von: 'Zentrallager' }]) {
    const r = B.befehl(q.z, b, q.ctx), name = JSON.stringify(b);
    assert.equal(r.ok, false, name); assert.equal(typeof r.text, 'string', name); assert.deepEqual(Object.keys(r).sort(), ['ok', 'text'], name);
    assert.equal(JSON.stringify(q.z), vorher, name + ' ändert den Zustand');
  }
  assert.match(B.befehl(q.z, { art: 'bestellen', artikel: 'constructor' }, q.ctx).text, /gibt es nicht/);
});

test('13 · Die Aktion für Wartende gibt höchstens den Zusatzbestand aus, der Verkauf läuft weiter', t => {
  const ohne = neu({ modus: 'simulation', rng: GESUND }), soll = bis(ohne, 1, 1439).betriebe.dampfkessel;
  const q = neu({ modus: 'simulation', rng: GESUND });
  bis(q, 1, 700);
  const zusatz = BETRIEBE.find(b => b.zusatz).artikel.reduce((n, i) => n + ARTIKEL[i].ziel * 0.2, 0);
  const r = B.befehl(q.z, { art: 'aktion', portionen: 5000 }, q.ctx), nochmal = B.befehl(q.z, { art: 'aktion', portionen: 10 }, q.ctx);
  assert.ok(r.ok && r.portionen <= zusatz && r.portionen > zusatz - 10, `${r.portionen} von ${zusatz}`);
  assert.equal(nochmal.ok, false, 'für heute aufgebraucht');
  const l = bis(q, 1, 1439).betriebe.dampfkessel;
  assert.deepEqual([l.verkauft, l.entgangen, l.ausverkauft], [soll.verkauft, 0, []]);
  bis(q, 2, 700);
  assert.equal(B.befehl(q.z, { art: 'aktion', portionen: 10 }, q.ctx).ok, true, 'am nächsten Tag ist er wieder da');
  assert.deepEqual(B.pruefe(q.z, q.ctx), []);
  t.diagnostic(`Zusatzbestand ${zusatz.toFixed(1)} Portionen, ausgegeben ${r.portionen}; der Dampfkessel verkauft ${l.verkauft} (ohne Aktion ${soll.verkauft}), entgangen ${l.entgangen}`);
});

test('14 · Schritt 3: Zwei Personen stehen an der Rampe und fehlen so lange in der Reinigung', t => {
  const q = neu({ modus: 'casual', rng: GESUND });
  const l = bis(q, 2, 308);
  assert.equal(l.warenweg.schritt, 3);
  const haus = PARK.orte.lager.umriss, an = personal(q, 308).filter(p => p.status === 'dienst' && p.ebene === 'oben' && innerhalb(p.ort, haus));
  assert.equal(an.length, 2, 'zwei Personen im Gebäude der Rampe');
  assert.deepEqual([...new Set(an.map(p => p.stamm))], ['rein-plaetze'], 'nachts aus der Reinigung Plätze und Eingang');
  assert.equal(personal(q, 308).filter(p => p.station === 'rein-plaetze').length, 2);
  assert.equal(personal(q, 308).length, 60, 'es bleiben 60 Personen');
  assert.deepEqual(l.personal.unterbesetzt, [], 'die Abordnung ist keine Unterbesetzung');
  const l2 = bis(q, 2, 311); assert.equal(l2.stationen['rein-plaetze'].ist + l2.stationen['rein-plaetze'].pause, 2, 'sie zählen nicht zugleich für die Reinigung');
  const l3 = bis(q, 2, 336); assert.equal(l3.warenweg.schritt, null); assert.equal(l3.stationen['rein-plaetze'].ist, 4, 'danach sind sie zurück');
  assert.equal(art(q, 'unterbesetzt').filter(e => e.ort === 'rein-plaetze').length, 0);
  // in einem späten Fenster übernimmt das Lager
  const s = neu({ modus: 'casual', rng: GESUND });
  B.befehl(s.z, { art: 'lieferfenster', von: '08:00', bis: '09:00' }, s.ctx);
  bis(s, 2, 490);
  const spaet = personal(s, 490).filter(p => p.status === 'dienst' && innerhalb(p.ort, haus) && p.ebene === 'oben' && p.station !== p.stamm);
  assert.deepEqual(spaet.map(p => p.stamm), ['lager', 'lager']);
  t.diagnostic(`5:08 Uhr an der Rampe: ${an.map(p => `${p.id} bei ${p.ort.join('/')}`).join(', ')}`);
});

test('15 · Das Ende des Lieferfensters gilt: Danach nimmt die Rampe nichts mehr an', t => {
  const q = neu({ modus: 'casual', rng: GESUND });
  assert.equal(B.befehl(q.z, { art: 'lieferfenster', von: '05:00', bis: '05:01' }, q.ctx).ok, false, 'kürzer als Ausweis, Rampe und Einlagerung');
  const lauf = ende => {
    const r = neu({ modus: 'casual', rng: GESUND });
    B.befehl(r.z, { art: 'lieferfenster', von: '05:00', bis: ende }, r.ctx);
    bis(r, 1, 1380); plan(r, 'rein-plaetze', [null, null, null, 0]);          // nachts ist niemand für die Rampe da, ab 6:40 das Lager
    bis(r, 2, 720);
    return r.ctx.ereignisse.filter(e => e.tag === 2 && /ware-/.test(e.art)).map(e => `${hm(e.minute)} ${e.art.slice(13)}`);
  };
  const kurz = lauf('06:00'), lang = lauf('08:00');
  assert.ok(kurz.includes('06:00 zurueck') && !kurz.some(s => /rampe|eingelagert/.test(s)), kurz.join(', '));
  assert.ok(lang.some(s => /eingelagert/.test(s)) && !lang.some(s => /zurueck/.test(s)), lang.join(', '));
  t.diagnostic(`Fenster bis 6:00: ${kurz.join(', ')} | bis 8:00: ${lang.join(', ')}`);
});

test('16 · Eine liegengebliebene Lieferung verdirbt die Bestellung des Folgetags nicht', t => {
  const q = neu({ modus: 'casual', rng: GESUND });
  bis(q, 1, 1380);
  for (const s of ['rein-plaetze', 'lager']) plan(q, s, [0, 0, 0, 0]);
  bis(q, 2, 1380);
  plan(q, 'rein-plaetze', [4, null, 4, 4]); plan(q, 'lager', [2, 2, 2]);
  bis(q, 4, 0);
  const rampe = art(q, 'ware-rampe');
  assert.equal(art(q, 'ware-zurueck').length, 1, 'an Tag 2 fährt der Wagen zurück');
  assert.equal(rampe.length, 1); assert.equal(rampe[0].tag, 3);
  assert.doesNotMatch(rampe[0].text, /Kühlkette/);
  assert.ok(B.lage(q.z, q.ctx).lager.zentral.kuehl.tage > 0);
  t.diagnostic(`Tag 2: ${art(q, 'ware-zurueck')[0].text} Tag 3: ${rampe[0].text}`);
});

test('17 · Fahrzeuglifte brauchen 8 Sekunden, Treppe und Lastenaufzug 30', t => {
  const lifte = ZUGAENGE.filter(q => q.art === 'lift'), treppen = ZUGAENGE.filter(q => q.art !== 'lift');
  assert.equal(lifte.length, 4); assert.equal(treppen.length, 23);
  assert.ok(lifte.every(q => Math.abs(q.min * 60 - 8) < 1e-9)); assert.ok(treppen.every(q => q.min === 0.5));
  const { z } = neu(), n = STATIONEN.filter(s => /lift/i.test(B.weg(z, s.id).zugang || '')).length;
  t.diagnostic(`${n} Stationen erreicht das Personal über einen Fahrzeuglift`);
});

test('18 · In der Mittagsspitze von 12 bis 14 Uhr pausiert niemand: 395 Personen am Platz', t => {
  const q = neu({ rng: GESUND });
  let kleinste = Infinity;
  for (let m = 720; m < 840; m += 5) {
    const l = bis(q, 1, m), am = Object.values(l.stationen).reduce((n, s) => n + Math.min(s.soll, s.ist), 0);
    kleinste = Math.min(kleinste, am);
    assert.equal(l.personal.pause, 0, `Pausen um ${hm(m)}`); assert.equal(am, 395, `am Platz um ${hm(m)}`); assert.equal(l.personal.amPlatz, 395);
  }
  const l = bis(q, 1, 850);
  assert.ok(l.personal.pause > 0 && l.personal.amPlatz < l.personal.besetztePlaetze, 'mit Pausen nennt lage beide Zahlen');
  t.diagnostic(`am Platz, ohne Pausierende: kleinster Wert 12:00 bis 13:55 ${kleinste}; um 14:10 ${l.personal.amPlatz} am Platz, ${l.personal.besetztePlaetze} mit Pause`);
});

test('19 · Was nach außen geht, sind Kopien', () => {
  const q = neu({ modus: 'casual', seed: 4 });
  bis(q, 2, 1300);
  B.befehl(q.z, { art: 'gang', stueck: 3, offen: false }, q.ctx);
  const konstant = () => JSON.stringify([STATIONEN, SCHICHTEN, KNOTEN, KANTEN, ZUGAENGE, PARK.gaenge, BETRIEBE, ARTIKEL, B.PROGRAMM]);
  const z0 = JSON.stringify(q.z), k0 = konstant(), gesehen = new Set();
  const zerstoere = o => { if (!o || typeof o !== 'object' || gesehen.has(o)) return; gesehen.add(o); for (const k of Object.keys(o)) { zerstoere(o[k]); o[k] = 'kaputt'; } if (Array.isArray(o)) o.push('kaputt'); };
  zerstoere(B.lage(q.z, q.ctx)); assert.equal(JSON.stringify(q.z), z0, 'lage'); assert.equal(konstant(), k0, 'lage gegen Konstanten');
  for (const s of STATIONEN) zerstoere(B.weg(q.z, s.id));
  zerstoere(B.personal(q.z, 750, q.ctx)); zerstoere(q.ctx.ereignisse.slice());
  assert.equal(JSON.stringify(q.z), z0, 'weg, personal, Meldungen'); assert.equal(konstant(), k0, 'weg, personal, Meldungen gegen Konstanten');
  zerstoere(B.befehl(q.z, { art: 'fahrt', klasse: 'ware', von: 'Zentrallager', nach: 'Teillager Maschinen' }, q.ctx)); assert.equal(konstant(), k0, 'befehl');
  assert.ok(Number.isInteger(B.weg(q.z, 'dive').minuten) && Array.isArray(B.weg(q.z, 'dive').unten[0]));
});

test('20 · Texte: Einzahl und Mehrzahl, Namen statt Schlüssel', t => {
  const texte = [];
  const sammle = q => texte.push(...q.ctx.ereignisse.map(e => e.text));
  for (const [modus, seed] of [['simulation', 3], ['casual', 6]]) { const q = neu({ modus, seed }); bis(q, 6, 0, { dt: 30 }); sammle(q); }
  const q = neu({ modus: 'simulation', rng: GESUND });
  plan(q, 'dive', [1]); plan(q, 'rein-hafen', [0, null, 0, 0]); plan(q, 'rein-polar', [1, null, 1]); plan(q, 'kesselhaus', [5]);
  B.befehl(q.z, { art: 'gang', stueck: 3, offen: false }, q.ctx);
  bis(q, 3, 0); sammle(q);
  for (const b of [{ art: 'schicht', station: 'dive', schicht: 'frueh', zahl: 1 }, { art: 'versetzen', von: 'dive', nach: 'inka', schicht: 'frueh', zahl: 5 }, { art: 'springer', nach: 'dive' }, { art: 'reinigung', von: 'plaetze', nach: 'hafen' }, { art: 'aktion', portionen: 1 }, { art: 'bestellen', artikel: 'kesselhaus:burger', menge: 1 }, { art: 'dauerbestellung', artikel: 'kesselhaus:burger' }]) texte.push(B.befehl(q.z, b, q.ctx).text);
  bis(q, 3, 720); for (const b of [{ art: 'springer', nach: 'dive' }, { art: 'aktion', portionen: 1 }, { art: 'reinigung', von: 'plaetze', nach: 'hafen' }]) texte.push(B.befehl(q.z, b, q.ctx).text);
  const falsch = texte.filter(s => /(^|\D)1 (Bahnen|Stationen|Teilstücke|Köpfe|Personen|Minuten|Sekunden|Garnituren|Reinigungskräfte|Portionen|Einheiten|Artikeln|gehen|Tage)\b/.test(s) || /\b(in|für): (eingang|maschinen|hafen|dschungel|polar)\b/.test(s) || /undefined|NaN|\[object/.test(s) || / ist aus und wird/.test(s));
  assert.deepEqual([...new Set(falsch)].slice(0, 8), []);
  assert.ok(texte.some(s => /1 Bahn ungeprüft/.test(s)) && texte.some(s => /Sauberkeit unter 80 im Bereich/.test(s)) && texte.some(s => /ausverkauft/.test(s)) && texte.some(s => /1 Teilstück\b/.test(s)));
  t.diagnostic(`${texte.length} Texte geprüft, 0 falsch; Beispiel: ${texte.find(s => /ausverkauft/.test(s))}`);
});

test('Hinweise der Prüfung: gleich viele Zufallszahlen bei jedem Schichtplan, Meldungen mit Zeit, Sperren aus dem Modul sicherheit', t => {
  const zug = mehr => { let n = 0; const r = rngVon(4), q = neu({ rng: () => { n++; return r(); } }); if (mehr) plan(q, 'dive', [9]); bis(q, 1, 1); return { n, krank: q.z.p.krank.slice(), naechste: r() }; };
  const a = zug(false), b = zug(true), anders = a.krank.filter((v, i) => v !== b.krank[i] && i !== NR.dive * 4).length;
  assert.equal(a.n, b.n); assert.equal(anders, 0, 'nur die geänderte Station darf andere Krankmeldungen haben'); assert.equal(a.naechste, b.naechste);
  let kranke = 0; const r = rngVon(1); for (let i = 0; i < 40; i++) { const q = neu({ rng: r }); bis(q, 1, 1); kranke += q.z.p.krank.reduce((x, y) => x + y, 0); }
  assert.ok(Math.abs(kranke / 40 / 732 - 0.03) < 0.004, `Krankenquote ${(kranke / 40 / 732).toFixed(4)}`);
  const q = neu({ rng: GESUND, lagen: { sicherheit: { gangSperren: [5] }, netze: { gaengeGesperrt: [3] } } });
  bis(q, 1, 10);
  assert.deepEqual(q.z.v.gesperrt, [3, 5]);
  assert.ok(q.ctx.ereignisse.every(e => Number.isInteger(e.tag) && Number.isInteger(e.minute)), 'jede Meldung nennt Tag und Minute');
  t.diagnostic(`${a.n} Zufallszahlen am Tagesbeginn; Krankenquote über 40 Tage ${(kranke / 40 / 7.32).toFixed(2)} Prozent`);
});
