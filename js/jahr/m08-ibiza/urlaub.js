// August 2027 „Playa Rüther“: was das normale Spiel über den Urlaub weiß. Liest den Stand der Ibiza-Welt (save.ibiza, js/ibiza/kern.js
// cleanStand), ohne sie zu laden: Urlaubstag, Abenteuer, Sammlungen, Tagebuch, dazu das Wetter vor Ort und die Etappen mit ihren
// Belohnungen. Rein, ohne DOM (test/jahr/m08-ibiza-*.test.mjs). Der Stand kann alles sein (nie besucht, alt, kaputt).
import { RUETHERS, RUETHER_BY_ID } from '../../data.js';
import { showers } from '../../quest/ibiza-weather.js';
import { von, datum } from '../kern.js';

export const ABREISE = '2027-08-31'; // Termin des Finales, danach drei Tage Nachfrist (welt.js nach)
export const SKIN = 'ibiza';
// Abenteuer = Startpunkte der Welt ohne die Abreise; „Lange Hose“ zählt mit ihrem letzten Abschnitt
export const ABENTEUER = ['buffet', 'hose', 'bier', 'liegenkrieg', 'sauna', 'masterclass', 'strandverkauf', 'credits', 'landunter', 'rafting'];

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const obj = v => (plain(v) ? v : {});
const nat = (v, max = 1e9) => (Number.isFinite(+v) ? Math.min(max, Math.max(0, Math.floor(+v))) : 0);
const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

// ---------- Stand der Welt ----------
export const erlebt = (w, name) => !!obj(obj(w).missionen)[`missionen-${name}`]?.done;
// { da (eingereist), eingecheckt, tag, abenteuer, weg (abgereist), alben: [[id, n]], funde, zuletzt } oder null: noch nie da gewesen
export function stand(w) {
  if (!plain(w)) return null;
  const einmal = obj(w.einmal), alben = Object.entries(obj(w.alben)).map(([id, a]) => [id, Object.keys(obj(a)).length]).filter(([, n]) => n), buch = Array.isArray(w.buch) ? w.buch.at(-1)?.text : '';
  return {
    da: einmal['ankunft-da'] != null || plain(w.ort), eingecheckt: einmal['ankunft-fertig'] != null,
    tag: Math.max(1, nat(obj(obj(w.pakete).weltlauf).tage)), abenteuer: ABENTEUER.filter(a => erlebt(w, a)).length, weg: erlebt(w, 'abreise-4'),
    alben, funde: alben.reduce((s, [, n]) => s + n, 0), zuletzt: typeof buch === 'string' ? buch.slice(0, 160) : '',
  };
}

// ---------- Wetter vor Ort ----------
// Die Schauer hängen an der echten Uhr und sind für beide Spieler gleich. Zwei Abenteuer gehen nur, solange es nass ist: bis 25 Minuten nach
// dem Ablaufen (js/ibiza/uhr.js NACHFLUT_MS). → [{ von, bis }] in ms, was ab t noch kommt oder läuft
const TAG = 86_400_000, MIN = 60_000, NACH = 25 * MIN;
export function schauer(t, tage = 8) {
  const d = new Date(+t), out = [];
  for (let i = 0; i < tage; i++) {
    const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i), nr = Math.round((m.getTime() - m.getTimezoneOffset() * MIN) / TAG);
    for (const s of showers(nr)) { const a = m.getTime() + s.at + s.build, b = a + s.pour + s.ease + s.drain + NACH; if (b > +t) out.push({ von: a, bis: b }); }
  }
  return out;
}
const uhr = ms => new Date(ms).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const tagVon = ms => { const d = new Date(ms); return `${d.getDate()}.${d.getMonth() + 1}.`; };
export function wetter(t) {
  const l = schauer(t), heute = l.filter(s => tagVon(s.von) === tagVon(+t));
  if (heute[0]?.von <= +t) return `Land unter. In der Lobby steht das Wasser, noch bis ${uhr(heute[0].bis)}.`;
  if (heute.length) return `Heute Regen gegen ${heute.map(s => uhr(s.von)).join(' und ')}. Dann läuft die Lobby voll.`;
  return l.length ? `Sonne. Nächster Regen am ${tagVon(l[0].von)} gegen ${uhr(l[0].von)}.` : 'Sonne.';
}

// ---------- Etappen: Belohnungen für Fortschritt, ohne eine Mission zu verraten ----------
export const ETAPPEN = [
  { id: 'eingecheckt', name: 'Eingecheckt', ziel: 'Einchecken', ab: s => s.eingecheckt || s.abenteuer > 0, lohn: { coins: 2 }, text: '2 Super-Münzen' },
  { id: 'abenteuer3', name: 'Drei Abenteuer', ziel: 'Drei Abenteuer erleben', ab: s => s.abenteuer >= 3, lohn: { rarity: 'episch', id: 'random' }, text: 'ein Rüther (Episch, Ibiza)' },
  { id: 'funde60', name: '60 Entdeckungen', ziel: '60 Entdeckungen im Album', ab: s => s.funde >= 60, lohn: { coins: 3 }, text: '3 Super-Münzen' },
  { id: 'abenteuer6', name: 'Sechs Abenteuer', ziel: 'Sechs Abenteuer erleben', ab: s => s.abenteuer >= 6, lohn: { rarity: 'episch', id: 'choice' }, text: 'Rüther nach Wahl (Episch, Ibiza)' },
  { id: 'funde200', name: '200 Entdeckungen', ziel: '200 Entdeckungen im Album', ab: s => s.funde >= 200, lohn: { rarity: 'legendaer', id: 'random' }, text: 'ein Rüther (Legendär, Ibiza)' },
  { id: 'abgereist', name: 'Abgereist', ziel: 'Nach Hause kommen', termin: ABREISE, ab: s => s.weg, lohn: { rarity: 'legendaer', id: 'choice' }, text: 'Rüther nach Wahl (Legendär, Ibiza)' },
];
// Bucht, was erreicht und noch nicht abgeholt ist. Rückgabe: die neuen Etappen
export function belohne(api, s, rng = Math.random) {
  const lohn = api.peek()?.sys?.lohn || {}, neu = s ? ETAPPEN.filter(e => !lohn[e.id] && e.ab(s)) : [];
  for (const e of neu) {
    api.state.lohn[e.id] = true;
    let text = e.text;
    if (e.lohn.coins) api.coins.add(e.lohn.coins);
    else if (e.lohn.id === 'choice') api.pick(e.lohn.rarity, SKIN, `Playa Rüther: ${e.name}`);
    else { const r = RUETHERS[Math.floor(rng() * RUETHERS.length) % RUETHERS.length].id; api.give(r, e.lohn.rarity, SKIN); text = text.replace('ein Rüther', RUETHER_BY_ID[r].name); }
    api.toast(`${e.name}: ${text}`, { icon: 'star', kind: 'achievement' });
    if (e.id === 'abgereist') api.online.feed('ist aus Playa Rüther abgereist. Der Koffer flog zuerst.');
  }
  return neu;
}
// Der Safe im Zimmer: Was drin liegt, wäre nach dem August verloren. Einmal leeren, wenn auch die Nachfrist vorbei ist (ohne Sats-Faktor)
export function safeLeeren(api) {
  const w = api.ibiza(), n = nat(obj(obj(w).flags)['zimmer-safe']);
  if (!n) return 0;
  w.flags['zimmer-safe'] = 0;
  const k = api.sats.faktoren().k;
  api.sats.add(k > 0 ? Math.round(n / k) : n);
  api.toast(`Post aus Playa Rüther: ${n.toLocaleString('de-DE')} Sats aus dem Zimmersafe.`, { icon: 'bag', kind: 'sats' });
  return n;
}

// ---------- Spielstand des Monats ----------
// lohn: abgeholte Etappen · alben: Name und Umfang jeder Sammlung, wie die Welt sie beim Betreten nennt · vorher: Stand vor dem letzten Besuch ·
// funde: Entdeckungen nach dem letzten Besuch (für den Jahresrückblick, der den Stand der Welt nicht liest)
export function clean(raw) {
  const r = obj(raw), v = r.vorher;
  return {
    lohn: Object.fromEntries(ETAPPEN.filter(e => obj(r.lohn)[e.id]).map(e => [e.id, true])),
    alben: Object.fromEntries(Object.entries(obj(r.alben)).filter(([id, a]) => /^[a-z0-9-]{2,48}$/.test(id) && Array.isArray(a) && typeof a[0] === 'string' && nat(a[1])).slice(0, 80).map(([id, a]) => [id, [a[0].slice(0, 40), nat(a[1], 9999)]])),
    vorher: plain(v) ? { funde: nat(v.funde), abenteuer: nat(v.abenteuer) } : null,
    funde: nat(r.funde, 9999),
  };
}
// Ereignis „welt“ (js/app.js): beim Betreten (rein) und beim Verlassen der Welt, alben = [[id, Name, Umfang]]
export function besuch(api, { rein = false, alben = [] } = {}) {
  const s = stand(api.ibiza()), st = api.state;
  if (rein) st.vorher = { funde: s?.funde || 0, abenteuer: s?.abenteuer || 0 };
  st.funde = Math.max(nat(st.funde), s?.funde || 0);
  st.alben = clean({ alben: Object.fromEntries(alben.map(([id, name, n]) => [id, [name, n]])) }).alben;
}

// ---------- Kopf des Event-Screens: Wo steht der Urlaub gerade? ----------
const LAGE = [[1, 'Frisch angekommen. Das Bändchen sitzt, der Koffer ist noch zu.'], [2, 'Ihr wisst jetzt, wo das Buffet ist. Die Engländer wissen es länger.'], [4, 'Halbzeit. Keiner weiß mehr, welcher Wochentag ist. Hildegard schon.'],
  [7, 'Eigentlich wäre heute Abreise. Eigentlich.'], [8, 'Der Bus war voll. Also: noch eine Woche.'], [15, 'Das Personal grüßt mit Vornamen. Viktor war noch nicht im Wasser.']];
export function kopf(z, w, sys) {
  const s = stand(w), y = clean(sys), heim = +z.now >= von(ABREISE), offen = ETAPPEN.filter(e => !y.lohn[e.id]);
  const voll = (s?.alben || []).filter(([id]) => y.alben[id]).map(([id, n]) => ({ name: y.alben[id][0], n, von: y.alben[id][1] })).sort((a, b) => b.n / b.von - a.n / a.von)[0];
  const neu = s && y.vorher ? [[s.abenteuer - y.vorher.abenteuer, 'Abenteuer', 'Abenteuer'], [s.funde - y.vorher.funde, 'Entdeckung', 'Entdeckungen']].filter(([n]) => n > 0).map(x => zahl(...x)).join(', ') : '';
  // je Art die nächste Etappe; die Abreise erst ab ihrem Termin
  const naechste = ['abenteuer', 'funde'].map(a => offen.find(e => e.id.startsWith(a))).concat(offen.find(e => e.id === 'eingecheckt'), heim ? offen.find(e => e.termin) : null).filter(Boolean), hat = ETAPPEN.filter(e => y.lohn[e.id]);
  return {
    face: 'hildegard',
    title: z.nach ? (s?.weg ? 'Letzte Urlaubstage' : 'Abreise') : s?.da ? `Urlaubstag ${s.tag}` : 'Einmal alles inklusive',
    text: s?.weg ? 'Der Koffer ist abgereist, ihr seid wieder da. Das Resort stellt keine Fragen.' : heim && s?.da ? 'Der Koffer steht auf dem Bett. Hildegard hat schon dreimal nachgezählt.'
      : s?.da ? LAGE.findLast(([ab]) => s.tag >= ab)[1] : 'Zwei Hotels, ein Strand, fünf Rüthers. Zimmer 3102 ist bezahlt, und die Engländer sind schon da.',
    zeilen: [
      s?.da && ['Erlebt', s.abenteuer ? zahl(s.abenteuer, 'Abenteuer', 'Abenteuer') : 'Noch kein Abenteuer. Einfach herumlaufen.'],
      s?.funde && ['Gesammelt', `${zahl(s.funde, 'Entdeckung', 'Entdeckungen')} in ${zahl(s.alben.length, 'Sammlung', 'Sammlungen')}`],
      voll && ['Am vollsten', `${voll.name}, ${voll.n} von ${voll.von}`],
      neu && ['Neu', `${neu} beim letzten Besuch`],
      s?.da && s.zuletzt && ['Tagebuch', `„${s.zuletzt}“`],
      ['Wetter', wetter(z.now)],
      !s?.weg && ['Heimflug', z.nach ? 'Bis 3.9. wartet die Haunebu auf den Koffer.' : heim ? 'Heute. Der Koffer liegt in Zimmer 3102.' : `Am ${datum(ABREISE)}`],
    ].filter(Boolean),
    lohn: [...naechste.map(e => ({ text: `${e.ziel}: ${e.text}` })), ...(hat.length ? [{ got: true, text: `Abgeholt: ${hat.map(e => e.name).join(', ')}` }] : [])],
  };
}
