// Park-Welt, Paket „shops“: Andenken aufstellen und Fotos aufhängen in der Eigentümersuite. Sechs Plätze auf den Möbeln, vier Rahmen in der Diele; gemalt wird in ../bild/shops.js.
import { wirke, MIN_MS, REG } from '../../ibiza/kern.js';
import { stand, RAHMEN } from './stand.js';
import { frei } from './bote.js';
import { einmalig } from '../kueche/bau.js';
import { fotoText } from './foto.js';
import { dasselbe } from '../bahnen/foto.js';

export const KARTE = 'park-hafenhotel-og5';
export const PLATZ = [['Kaminsims, links', 4.55, 135.35], ['Kaminsims, rechts', 5.85, 135.35], ['Esstisch', 11.45, 139.7], ['Anrichte', 12.2, 136.3], ['Klavier', 13.9, 140.75], ['Seekiste in der Diele', 9.5, 133.65]]; // Mitte unten des Dings
export const WAND = [[7.5, 130.45], [10.5, 130.45], [7.5, 134.45], [3.5, 134.45]];
const name = d => REG.dinge.get(d)?.name || d, voll = k => !stand(k).regal.includes(null);
const hin = s => k => { const S = stand(k), i = s.gross ? S.regal.lastIndexOf(null) : S.regal.indexOf(null); if (i < 0) return; S.regal[i] = s.id; wirke([{ nimm: s.id, zaehle: 'shops-gestellt', ton: 'tap' }, einmalig(`shops-hin-${s.id}`, { laune: 3 })], k); };
const gefunden = (k, s) => `Platz gefunden: ${PLATZ[stand(k).regal.lastIndexOf(s.id)]?.[0] || 'irgendwo'}. ${s.sagt}`, VOLL = 'Alle sechs Plätze sind belegt. Hildegard sagt: „Eins rein, eins raus.“ Erst etwas einpacken, dann passt das Nächste.';
/** Aus der Tasche: In der Suite kommt es gleich auf ein Möbel, überall sonst sagt es, wo es hingehört */
export const ausDerTasche = s => ({ text: 'Aufstellen', bleibt: true, wirkung: k => { if (k.karte === KARTE) hin(s)(k); }, sagt: k => (stand(k).regal.includes(s.id) ? gefunden(k, s) : k.karte === KARTE ? VOLL : 'Hier steht es nur im Weg. Aufgestellt wird in eurer Suite 528, fünfter Stock im Hafenhotel. Wer nicht schleppen will: Der Bote nimmt es an jeder Ladenkasse mit.') });
export function punkte(stellbar) {
  return [
    { id: 'shops-andenken', name: 'Andenken aufstellen', karte: KARTE, at: [8.5, 137.2], zeichen: 'hand', art: 'machen', ohneMerk: true, wenn: k => stellbar.some(s => frei(k, s.id) > 0), rede: [
      { wenn: k => voll(k), sagt: VOLL },
      { sagt: k => { const n = stand(k).regal.filter(x => !x).length; return `Sechs Plätze hat die Suite für Andenken, ${n === 1 ? 'einer ist' : `${n} sind`} frei. Was soll hin?`; }, wahl: [...stellbar.map(s => ({ text: s.name, wenn: k => frei(k, s.id) > 0, wirkung: hin(s), sagt: k => gefunden(k, s) })), { text: 'Noch nicht' }] }] },
    ...PLATZ.map(([wo, x, y], i) => ({ id: `shops-platz-${i}`, name: wo, karte: KARTE, at: [x, y + 1.05], zeichen: 'lupe', art: 'ansehen', klein: true, ohneMerk: true, wenn: k => !!stand(k).regal[i], rede: [{ sagt: k => stellbar.find(s => s.id === stand(k).regal[i])?.sagt || 'Hier stand etwas.', wahl: [
      ...stellbar.map(s => ({ text: s.text, wenn: k => stand(k).regal[i] === s.id && k.s.einmal[`shops-tu-${s.id}`] !== k.l.tag, wirkung: k => { if (s.heiss) stand(k).heiss[s.id] = k.l.ms + s.heiss * MIN_MS; wirke({ einmal: `shops-tu-${s.id}`, ...s.wirkung }, k); }, sagt: s.tat })),
      { text: 'Einpacken', wirkung: k => { const S = stand(k), d = S.regal[i]; S.regal[i] = null; if (d) wirke({ gib: d }, k); }, sagt: 'Eingepackt. Auf dem Möbel bleibt ein sauberer Fleck, genau so groß.' }, { text: 'Stehen lassen' }] }] })),
    { id: 'shops-fotowand', name: 'Fotowand', karte: KARTE, at: [8.5, 131.2], zeichen: 'kamera', art: 'ansehen', klein: true, ohneMerk: true, wenn: k => stand(k).fotos.length + stand(k).wand.length > 0, rede: [{ sagt: k => { const n = stand(k).wand.length; return n ? `In der Diele hängen ${n === 1 ? 'ein Foto' : `${n} Fotos`}. ${stand(k).wand.map(fotoText)[k.l.tag % n]}.` : 'Vier leere Rahmen in der Diele. Hildegard hat sie schon abgestaubt.'; }, wahl: [
      { text: 'Die neuesten Fotos aufhängen', wenn: k => stand(k).fotos.slice(-RAHMEN).some(f => !stand(k).wand.some(w => w.b === f.b && dasselbe(w.bild, f.bild))), wirkung: k => { stand(k).wand = stand(k).fotos.slice(-RAHMEN); wirke([{ zaehle: 'shops-gehaengt', ton: 'tap' }, einmalig('shops-wand', { laune: 5 })], k); }, sagt: 'Ein Hammer, drei Meinungen, ein Bild hängt schief. Es bleibt so. Christian nennt es dynamisch.' },
      { text: 'Alle abnehmen', wenn: k => stand(k).wand.length > 0, wirkung: k => { stand(k).wand = []; }, sagt: 'Die Rahmen sind leer, die Mappe ist voll.' }, { text: 'Weitergehen' }] }] },
  ];
}
/** Morgens: Mit den eigenen Sachen im Zimmer wacht man besser auf */
export function morgens(k) { const n = stand(k).regal.filter(Boolean).length + stand(k).wand.length; if (n) wirke({ laune: Math.min(8, n) }, k); if (stand(k).regal.includes('shops-mumie')) k.meld.push({ art: 'text', text: 'Herbert steht heute Morgen einen Schritt weiter links. Keiner war es.' }); }
export const steht = (k, d) => stand(k).regal.includes(d) && name(d);
