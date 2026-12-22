// Alaaf & Ahoi, Agent B: Zeitfenster und Deko. Vor dem 1.2. ist nichts sichtbar, im Karneval und an der Ostsee das Richtige, danach
// bleibt nur, was der Plan dauerhaft nennt. Dazu Kostüme (Overlay über dem echten Gesicht, Spawn-Anteil, Dex-Zeile), Erfolge, Wrapped, Bilder.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT, skinClass } from '../../js/ext.js';
import { RUETHERS, pickLine } from '../../js/data.js';
import { emptySaveV3, catchReward, skinDex, migrate } from '../../js/progress.js';
import { updateSpawns } from '../../js/spawn.js';
import { itemX, skinCls } from '../../js/xmas.js';
import { datei } from './hilfe.mjs';

const M = J.monat('m02-alaaf'), POS = { lat: 51, lon: 7 };
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => {}, toast: t => log.push(t), popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => POS });
  return log;
}
// alles, was der Monat gerade zeigt (ohne die dauerhaften Teile). Nur der Februar: Am 31.1. läuft noch der Januar, am 1.3. schon der März, und
// beide zeigen zu Recht ihr Eigenes. Shop, Deko, Einstiege, Varianten und Dex-Zeilen tragen ihren Monat, den Stop erkennt man am eigenen Namen
const meins = k => EXT.skins[k.id].jahr === M.id, eigenerStop = n => (['Kölsch-Bude', 'Fischbude'].includes(n) ? n : null);
const bild = save => ({ look: J.look().looks, stop: eigenerStop(EXT.stop()?.name), item: EXT.item('supercoin')?.name ?? null, skins: J.spawnRules().skins.filter(meins).map(k => k.id), double: J.spawnRules().double,
  shop: EXT.shop(save).filter(i => i.jahr === M.id).map(i => i.id), deko: J.deco(POS).filter(d => d.jahr === M.id).map(d => d.id), dex: EXT.dexRows(save).filter(meins).map(r => r.id), sections: J.sections().filter(s => s.monat === M.id).length });
const NICHTS = { look: [], stop: null, item: null, skins: [], double: false, shop: [], deko: [], dex: [], sections: 0 };

test('Zeitfenster: vor dem 1.2. unsichtbar, Karneval 1.–9.2., Aschermittwoch ist alles vorbei, Ostsee 11.–28.2., danach ist die Deko weg', () => {
  const save = fresh(); env(save);
  at('2027-01-31T23:59');
  assert.deepEqual(bild(save), NICHTS);
  assert.deepEqual([J.look().ids.includes('m02-alaaf'), EXT.achievements().some(a => a.id.startsWith('m02-')), J.arenasNow().some(a => a.jahr === 'm02-alaaf'), J.sperren(save).kampf, J.bossDef('stefan').charged.length, EXT.wrapped(save).some(c => c.id.startsWith('m02-'))],
    [false, false, false, {}, 4, false]);
  at('2027-02-01T00:00');
  assert.deepEqual(bild(save), { look: ['karneval'], stop: 'Kölsch-Bude', item: 'Strüßjer', skins: ['jeck'], double: false, shop: ['m02-kamellecode'], deko: ['m02-moshe', 'm02-nubbel'], dex: ['jeck'], sections: 1 });
  assert.deepEqual(J.look().ids, ['m02-alaaf']);
  at('2027-02-07T12:00'); assert.equal(bild(save).double, true, 'Veedelszoch: doppelt so viele Spawns, ein Viertel davon Jecke');
  at('2027-02-08T00:00'); assert.equal(bild(save).double, false);
  at('2027-02-09T23:59'); assert.deepEqual([bild(save).look, bild(save).stop, bild(save).skins], [['karneval'], 'Kölsch-Bude', ['jeck']]);
  at('2027-02-10T00:00');
  assert.deepEqual(bild(save), { ...NICHTS, look: ['kater'], sections: 1 }, 'Aschermittwoch: Deko weg, Dosenbier-Stops wie immer, nur der Kater');
  at('2027-02-11T00:00');
  assert.deepEqual(bild(save), { ...NICHTS, look: ['ostsee'], stop: 'Fischbude', skins: ['ostsee'], deko: ['m02-moewe0', 'm02-moewe1', 'm02-moewe2'], dex: ['ostsee'] });
  assert.equal(J.deco(POS).some(d => d.tap), false, 'die Möwen sind nur Deko');
  at('2027-02-28T23:59'); assert.equal(bild(save).stop, 'Fischbude');
  at('2027-03-01T00:00');
  assert.deepEqual(bild(save), NICHTS);
  assert.deepEqual([J.look().ids.includes('m02-alaaf'), EXT.achievements().filter(a => a.id.startsWith('m02-')).length, J.arenasNow().filter(a => a.jahr === 'm02-alaaf').map(a => a.id)], [false, 6, ['m02-seebruecke']], 'es bleiben Erfolge und die Seebrücke');
});

test('Stops, Artikel, Ticker, Sprüche, Banner: Kölsch-Bude und Fischbude mit eigenem Bild und Sprüchen, Strüßjer statt Super-Münze', () => {
  const save = fresh(); env(save);
  at('2027-02-02T12:00');
  let st = EXT.stop();
  assert.deepEqual([st.name, st.icon, st.cooling, st.say.length >= 3, st.mult, st.fee], ['Kölsch-Bude', 'art/jahr/m02-alaaf/b/icon-koelsch.png', 'Der Köbes zapft noch.', true, undefined, undefined]);
  assert.deepEqual(itemX('supercoin', false), { name: 'Strüßjer', desc: 'Ein Wurf mit +50 % Fangchance. Wird beim Treffer verbraucht. Frisch vom Zoch.', src: 'art/jahr/m02-alaaf/b/icon-struessjer.png' });
  assert.equal(itemX('lockmodul', false), null);
  assert.ok(J.look().news.includes('Eilmeldung: Der Köbes fragt nicht. Er stellt hin.'));
  const said = new Set(); for (let i = 0; i < 300; i++) said.add(pickLine('hildegard', 'fight'));
  assert.ok(said.has('Junge, du hast genug!') && said.size > 1, 'Karnevals-Sprüche mischen sich unter die alten');
  assert.deepEqual(M.b.banner(J.zeit(M)), { title: 'Alaaf & Ahoi', face: 'hildegard' }, 'ohne eigene Zeile meldet der Rahmen neue Missionen');
  at('2027-02-04T09:00'); assert.equal(M.b.banner(J.zeit(M)).line, 'Weiberfastnacht: Die Krawatten sind fällig.');
  at('2027-02-07T09:00'); assert.match(M.b.banner(J.zeit(M)).line, /Veedelszoch/);
  at('2027-02-10T09:00');
  assert.equal(M.b.banner(J.zeit(M)).line, 'Aschermittwoch. Alles vorbei. Es gibt Fisch.');
  assert.ok(J.look().news.includes('Aschermittwoch: Christian fastet Dosenbier bis Ostern.'));
  at('2027-02-12T12:00');
  st = EXT.stop();
  assert.deepEqual([st.name, st.icon, st.cooling], ['Fischbude', 'art/jahr/m02-alaaf/b/icon-fischbude.png', 'Der Backfisch brutzelt noch.']);
  assert.equal(EXT.item('supercoin'), null, 'an der Ostsee heißt die Super-Münze wieder wie immer');
  assert.deepEqual(M.b.banner(J.zeit(M)), { title: 'Alaaf & Ahoi', face: 'art/boss-stefan.png' });
  assert.ok(J.look().news.some(n => n.includes('Rubberts')));
  const texte = [...M.b.stops({ teil: { zingst: true }, tag: {} }).say, ...J.look().news].join(' ');
  assert.equal(/schmutz|dreck|verdorben|ekel|widerlich|Hygiene/i.test(texte), false, 'Witze auf den Geschmack der Rubberts, nichts über die Betriebe');
});

test('Kartendeko: Moshe läuft als Händler herum (alle zehn Minuten woanders, nie weit weg), der Nubbel hängt, bis er verbrannt ist', () => {
  const save = fresh(), log = env(save);
  at('2027-02-02T12:00');
  const a = J.deco(POS).find(d => d.id === 'm02-moshe');
  at('2027-02-02T12:11');
  const b = J.deco(POS).find(d => d.id === 'm02-moshe');
  assert.notDeepEqual([a.lat, a.lon], [b.lat, b.lon]);
  for (const d of [a, b]) { const m = J.meter(POS, d); assert.ok(m > 60 && m < 80, `rund 70 m entfernt: ${m}`); assert.match(d.html, /sprites\/moshe\.png/); }
  const nubbel = J.deco(POS).find(d => d.id === 'm02-nubbel');
  J.decoTap(nubbel);
  assert.equal(log.length, 1);
  assert.match(log[0], /Nubbel/);
  save.questLog['m02-nubbel'] = { done: true };
  assert.deepEqual(J.deco(POS).map(d => d.id), ['m02-moshe'], 'verbrannt ist verbrannt');
  at('2027-02-15T12:00');
  for (const d of J.deco(POS)) assert.ok(J.meter(POS, d) < 120);
});

test('Kostüme: ein Viertel der Spawns im Fenster, Overlay-Klasse je Rüther über dem echten Gesicht, Dex-Zeilen „Jeck“ und „Ostsee“ bleiben', () => {
  const save = fresh(); env(save);
  const anteil = skin => { const r = J.spawnRules(); let n = 0, all = 0; for (let k = 0; k < 80; k++) for (const s of updateSpawns({ spawns: [], player: { lat: 51.3, lon: 7.4 }, arenas: [], ruethers: RUETHERS, now: 1, rng: rng(k + 1), festive: 0, skins: r.skins, weights: r.weights })) { all++; if (s.skin === skin) n++; } return n / all; };
  at('2027-02-05T10:00');
  assert.deepEqual(J.spawnRules().skins, [{ id: 'jeck', share: 0.25 }]);
  assert.ok(anteil('jeck') > 0.17 && anteil('jeck') < 0.33, `rund 25 % Jecke: ${anteil('jeck')}`);
  assert.equal(anteil('ostsee'), 0);
  at('2027-02-10T10:00'); assert.equal(anteil('jeck'), 0, 'Aschermittwoch spawnt kein Jeck mehr');
  at('2027-02-20T10:00');
  assert.deepEqual(J.spawnRules().skins, [{ id: 'ostsee', share: 0.25 }]);
  assert.ok(anteil('ostsee') > 0.17 && anteil('ostsee') < 0.33, `rund 25 % im Friesennerz: ${anteil('ostsee')}`);
  // Klassen: das Overlay hängt am Rahmen, das Gesicht (sprites/<id>.png) bleibt darunter
  const css = readFileSync(new URL('../../css/jahr/m02-alaaf-b.css', import.meta.url), 'utf8');
  for (const r of RUETHERS) {
    assert.equal(skinClass('jeck', r.id), ` x-skin x-jeck x-jeck-${r.id}`);
    assert.ok(css.includes(`.x-jeck-${r.id}::before { background-image: url(../../art/jahr/m02-alaaf/b/skin-jeck-${r.id}.png)`), `eigenes Kostüm für ${r.id}`);
  }
  assert.ok(css.includes('.x-ostsee::before { background-image: url(../../art/jahr/m02-alaaf/b/skin-ostsee.png)'));
  assert.equal(/\.x-(jeck|ostsee)[^{]*\{[^}]*(content:|display: none|visibility)/.test(css), false, 'kein Kostüm ersetzt oder versteckt das Gesicht');
  catchReward(save, 'viktor', 'selten', 3, 'jeck'); catchReward(save, 'hildegard', 'normal', 2, 'ostsee');
  assert.equal(skinCls(save.box.at(-2)), ' x-skin x-jeck x-jeck-viktor');
  assert.deepEqual([skinDex(save, 'jeck'), skinDex(save, 'ostsee')], [['viktor'], ['hildegard']]);
  at('2027-09-01T10:00');
  assert.deepEqual(EXT.dexRows(save).filter(meins).map(r => [r.id, r.name, r.has]), [['jeck', 'Jeck', ['viktor']], ['ostsee', 'Ostsee', ['hildegard']]], 'nach dem Monat bleiben die Zeilen mit Einträgen'); // im September läuft die Mosel mit ihrer eigenen Zeile
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(back.box.filter(i => i.skin).map(i => [i.id, i.skin]), [['viktor', 'jeck'], ['hildegard', 'ostsee']], 'das Kostüm übersteht das Laden');
});

test('Erfolge: Kölle Alaaf, Dreigestirn gestürzt, Nubbel verbrannt, Strandkorb-König, Satt geworden (gelogen), Möwenfutter', () => {
  const save = fresh(); env(save);
  at('2027-02-05T10:00');
  assert.deepEqual(EXT.achievements().filter(a => a.id.startsWith('m02-')).map(a => a.name), ['Kölle Alaaf', 'Dreigestirn gestürzt', 'Nubbel verbrannt', 'Strandkorb-König', 'Satt geworden (gelogen)', 'Möwenfutter']);
  const neu = () => J.checkAchievements(save, 5).map(a => a.name);
  assert.deepEqual(neu(), []);
  for (const id of ['m02-koelsch', 'm02-kamelle', 'm02-zoch']) save.questLog[id] = { done: true };
  assert.deepEqual(neu(), [], 'drei von vier Karnevals-Missionen reichen nicht');
  save.questLog['m02-nubbel'] = { done: true };
  assert.deepEqual(neu(), ['Kölle Alaaf', 'Nubbel verbrannt']);
  save.questLog['m02-tisch'] = { done: true }; save.questLog['m02-strandkorb'] = { done: true };
  assert.deepEqual(neu(), ['Strandkorb-König']);
  save.questLog['m02-abschied'] = { done: true };
  assert.deepEqual(neu(), ['Satt geworden (gelogen)']);
  save.arenaLevels['m02-seebruecke'] = 5;
  assert.deepEqual(neu(), [], 'Level 5 erreicht ist noch nicht gemeistert');
  save.arenaMastered['m02-seebruecke'] = true;
  at('2027-08-01T10:00');
  assert.deepEqual(neu(), ['Möwenfutter'], 'auch nach dem Februar: die Seebrücke bleibt');
  J.apiFor(M).state.sturz = true;
  assert.deepEqual(neu(), ['Dreigestirn gestürzt']);
  assert.deepEqual(neu(), []);
});

test('Rüther Wrapped: Kölsch im Karneval und Krawatten als Karten des Februars', () => {
  const save = fresh(); env(save);
  at('2027-12-28T12:00');
  const karten = () => EXT.wrapped(save).filter(c => c.id.startsWith('m02-'));
  assert.deepEqual(karten().map(c => [c.id, c.value]), [['m02-koelsch', 0], ['m02-krawatten', 0]]);
  Object.assign(J.apiFor(M).state, { koelsch: 37, kraenze: 3, krawatte: 9 });
  assert.deepEqual(karten(), [
    { id: 'm02-koelsch', label: 'Kölsch im Karneval', value: 37, unit: 'Kölsch', face: 'christian', note: '3 Kränze geleert. Gefragt hat der Köbes nie.' },
    { id: 'm02-krawatten', label: 'Krawatten an Weiberfastnacht', value: 9, unit: 'von 11', face: 'hildegard', note: 'Christian hat noch 70 Prozent mehr davon.' }]);
});

test('Bilder: jede Datei, die Code und CSS des Monats nennen, liegt in art/jahr/m02-alaaf/b/ (64er-Icons, 256er-Bosse, 1280×720-Kulissen)', () => {
  const css = readFileSync(new URL('../../css/jahr/m02-alaaf-b.css', import.meta.url), 'utf8');
  const urls = [...css.matchAll(/url\(\.\.\/\.\.\/([^)]+)\)/g)].map(m => m[1]);
  assert.ok(urls.length >= 15);
  for (const u of urls) assert.ok(datei(u), `${u} fehlt`);
  assert.equal(/url\((?!\.\.\/\.\.\/art\/jahr\/m02-alaaf\/b\/)/.test(css), false, 'die CSS nennt nur eigene Bilder');
  for (const sel of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(^|[\n}{])\s*([^@{}]+)\{/g)) for (const s of sel[2].split(',')) {
    const t = s.trim();
    if (!t || /^(from|to|\d+%)/.test(t)) continue;
    assert.ok(/^\.m02b-|^\.x-(jeck|ostsee)|^body\[data-jahr~="m02-alaaf"\]|^\.map-wrap\.m02b-/.test(t), `Selektor außerhalb der Aufteilung: ${t}`);
  }
  for (const f of ['icon-koelsch', 'icon-fischbude', 'icon-kamelle', 'icon-struessjer', 'nubbel', 'schere', 'fx-fischplatte', 'fx-fischbroetchen', 'fx-duftbaum', 'boss-prinz', 'boss-bauer', 'boss-jungfrau', 'boss-moewe', 'bg-altermarkt', 'bg-seebruecke', 'wagen', 'kranz', 'konfetti'])
    assert.ok(datei(`art/jahr/m02-alaaf/b/${f}.png`), f);
  assert.ok(datei('art/jahr/m02-alaaf/b/alaaf.py'), 'das Skript liegt dabei');
  setClock(null);
});
