// Ibiza-Welt, Paket „markt“, Punkt 1: Micha kauft Diebesgut. Der Preis folgt der Nachfrage je Warengruppe (aus dem Tag gewürfelt, also für alle gleich), den
// Ereignissen, der Menge, die man schon verkauft hat, und der Stammkunden-Stufe. Verkauft wird bei Onkel Micha oder jederzeit über seine Kiste.
import { REG, rnd, hashStr, hat, nimm, gib, wirke } from '../kern.js';
import { P, sag, buche, KASSENBUCH, stufe, STUFEN, VORTEIL, michaDabei, woIst, ortName, KISTE } from './stand.js';
import { VON } from './beute.js';

export const GRUPPEN = { metall: 'Metall', textil: 'Stoff', tisch: 'Tischkram', deko: 'Deko', essen: 'Essbares', spiel: 'Spielzeug', technik: 'Technik' };
const G = Object.keys(GRUPPEN), NAME = { ...GRUPPEN, kram: 'Kram', gold: 'Bändchen' };
// Was andere Pakete an Klaubarem haben, ohne es als Diebesgut zu kennzeichnen: [Warengruppe, Grundpreis]. Fundsachen bringen beim Besitzer das Dreifache
const FREMD = {
  handtuch: ['textil', 12], 'zimmer-seife': ['kram', 4], 'zimmer-tier': ['textil', 10], 'zimmer-fremdhemd': ['textil', 45], 'missionen-kugelschreiber': ['kram', 5], 'missionen-blumentuch': ['textil', 60], 'missionen-wallet': ['technik', 40],
  'strand-scheibe': ['technik', 15], 'familie-raubkopie': ['technik', 15], 'strand-namensschild': ['kram', 20], 'strand-kuchen': ['essen', 8], 'strand-uhr': ['technik', 90],
  'liegen-broetchen': ['essen', 3], 'liegen-butter': ['essen', 3], 'liegen-aufschnitt': ['essen', 5], 'liegen-obst': ['essen', 4], 'liegen-kuchen': ['essen', 40], 'liegen-thermoskanne': ['tisch', 35],
  'gastro-goldgabel': ['tisch', 90], 'gastro-bastelband': ['gold', 25], 'familie-lesebrille': ['kram', 20], 'familie-klammer': ['kram', 10], 'weltlauf-torte': ['essen', 10], 'weltlauf-dublone': ['metall', 30], 'weltlauf-autogramm': ['kram', 25],
  'entdecken-f-handy': ['technik', 300], 'entdecken-f-kreditkarte': ['kram', 250], 'entdecken-f-generalschluessel': ['metall', 300], 'entdecken-f-funkgeraet': ['technik', 230], 'entdecken-f-ehering': ['metall', 250], 'entdecken-f-kopfhoerer': ['technik', 120],
  'entdecken-f-korkenzieher': ['tisch', 90], 'entdecken-f-kescher': ['spiel', 80], 'entdecken-f-pfeife': ['spiel', 60], 'entdecken-f-ladekabel': ['technik', 60], 'entdecken-f-klangschale': ['metall', 90], 'entdecken-f-portemonnaie': ['kram', 200],
};
const VORGABE = 15; // Diebesgut ohne eigenen Preis
export function ware(id) {
  if (FREMD[id]) return FREMD[id];
  const D = REG.dinge.get(id);
  return D?.tags?.includes('diebesgut') ? [D.tags.find(t => t.startsWith('markt-g-'))?.slice(8) || 'kram', D.hehler ?? VORGABE] : null;
}
export const waren = k => Object.keys(k.s.tasche).filter(id => hat(k.s, id) && ware(id));
export const heissWare = k => waren(k).filter(id => REG.dinge.get(id).tags?.includes('diebesgut')); // nur das nimmt einem die Razzia

// ---------- Nachfrage ----------
export const gesucht = tag => G[Math.floor(rnd(tag, 7771) * G.length)];
export const nachfrage = (tag, g) => (g === gesucht(tag) ? 1.8 : 0.65 + 0.6 * rnd(tag, hashStr(`markt-${g}`)));
// Was gerade los ist (oder gestern war: dann halb so stark), verschiebt den Preis: [Ereignis oder Wetter, Gruppe, Faktor, Aushang]
const ANLASS = [
  ['weltlauf-stromausfall', 'technik', 1.6, 'Stromausfall: Alles mit Knöpfen ist gefragt'], ['weltlauf-hochzeit', 'deko', 1.6, 'Hochzeit: Jemand braucht Deko, sofort'], ['weltlauf-jga', 'spiel', 1.5, 'Junggesellen im Haus: Spielzeug geht weg'],
  ['weltlauf-reisebus', 'tisch', 1.5, 'Reisebus: neunzig neue Souvenirjäger'], ['weltlauf-feueralarm', 'metall', 1.3, 'Feueralarm: Metall brennt nicht'], ['chaos-kueche-zu', 'essen', 1.8, 'Küche zu: Alle haben Hunger'],
  ['regen', 'textil', 1.5, 'Regen: Alle sind nass und wollen Stoff'], ['nachflut', 'textil', 1.5, 'Nach der Flut: Trockenes ist Gold'],
];
const anlaesse = (k, g = null) => ANLASS.map(([e, gr, f, text]) => ({ gr, text, f: k.l.ereignisse.includes(e) || k.l.wetter?.[e] ? f : k.l.gestern?.includes(e) ? 1 + (f - 1) / 2 : 1 })).filter(a => a.f > 1 && (!g || a.gr === g));
// Preis eines Stücks. kiste: Der Umweg kostet, bis man Stammkunde ist oder Micha selbst dabeisteht
export function preis(k, id, kiste = false) {
  const p = P(k), W = ware(id);
  if (!W) return 0;
  const [g, basis] = W, s = stufe(k);
  let f = nachfrage(k.l.tag, g) * anlaesse(k, g).reduce((a, x) => a * x.f, 1) * 0.75 ** (p.satt[id] || 0) * 0.88 ** (p.satt[g] || 0) * (p.feil[id] || 1);
  if (s >= 3) f *= 1.1;
  if (kiste && s < 2 && !michaDabei(k)) f *= 0.75;
  if (id === 'markt-goldband') f *= (0.4 + p.gold.q / 100) * 0.94 ** p.gold.um;
  return Math.max(1, Math.round(basis * f));
}
// Jedes weitere Stück ist billiger: rechnet mit einer Kopie der Sättigung
function mehrereWert(k, id, n, kiste) {
  const p = P(k), [g] = ware(id), vorher = p.satt; let s = 0;
  p.satt = { ...vorher };
  for (let i = 0; i < n; i++) { s += preis(k, id, kiste); p.satt[id] = (p.satt[id] || 0) + 1; p.satt[g] = (p.satt[g] || 0) + 1; }
  p.satt = vorher;
  return s;
}
export function verkaufe(k, id, n = 1, kiste = false) {
  const p = P(k), vorher = stufe(k); n = Math.min(n, hat(k.s, id));
  if (!n || !ware(id)) return 0;
  const [g] = ware(id), s = mehrereWert(k, id, n, kiste);
  nimm(k.s, id, n);
  p.satt[id] = (p.satt[id] || 0) + n; p.satt[g] = (p.satt[g] || 0) + n;
  if (id === 'markt-goldband') umlauf(k, n);
  buche(k, `${n > 1 ? `${n} × ` : ''}${REG.dinge.get(id).name} verkauft`, s);
  wirke([{ wirkung: { zaehle: 'markt-verkauft' } }, KASSENBUCH], k);
  if (stufe(k) > vorher) { sag(k, `Bei Micha bist du jetzt: ${STUFEN[stufe(k)][1]}. ${VORTEIL[stufe(k)]}.`); wirke({ laune: 5, tagebuch: `Michas ${STUFEN[stufe(k)][1]} geworden.`, ruf: { familie: 1 } }, k); }
  return s;
}
// Bändchen, die es nicht geben dürfte, sind ab jetzt im Haus unterwegs; schlechte fallen irgendwann ins Wasser
export function umlauf(k, n) { const g = P(k).gold; g.um = Math.min(99, g.um + n); if (g.q < 55) g.mies = Math.min(99, g.mies + n); }

// ---------- Aushang, Auskunft ----------
export const wozu = k => { const a = anlaesse(k); return `Heute gesucht: ${GRUPPEN[gesucht(k.l.tag)]}. ${a.length ? `${a[0].text}. ` : ''}`; };
const satt = k => G.filter(g => (P(k).satt[g] || 0) >= 3).map(g => GRUPPEN[g]);
export const wo = k => { if (michaDabei(k)) return 'Micha ist bei euch und zahlt an seiner Kiste.'; const o = woIst(k, 'familie-micha'); return o ? `Micha ist gerade hier: ${ortName(o)}.` : 'Micha schläft. Die Kiste nicht.'; };
const tipp = k => (stufe(k) >= 1 ? `Für Freunde: Morgen suche ich ${GRUPPEN[gesucht(k.l.tag + 1)]}.` : 'Was morgen gesucht wird, sagt Micha nur Leuten, die er kennt.');
const liste = k => `${wozu(k)}${satt(k).length ? `Voll ist das Lager mit: ${satt(k).join(', ')}. ` : ''}${tipp(k)}`;

// ---------- Christian hat eine Meinung ----------
const steigt = (k, g) => nachfrage(k.l.tag + 1, g) > nachfrage(k.l.tag, g), recht = (k, salz) => rnd(k.l.tag, hashStr(salz), 5) < 0.7; // er liegt zu 70 Prozent richtig. Das sagt er auch
const meinung = (k, id) => { const g = ware(id)[0]; if (!k.team.includes('christian') || !GRUPPEN[g]) return ''; const hoch = steigt(k, g) === recht(k, g); return hoch ? ` Christian: „Halten! ${GRUPPEN[g]} steht morgen besser. Plus 70 Prozent.“` : ` Christian: „Raus damit. Das ist das Allzeithoch für ${GRUPPEN[g]}.“`; };
const prognose = k => (recht(k, 'prognose') ? gesucht(k.l.tag + 1) : G[Math.floor(rnd(k.l.tag, 99) * G.length)]);
const heutiger = k => { const r = P(k).rat; return r.tag === k.l.tag ? r.g : r.tag > k.l.tag ? r.alt : ''; }; // was er gestern für heute gesagt hat
const christian = { figur: 'familie-christian', wahl: [{ text: 'Was steigt morgen auf dem Schwarzmarkt?', wenn: k => P(k).gesamt > 0 || waren(k).length > 0, weiter: 'markt-kurs' }], rede: [
  { id: 'markt-kurs', nur: true, sagt: k => { const alt = heutiger(k), war = !GRUPPEN[alt] ? '' : gesucht(k.l.tag) === alt ? `${GRUPPEN[alt]}! Was habe ich gesagt? Plus 70 Prozent. ` : `${GRUPPEN[alt]} war eine gesunde Korrektur. Ich habe nachgekauft. `; return `${war}Für morgen sehe ich ganz klar: ${GRUPPEN[prognose(k)]}. Nicht heute verkaufen. Ich liege zu 70 Prozent richtig. Immer.`; },
    wirkung: k => { const alt = heutiger(k); if (P(k).rat.tag > k.l.tag) return; if (alt === gesucht(k.l.tag)) wirke({ laune: 3 }, k); P(k).rat = { tag: k.l.tag + 1, g: prognose(k), alt }; }, wahl: [
      { text: 'Und wenn es fällt?', sagt: '„Dann wird es günstiger. Dann kaufst du mehr davon. Also: stiehlst.“' }, { text: 'Danke' }] }] };

// ---------- das Verkaufsgespräch (bei Micha und an der Kiste dasselbe, nur der Ton ist anders) ----------
const SPRUCH = { metall: 'Schwer. Metall klingt nach Geld.', textil: 'Weich. Mit Wappen. Das Wappen nähe ich um.', tisch: 'Hübsch. Das Salz ist noch warm.', deko: 'Wer stellt sich so was hin? Egal. Jemand.', essen: 'Das hält nicht ewig. Ich auch nicht.', spiel: 'Damit spielt keiner mehr. Umso besser.', technik: 'Technik! Läuft das über Funk?', kram: 'Kram. Kram mag ich.', gold: 'Pst. Die Hülle nicht offen tragen.' };
const PLATZ = 8;
export const ankauf = kiste => {
  const da = i => k => waren(k)[i], zahl = (k, id) => preis(k, id, kiste), hand = k => (hat(k.s, P(k).hand) ? P(k).hand : waren(k)[0]);
  const eigene = k => waren(k).filter(id => VON.has(id));
  return [
    { id: 'markt-ankauf', nur: true, sagt: k => (waren(k).length ? `${wozu(k)}${kiste ? 'Was legst du hinein?' : 'Zeig her. Aber unter dem Handtuch.'}` : 'Mehr hast du nicht dabei. Das Haus ist aber noch voll.'), wahl: [
      ...Array.from({ length: PLATZ }, (_, i) => ({ text: k => { const id = da(i)(k), n = hat(k.s, id); return `${REG.dinge.get(id).name}${n > 1 ? ` (${n})` : ''}: ${zahl(k, id)} Sats`; }, wenn: k => !!da(i)(k), wirkung: k => { P(k).hand = da(i)(k); }, weiter: 'markt-preis' })),
      { text: 'Die ganze Hotelbeute auf einmal', wenn: k => eigene(k).length > 1, sagt: k => `${kiste ? 'Der Deckel geht kaum zu.' : 'Micha pfeift. Leise.'} Alles steht einzeln im Kassenbuch.`, wirkung: k => { const vorher = P(k).heute; for (const id of eigene(k)) verkaufe(k, id, 99, kiste); sag(k, `Zusammen ${P(k).heute - vorher} Sats.`); } },
      { text: 'Danke' }] },
    { id: 'markt-preis', nur: true, sagt: k => { const id = hand(k); return id ? `${SPRUCH[ware(id)[0]]} ${REG.dinge.get(id).name}: ${zahl(k, id)} Sats.${(P(k).satt[id] || 0) >= 1 ? ' Davon habe ich schon. Das drückt den Preis.' : ''}${meinung(k, id)}` : 'Leere Hände. Das kaufe ich nicht.'; }, wahl: [
      { text: k => `Abgemacht: ${zahl(k, hand(k))} Sats`, wenn: k => !!hand(k), sagt: k => `${P(k).buch.at(-1).sats} Sats. ${kiste ? 'Im Deckel macht es Pling.' : '„Wir haben uns nie gesehen. Bis morgen.“'}`, wirkung: k => { verkaufe(k, hand(k), 1, kiste); }, weiter: 'markt-ankauf' },
      { text: k => `Alle ${hat(k.s, hand(k))} für ${mehrereWert(k, hand(k), hat(k.s, hand(k)), kiste)} Sats`, wenn: k => !!hand(k) && hat(k.s, hand(k)) > 1, sagt: k => `${P(k).buch.at(-1).sats} Sats für alles. Jedes Stück war etwas billiger als das davor.`, wirkung: k => { verkaufe(k, hand(k), 99, kiste); }, weiter: 'markt-ankauf' },
      { text: 'Handeln', wenn: k => !!hand(k) && !P(k).feil[hand(k)] && (!kiste || michaDabei(k)), chance: { kunst: 'handeln', basis: 0.5 }, gut: { sagt: '„Na gut. Aber nur, weil du leise redest.“', wirkung: k => { P(k).feil[hand(k)] = 1.25; }, weiter: 'markt-preis' }, schlecht: { sagt: '„Jetzt ist es weniger. So geht handeln.“', wirkung: k => { P(k).feil[hand(k)] = 0.9; }, weiter: 'markt-preis' } },
      { text: 'Doch etwas anderes', weiter: 'markt-ankauf' }, { text: 'Lieber nicht' }] },
  ];
};
const micha = { figur: 'familie-micha', nah: [{ wenn: k => heissWare(k).length > 0, r: 3, sagt: 'Pst. Was hast du da? Zeig mal. Nicht so!' }], wahl: [
  { text: 'Ich hätte da etwas', vorn: true, wenn: k => waren(k).length > 0, weiter: 'markt-ankauf' }, { text: 'Was suchst du heute?', weiter: 'markt-gesucht' }],
  rede: [...ankauf(false), { id: 'markt-gesucht', nur: true, sagt: k => `${liste(k)} Du bist hier: ${STUFEN[stufe(k)][1]}.`, wahl: [
    { text: 'Und wenn du nicht da bist?', sagt: 'Kiste in der Hecke, südlich vom Pool Palace, hinter der Bar. Die zahlt sofort. Etwas weniger, sie hat ja Unkosten.', wirkung: { flag: { 'ziel-ort': KISTE }, kennt: KISTE } }, { text: 'Danke' }] }] };

// ---------- die Kiste: Verkauf rund um die Uhr und Versteck vor der Razzia ----------
const stueck = o => Object.values(o).reduce((a, b) => a + b, 0);
const verstecke = k => { const p = P(k); let n = 0; for (const id of heissWare(k)) { const m = hat(k.s, id); nimm(k.s, id, m); p.kiste[id] = (p.kiste[id] || 0) + m; n += m; } return n; };
const hole = k => { const p = P(k); let rest = 0; for (const [id, n] of Object.entries(p.kiste)) { const d = REG.dinge.has(id) ? gib(k.s, id, n) : n; if (n > d) { p.kiste[id] = n - d; rest += n - d; } else delete p.kiste[id]; } if (rest) sag(k, `Mehr passt nicht in die Taschen. ${rest} Stück bleiben in der Kiste.`); };
const kisteAt = [49, 124];
const punkte = [
  { id: 'markt-kiste', at: kisteAt, name: 'Michas Kiste', bild: 'ibiza-welt/markt/kiste', rede: [...ankauf(true),
    { id: 'markt-kiste-auf', sagt: k => `${michaDabei(k) ? 'Micha steht vor seiner eigenen Kiste und nickt ihr zu. Er zahlt wie immer. ' : `Im Deckel klebt ein altes Handy, das zahlt sofort. ${stufe(k) >= 2 ? 'Für Stammkunden der volle Preis.' : 'Drei Viertel vom Preis, den Micha selbst gibt.'} `}${wo(k)} ${stueck(P(k).kiste) ? `Darin versteckt: ${stueck(P(k).kiste)} Stück von dir.` : ''}`, wahl: [
      { text: 'Etwas verkaufen', wenn: k => waren(k).length > 0, zeige: 'immer', sperre: 'Du hast nichts, was Micha kaufen würde. Im Hotel steht genug herum.', weiter: 'markt-ankauf' },
      { text: 'Heiße Ware verstecken', wenn: k => heissWare(k).length > 0, sagt: 'Deckel zu, Zweige drüber. Bei einer Kontrolle sind die Taschen leer.', wirkung: k => { verstecke(k); wirke({ zaehle: 'markt-versteckt' }, k); } },
      { text: 'Ware herausholen', wenn: k => stueck(P(k).kiste) > 0, sagt: 'Alles noch da. Ein Gecko auch.', wirkung: hole },
      { text: 'Was wird heute gesucht?', sagt: liste }, { text: 'Zumachen' }] }] },
  { id: 'markt-aushang', at: [51, 122], name: 'Zettel am Brett', bild: 'ibiza-welt/markt/aushang', ohneMerk: true, rede: [{ sagt: k => `„${wozu(k)}Zahle bar. Keine Fragen. M.“ ${wo(k)} Darunter hat jemand geschrieben: ${P(k).dave.st === 'weg' ? '„Dave’s Beds: closed.“' : '„Dave’s Beds, only 25!“'}`, wahl: [
    { text: 'Den Weg zur Kiste zeigen', wirkung: { flag: { 'ziel-ort': KISTE } }, sagt: 'Zwei Schritte weiter, in der Hecke.' }, { text: 'Danke' }] }] },
];
export default { punkte, anhang: [micha, christian] };
export const gruppenName = g => NAME[g] || g;
