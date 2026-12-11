// v19 Silvester und Neujahr: die Oberflächen dazu (Optik in css/silvester.css, Rechnen in js/silvester.js, Einhängen in app.js).
// playScene: kurze Szene zum Durchtippen mit echten Gesichtern (Vorsätze, Crash, Baum fliegt raus).
// openWrapped: Karten zum Durchtippen, am Ende Titel und „Teilen“ (Bild aus dem Canvas). openBlei: Löffel halten, kippen, Klumpen.
import { RUETHER_BY_ID } from './data.js';
import { esc, ico } from './ui.js';
import { sfx, haptic } from './audio.js';
import { BLEI_PCT, BLEI_N } from './silvester.js';

const fmt = n => n.toLocaleString('de-DE');
const reduced = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const face = (id, cls = 'r-normal') => `<div class="frame ${cls}"><img src="sprites/${esc(id)}.png" alt=""></div>`;
function overlay(host, cls, html) {
  document.activeElement?.blur?.();
  const el = document.createElement('div');
  el.className = cls;
  el.setAttribute('role', 'dialog');
  el.innerHTML = html;
  host.appendChild(el);
  return el;
}
// „05:12:33“ für den Countdown bis Mitternacht
export const hms = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return [s / 3600, (s / 60) % 60, s % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':'); };

// ---------- Szene: steps = [{ face: rüther-id | null (Erzähler), text }], cls = Kulisse (crash, treeout, vows); löst nach dem letzten Tipp auf ----------
export function playScene(host, { title = '', steps = [], cls = '', done = 'Weiter' } = {}) {
  return new Promise(resolve => {
    const el = overlay(host, `ny-scene ${cls}`.trim(), `<h2 class="s-title">${esc(title)}</h2><div class="s-prop"><i></i></div><div class="s-row"></div><button class="s-next primary"></button>`);
    const row = el.querySelector('.s-row'), btn = el.querySelector('.s-next');
    let i = -1;
    const next = () => {
      i += 1;
      if (i >= steps.length) { el.remove(); return resolve(); }
      const st = steps[i], r = st.face && RUETHER_BY_ID[st.face];
      row.className = `s-row${r ? '' : ' narr'}`;
      row.innerHTML = (r ? face(r.id) : '') + `<div class="s-bubble">${r ? `<b>${esc(r.name)}</b>` : ''}<p>${esc(st.text)}</p></div>`;
      btn.textContent = i === steps.length - 1 ? done : 'Weiter';
      sfx.play('click');
    };
    btn.addEventListener('click', next);
    next();
  });
}

// ---------- Rüther Wrapped ----------
// data = wrappedCards(save) aus js/silvester.js; year = das Jahr des Rückblicks. Löst auf, wenn geschlossen.
export function openWrapped(host, data, { year, toast = () => {} } = {}) {
  return new Promise(resolve => {
    const t = data.title, pages = [
      { kind: 'intro' }, ...data.cards.map(c => ({ kind: 'card', c })), { kind: 'title' },
    ];
    const el = overlay(host, 'ny-wrapped', `<div class="w-bar">${pages.map(() => '<i></i>').join('')}</div><button class="w-close" aria-label="Schließen">×</button><div class="w-stage"></div><p class="w-hint">Tippen: weiter</p>`);
    const stage = el.querySelector('.w-stage');
    let i = -1, timer = 0;
    const close = () => { clearInterval(timer); el.remove(); resolve(); };
    function countUp(node, to) {
      clearInterval(timer);
      if (reduced() || to <= 0) { node.textContent = fmt(to); return; }
      let k = 0; const steps = 24;
      timer = setInterval(() => {
        k += 1;
        node.textContent = fmt(Math.round(to * (1 - (1 - k / steps) ** 3))); // schnell los, langsam ans Ziel
        if (k % 4 === 0) sfx.play('tap');
        if (k >= steps) { clearInterval(timer); node.textContent = fmt(to); sfx.play('coin'); haptic(15); }
      }, 40);
    }
    function show(n) {
      i = n;
      el.querySelectorAll('.w-bar i').forEach((b, k) => b.classList.toggle('on', k <= i));
      const p = pages[i], last = p.kind === 'title';
      el.querySelector('.w-hint').classList.toggle('hidden', last);
      if (p.kind === 'intro') {
        stage.innerHTML = `<div class="w-card panel w-in0"><p class="w-label">Rüther Wrapped</p><div class="w-num">${year}</div><p class="w-note">${esc(data.name)}, Trainer Lv. ${data.level}. Dein Jahr mit den Rüthers, seit dem 3. Oktober.</p>${data.fav ? face(data.fav.id) : ''}</div>`;
      } else if (p.kind === 'card') {
        const c = p.c;
        stage.innerHTML = `<div class="w-card panel w-in${i % 3}">${c.face ? face(c.face) : ''}<p class="w-label">${esc(c.label)}</p>`
          + `<div class="w-num" data-to="${c.value}">0</div>${c.unit ? `<p class="w-unit">${esc(c.unit)}</p>` : ''}`
          + `${c.since ? '<span class="w-since">seit dem Update</span>' : ''}<p class="w-note">${esc(c.note || '')}</p></div>`;
        countUp(stage.querySelector('.w-num'), c.value);
      } else {
        stage.innerHTML = `<div class="w-card panel w-title w-in1">${face(t.id, 'r-legendaer')}<p class="w-label">${esc(data.name)}, ${year}</p><div class="w-num w-name">${esc(t.title)}</div>`
          + `<p class="w-note">${esc(t.line)}</p><div class="w-buttons"><button class="w-share primary">Teilen</button><button class="w-done">Fertig</button></div></div>`;
        sfx.play('levelup'); haptic([30, 40, 60]);
        stage.querySelector('.w-done').addEventListener('click', close);
        stage.querySelector('.w-share').addEventListener('click', async e => {
          e.currentTarget.disabled = true;
          try { toast(await shareWrapped(data, year)); } catch (err) { console.warn('Wrapped teilen', err); toast('Das Bild ließ sich nicht erzeugen.'); }
          const b = stage.querySelector('.w-share'); if (b) b.disabled = false;
        });
      }
    }
    el.querySelector('.w-close').addEventListener('click', close);
    stage.addEventListener('click', e => { if (!e.target.closest('button') && i < pages.length - 1) show(i + 1); });
    show(0);
  });
}
// Bild fürs Teilen: 720×960, Pixel-Kneipe (Filz, Holzbalken, Papier), echtes Gesicht des Titel-Rüthers ohne Glättung
export async function wrappedCanvas(data, year) {
  const W = 720, H = 960, cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), c = cv.getContext('2d');
  const INK = '#1E2A22', PAPER = '#F4E8C8', GOLD = '#F2C94C', px = '"Pixelify Sans", ui-monospace, monospace';
  c.imageSmoothingEnabled = false;
  c.fillStyle = '#2F6B4F'; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(31, 74, 54, .6)';
  for (let y = 0; y < H; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < W; x += 16) c.fillRect(x, y, 4, 4); // Filz-Dither
  c.fillStyle = '#5A3A1E'; c.fillRect(0, 0, W, 132); c.fillStyle = '#3D2612'; c.fillRect(0, 124, W, 8); c.fillStyle = INK; c.fillRect(0, 132, W, 6);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const text = (s, x, y, font, col, shadow = INK) => { c.font = font; if (shadow) { c.fillStyle = shadow; c.fillText(s, x + 4, y + 4); } c.fillStyle = col; c.fillText(s, x, y); };
  text(`Rüther Wrapped ${year}`, W / 2, 68, `700 58px ${px}`, PAPER);
  // Gesicht im goldenen Rahmen
  const img = new Image();
  img.src = `sprites/${data.title.id}.png`;
  try { await img.decode(); } catch { /* ohne Gesicht weiter */ }
  const S = 288, fx = (W - S) / 2, fy = 176;
  c.fillStyle = INK; c.fillRect(fx - 18, fy - 18, S + 36, S + 36); c.fillStyle = GOLD; c.fillRect(fx - 12, fy - 12, S + 24, S + 24); c.fillStyle = INK; c.fillRect(fx, fy, S, S);
  if (img.naturalWidth) c.drawImage(img, fx, fy, S, S);
  text(data.title.title, W / 2, 530, `700 56px ${px}`, GOLD);
  text(`${data.name} · Trainer Lv. ${data.level}`, W / 2, 590, `700 30px ${px}`, PAPER);
  // Papierzettel mit vier Zahlen
  c.fillStyle = INK; c.fillRect(60, 636, W - 120, 252); c.fillStyle = PAPER; c.fillRect(66, 642, W - 132, 240);
  const by = Object.fromEntries(data.cards.map(k => [k.id, k]));
  ['catches', 'arena', 'quests', 'sats'].map(id => by[id]).filter(Boolean).forEach((k, n) => {
    const y = 678 + n * 56;
    c.textAlign = 'left'; text(k.label + (k.since ? ' (seit dem Update)' : ''), 92, y, `700 26px ${px}`, INK, null);
    c.textAlign = 'right'; text(fmt(k.value), W - 92, y, `700 34px ${px}`, '#B03B2B', null);
  });
  c.textAlign = 'center'; text('Rüther GO', W / 2, 924, `700 28px ${px}`, PAPER);
  return cv;
}
// Teilen als Datei über den Teilen-Dialog, sonst Herunterladen. Gibt den Hinweis für den Toast zurück.
export async function shareWrapped(data, year) {
  const cv = await wrappedCanvas(data, year);
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  if (!blob) throw new Error('kein Bild');
  const name = `ruether-wrapped-${year}.png`, file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: `Rüther Wrapped ${year}`, text: `${data.title.title}. Mein Jahr bei Rüther GO.` }); return 'Geteilt.'; }
    catch (e) { if (e?.name === 'AbortError') return 'Teilen abgebrochen.'; } // sonst: herunterladen
  }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  return 'Bild gespeichert.';
}

// ---------- Bleigießen ----------
// cast() -> Guss von heute (js/silvester.js castBlei über app.js, dort wird gespeichert) oder null. Löst auf, wenn geschlossen.
const MELT_MS = 2600;
export function openBlei(host, { cast } = {}) {
  return new Promise(resolve => {
    const el = overlay(host, 'ny-blei', `<button class="b-close" aria-label="Schließen">×</button><h2>Bleigießen</h2>
      <div class="b-stage"><i class="b-candle"></i><i class="b-flame"></i><div class="b-spoon"><i class="b-lead"></i></div><i class="b-bowl-rim"></i><div class="b-bowl"><div class="b-water"></div><div class="b-shape"></div></div><i class="b-stream"></i><i class="b-steam"></i></div>
      <div class="bar b-bar"><div class="fill"></div></div>
      <p class="b-text">Halte den Löffel über die Kerze, bis das Blei geschmolzen ist.</p>
      <button class="b-hold primary">Gedrückt halten</button>
      <div class="b-result hidden"></div>`);
    const $ = q => el.querySelector(q), hold = $('.b-hold'), fill = $('.b-bar .fill'), stage = $('.b-stage');
    let p = 0, down = false, timer = 0, state = 'melt';
    const close = () => { clearInterval(timer); el.remove(); resolve(); };
    $('.b-close').addEventListener('click', close);
    const set = () => { fill.style.width = `${Math.round(p * 100)}%`; stage.style.setProperty('--melt', p.toFixed(2)); stage.classList.toggle('hot', down); };
    function pour() {
      state = 'pour'; clearInterval(timer);
      const b = cast?.();
      if (!b) return close();
      hold.disabled = true; stage.classList.remove('hot'); stage.classList.add('pour');
      sfx.play('gas'); haptic([30, 30, 80]);
      $('.b-text').textContent = 'Ins Wasser damit …';
      setTimeout(() => {
        if (!el.isConnected) return;
        const c = (BLEI_N - 1) / 2;
        const cells = b.shape.flatMap((row, y) => row.map((v, x) => `<i${v ? ` class="on" style="--d:${Math.round(Math.hypot(x - c, y - c) * 70)}ms"` : ''}></i>`)).join('');
        $('.b-shape').innerHTML = cells; // erst klein im Wasser, in der Ergebniskarte dann groß
        stage.classList.add('cast');
        sfx.play('quest');
        const r = RUETHER_BY_ID[b.r];
        $('.b-text').classList.add('hidden'); $('.b-bar').classList.add('hidden');
        const res = $('.b-result');
        res.innerHTML = `<div class="b-big">${cells}</div><div><div class="b-who">${face(b.r)}<b>Das Blei zeigt: ${esc(r.name)}</b></div><p>${esc(b.line)}</p><p class="b-bonus">${ico('coin', 'ico-in')}Heute ${BLEI_PCT} % mehr auf jede Sats-Belohnung.</p></div>`;
        res.classList.remove('hidden');
        hold.textContent = 'Fertig'; hold.disabled = false; state = 'done';
      }, reduced() ? 100 : 1500); // nach Strahl und Dampf
    }
    const start = e => { if (state !== 'melt') return; e.preventDefault(); down = true; };
    const stop = () => { down = false; };
    hold.addEventListener('pointerdown', start);
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) hold.addEventListener(t, stop);
    hold.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') start(e); });
    hold.addEventListener('keyup', stop);
    hold.addEventListener('click', () => { if (state === 'done') close(); });
    hold.addEventListener('contextmenu', e => e.preventDefault()); // langes Drücken öffnet sonst das Menü
    timer = setInterval(() => { // loslassen kühlt langsam ab
      if (state !== 'melt') return;
      const before = p;
      p = Math.min(1, Math.max(0, p + (down ? 50 / MELT_MS : -50 / (MELT_MS * 3))));
      if (down && Math.floor(p * 8) !== Math.floor(before * 8)) haptic(10);
      set();
      if (p >= 1) pour();
    }, 50);
    set();
  });
}
