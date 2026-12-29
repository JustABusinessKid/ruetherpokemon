// Park-Welt, Paket „kueche“: der Eigentümerzettel. Im Park zahlt keiner von euch am Tisch: Was auf einer Karte mit zettel und Europreis steht, wird
// angeschrieben, gleich aus welchem Paket die Karte kommt. Abends bringt Frau Quittek aus der Buchhaltung den Zettel, und Christian hat dazu etwas zu sagen.
// Stand: s.pakete.kueche = { tag, posten: [{ n, w, e, z, t, m }], tage: [{ tag, summe, zahl, satz }], best, tisch (vor.js) } (n Name, w wo, e Euro je Stück, z Stück, t wer, m Minute; satz = was Christian dazu sagt).
import { hhmm, ziele, rufname, wirke, schreibe, traegt, als, rnd } from '../../ibiza/kern.js';

const txt = (v, n = 60) => String(v ?? '').slice(0, n), zahl = (v, a, b) => (Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : a), plain = x => x && typeof x === 'object' && !Array.isArray(x);
export function cleanZettel(raw) {
  const r = plain(raw) ? raw : {}, liste = v => (Array.isArray(v) ? v : []).filter(plain);
  return { tag: Math.round(zahl(r.tag, -1, 1e6)), posten: liste(r.posten).slice(-80).map(p => ({ n: txt(p.n), w: txt(p.w), e: zahl(p.e, 0, 9999), z: Math.round(zahl(p.z, 1, 99)), t: (Array.isArray(p.t) ? p.t : []).slice(0, 8).map(x => txt(x, 12)), m: Math.round(zahl(p.m, 0, 1800)) })),
    rest: zahl(r.rest, 0, 1e6), tage: liste(r.tage).slice(-14).map(t => ({ tag: Math.round(zahl(t.tag, 0, 1e6)), summe: zahl(t.summe, 0, 1e6), zahl: Math.round(zahl(t.zahl, 0, 9999)), satz: txt(t.satz, 240) })),
    best: liste(r.best).slice(0, 6).map(b => ({ l: txt(b.l), was: (Array.isArray(b.was) ? b.was : []).filter(q => Array.isArray(q) && typeof q[0] === 'string' && q[1] > 0).slice(0, 12).map(q => [txt(q[0]), Math.min(9, Math.floor(zahl(q[1], 1, 9)))]), um: Math.round(zahl(b.um, 0, 1800)), da: b.da === true, tag: Math.round(zahl(b.tag, 0, 1e6)) })).filter(b => b.l && b.was.length),
    tisch: plain(r.tisch) && r.tisch.l ? { l: txt(r.tisch.l), tag: Math.round(zahl(r.tisch.tag, 0, 1e6)), um: Math.round(zahl(r.tisch.um, 0, 1800)), ab: Math.round(zahl(r.tisch.ab, 0, 1800)), n: Math.round(zahl(r.tisch.n, 1, 6)), ruf: r.tisch.ruf === true, da: r.tisch.da === true, weg: r.tisch.weg === true } : null };
}
export const stand = k => (k.s.pakete.kueche ||= cleanZettel());
/** Der Zettel von heute (ein neuer Tag legt den alten ab) */
export function heute(k) {
  const Z = stand(k); if (!Array.isArray(Z.posten)) Object.assign(Z, cleanZettel(Z));
  if (Z.tag !== k.l.tag) { if (Z.posten.length) Z.tage = [...Z.tage, { tag: Z.tag, summe: summeVon(Z), zahl: stueck(Z), satz: kommentar(k, Z) }].slice(-14); Z.tag = k.l.tag; Z.posten = []; Z.rest = 0; }
  return Z;
}
const summeVon = Z => Math.round(((Z.rest || 0) + Z.posten.reduce((n, p) => n + p.e * p.z, 0)) * 100) / 100, stueck = Z => Z.posten.reduce((n, p) => n + p.z, 0);
export const summe = k => summeVon(heute(k));
/** Anschreiben: name, wo, euro je Stück, zahl der Stücke, wer. Gleiches am selben Ort wird eine Zeile */
export function schreibeAn(k, { name, wo = '', euro, zahl: z = 1, wer = ziele(k) }) {
  const Z = heute(k), da = Z.posten.find(p => p.n === name && p.w === wo && p.e === euro);
  if (da) { da.z += z; da.t = [...new Set([...da.t, ...wer])]; da.m = Math.floor(k.l.min); } else Z.posten.push({ n: name, w: wo, e: euro, z, t: [...wer], m: Math.floor(k.l.min) });
  while (Z.posten.length > 80) { const p = Z.posten.shift(); Z.rest += p.e * p.z; } // die ältesten Zeilen gehen in „Übertrag“ auf
  k.s.flags['kueche-zettel-summe'] = summeVon(Z); k.s.flags['kueche-zettel-tag'] = k.l.tag; // Merker für die anderen Pakete (Tagesbericht des Eigentümers): Euro und Urlaubstag, immer auf dem neuesten Stand
  if (!k.s.tasche['kueche-zettel']) wirke({ gib: 'kueche-zettel' }, k);
}
export const on = { serviert: (k, { K, p }) => { if (K.zettel && p.euro > 0) schreibeAn(k, { name: p.name, wo: K.wo || K.name, euro: p.euro, zahl: K.stueck ? 1 : ziele(k).length }); },
  minute: k => { const d = k.l.min; if (d < ABEND[0] || d >= ABEND[1] || !abendDa(k)) return; wirke({ besuch: { figur: 'kueche-quittek', ruft: 'Der Zettel, bitte.', rede: ABENDREDE, frei: true } }, k); } };

// ---------- Vorlesen ----------
export const euro = n => `${n.toLocaleString('de-DE', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })} €`;
export const zeilen = k => heute(k).posten.map(p => `${hhmm(p.m)} ${p.z > 1 ? `${p.z} × ` : ''}${p.n} (${p.w}), ${euro(p.e * p.z)}`);
export function kurz(k) { const Z = heute(k); return Z.posten.length ? `${stueck(Z)} Posten, zusammen ${euro(summeVon(Z))}` : 'noch leer'; }
const teuerster = Z => Z.posten.reduce((a, b) => (!a || b.e > a.e ? b : a), null), jeKopf = Z => Object.entries(Z.posten.reduce((o, p) => { for (const t of p.t) o[t] = (o[t] || 0) + p.e * p.z / p.t.length; return o; }, {})).sort((a, b) => b[1] - a[1]);
export const LESEN = [
  { wenn: k => !heute(k).posten.length, sagt: k => `Eigentümerzettel, ${hhmm(k.l.min)} Uhr: noch leer. Was ihr in Restaurants, Bars und Läden bestellt, steht hier. Bezahlt wird nie am Tisch.` },
  { sagt: k => `Eigentümerzettel, heute ${kurz(k)}. Zuletzt: ${zeilen(k).slice(-4).reverse().join('. ')}.`, wahl: [{ text: 'Alles lesen', wenn: k => heute(k).posten.length > 4, sagt: k => `${heute(k).rest ? `Übertrag ${euro(heute(k).rest)}. ` : ''}${zeilen(k).join('. ')}.` }, { text: 'Wer hat das alles gegessen?', sagt: k => `${jeKopf(heute(k)).map(([w, e]) => `${rufname(w)} ${euro(e)}`).join(', ')}.` }, { text: 'Zusammenfalten' }] },
];

// ---------- Der Abend: Frau Quittek bringt den Zettel ----------
export const ABEND = [1300, 1430]; // 21:40 bis 23:50
const abendDa = k => k.s.einmal['kueche-abend'] !== k.l.tag && heute(k).posten.length > 0;
const tagDavor = (k, Z) => stand(k).tage.find(t => t.tag === Z.tag - 1);
/** Was Christian zur Summe sagt. Erst das Auffällige, dann die Höhe */
export function kommentar(k, Z = heute(k)) {
  const S = summeVon(Z), T = teuerster(Z), g = tagDavor(k, Z), [viel] = jeKopf(Z), P = jeKopf(Z).length;
  const zu = [
    [T.e >= 28, `${T.n} für ${euro(T.e)}. Wer nimmt so einen Preis? Ach so. Ich.`],
    [viel && viel[0] !== 'christian' && P > 1 && viel[1] > S * 0.5, `Die Hälfte davon ist ${rufname(viel?.[0] || '')}. Das ist kein Hunger, das ist ein Geschäftsmodell.`],
    [g && S > g.summe * 1.5, `Gestern ${euro(g?.summe || 0)}, heute ${euro(S)}. Das nenne ich einen Kurs. Falsche Richtung, aber ein Kurs.`],
    [g && S < g.summe * 0.6, `Weniger als gestern. Entweder wir sparen, oder einer ist krank.`],
  ].filter(x => x[0]).map(x => x[1]);
  const hoch = S < 40 ? ['Das war’s? Davon wird im Tempelsaal nicht mal der Stuhl vorgewärmt.', 'So wenig. Hildegard hat heimlich Brote geschmiert, ich weiß es.'] : S < 130 ? ['Geht. Ich zahle an mich selbst, das ist fast umsonst.', 'Gutes Geld, bleibt im Haus. Aus der linken Tasche in die rechte.'] : S < 320 ? ['Plus 70 Prozent, und wir hätten an uns verdient.', 'Ich bin mein bester Gast. Sagt das keinem.'] : ['Dafür habe ich früher eine Woche lang gehandelt. Mit Minus.', 'Ab morgen esse ich in der Kantine. Morgen. Nicht heute.'];
  return [zu[0], hoch[Math.floor(rnd(Z.tag, S) * hoch.length)]].filter(Boolean).join(' ');
}
const mitChristian = k => k.team.includes('christian');
const insBuch = (k, text) => { for (const t of text.split(/ (?=Christian: „)/)) for (const s of t.match(/\S.{0,159}(?=\s|$)/g)) schreibe(k.s, k.l, s); }; // eine Tagebuchzeile fasst 160 Zeichen: Christian bekommt seine eigene
function abschluss(k, wie) { insBuch(k, `Eigentümerzettel ${wie}: ${kurz(k)}.${mitChristian(k) ? ` Christian: „${kommentar(k)}“` : ''}`); }
/** Morgens: War gestern Abend keine Gelegenheit (früh im Bett, unterwegs), lag der Zettel unter der Tür. Christians Satz fällt nie aus */
export function nachgereicht(k) {
  const alt = stand(k).tag; heute(k); const t = stand(k).tage.at(-1); if (t?.tag !== alt || alt >= k.l.tag || k.s.einmal['kueche-abend'] === alt) return;
  const text = `Unter der Tür lag der Eigentümerzettel von ${k.l.tag - alt === 1 ? 'gestern' : 'neulich'}: ${t.zahl} Posten, zusammen ${euro(t.summe)}.${mitChristian(k) ? ` Christian: „${t.satz}“` : ' Christian liest ihn später.'}`;
  insBuch(k, text); k.meld.push({ art: 'text', text });
}
/** Der Zettel auf dem Tagesbericht: Herr Klemm (Paket eigentuemer) bekommt eine Zeile mehr, solange heute oder gestern etwas angeschrieben wurde */
const zuletzt = k => { const Z = heute(k); return Z.posten.length ? { satz: kommentar(k, Z), was: kurz(k) } : (t => (t && t.tag === k.l.tag - 1 ? { satz: t.satz, was: `${t.zahl} Posten, zusammen ${euro(t.summe)}` } : null))(Z.tage.at(-1)); };
/** Dieselbe Zahl auf der Seite „Tagesbericht“ im Leitstand: ab 23 Uhr der Zettel von heute, davor der von gestern */
export function tageszettel(k) { const Z = heute(k), t = Z.tage.at(-1); return k.l.min >= 1380 && Z.posten.length ? `Eigentümerzettel: ${kurz(k)}` : t?.tag === k.l.tag - 1 ? `Eigentümerzettel: ${t.zahl} Posten, zusammen ${euro(t.summe)}` : ''; }
export const BERICHT = { figur: 'eigentuemer-klemm', wahl: [{ text: 'Und unser eigener Zettel?', wenn: k => !!k.s.flags['eigentuemer-da'] && !!zuletzt(k), sagt: k => { const z = zuletzt(k); return `Liegt auf dem Tagesbericht, obenauf: ${z.was}. ${mitChristian(k) ? `Christian liest mit: „${z.satz}“` : 'Herr Rüther sollte sich dazu setzen.'}`; } }] };
const ABENDREDE = [
  { einmal: 'tag', wirkung: { einmal: 'kueche-abend', ton: 'click' }, sagt: k => `Quittek, Buchhaltung. Der Eigentümerzettel von heute: ${kurz(k)}. Größter Posten: ${teuerster(heute(k))?.n} (${teuerster(heute(k))?.w}). ${mitChristian(k) ? 'Herr Rüther, eine Unterschrift genügt.' : 'Herr Rüther ist nicht da? Dann lese ich ihn Ihnen vor.'}`, wahl: [
    { text: 'Christian unterschreibt', wenn: k => mitChristian(k), wirkung: k => { abschluss(k, 'unterschrieben'); wirke({ laune: 3, ruf: { kueche: 2 }, sprich: { wer: 'christian', sagt: kommentar(k) } }, k); }, sagt: k => `Christian liest, unterschreibt und sagt: „${kommentar(k)}“ Quittek stempelt.` },
    { text: 'Zeile für Zeile prüfen', wirkung: k => { abschluss(k, 'geprüft'); wirke({ laune: 1 }, k); }, sagt: k => `${zeilen(k).slice(-8).join('. ')}. Quittek nickt bei jeder Zeile. Sie hat sie alle zweimal gerechnet.` },
    { text: 'Plus 70 Prozent aufschlagen', wenn: k => mitChristian(k), chance: { basis: 0.35, kunst: 'handeln' }, wirkung: k => abschluss(k, 'verhandelt'), gut: { sagt: 'Quittek schreibt 70 Prozent dazu. Der Park nimmt es ein, ihr gebt es aus. In der Bilanz ist das Wachstum.', wirkung: { laune: 8, zaehle: 'kueche-plus70' } }, schlecht: { sagt: '„Sie wollen sich selbst mehr berechnen, damit Sie mehr einnehmen.“ Pause. „Nein.“ Quittek hat eine Ausbildung.', wirkung: { laune: -1 } } },
    { text: 'Danke, morgen', wirkung: k => abschluss(k, 'abgelegt'), sagt: 'Sie legt ihn auf den Stapel. Der Stapel hat einen Namen, er heißt Februar.' }] },
];
export const QUITTEK = { id: 'kueche-quittek', name: 'Frau Quittek', look: { hemd: '#5B6B7A', hose: '#28282F', haar: '#8A8178', brille: true, kurz: false, hut: null }, tags: ['personal'], zeigName: true, versatz: 0,
  tag: [{ von: '05:30', weg: true }, { von: '08:00', ort: 'park-zentrale.buchhaltung', platz: 'regal', was: 'akten', tut: 'rechnet nach', als: { hand: 'klemmbrett' } }, { von: '21:30', weg: true }],
  nah: [{ r: 3, sagt: k => `Ihr Zettel steht bei ${kurz(k)}.` }],
  rede: [{ sagt: k => `Quittek, Buchhaltung. Ihr Zettel: ${kurz(k)}. Abends gegen Viertel vor zehn bringe ich ihn vorbei, wo immer Sie dann sitzen.`, wahl: [{ text: 'Vorlesen', sagt: k => (zeilen(k).join('. ') || 'Da steht noch nichts') + '.' }, { text: 'Die letzten Tage', wenn: k => stand(k).tage?.length > 0, sagt: k => `${stand(k).tage.slice(-5).map(t => `Vor ${k.l.tag - t.tag === 1 ? 'einem Tag' : `${k.l.tag - t.tag} Tagen`}: ${euro(t.summe)}, ${t.zahl} Posten`).join('. ')}. Christian kennt die Zahlen. Er sagt, er kennt sie nicht.` }, { text: 'Eine Abschrift, bitte', wenn: { nicht: { hat: 'kueche-zettel' } }, wirkung: { gib: 'kueche-zettel' }, sagt: 'Durchschlag, gelb. Er schreibt sich weiter, solange Sie bestellen.' }, { text: 'Wer zahlt das eigentlich?', sagt: 'Der Eigentümer zahlt an den Eigentümer. Steuerlich ist das ein Selbstgespräch.' }] }] };
export const DING = { 'kueche-zettel': { name: 'Eigentümerzettel', bild: 'park/kueche/zettel', stapel: 1, text: 'Alles, was ihr esst, trinkt und einkauft. Bezahlt wird nie am Tisch, abends sieht ihn Christian.', benutzen: { text: 'Lesen', wirkung: { tun: { rede: { id: 'kueche-zettel', name: 'Eigentümerzettel', bild: 'park/kueche/zettel', ohneMerk: true, rede: LESEN } } } } } };
/** Alle in der Gruppe tragen etwas Schickes (Kleidung mit Merkmal schick, gleich aus welchem Paket) */
export const schick = k => k.team.every(w => als(k.s, w, () => traegt(k.s, { tag: 'schick' })));
