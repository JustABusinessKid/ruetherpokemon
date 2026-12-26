// Ibiza-Welt, Paket „nachtleben“: was alle Teile brauchen. Kennungen, Öffnungszeiten, Preisstufen, kleine Helfer. Ohne DOM.
import { traegt, hat, wirke, rnd, hashStr, gilt, minuten } from '../kern.js';

export const N = n => `nachtleben-${n}`;
export const B = n => `ibiza-welt/nachtleben/${n}`;
export const ALBUM = N('nacht');                                       // Sammlung „Nachtleben“
export const stempel = id => ({ sammle: { [ALBUM]: N(`s-${id}`) } });   // Wirkung: Eintrag ins Album
export const STADT = ['stadt', 'stadt-club'];
export const IN_STADT = { raum: STADT };
export const CLUB = 'stadt-club', TUER = 'stadt.bar-04', GASSE = 'stadt.sa-penya';
export const CLUB_AUF = ['22:00', '04:00'];
// Die Nacht hat drei Preise: bis zehn die kleinen, bis Mitternacht die normalen, danach die für Leute, die nicht mehr rechnen
export const STUFEN = [[['05:30', '22:00'], 1, ''], [['22:00', '00:00'], 1.3, '-b'], [['00:00', '05:00'], 1.6, '-c']];
export const stufe = k => (k.l.min >= 1440 ? 2 : k.l.min >= 1320 ? 1 : 0);
export const preisJetzt = (basis, k) => rund(basis * STUFEN[stufe(k)][1]);
export const rund = n => Math.round(n / 10) * 10;
// Ein Getränk in drei Preisstufen: Auf der Karte steht immer nur die, die zur Uhrzeit passt (versteckt + wenn)
export const drink = (id, name, text, basis, wirkung, x = {}) => STUFEN.map(([zeit, f, e]) => ({ id: N(`${id}${e}`), name, text, preis: rund(basis * f), versteckt: true, wenn: { zeit }, ohneEintrag: true, wirkung, ...x }));
export const abends = k => k.l.min >= 1140;                           // ab 19:00 bis Tagesende
export const dunkel = k => k.l.min >= 1212;                           // die Sonne ist weg (licht.js: 20:12)
export const heute = (k, key) => k.s.einmal[N(key)] === k.l.tag;
export const gestern = (k, key) => k.s.einmal[N(key)] === k.l.tag - 1;
// Kleidung, wie der Rahmen sie kennt (Merkmale der Dinge): Jeder steht für sich an der Tür
export const hose = k => traegt(k.s, { tag: 'lange-hose' });
export const baden = k => traegt(k.s, { tag: 'badesachen' });
export const schick = k => traegt(k.s, { tag: 'schick' });
export const hut = k => traegt(k.s, { platz: 'kopf' });
export const brille = k => traegt(k.s, { platz: 'augen' });
export const souvenirHut = k => hut(k) && (traegt(k.s, { tag: 'souvenir' }) || traegt(k.s, { tag: 'peinlich' }) || traegt(k.s, 'zimmer-strohhut') || traegt(k.s, 'zimmer-sombrero'));
export const verkleidet = k => hut(k) && brille(k);                   // Hut und Brille: So sieht einen der Türsteher zum ersten Mal
export const touristennacht = k => k.l.wt === 2;                      // mittwochs: Nit del Turista
export const hhmm0 = minuten;                                          // 'HH:MM' → Minuten des Urlaubstags (nach Mitternacht 24:xx)
export { traegt, hat, wirke, rnd, hashStr, gilt };
