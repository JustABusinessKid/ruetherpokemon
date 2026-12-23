// Ostern und Frühjahrsputz (2027-03-26 bis 2027-04-30): die Missionen des Monats. Gehört Agent A (Missionen).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Karten und Texte: a/ostern.js (Teil 1), a/putz.js (Teil 2).
import { A } from './a/plan.js';
import ostern from './a/ostern.js';
import putz from './a/putz.js';

const INK = '#1E2A22';
const inRects = (rects, x, y) => (rects || []).some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
// Kachelmaler (16×16 Kunst-Pixel je Kachel, K.px(g, farbe, x, y, w, h)). T = feste Deko des Schauplatzes.
const palette = (g, t, st, x, y, K) => { // Palette mit zwei Röhrenmonitoren
  K.px(g, INK, 1, 11, 14, 4); K.px(g, '#8a5d36', 2, 12, 12, 2); K.px(g, '#5a3a1e', 2, 14, 2, 1); K.px(g, '#5a3a1e', 7, 14, 2, 1); K.px(g, '#5a3a1e', 12, 14, 2, 1);
  for (const mx of [1, 8]) { K.px(g, INK, mx, 3, 7, 8); K.px(g, '#cfc8b6', mx + 1, 4, 5, 6); K.px(g, K.hash(x, y, mx) < 0.5 ? '#2f4052' : '#3d5a4a', mx + 2, 5, 3, 3); K.px(g, '#9a9384', mx + 1, 9, 5, 1); }
};
const osterstrauch = (g, t, st, x, y, K) => { // Vase mit Zweigen und bunten Eiern
  K.px(g, INK, 5, 9, 6, 6); K.px(g, '#3F8EF5', 6, 10, 4, 4); K.px(g, '#9cc4f8', 6, 10, 1, 3);
  for (const [bx, by, h] of [[7, 2, 8], [5, 4, 6], [10, 3, 7], [3, 6, 4], [12, 6, 4]]) K.px(g, '#6b4423', bx, by, 1, h);
  [[6, 1, '#B03B2B'], [3, 4, '#F2C94C'], [11, 2, '#3FC1B0'], [12, 5, '#E0634C'], [4, 7, '#A24FE0'], [9, 5, '#5BB55A']].forEach(([ex, ey, c]) => { K.px(g, INK, ex, ey, 3, 4); K.px(g, c, ex + 1, ey + 1, 1, 2); });
};
const ps3turm = (g, t, st, x, y, K) => { // PS3-Turm unter der Plane: der bleibt (die fünf für den Sperrmüll stehen offen, art/…/q-ps3turm)
  K.px(g, INK, 2, 2, 12, 13); K.px(g, '#7c8594', 3, 3, 10, 11); K.px(g, '#98a1b0', 3, 3, 10, 2); K.px(g, '#656d7b', 5 + Math.floor(K.hash(x, y) * 3), 6, 1, 8); K.px(g, '#656d7b', 10, 5, 1, 9);
  K.px(g, '#d9b98a', 2, 9, 12, 1); K.px(g, '#d9b98a', 7, 8, 2, 3);
};
const dosenregal = (g, t, st, x, y, K) => { // Regal mit bunten Dosen
  K.px(g, INK, 1, 1, 14, 14); K.px(g, '#8a5d36', 2, 2, 12, 12);
  const C = ['#B03B2B', '#F2C94C', '#3F8EF5', '#5BB55A', '#E0A52B', '#6b4423'];
  for (let r = 0; r < 3; r++) { K.px(g, '#5a3a1e', 2, 5 + r * 4, 12, 1); for (let k = 0; k < 4; k++) K.px(g, C[Math.floor(K.hash(x, y, r * 4 + k) * C.length)], 3 + k * 3, 2 + r * 4, 2, 3); }
};
const waescheberg = (g, t, st, x, y, K) => { // Wäscheberg mit Mief
  K.px(g, INK, 2, 7, 12, 8); K.px(g, INK, 4, 5, 8, 3);
  K.px(g, '#8e9460', 3, 8, 10, 6); K.px(g, '#a9ad7c', 5, 6, 6, 3); K.px(g, '#d3d7a4', 4, 10, 3, 2); K.px(g, '#6a5a3a', 9, 9, 3, 3); K.px(g, '#F4E8C8', 7, 12, 4, 1);
  K.px(g, '#5BB55A', 6, 1, 1, 3); K.px(g, '#5BB55A', 7, 3, 1, 1); K.px(g, '#5BB55A', 10, 2, 1, 3); K.px(g, '#5BB55A', 9, 1, 1, 1);
};
// Draußen (layout.aussen = Rechtecke): Rasen im Garten der Schanze, Asphalt an der Straße vor Michas Haus
const rasen = (g, x, y, K) => { K.px(g, (x + y) % 2 ? '#86b552' : '#7aa94a', 0, 0, 16, 16); if (K.hash(x, y, 1) < 0.25) K.px(g, K.hash(x, y, 2) < 0.5 ? '#F4E8C8' : '#F2C94C', 3 + Math.floor(K.hash(x, y, 3) * 10), 3 + Math.floor(K.hash(x, y, 4) * 10), 1, 1); };
const asphalt = (g, x, y, K) => { K.px(g, (x + y) % 2 ? '#5b6067' : '#565b62', 0, 0, 16, 16); if (K.hash(x, y, 1) < 0.2) K.px(g, '#474b51', 2 + Math.floor(K.hash(x, y, 2) * 10), 2 + Math.floor(K.hash(x, y, 3) * 10), 3, 1); };
const busch = (g, K) => { K.px(g, INK, 2, 4, 12, 10); K.px(g, '#3f7a34', 3, 5, 10, 8); K.px(g, '#5c9a45', 4, 5, 5, 3); K.px(g, '#F2C94C', 10, 7, 1, 1); K.px(g, '#B03B2B', 6, 10, 1, 1); };
const sperrkarton = (g, K) => { K.px(g, INK, 2, 5, 12, 10); K.px(g, '#a47b48', 3, 6, 10, 8); K.px(g, '#c99f68', 3, 6, 10, 2); K.px(g, '#5e4426', 7, 6, 2, 8); };

export default {
  missions: [...ostern, ...putz],
  enemies: {
    // Ranger wie im Original (erwischt, 10.000 Sats Strafe, löscht), dazu das Funkgerät: Der erste Alarm ist gleich der volle (whistle: 1)
    'm04-ranger': {
      name: 'Ranger vom Bruch', sight: 7, angle: 50, speed: 2.3, hp: 80, dps: 6, catches: 'caught', fine: 10_000, fire: true, whistle: 1, special: true, sprite: 'q-ranger',
      lines: { sus: ['Moment, das ist kein Osterhase ...', 'Hier ist Betreten verboten. Auch an Feiertagen.'], alert: ['*Funkgerät* Leitstelle, es brennt im Bruch! Feuerwehr!', 'Halt! Naturschutzgebiet!'], caught: ['Das wird teuer!'], talk: ['Verwarnung! Name? Rüther. Natürlich Rüther.', 'Das ist ein Naturschutzgebiet. Ich schreib euch auf. Mit Bleistift. Noch.', 'Osterfeuer? Hier? Zeigt mal die Genehmigung.'],
        fire: ['FEUER! Wo ist die Feuerpatsche?', 'Es brennt im Bruch! Schon wieder!'], calm: ['War wohl ein Osterhase.', 'Ich zähl weiter Kraniche.'], wake: ['Wo ist mein Fernglas?'] },
    },
    'm04-feuerwehr': {
      name: 'Feuerwehr', sight: 6, angle: 80, speed: 2.6, hp: 100, dps: 6, catches: 'caught', fine: 10_000, fire: true, special: true, sprite: A('q-feuerwehr'),
      lines: { sus: ['Sie da! Weg vom Brandherd!'], alert: ['Stehen bleiben! Wer zündelt, zahlt den Einsatz!', 'Da läuft einer! Hinterher!'], caught: ['Das wird teuer! Der Einsatz kostet extra.'], talk: ['Weg vom Brandherd! Das ist eine Verwarnung.'],
        fire: ['Wasser marsch!', 'Schlauch an Baum zwei! Wasser marsch!'], calm: ['Brandwache bleibt.', 'Wer macht so was an Ostern?'], wake: ['Wo ist der Verteiler?'] },
    },
    // Hildegard mit dem Gartenschlauch: echtes Gesicht, löscht hinter den Rüthern her und quatscht fest, erwischt aber nicht
    'm04-schlauch': {
      name: 'Hildegard mit Gartenschlauch', sight: 6, angle: 90, speed: 2.6, hp: 120, dps: 4, face: 'hildegard', fire: true, opt: { talks: 6000 },
      lines: { sus: ['Junge? Riecht das hier nach Rauch?'], talk: ['Junge, das ist ein Naturschutzgebiet!', 'Wer hat dir die Streichhölzer gegeben? Der Christian?', 'Du bleibst jetzt hier und hältst den Schlauch.', 'Ein Osterfeuer macht man im Garten. In der Feuerschale. Mit Anmeldung.'],
        fire: ['Junge, das ist ein Naturschutzgebiet!', 'Nicht mit mir! Wasser marsch!', 'Das lösch ich. Und dann reden wir.'], calm: ['Ich sag ja nix. Aber ich lösch weiter.'], wake: ['Wo ist der Schlauch?'] },
    },
  },
  themes: {
    // PC-Sale-Lager: Beton, Regale mit Kartons, Kartonstapel als Deckung; T = Palette mit Röhrenmonitoren
    'm04-pclager': { bg: '#2a2218', floor: 'concrete', wall: 'shelf', cover: 'box', cone: '#3F8EF5', coneK: 1.3, f1: '#a39c8f', f2: '#989184', fd: '#7b7468', w1: '#8a5d36', w2: '#5a3a1e', w3: '#3d2612', wl: '#a87a4c', v1: '#c99f68', v2: '#a47b48', v3: '#5e4426', d1: '#9aa3ab', d2: '#5f676f',
      paint: { deco: palette } },
    // Rütherschanze zu Ostern: Dielen und Tapete wie Hildegards Haus, ohne Schnee und Lichterketten; T = Osterstrauch; layout.aussen = Garten
    'm04-schanze': { bg: '#1a1410', floor: 'plank', wall: 'tapete', cover: 'moebel', cone: '#F4E8C8', coneK: 1.5, f1: '#b98a56', f2: '#a97a48', fd: '#7d5530', w1: '#5a3a24', w2: '#e2d6a8', w3: '#6b4a2a', wl: '#f3e9c4', wf: '#b9a070', v1: '#8a4a3a', v2: '#6b3528', v3: '#3d1f16', d1: '#9a7a50', d2: '#5e4428', r1: '#4f8f4a', r2: '#F2C94C',
      paint: { deco: osterstrauch, floor(g, t, st, x, y, K) { if (!inRects(st.layout?.aussen, x, y)) return false; rasen(g, x, y, K); }, cover(g, t, st, x, y, K) { if (!inRects(st.layout?.aussen, x, y)) return false; rasen(g, x, y, K); busch(g, K); } } },
    // Michas PS3-Lager: Linoleum, dunkle Regale, Kartons; T = PS3-Turm unter der Plane; layout.aussen = Straße
    'm04-ps3lager': { bg: '#14171c', floor: 'lino', wall: 'shelf', cover: 'box', cone: '#3F8EF5', coneK: 1.3, f1: '#b9b4a6', f2: '#aea99b', fd: '#8d887b', w1: '#4a5262', w2: '#2c313c', w3: '#1b1e26', wl: '#6a7488', v1: '#c99f68', v2: '#a47b48', v3: '#5e4426', d1: '#9aa3ab', d2: '#5f676f',
      paint: { deco: ps3turm, floor(g, t, st, x, y, K) { if (!inRects(st.layout?.aussen, x, y)) return false; asphalt(g, x, y, K); }, cover(g, t, st, x, y, K) { if (!inRects(st.layout?.aussen, x, y)) return false; asphalt(g, x, y, K); sperrkarton(g, K); } } },
    // Ramonas Wohnung: helle Fliesen, rosa Tapete; T = Regal mit bunten Dosen
    'm04-vorrat': { bg: '#2a1a24', floor: 'lino', wall: 'tapete', cover: 'moebel', cone: '#3F8EF5', coneK: 1.3, f1: '#f0e0d8', f2: '#e6d3cc', fd: '#c9b3ac', w1: '#7a3a5a', w2: '#f2c8d6', w3: '#8a4a6a', wl: '#fbe3ec', wf: '#d99ab4', v1: '#c98aa4', v2: '#a4647e', v3: '#5e3448', d1: '#9a7a50', d2: '#5e4428', r1: '#B03B2B', r2: '#F2C94C',
      paint: { deco: dosenregal } },
    // Viktors Wohnung: Teppich und Tapete in Grüngrau; T = Wäscheberg
    'm04-wohnung': { bg: '#141a10', floor: 'carpet', wall: 'tapete', cover: 'moebel', cone: '#F4E8C8', coneK: 1.5, f1: '#7d8455', f2: '#737a4d', fd: '#5a613a', w1: '#3a4226', w2: '#b9bd8a', w3: '#4a5230', wl: '#d3d7a4', wf: '#8e9460', v1: '#6a5a3a', v2: '#4e4228', v3: '#2c2616', d1: '#8a7a50', d2: '#5e5234', r1: '#5a613a', r2: '#8e9460',
      paint: { deco: waescheberg } },
  },
  themeBg: { 'm04-pclager': 'art/bg-pcsale.png', 'm04-schanze': 'art/bg-esstisch.png', 'm04-ps3lager': 'art/bg-pcsale.png', 'm04-vorrat': 'art/bg-haus.png', 'm04-wohnung': 'art/bg-haus.png' },
  abilities: {}, // der Plan nennt für April keine neue Fähigkeit
  events: [{
    // Teil 1: Ostern. Karfreitag das Eierversteck, Ostersonntag das Frühstück, Ostermontag das Osterfeuer XXL (Christians Dosenbier ist
    // erst seit dem Fastenbrechen am Ostersonntag wieder frei). Nachspielen bis zum Ende der Eiersuche am 5.4.
    id: 'm04-osterfest', title: 'Ostern', intro: 'Von Karfreitag bis Ostermontag: Eier verstecken, pünktlich frühstücken, den Bruch anzünden.', face: 'hildegard', from: '2027-03-26', to: '2027-04-05',
    chapters: [{ id: 'ostern', title: 'Karfreitag bis Ostermontag', missions: ['m04-eierversteck', 'm04-fruehstueck', 'm04-osterfeuer'] }],
    missions: {
      'm04-eierversteck': { from: '2027-03-26', sats: 4000, solo: 'micha', once: { give: { troedel: 1 }, names: { troedel: 'Trödelstück' } } },
      'm04-fruehstueck': { from: '2027-03-28', sats: 4000, solo: 'hildegard', once: { give: { troedel: 1 }, names: { troedel: 'Trödelstück' } } },
      // je mehr brennt, desto mehr Sats: 1.000 je Erfolg plus 120 je brennendem Baum (table), beim ersten Erfolg dazu einmalig 11.000
      'm04-osterfeuer': { from: '2027-03-29', sats: 12_000, again: 1000, table: { coin: 120, base: 1000, done: 0 }, team: { min: 1, max: 3, exclude: ['hildegard'], hint: 'Hildegard steht mit dem Gartenschlauch im Bruch.' }, recommend: 'christian',
        once: { give: { troedel: 1 }, names: { troedel: 'Trödelstück' } } },
    },
    final: { text: 'Eier versteckt, Familie am Tisch, Bruch in Flammen. Ostern ist geschafft.', reward: { ruether: { rarity: 'episch', skin: 'oster', id: 'random' } } },
  }, {
    // Teil 2: Frühjahrsputz. Jede Woche eine Wohnung (dienstags), das Finale im Keller erst nach den drei Wohnungen.
    id: 'm04-fruehjahrsputz', title: 'Frühjahrsputz', intro: 'Hildegard hat es verordnet: jede Woche eine Wohnung. Zum Schluss kommt sie mit dem weißen Handschuh.', face: 'hildegard', from: '2027-04-06', to: '2027-04-30',
    chapters: [
      { id: 'woche1', title: 'Woche 1: bei Micha', missions: ['m04-ps3lager'] },
      { id: 'woche2', title: 'Woche 2: bei Ramona', missions: ['m04-mms'] },
      { id: 'woche3', title: 'Woche 3: bei Viktor', missions: ['m04-lueften'] },
      { id: 'finale', title: 'Finale: der Keller der Schanze', missions: ['m04-keller'] },
    ],
    missions: {
      'm04-ps3lager': { from: '2027-04-06', sats: 4000, team: { min: 1, max: 3, exclude: ['micha', 'christian'], hint: 'Micha und Christian passen auf die Türme auf.' }, recommend: 'ramona', once: { give: { troedel: 2 }, names: { troedel: 'Trödelstücke' } } },
      'm04-mms': { from: '2027-04-13', sats: 4000, solo: 'christian', once: { give: { troedel: 2 }, names: { troedel: 'Trödelstücke' } } },
      'm04-lueften': { from: '2027-04-20', sats: 4000, team: { min: 1, max: 3, exclude: ['viktor'], hint: 'Viktor macht die Fenster wieder zu.' }, recommend: 'hildegard', once: { give: { troedel: 2 }, names: { troedel: 'Trödelstücke' } } },
      'm04-keller': { from: '2027-04-27', sats: 12_000, team: { min: 1, max: 3, exclude: ['hildegard', 'christian'], hint: 'Hildegard kontrolliert, Christian bewacht seine Pyramide.' }, recommend: 'micha',
        needs: ['m04-ps3lager', 'm04-mms', 'm04-lueften'], lock: 'Erst die drei Wohnungen: Micha, Ramona, Viktor.', once: { give: { troedel: 3 }, names: { troedel: 'Trödelstücke' } } },
    },
    final: { text: 'Vier Wochen, vier Wohnungen, ein weißer Handschuh. Der Frühjahrsputz ist abgenommen.', reward: { ruether: { rarity: 'legendaer', skin: 'putz', id: 'choice' } } },
  }],
};
