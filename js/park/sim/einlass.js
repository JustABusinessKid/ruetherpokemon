// Einlass am Stahltor und Andrang am Spitzentag: die eine Stelle, aus der gaeste und leitung lesen.
// Der Auftrag (Kapitel 3) nennt 1.800 Personen je Stunde und zugleich 10.000 Gäste zur Mittagsspitze. Damit waren um 12 Uhr höchstens 5.906 im Park.
// Sebi am 29.12.2026: Der Einlass wird erhöht. Von 9 bis 12 Uhr braucht es rund 3.170 je Stunde; 3.600 lassen Luft, weil der Andrang nicht gleichmäßig kommt.
// Die drei Achsen bleiben, jede hat doppelt so viele Spuren.
export const EINLASS_JE_STUNDE = 3600;
// Spitzentag (Annahme): karten sind die Tageskarten, andrang ist, wie viel mehr Leute kämen, als es Karten gibt. Wetter und Ruf brauchen höchstens diesen Überhang auf,
// die Karten sind im Vorverkauf weg: Zum Listenpreis ist der Tag immer ausverkauft, erst ein höherer Eintritt senkt die Zahl.
// kurve: Anteil der Ankünfte bis zur Parkminute, bei Öffnung um 9 Uhr. Man kommt früh, weil mittags Schluss ist; danach nur noch wenige.
export const SPITZENTAG = { karten: 11000, andrang: 1.4, kurve: [[510, 0], [540, .06], [600, .37], [660, .68], [720, .915], [780, .93], [840, .95], [900, .975], [960, .99], [1020, 1]] };
export function anteilBis(kurve, x) { if (x <= kurve[0][0]) return 0; for (let i = 1; i < kurve.length; i++) { const [a, p] = kurve[i - 1], [b, q] = kurve[i]; if (x <= b) return p + (q - p) * (x - a) / (b - a); } return 1; }
