// Ibiza-Welt, Paket „wetten“: die zwölf Wetten. Jede hängt an etwas, das in der Welt stattfindet und das man ansehen kann: Partien aus gaeste/sport.js, Handtücher und
// Schlange aus den Tagesabläufen, Wetter, Stromausfall, die Show. Wasserball und Wettschlafen spielt dieses Paket selbst aus (Stand an der Tafel am Ort, Rufe, Figuren).
// Wette: { id, name, wo (Ort zum Zusehen), da(tag), zu(tag) Annahmeschluss, um(tag) Entscheidung, seiten(tag, k) → [[id, name]], p(k, tag) → Lage als Wahrscheinlichkeit,
//          aus(k, tag) → { o: Seite | null (fällt aus: Einsatz zurück), text } }
import { REG, MIN_MS, rnd, hashStr, hhmm, stellen } from '../kern.js';
import { ereignisZeiten, wetter } from '../uhr.js';
import { partien, simVon, standBei, rechne, eingriff } from '../gaeste/sport.js';
import { NUMMERN, SHOW } from '../strand/shows.js';
import { P, clamp, wt, mess, merke, schub, dabei } from './stand.js';

const E = id => REG.ereignisse.get(id), zeit = (id, tag) => (E(id) ? ereignisZeiten(E(id), tag)[0] || null : null);
const anteil = (tag, w, o) => 0.3 + rnd(tag, hashStr(w) | 0, hashStr(o) | 0); // wie gern das Publikum diese Seite nimmt

// ---------- Tomeu schiebt selbst: an gut der Hälfte der Tage dreht er eine der drei Wetten, die das Büro selbst ausrichtet, gegen das meiste Geld ----------
const FIXBAR = { wasserball: ['s0', 's1'], schlafen: ['c', 'd', 'k'], show: ['n0', 'n1', 'n2', 'n3', 'n4'] };
export function fix(tag) {
  const l = Object.keys(FIXBAR).filter(w => WETTE[w].da(tag) && programm(tag).includes(WETTE[w]));
  if (!l.length || rnd(tag, 941) >= 0.55) return null;
  const w = l[Math.floor(rnd(tag, 942) * l.length)];
  return { w, o: [...FIXBAR[w]].sort((a, b) => anteil(tag, w, a) - anteil(tag, w, b))[0] }; // die Seite, auf der am wenigsten liegt
}
const gedreht = (k, w, tag) => schub(k, w, tag)?.o || (fix(tag)?.w === w ? fix(tag).o : '');

// ---------- Partien der Anlage (gaeste/sport.js) ----------
const partie = (tag, art) => partien(tag).find(q => !q.uebt && (art === 'tennis' ? q.id === `${tag}-v` : art === 'cup' ? q.id === `${tag}-c` : q.art === 'volleyball')) || null;
const standText = (Q, S) => { const st = standBei(S, 1e9); return Q.art === 'tennis' ? `${st[0][0]}:${st[1][0]} Sätze, ${st[0][1]}:${st[1][1]} Spiele` : `${st[0][0]}:${st[1][0]}`; };
const sport = (id, name, art, wo) => ({ id, name, wo, art,
  da: tag => !!partie(tag, art), zu: tag => partie(tag, art).von + 5, um: tag => partie(tag, art).bis,
  seiten: tag => partie(tag, art).namen.map((n, i) => [`s${i}`, n]),
  p: (k, tag) => { const Q = partie(tag, art), a = clamp(0.5 + (Q.kraft[0] - Q.kraft[1]) * 0.7, 0.2, 0.8); return { s0: a, s1: 1 - a }; },
  aus: (k, tag) => { gleiche(k); const Q = partie(tag, art); if (mess(k, `ab:${id}`, tag)) return { o: null, text: `${name}: wegen des Wetters abgesagt` }; const S = simVon(Q); return { o: S.sieger < 0 ? null : `s${S.sieger}`, text: `${name}: ${Q.namen.join(' gegen ')} ${standText(Q, S)}` }; } });
// Wer vorher Bier bekommt, verliert: die Partie mit dem ersten Seed-Schritt, bei dem die andere Seite gewinnt. → Schritt (0: es ändert nichts mehr)
export function dreheSport(tag, art, verlierer) {
  const Q = partie(tag, art), basis = hashStr(`sport-${Q.id}`);
  for (let n = 0; n < 200; n++) if (rechne({ ...Q, seed: (basis + n * 7919) | 0 }).sieger === 1 - verlierer) return { pid: Q.id, n };
  return { pid: Q.id, n: 0 };
}
// Die Eingriffe dieses Spielstands gelten, sonst keine (gaeste/sport.js rechnet für alle Welten in einem Fach)
const AKTIV = new Map();
export function gleiche(k) {
  const soll = new Map(Object.values(P(k).schub).filter(s => s.pid && s.n && s.tag >= k.l.tag - 1).map(s => [s.pid, s.n]));
  for (const pid of AKTIV.keys()) if (!soll.has(pid)) { eingriff(pid, 0); AKTIV.delete(pid); }
  for (const [pid, n] of soll) if (AKTIV.get(pid) !== n) { eingriff(pid, n); AKTIV.set(pid, n); }
}

// ---------- Wasserball im ovalen Pool: Dienstag, Donnerstag, Samstag, Sonntag um vier ----------
export const WB = 'wetten-wasserball', WB_TOR = 'wetten-wb-tor', WB_TEAM = ['Orcas', 'Bojen'], WB_FIG = ['wetten-orcas', 'wetten-bojen'];
export function wasserball(k, tag, min = 1e9) { // → { tore: [{ von, s }], a, b, sieger (−1: steht noch gleich), text }
  const z = E(WB_TOR) ? ereignisZeiten(E(WB_TOR), tag) : [], dreh = gedreht(k, 'wasserball', tag), form = 0.5 + (rnd(tag, 911) - 0.5) * 0.5, s = z.map((_, i) => (rnd(tag, 913, i) < form ? 0 : 1));
  if (dreh) { const g = +dreh[1]; for (let i = s.length - 1; i >= 0 && s.filter(x => x === g).length <= s.length / 2; i--) s[i] = g; }
  const tore = z.map((t, i) => ({ von: t.von, s: s[i] })).filter(t => t.von <= min), a = tore.filter(t => !t.s).length, b = tore.length - a;
  const sieger = a !== b ? +(b > a) : min < 1e9 ? -1 : dreh ? +dreh[1] : +(rnd(tag, 915) >= form);
  return { tore, a, b, sieger, text: `${WB_TEAM[0]} gegen ${WB_TEAM[1]} ${a}:${b}${a === b && min === 1e9 ? ` (Strafwurf: ${WB_TEAM[sieger]})` : ''}` };
}

// ---------- Wettschlafen auf der Liegewiese: Montag, Mittwoch, Freitag, Sonntag ab zehn nach drei. Wer zuletzt aufwacht, gewinnt ----------
export const WS = 'wetten-wettschlafen', SCHLAEFER = [['c', 'Colin', 'wetten-colin'], ['d', 'Frau Dorn', 'wetten-dorn'], ['k', 'Kurt', 'wetten-kurt']];
const NAME = { viktor: 'Viktor', micha: 'Micha', christian: 'Christian', hildegard: 'Hildegard', ramona: 'Ramona' };
export const verwandter = k => Object.keys(NAME).find(r => !dabei(k, r) && REG.figuren.has(`familie-${r}`)) || null; // einer aus der Familie, der nicht mitreist, schläft außer Konkurrenz mit
export function schlaf(k, tag) { // → [{ o, name, wach: Minuten nach Beginn }], der Sieger zuerst
  const dreh = schub(k, 'schlafen', tag), f = fix(tag), v = verwandter(k), l = [...SCHLAEFER.map(([o, name], i) => ({ o, name, wach: 14 + Math.floor(rnd(tag, 921, i) * 60) + i })), ...(v ? [{ o: 'f', name: NAME[v], wach: 20 + Math.floor(rnd(tag, 922) * 58) + (v === 'viktor' ? 6 : 0) }] : [])];
  l.forEach((x, i) => { while (l.slice(0, i).some(y => y.wach === x.wach)) x.wach++; }); // keine zwei wachen in derselben Minute auf: Der Schlafrichter kennt kein Unentschieden
  if (dreh) for (const x of l) { if (x.o === dreh.o) x.wach = dreh.was === 'wecker' ? 3 : 88; } else if (f?.w === 'schlafen') l.find(x => x.o === f.o).wach = 87;
  return l.sort((a, b) => b.wach - a.wach);
}

// ---------- Die Abendshow: Eine der fünf Nummern geht schief ----------
export const nummern = tag => NUMMERN[SHOW[wt(tag)]] || [];
export function patzer(k, tag) { // → Nummer 0 bis 4
  const dreh = gedreht(k, 'show', tag); if (dreh) return +dreh[1];
  let r = rnd(tag, 931); const g = [0.14, 0.2, 0.3, 0.2, 0.16]; for (let i = 0; i < 5; i++) { if ((r -= g[i]) < 0) return i; } return 4;
}
export const PATZT = ['Der Vorhang geht auf, die Musik nicht.', 'Das Requisit ist weg. Es wird sehr lange gesucht, und zwar auf der Bühne.', 'Einer steht falsch, alle anderen drehen sich nach ihm um.', 'Das Mikro pfeift, bis es einer in einen Eimer legt.', 'Der Schlussakkord kommt zweimal. Der zweite war nicht geplant.'];

// ---------- Was man nur zählen kann, wenn man hinsieht: Handtücher, erste Reihe, Schlange ----------
const POOL = 'pool-palace', LINIE = { tuecher: 24, schlange: 14 };
export function liegen(k) { // → { n: Handtücher auf den Liegen am Pool Palace, r: wer die erste Reihe hat }
  const r = { eng: 0, kra: 0, wir: 0, sonst: 0 }; let n = 0;
  stellen(POOL, 'liege').forEach((p, i) => {
    const eigen = (k.s.plaetze[`${POOL}:liege:${i}`] || 0) > k.l.ms, b = eigen ? null : k.besetzt?.(POOL, 'liege', i), weg = b?.ablage && k.s.einmal[`ab:${b.ablage.id}`] === k.l.tag;
    if (eigen || (b?.nurDing && !weg)) n++;
    if (p[2] === 1 && (eigen || (b && !weg))) r[eigen ? 'wir' : b.tags?.includes('englaender') ? 'eng' : b.tags?.includes('kraemer') ? 'kra' : 'sonst']++;
  });
  return { n, r, vorn: ['wir', 'kra', 'eng', 'sonst'].reduce((a, b) => (r[b] > r[a] ? b : a)) }; // bei Gleichstand: wir, Krämers, Engländer
}
const wartet = k => (k.zaehle?.('la-sal-terrasse') || 0) + ((k.gerade?.() || []).some(t => t?.akt?.schlange === 'gastro-la-sal') ? k.team.length : 0);
// Jede Urlaubsminute: festhalten, was gerade zu sehen ist. Wer zum Zeitpunkt nicht in der Welt war, hat nichts gemessen (die Wette fällt dann aus)
export function beobachte(k) {
  const min = k.l.min, tag = k.l.tag, in_ = (a, b) => min >= a && min < b, einmal = (key, a, b, fn) => { if (in_(a, b) && !mess(k, key)) fn(); };
  if (min < 900 && k.l.wetter.regen && !mess(k, 'regen')) merke(k, 'regen', 1);
  if (min < 900 && k.l.ereignisse.includes('chaos-sprinkler') && !mess(k, 'sprinkler')) merke(k, 'sprinkler', 1);
  if (min < 720 && ['chaos-freibier', 'chaos-zapfhahn'].some(e => k.l.ereignisse.includes(e)) && !mess(k, 'bier')) merke(k, 'bier', 1, 'frei');
  einmal('schlange', 419, 425, () => merke(k, 'schlange', wartet(k)));
  einmal('tuecher', 450, 495, () => merke(k, 'tuecher', liegen(k).n));
  einmal('reihe', 480, 525, () => { const L = liegen(k); merke(k, 'reihe', L.r[L.vorn], L.vorn); });
  for (const W of [WETTE.tennis, WETTE.cup, WETTE.volley]) if (W.da(tag)) { const Q = partie(tag, W.art); if (in_(Q.von, Q.bis) && !k.l.wetter.schoen && !mess(k, `ab:${W.id}`)) merke(k, `ab:${W.id}`, 1); }
  for (const [w, id] of [['wasserball', WB], ['schlafen', WS]]) { const z = zeit(id, tag); if (z && in_(z.von, z.bis) && !k.l.ereignisse.includes(id) && !mess(k, `ab:${w}`)) merke(k, `ab:${w}`, 1); }
  if (in_(1200, 1275) && !k.l.ereignisse.some(e => e.startsWith('strand-show-')) && !mess(k, 'ab:show')) merke(k, 'ab:show', 1);
}
// Wetterbericht: was das Wetter der Welt bis 15 Uhr noch vorhat (die Wolken hängen an der echten Uhr)
export function regenKommt(k) { const real = k.l.ms - (k.l.vor || 0); for (let m = k.l.min; m < 900; m += 5) if (wetter(real + (m - k.l.min) * MIN_MS).regen) return true; return false; }

const jaNein = [['ja', 'Ja'], ['nein', 'Nein']], drUn = w => [['ueber', `mehr als ${LINIE[w]}`], ['unter', `höchstens ${LINIE[w]}`]];
const gezaehlt = (k, tag, key, fn) => { const m = mess(k, key, tag); return m ? fn(m) : { o: null, text: `${WETTE[key].name}: Zur Zeit der Zählung hat keiner hingesehen` }; };
export const WETTEN = [
  sport('tennis', 'Tennisliga am Vormittag', 'tennis', 'tennis-sand'),
  sport('volley', 'Beachvolleyball', 'volleyball', 'volleyball'),
  sport('cup', 'Playa-Cup', 'cup', 'fussball'),
  { id: 'wasserball', name: 'Wasserball', wo: 'pool-ovalada', da: tag => !!zeit(WB, tag), zu: tag => zeit(WB, tag).von + 5, um: tag => zeit(WB, tag).bis, seiten: () => WB_TEAM.map((n, i) => [`s${i}`, n]),
    p: (k, tag) => { const a = clamp(0.5 + (rnd(tag, 911) - 0.5) * 0.5, 0.2, 0.8); return { s0: a, s1: 1 - a }; },
    aus: (k, tag) => { if (mess(k, 'ab:wasserball', tag)) return { o: null, text: 'Wasserball: abgesagt' }; const S = wasserball(k, tag); return { o: `s${S.sieger}`, text: `Wasserball: ${S.text}` }; } },
  { id: 'tuecher', name: 'Handtücher um halb acht', wo: POOL, da: () => true, zu: () => 430, um: () => 450, seiten: () => drUn('tuecher'),
    p: k => (k.l.wetter.nass ? { ueber: 0.12, unter: 0.88 } : { ueber: 0.5, unter: 0.5 }),
    aus: (k, tag) => gezaehlt(k, tag, 'tuecher', m => ({ o: m.v > LINIE.tuecher ? 'ueber' : 'unter', text: `Handtücher am Pool Palace um halb acht: ${m.v}` })) },
  { id: 'reihe', name: 'Erste Reihe um acht', wo: POOL, da: () => true, zu: () => 460, um: () => 480, seiten: () => [['eng', 'die Engländer'], ['kra', 'Familie Krämer'], ['wir', 'die Rüthers'], ['sonst', 'sonst wer']],
    p: k => (k.l.wetter.nass ? { eng: 0.4, kra: 0.1, wir: 0.1, sonst: 0.4 } : { eng: 0.84, kra: 0.07, wir: 0.03, sonst: 0.06 }),
    aus: (k, tag) => gezaehlt(k, tag, 'reihe', m => ({ o: m.t, text: `Erste Reihe am Pool Palace um acht: ${{ eng: 'die Engländer', kra: 'Familie Krämer', wir: 'die Rüthers', sonst: 'sonst wer' }[m.t]} mit ${m.v} Liegen` })) },
  { id: 'schlange', name: 'Schlange vor dem La Sal', wo: 'la-sal-terrasse', da: () => true, zu: () => 400, um: () => 420, seiten: () => drUn('schlange'), p: () => ({ ueber: 0.38, unter: 0.62 }),
    aus: (k, tag) => gezaehlt(k, tag, 'schlange', m => ({ o: m.v > LINIE.schlange ? 'ueber' : 'unter', text: `Schlange vor dem La Sal kurz vor sieben: ${m.v} Leute` })) },
  { id: 'regen', name: 'Regen bis 15 Uhr', wo: 'baumplatz', da: () => true, zu: () => 780, um: () => 900, seiten: () => jaNein,
    p: (k, tag) => { const ja = tag !== k.l.tag ? 0.2 : mess(k, 'regen') || k.l.wetter.regen ? 0.97 : k.l.wetter.aufzug ? 0.7 : regenKommt(k) ? 0.45 : 0.1; return { ja, nein: 1 - ja }; },
    aus: (k, tag) => { const m = mess(k, 'regen', tag); return { o: m ? 'ja' : 'nein', text: m?.t === 'lobby' ? 'Regen bis 15 Uhr: ja, in der Lobby. Tomeu hat es so eingetragen' : `Regen bis 15 Uhr: ${m ? 'ja' : 'kein Tropfen'}` }; } },
  { id: 'bier', name: 'Ein Engländer mit Bier vor zwölf', wo: POOL, da: () => true, zu: () => 660, um: () => 720, seiten: () => jaNein,
    p: (k, tag) => { const ja = mess(k, 'bier', tag)?.t === 'frei' ? 0.95 : 0.14; return { ja, nein: 1 - ja }; },
    aus: (k, tag) => { const m = mess(k, 'bier', tag); return { o: m ? 'ja' : 'nein', text: `Engländer mit Bier vor zwölf: ${m ? (m.t === 'frei' ? 'ja, es lief von selbst' : 'ja, eine Dose') : 'keiner. Sie halten bis halb eins durch'}` }; } },
  { id: 'strom', name: 'Stromausfall heute', wo: 'lobby-palace', da: () => true, zu: () => 1080, um: () => 1350, seiten: () => jaNein,
    p: (k, tag) => { const ja = stromAus(tag, tag === k.l.tag ? k.l.min : 0) ? 0.97 : 0.16; return { ja, nein: 1 - ja }; },
    aus: (k, tag) => { const z = stromAus(tag, 1350); return { o: z ? 'ja' : 'nein', text: z ? `Stromausfall: ja, um ${hhmm(z.von)}, ${z.bis - z.von} Minuten` : 'Stromausfall: keiner' }; } },
  { id: 'show', name: 'Welche Nummer der Show patzt', wo: 'the-stage', da: tag => nummern(tag).length === 5, zu: () => 1200, um: () => 1280, seiten: tag => nummern(tag).map((n, i) => [`n${i}`, `${i + 1}: ${E(n.id)?.name || n.id}`]),
    p: () => ({ n0: 0.14, n1: 0.2, n2: 0.3, n3: 0.2, n4: 0.16 }),
    aus: (k, tag) => { if (mess(k, 'ab:show', tag)) return { o: null, text: 'Die Show ist ausgefallen' }; const i = patzer(k, tag); return { o: `n${i}`, text: `Show: gepatzt hat Auftritt ${i + 1}, „${E(nummern(tag)[i].id)?.name}“` }; } },
  { id: 'schlafen', name: 'Wettschlafen', wo: 'kinder-liegewiese', da: tag => !!zeit(WS, tag), zu: tag => zeit(WS, tag).von + 5, um: tag => zeit(WS, tag).bis, seiten: (tag, k) => [...SCHLAEFER.map(([o, n]) => [o, n]), ...(k && verwandter(k) ? [['f', NAME[verwandter(k)]]] : [])],
    p: (k, tag) => { const l = schlaf({ ...k, s: { ...k.s, pakete: {} } }, tag), w = l.map((_, i) => [0.4, 0.27, 0.2, 0.13][i]), s = w.slice(0, l.length).reduce((a, b) => a + b, 0); return Object.fromEntries(l.map((x, i) => [x.o, 0.5 * w[i] / s + 0.5 / l.length])); }, // Tomeu kennt die Form, nicht den Ausgang
    aus: (k, tag) => { if (mess(k, 'ab:schlafen', tag)) return { o: null, text: 'Wettschlafen: abgesagt' }; const l = schlaf(k, tag); return { o: l[0].o, text: `Wettschlafen: ${l[0].name} schlief ${l[0].wach} Minuten, ${l[1].name} nur ${l[1].wach}` }; } },
];
export const WETTE = Object.fromEntries(WETTEN.map(W => [W.id, W]));
function stromAus(tag, bis) { const S = E('weltlauf-stromausfall'); return (S ? ereignisZeiten(S, tag) : []).find(z => z.von < bis) || null; }

// ---------- Programm, Annahme, Quote ----------
const PROG = new Map();
export function programm(tag) { // sieben der Wetten, die es an diesem Tag gibt: jeden Tag eine andere Tafel
  if (!PROG.has(tag)) { if (PROG.size > 40) PROG.clear(); PROG.set(tag, WETTEN.filter(W => W.da(tag)).map(W => [rnd(tag, hashStr(W.id) | 0, 7), W]).sort((a, b) => a[0] - b[0]).slice(0, 7).map(x => x[1]).sort((a, b) => a.um(tag) - b.um(tag))); }
  return PROG.get(tag);
}
// Für welchen Tag nimmt Tomeu diese Wette gerade an? heute bis zum Annahmeschluss; ab 18 Uhr die Frühwetten von morgen
export function annahme(k, W) {
  const tag = k.l.tag;
  if (programm(tag).includes(W) && k.l.min < W.zu(tag)) return tag;
  return k.l.min >= 1080 && programm(tag + 1).includes(W) && W.um(tag + 1) <= 630 ? tag + 1 : null;
}
export const tafel = k => WETTEN.map(W => [W, annahme(k, W)]).filter(x => x[1] != null);
// Quote einer Seite: aus der Lage (p), dem Geld der anderen (wächst bis zum Annahmeschluss) und dem eigenen. Wer oft gewinnt, bekommt weniger
export function quote(k, W, tag, o) {
  const p = P(k), S = W.seiten(tag, k), ps = W.p(k, tag), voll = tag === k.l.tag ? clamp((k.l.min - 330) / Math.max(60, W.zu(tag) - 330), 0.1, 1) : 0.1, sum = S.reduce((n, [x]) => n + anteil(tag, W.id, x), 0);
  const volk = x => 1500 * voll * anteil(tag, W.id, x) / sum, eigen = x => { const g = p.geld[`${W.id}:${x}`]; return g?.tag === tag ? g.n : 0; }, alles = S.reduce((n, [x]) => n + volk(x) + eigen(x) * 2, 0);
  let q = 0.9 / clamp(((ps[o] ?? 1 / S.length) * 3000 + volk(o) + eigen(o) * 2) / (3000 + alles), 0.04, 0.97) * (1 - Math.min(0.3, Math.max(0, p.siege - 2) * 0.1));
  if (p.tafel === k.l.tag) q += 0.3; // Micha hat an der Tafel geschraubt
  return Math.max(1.05, Math.min(15, Math.round(q * 10) / 10));
}
export const limit = k => { const p = P(k); return Math.round(clamp(300 + p.umsatz / 10, 300, 2000) * (p.eng >= k.l.tag ? 0.5 : 1) / 100) * 100; };
// Was die Gruppe mehr weiß als die Tafel: [Seite, Satz] | null
export const wissen = (k, W, tag) => { const w = P(k).wissen[W.id]; return w?.tag === tag ? w.o : null; };
