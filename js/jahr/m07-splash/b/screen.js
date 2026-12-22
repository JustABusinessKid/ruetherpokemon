// Hagener Summer Splash: Oberfläche des Systems „Wasserbomben“ und die Deko, die Code braucht (nasse Rüther tropfen, ab und zu
// spritzt Wasser über den Bildschirm). DOM nur in Funktionen, die die Oberfläche aufruft; in Node (Tests) tut takt() nichts.
import { RUETHERS } from '../../../data.js';
import { sicht, werfen, FEHLER, rname, genitiv, nassJetzt } from './bomben.js';

const ART = 'art/jahr/m07-splash/b/';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const frame = (id, cls = '') => `<span class="frame r-normal${cls}"><img src="sprites/${esc(id)}.png" alt=""></span>`;
let wurzel = null, gezeichnet = '';

export function html(v) {
  const vorrat = (bild, n, max, text) => `<div class="m07b-vorrat">${bild ? `<img src="${ART}${bild}.png" alt="">` : ''}<b>${n > max ? n : `${n} von ${max}`}</b><span>${text}</span></div>`;
  return `
    <div class="m07b-kopf panel">${vorrat('icon-bombe', v.bomben, v.eimer, 'Wasserbomben')}${vorrat('icon-schirm', v.schirme, v.schirmMax, 'Schirme')}${vorrat('', v.heute, v.proTag, 'Würfe heute')}</div>
    <p class="m07b-hint">Bomben gibt es bei Fängen und an Planschbecken, Schirme für Arenasiege. Ein Schirm fängt die nächste Bombe ab, und der Werfer wird selbst nass.</p>
    <h3 class="m07b-h">Werfen</h3>
    ${v.grund ? `<p class="m07b-grund panel thin">${esc(v.grund)}</p>` : ''}
    ${v.ziele.map(z => `<div class="m07b-ziel panel thin"><b>Auf ${esc(genitiv(z.nickname))} Team</b>
      <div class="m07b-faces">${RUETHERS.map(r => `<button class="m07b-wurf" data-to="${esc(z.id)}" data-r="${r.id}" ${v.darf ? '' : 'disabled'}>${frame(r.id)}<span>${esc(r.name)}</span></button>`).join('')}</div></div>`).join('')}
    <h3 class="m07b-h">Deine Rüther</h3>
    <div class="m07b-eigene panel thin">${v.ruether.map(r => `<div class="m07b-eig${r.nass ? ' nass' : ''}">${frame(r.id)}<b>${esc(r.name)}</b>
      <span>${r.nass ? `nass bis ${r.bis} · −10 % Stärke` : 'trocken'}</span>${r.nass ? `<i>${esc(r.spruch)}</i>` : ''}</div>`).join('')}</div>
    <h3 class="m07b-h">Wertung</h3>
    ${v.wertung.some(r => r.wuerfe) ? v.wertung.map((r, i) => `<div class="m07b-rang panel thin${r.me ? ' me' : ''}"><b>${i + 1}. ${esc(r.nickname)}</b>
      <span>${r.treffer} Treffer · ${r.wuerfe} Würfe · ${r.abgefangen} am Schirm</span>${r.fuehrt ? `<em>${v.aktiv ? 'führt' : 'Splash-König'}</em>` : ''}</div>`).join('') : '<p class="m07b-hint">Noch hat niemand geworfen.</p>'}
    <p class="m07b-hint">Splash-König wird, wer am 31.7. die meisten Treffer hat.</p>
    ${v.log.length ? `<h3 class="m07b-h">Zuletzt</h3><ul class="m07b-log panel thin">${v.log.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}`;
}

function zeichne(api) {
  if (!wurzel) return;
  const neu = html(sicht(api));
  if (neu !== gezeichnet) { gezeichnet = neu; wurzel.innerHTML = neu; }
}

async function klick(e, api) {
  const b = e.target.closest('button.m07b-wurf');
  if (!b || b.disabled) return;
  const { to, r } = b.dataset, name = sicht(api).ziele.find(z => z.id === to)?.nickname || 'Jemand';
  api.sfx('click');
  const ja = await api.popup({ title: 'Wasserbombe', html: `<p class="sub">Auf ${esc(genitiv(name))} ${esc(rname(r))}? Ein Treffer heißt: eine Stunde nass, −10 % Stärke. Hat ${esc(name)} einen Schirm, wirst du selbst nass.</p>`,
    buttons: [{ label: 'Werfen', primary: true }, { label: 'Lieber nicht' }] });
  if (ja !== 0) return;
  const res = await werfen(api, to, r);
  api.toast(res.ok ? `Die Bombe fliegt. Mal sehen, ob ${name} einen Schirm hat.` : FEHLER[res.reason] || FEHLER.offline, res.ok ? { icon: 'bag' } : {});
  if (res.ok) api.haptic(30);
  zeichne(api);
}

export const screen = {
  title: 'Wasserbomben',
  mount(el, api) {
    el.innerHTML = '<div class="m07b-wb"></div>';
    wurzel = el.firstElementChild; gezeichnet = '';
    wurzel.addEventListener('click', e => { klick(e, api); });
  },
  show(api) { zeichne(api); },
};

// Sekundentakt (welt.js system.tick): nasse Rüther am body merken (die CSS lässt ihre Rahmen tropfen), offenen Screen nachziehen,
// im Fenster ab und zu Wasser über den Bildschirm
let bisSpritzer = 45;
export function takt(api) {
  if (typeof document === 'undefined') return;
  const nass = nassJetzt(api.state, +api.now());
  for (const r of RUETHERS) document.body.classList.toggle(`m07b-nass-${r.id}`, nass.includes(r.id));
  if (wurzel?.isConnected && wurzel.offsetParent) zeichne(api);
  if (!api.z.aktiv || --bisSpritzer > 0) return;
  bisSpritzer = 100 + Math.floor(Math.random() * 80);
  const el = Object.assign(document.createElement('div'), { className: 'm07b-spritzer' });
  el.style.setProperty('--x', `${Math.floor(Math.random() * 50)}%`);
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}
