// Node ab 21 nimmt bei `node --test test/park/` keinen Ordner mehr, sondern lädt ihn wie ein Modul: Diese Datei lädt dann jede *.test.mjs des Ordners.
// Üblich bleibt: node --test "test/park/*.test.mjs" (dort läuft diese Datei nicht mit).
const { readdirSync } = require('node:fs'), { join } = require('node:path'), { pathToFileURL } = require('node:url');
(async () => { for (const f of readdirSync(__dirname).sort()) if (f.endsWith('.test.mjs')) await import(pathToFileURL(join(__dirname, f)).href); })();
