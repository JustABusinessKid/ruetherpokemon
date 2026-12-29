// Belegschaft: Kleidung je Welt (Detailbuch G3) und Namen. Eine Person der Simulation sieht immer gleich aus: Haut, Haar und Name folgen aus ihrer Kennung.
// teile = [[Farbe, x, y, Breite, Höhe], …] im Raster der Figur (js/ibiza/figuren.js maleEcht: Rumpf -3 bis 3 / -10 bis -5, Kopf -3 bis 3 / -16 bis -10, y 0 = Füße)
import { rnd, hashStr } from '../../ibiza/kern.js';

const INK = '#1E2A22', HAUT = ['#F6C9A8', '#EDB48E', '#D99A6C', '#B9774E', '#8A5A3C'], HAAR = ['#3A2A1E', '#6B4A2A', '#C9A24A', '#B9B4A8', '#B5532E', '#1E1E22'];
const aermel = c => [[c, -5, -10, 1, 3], [c, 4, -10, 1, 3]], streifen = (c, ...y) => y.map(a => [c, -3, a, 6, 0.8]);
export const KLEID = {
  // Weste, Schiebermütze, Lederschürze
  maschinen: { hemd: '#E9DFC6', hose: '#4A3B30', teile: [...aermel('#E9DFC6'), ['#5B4636', -3, -10, 2, 5], ['#5B4636', 1, -10, 2, 5], ['#9A6236', -2, -7, 4, 4.5], ['#7C4C28', -2, -7, 4, 0.8], ['#6B665C', -3, -17.5, 6, 2], ['#4C483F', -4, -15.8, 8, 1]] },
  // Streifenhemd, Wollmütze, Tuch
  hafen: { hemd: '#F4F1E8', hose: '#27405F', teile: [...aermel('#F4F1E8'), ...streifen('#2B4C7E', -9, -7.4, -5.8), ['#C8402F', -2.5, -10.6, 5, 1.2], ['#C8402F', -0.5, -9.6, 1.4, 1.6], ['#2F5D8C', -3, -18, 6, 3], ['#4C7DB0', -3, -15.8, 6, 1]] },
  // Leinen, Forscherhut
  dschungel: { hemd: '#D8C49A', hose: '#A98F5E', teile: [...aermel('#D8C49A'), ['#BBA575', -0.4, -10, 0.8, 5], ['#BBA575', -2.6, -8.6, 1.6, 1.6], ['#6B8E4E', -2, -10.6, 4, 0.9], ['#EADBB2', -4.5, -16, 9, 1.1], ['#EADBB2', -3, -18.5, 6, 2.6], ['#7C5A32', -3, -16.8, 6, 0.8]] },
  // Strickpullover, Expeditionsjacke
  polar: { hemd: '#D9632B', hose: '#2E3A46', teile: [...aermel('#D9632B'), ['#EDEBE2', -1.2, -10, 2.4, 5], ['#B8B4A6', -1.2, -8.6, 2.4, 0.6], ['#B8B4A6', -1.2, -6.8, 2.4, 0.6], ['#F7F3E8', -3.6, -11.2, 7.2, 1.4], ['#F2C94C', -5, -7.8, 1, 0.8], ['#F2C94C', 4, -7.8, 1, 0.8]] },
  // Dienstkleidung, von weitem zu erkennen
  dienst: { hemd: '#22324C', hose: '#1B2432', teile: [...aermel('#22324C'), ...streifen('#E8E24A', -7.4), ['#FFFFFF', 0.8, -9.4, 1.6, 1], ['#22324C', -3, -17.5, 6, 2.2], ['#E8E24A', -3, -15.8, 6, 0.6], [INK, -3.6, -15.2, 7.2, 0.7]] },
  medizin: { hemd: '#E4572E', hose: '#28384A', teile: [...aermel('#E4572E'), ...streifen('#F4F1C0', -8.4, -6), ['#FFFFFF', -2.6, -9.8, 1.4, 1.2]] },
  arbeit: { hemd: '#7E99B8', hose: '#2C5C8F', teile: [...aermel('#7E99B8'), ['#2C5C8F', -2, -8.6, 4, 4], ['#2C5C8F', -2, -10, 0.9, 1.6], ['#2C5C8F', 1.1, -10, 0.9, 1.6], ['#F2C94C', -0.6, -8, 1.4, 1]] },
  buero: { hemd: '#FFFFFF', hose: '#39404C', teile: [...aermel('#4B566A'), ['#4B566A', -3, -10, 2, 5], ['#4B566A', 1, -10, 2, 5], ['#8A3B3B', -0.4, -9.6, 0.8, 3.4]] },
  // Zivil: wie Gäste, keiner wie der andere
  zivil: null,
};
const ZIVIL = ['#6E7F5B', '#8C5A6B', '#4E6E8E', '#A6723A', '#5D5D6B', '#B4584A'];
// Was zur Aufgabe gehört: Kochmütze und weiße Schürze in jeder Küche, dazu das Ding in der Hand
const KOCH = [['#FFFFFF', -2.2, -8, 4.4, 5], ['#FFFFFF', -3, -19.6, 6, 4.2], ['#E4E0D4', -3, -16, 6, 0.8]], HELM = [['#F2C94C', -3.2, -17.6, 6.4, 2.6], ['#D9A92F', -4, -15.6, 8, 0.7]];
const ohneHut = t => t.filter(([, , y]) => y > -14.5);
const HAND = { kellner: 'tablett', service: 'tablett', butler: 'tablett', sommelier: 'glas', barkeeper: 'glas', wirt: 'krug', theke: 'krug', reinigung: 'besen', putzkolonne: 'eimer', zimmer: 'handtuch', waescherei: 'handtuch', foto: 'kamera', fotodruck: 'kamera', fotostand: 'kamera',
  kasse: 'klemmbrett', verkauf: 'tuete', beratung: 'buch', info: 'klemmbrett', empfang: 'klemmbrett', sanitaeter: 'koffer', behandlung: 'klemmbrett', mechaniker: 'klemmbrett', pruefer: 'klemmbrett', techniker: 'klemmbrett', it: 'klemmbrett', labor: 'glas', lager: 'klemmbrett', warenannahme: 'klemmbrett',
  aufsicht: null, buchhaltung: 'buch', personal: 'buch', marketing: 'handy', funk: 'handy', schneiderei: 'handtuch', fundus: 'handtuch', isst: 'teller' };
const HANDFARBE = { sanitaeter: '#E4572E', barkeeper: '#F2C94C', sommelier: '#8A2B3B', wirt: '#E0A030', isst: '#E0A860' };
export const istKoch = rolle => /koch|kueche|^ausgabe|abholung|bestellung|pass|baecker|spueler|grill|chef$|stand-|eis$|austern/.test(rolle || '');
export function anzug(kleid, id, rolle = '') {
  const s = hashStr(id) | 0, w = l => n => l[Math.floor(rnd(s, n) * l.length)], K = KLEID[kleid], koch = istKoch(rolle) && kleid !== 'dienst';
  const zivil = !K && { hemd: w(ZIVIL)(4), hose: w(['#3A4250', '#5A4A3A', '#2E3A46'])(5), teile: [...aermel(w(ZIVIL)(4)), ...(rnd(s, 8) < 0.4 ? [['#D8D2C2', -3, -11, 6, 1.4]] : [])] };
  const { hemd, hose, teile } = K || zivil, technik = kleid === 'arbeit' && /mechaniker|pruefer|technik|schlosser|wasser|rampe/.test(rolle);
  return { haut: w(HAUT)(1), haar: w(HAAR)(2), hemd, hose, kurz: false, hut: null, brille: rnd(s, 7) < 0.18, hand: HAND[rolle] ?? null, handFarbe: HANDFARBE[rolle] || null, teile: koch ? [...ohneHut(teile), ...KOCH] : technik ? [...teile, ...HELM] : teile };
}

const VOR = ['Anke', 'Bernd', 'Carola', 'Dirk', 'Elif', 'Frauke', 'Georg', 'Heike', 'Ivo', 'Jutta', 'Karim', 'Lena', 'Malte', 'Nadja', 'Ole', 'Petra', 'Ralf', 'Selin', 'Timo', 'Ute', 'Volker', 'Wiebke', 'Yannick', 'Zoe', 'Agnes', 'Boris', 'Conny', 'Danuta', 'Enno', 'Filiz', 'Gerrit', 'Hatice', 'Ingo', 'Jasmin', 'Kerstin', 'Lars', 'Milan', 'Nils', 'Pia', 'Rolf'];
const NACH = ['Ahrens', 'Behrens', 'Cordes', 'Dierks', 'Ebeling', 'Franke', 'Gerdes', 'Hinz', 'Ivers', 'Jürgens', 'Kaya', 'Lorenz', 'Mertens', 'Nowak', 'Otten', 'Peters', 'Quade', 'Reuter', 'Seidel', 'Thiele', 'Ulrich', 'Vogel', 'Wendt', 'Yilmaz', 'Zander', 'Brinkmann', 'Dombrowski', 'Engel', 'Freese', 'Grote'];
export const nameVon = id => { const s = hashStr(id); return `${VOR[s % VOR.length]} ${NACH[Math.floor(s / 64) % NACH.length]}`; };
