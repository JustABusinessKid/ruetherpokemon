// Ibiza-Welt: Grundausstattung des Rahmens, als Paket „basis“ (das einzige ohne Kürzel vor den Kennungen).
// Hier steht das Urlaubsgefühl: sieben Größen, die sich gegenseitig beeinflussen, die Zustände daraus mit ihren Folgen für Bild, Ton,
// Tempo, Wartezeit und Fundglück, die Umwelt (Sonne, Regen, Flut), die Nacht (Kater) und drei Dinge, die mehrere Pakete brauchen.
// Pakete hängen eigene Größen, Zustände, Umwelt- und Nachtregeln genauso ein. Raten gelten je Urlaubsstunde, Werte laufen von 0 bis 100.
export default {
  id: 'basis',
  erstes: { gib: { handtuch: 1, zimmerkarte: 1 }, flag: { zimmer: 'wing-3000.zimmer-3102' } }, // das eigene Zimmer steht im Merker zimmer ('@zimmer')
  // Tageslicht und Himmel: Das Dach liegt unter freiem Himmel (Sonne, Regen wie draußen); Räume ohne Fenster bleiben vom Tageslicht unberührt
  orte: { 'dach-lobby': { frei: true }, personal: { licht: 0 }, kongress: { licht: 0.2 }, spa: { licht: 0.3 }, gym: { licht: 0.6 }, 'lobby-palace': { licht: 0.6 } },
  groessen: {
    // plus: Faktor auf Zuwachs (voller Magen bremst den Pegel, leerer treibt ihn) · morgen: Wert nach der Nacht · mitte/zug: pendelt zurück
    satt: { leib: true, name: 'Satt', start: 55, h: -7, morgen: 30 },
    pegel: { leib: true, name: 'Pegel', start: 0, h: -10, morgen: 0, plus: [{ wenn: { wert: { satt: 60 } }, mal: 0.7 }, { wenn: { wert: { satt: { bis: 25 } } }, mal: 1.4 }] },
    sonne: { leib: true, name: 'Sonne', start: 10, h: -2, morgen: v => v * 0.6, plus: [{ wenn: { wert: { 'strand-braun': [15, 44.99] } }, mal: 0.9 }, { wenn: { wert: { 'strand-braun': 45 } }, mal: 0.75 }] },
    erholung: { name: 'Erholung', start: 45, h: -1, morgen: (v, s) => v + (s.pakete.zimmer?.nacht?.ruhe ?? 40) - (s.werte.kater || 0) * 0.4 },
    laune: { name: 'Laune', start: 60, mitte: 55, zug: 2, morgen: v => 55 + (v - 55) * 0.4 },
    nass: { leib: true, name: 'Nass', start: 0, h: -45, morgen: 0 },
    kater: { leib: true, name: 'Kater', start: 0, h: -8 },
    // Wie sehr das Haus nach diesem einen sucht: steigt mit jeder Tat, die einer gesehen hat, vergeht langsam (Paket fahndung)
    fahndung: { leib: true, still: true /* steht erst im Tagebuch, wenn es sie gibt */, name: 'Fahndung', start: 0, h: -1.2, morgen: v => v * 0.75 },
  },
  zustaende: {
    // blick: so weit und so schnell sehen Wachen einen (kern.js blickVon)
    aufgefallen: { name: 'Aufgefallen', art: 'schlecht', wenn: { wert: { fahndung: [15, 39.99] } }, blick: 1.1, erklaert: 'Das Personal schaut zweimal hin. Vergeht, wenn eine Weile nichts mehr passiert.' },
    gesucht: { name: 'Gesucht', art: 'schlecht', wenn: { wert: { fahndung: [40, 69.99] } }, blick: 1.25, erklaert: 'An der Rezeption hängt dein Bild. Die Security erkennt dich. Verkleiden hilft, Zeit auch.', tagebuch: 'Gesucht. Mit Bild.' },
    grossfahndung: { name: 'Großfahndung', art: 'schlecht', wenn: { wert: { fahndung: 70 } }, blick: 1.5, erklaert: 'Alle Funkgeräte sagen deinen Namen. Falsch ausgesprochen, aber deinen.', tagebuch: 'Großfahndung. Im All-inclusive-Bereich.' },
    versteckt: { name: 'Versteckt', art: 'gut', blick: 0, erklaert: 'Keiner sieht dich, solange du dich nicht bewegst.' },
    hungrig: { name: 'Hungrig', art: 'schlecht', wenn: { wert: { satt: { bis: 20 } } }, wirkt: { laune: -6, erholung: -2 }, tagebuch: 'Der Magen knurrt lauter als die Animation.',
      sprueche: { alle: ['Wann gibt es Essen?'], hildegard: ['Junge, du musst was essen!'], christian: ['Das Buffet ist bezahlt. Jede Minute ohne Teller ist Verlust.'], viktor: ['Ich hab noch M&Ms. Von 2019.'] } },
    pappsatt: { name: 'Pappsatt', art: 'gut', wenn: { wert: { satt: 90 } }, wirkt: { erholung: 4 }, tempo: 0.85, mal: { pegel: 0.8 }, sprueche: { alle: ['Ich kann nicht mehr. Was gibt es zum Nachtisch?'] } },
    angeheitert: { name: 'Angeheitert', art: 'gut', wenn: { wert: { pegel: [25, 59.99] } }, wirkt: { laune: 5 }, sicht: { saett: 1.2 } },
    betrunken: { name: 'Betrunken', art: 'schlecht', wenn: { wert: { pegel: [60, 84.99] } }, staerke: { wert: 'pegel', von: 55, bis: 85 }, wirkt: { laune: 3, erholung: -3, satt: -3 },
      sicht: { schwank: 0.6, saett: 1.3, unscharf: 0.6 }, tipp: 0.8, tempo: 0.9, fund: 0.7, tagebuch: 'Ab dem dritten Glas schwankte die Karte.',
      sprueche: { alle: ['Die Karte schwankt. Nicht ich.'], christian: ['Plus 70 Prozent. Mindestens.'], hildegard: ['Jetzt ist aber gut.'] } },
    voll: { name: 'Voll', art: 'schlecht', wenn: { wert: { pegel: 85 } }, wirkt: { laune: -4, erholung: -6 }, sicht: { schwank: 1, unscharf: 1.4, saett: 1.4, farbton: 12 }, klang: { dumpf: 0.5 },
      tipp: 1.6, tempo: 0.7, fund: 0.4, warte: 1.5, tagebuch: 'Filmriss in Sichtweite.', sprueche: { alle: ['Wer hat den Boden schräg gebaut?'] } },
    sonnenbrand: { name: 'Sonnenbrand', art: 'schlecht', wenn: { wert: { sonne: 75 } }, wirkt: { laune: -5, erholung: -4 }, sicht: { rot: 1 }, tagebuch: 'Sonnenbrand. Farbton: englisch.',
      sprueche: { alle: ['Ich bin nicht rot. Das ist Urlaub.'], hildegard: ['Hab ich nicht gesagt: eincremen!'] } },
    erholt: { name: 'Erholt', art: 'gut', wenn: { wert: { erholung: 75 } }, wirkt: { laune: 3 }, warte: 0.8, fund: 1.2, sprueche: { alle: ['So könnte es bleiben.'] } },
    urlaubsreif: { name: 'Urlaubsreif', art: 'schlecht', wenn: { wert: { erholung: { bis: 15 } } }, wirkt: { laune: -4 }, tempo: 0.9, sprueche: { alle: ['Ich brauche Urlaub vom Urlaub.'] } },
    gutdrauf: { name: 'Gut drauf', art: 'gut', wenn: { wert: { laune: 80 } }, fund: 1.15, sicht: { saett: 1.1, hell: 1.04 } },
    mies: { name: 'Mies drauf', art: 'schlecht', wenn: { wert: { laune: { bis: 20 } } }, warte: 1.3, sicht: { saett: 0.7 } },
    nass: { name: 'Nass', art: 'schlecht', wenn: { wert: { nass: 40 } }, wirkt: { laune: -2 }, sprueche: { alle: ['Alles klamm.'], viktor: ['Wasser. Überall Wasser.'] } },
    verkatert: { name: 'Verkatert', art: 'schlecht', wenn: { wert: { kater: 30 } }, staerke: { wert: 'kater', von: 25, bis: 70 }, wirkt: { laune: -6, erholung: -3 },
      sicht: { hell: 1.25, saett: 0.55, kontrast: 1.15 }, klang: { dumpf: 0.8 }, tempo: 0.85, tagebuch: 'Der Morgen danach.',
      sprueche: { alle: ['Nie wieder. Bis heute Abend.'], christian: ['Der Kurs von gestern Abend war besser.'] } },
  },
  umwelt: [
    { wenn: { draussen: true, wetter: 'schoen', zeit: ['10:00', '18:00'] }, wirkt: { nass: -60 } },
    { wenn: { draussen: true, schatten: false, wetter: 'schoen', zeit: ['10:00', '18:00'] }, wirkt: { sonne: 9 } },
    { wenn: { draussen: true, schatten: false, wetter: 'schoen', zeit: ['12:00', '16:00'] }, wirkt: { sonne: 6 } },
    { wenn: { draussen: true, schatten: false, wetter: 'regen' }, wirkt: { nass: 300 } },
    { wenn: { draussen: true, wetter: 'flut' }, wirkt: { nass: 200, laune: -3 } },
  ],
  nacht: [
    { wenn: { max: { pegel: 60 } }, wirkung: { setze: { kater: k => (k.s.heute.max.pegel - 40) * 1.2 } } },
  ],
  dinge: {
    dosenbier: { name: 'Dosenbier', text: 'Lauwarm. Unter Engländern eine Währung.', stapel: 12, zeichen: 'dose', benutzen: { wirkung: { pegel: 14, laune: 4, zaehle: 'dosenbier', dauert: 10 }, sagt: 'Zisch.' } },
    handtuch: { name: 'Handtuch', text: 'Reserviert alles, worauf es liegt. Trocknet auch ab.', stapel: 3, zeichen: 'tuch', benutzen: { bleibt: true, wenn: { wert: { nass: 10 } }, sperre: 'Trocken. Trockener wird es nicht.', wirkung: { nass: -100, dauert: 2 }, sagt: 'Einmal rubbeln, fertig. Trocken bis auf die Ohren.' } },
    zimmerkarte: { name: 'Zimmerkarte', text: 'Öffnet das eigene Zimmer. Geht gern verloren.', stapel: 1, zeichen: 'karte' },
  },
};
