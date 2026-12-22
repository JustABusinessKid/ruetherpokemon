// Sommerfest auf der Schanze, Agent B: Sommer-Varianten, Deko im Fenster (Eiswagen, Sonnenschirme, Wespen, heller 21.6.), Sprüche, Bilder.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT, skinClass } from '../../js/ext.js';
import { RUETHERS, LINES, pickLine } from '../../js/data.js';
import { emptySaveV3, catchReward, skinDex, migrate } from '../../js/progress.js';
import { updateSpawns } from '../../js/spawn.js';
import { datei } from './hilfe.mjs';
import * as B from '../../js/jahr/m06-sommerfest/b/schanze.js';

const M = J.monat('m06-sommerfest'), P = 'art/jahr/m06-sommerfest/b/';
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  return s;
}

test('Sommer-Rüther: 25 % der Spawns im Juni, Overlay-Klasse über dem echten Gesicht, eigene Dex-Zeile, bleibt nach dem Fenster', () => {
  const save = fresh(); J.setEnv({ getSave: () => save });
  const anteil = () => { const r = J.spawnRules(); let n = 0, all = 0; for (let k = 0; k < 80; k++) for (const s of updateSpawns({ spawns: [], player: { lat: 51.3, lon: 7.4 }, arenas: [], ruethers: RUETHERS, now: 1, rng: rng(k + 1), festive: 0, skins: r.skins, weights: r.weights })) { all++; if (s.skin === 'sommerfest') n++; } return n / all; };
  at('2027-05-31T12:00');
  assert.deepEqual([J.spawnRules().skins.filter(k => k.id === 'sommerfest'), EXT.dexRows(save).filter(r => r.id === 'sommerfest')], [[], []], 'vor dem 1.6. keine Spawns und keine Dex-Zeile');
  at('2027-06-10T12:00');
  assert.deepEqual(J.spawnRules().skins.filter(k => k.id === 'sommerfest'), [{ id: 'sommerfest', share: 0.25 }]);
  const a = anteil(); assert.ok(a > 0.15 && a < 0.35, `rund 25 %: ${a}`);
  assert.deepEqual(EXT.dexRows(save).filter(r => r.id === 'sommerfest').map(r => [r.name, r.has]), [['Sommer', []]], 'Dex-Zeile im Fenster');
  catchReward(save, 'viktor', 'selten', 5, 'sommerfest');
  assert.equal(save.box.at(-1).skin, 'sommerfest');
  assert.equal(skinClass('sommerfest', 'viktor'), ' x-skin x-sommerfest x-sommerfest-viktor');
  assert.deepEqual(skinDex(save, 'sommerfest'), ['viktor']);
  at('2027-07-05T12:00');
  assert.equal(anteil(), 0, 'nach dem Juni keine neuen');
  assert.deepEqual(EXT.dexRows(save).filter(r => r.id === 'sommerfest').map(r => r.has), [['viktor']], 'die Zeile bleibt, sobald einer gefangen ist');
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).box.at(-1).skin, 'sommerfest');
  // als Belohnung (Agent A darf die Variante nennen)
  assert.deepEqual(J.applyReward(save, M, { ruether: { rarity: 'episch', skin: 'sommerfest', id: 'micha' } }), ['Onkel Micha (Episch, Sommer)']);
});

test('Varianten sind Overlays: je Rüther ein eigenes Bild mit freiem Gesicht, die CSS nennt nur vorhandene Bilder', () => {
  const css = readFileSync(new URL('../../css/jahr/m06-sommerfest-b.css', import.meta.url), 'utf8');
  for (const r of RUETHERS) { assert.ok(css.includes(`.x-sommerfest-${r.id}::before`), r.id); assert.ok(datei(`${P}skin-sommerfest-${r.id}.png`)); }
  const urls = [...css.matchAll(/url\(\.\.\/\.\.\/([^)]+)\)/g)].map(m => m[1]);
  assert.ok(urls.length >= 12);
  for (const u of urls) assert.ok(datei(u), `${u} fehlt`);
  assert.equal(/url\((?!\.\.\/\.\.\/)/.test(css), false, 'Bildadressen relativ zur eigenen Datei');
  // nur eigene Klassen: .m06b-…, die Variante und Regeln unter body[data-jahr~="m06-sommerfest"]
  const selektoren = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '').replace(/@media[^{]+\{/g, '').split('}').map(b => b.split('{')[0].trim()).filter(Boolean).flatMap(x => x.split(','));
  for (const sel of selektoren) assert.match(sel.trim(), /^(\.m06b-|\.x-sommerfest|body\[data-jahr~="m06-sommerfest"\])/, sel);
  // Sonnenschirme an den Markern, Wespen um Ramonas M&Ms, heller Abend
  assert.match(css, /\.spawn-icon::after[^}]+deko-schirm\.png/);
  assert.match(css, /ramona\.png[^}]+fx-mms\.png[^}]+deko-wespe\.png/s);
  assert.match(css, /\[data-jahr~="sommerabend"\] \.leaflet-tile-pane/);
});

test('Am 21.6., dem längsten Tag, bleibt die Karte bis 23 Uhr hell; sonst kommt die Abendstimmung um 22 Uhr', () => {
  const look = s => { at(s); return J.look().looks; };
  assert.deepEqual(look('2027-06-20T21:59'), ['sommertag']);
  assert.deepEqual(look('2027-06-20T22:00'), ['sommerabend']);
  assert.deepEqual(look('2027-06-21T22:30'), ['sommertag'], 'längster Tag: um halb elf noch hell');
  assert.deepEqual(look('2027-06-21T23:00'), ['sommerabend']);
  assert.deepEqual(look('2027-06-22T04:59'), ['sommerabend']);
  assert.deepEqual(look('2027-06-22T05:00'), ['sommertag']);
  assert.deepEqual([J.zeit(M).tag.laengster, look('2027-07-01T22:30')], [false, []], 'nach dem Juni nichts mehr');
  at('2027-06-21T12:00'); assert.equal(J.zeit(M).tag.laengster, true);
  assert.equal(J.look().ids.includes('m06-sommerfest'), true);
});

test('Eiswagen statt Dosenbier-Stops (Dosen gibt es dort weiter), Sommer-Sprüche nur im Fenster', () => {
  const save = fresh(); J.setEnv({ getSave: () => save });
  // am 31.5. läuft noch der Mai (Bierzelt-Stops, Mai-Sprüche): geprüft wird, dass nichts davon vom Sommerfest kommt
  const sommer = Object.values(M.b.mix()).flatMap(x => Object.values(x).flat());
  const gemischt = () => Object.values(J.lineMix() || {}).flatMap(x => Object.values(x).flat());
  at('2027-05-31T12:00');
  assert.deepEqual([EXT.stop()?.name === 'Eiswagen', gemischt().filter(t => sommer.includes(t))], [false, []]);
  at('2027-06-05T12:00');
  const s = EXT.stop();
  assert.deepEqual([s.name, s.icon, s.cooling], ['Eiswagen', `${P}icon-eiswagen.png`, 'Das Eis muss erst nachfrieren.']);
  assert.ok(datei(s.icon) && s.say.length >= 2 && s.fee == null && s.mult == null);
  assert.equal(B.QUELLE.stop.dosen, 1);
  for (const r of RUETHERS) { const mix = M.b.mix()[r.id]; assert.ok(mix.fight.length && mix.appear.length, r.id); for (const k of Object.keys(mix)) assert.ok(LINES[r.id][k], `${r.id}.${k} gibt es als Spruchart`); }
  const said = new Set(); for (let i = 0; i < 300; i++) said.add(pickLine('ramona', 'fight'));
  assert.ok(said.has('Die Wespen wollen nur meine M&Ms.'), 'Sommer-Sprüche mischen sich unter die alten');
  at('2027-07-02T12:00'); J.look();
  assert.deepEqual([EXT.stop()?.name === 'Eiswagen', gemischt().filter(t => sommer.includes(t))], [false, []], 'nach dem Fest kein Eiswagen und keine Sommer-Sprüche mehr (im Juli stehen die Stops des Summer Splash)');
  const danach = new Set(); for (let i = 0; i < 300; i++) danach.add(pickLine('ramona', 'fight'));
  assert.equal(danach.has('Die Wespen wollen nur meine M&Ms.'), false);
});

test('Bilder: alle Stücke in drei Stufen, alle Materialien, Kulissen; nichts für die Schanze hängt an einem Bild, das fehlt', () => {
  for (const s of B.IDS) for (const lv of [1, 2, 3]) assert.ok(datei(`${P}st-${s}-${lv}.png`), `${s} ${lv}`);
  for (const k of [...Object.keys(B.MATERIAL), 'selten']) assert.ok(datei(`${P}mat-${k}.png`), k);
  for (const f of ['bg-schanze', 'bg-grillplatz', 'boss-tisch', 'deko-schirm', 'deko-wespe', 'icon-eiswagen']) assert.ok(datei(`${P}${f}.png`), f);
  for (const s of B.IDS) assert.ok(datei(`sprites/${B.STUECKE[s].pflege.face}.png`), 'wer die Pflege nötig macht, hat ein echtes Gesicht');
  setClock(null);
});
