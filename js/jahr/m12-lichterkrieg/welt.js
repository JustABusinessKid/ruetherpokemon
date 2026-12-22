// Lichterkrieg mit den Rubberts (2027-11-28 bis 2028-01-06): die Welt des Monats. Gehört Agent B (Welt).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Rechnung: b/duell.js (rein), Spiel: b/system.js, Screen: b/screen.js.
// Plan: docs/jahr/m12-lichterkrieg-plan.md, Fassung 2 (Nummern 2, 3, 4, 5, 7, 8, 9; Missionen und Adventskalender baut Agent A).
// Die Rubberts ziehen für den Dezember ins Nachbarhaus von Hildegard und schmücken gegen sie an. Das Gerüst von 2026 (Schnee,
// Glühwein-Buden, Wichteln, Bescherung, Silvester, Wrapped) läuft über season() von selbst wieder: Dieser Monat tauscht deshalb weder
// Stops noch Shop-Artikel und stellt keine eigene Preisregel.
import { now } from '../../clock.js';
import { von } from '../kern.js';
import { SPRUECHE } from '../figuren.js';
import * as D from './b/duell.js';
import * as SYS from './b/system.js';
import { screen, auffrischen } from './b/screen.js';

const P = 'art/jahr/m12-lichterkrieg/b/';
const BOSS = 'm12-vater';
const fmt = n => n.toLocaleString('de-DE');

// Erfolge laut Plan. ab = erst ab diesem Tag sichtbar (das Finale ist am 24.12.; vorher verrät das Profil nichts davon).
const ERFOLGE = [
  { id: 'm12-heller', name: 'Heller als die Rubberts', desc: 'Meistere den Vorgarten Rubbert auf Level 5.', icon: 'trophy', when: (save, c) => c.arena(SYS.ARENA).mastered },
  { id: 'm12-strom-gezapft', name: 'Strom gezapft', desc: 'Bei den Rubberts geht das Licht aus. Dein Werk.', icon: 'lightning', when: (save, c) => c.done('m12-stromkasten') },
  { id: 'm12-rentier-platt', name: 'Rentier platt', desc: 'Lass beim Rentier der Rubberts die Luft raus. Unbemerkt.', icon: 'star', when: (save, c) => c.done('m12-rentier') },
  { id: 'm12-teller-los', name: 'Teller wieder los (Weihnachtsedition)', desc: 'Werde an Heiligabend alle Teller wieder los.', icon: 'quest', ab: '2027-12-24', when: (save, c) => c.done('m12-heiligabend') },
];

export default {
  teile: {}, tage: {},

  // ---------- Arena „Vorgarten Rubbert“: Vater Rubbert in Lichterkette ----------
  // Die fünf Attacken des Plans aus den Bausteinen der Kampf-Engine:
  //   Blinkmodus       blendet (Bild weg, blackout) und die eigenen Treffer gehen daneben (stun: Tipps und Spezial landen nicht);
  //                    wer ausweicht, hat rechtzeitig weggesehen
  //   Aufblas-Rentier  Schild: 5 s kommen nur 30 % durch
  //   Stromschlag      der schwerste Treffer
  //   Küstenbengel-Gutschein  Gift: „Für zwei Personen. Wir kommen mit.“ (der Witz geht auf die Rubberts, nicht aufs Essen)
  //   Sicherung raus   Abwesenheit wie bei Stefan, als Attacke: 4 s ist er am Sicherungskasten. Nichts trifft ihn (Schild 100 %),
  //                    er greift nicht an (selfStun), und es ist dunkel (blackout, Ausweichen = Taschenlampe schon an)
  // Wut „Synchron zur Musik“: schneller, und die neue Attacke lässt seine Kette 6 s lang im engsten Takt zuschlagen.
  bosses: {
    [BOSS]: { name: 'Vater Rubbert in Lichterkette', btc: 780, art: `${P}boss-vater-lichterkette.png`,
      fast: { name: 'Kabelsalat', damage: 13, every: 2500, warn: 800, show: { src: `${P}fx-kabel.png`, path: 'arc-to-me', ms: 500 } },
      charged: [
        { name: 'Blinkmodus', damage: 6, warn: 1200, blackout: 2500, stun: 2500, show: { src: `${P}fx-blink.png`, path: 'crash-at-me', ms: 800, text: 'Geblendet!' } },
        { name: 'Aufblas-Rentier', damage: 0, warn: 1200, shield: { ms: 5000, block: 0.7 }, show: { src: `${P}fx-rentier.png`, path: 'rise-at-enemy' } },
        { name: 'Stromschlag', damage: 38, warn: 1200, show: { src: `${P}fx-blitz.png`, path: 'drop-on-me', ms: 700, text: 'Ausweichen!' } },
        { name: 'Küstenbengel-Gutschein', damage: 8, warn: 1200, poison: { perSec: 5, ms: 6000 }, show: { src: `${P}fx-gutschein.png`, path: 'arc-to-me', ms: 700, text: 'Für zwei Personen. Wir kommen mit.' } },
        { name: 'Sicherung raus', damage: 0, warn: 1400, blackout: 4000, shield: { ms: 4000, block: 1 }, selfStun: 4000, show: { src: `${P}fx-sicherung.png`, path: 'rise-at-enemy', text: 'Sicherung raus!' } },
      ],
      rage: { name: 'Synchron zur Musik', at: 0.5, fastEvery: 1800, chargedEvery: 6500, art: `${P}boss-vater-lichterkette-wut.png`,
        add: [{ name: 'Synchron zur Musik', damage: 20, warn: 1000, haste: { ms: 6000, every: 1500 }, show: { src: `${P}fx-note.png`, path: 'crash-at-me', ms: 700, text: 'Im Takt!' } }] } },
  },
  lines: { [BOSS]: {
    appear: ['Na, Nachbarn! 4.000 Lämpchen. Pro Fenster.', 'Wir schmücken seit dem ersten Advent. Mit Zeitschaltuhr.', ...SPRUECHE['vater-rubbert'].appear],
    fight: ['Bei uns blinkt es in sieben Programmen.', 'Die Hildegard hat ja nur Warmweiß.', 'Der Stefan findet das dekadent. Einen Gutschein kriegt er trotzdem.', 'Nachschlag? Ich hab noch Lichterketten im Keller.',
      'Das Rentier bläst sich von selbst wieder auf.', 'Die Zeitschaltuhr geht bis drei Uhr morgens.'],
    rage: ['Mutter, mach die Musik an! Jetzt blinkt alles im Takt!'],
    defeat: ['Dann eben Warmweiß. Aber nur bis Silvester.', 'Die Sicherung war sowieso zu klein für uns.'],
  } },
  arenas: [{ id: SYS.ARENA, name: 'Vorgarten Rubbert', address: 'Hüttenbergstraße, Nachbarhaus, 58091 Hagen', boss: BOSS, bg: `${P}bg-vorgarten.png`,
    levels: ['1. Advent', '2. Advent', '3. Advent', '4. Advent', 'Heiligabend'], charter: true, ...SYS.ORT.arena,
    text: 'Die Rubberts wohnen im Dezember neben Hildegard. Vater Rubbert steht im Vorgarten, in Lichterkette.' }],

  // ---------- Varianten: Overlay über dem echten Gesicht (css/jahr/m12-lichterkrieg-b.css) ----------
  skins: [
    { id: 'lichterkette', name: 'Lichterkette', share: 0.25 },                         // 25 % der Spawns ab dem 1. Advent, blinkt
    { id: 'jahr2027', name: 'Rüther des Jahres', share: 0, from: '2027-12-24' },       // nur als Belohnung des Adventskalenders (Agent A)
  ],

  // ---------- Deko im Fenster ----------
  banner: (z, api) => { const l = SYS.lage(api); return { title: 'Lichterkrieg mit den Rubberts', line: l.text, face: l.face }; },
  // Hildegards Haus und das Nachbarhaus an der Hüttenbergstraße, Stefan mit dem Schild „Lichter sind Klassenkampf“ (auch in der Nähe)
  deco: (z, pos, api) => SYS.deko(pos, api),
  onDeco: (d, api) => SYS.tipp(d, api),
  // Wer am 23.12. vorne lag, behält die Deko: Hildegards Haus leuchtet nach dem Fenster das ganze Jahr auf der Karte
  dekoBleibt: (z, pos, api) => (z.vorbei ? SYS.dekoBleibt(api) : []),
  news: () => ['Hüttenbergstraße: Die Rubberts haben schon wieder nachgelegt.', 'Stromverbrauch in Hagen auf Rekordhoch. Christian: „Diesmal bin ich es nicht.“', 'Stefan fordert eine Lichtersteuer. Seine Eltern blinken weiter.'],
  mix: () => ({
    christian: { appear: ['Die Lichterkette läuft über meine Farm. Plus 70 Prozent Helligkeit.'], fight: ['Die Rubberts haben LED. Wir haben Hashrate.'] },
    hildegard: { appear: ['Junge, komm mal her! Die Rubberts haben schon wieder ein Rentier mehr.'], fight: ['Bei mir war es immer am hellsten. Das bleibt so.'] },
    micha: { appear: ['Ich steuer die Lichter über die PS3. Läuft.'], fight: ['Der Blinkmodus der Rubberts hat Firmware 1.0.'] },
    viktor: { appear: ['Ich häng nichts auf. Ich halte die Leiter.'], fight: ['Lichterketten? Deutsche Bank ist kein Geringverdiener.'] },
    ramona: { appear: ['Die Lichterkette ist von 2019. Die geht noch.'], fight: ['Ich hab Sterne bestellt. Mit Credits.'] },
    stefan: { fight: ['Lichter sind Klassenkampf.', 'Dieses Jahr gibt es Steuerbescheide statt Geschenke.', 'Meine Eltern beleuchten das Privateigentum. Ich protestiere.'] },
    'mutter-rubbert': { fight: ['Im Dezember wohnen wir neben der Hildegard. Mit Blick auf ihr Dach.'] },
    'vater-rubbert': { fight: ['Ich hab noch Lichterketten im Kofferraum. Für alle Fälle.'] },
  }),

  // ---------- Erfolge ----------
  get achievements() { const t = +now(); return ERFOLGE.filter(a => !a.ab || t >= von(a.ab)).map(({ ab, ...a }) => a); },

  // ---------- Rüther Wrapped 2027: Ergebnis des Lichterduells und der eigene Anteil (nur Karten, auf denen etwas steht) ----------
  wrapped: c => {
    const s = c.sys, e = s?.ende, n = s ? D.lichter(s.eigen) : 0;
    return [
      e && { id: 'm12-duell', label: 'Lichterduell gegen die Rubberts', value: e.h, unit: 'Lichter', face: 'hildegard',
        note: e.sieger === 'h' ? `Gewonnen. Die Rubberts kamen auf ${fmt(e.r)}. Hildegards Haus leuchtet das ganze Jahr.` : `Verloren. Die Rubberts kamen auf ${fmt(e.r)}.` },
      n > 0 && { id: 'm12-lichter', label: 'Selbst an Hildegards Haus gehängt', value: n, unit: 'Lichter', face: 'christian', note: `${D.zeile(s.eigen)}.` },
    ].filter(Boolean);
  },

  // ---------- System „Lichterduell“ ----------
  system: {
    clean: D.clean,
    tick(api) { SYS.tick(api); auffrischen(api); },
    sections: SYS.sections,
    onSection(id, api) { if (id === 'duell') api.open(); },
    screen,
    on: SYS.on,
  },
  online: { kinds: { [D.ART]: D.KIND }, sync: {} },   // das gemeinsame Haus beider Spieler
};
