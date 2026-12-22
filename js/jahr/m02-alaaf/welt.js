// Alaaf & Ahoi (2027-02-01 bis 2027-02-28): die Welt des Monats. Gehört Agent B (Welt).
// Teil 1 Karneval: Deko, Kölsch-Buden mit Kölschkranz, Kamelle und Strüßjer, Jeck-Kostüme, Moshes „Kamelle-Code“ (1.–9.2.),
// Dreigestirn am Alten Markt (4.–10.2.), Weiberfastnacht, Sitzung, Veedelszoch, Aschermittwoch (Kater, Fischessen, Dosenbier-Fasten).
// Teil 2 Ostsee-Kur in Zingst (11.–28.2.): Seebrücke mit der Möwe (bleibt), Charter-Haunebu, Friesennerz, Fischbuden, Möwen, Strandkörbe;
// dauerhaft die Stefan-Ergänzungen. Daten der Kämpfe: b/kampf.js, System: b/system.js, Minispiel: b/krawatte.js, Optik: css/jahr/m02-alaaf-b.css.
import { ART, BOSSE, SPRUECHE_BOSSE, ARENEN, PATCHES } from './b/kampf.js';
import { system, haendler, CODE, codeText } from './b/system.js';

const KARNEVAL_MISSIONEN = ['m02-koelsch', 'm02-kamelle', 'm02-zoch', 'm02-nubbel']; // Kennungen von Agent A (docs/jahr-2027.md, „Feste Kennungen“)
// Punkt n Meter nördlich und o Meter östlich von pos
const weg = (pos, n, o) => ({ lat: pos.lat + n / 111_320, lon: pos.lon + o / (111_320 * Math.cos((pos.lat * Math.PI) / 180)) });
const bild = name => `<img src="${ART}${name}.png" alt="">`;
const NUBBEL = ['Der Nubbel war es. Auch das mit dem Kurs.', 'Schuld an allem: der Nubbel. Dienstag brennt er.', 'Der Nubbel hat die M&Ms geöffnet. Vor sieben Jahren.', 'Wer hat das Kölsch bestellt? Der Nubbel.'];

const NEWS = {
  karneval: ['Kölsch-Index: plus 70 Prozent. Christian hat es vorher gewusst.', 'Eilmeldung: Der Köbes fragt nicht. Er stellt hin.', 'Prinz Moshe I. bestätigt: Der Titel war im Paket mit dem Kurs.',
    'Viktor geht als Wunderbaum. Hildegard nennt es eine Maßnahme.', 'Ramona: Die Kamelle von 2019 sind noch gut.', 'Haunebu als Karnevalswagen über Worringen gesichtet.'],
  kater: ['Aschermittwoch: Christian fastet Dosenbier bis Ostern.', 'Der Nubbel ist verbrannt. Schuld war er trotzdem.', 'Hildegard serviert Hering. Widerspruch zwecklos.'],
  zingst: ['Ostsee-Kur: Stefan hat für alle gebucht. Halbpension.', 'Die Rubberts haben reserviert. Gleicher Tisch wie 1998.', 'Möwen-Warnung an der Seebrücke: Fischbrötchen festhalten.',
    'Kurtaxe in Zingst: Christian nennt es eine Übergewinnsteuer.', 'Windstärke 7 in Zingst. Hildegard: „Zieht euch was an!“'],
};
const MIX = {
  karneval: {
    christian: { appear: ['Noch e Kölsch? Der Köbes fragt ja nicht.'], fight: ['Kölle Alaaf! Plus 70 Prozent Kamelle.'] },
    hildegard: { appear: ['Dreimol Kölle Alaaf!'], fight: ['Junge, du hast genug!'] },
    micha: { fight: ['Arrr. Die Kopie ist besser als das Original.'] },
    viktor: { appear: ['Ich bin der Wunderbaum. Sorte Neuwagen.'] },
    ramona: { fight: ['Das Zepter hat kein Limit.'] },
  },
  zingst: {
    christian: { fight: ['Die Kurtaxe setz ich ab.'] },
    hildegard: { appear: ['Zieht euch was an, hier zieht es!'] },
    micha: { fight: ['Im Strandkorb ist WLAN. Fast.'] },
    viktor: { appear: ['Die Möwen mögen mich.'] },
    ramona: { fight: ['Der Friesennerz war im Sale.'] },
  },
};

export default {
  // karneval = Deko, Jecke, Kölsch-Buden (Aschermittwoch ist alles vorbei); session = die Arena „nur 4.–10.2.“; weiber/sitzung = ab
  // ihrem Tag bis zum Ende der Session spielbar bzw. hörbar
  teile: { karneval: ['2027-02-01', '2027-02-09'], session: ['2027-02-04', '2027-02-10'], weiber: ['2027-02-04', '2027-02-09'], sitzung: ['2027-02-06', '2027-02-09'], zingst: ['2027-02-11', '2027-02-28'] },
  tage: { weiberfastnacht: '2027-02-04', sitzung: '2027-02-06', veedelszoch: '2027-02-07', rosenmontag: '2027-02-08', nubbel: '2027-02-09', aschermittwoch: '2027-02-10' },
  look: z => (z.teil.karneval ? 'karneval' : z.tag.aschermittwoch ? 'kater' : z.teil.zingst ? 'ostsee' : null),
  // Zeile nur an Tagen ohne neue Mission (sonst meldet der Rahmen „Neu: <Mission>“)
  banner: z => ({ title: 'Alaaf & Ahoi', face: z.teil.zingst ? 'art/boss-stefan.png' : 'hildegard',
    ...(z.tag.weiberfastnacht ? { line: 'Weiberfastnacht: Die Krawatten sind fällig.' } : z.tag.veedelszoch ? { line: 'Veedelszoch: Heute sind doppelt so viele Jecke unterwegs.' }
      : z.tag.aschermittwoch ? { line: 'Aschermittwoch. Alles vorbei. Es gibt Fisch.' } : null) }),

  bosses: BOSSE, lines: SPRUECHE_BOSSE, arenas: ARENEN, patches: PATCHES,

  // Kostüme und Friesennerz: Overlay über dem echten Gesicht (css/jahr/m02-alaaf-b.css), je ein Viertel der neuen Spawns im Teilfenster
  skins: [{ id: 'jeck', name: 'Jeck', share: 0.25, teil: 'karneval' }, { id: 'ostsee', name: 'Ostsee', share: 0.25, teil: 'zingst' }],
  spawn: z => (z.tag.veedelszoch ? { double: true } : null), // Veedelszoch: doppelt so viele Spawns, also doppelt so viele Jecke

  stops: z => (z.teil.karneval ? { name: 'Kölsch-Bude', icon: `${ART}icon-koelsch.png`, cooling: 'Der Köbes zapft noch.',
    say: ['Der Köbes stellt hin. Gefragt hat keiner.', 'Wat willste? Kölsch. Gibt nix anderes.', 'Deckel drauf heißt: genug. Hat hier keiner gemacht.', 'Christian zahlt. Sagt Christian.'] }
    : z.teil.zingst ? { name: 'Fischbude', icon: `${ART}icon-fischbude.png`, cooling: 'Der Backfisch brutzelt noch.',
      say: ['Mit Zwiebeln. Mit vielen Zwiebeln.', 'Die Rubberts waren schon da. Zweimal.', 'Festhalten. Die Möwe guckt schon.', 'Stefan sagt, das ist die Empfehlung des Hauses.'] } : null),
  items: z => (z.teil.karneval ? { supercoin: { name: 'Strüßjer', desc: 'Ein Wurf mit +50 % Fangchance. Wird beim Treffer verbraucht. Frisch vom Zoch.', src: `${ART}icon-struessjer.png` } } : null),
  // Moshe trägt kein Kostüm, er verkauft einen Kurs: kostet Sats und bringt nichts
  shop: (z, api) => (z.teil.karneval ? [{ id: CODE.id, name: 'Der Kamelle-Code', src: `${ART}icon-kamelle.png`, cost: CODE.cost,
    desc: 'Moshes Karnevals-Kurs: in elf Modulen zur eigenen Kamelle. Nur in dieser Session, nur noch elf Plätze. Bringt nichts.',
    owned: api.inv.get(CODE.inv) ? 'Gebucht. Modul 1 startet am 11.11.' : '', ...(api.inv.get(CODE.inv) && { off: 'Gebucht' }),
    buy: a => { a.inv.add(CODE.inv); return { ok: true, text: codeText }; } }] : []),
  band: z => (z.teil.karneval && !z.kurs?.rabatt ? { face: 'moshe', title: 'Der Kamelle-Code', text: 'Nur in dieser Session: Moshes Karnevals-Kurs. Nur noch elf Plätze.' } : null),

  // Kartendeko: Moshe als Händler (alle zehn Minuten woanders) und der Nubbel im Karneval, Möwen an der Ostsee
  deco(z, pos, api) {
    if (z.teil.karneval) {
      const a = Math.floor(+z.now / 600_000) * 2.4; // weiter im goldenen Winkel
      return [
        { id: 'm02-moshe', ...weg(pos, 70 * Math.cos(a), 70 * Math.sin(a)), html: `<img class="m02b-face" src="sprites/moshe.png" alt="">${bild('icon-kamelle')}`, cls: 'm02b-moshe', size: 48, tap: true },
        ...(api.done('m02-nubbel') ? [] : [{ id: 'm02-nubbel', ...weg(pos, 48, -58), html: bild('nubbel'), cls: 'm02b-nubbel', size: 40, tap: true }]),
      ];
    }
    if (z.teil.zingst) return [[60, 40], [-35, 75], [20, -80]].map(([n, o], i) => ({ id: `m02-moewe${i}`, ...weg(pos, n, o), html: '<i></i>', cls: `m02b-moewe m02b-m${i}`, size: 32 }));
    return [];
  },
  onDeco(d, api) {
    if (d.id === 'm02-moshe') haendler(api);
    else if (d.id === 'm02-nubbel') api.toast(NUBBEL[Math.floor(Math.random() * NUBBEL.length)]);
  },
  news: z => (z.teil.karneval ? NEWS.karneval : z.tag.aschermittwoch ? NEWS.kater : z.teil.zingst ? NEWS.zingst : []),
  mix: z => (z.teil.karneval ? MIX.karneval : z.teil.zingst ? MIX.zingst : null),
  board: () => [row => (row.x?.koelsch ? `${row.x.koelsch} Kölsch` : '')],

  // Aschermittwoch bis Karsamstag (Ostern ist am 28.3.2027): Christian fastet Dosenbier
  sperren: [{ kampf: ['Werfen mit Dosenbier'], quest: ['beer'], from: '2027-02-10', to: '2027-03-27', grund: 'Fastenzeit: Christian fastet Dosenbier bis Ostern.' }],

  wrapped: c => [
    { id: 'm02-koelsch', label: 'Kölsch im Karneval', value: c.sys?.koelsch || 0, unit: 'Kölsch', face: 'christian',
      note: c.sys?.kraenze ? `${c.sys.kraenze} Kränze geleert. Gefragt hat der Köbes nie.` : 'Gefragt hat der Köbes nie.' },
    { id: 'm02-krawatten', label: 'Krawatten an Weiberfastnacht', value: c.sys?.krawatte || 0, unit: 'von 11', face: 'hildegard', note: 'Christian hat noch 70 Prozent mehr davon.' },
  ],

  achievements: [
    { id: 'm02-alaaf', name: 'Kölle Alaaf', desc: 'Schaffe alle Karnevals-Missionen', icon: 'star', when: (save, c) => KARNEVAL_MISSIONEN.every(c.done) },
    { id: 'm02-dreigestirn', name: 'Dreigestirn gestürzt', desc: 'Besiege Prinz, Bauer und Jungfrau am Alten Markt', icon: 'trophy', when: (save, c) => !!c.sys?.sturz },
    { id: 'm02-nubbel-verbrannt', name: 'Nubbel verbrannt', desc: 'Schaffe die Nubbelverbrennung', icon: 'star', when: (save, c) => c.done('m02-nubbel') },
    { id: 'm02-strandkorbkoenig', name: 'Strandkorb-König', desc: 'Gewinne den Strandkorb-Krieg', icon: 'trophy', when: (save, c) => c.done('m02-strandkorb') },
    { id: 'm02-satt', name: 'Satt geworden (gelogen)', desc: 'Überstehe das Abschiedsessen', icon: 'quest', when: (save, c) => c.done('m02-abschied') },
    { id: 'm02-moewenfutter', name: 'Möwenfutter', desc: 'Meistere die Seebrücke Zingst: Besiege die Möwe auf Level 5', icon: 'trophy', when: (save, c) => c.arena('m02-seebruecke').mastered },
  ],

  system,
  online: { kinds: {}, sync: { koelsch: v => (Number.isFinite(+v) && +v >= 1 ? Math.min(99_999, Math.floor(+v)) : null) } }, // Kölsch-Zähler in der Rangliste
};
