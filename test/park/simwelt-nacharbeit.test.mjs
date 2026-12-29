// Park-Welt, Brücke zur Simulation: die Befunde der Prüfung (28.12.2026), jeder mit dem Fall, an dem er aufgefallen ist. Grundlagen: simwelt.test.mjs, simwelt-ansicht.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { REG } from '../../js/ibiza/kern.js';
import { PARK } from '../../js/park/daten.gen.js';
import { simulation } from '../../js/park/sim/index.js';
import { ARTEN } from '../../js/park/sim/sicherheit/ablaeufe.js';
import { park, offen, schlange, parkuhr, vorfaelle, setSimulation } from '../../js/park/simwelt.js';
import * as probe from './probe/modul.mjs';
import { setzeZusammen } from './probe/verbund.mjs';

const um = zeit => { const T = testWelt({ wetter: 'schoen' }); T.view(undefined, undefined, undefined, 3); T.welt.stelle({ zeit }); T.vor(1); const k = () => T.welt.kontext(); return { T, k, S: () => park(k()), weiter: n => { for (let i = 0; i < n; i++) T.vor(1); }, grund: wo => offen(k(), wo).grund }; };
/** Verbund ohne Welt: himmel(minute) sagt, wie weit der Blitz ist (null: keiner). jede(minute, S) nach jedem Takt. */
const tag = ({ modus = 'casual', himmel = () => null, von = 0, bis = 1440, stand = null, jede = () => {} }) => {
  let m = von; const ev = [], S = simulation({ PARK, seed: 2027, modus, stand, lies: w => (w === 'wetter' ? { sorte: himmel(m) === null ? 'sonne' : 'gewitter', gewitterKm: himmel(m) } : null), melde: e => ev.push(e) });
  for (; m < bis; m++) { S.tick({ tag: 1, minute: m, dt: 1 }); jede(m, S, ev); } return { S, ev };
};
const morgen = Object.fromEntries(['casual', 'simulation'].map(modus => [modus, JSON.stringify(tag({ modus, bis: 720 }).S.speichern())])); // 12 Uhr, der Park ist offen
const bahnen = S => Object.values(S.lies('bahnen').fahrgeschaefte), ablauf = (S, art) => S.lies('sicherheit').ablaeufe.find(a => a.art === art);

for (const modus of ['casual', 'simulation']) test(`Gewitter in ${modus}: Die Zentrale wartet, solange es in der Welt blitzt, und gibt frei, wenn 30 Minuten Ruhe ist; blitzt es dann wieder, schließt sie wieder`, () => {
  // Zwei Zellen: 12:00 bis 14:20 (länger, als der Ablauf früher dauerte), dann vom Beginn der Leerfahrten an noch einmal 20 Minuten
  let zweite = null, letzter = null, frueher = null; const schritte = [];
  const himmel = m => (m < 860 || (zweite !== null && m >= zweite && m < zweite + 20) ? 3 : null);
  const { S, ev } = tag({ modus, himmel, von: 720, stand: JSON.parse(morgen[modus]), jede(m, S) {
    if (m === 720) assert.ok(S.befehl('sicherheit', { art: 'ausloesen', ablauf: 'gewitter' }).ok);
    const a = ablauf(S, 'gewitter'), faehrt = bahnen(S).filter(f => f.aussen && f.status === 'offen').map(f => f.name); if (himmel(m) !== null) letzter = m;
    if (a && schritte.at(-1) !== a.schritt) schritte.push(a.schritt);
    if (a?.schritt === 'anlauf' && zweite === null) zweite = m + 2;
    if (m - letzter < 30 && m > 720) { assert.deepEqual(faehrt, [], `${m}: im Freien fährt nichts`); if (letzter === m) assert.ok(a, `${m}: Der Ablauf läuft, solange es blitzt`); if (a) assert.ok(!['freigabe', 'anlauf', 'abschluss'].includes(a.schritt), `${m}: ${a.schritt}, der letzte Blitz war um ${letzter}`); }
    if (a?.schritt === 'abwarten' && letzter === m) assert.match(a.text, /Blitze in 3 km. Freigabe erst nach 30 Minuten ohne Blitz\./);
    if (a?.schritt === 'abwarten' && letzter < m) { assert.match(a.text, /Letzter Blitz im Umkreis um/); assert.ok(a.bis - m <= 31); }
    if (!a && frueher === null && zweite !== null) frueher = m;
  } });
  assert.deepEqual(schritte.slice(-9), ['abwarten', 'freigabe', 'anlauf', 'raeumen', 'leiten', 'abwarten', 'freigabe', 'anlauf', 'abschluss'], schritte.join(' ')); assert.ok(frueher >= zweite + 50, `fertig um ${frueher}, die zweite Zelle zog um ${zweite + 20} ab`);
  // Danach laufen die Außenbahnen am selben Tag wieder, auch wenn der Parkleiter entscheidet
  assert.ok(ev.some(e => e.modul === 'bahnen' && e.art === 'bahnen-offen' && e.minute > zweite + 50 && /Leuchtturm/.test(e.text)), 'der Leuchtturm fährt wieder'); assert.deepEqual(S.pruefe(), []);
});

test('Gewitter als Übung aus dem Leitstand, ohne Blitz in der Welt: Der Ablauf geht nach seiner eigenen Vorhersage zu Ende', () => {
  let ende = null; tag({ von: 720, bis: 900, stand: JSON.parse(morgen.casual), jede(m, S) { if (m === 720) S.befehl('sicherheit', { art: 'ausloesen', ablauf: 'gewitter' }); else if (!ablauf(S, 'gewitter')) ende ??= m; } });
  assert.ok(ende > 760 && ende < 850, `zu Ende um ${ende}`);
});

test('Räumung: Auf der ersten Tafel steht, was los ist und was zu tun ist; die 14 Bahnen stehen im Protokoll', () => {
  const { T, k, S, weiter } = um('12:00'); weiter(30); T.e.gesagt.length = 0; assert.ok(S().befehl('sicherheit', { art: 'ausloesen', ablauf: 'raeumung', echt: true }).ok); weiter(12);
  const tafeln = T.e.gesagt.filter(t => /Rot:|Ausgang|Räumung|werden über Steg|Bahnen/.test(t)); assert.equal(tafeln.length, 1, tafeln.join('\n'));
  const [alarm, wohin, ...rest] = tafeln[0].split(' · '); assert.match(alarm, /^Rot: Notfall, .*Evakuierung startet\. Grund: \S.*[^.]\.$/); assert.match(wohin, /Bitte gehen Sie zum nächsten Ausgang/); assert.deepEqual(rest, []); assert.ok(tafeln[0].length < 260, `${tafeln[0].length} Zeichen`);
  assert.equal(vorfaelle(k()).filter(e => e.art === 'bahnen-evakuierung').length, bahnen(S()).length);
});

test('Durchsagen: Was am wichtigsten ist, kommt zuerst und wartet nicht hinter anderen; mehr als drei Tafeln auf einmal gibt es nicht', () => {
  setSimulation(ctx => setzeZusammen(ctx, { probe }));
  try {
    const T = testWelt({ wetter: 'schoen' }); T.view(undefined, undefined, undefined, 3); T.welt.stelle({ zeit: '10:00' }); T.vor(1); const k = T.welt.kontext(), { tag: t, minute } = parkuhr0(T);
    for (let i = 0; i < 14; i++) park(k).befehl('probe', { art: 'melden', tag: t, minute, schwere: 3, text: `Bahn ${i} wird leer.` }); park(k).befehl('probe', { art: 'melden', tag: t, minute, schwere: 4, text: 'Alle raus.' });
    const k2 = T.welt.kontext(); k2.l = { ...k2.l, min: k2.l.min + 1, ms: k2.l.ms + 5000 }; REG.pakete.get('sim').on.minute(k2);
    assert.deepEqual(k2.meld.map(m => [m.text, !!m.vorn]), [['Alle raus.', true], ...Array.from({ length: 8 }, (_, i) => [`Bahn ${i} wird leer.`, false])]); assert.equal(vorfaelle(k2).length, 15, 'im Protokoll steht alles');
  } finally { setSimulation(); }
});
const parkuhr0 = T => { const z = T.e.save.pakete.sim; return { tag: Math.floor(z.bis / 1440) + 1, minute: z.bis % 1440 }; };

test('offen: Mittagspause, Öffnungszeiten in zwei Teilen, das Stahltor nach dem Einlass', () => {
  const A = um('08:41'), ZEIT = { offen: false, grund: 'Eingelassen wird von 09:00 bis 19:00 Uhr.' };
  assert.deepEqual(offen(A.k(), 'park.tor'), ZEIT); assert.equal(A.grund('park.dschungelcamp'), 'Geöffnet von 11:30 bis 14:30 und von 17:00 bis 20:00 Uhr.'); assert.equal(A.grund('bahnen-mlc'), 'Geöffnet von 09:00 bis 20:00 Uhr.');
  const Z = um('08:41'); assert.ok(Z.S().befehl('bahnen', { bahn: 'Volldampf', art: 'schliessen' }).ok); Z.weiter(1); assert.equal(Z.grund('bahnen-mlc'), 'Der Parkleiter hat hier zugemacht.', 'auch vor der Öffnung: Um 9 Uhr geht es dort nicht los');
  A.weiter(60); assert.deepEqual(offen(A.k(), 'park.tor'), { offen: true, grund: '' });
  assert.ok(A.S().befehl('gaeste', { art: 'einlass', offen: false }).ok); A.weiter(1); assert.deepEqual(offen(A.k(), 'park.tor'), { offen: false, grund: 'Der Einlass ist gestoppt.' }); A.S().befehl('gaeste', { art: 'einlass', offen: true });
  assert.ok(A.S().befehl('sicherheit', { art: 'tor', tor: 0, zu: true }).ok); A.weiter(1); assert.deepEqual(offen(A.k(), 'park.tor'), { offen: false, grund: 'Das Tor ist zu.' });
  const B = um('14:20'); B.weiter(8); assert.equal(offen(B.k(), 'park.dschungelcamp').offen, true); for (let i = 0; i < 40; i++) { B.weiter(1); const o = offen(B.k(), 'park.dschungelcamp'); if (!o.offen) assert.equal(o.grund, 'Pause bis 17:00 Uhr.', parkuhr(B.k()).zeit); } assert.equal(offen(B.k(), 'park.dschungelcamp').offen, false);
  const C = um('21:00'); assert.deepEqual(offen(C.k(), 'park.tor'), ZEIT); assert.equal(C.grund('park.dschungelcamp'), 'Geöffnet von 11:30 bis 14:30 und von 17:00 bis 20:00 Uhr.');
  const voll = um('12:00'); voll.S().befehl('gaeste', { art: 'gaeste', wert: 10000 }); for (let i = 0; i < 40 && offen(voll.k(), 'park.tor').offen; i++) voll.weiter(1); assert.match(voll.grund('park.tor'), /^Der Park ist voll\./);
});

test('offen: Während der Räumung und danach heißt es überall Räumung, bis der Park wieder öffnet', () => {
  const { k, S, weiter, grund } = um('12:00'), WO = ['park.tor', 'park-kesselhaus', 'park.dschungelcamp', 'park-mechanikerladen', 'bahnen-dive', 'bahnen-turm'], phasen = [];
  assert.ok(S().befehl('sicherheit', { art: 'raeumung' }).ok); weiter(1);
  for (let i = 0; i < 90; i++) { const R = S().lies('gaeste').raeumung; if (!R) break; const satz = R.laeuft ? 'Der Park wird geräumt.' : 'Der Park ist geräumt. Die Feuerwehr gibt ihn wieder frei.'; for (const wo of WO) assert.equal(grund(wo), satz, `${wo} ${parkuhr(k()).zeit}`); if (phasen.at(-1) !== R.laeuft) phasen.push(R.laeuft); weiter(1); }
  assert.deepEqual(phasen, [true, false]); assert.equal(S().lies('gaeste').raeumung, null); for (let i = 0; i < 60 && WO.some(wo => !offen(k(), wo).offen); i++) weiter(1); for (const wo of WO) assert.deepEqual(offen(k(), wo), { offen: true, grund: '' }, wo);
});

const SATZ = /^[A-ZÄÖÜ][^.!?]* [^.!?]* [^.!?]*[.!?]( [A-ZÄÖÜ][^.!?]* [^.!?]*[.!?])*$/; // mindestens drei Wörter, Punkt am Ende
test('offen: Jedes Fahrgeschäft sagt in Sätzen, warum es steht, in allen neun Störfällen und bei jedem Handgriff des Parkleiters', () => {
  const gruende = new Map(), merke = (A, was) => { for (const f of bahnen(A.S())) { const o = offen(A.k(), f.name); assert.equal(o.offen, f.status === 'offen'); if (!o.offen) gruende.set(o.grund, `${was}: ${f.name} ${f.status} „${f.grund}“`); else assert.equal(o.grund, ''); } };
  for (const art of ARTEN) { const A = um('12:00'); A.S().befehl('sicherheit', { art: 'ausloesen', ablauf: art, ...(art === 'raeumung' && { echt: true }) }); for (let i = 0; i < 70; i++) { A.weiter(1); merke(A, art); } }
  const H = um('12:00'); for (const [bahn, b] of [['Volldampf', { art: 'schliessen' }], ['Durch das Eis', { art: 'notstopp' }], ['Sturmbucht', { art: 'fernstopp' }], ['Hafenrundfahrt', { art: 'wartung', sofort: true }]]) assert.ok(H.S().befehl('bahnen', { bahn, ...b }).ok, bahn);
  H.weiter(1); merke(H, 'von Hand'); assert.deepEqual(['bahnen-mlc', 'bahnen-eis', 'bahnen-rafting', 'bahnen-rundfahrt'].map(H.grund), ['Der Parkleiter hat hier zugemacht.', 'Jemand hat den Notstopp gedrückt. Die Technik sieht nach.', 'Die Zentrale hat hier angehalten und sieht nach.', 'Die Technik macht hier gerade Wartung.']);
  for (const [g, wo] of gruende) assert.match(g, SATZ, wo); assert.ok(gruende.size >= 9, [...gruende.keys()].join(' | ')); for (const wort of ['Strom', 'Räumung|geräumt', 'Wasser', 'kaputt']) assert.ok([...gruende.keys()].some(g => new RegExp(wort).test(g)), `${wort}: ${[...gruende.keys()].join(' | ')}`);
});

test('offen: Fehlt das Personal, steht da, dass niemand da ist', () => {
  const { S, k, weiter } = um('15:00'); let da = null;
  for (let i = 0; i < 2820 && !da; i++) { weiter(1); da = Object.values(S().lies('betrieb').betriebe).find(b => !b.ohneStrom && !b.vonHand && offen(k(), b.name)?.grund === 'Gerade ist niemand da.'); }
  assert.ok(da, 'an zwei ganzen Tagen fehlt einmal jemand'); const { minute } = parkuhr(k()), st = Object.values(S().lies('betrieb').stationen).find(s => s.name === da.name);
  assert.ok(da.zeiten.some(q => minute >= +q.slice(0, 2) * 60 + +q.slice(3, 5) && minute < +q.slice(-5, -3) * 60 + +q.slice(-2)), 'innerhalb seiner Öffnungszeit'); assert.equal(st.ist, 0, JSON.stringify(st));
});

test('Orte, die heißen wie ihr Fahrgeschäft, antworten wie das Fahrgeschäft', () => {
  const { k, S, weiter } = um('13:00'); assert.ok(S().befehl('bahnen', { art: 'schliessen', bahn: 'Hafenrundfahrt' }).ok); weiter(2);
  for (const [ort, bahn] of [['park.hafenrundfahrt', 'bahnen-rundfahrt'], ['park.kontorhaus', 'bahnen-rundfahrt'], ['park.sturmbucht', 'bahnen-rafting'], ['park.rafting-station', 'bahnen-rafting'], ['park.leuchtturm', 'bahnen-turm'], ['park.inka-station', 'bahnen-inka']]) { assert.ok(schlange(k(), bahn), bahn); assert.deepEqual([ort, schlange(k(), ort), offen(k(), ort)], [ort, schlange(k(), bahn), offen(k(), bahn)]); }
  assert.equal(offen(k(), 'park.hafenrundfahrt').grund, 'Der Parkleiter hat hier zugemacht.');
});

test('Wartezeit: Gästezählung und Fahrbetrieb nennen zu jeder Minute dieselbe Zahl', () => {
  let n = 0; tag({ von: 720, bis: 1200, stand: JSON.parse(morgen.casual), jede(m, S) { const G = S.lies('gaeste').orte; for (const f of bahnen(S)) if (f.status === 'offen') { const o = G.find(x => x.name === f.name); assert.deepEqual([f.wartezeit, f.schlange], [o.wartezeit, o.schlange], `${m} ${f.name}`); n++; } } }); assert.ok(n > 3000, `${n} Vergleiche`);
});

test('Texte: Was die Simulation sagt, ist Deutsch für Menschen, in allen neun Störfällen und beiden Modi', () => {
  const roh = [[/\d\.\d(?!\d\d)/, 'Dezimalpunkt'], [/\.\./, 'zwei Punkte'], [/\([a-z]+\)/, 'Status in Klammern'], [/24 Stunden besetzt/, 'Raumname statt Ereignis'], [/\d+\/\d+-\d+\/\d+/, 'Koordinaten'], [/undefined|null|NaN|\[object/, 'Rohwert'], [/stoerung|fuer |ueber |raeum/, 'Umschrift']], falsch = new Set(); let n = 0;
  const pruefe = ev => { for (const e of ev) { n++; for (const [r, was] of roh) if (r.test(e.text)) falsch.add(`${was}: ${e.modul} ${e.art} „${e.text}“`); } };
  for (const modus of ['casual', 'simulation']) { pruefe(tag({ modus, von: 720, stand: JSON.parse(morgen[modus]) }).ev); for (const art of ARTEN) pruefe(tag({ modus, von: 720, bis: 860, stand: JSON.parse(morgen[modus]), jede: (m, S) => { if (m === 720) S.befehl('sicherheit', { art: 'ausloesen', ablauf: art, ...(art === 'raeumung' && { echt: true }) }); } }).ev); }
  assert.deepEqual([...falsch], []); assert.ok(n > 1000, `${n} Texte`);
});

test('Zwei Spieler, die am selben Tag zu verschiedenen Zeiten beginnen: ähnliche Parks, nicht derselbe', t => {
  const [a, b] = [['09:00', 360], ['14:00', 60]].map(([zeit, n]) => { const x = um(zeit); x.weiter(n); const G = x.S().lies('gaeste'); return { uhr: `Tag ${parkuhr(x.k()).tag} ${parkuhr(x.k()).zeit}`, stand: JSON.stringify(x.S().speichern()), im: G.imPark, zu: G.gekommen }; });
  assert.equal(a.uhr, b.uhr); assert.notEqual(a.stand, b.stand, 'wer später kommt, rechnet den Vormittag in groben Schritten nach'); assert.ok(Math.abs(a.im - b.im) < 0.1 * a.im && a.im > 3000, `im Park ${a.im} und ${b.im}`); t.diagnostic(`im Park ${a.im} und ${b.im}, gekommen ${a.zu} und ${b.zu}`); assert.ok(Math.abs(a.zu - b.zu) < 0.1 * a.zu, `gekommen ${a.zu} und ${b.zu}`);
});
