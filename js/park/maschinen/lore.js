// Paket „maschinen“, Kohlen-Lore: Der Wagen fährt im Stundentakt vom Kesselplatz über die Drehscheibe zum Stahltor und zurück, zu Halloween bis 23 Uhr (Fahrplan und Bild: takt.js, ../bild/maschinen.js).
// Frau Brikett fährt mit und verkauft Süßes, das nach Kohle aussieht. Steht der Wagen, kommt man an den Tresen; an jedem Halt hängt eine Tafel mit der nächsten Abfahrt.
// Alles wird angeschrieben. Bezahlt wird einmal, am Wagen, oder der Zettel geht am Abend von selbst ab (tag()).
import { M, B, finde, wirke, uhr, warten, anschreiben, offenCent, euro, zahl, zahlbar, bezahle } from './hilfe.js';
import { HALTE, LORE_VON, loreBis, lore, loreAn, abfahrt, spukt } from './takt.js';
import { NACHT } from './nacht.js';

const KARTE = M('lore'), steht = (k, i) => { const l = lore(k.l, k.s); return l.offen && l.halt === i; };
const posten = (id, name, text, bild, preis, mehr) => ({ id: M(`p-${id}`), name, text, bild: B(bild), euro: preis, ...mehr, wirkung: [{ wirkung: anschreiben(preis) }, ...(mehr?.wirkung || [])] });
const zettelText = k => (offenCent(k.s) ? `Angeschrieben: ${euro(offenCent(k.s))}, das sind ${zahl(zahlbar(k))} Sats.` : '');
const zahlen = { text: k => `Rechnung bitte (${euro(offenCent(k.s))})`, wenn: k => offenCent(k.s) > 0, wirkung: k => { const c = offenCent(k.s); wirke(bezahle(k) ? { sagt: `${euro(c)}, macht glatt. Der Zettel wandert in die Feuerbüchse.`, ruf: { personal: 1 }, ton: 'coin' } : { sagt: 'So viel habt ihr gerade nicht dabei. Der Zettel bleibt hängen, die Lore kommt ja wieder.' }, k); } };

const DIENST = { ort: 'park.kesselplatz', at: [253, 320], tut: 'verkauft Kohle, die keine ist' };
const brikett = { id: M('lore-frau'), name: 'Frau Brikett', zeigName: true, bild: B('f-loren'), bilder: { theke: B('f-loren-theke') }, tags: ['personal', M('personal')],
  tag: [{ von: '05:30', weg: true }, { von: uhr(LORE_VON), ...DIENST }, { von: uhr(loreBis()), ...DIENST, wenn: { ereignis: NACHT } }, { von: uhr(loreBis()), weg: true }, { von: '23:00', weg: true }],
  nah: [{ r: 5, sagt: ['Kohle! Frische Kohle!', 'Schwarz und süß!', 'Letzte Lore vor der nächsten!'], einmal: 'besuch' }, { wenn: { zustand: M('russ') }, r: 4, sagt: 'Euch verkaufe ich nichts, ihr seid selber Kohle.', einmal: 'tag' }],
  rede: [
    { wenn: k => lore(k.l, k.s).faehrt, sagt: k => `Nicht aufspringen! Um ${uhr(abfahrt(k.l))} halte ich wieder, ${HALTE[HALTE.reduce((n, h, i) => (loreAn(k.l, i, k.s) === abfahrt(k.l) ? i : n), 0)].name.replace('Verteilerplatz, ', 'an der ').replace('Stahltor', 'am Stahltor').replace('Kesselplatz', 'am Kesselplatz')}.`, wahl: [zahlen, { text: 'Bis gleich' }] },
    { sagt: k => `Zuckerkohle, Glutdrops, Ventilschnecken. Der Wagen steht bis ${uhr(abfahrt(k.l))}. ${zettelText(k)}`, wahl: [
      { text: 'Was gibt es?', tun: { karte: KARTE } }, zahlen,
      { text: 'Warum fährt der Stand?', sagt: 'Weil Kinder nicht laufen, Gleise aber schon da waren. Früher kam hier wirklich Kohle. Der Kessel frisst inzwischen aus einem Rohr, ich nicht.' }, { text: 'Danke' }] }] };

const halt = (i, at) => ({ id: M(`halt-${i}`), karte: 'park', at, name: 'Halt der Kohlen-Lore', zeichen: 'teller', rede: [
  { wenn: k => steht(k, i), sagt: k => `Die Kohlen-Lore steht hier bis ${uhr(abfahrt(k.l))}. Es riecht nach Lakritz und Dampf. ${zettelText(k)}`, wahl: [{ text: 'An den Tresen', tun: { karte: KARTE } }, zahlen, { text: 'Weiter' }] },
  { wenn: k => loreAn(k.l, i, k.s) === null, sagt: k => `Tafel am Gleis: „Kohlen-Lore, täglich ${uhr(LORE_VON)} bis ${uhr(loreBis(k.s))}. Kesselplatz, Drehscheibe, Stahltor.“ Für heute ist sie durch.${offenCent(k.s) ? ' Euer Zettel wird heute Abend abgerechnet.' : ''}` },
  { sagt: k => `Tafel am Gleis: „Kohlen-Lore. Nächste Ankunft hier: ${uhr(loreAn(k.l, i, k.s))}.“ ${lore(k.l, k.s).offen ? `Gerade ${lore(k.l, k.s).faehrt ? 'fährt sie' : `steht sie am ${HALTE[lore(k.l, k.s).halt].name.replace('Verteilerplatz, Drehscheibe', 'Verteilerplatz')}`}.` : ''}`, wahl: [warten(k => loreAn(k.l, i, k.s), () => 'Auf die Lore warten', 60), { text: 'Weiter' }] }] });

export default {
  figuren: [brikett],
  punkte: [halt(0, [255, 323]), halt(1, [264, 365]), halt(2, [277, 387])],
  karten: { [KARTE]: { name: 'Kohlen-Lore', text: 'Alles kommt auf einen Zettel. Bezahlt wird am Ende, hier am Wagen.', ort: 'park.kesselplatz', zettel: 'Anschreiben', posten: [
    posten('kohle', 'Zuckerkohle', 'Schwarze Brocken aus der Tüte. Knacken wie echt, schmecken nach Kindergeburtstag. Emil am Eisenrad der Mini-Fabrik tut dafür alles, Frau Glutmann am Kessel fast alles.', 'd-kohle', 4.5, { sagt: 'Eine Tüte Zuckerkohle, bitte. Finger werden schwarz, Zunge auch.', wirkung: [{ wirkung: { gib: { [M('kohle')]: 2 } } }] }),
    posten('glut', 'Glutdrops', 'Rot, scharf, innen flüssig. Frieda am Kupferrad der Mini-Fabrik wartet darauf.', 'd-glut', 3.8, { sagt: 'Nicht auf einmal. Wirklich nicht.', wirkung: [{ wirkung: { gib: { [M('glut')]: 2 } } }] }),
    posten('lakritz', 'Ventilschnecke', 'Lakritze, gewickelt wie ein Ventilrad. Zum gleich Essen.', 'd-lakritz', 2.9, { sagt: 'Eine Ventilschnecke. Linksgewinde, wie alles hier.', wirkung: [{ wirkung: { satt: 8, laune: 3 } }, { wirkung: finde('lakritz') }] }),
    posten('kakao', 'Heizerkakao', 'Heiß, dunkel, Sahne wie Dampf. Wärmt eine Stunde.', 'd-becher', 4.2, { sagt: 'Vorsicht, der kommt direkt vom Kessel. Also, von meinem kleinen.', wirkung: [{ wirkung: { satt: 10, laune: 2, zustand: { [M('warm')]: 60 } } }, { wenn: { wetter: 'schnee' }, wirkung: finde('kakao') }] }),
    posten('spuk', 'Kohlenaugen', 'Nur in der Nachtschicht: Schokolade, die zurückschaut.', 'd-tuete', 5.5, { wenn: k => spukt(k.l, k.s), sperre: 'Nur zu Halloween ab 18 Uhr, wenn die Nachtschicht umgeht.', sagt: 'Die schwarzen sind harmlos. Die orangen gucken.', wirkung: [{ wirkung: { satt: 6, laune: 5, effekt: { art: 'ruft', gruppe: true, text: 'Es hat gezwinkert.' } } }] })] } },
  dinge: {
    [M('kohle')]: { name: 'Zuckerkohle', text: 'Sieht aus wie Kohle, ist aber Zucker. Emil in der Mini-Fabrik und Frau Glutmann am Kessel nehmen sie gern.', stapel: 12, bild: B('d-kohle'), benutzen: { text: 'Knabbern', wirkung: { nimm: { [M('kohle')]: 1 }, satt: 6, laune: 2, sagt: 'Kracht zwischen den Zähnen. Die sind jetzt schwarz.', effekt: { art: 'steigt', was: 'rauch', n: 2 } } } },
    [M('glut')]: { name: 'Glutdrops', text: 'Rot und scharf. Frieda in der Mini-Fabrik dreht dafür das Kupferrad.', stapel: 12, bild: B('d-glut'), benutzen: { text: 'Lutschen', wirkung: { nimm: { [M('glut')]: 1 }, laune: 2, zustand: { [M('warm')]: 20 }, sagt: 'Erst süß. Dann warm. Dann sehr warm.', effekt: { art: 'steigt', was: 'feuer', n: 3 } } } },
  },
  tag(k) { // Tageswechsel: Ein offener Zettel wird abgerechnet, wenn das Geld für alles reicht; sonst bleibt er hängen
    const c = offenCent(k.s); if (c && bezahle(k, 'der Kohlen-Lore vom Vortag')) wirke({ sagt: `Der Zettel der Kohlen-Lore ist abgerechnet: ${euro(c)}.` }, k);
  },
};
