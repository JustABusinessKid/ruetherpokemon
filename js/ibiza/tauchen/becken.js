// Ibiza-Welt, Paket „tauchen“: die drei großen Becken von unten (Karte „meer“) und das Wasserbecken am Il Palazzo (oben, mit dem Arm). Bar im Pool von unten,
// Ansauggitter mit Badekappe, Fenster zum Pumpenraum, Beine der Schwimmer, Trennleine, der Golfwagen des Pakets fahrt von unten, Wunschmünzen.
import { gilt } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { LAGE } from './lage.gen.js';
import { T, ALBUM } from './tauchen.js';

const S = id => ({ [ALBUM]: T(`s-${id}`) }), Q = LAGE.p;
const P = (id, at, name, zeichen, rede, x = {}) => ({ id: T(id), karte: 'meer', at, name, zeichen, ohneMerk: true, jagd: true, ...x, rede });
const TAGS = { zeit: ['10:00', '18:30'], nicht: { wetter: ['regen', 'flut'] } };
const NAME = { palace: 'Pool Palace', ovalada: 'ovaler Pool', insel: 'Pool White Island' };
const hatTunnel = () => Object.values(ORTE).some(O => O.map === 'tunnel');
export const punkte = [
  P('bar', Q.bar, 'Unter der Poolbar', 'glas', [{ sagt: 'Die Hocker der Bar im Becken, von unten. Darum herum, was vom Tresen fällt: Becher, Schirmchen, Strohhalme, ein Zahnstocher mit Olive.', wahl: [
    { text: 'Die Dose da hinten', wenn: { einmal: T('bar') }, zeige: 'immer', sperre: 'Heute liegt keine mehr da. Oben muss erst wieder einer danebengreifen.', sagt: 'Ungeöffnet. Jemand hat sie abgestellt, wo kein Tresen war.', wirkung: { gib: 'dosenbier', einmal: T('bar'), sammle: S('bar') } },
    { text: 'Jemandem am Hocker den Schlappen zurückgeben', wenn: TAGS, sagt: 'Eine Hand kommt herunter, nimmt ihn, verschwindet. Ein Daumen erscheint. Dann fällt der andere Schlappen.', wirkung: { ruf: { englaender: 1 }, laune: 3, sammle: S('bar') } },
    { text: 'Weiter' }] }]),
  P('pumpe', Q.pumpe, 'Ansauggitter', 'hand', [
    { wenn: { ereignis: T('truebe') }, sagt: 'Das Gitter ist dicht. Das Wasser steht. Oben hängt ein Schild, und der Bademeister stochert mit dem Kescher im Falschen.', wahl: [{ text: 'Die Kappe wieder herausziehen', sagt: 'Es gurgelt. Die Pumpe läuft an. Oben jubelt keiner, aber das Schild wackelt.', wirkung: { loeseAus: T('truebe'), ruf: { personal: 2 }, gib: T('kappe') } }, { text: 'So lassen' }] },
    { wenn: { nie: T('kappe') }, sagt: 'Das Ansauggitter der Pumpe. Etwas Rosanes klemmt darin und flattert: eine Badekappe mit Blümchen. Die Pumpe ringt hörbar nach Wasser.', wahl: [
      { text: 'Die Kappe herausziehen', sagt: 'Plopp. Die Pumpe atmet auf. Du hast jetzt eine Badekappe.', wirkung: { gib: T('kappe'), nie: T('kappe'), ruf: { personal: 2 }, sammle: S('pumpe'), tagebuch: 'Eine Badekappe aus der Poolpumpe gezogen. Das Haus weiß nicht, wem es dankt.' } },
      { text: 'Fester hineinstopfen', sagt: 'Die Pumpe wird leiser. Dann sehr leise. In einer Stunde ist das Becken zu.', wirkung: { nie: T('kappe'), loese: { [T('truebe')]: 300 }, tat: { was: 'Poolpumpe verstopft', schwere: 8, zeuge: false }, sammle: S('pumpe'), tagebuch: 'Die Poolpumpe verstopft. Mit Blümchen.' } },
      { text: 'Finger weg' }] },
    { sagt: 'Das Ansauggitter. Es zieht leicht an den Fingern. Sonst klemmt nichts darin.', wahl: [{ text: 'Die eigene Kappe hineinstopfen', wenn: { hat: T('kappe') }, sagt: 'Sie passt noch. Die Pumpe erkennt sie wieder.', wirkung: { nimm: T('kappe'), loese: { [T('truebe')]: 300 }, tat: { was: 'Poolpumpe verstopft', schwere: 8, zeuge: false } } }, { text: 'Weiter', wirkung: { sammle: S('pumpe') } }] }]),
  P('fenster', Q.fenster, 'Fenster in der Beckenwand', 'lupe', [{ sagt: k => `Ein Fenster in der Wand, gelbes Licht dahinter. Im Pumpenraum sitzt ein Mann im Blaumann auf einem Eimer und isst ein Brötchen.${hatTunnel() ? ' Hinter ihm führt ein Gang weiter.' : ''}`, wahl: [
    { text: 'Klopfen', sagt: 'Er schaut hoch. Er kaut weiter. Dann hebt er das Brötchen, wie man ein Glas hebt.', wirkung: { laune: 4, sammle: S('fenster'), merke: { geklopft: '+1' } } },
    { text: 'Grimasse schneiden', wenn: { einmal: T('grimasse') }, sagt: k => (k.team.includes('viktor') ? 'Viktor drückt das Gesicht an die Scheibe. Der Mann lässt das Brötchen fallen. Viktor hat nichts gemacht, er sieht so aus.' : 'Er schneidet eine zurück. Seine ist besser. Er hat hier unten Zeit zum Üben.'), wirkung: { einmal: T('grimasse'), laune: 6, sammle: S('fenster') } }] }]),
  ...Object.keys(NAME).map(b => P(`beine-${b}`, Q[`beine-${b}`], 'Beine', 'pfote', [{ sagt: ['Über dir strampelt jemand auf der Stelle. Von unten sieht man nur Beine und eine Badehose mit Ananas.', 'Vier Beine, zwei davon in Schwimmflügeln, die an den Knöcheln sitzen. Es funktioniert trotzdem.', 'Ein Herr treibt auf dem Rücken. Von unten: ein Schatten mit Zehen.'][Object.keys(NAME).indexOf(b)], wahl: [
    { text: 'Blasen hochschicken', sagt: 'Die Beine halten still. Dann strampeln sie sehr schnell zum Rand. Oben sagt jemand: „Da ist was!“', wirkung: { laune: 4, ruf: { englaender: -1 }, effekt: { art: 'steigt', was: 'stern', farbe: '#D6F4FF', n: 8 }, sammle: S('beine') } },
    { text: 'Still unten liegen und hochschauen', dauert: 1, sagt: 'Von unten sehen alle gleich aus. Bis auf den mit den Socken.', wirkung: { erholung: 2, sammle: S('beine') } }] }], { wenn: TAGS })),
  P('leine', Q.leine, 'Trennleine von unten', 'tuer', [{ sagt: 'Eine Leine mit Gewichten quer durchs Becken. Oben steht auf der anderen Seite ein Schild mit einem goldenen Bändchen darauf. Unten steht nichts.', wahl: [
    { text: 'Darunter durch', sagt: 'Das Wasser ist dasselbe. Es fühlt sich teurer an.', wirkung: { sammle: S('leine'), laune: 3, zaehle: T('leine') } }, { text: 'Auf der billigen Seite bleiben' }] }]),
  ...[['palace', 'palace'], ['ovalada', 'ovalada'], ['insel', 'insel']].map(([b, wo]) => P(`wagen-${b}`, Q[`wagen-${b}`], 'Golfwagen am Beckengrund', 'stern', [{ sagt: 'Der Golfwagen. Vier Räder nach unten, wie geparkt. Aus dem Handschuhfach steigen Blasen.', wahl: [
    { text: 'Ins Handschuhfach schauen', wenn: { einmal: T('wagen') }, zeige: 'immer', sperre: 'Leer. Bis auf die Betriebsanleitung, Kapitel „Gewässer“: eine Seite, durchgestrichen.', sagt: 'Eine Dose, ein Schlüsselbund und die Betriebsanleitung.', wirkung: { gib: 'dosenbier', einmal: T('wagen'), sammle: S('wagen') } },
    { text: 'Hupen', sagt: 'Unter Wasser macht die Hupe „Möp“. Oben steht keiner mehr am Rand.', wirkung: { laune: 5, sammle: S('wagen') } }] }], { wenn: { ereignis: `fahrt-wagen-${wo}` } })),
  // oben, ohne Tauchen: Das Zierbecken ist vierzig Zentimeter tief
  { id: T('brunnen'), ort: 'zierbecken', platz: 'treff', name: 'Münzen im Wasserbecken', zeichen: 'lupe', ohneMerk: true, rede: [{ sagt: k => `Im Wasserbecken am Il Palazzo liegen Münzen. Jede war einmal ein Wunsch.${k.team.includes('christian') ? ' Christian zählt sie. Zum Tageskurs.' : ''}${k.team.includes('hildegard') ? ' Hildegard sagt, das bringt Unglück. Sie sagt nicht, wem.' : ''}`, wahl: [
    { text: 'Mit dem Arm hineinlangen', wenn: { einmal: T('brunnen') }, zeige: 'immer', sperre: 'Für heute sind die Wünsche alle. Morgen wünscht wieder jemand.', sagt: 'Bis zur Schulter. Eine Handvoll: 90 Sats und ein Knopf.', wirkung: { sats: 90, nass: 15, einmal: T('brunnen'), sammle: S('muenzen'), tat: { was: 'Wunschmünzen aus dem Becken gefischt', schwere: 4, r: 7 } } },
    { text: 'Eine dazuwerfen (10 Sats)', kostet: { sats: 10 }, pleite: 'Nicht einmal zehn Sats. Das wäre der Wunsch gewesen.', sagt: 'Plopp. Der Wunsch bleibt geheim. Die Laune nicht.', wirkung: { laune: 4 } }] }] },
];
export const ereignisse = [{ id: T('truebe'), name: 'Ovaler Pool gesperrt', ort: 'pool-ovalada', leert: 'pool-ovalada', dauer: 300, chance: 0, text: 'Die Pumpe im ovalen Pool steht. Das Becken ist zu, bis jemand findet, was im Gitter steckt.', tagebuch: 'Der ovale Pool war zu. Die Pumpe hatte etwas im Hals.' }];
export const nachtLicht = k => gilt({ zeit: ['20:30', '05:00'] }, k);
