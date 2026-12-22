// Weinlese an der Mosel, Screen „Postkarten“ (Agent B): Karte schreiben, Album, Posteingang. DOM nur in mount/show (welt.js system.screen).
// Die Gesichter auf den Karten sind die echten Pixel-Gesichter: Sie liegen hinter dem Motiv und schauen durch dessen Löcher (karten-geo.js).
import { RUETHERS } from '../../../data.js';
import { ART, MOTIVE, SEITEN, ALBUM_TEXT, JE_SEITE, punkte, kannSenden, senden, andere, einkleben, sprueche, spruch, ruetherAt } from './postkarten.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wahl = { m: -1, r: 0, s: 0, to: '' }; // Auswahl beim Schreiben: Motiv, Rüther, Spruch, Empfänger
let root = null, unterwegs = false;

// Vorderseite: Motiv mit den Gesichtern dahinter (etwas größer als das Loch, der Rahmen im Bild deckt den Rand)
export const karteHtml = (i, cls = '') => {
  const x = MOTIVE[i];
  return `<div class="m09b-karte${cls ? ` ${cls}` : ''}">${x.gesichter.map(g => `<img class="m09b-g" src="${g.src}" alt="" style="left:${(g.x - 0.4).toFixed(2)}%;top:${(g.y - 0.6).toFixed(2)}%;width:${(g.w + 0.8).toFixed(2)}%">`).join('')}<img class="m09b-bild" src="${x.bild}" alt="${esc(x.name)}"></div>`;
};
// Textseite: Rüther als Briefmarke, sein Spruch, Gruß
const textHtml = (r, s, gruss) => `<div class="m09b-text"><img class="m09b-marke" src="sprites/${ruetherAt(r).id}.png" alt=""><p>„${esc(spruch(r, s))}“</p><span>${esc(gruss)}</span></div>`;
const leer = `<div class="m09b-karte leer"><img src="${ART}/icon-blanko.png" alt=""></div>`;

function draw(api) {
  if (!root) return;
  const st = api.state, p = punkte(st), eigene = MOTIVE.filter(x => st.mot[x.i] === '1'), k = kannSenden(api), ps = andere(api), blanko = api.inv.get('postkarte');
  if (st.mot[wahl.m] !== '1') wahl.m = eigene[0]?.i ?? -1;
  if (!ps.some(q => q.id === wahl.to)) wahl.to = ps[0]?.id || '';
  wahl.s %= sprueche(RUETHERS[wahl.r].id).length;
  const an = ps.find(q => q.id === wahl.to)?.nickname || '';
  const schreiben = wahl.m < 0 ? `<p class="m09b-hinweis">${esc(k.grund)}</p>` : `
    ${karteHtml(wahl.m)}
    ${textHtml(wahl.r, wahl.s, `Grüße von der Mosel, ${ruetherAt(wahl.r).name}`)}
    <div class="m09b-wahl">${eigene.map(x => `<button class="m09b-mini${x.i === wahl.m ? ' an' : ''}" data-m="${x.i}" aria-label="${esc(x.name)}">${karteHtml(x.i)}</button>`).join('')}</div>
    <div class="m09b-wer">${RUETHERS.map((r, i) => `<button class="m09b-kopf${i === wahl.r ? ' an' : ''}" data-r="${i}" aria-label="${esc(r.name)}"><img src="sprites/${r.id}.png" alt=""></button>`).join('')}
      <button class="m09b-anders" data-act="spruch">Anderer Spruch</button></div>
    ${ps.length > 1 ? `<div class="m09b-an">${ps.map(q => `<button class="${q.id === wahl.to ? 'an' : ''}" data-to="${esc(q.id)}">${esc(q.nickname)}</button>`).join('')}</div>` : ''}
    ${k.ok ? `<button class="primary m09b-senden" data-act="senden"${unterwegs ? ' disabled' : ''}>An ${esc(an)} schicken</button>` : `<p class="m09b-hinweis">${esc(k.grund)}</p>`}`;
  const seite = (S, n) => {
    const voll = p.seiten[n] >= JE_SEITE;
    return `<div class="m09b-seite panel thin${voll ? ' voll' : ''}">
      <div class="m09b-seitenkopf"><b>Seite ${n + 1} · ${esc(S.name)}</b><span>${Math.min(p.seiten[n], JE_SEITE)} von ${JE_SEITE} Punkten</span></div>
      <div class="m09b-raster">${MOTIVE.slice(n * JE_SEITE, (n + 1) * JE_SEITE).map(x => {
        const von = st.von[x.i] === '1', da = von || st.mot[x.i] === '1';
        return `<button class="m09b-platz${da ? '' : ' fehlt'}${von ? ' doppelt' : ''}" data-slot="${x.i}" aria-label="${da ? esc(x.name) : 'Fehlt noch'}">${da ? karteHtml(x.i) : leer}${von ? '<i>×2</i>' : ''}</button>`;
      }).join('')}</div>
      <span class="m09b-lohn">${voll ? 'Voll. Belohnung abgeholt' : 'Volle Seite'}: ${esc(S.text)}</span>
    </div>`;
  };
  root.innerHTML = `
    <div class="m09b-stand panel thin"><b>Album: ${p.gesamt} Punkte</b><span>${p.motive} von ${MOTIVE.length} Motiven · ${p.bekommen} bekommen · ${st.raus} verschickt${blanko ? ` · ${blanko} Blanko-${blanko === 1 ? 'Karte' : 'Karten'}` : ''}</span></div>
    <h3 class="section-title">Karte schreiben</h3>
    <div class="m09b-schreiben panel">${schreiben}</div>
    <h3 class="section-title">Album</h3>
    <p class="hint">Eigene Motive zählen 1 Punkt, Karten vom anderen Spieler 2. Alle fünf Seiten voll: ${esc(ALBUM_TEXT)}.</p>
    ${SEITEN.map(seite).join('')}
    <h3 class="section-title">Posteingang</h3>
    ${st.post.length ? [...st.post].reverse().map((c, i) => `<button class="m09b-post panel thin" data-post="${st.post.length - 1 - i}">${karteHtml(c.m)}${textHtml(c.r, c.s, `von ${c.n}`)}</button>`).join('') : '<p class="hint">Noch keine Post. Der andere Spieler darf dir jeden Tag eine Karte schicken.</p>'}`;
}

// Ein Platz im Album: Karte groß ansehen, erfahren, wie man das Motiv bekommt, oder eine Blanko-Karte einkleben
async function platz(api, i) {
  const x = MOTIVE[i], st = api.state, mein = st.mot[i] === '1', von = st.von[i] === '1', c = st.post.filter(q => q.m === i).at(-1);
  const kann = !mein && !x.mission && api.inv.get('postkarte') > 0;
  const html = `${mein || von ? karteHtml(i) : leer}${c ? textHtml(c.r, c.s, `von ${c.n}`) : ''}
    <p class="sub">${mein && von ? 'Dein eigenes Motiv, und du hast es geschickt bekommen: zählt doppelt.' : von ? 'Geschickt bekommen: zählt doppelt.' : mein ? 'Dein eigenes Motiv: Du kannst es verschicken.' : esc(x.wie)}</p>
    ${kann ? '<p class="sub">Du hast eine Blanko-Karte: Sie klebt dieses Motiv sofort ein.</p>' : ''}`;
  // Motive aus Missionen verraten vorher weder Namen noch Mission (nichts aus der Zukunft zeigen)
  const r = await api.popup({ title: mein || von || !x.mission ? x.name : 'Fehlt noch', html, buttons: kann ? [{ label: 'Blanko-Karte einkleben', primary: true }, { label: 'Zurück' }] : [{ label: 'OK', primary: true }] });
  if (kann && r === 0 && einkleben(api, i)) { api.sfx('levelup'); api.toast(`Eingeklebt: ${x.name}`, { icon: 'star', kind: 'achievement' }); draw(api); }
}

async function ab(api) {
  if (unterwegs || wahl.m < 0) return;
  unterwegs = true; draw(api);
  const r = await senden(api, { to: wahl.to, m: wahl.m, r: wahl.r, s: wahl.s }).catch(() => ({ ok: false, grund: 'Die Karte kam nicht raus. Versuch es gleich noch mal.' }));
  unterwegs = false;
  if (r.ok) { api.sfx('coin'); api.haptic([30, 40, 30]); }
  api.toast(r.ok ? 'Die Karte ist unterwegs.' : r.grund, { icon: r.ok ? 'bag' : 'lock' });
  draw(api);
}

export const screen = {
  title: 'Postkarten',
  mount(el, api) {
    el.innerHTML = '<div class="m09b-screen"></div>';
    root = el.firstChild;
    root.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const d = b.dataset;
      if (d.slot != null) return void platz(api, +d.slot);
      if (d.post != null) { const c = api.state.post[+d.post]; return void (c && platz(api, c.m)); }
      if (d.act === 'senden') return void ab(api);
      api.sfx('click');
      if (d.m != null) wahl.m = +d.m;
      else if (d.r != null) { wahl.r = +d.r; wahl.s = 0; }
      else if (d.act === 'spruch') wahl.s++;
      else if (d.to) wahl.to = d.to;
      draw(api);
    });
  },
  show(api) { draw(api); },
};
