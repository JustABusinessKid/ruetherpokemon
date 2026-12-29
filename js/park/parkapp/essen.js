// Park-Welt, Paket „parkapp“: Vorbestellen mit fester Abholzeit, Tisch reservieren und die App-Rechnung. Alles, was man isst, trinkt oder bucht, landet auf der
// Rechnung; bezahlt wird sie in einem Stück, von Hand oder in der Nacht. Abgeholt wird bei der Figur am Abholfenster, zum Tisch führt der Platzanweiser.
import { REG, wirke } from '../../ibiza/kern.js';
import { LOKALE, KARTE, lokal, lokalLage, speisen, st, neu, jetzt, uhr, sag, hatKarte, inRechnung, satsVon, und, euro, VORLAUF, PREISNIVEAU } from './daten.js';
import { schreibt } from './chat.js';

const KOCHT = 15, KALT = 45, WEG = 120; // Minuten: Mindestvorlauf der Küche, so lange bleibt es warm, danach räumt die Küche ab
export const zeitenHeute = (k, l) => { const m = jetzt(k) + KOCHT, Z = lokalLage(k, l).zeiten, T = []; for (const [a, b] of Z) for (let t = Math.max(Math.ceil(m / 10) * 10, a); t <= b - 10 && T.length < 8; t += 10) T.push(t); return T; };
export const summe = (k, l, korb) => { const S = speisen(k, l); return Object.entries(korb).reduce((n, [id, z]) => n + (S.find(p => p.id === id)?.euro ?? 0) * z, 0); };
export function bestelle(k, id, korb, um, gast = '') {
  const s = st(k), l = lokal(id), S = l && speisen(k, l), was = Object.entries(korb || {}).filter(([p, n]) => n > 0 && S?.some(q => q.id === p && !q.aus));
  if (!l || !was.length) return 'Der Korb ist leer.';
  if (!zeitenHeute(k, l).includes(um)) return 'Diese Abholzeit ist vorbei. Nimm eine spätere.';
  if (s.best.length >= 3) return 'Drei Bestellungen laufen schon. Erst abholen, dann weiteressen.';
  const namen = und(was.map(([p, n]) => `${n > 1 ? `${n} × ` : ''}${S.find(q => q.id === p).name}`));
  s.best.push({ nr: neu(k), lokal: id, was, um, da: false });
  if (!gast) for (const [p, n] of was) { const q = S.find(x => x.id === p); inRechnung(k, `${n > 1 ? `${n} × ` : ''}${q.name} (${l.name})`, q.euro * n); }
  wirke({ zaehle: 'parkapp-bestellt', tagebuch: `${namen} im ${l.name} vorbestellt, ${uhr(um)} Uhr.` }, k);
  if (!gast) schreibt(k, 'bestellt', { was: S.find(q => q.id === was[0][0]).name });
  return `${namen}: Abholung um ${uhr(um)} Uhr, ${l.name}.${gast ? ` Das geht auf ${gast}.` : ' Steht auf der Rechnung.'}`;
}
// Hildegard hat etwas bestellt (Familienchat): dasselbe Fenster, dieselbe Figur, nur ohne Rechnung
export function spendiere(k, gast) { const l = lokal('kesselhaus'), t = zeitenHeute(k, l)[0], p = speisen(k, l).find(q => !q.aus); sag(k, t && p ? bestelle(k, l.id, { [p.id]: Math.max(1, k.alle?.length || 1) }, t, gast) : 'Die Küche ist gerade ausverkauft. Hildegard ist empört.'); }

const fertig = (k, id) => st(k).best.find(b => b.lokal === id && b.da) ?? null, offen = (k, id) => st(k).best.find(b => b.lokal === id) ?? null, kalt = (k, b) => jetzt(k) > b.um + KALT;
const inhalt = (k, b) => { const S = speisen(k, lokal(b.lokal)); return b.was.map(([p, n]) => ({ p: S.find(q => q.id === p), n })).filter(x => x.p); };
const namen = (k, b) => und(inhalt(k, b).map(x => `${x.n > 1 ? `${x.n} × ` : ''}${x.p.name}`)) || 'Eure Bestellung';
function gegessen(k, b) { // jeder Teller wirkt; ist es kalt, macht es nur noch halb so satt
  const lau = kalt(k, b), kopf = Math.max(1, k.team.length); let satt = 0;
  st(k).best = st(k).best.filter(q => q !== b);
  for (const { p, n } of inhalt(k, b)) { if (typeof p.wirkung === 'function' || Array.isArray(p.wirkung)) { wirke(p.wirkung, k); continue; } const w = Object.fromEntries(Object.entries(p.wirkung || {}).map(([g, v]) => [g, typeof v === 'number' ? v * Math.min(1, n / kopf) * (lau && v > 0 ? 0.5 : 1) : v])); satt += w.satt || 0; wirke(w, k); }
  wirke({ zaehle: 'parkapp-abgeholt', isst: satt >= 25 ? 25 : satt >= 10 ? 12 : 8, tagebuch: `${namen(k, b)} abgeholt${lau ? ', kalt' : ', pünktlich'}.` }, k);
  if (lau) schreibt(k, 'kalt');
}
const tuete = id => [{ wirkung: k => { const s = st(k), b = fertig(k, id); s.best = s.best.filter(q => q !== b); } }, { wirkung: { gib: { 'parkapp-tuete': 1 }, zaehle: 'parkapp-abgeholt' } }];

export function takt(k) {
  const s = st(k), m = jetzt(k);
  for (const b of [...s.best]) {
    const l = lokal(b.lokal);
    if (!b.da && m >= b.um) { b.da = true; if (!k.s.flags['ziel-ort'] && !k.orte.has(l.holt)) k.s.flags['ziel-ort'] = l.holt; sag(k, `App: ${namen(k, b)} steht im ${l.name} bereit. Am Abholfenster, bis ${uhr(b.um + KALT)} Uhr warm.`); wirke({ ton: 'bells' }, k); }
    else if (b.da && m > b.um + WEG) { s.best = s.best.filter(q => q !== b); sag(k, `App: Die Küche im ${l.name} hat eure Bestellung selbst gegessen. Auf der Rechnung bleibt sie.`); schreibt(k, 'kalt'); }
  }
  const T = s.tisch;
  if (T?.da && m > T.um + 120) s.tisch = null; // der Abend ist gelaufen, der Tisch wird frei
  if (T && !T.da) {
    if (!T.ruf && m >= T.um - VORLAUF) { T.ruf = true; if (!k.s.flags['ziel-ort']) k.s.flags['ziel-ort'] = lokal(T.lokal).tisch; sag(k, `App: Euer Tisch im Lokal ${lokal(T.lokal).name} ist um ${uhr(T.um)} Uhr frei.`); }
    else if (m > T.um + 30) { s.tisch = null; sag(k, `App: Euer Tisch im Lokal ${lokal(T.lokal).name} ist weitergegeben. Eine halbe Stunde haben sie gewartet.`); }
  }
}

// ---------- Tische ----------
export const TISCHE = LOKALE.filter(l => l.tisch);
/** Freie Zeiten eines Abends, alle halbe Stunde. Voll ist, was der Tag vorgibt; Premium hat Vorrang, für die Karte hält das Haus immer einen Tisch frei */
export function tischzeiten(k, l) {
  const Z = lokalLage(k, l).zeiten.at(-1), m = jetzt(k), T = [];
  for (let t = Math.max(Z[0], 1020); t <= Z[1] - 60; t += 30) if (t >= m + 10) T.push({ um: t, voll: !hatKarte(k, 'premium') && (k.l.tag * 7 + t / 30 + l.id.length * 3) % 5 < 2 });
  return T;
}
export function reserviere(k, id, um, n) {
  const l = lokal(id), T = l?.tisch && tischzeiten(k, l).find(t => t.um === um);
  if (!T || T.voll) return 'Dieser Tisch ist gerade weg.';
  st(k).tisch = { lokal: id, um, n: Math.max(1, Math.min(6, n)), ruf: false, da: false }; wirke({ zaehle: 'parkapp-reserviert' }, k);
  return `Tisch für ${n} im Lokal ${l.name}, ${uhr(um)} Uhr.${l.schick ? ' Dresscode: schick. Am Empfang hängen Leihjacken.' : ''}`;
}
const tisch = (k, id) => { const T = st(k).tisch; return T?.lokal === id ? T : null; }, daFuer = (k, id) => { const T = tisch(k, id); return !!T && !T.da && jetzt(k) >= T.um - VORLAUF; };
const fein = k => Object.values(k.s.an).some(d => REG.dinge.get(d)?.tags?.some(t => ['schick', 'lange-hose'].includes(t)));
const fremd = l => [...REG.karten.values()].find(K => (K.ort === l.ort || K.ort?.startsWith(`${l.ort}.`)) && K.paket !== 'parkapp' && K.posten.length > 1)?.id; // die Karte, die im Haus schon liegt
const setzen = l => [{ wirkung: k => { tisch(k, l.id).da = true; wirke({ zaehle: 'parkapp-am-tisch', versetze: { ort: l.tisch, platz: l.plaetze, i: (k.l.tag + l.id.length) % 3 } }, k); } },
  { wenn: () => !!fremd(l), wirkung: k => wirke({ tun: { karte: fremd(l) } }, k) }, { wenn: () => !fremd(l), wirkung: { tun: { karte: `parkapp-tisch-${l.id}` } } }];

// ---------- Figuren: Abholung und Platzanweiser ----------
const HEMD = { maschinen: '#6B3A22', hafen: '#33507A', dschungel: '#8C7A4A', polar: '#5B8CA0' }, LEUTE = ['Uli', 'Marlies', 'Kemal', 'Birte', 'Jonte', 'Fiete', 'Alma', 'Tarek', 'Nele', 'Samira', 'Ruben', 'Hedda', 'Mats', 'Runa', 'Ole'];
const strich = m => uhr(Math.min(1735, m)), dienst = (l, wo) => { const Z = l.zeiten, tag = [{ von: '05:30', weg: true }]; Z.forEach(([a, b], i) => { tag.push({ von: strich(Math.max(345, a - 20)), ...wo }); if (!Z[i + 1] || Z[i + 1][0] - b > 60) tag.push({ von: strich(b + 20), weg: true }); }); return tag; };
export const ABHOLUNG = LOKALE.map((l, i) => ({
  id: `parkapp-holt-${l.id}`, name: `${LEUTE[i]} · Abholung`, zeigName: true, tags: ['personal'], look: { hemd: HEMD[l.welt], hand: 'tablett' }, tag: dienst(l, { ort: l.holt, platz: l.steht || 'abholung', tut: 'packt Bestellungen' }),
  nah: [{ wenn: k => !!fertig(k, l.id), r: 5, sagt: 'Bestellung aus der App? Steht hier.', einmal: 'besuch' }],
  rede: [
    { wenn: k => !!fertig(k, l.id) && kalt(k, fertig(k, l.id)), sagt: k => `${namen(k, fertig(k, l.id))}. Das stand seit ${uhr(fertig(k, l.id).um)} Uhr hier und hat aufgehört zu dampfen.`, wahl: [{ text: 'Trotzdem essen', wirkung: k => gegessen(k, fertig(k, l.id)), sagt: 'Tapfer. Lauwarm heißt in feinen Häusern „Raumtemperatur“.' }, { text: 'Einpacken', wirkung: tuete(l.id), sagt: 'In die Tüte. Kälter wird es nicht.' }] },
    { wenn: k => !!fertig(k, l.id), sagt: k => `${uhr(fertig(k, l.id).um)} Uhr, ${namen(k, fertig(k, l.id))}. Auf die Minute, wie bestellt.`, wahl: [{ text: 'Hier essen', wirkung: k => gegessen(k, fertig(k, l.id)), sagt: 'Guten Appetit. Bezahlt wird später, steht alles in der App.' }, { text: 'Einpacken', wirkung: tuete(l.id), sagt: 'Bitte. Die Tüte hält warm, sagt die Tüte.' }] },
    { wenn: k => !!offen(k, l.id), sagt: k => `Ist in Arbeit. ${uhr(offen(k, l.id).um)} Uhr steht in der App, also ${uhr(offen(k, l.id).um)} Uhr.` },
    { sagt: 'Hier wird abgeholt, was in der App bestellt ist. Ohne Schlange, zur festen Zeit.', wahl: [{ text: 'In der App bestellen', wirkung: { blatt: { id: 'parkapp-app', seite: 'lokal', lokal: l.id } } }, { text: 'Danke' }] },
  ],
}));
const EMPFANG = { kajuete: ['Kapitän Hansen', 'park-kapitaenskajuete', 'einlass'], tempelsaal: ['Madame Selma', 'park-pyramide.empfang', 'personal'], forschungsstation: ['Dr. Lind', 'park-forschungsstation', 'personal'] };
export const PLATZANWEISER = TISCHE.map(l => ({
  id: `parkapp-tisch-${l.id}`, name: `${EMPFANG[l.id][0]} · Empfang`, zeigName: true, tags: ['personal'], look: { hemd: '#2A2A33', hand: 'klemmbrett' }, tag: [{ von: '05:30', weg: true }, { von: '16:40', ort: EMPFANG[l.id][1], platz: EMPFANG[l.id][2], tut: 'führt die Tischliste' }, { von: '22:30', weg: true }],
  nah: [{ wenn: k => daFuer(k, l.id), r: 5, sagt: 'Die Reservierung aus der App? Bitte zu mir.', einmal: 'besuch' }],
  rede: [
    { wenn: k => daFuer(k, l.id) && !!l.schick && !fein(k), sagt: k => `Tisch für ${tisch(k, l.id).n}, sehr wohl. Nur, so kann ich euch nicht hineinlassen. Ich hätte da Leihjacken.`, wahl: [{ text: 'Leihjacke anziehen', wirkung: { gib: { 'parkapp-leihjacke': 1 }, trage: 'parkapp-leihjacke' }, sagt: 'Viel besser. Die Ärmel gehören so.', weiter: 'platz' }, { text: 'Dann nicht' }] },
    { wenn: k => daFuer(k, l.id), sagt: k => `${uhr(tisch(k, l.id).um)} Uhr, Tisch für ${tisch(k, l.id).n}. Ich gehe vor.`, wahl: [{ text: 'Mitgehen', wirkung: setzen(l), sagt: 'Bitte sehr. Die Karte liegt schon da.' }, { text: 'Einen Moment' }] },
    { id: 'platz', nur: true, sagt: 'Wenn ich dann bitten darf.', wahl: [{ text: 'Mitgehen', wirkung: setzen(l), sagt: 'Bitte sehr. Die Karte liegt schon da.' }] },
    { wenn: k => !!tisch(k, l.id) && !tisch(k, l.id).da, sagt: k => `Euer Tisch ist um ${uhr(tisch(k, l.id).um)} Uhr frei. Bis dahin sitzt dort noch eine Taufe.` },
    { sagt: 'Ohne Reservierung sieht es heute schlecht aus. In der App steht, wann etwas frei wird.', wahl: [{ text: 'Tisch reservieren', wirkung: { blatt: { id: 'parkapp-app', seite: 'tisch', lokal: l.id } } }, { text: 'Danke' }] },
  ],
}));
// Die Karte am Tisch, solange die Küche des Hauses keine eigene hat: Was man wählt, schreibt sich auf die App-Rechnung
export const TISCHKARTEN = Object.fromEntries(TISCHE.map(l => [`parkapp-tisch-${l.id}`, { name: l.name, ort: l.ort, text: 'Euer Tisch. Alles kommt auf die Rechnung.', warte: 2, zettel: 'auf die Rechnung', faktor: PREISNIVEAU, posten: KARTE[l.id].map(p => ({ id: `parkapp-${l.id}-${p.id}`, name: p.name, euro: p.euro, text: `${p.text}${p.veg ? ' Vegetarisch.' : ''}${p.drin.length ? ` Enthält: ${p.drin.join(', ')}.` : ''}`, wirkung: [{ wirkung: p.wirkung }, { wirkung: k => inRechnung(k, `${p.name} (${l.name})`, p.euro) }], sagt: 'Sehr gern. Steht auf der Rechnung.' })) }]));

// ---------- Rechnung ----------
export const offeneSumme = k => st(k).rechnung.reduce((n, r) => n + r.euro, 0);
export function zahle(k, nachts = false) {
  const s = st(k), E = offeneSumme(k), S = satsVon(k, E);
  if (!E) return 'Nichts offen.';
  if ((k.env?.sats?.get?.() ?? 0) < S) return nachts ? '' : `Dafür fehlen Sats. ${euro(E)} sind heute ${S.toLocaleString('de-DE')} Sats. Die Rechnung bleibt stehen, sie läuft nicht weg.`;
  wirke({ sats: -S, zaehle: 'parkapp-bezahlt', tagebuch: `App-Rechnung bezahlt: ${euro(E)}.` }, k); s.rechnung = [];
  return `${euro(E)} bezahlt, in einem Stück.`;
}
