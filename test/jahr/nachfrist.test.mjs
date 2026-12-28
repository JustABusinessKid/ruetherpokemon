// Jahresplan 2027: Nachfrist (js/jahr/kern.js, Abschnitt „Nachfrist“). Sebi: „Finale sollen so 4 tage spielbar sein“: Jedes Finale ist
// am geplanten Tag und an den drei folgenden Tagen spielbar (nach: 3), auch wenn sein Event und sein Monat dann schon vorbei sind.
// Geprüft gegen die echten Monate: Sichtbarkeit und Startbarkeit je Finale, Buchung von Belohnung, Kapitel und Abschluss in der Nachfrist,
// dass sonst nichts vom abgelaufenen Monat wiederkommt, dass der Folgemonat daneben unberührt läuft, und alles, was am Finale hängt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS, ARENA_BY_ID } from '../../js/data.js';
import { emptySaveV3, catchReward, migrate } from '../../js/progress.js';
import * as SCHANZE from '../../js/jahr/m06-sommerfest/b/schanze.js';
import { screen as masterclass, zeigeTab } from '../../js/jahr/m03-expo/b/screen.js';

const FINALE = [
  // die Ostsee-Kur (aus dem Februar in den Mai gezogen) endet am 28.5. mitten im Mai: Ihre Nachfrist (29.–31.5.) steht neben dem laufenden Mai.
  // tour: Im Mai zieht jede geschaffte Mission den Bollerwagen 3 km weiter (m05-mai b/tour.js on.quest), auch das Abschiedsessen der Kur
  { m: 'm05-zingst', ev: 'm02-zingst', id: 'm02-abschied', tag: '2027-05-28', folge: 'm05-mai', tour: true },
  { m: 'm03-expo', ev: 'm03-kurs', id: 'm03-masterclass', tag: '2027-03-25', folge: 'm04-ostern', arena: 'm03-rush', einstieg: ['zert'] },
  { m: 'm05-mai', ev: 'm05-tour', id: 'm05-herrentag', tag: '2027-05-31', folge: 'm06-sommerfest' },
  { m: 'm06-sommerfest', ev: 'm06-sommerfest', id: 'm06-finale', tag: '2027-06-30', folge: 'm07-splash' },
  { m: 'm07-splash', ev: 'm07-fest', id: 'm07-splash', tag: '2027-07-31', folge: 'm08-ibiza' },
  { m: 'm10-uptober', ev: 'm10-halloween', id: 'm10-party', tag: '2027-10-31', folge: 'm11-blackout' },
  { m: 'm11-blackout', ev: 'm11-blackout', id: 'm11-licht-an', tag: '2027-11-27', folge: 'm12-lichterkrieg' },
];
const zwei = n => String(n).padStart(2, '0');
// Kalendertag n Tage nach s ('JJJJ-MM-TT')
const plus = (s, n) => { const [y, m, d] = s.split('-').map(Number), x = new Date(y, m - 1, d + n); return `${x.getFullYear()}-${zwei(x.getMonth() + 1)}-${zwei(x.getDate())}`; };
const at = s => setClock(new Date(s));
const OK = { result: 'success', score: 1, alarmFree: false };
const POS = { lat: 51.06, lon: 6.87 };
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 0;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => {}, toast: t => log.push(`toast:${t}`), popup: async o => { log.push(`popup:${o.title}`, `html:${o.html || ''}`); return 0; }, sfx() {}, haptic() {}, xp() {},
    open: id => log.push(`open:${id}`), back() {}, busy: () => false, online: null, pos: () => POS, kurs: () => null,
    fx: { feuerwerk: o => log.push(`feuerwerk:${JSON.stringify(o)}`), regen() {} }, ...extra });
  return log;
}
const teile = F => { const m = J.monat(F.m), ev = m.a.events.find(e => e.id === F.ev); return { m, ev, def: ev.missions[F.id] }; };
// alle anderen Missionen des Events sind geschafft: Das Finale ist frei, und sein Erfolg schließt Kapitel und Event ab
const bereit = (save, F) => { for (const id of Object.keys(teile(F).ev.missions)) if (id !== F.id) save.questLog[id] = { done: true, best: 1 }; return save; };
const eintrag = (save, id) => J.schau(save).find(e => e.m.id === id) || null;
const karten = e => (e ? e.events.flatMap(v => v.chapters.flatMap(c => c.missions)) : []);

test('Daten: Die sieben Finale und der Boss-Rush tragen nach: 3, ihr Termin ist der aus dem Plan; sonst hat nichts eine Nachfrist', () => {
  for (const F of FINALE) {
    const { m, ev, def } = teile(F);
    assert.deepEqual([def.from, def.nach, def.to, def.sats], [F.tag, 3, undefined, 12_000], F.id);
    assert.equal(J.bis(ev.to || m.to), J.bis(F.tag), `${F.id}: der Termin ist der letzte Tag des Events`);
  }
  const rush = J.monat('m03-expo').b.arenas.find(a => a.id === 'm03-rush');
  assert.deepEqual([rush.from, rush.to, rush.nach], ['2027-03-25', '2027-03-25', 3]);
  const mit = J.monate().filter(m => m.id !== 'm98-frist').flatMap(m => [...(m.a?.events || []).flatMap(ev => Object.entries(ev.missions).filter(([, d]) => d.nach).map(([id]) => id)), ...(m.b?.arenas || []).filter(a => a.nach).map(a => a.id)]);
  assert.deepEqual(mit.sort(), [...FINALE.map(F => F.id), 'm03-rush'].sort());
  // Januar: „Die Glocke“ beginnt am 28.1. und läuft im Fenster des Monats bis zum 31.1., also vier Tage ohne Nachfrist
  const glocke = J.monat('m01-wallstreet').a.events[0].missions['m01-glocke'];
  assert.deepEqual([glocke.from, glocke.nach, (J.bis('2027-01-31') - J.von(glocke.from)) / 86_400_000], ['2027-01-28', undefined, 4]);
});

test('Jedes Finale: am Vortag nirgends, am Termin und an den drei Folgetagen sichtbar und startbar, am Tag danach weg', () => {
  for (const F of FINALE) {
    const { m, ev } = teile(F), save = bereit(fresh(), F);
    env(save);
    const zustand = () => J.missionState(save, m, ev, F.id);
    at(`${plus(F.tag, -1)}T23:59`);
    assert.equal(zustand(), 'hidden', `${F.id}: am Vortag`);
    assert.equal(karten(eintrag(save, F.m)).some(q => q.id === F.id), false);
    for (let n = 0; n <= 3; n++) for (const uhr of ['00:00', '12:00', '23:59']) {
      const wann = `${plus(F.tag, n)}T${uhr}`;
      at(wann);
      assert.equal(zustand(), 'open', `${F.id} am ${wann}`);                                 // js/app.js openJahrMission startet bei 'open' und 'done'
      assert.equal(J.missionFor(save, F.id)?.id, F.id, `${F.id} am ${wann}: die Mission lässt sich laden`);
      assert.equal(J.eventVisible(m, ev), true);
      const e = eintrag(save, F.m), karte = karten(e).find(q => q.id === F.id);
      assert.ok(e && karte, `${F.id} am ${wann}: Einstieg (Banner, Eintrag im Quests-Tab, Event-Screen)`);
      assert.deepEqual([e.nach, e.bis, karte.state, karte.bis, J.zeit(m).aktiv, J.zeit(m).nach], n ? [true, plus(F.tag, 3), 'open', plus(F.tag, 3), false, true] : [false, null, 'open', null, true, false], wann);
    }
    at(`${plus(F.tag, 4)}T00:00`);
    assert.deepEqual([zustand(), J.eventVisible(m, ev), eintrag(save, F.m), J.zeit(m).nach], ['hidden', false, null, false], `${F.id}: nach der Nachfrist weg`);
  }
  setClock(null);
});

test('In der Nachfrist steht vom abgelaufenen Monat nur das Finale da: keine andere Mission, keine Deko, keine Stops, keine Spawns, kein Shop, kein Look', () => {
  for (const F of FINALE) {
    const { m } = teile(F), save = bereit(fresh(), F);
    env(save);
    for (const n of [1, 2, 3]) {
      at(`${plus(F.tag, n)}T12:00`);
      const e = eintrag(save, F.m), wann = `${F.m} +${n}`;
      assert.deepEqual([karten(e).map(q => q.id), e.arenas.map(a => a.id), e.sections.map(s => s.id), e.ziele], [[F.id], F.arena ? [F.arena] : [], F.einstieg || [], []], wann);
      const L = J.look();
      assert.deepEqual(L.ids, [F.folge], `${wann}: body[data-jahr] trägt nur den Folgemonat`);
      assert.deepEqual(J.deco(POS).filter(d => d.jahr === F.m), [], `${wann}: Deko`);
      assert.deepEqual(J.shopItems().filter(i => i.jahr === F.m), [], `${wann}: Shop`);
      assert.deepEqual(J.spawnRules().skins.filter(k => (m.b.skins || []).some(x => x.id === k.id)), [], `${wann}: Varianten in den Spawns`);
      assert.deepEqual(J.charterZiele().filter(z => z.monat === F.m), [], `${wann}: Charter`);
      assert.deepEqual(J.sections().filter(s => s.monat === F.m).map(s => s.id), F.einstieg || [], `${wann}: Einstiege`);
      assert.ok(J.arenasNow().filter(a => a.jahr === F.m).every(a => a.bleibt || a.id === F.arena), `${wann}: nur dauerhafte Arenen und die mit Nachfrist`);
      assert.notEqual(J.dunkel()?.monat, F.m, `${wann}: dunkle Karte`);
      // Stops kommen höchstens vom Folgemonat
      const folge = J.monat(F.folge), soll = folge.b.stops ? folge.b.stops(J.zeit(folge), J.apiFor(folge))?.name ?? null : null;
      assert.equal(J.stopRules()?.name ?? null, soll, `${wann}: Stops`);
    }
  }
  setClock(null);
});

test('Monatsgrenze: Nachfrist und Folgemonat stehen als zwei Einträge nebeneinander, der laufende Monat zuerst, jeder mit eigenem Stand', () => {
  for (const F of FINALE) {
    const save = bereit(fresh(), F);
    env(save);
    at(`${plus(F.tag, 2)}T12:00`);
    const liste = J.schau(save);
    // auch der Dezember: Er beginnt am 28.11. mit „Stromkasten“, Arena und Lichterduell, das November-Finale steht bis zum 30.11. daneben
    assert.deepEqual(liste.map(e => [e.m.id, e.nach]), [[F.folge, false], [F.m, true]], `${F.m}: zwei Einträge`);
    // der Folgemonat zeigt genau das, was er ohne die Nachfrist zeigt
    const folge = J.monat(F.folge), solo = (folge.a?.events || []).filter(ev => J.eventVisible(folge, ev)).map(ev => J.eventView(save, folge, ev)).filter(v => v.chapters.length);
    assert.deepEqual(JSON.parse(JSON.stringify(liste[0].events)), JSON.parse(JSON.stringify(solo)), `${F.folge}: Missionen unberührt`);
    assert.deepEqual(liste[0].arenas.map(a => a.id), (folge.b?.arenas || []).filter(a => J.arenaVisible(folge, a)).map(a => a.id));
    assert.equal(karten(liste[0]).some(q => q.id === F.id), false);
    // Buchung des Finales landet im Stand seines Monats, der Stand des Folgemonats bleibt, wie er war
    // (tour: bis auf den Zähler des Bollerwagens, der genau um diese eine Mission steigt)
    const stand = () => { const j = structuredClone(save.jahr?.[F.folge] ?? null); if (F.tour && j?.sys) Object.assign(j.sys, { missionen: 0, wochen: {} }); return JSON.stringify(j); };
    const gezogen = () => save.jahr?.[F.folge]?.sys?.missionen || 0, km = gezogen();
    const vorher = stand(), log = JSON.stringify(Object.keys(save.questLog).filter(id => id.startsWith(F.folge.slice(0, 4))));
    const r = J.finishMission(save, F.id, OK);
    assert.equal(r.m.id, F.m);
    assert.ok(save.jahr[F.m], `${F.m}: eigener Stand`);
    assert.equal(JSON.stringify(Object.keys(save.questLog).filter(id => id.startsWith(F.folge.slice(0, 4)))), log);
    assert.equal(stand(), vorher, `${F.folge}: Stand unberührt`);
    if (F.tour) assert.equal(gezogen(), km + 1, `${F.folge}: der Bollerwagen zählt die Mission der Kur`);
    assert.deepEqual(J.schau(save).map(e => [e.m.id, e.nach]), [[F.folge, false], [F.m, true]], 'nach dem Erfolg stehen weiter beide da (Finale: nochmal spielbar)');
  }
  setClock(null);
});

test('Buchung in der Nachfrist: volle Belohnung beim ersten Erfolg, Kapitel- und Abschlussbelohnung, danach 10 % je weiterem Erfolg', () => {
  for (const F of FINALE) {
    const { m, ev } = teile(F), save = bereit(fresh(), F);
    env(save);
    at(`${plus(F.tag, 3)}T20:00`);
    const kapitel = ev.chapters.find(c => c.missions.includes(F.id)), box = save.box.length;
    const r = J.finishMission(save, F.id, OK);
    assert.deepEqual([r.first, r.reward.sats, save.questLog[F.id].done], [true, 12_000, true], `${F.id}: 12.000 Sats`);
    assert.equal(!!save.jahr[F.m].ev.chap[kapitel.id], !!kapitel.reward, `${F.id}: Kapitel-Belohnung gebucht, wenn das Kapitel eine hat`);
    if (kapitel.reward) assert.ok(r.gained.some(g => g.title.startsWith('Kapitel geschafft')), F.id);
    if (!ev.final) { assert.deepEqual(save.jahr[F.m].ev.fin, {}); continue; } // November: kein Abschluss am Event, „Licht an“ macht die Welt (eigener Test)
    assert.equal(save.jahr[F.m].ev.fin[ev.id], true, `${F.id}: Abschluss gebucht`);
    const g = r.gained.find(x => x.final);
    assert.equal(g.title, `${ev.title}: alles geschafft`);
    const rw = ev.final.reward?.ruether;
    if (rw?.id === 'choice') assert.deepEqual([J.pendingPick(save).monat, save.jahr[F.m].picks.at(-1).rarity, save.jahr[F.m].picks.at(-1).skin], [F.m, rw.rarity, rw.skin], `${F.id}: Rüther nach Wahl`);
    else if (rw) assert.ok(save.box.length > box);
    // nochmal spielbar bis zum Ende der Nachfrist; der Abschluss wird nicht doppelt gebucht
    const nochmal = J.finishMission(save, F.id, OK);
    assert.deepEqual([J.missionState(save, m, ev, F.id), nochmal.first, nochmal.reward.sats, nochmal.gained], ['done', false, 1200, []]);
    assert.deepEqual(migrate(JSON.parse(JSON.stringify(save))).jahr[F.m].ev, save.jahr[F.m].ev, 'übersteht Speichern und Laden');
  }
  setClock(null);
});

test('Nachfrist zeigt nur, was startbar ist: Fehlt die Voraussetzung, gibt es keinen Eintrag und keinen toten Banner', () => {
  for (const F of FINALE) {
    const { m, ev, def } = teile(F), save = fresh();
    env(save);
    at(`${F.tag}T12:00`);
    const zu = !!(def.needs?.length || def.wenn);
    assert.equal(J.missionState(save, m, ev, F.id), zu ? 'locked' : 'open', `${F.id} am Termin: gesperrt sichtbar, wie bisher`);
    at(`${plus(F.tag, 1)}T12:00`);
    assert.equal(J.missionState(save, m, ev, F.id), zu ? 'hidden' : 'open', `${F.id} in der Nachfrist`);
    if (zu && !F.arena) assert.equal(eintrag(save, F.m), null, `${F.m}: kein Eintrag`);
  }
  setClock(null);
});

test('März in der Nachfrist: Boss-Rush spielbar, Moshes Abgang nach dem Finale, Erfolge, Zertifikat erreichbar, Anzeige wirbt weiter', () => {
  const F = FINALE[1], save = bereit(fresh(), F), log = env(save), rush = ARENA_BY_ID['m03-rush'];
  at('2027-03-27T12:00');
  assert.ok(J.arenasNow().includes(rush), 'js/app.js öffnet und wiederholt Monats-Arenen über arenasNow');
  assert.deepEqual(J.arenenMitOrt().filter(a => a.jahr === 'm03-expo'), [], 'virtuell: kein Schild auf der Karte');
  assert.equal(rush.address, 'Die große Bühne. Vom 25. bis zum 28.3.');
  const mods = J.battleMods(save, rush, ['christian']);
  assert.ok(mods.hp > 0 && mods.reward > 0 && mods.power > 0);
  assert.deepEqual(J.arenaWon(save, rush, { level: 1, mastered: false, first: true }), []);
  J.tick();
  assert.equal(log.some(x => x.startsWith('popup:')), false, 'ohne Finale keine Szene');
  J.finishMission(save, F.id, OK);
  assert.equal(save.jahr['m03-expo'].sys.flucht, 1);
  J.tick();
  assert.ok(log.includes('popup:Masterclass gesprengt'), 'Moshe rennt mit dem Koffer zum Flughafen');
  assert.equal(save.jahr['m03-expo'].sys.flucht, 2);
  J.tick();
  assert.equal(log.filter(x => x === 'popup:Masterclass gesprengt').length, 1, 'einmal');
  assert.deepEqual(J.checkAchievements(save).map(a => a.id).filter(id => ['m03-gesprengt', 'm03-coach'].includes(id)).sort(), ['m03-coach', 'm03-gesprengt']);
  assert.equal(J.anzeige().text, 'Nächste Masterclass im April. Nur noch 12 Plätze.');
  // das Zertifikat hängt am Abschluss: Sein Einstieg bleibt in der Nachfrist stehen, der Screen zeigt dann nur noch diesen Reiter
  const e = eintrag(save, 'm03-expo');
  assert.deepEqual(e.sections.map(s => [s.id, s.nach, s.done, s.go]), [['zert', true, true, 'Abholen']]);
  const knopf = { dataset: { tab: 'plan' }, an: {}, classList: { toggle(k, v) { knopf.an[k] = v; } } };
  const body = { innerHTML: '', parentElement: { querySelectorAll: () => [knopf], addEventListener() {} }, querySelector: () => null };
  masterclass.mount({ innerHTML: '', querySelector: () => body }, J.apiFor(e.m));
  zeigeTab('plan'); masterclass.show(J.apiFor(e.m));
  assert.match(body.innerHTML, /canvas class="m03b-zert"/);
  assert.equal(knopf.an['m03b-weg'], true, 'die Reiter Stundenplan und Downline sind weg');
  at('2027-03-20T12:00'); zeigeTab('plan'); masterclass.show(J.apiFor(e.m));
  assert.deepEqual([knopf.an['m03b-weg'], /canvas class="m03b-zert"/.test(body.innerHTML)], [false, false], 'im Fenster wie bisher: Reiter da, Stundenplan offen');
  at('2027-03-29T00:00');
  assert.deepEqual([J.arenasNow().includes(rush), eintrag(save, 'm03-expo'), J.sections().filter(s => s.monat === 'm03-expo')], [false, null, []], 'nach der Nachfrist ist alles weg');
  setClock(null);
});

test('Juni in der Nachfrist: Feuerwerk und Bonus für die Schanze, wie sie am Ende des Fests stand; der Bonus kommt nach, wenn sie erst später lädt', () => {
  const F = FINALE[3], fach = (stufen, t) => ({ lager: {}, st: Object.fromEntries(Object.entries(stufen).map(([s, lv]) => [s, { lv, top: lv, t }])), von: {} });
  const save = bereit(fresh(), F), log = env(save), api = J.apiFor(J.monat(F.m));
  at('2027-06-30T18:00');
  api.state.lokal = fach({ grill: 3, dj: 2, becken: 2 }, +api.now()); // am Festabend gepflegt
  at('2027-07-03T12:00');
  assert.equal(SCHANZE.stufen(SCHANZE.stand(api.state.lokal, +api.now())), 6, 'ohne Ruhe wäre das Planschbecken bis zum 3.7. eine Stufe gefallen (Frist 2 Tage, pflegen kann niemand mehr)');
  const sats = save.sats;
  J.finishMission(save, F.id, OK);
  assert.deepEqual(log.filter(x => x.startsWith('feuerwerk')), ['feuerwerk:{"farben":[1,3,7,8],"n":22}'], 'das Feuerwerk aus Silvester, Länge nach den 7 Stufen vom 30.6.');
  assert.ok(log.includes('toast:Zum Fest standen 7 von 18 Stufen: +7.000 Sats, +1 Super-Münzen.'));
  assert.deepEqual([save.sats - sats, save.items.supercoin, api.state.finale], [12_000 + 6000 + 7000, 3 + 1, true], 'Finale, Kapitel „Das Fest“ (6.000 Sats, 3 Münzen), Bonus der Schanze');
  J.tick(); J.emit('quest', { id: F.id, result: 'success', first: false });
  assert.equal(save.sats - sats, 25_000, 'der Bonus kommt einmal');
  // Online-Welt, die Schanze ist beim Erfolg noch nicht geladen: Der Sekundentakt zahlt in der Nachfrist nach, sobald sie da ist
  const zwei_ = bereit(fresh(), F);
  let geladen = null;
  const log2 = env(zwei_, { online: { live: true, ext: () => geladen, players: () => [{ id: 'a', nickname: 'Adolf', me: true, t: Date.now() }], sendExt: async () => null, postEvent() {} } });
  J.finishMission(zwei_, F.id, OK);
  assert.deepEqual([zwei_.jahr[F.m].sys.finale, log2.filter(x => x.startsWith('feuerwerk')).length], [false, 1]);
  J.tick();
  assert.equal(zwei_.jahr[F.m].sys.finale, false);
  geladen = fach({ grill: 3 }, Date.now());
  J.tick();
  assert.equal(zwei_.jahr[F.m].sys.finale, true);
  assert.ok(log2.includes('toast:Zum Fest standen 3 von 18 Stufen: +3.000 Sats, +1 Super-Münzen.'));
  // nach der Nachfrist ruht alles: Wer das Finale nie gespielt hat, bekommt durch den Takt nichts in den Spielstand
  const drei = fresh(); env(drei);
  for (const t of ['2027-07-02T12:00', '2027-07-05T12:00']) { at(t); J.tick(); assert.equal(drei.jahr?.[F.m], undefined, t); }
  setClock(null);
});

test('Oktober in der Nachfrist: Feuerwerk in Grün und Lila nach der Halloween-Party, Abschluss mit Halloween-Rüther nach Wahl', () => {
  const F = FINALE[5], save = bereit(fresh(), F), log = env(save);
  at('2027-11-02T12:00');
  assert.equal(J.feuerwerk(), null, 'das Feuerwerk im Fenster gehört dem 31.10.');
  const r = J.finishMission(save, F.id, OK);
  assert.deepEqual(log.filter(x => x.startsWith('feuerwerk')), ['feuerwerk:{"farben":[4,6],"n":12}']);
  assert.deepEqual([r.gained.find(g => g.final).title, J.pendingPick(save).pick.skin], ['Halloween: alles geschafft', 'halloween']);
  setClock(null);
});

test('November in der Nachfrist: „Licht an“ mit Blende und Stromrechnung, Erfolg, Dosenbier-Sperre für den Rest des Tages; die Karte bleibt hell', () => {
  const F = FINALE[6], M = J.monat(F.m), save = bereit(fresh(), F), log = env(save), DOSENBIER = 'Werfen mit Dosenbier';
  at('2027-11-26T12:00');
  J.tick(); // im Blackout dabei gewesen: alle sieben Stadtteile am Netz
  assert.deepEqual([Object.keys(save.jahr[F.m].sys.netz).length, save.jahr[F.m].sys.an, !!J.dunkel()], [7, false, true]);
  at('2027-11-29T12:00');
  J.tick();
  assert.deepEqual([J.dunkel(), J.look().ids, save.jahr[F.m].sys.an, log.includes('popup:Licht an')], [null, ['m12-lichterkrieg'], false, false], 'der Blackout ist vorbei, der Dezember läuft');
  assert.deepEqual(J.sperren(save), { kampf: {}, quest: {} });
  assert.equal(J.missionState(save, M, M.a.events[0], F.id), 'open');
  const r = J.finishMission(save, F.id, OK);
  assert.equal(r.reward.sats, 12_000);
  J.tick();
  const s = save.jahr[F.m].sys;
  assert.deepEqual([s.an, s.anTag, s.gefeiert, s.ohne], [true, '2027-11-29', true, true]);
  assert.ok(log.includes('popup:Licht an'));
  assert.match(log.find(x => x.startsWith('html:') && x.includes('Stromrechnung')), /Heute wirfst du hier kein Dosenbier mehr\.[\s\S]*ist heute gesperrt/);
  assert.deepEqual(J.checkAchievements(save).map(a => a.id).filter(id => id.startsWith('m11-erfolg-licht-an') || id === 'm11-erfolg-ohne-batterie').sort(), ['m11-erfolg-licht-an', 'm11-erfolg-ohne-batterie']);
  assert.deepEqual(J.sperren(save), { kampf: { [DOSENBIER]: 'Stromrechnung: heute kein Dosenbier mehr.' }, quest: { beer: 'Stromrechnung: heute kein Dosenbier mehr.' } });
  assert.equal(J.dunkel(), null, 'die Karte war schon hell und bleibt es');
  J.tick();
  assert.equal(log.filter(x => x === 'popup:Licht an').length, 1, 'die Szene kommt einmal');
  at('2027-11-30T00:00');
  assert.deepEqual(J.sperren(save), { kampf: {}, quest: {} }, 'am nächsten Tag ist der Wurf wieder frei');
  // am 27.11. bleibt es bei der Sperre bis zum 1. Advent, in der Nachfrist wirkt sie dann nicht noch einmal
  const zwei_ = bereit(fresh(), F), log2 = env(zwei_);
  at('2027-11-27T12:00'); J.tick(); J.finishMission(zwei_, F.id, OK); J.tick();
  assert.match(log2.find(x => x.startsWith('html:') && x.includes('Stromrechnung')), /Bis zum 1\. Advent wirfst du hier kein Dosenbier mehr\./);
  assert.deepEqual([zwei_.jahr[F.m].sys.anTag, J.sperren(zwei_).kampf[DOSENBIER]], ['2027-11-27', 'Stromrechnung: kein Dosenbier bis zum 1. Advent.']);
  at('2027-11-28T12:00'); J.tick();
  assert.deepEqual(J.sperren(zwei_), { kampf: {}, quest: {} });
  // wer im Blackout nie dabei war, bekommt durch den Takt der Nachfrist nichts in den Spielstand; nach der Nachfrist ruht der Takt ganz
  const drei = fresh(); env(drei);
  for (const t of ['2027-11-29T12:00', '2027-12-02T12:00']) { at(t); J.tick(); assert.equal(drei.jahr?.[F.m], undefined, t); }
  const vier = bereit(fresh(), F); env(vier);
  at('2027-11-26T12:00'); J.tick();
  vier.questLog[F.id] = { done: true, best: 1 };
  at('2027-12-01T12:00'); J.tick();
  assert.equal(vier.jahr[F.m].sys.an, false, 'nach der Nachfrist bleibt der Stand, wie er ist');
  setClock(null);
});

// ---------- der Baustein allein, an einem eigenen kleinen Monat: Nachfrist mitten im laufenden Monat, mit Uhrzeit, Arena, Einstieg ----------
const q = (id, name) => ({ id, name, place: 'Probe', intro: '' });
const P = J.installMonth({ id: 'm98-frist', name: 'Fristprobe', from: '2031-03-01', to: '2031-03-20',
  a: { missions: [q('m98-a', 'A'), q('m98-b', 'B'), q('m98-c', 'C')],
    events: [{ id: 'm98-teil', title: 'Teil', from: '2031-03-01', to: '2031-03-10', chapters: [{ id: 'k', title: 'K', missions: ['m98-a', 'm98-b'], reward: { sats: 500 } }],
      missions: { 'm98-a': { sats: 1000 }, 'm98-b': { from: '2031-03-10', nach: 2, sats: 1000, needs: ['m98-a'], lock: 'Erst A.' } }, final: { reward: { coins: 1 } } },
    { id: 'm98-uhr', title: 'Uhr', missions: { 'm98-c': { from: '2031-03-19T08:00', to: '2031-03-19T18:00', nach: 1, sats: 1000 } } }] },
  b: { bosses: { 'm98-boss': { name: 'Boss', btc: 10, fast: { name: 'x', damage: 1, every: 1000, warn: 100 }, charged: [] } },
    arenas: [{ id: 'm98-kurz', name: 'Kurz', boss: 'm98-boss', from: '2031-03-20', to: '2031-03-20', nach: 1 }, { id: 'm98-immer', name: 'Immer', boss: 'm98-boss', bleibt: true }, { id: 'm98-ohne', name: 'Ohne', boss: 'm98-boss' }],
    stops: () => ({ name: 'Probestand' }), shop: () => [{ id: 'm98-ding', name: 'Ding', cost: 1 }], deco: () => [{ id: 'm98-deko', lat: 1, lon: 1 }],
    system: { sections: () => [{ id: 'immer', title: 'Immer' }, { id: 'danach', title: 'Danach', nach: true }] } } });

test('Baustein: Nachfrist über das Ende des Events hinaus, während der Monat noch läuft; gesperrt heißt in der Nachfrist verborgen', () => {
  const save = fresh(), [TEIL] = P.a.events, sicht = () => (J.eventVisible(P, TEIL) ? J.eventView(save, P, TEIL).chapters.flatMap(c => c.missions.map(x => `${x.id}:${x.state}`)) : null);
  env(save);
  at('2031-03-10T12:00'); assert.deepEqual(sicht(), ['m98-a:open', 'm98-b:locked']);
  at('2031-03-11T12:00'); assert.deepEqual([sicht(), J.zeit(P).aktiv, J.zeit(P).nach], [[], true, false], 'A ist vorbei, B gesperrt: nichts zu zeigen; der Monat läuft, also keine Nachfrist des Monats');
  assert.deepEqual(eintrag(save, P.id).events, [], 'das leere Event steht nicht im Event-Screen');
  save.questLog['m98-a'] = { done: true, best: 1 };
  assert.deepEqual(sicht(), ['m98-b:open']);
  const e = eintrag(save, P.id);
  assert.deepEqual([e.nach, e.bis, karten(e).map(x => [x.id, x.bis]), e.sections.map(s => s.id), e.arenas.map(a => a.id)], [false, null, [['m98-b', '2031-03-12']], ['immer', 'danach'], ['m98-immer', 'm98-ohne']], 'der laufende Monat zeigt alles, die Karte nennt ihr Ende');
  at('2031-03-12T23:59');
  const r = J.finishMission(save, 'm98-b', OK);
  assert.deepEqual([r.reward.sats, save.jahr[P.id].ev, r.gained.map(g => g.title)], [1000, { chap: { k: true }, fin: { 'm98-teil': true } }, ['Kapitel geschafft: K', 'Teil: alles geschafft']]);
  at('2031-03-13T00:00'); assert.equal(sicht(), null);
  setClock(null);
});

test('Baustein: Fenster mit Uhrzeit, Arena mit Nachfrist, Einstieg mit nach, zwei Nachfristen mit verschiedenem Ende', () => {
  const save = fresh(), UHR = P.a.events[1], da = () => J.arenasNow().filter(a => a.jahr === P.id).map(a => a.id);
  env(save);
  const c = () => J.missionState(save, P, UHR, 'm98-c');
  at('2031-03-19T07:59'); assert.equal(c(), 'hidden');
  at('2031-03-19T08:00'); assert.equal(c(), 'open');
  at('2031-03-19T18:00'); assert.equal(c(), 'open', 'Ende mit Uhrzeit: Die Nachfrist läuft einen Tag ab dieser Uhrzeit');
  at('2031-03-20T12:00'); assert.deepEqual([c(), da()], ['open', ['m98-kurz', 'm98-immer', 'm98-ohne']]);
  at('2031-03-20T18:00'); assert.equal(c(), 'hidden');
  at('2031-03-21T00:00');
  const e = eintrag(save, P.id);
  assert.deepEqual([J.zeit(P).aktiv, J.zeit(P).nach, da()], [false, true, ['m98-kurz', 'm98-immer']], 'die dauerhafte Arena bleibt Arena, die ohne Nachfrist ist zu');
  assert.deepEqual([e.nach, e.bis, e.events, e.arenas.map(a => a.id), e.sections.map(s => s.id), e.ziele], [true, '2031-03-21', [], ['m98-kurz'], ['danach'], []], 'im Event-Screen der Nachfrist steht nur, was nach trägt');
  assert.deepEqual([J.stopRules(), EXT.shop(save), J.deco(POS), J.look().ids], [null, [], [], []], 'Stops, Shop, Deko und Look des Monats sind aus');
  at('2031-03-22T00:00');
  assert.deepEqual([J.zeit(P).nach, da(), eintrag(save, P.id), J.sections().filter(s => s.monat === P.id)], [false, ['m98-immer'], null, []]);
  setClock(null);
});
