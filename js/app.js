import { CONST, RUETHERS, RUETHER_BY_ID, QUEST_UNITS, BOSSES, ARENAS, CORE_ARENAS, ARENA_BY_ID, AD_ARENA, RARITY_BY_ID, SHOP, pickLine, setFestiveLines } from './data.js';
import * as storage from './storage.js';
import { createLocator, distance, offsetPoint, geoHint } from './geo.js';
import { updateSpawns, lureWave, lureTrim } from './spawn.js';
import { createMap } from './map.js';
import { createCatchScreen } from './catch.js';
import {
  createCollectionScreen, createDexScreen, createShopScreen, createArenaScreen, createVictoryScreen,
  createQuestsScreen, createLeaderboardScreen, createProfileScreen, createStopScreen, distText,
  createQuestTeamScreen, createQuestResultScreen, clock, askText } from './screens.js';
import { createBattleScreen } from './battle-ui.js';
import { makeFighter, makeBoss } from './battle.js';
import {
  catchReward, arenaWin, arenaReward, arenaScale, powerUp, buyItem, lureActive, dexCount, DEX_TOTAL, addXp, fuse, migrate,
  pickFood, feed, sell, sellDuplicates, levelUpUids, haunebuWin, startBeam, activeBeam, endBeam,
  haunebuActive, extendHaunebu, questsUnlocked, questResult, fighterStats, buyAbility, upgradeAbility, equipAbility, loadoutFor, mosheUnlocked, mosheInst,
  kieserWin, kieserTax, breitMult, BREIT_MS, BREIT_MULT, KIESER_CREDIT_MAX, startCharter, CHARTER_MS,
} from './progress.js';
import { playSummon, playBeam, playReturn } from './flight.js';
import { makeWild } from './wild.js';
import { reachText } from './format.js';
import { createTicker } from './ticker.js';
import { dayKey, ensureDailyQuests, trackQuest, claimQuest, claimableCount, applyStreak, checkAchievements, featuredRuether, isHappyHour, seededRng } from './quests.js';
import { spinReward, stopReady, useStop, fakeStops, generatedStops, mergeStops } from './stops.js';
import { fetchStops } from './overpass.js';
import { setScreen, toast, popup, onTab, setTabBadge, esc, ico } from './ui.js';
import { createOnboarding } from './onboarding.js';
import { sfx, haptic, setHapticsEnabled } from './audio.js';
import { createOnline, onlineConfig } from './online.js';
import { MISSIONS, MISSION_BY_ID, pickSetup } from './quest/missions.js';
import { ABILITIES, FIXED, POOLS, abilityDef } from './quest/abilities.js';
import { createLobby } from './lobby.js';
import { createDuelScreen } from './duel-ui.js';
import { duelReward, duelFighters } from './duel.js';
import { RACE } from './quest/race.js';
import { nextWindow, openWindow, adState, adRefund, sellBook, hms, AD_NOTE_MS } from './ad.js';
// v18 Weihnachten
import { now as eventNow, seasonNow, setClock, clockFromUrl } from './clock.js';
import { candles, festShare, soloTeam, teamRule, finishDoor, gluehwein, GLUEH_SWAY_MS, itemName, XNEWS, AD_XMAS, GRAND } from './xmas.js';
import { doorList, doorState, completeDoor, doorsDone } from './advent.js';
import { createAdventScreen, teaserHtml, playDoor } from './advent-ui.js';
import { installArt } from './xmas-art.js';
import { createSnow } from './snow.js';
// v19 Silvester und Neujahr
import * as NY from './silvester.js';
import { playScene, openWrapped, openBlei, hms as nyHms } from './silvester-ui.js';
import { btcRain } from './fx.js';
import { ACHIEVEMENTS } from './data.js';
import { createBescherung, hasPulli, giftSatsMult, questSpeedMult, hasKieserVoucher } from './bescherung.js';
// Jahr 2027: der Monats-Rahmen. index.js hängt die elf Monate ein (vor storage.load: der Spielstand kennt dann ihre Arenen und Varianten)
import * as JAHR from './jahr/index.js';
import { createJahr } from './jahr/ui.js';
import { EXT } from './ext.js';
import { KURS_AB } from './kurs.js';
import { createKraemer, advance as krAdvance, entry as krEntry, eventText as krText, kraemer as krState, sheet as krSheet, meet as krMeet, FINALE as KR_FINALE, unlockedMissions as krUnlocked, finaleReady as krFinale } from './kraemer.js';

const $ = s => document.querySelector(s);
clockFromUrl(location.search); // v18: ?debug=1&date=2026-12-24T18:00 stellt die Event-Uhr, vor allem anderen
installArt();
// Fehler beim Start: Hinweis im Splash und ein Ausweg, falls es am Spielstand liegt (sonst hängt jeder Start; eine Kopie bleibt)
window.addEventListener('error', e => {
  const p = document.querySelector('#splash p');
  if (!p) return;
  // v13.1: den echten Fehler zeigen (Datei:Zeile), damit er sich finden lässt; Zurücksetzen hebt den Stand als Sicherung auf
  const where = e.filename ? ` (${e.filename.split('/').pop()}:${e.lineno})` : '';
  p.textContent = `Fehler beim Laden: ${e.message || 'unbekannt'}${where}. Bitte Seite neu laden.`;
  const b = Object.assign(document.createElement('button'), { textContent: 'Spielstand zurücksetzen' });
  b.addEventListener('click', () => { if (confirm('Hilft Neuladen nicht, liegt es meist am Spielstand. Löschen und neu anfangen? (Eine Sicherung bleibt, Zurückholen geht im Profil.)')) { storage.clear(true); location.reload(); } });
  p.after(b);
}, { once: true });
const fmt = n => n.toLocaleString('de-DE');
for (const el of document.querySelectorAll('[data-say]')) el.textContent = pickLine(...el.dataset.say.split(':'));
let save = storage.load();
let spawns = [], stops = [], pos = null, lastSpawnPos = null, lastStopPos = null, homePos = null, flying = false; // flying: Haunebu-Animation läuft
let openSpawn = null, questRun = null; // openSpawn: Spawn im Fang-Screen; questRun: Haunebu-Quest von „Abflug" bis zur Landung zu Hause
let debugWeakBoss = false, debugLegendary = false;
let today = dayKey();
let current = 'screen-map', prevScreen = 'screen-map';

// ---------- Screens ----------
function show(id) {
  if (id !== current) prevScreen = current;
  current = id;
  setScreen(id);
  backEntry(id !== 'screen-map');
  if (id === 'screen-map') { map.invalidate(); if (save.profile) online.fetchState(); dailyCheck(); adTick(); } // v12: Anzeige sofort, nicht erst mit dem nächsten Sekundentick
  if (id === 'screen-collection') { teamInstances(); collection.show(save); }
  if (id === 'screen-quests') questsScreen.show(save, today);
  if (id === 'screen-leaderboard') { showLeaderboard(); online.fetchState().then(showLeaderboard); }
  if (id === 'screen-profile') showProfile();
  if (id === 'screen-shop') shop.show(save);
  if (id === 'screen-victory') showVictoryFace();
  snowSync();
}
// onlineId: echte Online-Kennung (Hash des Geräteschlüssels), der Token geht nie raus
const showProfile = () => profile.show(save, { onlineId: online.id?.slice(0, 8) || '', available: online.available, nameTaken: online.nameTaken, live: online.live, sentAt: online.lastSentAt, error: online.lastError });
onTab(id => { sfx.play('click'); show(id); });

// ---------- System-Zurück (Android-Taste, Browser) ----------
// Außerhalb der Karte liegt genau ein eigener Verlaufseintrag ({ rg: 1 }). Zurück landet dann nicht außerhalb des Spiels,
// sondern beim Zurück-Knopf des Screens; geht die App selbst zur Karte, nimmt sie den Eintrag wieder weg.
let popOwn = false; // das nächste popstate kommt von unserem history.back()
// Neu geladen (oder vom Handy verworfen und wiederhergestellt) auf unserem Eintrag: davor liegt das alte Dokument,
// history.back() lüde die Seite neu. Der Eintrag gilt deshalb als Basis.
if (history.state?.rg) history.replaceState(null, '');
function backEntry(on) {
  if (on && !history.state?.rg) history.pushState({ rg: 1 }, '');
  else if (!on && history.state?.rg && !popOwn) { popOwn = true; history.back(); }
}
window.addEventListener('popstate', e => {
  if (e.state?.rg) return; // Vorwärts im Browser: nichts tun
  if (popOwn) popOwn = false; else onBackKey();
  if (current !== 'screen-map') backEntry(true);
});
// Popup: der erste Knopf ist immer der harmlose (Abbrechen, Später, OK). Flug, Beschwörung, Onboarding: Zurück zählt nicht.
// Kampf: kein Popup über dem laufenden Kampf, nur ein Hinweis; Quest: deren Aufgeben-Rückfrage (pausiert); Stop: Belohnung steht schon.
function onBackKey() {
  if (current === 'screen-map' || current === 'screen-onboarding' || flying || $('.flight')) return;
  if (!$('#popup').classList.contains('hidden')) return $('#popup .popup-buttons button')?.click();
  const el = $(`#${current}`);
  if (current === 'screen-battle') {
    const done = el.querySelector('.overlay:not(.hidden) .done');
    return done ? done.click() : toast('Aufgeben: × oben links.');
  }
  if (current === 'screen-duel') { // v11: wie im Kampf, kein Popup über dem laufenden Duell
    const done = el.querySelector('.d-overlay:not(.hidden) .d-done');
    return done ? done.click() : toast('Aufgeben: × oben links.');
  }
  if (current === 'screen-stop') return show('screen-map');
  const btn = el.querySelector(current === 'screen-quest' ? '.q-quit' : current === 'screen-questresult' ? '.qr-done' : '.back');
  if (btn) btn.click(); else show('screen-map');
}
document.querySelectorAll('.topbar .sats-chip').forEach(b => b.addEventListener('click', () => show('screen-shop'))); // v12: der Kampf hat einen eigenen .sats-chip

// ---------- Banner / HUD / Persist ----------
// Ein Banner für Speichern, Online-Name und Ortung (in dieser Rangfolge), jede Art räumt nur ihren eigenen Text weg
const bannerText = { save: '', name: '', geo: '' }, BANNER_ICON = { save: 'lock', name: 'profile', geo: 'map' };
function banner(text, kind) {
  if (bannerText[kind] === text) return;
  bannerText[kind] = text;
  const k = Object.keys(bannerText).find(x => bannerText[x]) || 'geo', t = bannerText[k], b = $('#banner');
  b.innerHTML = t ? ico(BANNER_ICON[k]) + esc(t) : ''; b.dataset.kind = k; b.classList.toggle('hidden', !t);
}
$('#banner').addEventListener('click', () => { if ($('#banner').dataset.kind === 'name') show('screen-profile'); });
const instById = uid => save.box.find(i => i.uid === uid);
// v13: die uid 'moshe' (Quest-Charakter, progress.js mosheInst) darf im Team stehen, ist aber kein Exemplar: Arena, Anführer,
// Siegesscreen und Online-Leader überspringen ihn; nur Quests (launchQuest, questFighters) kennen ihn
function teamInstances() {
  const lock = EXT.locked(save); // Jahr 2027: von einem Monats-System gesperrte Exemplare stehen nicht im Team
  save.team = save.team.filter(uid => (instById(uid) && !lock.has(uid)) || (uid === 'moshe' && mosheUnlocked(save)));
  return save.team.map(instById).filter(Boolean);
}
// Jahr 2027: echter BTC-Kurs ab 1.1.2027 aus der Online-Welt (state.json, js/kurs.js). Davor fragt der Ticker wie bisher selbst.
// Debug: ?debug=1&kurs=heute:vortag:start[:allzeithoch] speist einen Stand zur Event-Uhr ein (ohne Online-Welt prüfbar).
const dbgKurs = (() => {
  const q = new URLSearchParams(location.search), [heute, vortag, start, ath] = (q.get('kurs') || '').split(':').map(Number);
  if (q.get('debug') !== '1' || !(heute > 0)) return null;
  const tag = t => new Date(+t + 3_600_000).toISOString().slice(0, 10);
  return () => { const t = +eventNow(), d = tag(t); return { v: 1, t, eur: heute, days: { [`${d.slice(0, 4)}-01-01`]: start || vortag || heute, [tag(t - 86_400_000)]: vortag || heute, [d]: heute }, ath: ath || Math.max(heute, vortag || 0, start || 0), athTag: ath && heute >= ath ? d : '' }; };
})();
const kursRaw = () => (dbgKurs ? dbgKurs() : online.kurs());
const kursTicker = () => { if (+eventNow() < JAHR.von(KURS_AB)) return undefined; const k = JAHR.kurs(); return k ? { eur: k.eur, change: k.change } : null; };
// Chip neben dem Kurs: laufende Faktoren auf Sats-Belohnungen (nass −10 %, Geburtstag ×2 …)
const satsChip = () => JAHR.satsFaktor(save).teile.map(t => `<span class="ny-rally jahr-satsk${t.k < 1 ? ' crash' : ''}" title="Faktor auf jede Sats-Belohnung">${esc(t.text)} ${t.k < 1 ? `−${Math.round((1 - t.k) * 100)} %` : `×${t.k.toLocaleString('de-DE')}`}</span>`).join('');
const ticker = createTicker({ el: $('#btc-ticker'), getLeaderId: () => teamInstances()[0]?.id, getNews: () => [...(seasonNow().active ? XNEWS : []), ...jahrNews], getChip: () => rallyChip + (save.profile ? satsChip() : ''), getKurs: kursTicker });
// Level-Ups nach Siegen (levelUpUids-Ergebnis): ein Toast für alle, nach den Erfolgs-Toasts (sonst verdrängt, max. 3 sichtbar)
function levelUpToast(ups) {
  ups = ups.filter(u => instById(u.uid));
  if (!ups.length) return;
  toast(ups.map(({ uid, level }) => `${RUETHER_BY_ID[instById(uid).id].name} Lv. ${level}!`).join(' '), { kind: 'level' });
  sfx.play('levelup');
}
function leaderInfo() {
  const l = teamInstances()[0];
  return l ? { id: l.id, rarity: l.rarity, level: l.level } : null;
}
let jahrNews = []; // Jahr 2027: Ticker-Zeilen der laufenden Monate (applyLook)
let seenSats = null; // v18: verdiente Sats fürs Wrapped
function persist() {
  if (storage.changed()) return adoptStored(); // anderer Tab war schneller: nie dessen neueren Stand überschreiben
  // ponytail: zählt den Zuwachs zwischen zwei Speicherungen; Verdienen und Ausgeben im selben Schritt heben sich auf. Genau wäre ein Zähler an jeder Buchung.
  if (seenSats != null && save.sats > seenSats) {
    // v19 Santa Rally (und Blei-Bonus): die EINE Stelle für den Aufschlag. Jeder Zuwachs seit dem letzten Speichern zählt genau einmal,
    // Ausgaben nie. ponytail: auch Rückzahlungen und Verkäufe zählen als Zuwachs (wie schon bei satsEarned).
    const gain = save.sats - seenSats, extra = NY.rallyBonus(gain, NY.bonusPct(save, eventNow(), seasonNow()));
    // Jahr 2027: Faktor auf Sats-Belohnungen (js/jahr/kern.js satsFaktor: nass −10 %, Geburtstag doppelt …), an derselben einen Stelle
    const K = JAHR.satsFaktor(save), plus = K.k !== 1 ? Math.max(-gain, Math.round(gain * (K.k - 1))) : 0;
    if (extra) { save.sats += extra; rallyToast(extra); }
    if (plus) { save.sats += plus; faktorToast(plus, K.teile.map(t => t.text).join(', ')); }
    save.stats.satsEarned = (save.stats.satsEarned || 0) + save.sats - seenSats;
  }
  seenSats = save.sats;
  banner(storage.save(save) ? '' : 'Spielstand kann nicht gespeichert werden.', 'save');
  updateHud();
  ticker.refresh(); // Anführer kann gewechselt haben (Christian-Effekt)
  online.syncSoon();
  showLeaderboard(); // v20: eigene Zeile sofort mit den neuen Werten
}
// Zwei Tabs oder App + Browser-Tab teilen sich den Spielstand: speichert der andere, übernimmt dieser dessen Stand, statt ihn
// später mit dem alten zu überschreiben. Ein laufender Kampf oder eine Quest bucht ihr Ergebnis dann auf den neuen Stand.
function adoptStored() {
  save = storage.load(); seenSats = null;
  if (!save.profile) return location.reload(); // dort zurückgesetzt: Onboarding
  sfx.setEnabled(save.settings.sound !== false);
  setHapticsEnabled(save.settings.haptics !== false);
  updateHud();
  ticker.refresh();
  renderStops();
  show(current); // offenen Screen (Sammlung, Shop, Profil …) mit dem neuen Stand neu zeichnen
  toast('Spielstand aus einem anderen Tab übernommen.');
}
const syncStored = () => { if (storage.changed()) adoptStored(); };
window.addEventListener('storage', e => { if (e.key === storage.KEY || e.key === null) syncStored(); });
window.addEventListener('pageshow', e => { if (e.persisted) syncStored(); }); // aus dem Back-Forward-Cache: Events verpasst
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncStored(); });
let faktorSum = 0, faktorT = 0;
function faktorToast(n, text) {
  faktorSum += n; clearTimeout(faktorT);
  faktorT = setTimeout(() => { if (faktorSum) toast(`${text}: ${faktorSum > 0 ? '+' : '−'}${fmt(Math.abs(faktorSum))} Sats`, { kind: 'sats' }); faktorSum = 0; }, 900);
}
function updateHud() {
  document.querySelectorAll('.topbar .sats-chip').forEach(b => { b.lastChild.textContent = fmt(save.sats); }); // Münz-Icon steht im HTML davor
  $('#hud-dex').textContent = `Dex ${dexCount(save)}/${DEX_TOTAL}`;
  $('#badge').classList.toggle('hidden', !(save.victoryShown || CORE_ARENAS.every(a => save.arenaMastered[a.id]))); // v21: ohne Kieser
  setTabBadge('screen-quests', claimableCount(save));
  const st = online.lastState;
  for (const a of ARENAS) {
    const owner = instById(save.arenaOwners[a.id]);
    const g = st?.arenas?.[a.id];
    map.setArena(a.id, {
      level: save.arenaLevels[a.id] || 1,
      mastered: !!save.arenaMastered[a.id],
      ownerId: owner ? owner.id : null,
      globalOwner: g ? { owner: g.owner, mine: !!g.mine } : null,
    });
  }
  // Jahr 2027: Arenen der Monate mit Ort als Schilder auf der Karte (Ziel der Charter-Haunebu, nach dem Fenster der normalen Haunebu)
  map.setJahrArenas(JAHR.arenenMitOrt().map(a => ({ a, info: { level: save.arenaLevels[a.id] || 1, mastered: !!save.arenaMastered[a.id], ownerId: instById(save.arenaOwners[a.id])?.id || null, globalOwner: st?.arenas?.[a.id] ? { owner: st.arenas[a.id].owner, mine: !!st.arenas[a.id].mine } : null } })), a => openJahrArena(a.id, ''));
  updateBanners();
  applyLook();
}
function updateBanners() {
  const lure = $('#lure-banner');
  const left = (save.lureUntil || 0) - Date.now();
  lure.classList.toggle('hidden', left <= 0);
  const wave = nextWaveAt - Date.now();
  if (left > 0) lure.lastChild.textContent = `${itemName('lockmodul', seasonNow().active)} ${clock(left)}${wave > 0 && nextWaveAt < save.lureUntil ? ` · nächste Welle ${clock(wave)}` : ''}`;
  $('#hour-banner').classList.toggle('hidden', !isHappyHour());
  $('#hour-banner').lastChild.textContent = `Rüther-Stunde bis ${CONST.HOUR_END}:00 · doppelte Spawns, 50 % mehr Sats`;
  const f = featuredRuether(today);
  const fb = $('#featured-banner');
  fb.classList.remove('hidden');
  fb.querySelector('img').src = `sprites/${f}.png`;
  fb.querySelector('span').textContent = `Heute: ${RUETHER_BY_ID[f].name} taucht deutlich häufiger auf`;
  beamTick();
  adTick();
  nyTick(); // v19
  krTick();
  map.setDark(save.profile ? JAHR.dunkel() : null); // Jahr 2027: dunkle Karte mit Lichtkegel (welt.js dunkel)
  jahr.tick(); // Jahr 2027: Systeme der Monate, offene Belohnungen
}

// XP, Erfolge, Quests nach jedem Ereignis. Level-up-Popups warten, bis Fangsequenz bzw. Kampf vorbei sind.
const pendingLevelUps = [];
function gainXp(n) {
  const r = addXp(save, n);
  for (const lv of r.levelUps) {
    pendingLevelUps.push(lv);
    if (lv % 5 === 0) online.postEvent('level', `ist Trainer Lv. ${lv} geworden!`); // v20: auch über Lv. 20 (vorher verstummte der Feed für die Besten)
  }
  if (current !== 'screen-catch' && current !== 'screen-battle' && current !== 'screen-duel') showLevelUps();
}
function showLevelUps() {
  for (const lv of pendingLevelUps.splice(0)) {
    sfx.play('levelup'); haptic([40, 60, 80]);
    popup({ title: `Trainer Lv. ${lv}!`, html: `<p>Du bist aufgestiegen.</p><p class="big">+${fmt(CONST.LEVELUP_SATS * lv)}${ico('coin', 'ico-in')}</p>` });
  }
}
function afterChange() {
  for (const a of [...checkAchievements(save, Date.now()), ...NY.checkEventAchievements(save, ACHIEVEMENTS, Date.now()), ...JAHR.checkAchievements(save, Date.now())]) { // v19: dazu die Erfolge des Events; Jahr 2027: und der Monate
    sfx.play('quest');
    toast(`Erfolg: ${a.name} (+${CONST.ACHIEVEMENT_SATS} Sats)`, { icon: a.icon, kind: 'achievement' });
  }
  persist();
}

// ---------- Tageswechsel ----------
// Einmal pro Tag (Intervall, jede Rückkehr zur Karte), aber nie über Kampf, Fang, Quest oder Flug: das Popup blockiert
// sonst den laufenden Kampf. Er wartet dann bis zur nächsten Gelegenheit.
let checkedDay = '';
const busy = () => BEAM_WAIT.includes(current) || flying || !!$('.flight');
function dailyCheck() {
  if (!save.profile || checkedDay === dayKey() || busy()) return;
  today = checkedDay = dayKey();
  ensureDailyQuests(save, today);
  JAHR.kalenderSync(save); // Jahr 2027: Adventskalender Jahr 2 beginnt mit leeren Türen
  JAHR.emit('day', { day: today });
  const st = applyStreak(save, today);
  if (st) {
    sfx.play('coin');
    popup({ title: `Tag ${st.streak} in Folge`, icon: 'star', html: `<p>${st.streak === 1 ? 'Dein Tagesbonus. Komm morgen wieder, dann gibt es mehr.' : 'Danke fürs Wiederkommen.'}</p><p class="big">+${fmt(st.bonus)}${ico('coin', 'ico-in')}</p>` });
  }
  persist();
}

// ---------- Online ----------
const online = createOnline({
  // v8: ntfy + GitHub (ONLINE). Lokal offline, ?online=ruether-go-test-… = eigenes Test-Topic (nie das echte)
  config: onlineConfig(location),
  getPayload() {
    if (!save.profile) return null;
    return {
      token: save.profile.token, nickname: save.profile.nickname, avatar: save.profile.avatar,
      sats: save.sats, dex: dexCount(save), trophies: save.stats.arenaWins,
      mastered: ARENAS.filter(a => save.arenaMastered[a.id]).length, level: save.trainerLevel, xp: save.xp, leader: leaderInfo(), // v12: ohne Anzeige-Arena
      ...(hasPulli(save) && { pulli: true }), // v18
      x: JAHR.syncFields(), // Jahr 2027: sync-Felder der Monate (nur angemeldete kommen an)
    };
  },
  onState(st) {
    $('#online-dot').className = 'online-dot online'; $('#online-dot').title = 'Online';
    // Name gehört online einer anderen Kennung: der Merge verwirft dann sync, Arenen und Feed. Banner bis zum Umbenennen
    banner(st.nameTaken ? `Der Name „${save.profile?.nickname}“ ist online schon vergeben. Hier tippen und im Profil umbenennen.` : '', 'name');
    updateHud();
    if (current === 'screen-profile') showProfile();
    showLeaderboard();
  },
});

// ---------- Karte ----------
const map = createMap({
  el: $('#map'),
  arenas: ARENAS,
  onSpawnTap(s) {
    if (!pos) return toast('Keine Ortung.');
    const d = distance(pos, s);
    if (!map.lit(s)) return toast(JAHR.dunkel()?.text || 'Zu dunkel.', { icon: 'map' }); // Jahr 2027: dunkle Karte, nur im Licht
    if (d >= CONST.CATCH_RANGE) return toast(reachText(d, CONST.CATCH_RANGE), { icon: 'map' });
    sfx.play('click');
    openSpawn = s;
    catchScreen.start(s, RUETHER_BY_ID[s.ruetherId], { rng: Math.random, rarity: s.rarity, superCoins: save.items.supercoin || 0, canFight: teamInstances().length > 0,
      fightHint: save.box.length ? 'Stell erst ein Team auf' : seasonNow().active ? 'Fang erst einen per Kugel' : 'Fang erst einen per Münze' });
    show('screen-catch');
  },
  onArenaTap(a) {
    arenaBack = '';
    const level = save.arenaLevels[a.id] || 1;
    const owner = instById(save.arenaOwners[a.id]);
    const g = online.lastState?.arenas?.[a.id];
    const mods = JAHR.battleMods(save, a, teamInstances().map(i => i.id)); // Jahr 2027: Faktoren der Monate (Tachionenbitcoin mit dem BTC-Kurs)
    arenaScreen.show(a, {
      distanceM: pos ? distance(pos, a) : null,
      teamSize: teamInstances().length,
      level,
      mastered: !!save.arenaMastered[a.id],
      ownerName: owner ? `${RUETHER_BY_ID[owner.id].name} (${RARITY_BY_ID[owner.rarity].name}, Lv. ${owner.level})` : null,
      bossBtc: Math.round(Math.floor(JAHR.bossDef(a.boss).btc * arenaScale(level)) * mods.hp),
      // Belohnung wie im Kampf gebucht (startBattle): Die Zahl am Schild blieb bei der einfachen, auch wenn ein Monat sie verdoppelt
      // (Tachionenbitcoin im Uptober) oder verdreifacht (Hüttenbergstraße am Schanzenfest).
      reward: Math.round(arenaReward(level) * mods.reward),
      globalOwner: g ? { ...g, mine: !!g.mine } : null,
      flugscheibe: haunebuActive(save, Date.now()),
    });
    show('screen-arena');
  },
  onStopTap(s) {
    if (!pos) return toast('Keine Ortung.');
    if (!map.lit(s)) return toast(JAHR.dunkel()?.text || 'Zu dunkel.', { icon: 'map' });
    const d = distance(pos, s);
    if (d >= CONST.STOP_RANGE) return toast(reachText(d, CONST.STOP_RANGE), { icon: 'map' });
    if (!stopReady(save, s.id, Date.now())) return toast(JAHR.stopRules()?.cooling || (seasonNow().active ? 'Der Glühwein zieht noch.' : 'Dieser Stop kühlt noch ab.'));
    sfx.play('click');
    stopScreen.show(s);
    show('screen-stop');
  },
  onFollowChange(following) { $('#btn-locate').classList.toggle('following', following); },
});
$('#btn-locate').addEventListener('click', () => map.follow(pos));

// ---------- Spawns ----------
let spawnTimer = null, nextWaveAt = 0;
// wave: Kauf/Debug erzwingt eine Lockmodul-Welle. Sonst kommt sie, wenn sie fällig ist (Timer, erste Ortung) oder wenn im
// Umkreis SPAWN_FORGET nichts mehr liegt (Flug, Landen, Beamen); Gehen startet während des Lockmoduls keine Extra-Welle.
function refreshSpawns(wave = false) {
  const now = Date.now(), lure = lureActive(save, now), sr = JAHR.spawnRules(); // Jahr 2027: Varianten und Spawn-Regeln der laufenden Monate
  const live = s => s.expires > now && (!pos || distance(pos, s) <= CONST.SPAWN_FORGET); // nicht abgelaufen, nicht vergessen
  const waveNow = lure && (wave || now >= nextWaveAt || (!!pos && !spawns.some(live)));
  if (waveNow) {
    // v9 §1: Die Welle kommt dazu, die alten bleiben. Höchstens LURE_MAX, die ältesten fallen raus, nie der gerade offene
    // Spawn (Fang-Screen, Wildkampf)
    const keep = current === 'screen-catch' ? openSpawn : fight?.spawn || null;
    // Gesichter nicht aufeinander, nicht auf Arena-Schilder (Besitzer-Foto) und nicht unter Haunebu- oder Folge-Knopf
    const room = map.lureRoom(pos, [$('#btn-haunebu'), $('#btn-locate')]);
    const old = lureTrim({ spawns, player: pos, now, keep });
    const fresh = lureWave({ player: pos, ruethers: RUETHERS, arenas: ARENAS, now, rng: Math.random, spawns: old, featured: featuredRuether(today), festive: festShare(seasonNow()), skins: sr.skins, weights: sr.weights, ...room });
    if (debugLegendary && fresh.length) fresh.at(-1).rarity = 'legendaer';
    spawns = [...old, ...fresh];
    nextWaveAt = pos ? now + CONST.LURE_INTERVAL : 0; // ohne Ortung kommt die Welle beim ersten Fix
    if (fresh.length) { map.wave(); if (current === 'screen-map') sfx.play('wave'); }
  } else if (!lure) {
    spawns = updateSpawns({ spawns, player: pos, arenas: ARENAS, ruethers: RUETHERS, now, rng: Math.random, lure: isHappyHour() || sr.double, forceRarity: debugLegendary ? 'legendaer' : null, featured: featuredRuether(today), festive: festShare(seasonNow()), skins: sr.skins, weights: sr.weights });
    nextWaveAt = 0;
  } else spawns = spawns.filter(live);
  // Lock-Zoom bleibt, solange noch Wellen-Gesichter liegen (leben länger als das Lockmodul, bei Zoom 16 decken sie sich)
  map.setLure(lure || spawns.filter(s => s.lure).length > 1);
  if (debugLegendary && (waveNow || !lure)) { debugLegendary = false; $('#dbg-legendary').textContent = 'Nächster Spawn legendär: aus'; }
  map.setSpawns(spawns);
  lastSpawnPos = pos;
  clearTimeout(spawnTimer);
  // Lockmodul: nächste Welle bzw. sein Ende (dann wieder normale Spawns); +50 ms, damit der Timer nicht knapp davor feuert
  const due = lure ? Math.min(nextWaveAt || now + CONST.LURE_INTERVAL, save.lureUntil) - now + 50 : CONST.SPAWN_INTERVAL;
  spawnTimer = setTimeout(refreshSpawns, due);
}
spawnTimer = setTimeout(refreshSpawns, CONST.SPAWN_INTERVAL);

// ---------- Stops ----------
function renderStops() { map.setStops(stops, s => stopReady(save, s.id, Date.now())); renderDeco(); }
// Jahr 2027: Kartendeko und Fundstücke der laufenden Monate (welt.js deco), neu mit den Stops (alle 30 s, bei neuer Position)
function renderDeco() { map.setDeco(pos ? JAHR.deco(pos) : [], d => { JAHR.decoTap(d); afterChange(); renderDeco(); }); }
let stopSeq = 0;
async function refreshStops(force = false) {
  if (!pos) return;
  if (!force && lastStopPos && distance(lastStopPos, pos) < CONST.STOP_CACHE_CELL) return;
  lastStopPos = pos;
  const seq = ++stopSeq;
  stops = generatedStops(pos); renderStops(); // sofort und auch ohne Netz; echte Läden aus OSM kommen obendrauf
  const list = await fetchStops(pos);
  if (seq !== stopSeq || !list.length) return; // inzwischen neuere Anfrage oder Fake-Stops; Overpass-Fehler: nächste Rasterzelle erneut
  stops = mergeStops(list, stops); renderStops();
}

// ---------- Ortung ----------
// Position auf Karte, Reichweite, Spawns und Stops anwenden (GPS, Fake, nach der Quest)
function applyPos(p) {
  map.setPlayer(p);
  map.setReach(p);
  banner('', 'geo');
  if (!lastSpawnPos || distance(lastSpawnPos, p) > CONST.SPAWN_WALK) refreshSpawns();
  refreshStops();
}
const locator = createLocator({
  onPosition(p) {
    pos = p;
    if (!save.beam) homePos = p; // Startpunkt für den Rückflug der Haunebu
    JAHR.emit('pos', { lat: p.lat, lon: p.lon, real: !locator.isFake }); // Jahr 2027: real = echtes GPS (kein Flugmodus, kein Beamen)
    if (flying || questRun) return; // echtes GPS mitten im Flug oder in der Quest: Marker bleibt bei der Scheibe
    applyPos(p);
  },
  onError(e) { if (!save.settings.flight) banner(geoHint(e) + ' Kein GPS (z. B. im Flugzeug)? Profil → Flugmodus.', 'geo'); },
});

// ---------- Fangen ----------
const catchScreen = createCatchScreen({
  el: $('#screen-catch'),
  onSuperCoinUsed() { save.items.supercoin = Math.max(0, (save.items.supercoin || 0) - 1); persist(); return save.items.supercoin; },
  onThrow({ hit, label }) {
    if (hit && label === 'Super!') { save.stats.superHits = (save.stats.superHits || 0) + 1; trackQuest(save, 'superHit'); persist(); }
  },
  onCaught({ spawn }) {
    const r = registerCatch(spawn);
    gainXp(CONST.XP_CATCH[spawn.rarity] || CONST.XP_CATCH.normal);
    afterChange();
    return r;
  },
  onDone({ spawn }) { removeSpawn(spawn); show('screen-map'); showLevelUps(); },
  onCancel() { show('screen-map'); },
  onFight({ spawn }) { startWild(spawn); },
});
// Neues Exemplar + Sats (Rüther-Stunde) + Quests; XP gibt der Aufrufer
function registerCatch(spawn) {
  const r = catchReward(save, spawn.ruetherId, spawn.rarity, Date.now(), spawn.skin); // v18: Festliche behalten ihre Mütze
  let sats = r.sats;
  if (isHappyHour()) { const base = r.sats - (r.newDex ? CONST.DEX_BONUS : 0); const extra = Math.round(base * (CONST.HOUR_SATS_MULT - 1)); save.sats += extra; sats += extra; }
  { const m = giftSatsMult(save, Date.now()), extra = Math.round(r.sats * (m - 1)); if (extra) { save.sats = Math.max(0, save.sats + extra); sats += extra; } } // v18: Ramonas Schoko-Weihnachtsmänner
  trackQuest(save, 'catch');
  if (spawn.rarity !== 'normal') trackQuest(save, 'catchRare');
  JAHR.emit('catch', { id: spawn.ruetherId, rarity: spawn.rarity, skin: spawn.skin || null });
  if (spawn.rarity === 'legendaer') online.postEvent('catch', `hat einen legendären ${spawn.skin === 'fest' ? 'Festlichen ' : ''}${RUETHER_BY_ID[spawn.ruetherId].name}${EXT.skins[spawn.skin] ? ` (${EXT.skins[spawn.skin].name})` : ''} gefangen!`);
  return { sats, newDex: r.newDex };
}
function removeSpawn(spawn) { spawns = spawns.filter(s => s.id !== spawn.id); map.setSpawns(spawns); }

// ---------- Sammlung / Dex / Shop ----------
const collection = createCollectionScreen({
  el: $('#screen-collection'),
  onTeamChange(team) { save.team = team; persist(); },
  onPowerUp(uid) {
    const res = powerUp(save, uid);
    // >>> jahr:m04-ostern-b  Warum: Preisregel eines Monats über 1 (Aprilscherz +50 %) gilt laut Plan auch für Power-Ups; js/jahr/kern.js aufpreis
    if (res.ok) res.cost += JAHR.aufpreis(save, 'powerup', res.cost);
    // <<<
    if (res.ok) { sfx.play('levelup'); toast(`Level ${res.level}! −${fmt(res.cost)} Sats`, { kind: 'level' }); trackQuest(save, 'powerup'); afterChange(); }
    else if (res.reason === 'sats') toast('Nicht genug Sats.');
    return res;
  },
  onFuse(id, rarityId) {
    if (save.box.some(i => i.id === id && i.rarity === rarityId && EXT.locked(save).has(i.uid))) { toast('Eins davon ist gerade gesperrt.'); return { ok: false }; } // Jahr 2027
    const res = fuse(save, id, rarityId, Date.now());
    if (!res.ok) return res;
    sfx.play('levelup'); haptic([30, 40, 60]);
    gainXp(CONST.XP_FUSION);
    trackQuest(save, 'fusion');
    if (res.inst.rarity === 'episch' || res.inst.rarity === 'legendaer') online.postEvent('fusion', `hat per Fusion einen ${RARITY_BY_ID[res.inst.rarity].name.toLowerCase()}en ${RUETHER_BY_ID[id].name} erschaffen!`);
    afterChange();
    return res;
  },
  onFeed(targetUid) {
    const foodUid = pickFood(save, targetUid);
    if (EXT.locked(save).has(foodUid) || EXT.locked(save).has(targetUid)) { toast('Dieses Exemplar ist gerade gesperrt.'); return { ok: false, reason: 'falsch', foodUid: null }; } // Jahr 2027
    if (!foodUid) { toast('Kein passendes Duplikat zum Füttern.'); return { ok: false, reason: 'falsch', foodUid: null }; }
    const res = feed(save, targetUid, foodUid);
    if (res.ok) {
      sfx.play('levelup'); haptic(30);
      toast(`${RUETHER_BY_ID[instById(targetUid).id].name} Lv. ${res.level}!`, { kind: 'level' });
      trackQuest(save, 'powerup');
      afterChange();
    } else toast(res.reason === 'max' ? 'Schon auf Max-Level.' : 'Das geht nicht.');
    return { ...res, foodUid };
  },
  onSell(uid) {
    if (EXT.locked(save).has(uid)) { toast('Dieses Exemplar ist gerade gesperrt.'); return { ok: false, reason: 'gesperrt' }; } // Jahr 2027
    const res = sell(save, uid);
    if (res.ok) { save.stats.sold = (save.stats.sold || 0) + 1; sfx.play('coin'); toast(`Verkauft: +${fmt(res.sats)} Sats`, { kind: 'sats' }); afterChange(); } // sold: fürs Wrapped (v19)
    else toast(res.reason === 'team' ? 'Teammitglieder verkaufst du nicht.' : res.reason === 'letztes' ? 'Das letzte Exemplar dieser Seltenheit bleibt.' : 'Das geht nicht.');
    return res;
  },
  onSellDuplicates(id) {
    if (save.box.some(i => i.id === id && EXT.locked(save).has(i.uid))) { toast('Eins davon ist gerade gesperrt.'); return { count: 0, sats: 0 }; } // Jahr 2027
    const res = sellDuplicates(save, id);
    if (res.count) { save.stats.sold = (save.stats.sold || 0) + res.count; sfx.play('coin'); toast(`${res.count} ${res.count === 1 ? "Duplikat" : "Duplikate"} für ${fmt(res.sats)} Sats verkauft`, { kind: 'sats' }); afterChange(); }
    return res;
  },
  onDex() { dex.show(save); show('screen-dex'); },
  onBack() { show('screen-map'); },
  onBuyAbility: (rid, aid) => abilityPaid(buyAbility(save, rid, aid), aid, () => 'gekauft'),
  onUpgradeAbility: (rid, aid) => abilityPaid(upgradeAbility(save, rid, aid), aid, r => `Stufe ${r.level}`),
  onEquipAbility: equipQuestAbility,
});
// v10 §1: Quest-Fähigkeiten gehören dem Rüther; Kaufen/Upgrade ziehen Sats ab, Ausrüsten ist gratis. persist speichert und synct.
const abName = aid => `„${abilityDef(aid).name.replace(/[\u00AD„“]/g, '')}“`; // in Anführungszeichen (Moshes Namen sind Sätze), ohne Trennstellen des Kreismenüs
function abilityPaid(res, aid, what) {
  // >>> jahr:m04-ostern-b  Warum: Preisregel eines Monats über 1 (Aprilscherz +50 %) gilt laut Plan auch für Kauf und Upgrade von Fähigkeiten; js/jahr/kern.js aufpreis
  if (res.ok) res.cost += JAHR.aufpreis(save, `ability:${aid}`, res.cost);
  // <<<
  if (res.ok) { sfx.play('levelup'); haptic(30); toast(`${abName(aid)} ${what(res)}! −${fmt(res.cost)} Sats`, { kind: 'level' }); persist(); }
  else toast(res.reason === 'sats' ? 'Nicht genug Sats.' : res.reason === 'max' ? 'Schon auf Stufe 3.' : res.reason === 'gesperrt' ? 'Moshe arbeitet noch nicht für dich. Räume Rabino Empire HQ dreimal aus.' : 'Das geht nicht.');
  return res;
}
function equipQuestAbility(rid, aid) {
  const res = equipAbility(save, rid, aid);
  if (res.ok) { sfx.play('click'); toast(`${abName(aid)} ausgerüstet`); persist(); }
  else toast('Erst kaufen, dann ausrüsten.');
  return res;
}
const SHOP_COST = Object.fromEntries(SHOP.map(i => [i.id, i.cost]));
const shopFactor = () => NY.shopMult(seasonNow()) * EXT.price(); // Preisfaktor des Tages: Crash (v19) mal Preisregel des Monats (Jahr 2027)
const dex = createDexScreen({ el: $('#screen-dex'), onBack() { show('screen-collection'); } });
const shop = createShopScreen({
  el: $('#screen-shop'),
  onBuy(id) {
    if (id === 'haunebu-extend') return extendFlight(); // Fenster inzwischen zu: Hinweis, keine Beschwörung
    if (id === 'haunebu') return buyHaunebu();
    if (EXT.shop(save).some(i => i.id === id)) { // Jahr 2027: Artikel eines Monats
      const r = JAHR.buyShop(save, id, shopFactor());
      if (r.ok) { sfx.play('coin'); if (r.text) toast(r.text, { icon: 'coin' }); afterChange(); } else toast(r.reason === 'sats' ? 'Nicht genug Sats.' : 'Das geht gerade nicht.');
      return r;
    }
    const vorher = save.sats, res = buyItem(save, id, Date.now(), shopFactor()); // v19: Crash = halber Preis; Jahr 2027: Preisregel des Monats
    if (res.ok) {
      JAHR.emit('buy', { id, cost: vorher - save.sats, base: SHOP_COST[id] ?? vorher - save.sats }); // Jahr 2027: base = Preis ohne Aufschlag (Aprilscherz: Differenz zurück)
      sfx.play('coin');
      const x = seasonNow().active;
      toast(id === 'lockmodul' ? `${itemName('lockmodul', x)} aktiv! Jede Minute ${CONST.LURE_WAVE} neue Rüther direkt bei dir.` : id === 'investmentcode' ? 'Danke für Ihren Einkauf. Versand aus Zypern.' : `${itemName('supercoin', x)} gekauft`,
        { icon: id === 'lockmodul' ? 'beer' : id === 'investmentcode' ? 'quest' : 'coin' });
      afterChange(); // v12: Erfolg „Reingefallen"
      if (id === 'lockmodul') refreshSpawns(true);
    } else toast(res.reason === 'besitz' ? 'Du hast das Buch schon.' : 'Nicht genug Sats.');
    return res;
  },
  onSell(id) { // v12 §3: das Buch zurück für 10 Sats; die Mission „Rabino Empire HQ" ist dann wieder gesperrt (needsItem)
    if (id !== 'investmentcode') return { ok: false };
    const res = sellBook(save);
    if (res.ok) { sfx.play('coin'); toast(`Verkauft: +${fmt(res.sats)} Sats. Gebraucht, ohne Lesespuren.`, { kind: 'sats' }); afterChange(); }
    return res;
  },
  onBack() { show(prevScreen === 'screen-shop' ? 'screen-map' : prevScreen); },
});

// ---------- Quests / Rangliste / Profil ----------
const questsScreen = createQuestsScreen({
  el: $('#screen-quests'),
  onClaim(id) {
    const r = claimQuest(save, id);
    if (!r) return null;
    sfx.play('quest'); haptic(30);
    toast(`Quest erledigt: +${fmt(r.sats)} Sats, +${r.xp} XP`, { icon: 'quest', kind: 'sats' });
    gainXp(r.xp);
    afterChange();
    return r;
  },
  onQuestStart: openQuest,
  onShop() { show('screen-shop'); },
  onAdvent() { sfx.play('click'); showAdvent(); },
});
const leaderboard = createLeaderboardScreen({ el: $('#screen-leaderboard') });
// v20: Sicherung wählen (vor Zurücksetzen/Einfügen, Tagessicherung, nicht lesbarer Stand). Zurückholen tauscht mit dem aktuellen Stand.
async function chooseRestore() {
  const list = storage.backups();
  if (!list.length) return toast('Keine Sicherung da.');
  const day = d => (d ? ` vom ${d.split('-').reverse().join('.')}` : '');
  const html = `<p class="sub">Der aktuelle Stand wird dabei selbst zur Sicherung, du kannst also wieder zurück.</p><div class="restore-list">${list.map(b => `
    <button class="restore-pick" data-choice="${b.id}"><b>${esc(b.label)}${day(b.day)}</b><span>${b.id === 'rescue' ? 'Lässt sich nicht laden. Tippen kopiert ihn zum Weiterschicken.' : `${esc(b.nickname || '?')} · Lv. ${b.level} · ${fmt(b.sats)} Sats`}</span></button>`).join('')}</div>`;
  const id = await popup({ title: 'Sicherung zurückholen', icon: 'gear', html, buttons: [{ label: 'Abbrechen' }] });
  if (typeof id !== 'string') return;
  if (id === 'rescue') {
    try { await navigator.clipboard.writeText(storage.backupText('rescue') || ''); toast('Kopiert.'); } catch { popup({ title: 'Nicht lesbarer Stand', html: `<textarea readonly class="export">${esc(storage.backupText('rescue') || '')}</textarea>` }); }
    return;
  }
  if (storage.restore(id)) location.reload(); else toast('Diese Sicherung lässt sich nicht laden.');
}
// v20: bei jedem neuen Online-Stand (Poll jede Minute, eigenes Senden) neu zeichnen, solange die Rangliste offen ist;
// vorher blieb sie bis zum nächsten Tab-Wechsel auf dem Stand vom Öffnen stehen
function showLeaderboard() { if (current === 'screen-leaderboard') leaderboard.show({ save, state: online.lastState, available: online.available, live: online.live }); }
// Spielstand einfügen (Profil und Onboarding): prüfen, migrieren, speichern, neu laden
function importSave(text) {
    let data = null;
    try { data = JSON.parse(text); } catch { /* kein JSON */ }
    const v = data && typeof data === 'object' ? data.version : null;
    if (!(v === 1 || ((v === 2 || v === 3) && Array.isArray(data.box)))) {
      toast(Number.isFinite(v) && v > 3 ? 'Der Spielstand ist aus einer neueren Version. Lade erst die Seite neu.' : 'Das war kein gültiger Spielstand.');
      return false;
    }
    const { _key, ...rest } = data, next = migrate(rest);
    storage.backupNow(); // v20: der bisherige Stand bleibt als Sicherung (Profil → Sicherung zurückholen)
    if (!storage.save(next)) { toast('Speichern fehlgeschlagen: Speicher voll oder gesperrt.'); return false; }
    save = next; seenSats = null;
    if (typeof _key === 'string') online.importKey?.(_key);
    toast('Spielstand übernommen.');
    setTimeout(() => location.reload(), 600);
    return true;
  }

const profile = createProfileScreen({
  el: $('#screen-profile'),
  onRename(nick) {
    if (!save.profile) return;
    const n = String(nick || '').trim().slice(0, 16);
    if (n.length < 2) return toast('Name zu kurz.');
    save.profile.nickname = n; persist(); online.syncNow({ force: true }); showProfile(); // Umbenennen sofort, ohne 5-Minuten-Sperre
  },
  onAvatar(id) { if (save.profile && RUETHER_BY_ID[id]) { save.profile.avatar = id; persist(); } },
  hasBackup: () => storage.hasBackup(),
  onRestore: chooseRestore, // v13.1, v20: Auswahl aus allen Sicherungen
  onSettings({ sound, haptics, flight, snowOff }) {
    const was = !!save.settings.flight;
    save.settings = { ...save.settings, sound: !!sound, haptics: !!haptics, flight: !!flight, snowOff: !!snowOff };
    snowSync();
    sfx.setEnabled(save.settings.sound); setHapticsEnabled(save.settings.haptics);
    if (!!flight !== was) setFlightMode(!!flight);
    persist();
  },
  async onShare() {
    const text = `Ich bin Trainer Lv. ${save.trainerLevel} bei Rüther GO: ${dexCount(save)}/${DEX_TOTAL} im Dex, ${save.stats.arenaWins} Arenasiege. ${location.origin}${location.pathname}`;
    try { if (navigator.share) await navigator.share({ title: 'Rüther GO', text }); else { await navigator.clipboard.writeText(text); toast('In die Zwischenablage kopiert.'); } } catch { /* abgebrochen */ }
  },
  // _key: Online-Geräteschlüssel, damit das neue Gerät online derselbe Spieler bleibt (privat wie der Spielstand selbst)
  async onExport() {
    const json = JSON.stringify({ ...save, _key: online.exportKey?.() || undefined });
    const note = 'Nur an dich selbst schicken, er enthält deinen Online-Schlüssel.';
    try { await navigator.clipboard.writeText(json); toast(`Spielstand kopiert. ${note}`); } catch { popup({ title: 'Spielstand', html: `<p class="sub">${note}</p><textarea readonly class="export">${esc(json)}</textarea>` }); }
    return json;
  },
  // Nur bekannte Versionen; v2/v3 brauchen box (sonst überschriebe ein leerer Stand den alten). Erfolg erst nach dem Speichern.
  onImport: importSave,
  onReset() { storage.clear(true); location.reload(); }, // v20: der gelöschte Stand bleibt als Sicherung
  onShop() { show('screen-shop'); },
  onTogether() { // v11: braucht nur das Profil; nicht mitten im Haunebu-Flug oder in der Quest
    if (!save.profile) return;
    if (flying || questRun || $('.flight')) return toast('Erst landen.', { icon: 'haunebu' });
    sfx.play('click');
    lobby.open();
    show('screen-lobby');
  },
});

// ---------- Stop ----------
const stopScreen = createStopScreen({
  el: $('#screen-stop'),
  onSpin(stop) {
    const r = spinReward(Math.random), rule = JAHR.stopRules(); // Jahr 2027: Stops im Fenster eines Monats (mult = Sats-Faktor, fee = Gebühr)
    r.wheel = r.sats;
    if (rule?.mult > 0) r.sats = Math.round(r.sats * rule.mult);
    if (rule?.fee > 0) { r.fee = Math.min(save.sats, Math.floor(rule.fee)); save.sats -= r.fee; r.note = `${rule.feeText || 'Gebühr'}: −${r.fee} Sats`; }
    useStop(save, stop.id, Date.now());
    save.sats += r.sats;
    if (r.superCoin) save.items.supercoin = (save.items.supercoin || 0) + 1;
    sfx.play('spin');
    gainXp(r.xp);
    trackQuest(save, 'stop');
    JAHR.emit('stop', { id: stop.id, name: stop.name, sats: r.sats, superCoin: !!r.superCoin, fee: r.fee || 0, lat: stop.lat, lon: stop.lon }); // lat/lon: Lichtinsel an diesem Stop (dunkle Karte)
    afterChange();
    renderStops();
    if (seasonNow().active) { // v18: der dritte Glühwein in einer Stunde lässt die Karte schwanken (sobald man wieder draufschaut)
      const g = gluehwein(gluehTimes, Date.now());
      gluehTimes = g.times; swayDue ||= g.sway;
    }
    return r;
  },
  onDone() { show('screen-map'); sway(); },
});
let gluehTimes = [], swayDue = false;
function sway() {
  if (!swayDue) return;
  swayDue = false;
  const w = $('.map-wrap');
  w.classList.add('x-sway'); setTimeout(() => w.classList.remove('x-sway'), GLUEH_SWAY_MS);
  toast('Der dritte Glühwein. Die Karte schwankt.', { icon: 'beer' });
}

// ---------- Arena + Kampf ----------
// fight = { arena }, { spawn } (Wildkampf) oder { haunebu } (Hitler); uids = Team beim Kampfstart (activeIndex zeigt hier hinein);
// booked = was beim Kampfende (onResult) schon verbucht und gespeichert ist, onEnd zeigt es nur noch an und navigiert
let fight = null;
// Haunebu-Fenster während eines Arena-Flugs zu: kein „Nochmal", zurück zur Karte, dann Rückflug
const beamOver = () => !!save.beam && !activeBeam(save, Date.now());
function teamFighters() {
  const insts = teamInstances();
  const breit = breitMult(save, Date.now()); // v21: nach dem ersten Kieser-Sieg des Tages 10 Minuten stärker
  return { uids: insts.map(i => i.uid), team: insts.map(inst => { const f = makeFighter(RUETHER_BY_ID[inst.id], inst); return { ...f, power: f.power * breit, skin: inst.skin || null }; }) }; // skin: Mütze am Rahmen im Kampf (v18)
}
// v12: Moshes Anzeige (AD_ARENA, virtual) läuft über dieselbe Maschine; sats = Kontostand für seinen Investment-Code (Engine-Event satsLost)
function startBattle(a) {
  const { uids, team } = teamFighters();
  const level = save.arenaLevels[a.id] || 1;
  // Jahr 2027: Faktoren der Monate (HP, Belohnung, Stärke, Boss-Schaden, Steuer), Patches an vorhandenen Bossen, mehrere Gegner nacheinander (a.bosses)
  const mods = JAHR.battleMods(save, a, team.map(f => f.id)), reward = Math.round(arenaReward(level) * mods.reward);
  const tax = a.id === 'kieser' ? Math.round(kieserTax(arenaReward(level), team.map(f => f.id)) * (mods.tax ?? 1)) : 0; // v21: Übergewinnsteuer, wenn Christian mitkämpft (grüner BTC-Tag: doppelt)
  fight = { arena: a, uids, satsLost: 0, tax, bonus: reward - arenaReward(level) };
  const [enemy, ...queue] = (a.bosses || [a.boss]).map(id => {
    const e = JAHR.modBoss(makeBoss(JAHR.bossDef(id), level), mods);
    if (debugWeakBoss) e.btc = 20;
    return e;
  });
  show('screen-battle');
  battleScreen.start({ team: JAHR.modTeam(team, mods), enemy, queue, rng: Math.random, mode: 'arena', arena: a, arenaLevel: level, reward: reward - tax, tax, masteredAfter: level >= CONST.ARENA_LEVELS, canRetry: () => canRefight(a), sats: save.sats });
}
// „Nochmal": echte Arenen, solange das Haunebu-Fenster nicht zu ist; die Anzeige, solange ihr Fenster offen ist (Spec v12 §1)
const canRefight = a => (a.virtual ? adOpen() : a.jahr ? JAHR.arenasNow().includes(a) : !beamOver()); // Jahr 2027: Monats-Arenen, solange ihr Fenster offen ist

// Wildkampf (Spec §2): Sieg fängt, Niederlage/Zeit lässt ihn abhauen, Aufgeben behält den Spawn
// Was bookWild am Ende wirklich gutschreibt: Siegbonus + Fang-Sats (+ Happy Hour) + Dex-Bonus
function wildReward(id, rarity) {
  const base = RARITY_BY_ID[rarity].sats;
  return CONST.WILD_WIN_SATS[rarity] + base + (isHappyHour() ? Math.round(base * (CONST.HOUR_SATS_MULT - 1)) : 0) + (save.dex[`${id}:${rarity}`] ? 0 : CONST.DEX_BONUS);
}
function startWild(spawn) {
  const def = RUETHER_BY_ID[spawn.ruetherId];
  const level = Math.min(CONST.LEVEL_MAX, Math.max(1, 1 + Math.floor(Math.random() * (save.trainerLevel || 1))));
  const enemy = makeWild(def, { rarity: spawn.rarity, level });
  if (debugWeakBoss) enemy.btc = 20;
  const { uids, team: plain } = teamFighters(), team = JAHR.modTeam(plain, JAHR.battleMods(save, { id: 'wild', boss: null }, plain.map(f => f.id))); // Jahr 2027: Stärke und Attacken-Faktoren der Monate
  fight = { spawn, uids };
  show('screen-battle');
  battleScreen.start({ team, enemy, rng: Math.random, mode: 'wild', wild: { id: def.id, rarity: spawn.rarity, name: def.name }, reward: wildReward(def.id, spawn.rarity) });
}
function bookWild({ spawn, uids }, { won, reason, activeIndex = 0 }) {
  if (!won && reason === 'quit') { afterChange(); return {}; } // Spezial-/Ausweich-/Combo-Fortschritt sichern
  removeSpawn(spawn);
  let ups = [], msg = '';
  if (won) {
    const r = registerCatch(spawn);
    const bonus = CONST.WILD_WIN_SATS[spawn.rarity] || 0;
    save.sats += bonus;
    msg = `${RUETHER_BY_ID[spawn.ruetherId].name} gefangen: +${fmt(r.sats + bonus)} Sats${r.newDex ? ', neu im Dex!' : ''}`;
    gainXp(CONST.XP_WILD_WIN);
    ups = levelUpUids(save, [uids[activeIndex] ?? uids[0]]);
  }
  afterChange();
  return { ups, msg };
}
function bookArena(arena, uids, won, lost = 0, tax = 0, bonus = 0) {
  let msg = arena.virtual ? bookMoshe(won, lost) : '';
  if (!won) { afterChange(); return { msg }; }
  const wasUnlocked = questsUnlocked(save), first = !save.arenaMastered[arena.id];
  const w = arenaWin(save, arena.id, uids[0]); // v13: der erste echte Kämpfer, nie 'moshe'
  const kieser = arena.id === 'kieser' ? kieserWin(save, Date.now(), dayKey()) : null; // v21: vorgeturnt, „breit"
  if (tax) save.sats = Math.max(0, save.sats - tax);
  if (bonus) save.sats = Math.max(0, save.sats + bonus); // Jahr 2027: Belohnungs-Faktor eines Monats (arenaWin hat die normale Belohnung gebucht)
  if (arena.refund != null && lost) { const back = Math.round(lost * (1 + arena.refund)); save.sats += back; msg = `Zurückgeholt: +${fmt(back)} Sats`; } // Monats-Arena: im Kampf Genommenes kommt bei Sieg zurück
  const prize = JAHR.arenaWon(save, arena, { level: w.level, mastered: w.mastered, first }); // Preis der ersten Meisterung, Haken arenaWin
  gainXp(CONST.XP_ARENA * w.level);
  trackQuest(save, 'arenaWin');
  const ups = levelUpUids(save, uids);
  // claimArena pollt selbst und sendet nur, wenn sich Besitzer oder Stufe dort ändern (lastState ist nach dem Kampf veraltet);
  // „gemeistert" nur beim ersten Mal: Farmen einer gehaltenen Arena flutete sonst Feed und ntfy-Tageslimit
  const leader = leaderInfo();
  if (!arena.virtual) online.syncNow({ force: true }).then(() => online.claimArena(arena.id, w.level, leader)).then(() => updateHud()); // v20: Trophäe gleich online, nicht erst nach der 5-Minuten-Sperre // v12: die Anzeige hat keinen Besitzer, keinen Marker
  if (w.mastered && first) online.postEvent('achievement', `hat ${arena.name} gemeistert!`);
  afterChange();
  return { ups, msg, kieser, prize, unlocked: !wasUnlocked && questsUnlocked(save) };
}
// v12 §2: Sieg über Moshe zahlt die in Immobilien verlorenen Sats plus AD_RENDITE zurück, sonst sind sie weg; ohne Verlust keine
// Zeile. stats.moshe zählt für den Erfolg „Nicht reingefallen" (quests.js). Die Zeile zeigt das Kampf-Overlay (battle-ui.js) selbst;
// hier kommt sie nur beim Aufgeben als Toast (kein Overlay)
function bookMoshe(won, lost) {
  let line = '';
  if (won) {
    save.stats.moshe = (save.stats.moshe || 0) + 1;
    if (lost) { const refund = adRefund(lost); save.sats += refund; line = `Immobilien verkauft: +${fmt(refund)} Sats (${Math.round(CONST.AD_RENDITE * 100)} % Rendite)`; }
  } else if (lost) line = `In Immobilien verloren: ${fmt(lost)} Sats. Rückgabe ausgeschlossen.`;
  return line;
}
let arenaBack = ''; // 'jahr' = Arena-Screen kam vom Event-Screen eines Monats
const arenaScreen = createArenaScreen({ el: $('#screen-arena'), bosses: BOSSES, onBack() { if (arenaBack === 'jahr') jahr.open(); else show('screen-map'); }, onFight: startBattle, onBeam: beamTo });
// Jahr 2027: Arena eines Monats vom Event-Screen aus, ohne hinzugehen (Kampf wie jede Arena: Level, Besitzer, Rangliste)
function openJahrArena(id, back = 'jahr') {
  const a = JAHR.arenasNow().find(x => x.id === id);
  if (!a) return;
  const level = save.arenaLevels[a.id] || 1, owner = instById(save.arenaOwners[a.id]), g = online.lastState?.arenas?.[a.id], team = teamInstances();
  const mods = JAHR.battleMods(save, a, team.map(i => i.id));
  arenaBack = back;
  arenaScreen.show(a, { distanceM: null, remote: true, note: a.text || 'Von hier aus erreichbar, du musst nirgends hin.', teamSize: team.length, level, mastered: !!save.arenaMastered[a.id],
    ownerName: owner ? `${RUETHER_BY_ID[owner.id].name} (${RARITY_BY_ID[owner.rarity].name}, Lv. ${owner.level})` : null,
    bossBtc: Math.round(Math.floor(JAHR.bossDef(a.boss).btc * arenaScale(level)) * mods.hp), globalOwner: g ? { ...g, mine: !!g.mine } : null, reward: Math.round(arenaReward(level) * mods.reward) });
  show('screen-arena');
}
// Statistik und Tagesquests aus Kampf und Duell (special, gelungenes dodge, combo); gespeichert wird mit dem Ergebnis
function fightEvent(e) {
  if (e.type === 'special') { save.stats.specials = (save.stats.specials || 0) + 1; trackQuest(save, 'special'); }
  if (e.type === 'dodge') { save.stats.dodges = (save.stats.dodges || 0) + 1; trackQuest(save, 'dodge'); }
  if (e.type === 'combo') { if (e.value > (save.stats.maxCombo || 0)) save.stats.maxCombo = e.value; if (e.value >= 8) trackQuest(save, 'combo8'); }
  // v12 §2: Moshes Investment-Code nimmt echte Sats, sofort vom Konto (HUD); die Rückzahlung kommt mit dem Sieg (bookMoshe)
  if (e.type === 'satsLost' && fight && e.amount > 0) { fight.satsLost = (fight.satsLost || 0) + e.amount; save.sats = Math.max(0, save.sats - e.amount); persist(); }
  // >>> jahr:m05-mai-b  Warum: Monats-Systeme erfahren sonst nichts aus einem laufenden Kampf. Die Wut-Phase eines Arena-Bosses geht als
  // Ereignis 'rage' an system.on.rage(e, api) (Mai: die „Sanktion“ der Sachbearbeiterin sperrt kurz die Ramona-Exemplare der Box).
  if (e.type === 'rage' && fight?.arena) JAHR.emit('rage', { arena: fight.arena.id, name: e.name || '' });
  // <<<
}
const battleScreen = createBattleScreen({
  el: $('#screen-battle'),
  onEvent: fightEvent,
  // Sofort beim Kampfende verbuchen und speichern, nicht erst mit „Weiter": Neuladen oder App-Kill davor verliert sonst Sieg und Fang
  onResult(res) {
    const f = fight;
    if (!f || f.booked) return;
    f.booked = f.spawn ? bookWild(f, res) : f.haunebu ? bookHaunebu(res.won) : bookArena(f.arena, f.uids, res.won, f.satsLost || 0, f.tax || 0, f.bonus || 0);
  },
  onEnd(res) {
    const f = fight, b = f.booked || {};
    fight = null;
    if (f.spawn) { if (b.msg) toast(b.msg, { kind: 'sats' }); levelUpToast(b.ups || []); }
    else if (f.haunebu) { if (res.won) toast(`Haunebu erbeutet: +${fmt(CONST.HAUNEBU_WIN_SATS)} Sats. ${CONST.HAUNEBU_USE_MS / 60000} Minuten freie Flüge, Knopf unten rechts auf der Karte.`, { icon: 'haunebu', kind: 'sats' }); }
    else {
      if (res.retry && canRefight(f.arena)) return startBattle(f.arena);
      if (b.msg && res.reason === 'quit') toast(b.msg, { kind: 'sats' }); // v12: Aufgeben hat kein Overlay, die Immobilien-Zeile stünde sonst nirgends
      levelUpToast(b.ups || []);
      if (b.unlocked) toast('Haunebu-Quests freigeschaltet! Schau in den Quests-Tab.', { icon: 'haunebu', kind: 'achievement' });
      if (b.kieser?.breit) toast(`Breit nach Kieser: dein Team ist ${BREIT_MS / 60000} Minuten lang ${Math.round((BREIT_MULT - 1) * 100)} % stärker.`, { icon: 'lightning', kind: 'achievement' });
      if (b.kieser?.credit) toast(`Vorgeturnt: Dein nächstes Kieser-Training in „Nie wieder duschen“ kostet nichts (${b.kieser.credits}/${KIESER_CREDIT_MAX}).`, { icon: 'lightning' });
      if (res.won && CORE_ARENAS.every(a => save.arenaMastered[a.id]) && !save.victoryShown) { save.victoryShown = true; persist(); show('screen-victory'); return showLevelUps(); }
      if (b.prize?.length) toast(`${f.arena.name} gemeistert: ${b.prize.join(', ')}`, { icon: 'star', kind: 'achievement' }); // Jahr 2027
      if (f.arena.jahr && arenaBack === 'jahr') { jahr.open(); return showLevelUps(); } // Monats-Arena: zurück zum Event-Screen
    }
    show('screen-map');
    showLevelUps();
  },
});
createVictoryScreen({ el: $('#screen-victory'), onBack() { show('screen-map'); } });
// Sieg-Screen: Gesicht des Team-Anführers mit Krone und einem Spruch (Spec §0.4)
function showVictoryFace() {
  const l = teamInstances()[0] || save.box[0];
  if (!l) return;
  const face = $('.victory-face'), name = RUETHER_BY_ID[l.id].name;
  face.src = `sprites/${l.id}.png`;
  face.alt = name;
  face.parentElement.className = `frame r-${l.rarity}`;
  $('#screen-victory .say').textContent = `${name}: „${pickLine(l.id, 'appear')}“`;
}

// ---------- Haunebu (Spec v7 §2/§3, v8 §1) ----------
// Kauf beschwört die Flugscheibe (Preis steigt je Beschwörung), Hitler steigt aus. Sieg öffnet ein 10-Minuten-Fenster mit freien Flügen.
function buyHaunebu() {
  if (!teamInstances().length) { toast('Stell erst ein Team auf. Hitler gibt die Scheibe nicht kampflos her.'); return { ok: false, reason: 'team' }; }
  const res = buyItem(save, 'haunebu', Date.now(), shopFactor()); // merkt die bezahlte Beschwörung (summonPending), bis der Kampf entschieden ist
  if (!res.ok) { toast(res.reason === 'aktiv' ? 'Die Haunebu ist gerade im Einsatz.' : 'Nicht genug Sats.'); return res; }
  // >>> jahr:m04-ostern-b  Warum: Die Beschwörung verlässt onBuy vor dem emit('buy') der Shop-Artikel. Ohne das Ereignis sieht kein Monat ihren Aufpreis (Aprilscherz: Differenz zurück); docs/jahr-2027.md nennt die Haunebu beim Ereignis buy
  JAHR.emit('buy', { id: 'haunebu', cost: res.cost, base: Math.round(res.cost / shopFactor()) });
  // <<<
  sfx.play('coin');
  persist();
  const line = pickLine('hitler', 'appear'); // steht im Banner; das Kampf-Intro nimmt dann einen anderen
  playSummon(document.body, { line }).catch(() => {}).then(() => startHaunebu(line)); // Sats sind weg: Kampf auch ohne Animation
  return res;
}
function startHaunebu(shownLine = '') {
  const { uids, team: plain } = teamFighters(), team = JAHR.modTeam(plain, JAHR.battleMods(save, { id: 'haunebu', boss: 'hitler' }, plain.map(f => f.id)));
  const enemy = makeBoss(BOSSES.hitler, 1);
  if (debugWeakBoss) enemy.btc = 20;
  fight = { haunebu: true, uids };
  show('screen-battle');
  battleScreen.start({ team, enemy, rng: Math.random, mode: 'haunebu', reward: CONST.HAUNEBU_WIN_SATS, shownLine });
}
// Niederlage, Zeit oder Aufgeben: Sats bleiben weg, kein „Nochmal" (die Beschwörung kostet neu), Stats trotzdem speichern
function bookHaunebu(won) {
  save.summonPending = 0; // entschieden: Neuladen setzt nichts mehr fort
  if (won) {
    haunebuWin(save, Date.now());
    gainXp(CONST.XP_HAUNEBU);
    online.postEvent('achievement', 'hat die Haunebu erbeutet und fliegt 10 Minuten lang frei zu jeder Arena!');
  }
  afterChange();
  return {};
}
// Bezahlt, aber nie entschieden (Neuladen oder App-Kill während Beschwörung oder Kampf): Hitler wartet noch, der Kampf
// beginnt beim Start neu. Ohne Team (nur per Import möglich) gibt es die Sats zurück. true = Kampf läuft
function resumeSummon() {
  if (!save.summonPending) return false;
  if (!teamInstances().length) {
    save.sats += save.summonPending;
    save.stats.haunebuSummons = Math.max(0, save.stats.haunebuSummons - 1);
    save.summonPending = 0;
    persist();
    toast('Beschwörung abgebrochen, die Sats sind zurück.', { icon: 'haunebu', kind: 'sats' });
    return false;
  }
  toast('Hitler wartet noch auf dich.', { icon: 'haunebu' });
  startHaunebu();
  return true;
}
// v9 §1: Gehört sie dir schon, verlängert der Shop- bzw. Chip-Knopf um 10 Minuten für 5.000 Sats, ohne Hitler-Kampf
const extendLabel = `+${CONST.HAUNEBU_EXTEND_MS / 60000} Min · ${fmt(CONST.HAUNEBU_EXTEND_COST)}`;
function extendFlight() {
  const res = extendHaunebu(save, Date.now());
  if (!res.ok) { toast(res.reason === 'sats' ? `Nicht genug Sats. Verlängern kostet ${fmt(CONST.HAUNEBU_EXTEND_COST)}.` : 'Die Haunebu ist nicht im Einsatz.'); return res; }
  sfx.play('coin');
  persist(); // zieht Countdown-Chip und Beam-Zeit nach (beamTick)
  toast(`Haunebu verlängert: noch ${clock(res.until - Date.now())}`, { icon: 'haunebu' });
  return res;
}

// Flugziel wählen: Neuschwabenland zuerst (nur per Haunebu), dann alle Arenen mit Entfernung zur echten Position (homePos)
async function pickBeamTarget() {
  if (flying || questRun || !haunebuActive(save, Date.now())) return;
  sfx.play('click');
  const here = activeBeam(save, Date.now())?.arenaId;
  const rows = [...ARENAS, ...JAHR.arenenMitOrt()].sort((a, b) => !!b.haunebuOnly - !!a.haunebuOnly).map(a => { // Jahr 2027: dazu die Arenen der Monate mit Ort (dauerhafte auch nach ihrem Fenster)
    const d = homePos ? distance(homePos, a) : null;
    const town = a.address.match(/\d{5} ([^\s,(]+)/)?.[1] || a.address.split(', ').pop();
    const where = `${town} · ${a.haunebuOnly ? 'Nur mit Haunebu' : d == null ? 'Entfernung unbekannt' : d < CONST.ARENA_RANGE ? 'in Reichweite' : distText(d)}`;
    return `<div class="beam-row${a.haunebuOnly ? ' only' : ''}"><div class="beam-meta"><b>${esc(a.name)}</b><span class="sub">${esc(where)}</span></div>`
      + `<button class="primary" data-choice="${a.id}" ${a.id === here ? 'disabled' : ''}>${a.id === here ? 'Hier' : 'Fliegen'}</button></div>`;
  }).join('');
  const id = await popup({
    title: 'Wohin fliegen?',
    html: `<div class="beam-list">${rows}</div><p class="sub">Flüge sind frei, so oft du willst. Noch <span class="hb-left" data-until="${save.haunebuUntil}">${clock(save.haunebuUntil - Date.now())}</span>, dann fliegt dich die Haunebu zurück.</p>`,
    buttons: [{ label: 'Abbrechen' }, { label: extendLabel }],
  });
  if (id === 1) extendFlight();
  else if (ARENA_BY_ID[id]) beamTo(ARENA_BY_ID[id]);
}
// Hinfliegen: speichern (Heimatort bleibt beim Weiterspringen), Animation, dann Fake-Position wie beim Debug-Beamen
async function beamTo(a) {
  if (flying || questRun) return toast('Die Haunebu ist gerade unterwegs.', { icon: 'haunebu' }); // Popup lag über dem Flug: kein zweiter Flug
  const res = startBeam(save, a.id, Date.now(), homePos || save.beam?.from || null);
  if (!res.ok) return toast(res.reason === 'keine' ? 'Die Haunebu ist nicht im Einsatz. Beschwöre sie im Shop.' : 'Unbekanntes Ziel.');
  persist();
  if (current !== 'screen-map') show('screen-map');
  flying = true;
  await playBeam(document.body, { map, to: landPoint(a), label: a.name }).catch(() => {});
  flying = false; // vor land(): setFake ruft onPosition sofort
  if (!activeBeam(save, Date.now())) return returnHome(); // Fenster lief im Flug ab: gleich zurück statt „noch 0:00"
  land(a);
  toast(`Gelandet: ${a.name} · noch ${clock(save.haunebuUntil - Date.now())}`, { icon: 'haunebu' });
}
// Jahr 2027: Charter-Haunebu. Kostenloser Flug zu einem Schauplatz des laufenden Monats (js/jahr/kern.js charterZiele), ohne Hitler-Kampf
// und ohne Haunebu-Fenster. Der Flug liegt wie ein Arena-Flug in save.beam (mit charter = Ziel) und endet nach CHARTER_MS oder über
// den Chip „Nach Hause“. Am Ziel steht man wie beim Beamen: Fangen, Stops, Arena des Monats über ihr Schild.
const beamPlace = b => (!b ? null : b.charter ? { id: b.arenaId, name: b.charter.name, lat: b.charter.lat, lon: b.charter.lon } : ARENA_BY_ID[b.arenaId] || null);
async function charterTo(id) {
  const z = JAHR.charterZiele().find(x => x.id === id);
  if (!z) return false;
  if (z.welt) return weltFlug(z); // jahr:m08-ibiza: landet in der offenen Welt
  if (flying || (questRun && !questRun.ended)) { toast('Die Haunebu ist gerade unterwegs.', { icon: 'haunebu' }); return false; }
  if (!startCharter(save, z, Date.now(), homePos || save.beam?.from || null).ok) return false;
  persist();
  if (current !== 'screen-map') show('screen-map');
  flying = true;
  await playBeam(document.body, { map, to: landPoint(z), label: z.name }).catch(() => {});
  flying = false; // vor land(): setFake ruft onPosition sofort
  if (!activeBeam(save, Date.now())) { returnHome(); return true; }
  land(z);
  toast(`Gelandet: ${z.name}. Die Charter-Haunebu wartet ${CHARTER_MS / 60000} Minuten, kostenlos.`, { icon: 'haunebu' });
  return true;
}
// Landeplatz 40 m nördlich der Arena (nicht auf ihrem Schild). Die Haunebu fliegt gleich dorthin, sonst setzte der Punkt erst auf
// dem Schild auf und spränge nach dem Absetzen samt Kamera weiter
function landPoint(a) { return offsetPoint(a, 40, 0); }
// onPosition (setFake) holt Spawns und Stops für den neuen Ort genau einmal; erst folgen: die Lockmodul-Welle meidet dann die Knöpfe
function land(a) {
  const p = landPoint(a);
  lastSpawnPos = lastStopPos = null; // stopRetryAt gibt es seit den festen Stops (f7caf17) nicht mehr; der Rest hier ließ die Landung in einer ReferenceError sterben
  map.follow(p); locator.setFake(p);
}
// Flugmodus: Position einfrieren (letzte bekannte, sonst Worringen). Fangen, Kämpfen, Quests laufen ohne GPS und ohne Netz weiter.
function setFlightMode(on) {
  if (on) {
    const p = save.beam ? (homePos || save.beam.from) : (homePos || pos || locator.current);
    const at = p ? { lat: p.lat, lon: p.lon } : offsetPoint(ARENA_BY_ID.worringen, 40, 0);
    save.settings.flightPos = at;
    if (!save.beam) { lastSpawnPos = lastStopPos = null; locator.setFake(at); map.follow(at); }
    toast('Flugmodus an: Dein Standort ist eingefroren. Rüther tauchen trotzdem auf.', { icon: 'map' });
  } else {
    save.settings.flightPos = null;
    if (!save.beam) gpsBack();
    toast('Flugmodus aus: Es gilt wieder dein echtes GPS.', { icon: 'map' });
  }
}
// Zurück zur echten Ortung (im Flugmodus zur eingefrorenen Position); ohne GPS ist der Spieler danach nirgends, auch kein Punkt mehr auf der Karte
function gpsBack() {
  if (save.settings.flight && save.settings.flightPos) { lastSpawnPos = lastStopPos = null; locator.setFake(save.settings.flightPos); return; }
  locator.clearFake();
  if (!locator.current) { pos = homePos = null; lastSpawnPos = null; map.setSpawns(spawns = []); map.setReach(null); map.setPlayer(null); }
}
// Ohne GPS gibt es kein Zuhause (pos ist dann die Fake-Position an der Arena): kein Flug „Kurs: Zuhause" an dieselbe Stelle
async function returnHome() {
  if (!save.beam || flying) return;
  const to = homePos || save.beam.from || null;
  endBeam(save);
  persist();
  // offenes Flug-Popup („Haunebu-Flug", „Wohin fliegen?") über den harmlosen ersten Knopf schließen: es läge sonst über dem
  // Rückflug und stünde danach veraltet da (Noch 0:00)
  if ($('#popup:not(.hidden) .hb-left')) $('#popup .popup-buttons button')?.click();
  if (current !== 'screen-map') show('screen-map');
  flying = true;
  if (to) await playReturn(document.body, { map, to }).catch(() => {});
  flying = false; // vor gpsBack(): clearFake ruft onPosition sofort
  gpsBack();
  map.follow(locator.current);
  toast('Die Haunebu hat dich zurückgebracht.', { icon: 'haunebu' });
}
// Jede Sekunde (updateBanners): Knopf und Countdown-Chip nur im Fenster, Toast + Haptik bei 1:00 und am Ende (nicht während
// einer Quest, die läuft weiter); Fenster zu → Rückflug, aber nicht mitten im Kampf, Fang, Stop, Siegesscreen, Team-Wahl oder Quest
const BEAM_WAIT = ['screen-battle', 'screen-catch', 'screen-stop', 'screen-victory', 'screen-questteam', 'screen-quest', 'screen-questresult', 'screen-lobby', 'screen-duel', 'screen-advent', 'screen-jahr', 'screen-jahr-sys'];
let haunebuWasActive = haunebuActive(save, Date.now()), haunebuWarned = 0;
function beamTick() {
  const now = Date.now(), active = haunebuActive(save, now), charter = activeBeam(save, now)?.charter ? save.beam : null, left = (charter ? charter.until : save.haunebuUntil || 0) - now, chip = $('#beam-chip');
  $('#btn-haunebu').classList.toggle('hidden', !active);
  chip.classList.toggle('hidden', !active && !charter);
  if (active || charter) chip.querySelector('.beam-left').textContent = clock(left);
  { const label = charter ? 'Charter ' : 'Haunebu ', node = chip.childNodes[1]; if (node && node.textContent !== label) node.textContent = label; } // Jahr 2027: Charter-Flug zählt im selben Chip
  document.querySelectorAll('#popup .hb-left[data-until]').forEach(n => { n.textContent = clock(n.dataset.until - now); }); // offene Flug-Popups zählen mit
  if (active && left <= 60_000 && haunebuWarned !== save.haunebuUntil && !questRun) {
    haunebuWarned = save.haunebuUntil;
    toast('Noch 1 Minute mit der Haunebu.', { icon: 'haunebu' }); haptic([40, 60, 40]);
  }
  if (haunebuWasActive && !active && !questRun) { toast('Die Haunebu fliegt zurück zu Hitler.', { icon: 'haunebu' }); haptic([80, 40, 80, 40, 80]); }
  haunebuWasActive = active;
  if (!activeBeam(save, now) && save.beam && !BEAM_WAIT.includes(current)) returnHome();
}
$('#btn-haunebu').addEventListener('click', pickBeamTarget);
$('#beam-chip').addEventListener('click', async () => {
  const b = activeBeam(save, Date.now());
  if (!b) return pickBeamTarget();
  if (b.charter) { // Jahr 2027: Charter-Flug, kostenlos, ohne Verlängern
    const j = await popup({ title: 'Charter-Haunebu', html: `<p>Noch <span class="hb-left" data-until="${b.until}">${clock(b.until - Date.now())}</span> am Ziel: ${esc(b.charter.name)}.</p><p class="sub">Der Flug kostet nichts. Danach bringt dich die Haunebu zurück.</p>`, buttons: [{ label: 'Bleiben' }, { label: 'Nach Hause', primary: true }] });
    if (j === 1) returnHome();
    return;
  }
  const i = await popup({
    title: 'Haunebu-Flug',
    html: `<p>Noch <span class="hb-left" data-until="${b.until}">${clock(b.until - Date.now())}</span> am Ziel: ${esc(ARENA_BY_ID[b.arenaId]?.name || 'Arena')}.</p><p class="sub">Bis dahin fliegst du über den Haunebu-Knopf frei weiter.</p>`,
    buttons: [{ label: 'Bleiben' }, { label: extendLabel }, { label: 'Nach Hause', primary: true }],
  });
  if (i === 1) extendFlight();
  if (i === 2) returnHome();
});

// ---------- v12: Moshes Anzeige (Spec v12 §1, js/ad.js) ----------
// Jede Sekunde mit updateBanners: Fenster weiterschalten (speichern, wenn ein neues Objekt kommt), dann zeichnen. Das erste Fenster
// startet erst beim Kartenbesuch. Die Karte liegt nur auf der Karte und nie über Kampf, Fang, Quest oder Flug (busy, wie der
// Tagescheck), der Countdown läuft trotzdem. adCollapsed = „Kein Interesse": Badge statt Karte, pro Fenster (nicht gespeichert);
// Verlängerung und „LEIDER VERGRIFFEN" klappen wieder auf.
const adEl = $('#ad'), adBadge = $('.ad-badge');
let adCollapsed = false;
const adOpen = () => ['open', 'extended'].includes(adState(save.ad, Date.now()).phase);
function adTick() {
  const now = Date.now(), onMap = !!save.profile && current === 'screen-map' && !busy();
  if (save.ad || onMap) {
    const ad = nextWindow(save.ad, now);
    // >>> jahr:m03-expo-b  Warum: Im Fenster eines Monats kann Moshes Anzeige öfter kommen (welt.js anzeige → pause kürzt die gerade
    // gewürfelte Pause bis zum nächsten Fenster, js/jahr/kern.js anzeigePause). Ohne Monat mit anzeige ändert sich nichts.
    JAHR.anzeigePause(ad, save.ad, now);
    // <<<
    if (ad !== save.ad) { if (!ad.next) adCollapsed = false; save.ad = ad; persist(); } // persist zeichnet über updateHud gleich mit
  }
  const st = adState(save.ad, now), phase = st.phase;
  const card = onMap && (phase === 'gone' || (phase !== 'closed' && !adCollapsed));
  adEl.classList.toggle('hidden', !card);
  adBadge.classList.toggle('hidden', !(onMap && !card && phase !== 'closed'));
  if (!onMap || phase === 'closed') return;
  const note = phase === 'extended' && st.remaining > CONST.AD_EXTEND_MS - AD_NOTE_MS;
  adEl.classList.toggle('extended', note);
  adEl.classList.toggle('gone', phase === 'gone');
  adEl.querySelector('.ad-timer').textContent = phase === 'gone' ? 'LEIDER VERGRIFFEN' : note ? 'VERLÄNGERT! NUR FÜR DICH.' : `ANGEBOT ENDET IN ${hms(st.remaining)}`;
  adEl.querySelector('.ad-tags').classList.toggle('hidden', phase === 'gone' || note);
  adEl.querySelectorAll('.ad-actions button').forEach(b => { b.disabled = phase === 'gone'; });
  adBadge.textContent = `ANGEBOT ${hms(st.remaining).slice(3)}`;
}
adEl.querySelector('.ad-no').addEventListener('click', () => { sfx.play('click'); adCollapsed = true; adTick(); });
adBadge.addEventListener('click', () => { sfx.play('click'); adCollapsed = false; adTick(); });
// „Jetzt sichern": Kampf gegen Moshe über die Arena-Maschine (Level, Belohnung, „Nochmal" wie jede Arena; kein Marker, kein Besitzer)
adEl.querySelector('.ad-buy').addEventListener('click', () => {
  if (!adOpen() || busy()) return;
  if (!teamInstances().length) return toast('Stell erst ein Team auf. Moshe verkauft nur an Kunden mit Bonität.');
  sfx.play('click');
  adCollapsed = true; // nach dem Kampf nur das Badge; „Nochmal" läuft über das Overlay
  startBattle(AD_ARENA);
});

// ---------- v8/v9: Haunebu-Quests (Spec v8 §5.1, v9 §1–§4) ----------
// Tab → Mission → Team-Wahl (solo: entfällt) → „Abflug" (playBeam) → Quest-Screen → Ergebnis → Rückflug.
// v9: Die Quest verbraucht die Haunebu nicht. Ein laufender Arena-Flug bleibt in save.beam stehen (BEAM_WAIT hält den
// Rückflug an, Neuladen landet wieder an der Arena) und geht danach weiter, solange das Fenster offen ist; sonst nach Hause.
// questRun = { mission, setup, insts, home, beam: { arenaId, from } | null, ended, kieser (Debug) }; solange bewegt GPS die Karte nicht.
// home: echte Position; an einer Arena ohne GPS null (pos ist dort die Fake-Position, ein Rückflug „Zuhause" ginge an die Arena)
// v18: eventPick = Team-Wahl für ein Türchen oder eine Weihnachtsmission (sonst Haunebu-Quest)
let eventPick = null;
const questTeam = createQuestTeamScreen({ el: $('#screen-questteam'), onEquip: equipQuestAbility,
  // >>> jahr:m01-wallstreet-a  Warum: gesetzte Rüther einer Monats-Mission (team.lead, js/jahr/kern.js teamRule) stehen nicht in der
  // Team-Wahl; sie kommen hier vor die Gewählten (stärkstes eigenes Exemplar, sonst Leih-Exemplar). Ohne lead ändert sich nichts.
  onStart(id, uids) { const insts = uids.map(instById).filter(Boolean); if (eventPick) launchEvent(eventPick, eventPick.kind === 'jahr' ? JAHR.teamMitLead(eventPick.def, insts, r => soloTeam(save, r)) : insts); else launchQuest(id, uids); },
  // <<<
  onBack() { if (eventPick) { const k = eventPick.kind; eventPick = null; if (k === 'jahr') jahr.open(); else showAdvent(); } else show('screen-quests'); } });
const questResultScreen = createQuestResultScreen({ el: $('#screen-questresult'), onDone: questHome });
let questScreen = null, questView = null;
// Der Quest-Modus (js/quest/view.js) lädt erst beim ersten Abflug
const loadQuestView = () => (questView ||= import('./quest/view.js').catch(e => { questView = null; throw e; }));
// Ein Quest-Screen für Solo, Koop und Rennen; onProgress geht nur im Rennen an den Partner (lobby.progress prüft das)
async function questScreenReady() {
  const view = await loadQuestView();
  questScreen ||= view.createQuestScreen({ el: $('#screen-quest'), onEnd: endQuest, onProgress: p => lobby.progress(p), onPortal: ibizaPortal, world: { betritt: (st, v) => weltIbiza?.betritt(st, v) || null } }); // ibiza:welt world = Weltebene der Ibiza-Welt
  if (new URLSearchParams(location.search).get('debug') === '1') globalThis.__quest = questScreen; // Debug: Zustand/Befehle von außen (Tests)
  return questScreen;
}
// v9 §3: Solo-Missionen nehmen das stärkste Exemplar dieses Rüthers
const soloInst = id => save.box.filter(i => i.id === id).sort((a, b) => fighterStats(RUETHER_BY_ID[b.id], b).btc - fighterStats(RUETHER_BY_ID[a.id], a).btc)[0] || null;
const hqMission = id => MISSION_BY_ID[id] || EXT.hq().find(m => m.id === id) || null; // Jahr 2027: dazu Monats-Missionen, die dauerhaft bleiben
async function openQuest(id) {
  const m = hqMission(id);
  if (!m || !questsUnlocked(save)) return;
  if (m.needsItem && !(save.items[m.needsItem] >= 1)) return toast('Die Adresse steht im Impressum des Investment-Codes (Shop).', { icon: 'lock' }); // v12 §4
  if (!haunebuActive(save, Date.now())) {
    const i = await popup({ title: 'Kapere zuerst die Haunebu', html: '<p>Ohne Flugscheibe kommt ihr nicht hin. Beschwöre sie im Shop und besiege Hitler, dann habt ihr 10 Minuten.</p>', buttons: [{ label: 'Später' }, { label: 'Zum Shop', primary: true }] });
    if (i === 1) show('screen-shop');
    return;
  }
  sfx.play('click');
  eventPick = null;
  if (m.solo) return launchQuest(m.id, []); // Team-Wahl entfällt, das Briefing zeigt der Quest-Screen
  questTeam.show(save, m);
  show('screen-questteam');
}
// opts.setup: feste Karte (Debug), sonst gewürfelt; opts.kieser: Debug „Stefan ruft" direkt nach dem Start
async function launchQuest(id, uids, { setup = null, kieser = false } = {}) {
  const mission = hqMission(id);
  if (!mission || questRun || flying) return;
  const pick = uid => (uid === 'moshe' ? mosheUnlocked(save) && mosheInst(save) : instById(uid)); // v13: Moshe ist kein Exemplar
  const insts = mission.solo ? [soloInst(mission.solo)].filter(Boolean) : uids.map(pick).filter(Boolean);
  if (!haunebuActive(save, Date.now())) { toast('Die Haunebu ist weg. Beschwöre sie neu.', { icon: 'haunebu' }); return show('screen-quests'); }
  if (!insts.length) return toast(mission.solo ? `Fang erst ${RUETHER_BY_ID[mission.solo].name}.` : 'Nimm mindestens einen Rüther mit.');
  flying = true; // sperrt schon beim Laden: Doppeltipp auf „Abflug" startet sonst zwei Flüge
  try { await questScreenReady(); } catch (e) { flying = false; console.warn('Quest-Modus', e); return toast('Der Quest-Modus lädt nicht. Bitte Seite neu laden.'); }
  const b = save.beam;
  questRun = { mission, setup: setup || pickSetup(mission, Math.random), insts, home: homePos || b?.from || (b ? null : pos), beam: b ? { arenaId: b.arenaId, from: b.from } : null, kieser };
  show('screen-map');
  await playBeam(document.body, { map, to: mission, label: mission.place }).catch(() => {});
  flying = false;
  show('screen-quest');
  // v10: je Einheit die ausgerüsteten Fähigkeiten mit Stufe (auch am Kämpfer, so liest createQuest sie als team[i].loadout)
  const loadouts = insts.map(i => loadoutFor(save, i.id));
  const fighters = insts.map((i, k) => ({ ...makeFighter(RUETHER_BY_ID[i.id] || QUEST_UNITS[i.id], i), loadout: loadouts[k] }));
  await questScreen.start({ mission, setup: questRun.setup, team: insts, fighters, loadouts, rng: Math.random, festive: seasonNow().active, speedMult: questSpeedMult(save, Date.now()), locked: JAHR.sperren(save).quest }); // v18: festive = Weihnachtsdeko in der Quest; Jahr 2027: gesperrte Fähigkeiten
  if (questRun?.kieser && current === 'screen-quest') { // Debug „Stefan ruft": Briefing zu, dann holt Stefan Viktor sofort
    $('#screen-quest .q-go')?.click();
    questScreen.send?.({ type: 'catch' });
  }
}
// onEnd({ result, missionId, score, objective, timeMs, alarmFree, setup, kieser, fine, … }): verbuchen, Ergebnis-Screen
function endQuest(summary) {
  if (together) return endTogetherQuest(summary);
  const run = questRun;
  if (!run || run.ended) return;
  run.ended = true;
  if (run.event) return endEvent(run, summary);
  const reward = questResult(save, run.mission.id, summary.result, summary.score, summary.alarmFree, { kieser: summary.kieser, videos: summary.videos, fine: summary.fine, cost: summary.cost });
  if (reward) gainXp(reward.xp);
  JAHR.emit('quest', { id: run.mission.id, result: summary.result, first: !!reward?.firstDone, summary }); // Jahr 2027: auch Haunebu-Quests melden sich bei den Monats-Systemen
  if (reward?.firstDone) online.postEvent('quest', `hat die Haunebu-Quest „${run.mission.name}“ geschafft!`);
  else if (reward?.newBest && summary.result === 'success') online.postEvent('quest', `hat in „${run.mission.name}“ einen neuen Bestwert geholt!`); // v20: auch nach dem ersten Mal etwas im Feed
  afterChange();
  questResultScreen.show({ mission: run.mission, setup: summary.setup || run.setup, summary, reward, team: run.insts });
  show('screen-questresult');
}
async function questHome() {
  if (together) { together = null; show('screen-lobby'); lobby.back(); return showLevelUps(); } // v11: kein Flug, zurück in die Lobby
  const run = questRun;
  if (!run?.ended || flying) return;
  if (run.event) { // v18: kein Rückflug, zurück zum Kalender
    questRun = null;
    if (!save.beam && locator.current) applyPos(locator.current); // in der Mission weitergegangen: Punkt nachziehen
    if (run.event.kind === 'kraemer') { show('screen-kraemer'); kraemerScreen.show(); } else if (run.event.kind === 'jahr') jahr.open(); else showAdvent(run.doneDay);
    return showLevelUps();
  }
  show('screen-map');
  const now = Date.now(), open = haunebuActive(save, now), b = activeBeam(save, now), arena = beamPlace(b);
  if (!arena && save.beam) { endBeam(save); persist(); } // Fenster zu: der Arena-Flug endet, es geht nach Hause
  flying = true;
  if (arena) await playBeam(document.body, { map, to: landPoint(arena), label: arena.name }).catch(() => {});
  else if (run.home) await playReturn(document.body, { map, to: run.home }).catch(() => {});
  flying = false;
  questRun = null;
  if (arena) land(arena);
  else {
    if (run.beam) gpsBack(); // war vorher per Haunebu an einer Arena: zurück zur echten Ortung
    else if (locator.current) applyPos(locator.current); // von zu Hause: in der Quest weitergegangen, Punkt und Kreis nachziehen
    map.follow(locator.current || run.home);
  }
  const left = clock(save.haunebuUntil - Date.now());
  toast(arena ? `Zurück: ${arena.name} · noch ${left}` : open ? `Die Haunebu hat euch nach Hause gebracht. Sie bleibt noch ${left}.`
    : 'Die Haunebu hat euch nach Hause gebracht und fliegt zurück zu Hitler.', { icon: 'haunebu' });
}

// ---------- v18: Adventskalender, Weihnachtsmissionen, Looks (Spec v18 §2, §3, §7.1) ----------
// Kalender → Tür → (Team-Wahl 1–2, solo entfällt) → Übergang „Tür geht auf“ (playDoor) → Quest-Screen → Ergebnis → Kalender.
// Ohne Haunebu, ohne gemeisterte Arenen, ohne Flug. questRun.event = { kind: 'door' | 'grand', id, day, door, mission }.
const adventScreen = createAdventScreen({ el: $('#screen-advent'), onPlay: openDoor, onPlayGrand: openGrand, onSection, onBack() { show('screen-quests'); } });
function showAdvent(justDone = 0) {
  const s = seasonNow();
  if (!s.active) return show('screen-quests');
  show('screen-advent');
  adventScreen.show(save, s, { candles: candles(eventNow()), justDone, phase: NY.eventPhase(eventNow()), sections: phaseSections(s, eventNow()) }); // v19: Abschnitte der Phase
  const n = bescherung.badge(), g = $('#screen-advent .x-gifts'); // v18: Einstieg Wichteln/Bescherung
  g.classList.toggle('hidden', !(s.wichteln || s.xmas));
  g.textContent = (s.wichteln ? 'Wichteln: Geschenk packen' : 'Bescherung') + (n ? ` (${n})` : '');
}
const bescherung = createBescherung({ el: $('#screen-bescherung'), getSave: () => save, persist, toast, sfx, haptic, now: eventNow, online, onExit: () => showAdvent() });
$('#screen-advent .x-gifts').addEventListener('click', () => { sfx.play('click'); bescherung.open(); show('screen-bescherung'); });
// ---------- Jahr 2027: Monats-Rahmen (js/jahr/kern.js, js/jahr/ui.js) ----------
// Event-Screen → Mission (Team-Wahl oder feste Besetzung) → Quest-Screen → Ergebnis → Event-Screen. Wie die großen Missionen: ohne Haunebu,
// ohne Flug. questRun.event = { kind: 'jahr', id, mission, def }.
const JAHR_BUSY = ['screen-battle', 'screen-catch', 'screen-quest', 'screen-duel', 'screen-onboarding', 'screen-questteam', 'screen-questresult'];
// Erst wenn der Startbildschirm weg ist, dürfen die Monate etwas öffnen: Der Sekundentakt lief schon unter dem Splash, ein System öffnete
// dort seinen Screen, und der Start schaltete danach auf die Karte zurück. Der Merker „einmal gezeigt“ stand da schon.
let jahrStarted = false;
const jahr = createJahr({
  el: $('#screen-jahr'), sysEl: $('#screen-jahr-sys'), banner: $('#jahr-banner'), entry: $('.jahr-entry'),
  getSave: () => save, persist, toast, sfx, haptic, show, current: () => current, xp: gainXp, online,
  busy: () => !jahrStarted || flying || !!$('.flight') || JAHR_BUSY.includes(current),
  pos: () => (pos ? { lat: pos.lat, lon: pos.lon, real: !locator.isFake } : null),
  onMission: openJahrMission, onArena: id => openJahrArena(id), changed: afterChange,
  // Fundament 2: BTC-Kurs, Charter-Haunebu, Effekte, Geburtstag
  kurs: kursRaw, onCharter: id => charterTo(id), fx: { regen: n => btcRain($('.map-wrap'), { n, ms: 2200 }), feuerwerk: o => fwShow(o) },
  gebBanner: $('#jahr-geb'), gebProfil: $('.jahr-profil'),
});
async function openJahrMission(id) {
  const hit = JAHR.findMission(id);
  if (!hit || !['open', 'done'].includes(JAHR.missionState(save, hit.m, hit.ev, id)) || (questRun && !questRun.ended) || flying) return;
  const mission = (await eventMission(id)) && JAHR.missionFor(save, id); // Fundament 2: scale = Mission aus dem Stand des Monats skaliert
  if (!mission) return toast('Diese Mission lädt nicht. Bitte Seite neu laden.', { icon: 'lock' });
  const ev = { kind: 'jahr', id, mission, def: hit.def }, rule = JAHR.teamRule(hit.def);
  if (rule.fixed) return launchEvent(ev, rule.fixed.flatMap(r => soloTeam(save, r))); // feste Besetzung: stärkstes eigenes Exemplar, sonst Leih-Exemplar
  pickEventTeam(ev, rule.hint || (rule.max > 1 ? `Bis zu ${rule.max} Rüther.` : 'Ein Rüther.'), hit.def.recommend || null);
}
// ---------- Termin mit Krämers (js/kraemer.js) ----------
// Jede Sekunde mit updateBanners: fällige Schritte der Buchung anwenden (nicht über Kampf, Fang, Quest oder Flug, dann eben danach),
// Toast bzw. Screen auffrischen, Einstieg im Quests-Tab nachziehen.
const kraemerScreen = createKraemer({ el: $('#screen-kraemer'), getSave: () => save, persist, toast, popup, sfx, haptic, onExit: () => show('screen-quests'), onMission: openKraemer });
// Mission oder Finale starten: solo mit dem stärksten eigenen Exemplar (sonst Leih-Exemplar), nur wenn freigeschaltet bzw. der Termin steht
async function openKraemer(id) {
  const def = id === KR_FINALE.id ? (krFinale(save) ? KR_FINALE : null) : krUnlocked(save).find(m => m.id === id);
  if (!def || (questRun && !questRun.ended) || flying) return;
  const mission = await eventMission(id);
  if (!mission) return toast('Diese Mission lädt nicht. Bitte Seite neu laden.', { icon: 'lock' });
  launchEvent({ kind: 'kraemer', id, mission }, soloTeam(save, def.ruether));
}
const krEl = $('.kr-entry');
let krHtml = '';
function krTick() {
  if (!save.profile || busy()) return;
  const now = Date.now(), ev = krAdvance(save, now);
  if (ev.length) {
    persist();
    if (current === 'screen-kraemer') kraemerScreen.onEvents(ev);
    else { toast(krText(ev.at(-1)), { icon: 'quest' }); if (ev.at(-1).k === 'cancel') haptic([80, 40, 80]); }
  }
  const e = krEntry(save, now), html = `${krSheet(krState(save).cur?.at)}<span class="kr-entry-text"><b>Termin mit Krämers</b><span class="sub">${esc(e.line)}</span></span>${e.news ? `<span class="kr-news">${e.news}</span>` : ''}<span class="kr-entry-go">›</span>`;
  if (html !== krHtml) { krEl.innerHTML = krHtml = html; krEl.classList.remove('hidden'); }
}
krEl.addEventListener('click', () => { sfx.play('click'); show('screen-kraemer'); kraemerScreen.show(); });
krEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); krEl.click(); } });
// Die Missionen (Engine-Strang) laden erst bei Bedarf; fehlt eine oder lädt die Datei nicht, ist die Tür „noch im Bau“
let eventMissions = null;
async function eventMission(id) {
  try { eventMissions ||= (await import('./quest/advent-missions.js')).EVENT_BY_ID; } catch (e) { console.warn('Event-Missionen', e); }
  return eventMissions?.[id] || null;
}
async function openDoor(day) {
  const door = doorList()[day - 1];
  if (!door || doorState(save, day, seasonNow()) === 'locked' || (questRun && !questRun.ended) || flying) return;
  const mission = await eventMission(door.id);
  if (!mission) return toast('Diese Tür wird gerade noch gebaut.', { icon: 'lock' });
  const ev = { kind: 'door', id: door.id, day, door, mission };
  if (door.solo) return launchEvent(ev, soloTeam(save, door.ruether)); // stärkstes eigenes Exemplar, sonst Leih-Exemplar
  pickEventTeam(ev, door.ruether ? `Empfohlen: ${RUETHER_BY_ID[door.ruether].name}` : 'Rüther frei wählbar', door.ruether);
}
async function openGrand(id) {
  const g = GRAND.find(x => x.id === id);
  if (!g || !seasonNow()[g.flag] || (questRun && !questRun.ended) || flying) return;
  const mission = await eventMission(id);
  if (!mission) return toast('Diese Mission wird gerade noch gebaut.', { icon: 'lock' });
  pickEventTeam({ kind: 'grand', id, day: g.day, mission }, id === 'stillenacht' ? 'Viktor spielt nicht mit, er läuft selbst herum.' : id === 'moon' ? 'Bis zu drei Rüther. Belohnung: der Böller, für immer.'
    : id === 'kieser-neujahr' && hasKieserVoucher(save) ? `Mit Stefans Gutschein: ${fmt(NY.VOUCHER_SATS)} Sats extra.` : 'Bis zu drei Rüther.');
}
function pickEventTeam(ev, hint, recommend = null) {
  if (!save.box.length) return toast('Fang erst einen Rüther.');
  eventPick = ev;
  // Wer auf der Karte als Hindernis steht, spielt nicht mit (stünde sonst doppelt da); außer es bliebe sonst niemand übrig
  // (nur wer in JEDER Variante dasteht; bei den großen Missionen würfelt launchEvent dazu eine Variante ohne die Gewählten)
  const rule = ev.kind === 'jahr' ? JAHR.teamRule(ev.def) : teamRule(ev), vars = ev.mission.layouts.flatMap(l => l.variants);
  const exclude = [...new Set([...rule.exclude, ...RUETHERS.map(r => r.id).filter(id => vars.every(v => v.enemies.some(e => e.type === id)))])];
  if (save.box.filter(i => !exclude.includes(i.id)).length >= rule.min) rule.exclude = exclude;
  questTeam.show(save, ev.mission, { event: true, ...rule, hint, recommend, go: ev.kind === 'door' ? 'Tür öffnen' : 'Los', back: ev.kind === 'jahr' ? '‹ Zurück' : '‹ Kalender' });
  show('screen-questteam');
}
async function launchEvent(ev, insts) {
  if ((questRun && !questRun.ended) || flying || !insts.length) return;
  flying = true; // sperrt Doppeltipps, solange Tür und Quest-Modus laden
  let setup = null;
  try {
    await Promise.all([questScreenReady(), ev.kind === 'kraemer' || ev.kind === 'jahr' ? null : playDoor(document.body, ev.day)]);
    const ids = new Set(insts.map(i => i.id)), twice = su => ev.mission.layouts.find(l => l.id === su.layoutId).variants.find(v => v.id === su.variantId).enemies.some(e => ids.has(e.type));
    for (let k = 0; k < 20 && (!setup || twice(setup)); k++) setup = pickSetup(ev.mission, Math.random); // möglichst keine Variante, in der ein Gewählter auch als Hindernis steht
    setup = { ...setup, ...(ev.kind === 'door' && { mirror: false }) }; // Türchen: eine Karte, nie gespiegelt
  } catch (e) { console.warn('Event-Mission', e); }
  flying = false;
  if (!setup) return toast('Die Mission lädt nicht. Bitte Seite neu laden.');
  eventPick = null;
  questRun = { mission: ev.mission, setup, insts, event: ev, home: null, beam: null };
  show('screen-quest');
  const loadouts = insts.map(i => loadoutFor(save, i.id));
  const fighters = insts.map((i, k) => ({ ...makeFighter(RUETHER_BY_ID[i.id], i), loadout: loadouts[k] }));
  await questScreen.start({ mission: ev.mission, setup, team: insts, fighters, loadouts, rng: Math.random, festive: seasonNow().active, speedMult: questSpeedMult(save, Date.now()), locked: JAHR.sperren(save).quest });
}
// Ergebnis verbuchen: Tür über finishDoor (einmalige Belohnung, summary.cost abgezogen), große Mission über questResult (EVENT_SATS)
function endEvent(run, summary) {
  const ev = run.event;
  if (ev.kind === 'preview') return weltVerlassen(); // v21: Ibiza-Welt, gebucht wird dort
  // >>> ibiza:welt  Mission von einem Startpunkt der Welt: buchen (js/ibiza/kern.js missionEnde) und zurück an dieselbe Stelle
  if (ev.kind === 'ibiza') {
    const r = weltIbiza?.missionEnde(ev.id, summary);
    toast(r?.ok ? `${ev.start.name}: geschafft` : `${ev.start.name}: ${summary.text || 'nicht geschafft'}`, { icon: r?.ok ? 'star' : 'quest' });
    afterChange();
    // >>> ibiza:missionen  Warum: eine Mission in mehreren Abschnitten (Finale „Abreise“). start.weiter = nächster Startpunkt: gleich weiter
    // oder Pause; dann steht die Gruppe dort, wo es weitergeht (at am Startpunkt).
    const next = r?.ok && ev.start.weiter ? weltStarts?.get(ev.start.weiter) : null;
    if (next) return popup({ title: ev.start.name, html: `<p>${esc(summary.text || 'Geschafft.')}</p><p>Weiter geht es mit: <b>${esc(next.name)}</b></p>`, buttons: [{ label: 'Pause' }, { label: 'Weiter', primary: true }] })
      .then(i => (i === 1 ? ibizaMission(next) : ibizaAn(next.at ? { karte: next.karte || W.haupt, x: next.at[0], y: next.at[1] } : save[W.stand]?.ort)));
    // <<<
    return ibizaAn(save[W.stand]?.ort);
  }
  // <<<
  if (ev.kind === 'jahr') { // Jahr 2027: Mission eines Monats. Buchung, Kapitel- und Abschlussbelohnung in js/jahr/kern.js finishMission
    const r = JAHR.finishMission(save, ev.id, summary);
    if (r?.reward) gainXp(r.reward.xp);
    if (r?.first) online.postEvent('quest', `hat „${ev.mission.name}“ geschafft!`);
    for (const g of r?.gained || []) { toast(`${g.title}${g.lines.length ? `: ${g.lines.join(', ')}` : ''}`, { icon: 'star', kind: 'achievement' }); if (g.final) online.postEvent('achievement', `hat „${r.ev.title || r.m.name}“ komplett geschafft!`); }
    afterChange();
    questResultScreen.show({ mission: ev.mission, setup: summary.setup || run.setup, summary, reward: r?.reward, team: run.insts, event: { grand: true, back: 'Zurück', rows: (r?.gained || []).map(g => [g.title, g.lines.join(', ') || 'geschafft']) } });
    return show('screen-questresult');
  }
  if (ev.kind === 'door') {
    const res = finishDoor(save, ev.day, summary, seasonNow());
    if (res.reward) {
      run.doneDay = ev.day; // die Kugel fliegt beim Zurückkommen an den Baum
      gainXp(res.reward.xp);
      if (res.reward.grand) online.postEvent('achievement', 'hat alle 24 Türen im Adventskalender geschafft!');
      else online.postEvent('quest', `hat Tür ${ev.day} im Adventskalender geschafft!`); // v20: mehr Leben im Feed, je Tür einmal
    }
    afterChange();
    questResultScreen.show({ mission: ev.mission, setup: run.setup, summary, team: run.insts, event: { door: ev.door, res, done: doorsDone(save) } });
  } else {
    const reward = questResult(save, ev.id, summary.result, summary.score, summary.alarmFree, { kieser: summary.kieser, fine: summary.fine, cost: summary.cost });
    if (reward) gainXp(reward.xp);
    if (reward?.firstDone) online.postEvent('quest', `hat „${ev.mission.name}“ geschafft!`);
    const won = ['success', 'halb', 'half'].includes(summary.result);
    // v19: To the Moon schaltet beim ersten Erfolg den Böller für alle Rüther frei; Stefans Gutschein zahlt beim Kieser-Ansturm drauf
    if (won && ev.id === KR_FINALE.id && krMeet(save, Date.now())) online.postEvent('quest', 'hat sich tatsächlich mit Krämers getroffen!'); // Termin mit Krämers: das Treffen zählt
    if (won && ev.id === 'moon') moonShow();
    if (won && ev.id === 'moon' && NY.unlockBoeller(save)) toast('Böller freigeschaltet: jeder Rüther hat ihn jetzt auf Stufe 1. Ausrüsten in der Sammlung.', { icon: 'star', kind: 'achievement' });
    if (won && ev.id === 'kieser-neujahr' && hasKieserVoucher(save)) { save.sats += NY.VOUCHER_SATS; toast(`Stefans Gutschein eingelöst: +${fmt(NY.VOUCHER_SATS)} Sats. Der Bulletproof Coffee geht aufs Haus.`, { kind: 'sats' }); }
    afterChange();
    questResultScreen.show({ mission: ev.mission, setup: summary.setup || run.setup, summary, reward, team: run.insts, event: { grand: true, ...(ev.kind === 'kraemer' && { back: 'Zu Krämers' }) } });
  }
  show('screen-questresult');
}

// Look aus der Event-Uhr: body[data-look] und body.xmas (css/xmas.css), Sprüche, Glöckchen, Fußspuren, Kalender-Banner, Moshes Anzeige,
// Schnee. Läuft beim Start, stündlich, beim Zurückkehren in die App und nach jedem Speichern (updateHud: Banner-Text).
const snow = createSnow($('#snow'));
const SNOW_OFF = ['screen-battle', 'screen-quest', 'screen-duel', 'screen-onboarding']; // dort kein Schnee über dem Spiel
function snowSync() { document.body.classList.toggle('no-snow', !!save.settings.snowOff); snow.set({ on: seasonNow().active && !save.settings.snowOff, paused: SNOW_OFF.includes(current) }); }
const adSub = $('#ad .ad-text .sub'), adSubText = adSub.textContent;
function applyLook() {
  const s = seasonNow();
  document.body.dataset.look = s.look;
  document.body.classList.toggle('xmas', s.active);
  setFestiveLines(s.active); sfx.setFestive(s.active); map.setSnow(s.active);
  // v19: ab dem 25.12. heißt der Einstieg nach der Phase (Weihnachten, Silvester, Neujahr)
  const d = eventNow(), ph = NY.eventPhase(d), secs = ph.id === 'advent' ? [] : phaseSections(s, d).filter(c => !c.disabled);
  const head = ph.id === 'advent' ? null : { title: `${ph.title} · Kalender ${doorsDone(save)} von 24`, line: NY.msToMidnight(d) ? countdownLine(d) : secs[0] ? `${secs[0].title}${secs.length > 1 ? ` und ${secs.length - 1} mehr` : ''}` : 'Missionen und verpasste Türen nachspielen.' };
  const teaser = s.active && save.profile ? teaserHtml(save, s, candles(d), head) : '';
  nyRender(s, d);
  { const news = jahr.applyLook(); if (news.join('|') !== jahrNews.join('|')) { jahrNews = news; ticker.refresh(); } } // Jahr 2027: body[data-jahr], Sprüche, Banner und Ticker der laufenden Monate
  snow.set({ confetti: s.look === 'silvester' }); // Konfetti statt Schneefall
  for (const b of [$('#advent-banner'), $('.x-advent-entry')]) { b.classList.toggle('hidden', !teaser); if (b.innerHTML !== teaser) b.innerHTML = teaser; }
  adSub.textContent = EXT.adText() || (s.look === 'advent' ? AD_XMAS : adSubText); // „bis Heiligabend“ nur bis zum 23.; Jahr 2027: Moshes Geburtstagsanzeige
  snowSync();
}
$('#advent-banner').addEventListener('click', () => { sfx.play('click'); showAdvent(); });
for (const b of [$('#advent-banner'), $('.x-advent-entry')]) b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') applyLook(); });

// ---------- v19: Silvester und Neujahr (Spec v18/v19 §5.4–§5.9, §7.3; Rechnen in js/silvester.js, Szenen in js/silvester-ui.js) ----------
// Abschnitte der Phase oben im Event-Screen (Wrapped, Bleigießen, Vorsätze, Crash); die Missionen hängen über GRAND dran.
function phaseSections(s, d) {
  const out = [], year = d.getFullYear();
  if (s.wrapped) out.push({ id: 'wrapped', title: `Rüther Wrapped ${year}`, text: 'Dein Jahr in Zahlen. Zum Durchtippen und Teilen.', go: 'Ansehen', face: NY.favourite(save)?.id, done: save.event?.ny?.wrapped === year });
  if (s.blei) { const done = NY.bleiDone(save, d); out.push({ id: 'blei', title: 'Bleigießen', text: done ? `Heute schon gegossen: ${NY.BLEI_PCT} % mehr auf jede Sats-Belohnung. Morgen wieder.` : 'Einmal am Tag: Löffel über die Kerze halten, dann ins Wasser kippen.', go: done ? 'Erledigt' : 'Gießen', disabled: done, done }); }
  if (NY.vowsToHear(save, d)) out.push({ id: 'vows', title: 'Neujahrsvorsätze', text: 'Alle fünf verkünden, was sie sich vorgenommen haben.', go: 'Anhören', face: 'hildegard' });
  const v = NY.vowState(save, d);
  if (v) out.push({ id: 'vow', title: `${RUETHER_BY_ID[v.vow.id].name}: „${v.vow.vow}“`, text: `${v.vow.quest.text} (${v.progress}/${v.goal})`, go: v.claimed ? 'Erledigt' : v.done ? 'Einlösen' : 'Läuft', disabled: !v.done || v.claimed, done: v.claimed, face: v.vow.id });
  if (s.crash) out.push({ id: 'shop', title: 'Crash: alles zum halben Preis', text: 'Heute kosten Shop-Artikel und die Haunebu-Beschwörung die Hälfte. Christian kauft den Dip.', go: 'Zum Shop', face: 'christian' });
  return out;
}
let rallyChip = ''; // HTML des Kurs-Chips, den der Ticker mitzeichnet
let nyBusy = false; // eine Szene zur Zeit (Wrapped, Blei, Vorsätze, Crash, Baum, Finale)
async function nyScene(fn) { if (nyBusy) return; nyBusy = true; try { await fn(); } catch (e) { console.warn('Silvester', e); } finally { nyBusy = false; } }
function onSection(id) {
  sfx.play('click');
  const d = eventNow(), again = () => { if (current === 'screen-advent') showAdvent(); };
  if (id === 'shop') return show('screen-shop');
  if (id === 'wrapped') return nyScene(async () => { await openWrapped(document.body, NY.wrappedCards(save), { year: d.getFullYear(), toast }); NY.ny(save).wrapped = d.getFullYear(); persist(); again(); });
  if (id === 'blei') return nyScene(async () => { await openBlei(document.body, { cast: () => { const b = NY.castBlei(save, eventNow(), seasonNow()); if (b) persist(); return b; } }); again(); });
  if (id === 'vows') return nyScene(async () => {
    await playScene(document.body, { title: `Vorsätze für ${d.getFullYear()}`, cls: 'vows', steps: NY.VOWS.map(v => ({ face: v.id, text: v.vow })), done: 'Na dann' });
    const r = NY.hearVows(save, d);
    if (r) { toast(`Alle Vorsätze angehört: +${fmt(r.sats)} Sats. Ab morgen scheitert jeden Tag einer.`, { kind: 'sats' }); afterChange(); }
    again();
  });
  if (id === 'vow') return nyScene(async () => {
    const r = NY.claimVow(save, d);
    if (!r) return;
    gainXp(r.xp); afterChange();
    const name = RUETHER_BY_ID[r.vow.id].name; // wörtliche Rede spricht er selbst, der Rest ist Erzähler
    await playScene(document.body, { title: `${name}s Vorsatz`, cls: 'vowfail', steps: [{ face: r.vow.id, text: r.vow.vow }, ...r.vow.fail.map(t => ({ face: t.startsWith('„') ? r.vow.id : null, text: t }))], done: 'War ja klar' });
    toast(`Vorsatz gescheitert, Quest geschafft: +${fmt(r.sats)} Sats, +${r.xp} XP`, { icon: 'quest', kind: 'sats' });
    again(); showLevelUps();
  });
}
// Vorsatz-Quest im Quests-Tab und Wrapped-Banner auf der Karte (applyLook zeichnet beides nach jedem Speichern neu)
const vowEl = $('.ny-vow');
vowEl.addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b && !b.disabled) onSection(b.dataset.id); });
function nyRender(s, d) {
  const cards = save.profile ? phaseSections(s, d).filter(c => c.id === 'vows' || c.id === 'vow') : [];
  const html = cards.map(c => `<div class="quest-card ny-vowcard${c.done ? ' claimed' : c.disabled ? '' : ' done'}"><img class="ny-vowface" src="sprites/${c.face}.png" alt="">`
    + `<div class="q-text">${esc(c.title)}</div><div class="q-prog">${esc(c.text)}</div>`
    + `<div class="q-reward">${fmt(c.id === 'vow' ? NY.VOW_SATS : NY.HEAR_SATS)}${ico('coin', 'ico-in')}${c.id === 'vow' ? `· ${NY.VOW_XP} XP` : ''}</div>`
    + `<button class="claim${c.disabled ? '' : ' primary'}" data-id="${c.id}" ${c.disabled ? 'disabled' : ''}>${esc(c.go)}</button></div>`).join('');
  vowEl.classList.toggle('hidden', !html);
  if (vowEl.innerHTML !== html) vowEl.innerHTML = html;
  // Kurs-Chip in der zweiten Kopfzeile neben Kurs und Christian-Effekt (ticker.js getChip): steigende Kerze mit dem Aufschlag, am 2.1. die rote
  const pct = NY.bonusPct(save, d, s), chip = s.crash ? '<span class="ny-rally crash" title="Crash: Shop zum halben Preis"><i class="ny-candle down"></i>Crash · Shop −50 %</span>'
    : pct ? `<span class="ny-rally" title="Santa Rally: mehr auf jede Sats-Belohnung"><i class="ny-candle"></i>+${pct} %</span>` : '';
  if (chip !== rallyChip) { rallyChip = chip; ticker.refresh(); }
}
// Santa Rally (und Blei-Bonus): der Aufschlag kommt in persist() auf den Zuwachs zwischen zwei Speicherungen; hier nur die Meldung, gesammelt
let rallySum = 0, rallyT = 0;
function rallyToast(extra) {
  rallySum += extra; clearTimeout(rallyT);
  rallyT = setTimeout(() => { toast(`${seasonNow().rallyPct ? 'Santa Rally' : 'Blei-Bonus'}: +${fmt(rallySum)} Sats`, { kind: 'sats' }); rallySum = 0; }, 900);
}

// Feuerwerk (js/fireworks.js, anderer Strang): erst laden, wenn es gebraucht wird; fehlt es, läuft alles andere weiter.
// 23 bis 3 Uhr (season().fireworks) über Karte und Menüs; in Kampf, Quest, Duell und Fang pausiert es. Tipp auf die Karte = Rakete,
// gedrückt halten = Batterie. Jeder Knall: Ton, Haptik und ein kurzer Lichtschein in seiner Farbe.
const FW_OFF = ['screen-battle', 'screen-quest', 'screen-duel', 'screen-catch', 'screen-onboarding'];
let fw = null, fwTried = null, fwOn = false, fwForce = false, fwKey = '', bangAt = 0, whistleAt = 0, crackleAt = 0;
// Jahr 2027: Feuerwerk im Fenster eines Monats (welt.js feuerwerk → { farben: [Palette 0–8] }), z. B. grün-lila am 31.10.
const fwColors = () => { const f = JAHR.feuerwerk(); return f?.farben.length ? f.farben : null; };
const fwPick = c => (c ? { color: c[Math.floor(Math.random() * c.length)], color2: c[Math.floor(Math.random() * c.length)] } : undefined);
const nyFlashEl = $('#ny-flash');
function nyFlash(color = '#FFF') {
  nyFlashEl.style.background = color;
  nyFlashEl.classList.remove('on'); void nyFlashEl.offsetWidth; nyFlashEl.classList.add('on');
}
const fwOpts = {
  quality: 'auto', faces: RUETHERS.map(r => `sprites/${r.id}.png`),
  onBang({ color = '#FFF', power = 0.6 } = {}) { const t = performance.now(); if (t - bangAt < 90) return; bangAt = t; nyFlash(color); sfx.bang(power); haptic(power > 0.7 ? [30, 20, 40] : 20); },
  onWhistle() { const t = performance.now(); if (t - whistleAt < 200) return; whistleAt = t; sfx.play('pfeifen'); },
  onCrackle() { const t = performance.now(); if (t - crackleAt < 300) return; crackleAt = t; sfx.play('knistern'); },
};
const fireworks = () => (fwTried ||= import('./fireworks.js').then(m => (fw = m.createFireworks($('#fireworks'), fwOpts))).catch(e => { console.warn('Feuerwerk', e); return null; }));
async function fwSync(s) {
  const jf = JAHR.feuerwerk(), colors = jf?.farben.length ? jf.farben : null, key = colors ? colors.join() : '';
  const want = (s.fireworks || fwForce || !!jf) && !!save.profile;
  if (want && !fw) await fireworks();
  if (!fw) return;
  if (want !== fwOn || (want && key !== fwKey)) { fwOn = want; fwKey = key; $('#fireworks').classList.toggle('hidden', !want); document.body.classList.toggle('ny-night', want); if (want) { fw.resize?.(); fw.start({ auto: true, colors }); } else fw.stop(); } // ny-night: Karte abdunkeln
  // Pausiert bleibt das letzte Bild auf der Fläche stehen: Eine Rakete hing dann eingefroren über Kampf, Fang und Mission (am 31.10. mit
  // Dauerfeuerwerk in jedem Finale). Solange pausiert ist, ist die Fläche deshalb unsichtbar.
  const off = fwOn && (FW_OFF.includes(current) || document.hidden);
  if (fwOn) fw.pause(off);
  $('#fireworks').style.visibility = off ? 'hidden' : '';
}
{ // eigene Raketen: kurzer Tipp auf die Karte (nicht auf Marker), Halten ab 550 ms = Batterie; Ziehen (Karte schieben) zählt nicht
  let down = null;
  const mapEl = $('#map'), drop = () => { if (down) clearTimeout(down.hold); down = null; };
  mapEl.addEventListener('pointerdown', e => {
    if (!fwOn || e.target.closest('.leaflet-marker-icon, button')) return;
    const p = down = { x: e.clientX, y: e.clientY, t: performance.now(), hold: setTimeout(() => { if (down === p) { p.fired = true; fw.battery(p.x, p.y); haptic(40); } }, 550) };
  });
  mapEl.addEventListener('pointermove', e => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) drop(); });
  mapEl.addEventListener('pointerup', () => { if (down && !down.fired && fwOn) fw.launch(down.x, down.y, fwPick(fwColors())); drop(); });
  mapEl.addEventListener('pointercancel', drop);
}
// v21 To the Moon geschafft: grün-lila Raketen über dem Ergebnis (auch außerhalb der Feuerwerkszeit, danach wieder aus)
// Jahr 2027: dieselbe Show als Haken für die Monate (api.fx.feuerwerk({ farben: [Palette 0–8], n })), Farben abwechselnd
const moonShow = () => fwShow({ farben: [6, 4], n: 9 });
async function fwShow({ farben = [6, 4], n = 9 } = {}) {
  const f = await fireworks(), c = $('#fireworks'), F = (Array.isArray(farben) ? farben : []).filter(x => Number.isInteger(x) && x >= 0 && x <= 8);
  if (!f) return;
  if (!F.length) F.push(6, 4);
  const was = fwOn, N = Math.min(40, Math.max(1, n | 0));
  if (!was) { c.classList.remove('hidden'); f.resize?.(); f.start({ auto: false }); }
  f.pause(false);
  for (let k = 0; k < N; k++) setTimeout(() => f.launch(innerWidth * (0.2 + 0.6 * Math.random()), innerHeight * (0.12 + 0.25 * Math.random()), { type: ['kugel', 'ring', 'palme', 'doppel'][k % 4], color: F[(k + 1) % F.length], color2: F[k % F.length] }), 400 + k * 420);
  if (!was) setTimeout(() => { if (!fwOn) { f.stop(); c.classList.add('hidden'); } }, 4200 + N * 420);
}
// Mitternacht: Finale über den ganzen Bildschirm, Erfolg, Feed-Eintrag. Ohne Feuerwerks-Modul steht die Jahreszahl als Szene da.
async function runMidnight(d, test = false) {
  const year = NY.partyYear(d);
  if (!test) { // v21: Debug „Mitternacht jetzt“ zeigt nur die Show, ohne Merker, Erfolg und Feed
    NY.markMidnight(save, d);
    afterChange();
    online.postEvent('achievement', 'ist reingerutscht!');
  }
  toast(`Frohes neues Jahr ${year}!`, { icon: 'star', kind: 'achievement' });
  const f = await fireworks();
  if (f) {
    if (!fwOn) { fwOn = true; $('#fireworks').classList.remove('hidden'); document.body.classList.add('ny-night'); f.resize?.(); f.start({ auto: true }); }
    const sky = Object.assign(document.createElement('div'), { className: 'ny-sky' }); // Nachthimmel und Dächer hinter dem Finale
    document.body.appendChild(sky);
    f.pause(false);
    try { await f.finale({ year }); } finally { sky.remove(); }
  }
  else { sfx.bang(1); nyFlash('#F2C94C'); await playScene(document.body, { title: String(year), cls: 'year', steps: [{ face: 'hildegard', text: 'Frohes Neues! Und jetzt alle ins Bett.' }, { face: 'christian', text: `${year} wird mein Jahr. Plus 70 Prozent.` }], done: 'Prost' }); }
}
const countdownLine = d => `Noch ${nyHms(NY.msToMidnight(d))} bis ${NY.partyYear(d)}`;
// Jede Sekunde (updateBanners): Countdown, Feuerwerk an/aus, und was auf der Karte fällig ist, eins nach dem anderen
function nyTick() {
  if (!save.profile) return;
  const d = eventNow(), s = seasonNow(), ms = NY.msToMidnight(d), cd = ms && $('#advent-banner .x-teaser-text span');
  if (cd) cd.textContent = countdownLine(d); // der Countdown läuft als Zeile im Event-Banner, kein eigener Balken
  fwSync(s);
  if (!s.active || nyBusy || flying || FW_OFF.includes(current) || !$('#popup').classList.contains('hidden')) return;
  if (NY.midnightDue(save, d)) return nyScene(() => runMidnight(d)); // auf jedem ruhigen Screen, nicht nur auf der Karte
  if (current !== 'screen-map' || busy() || $('.flight')) return;
  const lb = NY.loginBonus(save, d, s);
  if (lb) {
    sfx.play('levelup'); haptic([40, 60, 80]); afterChange(); refreshSpawns();
    return popup({ title: `Silvester-Bonus ${lb.year}`, icon: 'star', html: `<div class="ny-bonus"><div class="frame r-selten x-party"><img src="sprites/${lb.id}.png" alt=""></div><p>${esc(RUETHER_BY_ID[lb.id].name)} kommt mit Partyhut vorbei und bleibt.</p><p class="big">+${fmt(lb.sats)}${ico('coin', 'ico-in')}</p></div>` });
  }
  if (NY.crashDue(save, d, s)) return nyScene(async () => {
    NY.markCrash(save, d); persist(); sfx.play('lose');
    await playScene(document.body, { title: 'Crash!', cls: 'crash', steps: [{ face: null, text: 'Die Santa Rally ist vorbei. Der Kurs fällt durch den Boden.' }, { face: 'christian', text: 'Ruhig bleiben. Ich kaufe den Dip.' }, { face: 'ramona', text: 'Alles zum halben Preis? Ich hol die Kundenkarte.' }], done: 'Zum Shop' });
    show('screen-shop');
  });
  if (NY.treeOutDue(save, d)) return nyScene(async () => {
    NY.markTreeOut(save, d); persist();
    await playScene(document.body, { title: 'Heilige Drei Könige', cls: 'treeout', steps: [{ face: 'hildegard', text: 'Der Baum nadelt. Der kommt jetzt raus.' }, { face: 'micha', text: 'Die Kugeln kommen in die dritte Kiste von links.' }, { face: null, text: 'Der Baum fliegt aus dem Fenster. Böller, Mützen und Partyhüte bleiben. Bis nächstes Jahr.' }], done: 'Tschüss, Baum' });
  });
  const h = NY.claimHour(save, d);
  if (h) {
    nyFlash('#FFF'); sfx.play('bells'); haptic([20, 40, 20]);
    btcRain($('.map-wrap'), { n: 12, ms: 1800 });
    toast(`Frohes Neues in ${h.place}! +${fmt(h.sats)} Sats${h.offset === -5 ? ' Viktor steht vor der Börse.' : ''}`, { icon: 'star', kind: 'sats' });
    if (fwOn) for (let i = 0; i < 3; i++) setTimeout(() => fw?.launch(innerWidth * (0.25 + 0.25 * i), innerHeight * 0.35), i * 350);
    persist();
  }
}

// ---------- v11: Zusammen spielen (Spec Mehrspieler §2–§6) ----------
// Lobby (js/lobby.js) → Duell (js/duel-ui.js), Koop-Quest oder Quest-Rennen (js/quest/view.js). Kein questRun, kein Flug.
// together = { mode, role, link, mission, setup, seed, teams, names, partner, booked } solange ein Modus läuft (bis zurück in der Lobby).
// Belohnungen werden sofort beim Entscheid verbucht und gespeichert (onResult bzw. onEnd), wie bei Arena und Quest.
let together = null;
const lobby = createLobby({
  el: $('#screen-lobby'),
  getSave: () => save,
  persist,
  onExit() { together = null; if (lobbyAusWelt) { lobbyAusWelt = false; return ibizaAn(save[W.stand]?.ort); } show('screen-profile'); }, // ibiza:missionen: aus der Welt geöffnet, zurück in die Welt
  onStart: startTogether,
  ladeMission: () => (JAHR.weltZiel() ? (ibizaLaedt || weltWahl(weltArtVon(JAHR.weltZiel())), ibizaBereit().then(() => true, () => false)) : Promise.resolve(!!weltIbiza)), // jahr:m08-ibiza: Der Gast kennt das Rennen der Welt erst, wenn sie geladen ist
  onRace(r) { // Rennen: Gegner-Chip im Quest-Screen, Live-Stand auf dem Ergebnis-Screen
    if (together?.mode !== 'race') return;
    if (current === 'screen-quest' && !together.booked) questScreen?.setRival(r.rival);
    if (current === 'screen-questresult' && !r.done) questResultScreen.setRace(r); // entschieden: die Endanzeige setzt bookRace (mit Bonus)
  },
  onRaceDone: bookRace,
});
const duelScreen = createDuelScreen({
  el: $('#screen-duel'),
  onEvent: fightEvent,
  onResult(o) { // genau einmal: duelReward kennt Aufgeben, Abbruch und MIN_REWARD_MS
    const r = duelReward(o);
    save.sats += r.sats;
    if (r.xp) gainXp(r.xp);
    afterChange();
  },
  onEnd() { together = null; show('screen-lobby'); lobby.back(); showLevelUps(); },
});
// Kämpfer aus Picks (die Lobby hat sie gesäubert, duelFighters rechnet die Werte neu): Quest-Modi mit Loadout, Koop mit owner.
// v13: ein Pick mit id 'moshe' (cleanPicks lässt ihn nur im Quest-Modus durch) wird makeFighter(QUEST_UNITS.moshe, pick); duelFighters verwirft ihn
const questFighters = (picks, owner) => picks.map(p => {
  const f = p.id === 'moshe' ? makeFighter(QUEST_UNITS.moshe, p) : duelFighters([p])[0];
  return f && { ...f, loadout: p.loadout, ...(owner && { owner }) };
}).filter(Boolean);
async function startTogether(g) {
  const t = together = { ...g, booked: false };
  if (g.mode === 'duel') {
    show('screen-duel');
    return duelScreen.start({ link: g.link, role: g.role, teams: g.teams, names: g.names });
  }
  let qs;
  try { qs = await questScreenReady(); } catch (e) { console.warn('Quest-Modus', e); together = null; toast('Der Quest-Modus lädt nicht. Bitte Seite neu laden.'); return lobby.back(); }
  if (together !== t) return; // inzwischen abgebrochen
  const coop = g.mode === 'coop';
  // Koop: erst die Picks des Hosts, dann die des Gasts (gleiche Reihenfolge auf beiden Geräten); Rennen: nur das eigene Team
  const fighters = coop ? [...questFighters(g.teams.host, 'host'), ...questFighters(g.teams.guest, 'guest')] : questFighters(g.teams[g.role]);
  show('screen-quest');
  await qs.start({ mission: g.mission, setup: g.setup, fighters, rng: seededRng(g.seed), tutorial: false, festive: seasonNow().active, speedMult: 1, ...(coop && { coop: { link: g.link, role: g.role, partner: g.partner } }) });
  if (!coop && together === t && !t.booked) qs.setRival({ ...g.partner, done: 0, total: 0, over: false }); // start() räumt den Chip ab
}
// Ende von Koop oder Rennen: eigene Zusammenfassung verbuchen (Koop: die des Hosts, Score und Strafe gemeinsam), Ergebnis zeigen
function endTogetherQuest(summary) {
  const t = together;
  if (t.booked) return;
  t.booked = true;
  // >>> jahr:m05-mai-a  Warum: Eine Monats-Mission im Quest-Rennen (Bollerwagen-Rennen, Notausgang in js/lobby.js) bucht wie im
  // Event-Screen über finishMission: einmalige Belohnung, Kapitel und Abschluss. null = keine Monats-Mission, dann wie bisher.
  const jr = JAHR.finishMission(save, t.mission.id, summary);
  for (const g of jr?.gained || []) toast(`${g.title}${g.lines.length ? `: ${g.lines.join(', ')}` : ''}`, { icon: 'star', kind: 'achievement' });
  // <<<
  if (!jr) weltBuchung(t.mission.id, summary); // ibiza:missionen: Rennen einer Mission der Ibiza-Welt bucht dort (questResult kennt sie nicht und liefert null)
  const reward = jr ? jr.reward : questResult(save, t.mission.id, summary.result, summary.score, summary.alarmFree, { kieser: summary.kieser, videos: summary.videos, fine: summary.fine, cost: summary.cost });
  if (reward) gainXp(reward.xp);
  afterChange();
  const race = t.mode === 'race' ? { rival: { ...t.partner, done: 0, total: 0 }, mine: { score: summary.score } } : null;
  questResultScreen.show({ mission: t.mission, setup: summary.setup || t.setup, summary, reward, team: summary.team || [], together: { mode: t.mode, me: t.names[t.role], partner: t.partner, race } });
  show('screen-questresult');
  if (race) lobby.raceEnd({ result: summary.result, score: summary.score, timeMs: summary.timeMs });
}
// Rennen entschieden (beide rend da) oder ohne Wertung (Verbindung weg): Sieger bekommt den Bonus, sofort gespeichert
function bookRace(r) {
  const bonus = r.winner === 'me' ? { sats: RACE.WIN_SATS, xp: RACE.WIN_XP } : null;
  if (bonus) { save.sats += bonus.sats; gainXp(bonus.xp); afterChange(); sfx.play('win'); }
  if (current === 'screen-questresult' && together?.mode === 'race') questResultScreen.setRace({ ...r, done: true, bonus });
  else if (bonus) toast(`Rennen gewonnen: +${fmt(bonus.sats)} Sats, +${bonus.xp} XP`, { kind: 'sats' });
  else if (!r.his) toast('Rennen ohne Wertung (Verbindung weg).');
}

// ---------- Onboarding ----------
const onboarding = createOnboarding({
  el: $('#screen-onboarding'),
  avatars: RUETHERS,
  hasBackup: () => storage.hasBackup(),
  onRestore: chooseRestore,
  async onImport() {
    const v = await askText({ title: 'Spielstand einfügen', html: '<p class="sub">Den kopierten Spielstand (Profil → Spielstand kopieren) hier einfügen.</p><textarea class="import" rows="5" placeholder="{ … }"></textarea>', cls: 'import', ok: 'Übernehmen' });
    if (v) importSave(v);
  },
  onDone({ nickname, avatar }) {
    const first = !save.seen.onboarding && !save.box.length;
    save.profile = { nickname, avatar, token: uuid(), createdAt: Date.now() };
    if (first) {
      save.sats += CONST.STARTER_SATS;
      save.items.supercoin = (save.items.supercoin || 0) + CONST.STARTER_SUPERCOINS;
      toast(`Willkommen, ${nickname}! +${CONST.STARTER_SATS} Sats und eine Super-Münze.`, { icon: 'bag', kind: 'sats' });
    }
    save.seen.onboarding = true;
    persist();
    online.syncNow();
    show('screen-map'); // mit Tagescheck
    iosHint();
  },
});
// UUID v4; crypto.randomUUID fehlt außerhalb von https/localhost
function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
function iosHint() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !navigator.standalone;
  if (!ios || save.seen.iosHint) return;
  save.seen.iosHint = true; persist();
  popup({ title: 'Zum Startbildschirm', html: '<p>Teilen-Symbol in Safari antippen, dann „Zum Home-Bildschirm“. Dann läuft Rüther GO wie eine App.</p>' });
}

// ---------- Debug ----------
const debug = $('#debug');
let taps = 0, tapTimer = null;
$('#title').addEventListener('click', () => {
  taps += 1; clearTimeout(tapTimer); tapTimer = setTimeout(() => { taps = 0; }, 2000);
  if (taps >= 7) { taps = 0; debug.classList.remove('hidden'); }
});
if (new URLSearchParams(location.search).get('debug') === '1') debug.classList.remove('hidden');
// Debug-Beamen und „GPS wieder an" beenden einen laufenden Haunebu-Flug, damit sich nichts überlagert
const stopBeam = () => { if (save.beam) { endBeam(save); persist(); } };
debug.querySelectorAll('[data-beam]').forEach(b => b.addEventListener('click', () => {
  const a = ARENA_BY_ID[b.dataset.beam];
  stopBeam(); land(a); toast(`Gebeamt: ${a.name}`);
}));
$('#dbg-gps').addEventListener('click', () => { stopBeam(); gpsBack(); toast('GPS wieder an'); });
$('#dbg-haunebu').addEventListener('click', () => { save.haunebuUntil = Date.now() + CONST.HAUNEBU_USE_MS; afterChange(); toast('Haunebu für 10 Minuten'); });
// v18: Event-Uhr stellen (leer = echte Zeit); alles Saisonale zeichnet sich neu
function dbgClock(d) {
  setClock(d); if (save.profile && JAHR.kalenderSync(save)) persist(); applyLook(); renderStops(); show(current);
  toast(d ? `Event-Uhr: ${eventNow().toLocaleString('de-DE')}` : 'Event-Uhr: echte Zeit');
}
$('#dbg-date').addEventListener('change', e => dbgClock(e.target.value ? new Date(e.target.value) : null));
$('#dbg-date-off').addEventListener('click', () => { $('#dbg-date').value = ''; dbgClock(null); });
// v19: Feuerwerk von Hand an/aus, Finale sofort
$('#dbg-fw').addEventListener('click', e => { fwForce = !fwForce; e.target.textContent = `Feuerwerk: ${fwForce ? 'an' : 'aus'}`; fwSync(seasonNow()).then(() => { if (fwForce && !fw) toast('Das Feuerwerk lädt nicht (js/fireworks.js fehlt?).'); }); });
$('#dbg-midnight').addEventListener('click', () => { debug.classList.add('hidden'); nyScene(() => runMidnight(eventNow(), true)); });
$('#dbg-doors').addEventListener('click', () => { const s = seasonNow(); let n = 0; for (let d = 1; d <= s.doorMax; d++) if (completeDoor(save, d, s)) n++; afterChange(); show(current); toast(`${n} Türen geschafft`); });
$('#dbg-ad').addEventListener('click', () => { save.ad = openWindow(Date.now()); adCollapsed = false; persist(); toast('Anzeige jetzt'); });
$('#dbg-master').addEventListener('click', () => {
  for (const a of ARENAS) { save.arenaMastered[a.id] = true; save.arenaLevels[a.id] = CONST.ARENA_LEVELS; }
  afterChange(); toast('Alle Arenen gemeistert');
});
// v9 §8: Quest starten mit Auswahl Mission, Karte (Layout) und Spiegelung, sonst gewürfelt; mit aktuellem Team (solo: der Rüther
// der Mission), Haunebu notfalls geschenkt. „Stefan ruft": Camping starten und sofort die Kieser-Cutscene auslösen.
const dbgMission = $('#dbg-mission'), dbgLayout = $('#dbg-layout'), dbgMirror = $('#dbg-mirror');
dbgMission.innerHTML = MISSIONS.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('');
const dbgLayouts = () => { dbgLayout.innerHTML = '<option value="">Karte: Zufall</option>' + MISSION_BY_ID[dbgMission.value].layouts.map(l => `<option value="${l.id}">${esc(l.name)}</option>`).join(''); };
dbgMission.addEventListener('change', dbgLayouts);
dbgLayouts();
function dbgQuest(id, kieser = false) {
  const m = MISSION_BY_ID[id], uids = teamInstances().map(i => i.uid);
  if (!m.solo && mosheUnlocked(save) && uids.length < CONST.TEAM_SIZE) uids.push('moshe'); // v13: Moshe fliegt mit, wenn ein Platz frei ist
  if (!m.solo && !uids.length) return toast('Stell erst ein Team auf.');
  if (m.solo && !soloInst(m.solo)) return toast(`Fang erst ${RUETHER_BY_ID[m.solo].name}.`);
  if (!haunebuActive(save, Date.now())) save.haunebuUntil = Date.now() + CONST.HAUNEBU_USE_MS;
  const setup = pickSetup(m, Math.random), l = m.layouts.find(x => x.id === dbgLayout.value);
  if (l && l.id !== setup.layoutId) Object.assign(setup, { layoutId: l.id, variantId: l.variants[Math.floor(Math.random() * l.variants.length)].id });
  if (dbgMirror.value) setup.mirror = dbgMirror.value === '1';
  launchQuest(m.id, uids, { setup, kieser });
}
$('#dbg-quest').addEventListener('click', () => dbgQuest(dbgMission.value));
$('#dbg-bernd').addEventListener('click', () => dbgQuest('camping', true));
$('#dbg-moshe')?.addEventListener('click', () => dbgQuest('rabino', true));
// v21/v22: Ibiza-Vorschau (August-Update): freie Erkundung der gebackenen Resort-Karte (tools/ibiza/) mit dem Team, ohne Gegner, Zeit und Belohnung.
// Türen (legend.enter) wechseln mit Ladebildschirm in die Innenkarte und zurück an dieselbe Tür (ibizaPortal)
let ibiza = null; // { outside, inside (Innenkarten und Zusatzkarten), room: Kennung der Karte | null = draußen, back: { karte, x, y } (dorthin führt enter: 'back') }
// Zwei Füllungen derselben Laufzeit (js/ibiza/*.js): Ibiza (js/ibiza/index.js) und die zweite Welt (js/park/index.js), nie beide in einer Sitzung:
// Beide hängen das Grundpaket ein, das zweite Laden wirft (js/ibiza/kern.js installPaket). weltArt = die gewählte Füllung ('ibiza' | 'park'),
// gewählt vor jedem Laden: beim Hinfliegen aus dem Charter-Ziel, in den Debug-Knöpfen, für den Gast der Lobby (ladeMission) aus dem laufenden Monat
// (docs/park/rahmen-entwurf.md, Punkt 3). Nach einem Fehlschlag gilt die alte Wahl nicht weiter: Der Nächste wählt neu.
// W = was die geladene Füllung über sich sagt (ihr Export WELT; Ibiza sagt nichts, dann gilt das Heutige): stand = Schlüssel im Spielstand,
// haupt = Kennung der Hauptkarte, worte = feste Wörter. vorab = Wörter des Einstiegs: Sie gelten schon vor dem Laden und gehen vor.
let weltArt = null, W = { stand: 'ibiza', haupt: 'out' }, vorab = {};
const weltArtVon = z => (z?.welt === 'park' ? 'park' : 'ibiza'); // Charter-Ziel (js/jahr/kern.js charterZiele: welt) → Füllung
// Füllung wählen. false = in dieser Sitzung ist schon die andere geladen (oder lädt gerade): Dann hilft nur Neuladen
function weltWahl(art, worte = {}) {
  if (ibizaLaedt && weltArt !== art) { toast('Bitte erst die Seite neu laden: In dieser Sitzung ist schon eine andere Welt geladen.', { icon: 'lock' }); return false; }
  weltArt = art; vorab = worte;
  return true;
}
// Fester Text: Ibiza behält seinen. In der zweiten Welt gilt das Wort des Einstiegs (vorab: das Charter-Ziel nennt Ort und Flug), sonst das der
// Füllung (WELT.worte), sonst das neutrale. Der Debug-Einstieg gibt nur eine leere Ortszeile mit: Seine Ladetafeln nennen die Welt nie.
const wort = (k, ibizaText, neutral = '') => (weltArt === 'park' ? vorab[k] ?? W.worte?.[k] ?? neutral : ibizaText);
// Türziel an eine Stelle: 'out:x,y' (Hauptkarte des Resorts), in der zweiten Welt '<karte>:x,y'. → [ganz, karte, x, y] | null (Karte unbekannt)
const ZIEL = /^([\w-]+):(\d+),(\d+)$/;
const zielAn = t => { const z = ZIEL.exec(t); return z && (z[1] === W.haupt || ibiza.inside[z[1]]) ? z : null; };
const raumVon = karte => (karte !== W.haupt && ibiza.inside[karte] ? karte : null); // Kennung der Karte → room (null = die Hauptkarte)
async function startIbiza(mission, { intro = true } = {}) {
  const insts = questRun?.insts || teamInstances().slice(0, CONST.TEAM_SIZE);
  const setup = pickSetup(mission, Math.random);
  questRun = { mission, setup, insts, event: { kind: 'preview', id: mission.id, mission }, home: null, beam: null };
  show('screen-quest');
  const loadouts = insts.map(i => loadoutFor(save, i.id));
  await questScreen.start({ mission, setup, team: insts, fighters: insts.map((i, k) => ({ ...makeFighter(RUETHER_BY_ID[i.id], i), loadout: loadouts[k] })), loadouts, rng: Math.random, festive: false, intro });
}
// Außenkarte mit Fußmatte (Start) direkt vor der Tür, durch die man herauskommt. tuer: false = dort ist keine Tür (aufgetaucht, aus dem Bus gestiegen,
// aufgewacht): Die Gruppe steht an der Stelle, eine Matte liegt da nicht (ohneMatte, js/quest/view.js)
function outsideAt(m, x, y, tuer = true) {
  const rows = m.layouts[0].map.map(r => r.replace(/P/g, ','));
  const ok = (a, b) => rows[b] && ',._:=+'.includes(rows[b][a]);
  // Schritte von der Tür aus: Ein freier Platz hinter der nächsten Wand oder weiter als zwei Schritte gehört nicht mehr zu ihr. Liegt die Tür an gar keinem Boden, zählt nur die Entfernung
  const nah = new Map([[`${x},${y}`, 0]]), q = [[x, y]];
  for (const [a, b] of q) { const n = nah.get(`${a},${b}`); if (n < 12) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const f = `${a + i},${b + j}`; if (!nah.has(f) && '.DX~Zki,:=_+'.includes(rows[b + j]?.[a + i] || '#')) { nah.set(f, n + 1); q.push([a + i, b + j]); } } }
  for (let r = 1; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const a = x + dx, b = y + dy;
    if ([[0, 0], [1, 0], [0, 1], [1, 1]].every(([p, q]) => ok(a + p, b + q)) && (q.length < 2 || [[0, 0], [1, 0], [0, 1], [1, 1]].some(([p, q]) => nah.get(`${a + p},${b + q}`) <= 2))) {
      for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) rows[b + q] = rows[b + q].slice(0, a + p) + 'P' + rows[b + q].slice(a + p + 1);
      return { ...m, ...(!tuer && { ohneMatte: true }), layouts: [{ ...m.layouts[0], map: rows, gate: [a, b] }] };
    }
  }
  const eng = q.filter(([a, b]) => ok(a, b)).slice(0, 4); // enger Gang: hintereinander, gleich an der Tür, ohne Matte
  if (!eng.length) return m;
  for (const [a, b] of eng) rows[b] = rows[b].slice(0, a) + 'P' + rows[b].slice(a + 1);
  return { ...m, ohneMatte: true, layouts: [{ ...m.layouts[0], map: rows, gate: eng[0] }] };
}
async function ibizaPortal(target, at, name, wer = null) { // wer: diese Figur steht an der Tür
  if (!ibiza || flying) return;
  if (weltIbiza && !weltIbiza.darfDurch(target, { wer, nochmal: () => ibizaPortal(target, at, name) })) return; // ibiza:welt  Öffnungszeiten, Bändchen, Dresscode; hinein geht es nur zusammen
  flying = true;
  // v24: Türen führen auch von Raum zu Raum (Ankunft an der Gegentür) und über einen zweiten Ausgang an eine andere Stelle draußen ("out:x,y")
  // und seit der zweiten Welt an eine Stelle jeder Karte ("<karte>:x,y": hinunter in die Gänge, hinauf an genau diesen Zugang)
  const from = ibiza.room || null, zurueck = ibiza.back, out = zielAn(target), into = target !== 'back' && !out;
  let m, raum = null; // raum: die Karte, auf der man ankommt (null = draußen im Resort)
  if (out) { raum = raumVon(out[1]); m = outsideAt(raum ? ibiza.inside[raum] : ibiza.outside, +out[2], +out[3]); if (raum) ibiza.back = ibizaHeim(raum); }
  else if (!into) { // Ausgang: an die Tür, durch die man kam. Bei Zusatzkarten liegt sie auf einer anderen Karte als dem Resort (Kathedrale → Stadt)
    raum = raumVon(ibiza.back.karte);
    m = outsideAt(raum ? ibiza.inside[raum] : ibiza.outside, ibiza.back.x, ibiza.back.y);
    if (raum) ibiza.back = ibizaHeim(raum);
  } else {
    m = ibiza.inside[target]; raum = target === W.haupt ? null : target;
    const d = weltIbiza?.heimTuer(target) || null; // die eigene Tür nach draußen: im Resort die Außentür, bei Zusatzkarten welt.tuer oder die Tür der Karte davor
    if (!from) ibiza.back = { karte: W.haupt, x: at.x, y: at.y }; else if (d?.karte === from) ibiza.back = { karte: from, x: at.x, y: at.y }; else if (d) ibiza.back = d; // von innen betreten: der Ausgang führt an die eigene Außentür
    weltIbiza?.kam?.(target, ibiza.back); // eine Karte für 18 Toiletten: Die Welt merkt sich, durch welche Tür (auch im Spielstand)
    // Ankunft an der passenden Tür: von innen an der Gegentür; von draußen an der Tür, die an genau diese Stelle hinausführt,
    // sonst an einer zweiten Außentür des Raums (dessen Hauptausgang in einen anderen Raum führt), sonst am Hauptausgang.
    // Zweite Welt: Welche Tür zu dieser gehört, sagt die Laufzeit (tuerAnkunft → { karte, x, y } | null, js/ibiza/figuren.js); weiß sie es nicht, gilt dasselbe wie im Resort
    const paar = weltArt === 'park' ? weltIbiza.tuerAnkunft(from || W.haupt, at, target) : null;
    const L = m?.legend || {}, near = c => { const o = ZIEL.exec(L[c].enter); return o && o[1] === W.haupt && Math.abs(o[2] - at.x) + Math.abs(o[3] - at.y) <= 4; };
    const ch = Object.keys(L).find(from ? c => L[c].enter === from : near) || (!from && Object.keys(L).find(c => c !== 'x' && L[c].enter === 'back'));
    const rows = ch ? m.layouts[0].map : [], y = rows.findIndex(r => r.includes(ch));
    if (paar || y >= 0) m = outsideAt(m, paar ? paar.x : rows[y].indexOf(ch), paar ? paar.y : y);
  }
  const scr = ladeTafel(raum && raum !== 'stadt' ? m?.name || name : 'Draußen', '', tafelOrt(raum));
  try {
    if (m && !(await karteDa(m))) { ibiza.back = zurueck; return toast('Kein Netz. Die Tür klemmt. Gleich noch mal versuchen.', { icon: 'lock' }); } // jahr:m08-ibiza
    ibiza.room = m ? raum : null;
    if (m) await Promise.all([startIbiza(m, { intro: false }), new Promise(r => setTimeout(r, 900))]);
  } finally { scr.remove(); flying = false; }
}
$('#dbg-ibiza').addEventListener('click', () => dbgWelt('ibiza'));
async function dbgWelt(art) {
  debug.classList.add('hidden');
  if ((questRun && !questRun.ended) || flying) return;
  if (!teamInstances().length) return toast('Stell erst ein Team auf.');
  if (weltWahl(art, { ort: '' }) && (await weltLaden())) return weltBetreten();
}
$('#dbg-stealth')?.addEventListener('click', () => dbgWelt('park')); // die zweite Welt, vor ihrem Monat: Knopf und Ladetafel nennen sie nicht
// >>> jahr:m08-ibiza  Warum: Im August fliegt die Charter-Haunebu in die offene Welt (js/jahr/kern.js weltZiel). Die Welt (rund 2 MB JavaScript)
// lädt erst hier, mit Anzeige, und bevor es losgeht. Das JavaScript liegt im Service Worker, die gebackene Karte nicht: Ohne Netz bliebe das
// Bild schwarz, deshalb müssen erst ihre gröbsten Stücke da sein (sie füllen jede Lücke, js/quest/draw.js bakedMap).
const tafelOrt = karte => (/^stadt(-|$)/.test(karte || '') ? 'Ibiza-Stadt' : 'Playa Rüther'); // Ortszeile: die Stadt und ihre Räume liegen nicht auf der Anlage
function ladeTafel(titel, text = '', ort = 'Playa Rüther') {
  ort = wort('ort', ort); // die zweite Welt nennt ihren Ort selbst; im Debug-Einstieg bleibt die Zeile leer
  const scr = Object.assign(document.createElement('div'), { className: 'q-loading' });
  scr.innerHTML = `<div class="q-loading-card" role="status"><p class="q-loading-place">${esc(ort)}</p><h2>${esc(titel)}</h2><div class="q-loading-bar"><i></i></div><p class="q-loading-text">${esc(text)}</p></div>`;
  document.body.appendChild(scr);
  const langsam = setTimeout(() => { scr.classList.add('lange'); scr.querySelector('.q-loading-text').textContent = 'Das Netz ist langsam. Es lädt noch.'; }, 6000);
  return { remove() { clearTimeout(langsam); scr.remove(); } };
}
const binnen = (p, ms) => { let t; return Promise.race([p, new Promise((_, nein) => { t = setTimeout(() => nein(new Error('Zeit um')), ms); })]).finally(() => clearTimeout(t)); };
async function karteDa(m) {
  const b = m?.bake, L = b ? b.levels - 1 : 0, S = b ? (b.chunk << L) / 32 : 1, { map: rows } = m.layouts[0], urls = [];
  if (!b) return true;
  for (let y = 0; y * S < rows.length; y++) for (let x = 0; x * S < rows[0].length; x++) urls.push(`${b.dir}/base-${L}-${x}-${y}.webp?v=${b.v}`);
  try { await binnen(Promise.all(urls.map(async u => { const r = await fetch(u); if (!r.ok) throw new Error(`HTTP ${r.status}`); await r.blob(); })), 25_000); return true; } catch (e) { console.warn('Ibiza-Karte', e); return false; }
}
let ibizaLaedt = null; // läuft oder fertig; nach einem Fehlschlag darf es noch einmal versucht werden
const ibizaBereit = () => (ibizaLaedt ||= Promise.all([weltArt === 'park' ? null : import('./quest/ibiza.js'), questScreenReady()])
  .then(([mod]) => { ibiza ||= mod && { outside: mod.default, inside: mod.INTERIORS, back: null, room: null }; return ibizaWeltLaden(); }).catch(e => { ibizaLaedt = null; throw e; }));
const karteVonOrt = o => (o && ibiza.inside[o.karte]) || ibiza.outside;
// Laden mit Anzeige. true = Welt und Karte sind da; sonst steht da, woran es liegt, und man kann es gleich noch einmal versuchen
async function weltLaden() {
  const art = weltArt, worte = vorab; // die Wahl dieses Einstiegs: Steht die Meldung unten offen, kann der Gast der Lobby anders wählen
  for (;;) {
    const tafel = ladeTafel(wort('flug', 'Charter-Haunebu', 'Einen Moment'), wort('flug-text', 'Anschnallen. Es geht nach Ibiza.'));
    flying = true;
    let da = false, geladen = false;
    try { if (navigator.onLine !== false) { await binnen(ibizaBereit(), 60_000); geladen = true; da = await karteDa(karteVonOrt(save[W.stand]?.ort)); } } catch (e) { console.warn('Ibiza-Welt', e); }
    tafel.remove(); flying = false;
    if (da) return true;
    const offline = navigator.onLine === false;
    const i = await popup({ title: wort('kein-flug', 'Die Haunebu bleibt am Boden', 'Das lädt gerade nicht'), html: `<p>${esc(offline ? wort('offline', 'Kein Internet. Ibiza ist zu groß fürs Handgepäck, ohne Netz fliegt sie nicht.', 'Kein Internet. Ohne Netz geht es nicht los.') : wort('langsam', 'Ibiza lädt gerade nicht. Das Netz ist zu langsam oder weg.', 'Das Netz ist zu langsam oder weg.'))}</p><p class="sub">${esc(wort('gespeichert', 'Dein Urlaub ist gespeichert.', 'Dein Stand ist gespeichert.'))}${offline || geladen ? '' : ' Hilft „Noch mal“ nicht, die Seite neu laden.'}</p>`, buttons: [{ label: 'Später' }, { label: 'Noch mal', primary: true }] });
    if (i !== 1 || flying || (questRun && !questRun.ended) || !weltWahl(art, worte)) return false;
  }
}
async function weltFlug(z) {
  if (flying || (questRun && !questRun.ended)) { toast('Die Haunebu ist gerade unterwegs.', { icon: 'haunebu' }); return false; }
  if (!teamInstances().length) { toast('Stell erst ein Team auf. Allein fliegt keiner in den Urlaub.', { icon: 'lock' }); return false; }
  if (!weltWahl(weltArtVon(z), { get ort() { return JAHR.weltZiel()?.name ?? z.name; } /* Christian tauft den Ort um, während man da ist */, flug: 'Charter-Haunebu', 'flug-text': 'Anschnallen.' }) || !(await weltLaden())) return false;
  if (current !== 'screen-map') show('screen-map');
  flying = true;
  await playBeam(document.body, { map, to: z, label: z.name }).catch(() => {});
  flying = false;
  if (pos) { map.setPlayer(pos); map.follow(pos); } // auf der Karte steht man danach wieder, wo man wirklich ist
  await weltBetreten();
  return true;
}
const weltMelden = rein => JAHR.emit('welt', { rein, welt: weltArt, alben: [...(weltAlben || [])].map(([id, S]) => [id, S.name, S.eintraege.length]) });
// Weiter an der Stelle, an der man zuletzt war; der erste Besuch beginnt mit der Ankunft
function weltBetreten() {
  weltMelden(true);
  return ibizaAn(weltIbiza.anreise() || weltIbiza.stand.ort, 'Landung');
}
function weltVerlassen(grund = '') {
  questRun = null;
  save.stats.satsEarned = (save.stats.satsEarned || 0) + konto.netto(); // Statistik: was der Besuch eingebracht hat
  weltMelden(false);
  afterChange();
  const ziel = JAHR.weltZiel(), z = weltArtVon(ziel) === weltArt ? ziel : null; // der Monat dieser Welt, nicht der der anderen (Debug-Einstieg)
  if (z) jahr.open(z.monat); else show('screen-map');
  if (grund) toast(grund, { icon: 'haunebu' });
}
const konto = JAHR.weltKonto(() => save, d => { if (seenSats != null) seenSats += d; });
let weltAlben = null;
// <<<
// >>> ibiza:welt  Welt-Rahmen der Ibiza-Welt (js/ibiza/*, docs/ibiza-welt.md). Lädt erst beim Hinfliegen (ibizaBereit); sonst ist nichts davon da.
let weltIbiza = null;
async function ibizaWeltLaden() {
  if (weltIbiza) return weltIbiza;
  const park = weltArt === 'park'; // die Füllung; Laufzeit (welt.js) und Oberfläche (ui.js) sind für beide dieselben
  const [I, L, U] = await Promise.all([park ? import('./park/index.js') : import('./ibiza/index.js'), import('./ibiza/welt.js'), import('./ibiza/ui.js')]);
  // zweite Welt: ohne die Resort-Karten (js/quest/ibiza.js). Ihre Hauptkarte ist eine ihrer Karten und heißt, wie WELT.haupt sagt
  if (park) { W = { stand: 'park', haupt: 'park', ...I.WELT }; ibiza = { outside: I.ZUSATZKARTEN[W.haupt], inside: I.ZUSATZKARTEN, back: null, room: null }; }
  weltStarts = I.REG.starts; weltAlben = I.REG.sammlungen; // ibiza:missionen, jahr:m08-ibiza
  ibiza.inside = { ...ibiza.inside, ...I.ZUSATZKARTEN }; // Zusatzkarten (js/quest/karten/index.js): Stadt, Dach, Tunnel, Meer und ihre Räume
  for (const [id, x] of Object.entries(I.FREI)) ibiza.inside = { ...ibiza.inside, [id]: { ...ibiza.inside[id], ...x } }; // ibiza:missionen: Hochwasser in der Lobby
  weltIbiza = L.createWelt({
    stand: { get: () => save[W.stand], set: s => { save[W.stand] = s; } }, persist, orte: I.ORTE, karten: { [W.haupt]: ibiza.outside, ...ibiza.inside }, now: () => eventNow().getTime(),
    sats: konto, zu: id => JAHR.weltSperre(id), // jahr:m08-ibiza: Konto ohne Sats-Faktor; Startpunkte, die der Monat noch zuhält
    team: () => (questRun?.insts || teamInstances()).map(i => i.id), toast, klang: k => sfx.klang(k), kulisse: p => sfx.kulisse(p), ton: x => sfx.ton(x), ui: U.createUi, startMission: ibizaMission,
    laut: an => { if (an !== undefined) { save.settings = { ...save.settings, sound: !!an }; sfx.setEnabled(!!an); persist(); } return save.settings.sound !== false; }, // Ton aus und an, ohne die Welt zu verlassen (Blatt „Mehr“)
    versetze: o => { if (!flying) ibizaAn(o); }, kurs: () => { const k = JAHR.kurs(); return k?.eur > 0 ? 1e8 / k.eur : null; }, // andere Karte (Schlafen, Rauswurf); Sats je Euro zum Tageskurs
    online: { fach: kind => online.ext(kind), send: (kind, d) => online.sendExt(kind, d), ich: () => online.players().find(p => p.me)?.id ?? null },
  });
  if (new URLSearchParams(location.search).get('debug') === '1') globalThis.__welt = weltIbiza; // Debug: Welt von außen stellen (docs/ibiza-welt.md)
  return weltIbiza;
}
// Wohin der Ausgang (enter: 'back') einer Karte führt, wenn man nicht durch eine Tür hineinkam: an ihre eigene Tür, sonst vor den Haupteingang
const ibizaHeim = id => weltIbiza?.heimTuer(id) || (ibiza.outside.doors?.[id] ? { karte: W.haupt, x: ibiza.outside.doors[id][0], y: ibiza.outside.doors[id][1] } : { karte: W.haupt, x: ibiza.outside.layouts[0].gate[0], y: ibiza.outside.layouts[0].gate[1] });
// In die Welt (zurück) an eine Stelle { karte, x, y }; ohne Stelle am Haupteingang
async function ibizaAn(ort, titel = '') { // titel: Ladetafel sofort (Landung), sonst erst, wenn es dauert
  const o = ort && (ort.karte === W.haupt || ibiza.inside[ort.karte]) ? ort : null;
  // jahr:m08-ibiza: Ist die Karte nicht zu bekommen (Netz weg nach einer Mission oder beim Schlafen), geht es heim statt in ein schwarzes Bild
  let warte = titel ? ladeTafel(titel, '', tafelOrt(o?.karte)) : null;
  const run = questRun, tafel = titel ? 0 : setTimeout(() => { warte = ladeTafel('Einen Moment', '', tafelOrt(o?.karte)); }, 700), weg = () => { clearTimeout(tafel); warte?.remove(); };
  flying = true;
  const da = await karteDa(karteVonOrt(o));
  while (da && weltIbiza?.vorlauf?.()) await new Promise(r => setTimeout(r)); // Park: Die Simulation holt die Zeit nach, in der niemand da war
  flying = false;
  if (questRun !== run) return weg();
  if (!da) { weg(); questScreen?.stop(); return weltVerlassen(wort('kein-netz', 'Kein Netz auf der Insel. Der Urlaub wartet, wo ihr aufgehört habt.', 'Kein Netz. Es geht weiter, wo ihr aufgehört habt.')); }
  questRun = null;
  ibiza.room = o ? raumVon(o.karte) : null;
  if (ibiza.room) ibiza.back = ibizaHeim(ibiza.room);
  if (o) weltIbiza?.lande(o);
  try { await startIbiza(o ? outsideAt(ibiza.room ? ibiza.inside[o.karte] : ibiza.outside, o.x, o.y, false) : ibiza.outside, { intro: false }); } finally { weg(); }
}
// Mission von einem Startpunkt: mit der Reisegruppe (Solo-Mission: stärkstes eigenes Exemplar, sonst Leih-Exemplar), danach zurück (endEvent)
// >>> ibiza:missionen  Warum: Quest-Rennen aus der Welt heraus (mission.race.welt: allein oder zu zweit über die Lobby), feste Besetzung
// (mission.besetzung: stärkstes eigenes Exemplar, sonst Leih-Exemplar), Buchung des Rennens am Startpunkt der Welt.
let lobbyAusWelt = false, weltStarts = null;
function weltBuchung(id, summary) {
  const s = [...(weltStarts?.values() || [])].find(x => x.mission === id), r = s && weltIbiza?.missionEnde(s.id, summary);
  if (r?.sats) toast(`${s.name}: +${fmt(r.sats)} Sats`, { kind: 'sats' });
  return r || null;
}
async function zuZweit(mission) {
  if (!mission?.race?.welt) return false;
  const i = await popup({ title: mission.name, html: '<p>Allein gegen die Gegner im Spiel, oder zu zweit: Beide fahren dieselbe Strecke, jeder auf seinem Gerät. Wer mehr schafft, gewinnt den Bonus.</p>', buttons: [{ label: 'Zu zweit' }, { label: 'Allein', primary: true }] });
  if (i !== 0) return false;
  lobbyAusWelt = true; questScreen?.stop(); questRun = null;
  lobby.open({ mode: 'race', missionId: mission.id }); show('screen-lobby');
  return true;
}
// <<<
async function ibizaMission(start) {
  const mission = await eventMission(start.mission), was = questRun?.insts || teamInstances().slice(0, CONST.TEAM_SIZE);
  if (!mission || flying) return toast('Diese Mission wird gerade noch gebaut.', { icon: 'lock' });
  if (await zuZweit(mission)) return; // ibiza:missionen
  if (!(await karteDa(mission))) { toast('Kein Netz. Die Mission lädt nicht.', { icon: 'lock' }); if (!questRun || questRun.ended) return ibizaAn(save[W.stand]?.ort); return; } // jahr:m08-ibiza
  const insts = mission.besetzung ? mission.besetzung.flatMap(r => soloTeam(save, r)) : mission.solo ? soloTeam(save, mission.solo) : was, setup = pickSetup(mission, Math.random);
  questRun = { mission, setup, insts, event: { kind: 'ibiza', id: start.id, mission, start }, home: null, beam: null };
  show('screen-quest');
  const loadouts = insts.map(i => loadoutFor(save, i.id));
  await questScreen.start({ mission, setup, team: insts, fighters: insts.map((i, k) => ({ ...makeFighter(RUETHER_BY_ID[i.id], i), loadout: loadouts[k] })), loadouts, rng: Math.random, festive: false, locked: JAHR.sperren(save).quest,
    tipps: { gesehen: id => Object.keys(save[W.stand]?.einmal || {}).filter(k => k.startsWith(`tipp:${id}:`)).map(k => k.slice(6 + id.length)), merke: (id, t) => { const s = save[W.stand]; if (s) { s.einmal[`tipp:${id}:${t}`] = 1e9; persist(); } } } }); // Regeln im Spiel, einmal je Spieler (js/quest/tipps.js)
}
// <<< // v12: Rabino starten, Moshe erwischt sofort (Videoszene)
// v10: alle Quest-Fähigkeiten gratis auf Stufe 3, die erste Pool-Fähigkeit ausgerüstet
$('#dbg-abilities').addEventListener('click', () => {
  for (const rid of Object.keys(FIXED)) save.questAbilities[rid] = { levels: Object.fromEntries([...FIXED[rid], ...POOLS[rid]].map(aid => [aid, 3])), slot: POOLS[rid][0] };
  persist(); if (current === 'screen-collection') collection.show(save); toast('Alle Fähigkeiten auf Stufe 3');
});
$('#dbg-lure').addEventListener('click', () => { save.lureUntil = Date.now() + CONST.LURE_MS; persist(); refreshSpawns(true); toast('Lockmodul an'); });
$('#dbg-respawn').addEventListener('click', () => { spawns = []; refreshSpawns(true); toast('Spawns neu'); });
$('#dbg-stops').addEventListener('click', () => { if (!pos) return toast('Keine Ortung.'); stopSeq++; stops = fakeStops(pos, Math.random); renderStops(); toast('3 Fake-Stops'); });
$('#dbg-catchall').addEventListener('click', () => { for (const r of RUETHERS) if (!save.box.some(i => i.id === r.id)) catchReward(save, r.id, 'normal', Date.now()); afterChange(); toast('Alle gefangen'); });
$('#dbg-sats').addEventListener('click', () => { save.sats += 1000; persist(); toast('+1000 Sats', { kind: 'sats' }); });
$('#dbg-xp').addEventListener('click', () => { gainXp(500); afterChange(); toast('+500 XP'); });
$('#dbg-legendary').addEventListener('click', e => { debugLegendary = !debugLegendary; e.target.textContent = `Nächster Spawn legendär: ${debugLegendary ? 'an' : 'aus'}`; });
$('#dbg-weakboss').addEventListener('click', e => { debugWeakBoss = !debugWeakBoss; e.target.textContent = `Boss fast tot: ${debugWeakBoss ? 'an' : 'aus'}`; });
$('#dbg-reset').addEventListener('click', () => { storage.clear(true); location.reload(); });
$('#dbg-close').addEventListener('click', () => debug.classList.add('hidden'));

// ---------- v11: App-Update ----------
// v21: kein „Was ist neu“ mehr, neue Inhalte sind eine Überraschung. Die App (APK) fragt version.json im Repo ab und bietet eine
// neuere APK zum Herunterladen an (der Link geht über Capacitor in den Browser, der lädt die Datei).
const VERSION = 20;
const VERSION_URL = 'https://raw.githubusercontent.com/JustABusinessKid/ruetherpokemon/main/version.json';
const newsHtml = list => `<ul class="news">${list.map(n => `<li>${esc(n)}</li>`).join('')}</ul>`;
function newsCheck() {
  if (!save.profile || current !== 'screen-map') return; // nie über Kampf, Fang oder Quest; dann beim nächsten Start
  if (!globalThis.Capacitor?.isNativePlatform?.()) return; // im Browser aktualisiert der Service Worker von selbst
  fetch(`${VERSION_URL}?t=${Date.now()}`, { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).then(async v => {
    if (!v || !(v.v > VERSION) || !/^https:\/\/github\.com\//.test(v.apk || '')) return;
    // v16: force in version.json = Pflicht-Update, ohne „Später“; das Popup kommt so lange wieder, bis der Download angetippt ist
    const force = v.force === true || (Number.isFinite(v.minV) && VERSION < v.minV);
    for (;;) {
      const i = await popup({ title: force ? 'Update nötig' : 'Neue App-Version', icon: 'star', html: `<p>Version ${esc(String(v.v))} ist da. Herunterladen, öffnen und installieren, dein Spielstand bleibt.${force ? ' Ohne das Update geht es nicht weiter.' : ''}</p>${newsHtml(v.news || [])}`, buttons: force ? [{ label: 'Herunterladen', primary: true }] : [{ label: 'Später' }, { label: 'Herunterladen', primary: true }] });
      if (force ? i === 0 : i === 1) { location.href = v.apk; if (!force) return; continue; }
      return;
    }
  }).catch(() => {}); // offline: nächstes Mal
}

// ---------- Start ----------
// Intervalle erst hier: bricht der Start oben ab (Leaflet oder ein Modul fehlt), liefen sie sonst ins Leere und
// würfen jede Sekunde Fehler (Variablen weiter unten noch nicht angelegt)
setInterval(updateBanners, 1000);
setInterval(dailyCheck, 60_000);
const pollOnline = () => { if (current === 'screen-map' || current === 'screen-leaderboard') online.fetchState().then(ok => { if (!ok) { $('#online-dot').className = 'online-dot offline'; $('#online-dot').title = 'Offline'; showLeaderboard(); } }); };
setInterval(pollOnline, CONST.STATE_POLL);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pollOnline(); }); // v20: zurück in der App: gleich frisch, nicht bis zu einer Minute alt
setInterval(renderStops, 30_000);
setInterval(applyLook, 3_600_000); // v18: Look stündlich nachziehen (Tageswechsel 23./24., 29./30.12., 6./7.1.)
sfx.setEnabled(save.settings.sound !== false);
setHapticsEnabled(save.settings.haptics !== false);
// Haunebu-Flug über Neuladen: noch aktiv → ohne Animation wieder hin, abgelaufen → aufräumen
const beamAtStart = activeBeam(save, Date.now());
try { // v14: ein Fehler beim Wiederherstellen des Flugs darf den Start nicht töten (sonst kommt nie ein Update an)
  if (beamAtStart && beamPlace(beamAtStart)) { homePos = beamAtStart.from || null; land(beamPlace(beamAtStart)); } // homePos: Entfernungen im Popup, Rückflugziel bei neuem Flug
  else if (save.beam) endBeam(save);
} catch (e) { console.error(e); endBeam(save); }
if (!save.beam && save.settings.flight && save.settings.flightPos) locator.setFake(save.settings.flightPos); // Flugmodus über Neustart
if (save.profile) JAHR.kalenderSync(save); // Jahr 2027: Adventskalender Jahr 2 (gespeichert wird mit der nächsten Buchung)
updateHud();
ticker.refresh();
// Service Worker: wird in index.html registriert, noch bevor ein Modul laden kann (so kommt ein Update auch nach einem Startfehler an)
setTimeout(() => {
  $('#splash').classList.add('gone');
  setTimeout(() => $('#splash').remove(), 400);
  if (!save.profile) { onboarding.start({ profileOnly: save.seen.onboarding || save.box.length > 0 }); show('screen-onboarding'); }
  else { if (!resumeSummon()) show('screen-map'); online.syncNow().then(() => online.fetchState()); newsCheck(); } // Karte mit Tagescheck
  jahrStarted = true;
}, CONST.SPLASH_MS);
