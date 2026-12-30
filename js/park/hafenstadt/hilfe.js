// Park-Welt, Paket „hafenstadt“: Kennungen, Stellen und kleine Helfer. Ohne DOM; auch die Bildschichten (../bild/hafenstadt*.js) lesen hier.
export const H = s => `hafenstadt-${s}`;
export const SHOW = H('show'), KURZ = H('projektion'), SHOWAUS = H('show-aus'), WINTER = H('wintertraum'), MARKT = H('markt'), ZUSCHAUEN = H('zuschauen'), WMARKT = H('weihnachtsmarkt');
// Der Abend danach: LICHT läuft von 19:45 bis 22:49 Uhr, darin alle 15 Minuten ein Lichtbild (KURZ). SCHAU = zusehen. Die Absage hat drei Gründe: Gewitter (SHOWAUS), Räumung, Park zu
export const LICHT = H('lichtbilder'), SCHAU = H('lichtschau'), RAEUM = H('show-raeumung'), ZU = H('show-zu'), AUS = [SHOWAUS, RAEUM, ZU];
export const an = (L, id) => !!L?.ereignisse?.includes(id);
// Läuft die Abendshow, oder beginnt sie in höchstens vor Minuten? Für alle, die ihr zusehen (Suite, erste Reihe); abgesagt heißt für alle abgesagt
export const showDa = (k, vor = 0) => an(k.l, SHOW) || (k.l.min >= 1170 - vor && k.l.min < 1170 && !AUS.some(id => an(k.l, id)) && !k.l.wetter?.gewitter);
// vor an einer Figur: Die Gruppe steht vor ihr, nicht auf ihr. Je Stelle, an der sie steht, das Feld davor: [Karte, Feld der Figur, Feld der Gruppe]; unterwegs gilt keins
export const davor = (...l) => p => l.find(([k, a]) => p.karte === k && Math.hypot(p.x - a[0] - 0.5, p.y - a[1] - 0.5) < 1)?.[2] || null;
// Kleidung im Hafen (Detailbuch G3): Streifenhemd, Wollmütze, Tuch. Raster der Figur wie in js/ibiza/figuren.js (look.teile)
export const TUCH = f => [[f, -2.5, -10.6, 5, 1.2], [f, -0.5, -9.6, 1.4, 1.6]], MUETZE = (f, rand) => [[f, -3, -18, 6, 3], [rand, -3, -15.8, 6, 1]];
export const TRACHT = (streifen = '#2B4C7E', muetze = ['#2F5D8C', '#4C7DB0']) => ({ hemd: '#F4F1E8', hose: '#27405F', hut: '', teile: [['#F4F1E8', -5, -10, 1, 3], ['#F4F1E8', 4, -10, 1, 3], ...[-9, -7.4, -5.8].map(y => [streifen, -3, y, 6, 0.8]), ...TUCH('#C8402F'), ...MUETZE(...muetze)] });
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
export const STAENDE = [{ id: 'fisch', at: [207, 202.7] }, { id: 'tau', at: [205, 207.7] }, { id: 'karte', at: [203, 213.7] }, { id: 'laterne', at: [199, 216.6] }];
// Salzluft am Schmugglertor: Der Duft kommt aus Fässern. duft: 0 = Meer, 1 = Fisch, 2 = Sturm; was jemand am Regler gestellt hat, gilt bis zum nächsten Tag. FAESSER: [x, y in Feldern, Stärke], zum Hafen hin stärker
export const DUFT = H('duft'), duft = (s, L) => { const d = s?.flags?.[DUFT]; return d != null && Math.floor(d / 10) === L.tag ? d % 10 : 0; };
export const FAESSER = [[170.9, 268.2, 0.55], [179, 278.2, 0.3], [176.2, 259.2, 0.75], [159, 262.2, 0.9], [161, 257.4, 1]];
export const ROLLPLATZ = [152.9, 203.5, 155.4, 207.3]; // zwei freigehaltene Rollstuhlplätze am Westkai, erste Reihe
export const WAGENPLATZ = [155, 219.4, 158.4, 221.8]; // Kinderwagenparkplatz südlich der Tür der Information Hafen
// Was gerade ins Wasser oder in die Luft flog: Die Bildschicht lässt die Möwen darauf los
export const FUTTER = { x: 0, y: 0, bis: 0, neu: 0 };
export const fuettere = (x, y) => () => { FUTTER.x = x; FUTTER.y = y; FUTTER.neu = 1; };
