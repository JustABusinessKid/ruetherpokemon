// Finale (30.6.): „Das Sommerfest“. Alle Rüther, die Rubberts und Moshe (ungeladen) sind da, am Ende das Feuerwerk aus Silvester
// über der Schanze. Alle fünf Rüther spielen (units: 5). Sechs Stationen, eine je Stück des Schanzen-Ausbaus, müssen laufen, bevor
// den Gästen die Geduld ausgeht (Ofen-Uhr); jede Station bringt Zeit zurück. Danach alle zur Raketenkiste am Teich (Plattform) und
// „Feuerwerk zünden“ (der Abheben-Knopf der Engine). Wie viel Zeit die Gäste mitbringen, skaliert in missionen.js mit den Bauplänen
// (je Bauplan 10 Sekunden mehr).
// Die große Show über der Karte zündet danach das System von Agent B (api.fx.feuerwerk), siehe Übergabe.
import { garten, LAYOUT, STUEMPFE, BASIS, GLOCKE, BAEUME, art } from './garten.js';

export const GEDULD = { ms: 90_000, add: 20_000, did: 'Läuft!', labels: ['Gäste: gut gelaunt', 'Gäste: hungrig', 'Gäste: schauen auf die Uhr', 'Gäste: gehen!'] };
const STATION = { goal: true, oven: true, n: 1, quiet: true };
const MOSHE = { talks: 6000, cost: 499 };

export default {
  ...BASIS, id: 'm06-finale', name: 'Das Sommerfest', theme: 'm06-abend', timeMs: null, units: 5, oven: GEDULD,
  padArt: art('pad-feuerwerk'), exitLabel: 'Feuerwerk zünden',
  objective: { type: 'do', label: 'Alle sechs Stationen zum Laufen bringen', art: 'q-rakete' },
  intro: 'Der Dreißigste. Die Gäste sind da, die Rubberts sitzen seit dem Mittag auf dem besten Platz, und Moshe Hillel ist auch gekommen: Eingeladen hat ihn keiner, aber er hat ein Angebot dabei. Nur läuft noch nichts. Der Pavillon liegt im Gras, der Grill ist kalt, das Becken platt, der Bierwagen trocken, die Lichterkette aus und das DJ-Pult stumm. Alle fünf Rüther packen an. Und wenn alles läuft, geht das Feuerwerk vom letzten Silvester in den Himmel.',
  hint: 'Bringt alle sechs Stationen zum Laufen: Pavillon aufstellen, Grill anzünden (die Kohle liegt im Auto in der Einfahrt), Becken aufpumpen, Bierwagen anzapfen (das Fass steht im Schuppen), Lichterkette einstecken, DJ-Pult starten (die Scheibe steckt in einem Karton im Haus). Oben läuft die Geduld der Gäste ab, jede Station bringt Zeit zurück. Vater Rubbert steht am Grill und geht da nicht weg, außer die Essensglocke läutet. Wer Moshe in die Arme läuft, kauft etwas. Zum Schluss alle zur Raketenkiste am Teich: Feuerwerk zünden.',
  texts: {
    success: 'Die erste Rakete steigt, dann alle auf einmal: das ganze Feuerwerk vom letzten Silvester, sechs Monate zu spät und genau richtig. Hildegard zählt die Familie durch, Christian den Kurs, Micha die Controller. Mutter Rubbert reserviert schon den Platz fürs nächste Jahr. Viktor sitzt im Planschbecken. Heute darf er.',
    fail: 'Das Sommerfest fällt aus.',
    burnt: 'Die Gäste sind gegangen. Die Rubberts haben die Reste eingepackt, auch die, die keine Reste waren. Moshe hat als Einziger etwas verkauft.',
    abort: 'Abgebrochen. Das Fest findet ohne euch statt, sagt Mutter Rubbert.',
    cost: 'Bei Moshe gekauft',   // Zeile im Ergebnis, sonst „Upgrade gekauft“ (Rabino Empire)
  },
  lines: {
    moshe: { sus: ['Moment. Haben Sie schon bestellt?'], talk: ['Eingeladen bin ich nicht. Ein Angebot habe ich trotzdem.', 'Der Investment-Code, Sommer-Edition. Nur heute, nur hier.', 'Schreib GRILL in die Kommentare.', 'Zwölf Gäste bestellen gerade. Du jetzt auch.'], calm: ['Der ruft zurück. Die rufen alle zurück.'], coffee: ['Hallo Freunde, ich bin hier auf einem exklusiven Event …', 'Drei Grill-Tricks, die Banken dir verschweigen …'], buzz: ['Video ist online! Weiter geht’s!'] },
    'vater-rubbert': { talk: ['Ich grill dir was. Ob du willst oder nicht.', 'Der Grill gehört heute mir. Das ist so abgesprochen. Mit mir.', 'Nachschlag! Bei uns geht keiner hungrig.'], sus: ['Na, wer schleicht da um meinen Grill?'] },
    'mutter-rubbert': { talk: ['Hier ist reserviert. Für uns. Seit heute Mittag.', 'Ihr esst ja gar nichts! Ich hol euch was.', 'Schönes Fest. Nächstes Jahr bringen wir den Fisch wieder mit.'] },
    stefan: { talk: ['Ein Sommerfest ist gelebte Umverteilung. Wo ist das Bier?', 'Weißt du noch, Mosel? Da hatten wir kein DJ-Pult. Ging auch.', 'Erst Kieser, dann Grillen. In der Reihenfolge.'] },
    tante: { talk: ['Bist du groß geworden! Komm mal her!', 'Schön habt ihr es hier. Wer hat den Fisch mitgebracht?', 'Ist das da hinten der aus dem Internet? Der mit dem Buch?'] },
  },
  things: { kohle: { art: art('q-kohle'), label: 'Grillkohle' }, fass: { art: art('q-fass'), label: 'Bierfass', slow: 0.7 }, scheibe: { art: 'fx-disc', label: 'Scheibe' } },
  legend: {
    // die sechs Stationen (eine je Stück des Schanzen-Ausbaus)
    v: { ...STATION, art: art('q-bein'), name: 'Pavillon', ms: 6000, done: 'Der Pavillon steht!', say: 'Steht. Diesmal mit Heringen statt Löffeln.' },
    g: { ...STATION, art: art('q-grill'), name: 'Grill', ms: 4000, needs: 'kohle', done: 'Der Grill brennt!', say: 'Selbst gemachte Kohle. Brennt wie plus 70 Prozent.' },
    p: { ...STATION, art: art('q-pool'), name: 'Planschbecken', ms: 6000, quiet: false, done: 'Das Becken ist voll!', say: 'Prall. Viktor darf erst nach dem Feuerwerk.' },
    b: { ...STATION, art: art('q-bierwagen'), name: 'Bierwagen', ms: 4000, needs: 'fass', done: 'O’zapft is!', say: 'Läuft. Ramona hat schon nachgezählt, was übrig bleibt.' },
    l: { ...STATION, art: art('q-kette'), name: 'Lichterkette', ms: 3000, done: 'Die Lichterkette leuchtet!', say: 'Stecker rein. Zwanzig Birnen, neunzehn gehen.' },
    d: { ...STATION, art: art('q-djpult'), name: 'DJ-Pult', ms: 4000, needs: 'scheibe', done: 'Musik!', say: 'Die PS3 dreht die Scheibe. Der Lüfter macht den Bass.' },
    // Zutaten
    k: { art: 'q-auto', name: 'Kofferraum mit Grillkohle', ms: 2000, quiet: true, gives: 'kohle', say: 'Ein Sack reicht. Der Rest ist für Weihnachten.' },
    f: { art: art('q-fass'), name: 'Bierfässer im Schuppen', ms: 2500, quiet: true, gives: 'fass', say: 'Fünfzig Liter. Für den Anfang.' },
    s: { art: 'q-kiste', name: 'Karton mit Scheiben', kind: 'search', hits: 1, traps: 1, ms: 2500, quiet: true, gives: 'scheibe', done: 'Die Party-Scheibe!', empty: 'Nur Spiele ohne Hülle.', trap: 'Ein Turm Raubkopien kippt um!', trapMs: 3000, say: 'Selbst gebrannt. Beschriftet mit „Sommer 2009“.' },
    e: { ...GLOCKE, clears: true, clearSay: 'Essen? Ich hol schnell die Kühlbox aus dem Auto!', say: 'Essen! Wer am Grill steht, rennt zuerst.' },
    // Fundstücke (zählen nicht zum Ziel)
    x: { art: 'q-zettel', name: 'Gästebuch', ms: 2000, quiet: true, done: 'Gelesen.', say: '„War schön. Der Fisch war von uns. Familie Rubbert.“' },
    y: { art: 'q-sack', name: 'Moshes Geldsack', ms: 2000, quiet: true, done: 'Reingeschaut.', say: 'Leer. Noch. Er ist ja gerade erst gekommen.' },
  },
  layouts: [{
    id: 'garten', name: 'Garten der Schanze, das Fest', gate: [3, 24], ...LAYOUT, stumpf: STUEMPFE,
    map: garten()
      .put('T', ...BAEUME)
      .room(19, 24, 21, 26, 'P')                                     // die Raketenkiste am Teich: Start und Abschussplatz
      .put('v', [21, 14]).put('g', [27, 12]).put('p', [16, 19]).put('b', [9, 11]).put('l', [12, 8]).put('d', [26, 21])
      .put('k', [3, 9]).put('f', [41, 3]).put('s', [27, 2], [28, 2], [29, 2])
      .put('e', [22, 10]).put('x', [18, 7]).put('y', [4, 18])
      .h('~', 16, 19, 23).put('~', [19, 14], [23, 14], [13, 13], [14, 13], [10, 15], [24, 18], [25, 18], [28, 23], [29, 16], [33, 14], [36, 18], [38, 23], [34, 9], [8, 23], [20, 3], [24, 4], [38, 5], [3, 14], [23, 22], [15, 22])
      .put('T', [12, 19], [29, 26], [9, 5], [41, 12], [3, 12], [24, 27], [33, 21])
      .rows(),
    variants: [{
      id: 'abend', name: 'Der Abend beginnt', desc: 'Vater Rubbert hat den Grill besetzt, Mutter Rubbert die Liegen am Pavillon. Stefan sucht mit seinem Kaffee das Bier, eine Tante sucht jemanden zum Reden, und Moshe Hillel geht von Gast zu Gast.',
      enemies: [
        { type: 'vater-rubbert', at: [26, 13], dir: 315, blocker: true, look: [315, 180, 90] },
        { type: 'mutter-rubbert', at: [22, 17], dir: 90, patrol: [[22, 17, 5000, 90], [25, 15, 5000, 0]] },
        { type: 'stefan', at: [10, 13], dir: 0, patrol: [[10, 13, 4000, 270], [9, 19, 3000], [24, 22, 3000], [15, 12, 3000]] },
        { type: 'moshe', at: [30, 18], dir: 180, ...MOSHE, patrol: [[30, 18, 3000, 180], [25, 23, 3000], [17, 21, 3000], [24, 11, 3000]] },
        { type: 'tante', at: [14, 9], dir: 90, look: [90, 0, 180] },
        { type: 'm06-nachbar', at: [34, 16], dir: 180, look: [180, 90] },
      ],
    }, {
      id: 'voll', name: 'Volles Haus', desc: 'Es sind mehr Gäste gekommen als eingeladen. Zwei Tanten stehen im Weg, der Nachbar beschwert sich schon an der Terrasse, Stefan hat den Bierwagen gefunden und Moshe hat seinen Stand am Gartentor aufgebaut.',
      enemies: [
        { type: 'vater-rubbert', at: [26, 13], dir: 315, blocker: true, look: [315, 180, 90] },
        { type: 'mutter-rubbert', at: [20, 18], dir: 270, patrol: [[20, 18, 5000, 270], [25, 16, 5000, 0]] },
        { type: 'stefan', at: [10, 13], dir: 270, patrol: [[10, 13, 6000, 270], [14, 15, 3000, 0]] },
        { type: 'moshe', at: [8, 15], dir: 0, ...MOSHE, patrol: [[8, 15, 4000, 0], [16, 14, 3000], [22, 20, 3000], [16, 23, 3000]] },
        { type: 'tante', at: [24, 9], dir: 90, look: [90, 180] },
        { type: 'tante', at: [29, 22], dir: 180, patrol: [[29, 22, 3000, 180], [23, 24, 3000, 0]] },
        { type: 'm06-nachbar', at: [16, 9], dir: 90, look: [90, 0] },
        { type: 'dackel', at: [35, 20], dir: 0, patrol: [[35, 20, 1500], [40, 25, 1500], [39, 14, 1500]] },
      ],
    }],
  }],
};
