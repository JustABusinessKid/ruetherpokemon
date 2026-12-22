// Lichterkrieg mit den Rubberts: der Screen „Lichterduell“ (welt.js system.screen). Agent B. DOM nur in mount/show/auffrischen.
// Zeigt beide Häuser nebeneinander mit ihrem Stand, was die Rubberts heute nachlegen, die eigene Deko mit „Aufhängen“, den Beitrag
// je Spieler und die letzten Wertungen. Nichts aus der Zukunft: Ergebnis und Stromrechnung stehen erst da, wenn sie gebucht sind.
import * as D from './duell.js';
import { sicht, lese, haengen, lage, namen } from './system.js';

const P = 'art/jahr/m12-lichterkrieg/b/';
const fmt = n => n.toLocaleString('de-DE');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function html(api) {
  const st = lese(api), v = sicht(api, st), e = st.ende, w = e || v.jetzt, vorn = e ? e.sieger : w.vorn, l = lage(api);
  const seite = (wer, name, n) => `<div class="m12b-seite${vorn === wer ? ' vorn' : ''}"><img class="m12b-haus${n > 0 ? ' an' : ''}" src="${P}haus-${wer}-${D.hausStufe(n)}.png" alt="">
      <b>${name}</b><span>${fmt(n)} Lichter</span></div>`;
  const kann = v.da && v.offen && !e;
  const sorte = k => {
    const X = D.DEKO[k], n = st.lager[k];
    return `<div class="m12b-sorte"><img src="${P}deko-${k}.png" alt=""><div class="m12b-meta"><b>${n} ${n === 1 ? X.name : X.viele}</b>
        <span class="sub">${X.lichter} Lichter je Stück · am Haus hängen ${fmt(v.F.sum[k])}</span><span class="sub">${esc(X.woher)}</span></div>
      <button class="m12b-go" data-haengen="${k}" ${kann && n > 0 ? '' : 'disabled'}>Aufhängen</button></div>`;
  };
  const liste = D.rang(v.F, namen(api)), tage = v.da ? D.verlauf(v.F, D.ltag(v.t) - 1) : [];
  const heute = e || !v.offen ? '' : `<span class="sub">Heute aufgehängt: ${fmt(w.heute)} Lichter. Die Rubberts legen heute ${fmt(w.nach)} nach (Stufe ${w.stufe}: ${esc(D.STUFEN[w.stufe - 1].name)}).</span>
      <span class="sub">Je mehr ihr an einem Tag aufhängt, desto mehr legen sie nach. Gezählt wird jeden Abend um 18 Uhr. Wer am 23.12. vorne liegt, gewinnt den Lichterkrieg.</span>`;
  const q = st.rechnung;
  return `<div class="m12b-strasse">${seite('h', 'Hildegards Haus', w.h)}<i class="m12b-gegen">gegen</i>${seite('r', 'Die Rubberts', w.r)}</div>
    <div class="m12b-kopf panel"><b>${esc(l.text)}</b>${heute}
      ${e ? `<span class="sub">Endstand vom 23.12.: ${fmt(e.h)} zu ${fmt(e.r)}.</span>` : ''}</div>
    ${e ? '' : `<h3 class="section-title">Deine Deko</h3>
    <div class="m12b-lager panel thin">${D.IDS.map(sorte).join('')}
      <button class="m12b-go primary" data-haengen="alle" ${kann && D.lichter(st.lager) > 0 ? '' : 'disabled'}>Alles aufhängen</button>
      <p class="sub">Deko gibt es nur fürs Spielen, nie für Sats.</p></div>`}
    <h3 class="section-title">Wer hat mehr aufgehängt</h3>
    <div class="m12b-rang panel thin">${liste.length ? liste.map(r => `<div class="m12b-zeile${r.id === v.ich ? ' ich' : ''}"><b>${esc(r.name)}</b><span>${fmt(r.lichter)} Lichter</span></div>`).join('')
      : '<p class="sub">Noch hängt nichts an Hildegards Haus.</p>'}</div>
    ${tage.length ? `<h3 class="section-title">Lichtwertungen</h3>
    <div class="m12b-rang panel thin">${tage.map(t => `<div class="m12b-zeile${t.vorn === 'h' ? ' ich' : ''}"><b>${D.datumOf(t.tag)}</b><span>Hildegard ${fmt(t.h)} · Rubberts ${fmt(t.r)}</span></div>`).join('')}</div>` : ''}
    ${st.bescheide ? `<div class="m12b-stefan-zeile panel thin"><img src="${P}icon-bescheid.png" alt=""><span class="sub">Steuerbescheide von Stefan: ${st.bescheide}. Statt Geschenken.</span></div>` : ''}
    ${q && q.lichter > 0 ? `<div class="m12b-stefan-zeile panel thin"><img src="${P}icon-bescheid.png" alt=""><span class="sub">Stromrechnung vom 2.1.: ${fmt(q.lichter)} Lichter, bezahlt ${fmt(q.bezahlt)} Sats.</span></div>` : ''}`;
}

let el = null, sig = '';
function zeichnen(api, nurNeu = false) {
  const h = html(api);
  if (nurNeu && h === sig) return;
  sig = h; el.innerHTML = h;
}
export const screen = {
  title: 'Lichterduell',
  mount(node, api) {
    node.innerHTML = '<div class="m12b-duell"></div>';
    el = node.firstChild; sig = '';
    el.addEventListener('click', async e => {
      const b = e.target.closest('button[data-haengen]');
      if (!b || b.disabled) return;
      b.disabled = true; api.sfx('click');
      const r = await haengen(api, b.dataset.haengen === 'alle' ? D.IDS : [b.dataset.haengen]);
      if (r.ok) { api.sfx('levelup'); api.haptic([40, 60, 80]); }
      api.toast(r.ok ? r.text : r.grund, { icon: r.ok ? 'star' : 'lock' });
      if (el?.isConnected) zeichnen(api);
    });
  },
  show(api) { zeichnen(api); },
};
// Sekundentakt (welt.js system.tick): neu zeichnen, wenn der Screen offen ist und sich etwas geändert hat
export function auffrischen(api) { if (el?.isConnected && el.offsetParent) zeichnen(api, true); }
