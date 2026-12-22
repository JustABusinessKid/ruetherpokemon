// Probe-Paket (nur für Tests, im Spiel nie eingehängt): benutzt jeden Baustein des Welt-Rahmens einmal, als lauffähiges Beispiel.
// Gleiche Form wie js/ibiza/<paket>/index.js. Bilder: nur vorhandene aus art/ und sprites/. Kein Inhalt der 33 Punkte.
import { platzArt } from '../../../js/ibiza/kern.js';

const raum = ['############', '#PP........#', '#....g.....#', '#..........#', '############'];

export default {
  id: 'probe',
  erstes: { gib: { 'probe-hut': 1 } },                                   // Startausstattung, einmal
  clean(raw) { const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}; return { besuche: Math.max(0, Math.floor(+r.besuche) || 0) }; }, // eigener Teil im Spielstand

  // (1) Figuren mit Tagesablauf: echtes Gesicht mit eigenem Tag durch Türen, Gruppe gezeichneter Figuren mit Runde, Wetter und Ereignis im Plan
  figuren: [
    { id: 'probe-hildegard', name: 'Hildegard', gesicht: 'hildegard', tags: ['familie'],
      tag: [{ von: '05:30', ort: 'la-sal-tuer', platz: 'schlange', tut: 'wartet aufs Frühstück' }, { von: '07:00', ort: 'la-sal', platz: 'sitz' },
        { von: '10:30', ort: 'pool-palace', platz: 'liege', wenn: { wetter: 'schoen' } }, { von: '10:30', ort: 'salinas', platz: 'sitz' }, { von: '18:30', ort: 'la-sal', platz: 'sitz' }, { von: '21:30', weg: true }],
      // (2) Ansprechen und Handeln: je nach Ort, Uhrzeit, Gedächtnis; etwas geben, etwas bekommen, Folgen
      rede: [
        { wenn: { bei: 'la-sal-tuer' }, sagt: 'Um Viertel vor sechs stehen hier nur die, die es ernst meinen.' },
        { wenn: { merk: { bier: 1 } }, sagt: 'Du schon wieder. Das Bier von neulich war warm.', wahl: [{ text: 'War es nicht.', sagt: 'War es wohl.' }] },
        { sagt: ['Junge, hast du was gegessen?', 'Setz dich gerade hin.'], wahl: [
          { text: 'Dosenbier geben', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Du hast kein Dosenbier.', kostet: { dosenbier: 1 }, sagt: 'Na gut. Aber nur eins.', wirkung: { merke: { bier: '+1' }, ruf: { familie: 2 }, gib: { 'probe-brot': 1 } } },
          { text: 'Brötchen schnorren', chance: { basis: 0.3, ruf: { familie: 0.1 }, zustand: { betrunken: -0.3 } }, gut: { sagt: 'Nimm zwei.', wirkung: { gib: { 'probe-brot': 2 } } }, schlecht: { sagt: 'Die sind abgezählt.', weiter: 'predigt' } },
          { text: 'Was gibt es heute?', tun: { karte: 'probe-buffet' } },
        ] },
        { id: 'predigt', nur: true, sagt: 'Früher hätte es das nicht gegeben.', wahl: [{ text: 'Ja, Hildegard.', wirkung: { laune: -2 } }] },
      ] },
    { id: 'probe-gast', n: 6, versatz: 20, tags: ['personal'], look: { hemd: '#FFFFFF', hand: 'tablett' },
      tag: [{ von: '05:30', runde: ['pool-palace', 'la-sal-tuer'], takt: 30 }, { von: '13:00', ort: 'lobby-palace', wenn: { ereignis: 'probe-alarm' } }, { von: '13:00', ort: 'pool-palace' }, { von: '20:00', ort: 'salinas', platz: 'theke', als: { hand: 'dose', rot: 0.8 } }] },
  ],

  // (3) Orte mit Funktion: Öffnungszeiten und Zugangsregeln (Bändchen, Dresscode, Zustand)
  orte: {
    'la-sal': { offen: [['07:00', '10:30'], ['18:30', '21:30']], zu: 'La Sal hat zu. Frühstück ab sieben.', zugang: [{ wenn: { ohne: 'nass' }, sonst: 'So tropfnass kommst du hier nicht rein.' }, { wenn: { eins: [{ zeit: ['05:30', '17:00'] }, { traegt: { tag: 'lange-hose' } }] }, sonst: 'Abends nur mit langer Hose.' }] },
    'xtra-time': { zugang: [{ wenn: { band: 'gold' }, sonst: 'Nur mit goldenem Bändchen.' }], wirkt: { laune: 4 } },
  },
  // Karten mit Wirkung; sammlung = jeder Posten ist ein Eintrag der Sammlung
  karten: {
    'probe-buffet': { name: 'Probe-Buffet', ort: 'la-sal', ai: true, warte: 1, ruf: 'personal', art: 'essen', posten: [
      { id: 'probe-ruehrei', name: 'Rührei', text: 'Liegt seit sechs.', wirkung: { satt: 35, laune: 2 } },
      { id: 'probe-kaffee', name: 'Kaffee', text: 'Hilft gegen gestern.', wirkung: { kater: -20, erholung: 3 } },
    ] },
    'probe-bar': { name: 'Probe-Bar', ort: 'salinas', ai: true, warte: 2, ruf: 'personal', sammlung: 'probe-cocktails', posten: [
      { id: 'probe-schirmchen', name: 'Schirmchen Royal', text: 'Mehr Schirm als Drink.', wirkung: { pegel: 22, laune: 6 }, sagt: 'Salud!' },
      { id: 'probe-zuckerbombe', name: 'Zuckerbombe', text: 'Blau. Einfach blau.', wirkung: { pegel: 30, 'probe-zucker': 60 } },
      { id: 'probe-gold', name: 'Goldrand', text: 'Nur für die Besseren.', band: 'gold', wirkung: { pegel: 15, laune: 10 } },
      { id: 'probe-flasche', name: 'Flasche zum Mitnehmen', text: 'Nicht inklusive.', preis: 300, ohneEintrag: true, wirkung: { gib: { dosenbier: 2 } } },
    ] },
  },
  // (4) Urlaubsgefühl: eigene Größe, eigener Zustand mit Wahrnehmung, Umwelt, Nacht, Spruch der eigenen Rüther
  groessen: { 'probe-zucker': { name: 'Zucker', h: -30 } },
  zustaende: {
    'probe-zuckerschock': { name: 'Zuckerschock', art: 'schlecht', wenn: { wert: { 'probe-zucker': 50 } }, wirkt: { laune: 8, erholung: -6 }, sicht: { saett: 1.5, farbton: 20 }, tempo: 1.15, sprueche: { micha: ['Ich seh Farben, die die PS3 nicht kann.'] }, tagebuch: 'Zu viel Blaues getrunken.' },
    'probe-sauna': { name: 'Durchgewärmt', art: 'gut', wirkt: { erholung: 10 }, warte: 0.7 },   // nur auf Zeit (Wirkung zustand)
  },
  umwelt: [{ wenn: { ort: 'pool-palace', wetter: 'schoen' }, wirkt: { erholung: 6 } }],
  nacht: [{ wenn: { max: { 'probe-zucker': 80 } }, wirkung: { tagebuch: 'Die Nacht war zappelig.', erholung: -10 } }],
  sprueche: [{ wenn: { ort: 'pool-palace', wetter: 'regen' }, wer: 'viktor', sagt: 'Ich hab es gesagt: Wasser.' }],

  // (6) Tasche, Kleidung, Bändchen
  dinge: {
    'probe-hut': { name: 'Strohhut', text: 'Schützt vor Sonne und Stil.', platz: 'kopf', tags: ['sonnenschutz'], schutz: { sonne: 0.4 }, zeichne: { form: 'strohhut' } },
    'probe-hose': { name: 'Lange Hose', text: 'Für den Dresscode.', platz: 'beine', tags: ['lange-hose'], zeichne: { form: 'hose', farbe: '#28282F' } },
    'probe-brot': { name: 'Brötchen', text: 'Vom Buffet. Offiziell nicht.', stapel: 6, benutzen: { wirkung: { satt: 12 }, sagt: 'Trocken.' } },
  },

  // (7) Sammlungen mit Bedingungen je Eintrag und Belohnungen
  sammlungen: {
    'probe-cocktails': { name: 'Probe-Cocktailkarte', text: 'Jeden einmal.', belohnung: [{ ab: 2, text: 'Zwei probiert', wirkung: { ruf: { personal: 3 } } }, { alle: true, text: 'Alle probiert', wirkung: { band: 'gold' } }] },
    'probe-fotos': { name: 'Probe-Fotoalbum', eintraege: [{ id: 'probe-regenpool', name: 'Pool im Regen', hinweis: 'Nur bei Regen.' }, { id: 'probe-frueh', name: 'Leere Liegen', hinweis: 'Ganz früh.', geheim: true }],
      belohnung: [{ alle: true, wirkung: { sats: 500 } }] },
  },
  // Antippbare Stellen: Motive (nur bei Regen bzw. früh), Shop, Theke, Schild mit Text, Fundstück an wechselnder Stelle
  punkte: [
    { id: 'probe-motiv-regen', ort: 'pool-palace', platz: 'stehen', i: 0, name: 'Motiv', zeichen: 'kamera', wenn: { wetter: 'regen', nicht: { gesammelt: { 'probe-fotos': 'probe-regenpool' } } }, tun: { wirkung: { sammle: { 'probe-fotos': 'probe-regenpool' } }, sagt: 'Klick.' } },
    { id: 'probe-motiv-frueh', ort: 'pool-palace', platz: 'stehen', i: 1, name: 'Motiv', zeichen: 'kamera', wenn: { zeit: ['05:30', '07:00'] }, tun: { wirkung: { sammle: { 'probe-fotos': 'probe-frueh' } } } },
    { id: 'probe-bar', ort: 'salinas', platz: 'theke', name: 'Bar', zeichen: 'glas', tun: { karte: 'probe-bar' } },
    { id: 'probe-laden', ort: 'shop', name: 'Kleiderständer', zeichen: 'hand', rede: [{ sagt: 'Lange Hosen, 800 Sats.', wahl: [{ text: 'Kaufen (800 Sats)', kostet: { sats: 800 }, pleite: 'Zu teuer.', zeige: 'immer', wirkung: { gib: { 'probe-hose': 1 }, trage: 'probe-hose' }, sagt: 'Sitzt.' }, { text: 'Nur gucken' }] }] },
    { id: 'probe-fund', karte: 'out', at: [[52, 105], [56, 105], [53, 108]], wechselt: true, name: 'Etwas im Sand', zeichen: 'lupe', wenn: { einmal: 'probe-fund' }, tun: { wirkung: { gib: { dosenbier: 1 }, einmal: 'probe-fund', tagebuch: 'Ein Dosenbier gefunden. Noch zu.' } } },
    { id: 'probe-sauna', ort: 'salinas', name: 'Ruhesessel', zeichen: 'bett', tun: { aktivitaet: 'probe-ruhen' } },
    { id: 'probe-schlange', ort: 'la-sal-tuer', platz: 'schlange', i: 4, name: 'Schlange', zeichen: 'teller', tun: { aktivitaet: 'probe-anstehen' } },
    { id: 'probe-schmuggel', ort: 'la-sal', platz: 'theke', i: 0, name: 'Brötchenkorb', zeichen: 'hand', tun: { aktivitaet: 'probe-schmuggeln' } },
  ],

  // (8) Weltuhr: Themenabend je Wochentag, geplantes und zufälliges Ereignis
  themen: { mo: { id: 'probe-weiss', name: 'Probe in Weiß', von: '18:30', text: 'Heute Abend: alles in Weiß.' } },
  ereignisse: [
    { id: 'probe-alarm', name: 'Probealarm', text: 'Feueralarm! Alle in die Lobby.', tage: ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'], um: '14:00', dauer: 45, tagebuch: 'Probealarm. Niemand wusste Bescheid.' },
    { id: 'probe-bus', name: 'Reisebus', chance: 0.5, von: ['09:00', '12:00'], dauer: 30, wenn: { wetter: 'schoen' } },
  ],

  // (9) Nebenbei-Aktivitäten: bleiben, anstehen, schmuggeln, reservieren (geteilt mit dem anderen Spieler)
  aktivitaeten: {
    'probe-ruhen': { form: 'dauer', name: 'Ruhen', text: 'Einfach sitzen.', ort: 'salinas', min: 30, sek: 5, wirkt: { erholung: 40 }, ende: { zustand: { 'probe-sauna': 120 }, tagebuch: 'Eine halbe Stunde nichts getan.' }, abbruch: { laune: -1 } },
    'probe-anstehen': { form: 'anstehen', name: 'Anstehen', ort: 'la-sal-tuer', min: 2, ruf: 'personal', dran: { karte: 'probe-buffet' }, vor: { chance: { basis: 0.2, zustand: { betrunken: 0.3 } }, gut: { sagt: 'Keiner hat es gemerkt.' }, schlecht: { sagt: 'Ey! Hinten anstellen.', wirkung: { ruf: { personal: -2 } } } } },
    'probe-schmuggeln': { form: 'weg', name: 'Brötchen schmuggeln', text: 'Zum Pool, ohne dass das Personal es sieht.', start: { gib: { 'probe-brot': 3 } }, ziel: 'pool-palace', waechter: ['personal'], r: 3, erwischt: { nimm: { 'probe-brot': 3 }, ruf: { personal: -3 } }, erwischtText: 'Die Brötchen bleiben hier.', geschafft: { ruf: { familie: 3 }, tagebuch: 'Drei Brötchen gerettet.' } },
    'probe-liege': { form: 'platz', name: 'Liege', ort: 'pool-palace', platz: 'liege', kostet: { handtuch: 1 }, pleite: 'Ohne Handtuch keine Liege.', min: 120, teilen: 'ibiza-probe-liege', frei: { laune: 5 }, knopf: 'Handtuch drauf' },
  },

  // (10) Missions-Startpunkt: Markierung am Ort, Mission der Quest-Engine, Buchung
  starts: [{ id: 'probe-klingel', mission: 'iw-probe-klingel', name: 'Die Klingel', text: 'An der Rezeption ist keiner. Klingel.', ort: 'rezeption', platz: 'theke', i: 1, wenn: { zeit: ['07:00', '23:00'] }, sperre: 'Nachts klingelt hier keiner.', sats: 1000, wirkung: { ruf: { personal: 1 } } }],
  quest: { missions: [{ id: 'iw-probe-klingel', name: 'Die Klingel', place: 'Playa Rüther', theme: 'ibizain', timeMs: null, nofight: true, mirror: false, finish: 'goal', objective: { type: 'do', label: 'Klingeln' }, intro: 'Klingel.', hint: '',
    texts: { success: 'Bimm.', fail: 'Still.' }, legend: { g: { art: 'q-sign', name: 'Klingel', ms: 500, goal: true, quiet: true } }, layouts: [{ id: 'raum', name: 'Rezeption', gate: [1, 1], map: raum, variants: [{ id: 'v', name: 'Tag', desc: '', enemies: [] }] }] }] },

  // (11) Online-Welt: was zwei Spieler teilen
  online: { kinds: { 'ibiza-probe-liege': platzArt({ orte: ['pool-palace'] }) } },
  // Logik, die sich nicht als Daten sagen lässt: Ereignisse des Rahmens
  on: { ort(k, ort) { if (ort === 'la-sal') k.s.pakete.probe.besuche++; } },
};
