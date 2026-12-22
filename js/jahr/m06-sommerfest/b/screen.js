// Sommerfest auf der Schanze: der Screen „Schanzen-Ausbau“ (welt.js system.screen). Agent B. DOM nur in mount/show/auffrischen.
// Zeigt die Schanze als Kulisse mit allem, was steht, die sechs Stücke mit Stufe, Zustand und Preis, das Material und die
// Beitrags-Rangliste. Stücke, deren Wochen-Mission noch nicht dran war, sind nicht zu sehen (auch nicht gesperrt).
import * as B from './schanze.js';
import { sicht, bauen, abliefern, plaene, namen } from './system.js';

const P = 'art/jahr/m06-sommerfest/b/';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const matIcon = k => `<img src="${P}mat-${B.MATERIAL[k] ? k : 'selten'}.png" alt="">`;

export function html(api) {
  const v = sicht(api), S = v.S, eigen = api.state.lager, alles = B.plus(S.lager, eigen), plan = plaene(api);
  const da = B.IDS.filter(s => B.sichtbar(s, api.now())), n = B.stufen(S), abwurf = B.passiv(S);
  const szene = da.filter(s => B.stufe(S, s) > 0).map(s => {
    const lv = B.stufe(S, s), f = B.faellig(S, s, v.t);
    return s === 'lichterkette' ? `<i class="m06b-kette lv${lv}${f ? ' matt' : ''}"></i>`
      : `<img class="m06b-st m06b-pos-${s}${f ? ' matt' : ''}" src="${P}st-${s}-${lv}.png" alt="">${f ? `<img class="m06b-gast m06b-pos-${s}" src="sprites/${B.STUECKE[s].pflege.face}.png" alt="">` : ''}`;
  }).join('');
  const karte = s => {
    const D = B.STUECKE[s], p = S.st[s] || { lv: 0, top: 0 }, preis = B.kosten(s, p.lv + 1, p.top), z = Math.round(B.zustand(S, s, v.t) * 100), f = B.faellig(S, s, v.t);
    const hat = plan.includes(s), kann = v.da && hat && preis && B.reicht(alles, preis);
    const chips = preis ? Object.entries(preis).map(([k, need]) => `<span class="m06b-chip${(alles[k] || 0) >= need ? ' ok' : ''}" title="${esc(B.lagerName(k))}">${matIcon(k)}${Math.min(alles[k] || 0, need)}/${need}${B.TEILE[k] ? ` ${esc(B.TEILE[k].name)}` : ''}</span>`).join('') : '';
    return `<div class="m06b-karte panel thin${p.lv === 3 ? ' done' : ''}">
      <img class="m06b-bild${p.lv ? '' : ' plan'}" src="${P}st-${s}-${Math.max(1, p.lv)}.png" alt="">
      <div class="m06b-meta"><b>${esc(D.name)}</b>
        <span class="sub">${p.lv ? `Stufe ${p.lv} von 3 · ${esc(D.stufen[p.lv - 1])}` : 'Noch nicht gebaut'}</span>
        ${p.lv ? `<div class="bar m06b-zustand${f ? ' low' : ''}"><div class="fill" style="width:${z}%"></div></div><span class="sub">${f ? `${esc(D.pflege.text)} ${D.pflege.art === 'stop' ? 'Dreh einen Stop.' : 'Fang einen Rüther.'}` : `Zustand ${z} %`}</span>` : ''}
        ${preis ? `<span class="m06b-preis">${chips}</span>` : '<span class="sub">Fertig ausgebaut.</span>'}
        ${preis && !hat ? `<span class="sub m06b-hinweis">Der Bauplan fehlt: erst „${esc(D.auftrag)}“ schaffen.</span>` : ''}
      </div>
      ${preis ? `<button class="m06b-go${kann ? ' primary' : ''}" data-bau="${s}" ${kann ? '' : 'disabled'}>${p.lv ? 'Ausbauen' : 'Bauen'}</button>` : ''}
    </div>`;
  };
  const sorten = [...Object.keys(B.MATERIAL), ...Object.keys(B.TEILE).filter(k => alles[k] > 0)];
  const lager = sorten.map(k => `<div class="m06b-mat">${matIcon(k)}<div class="m06b-meta"><b>${esc(B.lagerName(k))}</b>
      <span class="sub">Auf der Schanze ${S.lager[k] || 0} · bei dir ${eigen[k] || 0}</span>${B.MATERIAL[k] ? `<span class="sub">${esc(B.MATERIAL[k].woher)}</span>` : ''}</div></div>`).join('');
  const liste = B.rang(S, namen(api));
  return `<div class="m06b-szene">${szene || '<span class="m06b-leer">Noch steht hier nur Wiese.</span>'}</div>
    <div class="m06b-kopf panel"><b>${n} von ${B.STUFEN_GESAMT} Stufen</b>
      <span class="sub">Gebaut wird mit Material, nicht mit Sats. Je mehr zum Fest steht, desto größer fällt es aus.</span>
      <span class="sub">${abwurf ? `Die Schanze wirft ${abwurf} Sats am Tag ab.` : 'Stücke ab Stufe 2 werfen jeden Tag ein paar Sats ab.'}</span>
      ${v.da ? '' : '<span class="sub m06b-hinweis">Die Schanze lädt noch.</span>'}</div>
    ${da.map(karte).join('')}
    <h3 class="section-title">Material</h3>
    <div class="m06b-lager panel thin">${lager}
      <p class="sub">Seltene Teile gibt es nur von epischen und legendären Fängen.</p>
      <button class="m06b-go primary" data-liefern ${v.da && Object.keys(eigen).length ? '' : 'disabled'}>Alles abliefern</button></div>
    <h3 class="section-title">Wer hat mehr beigetragen</h3>
    <div class="m06b-rang panel thin">${liste.length ? liste.map(r => `<div class="m06b-zeile${r.id === v.ich ? ' ich' : ''}"><b>${esc(r.name)}</b><span>${r.punkte} Punkte</span><span class="m06b-titel">${r.titel}</span></div>`).join('')
      : '<p class="sub">Noch hat keiner etwas abgeliefert.</p>'}</div>`;
}

let el = null, sig = '';
function zeichnen(api, nurNeu = false) {
  const h = html(api);
  if (nurNeu && h === sig) return;
  sig = h; el.innerHTML = h;
}
export const screen = {
  title: 'Schanzen-Ausbau',
  mount(node, api) {
    node.innerHTML = '<div class="m06b-schanze"></div>';
    el = node.firstChild; sig = '';
    el.addEventListener('click', async e => {
      const b = e.target.closest('button[data-bau], button[data-liefern]');
      if (!b || b.disabled) return;
      b.disabled = true; api.sfx('click');
      if (b.dataset.bau) { const r = await bauen(api, b.dataset.bau); if (r.ok) { api.sfx('levelup'); api.haptic([40, 60, 80]); } api.toast(r.ok ? r.text : r.grund, { icon: r.ok ? 'gear' : 'lock' }); }
      else api.toast((await abliefern(api)) ? 'Abgeliefert. Liegt jetzt auf der Schanze.' : 'Die Schanze ist gerade nicht zu erreichen.', { icon: 'bag' });
      if (el?.isConnected) zeichnen(api);
    });
  },
  show(api) { zeichnen(api); },
};
// Sekundentakt (welt.js system.tick): neu zeichnen, wenn der Screen offen ist und sich etwas geändert hat
export function auffrischen(api) { if (el?.isConnected && el.offsetParent) zeichnen(api, true); }
