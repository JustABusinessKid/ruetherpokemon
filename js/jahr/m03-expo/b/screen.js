// Rabino Expo: der Screen „Masterclass“ des Monats (welt.js system.screen) mit drei Reitern: Stundenplan, Downline, Zertifikat.
// Dazu die beiden Szenen (Anruf aus Zypern, Moshe rennt zum Flughafen). Die HTML-Bauer sind rein (Text aus api), DOM nur in
// mount/show und beim Zertifikat-Bild. Der Stundenplan nennt nichts aus der Zukunft: kommende Module ohne Guru und ohne Inhalt.
import { RUETHER_BY_ID, RARITY_BY_ID, RARITIES } from '../../../data.js';
import { skinClass } from '../../../ext.js';
import { datum } from '../../kern.js';
import { MODULE, PLAETZE, KOLLAPS, modulOf, faktor, satz, topf, ausblick, lage, rekrutieren, aussteigen } from './downline.js';
import { GURUS, BILDER, STAENDE, MODUL_MISSIONEN, moduleFertig, titelText, titelOf, EBOOKS } from './plan.js';

const A = 'art/jahr/m03-expo/b/';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => n.toLocaleString('de-DE');
const uhr = t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const kopf = i => `<div class="frame r-${i.rarity}${skinClass(i.skin, i.id)}"><img src="sprites/${i.id}.png" alt=""><span class="shine"></span></div>`;
const TABS = [['plan', 'Stundenplan'], ['downline', 'Downline'], ['zert', 'Zertifikat']];
let tab = 'plan', wahl = false, cur = null, body = null;
export const zeigeTab = id => { tab = TABS.some(t => t[0] === id) ? id : 'plan'; wahl = false; };

// ---------- Stundenplan ----------
export function planHtml(api) {
  const t = +api.now(), n = modulOf(t), books = api.inv.get('ebook'), tt = titelText(titelOf(api.inv.get, api.done));
  const zeile = (from, i) => {
    if (i > n) return `<div class="m03b-modul panel thin locked"><div class="jahr-meta"><b>Modul ${i + 1}</b><span class="sub">ab ${datum(from)} · wird noch aufgezeichnet</span></div></div>`;
    const k = MODUL_MISSIONEN[i].filter(id => api.done(id)).length, a = api.arena(STAENDE[i]);
    return `<div class="m03b-modul panel thin${k === 2 ? ' done' : ''}"><img class="m03b-guru" src="${BILDER[i]}" alt="">
      <div class="jahr-meta"><b>Modul ${i + 1}: ${esc(GURUS[i])}</b><span class="sub">seit ${datum(from)} · Missionen ${k} von 2${k === 2 ? ' · abgeschlossen' : ''}</span>
      <span class="sub">Stand auf der Expo: ${a.mastered ? 'gemeistert' : `Lv. ${a.level} von 5`}</span></div></div>`;
  };
  return `<div class="m03b-kopf panel"><img src="sprites/moshe.png" alt=""><div class="jahr-meta"><b>In 4 Wochen zum Millionär</b>
      <span class="sub">Das Webinar ist gratis. Alle Missionen und Stände sind frei. Zu kaufen gibt es nur die Upsells im Shop.</span>${tt ? `<span class="m03b-titel">${esc(tt)}</span>` : ''}</div></div>
    ${MODULE.map(zeile).join('')}
    ${api.z.tag?.finale ? '<p class="m03b-hinweis">Heute: Abschluss auf der großen Bühne. Boss-Rush mit allen vier Dozenten.</p>' : ''}
    ${books ? `<p class="hint">Deine Bibliothek: ${books} ${books === 1 ? 'wertloses E-Book' : 'wertlose E-Books'}. Zuletzt: „${esc(EBOOKS[(books - 1) % EBOOKS.length])}“.</p>` : ''}
    ${api.inv.get('kristall') ? '<p class="hint">Kleingedrucktes zum Erfolgs-Mindset-Kristall: Die Angabe „+50 %“ ist ein Mindset. Gemessen: +1 %.</p>' : ''}`;
}

// ---------- Downline ----------
export function downlineHtml(api) {
  const s = api.state, t = +api.now(), l = lage(s, api.z, t), box = api.box(), by = Object.fromEntries(box.map(i => [i.uid, i]));
  const moshe = text => `<div class="m03b-kopf panel"><img src="sprites/moshe.png" alt=""><div class="jahr-meta"><b>Deine Downline</b><span class="sub">${text}</span></div></div>`;
  if (l === 'raus') return moshe(`Du bist raus. Ausgezahlt: <b>${fmt(s.raus.sats)} Sats</b> für ${s.raus.n} Rüther. Alle sind wieder frei.`)
    + `<p class="hint">${t >= KOLLAPS ? 'Die Pyramide ist inzwischen zusammengebrochen. Du warst rechtzeitig.' : 'Wieder einsteigen geht nicht. Moshe ist nachtragend.'}</p>`;
  if (l === 'kollaps') return moshe(`Zusammengebrochen am ${datum(tagText(s.kollaps.t))} Deine angesparte Provision ist weg: <b>${fmt(s.kollaps.sats)} Sats</b>.`)
    + `<p class="hint">Deine ${s.kollaps.n} Rüther sind zurück. Rabino Empire ist vorübergehend nicht erreichbar.</p>`;
  if (l === 'zu') return moshe('Die Pyramide ist zusammengebrochen. Du warst nie drin.') + '<p class="hint">Vernünftig. Sagt dir nur keiner.</p>';
  const platz = k => { const m = s.mit[k]; return m ? `<div class="m03b-platz">${kopf({ ...m, skin: by[m.uid]?.skin })}<span>+${fmt(satz(m, t))}</span></div>` : '<div class="m03b-platz leer"><div class="m03b-leer"></div><span>frei</span></div>'; };
  const reihen = [[0], [1, 2], [3, 4, 5], [6, 7, 8, 9]].map(r => `<div class="m03b-reihe">${r.map(platz).join('')}</div>`).join('');
  const a = ausblick(s.mit, t), frei = box.filter(i => !s.mit.some(m => m.uid === i.uid)).sort((x, y) => RARITIES.findIndex(r => r.id === y.rarity) - RARITIES.findIndex(r => r.id === x.rarity) || y.level - x.level);
  const zahlen = !s.mit.length ? '' : `<div class="m03b-zahlen panel thin">
      <p><span>Angesparte Provision</span><b>${fmt(topf(s.mit, t))} Sats</b></p>
      <p><span>Heute dazu (Auszahlung morgen früh)</span><b>+${fmt(a.heute)}</b></p>
      ${a.offen ? `<p class="m03b-spaet"><span>Auszahlung von gestern: verspätet. Neuer Termin ${uhr(a.um)} Uhr.</span><b>${fmt(a.offen)}</b></p>` : ''}
      <p><span>Woche ${modulOf(t) + 1}: Provision mal ${faktor(t).toLocaleString('de-DE')}</span><b>${s.mit.length} von ${PLAETZE}</b></p></div>`;
  const liste = !wahl ? '' : `<p class="hint">In der Downline sind sie gesperrt: kein Team, keine Fusion, kein Verkauf. Zurück kommen sie erst, wenn du ganz aussteigst.</p>`
    + (frei.slice(0, 40).map(i => `<div class="m03b-kandidat panel thin">${kopf(i)}<div class="jahr-meta"><b>${esc(RUETHER_BY_ID[i.id]?.name || i.id)}</b>
        <span class="sub">${esc(RARITY_BY_ID[i.rarity]?.name || '')} · Lv. ${i.level} · +${fmt(satz(i, t))} Sats je Tag</span></div><button class="primary" data-uid="${esc(i.uid)}">Rein</button></div>`).join('') || '<p class="hint">Niemand mehr frei.</p>');
  return moshe(s.mit.length ? 'Jeder zahlt täglich Provision nach oben. Jede Woche mal 1,5. Ausgezahlt wird, wenn du aussteigst.'
    : 'Rekrutiere Rüther aus deiner Box. Jeder zahlt täglich Provision, jede Woche mal 1,5. Seltene zahlen mehr. Was soll passieren?')
    + `<div class="m03b-pyramide"><div class="m03b-spitze"><img src="sprites/moshe.png" alt=""><span>oben: Moshe</span></div>${reihen}</div>${zahlen}
    <div class="m03b-knoepfe">${s.mit.length < PLAETZE ? `<button class="primary" data-act="wahl">${wahl ? 'Liste schließen' : 'Rekrutieren'}</button>` : ''}${s.mit.length ? '<button class="danger" data-act="raus">Aussteigen</button>' : ''}</div>${liste}`;
}
const tagText = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ---------- Zertifikat ----------
export function zertHtml(api) {
  const fertig = moduleFertig(api.done), n = modulOf(+api.now());
  if (fertig === 4) return '<canvas class="m03b-zert" width="720" height="960"></canvas><div class="m03b-knoepfe"><button class="primary" data-act="teilen">Teilen</button></div><p class="hint">Dieses Zertifikat berechtigt zu nichts. Es sieht aber sehr gut aus.</p>';
  return `<div class="m03b-kopf panel"><img src="sprites/moshe.png" alt=""><div class="jahr-meta"><b>Noch nicht zertifiziert</b><span class="sub">${fertig} von 4 Modulen abgeschlossen. Ein Modul gilt, wenn beide Missionen der Woche geschafft sind.</span></div></div>
    ${MODUL_MISSIONEN.map((ids, i) => (i > n ? '' : `<p class="m03b-check${ids.every(id => api.done(id)) ? ' ok' : ''}">Modul ${i + 1}: ${esc(GURUS[i])}</p>`)).join('')}
    <p class="hint">Am Ende gibt es das Zertifikat „Zertifizierter Rabino Coach“ als Bild zum Teilen.</p>`;
}
// Gesicht fürs Zertifikat: der Anführer des Teams, sonst das erste Exemplar der Box
const gesicht = api => { const box = api.box(), uid = api.team()[0]; return (box.find(i => i.uid === uid) || box[0])?.id || 'christian'; };
const bild = async src => { const img = new Image(); img.src = src; try { await img.decode(); } catch { /* ohne Bild weiter */ } return img; };
// Bild 720×960 wie beim Wrapped: Urkunde auf Papier, echtes Gesicht mit Headset, Siegel, Unterschrift
export async function zertCanvas(api, cv = Object.assign(document.createElement('canvas'), { width: 720, height: 960 })) {
  const W = 720, H = 960, c = cv.getContext('2d'), INK = '#1E2A22', PAPER = '#F4E8C8', GOLD = '#F2C94C', RED = '#B03B2B', px = '"Pixelify Sans", ui-monospace, monospace';
  const text = (s, x, y, font, col) => { c.font = font; c.fillStyle = col; c.fillText(s, x, y); };
  c.imageSmoothingEnabled = false; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#1B2B4B'; c.fillRect(0, 0, W, H);
  c.fillStyle = INK; c.fillRect(28, 28, W - 56, H - 56); c.fillStyle = GOLD; c.fillRect(36, 36, W - 72, H - 72); c.fillStyle = PAPER; c.fillRect(48, 48, W - 96, H - 96);
  c.fillStyle = 'rgba(30, 42, 34, .05)';
  for (let y = 48; y < H - 48; y += 8) for (let x = 48 + ((y / 8) % 2 ? 4 : 0); x < W - 48; x += 8) c.fillRect(x, y, 4, 4); // Papier-Dither
  text('RABINO EMPIRE MASTERCLASS', W / 2, 96, `700 30px ${px}`, RED);
  text('Zertifikat', W / 2, 160, `700 76px ${px}`, INK);
  const S = 240, fx = (W - S) / 2, fy = 222, id = gesicht(api), face = await bild(`sprites/${id}.png`), headset = await bild(`${A}skin-coach.png`);
  c.fillStyle = INK; c.fillRect(fx - 16, fy - 16, S + 32, S + 32); c.fillStyle = GOLD; c.fillRect(fx - 10, fy - 10, S + 20, S + 20); c.fillStyle = INK; c.fillRect(fx, fy, S, S);
  if (face.naturalWidth) c.drawImage(face, fx, fy, S, S);
  if (headset.naturalWidth) c.drawImage(headset, fx - S * 0.12, fy - S * 0.12, S * 1.24, S * 1.24); // wie die Variante „Coach“: Overlay über dem echten Gesicht
  text(api.nickname() || RUETHER_BY_ID[id]?.name || 'Du', W / 2, 520, `700 54px ${px}`, INK);
  text('ist ab sofort', W / 2, 572, `700 26px ${px}`, '#4A5A4F');
  text('Zertifizierter Rabino Coach', W / 2, 626, `700 42px ${px}`, RED); // 46 px stieß links und rechts an den Papierrand
  text('4 von 4 Modulen · in 4 Wochen · gratis', W / 2, 682, `700 26px ${px}`, INK);
  if (api.inv.get('premium')) { c.fillStyle = INK; c.fillRect(214, 712, 292, 48); c.fillStyle = GOLD; c.fillRect(218, 716, 284, 40); text('Premium-Mitglied', W / 2, 737, `700 28px ${px}`, INK); }
  c.fillStyle = INK; c.fillRect(84, 842, 250, 4);                                                       // Unterschrift
  c.textAlign = 'left'; text('Moshe Hillel', 88, 812, `italic 700 34px ${px}`, '#1B2B4B'); text('Rabino Empire, Zypern', 88, 868, `700 20px ${px}`, '#4A5A4F');
  c.textAlign = 'center';
  c.fillStyle = INK; c.beginPath(); c.arc(548, 820, 66, 0, 7); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.arc(548, 820, 58, 0, 7); c.fill(); // Siegel
  text('4,9 / 5', 548, 808, `700 30px ${px}`, INK); text('Sterne', 548, 840, `700 20px ${px}`, INK);
  text('Rüther GO · März 2027 · Berechtigt zu nichts', W / 2, 946, `700 18px ${px}`, PAPER); // auf dem dunklen Außenrand (932–960); bei 912 lag die helle Zeile halb auf Papier und Goldrand
  return cv;
}
// Teilen als Datei über den Teilen-Dialog, sonst herunterladen (wie beim Wrapped). Rückgabe: Hinweis für den Toast
async function teilen(api) {
  const cv = await zertCanvas(api), blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  if (!blob) throw new Error('kein Bild');
  const name = 'rabino-coach-zertifikat.png', file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Zertifizierter Rabino Coach', text: 'In 4 Wochen zum Coach. Bei Rüther GO.' }); return 'Geteilt.'; }
    catch (e) { if (e?.name === 'AbortError') return 'Teilen abgebrochen.'; }
  }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  return 'Bild gespeichert.';
}

// ---------- Screen ----------
const NEIN = { zu: 'Die Downline nimmt niemanden mehr auf.', voll: 'Die Pyramide ist voll.', exemplar: 'Dieses Exemplar geht nicht.', letzter: 'Einer muss noch arbeiten. Der Letzte bleibt draußen.' };
function render() {
  if (!body || !cur) return;
  const nach = !cur.z.aktiv; // Nachfrist des Finales: Stundenplan und Downline sind vorbei, es bleibt das Zertifikat (ohne Reiter)
  if (nach) tab = 'zert';
  body.parentElement.querySelectorAll('.m03b-tabs button').forEach(b => { b.classList.toggle('primary', b.dataset.tab === tab); b.classList.toggle('m03b-weg', nach); });
  body.innerHTML = tab === 'downline' ? downlineHtml(cur) : tab === 'zert' ? zertHtml(cur) : planHtml(cur);
  const cv = body.querySelector('canvas.m03b-zert');
  if (cv) zertCanvas(cur, cv).catch(e => console.warn('Zertifikat', e));
}
async function klick(e) {
  const b = e.target.closest('button'), api = cur;
  if (!b || !api) return;
  api.sfx('click');
  if (b.dataset.tab) { zeigeTab(b.dataset.tab); return render(); }
  if (b.dataset.act === 'wahl') { wahl = !wahl; return render(); }
  if (b.dataset.uid) {
    const r = rekrutieren(api, b.dataset.uid);
    if (r.ok) { api.sfx('coin'); api.toast('Rekrutiert. Zahlt ab heute Provision.', { icon: 'coin' }); } else api.toast(NEIN[r.grund] || 'Das geht gerade nicht.');
    return render();
  }
  if (b.dataset.act === 'raus') {
    const sats = topf(api.state.mit, +api.now());
    const ja = await api.popup({ title: 'Aussteigen?', html: `<p>Du bekommst <b>${fmt(sats)} Sats</b> Provision und alle Rüther zurück.</p><p class="sub">Wieder einsteigen geht nicht. Was heute und gestern noch aussteht, verfällt.</p>`, buttons: [{ label: 'Drinbleiben' }, { label: 'Aussteigen', primary: true }] });
    if (ja !== 1) return;
    const r = aussteigen(api);
    if (r.ok) { api.sfx('coin'); api.haptic([40, 60, 80]); api.toast(`Ausgestiegen: +${fmt(r.sats)} Sats. Deine Rüther sind wieder frei.`, { icon: 'coin', kind: 'sats' }); } else api.toast('Zu spät. Die Downline ist nicht mehr erreichbar.');
    return render();
  }
  if (b.dataset.act === 'teilen') {
    b.disabled = true;
    try { api.toast(await teilen(api)); } catch (err) { console.warn('Zertifikat teilen', err); api.toast('Das Bild ließ sich nicht erzeugen.'); }
    b.disabled = false;
  }
}
export const screen = {
  title: 'Masterclass',
  mount(el, api) {
    cur = api;
    // eigener Rahmen: Der Rahmen des Spiels benutzt el für alle Monate weiter, der Klick-Handler hängt deshalb an unserem Element
    el.innerHTML = `<div class="m03b-screen"><div class="m03b-tabs">${TABS.map(([id, name]) => `<button data-tab="${id}">${name}</button>`).join('')}</div><div class="m03b-body"></div></div>`;
    body = el.querySelector('.m03b-body');
    body.parentElement.addEventListener('click', klick);
  },
  show(api) { cur = api; render(); },
};

// ---------- Szenen ----------
// Upsell „Mentoring mit Moshe“: ein Anruf aus Zypern, dann ist die Leitung tot
export async function anruf(api) {
  await api.popup({ title: 'Anruf aus Zypern', html: `<div class="m03b-anruf"><img src="sprites/moshe.png" alt=""><img class="m03b-hoerer" src="${A}icon-mentoring.png" alt=""></div><p>Unbekannte Nummer, Vorwahl +357. Es klingelt.</p>`, buttons: [{ label: 'Annehmen', primary: true }] });
  api.sfx('click');
  await api.popup({ title: 'Moshe Hillel', html: '<div class="m03b-anruf"><img src="sprites/moshe.png" alt=""></div><p>„Hallo, mein Freund. Du hast in dich investiert, das ist der erste Schritt. Das Geheimnis, das dich in vier Wochen zum Millionär macht, ist ganz einfach. Du musst nur“</p>', buttons: [{ label: 'Ja?', primary: true }] });
  api.sfx('lose');
  await api.popup({ title: 'Leitung tot', html: '<p>Tut. Tut. Tut.</p><p class="sub">Das Mentoring ist damit abgeschlossen. Rückgabe ausgeschlossen.</p>', buttons: [{ label: 'Auflegen' }] });
}
// Finale geschafft: Moshe rennt mit dem Koffer zum Flughafen. Die Anzeige läuft danach weiter.
export function fluchtSzene(api) {
  api.sfx('win');
  return api.popup({ title: 'Masterclass gesprengt', html: `<div class="m03b-flucht"><div class="m03b-laeufer"><img src="art/boss-moshe.png" alt=""><img class="m03b-koffer" src="${A}koffer.png" alt=""></div></div>
    <p>Moshe rennt mit dem Koffer zum Flughafen. Nächster Flug: Larnaka, einfach.</p><p class="sub">Seine Anzeige läuft trotzdem weiter: „Nächste Masterclass im April.“</p>`, buttons: [{ label: 'Gute Reise', primary: true }] });
}
