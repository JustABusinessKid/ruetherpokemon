// Jahresplan 2027: der Monats-Rahmen selbst. Verdrahtung der elf Monate und der Ostsee-Kur im Mai (Registry, index.html, Service Worker, Ordner), die Regel
// „der Kern importiert nie einen Monat“, und: Mit allen Monaten eingehängt bleiben die Grundtabellen des Spiels, wie sie sind.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as J from '../../js/jahr/index.js';
import { EXT } from '../../js/ext.js';
import { setClock } from '../../js/clock.js';
import { ARENAS, CORE_ARENAS, ACHIEVEMENTS, RUETHERS, BOSSES, SHOP, QUESTS } from '../../js/data.js';
import { QUEST_SATS, EVENT_SATS, SKINS, DEX_TOTAL, emptySaveV3, catchReward } from '../../js/progress.js';
import { MISSIONS } from '../../js/quest/missions.js';
import { ADVENT_MISSIONS, XMAS_MISSIONS, NEWYEAR_MISSIONS, KRAEMER_MISSIONS, EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { EVENT_ABILITIES, ABILITIES } from '../../js/quest/abilities.js';
import { KINDS } from '../../js/online-merge.js';

const root = new URL('../../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const has = p => existsSync(fileURLToPath(new URL(p, root)));
const ls = (p, opt) => readdirSync(new URL(p, root), opt);
const PLAN = [['m01-wallstreet', '2027-01-07', '2027-01-31'], ['m03-expo', '2027-03-01', '2027-03-25'], ['m04-ostern', '2027-03-26', '2027-04-30'],
  ['m05-zingst', '2027-05-11', '2027-05-28'], ['m05-mai', '2027-05-01', '2027-05-31'], ['m06-sommerfest', '2027-06-01', '2027-06-30'], ['m07-splash', '2027-07-01', '2027-07-31'], ['m08-ibiza', '2027-08-01', '2027-08-31'], ['m09-mosel', '2027-09-01', '2027-09-30'],
  ['m10-uptober', '2027-10-01', '2027-10-31'], ['m11-blackout', '2027-11-01', '2027-11-27'], ['m12-lichterkrieg', '2027-11-28', '2028-01-06']];
// Der August ist einteilig: Missionen und Finale stehen in der offenen Welt (js/ibiza/), der Monat selbst ist nur welt.js und urlaub.js
// Die Ostsee-Kur in Zingst (m05-zingst) stand im ersten Plan im Februar und ist in den Mai gezogen: ein eigener Eintrag, der als einziger
// im Fenster eines anderen läuft (im Mai, vor m05-mai). Code und Grafik in zwei Hälften wie die anderen, aber eine CSS und eine Übergabe.
// Im Februar läuft kein Monat des Plans, nur der Einstieg in die zweite offene Welt (m02-park); vom Karneval bleibt nur das Protokoll docs/jahr/m02-alaaf-plan.md.
const EINTEILIG = 'm08-ibiza', UMZUG = 'm05-zingst', ZWEI = PLAN.filter(([id]) => id !== EINTEILIG && id !== UMZUG);

test('Registry: die elf Monate des Plans und die Ostsee-Kur mit ihren Fenstern, lückenlos verdrahtet; keine Überschneidung außer der Kur im Mai', () => {
  assert.deepEqual(J.MONATE.map(m => [m.id, m.from, m.to]), PLAN);
  // monate() nennt dazu als Letzten den Einstieg in die zweite offene Welt (Februar): Er hängt mit einer eigenen Zeile hinter MONATE
  // (js/jahr/index.js), hat weder Ordner noch Hälften A und B und steht deshalb nicht im PLAN. Geprüft in test/park/einstieg.test.mjs.
  assert.deepEqual(J.monate().map(m => m.id), [...PLAN.map(p => p[0]), 'm02-park']);
  const reihe = PLAN.filter(([id]) => id !== UMZUG);
  assert.equal(reihe.length, 11);
  for (let i = 1; i < reihe.length; i++) assert.ok(J.von(reihe[i][1]) >= J.bis(reihe[i - 1][2]), `${reihe[i][0]} beginnt nach ${reihe[i - 1][0]}`);
  // die Kur: ganz im Fenster des Mai und in der Registry direkt davor (im Fenster gelten ihre Haken zuerst, js/jahr/kern.js firstOf)
  const kur = PLAN.find(([id]) => id === UMZUG), mai = PLAN.find(([id]) => id === 'm05-mai');
  assert.ok(J.von(kur[1]) >= J.von(mai[1]) && J.bis(kur[2]) <= J.bis(mai[2]) && PLAN.indexOf(kur) + 1 === PLAN.indexOf(mai));
  for (const m of J.MONATE) { assert.ok(m.a && m.b && m.name, m.id); assert.equal(J.monat(m.id), m); }
  assert.deepEqual(ls('js/jahr/', { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort(), PLAN.map(p => p[0]).sort(), 'jeder Ordner unter js/jahr/ ist ein Monat der Registry');
  assert.deepEqual(ls('art/jahr/', { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort(), PLAN.map(p => p[0]).sort(), 'jeder Ordner unter art/jahr/ ist ein Monat der Registry');
});

test('Ordner: jeder Monat hat seine Dateien für A (Missionen) und B (Welt); nichts liegt außerhalb der Aufteilung', () => {
  const html = read('index.html');
  for (const f of [`js/jahr/${EINTEILIG}/welt.js`, `css/jahr/${EINTEILIG}.css`, `docs/jahr/${EINTEILIG}.md`, `test/jahr/${EINTEILIG}-welt.test.mjs`]) assert.ok(has(f), `${f} fehlt`);
  assert.ok(html.includes(`<link rel="stylesheet" href="css/jahr/${EINTEILIG}.css">`));
  for (const f of [`js/jahr/${UMZUG}/missionen.js`, `js/jahr/${UMZUG}/welt.js`, `css/jahr/${UMZUG}.css`, `docs/jahr/${UMZUG}.md`, `test/jahr/${UMZUG}-a-missionen.test.mjs`, `test/jahr/${UMZUG}-b-welt.test.mjs`]) assert.ok(has(f), `${f} fehlt`);
  assert.ok(html.includes(`<link rel="stylesheet" href="css/jahr/${UMZUG}.css">`));
  for (const e of ls(`js/jahr/${UMZUG}/`, { withFileTypes: true })) assert.ok(e.isDirectory() ? ['a', 'b'].includes(e.name) : ['missionen.js', 'welt.js'].includes(e.name), `js/jahr/${UMZUG}/${e.name} gehört weder A noch B`);
  for (const s of ['a', 'b']) assert.ok(has(`art/jahr/${UMZUG}/${s}`), `art/jahr/${UMZUG}/${s} fehlt`);
  for (const e of ls(`art/jahr/${UMZUG}/`, { withFileTypes: true })) assert.ok(e.isDirectory() && ['a', 'b'].includes(e.name), `art/jahr/${UMZUG}/${e.name}: Grafik liegt unter a/ oder b/`);
  for (const [id] of ZWEI) {
    for (const f of [`js/jahr/${id}/missionen.js`, `js/jahr/${id}/welt.js`, `css/jahr/${id}-a.css`, `css/jahr/${id}-b.css`, `art/jahr/${id}/a`, `art/jahr/${id}/b`, `docs/jahr/${id}-a.md`, `docs/jahr/${id}-b.md`,
      `test/jahr/${id}-a-missionen.test.mjs`, `test/jahr/${id}-b-welt.test.mjs`]) assert.ok(has(f), `${f} fehlt`);
    for (const s of ['a', 'b']) assert.ok(html.includes(`<link rel="stylesheet" href="css/jahr/${id}-${s}.css">`), `index.html bindet css/jahr/${id}-${s}.css ein`);
    // A besitzt missionen.js und a/, B besitzt welt.js und b/: so teilen sich die zwei Agenten eines Monats nie eine Datei
    for (const e of ls(`js/jahr/${id}/`, { withFileTypes: true })) assert.ok(e.isDirectory() ? ['a', 'b'].includes(e.name) : ['missionen.js', 'welt.js'].includes(e.name), `js/jahr/${id}/${e.name} gehört weder A noch B`);
    for (const e of ls(`art/jahr/${id}/`, { withFileTypes: true })) assert.ok(e.isDirectory() && ['a', 'b'].includes(e.name), `art/jahr/${id}/${e.name}: Grafik liegt unter a/ oder b/`);
  }
  const ids = ZWEI.map(p => p[0]).join('|');
  for (const f of ls('css/jahr/')) assert.match(f, new RegExp(`^((${ids})-[ab]|${EINTEILIG}|${UMZUG})\\.css$`), `css/jahr/${f}`);
  // dazu je Monat die ausführliche, abgenommene Planfassung aus dem Gesprächsprotokoll (Fundament 2): <monat>-plan.md, Juni als m06-plan.md
  // und der gemeinsame Auftrag an die Monats-Agenten (auftrag-monat.md); vom gestrichenen Karneval bleibt nur das Protokoll
  // (m02-alaaf-plan.md, dort steht auch die Planfassung der Ostsee-Kur); sonst liegt dort nichts
  for (const f of ls('docs/jahr/')) assert.match(f, new RegExp(`^((${ids})-([ab]|plan)|m06-plan|m02-alaaf-plan|auftrag-monat|${EINTEILIG}|${UMZUG})\\.md$`), `docs/jahr/${f}`);
  const eigen = ['hilfe.mjs', 'rahmen.test.mjs', 'kampf.test.mjs', 'engine.test.mjs', 'probemonat.test.mjs', 'probe', 'kurs.test.mjs', 'fundament2.test.mjs', 'teller.test.mjs', 'naehte.test.mjs', 'nachfrist.test.mjs', 'nachfrist-ui.test.mjs'];
  for (const f of ls('test/jahr/')) if (!eigen.includes(f)) assert.match(f, new RegExp(`^((${ids}|${UMZUG})-[ab]|${EINTEILIG})-[a-z0-9-]+\\.test\\.mjs$`), `test/jahr/${f}: Tests der Monate heißen <monat>-<a|b>-<name>.test.mjs`);
});

test('Verdrahtung: index.html, Service Worker, Online-Sync und Testbefehl nehmen die Monate mit', () => {
  const html = read('index.html'), sw = read('sw.js'), mk = read('tools/make_sw.py');
  for (const s of ['id="screen-jahr"', 'id="screen-jahr-sys"', 'id="jahr-banner"', 'class="jahr-entry', 'href="css/jahr.css"']) assert.ok(html.includes(s), `index.html: ${s}`);
  assert.ok(html.indexOf('css/jahr/m12-lichterkrieg-b.css') < html.indexOf('css/small.css'), 'die Monats-CSS stehen vor small.css');
  for (const g of ["'css/jahr/*.css'", "'js/jahr/**/*.js'", "'art/jahr/**/*.png'"]) assert.ok(mk.includes(g), `tools/make_sw.py: ${g}`);
  // (sw.js entsteht beim Zusammenführen neu: css/jahr/*.css und js/jahr/**/*.js nehmen css/jahr/m05-zingst.css und js/jahr/m05-zingst/ mit)
  for (const f of ['js/ext.js', 'js/jahr/kern.js', 'js/jahr/ui.js', 'js/jahr/index.js', 'js/jahr/muster.js', 'css/jahr.css', 'js/jahr/m01-wallstreet/missionen.js', 'js/jahr/m12-lichterkrieg/welt.js', 'css/jahr/m07-splash-b.css']) assert.ok(sw.includes(`'${f}'`), `sw.js: ${f}`);
  assert.match(read('tools/online-sync.mjs'), /import '\.\.\/js\/jahr\/index\.js'/);
  // Fundament 2: gemeinsame Dateien und Bilder sind im Service Worker, die Registry hängt Figuren und BTC-Kurs ein
  for (const f of ['js/kurs.js', 'js/jahr/btc.js', 'js/jahr/figuren.js', 'js/jahr/feier.js', 'art/boss-vater-rubbert.png', 'art/boss-mutter-rubbert.png', 'art/q-teller.png']) assert.ok(sw.includes(`'${f}'`), `sw.js: ${f}`);
  for (const s of ['id="jahr-geb"', 'class="jahr-profil"']) assert.ok(html.includes(s), `index.html: ${s}`);
  assert.match(read('js/jahr/index.js'), /import '\.\/figuren\.js';[\s\S]*installMonth\(\{ id: 'm00-kurs', name: 'BTC-Kurs', from: KURS_AB, to: '2099-12-31', intern: true, b: btc \}\)/);
  for (const f of ['README.md', 'docs/jahr-2027.md']) assert.ok(read(f).includes('node --test "test/*.test.mjs" "test/jahr/*.test.mjs"'), `${f} nennt den Testbefehl mit test/jahr`);
});

test('Richtung: Der Kern importiert nie einen Monat; nur app.js, der Online-Sync und Tests laden js/jahr', () => {
  const core = [...ls('js/').filter(f => f.endsWith('.js')).map(f => `js/${f}`), ...ls('js/quest/', { recursive: true }).filter(f => f.endsWith('.js')).map(f => `js/quest/${String(f).replaceAll('\\', '/')}`), ...ls('js/net/').map(f => `js/net/${f}`)];
  for (const f of core) if (f !== 'js/app.js') assert.equal(/from '\.\.?\/(\.\.\/)?jahr\//.test(read(f)), false, `${f} importiert aus js/jahr`);
  assert.match(read('js/app.js'), /import \* as JAHR from '\.\/jahr\/index\.js'/);
  assert.equal(/^import /m.test(read('js/ext.js')), false, 'js/ext.js ist ein Blatt ohne Importe');
  // die Monate importieren weder die App noch die Oberfläche des Rahmens (sonst liefen sie nicht in Node und nicht in der Action)
  for (const [id] of PLAN) for (const f of ls(`js/jahr/${id}/`, { recursive: true }).filter(x => String(x).endsWith('.js'))) assert.equal(/from '[^']*\/(app|jahr\/ui|jahr\/index)\.js'/.test(read(`js/jahr/${id}/${String(f).replaceAll('\\', '/')}`)), false, `js/jahr/${id}/${f} importiert app.js, ui.js oder index.js`);
});

test('Grundtabellen bleiben: Mit allen Monaten eingehängt zählen Missionen, Arenen, Erfolge und Belohnungstabellen des Grundspiels wie vorher', () => {
  // Die alten Tests prüfen diese Zahlen ohne Monate. Hier dieselben Zahlen MIT allen Monaten: Monatsinhalte stehen in eigenen
  // Tabellen (EVENT_BY_ID, ARENA_BY_ID, BOSSES, EXT.*), nie in den Listen, über die das Grundspiel zählt.
  assert.equal(MISSIONS.length, 7);
  assert.equal(Object.keys(QUEST_SATS).length, 7);
  assert.deepEqual(Object.keys(EVENT_SATS), ['heiligabend', 'stillenacht', 'moon', 'kieser-neujahr', 'kr-apotheke', 'kr-termin', 'kr-resort', 'kr-gaeste', 'kr-treffen', 'kr-kueche', 'kr-vortrag', 'kr-wagen', 'kr-wellness', 'kr-pruefung']);
  assert.deepEqual([ARENAS.length, CORE_ARENAS.length, ARENAS.filter(a => a.jahr).length], [6, 5, 0]);
  assert.equal(ACHIEVEMENTS.some(a => /^m\d\d-/.test(a.id)), false);
  assert.deepEqual([RUETHERS.length, DEX_TOTAL, SKINS, SHOP.length, QUESTS.length, KINDS.length], [5, 20, ['fest', 'party'], 4, 10, 5]);
  assert.deepEqual([ADVENT_MISSIONS.length, XMAS_MISSIONS.length, NEWYEAR_MISSIONS.length, KRAEMER_MISSIONS.length], [24, 2, 2, 10]); // Krämer: fünf vom 22.12.2026, fünf vom 28.12.2026 (kein Monat des Jahresplans)
  assert.equal(Object.values(ABILITIES).some(a => a.jahr), false);
  // was die Monate eingehängt haben, trägt ihre Kennung
  const months = new Set(PLAN.map(p => p[0]));
  for (const a of J.MONATE.flatMap(m => m.b.arenas || [])) assert.ok(a.id.startsWith(`${a.id.slice(0, 3)}-`) && months.has(J.MONATE.find(m => (m.b.arenas || []).includes(a)).id));
  // Fundament (20): Die 24 Türen des Adventskalenders Jahr 2 stehen im kalender, nicht in events; jede andere Monats-Mission in einem Event
  const tueren = new Set(J.MONATE.flatMap(m => (m.a.kalender?.doors || []).map(d => d.id)));
  for (const [id, q] of Object.entries(EVENT_BY_ID)) if (/^m\d\d-/.test(id)) assert.equal(!!J.findMission(id), !tueren.has(id), `Monats-Mission ${id} steht in genau einem von beiden: Event oder Kalender`);
  for (const [id, x] of Object.entries(EVENT_ABILITIES)) assert.ok(id === 'boeller' || months.has(x.jahr), `Event-Fähigkeit ${id}`);
  for (const k of Object.values(EXT.skins)) assert.ok(months.has(k.jahr) || (k.jahr === 'm02-park' && k.id === 'parkdirektor'), k.id); // der Park-Monat steht nicht im Plan (docs/jahr-2027.md)
  assert.ok(BOSSES.stefan && BOSSES.tachionen && BOSSES.moshe);
});

test('Zusammenspiel A und B eines Monats: Belohnungen nennen nur Varianten, die es gibt (sobald beide Seiten gefüllt sind)', () => {
  for (const m of J.MONATE) {
    const skins = (m.b.skins || []).map(k => k.id), rewards = [...(m.a.events || []).flatMap(ev => [...(ev.chapters || []).map(c => c.reward), ev.final?.reward, ...Object.values(ev.missions).map(d => d.once)]), m.a.kalender?.grand].filter(Boolean);
    if (!skins.length) continue; // B noch nicht da: applyReward vergibt dann ohne Variante, nichts bricht
    for (const r of [...rewards, ...(m.b.arenas || []).map(a => a.prize).filter(Boolean)]) if (r.ruether?.skin) assert.ok(skins.includes(r.ruether.skin), `${m.id}: Variante ${r.ruether.skin} fehlt in welt.js skins`);
  }
});

// Karneval 2027 ist gestrichen, die Ostsee-Kur liegt im Mai: Im Februar kommt aus der Registry nur der Einstieg in die zweite offene Welt
// (m02-park: Banner, Kopf, Charter-Ziel; geprüft in test/park/einstieg.test.mjs), sonst nichts, auch keine Sperre bis Ostern
function spieler() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  J.setEnv({ getSave: () => s, persist: () => {}, toast: () => {}, popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => ({ lat: 51, lon: 7 }) });
  return s;
}

test('Februar 2027 (1., 5., 8., 10. und 15.2.): kein Monat des Plans läuft, nur der Park-Monat; vom gestrichenen Karneval ist nichts da', () => {
  const save = spieler();
  for (const tag of ['2027-02-01', '2027-02-05', '2027-02-08', '2027-02-10', '2027-02-15']) for (const uhr of ['00:00', '12:00', '23:59']) {
    const wann = `${tag}T${uhr}`;
    setClock(new Date(wann));
    J.tick();
    assert.deepEqual(J.MONATE.filter(m => J.zeit(m).aktiv), [], `${wann}: kein laufender Monat des Plans`);
    assert.deepEqual(J.monate().filter(m => J.zeit(m).aktiv).map(m => m.id), ['m02-park'], `${wann}: der Februar gehört allein der zweiten Welt`);
    const einstieg = x => `${x.monat}/${x.id}`;
    assert.deepEqual([J.schau(save).map(c => [c.m.id, c.events, c.arenas, c.sections.map(einstieg)]), J.sections().map(einstieg), J.charterZiele().map(z => z.monat), EXT.hq()], [[['m02-park', [], [], ['m02-park/rangliste']]], ['m02-park/rangliste'], ['m02-park'], []], `${wann}: ein Event-Screen ohne Missionen und Arenen, ein Charter-Ziel, die Rangliste der Parks, keine Mission in der Haunebu-Liste`);
    assert.deepEqual(J.arenasNow().filter(a => a.jahr !== 'm01-wallstreet'), [], `${wann}: keine Arena außer den bleibenden der Wall Street`);
    const deko = J.deco({ lat: 51, lon: 7 });
    assert.deepEqual([J.stopRules().name, EXT.stop().name, deko.length > 0, deko.filter(d => !/^m02-park-(wegweiser|drehkreuz|ballon)-/.test(d.id))], ['Popcornwagen', 'Popcornwagen', true, []], `${wann}: Stops und Deko des Parks, keine anderen`);
    assert.deepEqual([J.spawnRules().skins, J.spawnRules().double, EXT.dexRows(save)], [[{ id: 'parkdirektor', share: 0.25 }], false, [{ id: 'parkdirektor', name: 'Park\u00ADdirektor', only: null, has: [] }]], `${wann}: nur seine Variante, normale Zahl an Rüthern`);
    const { news, ...look } = J.look(), mix = J.lineMix();
    assert.deepEqual([look, Object.keys(mix).sort()], [{ ids: ['m02-park'], looks: [] }, RUETHERS.map(x => x.id).sort()], `${wann}: kein look, Sprüche der fünf Rüthers`);
    assert.ok(news.length >= 5 && news.every(t => typeof t === 'string' && t)); assert.doesNotMatch(JSON.stringify([news, mix, J.schau(save), EXT.shop(save), EXT.stop(), EXT.achievements()]), /karneval|kamelle|alaaf|kölsch|nubbel|dreigestirn|bützchen|jeck/i, `${wann}: kein Karneval`);
    assert.deepEqual([EXT.shop(save).map(i => i.id), EXT.band(), EXT.item('supercoin'), EXT.item('lockmodul')], [['m02-park-anteil'], null, null, null], `${wann}: der Shop ist der normale, dazu ein Posten`);
    assert.deepEqual([J.sperren(save), J.staerken(save)], [{ kampf: {}, quest: {} }, {}], `${wann}: keine Sperre, keine Stärkung`);
    const neu = EXT.achievements().filter(a => !a.id.startsWith('m01-')).map(a => a.id);
    assert.deepEqual([neu.length, neu.filter(id => !id.startsWith('m02-park-'))], [11, []], `${wann}: außer denen des Januars nur die des Parks; der zwölfte erst am 28.2.`);
  }
  // auch hinter den Kulissen nicht: keine Mission, Arena, Fähigkeit, Variante, Rangliste und Karte im Jahresrückblick
  setClock(new Date('2027-12-28T12:00'));
  assert.deepEqual([Object.keys(EVENT_BY_ID), Object.keys(BOSSES), Object.keys(EVENT_ABILITIES), Object.keys(EXT.skins), EXT.wrapped(save).map(c => c.id)].flat()
    .filter(id => /koelsch|kamelle|zoch|nubbel|altermarkt|dreigestirn|buetzchen|jeck|krawatte/.test(id)), []);
  assert.deepEqual([J.findMission('m02-zoch'), J.monat('m02-alaaf')], [null, null]);
  setClock(null);
});

test('Dosenbier: an keinem Tag im Februar und März 2027 gesperrt, weder im Kampf noch in der Quest', () => {
  const save = spieler();
  let tage = 0;
  for (let t = new Date(2027, 1, 1); t < new Date(2027, 3, 1); t = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1)) {
    tage++;
    for (const [h, min] of [[0, 0], [12, 0], [23, 59]]) {
      const wann = new Date(t.getFullYear(), t.getMonth(), t.getDate(), h, min);
      setClock(wann);
      assert.deepEqual(J.sperren(save), { kampf: {}, quest: {} }, String(wann));
      assert.equal(J.battleMods(save, { id: 'wild', boss: null }, ['christian']).locks, undefined, String(wann));
    }
  }
  assert.equal(tage, 59);
  setClock(null);
});

test('Zeit: von, bis, imFenster, datum', () => {
  assert.equal(J.von('2027-02-08'), new Date(2027, 1, 8).getTime());
  assert.equal(J.bis('2027-02-08'), new Date(2027, 1, 9).getTime());
  assert.equal(J.bis('2027-02-06T18:00'), new Date(2027, 1, 6, 18).getTime());
  assert.equal(J.imFenster(['2027-02-01', '2027-02-10'], new Date(2027, 1, 10, 23, 59, 59)), true);
  assert.equal(J.imFenster(['2027-02-01', '2027-02-10'], new Date(2027, 1, 11)), false);
  assert.equal(J.imFenster([null, '2027-02-10'], new Date(2020, 0, 1)), true);
  assert.equal(J.datum('2027-02-08'), '8.2.');
});
