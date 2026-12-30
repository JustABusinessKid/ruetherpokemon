// Parkplan (Auftrag Kapitel 17, Ansicht 6): die drei Ebenen, die jeder Gast sehen darf. Namen, Maße, Wege. Die Technik darunter gehört dem Paket gaenge und braucht den Generalschlüssel.
// texte stehen nach Wichtigkeit: Was keinen Platz hat, erscheint erst mit „Näher heran“ (js/ibiza/ui.js maleTexte)
import { PARK } from '../daten.gen.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';

const f = p => [p[0] / PARK.karte.feld, p[1] / PARK.karte.feld], zahl = (n, k = 0) => n.toFixed(k).replace('.', ',').replace(/\B(?=(\d{3})+$)/g, '.');
const mitte = o => [(o.rect[0] + o.rect[2] + 1) / 2, (o.rect[1] + o.rect[3] + 1) / 2], kurz = n => n.split(' · ')[0].replace(' des 19. Jahrhunderts', '');
const halb = l => { const s = l.slice(1).map((p, i) => Math.hypot(p[0] - l[i][0], p[1] - l[i][1])); let r = s.reduce((a, b) => a + b, 0) / 2, i = 0; while (r > s[i]) r -= s[i++]; return [0, 1].map(j => l[i][j] + (l[i + 1][j] - l[i][j]) * r / s[i]); }; // die Stelle auf halbem Weg
const schwer = l => [0, 1].map(j => l.reduce((n, p) => n + p[j], 0) / l.length); // Mitte eines Umrisses, für eine Aufschrift genau genug
const alle = Object.entries(ORTE).filter(([id, o]) => /^park\.[a-z0-9-]+$/.test(id) && o.rect && o.name), platz = n => alle.find(([, o]) => o.name === n)?.[1];
const PLAETZE = PARK.plaetze.filter(p => platz(p.name)), rang = o => (o.kind === 'zone' ? 0 : PLAETZE.some(p => p.name === o.name) ? 1 : 2);
const WEGE = PARK.wege.map(w => ({ ...w, linie: w.linie.map(f) })), linien = WEGE.map(w => w.linie);
const EBENEN = [
  { id: 'leitstand-namen', name: 'Namen', farbe: '#FFF6D8', texte: [...alle].sort((a, b) => rang(a[1]) - rang(b[1])).map(([, o]) => [...mitte(o), kurz(o.name), rang(o) > 1]) },
  { id: 'leitstand-masse', name: 'Maße', farbe: '#FFD24A', linien, texte: [...PARK.bereiche.map(b => [...f(schwer(b.umriss)), `${zahl(b.flaeche / 1e4, 1)} Hektar`]), ...PLAETZE.map(p => [...mitte(platz(p.name)), `${zahl(p.flaeche)} m²`, true]), ...PARK.bahnen.map(b => [...f(halb(b.linie)), `${zahl(b.hoehe)} m hoch, ${zahl(b.laenge)} m lang`, true]), ...WEGE.map(w => [...halb(w.linie), `${zahl(w.breite, 1)} m breit`, true])] },
  { id: 'leitstand-wege', name: 'Wege', farbe: '#7FE0B0', linien, texte: WEGE.map(w => [...halb(w.linie), w.name, w.breite < 8]) },
];
export const planEbenen = karte => (karte === 'park' ? EBENEN : []);
