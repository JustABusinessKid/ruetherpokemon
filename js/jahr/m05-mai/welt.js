// Mai: Vatertag und Bollerwagen (2027-05-01 bis 2027-05-31): die Welt des Monats. Gehört Agent B (Welt).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Eigene Hilfsdateien nur unter js/jahr/m05-mai/b/.
// Inhalt: Arena „Jobcenter Worringen“ mit der Sachbearbeiterin (ab 1.5., bleibt), Bollerwagen-Tour ab Vatertag (b/tour.js),
// Variante „Vatertag“, Deko (Maibäume, Bollerwagen, Bierzelt-Stops), Adolfs Geburtstag am 29.5., Erfolge.
import { ARENAS } from '../../data.js';
import { jeWoche } from '../muster.js';
import { system, meterOf, wagenHtml } from './b/tour.js';

const ART = 'art/jahr/m05-mai/b';
const JOBCENTER = { lat: 51.0633670, lon: 6.8719670 };   // ausgedacht: 25 m nördlich und 20 m westlich der Rütherschanze, wie der Keller daneben
const BRIEF = { src: `${ART}/fx-brief.png`, path: 'arc-to-me', ms: 550 };
const km = v => (typeof v === 'number' && v >= 0 && v <= 5000 ? Math.round(v * 10) / 10 : null);

// Banner, Ticker und Sprüche je Tag
const HEUTE = [
  ['tagderarbeit', 'Tag der Arbeit: Ramona hat frei. Wie immer.'], ['vatertag', 'Vatertag: Der Bollerwagen rollt.'], ['muttertag', 'Muttertag: Hildegard will Frühstück.'],
  ['pfingsten', 'Pfingsten: Bollerwagen-Rennen.'], ['geburtstag', 'Adolf hat Geburtstag.'], ['herrentag', 'Herrentag: Hildegard will um sechs essen.'],
];

export default {
  teile: { tour: ['2027-05-06', '2027-05-31'] },
  tage: { tagderarbeit: '2027-05-01', vatertag: '2027-05-06', muttertag: '2027-05-09', pfingsten: '2027-05-16', geburtstag: '2027-05-29', herrentag: '2027-05-31' },
  banner: z => ({ title: 'Bollerwagen & Maibaum', face: z.tag.muttertag || z.tag.herrentag ? 'hildegard' : z.tag.tagderarbeit ? 'ramona' : 'christian',
    line: HEUTE.find(([t]) => z.tag[t])?.[1] || (z.teil.tour ? 'Der Bollerwagen will gezogen werden.' : 'Der Maibaum steht. Noch.') }),

  // ---------- Arena „Jobcenter Worringen“: Ramonas Revier, ab 1.5., bleibt ----------
  bosses: {
    'm05-sachbearbeiterin': { name: 'Die Sachbearbeiterin', btc: 700, art: `${ART}/boss-sachbearbeiterin.png`,
      fast: { name: 'Vermittlungsvorschlag', damage: 14, every: 2400, warn: 800, show: BRIEF },
      charged: [
        { name: 'Termin um 8 Uhr', damage: 8, warn: 1200, stun: 2500, show: { src: `${ART}/fx-termin.png`, path: 'drop-on-me', ms: 800, text: 'Sie haben einen Termin!' } },
        { name: 'Leistungskürzung', damage: 12, warn: 1200, show: { src: `${ART}/fx-kuerzung.png`, path: 'arc-to-me', ms: 850 },
          sats: { pct: 0.1, max: 500, min: 50, notes: ['Kürzung um 10 Prozent', 'Kürzung um 30 Prozent', 'Meldeversäumnis', 'Fehlende Mitwirkung'], cheap: 'Bei Ihnen ist nichts mehr zu kürzen.' } },
        { name: 'Bitte ziehen Sie eine Nummer', damage: 0, warn: 1200, heal: 50, show: { src: `${ART}/fx-kaffee.png`, path: 'rise-at-enemy', text: 'Nummer 847' } },
        { name: 'Maßnahme', damage: 10, warn: 1200, poison: { perSec: 5, ms: 6000 }, show: { src: `${ART}/fx-mappe.png`, path: 'arc-to-me', ms: 850, text: 'Bewerbungstraining!' } },
      ],
      // Wut: Sanktion. Sie macht schneller und härter Schaden; die Ramonas in der Box gelten kurz als vermittelt (b/tour.js, on.rage)
      rage: { name: 'Sanktion', art: `${ART}/boss-sachbearbeiterin-wut.png`, fastEvery: 1600, chargedEvery: 7000,
        fast: { name: 'Vermittlungsvorschlag', damage: 19, every: 1600, warn: 800, show: BRIEF },
        add: [{ name: 'Sanktion', damage: 40, warn: 1000, show: { src: `${ART}/fx-stempel.png`, path: 'drop-on-me', ms: 800, text: 'SANKTION!' } }] },
      rules: [
        { ruether: 'ramona', immune: ['Vermittlungsvorschlag'] },                                                    // „Kenn ich schon“
        { ruether: 'ramona', once: { name: 'Feierabend!', away: 6000, weaken: 21_000, text: 'Sie geht um 16 Uhr' } },   // weg, danach 15 s mit gebremster Wut
        { ruether: 'christian', once: { name: 'Bitcoin erklären', stun: 3000, text: '3 s Betäubung' } },
      ] },
  },
  lines: { 'm05-sachbearbeiterin': {
    appear: ['Frau Rüther, Sie waren seit 2019 nicht da.', 'Haben Sie eine Nummer gezogen?', 'Der Termin war gestern. Um 8.'],
    fight: ['Unlimited Credits ist kein Beruf.', 'GAP ist keine Weiterbildung.', 'Der Termin war gestern. Um 8.', 'Frau Rüther, Sie waren seit 2019 nicht da.',
      'Sie stehen seit sieben Jahren in meiner Akte.', 'Dafür bin ich nicht zuständig.', 'Das Formular gibt es nur in Zimmer 3.'],
    rage: ['Sanktion! Ab jetzt gelten Sie als vermittelt.', 'Jetzt wird gekürzt.'],
    defeat: ['Dann trage ich ein: arbeitslos aus Überzeugung.', 'Ich mache jetzt Mittag.'],
  } },
  arenas: [{ id: 'm05-jobcenter', name: 'Jobcenter Worringen', address: 'Neben der Rütherschanze, 50769 Köln (ausgedacht)', boss: 'm05-sachbearbeiterin',
    levels: ['Erstgespräch', 'Eingliederungsvereinbarung', 'Vermittlungsvorschlag', 'Anhörung', 'Sanktion'], bg: `${ART}/bg-jobcenter.png`,
    bleibt: true, charter: true, ...JOBCENTER, refund: 0, text: 'Ramonas Revier. Die Charter-Haunebu bringt dich hin, hingehen musst du nicht.' }],

  // ---------- Variante, Stops, Spawns, Deko ----------
  skins: [{ id: 'vatertag', name: 'Vatertag', share: 0.2, teil: 'tour' }],   // Strohhut und Bauchladen über dem echten Gesicht (css/jahr/m05-mai-b.css)
  stops: () => ({ name: 'Bierzelt', icon: `${ART}/icon-bierzelt.png`, cooling: 'Das Fass wird gerade gewechselt.',
    say: ['Ein Kölsch für den Bollerwagen.', 'Im Zelt ist es wärmer als draußen. Und lauter.', 'Die Kapelle macht Pause. Zum Glück.', 'Pfand gibt es am Ausgang.'] }),
  spawn: z => (z.tag.vatertag ? { weights: { christian: 3, micha: 3 }, double: true } : z.tag.muttertag ? { weights: { hildegard: 3 } } : null),
  // Maibäume an den Arenen (den ganzen Mai), ab Vatertag der Bollerwagen neben dem Spieler (antippen öffnet die Tour)
  deco: (z, pos) => [
    ...[...ARENAS.filter(a => a.id !== 'keller'), { id: 'm05-jobcenter', ...JOBCENTER }].map(a => ({ id: `maibaum-${a.id}`, lat: a.lat + 0.00012, lon: a.lon + 0.00022, size: 56, html: `<img src="${ART}/deko-maibaum.png" alt="">` })),
    ...(z.teil.tour && Number.isFinite(pos?.lat) && Number.isFinite(pos?.lon) ? [{ id: 'bollerwagen', lat: pos.lat - 0.00012, lon: pos.lon + 0.0002, size: 56, tap: true, html: wagenHtml() }] : []),
  ],
  onDeco: (d, api) => { if (d.id === 'bollerwagen') api.open(); },
  news: z => [HEUTE.find(([t]) => z.tag[t])?.[1], z.teil.tour ? 'Bollerwagen-Index: plus 70 Prozent.' : 'Maibaum-Futures: stabil, solange er steht.', 'Jobcenter Worringen: Wartezeit aktuell sieben Jahre.'].filter(Boolean),
  mix: z => ({
    christian: { fight: ['Am Vatertag ist Dosenbier steuerfrei.', 'Ich sitze im Bollerwagen. Das ist Führung.'], appear: ['Wer zieht? Ich bin Vice President.'] },
    micha: { fight: ['Die Achse ist von der PS3. Die hält.'], appear: ['Der Bollerwagen hat jetzt eine Firmware.'] },
    hildegard: { fight: z.tag.muttertag ? ['Heute ist Muttertag. Benimm dich.'] : ['Um sechs wird gegessen. Auch im Mai.'], appear: ['Der Maibaum steht schief. Wer war das?'] },
    ramona: { fight: ['Kenn ich schon. Den Vorschlag hatte ich 2019.', 'Tag der Arbeit ist mein Feiertag.'], appear: ['Ich hab einen Termin. Ich geh nicht hin.'] },
    viktor: { appear: ['Ich laufe hinter dem Bollerwagen. Mit Abstand.'] },
  }),
  board: z => (z.teil.tour ? [row => (row.x?.tour != null ? `Bollerwagen ${row.x.tour.toLocaleString('de-DE')} km` : '')] : []),

  // ---------- 29.5.: Geburtstag des Spielers Adolf, jedes Jahr (den Ablauf macht der Rahmen) ----------
  geburtstag: { tag: '05-29', spieler: 'Adolf', titel: 'Alles Gute, Adolf!', kerzen: 1,
    szene: [
      { face: 'hildegard', text: 'Junge, komm mal her!' },
      { face: 'christian', text: 'Plus 70 Prozent mehr Lebensjahre.' },
      { face: 'micha', text: 'Ich hab dir was gebaut. Es war mal eine PS3.' },
      { face: 'ramona', text: 'Ich hab was Süßes dabei. Das ist noch gut.' },
      { face: 'viktor', text: 'Ich bleib hier hinten stehen. Alles Gute von hier.' },
      { face: 'hildegard', text: 'Jetzt wird ausgepackt. Um sechs gibt es Essen.' },
    ],
    geschenke: [
      { von: 'christian', name: 'Bitcoin-Zettel', text: 'Echte Sats, von Hand aufgeschrieben. Nicht verlieren.', reward: { sats: 29_050 } },
      { von: 'micha', name: 'PS3', text: 'Läuft fast. Die gehört ins Trödelalbum.', reward: { give: { 'm04-ostern:troedel': 1 }, names: { 'm04-ostern:troedel': 'Trödelstück: PS3' } } }, // ins Trödelalbum des April (js/jahr/kern.js applyReward); ohne April bleibt sie im Bollerwagen
      { von: 'ramona', name: 'M&Ms von 2019', text: 'Die Tüte ist schon offen, dann hast du es leichter.', reward: { coins: 2, give: { mms: 1 }, names: { mms: 'Tüte M&Ms von 2019' } } },
      { von: 'hildegard', name: 'Ein Rüther nach Wahl', text: 'Such dir einen aus, Junge. Aber einen ordentlichen.', reward: { ruether: { rarity: 'legendaer', id: 'choice' } } },
      { von: 'viktor', name: 'Deo, ungeöffnet', text: 'Hab ich mal geschenkt bekommen. Ich brauch das nicht.', reward: { coins: 1, give: { deo: 1 }, names: { deo: 'Deo, ungeöffnet' } } },
    ],
    anzeige: 'Nur heute: Der Investment-Code als Geburtstagsedition, 2 Geschenke.',
    extras: { sats: 2 },
    andere: { feed: 'hat heute Geburtstag!', knopf: 'Gratulieren', art: 'geschenk', text: 'Schick Adolf einen Rüther aus deiner Box. Die Wahl ist frei.', dank: 'Dein Geschenk ist unterwegs zu Adolf.' } },

  wrapped: c => [{ id: 'm05-tour', label: 'Bollerwagen-Kilometer', value: c.sys ? Math.floor(meterOf(c.sys) / 100) / 10 : 0, unit: 'km', note: 'Christian und Micha saßen drin. Gezogen hast du.', face: 'christian' }],
  achievements: [
    { id: 'm05-maibaum', name: 'Maibaum geklaut', desc: 'Hol den Maibaum vom Dorfplatz Worringen.', icon: 'star', when: (save, c) => c.done('m05-maibaum') },
    { id: 'm05-20km', name: '20 km Bollerwagen', desc: 'Zieh den Bollerwagen 20 km weit.', icon: 'map', when: (save, c) => !!c.sys && meterOf(c.sys) >= 20_000 },
    { id: 'm05-muttertag', name: 'Muttertag überlebt', desc: 'Schaff das Muttertagsfrühstück bei Hildegard.', icon: 'profile', when: (save, c) => c.done('m05-muttertag') },
    { id: 'm05-leergut', name: 'Leergut-Profi', desc: 'Bring 40 Dosen zurück. Der Automat nimmt 39.', icon: 'beer', when: (save, c) => c.done('m05-leergut') },
    { id: 'm05-rennsieger', name: 'Bollerwagen-Rennsieger', desc: 'Gewinn das Bollerwagen-Rennen an Pfingsten.', icon: 'trophy', when: (save, c) => c.done('m05-rennen') },
    { id: 'm05-arbeitslos', name: 'Arbeitslos aus Überzeugung', desc: 'Besiege die Sachbearbeiterin im Jobcenter Worringen auf Level 5.', icon: 'trophy', when: (save, c) => c.arena('m05-jobcenter').mastered },
    { id: 'm05-torte', name: 'Torte für Adolf', desc: 'Feiere Adolfs Geburtstag am 29.5. oder gratuliere ihm.', icon: 'star', when: save => !!(save.jahr?.basis?.geb?.['m05-mai'] || save.jahr?.basis?.mal?.['m05-mai:gruss']) },
  ],
  system,
  online: { kinds: { 'm05-tour': jeWoche(d => (km(d?.km) == null ? null : { km: km(d.km) })) }, sync: { tour: km } },
};
