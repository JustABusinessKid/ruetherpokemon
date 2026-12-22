// v18: Adventskalender-Screen (Spec §3.1). 24 Türen im Raster, oben „Dein Baum“ mit Adventskranz, unten die zwei großen
// Missionen. Reine Anzeige: Zustand aus js/advent.js (doorState), Start und Verbuchen macht app.js.
// createAdventScreen({ el, onPlay(day), onPlayGrand(id), onBack }) -> { show(save, season, { candles, justDone }) }
// v19: Der Screen läuft bis zum 6.1. weiter: show(…, { phase, sections }) setzt den kurzen Titel der Phase (Advent, Weihnachten,
// Silvester, Neujahr) und oben die Abschnitte der Phase (Wrapped, Bleigießen, Vorsätze; onSection(id)) samt ihrer Missionen,
// darunter bleibt der Kalender zum Nachspielen.
// teaserHtml(save, season, candles): Banner auf der Karte und Eintrag oben im Quests-Tab. playDoor(host, day): Übergang „Tür geht auf“.
import { doorList, doorState, doorsDone, DOOR_SATS, DOOR_XP, DOOR_COINS } from './advent.js';
import { EXT } from './ext.js';
import { RUETHER_BY_ID } from './data.js';
import { EVENT_SATS } from './progress.js';
import { GRAND, itemName } from './xmas.js';
import { treeHtml, kranzHtml } from './xmas-art.js';
import { esc, popup, ico } from './ui.js';
import { sfx, haptic } from './audio.js';

const fmt = n => n.toLocaleString('de-DE');
const reduced = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
const coinsAt = day => (day % 6 === 0 && day < 24 ? DOOR_COINS : 0);
const STATE_TEXT = { locked: 'verschlossen', today: 'heute', open: 'offen', done: 'geschafft' };

export function teaserHtml(save, s, lit, head = null) {
  if (head) return `${kranzHtml(lit)}<span class="x-teaser-text"><b>${esc(head.title)}</b><span>${esc(head.line)}</span></span><span class="x-teaser-go">›</span>`; // v19: nach dem Advent
  const n = doorsDone(save), today = s.today && !save.event?.doors?.[s.today] ? doorList()[s.today - 1] : null;
  const line = today ? `Tür ${today.day} wartet: ${today.title}` : n >= 24 ? 'Alle Türen geschafft. Der Stern leuchtet.' : s.today ? 'Die Tür von heute ist geschafft.' : 'Verpasste Türen kannst du nachspielen.';
  return `${kranzHtml(lit)}<span class="x-teaser-text"><b>Adventskalender · ${n} von 24</b><span>${esc(line)}</span></span><span class="x-teaser-go">›</span>`;
}

// Übergang statt Haunebu-Flug: große Tür mit der Nummer schwingt in zwei Stufen auf, Licht fällt heraus, Schnee rieselt vom Rahmen
export async function playDoor(host, day) {
  const el = document.createElement('div');
  el.className = 'x-doorfx';
  el.innerHTML = `<div class="x-doorfx-frame"><i class="x-doorfx-light"></i><div class="x-doorfx-leaf"><b>${esc(day)}</b><i></i></div><i class="x-doorfx-snow"></i></div>`;
  host.appendChild(el);
  sfx.play('tannenbaum'); haptic([20, 60, 20]);
  try { await wait(reduced() ? 250 : 1250); } finally { el.remove(); }
}

export function createAdventScreen({ el, onPlay, onPlayGrand, onBack, onSection }) {
  el.innerHTML = `
    <header class="topbar wood"><button class="back">‹ Quests</button><h2 class="x-title">Advent</h2><span class="pill x-count">0 von 24</span></header>
    <div class="x-cal-scroll">
      <div class="x-phase"></div>
      <div class="x-grand x-grand-now"></div>
      <div class="x-cal-top panel thin"><div class="x-cal-tree"></div><div class="x-cal-info"><b>Dein Baum</b><p class="sub x-cal-sub"></p><div class="x-cal-kranz"></div></div></div>
      <button class="btn primary x-gifts hidden"></button>
      <div class="x-doors"></div>
      <div class="x-grand x-grand-rest"></div>
      <p class="hint">Jede Tür geht an ihrem Tag auf. Verpasste Türen werden nicht geschenkt: Du spielst sie bis zum 6. Januar nach.</p>
    </div>`;
  const $ = q => el.querySelector(q), doorsEl = $('.x-doors'), phaseEl = $('.x-phase');
  let save = null, s = null, sungAt = -Infinity, phase = { id: 'advent', title: 'Advent' }, sections = [];
  $('.back').addEventListener('click', () => onBack?.());

  const rewardLine = day => `${fmt(DOOR_SATS)}${ico('coin', 'ico-in')}· ${DOOR_XP} XP${coinsAt(day) ? ` · ${coinsAt(day)}× ${esc(itemName('supercoin', true))}` : ''}`;
  async function openInfo(day) {
    const d = doorList()[day - 1], st = doorState(save, day, s), r = d.ruether && RUETHER_BY_ID[d.ruether];
    const owned = r && save.box.some(i => i.id === r.id);
    const rec = r
      ? `<div class="frame r-normal"><img src="sprites/${r.id}.png" alt=""></div><span>${d.solo ? 'Nur' : 'Empfohlen:'} <b>${esc(r.name)}</b>${d.solo ? (owned ? ' · solo' : ' · solo, als Leih-Exemplar') : ''}</span>`
      : '<span>Rüther frei wählbar</span>';
    const html = `<div class="x-doorinfo">
      <p class="x-place">${esc(d.place)}</p>
      <div class="x-rec">${rec}</div>
      <p class="x-reward">${st === 'done' ? 'Belohnung schon abgeholt. Nochmal spielen geht.' : `Belohnung: ${rewardLine(day)}`}</p>
      ${doorsDone(save) === 23 && st !== 'done' && st !== 'locked' ? `<p class="x-reward">${esc(EXT.doors()?.grandText || 'Die letzte Tür: dazu ein Festlicher Rüther in Legendär und der Stern auf dem Baum.')}</p>` : ''}
      ${st === 'locked' ? `<p class="x-lock">${ico('lock', 'ico-in')}Geht am ${day}. Dezember auf.</p>` : ''}
    </div>`;
    sfx.play('click');
    const i = await popup({ title: `${day}. ${d.title}`, html, buttons: st === 'locked' ? [{ label: 'Zu' }] : [{ label: 'Zu' }, { label: 'Spielen', primary: true }] });
    if (i === 1 && st !== 'locked') onPlay?.(day);
  }
  doorsEl.addEventListener('click', e => { const b = e.target.closest('.x-door'); if (b) openInfo(+b.dataset.day); });
  for (const g of el.querySelectorAll('.x-grand')) g.addEventListener('click', e => { const b = e.target.closest('.x-grand-go'); if (b && !b.disabled) onPlayGrand?.(b.dataset.id); });
  phaseEl.addEventListener('click', e => { const b = e.target.closest('.x-phase-go'); if (b && !b.disabled) onSection?.(b.dataset.id); });

  function render(lit) {
    const n = doorsDone(save);
    $('.x-count').textContent = `${n} von 24`;
    $('.x-cal-tree').innerHTML = treeHtml(save.event?.doors, { lights: s.look === 'fest' });
    $('.x-cal-sub').textContent = n >= 24 ? 'Alle 24 Kugeln hängen. Der Stern leuchtet.' : `Jede geschaffte Tür hängt eine Kugel dran. Noch ${24 - n} bis zum Stern.`;
    $('.x-cal-kranz').innerHTML = kranzHtml(lit);
    doorsEl.innerHTML = doorList().map(d => {
      const st = doorState(save, d.day, s);
      const behind = d.day === 24 ? 'art/icon-star.png' : 'art/icon-coin.png';
      return `<button class="x-door s-${st}${coinsAt(d.day) || d.day === 24 ? ' bonus' : ''}" data-day="${d.day}" aria-label="Tür ${d.day}: ${esc(d.title)} (${STATE_TEXT[st]})">`
        + `<span class="x-behind"><img src="${behind}" alt=""></span><span class="x-leaf"><b>${d.day}</b>${st === 'locked' ? ico('lock', 'ico-sm') : ''}</span></button>`;
    }).join('');
    $('.x-title').textContent = phase.title;
    // Abschnitte der Phase: { id, title, text, go (Knopftext), face (Rüther-id), disabled, done }
    phaseEl.innerHTML = sections.map(c => `<div class="x-grand-card x-phase-card panel thin${c.done ? ' done' : ''}">
        ${c.face ? `<div class="frame r-normal"><img src="sprites/${c.face}.png" alt=""></div>` : ''}
        <div class="x-grand-meta"><b>${esc(c.title)}${c.done ? ` ${ico('trophy', 'ico-in')}` : ''}</b><span class="sub">${esc(c.text)}</span></div>
        <button class="x-phase-go${c.disabled ? '' : ' primary'}" data-id="${c.id}" ${c.disabled ? 'disabled' : ''}>${esc(c.go)}</button>
      </div>`).join('');
    const card = g => {
      const open = !!s[g.flag], log = save.questLog?.[g.id];
      return `<div class="x-grand-card panel thin${open ? '' : ' locked'}">
        <div class="frame r-normal"><img src="sprites/${g.face}.png" alt=""></div>
        <div class="x-grand-meta"><b>${esc(g.name)}${log?.done ? ` ${ico('trophy', 'ico-in')}` : ''}</b><span class="sub">${esc(g.text)}</span>
          <span class="x-reward">${ico('coin', 'ico-in')}${fmt(EVENT_SATS[g.id]?.base || 0)}</span></div>
        <button class="x-grand-go${open ? ' primary' : ''}" data-id="${g.id}" ${open ? '' : 'disabled'}>${open ? 'Spielen' : `${ico('lock', 'ico-sm')}${g.from}`}</button>
      </div>`;
    };
    // Missionen der laufenden Phase oben, die anderen unter dem Kalender, je Gruppe mit Überschrift.
    // Sichtbar nur, solange sie laut Datum spielbar ist (s[flag]); vorher und nach dem Fenster (To the Moon) gar nicht.
    const ohne = EXT.doors()?.ohne || []; // Jahr 2: große Missionen des Vorjahrs, die der neue Kalender ersetzt
    const shown = GRAND.filter(g => s[g.flag] && !ohne.includes(g.id));
    const groups = [...new Set(shown.map(g => g.group))], group = name => `<h3 class="section-title">${esc(name)}</h3>${shown.filter(g => g.group === name).map(card).join('')}`;
    $('.x-grand-now').innerHTML = groups.filter(n => n === phase.title).map(group).join('');
    $('.x-grand-rest').innerHTML = groups.filter(n => n !== phase.title).map(group).join('');
  }
  // Nach geschaffter Tür: Kugel fliegt von der Tür an ihren Platz am Baum
  function flyBall(day) {
    const tile = el.querySelector(`.x-door[data-day="${day}"]`), ball = el.querySelector(`.x-ball[data-day="${day}"]`);
    if (!tile || !ball) return;
    if (reduced() || !ball.animate) { sfx.play('coin'); return; }
    ball.classList.remove('on');
    tile.scrollIntoView?.({ block: 'center' });
    setTimeout(() => { // erst nach der Screen-Blende (transform), sonst stimmen die festen Koordinaten nicht
      const a = tile.getBoundingClientRect(), b = ball.getBoundingClientRect();
      const f = document.createElement('i');
      f.className = `x-ball on x-fly c${day % 4}`;
      f.style.cssText = `left:${a.left + a.width / 2}px;top:${a.top + a.height / 2}px;width:${b.width}px`;
      el.appendChild(f);
      const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
      const done = () => { f.remove(); ball.classList.add('on', 'pop'); sfx.play('coin'); haptic(20); };
      const an = f.animate([{ transform: 'translate(-50%, -50%) scale(2.5)' }, { transform: `translate(calc(-50% + ${dx / 2}px), calc(-50% + ${dy / 2 - 70}px)) scale(3)`, offset: 0.5 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1)` }], { duration: 950, easing: 'steps(16, end)' });
      an.onfinish = done; an.oncancel = done;
    }, 350);
  }
  return {
    show(sv, season, { candles: lit = 0, justDone = 0, phase: ph = null, sections: sec = [] } = {}) {
      save = sv; s = season; phase = ph || { id: 'advent', title: 'Advent' }; sections = sec;
      render(lit);
      if (justDone) flyBall(justDone);
      else if (s.look !== 'silvester' && performance.now() - sungAt > 60_000) { sungAt = performance.now(); sfx.play('stillenacht'); } // Kalender-Melodie, nicht bei jedem Zurück
    },
  };
}
