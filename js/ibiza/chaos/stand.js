// Ibiza-Welt, Paket „chaos“: der eigene Teil im Spielstand (k.s.pakete.chaos), die Bremse und kleine Helfer für alle Teile. Ohne DOM.
import { REG, TAG1, wirke, hhmm } from '../kern.js';
import { ereignisZeiten } from '../uhr.js';

const plain = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const zahl = (v, a, b, d = a) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d);
const wort = (v, n = 48) => (typeof v === 'string' ? v.slice(0, n) : '');
const liste = (v, fn, n) => (Array.isArray(v) ? v : []).map(fn).filter(x => x != null).slice(0, n);
const nummern = (v, n = 24) => liste(v, x => (Number.isInteger(x) && x >= 0 && x < 99 ? x : null), n);
const taten = v => liste(v, x => (wort(plain(x).id) ? { id: wort(x.id), gesehen: x.gesehen === true } : null), 12);
const rekord = v => ({ wert: zahl(plain(v).wert, 0, 999), wer: wort(plain(v).wer, 24) });
const tagwerk = r => ({ serie: taten(r.serie), rolle: wort(r.rolle, 16), ergebnis: wort(r.ergebnis, 16), forderung: wort(r.forderung, 16), sprecher: wort(r.sprecher, 24), verkauft: zahl(r.verkauft, 0, 999), held: r.held === true });

// serie: was ihr heute ausgelöst habt · gross: Großereignisse heute · bier 0..200, wut 0..100: die Kette (kette.js) · warm: ab dann kocht die Küche wieder · bau: Handgriffe an der Barrikade
// flug, fahrt, boot: was gerade läuft (sturm.js, flut.js) · gut: das Strandgut (strandgut.js) · hut: nur aus alten Ständen (index.js) · gestern: Tagwerk von gestern (folgen.js)
export function clean(raw) {
  const r = plain(raw), f = plain(r.fahrt), b = plain(r.boot), g = plain(r.gut), hut = liste(r.hut, x => (wort(plain(x).ding) ? { ding: wort(x.ding) } : null), 6);
  return { ...tagwerk(r), tag: Math.floor(zahl(r.tag, -1, 1e7)), gross: zahl(r.gross, 0, 9), bier: zahl(r.bier, 0, 200, 100), wut: zahl(r.wut, 0, 100), warm: zahl(r.warm, 0, TAG1), ration: r.ration === true, aufstand: wort(r.aufstand, 8), bau: zahl(r.bau, -9, 9, 0), gestern: tagwerk(plain(r.gestern)),
    flug: zahl(r.flug, 0, 9), fahrt: { bahn: zahl(f.bahn, 0, 9), trick: wort(f.trick, 16), ende: wort(f.ende, 16), ruf: f.ruf === true }, boot: { rumpf: wort(b.rumpf, 16), antrieb: wort(b.antrieb, 16), bis: zahl(b.bis, 0, TAG1) },
    gut: { tag: Math.floor(zahl(g.tag, -1, 1e7)), art: wort(g.art, 8), ab: zahl(g.ab, 0, TAG1), weg: nummern(g.weg), meins: nummern(g.meins) }, ...(hut.length && { hut }),
    wx: wort(r.wx, 12), rekord: { schirm: rekord(plain(r.rekord).schirm), tablett: rekord(plain(r.rekord).tablett) } };
}
export const teil = k => k?.s?.pakete?.chaos || clean(null); // fremder Kontext ohne Stand: Vorgabe, Schreiben verpufft

export const an = (k, id) => k.l.ereignisse.includes(id);
export const lauf = (k, id) => { const E = REG.ereignisse.get(id); return E && ereignisZeiten(E, k.l.tag).find(z => k.l.min >= z.von && k.l.min < z.bis); }; // { von, bis } des laufenden Ereignisses
export const seit = (k, id) => { const z = an(k, id) && lauf(k, id); return z ? k.l.min - z.von : -1; };
export const sag = (k, text) => k.meld.push({ art: 'text', text });
export const heute = (k, key) => k.s.einmal[key] === k.l.tag;
export const starte = (k, id, min) => wirke({ loese: { [id]: Math.max(1, Math.min(min, TAG1 - k.l.min)) } }, k);
export const stoppe = (k, ...ids) => wirke({ loeseAus: ids.filter(id => an(k, id)) }, k);
export const uhr = min => hhmm(Math.round(min / 5) * 5);
export const wer = k => { const id = k.team?.[0]; return id && id !== '*' ? id[0].toUpperCase() + id.slice(1) : 'Ihr'; };

// ---------- Bremse: ein Unglück nach dem anderen, höchstens drei am Tag ----------
// Gäste ohne die Engländer und ohne die, die gerade an- oder abreisen (anhang)
export const GAESTE = ['rentner', 'familie-gast', 'paar', 'leser', 'selfie', 'sportlich', 'kongress', 'strandgast'];
export const GROSS = ['weltlauf-stromausfall', 'weltlauf-feueralarm', 'chaos-wasser-weg', 'chaos-rohrbruch', 'chaos-hitze', 'chaos-aufstand', 'chaos-sturm', 'weltlauf-sandsturm', 'nachts-party', 'markt-razzia'];
const HOECHST = 3;
export const bremse = k => { // → Grund, warum gerade kein Großereignis geht, sonst ''
  const g = GROSS.find(id => an(k, id)), z = g && lauf(k, g);
  if (g) return `Es läuft schon etwas: ${REG.ereignisse.get(g)?.name || 'genug'}, noch bis etwa ${uhr(z?.bis ?? k.l.min + 30)}. Ein Unglück nach dem anderen.`;
  if (teil(k).gross >= HOECHST) return 'Für heute reicht es. Die Haustechnik hat überall Zettel hingeklebt: „WIR SEHEN DICH“. Morgen früh sind sie abgefallen.';
  return k.l.wetter.flut ? 'Das Hotel steht schon unter Wasser. Mehr geht heute nicht.' : '';
};
