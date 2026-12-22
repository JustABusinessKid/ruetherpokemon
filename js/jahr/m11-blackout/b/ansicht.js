// Blackout, Agent B: Oberfläche des Systems „Netz zurück“ (Screen mit Lichtquellen und Stadtteilen), die Szenen zum Auftakt und zu
// „Licht an“ und der Merker am body, an dem die eigene CSS hängt (Farbstufe, Kampf im Dunkeln). DOM nur in Funktionen; ohne document
// (Node: Tests, GitHub Action) tun sie nichts oder liefern nur Text.
import { WERKE, LICHT, stufe, radius, leuchtet, kerzenAn, waehle, schalter, sichtbar } from './system.js';

const P = 'art/jahr/m11-blackout/b/';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dom = () => typeof document !== 'undefined';
const min = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const RUETHER = ['hildegard', 'micha', 'christian', 'ramona', 'viktor'];

// body[data-m11b]: '0' bis '7' = Stadtteile am Netz (Farbstufe der Karte, Kampf im Dunkeln), 'an' = das Licht ist zurück
export function zeige(s) {
  if (!dom()) return;
  const v = !s ? null : s.an ? 'an' : String(stufe(s));
  if (v == null) delete document.body.dataset.m11b; else if (document.body.dataset.m11b !== v) document.body.dataset.m11b = v;
}

// ---------- Screen ----------
// Zeilen der Lichtquellen: [{ id, name, r, text, aktiv, leer }]
export function quellen(s, api) {
  const Q = LICHT.quellen, plus = LICHT.stufe * stufe(s), bat = api.inv.get('batterie'), gru = api.inv.get('grubenlampe');
  return [
    { id: 'aus', name: Q.aus.name, r: LICHT.blind + plus, text: 'Fast blind. Das Handy lädt.' },
    { id: 'handy', name: Q.handy.name, r: Q.handy.r + plus, text: `Akku ${Math.round(100 * s.akku / Q.handy.voll)} %`, leer: s.akku <= 0 },
    { id: 'lampe', name: Q.lampe.name, r: Q.lampe.r + plus, text: `${bat} ${bat === 1 ? 'Batterie' : 'Batterien'}${s.lampe > 0 ? ` · eingelegt: noch ${min(s.lampe)}` : ''}`, leer: s.lampe <= 0 && !bat },
    { id: 'grube', name: Q.grube.name, r: Q.grube.r + plus, text: `${gru} ${gru === 1 ? 'Lampe' : 'Lampen'}${s.grube > 0 ? ` · brennt noch ${min(s.grube)}` : ''}`, leer: s.grube <= 0 && !gru },
  ].map(q => ({ ...q, aktiv: s.quelle === q.id }));
}
const BILD = { aus: 'icon-kerze', handy: 'icon-handy', lampe: 'icon-taschenlampe', grube: 'icon-grubenlampe' };
// Was sonst in der Tasche liegt (Geschenke vom 3.11., Moshes Powerbank): nur zeigen, was da ist
const TASCHE = [
  ['powerbank', 'Moshes Powerbank', 'Leer. Das Ladekabel gibt es im Aufbaukurs.', `${P}icon-powerbank.png`],
  ['grafikkarte', 'Alte Mining-Grafikkarte', 'Von Micha. Lief drei Jahre unter Volllast. Riecht auch so.', `${P}icon-grafikkarte.png`],
  ['wunderbaum', 'Wunderbaum, schon offen', 'Von Viktor. Hing bis gestern in seinem Auto.', `${P}icon-wunderbaum.png`],
];

export function html(api) {
  const s = api.state, jetzt = +api.now(), n = stufe(s), kerzen = kerzenAn(s, jetzt).length;
  const werke = WERKE.filter(w => sichtbar(w, s, jetzt)), tasche = TASCHE.filter(([k]) => api.inv.get(k) > 0);
  const kopf = `<div class="m11b-kopf panel"><b>${s.an ? 'Das Licht ist wieder an' : n ? `${n} ${n === 1 ? 'Stadtteil' : 'Stadtteile'} am Netz` : 'Ganz Hagen ist dunkel'}</b>
      <div class="m11b-balken">${werke.map(w => `<i class="${s.netz[w.k] ? 'an' : ''}"></i>`).join('')}</div>
      <span class="sub">${s.an ? 'Ganz Hagen leuchtet. Die Stromrechnung geht an Christian.' : `Lichtradius ${radius(s)} m. Jedes Umspannwerk macht die Karte überall heller und bringt eine Stufe Farbe zurück.`}</span></div>`;
  const licht = s.an ? '' : `<h3 class="m11b-titel">Licht</h3>
    <div class="m11b-quellen">${quellen(s, api).map(q => `<button class="m11b-quelle${q.aktiv ? ' aktiv' : ''}${q.leer ? ' leer' : ''}" data-quelle="${q.id}" aria-pressed="${q.aktiv}">
      <img src="${P}${BILD[q.id]}.png" alt=""><span class="m11b-qtext"><b>${esc(q.name)}</b><span>${q.r} m · ${esc(q.text)}</span></span></button>`).join('')}</div>
    <p class="m11b-hinweis">${kerzen ? `${kerzen} ${kerzen === 1 ? 'Kerzenstand leuchtet' : 'Kerzenstände leuchten'} noch. ` : ''}Jeder gedrehte Stop brennt eine Stunde als Lichtinsel. Batterien gibt es nur für Fänge, Stops und Missionen, Grubenlampen nur für Arenasiege.</p>`;
  const liste = `<h3 class="m11b-titel">Umspannwerke</h3>${werke.length ? werke.map(w => {
    const an = !!s.netz[w.k], wer = an ? schalter(w, api) : '';
    return `<div class="m11b-werk panel thin${an ? ' an' : ''}"><b>${esc(w.name)}</b><span class="sub">${an ? `Am Netz${wer ? `, geschaltet von ${esc(wer)}` : ''}` : `Dunkel. Infiltration: ${esc(w.team)}.`}</span></div>`;
  }).join('') : '<p class="m11b-hinweis">Noch ist alles dunkel. Christian sucht den Fehler nicht bei sich.</p>'}
    ${s.an || !werke.length ? '' : '<p class="m11b-hinweis">Die Infiltrationen startest du im Event. Schafft sie einer von euch, ist der Stadtteil für beide am Netz.</p>'}`;
  const rest = tasche.length ? `<h3 class="m11b-titel">Tasche</h3>${tasche.map(([k, name, text, src]) =>
    `<div class="m11b-ding panel thin"><img src="${src}" alt=""><span class="m11b-qtext"><b>${esc(name)}${api.inv.get(k) > 1 ? ` ×${api.inv.get(k)}` : ''}</b><span>${esc(text)}</span></span></div>`).join('')}` : '';
  return kopf + licht + liste + rest;
}

let wurzel = null;
const gebunden = new WeakSet(); // der Rahmen ruft mount neu, wenn zwischendurch ein anderer Monat seinen Screen gezeigt hat
export function mount(el, api) {
  wurzel = el;
  if (gebunden.has(el)) return;
  gebunden.add(el);
  el.addEventListener('click', e => {
    const b = e.target.closest?.('[data-quelle]');
    if (!b) return;
    const r = waehle(api.state, b.dataset.quelle, api.inv);
    api.sfx(r.ok ? 'click' : 'breakout');
    if (r.text) api.toast(r.text, { icon: 'lightning' });
    api.save();
    show(api);
  });
}
export function show(api) { if (wurzel) wurzel.innerHTML = html(api); }
// Sekundentakt: den offenen Screen mitlaufen lassen (Akku, Restzeit)
export function lebt(api) { if (wurzel?.isConnected && wurzel.offsetParent) show(api); }

// ---------- Szenen ----------
const reihe = hell => `<div class="m11b-reihe${hell ? ' hell' : ''}">${RUETHER.map(id => `<img class="m11b-kopf-${id}" src="sprites/${id}.png" alt="">`).join('')}</div>`;
const zeile = (wer, text) => `<p><b>${wer}:</b> ${esc(text)}</p>`;
// 1.11.: Christian nimmt die Mega-Farm in Betrieb, alle Rüther stehen im Dunkeln
export const auftaktHtml = () => `<div class="m11b-szene">${reihe(false)}
  ${zeile('Hildegard', 'Christian! Was hast du im Keller gemacht?')}
  ${zeile('Christian', 'Die Mega-Farm ist in Betrieb. Hashrate läuft aber.')}
  ${zeile('Micha', 'Die PS3 ist aus. Alle drei.')}
  <p class="sub">Um 0:00 ist das Verbundnetz zusammengebrochen: Hagen, Köln, Worringen, alles dunkel. Du siehst nur noch, was in deinem Lichtkegel liegt.</p></div>`;
export function auftakt(api) {
  api.sfx('rage'); api.haptic([80, 40, 80]);
  return api.popup({ title: 'Blackout', html: auftaktHtml(), buttons: [{ label: 'Licht suchen', primary: true }] });
}
// 27.11.: Die Farbe kommt zurück (Blende über dem ganzen Bild, die Karte blendet per CSS in Stufen auf), dann die Stromrechnung
// heute = das Licht ging erst in der Nachfrist des Finales an (ab dem 1. Advent): Die Sperre gilt dann für den Rest dieses Tages
export const rechnungHtml = (heute = false) => `<div class="m11b-szene">${reihe(true)}
  ${zeile('Hildegard', 'Christian. Die Stromrechnung. 21.000 Kilowattstunden in 27 Tagen.')}
  ${zeile('Christian', 'Das rechnet sich. Plus 70 Prozent.')}
  ${zeile('Hildegard', heute ? 'Heute wirfst du hier kein Dosenbier mehr.' : 'Bis zum 1. Advent wirfst du hier kein Dosenbier mehr.')}
  <p class="sub">Christians Dosenbier-Wurf ist ${heute ? 'heute' : 'bis zum 1. Advent'} gesperrt.</p></div>`;
export async function lichtAn(api) {
  api.sfx('levelup'); api.haptic([40, 60, 80, 60, 160]);
  if (dom()) {
    const el = Object.assign(document.createElement('div'), { className: 'm11b-lichtan', innerHTML: '<b>Licht an</b>' });
    document.body.appendChild(el);
    await new Promise(r => setTimeout(r, 3200));
    el.remove();
  }
  return api.popup({ title: 'Licht an', icon: 'lightning', html: rechnungHtml(!api.z.aktiv), buttons: [{ label: 'Weiter', primary: true }] });
}
