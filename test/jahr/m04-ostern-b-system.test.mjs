// Ostern und Frühjahrsputz, Agent B: Zeitfenster, Varianten, Eiersuche, Osterfrühschoppen, Aprilscherz (Moshe-Übernahme mit Aufpreisen,
// Stop-Gebühr, Clip im Takt, Mitternacht alles zurück + 1.000), Trödelalbum, Spielstand, Online-Feld, Erfolge, Wrapped
// und die Notausgang-Blöcke (Aufpreis für Power-Ups und Fähigkeiten, Kauf-Ereignis der Haunebu).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS, CONST, pickLine } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward, skinDex, buyItem, powerUp, levelCost, buyAbility, arenaWin } from '../../js/progress.js';
import { updateSpawns } from '../../js/spawn.js';
import { skinCls } from '../../js/xmas.js';
import { emptyState, merge, clean, validate, newKeyJwk, signerFromJwk, makeMessage, toAppState, loadState } from '../../js/online-merge.js';
import { STUECKE, SEITEN, N, JE_SEITE, SEITE_SATS, REST_SATS, HAUFEN_JE_FUND, FUND_AM_TAG, anzahl, seiteVoll, sortiere } from '../../js/jahr/m04-ostern/b/troedel.js';
import { APRIL_BONUS, EIER_ZIEL, HAUFEN_ZIEL } from '../../js/jahr/m04-ostern/welt.js';

const M = J.monat('m04-ostern'), W = M.b;
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function fresh(sats = 10_000) {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = sats;
  return s;
}
// Umgebung wie die App (js/jahr/ui.js), ohne DOM: Meldungen und Popups landen im Protokoll
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async o => { log.push(`popup:${o.title}`); log.html = o.html; return null; }, sfx: n => log.push(`sfx:${n}`), haptic: () => {},
    xp: () => {}, open: id => log.push(`open:${id}`), back: () => {}, busy: () => false, online: null, pos: () => null, ...extra });
  return log;
}
const sys = save => save.jahr?.['m04-ostern']?.sys ?? W.system.clean(null); // noch kein Stand = wie frisch
const zeit = () => J.zeit(M);

test('Zeitfenster: vor Karfreitag ist nichts sichtbar; Ostern 26.3.–5.4., Ostersonntag 28.3., Aprilscherz 1.4., Frühjahrsputz 6.–30.4.; danach ist die Deko weg', () => {
  const save = fresh(); env(save);
  at('2027-03-25T23:59');
  assert.deepEqual([zeit().aktiv, zeit().gestartet], [false, false]);
  assert.deepEqual([EXT.achievements().filter(a => a.id.startsWith('m04-')), EXT.dexRows(save).filter(r => ['oster', 'putz'].includes(r.id)), J.spawnRules().skins.filter(k => ['oster', 'putz'].includes(k.id)), J.sections().filter(s => s.monat === M.id), J.clip(), J.charterZiele()], [[], [], [], [], null, []]);
  assert.equal(J.look().ids.includes('m04-ostern'), false);
  J.tick(); J.emit('catch', { id: 'viktor', rarity: 'normal', skin: null });
  assert.equal(save.jahr?.['m04-ostern'], undefined, 'vor dem Start läuft nichts, der Spielstand bleibt unberührt');
  at('2027-03-26T00:00');
  assert.deepEqual([zeit().teil, zeit().tag], [{ ostern: true, putz: false }, { ostersonntag: false, aprilscherz: false }]);
  assert.deepEqual(J.look().looks, ['ostern']);
  assert.equal(EXT.stop(), null, 'zu Ostern bleiben es Dosenbier-Stops');
  const erfolge = () => EXT.achievements().filter(x => x.id.startsWith('m04-')).map(x => x.id.slice(4));
  assert.deepEqual(erfolge(), ['eiersucher', 'moai'], 'das Profil verrät am Karfreitag nichts vom Osterfrühschoppen und nichts vom Frühjahrsputz');
  at('2027-03-28T12:00'); assert.deepEqual(J.look().looks, ['ostern ostersonntag']);
  assert.deepEqual(erfolge(), ['fruehschoppen', 'eiersucher', 'moai']);
  at('2027-04-01T12:00'); assert.deepEqual(J.look().looks, ['ostern aprilscherz']);
  at('2027-04-05T23:59'); assert.deepEqual(zeit().teil, { ostern: true, putz: false });
  at('2027-04-06T00:00'); assert.deepEqual([zeit().teil, J.look().looks], [{ ostern: false, putz: true }, ['putz']]);
  assert.deepEqual(erfolge(), ['fruehschoppen', 'eiersucher', 'moai', 'sperrmuell', 'album']);
  at('2027-04-20T00:00'); assert.equal(erfolge().length, 6, '„Viktors Fenster offen“ erst mit dem Termin der Mission');
  at('2027-04-30T23:59'); assert.deepEqual([zeit().teil.putz, zeit().aktiv], [true, true]);
  for (const d of ['2027-03-27T12:00', '2027-04-02T12:00', '2027-04-20T12:00', '2027-08-15T12:00']) { at(d); J.tick(); J.syncFields(); W.banner(zeit(), J.apiFor(M)); J.sections(); }
  J.emit('catch', { id: 'viktor', rarity: 'normal', skin: null }); J.emit('stop', { id: 's', fee: 0 }); J.emit('buy', { id: 'supercoin', cost: 500, base: 500 }); J.emit('arenaWin', { arena: 'huettenberg', level: 1, mastered: false, first: true });
  assert.deepEqual([save.jahr?.[M.id], JSON.stringify(save.jahr?.basis ?? null).includes(M.id)], [undefined, false], 'Takt, Banner, Einstieg, sync und die Ereignisse außerhalb des Fensters fassen den Spielstand ohne Anlass nicht an');
  at('2027-05-01T00:00');
  assert.deepEqual([zeit().aktiv, zeit().vorbei, J.look().ids.includes('m04-ostern'), W.stops(zeit()), EXT.stop()?.name === 'Sperrmüllhaufen', J.spawnRules().skins.filter(k => ['oster', 'putz'].includes(k.id)), J.sections().filter(s => s.monat === M.id)], [false, true, false, null, false, [], []]);
  assert.equal(EXT.achievements().filter(a => a.id.startsWith('m04-')).length, 6, 'die Erfolge bleiben im Profil');
  setClock(null);
});

test('Deko: Banner je Phase, Sperrmüllhaufen statt Dosenbier-Stops im Frühjahrsputz, Ticker und Sprüche', () => {
  const save = fresh(), api = (env(save), J.apiFor(M));
  const banner = () => W.banner(zeit(), api);
  at('2027-03-27T12:00'); assert.deepEqual([banner().title, banner().face], ['Eiersuche', 'hildegard']);
  assert.match(banner().line, /^0 Eier gefunden/);
  assert.ok(J.look().news.some(n => /Eiersuche/.test(n)));
  at('2027-03-28T12:00'); assert.deepEqual([banner().title, banner().line, banner().face], ['Osterfrühschoppen', 'Christian hat Dosenbier im Osternest gefunden. Heute doppelter Schaden.', 'christian']);
  const said = new Set(); J.look(); for (let i = 0; i < 300; i++) said.add(pickLine('christian', 'appear'));
  assert.ok(said.has('Dosenbier im Osternest. Hab ich vorher gesagt.') && said.has('Plus 70 Prozent. Wie immer.'), 'die Sprüche des Tages mischen sich unter die alten');
  at('2027-04-01T12:00'); assert.deepEqual([banner().title, banner().face], ['Rabino Empire', 'moshe']);
  at('2027-04-10T12:00');
  assert.deepEqual([banner().title, banner().line], ['Frühjahrsputz', 'Trödelalbum: 0 von 24 Stücken.']);
  const stop = EXT.stop();
  assert.deepEqual([stop.name, stop.icon, stop.cooling, stop.fee, stop.say.length], ['Sperrmüllhaufen', 'art/jahr/m04-ostern/b/icon-sperrmuell.png', 'Hier ist schon alles durchwühlt.', undefined, 3]);
  assert.ok(J.look().news.some(n => /weißem Handschuh/.test(n)));
  // die eigene CSS hängt an den Looks des Monats und bringt jede Deko des Plans mit
  const css = readFileSync(new URL('../../css/jahr/m04-ostern-b.css', import.meta.url), 'utf8');
  for (const [look, bild] of [['ostern', 'ei-normal'], ['ostern', 'ei-legendaer'], ['ostern', 'deko-eier'], ['putz', 'deko-leine'], ['putz', 'deko-eimer'], ['aprilscherz', 'sprites/viktor.png']]) {
    assert.match(css, new RegExp(`body\\[data-jahr~="m04-ostern"\\]\\[data-jahr~="${look}"\\][^}]*${bild.replace('/', '\\/')}`), `${look}: ${bild}`);
  }
  for (const k of ['oster', 'putz']) assert.match(css, new RegExp(`\\.x-${k}::before \\{ background-image: url\\(\\.\\./\\.\\./art/jahr/m04-ostern/b/skin-${k}\\.png\\)`));
  assert.equal(/^\s*(?!\.m04b-|\.x-(oster|putz)|body\[data-jahr~="m04-ostern"\]|@media|\/\*| |\})\S/m.test(css.replace(/\/\*[\s\S]*?\*\//g, '')), false, 'nur eigene Klassen, Varianten und Regeln unter body[data-jahr~="m04-ostern"]');
  // vertauschte Gesichter: jeder der fünf bekommt ein anderes echtes Gesicht, keiner sein eigenes, keiner fehlt
  const tausch = [...css.matchAll(/img\[src\$="sprites\/(\w+)\.png"\] \{ content: url\(\.\.\/\.\.\/sprites\/(\w+)\.png\)/g)].map(m => [m[1], m[2]]);
  assert.deepEqual([tausch.length, tausch.every(([a, b]) => a !== b), [...new Set(tausch.map(t => t[1]))].sort()], [5, true, RUETHERS.map(r => r.id).sort()]);
  setClock(null);
});

test('Varianten: Oster-Rüther in jedem zehnten Ei (nur Ostern), Putz-Rüther im Frühjahrsputz, Overlay-Klasse über dem echten Gesicht, eigene Dex-Zeilen', () => {
  const save = fresh(); env(save);
  const anteil = id => { const r = J.spawnRules(); let n = 0, all = 0; for (let k = 0; k < 150; k++) for (const s of updateSpawns({ spawns: [], player: { lat: 51.3, lon: 7.4 }, arenas: [], ruethers: RUETHERS, now: 1, rng: rng(k + 1), festive: 0, skins: r.skins, weights: r.weights })) { all++; if (s.skin === id) n++; } return n / all; };
  at('2027-03-30T10:00');
  assert.deepEqual(J.spawnRules().skins, [{ id: 'oster', share: 0.1 }]);
  const o = anteil('oster'); assert.ok(o > 0.05 && o < 0.16, `rund jedes zehnte: ${o}`);
  assert.deepEqual(EXT.dexRows(save).map(r => [r.id, r.name, r.has]), [['oster', 'Oster-Rüther', []]], 'im Fenster steht die Dex-Zeile schon da');
  at('2027-04-12T10:00');
  assert.deepEqual(J.spawnRules().skins, [{ id: 'putz', share: 0.15 }]);
  const p = anteil('putz'); assert.ok(p > 0.09 && p < 0.22, `rund 15 %: ${p}`);
  assert.equal(anteil('oster'), 0, 'nach dem 5.4. keine neuen Oster-Rüther');
  catchReward(save, 'micha', 'selten', 5, 'oster'); catchReward(save, 'hildegard', 'normal', 3, 'putz');
  assert.deepEqual(save.box.slice(-2).map(i => [i.skin, skinCls(i)]), [['oster', ' x-skin x-oster x-oster-micha'], ['putz', ' x-skin x-putz x-putz-hildegard']]);
  assert.deepEqual([skinDex(save, 'oster'), skinDex(save, 'putz')], [['micha'], ['hildegard']]);
  at('2028-01-10T10:00');
  assert.deepEqual(EXT.dexRows(save).filter(r => ['oster', 'putz'].includes(r.id)).map(r => [r.id, r.has]), [['oster', ['micha']], ['putz', ['hildegard']]], 'gefangene bleiben in Box und Dex');
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(save))).box.slice(-2).map(i => i.skin), ['oster', 'putz']);
  setClock(null);
});

test('Eiersuche: jeder Fang zu Ostern zählt als Ei, Oster-Rüther extra; Erfolg „Eiersucher“ bei 20', () => {
  const save = fresh(); env(save);
  at('2027-03-26T09:00');
  J.emit('catch', { id: 'viktor', rarity: 'normal', skin: null }); J.emit('catch', { id: 'micha', rarity: 'selten', skin: 'oster' });
  assert.deepEqual([sys(save).eier, sys(save).hasen], [2, 1]);
  assert.match(W.banner(zeit(), J.apiFor(M)).line, /^2 Eier gefunden/);
  for (let i = 2; i < EIER_ZIEL - 1; i++) J.emit('catch', { id: 'ramona', rarity: 'normal', skin: null });
  assert.deepEqual(J.checkAchievements(save, 5).map(a => a.id), []);
  at('2027-04-05T23:00'); J.emit('catch', { id: 'ramona', rarity: 'normal', skin: null });
  assert.deepEqual(J.checkAchievements(save, 5).map(a => a.id), ['m04-eiersucher']);
  at('2027-04-06T00:00'); J.emit('catch', { id: 'ramona', rarity: 'normal', skin: 'putz' });
  assert.equal(sys(save).eier, EIER_ZIEL, 'ab dem 6.4. sind es keine Eier mehr');
  setClock(null);
});

test('Osterfrühschoppen: Fanfare einmal am Ostersonntag; Erfolg für einen Arenasieg an diesem Tag mit Christian im Team', () => {
  const save = fresh(), log = env(save), christian = save.box.find(i => i.id === 'christian').uid, micha = save.box.find(i => i.id === 'micha').uid;
  const sieg = () => J.emit('arenaWin', { arena: 'huettenberg', level: 1, mastered: false, first: true });
  at('2027-03-27T20:00'); save.team = [christian]; J.tick(); sieg();
  assert.deepEqual([sys(save).schoppen, log.filter(x => x.startsWith('toast'))], [false, []], 'am Karsamstag ist noch nichts');
  at('2027-03-28T08:00'); J.tick(); J.tick();
  assert.deepEqual(log.filter(x => /Osterfrühschoppen/.test(x)), ['toast:Osterfrühschoppen! Christian hat Dosenbier im Osternest gefunden: heute doppelter Schaden.'], 'genau einmal');
  assert.ok(log.includes('sfx:win'));
  save.team = [micha]; sieg(); assert.equal(sys(save).schoppen, false, 'ohne Christian im Team zählt es nicht');
  save.team = [micha, christian]; sieg(); assert.equal(sys(save).schoppen, true);
  assert.deepEqual(J.checkAchievements(save, 9).map(a => a.id), ['m04-fruehschoppen']);
  const andere = fresh(); env(andere); at('2027-03-29T08:00'); andere.team = [andere.box[0].uid]; J.tick(); sieg();
  assert.equal(sys(andere).schoppen, false, 'Ostermontag ist es zu spät');
  setClock(null);
});

test('Aprilscherz: Rabino Empire übernimmt am 1.4.: Shop +50 %, 10 Sats Servicegebühr je Stop, alle 2 Minuten ein Moshe-Clip, Übernahme-Screen beim Öffnen', () => {
  const save = fresh(), log = env(save);
  at('2027-03-31T23:59');
  assert.deepEqual([EXT.price(), EXT.band(), J.clip(), EXT.stop()], [1, null, null, null], 'am Vortag ist nichts zu sehen');
  J.tick(); assert.equal(log.some(x => x.startsWith('popup')), false);
  at('2027-04-01T00:00');
  assert.equal(EXT.price(), 1.5);
  assert.deepEqual(EXT.band(), { face: 'moshe', title: 'Moshe hat übernommen', text: 'Premium-Modell: alles 50 % teurer.' });
  const c = J.clip();
  assert.deepEqual([c.jede, c.skipAb, c.videos, c.monat], [120_000, 20_000, 'moshe', 'm04-ostern'], 'echte Moshe-Clips aus vids/, überspringbar erst nach 20 s');
  assert.deepEqual([J.clipFaellig(c, 0, 119_999), J.clipFaellig(c, 0, 120_000)], [false, true]);
  const stop = EXT.stop();
  assert.deepEqual([stop.name, stop.icon, stop.fee, stop.feeText], ['Dosenbier-Stop', 'art/icon-beer.png', 10, 'Servicegebühr']);
  // der Shop rechnet mit der Preisregel: Super-Münze 750 statt 500, Lockmodul 1.500 statt 1.000
  const s0 = save.sats;
  assert.equal(buyItem(save, 'supercoin', Date.now(), EXT.price()).ok, true); assert.equal(s0 - save.sats, 750);
  assert.equal(buyItem(save, 'lockmodul', Date.now(), EXT.price()).ok, true); assert.equal(s0 - save.sats, 750 + 1500);
  // Übernahme-Screen mit Moshe als CEO: einmal, beim ersten Takt des Tages
  J.tick(); J.tick();
  assert.deepEqual(log.filter(x => x.startsWith('popup')), ['popup:Rüther GO wurde übernommen']);
  assert.match(log.html, /sprites\/moshe\.png[\s\S]*Rabino Empire[\s\S]*CEO[\s\S]*\+50 %[\s\S]*10 Sats Servicegebühr[\s\S]*alle 2 Minuten/);
  assert.equal(sys(save).scherz, true);
  at('2027-04-02T00:00');
  assert.deepEqual([EXT.price(), EXT.band(), J.clip(), EXT.stop()], [1, null, null, null], 'um Mitternacht ist alles wieder normal');
  setClock(null);
});

test('Aprilscherz: um Mitternacht „April, April“: alle Aufpreise und Gebühren des Tages zurück, dazu 1.000 Sats, genau einmal', () => {
  const save = fresh(20_000), log = env(save);
  at('2027-04-01T10:00'); J.tick();
  // Shop-Kauf (app.js meldet cost und base), drei Stops mit Gebühr, ein Power-Up und eine Fähigkeit mit Aufpreis
  const vor = save.sats;
  buyItem(save, 'supercoin', Date.now(), EXT.price()); J.emit('buy', { id: 'supercoin', cost: 750, base: 500 });
  for (let i = 0; i < 3; i++) { save.sats -= 10; J.emit('stop', { id: `s${i}`, name: 'Dosenbier-Stop', sats: 20, superCoin: false, fee: 10 }); }
  const inst = save.box[0]; inst.level = 4;
  let r = powerUp(save, inst.uid); assert.equal(r.cost, 200);
  assert.equal(J.aufpreis(save, 'powerup', r.cost), 100, 'Power-Up: 50 % Aufpreis');
  r = buyAbility(save, 'viktor', 'insider'); assert.deepEqual([r.ok, r.cost], [true, CONST.ABILITY_BUY]);
  assert.equal(J.aufpreis(save, 'ability:insider', r.cost), 500, 'Fähigkeit: 50 % Aufpreis');
  assert.deepEqual(log.filter(x => /Rabino-Aufschlag/.test(x)), ['toast:Rabino-Aufschlag: −100 Sats', 'toast:Rabino-Aufschlag: −500 Sats']);
  const zuviel = 250 + 30 + 100 + 500;
  assert.equal(sys(save).zuviel, zuviel);
  assert.equal(vor - save.sats, 750 + 30 + 200 + 100 + 1000 + 500);
  at('2027-04-01T23:59'); J.tick();
  assert.equal(log.includes('popup:April, April!'), false, 'vor Mitternacht noch nicht');
  // Stand übersteht Speichern und Laden
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(save))).jahr['m04-ostern'].sys, sys(save));
  at('2027-04-02T00:00');
  const s1 = save.sats; J.tick();
  assert.equal(save.sats - s1, zuviel + APRIL_BONUS);
  assert.deepEqual([APRIL_BONUS, sys(save).zuviel, sys(save).scherz], [1000, 0, false]);
  assert.ok(log.includes('popup:April, April!'));
  assert.match(log.html, /880 Sats[\s\S]*1\.000 Sats/);
  J.tick(); at('2027-04-03T12:00'); J.tick();
  assert.equal(save.sats - s1, zuviel + APRIL_BONUS, 'nur einmal');
  assert.equal(log.filter(x => x === 'popup:April, April!').length, 1);
  // wer am 1.4. nicht gespielt hat, bekommt keinen Scherz und kein Geld
  const weg = fresh(); const log2 = env(weg); at('2027-04-02T09:00'); J.tick();
  assert.deepEqual([weg.sats, log2.some(x => x.startsWith('popup'))], [10_000, false]);
  // wer erst nach dem Fenster wiederkommt, bekommt es dann
  const spaet = fresh(); const log3 = env(spaet);
  at('2027-04-01T22:00'); J.tick(); J.emit('stop', { id: 's', fee: 10 });
  at('2027-05-20T10:00'); J.tick();
  assert.deepEqual([spaet.sats, log3.includes('popup:April, April!')], [10_000 + 10 + APRIL_BONUS, true]);
  // Käufe ohne Aufpreis und Käufe an anderen Tagen zählen nicht
  const b = fresh(); env(b); at('2027-04-01T12:00'); J.emit('buy', { id: 'supercoin', cost: 500, base: 500 }); J.emit('buy', { id: 'x', cost: 'kaputt', base: -5 });
  assert.deepEqual([sys(b).zuviel, b.jahr], [0, undefined], 'ohne Aufpreis bleibt der Spielstand unberührt');
  at('2027-04-07T12:00'); J.emit('buy', { id: 'supercoin', cost: 750, base: 500 }); J.emit('stop', { id: 's', fee: 10 });
  assert.equal(sys(b).zuviel, 0);
  setClock(null);
});

test('Notausgang aufpreis (js/jahr/kern.js): ohne Preisregel über 1 passiert nichts; sonst Anteil über 1, höchstens was da ist, gemeldet als Kauf', () => {
  const save = fresh(1000), seen = [];
  env(save);
  const alt = W.system.on.buy; W.system.on.buy = (e, api) => { seen.push(e); alt(e, api); };
  try {
    at('2027-04-02T12:00');
    assert.deepEqual([J.aufpreis(save, 'powerup', 200), save.sats, seen], [0, 1000, []], 'normaler Tag: kein Aufpreis, kein Ereignis');
    at('2027-04-01T12:00');
    assert.deepEqual([J.aufpreis(save, 'powerup', 250), save.sats], [125, 875]);
    assert.deepEqual(seen, [{ id: 'powerup', cost: 375, base: 250 }]);
    assert.equal(J.aufpreis(save, 'ability:insider', 3001), 875, 'höchstens, was da ist: nie ins Minus');
    assert.deepEqual([save.sats, seen[1]], [0, { id: 'ability:insider', cost: 3876, base: 3001 }]);
    assert.deepEqual([J.aufpreis(save, 'powerup', 100), J.aufpreis(save, 'powerup', -5), J.aufpreis(save, 'powerup', 'x')], [0, 0, 0]);
    assert.equal(sys(save).zuviel, 1000, 'der Monat merkt sich jeden Aufpreis für die Rückzahlung');
  } finally { W.system.on.buy = alt; }
  // Verdrahtung in js/app.js: drei markierte Blöcke (Power-Up, Fähigkeit, Kauf-Ereignis der Haunebu)
  const app = readFileSync(new URL('../../js/app.js', import.meta.url), 'utf8');
  assert.equal(app.split('// >>> jahr:m04-ostern-b').length - 1, 3);
  assert.match(app, /const res = powerUp\(save, uid\);\r?\n\s*\/\/ >>> jahr:m04-ostern-b[^\n]*\r?\n\s*if \(res\.ok\) res\.cost \+= JAHR\.aufpreis\(save, 'powerup', res\.cost\);\r?\n\s*\/\/ <<</);
  assert.match(app, /function abilityPaid\(res, aid, what\) \{\r?\n\s*\/\/ >>> jahr:m04-ostern-b[^\n]*\r?\n\s*if \(res\.ok\) res\.cost \+= JAHR\.aufpreis\(save, `ability:\$\{aid\}`, res\.cost\);\r?\n\s*\/\/ <<</);
  assert.match(app, /\/\/ >>> jahr:m04-ostern-b[^\n]*\r?\n\s*JAHR\.emit\('buy', \{ id: 'haunebu', cost: res\.cost, base: Math\.round\(res\.cost \/ shopFactor\(\)\) \}\);\r?\n\s*\/\/ <<</);
  // die Beschwörung kostet am 1.4. das Anderthalbfache; aus Preis und Faktor ergibt sich der Preis ohne Aufschlag
  const h = fresh(20_000); env(h); at('2027-04-01T12:00');
  const res = buyItem(h, 'haunebu', Date.now(), EXT.price());
  assert.deepEqual([res.ok, res.cost, Math.round(res.cost / EXT.price())], [true, 7500, 5000]);
  J.emit('buy', { id: 'haunebu', cost: res.cost, base: Math.round(res.cost / EXT.price()) });
  assert.equal(sys(h).zuviel, 2500);
  assert.equal(levelCost(4), 200);
  setClock(null);
});

test('Notausgang api.peek (js/jahr/kern.js): liest den Monatsteil, ohne ihn anzulegen', () => {
  const save = fresh(); env(save); const api = J.apiFor(M);
  at('2027-04-10T12:00');
  assert.deepEqual([api.peek(), save.jahr?.['m04-ostern']], [null, undefined], 'noch nichts da: null, und es bleibt nichts zurück');
  api.inv.add('troedel', 2); api.state.eier = 4;
  const p = api.peek();
  assert.deepEqual([p.inv, p.sys.eier, p.sys === save.jahr['m04-ostern'].sys], [{ troedel: 2 }, 4, true]);
  p.inv.troedel = 99; assert.equal(api.inv.get('troedel'), 2, 'das Inventar kommt als Kopie');
  const kern = readFileSync(new URL('../../js/jahr/kern.js', import.meta.url), 'utf8');
  assert.equal(kern.split('// >>> jahr:m04-ostern-b').length - 1, 2, 'zwei markierte Blöcke in kern.js: aufpreis und peek');
  assert.equal(kern.match(/\/\/ >>> jahr:m04-ostern-b[\s\S]*?\/\/ <<</g).length, 2, 'beide Blöcke sind geschlossen');
  setClock(null);
});

test('Trödelalbum: jeder dritte Sperrmüllhaufen hat ein Stück, höchstens zwei am Tag; nichts davon vor dem Frühjahrsputz', () => {
  const save = fresh(), log = env(save), api = J.apiFor(M);
  const stop = () => J.emit('stop', { id: 's', name: 'Sperrmüllhaufen', sats: 20, superCoin: false, fee: 0 });
  at('2027-04-05T12:00'); for (let i = 0; i < 6; i++) stop();
  assert.deepEqual([sys(save).haufen, anzahl(sys(save)), J.sections()], [0, 0, []], 'zu Ostern gibt es weder Sperrmüll noch Album');
  at('2027-04-06T10:00');
  assert.deepEqual(J.sections(), [{ id: 'album', title: 'Trödelalbum', text: '0 von 24 Stücken eingeklebt.', go: 'Aufschlagen', face: 'hildegard', done: false, monat: 'm04-ostern' }]);
  stop(); stop(); assert.equal(anzahl(sys(save)), 0);
  stop(); assert.deepEqual([anzahl(sys(save)), sys(save).haufen, sys(save).seit, sys(save).fund], [1, 3, 0, { tag: '2027-04-06', n: 1 }]);
  const erstes = sys(save).album.indexOf(1);
  assert.deepEqual(log.filter(x => x.startsWith('toast')), [`toast:Trödel: ${STUECKE[erstes].name}`]);
  for (let i = 0; i < 3; i++) stop();
  assert.equal(anzahl(sys(save)), 2);
  for (let i = 0; i < 9; i++) stop();
  assert.deepEqual([anzahl(sys(save)), sys(save).haufen, sys(save).seit], [FUND_AM_TAG, 15, HAUFEN_JE_FUND], 'Tagesgrenze: mehr als zwei findet man an Stops nicht');
  at('2027-04-07T08:00'); stop();
  assert.deepEqual([anzahl(sys(save)), sys(save).fund], [3, { tag: '2027-04-07', n: 1 }], 'am nächsten Tag liegt das aufgesparte Stück gleich im ersten Haufen');
  assert.equal(api.inv.get('troedel'), 0, 'Fundstücke werden sofort eingeklebt');
  for (let i = sys(save).haufen; i < HAUFEN_ZIEL - 1; i++) stop();
  assert.equal(J.checkAchievements(save, 3).some(a => a.id === 'm04-sperrmuell'), false);
  stop(); assert.deepEqual(J.checkAchievements(save, 3).map(a => a.id), ['m04-sperrmuell']);
  at('2027-05-02T10:00'); const n = anzahl(sys(save)), h = sys(save).haufen; for (let i = 0; i < 6; i++) stop();
  assert.deepEqual([anzahl(sys(save)), sys(save).haufen], [n, h], 'nach dem Fenster sind es wieder Dosenbier-Stops');
  setClock(null);
});

test('Trödelalbum: Trödel aus den Missionen (Inventar „troedel“ von A) wird eingeklebt; volle Seite 3.000 Sats, volles Album legendärer Oster-Rüther nach Wahl', () => {
  const save = fresh(), log = env(save), api = J.apiFor(M);
  at('2027-04-14T10:00');
  // Belohnung einer Mission von A: give { troedel: 2 }; der nächste Takt klebt ein
  assert.deepEqual(J.applyReward(save, M, { give: { troedel: 2 }, names: { troedel: 'Trödelstücke' } }), ['+2 Trödelstücke']);
  J.tick();
  assert.deepEqual([api.inv.get('troedel'), anzahl(sys(save)), log.filter(x => x.startsWith('toast:Trödel')).length, log.includes('save')], [0, 2, 2, true]);
  // rng wählt unter den fehlenden: nie ein Stück doppelt
  const st = sys(save), s0 = save.sats;
  api.inv.add('troedel', N - 3 - anzahl(st));
  let was = sortiere(api, rng(5));
  assert.equal(anzahl(st), N - 3);
  assert.equal(was.filter(w => w.stueck != null).length, new Set(was.filter(w => w.stueck != null).map(w => w.stueck)).size);
  const voll = [0, 1, 2, 3].filter(s => seiteVoll(st, s));
  assert.deepEqual([was.filter(w => w.seite != null).map(w => w.seite).sort(), save.sats - s0], [voll, voll.length * SEITE_SATS], 'jede volle Seite zahlt einmal');
  assert.equal(J.pendingPick(save), null);
  assert.equal(J.checkAchievements(save, 1).some(a => a.id === 'm04-album'), false);
  api.inv.add('troedel', 3); was = sortiere(api, rng(9));
  assert.deepEqual([anzahl(st), st.seiten, st.voll, was.at(-1), save.sats - s0], [N, [1, 1, 1, 1], true, { voll: true }, 4 * SEITE_SATS]);
  const p = J.pendingPick(save);
  assert.deepEqual({ monat: p.monat, rarity: p.pick.rarity, skin: p.pick.skin, why: p.pick.why, n: p.options.length }, { monat: 'm04-ostern', rarity: 'legendaer', skin: 'oster', why: 'Trödelalbum voll', n: 5 });
  const inst = J.claimPick(save, 'm04-ostern', 'viktor');
  assert.deepEqual({ id: inst.id, rarity: inst.rarity, skin: inst.skin }, { id: 'viktor', rarity: 'legendaer', skin: 'oster' });
  assert.deepEqual(J.checkAchievements(save, 1).map(a => a.id), ['m04-album']);
  assert.equal(J.sections()[0].done, true);
  // weiterer Trödel bei vollem Album: Micha kauft ihn an, keine zweite Belohnung
  const s1 = save.sats; api.inv.add('troedel', 2); J.tick();
  assert.deepEqual([save.sats - s1, J.pendingPick(save), api.inv.get('troedel')], [2 * REST_SATS, null, 0]);
  // der Mai-Geburtstag schenkt ein Trödelstück nach dem Fenster: der Takt läuft weiter
  const b = fresh(); env(b); at('2027-05-29T10:00');
  J.applyReward(b, M, { give: { troedel: 1 } }); J.tick();
  assert.equal(anzahl(sys(b)), 1);
  assert.deepEqual([SEITEN.length * JE_SEITE, STUECKE.length, new Set(STUECKE.map(x => x.name)).size, STUECKE.every(x => x.name && x.text)], [24, 24, 24, true]);
  for (const name of ['PS3-Controller ohne Kabel', 'M&M-Dose von 2019', 'Viktors Deo, ungeöffnet']) assert.ok(STUECKE.some(x => x.name === name), `Beispiel aus dem Plan: ${name}`);
  setClock(null);
});

test('Trödelalbum: der Screen zeichnet vier Seiten mit 24 Feldern; fehlende Stücke verraten nichts', () => {
  const save = fresh(); env(save); const api = J.apiFor(M);
  at('2027-04-08T10:00');
  const root = { innerHTML: '' }, el = { innerHTML: '', firstElementChild: root }, scr = W.system.screen;
  assert.equal(scr.title, 'Trödelalbum');
  scr.mount(el, api); assert.equal(el.innerHTML, '<div class="m04b-album"></div>');
  scr.show(api);
  assert.equal(root.innerHTML.split('class="m04b-stueck"').length - 1, 24);
  assert.equal(root.innerHTML.includes('m04b-stueck da'), false);
  for (const x of STUECKE) assert.equal(root.innerHTML.includes(x.name), false, 'was fehlt, steht als ??? da');
  for (const S of SEITEN) assert.ok(root.innerHTML.includes(S.titel) && root.innerHTML.includes(`sprites/${S.face}.png`));
  assert.match(root.innerHTML, /0 von 24 Stücken[\s\S]*noch 3[\s\S]*heute 0 von 2/);
  api.state.album[7] = 1; api.state.seit = 2; scr.show(api);
  assert.match(root.innerHTML, /1 von 24 Stücken[\s\S]*noch 1/);
  assert.match(root.innerHTML, /m04b-stueck da"><span class="m04b-bild" style="background-position:20% 33\.3\d+%"><\/span><b>Kunden\u00ADkarte, abgelaufen<\/b>/, 'Bild aus dem Bogen: Spalte 2, Zeile 2'); // weiches Trennzeichen: bei 375 px rutschte sonst das Komma allein in die nächste Zeile
  W.system.onSection('album', api);
  setClock(null);
});

test('Spielstand: system.clean hält kaputte und bearbeitete Stände aus, alte Stände laufen weiter', () => {
  const frisch = W.system.clean(null);
  assert.deepEqual(frisch, { eier: 0, hasen: 0, schoppen: false, scherz: false, zuviel: 0, haufen: 0, seit: 0, fund: { tag: '', n: 0 }, album: Array(24).fill(0), seiten: [0, 0, 0, 0], voll: false });
  const bad = W.system.clean({ eier: -3, hasen: 'viele', schoppen: 'ja', scherz: 1, zuviel: 1e99, haufen: 2.9, seit: 99, fund: { tag: '<script>', n: 50 }, album: [1, 'x', 0, null, true, ...Array(40).fill(1)], seiten: 'voll', voll: 'true' });
  assert.deepEqual(bad, { eier: 0, hasen: 0, schoppen: false, scherz: false, zuviel: 1e9, haufen: 2, seit: 3, fund: { tag: '', n: 2 }, album: [1, 1, 0, 0, 1, ...Array(19).fill(1)], seiten: [0, 0, 0, 0], voll: false });
  for (const x of [undefined, 'x', 7, [], { album: {} }, { fund: [] }, { album: 'x', seiten: null }]) assert.deepEqual(W.system.clean(x), frisch);
  // durch das echte Laden (js/progress.js migrate → kern.js cleanJahr)
  const save = fresh(); env(save); at('2027-04-08T10:00');
  J.emit('stop', { id: 's', fee: 0 });
  const raw = JSON.parse(JSON.stringify(save));
  assert.deepEqual(migrate(raw).jahr['m04-ostern'].sys, sys(save));
  raw.jahr['m04-ostern'].sys = 'kaputt'; raw.jahr['m04-ostern'].inv = { troedel: -4 };
  const back = migrate(raw);
  assert.deepEqual([back.jahr['m04-ostern'].sys, back.jahr['m04-ostern'].inv], [frisch, { troedel: 0 }]);
  assert.equal('jahr' in migrate(JSON.parse(JSON.stringify(emptySaveV3()))), false, 'Stände ohne Monatsteil bleiben ohne');
  // Erfolge „Viktors Fenster offen“ (Mission von A) und „Stein erweicht“ (erster Sieg auf der Osterinsel)
  const e = fresh(); env(e); at('2027-04-21T10:00');
  assert.deepEqual(J.checkAchievements(e, 1), []);
  e.questLog['m04-lueften'] = { done: true };
  at('2027-04-19T23:00'); assert.deepEqual(J.checkAchievements(e, 1), [], 'vor seinem Tag wird ein Erfolg auch nicht vergeben'); at('2027-04-21T10:00');
  assert.deepEqual(J.checkAchievements(e, 1).map(a => a.id), ['m04-fenster']);
  arenaWin(e, 'm04-osterinsel', e.box[0].uid);
  assert.deepEqual(J.checkAchievements(e, 1).map(a => [a.id, a.name]), [['m04-moai', 'Stein erweicht']]);
  assert.deepEqual(W.achievements.map(a => a.name), ['Osterfrühschoppen', 'Eiersucher', 'Stein erweicht', 'Sperrmüll-König', 'Viktors Fenster offen', 'Trödelalbum voll']);
  assert.equal(W.achievements.some(a => /Schokohase|Putzroboter/.test(a.name + a.desc)), false);
  setClock(null);
});

test('Online-Welt: das sync-Feld „troedel“ kommt durch signierte Nachrichten und die echte Zusammenführung in die Rangliste; Müll kommt nicht an', async () => {
  const SYNC = { nickname: 'Adolf', avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
  assert.deepEqual(clean('sync', { ...SYNC, x: { troedel: 13.9, fremd: 9 } }).x, { troedel: 13 });
  assert.deepEqual(clean('sync', { ...SYNC, x: { troedel: 99 } }).x, { troedel: 24 }, 'gedeckelt bei 24');
  for (const v of [-1, 'x', '13', null, {}, NaN]) assert.equal('x' in clean('sync', { ...SYNC, x: { troedel: v } }), false, `Müll ${String(v)} kommt nicht an`);
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), t0 = Date.now() - 86_400_000;
  const msg = async (s, d, t) => makeMessage(s, 'sync', clean('sync', d), t);
  const items = [await msg(sa, { ...SYNC, x: { troedel: 5 } }, t0), await msg(sb, { ...SYNC, nickname: 'BTC' }, t0 + 1), await msg(sa, { ...SYNC, x: { troedel: 13 } }, t0 + 2)].map((m, i) => ({ time: 100 + i, msg: m }));
  for (const i of items) assert.ok(await validate(i.msg));
  assert.equal(await validate({ ...items[2].msg, d: { ...items[2].msg.d, x: { troedel: 24 } } }), null, 'veränderte Nachricht fällt durch');
  const s = merge(emptyState(), items);
  assert.deepEqual(merge(s, items), s, 'noch einmal zusammenführen ändert nichts');
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(s))), s);
  const rang = toAppState(s, Date.now(), { id: sb.id }).leaderboard;
  assert.equal(rang.find(p => p.nickname === 'Adolf').x.troedel, 13, 'der neuere Stand gewinnt');
  assert.equal(rang.find(p => p.nickname === 'BTC').x, undefined);
  // Ranglisten-Zeile nur im Frühjahrsputz, das eigene Feld erst ab dem ersten Stück
  at('2027-04-10T12:00');
  const zeile = EXT.board().map(f => f(rang.find(p => p.nickname === 'Adolf'))).filter(Boolean);
  assert.deepEqual(zeile, ['Trödel 13/24']);
  assert.deepEqual(EXT.board().map(f => f({ x: {} })).filter(Boolean), []);
  const save = fresh(); env(save);
  assert.equal(J.syncFields(), undefined, 'ohne Stück wird nichts gesendet');
  J.apiFor(M).state.album[3] = 1; J.apiFor(M).state.album[20] = 1;
  assert.deepEqual(J.syncFields(), { troedel: 2 });
  at('2027-03-30T12:00'); assert.deepEqual(EXT.board().map(f => f({ x: { troedel: 3 } })).filter(Boolean), [], 'zu Ostern steht in der Rangliste nichts vom Album');
  assert.deepEqual(Object.keys(W.online.kinds), [], 'keine eigene Nachrichtenart: das Album braucht nur das sync-Feld');
  setClock(null);
});

test('Rüther Wrapped: Trödelalbum und Ostereier als Karten', () => {
  const save = fresh(); env(save);
  at('2027-03-25T12:00'); assert.deepEqual(EXT.wrapped(save).filter(c => c.id.startsWith('m04-')), [], 'vor dem Start keine Karte');
  at('2027-03-27T12:00'); J.emit('catch', { id: 'micha', rarity: 'normal', skin: 'oster' });
  at('2027-04-08T12:00'); J.apiFor(M).state.album[0] = 1;
  at('2027-12-28T12:00');
  assert.deepEqual(EXT.wrapped(save).filter(c => c.id.startsWith('m04-')).map(c => [c.id, c.label, c.value, c.unit, c.note]),
    [['m04-troedel', 'Trödelalbum', 1, 'von 24 Stücken', 'Hildegard hat nachgezählt.'], ['m04-eier', 'Ostereier gefunden', 1, 'Eier', '1 davon mit Hasenohren.']]);
  assert.deepEqual(EXT.wrapped(fresh()).filter(c => c.id.startsWith('m04-')).map(c => c.value), [0, 0], 'ohne Stand: null, kein Absturz');
  setClock(null);
});
