// Park-App: Seiten, Zeitfenster, Einlass, Chat. Mit laufender Simulation, ohne sie und bei einer stehenden Bahn
import test from 'node:test';
import assert from 'node:assert/strict';
import { los } from './parkapp-hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import { setSimulation, park, stoerfaelle } from '../../js/park/simwelt.js';
import { BAHNEN, LOKALE, clean, bahnLage, uhr, sim, parkzeiten, FENSTER } from '../../js/park/parkapp/daten.js';
import { NAMEN, zeichen, code } from '../../js/park/parkapp/zeichen.js';
import { heute, takt as chatTakt, VORRAT } from '../../js/park/parkapp/chat.js';

const SEITEN = ['start', 'zeiten', 'bahn', 'tickets', 'essen', 'lokal', 'tisch', 'schatz', 'fotos', 'foto', 'chat', 'zettel'];
test('Jede Seite zeichnet sich, mit Simulation, ohne sie und nachts', () => {
  for (const [name, mit, zeit] of [['mit', 1, '11:00'], ['ohne', 0, '11:00'], ['nachts', 1, '03:00'], ['früh', 1, '06:00']]) {
    if (!mit) setSimulation(null);
    const T = los({ zeit });
    for (const s of SEITEN) { const h = T.app(s); assert.equal(T.welt.blatt.seite, s, `${name}: ${s}`); assert.match(h, /pw-parkapp-kopf/); }
    for (const b of BAHNEN) T.app('bahn', { bahn: b.id }); for (const l of LOKALE) T.app('lokal', { lokal: l.id });
    if (!mit) setSimulation();
  }
  for (const n of NAMEN) assert.match(zeichen(n), /<svg/); assert.match(code('x'), /<rect/);
});
test('Live-Wartezeiten: 14 Bahnen, Zahlen aus der Simulation, sortierbar', () => {
  const T = los({ zeit: '13:00' }); T.app('zeiten'); const z = T.welt.blatt.zeilen;
  assert.equal(z.length, 14); assert.ok(z.filter(q => q.offen && q.min != null).length >= 8, JSON.stringify(z.map(q => [q.id, q.offen, q.min])));
  T.tu('nach', 'kurz'); const s = T.welt.blatt.zeilen.filter(q => q.offen && q.min != null).map(q => q.min); assert.deepEqual(s, [...s].sort((a, b) => a - b)); T.bild();
  T.tu('bahn', 'inka'); assert.equal(T.welt.blatt.titel, 'Die Rache der Inka'); assert.ok(T.welt.blatt.slots.length); assert.equal(T.welt.blatt.min, z.find(q => q.id === 'inka').min, 'dieselbe Zahl wie in der Liste'); T.bild();
});
test('Zeitfenster: buchen, Nachricht zehn Minuten vorher, goldene Spur, am App-Einlass einlösen', () => {
  const T = los(); T.app('bahn', { bahn: 'inka' }); const um = T.welt.blatt.slots[1].um; T.tu('fenster', um);
  assert.equal(T.st().fenster.length, 1); assert.equal(T.welt.blatt.fenster.um, uhr(um)); assert.match(T.bild(), /Euer Zeitfenster/);
  T.welt.zu(); assert.equal(T.welt.stand.flags['ziel-ort'], undefined);
  T.vor(um - 11 - T.welt.lage.min); assert.ok(!T.e.gesagt.some(t => /euer Zeitfenster beginnt/.test(t))); T.vor(2);
  assert.ok(T.e.gesagt.some(t => /Inka, euer Zeitfenster beginnt um/.test(t)), T.e.gesagt.join(' | ')); assert.equal(T.welt.stand.flags['ziel-ort'], 'park-inka-station.eingang');
  T.hin('park-inka-station.eingang'); let b = T.rede('parkapp-einlass-inka'); assert.match(b.text, /um .* Uhr dran/, 'zu früh');
  T.vor(um + 2 - T.welt.lage.min); b = T.rede('parkapp-einlass-inka'); assert.match(b.text, /alles grün/); T.sag('Durchgehen'); assert.match(T.welt.blatt.text, /Welche Reihe/, 'derselbe Platz wie vorn in der Schlange'); assert.equal(T.st().fenster.length, 1, 'eingelöst wird erst im Sitz');
  T.sag('Erste Reihe'); T.welt.weiter?.();
  assert.equal(T.st().fenster.length, 0); assert.equal(T.welt.stand.zaehler['parkapp-eingeloest'], 1); assert.equal(T.welt.akt?.id, 'bahnen-inka-fahrt', 'die Fahrt läuft');
});
test('Zeitfenster gilt auch beim Personal der Station, und Viktor steigt damit nicht heimlich ins Boot', () => {
  const T = los(), w = () => T.welt.blatt.wahl.map(o => o.text); T.st().fenster = [{ nr: 1, bahn: 'grotte', um: Math.floor(T.welt.lage.min), ruf: true, zu: 0 }]; T.rede('bahnen-grotte-personal'); assert.match(T.welt.blatt.text, /Zeitfenster aus der App ist offen/); assert.ok(!w().includes('Als Eigentümer nach vorn gehen'));
  T.sag('An der Schlange vorbei, mit der App'); assert.ok(w().some(t => /Einsteigen|einsteigen/.test(t)), w().join(' | ')); T.sag(w().find(t => /insteigen/.test(t))); assert.equal(T.st().fenster.length, 0); assert.equal(T.welt.akt?.id, 'bahnen-grotte-fahrt');
  const V = los({ team: ['viktor', 'christian'] }); V.st().fenster = [{ nr: 1, bahn: 'rafting', um: Math.floor(V.welt.lage.min), ruf: true, zu: 0 }]; V.rede('parkapp-einlass-rafting'); if (V.welt.blatt.wahl.some(o => o.text === 'Durchgehen')) { V.sag('Durchgehen'); assert.ok(V.welt.blatt.wahl.some(o => /Viktor/.test(o.text)), V.welt.blatt.wahl.map(o => o.text).join(' | ')); }
});
test('Zeitfenster: höchstens drei, abgeben, verfallen; steht die Bahn, rückt es mit und wird nach 20 Minuten neu vergeben', () => {
  const T = los(); for (const [i, id] of ['dive', 'mlc', 'turm', 'inka'].entries()) { T.app('bahn', { bahn: id }); const p = T.welt.blatt.slots; if (i < 3) T.tu('fenster', p[5].um); else { assert.equal(T.welt.blatt.voll, true); T.tu('fenster', p[5]?.um ?? 800); } }
  assert.equal(T.st().fenster.length, 3); T.app('bahn', { bahn: 'turm' }); T.tu('storno', `f${T.st().fenster.find(f => f.bahn === 'turm').nr}`); assert.equal(T.st().fenster.length, 2);
  const T2 = los(); T2.app('bahn', { bahn: 'eis' }); const um = T2.welt.blatt.slots[0].um; T2.tu('fenster', um); T2.welt.zu(); T2.vor(um + 17 - T2.welt.lage.min);
  assert.equal(T2.st().fenster.length, 0); assert.ok(T2.e.gesagt.some(t => /verfallen/.test(t))); assert.ok(T2.st().chat.length);
});
test('Stehende Bahn: der Einlass sagt es, das Fenster wandert zu einer anderen', () => {
  const T = los(), k = () => T.welt.kontext(); T.app('bahn', { bahn: 'inka' }); const um = T.welt.blatt.slots[0].um; T.tu('fenster', um); T.welt.zu(); T.vor(um - 9 - T.welt.lage.min);
  const b = BAHNEN.find(q => q.id === 'inka'); assert.ok(bahnLage(k(), b).offen);
  T.welt.stand.eigen = { ...T.welt.stand.eigen, 'bahnen-stopp-inka': { tag: T.welt.lage.tag, von: Math.floor(T.welt.lage.min), bis: Math.floor(T.welt.lage.min) + 40 } }; /* das Ereignis der Bahn selbst (Paket bahnen) */ T.vor(1);
  assert.equal(bahnLage(k(), b).offen, false); assert.ok(T.e.gesagt.some(t => /rückt mit/.test(t))); assert.equal(T.st().fenster[0].bahn, 'inka'); for (let i = 0; i < 24; i++) T.vor(1);
  assert.equal(T.st().fenster.length, 1); assert.notEqual(T.st().fenster[0].bahn, 'inka'); assert.ok(T.e.gesagt.some(t => /steht noch immer. Ihr habt jetzt/.test(t)));
});
test('Steht die Bahn kurz vor Parkschluss: Kein Fenster reicht über den Schluss hinaus, sonst geht es zurück und die App sagt es', () => {
  const T = los({ zeit: '19:25' }), k = () => T.welt.kontext(), [, zu] = parkzeiten(k()); T.app('bahn', { bahn: 'mlc' }); T.tu('fenster', T.welt.blatt.slots.at(-1).um); T.welt.zu(); assert.equal(T.st().fenster.length, 1);
  assert.ok(park(k()).befehl('bahnen', { art: 'schliessen', bahn: 'Volldampf' }).ok);
  for (let i = 0; i < 60; i++) { T.vor(1); for (const f of T.st().fenster) assert.ok(f.um + FENSTER <= zu, `${uhr(T.welt.lage.min)}: ${f.bahn} um ${uhr(f.um)}, Schluss ist ${uhr(zu)}`); }
  assert.equal(T.st().fenster.length, 0); assert.ok(T.e.gesagt.some(t => /„Volldampf“ fährt heute wohl nicht mehr.*zurückgegeben/.test(t)), T.e.gesagt.slice(-6).join(' | ')); assert.equal(T.welt.stand.zaehler['parkapp-verpasst'], undefined, 'das ist nicht verpasst');
});
test('Mitrücken und Neuvergabe legen nie zwei Zeitfenster auf dieselbe Zeit', () => {
  const T = los({ zeit: '12:00' }); T.app('bahn', { bahn: 'mlc' }); T.tu('fenster', T.welt.blatt.slots[0].um); T.welt.zu(); const um = T.st().fenster[0].um;
  for (const [i, bahn] of ['turm', 'inka'].entries()) T.st().fenster.push({ nr: 90 + i, bahn, um: um + 20 + i * 10, ruf: false, zu: 0 }); // genau dort, wo Mitrücken und Neuvergabe landen
  assert.ok(park(T.welt.kontext()).befehl('bahnen', { art: 'schliessen', bahn: 'Volldampf' }).ok);
  let neu = false; while (T.welt.lage.min < um + 24) { T.vor(1); const l = T.st().fenster.map(f => f.um); assert.equal(new Set(l).size, l.length, `${uhr(T.welt.lage.min)}: ${T.st().fenster.map(f => `${f.bahn} ${uhr(f.um)}`).join(', ')}`); neu ||= T.e.gesagt.some(t => /steht noch immer. Ihr habt jetzt/.test(t)); }
  assert.ok(neu, 'es wurde neu vergeben');
});
test('Tickets: Die App nennt, was die Kasse noch hat; ist es weg oder der Park zu, bucht man für morgen, und morgen gilt es', () => {
  const T = los({ zeit: '10:15' }), Q = art => sim(T.welt.kontext(), 'leitung').kontingent[art]; let h = T.app('tickets'); assert.match(h, /Kinder von 3 bis 11, darunter frei<\/td><td>42/); assert.ok(Q('premium').verkauft > 0 && Q('premium').verkauft < 200);
  assert.equal(T.welt.blatt.premium.frei, Q('premium').plaetze - Q('premium').verkauft); assert.match(h, new RegExp(`Heute noch ${T.welt.blatt.premium.frei} frei`)); T.tu('kaufe', 'premium'); assert.equal(T.st().karte.art, 'premium'); assert.equal(T.welt.blatt.premium.frei, Q('premium').plaetze - Q('premium').verkauft - 1, 'die eigene zählt mit'); assert.doesNotMatch(T.bild(), /Mitternacht/);
  for (const [zeit, satz] of [['12:30', /Für heute ausverkauft/], ['21:00', /Für heute (ausverkauft|ist Schluss)/]]) {
    const T2 = los({ zeit }); h = T2.app('tickets'); assert.match(h, satz); assert.doesNotMatch(h, />Buchen</); assert.match(h, />Für morgen</); T2.tu('kaufe', 'vip'); const zettel = () => T2.kueche()?.posten.length ?? 0; assert.deepEqual([T2.st().karte, T2.st().vor, zettel()], [null, '', 0], 'wer „heute“ antippt, bekommt nicht ungefragt „morgen“'); T2.tu('kaufe', 'vip:morgen'); assert.equal(T2.st().karte, null); assert.equal(T2.st().vor, 'vip'); assert.equal(zettel(), 1); assert.match(T2.bild(), /ab morgen/);
    T2.tu('kaufe', 'premium:morgen'); T2.tu('kaufe', 'vip:morgen'); assert.equal(zettel(), 1, 'nichts doppelt'); assert.equal(clean(JSON.parse(JSON.stringify(T2.st()))).vor, 'vip'); T2.welt.zu();
    if (zeit === '21:00') { const tag = T2.welt.lage.tag; for (let i = 0; i < 60 && T2.welt.lage.tag === tag; i++) T2.vor(20); T2.vor(1); assert.deepEqual([T2.st().karte?.art, T2.st().karte?.tag, T2.st().vor], ['vip', T2.welt.lage.tag, '']); T2.app('tickets'); assert.match(T2.bild(), /gilt heute/); }
  }
});
test('Plan: Neben jedem Haus steht, wie lange es offen hat, wann es aufmacht oder dass es zu ist', () => {
  const zeit = (T, ort) => T.welt.blatt.orte.find(o => o.ort === `park.${ort}`).zeit, plan = z => { const T = los({ zeit: z }); T.welt.plan(); return T; };
  let T = plan('12:30'); assert.deepEqual(['schornstein-lounge', 'kesselhaus', 'dschungelcamp', 'kapitaenskajuete', 'mechanikerladen', 'wc-ma'].map(o => zeit(T, o)), ['zu', 'bis 22:00', 'bis 14:30', 'ab 17:00', 'bis 20:00', 'offen']);
  let n = 0; T = plan('23:40'); for (const l of LOKALE) { if (l.ort.includes('.')) continue; /* nur ein Raum im Haus: Das Hafenhotel bleibt offen, wenn seine Bar schließt */ const o = T.welt.blatt.orte.find(q => q.ort === `park.${l.ort.split('.')[0].slice(5)}`); if (o && ['haus', 'essen', 'bar'].includes(o.art)) { assert.equal(o.zeit, 'zu', l.id); n++; } } assert.ok(n > 9, `${n} Lokale`); assert.equal(zeit(T, 'schiffskammer'), 'zu'); assert.equal(zeit(T, 'hafenhotel'), 'offen');
  T = plan('07:00'); assert.equal(zeit(T, 'schornstein-lounge'), 'bis 11:00'); assert.equal(zeit(T, 'mechanikerladen'), 'ab 09:00');
});
test('Störfälle der Simulation: jede Seite steht, der Parkfunk meldet jeden einmal im Chat, die geschlossene Bahn nennt ihren Grund', () => {
  for (const ablauf of ['kind', 'bahn', 'medizin', 'gewitter', 'strom', 'rohrbruch', 'kaelte', 'gasse', 'raeumung']) {
    const T = los({ zeit: '13:00' }), k = () => T.welt.kontext(); assert.ok(park(k()).befehl('sicherheit', { art: 'ausloesen', ablauf }).ok, ablauf); for (let i = 0; i < 4; i++) T.vor(1);
    assert.ok(stoerfaelle(k()).length, ablauf); const funk = () => T.st().chat.filter(c => c.wer === 'park').length; assert.ok(funk() >= 1, `${ablauf}: kein Funk`); const n = funk(), l = stoerfaelle(k()).length; T.vor(1); assert.ok(funk() - n <= Math.max(0, stoerfaelle(k()).length - l), `${ablauf}: doppelt gemeldet`);
    for (const s of SEITEN) T.app(s); T.app('bahn', { bahn: 'mlc' }); T.app('lokal', { lokal: 'kesselhaus' });
  }
  const T = los({ zeit: '13:00' }); T.app('bahn', { bahn: 'mlc' }); T.tu('fenster', T.welt.blatt.slots[0].um); assert.ok(park(T.welt.kontext()).befehl('bahnen', { art: 'schliessen', bahn: 'Volldampf' }).ok); for (let i = 0; i < 40; i++) T.vor(1);
  assert.match(T.app('bahn', { bahn: 'mlc' }), /pw-parkapp-voll/); assert.ok(T.e.gesagt.some(t => /„Volldampf“ steht gerade/.test(t))); assert.ok(!T.st().fenster.some(f => f.bahn === 'mlc')); assert.match(T.rede('parkapp-einlass-mlc').text, /App/);
});
test('Familienchat: Fragen des Tages kommen, sind für beide gleich, Antworten wirken, ungelesen zählt', () => {
  assert.deepEqual(heute(17), heute(17)); assert.notDeepEqual(heute(17).map(x => x.q.id), heute(18).map(x => x.q.id));
  for (const q of VORRAT) for (const o of q.wahl) { assert.ok(o.dann[0] && o.dann[1]); K.pruefeWirkung?.(o.wirkung); }
  const T = los({ zeit: '09:00' }); T.vor(1); for (let i = 0; i < 600 && T.st().chat.filter(c => c.wahl).length < 3; i++) T.vor(1);
  assert.ok(T.st().neu > 0); const f = T.st().chat.findLast(c => c.wahl); T.app('chat'); assert.equal(T.st().neu, 0, 'gelesen');
  const vor = T.st().chat.length; T.tu('antwort', `${f.nr}:0`); assert.equal(T.st().chat.length, vor + 2); assert.equal(T.st().chat.at(-2).wer, 'ich'); T.tu('antwort', `${f.nr}:0`); assert.equal(T.st().chat.length, vor + 2, 'zweimal antworten geht nicht'); T.bild();
});
test('Chat: Hildegards Morgengruß stimmt vor und nach dem Aufmachen, und nichts kommt, wenn es nicht mehr stimmt', () => {
  const q = VORRAT.find(x => x.id === 'aufstehen'), T = los({ zeit: '08:40' }), text = zeit => { T.welt.stelle({ zeit }); return q.text(T.welt.kontext()); };
  assert.match(text('08:45'), /noch zu/); assert.doesNotMatch(text('09:01'), /noch zu/); assert.doesNotMatch(text('10:30'), /noch zu/); let davor = 0, danach = 0; for (let tag = 1; tag < 400; tag++) for (const x of heute(tag)) if (x.q === q) { if (x.um < 540) davor++; else danach++; } assert.ok(davor && danach, 'beide Fassungen kommen vor');
  for (const q of VORRAT.filter(x => !x.wenn)) { const tag = Array.from({ length: 400 }, (_, i) => i).find(t => heute(t).some(x => x.q === q && x.um + 60 > q.bis)); if (tag == null) continue; const T = los({ zeit: uhr(q.bis) }), k = T.welt.kontext(), n = T.st().chat.length; k.l = { ...k.l, tag, min: q.bis }; for (const x of heute(tag)) if (x.q !== q) k.s.einmal[`parkapp-chat-${x.q.id}`] = tag; chatTakt(k); assert.ok(!T.st().chat.slice(n).some(c => c.wahl === q.id), `${q.id} kommt noch um ${uhr(q.bis)}`); }
});
test('Alle Antworten im Chat wirken, auch die mit Essen', () => {
  for (const q of VORRAT) for (const [i] of q.wahl.entries()) { const T = los({ zeit: '11:40' }); T.st().chat.push({ nr: 900, wer: q.wer, text: 'x', tag: T.welt.lage.tag, min: 700, foto: 0, wahl: q.id }); T.app('chat'); T.tu('antwort', `900:${i}`); assert.equal(T.st().chat.at(-1).text, q.wahl[i].dann[1], q.id); if (q.id === 'essen' && i === 1) { assert.equal(T.kueche().best.length, 1, 'Hildegard hat bestellt'); assert.equal(T.kueche().posten.length, 0, 'auf ihre Kosten'); } }
});
test('Stand: Unsinn wird geputzt, Gutes bleibt', () => {
  assert.deepEqual(clean(undefined), clean({})); const T = los(); T.app('bahn', { bahn: 'inka' }); T.tu('fenster', T.welt.blatt.slots[2].um); const s = JSON.parse(JSON.stringify(T.st()));
  assert.deepEqual(clean(s), s); assert.deepEqual(clean(clean(s)), clean(s));
  const m = clean({ fenster: [{ bahn: 'nix' }, 5, null], karte: { art: 'gold' }, chat: [{ wer: 'fremd', text: '<b>' }], neu: -4, flug: { karte: 3 } }); assert.deepEqual(m, clean({}));
});
