// Park-Welt, Paket „kueche“: Vorbestellen und Tische. Es gibt einen Bestand für alle Wege: Bestellt und reserviert wird auf den Seiten der Park-App (Blatt parkapp-app), auch wenn
// man beim Personal danach fragt; nur Madame Zineb schreibt zusätzlich selbst ins Buch, mit denselben Zeiten. Abgeholt wird bei der Figur am Abholfenster, an den Tisch bringt der Empfang.
// Bezahlt wird nie: Die Bestellung steht sofort auf dem Eigentümerzettel. Stand (zettel.js): best [{ l, was: [[Posten, Zahl]], um, da, tag }], tisch { l, tag, um, ab, n, ruf, da, weg }
import { REG, hhmm, karte, wirke, sammle } from '../../ibiza/kern.js';
import { zeiten, lage, und, einmalig, VORBESTELLEN } from './bau.js';
import { stand, schreibeAn } from './zettel.js';

const KOCHT = 15, KALT = 45, WEG = 120, LAEUFE = 3; // Minuten: Mindestvorlauf der Küche, so lange bleibt es warm, danach räumt die Küche ab; so viele Bestellungen laufen zugleich
const EHER = 15, HALTEN = 30, ABEND = 120; // Minuten: so früh darf man an den Tisch, so lange wird er gehalten, so lange gehört er einem
const jetzt = k => Math.floor(k.l.min), sag = (k, text) => k.meld.push({ art: 'text', text });
export const RESERVIEREN = l => ({ text: 'Einen Tisch reservieren', wirkung: { blatt: { id: 'parkapp-app', seite: 'tisch', lokal: l.id } } });

// ---------- Vorbestellen ----------
/** Was es im Lokal gibt, so wie es am Tresen steht: die Posten der Karte, aus = Grund, warum heute nicht ('' = zu haben) */
export const speisen = (k, l) => (karte(`kueche-${l.id}`, k, true)?.posten ?? []).filter(q => q.p.euro > 0).map(q => ({ ...q.p, aus: q.grund || '' }));
/** Abholzeiten: alle zehn Minuten, solange das Lokal offen hat, die nächsten acht */
export function abholzeiten(k, l) { const m = jetzt(k) + KOCHT, T = []; for (const [a, b] of zeiten(k, l)) for (let t = Math.max(Math.ceil(m / 10) * 10, a); t <= b - 10 && T.length < 8; t += 10) T.push(t); return T; }
export const laufend = k => (stand(k).best = stand(k).best.filter(b => b.tag === k.l.tag));
/** korb: { Posten: Zahl }. gast: hat schon bezahlt, dann steht nichts auf dem Zettel. Zurück: { ok, text, was } */
export function bestelle(k, l, korb, um, gast = '') {
  const S = speisen(k, l), was = Object.entries(korb || {}).map(([id, n]) => [S.find(p => p.id === id && !p.aus), n]).filter(([p, n]) => p && n > 0), nein = text => ({ ok: false, text, was: '' });
  if (!was.length) return nein('Der Korb ist leer.');
  if (!abholzeiten(k, l).includes(um)) return nein('Diese Abholzeit ist vorbei. Nimm eine spätere.');
  if (laufend(k).length >= LAEUFE) return nein('Drei Bestellungen laufen schon. Erst abholen, dann weiteressen.');
  stand(k).best.push({ l: l.id, was: was.map(([p, n]) => [p.id, n]), um, da: false, tag: k.l.tag });
  if (!gast) for (const [p, n] of was) schreibeAn(k, { name: p.name, wo: l.name, euro: p.euro, zahl: n, wer: k.team });
  const heisst = und(was.map(([p, n]) => `${n > 1 ? `${n} × ` : ''}${p.name}`)); wirke({ zaehle: 'kueche-vorbestellt' }, k);
  return { ok: true, was: heisst, text: `${gast ? `${gast} hat bestellt: ` : 'Bestellt: '}${heisst}. Abholung um ${hhmm(um)} Uhr, ${l.name}${gast ? '' : '. Steht auf dem Zettel'}.` };
}
const fertig = (k, l) => laufend(k).find(b => b.l === l.id && b.da), kommt = (k, l) => laufend(k).find(b => b.l === l.id && !b.da), kalt = (k, b) => jetzt(k) > b.um + KALT;
const inhalt = b => b.was.map(([id, n]) => ({ p: REG.karten.get(`kueche-${b.l}`)?.posten.find(q => q.id === id), n })).filter(x => x.p);
export const heisst = b => und(inhalt(b).map(x => `${x.n > 1 ? `${x.n} × ` : ''}${x.p.name}`)) || 'Eure Bestellung';
const satt = b => inhalt(b).filter(x => x.p.wirkung?.satt >= 10).length;
function nimm(k, l, spaet) { const b = fertig(k, l); stand(k).best = stand(k).best.filter(q => q !== b); wirke({ zaehle: 'kueche-abgeholt', tagebuch: `${heisst(b)} abgeholt (${l.name})${spaet ? ', kalt' : ', pünktlich'}.` }, k); sammle(k.s, 'kueche-stempel', `kueche-st-${l.id}`, k); if (spaet) wirke({ einmal: 'kueche-kalt' }, k); return b; }
const essen = l => k => { // jeder Teller wirkt, geteilt durch die Köpfe; ist es kalt, nur noch halb so gut
  const spaet = kalt(k, fertig(k, l)), b = nimm(k, l, spaet), kopf = Math.max(1, k.team.length); let voll = 0;
  for (const { p, n } of inhalt(b)) { const w = Object.fromEntries(Object.entries(p.wirkung || {}).map(([g, v]) => [g, typeof v === 'number' ? v * Math.min(1, n / kopf) * (spaet && v > 0 ? 0.5 : 1) : v])); voll += w.satt || 0; wirke(w, k); }
  wirke({ laune: spaet ? -2 : 3, isst: voll >= 25 ? 25 : voll >= 10 ? 12 : 8 }, k);
};
const einpacken = l => ({ text: 'Einpacken', wenn: k => satt(fertig(k, l)) > 0, wirkung: [{ gib: { 'kueche-tuete': 1 } }, k => { const n = satt(nimm(k, l, false)); if (n > 1) wirke({ gib: { 'kueche-tuete': n - 1 } }, k); }], sagt: 'In die Tüte. Sie hält warm, sagt die Tüte.' });
/** Lokal mit Abholung: abholung.wer = wer vom Personal sie mitmacht, sonst steht dort eine eigene Figur (abholung.name) */
export function mitAbholung(l) {
  if (!l.abholung) return l;
  const { wer, name, ort, platz } = l.abholung;
  const macht = p => ({ ...p, nah: [{ wenn: k => !!fertig(k, l), r: 5, sagt: 'Bestellung aus der App? Steht hier.', einmal: 'besuch' }, ...(p.nah ? [].concat(p.nah).map(n => (typeof n === 'string' ? { r: 3, wenn: k => lage(k, l).offen, sagt: n } : n)) : [])], rede: [
    { wenn: k => !!fertig(k, l) && kalt(k, fertig(k, l)), sagt: k => `${heisst(fertig(k, l))}. Das stand seit ${hhmm(fertig(k, l).um)} Uhr hier und hat aufgehört zu dampfen.`, wahl: [{ text: 'Trotzdem essen', wirkung: essen(l), sagt: 'Tapfer. Lauwarm heißt in feinen Häusern „Raumtemperatur“.' }, einpacken(l)] },
    { wenn: k => !!fertig(k, l), sagt: k => `${hhmm(fertig(k, l).um)} Uhr, ${heisst(fertig(k, l))}. Auf die Minute, wie bestellt.`, wahl: [{ text: 'Hier essen', wirkung: essen(l), sagt: 'Guten Appetit. Auf dem Zettel steht es schon.' }, einpacken(l)] },
    ...(p.rede || [])], wahl: [...(p.wahl || []), { text: 'Ist unsere Bestellung fertig?', wenn: k => !!kommt(k, l), sagt: k => `Ist in Arbeit. ${hhmm(kommt(k, l).um)} Uhr steht in der App, also ${hhmm(kommt(k, l).um)} Uhr.` }, ...(p.dienst === 'kueche' ? [VORBESTELLEN(l)] : [])] });
  return { ...l, personal: wer ? l.personal.map(p => (p.k === wer ? macht(p) : p)) : [...l.personal, macht({ k: 'holt', name, dienst: 'kueche', ort, platz, tut: 'packt Bestellungen', look: { hemd: '#F4EFE4', hose: '#3A3A44', hut: 'kappe' }, als: { hand: 'tablett' }, sagt: 'Hier wird abgeholt, was vorbestellt ist. Ohne Schlange, zur festen Zeit.' })] };
}

// ---------- Tische ----------
/** Der Tisch von heute (im Lokal id), auch wenn er schon weitergegeben ist */
export const tisch = (k, id) => { const T = stand(k).tisch; return T && T.tag === k.l.tag && (!id || T.l === id) ? T : null; };
export const amTisch = (k, id) => { const T = tisch(k, id); return !!T && !T.weg && jetzt(k) >= T.ab && jetzt(k) <= T.um + (T.da ? ABEND : HALTEN); };
/** Freie Zeiten eines Abends, alle halbe Stunde. Voll ist, was der Tag vorgibt; Premium hat Vorrang (Merker parkapp-premium = Urlaubstag), für die Karte hält das Haus immer einen Tisch frei */
export function tischzeiten(k, l) {
  const Z = zeiten(k, l).at(-1), T = [], vorn = k.s.flags['parkapp-premium'] === k.l.tag;
  for (let t = Math.max(Z[0], 1020); t <= Z[1] - 60; t += 30) if (t >= jetzt(k) + 10) T.push({ um: t, voll: !vorn && (k.l.tag * 7 + t / 30 + l.id.length * 3) % 5 < 2 });
  return T;
}
export function setzeTisch(k, l, um, n = k.team.length) { stand(k).tisch = { l: l.id, tag: k.l.tag, um, ab: Math.max(um - EHER, zeiten(k, l).at(-1)[0]) /* nie, bevor das Lokal aufmacht */, n: Math.max(1, Math.min(6, n)), ruf: um - EHER <= jetzt(k), da: false, weg: false }; wirke({ zaehle: 'kueche-reserviert', tagebuch: `Tisch reserviert: ${l.name}, ${hhmm(um)} Uhr.${l.schick ? ' Feine Kleidung ist Pflicht.' : ''}` }, k); }
export function reserviere(k, l, um, n) {
  if (!tischzeiten(k, l).some(t => t.um === um && !t.voll)) return 'Dieser Tisch ist gerade weg.';
  setzeTisch(k, l, um, n); return `Tisch für ${tisch(k).n} im Lokal ${l.name}, ${hhmm(um)} Uhr.${l.schick ? ' Feine Kleidung für jeden, am Empfang hängen Leihsakkos.' : ''}`;
}
export const absagen = k => { stand(k).tisch = null; };
/** Der Empfang geht vor: an den Tisch, die Karte liegt schon da */
export const setzen = l => [{ wirkung: k => { tisch(k, l.id).da = true; wirke([einmalig('kueche-am-tisch', { laune: 3 }), { zaehle: 'kueche-am-tisch' }, { versetze: { ort: l.theke, platz: 'tisch', i: (k.l.tag + l.id.length) % 3 } }, { tun: { karte: `kueche-${l.id}` } }], k); } }];
/** Reden des Empfangs für Gäste mit Tisch (Kajüte, Forschungsstation); der Tempelsaal hat eigene */
export const empfang = l => [
  { wenn: k => amTisch(k, l.id) && !tisch(k, l.id).da, sagt: k => `${hhmm(tisch(k, l.id).um)} Uhr, Rüther, Tisch für ${tisch(k, l.id).n}. Ich gehe vor.`, wahl: [{ text: 'Mitgehen', wirkung: setzen(l) }, { text: 'Einen Moment noch' }] },
  { wenn: k => !!tisch(k, l.id) && !tisch(k, l.id).weg && jetzt(k) < tisch(k, l.id).ab, einmal: 'besuch', sagt: k => `Ihr Tisch ist um ${hhmm(tisch(k, l.id).um)} Uhr frei. Bis dahin sitzt dort noch eine Taufe.` }];

// ---------- Jede Minute ----------
const ziel = (k, ort) => { if (!k.s.flags['ziel-ort'] && !k.orte.has(ort)) k.s.flags['ziel-ort'] = ort; };
export const takt = lokale => k => {
  const m = jetzt(k), l = id => lokale.find(q => q.id === id);
  for (const b of [...laufend(k)]) {
    const L = l(b.l); if (!L?.abholung) { stand(k).best = stand(k).best.filter(q => q !== b); continue; }
    if (!b.da && m >= b.um) { b.da = true; ziel(k, L.abholung.ort); sag(k, `App: ${heisst(b)} steht bereit (${L.name}). Am Abholfenster, bis ${hhmm(b.um + KALT)} Uhr warm.`); wirke({ ton: 'bells' }, k); }
    else if (b.da && m > b.um + WEG) { stand(k).best = stand(k).best.filter(q => q !== b); sag(k, `App: Die Küche (${L.name}) hat eure Bestellung selbst gegessen. Auf dem Zettel bleibt sie.`); wirke({ einmal: 'kueche-kalt' }, k); }
  }
  const T = tisch(k), L = T && l(T.l); if (!T || T.weg) return;
  if (!T.da && amTisch(k) && k.orte.has(L.theke)) T.da = true; // wer im Lokal steht, sitzt so gut wie
  if (!T.ruf && m >= T.um - EHER) { T.ruf = true; ziel(k, L.tischOrt || L.theke); sag(k, `App: Euer Tisch (${L.name}) ist um ${hhmm(T.um)} Uhr frei. Am Empfang melden.`); }
  else if (m > T.um + (T.da ? ABEND : HALTEN)) { T.weg = true; if (!T.da) sag(k, `App: Euer Tisch (${L.name}) ist weitergegeben. Eine halbe Stunde haben sie gewartet.`); }
};
/** Am Tisch bestellt heißt angekommen */
export const serviert = (k, { K }) => { const T = tisch(k); if (T && K.id === `kueche-${T.l}` && amTisch(k)) T.da = true; };
