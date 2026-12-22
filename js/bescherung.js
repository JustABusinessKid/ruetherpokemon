// Bescherung (Spec v18 §5.3): 24.–29.12. jeden Tag ein Geschenk, verpasste Tage bis zum 29. nachholbar. Dazu das Wichtelgeschenk
// (js/wichtel.js) und im Wichtel-Zeitraum (20.–23.12.) der Pack-Dialog. Oben reine Logik (getestet), unten der Screen.
// Spielstand save.event.gifts: { 24: true, 25: true, 26: { controller }, 27: { mult, until }, 28: { deo }, 29: { kieser, until }, wichtel }.
// Optik in css/gifts.css (Klassen gf-*, Strick-Rahmen .pulli).
import { CONST } from './data.js';
import { EXT } from './ext.js';
import { abilityLevel } from './progress.js';
import { hashStr, seededRng } from './quests.js';
import { season } from './season.js';
import { WICHTEL_GIFTS, WICHTEL_LINES, wichtelPacked, packWichtel, wichtelView, wichtelReady, openWichtel } from './wichtel.js';

const DAY_MS = 24 * 3600_000;
export const GIFT_SATS = { christian: 5000, ps3: 500, controller: 5000, deo: CONST.ABILITY_BUY };
export const CONTROLLER_COINS = 3, CONTROLLER_DOOR = 19; // Tür 19 „Der letzte Controller“ (js/advent.js)
// Jahr 2027: Der Kalender des Jahres nennt die Tür zu Michas Geschenk selbst (kalender.controller in missionen.js, 2027 ist es Tür 9);
// ohne Jahres-Kalender bleibt es Tür 19. Regel und Texte fragen dieselbe Stelle.
export const controllerDoor = () => EXT.doors()?.controller || CONTROLLER_DOOR;
export const SCHOKO_GOOD = 1.25, SCHOKO_BAD = 0.9, SCHOKO_GOOD_P = 0.6, COFFEE_SPEED = 1.15;

// Stefan hat kein Foto-Sprite: sein Boss-Bild
export const GIFTS = [
  { day: 24, from: 'hildegard', who: 'Hildegard', face: 'sprites/hildegard.png', say: 'Junge, zieh den mal an. Der kratzt nur am Anfang.' },
  { day: 25, from: 'christian', who: 'Christian', face: 'sprites/christian.png', say: 'Bevor du das kriegst, muss ich dir kurz was erklären.' },
  { day: 26, from: 'micha', who: 'Micha', face: 'sprites/micha.png', say: 'Die läuft noch einwandfrei. Nur der Controller ist weg.' },
  { day: 27, from: 'ramona', who: 'Ramona', face: 'sprites/ramona.png', say: 'Die sind noch gut. Das Datum ist nur eine Empfehlung.' },
  { day: 28, from: 'viktor', who: 'Viktor', face: 'sprites/viktor.png', say: 'Selbst gemischt. Damit ist Duschen überflüssig.' },
  { day: 29, from: 'stefan', who: 'Stefan', face: 'art/boss-bernd.png', say: 'Im Januar sehen wir uns am Gerät. Und trink das, da ist Butter drin.' },
];
const GIFT_BY_DAY = Object.fromEntries(GIFTS.map(g => [g.day, g]));
// Christians Vortrag vor den Sats: läuft VORTRAG_MS und lässt sich nicht wegklicken
export const VORTRAG_MS = 10_000;
export const VORTRAG = [
  'Also, pass auf. Bitcoin ist kein Geld. Bitcoin ist eine Haltung.',
  'Es gibt nur 21 Millionen. Einundzwanzig. Die Bank druckt einfach nach, ich arbeite da, ich weiß das.',
  'Wer letztes Jahr gekauft hat: Plus 70 Prozent. Plus. Siebzig. Prozent.',
  'Dein Sparbuch macht in der Zeit 0,5. Null Komma fünf.',
  'Not your keys, not your coins. So. Jetzt darfst du.',
];

const num = n => n.toLocaleString('de-DE');
const reward = (sats, coins) => [sats && `+${num(sats)} Sats`, coins && `+${coins} Super-Münze${coins === 1 ? '' : 'n'}`].filter(Boolean).join(' und ');
const active = (r, now) => !!r && Number.isFinite(r.until) && now < r.until && r.until - now <= DAY_MS; // bearbeitete Stände: nie länger als 24 h

// s = season(): 'open' (ausgepackt), 'ready' (auspackbar, auch nachgeholt), 'locked' (kommt noch oder ist nach dem 29. weg)
export const giftState = (save, day, s) => (!GIFT_BY_DAY[day] ? 'locked' : save.event?.gifts?.[day] ? 'open' : day <= s.giftDay ? 'ready' : 'locked');

// Hildegards Pulli ist ein Profilrahmen: Klasse 'pulli' an das .frame des Avatars (css/gifts.css), bleibt nach dem Event
export const hasPulli = save => !!save?.event?.gifts?.[24];
export const pulliClass = save => (hasPulli(save) ? ' pulli' : '');
// Ramonas Schoko-Weihnachtsmänner: Faktor auf die Sats eines Fangs, 24 h ab dem Auspacken (sonst 1)
export function giftSatsMult(save, now = Date.now()) {
  const r = save?.event?.gifts?.[27];
  return active(r, now) && (r.mult === SCHOKO_GOOD || r.mult === SCHOKO_BAD) ? r.mult : 1;
}
// Stefans Bulletproof Coffee: Faktor aufs Lauftempo in Quests, 24 h ab dem Auspacken (sonst 1)
export const questSpeedMult = (save, now = Date.now()) => (active(save?.event?.gifts?.[29], now) ? COFFEE_SPEED : 1);
// Kieser-Gutschein für v19 („Kieser-Neujahrsansturm“)
export const hasKieserVoucher = save => !!save?.event?.gifts?.[29];

// Tür 19 erst nach Michas Geschenk geschafft: der große Bonus lässt sich nachholen (ohne Frist, die Türen gehen bis 6.1.)
export const canClaimController = save => !!save.event?.gifts?.[26] && save.event.gifts[26].controller !== true && !!save.event.doors?.[controllerDoor()];
export function claimController(save) {
  if (!canClaimController(save)) return null;
  const sats = GIFT_SATS.controller - GIFT_SATS.ps3; // die 500 gab es schon
  save.event.gifts[26] = { controller: true };
  save.sats += sats;
  save.items.supercoin += CONTROLLER_COINS;
  return { sats, coins: CONTROLLER_COINS, reward: reward(sats, CONTROLLER_COINS) };
}

// Texte zu einem ausgepackten Geschenk (auch fürs spätere Ansehen): { title, text, reward }
export function giftInfo(save, day) {
  const r = save.event?.gifts?.[day];
  if (!r) return null;
  if (day === 24) return { title: 'Selbstgestrickter Pulli', text: 'Dein Avatar ist nur ein Gesicht, also wird der Pulli ein Rahmen. Den sieht man ab jetzt in deinem Profil.', reward: 'Profilrahmen „Strickmuster“' };
  if (day === 25) return { title: 'Sats von Christian', text: 'Direkt aus der Cold Wallet. Die Gebühr hat er dir nicht berechnet. Dieses Mal.', reward: reward(GIFT_SATS.christian, 0) };
  if (day === 26) return r.controller === true
    ? { title: 'PS3 mit Controller', text: `Den letzten Controller hast du hinter Tür ${controllerDoor()} geholt. Micha ist kurz sprachlos und zockt dann drei Tage durch.`, reward: reward(GIFT_SATS.controller, CONTROLLER_COINS) }
    : { title: 'PS3 ohne Controller', text: `Läuft, sagt Micha. Prüfen kann es keiner. Den letzten Controller gibt es hinter Tür ${controllerDoor()}, dann legt er den großen Bonus drauf.`, reward: reward(GIFT_SATS.ps3, 0) };
  if (day === 27) return r.mult === SCHOKO_GOOD
    ? { title: 'Schoko-Weihnachtsmänner von 2021', text: 'Erstaunlich: Die schmecken noch. Zuckerschock.', reward: '24 Stunden +25 % Sats auf Fänge' }
    : { title: 'Schoko-Weihnachtsmänner von 2021', text: 'Die waren nicht mehr gut. Ramona sagt, das liegt an dir.', reward: '24 Stunden −10 % Sats auf Fänge' };
  if (day === 28) return r.deo === true
    ? { title: 'Selbstgemachtes Parfum', text: 'Viktor nennt es „Moschus Mosel“. Als Deobombe taugt es.', reward: 'Quest-Fähigkeit Deobombe (Viktor), Stufe 1' }
    : { title: 'Selbstgemachtes Parfum', text: 'Eine Deobombe hast du schon. Viktor zahlt dir das Flaschenpfand aus.', reward: reward(GIFT_SATS.deo, 0) };
  return { title: 'Kieser-Gutschein und Bulletproof Coffee', text: 'Der Gutschein gilt im Januar. Der Kaffee wirkt sofort.', reward: '24 Stunden 15 % schneller in Quests' };
}

// Tag auspacken: genau einmal, nur wenn giftState 'ready' ist (sonst null). Bucht die Wirkung in den Spielstand.
// now = ms (Beginn der 24-Stunden-Wirkungen), seed = Zufall für Ramonas Schokolade (Vorgabe: Name und Jahr, also je Spieler fest).
export function openGift(save, day, s, { now = Date.now(), seed = `${save.profile?.nickname}:${new Date(now).getFullYear()}` } = {}) {
  if (giftState(save, day, s) !== 'ready') return null;
  const g = save.event.gifts;
  let sats = 0, coins = 0;
  if (day === 24) g[24] = true;
  else if (day === 25) { g[25] = true; sats = GIFT_SATS.christian; }
  else if (day === 26) {
    const controller = !!save.event.doors?.[controllerDoor()];
    g[26] = { controller };
    sats = controller ? GIFT_SATS.controller : GIFT_SATS.ps3;
    coins = controller ? CONTROLLER_COINS : 0;
  } else if (day === 27) g[27] = { mult: seededRng(hashStr(`schoko:${seed}`))() < SCHOKO_GOOD_P ? SCHOKO_GOOD : SCHOKO_BAD, until: now + DAY_MS };
  else if (day === 28) {
    const deo = !abilityLevel(save, 'viktor', 'deo');
    if (deo) { // wie buyAbility (js/progress.js), nur gratis: Stufe 1, in den freien Slot
      const e = ((save.questAbilities ||= {}).viktor ||= { levels: {}, slot: null });
      (e.levels ||= {}).deo = 1;
      if (!e.slot) e.slot = 'deo';
    } else sats = GIFT_SATS.deo;
    g[28] = { deo };
  } else g[29] = { kieser: true, until: now + DAY_MS };
  save.sats += sats;
  save.items.supercoin += coins;
  return { day, sats, coins, ...giftInfo(save, day) };
}

// Zähler am Einstieg: was gerade auf einen wartet (Geschenke, Wichtelgeschenk, Päckchen packen, Controller-Bonus)
export function badge(save, s) {
  return GIFTS.filter(g => giftState(save, g.day, s) === 'ready').length + (wichtelReady(save, s) ? 1 : 0)
    + (s.wichteln && !wichtelPacked(save) ? 1 : 0) + (s.xmas && canClaimController(save) ? 1 : 0);
}

// =====================================================================
// Screen. createBescherung({ el, getSave, persist, toast, sfx, haptic, now, online, onExit }) -> { open(), badge() }
//   el: leere <section class="screen">; das Markup baut das Modul selbst (wie js/lobby.js).
//   getSave(): aktueller Spielstand, persist(): speichern (app.js). toast(text): Hinweis (js/ui.js).
//   sfx: { play(name) } und haptic(pattern) aus js/audio.js, beide optional.
//   now(): Date, die Event-Uhr der App (mit ?date= im Debug-Modus), Vorgabe Gerätezeit.
//   online: das Objekt aus createOnline (js/online.js), optional; gebraucht werden live, id, wichtel, fetchState(), sendWichtel(g, s).
//   onExit(): Zurück-Knopf. open(): vor dem Anzeigen aufrufen. badge(): Zahl für den Einstieg.
// =====================================================================
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Geschenkpapier je Geschenk: Papier, Muster, Band (Farben aus css/theme.css); 6 = Wichtel
const PAPER = [
  ['#B03B2B', '#F4E8C8', '#F2C94C'], ['#E0A52B', '#5A3A1E', '#1B2B4B'], ['#1B2B4B', '#3FC1B0', '#B03B2B'], ['#7A30B0', '#F2C94C', '#3FC1B0'],
  ['#2F6B4F', '#F4E8C8', '#B03B2B'], ['#3FC1B0', '#1B2B4B', '#F4E8C8'], ['#5A3A1E', '#E8D7A8', '#2F6B4F'],
];
const paper = c => `--p1:${PAPER[c][0]};--p2:${PAPER[c][1]};--rb:${PAPER[c][2]}`;
const box = (c, cls = '') => `<span class="gf-box${cls}" style="${paper(c)}"><i class="gf-lid"></i><i class="gf-bow"></i></span>`;
// Pixel-Tanne aus Stufen (Breite in Einheiten), dazu Lichter im Wechsel
const TREE = [1, 2, 3, 2, 3, 4, 5, 3, 4, 5, 6, 7];
const TREE_HTML = `<div class="gf-tree" aria-hidden="true"><i class="gf-star"></i>${TREE.map(w => `<i class="gf-row" style="--w:${w}"></i>`).join('')}<i class="gf-trunk"></i>`
  + TREE.map((w, r) => (r ? `<i class="gf-light l${r % 4}" style="--x:${((r * 37) % (w * 20 - 12)) - (w * 10 - 6)}px;--y:${20 + r * 12}px"></i>` : '')).join('') + '</div>';

const HTML = `
<header class="topbar wood"><button class="back">‹ Zurück</button><h2>Bescherung</h2></header>
<div class="gf-scroll">
  <div class="gf-wichtel panel hidden"></div>
  <div class="gf-scene">${TREE_HTML}<div class="gf-gifts"></div></div>
  <div class="gf-extra"></div>
  <p class="hint gf-note"></p>
</div>
<div class="gf-stage hidden" role="dialog" aria-modal="true" aria-label="Geschenk auspacken">
  <canvas class="gf-fx"></canvas>
  <p class="gf-label"></p>
  <div class="gf-mid">
    <div class="gf-pack"><span class="gf-ribbon"><i class="gf-tail"></i></span><span class="gf-bigbox"></span></div>
    <div class="gf-pop hidden"><p class="gf-bubble"></p><span class="frame r-normal"><img class="gf-face" alt=""></span><b class="gf-name"></b></div>
  </div>
  <button class="gf-pull">Schleife ziehen</button>
  <div class="gf-result panel hidden"><h3 class="gf-title"></h3><p class="gf-text"></p><p class="gf-reward"></p><button class="gf-ok primary">Danke</button></div>
</div>`;

export function createBescherung({ el, getSave, persist, toast = () => {}, sfx = null, haptic = () => {}, now = () => new Date(), online = null, onExit }) {
  el.classList.add('gf-screen');
  el.innerHTML = HTML;
  const $ = q => el.querySelector(q);
  const stage = $('.gf-stage'), pack = $('.gf-pack'), pop = $('.gf-pop'), result = $('.gf-result'), okBtn = $('.gf-ok'), pullBtn = $('.gf-pull');
  const calm = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const play = n => sfx?.play?.(n);
  const se = () => season(now());
  let pick = { g: null, s: null }, editing = false, loading = false;
  let cur = null, phase = 'idle', progress = 0, drag = null, timers = []; // phase: idle | wrapped | tearing | vortrag | done
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  // ---------- Übersicht ----------
  function items(save, s) {
    const list = GIFTS.map((g, c) => ({ key: String(g.day), c, state: giftState(save, g.day, s), tag: `${g.day}.`, face: g.face, who: g.who }));
    const w = wichtelView(save);
    if (w || s.xmas) list.push({ key: 'wichtel', c: 6, state: w ? 'open' : 'ready', tag: 'Wichtel', face: w?.face, who: w?.name });
    return list;
  }
  function renderPack(save, s) {
    const p = $('.gf-wichtel'), packed = wichtelPacked(save);
    p.classList.toggle('hidden', !s.wichteln);
    if (!s.wichteln) return;
    if (packed && !editing) {
      p.innerHTML = `<h3>Wichteln</h3><div class="gf-packed">${box(6, ' ready')}<p>Gepackt: <b>${esc(WICHTEL_GIFTS[packed.g].name)}</b><br>„${esc(WICHTEL_LINES[packed.s])}“</p></div>`
        + `<p class="sub">An Heiligabend packt es jemand aus der Familie aus, und du bekommst eins zurück.${online?.live ? '' : ' Ohne Internet wichtelt Moshe für dich.'}</p><button class="gf-repack">Neu packen</button>`;
      return;
    }
    p.innerHTML = '<h3>Wichteln</h3><p class="sub">Such ein Schrott-Geschenk und einen Spruch aus. Bis zum 23. kannst du neu packen.</p>'
      + `<div class="gf-choices">${WICHTEL_GIFTS.map((g, i) => `<button class="gf-choice${pick.g === i ? ' on' : ''}" data-g="${i}" aria-pressed="${pick.g === i}"><b>${esc(g.name)}</b><span class="sub">${esc(g.text)}</span><span class="gf-rew">Bringt: ${esc(reward(g.sats, g.coins))}</span></button>`).join('')}</div>`
      + `<div class="gf-lines">${WICHTEL_LINES.map((t, i) => `<button class="gf-line${pick.s === i ? ' on' : ''}" data-s="${i}" aria-pressed="${pick.s === i}">„${esc(t)}“</button>`).join('')}</div>`
      + `<button class="gf-send primary"${pick.g == null || pick.s == null ? ' disabled' : ''}>Einpacken</button>`;
  }
  function render() {
    const save = getSave(), s = se(), t = now().getTime();
    renderPack(save, s);
    $('.gf-gifts').innerHTML = items(save, s).map(i => {
      const what = i.state === 'open' ? `ausgepackt, von ${i.who}` : i.state === 'ready' ? 'auspacken' : 'noch zu';
      return `<button class="gf-gift ${i.state}" data-key="${i.key}" aria-label="${esc(`${i.tag} ${what}`)}">`
        + (i.state === 'open' ? `<span class="frame r-normal"><img src="${esc(i.face)}" alt=""></span>` : box(i.c)) + `<span class="gf-tag">${esc(i.tag)}</span></button>`;
    }).join('');
    const sm = giftSatsMult(save, t), qm = questSpeedMult(save, t), hrs = d => `noch ${Math.max(1, Math.ceil((save.event.gifts[d].until - t) / 3600_000))} h`;
    $('.gf-extra').innerHTML = (canClaimController(save) ? `<div class="panel thin gf-claim"><p>Du hast den letzten Controller aus Tür ${controllerDoor()}. Micha rückt den großen Bonus raus.</p><button class="gf-controller primary">Bonus abholen</button></div>` : '')
      + (sm !== 1 ? `<p class="badge-pixel">Schoko: ${sm > 1 ? '+25' : '−10'} % Sats auf Fänge, ${hrs(27)}</p>` : '')
      + (qm !== 1 ? `<p class="badge-pixel">Bulletproof Coffee: schneller in Quests, ${hrs(29)}</p>` : '');
    $('.gf-note').textContent = s.xmas ? 'Jeden Tag ein Geschenk. Verpasste Tage holst du bis zum 29. nach, danach räumt Hildegard auf.'
      : s.wichteln || s.look === 'advent' ? 'Die Bescherung beginnt am 24. Dezember. Bis zum 29. liegt jeden Tag ein Geschenk unter dem Baum.'
      : 'Hildegard hat aufgeräumt. Nächstes Jahr wieder.';
  }

  // ---------- Wichteln ----------
  async function send() {
    const save = getSave(), { g, s } = pick;
    if (!packWichtel(save, se(), g, s)) return;
    editing = false;
    persist(); play('quest'); render();
    const ok = await Promise.resolve(online?.sendWichtel?.(g, s)).catch(() => null);
    toast(ok ? 'Dein Päckchen ist unterwegs.' : online?.live ? 'Kein Netz. Das Päckchen geht raus, wenn du hier wieder reinschaust.' : 'Gepackt. Ohne Internet wichtelt an Heiligabend Moshe.');
  }
  // Stand der Online-Welt holen; ein offline gepacktes Päckchen im Zeitraum nachreichen
  async function refresh() {
    if (!online?.fetchState) return;
    loading = true;
    try { await online.fetchState(); } catch { /* offline */ }
    loading = false;
    const packed = wichtelPacked(getSave()), list = online.wichtel;
    if (se().wichteln && packed && list && !list.some(p => p.id === online.id && p.g === packed.g && p.s === packed.s)) online.sendWichtel?.(packed.g, packed.s)?.catch?.(() => {});
  }
  function wichtelTap(save, s) {
    if (loading) return toast('Moment, ich schaue nach deinem Wichtel …');
    // online, gepackt, aber die Liste lädt nicht: lieber warten, als das echte Geschenk an Moshe zu verlieren (am 29. springt er ein)
    if (online?.live && wichtelPacked(save) && !online.wichtel && s.giftDay < 29) { refresh(); return toast('Kein Netz: Dein Wichtel wartet noch. Versuch es gleich nochmal.'); }
    unwrap({ c: 6, label: 'Von deinem Wichtel', who: null, apply() {
      const r = openWichtel(save, se(), online?.wichtel, online?.id);
      return r && { who: { face: r.face, name: r.name, say: r.line }, title: r.gift.name, text: r.gift.text, reward: reward(r.sats, r.coins) };
    } });
  }

  // ---------- Auspacken ----------
  const show = (n, on) => n.classList.toggle('hidden', !on);
  function openStage(v) {
    timers.forEach(clearTimeout); timers = [];
    cur = v; progress = 0; drag = null;
    stage.className = 'gf-stage';
    pack.className = 'gf-pack';
    pack.style.cssText = `${paper(v.c)};--pull:0`;
    pop.className = 'gf-pop hidden';
    $('.gf-label').textContent = v.label;
    show(result, false); show(pullBtn, false); show(pack, false);
    okBtn.disabled = false; okBtn.textContent = 'Danke';
  }
  function reveal(who, instant) {
    $('.gf-face').src = who.face;
    $('.gf-name').textContent = who.name;
    $('.gf-bubble').textContent = who.say;
    pop.className = `gf-pop${instant || calm() ? '' : ' jump'}`;
  }
  function showResult(r) {
    $('.gf-title').textContent = r.title;
    $('.gf-text').textContent = r.text;
    $('.gf-reward').textContent = r.reward;
    show(result, true);
    okBtn.focus?.();
  }
  // Ausgepacktes noch mal ansehen
  function view(who, info) {
    openStage({ c: 0, label: '' });
    phase = 'done';
    reveal(who, true);
    showResult(info);
  }
  function unwrap(v) {
    openStage(v);
    phase = 'wrapped';
    show(pack, true); show(pullBtn, true);
    play('click');
  }
  function pull(amount, tap) {
    if (phase !== 'wrapped') return;
    const before = progress;
    progress = Math.min(1, progress + amount);
    pack.style.setProperty('--pull', progress.toFixed(3));
    pack.classList.toggle('w1', progress > 0.3);
    pack.classList.toggle('w2', progress > 0.65);
    if (tap || Math.floor(before * 4) !== Math.floor(progress * 4)) play('tap');
    if (progress >= 1) tear();
  }
  function tear() {
    phase = 'tearing';
    show(pullBtn, false);
    pack.classList.add('off'); // Schleife fliegt weg
    play('throw');
    const fast = calm();
    later(() => {
      const res = cur.lecture ? null : cur.apply();
      if (!cur.lecture && !res) return close(); // inzwischen weg (Mitternacht, anderer Tab)
      if (res) persist();
      const r = $('.gf-bigbox').getBoundingClientRect(), o = stage.getBoundingClientRect();
      if (!fast) burst($('.gf-fx'), { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }, [...PAPER[cur.c], '#F4E8C8']);
      stage.classList.add('boom'); // Blitz und Ruckler
      pack.classList.add('torn');
      play('hit'); haptic([30, 40, 90]);
      later(() => {
        reveal(res?.who || cur.who, false);
        play('special');
        later(() => (cur.lecture ? vortrag() : finish(res)), fast ? 200 : 1100);
      }, fast ? 0 : 420);
    }, fast ? 0 : 320);
  }
  // Christian: erst der Vortrag (nicht wegklickbar), dann die Sats
  function vortrag() {
    phase = 'vortrag';
    $('.gf-title').textContent = 'Der Vortrag';
    $('.gf-reward').textContent = '';
    const text = $('.gf-text'), step = VORTRAG_MS / VORTRAG.length;
    text.textContent = '';
    show(result, true);
    okBtn.disabled = true;
    VORTRAG.forEach((line, i) => later(() => { text.textContent = line; $('.gf-bubble').textContent = i === 2 ? 'Plus 70 Prozent!' : '…'; play('click'); }, i * step));
    for (let sec = 0; sec < VORTRAG_MS / 1000; sec++) later(() => { okBtn.textContent = `Noch ${VORTRAG_MS / 1000 - sec} s`; }, sec * 1000);
    later(() => { phase = 'pay'; okBtn.disabled = false; okBtn.textContent = 'Sats nehmen'; play('warn'); }, VORTRAG_MS);
  }
  function finish(res) {
    phase = 'done';
    okBtn.textContent = 'Danke';
    showResult(res);
    play(res.reward.includes('−') ? 'lose' : 'win');
    render();
  }
  function close() {
    timers.forEach(clearTimeout); timers = [];
    phase = 'idle'; cur = null;
    stage.className = 'gf-stage hidden';
    render();
  }

  // Papier reißt in Pixelfetzen: harte Quadrate, ganze Pixel, zum Schluss kleiner statt durchsichtig
  function burst(canvas, r, colors) {
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight, ctx = canvas.getContext('2d');
    if (!ctx || !w) return;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    const ps = Array.from({ length: 120 }, (_, i) => {
      const a = Math.random() * Math.PI * 2, v = 140 + Math.random() * 480;
      return { x: r.x + Math.random() * r.w, y: r.y + Math.random() * r.h, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 280, s: 4 * (1 + Math.floor(Math.random() * 3)), c: colors[i % colors.length], f: Math.random() * 6 };
    });
    let last = performance.now(), t = 0;
    const frame = ts => {
      const dt = Math.min(0.05, Math.max(0, (ts - last) / 1000));
      last = ts; t += dt;
      ctx.clearRect(0, 0, w, h);
      if (t > 1.9 || phase === 'idle') return;
      for (const p of ps) {
        p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        const s = t > 1.4 ? p.s / 2 : p.s, sx = Math.floor(t * 9 + p.f) % 2 ? s : s / 2, x = Math.round(p.x), y = Math.round(p.y); // flattert in zwei Stufen
        ctx.fillStyle = p.c; ctx.fillRect(x, y, sx, s);
        ctx.fillStyle = 'rgba(30,42,34,.4)'; ctx.fillRect(x, y + s - 2, sx, 2);
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  // ---------- Eingaben ----------
  el.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t || t.disabled) return;
    const save = getSave(), s = se();
    if (t.classList.contains('back')) return onExit?.();
    if (t.classList.contains('gf-choice')) { pick.g = +t.dataset.g; play('tap'); return renderPack(save, s); }
    if (t.classList.contains('gf-line')) { pick.s = +t.dataset.s; play('tap'); return renderPack(save, s); }
    if (t.classList.contains('gf-send')) return send();
    if (t.classList.contains('gf-repack')) { editing = true; pick = { ...wichtelPacked(save) }; return renderPack(save, s); }
    if (t.classList.contains('gf-controller')) {
      const r = claimController(save);
      if (r) { persist(); play('coin'); toast(`Controller-Bonus: ${r.reward}`); }
      return render();
    }
    if (t.classList.contains('gf-pull')) return pull(0.34, true);
    if (t.classList.contains('gf-ok')) {
      if (phase !== 'pay') return close();
      const res = cur.apply(); // nach dem Vortrag
      if (!res) return close();
      persist(); play('coin');
      return finish(res);
    }
    if (!t.classList.contains('gf-gift')) return;
    const key = t.dataset.key;
    if (key === 'wichtel') {
      const w = wichtelView(save);
      return w ? view({ face: w.face, name: w.name, say: w.line }, { title: w.gift.name, text: w.gift.text, reward: reward(w.gift.sats, w.gift.coins) }) : wichtelTap(save, s);
    }
    const day = +key, g = GIFT_BY_DAY[day], c = GIFTS.indexOf(g), st = giftState(save, day, s);
    if (st === 'open') return view({ face: g.face, name: g.who, say: g.say }, giftInfo(save, day));
    if (st === 'locked') { play('warn'); return toast(s.xmas || s.wichteln || s.look === 'advent' ? `Das gibt es erst am ${day}. Dezember.` : 'Zu spät, das ist weg.'); }
    unwrap({ c, label: `${day}. Dezember`, who: { face: g.face, name: g.who, say: g.say }, lecture: day === 25, apply() {
      const r = openGift(save, day, se(), { now: now().getTime() });
      return r && { title: r.title, text: r.text, reward: r.reward };
    } });
  });
  // Schleife: wischen (egal wohin) oder tippen; Tippen zählt ein Drittel
  pack.addEventListener('pointerdown', e => { if (phase === 'wrapped') { drag = { x: e.clientX, y: e.clientY, moved: 0 }; try { pack.setPointerCapture(e.pointerId); } catch { /* egal */ } } });
  pack.addEventListener('pointermove', e => {
    if (!drag) return;
    const d = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
    drag.x = e.clientX; drag.y = e.clientY; drag.moved += d;
    pull(d / 200, false);
  });
  pack.addEventListener('pointerup', () => { if (drag && drag.moved < 8) pull(0.34, true); drag = null; });
  pack.addEventListener('pointercancel', () => { drag = null; });

  return {
    open() {
      const packed = wichtelPacked(getSave());
      pick = packed ? { ...packed } : { g: null, s: null };
      editing = false;
      if (phase !== 'idle') close(); else render();
      $('.gf-scroll').scrollTop = 0;
      refresh().then(() => { if (phase === 'idle') render(); });
    },
    badge: () => badge(getSave(), se()),
  };
}
