# Ibiza-Welt, Paket „fahndung“: Übergabe

Punkte 1 (Fahndung im ganzen Resort), 6 (Phantombild), 19 (Verhör, Strafe, Gegenüberstellung). Stand je Rüther, gespeichert in `pakete.fahndung` (Aufbau in `stand.js`).

| Datei | Inhalt |
|---|---|
| `js/ibiza/fahndung/index.js` | setzt die Teile zusammen, hängt die Bildschicht ein, `on.*` |
| `js/ibiza/fahndung/stand.js` | Kennungen, `clean`, Verkleidung, offene Akte, das Kleingedruckte (alle Wege zum Senken) |
| `js/ibiza/fahndung/suche.js` | Wachen ab 40 und 70, Blicke und Anrufe des Personals, Entschuldigen, falsche Spur, Türen |
| `js/ibiza/fahndung/chef.js` | Señora Falcó (leitet die Security), Punkte im Security-Büro und in der Direktion |
| `js/ibiza/fahndung/bild.js`, `phantom.js` | Aushang an vier Orten; `verzerre()` macht zur Laufzeit aus `sprites/<id>.png` das Phantombild |
| `js/ibiza/fahndung/reihe.js` | Gegenüberstellung vor der Rezeption |
| `js/ibiza/fahndung/verhoer.js` | Antwort auf `on.gefasst`: Verhör, Urteil, Arrest, Flucht, Sozialstunden, Bank, Gedächtnis |
| `js/ibiza/fahndung/verstecke.js` | 88 Verstecke, 49 umwerfbare Dinge (alle `jagd: true`), dazu der Fluchtwagen |
| `js/ibiza/fahndung/schicht.js` | Zeichen auf der Flucht, kleine Plakate, Figuren in Reihe und Vernehmungszimmer |
| `art/ibiza-welt/fahndung/bilder.py` | 15 Bilder; `art/ibiza-welt/entdecken/motive.py` drei neue Fotomotive |
| `test/ibiza-welt/fahndung-{suche,verhoer}.test.mjs` | Tests, der letzte spielt den ganzen Weg |

## Ablauf

1. **Fahndung** (`fahndung`, 0 bis 100 je Rüther): ab 15 schaut das Personal zweimal hin, Bedienung dauert 1,45-mal so lang, `dona-palazzo` und `first-wine` sind „voll“;
   ab 40 rennt jede Security (Tag `security`), die einen sieht, und `xtra-time`, `nassau`, `sa-prunera` winken ab; ab 70 kommen drei. Personal ohne Uniform telefoniert ab 40:
   Wer nach vier Urlaubsminuten noch dort steht, wird gejagt. La Sal bleibt immer offen.
2. **Ruhe:** nach jeder Jagd 20 Urlaubsminuten Atempause (nach dem Fassen 15). Auch verkleidet, versteckt, mit falscher Spur, bei Fehlalarm, in Haft und während der Sozialstunden rennt keiner los.
3. **Senken:** umziehen, Kittel oder Hut mit Sonnenbrille · sich entschuldigen (je Person einmal am Tag) · Zeit (im eigenen Zimmer und im Versteck schneller) · einen anderen
   verdächtig machen · Plakat abreißen, bemalen, Nase bemängeln · Akte mitnehmen und wegwerfen, Stempel, Beweismittel aufessen · freiwillige Sozialstunden. Steht unter jedem Plakat.
4. **Gefasst:** `diebesgut` ist weg, sonst nichts (eingezogen erst bei der Ankunft: In `on.gefasst` sehen andere Pakete noch, was man dabeihatte). Verhör in `personal.vernehmung` mit der wirklichen Akte. Zu zweit: schweigen, verpfeifen oder alles auf sich nehmen; ob der andere redet,
   hängt an Charakter, `ruf.familie` und früheren Verhören. Allein: Bluff. Urteil nach Punkten: Ermahnung, Kaution (am Morgen zurück, wenn keiner auffällt), Sozialstunden,
   Bank (jede Runde eine Wahl) oder „zur Toilette“ und im Wäschewagen hinaus.
5. **Nicht dabei gewesen:** Wer gefasst wird, während man andere steuert, sitzt höchstens 24 Urlaubsminuten (zwei echte Minuten) auf der Bank in `personal.security`. Gesicht antippen: hingehen, zahlen, ablenken.

## Kennungen für andere Pakete

| Kennung | Bedeutung |
|---|---|
| Merker `fahndung-haft` | wer gerade sitzt, mit Komma (`viktor,micha`); fehlt, wenn keiner sitzt |
| Zustände `fahndung-gewahrsam`, `-kaution`, `-sozialdienst` | in Haft · auf Kaution frei · Sozialstunden offen |
| Zustände `fahndung-atempause`, `-verkleidet`, `-falsche-spur`, `-fehlalarm` | solange jagt einen keiner; per Wirkung `zustand: { 'fahndung-falsche-spur': 60 }` setzbar (außer `-verkleidet`) |
| Zustand `fahndung-blinde-kamera` | Monitorwand sieht nichts |
| Aktivität `fahndung-sozialstunden` · Ereignis `fahndung-gegenueberstellung` (Di, Fr 16:00, auch per `loese`) | |
| Dinge `fahndung-weste` (Tag `kittel`, `diebesgut`), `fahndung-akte`, `fahndung-steckbrief` | |
| Figur `fahndung-falco` | Señora Falcó |
| Zähler `fahndung-gejagt`, `-festnahme`, `-geflohen`, `-befreit`, `-verpfiffen`, `-sozialstunde`, `-umgeworfen`, `-versteckt` | |
| Feld `verraet: <Felder>` an einem Zustand (verfolgung.js) | wer so nah sucht, findet auch Versteckte |
| `male(canvas)` an der Quelle eines Gesprächs (ui.js) | malt das Bild im Blatt selbst |
| Feld `ort` an einem Ereignis (uhr.js) | steht als Ort im Programm |

`safe` in `personal.direktion` ist frei (Paket `coup`). Gibt es `fahrt-waeschewagen`, steigt man bei der Flucht dort ein, sonst rollt der Wagen in den Zimmerflügel 3000.
Eigene Jagden anderer Pakete enden ohne weiteres Zutun im Verhör; Ausnahme ist der Grund `WEGGERANNT` (`entdecken/ecken.js`), solange die Fahndung unter 40 liegt.

## Ausprobieren

```js
__welt.stelle({ zeit: '11:00', tag: 'mi' });
__welt.tun({ wirkung: { fahndung: 50 } });               // gesucht; nach einer Urlaubsminute hängt das Plakat an der Rezeption
__welt.tun({ wirkung: { festnahme: 'Test' } });          // ins Vernehmungszimmer
__welt.tun({ wirkung: { loese: 'fahndung-gegenueberstellung' } });
__welt.tun({ wirkung: { jagd: { von: ['security'], grund: 'Test' } } }); // Zeichen der Verstecke und Hindernisse
```

## Ausgedacht

Señora Falcó, ihre Pistazien und Zeichnungen, Herr Petersen (Zeuge; auf der Karte steht dafür die Figur `gaeste-rentner`), der Engländer auf der Bank, alle Texte und Preise.
