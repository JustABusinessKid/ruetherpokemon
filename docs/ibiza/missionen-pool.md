# Ibiza-Welt, Missionsgruppe „pool“: Übergabe

> **Zusammengeführt:** Stellen, Haken (`mission.regie`), Merker und offene Punkte stehen aktuell in `docs/ibiza-welt.md`, Abschnitt „Missionen“. Dieser Text beschreibt den Stand davor.

Drei Missionen auf den gebackenen Karten der Welt. Code `js/ibiza/missionen/pool.js` (Startpunkte, Wirkung, Folgen in der Welt) und
`js/ibiza/missionen/pool/` (`liegen.js`, `sauna.js`, `masterclass.js`, `figuren.js`, `gemeinsam.js`), Grafik
`art/ibiza-welt/missionen/pool/zeichne.py`, Tests `test/ibiza-welt/missionen-pool-*.test.mjs`.

| Mission | Start | Bedingung | Eigene Mechanik | Varianten |
|---|---|---|---|---|
| `iw-liegenkrieg` „Liegen-Krieg“ | `missionen-liegenkrieg`, draußen 58/109 am Pool Palace | 07:00–18:00, `wetter: 'schoen'` | Tauziehen um acht Liegen, Zählung nach 5:00 (fünf reichen). Ab sechs gehaltenen Liegen steht die Bar auf und legt nach, bis nur noch fünf gehalten sind; alle acht gewinnen vorzeitig, wenn sie 20 s gehalten werden. Auffällig ist nur, wer tauscht oder ein fremdes Handtuch trägt, und nur für dessen Besitzer; der Poolboy achtet nur aufs Tragen | `handtuchtrupp`, `laenderspiel` |
| `iw-sauna` „Duschpflicht vor der Sauna“ (Viktor solo) | `missionen-sauna`, `spa.empfang` 6/21 | 09:00–20:00 | Blickkegel = Wasserstrahl, Leiste „Geduscht“, Wärme trocknet, drei Aufgüsse mit Zutaten aus dem ganzen Spa, danach lockt der Gong alle an | `vormittag`, `grundreinigung` |
| `iw-masterclass` „Masterclass Ibiza“ | `missionen-masterclass`, `kongress.foyer` 19/16 | 10:00–19:00 | Gefolge im Gänsemarsch (Kegelclub und Reisegruppe jedem, Damen dem Kuchen, Engländer dem Bier), zwölf Leute in den Saal, dann die Durchsage am Pult; Uhr der Unterschriften. Ab neun Leuten dreht es sich um: Moshe zieht selbst los und folgt dem nächsten Rüther, sein Megafon hängt ihm alle Leute an die Kette, die Closer halten sich raus; man läuft vor ihm her und zurück in den Saal | `ausgebucht`, `kaffeepause` |

Teamgröße: langsameres Nachlegen (`WENIGE`), so viele Bar-Engländer wie Rüther (`bar` am Gegner), mehr Zeit (`ZEIT`), weniger Closer (`gruppe` am Gegner).
Stellschrauben: `nachlegen` je Variante, `ALARM_AB`, `ALARM_AUS`, `ALARM_PAUSE`, `HALTEN` (Liegen), `STRAHL` und `meter.decay` (Sauna), `oven`, `GREIF`, `BERATEN`, dazu `LOCKER`, `MEGA`, `KOEDER`, `M_TEMPO` für den Schlussteil (Masterclass).

## Merker und Dinge für andere Pakete

- `missionen-pool-koenig`, `missionen-sauna-trocken`, `missionen-masterclass-voll` (nach dem ersten Erfolg `true`).
- Dinge `missionen-blumentuch` (Hand, sichtbar), `missionen-kugelschreiber` (benutzbar).
- Tagesmerker (`einmal`): `missionen-stammplatz`, `missionen-schild`, `missionen-warteliste`.
- Danach in der Welt: fünf Rüther-Handtücher und das Stammplatz-Schild am Pool, neues Schild vor der Sauna, Banner „Ausverkauft“.
- Ruf: Liegen familie +4, englaender −3, personal +1 · Sauna familie +2, personal −3 · Masterclass familie +3, englaender +3, personal +2
  (gilt wie im Rahmen auch bei jeder Wiederholung).

## Änderungen an gemeinsamen Dateien (Blöcke `ibiza:missionen`)

- `js/quest/engine.js` (5): `mission.eigen = { schritt, sieht, wurf, offen }`, damit eine Mission ihre Mechanik selbst mitbringt, dazu Werkzeug `EIGEN`
  und `objBild` (Legende `fertig` = Bild, sobald erledigt). Wurfsachen tragen in `st.pending` jetzt ihren Namen (`thing`).
  `offen(st)` → true heißt: Ziel erreicht, zählt aber noch nicht (Liegen: erst 20 s halten).
- `js/quest/view.js` (2): zeichnet `objBild`; mit `mission.lesen` bleibt der Schlusstext so lange stehen, wie man zum Lesen braucht
  (Ibiza-Missionen haben keinen Ergebnis-Screen, der Text stand nur 3,4 s).
- `js/ibiza/missionen/buehne.js`: setzt `lesen: true` für alle Ibiza-Missionen.
- Liste in `test/ibiza-welt/rahmen.test.mjs` ergänzt; andere Missionsgruppen erhöhen dieselben Zähler (Konflikt beim Zusammenführen).

## Gespielte Zeiten (Spielzeit, von Hand, drei Rüther, Sauna solo)

| Mission | Variante | Ergebnis | Zeit |
|---|---|---|---|
| Liegen-Krieg | `handtuchtrupp` | Sieg, 5 von 8, zwischendurch 7 | 300 s |
| Liegen-Krieg | `laenderspiel` | Sieg, 5 von 8, zwischendurch 7 | 300 s |
| Sauna | `vormittag` | Sieg, Leiste bis 64 %, dritter Anlauf | 267 s |
| Sauna | `grundreinigung` | Sieg, Leiste bis 63 % | 411 s |
| Masterclass | `ausgebucht` | Sieg, letzte drei Plätze 96 s, davon 35 s Leerlauf (Moshe außer Reichweite) | 200 s |
| Masterclass | `kaffeepause` | Sieg, letzte drei Plätze 57 s | 225 s |

## Offen

- Masterclass bleibt unter vier Minuten, und wer im Schlussteil Moshe abhängt (über 7 Felder), steht: Er wartet, bis jemand zurückkommt.
- Mit einem oder zwei Rüthern sind Liegen-Krieg und Masterclass nur mit Bots gespielt, nicht von Hand.
- Von Hand gespielt mit taktischer Pause und Schrittbefehlen über die Debug-Schnittstelle, nicht in Echtzeit mit dem Finger.
- `sw.js` ist nicht neu erzeugt.

## Nachtrag 23.12.2026: Die Sauna endet

Der Ofen ist die Uhr: `GLUT` in `pool/sauna.js` (3:30, nach dem ersten Aufguss 3:00, nach dem zweiten 2:00). Jeder Aufguss legt nach, bei 60, 30 und 10 Sekunden
sagt es jemand, nach dem zweiten ruft der Saunameister „Feierabend!“. Geht die Glut aus, ist die Mission verloren; Nichtstun endet nach 3:30. Die gespielten
Zeiten oben stammen von davor. Briefing und Regeln aller Missionen: `missionen/briefing.js`.

## Nachtrag 23.12.2026: Verständlich

Führung aller Missionen: `missionen-fuehrung.md`. Geänderte Regeln (gehen den Angaben oben vor):

- **Liegen-Krieg:** 360 s, Halbzeit bei 180 s, `nachlegen` 150 s, `laenderspiel` 210 s. Fünf Liegen 25 s gehalten gewinnen sofort. Besitzer haben nach dem Festquatschen 60 s genug, der Animateur kommt einmal.
- **Sauna:** Die erste volle Leiste ist nur eine Verwarnung, jeder Aufguss löscht sie. Schwächere Schläuche, Duschen und Sprinkler (0,18); ab 60 % führt die Spur zum nächsten warmen Ort. Hildegard und Putzkraft haben 40 s genug.
- **Masterclass:** Eine Gruppe nach der anderen. Kommt einer mit, kommt die ganze Gruppe (6 Felder); Beratene laufen danach wieder nach, abgehängt wird erst ab 7 Feldern und 4 s.
  Closer achten nur auf Rüthers mit Gefolge. Moshe geht mit 2 Feldern je Sekunde; hat er genug an der Kette oder niemanden mehr einzusammeln, bringt er sie selbst in den Saal.
  Ofen 330 s. „Offen“ oben (steht still, wenn man ihn abhängt) gilt nicht mehr.
