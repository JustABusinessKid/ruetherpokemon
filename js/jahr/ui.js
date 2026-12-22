// Jahresplan 2027: Oberfläche des Monats-Rahmens. Event-Screen (#screen-jahr: Kapitel mit Missionen, Arenen, Einstiege der Systeme),
// Banner auf der Karte und im Quests-Tab, Screen der Monats-Systeme (#screen-jahr-sys), „Rüther nach Wahl“.
// app.js ruft createJahr(...) einmal und hängt die Rückgaben an seine Stellen (applyLook, Sekundentakt, Ergebnis einer Mission).
// Solange kein Monat läuft oder ein Monat noch nichts Sichtbares hat, zeigt das alles nichts. Monats-Agenten fassen diese Datei nie an.
import * as J from './kern.js';
import { RUETHER_BY_ID, RARITY_BY_ID, BOSSES, levelLabel, bossArt } from '../data.js';
import { arenaReward } from '../progress.js';
import { esc, ico, popup } from '../ui.js';
import { EXT, skinClass } from '../ext.js';
import { createFeier } from './feier.js';

const fmt = n => n.toLocaleString('de-DE');
const faceSrc = f => (!f ? '' : f.includes('/') ? f : `sprites/${f}.png`);
const face = f => (f ? `<div class="frame r-normal"><img src="${esc(faceSrc(f))}" alt=""></div>` : '');
// Belohnung als kurzer Text (Kapitel, Abschluss)
export function rewardText(rw) {
  if (!rw) return '';
  const out = [];
  if (rw.ruether) out.push(`${rw.ruether.id === 'choice' || !rw.ruether.id ? 'Rüther nach Wahl' : rw.ruether.id === 'random' ? 'ein Rüther' : RUETHER_BY_ID[rw.ruether.id]?.name || 'Rüther'} (${RARITY_BY_ID[rw.ruether.rarity]?.name || 'Legendär'}${EXT.skins[rw.ruether.skin] ? `, ${EXT.skins[rw.ruether.skin].name}` : ''})`);
  if (rw.sats) out.push(`${fmt(rw.sats)} Sats`);
  if (rw.coins) out.push(`${rw.coins} Super-Münzen`);
  for (const [k, n] of Object.entries(rw.give || {})) out.push(`${n} ${rw.names?.[k] || k}`);
  if (rw.ability) out.push('eine neue Fähigkeit');
  return out.join(' · ');
}

// Kopfzeile des Abschlusses im Event-Screen. Ein Abschluss ohne Belohnung (nur Text, Januar und März) stand als „Alles geschafft: “ mit
// leerem Ende da.
export const finalLabel = f => (f.reward ? (f.got ? 'Abschluss-Belohnung abgeholt' : `Alles geschafft: ${esc(rewardText(f.reward))}`) : f.got ? 'Alles geschafft' : 'Wenn alles geschafft ist');

// env: { el, sysEl, banner, entry, getSave, persist, toast, sfx, haptic, show(screenId), current(), xp, busy, online, pos,
//        onMission(id), onArena(id), changed() (nach Buchungen: Erfolge prüfen, speichern),
//        Fundament 2: kurs() (roher BTC-Stand), onCharter(id) (Charter-Flug starten), fx: { regen, feuerwerk }, gebBanner, gebProfil (Elemente) }
export function createJahr(env) {
  const { el, sysEl, banner, entry, getSave } = env;
  el.innerHTML = '<header class="topbar wood"><button class="back">‹ Quests</button><h2 class="jahr-title"></h2></header><div class="jahr-scroll"></div>';
  sysEl.innerHTML = '<header class="topbar wood"><button class="back">‹ Zurück</button><h2 class="jahr-sys-title"></h2></header><div class="jahr-sys-body"></div>';
  const body = el.querySelector('.jahr-scroll'), sysBody = sysEl.querySelector('.jahr-sys-body');
  let sysOf = '', picking = false;

  // Was die laufenden Monate gerade zeigen: Events, Arenen, Einstiege
  function content() {
    const save = getSave(), out = [];
    for (const m of J.monate()) {
      if (!J.zeit(m).aktiv) continue;
      const events = (m.a?.events || []).filter(ev => J.eventVisible(m, ev)).map(ev => J.eventView(save, m, ev)).filter(v => v.chapters.length);
      const arenas = (m.b?.arenas || []).filter(a => J.arenaVisible(m, a)).map(a => J.arenasNow().find(x => x.id === a.id)).filter(Boolean);
      const sections = J.sections().filter(s => s.monat === m.id), ziele = J.charterZiele().filter(z => z.monat === m.id);
      if (events.length || arenas.length || sections.length || ziele.length) out.push({ m, events, arenas, sections, ziele });
    }
    return out;
  }

  const missionCard = (c, q) => {
    const done = q.state === 'done', locked = q.state === 'locked';
    return `<div class="jahr-card panel thin${done ? ' done' : ''}${locked ? ' locked' : ''}">
      ${face(q.face)}
      <div class="jahr-meta"><b>${esc(q.name)}${done ? ` ${ico('trophy', 'ico-in')}` : ''}</b>
        <span class="sub">${esc([q.place, q.from ? `seit ${J.datum(q.from)}` : '', q.solo ? `nur ${RUETHER_BY_ID[q.solo]?.name || q.solo}` : ''].filter(Boolean).join(' · '))}</span>
        <span class="sub">${esc(locked ? q.lock || 'Noch gesperrt.' : q.text)}</span>
        <span class="jahr-reward">${ico('coin', 'ico-in')}${done ? `${fmt(q.again)} je weiterem Erfolg` : fmt(q.sats)}</span></div>
      <button class="jahr-go${locked ? '' : ' primary'}" data-mission="${esc(q.id)}" ${locked ? 'disabled' : ''}>${locked ? ico('lock', 'ico-sm') : done ? 'Nochmal' : 'Spielen'}</button>
    </div>`;
  };
  const eventHtml = v => `
    <div class="jahr-event">
      <div class="jahr-head panel">${face(v.face)}<div class="jahr-meta"><b>${esc(v.title)}</b><span class="sub">${esc(v.intro)}</span><span class="jahr-count">${v.done} von ${v.total} Missionen</span></div></div>
      ${v.chapters.map(c => `${c.title ? `<h3 class="section-title">${esc(c.title)}${c.got ? ` ${ico('trophy', 'ico-in')}` : ''}</h3>` : ''}
        ${c.text ? `<p class="hint">${esc(c.text)}</p>` : ''}${c.missions.map(q => missionCard(c, q)).join('')}
        ${c.reward ? `<p class="jahr-prize${c.got ? ' got' : ''}">${c.got ? 'Kapitel-Belohnung abgeholt' : `Kapitel-Belohnung: ${esc(rewardText(c.reward))}`}</p>` : ''}`).join('')}
      ${v.final ? `<p class="jahr-prize final${v.final.got ? ' got' : ''}">${finalLabel(v.final)}${v.final.text ? `<span class="sub">${esc(v.final.text)}</span>` : ''}</p>` : ''}
    </div>`;
  const arenaHtml = a => {
    const save = getSave(), level = save.arenaLevels[a.id] || 1, mastered = !!save.arenaMastered[a.id], ids = a.bosses || [a.boss];
    return `<div class="jahr-card jahr-arena panel thin${mastered ? ' done' : ''}">
      <img class="jahr-boss" src="${esc(bossArt(ids[0]))}" alt="">
      <div class="jahr-meta"><b>${esc(a.name)}${mastered ? ` ${ico('trophy', 'ico-in')}` : ''}</b>
        <span class="sub">${esc(ids.map(id => BOSSES[id].name).join(', '))}</span>
        <span class="sub">${mastered ? 'Gemeistert' : esc(levelLabel(a, level))} · ${ico('coin', 'ico-in')}${fmt(arenaReward(level))}</span></div>
      <button class="jahr-go primary" data-arena="${esc(a.id)}">Zur Arena</button>
    </div>`;
  };
  const sectionHtml = s => `<div class="jahr-card panel thin${s.done ? ' done' : ''}">
      ${face(s.face)}
      <div class="jahr-meta"><b>${esc(s.title)}${s.done ? ` ${ico('trophy', 'ico-in')}` : ''}</b><span class="sub">${esc(s.text || '')}</span></div>
      <button class="jahr-go${s.disabled ? '' : ' primary'}" data-section="${esc(s.id)}" data-monat="${esc(s.monat)}" ${s.disabled ? 'disabled' : ''}>${esc(s.go || 'Öffnen')}</button>
    </div>`;

  // Charter-Haunebu: kostenloser Flug zu einem Schauplatz des Monats, solange sein Fenster läuft
  const zielHtml = z => `<div class="jahr-card jahr-charter panel thin">
      <img class="jahr-boss" src="art/icon-haunebu.png" alt="">
      <div class="jahr-meta"><b>${esc(z.name)}</b><span class="sub">${esc(z.text || 'Die Charter-Haunebu bringt dich hin und wieder zurück. Kostet nichts.')}</span></div>
      <button class="jahr-go primary" data-charter="${esc(z.id)}">Hinfliegen</button>
    </div>`;

  function render() {
    const list = content();
    el.querySelector('.jahr-title').textContent = list[0]?.m.name || 'Event';
    body.innerHTML = list.map(({ m, events, arenas, sections, ziele }) => `
      ${list.length > 1 ? `<h3 class="section-title">${esc(m.name)}</h3>` : ''}
      ${sections.map(sectionHtml).join('')}
      ${events.map(eventHtml).join('')}
      ${arenas.length ? `<h3 class="section-title">Arenen</h3>${arenas.map(arenaHtml).join('')}` : ''}
      ${ziele.length ? `<h3 class="section-title">Charter-Haunebu</h3>${ziele.map(zielHtml).join('')}` : ''}`).join('') || '<p class="hint">Gerade läuft nichts.</p>';
  }
  body.addEventListener('click', e => {
    const b = e.target.closest('button.jahr-go');
    if (!b || b.disabled) return;
    env.sfx?.play('click');
    if (b.dataset.mission) env.onMission(b.dataset.mission);
    else if (b.dataset.arena) env.onArena(b.dataset.arena);
    else if (b.dataset.charter) env.onCharter?.(b.dataset.charter);
    else if (b.dataset.section) { J.onSection(b.dataset.monat, b.dataset.section); env.changed?.(); if (env.current() === 'screen-jahr') render(); }
  });
  el.querySelector('.back').addEventListener('click', () => env.show('screen-quests'));
  sysEl.querySelector('.back').addEventListener('click', () => open());

  function open() {
    if (!content().length) return env.show('screen-quests');
    env.show('screen-jahr');
    render();
  }
  // Eigener Screen eines Monats-Systems: welt.js system.screen = { title, mount(el, api), show(api) }
  function openSys(id) {
    const m = J.monat(id), scr = m?.b?.system?.screen;
    if (!scr) return;
    const api = J.apiFor(m);
    try {
      if (sysOf !== id) { sysBody.innerHTML = ''; sysBody.className = `jahr-sys-body sys-${id}`; sysOf = id; scr.mount?.(sysBody, api); }
      sysEl.querySelector('.jahr-sys-title').textContent = scr.title || m.name;
      env.show('screen-jahr-sys');
      scr.show?.(api);
    } catch (e) { console.warn(`Jahr ${id}: Screen`, e); env.toast?.('Das lädt gerade nicht. Bitte Seite neu laden.'); }
  }

  // Banner auf der Karte und Eintrag im Quests-Tab: nur wenn ein laufender Monat etwas zeigt
  function teaser() {
    const c = content()[0];
    if (!c || !getSave()?.profile) return '';
    const b = J.zeit(c.m) && c.m.b?.banner ? (() => { try { return c.m.b.banner(J.zeit(c.m), J.apiFor(c.m)); } catch { return null; } })() : null;
    const ev = c.events[0], open = ev?.chapters.flatMap(k => k.missions).find(q => q.state === 'open');
    const line = b?.line || (open ? `Neu: ${open.name}` : ev ? `${ev.done} von ${ev.total} Missionen geschafft` : c.arenas[0] ? `Arena: ${c.arenas[0].name}` : c.sections[0]?.title || (c.ziele[0] ? `Charter: ${c.ziele[0].name}` : ''));
    const art = b?.face || ev?.face || null;
    return `${art ? `<img class="jahr-teaser-face" src="${esc(faceSrc(art))}" alt="">` : ''}<span class="jahr-teaser-text"><b>${esc(b?.title || c.m.name)}</b><span>${esc(line)}</span></span><span class="jahr-teaser-go">›</span>`;
  }
  // Look der laufenden Monate: body[data-jahr] = ids und looks (die CSS der Monate hängt daran), Sprüche, Banner. Liefert die Ticker-Zeilen.
  function applyLook() {
    const L = J.look(), tag = [...L.ids, ...L.looks].join(' ');
    if (tag) document.body.dataset.jahr = tag; else delete document.body.dataset.jahr;
    const html = teaser();
    for (const b of [banner, entry]) { b.classList.toggle('hidden', !html); if (b.innerHTML !== html) b.innerHTML = html; }
    return L.news;
  }
  for (const b of [banner, entry]) {
    b.addEventListener('click', () => { env.sfx?.play('click'); open(); });
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } });
  }

  // „Rüther nach Wahl“ (Belohnung einer Arena, eines Kapitels, eines Geschenks): fragt, sobald Ruhe ist; „Später“ lässt ihn liegen
  async function askPick() {
    const p = J.pendingPick(getSave());
    if (!p || picking) return;
    picking = true;
    try {
      const html = `<p class="sub">${esc(p.pick.why || 'Deine Belohnung')}: such dir einen aus. ${esc(RARITY_BY_ID[p.pick.rarity].name)}${p.pick.skin ? `, ${esc(EXT.skins[p.pick.skin]?.name || '')}` : ''}.</p><div class="jahr-pick">${p.options.map(id =>
        `<button class="jahr-pick-one" data-choice="${id}"><div class="frame r-${p.pick.rarity}${skinClass(p.pick.skin, id)}"><img src="sprites/${id}.png" alt=""><span class="shine"></span></div><span>${esc(RUETHER_BY_ID[id].name)}</span></button>`).join('')}</div>`;
      const id = await popup({ title: 'Rüther nach Wahl', icon: 'star', html, buttons: [{ label: 'Später' }] });
      if (typeof id !== 'string') { pickLater = Date.now() + 60_000; return; }
      const inst = J.claimPick(getSave(), p.monat, id);
      if (inst) { env.sfx?.play('levelup'); env.haptic?.([40, 60, 80]); env.toast?.(`${RUETHER_BY_ID[id].name} (${RARITY_BY_ID[inst.rarity].name}) ist jetzt in deiner Sammlung.`, { icon: 'star', kind: 'achievement' }); env.changed?.(); }
    } finally { picking = false; }
  }
  let pickLater = 0;
  // Sekundentakt: Systeme der Monate, offene Wahl. Nie über Kampf, Fang, Quest oder Flug (env.busy)
  function tick() {
    if (!getSave()?.profile || env.busy()) return;
    J.tick();
    feier.tick(); // Fundament 2: Geburtstag, Grüße, Vollbild-Clip
    const cur = env.current();
    if ((cur === 'screen-map' || cur === 'screen-jahr') && Date.now() >= pickLater && !feier.busy() && document.getElementById('popup').classList.contains('hidden')) askPick();
  }

  J.setEnv({
    getSave, persist: env.persist, toast: env.toast, popup, sfx: n => env.sfx?.play(n), haptic: env.haptic, xp: env.xp, open: openSys, back: open,
    busy: env.busy, online: env.online, pos: env.pos, kurs: env.kurs, charter: env.onCharter, fx: env.fx,
  });
  const feier = createFeier({ getSave, current: env.current, busy: env.busy, toast: env.toast, sfx: env.sfx, haptic: env.haptic, online: env.online, changed: env.changed, banner: env.gebBanner, profil: env.gebProfil });
  return { open, openSys, render, applyLook, tick, askPick, feier, refresh() { if (env.current() === 'screen-jahr') render(); } };
}
