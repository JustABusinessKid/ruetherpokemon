// Lichterkrieg mit den Rubberts (2027-11-28 bis 2028-01-06): die Welt des Monats. Gehört Agent B (Welt).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Eigene Hilfsdateien nur unter js/jahr/m12-lichterkrieg/b/.
export default {
  teile: {}, tage: {},                      // Teilfenster und einzelne Tage
  arenas: [], bosses: {}, lines: {}, patches: [],
  skins: [],                                 // Varianten und Kostüme
  achievements: [],
  online: { kinds: {}, sync: {} },
  system: null,                              // das System des Monats: { clean, tick, sections, onSection, screen, on, sync }
};
