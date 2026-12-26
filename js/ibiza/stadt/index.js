// Ibiza-Welt, Paket „stadt“: Regeln der Karte Ibiza-Stadt, die allen Stadtpaketen gemeinsam sind. Übergabe: docs/ibiza/stadt.md.
// Hier steht nur die Geräuschkulisse je Viertel (Baustein 19). Jeder Ort der Stadt trägt das Merkmal viertel-<name> (docs/ibiza/stadt-plan.md);
// wer in keinem Ort steht, hört die Kulisse der ganzen Karte. Läden, Lokale und Bars legen ihre eigene Kulisse mit `vor: true` darüber.
// Das Bild der Karte (art/ibiza/in-stadt/) backt tools/stadt/, das Nachtlicht malt die Bildschicht js/ibiza/bild/stadt.js aus ./licht.gen.js.
const R = (laut, tief, mehr = {}) => ({ rauschen: { laut, tief, ...mehr } });
const ABEND = { zeit: ['21:00', '03:00'] }, SIESTA = { zeit: ['14:00', '17:00'] }, NACHT = { zeit: ['01:00', '05:00'] }, TAG = { zeit: ['08:00', '20:30'] };

export const KULISSE = {
  hafen: [{ wenn: NACHT, ...R(0.3, 520, { welle: 0.18 }) }, R(0.4, 680, { welle: 0.24 })],                          // Wasser am Kai, Leinen, Fender
  marina: [{ wenn: ABEND, ...R(0.55, 1800, { welle: 0.5 }) }, { wenn: SIESTA, ...R(0.15, 900) }, { wenn: NACHT, ...R(0.12, 700) }, R(0.4, 1500, { welle: 0.6 })],   // Stimmengewirr in den Gassen
  penya: [{ wenn: ABEND, ...R(0.5, 1100, { welle: 0.9 }) }, { wenn: SIESTA, ...R(0.1, 700) }, R(0.2, 850, { welle: 0.3 })],   // tags still, abends wummert es aus den Kellern
  west: [{ wenn: NACHT, ...R(0.18, 380, { welle: 0.08 }) }, R(0.45, 420, { welle: 0.12 })],                         // Verkehr
  tor: [{ wenn: NACHT, ...R(0.1, 900) }, R(0.3, 1300, { welle: 0.4 })],                                             // Besucher auf dem Pflaster
  oben: [R(0.3, 2600, { hoch: 700, welle: 0.18 })],                                                                 // Wind um Kathedrale und Burg
  mauer: [{ wenn: TAG, ...R(0.28, 6000, { hoch: 3200, welle: 2.4 }) }, R(0.24, 2200, { hoch: 500, welle: 0.15 })],  // Zikaden am Hang, nachts nur Wind
};

export default {
  id: 'stadt',
  orte: {
    stadt: { klang: [{ wenn: NACHT, ...R(0.1, 800) }, R(0.3, 1200, { welle: 0.4 })] },
    ...Object.fromEntries(Object.entries(KULISSE).map(([viertel, klang]) => [`tag:viertel-${viertel}`, { klang }])),
  },
};
