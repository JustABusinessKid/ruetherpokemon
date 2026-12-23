// Ibiza-Welt, Paket „strand“, Punkt 15: die Minidisco am Nachmittag als Vorstellung zum Mitmachen. Vier Nummern, jede verlangt etwas anderes: die Schrittfolge
// behalten, beim Stopptanz stehen bleiben, die Polonaise führen, dem Flamingo aus dem Kostüm helfen. Bei Regen dasselbe im Kinderclub.
import { DRAUSSEN, DRINNEN } from './hilfe.js';
import { foto, PODIUM } from './shows.js';

const FL = 'strand-maskottchen', INNEN = { ort: 'kids.anmeldung' };
const fx = l => [{ wenn: DRAUSSEN, wirkung: { effekt: l.map(e => ({ ...PODIUM, ...e })) } }, { wenn: DRINNEN, wirkung: { effekt: l.map(e => ({ ...INNEN, ...e })) } }];
const TAKT = { zaehle: 'strand-tanzpunkt' }, NOTEN = fx([{ art: 'steigt', was: 'note', n: 8 }, { art: 'jubelt', r: 9 }]);
const w = (...l) => l.flatMap(x => (Array.isArray(x) ? x : [typeof x === 'function' ? x : { wirkung: x }]));
export const TANZNUMMERN = [
  { id: 'strand-disco-flamingo', name: 'Der Flamingo-Tanz', ab: 2, dauer: 8, wirkung: fx([{ art: 'steigt', was: 'note', n: 8 }, { art: 'ruft', text: 'Flügel, Flügel, Schnabel, Drehung!' }]) },
  { id: 'strand-disco-stopp', name: 'Stopptanz', ab: 13, dauer: 8, wirkung: fx([{ art: 'ruft', text: 'STOPP!' }]) },
  { id: 'strand-polonaise', name: 'Polonaise', ab: 24, dauer: 8, wirkung: [...fx([{ art: 'jubelt', r: 10 }, { art: 'ruft', text: 'Polonaise!' }])] },
  { id: 'strand-disco-kopf', name: 'Der Flamingo braucht Luft', ab: 35, dauer: 9, wirkung: fx([{ art: 'steigt', was: 'rauch', n: 5 }, { art: 'ruft', text: '(schwankt)' }]) },
];
const SZENEN = [
  { nummer: 'strand-disco-flamingo', figur: FL, rede: [{ sagt: 'Nuria macht vor: Flügel, Flügel, Schnabel, Drehung. Musik. Alle: Flügel. Flügel. Zwanzig Kinder schauen, was ihr jetzt macht.', wahl: [
    { text: 'Drehung!', sagt: 'Ihr dreht euch in ein Meer aus Schnäbeln. Ein Vierjähriger korrigiert eure Hand. Sehr geduldig.', wirkung: { laune: 1 } }, { text: 'Schnabel!', sagt: 'Schnabel! Ihr könnt es. Schlimmer: Ihr mögt es.', wirkung: w(TAKT, { laune: 7 }, NOTEN) },
    { text: 'Noch mal Flügel!', sagt: 'Drei Mal Flügel. Es sieht nach Abflug aus. Zwei Kinder finden eure Fassung besser und bleiben dabei.', wirkung: { laune: 3 } },
    { text: 'Viktor macht den Baum', wenn: { team: 'viktor' }, sagt: 'Im Flamingo-Tanz gibt es keinen Baum. Jetzt schon. Drei Flamingos lehnen sich an.', wirkung: w(TAKT, { laune: 7, ruf: { familie: 1 } }, NOTEN) }] }] },
  { nummer: 'strand-disco-stopp', figur: 'strand-betreuerin', rede: [{ sagt: 'Stopptanz. Die Musik ist aus. Wer sich bewegt, fliegt raus. Ihr steht auf einem Bein. Die Nase juckt.', wahl: [
    { text: 'Nicht bewegen. Nicht. Bewegen.', chance: { basis: 0.5, zustand: { betrunken: -0.3, angeheitert: -0.1, erholt: 0.15, 'gastro-schluckauf': -0.4, 'gastro-koffeinrausch': -0.2 } }, gut: { sagt: 'Ihr seid eine Statue. Ein Kind prüft, ob ihr atmet. Ihr gewinnt gegen neunzehn Kinder. Es fühlt sich nicht so gut an wie gedacht. Doch.', wirkung: w(TAKT, { laune: 9 }, NOTEN) }, schlecht: { sagt: 'Ihr kippt. In Zeitlupe. Zwei Fünfjährige rufen gleichzeitig „RAUS!“.', wirkung: { laune: -1 } } },
    { text: 'Kratzen und so tun, als wäre es Kunst', chance: 0.4, gut: { sagt: 'Nuria überlegt. „Das war Ausdruckstanz. Bleibt drin.“', wirkung: w(TAKT, { laune: 6 }) }, schlecht: { sagt: '„Das war Kratzen.“ Sie sieht alles. Sie arbeitet mit Kindern.', wirkung: { laune: 1 } } },
    { text: 'Für das kleinste Kind verlieren', sagt: 'Ihr fallt sehr auffällig um. Das kleinste Kind gewinnt und kann es nicht fassen. Es erzählt es heute allen. Auch morgen.', wirkung: w(TAKT, { laune: 7, ruf: { personal: 2 } }) }] }] },
  { nummer: 'strand-polonaise', figur: FL, rede: [{ sagt: 'Polonaise! Der Flamingo führt, eine kleine klebrige Hand greift nach eurer. Vorn teilt sich der Weg: links die Bühne, rechts die Bar.', wahl: [
    { text: 'Die Spitze übernehmen, Richtung Bar', sagt: 'Dreißig Kinder ziehen durch die Bar. Jeder Barhocker bekommt eine Runde. Die Engländer hängen sich hinten an. Es werden immer mehr.', wirkung: w(TAKT, { laune: 10, ruf: { englaender: 3, personal: -1 }, zaehle: 'strand-polonaise', tagebuch: 'Eine Polonaise mit dreißig Kindern durch die Bar geführt.' }, NOTEN) },
    { text: 'Brav hinterher', sagt: 'Links, rechts, links. Die klebrige Hand lässt nicht los. Sie wird auch nachher nicht loslassen. Es war Zuckerwatte.', wirkung: w({ laune: 5, zaehle: 'strand-polonaise', tagebuch: 'In die Polonaise geraten. Es gab kein Entkommen.' }) },
    { text: 'Christian zieht am Ende', wenn: { team: 'christian' }, sagt: 'Christian ist das Schlusslicht. „Der Letzte trägt den Markt.“ Die Kinder rufen es jetzt auch.', wirkung: w(TAKT, { laune: 9, ruf: { familie: 1 }, zaehle: 'strand-polonaise' }) }] }] },
  { nummer: 'strand-disco-kopf', figur: FL, rede: [{ sagt: 'Letztes Lied. Der Flamingo schwankt. Aus dem Bauch flüstert es: „Der Reißverschluss. Bitte. Aber nicht vor den Kindern.“', wahl: [
    { text: 'Eine Wand aus Handtüchern machen', wenn: { hat: 'handtuch' }, zeige: 'immer', sperre: 'Dafür bräuchtet ihr ein Handtuch.', sagt: 'Dahinter: Zisch, Luft, ein Mann namens Raúl. Er trinkt einen Liter Wasser und weint kurz. Kein Kind hat etwas gemerkt.', wirkung: w(TAKT, { laune: 9, ruf: { personal: 4 }, merke: { gerettet: 1 } }) },
    { text: 'Die Kinder ablenken: „DA! EINE MÖWE!“', chance: { basis: 0.6, zustand: { betrunken: 0.1 } }, gut: { sagt: 'Zwanzig Köpfe drehen sich. Da ist wirklich eine Möwe. Sie ist selbst überrascht. Zeit genug für Raúl.', wirkung: w(TAKT, { laune: 8, ruf: { personal: 3 }, merke: { gerettet: 1 } }) }, schlecht: { sagt: 'Ein Mädchen dreht sich nicht um. Sie hat alles gesehen. Sie wird schweigen. Für ein Eis.', wirkung: { laune: 1, sats: -40, ruf: { personal: 1 } } } },
    { text: 'Weitertanzen', sagt: 'Er schafft es. Gerade so. Beim Winken hält er sich an euch fest. Es ist sehr heiß da drin, sogar von außen.', wirkung: { laune: 3 } }] }] },
];
const SCHNABEL = { heute: { 'strand-tanzpunkt': 3 } };
export const TANZEN = { form: 'dauer', bis: 'strand-minidisco', tempo: 5, ab: 12, haltung: 'steht', szenen: SZENEN, name: 'Minidisco', text: 'Flügel, Flügel, Schnabel, Drehung. Und immer lächeln, die Eltern filmen.', sperre: 'Gerade tanzt hier keiner.', umzug: 'Regen! Der Flamingo rennt voraus in den Kinderclub.', wirkt: { laune: 8, erholung: -4 },
  ende: [{ wirkung: { sammle: { 'strand-programmheft': 'strand-p-minidisco' }, zustand: { 'strand-ohrwurm': 120 }, zaehle: 'strand-getanzt', einmal: 'strand-minidisco', tagebuch: 'Bei der Minidisco mitgetanzt. Freiwillig.' } },
    { wenn: SCHNABEL, wirkung: { laune: 6, gib: { 'gaeste-chip': 1 }, sagt: 'Nuria verleiht euch den goldenen Schnabel. Er ist aus Pappe. Es gibt nur einen.' } }, { wenn: SCHNABEL, wirkung: foto('minidisco') }],
  abbruch: { laune: -1 }, fertig: 'Schlusston, Konfetti, Eltern. Eine klebrige Hand winkt.' };
