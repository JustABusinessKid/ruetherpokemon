// Ibiza-Welt, Paket „stadtleute“: Die Stadt hat einen Tag. 07 Uhr Lieferanten, Kehrmaschine, Bäcker; vormittags Touristen; Siesta 14 bis 17 Uhr (leere Gassen,
// Schilder an den Ladentüren, Katzen); ab 18 Uhr Flanieren; ab 21 Uhr voll; nach 01 Uhr die Letzten. An Kreuzfahrttagen (hafen-kreuzfahrt) doppelt so voll.
// Hier stehen die Massen ohne eigenes Anliegen, die Frühschicht, die Katzen und die Geräuschkulisse. Wer etwas von der Gruppe will: touristen.js und folgende.
import { ORTE } from '../orte.gen.js';
import { NICHT_IM_PROGRAMM } from '../wege.js';
import { S, B, O, WEG, STADT, SIESTA, KONTROLLE, KREUZ, figur, sammle, wirke } from './hilfe.js';

// Wege durch die Viertel (Orte des Plans; wer keinen Platz nennt, steht irgendwo im Ort): kurze Runden, damit man die Leute gehen und stehen sieht
export const R = Object.fromEntries(Object.entries({
  kai: 'kai-west obelisk anleger hippiemarkt kai-west faehrterminal kai-west yachtsteg-1',
  ost: 'kai-ost laden-19 lokal-04 bar-01 laden-18 kai-ost lokal-03 placa-riba fischerkai',
  marina: 'hippiemarkt laden-05 laden-04 laden-02 laden-07 lokal-10 laden-03 laden-11 laden-01 placa-constitucio mercat-vell laden-08 laden-09 laden-10 laden-06 bar-09',
  markt: 'mercat-vell placa-constitucio peixateria laden-12 lokal-06 laden-13',
  penya: 'sa-penya bar-04 laden-15 laden-16 laden-14 bar-03 lokal-14 bar-11 bar-05',
  west: 'vara-de-rey placa-parc lokal-12 bar-08 vara-de-rey laden-20 lokal-13',
  tor: 'placa-constitucio portal-taules pati-armes placa-vila laden-17 lokal-08 sa-carrossa lokal-09',
  oben: 'placa-vila sa-carrossa rathausplatz kathedralplatz burg carrer-major placa-sol',
  aussicht: 'bastion-santa-llucia bastion-sant-joan kathedralplatz bastion-sant-bernat mauergang es-revelli rathausplatz',
  bars: 'bar-01 bar-04 bar-03 sa-penya bar-05 bar-11 bar-09 bar-02 kai-west bar-08',
}).map(([k, v]) => [k, v.split(' ').map(O)]));

// Was man jeden fragen kann: wo gerade etwas los ist (der Ort steht danach auf dem Plan)
const LOS = [
  [k => k.l.min < 600, 'mercat-vell', 'Am Mercat Vell unter dem Tor. Vor zehn ist der Fisch noch von heute.'],
  [k => k.l.ereignisse.includes(SIESTA), 'sa-penya', 'Jetzt? Nichts. Siesta bis fünf. Nur die Katzen in Sa Penya haben auf.'],
  [k => k.l.min < 840, 'vara-de-rey', 'An der Vara de Rey sitzt ein Zeichner. Der macht aus jedem Gesicht eine Kartoffel. Eine teure.'],
  [k => k.l.min < 1170, 'kathedralplatz', 'Oben an der Kathedrale. Durch das große Tor, die Rampe hoch, dann immer bergauf. Es hört nicht auf.'],
  [k => k.l.min < 1320, 'hippiemarkt', 'Am Hafen bauen sie abends den Markt auf. Und am Obelisken zieht einer Leute mit drei Bechern ab.'],
  [() => true, 'sa-penya', 'Um die Zeit? Sa Penya. Die Gassen hinter dem Ostkai. Man hört es bis hierher.'],
];
export const wasLos = k => LOS.find(z => z[0](k));
export const FRAGEN = { text: 'Wo ist hier gerade was los?', sagt: k => wasLos(k)[2], wirkung: k => wirke({ kennt: O(wasLos(k)[1]) }, k) };

// ---------- Massen: Leute ohne Namen. Jede Sorte hat ihren Tag, ihre Runde und ihre Sätze; zusammen ergeben sie die Kurve des Tages ----------
const SIESTA_SCHATTEN = (ort, teil = 0.12) => [{ von: '14:00', ort, teil, tut: 'sitzt die Siesta im Schatten aus', sag: ['Um die Zeit bewegt sich hier nur der Schatten. Dem laufe ich nach.', 'Alles zu. Sogar der Brunnen sieht aus, als hätte er Pause.', 'Wir sind die Einzigen. Das ist entweder ein Geheimtipp oder ein Fehler.'] }, WEG('14:00')];
const masse = (id, name, n, look, plan, x = {}) => figur({ id: S(id), name, n, look, versatz: 40, verteilt: true, tags: ['stadt-tourist'], wahl: [FRAGEN], sonst: 'Schön hier. Teuer, aber schön.', plan: [WEG('05:30'), ...plan], ...x });
const bummler = [
  masse('bummler', 'Urlauber', 80, {}, [
    { von: '09:40', runde: R.marina, takt: 20, tut: 'bummelt durch die Gassen von La Marina', sag: ['Vier Läden, viermal dasselbe Armband. Jedes ein Unikat.', 'Wir wollten nur gucken. Jetzt haben wir eine Tüte.', 'Hier kostet der Magnet so viel wie zu Hause der Kühlschrank.'] },
    { von: '12:20', runde: R.kai, takt: 20, tut: 'läuft am Kai die Yachten ab', sag: ['Die da hat einen Hubschrauber. Auf dem Boot. Für den Fall, dass das Boot nicht reicht.', 'Wem gehört so was? Und warum nicht mir?'] },
    ...SIESTA_SCHATTEN(O('obelisk')),
    { von: '17:20', runde: R.marina, takt: 20, tut: 'ist nach der Siesta wieder unterwegs', sag: ['Um fünf gehen die Rollläden hoch. Wie im Theater.', 'Jetzt haben wieder alle auf. Und alle dasselbe.'] },
    { von: '19:30', runde: R.kai, takt: 25, tut: 'flaniert am Hafen', sag: ['Abends ist der Kai eine Bühne. Wir sind das Publikum. Die auf den Booten auch.', 'Hier läuft man langsam. Sonst ist man zu schnell fertig.'] },
    { von: '21:30', runde: ['hippiemarkt', 'kai-west', 'hippiemarkt', 'obelisk', 'placa-constitucio'].map(O), takt: 25, tut: 'schiebt sich abends über den Markt am Hafen', sag: ['Um die Zeit ist hier mehr los als bei uns im ganzen Jahr.', 'Handgemacht, sagt sie. Von wessen Hand, sagt sie nicht.'] },
    { von: '00:10', ort: O('kai-west'), teil: 0.2, tut: 'gehört zu den Letzten am Kai', sag: ['Der letzte Bus ist weg. Das wissen wir. Wir stehen trotzdem hier.', 'Ein Taxi kostet jetzt so viel wie der Flug.'] }, WEG('00:10'), WEG('02:30')]),
  masse('bummler-hafen', 'Urlauber', 50, { hut: 'stroh' }, [
    { von: '09:20', runde: R.kai, takt: 20, tut: 'schaut sich den Hafen an', sag: ['Vom Boot aus sieht die Burg aus wie gemalt. Von hier wie Arbeit.', 'Da drüben fährt die Fähre. Da will ich aber nicht hin. Glaube ich.'] },
    { von: '11:30', runde: R.ost, takt: 20, tut: 'läuft den Ostkai hinunter', sag: ['Hier liegen die großen. Die ganz großen liegen draußen und schicken ein Beiboot.', 'Sa Penya fängt gleich dahinter an. Da gehen wir heute Abend hin. Sagt sie.'] },
    ...SIESTA_SCHATTEN(O('placa-riba')),
    { von: '17:40', runde: R.kai, takt: 20, tut: 'ist nach der Siesta wieder am Wasser', sag: ['Das Licht wird jetzt gut. Sagen alle mit Kamera.', 'Noch drei Stunden bis zum Sonnenuntergang. Wir üben schon.'] },
    { von: '20:30', runde: R.ost, takt: 25, tut: 'sucht am Ostkai einen freien Tisch', sag: ['Alles voll. Der Kellner sagt zehn Minuten. Das hat er vor zwanzig gesagt.', 'Wir essen spät. Hier isst man spät. Wir haben Hunger seit sechs.'] },
    { von: '23:40', ort: O('kai-ost'), teil: 0.25, tut: 'gehört zu den Letzten am Kai', sag: ['Auf der Yacht da läuft noch Musik. Wir tun so, als wären wir eingeladen.', 'Nur noch das eine Lied.'] }, WEG('23:40'), WEG('02:30')]),
  masse('bummler-west', 'Urlauber', 36, { brille: true }, [
    { von: '09:10', runde: R.west, takt: 20, tut: 'trinkt sich die Vara de Rey entlang', sag: ['Hier sitzen die Einheimischen. Man erkennt sie daran, dass sie nichts fotografieren.', 'Der Kaffee kostet das Doppelte. Dafür darf man zwei Stunden sitzen.'] },
    { von: '12:00', runde: R.markt, takt: 20, tut: 'schaut auf den alten Markt', sag: ['Tomaten wie früher. Preise wie später.', 'Sie hat Feigen gekauft. Wir haben kein Messer, keinen Teller und kein Zimmer mit Küche.'] },
    ...SIESTA_SCHATTEN(O('placa-parc'), 0.2),
    { von: '17:30', runde: R.west, takt: 20, tut: 'sitzt am späten Nachmittag an der Vara de Rey', sag: ['Um sechs kommt die ganze Stadt hier durch. Man muss nur sitzen bleiben.', 'Die Herren auf der Bank da drüben wissen alles. Fragen Sie die.'] },
    { von: '21:00', runde: [...R.west, O('bar-08'), O('placa-parc')], takt: 25, tut: 'bleibt abends an der Plaça del Parc hängen', sag: ['Hier spielt einer Gitarre. Immer dasselbe Lied. Es ist ein gutes Lied.', 'Noch ein Glas. Der Bus fährt ja noch. Fährt der noch?'] },
    WEG('00:00')]),
  masse('bummler-oben', 'Besucher', 50, { hut: 'kappe' }, [
    { von: '09:50', runde: R.tor, takt: 20, tut: 'steigt durch das Tor nach Dalt Vila', sag: ['Die Rampe sieht kurz aus. Das ist ihr Trick.', 'Durch das Tor sind schon Römer gegangen. Die hatten auch keine Wahl.'] },
    { von: '11:10', runde: R.oben, takt: 20, tut: 'läuft sich in Dalt Vila müde', sag: ['Noch eine Treppe. Die Stadt besteht aus der Antwort auf die Frage „Und dahinter?“', 'Oben ist die Kathedrale. Über der Kathedrale ist die Burg. Über der Burg ist hoffentlich nichts.'] },
    { von: '12:50', runde: R.aussicht, takt: 20, tut: 'steht an einer Brüstung und schaut', sag: ['Von hier sieht man das Hotel. Nein. Doch. Nein.', 'Formentera. Oder eine Wolke. Wir haben beides fotografiert.'] },
    WEG('14:00'),
    { von: '17:40', runde: R.oben, takt: 20, tut: 'ist am Abend noch einmal oben', sag: ['Abends ist es hier leer. Bis auf alle, die das auch gelesen haben.', 'Die Steine sind noch warm. Die Stadt gibt den Tag zurück.'] },
    { von: '19:30', runde: R.aussicht, takt: 25, tut: 'wartet auf dem Bollwerk auf den Sonnenuntergang', sag: ['Gleich. Noch nicht. Gleich.', 'Alle halten das Handy hoch. Die Sonne geht trotzdem unter.'] },
    { von: '21:00', runde: R.tor, takt: 25, tut: 'steigt im Dunkeln wieder hinunter', sag: ['Runter geht es schneller. Sagt das Knie.', 'Auf der Plaça de Vila ist noch ein Tisch frei. Einer.'] },
    WEG('23:30')]),
];
const abends = [
  masse('abend', 'Abendgäste', 150, { kurz: false }, [
    { von: '19:10', runde: R.kai, takt: 25, tut: 'führt die gute Hose am Hafen aus', sag: ['Um die Zeit zieht man sich hier um. Für den Weg von einem Tisch zum anderen.', 'Wir sind zu früh. Vor zehn ist hier Vorprogramm.'] },
    { von: '21:00', runde: R.marina, takt: 25, tut: 'schiebt sich durch die vollen Gassen', sag: ['Um neun ist die ganze Insel in dieser Gasse. Und will entgegenkommen.', 'Halt meine Hand. Nein, die Tasche. Halt die Tasche.', 'Hier hat nachts alles auf, was mittags zu war.'] },
    { von: '23:10', runde: R.bars, takt: 30, tut: 'zieht von Bar zu Bar', sag: ['Die Bar davor war besser. Das sagen wir in jeder.', 'Ein Getränk kostet, was es will. Wir fragen nicht mehr.'] },
    { von: '01:00', ort: O('sa-penya'), teil: 0.18, tut: 'gehört zu den Letzten in Sa Penya', sag: ['Nach eins bleiben nur die, die morgen nichts vorhaben. Oder es vergessen haben.', 'Psst. Hier wohnen Leute. Sagt die Frau am Fenster. Seit einer Stunde.'] }, WEG('01:00'), WEG('03:00')], { tags: ['stadt-tourist', 'stadt-abend'] }),
  masse('nacht', 'Nachtschwärmer', 120, { hemd: '#28282F', kurz: false }, [
    { von: '21:10', runde: R.bars, takt: 30, tut: 'steht mit einem Glas vor einer Tür', sag: ['Drinnen ist es voll. Draußen ist es auch voll. Aber draußen darf man reden.', 'Wir warten auf einen, der einen kennt.'] },
    { von: '23:30', runde: [...R.penya, O('kai-ost')], takt: 30, tut: 'zieht durch Sa Penya', sag: ['Um Mitternacht fängt es an. Sagen die, die um zehn schon da waren.', 'Jede Gasse hat ihre Musik. An den Ecken mischt es sich. Das ist der eigentliche Club.'] },
    { von: '01:00', runde: [O('bar-04'), O('sa-penya'), O('kai-ost')], takt: 30, teil: 0.3, tut: 'gehört zu den Letzten', sag: ['Nach Hause? Das ist eine Frage für morgen.', 'Der mit den Rosen war dreimal da. Beim dritten Mal haben wir eine genommen.'] }, WEG('01:00'), WEG('03:30')], { tags: ['stadt-tourist', 'stadt-abend'] }),
  // Wo es abends am engsten ist: rund um Obelisk, Anleger und Markt (kleine Orte, darum steht man dort Schulter an Schulter)
  masse('gedraenge', 'Abendgäste', 90, { kurz: false, hemd: '#FFFFFF' }, [
    { von: '19:40', runde: ['obelisk', 'anleger', 'hippiemarkt', 'lokal-01', 'lokal-05', 'hippiemarkt', 'bar-09', 'lokal-02', 'bar-02', 'obelisk'].map(O), takt: 20, tut: 'steht im Gedränge am Hafen', sag: ['Hier bleibt man nicht stehen. Hier wird man stehen gelassen.', 'Ich wollte zum Eis. Die Menge wollte zum Obelisken. Wir sind am Obelisken.', 'Passen Sie auf Ihre Tasche auf. Ich passe auf meine auf, seit sie leichter ist.'] },
    { von: '23:50', ort: O('hippiemarkt'), teil: 0.2, tut: 'gehört zu den Letzten am Markt', sag: 'Die bauen ab. Jetzt wird es billiger. Sagt man.' }, WEG('23:50'), WEG('01:30')], { tags: ['stadt-tourist', 'stadt-abend'] }),
  masse('paseo', 'Leute aus der Stadt', 40, { kurz: false }, [
    { von: '08:10', runde: R.markt, takt: 15, tut: 'kauft auf dem Markt ein', als: { hand: 'tasche' }, sag: ['Tomaten, Brot, Fisch. Mehr braucht keiner. Sagen Sie das den Leuten mit den Magneten.', 'Im August kaufe ich um acht. Um zehn gehört die Stadt den Bussen.'] },
    WEG('10:30'),
    { von: '18:10', runde: R.west, takt: 20, tut: 'geht den Abendspaziergang an der Vara de Rey', sag: ['Einmal rauf, einmal runter. Das machen wir hier seit hundert Jahren. Man trifft jeden.', 'Sie sind vom Hotel draußen? Da war ich einmal. Zum Arbeiten.'] },
    { von: '20:40', runde: [O('placa-parc'), O('vara-de-rey'), O('placa-constitucio')], takt: 25, tut: 'steht abends mit Bekannten auf dem Platz', sag: ['Im August sitzen wir hier und zählen Sonnenbrände.', 'Die Stadt ist im Winter schöner. Aber dann sind Sie ja nicht da. Deshalb.'] },
    WEG('23:10')], { tags: ['stadt-einheimisch'], sonst: 'Bon dia.' }),
];
// Kreuzfahrttag: dieselbe Stadt noch einmal obendrauf, alle mit demselben Ziel und derselben Uhrzeit im Kopf (die Gruppen mit Aufkleber stehen in touristen.js)
const AN_LAND = { ereignis: KREUZ };
const landgang = masse('landgang', 'Landgänger', 300, { hut: 'kappe', hemd: '#FFFFFF' }, [
  { von: '09:00', runde: R.kai, takt: 15, wenn: AN_LAND, tut: 'kommt vom Schiff und sucht die Altstadt', sag: ['Wir haben sechs Stunden. Davon gehen zwei für die Schlange drauf.', 'Das Schiff ist das große Weiße. Nein, das größere.'] }, WEG('09:00'),
  { von: '10:00', runde: [...R.marina, ...R.tor], takt: 15, wenn: AN_LAND, tut: 'will in sechs Stunden alles sehen', sag: ['Erst das Tor, dann die Kathedrale, dann ein Magnet. In der Reihenfolge.', 'Gestern Palma, heute das hier, morgen irgendwas mit V.'] }, WEG('10:00'),
  { von: '12:30', runde: [...R.oben, ...R.kai], takt: 15, wenn: AN_LAND, tut: 'läuft mit Blick auf die Uhr durch die Stadt', sag: ['Um fünf legt es ab. Mit oder ohne uns. Das haben sie dreimal gesagt.', 'Siesta? Wir haben keine Zeit für Siesta.'] }, WEG('12:30'),
  { von: '15:30', runde: R.kai, takt: 15, wenn: AN_LAND, tut: 'eilt zurück zum Schiff', sag: ['Alle an Bord um halb fünf. Es ist jetzt … oh.', 'Wir haben die Burg nicht geschafft. Wir haben ein Foto von einem Foto.'] }, WEG('15:30'),
  WEG('17:00')], { versatz: 30, tags: ['stadt-tourist', 'stadt-kreuzfahrer'], sonst: 'Wo geht es zum Schiff?' });

// ---------- Frühschicht: bevor die Busse kommen ----------
const frueh = [
  figur({ id: S('lieferant'), name: 'Lieferant', liefert: true, n: 6, verteilt: true, versatz: 12, tags: ['stadt-einheimisch'], look: { hemd: '#3F8EF5', kurz: false, hand: 'koffer', handFarbe: '#B98A55' }, sonst: 'Keine Zeit.',
    wahl: [{ text: 'Eine Kiste mit anfassen', wenn: { einmal: S('kiste-heute') }, dauert: 6, sagt: 'Die geht ins Lokal an der Ecke. Zweiter Stock gibt es da nicht, keine Angst. Danke. Hier, vom Großmarkt.', wirkung: { einmal: S('kiste-heute'), sats: 60, erholung: -2, merke: { hilfe: '+1' }, sammle: sammle('frueh') } }],
    nah: [{ wenn: { merk: { hilfe: 1 } }, r: 3, sagt: ['Die Träger vom Hotel! Morgen wieder?', 'Na, auch schon wach?'], einmal: 'tag' }, { r: 2.5, sagt: ['Vorsicht, Kiste!', 'Platz da, das ist Eis.'], einmal: 'besuch' }],
    plan: [WEG('05:30'), { von: '06:40', runde: [...R.kai.slice(0, 4), O('lokal-01'), O('lokal-02'), ...R.ost.slice(2, 6), ...R.markt, O('lokal-07'), O('lokal-12')], takt: 9, tut: 'schleppt Kisten in die Lokale', sag: ['Um sieben gehört die Stadt uns. Um zehn den Bussen. Dazwischen muss alles drin sein.', 'Vierzig Kisten Zitronen. Im August pressen die hier eine ganze Plantage aus.', 'Die Gassen sind zu eng für den Wagen. Also bin ich der Wagen.'] }, WEG('09:40')] }),
  figur({ id: S('kehrmaschine'), name: 'Kehrmaschine', bild: B('kehrmaschine'), tags: ['stadt-einheimisch'], zeigName: true, sonst: 'Brrrrmmm.',
    nah: [{ r: 2.2, sagt: 'Brrrrmmm. Pfffft.', einmal: 'besuch', wirkung: { nass: 18, effekt: { art: 'spritzt', farbe: '#9fd0ea', n: 8, r: 2 }, sammle: sammle('frueh') } }],
    wahl: [{ text: 'Dem Fahrer winken', sagt: 'Er winkt zurück und stellt die Düsen an. Aus Höflichkeit.', wirkung: { nass: 10, laune: 2 } }],
    plan: [WEG('05:30'), { von: '06:30', runde: ['kai-west', 'obelisk', 'hippiemarkt', 'placa-constitucio', 'vara-de-rey', 'placa-parc', 'kai-ost', 'placa-riba'].map(O), takt: 11, tut: 'fährt die Nacht von der Straße', sag: ['Jeden Morgen dieselbe Runde. Nachts war hier ein Fest, um acht war hier nie was.', 'Wer davorsteht, wird mitgewaschen.'] }, WEG('08:50')] }),
  figur({ id: S('baeckerjunge'), name: 'Bäckerjunge', liefert: true, zeigName: true, tags: ['stadt-einheimisch'], look: { hemd: '#FFFFFF', hand: 'broetchen' }, sonst: 'Noch warm!',
    wahl: [{ text: 'Zwei warme Brötchen (120 Sats)', kostet: { sats: 120 }, pleite: 'Ohne Sats kein Brot. Im Hotel ist das anders, ich weiß.', sagt: 'Noch warm. Im Hotel kriegen Sie die auch. Um zehn. Kalt.', wirkung: { gib: { 'liegen-broetchen': 2 }, merke: { kunde: '+1' } } },
      { text: 'Hildegard prüft die Kruste', wenn: { team: 'hildegard', einmal: S('kruste') }, sagt: 'Sie klopft auf jedes einzelne. „Das hier.“ Er gibt es ihr umsonst, damit sie aufhört.', wirkung: { einmal: S('kruste'), gib: { 'liegen-broetchen': 1 }, laune: 3 } }],
    nah: [{ wenn: { merk: { kunde: 2 } }, r: 3, sagt: 'Zwei wie immer?', einmal: 'tag' }],
    plan: [WEG('05:30'), { von: '06:10', runde: ['lokal-06', 'placa-constitucio', 'lokal-01', 'kai-west', 'lokal-05', 'lokal-06', 'lokal-12', 'vara-de-rey'].map(O), takt: 12, tut: 'trägt Brot aus', sag: ['Der Ofen läuft seit vier. Ich seit sechs. Um neun läuft keiner mehr.', 'Wer um die Zeit hier ist, hat entweder Arbeit oder die Nacht noch nicht beendet.'] }, WEG('09:00')] }),
];

// ---------- Katzen: Die Stadt gehört ihnen von zwei bis fünf ----------
const FUTTER = S('futter');
const katzen = figur({ id: S('katze'), name: 'Stadtkatze', n: 14, verteilt: true, versatz: 20, bild: B('katze'), tags: ['tier', 'stadt-katze'], sonst: 'Mrrr.',
  nah: [{ wenn: { hat: FUTTER }, r: 5, kommt: true, sagt: 'Miau!', einmal: 'besuch' }, { wenn: { merk: { satt: 3 } }, r: 4, kommt: true, sagt: 'Mrrrau.', einmal: 'besuch' }, { wenn: { nicht: { ereignis: SIESTA } }, r: 2, flieht: 5, einmal: 'besuch' }],
  wahl: [
    { text: 'Füttern', wenn: { hat: FUTTER }, zeige: 'immer', sperre: 'Ohne Futter ist man für eine Stadtkatze Luft. Die Frau mit dem Beutel hat welches.', kostet: { [FUTTER]: 1 }, sagt: 'Sie frisst, ohne aufzusehen. Dann sieht sie auf. Ab jetzt kennt sie euch.', wirkung: { merke: { satt: '+1' }, laune: 4, sammle: sammle('katze') } },
    { text: 'Hildegard hat noch Wurst vom Frühstück', wenn: { team: 'hildegard', einmal: S('wurst') }, sagt: 'Aus der Handtasche, in einer Serviette vom Hotel. Fünf Katzen kommen aus Richtungen, in denen vorher keine Gasse war.', wirkung: { einmal: S('wurst'), merke: { satt: '+2' }, laune: 5, sammle: sammle('katze'), effekt: { art: 'steigt', was: 'herz', n: 3 } } },
    { text: 'Streicheln', chance: { basis: 0.4 }, gut: { sagt: 'Sie lässt es zu. Genau dreimal.', wirkung: { laune: 3 } }, schlecht: { sagt: 'Sie sieht die Hand an. Die Hand geht wieder weg.', wirkung: { laune: -1 } } }],
  plan: [{ von: '05:30', ort: 'stadt', platz: 'stadtkatze', tut: 'sitzt auf ihrer Mauer', sag: 'Mrr.' },
    { von: '07:00', ort: O('sa-penya'), teil: 0.6, tut: 'wartet in Sa Penya auf die Frau mit dem Beutel', sag: 'Miau. Miau. MIAU.' }, { von: '07:00', ort: 'stadt', platz: 'stadtkatze', tut: 'sitzt auf ihrer Mauer', sag: 'Mrr.' },
    { von: '08:30', ort: 'stadt', platz: 'stadtkatze', tut: 'putzt sich in der Morgensonne', sag: 'Sie putzt eine Pfote und sieht euch dabei an. Es ist kein freundlicher Blick. Es ist ein Blick.' },
    { von: '14:00', runde: [...R.marina.slice(1, 9), ...R.penya], takt: 45, tut: 'liegt mitten in der leeren Gasse', sag: ['Von zwei bis fünf liegt sie hier. Wer vorbeiwill, geht außen herum.', 'Sie macht ein Auge auf. Es reicht ihr.'] },
    { von: '17:00', ort: 'stadt', platz: 'stadtkatze', tut: 'sitzt auf ihrer Mauer', sag: 'Mrr.' },
    { von: '19:00', ort: O('sa-penya'), teil: 0.6, tut: 'wartet in Sa Penya auf die Frau mit dem Beutel', sag: 'Miau. Miau. MIAU.' }, { von: '19:00', ort: 'stadt', platz: 'stadtkatze', tut: 'sitzt auf ihrer Mauer', sag: 'Mrr.' },
    { von: '20:30', runde: [O('burg'), O('sa-penya'), O('fischerkai'), O('peixateria'), O('placa-riba')], takt: 60, tut: 'ist nachts unterwegs', sag: 'Nachts sind sie zu zwölft und wissen genau, wo ihr wohnt.' }] });

// ---------- Siesta: an jeder Ladentür ein Schild ----------
const schilder = Object.entries(ORTE).filter(([id, o]) => id.startsWith('stadt.laden-') && o.spots?.tuer?.length).map(([id], i) => ({ id: S(`zu-${id.slice(12)}`), ort: id, platz: 'tuer', name: 'Schild an der Tür', klein: true, ohneMerk: true, wenn: { ereignis: SIESTA }, zeichne: { form: 'schild', farbe: '#F4E8C8' },
  tun: { sagt: ['„Siesta. Um fünf wieder da.“ Darunter, mit Kugelschreiber: „Vielleicht.“', '„Geschlossen bis 17 Uhr.“ Drinnen läuft ein Ventilator für niemanden.', '„Tancat.“ Mehr steht da nicht. Mehr muss da nicht stehen.'][i % 3] } }));

// Die Kontrolle ist kein Programmpunkt: Sie steht nicht im Tagesprogramm (weder im Hotel noch in der Stadt). Wer die Zeiten wissen will, fragt einen Händler
NICHT_IM_PROGRAMM.add(KONTROLLE);

const KLANG_STADT = [
  { wenn: { ereignis: SIESTA }, rauschen: { laut: 0.1, hoch: 3800, welle: 5 } },                                      // Zikaden, sonst nichts
  { wenn: { zeit: ['21:00', '01:00'] }, rauschen: { laut: 0.5, tief: 1500, welle: 0.4 } },                             // die volle Stadt
  { wenn: { zeit: ['01:00', '05:00'] }, rauschen: { laut: 0.12, tief: 500 } },
  { wenn: { zeit: ['05:30', '09:00'] }, rauschen: { laut: 0.15, tief: 900 } },
  { rauschen: { laut: 0.3, tief: 1300, welle: 0.3 } }];

export default {
  figuren: [...bummler, ...abends, landgang, ...frueh, katzen],
  punkte: schilder,
  orte: { stadt: { klang: KLANG_STADT } },
  ereignisse: [
    { id: SIESTA, name: 'Siesta in der Stadt', um: '14:00', dauer: 180, still: true, ort: O('sa-penya'),
      wirkung: [{ wenn: STADT, wirkung: { sagt: 'Zwei Uhr. Die Rollläden gehen herunter, die Gassen leeren sich. Bis fünf gehört die Stadt den Katzen.', tagebuch: 'Siesta in der Stadt erwischt. Zwei bis fünf: alles zu, alles still.', sammle: sammle('siesta') } }] },
    { id: KONTROLLE, name: 'Die Streife am Kai', um: ['11:40', '18:40', '22:10'], dauer: 20, still: true, ort: O('kai-west'),
      wirkung: [{ wenn: { ort: [O('kai-west'), O('vara-de-rey'), O('kai-ost')] }, wirkung: { sagt: 'Ein Pfiff. Die Händler raffen ihre Decken an allen vier Ecken zusammen und sind weg, bevor die Streife um die Ecke biegt.', sammle: sammle('pfiff') } }] },
  ],
  dinge: { [FUTTER]: { name: 'Beutel Katzenfutter', text: 'Trockenfutter von Tante Pepita. Jede Stadtkatze riecht es durch die Tasche.', stapel: 6, bild: B('d-futter') } },
  daten: [{ kennt: O('sa-penya') }],
};
export { FUTTER };
