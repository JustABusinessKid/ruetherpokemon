// Ibiza-Welt, Paket „hafen“: gemeinsame Kennungen und kleine Helfer. Übergabe: docs/ibiza/hafen.md. Kein DOM.
import { WT, gilt, wirke } from '../kern.js';

export const H = n => `hafen-${n}`;
export const B = n => `ibiza-welt/hafen/${n}`;
export const ALBUM = H('album'), FEST = H('fest'), KREUZ = H('kreuzfahrt'), FAEHRE = H('faehre'), HORN = H('horn');
export const SCHWIMMEN = H('schwimmen'), FANG = H('fang'), KISTE = H('lieferkiste');
export const YACHT = 'stadt-yacht', STEG = 'stadt.yachtsteg-2';
export const klebe = id => ({ [ALBUM]: H(`a-${id}`) });                      // Eintrag der Sammlung „Hafen“
export const WEG = { von: '05:30', weg: true };
export const wt = k => WT[k.l.wt];
export const jeTag = (liste, k, versatz = 0) => liste[(((k.l.tag + versatz) % liste.length) + liste.length) % liste.length];

// Wer an Bord sein darf: Einladung von heute (einmal-Merker), Lieferung in der Hand, Dienstkleidung, oder für eine Weile geduldet
export const EINGELADEN = { nicht: { einmal: H('einladung') } };
export const PERSONAL = { eins: [{ traegt: { tag: 'kittel' } }, { traegt: { tag: 'rolle-koch' } }, { hat: KISTE }] };
export const GEDULDET = { zustand: H('geduldet') };
export const DARF = { eins: [EINGELADEN, PERSONAL, GEDULDET] };
export const verbannt = k => (k.s.flags[H('hausverbot')] || -1) >= k.l.tag;
export const weiss = (k, was) => !!k.s.flags[H(`w-${was}`)];                // Wissen von der Rundfahrt, vom Fernglas, vom Zusehen am Kai
export const lerne = was => ({ flag: H(`w-${was}`) });
export const darf = k => gilt(DARF, k);
// Teurer, solange das Kreuzfahrtschiff da ist (Preise in der Stadt steigen; andere Pakete fragen dasselbe Ereignis)
export const VOLL = { ereignis: KREUZ }, RUHIG = { nicht: VOLL };
export const preisOption = (o, normal, teuer) => [{ ...o, wenn: [RUHIG, ...[o.wenn || []].flat()], kostet: { sats: normal } }, { ...o, text: typeof o.text === 'string' ? `${o.text} (Kreuzfahrtpreis)` : o.text, wenn: [VOLL, ...[o.wenn || []].flat()], kostet: { sats: teuer } }];

// Von Bord geworfen: Akte, Hausverbot bis übermorgen, zurück auf den Steg; dort geht es ins Wasser (on.ort in wasser.js sieht den Merker)
export const rauswurf = (k, was = 'Ungebeten an Bord der Gran Dividendo') => wirke([
  { wirkung: { tat: { was, schwere: 12, zeuge: true }, flag: { [H('hausverbot')]: k.l.tag + 1, [H('platsch')]: 1 }, ende: H('geduldet'), zaehle: H('geworfen'), sammle: klebe('baden'), ruf: { hafen: -3 } } },
  { wenn: { hat: KISTE }, wirkung: { nimm: KISTE } },
  { wirkung: { tagebuch: 'Von der Gran Dividendo geflogen. Im Wortsinn. Das Hafenbecken ist wärmer als gedacht.', versetze: { karte: 'stadt', at: [303, 334], fest: true } } }], k);
