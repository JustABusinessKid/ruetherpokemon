// Rüther GO × Wall Street (2027-01-07 bis 2027-01-31): die Welt des Monats. Gehört Agent B (Welt).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Eigene Hilfsdateien nur unter js/jahr/m01-wallstreet/b/.
// Drei Arenen in New York (bleiben danach als Haunebu-Ziele), das System „Rüther-Aktien“ (b/aktien.js, Screen b/depot.js),
// Wall-Street-Rüther, Hot-Dog-Stände, Taxis, Börsenticker, Glockenszene am 31.1., Erfolge. Übergabe: docs/jahr/m01-wallstreet-b.md
import * as A from './b/aktien.js';
import { screen, glockeHtml } from './b/depot.js';

const ART = 'art/jahr/m01-wallstreet/b/';
const sats = n => `${A.fmt(n)} Sats`;
const show = (bild, path, ms, text) => ({ src: `${ART}fx-${bild}.png`, path, ms, ...(text && { text }) });
const ARENEN = ['m01-statue', 'm01-parkett', 'm01-turm'];

export default {
  teile: {},
  tage: { finale: '2027-01-31' },
  // Banner: Titel „New York“; die Zeile darunter nennt der Rahmen (neue Mission, Fortschritt), nur am 31.1. die Glocke
  banner: z => ({ title: 'New York', face: 'viktor', ...(z.tag.finale && { line: 'Heute läutet Viktor die Glocke.' }) }),

  // ---------- Drei Arenen in New York: 5 Level, normaler Kampf, bleiben nach dem Januar ----------
  bosses: {
    'm01-bulle': { name: 'Der Bulle', btc: 560, art: `${ART}boss-bulle.png`,
      fast: { name: 'Hornstoß', damage: 16, every: 2400, warn: 800, show: show('horn', 'crash-at-me', 500) },
      charged: [
        { name: 'Stampede', damage: 24, warn: 1200, stun: 2000, fx: 'wild', prop: 'speech', flavour: 'MUUUH!' },   // Betäubung: „sprachlos“
        { name: 'Bullenmarkt', damage: 0, warn: 1200, heal: 50, show: show('hausse', 'rise-at-enemy', 800, 'Bullenmarkt!') },
        { name: 'Rotes Tuch', damage: 12, warn: 1200, poison: { perSec: 5, ms: 6000 }, show: show('tuch', 'arc-to-me', 800) },
      ] },
    'm01-wolf': { name: 'Der Wolf vom Parkett', btc: 680, art: `${ART}boss-wolf.png`,
      fast: { name: 'Verkaufszettel', damage: 15, every: 2300, warn: 800, show: show('zettel', 'arc-to-me', 550) },
      charged: [
        { name: 'Penny-Stocks', damage: 12, warn: 1200, poison: { perSec: 4, ms: 6000 }, show: show('penny', 'drop-on-me', 800) },
        { name: 'Telefon-Pitch', damage: 8, warn: 1200, stun: 2500, fx: 'phone' },                                    // Betäubung: „am Telefon“
        { name: 'Champagnerdusche', damage: 0, warn: 1200, heal: 55, show: show('sekt', 'rise-at-enemy', 800) },
      ] },
    'm01-leerverkaeufer': { name: 'Der Leerverkäufer', btc: 760, art: `${ART}boss-leerverkaeufer.png`,
      fast: { name: 'Short-Order', damage: 17, every: 2300, warn: 800, show: show('short', 'crash-at-me', 500) },
      charged: [
        { name: 'Margin Call', damage: 48, warn: 1200, show: show('margin', 'drop-on-me', 850, 'Margin Call!') },    // großer Treffer
        { name: 'Insider-Info', damage: 10, warn: 1200, stun: 2200, fx: 'wild', prop: 'speech', flavour: 'Psst. Morgen fällt alles.' },
        { name: 'Bailout', damage: 0, warn: 1200, heal: 60, show: show('bailout', 'rise-at-enemy', 800) },
      ],
      rules: [{ ruether: 'christian', taken: 2 }] },   // „Christian geshortet“: Hat er Christian vor sich, trifft er ihn doppelt
  },
  lines: {
    'm01-bulle': {
      appear: ['Schnaub.', 'Plus 70 Prozent? Das ist mein Text.', 'Mich streichelt jeder Tourist. Du nicht.'],
      fight: ['Bei mir geht es nur nach oben.', 'Christian reibt mir seit Jahren die Hörner. Für den Kurs.', 'Viktor stand schon vor mir. Lange. Ich hab die Luft angehalten.', 'Rot? Wo ist hier rot?'],
      rage: ['BULLENMARKT!'],
      defeat: ['Bärenmarkt. Ich leg mich hin.', 'Sag Christian, die 70 Prozent waren von mir.'],
    },
    'm01-wolf': {
      appear: ['Kaufen oder verkaufen? Egal. Ich verdiene an beidem.', 'Ein Vice President? Zeig mal die Visitenkarte.', 'Der mit dem Geruch bleibt draußen.'],
      fight: ['Diese PS3 ist eine Wallet? Verkauf ich dir zurück. Mit Aufschlag.', 'Unlimited Credits gibt es nicht. Außer bei mir, mit Zinsen.', 'Um sechs wird gegessen? Um sechs wird gehandelt.',
        'Ich hab noch nie jemanden vor der Börse stehen sehen. So lange.', 'Unterschreib hier. Und hier. Und hier.'],
      rage: ['Das Telefon klingelt. Es ist für dich!'],
      defeat: ['Verkauft. Unter Wert.', 'Den Zettel könnt ihr behalten.'],
    },
    'm01-leerverkaeufer': {
      appear: ['Ich wette gegen euch. Gegen alle fünf.', 'Christian? Den hab ich geshortet.', 'Bei mir fällt alles. Das ist das Geschäftsmodell.'],
      fight: ['Plus 70 Prozent. Ich halte dagegen.', 'VIKT leerverkaufen ist mein Lieblingsgeschäft.', 'Hildegard zahlt den Strom? Dann shorte ich den Strom.', 'Die M&Ms sind sieben Jahre alt und trotzdem mehr wert als euer Depot.'],
      rage: ['Margin Call! Nachschießen!'],
      defeat: ['Eingedeckt. Zum Höchstkurs.', 'Christian steigt. Ich hasse es, wenn er recht hat.'],
    },
  },
  arenas: [
    { id: 'm01-statue', name: 'Bullen-Statue', address: 'Bowling Green, New York', boss: 'm01-bulle', bg: `${ART}bg-statue.png`, bleibt: true, charter: true, lat: 40.705576, lon: -74.013421,
      levels: ['Kalb', 'Jungbulle', 'Bulle', 'Bullenmarkt', 'Allzeithoch'], text: 'Die Charter-Haunebu landet neben dem Bullen. Im Januar gratis.' },
    { id: 'm01-parkett', name: 'Börsenparkett', address: 'Wall Street, New York', boss: 'm01-wolf', bg: `${ART}bg-parkett.png`, bleibt: true, charter: true, lat: 40.706877, lon: -74.011265,
      levels: ['Praktikant', 'Analyst', 'Vice President', 'Managing Director', 'Der Wolf persönlich'], text: 'Viktor stand hier nur davor. Du darfst rein.' },
    { id: 'm01-turm', name: 'Hedgefonds-Turm', address: 'Park Avenue, New York', boss: 'm01-leerverkaeufer', bg: `${ART}bg-turm.png`, bleibt: true, charter: true, lat: 40.756320, lon: -73.974580,
      levels: ['Lobby', '12. Stock', '40. Stock', 'Chefetage', 'Dachterrasse'], text: 'Ganz oben sitzt einer, der gegen Christian wettet.' },
  ],

  // ---------- Sammeln: Wall-Street-Rüther (Anzug und Hosenträger über dem echten Gesicht), 25 % der Spawns im Januar ----------
  skins: [{ id: 'wallstreet', name: 'Wall Street', share: 0.25 }],

  // ---------- Deko im Fenster ----------
  stops: () => ({ name: 'Hot-Dog-Stand', icon: `${ART}icon-hotdog.png`, cooling: 'Die Würstchen ziehen noch.',
    say: ['Ein Hot Dog. Mit allem.', 'Christian will in Bitcoin zahlen. Der Verkäufer nimmt nur Dollar.', 'Hildegard: Das zählt nicht. Um sechs wird gegessen.', 'Ramona nimmt drei. Unlimited Credits.',
      'Viktor stellt sich an. Die Schlange löst sich auf.', 'Micha fragt, ob der Stand eine PS3 in Zahlung nimmt.'] }),
  // Der Börsenticker in der Kopfzeile zeigt die Rüther-Aktien (neben dem echten BTC-Kurs): Nachrichten des Tages und die sechs Kurse
  news: z => A.tickerZeilen(z.now),
  // Gelbe Taxis fahren über die Karte: vier feste Plätze in einem Raster um den Spieler, die CSS lässt sie fahren
  deco: (z, pos) => (pos && Number.isFinite(pos.lat) && Number.isFinite(pos.lon) ? [[0.0011, -0.0016], [-0.0008, 0.0021], [0.0019, 0.0012], [-0.0017, -0.0009]].map(([dy, dx], i) => (
    { id: `m01-taxi${i}`, lat: Math.round(pos.lat / 0.004) * 0.004 + dy, lon: Math.round(pos.lon / 0.006) * 0.006 + dx, html: `<img src="${ART}taxi.png" alt="">`, size: 44, cls: `m01b-taxi m01b-taxi${i % 2}` })) : []),
  // Moshes Anzeige im Shop: der Wall-Street-Insider-Brief (sagt den Kurs von morgen voraus und liegt in der Hälfte der Fälle falsch).
  // An Tagen mit Kurssturz gehört die Kopfzeile dem Shop-Rabatt des echten BTC-Kurses (js/jahr/btc.js).
  band: z => (A.briefTipps(A.tagKey(z.now)).length && !z.kurs?.rabatt ? { face: 'moshe', title: 'Wall-Street-Insider-Brief', text: 'Der Kurs von morgen. Heute schon. Über 1.000 Millionäre lesen mit.' } : null),
  shop: (z, api) => {
    const stand = A.briefStand(api.state, z.now);
    return [{ id: 'm01-brief', name: 'Wall-Street-Insider-Brief', desc: 'Moshe kennt den Kurs von morgen. Alle sechs Titel, schwarz auf weiß. Ohne Gewähr, Rückgabe ausgeschlossen.', src: `${ART}icon-brief.png`, cost: A.BRIEF,
      owned: stand === 'gelesen' ? 'Die Ausgabe von heute liegt in deinem Depot.' : '', note: 'Nur noch 12 Exemplare.', off: stand === 'gelesen' ? 'Gelesen' : stand === 'zu' ? 'Vergriffen' : '',
      buy: a => { if (A.briefStand(a.state, a.now()) !== 'frei') return { ok: false, reason: 'schon' }; a.state.brief = A.tagKey(a.now()); return { ok: true, text: 'Der Brief liegt in deinem Depot. Danke für Ihren Einkauf.' }; } }];
  },
  mix: () => ({
    christian: { appear: ['New York. Hier kennt man mich noch als Vice President.', 'Mein Kürzel ist CHRI. Kaufen.'], fight: ['An der Wall Street steigt bei mir alles um 70 Prozent. Wie zu Hause.', 'Das Konto ist für Bitcoin.'] },
    hildegard: { appear: ['Junge, komm mal her! Um sechs wird gegessen.', 'So ein Hot Dog ist kein Abendessen.'], fight: ['Auch in New York bestimme ich, wann gegessen wird.'] },
    micha: { appear: ['Ich hab drei PS3 im Handgepäck. Hardware-Wallets für den Hedgefonds.'], fight: ['Die Wall Street läuft auf meiner Firmware.', 'PC Sale hat jetzt eine Filiale im Hotelzimmer.'] },
    viktor: { appear: ['Diesmal geh ich rein. Nicht nur davor.', 'Ich läute die Glocke. Ungeschlagene Argumentationslogik.'], fight: ['Der Spürhund mag mich.', 'VIKT leerverkaufen? Das riecht nach Verlust.'] },
    ramona: { appear: ['Fifth Avenue! Unlimited Credits!', 'GAP gibt es hier in groß.'], fight: ['Fünf Tüten sind kein Limit.', 'Feierabend! Ich trag nichts mehr.'] },
  }),
  // Depotwert als Spalte der Online-Rangliste (geht mit der normalen Rangliste-Meldung mit: sync-Feld depot)
  board: () => [row => (Number.isFinite(row.x?.depot) ? `Depot ${sats(row.x.depot)}` : '')],
  wrapped: c => [{ id: 'm01-depot', label: 'Höchster Depotstand', value: c.sys?.hoch || 0, unit: 'Sats', note: c.sys?.shortGewinn ? 'Gegen Viktor gewettet. Und gewonnen.' : 'Rüther-Aktien an der Wall Street, Januar.', face: 'christian' }],

  achievements: [
    { id: 'm01-glocke', name: 'Die Glocke', desc: 'Viktor läutet die Eröffnungsglocke.', icon: 'star', when: (save, c) => c.done('m01-glocke') },
    { id: 'm01-wolf', name: 'Wolf gezähmt', desc: 'Meistere alle drei Arenen in New York auf Lv. 5.', icon: 'trophy', when: (save, c) => ARENEN.every(id => c.arena(id).mastered) },
    { id: 'm01-short', name: 'Gegen Viktor gewettet', desc: 'Mach Gewinn mit einem Leerverkauf von VIKT.', icon: 'coin', when: (save, c) => !!c.sys?.shortGewinn },
    { id: 'm01-credits', name: 'Unlimited Credits', desc: 'Schaffe die Fifth Avenue, ohne dass Christian die Karte sperrt.', icon: 'bag', when: (save, c) => !!c.sys?.credits },
  ],

  // ---------- System: Rüther-Aktien ----------
  system: {
    clean: A.clean,
    tick(api) {
      if (api.busy()) return;
      const z = api.z;
      if (z.vorbei) { // Börsenschluss: 31.1. um Mitternacht, alles zum Schlusskurs in Sats. Wer im Januar nie da war, hat keinen Stand: nichts anfassen
        { const st = api.peek()?.sys; if (!st || st.aus) return; }
        const r = A.auszahlen(api);
        api.save();
        if (!r.zeilen.length) return;
        api.sfx('coin'); api.fx.regen(21);
        api.popup({ title: 'Börsenschluss', html: `<p>Die Börse in New York ist zu. Dein Depot wurde zum Schlusskurs ausgezahlt.</p><ul class="m01b-aus">${r.zeilen.map(x => `<li><span>${x.n} ${x.id}${x.short ? ' (leer verkauft)' : ''}</span><span>${sats(x.wert)}</span></li>`).join('')}</ul><p><b>+${sats(r.total)}</b></p>` });
        return;
      }
      if (!z.aktiv) return;
      const s = api.state, t = api.now();
      if (s.aus) return;
      const weg = A.marginCall(api, t), wert = A.depotwert(s, t), neuHoch = wert > s.hoch;
      if (weg) api.toast(`Margin Call! VIKT hat sich verdoppelt, deine Sicherheit ist weg: −${sats(weg)}`, { icon: 'coin', kind: 'sats' });
      if (neuHoch) s.hoch = wert;
      // Finale am 31.1.: Wer an dem Tag öffnet, sieht die Glockenszene (einmal)
      const glocke = z.tag.finale && !s.glocke;
      if (glocke) s.glocke = true;
      if (weg || glocke || neuHoch) api.save();
      if (glocke) { api.sfx('levelup'); api.haptic([40, 60, 80]); api.popup({ title: 'Die Glocke', html: glockeHtml(), buttons: [{ label: 'Weiter', primary: true }] }); }
      screen.stunde(api);
    },
    sections: api => [{ id: 'depot', title: 'Rüther-Aktien', text: `Depotwert ${sats(A.depotwert(api.state, api.now()))}. Sechs Titel, 1 % Gebühr. Viktor kann man leerverkaufen.`, go: 'Handeln', face: 'christian' }],
    onSection(id, api) { if (id === 'depot') api.open(); },
    screen,
    on: {
      // Erfolg „Unlimited Credits“: Fifth Avenue geschafft, ohne dass jemand Ramona erwischt hat (Christian sperrt sonst die Karte)
      // Kartensperre = Christian hält Ramona mit Tüte fest; nur das kostet in der Mission Sats (summary.cost, so meldet es A). summary.caught zählt auch die Detektive.
      quest(e, api) { if (e.id === 'm01-fifth' && e.result === 'success' && !e.summary?.cost) api.state.credits = true; },
    },
    sync: api => (api.z.aktiv && !api.state.aus ? { depot: A.depotwert(api.state, api.now()) } : null),
  },
  online: { kinds: {}, sync: { depot: v => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(1e12, Math.floor(v)) : null) } },
};
