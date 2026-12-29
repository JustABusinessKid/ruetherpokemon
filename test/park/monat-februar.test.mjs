// Der Februar im normalen Spiel (js/jahr/park.js, docs/park/monat.md): Fenster, Kopf mit Etappen, Belohnungen, Erfolge, Ticker, Stops, Variante, Deko, Shop,
// Rangliste mit Online-Abgleich, Jahresrückblick. Muster: test/jahr/m08-ibiza-welt.test.mjs. Der Stand der Welt kommt hier einmal aus der echten Simulation.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { EXT, skinClass } from '../../js/ext.js';
import { setClock } from '../../js/clock.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, catchReward, migrate } from '../../js/progress.js';
import { clean as cleanMsg } from '../../js/online-merge.js';
import { ETAPPEN, BAHNEN, clean, stand, kopf, deko, rangliste, abrechnen } from '../../js/jahr/park.js';
import { alle } from '../../js/park/sim/bund.js';
import { PARK } from '../../js/park/daten.gen.js';
import { pruefeB, datei } from '../jahr/hilfe.mjs';

const ID = 'm02-park', M = J.monat(ID), POS = { lat: 51.06, lon: 6.87 };
const at = s => setClock(new Date(s));
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save, mehr = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(t), busy: () => false, online: { postEvent: (k, t) => log.push(`feed:${t}`), players: () => mehr.players || [] }, pos: () => POS, kurs: () => null, sfx() {}, open() {} });
  return log;
}
// Stand der Welt: n Parktage zu 8.000 Gästen und 700.000 Euro, dazu, was der Test braucht
const tag = (i, x = {}) => ({ tag: i, gaeste: 8000, umsatz: 700_000, sparten: {}, zufriedenheit: 80, auslastung: 0.5, stoerfaelle: 2, umfrage: [4, 4, 4], selbst: 3, automatik: 0, stellvertreter: 1, ...x });
const park = (n = 0, x = {}) => ({ ort: { karte: 'park', x: 280, y: 392 }, einmal: { 'ankunft-da': 1e9, ...x.einmal }, flags: { ...x.flags }, zaehler: { ...x.zaehler }, alben: { ...x.alben }, buch: [{ tag: 1, min: 1, text: 'Christian hat jemanden vorgelassen.' }],
  pakete: { sim: { v: 1, tag0: 1, bis: 1, blitz: false, log: [], stand: { m: { leitung: { tage: Array.from({ length: n }, (_, i) => tag(i + 1, x.tag)), bericht: n ? { tag: n, satz: { wer: 'hildegard', name: 'Hildegard', text: 'Um acht ist Schluss. Auch für die Achterbahn.' } } : null, heute: { fertig: true } } } } } } });
const eintrag = save => J.schau(save).find(e => e.m.id === ID) || null;
const gefahren = n => Object.fromEntries(BAHNEN.slice(0, n).map((x, i) => [i % 2 ? `bahnen-${x}` : `akt:bahnen-${x}-fahrt`, 1]));
const album = (id, n) => ({ [id]: Object.fromEntries(Array.from({ length: n }, (_, i) => [`${id}-${i}`, 1])) });
const MIST = [undefined, null, 'x', 7, [], {}, { pakete: 'x' }, { pakete: { sim: { stand: 'x' } } }, { einmal: [1], flags: 'x', zaehler: 3, alben: { a: 'x' }, buch: [null], pakete: { sim: { stand: { m: { leitung: { tage: [null, 'x', { tag: 'x' }, { tag: 1, gaeste: NaN, umsatz: 'x' }], bericht: 7, heute: { fertig: false, u: 'x' } } } } } } }];

test('Gemeinsame Prüfungen der Monate; keine Missionen, keine Arena; Bilder da, je Rüther ein Overlay; die Datei lädt nichts', () => {
  pruefeB(ID);
  assert.deepEqual([M.b.arenas, M.a?.events, M.b.nach], [undefined, undefined, undefined]);
  const css = readFileSync(new URL('../../css/park/monat.css', import.meta.url), 'utf8'), html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('href="css/park/monat.css"'));
  for (const r of RUETHERS) { assert.ok(datei(`art/park/monat/skin-${r.id}.png`)); assert.ok(css.includes(`.x-parkdirektor-${r.id}::before`)); }
  for (const [, p] of css.matchAll(/url\(\.\.\/\.\.\/([^)]+)\)/g)) assert.ok(datei(p), p);
  assert.equal(skinClass('parkdirektor', 'micha'), ' x-skin x-parkdirektor x-parkdirektor-micha');
  at('2027-02-10T12:00'); env(fresh());
  for (const p of [EXT.stop().icon, ...EXT.shop(fresh()).filter(i => i.jahr === ID).map(i => i.src), ...J.deco(POS).filter(d => d.jahr === ID).map(d => /src="([^"]+)"/.exec(d.html)[1])]) assert.ok(datei(p), p);
  for (const a of M.b.achievements) assert.ok(datei(`art/icon-${a.icon}.png`), a.icon);
  setClock(null);
});

test('Fenster: am 31.1. und ab dem 1.3. nichts, dazwischen alles; der Erfolg des letzten Tages erst am 28.2.', () => {
  const save = fresh(), log = env(save); save.park = park(12, { flags: { 'eigentuemer-umbenannt': true } });
  const sicht = () => [!!eintrag(save), J.weltZiel()?.id || null, EXT.shop(save).some(i => i.jahr === ID), EXT.stop()?.name === 'Popcornwagen', J.spawnRules().skins.some(k => k.id === 'parkdirektor'), J.deco(POS).some(d => d.jahr === ID), J.look().ids.includes(ID),
    EXT.dexRows(save).some(r => r.id === 'parkdirektor'), J.sections().some(s => s.monat === ID), /Freizeitpark/.test(J.look().news.join()), !!J.lineMix()?.christian?.appear?.some(t => /Freizeitpark/.test(t)), EXT.board().some(f => f({ x: { parkumsatz: 5, parkzuf: 90 } })), !!J.syncFields()?.parkumsatz, EXT.achievements().filter(a => a.id.startsWith('m02-park')).length];
  const nix = [false, null, false, false, false, false, false, false, false, false, false, false, false, 0], da = n => [true, 'm02-imaginelane', true, true, true, true, true, true, true, true, true, true, true, n];
  for (const t of ['2026-12-29T12:00', '2027-01-07T12:00', '2027-01-31T23:59']) { at(t); assert.deepEqual(sicht(), nix, t); J.tick(); J.checkAchievements(save, 1); }
  assert.deepEqual([save.jahr?.[ID], Object.keys(save.achievements).filter(a => a.startsWith('m02-park')), log.filter(x => /park|münzen/i.test(x))], [undefined, [], []], 'davor bucht und vergibt er nichts, auch wenn jemand über das Debug-Menü schon im Park war');
  for (const t of ['2027-02-01T00:00', '2027-02-15T12:00', '2027-02-27T23:59']) { at(t); assert.deepEqual(sicht(), da(11), t); }
  at('2027-02-28T23:59'); assert.deepEqual(sicht(), da(12), 'zwölf Erfolge, der letzte am letzten Tag');
  const februar = JSON.stringify(save.jahr[ID]); assert.deepEqual([save.jahr[ID].sys.lohn, save.jahr[ID].picks], [{}, []], 'bis hier hat nur der Online-Abgleich gezählt');
  for (const t of ['2027-03-01T00:00', '2027-06-01T12:00', '2028-02-10T12:00']) { at(t); assert.deepEqual(sicht(), Object.assign([...nix], { 1: sicht()[1] }), t); J.tick(); assert.deepEqual(J.checkAchievements(save, 1).filter(a => a.id.startsWith('m02-park')), []); }
  assert.equal(JSON.stringify(save.jahr[ID]), februar, 'danach bucht der Takt nichts mehr');
  catchReward(save, 'viktor', 'normal', 6, 'parkdirektor');
  assert.deepEqual(EXT.dexRows(save).find(r => r.id === 'parkdirektor').has, ['viktor'], 'die Dex-Zeile bleibt, sobald einer gefangen ist');
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).box.at(-1).skin, 'parkdirektor');
  setClock(null);
});

test('Stand: die Kennzahlen kommen aus der echten Simulation (leitung), nach zwei Tagen im Verbund', () => {
  let modus = 'casual'; const S = alle({ PARK, seed: 3, get modus() { return modus; } });
  for (let t = 1; t <= 3; t++) for (let m = 0; m < (t < 3 ? 1440 : 780); m += 5) S.tick({ tag: t, minute: m, dt: 5 });
  const L = S.lies('leitung'), w = { ...park(), pakete: { sim: { v: 1, stand: JSON.parse(JSON.stringify(S.speichern())) } } }, s = stand(w);
  assert.equal(s.tage, 2); assert.ok(Math.abs(s.umsatz - L.umsatz.monat) <= 1, `${s.umsatz} gegen ${L.umsatz.monat}: abgeschlossene Tage und der laufende`); assert.equal(s.heute, Math.floor(s.heute));
  assert.ok(Math.abs(s.heute - L.gaeste.heute) <= 1); assert.ok(s.zuf > 50 && s.zuf <= 100 && s.gaeste > 5000, JSON.stringify(s.zuf));
  assert.deepEqual([s.letzter.tag, s.satz?.[1]], [L.bericht.tag, L.bericht.satz?.text]);
});

test('Kopf: der nächste Schritt steht immer da; Tagesbericht, Alben, Parkbuch; hält jeden Stand aus und verrät die alte Direktion nicht vor dem 28.2.', () => {
  at('2027-02-10T20:00');
  const z = J.zeit(M), k = (w, sys) => { const x = kopf(z, w, sys); return { ...x, z: Object.fromEntries(x.zeilen) }; };
  for (const w of MIST) { const x = k(w); assert.match(x.z['Als Nächstes'], /Hinfliegen/); assert.match(x.text, /^Hauptgewinn/); assert.deepEqual(x.lohn.map(l => l.text)[0], 'Im eigenen Park ankommen: 2 Super-Münzen'); assert.deepEqual(kopf(z, w, w, w).title, 'Imaginelane'); }
  assert.match(k(park(0, { flags: { 'ankunft-schritt': 4 } })).z['Als Nächstes'], /Schritt 4/);
  assert.match(k(park(0, { flags: { 'einzug-schritt': 2 } })).z['Als Nächstes'], /Rundgang/);
  const w = park(2, { flags: { 'eigentuemer-umbenannt': true }, zaehler: gefahren(3), alben: { ...album('bahnen-pass', 3), ...album('nacht-nur', 4) } }), x = k(w, { lohn: { angekommen: true, getauft: true } });
  assert.deepEqual([x.title, x.z['Als Nächstes'], x.z.Tagesbericht, x.z.Hildegard, x.z['Im Februar'], x.z.Mitgefahren, x.z.Gesammelt, x.z.Parkbuch], ['Rütherland', 'Drei Parktage schaffen, jeder endet um 23 Uhr (2 von 3).', '8.000 Gäste, 700.000 Euro, Zufriedenheit 80 von 100', '„Um acht ist Schluss. Auch für die Achterbahn.“',
    '16.000 Gäste, 1,4 Mio. Euro in 2 Parktagen', '3 von 14 Fahrgeschäften', '7 Entdeckungen in 2 Alben', 'Christian hat jemanden vorgelassen.']);
  assert.deepEqual(x.lohn.map(l => l.text), ['Drei Parktage schaffen, jeder endet um 23 Uhr (2 von 3): 3 Super-Münzen', 'Mit sieben verschiedenen Fahrgeschäften fahren (3 von 7): Rüther nach Wahl (Episch, Parkdirektor)', '60 Entdeckungen in den Alben (7 von 60): 3 Super-Münzen', 'Abgeholt: Angekommen, 2 Super-Münzen', 'Abgeholt: Umgetauft, ein Rüther (Episch, Parkdirektor)'], 'je Reihe die nächste Etappe, dann, was es schon gab');
  const fertig = Object.fromEntries(ETAPPEN.filter(e => e.id !== 'schluessel').map(e => [e.id, true]));
  assert.doesNotMatch(JSON.stringify([x, k(w, { lohn: fertig }), J.look().news, M.b.banner(z, { park: () => w }), EXT.achievements()]), /Direktion|Bilanz/); assert.match(k(w, { lohn: fertig }).z['Als Nächstes'], /^Nichts mehr/);
  at('2027-02-28T09:00'); const ende = J.zeit(M);
  assert.match(kopf(ende, w, { lohn: fertig }).zeilen[0][1], /alte Direktion/); assert.match(JSON.stringify(kopf(ende, w, { lohn: fertig }).lohn), /Bilanz zeigen: Rüther nach Wahl \(Legendär/);
  assert.match(M.b.banner(ende, { park: () => w }).line, /alte Direktion/); assert.doesNotMatch(M.b.banner(ende, { park: () => ({ ...w, einmal: { ...w.einmal, 'einzug-finale-fertig': 1 } }) }).line, /Direktion/);
  // Am 28.2. geht die Übergabe dem offenen Rundgang vor, wie in der Welt; vor der Ankunft kommt sie nicht (Paket einzug, finale.js minute)
  const naechstes = (flags, einmal) => kopf(ende, park(2, { flags, einmal }), {}).zeilen[0][1];
  assert.match(naechstes({ 'einzug-schritt': 2 }), /^Heute steht die alte Direktion am Stahltor/); assert.match(naechstes({ 'einzug-schritt': 2 }, { 'einzug-finale-fertig': 1 }), /Rundgang/);
  assert.match(naechstes({ 'ankunft-schritt': 4 }), /Schritt 4\. Danach wartet am Stahltor schon die alte Direktion, nur heute\.$/); assert.doesNotMatch(k(park(0, { flags: { 'ankunft-schritt': 4 } })).z['Als Nächstes'], /Direktion/);
  setClock(null);
});

test('Etappen: jede genau einmal, Parkdirektoren als Belohnung; im Takt, nach einem Neustart und beim Verlassen der Welt', () => {
  let save = fresh(), log = env(save); at('2027-02-20T12:00');
  J.tick(); assert.deepEqual([save.jahr?.[ID], log], [undefined, []], 'nie geflogen: der Stand bleibt unberührt');
  for (const w of MIST) { save.park = w; J.tick(); } assert.deepEqual([save.jahr?.[ID], log], [undefined, []]);
  save.park = park(); J.tick(); J.tick();
  assert.deepEqual([save.items.supercoin, save.jahr[ID].sys.lohn, log.filter(x => x === 'save').length], [2, { angekommen: true }, 1]);
  const box = save.box.length; save.park = park(0, { flags: { 'eigentuemer-umbenannt': true } });
  J.emit('welt', { rein: false, welt: 'park', alben: [] }); J.tick();
  assert.deepEqual([save.box.length, save.box.at(-1).skin, save.box.at(-1).rarity, log.filter(x => /^feed:hat den eigenen Freizeitpark umgetauft/.test(x)).length], [box + 1, 'parkdirektor', 'episch', 1]);
  save.park = park(10, { flags: { 'eigentuemer-umbenannt': true }, zaehler: gefahren(7), alben: album('bahnen-pass', 60) }); J.tick();
  save = migrate(JSON.parse(JSON.stringify(save))); log = env(save); J.tick(); J.tick();
  assert.deepEqual([Object.keys(save.jahr[ID].sys.lohn).sort(), log], [ETAPPEN.map(e => e.id).filter(e => e !== 'schluessel').sort(), []], 'nach dem Laden zahlt nichts doppelt');
  assert.deepEqual([save.items.supercoin, save.box.length, save.jahr[ID].picks.map(p => [p.rarity, p.skin])], [8, box + 2, [['episch', 'parkdirektor']]]);
  // wer gelost wurde, steht danach im Event-Screen
  const wer = save.jahr[ID].sys.lohn.getauft, name = wer[0].toUpperCase() + wer.slice(1); assert.equal(save.box.find(i => i.skin === 'parkdirektor').id, wer);
  assert.ok(eintrag(save).kopf.lohn.some(l => l.got && l.text === `Abgeholt: Umgetauft, ${name} (Episch, Parkdirektor)`), JSON.stringify(eintrag(save).kopf.lohn)); assert.deepEqual(clean({ lohn: { getauft: '<b>', angekommen: 7 } }).lohn, { angekommen: true, getauft: true });
  // wer am 28.2. über Mitternacht im Park bleibt, bekommt seinen Schlüssel beim Verlassen trotzdem
  at('2027-02-28T23:50'); J.emit('welt', { rein: true, welt: 'park', alben: [] }); save.park.einmal['einzug-finale-fertig'] = 1e9; at('2027-03-01T00:20'); assert.equal(save.jahr[ID].picks.length, 1);
  J.emit('welt', { rein: false, welt: 'park', alben: [] }); assert.deepEqual(save.jahr[ID].picks.map(p => p.rarity), ['episch', 'legendaer']);
  J.emit('welt', { rein: false, welt: 'ibiza', alben: [] }); assert.equal(save.jahr[ID].picks.length, 2);
  setClock(null);
});

test('Erfolge: zwölf, jeder an seinem Teil des Stands; ein fehlendes Paket und ein kaputter Stand geben keinen und werfen nicht', () => {
  at('2027-02-28T12:00');
  const da = (w, box = []) => { const s = fresh(); env(s); if (w !== undefined) s.park = w; s.box.push(...box); J.checkAchievements(s, 1); return Object.keys(s.achievements).filter(a => a.startsWith('m02-park')).map(a => a.slice(9)).sort(); };
  assert.equal(M.b.achievements.length, 12);
  for (const w of MIST) assert.deepEqual(da(w), []);
  assert.deepEqual(da(park()), ['hauptgewinn']);
  assert.deepEqual(da(park(1)), ['feierabend', 'hauptgewinn']);
  assert.deepEqual(da(park(8)), ['feierabend', 'hauptgewinn']); assert.deepEqual(da(park(9)), ['chefsache', 'feierabend', 'hauptgewinn'], '9 × 3 eigene Entscheidungen');
  assert.deepEqual(da(park(15, { tag: { zufriedenheit: 90, selbst: 0 } })), ['feierabend', 'hauptgewinn', 'millionen'], 'eine Zufriedenheit, die der Park von selbst erreicht, reicht nicht');
  assert.deepEqual(da(park(1, { tag: { zufriedenheit: 90, selbst: 5 } })), ['feierabend', 'hauptgewinn', 'zufrieden']); assert.deepEqual(da(park(1, { tag: { zufriedenheit: 89.4, selbst: 5 } })), ['feierabend', 'hauptgewinn']);
  assert.deepEqual(da(park(0, { zaehler: gefahren(13) })), ['hauptgewinn']);
  assert.deepEqual(da(park(0, { zaehler: { ...gefahren(14), 'bahnen-viktor-nass': 1 }, alben: { ...album('hotels-naechte', 3), ...album('nacht-nur', 12) }, flags: { 'eigentuemer-umbenannt': true }, einmal: { 'einzug-finale-fertig': 1 } })), ['bahnen', 'betten', 'getauft', 'hauptgewinn', 'nachts', 'schluessel', 'viktor']);
  assert.deepEqual(da(undefined, RUETHERS.map(r => ({ id: r.id, skin: 'parkdirektor' }))), ['aufsichtsrat']); assert.deepEqual(da(undefined, RUETHERS.slice(1).map(r => ({ id: r.id, skin: 'parkdirektor' }))), []);
  setClock(null);
});

test('Erfolge der letzten Sitzung: Wer erst nach Mitternacht abreist oder die App in der Welt schließt, bekommt sie noch; ein Besuch, der erst im März beginnt, zählt nicht', () => {
  const meine = save => Object.keys(save.achievements).filter(a => a.startsWith('m02-park')).map(a => a.slice(9)).sort(), welt = rein => J.emit('welt', { rein, welt: 'park', alben: [] });
  const abend = () => { const save = fresh(), log = env(save); at('2027-02-28T23:50'); save.park = park(0); welt(true); save.park = park(1, { flags: { 'eigentuemer-umbenannt': true }, einmal: { 'einzug-finale-fertig': 1e9 } }); at('2027-03-01T00:20'); return [save, log]; };
  const soll = ['feierabend', 'getauft', 'hauptgewinn', 'schluessel'];
  let [save, log] = abend(); const vorher = save.sats; welt(false); // js/app.js weltVerlassen
  assert.deepEqual([meine(save), Object.keys(save.jahr[ID].sys.lohn), save.jahr[ID].sys.besuch], [soll, ['angekommen', 'getauft', 'schluessel'], false]);
  assert.deepEqual([log.filter(x => x.startsWith('Erfolg: ')).length, log.includes('Erfolg: Der Schlüssel bleibt hier (+50 Sats)'), save.sats - vorher], [4, true, 200]);
  const stand = JSON.stringify(save); log.length = 0; welt(false); J.tick(); assert.deepEqual([J.checkAchievements(save, 1).filter(a => a.id.startsWith('m02')), log, JSON.stringify(save)], [[], [], stand], 'nichts doppelt'); assert.equal(EXT.achievements().some(a => a.id.startsWith('m02-park')), false, 'im Profil steht im März nichts');
  // App in der Welt geschlossen: beim nächsten Start auf der Karte, auch Tage später
  [save] = abend(); save = migrate(JSON.parse(JSON.stringify(save))); log = env(save); at('2027-03-04T09:00'); J.tick(); assert.deepEqual([meine(save), save.jahr[ID].picks.length, save.jahr[ID].sys.besuch, log.at(-1)], [soll, 1, false, 'save']); log.length = 0; J.tick(); assert.deepEqual(log, []);
  // erst im März über das Debug-Menü hinein
  save = fresh(); log = env(save); save.park = park(12, { flags: { 'eigentuemer-umbenannt': true }, einmal: { 'einzug-finale-fertig': 1 } }); at('2027-03-02T12:00'); welt(true); welt(false); J.tick(); assert.deepEqual([meine(save), save.jahr?.[ID], log], [[], undefined, []]);
  setClock(null);
});

test('Mehr als 28 Parktage: „Im Februar“ und die Rangliste zählen alle, obwohl die Simulation nur die letzten 28 behält; die Summe sinkt nie', () => {
  const save = fresh(); env(save); at('2027-02-20T12:00'); let zuletzt = 0; const L = () => save.park.pakete.sim.stand.m.leitung, zeile = () => Object.fromEntries(eintrag(save).kopf.zeilen)['Im Februar'];
  save.park = park(0);
  for (let n = 1; n <= 57; n++) { // Tage 1 bis 10 mit doppeltem Umsatz: Fallen sie aus dem Fenster, sänke die Summe
    L().tage = [...L().tage, tag(n, { zufriedenheit: n <= 10 ? 100 : 80, umsatz: n <= 10 ? 1_400_000 : 700_000 })].slice(-28);
    if (n % 9 === 0) J.tick(); const f = J.syncFields().parkumsatz; assert.ok(f > zuletzt, `Tag ${n}: ${f} nach ${zuletzt}`); zuletzt = f;
  }
  assert.deepEqual([L().tage.length, J.syncFields().parkumsatz, J.syncFields().parkzuf, zeile()], [28, 46_900_000, 84, '456.000 Gäste, 46,9 Mio. Euro in 57 Parktagen']); assert.equal(rangliste(J.apiFor(M))[0].parkumsatz, 46_900_000);
  const s = JSON.stringify(save.jahr[ID].sys.summe); J.tick(); J.syncFields(); assert.equal(JSON.stringify(save.jahr[ID].sys.summe), s, 'kein Tag zählt doppelt'); assert.deepEqual(clean(JSON.parse(JSON.stringify(save.jahr[ID].sys))), save.jahr[ID].sys);
  L().tage = [tag(1), tag(2)]; assert.match(zeile(), /in 59 Parktagen$/); J.tick(); assert.match(zeile(), /in 59 Parktagen$/, 'eine neue Simulation zählt wieder ab Tag 1');
  setClock(null);
});

test('Shop: Anteilsschein einmal; er zahlt jeden abgeschlossenen Parktag nach dem Kauf genau einmal, höchstens 28 Tage', () => {
  const save = fresh(), log = env(save); at('2027-02-05T12:00'); save.park = park(3);
  const B = J.apiFor(M), da = () => EXT.shop(save).find(i => i.id === 'm02-park-anteil');
  assert.equal(abrechnen(B, stand(save.park)), 0, 'ohne Schein kein Geld');
  assert.equal(J.buyShop(save, 'm02-park-anteil', 1).ok, true); assert.deepEqual([save.sats, da().off, J.buyShop(save, 'm02-park-anteil', 1).ok], [5001, 'Gehört dir', false]);
  J.tick(); assert.equal(save.sats, 5001, 'die drei Tage vor dem Kauf zählen nicht');
  save.park = park(5); J.tick(); J.tick(); assert.deepEqual([save.sats, save.jahr[ID].sys.verdient, log.filter(x => /Anteil am Drehkreuz: 800 Sats für 2 Parktage/.test(x)).length], [5801, 800, 1]);
  assert.match(da().note, /Bisher 800 Sats aus 2 Parktagen/); assert.match(JSON.stringify(eintrag(save).kopf.zeilen), /Anteilsschein/);
  save.park.pakete.sim.stand.m.leitung.tage = Array.from({ length: 28 }, (_, i) => tag(i + 6)); J.tick(); assert.deepEqual([save.jahr[ID].sys.bezahlt, save.sats], [28, 5801 + 26 * 400]);
  save.park.pakete.sim.stand.m.leitung.tage = [tag(90)]; J.tick(); assert.equal(save.sats, 5801 + 26 * 400, 'mehr als ein Februar zahlt er nie');
  setClock(null);
});

test('Rangliste: jeder hat seinen eigenen Park; nach Umsatz oder Zufriedenheit; der eigene kommt aus dem eigenen Stand', () => {
  const players = [{ id: 'a', nickname: 'Adolf', avatar: 'micha', me: true, t: 1, x: { parkumsatz: 1, parkzuf: 1 } }, { id: 'b', nickname: 'Mike <b>', avatar: 'viktor', me: false, t: 1, x: { parkumsatz: 5_000_000, parkzuf: 71, parkname: true } }, { id: 'c', nickname: 'Ohne', avatar: 'x', me: false, t: 1 }];
  const save = fresh(); env(save, { players }); at('2027-02-10T12:00'); const B = J.apiFor(M);
  assert.deepEqual(rangliste(B).map(p => p.wer), ['Mike <b>'], 'ohne Tagesbericht steht der eigene Park noch nicht drin');
  save.park = park(3);
  assert.deepEqual(J.syncFields(), { parkumsatz: 2_100_000, parkzuf: 80 }); save.park.flags['eigentuemer-umbenannt'] = true; assert.deepEqual(J.syncFields(), { parkumsatz: 2_100_000, parkzuf: 80, parkname: true }); save.park.flags['sim-modus'] = 'simulation'; assert.equal(J.syncFields().parksim, true); save.park.flags['sim-modus'] = 'casual'; assert.equal(J.syncFields().parksim, undefined);
  assert.deepEqual(rangliste(B).map(p => [p.wer, p.me, p.parkumsatz]), [['Mike <b>', false, 5_000_000], ['Adolf', true, 2_100_000]]);
  assert.deepEqual(rangliste(B, 'parkzuf').map(p => [p.wer, p.parkzuf]), [['Adolf', 80], ['Mike <b>', 71]]);
  assert.match(J.sections().find(s => s.monat === ID).text, /^Platz 2 von 2: 2,1 Mio\. Euro, Zufriedenheit 80\.$/);
  env(save); assert.deepEqual(rangliste(J.apiFor(M)).map(p => [p.wer, p.me]), [['Adolf', true]], 'offline steht der eigene Park allein da');
  // Zeile in der großen Rangliste des Spiels
  const zeile = x => EXT.board().map(f => f({ x })).filter(Boolean).join(); assert.equal(zeile({ parkumsatz: 5_000_000, parkzuf: 71, parkname: true }), 'Rütherland: 5 Mio. Euro, Zufriedenheit 71'); assert.equal(zeile({ parkumsatz: 5, parkzuf: 0 }), 'Imaginelane: 5 Euro, Zufriedenheit 0'); assert.deepEqual([zeile({}), zeile(undefined)], ['', '']);
  // Felder im sync: nur Zahlen in ihren Grenzen
  const x = v => cleanMsg('sync', { nickname: 'Adolf', x: v }).x; assert.deepEqual(x({ parkumsatz: 7, parkzuf: 88, parkname: true }), { parkumsatz: 7, parkzuf: 88, parkname: true });
  for (const v of [{ parkumsatz: -1 }, { parkumsatz: 1e12 }, { parkumsatz: '7' }, { parkzuf: 101 }, { parkzuf: 1.5 }, { parkname: 'Rütherland' }, { parksim: 1 }]) assert.equal(x(v), undefined, JSON.stringify(v));
  setClock(null);
});

test('Tafel der Rangliste: Zeilen, Umschalten, Namen nur als Text', () => {
  const knoten = tag => ({ tag, cls: '', kinder: [], hoerer: {}, attr: {}, set className(v) { this.cls = v; }, _t: '', get textContent() { return this._t + this.kinder.map(k => k.textContent).join('|'); }, set textContent(v) { this._t = v; this.kinder = []; }, append(...k) { this.kinder.push(...k); }, setAttribute(k, v) { this.attr[k] = v; }, addEventListener(t, f) { this.hoerer[t] = f; } });
  const suche = (n, cls) => [...(n.cls.split(' ').includes(cls) ? [n] : []), ...n.kinder.flatMap(k => suche(k, cls))];
  const save = fresh(), wo = knoten('div'); at('2027-02-10T12:00'); env(save, { players: [{ id: 'b', nickname: '<img>', avatar: '../x', me: false, t: 1, x: { parkumsatz: 5_000_000, parkzuf: 71 } }] });
  globalThis.document = { createElement: knoten };
  try {
    const S = M.b.system.screen, B = J.apiFor(M); S.mount(wo, B); S.show(B); assert.match(wo.textContent, /Dein Park steht noch nicht drin/); assert.equal(suche(wo, 'lb-row').length, 1); assert.equal(suche(wo, 'lsub')[0]._t, 'Imaginelane, Casual'); assert.deepEqual([suche(wo, 'lname')[0]._t, suche(wo, 'av')[0].src], ['<img>', 'sprites/christian.png']);
    save.park = park(3); S.show(B); assert.deepEqual(suche(wo, 'lb-row').map(r => r.cls), ['lb-row', 'lb-row me']); assert.equal(suche(wo, 'tr')[0]._t, '5 Mio. Euro');
    wo.kinder[1].kinder[1].hoerer.click(); assert.deepEqual([suche(wo, 'lb-row').map(r => r.cls), suche(wo, 'tr').map(t => t._t), wo.kinder[1].kinder.map(b => b.attr['aria-pressed'])], [['lb-row me', 'lb-row'], ['80 von 100', '71 von 100'], ['false', 'true']]);
    wo.kinder[1].kinder[0].hoerer.click(); env(save); S.show(J.apiFor(M)); assert.match(wo.textContent, /Christian führt/);
  } finally { delete globalThis.document; setClock(null); }
});

test('Deko: fest im Gelände, antippbar; Wegweiser mit echter Entfernung, das Drehkreuz zahlt einmal am Tag; Ticker nennt den letzten Parktag', () => {
  const save = fresh(), log = env(save); at('2027-02-10T12:00');
  const d = deko(null, POS); assert.ok(d.length > 2 && d.length <= 25 && new Set(d.map(x => x.id)).size === d.length, String(d.length)); assert.deepEqual(deko(null, POS), d); for (const p of [null, undefined, {}, { lat: NaN, lon: 1 }]) assert.deepEqual(deko(null, p), []);
  const tipp = was => { log.length = 0; J.decoTap({ jahr: ID, id: `m02-park-${was}-1-2`, ...POS }); return log.filter(x => x !== 'save').join(); };
  assert.match(tipp('wegweiser'), /^Zum Freizeitpark: 16\d km\. Zu Fuß 3\d Stunden\./); assert.match(tipp('ballon'), /Ballon|Zettel/); assert.equal(tipp('nix'), '');
  assert.match(tipp('drehkreuz'), /100 Sats/); assert.equal(save.sats, 10_100); assert.match(tipp('drehkreuz'), /kassiert/);
  save.park = park(2); Object.assign(save.park.pakete.sim.stand.m.leitung.heute, { fertig: false, gaeste: 4316.4, u: { eintritt: 10 } }); assert.match(tipp('drehkreuz'), /Nummer 4\.317 heute/); assert.equal(save.sats, 10_100);
  assert.equal(J.look().news.find(t => /Parktag/.test(t)), 'Imaginelane: 8.000 Gäste am letzten Parktag, Umsatz 700.000 Euro.');
  at('2027-02-11T12:00'); assert.match(tipp('drehkreuz'), /100 Sats/); setClock(null);
});

test('Spielstand und Jahresrückblick: sauber und stabil; die Karte gibt es nur für den, der im Park war, und auch noch zu Silvester', () => {
  const save = fresh(); env(save); at('2027-02-10T12:00'); const karte = () => EXT.wrapped(save).find(k => k.id === 'm02-park-bilanz');
  assert.equal(karte(), undefined);
  save.park = park(4); J.emit('welt', { rein: true, welt: 'park', alben: [] }); assert.deepEqual(save.jahr[ID].sys, { lohn: {}, abgerechnet: 0, bezahlt: 0, verdient: 0, summe: { bis: 0, tage: 0, gaeste: 0, umsatz: 0, punkte: 0, selbst: 0 }, besuch: true }); assert.equal(karte(), undefined);
  J.emit('welt', { rein: false, welt: 'park', alben: [] }); assert.deepEqual([save.jahr[ID].sys.summe, save.jahr[ID].sys.besuch], [{ bis: 4, tage: 4, gaeste: 32_000, umsatz: 2_800_000, punkte: 2_560_000, selbst: 12 }, false]); assert.deepEqual(clean(save.jahr[ID].sys), save.jahr[ID].sys);
  for (const x of MIST) assert.deepEqual(clean(x), clean(null));
  at('2027-12-29T12:00'); assert.deepEqual([karte().value, karte().unit, karte().note], [2_800_000, 'Euro', '32.000 Gäste, Zufriedenheit 80 von 100. Im Februar.']); at('2026-12-29T12:00'); assert.equal(karte(), undefined, 'Silvester 2026 weiß davon nichts');
  setClock(null);
});

test('Texte: keine Marken, keine Emojis, echte Umlaute; vor dem Fenster steht der Name nur in dieser Datei und in js/jahr/index.js', () => {
  const t = readFileSync(new URL('../../js/jahr/park.js', import.meta.url), 'utf8');
  assert.doesNotMatch(t, /\p{Extended_Pictographic}/u); assert.doesNotMatch(t.replace(/\/\/[^\n]*/g, ''), /M&M|\bfuer\b|Ruether[^s]|Strasse/);
});
