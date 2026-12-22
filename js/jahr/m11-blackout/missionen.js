// Blackout (2027-11-01 bis 2027-11-27): die Missionen des Monats. Gehört Agent A (Missionen).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Die Karten stehen unter js/jahr/m11-blackout/a/:
//   werke.js   die sieben Infiltrationen „Leistung hochdrehen“ (ab 3.11. alle drei Tage eine)
//   neben.js   die fünf Nebenmissionen zu Hause im Dunkeln (bringen Batterien)
//   finale.js  „Licht an“ am 27.11. im Hauptumspannwerk Hagen
//   bau.js     Raum-Baukasten und gemeinsame Bausteine (Regler, Kamera, Bewegungsmelder, Licht)
import { art, lampe } from './a/bau.js';
import { WERKE } from './a/werke.js';
import { NEBEN } from './a/neben.js';
import { FINALE } from './a/finale.js';

// ---------- Kachelmaler der drei Schauplätze (16×16 Kunst-Pixel, Deko T) ----------
function trafo(g, t, st, x, y, K) {            // Umspannwerk: Trafo mit drei Isolatoren
  const p = (c, a, b, w, h) => K.px(g, c, a, b, w, h);
  p('#14181d', 2, 5, 12, 10); p('#56606c', 3, 6, 10, 8);
  for (const a of [4, 6, 9, 11]) p('#3a444f', a, 7, 1, 6);
  for (const a of [3, 7, 11]) { p('#8a5d36', a, 1, 2, 4); p('#d9c9a0', a - 1, 2, 4, 1); p('#d9c9a0', a - 1, 4, 4, 1); }
  p('#F2C94C', 7, 9, 2, 2); p('#14181d', 2, 15, 3, 1); p('#14181d', 11, 15, 3, 1);
}
function rig(g, t, st, x, y, K) {              // Keller: Mining-Rig mit vier Lüftern
  const p = (c, a, b, w, h) => K.px(g, c, a, b, w, h), an = K.hash(x, y, 11) < 0.8;
  p('#14181d', 1, 2, 14, 13); p('#56606c', 1, 2, 14, 1); p('#56606c', 1, 8, 14, 1);
  for (const a of [2, 9]) for (const b of [4, 10]) { p(an ? '#E0642B' : '#56606c', a, b, 5, 3); p(an ? '#7a2818' : '#232a33', a + 1, b + 1, 3, 1); p('#F2C94C', a + 2, b + 1, 1, 1); }
  p('#5BB55A', 2, 14, 1, 1); p('#5BB55A', 4, 14, 1, 1); p('#E0634C', 6, 14, 1, 1); p('#3FC1B0', 10, 14, 4, 1);
}
function kerze(g, t, st, x, y, K) {            // Wohnung: Beistelltisch mit drei Kerzen
  const p = (c, a, b, w, h) => K.px(g, c, a, b, w, h);
  p('#5a3a24', 6, 11, 4, 4); p('#8a5d36', 4, 10, 8, 1);
  for (const [a, b] of [[5, 6], [8, 4], [10, 7]]) { p('#f4e8c8', a, b, 1, 10 - b); p('#E0A52B', a, b - 2, 1, 2); p('#F2C94C', a, b - 2, 1, 1); }
}
// Zusammenführung: Laut Plan bringt ein geschafftes Werk den Stadtteil für beide Spieler ans Netz. Das Finale hängt deshalb nicht an den
// eigenen sieben Missionen (needs), sondern am gemeinsamen Netz-Stand von B: sys.netz (b/system.js netzTick, im Spielstand) bzw. das
// Online-Fach m11-netz, Merker = Kennung des Werks ohne „m11-werk-“. Ohne Online-Welt und ohne Stand von B zählen die eigenen Missionen.
export const NETZ_ART = 'm11-netz';
export const amNetz = c => WERKE.every(q => { const k = q.id.replace('m11-werk-', ''); return c.done(q.id) || c.sys?.netz?.[k] === true || !!c.fach(NETZ_ART)?.[k]; });
const KEGEL = { cone: '#F2C94C', coneK: 1.7 };   // Taschenlampen: gelbe Kegel mit Rand

export default {
  missions: [...WERKE, ...NEBEN, ...FINALE],
  enemies: {
    'm11-wache': { name: 'Wachmann', sight: 11, angle: 55, speed: 2.4, hp: 80, dps: 6, sprite: 'q-wachmann', quits: true, opt: { talks: 4000 },
      lines: { sus: ['Ist da wer?', 'Stehen bleiben. Meine Batterie ist gleich leer.', 'Da war doch ein Licht.'],
        talk: ['Betriebsgelände. Den Ausweis, bitte.', 'Seit dem Blackout hab ich Nachtschicht. Auch tagsüber.', 'Ohne Strom keine Stechuhr. Ich schreib die Stunden auf den Arm.', 'Hier dreht keiner an irgendwas. Anweisung von oben.'],
        calm: ['War wohl eine Ratte.', 'Ich spar mir die Batterie.'], wake: ['Wer hat das Licht ausgemacht? Ach so.'] } },
    'm11-hund': { name: 'Wachhund', heldText: 'Gestellt!', sight: 7, angle: 150, speed: 3.4, hp: 40, dps: 5, bark: true, sprite: art('hund'), opt: { talks: 3000 },
      lines: { sus: ['*schnüffel*', 'Wuff?'], talk: ['GRRRR.', 'WAU! WAU! WAU!'], calm: ['*legt sich hin*', '*kratzt sich*'], wake: ['*jault*'] } },
    'm11-monteur': { name: 'Monteur der Stadtwerke', sight: 9, angle: 100, speed: 1.9, hp: 70, dps: 5, sprite: art('monteur'), quits: true, opt: { talks: 6000 },
      lines: { sus: ['Kollege? Hast du den Zwölfer?', 'Wer läuft da ohne Helm rum?'],
        talk: ['Ich erklär dir kurz den Lastfluss. Dauert nur einen Moment.', 'Das ganze Verbundnetz. Wegen EINEM Keller in Hagen.', 'Irgendwo zieht einer vier Megawatt. Wir suchen den seit Tagen.', 'Fass nichts an. Das ist alles auf Kante genäht.'],
        calm: ['Ich mess das später nach.'], wake: ['Wo ist mein Phasenprüfer?'] } },
    'm11-kommunarde': { name: 'Kommunarde', sight: 8, angle: 90, speed: 2, hp: 70, dps: 4, sprite: art('kommunarde'), quits: true, opt: { talks: 5000 },
      lines: { sus: ['Bist du auf der Redeliste?', 'Wer läuft da durchs Plenum?'],
        talk: ['Setz dich in den Kreis. Wir stimmen gerade ab, ob wir abstimmen.', 'Strom ist auch nur ein Konstrukt.', 'Hier gehört alles allen. Außer der Sicherung, die hat Stefan.', 'Nimm dir eine Kerze. Gegen Spende.'],
        calm: ['Antrag abgelehnt.', 'Das klären wir im Plenum.'], wake: ['Wurde schon abgestimmt?'] } },
  },
  themes: {
    'm11-werk': { bg: '#0a0d14', floor: 'concrete', wall: 'steel', cover: 'crate', ...KEGEL, f1: '#6f757c', f2: '#676d74', fd: '#50565d', w1: '#56606c', w2: '#3a444f', w3: '#232a33', wl: '#8b97a5',
      v1: '#b08250', v2: '#8a5d36', v3: '#4e3218', d1: '#8b939c', d2: '#565e67', paint: { deco: trafo } },
    'm11-keller': { bg: '#140f0d', floor: 'stone', wall: 'brick', cover: 'crate', ...KEGEL, f1: '#7a6d60', f2: '#6c6055', fd: '#4f453d', w1: '#5e3a2c', w2: '#8a4832', w3: '#4a2418', wl: '#b0664a',
      v1: '#8d6a44', v2: '#6b4e30', v3: '#3a2817', d1: '#7d7468', d2: '#4d463e', paint: { deco: rig } },
    'm11-haus': { bg: '#16110d', floor: 'plank', wall: 'tapete', cover: 'moebel', ...KEGEL, f1: '#b98a56', f2: '#a97a48', fd: '#7d5530', w1: '#5a3a24', w2: '#d9c9a0', w3: '#6b4a2a', wl: '#efe2bd', wf: '#b9a070',
      v1: '#8a4a3a', v2: '#6b3528', v3: '#3d1f16', d1: '#9a7a50', d2: '#5e4428', paint: { deco: kerze } },
  },
  themeBg: { 'm11-werk': 'art/jahr/m11-blackout/a/bg-werk.png', 'm11-keller': 'art/bg-keller.png', 'm11-haus': 'art/jahr/m11-blackout/a/bg-kerzen.png' },
  abilities: {},
  events: [{
    id: 'm11-blackout', title: 'Blackout', face: 'christian',
    intro: 'Seit dem 1.11., null Uhr, ist alles dunkel. Christians Mega-Farm in Hildegards Keller hat das Verbundnetz leergesaugt. Christian sagt dazu nur: „Hashrate läuft aber.“',
    chapters: [
      { id: 'netz', title: 'Netz zurück', text: 'Jedes Umspannwerk, in dem drei Regler auf Sollwert stehen, holt einen Stadtteil zurück ans Netz.',
        // Zusammenführung: Den legendären Grubenlampen-Rüther für alle sieben Stadtteile vergibt B (welt.js system.tick), weil der Fortschritt
        // beiden Spielern gehört. Hier stand dieselbe Belohnung noch einmal als Kapitel-Belohnung: gestrichen, sonst gäbe es zwei.
        missions: WERKE.map(q => q.id) },
      { id: 'zuhause', title: 'Zu Hause im Dunkeln', text: 'Bringt Batterien, aber keinen Stadtteil.', missions: NEBEN.map(q => q.id) },
      { id: 'lichtan', title: 'Licht an', missions: ['m11-licht-an'] },
    ],
    // Termine: Nebenmissionen ab 1.11., Werke ab 3.11. alle drei Tage eins, Finale am 27.11. (braucht alle sieben Stadtteile am Netz).
    // Je Mission 4.000 Sats, Finale 12.000; Nebenmissionen dazu einmalig Batterien ins Inventar des Monats (liest B über api.inv).
    // scale: Wer Batterien hat, spielt mit der Taschenlampe statt mit dem Handy-Licht (a/bau.js).
    missions: {
      'm11-kerzen':              { from: '2027-11-01', sats: 4000, solo: 'viktor', scale: lampe, once: { give: { batterie: 2 }, names: { batterie: 'Batterien' } } },
      'm11-werk-mitte':          { from: '2027-11-03', sats: 4000, team: { fixed: ['christian', 'micha'] }, face: 'christian', scale: lampe },
      'm11-farm':                { from: '2027-11-05', sats: 4000, solo: 'christian', scale: lampe, once: { give: { batterie: 2 }, names: { batterie: 'Batterien' } } },
      'm11-werk-haspe':          { from: '2027-11-06', sats: 4000, solo: 'viktor', scale: lampe },
      'm11-werk-hohenlimburg':   { from: '2027-11-09', sats: 4000, team: { fixed: ['hildegard', 'ramona'] }, face: 'hildegard', scale: lampe },
      'm11-aggregat':            { from: '2027-11-10', sats: 4000, solo: 'micha', scale: lampe, once: { give: { batterie: 3 }, names: { batterie: 'Batterien' } } },
      'm11-werk-boele':          { from: '2027-11-12', sats: 4000, solo: 'micha', scale: lampe },
      'm11-mms':                 { from: '2027-11-14', sats: 4000, solo: 'ramona', scale: lampe, once: { give: { batterie: 2 }, names: { batterie: 'Batterien' } } },
      'm11-werk-eilpe':          { from: '2027-11-15', sats: 4000, team: { fixed: ['christian', 'viktor'] }, face: 'viktor', scale: lampe },
      'm11-werk-wehringhausen':  { from: '2027-11-18', sats: 4000, solo: 'ramona', scale: lampe },
      'm11-kommune':             { from: '2027-11-20', sats: 4000, team: { min: 1, max: 3 }, face: 'viktor', scale: lampe, once: { give: { batterie: 3 }, names: { batterie: 'Batterien' } } },
      'm11-werk-worringen':      { from: '2027-11-21', sats: 4000, team: { fixed: ['christian', 'hildegard', 'viktor', 'micha', 'ramona'] }, face: 'hildegard', scale: lampe },
      'm11-licht-an':            { from: '2027-11-27', nach: 3, sats: 12_000, team: { min: 1, max: 5 }, face: 'hildegard', scale: lampe,
        wenn: amNetz, lock: 'Erst müssen alle sieben Umspannwerke wieder laufen.' },
    },
  }],
};
