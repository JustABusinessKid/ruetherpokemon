// Die zwölf Pakete zusammen: Tat, Fahndung, Jagd, Verhör und Ausbruch, Beute zu Geld, selbst gemachter Stromausfall beim Coup. Jeder Schritt kommt aus einem anderen Paket.
import test from 'node:test';
import { K, REG, frisch, laufe, stell, punktFeld, waehle, assert } from './entdecken-hilfe.mjs';
import { ohneZufall } from './hilfe.mjs';
import { alarm, tuerFrei } from '../../js/ibiza/coup/nacht.js';
import { code } from '../../js/ibiza/coup/hilfen.js';
ohneZufall();

const VOLL = { 'coup-plan': 1, 'coup-schichtplan': 1, 'coup-schluessel': 1, 'entdecken-kittel': 1 };
const S = T => T.welt.stand, M = T => S(T).pakete.fahndung, wert = (T, w) => K.leibVon(S(T), w).werte.fahndung || 0;
const neu = (x = {}, u = {}) => { const T = frisch({ rng: () => 0.5, team: ['viktor', 'christian'], sats: 5000, ...x }), eine = T.view; T.view = (a, b, c) => eine(a, b, c, 2); T.welt.stelle({ tag: 'mi', zeit: '11:00', wetter: 'schoen', neu: true, ...u }); stell(T, 'out', 60, 60); T.vor(1); T.welt.zu(); return T; };
const folge = T => { const o = T.e.versetzt.at(-1); if (!o || o === T.war) return; T.war = o; T.welt.zu(); T.karte = null; const a = o.at || [o.x, o.y]; stell(T, o.karte || o.map || o.id, Math.floor(a[0]), Math.floor(a[1])); T.vor(1); };
const zu = (T, id) => { const q = punktFeld(REG.punkte.get(id)); T.welt.zu(); stell(T, q.karte, q.x, q.y); T.welt.zu(); return T.welt.punkt(id); };
const klau = (T, id) => { zu(T, id); waehle(T, /einstecken$/); T.welt.zu(); };

test('Gestohlen und gesehen: Fahndung, Jagd, Verhör, Beute weg, im Wäschewagen hinaus und weiter gesucht', () => {
  const T = neu(); klau(T, 'markt-klingel'); assert.equal(K.hat(S(T), 'markt-klingel'), 1); assert.ok(S(T).akte.at(-1).zeuge, 'die Rezeption hat es gesehen'); assert.ok(wert(T, 'viktor') >= 10);
  for (const [was, schwere] of [['Golfwagen geklaut', 30], ['Vor der Security weggelaufen', 25]]) { const k = T.welt.kontext(); k.zeuge = () => ({ id: 'gaeste-kellner' }); K.wirke({ tat: { was, schwere } }, k); } T.vor(1);
  assert.ok(wert(T, 'viktor') >= 40, `gesucht: ${wert(T, 'viktor')}`); stell(T, 'lobby-palace', 27, 32); for (let i = 0; i < 160 && !T.welt.jagd; i++) laufe(T, 0.25); assert.ok(T.welt.jagd, 'die Security rennt');
  for (let i = 0; i < 160 && T.welt.jagd; i++) laufe(T, 0.25); assert.equal(S(T).zaehler.gefasst, 1); folge(T); laufe(T, 6); assert.equal(T.karte, 'personal'); assert.ok(M(T).haft); assert.ok(!K.hat(S(T), 'markt-klingel'), 'die Beute ist weg');
  waehle(T, 'Schweigen'); waehle(T, '„Darf ich mal zur Toilette?“'); T.welt.zu(); T.vor(1); zu(T, 'fahndung-fluchtwagen'); folge(T); assert.equal(S(T).in, 'fahrt-waeschewagen'); stell(T, 'lobby-palace', 27, 26); T.vor(1); T.welt.zu();
  assert.ok(!M(T).haft && S(T).zaehler['fahndung-geflohen'] === 1); assert.ok(wert(T, 'viktor') >= 25, 'gesucht bleibt man'); assert.ok(S(T).akte.some(t => t.was === 'Aus der Vernehmung entwischt'));
});

test('Gestohlen und ungesehen: Der Nachtportier schläft daneben, keine Fahndung, Michas Kiste zahlt', () => {
  const T = neu({}, { zeit: '02:20' }); zu(T, 'markt-klingel'); assert.match(T.welt.blatt.text, /Gerade schaut keiner/); waehle(T, /einstecken$/); T.welt.zu(); assert.equal(S(T).akte.at(-1).zeuge, null); assert.equal(wert(T, 'viktor'), 0);
  T.welt.stelle({ zeit: '11:00' }); T.vor(1); T.karte = null; stell(T, 'out', 60, 60); const sats = T.e.sats; zu(T, 'markt-kiste'); waehle(T, 'Etwas verkaufen'); waehle(T, /klingel/i); waehle(T, /^Abgemacht/); assert.ok(T.e.sats > sats, 'bezahlt'); assert.equal(K.hat(S(T), 'markt-klingel'), 0);
});

test('Stromausfall selbst gemacht: Beim Coup steht die Direktion ohne Schlüssel offen und die Kamera ist aus', () => {
  const T = neu({}, { zeit: '23:40' }), offen = () => K.zugang('personal.direktion', T.welt.kontext()).ok; stell(T, 'personal', 12, 12); assert.ok(!offen() && !tuerFrei(T.welt.kontext()));
  T.welt.zu(); T.welt.punkt('chaos-sicherung'); waehle(T, 'Hauptschalter umlegen'); T.welt.zu(); T.vor(1); T.welt.zu(); assert.ok(T.welt.lage.ereignisse.includes('weltlauf-stromausfall')); assert.ok(offen() && tuerFrei(T.welt.kontext()));
  T.welt.stelle({ zeit: '00:40', gib: { 'coup-plan': 1, 'entdecken-kittel': 1 }, flag: { 'coup-schritt': 3 } }); T.vor(1); assert.ok(T.welt.lage.ereignisse.includes('weltlauf-stromausfall'), 'um halb eins ist es noch dunkel'); assert.ok(offen());
  assert.ok(!K.gilt(REG.punkte.get('coup-kamera').wenn, T.welt.kontext()), 'ohne Strom keine Kamera');
});

test('Beim Coup gefasst: Die Kassette liegt wieder im Tresor, und Señora Falcó liest es vor', () => {
  const T = neu({}, { zeit: '00:40', gib: VOLL, flag: { 'coup-schritt': 1, 'coup-fluchtweg': 'lobby' } }); T.vor(1); T.welt.zu(); T.karte = null; stell(T, 'lobby-palace', 30, 24); T.vor(1); T.welt.zu(); T.welt.benutze('coup-plan'); waehle(T, 'Es geht los'); waehle(T, 'Ganz sicher'); const N = () => S(T).pakete.coup.nacht; assert.ok(N());
  zu(T, 'coup-personaltuer'); waehle(T, 'Aufschließen'); folge(T); assert.equal(T.karte, 'personal'); T.welt.zu(); stell(T, 'personal', 63, 6); T.welt.zu(); const c = code(T.welt.kontext()); T.welt.punkt('coup-tresor'); for (const t of ['An den Rädern drehen', ...c.map(String), 'Die Kassette nehmen']) waehle(T, t);
  waehle(T, 'Nichts. Profis.'); T.welt.zu(); assert.equal(K.hat(S(T), 'coup-kassette'), 1); T.welt.zu(); T.welt.tun({ wirkung: k => alarm(k, 'Halt!') }); assert.ok(T.welt.jagd, 'Alarm'); for (let i = 0; i < 400 && T.welt.jagd; i++) laufe(T, 0.25);
  assert.equal(S(T).zaehler.gefasst, 1); folge(T); laufe(T, 6); assert.match(T.welt.blatt.text, /Der große Coup \(Viktor und Christian/); assert.equal(K.hat(S(T), 'coup-kassette'), 0); assert.ok(!N()); assert.equal(S(T).flags['coup-schritt'], 1);
});

test('In der Stadt sagt die Anlage nichts durch: kein Gong, kein Themenabend, keine Ereignisse des Hotels; was in der Stadt geschieht, hört man dort', async () => {
  const { hoertMan } = await import('../../js/ibiza/wege.js'), K = await import('../../js/ibiza/index.js');
  const l = { wetter: { schoen: true } }, u = { x: 250, y: 280 }, E = id => K.REG.ereignisse.get(id);
  const hotel = [...K.REG.ereignisse.values()].filter(e => !e.still && !e.in && !K.fern(K.ORTE[e.ort]?.map) && !/^(stadt|ausflug|laeden|lokale|nachtleben|altstadt|hafen|stadtleute)/.test(e.id));
  assert.ok(hotel.length > 20, `${hotel.length} laute Ereignisse der Anlage`);
  for (const e of hotel) assert.equal(hoertMan(e, l, 'stadt', u), false, `${e.id} ist in der Stadt nicht zu hören`);
  for (const e of hotel.slice(0, 5)) assert.equal(hoertMan(e, l, 'stadt-lokal', u), false);
  assert.equal(hoertMan(E('nachtleben-parade'), l, 'stadt', u), true, 'die Parade hört man in der Stadt');
  const R = K.ORTE[E('altstadt-sonnenuntergang').ort].rect, nah = { x: (R[0] + R[2]) / 2, y: (R[1] + R[3]) / 2 };
  assert.equal(hoertMan(E('altstadt-klatschen'), l, 'stadt', nah), true, 'auch Teile eines Stadt-Ereignisses, wenn man in der Nähe steht');
  assert.equal(hoertMan(E('altstadt-klatschen'), l, 'stadt', u), false, 'vom Hafen aus nicht');
  assert.equal(K.fern('stadt'), true); assert.equal(K.fern('stadt-club'), true); for (const k of ['out', 'dach', 'tunnel', 'meer', 'lobby-palace', undefined]) assert.equal(K.fern(k), false, `${k} gehört zur Anlage`);
});
