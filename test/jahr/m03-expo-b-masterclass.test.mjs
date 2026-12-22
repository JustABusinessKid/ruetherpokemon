// Rabino Expo, Agent B: alles um Arena und Downline herum. Zeitfenster (vorher unsichtbar, im Fenster da, danach weg), Upsells im Shop,
// Mindset-Kristall (+1 % statt +50 %), Moshes Anzeige, Gratis-Webinar-Stände mit E-Books, Ticker und Sprüche mit Warnzeichen,
// Coach-Rüther, Stundenplan und Zertifikat, Erfolge, Titel in der Online-Welt, Wrapped. Gegen den echten Rahmen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import welt, { zufall, EBOOK_CHANCE } from '../../js/jahr/m03-expo/welt.js';
import { KOLLAPS } from '../../js/jahr/m03-expo/b/downline.js';
import { GURUS, STAENDE, MODUL_MISSIONEN, moduleFertig, titelText, EBOOKS } from '../../js/jahr/m03-expo/b/plan.js';
import { planHtml, zertHtml, zeigeTab, screen } from '../../js/jahr/m03-expo/b/screen.js';
import { setClock } from '../../js/clock.js';
import { EXT, skinClass } from '../../js/ext.js';
import { CONST, RUETHERS, ARENAS, pickLine } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward, catchChanceV3, skinDex } from '../../js/progress.js';
import { updateSpawns } from '../../js/spawn.js';
import { nextWindow } from '../../js/ad.js';
import { emptyState, merge, clean, validate, newKeyJwk, signerFromJwk, makeMessage, toAppState } from '../../js/online-merge.js';
import { datei } from './hilfe.mjs';

const M = J.monat('m03-expo'), TAG = 86_400_000, ALLE = MODUL_MISSIONEN.flat();
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const K0 = new Date(new Date(KOLLAPS).getFullYear(), 2, new Date(KOLLAPS).getDate()).getTime();
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 20_000;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async o => { log.push(`popup:${o.title}`); return 0; }, sfx: () => {}, haptic: () => {}, xp: () => {}, open: id => log.push(`open:${id}`), back: () => {}, busy: () => false, online: null, pos: () => null, ...extra });
  return log;
}
const api = () => J.apiFor(M);
const z = () => J.zeit(M);
const fertig = (save, ids) => { for (const id of ids) save.questLog[id] = { done: true }; };
const SUPER = 'Moshe: „Alles läuft super!“';

test('Zeitfenster: vor dem 1.3. ist nichts sichtbar, im Fenster ist alles da, ab dem 26.3. ist die Deko weg', () => {
  const save = fresh(); env(save);
  // nur der März: Am 28.2. läuft noch der Februar, am 26.3. schon der April, und beide zeigen zu Recht ihr Eigenes. Shop, Deko, Varianten und
  // Dex-Zeilen tragen ihren Monat; Stop, Ticker und Ranglisten-Spalte nicht, die erkennt man am eigenen Namen, Text bzw. Titel
  const meins = k => EXT.skins[k.id].jahr === M.id, eigenerStop = n => (n === 'Gratis-Webinar' ? n : null);
  const sicht = () => ({ shop: EXT.shop(save).filter(i => i.jahr === M.id).map(i => i.id), stop: eigenerStop(EXT.stop()?.name), ach: EXT.achievements().filter(a => a.id.startsWith('m03-')).length, skins: J.spawnRules().skins.filter(meins).map(k => k.id),
    news: J.look().news.some(n => M.b.news(z()).includes(n)), deko: J.deco({ lat: 51, lon: 7 }).filter(d => d.jahr === M.id).length, band: EXT.band()?.title ?? null, board: EXT.board().filter(f => f({ x: { m03titel: 1 } }) === titelText(1)).length, anzeige: EXT.adText(), dex: EXT.dexRows(save).filter(meins).map(r => r.id), data: J.look().ids.includes('m03-expo') });
  at('2027-02-28T23:59');
  assert.deepEqual(sicht(), { shop: [], stop: null, ach: 0, skins: [], news: false, deko: 0, band: null, board: 0, anzeige: null, dex: [], data: false });
  assert.deepEqual([z().aktiv, z().gestartet], [false, false]);
  at('2027-03-01T00:00');
  assert.deepEqual(sicht(), { shop: ['m03-premium', 'm03-mentoring', 'm03-kristall'], stop: 'Gratis-Webinar', ach: 5, skins: ['coach'], news: true, deko: ARENAS.length, band: 'Gratis-Webinar', board: 1,
    anzeige: 'In 4 Wochen zum Millionär. Gratis-Webinar, nur noch 12 Plätze.', dex: ['coach'], data: true });
  assert.deepEqual(z().teil, { modul1: true, modul2: false, modul3: false, modul4: false });
  at('2027-03-25T23:59');
  assert.deepEqual([z().aktiv, z().teil.modul4, z().tag.finale, sicht().shop.length], [true, true, true, 3]);
  at('2027-03-26T00:00');
  assert.deepEqual(sicht(), { shop: [], stop: null, ach: 5, skins: [], news: false, deko: 0, band: null, board: 0, anzeige: null, dex: [], data: false }, 'die Erfolge bleiben im Profil');
  assert.deepEqual([z().aktiv, z().vorbei], [false, true]);
  setClock(null);
});

test('Upsells im Shop: Premium-Modul 2.999 (nur der Titel), Mentoring 9.999 (Anruf, dann Leitung tot), Kristall 499; feste Preise, je einmal', async () => {
  const save = fresh(), log = env(save);
  at('2027-03-03T12:00');
  assert.deepEqual(EXT.shop(save).map(i => [i.name, i.cost, i.fixed, i.off]), [['Premium-Modul', 2999, true, ''], ['Mentoring mit Moshe', 9999, true, ''], ['Erfolgs-Mindset-Kristall', 499, true, '']]);
  for (const i of EXT.shop(save)) assert.ok(datei(i.src), i.src);
  // Premium: nichts außer dem Titel
  const box = save.box.length, team = [...save.team];
  assert.deepEqual(J.buyShop(save, 'm03-premium', 0.5), { ok: true, cost: 2999, text: 'Glückwunsch, Premium-Mitglied. Sonst ändert sich nichts.' }, 'kein Rabatt, keine Preisregel');
  assert.deepEqual([save.sats, save.box.length, save.team, save.items.supercoin, api().inv.all()], [20_000 - 2999, box, team, 0, { premium: 1 }]);
  assert.deepEqual(J.syncFields(), { m03titel: 1 });
  assert.equal(titelText(1), 'Premium-Mitglied');
  assert.deepEqual(EXT.shop(save).map(i => [i.off, i.owned])[0], ['Premium', 'Titel: Premium-Mitglied']);
  assert.match(planHtml(api()), /class="m03b-titel">Premium-Mitglied</);
  // Mentoring: drei Bilder der Szene, danach nicht mehr kaufbar
  assert.equal(J.buyShop(save, 'm03-mentoring', 1).cost, 9999);
  await new Promise(r => setTimeout(r, 20));
  assert.deepEqual(log.filter(x => x.startsWith('popup:')), ['popup:Anruf aus Zypern', 'popup:Moshe Hillel', 'popup:Leitung tot']);
  assert.equal(EXT.shop(save)[1].off, 'Leitung tot');
  assert.deepEqual(J.buyShop(save, 'm03-mentoring', 1), { ok: false, reason: 'unbekannt' });
  assert.equal(save.sats, 20_000 - 2999 - 9999);
  // zu wenig Sats: nichts passiert
  save.sats = 498;
  assert.deepEqual(J.buyShop(save, 'm03-kristall', 1), { ok: false, reason: 'sats' });
  assert.equal(api().inv.get('kristall'), 0);
  setClock(null);
});

test('Erfolgs-Mindset-Kristall: angezeigt werden +50 %, die Fangchance steigt um 1 %', () => {
  const save = fresh(), log = env(save);
  at('2027-03-03T12:00');
  const ohne = catchChanceV3(0.5, 'normal', 1, false);
  assert.deepEqual([ohne, EXT.fang()], [0.5, 0]);
  assert.match(EXT.shop(save)[2].desc, /\+50 % Fangchance/);
  assert.deepEqual(J.buyShop(save, 'm03-kristall', 1), { ok: true, cost: 499, text: 'Der Kristall wirkt sofort: +50 % Fangchance.' });
  assert.equal(EXT.shop(save)[2].owned, 'Wirkt: +50 % Fangchance');
  assert.equal(EXT.fang(), 0.01);
  assert.equal(catchChanceV3(0.5, 'normal', 1, false), 0.51, '+1 %, nicht +50 %');
  assert.equal(catchChanceV3(0.35, 'legendaer', 1, false), 0.06, 'Hildegard in Legendär: 5 % werden 6 %');
  assert.equal(catchChanceV3(0.5, 'normal', 1, true), CONST.MAX_CATCH_CHANCE, 'die Super-Münze bleibt +50 %, der Deckel bleibt');
  assert.equal(catchChanceV3(0.5, 'normal', 0.4, false), 0.76, 'Ring-Bonus wie immer, plus 1 %');
  // beim Fangen zeigt er sich einmal am Tag mit seinen +50 %
  J.emit('catch', { id: 'micha', rarity: 'normal', skin: null }); J.emit('catch', { id: 'micha', rarity: 'normal', skin: null });
  assert.deepEqual(log.filter(x => x.startsWith('toast:')), ['toast:Erfolgs-Mindset-Kristall: +50 % Fangchance. Du spürst es.']);
  assert.match(planHtml(api()), /Gemessen: \+1 %/, 'das Kleingedruckte steht im Stundenplan');
  // er wirkt weiter, auch nach dem Fenster und nach dem Laden; ohne Kristall bleibt alles beim Alten
  at('2027-08-01T12:00');
  const back = migrate(JSON.parse(JSON.stringify(save))); env(back);
  assert.equal(catchChanceV3(0.5, 'normal', 1, false), 0.51);
  env(fresh());
  assert.equal(catchChanceV3(0.5, 'normal', 1, false), 0.5);
  J.setEnv({ getSave: () => null });
  assert.equal(catchChanceV3(0.5, 'normal', 1, false), 0.5, 'ohne Spielstand (Start der App) kein Zuschlag, kein Fehler');
  setClock(null);
});

test('Moshes Anzeige: wirbt fürs Gratis-Webinar, taucht doppelt so oft auf, nach dem Finale „Nächste Masterclass im April“', () => {
  const save = fresh(); env(save);
  const pause = () => { const jetzt = 1_000_000, alt = { until: jetzt - 1, next: 0, extended: true }; return J.anzeigePause(nextWindow(alt, jetzt, () => 0.5), alt, jetzt).next - jetzt; };
  const normal = CONST.AD_GAP_MIN + 0.5 * (CONST.AD_GAP_MAX - CONST.AD_GAP_MIN);
  at('2027-02-27T12:00');
  assert.deepEqual([EXT.adText(), J.anzeige(), pause()], [null, null, normal]);
  at('2027-03-10T12:00');
  assert.deepEqual(J.anzeige(), { text: 'In 4 Wochen zum Millionär. Gratis-Webinar, nur noch 12 Plätze.', pause: 0.5 });
  assert.equal(pause(), normal / 2, 'halbe Pause = doppelt so oft');
  // ein laufendes oder gerade geöffnetes Fenster fasst die Kürzung nicht an
  const laeuft = { until: 5_000_000, next: 0, extended: false };
  assert.equal(J.anzeigePause(nextWindow(laeuft, 1_000_000), laeuft, 1_000_000), laeuft);
  assert.equal(J.anzeigePause(nextWindow(null, 1_000_000), null, 1_000_000).next, 0);
  const wartet = { until: 1, next: 9_000_000, extended: true };
  assert.equal(J.anzeigePause(nextWindow(wartet, 1_000_000), wartet, 1_000_000).next, 9_000_000, 'eine schon gewürfelte Pause wird nicht noch einmal gekürzt');
  // Finale geschafft: die Anzeige läuft weiter, auch nach dem Fenster (bis Ende April), dann normal
  at('2027-03-25T20:00');
  fertig(save, ['m03-masterclass']);
  assert.equal(EXT.adText(), 'Nächste Masterclass im April. Nur noch 12 Plätze.');
  assert.equal(pause(), normal / 2);
  at('2027-04-12T12:00');
  assert.deepEqual([EXT.adText(), pause()], ['Nächste Masterclass im April. Nur noch 12 Plätze.', normal]);
  at('2027-05-01T00:00');
  assert.deepEqual([EXT.adText(), J.anzeige()], [null, null]);
  env(fresh()); at('2027-04-12T12:00');
  assert.equal(EXT.adText(), null, 'ohne Finale nach dem Fenster die alte Anzeige');
  setClock(null);
});

test('Gratis-Webinar-Stände: Dosenbier-Stops heißen anders, das Glücksrad gibt Sats oder ein wertloses E-Book', () => {
  const save = fresh(), log = env(save);
  at('2027-03-05T12:00');
  const st = EXT.stop();
  assert.deepEqual([st.name, st.icon, st.cooling, st.mult, st.fee], ['Gratis-Webinar', 'art/jahr/m03-expo/b/icon-webinar.png', 'Das Webinar lädt noch.', undefined, undefined]);
  assert.ok(datei(st.icon) && st.say.length >= 3);
  const dreh = sats => { save.sats += sats; J.emit('stop', { id: 's1', name: 'Kiosk', sats, superCoin: false, fee: 0 }); }; // wie js/app.js onSpin: erst buchen, dann melden
  try {
    zufall.rng = () => 0.9; dreh(30);
    assert.deepEqual([save.sats, api().inv.get('ebook'), log.length], [20_030, 0, 0], 'meistens: die Sats');
    zufall.rng = () => 0.1; dreh(40);
    assert.deepEqual([save.sats, api().inv.get('ebook')], [20_030, 1], 'statt der Sats ein E-Book');
    assert.equal(log.at(-1), `toast:Kleingedrucktes: Statt 40 Sats gab es das E-Book „${EBOOKS[0]}“. Wert: 0 Sats.`);
    dreh(20);
    assert.match(log.at(-1), new RegExp(EBOOKS[1]));
    assert.match(planHtml(api()), /Deine Bibliothek: 2 wertlose E-Books/);
    assert.ok(EBOOK_CHANCE > 0.2 && EBOOK_CHANCE < 0.5);
    // nach dem Fenster wieder nur Sats
    at('2027-03-26T12:00'); dreh(30);
    assert.deepEqual([save.sats, api().inv.get('ebook')], [20_060, 2]);
  } finally { zufall.rng = Math.random; }
  setClock(null);
});

test('Ticker und Sprüche: Guru-Sprüche nur aus begonnenen Modulen, „Nur noch 3 Plätze!“; vor dem Zusammenbruch immer öfter „Alles läuft super!“', () => {
  const zAt = t => { setClock(new Date(t)); return z(); };
  const w1 = welt.news(zAt('2027-03-02T12:00'));
  assert.ok(w1.includes('Nur noch 3 Plätze!') && w1.some(x => x.startsWith('Lambo-Guru')));
  assert.equal(w1.some(x => /Dropshipping|Trading-Bot|Premium-Modul/.test(x)), false, 'nichts aus der Zukunft');
  assert.equal(welt.news(zAt('2027-03-16T12:00')).filter(x => /Guru:/.test(x)).length, 3);
  const anteil = t => { const n = welt.news(zAt(t)); return n.filter(x => x === SUPER).length / n.length; };
  const zahl = t => welt.news(zAt(t)).filter(x => x === SUPER).length;
  assert.deepEqual([K0 - 5 * TAG, K0 - 3 * TAG + 1, K0 - 2 * TAG + 1, K0 - TAG + 1, K0 + 1].map(zahl), [0, 1, 2, 3, 3]);
  assert.ok(anteil(K0 - 3 * TAG + 1) < anteil(K0 - 2 * TAG + 1) && anteil(K0 - 2 * TAG + 1) < anteil(K0 - TAG + 1), 'immer öfter');
  assert.ok(welt.news(zAt(K0 - 3 * TAG + 1)).some(x => /Auszahlungen kommen leicht verspätet/.test(x)));
  assert.equal(welt.news(zAt(K0 - 3 * TAG + 1)).some(x => /Viktor/.test(x)), false);
  assert.ok(welt.news(zAt(K0 - 2 * TAG + 1)).some(x => /Crash-Gerücht: Viktor/.test(x)));
  assert.ok(welt.news(zAt(KOLLAPS + 1)).some(x => /Downline ist vorübergehend nicht erreichbar/.test(x)));
  // über den Rahmen: Ticker-Zeilen und beigemischte Sprüche
  at(K0 - 6 * TAG);
  assert.deepEqual(J.look().news, welt.news(z()));
  const sagt = (id, kind) => { const s = new Set(); for (let i = 0; i < 300; i++) s.add(pickLine(id, kind)); return s; };
  assert.ok(sagt('christian', 'appear').has('Plus 70 Prozent mit Lambo!') && sagt('christian', 'appear').has('Plus 70 Prozent. Wie immer.'), 'mischt sich unter die alten');
  assert.equal(sagt('viktor', 'fight').has('Ich hab da ein Crash-Gerücht.'), false, 'noch kein Gerücht');
  at(K0 - TAG + 1); J.look();
  assert.ok(sagt('viktor', 'fight').has('Ich hab da ein Crash-Gerücht.') && sagt('moshe', 'fight').has('Alles läuft super!'));
  at('2027-03-26T08:00'); J.look();
  assert.equal(sagt('christian', 'appear').has('Plus 70 Prozent mit Lambo!'), false, 'nach dem Fenster wieder nur die alten');
  setClock(null);
});

test('Banner und Seminar-Plakate: Modul und Guru der Woche, am 25.3. der Boss-Rush; ein Plakat an jeder Arena', () => {
  const b = t => { at(t); return welt.banner(z()); };
  assert.deepEqual(b('2027-03-02T12:00'), { title: 'Rabino Empire Masterclass', face: 'moshe', line: 'Modul 1: Der Lambo-Guru. Gratis-Webinar, nur noch 12 Plätze.' });
  assert.match(b('2027-03-09T12:00').line, /^Modul 2: Der Dropshipping-Guru/);
  assert.match(b('2027-03-17T12:00').line, /^Modul 3: Der Trading-Bot-Guru/);
  assert.match(b('2027-03-23T12:00').line, /^Modul 4: Moshe Hillel/);
  assert.equal(b('2027-03-25T12:00').line, 'Heute: Boss-Rush auf der Rabino Expo.');
  env(fresh());
  const deko = J.deco({ lat: 51, lon: 7 });
  assert.deepEqual(deko.map(d => d.id), ARENAS.map(a => `plakat-${a.id}`));
  for (const d of deko) { const a = ARENAS.find(x => `plakat-${x.id}` === d.id); assert.ok(Math.abs(d.lat - a.lat) < 0.001 && Math.abs(d.lon - a.lon) < 0.001 && !d.tap && d.jahr === 'm03-expo'); }
  assert.ok(datei('art/jahr/m03-expo/b/deko-plakat.png'));
  setClock(null);
});

test('Coach-Rüther: Headset als Overlay über dem echten Gesicht, 25 % der Spawns im Fenster, eigene Dex-Zeile', () => {
  const save = fresh(); env(save);
  const anteil = () => { const r = J.spawnRules(); let n = 0, all = 0; for (let k = 0; k < 80; k++) for (const s of updateSpawns({ spawns: [], player: { lat: 51.3, lon: 7.4 }, arenas: [], ruethers: RUETHERS, now: 1, rng: rng(k + 1), festive: 0, skins: r.skins, weights: r.weights })) { all++; if (s.skin === 'coach') n++; } return n / all; };
  at('2027-03-12T12:00');
  assert.deepEqual(J.spawnRules().skins, [{ id: 'coach', share: 0.25 }]);
  const a = anteil();
  assert.ok(a > 0.18 && a < 0.32, `rund 25 %: ${a}`);
  assert.deepEqual(EXT.dexRows(save), [{ id: 'coach', name: 'Coach', only: null, has: [] }]);
  catchReward(save, 'viktor', 'selten', 5, 'coach');
  assert.equal(save.box.at(-1).skin, 'coach');
  assert.equal(skinClass('coach', 'viktor'), ' x-skin x-coach x-coach-viktor');
  assert.deepEqual(skinDex(save, 'coach'), ['viktor']);
  at('2027-03-26T12:00');
  assert.equal(anteil(), 0, 'nach dem Fenster keine neuen');
  assert.deepEqual(EXT.dexRows(save).filter(r => EXT.skins[r.id].jahr === M.id).map(r => [r.id, r.has]), [['coach', ['viktor']]], 'die Dex-Zeile bleibt, sobald einer gefangen ist'); // am 26.3. läuft der April mit seiner eigenen Zeile
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).box.at(-1).skin, 'coach');
  // das Overlay kommt aus der eigenen CSS und lässt das Gesicht frei; alle Bilder der CSS gibt es
  const css = readFileSync(new URL('../../css/jahr/m03-expo-b.css', import.meta.url), 'utf8');
  assert.match(css, /\.x-coach::before \{ background-image: url\(\.\.\/\.\.\/art\/jahr\/m03-expo\/b\/skin-coach\.png\); \}/);
  for (const m of css.matchAll(/url\(\.\.\/\.\.\/([^)]+)\)/g)) assert.ok(datei(m[1]), m[1]);
  for (const sel of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:^|\})\s*([^{}@]+)\{/g)) for (const s of sel[1].split(',')) assert.match(s.trim(), /^(\.m03b-|\.x-coach|body\[data-jahr~="m03-expo"\]|from$|to$|50%$)/, `Selektor ${s.trim()}`);
  setClock(null);
});

test('Stundenplan: begonnene Module mit Guru, Missionen und Stand; kommende Module ohne Guru und ohne Inhalt', () => {
  const save = fresh(); env(save);
  at('2027-03-02T12:00');
  let html = planHtml(api());
  assert.match(html, /Modul 1: Der Lambo-Guru/);
  assert.match(html, /seit 1\.3\. · Missionen 0 von 2/);
  assert.match(html, /Stand auf der Expo: Lv\. 1 von 5/);
  assert.equal((html.match(/wird noch aufgezeichnet/g) || []).length, 3);
  for (const g of GURUS.slice(1)) assert.equal(html.includes(g), false, `${g} steht noch nirgends`);
  assert.equal(/Dropshipping|Trading|Boss-Rush|Zusammenbruch|zusammen/.test(html), false);
  assert.match(html, /Modul 2<\/b><span class="sub">ab 8\.3\./);
  fertig(save, MODUL_MISSIONEN[0]); save.arenaLevels[STAENDE[0]] = 5; save.arenaMastered[STAENDE[0]] = true;
  at('2027-03-25T12:00');
  html = planHtml(api());
  assert.match(html, /Missionen 2 von 2 · abgeschlossen/);
  assert.match(html, /Stand auf der Expo: gemeistert/);
  for (const g of GURUS) assert.ok(html.includes(g));
  assert.match(html, /Heute: Abschluss auf der großen Bühne/);
  assert.equal(html.includes('wird noch aufgezeichnet'), false);
  // Einstiege im Event-Screen öffnen den Screen auf dem passenden Reiter
  const log = env(save);
  assert.equal(J.sections().find(s => s.id === 'plan').text, 'Modul 4 von 4: Moshe Hillel');
  J.onSection('m03-expo', 'zert');
  assert.equal(log.at(-1), 'open:m03-expo');
  assert.deepEqual([screen.title, typeof screen.mount, typeof screen.show], ['Masterclass', 'function', 'function']);
  zeigeTab('plan');
  setClock(null);
});

test('Zertifikat und Erfolge: ein Modul = beide Missionen der Woche; alle vier = „Zertifizierter Rabino Coach“ mit Bild zum Teilen', () => {
  const save = fresh(); env(save);
  at('2027-03-24T12:00');
  assert.deepEqual(ALLE, ['m03-lambo', 'm03-teilnehmer', 'm03-zypern', 'm03-paketflut', 'm03-bot', 'm03-insider', 'm03-kulisse', 'm03-masterclass']);
  assert.deepEqual(welt.achievements.map(a => [a.id, a.name]), [['m03-coach', 'Zertifizierter Rabino Coach'], ['m03-ausgestiegen', 'Rechtzeitig ausgestiegen'], ['m03-lambo-zurueck', 'Lambo zurückgegeben'], ['m03-bot-abgeklemmt', 'Bot abgeklemmt'], ['m03-gesprengt', 'Masterclass gesprengt']]);
  assert.deepEqual(J.checkAchievements(save).map(a => a.id), []);
  fertig(save, ['m03-lambo', 'm03-zypern', 'm03-paketflut', 'm03-bot']);
  assert.equal(moduleFertig(api().done), 1, 'nur Modul 2 ist ganz geschafft');
  assert.deepEqual(J.checkAchievements(save).map(a => a.id), ['m03-bot-abgeklemmt']);
  assert.equal(J.sections().find(s => s.id === 'zert').text, '1 von 4 Modulen abgeschlossen');
  let html = zertHtml(api());
  assert.match(html, /Noch nicht zertifiziert/);
  assert.equal((html.match(/m03b-check ok/g) || []).length, 1);
  assert.equal(html.includes('<canvas'), false);
  save.arenaMastered[STAENDE[0]] = true;
  assert.deepEqual(J.checkAchievements(save).map(a => a.id), ['m03-lambo-zurueck']);
  fertig(save, ALLE.filter(id => id !== 'm03-masterclass'));
  assert.deepEqual([moduleFertig(api().done), J.checkAchievements(save).length], [3, 0]);
  at('2027-03-25T18:00');
  fertig(save, ['m03-masterclass']);
  assert.deepEqual(J.checkAchievements(save).map(a => a.id), ['m03-coach', 'm03-gesprengt']);
  html = zertHtml(api());
  assert.match(html, /<canvas class="m03b-zert" width="720" height="960">/);
  assert.match(html, /data-act="teilen"/);
  assert.deepEqual([J.sections().find(s => s.id === 'zert').done, J.syncFields()], [true, { m03titel: 2 }]);
  assert.equal(titelText(3), 'Zertifizierter Rabino Coach · Premium-Mitglied');
  // Erfolge nennen nichts, was erst später im Monat kommt (sie stehen ab dem 1.3. im Profil)
  for (const a of welt.achievements) assert.equal(/Dropshipping|Trading|Boss-Rush|Zusammenbruch|Pyramide|25\.3/.test(`${a.name} ${a.desc}`), false, a.id);
  // nach dem Fenster zählen sie weiter (nachgeholt geht nicht, aber ein geladener Stand behält sie)
  at('2027-07-01T12:00');
  assert.deepEqual(J.checkAchievements(save), []);
  assert.ok(save.achievements['m03-coach']);
  setClock(null);
});

test('Finale: Wer die Masterclass sprengt, sieht einmal Moshe mit dem Koffer zum Flughafen rennen', () => {
  const save = fresh(), log = env(save);
  at('2027-03-25T18:00');
  J.emit('quest', { id: 'm03-kulisse', result: 'success', first: true });
  J.emit('quest', { id: 'm03-masterclass', result: 'fail', first: false });
  J.tick();
  assert.deepEqual([api().state.flucht, log.filter(x => x.startsWith('popup:')).length], [0, 0]);
  J.emit('quest', { id: 'm03-masterclass', result: 'success', first: true });
  assert.equal(api().state.flucht, 1);
  env(save, { busy: () => true }); J.tick();
  assert.equal(api().state.flucht, 1, 'nie über Kampf, Fang, Quest oder Flug');
  const l2 = env(save); J.tick();
  assert.deepEqual([api().state.flucht, l2.filter(x => x.startsWith('popup:'))], [2, ['popup:Masterclass gesprengt']]);
  J.emit('quest', { id: 'm03-masterclass', result: 'success', first: false }); J.tick(); J.tick();
  assert.equal(l2.filter(x => x.startsWith('popup:')).length, 1, 'nur einmal');
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).jahr['m03-expo'].sys.flucht, 2);
  assert.ok(datei('art/jahr/m03-expo/b/koffer.png'));
  setClock(null);
});

test('Online-Welt: es kommt nur der Titel dazu, als sync-Feld durch die echte Zusammenführung mit signierten Nachrichten', async () => {
  assert.deepEqual(Object.keys(welt.online.kinds), [], 'keine eigene Nachrichtenart: „Online kommt nichts weiter dazu“');
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), t0 = Date.now() - 2 * TAG;
  const SYNC = { nickname: 'Adolf', avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
  assert.deepEqual(clean('sync', { ...SYNC, x: { m03titel: 3, fremd: 1 } }).x, { m03titel: 3 });
  for (const bad of [0, 4, -1, '3', 2.5, null, {}, [1]]) assert.equal('x' in clean('sync', { ...SYNC, x: { m03titel: bad } }), false, `Titel ${JSON.stringify(bad)} kommt nicht an`);
  const msgs = [await makeMessage(sa, 'sync', clean('sync', { ...SYNC, x: { m03titel: 3 } }), t0), await makeMessage(sb, 'sync', clean('sync', { ...SYNC, nickname: 'BTC', x: { m03titel: 1 } }), t0 + 1)];
  for (const m of msgs) assert.ok(await validate(m));
  assert.equal(await validate({ ...msgs[1], d: { ...msgs[1].d, x: { m03titel: 3 } } }), null, 'eine veränderte Nachricht fällt durch');
  const items = msgs.map((msg, i) => ({ time: 100 + i, msg })), s = merge(emptyState(), items);
  assert.deepEqual(merge(s, items), s);
  const liste = toAppState(s, Date.now(), { id: sb.id }).leaderboard;
  at('2027-03-20T09:00');
  env(fresh());
  const zusatz = row => EXT.board().map(f => f(row)).filter(Boolean);
  assert.deepEqual(zusatz(liste.find(p => p.nickname === 'Adolf')), ['Zertifizierter Rabino Coach · Premium-Mitglied']);
  assert.deepEqual(zusatz(liste.find(p => p.nickname === 'BTC')), ['Premium-Mitglied']);
  assert.deepEqual(zusatz({ x: {} }), []);
  // Feed: nur die zwei Meldungen der Downline (test/jahr/m03-expo-b-downline.test.mjs), sonst sendet der Monat nichts
  const src = ['welt.js', 'b/downline.js', 'b/screen.js', 'b/plan.js'].map(f => readFileSync(new URL(`../../js/jahr/m03-expo/${f}`, import.meta.url), 'utf8')).join('\n');
  assert.equal((src.match(/online\.feed\(/g) || []).length, 2);
  assert.equal(/online\.send\(/.test(src), false);
  setClock(null);
});

test('Wrapped und Hausregeln: Karte fürs Jahr; die Dateien halten sich an die Regeln für Monats-Code', () => {
  assert.deepEqual(welt.wrapped({ sys: null }), [{ id: 'm03-provision', label: 'Provision aus der Downline', value: 0, unit: 'Sats', face: 'moshe', note: 'Nie eingestiegen. Vernünftig.' }]);
  assert.equal(welt.wrapped({ sys: { raus: { t: 1, sats: 4321, n: 3 } } })[0].value, 4321);
  const save = fresh(); env(save); at('2027-12-28T12:00');
  assert.deepEqual(EXT.wrapped(save).filter(c => c.id.startsWith('m03-')).map(c => c.label), ['Provision aus der Downline']);
  const dir = new URL('../../js/jahr/m03-expo/', import.meta.url);
  for (const f of ['welt.js', ...readdirSync(new URL('b/', dir)).map(n => `b/${n}`)]) {
    const src = readFileSync(new URL(f, dir), 'utf8');
    assert.match(src, /^export /m, `${f}: mindestens ein export`);
    assert.equal(/new Date\(\)|Date\.now\(\)/.test(src), false, `${f}: Zeit nur über api.now() und z.now`);
    for (const m of src.matchAll(/from '([^']+)'/g)) assert.match(m[1], /^(\.\.\/)+(data|ext|clock)\.js$|^(\.\.\/)+(kern|muster|figuren)\.js$|^\.\/(b\/)?[a-z]+\.js$/, `${f} importiert ${m[1]}`);
    for (const m of src.matchAll(/art\/jahr\/m03-expo\/b\/[\w-]+\.png/g)) assert.ok(datei(m[0]), m[0]);
  }
  // Witze gehen aufs Genre, nicht auf Personen: keine Religion, keine Herkunft in den Texten des Monats
  const texte = ['welt.js', 'b/screen.js', 'b/plan.js'].map(f => readFileSync(new URL(f, dir), 'utf8')).join('\n');
  assert.equal(/jüdisch|Jude|Rabbi\b|Schalom|koscher|Synagoge/i.test(texte), false);
  setClock(null);
});

test('Screen „Masterclass“ ohne Browser: Einhängen, Reiter, Rekrutieren, Aussteigen mit Rückfrage, Zertifikat-Bild rechnen durch', async () => {
  const save = fresh(), log = env(save, { popup: async o => { log.push(`popup:${o.title}`); return 1; } });
  at('2027-03-04T12:00');
  // kleinste Attrappe der Oberfläche: nur was mount, show und der Klick-Handler anfassen
  let klick = null;
  const body = { innerHTML: '', parentElement: { querySelectorAll: () => [{ dataset: { tab: 'plan' }, classList: { toggle() {} } }], addEventListener: (typ, f) => { klick = f; } }, querySelector: () => null };
  const el = { innerHTML: '', querySelector: () => body };
  const tipp = dataset => klick({ target: { closest: () => ({ dataset, disabled: false }) } });
  screen.mount(el, api());
  assert.match(el.innerHTML, /data-tab="plan">Stundenplan<.*data-tab="downline">Downline<.*data-tab="zert">Zertifikat</);
  zeigeTab('plan'); screen.show(api());
  assert.match(body.innerHTML, /Modul 1: Der Lambo-Guru/);
  await tipp({ tab: 'downline' });
  assert.match(body.innerHTML, /Rekrutiere Rüther aus deiner Box/);
  assert.doesNotMatch(body.innerHTML, /m03b-kandidat/);
  await tipp({ act: 'wahl' });
  assert.equal((body.innerHTML.match(/m03b-kandidat/g) || []).length, 5, 'die Liste zeigt die freien Exemplare');
  await tipp({ uid: save.box[0].uid });
  assert.deepEqual([api().state.mit.length, EXT.locked(save).size, log.at(-1)], [1, 1, 'toast:Rekrutiert. Zahlt ab heute Provision.']);
  await tipp({ uid: save.box[0].uid });
  assert.equal(log.at(-1), 'toast:Dieses Exemplar geht nicht.');
  at('2027-03-06T12:00');
  await tipp({ act: 'raus' });
  assert.deepEqual([api().state.raus.sats, save.sats, EXT.locked(save).size], [40, 20_040, 0]);
  assert.ok(log.includes('popup:Aussteigen?') && log.at(-1).startsWith('toast:Ausgestiegen: +40 Sats'));
  assert.match(body.innerHTML, /Du bist raus/);
  // Zertifikat: das Bild wird mit dem Gesicht des Anführers und dem Headset gezeichnet (hier auf eine Attrappe)
  const { zertCanvas } = await import('../../js/jahr/m03-expo/b/screen.js');
  const texte = [], bilder = [], ctx = new Proxy({}, { get: (o, k) => (k === 'fillText' ? s => texte.push(s) : k === 'drawImage' ? img => bilder.push(img.src) : () => {}), set: () => true });
  const alt = globalThis.Image;
  globalThis.Image = class { constructor() { this.naturalWidth = 64; } async decode() {} };
  try {
    fertig(save, ALLE); api().inv.add('premium'); save.team = [save.box.find(i => i.id === 'hildegard').uid];
    await zertCanvas(api(), { getContext: () => ctx });
    assert.deepEqual(bilder, ['sprites/hildegard.png', 'art/jahr/m03-expo/b/skin-coach.png'], 'echtes Gesicht, darüber das Headset');
    for (const s of ['Zertifikat', 'Adolf', 'Zertifizierter Rabino Coach', 'Premium-Mitglied', 'Moshe Hillel']) assert.ok(texte.includes(s), s);
  } finally { globalThis.Image = alt; }
  await tipp({ tab: 'zert' });
  assert.match(body.innerHTML, /<canvas class="m03b-zert"/);
  zeigeTab('plan');
  setClock(null);
});
