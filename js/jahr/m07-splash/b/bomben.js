// Hagener Summer Splash: System „Wasserbomben“ (Adolf gegen BTC). Rein, ohne DOM (test/jahr/m07-splash-b-bomben.test.mjs).
// Bis zu 3 Würfe am Tag auf einen Rüther des anderen Spielers, je Wurf eine Online-Nachricht. Der Getroffene antwortet mit einer
// zweiten: „Treffer“ (sein Rüther ist eine Stunde nass, −10 % Stärke) oder „Schirm“ (abgefangen, der Werfer wird selbst nass).
// Bomben gibt es nur aus Fängen und Stops, Schirme nur aus Arenasiegen. Am Monatsende ist Splash-König, wer die meisten Treffer hat.
import { RUETHERS, RUETHER_BY_ID } from '../../../data.js';
import { tagOf } from '../../muster.js';

export const ART = 'm07-bombe';
export const PRO_TAG = 3, EIMER = 6, SCHIRME = 2, NASS_MS = 3_600_000, NASS_K = 0.9;
// Geworfen wird nur im Juli 2027, in fester Zeit (Geräte und GitHub Action rechnen gleich): 1.7. 00:00 bis 1.8. 00:00 deutscher Sommerzeit
export const START = Date.UTC(2027, 5, 30, 22), ENDE = Date.UTC(2027, 6, 31, 22);
const BOX_MAX = 20, ID = /^[\w-]{43}$/;
const RIDS = RUETHERS.map(r => r.id);
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const int = (v, min, max) => (Number.isFinite(+v) ? Math.max(min, Math.min(max, Math.floor(+v))) : min);
const zeit = v => (Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0);

// ---------- Online-Art 'm07-bombe' ----------
// Wurf { to, r } (r = Rüther, auf den gezielt wird), Antwort des Getroffenen { to: Werfer, a: 'h' | 's', r } (h = Treffer, s = Schirm).
// Fach = { box: { [Empfänger]: [{ from, t, r, a? }] } (die letzten 20), n: { [Werfer]: [Tag, Würfe] } (Limit 3 am Tag),
//   p: { [Werfer]: { [Ziel]: [Würfe, Antworten] } } (eine Antwort zählt nur auf einen offenen Wurf),
//   s: { [Werfer]: [Treffer, abgefangen, Würfe] } } (Wertung für den Splash-König)
export const bombenArt = {
  clean(d) {
    if (!plain(d) || !ID.test(d.to) || !RIDS.includes(d.r)) return null;
    if (d.a != null) return d.a === 'h' || d.a === 's' ? { to: d.to, a: d.a, r: d.r } : null;
    return { to: d.to, r: d.r };
  },
  apply(fach, { id, t, d }, { players }) {
    if (d.to === id || !Object.hasOwn(players, d.to)) return; // nur an andere, bekannte Spieler
    const zahl = w => ((fach.s ||= {})[w] ||= [0, 0, 0]);
    const ablegen = x => { const box = ((fach.box ||= {})[d.to] ||= []); box.push(x); box.splice(0, box.length - BOX_MAX); };
    if (d.a) {
      const p = fach.p?.[d.to]?.[id];
      if (!p || p[1] >= p[0]) return; // keine Antwort ohne offenen Wurf
      p[1]++; zahl(d.to)[d.a === 'h' ? 0 : 1]++;
      ablegen({ from: id, t, r: d.r, a: d.a });
      return;
    }
    if (t < START || t >= ENDE) return;
    const n = (fach.n ||= {}), day = tagOf(t), mine = n[id]?.[0] === day ? n[id][1] : 0;
    if (mine >= PRO_TAG) return;
    n[id] = [day, mine + 1];
    (((fach.p ||= {})[id] ||= {})[d.to] ||= [0, 0])[0]++;
    zahl(id)[2]++;
    ablegen({ from: id, t, r: d.r });
  },
};

// ---------- Spielstand (save.jahr['m07-splash'].sys) ----------
// seit: bis zu welchem Zeitpunkt die Post je Absender ausgepackt ist, nass: { rüther: nass bis }, wurf: [Tag, eigene Würfe heute],
// antwort: noch nicht gesendete Antworten, log: letzte Ereignisse für den Screen, krone: 0 offen, 1 gewertet, 2 Splash-König
const LOG_ARTEN = ['wurf', 'treffer', 'schirm', 'nass', 'abwehr'];
export function clean(raw) {
  const r = plain(raw) ? raw : {}, seit = plain(r.seit) ? r.seit : {}, nass = plain(r.nass) ? r.nass : {};
  return {
    seit: Object.fromEntries(Object.keys(seit).filter(k => ID.test(k) && zeit(seit[k])).slice(-20).map(k => [k, zeit(seit[k])])),
    nass: Object.fromEntries(RIDS.filter(id => Object.hasOwn(nass, id) && zeit(nass[id])).map(id => [id, zeit(nass[id])])),
    wurf: Array.isArray(r.wurf) ? [int(r.wurf[0], 0, 1e7), int(r.wurf[1], 0, PRO_TAG)] : [0, 0],
    antwort: (Array.isArray(r.antwort) ? r.antwort : []).filter(x => plain(x) && ID.test(x.to) && (x.a === 'h' || x.a === 's') && RIDS.includes(x.r)).slice(-20).map(x => ({ to: x.to, a: x.a, r: x.r })),
    log: (Array.isArray(r.log) ? r.log : []).filter(x => plain(x) && LOG_ARTEN.includes(x.k) && RIDS.includes(x.r)).slice(-12)
      .map(x => ({ k: x.k, n: typeof x.n === 'string' ? x.n.slice(0, 24) : '?', r: x.r, t: zeit(x.t) })),
    geworfen: int(r.geworfen, 0, 1e6), treffer: int(r.treffer, 0, 1e6), nassGeworden: int(r.nassGeworden, 0, 1e6), abgewehrt: int(r.abgewehrt, 0, 1e6),
    krone: int(r.krone, 0, 2),
  };
}

// ---------- Helfer ----------
export const rname = id => RUETHER_BY_ID[id]?.name || id;
export const genitiv = name => (/[sßxz]$/i.test(name) ? `${name}’` : `${name}s`);
const ich = api => api.online.players().find(p => p.me)?.id || null;
const nick = (api, id) => api.online.players().find(p => p.id === id)?.nickname || 'Jemand';
// Feed-Meldung („Adolf hat BTCs Christian erwischt“): geht sie nicht raus, fehlt nur die Zeile im Feed
const melde = (api, text) => { try { Promise.resolve(api.online.feed(text)).catch(() => {}); } catch { /* kein Feed */ } };
const merke = (st, k, n, r, t) => { st.log.push({ k, n: String(n).slice(0, 24), r, t }); st.log.splice(0, st.log.length - 12); };
// Wer beim Schirm nass wird: der erste Rüther im eigenen Team
function anfuehrer(api) {
  const box = api.box(), id = box.find(i => i.uid === api.team()[0])?.id;
  return RIDS.includes(id) ? id : RIDS.includes(box[0]?.id) ? box[0].id : 'viktor';
}
export const nassJetzt = (st, t) => RIDS.filter(id => (st?.nass?.[id] || 0) > t);
// Faktoren für den Kampf: jeder nasse Rüther −10 % Stärke (welt.js battle, units)
export function nassFaktoren(sys, t) {
  const ids = nassJetzt(sys, t);
  return ids.length ? { units: Object.fromEntries(ids.map(id => [id, NASS_K])) } : null;
}
// Würfe heute: der eigene Zähler und der Stand der Online-Welt, das Größere gilt
export function heute(api) {
  const st = api.state, tag = tagOf(+api.now()), me = ich(api), n = me && api.online.fach(ART)?.n?.[me];
  return Math.max(st.wurf[0] === tag ? st.wurf[1] : 0, n?.[0] === tag ? n[1] : 0);
}
// Wertung aus dem Fach: [{ id, nickname, treffer, abgefangen, wuerfe, me, fuehrt }], die meisten Treffer zuerst
export function wertung(fach, players = []) {
  const rows = players.map(p => { const s = fach?.s?.[p.id] || [0, 0, 0]; return { id: p.id, nickname: p.nickname, me: !!p.me, treffer: s[0] | 0, abgefangen: s[1] | 0, wuerfe: s[2] | 0 }; })
    .sort((a, b) => b.treffer - a.treffer || a.wuerfe - b.wuerfe || (a.id < b.id ? -1 : 1));
  const top = rows[0]?.treffer || 0;
  return rows.map(r => ({ ...r, fuehrt: top > 0 && r.treffer === top }));
}

// ---------- Ereignisse: Bomben aus Fängen und Stops, Schirme aus Arenasiegen (nur im Fenster) ----------
export function fuellen(api, was) {
  if (!api.z.aktiv || api.inv.get('bombe') >= EIMER) return false;
  const n = api.inv.add('bombe');
  api.toast(`${was}: eine Wasserbombe. Eimer ${n} von ${EIMER}.`, { icon: 'bag' });
  return true;
}
export function schirmHolen(api) {
  if (!api.z.aktiv || api.inv.get('schirm') >= SCHIRME) return false;
  const n = api.inv.add('schirm');
  api.toast(`Arenasieg: ein Schirm. Der fängt die nächste Wasserbombe ab. (${n} von ${SCHIRME})`, { icon: 'trophy' });
  return true;
}

// ---------- Werfen ----------
let wirft = false, sendet = false, pauseBis = 0;
// { ok } oder { ok: false, reason: 'vorbei' | 'offline' | 'ziel' | 'limit' | 'leer' | 'moment' }
export async function werfen(api, to, r) {
  if (!api.z.aktiv) return { ok: false, reason: 'vorbei' };
  if (!api.online.live) return { ok: false, reason: 'offline' };
  if (!RIDS.includes(r) || !api.online.players().some(p => p.id === to && !p.me)) return { ok: false, reason: 'ziel' };
  if (heute(api) >= PRO_TAG) return { ok: false, reason: 'limit' };
  if (api.inv.get('bombe') < 1) return { ok: false, reason: 'leer' };
  if (wirft) return { ok: false, reason: 'moment' };
  wirft = true;
  try {
    const n = heute(api), sent = await api.online.send(ART, { to, r });
    if (!sent) return { ok: false, reason: 'offline' };
    const st = api.state, t = +api.now(); // der Spielstand kann inzwischen ein anderer sein: neu holen
    api.inv.take('bombe');
    st.wurf = [tagOf(t), Math.min(PRO_TAG, n + 1)];
    st.geworfen++;
    merke(st, 'wurf', nick(api, to), r, t);
    api.save();
    return { ok: true, left: PRO_TAG - st.wurf[1] };
  } catch { return { ok: false, reason: 'offline' }; } finally { wirft = false; }
}

// ---------- Post auspacken: Würfe auf mich, Antworten auf meine Würfe. Liefert, was passiert ist (für Tests und Screen) ----------
export function auspacken(api) {
  const fach = api.online.fach(ART), me = ich(api);
  if (!fach || !me) return [];
  const st = api.state, t = +api.now(), out = [];
  const neu = (fach.box?.[me] || []).filter(x => plain(x) && ID.test(x.from) && RIDS.includes(x.r) && x.t > (st.seit[x.from] || 0)).sort((a, b) => a.t - b.t);
  for (const x of neu) {
    st.seit[x.from] = x.t;
    const name = nick(api, x.from);
    if (x.a === 'h') { // mein Wurf hat getroffen
      st.treffer++;
      merke(st, 'treffer', name, x.r, t);
      api.toast(`Treffer! ${genitiv(name)} ${rname(x.r)} ist nass.`, { icon: 'star', kind: 'achievement' });
      melde(api, `hat ${genitiv(name)} ${rname(x.r)} erwischt`);
      out.push({ k: 'treffer', von: x.from, r: x.r });
    } else if (x.a === 's') { // mein Wurf ist am Schirm abgeprallt: mein erster Rüther wird nass
      const r = anfuehrer(api);
      st.nass[r] = t + NASS_MS; st.nassGeworden++;
      merke(st, 'schirm', name, r, t);
      api.toast(`${genitiv(name)} Schirm! Die Bombe kommt zurück: ${rname(r)} ist nass.`, { icon: 'lock' });
      melde(api, `ist an ${genitiv(name)} Schirm abgeprallt und selbst nass`);
      out.push({ k: 'schirm', von: x.from, r });
    } else if (api.inv.take('schirm')) { // Wurf auf mich, der Schirm fängt ihn ab
      st.abgewehrt++;
      st.antwort.push({ to: x.from, a: 's', r: x.r });
      merke(st, 'abwehr', name, x.r, t);
      api.toast(`Dein Schirm hat ${genitiv(name)} Wasserbombe abgefangen. ${name} wird selbst nass.`, { icon: 'trophy' });
      out.push({ k: 'abwehr', von: x.from, r: x.r });
    } else { // Wurf auf mich trifft
      st.nass[x.r] = t + NASS_MS; st.nassGeworden++;
      st.antwort.push({ to: x.from, a: 'h', r: x.r });
      merke(st, 'nass', name, x.r, t);
      api.toast(`${name} hat ${rname(x.r)} erwischt. Nass: eine Stunde −10 % Stärke.`, { icon: 'lightning' });
      api.haptic([40, 60, 40]);
      out.push({ k: 'nass', von: x.from, r: x.r });
    }
  }
  st.antwort.splice(0, st.antwort.length - 20);
  for (const k of Object.keys(st.seit).slice(0, -20)) delete st.seit[k];
  return out;
}
// Eine offene Antwort senden (je Aufruf höchstens eine; nach einem Fehlschlag 30 s Ruhe). true = gesendet
export async function antworten(api) {
  const x = api.state.antwort[0];
  if (!x || sendet || !api.online.live || +api.now() < pauseBis) return false;
  sendet = true;
  try {
    if (!await api.online.send(ART, x)) { pauseBis = +api.now() + 30_000; return false; }
    const q = api.state.antwort, i = q.findIndex(y => y.to === x.to && y.a === x.a && y.r === x.r);
    if (i >= 0) q.splice(i, 1);
    api.save();
    return true;
  } catch { pauseBis = +api.now() + 30_000; return false; } finally { sendet = false; }
}
export const ruheAus = () => { pauseBis = 0; }; // Tests: Wartezeit nach einem Fehlschlag aufheben

// Abgetrocknete Rüther austragen. true = etwas hat sich geändert
export function trocknen(st, t) {
  let changed = false;
  for (const id of Object.keys(st.nass)) if (st.nass[id] <= t) { delete st.nass[id]; changed = true; }
  return changed;
}
// Monatsende: Splash-König ist, wer die meisten Treffer hat (mindestens einen; bei Gleichstand beide). Gewertet wird, sobald nach
// dem 31.7. ein Stand der Online-Welt da ist; kommt später noch ein Treffer nach, kann die Krone nachrücken, weg geht sie nie.
export function kroenen(api) {
  const st = api.state;
  if (!api.z.vorbei || st.krone === 2) return false;
  const fach = api.online.fach(ART), me = ich(api);
  if (!fach || !me) return false;
  const koenig = wertung(fach, api.online.players()).some(r => r.me && r.fuehrt);
  if (!koenig && st.krone === 1) return false;
  st.krone = koenig ? 2 : 1;
  if (koenig) {
    api.toast('Du bist Splash-König. Ganz Hagen ist nass, und du warst es.', { icon: 'trophy', kind: 'achievement' });
    melde(api, 'ist Splash-König 2027');
  }
  return true;
}

// ---------- Sicht für den Screen ----------
const LOG_TEXT = {
  wurf: x => `Du wirfst auf ${genitiv(x.n)} ${rname(x.r)}.`,
  treffer: x => `Treffer: ${genitiv(x.n)} ${rname(x.r)} ist nass.`,
  schirm: x => `${genitiv(x.n)} Schirm. Dein ${rname(x.r)} ist nass.`,
  nass: x => `${x.n} hat deinen ${rname(x.r)} erwischt.`,
  abwehr: x => `Dein Schirm fängt ${genitiv(x.n)} Bombe ab.`,
};
export const NASS_SPRUCH = {
  christian: 'Nass. Der Kurs steigt trotzdem um 70 Prozent.', hildegard: 'Nass. Wer war das? Familientreffen. Jetzt.', micha: 'Nass. Die PS3 hat nichts abbekommen.',
  viktor: 'Nass. Zum ersten Mal seit Jahren.', ramona: 'Nass. Die M&Ms sind trocken geblieben.',
};
const uhr = t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
export function sicht(api) {
  const st = api.state, t = +api.now(), live = api.online.live, players = live ? api.online.players() : [], fach = live ? api.online.fach(ART) : null;
  const n = heute(api), bomben = api.inv.get('bombe'), aktiv = api.z.aktiv;
  const grund = !aktiv ? 'Der Summer Splash ist vorbei.' : !live ? 'Die Online-Welt ist aus. Ohne sie fliegt keine Bombe.' : !players.some(p => !p.me) ? 'Niemand da zum Nassmachen.'
    : n >= PRO_TAG ? 'Drei Würfe am Tag. Morgen wieder.' : bomben < 1 ? 'Der Eimer ist leer. Bomben gibt es bei Fängen und an Planschbecken.' : '';
  return {
    aktiv, live, bomben, eimer: EIMER, schirme: api.inv.get('schirm'), schirmMax: SCHIRME, heute: n, proTag: PRO_TAG, darf: !grund, grund,
    ruether: RIDS.map(id => ({ id, name: rname(id), nass: (st.nass[id] || 0) > t, bis: (st.nass[id] || 0) > t ? uhr(st.nass[id]) : '', spruch: NASS_SPRUCH[id] || 'Nass.' })),
    ziele: players.filter(p => !p.me).map(p => ({ id: p.id, nickname: p.nickname, avatar: p.avatar })),
    wertung: wertung(fach, players),
    log: st.log.slice().reverse().map(x => LOG_TEXT[x.k](x)),
    krone: st.krone,
  };
}
export const FEHLER = {
  vorbei: 'Der Summer Splash ist vorbei.', offline: 'Die Online-Welt ist aus. Ohne sie fliegt keine Bombe.', ziel: 'Da ist niemand.',
  limit: 'Drei Würfe am Tag. Morgen wieder.', leer: 'Der Eimer ist leer. Bomben gibt es bei Fängen und an Planschbecken.', moment: 'Die letzte Bombe fliegt noch.',
};
