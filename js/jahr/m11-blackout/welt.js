// Blackout (2027-11-01 bis 2027-11-27): die Welt des Monats. Gehört Agent B (Welt).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Logik: b/system.js (rein), Oberfläche: b/ansicht.js.
// Christians Mega-Farm in Hildegards Keller legt am 1.11. um 0:00 das Verbundnetz lahm: Die Karte ist überall dunkel, zu sehen ist
// nur, was im Lichtkegel liegt. Sieben Umspannwerke (Missionen von Agent A) holen das Netz Stadtteil für Stadtteil zurück, für beide
// Spieler gemeinsam (Online-Art m11-netz). Am 27.11. kommt mit dem Hauptschalter die Farbe zurück.
import { merker } from '../muster.js';
import { WERKE, NETZ, ART, LICHT, tagVon, clean, stufe, radius, kerzenAn, lichtTick, beiStop, beiFang, beiSieg, netzTick, sendeTick, schalter, sichtbar, dekoUm } from './b/system.js';
import { zeige, mount, show, lebt, auftakt, lichtAn } from './b/ansicht.js';

const P = 'art/jahr/m11-blackout/b/';
const BOSS = 'm11-miningfarm', ARENA = 'm11-umspannwerk';
const DOSENBIER = 'Werfen mit Dosenbier';
// Christians Kursgeschenk am 3.11.: 21.000 Sats („weil 21 Millionen“) mal der echten Änderung des BTC-Kurses seit dem 1.1.,
// mindestens 2.100, höchstens 63.000; ohne Kurs (offline) die 21.000
export const kursgeschenk = k => (k && Number.isFinite(k.seitStart) ? Math.min(63_000, Math.max(2100, Math.round(21_000 * (1 + k.seitStart / 100)))) : 21_000);
export const WUERFEL = { rng: Math.random }; // Zufall der Grubenlampe (Tests stellen ihn fest)

const BRUMM = ['Brrrrrrr. Das Aggregat läuft mit Diesel und gutem Willen.', 'Brrrrrrr. Reicht für einen Kühlschrank. Christian wollte es mieten.', 'Brrrrrrr. Micha fragt, ob da ein PS3-Netzteil reinpasst.'];
let brumm = 0, gespeichert = 0;
const amNetz = s => { const n = stufe(s); return `${n} ${n === 1 ? 'Stadtteil' : 'Stadtteile'} am Netz`; };
const dunkelJetzt = api => api.z.aktiv && !api.state.an; // der Blackout läuft noch

export default {
  teile: {}, tage: { geburtstag: '2027-11-03', finale: '2027-11-27' },

  // ---------- Arena „Umspannwerk Hagen“: per Charter erreichbar, bleibt dauerhaft ----------
  bosses: {
    [BOSS]: { name: 'Christians Mining-Farm', btc: 850, art: `${P}boss-miningfarm.png`,
      fast: { name: 'Hashrate', damage: 9, every: 1600, warn: 800, show: { src: `${P}fx-hash.png`, path: 'arc-to-me', ms: 420, size: 96 } },
      charged: [
        { name: 'Überhitzung', damage: 18, warn: 1200, poison: { perSec: 6, ms: 6000 }, show: { prop: 'heat', path: 'crash-at-me', ms: 800 } },      // Brand
        { name: 'Kurzschluss', damage: 8, warn: 1200, blackout: 2000, show: { src: `${P}fx-kurzschluss.png`, path: 'drop-on-me', ms: 700 } },        // 2 s komplett schwarz
        { name: 'Lüfterorkan', damage: 50, warn: 1400, show: { prop: 'fan', path: 'crash-at-me', ms: 850, text: 'Ausweichen!' } },                    // wer nicht ausweicht, fliegt
        { name: 'Block gefunden!', damage: 0, warn: 1200, heal: 70, show: { prop: 'block', path: 'rise-at-enemy' } },                                // Heilung
      ],
      // Wut „Difficulty Adjustment“: Die Schwierigkeit wird angepasst, nach oben. Schneller, und die neue Attacke halbiert 4 s lang jeden Treffer.
      rage: { name: 'Difficulty Adjustment', at: 0.5, fastEvery: 1200, chargedEvery: 6500, art: `${P}boss-miningfarm-wut.png`,
        add: [{ name: 'Difficulty Adjustment', damage: 30, warn: 1000, shield: { ms: 4000, block: 0.5 }, show: { src: `${P}fx-hash.png`, path: 'crash-at-me', ms: 700, text: 'Schwierigkeit rauf!' } }] },
      rules: [{ ruether: 'christian', dealt: 0.5 }] }, // „Nicht mein Baby“: Christian macht nur halben Schaden
  },
  lines: { [BOSS]: {
    appear: ['Hashrate läuft aber.', 'Das ist kein Stromausfall. Das ist Proof of Work.', '*4.000 Lüfter laufen an*'],
    fight: ['Die Farm rechnet sich. Plus 70 Prozent.', 'Strom ist genug da. Nur eben bei mir.', 'Das Netz war vorher schon schwach.', 'Die Stromrechnung geht an Hildegard.', 'Ich war Vice President. Ich weiß, was eine Sicherung aushält.'],
    rage: ['Difficulty Adjustment! Ab jetzt wird es schwerer.'],
    defeat: ['Hashrate null. Das ist nur eine Korrektur.', 'Dann mine ich eben bei Micha im Laden weiter.'],
  } },
  arenas: [{ id: ARENA, name: 'Umspannwerk Hagen', address: 'Hauptumspannwerk, 58099 Hagen', boss: BOSS, bg: `${P}bg-umspannwerk.png`,
    levels: ['Testlauf', 'Volllast', 'Überhitzt', 'Netz weg', 'Halving'], bleibt: true, charter: true, lat: 51.3987, lon: 7.5262,
    text: 'Christians Mining-Farm hängt am Hauptumspannwerk. Christian macht hier nur halben Schaden: „Nicht mein Baby.“' }],

  // ---------- Varianten: Overlay über dem echten Gesicht (css/jahr/m11-blackout-b.css) ----------
  skins: [
    { id: 'stirnlampe', name: 'Stirnlampe', share: 0.25 },                    // 25 % der Spawns im Blackout
    { id: 'grubenlampe', name: 'Grubenlampe', share: 0, from: '2027-11-21' }, // nur als Belohnung: alle sieben Stadtteile am Netz
  ],

  // ---------- Dunkle Karte ----------
  // Lichtkegel um den Spieler aus der gewählten Quelle (Akku, Batterie, Grubenlampe) und den Stadtteilen am Netz, dazu Lichtinseln:
  // angezündete Stops (1 h) und die Kerzen hinter den dunklen Fenstern. Rüther im Dunkeln als Augenpaar, Viktor als grüne Wolke.
  dunkel(z, api) {
    const s = api.state;
    zeige(s);
    if (s.an) return null;
    return { r: radius(s), farbe: '#F2C94C', augen: true, wolke: ['viktor'], text: 'Zu dunkel. Mach Licht oder geh näher ran.',
      inseln: [...kerzenAn(s, +z.now).map(k => ({ lat: k.lat, lon: k.lon, r: LICHT.kerze.r })),
        ...dekoUm(api.pos()).filter(d => d.art === 'fenster').map(d => ({ lat: d.lat, lon: d.lon, r: LICHT.fenster }))] };
  },

  // ---------- Deko im Fenster ----------
  banner: (z, api) => ({ title: 'Blackout', face: 'christian', line: api.state.an ? 'Das Licht ist wieder an.' : stufe(api.state) ? `${amNetz(api.state)} · Licht ${radius(api.state)} m` : 'Ganz Hagen ist dunkel. Hashrate läuft aber.' }),
  stops: () => ({ name: 'Kerzenstand', icon: `${P}icon-kerze.png`, cooling: 'Die Kerze brennt noch. Komm später wieder.',
    say: ['Eine Kerze. Brennt eine Stunde.', 'Dosenbier gibt es erst wieder mit Strom.', 'Die Kühlung ist aus. Die Kerzen nicht.'] }),
  // Moshes Powerbank: 4.999 Sats, leer. Licht gibt es nicht zu kaufen.
  shop: (z, api) => [{ id: 'm11-powerbank', name: 'Powerbank „Rabino Power“', desc: 'Nie wieder im Dunkeln. 20.000 mAh laut Verpackung. Ladezustand: siehe Kleingedrucktes.', src: `${P}icon-powerbank.png`, cost: 4999,
    note: 'Nur solange der Strom weg ist. Über 1.000 Kunden sitzen schon im Hellen.', owned: api.inv.get('powerbank') ? `Im Besitz: ${api.inv.get('powerbank')}, leer` : '',
    buy: a => { a.inv.add('powerbank'); return { ok: true, text: 'Die Powerbank ist leer. Aufladen ist nicht im Preis enthalten.' }; } }],
  deco: (z, pos, api) => (api.state.an ? [] : dekoUm(pos).map(d => ({ id: d.id, lat: d.lat, lon: d.lon, size: d.art === 'fenster' ? 36 : 40, tap: d.art === 'aggregat',
    html: `<img class="m11b-${d.art}" src="${P}deko-${d.art}.png" alt="">` }))),
  onDeco(d, api) { api.haptic([30, 30, 30, 30, 30]); api.toast(BRUMM[brumm++ % BRUMM.length], { icon: 'lightning' }); },
  news: z => ['Stromausfall im ganzen Verbundnetz: Hagen, Köln und Worringen sind dunkel.', 'Christian: „Hashrate läuft aber.“', 'Kerzen fast ausverkauft. Die Dosenbier-Stops stellen um.',
    ...(z.tag.geburtstag ? ['Block 03-11 bestätigt.'] : [])],
  mix: () => ({
    christian: { appear: ['Hashrate läuft aber.'], fight: ['Das ist kein Blackout. Das ist Proof of Work.'] },
    hildegard: { appear: ['Christian! Was hast du im Keller gemacht?'], fight: ['Die Stromrechnung kriegst du.'] },
    micha: { appear: ['Ohne Strom ist die PS3 ein Briefbeschwerer.'], fight: ['Notstrom aus PS3-Netzteilen. Läuft gleich.'] },
    viktor: { appear: ['Im Dunkeln findet mich keiner. Dachte ich.'], fight: ['Deutsche Bank ist kein Geringverdiener. Auch ohne Strom.'] },
    ramona: { appear: ['Der Kühlschrank ist aus. Die M&Ms von 2019 sind unverändert.'], fight: ['Im Dunkeln sieht keiner das Haltbarkeitsdatum.'] },
    stefan: { fight: ['Der Blackout ist das Ende des Kapitalismus.', 'Kerzen für alle. Die Hauptsicherung bleibt im Kollektiv.'] },
    moshe: { fight: ['Die Powerbank ist leer. Der Ladekurs kostet extra.'] },
  }),

  // ---------- 27.11.: Stromrechnung. Christians Dosenbier-Wurf ist bis zum 1. Advent (28.11.) gesperrt ----------
  // Geht das Licht erst in der Nachfrist des Finales an (28. bis 30.11.), gilt die Sperre für den Rest dieses Tages (sys.anTag).
  sperren: [{ kampf: [DOSENBIER], quest: ['beer'], from: '2027-11-27', to: '2027-11-27', grund: 'Stromrechnung: kein Dosenbier bis zum 1. Advent.', wenn: c => !!c.sys?.an || c.done('m11-licht-an') },
    { kampf: [DOSENBIER], quest: ['beer'], from: '2027-11-28', to: '2027-11-30', grund: 'Stromrechnung: heute kein Dosenbier mehr.', wenn: c => c.sys?.anTag === tagVon(c.z.now) }],

  // ---------- 3.11.: Geburtstag des Spielers „BTC“ (jedes Jahr; Ablauf macht das Fundament) ----------
  geburtstag: { tag: '11-03', spieler: 'BTC', titel: 'Alles Gute, BTC!', kerzen: 21,
    szene: [
      { face: 'christian', text: 'Block 03-11 bestätigt.' },
      { face: 'hildegard', text: 'Strom haben wir keinen. Kuchen schon. Die Torte ist heute das hellste Licht in ganz Hagen.' },
      { face: 'christian', text: '21 Kerzen. Weil 21 Millionen.' },
    ],
    geschenke: [
      { von: 'christian', name: 'Kursgeschenk', text: '21.000 Sats, mal dem echten Kurs seit dem 1.1. Ist er gefallen, kauf ich den Dip für dich.', reward: c => ({ sats: kursgeschenk(c.kurs) }) },
      { von: 'micha', name: 'Alte Mining-Grafikkarte', text: 'Gebraucht. Lief drei Jahre unter Volllast. Für dein Regal.', reward: { give: { grafikkarte: 1 }, names: { grafikkarte: 'alte Mining-Grafikkarte' } } },
      { von: 'ramona', name: 'Gutschein', text: 'Ein Gutschein. Bezahlt mit Credits.', reward: { coins: 3 } },
      { von: 'hildegard', name: 'Ein legendärer Rüther nach Wahl', text: 'Junge, such dir einen aus.', reward: { ruether: { rarity: 'legendaer', id: 'choice' } } },
      { von: 'viktor', name: 'Wunderbaum, schon offen', text: 'Der hing bis gestern bei mir im Auto. Riecht noch.', reward: { give: { wunderbaum: 1 }, names: { wunderbaum: 'Wunderbaum, schon offen' } } },
    ],
    // Moshes Geschenk ist ein Upsell: letzter Schritt der Szene und den ganzen Tag seine Anzeige
    anzeige: 'Mein Geschenk: die Geburtstags-Masterclass. Modul 1 ist gratis. Die Module 2 bis 21 kosten je 4.999 Sats.',
    extras: { sats: 2, licht: 2 }, // doppelte Sats, doppelter Lichtradius für BTC
    andere: { feed: 'hat heute Geburtstag! Block 03-11 bestätigt.', knopf: 'Kerze anzünden', art: 'kerze', text: 'Zünde eine Kerze für BTC an. Mehr Licht gibt es heute nirgends.', dank: 'Die Kerze für BTC brennt.' } },

  // ---------- Erfolge (Texte ohne Vorschau auf spätere Termine) ----------
  achievements: [
    { id: 'm11-erfolg-licht-aus', name: 'Licht aus', desc: 'Erlebe den Blackout.', icon: 'lightning', when: (save, c) => !!c.sys?.auftakt },
    { id: 'm11-erfolg-gerochen', name: 'Im Dunkeln gerochen', desc: 'Fange Viktor im Blackout. Die grüne Wolke zeigt die Richtung.', icon: 'map', when: (save, c) => !!c.sys?.gerochen },
    { id: 'm11-erfolg-hashrate', name: 'Hashrate gedrosselt', desc: 'Besiege Christians Mining-Farm.', icon: 'trophy', when: (save, c) => c.arena(ARENA).level > 1 || c.arena(ARENA).mastered },
    { id: 'm11-erfolg-ohne-batterie', name: 'Ohne Batterie durch', desc: 'Hol das Licht zurück, ohne je eine Batterie in die Taschenlampe zu legen. Zuschauen zählt nicht.', icon: 'star', when: (save, c) => !!c.sys?.ohne },
    { id: 'm11-erfolg-licht-an', name: 'Licht an', desc: 'Hol das Licht zurück.', icon: 'lightning', when: (save, c) => !!c.sys?.an },
  ],
  // Rüther Wrapped: nur Karten, auf denen etwas steht (wer im Blackout nicht gespielt hat, bekommt keine Null-Karte)
  wrapped: c => [
    { id: 'm11-netz', label: 'Umspannwerke selbst ans Netz gebracht', value: WERKE.filter(w => c.done(w.mission)).length, unit: `von ${WERKE.length}`, note: 'Hashrate läuft aber.', face: 'christian' },
    { id: 'm11-kerzen', label: 'Kerzen im Blackout angezündet', value: c.sys?.kerzenN || 0, unit: 'Kerzen', note: `Batterien verbraucht: ${c.sys?.verbraucht || 0}`, face: 'hildegard' },
  ].filter(k => k.value > 0),

  // ---------- System „Netz zurück“ ----------
  system: {
    clean,
    tick(api) {
      // Nach dem 27.11. ist die Karte wieder hell, der Stand bleibt, wie er ist. Nur in der Nachfrist des Finales läuft für den, der im
      // Blackout dabei war, das Netz noch weiter: „Licht an“ mit Blende, Stromrechnung, Erfolg und Meldung an die Online-Welt.
      const aktiv = api.z.aktiv;
      if (!aktiv && !(api.z.nach && api.peek())) return zeige(null);
      const s = api.state, jetzt = +api.now();
      let neu = false;
      for (const e of netzTick(s, api)) {
        neu = true;
        if (e.art === 'werk') { const wer = e.ich ? '' : schalter(e.w, api); api.sfx('quest'); api.toast(`${e.w.name} ist wieder am Netz${wer ? ` (${wer})` : ''}. Es wird heller.`, { icon: 'lightning', kind: 'achievement' }); }
        // Belohnung für alle sieben Stadtteile: legendärer Grubenlampen-Rüther nach Wahl (nicht, wenn schon einer in der Sammlung steht)
        if (e.art === 'ruether' && !api.box().some(i => i.skin === 'grubenlampe')) api.pick('legendaer', 'grubenlampe', 'Alle sieben Stadtteile am Netz');
      }
      if (aktiv && !s.an && !s.auftakt) { s.auftakt = neu = true; Promise.resolve(auftakt(api)).catch(() => {}); }
      if (s.an && !s.gefeiert) { s.gefeiert = neu = true; zeige(aktiv ? s : null); lichtAn(api).catch(() => {}); }
      if (aktiv && !s.an && lichtTick(s, jetzt, api.inv) === 'leer') { neu = true; api.sfx('breakout'); api.toast(`${LICHT.quellen[s.quelle].name} leer. Du siehst fast nichts mehr.`, { icon: 'lightning' }); }
      if (sendeTick(s, api, jetzt)) neu = true;
      zeige(aktiv ? s : null); if (aktiv) lebt(api);
      if (neu || (aktiv && Math.abs(jetzt - gespeichert) >= 60_000)) { gespeichert = jetzt; api.save(); }
    },
    sections: api => [{ id: 'netz', title: 'Netz zurück', face: 'christian', go: 'Öffnen', done: api.state.an,
      text: api.state.an ? 'Das Licht ist wieder an.' : `${stufe(api.state) ? amNetz(api.state) : 'Alles dunkel'} · ${LICHT.quellen[api.state.quelle].name}, ${radius(api.state)} m` }],
    onSection(id, api) { if (id === 'netz') api.open(); },
    screen: { title: 'Netz zurück', mount, show },
    on: {
      // Batterien gibt es nur durch Spielen: Fänge, Stops (und die Missionen von A). Mit Sats geht hier nichts.
      catch(e, api) {
        if (!dunkelJetzt(api)) return;
        const r = beiFang(api.state, e, api.inv);
        if (r.batterie) api.toast('Eine Batterie gefunden.', { icon: 'lightning' });
      },
      stop(e, api) {
        if (!dunkelJetzt(api)) return;
        const r = beiStop(api.state, e, +api.now(), api.inv);
        api.toast(`Die Kerze brennt eine Stunde.${r.batterie ? ' Dazu eine Batterie.' : ''}`, { icon: 'lightning' });
      },
      arenaWin(e, api) { if (dunkelJetzt(api) && beiSieg(api.state, api.inv, WUERFEL.rng)) api.toast('Eine Grubenlampe! Brennt 30 Minuten und leuchtet am weitesten.', { icon: 'lightning', kind: 'achievement' }); },
    },
  },
  online: { kinds: { [ART]: merker(NETZ) }, sync: {} },
};
