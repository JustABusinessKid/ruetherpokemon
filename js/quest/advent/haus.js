// v18: Missionen für haus (Datenform: docs/superpowers/specs/2026-12-10-v18-missions-authoring.md)
// Drei Ecken von Hildegards Haus: Wohnzimmer mit Flur und hinterem Gang (Tür 7), Küche mit Terrasse (Tür 14), Obergeschoss mit Balkon (Tür 24).
export default [
  // ---------- Tür 7: Mittagsruhe ----------
  // Links der Flur (Haustür unten, Kommode oben), in der Mitte das Wohnzimmer, unten der hintere Gang mit der Abstellecke.
  // Hildegard schläft im Sessel vor dem Fernseher, um sie herum knarzen die Dielen (k). Drei Kabel: Flur-Kommode, Abstellecke, neben dem Sessel.
  // Der Fernseher ist von links und rechts an der Wand entlang ohne Knarzen erreichbar; das Kabel am Sessel kostet genau einen Tritt.
  // Zwei Wege zur Abstellecke: durchs Wohnzimmer (Viktors Runde) oder durch den Gang (eine knarzende Schwelle).
  {
    id: 'mittagsruhe', name: 'Mittagsruhe', place: 'Hildegards Haus', theme: 'haus',
    timeMs: 210_000, nofight: true, mirror: false, exitLabel: 'Zocken',
    wake: { step: 0.22, decay: 0.025 },
    objective: { type: 'do', label: 'Kabel einstecken', art: 'q-kabel' },
    intro: 'Micha will die PS3 an Hildegards Fernseher anschließen: Stromkabel, HDMI-Kabel, Controller-Kabel. Hildegard hält davor im Sessel ihre Mittagsruhe, und in diesem Haus knarzt jede zweite Diele.',
    hint: 'Hol die drei Kabel einzeln und steck sie am Fernseher ein. Helle Dielen knarzen und füllen die Weck-Leiste: Tipp deinen Weg in kleinen Etappen an der Wand entlang. Viktor sucht derweil die Fernbedienung.',
    texts: {
      success: 'Bild da, Ton aus, Hildegard schnarcht. Nur noch die eine Runde.',
      fail: 'Die PS3 bleibt im Karton.',
      wake: 'Hildegard ist wach. „Mittagsruhe! Ich ruf deine Mutter an!“',
      time: 'Hildegard wacht von selbst auf, pünktlich zum Kaffee. Die Kabel hängen noch lose aus dem Fernseher.',
    },
    legend: {
      a: { art: 'q-kabel', name: 'Kommode: Stromkabel', gives: 'kabel', n: 1, ms: 2500, quiet: true, say: 'Strom hätten wir.' },
      b: { art: 'q-kabel', name: 'Abstellecke: HDMI-Kabel', gives: 'kabel', n: 1, ms: 2500, quiet: true, say: 'HDMI. Vergoldet, angeblich.' },
      c: { art: 'q-kabel', name: 'Am Sessel: Controller-Kabel', gives: 'kabel', n: 1, ms: 2500, quiet: true, say: 'Ganz, ganz leise …' },
      t: { art: 'q-tv', name: 'Fernseher', needs: 'kabel', goal: true, n: 3, ms: 3500, quiet: true, done: 'Steckt.' },
    },
    things: { kabel: { art: 'q-kabel', label: 'Kabel' } },
    layouts: [{
      id: 'wohnzimmer', name: 'Wohnzimmer', gate: [1, 8],
      map: [
        '##################',
        '#a..#....t.......#',
        '#...D............#',
        '#...#..kkkk...~..#',
        '#...#..kc~k......#',
        '#.~.#..kkkk......#',
        '#...#...~~~..~...#',
        '#...#............#',
        '#...###########D##',
        '#PP.D....k.......#',
        '#PP.#..~.k......b#',
        '##################',
      ],
      variants: [{
        id: 'mittag', name: 'Kurz nach dem Essen', desc: 'Hildegard schläft im Sessel. Viktor sucht die Fernbedienung, erst in der Flur-Kommode, dann hinter dem Sofa, dann hinten im Gang.',
        enemies: [
          { type: 'hildegard', at: [9, 4], dir: 270, sleeps: true },
          { type: 'viktor', at: [2, 3], dir: 270, talks: 6000, patrol: [[2, 3, 3500, 270], [7, 7], [13, 7, 2500], [12, 10, 3500, 0], [13, 7, 2500], [7, 7]] },
        ],
      }],
    }],
  },

  // ---------- Tür 14: Geheimzutat ----------
  // Die Küche: links der Flur mit dem Telefon, rechts die schmale Speisekammer, unten die verschneite Terrasse. Hildegard pendelt
  // zwischen Telefon (schaut 11 s weg, Takt) und Ofen (4 s mit dem Rücken zur Küche). Micha zockt am Küchentisch und sieht nur zwischendurch auf.
  // Drei Schüsseln: an der Arbeitsplatte neben der Flurtür, auf der Kochinsel vor Micha, in der Ecke unter dem Ofen.
  // Zwei Wege hinein: durch den Flur (hinter der Garderobe warten, bis sie telefoniert) oder über die Terrasse, auf der Viktor auslüftet.
  {
    id: 'geheimzutat', name: 'Geheimzutat', place: 'Hildegards Küche', theme: 'haus',
    timeMs: 210_000, nofight: true, mirror: false, exitLabel: 'Fertig',
    objective: { type: 'do', label: 'M&Ms in den Teig', art: 'q-schuessel' },
    intro: 'Hildegards Plätzchen schmecken seit vierzig Jahren gleich. Ramona findet: Da fehlt was. M&Ms zum Beispiel, die sind noch gut, erst seit 2019 abgelaufen. Drei Teigschüsseln stehen in der Küche, und Hildegard pendelt zwischen Ofen und Telefon.',
    hint: 'Solange Hildegard im Flur telefoniert, schaut sie nicht hin; der Balken über ihr zeigt, wie lange noch. Micha am Küchentisch sieht nur auf, wenn sein Balken rot ist. Rühr nicht direkt neben jemandem, das hört man.',
    texts: {
      success: 'Drei Schüsseln, dreimal Geheimzutat. Hildegard wundert sich später über die bunten Punkte und sagt dann, das sei schon immer ihr Rezept gewesen.',
      fail: 'Die Plätzchen schmecken wie immer.',
      time: 'Die Bleche sind im Ofen. Jetzt hilft auch keine Geheimzutat mehr.',
    },
    legend: {
      s: { art: 'q-schuessel', name: 'Teigschüssel', goal: true, ms: 3000, done: 'M&Ms drin!', say: 'Die sind noch gut.' },
      o: { art: 'q-oven', name: 'Ofen', n: 99, ms: 800, quiet: true, done: 'Die brauchen noch.' },
    },
    layouts: [{
      id: 'kueche', name: 'Küche', gate: [1, 8], outdoor: [[0, 8, 17, 11]],
      map: [
        '##################',
        '#...#.s........#.#',
        '#...#.........o#.#',
        '#...D..........#.#',
        '#...#.....s....D.#',
        '#~..#.~........#.#',
        '#...#.....~...s#.#',
        '##D#####D#########',
        '#................#',
        '#PP.~.......~....#',
        '#PP...........T..#',
        '##################',
      ],
      variants: [{
        id: 'backtag', name: 'Backtag', desc: 'Hildegard telefoniert im Flur mit der von nebenan und sieht zwischendurch nach dem Ofen. Micha sitzt mit der Konsole am Küchentisch. Viktor wurde zum Auslüften auf die Terrasse gestellt.',
        enemies: [
          // Takt: 18,4 s unterwegs (6,4 s hin, 4 s Ofen, 6,4 s zurück, Rest Luft), 11 s Telefonat. offset so, dass das erste Telefonat bei 11,2 s beginnt (dann steht sie am Telefon, egal wo sie startet).
          { type: 'hildegard', at: [2, 1], dir: 270, talks: 6000, takt: { a: 18_400, b: 11_000, dir: 270, offset: 7200 }, patrol: [[2, 1, 12_000, 270], [13, 2, 4000, 0]] },
          { type: 'micha', at: [10, 6], dir: 270, talks: 5000, takt: { a: 3500, b: 5500, dir: 270 } },
          { type: 'viktor', at: [7, 9], dir: 90, talks: 6000, patrol: [[7, 9, 2500, 90], [14, 9, 2500, 90]] },
        ],
      }],
    }],
  },

  // ---------- Tür 24: Wunschzettel ----------
  // Das Obergeschoss: oben der Balkon im Schnee, darunter Michas Zimmer, Gästezimmer und Schlafzimmer, dann der Flur, unten Treppenhaus,
  // Bad und Wäschekammer. Viktor steht im Flur vor dem Bad und schaut nach Westen, Norden, Osten, Norden, nie ins Bad. Im Flur kommt keiner
  // an ihm vorbei. Zwei Wege ins Schlafzimmer: der Umweg aus dem Gästezimmer über den Balkon (Ramona raucht dort) oder durchs Bad mit
  // seinen zwei Türen, hinter Viktors Rücken. Micha zockt in seinem Zimmer, Hildegard trägt Wäsche zwischen Schlafzimmer und Kammer.
  {
    id: 'wunschzettel', name: 'Wunschzettel', place: 'Hildegards Obergeschoss', theme: 'haus',
    timeMs: 240_000, nofight: true, mirror: false, exitLabel: 'Gute Nacht',
    objective: { type: 'do', label: 'Wunschzettel tauschen', art: 'q-zettel' },
    intro: 'Morgen ist Heiligabend, und auf den Wunschzetteln steht wieder nur Unsinn: Socken, ein Controller, ein Sale-Schild. Christian tauscht sie heimlich aus, auf allen dreien steht dann „Bitcoin“. Die Zettel liegen oben in den Zimmern, und im Flur steht Viktor vor dem Bad und erklärt, warum er da nicht reingeht.',
    hint: 'An Viktor kommt im Flur keiner vorbei. Aber ins Bad schaut er nie, und es hat zwei Türen. Der andere Weg führt aus dem Gästezimmer über den Balkon ins Schlafzimmer. Micha sieht nur auf, wenn sein Balken rot ist.',
    texts: {
      success: 'Dreimal „Bitcoin“ in Schönschrift, Plus 70 Prozent Vorfreude. Fehlen nur noch die Geschenke, und die liegen im Auto: Morgen ist Heiligabend bei Hildegard.',
      fail: 'Es gibt wieder Socken.',
      time: 'Hildegard sammelt die Wunschzettel ein, unverändert. Es gibt wieder Socken.',
    },
    legend: { z: { art: 'q-zettel', name: 'Wunschzettel', goal: true, ms: 4000, done: 'Getauscht!', say: 'Bitcoin. In Schönschrift.' } },
    layouts: [{
      id: 'obergeschoss', name: 'Obergeschoss', gate: [3, 10], outdoor: [[0, 0, 19, 1]],
      map: [
        '####################',
        '#TT..........~....T#',
        '########D#####D#####',
        '#z..~#......#......#',
        '#....#.~....#..~...#',
        '#....#....z.#.....z#',
        '##D####D########D###',
        '#..................#',
        '#.............~....#',
        '##D#####D###D###D###',
        '#PP..#.......#.....#',
        '#PP..#..~....#..~..#',
        '####################',
      ],
      variants: [{
        id: 'vorabend', name: 'Der Abend davor', desc: 'Alle sind oben. Micha zockt, Ramona raucht auf dem Balkon, Hildegard räumt Wäsche weg, und Viktor hält im Flur die Stellung: Er duscht nicht, aus Prinzip.',
        enemies: [
          { type: 'viktor', at: [10, 8], dir: 180, look: [180, 270, 0, 270], talks: 6000 },
          { type: 'micha', at: [4, 3], dir: 180, talks: 5000, takt: { a: 5000, b: 5500, dir: 180 } },
          { type: 'ramona', at: [10, 4], dir: 90, talks: 5000, patrol: [[10, 4, 6000, 90], [3, 1, 6000, 180]] },
          { type: 'hildegard', at: [17, 4], dir: 180, talks: 6000, patrol: [[17, 4, 6000, 180], [15, 10, 5000, 90]] },
        ],
      }],
    }],
  },
];
