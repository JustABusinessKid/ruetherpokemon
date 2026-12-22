// Hagener Summer Splash (2027-07-01 bis 2027-07-31): die Welt des Monats. Gehört Agent B (Welt).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Eigene Hilfsdateien nur unter js/jahr/m07-splash/b/.
// Hildegard ruft das größte Wasserfest Hagens aus, die Hüttenbergstraße runter als Wasserrutsche. Eine Genehmigung gibt es nicht.
import { imFenster } from '../kern.js';
import { now } from '../../clock.js';
import { ART, bombenArt, clean, fuellen, schirmHolen, auspacken, antworten, trocknen, kroenen, nassFaktoren, nassJetzt, heute, rname, EIMER, SCHIRME, PRO_TAG } from './b/bomben.js';
import { screen, takt } from './b/screen.js';

const B = 'art/jahr/m07-splash/b/';
const seit = (tag, t) => imFenster([tag, null], t);
// Vorrat gegen die Grenze von Eimer und Schirmständer. Belohnungen der Missionen legen darüber hinaus ab (17 Bomben bei Eimer 6): dann nur die Zahl
const stand = (n, max) => (n > max ? `${n}` : `${n} von ${max}`);

// Erfolge. ab = Termin der Mission von Agent A: Vorher ist der Erfolg nirgends zu sehen (Updates sind Überraschungen).
const ERFOLGE = [
  { id: 'm07-rutsche-gebaut', name: 'Rutsche gebaut', desc: 'Lege mit Hildegard und Micha die Plane über die ganze Hüttenbergstraße.', icon: 'quest', when: (save, c) => c.done('m07-rutsche') },
  { id: 'm07-trocken', name: 'Trocken geblieben', desc: 'Bring Viktor trocken durch ganz Hagen.', icon: 'profile', ab: '2027-07-10', when: (save, c) => c.done('m07-nass') },
  { id: 'm07-schaumparty', name: 'Schaumparty', desc: 'Baue mit Christian die Schaumkanone aus 70 Dosenbier.', icon: 'beer', ab: '2027-07-15', when: (save, c) => c.done('m07-bierdusche') },
  { id: 'm07-tretboot-koenig', name: 'Tretboot-König', desc: 'Gewinne das Tretboot-Rennen auf dem Hengsteysee.', icon: 'trophy', ab: '2027-07-25', when: (save, c) => c.done('m07-tretboot') },
  { id: 'm07-splash-koenig', name: 'Splash-König', desc: 'Lande bis zum 31.7. die meisten Treffer mit Wasserbomben.', icon: 'star', when: (save, c) => c.sys?.krone === 2 },
  { id: 'm07-hildegard-zahlt', name: 'Hildegard zahlt', desc: 'Meistere den Hausanschluss in der Hüttenbergstraße: Besiege den Wasserzähler auf Level 5.', icon: 'coin', when: (save, c) => c.arena('m07-hausanschluss').mastered },
];

export default {
  teile: {}, tage: {},
  banner: (z, api) => {
    const n = nassJetzt(api.state, +z.now);
    return { title: 'Hagener Summer Splash', face: 'hildegard', ...(n.length && { line: `${n.map(rname).join(' und ')} ${n.length > 1 ? 'sind' : 'ist'} nass: −10 % Stärke.` }) };
  },

  // ---------- Arena „Hüttenbergstraße, Hausanschluss“ (bleibt, per Charter) ----------
  bosses: {
    'm07-zaehler': { name: 'Der Wasserzähler', btc: 700, art: `${B}boss-zaehler.png`,
      fast: { name: 'Zähler dreht', damage: 14, every: 2400, warn: 800, show: { src: `${B}fx-tropfen.png`, path: 'arc-to-me', ms: 500 } },
      charged: [
        // nimmt echte Sats; ein Sieg gibt sie zurück (arena.refund)
        { name: 'Nachzahlung', damage: 10, warn: 1200, sats: { pct: 0.1, max: 500, min: 50, notes: ['Abschlag Juli', 'Nachzahlung Summer Splash', 'Grundgebühr Rutsche', 'Abwasser Hüttenbergstraße', 'Mahngebühr'], cheap: 'Dann eben Ratenzahlung beim Wasserwerk.' },
          show: { src: `${B}fx-rechnung.png`, path: 'arc-to-me', ms: 800 } },
        // Betäubung, die Bühne steht unter Wasser (css/jahr/m07-splash-b.css)
        { name: 'Rohrbruch', damage: 20, warn: 1200, stun: 2200, show: { src: `${B}fx-rohr.png`, path: 'crash-at-me', ms: 800, text: 'Land unter!' } },
        { name: 'Kalk', damage: 12, warn: 1200, poison: { perSec: 4, ms: 6000 }, show: { src: `${B}fx-kalk.png`, path: 'drop-on-me', ms: 800 } },
        // Heilung, wie „Hildegard zahlt den Strom“ der Bitcoin-Heizung
        { name: 'Hildegard zahlt das Wasser', damage: 0, warn: 1200, heal: 50, show: { prop: 'handbag', path: 'rise-at-enemy', ms: 800, text: 'Bezahlt!' } },
      ],
      rage: { name: 'Jahresabrechnung', fastEvery: 1500, chargedEvery: 5500 },   // alle Attacken kommen schneller
      rules: [{ ruether: 'viktor', taken: 0.5 }] },                               // der Zähler kennt ihn: seit Jahren kein Wasser verbraucht
  },
  lines: { 'm07-zaehler': {
    appear: ['*dreht sich schneller, als erlaubt ist*', 'Hausanschluss Hüttenbergstraße. Verbrauch: alles.', 'Hildegard hat die Rutsche angeschlossen. An mich.'],
    fight: ['Jeder Tropfen wird gezählt.', 'Das zahlt alles Hildegard.', 'Kubikmeter! Kubikmeter!', 'Christian sagt, der Wasserpreis steigt um 70 Prozent.', 'Viktor? Kein Verbrauch seit Jahren. Den lasse ich in Ruhe.'],
    rage: ['JAHRESABRECHNUNG!', 'Jetzt wird abgelesen!'],
    defeat: ['Zählerstand: null. Wasser abgestellt.', 'Die Rechnung geht trotzdem an Hildegard.'],
  } },
  arenas: [{ id: 'm07-hausanschluss', name: 'Hüttenbergstraße, Hausanschluss', address: 'Hüttenbergstraße 55, 58091 Hagen (Hausanschluss im Keller)', boss: 'm07-zaehler',
    levels: ['Abschlag', 'Nachzahlung', 'Mahnung', 'Sperrandrohung', 'Wasser abgestellt'], bg: `${B}bg-hausanschluss.png`,
    // 25 m südlich und 15 m östlich der Arena Hüttenbergstraße, damit die Schilder nicht übereinander liegen
    bleibt: true, charter: true, lat: 51.3438464, lon: 7.4880115, refund: 0,
    text: 'Im Juli fliegt die Charter-Haunebu gratis nach Hagen. Hin und zurück, ohne Uhrzeit.' }],
  // nass = −10 % Stärke für diesen Rüther, eine Stunde lang, in jedem Kampf
  battle: ({ z, save }) => nassFaktoren(save?.jahr?.['m07-splash']?.sys, +z.now),

  // ---------- Varianten: Splash-Rüther mit Schwimmflügeln und Taucherbrille, 25 % der Spawns ----------
  skins: [{ id: 'splash', name: 'Splash', share: 0.25 }],

  // ---------- Deko ----------
  stops: () => ({ name: 'Planschbecken', icon: `${B}icon-planschbecken.png`, cooling: 'Das Becken läuft noch voll.',
    say: ['Einmal untertauchen.', 'Die Ente bleibt drin.', 'Hier werden Wasserbomben gefüllt.', 'Das Wasser zahlt Hildegard. Sagt Hildegard.', 'Nicht vom Beckenrand springen.'] }),
  news: z => ['Hagener Summer Splash: Hildegard ruft das größte Wasserfest Hagens aus.', 'Ordnungsamt Hagen: Für die Hüttenbergstraße liegt keine Genehmigung vor.',
    'Wasserwerk meldet Rekordverbrauch an einem einzigen Hausanschluss.', 'Christian: Wasser-Aktien plus 70 Prozent.',
    ...(seit('2027-07-05', z.now) ? ['PC Sale: Wasserpistolen eingetroffen. Solange der Vorrat reicht.'] : []),
    ...(seit('2027-07-10', z.now) ? ['Ganz Hagen sucht Viktor. Er ist immer noch trocken.'] : [])],
  mix: () => ({
    christian: { appear: ['Wasser-Aktien. Plus 70 Prozent.'], fight: ['Dosenbier ist auch Wasser. Größtenteils.'], caught: ['Gut. Aber die Badehose bleibt an.'] },
    hildegard: { appear: ['Die Rutsche geht bis ganz runter. Punkt.'], fight: ['Eine Genehmigung brauche ich nicht. Ich bin die Genehmigung.'], caught: ['Dann wird eben bei dir gerutscht.'] },
    micha: { appear: ['Wasserpistolen hab ich im Laden. Fünfzig Stück.'], fight: ['Die PS3 ist wasserdicht. Glaub ich.'] },
    viktor: { appear: ['Ich bleibe trocken. Aus Prinzip.'], fight: ['Ich hab vor dem Freibad gestanden. Reicht.'] },
    ramona: { appear: ['Schwimmflügel gab es bei GAP im Sale.'], fight: ['Ich kauf alle Wasserpistolen. Unlimited Credits.'] },
  }),
  board: () => [row => (row.x?.splash > 0 ? `${row.x.splash} Splash-Treffer` : '')],

  // ---------- Erfolge und Jahresrückblick ----------
  get achievements() { const t = now(); return ERFOLGE.filter(a => !a.ab || seit(a.ab, t)); },
  wrapped: c => [{ id: 'm07-treffer', label: 'Wasserbomben-Treffer', value: c.sys?.treffer || 0, unit: 'Treffer',
    note: c.sys?.krone === 2 ? 'Splash-König 2027.' : `Selbst nass geworden: ${c.sys?.nassGeworden || 0}-mal.`, face: 'hildegard' }],

  // ---------- System „Wasserbomben“ ----------
  system: {
    clean,
    tick(api) {
      let dirty = trocknen(api.state, +api.now());
      if (auspacken(api).length) dirty = true;
      if (kroenen(api)) dirty = true;
      if (dirty) api.save();
      antworten(api); // sendet höchstens eine offene Antwort und speichert selbst
      takt(api);
    },
    sections: api => [{ id: 'bomben', title: 'Wasserbomben', face: 'hildegard', go: 'Werfen',
      text: `Eimer ${stand(api.inv.get('bombe'), EIMER)} · Schirme ${stand(api.inv.get('schirm'), SCHIRME)} · heute ${heute(api)} von ${PRO_TAG} geworfen` }],
    onSection(id, api) { if (id === 'bomben') api.open(); },
    screen,
    on: {
      catch(e, api) { fuellen(api, 'Fang'); },
      stop(e, api) { fuellen(api, 'Planschbecken'); },
      arenaWin(e, api) { schirmHolen(api); },
    },
    sync: api => (api.state.treffer ? { splash: api.state.treffer } : null),   // Zusatz in der Rangliste erst ab dem ersten Treffer
  },
  online: {
    kinds: { [ART]: bombenArt },
    sync: { splash: v => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(100_000, Math.floor(v)) : null) },
  },
};
