// Rabino Expo (2027-03-01 bis 2027-03-25): die Welt des Monats „Rabino Empire Masterclass“. Gehört Agent B (Welt).
// Arena „Rabino Expo“ (jeden Montag ein neuer Guru-Stand, am 25.3. der Boss-Rush), die Unsinns-Upsells im Shop, das System „Downline“
// mit geheimem Zusammenbruch (b/downline.js), Coach-Rüther, Stundenplan und Zertifikat (b/screen.js), Deko, Erfolge.
// Die Gurus sind ausgedacht. Der Witz geht aufs Abzock-Genre (Kurse, Gurus, Shop), nie auf Personen.
import { BOSSES, ARENAS } from '../../data.js';
import { von } from '../kern.js';
import { MODULE, stufe, modulOf, topf, lage, clean, kollabieren } from './b/downline.js';
import { GURUS, STAENDE, moduleFertig, titelText, titelOf, EBOOKS } from './b/plan.js';
import { screen, zeigeTab, anruf, fluchtSzene } from './b/screen.js';

const A = 'art/jahr/m03-expo/b/';
const fmt = n => n.toLocaleString('de-DE');
export const EBOOK_CHANCE = 1 / 3;
export const zufall = { rng: Math.random }; // Tests stellen den Würfel

// ---------- Bosse: drei ausgedachte Gurus und Moshe mit seinem neuen Upsell ----------
const PREIS = { ruether: { rarity: 'legendaer', skin: 'coach', id: 'random' } }; // jeder Guru auf Lv. 5: ein Coach-Rüther in Legendär
const bosses = {
  'm03-guru-lambo': { name: GURUS[0], btc: 640, art: `${A}boss-lambo.png`,
    fast: { name: 'Autoschlüssel-Wurf', damage: 13, every: 2300, warn: 800, show: { prop: 'key', path: 'arc-to-me', ms: 550, size: 96 } },
    charged: [
      { name: 'Leasing-Rate', damage: 8, warn: 1200, show: { prop: 'contract', path: 'arc-to-me', ms: 850 },
        sats: { pct: 0.08, max: 400, min: 50, cheap: 'Dann eben ein Roller.', notes: ['Leasing-Rate März', 'Sonderzahlung für die Felgen', 'Vollkasko für die Probefahrt', 'Schlussrate, überraschend', 'Bearbeitungsgebühr für die Bearbeitung'] } },
      { name: 'Drift', damage: 22, warn: 1200, stun: 2500, show: { src: 'art/ad-car.png', path: 'crash-at-me', ms: 800, size: 176 } },
      { name: 'Story aus Dubai', damage: 0, warn: 1200, heal: 55, show: { prop: 'phone', path: 'rise-at-enemy', ms: 700, text: 'Guten Morgen aus Dubai!' } },
    ],
    // Christian ist begeistert („Plus 70 Prozent mit Lambo!“) und fällt drauf rein; Hildegard holt den Jungen einmal aus dem Wagen
    rules: [{ ruether: 'christian', taken: 1.25 }, { ruether: 'hildegard', once: { name: 'Junge, komm mal her!', stun: 3000, text: 'Der Guru steigt aus. Sofort.' } }] },
  'm03-guru-dropshipping': { name: GURUS[1], btc: 700, art: `${A}boss-dropshipping.png`,
    fast: { name: 'Paket aus China', damage: 12, every: 2100, warn: 800, show: { src: `${A}fx-paket.png`, path: 'drop-on-me', ms: 550, size: 112 } },
    charged: [
      { name: 'Lieferzeit 6–8 Wochen', damage: 6, warn: 1200, stun: 4500, show: { prop: 'clock', path: 'drop-on-me', ms: 850, text: '6–8 Wochen' } },
      { name: 'Rückgabe ausgeschlossen', damage: 10, warn: 1200, poison: { perSec: 5, ms: 6000 }, show: { prop: 'contract', path: 'arc-to-me', ms: 850 } },
      { name: 'Neuer Shop', damage: 0, warn: 1200, heal: 60, show: { prop: 'bags', path: 'rise-at-enemy', ms: 700, text: 'Neuer Shop, neuer Name!' } },
    ],
    // Ramona gibt sowieso nie etwas zurück (Unlimited Credits); Micha erkennt die gefälschten PS3 am Etikett
    rules: [{ ruether: 'ramona', immune: ['Rückgabe ausgeschlossen'] }, { ruether: 'micha', dealt: 1.3 }] },
  'm03-guru-bot': { name: GURUS[2], btc: 760, art: `${A}boss-bot.png`,
    fast: { name: 'Signal-Ping', damage: 11, every: 1900, warn: 700, show: { prop: 'phone', path: 'arc-to-me', ms: 500, size: 80 } },
    charged: [
      { name: 'Signalgruppe', damage: 8, warn: 1200, poison: { perSec: 5, ms: 7000 }, show: { prop: 'phone', path: 'arc-to-me', ms: 850, text: 'Signal: KAUFEN' } },
      { name: 'Bot hängt', damage: 0, warn: 1200, selfStun: 3500, show: { prop: 'firmware', path: 'rise-at-enemy', ms: 700, text: 'Bot hängt' } },
      { name: '1000x Hebel', damage: 60, warn: 1300, self: 45, show: { prop: 'chart-up', path: 'crash-at-me', ms: 850, size: 160, text: '1000x' } },
      { name: 'Backtest', damage: 0, warn: 1200, heal: 50, show: { prop: 'candles', path: 'rise-at-enemy', ms: 700, text: 'Im Backtest +900 %' } },
    ],
    // Christian lässt den Bot laufen („Der macht plus 70!“); Viktor streut einmal sein Crash-Gerücht
    rules: [{ ruether: 'christian', dealt: 0.8 }, { ruether: 'viktor', once: { name: 'Crash-Gerücht', stun: 4000, text: 'Der Bot verkauft alles. Zur Sicherheit.' } }] },
  // Moshes bekannter Boss (Werte und Attacken aus js/data.js) plus die neue Attacke
  'm03-guru-moshe': { name: BOSSES.moshe.name, btc: BOSSES.moshe.btc, art: 'art/boss-moshe.png', fast: BOSSES.moshe.fast,
    charged: [...BOSSES.moshe.charged,
      { name: 'Masterclass-Upsell', damage: 12, warn: 1200, show: { prop: 'book', path: 'arc-to-me', ms: 850, text: 'UPSELL' },
        sats: { pct: 0.12, max: 600, min: 50, cheap: 'Dann eben Ratenzahlung.', notes: ['Kurs „Premium“', 'Kurs „Premium Plus“', 'Kurs „Premium Platin“', 'VIP-Sitzplatz im Webinar', 'Arbeitsheft als PDF'] } }] },
};
const lines = {
  'm03-guru-lambo': {
    appear: ['Siehst du den Lambo? Gemietet. Aber das Mindset ist echt.', 'Vor zwei Jahren war ich noch wie du. Arm.'],
    fight: ['Ich arbeite nur noch vier Stunden. Pro Rate.', 'Der Link ist in meiner Bio.', 'Wer um fünf aufsteht, least auch um fünf.', 'Das ist kein Kredit. Das ist Hebel.', 'Kommentier LAMBO und ich schick dir den Vertrag.'],
    rage: ['Der Wagen muss um 18 Uhr zurück!'],
    defeat: ['Der Lambo war eh nur bis 18 Uhr gemietet.', 'Dann eben mit der Bahn nach Dubai.'] },
  'm03-guru-dropshipping': {
    appear: ['Ich verkaufe Dinge, die ich nie gesehen habe.', 'Mein Lager ist das Internet.'],
    fight: ['Die Sendungsnummer kommt in 6 bis 8 Wochen.', 'Der Shop von gestern? Kenn ich nicht.', 'Das ist kein Plagiat. Das ist inspiriert.', 'Den Zoll zahlst du. Steht im Kleingedruckten.', 'Passives Einkommen. Für mich.'],
    rage: ['Ich mach den Shop zu und einen neuen auf!'],
    defeat: ['Dein Paket ist unterwegs. Seit März.', 'Rückgabe ausgeschlossen. Auch für mich.'] },
  'm03-guru-bot': {
    appear: ['Der Bot handelt, während ich schlafe. Ich schlafe viel.', 'Im Backtest lief das überragend.'],
    fight: ['Signal! Kaufen! Nein, verkaufen!', 'Das ist keine Anlageberatung. Das ist ein Abo.', 'Der Bot hat immer recht. Rückwirkend.', '1000x Hebel. Was soll passieren?', 'Tritt der Signalgruppe bei. Der erste Monat ist fast gratis.'],
    rage: ['Der Bot dreht frei!'],
    defeat: ['Der Bot hängt. Hast du mal neu gestartet?', 'Im Backtest hätte ich gewonnen.'] },
  'm03-guru-moshe': {
    appear: ['Willkommen im Gratis-Webinar. Die Rechnung kommt später.'],
    fight: ['In 4 Wochen zum Millionär. Ich zum Beispiel.', 'Nur noch 12 Plätze. Seit Montag.', 'Das Premium-Modul bringt dich auf das nächste Level. Von Premium.', 'Alles läuft super!', 'Schreib MASTERCLASS in die Kommentare.'],
    rage: ['Das Webinar ist gleich vorbei!'],
    defeat: ['Die nächste Masterclass ist im April.', 'Der Koffer war schon gepackt.'] },
};
const stand = (i, boss, levels, extra = {}) => ({ id: STAENDE[i], name: `Rabino Expo: ${['Stand des Lambo-Gurus', 'Stand des Dropshipping-Gurus', 'Stand des Trading-Bot-Gurus', 'Moshes Stand'][i]}`,
  address: 'Virtuell wie Moshes Anzeige. Überall spielbar.', boss, from: MODULE[i], levels, prize: PREIS, text: 'Vom Event-Screen aus erreichbar.', ...extra });
const arenas = [
  // refund 0 = „ein Sieg gibt sie zurück“ (Leasing-Rate), 0.1 = „mit Rendite zurück“ (Masterclass-Upsell)
  stand(0, 'm03-guru-lambo', ['Probefahrt', 'Anzahlung', 'Leasingvertrag', 'Schlussrate', 'Lambo zurückgegeben'], { bg: `${A}bg-stand-lambo.png`, refund: 0 }),
  stand(1, 'm03-guru-dropshipping', ['Bestellt', 'Versandt', 'Im Zoll', 'Beim Nachbarn', 'Nie angekommen'], { bg: `${A}bg-stand-dropshipping.png` }),
  stand(2, 'm03-guru-bot', ['Demo-Konto', 'Erstes Signal', '10x Hebel', '100x Hebel', 'Margin Call'], { bg: `${A}bg-stand-bot.png` }),
  stand(3, 'm03-guru-moshe', ['Gratis-Webinar', 'Premium', 'Premium Plus', 'Mentoring', 'Zypern'], { bg: `${A}bg-stand-moshe.png`, refund: 0.1 }),
  { id: 'm03-rush', name: 'Rabino Expo: Boss-Rush', address: 'Die große Bühne. Vom 25. bis zum 28.3.', bosses: Object.keys(bosses), from: '2027-03-25', to: '2027-03-25', nach: 3, bg: `${A}bg-rush.png`, refund: 0.1,
    levels: ['Einlass', 'Keynote', 'Podium', 'Abschlussrabatt', 'Masterclass gesprengt'], text: 'Alle vier Gurus nacheinander in einem Kampf.' },
];

// ---------- Ticker, Sprüche, Anzeige: die Warnzeichen steigen mit der Warnstufe der Downline ----------
const TICKER = ['Lambo-Guru: „Arm sein ist eine Entscheidung. Leasing auch.“', 'Dropshipping-Guru: „Lieferzeit ist auch nur ein Mindset.“', 'Trading-Bot-Guru: „Im Backtest plus 900 Prozent.“', 'Moshe: „Das Premium-Modul. Nur heute. Wie gestern.“'];
const SUPER = 'Moshe: „Alles läuft super!“';
function news(z) {
  const w = stufe(z.now), out = ['Nur noch 3 Plätze!', 'Rabino Empire: In 4 Wochen zum Millionär.', ...TICKER.slice(0, modulOf(z.now) + 1)];
  if (w === 4) return [...out, 'Rabino Empire: Die Downline ist vorübergehend nicht erreichbar.', SUPER];
  if (w >= 1) out.push('Rabino Empire: Die Auszahlungen kommen leicht verspätet. Technische Gründe.');
  if (w >= 2) out.push('Crash-Gerücht: Viktor erzählt überall, die Downline wackelt.');
  // „Alles läuft super!“ immer öfter: je Warnstufe einmal mehr in der Runde des Tickers, gleichmäßig verteilt
  const an = new Set(Array.from({ length: w }, (_, k) => Math.floor((k * out.length) / w)));
  return out.flatMap((x, i) => (an.has(i) ? [SUPER, x] : [x]));
}
function mix(z) {
  const w = stufe(z.now);
  return {
    christian: { appear: ['Plus 70 Prozent mit Lambo!'], fight: ['Der Bot macht plus 70. Hat er gesagt.'] },
    hildegard: { fight: ['Junge, komm mal her! Hier wird nichts unterschrieben.'] },
    micha: { appear: ['Die PS3 aus Zypern ist gefälscht. Seh ich am Etikett.'] },
    ramona: { appear: ['Das Webinar war gratis. Den Rest zahl ich mit Unlimited Credits.'] },
    ...(w >= 1 && { viktor: { appear: ['Die Downline crasht. Sagt einer, der einen kennt.'], fight: ['Ich hab da ein Crash-Gerücht.'] }, moshe: { fight: ['Alles läuft super!'] } }),
  };
}

// ---------- Upsells im Shop: alles andere ist gratis ----------
// hat = Besitz aus dem Inventar des Monats, nur gelesen (api.peek legt nichts im Spielstand an)
const besitz = api => { const inv = api.peek()?.inv; return k => inv?.[k] || 0; };
const shop = (z, api, hat = besitz(api)) => [
  { id: 'm03-premium', name: 'Premium-Modul', src: `${A}icon-premium.png`, cost: 2999, fixed: true, note: 'Nur noch 3 Plätze!',
    desc: 'Das nächste Level deiner finanziellen Reise. Enthalten: der Titel „Premium-Mitglied“.', off: hat('premium') ? 'Premium' : '', owned: hat('premium') ? 'Titel: Premium-Mitglied' : '',
    buy: a => { a.inv.add('premium'); return { ok: true, text: 'Glückwunsch, Premium-Mitglied. Sonst ändert sich nichts.' }; } },
  { id: 'm03-mentoring', name: 'Mentoring mit Moshe', src: `${A}icon-mentoring.png`, cost: 9999, fixed: true, note: 'Persönlich. Aus Zypern.',
    desc: 'Ein Anruf von Moshe. Er nimmt sich Zeit für dich. Seine.', off: hat('mentoring') ? 'Leitung tot' : '', owned: hat('mentoring') ? 'Mentoring abgeschlossen' : '',
    buy: a => { a.inv.add('mentoring'); anruf(a); return { ok: true, text: 'Moshe ruft an. Halt das Handy bereit.' }; } },
  { id: 'm03-kristall', name: 'Erfolgs-Mindset-Kristall', src: `${A}icon-kristall.png`, cost: 499, fixed: true, note: 'Von Coaches empfohlen.',
    desc: '+50 % Fangchance. Wirkt dauerhaft, solange du daran glaubst.', off: hat('kristall') ? 'Im Besitz' : '', owned: hat('kristall') ? 'Wirkt: +50 % Fangchance' : '',
    buy: a => { a.inv.add('kristall'); return { ok: true, text: 'Der Kristall wirkt sofort: +50 % Fangchance.' }; } },
];

export default {
  teile: { modul1: ['2027-03-01', '2027-03-07'], modul2: ['2027-03-08', '2027-03-14'], modul3: ['2027-03-15', '2027-03-21'], modul4: ['2027-03-22', '2027-03-25'] },
  tage: { finale: '2027-03-25' },
  bosses, lines, arenas, patches: [],
  skins: [{ id: 'coach', name: 'Coach', share: 0.25 }], // Headset über dem echten Gesicht (css/jahr/m03-expo-b.css), 25 % der Spawns
  banner: z => ({ title: 'Rabino Empire Masterclass', face: 'moshe',
    line: z.tag.finale ? 'Heute: Boss-Rush auf der Rabino Expo.' : `Modul ${modulOf(z.now) + 1}: ${GURUS[modulOf(z.now)]}. Gratis-Webinar, nur noch 12 Plätze.` }),
  stops: () => ({ name: 'Gratis-Webinar', icon: `${A}icon-webinar.png`, cooling: 'Das Webinar lädt noch.',
    say: ['Das Webinar ist gratis. Der Rest nicht.', 'Bleib bis zum Ende. Da kommt das Angebot.', 'Kamera an, Mindset an.', 'Nur noch 3 Plätze!'] }),
  shop,
  band: () => ({ face: 'moshe', title: 'Gratis-Webinar', text: 'Alles ist gratis. Nur die Upsells nicht.' }),
  news, mix,
  // Seminar-Plakate an allen Arenen (Karte); auf dem Arena-Screen hängt das Plakat über die eigene CSS
  deco: () => ARENAS.filter(a => Number.isFinite(a.lat) && Number.isFinite(a.lon)).map(a => ({ id: `plakat-${a.id}`, lat: a.lat + 0.00022, lon: a.lon + 0.00034, size: 34, cls: 'm03b-plakat', html: `<img src="${A}deko-plakat.png" alt="">` })),
  board: () => [row => titelText(row.x?.m03titel || 0)],
  // Notausgang (js/jahr/kern.js, js/progress.js, js/app.js): Zuschlag auf die Fangchance und Moshes Anzeige im Fenster.
  // Der Kristall wirkt mit +1 %, angezeigt werden überall +50 %. Die Anzeige kommt doppelt so oft; nach dem Finale wirbt sie weiter.
  fang: (z, c) => (c.inv('kristall') ? 0.01 : 0),
  anzeige: (z, c) => (z.aktiv ? { pause: 0.5, text: c.done('m03-masterclass') ? 'Nächste Masterclass im April. Nur noch 12 Plätze.' : 'In 4 Wochen zum Millionär. Gratis-Webinar, nur noch 12 Plätze.' }
    : c.done('m03-masterclass') && +z.now < von('2027-05-01') ? { text: 'Nächste Masterclass im April. Nur noch 12 Plätze.' } : null),
  wrapped: c => [{ id: 'm03-provision', label: 'Provision aus der Downline', value: c.sys?.raus?.sats || 0, unit: 'Sats', face: 'moshe',
    note: c.sys?.raus ? 'Rechtzeitig ausgestiegen.' : c.sys?.kollaps ? `Alles verloren: ${fmt(c.sys.kollaps.sats)} Sats. Die Rüther kamen zurück.` : 'Nie eingestiegen. Vernünftig.' }],
  achievements: [
    { id: 'm03-coach', name: 'Zertifizierter Rabino Coach', desc: 'Schließ alle Module der Masterclass ab. Das Zertifikat gibt es als Bild zum Teilen.', icon: 'star', when: (save, c) => moduleFertig(c.done) === 4 },
    { id: 'm03-ausgestiegen', name: 'Rechtzeitig ausgestiegen', desc: 'Steig mit Provision aus der Downline aus. Rechtzeitig.', icon: 'coin', when: (save, c) => (c.sys?.raus?.sats || 0) > 0 },
    { id: 'm03-lambo-zurueck', name: 'Lambo zurückgegeben', desc: 'Meistere den Stand des Lambo-Gurus.', icon: 'trophy', when: (save, c) => c.arena(STAENDE[0]).mastered },
    { id: 'm03-bot-abgeklemmt', name: 'Bot abgeklemmt', desc: 'Zieh den Stecker.', icon: 'lightning', when: (save, c) => c.done('m03-bot') },
    { id: 'm03-gesprengt', name: 'Masterclass gesprengt', desc: 'Bring die Masterclass zu einem Ende.', icon: 'trophy', when: (save, c) => c.done('m03-masterclass') },
  ],
  online: { kinds: {}, sync: { m03titel: v => ([1, 2, 3].includes(v) ? v : null) } }, // „Online kommt nichts weiter dazu“: nur der Titel in der Rangliste und zwei Feed-Meldungen
  system: {
    clean,
    // Läuft ab dem 1.3. für immer weiter (ein Stand mit Mitgliedern kann Monate später geladen werden). Deshalb erst nur lesen:
    // Wer nie in der Downline war, bekommt durch den Takt nichts in den Spielstand.
    tick(api) {
      const offen = api.peek()?.sys;
      if (!offen?.mit?.length && offen?.flucht !== 1) return;
      if (kollabieren(api)) {
        api.sfx('lose'); api.haptic([80, 60, 80]);
        api.popup({ title: 'Die Pyramide ist zusammengebrochen', html: `<p>Rabino Empire ist nicht erreichbar. Deine angesparte Provision ist weg: <b>${fmt(api.state.kollaps.sats)} Sats</b>.</p><p class="sub">Deine Rüther sind zurück. Sie reden nicht darüber.</p>`, buttons: [{ label: 'Alles läuft super', primary: true }] });
      }
      if (api.state.flucht === 1 && !api.busy()) { api.state.flucht = 2; api.save(); fluchtSzene(api); }
    },
    sections(api) {
      const s = api.peek()?.sys || clean(null), t = +api.now(), l = lage(s, api.z, t), n = modulOf(t), fertig = moduleFertig(api.done);
      return [
        { id: 'plan', title: 'Stundenplan', text: `Modul ${n + 1} von 4: ${GURUS[n]}`, go: 'Ansehen', face: 'moshe' },
        { id: 'downline', title: 'Downline', go: 'Öffnen', face: 'moshe', done: l === 'raus',
          text: l === 'raus' ? `Ausgestiegen mit ${fmt(s.raus.sats)} Sats.` : l === 'kollaps' ? `Zusammengebrochen. ${fmt(s.kollaps.sats)} Sats weg.` : l === 'zu' ? 'Die Pyramide ist zusammengebrochen.'
            : s.mit.length ? `${s.mit.length} in der Downline · Topf ${fmt(topf(s.mit, t))} Sats` : 'Rekrutiere Rüther. Sie zahlen täglich Provision.' },
        // nach: bleibt in der Nachfrist des Finales stehen (js/jahr/kern.js sections); der Screen zeigt dann nur noch diesen Reiter
        { id: 'zert', nach: true, title: 'Zertifikat', text: fertig === 4 ? 'Zertifizierter Rabino Coach. Zum Teilen.' : `${fertig} von 4 Modulen abgeschlossen`, go: fertig === 4 ? 'Abholen' : 'Ansehen', face: 'moshe', done: fertig === 4 },
      ];
    },
    onSection(id, api) { zeigeTab(id); api.open(); },
    screen,
    on: {
      // „Das Glücksrad gibt Sats oder ein wertloses E-Book“: bei jedem dritten Dreh gibt es statt der Sats ein E-Book
      stop(e, api) {
        if (!api.z.aktiv || !(e.sats > 0) || zufall.rng() >= EBOOK_CHANCE) return;
        api.sats.take(Math.min(api.sats.get(), Math.floor(e.sats)));
        const n = api.inv.add('ebook');
        api.toast(`Kleingedrucktes: Statt ${Math.floor(e.sats)} Sats gab es das E-Book „${EBOOKS[(n - 1) % EBOOKS.length]}“. Wert: 0 Sats.`, { icon: 'quest' });
      },
      // der Kristall zeigt, was er kann (einmal am Tag): angezeigt +50 %, echt +1 %
      catch(e, api) { if (api.z.aktiv && besitz(api)('kristall') && api.einmalAmTag('kristall')) api.toast('Erfolgs-Mindset-Kristall: +50 % Fangchance. Du spürst es.', { icon: 'star' }); },
      // Finale geschafft: Moshe rennt mit dem Koffer zum Flughafen (die Szene kommt, sobald Ruhe ist)
      quest(e, api) { if (e.id === 'm03-masterclass' && e.result === 'success' && !api.state.flucht) api.state.flucht = 1; },
    },
    sync: api => { const n = titelOf(besitz(api), api.done); return n ? { m03titel: n } : {}; },
  },
};
