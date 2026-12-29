// Park-Welt, Paket „hafenstadt“: Kennungen, Stellen und kleine Helfer. Ohne DOM; auch die Bildschichten (../bild/hafenstadt*.js) lesen hier.
export const H = s => `hafenstadt-${s}`;
export const SHOW = H('show'), KURZ = H('projektion'), SHOWAUS = H('show-aus'), WINTER = H('wintertraum'), MARKT = H('markt'), ZUSCHAUEN = H('zuschauen'), WMARKT = H('weihnachtsmarkt');
export const an = (L, id) => !!L?.ereignisse?.includes(id);
export const parkname = k => (k.s?.flags?.['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane');
export const w = (...l) => l.flat().map(x => (typeof x === 'function' || x.wirkung ? x : { wirkung: x })); // mehrere Wirkungen, jede für sich

// Hafenbecken und die Insel des Leuchtturms, in Feldern der Karte park
export const BECKEN = [[155.5, 203.1], [156.2, 193.8], [158.6, 185.9], [164.1, 181.2], [171.1, 178.9], [183.6, 178.1], [194.5, 180.5], [201.6, 185.2], [205.5, 193], [204.7, 203.9], [200.8, 211.7], [193, 218], [181.2, 221.9], [170.3, 221.9], [162.5, 218.8], [157, 211.7]];
export const INSEL = [182, 204.6, 7.4], TURM = [182, 189.1];
export const imBecken = (x, y) => { let q = false; for (let i = 0, j = BECKEN.length - 1; i < BECKEN.length; j = i++) { const [a, b] = BECKEN[i], [c, d] = BECKEN[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) q = !q; } return q && Math.hypot(x - INSEL[0], y - INSEL[1]) > INSEL[2] && !(Math.abs(x - 182) < 1.4 && y > 208); };
// Die zwölf schwimmenden Düsen rings um den Leuchtturm (auf der Karte gemalt)
export const DUESEN = [[179.3, 195.5], [174.5, 198], [171.7, 202.3], [171.7, 207.3], [174.5, 211.5], [179.3, 214], [184.7, 214], [189.5, 211.5], [192.2, 207.3], [192.2, 202.3], [189.4, 198], [184.7, 195.5]];
export const POLLER = [[163.5, 181.2], [159.9, 184.3], [157.4, 188.5], [156.1, 193.1], [155.8, 198], [155.6, 202.8], [159.2, 215.2], [171.6, 222.1], [176.4, 222.5], [182.3, 177.6], [196.3, 180.8], [200.3, 183.6], [205.2, 191.7], [205.8, 196.5], [205.4, 201.3], [201.8, 210.3], [194.7, 216.7]];
// Markt am Ostkai: vier gemalte Schirme, darunter von 10 bis 18 Uhr je ein Tisch
export const STAENDE = [{ id: 'fisch', at: [205.6, 202.5] }, { id: 'tau', at: [203.6, 207.6] }, { id: 'karte', at: [201.6, 213.6] }, { id: 'laterne', at: [197.6, 216.5] }];
export const WAGENPLATZ = [155, 219.4, 158.4, 221.8]; // Kinderwagenparkplatz südlich der Tür der Information Hafen
// Was gerade ins Wasser oder in die Luft flog: Die Bildschicht lässt die Möwen darauf los
export const FUTTER = { x: 0, y: 0, bis: 0, neu: 0 };
export const fuettere = (x, y) => () => { FUTTER.x = x; FUTTER.y = y; FUTTER.neu = 1; };
