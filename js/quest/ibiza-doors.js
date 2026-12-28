// v25: Tür-Editor der Ibiza-Vorschau. Sebi kennt das Hotel, die echten Ein- und Ausgänge stehen in keiner Quelle: Er tippt sie hier
// direkt auf der Karte ein (außen und in den Innenkarten). Die Liste bleibt auf dem Gerät (localStorage) und wird als Text kopiert,
// den tools/ibiza/doors_user.json aufnimmt. Kein Spielinhalt: nur in den Vorschau-Karten (mission.id beginnt mit "ibiza").
const KEY = 'ruether-go-ibiza-tueren';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const mapOf = mission => (mission?.id === 'ibiza-preview' ? 'out' : mission?.id?.startsWith('ibiza-') ? mission.id.slice(6) : null);
export function loadDoors(store = globalThis.localStorage) {
  try { const a = JSON.parse(store?.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter(d => d && typeof d.map === 'string' && Number.isFinite(d.x) && Number.isFinite(d.y)) : []; } catch { return []; }
}
export const exportDoors = list => `RUETHER-TUEREN 1\n${JSON.stringify(list.map(d => ({ map: d.map, x: d.x, y: d.y, to: d.to, ...(d.note ? { note: d.note } : {}) })))}`;

export function doorEditor({ root, getMission, toast }) {
  let list = loadDoors(), active = false, pick = null, rooms = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* voll oder gesperrt: Liste bleibt bis zum Schließen */ } };
  const panel = Object.assign(document.createElement('div'), { className: 'q-doors hidden' });
  root.appendChild(panel);
  const map = () => mapOf(getMission());
  const nameOf = id => (id === 'out' ? 'nach draußen' : id === '-' ? 'keine Tür (entfernen)' : rooms?.[id]?.name || id);
  async function names() {
    if (!rooms) { try { rooms = (await import('./ibiza.js')).INTERIORS; } catch { rooms = {}; } }
    return rooms;
  }
  function render() {
    const m = map(), mine = list.map((d, i) => [d, i]).filter(([d]) => d.map === m);
    const opts = [...(m === 'out' ? [] : [['out', 'nach draußen']]), ...Object.entries(rooms || {}).filter(([id]) => id !== m).map(([id, r]) => [id, r.name]).sort((a, b) => a[1].localeCompare(b[1], 'de')), ['-', '✕ hier ist keine Tür (entfernen)']];
    panel.innerHTML = `<div class="q-doors-head"><b>Türen einzeichnen</b><span>${esc(m === 'out' ? 'Außenkarte' : rooms?.[m]?.name || m || '')}</span><button data-a="close" aria-label="Schließen">×</button></div>
      ${pick ? `<div class="q-doors-pick"><span>Feld ${pick.x}/${pick.y} · wohin führt die Tür?</span>
        <select class="q-doors-to">${opts.map(([id, n]) => `<option value="${esc(id)}">${esc(n)}</option>`).join('')}</select>
        <input class="q-doors-note" maxlength="80" placeholder="Notiz (optional)">
        <div class="q-doors-row"><button data-a="set" class="primary">Tür setzen</button><button data-a="cancel">Abbrechen</button></div></div>`
    : '<p class="q-doors-hint">Karte verschieben wie gewohnt. Ein Feld antippen, an dem eine Tür ist (oder eine falsche steht).</p>'}
      <ol class="q-doors-list">${mine.map(([d, i], k) => `<li><span>${k + 1}. ${d.x}/${d.y} → ${esc(nameOf(d.to))}${d.note ? ` · ${esc(d.note)}` : ''}</span><button data-a="del" data-i="${i}" aria-label="Löschen">×</button></li>`).join('')}</ol>
      <div class="q-doors-row"><button data-a="copy" class="primary">Alle kopieren (${list.length})</button><button data-a="clear">Alle löschen</button></div>
      <textarea class="q-doors-out hidden" readonly rows="3"></textarea>`;
  }
  panel.addEventListener('click', async e => {
    const b = e.target.closest('button[data-a]');
    if (!b) return;
    const a = b.dataset.a;
    if (a === 'close') return api.toggle(false);
    if (a === 'cancel') pick = null;
    if (a === 'set' && pick) {
      list.push({ map: map(), x: pick.x, y: pick.y, to: panel.querySelector('.q-doors-to').value, note: panel.querySelector('.q-doors-note').value.trim() });
      pick = null; save();
    }
    if (a === 'del') { list.splice(+b.dataset.i, 1); save(); }
    if (a === 'clear') { if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Wirklich alle löschen?'; return; } list = []; save(); }
    if (a === 'copy') {
      const t = exportDoors(list);
      let ok = false;
      try { await navigator.clipboard.writeText(t); ok = true; } catch { /* kein Zugriff auf die Zwischenablage: Textfeld zum Markieren */ }
      render();
      const out = panel.querySelector('.q-doors-out');
      out.value = t; out.classList.remove('hidden');
      if (!ok) { out.focus(); out.select(); }
      toast?.(ok ? 'Türliste kopiert. Im Chat einfügen.' : 'Text markiert: kopieren und im Chat einfügen.');
      return;
    }
    render();
  });
  const api = {
    get active() { return active; },
    async toggle(on = !active) {
      active = on && !!map(); pick = null;
      if (active) await names();
      panel.classList.toggle('hidden', !active);
      if (active) render();
      return active;
    },
    // Tipp im Editor: Feld merken, Auswahl zeigen
    tap(tx, ty) { pick = { x: Math.floor(tx), y: Math.floor(ty) }; render(); },
    refresh() { if (active) { pick = null; render(); } },
    // Marken der eingezeichneten Türen dieser Karte (Bildschirmkoordinaten über toScreen(Feld x, Feld y))
    draw(g, toScreen, tile) {
      const m = map();
      if (!m) return;
      const mine = list.filter(d => d.map === m);
      if (!active && !mine.length) return;
      g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 12px sans-serif';
      mine.forEach((d, k) => {
        const p = toScreen(d.x + 0.5, d.y + 0.5), r = Math.max(9, tile * 0.5);
        g.beginPath(); g.arc(p.x, p.y, r, 0, 2 * Math.PI); g.fillStyle = d.to === '-' ? 'rgba(200,40,40,.9)' : 'rgba(30,150,70,.9)'; g.fill();
        g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.fillText(d.to === '-' ? '✕' : String(k + 1), p.x, p.y + 0.5);
      });
      if (active && pick) { const p = toScreen(pick.x, pick.y), s = tile; g.lineWidth = 3; g.strokeStyle = '#ffd23f'; g.strokeRect(p.x, p.y, s, s); }
      g.restore();
    },
  };
  return api;
}

// v28: Draußen sind die Türen unsichtbar. Ein Tipp auf ein Gebäude schickt die Figuren zur nächsten Tür dieses Gebäudes.
// tiles = Feldzeichen der Karte ('#' = Gebäude), doors = [{ x, y, … }] (Türfelder). Ergebnis: Funktion (tx, ty) →
// Tür (die dem Tipp nächste dieses Gebäudes) | null (Gebäude ohne Eingang in der Nähe) | undefined (kein Gebäude).
// Das Türfeld selbst ist kein Gebäudefeld, aber dort ist der Torbogen gezeichnet: Ein Tipp genau darauf meint diese Tür.
// Die 45 Felder Reichweite sind am Resort gemessen (2,5 m je Feld, gut 110 m). tippWeite(massstab) = dieselbe Strecke auf einer Karte in
// anderem Maßstab (Meter je Feld): 45 × 2,5 / massstab. Ohne Angabe bleibt es bei 45 (docs/park/rahmen-entwurf.md, Punkt 4 „Grenzen“).
export const tippWeite = massstab => (massstab > 0 ? 45 * 2.5 / massstab : 45);
export function buildingDoors(tiles, w, h, doors, reach = 45) {
  const comp = new Int32Array(w * h), by = new Map();
  let n = 0;
  for (let s = 0; s < w * h; s++) { // zusammenhängende Gebäudefelder durchnummerieren
    if (tiles[s] !== '#' || comp[s]) continue;
    const q = [s]; comp[s] = ++n;
    while (q.length) {
      const i = q.pop(), x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && !comp[j] && tiles[j] === '#') { comp[j] = n; q.push(j); }
    }
  }
  for (const d of doors) { // eine Tür gehört zum nächsten Gebäudefeld im Umkreis von 3 Feldern
    let best = 0, bd = 1e9;
    for (let y = Math.max(0, d.y - 3); y <= Math.min(h - 1, d.y + 3); y++) for (let x = Math.max(0, d.x - 3); x <= Math.min(w - 1, d.x + 3); x++) {
      const c = comp[y * w + x], dd = Math.hypot(x - d.x, y - d.y);
      if (c && dd < bd) { bd = dd; best = c; }
    }
    if (best) by.set(best, [...(by.get(best) || []), d]);
  }
  return (tx, ty) => {
    const hier = doors.find(d => d.x === tx && d.y === ty);
    if (hier) return hier;
    const c = tx >= 0 && ty >= 0 && tx < w && ty < h ? comp[ty * w + tx] : 0;
    if (!c) return undefined;
    let best = null, bd = reach; // der Kartenrand hängt mit Gebäuden zusammen: weiter als reach Felder ist kein Eingang „dieses“ Gebäudes
    for (const d of by.get(c) || []) { const dd = Math.hypot(d.x - tx, d.y - ty); if (dd < bd) { bd = dd; best = d; } }
    return best;
  };
}
