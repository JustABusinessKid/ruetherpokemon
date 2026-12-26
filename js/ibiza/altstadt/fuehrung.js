// Ibiza-Welt, Paket „altstadt“: die Stadtführung. Neus läuft mit gelbem Schirm und Reisegruppe zweimal täglich fünf Stationen ab (Ereignis altstadt-fuehrung mit
// den Augenblicken altstadt-f-1 … -5). Man kann zuhören (Wissen, das später Türen öffnet), sich in der Gruppe absetzen (der Wachmann schaut auf den Schirm) oder
// sie mit falschen Fakten ärgern (die Gruppe glaubt es, der Wärter im Museum badet es aus).
import { wirke } from '../kern.js';
import { A, ST, DV, WEITER, wissen } from './hilfe.js';

const NEUS = A('fuehrerin'), GRUPPE = A('gruppe'), TOUR = A('fuehrung'), DABEI = A('in-der-gruppe');
// Station: Ort, Platz, was sie dort tut, was sie erzählt, Wissen (Merker altstadt-wissen-<w>), Tagebuch
// Die fünfte Station steht auf dem Baluard de Sant Bernat, gleich unter der Burg: Am Treffpunkt der Burg sitzt schon der Wachmann
const STATIONEN = [
  ['portal-taules', 'treff', 'erklärt das Tor und wartet auf Fragen', 'Neus hebt den Schirm. „Das Portal de ses Taules. 1585, Philipp II., das Wappen oben. Die beiden Römer ohne Kopf sind echt. Die Köpfe hat nie jemand gefunden. Bitte nicht suchen.“', 'tor', 'Führung, Station eins: Das Portal de ses Taules ist von 1585. Die Römer am Tor haben seit jeher keinen Kopf.'],
  ['placa-vila', 'treff', 'erklärt die Plaça de Vila und wartet auf Fragen', '„Die Plaça de Vila. Früher Markt, heute Speisekarten. Der Brunnen dort ist der einzige Ort hier oben, an dem etwas nichts kostet. Trinken Sie. Ich warte.“', 'vila', 'Führung, Station zwei: Auf der Plaça de Vila ist der Brunnen das Einzige, was nichts kostet.'],
  ['bastion-santa-llucia', 'treff', 'erklärt die Kanonen und wartet auf Fragen', '„Baluard de Santa Llúcia. Sieben Bollwerke hat die Mauer, gebaut nach Plänen des Italieners Calvi, 1555 bis 1585. Die Kanonen haben nie im Ernst geschossen. Montags werden sie geputzt.“', 'mauer', 'Führung, Station drei: sieben Bollwerke, Baumeister Calvi, 1555 bis 1585. Montags werden die Kanonen geputzt.'],
  ['kathedralplatz', 'treff', 'erklärt die Kathedrale und wartet auf Fragen', '„Die Kathedrale. Geweiht Santa Maria de les Neus, Maria vom Schnee. Ja, auf Ibiza. Ja, ich heiße auch so. Nein, ich habe hier noch nie Schnee gesehen.“', 'kathedrale', 'Führung, Station vier: Die Kathedrale ist Santa Maria de les Neus geweiht, Maria vom Schnee.'],
  ['bastion-sant-bernat', 'treff', 'erklärt die Baustelle und wartet auf Fragen', '„Die Burg. Seit 2009 Baustelle, es soll ein Hotel werden. Der Herr auf dem Klappstuhl ist kein Exponat. Er ist seit vierzehn Jahren hier. Winken Sie.“', 'burg', 'Führung, Station fünf: Die Burg ist seit 2009 Baustelle. Der Wachmann winkt zurück.'],
];
const F = i => A(`f-${i + 1}`), AB = [0, 20, 40, 80, 105, 125]; // Minuten ab Beginn: Zum Baluard de Santa Llúcia ist es weit, dort bleibt sie am längsten
const QUATSCH = [
  ['Hildegard: „Das Tor hat mein Mann gebaut“', 'hildegard', 'Hildegard sagt es so freundlich, dass drei Leute nicken. Einer fragt, ob er noch lebt.'],
  ['Viktor: „Rechtlich gehört die Mauer der Stadt Hagen“', 'viktor', 'Viktor nennt einen Paragrafen. Es gibt ihn. Er handelt von Hundesteuer. Die Gruppe schreibt mit.'],
  ['Christian: „Die Mauer war ein Renditeobjekt, plus 70 Prozent“', 'christian', 'Christian zeigt auf die Schießscharten: „Mieteinheiten.“ Ein Herr aus Bielefeld fotografiert sie neu.'],
  ['Micha: „Die Kanonen liefen mit Dampf und einem frühen Betriebssystem“', 'micha', 'Micha erklärt die Kanone als Hardware. Die Gruppe versteht kein Wort und glaubt jedes.'],
  ['Ramona: „Es sind 2.347 Steine. Ich habe nachgezählt“', 'ramona', 'Niemand widerspricht einer Frau mit einem Notizbuch.'],
  ['„Die Kanonen waren aus Marzipan“', null, 'Ihr sagt es mit ernstem Gesicht. Eine Dame leckt verstohlen an Kanone drei.'],
];
const station = ([ort, platz, tut, text, w, buch], i) => ({ wenn: { tut }, sagt: text, wahl: [
  { text: 'Zuhören', wenn: { einmal: A(`gehoert-${i + 1}`) }, dauert: 10, sagt: 'Ihr bleibt stehen, bis sie den Schirm senkt. Man lernt etwas. Das war nicht geplant.', wirkung: k => {
    wirke({ einmal: A(`gehoert-${i + 1}`), flag: A(`wissen-${w}`), zustand: { [DABEI]: 30 }, laune: 3, merke: { gehoert: '+1' }, tagebuch: buch }, k);
    if (i === 4) {
      const alle = STATIONEN.every((_, j) => k.s.einmal[A(`gehoert-${j + 1}`)] === k.l.tag);
      wirke(alle ? { sammle: { [DV]: A('d-fuehrung') }, laune: 8, tagebuch: 'Die ganze Stadtführung mitgemacht, vom Tor bis zur Burg. Neus hat für uns geklatscht.', sagt: 'Neus senkt den Schirm. „Und Sie waren von Anfang an dabei. Das schaffen sonst nur Leute, die ihre Gruppe verloren haben.“ Sie klatscht. Die Gruppe klatscht mit.' } : { sagt: 'Neus sieht euch an. „Sie sind unterwegs dazugekommen. Ganz zu Ende gehört hat nur, wer am Tor angefangen hat. Um fünf wieder, oder morgen um halb elf.“' }, k);
    }
  } },
  { text: 'In der Gruppe untertauchen', sagt: 'Ihr stellt euch zwischen zwei Sonnenhüte. Von außen seid ihr jetzt ein Teil von etwas mit gelbem Schirm.', wirkung: { zustand: { [DABEI]: 30 } } },
  ...QUATSCH.map(([t, wer, sagt], j) => ({ text: wer ? t : `Einwerfen: ${t}`, wenn: [...(wer ? [{ team: wer }] : []), { einmal: A(`quatsch-${i + 1}`) }], chance: { basis: 0.6, kunst: 'bluff' },
    gut: { sagt: `${sagt} Neus macht den Mund auf und wieder zu.`, wirkung: { einmal: A(`quatsch-${i + 1}`), merke: { quatsch: '+1', letzter: j }, merkeBei: { [GRUPPE]: { glaubt: '+1' } }, laune: 7 } },
    schlecht: { sagt: 'Neus dreht sich um. „Nein.“ Dann erklärt sie es richtig, mit Jahreszahl, langsam, nur für euch. Die Gruppe wartet. Alle schauen.', wirkung: { einmal: A(`quatsch-${i + 1}`), laune: -3, merke: { korrigiert: '+1' } } } })),
  { text: 'Trinkgeld geben (100 Sats)', wenn: { merk: { gehoert: 1 } }, kostet: { sats: 100 }, sagt: '„Oh. Danke. Die meisten gehen an der Burg einfach verloren.“', wirkung: { merke: { trinkgeld: '+1', quatsch: 0 }, laune: 2 } }, WEITER] });

// Wo die Gruppe steht, wenn der Treffpunkt vergeben ist: feste Felder auf der Plattform (sonst verteilte sie sich über das ganze Rechteck des Bollwerks, auch
// unter die Mauer). Baluard de Santa Llúcia um den Treffpunkt, Baluard de Sant Bernat ebenso.
const FELDER = { 2: [[160, 195], [161, 196], [163, 196], [164, 195], [165, 194], [166, 195], [164, 197]], 4: [[221, 54], [223, 54], [224, 53], [220, 53], [222, 55], [224, 55], [220, 55]] };

export default {
  anhang: [{ figur: GRUPPE, tag: Object.entries(FELDER).map(([i, at]) => ({ ort: ST(STATIONEN[i][0]), at, wenn: { ereignis: F(+i) }, tut: 'hört zu' })) }],
  ereignisse: [
    { id: TOUR, name: 'Stadtführung durch Dalt Vila', text: 'Am Portal de ses Taules sammelt sich die Stadtführung. Die Frau mit dem gelben Schirm wartet nicht.', um: ['10:30', '17:00'], dauer: 125, ort: ST('portal-taules'),
      darin: STATIONEN.map(([ort], i) => ({ id: F(i), name: `Führung: ${['Portal de ses Taules', 'Plaça de Vila', 'Baluard de Santa Llúcia', 'Kathedrale', 'Burg'][i]}`, ab: AB[i], dauer: AB[i + 1] - AB[i], still: true })) },
  ],
  zustaende: {
    [DABEI]: { name: 'In der Reisegruppe', art: 'gut', gruppe: true, erklaert: 'Ihr gehört zu der Gruppe mit dem gelben Schirm. Wer aufpasst, schaut auf den Schirm, nicht auf euch.' },
  },
  figuren: [
    { id: NEUS, name: 'Neus, Stadtführerin', tags: ['einheimisch'], look: { hemd: '#F2C94C', hose: '#FFFFFF', kurz: false, hut: 'stroh', hand: 'schirm', handFarbe: '#F2C94C' }, zeigName: true,
      tag: [{ von: '05:30', weg: true },
        ...[['10:20', '12:40'], ['16:50', '19:10']].flatMap(([von, bis]) => [...STATIONEN.map(([ort, platz, tut], i) => ({ von, ort: ST(ort), platz, wenn: { ereignis: F(i) }, tut })).reverse(), { von, ort: ST('portal-taules'), platz: 'treff', tut: 'wartet auf die Gruppe' }, { von: bis, weg: true }])],
      nah: [{ wenn: { traegt: A('ruestung') }, r: 5, sagt: 'Und hier sehen Sie einen typischen Ritter. Er ist nicht von uns. Fotos kosten extra.', einmal: 'tag', wirkung: { sats: 80 } }, { wenn: { flag: A('toga') }, r: 5, sagt: 'Die Toga am Römer ist neu. Sie ist nicht römisch. Sie ist aus einem Hotel.', einmal: 'tag' },
        { wenn: { merk: { quatsch: 2 } }, r: 5, sagt: 'Ah. Der Besuch, der alles besser weiß.', einmal: 'tag' }, { wenn: { tut: 'wartet auf die Gruppe' }, r: 5, sagt: ['Stadtführung! Hier! Der gelbe Schirm!', 'Wir gehen gleich los. Mit oder ohne Sie.'], einmal: 'besuch' }],
      rede: [
        { wenn: { merk: { quatsch: 3 } }, sagt: 'Neus klappt den Schirm zu. Das hat sie noch nie getan. „Sie gehen bitte allein weiter. Ich erkläre hier seit zwölf Jahren, dass die Kanonen NICHT aus Marzipan sind.“', wahl: [{ text: 'Entschuldigen (200 Sats Trinkgeld)', kostet: { sats: 200 }, sagt: 'Sie zählt nach. Der Schirm geht wieder auf. „Ein Wort noch, und ich erzähle der Gruppe, Sie seien ein Exponat.“', wirkung: { merke: { quatsch: 0, trinkgeld: '+1' } } }, { text: 'Gehen' }] },
        ...STATIONEN.map(station),
        { wenn: { tut: 'wartet auf die Gruppe' }, sagt: '„Stadtführung, zwei Stunden, fünf Stationen: Tor, Plaça de Vila, Kanonen, Kathedrale, Burg. Sie können mitgehen. Sie können auch nur so tun.“', wahl: [
          { text: 'Mitgehen', sagt: 'Ihr stellt euch dazu. Neus zählt durch und kommt auf drei zu viel. Es stört sie nicht.', wirkung: { zustand: { [DABEI]: 30 }, kennt: STATIONEN.map(s => ST(s[0])), tagebuch: 'Bei der Stadtführung eingereiht: Tor, Plaça de Vila, Kanonen, Kathedrale, Burg.' } },
          { text: 'Was lernt man da?', sagt: k => `„Alles, was auf den Tafeln steht, nur lauter. Und Dinge, die Türen öffnen: Der Küster, der Wärter, der Mann an der Burg, alle drei mögen Leute, die zugehört haben.“${wissen(k) ? ` Ihr wisst schon ${wissen(k)} von fünf Dingen.` : ''}` }, WEITER] },
        { sagt: 'Neus hat Pause. Sie hält den Schirm trotzdem hoch. Aus Gewohnheit.' }] },
    { id: GRUPPE, name: 'Reisegruppe', n: 7, zusammen: true, tags: ['tourist'], look: { hut: 'stroh', hand: 'kamera' },
      tag: [{ von: '05:30', weg: true }, { von: '10:20', mit: NEUS }, { von: '12:40', weg: true }, { von: '16:50', mit: NEUS }, { von: '19:10', weg: true }],
      plausch: [['Was hat sie gesagt?', '1585.', 'Was war 1585?', 'Alles.'], ['Ich brauche eine Bank.', 'Die nächste ist an der Kathedrale.', 'Dann brauche ich einen Arzt.'], { wenn: { ereignis: A('f-5') }, zeilen: ['Ist das die Burg?', 'Das ist der Zaun.', 'Schöner Zaun.'] }],
      nah: [{ wenn: { merk: { glaubt: 1 } }, r: 4, sagt: ['Stimmt das mit dem Marzipan?', 'Mein Mann sagt, Sie kennen sich aus.', 'Erzählen Sie noch etwas!'], einmal: 'besuch' }, { wenn: { traegt: A('ruestung') }, r: 4, sagt: 'Der Ritter! Dürfen wir? Nur eins!', einmal: 'besuch', wirkung: { sats: 50 } }],
      rede: [{ wenn: { merk: { glaubt: 2 } }, sagt: 'Ein Herr mit Brustbeutel zieht euch beiseite. „Die Führerin ist nett, aber Sie wissen mehr. Hier.“ Er steckt euch 150 Sats zu. Für das Marzipan.', wahl: [{ text: 'Annehmen', wirkung: { sats: 150, merke: { glaubt: 0 } } }] },
        { sagt: ['Wir sind seit sieben unterwegs. Das Schiff fährt um sechs. Ich weiß nicht, welches Jahr.', 'Sie hat gesagt, es gibt oben einen Brunnen. Sagen Sie mir, dass es stimmt.'] }] },
  ],
};
