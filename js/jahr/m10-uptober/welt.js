// Uptober und Halloween (2027-10-01 bis 2027-10-31): die Welt des Monats. Gehört Agent B (Welt).
// Teil 1 „Uptober“ (1.–24.10.): Stempel je Tag mit steigendem echten BTC-Kurs, Rückkehr des Tachionenbitcoin.
// 28.10. Schanzenfest: nur Sonderperks an dem einen Tag. Teil 2 Halloween (25.–31.10., nicht früher): Spukfestung, Geisterjagd,
// Kostüme, Deko, grün-lila Feuerwerk am 31.10. Logik und Screen des Systems: b/system.js. Plan: docs/jahr/m10-uptober-plan.md.
import { clean, stempeln, fangen, fallenFuerSieg, sections, oeffnen, screen, geisterDeko, fledermaeuse, stempelZahl, geisterZahl, UPTOBER } from './b/system.js';

const B = 'art/jahr/m10-uptober/b';
const zahl = (v, max) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(max, Math.floor(v)) : null);
// Rückkehr im Uptober: +30 % HP, doppelte Belohnung. Kommt zum Kurs-Faktor des Fundaments dazu (js/jahr/btc.js, höchstens × 1,5):
// zusammen höchstens × 1,95, das ist auf Level 5 noch zu schaffen (× 2,25 war es in der Simulation nicht mehr).
export const TACHIONEN = { hp: 1.3, reward: 2 };

const STAND = { name: 'Schanzenfest-Stand', icon: `${B}/icon-stand.png`, cooling: 'Der Stand füllt gerade nach.', mult: 2,
  say: ['Eine Bratwurst, ein Dosenbier. Heute doppelt.', 'Hildegard hat die Kasse. Rückgeld gibt es keins.', 'Schanzenfest ist nur einmal im Jahr.'] };
const SUESSES = { name: 'Süßigkeiten-Station', icon: `${B}/icon-suesses.png`, cooling: 'Die Schüssel wird gerade nachgefüllt.',
  say: ['Süßes oder Saures!', 'Keine M&Ms von 2019 dabei. Versprochen.', 'Nur eine Handvoll, hat Hildegard gesagt.'] };

export default {
  teile: { uptober: [UPTOBER.from, UPTOBER.to], halloween: ['2027-10-25', '2027-10-31'] },
  tage: { schanzenfest: '2027-10-28', halloween: '2027-10-31' },

  // ---------- Deko im Fenster ----------
  look: z => [z.teil.uptober && 'uptober', z.teil.halloween && 'halloween', z.tag.schanzenfest && 'schanzenfest'].filter(Boolean).join(' '),
  banner: z => (z.tag.schanzenfest ? { title: 'Schanzenfest', line: 'Heute in Hagen: Arena dreifach, Stände doppelt, Haunebu gratis.', face: 'hildegard' }
    : z.teil.halloween ? { title: 'Halloween', face: 'hildegard' } : { title: 'Uptober', face: 'christian' }),
  stops: z => (z.tag.schanzenfest ? STAND : z.teil.halloween ? SUESSES : null),
  // Schanzenfest: Hildegard taucht überall auf (sonst nur um die Hüttenbergstraße) und viermal so oft
  spawn: z => (z.tag.schanzenfest ? { weights: { hildegard: 4, ueberall: ['hildegard'] } } : null),
  charter: z => [
    ...(z.teil.uptober ? [{ id: 'm10-neuschwabenland', name: 'Neuschwabenland: Tachionenbitcoin', arena: 'neuschwabenland', text: 'Er ist zurück. Mehr HP, doppelte Belohnung, nur bis 24.10.' }] : []),
    ...(z.tag.schanzenfest ? [{ id: 'm10-hagen', name: 'Hagen, Hüttenbergstraße', arena: 'huettenberg', text: 'Schanzenfest: heute den ganzen Tag gratis, so oft du willst.' }] : []),
  ],
  deco: (z, pos, api) => (z.teil.halloween && pos ? [...geisterDeko(pos, z.now, api.state.weg), ...fledermaeuse(pos)] : []),
  onDeco: (d, api) => { if (d.geist) fangen(d, api); },
  feuerwerk: z => (z.tag.halloween ? { farben: [4, 6] } : null), // 31.10.: Grün und Lila
  news(z) {
    if (z.tag.schanzenfest) return ['Schanzenfest in Hagen: Die Arena Hüttenbergstraße zahlt heute dreifach.', 'Schanzenfest: Stände mit doppelten Sats, die Haunebu fliegt gratis nach Hagen.'];
    if (z.teil.halloween) return ['Spuk in Neuschwabenland: Das Wallet-Gespenst sucht seine Private Keys.', 'Geisterjagd: Geister-Rüther auf der Karte. Ohne Geisterfalle greift man durch.', ...(z.tag.halloween ? ['Heute Nacht über der Schanze: Feuerwerk in Grün und Lila.'] : [])];
    return ['Uptober: Christian sagt, im Oktober steigt Bitcoin immer. Jeder grüne Tag gibt einen Stempel.', 'Der Tachionenbitcoin ist zurück in Neuschwabenland.'];
  },
  mix(z) {
    if (z.tag.schanzenfest) return {
      hildegard: { appear: ['Schanzenfest! Alle auf die Hüttenbergstraße!', 'Christian! Micha! Die Bänke stellen sich nicht von allein auf!'], fight: ['Am Schanzenfest bestimme ich doppelt.', 'Heute wird nicht gestritten. Außer ich fange an.'], caught: ['Gut, aber erst nach dem Schanzenfest.'] },
      christian: { fight: ['Schanzenfest: Dosenbier plus 70 Prozent.'] },
    };
    if (z.teil.halloween) return {
      hildegard: { appear: ['Das ist kein Kostüm. Das ist mein Sonntagshut.'], fight: ['Kürbissuppe ist für alle da.'] },
      christian: { appear: ['Ich sauge heute nur den Kurs aus.'], fight: ['Vampire kaufen den Dip. Nachts.'] },
      micha: { appear: ['Die Schrauben sind von der PS3. Halten.'], fight: ['Frankenstein hat auch alles selbst gebaut.'] },
      ramona: { appear: ['Die Mumie ist aus Tüten von GAP. War Sale.'], fight: ['Süßes oder Saures? Ich hab M&Ms von 2019.'] },
      viktor: { appear: ['Ich bin verkleidet. Als Viktor.'], fight: ['Ich brauche kein Kostüm. Ich hab Argumentationslogik.'] },
    };
    return {
      christian: { appear: ['Uptober. Im Oktober steigt Bitcoin immer.', 'Grüner Tag, Stempel. So einfach ist das.'], fight: ['Im Uptober geht nichts runter. Hab ich gesagt.', 'Zehn Stempel, dann zünde ich die Rakete.'] },
      viktor: { appear: ['Uptober? Ich hab da ein anderes Gerücht gehört.'] },
      tachionen: { appear: ['Ich bin zurück. Ich war nur schon früher da.', 'Uptober war bei mir im September.'], fight: ['Deinen Stempel von morgen hab ich schon.'] },
    };
  },
  board: z => [row => (z.teil.halloween ? (row.x?.m10geister != null ? `${row.x.m10geister} von 5 Geistern` : '') : row.x?.m10stempel != null ? `${row.x.m10stempel} Uptober-Stempel` : '')],

  // ---------- Arena und Boss ----------
  bosses: {
    'm10-gespenst': { name: 'Das Wallet-Gespenst', btc: 720, art: `${B}/boss-gespenst.png`,
      fast: { name: 'Schlüsselrasseln', damage: 15, every: 2400, warn: 800, show: { prop: 'key', path: 'arc-to-me', ms: 500 } },
      charged: [
        { name: 'Seed-Phrase vergessen', damage: 10, warn: 1200, stun: 2500, show: { src: `${B}/fx-seed.png`, path: 'drop-on-me', ms: 800 } },
        { name: 'Wallet leer', damage: 12, warn: 1200, show: { src: `${B}/fx-leer.png`, path: 'crash-at-me', ms: 800 },
          sats: { pct: 0.1, max: 600, min: 50, cheap: 'Da war schon vorher nichts drauf.',
            notes: ['wallet.dat auf der alten PS3-Festplatte', 'Das Passwort stand auf einem Post-it', 'USB-Stick in der Hose mitgewaschen', 'Seed-Phrase in der M&M-Dose von 2019', 'Hardware-Wallet im PC Sale mitverkauft'] } },
        { name: 'Spukkurs', damage: 20, warn: 1200, poison: { perSec: 5, ms: 6000 }, show: { src: `${B}/fx-spukkurs.png`, path: 'arc-to-me', ms: 800 } },
        { name: 'Backup gefunden', damage: 0, warn: 1200, heal: 55, show: { src: `${B}/fx-backup.png`, path: 'rise-at-enemy', ms: 800 } },
      ],
      rules: [{ ruether: 'micha', dealt: 2 }] }, // „Ich hab das Backup!“
  },
  lines: { 'm10-gespenst': {
    appear: ['Buuuh. Hat jemand meine Seed-Phrase gesehen?', 'Ich war mal zwölf Bitcoin. Auf einer PS3.'],
    fight: ['Not your keys, not your coins. Meine Keys, keine Coins.', 'Das Passwort war der Name vom Hund. Welcher Hund?', 'Micha hat gesagt, die PS3 ist sicher.', 'Wort 17 von 24. Fing mit B an.', 'Micha sagt, er hat das Backup. Sagt er seit 2014.'],
    rage: ['GEBT MIR MEINE KEYS ZURÜCK!'], defeat: ['Ich hatte ein Backup. Auf derselben Festplatte.', 'Dann spuke ich eben im Papierkorb.'] } },
  arenas: [{ id: 'm10-spukfestung', name: 'Spukfestung Neuschwabenland', address: 'Neuschwabenland, Antarktis', boss: 'm10-gespenst',
    levels: ['Passwort vergessen', 'PIN dreimal falsch', 'Seed-Phrase verlegt', 'Festplatte formatiert', 'Coins für immer weg'],
    bg: `${B}/bg-spukfestung.png`, from: '2027-10-25', bleibt: true, charter: true, lat: -71.95, lon: 5.6, refund: 0,
    text: 'In der verlassenen Festung spukt es. Die Charter-Haunebu fliegt gratis hin.' }],
  battle: ({ z, arena }) => ({
    ...(arena.boss === 'tachionen' && z.teil.uptober && TACHIONEN),            // Rückkehr des Tachionenbitcoin
    ...(arena.id === 'huettenberg' && z.tag.schanzenfest && { reward: 3 }),    // Schanzenfest: dreifache Belohnung
  }),

  // ---------- Varianten und Kostüme (Overlays über dem echten Gesicht: css/jahr/m10-uptober-b.css) ----------
  skins: [
    { id: 'festtag', name: 'Festtag', share: 1, from: '2027-10-28', to: '2027-10-28', only: ['hildegard'] },   // steht vor dem Kostüm: am 28.10. trägt Hildegard Festtag
    { id: 'rakete', name: 'Rakete', share: 0, teil: 'uptober', only: ['christian'] },                          // nur als Belohnung für 10 Stempel
    { id: 'halloween', name: 'Halloween-Kostüm', share: 0.3, teil: 'halloween' },                              // Hexe, Vampir, Frankenstein, Mumie, Viktor als er selbst
    { id: 'geist', name: 'Geist', share: 0, teil: 'halloween' },                                               // nur aus der Geisterjagd
  ],

  // ---------- Erfolge ----------
  achievements: [
    { id: 'm10-uptober', name: 'Uptober', desc: 'Sammle 10 Uptober-Stempel.', icon: 'coin', when: (save, c) => stempelZahl(c.sys) >= UPTOBER.ziel },
    { id: 'm10-hodl', name: 'Diamantene Hände', desc: 'Bring die PS3-Wallet in „HODL“ vor Viktor in Sicherheit.', icon: 'lock', when: (save, c) => c.done('m10-hodl') },
    { id: 'm10-lichtschnell', name: 'Wieder schneller als das Licht', desc: 'Besiege den Tachionenbitcoin bei seiner Rückkehr im Uptober.', icon: 'lightning', when: (save, c) => !!c.sys?.tachionen },
    { id: 'm10-schanzenfest', name: 'Schanzenfest', desc: 'Gewinne am Schanzenfest in der Arena Hüttenbergstraße.', icon: 'beer', when: (save, c) => !!c.sys?.fest },
    { id: 'm10-suesses', name: 'Süßes verteilt', desc: 'Schaffe „Süßes oder Saures“.', icon: 'bag', when: (save, c) => c.done('m10-suesses') },
    { id: 'm10-suppe', name: 'Suppe entsorgt', desc: 'Schaffe „Hildegards Hexenküche“.', icon: 'quest', when: (save, c) => c.done('m10-hexenkueche') },
    { id: 'm10-geisterjaeger', name: 'Geisterjäger', desc: 'Fang alle fünf Geister-Rüther.', icon: 'star', when: (save, c) => geisterZahl(c.sys) >= 5 },
    { id: 'm10-backup', name: 'Backup gefunden', desc: 'Meistere die Spukfestung Neuschwabenland.', icon: 'trophy', when: (save, c) => c.arena('m10-spukfestung').mastered },
  ],
  // Karten für Rüther Wrapped: nur, was es gab (wer im Oktober nichts gesammelt hat, bekommt keine leere Karte)
  wrapped: c => [
    { id: 'm10-stempel', label: 'Uptober-Stempel', value: stempelZahl(c.sys), unit: 'grüne Tage', note: 'Christian: „Im Oktober steigt Bitcoin immer.“', face: 'christian' },
    { id: 'm10-geister', label: 'Geister gefangen', value: Object.values(c.sys?.geister || {}).reduce((a, n) => a + (+n || 0), 0), unit: 'Geister', note: 'Viktor hat sich als Viktor verkleidet.', face: 'viktor' },
  ].filter(k => k.value > 0),

  // ---------- System des Monats ----------
  system: {
    clean,
    tick(api) {
      stempeln(api);
      // Schanzenfest: eine Feed-Meldung für alle (nur der Sprecher der Online-Welt sendet)
      if (api.z.tag.schanzenfest && api.online.live && api.online.feedEinmal('schanzenfest', 'ruft das Schanzenfest aus: Hüttenbergstraße dreifach, Stände doppelt, Haunebu nach Hagen gratis!')) api.save();
    },
    sections,
    onSection(id, api) { if (id === 'tachionen') api.charter('m10-neuschwabenland'); else oeffnen(id, api); },
    screen,
    on: {
      arenaWin(e, api) {
        const z = api.z, s = api.state;
        if (z.teil.uptober && e.arena === 'neuschwabenland') s.tachionen = true;
        if (z.tag.schanzenfest && e.arena === 'huettenberg') s.fest = true;
        if (z.teil.halloween) fallenFuerSieg(e, api);
      },
      // Finale „Halloween-Party auf der Schanze“ geschafft: Feuerwerk in Grün und Lila
      quest(e, api) { if (e.id === 'm10-party' && e.result === 'success') api.fx.feuerwerk({ farben: [4, 6], n: 12 }); },
    },
    sync: api => (api.z.aktiv ? { m10stempel: stempelZahl(api.state), ...(api.z.teil.halloween && { m10geister: geisterZahl(api.state) }) } : {}),
  },
  online: { kinds: {}, sync: { m10stempel: v => zahl(v, UPTOBER.tage), m10geister: v => zahl(v, 5) } },
};
