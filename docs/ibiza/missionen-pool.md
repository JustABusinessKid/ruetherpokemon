# Ibiza-Welt, Missionsgruppe „pool“: Übergabe

Drei Missionen auf den gebackenen Karten der Welt. Code `js/ibiza/missionen/pool.js` (Startpunkte, Wirkung, Folgen in der Welt) und
`js/ibiza/missionen/pool/` (`liegen.js`, `sauna.js`, `masterclass.js`, `figuren.js`, `gemeinsam.js`), Grafik
`art/ibiza-welt/missionen/pool/zeichne.py`, Tests `test/ibiza-welt/missionen-pool-*.test.mjs`.

| Mission | Start | Bedingung | Eigene Mechanik | Varianten |
|---|---|---|---|---|
| `iw-liegenkrieg` „Liegen-Krieg“ | `missionen-liegenkrieg`, draußen 58/109 am Pool Palace | 07:00–18:00, `wetter: 'schoen'` | Tauziehen um acht Liegen, Zählung nach 5:00 (fünf reichen, alle acht beenden sofort). Auffällig ist nur, wer tauscht oder ein fremdes Handtuch trägt, und nur für dessen Besitzer und den Poolboy | `handtuchtrupp`, `laenderspiel` |
| `iw-sauna` „Duschpflicht vor der Sauna“ (Viktor solo) | `missionen-sauna`, `spa.empfang` 6/21 | 09:00–20:00 | Blickkegel = Wasserstrahl, Leiste „Geduscht“, Wärme trocknet, drei Aufgüsse mit Zutaten aus dem ganzen Spa, danach lockt der Gong alle an | `vormittag`, `grundreinigung` |
| `iw-masterclass` „Masterclass Ibiza“ | `missionen-masterclass`, `kongress.foyer` 19/16 | 10:00–19:00 | Gefolge im Gänsemarsch (Kegelclub und Reisegruppe jedem, Damen dem Kuchen, Engländer dem Bier), zwölf Leute in den Saal, dann die Durchsage am Pult; Uhr der Unterschriften | `ausgebucht`, `kaffeepause` |

Kleinere Reisegruppen: langsameres Nachlegen (`WENIGE`), mehr Zeit (`ZEIT`), weniger Closer (`gruppe` am Gegner).
Stellschrauben: `nachlegen` je Variante (Liegen), `STRAHL` und `meter.decay` (Sauna), `oven`, `GREIF`, `BERATEN` (Masterclass).

## Merker und Dinge für andere Pakete

- `missionen-pool-koenig`, `missionen-sauna-trocken`, `missionen-masterclass-voll` (nach dem ersten Erfolg `true`).
- Dinge `missionen-blumentuch` (Hand, sichtbar), `missionen-kugelschreiber` (benutzbar).
- Tagesmerker (`einmal`): `missionen-stammplatz`, `missionen-schild`, `missionen-warteliste`.
- Danach in der Welt: fünf Rüther-Handtücher und das Stammplatz-Schild am Pool, neues Schild vor der Sauna, Banner „Ausverkauft“.
- Ruf: Liegen familie +4, englaender −3, personal +1 · Sauna familie +2, personal −3 · Masterclass familie +3, englaender +3, personal +2
  (gilt wie im Rahmen auch bei jeder Wiederholung).

## Änderungen an gemeinsamen Dateien (Blöcke `ibiza:missionen`)

- `js/quest/engine.js` (4): `mission.eigen = { schritt, sieht, wurf }`, damit eine Mission ihre Mechanik selbst mitbringt, dazu Werkzeug `EIGEN`
  und `objBild` (Legende `fertig` = Bild, sobald erledigt). Wurfsachen tragen in `st.pending` jetzt ihren Namen (`thing`).
- `js/quest/view.js` (2): zeichnet `objBild`; mit `mission.lesen` bleibt der Schlusstext so lange stehen, wie man zum Lesen braucht
  (Ibiza-Missionen haben keinen Ergebnis-Screen, der Text stand nur 3,4 s).
- `js/ibiza/missionen/buehne.js`: setzt `lesen: true` für alle Ibiza-Missionen.
- Liste in `test/ibiza-welt/rahmen.test.mjs` ergänzt; andere Missionsgruppen erhöhen dieselben Zähler (Konflikt beim Zusammenführen).

## Offen

- Von Hand gespielt mit taktischer Pause und Schrittbefehlen über die Debug-Schnittstelle, nicht in Echtzeit mit dem Finger.
- `sw.js` ist nicht neu erzeugt.
