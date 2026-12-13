import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONST } from '../js/data.js';
import { emptySaveV3, migrate, buyItem, summonCost, dexCount, sell, newUid } from '../js/progress.js';

// Fixes aus dem Technik-Audit (Kern): Spielstand zwischen Tabs, Prüfung beim Laden/Import, offene Beschwörung, Ortungstext, Audio

// ---------- localStorage-Attrappe (vor dem Import von storage.js) ----------
const mem = new Map();
globalThis.localStorage = {
  getItem: k => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => { if (globalThis.localStorage.full) throw new Error('QuotaExceededError'); mem.set(k, String(v)); },
  removeItem: k => mem.delete(k),
};
const storage = await import('../js/storage.js');

test('Tabs: ein anderer Tab hat gespeichert → changed, erst nach load wieder still; save meldet volles localStorage', () => {
  mem.clear();
  const a = storage.load();
  assert.equal(storage.changed(), false);
  a.sats = 100;
  assert.equal(storage.save(a), true);
  assert.equal(storage.changed(), false, 'eigenes Speichern zählt nicht');
  mem.set(storage.KEY, JSON.stringify({ ...a, sats: 5000 })); // Tab B speichert
  assert.equal(storage.changed(), true);
  assert.equal(storage.load().sats, 5000, 'Stand von Tab B übernommen');
  assert.equal(storage.changed(), false);
  localStorage.full = true;
  assert.equal(storage.save({ ...a, sats: 1 }), false);
  localStorage.full = false;
  assert.equal(storage.load().sats, 5000, 'gescheitertes Speichern ändert nichts');
  storage.clear(true);
  assert.equal(mem.get(storage.KEY), undefined);
  assert.equal(JSON.parse(mem.get('ruether-go-backup')).sats, 5000, 'Zurücksetzen aus dem Fehler-Splash hebt eine Kopie auf');
  assert.equal(storage.changed(), false);
});

test('Laden/Import: kaputte Felder werden bereinigt statt die App lahmzulegen', () => {
  const s = migrate({
    version: 3, dex: null, sats: 'x', xp: -5, trainerLevel: 0, team: ['r2', 'r2', 'r9', 7, 'r1', 'r3'],
    box: [null, 5, { uid: 'r1', id: 'christian', rarity: 'episch', level: 99 }, { uid: 'r1', id: 'viktor', rarity: 'quatsch', level: '3' },
      { id: 'micha', rarity: 'normal', level: 1 }, { uid: 'r2', id: 'gibtsnicht' }, { uid: 'r3', id: 'constructor' }, { uid: 'r2', id: 'ramona', level: null }],
    arenaLevels: { pcsale: '4', keller: 9, nirgendwo: 3 }, arenaMastered: [], arenaOwners: { pcsale: 'r1', keller: 5 },
    stats: { arenaWins: '2', catches: null }, items: null, quests: { date: 'x', list: [null, { id: 'q', progress: 0 }] }, profile: 'Sebi',
  });
  assert.deepEqual(s.dex, {});
  assert.equal(dexCount(s), 0);
  assert.equal(s.sats, 0);
  assert.equal(s.xp, 0);
  assert.equal(s.trainerLevel, 1);
  assert.deepEqual(s.box.map(i => [i.id, i.rarity, i.level]), [['christian', 'episch', CONST.LEVEL_MAX], ['viktor', 'normal', 3], ['micha', 'normal', 1], ['ramona', 'normal', 1]]);
  const uids = s.box.map(i => i.uid);
  assert.equal(new Set(uids).size, uids.length, 'jede uid nur einmal');
  assert.equal(uids[0], 'r1');
  assert.ok(s.nextUid > Math.max(...uids.map(u => +u.slice(1))), 'nextUid liegt über allen rN');
  assert.ok(!uids.includes(newUid(s)), 'neue uid kollidiert nicht');
  assert.deepEqual(s.team, ['r2', 'r1'].filter(u => uids.includes(u)), 'Team: eindeutig, nur vorhandene, höchstens TEAM_SIZE');
  assert.deepEqual(s.arenaLevels, { pcsale: 4, keller: CONST.ARENA_LEVELS });
  assert.deepEqual(s.arenaMastered, {});
  assert.deepEqual(s.arenaOwners, { pcsale: 'r1' });
  assert.equal(s.stats.arenaWins, 2);
  assert.equal(s.stats.catches, 0);
  s.stats.arenaWins += 1;
  assert.equal(s.stats.arenaWins, 3, 'Zahl, kein String-Anhängen');
  assert.deepEqual(s.items, { lockmodul: 0, supercoin: 0, investmentcode: 0 }); // v12: + Investment-Code
  assert.deepEqual(s.quests.list, [{ id: 'q', progress: 0 }]);
  assert.equal(s.profile, null);
  // Doppelte uid: Verkaufen nimmt nur noch ein Exemplar mit
  const d = migrate({ version: 3, box: [{ uid: 'r1', id: 'viktor', rarity: 'normal', level: 1 }, { uid: 'r1', id: 'viktor', rarity: 'normal', level: 1 }], team: [] });
  assert.equal(sell(d, d.box[1].uid).ok, true);
  assert.equal(d.box.length, 1);
  // Gültiger Stand bleibt unverändert
  const ok = migrate({ version: 3, box: [{ uid: 'r4', id: 'hildegard', rarity: 'selten', level: 7, caughtAt: 5 }], team: ['r4'], nextUid: 5, sats: 1234, dex: { 'hildegard:selten': true } });
  assert.deepEqual(ok.box, [{ uid: 'r4', id: 'hildegard', rarity: 'selten', level: 7, caughtAt: 5 }]);
  assert.deepEqual(ok.team, ['r4']);
  assert.equal(ok.nextUid, 5);
  assert.equal(ok.sats, 1234);
  assert.equal(dexCount(ok), 1);
  assert.deepEqual(migrate(structuredClone(ok)), ok, 'Neuladen ändert nichts');
});

test('Haunebu: bezahlte Beschwörung bleibt als summonPending im Spielstand, bis der Kampf entschieden ist', () => {
  const s = Object.assign(emptySaveV3(), { sats: 50_000 });
  assert.equal(s.summonPending, 0);
  const cost = summonCost(s);
  assert.equal(buyItem(s, 'haunebu', 1000).ok, true);
  assert.equal(s.summonPending, cost, 'Betrag zum Erstatten');
  const again = migrate(JSON.parse(JSON.stringify(s)));
  assert.equal(again.summonPending, cost, 'übersteht Neuladen');
  for (const bad of ['x', -3, null, NaN]) assert.equal(migrate({ ...s, summonPending: bad }).summonPending, 0);
});

test('Ortung: Text je Fehlercode, Ablehnung auch nach erster Position, clearFake nennt den letzten Fehler', async () => {
  const { geoHint, createLocator } = await import('../js/geo.js');
  assert.match(geoHint({ code: 1 }), /Erlaube sie/);
  assert.match(geoHint(new Error('Keine Ortung verfügbar')), /Ortung aus/);
  assert.equal(geoHint({ code: 2 }), 'Suche GPS-Signal …');
  assert.equal(geoHint({ code: 3 }), 'Suche GPS-Signal …');
  let ok = null, fail = null;
  const geolocation = { watchPosition: (a, b) => { ok = a; fail = b; return 1; }, clearWatch() {} };
  const nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value: { geolocation }, configurable: true });
  globalThis.document = { addEventListener() {}, visibilityState: 'visible' };
  try {
    const errs = [], seen = [];
    const loc = createLocator({ onPosition: p => seen.push(p), onError: e => errs.push(e.code) });
    loc.clearFake();
    assert.deepEqual(errs, [3], 'noch keine Antwort: wie Timeout, nicht „erlaube“');
    fail({ code: 3 });
    assert.deepEqual(errs, [3, 3]);
    ok({ coords: { latitude: 50, longitude: 7, accuracy: 5 } });
    fail({ code: 3 });
    assert.deepEqual(errs, [3, 3], 'Timeout mit Position: kein Banner');
    fail({ code: 1 });
    assert.deepEqual(errs, [3, 3, 1], 'später entzogene Erlaubnis wird gemeldet');
    assert.equal(loc.current, null);
    loc.setFake({ lat: 1, lon: 1 });
    loc.clearFake();
    assert.deepEqual(errs, [3, 3, 1, 1]);
  } finally {
    Object.defineProperty(globalThis, 'navigator', nav);
    delete globalThis.document;
  }
});

test('Audio: vor dem ersten Tipp weder AudioContext noch Töne noch Vibrieren', async () => {
  let made = 0, oscs = 0, vibs = 0;
  const node = () => ({ connect: n => n, start() {}, stop() {}, type: '', frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } });
  globalThis.AudioContext = class { constructor() { made += 1; this.state = 'running'; this.currentTime = 0; this.destination = {}; } createOscillator() { oscs += 1; return node(); } createGain() { return node(); } resume() { return Promise.resolve(); } };
  const nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value: { vibrate: () => { vibs += 1; } }, configurable: true });
  try {
    const { sfx, haptic } = await import('../js/audio.js');
    sfx.play('wave'); sfx.play('ufo'); haptic(30);
    assert.deepEqual([made, oscs, vibs], [0, 0, 0], 'nichts staut sich vor der ersten Geste');
    sfx.unlock();
    assert.equal(made, 1);
    sfx.play('click'); haptic(30);
    assert.deepEqual([oscs, vibs], [1, 1]);
  } finally {
    Object.defineProperty(globalThis, 'navigator', nav);
    delete globalThis.AudioContext;
  }
});

// ---------- v20: Sicherungen ----------
const withProfile = (nick, sats) => ({ ...emptySaveV3(), profile: { nickname: nick, avatar: 'micha' }, sats });
test('v20 Sicherung: unlesbarer oder zu neuer Stand wird aufgehoben, nicht beim nächsten Speichern überschrieben', () => {
  mem.clear();
  mem.set(storage.KEY, '{"version":3,"profile":{"nickname":"BTC"},"sats":138126'); // abgeschnitten
  const s = storage.load();
  assert.equal(s.profile, null);
  storage.save({ ...s, sats: 1 });
  assert.match(mem.get('ruether-go-rescue'), /138126/, 'Rohtext gerettet');
  assert.ok(storage.backups().some(b => b.id === 'rescue'));
  assert.equal(storage.hasBackup(), true, 'Onboarding bietet das Zurückholen an');
  mem.clear();
  mem.set(storage.KEY, JSON.stringify({ ...withProfile('Adolf', 35946), version: 9 }));
  storage.load();
  assert.match(mem.get('ruether-go-rescue'), /35946/);
  mem.clear();
  mem.set(storage.KEY, JSON.stringify(withProfile('Adolf', 35946)));
  storage.load();
  assert.equal(mem.get('ruether-go-rescue'), undefined, 'normaler Stand: keine Rettung nötig');
});

test('v20 Sicherung: Tagessicherung einmal am Tag mit dem Stand vom Vortag', () => {
  mem.clear();
  storage.load();
  storage.save(withProfile('Adolf', 100), new Date(2026, 11, 12, 20));
  storage.save(withProfile('Adolf', 200), new Date(2026, 11, 12, 21));
  assert.equal(JSON.parse(mem.get('ruether-go-daily')).sats, 100, 'erster Speichervorgang des Tages nimmt den vorigen Stand');
  storage.save(withProfile('Adolf', 300), new Date(2026, 11, 13, 9));
  assert.equal(JSON.parse(mem.get('ruether-go-daily')).sats, 200, 'neuer Tag: Stand vom Ende des Vortags');
  storage.save(withProfile('Adolf', 400), new Date(2026, 11, 13, 10));
  assert.equal(JSON.parse(mem.get('ruether-go-daily')).sats, 200);
  const d = storage.backups().find(b => b.id === 'daily');
  assert.deepEqual([d.nickname, d.sats, d.day], ['Adolf', 200, '2026-12-13']);
});

test('v20 Sicherung: Löschen hebt auf, Zurückholen tauscht (umkehrbar), Einfügen sichert vorher', () => {
  mem.clear();
  storage.load();
  storage.save(withProfile('BTC', 138126));
  storage.clear(true);
  assert.equal(mem.get(storage.KEY), undefined);
  storage.load();
  storage.save(withProfile('Neu', 5));
  assert.equal(storage.restore('backup'), true);
  assert.equal(storage.load().sats, 138126, 'zurückgeholt');
  assert.equal(JSON.parse(mem.get('ruether-go-backup')).sats, 5, 'der ersetzte Stand ist jetzt die Sicherung');
  assert.equal(storage.restore('backup'), true);
  assert.equal(storage.load().sats, 5, 'und wieder zurück');
  storage.save(withProfile('BTC', 7));
  assert.equal(storage.backupNow(), true);
  assert.equal(JSON.parse(mem.get('ruether-go-backup')).sats, 7);
  mem.set('ruether-go-backup', '{kaputt');
  assert.equal(storage.restore('backup'), false, 'kaputte Sicherung ersetzt den Stand nicht');
  assert.equal(storage.load().sats, 7);
});

test('v20 Sicherung: volles localStorage opfert die Tagessicherung, nie den Spielstand', () => {
  mem.clear();
  storage.load();
  storage.save(withProfile('Adolf', 1), new Date(2026, 11, 12));
  storage.save(withProfile('Adolf', 2), new Date(2026, 11, 13));
  assert.ok(mem.get('ruether-go-daily'));
  let first = true;
  const orig = localStorage.setItem;
  localStorage.setItem = (k, v) => { if (k === storage.KEY && first) { first = false; throw new Error('QuotaExceededError'); } mem.set(k, String(v)); };
  try {
    assert.equal(storage.save(withProfile('Adolf', 3), new Date(2026, 11, 13)), true);
  } finally { localStorage.setItem = orig; }
  assert.equal(JSON.parse(mem.get(storage.KEY)).sats, 3);
  assert.equal(mem.get('ruether-go-daily'), undefined);
});

test('v21: Mitternachts-Finale außerhalb von Silvester (Debug) gilt nicht: Erfolg, Sats und Merker zurück', async () => {
  const { emptySaveV3, migrate } = await import('../js/progress.js');
  const s = emptySaveV3();
  s.sats = 1000;
  s.event.ny = { hourly: {}, bonus: 0, midnight: 2027, treeOut: 0, crash: '', blei: {}, vows: {}, heard: 0, boeller: false, wrapped: 0 };
  s.achievements.mitternacht = new Date(2026, 11, 13, 20).getTime();
  const m = migrate(JSON.parse(JSON.stringify(s)));
  assert.equal(m.event.ny.midnight, 0);
  assert.equal(m.achievements.mitternacht, undefined);
  assert.equal(m.sats, 950);
  s.achievements.mitternacht = new Date(2027, 0, 1, 0, 5).getTime();
  const r = migrate(JSON.parse(JSON.stringify(s)));
  assert.equal(r.event.ny.midnight, 2027);
  assert.ok(r.achievements.mitternacht);
  assert.equal(r.sats, 1000);
});
