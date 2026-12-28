// Ostsee-Kur in Zingst (m05-zingst): Zeitfenster und Deko. Vor dem 11.5. ist nichts sichtbar, vom 11. bis zum 28.5. das Richtige, danach
// bleibt nur, was der Plan dauerhaft nennt. Dazu der Friesennerz (Overlay über dem echten Gesicht, Spawn-Anteil, Dex-Zeile), Erfolge, Bilder.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT, skinClass } from '../../js/ext.js';
import { RUETHERS, pickLine } from '../../js/data.js';
import { emptySaveV3, catchReward, skinDex, migrate } from '../../js/progress.js';
import { updateSpawns } from '../../js/spawn.js';
import { skinCls } from '../../js/xmas.js';
import { datei } from './hilfe.mjs';

const M = J.monat('m05-zingst'), POS = { lat: 51, lon: 7 };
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
// alles, was die Kur gerade zeigt (ohne die dauerhaften Teile). Nur die Kur: Daneben läuft der Mai (m05-mai) und zeigt zu Recht sein Eigenes.
// Deko, Einstiege, Varianten und Dex-Zeilen tragen ihren Monat, Stop und Look erkennt man am eigenen Namen
const meins = k => EXT.skins[k.id].jahr === M.id;
const bild = save => ({ look: J.look().looks.filter(l => l === 'ostsee'), stop: EXT.stop()?.name === 'Fischbude' ? 'Fischbude' : null, skins: J.spawnRules().skins.filter(meins).map(k => k.id),
  shop: EXT.shop(save).filter(i => i.jahr === M.id).map(i => i.id), deko: J.deco(POS).filter(d => d.jahr === M.id).map(d => d.id), dex: EXT.dexRows(save).filter(meins).map(r => r.id), sections: J.sections().filter(s => s.monat === M.id).length });
const NICHTS = { look: [], stop: null, skins: [], shop: [], deko: [], dex: [], sections: 0 };

test('Zeitfenster: vor dem 11.5. unsichtbar (auch im Februar, wo die Kur im ersten Plan lag), Ostsee 11.–28.5., danach ist die Deko weg', () => {
  const save = fresh(); env(save);
  for (const tag of ['2027-02-11T00:00', '2027-02-20T12:00', '2027-03-01T00:00', '2027-05-01T12:00', '2027-05-10T23:59']) {
    at(tag);
    assert.deepEqual(bild(save), NICHTS, tag);
    assert.deepEqual([J.look().ids.includes('m05-zingst'), EXT.achievements().some(a => ['m02-strandkorbkoenig', 'm02-satt', 'm02-moewenfutter'].includes(a.id)), J.arenasNow().some(a => a.jahr === 'm05-zingst'), J.bossDef('stefan').charged.length],
      [false, false, false, 4], tag);
  }
  at('2027-05-11T00:00');
  assert.deepEqual(bild(save), { ...NICHTS, look: ['ostsee'], stop: 'Fischbude', skins: ['ostsee'], deko: ['m02-moewe0', 'm02-moewe1', 'm02-moewe2'], dex: ['ostsee'] });
  assert.deepEqual(J.look().ids, ['m05-zingst', 'm05-mai'], 'die Kur läuft neben dem Mai und steht davor');
  assert.equal(J.deco(POS).filter(d => d.jahr === M.id).some(d => d.tap), false, 'die Möwen sind nur Deko');
  for (const d of J.deco(POS).filter(x => x.jahr === M.id)) { assert.ok(J.meter(POS, d) < 120); assert.match(d.cls, /^m05z-moewe m05z-m[012]$/); }
  at('2027-05-28T23:59'); assert.deepEqual(bild(save), { ...NICHTS, look: ['ostsee'], stop: 'Fischbude', skins: ['ostsee'], deko: ['m02-moewe0', 'm02-moewe1', 'm02-moewe2'], dex: ['ostsee'] });
  at('2027-05-29T00:00');
  assert.deepEqual(bild(save), NICHTS);
  assert.deepEqual([J.look().ids, EXT.achievements().filter(a => M.b.achievements.some(x => x.id === a.id)).length, J.arenasNow().filter(a => a.jahr === 'm05-zingst').map(a => a.id), J.bossDef('stefan').charged.length],
    [['m05-mai'], 3, ['m02-seebruecke'], 5], 'es bleiben Erfolge, die Seebrücke und die Stefan-Ergänzungen');
  setClock(null);
});

test('Stops, Ticker, Sprüche, Banner: Fischbude mit eigenem Bild und Sprüchen, die Super-Münze heißt wie immer', () => {
  const save = fresh(); env(save);
  at('2027-05-12T12:00');
  const st = EXT.stop();
  assert.deepEqual([st.name, st.icon, st.cooling, st.say.length >= 3, st.mult, st.fee], ['Fischbude', 'art/jahr/m02-alaaf/b/icon-fischbude.png', 'Der Backfisch brutzelt noch.', true, undefined, undefined]);
  assert.ok(datei(st.icon));
  assert.equal(EXT.item('supercoin'), null, 'an der Ostsee heißt die Super-Münze wie immer');
  assert.deepEqual(M.b.banner(J.zeit(M)), { title: 'Ostsee-Kur in Zingst', face: 'art/boss-stefan.png' }, 'ohne eigene Zeile meldet der Rahmen neue Missionen');
  const news = J.look().news;
  for (const n of M.b.news()) assert.ok(news.includes(n), n);
  assert.ok(news.some(n => n.includes('Rubberts')) && news.some(n => /Bollerwagen|Jobcenter/.test(n)), 'der Ticker mischt Kur und Mai');
  const said = new Set(); for (let i = 0; i < 400; i++) said.add(pickLine('hildegard', 'appear'));
  assert.ok(said.has('Zieht euch was an, hier zieht es!') && said.size > 1, 'die Sprüche der Kur mischen sich unter die alten');
  const texte = [...st.say, ...M.b.news(), ...Object.values(M.b.mix()).flatMap(k => Object.values(k).flat())].join(' ');
  assert.equal(/schmutz|dreck|verdorben|ekel|widerlich|Hygiene/i.test(texte), false, 'Witze auf den Geschmack der Rubberts, nichts über die Betriebe');
  assert.equal(/Karneval|Alaaf|Februar|Fasten|Aschermittwoch|Winter|Schnee|Glühwein/i.test(texte), false, 'nichts mehr aus dem Februar');
  setClock(null);
});

test('Friesennerz: ein Viertel der Spawns im Fenster, Overlay über dem echten Gesicht, die Dex-Zeile „Ostsee“ bleibt', () => {
  const save = fresh(); env(save);
  const anteil = skin => { const r = J.spawnRules(); let n = 0, all = 0; for (let k = 0; k < 80; k++) for (const s of updateSpawns({ spawns: [], player: { lat: 51.3, lon: 7.4 }, arenas: [], ruethers: RUETHERS, now: 1, rng: rng(k + 1), festive: 0, skins: r.skins, weights: r.weights })) { all++; if (s.skin === skin) n++; } return n / all; };
  at('2027-02-20T10:00'); assert.deepEqual([J.spawnRules().skins.filter(meins), anteil('ostsee')], [[], 0], 'im Februar spawnt kein Friesennerz mehr');
  at('2027-05-20T10:00');
  assert.deepEqual(J.spawnRules().skins, [{ id: 'ostsee', share: 0.25 }, { id: 'vatertag', share: 0.2 }], 'daneben der Strohhut des Mai');
  assert.ok(anteil('ostsee') > 0.17 && anteil('ostsee') < 0.33, `rund 25 % im Friesennerz: ${anteil('ostsee')}`);
  assert.ok(anteil('vatertag') > 0.1 && anteil('vatertag') < 0.3, `der Anteil des Mai bleibt daneben: ${anteil('vatertag')}`);
  at('2027-05-29T10:00'); assert.equal(anteil('ostsee'), 0, 'nach der Kur spawnt keiner mehr');
  // Klassen: das Overlay hängt am Rahmen, das Gesicht (sprites/<id>.png) bleibt darunter
  const css = readFileSync(new URL('../../css/jahr/m05-zingst.css', import.meta.url), 'utf8');
  for (const r of RUETHERS) assert.equal(skinClass('ostsee', r.id), ` x-skin x-ostsee x-ostsee-${r.id}`);
  assert.ok(css.includes('.x-ostsee::before { background-image: url(../../art/jahr/m02-alaaf/b/skin-ostsee.png)'));
  assert.equal(/\.x-ostsee[^{]*\{[^}]*(content:|display: none|visibility)/.test(css), false, 'der Friesennerz ersetzt oder versteckt das Gesicht nicht');
  catchReward(save, 'hildegard', 'normal', 2, 'ostsee');
  assert.equal(skinCls(save.box.at(-1)), ' x-skin x-ostsee x-ostsee-hildegard');
  assert.deepEqual([skinDex(save, 'ostsee'), EXT.skins.ostsee.jahr], [['hildegard'], 'm05-zingst']);
  at('2027-10-15T10:00');
  assert.deepEqual(EXT.dexRows(save).filter(meins).map(r => [r.id, r.name, r.has]), [['ostsee', 'Ostsee', ['hildegard']]], 'nach der Kur bleibt die Zeile mit Einträgen');
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(back.box.filter(i => i.skin).map(i => [i.id, i.skin]), [['hildegard', 'ostsee']], 'der Friesennerz übersteht das Laden');
  setClock(null);
});

test('Erfolge: Strandkorb-König, Satt geworden (gelogen), Möwenfutter; im Jahresrückblick hat die Kur keine Karte', () => {
  const save = fresh(); env(save);
  const meine = list => list.filter(a => M.b.achievements.some(x => x.id === a.id)).map(a => a.name);
  const neu = () => meine(J.checkAchievements(save, 5));
  for (const id of ['m02-tisch', 'm02-strandkorb', 'm02-abschied']) save.questLog[id] = { done: true };
  at('2027-05-10T23:59'); assert.deepEqual([meine(EXT.achievements()), neu()], [[], []], 'vor der Kur gibt es die Erfolge nicht, auch nicht mit Missionen im Stand');
  save.questLog = {};
  at('2027-05-12T10:00');
  assert.deepEqual(meine(EXT.achievements()), ['Strandkorb-König', 'Satt geworden (gelogen)', 'Möwenfutter']);
  assert.deepEqual(M.b.achievements.map(a => a.id), ['m02-strandkorbkoenig', 'm02-satt', 'm02-moewenfutter'], 'die Kennungen aus dem Februar bleiben');
  assert.deepEqual(neu(), []);
  save.questLog['m02-tisch'] = { done: true }; save.questLog['m02-strandkorb'] = { done: true };
  assert.deepEqual(neu(), ['Strandkorb-König']);
  save.questLog['m02-abschied'] = { done: true };
  assert.deepEqual(neu(), ['Satt geworden (gelogen)']);
  save.arenaLevels['m02-seebruecke'] = 5;
  assert.deepEqual(neu(), [], 'Level 5 erreicht ist noch nicht gemeistert');
  save.arenaMastered['m02-seebruecke'] = true;
  at('2027-08-01T10:00');
  assert.deepEqual(neu(), ['Möwenfutter'], 'auch nach dem Mai: die Seebrücke bleibt');
  assert.deepEqual(neu(), []);
  at('2027-12-28T12:00');
  assert.deepEqual([M.b.wrapped(), EXT.wrapped(save).filter(c => c.id.startsWith('m02-')).map(c => c.id)], [[], ['m02-koelsch', 'm02-krawatten']], 'die zwei Karten mit dem Kürzel m02 sind die des Karnevals');
  setClock(null);
});

test('Bilder: jede Datei, die Code und CSS der Kur nennen, liegt weiter in art/jahr/m02-alaaf/b/; die CSS hält die Aufteilung ein', () => {
  const css = readFileSync(new URL('../../css/jahr/m05-zingst.css', import.meta.url), 'utf8'), html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  const urls = [...css.matchAll(/url\(\.\.\/\.\.\/([^)]+)\)/g)].map(m => m[1]);
  assert.deepEqual(urls, ['art/jahr/m02-alaaf/b/skin-ostsee.png', 'art/jahr/m02-alaaf/b/moewe-flug.png', 'art/jahr/m02-alaaf/b/strandkorb.png']);
  for (const u of urls) assert.ok(datei(u), `${u} fehlt`);
  for (const sel of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(^|[\n}{])\s*([^@{}]+)\{/g)) for (const s of sel[2].split(',')) {
    const t = s.trim();
    if (!t || /^(from|to|\d+%)/.test(t)) continue;
    assert.ok(/^\.m05z-|^\.x-ostsee|^body\[data-jahr~="m05-zingst"\]/.test(t), `Selektor außerhalb der Aufteilung: ${t}`);
  }
  assert.match(css, /body\[data-jahr~="m05-zingst"\]\[data-jahr~="ostsee"\] \.arena-icon::before/, 'Strandkörbe an den Arenen hängen am Look der Kur');
  assert.ok(html.includes('<link rel="stylesheet" href="css/jahr/m05-zingst.css">'), 'index.html bindet die CSS ein');
  assert.equal(/m02b-moewe|ostsee/.test(readFileSync(new URL('../../css/jahr/m02-alaaf-b.css', import.meta.url), 'utf8')), false, 'in der CSS des Februars steht nichts mehr von der Kur');
  for (const f of ['icon-fischbude', 'fx-fischplatte', 'fx-fischbroetchen', 'boss-moewe', 'bg-seebruecke', 'skin-ostsee', 'moewe-flug', 'strandkorb']) assert.ok(datei(`art/jahr/m02-alaaf/b/${f}.png`), f);
  assert.equal(datei('art/jahr/m05-zingst'), false, 'die Grafik ist nicht umgezogen');
});
