// Weinlese an der Mosel, System „Postkarten“ (Agent B): Motive, Spielstand, Album, Senden und Empfangen. Ohne DOM (Tests, GitHub Action).
// Regeln: 30 Motive, nur erspielbar (8 durch die Missionen des Monats, 22 durch Fänge im September, nichts davon zu kaufen).
// Einmal am Tag eine Karte an den anderen Spieler: ein eigenes Motiv, ein Rüther als Absender, ein Spruch aus seiner Sammlung.
// Album: 5 Seiten mit je 6 Motiven. Ein eigenes Motiv zählt 1 Punkt, ein Motiv, das der andere geschickt hat, 2 Punkte.
// Eine Seite ist voll ab 6 Punkten; volle Seiten bringen ihre Belohnung von selbst, alle fünf den legendären Camping-Rüther nach Wahl.
import { RUETHERS, RUETHER_BY_ID, LINES } from '../../../data.js';
import { post } from '../../muster.js';
import { GEO } from './karten-geo.js';

export const ART = 'art/jahr/m09-mosel/b';
export const KIND = 'm09-karte';
export const N = 30, JE_SEITE = 6, SPRUCH_MAX = 40;
const IDS = RUETHERS.map(r => r.id); // Reihenfolge der fünf Rüther: Index in Nachricht und Spielstand
const SELTEN = ['selten', 'episch', 'legendaer'];

// Urlaubsgrüße der Rüther: stehen vorn in ihrer Sprüche-Sammlung für die Karten und mischen sich im September unter ihre Sprüche (welt.js mix)
export const MOSEL = {
  christian: ['Der Federweiße steigt mir um 70 Prozent in den Kopf.', 'Stellplatz mit Moselblick. Reine Wertanlage.', 'Dosenbier gibt es hier auch. Ich hab gefragt.'],
  hildegard: ['Christian! Micha! Die Heringe sind schon wieder krumm!', 'Auf dem Campingplatz bestimme ich. Der Platzwart weiß das nur noch nicht.', 'Familientreffen im Vorzelt. Jetzt.'],
  micha: ['Der Wohnwagen hat jetzt WLAN. Läuft über die PS3.', 'Am Stromkasten ist noch eine Dose frei. Für die PS3.', 'Ich hab eine PS3 geangelt. Läuft noch.'],
  viktor: ['Duschmarken sind was für Geringverdiener.', 'Ungeschlagene Argumentationslogik: Die Mosel ist auch Wasser.', 'Ich steh am Ufer, du nicht.'],
  ramona: ['Der Kiosk hatte Unlimited Credits. Jetzt hat er nichts mehr.', 'Ich hab M&Ms dabei. Die waren schon mal an der Mosel.', 'GAP gibt es hier nicht. Schlimmer Urlaub.'],
};
// Sprüche-Sammlung eines Rüthers für die Karte (feste Reihenfolge: der Index reist in der Nachricht)
export const sprueche = id => [...(MOSEL[id] || []), ...(LINES[id]?.appear || []), ...(LINES[id]?.fight || []), ...(LINES[id]?.caught || [])].slice(0, SPRUCH_MAX);
export const spruch = (r, s) => { const p = sprueche(IDS[r]); return p.length ? p[s % p.length] : ''; };
export const ruetherAt = r => RUETHER_BY_ID[IDS[r]] || RUETHERS[0];
// Bild eines Gesichts auf einer Karte: die fünf Rüther mit ihrem echten Pixel-Gesicht, Stefan und der Platzwart gezeichnet
export const gesicht = wer => (RUETHER_BY_ID[wer] ? `sprites/${wer}.png` : wer === 'stefan' ? 'art/boss-stefan.png' : `${ART}/boss-platzwart.png`);
export const bild = i => `${ART}/karte-${String(i).padStart(2, '0')}.png`;

// ---------- Die 30 Motive (Reihenfolge = Album: je sechs eine Seite; Bilder art/…/karte-NN.png, Gesichter karten-geo.js) ----------
// mission = gibt es mit dem ersten Erfolg dieser Mission; when(f) = Bedingung an die Fänge im September (f siehe clean)
// Motive aus Missionen nennen die Mission nicht: Vor ihrem Termin ist eine Mission nirgends zu sehen, auch nicht im Album
const m = (name, mission) => ({ name, mission, wie: 'Dieses Motiv gibt es für eine Mission an der Mosel.' });
const f = (name, wie, when) => ({ name, wie, when });
const camp = (i, name) => f(name, `Fange ${RUETHERS[i].name} als Camping-Rüther.`, x => x.camp[i] === '1');
const je = (i, name) => f(name, `Fange im September dreimal ${RUETHERS[i].name}.`, x => x.je[i] >= 3);
const anz = (n, name) => f(name, `Fange im September ${n} Rüther.`, x => x.n >= n);
const tage = (n, name) => f(name, `Fange im September an ${n} verschiedenen Tagen einen Rüther.`, x => x.tage.length >= n);
const sel = (i, name, was) => f(name, `Fange im September einen ${was} Rüther.`, x => x.sel[i] === '1');
export const MOTIVE = [
  // Seite 1: Anreise
  m('Hildegard weist ein', 'm09-wohnwagen'),
  anz(5, 'Christian baut das Vorzelt auf'),
  camp(0, 'Christian angelt'),
  je(2, 'Micha am Stromkasten'),
  tage(3, 'Drei Tage Regen'),
  sel(0, 'Seltener Stellplatz am Wasser', 'seltenen'),
  // Seite 2: Platzleben
  m('Viktor im Fluss', 'm09-duschpflicht'),
  m('Stefan beim Frühsport', 'm09-fruehsport'),
  camp(1, 'Hildegard in Badelatschen'),
  je(0, 'Christian am Grill'),
  anz(15, 'Stefans Campingkocher'),
  je(3, 'Viktor meidet das Waschhaus'),
  // Seite 3: Weinberg
  m('Micha im Weinberg', 'm09-weinlese'),
  m('Christian mit Weinglas', 'm09-federweisser'),
  m('Ramona am Kiosk', 'm09-kiosk'),
  camp(2, 'Micha mit Anglerhut'),
  je(1, 'Hildegard zählt mit'),
  anz(30, 'Weinstand am Abend'),
  // Seite 4: Auf dem Wasser
  m('Kanutour', 'm09-kanu'),
  camp(3, 'Viktor angelt'),
  camp(4, 'Ramona mit Anglerhut'),
  je(4, 'Ramona und die M&Ms am Steg'),
  tage(7, 'Eine Woche Mosel'),
  sel(1, 'Epischer Sonnenuntergang', 'epischen'),
  // Seite 5: Mosel in Flammen
  m('Mosel in Flammen', 'm09-flammen'),
  f('Familienfoto am Wohnwagen', 'Fange im September alle fünf Rüther an einem Tag.', x => x.fam === 1),
  anz(50, 'Der Platzwart'),
  anz(80, 'Dauercamper-Parzelle'),
  tage(14, 'Zwei Wochen Mosel'),
  sel(2, 'Legendärer Mondschein', 'legendären'),
].map((x, i) => ({ ...x, i, bild: bild(i), gesichter: (GEO[i] || []).map(([wer, x0, y0, w]) => ({ wer, src: gesicht(wer), x: x0, y: y0, w })) }));

// Seiten des Albums mit ihrer Belohnung (eigene Festlegung, im Plan offen)
export const SEITEN = [
  { name: 'Anreise', lohn: { sats: 3000 }, text: '3.000 Sats' },
  { name: 'Platzleben', lohn: { coins: 2 }, text: '2 Super-Münzen' },
  { name: 'Weinberg', lohn: { sats: 6000 }, text: '6.000 Sats' },
  { name: 'Auf dem Wasser', lohn: { ruether: 'episch' }, text: 'ein epischer Camping-Rüther' },
  { name: 'Mosel in Flammen', lohn: { sats: 12_000 }, text: '12.000 Sats' },
];
export const ALBUM_TEXT = 'ein legendärer Camping-Rüther nach Wahl';

// ---------- Spielstand (save.jahr['m09-mosel'].sys) ----------
// mot/von: je 30 Zeichen '0'/'1' (eigene Motive, vom anderen bekommene), seiten: 5 Zeichen (Belohnung gebucht), voll: Album-Belohnung gebucht,
// seit: bis zu diesem Zeitpunkt ist das Postfach ausgepackt, post: die letzten 30 bekommenen Karten { m, r, s, n (Absender), t },
// raus: verschickte Karten, tag: Tag der letzten verschickten Karte ('JJJJ-MM-TT'),
// f: Fänge im September { n, je: [5], camp: 5 Zeichen, sel: 3 Zeichen (selten, episch, legendär), tage: [Tage mit Fang], heute: 5 Zeichen
//    (wer am letzten Tag aus tage schon gefangen wurde), fam: 1 = alle fünf an einem Tag }
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const nat = (v, max = 1e9) => (Number.isFinite(+v) ? Math.max(0, Math.min(max, Math.floor(+v))) : 0);
const bits = (v, n) => (typeof v === 'string' && v.length === n && /^[01]*$/.test(v) ? v : '0'.repeat(n));
const TAG = /^\d{4}-\d\d-\d\d$/;
const setBit = (s, i) => s.slice(0, i) + '1' + s.slice(i + 1);
export function clean(raw) {
  const r = plain(raw) ? raw : {}, q = plain(r.f) ? r.f : {};
  const tageL = [...new Set((Array.isArray(q.tage) ? q.tage : []).filter(t => typeof t === 'string' && TAG.test(t)))].slice(-31);
  return {
    mot: bits(r.mot, N), von: bits(r.von, N), seiten: bits(r.seiten, SEITEN.length), voll: r.voll === 1 ? 1 : 0,
    seit: nat(r.seit, 1e15),
    post: (Array.isArray(r.post) ? r.post : []).filter(plain).slice(-30).map(x => ({ m: nat(x.m, N - 1), r: nat(x.r, IDS.length - 1), s: nat(x.s, SPRUCH_MAX - 1), n: typeof x.n === 'string' ? x.n.slice(0, 24) : '', t: nat(x.t, 1e15) })),
    raus: nat(r.raus), tag: typeof r.tag === 'string' && TAG.test(r.tag) ? r.tag : '',
    f: { n: nat(q.n), je: IDS.map((_, i) => nat(Array.isArray(q.je) ? q.je[i] : 0)), camp: bits(q.camp, IDS.length), sel: bits(q.sel, SELTEN.length), tage: tageL, heute: bits(q.heute, IDS.length), fam: q.fam === 1 ? 1 : 0 },
  };
}
export const tagOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ---------- Fänge ----------
// Ein Fang im Fenster des Monats (welt.js on.catch): e = { id, rarity, skin }, tag = 'JJJJ-MM-TT'
export function fang(st, e, tag) {
  const i = IDS.indexOf(e?.id), q = st.f;
  if (i < 0) return;
  q.n++; q.je[i]++;
  if (e.skin === 'camping') q.camp = setBit(q.camp, i);
  const s = SELTEN.indexOf(e.rarity);
  if (s >= 0) q.sel = setBit(q.sel, s);
  if (q.tage.at(-1) !== tag) { q.tage = [...q.tage, tag].slice(-31); q.heute = '0'.repeat(IDS.length); }
  q.heute = setBit(q.heute, i);
  if (!q.heute.includes('0')) q.fam = 1;
}

// ---------- Album ----------
// Punkte je Seite und gesamt: eigenes Motiv 1, vom anderen bekommenes 2
export function punkte(st) {
  const seiten = SEITEN.map((_, k) => { let p = 0; for (let i = k * JE_SEITE; i < (k + 1) * JE_SEITE; i++) p += st.von[i] === '1' ? 2 : st.mot[i] === '1' ? 1 : 0; return p; });
  return { seiten, gesamt: seiten.reduce((a, b) => a + b, 0), motive: [...st.mot].filter(c => c === '1').length, bekommen: [...st.von].filter(c => c === '1').length };
}
export const seiteVoll = (st, k) => punkte(st).seiten[k] >= JE_SEITE;

// Alles nachziehen, was sich aus dem Stand ergibt: Motive aus Missionen und Fängen, Belohnungen voller Seiten, das volle Album.
// Bucht über die schmale Schnittstelle, meldet per Toast, speichert bei Änderung. Rückgabe für Tests: { neu: [Motive], seiten: [k], voll }
export function pruefen(api) {
  const st = api.state, out = { neu: [], seiten: [], voll: false };
  for (const x of MOTIVE) {
    if (st.mot[x.i] === '1' || !(x.mission ? api.done(x.mission) : x.when(st.f))) continue;
    st.mot = setBit(st.mot, x.i); out.neu.push(x.i);
  }
  if (out.neu.length) api.toast(out.neu.length === 1 ? `Neues Postkarten-Motiv: ${MOTIVE[out.neu[0]].name}` : `${out.neu.length} neue Postkarten-Motive`, { icon: 'star', kind: 'achievement' });
  const p = punkte(st);
  SEITEN.forEach((S, k) => {
    if (st.seiten[k] === '1' || p.seiten[k] < JE_SEITE) return;
    st.seiten = setBit(st.seiten, k); out.seiten.push(k);
    if (S.lohn.sats) api.sats.add(S.lohn.sats);
    if (S.lohn.coins) api.coins.add(S.lohn.coins);
    if (S.lohn.ruether) api.give(IDS[st.f.n % IDS.length], S.lohn.ruether, 'camping');
    api.toast(`Albumseite „${S.name}“ ist voll: ${S.text}`, { icon: 'trophy', kind: 'achievement' });
  });
  if (!st.voll && !st.seiten.includes('0')) { st.voll = 1; out.voll = true; api.pick('legendaer', 'camping', 'Postkarten-Album'); api.sfx('levelup'); }
  if (out.neu.length || out.seiten.length || out.voll) api.save();
  return out;
}

// Blanko-Karte (Inventar „postkarte“, Belohnung der Missionen): klebt ein Motiv nach Wahl ein, das es sonst durch Fänge gibt
export function einkleben(api, i) {
  const x = MOTIVE[i], st = api.state;
  if (!x || x.mission || st.mot[i] === '1' || !api.inv.take('postkarte')) return false;
  st.mot = setBit(st.mot, i);
  api.save();
  return true;
}

// ---------- Senden und Empfangen ----------
export const andere = api => api.online.players().filter(p => !p.me);
// Darf heute eine Karte raus? { ok, grund }
export function kannSenden(api) {
  const st = api.state;
  if (!api.z.aktiv) return { ok: false, grund: 'Die Post an der Mosel hat zu.' };
  if (!st.mot.includes('1')) return { ok: false, grund: 'Du hast noch kein Motiv. Motive gibt es durch Missionen und Fänge.' };
  if (st.tag === tagOf(api.now())) return { ok: false, grund: 'Heute ist schon eine Karte raus. Morgen wieder.' };
  if (!api.online.live) return { ok: false, grund: 'Der Briefkasten hängt in der Online-Welt. Gerade ist sie aus.' };
  if (!andere(api).length) return { ok: false, grund: 'Noch kein anderer Spieler da, dem du schreiben kannst.' };
  return { ok: true, grund: '' };
}
// Eine Karte schicken: eine Online-Nachricht. { ok, grund }
export async function senden(api, { to, m: mi, r, s }) {
  const k = kannSenden(api), st = api.state;
  if (!k.ok) return k;
  if (st.mot[mi] !== '1' || !ruetherAt(r) || !(s >= 0 && s < SPRUCH_MAX) || !andere(api).some(p => p.id === to)) return { ok: false, grund: 'Diese Karte geht so nicht raus.' };
  const tag = tagOf(api.now());
  st.tag = tag; // sofort merken: ein zweiter Tipp schickt nichts doppelt
  const sent = await api.online.send(KIND, { to, m: mi, r, s });
  const jetzt = api.state; // der Spielstand kann inzwischen aus einem anderen Tab übernommen sein
  if (!sent) { if (jetzt.tag === tag) jetzt.tag = ''; return { ok: false, grund: 'Die Karte kam nicht raus. Versuch es gleich noch mal.' }; }
  jetzt.tag = tag; jetzt.raus++;
  api.save();
  return { ok: true, grund: '' };
}
// Postfach auspacken: neue Karten des anderen Spielers ins Album. Rückgabe: die neuen Karten [{ m, r, s, n, t }]
export function empfangen(api) {
  if (!api.online.live) return [];
  const fach = api.online.fach(KIND), ps = api.online.players(), me = ps.find(p => p.me)?.id, st = api.state;
  if (!fach || !me) return [];
  const neu = post(fach, me, st.seit).filter(x => Number.isInteger(x.m) && x.m >= 0 && x.m < N).map(x => ({ m: x.m, r: nat(x.r, IDS.length - 1), s: nat(x.s, SPRUCH_MAX - 1), n: String(ps.find(p => p.id === x.from)?.nickname || 'Jemand').slice(0, 24), t: nat(x.t, 1e15) }));
  if (!neu.length) return [];
  for (const x of neu) st.von = setBit(st.von, x.m);
  st.post = [...st.post, ...neu].slice(-30);
  st.seit = Math.max(st.seit, ...neu.map(x => x.t));
  api.toast(neu.length === 1 ? `Postkarte von ${neu[0].n}: ${MOTIVE[neu[0].m].name}` : `${neu.length} neue Postkarten im Album`, { icon: 'bag', kind: 'achievement' });
  api.save();
  return neu;
}

// Prüfung der Online-Nachricht { to, m, r, s } (das Muster postfach prüft „to“ und hängt Absender und Zeit an)
const ganz = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : null);
export const cleanKarte = d => { const mi = ganz(d?.m, N - 1), r = ganz(d?.r, IDS.length - 1), s = ganz(d?.s, SPRUCH_MAX - 1); return mi == null || r == null || s == null ? null : { m: mi, r, s }; };
