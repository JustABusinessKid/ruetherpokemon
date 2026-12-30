// Park-Welt, Paket „polar“: wer in der Polarlichterwelt arbeitet, friert und Spuren liest. Alle gezeichnet (art/park/polar/bilder.py), alle mit ganzem Tag.
import { hhmm, gilt, wirke, TAG1 as ENDE } from '../../ibiza/kern.js';
import { NICHT_IM_PROGRAMM } from '../../ibiza/wege.js';
import { OLE } from '../bild/licht.js';
import { P, BILD, fund, deckel, strich, brennt, feuerAus, SCHALEN } from './grund.js';
import { warm } from '../kueche/lokale/polar.js';
import { UMHANG, zurueck, runaWahl, brunaRede, aussenGrad } from './kaelte.js';
import { sturlaRede } from './wand.js';
import { eddaRede, eddaNah, nilsRede, zeig } from './lager.js';

const H = 'park-polarhalle', nachts = { von: '05:30', weg: true };
const reihum = () => [0, 1].flatMap(n => SCHALEN.map(([, , [x, y]]) => [x + n, y])); // von Feuer zu Feuer: erst Oles fünf Felder, dann die von Frost daneben

// Gelöscht wird eine halbe Stunde nach Parkschluss, und der ist nicht jeden Tag um acht: je Feuer ein Ereignis (abends() unten), danach ist Ole zu Hause
const LOESCHT = i => P(`loescht-${i}`), ASCHE = P('asche');
const loescht = [...SCHALEN.map(([, , [x, y]], i) => ({ von: '18:20', ort: 'park.dorfplatz', at: [[x, y], [x + 1, y]], vorrang: true, sofort: true, wenn: { ereignis: LOESCHT(i) }, tut: 'löscht die Feuerschalen' })), { von: '18:20', weg: true, vorrang: true, wenn: { ereignis: ASCHE } }];
export const ereignisse = [...SCHALEN.map((_, i) => LOESCHT(i)), ASCHE].map(id => ({ id, name: 'Ole löscht die Feuer', still: true, chance: 0, dauer: OLE.aus }));
for (const e of ereignisse) NICHT_IM_PROGRAMM.add(e.id);
export function abends(k) { // jede Minute
  const m = k.l.min - feuerAus(k); if (m < 0) return;
  const i = Math.floor(m / OLE.aus), id = i < SCHALEN.length ? LOESCHT(i) : ASCHE; if (!gilt({ ereignis: id }, k)) wirke({ loese: { [id]: i < SCHALEN.length ? OLE.aus * (i + 1) - m : ENDE - k.l.min } }, k);
}

export const figuren = [
  // ---------- Dorf ----------
  { id: P('bruna'), name: 'Bruna', bild: BILD('bruna'), zeigName: true, tags: ['personal'], rede: brunaRede,
    tag: [nachts, { von: '09:20', ort: 'park.dorfplatz', platz: 'treff', tut: 'rührt im Topf' }, { von: '21:00', weg: true }],
    nah: [
      { wenn: { zustand: P('durchgefroren') }, r: 7, einmal: 'besuch', sagt: 'Sie sind ja blau! Herkommen, Hände an die Tasse!' },
      { wenn: { zustand: P('froestelt') }, r: 5, einmal: 'tag', sagt: 'Heiße Schokolade! Zahlen Sie später!' },
      { wenn: k => deckel(k).length > 0, r: 4, einmal: 'tag', sagt: 'Der Deckel hängt noch. Läuft nicht weg. Sie bitte auch nicht.' },
      { r: 4, einmal: 'tag', sagt: 'Mit Sahne ist es keine Sünde. Ohne wäre es eine.' }],
    plausch: [['Ole, wann brennt es?', 'Um sechs. Wie jeden Tag.', 'Ich frag nur.'], ['Kaufst du mal eine?', 'Ich habe Feuer.', 'Feuer hat keine Sahne.']] },
  { id: P('ole'), name: 'Ole', bild: BILD('ole'), zeigName: true, tags: ['personal'],
    tag: [nachts, { von: '10:00', ort: 'park.dorfplatz', platz: 'sitz', haltung: 'steht', tut: 'schichtet Holz auf' }, { von: '13:00', runde: ['park.weg-gletscherspalte', 'park.weg-nordlichtgasse', 'park.dorfplatz'], takt: 25, tut: 'schaufelt Schnee' },
      { von: '18:00', runde: ['park.dorfplatz'], takt: OLE.an, sofort: true, at: reihum(), tut: 'zündet die Feuerschalen an' }, { von: '18:20', ort: 'park.dorfplatz', platz: 'sitz', haltung: 'steht', tut: 'passt auf das Feuer auf' }, ...loescht],
    nah: [{ wenn: { tut: 'zündet die Feuerschalen an' }, r: 6, einmal: 'tag', sagt: 'Achtung, Feuer. Das gute.' }, { wenn: { tut: 'passt auf das Feuer auf' }, r: 4, einmal: 'tag', sagt: 'Näher ran. Bart ab ist noch keiner.' }],
    rede: [
      { wenn: { tut: 'zündet die Feuerschalen an' }, sagt: 'Vier Schalen und das große Feuer, ein Streichholz. Das ist der Ehrgeiz. Letzte Woche waren es zwei, da lag es am Wind.', wahl: [{ text: 'Dürfen wir auch mal?', chance: { kunst: 'handeln', basis: 0.6 }, gut: { sagt: 'Ole gibt euch die Fackel. Die Schale brennt beim ersten Versuch. „Naturtalent. Oder zu viel Birkenrinde.“', wirkung: { laune: 6, zaehle: P('angezuendet'), ...fund('anzuenden'), effekt: { art: 'steigt', was: 'stern', gruppe: true } } }, schlecht: { sagt: 'Ole sieht auf eure Ärmel. „Mit dem Stoff nicht. Der brennt schneller als das Holz.“' } }, { text: 'Weitermachen.' }] },
      { sagt: ['Kalte Schalen sehen alle gleich aus. Ab sechs erkennt man, wer Holz stapeln kann.', 'Schnee schaufeln ist wie Bügeln. Am nächsten Tag liegt er wieder da.', 'Nachts ist das Dorf am schönsten. Da ist keiner da, der das sagt.'], wahl: [
        { text: 'Wann brennt es?', sagt: k => (brennt(k) ? `Jetzt. Bis ${hhmm(feuerAus(k))} Uhr. Stellen Sie sich dazu, das kostet nichts.` : `Von 18:00 bis ${hhmm(feuerAus(k))} Uhr. Vier Schalen hier am Platz und das große Feuer unten am Steg.`) },
        { text: 'Was ist mit dem Hund?', sagt: 'Der heißt Frost. Er zieht keinen Schlitten, er hat es im Rücken. Er berät.' },
        { text: 'Bis später.' }] }] },
  { id: P('frost'), name: 'Frost', bild: BILD('husky'), tags: ['tier'], tag: [nachts, { von: '10:00', mit: P('ole') }],
    nah: [{ wenn: { hat: 'dosenbier' }, r: 4, einmal: 'tag', sagt: 'Wuff. (Dose erkannt)', kommt: true }, { r: 3, einmal: 'tag', sagt: 'Wuff.', kommt: true, bleibt: 5 }],
    rede: [{ einmal: 'tag', sagt: 'Der Hund lehnt sich an euer Bein. Er ist sehr warm und sehr schwer.', wahl: [{ text: 'Streicheln', wirkung: { [P('kaelte')]: -12, laune: 6, ...fund('frost'), effekt: { art: 'steigt', was: 'herz' } }, sagt: 'Ein Hund mit Unterwolle ist eine Heizung, die einen mag.' }, { text: 'Lieber nicht' }] }, { sagt: 'Frost schaut an euch vorbei auf den Schokoladenwagen.' }] },
  { id: P('lauritz'), name: 'Lauritz', bild: BILD('lauritz'), zeigName: true, tags: ['personal', 'schleuse'],
    tag: [nachts, { von: '08:40', ort: 'park.tor-eis', platz: 'treff', tut: 'liest die Thermometer ab' }, { von: '20:20', ort: 'park-forschungsstation.gastraum', platz: 'sitz', tut: 'isst zu Abend' }, { von: '22:00', weg: true }],
    nah: [
      { wenn: { hat: UMHANG, ort: 'park.tor-eis' }, r: 6, einmal: 'besuch', kommt: true, sagt: 'Die Umhänge bitte. Im Dschungel braucht den keiner.', wirkung: k => { zurueck(k); } },
      { wenn: k => deckel(k).length > 0, r: 5, einmal: 'tag', sagt: 'Bruna lässt grüßen. Und den Deckel auch.' },
      { wenn: { zustand: P('durchgefroren') }, r: 5, einmal: 'tag', sagt: 'Nach Norden wird es wärmer. Dreißig Meter, dann ist Dschungel.' },
      { r: 5, einmal: 'tag', sagt: 'Langsam gehen. Die Ohren kommen sonst nicht mit.' }],
    rede: [{ sagt: k => `Klimaschleuse. Dort drüben sind es 24 Grad, hier unten ${aussenGrad(k.l)}. Dazwischen liegen dreißig Meter, und auf jedem davon fehlt ein Grad.`, wahl: [
      { text: 'Wie geht das ohne Tür?', sagt: 'Mit Luft. Acht Schleier, jeder etwas kälter als der davor. Die Trommeln werden leiser, die Lampen dunkler. Wer rennt, merkt nichts. Wer geht, merkt alles.' },
      { text: 'Was zeigen die Schilder?', sagt: 'Grad, alle paar Schritte eins. Ich lese sie stündlich ab. Sie stimmen. Es weiß nur keiner zu schätzen.' },
      { text: 'Danke' }] }] },
  // ---------- Halle ----------
  { id: P('runa'), name: 'Runa', bild: BILD('runa'), zeigName: true, tags: ['personal'],
    tag: [nachts, { von: '11:40', ort: `${H}.eisbar-einlass`, platz: 'personal', tut: 'gibt Umhänge aus' }, { von: '23:00', weg: true }],
    nah: [{ wenn: { nicht: { traegt: { tag: 'warm' } } }, r: 4.5, einmal: 'besuch', sagt: 'Umhang? Da drin sind es minus fünf.' }, { wenn: { traegt: UMHANG }, r: 4, einmal: 'tag', sagt: 'Sitzt. Viel Vergnügen da drin.' }],
    rede: [{ sagt: k => (warm(k) ? 'Warm genug, hereinspaziert. Zungen bitte nicht an den Tresen.' : 'Eisbar. Umhänge gibt es bei mir, umsonst und geliehen. Der Fellrand ist künstlich, die Kälte nicht.'), wahl: [...runaWahl, { text: 'Danke' }] }] },
  { id: P('sturla'), name: 'Sturla', bild: BILD('sturla'), zeigName: true, tags: ['personal', 'eiswand'],
    tag: [nachts, { von: '08:50', ort: `${H}.eiswand`, platz: 'personal', was: 'aufsicht', reihe: 0, tut: 'sichert am Seil' }, { von: '20:10', ort: 'park-forschungsstation.gastraum', platz: 'sitz', tut: 'isst zu Abend' }, { von: '21:45', weg: true }], rede: sturlaRede,
    nah: [{ r: 5, einmal: 'tag', sagt: 'Seil ist frei. Wer traut sich?' }] },
  { id: P('ylva'), name: 'Ylva', bild: BILD('ylva'), zeigName: true, tags: ['personal', 'eiswand'],
    tag: [nachts, { von: '09:00', ort: `${H}.eiswand`, platz: 'personal', was: 'aufsicht', tut: 'fängt an der Rutsche auf' }, { von: '20:05', weg: true }],
    nah: [{ r: 4, einmal: 'tag', sagt: 'Unten bitte frei halten. Es kommt gleich jemand.' }],
    rede: [{ sagt: ['Ich stehe unten an der Rutsche. Alle kommen gleich an: erst die Schuhe, dann der Schrei.', 'Die Wand ist Kunstharz, eiskalt angemalt. Die Handschuhe vergessen trotzdem alle.'], wahl: [{ text: 'Wo fängt man an?', sagt: 'Bei Sturla, der mit dem weißen Helm. Er hat die Gurte. Blau ist leicht, Violett geht, Weiß ist für Leute, die es wissen wollen.' }, { text: 'Danke' }] }] },
  { id: P('edda'), name: 'Dr. Edda Frost', bild: BILD('edda'), zeigName: true, tags: ['personal', 'forschung'],
    tag: [nachts, { von: '08:45', ort: `${H}.forschungslager`, platz: 'personal', was: 'betreuung', tut: 'beschriftet Eis' }, { von: '20:10', ort: 'park-forschungsstation-og2.observatorium', platz: 'sitz', tut: 'schaut nach dem Himmel' }, { von: '22:45', weg: true }], rede: eddaRede, nah: eddaNah },
  { id: P('nils'), name: 'Nils', bild: BILD('nils'), zeigName: true, tags: ['personal', 'forschung', 'funk'],
    tag: [nachts, { von: '08:55', ort: `${H}.forschungslager`, platz: 'personal', was: 'betreuung', tut: 'hält Funkwache' }, { von: '20:15', weg: true }], rede: nilsRede, nah: [{ r: 3.5, einmal: 'tag', sagt: 'Psst. Ich höre gerade Rauschen.' }] },
  // ---------- Gäste ----------
  { id: P('frierer-1'), name: 'Herr in Badehose', bild: BILD('frierer-1'), tags: ['gast', P('frierer')],
    tag: [nachts, { von: '10:20', ort: 'park.weg-eisspalte', at: [404, 198], tut: 'schwitzt noch' }, { von: '10:50', ort: 'park.dorfplatz', at: [403, 229], tut: 'zittert' }, { von: '13:30', ort: 'park-arktisstation.kleidung', at: [3, 8], tut: 'probiert Pullover' }, { von: '14:10', ort: 'park-arktisches-cafe.lounge', platz: 'sitz', tut: 'taut auf' }, { von: '16:30', weg: true }],
    nah: [{ wenn: { tut: 'zittert' }, r: 4, einmal: 'tag', sagt: 'Im Dschungel w-waren es v-vierundzwanzig Grad!' }],
    rede: [
      { wenn: { merk: { schoko: true } }, sagt: 'Ihre Schokolade hat uns gerettet. Meine Frau hat meine gleich mitgetrunken. Ich habe nichts gesagt. Aber ich hätte wieder gekonnt.' },
      { wenn: { merk: { umhang: true } }, sagt: 'Ihre Umhänge haben uns gerettet. Meine Frau will ihren behalten. Ich sage ihr nicht, dass er geliehen ist.' },
      { wenn: { tut: 'zittert' }, sagt: 'Wir k-kommen aus der Pyramide. Da war es warm. Da sind wir einfach g-geradeaus gegangen. Und das F-Feuer hier geht erst um sechs an.', wahl: [
        { text: 'Zwei heiße Schokoladen für die beiden (auf unseren Deckel)', wirkung: [{ wirkung: { merke: { schoko: true }, laune: 6, zaehle: P('geholfen'), ...fund('frierer'), effekt: { art: 'steigt', was: 'herz' } } }, { wirkung: strich('Schokolade für die Frierenden', 4.5, 2) },
          { wirkung: { besuch: { figur: P('bruna'), ruft: 'Zweimal heiß, kommt!', rede: [{ sagt: 'Bruna drückt den beiden je eine Tasse in die Hand. „Beide Hände dran. Der Strich steht auf Ihrem Deckel.“ Sie halten die Tassen wie Pokale.', wahl: [{ text: 'Danke, Bruna' }] }] } } }] },
        { text: 'Zwei Umhänge der Eisbar hergeben', wenn: { hat: { [UMHANG]: 2 } }, zeige: 'immer', sperre: 'Dafür braucht ihr zwei Umhänge. Runa verleiht sie am Einlass der Eisbar.', kostet: { [UMHANG]: 2 }, wirkung: { merke: { umhang: true }, laune: 8, zaehle: P('geholfen'), ...fund('frierer') }, sagt: 'Badehose, Umhang, Fellrand. So hat noch nie ein König ausgesehen.' },
        { text: 'Die Arktisstation verkauft Pullover', sagt: 'P-Pullover. Dass ich da nicht selbst drauf g-gekommen bin.' }] },
      { sagt: 'Man lernt ja nie aus. Morgen nehmen wir eine Hose mit.' }] },
  { id: P('frierer-2'), name: 'Dame im Strandkleid', bild: BILD('frierer-2'), tags: ['gast'], tag: [nachts, { von: '10:20', mit: P('frierer-1') }, { von: '16:30', weg: true }],
    rede: [{ sagt: ['Er hat gesagt, das ist alles ein Park. Ist es auch. Nur nicht überall im selben Monat.', 'Ich hab eine Strickjacke dabei. Im Schließfach. Am anderen Ende.'] }] },
  { id: P('spurenkind'), name: 'Juni', bild: BILD('spurenkind'), zeigName: true, tags: ['gast', 'kind'],
    tag: [nachts, { von: '10:10', ort: 'park.weg-gletscherspalte', platz: 'treff', tut: 'sucht Spuren im Schnee' }, { von: '11:00', ort: `${H}.station-spuren`, platz: 'mitmachen', was: 'spur-rentier', tut: 'misst eine Spur nach' }, { von: '13:00', ort: 'park-polarimbiss.gastraum', platz: 'sitz', tut: 'isst Suppe' }, { von: '14:00', ort: `${H}.station-spuren`, platz: 'mitmachen', was: 'spur-hase', tut: 'misst eine Spur nach' }, { von: '17:30', ort: `${H}.eiswand`, platz: 'sitz', tut: 'schaut den Kletterern zu' }, { von: '19:40', weg: true }],
    nah: [{ wenn: { tut: 'misst eine Spur nach' }, r: 3, einmal: 'tag', sagt: 'Nicht drauftreten! Das ist ein Beweis!' }],
    rede: [
      { wenn: { flag: P('fuenfte-spur') }, sagt: 'Ich hab dir doch gesagt, da ist noch eine! Vier Zehen, frisch, und auf der Tafel steht sie als Polarfuchs. Aber der auf der Tafel ist aus Plüsch. Plüsch läuft nicht. Der hier kommt, wenn alle weg sind.' },
      { sagt: 'Ich bin sieben und Spurenleserin. Der Hase hat vorne klein und hinten groß. Erwachsene raten immer Hund.', wahl: [{ text: 'Und welche ist die schwerste?', sagt: 'Der Bär. Weil alle hingucken und keiner zählt. Fünf Zehen! Der Fuchs hat vier.' }, { text: 'Viel Erfolg noch' }] }] },
  { id: P('fotografin'), name: 'Frau mit Kamera', bild: BILD('fotografin'), tags: ['gast'],
    tag: [nachts, { von: '09:40', ort: 'park.weg-gletscherspalte', platz: 'treff', tut: 'wartet auf das Licht' }, { von: '10:40', ort: H, platz: 'aussicht', tut: 'fotografiert die Decke' }, { von: '15:30', ort: 'park-arktisches-cafe.lounge', platz: 'sitz', tut: 'sortiert Bilder' }, { von: '17:40', ort: 'park.dorfplatz', platz: 'sitz', haltung: 'steht', tut: 'fotografiert das Feuer' }, { von: '19:30', weg: true }],
    rede: [{ sagt: ['Für Polarlicht braucht man Geduld. In Norwegen elf Nächte. Hier kommt es alle zwanzig Minuten in einer anderen Farbe.', 'Nicht knipsen. Warten. Grün, Blau, Violett, das wandert. Wenn man eins hat, kommt das nächste.'], wahl: [{ text: 'Wo steht man am besten?', sagt: 'In der Halle vorn an den beiden Schildern. Im Dorf beim Feuer, ab sechs. Und nachts, wenn sie das Licht herunterdrehen. Da ist es am ehrlichsten.' }, { text: 'Danke' }] }] },
  // ---------- Und einer, den keiner angestellt hat: Er kommt, wenn die Halle leer ist ----------
  { id: P('fuchs'), name: 'Polarfuchs', bild: BILD('fuchs'), tags: ['tier'],
    tag: [{ von: '05:30', runde: [`${H}.station-spuren`, H, `${H}.lichtung`], takt: 9, tut: 'schnuppert' }, { von: '08:00', weg: true }, { von: '20:40', runde: [`${H}.station-spuren`, H, `${H}.forschungslager`, `${H}.lichtung`], takt: 9, tut: 'schnuppert' }],
    nah: [{ wenn: { nicht: { flag: P('fuchs-zahm') } }, r: 2.6, einmal: 'besuch', sagt: '…', flieht: 5, bleibt: 6 }],
    rede: [
      { wenn: { flag: P('fuchs-zahm') }, sagt: 'Er kennt euch. Er sitzt da, als gehöre ihm die Halle. Nach Feierabend stimmt das auch.' },
      { sagt: 'Ein Polarfuchs, und dieser ist nicht aus Plüsch. Er sieht euch an. Der Schwanz zuckt.', wahl: [
        { text: 'Ganz still hocken und warten', chance: { basis: 0.5, zustand: { [P('aufgewaermt')]: 0.25, [P('froestelt')]: -0.15, [P('durchgefroren')]: -0.3, betrunken: -0.3 } }, dauert: 5, gut: { sagt: 'Eine Minute. Zwei. Dann riecht er an euren Schuhen, niest und bleibt sitzen.', wirkung: [{ wirkung: { flag: P('fuchs-zahm'), laune: 12, tagebuch: 'Nachts in der Halle wohnt ein echter Polarfuchs. Auf keiner Liste.', ...fund('fuchs'), effekt: { art: 'steigt', was: 'herz' } } }, { wirkung: () => { zeig.fuchs = 'bleibt'; } }] },
          schlecht: { sagt: 'Einem knackt das Knie. Der Fuchs ist weg, bevor es fertig geknackt hat. Er kommt wieder.', wirkung: () => { zeig.fuchs = 'weg'; } } }, // was er dann tut, führt js/park/bild/polar.js aus
        { text: 'In Ruhe lassen', sagt: 'Er nickt fast.' }] }] },
];
