// Weinlese an der Mosel (2027-09-01 bis 2027-09-30): die Welt des Monats. Gehört Agent B (Welt).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Eigene Hilfsdateien nur unter js/jahr/m09-mosel/b/.
// Arena „Campingplatz Mosel“ mit dem Platzwart, System „Postkarten“ (b/postkarten.js, b/screen.js), Camping-Variante, Deko, Erfolge.
import { postfach } from '../muster.js';
import { ART, KIND, MOSEL, clean, fang, pruefen, empfangen, punkte, tagOf, cleanKarte } from './b/postkarten.js';
import { screen } from './b/screen.js';

// Der Platz liegt an der Moselschleife (kein echter Betrieb): Ziel der Charter-Haunebu, bleibt danach Ziel der normalen Haunebu
const PLATZ = { lat: 50.1035, lon: 7.1128 };
const FX = n => `${ART}/fx-${n}.png`;
const img = (n, cls = '') => `<img${cls ? ` class="${cls}"` : ''} src="${ART}/${n}.png" alt="">`;

// Stefan ist Camping-Nachbar: Sprüche am Campingkocher und im September auch im Kieser-Studio. Nie über Viktors Geruch.
export const STEFAN = [
  'Bulletproof Coffee vom Campingkocher. Die Butter schmilzt solidarisch.',
  'Camping ist gelebte Umverteilung. Jeder hat gleich wenig Platz.',
  'Ich bin breit. Das Zelt ist schmal. Das System!',
  'Der Stellplatz gehört allen. Sag das mal dem Platzwart.',
  'Nach dem Kaffee Kieser auf der Wiese. Langsam hoch, langsam runter.',
];

// Kartendeko: Mücken und erstes Herbstlaub rund um den Spieler (fest im Gelände verankert, das Laub wird im Lauf des Monats mehr),
// dazu der Platz an der Mosel mit Zelten, Wohnwagen und Stefans Campingkocher (antippen = Spruch)
const DY = 0.0012, DX = 0.0018;
const hash = (a, b, k) => { let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(k, 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const LAGER = [['zelt', -3, -4], ['wohnwagen', 2, -5], ['zelt', 4, 3], ['wohnwagen', -5, 2], ['zelt', -1, 6], ['wohnwagen', 6, -1]]
  .map(([n, y, x], i) => ({ id: `m09-lager-${i}`, lat: PLATZ.lat + y * 0.00012, lon: PLATZ.lon + x * 0.00018, html: img(`deko-${n}`), size: 40 }));
const KOCHER = { id: 'm09-kocher', lat: PLATZ.lat - 0.0002, lon: PLATZ.lon + 0.00045, html: img('deko-kocher', 'm09b-kocher'), size: 44, tap: true };
export function deko(z, pos) {
  const out = [...LAGER, KOCHER];
  if (!pos || !Number.isFinite(pos.lat) || !Number.isFinite(pos.lon)) return out;
  const cy = Math.round(pos.lat / DY), cx = Math.round(pos.lon / DX), laub = 0.08 + z.now.getDate() * 0.008;
  for (let a = cy - 2; a <= cy + 2; a++) for (let b = cx - 2; b <= cx + 2; b++) {
    const h = hash(a, b, 1), at = { lat: (a + (hash(a, b, 2) - 0.5) * 0.6) * DY, lon: (b + (hash(a, b, 3) - 0.5) * 0.6) * DX };
    if (h < 0.14) out.push({ id: `m09-muecken-${a}-${b}`, ...at, html: img('deko-muecken', 'm09b-muecken'), size: 44 });
    else if (h < 0.14 + laub) out.push({ id: `m09-laub-${a}-${b}`, ...at, html: img('deko-laub', 'm09b-laub'), size: 30 });
  }
  return out;
}

export default {
  teile: {}, tage: {},
  // ---------- Arena „Campingplatz Mosel“: Der Platzwart hat Viktors Wasser-Sabotage aus „Nie wieder duschen“ nie vergessen ----------
  bosses: {
    'm09-platzwart': { name: 'Der Platzwart', btc: 700, art: `${ART}/boss-platzwart.png`,
      fast: { name: 'Platzordnung', damage: 14, every: 2400, warn: 800, show: { src: FX('zettel'), path: 'arc-to-me', ms: 500 } },
      charged: [
        { name: 'Wasser wieder an!', damage: 30, warn: 1200, vs: { viktor: 2 }, show: { src: FX('wasser'), path: 'crash-at-me', ms: 700, text: 'Wasser marsch!' } },
        { name: 'Ruhezeit', damage: 0, warn: 1200, stun: 3000, show: { src: FX('ruhe'), path: 'drop-on-me', ms: 800, text: 'Ruhe!' } },
        { name: 'Stellplatzgebühr', damage: 8, warn: 1200, show: { src: FX('gebuehr'), path: 'arc-to-me', ms: 800 },
          sats: { pct: 0.1, max: 500, min: 50, cheap: 'Dann schreib ich es an.', notes: ['Stellplatz mit Moselblick', 'Kurtaxe', 'Strompauschale', 'Duschmarken', 'Hundegebühr, auch ohne Hund', 'Müllgebühr'] } },
        { name: 'Weinprobe', damage: 0, warn: 1200, heal: 50, show: { src: FX('wein'), path: 'rise-at-enemy', ms: 800 } },
      ] },
  },
  lines: { 'm09-platzwart': {
    appear: ['Anmeldung ist vorn. Und zwar vor dem Aufbauen.', 'Ich kenn euch. Ihr seid die mit dem Wasser.', 'Platzordnung, Paragraf eins: Ich hab recht.'],
    fight: ['Wer hat damals die Anschlüsse zugedreht? Ich weiß es.', 'Mittagsruhe ist von eins bis drei. Auch für Bitcoin.', 'Das Vorzelt steht zwanzig Zentimeter über der Parzelle.',
      'Das Wasser läuft wieder. Dafür hab ich gesorgt.', 'Duschmarken nur gegen Vorkasse.', 'Der Schlauch ist geladen.'],
    rage: ['Jetzt gibt es Platzverweis!', 'Drei Tage ohne Wasser. Das vergess ich nie!'],
    defeat: ['Dann macht doch eure eigene Platzordnung.', 'Die Kurtaxe zahlt ihr trotzdem.'],
  } },
  arenas: [{ id: 'm09-campingplatz', name: 'Campingplatz Mosel', address: 'Moselufer, Stellplatz 12', boss: 'm09-platzwart',
    levels: ['Anmeldung', 'Kurtaxe', 'Mittagsruhe', 'Abmahnung', 'Platzverweis'], bg: `${ART}/bg-campingplatz.png`,
    bleibt: true, charter: true, lat: PLATZ.lat, lon: PLATZ.lon, refund: 0, // refund 0: Ein Sieg gibt die Stellplatzgebühr genau zurück
    text: 'Die Charter-Haunebu fliegt gratis an die Mosel. Der Platzwart wartet schon.' }],
  // Stefan redet im September auch im Kieser-Studio vom Camping
  patches: [{ boss: 'stefan', from: '2027-09-01', to: '2027-09-30', lines: { fight: STEFAN } }],
  // ---------- Camping-Rüther: Anglerhut und Badelatschen über dem echten Gesicht (css/jahr/m09-mosel-b.css) ----------
  skins: [{ id: 'camping', name: 'Camping', share: 0.2 }],
  // ---------- Deko im Fenster ----------
  stops: () => ({ name: 'Weinstand', icon: `${ART}/icon-weinstand.png`, cooling: 'Der Federweiße gärt noch.', say: ['Ein Schoppen geht immer.', 'Federweißer, frisch vom Fass.', 'Dosenbier führen wir nicht.'] }),
  deco: deko,
  onDeco: (d, api) => { if (d.id === 'm09-kocher') api.toast(`Stefan: „${STEFAN[Math.floor(+api.now() / 1000) % STEFAN.length]}“`, { icon: 'beer' }); },
  news: () => ['Mosel: Federweißer plus 70 Prozent.', 'Der Platzwart meldet: Das Wasser läuft wieder.', 'Campingplatz Mosel: Duschmarken werden knapp.'],
  mix: () => Object.fromEntries(Object.entries(MOSEL).map(([id, fight]) => [id, { fight }])),
  board: () => [row => (row.x?.m09album != null ? `Album ${row.x.m09album}` : '')],
  wrapped: c => { const st = clean(c.sys), p = punkte(st); return [{ id: 'm09-album', label: 'Postkarten-Album', value: p.gesamt, unit: 'Punkte', note: `${st.raus} Karten verschickt, ${p.bekommen} Motive bekommen.`, face: 'hildegard' }]; },
  // ---------- Erfolge ----------
  achievements: [
    { id: 'm09-eingeparkt', name: 'Eingeparkt', desc: 'Stell den Wohnwagen auf den Stellplatz.', icon: 'map', when: (save, c) => c.done('m09-wohnwagen') },
    { id: 'm09-duschverweigerer', name: 'Duschverweigerer', desc: 'Bring Viktor ungeduscht durch die Duschkontrolle.', icon: 'lock', when: (save, c) => c.done('m09-duschpflicht') },
    { id: 'm09-geschwaenzt', name: 'Frühsport geschwänzt', desc: 'Schleich dich bei Stefans Frühsport zurück in den Schlafsack.', icon: 'lightning', when: (save, c) => c.done('m09-fruehsport') },
    { id: 'm09-fass', name: 'Federweißer', desc: 'Leere das Fass am Weinstand.', icon: 'beer', when: (save, c) => c.done('m09-federweisser') },
    { id: 'm09-kanukoenig', name: 'Kanu-König', desc: 'Gewinne die Kanutour auf der Mosel.', icon: 'trophy', when: (save, c) => c.done('m09-kanu') },
    { id: 'm09-dauercamper', name: 'Dauercamper', desc: 'Meistere die Arena Campingplatz Mosel.', icon: 'star', when: (save, c) => c.arena('m09-campingplatz').mastered },
  ],
  // ---------- System „Postkarten“ ----------
  system: {
    clean,
    tick(api) { const post = empfangen(api), r = pruefen(api); if (post.length || r.neu.length || r.seiten.length) screen.show(api); }, // offener Screen zieht nach
    sections: api => {
      const st = api.state, p = punkte(st);
      return [{ id: 'karten', title: 'Postkarten', face: 'hildegard', go: 'Album', done: st.voll === 1,
        text: `${p.motive} von 30 Motiven · Album ${p.gesamt} Punkte · ${st.tag === tagOf(api.now()) ? 'heute verschickt' : 'heute noch keine Karte verschickt'}` }];
    },
    onSection(id, api) { api.open(); },
    screen,
    on: { catch(e, api) { if (api.z.aktiv) fang(api.state, e, tagOf(api.now())); } },
    sync: api => { const g = punkte(api.state).gesamt; return g ? { m09album: g } : {}; },
  },
  online: {
    // eine Karte je Tag sendet das Spiel (Stand „tag“); das Fach selbst lässt zwei je Absender und Tag durch, weil es Tage in fester
    // Zeit UTC+1 zählt und eine Karte kurz nach Mitternacht sonst verloren ginge. Je Empfänger bleiben die letzten 30 liegen.
    kinds: { [KIND]: postfach(cleanKarte, { max: 30, proTag: 2 }) },
    sync: { m09album: v => (Number.isInteger(v) && v >= 0 && v <= 60 ? v : null) },
  },
};
