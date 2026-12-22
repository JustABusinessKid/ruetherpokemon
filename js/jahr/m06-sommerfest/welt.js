// Sommerfest auf der Schanze (2027-06-01 bis 2027-06-30): die Welt des Monats. Gehört Agent B (Welt).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Eigene Hilfsdateien nur unter js/jahr/m06-sommerfest/b/.
export default {
  teile: {}, tage: {},                      // Teilfenster und einzelne Tage
  arenas: [], bosses: {}, lines: {}, patches: [],
  skins: [],                                 // Varianten und Kostüme
  achievements: [],
  online: { kinds: {}, sync: {} },
  system: null,                              // das System des Monats: { clean, tick, sections, onSection, screen, on, sync }
};
