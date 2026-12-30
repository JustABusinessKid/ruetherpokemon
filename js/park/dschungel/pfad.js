// Park-Welt, Paket „dschungel“: der Tempelpfad. Die fünf Seiten des Forscherbuchs (Sonne, Frosch, Katze, Trommel, Idol), die Fotomotive, das Lagerfeuer, die Trommelstunde,
// der Spatz, die Frühlingsblüten. Goldstaub über dem nächsten Zeichen, Sonnenstrahl und Wasserstrahl der gelösten Zeichen malt die Bildschicht (js/park/bild/dschungel.js)
import { sturz, faehrt, fruehling, bogen, STURZ } from '../bild/dschungel.js';
import { ZIELE, KALEBASSE, SEITEN, schoepfen, spurZu, weckbar, schritt, hatte, zahl, tagZu, zeigSchritt, weiterZu, LAGER, rhythmus, mitte, zeremonien } from './gemein.js';
import { und } from '../kueche/bau.js';
import { FUNDE, OHR } from './funde.js';
import { oeffnet, schluss } from '../simwelt.js';
import { planzeit, heutezeit, uhrwort } from '../oeffnung.js';

const jetzt = k => k.l.tag * 1440 + Math.floor(k.l.min), NASS = k => k.l.wetter.nass || k.l.ereignisse.includes('dschungel-nebelstoss');
const klopf = lang => ({ ton: [lang ? rhythmus[2] : rhythmus[0]] }), FALSCH = { ton: 'click', laune: -1 };

// ---------- Die Zeichen ----------
const Z = (n, id, name, vor, rede, x = {}) => ({ id: `dschungel-z-${id}`, karte: 'park', at: mitte(ZIELE[n]), vor, name, zeichen: 'ausruf', art: 'machen', rede, ...x });
const fertig = (n, sagt) => ({ wenn: k => schritt(k) > n, sagt });
const vorher = (n, sagt) => ({ wenn: k => schritt(k) < n, sagt, wahl: [{ text: 'Merken', sagt: 'Die Professorin im Forscherlager weiß bestimmt mehr.', wenn: k => !schritt(k), wirkung: { flag: { 'ziel-ort': LAGER } } }, { text: 'Weitergehen' }] });
export const ZEICHEN = [
  Z(1, 'sonne', 'Bogen mit Goldscheibe', [265, 118], [
    fertig(1, 'Die Scheibe steht still und wirft einen Streifen Licht hinüber in den Teich. Das Krokodil hat jetzt einen Lieblingsplatz.'), vorher(1, 'Eine goldene Scheibe im Bogen, groß wie ein Wagenrad. Sie lässt sich drehen. Man müsste nur wissen, wohin.'),
    { sagt: 'Die Scheibe lässt sich drehen. Im Buch steht: „Die Sonne hat Durst.“', wahl: [
      { text: 'Zum Lager drehen', sagt: 'Im Lager ruft jemand: „Licht aus!“ Sie federt zurück.', wirkung: FALSCH }, { text: 'Zur Pyramide drehen', sagt: 'Ein Streifen Gold wandert über die Kronen und reißt ab. Sie federt zurück.', wirkung: FALSCH },
      { text: 'Zum Teich drehen', sagt: 'Klonk. Sie rastet ein. Ein Strahl fällt hinüber auf den Teich, am Ufer blitzt eine Kalebasse auf. Seite eins ist voll. Weiter: Wasser schöpfen, dann zum Steinfrosch am kleinen Wasserfall.', wirkung: { ...weiterZu(2), ton: 'quest', effekt: { art: 'steigt', was: 'stern', farbe: '#FFD75E', n: 10 }, laune: 4 } }] }]),
  Z(2, 'frosch', 'Steinfrosch', [268, 137], [
    fertig(2, 'Der Frosch speit im hohen Bogen. Wer davorsteht, war im Weg.'), vorher(2, 'Ein Frosch aus Stein, das Maul offen, die Kehle staubtrocken.'),
    { sagt: k => (NASS(k) ? 'Der Steinfrosch sitzt in der Nässe und hält das Maul auf. Es läuft ihm schon hinein. Ein Schluck fehlt.' : `Das Maul des Frosches ist trocken. Im Buch steht: „Der Frosch redet nur mit vollem Mund.“${schoepfen(k.s) ? ' Am Teich neben dem Lager steht eine Kalebasse, die goldenen Punkte zeigen hin.' : ''}`), wirkung: k => { if (schoepfen(k.s) && !NASS(k)) spurZu(k); }, wahl: [
      { text: 'Die Kalebasse hineinleeren', wenn: { hat: 'dschungel-wasser' }, zeige: 'immer', sperre: 'Ihr habt kein Wasser. Die Kalebasse steht am Teich neben dem Lager. Den goldenen Punkten nach.', sagt: 'Er gurgelt. Er schluckt. Er sagt „Quoink“, und dann kommt alles in hohem Bogen wieder heraus. Seite zwei ist voll. Weiter: die steinerne Katze gleich gegenüber, an der Wand vom Café.', wirkung: { nimm: { 'dschungel-wasser': 1 }, ...weiterZu(3), ton: 'quest', nass: 12, laune: 5, effekt: { art: 'spritzt', farbe: '#9ADBD0', n: 18, r: 3 } } },
      { text: 'Die nassen Ärmel auswringen', wenn: NASS, sagt: 'Das reicht ihm. Er gurgelt, sagt „Quoink“ und spuckt im hohen Bogen. Seite zwei ist voll. Weiter: die steinerne Katze gleich gegenüber, an der Wand vom Café.', wirkung: { ...weiterZu(3), ton: 'quest', nass: 6, laune: 5, effekt: { art: 'spritzt', farbe: '#9ADBD0', n: 18, r: 3 } } },
      { text: 'Hineinfassen', sagt: 'Staub. Und ein Kaugummi. Der Kaugummi ist nicht antik.', wirkung: { laune: -1 } }] }]),
  Z(3, 'katze', 'Steinerne Katze', [271, 136], [
    fertig(3, 'Ihre Augen glimmen. Sie hat verloren und trägt es mit Fassung.'), vorher(3, 'Eine Katze aus Stein, auf dem Sockel so groß wie ihr. Sie hat noch nie zuerst weggesehen.'),
    { wenn: k => jetzt(k) - (k.s.flags['dschungel-beleidigt'] ?? -99) < 5, sagt: 'Sie hat die Augen zu. Ihr habt sie angefasst. Gebt ihr fünf Minuten.' },
    { sagt: 'Die Katze sieht euch an. Im Buch steht: „Wer sie anfasst, hat verloren.“', wahl: [
      { text: 'Anfassen', sagt: 'Klack. Augen zu. Man hört ein Seufzen aus dem Lautsprecher. In fünf Minuten macht sie wieder auf.', wirkung: [{ wirkung: k => { k.s.flags['dschungel-beleidigt'] = jetzt(k); } }, { wirkung: { laune: -2, ton: 'lose' } }] },
      { text: 'Zurückstarren', tun: { aktivitaet: 'dschungel-starren' }, sagt: 'Füße auseinander. Nicht blinzeln.' }] }]),
  Z(4, 'trommel', 'Tür in den Wurzeln', [294, 141], [
    { id: 'a', sagt: 'Die Tür hat einen Fleck in Klopfhöhe. Im Buch steht: „Klopf an, wie sie trommeln.“', wahl: [{ text: 'Kurz', wirkung: klopf(0), weiter: 'b' }, { text: 'Lang', wirkung: klopf(1), weiter: 'aus' }, { text: 'Wie trommeln sie denn?', sagt: k => (k.s.flags['dschungel-takt'] ? 'Ihr habt es gehört: kurz, kurz, lang.' : 'So, wie es den ganzen Tag von der Inka-Station herüberkommt: bum, bum, buuum.'), wirkung: { ton: rhythmus } }] },
    { id: 'b', nur: true, sagt: 'Poch. Drinnen wird es still. Jemand hört zu.', wahl: [{ text: 'Kurz', wirkung: klopf(0), weiter: 'c' }, { text: 'Lang', wirkung: klopf(1), weiter: 'aus' }] },
    { id: 'c', nur: true, sagt: 'Poch, poch. Hinter der Tür scharrt ein Riegel.', wahl: [{ text: 'Kurz', wirkung: klopf(0), weiter: 'aus' }, { text: 'Lang', wirkung: { ...klopf(1), ...weiterZu(5), laune: 5, effekt: { art: 'steigt', was: 'note', farbe: '#FFD75E', n: 10 } }, sagt: 'Poch, poch, pooooch. Die Klappe geht auf, eine Hand reicht einen Zettel heraus: „Danke. Weiter beim Idol.“ Klappe zu. Seite vier ist voll.' }] },
    { id: 'aus', nur: true, sagt: '„Falsch!“, ruft es von drinnen. „Noch mal von vorn!“', wirkung: { ton: 'lose' }, wahl: [{ text: 'Noch mal', weiter: 'a' }, { text: 'Später' }] }], { wenn: k => schritt(k) === 4 }),
  Z(5, 'idol', 'Goldenes Idol', [294, 109], [
    { wenn: { ereignis: 'dschungel-erwacht' }, sagt: 'Es ist wach. Es summt. Der ganze Dschungel summt mit. Man möchte ihm einen Kaffee bringen.' },
    { wenn: k => schritt(k) < 5, sagt: k => `Das goldene Idol. Es schläft. Man sieht es an den Augen, und man hört es auch. ${schritt(k) ? `Erst die vier Zeichen: ${zeigSchritt(k)}` : 'Die Professorin im Lager nebenan führt darüber Buch.'}` },
    { wenn: k => schritt(k) > 5 && k.s.flags['dschungel-wach'] === k.l.tag, sagt: 'Es ist wieder eingeschlafen. Zweimal am Tag macht es das nicht mit.' },
    { wenn: k => !weckbar(k), sagt: () => `Es schläft tief. Geweckt wird nur mit Trommeln, und um ${uhrwort(heutezeit(1215))} gehen die Trommler nach Hause. Wieder da sind sie ab ${uhrwort(heutezeit(540))}.` },
    { sagt: k => (schritt(k) > 5 ? 'Es schläft. Ihr wisst ja, wie das geht.' : 'Alle vier Zeichen sind da. Das Idol atmet. Im Buch steht: „Einer muss es wecken.“'), wahl: [
      { text: 'Hand auf die Stirn', sagt: 'Warm. Dann summt es, tief, bis in die Zähne. Gold läuft über den Boden, die Kronen hinauf, bis zur Pyramide. Alle Trommeln gleichzeitig.', wirkung: [
        { wenn: k => schritt(k) === 5, wirkung: { sats: 1500, tagebuch: 'Wir haben das Idol geweckt. Der ganze Dschungel war golden. Die Professorin hat geweint und es auf die Pollen geschoben.', flag: { 'ziel-ort': LAGER } } },
        { wirkung: k => { k.s.flags['dschungel-schritt'] = 6; k.s.flags['dschungel-wach'] = k.l.tag; } }, { wirkung: { loese: { 'dschungel-erwacht': 30 }, laune: 12, ton: 'win', effekt: [{ art: 'blitzt', farbe: '#FFD75E', ms: 700 }, { art: 'bebt', ms: 900 }, { art: 'jubelt', r: 14 }] } }] },
      { text: 'Lieber schlafen lassen', sagt: 'Es schnarcht dankbar.' }] }]),
  { id: 'dschungel-kalebasse', karte: 'park', at: mitte(KALEBASSE), vor: [267, 104], name: 'Kalebasse', zeichen: 'hand', bild: 'park/dschungel/kalebasse', wenn: k => schoepfen(k.s), tun: { wirkung: { gib: { 'dschungel-wasser': 1 }, trage: 'dschungel-wasser', ton: [{ f: 500, f2: 900, t: 0.12 }, { f: 420, f2: 800, t: 0.12 }], effekt: { art: 'spritzt', farbe: '#9ADBD0', n: 6 }, flag: { 'ziel-ort': SEITEN[2].ort } }, sagt: 'Voll bis zum Rand. Das Krokodil hat zugesehen. Jetzt zum Steinfrosch, und nicht rennen.' } },
];

// ---------- Fotomotive ----------
const M = 'dschungel-fotos', blind = 'dschungel-beschlagen', KLICK = { effekt: { art: 'blitzt' }, ton: 'click' };
const foto = (id, name, at, wenn, hinweis, text, sagt, x = {}) => ({ id: `dschungel-m-${id}`, name, at, wenn, hinweis, text, sagt, ...x });
const seitAufschlag = k => (faehrt(k) ? sturz(k.l, k).s - STURZ.kippt - STURZ.faellt : 1e3), imFlug = k => { const s = seitAufschlag(k); return s >= -STURZ.faellt - 0.4 && s <= 1.6; }, imDunst = k => { const s = seitAufschlag(k); return s > 0.2 && s < 5; };
export const FOTOS = [
  foto('leuchtturm', 'Letzter Blick zum Leuchtturm', [246, 161], null, 'Bevor es in den Wurzeltunnel geht, noch einmal umdrehen.', 'Zwischen zwei Wurzeln. Danach nur noch Grün.', 'Klick. Der Leuchtturm zwischen zwei Wurzeln. Das ist das Letzte, was man vom Hafen sieht.'),
  foto('sturz', 'Der Sturz', [353, 195], faehrt, 'Am Geländer unten am See. Genau dann, wenn das Boot fällt.', 'Zehn Leute, zwanzig Arme, ein Schrei.', k => (imFlug(k) || hatte(k, M, 'dschungel-m-sturz') ? 'KLICK. Zehn Leute, zwanzig Arme in der Luft. Einer hat die Augen auf.' : 'Klick. Eine Pyramide ohne Boot. Alle zwölf Minuten fällt eins: warten, bis oben jemand schreit.'), { nur: imFlug }),
  foto('regenbogen', 'Regenbogen im Dunst', [357, 197], k => faehrt(k) && bogen(k.l), 'Mittags bei Sonne, gleich nach dem Aufschlag, über dem See.', 'Er steht fünf Sekunden. Dann muss wieder einer fallen.', k => (imDunst(k) || hatte(k, M, 'dschungel-m-regenbogen') ? 'Klick. Ein ganzer Bogen, von der Rutsche bis zum Krokodilboot.' : 'Klick. Wasser. Der Bogen steht nur im Dunst, gleich nach dem Aufschlag.'), { nur: imDunst }),
  foto('fallnacht', 'Wasserfall in Grün und Gold', [265, 146], k => k.l.min >= 1090 && k.l.min < schluss(k.s) + 30, 'Der kleine Wasserfall, wenn die Laternen an sind.', 'Grün. Eine Sekunde früher wäre es Gold gewesen.', 'Klick. Grün. Eine Sekunde früher wäre es Gold gewesen. Das Bild ist trotzdem gut.'),
  foto('nebel', 'Säulen im Morgennebel', [261, 160], { zeit: ['05:30', '09:20'] }, 'Der Säulenhof am frühen Morgen, bevor der Park aufmacht.', 'Acht Säulen. Man sieht fünf.', 'Klick. Acht Säulen, man sieht fünf. Der Affe ist noch nicht im Dienst.'),
  foto('reif', 'Reif an den Palmen', [401, 224], { wetter: ['frost', 'schnee'] }, 'Am unteren Ende der Klimaschleuse, wenn es friert oder schneit.', 'Die Palme hat eine weiße Seite und eine grüne.', 'Klick. Eine Seite weiß, eine Seite grün. Die Palme kann sich nicht entscheiden.'),
  foto('trommeln', 'Die Zeremonie', [312, 180], { ereignis: 'dschungel-trommeln' }, 'Dreimal am Tag am Tempelplatz. Die Trommler wissen, wann.', 'Sechs Hände, drei Trommeln, alle unscharf.', 'Klick. Sechs Hände, alle unscharf. Genau so war es.'),
  foto('gondel', 'Gondeln über den Kronen', [309, 159], k => k.l.min >= oeffnet(k.s) && k.l.min < schluss(k.s), 'Vor der Schweber-Station den Kopf in den Nacken legen.', 'Vier Paar Schuhe von unten.', 'Klick. Vier Paar Schuhe von unten. Eins ohne Schnürsenkel.'),
  foto('zug', 'Der Zug unter den Füßen', null, null, 'In der Inka-Station, auf dem Gitterrost über dem Graben.', 'Durch das Gitter: ein Gesicht, sehr kurz.', 'Klick. Durch das Gitter ein Gesicht, sehr kurz. Es hat euch auch gesehen.', { ort: 'park-inka-station.bruecke', platz: 'schlange' }),
  foto('expedition', 'Die Expedition', [277, 109], k => schritt(k) > 0 && planzeit(k.l.min) >= 520 && planzeit(k.l.min) < 1230, 'Wer im Forscherbuch steht, darf mit aufs Lagerfoto.', 'Alle ernst. Einer hält einen Löffel.', 'Alle stellen sich auf. „Nicht lächeln!“, ruft die Professorin. „Forschung!“ Klick. Ottokar hält den Löffel wie ein Zepter.'),
  foto('gold', 'Der Dschungel in Gold', [295, 109], { ereignis: 'dschungel-erwacht' }, 'Wenn das Idol wach ist.', 'Überbelichtet. Zu Recht.', 'Klick. Alles Gold. Man erkennt niemanden, und jeder will einen Abzug.'),
];
const fotoPunkt = f => ({ id: `${f.id}-p`, ...(f.at ? { karte: 'park', at: f.at } : { ort: f.ort, platz: f.platz }), name: 'Motiv', zeichen: 'kamera', ...(f.wenn && { wenn: f.wenn }), tun: {
  wirkung: [{ wenn: k => !k.s.zust[blind] && (!f.nur || f.nur(k)), wirkung: { sammle: { [M]: f.id }, ...KLICK } }, { wenn: { zustand: blind }, wirkung: { ton: 'click' } }],
  sagt: k => (k.s.zust[blind] ? 'Alles weiß. Die Linse ist beschlagen. Fünf Minuten Dschungelluft, dann geht es wieder.' : typeof f.sagt === 'function' ? f.sagt(k) : f.sagt) } });
export const FARN = { id: 'dschungel-m-farn', name: 'Mats’ bestes Bild', text: 'Ein Farn. Im Farn: ein Auge.', hinweis: 'Ein Junge am Pfad der Ahnen tauscht es gegen eine Auskunft.' };

// ---------- Frühlingserwachen ----------
const B = (id, name, at, hinweis, text, sagt, wahl) => ({ id: `dschungel-b-${id}`, name, at, hinweis, text, sagt, wahl });
export const BLUETEN = [
  B('orchidee', 'Totem-Orchidee', [270.2, 95.6], 'Im Frühling, am Totem oberhalb des Lagers.', 'Sie wächst dem Totem aus dem Ohr.', 'Dem Totem wächst eine Orchidee aus dem Ohr. Es scheint zuzuhören.'),
  B('ranke', 'Goldranke', [294.6, 124.4], 'Im Frühling, am zweiten Bogen mit der Goldscheibe.', 'Sie dreht sich mit der Scheibe.', 'Eine Ranke hat sich um die Goldscheibe gewickelt und dreht sich mit. Einmal am Tag.'),
  B('lotus', 'Nachtlotus', [266.6, 97.4], 'Im Frühling, am Teich. Das Krokodil passt auf.', 'Geht auf, wenn man leise ist.', 'Ein Lotus, noch zu. Je leiser ihr seid, desto weiter geht er auf.'),
  B('kakao', 'Kakaoblüte', [307, 160], 'Im Frühling, unter dem Schweber am Pfad der Ahnen.', 'Klein, weiß, direkt am Stamm.', 'Eine winzige weiße Blüte, direkt am Stamm. Daraus wird Schokolade. Also in zwei Jahren.'),
];
const blueteP = b => ({ id: `${b.id}-p`, karte: 'park', at: mitte(b.at), name: b.name, zeichen: 'lupe', wenn: k => fruehling(k.s), rede: [{ sagt: b.sagt, wahl: [
  { text: 'Daran riechen', sagt: 'Echt. Wirklich echt. Herr Tau hat Tränen in den Augen und sagt, das sei der Nebel.', wirkung: { sammle: { 'dschungel-blueten': b.id }, laune: 4, effekt: { art: 'steigt', was: 'blumen', n: 4 } } }, { text: 'Ein Bild fürs Forscherbuch', sagt: 'Eingeklebt. Seite hinten.', wirkung: { sammle: { 'dschungel-blueten': b.id }, ...KLICK } }] }] });

// ---------- Geschichten am Feuer: jeden Abend die nächste ----------
export const GESCHICHTEN = [
  ['linsen', 'Der Topf', 'Ottokar erzählt: „Den Topf hab ich vom Vorgänger. Der hat ihn vom Vorgänger. Keiner hat ihn je leer gesehen. Einmal lag ein Schlüssel drin. Der passt nirgends.“'],
  ['karte', 'Die Karte ohne Norden', 'Lindwurm erzählt: „Meine erste Karte war perfekt. Nur gab es den Ort nicht. Ich bin trotzdem hin. Zwei Tage. Es war sehr schön da.“'],
  ['kiste', 'Kiste Nummer sieben', 'Wanja erzählt: „Kiste sieben trage ich seit März hin und her. Gestern hab ich reingeguckt. Drin war Kiste acht.“'],
  ['schwester', 'Die Schwester', 'Die Professorin erzählt: „Wir haben als Kinder im selben Sandkasten gegraben. Edelgard fand einen Löffel. Ich fand den Stiel. Seitdem reden wir nur schriftlich.“'],
].map(([id, name, text], i, l) => ({ id: `dschungel-g-${id}`, name, text, hinweis: i ? `Am Lagerfeuer, nach „${l[i - 1][1]}“.` : 'Ab halb sieben am Lagerfeuer sitzen.' }));
const G = 'dschungel-geschichten';
// Sind alle vier erzählt, geht es von vorn los, jeden Abend ein wenig größer
const NOCHMAL = ['Ottokar fängt wieder von vorn an. Diesmal lagen im Topf zwei Schlüssel.', 'Lindwurm erzählt noch einmal von dem Ort, den es nicht gibt. Inzwischen war er eine Woche da.', 'Wanja ist jetzt bei Kiste neun. Drin war Kiste sieben.', 'Die Professorin erzählt vom Sandkasten. Der Löffel ist heute aus Gold.'];

const SCHLUSS = [...GESCHICHTEN].reverse().map(g => { const i = GESCHICHTEN.indexOf(g); return { wenn: k => !hatte(k, G, g.id) && (!i || hatte(k, G, GESCHICHTEN[i - 1].id)) && k.s.flags['dschungel-erzaehlt'] !== k.l.tag, wirkung: { sammle: { [G]: g.id }, sagt: g.text } }; });
export const AKTIVITAETEN = {
  'dschungel-starren': { form: 'dauer', name: 'Zurückstarren', text: 'Nicht blinzeln. Sie blinzelt auch nicht.', ort: 'park.weg-pfad-der-ahnen-3', haltung: 'steht', min: 4, sek: 7, wenn: k => schritt(k) === 3, abbruch: { laune: -1 },
    ende: { ...weiterZu(4), ton: 'quest', laune: 5, effekt: { art: 'steigt', was: 'stern', farbe: '#FFE36A', n: 8 }, sagt: 'Sie hat geblinzelt! Ihre Augen glimmen. Seite drei ist voll. Weiter: die Tür in den Wurzeln des Riesenbaums.' } },
  'dschungel-tragen': { form: 'weg', name: 'Kiste zum Tempelplatz', text: 'Dreiundvierzig Kilo. Nicht schütteln.', ziel: 'park.tempelplatz', traegt: { form: 'koffer', farbe: '#B8862B' }, tempo: 0.8, sek: 0, start: { flag: { 'ziel-ort': 'park.tempelplatz' } },
    geschafft: [{ wirkung: tagZu('dschungel-getragen') }, { wirkung: { sats: 150, laune: 5, erholung: -4, zaehle: 'dschungel-kisten' } }], geschafftText: 'Abgestellt neben dem Sonnenstein. In der Kiste sagt etwas „Danke“. 150 Sats Trägerlohn.', abbruch: { laune: -1 } },
  'dschungel-kreis': { form: 'dauer', name: 'Mittrommeln', text: 'Kurz, kurz, lang. Kurz, kurz, lang.', ort: 'park.tempelplatz', haltung: 'steht', min: 6, sek: 10, wirkt: { laune: 60 }, wenn: { ereignis: 'dschungel-trommeln' }, sperre: k => `Getrommelt wird um ${und(zeremonien(k.l.tag).map(uhrwort))}.`,
    ende: { flag: { 'dschungel-takt': true }, zaehle: 'dschungel-getrommelt', effekt: { art: 'steigt', was: 'note', farbe: '#F2C94C', n: 12 }, tagebuch: 'Mitgetrommelt. Kurz, kurz, lang. Es geht nicht mehr aus dem Kopf.', sagt: 'Ihr seid drin. Die Leute klatschen, und zwar im Takt.' } },
  'dschungel-lauschen': { form: 'dauer', name: 'Am Wasserfall sitzen', text: 'Wasser, Vögel, weit weg eine Trommel. Und alle zwölf Minuten ein Boot.', ort: 'park.weg-der-vergessene-tempel-1', haltung: 'sitzt', min: 15, sek: 8, wirkt: { erholung: 34, laune: 12 }, ende: { tagebuch: 'Eine Viertelstunde am kleinen Wasserfall gesessen. Keiner hat aufs Handy gesehen.' } },
  'dschungel-feuer': { form: 'dauer', name: 'Am Lagerfeuer', text: 'Funken steigen auf. Einer räuspert sich.', ort: 'park.weg-der-vergessene-tempel-3', haltung: 'sitzt', min: 20, sek: 10, wirkt: { erholung: 26, laune: 24, nass: -150 }, wenn: { ereignis: 'dschungel-lagerfeuer' }, sperre: 'Das Feuer brennt ab halb sieben.',
    ende: [{ wenn: k => k.s.flags['dschungel-erzaehlt'] === k.l.tag, wirkung: { sagt: 'Die Funken steigen. Heute erzählt keiner mehr, morgen wieder.' } }, { wenn: k => zahl(k, G) >= GESCHICHTEN.length && k.s.flags['dschungel-erzaehlt'] !== k.l.tag, wirkung: k => { k.meld.push({ art: 'text', text: NOCHMAL[k.l.tag % NOCHMAL.length] }); } }, ...SCHLUSS, { wirkung: tagZu('dschungel-erzaehlt') }] },
  'dschungel-kruemel': { form: 'dauer', name: 'Still sitzen', text: 'Krümel liegen. Nicht bewegen. Auch nicht reden.', ort: 'park.expeditionscafe', platz: 'sitz', min: 8, sek: 8, wirkt: { erholung: 24 }, ende: { sammle: { 'dschungel-tiere': 'dschungel-t-spatz' }, laune: 6, ton: RUF_SPATZ(), tagebuch: 'Der einzige echte Vogel im Dschungel ist ein Spatz. Er mag Kekse.', sagt: 'Tschilp. Er sitzt auf der Tischkante, sieht euch an und nimmt den größten Krümel. Der einzige echte Vogel hier.' }, abbruch: { sagt: 'Weg ist er.' } },
};
function RUF_SPATZ() { return [{ f: 3100, f2: 2600, t: 0.05 }, { f: 3300, f2: 2700, t: 0.05 }, { f: 3000, f2: 2500, t: 0.06 }]; }

const fundPunkt = f => ({ id: `${f.id}-p`, karte: 'park', at: mitte(f.at), vor: f.vor, name: f.name, ...(f.bild ? { bild: f.bild } : { zeichen: 'lupe' }), ...(f.wenn && { wenn: f.wenn }), rede: [{ sagt: f.sagt, wahl: [...f.wahl, { text: 'Weitergehen' }] }] });
const TROMMEL = (id, l, wenn) => l.map((at, i) => ({ id: `dschungel-trommel-${id}${i}`, karte: 'park', at, passiv: true, bild: 'park/dschungel/trommel', wenn }));
const zeremonie = k => ['dschungel-aufzug', 'dschungel-erwacht'].some(e => k.l.ereignisse.includes(e));
// Das Zeichen schwebt über dem Ding, statt es zu verdecken: Das Bild ist ein eigener stiller Punkt, einen halben Meter tiefer
const mitBild = ({ bild, ...p }) => (bild && !p.passiv ? [{ id: `${p.id}-bild`, karte: p.karte, at: [p.at[0], p.at[1] + 1], passiv: true, bild, ...(p.wenn && { wenn: p.wenn }) }, { zeichen: 'lupe', ...p }] : [bild ? { bild, ...p } : p]);
export const PUNKTE = [...ZEICHEN, ...FUNDE.map(fundPunkt), { ...OHR, at: mitte(OHR.at) }, ...FOTOS.map(fotoPunkt), ...BLUETEN.map(blueteP),
  { id: 'dschungel-sitz-wasserfall', karte: 'park', at: [267, 142], vor: [268, 141], name: 'Stein am Wasserfall', zeichen: 'tropfen', art: 'setzen', tun: { aktivitaet: 'dschungel-lauschen' } },
  { id: LAGER, karte: 'park', at: [276.5, 102.6], vor: [275, 108], name: 'Feuer im Forscherlager', zeichen: 'stern', wenn: { ereignis: 'dschungel-lagerfeuer' }, tun: { aktivitaet: 'dschungel-feuer' } },
  { id: 'dschungel-vierte-trommel', karte: 'park', at: [318, 184], vor: [319, 183], name: 'Freie Trommel', zeichen: 'musik', bild: 'park/dschungel/trommel', wenn: { ereignis: 'dschungel-trommeln' }, tun: { aktivitaet: 'dschungel-kreis' } },
  { id: 'dschungel-kruemel-p', ort: 'park.expeditionscafe', platz: 'sitz', i: 2, name: 'Krümel streuen', zeichen: 'hand', art: 'machen', wenn: k => planzeit(k.l.min) >= 510 && planzeit(k.l.min) < 1140 && !hatte(k, 'dschungel-tiere', 'dschungel-t-spatz'), tun: { aktivitaet: 'dschungel-kruemel' } },
  ...TROMMEL('p', [[310, 182.8], [313, 184.8], [316, 184.8]], zeremonie), ...TROMMEL('h', [[319, 95.8], [321, 95.8], [323, 95.8]], k => !zeremonie(k) && planzeit(k.l.min) >= 540 && planzeit(k.l.min) < 1215),
].flatMap(mitBild);
