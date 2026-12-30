// Park-Welt, Paket „shops“: vier Läden, Fotodruck, Lieferung, Andenken in der Suite. Arbeitsanweisung: docs/park/welt.md, Übergabe: docs/park/shops.md
import { wirke, traeger, rnd, sammle } from '../../ibiza/kern.js';
import LAEDEN, { laden, POST } from './laeden.js';
import * as Bote from './bote.js';
import * as Foto from './foto.js';
import * as Suite from './suite.js';
import { stand, cleanShops } from './stand.js';
import { imBetrieb } from '../oeffnung.js';
import bild, { gross } from '../bild/shops.js';

const bau = LAEDEN.map(laden), einer = f => Object.assign({}, ...bau.map(b => b[f])), stellbar = bau.flatMap(b => b.stellbar), B = 'park/shops/';
const PYR = 'park-pyramide.tempelwaechter';

// ---------- Die vier Karten: Kreuze im Plan (Eingänge der versteckten Unterkünfte, in Feldern der Karte park) ----------
// Ein Kreuz ist eine Tür im Freien. Ein Kreuz im Kästchen liegt nicht im Freien: unten in den Servicegängen (Maschinenkammer, Kanalgrotte) oder in einem Haus (Grabkammer in der
// Pyramide, Eishöhle in der Polarlichterhalle; Feld im Haus plus linke obere Ecke des Hauses). Die Notausgänge und die leeren Reserveräume stehen auf keiner Karte
export const KREUZE = { 'shops-blaupause': ['Blaupause', '#5AA0F0', [[213, 328], [161, 314, 'park-gaenge']]], 'shops-seekarte': ['Seekarte', '#3FC1B0', [[165, 226], [210, 144, 'park-gaenge'], [260, 127]]], 'shops-papyrus': ['Papyrus', '#E8B04A', [[388, 117], [299, 148], [271, 150], [339, 168, 'park-pyramide']]], 'shops-polarkarte': ['Expeditionskarte', '#D7ECF7', [[444, 338, 'park-polarhalle']]] };
const kreuz = ([x, y, drin]) => { const r = drin ? 14 : 11 /* Felder; der Punkt in der Mitte verdeckt die ersten fünf */, [l, o, m, u] = [x - r, y - r, x + r, y + r]; return [[...(drin ? [[l, o], [m, o], [m, u], [l, u]] : []), [l, o], [m, u]], [[l, u], [m, o]]]; }; // je Kreuz zwei Züge, das Kästchen gehört zum ersten
export const planEbenen = (karte, k) => (karte !== 'park' ? [] : Object.entries(KREUZE).filter(([d]) => k.s.tasche[d]).map(([d, [name, farbe, punkte]]) => ({ id: d, name, farbe, linien: punkte.flatMap(kreuz), punkte: punkte.map(([x, y]) => [x, y]) })));

// ---------- Die Grabungskiste im Tempelwächter ----------
const FUNDE = [['scherbe', 'Scherbe mit Zickzack', 'Dreitausend Jahre alt, sagt Amina. Oder von Dienstag.'], ['muenze', 'Münze ohne Land', 'Eine Pyramide vorn, eine Pyramide hinten. Man kann nur gewinnen.'], ['skarabaeus', 'Blauer Skarabäus', 'Er bringt Glück, wenn man nicht fragt, wie.'], ['loeffel', 'Löffel aus der Kantine', 'Das Rätsel ist nicht, wie alt er ist. Das Rätsel ist, wie er hierherkam.'], ['linse', 'Versteinerte Schokolinse', 'Viktor wird sehr still.'], ['ring', 'Ring des Verwalters', 'Innen steht: „Bitte im Fundbüro abgeben.“']];
const GRABEN = 3, gegraben = k => (stand(k).grab.t === k.l.tag ? stand(k).grab.n : 0);
let zuletzt = 0; // was der letzte Griff brachte, für den Satz danach
const grabe = k => { const n = gegraben(k); stand(k).grab = { t: k.l.tag, n: n + 1 }; const fehlt = FUNDE.filter(f => !k.s.alben['shops-funde']?.[`shops-fund-${f[0]}`]), l = fehlt.length && rnd(k.l.tag, n, 5) < 0.7 ? fehlt : FUNDE; zuletzt = FUNDE.indexOf(l[Math.floor(rnd(k.l.tag, n, 6) * l.length)]); wirke({ laune: 3, dauert: 6, zaehle: 'shops-gegraben', ton: 'catch' }, k); sammle(k.s, 'shops-funde', `shops-fund-${FUNDE[zuletzt][0]}`, k); };
const kiste = { id: 'shops-grabungskiste', name: 'Grabungskiste', ort: PYR, platz: 'geraet', was: 'grabungskiste', zeichen: 'hand', art: 'machen', ohneMerk: true, rede: [
  { wenn: { nicht: { hat: 'shops-grabungsset' } }, sagt: 'Eine Kiste Sand. Darin steckt etwas, man sieht eine Ecke. Mit bloßen Händen ist es verboten, ein Grabungsset gibt es vorn an der Kasse.', wahl: [{ text: 'An die Kasse', tun: { karte: 'shops-tempelwaechter' } }, { text: 'Ein andermal' }] },
  { wenn: k => gegraben(k) >= GRABEN, sagt: 'Für heute ist die Kiste durchwühlt. Amina vergräbt über Nacht Neues. Sie sagt, sie wisse nie, was.' },
  { sagt: k => `Sand, Kelle, Pinsel. Heute noch ${GRABEN - gegraben(k) === 1 ? 'ein Versuch' : `${GRABEN - gegraben(k)} Versuche`}.`, wahl: [{ text: 'Graben', wirkung: grabe, sagt: () => `${FUNDE[zuletzt][1]}. ${FUNDE[zuletzt][2]}` }, { text: 'Knieschoner schonen' }] }] };

// ---------- Das Regal vor dem Geheimgang (die Tür dahinter gehört der Karte, der Einlass dem Paket der Unterkünfte) ----------
const regal = { id: 'shops-regal', name: 'Bücherregal', karte: 'park-pyramide', at: [28.5, 14.4], zeichen: 'lupe', geheim: true, ohneMerk: true, rede: [
  { wenn: { einmal: 'shops-regal' }, sagt: 'Vier Regale, eins davon hat Kratzer auf dem Boden, im Halbkreis. Ein rotes Buch steht vor: „Umbauten an Pyramiden, Band 1“.', wahl: [{ text: 'Am roten Buch ziehen', wirkung: { einmal: 'shops-regal', laune: 5, zaehle: 'shops-regal', effekt: { art: 'bebt' }, ton: 'step', tagebuch: 'Hinter dem linken Regal im Tempelwächter liegt ein Gang.' }, sagt: 'Es klackt. Das Regal schwingt auf, dahinter ein Gang mit warmem Licht. Herr Nassar sieht sehr konzentriert auf einen Skarabäus.' }, { text: 'Nichts anfassen' }] },
  { sagt: 'Das Regal steht offen. Der Gang führt nach oben, ins Herz der Pyramide. Antippen und hineingehen.' }] };

// ---------- Mechanikerhose: Wer sie trägt, wird gefragt ----------
const verirrt = { id: 'shops-verirrt', name: 'Herr mit Parkplan', look: { hemd: '#7FA05A', hose: '#8A5D36', haar: '#8A8178', brille: true }, tags: ['gast'], versatz: 0, tag: [{ von: '05:30', weg: true }], rede: [{ sagt: 'Ich halte den Plan richtig herum. Der Park steht falsch.' }] };
const FRAGE = [{ sagt: '„Entschuldigung, Sie arbeiten doch hier. Wo geht es denn zur Toilette?“', wahl: [
  { text: 'Freundlich den Weg erklären', wirkung: { laune: 4, ruf: { shops: 2 }, zaehle: 'shops-geholfen' }, sagt: '„Danke, junger Mann.“ Er gibt euch zwei Euro. Es ist das erste ehrliche Geld dieser Woche.' },
  { text: '„Ich bin der Eigentümer.“', wenn: k => k.team.includes('christian'), chance: { basis: 0.2, traegt: { schick: 0.4 } }, wirkung: { laune: 1 }, gut: { sagt: '„Ach!“ Er macht ein Foto. Ihr seid jetzt in Bottrop berühmt.', wirkung: { laune: 7 } }, schlecht: { sagt: '„Natürlich. Und ich bin der Pharao.“ Er geht zur nächsten Latzhose.', wirkung: { laune: -1 } } },
  { text: 'Zollstock zeigen und schweigen', wirkung: { laune: 3 }, sagt: 'Er nickt sehr verständig und geht in die falsche Richtung.' }] }];
const fragt = k => { if (k.karte !== 'park' || !imBetrieb(600, 1170)(k) || k.s.einmal['shops-verirrt'] === k.l.tag || !traeger(k.s, 'shops-latzhose').length || rnd(k.l.tag, Math.floor(k.l.min), 77) > 0.04) return; wirke({ einmal: 'shops-verirrt', besuch: { figur: 'shops-verirrt', ruft: 'Hallo! Sie da!', rede: FRAGE, frei: true } }, k); };

// ---------- Postkarten ----------
const einwerfen = an => k => { stand(k).post.push({ an, t: k.l.tag }); wirke({ nimm: 'shops-postkarten', laune: 3, zaehle: 'shops-post' }, k); };
const karteSchreiben = { rede: { id: 'shops-postkarte', name: 'Postkarte', bild: `${B}postkarten`, ohneMerk: true, rede: [{ sagt: 'Vorn Pyramide, hinten Platz für vier Zeilen. An wen?', wahl: [...Object.entries(POST).map(([an, [name]]) => ({ text: `An ${name}`, wenn: k => !stand(k).post.some(p => p.an === an), wirkung: einwerfen(an), sagt: { moshe: '„Lieber Moshe, wir haben jetzt eine Pyramide. Christian fragt, ob du dafür einen Rabattcode hast.“ Eingeworfen.', jana: '„Liebe Jana, der Park steht noch. Viktor auch. Gruß.“ Eingeworfen.', stefan: '„Lieber Stefan, wir haben jetzt eine Achterbahn. Komm vorbei.“ Eingeworfen.', kapitaen: '„Lieber Kapitän, hier gibt es nur Sand. Bitte antworten.“ Eingeworfen, zweihundert Meter weit.' }[an] })), { text: 'Mir fällt nichts ein' }] }] } };
const antwort = k => { const S = stand(k), da = S.post.filter(p => p.t < k.l.tag); S.post = S.post.filter(p => p.t >= k.l.tag); for (const p of da) if (POST[p.an]) wirke({ laune: 3, tagebuch: POST[p.an][1] }, k), k.meld.push({ art: 'text', text: POST[p.an][1] }); };

const dinge = einer('dinge');
for (const s of stellbar) if (!dinge[s.id].platz) dinge[s.id].benutzen = Suite.ausDerTasche(s); // die Laterne nimmt man aus der Tasche in die Hand
dinge['shops-postkarten'].benutzen = { text: 'Schreiben', bleibt: true, wirkung: { tun: karteSchreiben } };
for (const d of ['shops-postkarten', 'shops-grabungsset', 'shops-becher', 'shops-taschenuhr', 'shops-fernrohr', 'shops-kompass', 'shops-zahnrad', 'shops-handwaermer', ...Object.keys(KREUZE)]) dinge[d].tags.push('bleibt'); // was man unterwegs braucht, nimmt der Bote nicht mit
const lesen = { rede: { id: 'shops-mappe', name: 'Fotomappe', bild: `${B}mappe`, ohneMerk: true, rede: [{ sagt: k => `${stand(k).fotos.length} Bilder. ${stand(k).fotos.slice(-3).reverse().map(Foto.fotoText).join('. ')}.`, wahl: [{ text: 'Das neueste noch einmal ansehen', wirkung: k => { Foto.frisch.foto = stand(k).fotos.at(-1) || null; Foto.frisch.ab = null; }, sagt: 'Es wird nicht besser. Es wird lustiger.' }, { text: 'Zuklappen' }] }] } };

export default {
  id: 'shops', schichten: [bild, gross], planEbenen,
  orte: einer('orte'), karten: einer('karten'),
  punkte: [...bau.flatMap(b => b.punkte), ...Bote.punkte, ...Foto.punkte, ...Suite.punkte(stellbar), kiste, regal],
  figuren: [...bau.flatMap(b => b.figuren), ...Foto.figuren, Bote.bote, verirrt],
  dinge: { ...dinge, 'shops-mappe': { name: 'Fotomappe', bild: `${B}mappe`, stapel: 1, tags: ['shops', 'bleibt'], text: 'Alle Fahrtfotos. Zum Aufhängen in der Diele der Suite.', benutzen: { text: 'Aufschlagen', bleibt: true, wirkung: { tun: lesen } } } },
  sammlungen: [{ id: 'shops-funde', name: 'Funde aus der Kiste', text: 'Ausgegraben im Tempelwächter, mit Kelle und Knieschoner.', bild: `${B}grabungsset`, eintraege: FUNDE.map(([f, name, text]) => ({ id: `shops-fund-${f}`, name, text, bild: B + f, von: 'shops-grabungskiste' })), belohnung: [{ alle: true, text: 'Alle sechs Funde', wirkung: { laune: 12, ruf: { shops: 10 }, tagebuch: 'Die Kiste ist leer. Amina hat geklatscht, sehr leise.' } }] }],
  umwelt: [
    { wenn: { draussen: true, schatten: false, wetter: 'regen', traegt: { tag: 'regenfest' } }, wirkt: { nass: -300 } }, // Ölzeug und Parka: Der Regen perlt ab
    { wenn: { draussen: true, traegt: { tag: 'warm' } }, wirkt: { laune: 3, erholung: 2 } }, // Februar, aber eingepackt
  ],
  rufworte: { shops: { name: 'In den Läden', stufen: [[30, 'Hoflieferant andersherum'], [15, 'Stammkunde'], [5, 'bekannt'], [-4, 'neu hier'], [-50, 'nur gucken']] } },
  clean: cleanShops,
  on: { minute: k => { Bote.minute(k); fragt(k); }, tag: k => { Suite.morgens(k); antwort(k); } },
};
