// Hagener Summer Splash, Agent B: Zeitfenster (vorher unsichtbar, im Juli da, danach laut Plan), Variante „Splash“, Deko, Erfolge.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT, skinClass } from '../../js/ext.js';
import { RUETHERS, pickLine } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward, skinDex } from '../../js/progress.js';
import { updateSpawns } from '../../js/spawn.js';
import welt from '../../js/jahr/m07-splash/welt.js';

const M = J.monat('m07-splash'), ID = 'm07-splash';
const root = new URL('../../', import.meta.url);
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  J.setEnv({ getSave: () => s, persist: () => {}, toast: () => {}, popup: async () => null, sfx: () => {}, haptic: () => {}, busy: () => false, online: null });
  return s;
}
const erfolge = () => EXT.achievements().filter(a => a.id.startsWith('m07-')).map(a => a.id);
const splashAnteil = () => { const r = J.spawnRules(); let n = 0, all = 0; for (let k = 0; k < 80; k++) for (const s of updateSpawns({ spawns: [], player: { lat: 51.34, lon: 7.48 }, arenas: [], ruethers: RUETHERS, now: 1, rng: rng(k + 1), festive: 0, skins: r.skins, weights: r.weights })) { all++; if (s.skin === 'splash') n++; } return n / all; };

test('vor dem 1.7.2027 ist vom Summer Splash nichts zu sehen: keine Variante, keine Deko, kein Erfolg, kein Einstieg, kein Ticker', () => {
  const save = fresh();
  at('2027-06-30T23:59');
  assert.equal(J.zeit(M).gestartet, false);
  assert.equal(J.spawnRules().skins.some(k => k.id === 'splash'), false);
  assert.equal(splashAnteil(), 0);
  assert.notEqual(EXT.stop()?.name, 'Planschbecken');
  assert.deepEqual(erfolge(), []);
  assert.equal(EXT.dexRows(save).some(r => r.id === 'splash'), false);
  assert.equal(J.look().ids.includes(ID), false);
  assert.equal(J.look().news.some(n => /Summer Splash/.test(n)), false);
  assert.equal(J.sections().some(s => s.monat === ID), false);
  assert.equal(J.charterZiele().some(z => z.monat === ID), false);
  assert.equal(EXT.wrapped(save).some(c => c.id === 'm07-treffer'), false);
  save.questLog['m07-rutsche'] = { done: true }; save.arenaMastered['m07-hausanschluss'] = true;
  assert.equal(J.checkAchievements(save, 1).some(a => a.id.startsWith('m07-')), false, 'Erfolge gibt es erst ab dem Start');
  save.jahr = { [ID]: { sys: { nass: { christian: 9e15 } } } };
  assert.equal(J.battleMods(migrate(JSON.parse(JSON.stringify(save))), { id: 'wild', boss: null }, ['christian']).units, undefined, 'auch ein bearbeiteter Stand wirkt vorher nicht');
  setClock(null);
});

test('im Juli: Splash-Variante mit 25 % der Spawns, Overlay über dem echten Gesicht, eigene Dex-Zeile; danach keine neuen, Gefangene bleiben', () => {
  const save = fresh();
  at('2027-07-01T00:00');
  assert.deepEqual(J.spawnRules().skins.filter(k => k.id === 'splash'), [{ id: 'splash', share: 0.25 }]);
  const anteil = splashAnteil();
  assert.ok(anteil > 0.17 && anteil < 0.33, `rund 25 %: ${anteil}`);
  assert.deepEqual(EXT.dexRows(save).filter(r => r.id === 'splash').map(r => [r.name, r.has, r.only]), [['Splash', [], null]], 'Dex-Zeile im Fenster, alle fünf Rüther möglich');
  catchReward(save, 'viktor', 'selten', 5, 'splash');
  const inst = save.box.at(-1);
  assert.equal(inst.skin, 'splash');
  assert.equal(skinClass(inst.skin, inst.id), ' x-skin x-splash x-splash-viktor');
  assert.deepEqual(skinDex(save, 'splash'), ['viktor']);
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).box.at(-1).skin, 'splash', 'übersteht Speichern und Laden');
  at('2027-07-31T23:59'); assert.ok(splashAnteil() > 0.17);
  at('2027-08-01T00:00');
  assert.equal(splashAnteil(), 0, 'nach dem 31.7. keine neuen');
  assert.deepEqual(EXT.dexRows(save).filter(r => r.id === 'splash').map(r => r.has), [['viktor']], 'die Dex-Zeile bleibt, weil einer gefangen ist');
  assert.equal(EXT.dexRows(fresh()).some(r => r.id === 'splash'), false, 'ohne Fang verschwindet die Zeile wieder');
  // das Overlay: eigenes Bild, 64×64, die Mitte (das Gesicht) bleibt frei
  const css = readFileSync(new URL('css/jahr/m07-splash-b.css', root), 'utf8');
  assert.match(css, /\.x-splash::before \{ background-image: url\(\.\.\/\.\.\/art\/jahr\/m07-splash\/b\/skin-splash\.png\); \}/);
  setClock(null);
});

test('Deko im Juli: Planschbecken statt Dosenbier-Stops, Ticker, Sprüche, Banner; nach dem 31.7. ist sie weg', () => {
  fresh();
  at('2027-07-02T10:00');
  const stop = EXT.stop();
  assert.deepEqual([stop.name, stop.icon, stop.cooling], ['Planschbecken', 'art/jahr/m07-splash/b/icon-planschbecken.png', 'Das Becken läuft noch voll.']);
  assert.ok(stop.say.length >= 4 && stop.fee == null && stop.mult == null, 'nur das Aussehen, keine Gebühr, kein Bonus');
  const L = J.look();
  assert.ok(L.ids.includes(ID));
  assert.ok(L.news.some(n => /Hildegard ruft das größte Wasserfest Hagens aus/.test(n)) && L.news.some(n => /keine Genehmigung/.test(n)));
  assert.equal(L.news.some(n => /Wasserpistolen|Viktor/.test(n)), false, 'Zeilen zu späteren Missionen kommen erst an deren Termin');
  at('2027-07-05T00:00'); assert.ok(J.look().news.some(n => /Wasserpistolen/.test(n)) && !J.look().news.some(n => /Viktor/.test(n)));
  at('2027-07-10T00:00'); assert.ok(J.look().news.some(n => /Viktor/.test(n)));
  const said = new Set(); for (let i = 0; i < 300; i++) { said.add(pickLine('hildegard', 'fight')); said.add(pickLine('viktor', 'appear')); }
  assert.ok(said.has('Eine Genehmigung brauche ich nicht. Ich bin die Genehmigung.') && said.has('Ich bleibe trocken. Aus Prinzip.') && said.has('Familientreffen. Jetzt.'), 'Splash-Sprüche mischen sich unter die alten');
  assert.deepEqual(Object.keys(welt.mix()).sort(), RUETHERS.map(r => r.id).sort(), 'jeder der fünf hat Sprüche');
  assert.deepEqual(welt.banner(J.zeit(M), J.apiFor(M)), { title: 'Hagener Summer Splash', face: 'hildegard' });
  assert.equal(welt.shop, undefined); assert.equal(welt.price, undefined);
  at('2027-08-01T00:00');
  assert.notEqual(EXT.stop()?.name, 'Planschbecken');
  assert.equal(J.look().ids.includes(ID), false);
  assert.equal(J.look().news.some(n => /Summer Splash/.test(n)), false);
  const nach = new Set(); for (let i = 0; i < 300; i++) nach.add(pickLine('viktor', 'appear'));
  assert.equal(nach.has('Ich bleibe trocken. Aus Prinzip.'), false);
  assert.equal(J.sections().some(s => s.monat === ID), false, 'kein Einstieg zu den Wasserbomben mehr');
  setClock(null);
});

test('Erfolge: alle sechs des Plans; jeder erscheint erst, wenn seine Mission da ist, und bleibt nach dem Fenster', () => {
  const save = fresh();
  at('2027-07-01T08:00'); assert.deepEqual(erfolge(), ['m07-rutsche-gebaut', 'm07-splash-koenig', 'm07-hildegard-zahlt']);
  at('2027-07-09T23:59'); assert.equal(erfolge().includes('m07-trocken'), false);
  at('2027-07-10T00:00'); assert.equal(erfolge().includes('m07-trocken'), true);
  at('2027-07-15T00:00'); assert.equal(erfolge().includes('m07-schaumparty'), true);
  at('2027-07-24T23:59'); assert.equal(erfolge().includes('m07-tretboot-koenig'), false);
  // eine Mission, die es noch nicht gibt, kann auch ein bearbeiteter Stand nicht einlösen
  save.questLog['m07-tretboot'] = { done: true };
  assert.deepEqual(J.checkAchievements(save, 5), []);
  at('2027-07-25T00:00');
  assert.deepEqual(erfolge(), ['m07-rutsche-gebaut', 'm07-trocken', 'm07-schaumparty', 'm07-tretboot-koenig', 'm07-splash-koenig', 'm07-hildegard-zahlt']);
  assert.deepEqual(EXT.achievements().filter(a => a.id.startsWith('m07-')).map(a => a.name), ['Rutsche gebaut', 'Trocken geblieben', 'Schaumparty', 'Tretboot-König', 'Splash-König', 'Hildegard zahlt']);
  assert.equal(EXT.achievements().some(a => 'when' in a), false);
  assert.deepEqual(J.checkAchievements(save, 6).map(a => a.id), ['m07-tretboot-koenig']);
  // jede Bedingung einzeln
  const sats = save.sats;
  save.questLog['m07-rutsche'] = { done: true };
  assert.deepEqual(J.checkAchievements(save, 7).map(a => a.id), ['m07-rutsche-gebaut']);
  assert.equal(save.sats - sats, 50);
  save.questLog['m07-nass'] = { done: true };
  assert.deepEqual(J.checkAchievements(save, 8).map(a => a.id), ['m07-trocken']);
  save.questLog['m07-bierdusche'] = { done: true };
  assert.deepEqual(J.checkAchievements(save, 9).map(a => a.id), ['m07-schaumparty']);
  save.questLog['m07-splash'] = { done: true }; save.questLog['m07-sale'] = { done: true }; save.questLog['m07-aqua'] = { done: true };
  assert.deepEqual(J.checkAchievements(save, 10), [], 'der Splash-König hängt nicht am Finale, sondern an den Wasserbomben');
  J.apiFor(M).state.krone = 1; assert.deepEqual(J.checkAchievements(save, 11), []);
  J.apiFor(M).state.krone = 2; assert.deepEqual(J.checkAchievements(save, 12).map(a => a.id), ['m07-splash-koenig']);
  save.arenaLevels['m07-hausanschluss'] = 5; assert.deepEqual(J.checkAchievements(save, 13), [], 'Level 5 erreicht ist noch nicht gemeistert');
  save.arenaMastered['m07-hausanschluss'] = true; assert.deepEqual(J.checkAchievements(save, 14).map(a => a.id), ['m07-hildegard-zahlt']);
  assert.deepEqual(J.checkAchievements(save, 15), [], 'jeder nur einmal');
  // nach dem Fenster bleiben sie sichtbar und prüfbar (die Arena bleibt ja auch)
  at('2027-09-15T12:00');
  assert.equal(erfolge().length, 6);
  const spaet = fresh(); spaet.arenaMastered['m07-hausanschluss'] = true;
  assert.deepEqual(J.checkAchievements(spaet, 20).filter(a => a.id.startsWith('m07-')).map(a => a.id), ['m07-hildegard-zahlt']);
  setClock(null);
});

test('Dateien: jedes Bild, das Code und CSS nennen, liegt in art/jahr/m07-splash/b; die CSS bleibt in ihren Grenzen', () => {
  const css = readFileSync(new URL('css/jahr/m07-splash-b.css', root), 'utf8');
  const urls = [...css.matchAll(/url\(([^)]+)\)/g)].map(m => m[1]);
  assert.ok(urls.length >= 6);
  for (const u of urls) { assert.match(u, /^\.\.\/\.\.\/art\/jahr\/m07-splash\/b\/[\w-]+\.png$/); assert.ok(existsSync(fileURLToPath(new URL(u.replace('../../', ''), root))), `${u} fehlt`); }
  for (const n of ['deco-fontaene', 'deco-kanone', 'deco-spritzer', 'nass', 'skin-splash']) assert.ok(urls.some(u => u.endsWith(`/${n}.png`)), `CSS nutzt ${n}.png`);
  // Wasserfontänen an den Markern, Wasserkanone an der Haunebu, Wasser über dem Bildschirm, tropfende Rüther, Bühne unter Wasser
  for (const s of ['.spawn-icon::after', '.haunebu-fab::before', '.flight .fl-body::after', '.m07b-spritzer', '.m07b-nass-viktor', '[data-arena="m07-hausanschluss"] .fx:has(.fx-prop.path-bar-on-me)::before']) assert.ok(css.includes(s), `CSS: ${s}`);
  // jede Regel beginnt mit .m07b-, .x-splash, body[data-jahr~="m07-splash"] oder der eigenen Arena (sie bleibt nach dem Juli)
  const ohne = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes [\w-]+ \{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '').replace(/@media[^{]+\{/g, '');
  for (const sel of ohne.split('}').map(r => r.split('{')[0].trim()).filter(Boolean).flatMap(s => s.split(/,\s*(?![^(]*\))/)).map(s => s.trim()).filter(Boolean))
    assert.match(sel, /^(\.m07b-|\.x-splash|body\[data-jahr~="m07-splash"\]|#screen-battle\[data-arena="m07-hausanschluss"\]|\[class\*="m07b-nass-"\])/, `Selektor ${sel}`);
  for (const p of ['boss-zaehler', 'bg-hausanschluss', 'fx-tropfen', 'fx-rechnung', 'fx-rohr', 'fx-kalk', 'icon-planschbecken', 'icon-bombe', 'icon-schirm', 'splash.py'].map(n => `art/jahr/m07-splash/b/${n}${n.includes('.') ? '' : '.png'}`)) assert.ok(existsSync(fileURLToPath(new URL(p, root))), `${p} fehlt`);
  assert.ok(existsSync(fileURLToPath(new URL('art/fx-handbag.png', root))), 'Hildegards Handtasche (vorhandenes Requisit) für „Hildegard zahlt das Wasser“');
  // die Dateien des Monats laufen in Node und kommen ohne DOM auf oberster Ebene aus
  for (const f of ['js/jahr/m07-splash/welt.js', 'js/jahr/m07-splash/b/bomben.js', 'js/jahr/m07-splash/b/screen.js']) {
    const src = readFileSync(new URL(f, root), 'utf8');
    assert.ok(/^export /m.test(src), `${f} hat ein export`);
    assert.equal(/new Date\(\)|Date\.now\(\)/.test(src), false, `${f}: Zeit nur über die Event-Uhr`);
    assert.equal(/Object\.groupBy|Promise\.withResolvers|\.isSubsetOf|\.union\(/.test(src), false, `${f}: Node 20`);
  }
});
