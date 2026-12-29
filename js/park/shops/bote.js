// Park-Welt, Paket „shops“: Einkäufe wegbringen lassen. Eine Stunde später liegen sie in der Suite oder im Schließfach am Ausgang. Steht ihr gerade in der Suite, klopft der Bote selbst.
import { wirke, traeger, REG, MIN_MS } from '../../ibiza/kern.js';
import { und, einmalig } from '../kueche/bau.js';
import { stand } from './stand.js';

export const DAUER = 60; // Urlaubsminuten
const SUITE = 'park-hafenhotel-og5.zimmer-528', name = d => REG.dinge.get(d)?.name || d;
export const frei = (k, d) => (k.s.tasche[d] || 0) - traeger(k.s, d).length; // was keiner anhat
/** Was die Gruppe aus den Läden dabei und nicht an hat. Karten, Fotomappe und Verbrauch bleiben in der Tasche */
export const sendbar = (k, namen = false) => { const l = Object.keys(k.s.tasche).filter(d => REG.dinge.get(d)?.tags?.includes('shops') && !REG.dinge.get(d).tags.includes('bleibt') && frei(k, d) > 0); return namen ? l.map(name) : l; };
export const besitzt = (k, d) => { const S = stand(k); return (k.s.tasche[d] || 0) > 0 || S.regal.includes(d) || S.pakete.some(p => p.d === d); };
/** Wirkung: d = ein Ding, das gerade in die Tasche kam (null: alles Sendbare) */
export const schicke = (d, wo = 'hotel') => k => { const S = stand(k); for (const x of d ? [d] : sendbar(k)) { const n = frei(k, x); if (n <= 0) continue; wirke({ nimm: { [x]: n } }, k); S.pakete.push({ d: x, n, wo, ab: k.l.ms + DAUER * MIN_MS, da: false }); } };
const da = (k, wo) => stand(k).pakete.filter(p => p.wo === wo && p.da), was = l => und([...new Set(l.map(p => name(p.d)))]);
const auspacken = wo => k => { const S = stand(k), l = da(k, wo); S.pakete = S.pakete.filter(p => !l.includes(p)); for (const p of l) wirke({ gib: { [p.d]: p.n } }, k); wirke([{ zaehle: 'shops-ausgepackt', ton: 'catch' }, einmalig('shops-auspacken', { laune: 3 })], k); };
export function minute(k) {
  const neu = stand(k).pakete.filter(p => !p.da && p.ab <= k.l.ms); if (!neu.length) return; for (const p of neu) p.da = true;
  const hotel = neu.filter(p => p.wo === 'hotel'), aus = neu.filter(p => p.wo === 'ausgang');
  if (hotel.length && k.orte?.has(SUITE)) wirke({ besuch: { figur: 'shops-bote', ruft: 'Lieferung!', rede: [{ sagt: `Lieferung für Rüther. ${was(hotel)}. Wohin damit?`, wahl: [{ text: 'Gleich auspacken', wirkung: auspacken('hotel'), sagt: 'Papier überall. Der Bote sieht weg, das gehört zu seiner Ausbildung.' }, { text: 'In die Diele stellen', sagt: 'Er stellt es zur Seekiste, mit der Schrift nach vorn. Ein Künstler.' }] }] } }, k);
  else if (hotel.length) k.meld.push({ art: 'text', text: `Der Bote war da. In der Diele der Suite: ${was(hotel)}.` });
  if (aus.length) k.meld.push({ art: 'text', text: `Im Schließfach 528 am Ausgang: ${was(aus)}.` });
}
const packen = (id, wo, ort, titel, leer) => ({ id, name: titel, ...ort, zeichen: 'ausruf', art: 'nehmen', ohneMerk: true, wenn: k => stand(k).pakete.some(p => p.wo === wo), rede: [
  { wenn: k => da(k, wo).length > 0, sagt: k => `Mit Schleife und Lieferschein: ${was(da(k, wo))}.`, wahl: [{ text: 'Auspacken', wirkung: auspacken(wo), sagt: 'Papier überall. Hildegard faltet es zusammen, das kann man noch einmal nehmen.' }, { text: 'Später' }] }, { sagt: leer }] });
export const punkte = [
  packen('shops-pakete-suite', 'hotel', { karte: 'park-hafenhotel-og5', at: [8.6, 132.6] }, 'Pakete vom Boten', 'Noch nichts da. Der Bote braucht eine Stunde, er trägt es ja.'),
  packen('shops-pakete-ausgang', 'ausgang', { ort: 'park-kassen.schliessfaecher', platz: 'spind', i: 1 }, 'Schließfach 528', 'Fach 528, noch leer. Der Bote ist unterwegs.'),
];
export const bote = { id: 'shops-bote', name: 'Bote Lasse', look: { hemd: '#B03B2B', hose: '#28282F', haar: '#C98A3C', hut: 'kappe' }, tags: ['personal'], versatz: 0, zeigName: true,
  tag: [{ von: '05:30', weg: true }, { von: '09:30', ort: 'park.mechanikerladen', platz: 'treff', tut: 'lädt Kartons', als: { hand: 'wagen', handFarbe: '#8A5D36' } }, { von: '12:00', ort: 'park.schiffskammer', platz: 'treff', tut: 'lädt Kartons', als: { hand: 'wagen', handFarbe: '#8A5D36' } }, { von: '15:00', ort: 'park.arktisstation', platz: 'treff', tut: 'lädt Kartons', als: { hand: 'wagen', handFarbe: '#8A5D36' } }, { von: '18:00', ort: 'park-kassen.schliessfaecher', platz: 'spind', i: 0, tut: 'füllt Schließfächer', als: { hand: 'tuete' } }, { von: '21:30', weg: true }],
  nah: [{ r: 3, sagt: 'Vorsicht, Rollwagen.' }], rede: [{ sagt: k => (stand(k).pakete.length ? `Für 528 habe ich noch: ${was(stand(k).pakete)}. Eine Stunde nach dem Kauf ist es da, ich bin nie zu spät. Nur manchmal kaputt.` : 'Vier Läden, zwei Hotels, ein Wagen. Sagen Sie an der Kasse Bescheid, dann trage ich alles in die Suite oder zum Ausgang.'), wahl: [{ text: 'Was ist das Schwerste?', sagt: 'Herbert. Die Mumie. Und er hilft nie mit.' }, { text: 'Danke, Lasse.', wirkung: [einmalig('shops-lasse', { ruf: { shops: 1 } })], sagt: 'Er tippt an die Kappe. Der Wagen quietscht auch danke.' }] }] };
