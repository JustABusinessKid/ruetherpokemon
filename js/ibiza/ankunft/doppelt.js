// Ein Rüther aus der Gruppe trifft auf sich selbst (die Figur, die im Resort wohnt): beide sagen etwas, beim ersten Mal, danach jeden Tag etwas anderes,
// in der Schlange vor dem La Sal noch etwas Eigenes. Im Gespräch kann man die zwei kurz allein lassen, einmal am Tag, mit Folge.
const P = {
  hildegard: { erst: ['Moment. Das bin ja ich.', 'Nein. Ich bin ich. Stell dich gerade hin.'],
    schlange: ['Hinten anstellen. Auch wir.', 'Ich stehe doch schon vorn. Da.'],
    tag: [['Hast du gegessen?', 'Hast DU gegessen?'], ['Meine Liege steht links.', 'Links zieht es. Das weißt du.'], ['Die Bluse hatte ich auch mal.', 'Du hast sie an, Kind.'], ['Du siehst müde aus.', 'Ich sehe aus wie du.']],
    allein: 'Zehn Minuten später haben euch beide eingecremt, gefüttert und für zu dünn erklärt.', wirkung: { satt: 18, laune: 4, ruf: { familie: 2 }, zustand: { 'strand-eingecremt': 150 } }, buch: 'Hildegard hat Hildegard getroffen. Beide hatten recht.' },
  christian: { erst: ['Du bist plus 100 Prozent.', 'Plus 70. Mehr wäre unseriös.'],
    schlange: ['Ich halte den Platz als Investition.', 'Verkaufen. Jetzt.'],
    tag: [['Hältst du noch?', 'Ich halte immer. Du doch auch.'], ['Was kostet das hier?', 'In Sats? Fast nichts.'], ['Kurs gesehen?', 'Durch deine Augen.'], ['Noch ein Bier?', 'Zwei. Eins für mich, eins für mich.']],
    allein: 'Sie haben sich gegenseitig dasselbe verkauft. Beide mit 70 Prozent Gewinn. Etwas fällt für euch ab.', wirkung: { sats: 140, laune: 4 }, buch: 'Christian hat mit Christian gehandelt. Beide haben gewonnen.' },
  micha: { erst: ['Hast du Netz? Du siehst aus, als hättest du Netz.', 'Ich wollte dich gerade fragen.'],
    schlange: ['In der Schlange sind zwei Balken.', 'Geh mal einen Schritt vor. Drei.'],
    tag: [['Wie heißt dein Hotspot?', 'Wie deiner.'], ['Meine PS3 läuft zu Hause weiter.', 'Meine auch. Es ist dieselbe.'], ['Akku?', 'Elf Prozent.'], ['Passwort?', 'Du kennst es. Ich kenn es.']],
    allein: 'Zwei Handys, ein Hotspot. Jeder surft beim anderen. Es ist schneller als das Hotel.', wirkung: { laune: 5, zustand: { 'gastro-empfang': 60 } }, buch: 'Micha hat sich mit Micha verbunden. Fünf Balken.' },
  ramona: { erst: ['Die Tasche! Woher?', 'Von dir. Aus deinem Schrank.'],
    schlange: ['Man steht hier für Essen an?', 'Ich dachte, für Schuhe.'],
    tag: [['War der Laden schon auf?', 'Für mich ja.'], ['Steht mir das?', 'Mir ja.'], ['Zahlst du?', 'Mit deiner Karte.'], ['Das hatte ich zuerst an.', 'Ich hab den Kassenzettel.']],
    allein: 'Sie haben die Handtaschen getauscht. Jetzt hat jede eine neue. Der Urlaub ist gerettet.', wirkung: { laune: 9 }, buch: 'Ramona und Ramona haben getauscht. Der Umsatz blieb gleich.' },
  viktor: { erst: ['Hast du geduscht?', 'Nein. Du?'],
    schlange: ['Um uns ist viel Platz.', 'Merk ich auch gerade.'],
    tag: [['Da vorn ist Wasser.', 'Hab ich gesehen. Wir gehen außen rum.'], ['Noch M&Ms?', 'Von 2019. Wie deine.'], ['Angenehm hier.', 'Weil keiner näher kommt.'], ['Duschen soll ungesund sein.', 'Hab ich dir erzählt.']],
    allein: 'Sie nicken sich zu. Zwei Männer, null Duschen. Im Umkreis von acht Metern werden Liegen frei.', wirkung: { laune: 3, zustand: { 'gastro-abstand': 45 } }, buch: 'Viktor hat Viktor getroffen. Keiner hat geduscht, beide waren zufrieden.' },
};
const heute = (l, k) => l[((k.l.tag % l.length) + l.length) % l.length];
export const doppelt = Object.entries(P).map(([wer, d]) => ({ figur: `familie-${wer}`,
  nah: [
    { wenn: { team: wer }, r: 3.4, einmal: 'immer', sagt: d.erst[0], wirkung: { sprich: { wer, sagt: d.erst[1] }, laune: 4, effekt: { art: 'steigt', was: 'stern', gruppe: true }, tagebuch: `${wer[0].toUpperCase()}${wer.slice(1)} ist sich selbst begegnet. Beide waren überrascht.` } },
    { wenn: { team: wer, bei: 'la-sal-terrasse' }, r: 3.4, einmal: 'tag', sagt: d.schlange[0], wirkung: { sprich: { wer, sagt: d.schlange[1] }, laune: 2 } },
    { wenn: { team: wer }, r: 3.4, einmal: 'tag', sagt: k => heute(d.tag, k)[0], wirkung: { sprich: { wer, sagt: k => heute(d.tag, k)[1] }, laune: 2 } },
  ],
  wahl: [{ text: 'Die zwei kurz allein lassen', wenn: { team: wer, einmal: `ankunft-zwei-${wer}` }, sagt: d.allein, wirkung: { einmal: `ankunft-zwei-${wer}`, ...d.wirkung, tagebuch: d.buch }, dauert: 10 }],
}));
