# Auftrag an die Monats-Agenten

Du baust eine Hälfte eines Monats aus dem Jahresplan 2027 von „Rüther GO“. Das Fundament (Monats-Rahmen und gemeinsame
Mechaniken) steht. Gleichzeitig mit dir arbeiten 19 weitere Agenten, jeder in einem eigenen Git-Worktree: dein Partner an der
anderen Hälfte desselben Monats, die übrigen an den anderen Monaten. Deine Rolle (A oder B) und dein Monat stehen in deinem
Auftragstext.

## Lesen, in dieser Reihenfolge

1. `docs/jahr-2027.md` vollständig: Regeln, Technik, beide Fundament-Abschnitte (alle Erweiterungspunkte und Bausteine mit
   Datenform), „Feste Kennungen“, „Wem welche Datei gehört“.
2. Den Plan deines Monats: die in deinem Auftragstext genannten Absätze in
   `C:\Users\Sebi\.claude\projects\D--GPTDev-ruetherpokemon\memory\project-ruether-go-next-content.md`, dazu
   `docs/jahr/<monat>-plan.md` (wörtliche Auszüge aus dem Gespräch mit Sebi; es gilt, was dort unter „Zuletzt gilt“ steht, und
   was dort als abgelehnt steht, wird nicht gebaut). Dazu die Notizen im selben Memory-Ordner (`MEMORY.md` ist das Verzeichnis),
   vor allem `project-ruether-go.md`, `feedback-humor-real-faces.md`, `project-ruether-go-kraemers.md` (als Beispiel für Ton und
   Arbeitsweise bei Missionen).
3. Das vollständige Beispiel `test/jahr/probe/missionen.js` und `test/jahr/probe/welt.js` mit `test/jahr/probemonat.test.mjs`.
4. Für Missionen: `js/quest/kraemer-missions.js` (Raum-Baukasten `plan()`, große Karten, Ketten, Ablenkungen, Fundstücke,
   Varianten, Speicherpunkte) und `test/kraemer-missions.test.mjs` (Karten-Prüfung und Durchlauf).

## Was „fertig“ heißt

Jeder Punkt des Monatsplans, der in deine Hälfte fällt, ist vollständig gebaut: mit allen genannten Namen, Terminen, Figuren,
Attacken, Leveln, Regeln, Zahlen, Belohnungen und Erfolgen. Keine Platzhalter, keine TODOs, nichts „für später“. Wo der Plan ein
Detail offen lässt (die Plan-Auszüge listen das unter „nicht gefunden“), entscheidest du im Sinn des Plans und der Projektregeln
und nennst die Entscheidung im Bericht als deine.

- **Agent A (Missionen):** jede im Plan genannte Mission mit Schauplatz, Besetzung, Ziel, Hindernissen, Termin und Belohnung;
  die Kapitel- und Event-Struktur des Monats (Reihenfolge, Freischaltung, Abschlussbelohnung); Gegnertypen, Farbpaletten und
  Kachelmaler, Gegenstände, Event-Fähigkeiten; im Dezember der Adventskalender Jahr 2. Missionen sollen Spaß machen, nicht nur
  lösbar sein: sinnvolle Deckung, mehr als ein Weg, eine Ablenkung oder ein Zeitfenster, Fundstücke mit Spruch, mindestens zwei
  Varianten je Karte, bei großen Karten Speicherpunkte. Sprüche im Ton der echten Personen (Notizen im Memory-Ordner).
- **Agent B (Welt):** alles andere aus dem Plan: Arenen und Bosse mit jeder genannten Attacke, Wut, Level-Namen und
  Rüther-Regel; das System des Monats mit Screen, Spielstand und Online-Welt; Varianten und Kostüme als Overlay über dem echten
  Gesicht mit Spawn-Anteil und Dex-Zeile; Deko, Stops-Tausch, Spawn-Regeln, Shop-Einträge, Preisregeln, Sprüche; Erfolge;
  Charter-Ziele; Geburtstag, Sperren und Stärkungen als Daten; Beitrag zum Jahresrückblick (`wrapped`).
- Was das Fundament schon fertig liefert, baust du nicht noch einmal: BTC-Kurs mit allen Effekten, Charter-Flug,
  Geburtstags-Ablauf, die Figuren Stefan, Mutter und Vater Rubbert, Teller-Mechanik, Sperren und Stärkungen. Du lieferst dafür
  nur die Daten deines Monats.

## Zusammenarbeit mit dem Partner

Ihr teilt euch keine Datei und wartet nicht aufeinander. Was du vom Partner brauchst (Missions-ids, Varianten-ids,
Inventar-Namen, Arena-ids), nimmst du aus der Tabelle „Feste Kennungen“ in `docs/jahr-2027.md`. Brauchst du eine Kennung, die dort
fehlt, bilde sie nach dem dort beschriebenen Muster und nenne sie ganz oben in deiner Übergabe unter „Annahmen über den Partner“.
Dein Code darf nicht abstürzen, wenn die Hälfte des Partners noch der leere Stub ist.

## Grenzen

- Nur deine Dateien laut „Wem welche Datei gehört“. Gemeinsame Dateien nur über den dort beschriebenen Notausgang, und nur, wenn
  es mit den Bausteinen wirklich nicht geht. `sw.js` nicht committen. `docs/jahr-2027.md` nicht ändern.
- Keine Browser-Werkzeuge, kein Vorschau-Server, kein eigener Webserver: Zwanzig Agenten teilen sich eine Maschine und einen
  Browser. Die Browser-Prüfung macht der Hauptagent nach dem Zusammenführen. Du prüfst mit Tests.
- Grafik: Skript mit Pillow in deinem `art/jahr/<monat>/<a|b>/`, PNGs dort ablegen und committen. Sieh dir jedes neue Bild an
  (als Kontaktbogen in dein Arbeitsverzeichnis rendern und mit dem Read-Werkzeug öffnen; den Kontaktbogen nicht committen).
- Kein Push, kein Branch-Wechsel, keine Arbeit außerhalb deines Worktrees.

## Prüfen

- Laufend: `node --test "test/jahr/<monat>-<a|b>-*.test.mjs"` und `node --test "test/jahr/*.test.mjs"`.
- Genau einmal am Ende: `node --test "test/*.test.mjs" "test/jahr/*.test.mjs"`. Reißt dabei nur ein Zeittest „Leistung …“ in
  `test/quest.test.mjs`, prüfe ihn einzeln nach (die Maschine ist ausgelastet) und nenne es im Bericht.
- Pflicht für A: Karten-Prüfung aller Varianten und je Mission und Variante ein Durchlauf mit der echten Engine bis zum Erfolg;
  dazu Tests für Termine, Freischaltung und Belohnungen.
- Pflicht für B: jeder Boss kämpft bis zum Sieg und bis zur Niederlage, jede Attacke und Regel hat einen Test, der ihre Wirkung
  zeigt; System-Logik mit Tests für Spielstand, Zeit, Grenzfälle und kaputte Stände; Online-Arten mit signierten Nachrichten
  durch die echte Zusammenführung; Zeitfenster (vorher unsichtbar, im Fenster da, danach laut Plan).

## Abschluss

1. Übergabe in `docs/jahr/<monat>-<a|b>.md`: „Annahmen über den Partner“, was gebaut ist (je Planpunkt Datei und Kennung),
   eigene Entscheidungen, jeder Notausgang-Block mit Datei, Zeilen und Grund, was im Browser angesehen werden muss (genaue
   Schritte mit `?debug=1&date=…`), was ungeprüft ist.
2. Ein Commit in deinem Worktree, Nachricht auf Deutsch, letzte Zeile `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
3. Bericht als letzte Nachricht an den Hauptagenten: der Branch-Name und Commit, die Liste aller Planpunkte deiner Hälfte mit
   „gebaut in … / geprüft durch …“, eigene Entscheidungen, Notausgang-Blöcke, Ungeprüftes. Nichts als fertig melden, was nicht
   belegt ist.
