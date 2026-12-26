// Ibiza-Welt, Paket „laeden“: die Ware und die Läden als Daten. Alles hier ist erfunden (Namen, Händler, Preise, Sortimente); keine echten Geschäfte.
// WAREN: jedes Souvenir mit Grundpreis p (Sats), Warengruppe g (wie bei Micha: metall, textil, tisch, deko, essen, spiel, technik) und dem, was es kann.
// LAEDEN: die zwanzig Parzellen stadt.laden-NN · STAENDE: Hippiemarkt, Plaça de sa Riba, Mercat Vell, Sa Peixateria · REGALE: der große Laden von innen.
import { hat, wirke } from '../kern.js';

const B = 'ibiza-welt/laeden/';
export const S = 'laeden-souvenirs';
export const WAREN = {};
const w = (id, name, text, p, g, x = {}) => { WAREN[id] = { name, text, p, g, bild: `${B}${x.icon || id}`, ...x, tags: ['souvenir', ...(x.tags || [])] }; delete WAREN[id].icon; };
const A = { albern: 1 }, essen = (wirkung, sagt, stapel = 3) => ({ stapel, benutzen: { wirkung, sagt } });

// ---------- Kopf, Augen ----------
w('hut-stroh', 'Strohhut mit breiter Krempe', 'Wirft Schatten bis auf die Schuhe.', 700, 'textil', { platz: 'kopf', tags: ['sonnenschutz'], schutz: { sonne: 0.4 }, zeichne: { form: 'strohhut', farbe: '#E8C87A' } });
w('hut-panama', 'Panamahut', 'Innen steht ein anderes Land. Außen steht er dir.', 1400, 'textil', { platz: 'kopf', tags: ['sonnenschutz', 'schick'], schutz: { sonne: 0.5 }, zeichne: { form: 'strohhut', farbe: '#F6F0DC' } });
w('hut-pirat', 'Piratenhut', 'Mit Feder. Der Totenkopf schielt.', 500, 'spiel', { platz: 'kopf', tags: ['peinlich'], zeichne: { form: 'kappe', farbe: '#28282F' }, ...A });
w('muetze-kapitaen', 'Kapitänsmütze', 'Am Hafen grüßen plötzlich Leute. Die Fragen nach dem Boot kommen später.', 900, 'textil', { platz: 'kopf', tags: ['sonnenschutz', 'kapitaen'], schutz: { sonne: 0.7 }, zeichne: { form: 'kappe', farbe: '#FCFAF3' } });
w('hut-haekel', 'Häkelhut', 'Luftig. Der Sonnenbrand bekommt ein Muster.', 600, 'textil', { platz: 'kopf', tags: ['sonnenschutz', 'hippie'], schutz: { sonne: 0.75 }, zeichne: { form: 'strohhut', farbe: '#F28FB0' } });
w('kranz', 'Blumenkranz', 'Für den Kopf. Hält einen Abend, die Fotos halten länger.', 450, 'deko', { platz: 'kopf', tags: ['hippie', 'weiss'], zeichne: { form: 'strohhut', farbe: '#FFFFFF' } });
w('brille-herz', 'Herzchenbrille', 'Rosa Gläser. Die Welt wird nicht besser, nur rosa.', 350, 'spiel', { platz: 'augen', tags: ['sonnenbrille', 'peinlich'], zeichne: { form: 'brille', farbe: '#F28FB0' }, ...A });
w('brille-pilot', 'Pilotenbrille', 'Verspiegelt. Man sieht sich selbst beim Bezahlen.', 800, 'technik', { platz: 'augen', tags: ['sonnenbrille'], zeichne: { form: 'brille', farbe: '#9AA0A6' } });
w('brille-fake', 'Sonnenbrille „Original“', 'Auf dem Bügel steht „Original“. Mehr steht da nicht.', 400, 'technik', { platz: 'augen', tags: ['sonnenbrille', 'faelschung'], zeichne: { form: 'brille', farbe: '#28282F' }, fake: 'Der Bügel ist abgefallen. Beide.' });
// ---------- Oben, Beine, Füße ----------
w('kleid-weiss', 'Weißes Spitzenkleid', 'Inselmode. Durchsichtig ist hier ein Stil.', 2400, 'textil', { platz: 'oben', tags: ['weiss', 'schick'], zeichne: { form: 'hemd', farbe: '#FFFFFF' } });
w('hemd-leinen', 'Weißes Leinenhemd', 'Drei Knöpfe offen sind Vorschrift.', 1600, 'textil', { platz: 'oben', tags: ['weiss', 'schick'], zeichne: { form: 'hemd', farbe: '#F7F3E8' } });
w('hemd-batik', 'Batikhemd', 'Selbst gefärbt. Die Hände der Verkäuferin beweisen es.', 700, 'textil', { platz: 'oben', tags: ['hippie', 'peinlich'], zeichne: { form: 'hemd', farbe: '#9B6BDF' } });
w('trikot', 'Trikot mit der Zehn', 'Kein Wappen, kein Name, falsche Farbe. Sonst genau wie echt.', 500, 'textil', { platz: 'oben', tags: ['faelschung', 'peinlich'], zeichne: { form: 'hemd', farbe: '#3F8EF5' }, fake: 'Nach der ersten Wäsche stand hinten eine Sechs.' });
w('shirt-spruch', 'Shirt „Meine Familie war in Ibiza-Stadt“', 'Zweite Zeile, kleiner: „… und ich musste mit.“', 600, 'textil', { platz: 'oben', tags: ['peinlich'], zeichne: { form: 'hemd', farbe: '#F2C94C' }, ...A });
w('poncho', 'Poncho mit Fransen', 'Für den Abend auf dem Bollwerk. Die Fransen hängen in jedem Glas.', 1100, 'textil', { platz: 'oben', tags: ['hippie'], zeichne: { form: 'hemd', farbe: '#C9743C' } });
w('weste', 'Lederweste', 'Macht aus jedem einen, der ein Motorrad hätte.', 1900, 'textil', { platz: 'oben', tags: ['leder'], zeichne: { form: 'hemd', farbe: '#6B4A2A' } });
w('hose-elefant', 'Pluderhose mit Elefanten', 'Gilt an jeder Restauranttür als lange Hose. Das ist das Schlimme.', 650, 'textil', { platz: 'beine', tags: ['lange-hose', 'peinlich', 'hippie'], zeichne: { form: 'hose', farbe: '#9B6BDF' }, ...A });
w('hose-leinen', 'Weiße Leinenhose', 'Lang, weiß, nach einer Stunde zerknittert.', 1500, 'textil', { platz: 'beine', tags: ['lange-hose', 'weiss', 'schick'], zeichne: { form: 'hose', farbe: '#FFFFFF' } });
w('pareo', 'Pareo', 'Ein Tuch. Der Laden nennt es „sieben Kleider in einem“.', 500, 'textil', { platz: 'beine', tags: ['badesachen'], zeichne: { form: 'hose', farbe: '#3FC1B0' } });
w('espadrilles', 'Espadrilles', 'Sohle aus Seil. Bei Regen wird sie wieder Seil.', 900, 'textil', { platz: 'fuss', tags: ['schick'], zeichne: { form: 'schuhe', farbe: '#E8C87A' } });
w('sandalen', 'Ledersandalen', 'Vom Schuster in Sa Penya. Die ersten drei Tage gehören den Blasen.', 1300, 'textil', { platz: 'fuss', tags: ['leder'], zeichne: { form: 'schuhe', farbe: '#8A5D36' } });
// ---------- In der Hand, Schmuck ----------
w('korb', 'Korbtasche', 'Geflochten. Alles fällt nach unten, auch die Zimmerkarte.', 800, 'textil', { platz: 'hand', zeichne: { form: 'tasche', farbe: '#D9B36A' } });
w('ledertasche', 'Ledertasche', 'Echtes Leder. Das sagt hier jeder, bei dieser stimmt es.', 2600, 'textil', { platz: 'hand', tags: ['schick', 'leder'], zeichne: { form: 'tasche', farbe: '#6B4A2A' } });
w('tasche-fake', 'Handtasche mit Buchstaben', 'Zwei Buchstaben, ineinander verschlungen. Welche, ist Verhandlungssache.', 600, 'textil', { platz: 'hand', tags: ['faelschung', 'schick'], zeichne: { form: 'tasche', farbe: '#C9A24A' }, fake: 'Im Regen hat sie abgefärbt. Auf alles.' });
w('papierschirm', 'Sonnenschirm aus Papier', 'Hält Sonne ab. Regen hält er für eine Beleidigung.', 550, 'deko', { platz: 'hand', tags: ['sonnenschutz'], schutz: { sonne: 0.6 }, zeichne: { form: 'schirm', farbe: '#F28FB0' } });
w('blumen', 'Strauß vom Markt', 'Morgens geschnitten. Mittags weiß man es.', 300, 'deko', { platz: 'hand', zeichne: { form: 'blumen', farbe: '#E0634C' } });
w('armreif', 'Silberner Armreif', 'Gehämmert. Klimpert bei jeder Bestellung.', 1800, 'metall', { platz: 'hand', tags: ['schick', 'schmuck'], zeichne: { form: 'ring', farbe: '#D8DEE4' } });
w('kette-muschel', 'Muschelkette', 'Die Muscheln sind von hier. Die Schnur ist von weit weg.', 500, 'deko', { platz: 'hand', tags: ['schmuck', 'hippie'], zeichne: { form: 'ring', farbe: '#F7F3E8' } });
w('ring-tuerkis', 'Ring mit Türkis', 'Der Stein wechselt die Farbe. Am Finger, nicht im Licht.', 1200, 'metall', { platz: 'hand', tags: ['schick', 'schmuck'], zeichne: { form: 'ring', farbe: '#3FC1B0' } });
w('ohrring-eidechse', 'Eidechsen-Ohrringe', 'Zwei Eidechsen, die sich nie ansehen.', 700, 'metall', { platz: 'hand', tags: ['schmuck'], zeichne: { form: 'ring', farbe: '#3CA050' } });
// ---------- Essen und Trinken ----------
w('likoer', 'Kräuterlikör der Insel', 'Siebzehn Kräuter. Das achtzehnte ist Zucker.', 900, 'essen', { ...essen({ pegel: 20, laune: 4 }, 'Schmeckt nach Hustensaft mit Aussicht.', 4), micha: 1.5 });
w('absinth', 'Absinth in der Totenkopfflasche', 'Die Flasche schaut zurück.', 1300, 'essen', { ...essen({ pegel: 34, laune: 3 }, 'Grün. Danach ist alles ein bisschen grün.', 2), ...A });
w('mandeln', 'Gebrannte Mandeln', 'Noch warm. Die Tüte auch.', 350, 'essen', essen({ satt: 9, laune: 2 }, 'Kleben an allem. Auch am Gewissen.', 5));
w('flao', 'Flaó', 'Käsekuchen mit Minze. Klingt falsch, schmeckt richtig.', 450, 'essen', essen({ satt: 18, laune: 3 }, 'Minze im Kuchen. Die Insel weiß, was sie tut.'));
w('oliven', 'Glas Oliven', 'Mit Stein. Wohin damit, klärt man unterwegs.', 400, 'essen', essen({ satt: 7 }, 'Salzig. Der Durst kommt in zehn Minuten.'));
w('wurst', 'Paprikawurst', 'Rot, weich, streichbar. Färbt die Tasche von innen.', 700, 'essen', essen({ satt: 24, laune: 1 }, 'Die Finger bleiben bis morgen rot.', 2));
w('feigenbrot', 'Feigenbrot', 'Schwer wie ein Ziegel. Hält auch so lange.', 500, 'essen', essen({ satt: 15 }, 'Drei Bissen, dann ist man satt und beschäftigt.'));
w('lutscher', 'Eidechsen-Lutscher', 'Waldmeister. Die Zunge wird grün, die Eidechse kleiner.', 150, 'essen', { ...essen({ satt: 2, laune: 4 }, 'Die Zunge ist jetzt grün.', 6), ...A });
w('pfirsiche', 'Tüte Pfirsiche', 'Vom Markt. Tropfen schon beim Ansehen.', 250, 'essen', essen({ satt: 10, laune: 2, nass: 3 }, 'Der Saft läuft bis zum Ellbogen.', 4));
w('melone', 'Ganze Wassermelone', 'Sieben Kilo. Man trägt sie wie ein Kind.', 400, 'essen', { stapel: 1, ...A, benutzen: { wirkung: [{ wirkung: { satt: 30, nass: 6, dauert: 15 } },
  { wenn: { hat: 'laeden-messer' }, wirkung: { laune: 6, sagt: 'Mit dem Taschenmesser in Spalten geschnitten. Wie Menschen.' } }, { wenn: { nicht: { hat: 'laeden-messer' } }, wirkung: { laune: 1, nass: 10, sagt: 'Ohne Messer. Auf dem Pflaster aufgeschlagen. Schön war es nicht, aber gründlich.' } }] } });
w('fisch', 'Fisch in Zeitungspapier', 'Frisch aus der Halle. Ab jetzt läuft die Uhr.', 600, 'essen', { stapel: 2, ...A, benutzen: { wirkung: { laune: 5, effekt: { art: 'steigt', was: 'herz', gruppe: true }, zaehle: 'laeden-gefuettert' }, sagt: 'Ausgepackt. Drei Katzen, zwei Möwen, ein Streit. Der Fisch ist weg, alle sind zufrieden.' } });
w('kraeuter', 'Bund Rosmarin', 'Vom Markt. Riecht nach einem Braten, den es nicht gibt.', 150, 'essen', { stapel: 3, zimmer: { erholung: 2 } });
w('salz', 'Meersalz im Säckchen', 'Aus den Salinen. Auf dem Säckchen steht „Flor“, darin ist Salz.', 450, 'essen', { stapel: 3 });
// ---------- Werkzeug: kann woanders etwas (Merkmale werkzeug, faecher, feuer, messer, fernglas) ----------
w('faecher', 'Fächer', 'Spitze, Holz, Luft. Die Klimaanlage der Stadt.', 400, 'deko', { tags: ['werkzeug', 'faecher'], benutzen: { bleibt: true, wirkung: { sonne: -6, laune: 1, dauert: 2 }, sagt: 'Wind aus eigener Herstellung.' }, micha: 1.3 });
w('feuerzeug', 'Feuerzeug mit Flamenco-Tänzerin', 'Beim Zünden leuchtet der Rock.', 250, 'technik', { tags: ['werkzeug', 'feuer'], ...A, benutzen: { bleibt: true, wirkung: { laune: 1 }, sagt: 'Klick. Der Rock leuchtet. Olé.' } });
w('messer', 'Taschenmesser mit Olivenholz', 'Eine Klinge, ein Korkenzieher und ein Ding, das keiner benennen kann.', 1100, 'metall', { tags: ['werkzeug', 'messer'], benutzen: { bleibt: true, wirkung: k => {
  if (!HANDARBEIT.some(id => hat(k.s, `laeden-${id}`) || hat(k.s, `laeden-x-${id}`))) return wirke({ sagt: 'Aufgeklappt, zugeklappt. Liegt gut in der Hand. Gerade gibt es nichts, was man damit aufkratzen müsste.' }, k);
  wirke({ flag: { 'laeden-aufkleber': true }, einmal: 'laeden-gekratzt', tagebuch: 'Unter dem Aufkleber „Handarbeit von der Insel“ klebte ein zweiter.', sagt: 'Mit der Klinge den Aufkleber „Handarbeit von der Insel“ abgehoben. Darunter klebt ein zweiter: eine Fabrik, eine Hafenstadt, sehr weit weg. Das weiß der Laden sicher gern.' }, k);
} } });
w('fernglas', 'Messingfernglas', 'Zieht die Yachten heran. Die Preise darauf auch.', 1500, 'technik', { tags: ['werkzeug', 'fernglas'], benutzen: { bleibt: true, wirkung: { laune: 2, dauert: 3 }, sagt: 'Auf der dritten Yacht isst einer allein Hummer.' } });
w('korkenzieher', 'Korkenzieher mit Hörnern', 'Der Griff ist ein Stierkopf. Beim Öffnen schaut er weg.', 350, 'tisch', { tags: ['werkzeug'], ...A, benutzen: { bleibt: true, wenn: { hat: 'laeden-likoer' }, sperre: 'Nichts dabei, was einen Korken hätte.', wirkung: { laune: 2 }, sagt: 'Plopp. Der Likör hatte einen Schraubverschluss. Jetzt nicht mehr.' } });
// ---------- Fürs Zimmer und zum Verschenken ----------
w('eidechse-plastik', 'Eidechse aus Plastik', 'Grün, freundlich, hohl. Quietscht, wenn man drückt.', 200, 'spiel', A);
w('eidechse-blau', 'Blaue Eidechse aus Ton', 'Richtiges Material, falsche Farbe.', 600, 'deko');
w('eidechse-boese', 'Grüne Eidechse mit bösem Blick', 'Ton, grün, schlecht gelaunt.', 650, 'deko', A);
w('eidechse-riesig', 'Eidechse in Hundegröße', 'Grün, freundlich, vierzig Kilo Ton. Passt in keine Tasche und steckt trotzdem drin.', 2800, 'deko', { stapel: 1, ...A });
w('eidechse-recht', 'Die richtige Eidechse', 'Ton. Grün, aber nicht zu grün. Sie lächelt.', 700, 'deko', { stapel: 1 });
w('magnet', 'Eidechsen-Magnet', 'Hält einen Zettel. Zwei nicht.', 150, 'deko', { stapel: 9 });
w('schale', 'Schale „Handarbeit von der Insel“', 'Blau-weiß, jede ein bisschen anders. Unten klebt etwas.', 900, 'tisch', { tags: ['handarbeit'] });
w('kachel', 'Kachel mit Hausnummer', 'Die 7. Es gab nur noch die 7.', 400, 'tisch');
w('schneekugel', 'Schneekugel mit Dalt Vila', 'Es schneit auf die Kathedrale. Zum ersten Mal seit immer.', 450, 'deko', A);
w('traumfaenger', 'Traumfänger', 'Fängt Träume. Mücken nicht.', 600, 'deko', { tags: ['hippie'], zimmer: { erholung: 6 } });
w('windspiel', 'Windspiel aus Muscheln', 'Klimpert bei Wind. Auf dem Balkon ist immer Wind.', 500, 'deko', { ...A, zimmer: { erholung: -4, laune: 4 } });
w('ascher', 'Aschenbecher in Inselform', 'Die Asche liegt genau da, wo das Hotel wäre.', 300, 'tisch', A);
w('bild-hafen', 'Aquarell „Hafen am Morgen“', 'Vierzehn Boote. Im Hafen liegen elf.', 4500, 'deko', { kunst: 1, stapel: 1 });
w('bild-abstrakt', 'Gemälde „Ohne Titel 7“', 'Ein roter Strich. Laut Galerie der wichtigste der Saison.', 9000, 'deko', { kunst: 1, stapel: 1, ...A });
w('buddelschiff', 'Buddelschiff', 'Wie es hineinkam, sagt keiner. Heraus kommt es nie.', 1200, 'deko');
w('esel', 'Strohesel mit Hut', 'Schaut, als wüsste er den Rückflugpreis.', 500, 'spiel', A);
w('puppe', 'Flamenco-Puppe', 'Der Rock ist aus Gardine. Sie steht auf jedem zweiten Fernseher Europas.', 550, 'spiel', A);
w('bes', 'Gipsfigur des Bes', 'Der kleine Gott, nach dem die Insel heißt. Streckt die Zunge raus.', 800, 'deko', A);
w('salzlampe', 'Salzlampe', 'Leuchtet orange und soll irgendetwas reinigen.', 1000, 'technik', { ...A, zimmer: { erholung: 3 } });
w('sandflasche', 'Flasche mit Strandsand', 'Sand vom Strand, sagt das Etikett. Der Strand hat Kies.', 250, 'deko', A);
w('dosenluft', 'Dose „Luft von der Insel“', 'Ungeöffnet unbegrenzt haltbar. Geöffnet war es das.', 300, 'deko', { ...A, benutzen: { wirkung: { laune: 2 }, sagt: 'Zisch. Riecht nach Dose.' } });
w('wackelkarte', 'Wackelpostkarte', 'Von links der Hafen, von rechts ein Delfin. Delfine gibt es hier keine.', 120, 'tisch', { stapel: 5, ...A });
w('kalender', 'Kalender vom letzten Jahr', 'Zwölf Sonnenuntergänge. Die Wochentage stimmen in elf Jahren wieder.', 100, 'tisch', A);
w('thermometer', 'Eidechsen-Thermometer', 'Zeigt 30 Grad. Immer.', 350, 'technik', A);
w('portemonnaie', 'Lederportemonnaie', 'Mit Kleingeldfach. Für Sats gibt es keins.', 900, 'textil', { tags: ['leder'] });
w('guertel', 'Ledergürtel mit Schnalle', 'Die Schnalle ist größer als die Hose.', 800, 'textil', { tags: ['leder'] });
w('seife', 'Lavendelseife', 'Handgerührt. Ein Stück reicht für den Koffer und alles darin.', 250, 'deko', { stapel: 4, tags: ['hippie'] });
w('kristall', 'Heilstein „für Klarheit“', 'Ein Kiesel mit Zertifikat.', 700, 'deko', { ...A, tags: ['hippie'] });
w('stadtplan', 'Stadtplan, handgezeichnet', 'Norden fehlt. Dafür ist jeder Laden drauf.', 200, 'tisch', { tags: ['werkzeug'] });
// ---------- Nachgemachtes (Merkmal faelschung) und was nicht im Schaufenster liegt ----------
w('uhr-fake', 'Uhr „nach Schweizer Art“', 'Tickt laut, damit man es glaubt.', 800, 'technik', { stapel: 12, tags: ['faelschung'], fake: 'Sie geht rückwärts. Seit gestern Abend.' });
w('aufkleber', 'Rolle Aufkleber „Handarbeit von der Insel“', '500 Stück. Kleben auf allem.', 600, 'tisch', { ...A, stapel: 2 });
export const HANDARBEIT = Object.keys(WAREN).filter(id => WAREN[id].tags.includes('handarbeit'));
export const FAKES = Object.keys(WAREN).filter(id => WAREN[id].fake);
export const ALBERN = Object.keys(WAREN).filter(id => WAREN[id].albern);

// ---------- Die zwanzig Parzellen ----------
// lage: Preisniveau (der Preis steigt mit dem Blick aufs Meer) · schwach: woran der Händler nachgibt (wink = woran man es erkennt) · zeiten: Schlüssel in ZEITEN
// siesta: wo er die Siesta hält (sonst ist er weg) · vorn = die ersten drei Stücke liegen in der Auslage vor der Tür
export const ZEITEN = {
  laden: [['10:00', '14:00'], ['17:00', '22:30']], lang: [['09:30', '14:00'], ['17:00', '00:00']], galerie: [['11:00', '14:00'], ['18:00', '21:30']], markt: [['07:30', '14:00']],
  decke: [['11:00', '14:00'], ['18:00', '01:00']], hippie: [['19:00', '00:30']], riba: [['10:30', '14:00'], ['17:00', '21:00']], gross: [['09:30', '00:30']],
};
const H = (hemd, haar, x = {}) => ({ hemd, haar, ...x });
export const LAEDEN = [
  { nr: '01', name: 'Recuerdos Trini', art: 'Souvenirs', wer: 'Trini', look: H('#E0634C', '#3A2A20', { hand: 'tuete' }), zeiten: 'lang', lage: 1.25, schwach: 'weg', siesta: 'stadt.placa-constitucio',
    wink: 'Sie steht halb auf der Gasse und sieht jedem nach, der weitergeht.', gruss: ['Alles original! Alles von hier! Fast alles!', 'Schauen kostet nichts. Anfassen auch nicht. Kaufen ein bisschen.'],
    ja: '„Halt! Warte! Für dich, nur heute, nur weil du es bist.“ Sie ist schneller um die Ecke als du.', nein: '„Jaja. Und ich bin die Königin von Formentera.“',
    waren: ['magnet', 'schneekugel', 'eidechse-plastik', 'wackelkarte', 'sandflasche', 'esel', 'feuerzeug', 'kalender'] },
  { nr: '02', name: 'Blanc de Mar', art: 'Mode in Weiß', wer: 'Blanca', look: H('#FFFFFF', '#C9A24A'), zeiten: 'laden', lage: 1.3, schwach: 'hunger',
    wink: 'Auf der Theke liegt ein angebissenes Brot. Sie sieht alle zwei Minuten zur Uhr.', gruss: ['Weiß. Wir haben Weiß. Und ein helleres Weiß.', 'Das fällt klein aus. Alles fällt klein aus.'],
    ja: '„Gut, gut. Nimm es. Ich will um zwei am Tisch sitzen, nicht hier.“', nein: '„Weiß kostet. Das ist das Farblose daran.“',
    waren: ['kleid-weiss', 'hemd-leinen', 'hose-leinen', 'pareo', 'espadrilles', 'korb'] },
  { nr: '03', name: 'Cerámica Sa Teulera', art: 'Keramik', wer: 'Catalina', look: H('#3F8EF5', '#8A8A8A', { brille: true }), zeiten: 'laden', lage: 1.25, schwach: 'schmeichel', siesta: 'stadt.placa-constitucio',
    wink: 'An der Wand hängen Zeitungsausschnitte über sie selbst. Gerahmt.', gruss: ['Jedes Stück ein Einzelstück. Wie ich.', 'Vorsicht mit den Taschen. Die Regale haben keine Geduld.'],
    ja: '„Das sieht nicht jeder. Für Leute mit Blick mache ich einen Preis.“ Sie wischt über einen der Rahmen.', nein: '„Das ist Kunst. Kunst diskutiert man nicht, man bezahlt sie.“',
    waren: ['schale', 'eidechse-blau', 'kachel', 'ascher', 'bes', 'magnet'] },
  { nr: '04', name: 'Plata i Sal', art: 'Schmuck', wer: 'Rafel', look: H('#28282F', '#28282F', { brille: true }), zeiten: 'laden', lage: 1.3, schwach: 'bar',
    wink: 'Kein Kartengerät weit und breit. Unter der Theke steht eine Zigarrenkiste.', gruss: ['Silber. Echt. Der Stempel ist innen, sehr klein.', 'Anprobieren ja. Hinausgehen damit nein.'],
    ja: '„Ohne Zettel? Dann reden wir.“ Die Zigarrenkiste geht auf.', nein: '„Der Silberpreis steht in der Zeitung. Lies sie.“',
    waren: ['armreif', 'ring-tuerkis', 'kette-muschel', 'ohrring-eidechse', 'brille-pilot'] },
  { nr: '05', name: 'Pell Bona', art: 'Leder', wer: 'Ferran', look: H('#6B4A2A', '#3A2A20'), zeiten: 'laden', lage: 1.25, schwach: 'menge',
    wink: 'Hinten stapeln sich Kartons bis zur Decke. Auf einem Schild: „3 × 2“, durchgestrichen, darunter wieder „3 × 2“.', gruss: ['Riech mal. Das ist Leder. Das andere ist die Gasse.', 'Hält ein Leben. Mindestens deins.'],
    ja: '„Drei Stück? Jetzt redest du wie ein Kunde.“ Beim dritten gibt es ein Viertel auf alle drei zurück.', nein: '„Ein Stück, ein Preis. So einfach ist Leder.“',
    waren: ['ledertasche', 'weste', 'sandalen', 'portemonnaie', 'guertel'] },
  { nr: '06', name: 'Sombreros Ca n’Ombra', art: 'Hüte', wer: 'Climent', look: H('#F7F3E8', '#8A8A8A', { hut: 'stroh' }), zeiten: 'laden', lage: 1.25, schwach: 'weg',
    wink: 'Er läuft jedem, der nichts kauft, drei Schritte hinterher. Mit Hut in der Hand.', gruss: ['Ohne Hut bist du in einer Stunde rot. Mit Hut in zwei.', 'Kopfgröße? Egal. Der Hut gibt nach.'],
    ja: '„Nicht weglaufen! Der Hut hat dich doch schon gemocht.“ Er drückt ihn dir auf den Kopf und nennt eine kleinere Zahl.', nein: '„Die Sonne verhandelt auch nicht.“',
    waren: ['hut-stroh', 'hut-panama', 'hut-pirat', 'muetze-kapitaen', 'papierschirm', 'faecher'] },
  { nr: '07', name: 'Moda Loca', art: 'Mode, laut', wer: 'Xim', look: H('#9B6BDF', '#28282F', { hut: 'kappe' }), zeiten: 'lang', lage: 1.25, schwach: 'fussball',
    wink: 'Über der Kasse hängt ein blau-weißer Wimpel. Im Radio läuft die Aufstellung von Sonntag.', gruss: ['Das trägt hier jeder. Deshalb gibt es nur noch deine Größe.', 'Elefanten bringen Glück. Auf Hosen doppelt.'],
    ja: '„Endlich einer mit Ahnung! Die Blau-Weißen steigen auf, ich sage es seit elf Jahren.“ Der Preis fällt wie der Gegner.', nein: '„Über Geld rede ich nach dem Abpfiff. Es ist nie Abpfiff.“',
    waren: ['shirt-spruch', 'hemd-batik', 'hose-elefant', 'pareo', 'espadrilles', 'brille-herz'] },
  { nr: '08', name: 'Todo Ibiza', art: 'Souvenirs', wer: 'Maruja', look: H('#F2C94C', '#C9743C'), zeiten: 'lang', lage: 1.2, schwach: 'menge',
    wink: 'Alles steht in Dreierstapeln. Auch die Preisschilder: „1 für …, 3 für …“.', gruss: ['Für die Tante, für den Nachbarn, für die Kollegen. Zähl durch.', 'Du hast doch noch mehr Verwandte.'],
    ja: '„Drei? Vier? Sag eine Zahl, ich sage eine kleinere.“ Beim dritten Stück gibt es ein Viertel auf alle drei zurück.', nein: '„Einzeln ist einzeln.“',
    waren: ['magnet', 'puppe', 'esel', 'dosenluft', 'thermometer', 'schneekugel', 'stadtplan', 'korkenzieher'] },
  { nr: '09', name: 'Galería Llum', art: 'Galerie', wer: 'Herr Aldous', look: H('#28282F', '#D8D8D8', { brille: true }), zeiten: 'galerie', lage: 1.3, schwach: 'schmeichel',
    wink: 'Neben jedem Bild hängt ein Schild mit einem Zitat. Alle Zitate sind von ihm.', gruss: ['Sie dürfen ruhig davor stehen bleiben. Das Bild hält das aus.', 'Der rote Strich? Vier Monate Arbeit. Drei davon Weglassen.'],
    ja: '„Sie SEHEN es. Die meisten sehen nur einen Strich.“ Für Kenner hat er eine zweite Preisliste.', nein: '„Über den Preis eines Sonnenaufgangs verhandelt man auch nicht.“',
    waren: ['bild-hafen', 'bild-abstrakt', 'buddelschiff', 'kachel', 'wackelkarte'] },
  { nr: '10', name: 'Licors Can Frígola', art: 'Likör und Feinkost', wer: 'Mariano', look: H('#3CA050', '#8A8A8A'), zeiten: 'laden', lage: 1.25, schwach: 'bar',
    wink: 'Die Kasse ist eine Schublade. Daneben ein Schild: „Karte kaputt“. Das Schild ist älter als das Kartengerät.', gruss: ['Probier. Nein, probier richtig.', 'Siebzehn Kräuter. Ich sage dir zwölf.'],
    ja: '„Bar auf die Theke und kein Wort zur Schublade.“ Er rundet ab. Kräftig.', nein: '„Der Preis ist wie der Likör. Der wird nicht verdünnt.“',
    waren: ['likoer', 'absinth', 'oliven', 'mandeln', 'feigenbrot', 'salz', 'korkenzieher'] },
  { nr: '11', name: 'Souvenir Imperio', art: 'der große Souvenirladen', wer: 'Leandro', look: H('#F2994A', '#28282F', { hand: 'schild' }), zeiten: 'gross', lage: 1.15, schwach: 'menge',
    wink: 'Er hält ein Schild hoch: „Drinnen noch mehr“. Auf der Rückseite steht: „3 nehmen, 2 zahlen“.', gruss: ['Hereinspaziert! Drinnen ist es kühl und es gibt alles!', 'Draußen nur die Lockangebote. Drinnen die Wahrheit.'],
    ja: '„Drei! Der Mann, die Frau kann rechnen.“ Beim dritten Stück gibt es ein Viertel auf alle drei zurück.', nein: '„Feste Preise. Steht drinnen an der Kasse. Groß.“',
    waren: ['magnet', 'wackelkarte', 'lutscher', 'kalender', 'sandflasche'] },
  { nr: '12', name: 'Embutits Vell', art: 'Wurst und Käse am Mercat Vell', wer: 'Francina', look: H('#FFFFFF', '#3A2A20', { hand: 'teller' }), zeiten: 'markt', lage: 1.15, schwach: 'menge', siesta: 'stadt.placa-constitucio',
    wink: 'Sie packt jedem ungefragt noch etwas dazu und nennt dann den Preis für alles.', gruss: ['Probier das. Und das. Das war schon gekauft, gell?', 'Für wie viele kochst du? Dann nimm für doppelt so viele.'],
    ja: '„So kauft man ein. Nicht dieses eine Scheibchen.“ Beim dritten Stück gibt es ein Viertel auf alle drei zurück.', nein: '„Am Käse wird nicht geknapst. Am Preis auch nicht.“',
    waren: ['wurst', 'oliven', 'flao', 'feigenbrot', 'salz', 'kraeuter'] },
  { nr: '13', name: 'Terra Cuita', art: 'Keramik am Tor', wer: 'Blai', look: H('#C9743C', '#3A2A20'), zeiten: 'laden', lage: 1.2, schwach: 'hunger', siesta: 'stadt.placa-constitucio',
    wink: 'Sein Magen knurrt lauter als die Töpferscheibe. An der Tür hängt die Karte vom Lokal gegenüber.', gruss: ['Gebrannt bei tausend Grad. Draußen ist es fast so weit.', 'Die mit dem bösen Blick? Die schaut nur so.'],
    ja: '„Um zwei gibt es drüben Reis. Nimm es, zahl, geh. Ich schließe ab.“', nein: '„Ton ist geduldig. Ich nicht.“',
    waren: ['schale', 'eidechse-boese', 'kachel', 'salzlampe', 'ascher', 'bes'] },
  { nr: '14', name: 'Lluna Nova', art: 'Hippiemode', wer: 'Shanti', look: H('#F28FB0', '#C9A24A'), zeiten: 'lang', lage: 1.0, schwach: 'schmeichel',
    wink: 'Auf jedem Etikett steht ihr Name, mit Herz. Am Spiegel klebt: „Du bist genug. Das Kleid auch.“', gruss: ['Ich spüre: Du bist ein Poncho-Mensch.', 'Das hat mich gefunden, nicht ich es. Jetzt findet es dich.'],
    ja: '„Das hat noch keiner so gesagt.“ Sie legt die Hand aufs Herz und streicht den halben Preis.', nein: '„Geld ist nur Energie. Deine fließt gerade nicht.“',
    waren: ['poncho', 'hemd-batik', 'hut-haekel', 'hose-elefant', 'kranz', 'kette-muschel'] },
  { nr: '15', name: 'Es Tresor', art: 'Schmuck', wer: 'Dolors', look: H('#3FC1B0', '#28282F'), zeiten: 'laden', lage: 1.0, schwach: 'bar',
    wink: 'Die Preise stehen mit Bleistift auf den Schildchen. Daneben liegt der Radiergummi.', gruss: ['Türkis schützt. Wovor, steht nicht dabei.', 'Für die Dame? Für den Herrn? Für das schlechte Gewissen?'],
    ja: '„Scheine? Dann radiere ich.“ Sie radiert.', nein: '„Der Bleistift schreibt auch größere Zahlen.“',
    waren: ['ohrring-eidechse', 'ring-tuerkis', 'armreif', 'kristall', 'kette-muschel'] },
  { nr: '16', name: 'Sabater Xesc', art: 'Schuster und Leder', wer: 'Xesc', look: H('#8A5D36', '#8A8A8A', { hand: 'besen' }), zeiten: 'laden', lage: 1.0, schwach: 'fussball',
    wink: 'Zwischen den Leisten steht ein Mannschaftsfoto von 1978. Blau-weiße Trikots. Er steht hinten links.', gruss: ['Zeig mal die Füße. Oh.', 'Ich nähe das von Hand. Deshalb dauert es und deshalb kostet es.'],
    ja: '„Achtundsiebzig! Ich war linker Verteidiger. Für Leute, die das wissen wollen, gilt der alte Preis.“', nein: '„Billig gibt es unten bei den Decken. Da hält es bis zur Ecke.“',
    waren: ['sandalen', 'guertel', 'messer', 'weste', 'portemonnaie', 'ledertasche'] },
  { nr: '17', name: 'Galería Dalt', art: 'Galerie an der Plaça de Vila', wer: 'Frau von Reth', look: H('#FFFFFF', '#D8D8D8', { brille: true }), zeiten: 'galerie', lage: 1.5, schwach: 'schmeichel',
    wink: 'Sie spricht über die Künstler nur beim Vornamen. Einer davon ist ihr eigener.', gruss: ['Hier oben ist die Luft klarer. Das merkt man an den Preisen.', 'Nehmen Sie sich Zeit. Das Bild hat auch welche gebraucht.'],
    ja: '„Endlich jemand, der nicht fragt, was das darstellen soll.“ Sie holt die Liste für Freunde des Hauses.', nein: '„Wer hier nach dem Preis fragt, hat ihn schon gehört.“',
    waren: ['bild-abstrakt', 'bild-hafen', 'bes', 'buddelschiff', 'fernglas'] },
  { nr: '18', name: 'Gorres del Port', art: 'Hüte am Hafen', wer: 'Capità Joan', look: H('#FCFAF3', '#D8D8D8', { hut: 'kappe' }), zeiten: 'lang', lage: 1.6, schwach: 'fussball',
    wink: 'Er trägt selbst eine Kapitänsmütze. Am Ständer hängt ein blau-weißer Schal, der nicht zu verkaufen ist.', gruss: ['Mit Blick aufs Meer kostet alles mehr. Auch der Blick.', 'Ich war zur See. Bis Formentera. Zweimal.'],
    ja: '„Der Schal? Der war beim Aufstieg dabei. Du auch, höre ich. Dann zahlst du Vereinspreis.“', nein: '„Hafenlage. Da ist der Preis schon gewässert.“',
    waren: ['muetze-kapitaen', 'hut-stroh', 'magnet', 'hut-panama', 'brille-pilot', 'fernglas', 'faecher'] },
  { nr: '19', name: 'Die Decke am Kai', art: 'fliegender Händler', wer: 'Mamadou', look: H('#F2C94C', '#28282F', { haut: '#6B4A2A', hand: 'tasche' }), zeiten: 'decke', lage: 1.0, schwach: 'weg', decke: '#3F8EF5', flucht: 'stadt.kai-ost',
    wink: 'Die Decke hat an allen vier Ecken eine Schnur. Er sieht öfter die Promenade hinunter als auf die Ware.', gruss: ['Mein Freund! Uhr? Brille? Tasche? Alles echt. Fast echt. Echt billig.', 'Gestern teurer. Heute für dich.'],
    ja: '„Mein Freund, mein Freund, nicht gehen!“ Er halbiert, bevor du den zweiten Schritt gemacht hast.', nein: '„Billiger als billig gibt es nicht, mein Freund.“',
    waren: ['uhr-fake', 'brille-fake', 'tasche-fake', 'feuerzeug', 'faecher'] },
  { nr: '20', name: 'Die Decke an der Vara de Rey', art: 'fliegender Händler', wer: 'Ousmane', look: H('#E0634C', '#28282F', { haut: '#6B4A2A', hut: 'kappe' }), zeiten: 'decke', lage: 1.1, schwach: 'weg', decke: '#E0634C', flucht: 'stadt.placa-parc',
    wink: 'Er steht mit einem Fuß auf der Schnur der Decke. Den anderen hat er schon in Laufrichtung gedreht.', gruss: ['Trikot! Nummer zehn! Welche Mannschaft? Deine!', 'Schau, schau. Schauen ist gratis, Kaufen fast.'],
    ja: '„Warte, warte! Letzter Preis. Wirklich letzter. Vorletzter.“', nein: '„Für den Preis kriegst du die Tüte.“',
    waren: ['trikot', 'uhr-fake', 'brille-fake', 'tasche-fake', 'brille-herz'] },
];
// ---------- Stände: ein Punkt mit Karte, wer verkauft, steht im Text ----------
// ort + i = Stelle „stand“ · kurz = Kennung · suche: Schritt der Eidechsen-Suche (suche.js)
export const STAENDE = [
  { kurz: 'h1', ort: 'stadt.hippiemarkt', i: 0, name: 'Silberdraht', art: 'Schmuck vom Tuch', zeiten: 'hippie', lage: 1.3, schwach: 'schmeichel', wink: 'Die Frau am Stand biegt gerade einen Ring und hält ihn jedem hin, der vorbeigeht.', ja: '„Du verstehst Draht.“', nein: '„Draht verhandelt nicht.“', waren: ['kette-muschel', 'armreif', 'ohrring-eidechse', 'kristall'] },
  { kurz: 'h2', ort: 'stadt.hippiemarkt', i: 1, name: 'Batik Bernd', art: 'Gefärbtes', zeiten: 'hippie', lage: 1.3, schwach: 'fussball', wink: 'Bernd aus Bochum. Lila Hände, blau-weißer Schal, obwohl es sechsundzwanzig Grad hat.', ja: '„Blau-Weiß! Wo sitzt du im Stadion?“', nein: '„Alter. Das ist Handarbeit. Meine Hände siehst du doch.“', waren: ['hemd-batik', 'hose-elefant', 'poncho', 'pareo'] },
  { kurz: 'h3', ort: 'stadt.hippiemarkt', i: 2, name: 'Leder vom Laufmeter', art: 'Gürtel nach Maß', zeiten: 'hippie', lage: 1.3, schwach: 'menge', wink: 'Er schneidet Gürtel von der Rolle. Je länger, desto besser seine Laune.', ja: '„Drei Gürtel. Du hast eine große Familie oder eine große Hose.“', nein: '„Ein Loch mehr kostet extra.“', waren: ['guertel', 'sandalen', 'portemonnaie'] },
  { kurz: 'h4', ort: 'stadt.hippiemarkt', i: 3, name: 'Traumwerkstatt', art: 'Hängendes', zeiten: 'hippie', lage: 1.3, schwach: 'weg', wink: 'Alles am Stand dreht sich im Wind. Die Verkäuferin dreht sich nach jedem um, der geht.', ja: '„Nicht gehen. Der Traumfänger hat dich schon.“', nein: '„Träume haben keinen Rabatt.“', waren: ['traumfaenger', 'windspiel', 'kranz'] },
  { kurz: 'h5', ort: 'stadt.hippiemarkt', i: 4, name: 'Kräuterfrau', art: 'Seife und Kraut', zeiten: 'hippie', lage: 1.3, schwach: 'hunger', wink: 'Sie isst seit einer Stunde an demselben Apfel und sieht dabei sehr unglücklich aus.', ja: '„Ich will nur noch nach Hause und Nudeln.“', nein: '„Lavendel beruhigt. Riech mal dran. Lange.“', waren: ['seife', 'kraeuter', 'likoer'] },
  { kurz: 'h6', ort: 'stadt.hippiemarkt', i: 5, name: 'Maschenstand', art: 'Gehäkeltes und Geflochtenes', zeiten: 'hippie', lage: 1.3, schwach: 'bar', wink: 'Sie häkelt beim Reden weiter. Das Wechselgeld steckt im Hut, den sie trägt.', ja: '„Bar? Dann nehme ich den Hut ab.“', nein: '„Zähl die Maschen, dann reden wir.“', waren: ['hut-haekel', 'korb', 'papierschirm'] },
  { kurz: 'h7', ort: 'stadt.hippiemarkt', i: 6, name: 'Ton und Tier', art: 'große Keramik', zeiten: 'hippie', lage: 1.3, schwach: 'schmeichel', wink: 'Der Töpfer stellt jedem Tier ein Namensschild hin. Die große Eidechse heißt wie er.', ja: '„Gell? Sie hat meine Augen.“', nein: '„Für den Preis kriegst du ein Bein.“', waren: ['eidechse-riesig', 'schale', 'salzlampe'], suche: 4 },
  { kurz: 'h8', ort: 'stadt.hippiemarkt', i: 7, name: 'Süßer Stand', art: 'Mandeln und Kuchen', zeiten: 'hippie', lage: 1.3, schwach: 'menge', wink: 'Die Tüten gibt es in drei Größen. Die kleine liegt ganz hinten.', ja: '„Drei Tüten. Zwei für jetzt, eine für den Weg zur nächsten.“', nein: '„Zucker ist teuer geworden. Sagt mein Zahnarzt.“', waren: ['mandeln', 'lutscher', 'flao'] },
  { kurz: 'r1', ort: 'stadt.placa-riba', i: 0, name: 'Schattenstand', art: 'Hüte und Fächer am Meer', zeiten: 'riba', lage: 1.6, schwach: 'weg', wink: 'Der Stand steht in der prallen Sonne. Der Verkäufer auch. Er sieht jedem nach, der in den Schatten geht.', ja: '„Bleib! Hier ist es doch auch heiß.“', nein: '„Meerblick ist im Preis.“', waren: ['hut-stroh', 'faecher', 'papierschirm'] },
  { kurz: 'r2', ort: 'stadt.placa-riba', i: 1, name: 'Der Maler an der Riba', art: 'Aquarelle', zeiten: 'riba', lage: 1.6, schwach: 'schmeichel', wink: 'Er malt seit Jahren dasselbe Boot und zeigt jedem das von heute.', ja: '„Das Licht! Sie haben das Licht bemerkt!“', nein: '„Das Boot war früher billiger. Das Wasser nicht.“', waren: ['wackelkarte', 'bild-hafen'] },
  { kurz: 'r3', ort: 'stadt.placa-riba', i: 2, name: 'Muschelfrau', art: 'Muscheln und Sand', zeiten: 'riba', lage: 1.6, schwach: 'bar', wink: 'Sie hat kein Schild, keine Kasse und keine Tüten. Nur eine Schürzentasche, die klimpert.', ja: '„Münzen? Gib her.“', nein: '„Die Muscheln hat das Meer gemacht. Das will auch bezahlt werden.“', waren: ['kette-muschel', 'windspiel', 'sandflasche'] },
  { kurz: 'r4', ort: 'stadt.placa-riba', i: 3, name: 'Mirador-Kiosk', art: 'Andenken mit Aussicht', zeiten: 'riba', lage: 1.9, schwach: 'menge', wink: 'Am Kiosk hängt ein Fernrohr mit Münzeinwurf. Der Magnet daneben kostet mehr als überall sonst.', ja: '„Drei? Dann ist der Blick gratis.“', nein: '„Der Preis steigt mit dem Blick. Schau, wie weit man sieht.“', waren: ['magnet', 'dosenluft', 'thermometer'] },
  { kurz: 'm1', ort: 'stadt.mercat-vell', i: 0, name: 'Obst unter den Säulen', art: 'Obst', zeiten: 'markt', lage: 1.0, schwach: 'menge', wink: 'Die Waage hat nur große Gewichte.', ja: '„Ein Kilo? Zwei. So.“', nein: '„Ein Pfirsich ist kein Einkauf.“', waren: ['pfirsiche', 'melone'] },
  { kurz: 'm2', ort: 'stadt.mercat-vell', i: 1, name: 'Kraut und Oliven', art: 'Kräuter', zeiten: 'markt', lage: 1.0, schwach: 'hunger', wink: 'Der Händler isst seine eigenen Oliven schneller, als er sie verkauft.', ja: '„Nimm, nimm. Ich mach gleich zu und ess den Rest.“', nein: '„Die Oliven sind gezählt. Von mir. Mit dem Mund.“', waren: ['kraeuter', 'oliven', 'salz'] },
  { kurz: 'm3', ort: 'stadt.mercat-vell', i: 4, name: 'Blumen am Mercat', art: 'Blumen', zeiten: 'markt', lage: 1.0, schwach: 'schmeichel', wink: 'Sie sagt jedem Strauß Guten Morgen.', ja: '„Sie hören, dass du nett bist.“', nein: '„Blumen feilschen nicht. Sie welken einfach.“', waren: ['blumen', 'kranz'] },
  { kurz: 'f1', ort: 'stadt.peixateria', i: 0, name: 'Fisch von heute früh', art: 'Fisch', zeiten: 'markt', lage: 1.0, schwach: 'weg', wink: 'Ab elf sieht die Fischfrau öfter auf die Fische als auf die Kunden. Besser werden sie nicht.', ja: '„Geh nicht! Um elf war er noch teurer, um eins ist er Katzenfutter.“', nein: '„Frischer wird er nicht. Billiger auch nicht. Noch nicht.“', waren: ['fisch', 'salz'] },
];
// ---------- der große Laden von innen (Karte stadt-laden, erfunden): Regale mit festen Preisen ----------
export const REGALE = [
  { kurz: 'g1', bereich: 'stadt-laden.regale', at: [5, 6], name: 'Regal „Alles mit Eidechse“', text: 'Eidechsen auf allem. Auch auf Dingen, die keine Eidechse brauchen.', waren: ['magnet', 'eidechse-plastik', 'thermometer', 'lutscher', 'ohrring-eidechse'] },
  { kurz: 'g2', bereich: 'stadt-laden.regale', at: [5, 9], name: 'Regal „Für zu Hause“', text: 'Was hier steht, steht später auf einem Fernseher.', waren: ['schneekugel', 'puppe', 'esel', 'ascher', 'kalender', 'dosenluft', 'sandflasche'] },
  { kurz: 'g3', bereich: 'stadt-laden.mode', at: [17, 6], name: 'Kleiderständer', text: 'Eine Größe für alle. Sie passt keinem.', waren: ['shirt-spruch', 'hut-stroh', 'hose-elefant', 'brille-herz', 'pareo'] },
  { kurz: 'g4', bereich: 'stadt-laden.regale', at: [11, 9], name: 'Flaschenregal', text: 'Unten das Teure, oben das Grüne.', waren: ['likoer', 'absinth', 'oliven'] },
];
export const LAGE_GROSS = 1.0;
