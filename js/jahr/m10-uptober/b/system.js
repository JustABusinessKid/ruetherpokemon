// Uptober und Halloween, Seite B: das System des Monats. Zwei Teile in einem Stand (save.jahr['m10-uptober'].sys):
// 1) Uptober-Stempel: jeder Tag vom 1. bis 24.10., an dem der echte BTC-Kurs höher schließt als am Tag davor, gibt einen Stempel.
//    Gezählt werden nur abgeschlossene Tage (so bekommen alle Spieler dieselben Stempel, auch nachträglich). 10 Stempel = legendärer
//    Christian mit Raketen-Overlay.
// 2) Geisterjagd (25. bis 31.10.): Geister-Rüther auf der Karte, fangbar nur mit einer Geisterfalle (Inventar 'geisterfalle': aus den
//    Missionen von Agent A und aus Arenasiegen, nie aus dem Shop). Alle fünf = legendärer Geister-Rüther nach Wahl.
// Kein DOM auf oberster Ebene; die Screen-Funktionen ruft nur die Oberfläche.
import { RUETHERS, RUETHER_BY_ID } from '../../../data.js';

export const UPTOBER = { from: '2027-10-01', to: '2027-10-24', ziel: 10, tage: 24 };
export const GEISTER = RUETHERS.map(r => r.id);
export const FALLE = 'geisterfalle';
export const FALLEN_AM_TAG = 4;          // so viele Geisterfallen geben Arenasiege höchstens an einem Tag
export const TAKT = 20 * 60_000;         // alle 20 Minuten spuken zwei andere Geister
const B = 'art/jahr/m10-uptober/b';
const TAG = /^2027-10-(0[1-9]|1\d|2[0-4])$/, DATUM = /^\d{4}-\d\d-\d\d$/, KEY = /^\d{1,9}:[01]$/;
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const int = (v, max) => (Number.isFinite(+v) ? Math.max(0, Math.min(max, Math.floor(+v))) : 0);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tagKey = t => { const d = new Date(+t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const prozent = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toLocaleString('de-DE', { maximumFractionDigits: 1 })} %`;

// Prüfung beim Laden: raw kann alles sein
export function clean(raw) {
  const r = obj(raw), st = obj(r.stempel), g = obj(r.geister), f = obj(r.fallen);
  return {
    stempel: Object.fromEntries(Object.keys(st).filter(k => TAG.test(k) && st[k] === true).sort().map(k => [k, true])),   // Tage mit Stempel
    bis: typeof r.bis === 'string' && DATUM.test(r.bis) ? r.bis : '',                                                    // bis zu diesem Kurstag ist gestempelt
    rakete: r.rakete === true,                                                                                           // Belohnung für 10 Stempel abgeholt
    geister: Object.fromEntries(GEISTER.map(id => [id, int(g[id], 999)])),                                               // gefangene Geister je Rüther
    weg: (Array.isArray(r.weg) ? r.weg : []).filter(k => typeof k === 'string' && KEY.test(k)).slice(-12),               // gefangene Erscheinungen dieses Takts
    meister: r.meister === true,                                                                                         // Belohnung für alle fünf abgeholt
    fallen: { tag: typeof f.tag === 'string' && DATUM.test(f.tag) ? f.tag : '', n: int(f.n, FALLEN_AM_TAG) },             // Fallen aus Arenasiegen heute
    tachionen: r.tachionen === true,                                                                                     // Tachionenbitcoin im Uptober besiegt
    fest: r.fest === true,                                                                                               // am Schanzenfest in der Hüttenbergstraße gewonnen
  };
}
export const stempelZahl = s => Object.keys(s?.stempel || {}).length;
export const geisterZahl = s => GEISTER.filter(id => s?.geister?.[id] > 0).length;

// ---------- Uptober ----------
// Stempel aus dem Kursverlauf nachtragen (einmal je Kurstag, auch für verpasste Tage und nach dem 24.10.). Liefert die Zahl der neuen.
export function stempeln(api) {
  const k = api.kurs(), s = api.state;
  if (!k || s.bis === k.tag) return 0;
  let neu = 0;
  for (const v of k.verlauf) if (v.tag >= UPTOBER.from && v.tag <= UPTOBER.to && v.tag < k.tag && !s.stempel[v.tag] && k.steigt(v.tag)) { s.stempel[v.tag] = true; neu++; }
  s.bis = k.tag;
  const n = stempelZahl(s);
  if (neu) { api.sfx('coin'); api.toast(`Uptober-Stempel: ${n} von ${UPTOBER.ziel}`, { icon: 'coin', kind: 'achievement' }); }
  if (n >= UPTOBER.ziel && !s.rakete) {
    s.rakete = true;
    api.give('christian', 'legendaer', 'rakete');
    api.sfx('levelup'); api.haptic([40, 60, 80]); api.fx.regen(21);
    api.toast('Uptober geschafft: Christian (Legendär) mit Rakete ist in deiner Sammlung.', { icon: 'star', kind: 'achievement' });
    api.online.feed('hat 10 Uptober-Stempel und den legendären Raketen-Christian!');
  }
  api.save();
  return neu;
}
// Zustand eines Tages auf der Stempelkarte: 'up' (Stempel), 'down' (Kurs fiel), 'heute', 'offen' (kommt noch), 'leer' (kein Kurs bekannt)
export function tagStand(s, k, tag, heute) {
  if (s.stempel[tag]) return 'up';
  if (tag === heute) return 'heute';
  if (tag > heute) return 'offen';
  return k && k.steigt(tag) === false ? 'down' : 'leer';
}

// ---------- Geisterjagd ----------
const hash = (a, b) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
// Zwei Erscheinungen je Takt um den Spieler, fest an einem Raster von rund 110 m (sie wandern nicht mit jedem Schritt mit). Im Lauf von
// fünf Takten kommt jeder der fünf Geister einmal als erster. weg = schon gefangene Erscheinungen. Rein.
export function geisterUm(pos, t, weg = []) {
  if (!Number.isFinite(pos?.lat) || !Number.isFinite(pos?.lon)) return [];
  const takt = Math.floor(+t / TAKT), ay = Math.round(pos.lat / 0.001), ax = Math.round(pos.lon / 0.0015), a = takt % 5, b = (a + 1 + hash(takt, 7) % 4) % 5, out = [];
  [a, b].forEach((gi, i) => {
    const key = `${takt}:${i}`, h = hash(takt * 31 + i, ay * 7919 + ax);
    if (!weg.includes(key)) out.push({ id: `m10-geist-${takt}-${i}`, key, geist: GEISTER[gi], lat: ay * 0.001 + ((h % 1000) / 1000 - 0.5) * 0.0016, lon: ax * 0.0015 + (((h >>> 10) % 1000) / 1000 - 0.5) * 0.0024 });
  });
  return out;
}
// Geister als antippbare Kartendeko (welt.js deco): das echte Gesicht, halb durchsichtig (css/jahr/m10-uptober-b.css .m10b-geist)
export const geisterDeko = (pos, t, weg) => geisterUm(pos, t, weg).map(g => ({ ...g, size: 48, tap: true, cls: 'm10b-geist', html: `<img src="sprites/${g.geist}.png" alt="">` }));
// Fledermäuse um den Spieler, reine Deko (am selben Raster)
export function fledermaeuse(pos) {
  if (!Number.isFinite(pos?.lat) || !Number.isFinite(pos?.lon)) return [];
  const ay = Math.round(pos.lat / 0.001), ax = Math.round(pos.lon / 0.0015);
  return [0, 1, 2].map(i => { const h = hash(ay * 13 + i, ax * 17 + i); return { id: `m10-bat-${i}`, lat: ay * 0.001 + ((h % 1000) / 1000 - 0.5) * 0.003, lon: ax * 0.0015 + (((h >>> 10) % 1000) / 1000 - 0.5) * 0.0045, size: 40, cls: `m10b-bat m10b-bat${i}`, html: '<i></i>' }; });
}
// Antippen einer Erscheinung: 'weg' (gibt es nicht mehr), 'ohne' (keine Falle), 'gefangen'
export function fangen(d, api) {
  const s = api.state, id = d?.geist;
  if (!api.z.teil.halloween || !GEISTER.includes(id) || !KEY.test(d.key || '') || s.weg.includes(d.key)) return 'weg';
  if (!api.inv.take(FALLE)) {
    api.toast('Deine Hand geht durch ihn durch. Ohne Geisterfalle fängst du keinen Geist.', { icon: 'lock' });
    return 'ohne';
  }
  s.geister[id] = int(s.geister[id] + 1, 999);
  s.weg = [...s.weg, d.key].slice(-12);
  api.give(id, 'selten', 'geist');
  api.xp(40); api.sfx('quest'); api.haptic([30, 40, 60]);
  const fehlt = GEISTER.length - geisterZahl(s);
  api.toast(`${RUETHER_BY_ID[id].name} sitzt in der Falle und spukt jetzt bei dir. ${fehlt ? `Noch ${fehlt} von 5.` : 'Alle fünf Geister gefangen!'}`, { icon: 'star', kind: 'achievement' });
  if (!fehlt && !s.meister) {
    s.meister = true;
    api.pick('legendaer', 'geist', 'Geisterjagd');
    api.online.feed('hat alle fünf Geister-Rüther gefangen!');
  }
  api.save();
  return 'gefangen';
}
// Arenasieg in der Halloween-Woche: eine Geisterfalle, in der Spukfestung zwei, höchstens FALLEN_AM_TAG am Tag. Liefert die Zahl.
export function fallenFuerSieg(e, api) {
  const s = api.state, tag = tagKey(api.now()), schon = s.fallen.tag === tag ? s.fallen.n : 0, n = Math.min(e.arena === 'm10-spukfestung' ? 2 : 1, FALLEN_AM_TAG - schon);
  if (n <= 0) return 0;
  s.fallen = { tag, n: schon + n };
  api.inv.add(FALLE, n);
  api.toast(n > 1 ? `+${n} Geisterfallen` : '+1 Geisterfalle', { icon: 'lock', kind: 'achievement' });
  return n;
}

// ---------- Einstiege im Event-Screen ----------
export function sections(api) {
  const z = api.z, s = api.state, n = stempelZahl(s), out = [];
  if (z.teil.halloween) out.push({ id: 'geister', title: 'Geisterjagd', text: `${geisterZahl(s)} von 5 Geistern · ${api.inv.get(FALLE)} Geisterfallen. Die Geister spuken auf der Karte.`, go: 'Jagdbuch', face: `${B}/icon-falle.png`, done: s.meister });
  out.push({ id: 'uptober', title: 'Uptober', text: s.rakete ? `${n} Stempel. Die Rakete ist gezündet.` : z.teil.uptober ? `${n} von ${UPTOBER.ziel} Stempeln. Jeder grüne Bitcoin-Tag gibt einen.` : `${n > UPTOBER.ziel ? `${n} Stempel` : `${n} von ${UPTOBER.ziel} Stempeln`}. Der Uptober ist abgerechnet.`, go: 'Stempelkarte', face: 'christian', done: s.rakete });
  if (z.teil.uptober) out.push({ id: 'tachionen', title: 'Der Tachionenbitcoin ist zurück', text: 'Neuschwabenland, bis 24.10.: mehr HP, doppelte Belohnung. Die Charter-Haunebu fliegt gratis hin.', go: 'Hinfliegen', face: 'art/boss-tachionen.png', done: s.tachionen });
  return out;
}

// ---------- Screen: Stempelkarte und Jagdbuch ----------
let vorn = 'uptober'; // welcher Teil oben steht (der Einstieg, über den der Screen geöffnet wurde)
export function oeffnen(id, api) { vorn = id === 'geister' ? 'geister' : 'uptober'; api.open(); }

export function karteHtml(api) {
  const s = api.state, k = api.kurs(), heute = k?.tag || tagKey(api.now()), n = stempelZahl(s);
  const tage = Array.from({ length: UPTOBER.tage }, (_, i) => `2027-10-${String(i + 1).padStart(2, '0')}`);
  const titel = { up: 'Kurs gestiegen: Stempel', down: 'Kurs gefallen', heute: 'heute', offen: 'kommt noch', leer: 'kein Kurs bekannt' };
  const live = !k ? 'Gerade kommt kein Kurs an. Stempel werden nachgetragen, sobald er wieder da ist.'
    : heute > UPTOBER.to ? 'Der Uptober ist vorbei. Fehlende Tage werden nachgetragen, sobald ihr Kurs feststeht.'
      : `Heute bisher ${prozent(k.change)}. Den Stempel gibt es, wenn der Tag grün schließt.`;
  return `<section class="m10b-karte panel">
    <header class="m10b-kopf"><div class="frame r-legendaer${s.rakete ? ' x-skin x-rakete x-rakete-christian' : ''}"><img src="sprites/christian.png" alt=""></div>
      <div><b>Uptober</b><span class="sub">„Im Oktober steigt Bitcoin immer.“ Christian, Ex-Vice-President</span></div></header>
    <div class="m10b-tage">${tage.map((t, i) => { const st = tagStand(s, k, t, heute); return `<div class="m10b-tag s-${st}" title="${i + 1}.10.: ${titel[st]}"><i>${i + 1}</i></div>`; }).join('')}</div>
    <p class="m10b-stand"><b>${n > UPTOBER.ziel ? `${n} Stempel` : `${n} von ${UPTOBER.ziel} Stempeln`}</b><span class="sub">1. bis 24.10.: Jeder Tag, an dem der echte Bitcoin-Kurs höher schließt als am Tag davor, gibt allen einen Stempel.</span></p>
    <p class="m10b-live sub">${esc(live)}</p>
    <p class="jahr-prize${s.rakete ? ' got' : ''}">${s.rakete ? 'Abgeholt: Christian (Legendär) mit Rakete' : `Ab ${UPTOBER.ziel} Stempeln: Christian (Legendär) mit Rakete`}</p>
  </section>`;
}
export function jagdHtml(api) {
  const s = api.state, fallen = api.inv.get(FALLE);
  return `<section class="m10b-jagd panel">
    <header class="m10b-kopf"><img class="m10b-bild" src="${B}/icon-falle.png" alt="">
      <div><b>Geisterjagd</b><span class="sub">Bis 31.10. spuken Geister-Rüther auf der Karte. Antippen fängt sie. Jeder Fang kostet eine Geisterfalle.</span></div></header>
    <div class="m10b-geister">${GEISTER.map(id => `<div class="m10b-g${s.geister[id] ? '' : ' fehlt'}"><div class="frame r-selten${s.geister[id] ? ` x-skin x-geist x-geist-${id}` : ''}"><img src="sprites/${id}.png" alt=""></div>
      <span>${esc(RUETHER_BY_ID[id].name)}</span><span class="sub">${s.geister[id] ? `${s.geister[id]} gefangen` : 'spukt noch'}</span></div>`).join('')}</div>
    <p class="m10b-stand"><b>${fallen} ${fallen === 1 ? 'Geisterfalle' : 'Geisterfallen'}</b><span class="sub">Fallen gibt es nur für Missionen und Arenasiege (Spukfestung zwei, sonst eine, höchstens ${FALLEN_AM_TAG} am Tag). Im Shop gibt es keine.</span></p>
    <p class="jahr-prize${s.meister ? ' got' : ''}">${s.meister ? 'Abgeholt: legendärer Geister-Rüther' : 'Alle fünf Geister: ein legendärer Geister-Rüther nach Wahl'}</p>
  </section>`;
}
export const screen = {
  get title() { return vorn === 'geister' ? 'Geisterjagd' : 'Uptober'; },
  mount(el) { el.innerHTML = '<div class="m10b-screen"></div>'; screen.el = el.firstChild; },
  show(api) {
    if (!screen.el) return;
    const teile = [karteHtml(api), ...(api.z.teil.halloween ? [jagdHtml(api)] : [])]; // vor dem 25.10. ist von der Geisterjagd nichts zu sehen
    screen.el.innerHTML = (vorn === 'geister' ? teile.reverse() : teile).join('');
  },
};
