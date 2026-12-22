// Probe-Paket (nur für Tests, im Spiel nie eingehängt): benutzt jeden Baustein des Welt-Rahmens einmal, als lauffähiges Beispiel.
// Gleiche Form wie js/ibiza/<paket>/index.js. Bilder: nur vorhandene aus art/ und sprites/. Kein Inhalt der 33 Punkte.
// Orte und Stellen: js/ibiza/orte.gen.js (docs/ibiza-welt.md „Ortsverzeichnis“).
import { platzArt, REG, installPaket } from '../../../js/ibiza/kern.js';

// >>> ibiza:weltlauf  Warum: Die Tests des Rahmens zählen genau (Ereignisse, Themenabend am Montag, Ansagen). Sobald ein Inhalts-Paket fertig ist, liefe sein Inhalt
// mit: Das Probe-Paket läuft in Node deshalb allein mit dem Grundpaket, so wie zu der Zeit, als alle Pakete leer waren. Keine Prüfung ändert sich.
if (!globalThis.window) {
  const basis = REG.pakete.get('basis');
  for (const v of Object.values(REG)) if (v instanceof Map) v.clear(); else if (Array.isArray(v)) v.length = 0;
  for (const wt of Object.keys(REG.themen)) delete REG.themen[wt];
  if (basis) installPaket(basis);
}
// <<<

const raum = ['############', '#PP........#', '#....g.....#', '#..........#', '############'];

export default {
  id: 'probe',
  erstes: { gib: { 'probe-hut': 1 } },                                   // Startausstattung, einmal
  clean(raw) { const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}; return { besuche: Math.max(0, Math.floor(+r.besuche) || 0), phasen: Math.max(0, Math.floor(+r.phasen) || 0) }; }, // eigener Teil im Spielstand

  // (1) Figuren mit Tagesablauf: echtes Gesicht mit eigenem Tag durch Türen, Schlange, Wetter und Ereignis im Plan
  figuren: [
    { id: 'probe-hildegard', name: 'Hildegard', gesicht: 'hildegard', tags: ['familie'],
      tag: [{ von: '05:30', schlange: 'probe-la-sal', tut: 'wartet aufs Frühstück' },                      // steht an, rückt vor, geht hinein, wenn sie dran ist
        { von: '07:00', ort: 'la-sal', platz: 'sitz' },
        { von: '10:30', ort: 'pool-palace', platz: 'liege', reihe: 1, wenn: { wetter: 'schoen' }, legt: { form: 'handtuch', farbe: '#F28FB0', bis: '18:00', name: 'Hildegards Handtuch' } },
        { von: '10:30', ort: 'lobby-palace.salinas', platz: 'sitz' }, { von: '13:00', ort: 'bossa', platz: 'theke', wenn: { wetter: 'schoen' } }, { von: '13:00', ort: 'lobby-palace.salinas', platz: 'sitz' },
        { von: '14:00', ort: 'pool-palace', platz: 'liege', wenn: { wetter: 'schoen' } }, { von: '14:00', ort: 'lobby-palace.salinas', platz: 'sitz' },
        { von: '18:30', ort: 'la-sal', platz: 'sitz' }, { von: '21:30', weg: true }],
      // Sie reagiert von sich aus, wenn die Gruppe nah ist (Sprechblase, auch auf Kleidung), und redet mit ihrem Begleiter
      nah: [{ wenn: { traegt: { tag: 'sonnenschutz' } }, r: 3, sagt: 'Der Hut steht dir. Endlich.', einmal: 'tag', wirkung: { laune: 2 } }, { r: 3, sagt: ['Junge!', 'Da bist du ja.'], einmal: 'besuch' }],
      plausch: [['Hast du die Liegen gesehen?', 'Alle weg. Seit sechs.'], { wenn: { wetter: 'regen' }, zeilen: ['Das zieht gleich vorbei.', 'Das sagst du seit Dienstag.'] }],
      // (2) Ansprechen und Handeln: je nach Ort, Uhrzeit, Gedächtnis; etwas geben, etwas bekommen, Folgen
      rede: [
        { wenn: { tut: 'wartet aufs Frühstück' }, sagt: 'Um Viertel vor sechs stehen hier nur die, die es ernst meinen.' },
        { wenn: { merk: { tuch: 1 } }, einmal: 'tag', sagt: 'Mein Handtuch war weg. Du weißt nicht zufällig etwas?' },
        { wenn: { merk: { bier: 1 } }, sagt: 'Du schon wieder. Das Bier von neulich war warm.', wahl: [{ text: 'War es nicht.', sagt: 'War es wohl.' }] },
        { sagt: ['Junge, hast du was gegessen?', 'Setz dich gerade hin.'], wahl: [
          { text: 'Dosenbier geben', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Du hast kein Dosenbier.', kostet: { dosenbier: 1 }, sagt: 'Na gut. Aber nur eins.', wirkung: { merke: { bier: '+1' }, ruf: { familie: 2 }, gib: { 'probe-brot': 1 }, effekt: { art: 'steigt', was: 'herz' } } },
          { text: 'Brötchen schnorren', chance: { basis: 0.3, ruf: { familie: 0.1 }, zustand: { betrunken: -0.3 } }, gut: { sagt: 'Nimm zwei.', wirkung: { gib: { 'probe-brot': 2 } } }, schlecht: { sagt: 'Die sind abgezählt.', weiter: 'predigt' } },
          { text: 'Was gibt es heute?', tun: { karte: 'probe-buffet' } },
        ] },
        { id: 'predigt', nur: true, sagt: 'Früher hätte es das nicht gegeben.', wahl: [{ text: 'Ja, Hildegard.', wirkung: { laune: -2 } }] },
      ] },
    // zu zweit: tut den ganzen Tag, was Hildegard tut, und sitzt neben ihr
    { id: 'probe-begleiter', name: 'Begleiter', look: { hemd: '#3F8EF5', hand: 'zeitung' }, tag: [{ von: '05:30', weg: true }, { von: '07:00', mit: 'probe-hildegard' }, { von: '21:00', weg: true }] },
    // Gruppe: Runde und Schicht, im Regen und beim Alarm woanders, abends an der Theke; morgens legen sie Handtücher auf die erste Reihe
    { id: 'probe-gast', n: 6, versatz: 20, tags: ['personal'], look: { hemd: '#FFFFFF', hand: 'tablett' },
      tag: [{ von: '05:30', runde: ['pool-palace', 'la-sal-terrasse'], takt: 30 }, { von: '13:00', ort: 'lobby-palace', wenn: { ereignis: 'probe-alarm' } }, { von: '13:00', ort: 'pool-palace' },
        { von: '20:00', ort: 'lobby-palace.bar', platz: 'theke', als: { hand: 'krug', rot: 0.8 } }] },
    { id: 'probe-tuch', n: 3, zusammen: true, tags: ['englaender'], look: { hemd: '#E0634C' },
      tag: [{ von: '05:30', weg: true }, { von: '06:00', ort: 'pool-palace', platz: 'liege', reihe: 1, legt: { form: 'handtuch', bis: '17:00', nimm: { wirkung: { gib: { handtuch: 1 }, merkeBei: { 'probe-hildegard': { tuch: '+1' } }, ruf: { englaender: -3 } }, sagt: 'Ein Handtuch mehr.' } } },
        { von: '06:20', weg: true }, { von: '12:00', ort: 'pool-palace', platz: 'liege', reihe: 1, als: { rot: 0.7 } }, { von: '19:55', ort: 'xtra-time', platz: 'sitz', als: { hand: 'krug', bewegt: 'jubelt' }, wenn: { ereignis: 'probe-tor' } }, { von: '19:55', ort: 'xtra-time', platz: 'sitz', als: { hand: 'krug' } }] },
    // Wächter mit Blick im Personalgang; im Wasser schwimmt jemand
    { id: 'probe-waechter', name: 'Aufsicht', tags: ['aufsicht'], look: { hemd: '#28282F', hand: 'klemmbrett' }, tag: [{ von: '05:30', ort: 'personal.gang' }] },
    { id: 'probe-schwimmer', look: {}, tag: [{ von: '05:30', weg: true }, { von: '10:00', ort: 'pool-palace', im: 'wasser', als: { bewegt: 'winkt' } }, { von: '18:00', weg: true }] },
    // Tier an seinem festen Platz: kommt her, wenn die Gruppe ein Brötchen hat, sonst läuft es weg
    { id: 'probe-katze', name: 'Katze', look: { hemd: '#8A5D36', hose: '#8A5D36', haut: '#8A5D36' }, tags: ['tier'], tag: [{ von: '05:30', ort: 'lieferhof', platz: 'katze' }],
      nah: [{ wenn: { hat: 'probe-brot' }, r: 5, kommt: true, sagt: 'Miau.', einmal: 'besuch', wirkung: { effekt: { art: 'steigt', was: 'herz' } } }, { r: 2.5, flieht: 6, einmal: 'besuch' }] },
  ],
  // Schlange: Stellplätze vom Kopf weg; ab „ab“ ist alle „takt“ Urlaubsminuten der Nächste dran
  schlangen: { 'probe-la-sal': { kopf: { ort: 'haus-personal', platz: 'tuer', was: 'la-sal' }, ort: 'la-sal-terrasse', ab: '07:00', takt: 2 } },

  // (3) Orte mit Funktion: Öffnungszeiten und Zugangsregeln (Bändchen, Dresscode, Zustand), Regeln nach Art, Licht, Geräuschkulisse
  orte: {
    'la-sal': { offen: [['07:00', '10:30'], ['18:30', '21:30']], zu: 'La Sal hat zu. Frühstück ab sieben.', zugang: [{ wenn: { ohne: 'nass' }, sonst: 'So tropfnass kommst du hier nicht rein.' }, { wenn: { eins: [{ zeit: ['05:30', '17:00'] }, { traegt: { tag: 'lange-hose' } }] }, sonst: 'Abends nur mit langer Hose.' }] },
    'xtra-time': { zugang: [{ wenn: { band: 'gold' }, sonst: 'Nur mit goldenem Bändchen.' }], wirkt: { laune: 4 }, klang: [{ wenn: { ereignis: 'probe-spiel' }, rauschen: { laut: 0.8, tief: 1400 } }, { musik: { bpm: 96, noten: [60, 0, 64, 67, 0, 64], laut: 0.3 } }] },
    // Zimmer: jede Zimmertür ist dicht; hinein kommt man nur ins eigene (Merker zimmer) und nur mit Zimmerkarte
    'kind:zimmer': { dicht: true, zugang: [{ wenn: { ziel: '@zimmer' }, sonst: 'Das ist nicht dein Zimmer.' }, { wenn: { hat: 'zimmerkarte' }, sonst: 'Ohne Zimmerkarte bleibt die Tür zu.' }] },
    'pool-palace': { klang: [{ rauschen: { laut: 0.4, tief: 900, welle: 0.25 } }] },
  },
  // Karten mit Wirkung; sammlung = jeder Posten ist ein Eintrag der Sammlung; Preise inklusive, in Sats, in Euro oder in Dingen
  karten: {
    'probe-buffet': { name: 'Probe-Buffet', ort: 'la-sal', ai: true, warte: 1, ruf: 'personal', art: 'essen', posten: [
      { id: 'probe-ruehrei', name: 'Rührei', text: 'Liegt seit sechs.', wirkung: { satt: 35, laune: 2 } },
      { id: 'probe-kaffee', name: 'Kaffee', text: 'Hilft gegen gestern.', wirkung: { kater: -20, erholung: 3 } },
    ] },
    'probe-bar': { name: 'Probe-Bar', ort: 'lobby-palace.bar', ai: true, warte: 2, ruf: 'personal', sammlung: 'probe-cocktails', platz: 'theke', bringt: ['personal'], posten: [   // die Gruppe sitzt am Tresen, jemand bringt es
      { id: 'probe-schirmchen', name: 'Schirmchen Royal', text: 'Mehr Schirm als Drink.', wirkung: { pegel: 22, laune: 6 }, sagt: 'Salud!' },
      { id: 'probe-zuckerbombe', name: 'Zuckerbombe', text: 'Blau. Einfach blau.', wirkung: { pegel: 30, 'probe-zucker': 60 } },
      { id: 'probe-gold', name: 'Goldrand', text: 'Nur für die Besseren.', band: 'gold', wirkung: { pegel: 15, laune: 10 } },
      { id: 'probe-flasche', name: 'Flasche zum Mitnehmen', text: 'Nicht inklusive.', preis: 300, ohneEintrag: true, wirkung: { gib: { dosenbier: 2 } } },
      { id: 'probe-import', name: 'Importbier', text: 'Steht in Euro auf der Karte.', euro: 2, ohneEintrag: true, wirkung: { pegel: 12 } },
      { id: 'probe-pfand', name: 'Brötchen gegen Schnaps', text: 'Tauschgeschäft.', kostet: { 'probe-brot': 2 }, ohneEintrag: true, wirkung: { pegel: 18 } },
    ] },
    // Karte an einem Ort aus einem Merker: die Minibar im eigenen Zimmer (nicht inklusive)
    'probe-minibar': { name: 'Minibar', ort: '@zimmer', preis: 150, posten: [{ id: 'probe-nuesse', name: 'Nüsse', text: 'Vierzig Gramm. Abgezählt.', wirkung: { satt: 6 } }, { id: 'probe-wasser', name: 'Wasser', text: 'Still. Teuer.', preis: 90, wirkung: { kater: -8 } }] },
  },
  // (4) Urlaubsgefühl: eigene Größe, eigener Zustand mit Wahrnehmung, Umwelt, Nacht, Spruch der eigenen Rüther
  groessen: { 'probe-zucker': { name: 'Zucker', h: -30 } },
  zustaende: {
    'probe-zuckerschock': { name: 'Zuckerschock', art: 'schlecht', wenn: { wert: { 'probe-zucker': 50 } }, wirkt: { laune: 8, erholung: -6 }, sicht: { saett: 1.5, farbton: 20 }, tempo: 1.15, sprueche: { micha: ['Ich seh Farben, die die PS3 nicht kann.'] }, tagebuch: 'Zu viel Blaues getrunken.' },
    'probe-sauna': { name: 'Durchgewärmt', art: 'gut', wirkt: { erholung: 10 }, warte: 0.7 },   // nur auf Zeit (Wirkung zustand)
    'probe-schick': { name: 'Schick', art: 'gut', wenn: { traegt: { tag: 'lange-hose' } }, warte: 0.8 },   // Kleidung wirkt: wer schick ist, wird schneller bedient
  },
  umwelt: [{ wenn: { ort: 'pool-palace', wetter: 'schoen' }, wirkt: { erholung: 6 } }, { wenn: { fahrzeug: 'probe-tretboot' }, wirkt: { erholung: 12, sonne: 6 } }],
  nacht: [{ wenn: { max: { 'probe-zucker': 80 } }, wirkung: { tagebuch: 'Die Nacht war zappelig.', erholung: -10 } }],
  sprueche: [{ wenn: { ort: 'pool-palace', wetter: 'regen' }, wer: 'viktor', sagt: 'Ich hab es gesagt: Wasser.' }],

  // (6) Tasche, Kleidung, Bändchen; was in der Hand ist, sieht man an der Gruppe
  dinge: {
    'probe-hut': { name: 'Strohhut', text: 'Schützt vor Sonne und Stil.', platz: 'kopf', tags: ['sonnenschutz'], schutz: { sonne: 0.4 }, zeichne: { form: 'strohhut' } },
    'probe-hose': { name: 'Lange Hose', text: 'Für den Dresscode.', platz: 'beine', tags: ['lange-hose'], zeichne: { form: 'hose', farbe: '#28282F' } },
    'probe-brot': { name: 'Brötchen', text: 'Vom Buffet. Offiziell nicht.', stapel: 6, benutzen: { wirkung: { satt: 12 }, sagt: 'Trocken.' } },
    'probe-teller': { name: 'Teller', text: 'Voll. Noch.', platz: 'hand', zeichne: { form: 'teller', farbe: '#E0634C' } },
  },

  // (7) Sammlungen mit Bedingungen je Eintrag und Belohnungen
  sammlungen: {
    'probe-cocktails': { name: 'Probe-Cocktailkarte', text: 'Jeden einmal.', belohnung: [{ ab: 2, text: 'Zwei probiert', wirkung: { ruf: { personal: 3 } } }, { alle: true, text: 'Alle probiert', wirkung: { band: 'gold' } }] },
    'probe-fotos': { name: 'Probe-Fotoalbum', eintraege: [{ id: 'probe-regenpool', name: 'Pool im Regen', hinweis: 'Nur bei Regen.' }, { id: 'probe-frueh', name: 'Leere Liegen', hinweis: 'Ganz früh.', geheim: true }],
      belohnung: [{ alle: true, wirkung: { sats: 500 } }] },
  },
  // Antippbare Stellen: Motive (nur bei Regen bzw. früh), Shop, Theke, Fundstück an wechselnder Stelle, Bildschirme, Bett, Buffetstationen
  punkte: [
    { id: 'probe-motiv-regen', ort: 'pool-palace', platz: 'einstieg', i: 0, name: 'Motiv', zeichen: 'kamera', wenn: { wetter: 'regen', nicht: { gesammelt: { 'probe-fotos': 'probe-regenpool' } } }, tun: { wirkung: { sammle: { 'probe-fotos': 'probe-regenpool' }, effekt: { art: 'blitzt' } }, sagt: 'Klick.' } },
    { id: 'probe-motiv-frueh', ort: 'pool-palace', platz: 'einstieg', i: 1, name: 'Motiv', zeichen: 'kamera', wenn: { zeit: ['05:30', '07:00'] }, tun: { wirkung: { sammle: { 'probe-fotos': 'probe-frueh' } } } },
    { id: 'probe-bar', ort: 'lobby-palace.bar', platz: 'theke', i: 8, name: 'Bar', zeichen: 'glas', tun: { karte: 'probe-bar' } },
    { id: 'probe-laden', ort: 'shop.mode', platz: 'regal', was: 'kleiderstaender', name: 'Kleiderständer', zeichen: 'hand', rede: [{ sagt: 'Lange Hosen, 800 Sats.', wahl: [{ text: 'Kaufen (800 Sats)', kostet: { sats: 800 }, pleite: 'Zu teuer.', zeige: 'immer', wirkung: { gib: { 'probe-hose': 1 }, trage: 'probe-hose' }, sagt: 'Sitzt.' }, { text: 'Nur gucken' }] }] },
    { id: 'probe-fund', karte: 'out', at: [[52, 105], [56, 105], [53, 108]], wechselt: true, name: 'Etwas im Sand', zeichen: 'lupe', wenn: { einmal: 'probe-fund' }, tun: { wirkung: { gib: { dosenbier: 1 }, einmal: 'probe-fund', tagebuch: 'Ein Dosenbier gefunden. Noch zu.' } } },
    { id: 'probe-sessel', ort: 'lobby-palace.salinas', platz: 'tisch', i: 3, name: 'Sessel', zeichen: 'bett', tun: { aktivitaet: 'probe-ruhen' } },
    { id: 'probe-schlange', karte: 'out', at: [55, 49], name: 'Schlange', zeichen: 'teller', tun: { aktivitaet: 'probe-anstehen' } },
    { id: 'probe-korb', ort: 'la-sal.buffet', platz: 'buffet', i: 0, name: 'Brötchenkorb', zeichen: 'hand', tun: { aktivitaet: 'probe-schmuggeln' } },
    // jede: true = ein Punkt an jeder Stelle dieser Art (hier: jeder Bildschirm im Xtra Time zeigt, was gerade läuft)
    { id: 'probe-schirm', ort: 'xtra-time', platz: 'bildschirm', jede: true, name: 'Bildschirm', schirm: [{ wenn: { ereignis: 'probe-spiel' }, zeigt: 'fussball', text: 'Es läuft Fußball. Laut.' }, { wenn: { zeit: ['05:30', '10:00'] }, zeigt: 'aus', text: 'Der Bildschirm ist aus.' }, { zeigt: 'nachrichten', text: 'Nachrichten. Auf Englisch.' }] },
    { id: 'probe-teller', ort: 'la-sal.buffet', platz: 'buffet', was: 'plates', jede: true, name: 'Teller', zeichen: 'teller', klein: true, wenn: { nicht: { hat: 'probe-teller' } }, tun: { wirkung: { gib: { 'probe-teller': 1 }, trage: 'probe-teller' }, sagt: 'Ein Teller. Jetzt drauf damit.' } },
    // das eigene Zimmer: schlafen beendet den Urlaubstag; die Minibar; schwimmen im Pool
    { id: 'probe-bett', ort: '@zimmer', platz: 'bett', name: 'Bett', zeichen: 'bett', rede: [{ sagt: 'Dein Bett. Frisch gemacht, Handtuch-Schwan inklusive.', wahl: [{ text: 'Schlafen bis morgen', wenn: { zeit: ['20:00', '00:30'] }, zeige: 'immer', sperre: 'Vor acht geht hier keiner ins Bett.', wirkung: { schlafe: true, tagebuch: 'Früh ins Bett.' } }, { text: 'Mittagsschlaf', tun: { aktivitaet: 'probe-nickerchen' } }, { text: 'Noch nicht' }] }] },
    { id: 'probe-minibar', ort: '@zimmer', platz: 'minibar', name: 'Minibar', zeichen: 'glas', klein: true, tun: { karte: 'probe-minibar' } },
    { id: 'probe-becken', ort: 'pool-palace', platz: 'einstieg', i: 2, name: 'Einstieg', zeichen: 'tropfen', wenn: { wetter: 'schoen' }, tun: { aktivitaet: 'probe-schwimmen' } },
    // reine Kulisse ohne Antippen: ein Ding steht da (hier nur nach der Flut)
    { id: 'probe-sandsack', karte: 'out', at: [66, 43], passiv: true, wenn: { wetter: 'nachflut' }, zeichne: { form: 'tasche', farbe: '#C9A24A' } },
    { id: 'probe-aufzug', ort: 'lobby-palace.rezeption', platz: 'aufzug', name: 'Aufzug', zeichen: 'tuer', tun: { wirkung: { versetze: { ort: '@zimmer', platz: 'balkon' } }, sagt: 'Dritter Stock. Oder so.' } },
  ],

  // (8) Weltuhr: Themenabend je Wochentag, geplante und zufällige Ereignisse, mehrmals am Tag, mit Augenblicken darin; Ansage zur Phase
  themen: { mo: { id: 'probe-weiss', name: 'Probe in Weiß', von: '18:30', text: 'Heute Abend: alles in Weiß.' } },
  ereignisse: [
    { id: 'probe-alarm', name: 'Probealarm', text: 'Feueralarm! Alle in die Lobby.', tage: ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'], um: '14:00', dauer: 45, tagebuch: 'Probealarm. Niemand wusste Bescheid.', wirkung: { ton: 'alarm', effekt: { art: 'bebt', gruppe: true } } },
    { id: 'probe-bus', name: 'Reisebus', text: 'Ein Reisebus hält an der Vorfahrt.', um: ['09:30', '15:30'], dauer: 30 },                                       // zweimal am Tag
    { id: 'probe-regenbogen', name: 'Regenbogen', chance: 0.5, von: ['09:00', '18:00'], mal: 3, dauer: 20, wenn: { wetter: 'schoen' } },                     // bis zu dreimal, gewürfelt
    { id: 'probe-spiel', name: 'Fußball im Xtra Time', text: 'Im Xtra Time läuft Fußball.', um: '20:00', dauer: 90,
      darin: [{ id: 'probe-tor', name: 'Tor', text: 'TOOOR!', n: [2, 4], dauer: 2,                                                                           // Augenblicke im Ereignis: bei jedem Tor fliegt Bier
        wirkung: [{ wirkung: { effekt: [{ art: 'fliegt', ort: 'xtra-time', was: 'krug', n: 8 }, { art: 'jubelt', ort: 'xtra-time', r: 12 }, { art: 'ruft', ort: 'xtra-time', text: 'TOOOR!' }], ton: 'win' } },
          { wenn: { ort: 'xtra-time' }, wirkung: { nass: 25, laune: 6, tagebuch: 'Beim Tor flog Bier. Auch auf uns.' } }] }] },
  ],
  ansagen: [{ phase: 'fruehstueck', text: 'Das Buffet ist eröffnet.', tagebuch: 'Sieben Uhr. Buffet.' }, { phase: 'siesta', wenn: { ort: 'pool-palace' }, text: 'Siesta. Am Pool wird es still.', wirkung: { erholung: 3 } }],

  // (9) Nebenbei-Aktivitäten: bleiben (sichtbar sitzen, liegen, schwimmen), anstehen in der echten Schlange, etwas wegbringen, reservieren
  aktivitaeten: {
    'probe-ruhen': { form: 'dauer', name: 'Ruhen', text: 'Einfach sitzen.', ort: 'lobby-palace.salinas', platz: 'sitz', min: 30, sek: 5, wirkt: { erholung: 40 }, ende: { zustand: { 'probe-sauna': 120 }, tagebuch: 'Eine halbe Stunde nichts getan.' }, abbruch: { laune: -1 } },
    'probe-liegen': { form: 'dauer', name: 'Sonnen', knopf: 'Hinlegen', text: 'Liegen. Mehr nicht.', ort: 'pool-palace', haltung: 'liegt', min: 60, sek: 6, wirkt: { erholung: 30, sonne: 20 } },
    'probe-schwimmen': { form: 'dauer', name: 'Schwimmen', text: 'Eine Runde im Pool.', ort: 'pool-palace', im: 'wasser', min: 20, sek: 5, wirkt: { erholung: 20, nass: 200 }, ende: { effekt: { art: 'spritzt', gruppe: true } } },
    'probe-nickerchen': { form: 'dauer', name: 'Mittagsschlaf', ort: '@zimmer', platz: 'bett', min: 90, sek: 5, wirkt: { erholung: 30 }, ende: { effekt: { art: 'steigt', was: 'z', gruppe: true } } },
    'probe-anstehen': { form: 'anstehen', name: 'Anstehen', ort: 'la-sal-terrasse', schlange: 'probe-la-sal', min: 2, ruf: 'personal', dran: { karte: 'probe-buffet' }, vor: { plaetze: 2, chance: { basis: 0.2, zustand: { betrunken: 0.3 } }, gut: { sagt: 'Keiner hat es gemerkt.' }, schlecht: { sagt: 'Ey! Hinten anstellen.', wirkung: { ruf: { personal: -2 } } } } },
    'probe-schmuggeln': { form: 'weg', name: 'Brötchen schmuggeln', text: 'Aufs Zimmer, ohne dass das Personal es sieht.', start: { gib: { 'probe-brot': 3 } }, ziel: '@zimmer', waechter: ['personal'], r: 3, traegt: { form: 'tuete' }, tempo: 0.85,
      erwischt: { nimm: { 'probe-brot': 3 }, ruf: { personal: -3 } }, erwischtText: 'Die Brötchen bleiben hier.', geschafft: { ruf: { familie: 3 }, tagebuch: 'Drei Brötchen gerettet.' } },
    'probe-liege': { form: 'platz', name: 'Liege', ort: 'pool-palace', platz: 'liege', kostet: { handtuch: 1 }, pleite: 'Ohne Handtuch keine Liege.', min: 120, teilen: 'ibiza-probe-liege', frei: { laune: 5 }, knopf: 'Handtuch drauf', nutzen: 'probe-liegen',
      reserviert: 'Da liegt schon ein Handtuch.', verdraengen: { knopf: 'Handtuch wegräumen', chance: { basis: 0.7, zustand: { betrunken: 0.2 } }, gut: { sagt: 'Jetzt ist es deine.', wirkung: { ruf: { englaender: -4 }, merke: { liege: '+1' } } }, schlecht: { sagt: 'Das hat jemand gesehen.', wirkung: { ruf: { englaender: -2, personal: -1 } } } } },
  },
  // Fahrzeuge: einsteigen, fahren, aussteigen; das Tretboot fährt nur auf dem Wasser
  fahrzeuge: {
    'probe-tretboot': { name: 'Tretboot', ort: 'wassersport', platz: 'boot', was: 'tretboot', auf: 'wasser', tempo: 0.8, text: 'Zwei Sitze, vier Pedale, null Eile.', zeichne: { form: 'tretboot', farbe: '#F2C94C' }, wenn: { wetter: 'schoen' }, sperre: 'Bei dem Wetter bleibt das Boot am Strand.',
      kostet: { sats: 200 }, ein: { tagebuch: 'Tretboot gemietet.', laune: 5 }, aus: { effekt: { art: 'spritzt', gruppe: true } }, zurueck: { sats: 100, sagt: 'Pfand zurück.' } },
    'probe-caddy': { name: 'Golfwagen', ort: 'vorfahrt-palace', platz: 'geraet', was: 'caddy', auf: 'land', tempo: 1.8, text: 'Eigentlich für das Gepäck.', zeichne: { form: 'caddy', farbe: '#FFFFFF' }, knopf: 'Losfahren' },
  },
  // Wächter außerhalb einer Aktivität: Sieht die Aufsicht die Gruppe im Personalbereich, wird sie hinausgeleitet
  wachen: [{ id: 'probe-aufsicht', tags: ['aufsicht'], orte: ['tag:verboten'], ausser: { flag: 'probe-ausweis' }, r: 6, frist: 1.5, ruft: 'Halt! Nur für Personal.',
    folge: { wirkung: { ruf: { personal: -2 } }, rede: [{ sagt: 'Hier haben Gäste nichts verloren.', wahl: [
      { text: 'Ich suche das Fundbüro.', chance: { basis: 0.3, ruf: { personal: 0.05 } }, gut: { sagt: 'Dritte Tür. Aber zügig.', wirkung: { flag: 'probe-ausweis' } }, schlecht: { sagt: 'Das Fundbüro ist an der Rezeption.', wirkung: { versetze: { ort: 'lobby-palace.rezeption', platz: 'theke' } } } },
      { text: 'Schon gut, ich gehe.', wirkung: { versetze: { ort: 'lobby-palace.rezeption', platz: 'theke' } } }] }] } }],

  // (10) Missions-Startpunkt: Markierung am Ort, Mission der Quest-Engine, Buchung
  starts: [{ id: 'probe-klingel', mission: 'iw-probe-klingel', name: 'Die Klingel', text: 'An der Rezeption ist keiner. Klingel.', ort: 'lobby-palace.rezeption', platz: 'theke', i: 1, wenn: { zeit: ['07:00', '23:00'] }, sperre: 'Nachts klingelt hier keiner.', sats: 1000, wirkung: { ruf: { personal: 1 } } }],
  quest: { missions: [{ id: 'iw-probe-klingel', name: 'Die Klingel', place: 'Playa Rüther', theme: 'ibizain', timeMs: null, nofight: true, mirror: false, finish: 'goal', objective: { type: 'do', label: 'Klingeln' }, intro: 'Klingel.', hint: '',
    texts: { success: 'Bimm.', fail: 'Still.' }, legend: { g: { art: 'q-sign', name: 'Klingel', ms: 500, goal: true, quiet: true } }, layouts: [{ id: 'raum', name: 'Rezeption', gate: [1, 1], map: raum, variants: [{ id: 'v', name: 'Tag', desc: '', enemies: [] }] }] }] },

  // (11) Online-Welt: was zwei Spieler teilen
  online: { kinds: { 'ibiza-probe-liege': platzArt({ orte: ['pool-palace'] }) } },
  // Logik, die sich nicht als Daten sagen lässt: Haken des Rahmens (neuer Urlaubstag, Ort betreten, jede Urlaubsminute, Wechsel der Phase)
  on: { ort(k, ort) { if (ort === 'la-sal') k.s.pakete.probe.besuche++; }, phase(k) { k.s.pakete.probe.phasen++; } },
};
