// Haunebu-Quests: Kommando-Ansicht wie Commandos 2 (Spec §5.5). Canvas-Draufsicht mit 32-px-Kacheln, HUD als DOM.
// createQuestScreen({ el, onEnd }) -> { start({ mission, setup, team, fighters, loadouts, rng, tutorial }), stop(), send(cmd), debug() }
//   mission: Objekt oder id; setup: { layoutId, variantId, mirror, seed } (leer = gewürfelt; variant geht noch als Kompatibilität).
//   fighters: makeFighter-Kampfwerte (oder team als Exemplare { id, rarity, level, uid }), 1–3; bei mission.solo das stärkste Exemplar.
//   loadouts[i]: [{id, level}, {id, level}, {id, level}|null] je Kämpfer (progress.loadoutFor), geht als team[i].loadout an createQuest.
//   tutorial: erzwingen/aus. send(cmd): Befehl an die Engine samt Animationen, liefert die Events (Debug „Stefan ruft“: send({ type: 'catch' })).
//   onEnd(questSummary + { text, team, setup, kieser, fine }) genau einmal: nach Abheben, Scheitern oder Aufgeben (result 'success'|'fail'|'abort').
// v9: Kieser- und Erwischt-Cutscene als DOM-Overlay (.q-cut), Minikarte (.q-mini) ab 41 Kacheln Breite.
// v10: 3 Fähigkeiten je Rüther mit Stufen-Punkten, Abklingzeit und Ladungen (Leiste und Kreismenü); Zielmodi in Schritten
// (aim.first = erste Wahl): Tür/Gegner/Tresor aus abilityTargets, Punkt, self mit Bestätigen, Wache→Punkt, Punkt→Punkt,
// Punkt→Richtung, Gesicht+Start→Ziel. Animationen für alle 25, Gegnerzustände (state 'task') und platzierte Objekte (st.effects).
// Schleife: feste 50-ms-Logik (engine.tick) mit Aufholen, rAF-Zeichnen mit Interpolation zwischen den Schritten.
// Befehle gehen sofort per tick(st, 0, [cmd]) an die Engine, auch in der taktischen Pause.
// Uhren: gt = Spielzeit (steht in der Pause, treibt Effekte, Würfe, Blasen), rt = echte Zeit (Auswahl-Puls, Untertasse, Abspann).
// Bedienung: Antippen wählt/läuft/interagiert, Doppeltipp auf einen Rüther = Kreismenü, Zielmodus mit Reichweite, Ziehen = Kamera,
// Zwei-Finger-Zoom und ±. Sounds: vorhandene sfx plus step/alarm/steal/gas (audio.js; unbekannte Namen sind stumm).
// v11 (Spec Mehrspieler §4/§5): createQuestScreen({ el, onEnd, onProgress }) -> { start, stop, send, setRival, debug }.
//   start({ …, coop: { link, role: 'host'|'guest', partner: { name, avatar } } }): Koop mit bis zu 4 Einheiten (fighters erst Host,
//   dann Gast, je mit owner). Host rechnet wie sonst und schickt alle 200 ms qs; der Gast tickt nie, schickt Befehle als qc (coop.js).
//   onProgress({ done, total, min, timeMs, alarm, over, result }) höchstens 1× pro s und beim Ende (Rennen);
//   setRival({ name, avatar, done, total, over, result, lost? } | null): Gegner-Chip in der oberen Leiste.
// v18 (Weihnachten): start({ …, festive, speedMult }): festive = Weihnachtsdeko über den alten Figuren (Mützen, Lichterketten, Pullis),
//   speedMult = Tempo-Faktor der eigenen Einheiten. Event-Missionen (advent-missions.js) per id oder Objekt; neue Schauplätze, Winter,
//   Objekte aus der Legende, Festquatschen, Weck-Leiste, Ofen-Uhr, Takt, Seife, Türen. onEnd: result auch 'half', dazu cost und caught.
import { faellig, tippsVon, lesezeit } from './tipps.js'; // ibiza:missionen
import { createQuest, tick, canExtract, visibleCone, abilitiesFor, abilityTargets, tratschMeet, questSummary, questSnapshot, applyQuestSnapshot, packEvents, maxUnitsOf, objBild, ABILITIES, EVENT_ABILITIES, ENEMY_TYPES } from './engine.js';
import { MISSION_BY_ID, MELEE_HINT } from './missions.js';
import { EVENT_BY_ID } from './advent-missions.js';
import { createDelta, COOP, cleanCmd, cleanSummary } from './coop.js';
import { RACE } from './race.js';
import { lifeDraw } from './ibiza-life.js';
import { ladeLeute, createLeute, kartenId } from './ibiza-leute.js';
import { weatherAt, loadField, setField, depthAt, floodDraw, rainDraw, wadeDraw, skyDraw, forceToggle, forceState } from './ibiza-weather.js';
import { doorEditor, buildingDoors, tippWeite } from './ibiza-doors.js';
// >>> ibiza:missionen  Warum: Bild der Flut-Bausteine (flut.js): Wasser auf Innenkarten, Regen in Missionen, Tore, Last, Böen, Charter-Haunebu
import { kartenEbene, kartenKlein, STAND } from './boden.js';
import { spurAn, spurSchalten } from './spur.js';
import { missionsWetter, flutFeld, hoehen, weltPegel, flutMale, flutOben, flutEvent, unsichtbar as verschwunden, haunebuDa, traegtLast, wegweiser } from './flut.js';
import { treffer, blickpunkt, amRand, antippbar, amZiel } from './tippen.js';
// <<<
import { pickVideo, videoSrc, mountVideo, warmVideo, SKIP_MS, SAFETY_MS } from './video.js';
import { makeFighter } from '../battle.js';
import { now as eventNow } from '../clock.js'; // Wetter der Ibiza-Welt: Event-Uhr wie die Welt selbst
import { RUETHER_BY_ID, QUEST_UNITS, portraitOf } from '../data.js';
import { QUEST_SATS } from '../progress.js';
import { sfx, haptic } from '../audio.js';
import { banner } from '../fx.js';
import { popup, esc } from '../ui.js';
import { TILE, INK, PAPER, GOLD, THEMES, BLUE_FIRE, loadImg, img, variant, paintMap, blitMap, paintMini, doorHoriz, drawDoor, faceFrame, bitmap, bubble, dither, hash, flames, smoke, mug, fountain, swatter,
  zigzag, phone, eye, suit, glitchFace, wifi, scold, puddle, fan, book, queue,
  lampGlow, fuseSpark, placeholder, lightString, steam, snowfall, parcel, santaHat, lightRing, sweater, foeFace, nuggetColor, repaintTiles } from './draw.js';

const STEP = 50, MAX_CATCHUP = 1500;
// Karten des Resorts: gebacken unter art/ibiza (js/quest/ibiza.js, js/quest/karten/). Nur dort stehen die Statisten des Resorts, und nur dort
// bleibt der Tipp aufs Gebäude bei den 45 Feldern, mit denen Resort und Stadt gemessen sind. Jede andere Karte (die zweite Welt) rechnet ihn
// auf ihren Maßstab um und hat keine Statisten des Resorts.
const imResort = M => /^art\/ibiza(\/|$)/.test(M?.bake?.dir || '');
const ZOOMS = [0.6, 0.8, 1, 1.25, 1.6, 2], ZOOM_MIN = 0.5, ZOOM_MAX = 2.4;
const TUT_KEY = 'ruether-go-quest-tut';
const DOUBLE_MS = 350, DOUBLE_PX = 30, DRAG_PX = 10, SPREAD = 0.9; // SPREAD: Mindestabstand der Gesichter in Kacheln (Gesicht 28 px)
const RING_UP = 30; // Kreismenü: Abstand der oberen Plätze über der Rüther-Mitte (Gesicht bis Zoom 2 frei)
const RING_W = [78, 100]; // Kreismenü: Abstand der Seitenplätze, weiter raus, wenn ein Teamkamerad drunter läge
const SUS_BAR = new Set(['patrol', 'suspicious', 'investigate', 'distracted']); // Misstrauens-Balken nur bei eingeschaltetem Kegel
const face = id => portraitOf(id) || (id === 'maita' ? 'sprites/maita.png' : 'sprites/unknown.png'); // maita: Gegnerfigur der Krämer-Missionen, kein Rüther // Koop: ids kommen auch vom Host (Spec §0), nur bekannte (Rüther und Moshe, v13)
const fxArt = n => `art/fx-${n}.png`;
const short = id => id[0].toUpperCase() + id.slice(1); // „Onkel Micha“ → Micha
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const angDiff = (a, b) => { const d = (b - a) % (2 * Math.PI); return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; };
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const GOAL_ART = { steal: 'art/q-coin.png', sabotage: 'art/q-saucer.png', fetch: 'art/q-ps3.png', unplug: 'art/q-plug.png', valve: 'art/q-valve.png', ignite: 'art/q-tree.png' };
const FACE_LEFT = new Set(['dackel']); // Sprite schaut nach links: Spiegeln umgekehrt
const KIESER_LINES = [['bernd', 'Erst Kieser, dann Kaffee!'], ['viktor', 'Ich wollte doch nur nicht duschen …'], ['bernd', 'Danach bin ich so breit, ich pass durch keine Tür mehr!']];
const NEW_GOAL = new Set(['tore', 'koffer', 'do', 'bring', 'reach', 'laps', 'flee', 'teller']); // v18: zählen gegen min (Jahr 2027: Teller loswerden)
const HATS = new Set(['pinguin', 'dackel']), PULLIS = new Set(['berater']); // festive
const MINI_W = 40; // Minikarte ab mehr als 40 Kacheln Breite
const fmt = n => (Number(n) || 0).toLocaleString('de-DE'); // landet in innerHTML: nie fremder Text (Koop-Events)
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const whose = n => (/[sßxz]$/i.test(n) ? `${n}’` : `${n}s`); // „Papas Rüther“, „Klaus’ Rüther“
const THROWN = { boeller: 'art/q-boeller.png', can: fxArt('beer-can'), mms: fxArt('mms'), controller: fxArt('controller'), phone: 'art/q-phone.png', queue: 'art/ab-schlange.png' };
const MMS = ['#B03B2B', '#3F8EF5', '#5BB55A', '#F2C94C', '#E0A52B', '#7A4A2A'];
const RED = '#E0634C', GREEN = '#5BB55A', TEAL = '#3FC1B0', AMBER = '#E0A52B', PINK = '#F29BC8', LILAC = '#C77DFF', SKY = '#9fd0ea';
const NOISE = { fizz: { c: '#9AA0A6', t: 'Pfffft …' }, work: { c: AMBER, t: 'RATSCH!' }, bang: { c: RED, t: '' }, clink: { c: SKY, t: 'KLIRR!' }, can: { c: AMBER, t: 'SCHEPPER!' }, alarmanlage: { c: RED, t: 'PIEP PIEP PIEP' }, tuer: { c: PAPER, t: 'KNARZ!' }, familie: { c: GOLD, t: 'RÜTHER!' } };
const STUN_TXT = { boeller: 'benommen', kontrolle: 'Kontrolle!', controller: 'KLONK!', hack: 'Firmware 0.0.1', slip: 'RUTSCH!', lizenz: 'ERROR 0x70!', liest: 'liest den Investment-Code', finger: 'verwirrt' }; // Blase sagt den Rest (WLAN: Blase und blinkendes „kein Netz“)
const VIDEO_SAYS = ['Ist das echt?', 'Warum blinzelt er nie?', 'Wo ist der Sportwagen?', 'Ich schreib mal CODE.']; // v13: Wachen vor Moshes neuem Video
// v10: Zielmodus-Hinweise je Schritt (Wahl 0 bzw. 1) und wiederkehrende Sprüche (Schimpfen, Streiten)
const HINT = {
  door: ['Verschlossene Tür antippen'], point: ['Ziel wählen: Punkt antippen'], enemy: ['Ziel wählen: Gegner antippen'],
  vaultOrDrone: ['Tresor oder Drohne antippen'], self: ['Kreis = Reichweite. Tippen zum Auslösen'], selfNoR: ['Tippen oder Los! zum Auslösen'],
  enemyThenPoint: ['Wache antippen', 'Zielpunkt antippen'], pointThenPoint: ['Startpunkt antippen', 'Ziel wählen: Hier zieht die Horde hin'],
  pointDir: ['Punkt antippen', 'Richtung tippen: quer oder längs'], teammatePoint: ['Gesicht wählen, dann Startpunkt antippen', 'Zielpunkt antippen: Dahin läuft die Kopie'], teammatePointSolo: ['Startpunkt antippen'],
};
const LIST = new Set(['door', 'enemy', 'vaultOrDrone']); // Ziel aus abilityTargets
const selfR = ab => ab.r ?? ab.range ?? ab.sendR; // Kreis bei self (VP erst ab Stufe 3: „Gehen Sie mal zum Tor!“)
const SCOLD = ['Wie siehst du denn aus?', 'Zieh dir mal eine Jacke an!', 'Und wann räumst du dein Zimmer auf?', 'So hab ich dich nicht erzogen!', 'Ruf mal wieder an!'];
const QUARREL = ['Die Grillzange war meine!', 'Du hast doch angefangen!', 'Und dein Vorzelt ist auch hässlich!', 'Das sag ich dem Chef!'];
const KURS = ['+7 %', '+12 %', '+70 %', '−3 %', '+21 %'], DEPOT = ['−80 %', '−99 %', 'MARGIN CALL', '−42 %'];
const DISGUISE_END = { zeit: 'Auftritt vorbei', klau: 'Tarnung aufgeflogen!', angriff: 'Tarnung weg!' };
const TUT = [
  { at: 'team', text: 'Tipp auf ein Gesicht, um einen Rüther zu wählen. „Alle“ wählt das ganze Team.' },
  { at: 'stage', text: 'Tipp auf den Boden: Er läuft hin. Die gestrichelte Linie zeigt seinen Weg.' },
  { at: 'powers', text: 'Unten stehen seine 3 Fähigkeiten. Doppeltipp auf einen Rüther öffnet das Kreismenü.' },
];
const ART = [
  'art/q-coin.png', 'art/q-sack.png', 'art/q-vault.png', 'art/q-saucer.png', 'art/q-ps3.png', 'art/q-plug.png', 'art/q-valve.png', 'art/q-tree.png', 'art/q-pad.png', 'art/fx-haunebu.png', 'art/fx-tractor-beam.png',
  ...new Set(Object.values(ENEMY_TYPES).filter(t => t.sprite).map(t => `art/${t.sprite}.png`)), ...Object.values(ABILITIES).map(a => a.icon), ...Object.values(EVENT_ABILITIES).map(a => a.icon), ...Object.values(THROWN),
  fxArt('chart-up'), fxArt('wallet'), fxArt('bags'), 'art/q-sign.png', 'art/q-kids.png', 'art/q-box.png', face('christian'), face('micha'), face('hildegard'),
];

const HTML = `
<div class="q-top wood">
  <div class="q-goal"><img class="q-goal-ico" alt=""><span class="q-goal-label"></span><b class="q-goal-n"></b></div>
  <b class="q-time">0:00</b>
  <div class="q-alarm"><span>Alarm</span><div class="bar"><div class="fill"></div></div><b class="q-note hidden"></b></div>
  <div class="q-rival hidden"><span class="q-rival-tag">Rennen</span><img alt=""><span class="q-rival-name"></span><b class="q-rival-n"></b></div>
  <div class="q-x hidden">
    <span class="q-oven hidden"><i></i><b>Ofen</b><span class="bar"><span class="fill"></span></span></span>
    <span class="q-strikes hidden"><b></b></span>
    <span class="q-wake hidden"><b>Zzz</b><span class="bar"><span class="fill"></span></span></span>
    <span class="q-wake q-meter hidden"><b></b><span class="bar"><span class="fill"></span></span></span>
    <span class="q-wake q-light hidden"><b>Licht</b><span class="bar"><span class="fill"></span></span></span>
    <span class="q-takt hidden"><i></i><b></b><span class="bar"><span class="fill"></span></span></span>
  </div>
</div>
<div class="q-stage">
  <div class="q-bild"><div class="q-karte" aria-hidden="true"></div><canvas class="q-nass hidden"></canvas><div class="q-karte" aria-hidden="true"></div><canvas class="q-cv"></canvas><div class="q-karte" aria-hidden="true"></div><canvas class="q-licht hidden" aria-hidden="true"></canvas><canvas class="q-himmel hidden" aria-hidden="true"></canvas><canvas class="q-cv q-cv2 hidden"></canvas></div>
  <div class="q-edge"></div>
  <div class="q-fx"></div>
  <div class="q-zoom"><button class="q-zin" aria-label="Näher ran">+</button><button class="q-zout" aria-label="Weiter weg">−</button><button class="q-mapbtn hidden">Karte</button><button class="q-spurbtn hidden" aria-label="Spur zum Ziel an oder aus">Spur</button><button class="q-doorbtn hidden">Türen</button><button class="q-wxbtn hidden">Regen</button></div>
  <div class="q-mini hidden"><div class="q-mini-box panel"><div class="q-mini-karte"><canvas class="q-mini-cv"></canvas></div><p>Tipp auf die Karte: Die Kamera springt hin.</p><button class="q-mini-x">Zurück</button></div></div>
  <div class="q-cut hidden"></div>
  <div class="q-paused hidden">Pause · Befehle gehen trotzdem</div>
  <button class="q-regeln hidden">Regeln nachlesen</button>
  <div class="q-aim hidden"><span class="q-aim-ico"></span><span class="q-aim-hint"></span><button class="q-aim-x">Abbrechen</button><p class="q-aim-txt"></p><div class="q-aim-opts"></div></div>
  <div class="q-msg hidden"></div>
  <div class="q-ring hidden"></div>
  <div class="q-tut hidden"><p></p><button>OK</button></div>
  <button class="q-tipp hidden"><b>Neu</b><span></span></button>
  <div class="q-card panel hidden"></div>
  <div class="q-stamp hidden"><b></b><p></p><span>Tippen für weiter</span></div>
</div>
<div class="q-bottom wood">
  <div class="q-row"><div class="q-team"></div><div class="q-powers"></div></div>
  <div class="q-row q-ctrl"><button class="q-pause">Pause</button><button class="q-soap hidden">Seife</button><button class="q-throw hidden">Werfen</button><button class="q-extract primary" disabled>Abheben</button><button class="q-quit danger">Aufgeben</button></div>
</div>`;

export function createQuestScreen({ el, onEnd, onProgress, onPortal, world = null }) {
  // >>> ibiza:welt  Weltebene der Ibiza-Welt (js/ibiza/welt.js, docs/ibiza-welt.md): world.betritt(st, weltApi) liefert für eine
  // Ibiza-Karte { takt, male, schirm, tipp, verlaesst }, sonst null. Ohne world (alle anderen Missionen) ändert sich nichts.
  let welt = null, leute = null, schirme = null; // schirme: Sonnenschirme der Außenkarte gehen auf und zu (js/ibiza/bild/schirme.js)
  // <<<
  let eventRun = false; // v20: Event-Mission (Türchen, Weihnachten, Neujahr): ohne Haunebu
  el.classList.add('q-screen');
  el.innerHTML = HTML;
  const $ = s => el.querySelector(s);
  const stage = $('.q-stage'), karten = [...$('.q-bild').querySelectorAll('.q-karte')].map((el, i) => kartenEbene(el, ['base', 'obj', 'top'][i])), cv = $('.q-cv'), cv2 = $('.q-cv2'), cvNass = $('.q-nass'), gNass = cvNass.getContext('2d'), gUnten = cv.getContext('2d'), gOben = cv2.getContext('2d'), fxLayer = $('.q-fx'), edge = $('.q-edge');
  let g = gUnten; // je Bild: erst unter, dann über den Kronen
  const goalIco = $('.q-goal-ico'), goalLabel = $('.q-goal-label'), goalN = $('.q-goal-n'), timeEl = $('.q-time');
  const alarmBox = $('.q-alarm'), alarmFill = $('.q-alarm .fill');
  const teamEl = $('.q-team'), powersEl = $('.q-powers'), pauseBtn = $('.q-pause'), extractBtn = $('.q-extract'), quitBtn = $('.q-quit');
  const aimEl = $('.q-aim'), aimOpts = $('.q-aim-opts'), pausedEl = $('.q-paused'), msgEl = $('.q-msg'), ringEl = $('.q-ring'), tutEl = $('.q-tut'), tippEl = $('.q-tipp'), regelnEl = $('.q-regeln'), cardEl = $('.q-card'), stampEl = $('.q-stamp');
  const xEl = $('.q-x'), ovenEl = $('.q-oven'), strikesEl = $('.q-strikes'), wakeEl = $('.q-wake'), meterEl = $('.q-meter'), lightEl = $('.q-light'), taktEl = $('.q-takt'), soapBtn = $('.q-soap');
  let festive = false, brokenN = 0; // v18
  const throwBtn = $('.q-throw'); let throwArm = -1, flashAt = -1e9; // v19: Blindgänger werfen (Einheit wartet auf das Ziel), Blitz beim Böller
  const noteEl = $('.q-note'), mapBtn = $('.q-mapbtn'), spurBtn = $('.q-spurbtn'), miniEl = $('.q-mini'), miniCv = $('.q-mini-cv'), cutEl = $('.q-cut'), rivalEl = $('.q-rival');

  // >>> ibiza:missionen  Die Ansicht zum Haken mission.regie (js/quest/engine.js), alles optional, V = Zeichenwerkzeuge:
  //   male(ebene, st, V): 'boden' (unter den Figuren), 'figuren' (über den Gegnern, unter den Rüthern), 'gruppe' (über den Rüthern), 'oben' (auch über
  //   Baumkronen), alles in Weltpixeln, und 'schirm' in Bildschirmpixeln · objekt(o, x, y, V) → true = statt des Legenden-Bilds gemalt
  //   ereignis(e, V) → true = Engine-Ereignis selbst beantwortet · leiste(st) → { text, k, low } (mit mission.meter) · auftrag(st) = Aufgabentext
  //   knopf(st, u) → { text, cmd }: Knopf, der den Befehl { type: 'regel', …cmd } schickt · gegnerTipp(st, e) → Befehl bei Tipp auf eine Figur
  //   tippbar(o) → false = fängt keine Tipps ab · tipp(sx, sy, st) in Bildschirmpixeln: { x, y } = dorthin laufen, { obj } = Objekt benutzen, true = erledigt
  //   sofort: Fähigkeiten ohne Zielwahl · bilder, gesichter: vorladen
  const regelBtn = document.createElement('button'); regelBtn.className = 'q-regel hidden'; soapBtn.after(regelBtn);
  const V = { get g() { return g; }, TILE, get st() { return st; }, get rt() { return rt; }, get gt() { return gt; }, get vw() { return vw; }, get vh() { return vh; }, get zoom() { return zoom; }, get auswahl() { return sel; },
    get feld() { const a = vw / 2 / zoom / TILE, b = vh / 2 / zoom / TILE, x = cam.x / TILE, y = cam.y / TILE; return { x0: Math.max(0, Math.floor(x - a)), y0: Math.max(0, Math.floor(y - b)), x1: Math.min(st.w - 1, Math.ceil(x + a)), y1: Math.min(st.h - 1, Math.ceil(y + b)) }; }, // sichtbare Felder
    img, face, faceFrame, pixelText, bitmap: (...a) => bitmap(g, ...a), gesicht: (id, x, y, s) => faceFrame(g, img(face(id)), x, y, s, 'normal'), sprite: (...a) => sprite(...a), objArt: (...a) => objArt(...a), shadow: (...a) => shadow(...a), label: (...a) => label(...a), circle: (...a) => circle(...a), bar: (...a) => bar(...a),
    pos: e => pos(e), upos: u => upos(u), toScreen: (...a) => toScreen(...a), text: (...a) => text(...a), say: (...a) => say(...a), burst: (...a) => burst(...a), ring: (...a) => ring(...a), msg: (...a) => msg(...a), wurf: (...a) => throwArc(...a), ton: n => sfx.play(n), haptic: m => haptic(m), puls: () => pulseEdge(),
    GOLD, RED, GREEN, TEAL, AMBER, PINK, SKY, PAPER, INK };
  const regie = ebene => { if (st.mission.regie?.male) { g.save(); st.mission.regie.male(ebene, st, V); g.restore(); } };
  regelBtn.addEventListener('click', () => { const i = actors()[0], k = i != null && st && !st.over ? st.mission.regie?.knopf?.(st, st.units[i]) : null; if (k?.cmd) send({ type: 'regel', unit: i, ...k.cmd }); });
  function regelHud() {
    const B = st.mission.regie, k = B?.knopf?.(st, st.units[actors()[0] ?? 0]), L = B?.leiste?.(st);
    regelBtn.classList.toggle('hidden', !k);
    if (B?.auftrag) setText(goalLabel, B.auftrag(st));
    if (k) { setText(regelBtn, k.text); regelBtn.disabled = !k.cmd || st.over; }
    if (L) { setText(meterEl.querySelector('b'), L.text); setW(meterEl, L.k); meterEl.classList.toggle('low', !!L.low); }
  }
  // <<<
  let st = null, th = null, mapCv = null, gasPat = null, deoPat = null, seq = 0, abs = []; // abs[i]: abilitiesFor(st.units[i]), fest für die Quest
  let mini = null, cut = null, caught = null, hasWater = false, catcher = {}; // mini: { s, base, was } solange offen; cut: laufende Cutscene
  const valveAt = new Map(), seenE = new Set(); // seenE: Gegner, die schon im Bild waren (Minikarte zeigt nur bekannte)
  let running = false, raf = 0, lastTs = 0, acc = 0, overClock = 0, paused = false, gt = 0, rt = 0, frameDt = 16;
  let vorZoom = 0; // eigener Ausschnitt, solange blick() einen anderen verlangt
  let sel = [], follow = true, zoom = 1, cam = { x: 0, y: 0 }, vw = 0, vh = 0, dpr = 1;
  let inspect = null, menuFor = -1, aim = null, tut = -1, ending = null, ended = false, lastTap = {}, hitSfxAt = 0, reached = false, warned = false;
  let fx = freshFx(), labels = [], weltBlasen = [], doorH = [], pad = null, powersKey = '', quitAsk = false, msgT = 0, ringBox = [], ringW = 78, randBox = [], geschwenkt = false, feldTipp = null;
  let prev = new WeakMap(), flash = new WeakMap(), popAt = new WeakMap();
  const doorAt = new Map(), effAt = new Map(), timers = new Set();
  const scolder = new Map(), chatAt = new Map(); // Junge: Gegner → schimpfende Einheit; nächster Spruch je Gegner (Schimpfen, Streit)
  const ptrs = new Map();
  let gesture = null;
  // v11 Koop: { link, role, partner, ready (Gast hat qr geschickt), gone (Verbindung weg), alone (Host allein weiter), out (Events fürs
  // nächste qs), endEv, offs (Link-Abos), timer, qrAt } oder null. Rennen läuft ohne coop (nur onProgress/setRival).
  let coop = null, progAt = -1e9;
  const remote = () => coop?.role === 'guest'; // Gast: tickt nie, zeigt den Zustand des Hosts
  const hosting = () => coop?.role === 'host' && !coop.alone;
  const isMine = i => { const o = st.units[i]?.owner; return !coop || !o || o === coop.role; };
  const istep = () => (remote() ? COOP.SEND_MS : STEP); // Interpolation: Gast über ein qs-Intervall

  function freshFx() { return { parts: [], texts: [], bubbles: [], rings: [], projs: [], sprites: [], helpers: [], bolts: [] }; }
  function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }
  const setText = (n, s) => { if (n.textContent !== s) n.textContent = s; };
  const age = born => Math.max(0, gt - born);

  // ---------- Positionen (interpoliert zwischen zwei Logik-Schritten) ----------
  // shown: von der gerade gezeichneten Lage aus (Koop-Gast: ein früh eintreffendes qs lässt nichts springen)
  function snap(shown = false) {
    const keep = o => prev.set(o, shown ? pos(o) : { x: o.x, y: o.y, dir: o.dir });
    for (const u of st.units) keep(u);
    for (const e of st.enemies) keep(e);
    for (const f of st.effects) if (f.kind === 'decoy' || f.kind === 'horde') keep(f);
  }
  function pos(ent) {
    const p = prev.get(ent), a = Math.min(1, acc / istep());
    return p ? { x: p.x + (ent.x - p.x) * a, y: p.y + (ent.y - p.y) * a, dir: p.dir + angDiff(p.dir, ent.dir) * a, moved: p.x !== ent.x || p.y !== ent.y } : { x: ent.x, y: ent.y, dir: ent.dir, moved: false };
  }
  // Rüther dicht beieinander auffächern, damit kein echtes Gesicht verdeckt ist (§0); Zeichnen und Tippen nutzen dasselbe (draw.js fan)
  const upos = u => fan(st.units.map(o => pos(o)), SPREAD)[u.i];
  const toScreen = (wx, wy) => ({ x: (wx - cam.x) * zoom + vw / 2, y: (wy - cam.y) * zoom + vh / 2 });
  const toWorld = (sx, sy) => ({ x: (sx - vw / 2) / zoom + cam.x, y: (sy - vh / 2) / zoom + cam.y });
  const at = (ref) => { // Weltpixel eines Ankers: { u } | { e } | { x, y } (Kacheln)
    if (ref.u != null) { const p = upos(st.units[ref.u]); return { x: p.x * TILE, y: p.y * TILE }; }
    if (ref.e != null) { const p = pos(st.enemies[ref.e]); return { x: p.x * TILE, y: p.y * TILE }; }
    return { x: ref.x * TILE, y: ref.y * TILE };
  };

  // ---------- Effekt-Bausteine (alles in Spielzeit gt, Weltpixel) ----------
  // Geburtszeit der Effekte: Engine-Zeit; in der Pause die stehende Zeichenzeit gt (< st.time), sonst fehlten Wurf, Ring und Blase bis „Weiter“
  // Gast: gt läuft der Host-Zeit ein qs-Intervall hinterher, Effekte starten sofort
  const now = () => (paused || remote() ? gt : st.time);
  function text(ref, t, color = PAPER, size = 16, ms = 1100) { fx.texts.push({ ref, t, color, size, ms, born: now() }); }
  function say(ref, t, ms = 2600, delay = 0) { // eine Blase je Figur, höchstens 5 gleichzeitig; delay in Spielzeit
    if (!t) return;
    fx.bubbles = fx.bubbles.filter(b => !((ref.u != null && b.ref.u === ref.u) || (ref.e != null && b.ref.e === ref.e)));
    fx.bubbles.push({ ref, t, ms: ms + delay, born: now(), at: now() + delay });
    if (fx.bubbles.length > 5) fx.bubbles.shift();
  }
  const ring = (x, y, r, color, ms = 700, delay = 0) => fx.rings.push({ x: x * TILE, y: y * TILE, r: r * TILE, color, ms, born: now() + delay });
  // to: Anker ({ e }), dem der Wurf folgt (sonst fester Endpunkt x1/y1)
  function throwArc(src, x0, y0, x1, y1, ms, { size = 18, spin = 4 * Math.PI, h = null, delay = 0, to = null } = {}) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    fx.projs.push({ src, x0: x0 * TILE, y0: y0 * TILE, x1: x1 * TILE, y1: y1 * TILE, ms, size, spin, h: h ?? 14 + d * 7, born: now() + delay, to });
  }
  const pop = (src, x, y, { size = 28, ms = 900, kind = 'pop', delay = 0 } = {}) => fx.sprites.push({ src, x: x * TILE, y: y * TILE, size, ms, kind, born: now() + delay });
  // side ±1: nur nach links bzw. rechts (seitlich am echten Gesicht vorbei)
  function burst(x, y, n, { kind = 'sq', colors = [GOLD, PAPER], speed = 60, up = 40, grav = 140, ms = 700, size = 3, src = '', side = 0 } = {}) {
    for (let k = 0; k < n; k++) {
      const a = Math.random() * 2 * Math.PI, v = speed * (0.4 + Math.random() * 0.6), cx = Math.cos(a);
      fx.parts.push({ x: x * TILE, y: y * TILE, vx: (side ? side * Math.abs(cx) : cx) * v, vy: Math.sin(a) * v - up, grav, kind, src, size, color: colors[k % colors.length], ms: ms * (0.7 + Math.random() * 0.5), born: now() });
    }
  }
  const lootArt = () => `art/${st.mission.loot || 'q-coin'}.png`; // v12: Rabino trägt Säcke statt Münzen
  const lootName = n => (st.mission.loot === 'q-sack' ? (n === 1 ? 'Sack' : 'Säcke') : n === 1 ? 'Münze' : 'Münzen'); // v13: Zinseszins-Text
  const coinsFly = (x0, y0, x1, y1, n, ms = 450, src = lootArt()) => { for (let k = 0; k < n; k++) throwArc(src, x0, y0, x1, y1, ms, { size: 12, spin: 0, h: 18, delay: k * 90 }); };
  function msg(t, ms = 2200) {
    if (!t) return;
    msgEl.textContent = t;
    msgEl.classList.remove('hidden', 'pop'); void msgEl.offsetWidth; msgEl.classList.add('pop');
    clearTimeout(msgT); msgT = later(() => msgEl.classList.add('hidden'), ms);
  }
  function pulseEdge() { edge.classList.remove('pulse'); void edge.offsetWidth; edge.classList.add('pulse'); }

  // ---------- Befehle ----------
  // Koop: der Gast schickt den Befehl an den Host (liefert []), der Host stempelt eigene Befehle mit by: 'host'
  function send(cmd) {
    if (!st || st.over) return [];
    if (remote()) { coop.link.send({ t: 'qc', cmd }); return []; }
    const ev = tick(st, 0, [coop ? { ...cmd, by: 'host' } : cmd]);
    feed(ev);
    return ev;
  }
  // Events animieren; der Host legt sie fürs nächste qs auf den Stapel und schickt nach dem Ende sofort
  function feed(ev) {
    handle(ev);
    if (!hosting() || !ev.length) return;
    coop.out.push(...ev);
    if (st.over) flush();
  }
  const abOf = (i, id) => abs[i]?.find(a => a.id === id);
  const upUnits = () => st.units.filter(u => !u.down && isMine(u.i)).map(u => u.i);
  const actors = () => sel.filter(i => !st.units[i].down);
  const nearest = (ids, x, y) => ids.reduce((b, i) => (b == null || Math.hypot(st.units[i].x - x, st.units[i].y - y) < Math.hypot(st.units[b].x - x, st.units[b].y - y) ? i : b), null);

  function select(ids, { keepFollow = false } = {}) {
    if (coop) { ids = ids.filter(isMine); if (!ids.length) return; } // Koop: nur eigene
    const up = ids.filter(i => st.units[i] && !st.units[i].down);
    sel = up.length ? up : ids.slice(0, 1);
    if (!keepFollow) follow = true;
    if (aim && !sel.includes(aim.unit)) endAim();
    tutStep(0);
  }

  // ---------- Eingabe: Tippen, Doppeltipp, Ziehen, Zwei-Finger-Zoom ----------
  const local = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  cv.addEventListener('pointerdown', e => {
    if (!st) return;
    try { cv.setPointerCapture(e.pointerId); } catch { /* egal */ }
    const p = local(e);
    ptrs.set(e.pointerId, p);
    if (ptrs.size === 1) gesture = { x0: p.x, y0: p.y, cx: cam.x, cy: cam.y, drag: false };
    else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; gesture = { pinch: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: zoom, drag: true }; }
  });
  cv.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId) || !gesture) return;
    const p = local(e);
    ptrs.set(e.pointerId, p);
    if (gesture.pinch) {
      if (ptrs.size < 2) return;
      const [a, b] = [...ptrs.values()];
      zoom = clamp(gesture.z0 * Math.hypot(a.x - b.x, a.y - b.y) / gesture.pinch, zoomMin(), ZOOM_MAX);
      return;
    }
    if (!gesture.drag && Math.hypot(p.x - gesture.x0, p.y - gesture.y0) > DRAG_PX) gesture.drag = true;
    if (gesture.drag) { follow = false; cam.x = gesture.cx - (p.x - gesture.x0) / zoom; cam.y = gesture.cy - (p.y - gesture.y0) / zoom; }
  });
  function up(e) {
    if (!ptrs.has(e.pointerId)) return;
    const p = local(e);
    ptrs.delete(e.pointerId);
    if (gesture && !gesture.drag && !gesture.pinch && e.type === 'pointerup') tap(p.x, p.y);
    if (!ptrs.size) gesture = null;
  }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  // v25: Tür-Editor der Ibiza-Vorschau (ibiza-doors.js): im Editor setzt ein Tipp eine Tür statt die Figuren zu schicken
  const doorBtn = $('.q-doorbtn'), doorEd = doorEditor({ root: $('.q-stage'), getMission: () => st?.mission, toast: t => msg(t, 2600) });
  doorBtn.addEventListener('click', async () => { doorBtn.classList.toggle('on', await doorEd.toggle()); });
  // v26: Ibiza-Unwetter (ibiza-weather.js). wx = Wetter dieses Bildes (null außerhalb der Ibiza-Welt), wxOut = draußen (Regen und Flut sichtbar).
  // Der Knopf der Vorschau löst ein Unwetter aus, beendet es und gibt wieder an den Zeitplan ab.
  const wxBtn = $('.q-wxbtn'), WX_LABEL = { auto: 'Regen', storm: 'Stopp', drain: 'Plan' };
  let wx = null, wxOut = false, wxNass = false /* hier steht Wasser auf dem Boden: draußen, Flut-Mission, Lobby der freien Welt */, wxPhase = 'clear', wxLoud = -1, wxQ = 2;
  // Zusatzkarten der Ibiza-Welt (mission.welt, js/quest/karten/): Regen und Himmel richten sich nach welt.frei, die Flut gibt es nur im Resort
  let wxFrei = false;
  // v28: draußen in der Ibiza-Welt sind Türen (legend.enter) unsichtbar und nicht einzeln antippbar; bDoor findet zum Gebäude die Tür
  let bDoor = null;
  // getarnt: true (Legende): Kulissentür, Felsentür, Bodenluke. Sie gehört zu keinem Gebäude und trägt kein Schild; es zählt nur der Tipp genau auf ihr Feld oder,
  // wo ihr Bild daneben steht (tipp: [[x0, y0, x1, y1], …] in Feldern), auf dieses Bild (tap)
  const aufTarn = (o, D, x, y) => (o.x === Math.floor(x) && o.y === Math.floor(y)) || !!D.tipp?.some(([a, b, c, d]) => x >= a && x < c && y >= b && y < d);
  const tarnTuer = o => o.kind === 'obj' && !!st.legend[o.ch]?.getarnt, unsichtbar = (S, o) => verschwunden(S, o) || tarnTuer(o);
  const hiddenDoor = o => wxOut && o.kind === 'obj' && !!st.legend[o.ch]?.enter && !tarnTuer(o);
  const wxSync = () => { const f = forceState(); wxBtn.textContent = WX_LABEL[f]; wxBtn.classList.toggle('on', f !== 'auto'); };
  wxBtn.addEventListener('click', () => { forceToggle(+eventNow()); wxSync(); });
  function wxFrame(start = false) { // start: vor dem ersten Bild einer Karte
    wx = missionsWetter(st) || (/^ibiza/.test(st?.mission.id || '') ? weatherAt(+eventNow()) : null); // ibiza:missionen: eigenes Wetter und eigener Pegel der Mission
    if (!wx) return;
    if (welt?.himmel) wx = { ...wx, ...welt.himmel() }; // zweite Welt: Regen und Blitz im Bild nach ihrem eigenen Plan (weltDef().wetter), derselbe, nach dem sich ihre Leute richten
    if (st.mission.flutWelt) wx = { ...wx, level: weltPegel(st.mission, wx.level) }; // ibiza:missionen: die Lobby läuft voll, wenn draußen Hochwasser ist
    wxNass = (wxOut && !st.mission.welt) || !!st.flut || !!st.mission.flutWelt;
    if (wx.phase !== wxPhase) { // Ansagen beim Wechsel
      if (wx.phase === 'build') msg('Da zieht was auf. Gabrielle ist zurück.', 3200);
      else if (wx.phase === 'drain' && wxPhase !== 'clear' && !start) msg('Es klart auf. Das Wasser läuft ab.', 3000);
      if (wx.phase === 'clear') wxSync();
      wxPhase = wx.phase;
    }
    const loud = paused ? 0 : Math.round(wx.rain * (wxFrei ? 1 : 0.35) * 20) / 20;
    if (loud !== wxLoud) { wxLoud = loud; sfx.rain(loud); }
    if (!st.flut) for (const u of st.units) u.wade = wxNass && wx.level > 0 ? clamp(depthAt(u.x * TILE, u.y * TILE, wx.level) / 0.25) : 0;
  }
  $('.q-zin').addEventListener('click', () => stepZoom(1));
  $('.q-zout').addEventListener('click', () => stepZoom(-1));
  // v18: Event-Missionen (nofight) lassen sich so weit herauszoomen, dass die Karte in die Breite passt (Handy, 20–24 Felder);
  // fitZoom = ganze Karte samt Rand im Bild. Alte Missionen wie bisher.
  const fitW = () => (st && vw ? vw / (st.w * TILE + 48) : 1), fitZoom = () => (st && vw && vh ? Math.min(fitW(), vh / (st.h * TILE + 48)) : 1);
  const zoomMin = () => (st?.mission.nofight ? Math.min(ZOOM_MIN, fitW()) : ZOOM_MIN);
  // v22: gebackene Karte (Ibiza) rastet auf ganze Gerätepixel je Bildpixel ein (1×, 2×, 3× …), sonst verwischt oder verzerrt die Pixel-Art
  const bakedZooms = () => [0.125, 0.25, 0.5, 1, 2, 3, 4].map(k => k / dpr);
  function stepZoom(d) {
    const Z = st?.mission.bake ? bakedZooms() : ZOOMS;
    const next = d > 0 ? Z.find(z => z > zoom + 1e-3) : [...Z].reverse().find(z => z < zoom - 1e-3 && z >= zoomMin());
    if (next) zoom = next;
    else if (d < 0 && st?.mission.nofight && zoom > zoomMin() + 1e-3) zoom = zoomMin(); // letzter Schritt: ganze Breite
  }

  // Was liegt unter dem Finger? Trefferfläche ≥ 44 px (Radius 22), Rüther haben Vorrang.
  function pick(sx, sy, list = null) {
    // ibiza:missionen: Trefferflächen in tippen.js (Figuren fingen weit herausgezoomt Tipps daneben ab)
    const f = TILE * zoom, alles = [], consider = (art, ref, wx, wy, vor = 0) => { const s = toScreen(wx, wy); alles.push({ art, ref, x: s.x, y: s.y, vor }); };
    if (list) { for (const t of list) consider('target', t, t.x * TILE, t.y * TILE); return treffer(alles, sx, sy, f); }
    // >>> jahr:zusammenfuehrung  Warum: Stehen mehrere Rüther vor dem Ziel, das die Führung zeigt (regie.ziel), fächern ihre Gesichter darüber auf, und jeder
    // Tipp aufs Ziel wählte nur einen anderen Rüther. Das gezeigte Ziel geht jetzt vor wie eine Tür; ohne Führung ändert sich nichts.
    // Ist das Ziel kein Objekt (Ladefläche), fängt dort kein anderer Rüther den Tipp ab, solange der Gemeinte gewählt ist; ihn wählt man unten.
    const ziel = st.regie?.ziel, zeigt = o => ziel?.id != null && ziel.id === o.id;
    const imWeg = u => !!ziel && ziel.id == null && !u.down && !sel.includes(u.i) && sel.includes(st.regie.wer) && Math.hypot(u.x - ziel.x - 0.5, u.y - ziel.y - 0.5) < 1;
    // <<<
    for (const u of st.units) { if (imWeg(u)) continue; const p = upos(u); consider(u.down ? 'down' : 'unit', u, p.x * TILE, p.y * TILE - 2, u.down ? 0 : Math.min(8, f / 4)); }
    for (const e of st.enemies) { if (e.gone || e.opt.tore /* ibiza:missionen: Rennfahrer fangen keine Tipps ab */) continue; const p = pos(e); consider('enemy', e, p.x * TILE, p.y * TILE - 4); }
    for (const o of st.objs) if (!(o.kind === 'item' && o.taken) && !o.gone && !hiddenDoor(o) && !unsichtbar(st, o) && antippbar(o, st.legend[o.ch]) && st.mission.regie?.tippbar?.(o) !== false /* ibiza:missionen */) consider('obj', o, (o.x + 0.5) * TILE, (o.y + 0.5) * TILE, st.legend[o.ch]?.enter || zeigt(o) ? 14 : 0); // Tür unter dem Finger geht vor den, der gerade davorsteht
    for (const d of st.doors) {
      if (d.locked && !d.opening) consider('door', d, (d.x + 0.5) * TILE, (d.y + 0.5) * TILE);
      else if (st.mission.closable && !d.locked) consider('door', d, (d.x + 0.5) * TILE, (d.y + 0.5) * TILE, -10); // v18: Tür auf/zu, alles andere geht vor
    }
    return treffer(alles, sx, sy, f);
  }

  const briefingOpen = () => !cardEl.classList.contains('hidden');
  function tap(sx, sy) {
    if (!st || st.over) { if (ending) finish(); return; }
    if (briefingOpen()) return; // Tipps neben die Briefing-Karte sind keine Befehle
    if (doorEd.active) { const q = toWorld(sx, sy); return doorEd.tap(q.x / TILE, q.y / TILE); }
    if (menuFor >= 0) return closeMenu();
    if (aim) return aimTap(sx, sy);
    const rand = randBox.find(q => Math.hypot(q.x - sx, q.y - sy) <= 24); // ibiza:missionen: Wegweiser am Rand zeigt die Stelle
    if (rand) { follow = false; cam.x = rand.wx * TILE; cam.y = rand.wy * TILE; geschwenkt = true; sfx.play('tap'); return; }
    if (geschwenkt) { geschwenkt = false; follow = true; } // mit dem nächsten Befehl geht die Kamera wieder mit
    if (throwArm >= 0) { // v19: Ziel für den Wurf der getragenen Sache
      const i = throwArm, q = toWorld(sx, sy);
      throwArm = -1;
      return send({ type: 'throw', unit: i, to: { x: q.x / TILE, y: q.y / TILE } });
    }
    const eigen = st.mission.regie?.tipp?.(sx, sy, st); // ibiza:missionen: Randzeiger und eigene Knöpfe der Regie
    if (eigen) { if (eigen !== true) for (const i of actors()) send(eigen.obj != null ? { type: 'interact', unit: i, obj: eigen.obj } : { type: 'move', unit: i, to: eigen }); return; }
    // Doppeltipp an derselben Bildschirmstelle: Die Kamera schwenkt nach dem ersten Tipp schon zur Figur, pick() träfe sie nicht mehr
    const t = performance.now();
    if (lastTap.u != null && t - lastTap.t < DOUBLE_MS && Math.hypot(sx - lastTap.sx, sy - lastTap.sy) < DOUBLE_PX) { const i = lastTap.u; lastTap = {}; return openMenu(i); }
    // >>> ibiza:missionen  Warum: Weit herausgezoomt trifft ein einzelner Tipp nur noch die Figur selbst (tippen.js). Ein Doppeltipp aufs freie
    // Feld in ihrer Nähe wählt sie trotzdem mit dem vollen Daumenkreis; der Laufbefehl des ersten Tipps wird dabei zurückgenommen. Nicht auf Objekten
    // und nicht, wenn dazwischen jemand anders gewählt wurde: Dann sind es zwei Befehle.
    if (!welt /* dort gibt es keinen Knopf „Alle“: Einer lief allein weiter, die anderen blieben stehen */ && feldTipp && t - feldTipp.t < DOUBLE_MS && String(feldTipp.ids) === String(actors()) && Math.hypot(sx - feldTipp.sx, sy - feldTipp.sy) < DOUBLE_PX) {
      const u = st.units.map(x => { const p = upos(x), s = toScreen(p.x * TILE, p.y * TILE - 2); return { x, art: 'unit', ref: x, vor: 0, ...s }; }).filter(q => !q.ref.down && isMine(q.ref.i)), h = treffer(u, sx, sy, TILE * zoom, true);
      if (h) { for (const i of feldTipp.ids) if (!st.units[i].busy) send({ type: 'stop', unit: i }); feldTipp = null; select([h.ref.i]); sfx.play('tap'); return; }
    }
    const hit = pick(sx, sy), w = toWorld(sx, sy);
    feldTipp = hit ? null : { t, sx, sy, ids: actors() };
    // <<<
    let wx = w.x / TILE, wy = w.y / TILE;
    // ibiza:welt  Steht die ganze Gruppe auf der Liege oder vor der Theke, ist mit dem Tipp die Stelle gemeint, nicht ein Rüther (den wählt man unten)
    if (hit?.kind === 'unit' && welt) { if (!sel.includes(hit.ref.i)) return welt.waehleWer(hit.ref.i); if (welt.tipp(wx, wy, 0.5) !== true) welt.umschauen?.(); return; } // ibiza:welt  Tipp auf einen anderen Rüther: ab jetzt steuert man ihn. Tipp auf die eigene Gruppe: Wer und was ist hier?
    if (hit?.kind === 'unit') {
      const i = hit.ref.i;
      if (!isMine(i)) { lastTap = {}; return msg(`Das ist ${whose(coop.partner.name)} Rüther.`); }
      if (lastTap.u === i && t - lastTap.t < DOUBLE_MS) { lastTap = {}; return openMenu(i); }
      lastTap = { u: i, t, sx, sy };
      select([i]); sfx.play('tap');
      return;
    }
    lastTap = {};
    // >>> ibiza:welt  Figuren und Stellen der Welt gehen vor; ein Punkt als Antwort verschiebt das Ziel (Zustand der Reisegruppe)
    if (welt) { const q = welt.tipp(wx, wy); if (q === true) return; if (q) { wx = q.x; wy = q.y; } }
    // <<<
    // ibiza:missionen: regie.bleibt(st, u) → true = geht nicht mit, wenn mehrere losgeschickt werden (steht am Hebel eines Tors); einzeln gewählt geht er
    const alle = actors(), los = alle.length > 1 ? alle.filter(i => !st.mission.regie?.bleibt?.(st, st.units[i])) : alle, ids = los.length ? los : alle;
    if (hit?.kind === 'enemy' && (hit.ref.opt?.ansprechbar || (amZiel(st, hit.ref) && !st.mission.regie?.gegnerTipp?.(st, hit.ref))) && ids.length) { for (const i of ids) { const e = hit.ref, u = st.units[i], k = 1.4 / Math.max(1.4, Math.hypot(u.x - e.x, u.y - e.y)); send({ type: 'move', unit: i, to: { x: e.x + (u.x - e.x) * k, y: e.y + (u.y - e.y) * k } }); } return; } // ibiza:missionen: neben die Figur laufen, nicht auf sie drauf
    if (hit?.kind === 'enemy') {
      const e = hit.ref, eig = st.mission.regie?.gegnerTipp?.(st, e); // ibiza:missionen: Tipp auf eine Figur als Befehl
      if (eig && ids.length) return void send({ type: 'regel', unit: ids[0], ...eig });
      inspect = { e: e.i, until: rt + 5000 };
      return;
    }
    if (!ids.length) return msg('Erst einen Rüther antippen.');
    if (hit?.kind === 'down') {
      const i = nearest(ids, hit.ref.x, hit.ref.y);
      return send({ type: 'interact', unit: i, obj: { unit: hit.ref.i } });
    }
    if (hit?.kind === 'obj') {
      const o = hit.ref, B = o.kind === 'obj' ? st.legend[o.ch] : null;
      // >>> ibiza:missionen  Warum: Bei mehreren Gewählten ging immer der Nächste hin, auch wenn ein anderer die verlangte Sache trägt oder
      // nur einer darf („Dafür brauchst du: Der Koffer“, obwohl der Träger danebensteht). Jetzt geht, wer es kann, sonst wie bisher der Nächste.
      const kann = ids.filter(k => (!B?.packt || st.units[k].thing) && (!B?.needs || st.units[k].thing === B.needs) && (!B?.only || [].concat(B.only).includes(st.units[k].id)) && (!B?.gives || B.needs || !st.units[k].thing));
      if ((B?.zu && !kann.length) || (B?.packt && !ids.some(k => st.units[k].thing))) { for (const k of ids) send({ type: 'move', unit: k, to: { x: o.x + 0.5, y: o.y + 0.5 } }); return; } // mit anpacken: wer nichts trägt, stellt sich dazu
      const i = nearest(kann.length ? kann : ids, o.x + 0.5, o.y + 0.5);
      if (B?.tor) { // Halteschalter: hinstellen genügt, einer reicht, nur nicht der Träger
        const leer = ids.filter(k => !st.units[k].thing);
        return void send({ type: 'move', unit: nearest(leer.length ? leer : ids, o.x + 0.5, o.y + 0.5), to: { x: o.x + 0.5, y: o.y + 0.5 } });
      }
      // <<<
      send({ type: 'interact', unit: i, obj: o.id });
      if (st.koffer && B?.only) return; // ibiza:missionen: Eigenes holt nur, wem es gehört; die anderen bleiben auf dem Koffer sitzen
      for (const j of ids) if (j !== i) send({ type: 'move', unit: j, to: { x: o.x + 0.5, y: o.y + 0.5 } });
      return;
    }
    if (hit?.kind === 'door') {
      // v18: Tür auf/zu (closable) bzw. mit dem Schlüssel aufschließen
      const d = hit.ref, key = st.mission.key, holder = key ? ids.find(i => st.units[i].thing === key) : null;
      if (!d.locked) return send({ type: 'door', unit: nearest(ids, d.x + 0.5, d.y + 0.5), door: d.id });
      if (holder != null) return send({ type: 'door', unit: holder, door: d.id });
      const c = ids.find(i => abOf(i, 'plus70'));
      if (c == null) return msg(key ? 'Abgeschlossen. Irgendwo liegt der Schlüssel.' : 'Verschlossen. Das kann nur Christian: Plus 70 Prozent.');
      return send({ type: 'ability', unit: c, ability: 'plus70', target: { door: hit.ref.id } });
    }
    const tarn = st.objs.find(o => tarnTuer(o) && antippbar(o, st.legend[o.ch]) && aufTarn(o, st.legend[o.ch], wx, wy));
    if (tarn) { for (const i of ids) send(i === nearest(ids, tarn.x + 0.5, tarn.y + 0.5) ? { type: 'interact', unit: i, obj: tarn.id } : { type: 'move', unit: i, to: { x: tarn.x + 0.5, y: tarn.y + 0.5 } }); return; }
    if (wxOut) { // v28: Tipp auf ein Gebäude der Ibiza-Welt: durch die nächste Tür hinein (die Türen selbst sind draußen unsichtbar)
      if (!imResort(st.mission)) bDoor ||= buildingDoors(st.tiles, st.w, st.h, st.objs.filter(hiddenDoor), tippWeite(st.mission.welt?.massstab));
      bDoor ||= buildingDoors(st.tiles, st.w, st.h, st.objs.filter(hiddenDoor));
      const o = bDoor(Math.floor(wx), Math.floor(wy));
      if (o !== undefined && welt?.haus?.(wx, wy, o && st.legend[o.ch].enter)) return; // die zweite Welt zeigt erst, was das für ein Haus ist (js/ibiza/welt.js haus)
      if (o === null) return msg('Hier geht es nicht rein.');
      if (o) {
        const i = nearest(ids, o.x + 0.5, o.y + 0.5);
        send({ type: 'interact', unit: i, obj: o.id });
        for (const j of ids) if (j !== i) send({ type: 'move', unit: j, to: { x: o.x + 0.5, y: o.y + 0.5 } });
        return;
      }
    }
    for (const i of ids) send({ type: 'move', unit: i, to: { x: wx, y: wy } });
  }

  // ---------- Fähigkeiten: Kreismenü, Leiste und Zielmodus ----------
  function abilityBlocked(u, ab) {
    if (u.down) return 'Liegt flach.';
    if (st.locked?.[ab.id]) return st.locked[ab.id]; // Jahr 2027: für einen Zeitraum gesperrt, der Grund steht da
    if (u.item) return 'Mit der PS3 im Arm geht das nicht.';
    if (ab.charges != null && !(u.charges[ab.id] > 0)) return `${ab.name}: für heute aufgebraucht.`;
    const left = (u.cd[ab.id] || 0) - st.time;
    return left > 0 ? `${ab.name}: noch ${Math.ceil(left / 1000)} s` : '';
  }
  function chooseAbility(i, id) {
    if (briefingOpen()) return; // erst „Los!“
    closeMenu();
    const u = st.units[i], ab = abOf(i, id);
    if (!ab) return;
    const why = abilityBlocked(u, ab);
    if (why) { sfx.play('warn'); return msg(why); }
    select([i], { keepFollow: true });
    tutStep(2);
    if (st.mission.regie?.sofort?.includes(id)) return void send({ type: 'ability', unit: i, ability: id, target: {} }); // ibiza:missionen: wirkt ohne Ziel
    aim = { unit: i, ab, first: null, face: i };
    aimEl.querySelector('.q-aim-ico').innerHTML = abIcon(ab);
    // Grundtext, ab Stufe 2 die Verbesserungen dazu
    aimEl.querySelector('.q-aim-txt').innerHTML = esc(ab.texts[0]) + ab.texts.slice(1, ab.level).map((t, k) => ` <b>Stufe ${k + 2}:</b> ${esc(t)}`).join('');
    aimEl.classList.remove('hidden');
    aimStep(null);
    if (ab.id === 'feierabend' && !abilityTargets(st, i, id).length) msg('Hier arbeitet keiner, der kündigen darf.', 2600);
  }
  // Schritt des Zielmodus: Hinweis und Zusatzknöpfe (Los, Quer/Längs, Gesicht der Kopie)
  function aimStep(first) {
    aim.first = first; aim.h = 0;
    const { ab } = aim, T = ab.target, k = first ? 1 : 0;
    aimEl.classList.toggle('next', !!k); // ab der zweiten Wahl nur noch der Hinweis, der Text ist gelesen
    // ohne Radius (VP Stufe 1–2) kein Kreis; allein im Team gibt es kein Gesicht zu wählen
    const H = T === 'self' && !selfR(ab) ? 'selfNoR' : T === 'teammatePoint' && st.units.length < 2 ? 'teammatePointSolo' : T;
    const hint = (HINT[H][k] ?? HINT[T][k]) + (T === 'enemyThenPoint' && k ? ` (bis ${ab.range2} Kacheln von der Wache)` : '');
    setText(aimEl.querySelector('.q-aim-hint'), `${ab.name.replace(/­/g, '')}: ${hint}`);
    const faces = T === 'teammatePoint' && !k && st.units.length > 1;
    aimEl.classList.toggle('faces', faces); // Gesichter in die erste Zeile neben „Abbrechen“: Leiste niedriger
    aimOpts.innerHTML = T === 'self' ? '<button class="primary" data-go>Los!</button>'
      : T === 'pointDir' && k ? '<button data-dir="h"><i class="q-dir h"></i>Quer</button><button data-dir="v"><i class="q-dir v"></i>Längs</button>'
        : faces ? st.units.map(t => `<button class="q-aim-face${t.i === aim.face ? ' on' : ''}" data-face="${t.i}" aria-label="Gesicht: ${esc(short(t.id))}"><img class="r-${esc(t.rarity)}" src="${face(t.id)}" alt=""></button>`).join('')
          : '';
  }
  aimOpts.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !aim) return;
    if (b.dataset.go != null) return fire({ target: {} });
    if (b.dataset.dir) return fire({ target: aim.first, dir: b.dataset.dir });
    if (b.dataset.face) { aim.face = +b.dataset.face; aimStep(aim.first); }
  });
  function endAim() { aim = null; aimEl.classList.add('hidden'); }
  $('.q-aim-x').addEventListener('click', endAim);
  // Befehl an die Engine. Scheitert er, bleibt der Zielmodus offen: zu weit = zweiten Punkt neu, sonst von vorn (Wache→Punkt: Punkt neu)
  function fire(cmd) {
    const { unit, ab } = aim;
    const bad = send({ type: 'ability', unit, ability: ab.id, ...cmd }).find(e => e.type === 'fail' && e.unit === unit);
    if (!bad) return endAim();
    if (aim?.first && ab.target !== 'enemyThenPoint' && bad.reason !== 'far') aimStep(null);
  }
  function aimTap(sx, sy) {
    const { unit, ab } = aim, T = ab.target, w = toWorld(sx, sy), q = { x: w.x / TILE, y: w.y / TILE };
    if (T === 'self') return fire({ target: {} });
    if (T === 'point') return fire({ target: q });
    if (LIST.has(T) || (T === 'enemyThenPoint' && !aim.first)) {
      const hit = pick(sx, sy, abilityTargets(st, unit, ab.id));
      if (!hit) {
        const any = ab.id === 'feierabend' && pick(sx, sy); // Stefan, Ranger & Co.: die Engine sagt „Der kündigt nicht.“
        if (any?.kind === 'enemy') return fire({ target: { enemy: any.ref.i } });
        sfx.play('warn'); return msg('Kein gültiges Ziel. Tipp auf ein leuchtendes Ziel.');
      }
      const t = hit.ref, target = t.door != null ? { door: t.door } : t.enemy != null ? { enemy: t.enemy } : { obj: t.obj };
      if (T !== 'enemyThenPoint') return fire({ target });
      sfx.play('tap');
      return aimStep(target);
    }
    if (!aim.first) { sfx.play('tap'); return aimStep(q); } // Punkt→Punkt, Punkt→Richtung, Kopie: erst der Startpunkt
    if (T === 'pointDir') return fire({ target: aim.first, dir: Math.abs(q.x - aim.first.x) >= Math.abs(q.y - aim.first.y) ? 'h' : 'v' });
    fire({ target: aim.first, target2: q, face: aim.face });
  }

  function abIcon(ab) { // Familientreffen: die echten Gesichter von Christian und Micha statt Cartoon
    return ab.id === 'family' ? `<span class="q-fam"><img src="${face('christian')}" alt=""><img src="${face('micha')}" alt=""></span>` : `<img src="${ab.icon}" alt="">`;
  }
  const dots = lv => `<span class="q-lv" aria-hidden="true">${[1, 2, 3].map(k => `<i${k <= lv ? ' class="on"' : ''}></i>`).join('')}</span>`;
  const chg = ab => (ab.charges != null ? '<b class="q-chg"></b>' : '');
  function openMenu(i) {
    const u = st.units[i];
    if (!u || u.down || st.over || briefingOpen() || !isMine(i)) return;
    select([i], { keepFollow: true });
    endAim();
    menuFor = i;
    // Plätze links/rechts neben dem Rüther, Namen weit genug seitlich: sein echtes Gesicht in der Mitte bleibt frei.
    // Obere Plätze (ohne y) hängen mit der Unterkante RING_UP px über der Gesichtsreihe, der Name steht über dem Symbol:
    // so landet kein Name auf den Gesichtern der Teamkameraden daneben (§0)
    const list = abs[i], at = list.length >= 3 ? [[-78], [78], [-78, 56], [78, 56]] : [[-78], [78], [0, 72]];
    ringEl.innerHTML = '';
    [...list.map(a => ({ a })), { stop: true }].forEach((it, k) => {
      const b = document.createElement('button');
      b.className = 'q-ring-item';
      b.style.left = `${at[k][0]}px`; b.dataset.sd = Math.sign(at[k][0]);
      if (at[k][1] == null) { b.classList.add('up'); b.style.bottom = `${RING_UP}px`; } else b.style.top = `${at[k][1]}px`;
      if (it.stop) { b.classList.add('stop'); b.innerHTML = '<span class="q-ring-ico"><i></i></span><span class="q-ring-name">Stopp</span>'; b.addEventListener('click', () => { closeMenu(); send({ type: 'stop', unit: i }); }); }
      else {
        b.dataset.ab = it.a.id;
        b.setAttribute('aria-label', `${it.a.name}, Stufe ${it.a.level}`);
        b.innerHTML = `<span class="q-ring-ico">${abIcon(it.a)}<span class="q-cd"></span>${chg(it.a)}</span>${dots(it.a.level)}<span class="q-ring-name">${esc(it.a.name)}</span>`;
        b.addEventListener('click', () => chooseAbility(i, it.a.id));
      }
      ringEl.appendChild(b);
    });
    ringEl.classList.remove('hidden');
    // Symbole und Namen relativ zur Ringmitte (offset* ohne die Einblend-Animation), für placeMenu
    ringBox = [...ringEl.querySelectorAll('.q-ring-ico, .q-ring-name')].map(n => {
      const b = n.closest('.q-ring-item');
      return { sd: +b.dataset.sd, x: b.offsetLeft + n.offsetLeft, y: b.offsetTop + n.offsetTop, w: n.offsetWidth, h: n.offsetHeight };
    });
    ringW = RING_W[0];
    sfx.play('special');
    tutStep(2);
  }
  function closeMenu() { menuFor = -1; ringEl.classList.add('hidden'); }

  // ---------- HUD ----------
  function buildTeam() {
    teamEl.innerHTML = '';
    for (const u of st.units) {
      const b = document.createElement('button'), theirs = !isMine(u.i); // Koop: Rüther des Partners mit Namens-Etikett, Gesicht unverändert
      b.className = theirs ? 'q-por theirs' : 'q-por';
      b.dataset.u = u.i;
      b.setAttribute('aria-label', theirs ? `${short(u.id)} (${coop.partner.name})` : short(u.id));
      b.innerHTML = `<img class="r-${esc(u.rarity)}" src="${face(u.id)}" alt=""><span class="q-hp"><i></i></span><span class="q-carry hidden"></span>`
        + (theirs ? `<span class="q-owner">${esc(coop.partner.name)}</span>` : '');
      b.addEventListener('click', () => {
        if (!st || st.over) return;
        if (!isMine(u.i)) return msg(`Das ist ${whose(coop.partner.name)} Rüther.`);
        if (lastTap.p === u.i && performance.now() - lastTap.t < DOUBLE_MS) { lastTap = {}; return openMenu(u.i); }
        lastTap = { p: u.i, t: performance.now() };
        select([u.i]);
      });
      teamEl.appendChild(b);
    }
    const all = document.createElement('button');
    all.className = 'q-all';
    all.textContent = 'Alle';
    all.addEventListener('click', () => { if (st && !st.over) select(upUnits()); });
    if (!st.solo) teamEl.appendChild(all); // solo: nur einer, „Alle“ wäre sinnlos
  }
  function buildPowers() {
    const one = sel.length === 1 ? st.units[sel[0]] : null, key = one ? `${one.i}` : 'team';
    if (key === powersKey) return;
    powersKey = key;
    powersEl.innerHTML = '';
    if (!one) { powersEl.innerHTML = `<span class="q-powers-none">${coop && !coop.alone ? 'Deine Rüther gewählt' : 'Ganzes Team gewählt'}</span>`; return; }
    for (const ab of abs[one.i]) {
      const b = document.createElement('button');
      b.className = 'q-ab';
      b.dataset.ab = ab.id;
      b.setAttribute('aria-label', `${ab.name}, Stufe ${ab.level}`);
      b.innerHTML = `${abIcon(ab)}<span class="q-cd"></span>${chg(ab)}${dots(ab.level)}`;
      b.addEventListener('click', () => { if (st && !st.over) chooseAbility(one.i, ab.id); });
      powersEl.appendChild(b);
    }
    if (abs[one.i].length < 3) { // dritter Slot leer: Hinweis auf die Sammlung
      const b = document.createElement('button');
      b.className = 'q-ab free';
      b.textContent = 'frei';
      b.addEventListener('click', () => msg('Dritter Slot frei. Kauf in der Sammlung eine Fähigkeit aus seinem Pool.', 2600));
      powersEl.appendChild(b);
    }
  }
  // Abklingzeit als Tortenstück und Sekunden, Ladungen als Zahl (Feierabend: 0 = aufgebraucht)
  function cdView(node, u, ab) {
    const left = Math.max(0, (u.cd[ab.id] || 0) - st.time), n = ab.charges != null ? u.charges[ab.id] || 0 : null;
    node.classList.toggle('cool', left > 0 || n === 0 || !!u.item || u.down || !!st.locked?.[ab.id]);
    node.classList.toggle('locked', !!st.locked?.[ab.id]);
    node.style.setProperty('--cd', ab.cd ? (left / ab.cd).toFixed(3) : '0');
    setText(node.querySelector('.q-cd'), left > 0 ? `${Math.ceil(left / 1000)}` : '');
    if (n != null) setText(node.querySelector('.q-chg'), `${n}×`);
  }
  // HUD-Hinweis aus den Fänger-Typen der Karte: Kieser-Zähler mit aktuellem Belohnungsstand bzw. die Strafe fürs Erwischtwerden
  const kieserReward = n => { const r = QUEST_SATS[st.missionId]; return r?.kieser ? Math.max(r.min || 0, r.base - r.kieser * n) : null; };
  const videoCost = () => QUEST_SATS[st.missionId]?.video || 0;
  function noteText() {
    if (st.cost) return `Upgrades: −${fmt(st.cost)}`; // v18: Berater haben ein Upgrade verkauft
    if (catcher.kieser) { const r = kieserReward(st.kieser); return `Kieser: ${st.kieser}${r == null ? '' : ` · ${fmt(r)}`}`; }
    if (catcher.video) return `Videos: ${st.videos}${st.videos && videoCost() ? ` · −${fmt(st.videos * videoCost())}` : ''}`;
    return catcher.fine ? `Erwischt = −${fmt(catcher.fine)}` : '';
  }
  function hud() {
    const o = st.objective, need = o.type === 'steal' || NEW_GOAL.has(o.type) ? o.min : o.total;
    setText(goalN, o.type === 'steal' && o.done >= o.min ? `${o.done}` : `${o.done}/${need}`);
    hudX();
    goalN.classList.toggle('done', o.done >= o.min);
    const left = st.timeLimit == null ? Infinity : st.timeLimit - st.time;
    setText(timeEl, left === Infinity ? st.mission.ohneUhr || 'Keine Eile' : mmss(left));
    timeEl.classList.toggle('low', left < 30_000);
    const note = noteText();
    setText(noteEl, note);
    noteEl.classList.toggle('hidden', !note);
    const w = `${Math.round(st.alarm * 100)}%`;
    if (alarmFill.style.width !== w) alarmFill.style.width = w;
    alarmBox.classList.toggle('full', st.fullAlarm);
    edge.classList.toggle('full', st.fullAlarm && !st.over);
    for (const b of teamEl.querySelectorAll('.q-por')) {
      const u = st.units[b.dataset.u], hp = `${Math.round(100 * u.hp / u.maxHp)}%`, fill = b.querySelector('.q-hp i');
      if (fill.style.width !== hp) fill.style.width = hp;
      fill.classList.toggle('low', u.hp / u.maxHp <= 0.3);
      b.classList.toggle('on', sel.includes(u.i));
      b.classList.toggle('down', u.down);
      b.classList.toggle('busy', !!u.busy);
      b.classList.toggle('held', !!u.held);
      const c = b.querySelector('.q-carry'), t = u.item ? 'PS3' : u.thing ? thingLabel(u.thing) : u.carry ? `${u.carry}${u.interest ? `+${u.interest}` : ''}` : ''; // v13: „2+1“ = Zinseszins
      setText(c, t);
      c.classList.toggle('hidden', !t);
      c.classList.toggle('ps3', !!u.item);
      c.classList.toggle('txt', !u.item && !!u.thing); // Name der getragenen Sache: links bündig, eine Zeile (css/quest.css)
    }
    buildPowers();
    const one = sel.length === 1 ? st.units[sel[0]] : null;
    if (one) for (const b of powersEl.querySelectorAll('.q-ab[data-ab]')) cdView(b, one, abOf(one.i, b.dataset.ab));
    if (menuFor >= 0) for (const b of ringEl.querySelectorAll('[data-ab]')) cdView(b, st.units[menuFor], abOf(menuFor, b.dataset.ab));
    el.classList.toggle('q-over', st.over);
    extractBtn.disabled = !canExtract(st);
    extractBtn.classList.toggle('ready', !extractBtn.disabled);
    const briefing = briefingOpen() || tut >= 0; // Briefing/Tutorial halten das Spiel selbst an
    pauseBtn.disabled = briefing;
    setText(pauseBtn, paused && !briefing ? 'Weiter' : 'Pause');
    pauseBtn.classList.toggle('on', paused && !briefing);
    const gone = !!coop?.gone; // Koop: Verbindung weg
    setText(pausedEl, gone ? `Verbindung zu ${coop.partner.name} weg …` : 'Pause · Befehle gehen trotzdem');
    pausedEl.classList.toggle('hidden', !(paused || gone) || !!ending || briefing || !!mini || !!cut);
    regelnEl.classList.toggle('hidden', pausedEl.classList.contains('hidden') || gone || !st.mission.tipps); // ibiza:missionen
    if (mini) drawMini();
  }

  // v18: Ofen-Uhr (blass → goldbraun → verbrannt), Weck-Leiste, Takt der Mission, Seife
  const thingLabel = n => st.things?.[n]?.label || n;
  const setW = (node, k) => { const w = `${Math.round(clamp(k) * 100)}%`, f = node.querySelector('.fill'); if (f.style.width !== w) f.style.width = w; };
  function hudX() {
    const M = st.mission, tk = M.takt;
    // >>> ibiza:missionen  Warum: Wasserstand als Leiste (voll = Grund 'flut'), nur wenn die Mission daran scheitern kann
    if (st.flut) { st.flut.stand = !!M.flut.ende && !M.meter; if (st.flut.stand) { const k = st.flut.basis / M.flut.ende; setText(meterEl.querySelector('b'), st.flut.rate > 0.004 ? 'Wasser steigt' : st.flut.rate < -0.004 ? 'Wasser fällt' : 'Wasser steht'); setW(meterEl, k); meterEl.classList.toggle('low', k >= 0.75); } }
    // <<<
    xEl.classList.toggle('hidden', !(st.flut?.stand || st.oven || M.wake || tk || M.strikes || M.meter || st.light));
    strikesEl.classList.toggle('hidden', !M.strikes);
    if (M.strikes) { setText(strikesEl.firstChild, `Erwischt ${st.strikes}/${M.strikes}`); strikesEl.classList.toggle('low', st.strikes >= M.strikes - 1); }
    ovenEl.classList.toggle('hidden', !st.oven);
    if (st.oven) {
      const k = 1 - clamp((st.oven.until - st.time) / st.oven.ms), c = nuggetColor(k), dot = ovenEl.querySelector('i');
      if (dot.style.backgroundColor !== c) { dot.style.backgroundColor = c; ovenEl.querySelector('.fill').style.backgroundColor = c; }
      setW(ovenEl, k);
      const OL = M.oven.labels || ['Ofen: blass', 'Ofen: goldbraun', 'Ofen: dunkel!', 'Ofen: brennt an!']; // Krämer-Finale: Geduld statt Ofen
      setText(ovenEl.querySelector('b'), OL[k < 0.4 ? 0 : k < 0.75 ? 1 : k < 0.92 ? 2 : 3]);
      ovenEl.classList.toggle('low', k >= 0.75);
    }
    wakeEl.classList.toggle('hidden', !M.wake);
    if (M.wake) { setW(wakeEl, st.wake); wakeEl.classList.toggle('low', st.wake >= 0.6); }
    // Jahr 2027: Leiste der Mission (mission.meter, z. B. „Nass“) und Batterie des Lichtkegels (mission.light)
    meterEl.classList.toggle('hidden', !M.meter && !st.flut?.stand);
    if (M.meter) { setText(meterEl.querySelector('b'), M.meter.label || 'Leiste'); setW(meterEl, st.meter); meterEl.classList.toggle('low', st.meter >= 0.6); }
    regelHud(); // ibiza:missionen
    lightEl.classList.toggle('hidden', !st.light);
    if (st.light) { setText(lightEl.querySelector('b'), M.light.label || 'Batterie'); setW(lightEl, st.light.left / st.light.ms); lightEl.classList.toggle('low', st.light.left / st.light.ms <= 0.25); }
    taktEl.classList.toggle('hidden', !tk);
    if (tk) {
      const ph = (st.time + (tk.offset || 0)) % (tk.a + tk.b), on = ph >= tk.a;
      setText(taktEl.querySelector('b'), on ? tk.label || 'läuft' : `${tk.label || 'Takt'}: Pause`);
      setW(taktEl, on ? 1 - (ph - tk.a) / tk.b : ph / tk.a);
      taktEl.classList.toggle('on', on);
      taktEl.classList.toggle('lang', (tk.label || '').length > 34); // Jahr 2027: mit „: Pause“ breiter als die Zeile bei 375 px, die Leiste lag dann außerhalb des Bildes
    }
    // v19: „… werfen“, solange der gewählte Rüther eine Wurfsache trägt
    const thrower = actors().find(i => st.things[st.units[i].thing]?.throw);
    throwBtn.classList.toggle('hidden', thrower == null);
    if (thrower == null) throwArm = -1;
    else { setText(throwBtn, throwArm >= 0 ? 'Ziel antippen' : `${thingLabel(st.units[thrower].thing)} werfen`); throwBtn.classList.toggle('on', throwArm >= 0); }
    setText(soapBtn, `Seife ${st.soap}`);
    soapBtn.disabled = !(st.soap > 0) || st.over;
  }
  throwBtn.addEventListener('click', () => { const i = st && !st.over ? actors().find(k => st.things[st.units[k].thing]?.throw) : null; throwArm = i == null || throwArm >= 0 ? -1 : i; });
  soapBtn.addEventListener('click', () => { const i = actors()[0]; if (st && !st.over && i != null) send({ type: 'soap', unit: i }); else if (st && !st.over) msg('Erst einen Rüther antippen.'); });

  // Koop-Gast: Pause ist ein Wunsch an den Host (qp); paused selbst kommt mit jedem qs zurück
  function setPaused(p) {
    if (remote()) { if (!st?.over) coop.link.send({ t: 'qp', on: !!p }); return; }
    paused = !!p; if (!paused) lastTs = 0;
  }
  // Bei offener Minikarte heißt der Knopf „Weiter“: Karte zu und weiter, nicht blind hinter der Karte weiterspielen
  function togglePause() { if (mini) { closeMini(); setPaused(false); } else setPaused(!paused); }
  pauseBtn.addEventListener('click', () => { if (st && !st.over && tut < 0) togglePause(); });
  extractBtn.addEventListener('click', () => send({ type: 'extract' }));
  quitBtn.addEventListener('click', async () => {
    if (!st || st.over || quitAsk) return;
    quitAsk = true;
    const was = paused, run = seq;
    setPaused(true);
    // v20: Türchen und Weihnachts-/Neujahrsmissionen laufen ohne Haunebu (vorher hieß es auch dort „Die Haunebu hebt ab“)
    const why = coop && !coop.alone ? 'Aufgeben beendet die Quest für euch beide.' : eventRun ? 'Du gehst ohne Beute. Die Mission zählt als nicht geschafft, du kannst sie aber nochmal spielen.' : 'Die Haunebu hebt ohne Beute ab. Die Quest zählt als nicht geschafft.';
    // fester Text: Die Weltebene darf ihn stellen (wort(schlüssel, heutiger Text) → Text; die zweite Welt hat keinen Urlaub). Ohne Eintrag gilt der heutige.
    const wort = (k, heute) => welt.wort(k, heute);
    const i = await popup(welt ? { title: wort('abreisen-titel', 'Abreisen?'), html: `<p>${esc(wort('abreisen-text', 'Der Urlaub wartet hier auf euch. Beim nächsten Mal geht es an derselben Stelle weiter.'))}</p>`, buttons: [{ label: 'Bleiben', primary: true }, { label: 'Abreisen' }] } // ibiza:welt
      : { title: 'Aufgeben?', html: `<p>${why}</p>`, buttons: [{ label: 'Weiterspielen', primary: true }, { label: 'Aufgeben', danger: true }] });
    quitAsk = false;
    if (run !== seq || !st || st.over) return;
    if (i === 1) send({ type: 'abort' }); else setPaused(was);
  });
  el.addEventListener('click', e => { if (e.target.closest('button')) sfx.play('click'); });
  stampEl.addEventListener('click', () => finish());
  function onKey(e) {
    if (!st || st.over) return;
    if (e.key === ' ' && tut < 0 && cardEl.classList.contains('hidden')) { togglePause(); e.preventDefault(); }
    if (e.key === 'Escape') { endAim(); closeMenu(); closeMini(); }
  }
  function onHide() { if (document.hidden && st && !st.over) setPaused(true); else if (!document.hidden && welt && !briefingOpen()) setPaused(false); /* ibiza:welt  dort gibt es keinen Knopf „Weiter“ */ }

  // >>> ibiza:missionen  Warum: Regeln stehen nicht mehr vor dem Spiel, sondern kommen im Spiel, wenn sie zum ersten Mal dran sind (mission.tipps, tipps.js):
  // ein Zettel unten, ein Ring an der Stelle, einmal je Spieler (tipps an start(), sonst dieses Gerät). Unter „Pause“ stehen alle zum Nachlesen.
  let tippAn = null, tippAb = 0, tippRing = 0, tippKenn = null; // läuft gerade { t, ort, bis } · frühestens ab · nächster Ring · { gesehen: Set, merke(id) }
  const TIPP_KEY = 'ruether-go-quest-tipps';
  function tippStart(x) {
    tippAn = null; tippAb = 0; tippEl.classList.add('hidden'); tippKenn = null;
    if (!st.mission.tipps) return;
    const id = st.mission.id;
    if (x) { tippKenn = { gesehen: new Set(x.gesehen(id)), merke: t => x.merke(id, t) }; return; }
    let alle = {}; try { alle = JSON.parse(localStorage.getItem(TIPP_KEY)) || {}; } catch { /* dann eben neu */ }
    const l = Array.isArray(alle[id]) ? alle[id] : [];
    tippKenn = { gesehen: new Set(l), merke: t => { l.push(t); alle[id] = l; try { localStorage.setItem(TIPP_KEY, JSON.stringify(alle)); } catch { /* voll: dann kommt er beim nächsten Mal noch einmal */ } } };
  }
  function tippZu() { tippAn = null; tippAb = gt + 1800; tippEl.classList.add('hidden'); }
  function tippSchritt() {
    if (!tippKenn || briefingOpen() || tut >= 0) return;
    if (tippAn) {
      if (gt >= tippAn.bis) return tippZu();
      if (tippAn.ort && gt >= tippRing) { tippRing = gt + 900; ring(tippAn.ort.x, tippAn.ort.y, 0.9, GOLD, 850); }
      return;
    }
    if (gt < tippAb) return;
    tippAb = gt + 250; // viermal je Sekunde nachsehen reicht
    const f = faellig(st, tippKenn.gesehen);
    if (!f) return;
    tippKenn.gesehen.add(f.tipp.id); tippKenn.merke(f.tipp.id);
    tippAn = { t: f.tipp, ort: f.ort, bis: gt + lesezeit(f.tipp.sagt) }; tippRing = 0;
    setText(tippEl.querySelector('span'), f.tipp.sagt); tippEl.classList.remove('hidden', 'pop'); void tippEl.offsetWidth; tippEl.classList.add('pop'); sfx.play('quest');
  }
  tippEl.addEventListener('click', tippZu);
  // Zum Nachlesen: was man schon kennt, dann der Rest. Die Karte hält das Spiel an wie das Briefing
  regelnEl.addEventListener('click', () => {
    const m = st.mission, l = tippsVon(st), da = l.filter(t => tippKenn.gesehen.has(t.id)), rest = l.filter(t => !tippKenn.gesehen.has(t.id)), li = q => q.map(t => `<li>${esc(t.sagt)}</li>`).join('');
    cardEl.innerHTML = `<p class="q-card-place">${esc(m.name)}</p><p class="q-card-hint">${esc(m.hint)}</p><p class="q-card-var"><b>Heute: ${esc(st.variant.name)}.</b> ${esc(st.variant.desc)}</p>${da.length ? `<h3>Das wisst ihr schon</h3><ul class="q-card-regeln">${li(da)}</ul>` : ''}${rest.length ? `<h3>Das kommt noch</h3><ul class="q-card-regeln neu">${li(rest)}</ul>` : ''}<button class="primary q-go">Zurück</button>`;
    cardEl.classList.remove('hidden'); cardEl.scrollTop = 0; cardEl.querySelector('.q-go').addEventListener('click', () => cardEl.classList.add('hidden'));
  });
  // <<<

  // ---------- Einstieg: Briefing und Tutorial ----------
  function showIntro(withTut) {
    const m = st.mission, v = st.variant, solo = st.solo ? ` · Solo: ${esc(short(st.units[0].id))}` : '';
    const where = st.layoutId != null && st.layout?.name ? `<span class="q-card-layout">Karte: ${esc(st.layout.name)}${st.mirror ? ' · gespiegelt' : ''}</span>` : '';
    const warn = catcher.fine ? `<p class="q-card-warn">Erwischt = −${fmt(catcher.fine)} Sats Strafe</p>` : '';
    cardEl.innerHTML = `<p class="q-card-place">${esc(m.place)}</p><h2>${esc(m.name)}</h2>`
      + (m.tipps ? `<p>${esc(m.intro)}</p><p class="q-card-hint">${esc(m.hint)}</p>` /* ibiza:missionen: Geschichte und Aufgabe, mehr nicht */ : `<p class="q-card-var">${where}<b>Variante: ${esc(v.name)}.</b> ${esc(v.desc)}</p><p>${esc(m.intro)}</p><p class="q-card-hint">${esc(m.hint)}</p><p class="q-card-melee">${esc(m.nofight ? (m.fines ? 'Festquatschen kostet Zeit, ein Ranger kostet Sats.' : 'Erwischt kostet Zeit, nicht Leben.') : MELEE_HINT)}</p>${warn}`)
      + `<div class="q-card-team">${st.units.map(u => `<img class="r-${esc(u.rarity)}" src="${face(u.id)}" alt="${esc(short(u.id))}">`).join('')}</div>`
      + `<p class="q-card-meta">${esc(m.objective.label)} · ${st.timeLimit == null ? m.ohneUhr || 'Keine Eile' /* ibiza:missionen: ohneUhr = warum es trotzdem eilt */ : mmss(st.timeLimit)}${solo}${coop ? ` · Koop mit ${esc(coop.partner.name)}` : ''}</p><button class="primary q-go">Los!</button>`;
    cardEl.classList.remove('hidden');
    cardEl.querySelector('.q-go').addEventListener('click', () => {
      if (goWait()) return;
      cardEl.classList.add('hidden');
      if (withTut) { tut = 0; showTut(); } else setPaused(false);
    });
    updateGo();
  }
  // Koop: Host wartet auf qr des Gasts, der Gast auf das erste qs ohne Pause (Host hat „Los!“ gedrückt)
  const goWait = () => remote() || (hosting() && !coop.ready);
  function updateGo() {
    const b = cardEl.querySelector('.q-go');
    if (!b) return;
    b.disabled = goWait();
    setText(b, goWait() ? `Warte auf ${coop.partner.name} …` : 'Los!');
  }
  function showTut() {
    const s = TUT[tut];
    tutEl.className = `q-tut at-${s.at}`;
    setText(tutEl.querySelector('p'), tut === 0 && st.solo ? `Tipp auf ${short(st.units[0].id)}s Gesicht, um ihn zu wählen. Diesmal ist er allein unterwegs.` : s.text);
  }
  function tutStep(k) {
    if (tut !== k) return;
    tut++;
    if (tut < TUT.length) return showTut();
    tut = -1;
    tutEl.classList.add('hidden');
    try { localStorage.setItem(TUT_KEY, '1'); } catch { /* egal */ }
    setPaused(false);
  }
  tutEl.querySelector('button').addEventListener('click', () => tutStep(tut));
  const tutSeen = () => { try { return localStorage.getItem(TUT_KEY) === '1'; } catch { return true; } };

  // ---------- Events der Engine → Animationen, Sounds ----------
  function handle(events) {
    for (const e of events) {
      const U = e.unit != null ? st.units[e.unit] : null;
      if (st.mission.regie?.ereignis?.(e, V)) continue; // ibiza:missionen
      switch (e.type) {
        case 'path':
          if (!isMine(e.unit)) break; // Wege des Partners zeigt die gestrichelte Linie
          ring(e.to.x + 0.5, e.to.y + 0.5, 0.45, PAPER, 450);
          sfx.play('step');
          tutStep(1);
          break;
        case 'fail': // Koop: nur beim Absender des Befehls (by), sonst für eigene Einheiten und ohne Einheit
          if (e.by ? !coop || e.by === coop.role : e.unit == null || isMine(e.unit)) { msg(e.text); sfx.play('warn'); }
          break;
        case 'interactStart':
          sfx.play('tap');
          if (e.kind === 'revive') say({ u: e.unit }, 'Steh auf, wir sind noch nicht fertig!', 2000);
          break;
        case 'interactCancel':
          if (e.reason !== 'befehl') text({ u: e.unit }, e.reason === 'entdeckt' ? 'Entdeckt!' : e.reason === 'erwischt' ? 'Erwischt!' : 'Autsch!', RED, 14);
          break;
        case 'steal':
          if (!e.instant) coinsFly(e.x, e.y, U.x, U.y - 0.6, 1);
          if (e.shared) coinsFly(e.x, e.y, U.x, U.y - 0.6, e.n, 420); // Wallet Stufe 3: Teamkamerad kriegt mit
          sfx.play('steal');
          if (!e.instant || e.shared) text({ x: e.x, y: e.y - 0.5 }, `+${e.n}`, GOLD, 16); // Wallet: das „+n“ steht schon am Rüther (case 'wallet')
          break;
        case 'vaultEmpty': text({ x: e.x, y: e.y - 0.4 }, 'leer', PAPER, 13); break;
        case 'sabotage':
          burst(e.x, e.y, 14, { colors: ['#4a4a4a', '#7a7a7a', AMBER], up: 50, grav: -20, speed: 30, ms: 1200, size: 4 });
          text({ x: e.x, y: e.y - 1.4 }, `Sabotiert ${e.done}/${e.total}`, GOLD, 15, 1400);
          say({ u: e.unit }, 'Dosenbier im Tank. Die fliegt nie wieder.', 2200);
          sfx.play('hit');
          break;
        case 'pickup':
          pop('art/q-ps3.png', e.x, e.y - 0.4, { size: 30, ms: 700 });
          text({ x: e.x, y: e.y - 0.6 }, 'PS3!', GOLD, 18);
          sfx.play('catch');
          break;
        case 'unplug':
          burst(e.x, e.y, 18, { kind: 'spark', colors: [GOLD, PAPER, TEAL], speed: 90, up: 20, grav: 60, ms: 700, size: 1.4 });
          text({ x: e.x, y: e.y - 0.6 }, 'Stecker raus!', GOLD, 16, 1400);
          sfx.play('breakout');
          break;
        case 'revive':
          burst(e.x, e.y, 8, { kind: 'heart', colors: [RED, '#F07A8A'], speed: 25, up: 50, grav: -10, ms: 1100, size: 1.4 });
          text({ u: e.target }, `+${e.hp}`, TEAL, 16);
          sfx.play('levelup');
          break;
        case 'deliver':
          // Texte über der Untertasse, nicht auf den Gesichtern der oberen Plattform-Reihe
          if (e.coins) { coinsFly(e.x, e.y - 0.5, pad.x, pad.y, e.coins, 500); text({ x: pad.x, y: pad.y0 - 1.2 }, `+${e.coins}${e.interest ? ` (Zins +${e.interest})` : ''}`, GOLD, 20, 1300); sfx.play('coin'); }
          if (e.item) { text({ x: pad.x, y: pad.y0 - 1.2 }, 'PS3 an Bord!', GOLD, 18, 1500); sfx.play('win'); }
          break;
        case 'objective':
          goalN.classList.remove('pop'); void goalN.offsetWidth; goalN.classList.add('pop');
          if (e.reached && !reached && st.mission.finish !== 'goal') { reached = true; msg(st.mission.nofight ? 'Ziel erfüllt! Alle zurück zum Start.' : 'Ziel erfüllt! Alle auf die Plattform und abheben.', 3200); sfx.play('quest'); }
          else if (!e.reached) reached = false; // v18: Zurücksetzer können es wieder nehmen
          break;
        case 'ability': ability(e, U); break;
        case 'doorOpen':
          burst(e.x, e.y, 8, { colors: [GOLD, TEAL], speed: 40, up: 30, ms: 600 });
          if (e.by != null) say({ u: e.by }, 'Plus 70 Prozent. Auch auf Türen.', 2000);
          if (e.silent) text({ x: e.x, y: e.y - 1.6 }, 'lautlos', PAPER, 12, 1300);
          if (miniBase?.cv) miniBase.cv = paintMini(st, th, miniBase.s); // Minikarte zeigt die Tür offen
          sfx.play('coin');
          break;
        case 'noise': {
          const n = NOISE[e.kind] || NOISE.can;
          for (let k = 0; k < (e.kind === 'alarmanlage' ? 3 : 2); k++) ring(e.x, e.y, e.r, n.c, 800, k * 220);
          if (n.t) text({ x: e.x, y: e.y - 1 }, n.t, n.c, 18, 1200);
          sfx.play(e.kind === 'alarmanlage' ? 'warn' : 'hit');
          break;
        }
        case 'bait': effAt.set(e.effect, now()); burst(e.x, e.y, 10, { colors: MMS, speed: 40, up: 30, ms: 500 }); break;
        case 'baitTaken': say({ e: e.enemy }, e.say); break;
        case 'stun': {
          flash.set(st.enemies[e.enemy], now() + 140);
          if (e.bounce != null) throwArc(THROWN.controller, e.fromX, e.fromY - 0.3, e.x, e.y, 320, { size: 22, spin: 5 * Math.PI }); // Abpraller
          if (e.reason === 'controller' || e.reason === 'slip') burst(e.x, e.y - 0.3, 6, { kind: 'star', colors: [GOLD], speed: 50, up: 30, ms: 700, size: 1.3 });
          if (STUN_TXT[e.reason]) text({ e: e.enemy }, STUN_TXT[e.reason], e.reason === 'hack' || e.reason === 'lizenz' ? TEAL : GOLD, 16);
          if (e.reason === 'eat') {
            burst(e.x, e.y, 6, { colors: ['#7FD36B', '#4E9A3C'], speed: 20, up: 20, grav: -30, ms: 1000 });
            if (e.left > 0) text({ x: e.x, y: e.y - 1.3 }, 'Da ist noch eine Portion!', MMS[3], 13, 1600);
          }
          if (e.reason === 'slip') burst(e.x, e.y + 0.2, 12, { colors: [GOLD, PAPER, AMBER], speed: 50, up: 40, grav: 160, ms: 700, size: 3 });
          if (e.reason === 'lizenz') burst(e.x, e.y - 0.3, 10, { kind: 'spark', colors: [TEAL, PINK], speed: 60, up: 20, grav: 0, ms: 600, size: 1.3 });
          if (e.listener) text({ x: e.x, y: e.y - 1.4 }, 'hört zu …', PAPER, 13, 1500);
          say({ e: e.enemy }, e.say);
          if (e.reason === 'controller' || e.reason === 'slip') sfx.play('hit');
          break;
        }
        case 'wake': say({ e: e.enemy }, e.say); break;
        case 'ko':
          burst(e.x, e.y - 0.3, 8, { kind: 'star', colors: [GOLD, PAPER], speed: 60, up: 40, ms: 800, size: 1.3 });
          if (e.tied) text({ e: e.enemy }, 'Gefesselt!', GOLD, 18, 1300); // „KO“ steht schon als Dauer-Label
          sfx.play('hit');
          break;
        case 'suspicious': popAt.set(st.enemies[e.enemy], now()); say({ e: e.enemy }, e.say); sfx.play('tap'); break;
        case 'alert': {
          const en = st.enemies[e.enemy];
          popAt.set(en, now());
          say({ e: e.enemy }, e.say);
          if (e.megafon) { for (let k = 0; k < 3; k++) ring(e.x, e.y, 3, RED, 700, k * 180); text({ e: e.enemy }, 'MEGAFON!', RED, 18, 1300); }
          if (e.muted) { text({ x: e.x, y: e.y - 1.5 }, 'Funkloch: keiner hört ihn', '#9AA0A6', 13, 1800); sfx.play('warn'); break; } // WLAN Stufe 3
          pulseEdge(); sfx.play('alarm'); haptic([60, 40, 60]);
          break;
        }
        case 'calm': case 'lost': say({ e: e.enemy }, e.say); break;
        case 'hit': {
          const target = e.from === 'enemy' ? U : st.enemies[e.enemy];
          flash.set(target, now() + 160);
          text(e.from === 'enemy' ? { u: e.unit } : { e: e.enemy }, `-${e.damage}`, e.from === 'enemy' ? RED : PAPER, 15, 900);
          if (rt - hitSfxAt > 160) { hitSfxAt = rt; sfx.play('hit'); }
          if (e.from === 'enemy') haptic(20);
          break;
        }
        case 'down':
          text({ u: e.unit }, 'K.O.', RED, 20, 1400);
          burst(e.x, e.y, 6, { kind: 'star', colors: [GOLD], speed: 40, up: 30, ms: 900, size: 1.3 });
          say({ u: e.unit }, 'Ich bleib hier liegen. Holt mich!', 2400);
          sfx.play('lose'); haptic(90);
          if (sel.includes(e.unit)) { const rest = sel.filter(i => !st.units[i].down); select(rest.length ? rest : upUnits().slice(0, 1), { keepFollow: true }); }
          break;
        case 'fullAlarm': msg('VOLLALARM! Gleich kommt Verstärkung.', 3000); sfx.play('alarm'); haptic([80, 50, 80, 50, 80]); break;
        case 'alarmOff': msg('Der Alarm ist vorbei.'); sfx.play('quest'); break;
        case 'reinforce':
          ring(e.x, e.y, 1.5, RED, 900);
          text({ x: e.x, y: e.y - 0.5 }, 'Verstärkung!', RED, 18, 1500);
          sfx.play('rage');
          break;
        case 'effectEnd': effectEnd(e); break;
        // ---------- v9 ----------
        case 'valve':
          valveAt.set(e.obj, now());
          burst(e.x, e.y - 0.3, 14, { colors: ['#9fd0ea', PAPER, '#5c9fcf'], speed: 50, up: 50, grav: 160, ms: 800, size: 3 });
          text({ x: e.x, y: e.y - 1.3 }, `${st.mission.texts?.valve || 'Kein Wasser mehr!'} ${e.done}/${e.total}`, TEAL, 15, 1600);
          say({ u: e.unit }, e.done >= e.total ? 'Ohne Wasser keine Dusche. Ungeschlagen logisch.' : 'Zugedreht. Weiter.', 2200, 1500); // erst nach dem Text überm Ventil
          sfx.play('breakout');
          break;
        case 'ignite':
          burst(e.x, e.y - 0.5, 16, { kind: 'spark', colors: [GOLD, AMBER, RED], speed: 70, up: 60, grav: 40, ms: 900, size: 1.4 });
          text({ x: e.x, y: e.y - 1.6 }, `${st.mission.texts?.fire || 'Es brennt!'} ${e.done}/${e.total}`, AMBER, 15, 1600);
          sfx.play('hit');
          break;
        case 'fireSpotted':
          for (let k = 0; k < 2; k++) ring(e.x, e.y, 1.6, RED, 800, k * 250);
          if (e.enemies?.length) say({ e: e.enemies[0] }, e.say);
          msg(st.mission.texts?.spotted || 'Ein Ranger hat das Feuer gesehen und kommt löschen. Weg da!', 2600); // Jahr 2027: texts.spotted, wenn kein Ranger löscht
          sfx.play('warn');
          break;
        case 'bark':
          for (let k = 0; k < 3; k++) ring(e.x, e.y, e.r, AMBER, 700, k * 200);
          text({ e: e.enemy }, 'WAU!', AMBER, 20, 1100);
          sfx.play('warn');
          break;
        case 'whistle':
          for (let k = 0; k < 2; k++) ring(e.x, e.y, 3, PAPER, 600, k * 160);
          text({ e: e.enemy }, 'TRIIIL!', PAPER, 18, 1200);
          break;
        case 'coffee':
          if (e.phase === 'start') { say({ e: e.enemy }, e.say, 3200); sfx.play('tap'); }
          else burst(e.x, e.y - 0.6, 5, { colors: [PAPER], speed: 10, up: 30, grav: -30, ms: 900, size: 2 });
          break;
        case 'caffeinated':
          text({ e: e.enemy }, 'KOFFEIN!', GOLD, 16, 1300);
          say({ e: e.enemy }, e.say, 2400);
          sfx.play('rage');
          break;
        case 'kieser': kieserScene(e); break;
        case 'video': videoScene(e); break;
        case 'resumed': {
          const u = st.units[e.unit];
          prev = new WeakMap(); // harter Schnitt: Rüther und Stefan springen, nicht gleiten
          if (isMine(e.unit)) { cam = { x: u.x * TILE, y: u.y * TILE }; select([e.unit]); }
          msg(e.reason === 'video' ? `Video Nr. ${st.videos} überstanden. Zurück an der Haunebu, Moshe dreht weiter.` : `Kieser-Training #${st.kieser} überstanden. Zurück an der Haunebu, alles ist ruhig.`, 3000);
          break;
        }
        case 'caught': caught = e; haptic([120, 60, 120]); break;
        case 'end': endSequence(e); break;
        default: v10Event(e);
      }
    }
  }

  // v10: neue Engine-Events (Verhalten, platzierte Objekte, Tarnung)
  function v10Event(e) {
    if (flutEvent(e, st, { msg, text, say, burst, sfx, wurf: throwArc })) return; // ibiza:missionen
    const en = e.enemy != null ? st.enemies[e.enemy] : null;
    switch (e.type) {
      case 'regie': regieEvent(e); break; // ibiza:missionen
      case 'task': say({ e: e.enemy }, e.say); if (e.kind === 'sale' || e.kind === 'raubkopie') popAt.set(en, now()); break;
      case 'taskEnd':
        say({ e: e.enemy }, e.say);
        if (e.reason === 'wach') { popAt.set(en, now()); text({ e: e.enemy }, 'WACH!', RED, 18, 1200); sfx.play('warn'); }
        scolder.delete(e.enemy);
        break;
      case 'phone':
        for (let k = 0; k < 2; k++) ring(e.x, e.y, e.r, GREEN, 900, k * 260);
        text({ x: e.x, y: e.y - 1 }, 'KURS-ALARM!', GREEN, 16, 1400);
        sfx.play('coin');
        break;
      case 'puddle':
        burst(e.x, e.y, 14, { colors: [GOLD, PAPER, AMBER], speed: 45, up: 50, grav: 180, ms: 700, size: 3 });
        text({ x: e.x, y: e.y - 0.8 }, 'Pfütze!', GOLD, 14);
        break;
      case 'disguiseEnd':
        if (DISGUISE_END[e.reason]) text({ u: e.unit }, DISGUISE_END[e.reason], e.reason === 'zeit' ? PAPER : RED, 14, 1500);
        for (const sd of [-1, 1]) burst(e.x + sd * 0.65, e.y - 0.2, 4, { kind: 'spark', colors: [GOLD, PAPER], speed: 50, up: 20, grav: 0, ms: 600, size: 1.3, side: sd });
        break;
      case 'vpSend': say({ u: e.unit }, e.say, 2200); text({ e: e.enemy }, 'Zum Tor!', GOLD, 15, 1500); break;
      case 'routesSwapped': for (const i of e.enemies) text({ e: i }, 'Runde getauscht!', AMBER, 13, 1700); sfx.play('tap'); break;
      case 'gone':
        burst(e.x, e.y, 14, { colors: ['#8a8f94', PAPER], speed: 50, up: 40, grav: -20, ms: 800, size: 4 });
        if (e.quit !== false) pop('art/q-box.png', e.x, e.y - 0.4, { size: 26, ms: 1300, kind: 'rise' });
        text({ x: e.x, y: e.y - 1.2 }, e.quit === false ? 'Weg ist sie.' : 'Gekündigt!', GOLD, 16, 1600);
        say({ x: e.x, y: e.y }, e.say, 2200);
        sfx.play('quest');
        break;
      case 'alarmDrop': msg(`Der Kurs hat sich erholt: alle tiefenentspannt, Alarm −${Math.round(e.drop * 100)} %.`, 2800); sfx.play('quest'); break;
      case 'heard': popAt.set(en, now()); say({ e: e.enemy }, e.say); break;
      // ---------- v13: Moshe ----------
      case 'queue': // „12 Personen bestellen gerade“ steht
        effAt.set(e.effect, now());
        for (let k = 0; k < 2; k++) ring(e.x, e.y, e.r, GOLD, 900, k * 260);
        text({ x: e.x, y: e.y - 1.3 }, e.block ? 'SCHLANGE: KEIN DURCHKOMMEN' : '12 PERSONEN VOR IHNEN', GOLD, 15, 1500);
        sfx.play('coin');
        break;
      // ---------- v18 §6 ----------
      case 'use': {
        const D = st.legend[e.ch] || {}, at = { x: e.x, y: e.y - (D.tall ? 1.5 : 1.1) };
        if (D.enter && onPortal) { sfx.play('tap'); onPortal(D.enter, { x: Math.floor(e.x), y: Math.floor(e.y) }, D.name, e.unit); break; } // v21: Tür der Ibiza-Vorschau
        if (e.content === 'trap') { text(at, e.text, RED, 15, 1800); text({ u: e.unit }, 'hängt fest', RED, 13, 1600); sfx.play('warn'); haptic(40); break; }
        if (e.content === 'empty') { text(at, e.text, PAPER, 13, 1300); sfx.play('tap'); break; }
        if (e.text) text(at, e.text, GOLD, 15, 1600);
        else if (D.goal && Number.isFinite(e.n) && e.n < 1e9) text(at, e.n > 1 ? `${e.count}/${e.n}` : 'Erledigt!', GOLD, 15, 1400);
        if (e.oven) text({ x: e.x, y: e.y - 1.6 }, st.mission.oven?.did || 'Runtergedreht!', TEAL, 15, 1500);
        if (e.cp) later(() => { if (st) text({ u: e.unit }, 'Gespeichert', TEAL, 14, 1600); }, 700);
        if (e.gives) { text({ u: e.unit }, thingLabel(e.gives), GOLD, 14, 1300); burst(e.x, e.y - 0.3, 6, { kind: 'spark', colors: [GOLD, PAPER], speed: 40, up: 30, ms: 600, size: 1.2 }); }
        else burst(e.x, e.y - 0.3, 8, { colors: [GOLD, PAPER], speed: 40, up: 40, ms: 600 });
        say({ u: e.unit }, e.say, 2200);
        sfx.play(e.content === 'hit' || D.goal ? 'catch' : 'coin');
        break;
      }
      case 'talk': {
        popAt.set(en, now());
        say({ e: e.enemy }, e.say, Math.min(5000, e.ms));
        // Jahr 2027: wer festhält, ohne zu reden (Mücke: „Gestochen!“), nennt es am Gegnertyp (heldText) oder an der Mission (texts.held)
        const bits = [e.more ? (st.mission.teller?.more || 'Nachschlag! +1 Teller') : e.took ? `${thingLabel(e.took)} weg!` : ENEMY_TYPES[st.enemies[e.enemy]?.type]?.heldText || st.mission.texts?.held || 'Festgequatscht!', e.tagLabel ? `+ ${e.tagLabel}` : '', e.cost ? `−${fmt(e.cost)} Sats` : ''].filter(Boolean);
        bits.forEach((t, k) => later(() => { if (st) text({ u: e.unit }, t, k ? AMBER : RED, 14, 1500); }, k * 500));
        if (isMine(e.unit)) { sfx.play('warn'); haptic([40, 40, 40]); }
        break;
      }
      case 'free': text({ u: e.unit }, 'Weiter!', TEAL, 13, 900); break;
      case 'thrown': // Krämer-Missionen: nach der letzten Verwarnung zurück zum Speicherpunkt
        text({ u: e.unit }, e.cp ? 'Zurück zum Speicherpunkt' : 'Zurück zum Eingang', RED, 15, 2600); msg(e.text);
        if (isMine(e.unit)) { sfx.play('lose'); haptic([80, 40, 80]); cam.x = e.x * TILE; cam.y = e.y * TILE; follow = true; }
        break;
      case 'creak':
        ring(e.x, e.y, 1.2, e.wake >= 0.6 ? RED : PAPER, 500);
        text({ x: e.x, y: e.y - 0.6 }, e.unit < 0 ? 'Zu laut!' : 'KNARZ!', e.wake >= 0.6 ? RED : PAPER, 15, 1000);
        sfx.play(e.wake >= 0.6 ? 'warn' : 'step');
        break;
      case 'iceBreak':
        if (mapCv) repaintTiles(mapCv, st, Math.floor(e.x), Math.floor(e.y));
        hasWater = true; brokenN = st.broken.length;
        if (miniBase?.cv) miniBase.cv = paintMini(st, th, miniBase.s);
        burst(e.x, e.y, 10, { colors: ['#dff1fb', '#86cbe4', PAPER], speed: 50, up: 30, grav: 160, ms: 600, size: 3 });
        text({ x: e.x, y: e.y - 0.5 }, 'KNACK!', SKY, 14, 900);
        sfx.play('hit');
        break;
      case 'lap':
        if (e.ok) { text({ u: e.unit }, `Im Bild! ${e.n}/${st.objective.min}`, GOLD, 16, 1500); sfx.play('coin'); }
        else text({ u: e.unit }, 'zählt nicht', '#9AA0A6', 13, 1200);
        break;
      case 'bring':
        text({ x: pad.x, y: pad.y0 - 0.6 }, `${thingLabel(e.thing)} ist da!`, GOLD, 17, 1500);
        burst(e.x, e.y, 8, { kind: 'star', colors: [GOLD], speed: 40, up: 40, ms: 800, size: 1.2 });
        sfx.play('win');
        break;
      case 'soap': text({ x: e.x, y: e.y - 0.6 }, e.placed ? 'Seife liegt' : 'Seife eingesteckt', PINK, 13, 1100); sfx.play('tap'); break;
      case 'doorToggle':
        text({ x: e.x, y: e.y - 0.8 }, e.unlocked ? 'Aufgeschlossen!' : e.closed ? 'Tür zu' : 'Tür auf', e.unlocked ? GOLD : PAPER, 14, 1100);
        if (miniBase?.cv) miniBase.cv = paintMini(st, th, miniBase.s);
        sfx.play(e.unlocked ? 'coin' : 'tap');
        break;
      case 'stink': say({ e: e.enemy }, e.say, 1800); text({ x: e.x, y: e.y - 1 }, 'GIFTGAS!', '#9BE36B', 17, 1500); sfx.play('gas'); break;
      case 'cornered': popAt.set(en, now()); say({ e: e.enemy }, e.say, 2600); sfx.play('quest'); break;
      case 'fleeDone':
        say({ e: e.enemy }, e.say, 3000);
        burst(e.x, e.y - 0.4, 16, { colors: [SKY, PAPER, '#5c9fcf'], speed: 50, up: 60, grav: 160, ms: 900, size: 3 });
        sfx.play('win');
        break;
      case 'holdReady': text({ u: e.unit }, 'Fertig! Weg da!', GOLD, 15, 1400); sfx.play('coin'); break;
      // ---------- Jahr 2027 ----------
      case 'fireSpread':
        burst(e.x, e.y - 0.5, 16, { kind: 'spark', colors: [GOLD, AMBER, RED], speed: 70, up: 60, grav: 40, ms: 900, size: 1.4 });
        text({ x: e.x, y: e.y - 1.6 }, `${st.mission.texts?.spread || 'Das Feuer springt über!'} ${e.done}/${e.total}`, AMBER, 15, 1600);
        sfx.play('hit');
        break;
      case 'fireBoost': text({ x: e.x, y: e.y - 1.4 }, st.mission.texts?.boost || 'Brandbeschleuniger!', AMBER, 14, 1400); break;
      case 'doused':
        text({ x: e.x, y: e.y - 1.4 }, `${st.mission.texts?.doused || 'Gelöscht!'} ${e.done}/${e.total}`, SKY, 15, 1600);
        say({ e: e.enemy }, st.mission.lines?.[st.enemies[e.enemy]?.type]?.doused?.[0] || '', 2200);
        break;
      case 'zone': if (e.on) ring(e.x, e.y, e.r, SKY, 600); break;
      case 'zoneHit': if (e.text) text({ u: e.unit }, e.text, RED, 15, 1300); pulseEdge(); sfx.play('warn'); break;
      case 'lightOut': msg(st.mission.texts?.lightOut || 'Batterie leer.'); sfx.play('lose'); break;
      case 'bang':
        text({ x: e.x, y: e.y - 1.2 }, e.text, RED, 22, 1500);
        burst(e.x, e.y - 0.3, 18, { kind: 'spark', colors: [GOLD, RED, PAPER], speed: 110, up: 40, grav: 120, ms: 800, size: 1.5 });
        if (e.ch === 'l') burst(e.x, e.y - 3, 40, { kind: 'spark', colors: ['#60F070', '#BA60FF', PAPER], speed: 160, up: 120, grav: 60, ms: 1600, size: 2 }); // v21: die Mondfahrt 3000, grün und lila
        sfx.play('hit'); haptic([80, 40, 80]);
        break;
      case 'reset':
        say({ e: e.enemy }, e.say, 2200);
        text({ x: e.x, y: e.y - 1.1 }, 'Wieder rückgängig!', RED, 14, 1600);
        sfx.play('warn');
        break;
      case 'runnerHeld': say({ e: e.by }, e.say, 2000); break;
      // ---------- v19 ----------
      case 'boom':
        flashAt = rt; pulseEdge();
        for (let k = 0; k < 3; k++) ring(e.x, e.y, e.r, k ? AMBER : PAPER, 900, k * 160);
        burst(e.x, e.y, 26, { kind: 'spark', colors: [GOLD, PAPER, RED, AMBER], speed: 170, up: 30, grav: 120, ms: 900, size: 1.6 });
        burst(e.x, e.y - 0.2, 14, { colors: ['#6a6a6a', '#8a8a8a', '#4a4a4a'], speed: 26, up: 46, grav: -24, ms: 2200, size: 7 }); // Rauch
        text({ x: e.x, y: e.y - 1.2 }, 'BUMM!', GOLD, 28, 1600);
        if (e.enemies?.length) text({ x: e.x, y: e.y - 0.2 }, `${e.enemies.length} ${e.enemies.length === 1 ? 'Wache kommt' : 'Wachen kommen'}`, AMBER, 13, 2200);
        sfx.play('hit'); sfx.play('rage'); haptic([120, 40, 60]);
        break;
      case 'throw':
        throwArc(`art/${st.things[e.thing]?.art || e.thing}.png`, e.x, e.y - 0.3, e.tx, e.ty, e.ms, { size: 18, spin: 4 * Math.PI });
        ring(e.tx, e.ty, 0.45, PAPER, 450);
        later(() => { if (st) burst(e.tx, e.ty, 8, { colors: ['#9AA0A6', PAPER], speed: 18, up: 30, grav: -20, ms: 1400, size: 4 }); }, e.ms);
        sfx.play('throw');
        break;
      case 'zins': // Fälligkeit: ein Sack mehr an Bord, der nächste Zins läuft oder nicht
        pop(lootArt(), e.x, e.y - 1.1, { size: 22, ms: 1100, kind: 'rise' });
        text({ u: e.unit }, `+${e.amount} ${lootName(e.amount)} · Zinseszins`, GOLD, 15, 1700);
        if (e.left) say({ u: e.unit }, 'Und noch mal. Der Markt läuft.', 2000); else say({ u: e.unit }, 'Verdoppelt. Ohne Arbeit, ohne Risiko, steht hier.', 2000);
        sfx.play('coin');
        break;
    }
  }
  function effectEnd(e) {
    if (e.kind === 'gas') burst(e.x, e.y, 10, { colors: ['#9BE36B', '#5BB55A'], speed: 30, up: 10, grav: -20, ms: 900, size: 4 });
    else if (e.kind === 'deo') burst(e.x, e.y, 12, { colors: [PINK, '#FFD3EA'], speed: 40, up: 10, grav: -20, ms: 1000, size: 4 });
    else if (e.kind === 'wlan') text({ x: e.x, y: e.y - 0.5 }, 'Netz wieder da', TEAL, 13, 1300);
    else if (e.kind === 'firewall') burst(e.x, e.y, 12, { kind: 'spark', colors: [TEAL, '#BFF5EC'], speed: 60, up: 30, grav: 40, ms: 700, size: 1.3 });
    else if (e.kind === 'decoy') { burst(e.x, e.y, 12, { colors: [TEAL, PINK, PAPER], speed: 50, up: 20, grav: 0, ms: 600, size: 3 }); text({ x: e.x, y: e.y - 0.8 }, 'verpufft', PINK, 13); }
    else if (e.kind === 'sale' || e.kind === 'horde') burst(e.x, e.y, 10, { colors: e.kind === 'sale' ? ['#8a8f94', PAPER] : [RED, GOLD, TEAL, '#3F8EF5'], speed: 50, up: 40, grav: 60, ms: 700, size: 3 });
    else if (e.kind === 'schlange') { burst(e.x, e.y, 10, { colors: ['#3a3f55', PAPER, GOLD], speed: 45, up: 40, grav: 60, ms: 700, size: 3 }); text({ x: e.x, y: e.y - 0.8 }, 'ausverkauft', PAPER, 13); }
  }

  function ability(e, u) {
    const x = e.x, y = e.y, ens = ids => ids.filter(i => i >= 0).map(i => st.enemies[i]);
    if (e.say) say({ u: e.unit }, e.say, e.ability === 'argue' ? 3200 : 2600);
    switch (e.as || e.ability) { // Jahr 2027: as = Event-Fähigkeit, gezeichnet wie ihr Vorbild
      case 'plus70':
        doorAt.set(e.door, now());
        pop(fxArt('chart-up'), e.tx, e.ty - 0.4, { size: 48, ms: 1300, kind: 'rise' });
        for (let k = 0; k < 10; k++) fx.parts.push({ x: (e.tx + (Math.random() - 0.5) * 2.4) * TILE, y: (e.ty - 2.2) * TILE, vx: (Math.random() - 0.5) * 20, vy: 10, grav: 260, kind: 'img', src: 'art/q-coin.png', size: 10, ms: 900 + Math.random() * 300, born: now() + k * 60 });
        text({ x: e.tx, y: e.ty - 1 }, '+70 %', GOLD, 24, 1500);
        if (e.quick) text({ u: e.unit }, 'Nächster Klau: sofort!', GOLD, 13, 1800);
        sfx.play('special');
        break;
      case 'boeller': // fliegt; die Lunte brennt am Boden (Effekt 'fuse'), der Knall kommt als 'boom'
        throwArc(THROWN.boeller, x, y - 0.3, e.tx, e.ty, e.ms, { size: 20, spin: 4 * Math.PI });
        ring(e.tx, e.ty, e.r, RED, e.ms + e.fuse); // Hörweite, solange die Lunte brennt
        sfx.play('throw');
        break;
      case 'beer': case 'mms': case 'controller': case 'kursalarm':
        throwArc(THROWN[e.item], x, y - 0.3, e.tx, e.ty, e.ms, { size: e.item === 'controller' ? 24 : 22, spin: e.item === 'mms' ? Math.PI : e.item === 'phone' ? 2 * Math.PI : 5 * Math.PI, to: e.item === 'controller' ? { e: e.enemy } : null });
        if (e.item !== 'controller') ring(e.tx, e.ty, 0.45, PAPER, 450); // Landepunkt (auch in der Pause sichtbar, die Dose liegt da noch unterm Gesicht)
        if (e.portions > 1) text({ u: e.unit }, 'Familienpackung!', MMS[3], 14, 1500);
        if (e.ability === 'kursalarm') say({ u: e.unit }, 'Schaut mal, der Kurs!', 2000);
        sfx.play('throw');
        break;
      case 'vp':
        for (const sd of [-1, 1]) burst(x + sd * 0.65, y - 0.2, 7, { kind: 'spark', colors: [GOLD, PAPER], speed: 70, up: 30, grav: 0, ms: 800, size: 1.4, side: sd });
        text({ u: e.unit }, 'Vice President', GOLD, 15, 1600);
        sfx.play('special');
        break;
      case 'wlan':
        for (let k = 0; k < 3; k++) ring(e.tx, e.ty, e.size / 2, TEAL, 800, k * 220);
        text({ x: e.tx, y: e.rect.y0 - 0.9 }, 'WLAN-STÖRUNG', TEAL, 15, 1600); // über der Zone, nicht auf der Drohne; „FUNKLOCH“ steht dauerhaft am Rand darunter
        say({ u: e.unit }, 'Moment, ich starte mal kurz den Router neu.', 2200);
        sfx.play('special');
        break;
      case 'family':
        banner(fxLayer, { title: 'Familientreffen', sub: 'Christian! Micha! Kommt sofort her!', portrait: face(u.id), rarity: u.rarity, ms: 1500 });
        for (const h of e.helpers) fx.helpers.push({ id: h.id, x0: h.x * TILE, y0: h.y * TILE, x1: h.tx * TILE, y1: h.ty * TILE, ms: e.ms, born: now(), enemy: h.enemy });
        if (e.silent) text({ u: e.unit }, 'ganz leise', PAPER, 12, 1500);
        sfx.play('special'); haptic(40);
        break;
      case 'junge':
        scolder.set(e.enemy, e.unit); chatAt.delete(e.enemy);
        popAt.set(st.enemies[e.enemy], now());
        ring(e.tx, e.ty, 1, AMBER, 600);
        sfx.play('warn');
        break;
      case 'mittag': case 'crash':
        for (let k = 0; k < 2; k++) ring(x, y, e.r, e.ability === 'mittag' ? SKY : RED, 1100, k * 300);
        for (const en of ens(e.enemies)) {
          if (e.ability === 'mittag') text({ e: en.i }, 'Zzz', SKY, 15, 1500);
          else pop('art/ab-crash.png', en.x, en.y - 1.1, { size: 22, ms: 1200, kind: 'rise' });
        }
        sfx.play(e.ability === 'mittag' ? 'tap' : 'warn');
        break;
      case 'tratsch':
        for (const en of ens(e.enemies)) ring(en.x, en.y, 0.9, AMBER, 700);
        pop('art/ab-tratsch.png', e.meet.x, e.meet.y - 0.8, { size: 28, ms: 1400, kind: 'rise' });
        sfx.play('tap');
        break;
      case 'mutter':
        pop('art/ab-mutter.png', e.tx, e.ty - 1.1, { size: 26, ms: 1400, kind: 'rise' });
        for (let k = 0; k < 3; k++) ring(e.tx, e.ty, 1.4, RED, 500, k * 180);
        text({ e: e.enemy }, 'RING RING!', RED, 16, 1500);
        sfx.play('warn');
        break;
      case 'gas':
        say({ u: e.unit }, 'Riecht ihr das? Ich nicht.', 2000);
        sfx.play('gas');
        break;
      case 'argue': sfx.play('special'); break;
      case 'insider':
        pop('art/ab-insider.png', e.tx, e.ty - 1.1, { size: 24, ms: 1300, kind: 'rise' });
        ring(e.to.x, e.to.y, 1, GOLD, 900);
        sfx.play('tap');
        break;
      case 'deo':
        throwArc('art/ab-deo.png', x, y - 0.3, e.tx, e.ty, 380, { size: 22, spin: 2 * Math.PI });
        effAt.set(e.effect, now() + 380); // der Nebel quillt erst, wenn die Dose landet (drawOverlay)
        say({ u: e.unit }, 'Duschen? Ich hab Deo.', 2000);
        if (e.mute) text({ x: e.tx, y: e.ty - e.size / 2 - 0.3 }, 'gedämpft', PINK, 13, 1500);
        sfx.play('gas');
        break;
      case 'wallet':
        pop(fxArt('wallet'), e.tx, e.ty - 0.5, { size: 28, ms: 800 });
        if (e.mode === 'vault') { coinsFly(e.tx, e.ty, x, y - 0.6, e.coins, 420); text({ u: e.unit }, `+${e.coins}`, GOLD, 18); sfx.play('coin'); }
        else { fx.bolts.push({ x0: x * TILE, y0: y * TILE, x1: e.tx * TILE, y1: e.ty * TILE, ms: 500, born: now() }); sfx.play('special'); }
        break;
      case 'firewall':
        fx.bolts.push({ x0: x * TILE, y0: y * TILE, x1: e.tx * TILE, y1: e.ty * TILE, ms: 450, born: now() });
        text({ x: e.tx, y: e.ty - 1.3 }, e.opaque ? 'FIREWALL: BLICKDICHT' : 'FIREWALL', TEAL, 15, 1500);
        say({ u: e.unit }, 'Zugriff verweigert. Nur für Rüther.', 2200);
        sfx.play('special');
        break;
      case 'raubkopie':
        burst(e.from.x, e.from.y, 12, { kind: 'spark', colors: [TEAL, PINK], speed: 60, up: 20, grav: 0, ms: 600, size: 1.4 });
        text({ x: e.from.x, y: e.from.y - 1 }, 'RAUBKOPIE', PINK, 15, 1500);
        say({ u: e.unit }, 'Die ist nicht ganz legal.', 2000);
        sfx.play('special');
        break;
      case 'vibra':
        for (const en of ens([e.enemy, e.second])) { ring(en.x, en.y, 1, TEAL, 500); ring(en.x, en.y, 1, TEAL, 500, 200); }
        sfx.play('tap');
        break;
      case 'credits':
        coinsFly(x, y - 0.3, e.tx, e.ty - 0.3, 5, 380, 'art/q-coin.png');
        pop(fxArt('bags'), e.tx, e.ty - 0.8, { size: 26, ms: 1000, delay: 380 });
        if (e.spy) text({ e: e.enemy }, 'Spitzel!', LILAC, 15, 1600);
        say({ u: e.unit }, 'Unlimited Credits. Kauf dir was Schönes.', 2200);
        sfx.play('coin');
        break;
      case 'horde':
        burst(e.tx, e.ty, 16, { colors: [RED, GOLD, TEAL, '#3F8EF5'], speed: 70, up: 50, grav: 120, ms: 800, size: 3 });
        say({ u: e.unit }, 'Kinder! Da drüben gibt’s Eis!', 2000);
        sfx.play('rage');
        break;
      case 'sale':
        text({ x: e.tx, y: e.ty - 1.2 }, 'SALE!', RED, 18, 1500);
        say({ u: e.unit }, 'Alles muss raus!', 1800);
        sfx.play('coin');
        break;
      case 'feierabend':
        pop('art/q-box.png', e.tx, e.ty - 0.6, { size: 24, ms: 900 });
        text({ u: e.unit }, `Feierabend: noch ${e.charges}×`, PAPER, 12, 1600);
        sfx.play('quest');
        break;
      // ---------- v13: Moshe (Icons art/ab-<id>.png) ----------
      case 'buch': // das Buch wandert von Moshe in die Hand der Wache; Stufe 3: die zweite kriegt ein Exemplar hinterher
        throwArc('art/ab-buch.png', x, y - 0.3, e.tx, e.ty - 0.3, 320, { size: 20, spin: 0, h: 8 });
        text({ e: e.enemy }, 'Bestseller', GOLD, 14, 1500); // das Label „4,9 Sterne“ blinkt schon am Leser (unten), nicht doppelt
        if (e.second >= 0) { const s = st.enemies[e.second]; throwArc('art/ab-buch.png', e.tx, e.ty - 0.3, s.x, s.y - 0.3, 420, { size: 20, spin: 0, h: 8, delay: 500 }); text({ e: e.second }, 'liest mit', GOLD, 13, 1500); }
        sfx.play('tap');
        break;
      case 'neuesvideo': // Handy hoch: Ringe um Moshe, jede Wache kriegt ein Play-Dreieck
        for (let k = 0; k < 2; k++) ring(x, y, e.r, RED, 1100, k * 300);
        pop('art/ab-neuesvideo.png', x, y - 1.2, { size: 26, ms: 1300, kind: 'rise' });
        for (const en of ens(e.enemies)) text({ e: en.i }, 'Play', RED, 15, 1500);
        if (e.finger) text({ u: e.unit }, 'sechs Finger', PINK, 12, 1600);
        sfx.play('special');
        break;
      case 'zinseszins':
        pop('art/ab-zinseszins.png', x, y - 1.2, { size: 26, ms: 1300, kind: 'rise' });
        text({ u: e.unit }, `Zins in ${Math.round(e.ms / 1000)} s${e.times > 1 ? ' ×2' : ''}`, GOLD, 13, 1800);
        sfx.play('coin');
        break;
      case 'geschenk': // Prospekt fliegt zur Wache, Konfetti; Stufe 3: die Familie kriegt auch einen
        throwArc('art/ab-geschenk.png', x, y - 0.3, e.tx, e.ty - 0.4, Math.min(600, e.ms), { size: 22, spin: Math.PI });
        burst(e.tx, e.ty - 0.4, 12, { colors: [GOLD, RED, TEAL, PAPER], speed: 60, up: 50, grav: 120, ms: 800, size: 3 });
        text({ e: e.enemy }, 'GEWONNEN!', GOLD, 16, 1500);
        if (e.second >= 0) text({ e: e.second }, 'kommt mit', GOLD, 13, 1500);
        sfx.play('win');
        break;
    }
  }

  function endSequence(e) {
    closeMenu(); endAim(); closeMini(); closeCut();
    tut = -1; tutEl.classList.add('hidden'); msgEl.classList.add('hidden'); cardEl.classList.add('hidden');
    progress(true);
    const lift = e.result === 'success' && (e.reason === 'extract' || e.reason === 'time') && (!st.mission.nofight || !!st.haunebu); // v18: Türchen ohne Untertasse // Raub: Zeit um, Beute an Bord, sie hebt ab
    ending = { at: rt, lift, text: e.text, summary: e.summary, result: e.result, ready: false };
    if (e.reason === 'caught') return caughtScene(e);
    sfx.play(lift ? 'ufo' : e.result === 'success' || e.result === 'half' ? 'win' : 'lose');
    const title = e.result === 'success' ? 'Geschafft!' : e.result === 'half' ? 'Halb geschafft' : e.result === 'abort' ? 'Abgebrochen' : 'Gescheitert';
    later(() => {
      setText(stampEl.querySelector('b'), title);
      setText(stampEl.querySelector('p'), e.text);
      stampEl.className = `q-stamp ${e.result}`;
      ending.ready = true;
    }, lift ? 1500 : 400);
    // >>> ibiza:missionen  Warum: Missionen der Ibiza-Welt haben keinen Ergebnis-Screen, der Schlusstext stand nur 3,4 s im Bild. Mit
    // mission.lesen (setzt buehne.js) bleibt er so lange, wie man zum Lesen braucht; ein Tipp geht wie bisher sofort weiter.
    later(finish, st.mission.lesen ? Math.max(3400, e.text.length * 55) : lift ? 4200 : 3400);
    // <<<
  }
  function finish() {
    if (!ending?.ready || ended) return;
    ended = true;
    let r = {
      ...ending.summary, text: ending.text, setup: st.setup, kieser: st.kieser, videos: st.videos, fine: st.fine,
      team: st.units.map(u => ({ id: u.id, name: u.name, rarity: u.rarity, level: u.level, hp: u.hp, maxHp: u.maxHp, down: u.down })),
    };
    if (remote()) r = cleanSummary(r); // Koop-Gast: Zahlen und Ergebnis kommen vom Host (Spec §0), der Ergebnis-Screen setzt sie in HTML
    stop();
    onEnd?.(r);
  }

  // ---------- Cutscenes (DOM-Overlay über dem Canvas, echte Gesichter); Tippen überspringt nach kurzer Sperre ----------
  function playCut(kind, html, ms, done) {
    const c = cut = { kind, done, at: performance.now(), closing: false };
    cutEl.className = `q-cut ${kind}`;
    cutEl.innerHTML = html;
    later(() => { if (cut === c) endCut(); }, ms); // eine früher weggetippte Szene beendet nicht die nächste
  }
  function endCut() {
    if (!cut || cut.closing) return;
    cut.closing = true;
    cut.done();
  }
  function closeCut() { cut = null; cutEl.className = 'q-cut hidden'; cutEl.innerHTML = ''; }
  cutEl.addEventListener('click', () => { if (!cut) return; cut.video?.tap(); if (performance.now() - cut.at > (cut.lock ?? 600)) endCut(); }); // Video: erst Ton an, Überspringen ab cut.lock
  const frameFace = (u, cls = '', style = '') => `<span class="q-cut-face r-${esc(u.rarity)} ${cls}" style="${style}"><img src="${face(u.id)}" alt="${esc(short(u.id))}"><i></i></span>`;

  // Stefan zieht den Rüther am Kragen in den Kraftraum; danach Schnitt zurück zur Plattform (resume)
  function kieserScene(e) {
    closeMenu(); endAim(); closeMini();
    const u = st.units[e.unit], n = e.count, r = kieserReward(n), r0 = kieserReward(n - 1);
    const sub = r == null ? '' : r < r0 ? `−${fmt(r0 - r)} Sats` : `Belohnung bleibt bei ${fmt(r)}`;
    const says = (st.mission.texts?.kieser || KIESER_LINES).map(([who, t], k) => `<p class="q-cut-say ${who === 'bernd' ? 'boss' : 'hero'}" style="--d:${(0.8 + 1.6 * k).toFixed(1)}s">${esc(t)}</p>`).join('');
    sfx.play('rage'); haptic([60, 40, 60]);
    playCut('kieser', `<div class="q-cut-scene"><div class="q-cut-walk"><img class="q-cut-boss" src="art/boss-bernd.png" alt="${esc(ENEMY_TYPES.bernd.name)}"><i class="q-cut-rope"></i>${frameFace(u, 'dragged')}</div>${says}</div>`
      + `<div class="q-cut-stamp"><b>Kieser-Training #${n}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div><span class="q-cut-skip">Tippen zum Überspringen</span>`, 7000, () => { // 3 Zeilen à 1,6 s, Stempel bei 4,6 s, die letzte Zeile bleibt
      const mine = cut;
      cutEl.classList.add('black');
      if (remote()) return; // Koop-Gast: resume schickt nur der Host, die Szene schließt der nächste unpausierte Zustand (onSnapshot)
      // nur die eigene Szene schließen: erwischt Stefan (oder der Ranger) gleich nach dem Resume wieder, läuft schon die nächste,
      // und deren Ende (resume bzw. Abspann) bliebe sonst nie aus, die Quest stünde still
      later(() => { send({ type: 'resume' }); later(() => { if (cut === mine) closeCut(); }, 300); }, 240);
    });
  }

  // v13 §3: Moshes neues Video, echt (video.js): Clip Nr. pickVideo(seed, count) im Handy-Rahmen über bg-video, Stempel „Video Nr. N“ / „−1.000 Sats“ ab ~5 s,
  // der erwischte Rüther guckt klein am Rand zu. Ende durch ended, Fehler (nach 1 s) oder Überspringen ab 20 s (Knopf erscheint dann); Sicherheitsnetz 45 s.
  // Koop-Gast: spielt lokal, kann nicht überspringen, der nächste unpausierte Zustand des Hosts schließt (onSnapshot)
  function videoScene(e) {
    closeMenu(); endAim(); closeMini();
    const u = st.units[e.unit], n = e.count, cost = videoCost();
    sfx.play('rage'); haptic([60, 40, 60]);
    playCut('video', `<div class="q-cut-scene"><div class="q-cut-phone"></div>`
      + `<div class="q-cut-viewer">${frameFace(u, 'viewer')}<i class="q-cut-viewphone"></i></div></div>`
      + `<div class="q-cut-stamp"><b>Video Nr. ${n}</b>${cost ? `<span>−${fmt(cost)} Sats</span>` : ''}</div><span class="q-cut-skip hidden">Tippen zum Überspringen</span>`, SAFETY_MS, () => {
      const mine = cut;
      mine.video.stop(); // .black versteckt nur, der Ton liefe sonst weiter
      cutEl.classList.add('black');
      if (remote()) return;
      later(() => { send({ type: 'resume' }); later(() => { if (cut === mine) closeCut(); }, 300); }, 240);
    });
    const mine = cut;
    mine.lock = remote() ? Infinity : SKIP_MS; // Klick-Handler: Tippen schließt erst ab 20 s, vorher nur Ton an
    mine.video = mountVideo(cutEl.querySelector('.q-cut-phone'), videoSrc(pickVideo(st.setup.seed, n)), { sound: sfx.enabled(), later, onEnd: () => { if (cut === mine) endCut(); } });
    if (!remote()) later(() => { if (cut === mine && !mine.closing) cutEl.querySelector('.q-cut-skip')?.classList.remove('hidden'); }, SKIP_MS);
  }

  // Ranger zückt den Block, das Team schaut betreten, Stempel mit der Strafe; danach Abspann (onEnd)
  function caughtScene(e) {
    const by = caught && st.enemies[caught.by], T = ENEMY_TYPES[by?.type] || ENEMY_TYPES.ranger, fine = e.fine || st.fine;
    sfx.play('lose');
    const team = st.units.map((u, k) => frameFace(u, 'sorry', `--k:${k}`)).join('');
    playCut('caught', `<div class="q-cut-scene"><img class="q-cut-ranger" src="art/${T.sprite}.png" alt="${esc(T.name)}"><div class="q-cut-pad"><i></i><i></i><i></i><i></i></div>`
      + `<p class="q-cut-say boss" style="--d:.6s">${esc(caught?.say || st.mission.texts?.caught || 'Das wird teuer!')}</p><div class="q-cut-team">${team}</div></div>`
      + `<div class="q-cut-stamp fail"><b>Erwischt!</b><span>−${fmt(fine)} Sats</span></div><span class="q-cut-skip">Tippen für weiter</span>`, 5200, () => { ending.ready = true; finish(); });
  }

  // ---------- Minikarte (Karten über 40 Kacheln Breite): Rüther, Ziele, bekannte Gegner, Kamera-Ausschnitt; Antippen springt hin ----------
  let miniBase = null, miniKarte = null; // gebackene Karten liegen als Bilder unter dem Canvas (boden.js)
  spurBtn.addEventListener('click', () => { spurBtn.classList.toggle('on', spurSchalten()); sfx.play('click'); });
  mapBtn.addEventListener('click', () => (mini ? closeMini() : openMini()));
  $('.q-mini-x').addEventListener('click', () => closeMini());
  miniEl.addEventListener('click', e => { if (e.target === miniEl) closeMini(); });
  miniCv.addEventListener('click', e => {
    if (!mini) return;
    const r = miniCv.getBoundingClientRect();
    follow = false;
    cam = { x: (e.clientX - r.left) / r.width * st.w * TILE, y: (e.clientY - r.top) / r.height * st.h * TILE };
    closeMini();
  });
  function openMini() {
    if (!st || st.over || cut || briefingOpen() || tut >= 0) return;
    closeMenu(); endAim();
    const s = Math.max(2, Math.floor(Math.min((vw - 40) / st.w, (vh - 110) / st.h)));
    if (miniBase?.s !== s) miniBase = { s, cv: mapCv?.baked ? null : paintMini(st, th, s) };
    if (mapCv?.baked) (miniKarte ||= kartenKlein(miniCv.parentNode)).zeige(mapCv.bake, mapCv.width, mapCv.height, st.w * s); else miniKarte?.weg();
    miniCv.width = st.w * s * dpr; miniCv.height = st.h * s * dpr;
    miniCv.style.width = `${st.w * s}px`; miniCv.style.height = `${st.h * s}px`;
    mini = { was: paused };
    setPaused(true); // nicht hinterrücks erwischt werden, während man die Karte liest
    miniEl.classList.remove('hidden');
    drawMini();
  }
  function closeMini() {
    if (!mini) return;
    const was = mini.was;
    mini = null;
    miniEl.classList.add('hidden');
    setPaused(was);
  }
  function drawMini() {
    const s = miniBase.s, m = miniCv.getContext('2d'), box = (x, y, r, c) => { m.fillStyle = INK; m.fillRect(Math.round(x - r - 1), Math.round(y - r - 1), 2 * r + 2, 2 * r + 2); m.fillStyle = c; m.fillRect(Math.round(x - r), Math.round(y - r), 2 * r, 2 * r); };
    m.setTransform(dpr, 0, 0, dpr, 0, 0);
    m.imageSmoothingEnabled = false;
    if (miniBase.cv) m.drawImage(miniBase.cv, 0, 0); else m.clearRect(0, 0, st.w * s, st.h * s);
    for (const o of st.objs) {
      if (o.gone || (o.kind === 'item' && o.taken && !o.delivered)) continue; // ibiza:missionen gone
      const open = o.kind === 'vault' ? o.coins > 0 : o.kind === 'item' ? !o.delivered : !o.done;
      box((o.x + 0.5) * s, (o.y + 0.5) * s, Math.max(3, Math.round(s * 0.7)), o.kind === 'tree' && o.done ? (Math.floor(rt / 220) % 2 ? RED : AMBER) : open ? GOLD : '#8a8f94');
    }
    for (const e of st.enemies) {
      if (!seenE.has(e.i) || e.gone) continue;
      const p = pos(e), T = ENEMY_TYPES[e.type], z = Math.max(14, s * 3), im = e.state === 'ko' ? variant(`art/${T.sprite}.png`, 'grey') : img(`art/${T.sprite}.png`);
      if (e.state === 'alert') box(p.x * s, p.y * s, Math.round(z / 2), RED);
      if (im) { m.imageSmoothingEnabled = true; m.drawImage(im, p.x * s - z / 2, p.y * s - z / 2, z, z); m.imageSmoothingEnabled = false; }
    }
    for (const q of welt?.marken?.() || []) { const x = Math.round(q.x * s), y = Math.round(q.y * s); box(x, y, 6, '#B03B2B'); m.fillStyle = q.farbe; m.fillRect(x - 1, y - 4, 3, 5); m.fillRect(x - 1, y + 2, 3, 2); } // ibiza:missionen: entdeckte Startpunkte
    const hw = vw / 2 / zoom / TILE * s, hh = vh / 2 / zoom / TILE * s, cx = cam.x / TILE * s, cy = cam.y / TILE * s;
    m.strokeStyle = INK; m.lineWidth = 3; m.strokeRect(cx - hw, cy - hh, 2 * hw, 2 * hh);
    m.strokeStyle = PAPER; m.lineWidth = 1; m.strokeRect(cx - hw, cy - hh, 2 * hw, 2 * hh);
    for (const u of st.units) { const p = pos(u); faceFrame(m, img(face(u.id)), p.x * s, p.y * s, Math.max(16, s * 3.4), u.rarity, { grey: u.down, src: face(u.id) }); }
  }

  // ---------- Zeichnen ----------
  const CQ = CSS.supports('width', '1cqw'); // Container-Einheiten (fehlen auf iOS 15)
  const dichte = () => Math.min(welt?.dichte?.() ?? 2, window.devicePixelRatio || 1); // welt.dichte: Bildstufe einer zweiten Welt (js/park/ansicht.js)
  function resize() {
    const r = stage.getBoundingClientRect(), alt = dpr;
    dpr = dichte(); if (welt && alt !== dpr) zoom = bakedZooms().reduce((a, z) => (Math.abs(z - zoom) < Math.abs(a - zoom) ? z : a)); // wieder ganze Gerätepixel je Bildpunkt
    vw = Math.round(r.width); vh = Math.round(r.height);
    if (!CQ) { stage.style.setProperty('--cw', `${r.width / 100}px`); stage.style.setProperty('--ch', `${r.height / 100}px`); } // 1 % der Bühne für die Cutscene (quest.css)
    const w = Math.round(vw * dpr), h = Math.round(vh * dpr);
    for (const c of [cv, cv2, cvNass]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null;
  ro?.observe(stage);

  function camera() {
    if (follow && sel.length) {
      const q = welt?.blick?.() || blickpunkt((welt ? sel.slice(0, 1) : sel).map(i => ({ ...pos(st.units[i]), traegt: traegtLast(st, st.units[i]) })), vw / 2 / zoom / TILE, vh / 2 / zoom / TILE), k = 1 - Math.exp(-frameDt / 160); // ibiza:missionen: folgt der schweren Last bzw. der größten Gruppe; in einer Vorstellung schaut die Welt mit zur Bühne (blick)
      if (welt && Math.hypot(q.x * TILE - cam.x, q.y * TILE - cam.y) > 25 * TILE) cam = { x: q.x * TILE, y: q.y * TILE }; // ibiza:welt  Taxi, Bus: gleich dort, statt quer über die Insel zu rasen
      cam.x += (q.x * TILE - cam.x) * k; cam.y += (q.y * TILE - cam.y) * k;
      if (welt && (q.zoom || vorZoom)) { vorZoom ||= zoom; const z = q.zoom || vorZoom; zoom += (z - zoom) * (1 - Math.exp(-frameDt / 400)); if (!q.zoom && Math.abs(z - zoom) < 0.004) { zoom = z; vorZoom = 0; } } // blick().zoom: Die Weltebene zieht auf (schnelle Fahrt), danach gilt wieder der eigene Ausschnitt
    }
    const W = st.w * TILE, H = st.h * TILE, hw = vw / 2 / zoom, hh = vh / 2 / zoom, m = 24;
    cam.x = W + 2 * m <= 2 * hw ? W / 2 : clamp(cam.x, hw - m, W + m - hw);
    const mu = welt ? m + 52 / zoom : m, mo = welt ? m + 84 / zoom : m; // ibiza:welt  unten liegt die Knopfleiste, oben Uhr und Zustände: Ausgänge und Bühnen am Kartenrand bleiben frei
    cam.y = H + mo + mu <= 2 * hh ? (H + mu - mo) / 2 : clamp(cam.y, hh - mo, H + mu - hh);
  }

  function sprite(im, x, y, s, { rot = 0, flip = false, alpha = 1 } = {}) {
    if (!im) return;
    g.save();
    g.translate(Math.round(x), Math.round(y));
    if (rot) g.rotate(rot);
    if (flip) g.scale(-1, 1);
    if (alpha < 1) g.globalAlpha = alpha;
    g.imageSmoothingEnabled = s * zoom * dpr < (im.naturalWidth || im.width) * 0.9; // nur beim Verkleinern glätten
    g.drawImage(im, -s / 2, -s / 2, s, s);
    g.restore();
    g.imageSmoothingEnabled = false;
  }
  function shadow(x, y, w) {
    g.fillStyle = 'rgba(30,42,34,.32)';
    g.fillRect(Math.round(x - w / 2), Math.round(y - 2), Math.round(w), 4);
    g.fillRect(Math.round(x - w / 2 + 3), Math.round(y - 3), Math.round(w - 6), 6);
  }
  const label = (wx, wy, t, color = PAPER, size = 16) => labels.push({ wx, wy, t, color, size });

  // Dunkel-Ebene der dunklen Missionen: so groß wie die Zeichenfläche, wird in jedem Bild neu gefüllt
  let darkCv = null;
  function darkLayer() {
    darkCv ||= document.createElement('canvas');
    if (darkCv.width !== cv.width || darkCv.height !== cv.height) { darkCv.width = cv.width; darkCv.height = cv.height; }
    return darkCv.getContext('2d');
  }
  // Boden und Kronen gebackener Karten: Bilder unter und über der Zeichenfläche (boden.js)
  let nass = false; // gerade steht Wasser auf der gebackenen Karte
  const setzeNass = an => { if (an !== nass) { nass = an; cvNass.classList.toggle('hidden', !an); } };
  function zeigeKarten(x, y, w, h) {
    const l = { tx: Math.round(dpr * (vw / 2 - cam.x * zoom)) / dpr, ty: Math.round(dpr * (vh / 2 - cam.y * zoom)) / dpr, zoom, dpr, x0: x, y0: y, x1: x + w, y1: y + h };
    karten.forEach((k, i) => { if (i !== 1 || nass) k.zeige(mapCv.bake, { w: mapCv.width, h: mapCv.height }, l); else k.weg(); }); // 1 = obj: gebraucht nur, solange Wasser da ist
  }
  function draw() {
    if (welt && dpr !== dichte()) resize();
    camera();
    welt?.licht?.(vw, vh, rt); // ibiza:welt  Tag und Nacht (js/ibiza/licht.js): eigene Ebene zwischen Kronen und Beschriftung
    labels = []; weltBlasen = [];
    if (zoom >= 0.45 && !welt?.blick?.()?.ohneSchilder) for (const [lx, ly, lt] of st.mission.labels || []) label(lx * TILE, ly * TILE, lt, PAPER, 12); // v21: Ortsnamen (Ibiza-Vorschau), weit weg überlappen sie
    g = gUnten;
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (mapCv.baked) g.clearRect(0, 0, cv.width, cv.height); else { g.fillStyle = th.bg; g.fillRect(0, 0, cv.width, cv.height); } // gebacken: Boden liegt als Bilder darunter (boden.js)
    const s = dpr * zoom;
    g.setTransform(s, 0, 0, s, Math.round(dpr * (vw / 2 - cam.x * zoom)), Math.round(dpr * (vh / 2 - cam.y * zoom)));
    g.imageSmoothingEnabled = false;
    const view = { x0: (cam.x - vw / 2 / zoom) / TILE - 1, y0: (cam.y - vh / 2 / zoom) / TILE - 1, x1: (cam.x + vw / 2 / zoom) / TILE + 1, y1: (cam.y + vh / 2 / zoom) / TILE + 1 };
    const inView = (x, y, m = 0) => x > view.x0 - m && x < view.x1 + m && y > view.y0 - m && y < view.y1 + m;
    // nur den sichtbaren Ausschnitt der Offscreen-Karte kopieren (64×48-Karten auf dem Handy)
    const sx = clamp(Math.floor(view.x0 * TILE), 0, mapCv.width), sy = clamp(Math.floor(view.y0 * TILE), 0, mapCv.height);
    const sw = clamp(Math.ceil(view.x1 * TILE), 0, mapCv.width) - sx, sh = clamp(Math.ceil(view.y1 * TILE), 0, mapCv.height) - sy;
    wxFrame();
    // Steht Wasser auf einer gebackenen Karte, kommen Matten, Statisten und Flut in eine eigene Zeichenfläche: Darüber liegt die Bildebene obj (was hoch ist, ragt heraus), dann erst der Rest
    setzeNass(!!(wx && wxNass && wx.level > 0 && mapCv.bake?.obj));
    if (nass) { const T = g.getTransform(); g = gNass; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvNass.width, cvNass.height); g.setTransform(T); g.imageSmoothingEnabled = false; }
    if (mapCv.baked) zeigeKarten(sx, sy, sw, sh);
    if (sw > 0 && sh > 0 && !(mapCv.baked && st.mission.ohneMatte && !st.mission.padArt)) blitMap(g, mapCv, sx, sy, sw, sh); // v21: große Karten gestückelt (draw.js); gebacken malt es nur die Fußmatte, und die liegt nur hinter einer Tür (app.js outsideAt)
    if (leute && sw > 0 && sh > 0) leute.male(g, view, s, rt, welt?.gaeste?.() || leuteRegel()); // v32: die Menschen der Kulisse (ibiza-leute.js)
    if (schirme && sw > 0 && sh > 0) schirme.male(g, view, s, rt, 'schatten', schirmLage()); // v33
    if (wx && wxNass) floodDraw(g, view, s, rt, wx.level, st.w, st.h); // v26: Flutflächen und Treibgut unter den Figuren
    g = gUnten;
    if (hasWater) drawWater(view);
    drawDoors(); flutMale(g, st, view, rt, TILE); /* ibiza:missionen */ drawObjs(); regie('boden'); /* ibiza:missionen */ welt?.male('boden', g, view, rt) /* ibiza:welt */; drawSaucer(); drawEffects(); drawAtmos(view); if (st.dark) regie('dunkel'); /* jahr:m11-blackout-a: was im Dunkeln leuchtet (die Spur), über der Dunkelheit, unter Kegeln und Figuren */ drawCones(inView); drawPaths(); drawAim();
    // Würfe, Blitze, Ringe, Partikel unter den echten Gesichtern (§0); die Familientreffen-Helfer über den Effekten
    drawEnemies(inView); drawOverlay(); drawDecoys(); drawFx(); drawHelpers(); regie('figuren'); welt?.male('figuren', g, view, rt) /* ibiza:welt */; drawUnits(); regie('gruppe'); welt?.male('oben', g, view, rt);
    if (wx && wxNass && wx.level > 0 && !st.mission.vehicle) for (const u of st.units) { const p = upos(u); wadeDraw(g, p.x * TILE, p.y * TILE, depthAt(p.x * TILE, p.y * TILE, wx.level), rt, st.mission.unitScale || 1); }
    if (st.flut) for (const e of st.enemies) if (!e.gone && !e.opt.tore && !ENEMY_TYPES[e.type].flying) { const p = pos(e); wadeDraw(g, p.x * TILE, p.y * TILE, depthAt(p.x * TILE, p.y * TILE, st.flut.pegel), rt); } // ibiza:missionen: auch die anderen stehen im Wasser
    if (mapCv.baked && sw > 0 && sh > 0) { // v22: Kronen und Schirme über den Figuren; die Rüther scheinen leicht durch
      if (st.mission.life) drawLife(view);
      if (schirme) schirme.male(g, view, s, rt, 'dach', schirmLage()); // v33: über allen, die darunter liegen, und unter den Kronen (Bildebene top)
      const T = g.getTransform(); g = gOben; // was ab hier kommt, liegt über den Kronen (Bildebene dazwischen)
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv2.width, cv2.height); g.setTransform(T); g.imageSmoothingEnabled = false;
      for (const u of st.units) { const p = upos(u), wh = welt?.haltung?.(u); if (wh?.nass || u.versteckt) continue; g.save(); g.globalAlpha = welt ? 0.72 + 0.28 * (welt.lichtJetzt?.().dunkel || 0) : 0.45; /* ibiza:welt unter weißen Segeln sah man die Gruppe kaum */ g.translate(Math.round(p.x * TILE), Math.round(p.y * TILE - 2 + (wh?.dy || 0))); g.scale(st.mission.unitScale || 1, st.mission.unitScale || 1); if (wh?.dreh) g.rotate(wh.dreh); /* ibiza:welt Haltung */ if (welt?.anFigur) geist(u); else faceFrame(g, img(face(u.id)), 0, 0, 28, u.rarity, { grey: u.down, src: face(u.id) }); g.restore(); }
    }
    flutOben(g, st, upos, rt, TILE, label, view); // ibiza:missionen
    regie('oben');
    welt?.male('ganz-oben', g, view, rt); // ibiza:welt
    if (wx && wxFrei) rainDraw(g, view, s, rt, wx, (tx, ty) => st.tiles[ty * st.w + tx] === 'W', wxQ); // v26: Ringe und Spritzer über allem
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (wx) { // v26: Wolken, Gewitterlicht, Regen, Blitz, Regenbogen; unter Beschriftung und Anzeigen
      const r = skyDraw(g, { vw, vh, dpr, cam, zoom, t: rt, dt: frameDt, wx, indoor: !wxFrei && !welt?.frei?.() }); // ibiza:welt frei = Karte unter freiem Himmel (Dach)
      wxQ = r.q;
      if (r.thunder && !paused) { setTimeout(() => sfx.thunder(r.thunder * (wxOut ? 1 : 0.6)), 250 + 900 * (1 - r.thunder)); haptic([30, 60, 90]); }
    }
    welt?.schirm(g, vw, vh); // ibiza:welt  Blitz und Blende
    regie('schirm'); /* ibiza:missionen: unter den Sprechblasen */ drawScreen();
    placeMenu(); placeTut();
  }

  // >>> ibiza:missionen
  // Ereignis { type: 'regie', … } der Regie: sagt (Blase) und text (Schwebetext) an ref { u } | { e } | { x, y }, msg, ton, ring, funken, wirf
  function regieEvent(e) {
    const ref = e.ref || { x: e.x, y: e.y };
    if (e.sagt) say(ref, e.sagt, e.ms || 2600);
    if (e.text) text(ref, e.text, e.farbe || GOLD, e.size || 15, e.ms || 1500);
    if (e.msg) msg(e.msg, 3000);
    if (e.ton) sfx.play(e.ton);
    if (e.ring) ring(e.x, e.y, e.ring, e.farbe || GOLD, 900);
    if (e.funken) burst(e.x, e.y, e.funken, { colors: e.farben || [GOLD, PAPER], speed: 70, up: 50, grav: 160, ms: 700, size: 3 });
    if (e.wirf) throwArc(`art/${e.wirf.bild}.png`, e.x, e.y, e.wirf.x, e.wirf.y, e.wirf.ms || 600, { size: e.wirf.size || 18 });
    if (e.wackel) { pulseEdge(); haptic([40, 40, 40]); }
  }
  // <<<
  // Ohne Weltebene (Missionen, Vorschau) sind alle da, bis Regen (draußen) oder Wasser sie vertreibt
  const schirmLage = () => (welt ? null : { tag: 0, min: 780, ms: 0, wetter: { regen: wx?.rain > 0.15, flut: wx?.level > 0.25 } }); // ohne Weltuhr (Missionen, Vorschau) ist Mittag
  function leuteRegel() { const weg = !!wx && (wx.level > 0.03 || (wx.rain > 0.15 && kartenId(st.mission.bake) === 'out')); return { da: () => !weg, eilig: () => weg, wartet: () => weg && !(wx?.level > 0.25) }; }
  // v22: bewegtes Treiben der Ibiza-Welt (mission.life aus tools/ibiza/ambient.py): Schwimmer, Spaziergänger, Uferwellen, Möwen
  function drawLife(v) { lifeDraw(g, st.mission.life, v, rt, wx && (wx.rain > 0.05 || wx.level > 0) ? { rain: wx.rain, depth: (x, y) => depthAt(x, y, wx.level) } : null, welt?.gaeste?.().treiben); }

  // Wellen-Glitzer auf sichtbaren Wasserkacheln (die Wasserfläche selbst liegt im Karten-Cache)
  let glitzer = null; // gebackene Karten: je Zeile [x, h] der Felder, auf denen es glitzert (dort ändert sich kein Wasserfeld mehr)
  function drawWater(v) {
    const x0 = Math.max(0, Math.floor(v.x0)), y0 = Math.max(0, Math.floor(v.y0)), x1 = Math.min(st.w - 1, Math.ceil(v.x1)), y1 = Math.min(st.h - 1, Math.ceil(v.y1));
    g.fillStyle = th.ql || PAPER;
    if (mapCv.baked) {
      glitzer ||= Array.from({ length: st.h }, (_, y) => Array.from({ length: st.w }, (_, x) => [x, st.tiles[y * st.w + x] === 'W' ? hash(x, y, 7) : 1]).filter(q => q[1] < 0.5));
      const weit = dpr * zoom < 0.3, gr = weit ? 2 : 1; // ganz weit weg sind die Glanzstriche kleiner als ein Punkt: ein Viertel davon, doppelt so groß
      for (let y = y0; y <= y1; y++) for (const [x, h] of glitzer[y]) {
        if (x < x0 || x > x1 || (weit && h > 0.125)) continue;
        const ph = (rt / 2400 + h * 5) % 1;
        if (ph < 0.55) g.fillRect(x * TILE + 4 + Math.floor(ph * 8) * 2, y * TILE + 6 + Math.floor(h * 36), 6 * gr, 2 * gr);
      }
      return;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (st.tiles[y * st.w + x] !== 'W') continue;
      const h = hash(x, y, 7), ph = (rt / 2400 + h * 5) % 1;
      if (h < 0.5 && ph < 0.55) g.fillRect(x * TILE + 4 + Math.floor(ph * 8) * 2, y * TILE + 6 + Math.floor(h * 36), 6, 2);
    }
  }

  function drawDoors() {
    for (const d of st.doors) {
      const k = d.closed ? 0 : !d.locked ? 1 : d.opening ? clamp(age(doorAt.get(d.id) ?? now()) / 900) : 0;
      drawDoor(g, th, d, doorH[d.id], k, d.locked, rt, !!d.closed);
    }
  }

  // ---------- v18: bewegte Deko (Lichterketten, Dampf, Förderband, Schnee), Stromausfall; alles unter den Figuren ----------
  function drawAtmos(v) {
    const vis = q => q.x > v.x0 - 1 && q.x < v.x1 + 1 && q.y > v.y0 - 1 && q.y < v.y1 + 1;
    const lit = q => (q.flicker ? (hash(Math.floor(rt / 90), q.x, q.y) < 0.82 ? (Math.floor(rt / 2600 + q.x) % 3 ? 1 : 0.35) : 0) : 1); // v19: eine Laterne flackert
    for (const q of mapCv.lamps) if (vis(q) && lit(q)) lampGlow(g, q.x, q.y, lit(q));
    for (const q of mapCv.belts) if (vis(q)) parcel(g, q.x, q.y, rt);
    for (const q of mapCv.lights) if (vis(q)) lightString(g, q.x, q.y, rt);
    for (const q of mapCv.steam) if (vis(q)) steam(g, (q.x + 0.5) * TILE, q.y * TILE + 6, rt);
    if (st.objective.type === 'laps' && st.zone.length) { // Kamera: REC blinkt über dem Bild, solange sie läuft
      const z = st.zone.reduce((a, q) => (q.y < a.y || (q.y === a.y && q.x < a.x) ? q : a)), on = !st.mission.objective.takt || st.taktB;
      if (on && Math.floor(rt / 500) % 2) { g.fillStyle = INK; g.fillRect(z.x * TILE + 3, z.y * TILE + 3, 10, 10); g.fillStyle = RED; g.fillRect(z.x * TILE + 5, z.y * TILE + 5, 6, 6); }
      label((z.x + 0.5) * TILE + 16, z.y * TILE + 8, on ? 'REC' : 'Pause', on ? RED : '#9AA0A6', 11);
    }
    if (mapCv.outdoor && !noSnow()) {
      const x0 = Math.max(0, Math.floor(v.x0)), y0 = Math.max(0, Math.floor(v.y0)), x1 = Math.min(st.w - 1, Math.ceil(v.x1)), y1 = Math.min(st.h - 1, Math.ceil(v.y1));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (mapCv.outdoor[y * st.w + x]) snowfall(g, x, y, rt);
    }
    if (st.dark) { // Stromausfall: dunkel bis auf einen Lichtkreis um jeden Rüther (liegt unter den Figuren, Gesichter bleiben frei)
      // Die Kreise werden aus einer eigenen Dunkel-Ebene gestanzt. Als ein Pfad mit fill('evenodd') hoben sich zwei überlappende Kreise
      // gegenseitig auf: Stand ein Rüther neben dem anderen (oder unter einer Laterne), war genau dort wieder dunkel.
      const d = darkLayer(), hole = (x, y, r) => { d.moveTo(x + r, y); d.arc(x, y, r, 0, 2 * Math.PI); };
      d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, cv.width, cv.height);
      d.fillStyle = st.light ? 'rgba(4,5,12,.9)' : 'rgba(6,8,18,.66)'; d.fillRect(0, 0, cv.width, cv.height);
      d.setTransform(g.getTransform()); d.globalCompositeOperation = 'destination-out'; d.fillStyle = '#000'; d.beginPath();
      const R0 = st.light ? (st.light.left > 0 ? st.light.r : st.light.low) : 3; // Jahr 2027: Lichtkegel mit Batterie
      for (const u of st.units) { const q = upos(u); hole(q.x * TILE, q.y * TILE, (R0 + Math.sin(rt / 300 + u.i) * 0.08) * TILE); }
      for (const o of st.objs) if (o.bangAt > st.time) hole((o.x + 0.5) * TILE, (o.y + 0.5) * TILE, (1.3 + Math.sin(rt / 70) * 0.15) * TILE); // v21: brennende Lunte leuchtet
      for (const o of st.objs) if (o.done && st.legend[o.ch]?.licht) hole((o.x + 0.5) * TILE, (o.y + 0.5) * TILE, (2.6 + Math.sin(rt / 110 + o.id) * 0.12) * TILE); // ibiza:missionen: Landefeuer
      for (const q of mapCv.lamps) if (lit(q) > 0.5) hole((q.x + 0.5) * TILE, (q.y + 0.9) * TILE, 2.3 * TILE); // Laternen bleiben hell
      d.fill();
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(d.canvas, 0, 0); g.restore();
    }
    if (st.mission.sight < 1) { g.fillStyle = 'rgba(196,206,222,.22)'; g.fillRect(v.x0 * TILE - TILE, v.y0 * TILE - TILE, (v.x1 - v.x0 + 2) * TILE, (v.y1 - v.y0 + 2) * TILE); } // v21 Nebel
  }
  // „Schneefall aus“ im Profil (Spec §7.1): die Oberfläche setzt body.no-snow
  const noSnow = () => document.body.classList.contains('no-snow');
  // Bild eines Objekts oder einer Sache; fehlt art/<name>.png, ein sauberer Platzhalter
  function objArt(name, x, y, s, opt = {}) {
    const src = `art/${name}.png`, im = opt.dim ? variant(src, 'tint', INK, 0.4) || img(src) : img(src);
    if (im) sprite(im, x, y, s, opt); else placeholder(g, x, y, s * 0.8, name);
  }
  function tick5(x, y, color) { // kleines Häkchen
    g.fillStyle = INK; g.fillRect(x - 6, y - 6, 12, 12); g.fillStyle = color; g.fillRect(x - 5, y - 5, 10, 10);
    g.fillStyle = PAPER; g.fillRect(x - 3, y, 2, 2); g.fillRect(x - 1, y + 2, 2, 2); g.fillRect(x + 1, y, 2, 2); g.fillRect(x + 3, y - 2, 2, 2);
  }
  function drawLegendObj(o, x, y) {
    const D = st.legend[o.ch], n = D.n ?? ((D.gives && !D.goal) || D.oven ? Infinity : 1), s = D.gross || (D.tall ? 42 : 30), oy = D.gross ? y + 14 - D.gross / 2 : D.tall ? y - 8 : y - 1; /* ibiza:missionen: gross = Bildgröße in Pixeln */
    const search = D.kind === 'search', spent = search ? o.open : o.count >= n;
    // >>> ibiza:missionen  Warum: Ein getauschtes Handtuch zeigt das neue statt des abgedunkelten alten (Legende fertig, objBild in engine.js)
    const art = objBild(D, spent) || (search ? 'q-kiste' : 'q-box');
    // <<<
    const user = st.units.find(u => u.busy?.kind === 'use' && u.busy.obj === o.id);
    shadow(x, y + 13, D.tall ? 30 : 24);
    if (o.zoneOn) circle(x, y, D.zone.r * TILE, D.zone.color || SKY, 0.12); // Jahr 2027: Zone im Takt ist gerade an
    if (D.goal && !spent) { const k = (Math.sin(rt / 240 + o.id) + 1) / 2; g.fillStyle = `rgba(242,201,76,${0.14 + 0.18 * k})`; g.fillRect(x - 17, y - 17, 34, 34); } // Ziel leuchtet
    const fertig = spent && D.fertig; // ibiza:missionen: fertig = Bild danach (Feuer brennt), licht = leuchtet dann
    objArt(art, x, oy + (user && !user.busy.ready ? Math.round(Math.sin(gt / 60)) : 0), s, { dim: (spent && !fertig) || o.cdUntil > st.time, rot: search && o.open ? 0.12 : 0 });
    if (D.vol) label(x, y + 22, `${D.vol} %`, GOLD, 11); // ibiza:missionen: so viel Platz braucht es im Koffer
    if (fertig && D.licht) flames(g, x, oy - 2, gt, 0.55, 3, 10);
    if (search && o.open) {
      if (o.content === 'hit') { if (D.gives && !o.count) objArt(st.things[D.gives]?.art || D.gives, x, oy - 8, 18); else bitmap(g, 'star', x, oy - 12, 1.6, GOLD); }
      else if (o.content === 'trap') label(x, oy - 14, '!', RED, 16);
      else label(x, oy - 12, 'leer', '#9AA0A6', 10);
    } else if (spent && D.goal) tick5(x + 10, oy - 10, GREEN);
    else if (D.goal && Number.isFinite(n) && n > 1) label(x, y + 22, `${o.count}/${n}`, GOLD, 11);
    if (art === 'q-tresen') steam(g, x + 8, oy - 12, rt); // v19: Stefans Bulletproof Coffee dampft auf dem Tresen
    if (D.oven && st.oven) { const k = 1 - clamp((st.oven.until - st.time) / st.oven.ms); g.fillStyle = INK; g.fillRect(x - 7, oy - 20, 14, 8); g.fillStyle = nuggetColor(k); g.fillRect(x - 6, oy - 19, 12, 6); if (k > 0.75) smoke(g, x, oy - 22, gt, (k - 0.75) * 3); }
    if (user?.busy.ready && Math.floor(rt / 160) % 2) label(x, oy - 22, 'WEG DA!', RED, 13); // Dose: gleich knallt es
    if (D.noise && user) for (let k = 0; k < 2; k++) { const ph = (gt / 700 + k / 2) % 1; g.globalAlpha = 0.5 * (1 - ph); g.strokeStyle = AMBER; g.lineWidth = 2; g.beginPath(); g.arc(x, y, ph * D.noise * TILE, 0, 2 * Math.PI); g.stroke(); g.globalAlpha = 1; }
  }

  function drawObjs() {
    for (const o of st.objs) {
      const x = (o.x + 0.5) * TILE, y = (o.y + 0.5) * TILE + (o.bahn ? Math.round(Math.sin(rt / 420 + o.id) * 2) : 0); // ibiza:missionen: Treibgut schaukelt
      if (hiddenDoor(o) || unsichtbar(st, o) || (o.kind === 'obj' && (o.gone || st.mission.regie?.objekt?.(o, x, y, V)))) continue; // ibiza:missionen
      if (o.kind === 'obj') { drawLegendObj(o, x, y); if (o.bangAt > st.time) fuseSpark(g, x + 10, y + 8, rt, clamp(1 - (o.bangAt - st.time) / st.legend[o.ch].fuse.ms)); } // v21: Lunte brennt
      else if (o.kind === 'soap') { if (!o.gone) { shadow(x, y + 8, 16); objArt('q-soap', x, y, 20); if ((rt / 900 + o.id * 0.3) % 1 < 0.2) bitmap(g, 'spark', x + 7, y - 7, 1, PAPER); } }
      else if (o.kind === 'vault') {
        shadow(x, y + 13, 26);
        sprite(o.coins > 0 ? img('art/q-vault.png') : variant('art/q-vault.png', 'grey'), x, y - 1, 30);
        for (let k = 0; k < Math.min(o.coins, 5); k++) sprite(img(lootArt()), x + 11, y + 10 - k * 3, 10);
        if (o.coins > 0 && (rt / 1500 + o.id * 0.37) % 1 < 0.12) bitmap(g, 'spark', x + 7, y - 11, 1, PAPER);
      } else if (o.kind === 'sabotage') {
        shadow(x, y + 12, 26);
        sprite(o.done ? variant('art/q-saucer.png', 'tint', INK, 0.5) : img('art/q-saucer.png'), x, y - 2, 30, { rot: o.done ? 0.35 : 0 });
        if (o.done) for (let k = 0; k < 3; k++) {
          const ph = (gt / 1400 + k / 3) % 1, sz = 3 + ph * 6;
          g.globalAlpha = 0.7 * (1 - ph); g.fillStyle = k % 2 ? '#6a6a6a' : '#4a4a4a';
          g.fillRect(Math.round(x - sz / 2 + Math.sin(ph * 6 + k) * 3), Math.round(y - 8 - ph * 22), Math.round(sz), Math.round(sz));
        }
        g.globalAlpha = 1;
      } else if (o.kind === 'plug') {
        if (!o.done) { const p = (Math.sin(rt / 220) + 1) / 2; g.fillStyle = `rgba(224,99,76,${0.18 + 0.2 * p})`; g.fillRect(x - 18, y - 18, 36, 36); }
        sprite(img('art/q-plug.png'), x + (o.done ? -5 : 0), y + (o.done ? 4 : 0), 28, { rot: o.done ? -0.5 : 0 });
        if (!o.done && Math.floor(rt / 140) % 4 === 0) bitmap(g, 'spark', x + 9, y - 9, 1, GOLD);
      } else if (o.kind === 'item' && !o.taken) {
        g.fillStyle = INK; g.fillRect(x - 15, y - 15, 30, 30);
        g.fillStyle = '#E8D7A8'; g.fillRect(x - 13, y - 13, 26, 26); // helle Gitterbox, damit die schwarze PS3 sichtbar ist
        sprite(img('art/q-ps3.png'), x, y - 1 + Math.sin(rt / 300) * 1, 26);
        if ((rt / 1300) % 1 < 0.12) bitmap(g, 'spark', x + 8, y - 9, 1, GOLD);
      } else if (o.kind === 'item' && o.delivered) sprite(img('art/q-ps3.png'), x, y, 22);
      else if (o.kind === 'valve') {
        // sprudelt, bis er zu ist; dann versiegt die Fontäne in 1,6 s und die Pfütze trocknet
        const k = o.done ? clamp(age(valveAt.get(o.id) ?? -1e9) / 1600) : 0, busy = st.units.some(u => u.busy?.obj === o.id);
        if (k < 1) { g.globalAlpha = 0.6 * (1 - k); g.fillStyle = '#5c9fcf'; g.fillRect(x - 13, y + 9, 26, 5); g.fillRect(x - 8, y + 7, 16, 9); g.globalAlpha = 1; }
        shadow(x, y + 13, 18);
        sprite(o.done ? variant('art/q-valve.png', 'tint', INK, 0.25) : img('art/q-valve.png'), x, y - 3, 30);
        if (busy) { // Handrad dreht sich
          const a = gt / 90;
          g.strokeStyle = PAPER; g.lineWidth = 2; g.beginPath();
          for (const q of [0, Math.PI / 2]) { g.moveTo(x + Math.cos(a + q) * 6, y - 12 + Math.sin(a + q) * 2.5); g.lineTo(x - Math.cos(a + q) * 6, y - 12 - Math.sin(a + q) * 2.5); }
          g.stroke();
        }
        fountain(g, x + 6, y - 1, rt, busy ? 0.6 : 1 - k);
      } else if (o.kind === 'tree') {
        // brennt dauerhaft: Krone verkohlt in 3 Stufen, Flammen, Rauchsäule, Funken; beim Anzünden ein Flämmchen am Stamm
        const a = o.done ? age(o.litAt) : 0, burnt = o.done ? Math.min(3, 1 + Math.floor(a / 4000)) : 0, lit = st.units.find(u => u.busy?.obj === o.id);
        shadow(x, y + 13, 28);
        // >>> jahr:zusammenfuehrung  Warum: Was brennt, ist nicht immer ein Baum (Osterfeuer, Strohballen). mission.fire.art = Bild statt q-tree.
        const treeArt = `art/${st.mission.fire?.art || 'q-tree'}.png`;
        sprite(burnt ? variant(treeArt, 'tint', '#2a1a10', burnt * 0.15) : img(treeArt), x, y - 8, 44);
        // <<<
        if (o.done) { smoke(g, x, y - 26, gt, clamp(a / 800)); flames(g, x, y - 10, gt, clamp(a / 500)); }
        else if ((rt / 1700 + o.id * 0.41) % 1 < 0.14) bitmap(g, 'spark', x + 11, y - 22, 1, GOLD);
        if (lit) flames(g, x, y + 10, gt, 0.3 + 0.5 * lit.busy.t / lit.busy.ms, 3, 12);
      }
    }
  }

  function drawSaucer() {
    if (!pad || (st.mission.nofight && !st.haunebu)) return; // ibiza:missionen: Charter-Haunebu, sobald sie im Anflug ist; v18: Türchen starten an der Fußmatte bzw. am Auto (padArt)
    let lift = 0, sc = 1, beam = 0.22 + 0.06 * Math.sin(rt / 260);
    if (ending?.lift) { const k = clamp((rt - ending.at - 900) / 1600); lift = k * k * 700; sc = 1 - 0.25 * k; beam = k > 0 ? 0 : 0.55; }
    if (st.haunebu && !haunebuDa(st)) { const k = clamp((st.haunebu.da - st.time) / 6000); lift += k * k * 620; sc = 1 + 0.5 * k; if (k > 0) beam = 0; } // schwebt in den letzten sechs Sekunden ein
    const x = pad.x * TILE, top = pad.y0 * TILE, bottom = pad.y1 * TILE, y = top - 22 + Math.sin(rt / 420) * 2 - lift;
    const b = img('art/fx-tractor-beam.png');
    if (b && beam > 0) { g.globalAlpha = beam; g.drawImage(b, x - 34, y + 10, 68, bottom - y - 10); g.globalAlpha = 1; }
    if (!lift) shadow(x, bottom - 6, 44);
    sprite(img('art/fx-haunebu.png'), x, y, 78 * sc);
  }

  // Platzierte Objekte am Boden (unter den Figuren); Deo-Nebel und Kinderhorde liegen darüber (drawOverlay)
  function drawEffects() {
    for (const f of st.effects) {
      const kin = clamp(age(f.until - (f.ms || 0)) / 600), kout = clamp((f.until - gt) / 800);
      if (f.kind === 'fuse') { if (gt >= f.land) fuseSpark(g, f.x * TILE, f.y * TILE, rt, clamp((gt - f.land) / Math.max(1, f.until - f.land))); continue; } // v19 Böller
      if (f.kind === 'gas') {
        const kin = clamp(age(f.until - f.ms) / 700), kout = clamp((f.until - gt) / 900);
        g.fillStyle = gasPat;
        g.globalAlpha = 0.92 * kout;
        g.beginPath(); g.arc(f.x * TILE, f.y * TILE, (0.3 + 0.7 * kin) * (36 + 3 * Math.sin(gt / 400)), 0, 2 * Math.PI); g.fill();
        for (const t of f.tiles) for (let k = 0; k < 3; k++) { // Wolke quillt auf und wabert: überlappende Blasen je Kachel
          const ph = gt / 520 + k * 2.1 + t.x * 1.3 + t.y * 0.7;
          const r = (14 + 3 * Math.sin(ph * 2)) * (k ? 0.85 : 1.1) * (0.3 + 0.7 * kin);
          g.beginPath(); g.arc((t.x + 0.5 + Math.cos(ph) * 0.2) * TILE, (t.y + 0.5 + Math.sin(ph * 1.3) * 0.2) * TILE, r, 0, 2 * Math.PI); g.fill();
        }
        g.fillStyle = '#9BE36B';
        for (let k = 0; k < 8; k++) { // aufsteigende Stinkpixel
          const ph = (gt / 1500 + hash(f.id, k)) % 1;
          g.globalAlpha = (1 - ph) * kout * kin;
          g.fillRect(Math.round((f.x + (hash(f.id, k, 1) - 0.5) * 2.6) * TILE + Math.sin(ph * 9) * 3), Math.round((f.y + 0.6) * TILE - ph * 46), 2, 2);
        }
        g.globalAlpha = 1;
      } else if (f.kind === 'mms') {
        const k = clamp(age(effAt.get(f.id) ?? now()) / 350), n = f.portions > 1 ? 18 : 12;
        for (let j = 0; j < n; j++) {
          const a = hash(f.id, j) * 2 * Math.PI, d = (3 + hash(f.id, j, 2) * (n > 12 ? 13 : 10)) * k;
          g.fillStyle = INK; g.fillRect(Math.round(f.x * TILE + Math.cos(a) * d) - 2, Math.round(f.y * TILE + Math.sin(a) * d) - 2, 5, 5);
          g.fillStyle = MMS[j % MMS.length]; g.fillRect(Math.round(f.x * TILE + Math.cos(a) * d) - 2, Math.round(f.y * TILE + Math.sin(a) * d) - 2, 4, 4);
        }
      } else if (f.kind === 'wlan') drawWlan(f, kin * kout, kout);
      else if (f.kind === 'puddle') { g.globalAlpha = kout; puddle(g, f.x * TILE, f.y * TILE + 6, gt, kin); g.globalAlpha = 1; }
      else if (f.kind === 'phone') drawPhoneFx(f, kout);
      else if (f.kind === 'sale') drawSign(f, kin, kout);
      else if (f.kind === 'firewall') drawFirewall(f, kin, kout);
      else if (f.kind === 'schlange') drawQueue(f, kout);
      else if (f.kind === 'wall') drawRope(f, kout);
    }
  }
  // v13: „12 Personen bestellen gerade“: drei Käufer in Reihe, Wirkkreis, Schild; Stufe 3 dazu ein Absperrband (wall) um die 3×3
  function drawQueue(f, kout) {
    const x = f.x * TILE, y = f.y * TILE, k = clamp(age(effAt.get(f.id) ?? f.until - f.ms) / 500);
    g.globalAlpha = 0.35 * kout; g.setLineDash([3, 5]); g.strokeStyle = GOLD; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, f.r * TILE, 0, 2 * Math.PI); g.stroke(); g.setLineDash([]);
    g.globalAlpha = kout;
    shadow(x, y + 10, 30);
    queue(g, x, y + 4, gt, k);
    g.globalAlpha = 1;
    if (k >= 1 && (gt / 1600) % 1 < 0.7) label(x, y - 24, '12 Personen vor Ihnen', GOLD, 11);
  }
  function drawRope(f, kout) {
    const r = rectPx(f);
    g.globalAlpha = 0.8 * kout; g.setLineDash([6, 4]); g.lineDashOffset = -gt / 60;
    g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6);
    g.strokeStyle = RED; g.lineWidth = 3; g.strokeRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6);
    g.setLineDash([]); g.globalAlpha = 1;
  }
  const rectPx = f => ({ x: f.x0 * TILE, y: f.y0 * TILE, w: (f.x1 - f.x0 + 1) * TILE, h: (f.y1 - f.y0 + 1) * TILE });
  // WLAN-Störung: dunkle Zone mit Rauschen, Wellen aus der Mitte, gestörtes WLAN-Symbol; Funkloch beschriftet
  function drawWlan(f, a, kout) {
    const r = rectPx(f), fr = Math.floor(gt / 120);
    g.globalAlpha = 0.38 * a; g.fillStyle = INK; g.fillRect(r.x, r.y, r.w, r.h);
    g.globalAlpha = 0.6 * a; g.fillStyle = '#0d1626';
    for (let k = 0; k < 18; k++) g.fillRect(Math.round(r.x + hash(fr, k, f.id) * (r.w - 4)), Math.round(r.y + hash(fr, k, f.id + 1) * (r.h - 4)), 4, 2);
    g.strokeStyle = TEAL; g.lineWidth = 2;
    for (let k = 0; k < 2; k++) { const ph = (gt / 1400 + k / 2) % 1; g.globalAlpha = (1 - ph) * 0.7 * a; g.beginPath(); g.arc(f.x * TILE, f.y * TILE, 6 + ph * r.w / 2, 0, 2 * Math.PI); g.stroke(); }
    g.globalAlpha = 0.85 * kout; g.setLineDash([4, 4]); g.lineDashOffset = -gt / 80; g.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2); g.setLineDash([]);
    g.globalAlpha = kout; wifi(g, f.x * TILE, f.y * TILE + 4, gt);
    g.globalAlpha = 1;
    if (f.funkloch) label(f.x * TILE, r.y - 8, 'FUNKLOCH', AMBER, 12);
  }
  // Kurs-Alarm: Handy mit Chart am Boden, grüner Puls, wechselnde Kurse
  function drawPhoneFx(f, kout) {
    const x = f.x * TILE, y = f.y * TILE, ph = (gt / 900) % 1;
    g.globalAlpha = (1 - ph) * 0.7 * kout; g.strokeStyle = GREEN; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, 8 + ph * 22, 0, 2 * Math.PI); g.stroke();
    g.globalAlpha = 1;
    shadow(x, y + 9, 18);
    sprite(img('art/q-phone.png'), x, y - 2 + Math.round(Math.sin(rt / 200)), 24, { alpha: kout });
    if ((gt / 800) % 1 < 0.55) label(x, y - 22, KURS[Math.floor(gt / 800) % KURS.length], GREEN, 12);
  }
  // Sale-Schild mit Wirkkreis
  function drawSign(f, kin, kout) {
    const x = f.x * TILE, y = f.y * TILE;
    g.globalAlpha = 0.4 * kout; g.setLineDash([3, 5]); g.strokeStyle = GOLD; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, f.r * TILE, 0, 2 * Math.PI); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    shadow(x, y + 13, 24);
    sprite(img('art/q-sign.png'), x, y - 4, 34 * (0.5 + 0.5 * kin), { rot: Math.sin(gt / 500) * 0.05, alpha: kout });
    if (Math.floor(rt / 300) % 3 === 0) bitmap(g, 'spark', x + 13, y - 18, 1, GOLD);
  }
  // Firewall: Flammen-Pixel in Blau-Teal je Kachel, Schild in der Mitte; blickdicht (Stufe 3) mit dunklem Grund
  function drawFirewall(f, kin, kout) {
    for (const t of f.tiles) {
      const tx = t.x * TILE, ty = t.y * TILE;
      g.globalAlpha = (f.opaque ? 0.65 : 0.3) * kin * kout; g.fillStyle = '#123247'; g.fillRect(tx, ty, TILE, TILE);
      g.globalAlpha = kout; g.fillStyle = INK; g.fillRect(tx + 1, ty + TILE - 9, TILE - 2, 6); g.fillStyle = '#1F5E8A'; g.fillRect(tx + 2, ty + TILE - 8, TILE - 4, 4);
      flames(g, tx + TILE / 2, ty + TILE - 6, gt + t.x * 137 + t.y * 71, kin * (f.opaque ? 1.35 : 1.15), 4, 26, BLUE_FIRE);
    }
    g.globalAlpha = 1;
    sprite(img('art/ab-firewall.png'), f.x * TILE, f.y * TILE - 10 + Math.sin(gt / 300) * 2, 28 * kin, { alpha: kout });
  }
  // Über den Gegnern, unter den Rüthern (echte Gesichter bleiben frei): rosa Deo-Nebel, Kinderhorde
  function drawOverlay() {
    for (const f of st.effects) {
      const kin = clamp(age(f.until - (f.ms || 0)) / 700), kout = clamp((f.until - gt) / 900);
      if (f.kind === 'deo') {
        const land = effAt.get(f.id) ?? f.until - f.ms, kd = clamp(age(land) / 700);
        if (gt < land) continue;
        g.fillStyle = deoPat; g.globalAlpha = 0.9 * kout;
        for (const t of f.tiles) for (let k = 0; k < 2; k++) {
          const ph = gt / 700 + k * 2.4 + t.x * 1.1 + t.y * 0.6, r = (19 + 3 * Math.sin(ph * 1.7)) * (0.25 + 0.75 * kd);
          g.beginPath(); g.arc((t.x + 0.5 + Math.cos(ph) * 0.18) * TILE, (t.y + 0.5 + Math.sin(ph * 1.2) * 0.18) * TILE, r, 0, 2 * Math.PI); g.fill();
        }
        g.fillStyle = '#FFE3F2'; // Duft-Glitzer
        for (let k = 0; k < 10; k++) {
          const ph = (gt / 1700 + hash(f.id, k)) % 1;
          g.globalAlpha = (1 - ph) * kout * kd;
          g.fillRect(Math.round((f.x + (hash(f.id, k, 1) - 0.5) * (f.x1 - f.x0 + 1)) * TILE), Math.round((f.y + 0.4) * TILE - ph * 50), 2, 2);
        }
        g.globalAlpha = 1;
      } else if (f.kind === 'horde') drawHorde(f, kin, kout);
    }
  }
  // Trollkids: Gruppen rennen von außen herein und toben im Quadrat herum, Konfetti; Stufe 3 zieht mit
  function drawHorde(f, kin, kout) {
    const p = pos(f), W = (2 * f.half + 1) * TILE, cx = p.x * TILE, cy = p.y * TILE, kid = img('art/q-kids.png');
    g.globalAlpha = 0.5 * kout; g.setLineDash([5, 4]); g.lineDashOffset = -gt / 60; g.strokeStyle = AMBER; g.lineWidth = 2;
    g.strokeRect(cx - W / 2, cy - W / 2, W, W); g.setLineDash([]); g.globalAlpha = 1;
    for (let k = 0; k < 5; k++) {
      const a = gt / (600 + k * 70) + k * 2.1, run = (1 - kin) * (k % 2 ? 1 : -1) * W;
      const kx = cx + (hash(f.id, k) - 0.5) * (W - 30) * kin + Math.cos(a) * 9 + run, ky = cy + (hash(f.id, k, 1) - 0.5) * (W - 30) * kin + Math.sin(a * 1.3) * 6;
      shadow(kx, ky + 12, 18);
      sprite(kid, kx, ky - Math.abs(Math.sin(gt / 110 + k)) * 4, 28, { flip: Math.cos(a) < 0, alpha: kout });
    }
    for (let k = 0; k < 8; k++) {
      const ph = (gt / 900 + hash(f.id, k, 2)) % 1;
      g.globalAlpha = (1 - ph) * kout; g.fillStyle = [RED, GOLD, TEAL, '#3F8EF5'][k % 4];
      g.fillRect(Math.round(cx + (hash(f.id, k, 3) - 0.5) * W), Math.round(cy - W / 4 - ph * 30), 3, 3);
    }
    g.globalAlpha = 1;
  }
  // Raubkopie: das echte Gesicht des gewählten Teammitglieds, halbtransparent und geglitcht (vor den echten Rüthern gezeichnet)
  function drawDecoys() {
    for (const f of st.effects) {
      if (f.kind !== 'decoy') continue;
      const p = pos(f), k = clamp(age(f.until - f.ms) / 400) * clamp((f.until - gt) / 500), x = p.x * TILE, y = p.y * TILE, src = face(f.face);
      shadow(x, y + 13, 22);
      glitchFace(g, img(src), x, y - 2 - (p.moved ? Math.abs(Math.sin(gt / 105)) * 3 : 0), 28, st.units[f.faceUnit]?.rarity || 'normal', gt, k, src);
    }
  }

  // Sichtkegel aller Gegner schwach, der angetippte deutlich; grün Patrouille, gelb misstrauisch, rot alarmiert
  function drawCones(inView) {
    const strongE = inspect && rt < inspect.until ? inspect.e : -1;
    for (const e of st.enemies) {
      if (e.state === 'ko') continue;
      const p = pos(e), range = ENEMY_TYPES[e.type].sight * 1.3;
      if (!inView(p.x, p.y, range)) continue;
      // visibleCone mit der interpolierten Lage rechnen (kurz tauschen), damit der Kegel flüssig mitläuft
      const ox = e.x, oy = e.y, od = e.dir;
      e.x = p.x; e.y = p.y; e.dir = p.dir;
      const pts = visibleCone(st, e.i);
      e.x = ox; e.y = oy; e.dir = od;
      if (pts.length < 3) continue;
      const strong = e.i === strongE, c = e.state === 'alert' ? RED : e.state === 'patrol' ? th.cone || GREEN : GOLD, k2 = th.coneK || 1;
      g.beginPath();
      g.moveTo(pts[0].x * TILE, pts[0].y * TILE);
      for (let k = 1; k < pts.length; k++) g.lineTo(pts[k].x * TILE, pts[k].y * TILE);
      g.closePath();
      g.fillStyle = c;
      g.globalAlpha = strong ? 0.4 : (e.state === 'alert' ? 0.26 : 0.15) * k2;
      g.fill();
      if (strong || k2 > 1) { g.globalAlpha = strong ? 0.9 : 0.45; g.strokeStyle = c; g.lineWidth = 1.5; g.stroke(); }
      g.globalAlpha = 1;
    }
  }

  function drawPaths() {
    for (const u of st.units) {
      if (u.down || !u.path.length) continue;
      const p = pos(u), on = sel.includes(u.i);
      g.globalAlpha = on ? 1 : 0.5;
      g.beginPath();
      g.moveTo(p.x * TILE, p.y * TILE);
      for (const n of u.path) g.lineTo((n.x + 0.5) * TILE, (n.y + 0.5) * TILE);
      g.setLineDash([5, 5]); g.lineDashOffset = -gt / 40;
      g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
      g.strokeStyle = u.intent ? GOLD : PAPER; g.lineWidth = 2; g.stroke();
      g.setLineDash([]);
      const n = u.path[u.path.length - 1], x = (n.x + 0.5) * TILE, y = (n.y + 0.5) * TILE, k = 5 + Math.sin(rt / 160) * 1.5;
      g.fillStyle = INK; g.fillRect(x - k - 1, y - 1, 2 * k + 2, 3); g.fillRect(x - 1, y - k - 1, 3, 2 * k + 2);
      g.fillStyle = u.intent ? GOLD : PAPER; g.fillRect(x - k, y, 2 * k, 1); g.fillRect(x, y - k, 1, 2 * k);
      g.globalAlpha = 1;
    }
  }

  function circle(x, y, r, color, fill) {
    g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI);
    g.globalAlpha = fill; g.fillStyle = color; g.fill();
    g.globalAlpha = 0.9; g.setLineDash([6, 4]); g.lineDashOffset = -rt / 60; g.strokeStyle = color; g.lineWidth = 2; g.stroke();
    g.setLineDash([]); g.globalAlpha = 1;
  }
  function corners(x, y, on) { // leuchtendes Ziel: türkis = sofort, gelb = er läuft erst hin
    const k = 11 + Math.sin(rt / 140) * 2;
    g.fillStyle = INK;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(x + sx * k - 3, y + sy * k - 3, 6, 6);
    g.fillStyle = on ? TEAL : AMBER;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(x + sx * k - 2, y + sy * k - 2, 4, 4);
  }
  function ghost(r, color, txt, lx, ly) { // Vorschau einer Fläche (Wand, Horde)
    g.globalAlpha = 0.2; g.fillStyle = color; g.fillRect(r.x, r.y, r.w, r.h);
    g.globalAlpha = 0.9; g.setLineDash([5, 4]); g.lineDashOffset = -rt / 60; g.strokeStyle = color; g.lineWidth = 2; g.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
    g.setLineDash([]); g.globalAlpha = 1;
    if (txt) label(lx, ly, txt, color, 13);
  }
  // Wand für Punkt q und Richtung d wie rectEffect in der Engine (um die Kachel von q): Gas 3×5, Firewall len×1
  function dirRect(ab, q, d) {
    const [w, h] = ab.id === 'firewall' ? (d === 'v' ? [1, ab.len] : [ab.len, 1]) : d === 'v' ? [ab.w, ab.h] : [ab.h, ab.w];
    return { x: (Math.floor(q.x) - Math.floor(w / 2)) * TILE, y: (Math.floor(q.y) - Math.floor(h / 2)) * TILE, w: w * TILE, h: h * TILE };
  }
  // Zielmodus: Reichweitenkreis um den Rüther und leuchtende Ziele; nach der ersten Wahl deren Marke, zweiter Kreis bzw. Vorschau
  function drawAim() {
    if (!aim) return;
    const u = st.units[aim.unit];
    if (!u || u.down) return endAim();
    const { ab, first } = aim, T = ab.target, p = pos(u);
    if (!first) {
      const r = T === 'self' ? selfR(ab) : ab.range;
      if (Number.isFinite(r)) circle(p.x * TILE, p.y * TILE, r * TILE, TEAL, 0.08);
      if (ab.vaultRange) circle(p.x * TILE, p.y * TILE, ab.vaultRange * TILE, GOLD, 0.06);
      if (!(LIST.has(T) || T === 'self' || T === 'enemyThenPoint')) return;
      const ts = abilityTargets(st, aim.unit, ab.id), tps = ts.map(t => (t.enemy != null ? { ...pos(st.enemies[t.enemy]), on: t.inRange } : { ...t, on: t.inRange }));
      for (const t of tps) corners(t.x * TILE, t.y * TILE, t.on);
      if (ab.id === 'tratsch' && tps.length === 2) { // Treffpunkt der beiden Streithähne (auf ihrem Weg, wie in der Engine)
        const [a, b] = tps, m = tratschMeet(st, st.enemies[ts[0].enemy], st.enemies[ts[1].enemy]), mx = m.x * TILE, my = m.y * TILE;
        g.globalAlpha = 0.8; g.setLineDash([3, 5]); g.strokeStyle = AMBER; g.lineWidth = 2;
        g.beginPath(); g.moveTo(a.x * TILE, a.y * TILE); g.lineTo(mx, my); g.lineTo(b.x * TILE, b.y * TILE); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        bitmap(g, 'spark', mx, my, 1.4, AMBER);
        label(mx, my - 14, 'Treffpunkt', AMBER, 11);
      }
      return;
    }
    // Insider-Tipp: die gewählte Wache ist inzwischen betäubt, KO oder gekündigt: von vorn statt Schleife „Kein gültiges Ziel.“
    if (first.enemy != null && !abilityTargets(st, aim.unit, ab.id).some(t => t.enemy === first.enemy)) { aimStep(null); return msg('Die Wache ist weg. Neue Wache antippen.'); }
    const q = first.enemy != null ? pos(st.enemies[first.enemy]) : first, qx = q.x * TILE, qy = q.y * TILE;
    if (ab.range2) circle(qx, qy, ab.range2 * TILE, GOLD, 0.06);
    if (T === 'pointDir') {
      const h = dirRect(ab, q, 'h'), v = dirRect(ab, q, 'v');
      ghost(h, TEAL, 'quer', h.x + h.w + 18, qy);
      ghost(v, GOLD, 'längs', qx, v.y + v.h + 10);
    } else if (T === 'pointThenPoint') { const n = ab.size * TILE; ghost({ x: (Math.floor(q.x) + 0.5) * TILE - n / 2, y: (Math.floor(q.y) + 0.5) * TILE - n / 2, w: n, h: n }, AMBER); }
    else if (T === 'teammatePoint') { const t = st.units[aim.face], src = face(t.id); glitchFace(g, img(src), qx, qy - 2, 28, t.rarity, gt, 0.9, src); }
    corners(qx, qy, true);
  }

  const NO_STARS = new Set(['gas', 'argue', 'hack', 'wlan', 'lizenz', 'liest']);
  function drawEnemies(inView) {
    for (const e of st.enemies) {
      if (e.gone) continue; // gekündigt: für die Mission weg
      const p = pos(e);
      if (!inView(p.x, p.y, 1)) continue;
      seenE.add(e.i);
      const T = ENEMY_TYPES[e.type], src = T.face ? face(T.face) : `art/${T.sprite}.png`, boss = !T.face && T.sprite.startsWith('boss'), s = boss ? 36 : 30;
      const stun = e.state === 'stunned' ? e.reason : null, task = e.state === 'task' ? e.task : null;
      const hacked = stun === 'hack' || stun === 'wlan', ko = e.state === 'ko', buzz = !ko && e.buzzUntil > st.time;
      const shake = task && (task.kind === 'vibra' || task.kind === 'horde' || task.kind === 'panik');
      const jit = buzz || shake ? Math.floor(rt / 45) : 0; // koffeiniert, Handy brummt, Kinder zerren: Zittern
      const x = p.x * TILE + apart(e) + (jit ? Math.round((hash(jit, e.i) - 0.5) * 3) : 0), y = p.y * TILE + (jit ? Math.round((hash(jit, e.i, 1) - 0.5) * 2) : 0), ph = gt / 95 + e.i * 1.9;
      const fly = T.flying && !hacked && !ko, lift = fly ? 9 + Math.sin(rt / 260 + e.i) * 2 : 0;
      const lying = ko || stun === 'slip', doze = task?.kind === 'mittag' || e.state === 'sleep';
      const walk = p.moved && !fly && !lying ? Math.sin(ph) * (e.type === 'pinguin' ? 0.2 : 0.1) : 0;
      if (e.melee) { // Nahkampf: roter Schadens-Indikator
        const k = Math.floor(rt / 140) % 2;
        g.globalAlpha = k ? 0.95 : 0.55; g.beginPath(); g.arc(x, y - 2, 18 + k, 0, 2 * Math.PI);
        g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.strokeStyle = RED; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1;
      }
      shadow(x, y + 12, fly ? 16 : 22);
      if (buzz) { // Aura und gelbe Speed-Linien hinter ihm
        g.globalAlpha = Math.floor(rt / 120) % 2 ? 0.75 : 0.4; g.strokeStyle = GOLD; g.lineWidth = 2;
        g.beginPath(); g.arc(x, y - 3, 18, 0, 2 * Math.PI); g.stroke(); g.globalAlpha = 1;
        if (p.moved) {
          const c = Math.cos(p.dir), sn = Math.sin(p.dir);
          g.beginPath();
          for (let k = -1; k <= 1; k++) { const d0 = 17 + (k & 1) * 4, ox = -sn * k * 7, oy = c * k * 7; g.moveTo(x - c * d0 + ox, y - 3 - sn * d0 + oy); g.lineTo(x - c * (d0 + 11) + ox, y - 3 - sn * (d0 + 11) + oy); }
          g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 2; g.stroke();
        }
      }
      let im = img(src);
      if (ko || hacked) im = variant(src, 'grey');
      else if (e.state === 'eating' || stun === 'gas') im = variant(src, 'tint', '#5BB55A', 0.45);
      else if (stun === 'lizenz' && Math.floor(rt / 90) % 3 === 0) im = variant(src, 'tint', TEAL, 0.5);
      if ((flash.get(e) || 0) > gt) im = variant(src, 'tint', '#FFFFFF', 0.75);
      const left = Math.cos(p.dir) < 0;
      if (stun === 'slip') puddle(g, x, y + 8, gt, 0.9); // liegt in der Bierpfütze
      const sy = y - 3 - lift - (p.moved && !fly ? Math.abs(Math.sin(ph)) * 2 : 0), rot = lying ? Math.PI / 2 : doze ? (left ? -0.35 : 0.35) : walk;
      if (T.face) { // v18: Rüther als Hindernis: echtes Gesicht im roten Rahmen, nie getönt oder verdeckt
        g.save(); g.translate(Math.round(x), Math.round(sy)); g.rotate(rot);
        if (e.opt.freund) faceFrame(g, img(src), 0, 0, 28, null, { color: TEAL }); else /* ibiza:missionen */ foeFace(g, img(src), 0, 0, 28);
        g.restore();
      } else if (im || img(src)) sprite(im || img(src), x, sy, s, { rot, flip: left !== FACE_LEFT.has(e.type) });
      else { g.fillStyle = INK; g.fillRect(x - 8, sy - 13, 16, 26); g.fillStyle = '#8a8f94'; g.fillRect(x - 7, sy - 4, 14, 16); g.fillStyle = '#d8b38f'; g.fillRect(x - 5, sy - 12, 10, 8); } // Bild fehlt noch
      const head = y - s / 2 - 6 - lift;
      if (festive && !ko && !T.face && e.type !== 'moshe') { // Weihnachtsdeko über den alten Figuren
        if (HATS.has(e.type)) santaHat(g, x + (left !== FACE_LEFT.has(e.type) ? -1 : 1), sy - s / 2 + 5, left);
        else if (T.flying) lightRing(g, x, sy + 2, rt);
        else if (PULLIS.has(e.type) && !lying) sweater(g, x, sy);
      }
      v18Fx(e, T, x, y, head, left);
      const bounce = 1 + 0.5 * Math.max(0, 1 - age(popAt.get(e) ?? -1e9) / 250); // ? und ! hüpfen beim Wechsel
      if (e.melee) { const k = Math.floor(rt / 140) % 2; bitmap(g, 'spark', x + Math.cos(p.dir) * 17, y - 4 + Math.sin(p.dir) * 10, 1.2, k ? RED : GOLD); }
      if (e.state === 'coffee') { // Bulletproof Coffee: Becher an den Mund, Dampf, *schlürf*; Moshe: Handy vor dem Gesicht, *dreht Video*
        const video = ENEMY_TYPES[e.type].catches === 'video';
        if (video) { phone(g, x + (left ? -7 : 7), y - 8, Math.floor(rt / 500) % 2 === 0, rt); if (Math.floor(rt / 400) % 2) bitmap(g, 'star', x + (left ? -14 : 14), y - 16, 0.8, RED); }
        else mug(g, x + (left ? -10 : 10), y - 9, rt);
        if ((rt / 1600 + e.i * 0.3) % 1 < 0.55) label(x, head - 4, video ? '*dreht Video*' : '*schlürf*', PAPER, 12);
      }
      if (e.state === 'distracted' && e.reason === 'fire' && e.target) { // Ranger: hin zum Feuer, dort mit der Feuerpatsche draufhauen
        if (!e.path.length) {
          swatter(g, x + 3, y - 5, Math.atan2(e.target.y * TILE - y, e.target.x * TILE - x) - 0.5 + Math.abs(Math.sin(gt / 140)) * 1.1);
          if ((gt / 900 + e.i * 0.37) % 1 < 0.3) label(x, head - 2, 'PATSCH!', AMBER, 13);
        } else label(x, head - 2, '!', AMBER, 18);
      }
      if (ko && e.tied) { g.fillStyle = '#8a5a2b'; g.fillRect(x - 14, y - 6, 28, 3); g.fillRect(x - 14, y + 2, 28, 3); g.fillStyle = INK; g.fillRect(x - 2, y - 8, 4, 12); }
      if (ko) label(x, y - 16, 'KO', GOLD, 13);
      else if (stun && !NO_STARS.has(stun)) {
        for (let k = 0; k < 3; k++) { const a = rt / 260 + k * 2.09; bitmap(g, 'star', x + Math.cos(a) * 11, (lying ? y - 8 : head + 2) + Math.sin(a) * 3, 1, GOLD); }
      }
      if (hacked && Math.floor(rt / 110) % 3 === 0) bitmap(g, 'spark', x + 7, y - 8, 1, TEAL);
      if (stun === 'wlan' && blink(e, 1200, 0.5)) label(x, head, 'kein Netz', '#9AA0A6', 11);
      if (stun === 'lizenz') { label(x, head, '?', TEAL, 18); if (Math.floor(rt / 120) % 2) bitmap(g, 'spark', x - 9, y - 10, 1, PINK); }
      if (stun === 'argue') label(x, head, '…', PAPER, 18);
      if (stun === 'gas' && (gt / 1300 + e.i * 0.3) % 1 < 0.35) label(x + 10, head, '*hust*', '#9BE36B', 12);
      if (e.state === 'eating') { g.fillStyle = '#7FD36B'; for (let k = 0; k < 5; k++) g.fillRect(Math.round(x - 8 + k * 4), Math.round(head + Math.sin(rt / 120 + k) * 2), 3, 2); } // Pixel-Übelkeit
      if (e.state === 'bribed' && e.reason === 'liest') { book(g, x + (left ? -9 : 9), y - 6, gt); if (blink(e, 1900, 0.4)) label(x, head - 2, '4,9 Sterne', GOLD, 11); } // v13: liest den Investment-Code
      else if (e.state === 'bribed') { const sx = Math.abs(Math.cos(rt / 160)); const c = img('art/q-coin.png'); if (c) g.drawImage(c, x - 6 * sx, head - 8, 12 * sx, 12); }
      if (stun === 'finger') label(x, head, '6?', PINK, 16); // v13: Sein neues Video Stufe 3
      if (task) taskFx(e, task, x, y, head, left, bounce);
      moodFx(e, x, y, head);
      if (e.state === 'alert') label(x, head - 2, '!', RED, Math.round(22 * bounce));
      else if (e.state === 'suspicious' || e.state === 'investigate') label(x, head - 2, '?', GOLD, Math.round(20 * bounce));
      else if (e.state === 'distracted' && e.reason !== 'fire') label(x, head - 2, '?', PAPER, 16);
      if (e.suspicion > 0.02 && (SUS_BAR.has(e.state) || task?.cone)) bar(x, y + 15, 20, e.suspicion, GOLD);
      if (!ko && e.hp < e.maxHp) bar(x, y + 19, 20, e.hp / e.maxHp, RED);
      if (inspect?.e === e.i && rt < inspect.until) label(x, y + 30, e.name, PAPER, 13);
    }
  }
  // v18: Zustände der neuen Mechaniken über dem Gegner
  function v18Fx(e, T, x, y, head, left) {
    if (e.state === 'sleep') { if (blink(e, 1400, 0.7)) label(x + 12, head - 2 - ((gt / 700) % 1) * 6, 'Zzz', SKY, 13); return; }
    if (e.state === 'talk') { const k = Math.floor(gt / 220) % 3; for (let j = 0; j <= k; j++) { g.fillStyle = INK; g.fillRect(x + (left ? -18 - j * 6 : 14 + j * 6), y - 14, 5, 5); g.fillStyle = PAPER; g.fillRect(x + (left ? -17 - j * 6 : 15 + j * 6), y - 13, 3, 3); } }
    if (e.opt?.takt && e.state !== 'ko') { // Takt: grüner Balken = schaut weg (läuft ab), roter = schaut hin
      const tk = e.opt.takt === true ? st.mission.takt : e.opt.takt;
      if (tk) { const ph = (st.time + (tk.offset || 0)) % (tk.a + tk.b); bar(x, head - 6, 22, e.away ? 1 - (ph - tk.a) / tk.b : 1 - ph / tk.a, e.away ? GREEN : RED, 3); if (e.away) label(x, head - 14, tk.label && e.opt.takt === true ? tk.label : 'schaut weg', GREEN, 10); }
    }
    if (e.opt?.flee && e.state === 'flee') { // Viktor: Mief-Schlangen, beim Aufgeben weiße Fahne
      for (let j = 0; j < 3; j++) { const ph = (gt / 1100 + j / 3) % 1; g.globalAlpha = 0.8 * (1 - ph); g.fillStyle = '#9BE36B'; g.fillRect(Math.round(x - 18 + j * 17 + Math.sin(ph * 7 + j) * 3), Math.round(y - 16 - ph * 16), 3, 3); }
      g.globalAlpha = 1;
      if (e.cornered) label(x, head - 4, 'gibt auf', PAPER, 12);
    }
    if (e.state === 'hunting' && st.time >= (e.opt.start || 0)) label(x, head - 2, T.labels?.panik || '!', GOLD, 12);
    if (e.state === 'run' && e.path.length) { g.fillStyle = PAPER; for (let j = 0; j < 2; j++) g.fillRect(Math.round(x - Math.cos(e.dir) * (16 + j * 5)), Math.round(y + 6 - j * 5), 6, 2); }
    if (e.opt?.blocker && e.state !== 'task') label(x, head - 2, 'besetzt', AMBER, 11);
  }
  // Tratsch: Streithähne auf derselben Stelle seitlich auseinander zeichnen, damit beide und die Blitze dazwischen zu sehen sind
  function apart(e) {
    const o = e.state === 'task' && e.task.kind === 'tratsch' ? st.enemies[e.task.pair] : null;
    if (!o) return 0;
    const a = pos(e), b = pos(o), d = Math.hypot(a.x - b.x, a.y - b.y);
    return d < 1.2 ? (e.i < o.i ? -1 : 1) * (1.2 - d) / 2 * TILE : 0;
  }
  const blink = (e, period, duty) => (gt / period + e.i * 0.37) % 1 < duty; // Spruch blitzt in Abständen auf
  // Verhalten aus Fähigkeiten über dem Gegner: Handys, Zzz, Schimpf-Blase, Streit-Blitze, Wegweiser, Karton …
  function taskFx(e, k, x, y, head, left, bounce) {
    const stay = k.phase === 'stay', hand = x + (left ? -11 : 11), own = ENEMY_TYPES[e.type].labels?.[k.kind]; // Stefan: eigene Beschriftung
    switch (k.kind) {
      case 'kursalarm': if (!stay) label(x, head - 2, '!', GREEN, 18); else if (blink(e, 1100, 0.45)) label(x, head - 2, 'Kurs!', GREEN, 12); break;
      case 'junge': {
        if (!stay) { label(x, head - 2, '!', AMBER, 18); break; }
        scold(g, x + (left ? 20 : -20), y - 12, gt); // Schimpf-Wolke neben ihm, die Blasen darüber gehören Hildegard
        const u = st.units[scolder.get(e.i)];
        if (u && !u.down && gt >= (chatAt.get(e.i) ?? 0)) { chatAt.set(e.i, gt + 2800); say({ u: u.i }, SCOLD[Math.floor(gt / 2800) % SCOLD.length], 2400); }
        break;
      }
      case 'mittag': for (let j = 0; j < 3; j++) { const ph = (gt / 1800 + j / 3) % 1; label(x + 8 + ph * 10, head - ph * 22, 'z', SKY, Math.round(9 + ph * 8)); } break;
      case 'tratsch': {
        if (!stay) { label(x, head - 2, '!', AMBER, 18); break; }
        const o = st.enemies[k.pair];
        if (o && e.i < o.i && o.state === 'task' && o.task.kind === 'tratsch' && o.task.phase === 'stay') { const q = pos(o); zigzag(g, x, y - 12, q.x * TILE + apart(o), q.y * TILE - 12, rt, GOLD, 6, 10); }
        if (gt >= (chatAt.get(e.i) ?? 0)) { chatAt.set(e.i, gt + 3400); say({ e: e.i }, QUARREL[(Math.floor(gt / 1700) + e.i) % QUARREL.length], 2200); }
        break;
      }
      case 'mutter': sprite(img('art/ab-mutter.png'), hand, y - 12, 16); if (blink(e, 1500, 0.4)) label(x, head - 2, 'Ja, Mama …', PAPER, 11); break;
      case 'crash': phone(g, hand, y - 6, false, gt); if (blink(e, 1200, 0.45)) label(x, head - 2, own || DEPOT[Math.floor(gt / 1200 + e.i) % DEPOT.length], own ? GOLD : RED, 12); break;
      case 'panik': drops(x + 10, head + 6, SKY); if (blink(e, 900, 0.5)) label(x, head - 2, own || 'VERKAUFEN!', RED, 12); break;
      case 'insider': if (!stay) signpost(x, y, k.to); else if (blink(e, 1400, 0.45)) label(x, head - 2, own || 'Freibier?', GOLD, 12); break;
      case 'vp': if (!stay && k.to) signpost(x, y, { x: k.to.x + 0.5, y: k.to.y + 0.5 }); break;
      case 'vibra': vibes(x, y - 6); phone(g, hand, y - 6, true, gt); if (blink(e, 700, 0.5)) label(x, head - 2, '*brrr*', TEAL, 12); break;
      case 'sale': label(x, head - 2, '%', GOLD, Math.round(18 * bounce)); break;
      case 'horde': if (blink(e, 1000, 0.5)) label(x, head - 2, 'Hilfe!', AMBER, 12); break;
      case 'raubkopie': label(x, head - 2, '!', AMBER, Math.round(20 * bounce)); break;
      case 'feierabend': sprite(img('art/q-box.png'), hand, y + 1, 18); if (blink(e, 1600, 0.4)) label(x, head - 2, 'Tschüss!', PAPER, 12); break;
      // ---------- v13: Moshe ----------
      case 'neuesvideo': { // Handy mit Play-Dreieck in der Hand, Blick auf Moshe
        phone(g, hand, y - 6, true, gt);
        const px = Math.round(hand) - 1, py = Math.round(y - 6);
        g.fillStyle = INK; g.beginPath(); g.moveTo(px - 2, py - 4); g.lineTo(px + 4, py); g.lineTo(px - 2, py + 4); g.closePath(); g.fill();
        g.fillStyle = Math.floor(gt / 400) % 2 ? RED : PAPER; g.beginPath(); g.moveTo(px - 1, py - 2); g.lineTo(px + 2, py); g.lineTo(px - 1, py + 2); g.closePath(); g.fill();
        if (blink(e, 1700, 0.4)) label(x, head - 2, own || VIDEO_SAYS[(Math.floor(gt / 1700) + e.i) % VIDEO_SAYS.length], own ? GOLD : PAPER, 11);
        break;
      }
      case 'schlange': if (!stay) label(x, head - 2, '!', GOLD, 18); else if (blink(e, 1300, 0.45)) label(x, head - 2, own || 'Hinten anstellen!', GOLD, 11); break;
      case 'geschenk': sprite(img('art/ab-geschenk.png'), hand, y - 12, 16); if (!stay && k.to) signpost(x, y, { x: k.to.x + 0.5, y: k.to.y + 0.5 }); else if (blink(e, 1500, 0.4)) label(x, head - 2, own || 'Limassol!', GOLD, 11); break;
    }
  }
  // Nachwirkungen: verheult, gereizt, brav, Spitzel-Auge, aufgedeckt
  function moodFx(e, x, y, head) {
    if (e.tearyUntil > st.time) { drops(x - 5, head + 12, SKY); if (blink(e, 1800, 0.35)) label(x, head - 14, '*schnief*', SKY, 11); }
    if (e.grumpyUntil > st.time) bitmap(g, 'vein', x + 11, head + 4, 1.2, RED);
    if (e.calmUntil > st.time && blink(e, 2200, 0.4)) label(x, head - 14, 'brav', TEAL, 11);
    if (e.state === 'bribed' && e.spyUntil > st.time) {
      eye(g, x, head - 12, rt);
      g.globalAlpha = 0.5; g.setLineDash([2, 5]); g.strokeStyle = LILAC; g.lineWidth = 2;
      g.beginPath(); g.arc(x, y, e.spyR * TILE, 0, 2 * Math.PI); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    }
    if (e.revealed) {
      eye(g, x - 15, head + 4, rt, 1);
      g.globalAlpha = Math.floor(rt / 300) % 2 ? 0.9 : 0.5; g.setLineDash([3, 3]); g.strokeStyle = LILAC; g.lineWidth = 2;
      g.strokeRect(x - 17, y - 22, 34, 36); g.setLineDash([]); g.globalAlpha = 1;
    }
  }
  function drops(x, y, c) { // Tränen bzw. Schweiß
    for (let j = 0; j < 2; j++) {
      const ph = (gt / 700 + j / 2) % 1, dx = Math.round(x + j * 10), dy = Math.round(y + ph * 10);
      g.globalAlpha = 1 - ph; g.fillStyle = INK; g.fillRect(dx - 1, dy - 1, 4, 5); g.fillStyle = c; g.fillRect(dx, dy, 2, 3);
    }
    g.globalAlpha = 1;
  }
  function vibes(x, y) { // Vibrations-Wellen links und rechts
    const k = Math.floor(rt / 120) % 2;
    g.strokeStyle = TEAL; g.lineWidth = 2;
    for (const sd of [0, Math.PI]) for (let j = 0; j < 2; j++) { g.beginPath(); g.arc(x, y, 13 + j * 5 + k * 2, sd - 0.45, sd + 0.45); g.stroke(); }
  }
  // Wegweiser-Pfeil: gestrichelte Linie zum Ziel mit Pfeilspitze (Insider-Tipp, „Gehen Sie mal zum Tor!“)
  function signpost(x, y, to) {
    if (!to) return;
    const tx = to.x * TILE, ty = to.y * TILE, a = Math.atan2(ty - y, tx - x);
    g.globalAlpha = 0.85; g.setLineDash([4, 6]); g.lineDashOffset = -gt / 50;
    g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 2; g.stroke();
    g.setLineDash([]); g.globalAlpha = 1;
    g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx - Math.cos(a - 0.5) * 11, ty - Math.sin(a - 0.5) * 11); g.lineTo(tx - Math.cos(a + 0.5) * 11, ty - Math.sin(a + 0.5) * 11); g.closePath();
    g.fillStyle = GOLD; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
  }

  function bar(x, y, w, k, color, h = 3) {
    g.fillStyle = INK; g.fillRect(Math.round(x - w / 2 - 1), Math.round(y - 1), w + 2, h + 2);
    g.fillStyle = '#E8D7A8'; g.fillRect(Math.round(x - w / 2), Math.round(y), w, h);
    g.fillStyle = color; g.fillRect(Math.round(x - w / 2), Math.round(y), Math.round(w * clamp(k)), h);
  }

  // >>> ibiza:zimmer  Warum: Das durchscheinende Gesicht über Kronen und Schirmen deckte die Kleidung zu (Hut, Brille, Hemd). Gesicht und alles,
  // was die Weltebene an der Figur zeichnet (anFigur), kommen erst zusammen auf ein eigenes Bild, dann als Ganzes durchscheinend ins Spiel.
  // Je Rüther ein Bild (30 Punkte rings um die Mitte: Hut oben −28, Ding in der Hand rechts +25), achtmal je Sekunde neu: Zusammensetzen und Kopieren kostete in jedem Bild mehr als alle Bildschichten zusammen
  const geister = new Map();
  function geist(u) {
    let q = geister.get(u.i);
    if (!q) geister.set(u.i, q = { cv: Object.assign(document.createElement('canvas'), { width: 240, height: 240 }), ab: -1e9, id: null });
    if (rt - q.ab > 125 || rt < q.ab || q.id !== u.id) {
      q.ab = rt; q.id = u.id;
      const c = q.cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 240, 240); c.setTransform(4, 0, 0, 4, 120, 120); c.imageSmoothingEnabled = false;
      faceFrame(c, img(face(u.id)), 0, 0, 28, u.rarity, { grey: u.down, src: face(u.id) });
      welt.anFigur(c, u, rt);
    }
    g.imageSmoothingEnabled = true; g.drawImage(q.cv, -30, -30, 60, 60); g.imageSmoothingEnabled = false;
  }
  // <<<
  function drawUnits() {
    const US = st.mission.unitScale || 1;
    for (const u of st.units) {
      if (u.versteckt) continue; // eine Bildschicht zeichnet ihn selbst (er sitzt in einem fahrenden Zug, js/ibiza/welt.js)
      const p = upos(u), x = p.x * TILE, y = p.y * TILE, on = sel.includes(u.i), src = face(u.id);
      const ph = gt / 105 + u.i * 1.7, moving = u.state === 'move' && p.moved;
      if (st.mission.vehicle?.art && !u.down) objArt(st.mission.vehicle.art, x, y + 8, st.mission.vehicle.size || 44); // Jahr 2027: Fahrzeug unter dem Rüther
      const wh = welt?.haltung?.(u) || null; // ibiza:welt  die Gruppe sitzt, liegt oder schwimmt (js/ibiza/welt.js)
      const bob = moving ? -Math.abs(Math.sin(ph)) * 3 : 0, tilt = wh ? wh.dreh : moving ? Math.sin(ph) * 0.09 : 0;
      let rise = 0, alpha = 1;
      // an Bord ist, wer auf der Plattform steht oder liegt (wie questSummary), der Rest bleibt sichtbar zurück
      if (ending?.lift && st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)] === 'P') { const k = clamp((rt - ending.at) / 1000); rise = k * 46; alpha = 1 - k; }
      if (alpha <= 0) continue;
      if (US !== 1) { g.save(); g.translate(x, y); g.scale(US, US); g.translate(-x, -y); } // v22: größere Spielsteine auf der weit herausgezoomten Ibiza-Karte
      shadow(x, y + 13, 22);
      if (on && !u.down) { // Auswahl: goldene Ecken, pulsierend
        const k = 18 + Math.sin(rt / 180) * 1.5;
        g.fillStyle = INK;
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.fillRect(x + sx * k - (sx > 0 ? 6 : 0) - 1, y + sy * k - (sy > 0 ? 2 : 0) - 1 - 2, 8, 4); g.fillRect(x + sx * k - (sx > 0 ? 2 : 0) - 1, y + sy * k - (sy > 0 ? 6 : 0) - 1 - 2, 4, 8); }
        g.fillStyle = GOLD;
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.fillRect(x + sx * k - (sx > 0 ? 6 : 0), y + sy * k - (sy > 0 ? 2 : 0) - 2, 6, 2); g.fillRect(x + sx * k - (sx > 0 ? 2 : 0), y + sy * k - (sy > 0 ? 6 : 0) - 2, 2, 6); }
      }
      g.save();
      g.globalAlpha = alpha;
      g.translate(Math.round(x), Math.round(y + bob - 2 - rise + (wh?.dy || 0)));
      g.rotate(u.down ? Math.PI / 2 : tilt);
      const vp = u.disguiseUntil > st.time && !u.down;
      if (vp) suit(g, 0, 0); // Vice President: Anzug unterm echten Gesicht
      faceFrame(g, img(src), 0, 0, 28, u.rarity, { grey: u.down, src });
      if ((flash.get(u) || 0) > gt) { g.fillStyle = 'rgba(224,99,76,.55)'; g.fillRect(-14, -14, 28, 28); }
      g.restore();
      const top = y - 22 + bob - rise;
      if (vp) for (let k = 0; k < 4; k++) { // Anzug-Glitzer links und rechts neben dem Gesicht
        const f = Math.floor(rt / 240) + k * 7, h = hash(f, u.i, k);
        if (h < 0.55) bitmap(g, 'spark', x + (k % 2 ? 1 : -1) * (18 + h * 8), y - 14 + hash(f, u.i, k + 9) * 30, 1, k % 2 ? GOLD : PAPER);
      }
      if (u.down) {
        const k = Math.sin(rt / 200) > 0;
        bitmap(g, 'plus', x + 15, y - 14, 1.6, INK); bitmap(g, 'plus', x + 15, y - 14, 1.2, k ? RED : '#F07A8A');
        for (let k2 = 0; k2 < 3; k2++) { const a = rt / 300 + k2 * 2.09; bitmap(g, 'star', x + Math.cos(a) * 12, y - 18 + Math.sin(a) * 3, 0.8, GOLD); }
      }
      if (u.busy) bar(x, top - 8, 34, u.busy.t / u.busy.ms, u.busy.kind === 'revive' ? TEAL : u.busy.ready ? (Math.floor(rt / 160) % 2 ? RED : GOLD) : GOLD, 5); // Klau-/Sabotage-Fortschritt
      const loot = u.carry + (u.interest || 0); // v13: Zinseszins-Säcke mit Goldstern dabei
      for (let k = 0; k < loot; k++) {
        const lx = x - 6 * Math.min(loot - 1, 2) + k * 12, ly = top - 6 - (u.busy ? 10 : 0) - Math.abs(Math.sin(rt / 180 + k * 1.3)) * 4;
        sprite(img(lootArt()), lx, ly, 12);
        if (k >= u.carry) bitmap(g, 'star', lx + 5, ly - 5, 0.8, GOLD);
      }
      // v18: festgequatscht (Kette aus Punkten und Restzeit), getragene Sache, Plätzchentüte, Klirr-Leiste
      if (u.held && !u.down) label(x, top - 6, `… ${Math.max(1, Math.ceil((u.held.until - st.time) / 1000))} s`, RED, 12);
      if (u.thing && !u.down) { const ty = top - 13 - (u.busy ? 12 : 0) - Math.abs(Math.sin(rt / 220)) * 2; g.fillStyle = INK; g.fillRect(x - 11, ty - 10, 22, 20); g.fillStyle = '#E8D7A8'; g.fillRect(x - 10, ty - 9, 20, 18); objArt(st.things[u.thing]?.art || u.thing, x, ty, 18); }
      for (let k = 0; k < (u.tags?.length || 0); k++) { const bx = x + 16, by = y + 2 - k * 11; g.fillStyle = INK; g.fillRect(bx, by, 9, 10); g.fillStyle = '#c99f68'; g.fillRect(bx + 1, by + 2, 7, 7); g.fillStyle = PAPER; g.fillRect(bx + 2, by + 1, 5, 2); }
      if (u.clink > 0.05) bar(x, y + 18, 26, u.clink, u.clink > 0.7 ? RED : SKY);
      if (u.zins && !u.down) label(x, top - 22, `Zins ${Math.ceil(Math.max(0, u.zins.at - st.time) / 1000)} s`, GOLD, 11);
      if (u.item) { g.fillStyle = INK; g.fillRect(x - 11, top - 23, 22, 20); g.fillStyle = '#E8D7A8'; g.fillRect(x - 10, top - 22, 20, 18); sprite(img('art/q-ps3.png'), x, top - 13 - Math.abs(Math.sin(rt / 220)) * 2, 18); }
      if (US !== 1) g.restore();
    }
  }

  // Familientreffen-Helfer zur Spielzeit t: Weltpixel, fy = Gesichtsmitte (drawHelpers und die Ausweichliste in drawScreen)
  function helperAt(h, t) {
    const a = t - h.born, side = h.id === 'micha' ? 1 : -1, k = clamp(a / h.ms), e = 1 - (1 - k) ** 2;
    const x = h.x0 + (h.x1 - h.x0) * e + side * 13 * Math.min(1, k * 3), y = h.y0 + (h.y1 - h.y0) * e + side * 5;
    const bob = k < 1 ? -Math.abs(Math.sin(a / 70)) * 5 : -Math.abs(Math.sin(a / 140)) * 3;
    return { a, k, x, y, fy: y - 4 + bob, alpha: clamp((h.ms + 1400 - a) / 300) };
  }
  // Familientreffen: die echten Christian und Micha rennen vom Rand heran, fesseln und jubeln.
  // Sterne über der Wache rechts der Mitte und vor den Gesichtern: Christian steht links, Micha rechts tiefer, keiner liegt drunter
  function drawHelpers() {
    fx.helpers = fx.helpers.filter(h => gt - h.born < h.ms + 1400);
    const hs = fx.helpers.filter(h => gt >= h.born).map(h => ({ h, ...helperAt(h, gt) }));
    for (const { h, a, k, alpha } of hs) {
      const en = k >= 1 && st.enemies[h.enemy];
      if (!en) continue;
      const ep = pos(en);
      g.globalAlpha = alpha; bitmap(g, 'star', ep.x * TILE + 7 + Math.sin(a / 90) * 4, ep.y * TILE - 20, 1, GOLD);
    }
    for (const { h, x, y, fy, alpha } of hs) {
      g.globalAlpha = alpha;
      shadow(x, y + 12, 20);
      faceFrame(g, img(face(h.id)), x, fy, 24, 'normal');
    }
    g.globalAlpha = 1;
  }

  function drawFx() {
    const t = gt;
    fx.projs = fx.projs.filter(p => t - p.born < p.ms);
    for (const p of fx.projs) {
      const a = t - p.born;
      if (a < 0) continue;
      const end = p.to ? at(p.to) : { x: p.x1, y: p.y1 }; // Controller: fliegt der laufenden Wache hinterher
      const k = a / p.ms, x = p.x0 + (end.x - p.x0) * k, y = p.y0 + (end.y - p.y0) * k - Math.sin(Math.PI * k) * p.h;
      sprite(img(p.src), x, y, p.size, { rot: p.spin * k });
    }
    fx.sprites = fx.sprites.filter(p => t - p.born < p.ms);
    for (const p of fx.sprites) {
      const a = t - p.born;
      if (a < 0) continue;
      const k = a / p.ms, fade = clamp((1 - k) / 0.3);
      if (p.kind === 'rise') sprite(img(p.src), p.x, p.y - 34 * (1 - (1 - k) ** 3), p.size * (0.5 + 0.7 * Math.min(1, k * 3)), { alpha: fade });
      else if (p.kind === 'swing') sprite(img(p.src), p.x, p.y, p.size, { rot: -1.4 + 2.6 * Math.min(1, k * 1.6) });
      else sprite(img(p.src), p.x, p.y - k * 10, p.size * (k < 0.2 ? k / 0.2 * 1.2 : 1), { alpha: fade });
    }
    fx.parts = fx.parts.filter(p => t - p.born < p.ms);
    for (const p of fx.parts) {
      const a = (t - p.born) / 1000;
      if (a < 0) continue;
      const x = p.x + p.vx * a, y = p.y + p.vy * a + 0.5 * p.grav * a * a, fade = clamp((1 - a * 1000 / p.ms) / 0.35);
      g.globalAlpha = fade;
      if (p.kind === 'img') sprite(img(p.src), x, y, p.size);
      else if (p.kind === 'sq') { g.fillStyle = p.color; g.fillRect(Math.round(x), Math.round(y), p.size, p.size); }
      else bitmap(g, p.kind, x, y, p.size, p.color);
      g.globalAlpha = 1;
    }
    fx.rings = fx.rings.filter(r => t - r.born < r.ms);
    for (const r of fx.rings) {
      const a = t - r.born;
      if (a < 0) continue;
      const k = a / r.ms;
      g.globalAlpha = 1 - k; g.strokeStyle = INK; g.lineWidth = 4;
      g.beginPath(); g.arc(r.x, r.y, Math.max(1, r.r * (0.2 + 0.8 * k)), 0, 2 * Math.PI); g.stroke();
      g.strokeStyle = r.color; g.lineWidth = 2; g.stroke();
      g.globalAlpha = 1;
    }
    fx.bolts = fx.bolts.filter(b => t - b.born < b.ms);
    for (const b of fx.bolts) zigzag(g, b.x0, b.y0, b.x1, b.y1, rt, TEAL); // Hack-Blitz, Firewall
  }

  // Bildschirmraum: Beschriftungen, schwebende Texte, Sprechblasen (Schrift bleibt bei jedem Zoom gleich groß)
  function pixelText(t, x, y, color, size) {
    g.letterSpacing = '0.01px'; // Pixelify zeichnet „fi" als A-ähnliche Ligatur („FotograAn"); jeder Buchstabenabstand schaltet Ligaturen ab (css/theme.css macht dasselbe im DOM)
    g.font = `700 ${size}px "Pixelify Sans", ui-monospace, monospace`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const hw = g.measureText(t).width / 2 + 4;
    x = clamp(x, hw, Math.max(hw, vw - hw)); // nicht über den Rand schreiben
    g.fillStyle = INK;
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2]]) g.fillText(t, x + dx, y + dy);
    g.fillStyle = color; g.fillText(t, x, y);
  }
  function drawScreen() {
    doorEd.draw(g, (tx, ty) => ({ x: (tx * TILE - cam.x) * zoom + vw / 2, y: (ty * TILE - cam.y) * zoom + vh / 2 }), TILE * zoom);
    if (mapCv?.baked) { // v23: Karten- und Laderstand klein unten links; fehlen Stücke länger als 3 s, steht dort wie viele und warum
      let wait = 0, age = 0; for (const k of karten) { const q = k.stand(); wait += q.warten; age = Math.max(age, q.seit); }
      const late = wait && age > 3000;
      g.font = '10px monospace'; g.textAlign = 'left'; g.textBaseline = 'bottom';
      const t = globalThis.__quest ? `${mapCv.bake.v}·${STAND}${late ? ` · lädt nach: ${wait}` : ''}` : late ? `Langsames Netz, die Karte lädt nach: ${wait}` : ''; // Kartenstand nur mit ?debug=1
      if (late) { g.fillStyle = 'rgba(30,42,34,.75)'; g.fillRect(0, vh - 16, Math.min(vw, g.measureText(t).width + 10), 16); }
      g.fillStyle = late ? '#ffe9a8' : 'rgba(255,255,255,.45)'; g.fillText(t, 5, vh - 3);
    }
    // >>> ibiza:missionen  Warum: Liegt der Koffer (oder das nächste Ziel) außerhalb des Bilds, sah man nur leere Karte. Wegweiser am Rand,
    // Antippen schwenkt hin (mission.wegweiser, Auswahl in flut.js)
    randBox = [];
    if (!st.over && !briefingOpen() && (spurAn() || !st.mission.regie?.zweizeilig)) for (const q of wegweiser(st)) {
      const s = toScreen(q.x * TILE, q.y * TILE), r = amRand(s.x, s.y, vw, vh);
      if (!r) continue;
      while (randBox.some(o => Math.hypot(o.x - r.x, o.y - r.y) < 40) && r.y > 30) r.y -= 42;
      randBox.push({ x: r.x, y: r.y, wx: q.x, wy: q.y });
      g.save(); g.translate(Math.round(r.x), Math.round(r.y)); g.rotate(r.w);
      g.fillStyle = INK; g.beginPath(); g.moveTo(25, 0); g.lineTo(12, -11); g.lineTo(12, 11); g.closePath(); g.fill(); g.restore();
      g.fillStyle = INK; g.fillRect(Math.round(r.x) - 17, Math.round(r.y) - 17, 34, 34); g.fillStyle = q.haupt ? GOLD : '#E8D7A8'; g.fillRect(Math.round(r.x) - 15, Math.round(r.y) - 15, 30, 30);
      const src = `art/${q.art}.png`; loadImg(src); const im = img(src); /* auch Gesichter, die sonst keiner lädt */ if (im) { g.imageSmoothingEnabled = false; g.drawImage(im, Math.round(r.x) - 13, Math.round(r.y) - 13, 26, 26); }
    }
    // <<<
    if (rt - flashAt < 260) { g.fillStyle = `rgba(255,244,200,${0.55 * (1 - (rt - flashAt) / 260)})`; g.fillRect(0, 0, vw, vh); } // v19: Blitz beim Böller
    // nur Anker auf dem Schirm: sonst zöge pixelText/bubble Texte unsichtbarer Figuren an den Rand
    const vis = (s, m = 8) => s.x > -m && s.x < vw + m && s.y > -m && s.y < vh + m;
    const faces = st.units.map(u => { const p = upos(u), s = toScreen(p.x * TILE, p.y * TILE), r = 17 * zoom; return { i: u.i, down: u.down, x: s.x - r, y: s.y - r, w: 2 * r, h: 2 * r }; });
    for (const h of fx.helpers) { // die echten Christian und Micha vom Familientreffen: „KO“, „Gefesselt!“ und Blasen weichen auch ihnen aus
      if (gt < h.born) continue;
      const p = helperAt(h, gt), s = toScreen(p.x, p.fy), r = 14 * zoom;
      faces.push({ i: null, down: false, x: s.x - r, y: s.y - r, w: 2 * r, h: 2 * r });
    }
    const namen = welt ? weltBlasen.map(b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2, hw: b.w / 2, hh: b.h / 2 })) : []; // ibiza:welt  Ein Name, der über die Gesichter der Gruppe nach oben rutscht, landete in der Sprechblase darüber: dann fällt er weg
    for (const l of labels) { // Gegner-Beschriftungen rutschen über ein echtes Gesicht, statt es zu verdecken
      const s = toScreen(l.wx, l.wy);
      if (!vis(s)) continue;
      const hw = l.t.length * l.size * 0.3 + 2, hh = l.size / 2 + 2;
      let y = s.y;
      for (let n = 0; n < 4; n++) { // auch über mehrere übereinanderstehende Gesichter hinweg
        const f = faces.find(r => !r.down && s.x + hw > r.x && s.x - hw < r.x + r.w && y + hh > r.y && y - hh < r.y + r.h);
        if (!f) break;
        y = f.y - hh - 2;
      }
      if (welt) { if (namen.some(q => (Math.abs(q.x - s.x) < q.hw + hw && Math.abs(q.y - y) < q.hh + hh - 3) || (q.t === l.t && Math.hypot(q.x - s.x, q.y - y) < 90))) continue; namen.push({ x: s.x, y, hw, hh, t: l.t }); } // ibiza:welt  Gedränge: lieber ein Name weniger als zwei übereinander
      pixelText(l.t, Math.round(s.x), Math.round(y), l.color, l.size);
    }
    fx.bubbles = fx.bubbles.filter(b => gt - b.born < b.ms);
    // Gesichter der Rüther freihalten: Blasen weichen ihnen nach oben aus
    const base = [...faces.filter(f => !f.down).map(({ x, y, w, h }) => ({ x, y, w, h })), ...weltBlasen] /* ibiza:welt: Blasen der Leute bleiben lesbar */, nFaces = base.length, live = [];
    for (let k = fx.bubbles.length - 1; k >= 0; k--) { // neueste zuerst an ihren Platz, ältere weichen nach oben aus
      const b = fx.bubbles[k], p = at(b.ref), s = toScreen(p.x, p.y);
      if (gt < b.at) continue; // verzögerte Blase (Ventil-Text zuerst)
      if (s.x < -8 || s.x > vw + 8 || s.y < -8 || s.y > vh + 80) continue; // unten mehr Rand: die Blase sitzt über dem Kopf
      live.push({ b, s });
    }
    // zwei Durchgänge mit derselben Anordnung: erst alle Stiele, dann alle Kästen, damit kein Stiel durch eine Blase läuft
    let avoid = base;
    for (const phase of ['stem', 'box']) {
      avoid = base.slice();
      for (const { b, s } of live) bubble(g, s.x, s.y - 32 * zoom - 10, b.t, { vw: welt ? vw - 54 : vw /* ibiza:welt: rechts stehen die Gesichter */, maxW: Math.min(170, vw - 40), avoid, head: s.y - 15 * zoom, phase });
    }
    // Schwebetexte weichen fremden Gesichtern und den Blasen nach oben aus
    const blocks = [...faces, ...avoid.slice(nFaces)];
    fx.texts = fx.texts.filter(t => gt - t.born < t.ms);
    for (const t of fx.texts) {
      const a = age(t.born), k = a / t.ms, p = at(t.ref), s = toScreen(p.x, p.y - (t.ref.u != null || t.ref.e != null ? 22 : 0));
      if (!vis(s)) continue;
      // Jahr 2027: Lange Schwebetexte („Gehackt. Zeigt jetzt die Wiederholung von gestern.“) liefen bei 375 px links und rechts aus dem
      // Bild. Ein Text, der breiter als die Ansicht ist, wird kleiner; einer am Rand rückt ins Bild.
      let size = t.size;
      g.font = `700 ${size}px "Pixelify Sans", ui-monospace, monospace`;
      let tw = g.measureText(t.t).width;
      if (tw > vw - 12) { size = Math.max(9, Math.floor(size * (vw - 12) / tw)); g.font = `700 ${size}px "Pixelify Sans", ui-monospace, monospace`; tw = g.measureText(t.t).width; }
      const hw = tw / 2 + 2, hh = size / 2 + 2;
      s.x = Math.min(Math.max(s.x, hw + 4), Math.max(hw + 4, vw - hw - 4));
      let y = s.y - 30 * (1 - (1 - k) ** 2);
      for (let n = 0; n < 4; n++) {
        const f = blocks.find(r => (r.i == null || r.i !== t.ref.u) && s.x + hw > r.x && s.x - hw < r.x + r.w && y + hh > r.y && y - hh < r.y + r.h);
        if (!f) break;
        y = f.y - hh - 2;
      }
      g.globalAlpha = clamp((1 - k) / 0.35);
      pixelText(t.t, Math.round(s.x), Math.round(y), t.color, size);
      g.globalAlpha = 1;
      blocks.push({ x: s.x - hw, y: y - hh, w: 2 * hw, h: 2 * hh }); // gleichzeitige Texte am selben Anker stapeln sich
    }
  }

  // Zielleiste oben oder unten: auf die Seite, wo im Streifen der Leiste (Höhe + Abstand + halbe Zielmarke) weniger Ziele liegen
  // (Liste: leuchtende Ziele, sonst Mitte und Rand des Reichweitenkreises; dazu die Gesichter der Teamkameraden, §0);
  // Gleichstand: unten, wenn der Rüther oben im Bild steht.
  // Höhe je Schritt nur wachsend gemerkt: oben/unten ändert die Breite, sonst kippte die Wahl hin und her
  function placeAim() {
    const { ab, first } = aim, T = ab.target, me = upos(st.units[aim.unit]), sp = q => toScreen(q.x * TILE, q.y * TILE), pts = [sp(me)];
    for (const o of st.units) if (o.i !== aim.unit && !o.down) pts.push(sp(upos(o)));
    if (!first && (LIST.has(T) || T === 'enemyThenPoint')) {
      const ts = abilityTargets(st, aim.unit, ab.id), near = ts.filter(t => t.inRange);
      for (const t of near.length ? near : ts) pts.push(sp(t.enemy != null ? pos(st.enemies[t.enemy]) : t));
    } else {
      const c = sp(first ? (first.enemy != null ? pos(st.enemies[first.enemy]) : first) : me), r = (first ? ab.range2 : T === 'self' ? selfR(ab) : ab.range) * TILE * zoom;
      pts.push(c);
      if (Number.isFinite(r)) for (const k of [-1, -0.5, 0.5, 1]) pts.push({ x: c.x, y: c.y + k * r });
    }
    const h = aim.h = Math.max(aim.h || 0, aimEl.offsetHeight + 28), on = pts.filter(q => q.x >= 0 && q.x <= vw);
    const top = on.filter(q => q.y >= 0 && q.y < h).length, low = on.filter(q => q.y > vh - h && q.y <= vh).length;
    aimEl.classList.toggle('low', top !== low ? top > low : pts[0].y < vh * 0.45);
  }
  // Tutorial „Tipp auf den Boden“: Box unten (die Kamera stellt das Team in die Mitte); steht es dort, weil die Kamera am
  // Kartenrand hängt, kommt die Box nach oben (§0). Bei offener Zielleiste weg: die hat ihren eigenen Hinweis, und die Box
  // läge sonst über „Los!“/„Abbrechen“ (320×568)
  function placeTut() {
    if (tut < 0 || TUT[tut].at !== 'stage') return;
    if (tutEl.classList.toggle('hidden', !!aim)) return;
    const h = tutEl.offsetHeight + 14 + 18 * zoom, ys = st.units.map(u => toScreen(0, upos(u).y * TILE).y);
    tutEl.classList.toggle('top', ys.filter(y => y > vh - h).length > ys.filter(y => y < h).length);
  }
  function placeMenu() {
    if (aim) placeAim();
    if (menuFor < 0) return;
    const p = upos(st.units[menuFor]), s = toScreen(p.x * TILE, p.y * TILE);
    const low = Math.max(104, ...ringBox.map(b => b.y + b.h)); // unten: gemessene Unterkante (dreizeiliger Pool-Name wie „Premium-Geschenk: Immobilien“)
    // kein echtes Gesicht (Teamkameraden, auch das eigene am Rand) unter Symbolen oder Namen (§0): sonst die Seitenplätze
    // weiter raus bzw. den Ring etwas runter oder hoch; passt nichts, bleibt er normal
    const r = 15 * zoom, fs = st.units.map(o => { const q = upos(o), c = toScreen(q.x * TILE, q.y * TILE); return { x: c.x - r, y: c.y - r, w: 2 * r, h: 2 * r }; });
    let pick = null;
    for (const W of RING_W) for (const dy of [0, 40, -40, 80]) {
      const x = clamp(s.x, W + 52, vw - W - 52), y = clamp(s.y + dy, RING_UP + 106, vh - low); // oben: Symbol, Punkte, zweizeiliger Name
      const hit = ringBox.some(b => { const bx = x + b.x + b.sd * (W - RING_W[0]), by = y + b.y; return fs.some(f => bx < f.x + f.w && bx + b.w > f.x && by < f.y + f.h && by + b.h > f.y); });
      pick ||= { W, x, y };
      if (!hit) { pick = { W, x, y }; break; }
    }
    if (pick.W !== ringW) { ringW = pick.W; for (const b of ringEl.children) if (+b.dataset.sd) b.style.left = `${b.dataset.sd * ringW}px`; }
    ringEl.style.transform = `translate(${Math.round(pick.x)}px, ${Math.round(pick.y)}px)`;
  }

  // ---------- Schleife ----------
  function frame(ts) {
    if (!running) return;
    if (ts > lastTs && ts - lastTs < 10) { raf = requestAnimationFrame(frame); return; } // 120-Hz-Displays: 60 Bilder reichen, die doppelte Arbeit ruckelt nur
    rt = ts;
    const real = Math.min(MAX_CATCHUP, lastTs ? Math.max(0, ts - lastTs) : 16);
    lastTs = ts; frameDt = real;
    if (remote()) { acc += real; if (st.over) overClock += real; watchHost(); } // Koop-Gast: keine Logik, nur Interpolation bis zum nächsten qs
    else if (!st.over && !paused) {
      acc += real;
      while (acc >= STEP && !st.over) { snap(); feed(tick(st, STEP)); acc -= STEP; }
    } else if (st.over) overClock += real;
    if (!st.over && !paused) tippSchritt(real); // ibiza:missionen
    if (!st.over && !paused && !warned && !st.mission.ruftSelbst && st.timeLimit != null && st.timeLimit - st.time <= 60_000) { warned = true; msg('Noch 1 Minute!'); sfx.play('warn'); }
    gt = Math.max(0, st.time - istep() + (remote() ? Math.min(acc, istep()) : acc) + overClock);
    welt?.takt(real, paused); // ibiza:welt
    if (vw && vh) draw();
    hud();
    progress();
    raf = requestAnimationFrame(frame);
  }

  // Zwischenstand fürs Rennen (§5): höchstens 1× pro s, beim Ende sofort (force)
  function progress(force = false) {
    if (!onProgress || !st || (!force && (st.over || rt - progAt < RACE.PROGRESS_MS))) return;
    progAt = rt;
    const o = st.objective;
    onProgress({ done: o.done, total: o.total, min: o.min, timeMs: st.time, alarm: Math.round(st.alarm * 100) / 100, over: st.over, result: st.result });
  }

  // Rennen: Chip mit dem echten Gesicht des Gegners und seinem Stand. r: { name, avatar, done, total, over, result, lost? } | null
  function setRival(r) {
    if (!isObj(r)) return rivalEl.classList.add('hidden');
    const n = v => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0);
    const id = typeof r.avatar === 'string' && RUETHER_BY_ID[r.avatar] ? r.avatar : null, im = rivalEl.querySelector('img');
    im.classList.toggle('hidden', !id);
    if (id && !im.src.endsWith(face(id))) im.src = face(id);
    setText(rivalEl.querySelector('.q-rival-name'), String(r.name ?? '').slice(0, 24));
    const o = st?.objective, steal = o?.type === 'steal', done = n(r.done); // dieselbe Mission: Raub zählt wie hud() gegen min
    const goal = steal && done >= o.min ? `${done}` : `${done}/${steal ? o.min : n(r.total)}`;
    setText(rivalEl.querySelector('.q-rival-n'), r.lost ? 'Verbindung weg' : r.over ? (r.result === 'success' ? 'fertig' : 'gescheitert') : goal);
    rivalEl.classList.toggle('done', !r.lost && !!r.over && r.result === 'success');
    rivalEl.classList.toggle('lost', !!r.lost);
    rivalEl.classList.remove('hidden');
  }

  // ---------- v11 Koop: Netz ----------
  function flush() { // Host → Gast: voller Schnappschuss, Events seit dem letzten qs; nach dem Ende wiederholt er das end-Event
    if (!hosting() || !st) return;
    const ev = coop.out.length ? coop.out : st.over && coop.endEv ? [coop.endEv] : [];
    coop.endEv ||= ev.find(e => e.type === 'end') || null;
    coop.out = [];
    coop.link.send({ t: 'qs', s: coop.delta.next(questSnapshot(st)), ev: packEvents(ev), p: paused }); // v14: nur Änderungen
  }
  function sendQr() { coop.qrAt = performance.now(); coop.link.send({ t: 'qr' }); }
  function linkUp() {
    const L = coop.link, on = (type, fn) => { const off = L.on?.(type, fn); if (typeof off === 'function') coop.offs.push(off); };
    on('message', onMsg);
    on('lost', () => partnerAway(true));
    on('connected', e => { coop.delta?.reset(); if (e?.again) partnerAway(false); }); // v14: nach Wiederverbinden erst ein voller Stand
    on('disconnected', () => partnerLeft());
    coop.qsAt = performance.now();
    if (L.state !== 'connected' && L.state !== 'lost') return partnerLeft(); // schon weg, während die Bilder luden (disconnected verpasst)
    if (hosting()) coop.timer = setInterval(flush, COOP.SEND_MS); // auch in der Pause: Echtzeit, nicht rAF
    else sendQr();
  }
  // Gast: Der Host schickt qs alle 200 ms, auch in der Pause. Steht die Verbindung, aber es kommt nichts mehr (Host hat in einer
  // Funkstille beendet und den Screen verlassen), endet die Quest wie bei 'disconnected'. Vor dem ersten qs lädt der Host evtl. noch.
  let watchedAt = 0;
  function watchHost() {
    if (!coop || coop.alone || coop.gone || ending || st.over || coop.link.state !== 'connected') return; // gone: away (Timer gedrosselt)
    const now = performance.now();
    // v13: War dieser Tab selbst eingefroren (Debugger, Hintergrund ohne visibilitychange), zählt die Stille erst ab jetzt;
    // sonst bricht der Gast die Quest im ersten Frame nach dem Auftauen ab, bevor der Link lost/again melden kann.
    if (watchedAt && now - watchedAt > COOP.SILENT_MS) coop.qsAt = now;
    watchedAt = now;
    if (now - coop.qsAt > (coop.gotQs ? COOP.SILENT_MS : COOP.FIRST_MS)) partnerLeft();
  }
  function onMsg(m) {
    if (!coop || !st || !isObj(m)) return;
    if (m.t === 'away' || m.t === 'back') return partnerAway(m.t === 'away'); // Lobby: App im Hintergrund bzw. zurück
    if (hosting()) {
      if (m.t === 'qr') { coop.ready = true; coop.delta?.reset(); updateGo(); } else if (m.t === 'qc') {
        const c = cleanCmd(m.cmd, st.units.length);
        if (c && !st.over) feed(tick(st, 0, [c]));
      } else if (m.t === 'qp' && !briefingOpen() && !st.over) setPaused(!!m.on);
    } else if (remote() && m.t === 'qs') onSnapshot(m);
  }
  // Gast: alte Lage merken, Zustand übernehmen (Objekte bleiben dieselben), Events animieren, Interpolation neu
  function onSnapshot(m) {
    if (ending || !isObj(m.s)) return;
    coop.qsAt = performance.now(); coop.gotQs = true;
    try {
      // Interpolation nur neu starten, wenn die Host-Zeit weiterlief: in der Pause kommt qs auch, gt bliebe sonst nicht stehen
      const moved = 'time' in m.s && m.s.time !== st.time; // v14: Delta lässt time weg, wenn die Zeit steht
      if (moved) snap(true);
      applyQuestSnapshot(st, m.s);
      if (mapCv && st.broken.length !== brokenN) { for (const i of st.broken.slice(brokenN)) repaintTiles(mapCv, st, i % st.w, Math.floor(i / st.w)); brokenN = st.broken.length; hasWater = true; }
      if (moved) acc = 0;
      paused = !!m.p;
      if (Array.isArray(m.ev)) handle(m.ev.filter(isObj));
    } catch (e) { console.warn('Koop: Schnappschuss kaputt', e); }
    if ((cut?.kind === 'kieser' || cut?.kind === 'video') && !st.paused) closeCut();
    if (briefingOpen() && !ending) { if (!paused) cardEl.classList.add('hidden'); else if (performance.now() - coop.qrAt > 1000) sendQr(); }
  }
  function partnerAway(on) {
    if (!coop || coop.alone || !st || st.over || coop.gone === on) return;
    coop.gone = on; coop.qsAt = performance.now(); // Wächter des Gasts (watchHost) zählt ab jetzt neu
    if (!on) return msg(`${coop.partner.name} ist zurück.`, 3000);
    if (hosting()) setPaused(true); // „Verbindung zu <Name> weg …“ steht im Pause-Banner (hud)
  }
  // Endgültig weg: Gast beendet ohne Wertung, Host fragt Aufgeben / Allein weiter (dann steuert er alle Einheiten)
  async function partnerLeft() {
    if (!coop || coop.alone || !st || st.over) return;
    coop.gone = false;
    const n = coop.partner.name;
    if (remote()) {
      Object.assign(st, { over: true, result: 'abort', reason: 'lost', paused: null });
      return endSequence({ type: 'end', result: 'abort', reason: 'lost', text: `Verbindung zu ${n} weg. Die Quest ist abgebrochen.`, summary: questSummary(st) });
    }
    coop.alone = true; // ab jetzt kein qs mehr
    clearInterval(coop.timer);
    setPaused(true);
    const run = seq;
    const i = await popup({ title: `${n} ist weg.`, html: `<p>Die Verbindung zu ${esc(n)} ist abgerissen. Allein weiter: Du steuerst ab jetzt alle Rüther.</p>`, buttons: [{ label: 'Aufgeben', danger: true }, { label: 'Allein weiter', primary: true }] });
    if (run !== seq || !st || st.over) return;
    if (i === 0) return send({ type: 'abort' });
    for (const u of st.units) u.owner = 'host';
    buildTeam(); updateGo(); powersKey = '';
    msg('Du spielst allein weiter.');
  }

  // >>> ibiza:welt  was die Weltebene von der Ansicht braucht
  const weltApi = { get st() { return st; }, leute: () => leute, rt: () => rt, pegel: () => (wxNass && wx?.level) || 0, waten: (x, y, k) => { if (wx?.level > 0 && wxNass) wadeDraw(g, x * TILE, y * TILE, depthAt(x * TILE, y * TILE, wx.level), rt, k); } /* ibiza:missionen: auch die Figuren der Welt stehen im Wasser */, TILE, stage, el, msg, img, loadImg, faceFrame, upos, label: (x, y, t, c, n) => label(x, y, t, c, n),
    // Platz für eine Sprechblase der Welt (Weltpixel): Namen, die darunter lägen, fallen in diesem Bild weg
    ohneNamen: () => { labels = []; weltBlasen = []; }, // eine Bildschicht deckt das ganze Bild ab (blick().vorhang): Namen und Blasen darunter gibt es in diesem Bild nicht
    decke: (x0, y0, x1, y1) => { weltBlasen.push({ x: (x0 - cam.x) * zoom + vw / 2, y: (y0 - cam.y) * zoom + vh / 2, w: (x1 - x0) * zoom, h: (y1 - y0) * zoom }); labels = labels.filter(l => { const hw = (l.t.length * l.size * 0.3 + 2) / zoom, hh = (l.size / 2 + 2) / zoom; return l.wx + hw < x0 || l.wx - hw > x1 || l.wy + hh < y0 || l.wy - hh > y1; }); },
    sagt: (i, t, ms) => say({ u: i }, t, ms),
    lichtEl: { licht: $('.q-licht'), himmel: $('.q-himmel') }, get cam() { return cam; }, get zoom() { return zoom; }, wolken: () => (wx ? clamp(wx.dark) : 0),
    fuehrer: () => (st ? sel.map(i => st.units[i]).find(u => u && !u.down) || st.units.find(u => !u.down) || st.units[0] || null : null),
    waehle: ids => select(ids), // wen man steuert, sagt die Welt (Trupps)
    geh: (x, y, ids = null) => { for (const i of ids || (actors().length ? actors() : upUnits())) send({ type: 'move', unit: i, to: { x, y } }); } };
  // <<<
  async function start({ mission, setup, variant, team, fighters, loadouts, rng = Math.random, tutorial, coop: co, festive: fest = false, speedMult = 1, intro = true, locked = null, tipps = null } = {}) {
    stop();
    const run = seq, m = typeof mission === 'string' ? MISSION_BY_ID[mission] || EVENT_BY_ID[mission] : mission;
    festive = !!fest; brokenN = 0; eventRun = !!(m && EVENT_BY_ID[m.id]);
    coop = co?.link && !m?.nofight ? { // v18: Event-Missionen (nofight) sind Einzelspieler; coop.js kennt deren Befehle (Seife, Türen) nicht
      link: co.link, role: co.role === 'guest' ? 'guest' : 'host', partner: { name: String(co.partner?.name || 'Partner').slice(0, 24), avatar: co.partner?.avatar ?? null },
      ready: false, gone: false, alone: false, out: [], endEv: null, offs: [], timer: 0, qrAt: 0, qsAt: 0, gotQs: false,
    } : null;
    el.classList.toggle('coop', !!coop);
    // Koop: Picks des Partners sind Daten von außen; unbekannte Rüther fallen raus
    let squad = (fighters?.length ? fighters : team || []).map((f, i) => {
      const def = f && (RUETHER_BY_ID[f.id] || QUEST_UNITS[f.id]); // v13: Moshe (QUEST_UNITS) spielt mit
      if (!f || !(f.maxBtc || def)) return null;
      const x = f.maxBtc ? f : makeFighter(def, f), lo = loadouts?.[i] ?? f.loadout;
      return lo ? { ...x, loadout: lo } : x; // v10: createQuest liest team[i].loadout
    }).filter(Boolean);
    if (m?.solo) { const own = squad.filter(f => f.id === m.solo).sort((a, b) => b.maxBtc - a.maxBtc); if (own.length) squad = own; } // sein stärkstes Exemplar
    st = createQuest({ mission: m, setup, variant, team: squad, rng, maxUnits: coop ? COOP.MAX_UNITS : maxUnitsOf(m), speedMult, locked }); // Jahr 2027: mission.units (bis 5), gesperrte Fähigkeiten
    abs = st.units.map(u => abilitiesFor(u, st));
    el.classList.toggle('five', st.units.length > 4);
    el.classList.toggle('four', st.units.length === 4); // vier Rüther (Abschiedsessen, Muttertag): schmalere Porträts, sonst ragt die dritte Fähigkeit bei 375 px aus dem Bild // Jahr 2027: fünf Rüther, schmalere Porträts (css/jahr.css)
    th = THEMES[st.theme] || THEMES.neuschwabenland;
    el.dataset.theme = st.theme;
    const M = st.mission, oa = M.objective.art || (st.objective.thing && st.things[st.objective.thing]?.art) || Object.values(st.legend).find(D => D.goal)?.art; // v18
    goalIco.src = st.objective.type === 'steal' ? lootArt() : oa ? `art/${oa}.png` : GOAL_ART[st.objective.type] || GOAL_ART.steal;
    setText(extractBtn, M.exitLabel || (M.nofight ? 'Fertig' : 'Abheben'));
    extractBtn.classList.toggle('hidden', M.finish === 'goal');
    soapBtn.classList.toggle('hidden', !M.soap);
    alarmBox.classList.toggle('hidden', !!M.nofight); // niemand schlägt Alarm
    el.classList.toggle('q-event', !!M.nofight);
    setText(goalLabel, st.objective.label); goalLabel.classList.toggle('zwei', !!st.mission.regie?.zweizeilig); spurBtn.classList.toggle('hidden', !st.mission.regie?.zweizeilig); spurBtn.classList.toggle('on', spurAn()); // schritte.js: Schritt und Ort brauchen zwei Zeilen
    const types = [...new Set([...st.enemies.map(e => e.type), st.mission.reinforce])].map(t => ENEMY_TYPES[t]).filter(Boolean);
    catcher = M.nofight && !M.fines ? {} : { kieser: types.some(T => T.catches === 'kieser'), video: types.some(T => T.catches === 'video'), fine: Math.max(0, ...types.map(T => T.fine || 0)) };
    timeEl.classList.toggle('calm', st.timeLimit == null);
    noteEl.classList.toggle('warn', !!catcher.fine);
    mapBtn.classList.toggle('hidden', st.w <= MINI_W);
    doorBtn.classList.toggle('hidden', !/^ibiza/.test(st.mission.id || '')); doorBtn.classList.toggle('on', doorEd.active); doorEd.refresh();
    wxOut = st.mission.theme === 'ibiza' && !!st.mission.bake; wxFrei = M.welt ? !!M.welt.frei : wxOut || !!M.frei; bDoor = null; wxBtn.classList.toggle('hidden', !/^ibiza/.test(st.mission.id || '')); wxSync(); wxLoud = -1;
    if (st.flut && !M.flut.feld) setField(flutFeld(st, TILE)); // ibiza:missionen: Höhen der Innenkarte wie in der Engine
    else if (M.flutWelt) setField(flutFeld(st, TILE, hoehen(st, M.flutWelt.hoehe)));
    else if (M.welt) setField(null); // Zusatzkarte: keine Flutkarte, es regnet ohne Überschwemmung
    else if (wxOut) loadField(`${st.mission.bake.dir}/flood.png`, st.w * TILE).catch(() => {}); // v26: Flutkarte; fehlt sie, regnet es ohne Überschwemmung
    hasWater = st.tiles.includes('W'); glitzer = null; miniBase = null;
    buildTeam();
    const me = st.units.find(u => isMine(u.i)) || st.units[0]; // Koop: der erste eigene Rüther
    sel = [me.i]; powersKey = ''; follow = true; vorZoom = 0; zoom = M.zoom || 1.25; progAt = -1e9;
    cam = { x: me.x * TILE, y: me.y * TILE };
    resize();
    if (M.bake) zoom = M.zoomGenau ?? Math.max(1, Math.round(M.zoom * dpr)) / dpr; // ibiza:missionen: zoomGenau = Startausschnitt ohne Rundung
    // v22: ganze Gerätepixel je Bildpixel
    if (M.nofight && !M.bake && fitZoom() * TILE >= 14) zoom = Math.min(1.25, fitZoom()); // v18: Türchen starten mit der ganzen Karte im Bild, wenn die Kacheln nicht kleiner als 14 px werden
    // Cutscene-Kulissen laden nebenbei (groß, erst später gebraucht)
    for (const src of [...(catcher.kieser ? ['art/bg-kieser.png', 'art/boss-bernd.png'] : []), ...(catcher.video ? ['art/bg-video.png'] : []), ...(catcher.fine ? ['art/bg-ranger.png'] : [])]) loadImg(src);
    if (catcher.video) warmVideo(videoSrc(pickVideo(st.setup.seed, 1))); // v13 §3: erstes Video der Reihenfolge in den Laufzeit-Cache
    const extra = [...Object.values(st.legend).map(D => D.art), ...Object.values(st.things).map(D => D.art), M.padArt, M.fire?.art /* Bild der brennenden Ziele vorladen */, M.soap ? 'q-soap' : null, ...(M.regie?.bilder || []) /* ibiza:missionen */, Object.values(st.legend).some(D => D.kind === 'search' && !D.art) ? 'q-kiste' : null].filter(Boolean).map(a => `art/${a}.png`);
    const foes = [...st.enemies.map(e => ENEMY_TYPES[e.type].face).filter(Boolean).map(face), // echte Gesichter der Rüther-Hindernisse
      ...st.enemies.map(e => ENEMY_TYPES[e.type].sprite).filter(Boolean).map(a => `art/${a}.png`), ...(M.vehicle?.art ? [`art/${M.vehicle.art}.png`] : [])]; // Jahr 2027: Figuren der Monate, Fahrzeug
    await Promise.all([...ART, ...extra, ...foes, ...(M.regie?.gesichter || []).map(face) /* ibiza:missionen */, ...st.units.map(u => face(u.id))].map(loadImg));
    if (run !== seq) return; // inzwischen gestoppt oder neu gestartet
    leute?.vergiss(); leute = null; schirme?.vergiss(); schirme = null;
    for (const k of karten) k.weg();
    cv2.classList.toggle('hidden', !st.mission.bake); $('.q-bild').style.background = th.bg;
    mapCv = paintMap(st, th);
    if (imResort(M) && kartenId(M.bake)) { // v32: Statisten; laden sie nicht, bleibt die Karte leer, aber spielbar
      const D = await ladeLeute().catch(() => null), tueren = [];
      if (run !== seq) return;
      for (const o of st.objs) if (st.legend[o.ch]?.enter) tueren.push([o.x, o.y]);
      if (kartenId(M.bake) === 'out') { const X = await import('../ibiza/bild/schirme.js').catch(() => null); if (run !== seq) return; schirme = X; }
      if (D) leute = createLeute(kartenId(M.bake), D, Array.from({ length: st.h }, (_, y) => Array.from({ length: st.w }, (_, x) => st.tiles[y * st.w + x])), tueren);
    }
    gasPat = dither(g, 'rgba(91,181,90,.95)', 'rgba(155,227,107,.6)');
    deoPat = dither(g, 'rgba(242,155,200,.95)', 'rgba(255,214,235,.8)');
    doorH = st.doors.map(d => doorHoriz(st, d));
    const xs = st.pads.map(p => p.x), ys = st.pads.map(p => p.y);
    pad = st.pads.length ? { x: (Math.min(...xs) + Math.max(...xs) + 1) / 2, y: (Math.min(...ys) + Math.max(...ys) + 1) / 2, y0: Math.min(...ys), y1: Math.max(...ys) + 1 } : null;
    wxFrame(true); // Wetter und Pegel dieser Karte: Die Regel der Statisten rechnete sonst mit dem Wasser der vorigen
    welt = world?.betritt(st, weltApi) || null; // ibiza:welt
    if (!welt) for (const s of ['.q-licht', '.q-himmel']) $(s).classList.add('hidden'); // die Nacht bleibt auf der Insel
    if (welt) { sel = welt.wer?.() || st.units.map(u => u.i); const u = welt.blick?.() || st.units[sel[0]]; cam = { x: u.x * TILE, y: u.y * TILE }; /* die Welt hat die Gruppe vielleicht versetzt (Bett, Boot) oder schaut gleich woandershin (Fahrt über einen Kartenwechsel): Dort wird geladen und gezeigt */ resize(); } // ibiza:welt  im Urlaub geht die Gruppe zusammen. Die Welt blendet Kopf- und Fußleiste aus: Geschah das im selben Bild, merkte der ResizeObserver nichts, und das Bild war gestaucht
    if (mapCv.baked) { // v23: gröbste Stufe und der Startausschnitt sind da, bevor die Karte erscheint (höchstens 5 s warten, danach füllt es nach)
      const w0 = vw / zoom + 2 * TILE, h0 = vh / zoom + 2 * TILE;
      const bis = performance.now() + 5000;
      setzeNass(!!(wx && wxNass && wx.level > 0 && M.bake.obj)); // bei Hochwasser gehört die Ebene obj zum ersten Bild
      do { zeigeKarten(cam.x - w0 / 2, cam.y - h0 / 2, w0, h0); await new Promise(r => setTimeout(r, 40)); } while (run === seq && performance.now() < bis && karten.some(k => k.stand().warten));
      if (run !== seq) return;
    }
    if (leute) { // die Bilder des Startausschnitts entstehen vor dem ersten Bild, schon nach der Regel der Welt: Ohne sie saßen erst alle da und liefen dann zur Tür hinaus
      const a = vw / 2 / zoom / TILE + 2, b = vh / 2 / zoom / TILE + 2, vor = document.createElement('canvas'); vor.width = vor.height = 1;
      leute.male(vor.getContext('2d'), { x0: cam.x / TILE - a, y0: cam.y / TILE - b, x1: cam.x / TILE + a, y1: cam.y / TILE + b }, dpr * zoom, rt, welt?.gaeste?.() || leuteRegel());
    }
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onHide);
    tippStart(tipps); // ibiza:missionen
    running = true; paused = true; lastTs = 0;
    raf = requestAnimationFrame(frame);
    if (intro) showIntro(coop ? false : tutorial ?? !tutSeen()); // Koop: nie Tutorial
    else setPaused(false); // v21: Wechsel zwischen Ibiza-Karten ohne Briefing
    if (coop) linkUp(); // erst jetzt: vorher fehlen Karte und Bilder für Schnappschüsse und Events
  }

  function stop() {
    seq++;
    running = false;
    leute?.vergiss(); leute = null; schirme?.vergiss(); schirme = null;
    welt?.verlaesst(); welt = null; // ibiza:welt
    for (const k of karten) k.weg();
    sfx.rain(0); wxLoud = -1; // v26: Regenrauschen aus
    cancelAnimationFrame(raf); raf = 0;
    for (const id of timers) clearTimeout(id);
    timers.clear();
    window.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', onHide);
    fx = freshFx(); labels = []; fxLayer.innerHTML = '';
    prev = new WeakMap(); flash = new WeakMap(); popAt = new WeakMap(); doorAt.clear(); effAt.clear(); scolder.clear(); chatAt.clear(); ptrs.clear(); gesture = null;
    acc = 0; overClock = 0; gt = 0; paused = false; ending = null; ended = false; inspect = null; lastTap = {}; reached = false; warned = false; quitAsk = false;
    tut = -1; endAim(); closeMenu();
    mini = null; caught = null; valveAt.clear(); seenE.clear(); closeCut();
    tippAn = null; tippKenn = null;
    for (const n of [tippEl, regelnEl, tutEl, cardEl, stampEl, msgEl, pausedEl, miniEl, rivalEl]) n.classList.add('hidden');
    edge.className = 'q-edge';
    if (coop) { for (const off of coop.offs) off(); clearInterval(coop.timer); coop = null; }
  }

  // debug(): Zustand und Kachel → Bildschirmpunkt (CSS-px im Canvas) für Tests und das Debug-Panel
  // ff(ms): vorspulen mit denselben Schritten wie die Schleife (Browser-Prüfung: Wartezeiten und Durchhalte-Missionen)
  const ff = ms => { const alle = []; for (let t = 0; t < ms && st && !st.over && !remote(); t += STEP) { snap(); const ev = tick(st, STEP); alle.push(...ev); feed(ev); } return alle; };
  const debug = () => ({ st, paused, sel, aim, menuFor, cut: cut && cutEl.className, mini: !!mini, send, ff, fx, ending, tile: (x, y) => toScreen(x * TILE, y * TILE),
    coop: coop && { role: coop.role, ready: coop.ready, gone: coop.gone, alone: coop.alone } });
  return { start, stop, send, setRival, debug };
}
