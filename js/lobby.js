import { CONST, RUETHER_BY_ID, RARITY_BY_ID, RARITIES, QUEST_UNITS, portraitOf } from './data.js';
import { fighterStats, loadoutFor, mosheUnlocked, mosheInst } from './progress.js';
import { MISSIONS, MISSION_BY_ID, pickSetup } from './quest/missions.js';
import { raceWinner } from './quest/race.js';
import { EVENT_BY_ID } from './quest/advent-missions.js'; // jahr:m05-mai-a (Block unten)
import { now } from './clock.js'; // jahr:m05-mai-a
import { createLink, PROTO, pickKind } from './net/link.js';
import { newRoomCode, ROOM_RE } from './net/online.js';
import { VERSION } from './screens.js';
import { esc, ico, popup, toast } from './ui.js';

// v11 Lobby „Zusammen spielen“ (Spec Mehrspieler §2, §5, §6): verbinden (js/net/link.js), Modus, Teams, Bereit, Start.
// createLobby({ el, getSave, persist, onExit, onStart, onRace, onRaceDone }) -> { open(), back(), progress(p), raceEnd(r) }
//   open(): aus dem Profil (App zeigt danach #screen-lobby). back(): nach dem Modus wieder hier, verbunden, Picks bleiben, Bereit aus.
//   onStart(game): game = { mode, role, link, mission|null, setup|null, seed, teams: { host, guest }, names: { host, guest }, partner }
//   Rennen (§5): progress(p) schickt den Zwischenstand (rs), raceEnd({ result, score, timeMs }) das eigene Ende (rend);
//   beide tragen seed (aus start) als Runden-Kennung.
//   onRace(race) bei jeder Änderung ({ rival, mine, his, lost, done, winner }), onRaceDone({ winner: 'me'|'them'|'draw'|null, mine, his }) genau einmal.
// Alles vom Partner ist Daten von außen: Picks werden gesäubert, Kampfwerte rechnet jedes Gerät selbst (duelFighters/makeFighter).

const LIMIT = { duel: 3, coop: 2, race: 3 }; // höchstens so viele Rüther je Spieler, mindestens einer
const MODES = [
  { id: 'duel', icon: 'trophy', name: 'Arena-Duell 3 gegen 3', text: 'Wer zuerst pleite ist, zahlt die nächste Runde Dosenbier.' },
  { id: 'coop', icon: 'quest', name: 'Koop-Quest', text: 'Zusammen rein, zusammen raus. Jeder steuert bis zu 2 Rüther.' },
  { id: 'race', icon: 'lightning', name: 'Quest-Rennen', text: 'Dieselbe Mission, dieselbe Karte. Wer mehr schafft, kriegt den Bonus.' },
];
const NOTHING_MS = 20_000; // so lange suchen bzw. warten beide, bevor der Hinweis kommt (es läuft weiter)
const APK = 'https://github.com/JustABusinessKid/ruetherpokemon/releases/latest/download/RuetherGO.apk';
// Im Browser (auch als Web-App vom Startbildschirm, auch auf dem iPhone) finden sich zwei Handys nie: 'local' ist ein
// BroadcastChannel, nur Fenster im selben Browser. Den Testmodus gibt es nur mit ?slot=N (README „Im Browser testen“).
// v13: der Weg „Über Internet“ (online) geht überall, auch im Browser und auf dem iPhone.
export const appOnly = (kind, search = '') => kind !== 'nearby' && kind !== 'online' && !new URLSearchParams(search).has('slot');
const RESULTS = new Set(['success', 'fail', 'abort']);
const HINT = {
  nearby: 'Bluetooth einschalten, das geht auch im Flugmodus (bis Android 12 auch den Standort). App offen lassen, bis ihr verbunden seid.',
  online: 'Beide brauchen Internet. Wer eröffnet, bekommt einen Raumcode und sagt ihn dem Mitspieler (oder tippt auf ‚Code teilen‘).',
  local: 'Testmodus: das Spiel in einem zweiten Fenster öffnen (?slot=2).',
};
const HERO = {
  nearby: 'Zwei Handys, kein Internet: Ihr verbindet euch direkt und spielt ein Duell, eine Koop-Quest oder ein Quest-Rennen.',
  online: 'Über Internet, auch weit weg: Einer eröffnet und nennt den Raumcode, der andere tippt ihn ein.',
};
const ERR = {
  webrtc: 'Dieser Browser kann keine Direktverbindung (WebRTC). Chrome, Firefox oder die App nehmen.',
  offline: 'Kein Internet. WLAN oder mobile Daten einschalten, Flugmodus aus.',
  signal: 'Der Verbindungsdienst antwortet nicht. Kurz warten, dann nochmal.',
  room: 'Kein offenes Spiel mit diesem Code. Code richtig? Hat dein Mitspieler auf ‚Spiel eröffnen‘ getippt?',
  permission: 'Rüther GO darf ‚Geräte in der Nähe‘ nicht nutzen (bis Android 12: den genauen Standort). In den Einstellungen bei Berechtigungen erlauben, beim Standort ‚Genau‘.',
  location: 'Standort einschalten (geht auch im Flugmodus). Bis Android 12 findet Android das andere Handy sonst nicht.',
  bluetooth: 'Bluetooth einschalten (geht auch im Flugmodus).',
  unavailable: 'Auf diesem Handy fehlen die Google-Play-Dienste (z. B. bei Huawei). Ohne sie geht Zusammen spielen nicht.',
  gmsupdate: 'Die Google-Play-Dienste sind veraltet oder ausgeschaltet. Android zeigt gleich, wie es geht (Aktualisieren braucht Internet). Danach nochmal tippen.',
  busy: 'Gerade ist die Verbindung belegt (Android fragt noch nach einer Berechtigung, oder z. B. Quick Share läuft). Kurz warten und nochmal tippen.',
};
const FIX = { permission: 'app', location: 'location', bluetooth: 'bluetooth' }; // Fehler → Android-Einstellungen (Knopf im Popup)

const sprite = id => portraitOf(id) || 'sprites/unknown.png';
const clip = (s, n = 24) => (typeof s === 'string' ? s.trim().slice(0, n) : '');
const nat = v => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0);
const rank = id => RARITIES.findIndex(r => r.id === id);
// v12: Missionen mit needsItem (Rabino Empire HQ) nur, wenn der Host das Buch hat; der Gast folgt der Wahl des Hosts
const hasItem = (save, m) => !m.needsItem || save.items?.[m.needsItem] >= 1;
// >>> jahr:m05-mai-a  Warum: Der Mai-Plan verlangt das Bollerwagen-Rennen „im vorhandenen Quest-Rennen-Modus“ (zwei Spieler, dieselbe
// Strecke). Die Lobby kannte nur die Haunebu-Quests. Event-Missionen mit race: { from, to } in den Missionsdaten (EVENT_BY_ID) stehen
// in diesem Zeitraum zusätzlich in der Liste des Quest-Rennens (nie im Koop); davor und danach kennt die Lobby sie nicht.
// Zusammenführung: dieselbe Stelle hatte m07-splash-a mit dem Feld lobby: [von, bis] gebaut; es gilt race: { from, to } für alle
// (m05-rennen, m07-tretboot, m09-kanu; Test test/jahr/naehte.test.mjs).
const raceTag = (s, ende) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d + (ende ? 1 : 0)).getTime(); };
// >>> ibiza:missionen  Warum: „Lobby-Rafting“ startet aus der Ibiza-Welt ins Quest-Rennen. race: { welt: true } = ohne Zeitraum, sobald die
// Welt geladen ist (ihre Missionen stehen erst dann in EVENT_BY_ID); open({ mode, missionId }) öffnet die Lobby mit dieser Wahl.
const weltRennen = m => !!m?.race?.welt;
// jahr:m08-ibiza: In der Liste steht es nur, wenn es von der Startstelle der Welt aus gewählt ist (hier oder beim Gastgeber): kein Missionsmenü.
const ohneWelt = (list, id) => list.filter(m => !weltRennen(m) || m.id === id);
// <<<
export const raceExtra = (t = now()) => Object.values(EVENT_BY_ID).filter(m => weltRennen(m) || (m?.race?.from && +t >= raceTag(m.race.from) && (!m.race.to || +t < raceTag(m.race.to, true))));
const raceMission = (id, mode) => MISSION_BY_ID[id] || (mode === 'race' && raceExtra().find(m => m.id === id)) || null;
// <<<
const missionsFor = (save, mode) => (mode === 'coop' ? MISSIONS.filter(m => !m.solo && hasItem(save, m)) : mode === 'race' ? [...MISSIONS.filter(m => hasItem(save, m)), ...raceExtra()] : []); // jahr:m05-mai-a: dazu raceExtra()
const ruether = id => (RUETHER_BY_ID[id] || QUEST_UNITS[id])?.name || id;
// Solo-Missionen (wie soloInst in app.js): das stärkste Exemplar dieses Rüthers
const soloInst = (save, id) => save.box.filter(i => i.id === id).sort((a, b) => fighterStats(RUETHER_BY_ID[b.id], b).btc - fighterStats(RUETHER_BY_ID[a.id], a).btc)[0] || null;
const pickOf = (save, inst, quest) => ({ uid: inst.uid, id: inst.id, rarity: inst.rarity, level: inst.level, loadout: quest ? loadoutFor(save, inst.id) : null });

// Loadout vom Partner: nur [{ id, level 1–3 } | null] × 3; welche Fähigkeit zu welchem Rüther passt, prüft createQuest
function cleanLoadout(lo) {
  if (!Array.isArray(lo)) return null;
  return lo.slice(0, 3).map(a => (a && typeof a === 'object' && typeof a.id === 'string' && [1, 2, 3].includes(a.level) ? { id: a.id.slice(0, 40), level: a.level } : null));
}
// Picks (Spec §2): unbekannte id verwerfen, unbekannte Seltenheit → normal, Level 1–20, höchstens max
export function cleanPicks(list, max = 3, questMode = false) { // v13: Moshe (Quest-Charakter) nur in Koop/Rennen
  const out = [];
  for (const p of Array.isArray(list) ? list : []) {
    if (out.length >= max) break;
    if (!p || typeof p !== 'object' || !(RUETHER_BY_ID[p.id] || (questMode && p.id === 'moshe'))) continue;
    out.push({
      uid: typeof p.uid === 'string' ? p.uid.slice(0, 40) : null, id: p.id, rarity: RARITY_BY_ID[p.rarity] ? p.rarity : 'normal',
      level: Math.max(1, Math.min(CONST.LEVEL_MAX, Math.floor(Number(p.level)) || 1)), loadout: cleanLoadout(p.loadout),
    });
  }
  return out;
}
const cleanName = (p, fb) => ({ name: clip(p?.name) || fb, avatar: RUETHER_BY_ID[p?.avatar] ? p.avatar : 'christian' });
function cleanSetup(m, s) {
  const l = m.layouts.find(x => x.id === s?.layoutId), v = l?.variants.find(x => x.id === s?.variantId);
  return v ? { layoutId: l.id, variantId: v.id, mirror: s.mirror === true, seed: Number.isFinite(s.seed) ? s.seed >>> 0 : 0 } : null;
}
// start des Hosts (Gast-Seite): alles prüfen, sonst null (dann bleibt der Gast in der Lobby)
export function cleanStart(m) {
  if (!m || !LIMIT[m.mode]) return null;
  const mission = m.mode === 'duel' ? null : raceMission(m.missionId, m.mode); // jahr:m05-mai-a: vorher MISSION_BY_ID[m.missionId] || null
  if (m.mode !== 'duel' && (!mission || (m.mode === 'coop' && mission.solo))) return null;
  const setup = mission && cleanSetup(mission, m.setup);
  if (mission && !setup) return null;
  const teams = { host: cleanPicks(m.teams?.host, LIMIT[m.mode], m.mode !== 'duel'), guest: cleanPicks(m.teams?.guest, LIMIT[m.mode], m.mode !== 'duel') };
  if (!teams.host.length || !teams.guest.length) return null;
  return {
    mode: m.mode, mission, setup: setup || null, seed: Number.isFinite(m.seed) ? m.seed >>> 0 : 1, teams,
    names: { host: cleanName(m.names?.host, 'Gastgeber'), guest: cleanName(m.names?.guest, 'Gast') },
  };
}

const HTML = `
<header class="topbar wood"><button class="back">‹ Profil</button><h2>Zusammen spielen</h2></header>
<div class="mp-scroll">
  <div class="mp-start">
    <div class="mp-hero panel">
      <div class="mp-hero-faces"><span class="frame r-normal"><img class="mp-me-face" alt=""></span><b>+</b><span class="frame r-normal"><img src="sprites/unknown.png" alt=""></span></div>
      <p class="mp-hero-text"></p>
    </div>
    <div class="mp-way"><button class="mp-way-btn" data-way="nearby">In der Nähe</button><button class="mp-way-btn" data-way="online">Über Internet</button></div>
    <div class="mp-app panel">
      <p><b>In der Nähe geht nur in der Android-App.</b> Im Browser, als Web-App und auf dem iPhone finden sich zwei Handys nicht. Über Internet geht es auch hier im Browser und auf dem iPhone.</p>
      <button class="mp-apk primary">App herunterladen</button>
      <p class="sub">Datei öffnen und installieren, dann die App starten (nicht das Web-App-Symbol). Dein Spielstand kommt mit: hier im Profil ‚Spielstand kopieren‘, in der App ‚Spielstand einfügen‘. Auf dem iPhone geht es ohne Netz leider nicht, aber über Internet.</p>
    </div>
    <button class="mp-host primary">Spiel eröffnen</button>
    <input class="mp-room-code hidden" autocapitalize="characters" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="Raumcode eintippen" aria-label="Raumcode">
    <button class="mp-join">Beitreten</button>
    <p class="hint mp-how"></p>
  </div>
  <div class="mp-wait panel hidden"><p class="mp-wait-title"></p><p class="mp-wait-code hidden"></p><p class="sub mp-wait-sub"></p><button class="mp-share hidden">Code teilen</button><button class="mp-cancel">Abbrechen</button></div>
  <div class="mp-room hidden">
    <p class="mp-banner hidden">Verbindung weg, verbinde neu …</p>
    <div class="mp-players"></div>
    <div class="mp-code panel thin"><p class="mp-code-text"></p><button class="mp-leave danger">Trennen</button></div>
    <p class="mp-version hidden"></p>
    <h3 class="section-title">Modus</h3>
    <div class="mp-modes"></div>
    <div class="mp-mission-box">
      <h3 class="section-title">Mission</h3>
      <p class="hint">Ohne Haunebu, alle Missionen offen. Ihr sitzt ja schon im Flieger.</p>
      <div class="mp-missions"></div>
    </div>
    <h3 class="section-title">Dein Team <span class="mp-count"></span></h3>
    <div class="mp-mine"></div>
    <h3 class="section-title mp-their-title"></h3>
    <div class="mp-theirs"></div>
  </div>
</div>
<div class="mp-foot wood hidden"><span class="mp-status"></span><button class="mp-ready">Bereit</button><button class="mp-go primary hidden">Start</button></div>`;

export function createLobby({ el, getSave, persist, onExit, onStart, onRace, onRaceDone, ladeMission }) {
  el.innerHTML = HTML;
  const $ = s => el.querySelector(s);
  const lag = Math.max(0, Math.min(2000, Number(new URLSearchParams(location.search).get('lag')) || 0)); // Playtest ?lag=150
  let link = null, isOpen = false, starting = false, closing = false, lostBanner = false;
  let searchAt = 0, nothingTimer = 0, foundName = '', saidConnect = false, showing = null; // showing: Code des offenen Fehler-Popups
  let mode = 'duel', missionId = null, weltId = null; // weltId: Rennen der Ibiza-Welt, das gerade zur Wahl steht
  // v13: Weg 'nearby' (Vorgabe in der App und im Zwei-Fenster-Test ?slot=N) oder 'online' (Vorgabe im Browser);
  // room = Raumcode dieser Suche (nicht gespeichert, jedes Eröffnen würfelt neu)
  let way = appOnly(pickKind(), location.search) ? 'online' : 'nearby', room = null;
  // mine.chosen: eigene Wahl (uids), mine.picks: was gerade gilt (Solo-Mission: das stärkste Exemplar)
  const mine = { chosen: [], picks: [], ready: false, missing: null };
  let them = null; // { info: { name, avatar, level, version } | null, picks, ready, missing, left }
  let game = null, race = null;
  const fresh = () => ({ info: null, picks: [], ready: false, missing: null, left: false });
  const isHost = () => link?.role === 'host';
  const inRoom = () => link?.state === 'connected' || link?.state === 'lost';
  const partnerName = () => them?.info?.name || 'Dein Gegenüber';
  const questMission = () => (mode === 'duel' ? null : raceMission(missionId, mode)); // jahr:m05-mai-a: vorher MISSION_BY_ID[missionId] || null
  const setHtml = (n, h) => { if (n._h !== h) { n._h = h; n.innerHTML = h; } };

  // Link zum gewählten Weg; der Raumcode gilt für die Lebensdauer eines Online-Links (relaunch/finish behalten ihn),
  // also baut jedes „Spiel eröffnen“/„Beitreten“ mit Code einen neuen Link (den alten, unverbundenen, schließen)
  function makeLink(roomCode = null) {
    const kind = way === 'online' ? 'online' : pickKind();
    if (link && (link.kind !== kind || roomCode) && (link.state === 'idle' || link.state === 'closed')) { link.close(); link = null; }
    if (link) return link;
    link = createLink({ kind, lag, room: roomCode });
    link.on('state', render);
    link.on('peerFound', e => { foundName = e?.name || ''; render(); });
    link.on('connected', onConnected);
    link.on('lost', onLost);
    link.on('disconnected', onGone);
    // beim Wiederverbinden/im Spiel nur ein Toast, ebenso unbekannte Codes beim Warten (der Start meldet sich über go)
    // und „Kein Spiel mit diesem Code“ (die Suche läuft weiter, eine spätere Presence reicht)
    link.on('error', e => { if (!starting) showError(e?.code, inRoom() || !!game || !ERR[e?.code] || e?.code === 'room'); });
    link.on('message', onMessage);
    if (isOpen) link.keepAwake(true);
    return link;
  }

  // ---------- Verbinden ----------
  async function go(asHost) {
    const save = getSave();
    if (!save.profile || starting || inRoom()) return;
    let roomCode = null;
    if (way === 'online') {
      if (globalThis.navigator?.onLine === false) return showError('offline');
      if (asHost) roomCode = newRoomCode();
      else {
        roomCode = String($('.mp-room-code').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(-6); // „PR5 3WS“ oder der eingefügte Teilen-Text: die letzten 6 gültigen Zeichen
        if (!ROOM_RE.test(roomCode)) return toast('Raumcode: 6 Zeichen, steht beim Gastgeber auf dem Bildschirm.');
      }
    }
    makeLink(roomCode);
    room = roomCode;
    if (link.kind === 'nearby' && !save.seen?.nearby) { // vor der ersten Android-Abfrage
      await popup({ title: 'Geräte in der Nähe', icon: 'profile', html: '<p>Android fragt gleich nach ‚Geräte in der Nähe‘ (bis Android 12 nach dem Standort, dort bitte ‚Genau‘). Bitte erlauben, damit findet ihr euch ohne Internet.</p>', buttons: [{ label: 'Weiter', primary: true }] });
      save.seen = { ...save.seen, nearby: true };
      persist();
    }
    starting = true; foundName = ''; saidConnect = false; searchAt = performance.now();
    const p = asHost ? link.host(save.profile.nickname) : link.join(save.profile.nickname); // setzt link.role sofort: der Host sieht seinen Code gleich
    render();
    try { await p; } catch (e) { starting = false; return showError(e?.code); }
    starting = false;
    armHints();
    render();
  }
  // Hinweise nach NOTHING_MS (nichts gefunden) und 2 × NOTHING_MS (gefunden, Verbinden hängt); auch wenn der Partner geht und
  // der Gastgeber wieder wartet, sonst stünde „Noch nichts gefunden“ sofort da
  function armHints() {
    searchAt = performance.now(); foundName = '';
    clearTimeout(nothingTimer);
    nothingTimer = setTimeout(() => { render(); nothingTimer = setTimeout(render, NOTHING_MS); }, NOTHING_MS + 50);
  }
  // Fehler sagen, was zu tun ist; lässt er sich in den Android-Einstellungen beheben, mit Knopf dorthin
  function showError(code, quiet = false) {
    const text = ERR[code] || `Verbinden klappt gerade nicht (${clip(String(code || 'Fehler'), 40)}). ${link?.kind === 'online' ? 'Internet prüfen, dann nochmal.' : 'Bluetooth aus und wieder an, dann nochmal.'}`;
    const to = link?.kind === 'nearby' && FIX[code];
    if (code === 'connect') { // kommt bei jedem gescheiterten Versuch: je Suche nur einmal sagen
      if (!saidConnect) toast('Verbinden hat nicht geklappt, ich versuche es weiter. Beide das Spiel offen lassen.');
      saidConnect = true;
    } else if (quiet) toast(ERR[code] || `Verbindung: ${clip(String(code || 'Fehler'), 60)}`);
    else if (showing !== code) {
      showing = code;
      popup({ title: 'Das klappt so nicht', html: `<p>${esc(text)}</p>`, buttons: to ? [{ label: 'Später' }, { label: 'Einstellungen öffnen', primary: true }] : undefined })
        .then(i => { showing = null; if (to && i === 1) link.openSettings(to); });
    }
    render();
  }
  // Anderes PROTO: sagen, wer aktualisieren muss (theirs = PROTO des Partners); die APK gibt es nur mit Internet
  function versionPopup(theirs) {
    const newer = theirs > PROTO;
    popup({
      title: 'Andere Version',
      html: `<p>${newer ? 'Dein Mitspieler hat eine neuere App. Lad dir die neue herunter' : 'Dein Mitspieler hat eine ältere App und braucht die neue'} (geht nur mit Internet, also vor dem Flug).</p>`,
      buttons: newer ? [{ label: 'Später' }, { label: 'App herunterladen', primary: true }] : undefined,
    }).then(i => { if (newer && i === 1) location.href = APK; });
  }
  async function closeLink() {
    clearTimeout(nothingTimer);
    if (!link) return;
    if (link.state === 'connected') link.send({ t: 'leave' });
    closing = true;
    try { await link.close(); } finally { closing = false; }
  }
  async function exit() {
    await closeLink();
    link?.keepAwake(false);
    isOpen = false; them = null; game = null; race = null; lostBanner = false;
    onExit?.();
  }

  // ---------- Link-Ereignisse ----------
  function onConnected(e) {
    lostBanner = false; saidConnect = false;
    if (!e?.again || !them) { them = fresh(); mine.ready = false; }
    sendState(); // §6: nach dem Wiederverbinden alles neu (me, mode, pick)
    if (race) {
      race.rival.lost = false;
      if (race.mine) link.send({ t: 'rend', seed: race.seed, ...race.mine }); // könnte in der Funkstille verloren gegangen sein
      emitRace();
    }
    render();
  }
  function onLost() {
    lostBanner = true;
    if (race) { race.rival.lost = true; emitRace(); }
    render();
  }
  function onGone({ reason, theirs } = {}) {
    lostBanner = false;
    const n = partnerName(), left = them?.left, had = !!them;
    them = null; mine.ready = false;
    if (race && !race.done) { race.lost = true; race.rival.lost = true; settleRace(); }
    if (!closing && had) {
      if (reason === 'version') versionPopup(theirs);
      else if (reason === 'left' || left) toast(`${n} hat die Lobby verlassen.`);
      else if (reason === 'timeout') toast(`Verbindung zu ${n} weg.`);
      else toast(`${n} ist raus (App neu gestartet?).`);
    } else if (!closing && reason === 'version') versionPopup(theirs);
    if (!closing) armHints();
    render();
  }
  let laedt = null; // letzte Nachricht, die auf die Welt wartet
  function nachladen(m) {
    const erst = !laedt, l = link;
    laedt = m;
    if (!erst) return;
    toast('Die Strecke lädt noch. Einen Moment.');
    Promise.resolve(ladeMission?.()).catch(() => false).then(ok => {
      const n = laedt; laedt = null;
      if (link !== l || !inRoom()) return;
      if (ok && raceMission(n.missionId, 'race')) onMessage(n);
      else toast('Diese Strecke gibt es bei dir gerade nicht. Netz prüfen oder eine andere Mission wählen.');
    });
  }
  function sendState() {
    const save = getSave(), p = save.profile || {};
    link.send({ t: 'me', name: p.nickname || 'Trainer', avatar: p.avatar, level: save.trainerLevel || 1, version: VERSION });
    if (isHost()) link.send({ t: 'mode', mode, missionId });
    sendPick();
    if (isOpen) link.send({ t: globalThis.document?.hidden ? 'away' : 'back' }); // ein in der Funkstille verpasstes back kommt so nach
  }
  const sendPick = () => link?.send({ t: 'pick', team: mine.picks, ready: mine.ready, ...(mine.missing && { missing: mine.missing }) });

  function onMessage(m) {
    if (!them) them = fresh();
    // >>> jahr:m08-ibiza  Warum: Wählt der Gastgeber ein Rennen der Ibiza-Welt („Lobby-Rafting“), kennt der Gast es erst, wenn seine Welt geladen
    // ist (er kam vielleicht über das Profil). Dann lädt sie jetzt, und die Nachricht kommt danach noch einmal an. ladeMission() → Promise<bool>.
    if ((m.t === 'mode' || m.t === 'start') && !isHost() && m.mode === 'race' && typeof m.missionId === 'string' && m.missionId.startsWith('iw-')) {
      if (!raceMission(m.missionId, 'race')) return void nachladen(m);
      weltId = m.missionId;
    }
    // <<<
    switch (m.t) {
      case 'me':
        them.info = { name: clip(m.name) || 'Partner', avatar: RUETHER_BY_ID[m.avatar] ? m.avatar : 'christian', level: Math.max(1, Math.min(999, Math.floor(Number(m.level)) || 1)), version: clip(m.version, 12) };
        break;
      case 'mode': if (isHost() || !setMode(m.mode, m.missionId)) return; sendPick(); break;
      case 'pick':
        them.picks = cleanPicks(m.team, 3, mode !== 'duel'); // Anzahl prüft valid() gegen den Modus; Moshe nur in Quest-Modi
        them.ready = m.ready === true;
        them.missing = RUETHER_BY_ID[m.missing] ? m.missing : null;
        break;
      case 'start': { if (isHost() || game) return; const g = cleanStart(m); if (g) begin(g); return; }
      case 'leave': them.left = true; return;
      // Rennen: nur Nachrichten dieser Runde (seed aus start); ein nachgeschicktes rend der alten Runde wertet die neue nicht
      case 'rs':
        if (!race || race.his || m.seed !== race.seed) return;
        Object.assign(race.rival, { done: nat(m.done), total: nat(m.total), over: m.over === true, result: RESULTS.has(m.result) ? m.result : null });
        return emitRace();
      case 'rend':
        if (!race || race.his || race.done || m.seed !== race.seed) return;
        race.his = { result: RESULTS.has(m.result) ? m.result : 'fail', score: nat(m.score), timeMs: Number.isFinite(m.timeMs) && m.timeMs >= 0 ? m.timeMs : Infinity };
        Object.assign(race.rival, { over: true, result: race.his.result });
        return settleRace();
      default: return; // unbekannt (oder Modus-Nachricht): still verwerfen
    }
    render();
  }

  // ---------- Modus, Team, Bereit ----------
  // Modus/Mission setzen (Host: eigene Wahl, Gast: mode-Nachricht). Jede Änderung setzt „Bereit“ zurück.
  function setMode(md, mid) {
    if (!LIMIT[md]) return false;
    const list = ohneWelt(missionsFor(getSave(), md), weltId);
    mode = md;
    missionId = md === 'duel' ? null : (list.find(x => x.id === mid) || list[0]).id;
    mine.ready = false;
    if (them) them.ready = false;
    refreshPicks();
    return true;
  }
  function refreshPicks() {
    const save = getSave(), m = questMission(), quest = mode !== 'duel', has = uid => save.box.find(i => i.uid === uid) || (uid === 'moshe' && mosheUnlocked(save) ? mosheInst(save) : null);
    mine.missing = null;
    mine.chosen = mine.chosen.filter(has); // die Wahl bleibt beim Moduswechsel ganz, gekürzt wird nur, was gerade gilt
    if (mode === 'race' && m?.solo) {
      const inst = soloInst(save, m.solo);
      mine.picks = inst ? [pickOf(save, inst, true)] : [];
      if (!inst) mine.missing = m.solo;
    } else mine.picks = mine.chosen.filter(uid => quest || uid !== 'moshe').slice(0, LIMIT[mode]).map(uid => pickOf(save, has(uid), quest));
  }
  function chooseMode(md, mid) {
    if (!isHost() || game || (md === mode && (mid ?? missionId) === missionId)) return;
    if (!setMode(md, mid)) return;
    link.send({ t: 'mode', mode, missionId });
    sendPick();
    render();
  }
  function toggle(uid) {
    if (game || (mode === 'race' && questMission()?.solo)) return;
    mine.chosen = mine.chosen.slice(0, LIMIT[mode]); // wer hier wählt, nimmt die gekürzte Wahl dieses Modus
    const i = mine.chosen.indexOf(uid);
    if (i >= 0) mine.chosen.splice(i, 1); else if (mine.chosen.length < LIMIT[mode]) mine.chosen.push(uid); else return toast(`Höchstens ${LIMIT[mode]} Rüther.`);
    mine.ready = false;
    refreshPicks(); sendPick(); render();
  }
  function valid(picks, missing) {
    const m = questMission();
    if (missing || !picks.length || picks.length > LIMIT[mode]) return false;
    return !(mode === 'race' && m?.solo) || picks.every(p => p.id === m.solo);
  }
  const canStart = () => isHost() && link.state === 'connected' && !game && !!them?.info && mine.ready && them.ready
    && valid(mine.picks, mine.missing) && valid(them.picks, them.missing) && (mode === 'duel' || !!questMission());
  function toggleReady() {
    if (game || link.state !== 'connected' || !valid(mine.picks, mine.missing)) return;
    mine.ready = !mine.ready;
    sendPick(); render();
  }
  // Host würfelt Karte und Seed (§2.6) und schickt start; beide wechseln in den Modus
  function hostStart() {
    if (!canStart()) return;
    const save = getSave(), m = questMission();
    const msg = {
      t: 'start', mode, missionId: m?.id || null, setup: m ? pickSetup(m, Math.random) : null, seed: Math.floor(Math.random() * 4294967296) >>> 0,
      teams: { host: mine.picks, guest: them.picks },
      names: { host: { name: save.profile.nickname, avatar: save.profile.avatar }, guest: { name: them.info.name, avatar: them.info.avatar } },
    };
    const g = cleanStart(msg); // dieselbe Prüfung wie beim Gast: beide starten mit identischen Daten
    if (!g) return;
    if (!link.send(msg)) return toast('Verbindung weg.');
    begin(g);
  }
  function begin(g) {
    const role = link.role;
    game = { ...g, role, link, partner: g.names[role === 'host' ? 'guest' : 'host'] };
    mine.ready = false;
    if (them) them.ready = false;
    race = g.mode === 'race' ? { seed: g.seed, mine: null, his: null, lost: false, done: false, winner: null, rival: { name: game.partner.name, avatar: game.partner.avatar, done: 0, total: 0, over: false, result: null, lost: false } } : null;
    render();
    onStart?.(game);
  }

  // ---------- Rennen (§5) ----------
  const emitRace = () => { if (race) onRace?.({ ...race, rival: { ...race.rival } }); };
  // Entschieden, sobald beide rend da sind; Verbindung endgültig weg vor dem rend des Partners: ohne Wertung
  function settleRace() {
    emitRace();
    if (!race || race.done || !race.mine || !(race.his || race.lost)) return;
    race.done = true;
    const w = race.his ? raceWinner(race.mine, race.his) : null;
    race.winner = { a: 'me', b: 'them', draw: 'draw' }[w] || null; // bleibt: spätere onRace (lost, again) tragen den Sieger mit
    onRaceDone?.({ winner: race.winner, mine: race.mine, his: race.his, rival: { ...race.rival } });
  }

  // ---------- Zeichnen ----------
  const face = (id, rarity = 'normal') => `<span class="frame r-${RARITY_BY_ID[rarity] ? rarity : 'normal'}"><img src="${sprite(id)}" alt=""></span>`;
  const player = (p, ready) => `<div class="mp-p${ready ? ' ready' : ''}">${face(p.avatar)}<b>${esc(p.name)}</b><span class="sub">Trainer Lv. ${p.level}</span><span class="mp-tag">${ready ? 'bereit' : '&nbsp;'}</span></div>`;
  const teamRow = picks => `<div class="mp-row">${picks.map(p => `<div class="mp-mini">${face(p.id, p.rarity)}<span class="mp-lv">Lv. ${p.level}</span></div>`).join('')}</div>`;
  function render() {
    const save = getSave(), st = link?.state || 'idle', host = isHost();
    const step = inRoom() ? 'room' : st === 'hosting' || st === 'joining' || starting ? 'wait' : 'start';
    $('.mp-start').classList.toggle('hidden', step !== 'start');
    $('.mp-wait').classList.toggle('hidden', step !== 'wait');
    $('.mp-room').classList.toggle('hidden', step !== 'room');
    $('.mp-foot').classList.toggle('hidden', step !== 'room');
    $('.mp-how').textContent = HINT[link?.kind || 'local'];
    if (save.profile) $('.mp-me-face').src = sprite(save.profile.avatar);
    // v13: Weg-Segment, Hero-Text und Codefeld je Weg; die APK-Karte nur im Weg nearby im Browser (sofort beim Wegwechsel)
    const online = link?.kind === 'online';
    el.classList.toggle('mp-web', way === 'nearby' && appOnly(link?.kind, location.search));
    for (const b of el.querySelectorAll('.mp-way-btn')) { b.classList.toggle('on', b.dataset.way === way); b.setAttribute('aria-pressed', String(b.dataset.way === way)); }
    $('.mp-hero-text').textContent = HERO[way];
    $('.mp-room-code').classList.toggle('hidden', way !== 'online');
    if (step === 'wait') {
      const joining = st === 'joining' || (!host && starting);
      const who = joining ? 'Spiel eröffnen' : 'Beitreten';
      $('.mp-wait-title').textContent = starting ? 'Einen Moment …' : joining ? (foundName ? `Gefunden: ${foundName}. Verbinde …` : online ? `Suche Raum ${room} …` : 'Suche Spiel …') : 'Warte auf Mitspieler …';
      $('.mp-wait-code').classList.toggle('hidden', !(online && host && room)); // der Code steht beim Gastgeber groß, zum Vorlesen
      $('.mp-wait-code').textContent = online && host ? room || '' : '';
      $('.mp-share').classList.toggle('hidden', !(online && host && room));
      const t = performance.now() - searchAt, slow = !starting && t > NOTHING_MS && (!foundName || t > 2 * NOTHING_MS);
      $('.mp-wait-sub').textContent = !slow ? `Dein Gegenüber tippt auf ‚${who}‘. ${HINT[link.kind]}`
        : online ? (foundName ? 'Verbinden dauert zu lange. Beide auf ‚Abbrechen‘, neuer Code. Im Mobilfunk klappt die Direktverbindung manchmal nicht.'
          : joining ? 'Noch nichts gefunden. Code richtig? Hat dein Mitspieler Internet und auf ‚Spiel eröffnen‘ getippt?'
          : 'Noch niemand da. Hat dein Mitspieler Internet und den Code richtig eingetippt?')
        : foundName ? 'Verbinden dauert zu lange. Beide auf ‚Abbrechen‘ tippen, Bluetooth aus und wieder an, dann neu verbinden.'
        : `Noch nichts gefunden. Hat dein Mitspieler die neue App (${VERSION}) offen und auf ‚${who}‘ getippt? Im Browser geht es nicht. Bluetooth an?`;
    }
    if (step !== 'room') return;
    const p = save.profile || {}, info = them?.info, n = partnerName();
    $('.mp-banner').classList.toggle('hidden', !lostBanner);
    const meCard = { name: p.nickname || 'Ich', avatar: p.avatar, level: save.trainerLevel || 1 };
    setHtml($('.mp-players'), player(meCard, mine.ready) + '<span class="mp-and">&amp;</span>'
      + (info ? player(info, them.ready) : '<div class="mp-p"><span class="frame r-normal"><img src="sprites/unknown.png" alt=""></span><b>…</b><span class="sub">verbindet</span><span class="mp-tag">&nbsp;</span></div>'));
    $('.mp-code-text').textContent = !link.code ? 'Verbunden.' : link.kind === 'online' ? `Raum ${link.code}` : `Code ${link.code}, steht bei euch beiden dasselbe?`;
    const vOther = info?.version && info.version !== VERSION;
    $('.mp-version').classList.toggle('hidden', !vOther);
    if (vOther) $('.mp-version').textContent = `Ihr habt verschiedene Versionen (${VERSION} / ${info.version}). Lieber beide aktualisieren.`;
    // Modus: nur der Host wählt, der Gast sieht die Wahl live
    const tag = host && !game ? 'button' : 'div';
    setHtml($('.mp-modes'), MODES.map(x => `<${tag} class="mp-mode${x.id === mode ? ' on' : ''}" data-mode="${x.id}"${tag === 'button' ? ` aria-pressed="${x.id === mode}"` : ''}>${ico(x.icon)}<span><b>${esc(x.name)}</b><span class="sub">${esc(x.text)}</span></span></${tag}>`).join('')
      + (host ? '' : `<p class="hint">${esc(n)} wählt den Modus.</p>`));
    const list = ohneWelt(missionsFor(getSave(), mode), weltId);
    $('.mp-mission-box').classList.toggle('hidden', !list.length);
    setHtml($('.mp-missions'), list.map(m => `<${tag} class="mp-mission${m.id === missionId ? ' on' : ''}" data-id="${m.id}"><b>${esc(m.name)}</b><span class="sub">${esc(m.place)} · ${esc(m.objective.label)}${m.solo ? ` · Solo: ${esc(ruether(m.solo))}` : ''}</span></${tag}>`).join(''));
    // Eigenes Team: echte Gesichter mit Seltenheitsrahmen und Level, Reihenfolge als Etikett darunter (nichts liegt auf dem Gesicht)
    const solo = mode === 'race' && questMission()?.solo;
    $('.mp-count').textContent = solo ? 'Solo' : `${mine.picks.length}/${LIMIT[mode]}`;
    let mineHtml;
    if (solo && mine.missing) mineHtml = `<p class="mp-missing">Du hast noch keinen ${esc(ruether(mine.missing))}.</p>`;
    else if (solo) mineHtml = `${teamRow(mine.picks)}<p class="hint">Solo-Mission: ${esc(ruether(solo))} geht allein, dein stärkstes Exemplar.</p>`;
    else if (!save.box.length) mineHtml = '<p class="mp-missing">Fang erst einen Rüther.</p>';
    else {
      const order = uid => { const i = save.team.indexOf(uid); return i < 0 ? 9 : i; };
      const insts = [...save.box].sort((a, b) => order(a.uid) - order(b.uid) || rank(b.rarity) - rank(a.rarity) || b.level - a.level);
      if (mode !== 'duel' && mosheUnlocked(save)) insts.push(mosheInst(save)); // v13: Moshe zuletzt, nur Koop/Rennen
      mineHtml = `<div class="mp-grid">${insts.map(i => {
        const k = mine.chosen.slice(0, LIMIT[mode]).indexOf(i.uid);
        return `<button class="mp-pick${k >= 0 ? ' on' : ''}" data-uid="${esc(i.uid)}" aria-pressed="${k >= 0}" aria-label="${esc(ruether(i.id))} Lv. ${i.level}">${face(i.id, i.rarity)}<span class="mp-lv">${k >= 0 ? `${k + 1} · ` : ''}Lv. ${i.level}</span></button>`;
      }).join('')}</div>`;
    }
    setHtml($('.mp-mine'), mineHtml);
    $('.mp-their-title').textContent = `Team von ${n}`;
    setHtml($('.mp-theirs'), them?.missing ? `<p class="mp-missing">${esc(n)} hat noch keinen ${esc(ruether(them.missing))}.</p>`
      : them?.picks.length ? teamRow(them.picks) : `<p class="hint">${esc(n)} wählt noch …</p>`);
    // Fuß: Bereit (beide), Start (nur Host, wenn beide bereit und beide Teams gültig)
    const ok = valid(mine.picks, mine.missing), ready = $('.mp-ready'), goBtn = $('.mp-go');
    ready.disabled = !!game || st !== 'connected' || !ok;
    ready.classList.toggle('on', mine.ready);
    ready.textContent = mine.ready ? 'Bereit!' : 'Bereit';
    goBtn.classList.toggle('hidden', !host);
    goBtn.disabled = !canStart();
    $('.mp-status').textContent = st === 'lost' ? 'Verbindung weg …' : !info ? 'Verbinde …' : game ? 'Runde läuft …'
      : !ok ? (mine.missing ? 'Dir fehlt der Rüther.' : 'Wähl dein Team.')
      : host ? (canStart() ? 'Beide bereit. Los!' : !them.ready ? `Warte auf ${n} …` : !mine.ready ? `${n} ist bereit.` : `${n}s Team passt nicht.`)
      : mine.ready ? `${n} startet gleich.` : them.ready ? `${n} ist bereit.` : 'Tipp auf Bereit, wenn dein Team steht.';
  }

  // ---------- Eingaben ----------
  el.addEventListener('click', async e => {
    const t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.classList.contains('back')) {
      if (inRoom()) {
        const i = await popup({ title: 'Trennen?', html: `<p>Die Verbindung zu ${esc(partnerName())} wird getrennt.</p>`, buttons: [{ label: 'Bleiben' }, { label: 'Trennen', danger: true }] });
        if (i !== 1) return;
      }
      return exit();
    }
    if (t.classList.contains('mp-apk')) { location.href = APK; return; }
    if (t.classList.contains('mp-way-btn')) { if (inRoom() || starting) return; way = t.dataset.way === 'nearby' ? 'nearby' : 'online'; makeLink(); return render(); }
    if (t.classList.contains('mp-share')) { // wie onShare in app.js, ohne URL: der Code steht nie in einem Link
      const text = `Rüther GO, Zusammen spielen über Internet. Raumcode: ${room}`;
      try { if (navigator.share) await navigator.share({ title: 'Rüther GO', text }); else { await navigator.clipboard.writeText(text); toast('Code kopiert.'); } } catch { /* abgebrochen */ }
      return;
    }
    if (t.classList.contains('mp-host')) return go(true);
    if (t.classList.contains('mp-join')) return go(false);
    if (t.classList.contains('mp-cancel')) { await closeLink(); return render(); }
    if (t.classList.contains('mp-leave')) return exit();
    if (t.classList.contains('mp-mode')) return chooseMode(t.dataset.mode, null);
    if (t.classList.contains('mp-mission')) return chooseMode(mode, t.dataset.id);
    if (t.classList.contains('mp-pick')) return toggle(t.dataset.uid);
    if (t.classList.contains('mp-ready')) return toggleReady();
    if (t.classList.contains('mp-go')) return hostStart();
  });
  $('.mp-room-code').addEventListener('keydown', e => { if (e.key === 'Enter') go(false); }); // „Los“ auf der Handytastatur = Beitreten
  // §2/§6: App im Hintergrund bzw. zurück (Duell und Koop pausieren beim Host)
  document.addEventListener('visibilitychange', () => {
    if (isOpen && link?.state === 'connected') link.send({ t: document.hidden ? 'away' : 'back' });
  });

  return {
    open(wahl = null) {
      makeLink();
      $('.mp-apk').classList.toggle('hidden', /iPhone|iPad|iPod/.test(globalThis.navigator?.userAgent || '')); // iPhone: keine APK anbieten
      isOpen = true;
      link.keepAwake(true);
      if (!inRoom()) { them = null; game = null; mine.ready = false; mine.chosen = getSave().team.slice(0, LIMIT[mode]); refreshPicks(); weltId = wahl?.missionId || null; if (wahl) setMode(wahl.mode, wahl.missionId); else if (mode === 'race') setMode(mode, missionId); /* ibiza:missionen */ }
      el.querySelector('.mp-scroll').scrollTop = 0;
      render();
    },
    back() {
      game = null; mine.ready = false;
      refreshPicks(); // Level können gestiegen sein
      if (link?.state === 'connected') sendPick();
      render();
    },
    progress(p) {
      if (game?.mode === 'race' && race && p && link.state === 'connected') link.send({ t: 'rs', seed: race.seed, done: p.done, total: p.total, over: !!p.over, result: p.result || null });
    },
    raceEnd(r) {
      if (!race || race.mine) return;
      race.mine = { result: RESULTS.has(r?.result) ? r.result : 'fail', score: nat(r?.score), timeMs: nat(r?.timeMs) };
      link.send({ t: 'rend', seed: race.seed, ...race.mine });
      settleRace();
    },
  };
}
