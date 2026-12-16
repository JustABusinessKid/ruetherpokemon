# Werkzeuge für die Vorlagen (laufen im Scratchpad, nicht hier)

Diese Skripte erzeugen und lesen die Vorlagenbilder (Orthofoto, Draufsichten der Rundgänge). Die Bilder selbst kommen nie ins Repo.
Zum Benutzen in einen Arbeitsordner kopieren, der `sat19.txt` (Kachelrahmen: Zoom, x0, y0, nx, ny) enthält; die Pfade am Dateianfang
zeigen auf `tools/ibiza`.

- `pnoa.py` holt das PNOA-Orthofoto (IGN España, CC BY 4.0) im Kachelraster Zoom 20 → `sat20.png`, `sat20.txt`.
- `frame1.py` Kartenrahmen ↔ Orthofoto; `air.py X Y W H ppm bild.jpg` Ausschnitt mit Meterraster; `cmp2.py` Render neben Orthofoto;
  `doors.py` jetzige Türen über dem Orthofoto.
- `par.py` weiße Sonnenschirme erkennen → `par.json` (nach `data/parasols.json` kopieren); braucht `pnoa8.png` (Rahmen mit 8 px/m).
- `roof2.py` Dachmaterial je Gebäude → `data/roof.png`; braucht `pnoa4/sat4.png` (Rahmen mit 4 px/m).
- `fpgrid.py` Feldraster über eine Rundgang-Draufsicht; `mpplot.py` Standpunkte und Blickrichtungen der Rundgang-Standbilder.
