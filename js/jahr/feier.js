// Jahresplan 2027, Fundament 2: Oberfläche der gemeinsamen Mechaniken, die einen eigenen Auftritt brauchen.
// Geburtstag (Szene um die Torte, Banner auf der Karte, Knopf im Profil, Gratulieren bzw. Kerze, Grüße auspacken) und der Vollbild-Clip
// im Takt (welt.js clip). Die Regeln stehen in js/jahr/kern.js; js/jahr/ui.js baut das hier einmal und ruft tick() im Sekundentakt.
// Monats-Agenten fassen diese Datei nie an: Ein Monat liefert nur Daten (welt.js geburtstag, clip).
import * as J from './kern.js';
import { RUETHERS, RUETHER_BY_ID, RARITIES, RARITY_BY_ID, portraitOf } from '../data.js';
import { EXT, skinClass } from '../ext.js';
import { esc, popup } from '../ui.js';
import { mountVideo, videoSrc, VIDEO_COUNT } from '../quest/video.js';

const faceOf = id => portraitOf(id) || 'art/boss-moshe.png';
const nameOf = id => RUETHER_BY_ID[id]?.name || (id === 'moshe' ? 'Moshe Hillel' : '');

// env: { getSave, current(), busy(), toast, sfx, haptic, online, changed(), banner (Element auf der Karte), profil (Element im Profil) }
export function createFeier(env) {
  const { getSave, banner, profil } = env;
  let feiert = false, clipAt = 0, clipN = 0, clipEl = null, bannerHtml = null, profilHtml = null;
  const ruhig = () => document.getElementById('popup').classList.contains('hidden') && !feiert && !clipEl;

  // ---------- Geburtstagsszene: alle Rüther um die Torte, dann jedes Geschenk einzeln ----------
  function szene(r) {
    return new Promise(resolve => {
      const el = Object.assign(document.createElement('div'), { className: 'geb-szene' });
      const schritte = [
        ...r.schritte.map(s => ({ face: s.face || null, text: s.text })),
        ...r.geschenke.map(g => ({ face: g.von, text: g.text || g.name, gift: g.name, lines: g.lines })),
        ...(r.anzeige ? [{ face: 'moshe', text: r.anzeige, ad: true }] : []),
      ];
      el.innerHTML = `<h2 class="geb-titel">${esc(r.titel)}</h2>
        <div class="geb-kreis">${RUETHERS.map((x, i) => `<div class="frame r-normal x-party geb-gast g${i}" data-id="${x.id}"><img src="sprites/${x.id}.png" alt=""></div>`).join('')}
          <div class="geb-torte"><div class="geb-kerzen">${'<i></i>'.repeat(Math.min(21, r.kerzen))}</div><b>${r.kerzen > 1 ? r.kerzen : ''}</b></div></div>
        <div class="geb-blase panel"></div><button class="geb-weiter primary"></button>`;
      const blase = el.querySelector('.geb-blase'), btn = el.querySelector('.geb-weiter');
      let i = -1;
      const next = () => {
        i += 1;
        if (i >= schritte.length) { el.remove(); return resolve(); }
        const s = schritte[i], wer = nameOf(s.face);
        for (const g of el.querySelectorAll('.geb-gast')) g.classList.toggle('spricht', g.dataset.id === s.face);
        blase.className = `geb-blase panel${s.ad ? ' anzeige' : ''}${s.gift ? ' geschenk' : ''}`;
        blase.innerHTML = `${s.face && !RUETHER_BY_ID[s.face] ? `<img class="geb-kopf" src="${esc(faceOf(s.face))}" alt="">` : ''}<div>${wer ? `<b>${esc(wer)}</b>` : ''}<p>${esc(s.text)}</p>`
          + `${s.gift ? `<p class="geb-geschenk">${esc(s.gift)}${s.lines?.length ? `: ${esc(s.lines.join(', '))}` : ''}</p>` : ''}</div>`;
        btn.textContent = i === schritte.length - 1 ? 'Danke!' : 'Weiter';
        env.sfx?.play(s.gift ? 'coin' : 'click');
      };
      btn.addEventListener('click', next);
      document.body.appendChild(el);
      env.sfx?.play('levelup'); env.haptic?.([40, 60, 80]);
      next();
    });
  }
  async function feiern() {
    const r = J.gebFeiern(getSave());
    if (!r) return;
    feiert = true;
    try {
      env.changed?.(); // die Geschenke sind gebucht und gespeichert, bevor die Szene läuft
      env.online?.postEvent?.('achievement', r.feed);
      await szene(r);
    } finally { feiert = false; env.changed?.(); }
  }

  // ---------- Der andere Spieler: gratulieren (Geschenk aus der eigenen Box) bzw. Kerze anzünden, eine Online-Nachricht ----------
  async function gratulieren() {
    const save = getSave(), G = J.geburtstag(save);
    if (!G || G.ich !== false || G.gegruesst || feiert) return;
    const a = G.g.andere || {}, kerze = a.art === 'kerze', knopf = a.knopf || (kerze ? 'Kerze anzünden' : 'Gratulieren');
    let uid = null;
    if (kerze) {
      if (await popup({ title: `${G.g.spieler} hat Geburtstag`, icon: 'star', html: `<p>${esc(a.text || `Zünde eine Kerze für ${G.g.spieler} an.`)}</p>`, buttons: [{ label: 'Später' }, { label: knopf, primary: true }] }) !== 1) return;
    } else {
      const lock = EXT.locked(save), rank = id => RARITIES.findIndex(x => x.id === id);
      const frei = save.box.filter(i => !save.team.includes(i.uid) && !lock.has(i.uid)).sort((x, y) => rank(y.rarity) - rank(x.rarity) || y.level - x.level).slice(0, 30);
      if (!frei.length) return env.toast?.('Du hast nichts zum Verschenken: Alle deine Rüther stehen im Team.');
      const html = `<p class="sub">${esc(a.text || `Such ein Geschenk für ${G.g.spieler} aus deiner Sammlung aus. Es gehört danach ${G.g.spieler}.`)}</p><div class="jahr-pick">${frei.map(i =>
        `<button class="jahr-pick-one" data-choice="${esc(i.uid)}"><div class="frame r-${i.rarity}${skinClass(i.skin, i.id)}"><img src="sprites/${i.id}.png" alt=""></div><span>${esc(RUETHER_BY_ID[i.id].name)} · Lv. ${i.level}</span></button>`).join('')}</div>`;
      uid = await popup({ title: knopf, icon: 'star', html, buttons: [{ label: 'Später' }] });
      if (typeof uid !== 'string') return;
    }
    const r = await J.gratulieren(uid);
    if (r.ok) { env.sfx?.play('quest'); env.toast?.(a.dank || (kerze ? `Die Kerze für ${G.g.spieler} brennt.` : `Dein Geschenk ist unterwegs zu ${G.g.spieler}.`), { icon: 'star', kind: 'achievement' }); env.changed?.(); }
    else env.toast?.(r.reason === 'offline' ? `${G.g.spieler} ist gerade nicht erreichbar. Versuch es später noch mal.` : r.reason === 'schon' ? 'Du hast heute schon gratuliert.' : 'Das geht gerade nicht.');
  }
  function auspacken() {
    const neu = J.grussEmpfangen(getSave());
    if (!neu.length) return;
    for (const g of neu) env.toast?.(g.kerze ? `${g.von} hat eine Kerze für dich angezündet.` : g.inst ? `${g.von} gratuliert und schenkt dir ${RUETHER_BY_ID[g.inst.id].name} (${RARITY_BY_ID[g.inst.rarity].name}, Lv. ${g.inst.level}).` : `${g.von} gratuliert.`, { icon: 'star', kind: 'achievement' });
    env.sfx?.play('levelup');
    env.changed?.();
  }
  // Banner auf der Karte und Knopf im Profil
  function zeichnen() {
    const save = getSave(), G = save?.profile ? J.geburtstag(save) : null, a = G?.g.andere || {};
    const knopf = a.knopf || (a.art === 'kerze' ? 'Kerze anzünden' : 'Gratulieren');
    const html = !G || G.ich == null ? '' : G.ich
      ? `<span class="jahr-teaser-text"><b>${esc(G.g.titel || `Alles Gute, ${G.g.spieler}!`)}</b><span>Heute zählt jede Sats-Belohnung ${G.g.extras?.sats ?? 2}-fach.</span></span>`
      : `<span class="jahr-teaser-text"><b>${esc(G.g.spieler)} hat heute Geburtstag</b><span>${G.gegruesst ? 'Du hast gratuliert.' : esc(knopf)}</span></span>${G.gegruesst ? '' : '<span class="jahr-teaser-go">›</span>'}`;
    if (html !== bannerHtml) { bannerHtml = html; banner.innerHTML = html; banner.classList.toggle('hidden', !html); }
    const p = G && G.ich === false ? `<button class="go-geb"${G.gegruesst ? ' disabled' : ''}><span class="gt-text"><b>${esc(G.gegruesst ? 'Gratuliert' : knopf)}</b><span class="sub">${esc(G.g.spieler)} hat heute Geburtstag.</span></span></button>` : '';
    if (p !== profilHtml) { profilHtml = p; profil.innerHTML = p; }
  }
  banner.addEventListener('click', () => { env.sfx?.play('click'); gratulieren(); });
  banner.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); banner.click(); } });
  profil.addEventListener('click', e => { if (e.target.closest('.go-geb:not(:disabled)')) { env.sfx?.play('click'); gratulieren(); } });

  // ---------- Vollbild-Clip im Takt (welt.js clip): Überspringen erst ab skipAb ----------
  function spielen(c) {
    const src = Array.isArray(c.videos) && c.videos.length ? c.videos[clipN % c.videos.length] : videoSrc(clipN % VIDEO_COUNT);
    clipN += 1;
    const el = clipEl = Object.assign(document.createElement('div'), { className: 'jahr-clip' });
    el.innerHTML = `<div class="jahr-clip-card">${c.titel ? `<h2>${esc(c.titel)}</h2>` : ''}<div class="jahr-clip-frame"></div>${c.text ? `<p>${esc(c.text)}</p>` : ''}<button class="jahr-clip-skip" disabled></button></div>`;
    const btn = el.querySelector('.jahr-clip-skip'), start = Date.now();
    const zu = () => { if (clipEl !== el) return; clearInterval(timer); video.stop(); el.remove(); clipEl = null; clipAt = Date.now(); };
    const video = mountVideo(el.querySelector('.jahr-clip-frame'), src, { sound: true, onEnd: zu });
    const label = () => { const left = Math.ceil((c.skipAb - (Date.now() - start)) / 1000); btn.disabled = left > 0; btn.textContent = left > 0 ? `Überspringen in ${left} s` : 'Überspringen'; };
    const timer = setInterval(label, 250);
    label();
    btn.addEventListener('click', zu);
    el.addEventListener('pointerdown', () => video.tap());
    document.body.appendChild(el);
  }
  function clipTick() {
    const c = J.clip();
    if (!c) { clipAt = 0; return; }
    if (!clipAt) { clipAt = Date.now(); return; } // der Takt beginnt, sobald der Clip gilt
    if (J.clipFaellig(c, clipAt) && ruhig()) spielen(c);
  }

  return {
    // Sekundentakt (js/jahr/ui.js tick, nie über Kampf, Fang, Quest oder Flug)
    tick() {
      if (!getSave()?.profile) return;
      zeichnen();
      if (env.online?.live) auspacken();
      if (env.current() === 'screen-map' && ruhig()) { const G = J.geburtstag(getSave()); if (G?.ich && !G.gefeiert) return void feiern(); }
      clipTick();
    },
    gratulieren, feiern,
    busy: () => feiert || !!clipEl, // Szene oder Clip läuft: keine anderen Popups darüber
  };
}
