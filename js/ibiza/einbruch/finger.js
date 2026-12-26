// Ibiza-Welt, Paket „einbruch“: Taschendiebstahl. Nur an Figuren, die gerade nicht hersehen (figuren.js imBlick über k.nahe): Wer schläft, sieht nichts, wer geht, sieht
// nach vorn, wer mit einem anderen von euch redet, sieht nur den. Im Gespräch steht die Wahl deshalb nur bei Schlafenden; sonst aus der Nähe mit der Zeitung über dem
// Arm (in der Tasche benutzt: der Nächste, der dasteht). Ob es klappt, hängt daran, wer zugreift (Micha ruhig, Viktor nicht) und in welchem Zustand. Was man zieht,
// hängt an der Art der Figur. Dazu: zurückgeben, zustecken, Karte leihen.
import { REG, wirke, hat, nimm, rnd, hashStr, aktivVon } from '../kern.js';
import { E, P, LOS, los, jetzt, hetze, fuehrer, lerne } from './stand.js';
import { zimmerVon, bewohner, lage } from './bewohner.js';
import { SAMMLUNG, FREMDKARTE, ETAGE, beute, dingeVon, fremdkarte } from './zimmer.js';

// Geschick je Rüther: [Aussicht, wie es klingt, wenn es klappt, und wenn nicht]
const FINGER = {
  micha: [0.74, 'Micha greift zu, ruhig wie beim Löten.', 'Micha war abgelenkt. Irgendwo hat ein Router geblinkt.'],
  ramona: [0.62, 'Ramona greift zu wie an der Kasse: einmal und richtig.', 'Ramona hat erst nachgerechnet, ob es sich lohnt. Zu lange.'],
  christian: [0.52, 'Christian redet dabei vom Kurs. Keiner hört hin, auch die Tasche nicht.', 'Christian hat dabei vom Kurs geredet. Diesmal hat einer zugehört.'],
  hildegard: [0.5, 'Hildegard zupft dabei einen Fussel weg. Niemand verdächtigt eine Oma mit Fussel.', 'Hildegard hat sich vorher entschuldigt. Leise, aber doch.'],
  viktor: [0.26, 'Viktor greift zu. Gegen jede Wahrscheinlichkeit.', 'Viktor hat geatmet. Man hat es gehört.'],
};
const kann = wer => FINGER[wer] || [0.5, 'Ein Griff.', 'Daneben.'];
// Kinder: an der Kennung (Hotel) oder am Namen (Stadt: Bäckerjunge, Kinderwagen, der Junge mit der Sonnenbrille)
const kind = def => KIND_ID.test(def.id) || KIND_NAME.test(def.name || '');
const KIND_ID = /emil|finn|kind|kids|baby/, KIND_NAME = /^Kinder|[Jj]unge\b/, ABGELENKT = /schläft|döst|liest|telefon|schaut|tanzt|singt|jubelt|isst|frühstückt|trinkt|fotograf|streit|zählt|sonnt|liegt/;
// Die Familie bestiehlt man nicht. Man versucht es höchstens
const RUETHER = {
  'familie-hildegard': ['In Hildegards Handtasche ist alles: Taschentücher, Kekse, ein Regenschirm, deine Hand. Sie hält sie fest. „Hunger? Sag das doch.“', { satt: 6, laune: 2 }],
  'familie-christian': ['In Christians Tasche steckt ein Zettel mit zwölf Wörtern. Du liest das erste. „Das ist die falsche“, sagt er, ohne aufzusehen. „Die echte ist auswendig.“', { laune: 2 }],
  'familie-micha': ['Micha merkt es sofort. „Linke Tasche, zwei Finger, zu langsam. Schau: so.“ Er gibt dir deine eigene Zimmerkarte zurück.', { laune: 3 }],
  'familie-ramona': ['Ramonas Tasche hat einen Reißverschluss und der Reißverschluss ein Schloss. Sie hat ausgerechnet, dass sich das lohnt.', { laune: 1 }],
  'familie-viktor': ['Viktors Tasche ist leer bis auf ein Paragraphenzeichen aus Messing. „242“, sagt er, ohne sich umzudrehen. „Bis zu fünf Jahre.“', { laune: 2 }],
  'familie-maita': ['In Maitas Strandtasche liegen vier Klammern mit der Aufschrift „Reserviert“. Du nimmst nichts. Reserviert ist reserviert.', { laune: 1 }],
  'familie-joerg': ['Jörg hat die Hand schon in der Tasche. Er holt einen Kugelschreiber heraus. „Aus der Apotheke. Nehmen Sie. Wir haben neuntausend.“', { gib: { [E('kugelschreiber')]: 1 }, laune: 1 }],
  'familie-stefan': ['In Stefans Tasche steckt ein laminierter Trainingsplan. Er nimmt deine Hand heraus und korrigiert den Griff. „Aus der Schulter.“', { laune: 1 }],
  'familie-moshe': ['In Moshes Tasche stecken zweihundert Visitenkarten seines Ladens. Du nimmst eine. Er hätte dir auch eine gegeben. Er gibt dir noch zwei.', { laune: 1 }],
};
const name = d => REG.dinge.get(d)?.name || d, kreis = def => ['englaender', 'kraemer', 'familie', 'personal'].find(t => def.tags?.includes(t)) || 'personal';
let ids = null, idsStand = -1;
const alle = () => { if (idsStand !== REG.stand) { ids = [...REG.figuren.keys()]; idsStand = REG.stand; } return ids; };
const sieht = (k, def, r = 4) => !!k.nahe?.([def.id], r, true);        // hat diese Figur die Gruppe gerade im Blick?
export function aussicht(k, def, tut = k.tut) {
  const l = fuehrer(k), w = [...l].sort((a, b) => kann(b)[0] - kann(a)[0])[0], z = aktivVon(k.s), blick = sieht(k, def), m = k.s.merk[def.id] || {};
  const p = kann(w)[0] + (blick ? -0.22 : 0.18) + (ABGELENKT.test(tut || '') ? 0.08 : 0) + (hat(k.s, E('zeitung')) ? 0.06 : 0) - (z.includes('betrunken') || z.includes('voll') ? 0.25 : z.includes('angeheitert') ? 0.05 : 0)
    - (m.dieb === k.l.tag ? 0.3 : 0) - (w !== 'viktor' && l.includes('viktor') ? 0.08 : 0) + (m.ehrlich ? 0.08 : 0);
  return { p: Math.max(0.05, Math.min(0.95, p)), wer: w, blick, beschaeftigt: ABGELENKT.test(tut || '') };
}
const SIEHT = def => `${def.name || 'Jemand'}: sieht her. In die Tasche greift man hinter dem Rücken: wenn einer schläft, weggeht oder von einem anderen von euch im Gespräch gehalten wird. Dann die Zeitung aus der Tasche benutzen.`;
const wort = p => (p > 0.75 ? 'sieht machbar aus' : p > 0.55 ? 'gewagt' : p > 0.35 ? 'sehr gewagt' : 'eigentlich nein');
// Was in der Tasche steckt, nach Art der Figur. { d: Ding, sats, text } · frei: kein Diebesgut
export function zieh(def, k) {
  const t = def.tags || [], hatTag = (...x) => x.some(q => t.includes(q)), h = rnd(k.l.tag, hashStr(def.id), (k.s.merk[def.id]?.griff | 0) + 3), nr = zimmerVon(def.id);
  if (hatTag('tier')) return { nichts: 'Keine Taschen. Dafür Krallen.' };
  if (hatTag('security', 'polizei', 'hafenpolizei')) return { d: E(h < 0.5 ? 'funk' : 'pfeife') };
  if (hatTag('putzkolonne')) return { d: ETAGE, etage: +(/(\d)000/.exec(def.id)?.[1] || /wing-(\d)/.exec(k.karte)?.[1] || 3) };
  if (hatTag('kellner', 'barkeeper', 'lokale-kellner')) return { sats: 40 + Math.floor(h * 100), text: 'Das Trinkgeld von heute, in einer Serviette.' };
  if (hatTag('rezeption', 'verkauf', 'hostess')) return { d: E('kugelschreiber') };
  if (hatTag('animateur')) return { d: E('pfeife') };
  if (hatTag('personal')) return { sats: 20 + Math.floor(h * 40), text: 'Ein paar Münzen für den Automaten im Personalraum.' };
  if (nr && h < 0.3 && !P(k).karte) return { d: FREMDKARTE, nr };
  if (hatTag('englaender', 'fan')) return h < 0.55 ? { d: E('wettschein') } : { d: 'dosenbier', frei: true };
  if (hatTag('rentner')) return { d: E(h < 0.6 ? 'bonbons' : 'brille') };
  if (hatTag('kraemer')) return { d: E('kugelschreiber') };
  if (hatTag('tourist', 'stadt', 'kreuzfahrer', 'stadt-tourist', 'hafen-kreuzfahrer', 'hafen-terminal') && h < 0.35) return { d: E('stadtplan') };
  if (hatTag('haendler', 'strand-haendler', 'verkaeufer', 'buchmacher', 'stadt-haendler', 'wetten')) return { sats: 60 + Math.floor(h * 140), text: 'Wechselgeld, nach Größe gerollt.' };
  return { d: E(h < 0.45 ? 'boerse' : h < 0.75 ? 'handy' : 'bonbons') };
}
const haltet = (k, def, was) => wirke({ ton: 'warn', effekt: { art: 'ruft', text: 'Haltet den Dieb!', ms: 3000 }, laune: -3, zaehle: E('ertappt'), ruf: { [kreis(def)]: -3 }, tat: { was, schwere: 12, zeuge: true },
  jagd: hetze(k, { von: ['security', 'polizei'], n: 1, ruft: 'Haltet den Dieb!', grund: 'Taschendiebstahl' }) }, k);
// Der Griff. fest: was man holen will (die Zimmerkarte). → true, wenn es geklappt hat
export function greife(k, def = k.f, fest = null) {
  const m = (k.s.merk[def.id] ||= {});
  if (kind(def)) { k.zt = 'Einem Kind greift man nicht in die Tasche. Hildegard schaut schon her, egal wo sie gerade ist.'; return false; }
  if (RUETHER[def.id]) { k.zt = RUETHER[def.id][0]; if (k.s.einmal[E(`fam-${def.id}`)] !== k.l.tag) wirke({ ...RUETHER[def.id][1], einmal: E(`fam-${def.id}`) }, k); return false; }
  const A = aussicht(k, def), W = kann(A.wer), wie = '';
  if (A.blick && !fest) { k.zt = SIEHT(def); return false; } // nur hinter dem Rücken
  wirke({ dauert: 1 }, k);
  if (k.rng() >= A.p) {
    if (fest) { m.karte = k.l.tag; wirke({ ruf: { [kreis(def)]: -1 }, laune: -1 }, k); k.zt = `${W[2]} ${def.name || 'Jemand'}: legt die Hand auf die Karte. „Suchen Sie etwas?“ Heute steckt sie in der Badehose.`; return false; } // daneben greifen ist noch kein Diebstahl
    m.dieb = k.l.tag; wirke({ sagt: `${W[2]} ${def.name || 'Jemand'}: dreht sich um. „Haltet den Dieb!“` }, k); haltet(k, def, `${def.name || 'Jemand'}: beim Griff in die Tasche erwischt`); k.zt = ''; return false;
  }
  const L = fest || zieh(def, k), p = P(k);
  if (L.nichts) { k.zt = L.nichts; return false; }
  m.griff = (m.griff | 0) + 1;
  if (L.d) { wirke({ gib: { [L.d]: 1 } }, k); if (!L.frei) { p.zug[def.id] = { d: L.d, tag: k.l.tag }; const keys = Object.keys(p.zug); if (keys.length > 12) delete p.zug[keys[0]]; } }
  if (L.sats) wirke({ sats: L.sats }, k);
  if (L.d === FREMDKARTE) { p.karte = { nr: L.nr, bis: jetzt(k) + 45, fig: def.id }; lerne(k, L.nr); }
  if (L.etage) p.etage = { w: L.etage, tag: k.l.tag };
  const personal = def.tags?.includes('personal');
  const zeuge = k.nahe?.(['personal'], 5, true), gesehen = !!zeuge && zeuge.id !== def.id; // wer vom Haus zusieht; der Bestohlene selbst hat ja nichts gemerkt
  wirke({ ton: 'steal', zaehle: E('griff'), sammle: { [SAMMLUNG]: personal ? [E('griff'), E('personal')] : [E('griff')] }, tat: { was: `${def.name || 'Jemand'}: ${L.d ? name(L.d) : 'Geld'} aus der Tasche gezogen`, schwere: personal ? 15 : 10, zeuge: gesehen } }, k);
  if (gesehen && !k.jagd) wirke({ sagt: `${W[1]} Nur: ${zeuge.name || 'Jemand vom Haus'} hat zugesehen.`, jagd: hetze(k, { von: ['security', 'polizei'], n: 1, ruft: 'Haltet den Dieb!', grund: 'Taschendiebstahl' }) }, k);
  k.zt = `${W[1]}${wie} ${L.d === FREMDKARTE ? `Eine Zimmerkarte, Nummer ${L.nr}. Am Putzwagen im Flur lässt sie sich klonen. In einer Dreiviertelstunde vermisst er sie.` : L.etage ? `Die Etagenkarte für Flügel ${L.etage}000. Sie öffnet dort heute jede Tür.` : L.d ? `${name(L.d)}.` : L.text}`;
  return true;
}
// Aus der Nähe: der Nächste, der dasteht (höchstens zweieinhalb Felder)
const nah = { t: '' };
function nahGriff(k) {
  const def = k.nahe?.(alle(), 2.5, false);
  if (!def) { nah.t = 'Keiner nah genug. Zwei Schritte, nicht mehr.'; return; }
  if (sieht(k, def)) { nah.t = SIEHT(def); return; }
  const q = { ...k, f: def, tut: null }; greife(q, def); k.meld.push(...q.meld.filter(x => !k.meld.includes(x))); nah.t = `${def.name || 'Jemand'}, aus der Nähe. ${q.zt}`;
}
// Etwas zustecken: Diebesgut wandert in eine fremde Tasche
function zustecke(k, i) {
  const d = beute(k)[i], def = k.f, p = P(k), A = aussicht(k, def);
  wirke({ dauert: 1 }, k);
  if (k.rng() >= Math.min(0.95, A.p + 0.1)) { wirke({ tat: { was: `${def.name || 'Jemand'}: beim Zustecken erwischt`, schwere: 12, zeuge: true }, ruf: { [kreis(def)]: -2 } }, k); k.zt = `„Was stecken Sie mir da zu?“ ${name(d)}, hochgehalten, für alle sichtbar. Du nimmst es zurück.`; return; }
  nimm(k.s, d, 1); p.unter[def.id] = { d, tag: k.l.tag }; const keys = Object.keys(p.unter); if (keys.length > 6) delete p.unter[keys[0]];
  const f = p.faelle.find(q => q.st < 2 && dingeVon(q.nr, q.g).includes(d)); if (f && zimmerVon(def.id)) f.bei = zimmerVon(def.id);
  wirke({ fahndung: -8, zustand: { 'fahndung-falsche-spur': 45 }, zaehle: E('unter'), sammle: { [SAMMLUNG]: E('unter') } }, k);
  k.zt = `${kann(A.wer)[1]} ${name(d)} steckt jetzt in einer fremden Tasche. Wenn heute einer kontrolliert, hat ${def.name || 'jemand'} etwas zu erklären.`;
}
function zurueck(k) {
  const p = P(k), z = p.zug[k.f.id], lohn = Math.round((REG.dinge.get(z.d)?.hehler ?? 20) * 0.3);
  nimm(k.s, z.d, 1); delete p.zug[k.f.id]; if (z.d === FREMDKARTE) p.karte = null;
  wirke({ sats: lohn, ruf: { [kreis(k.f)]: 2 }, fahndung: -5, laune: 3, merke: { ehrlich: '+1', dieb: 0 }, zaehle: E('zurueck'), sammle: { [SAMMLUNG]: E('zurueck') }, effekt: { art: 'steigt', was: 'herz' } }, k);
  k.zt = `„Das habe ich überall gesucht!“ ${lohn} Sats Finderlohn. Ehrlich währt am längsten, sagt man. Du sagst nichts.`;
}
const fremdeFigur = k => los(k) && !!k.f?.id && !kind(k.f); // erst, wenn die Gruppe damit angefangen hat: Vorher steht in keinem Gespräch etwas davon
const WAHL = [
  { text: k => `In die Tasche greifen: sieht nicht her, ${wort(aussicht(k, k.f).p)}`, wenn: k => fremdeFigur(k) && !sieht(k, k.f), wirkung: k => { greife(k); }, sagt: k => k.zt },
  { text: 'In die Tasche greifen: sieht her', wenn: k => fremdeFigur(k) && sieht(k, k.f), wirkung: k => { if (RUETHER[k.f.id]) greife(k); else k.zt = SIEHT(k.f); }, sagt: k => k.zt },
  { text: k => `Die Zimmerkarte neben ihm leihen: ${wort(aussicht(k, k.f).p)}`, wenn: k => { const A = fremdeFigur(k) && !!zimmerVon(k.f.id) && !P(k).karte && !RUETHER[k.f.id] && k.s.merk[k.f.id]?.karte !== k.l.tag && aussicht(k, k.f); return !!A && (!A.blick || A.beschaeftigt); },
    wirkung: k => { greife(k, k.f, { d: FREMDKARTE, nr: zimmerVon(k.f.id) }); }, sagt: k => k.zt },
  { text: 'Die Karte unauffällig zurücklegen', wenn: k => P(k).karte?.fig === k.f?.id && hat(k.s, FREMDKARTE) > 0, wirkung: k => { nimm(k.s, FREMDKARTE, 1); P(k).karte = null; delete P(k).zug[k.f.id]; wirke({ zaehle: E('zurueckgelegt'), dauert: 1 }, k); }, sagt: 'Die Karte liegt wieder da, wo sie lag. Nur wärmer.' },
  { text: k => `${name(P(k).zug[k.f.id].d)} zurückgeben: „Das lag am Boden.“`, wenn: k => { const z = P(k).zug[k.f?.id]; return !!z && hat(k.s, z.d) > 0 && P(k).karte?.fig !== k.f.id; }, wirkung: zurueck, sagt: k => k.zt },
  { text: 'Aufs Handtuch schielen: welche Zimmernummer?', wenn: k => fremdeFigur(k) && !!zimmerVon(k.f.id) && !P(k).weiss.includes(zimmerVon(k.f.id)), wirkung: k => { lerne(k, zimmerVon(k.f.id)); }, sagt: k => { const n = zimmerVon(k.f.id); return `Mit Filzstift auf dem Handtuch: ${n}. ${lage(bewohner(n), k)}`; } },
  { text: 'Etwas zustecken', wenn: k => fremdeFigur(k) && !RUETHER[k.f.id] && beute(k).length > 0, weiter: E('steck') },
];
const REDE = [{ id: E('steck'), nur: true, sagt: 'Was soll er bei sich tragen, ohne es zu wissen?', wahl: [...Array.from({ length: 5 }, (_, i) => ({ text: k => name(beute(k)[i]), wenn: k => !!beute(k)[i], wirkung: k => zustecke(k, i), sagt: k => k.zt })), { text: 'Doch nicht' }] }];
const NAH = [
  { wenn: k => k.s.merk[k.f?.id]?.dieb === k.l.tag, r: 3.5, sagt: ['Hand aus der Tasche. Aus meiner.', 'Der da! Der mit den Fingern!'], einmal: 'besuch' },
  { wenn: k => (P(k).zug[k.f?.id]?.tag ?? 1e9) < k.l.tag, r: 3.5, sagt: ['Seit gestern fehlt mir etwas. Aus der Tasche.', 'Ich hatte es doch eben noch. Gestern.'], einmal: 'tag' },
  { wenn: k => (P(k).unter[k.f?.id]?.tag ?? 1e9) < k.l.tag, r: 3.5, sagt: ['Die haben in MEINER Tasche etwas gefunden. Ich weiß nicht, woher.'], einmal: 'tag' }];
// Merkmale, an denen die Wahl hängt: alles, was Taschen hat. Die zweite Zeile sind die Merkmale, die die Figuren der Stadt wirklich tragen (Pakete stadtleute, lokale, hafen, wetten;
// laeden und nachtleben tragen 'stadt'): Ohne sie stünde die Wahl dort bei niemandem
export const TAGS = ['gast', 'englaender', 'kraemer', 'familie', 'stefan', 'verkaeufer', 'personal', 'security', 'polizei', 'buchmacher', 'kuenstler', 'tourist', 'einheimisch', 'haendler', 'stadt', 'kreuzfahrer', 'gauner', 'passant', 'taschen',
  'stadt-tourist', 'stadt-einheimisch', 'stadt-kuenstler', 'stadt-gauner', 'stadt-zuschauer', 'stadt-haendler', 'lokale-kellner', 'lokale-koch', 'lokale-schlepper', 'lokale-gast',
  'hafen-crew', 'hafen-yachtleute', 'hafen-gast', 'hafen-fischer', 'hafen-terminal', 'hafen-rundfahrt', 'hafen-kreuzfahrer', 'hafen-angler', 'hafen-gangway', 'hafenpolizei', 'wetten'];

const ding = (kurz, nm, text, hehler, gruppe, form, farbe, x = {}) => [E(kurz), { name: nm, text, stapel: 9, tags: ['diebesgut', `markt-g-${gruppe}`], hehler, zeichne: { form, farbe }, ...x }];
export default {
  anhang: [{ tags: TAGS, wahl: WAHL, rede: REDE, nah: NAH },
    { figur: 'familie-micha', wahl: [{ text: 'Wie kommt man an fremde Taschen?', wenn: { nie: E('lehre') }, wirkung: { nie: E('lehre'), gib: { [E('zeitung')]: 1 }, flag: LOS, laune: 2 }, sagt: '„Nie von vorn. Wer geht, sieht nach vorn, wer redet, sieht den an, mit dem er redet, wer schläft, sieht nichts. Und nimm eine Zeitung über den Arm.“ Er gibt dir seine. Sie ist von 2019.' }] }],
  dinge: Object.fromEntries([
    ding('foehn', 'Reiseföhn', 'Klappbar, 1200 Watt, mit fremdem Haar im Gitter.', 45, 'technik', 'handy', '#C9CED6'), ding('wecker', 'Reisewecker', 'Tickt laut. Irgendwo verschläft jetzt jemand.', 35, 'technik', 'ring', '#F2C94C'),
    ding('fernglas', 'Fernglas', 'Zehnfach. Man sieht damit, wer am Pool liegt und wie lange noch.', 110, 'technik', 'kamera', '#28282F'), ding('trikot', 'Trikot mit Nummer', 'Getragen, ungewaschen, heilig.', 80, 'textil', 'handtuch', '#E0634C'),
    ding('teebeutel', 'Teebeutel, achtzig Stück', 'Von zu Hause mitgebracht, aus Misstrauen.', 25, 'essen', 'tuete', '#8A5D36'), ding('wolle', 'Wolle mit halbem Ärmel', 'Der Ärmel ist für jemanden mit sehr langen Armen.', 30, 'textil', 'ball', '#F28FB0'),
    ding('raetselheft', 'Rätselheft', 'Zu drei Vierteln gelöst. Mit Kugelschreiber. Jemand war sich sicher.', 15, 'spiel', 'buch', '#F4E8C8'), ding('yogamatte', 'Yogamatte', 'Riecht nach Lavendel und Ehrgeiz.', 55, 'textil', 'handtuch', '#9B6BDF'),
    ding('pokal', 'Kegelpokal', 'Dritter Platz. Poliert wie ein erster.', 95, 'deko', 'pokal', '#F2C94C'), ding('schwimmfluegel', 'Schwimmflügel', 'Ein Paar, orange. Einer verliert Luft.', 20, 'spiel', 'ring', '#F2994A'),
    ding('selfiestab', 'Selfie-Stab', 'Ausziehbar bis zur Peinlichkeit.', 50, 'technik', 'besen', '#C9CED6'), ding('krimi', 'Stapel Krimis', 'Elf Stück. In allen war es der Gärtner oder der Koch.', 30, 'spiel', 'buch', '#B03B3B'),
    ding('laptop', 'Laptop mit Aufklebern', 'Der Bildschirmschoner ist ein Organigramm.', 240, 'technik', 'koffer', '#5B6670'), ding('parfuem', 'Parfüm, fast voll', 'Riecht nach Flughafen.', 70, 'deko', 'glas', '#F28FB0'),
    ding('schlafmaske', 'Schlafmaske', 'Seide. Innen steht „Bitte wecken“.', 12, 'textil', 'brief', '#28282F'), ding('pflanze', 'Plastikpflanze', 'Frisch gegossen. Sie kann nichts dafür.', 40, 'deko', 'blumen', '#3CA050'),
    ding('film', 'Film in neutraler Hülle', 'Aus Moshes Laden. Auf der Hülle steht nur eine Nummer.', 25, 'technik', 'brief', '#DCE6EE'), ding('kette', 'Perlenkette', 'Echt, sagt das Gewicht. Aus dem Safe.', 320, 'metall', 'ring', '#F4E8C8'),
    ding('uhr', 'Armbanduhr', 'Schwer, golden, geht drei Minuten vor. Aus dem Safe.', 260, 'metall', 'ring', '#C9A24A'), ding('pass', 'Reisepass', 'Ohne ihn fliegt niemand heim. Das merkt man schnell.', 150, 'kram', 'buch', '#7A2E2E', { bild: 'ibiza-welt/einbruch/d-pass' }),
    ding('tabletten', 'Tablettendose', 'Sieben Fächer, nach Wochentagen. Heute ist noch voll.', 5, 'kram', 'dose', '#FFFFFF'), ding('kuscheltier', 'Kuscheltier', 'Ein Ohr ist dünn gestreichelt. Irgendwo kann jetzt jemand nicht einschlafen.', 10, 'spiel', 'ball', '#C98F4E'),
    ding('brille', 'Lesebrille', 'Ohne sie liest ihr Besitzer die Speisekarte am ausgestreckten Arm.', 20, 'kram', 'ring', '#5B6670'), ding('diensthandy', 'Diensthandy', 'Es vibriert. Schon wieder. Jemandes Büro sucht jemanden.', 200, 'technik', 'handy', '#28282F'),
    ding('boerse', 'Portemonnaie', 'Dick, mit Kinderfoto und Zimmerkarte. Zurückgeben bringt Finderlohn.', 120, 'kram', 'tasche', '#8A5D36'), ding('handy', 'Handy mit gesprungenem Glas', 'Der Hintergrund ist ein Hund. Er schaut einen an.', 150, 'technik', 'handy', '#3F8EF5'),
    ding('funk', 'Funkgerät', 'Es rauscht. Dann sagt jemand deinen Zimmerflügel.', 230, 'technik', 'handy', '#2E3338'), ding('pfeife', 'Trillerpfeife', 'Wer pfeift, hat recht. Das gilt nicht für dich.', 40, 'spiel', 'schluessel', '#F2C94C'),
    ding('wettschein', 'Wettschein', 'Auf ein Spiel, das schon verloren ist.', 35, 'kram', 'brief', '#F4E8C8'), ding('stadtplan', 'Stadtplan mit Kringeln', 'Jemand hat drei Lokale eingekringelt und zwei wieder durchgestrichen.', 10, 'kram', 'zeitung', '#DCE6EE'),
    [E('bonbons'), { name: 'Tüte Bonbons', text: 'Eukalyptus, verklebt. Aus einer Jackentasche.', stapel: 9, tags: ['diebesgut', 'markt-g-essen'], hehler: 6, zeichne: { form: 'tuete', farbe: '#3FC1B0' }, benutzen: { wirkung: { laune: 2 }, sagt: 'Schmeckt nach Wartezimmer.' } }],
    [E('kugelschreiber'), { name: 'Kugelschreiber der Apotheke', text: 'Mit Aufdruck. Schreibt nur schräg gehalten.', stapel: 9, zeichne: { form: 'schluessel', farbe: '#3F8EF5' } }],
    [E('klon'), { bild: 'ibiza-welt/einbruch/d-klon', name: 'Geklonte Zimmerkarte', text: 'Öffnet ein fremdes Zimmer, zwei Tage lang. Benutzen zeigt, welches.', stapel: 8, zeichne: { form: 'brief', farbe: '#DCE6EE' }, benutzen: { bleibt: true, sagt: k => { const l = Object.entries(P(k).klon).filter(([, t]) => t >= k.l.tag).map(([n]) => n); return l.length ? `Öffnet: ${l.join(', ')}. An der Tür „Mit der geklonten Karte öffnen“.` : 'Sie öffnet nichts mehr. Das Schloss wurde neu eingestellt.'; } } }],
    [FREMDKARTE, { bild: 'ibiza-welt/einbruch/d-fremdkarte', name: 'Fremde Zimmerkarte', text: 'Geliehen. Am Putzwagen im Flur klonen, dann zurücklegen, bevor sie fehlt. Oder an der Rezeption abgeben.', stapel: 1, tags: ['diebesgut', 'markt-g-kram'], hehler: 30, zeichne: { form: 'brief', farbe: '#F2C94C' }, benutzen: { bleibt: true, sagt: k => { const c = fremdkarte(k); return c ? `Auf der Hülle steht die Nummer: Zimmer ${c.nr}. In ${Math.max(1, c.bis - jetzt(k))} Minuten wird sie vermisst.` : 'Keine Karte mehr da.'; } } }],
    [ETAGE, { bild: 'ibiza-welt/einbruch/d-etagenkarte', name: 'Etagenkarte der Putzkolonne', text: 'Öffnet am Tag, an dem man sie zog, jede Tür eines Flügels. Nachts wird sie neu eingestellt.', stapel: 1, tags: ['diebesgut', 'markt-g-kram'], hehler: 180, zeichne: { form: 'brief', farbe: '#3CA050' }, benutzen: { bleibt: true, sagt: k => (P(k).etage?.tag === k.l.tag ? `Heute: jede Tür im Flügel ${P(k).etage.w}000.` : 'Seit heute Nacht öffnet sie nichts mehr.') } }],
    [E('zeitung'), { bild: 'ibiza-welt/einbruch/d-zeitung', name: 'Zeitung von gestern', text: 'Über den Arm gelegt verdeckt sie eine Hand. Benutzen: ein Griff in die Tasche dessen, der am nächsten steht.', stapel: 1, zeichne: { form: 'zeitung', farbe: '#DCE6EE' }, benutzen: { bleibt: true, wirkung: nahGriff, sagt: () => nah.t } }],
  ]),
  daten: { gib: Object.fromEntries(['foehn', 'wecker', 'fernglas', 'trikot', 'teebeutel', 'wolle', 'raetselheft', 'yogamatte', 'pokal', 'schwimmfluegel', 'selfiestab', 'krimi', 'laptop', 'parfuem', 'schlafmaske', 'pflanze', 'film', 'kette', 'uhr', 'pass', 'tabletten', 'kuscheltier', 'brille', 'diensthandy', 'boerse', 'handy', 'funk', 'pfeife', 'wettschein', 'stadtplan', 'bonbons', 'kugelschreiber', 'klon', 'fremdkarte', 'etagenkarte'].map(d => [E(d), 1])) },
};
