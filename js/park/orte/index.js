// Orte der Park-Welt (Karten: js/park/karten/index.js). Je Karte eine Datei js/park/orte/<id>.gen.js (Orte wie in js/ibiza/orte.gen.js, map = Kennung der
// Karte) und hier genau eine Importzeile und eine Eintragszeile. Der Name ZUSATZ_ORTE ist derselbe wie in js/ibiza/orte/index.js, damit Werkzeug und
// Umzug dieselben Zeilen schreiben; im Park sind das alle Orte. Geschrieben von tools/ibiza/zusatz.py oder tools/park/umzug.py, nicht von Hand.

export const ZUSATZ_ORTE = {
  // Diese drei Zeilen bleiben stehen: Beim Zusammenführen (merge=union) fasst Git Änderungen zusammen, zwischen denen höchstens drei Zeilen liegen.
  // Ohne sie stünde die Zeile „export const“ doppelt da, sobald zwei Branches in das fast leere Verzeichnis je eine Karte eintragen.
  // Einträge kommen darunter.
};
