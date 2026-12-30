// Park-Welt, Paket „phase2“: Was am Eröffnungstag im Weg steht (Berg und Wasser aus dem gebackenen Bild, Gleise, Lampen, Tische), als Rechtecke [x0, y0, x1, y1] in Feldern
import MASSIV from './massiv.gen.js';

export const TISCH = { grotte: [13.4, 304.2], plateau: [58.6, 306.4], hinter: [56, 295.7] }, FEUER = [62.6, 306.6];
export const LAMPEN = [[20, 311], [28.5, 309.8], [39, 309.6], [47, 309.6], [54, 311.4], [68, 309.4], [77, 314.5], [83.5, 305], [83.5, 290], [83.5, 276], [67, 331.6], [47, 331.6], [34, 331.4], [27.5, 322.5], [65, 320.6], [47, 320.6]];
const GLEIS = [[50, 335.6, 73, 336.4], [28, 302.4, 40, 303.4]].map(r => r.map(Math.floor));
export const FEST = [...MASSIV.fest.flatMap(([y, l]) => l.map(([a, b]) => [a, y, b, y])), ...GLEIS, [62, 306, 63, 306], [58, 306, 59, 306], ...LAMPEN.map(([x, y]) => [x, y, x, y].map(Math.floor))];
