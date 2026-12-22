// Mai: das System des Monats, die Bollerwagen-Tour (ab Vatertag 6.5. bis 31.5.), und die Sanktion der Sachbearbeiterin. Gehört Agent B.
// Christian und Micha sitzen im Bollerwagen, der Spieler zieht. Es zählen echte GPS-Meter (api.weg: nie im Flugmodus, beim Beamen
// oder im Charter-Flug), dazu laut Plan jeder Stop 1 km, jeder Fang 0,5 km, jede geschaffte Mission 3 km: Die 20 km gehen auch vom
// Sofa aus. Stufen bei 5, 10 und 20 km, Wochen-Rangliste der beiden Spieler über die Online-Art m05-tour.
import { RUETHERS } from '../../../data.js';
import { von } from '../../kern.js';
import { wocheOf, wochenRang } from '../../muster.js';

export const TOUR = ['2027-05-06', '2027-05-31'];
export const METER = { stops: 1000, faenge: 500, missionen: 3000 };
export const SENDE_MS = 15 * 60_000;        // Wochenstand höchstens alle 15 Minuten senden (ntfy-Kontingent)
export const VERMITTELT_MS = 3 * 60_000;    // Sanktion: so lange gelten die Ramonas in der Box als vermittelt
export const STUFEN = [
  { km: 5, text: '5.000 Sats und 2 Super-Münzen', gib(api) { api.sats.add(5000); api.coins.add(2); } },
  { km: 10, text: 'Ein epischer Vatertags-Rüther', gib(api, rng = Math.random) { api.give(RUETHERS[Math.floor(rng() * RUETHERS.length) % RUETHERS.length].id, 'episch', 'vatertag'); } },
  { km: 20, text: 'Ein legendärer Vatertags-Rüther nach Wahl', gib(api) { api.pick('legendaer', 'vatertag', 'Bollerwagen-Tour'); } },
];
const ZIEL = STUFEN.at(-1).km;

// ---------- Spielstand (save.jahr['m05-mai'].sys) ----------
// gps = echte Meter, stops/faenge/missionen = Anzahl, stufen = abgeholte Stufen, wochen = { Woche: Meter }, sent = zuletzt gesendeter
// Wochenstand, vermittelt = bis zu diesem Zeitpunkt läuft die Sanktion
const ding = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const zahl = (v, max = 1e7) => (Number.isFinite(+v) && +v > 0 ? Math.min(max, +v) : 0);
const ganz = (v, max = 1e6) => Math.floor(zahl(v, max));
const zehntel = n => Math.round(n * 10) / 10;
let offen = 0;         // GPS-Meter seit dem letzten Speichern (das Ereignis pos speichert nicht selbst, tick holt es nach)
let pruefen = false;   // beim nächsten Takt die Sanktion prüfen: gesetzt bei einer Sanktion und wenn ein geladener Stand des Systems da ist
export function clean(raw) {
  const r = ding(raw), s = ding(r.sent);
  if (Object.hasOwn(r, 'vermittelt')) pruefen = true;   // nur dann fasst der Takt den Spielstand an (sonst bliebe er nach dem Mai unberührt)
  return {
    gps: zehntel(zahl(r.gps)), stops: ganz(r.stops), faenge: ganz(r.faenge), missionen: ganz(r.missionen),
    stufen: STUFEN.map(x => x.km).filter(km => Array.isArray(r.stufen) && r.stufen.includes(km)),
    wochen: Object.fromEntries(Object.entries(ding(r.wochen)).filter(([k]) => /^\d{1,6}$/.test(k)).slice(-8).map(([k, v]) => [k, Math.round(zahl(v))])),
    sent: { w: ganz(s.w), km: zehntel(zahl(s.km, 5000)), t: zahl(s.t, 1e15) },
    vermittelt: zahl(r.vermittelt, 1e15),
  };
}
export const meterOf = s => s.gps + s.stops * METER.stops + s.faenge * METER.faenge + s.missionen * METER.missionen;
const km1 = m => Math.floor(m / 100) / 10;                       // abgerundet: 4,99 km sind noch keine 5
export const kmText = m => km1(m).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const naechste = s => STUFEN.find(x => !s.stufen.includes(x.km)) || null;

// ---------- Zählen ----------
function stufen(api) {
  const s = api.state, km = meterOf(s) / 1000;
  for (const st of STUFEN) {
    if (km < st.km || s.stufen.includes(st.km)) continue;
    s.stufen.push(st.km);
    st.gib(api);
    api.toast(`Bollerwagen-Tour: ${st.km} km! ${st.text}.`, { icon: 'trophy', kind: 'achievement' });
    api.sfx('levelup');
    if (st.km === ZIEL) api.online.feed('hat 20 km mit dem Bollerwagen geschafft!');
    api.save();
  }
}
function dazu(api, feld, meter) {
  if (!api.z.teil.tour || !(meter > 0)) return;
  const s = api.state, w = wocheOf(+api.now());
  if (feld === 'gps') { s.gps += meter; offen += meter; } else s[feld] += 1;
  s.wochen[w] = (s.wochen[w] || 0) + meter;
  stufen(api);
}
// Wochenstand in die Online-Welt: nur wenn er sich geändert hat, höchstens alle SENDE_MS (eine neue Woche sofort)
function senden(api, t) {
  const s = api.state, w = wocheOf(t), km = km1(s.wochen[w] || 0);
  if (!api.online.live || !km || (s.sent.w === w && (s.sent.km === km || Math.abs(t - s.sent.t) < SENDE_MS))) return false;
  s.sent = { w, km, t };
  api.save();
  api.online.send('m05-tour', { km });
  return true;
}
// Rangliste einer Woche: Online-Stand, der eigene Wert frisch aus dem Spielstand. [{ name, km, me }] absteigend
export function rang(api, w = wocheOf(+api.now())) {
  const ps = api.online.players(), me = ps.find(p => p.me), mein = km1(api.state.wochen[w] || 0);
  const liste = wochenRang(api.online.fach('m05-tour'), w, 'km', ps).filter(r => r.id !== me?.id).map(r => ({ name: r.nickname, km: r.km, me: false }));
  if (mein || !liste.length) liste.push({ name: me?.nickname || api.nickname() || 'Du', km: mein, me: true });
  return liste.sort((a, b) => b.km - a.km);
}
// Die Wochen der Tour bis heute, die laufende zuletzt: [{ nr, woche, rang, laeuft }]
export function wochen(api) {
  const jetzt = wocheOf(Math.min(+api.now(), von(TOUR[1]) + 43_200_000)), start = wocheOf(von(TOUR[0]) + 43_200_000), out = [];
  for (let w = start; w <= jetzt; w++) out.push({ nr: w - start + 1, woche: w, rang: rang(api, w), laeuft: w === jetzt && api.z.teil.tour });
  return out;
}

// ---------- Sanktion (Wut-Phase der Sachbearbeiterin): alle Ramona-Exemplare der Box gelten kurz als vermittelt ----------
function sanktion(e, api) {
  if (e?.arena !== 'm05-jobcenter') return;
  const uids = api.box().filter(i => i.id === 'ramona').map(i => i.uid);
  if (!uids.length) return;
  api.lock(uids);
  api.state.vermittelt = +api.now() + VERMITTELT_MS;
  pruefen = true;
  api.toast(`Sanktion! ${uids.length === 1 ? 'Deine Ramona gilt' : `Deine ${uids.length} Ramonas gelten`} ${VERMITTELT_MS / 60_000} Minuten als vermittelt.`, { icon: 'lock' });
}
function sanktionVorbei(api, t) {
  if (!pruefen) return;
  const s = api.state;
  if (t < s.vermittelt && s.vermittelt - t <= VERMITTELT_MS) return;   // ein Ende weiter weg als die Sanktion dauert, ist ein bearbeiteter Stand
  pruefen = false;
  api.lock([]);   // auch ohne laufende Sanktion: Ein kaputter oder bearbeiteter Stand lässt keine Ramona für immer gesperrt
  if (!s.vermittelt) return;
  s.vermittelt = 0;
  api.toast('Ramona ist wieder arbeitslos. Sie darf zurück ins Team.', { icon: 'profile' });
  api.save();
}

// ---------- Screen ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ART = 'art/jahr/m05-mai/b';
const SPRUECHE = [
  ['christian', 'Plus 70 Prozent mehr Kilometer. Ich sitze, du ziehst.'],
  ['micha', 'Die Achse hält. Die ist von der PS3.'],
  ['christian', 'An der Wall Street hatte der Bollerwagen einen Fahrer.'],
  ['micha', 'Wenn es quietscht, ist das der Lüfter.'],
  ['christian', 'Noch ein Stop. Das Dosenbier ist eine Wertanlage.'],
  ['micha', 'Ich navigiere. Die Karte ist auf der PS3.'],
];
// Der Bollerwagen mit den echten Gesichtern von Christian und Micha; dosen = so viele Dosen liegen sichtbar auf der Ladefläche
export const wagenHtml = (dosen = 0) => `<div class="m05b-wagen"><img class="m05b-k k1" src="sprites/christian.png" alt="Christian"><img class="m05b-k k2" src="sprites/micha.png" alt="Onkel Micha">`
  + `<img class="m05b-w" src="${ART}/deko-bollerwagen.png" alt="">${dosen ? `<span class="m05b-dosen">${`<img src="${ART}/icon-dose.png" alt="">`.repeat(Math.min(8, dosen))}</span>` : ''}</div>`;
const GABEN = [['troedel', 'Michas PS3'], ['mms', 'M&Ms von 2019'], ['deo', 'ein Deo, ungeöffnet']];   // Geburtstagsgeschenke fahren mit
export function tourHtml(api) {
  const s = api.state, m = meterOf(s), nx = naechste(s), [wer, spruch] = SPRUECHE[Math.floor(m / 1000) % SPRUECHE.length];
  const zeile = (name, wert, km) => `<div class="m05b-zeile"><span>${esc(name)}</span><span>${esc(wert)}</span><b>${kmText(km)} km</b></div>`;
  const gaben = GABEN.filter(([k]) => api.inv.get(k)).map(g => g[1]);
  const vorbei = api.z.vorbei || !api.z.teil.tour;
  return `<div class="m05b-tour">
    <div class="m05b-buehne panel">${wagenHtml(s.stops)}
      <p class="m05b-km"><b>${kmText(m)} km</b><span>${nx ? `nächste Stufe bei ${nx.km} km` : 'alle Stufen geschafft'}</span></p>
      <div class="m05b-leiste"><i style="width:${Math.min(100, m / (ZIEL * 10)).toFixed(1)}%"></i>${STUFEN.map(x => `<span class="m05b-marke${s.stufen.includes(x.km) ? ' da' : ''}" style="left:${x.km / ZIEL * 100}%">${x.km}</span>`).join('')}</div>
      <p class="m05b-spruch"><img src="sprites/${wer}.png" alt=""><span>${esc(spruch)}</span></p>
      ${gaben.length ? `<p class="sub">Im Bollerwagen liegt: ${esc(gaben.join(', '))}.</p>` : ''}
    </div>
    <h3 class="section-title">Stufen</h3>
    ${STUFEN.map(x => { const da = s.stufen.includes(x.km); return `<div class="m05b-stufe panel thin${da ? ' done' : ''}"><b>${x.km} km</b><span>${esc(x.text)}</span><span class="sub">${da ? 'Abgeholt' : `noch ${kmText(Math.max(0, x.km * 1000 - m))} km`}</span></div>`; }).join('')}
    <h3 class="section-title">Was zählt</h3>
    <div class="m05b-zaehlt panel thin">
      ${zeile('Zu Fuß gezogen', 'echtes GPS', s.gps)}${zeile('Bierzelt-Stops', `${s.stops} × 1 km`, s.stops * METER.stops)}${zeile('Fänge', `${s.faenge} × 0,5 km`, s.faenge * METER.faenge)}${zeile('Missionen', `${s.missionen} × 3 km`, s.missionen * METER.missionen)}
      <p class="sub">${vorbei ? 'Die Tour ist vorbei. Der Bollerwagen steht bei Hildegard.' : 'Jeder echte Meter zählt. Im Flugmodus und beim Beamen zählt die Strecke nicht, Stops, Fänge und Missionen zählen immer. Die Tour läuft bis zum 31.5.'}</p>
    </div>
    <h3 class="section-title">Wochen-Rangliste</h3>
    ${wochen(api).reverse().map(w => `<div class="m05b-woche panel thin"><b>Woche ${w.nr}${w.laeuft ? ' (läuft)' : ''}</b>
      ${w.rang.map((r, i) => `<div class="m05b-zeile${r.me ? ' ich' : ''}"><span>${i + 1}.</span><span>${esc(r.name)}</span><b>${r.km.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km</b></div>`).join('')}</div>`).join('')}
    ${api.online.live ? '' : '<p class="hint">Ohne Online-Welt steht hier nur dein eigener Wagen.</p>'}
  </div>`;
}

let wurzel = null;
export const system = {
  clean,
  tick(api) {
    const t = +api.now();
    sanktionVorbei(api, t);
    if (!api.z.teil.tour) return;
    if (offen >= 100) { offen = 0; api.save(); }
    senden(api, t);
  },
  sections: api => (api.z.teil.tour ? [{ id: 'tour', title: 'Bollerwagen-Tour', face: 'christian', go: 'Ansehen', done: !naechste(api.state),
    text: `${kmText(meterOf(api.state))} km gezogen · ${naechste(api.state) ? `nächste Stufe bei ${naechste(api.state).km} km` : 'alle Stufen geschafft'}` }] : []),
  onSection(id, api) { if (id === 'tour') api.open(); },
  screen: { title: 'Bollerwagen-Tour', mount(el) { wurzel = el; }, show(api) { if (wurzel) wurzel.innerHTML = tourHtml(api); } },
  on: {
    pos(e, api) { if (api.z.teil.tour) dazu(api, 'gps', api.weg(e)); },
    stop(e, api) { dazu(api, 'stops', METER.stops); },
    catch(e, api) { dazu(api, 'faenge', METER.faenge); },
    quest(e, api) { if (e.result === 'success') dazu(api, 'missionen', METER.missionen); },
    rage: sanktion,   // Notausgang in js/app.js (fightEvent): Wut-Phase eines Arenakampfs
  },
  sync: api => (api.z.teil.tour ? { tour: km1(meterOf(api.state)) } : {}),   // Zeile in der Rangliste (welt.js board)
};
