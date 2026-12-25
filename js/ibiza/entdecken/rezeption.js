// Ibiza-Welt, Paket „entdecken“: An der Rezeption. Wer ohne die anderen in einer verbotenen Ecke auffällt (ecken.js, Wache mit abfuehren: true), wird
// zur Rezeption gebracht und sitzt dort, bis man ihn abholt, höchstens eine Urlaubsstunde. Gespräche und Stand stehen hier, den Trupp dazu führt
// welt.js (fortNeu). Stand: pakete.entdecken.fort = { <rüther>: { tag, bis (Weltzeit), wo (Ort, an dem er auffiel) } }, geprüft in hilfen.js clean.
import { MIN_MS, hhmm, wirke } from '../kern.js';
import { VERMERK, mein, ortName } from './hilfen.js';

export const ORT = 'lobby-palace.rezeption', DAUER = 60;
export const sitzt = (s, l) => Object.entries(s.pakete.entdecken?.fort || {}).filter(([, f]) => f.tag === l.tag && f.bis > l.ms).map(([wer]) => wer);
export const setze = (k, wer, wo, dauer = DAUER) => { (mein(k).fort ||= {})[wer] = { tag: k.l.tag, bis: k.l.ms + dauer * MIN_MS, wo }; };
export const entlasse = s => { delete s.pakete.entdecken?.fort; };

// Festgenommen (Paket fahndung, verhoer.js trägt sich ein): Dann sitzen sie nicht hier, sondern auf der Bank im Security-Büro. { an(s), ort, zurueck, satz, anruf, abholung }
let BANK = null;
export const bank = x => { BANK = x; };
const amtlich = s => !!BANK?.an(s);
export const ortVon = s => (amtlich(s) ? BANK.ort : ORT);
export const zurueck = s => (amtlich(s) ? BANK.zurueck : 'Die Rezeption war fertig. Wieder da.');
// Womit einer zurückkommt
const SATZ = {
  christian: 'Ich habe der Rezeption drei Wallets eingerichtet.', hildegard: 'Kekse hatten die. Aber mit Kokos.', viktor: 'Ich habe die Rechtslage erklärt. Zweimal.',
  ramona: 'Die Stadtpläne waren umsonst. Ich habe elf.', micha: 'An der Rezeption hat man vier Balken. Vier!',
};
export const satz = (wer, s) => (amtlich(s) ? BANK.satz(wer) : '') || SATZ[wer] || 'Der Stuhl da ist gar nicht schlecht.';

// Gesicht am Rand angetippt: wo er ist, und der kurze Weg dorthin
export const anruf = (k, wer, name, hin) => {
  if (amtlich(k.s)) return BANK.anruf(k, wer, name, hin);
  const f = mein(k).fort[wer[0]], n = wer.length > 1;
  return { id: 'rezeption', name, gesicht: wer[0], ohneMerk: true, rede: [{ sagt: `${name} ${n ? 'sitzen' : 'sitzt'} an der Rezeption. Aufgefallen in: ${ortName(f.wo)}. Um ${hhmm(k.l.min + (f.bis - k.l.ms) / MIN_MS)} ist die Belehrung von selbst vorbei.`,
    wahl: [{ text: 'Hinlaufen und abholen', wirkung: hin }, { text: 'Noch nicht' }] }] };
};
// Dort angekommen. frei(k) holt sie zurück in die Gruppe
export const abholung = (wer, name, frei, s) => (amtlich(s) ? BANK.abholung(wer, name, frei) : { id: 'rezeption', name: 'Rezeption', gesicht: wer[0], ohneMerk: true, rede: [{ sagt: `„${name}: ${wer.length > 1 ? 'Gehören die' : 'Gehört das'} zu Ihnen?“ Daneben liegt ein Formular. Es hat drei Durchschläge.`, wahl: [
  { text: 'Ja. Leider.', sagt: 'Unterschrift. Zimmernummer. Bei „Grund“ steht schon etwas. In Großbuchstaben.', wirkung: frei },
  // Hildegard bügelt es aus: ein Vermerk weniger
  { text: 'Hildegard: „Ich regel das.“', wenn: { team: 'hildegard' }, sagt: 'Hildegard sagt drei Sätze. Das Formular wird zerrissen. Alle drei Durchschläge.', wirkung: k => { if (k.s.flags[VERMERK] > 0) wirke({ flag: { [VERMERK]: '-1' } }, k); wirke({ ruf: { personal: 1 } }, k); frei(k); } },
  { text: 'Nie gesehen.', sagt: `${name} hat das gehört. Der Stuhl bleibt besetzt.`, wirkung: { ruf: { familie: -2 }, laune: 2 } }] }] });
