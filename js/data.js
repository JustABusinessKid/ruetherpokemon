// Reine Daten. Lebensenergie heißt BTC, Währung heißt Sats. Zeiten in Millisekunden.
export const CONST = {
  SPAWN_INTERVAL: 60_000,
  SPAWN_LIFETIME: 600_000,
  SPAWN_MIN: 2,
  SPAWN_MAX: 4,
  SPAWN_RING: [30, 250],
  LOCAL_ZONE: 500,
  LOCAL_SPAWN_RING: [30, 150],
  SPAWN_FORGET: 1000,
  SPAWN_WALK: 50,          // so viele Meter gelaufen → Spawns auffüllen
  CATCH_RANGE: 120,       // v6: großzügig, viele Spawns liegen auf Privatgrund
  ARENA_RANGE: 150,
  BREAKOUTS: 3,            // Ausbrüche, bis der Rüther abhaut
  MAX_CATCH_CHANCE: 0.95,
  MIN_CATCH_CHANCE: 0.05,
  SUPERCOIN_BONUS: 0.5,   // v9: Super-Münze +50 % Fangchance
  TEAM_SIZE: 3,
  // Lockmodul
  LURE_MS: 300_000,
  LURE_SPAWN_MIN: 4,       // v8-Wellen (ersetzt durch LURE_WAVE)
  LURE_SPAWN_MAX: 8,
  LURE_INTERVAL: 60_000,   // v9: jede Minute eine Welle
  LURE_WAVE: 3,            // v9: 3 neue Rüther pro Welle, zusätzlich zu den vorhandenen, normale Seltenheiten
  LURE_MAX: 15,            // v9: höchstens so viele Spawns gleichzeitig um dich
  // Power-Ups
  LEVEL_MAX: 20,
  LEVEL_STEP: 0.04,        // +4 % Stats pro Level über 1
  LEVEL_COST: 50,          // × aktuelles Level
  DEX_BONUS: 100,
  // Arenen
  ARENA_LEVELS: 5,
  ARENA_SCALE: 0.25,       // +25 % Boss-Stats pro Level über 1
  ARENA_WIN_BASE: 150,     // × Arena-Level
  RAGE_AT: 0.5,
  RAGE_FAST_EVERY: 1800,
  RAGE_CHARGED_EVERY: 7000,
  // Kampf (Echtzeit)
  BATTLE_DURATION: 90_000,
  FAST_DAMAGE: 3,
  FAST_ENERGY: 10,
  FAST_COOLDOWN: 250,
  MAX_ENERGY: 100,
  DODGE_FACTOR: 0.25,      // normal ausgewichen: 25 % Schaden, ohne Gift/Betäubung (auch im Duell, js/duel.js)
  // Abwehr im Boss-Kampf (js/battle.js): Ausweichen zählt während der ganzen Warnung; ein Wisch bis DODGE_BUFFER davor wird
  // gemerkt und zählt beim Start der Warnung. In den letzten DODGE_PERFECT ms vor dem Einschlag „Perfekt!": kein Schaden und
  // PERFECT_ENERGY Mining. Ein Fehlversuch sperrt DODGE_LOCK ms ab dem Wisch (in Folge 2×, 3×), jeder Wisch in der Sperre verlängert
  // sie (Dauerwischen hilft nicht); bis DODGE_LATE nach einem Einschlag heißt er „Zu spät!". Zwischen Einschlag und nächster Warnung
  // mindestens ATTACK_GAP (vorher ging die Lade-Warnung 17 ms nach dem schnellen Treffer los).
  DODGE_BUFFER: 250,
  DODGE_PERFECT: 300,
  DODGE_LOCK: 600,
  DODGE_LATE: 600,
  ATTACK_GAP: 700,
  PERFECT_ENERGY: 15,
  WEAKEN_FACTOR: 0.75,
  SUMMON_INTERVAL: 1000,
  CHARGED_EVERY: 10_000,
  STUN_GRACE: 500,
  COMBO_WINDOW: 800,
  INTRO_MS: 2600,
  // v4: XP, Quests, Stops, Events, Online
  XP_CATCH: { normal: 20, selten: 50, episch: 120, legendaer: 300 },
  XP_ARENA: 100,           // × Arena-Level
  XP_STOP: 10,
  XP_FUSION: 60,
  LEVEL_XP_STEP: 150,      // Level n → n+1 braucht 150 × n XP
  LEVELUP_SATS: 100,       // × neues Level
  ACHIEVEMENT_SATS: 50,
  STREAK_BASE: 50,
  STREAK_STEP: 25,
  STREAK_MAX: 200,
  STARTER_SATS: 100,
  STARTER_SUPERCOINS: 1,
  FUSION_COUNT: 3,
  STOP_RADIUS: 600,
  STOP_RANGE: 80,
  STOP_COOLDOWN: 300_000,
  STOP_MAX: 25,
  STOP_CACHE_MS: 600_000,
  STOP_CACHE_CELL: 300,
  STOP_SUPERCOIN_CHANCE: 0.25,
  HOUR_START: 18,
  HOUR_END: 19,
  HOUR_SATS_MULT: 1.5,
  FEATURED_WEIGHT: 3,
  SYNC_DEBOUNCE: 3000,
  STATE_POLL: 60_000,
  API_TIMEOUT: 6000,
  SPLASH_MS: 600,
  // v6: Wildkampf, Duplikate
  WILD_DURATION: 60_000,
  WILD_HP_MULT: 1.6,       // wilde Rüther halten etwas mehr aus als im eigenen Team
  WILD_FAST_DAMAGE: 6,     // × Hashrate des wilden Rüthers
  WILD_FAST_EVERY: 2600,
  WILD_CHARGED_MULT: 0.7,  // Spezialschaden des wilden Rüthers × Hashrate × 0,7
  WILD_WIN_SATS: { normal: 30, selten: 80, episch: 200, legendaer: 500 },
  XP_WILD_WIN: 80,
  WIN_LEVEL_UP: 1,         // Sieg: beteiligte Rüther steigen um 1 Level (max LEVEL_MAX)
  FEED_LEVELS: 2,          // Füttern: ein Duplikat desselben Rüthers gibt +2 Level
  SELL_MULT: 2,            // Verkaufen: 2 × Fang-Sats der Seltenheit
  CINEMATIC_MS: 1500,      // Standard-Freeze einer Spezial-Sequenz
  // v7/v8: Haunebu-Reichsflugscheibe
  HAUNEBU_BEAM_COST: 0,    // v8: Flüge sind im Nutzungsfenster frei, die Kosten stecken in der Beschwörung
  HAUNEBU_BEAM_MS: 600_000, // v7-Wert, v8 nutzt HAUNEBU_USE_MS
  HAUNEBU_USE_MS: 600_000, // v8: nach jedem Sieg über Hitler 10 Minuten nutzbar, danach neu beschwören
  HAUNEBU_SUMMON_BASE: 5000, // v8: erste Beschwörung
  HAUNEBU_SUMMON_STEP: 1000, // jede weitere Beschwörung +1000
  HAUNEBU_SUMMON_MAX: 8000,  // gedeckelt bei 8000
  HAUNEBU_WIN_SATS: 500,   // Sieg gegen Hitler: 10 Minuten Flugscheibe + 500 Sats
  XP_HAUNEBU: 500,
  // Lockmodul: neue Rüther der Welle landen direkt in Fangreichweite
  LURE_RING: [12, 90],
  // v9: Haunebu verlängern, solange sie dir gehört (ohne Hitler-Kampf)
  HAUNEBU_EXTEND_COST: 5000,
  HAUNEBU_EXTEND_MS: 600_000,
  // v10: Quest-Fähigkeiten (gehören dem Rüther an sich): Pool-Fähigkeit kaufen = Stufe 1, Upgrades auf Stufe 2/3 (auch feste)
  ABILITY_BUY: 1000,
  ABILITY_UP: { 2: 2000, 3: 3000 },
  // v8: Quests (Kommando-Modus)
  QUEST_XP: 400,
  // v12: Moshes Anzeige (js/ad.js): Fenster 10 min, einmal 5 min „verlängert", dann 2–3 h Pause (lokale Uhr).
  // AD_RENDITE: Sieg über Moshe zahlt die im Kampf verlorenen Sats plus 10 % zurück (app.js)
  AD_MS: 600_000,
  AD_EXTEND_MS: 300_000,
  AD_GAP_MIN: 7_200_000,
  AD_GAP_MAX: 10_800_000,
  AD_RENDITE: 0.1,
};

export const API_BASE = null; // Higgsfield-Backend abgeschaltet (2026-10-10)
// v8: Online-Welt über GitHub: Live-Nachrichten über ntfy.sh (signiert), dauerhafter Stand im Branch online-data (GitHub Action)
export const ONLINE = {
  topic: 'ruether-go-8b419c181681af1d',
  // v27: ntfy.sh lehnt seit dem 16.12.2026 jedes Senden von fremden Webseiten ab (403 „blocked“ auf den Kopf Sec-Fetch-Site: cross-site,
  // den jeder Browser schickt; ohne CORS-Kopf, darum meldete das Spiel nur „kein Netz“). Deshalb ein öffentlicher ntfy-Server, der Senden
  // aus dem Browser zulässt (gleiches Protokoll, 12 h Aufbewahrung). Fällt er aus: Adresse hier tauschen, die Action liest dieselbe.
  bus: 'https://ntfy.envs.net',
  snapshotUrl: 'https://raw.githubusercontent.com/JustABusinessKid/ruetherpokemon/online-data/state.json',
};
export const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
// Ausweich-Server, der Reihe nach; die öffentlichen Instanzen sind oft überlastet (504)
export const OVERPASS_URLS = [OVERPASS_URL, 'https://z.overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
export const OVERPASS_AMENITIES = ['pub', 'bar', 'biergarten', 'cafe', 'fast_food'];
export const OVERPASS_SHOPS = ['convenience', 'kiosk', 'supermarket', 'alcohol', 'beverages'];
export const STOP_REWARDS = [
  { sats: 20, w: 40 },
  { sats: 30, w: 30 },
  { sats: 40, w: 20 },
  { sats: 60, w: 10 },
];

// kind = Ereignis, das den Fortschritt erhöht (trackQuest(save, kind, n))
export const QUESTS = [
  { id: 'catch3', text: 'Fange 3 Rüthers', kind: 'catch', goal: 3, sats: 150, xp: 60 },
  { id: 'catchRare', text: 'Fange einen Seltenen oder besser', kind: 'catchRare', goal: 1, sats: 200, xp: 80 },
  { id: 'arenaWin', text: 'Gewinne einen Arenakampf', kind: 'arenaWin', goal: 1, sats: 250, xp: 100 },
  { id: 'stops3', text: 'Drehe 3 Dosenbier-Stops', kind: 'stop', goal: 3, sats: 150, xp: 60 },
  { id: 'combo8', text: 'Erreiche Combo ×8', kind: 'combo8', goal: 1, sats: 200, xp: 80 },
  { id: 'specials3', text: 'Setze 3 Spezial-Attacken ein', kind: 'special', goal: 3, sats: 150, xp: 60 },
  { id: 'dodge3', text: 'Weiche 3 Boss-Angriffen aus', kind: 'dodge', goal: 3, sats: 150, xp: 60 },
  { id: 'powerup1', text: 'Mache ein Power-Up', kind: 'powerup', goal: 1, sats: 100, xp: 50 },
  { id: 'superHit', text: 'Triff mit „Super!“-Ring', kind: 'superHit', goal: 1, sats: 150, xp: 60 },
  { id: 'fusion1', text: 'Mache eine Fusion', kind: 'fusion', goal: 1, sats: 300, xp: 150 },
];

export const ACHIEVEMENTS = [
  { id: 'first_catch', name: 'Erster Fang', desc: 'Fange deinen ersten Rüther', icon: '🎯' },
  { id: 'all_five', name: 'Familienalbum', desc: 'Fange alle fünf Rüthers', icon: '👨‍👩‍👧‍👦' },
  { id: 'rare1', name: 'Glücksgriff', desc: 'Fange einen Seltenen', icon: '🔵' },
  { id: 'epic1', name: 'Episch!', desc: 'Fange einen Epischen', icon: '🟣' },
  { id: 'legend1', name: 'Legende', desc: 'Fange einen Legendären', icon: '🟡' },
  { id: 'catch10', name: 'Sammler', desc: '10 Fänge', icon: '🧺' },
  { id: 'catch50', name: 'Großwildjäger', desc: '50 Fänge', icon: '🏹' },
  { id: 'dex10', name: 'Halber Dex', desc: '10 Dex-Einträge', icon: '📗' },
  { id: 'dex20', name: 'Kompletter Dex', desc: 'Alle 20 Dex-Einträge', icon: '📕' },
  { id: 'arena1', name: 'Eroberer', desc: 'Gewinne einen Arenakampf', icon: '⚔️' },
  { id: 'master1', name: 'Arenameister', desc: 'Meistere eine Arena', icon: '🏆' },
  { id: 'master3', name: 'Herrscher', desc: 'Meistere alle Arenen', icon: '👑' },
  { id: 'combo10', name: 'Combo-König', desc: 'Erreiche Combo ×10', icon: '💥' },
  { id: 'level10', name: 'Aufgeleveled', desc: 'Ein Rüther auf Level 10', icon: '⬆️' },
  { id: 'stops10', name: 'Stammgast', desc: 'Drehe 10 Dosenbier-Stops', icon: '🍺' },
  { id: 'trainer5', name: 'Trainer Lv. 5', desc: 'Erreiche Trainer-Level 5', icon: '⭐' },
  { id: 'trainer10', name: 'Trainer Lv. 10', desc: 'Erreiche Trainer-Level 10', icon: '🌟' },
  { id: 'fusion1', name: 'Alchemist', desc: 'Mache deine erste Fusion', icon: '⚗️' },
  { id: 'keller', name: 'Kellerkind', desc: 'Besiege die Bitcoin-Heizung im Keller', icon: '🔥' },
  { id: 'haunebu', name: 'Reichsflugscheibe', desc: 'Besiege Adolf Hitler und erbeute die Haunebu', icon: '🛸' },
  { id: 'tachionen', name: 'Schneller als das Licht', desc: 'Besiege den Tachionenbitcoin in Neuschwabenland', icon: '⚡' },
  { id: 'quest1', name: 'Kommando', desc: 'Schließe deine erste Haunebu-Quest ab', icon: '🎯' },
  { id: 'quest_all', name: 'Kommando-Legende', desc: 'Schließe jede Haunebu-Quest einmal ab', icon: '🏆' },
  { id: 'kieser3', name: 'Stammkunde bei Kieser', desc: 'Lass dich dreimal von Stefan zum Kieser-Training schleppen', icon: '⚡' },
  { id: 'bruch_clean', name: 'Spurlos', desc: 'Feuer im Bruch, ohne dass ein Ranger Alarm schlägt', icon: '🔥' },
  // v12 §6: Moshe Hillel. Icons direkt aus dem Kit (ui.js KIT)
  { id: 'reingefallen', name: 'Reingefallen', desc: 'Kaufe den Investment-Code im Shop', icon: 'bag' },
  { id: 'nichtreingefallen', name: 'Nicht reingefallen', desc: 'Besiege Moshe Hillel', icon: 'trophy' },
  { id: 'rabino', name: 'Rabino Empire gestürzt', desc: 'Meistere Moshes Anzeige: Besiege ihn auf Level 5', icon: 'trophy' },
  // v13 §6: Moshe spielbar (progress.js mosheUnlocked)
  { id: 'moshe_spielbar', name: 'Mitarbeiter des Monats', desc: 'Räume Rabino Empire HQ dreimal aus, dann arbeitet Moshe für dich.', icon: 'star' },
  // v19 §5.9: Erfolge des Weihnachts- und Neujahrsevents; die Bedingungen stehen in js/silvester.js (checkEventAchievements)
  { id: 'advent24', name: 'Kalender voll', desc: 'Schaffe alle 24 Türen im Adventskalender', icon: 'star' },
  { id: 'event4', name: 'Festtagsprogramm', desc: 'Schaffe alle vier Event-Missionen über die Feiertage', icon: 'trophy' },
  { id: 'steuerfach', name: 'Steuerfach-Absolvent (ehrenhalber)', desc: 'Meistere Stefans Kieser-Studio auf Level 5', icon: 'trophy' },
  { id: 'mitternacht', name: 'Reingerutscht', desc: 'Sei an Silvester um Mitternacht dabei', icon: 'lightning' },
];

export const RARITIES = [
  { id: 'normal', name: 'Normal', weight: 70, mult: 1.0, catchPenalty: 0, sats: 10, color: '#9aa0a6' },
  { id: 'selten', name: 'Selten', weight: 20, mult: 1.15, catchPenalty: 0.1, sats: 30, color: '#2a7fff' },
  { id: 'episch', name: 'Episch', weight: 8, mult: 1.35, catchPenalty: 0.2, sats: 80, color: '#b36bff' },
  { id: 'legendaer', name: 'Legendär', weight: 2, mult: 1.6, catchPenalty: 0.3, sats: 200, color: '#f7c948' },
];
export const RARITY_BY_ID = Object.fromEntries(RARITIES.map(r => [r.id, r]));

export const SHOP = [
  { id: 'lockmodul', name: 'Lockmodul', icon: '🧲', cost: 1000, desc: '5 Minuten lang jede Minute 3 neue Rüthers direkt bei dir, alle in Fangreichweite. Die alten bleiben.' },
  { id: 'supercoin', name: 'Super-Münze', icon: '🪙', cost: 500, desc: 'Ein Wurf mit +50 % Fangchance. Wird beim Treffer verbraucht.' },
  // Kauf startet sofort den Kampf gegen Hitler (kein Inventar). Sieg = 10 Minuten Haunebu (save.haunebuUntil), Preis steigt je Beschwörung.
  { id: 'haunebu', name: 'Haunebu-Reichsflugscheibe', icon: '🛸', cost: 5000, desc: 'Beschwört die Flugscheibe. Adolf Hitler steigt aus und will sie behalten. Besieg ihn, dann gehört sie dir 10 Minuten: freie Flüge zu jeder Arena, nach Neuschwabenland und zu Quests. Gehört sie dir schon, verlängerst du für 5000 Sats um 10 Minuten. Jede Beschwörung kostet 1000 Sats mehr (höchstens 8000).' },
  // v12 §3: Abzock-Buch, einmalig (save.items.investmentcode = 1). was = Streichpreis, sell = Rückkauf „gebraucht, ohne Lesespuren";
  // der Countdown „Angebot endet in" ist rein optisch (screens.js). Das Buch schaltet die Quest „Rabino Empire HQ" frei (needsItem).
  { id: 'investmentcode', name: 'Der Investment-Code', icon: 'quest', cost: 4999, was: 8333, sell: 10, desc: 'Die finanzielle Wahrheit, die Immobilien in Reichtum verwandelt. 100 Seiten inklusive. 2 Geschenke.' },
];

export const ARENAS = [
  { id: 'worringen', name: 'Rütherschanze Worringen', address: 'Langeler Weg 23, 50769 Köln', lat: 51.0631420, lon: 6.8722528, boss: 'satoshi' },
  { id: 'huettenberg', name: 'Hüttenbergstraße', address: 'Hüttenbergstraße 55, 58091 Hagen', lat: 51.3440710, lon: 7.4877959, boss: 'schanze' },
  { id: 'pcsale', name: 'PC Sale', address: 'Augustastraße 1, 58089 Hagen', lat: 51.3589214, lon: 7.4631893, boss: 'ps3' },
  // v7: Keller unter der Rütherschanze, 25 m südlich / 15 m östlich versetzt, damit die Marker nicht übereinander liegen
  { id: 'keller', name: 'Keller der Rütherschanze', address: 'Langeler Weg 23, 50769 Köln (Keller)', lat: 51.0629174, lon: 6.8724671, boss: 'heizung' },
  // v8: nur per Haunebu erreichbar (liegt in der Antarktis)
  { id: 'neuschwabenland', name: 'Geheime Festung Neuschwabenland', address: 'Neuschwabenland, Antarktis', lat: -72.0, lon: 5.0, boss: 'tachionen', haunebuOnly: true },
  // v21: Stefans Kieser-Studio. extra = zählt nicht für „alle Arenen" (CORE_ARENAS: Haunebu-Quests, Sieg-Screen, Herrscher), damit
  // niemandem durch die neue Arena etwas wieder zugeht. levels = Name und Gewicht je Arena-Level (Intro, Arena-Screen)
  { id: 'kieser', name: 'Kieser Training Lindenthal', address: 'Im Toennesfeld 48, 50859 Köln', lat: 50.9598648, lon: 6.8403601, boss: 'stefan', extra: true, bg: 'kieser-arena',
    levels: [['Erster Versuch', 60], ['Zweiter Versuch', 80], ['Nicht erschienen', 100], ['Radikalisiert', 120], ['Klassenkampf', 140]] },
];
export const CORE_ARENAS = ARENAS.filter(a => !a.extra);
// v21: „Lv. 3 · Nicht erschienen · 100 kg" (Kieser), sonst „Lv. 3"
// Jahr 2027: levels auch als bloße Namen ('Abschlag') oder [Name] ohne Gewicht; levelUnit ersetzt „kg“
export const levelLabel = (a, level) => { const l = a?.levels?.[level - 1], n = Array.isArray(l) ? l[0] : l, w = Array.isArray(l) ? l[1] : null; return `Lv. ${level}${n ? ` · ${n}${w != null ? ` · ${w} ${a.levelUnit || 'kg'}` : ''}` : ''}`; };
// Bild eines Bosses: art/boss-<id>.png, Monats-Bosse bringen ihren Pfad mit (BOSSES[id].art)
export const bossArt = id => BOSSES[id]?.art || `art/boss-${id}.png`;

// spawn: 'anywhere' oder die id der Arena, um die der Rüther auftaucht.
// attacks = Spezial-Attacken: cost = Energie, fx = Animation (siehe battle-ui.js)
export const RUETHERS = [
  {
    id: 'christian', name: 'Christian', title: 'Herr der Netzwerke', btc: 100, catchChance: 0.5, spawn: 'anywhere',
    desc: 'Handelt mit Bitcoin, bei ihm steigt der Kurs immer um 70 %. Ex-Vice-President der Deutschen Bank.',
    attacks: [
      { name: 'Plus 70 Prozent', cost: 100, damage: 40, fx: 'chart-up', prop: 'chart-up' },
      { name: 'Vice-President-Handschlag', cost: 50, damage: 10, weaken: 8000, fx: 'handshake', prop: 'handshake' },
      { name: 'Werfen mit Dosenbier', cost: 50, damage: 20, fx: 'can', prop: 'beer-can' },
    ],
  },
  {
    id: 'hildegard', name: 'Hildegard', title: 'Herrscherin der Schanze', btc: 120, catchChance: 0.35, spawn: 'huettenberg',
    desc: 'Herrscht über die Rütherschanze. Ruft die Familie zu Hilfe.',
    attacks: [
      { name: 'Familientreffen', cost: 100, damage: 0, once: true, summonMs: 10_000, summon: [{ id: 'christian', name: 'Christian', damage: 4 }, { id: 'micha', name: 'Onkel Micha', damage: 4 }], fx: 'family', prop: 'family' },
      { name: 'Handtaschen-Hieb', cost: 50, damage: 20, fx: 'handbag', prop: 'handbag' },
    ],
  },
  {
    id: 'micha', name: 'Onkel Micha', title: 'Herrscher des PC Sale', btc: 100, catchChance: 0.35, spawn: 'pcsale',
    desc: 'Hat eine PS3 und baut sie zur Hardware-Wallet um.',
    attacks: [
      { name: 'Hardware-Wallet-Umbau', cost: 100, damage: 30, drain: true, fx: 'wallet', prop: 'wallet' },
      { name: 'Controllerwurf', cost: 50, damage: 25, fx: 'controller', prop: 'controller' },
    ],
  },
  {
    id: 'viktor', name: 'Viktor', title: 'Möchtegern-Herrscher der Börse', btc: 90, catchChance: 0.5, spawn: 'anywhere',
    desc: 'Stinkt stark. Hat vor der Börse in New York gestanden.',
    attacks: [
      { name: 'Giftgas', cost: 100, damage: 10, poison: { perSec: 5, ms: 8000 }, fx: 'gas', prop: 'gas' },
      { name: 'Ungeschlagene Argumentationslogik', cost: 50, damage: 10, stun: 3000, flavour: 'Deutsche Bank ist kein Geringverdiener.', fx: 'speech', prop: 'speech' },
    ],
  },
  {
    id: 'ramona', name: 'Ramona Rüther', title: 'Herrscherin der Arbeitslosigkeit', btc: 90, catchChance: 0.35, spawn: 'worringen',
    desc: 'Frau von Christian. Hat seit sieben Jahren offene M&Ms.',
    attacks: [
      { name: 'Abgelaufene M&Ms', cost: 100, damage: 15, poison: { perSec: 4, ms: 8000 }, fx: 'mms', prop: 'mms' },
      { name: 'Unlimited Credits', cost: 50, damage: 0, heal: 40, fx: 'bags', prop: 'bags' },
    ],
  },
];

// fast: schneller Angriff (every = Abstand, warn = Warnzeit). charged: Lade-Attacken, abwechselnd.
// Warnzeit schnell 800 ms (Tachionen 700, Wildkampf 800, vorher überall 600): Reaktion 350–550 ms + Wisch bis zur Schwelle +
// Geräte-Latenz passen sicher hinein; mit 600 ms klappte Ausweichen bei normaler Reaktion nur in rund 25–70 % (test/dodge.test.mjs).
export const BOSSES = {
  ps3: {
    id: 'ps3', name: 'Playstation 3', btc: 260,
    fast: { name: 'Blu-ray-Wurf', damage: 12, every: 2500, warn: 800, fx: 'disc' },
    charged: [
      { name: 'Yellow Light of Death', damage: 25, warn: 1200, poison: { perSec: 3, ms: 6000 }, fx: 'yellow' },
      { name: 'Firmware-Update', damage: 0, warn: 1200, stun: 2000, fx: 'firmware' },
    ],
  },
  schanze: {
    id: 'schanze', name: 'Herr der Rütherschanze', btc: 360,
    fast: { name: 'Kurssturz', damage: 15, every: 2500, warn: 800, fx: 'crash' },
    charged: [
      { name: 'Blockchain-Kette', damage: 25, warn: 1200, poison: { perSec: 5, ms: 6000 }, fx: 'chain' },
      { name: 'Mining', damage: 0, warn: 1200, heal: 40, fx: 'mining' },
    ],
  },
  satoshi: {
    id: 'satoshi', name: 'Satoshi Nakamoto', btc: 440,
    fast: { name: 'Genesis Block', damage: 18, every: 2500, warn: 800, fx: 'block' },
    charged: [
      { name: 'Halving', damage: 45, warn: 1200, fx: 'half' },
      { name: 'Private Key verloren', damage: 0, warn: 1200, heal: 40, fx: 'key' },
    ],
  },
  // v7: Arena im Keller der Rütherschanze
  heizung: {
    id: 'heizung', name: 'Bitcoin-Heizung', btc: 500,
    fast: { name: 'Dosenbier-Aufguss', damage: 14, every: 2200, warn: 800, fx: 'heat' },
    charged: [
      { name: 'Plus 70 Grad', damage: 30, warn: 1200, poison: { perSec: 4, ms: 6000 }, fx: 'overheat' },
      { name: 'Umluft mit Viktor-Aroma', damage: 10, warn: 1200, stun: 1800, fx: 'fan' },
      { name: 'Hildegard zahlt den Strom', damage: 0, warn: 1200, heal: 50, fx: 'found' },
    ],
  },
  // v7: Shop-Beschwörung der Haunebu, keine Arena (Kampf-Modus 'haunebu')
  hitler: {
    id: 'hitler', name: 'Adolf Hitler', btc: 600,
    fast: { name: 'Krupp-Rede', damage: 16, every: 2300, warn: 800, fx: 'krupp', flavour: ['Wenn du meine Arbeit für richtig hältst …', 'Hart wie Kruppstahl!'] },
    charged: [
      { name: 'Wolfsschanzen-Beschwörung', damage: 0, warn: 1200, summon: [{ id: 'goebbels', name: 'Goebbels', damage: 3 }, { id: 'himmler', name: 'Himmler', damage: 3 }], summonMs: 10_000, fx: 'wolfsschanze' }, // Gegner-Helfer (Spec v7 §2b)
      { name: 'Flugscheiben-Strahl', damage: 20, warn: 1200, stun: 1500, fx: 'ray' },
      { name: 'Ab in den Bunker', damage: 0, warn: 1200, heal: 60, fx: 'bunker' },
    ],
  },
  // v8: Endgegner in Neuschwabenland, mit Abstand der stärkste Gegner. duration = eigene Kampfdauer.
  tachionen: {
    // Schaden v11 (Überlicht-Hash 20 → 30, Halving 120 → 140, BTC bleibt 1100): seit Ausweichen bei menschlichem Timing klappt
    // (und „Perfekt!" nichts kostet), gewannen auch schwache Teams zu oft. Wer nicht ausweicht, zahlt jetzt mehr; mit den höheren
    // Treffern halten die Balance-Ziele in test/v8.test.mjs wieder
    id: 'tachionen', name: 'Tachionenbitcoin', btc: 1100, duration: 90_000,
    fast: { name: 'Überlicht-Hash', damage: 30, every: 2000, warn: 700, fx: 'tachyon' },
    charged: [
      { name: 'Tachionen-Halving', damage: 140, warn: 1000, fx: 'thalving' },
      { name: 'Kausalitätsbruch', damage: 35, warn: 1000, stun: 2000, poison: { perSec: 10, ms: 6000 }, fx: 'causality' },
      { name: 'Zeitschleife', damage: 0, warn: 1200, heal: 250, fx: 'timeloop' },
    ],
  },
  // v21: Stefan im Kieser-Studio. haste = Bulletproof Coffee macht seine schnelle Attacke ms lang alle every ms; fake = die Schadenszahl
  // zeigt Unsinn, der Treffer ist echt; drainEnergy = nimmt so viel Mining-Energie und heilt ihn um das Genommene; strike = Spezial-
  // Knöpfe ms lang gesperrt; absent = auf diesem Arena-Level ist er die ersten ms nicht da (leerer Prüfungstisch, battle.js)
  stefan: {
    id: 'stefan', name: 'Stefan', btc: 620, absent: { level: 3, ms: 5000 },
    fast: { name: 'Steuerbescheid', damage: 15, every: 2400, warn: 800, fx: 'bescheid' },
    charged: [
      { name: 'Bulletproof Coffee', damage: 0, warn: 1200, heal: 45, haste: { ms: 6000, every: 1500 }, fx: 'coffee' },
      { name: 'Rechenfehler', damage: 24, warn: 1200, fake: true, fx: 'rechen' },
      { name: 'Umverteilung', damage: 8, warn: 1200, drainEnergy: 40, fx: 'umverteilung' },
      { name: 'Streik', damage: 0, warn: 1200, strike: 5000, fx: 'streik' },
    ],
  },
  // v12: Boss der Anzeige (AD_ARENA, Spec v12 §2). sats = die Attacke nimmt echte Sats vom Konto: min(max, floor(pct × Konto)),
  // unter min nur „Dann eben Ratenzahlung."; Ausweichen rettet sie, Sieg zahlt sie plus AD_RENDITE zurück (battle.js, app.js)
  moshe: {
    id: 'moshe', name: 'Moshe Hillel', btc: 800,
    fast: { name: 'Letzte Exemplare!', damage: 16, every: 2300, warn: 800, fx: 'books',
      flavour: ['Nur noch 3 Stück!', 'Über 1.000 Millionäre können nicht irren.', '40 % Rabatt, aber nur heute.'] },
    charged: [
      { name: 'Investment-Code', damage: 15, warn: 1200, sats: { pct: 0.1, max: 500, min: 50 }, fx: 'code' },
      { name: 'Anruf aus Zypern', damage: 10, warn: 1200, stun: 2500, fx: 'phone' },
      { name: 'Telegram-VIP-Gruppe', damage: 10, warn: 1200, poison: { perSec: 4, ms: 6000 }, fx: 'telegram' },
    ],
  },
};

// v12 §1: Moshes Anzeige als virtuelle Arena. Steht in ARENA_BY_ID (arenaLevels, arenaMastered, Online-Ereignisse, Nachschlagen),
// aber nicht in ARENAS: kein Marker, kein stationierter Rüther, zählt nicht für „alle Arenen" (questsUnlocked, master3, Zähler).
export const AD_ARENA = { id: 'anzeige', name: 'Rabino Empire', boss: 'moshe', virtual: true };
// v12 §2: Moshes Investment-Code nimmt echte Sats; je Treffer eine andere Immobilie, Reihenfolge per rng, ohne Wiederholung (battle.js)
export const IMMOBILIEN = [
  'Eigentumswohnung Duisburg-Marxloh, 3. OG, ohne Boden',
  'Reihenhaus Gelsenkirchen, Keller unter Wasser',
  'Garage Bottrop, ohne Tor',
  'Dachgeschoss Herne, ohne Dach',
  'Parkplatz Hagen, auf dem Radweg',
  'Ferienwohnung Castrop-Rauxel, Blick auf die A42',
  'Bauland Oberhausen, unter dem Gasometer',
];

export const RUETHER_BY_ID = Object.fromEntries(RUETHERS.map(r => [r.id, r]));
// v13 §1: Quest-Charaktere, die kein Rüther sind (nicht in RUETHERS: kein Dex, kein Spawn, kein Onboarding, nicht in der Box).
// makeFighter(QUEST_UNITS.moshe, mosheInst(save)) liefert alles, was createQuest braucht; Fähigkeiten über abilities.js unit 'moshe'
export const QUEST_UNITS = { moshe: { id: 'moshe', name: 'Moshe Hillel', title: 'Rabino Empire', btc: 100, attacks: [] } };
// Porträt für Rüther und Quest-Charaktere (sprites/<id>.png), null für Unbekannte (Koop: ids kommen auch vom Partner)
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k); // nicht 'constructor' und Co. aus dem Prototyp
export const portraitOf = id => (has(RUETHER_BY_ID, id) || has(QUEST_UNITS, id) ? `sprites/${id}.png` : null);
export const ARENA_BY_ID = Object.fromEntries([...ARENAS, AD_ARENA].map(a => [a.id, a]));

// v6: Sprüche. Der Humor des Spiels hängt an den echten Leuten: Diese Zeilen erscheinen beim Auftauchen
// (Fang-Screen), im Kampf (Sprechblase des Gegners, Banner der eigenen Attacke), beim Fang und beim Abhauen.
export const LINES = {
  christian: {
    appear: ['Plus 70 Prozent. Wie immer.', 'Ich war Vice President. Ich weiß, was ich tu.', 'Der Kurs geht hoch, egal was der Markt sagt.'],
    fight: ['Bei mir geht nichts runter.', 'Das hab ich bei der Deutschen Bank gelernt.', 'Dosenbier ist auch eine Anlageklasse.'],
    caught: ['Na gut. Aber nur gegen Provision.', 'Gute Investition. 70 Prozent garantiert.'],
    flee: ['Muss los, der Kurs ruft.', 'Christian ist weiter zum nächsten Deal.'],
  },
  hildegard: {
    appear: ['Auf der Schanze bestimme ich.', 'Christian! Micha! Kommt mal her!'],
    fight: ['Familientreffen. Jetzt.', 'Ich ruf die Jungs.', 'Die Handtasche ist nicht nur zum Tragen da.'],
    caught: ['Dann eben Familientreffen bei dir.', 'Aber sonntags bin ich auf der Schanze.'],
    flee: ['Hildegard ist zurück auf die Schanze.', 'Die Familie wartet.'],
  },
  micha: {
    appear: ['Die PS3 ist eine Hardware-Wallet, wenn man weiß wie.', 'Ich hab noch drei PS3 im Laden.'],
    fight: ['Controller kommt!', 'Deine Bitcoins? Jetzt meine.', 'Firmware hab ich selbst geschrieben.'],
    caught: ['Hast du zufällig noch eine PS3?', 'Okay, aber der PC Sale bleibt meiner.'],
    flee: ['Micha muss in den Laden, PC Sale macht gleich zu.', 'Onkel Micha baut lieber noch eine Wallet.'],
  },
  viktor: {
    appear: ['Deutsche Bank ist kein Geringverdiener.', 'Riechst du das? Das ist Erfolg.'],
    fight: ['Ungeschlagene Argumentationslogik.', 'Ich steh vor der Börse, du nicht.', 'Atme ruhig tief ein.'],
    caught: ['Ungeschlagene Argumentationslogik: Du hast gewonnen.', 'Ich wollte eh zu dir.'],
    flee: ['Viktor ist weg. Der Geruch bleibt.', 'Viktor ist zur Börse gelaufen. Rückwärts.'],
  },
  ramona: {
    appear: ['Willst du ein M&M? Die sind noch gut.', 'Unlimited Credits bei Trollkids!'],
    fight: ['Sieben Jahre gereift.', 'Ich geh shoppen, du gehst k.o.', 'GAP hat gerade Sale.'],
    caught: ['Okay, aber nur mit Kundenkarte.', 'Ich bring M&Ms mit.'],
    flee: ['Ramona muss noch zu GAP.', 'Ramona ist zu Trollkids. Unlimited Credits.'],
  },
  satoshi: { appear: ['Wer ich bin? Unwichtig.', 'Ich hab Bitcoin erfunden. Und du?'], fight: ['Halving.', 'Not your keys, not your coins.'] },
  schanze: { appear: ['Die Schanze gehört mir.', 'Mein Kopf ist mehr wert als deiner.'], fight: ['Kurssturz!', 'Mining läuft.'] },
  ps3: { appear: ['*lautes Lüfterrauschen*', 'Bitte Firmware aktualisieren.'], fight: ['Yellow Light of Death!', 'Disc-Fehler.'] },
  heizung: {
    appear: ['*brummt mit 3000 Watt*', 'Im Keller hat es 38 Grad. Gemütlich.', 'Ich heize das ganze Haus. Mit Bitcoin.'],
    fight: ['Abwärme ist auch Rendite.', 'Aufguss mit Dosenbier!', 'Plus 70 Grad, wie bei Christian.', 'Die Stromrechnung geht an Hildegard.', 'Wer friert, hat zu wenig Hashrate.'],
  },
  tachionen: {
    appear: ['Ich war schon da, bevor du kamst.', 'Mein Kurs steigt, bevor Christian kauft.'],
    fight: ['Plus 70 Prozent? Hab ich gestern schon gemacht.', 'Schneller als das Licht. Und als dein Internet.', 'Dein Block ist schon vorgestern gefallen.', 'Ich treff dich, bevor ich werfe.'],
  },
  // Untergang-Meme: Hitler als tobender Verlierer. Keine Parolen, keine Symbole (siehe Spec v7 §0).
  hitler: {
    appear: ['Alle, die keine Bitcoin haben, verlassen sofort den Raum.', 'Die Flugscheibe gehört mir!', 'Wer hat die Flugscheibe ohne mich gestartet?!'],
    fight: ['Das war ein BEFEHL!', 'Wieso steigt bei Christian alles um 70 Prozent?!', 'Wer hat den Private Key verloren?!', 'Die Flugscheibe hätte längst fliegen müssen!', 'Ich will sofort einen Kurs von 100.000!'],
    defeat: ['Nehmt die Scheibe. Ich wollte eh nie fliegen.', 'Und die Wunderwaffe springt auch nicht an.'],
  },
  // v21: Stefan (Kieser). Zweimal durch die Steuerfachprüfung, zum dritten Termin nicht erschienen, seitdem immer weiter links;
  // war mit den Rüthers an der Mosel campen. Über Viktors Geruch sagt er nie etwas
  stefan: {
    appear: ['Die Prüfung ist ein Werkzeug der herrschenden Klasse.', 'Bulletproof Coffee. Die Butter ist von einer Kooperative.', 'Ich bin breit. Und solidarisch.'],
    fight: ['Ich hätte bestanden. Das System wollte es nicht.', 'Paragraph 4 EStG kenn ich. Zweimal gelernt.', 'Zum dritten Termin bin ich aus Prinzip nicht gegangen.',
      'Weißt du noch, Mosel? Da war die Welt noch gerecht.', 'Eigentum ist Diebstahl. Außer meine Trainingskarte.', 'Langsam hoch, langsam runter. Wie der Mindestlohn.'],
    rage: ['Ich bin so breit, ich bin schon Gewerkschaft.'],
    defeat: ['Durchgefallen. Schon wieder. Das System!', 'Dann geh ich eben nicht zum nächsten Termin.'],
  },
  // v12: Der Witz geht auf den Abzock-Shop und seine KI-Videos (Spec v12 §0). rage = Wutphase (battle-ui.js)
  moshe: {
    appear: ['Sie haben bestellt. Jetzt zahlen Sie.'],
    fight: ['Das Angebot endet in 00:09:58. Seit Jahren.', 'Schreib CODE in die Kommentare.', 'Versand aus Zypern, Rückgabe ausgeschlossen.'],
    rage: ['Das Angebot ist gleich vorbei!'],
    defeat: ['Die Bewertung bleibt trotzdem 4,9 von 5.', 'Dann eben Ratenzahlung.'],
  },
};
// v18: Weihnachtssprüche, je Rüther und Boss fünf. Nur beigemischt, solange die App setFestiveLines(true) gesetzt hat
// (app.js, aus season().active); Tests und der Rest des Jahres sehen sie nie.
export const XLINES = {
  christian: {
    appear: ['Der Glühwein-Kurs steigt um 70 Prozent. Wie immer.', 'Ich verschenke dieses Jahr Bitcoin. Also einen Zettel mit der Adresse.'],
    fight: ['Auf der Weihnachtsfeier der Deutschen Bank war ich der Star.', 'Dosenbier, warm gemacht, heißt Glühbier. Das ist Wertschöpfung.'],
    caught: ['Gut. Aber der Baum kommt mit, den hab ich 70 Prozent unter Preis bekommen.'],
  },
  hildegard: {
    appear: ['Junge, komm mal her! Die Plätzchen sind fertig.', 'Heiligabend wird um sechs gegessen. Punkt.'],
    fight: ['Familientreffen. Unterm Baum. Jetzt.', 'Wer nicht singt, kriegt keine Geschenke.'],
    caught: ['Dann wird eben bei dir gefeiert. Ich bring den Baum mit.'],
  },
  micha: {
    appear: ['Die Weihnachtsdeko ist in der dritten Kiste von links. Glaub ich.', 'Zu Weihnachten gibt es eine PS3. Ohne Controller.'],
    fight: ['Die Lichterkette läuft über die PS3. Selbst programmiert.', 'Die Geschenke hab ich selbst gebrannt.'],
    caught: ['Okay. Aber über die Feiertage hat der PC Sale zu.'],
  },
  viktor: {
    appear: ['Duschen? Vor Weihnachten lohnt das nicht mehr.', 'Riechst du das? Zimt ist das nicht.'],
    fight: ['Stille Nacht. Atme ruhig tief ein.', 'Ungeschlagene Argumentationslogik: Der Weihnachtsmann ist kein Geringverdiener.'],
    caught: ['Ich komm mit. Bei dir ist es wenigstens warm.'],
  },
  ramona: {
    appear: ['Willst du einen Schoko-Nikolaus? Der ist von 2019, aber noch gut.', 'Weihnachts-Sale bei GAP! Ich muss los.'],
    fight: ['Sieben Jahre gereifte Weihnachts-M&Ms.', 'Geschenke kaufe ich mit Unlimited Credits.'],
    caught: ['Okay, aber ich pack nichts ein. Feierabend!'],
  },
  satoshi: {
    appear: ['Mein Wunschzettel hat 21 Millionen Zeilen.', 'Den Weihnachtsmann hat auch noch keiner gesehen.'],
    fight: ['Halving. Auch beim Geschenkpapier.', 'Not your keys, not your Geschenke.', 'Der erste Block war mein Adventskalender.'],
  },
  schanze: {
    appear: ['Die Schanze ist geschmückt. Von mir.', 'Unter meinem Baum liegt nur Bitcoin.'],
    fight: ['Kurssturz! Wie der Baum im Januar.', 'Mining läuft, auch an Heiligabend.', 'Meine Mütze ist mehr wert als deine.'],
  },
  ps3: {
    appear: ['*Lüfter rauscht „Stille Nacht“*', 'Bitte Schleife nicht entfernen. Firmware-Update läuft.'],
    fight: ['Yellow Light of Christmas!', 'Disc-Fehler. Die Weihnachts-CD ist selbstgebrannt.', 'Controller nicht gefunden. Frohes Fest.'],
  },
  heizung: {
    appear: ['*knistert wie ein Kamin, mit 3000 Watt*', 'Die Strümpfe trocknen bei mir in vier Sekunden.'],
    fight: ['Plus 70 Grad. Der Glühwein kocht.', 'Wer friert, hat zu wenig Hashrate. Auch im Advent.', 'Die Weihnachts-Stromrechnung geht an Hildegard.'],
  },
  tachionen: {
    appear: ['Ich hänge schon am Baum, bevor er gefällt wird.', 'Dein Geschenk hab ich gestern ausgepackt.'],
    fight: ['Frohe Weihnachten. Vom nächsten Jahr.', 'Schneller als das Licht. Und als der Weihnachtsmann.', 'Silvester war bei mir schon.'],
  },
  // Hitler regt sich über die Deko an seiner Scheibe auf. rage: der Spruch aus der Spec (Sebis Wortlaut) kommt sicher in der Wutphase.
  hitler: {
    appear: ['Wer hat die Lichterkette an meine Flugscheibe gehängt?!', 'Ein Tannenbaum auf der Kuppel! Das war KEIN Befehl!'],
    fight: ['Wollt ihr die TOTALE Weihnachten?', 'Nehmt sofort das Geweih von der Scheibe!', 'Die Scheibe ist eine Wunderwaffe, kein Rentierschlitten!'],
    rage: ['Wollt ihr die TOTALE Weihnachten?'],
  },
  moshe: {
    appear: ['Das Premium-Geschenk. Nur noch 12 Personen bestellen bis Heiligabend.'],
    fight: ['Lieferung bis Heiligabend. Welches Jahr, steht im Kleingedruckten.', 'Verschenke finanzielle Freiheit. Rückgabe ausgeschlossen.', 'Über 1.000 Millionäre haben es schon unterm Baum.', 'Geschenkverpackung kostet 500 Sats extra.'],
  },
};
let festiveLines = false, mixLines = null;
export function setFestiveLines(on) { festiveLines = !!on; }
// Jahr 2027: Sprüche der laufenden Monate, beigemischt wie die Weihnachtssprüche ({ id: { art: [...] } } oder null)
export function setLineMix(o) { mixLines = o || null; }
export const pickLine = (id, kind, rng = Math.random) => {
  const base = LINES[id]?.[kind] || [], x = [...((festiveLines && XLINES[id]?.[kind]) || []), ...(mixLines?.[id]?.[kind] || [])];
  // Wutphase im Event: nur der Weihnachtsspruch (sonst ginge er zwischen den alten unter)
  const list = kind === 'rage' && x.length ? x : [...base, ...x];
  return list.length ? list[Math.floor(rng() * list.length)] : '';
};
