// Probemonat (nur für Tests, im Spiel nie eingehängt): Seite B = Welt. Nutzt jeden Erweiterungspunkt von B einmal.
// Gleiche Form wie js/jahr/<monat>/welt.js.
import { jeSpieler, summe, merker, postfach, jeWoche } from '../../../js/jahr/muster.js';
import { imFenster } from '../../../js/jahr/kern.js';

const int = (v, min, max) => (Number.isFinite(+v) ? Math.max(min, Math.min(max, Math.floor(+v))) : null);
const am = (z, tag) => imFenster(tag, z.now); // Fundament 2: eigene Tage, ohne die Zeit-Info des Probemonats zu ändern

export default {
  teile: { markt: ['2027-08-01', '2027-08-10'], finale: ['2027-08-20', '2027-08-25'] },
  tage: { glockentag: '2027-08-08' },
  look: z => (z.teil.markt ? 'markt' : 'finale'),
  banner: z => ({ title: 'Probe-Banner', line: z.tag.glockentag ? 'Heute läutet die Glocke.' : 'Der Markt ist offen.', face: 'christian' }),
  bosses: {
    'm99-bulle': { name: 'Der Bulle', btc: 300, art: 'art/boss-satoshi.png',
      fast: { name: 'Hornstoß', damage: 10, every: 2500, warn: 800, show: { prop: 'block', path: 'drop-on-me', ms: 500 } },
      charged: [
        { name: 'Stampede', damage: 20, warn: 1200, poison: { perSec: 3, ms: 4000 } },
        { name: 'Margin Call', damage: 5, warn: 1200, sats: { pct: 0.1, max: 300, min: 50, notes: ['Nachschuss'], cheap: 'Kein Guthaben.' }, drainEnergy: 20, strike: 3000 },
        { name: 'Rotes Tuch', damage: 0, warn: 1200, shield: { ms: 4000, block: 0.5 }, heal: 20 },
        { name: 'Kurzschluss', damage: 0, warn: 1200, blackout: 2000, stun: 1000, self: 15, selfStun: 1500 },
      ],
      rage: { name: 'Bullenmarkt', at: 0.4, add: [{ name: 'Bullenmarkt', damage: 40, warn: 1000 }] },
      rules: [{ ruether: 'christian', taken: 2 }, { ruether: 'viktor', team: true, taken: 0.5 }, { ruether: 'micha', dealt: 2 }, { ruether: 'ramona', immune: ['Stampede'] }, { ruether: 'christian', once: { name: 'Bitcoin erklären', stun: 3000 } }] },
    'm99-kalb': { name: 'Das Kalb', btc: 120, art: 'art/boss-ps3.png', fast: { name: 'Muh', damage: 5, every: 2500, warn: 800 }, charged: [{ name: 'Milch', damage: 0, warn: 1200, heal: 10 }] },
  },
  lines: { 'm99-bulle': { appear: ['Muh.'], fight: ['Kaufen!'], rage: ['BULLENMARKT!'], defeat: ['Bärenmarkt.'] } },
  arenas: [
    { id: 'm99-statue', name: 'Bullen-Statue', boss: 'm99-bulle', bleibt: true, charter: true, lat: 40.7056, lon: -74.0134, levels: ['Eröffnung', 'Vormittag', 'Mittag', 'Nachmittag', 'Glocke'], bg: 'art/bg-bank.png',
      refund: 0.1, prize: { ruether: { rarity: 'legendaer', id: 'choice' } }, text: 'Ohne Hinfahren.' },
    { id: 'm99-stall', name: 'Der Stall', bosses: ['m99-kalb', 'm99-bulle'], teil: 'markt', bg: 'art/bg-keller.png' },
  ],
  patches: [{ boss: 'stefan', from: '2027-08-11', charged: [{ name: 'Empfehlung des Hauses', damage: 5, warn: 1200, poison: { perSec: 4, ms: 6000 } }], lines: { fight: ['Heute Abend Küstenbengel?'] } }],
  skins: [{ id: 'm99-anzug', name: 'Anzug', share: 0.25, teil: 'markt' }, { id: 'm99-fest', name: 'Festtag', share: 1, from: '2027-08-08', to: '2027-08-08', only: ['hildegard'] }],
  stops: z => ({ name: 'Hot-Dog-Stand', icon: 'art/icon-beer.png', cooling: 'Der Hot Dog zieht noch.', say: ['Mit allem.'], ...(z.tag.glockentag && { mult: 2 }), ...(z.teil.finale && { fee: 10, feeText: 'Stop-Gebühr' }) }),
  items: () => ({ supercoin: { name: 'Kamelle', desc: 'Ein Wurf mit +50 % Fangchance.', src: 'art/icon-coin.png' } }),
  shop: (z, api) => [{ id: 'm99-brief', name: 'Insider-Brief', desc: '50 % falsch.', src: 'art/icon-quest.png', cost: 2000, owned: api.inv.get('brief') ? `Im Besitz: ${api.inv.get('brief')}` : '',
    buy: a => { a.inv.add('brief'); return { ok: true, text: 'Danke für Ihren Einkauf.' }; } }],
  price: z => (z.teil.finale ? 1.5 : 1),
  band: () => ({ face: 'christian', title: 'Probe-Sale', text: 'Alles wie immer.' }),
  spawn: z => ({ weights: { hildegard: 3 }, double: z.tag.glockentag }),
  deco: (z, pos) => [{ id: 'taxi', lat: pos.lat + 0.001, lon: pos.lon, html: '<img src="art/icon-coin.png" alt="">', size: 32 }, { id: 'ei', lat: pos.lat, lon: pos.lon + 0.001, html: '<img src="art/icon-star.png" alt="">', tap: true }],
  onDeco: (d, api) => { if (d.id === 'ei') api.inv.add('ei'); },
  news: () => ['Probe-Index: plus 70 Prozent.'],
  mix: () => ({ christian: { fight: ['Ich war an der Wall Street.'] } }),
  board: () => [row => (row.x?.depot != null ? `Depot ${row.x.depot}` : '')],
  battle: ({ z, arena, done }) => ({ ...(arena.id === 'm99-statue' && done('m99-glocke') && { hp: 0.8 }), ...(arena.id === 'huettenberg' && z.tag.glockentag && { reward: 3 }), ...(z.tag.glockentag && { attacks: { 'Werfen mit Dosenbier': 2, 'Giftgas': 0 } }) }),
  // ---------- Fundament 2 ----------
  sats: z => (am(z, '2027-08-27') ? { k: 0.9, text: 'Nass' } : 1),                          // Faktor auf Sats-Belohnungen im Fenster
  sperren: [{ kampf: ['Werfen mit Dosenbier'], quest: ['beer'], from: '2027-08-27', to: '2027-09-03', grund: 'Fastenzeit: kein Dosenbier bis zum 3.9.' },
    { kampf: ['Giftgas'], from: '2027-08-27', to: '2027-08-27', grund: 'Nur nach dem Finale.', wenn: c => c.done('m99-flucht') }],
  staerken: [{ kampf: ['Handtaschen-Hieb'], faktor: 2, from: '2027-08-30', to: '2027-08-30', grund: 'Fastenbrechen' }],
  charter: z => (z.teil.finale ? [{ id: 'm99-hagen', name: 'Hagen, Schanzenfest', arena: 'huettenberg', text: 'Nur im Finale.' }] : []),
  dunkel: (z, api) => (am(z, '2027-08-28') ? { r: 60 + 20 * api.inv.get('batterie'), farbe: '#9B4DFF', inseln: [{ lat: 51.001, lon: 7, r: 30 }], wolke: ['viktor'] } : null),
  clip: z => (am(z, '2027-08-29') ? { jede: 120_000, skipAb: 20_000, titel: 'Probe-Clip' } : null),
  feuerwerk: z => (am(z, '2027-08-30') ? { farben: [4, 6] } : null),
  geburtstag: { tag: '08-26', spieler: 'Sebi', titel: 'Alles Gute, Sebi!', kerzen: 21,
    szene: [{ face: 'hildegard', text: 'Junge, komm mal her!' }, { face: 'christian', text: 'Plus 70 Prozent mehr Lebensjahre.' }],
    geschenke: [
      { von: 'christian', name: 'Kursgeschenk', text: 'Nach echter Änderung seit dem 1.1.', reward: c => ({ sats: c.kurs ? Math.max(500, Math.round(1000 * (1 + c.kurs.seitStart / 100))) : 1000 }) },
      { von: 'micha', name: 'PS3-Netzteil', text: 'Gebraucht.', reward: { give: { troedel: 1 }, names: { troedel: 'Trödelstück' } } },
      { von: 'hildegard', name: 'Ein Rüther nach Wahl', text: 'Such dir einen aus.', reward: { ruether: { rarity: 'legendaer', id: 'choice' } } },
    ],
    anzeige: 'Nur heute: Der Investment-Code als Geburtstagsedition.', extras: { sats: 2, licht: 2 },
    andere: { feed: 'hat heute Geburtstag!', knopf: 'Gratulieren', art: 'geschenk', dank: 'Dein Geschenk ist unterwegs.' } },
  wrapped: c => [{ id: 'm99-depot', label: 'Höchster Depotstand', value: c.sys?.depot || 0, unit: 'Sats', note: 'Probe-Index: plus 70 Prozent.', face: 'christian' }],   // Karte für Rüther Wrapped
  dekoBleibt: (z, pos, api) => (z.vorbei && api.inv.get('lichter') ? [{ id: 'haus', lat: pos.lat, lon: pos.lon + 0.002, html: '<img src="art/icon-star.png" alt="">' }] : []),               // Deko, die nach dem Fenster bleibt
  achievements: [
    { id: 'm99-glocke', name: 'Die Glocke', desc: 'Läute die Glocke.', icon: 'star', when: (save, c) => c.done('m99-glocke') },
    { id: 'm99-bulle', name: 'Bulle gezähmt', desc: 'Meistere die Bullen-Statue.', icon: 'trophy', when: (save, c) => c.arena('m99-statue').mastered },
    { id: 'm99-reich', name: 'Depotkönig', desc: 'Depotwert 1.000.', icon: 'coin', when: (save, c) => (c.sys?.depot || 0) >= 1000 },
  ],
  system: {
    clean(raw) { const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}; return { depot: int(r.depot, 0, 1e9) ?? 0, ticks: int(r.ticks, 0, 1e9) ?? 0, log: (Array.isArray(r.log) ? r.log : []).filter(x => typeof x === 'string').slice(-20), seen: int(r.seen, 0, 1e15) ?? 0 }; },
    tick(api) { api.state.ticks++; },
    sections: api => [{ id: 'depot', title: 'Rüther-Aktien', text: `Depotwert ${api.state.depot}`, go: 'Handeln', face: 'christian' }],
    onSection(id, api) { if (id === 'depot') api.open(); },
    screen: { title: 'Depot', mount(el) { el.innerHTML = '<p class="m99b-depot"></p>'; }, show(api) { /* zeichnet api.state */ } },
    on: {
      catch(e, api) { api.state.log.push(`catch:${e.id}`); },
      stop(e, api) { api.inv.add('bombe'); },
      arenaWin(e, api) { if (e.mastered) api.inv.add('schirm'); },
      quest(e, api) { api.state.log.push(`quest:${e.id}:${e.result}`); },
      pos(e, api) { if (e.real) api.state.log.push('pos'); },
      day(e, api) { api.state.log.push(`day:${e.day}`); },
      buy(e, api) { api.state.log.push(`buy:${e.id}`); },
    },
    sync: api => ({ depot: api.state.depot }),
    // Fundament 2: tägliche Wertung um 18 Uhr, eine Feed-Meldung für die ganze Online-Welt
    taeglich: { um: '18:00', lauf(api, tag) { api.state.log.push(`wertung:${tag}`); api.online.feedEinmal('wertung', 'Lichtwertung: die Probe führt.'); } },
  },
  online: {
    kinds: {
      'm99-depot': jeSpieler(d => (int(d?.wert, 0, 1e9) == null ? null : { wert: int(d.wert, 0, 1e9) })),
      'm99-bau': summe({ holz: 50, nagel: 200 }, { max: 120 }),
      'm99-netz': merker(['haspe', 'boele']),
      'm99-post': postfach(d => (int(d?.motiv, 0, 29) == null ? null : { motiv: int(d.motiv, 0, 29) }), { max: 3, proTag: 2 }),
      'm99-pflege': summe({ holz: 50 }, { max: 500, zeit: true }),                                              // Fundament 2: gemeinsamer Bau mit Zeitpunkt des letzten Beitrags
      'm99-woche': jeWoche(d => (int(d?.km, 0, 500) == null ? null : { km: int(d.km, 0, 500) }), { wochen: 2 }), // Fundament 2: Wochen-Rangliste
    },
    sync: { depot: v => int(v, 0, 1e9) },
  },
};
