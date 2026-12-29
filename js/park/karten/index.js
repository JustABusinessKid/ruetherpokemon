// Karten der Park-Welt (docs/park/karten-umzug.md). Je Karte eine Datei js/park/karten/<id>.gen.js (Missionsobjekt wie eine Zusatzkarte der Ibiza-Welt:
// id 'ibiza-<id>', dazu welt: { frei, massstab, name, hin, zurueck, tuer, plan }; welt.name ist hier Pflicht) und hier genau eine Importzeile und eine
// Eintragszeile. Geschrieben von tools/ibiza/zusatz.py mit der Park-Ablage oder umgezogen von tools/park/umzug.py, nicht von Hand.

export const KARTEN = {
  // Diese drei Zeilen bleiben stehen: Beim Zusammenführen (merge=union) fasst Git Änderungen zusammen, zwischen denen höchstens drei Zeilen liegen.
  // Ohne sie stünde die Zeile „export const“ doppelt da, sobald zwei Branches in das fast leere Verzeichnis je eine Karte eintragen.
  // Einträge kommen darunter.
};
