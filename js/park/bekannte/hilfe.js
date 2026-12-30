// Park-Welt, Paket „bekannte“: Bauhilfen. plan und figur wie im Paket familie der Ibiza-Welt (Pakete der einen Welt laden keine der anderen), dazu die Fragen an die Simulation.
import { REG, gilt, minuten } from '../../ibiza/kern.js';
import { mitUhr } from '../../ibiza/figuren.js';
import { park, stoerfaelle } from '../simwelt.js';

const min = z => { const [h, m] = z.split(':').map(Number), v = h * 60 + m; return v < 330 ? v + 1440 : v; };
export const SCHOEN = { wetter: 'schoen' }, REGEN = { wetter: 'regen' }, WEISS = { eins: [{ wetter: 'schnee' }, { wetter: 'frost' }] };

// plan([[von, eintrag | [eintrag, …]], …], [{ …eintrag mit wenn, ab, bis }]): Die zweite Liste (Störfälle) steht in ihrem Zeitfenster vor den Zeilen und gilt, sobald ihr Ereignis läuft
export function plan(zeilen, ueber = []) {
  const slots = new Map(zeilen.map(([von, e]) => [von, [].concat(e)]));
  for (const u of ueber) if (!slots.has(u.ab)) slots.set(u.ab, []);
  return [...slots].sort((a, b) => min(a[0]) - min(b[0])).flatMap(([von, l]) => [...(l.some(e => e.weg && !e.wenn) ? [] : ueber.filter(u => min(von) >= min(u.ab) && min(von) < min(u.bis)).map(({ ab, bis, ...u }) => ({ ...u, von }))), ...l.map(e => ({ ...e, von }))]);
}
// figur({ …, tag, vorweg, wahl, sonst }): Jeder Planeintrag trägt seinen Spruch selbst. Das Gespräch: erst vorweg (Gedächtnis, Preise, Störfälle), dann je Eintrag sein Spruch
export function figur({ tag, vorweg = [], wahl = [], sonst = '…', ...rest }) {
  const da = new Map();
  const sauber = tag.map(({ spruch, ...e }) => {
    if (!e.weg && (!e.tut || !(spruch || da.has(e.tut)))) throw new Error(`bekannte: ${rest.id} ${e.von} ohne tut oder spruch`);
    if (e.tut && !da.has(e.tut)) da.set(e.tut, spruch);
    return e;
  });
  return { ...rest, tag: sauber, rede: flach([...vorweg, ...[...da].map(([tut, sagt]) => ({ wenn: { tut }, sagt, wahl })), { sagt: sonst, wahl }]) };
}
// Der Kern kennt an einer Antwort nur weiter: '<knoten>'. Steht hier stattdessen eine wahl an der Antwort, wird daraus der Knoten
function flach(rede) {
  const neu = new Map(), dazu = [];
  const antworten = l => l.map(o => { if (!o.wahl) return o; if (!neu.has(o)) { const { sagt, wahl, ...rest } = o, K = { id: `w${dazu.length + 1}`, nur: true, sagt }; dazu.push(K); K.wahl = antworten(wahl); neu.set(o, { ...rest, weiter: K.id }); } return neu.get(o); });
  return [...rede.map(e => (e.wahl ? { ...e, wahl: antworten(e.wahl) } : e)), ...dazu];
}
export const merkTag = (id, key) => k => { (k.s.merk[id] ||= {})[key] = k.l.tag; };
export const war = (id, key, vor = 0) => k => k.s.merk[id]?.[key] === k.l.tag - vor;
// Was gilt nach dem Tagesplan gerade für diese Figur? Ihr Planeintrag ({ ort, tut, … }) oder null (nicht im Park). Texte sagen damit, wo einer wirklich ist
export const jetzt = (k, id) => { let b = null; for (const e of (REG.figuren.has(id) && mitUhr(REG.figuren.get(id)).tag) || []) if (minuten(e.von) <= k.l.min && (!b || e.vorrang || !b.vorrang && minuten(e.von) > minuten(b.von)) && gilt(e.wenn, { l: k.l })) b = e; return b?.weg ? null : b; };
/** Ist sie wirklich hier, höchstens r Felder weg (oder geht sie in der Gruppe mit)? */
export const dabei = (k, id, r = 8) => k.team.includes(id.slice(9)) || !!k.nahe?.([id], r);
export const TSCHUESS = { text: 'Bis später.' };
export const bild = n => `park/bekannte/${n}`;
export const bilder = (...namen) => Object.fromEntries(namen.map(n => [n.split('-').pop(), bild(n)])); // 'stefan-buegel' ist die Ansicht 'buegel'

// ---------- Simulation: fehlt sie, gilt keine dieser Bedingungen ----------
export const leitung = k => park(k)?.lies('leitung') ?? null;
export const preis = (k, was) => leitung(k)?.preise?.[was] ?? null;
export const teurer = was => k => { const L = leitung(k); return !!L && L.preise[was] > L.listenpreise[was]; };
export const billiger = was => k => { const L = leitung(k); return !!L && L.preise[was] < L.listenpreise[was]; };
export const imPark = k => { const n = leitung(k)?.gaeste?.imPark; return Number.isFinite(n) ? Math.round(n) : 0; };
export const zahl = n => Math.round(n).toLocaleString('de-DE');
/** stoert('gewitter', …): Läuft einer dieser Störfälle (Kennungen des Pakets sicherheit ohne den Anfang)? Ohne Angabe: irgendeiner */
export const stoert = (...arten) => k => stoerfaelle(k).some(q => !arten.length || arten.includes(q.ereignis.slice(11)));
