// Rüther GO × Wall Street: der Screen „Rüther-Aktien“ (Depot, Handel, Ticker, Insider-Brief, Depot-Rangliste) und die Glockenszene.
// depotHtml, glockeHtml und handeln sind rein (Tests in Node); DOM nur in screen.mount/show, die der Rahmen im Browser aufruft.
import * as A from './aktien.js';

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const sats = n => `${A.fmt(n)} Sats`;
const plus = n => `${n < 0 ? '−' : '+'}${A.fmt(Math.abs(n))}`;
const dir = n => (n < 0 ? 'm01b-down' : 'm01b-up');
const FACES = ['christian', 'hildegard', 'micha', 'ramona']; // dazu Viktor an der Glocke

// Kursverlauf der letzten 24 Stunden als Balken (Höhe relativ zwischen Tief und Hoch)
function chart(id, t) {
  const v = A.verlauf(id, t), lo = Math.min(...v), hi = Math.max(...v);
  return `<div class="m01b-chart ${dir(v.at(-1) - v[0])}" aria-hidden="true">${v.map(p => `<i style="height:${20 + Math.round(80 * (hi > lo ? (p - lo) / (hi - lo) : 0.5))}%"></i>`).join('')}</div>`;
}
const knopf = (act, n, label, aus, id = '') => `<button data-act="${act}" data-n="${n}"${id ? ` data-id="${id}"` : ''}${aus ? ' disabled' : ''}>${label}</button>`;

function titelHtml(T, s, t, guthaben) {
  const k = A.kurs(T.id, t), w = A.wechsel(T.id, t), p = s.pos[T.id], wert = p.n * k, voll = p.n >= A.LIMIT, arm = guthaben < k + A.gebuehr(k);
  const sh = s.short, shWert = A.shortWert(s, t);
  return `<div class="m01b-titel panel thin" data-titel="${T.id}">
    <img class="m01b-face" src="sprites/${T.ruether}.png" alt="">
    <div class="m01b-name"><b>${T.id}</b><span class="sub">${esc(T.name)}</span></div>
    ${chart(T.id, t)}
    <div class="m01b-kurs"><b>${A.fmt(k)}</b><span class="m01b-w ${dir(w)}">${A.pct(w, 1)}</span></div>
    <p class="m01b-bestand sub">${p.n ? `Im Depot: ${p.n} Stück · Wert ${sats(wert)} · <span class="${dir(wert - p.ek)}">${plus(wert - p.ek)}</span>` : 'Nicht im Depot.'}</p>
    <div class="m01b-knoepfe">${knopf('kauf', 1, 'Kaufen 1', voll || arm, T.id)}${knopf('kauf', 10, 'Kaufen 10', voll || arm, T.id)}${knopf('verkauf', 1, 'Verkaufen 1', !p.n, T.id)}${knopf('verkauf', A.LIMIT, 'Alles', !p.n, T.id)}</div>
    ${T.short ? `<p class="m01b-bestand sub">${sh.n ? `Leer verkauft: ${sh.n} Stück · Sicherheit ${sats(sh.ek)} · <span class="${dir(shWert - sh.ek)}">${plus(shWert - sh.ek)}</span>` : 'Leerverkauf, nur bei VIKT: Fällt sein Kurs, verdienst du. Verdoppelt er sich, ist die Sicherheit weg.'}</p>
    <div class="m01b-knoepfe m01b-drei">${knopf('short', 1, 'Leerverkaufen 1', sh.n >= A.LIMIT || arm)}${knopf('short', 10, 'Leerverkaufen 10', sh.n >= A.LIMIT || arm)}${knopf('deck', A.LIMIT, 'Eindecken', !sh.n)}</div>` : ''}
  </div>`;
}

function briefHtml(s, t) {
  const stand = A.briefStand(s, t);
  if (stand === 'zu') return '';
  const zeilen = stand === 'gelesen' ? A.briefTipps(A.tagKey(t)).map(x => { const jetzt = A.kurs(x.id, t), w = (x.tipp / jetzt - 1) * 100; return `<li><b>${x.id}</b> morgen um 12 Uhr: ${A.fmt(x.tipp)} <span class="m01b-w ${dir(w)}">${A.pct(w, 1)}</span></li>`; }).join('') : '';
  return `<div class="m01b-brief panel thin"><img class="m01b-face" src="sprites/moshe.png" alt=""><div><b>Wall-Street-Insider-Brief</b>
    ${zeilen ? `<ul>${zeilen}</ul><p class="sub">Ausgabe von heute. Ohne Gewähr. Rückgabe ausgeschlossen.</p>` : `<p class="sub">Der Kurs von morgen, heute schon. Moshe verkauft ihn im Shop für ${sats(A.BRIEF)}.</p>`}</div></div>`;
}

// Depot-Rangliste aus der Online-Welt (sync-Feld depot); ohne Online-Welt nur die eigene Zeile
function rangHtml(api, wert) {
  const ps = api.online.players().filter(p => p.me || Number.isFinite(p.x?.depot)).map(p => ({ name: p.nickname || '?', depot: p.me ? wert : p.x.depot, me: !!p.me }));
  if (!ps.some(p => p.me)) ps.push({ name: api.nickname() || 'Du', depot: wert, me: true });
  ps.sort((a, b) => b.depot - a.depot);
  return `<div class="m01b-rang panel thin"><b>Depot-Rangliste</b><ol>${ps.slice(0, 10).map(p => `<li${p.me ? ' class="me"' : ''}><span>${esc(p.name)}</span><span>${sats(p.depot)}</span></li>`).join('')}</ol></div>`;
}

export function depotHtml(api) {
  const s = api.state, t = api.now(), guthaben = api.sats.get();
  if (s.aus || !A.offen(t)) return `<div class="m01b-kopf panel"><b>Die Börse ist geschlossen.</b><p class="sub">${s.aus ? `Dein Depot wurde zum Schlusskurs ausgezahlt: ${sats(s.ausSats)}.` : 'Gehandelt wird vom 7. bis zum 31. Januar.'}</p></div>`;
  const wert = A.depotwert(s, t), gv = wert - A.einstand(s) + s.real, news = A.newsBis(t);
  return `<div class="m01b-kopf panel">
      <div class="m01b-zahlen"><span><b>${sats(wert)}</b><small>Depotwert</small></span><span class="${dir(gv)}"><b>${plus(gv)}</b><small>Gewinn</small></span><span><b>${sats(guthaben)}</b><small>Guthaben</small></span></div>
      <p class="sub">1 % Gebühr je Kauf und Verkauf. Höchstens ${A.LIMIT} Stück je Titel. Die Börse schließt am 31.1. um Mitternacht, dann wird alles zum Schlusskurs ausgezahlt.</p>
    </div>
    <div class="m01b-news panel thin"><b>Ticker</b>${news.length ? news.map(n => `<p>${esc(A.newsText(n))}</p>`).join('') : '<p class="sub">Ruhiger Handel. Noch.</p>'}</div>
    ${A.TITEL.map(T => titelHtml(T, s, t, guthaben)).join('')}
    ${briefHtml(s, t)}
    ${rangHtml(api, wert)}`;
}

// Ein Knopf im Depot: führt das Geschäft aus, meldet es, speichert. → Ergebnis des Geschäfts
const NEIN = { zu: 'Die Börse ist geschlossen.', limit: `Mehr als ${A.LIMIT} Stück je Titel erlaubt die Börsenaufsicht nicht.`, sats: 'Dafür reichen deine Sats nicht.', nichts: 'Davon hast du nichts im Depot.' };
export function handeln(api, { act, id, n }) {
  n = Number(n);
  const r = act === 'kauf' ? A.kaufen(api, id, n) : act === 'verkauf' ? A.verkaufen(api, id, n) : act === 'short' ? A.leerverkaufen(api, n) : act === 'deck' ? A.eindecken(api, n) : null;
  if (!r) return null;
  if (!r.ok) { api.toast(NEIN[r.reason] || 'Das geht gerade nicht.'); return r; }
  const text = act === 'kauf' ? `${r.n} ${id} gekauft: −${sats(r.wert + r.geb)}`
    : act === 'verkauf' ? `${r.n} ${id} verkauft: +${sats(r.wert - r.geb)} (${plus(r.gewinn)})`
    : act === 'short' ? `${r.n} VIKT leer verkauft. Sicherheit: ${sats(r.wert)}`
    : `Eingedeckt: +${sats(r.zurueck - r.geb)} (${plus(r.gewinn)})${r.gewinn > 0 ? '. Gegen Viktor gewettet und gewonnen.' : ''}`;
  api.toast(text, { icon: 'coin', kind: 'sats' });
  api.sfx(act === 'kauf' || act === 'short' ? 'click' : 'coin');
  api.save();
  return r;
}

// ---------- Finale am 31.1.: die Glockenszene (Popup des Rahmens) ----------
// Alle Rüther mit echtem Gesicht auf dem Balkon, Viktor läutet, Konfetti aus Aktienzertifikaten.
export const glockeHtml = () => `<div class="m01b-glocke">
    <div class="m01b-konfetti" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="left:${4 + ((i * 37) % 92)}%;animation-delay:${-(i * 0.37).toFixed(2)}s"></i>`).join('')}</div>
    <img class="m01b-bell" src="art/jahr/m01-wallstreet/b/glocke.png" alt="">
    <div class="m01b-balkon">${FACES.slice(0, 2).map(f => `<img src="sprites/${f}.png" alt="">`).join('')}<img class="m01b-viktor" src="sprites/viktor.png" alt="Viktor">${FACES.slice(2).map(f => `<img src="sprites/${f}.png" alt="">`).join('')}</div>
  </div>
  <p>Viktor hat es geschafft: Er steht nicht mehr vor der Börse, er steht oben und läutet die Glocke. Alle Kurse springen.</p>
  <p class="sub">Die Börse schließt heute um Mitternacht. Dann wird dein Depot zum Schlusskurs in Sats ausgezahlt.</p>`;

let root = null, gezeichnet = -1;
export const screen = {
  title: 'Rüther-Aktien',
  mount(el, api) {
    if (root === el) return; // schon eingehängt: kein zweiter Zuhörer, sonst handelte ein Tipp doppelt
    root = el;
    el.addEventListener('click', e => { const b = e.target.closest('button[data-act]'); if (!b || b.disabled) return; handeln(api, b.dataset); screen.show(api); });
  },
  show(api) { if (!root) return; const top = root.scrollTop; gezeichnet = A.stunde(api.now()); root.innerHTML = depotHtml(api); root.scrollTop = top; },
  // Sekundentakt: zur vollen Stunde gibt es neue Kurse; nur neu zeichnen, wenn der Screen gerade zu sehen ist
  stunde(api) { if (root?.offsetParent && gezeichnet !== A.stunde(api.now())) screen.show(api); },
};
