// 5.7. „Wasserpistolen-Sale“ (38×24, Micha solo): 50 Wasserpistolen verkaufen (fünf Kunden, je ein Zehnerkarton aus dem Lager),
// bevor Ramona an der Kasse steht und alle mit Unlimited Credits kauft. Ramona ist die Wettläuferin: Wer sie sieht (Ladendetektiv,
// Kunden), hält sie drei Sekunden auf, die Durchsage lockt diese Leute zum Mikrofon. Der große Hebel sind die beiden Durchgänge:
// Micha kann sie schließen (closable), dann muss Ramona den langen Weg durchs Lager nehmen.
import { plan, A, BASIS } from './bau.js';

const KUNDE = { ms: 2500, quiet: true, needs: 'karton', goal: true, done: 'Zehn verkauft!' };
// Verkaufsraum (West, mit Kasse) und Eingangshalle (Ost) hängen über zwei Durchgänge zusammen, die sich schließen lassen (closable).
// Der dritte Weg ist immer offen, führt aber im Zickzack um vier Palettenreihen durch das ganze Lager: rund 40 Kacheln mehr.
const laden = () => plan(38, 24)
  .room(1, 1, 23, 22).room(25, 13, 36, 22).room(27, 1, 36, 11)
  .put('D', [24, 14], [24, 20]).room(24, 3, 26, 3).put('.', [36, 12])                  // zwei Türen; Lager-Zugänge ohne Tür
  .block(29, 3, 29, 11).block(31, 1, 31, 9).block(33, 3, 33, 11).block(35, 1, 35, 9)   // Palettenreihen im Lager
  .block(8, 4, 8, 9).block(13, 4, 13, 9).block(18, 4, 18, 9)                           // Regalreihen oben
  .block(8, 14, 8, 19).block(13, 14, 13, 19).block(18, 14, 18, 19)                     // Regalreihen unten
  .block(28, 16, 29, 17).block(33, 17, 34, 18)                                         // Paletten in der Eingangshalle
  .room(2, 2, 4, 4, 'P')
  .put('~', [10, 12], [11, 12], [15, 11], [21, 16], [22, 16], [28, 19], [29, 19], [31, 14], [5, 15], [5, 16], [16, 21], [26, 21], [35, 15], [21, 9]);

export const sale = {
  ...BASIS, id: 'm07-sale', name: 'Wasserpistolen-Sale', place: 'PC Sale, Hagen', theme: 'pcsale', solo: 'micha', closable: true,
  objective: { type: 'do', label: '50 Wasserpistolen verkaufen (5 Kunden, je 10)', art: A('q-wasserpistole') },
  intro: 'Ganz Hagen braucht Wasserpistolen, und Micha hat fünfzig Stück im Lager, zwischen Rohlingen und gebrauchten PS3. Fünf Kunden wollen je zehn. Ramona will alle: Sie steht schon am Eingang, sucht ihre Karte und schiebt dann drei Einkaufswagen auf einmal zur Kasse. Was sie mit Unlimited Credits kauft, verkauft sie am Splash für das Doppelte weiter.',
  hint: 'Kartons liegen vorn im Lager oben rechts, jeder Kunde bekommt einen. Ramona schiebt ihre Wagen von der Eingangshalle zur Kasse: Kommt sie an, bevor alles verkauft ist, kauft sie den Rest. Die beiden Durchgänge zwischen Eingangshalle und Verkaufsraum lassen sich antippen und schließen. Sind beide zu, muss sie im Zickzack um alle Palettenreihen durch das Lager, und das dauert fast eine Minute länger. Micha muss dann allerdings auch außen herum, also rechtzeitig wieder öffnen. Wer Ramona sieht, spricht sie an und hält sie kurz auf. Die Durchsage lockt alle in Hörweite zum Mikrofon: eins hängt am Eingang, eins an der Kasse.',
  texts: {
    success: 'Ausverkauft. Fünfzig Wasserpistolen, fünf Kunden, kein einziger Umtausch. Ramona erreicht die Kasse, schaut auf den leeren Aufsteller und kauft ersatzweise drei Paletten Druckerpatronen. Auch die verkauft sie weiter.',
    fail: 'Der Aufsteller ist noch halb voll, und Ramona hat ihre Karte gefunden.',
    race: 'Ramona steht an der Kasse: „Alle. Ich nehm alle. Unlimited Credits.“ Fünfzig Wasserpistolen für eine Person. Am Splash kosten sie dann das Doppelte.',
  },
  lines: {
    detektiv: { sus: ['Chef? Wohin mit dem Karton?'], talk: ['Chef, kurze Frage: Zählen Wasserpistolen als Waffen? Wegen der Vitrine.', 'Da vorn hat einer eine PS3 angefasst. Soll ich was sagen?', 'Ich hab die Kameras umgestellt. Jetzt sieht man nur noch mich.'], calm: ['Ich dreh noch eine Runde.'] },
    kunde: { sus: ['Entschuldigung, arbeiten Sie hier?'], talk: ['Haben Sie die auch in Blau? Der Junge will Blau.', 'Wie weit schießen die? Es geht um den Nachbarn.', 'Ich stand zuerst. Die Dame mit den drei Wagen soll sich hinten anstellen.'], calm: ['Ich warte dann hier.'] },
  },
  things: { karton: { art: A('q-karton'), label: 'Karton mit 10 Wasserpistolen', slow: 0.9 } },
  legend: {
    l: { art: A('q-karton'), name: 'Kartons im Lager', ms: 1500, quiet: true, gives: 'karton', say: 'Zehn Stück pro Karton. Original, kein Nachbau. Diesmal.' },
    a: { ...KUNDE, art: 'q-kids', name: 'Kindergeburtstag', say: 'Zehn Stück für zehn Kinder. Die Mutter nimmt die Quittung fürs Finanzamt.' },
    b: { ...KUNDE, art: 'q-tante', name: 'Kegelschwestern', say: 'Zehn Stück für den Kegelausflug. Die Damen zielen besser als ich.' },
    c: { ...KUNDE, art: 'q-camper', name: 'Vorstand vom Kleingarten', say: 'Zehn Stück gegen die Schnecken. Sagt er.' },
    d: { ...KUNDE, art: 'q-kollege', name: 'Betriebsausflug', say: 'Zehn Stück auf Firmenrechnung. Als Büromaterial.' },
    e: { ...KUNDE, art: 'q-kunde', name: 'Vater mit Einkaufszettel', say: 'Zehn Stück. Auf dem Zettel steht eine, aber er kennt seine Kinder.' },
    w: { art: A('q-wasserpistole'), name: 'Aufsteller an der Kasse', n: 0 },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    m: { art: 'q-mikro', name: 'Durchsage', ms: 1200, quiet: true, n: 99, cd: 18_000, fuse: { ms: 2500, r: 13, text: 'SONDERANGEBOT! NUR JETZT!' }, done: 'Gleich knackt der Lautsprecher.', say: 'Achtung, Achtung: Rohlinge zum halben Preis. Solange keiner fragt, wofür.' },
    p: { art: 'q-ps3', name: 'PS3 in der Vitrine', ms: 2000, quiet: true, done: 'Abgestaubt.', say: 'Die ist nicht zu verkaufen. Da ist mein Wallet drauf. Irgendwo.' },
    r: { art: 'q-brenner', name: 'Brenner am Vorführ-PC', ms: 2000, quiet: true, done: 'Läuft noch.', say: 'Brennt seit 2006 durch. Nur Sicherheitskopien, klar.' },
  },
  layouts: [{
    id: 'laden', name: 'Verkaufsraum und Lager', gate: [34, 21],
    map: laden()
      .put('l', [27, 7], [27, 11]).put('w', [6, 2])
      .put('a', [10, 6]).put('b', [15, 17]).put('c', [21, 6]).put('d', [3, 19]).put('e', [32, 21])
      .put('m', [30, 22], [2, 7]).put('p', [11, 1]).put('r', [20, 22])
      .rows(),
    variants: [{
      id: 'vormittag', name: 'Samstagvormittag', desc: 'Der Laden ist halb voll. Zwei Kunden stehen im Verkaufsraum und warten auf Beratung, einer in der Eingangshalle, der Ladendetektiv dreht seine Runde und stellt Fragen. Ramona kommt durch den Haupteingang unten rechts.',
      enemies: [
        { type: 'm07-ramona', at: [34, 21], dir: 180, to: [6, 3], start: 70_000 },
        { type: 'detektiv', at: [16, 2], dir: 90, patrol: [[16, 2, 2500], [16, 12, 2500], [22, 13, 2500], [22, 21, 2500], [16, 12, 1500]] },
        { type: 'kunde', at: [20, 13], dir: 0, look: [0, 90] },
        { type: 'kunde', at: [11, 11], dir: 90, look: [90, 180] },
        { type: 'kunde', at: [27, 14], dir: 90, look: [90, 0] },
      ],
    }, {
      id: 'schlussverkauf', name: 'Kurz vor Ladenschluss', desc: 'Es ist voll, und alle haben es eilig. Ein Ladendetektiv läuft den Verkaufsraum ab, einer die Eingangshalle, an der Kasse steht eine Schlange. Ramona kommt später, dafür durch den Seiteneingang oben rechts: Von dort ist es kürzer zum oberen Durchgang.',
      patch: [[3, 19, '.'], [35, 21, 'd']],
      enemies: [
        { type: 'm07-ramona', at: [36, 14], dir: 180, to: [6, 3], start: 65_000 },
        { type: 'detektiv', at: [16, 2], dir: 90, patrol: [[16, 2, 2000], [16, 21, 2000]] },
        { type: 'detektiv', at: [26, 21], dir: 270, patrol: [[26, 21, 2000], [26, 14, 2000], [34, 15, 2000], [26, 14, 0]] },
        { type: 'kunde', at: [6, 6], dir: 90, look: [90, 0] },
        { type: 'kunde', at: [5, 9], dir: 90, look: [90, 180] },
        { type: 'kunde', at: [11, 11], dir: 90, look: [90, 0] },
        { type: 'kunde', at: [20, 13], dir: 0, look: [0, 270] },
      ],
    }],
  }],
};
