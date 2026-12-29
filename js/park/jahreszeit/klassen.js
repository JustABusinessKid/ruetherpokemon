// Park-Welt, Paket „jahreszeit“: Schulprogramme im Frühling (Buch J): Industriegeschichte, Meeresbiologie, Ökologie. Eine Klasse je Fach, eine Frage je Tag;
// at: wo der Lehrer steht, kinder: wo die Kinder stehen, dicht bei ihm (mit: und zusammen: verstreuen sie über alle Plätze des Orts). Die Antworten sind Zahlen des Parks (docs/park, Kapitel Technik) und stehen dort, wo man sie sehen kann.
import { wirke } from '../../ibiza/kern.js';
import { J, dabei, ereignis } from './jahr.js';

const FACH = [
  { id: 'industrie', fach: 'Industriegeschichte', wer: 'Herr Kessler', look: { hemd: '#8A5D36', hose: '#4A4038', haar: '#8E8E92', brille: true, hand: 'buch' }, ort: 'park.kesselplatz', at: [253, 298], kinder: [[249, 298], [250, 297], [250, 299], [251, 298], [252, 297], [252, 299]], kind: 'a',
    frage: '„Wie groß ist das Schwungrad da unten?“, fragt ein Mädchen. Die ganze Klasse sieht euch an. Es ist sehr still.', wahl: ['Zwölf Meter', 'So groß wie ein Bus', 'Siebzig Prozent'], gut: 0, richtig: 'Zwölf Meter, stimmt. Kolben und Pleuel sind echt gekoppelt. Fünf Kinder sagen „boah“, eins sagt „mein Papa hat ein größeres“.', falsch: 'Herr Kessler hustet. Zwölf Meter sind es. Er schreibt etwas in sein Buch. Ihr bekommt trotzdem ein Pausenbrot.' },
  { id: 'meer', fach: 'Meeresbiologie', wer: 'Frau Dr. Harms', look: { hemd: '#3F6FB5', hose: '#28282F', haar: '#D8C08A', hand: 'eimer' }, ort: 'park.eiskiosk', at: [185, 225], kinder: [[182, 224], [183, 223], [184, 222], [185, 223], [186, 222], [187, 223]], kind: 'b',
    frage: '„Ist das hier das Meer?“, fragt ein Junge und zeigt mit dem Eis auf das Hafenbecken. Frau Dr. Harms sieht zu euch. Sie möchte, dass es jemand anders sagt.', wahl: ['Ja, die Nordsee', 'Nein, ein Kreislauf mit Filter und Zisterne', 'Fast. Es fehlen die Wale'], gut: 1, richtig: '„Ein Kreislauf! Mit Pumpen!“ Er ist überhaupt nicht enttäuscht. Er will jetzt Pumpen sehen. Meeresbiologie verliert ein Kind, die Technik gewinnt eins.', falsch: 'Frau Dr. Harms erklärt leise den Kreislauf: Filter, Pumpen, Regenwasser aus der Zisterne. Der Junge schaut euch an, wie man jemanden anschaut.' },
  { id: 'oeko', fach: 'Ökologie', wer: 'Herr Moos', look: { hemd: '#5E6B3A', hose: '#8A5D36', haar: '#6B4326', hut: 'stroh', hand: 'blumen' }, ort: 'park.forschungsstation', at: [347, 254], kinder: [[343, 253], [345, 252], [344, 254], [343, 255], [345, 255], [344, 256]], kind: 'c',
    frage: '„Womit heizt ihr eigentlich die Hotels?“, fragt ein Kind mit Stock. Herr Moos nickt. Das ist eine Prüfungsfrage. Für euch.', wahl: ['Mit Vulkan', 'Mit Geld', 'Mit der Abwärme der Eishalle'], gut: 2, richtig: 'Die Kälteanlagen machen die Halle kalt und die Hotels warm. Das Kind sagt: „Also heizt das Eis.“ Herr Moos muss sich kurz setzen.', falsch: '„Mit der Abwärme der Kälteanlagen“, sagt Herr Moos. „Die Eishalle heizt die Hotels.“ Das Kind mit dem Stock hat das gewusst. Man sieht es.' },
];
const FRUEH = { ereignis: ereignis('fruehling') }, tag = (F, at) => [{ von: '05:30', weg: true }, { von: '10:15', ort: F.ort, at, tut: 'hat Unterricht', wenn: FRUEH }, { von: '10:15', weg: true }, { von: '15:30', weg: true }];
const antwort = (F, i) => ({ text: F.wahl[i], sagt: i === F.gut ? F.richtig : F.falsch, wirkung: k => { wirke([{ wirkung: { einmal: J(`k-${F.id}`), laune: i === F.gut ? 7 : 2, ...(i === F.gut ? { effekt: { art: 'jubelt', gruppe: true } } : { satt: 5 }) } }, { wirkung: i === F.gut ? dabei(`k-${F.id}`) : {} }], k); } });
export default {
  figuren: FACH.flatMap(F => [
    { id: J(`lehr-${F.id}`), name: `${F.wer}, ${F.fach}`, zeigName: true, look: F.look, tags: ['gast'], tag: tag(F, F.at),
      nah: [{ r: 5, sagt: 'Kinder, das sind die Besitzer. Fragt sie ruhig.', einmal: 'tag' }],
      rede: [{ wenn: { einmal: J(`k-${F.id}`) }, sagt: F.frage, wahl: F.wahl.map((_, i) => antwort(F, i)) }, { sagt: `${F.fach}, dritte Stunde, draußen. Man lernt mehr, wenn es dampft. Morgen kommt die Parallelklasse, die fragt dasselbe.`, wahl: [{ text: 'Viel Erfolg' }] }] },
    ...F.kinder.map((at, i) => ({ id: J(`kind-${F.id}-${i}`), name: 'Schulklasse', bild: `park/jahreszeit/kind-${F.kind}`, tags: ['gast', 'kind'], tag: tag(F, at),
      rede: [{ sagt: ['„Ist es wahr, dass euch das alles gehört?“ „Auch die Klos?“', '„Kann ich hier arbeiten, wenn ich groß bin?“ „Ich bin schon groß.“', '„Wir müssen ein Bild malen. Können Sie so stehen bleiben? Bis zwölf?“'], wahl: [{ text: 'Winken' }] }] }))]),
  // für „Man hört“: jede Klasse, die heute noch nichts gefragt und noch keine richtige Antwort bekommen hat
  gehoert: FACH.map(F => [`k-${F.id}`, '10:15', '15:30', F.ort, { industrie: 'Herr Kessler steht mit einer Schulklasse am großen Schwungrad. Sie haben eine Frage.', meer: 'Am Eiskiosk hat eine Klasse Meeresbiologie. Einer fragt, ob das hier das Meer ist.', oeko: 'Vor der Forschungsstation wartet Herr Moos mit einer Klasse und einer Prüfungsfrage.' }[F.id]]),
  eintraege: FACH.map(F => ({ id: J(`e-k-${F.id}`), name: F.fach, text: `Eine Frage von ${F.wer}s Klasse richtig beantwortet.`, hinweis: `Frühlingserwachen, zwischen halb elf und halb vier: ${{ industrie: 'am Kesselplatz', meer: 'am Eiskiosk im Hafen', oeko: 'an der Forschungsstation' }[F.id]}.` })),
  daten: FACH.map(F => dabei(`k-${F.id}`)),
};
