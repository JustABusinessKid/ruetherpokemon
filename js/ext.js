// Erweiterungspunkte für den Jahresplan 2027. Blatt ohne Importe: Die Kernmodule (progress.js, screens.js, map.js, xmas.js …) lesen
// hier, geschrieben wird nur von js/jahr/kern.js beim Einhängen der Monate. Ohne eingehängte Monate (alle alten Tests) liefert jeder
// Haken „nichts“, das Spiel verhält sich dann wie vor dem Jahresplan. Monats-Agenten fassen diese Datei nie an.
export const EXT = {
  skins: {},               // Varianten/Kostüme: id → { id, name, jahr, only?: [Rüther] } (progress.js, spawn.js, Dex)
  questSats: {},           // Belohnungstabelle der Monats-Missionen: id → { coin, base, done } (progress.js questSats)
  save: null,              // (roh) → bereinigtes save.jahr beim Laden (progress.js upgradeToV3)
  abilities: () => [],     // (save) → ids der freigeschalteten Event-Fähigkeiten der Monate
  item: () => null,        // (id) → { name, desc, src } | null: Shop-Artikel heißt im Fenster anders (eigener Name statt Super-Münze)
  stop: () => null,        // () → { name, icon, cooling, say: [..] } | null: Stops im Fenster
  shop: () => [],          // (save) → [{ id, name, desc, src, cost, owned, note }]: Shop-Einträge der Monate
  price: () => 1,          // () → Faktor auf alle Shop-Preise
  band: () => null,        // () → { face, title, text } | null: Kopfzeile im Shop
  achievements: () => [],  // () → sichtbare Erfolge der Monate [{ id, name, desc, icon }]
  board: () => [],         // () → Zusatzangaben je Ranglisten-Zeile [(zeile) → Text | '']
  dexRows: () => [],       // (save) → [{ id, name, has: [Rüther-ids] }]: Dex-Zeilen der Varianten
  bg: () => null,          // (thema) → Bildpfad der Kulisse fürs Missions-Ergebnis | null
  hq: () => [],            // () → Monats-Missionen, die dauerhaft in der Haunebu-Quest-Liste stehen (Missionsobjekte)
  locked: () => new Set(), // (save) → uids der Exemplare, die ein Monats-System gerade sperrt (kein Team, kein Verkauf, kein Füttern)
  // Fundament 2
  doors: () => null,       // () → Adventskalender Jahr 2 { id, doors: [24], grand(save, rng), grandText, ohne } | null (js/advent.js doorList)
  hut: () => false,        // () → heute hat dieser Spieler Geburtstag: Partyhut an seinen Rahmen (js/xmas.js skinCls)
  adText: () => null,      // () → Text für Moshes Anzeige (Geburtstagsanzeige) | null
  wrapped: () => [],       // (save) → zusätzliche Karten für „Rüther Wrapped“ [{ id, label, value, unit, note, face }] (js/silvester.js)
};

// CSS-Klassen einer Variante am Rahmen/Marker: Festlich und Party wie bisher, Monats-Varianten „x-skin x-<id> x-<id>-<rüther>“
// (css/jahr.css legt das Overlay über --skin-art, das echte Gesicht bleibt darunter)
export const skinClass = (skin, id = '') => (!skin ? '' : skin === 'fest' || skin === 'party' ? ` x-${skin}` : EXT.skins[skin] ? ` x-skin x-${skin}${id ? ` x-${skin}-${id}` : ''}` : '');
