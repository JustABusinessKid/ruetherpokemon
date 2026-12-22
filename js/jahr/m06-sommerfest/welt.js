// Sommerfest auf der Schanze (2027-06-01 bis 2027-06-30): die Welt des Monats. Gehört Agent B (Welt).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Eigene Hilfsdateien nur unter js/jahr/m06-sommerfest/b/.
// Plan: docs/jahr/m06-plan.md (Fassung 2 Nummern 1 und 11–14, Schanzen-Ausbau nach Fassung 3, Materialquellen nach Fassung 4).
import { BOSSES, LINES } from '../../data.js';
import { BILD, SPRUECHE } from '../figuren.js';
import * as B from './b/schanze.js';
import * as SYS from './b/system.js';
import { screen, auffrischen } from './b/screen.js';

const P = 'art/jahr/m06-sommerfest/b/';

// ---------- Arena „Grillplatz der Rubberts“: Vater Rubbert, Mutter Rubbert, Stefan nacheinander ----------
// Figuren, Bilder und Attacken kommen aus dem Fundament (js/jahr/figuren.js, Stefan aus js/data.js). Eigen ist nur, was der Plan für
// diese Arena sagt: Stefan hat hier Steuerbescheid, Bulletproof Coffee und Empfehlung des Hauses; in der Wut sitzen alle drei am Tisch
// und bestellen nach (schneller, die Lade-Attacken der beiden anderen mischen sich dazu).
const VATER = BOSSES['vater-rubbert'], MUTTER = BOSSES['mutter-rubbert'], STEFAN = BOSSES.stefan;
const KAFFEE = STEFAN.charged.find(a => a.name === 'Bulletproof Coffee');
const EMPFEHLUNG = { name: 'Empfehlung des Hauses', damage: 5, warn: 1200, poison: { perSec: 4, ms: 6000 }, show: { src: 'art/q-teller.png', path: 'drop-on-me', ms: 700, text: 'Die nehmen wir immer.' } };
const amTisch = dazu => ({ name: 'Alle bestellen nach', fastEvery: 1500, chargedEvery: 5500, add: dazu, art: `${P}boss-tisch.png` });

export default {
  tage: { laengster: '2027-06-21', fest: '2027-06-30' },

  bosses: {
    'm06-vater': { name: 'Vater Rubbert', btc: 420, art: BILD.vater, fast: VATER.fast, charged: VATER.charged, rage: amTisch([...MUTTER.charged, KAFFEE, EMPFEHLUNG]) },
    'm06-mutter': { name: 'Mutter Rubbert', btc: 380, art: BILD.mutter, fast: MUTTER.fast, charged: MUTTER.charged, rage: amTisch([...VATER.charged, KAFFEE, EMPFEHLUNG]) },
    'm06-stefan': { name: 'Stefan', btc: 460, art: BILD.stefan, fast: STEFAN.fast, charged: [KAFFEE, EMPFEHLUNG], rage: amTisch([...VATER.charged, ...MUTTER.charged]) },
  },
  lines: {
    'm06-vater': { ...SPRUECHE['vater-rubbert'], appear: [...SPRUECHE['vater-rubbert'].appear, 'Der Grillplatz ist unserer. Seit heute früh um sechs.'] },
    'm06-mutter': { ...SPRUECHE['mutter-rubbert'], appear: [...SPRUECHE['mutter-rubbert'].appear, 'Auf der Bank liegt unser Handtuch. Das seht ihr doch.'] },
    'm06-stefan': { ...LINES.stefan, appear: ['Der Platz gehört allen. Also uns.', 'Bulletproof Coffee geht auch vom Grill.'], fight: [...LINES.stefan.fight, ...SPRUECHE.stefan.fight], rage: ['Das Kollektiv bestellt nach!'] },
  },
  arenas: [{ id: SYS.ARENA, name: 'Grillplatz der Rubberts', address: 'Rütherschanze, Langeler Weg 23, 50769 Köln', bosses: ['m06-vater', 'm06-mutter', 'm06-stefan'],
    levels: ['Vorspeise', 'Fischplatte', 'Hauptgang', 'Nachschlag', 'Nachtisch beim Küstenbengel'], bg: `${P}bg-grillplatz.png`,
    // 78 m nördlich und 52 m östlich der Rütherschanze: frei von deren Schild, dem Keller und dem Jobcenter (Mai), das genau am alten Platz steht
    bleibt: true, charter: true, lat: 51.063839, lon: 6.872999, text: 'Die Rubberts haben sich den besten Platz auf dem Sommerfest gesichert.' }],

  // ---------- Varianten: Sommer-Rüther mit Sonnenbrille und Hawaiihemd (Overlay über dem echten Gesicht, css/jahr/m06-sommerfest-b.css) ----------
  skins: [{ id: 'sommerfest', name: 'Sommer', share: 0.25 }],

  // ---------- Deko im Fenster ----------
  // Abendstimmung auf der Karte ab 22 Uhr, am längsten Tag (21.6.) erst ab 23 Uhr. Reine Optik, nichts hängt daran.
  look: z => { const h = z.now.getHours(); return h >= (z.tag.laengster ? 23 : 22) || h < 5 ? 'sommerabend' : 'sommertag'; },
  banner: (z, api) => { const f = SYS.sorge(api); return f ? { title: 'Sommerfest auf der Schanze', line: f.text, face: f.face } : null; },
  stops: () => ({ name: 'Eiswagen', icon: `${P}icon-eiswagen.png`, cooling: 'Das Eis muss erst nachfrieren.',
    say: ['Zwei Kugeln und eine Dose.', 'Der Eiswagen hat auch Dosenbier. Christian hat gefragt.', 'Ramona hat Streusel bestellt. Es waren M&Ms.'] }),
  mix: () => ({
    christian: { appear: ['Den Grill zünde ich an. Mit Dosenbier.'], fight: ['Grillen ist wie Bitcoin. Plus 70 Prozent Hitze.'] },
    hildegard: { appear: ['Um sechs wird gegrillt. Auf der Schanze.'], fight: ['Wer hat mit Bier gelöscht? Christian!'] },
    micha: { appear: ['Die PS3 kann auch Plattenspieler.'], fight: ['Der Lüfter pumpt das Planschbecken auf. Läuft.'] },
    viktor: { appear: ['Ich setz mich kurz in den Pavillon.'], fight: ['Mich sticht keine Mücke.'] },
    ramona: { appear: ['Im Bierwagen war noch was zu essen. War.'], fight: ['Die Wespen wollen nur meine M&Ms.'] },
  }),
  board: () => [row => SYS.TITEL[row.x?.m06titel] || ''],

  // ---------- Erfolge ----------
  achievements: [
    { id: 'm06-grillmeister', name: 'Grillmeister', desc: 'Der Grill auf der Schanze steht auf Stufe 3.', icon: 'gear', when: (save, c) => (c.sys?.best?.grill || 0) >= 3 },
    { id: 'm06-schoenste-schanze', name: 'Schönste Schanze', desc: 'Alle sechs Stücke stehen gleichzeitig auf Stufe 3.', icon: 'star', when: (save, c) => c.sys?.voll === true },
    { id: 'm06-fischplatte', name: 'Fischplatte entsorgt', desc: 'Schaffe „Die Rubberts kommen“.', icon: 'quest', when: (save, c) => c.done('m06-woche3') },
    { id: 'm06-viktor-nuetzlich', name: 'Viktor, endlich nützlich', desc: 'Schaffe „Mückenabwehr“.', icon: 'profile', when: (save, c) => c.done('m06-woche4') },
    { id: 'm06-sommerfest-gerettet', name: 'Sommerfest gerettet', desc: 'Schaffe „Gewitter“.', icon: 'lightning', when: (save, c) => c.done(SYS.GEWITTER) },
    { id: 'm06-platz-weggenommen', name: 'Den Rubberts den Platz weggenommen', desc: 'Meistere den Grillplatz der Rubberts auf Level 5.', icon: 'trophy', when: (save, c) => c.arena(SYS.ARENA).mastered },
  ],

  // ---------- Rüther Wrapped ----------
  wrapped: c => [{ id: 'm06-schanze', label: 'Zur Schanze beigetragen', value: c.sys?.beitrag || 0, unit: 'Punkte', face: 'hildegard',
    note: c.sys?.voll ? 'Schönste Schanze. Alles auf Stufe 3.' : `Höchster Ausbau: ${c.sys?.hoch || 0} von ${B.STUFEN_GESAMT} Stufen.` }],

  // ---------- System „Schanzen-Ausbau“ ----------
  system: {
    clean: SYS.clean,
    tick(api) { SYS.tick(api); auffrischen(api); },
    sections: SYS.sections,
    onSection(id, api) { if (id === 'schanze') api.open(); },
    screen,
    on: SYS.on,
    sync: SYS.sync,
  },
  online: {
    kinds: { [B.ART]: B.KIND },   // die gemeinsame Schanze beider Spieler
    sync: { m06titel: v => (v === 1 || v === 2 ? v : null) },
  },
};
