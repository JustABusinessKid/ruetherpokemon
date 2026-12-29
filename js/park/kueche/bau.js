// Park-Welt, Paket „kueche“: Baukasten für ein Lokal. Aus einer Beschreibung (lokale/*.js) entstehen Ort mit Öffnungszeiten, Karte, Vorbestellung, Abholfenster,
// Personal mit Dienstplan und Gespräch, Herd zum Probieren, Kühlzelle mit dem Bestand aus dem Rechenkern „betrieb“.
// Was offen hat und was aus ist, sagt die Simulation; fehlt sie, gelten die Zeiten der Beschreibung, und alles ist da.
import { hhmm, minuten, rnd, hashStr, wirke, karte as speisen } from '../../ibiza/kern.js';
import { park, offen as imPark, parkuhr } from '../simwelt.js';
import { stand } from './zettel.js';

const BILD = 'park/kueche/';
// Karten mit diesen Merkmalen bucht zettel.js auf den Eigentümerzettel, egal aus welchem Paket: je Kopf (Essen, Getränke) oder je Stück (Ware, Minibar)
export const ZETTEL = { zettel: 'je Kopf auf den Zettel', nurEuro: true }, STUECK = { zettel: 'auf den Zettel', nurEuro: true, stueck: true };
export const sim = (k, modul) => park(k)?.lies(modul) ?? null;
// Posten: veg = ohne Fleisch und Fisch, drin = Allergene, artikel = Ware im Lager (js/park/sim/betrieb, Artikelkennung)
export const po = (id, name, euro, bild, text, wirkung, x = {}) => ({ id: `kueche-${id}`, name, euro, bild: BILD + bild, text: x.veg ? `${text} Vegetarisch.` : text, wirkung, ...x });
/** Laune und Ruf gibt es für dieselbe Geste nur einmal am Tag, die Geste selbst bleibt. Glied einer Wirkungsliste: wirkung: [{ ton: 'bells' }, einmalig('…', { laune: 2 })] */
export const einmalig = (id, wirkung) => ({ wenn: { einmal: id }, wirkung: { einmal: id, ...wirkung } });
export const und = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0] || '');

// ---------- Öffnungszeiten ----------
const spanne = z => (typeof z === 'string' ? z.split(' bis ') : z).map(minuten);
export const betrieb = (k, l) => sim(k, 'betrieb')?.betriebe?.[l.sim] ?? null;
const zeiten = (k, l) => (l.eigeneZeiten ? null : betrieb(k, l)?.zeiten)?.map(spanne) ?? l.zeiten.map(spanne); // Christian darf sie im Leitstand ändern
const imDienst = (k, l) => zeiten(k, l).some(([a, b]) => k.l.min >= a && k.l.min < b);
/** Hat das Lokal offen? { offen, grund } (grund: ein Satz für den Spieler) */
export function lage(k, l) {
  const Z = zeiten(k, l), wann = und(Z.map(([a, b]) => `${hhmm(a)} bis ${hhmm(b)}`));
  if (!imDienst(k, l)) return { offen: false, grund: `Gerade zu. Geöffnet von ${wann} Uhr.` };
  if (l.mit) return lage(k, l.mit); // ein Wagen verkauft nur, solange auch sein Lokal auf hat
  const u = parkuhr(k), o = u && Math.abs(u.minute - k.l.min % 1440) < 3 ? imPark(k, l.wo) : null; // Der Parkplan fragt auch nach anderen Uhrzeiten; für die gelten nur die Zeiten
  return o && !o.offen && o.grund && !/^Geöffnet/.test(o.grund) ? { offen: false, grund: `${o.grund} Sonst wäre hier bis ${hhmm(Z.find(([a, b]) => k.l.min >= a && k.l.min < b)[1])} Uhr offen.` } : { offen: true, grund: '' };
}

// ---------- Lager ----------
export const artikel = (k, id) => sim(k, 'betrieb')?.artikel?.find(a => a.id === id) ?? null;
export function istAus(k, id) { if (!id) return false; const A = artikel(k, id); return !!A && (A.fehlt || !!sim(k, 'betrieb').betriebe?.[A.betrieb]?.ausverkauft?.includes(A.name)); }
let letzter = null; // trifft sagt gleich danach grund, welcher Artikel es war
export const engpaesse = [{ trifft: (p, K, k) => { if (K.paket !== 'kueche' || !istAus(k, p.artikel)) return false; letzter = p.artikel; return true; },
  grund: k => (artikel(k, letzter)?.bestellt > 0 ? 'Aus. Nachschub ist bestellt, er kommt morgen vor sechs.' : 'Aus. Im Lager liegt keiner mehr. Wer in der Kühlzelle nachbestellt, hat morgen wieder welche.') }];

// ---------- Vorbestellung: eine Bestellung, feste Abholzeit, Abholfenster ----------
export const VORLAUF = 30, KALT = 45;
const fach = stand;
function bestelleVor(k, l, p) { const um = Math.ceil((k.l.min + VORLAUF) / 5) * 5; fach(k).vor = { l: l.id, p: p.id, tag: k.l.tag, um }; }
const vorVon = (k, l) => { const v = fach(k)?.vor; return v?.l === l.id && v.tag === k.l.tag ? v : null; };
function abholung(l) {
  const heisst = k => l.posten.find(p => p.id === vorVon(k, l)?.p)?.name || 'Etwas', da = k => vorVon(k, l) && k.l.min >= vorVon(k, l).um, kalt = k => da(k) && k.l.min > vorVon(k, l).um + KALT;
  const hole = k => { const p = l.posten.find(q => q.id === vorVon(k, l)?.p), spaet = kalt(k); fach(k).vor = null; if (!p) return; wirke(p.wirkung, k); wirke({ laune: spaet ? -4 : 3, zaehle: 'kueche-abgeholt', tagebuch: `${p.name}, vorbestellt und abgeholt (${l.name})${spaet ? ', kalt' : ''}.` }, k); };
  return { id: `kueche-${l.id}-fenster`, name: 'Abholfenster', ...l.abholung, zeichen: 'karte', ohneMerk: true, rede: [
    { wenn: kalt, sagt: k => `${heisst(k)} steht seit ${hhmm(vorVon(k, l).um)} Uhr hier. Es hat aufgegeben, warm zu sein.`, wahl: [{ text: 'Trotzdem mitnehmen', wirkung: hole, sagt: 'Kalt. Bezahlt ist es, also schmeckt es.' }] },
    { wenn: da, sagt: k => `${hhmm(vorVon(k, l).um)} Uhr, auf die Minute. ${heisst(k)} steht im Fenster und dampft.`, wahl: [{ text: 'Abholen und essen', wirkung: hole, sagt: 'Keine Schlange, kein Warten. So muss sich Macht anfühlen.' }] },
    { wenn: k => !!vorVon(k, l), sagt: k => `${heisst(k)} ist um ${hhmm(vorVon(k, l).um)} Uhr fertig. Das Fenster bleibt bis dahin zu.` },
    { sagt: `Hier wird abgeholt, was vorbestellt ist. Fertig nach ${VORLAUF} Minuten, länger als eine Dreiviertelstunde bleibt nichts warm.`, wahl: [{ text: 'Jetzt vorbestellen', tun: { karte: `kueche-vor-${l.id}` } }] }] };
}

// ---------- Personal ----------
const uhr = m => hhmm(Math.min(m, 1735)); // der Urlaubstag endet um 05:00
// Dienstplan aus den festen Zeiten (oder plan: [von, bis] = eigene Zeiten; immer: redet auch außerhalb der Öffnungszeiten): eine Dreiviertelstunde vorher da, dazwischen Pause am Platz, danach wird geputzt
export function dienst(l, p) {
  const Z = (p.plan ? [p.plan] : l.zeiten).map(spanne), wo = { ort: p.ort, ...(p.platz !== null && { platz: p.platz ?? 'personal' }), ...(p.was && { was: p.was }), ...(p.i != null && { i: p.i }) }, tag = [{ von: '05:30', weg: true }, { von: uhr(Math.max(335, Z[0][0] - 45)), ...wo, tut: 'bereitet alles vor', als: { hand: 'handtuch' } }];
  Z.forEach(([a, b], i) => { tag.push({ von: uhr(a), ...(p.runde ? { runde: p.runde, takt: p.takt || 6, ...(p.platz && { platz: p.platz }) } : wo), tut: p.tut, ...(p.als && { als: p.als }) }, { von: uhr(b), ...wo, tut: Z[i + 1] ? 'macht Pause' : 'macht sauber', als: { hand: Z[i + 1] ? 'glas' : 'besen' } }); });
  return [...tag, { von: uhr(Z.at(-1)[1] + 40), weg: true }];
}
// Eine Gruppe mit festen Feldern (felder: [[x, y], …], eins je Kopf): der ganze Dienst als vorrangige Einträge (kern.js anhang), damit keiner auf dem anderen steht
const aufstellung = (l, p) => ({ figur: `kueche-${l.id}-${p.k}`, tag: dienst(l, p).flatMap(({ von, weg, ...e }, i, D) => (weg ? [] : [{ ...e, wenn: { zeit: [von, D[i + 1].von] }, at: p.felder.map(f => [...f]) }])) });
const HEISS = ['kueche-warm', 'kueche-koma'];
/** Was die Bedienung empfiehlt: nach Hunger, Nässe und Pegel, nie etwas, das aus ist */
export function empfehlung(k, l, id = `kueche-${l.id}`) {
  const da = speisen(id, k)?.posten.filter(q => !q.aus).map(q => q.p) || []; if (!da.length) return 'Heute empfehle ich Geduld. Es ist nichts mehr da.';
  const w = (p, g) => +p.wirkung[g] || 0, best = f => da.reduce((a, b) => (f(b) > f(a) ? b : a)), Z = p => Object.keys(p.wirkung.zustand || {});
  if (k.s.werte.pegel >= 45) { const p = best(q => -w(q, 'pegel') * 3 + w(q, 'satt')); return `Nach allem, was Sie schon hatten: ${p.name}. Und ein Glas Wasser, das schreibe ich nicht auf.`; }
  if (k.s.werte.satt < 30) { const p = best(q => w(q, 'satt')); return `Sie sehen hungrig aus. ${p.name}. Danach reden wir weiter.`; }
  if (k.s.werte.nass > 15 || k.l.wetter?.regen) { const p = da.find(q => Z(q).some(z => HEISS.includes(z))); if (p) return `Bei dem Wetter: ${p.name}. Wärmt bis in die Socken.`; }
  if (k.s.werte.satt > 80) { const p = best(q => -w(q, 'satt') + w(q, 'laune')); return `Da passt nicht mehr viel hinein. ${p.name} geht immer, das rutscht daneben.`; }
  const p = da[Math.floor(rnd(k.l.tag, hashStr(l.id)) * da.length)]; return `Heute: ${p.name}. ${p.text.replace(' Vegetarisch.', '')}`;
}
export const drin = (k, l, id = `kueche-${l.id}`) => { const P = speisen(id, k).K.posten; return `${P.filter(p => p.drin).map(p => `${p.name}: ${p.drin}`).join('. ')}. Ohne Fleisch und Fisch: ${und(P.filter(p => p.veg).map(p => p.name))}.`; };
// karte: Wer an einem anderen Tisch bedient als an dem des Lokals (Dach), reicht dessen Karte
function figur(l, p) {
  const id = p.karte || `kueche-${l.id}`, zu = p.zu || 'Kommen Sie wieder, dann koche ich auch für Sie.', bedient = p.dienst !== 'kueche';
  const wahl = [...(p.wahl || []), ...(bedient ? [{ text: 'Die Karte, bitte.', tun: { karte: id } }, { text: 'Was empfehlen Sie?', sagt: k => empfehlung(k, l, id) }, { text: 'Was ist da drin?', sagt: k => drin(k, l, id) },
    ...(l.abholung && !p.karte ? [{ text: 'Etwas vorbestellen', tun: { karte: `kueche-vor-${l.id}` } }] : [])] : [])];
  return { id: `kueche-${l.id}-${p.k}`, name: p.name, ...(p.n && { n: p.n }), ...(p.bild ? { bild: BILD + p.bild } : { look: { kurz: false, ...p.look } }), tags: ['personal', ...(bedient ? ['kellner', `kueche-d-${l.id}`] : ['kueche-koch']), ...(p.tags || [])], versatz: 0, zeigName: true, tag: dienst(l, p),
    ...(p.nah && { nah: [].concat(p.nah).map(n => (typeof n === 'string' ? { r: 3, wenn: k => lage(k, l).offen, sagt: n } : n)) }), ...(p.plausch && { plausch: p.plausch }),
    rede: [...(p.rede || []), ...(p.immer ? [] : [{ wenn: k => !lage(k, l).offen, sagt: k => `${lage(k, l).grund} ${zu}` }]), { sagt: p.sagt, ...(wahl.length && { wahl }) }, ...(p.weiter || [])] };
}

// ---------- Küche: in den Topf sehen, Bestand der Kühlzelle ----------
function topf(l) { const T = l.topf; return { id: `kueche-${l.id}-topf`, name: T.name, ort: T.ort, platz: T.platz || 'geraet', ...(T.was && { was: T.was }), zeichen: 'lupe', klein: true, ohneMerk: true, rede: [
  { wenn: k => !lage(k, l).offen, sagt: 'Kalt, blank, leer. Vor der Öffnung ist eine Küche nur ein Raum mit viel Metall.' },
  { wenn: { nicht: { einmal: `kueche-topf-${l.id}` } }, sagt: 'Einmal probieren heißt probieren. Zweimal heißt essen, und das steht auf der Karte.' },
  { sagt: T.sagt, wahl: [{ text: T.knopf || 'Probieren', wirkung: { einmal: `kueche-topf-${l.id}`, zaehle: 'kueche-probiert', ...T.wirkung }, sagt: T.danach }, { text: 'Finger weg' }] }] }; }
const portionen = n => `${Math.round(n).toLocaleString('de-DE')} Portionen`;
/** Der Zettel an der Kühlzelle: was hier liegt, was im Zentrallager liegt, was bestellt ist */
export function bestand(k, l) { const A = sim(k, 'betrieb')?.artikel?.filter(a => a.betrieb === l.sim); if (!A?.length) return null;
  return A.map(a => `${a.name[0].toUpperCase()}${a.name.slice(1)}: ${portionen(a.kueche)} hier, ${Math.round(a.zentral).toLocaleString('de-DE')} im Zentrallager${a.bestellt > 0 ? `, ${Math.round(a.bestellt).toLocaleString('de-DE')} bestellt` : ''}${a.fehlt ? '. Fehlt' : a.zentral < a.melde ? '. Wird knapp' : ''}`).join('. ') + '.'; }
function kuehlzelle(l) { return { id: `kueche-${l.id}-kuehl`, name: 'Kühlzelle', ...l.kuehl, zeichen: 'karte', klein: true, ohneMerk: true, rede: [{ sagt: k => bestand(k, l) || 'Kisten bis unter die Decke. Der Zettel an der Tür ist leer: Heute hat keiner gezählt.',
  wahl: [{ text: 'Alles nachbestellen', wenn: k => !!bestand(k, l), sagt: k => park(k).befehl('betrieb', { art: 'bestellen', artikel: l.sim }).text, wirkung: { zaehle: 'kueche-nachbestellt' } }, { text: 'Tür zu, es zieht' }] }] }; }

/** Ein Lokal → { orte, karten, punkte, figuren } für die Paketbeschreibung.
 * theke: Bedienbereich mit den Öffnungszeiten (null: Wagen ohne festen Ort, dann sagen die Stellen selbst, wann offen ist) · raum: hierher kommt man nur trocken ·
 * mobil: { name, posten: ['kennung', …], stellen, leute: [{ name, look, sagt, … }] } = Außenstand mit kleiner Karte und gleicher Ware, je Stelle einer am Wagen, von MITTAG */
const MITTAG = [['12:00', '14:00']]; // Auftrag Kapitel 12: die fünfzehn mobilen Stände haben von 12 bis 14 Uhr auf
export function lokal(l) {
  const id = `kueche-${l.id}`, gast = l.personal.find(p => p.dienst !== 'kueche'), offen = k => lage(k, l).offen, zu = k => l.zu?.(k) || lage(k, l).grund;
  const K = { name: l.name, text: l.text, warte: l.warte ?? 2.5, ruf: 'kueche', wo: l.name, ...ZETTEL, warteText: l.warteText || 'Der Bon hängt in der Küche.' };
  const M = l.mobil && { ...l, id: `${l.id}-mobil`, zeiten: MITTAG, eigeneZeiten: true, mit: l, abholung: null };
  const wagen = (stellen, karte, name, offen, zu) => stellen.flatMap((s, i) => [{ id: `${karte}-s${i}`, name, zeichen: 'teller', ...s, wenn: offen, tun: { karte } }, { id: `${karte}-z${i}`, name, zeichen: 'teller', klein: true, ...s, wenn: k => !offen(k), ohneMerk: true, rede: [{ sagt: k => `Der Wagen ist verriegelt. ${zu(k)}` }] }]);
  return { l,
    orte: { ...(l.theke && { [l.theke]: { offen, zu, zugang: l.zugang, klang: l.klangOrt ? null : l.klang } }), ...(l.klangOrt && { [l.klangOrt]: { klang: l.klang } }),
      ...(l.raum && { [l.raum]: { klang: l.klangOrt === l.raum || l.theke === l.raum ? l.klang : null, zugang: [{ wenn: { ohne: 'nass' }, sonst: 'Halt, ihr tropft alles voll. Erst trocken werden, dann essen. In den Toiletten nebenan ist es warm.', ...(gast && { wer: `${id}-${gast.k}` }) }] } }) },
    karten: {
      [id]: { ...K, ...(l.theke && { ort: l.theke }), ...(l.sitzt && { isst: { ort: l.sitzt[0], platz: l.sitzt[1] } }), ...(l.bringt !== false && gast && { bringt: [`kueche-d-${l.id}`] }), ...l.karte, posten: l.posten },
      ...(l.abholung && { [`kueche-vor-${l.id}`]: { ...K, name: `Vorbestellen: ${l.name}`, ort: l.theke, text: `Fertig nach ${VORLAUF} Minuten am Abholfenster. Es gilt immer nur eine Vorbestellung.`, warte: 0.4, warteText: 'Die Küche bestätigt.', dauert: 0,
        posten: l.posten.map(p => ({ ...p, id: p.id.replace('kueche-', 'kueche-v-'), wirkung: k => bestelleVor(k, l, p), tagebuch: `${p.name} vorbestellt (${l.name}).`, sagt: k => `Bestellt. Um ${hhmm(vorVon(k, l)?.um ?? 0)} Uhr steht es am Abholfenster.` })) } }),
      ...(l.mobil && { [`${id}-mobil`]: { ...K, name: l.mobil.name, text: `Kleine Karte, gleiche Küche: ${l.name}.`, warte: 1, posten: l.mobil.posten.map(q => l.posten.find(p => p.id === `kueche-${q}`)).map(p => ({ ...p, id: p.id.replace('kueche-', 'kueche-m-') })) } }) },
    punkte: [...(l.theke ? l.stellen.map((s, i) => ({ id: `${id}-k${i}`, name: s.name || l.name, zeichen: l.glas ? 'glas' : 'teller', klein: i > 0, ...s, tun: { karte: id } })) : wagen(l.stellen, id, l.name, offen, zu)), ...(M ? wagen(l.mobil.stellen, `${id}-mobil`, l.mobil.name, k => lage(k, M).offen, k => lage(k, M).grund) : []),
      ...(l.abholung ? [abholung(l)] : []), ...(l.topf ? [topf(l)] : []), ...(l.kuehl ? [kuehlzelle(l)] : []), ...(l.punkte || [])],
    figuren: [...l.personal.map(p => figur(l, p)), ...(M ? l.mobil.leute.map((p, i) => figur(M, { k: i, ...l.mobil.stellen[i], tut: 'verkauft vom Wagen', zu: `Drinnen gibt es alles auch, größer und im Sitzen: ${l.name}.`, ...p })) : [])],
    anhang: l.personal.filter(p => p.felder).map(p => aufstellung(l, p)) };
}
