// Ibiza-Welt, Paket „gaeste“, Punkt 3: das Personal. Kellner, Barkeeper, Köche, Putzkolonne, Poolboys, Rezeption, Pagen, Security,
// dazu Wäscherei, Gärtner, Techniker, Lieferanten und Rettungsschwimmer. Jede Rolle hat Schicht, Runde und Pause (Personalraum,
// Anlieferung), tut sichtbar etwas und reagiert auf die Gruppe: Kleidung, Zustand, Ruf im Kreis personal, Trinkgeld.
// Mit jedem kann man reden und handeln (fragen, beschweren, bestechen, sich etwas zeigen lassen); die Folgen wirken später.
// Gleiche Rollen teilen ihr Gedächtnis unter der Kennung der Hauptfigur (gaeste-kellner, gaeste-putzkolonne …).
import { figur, wetter, bei, WEG, heute } from './bau.js';
import { offen, minuten, hhmm } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { heuteText } from './programm.js';
import { tuecher } from './englaender.js';

const alarm = (ort, tut, sag) => ({ wenn: { ereignis: 'weltlauf-feueralarm' }, ort, tut, sag });
const UMZ = von => ({ von, ort: 'personal.personalraum', platz: 'spind', tut: 'zieht sich im Personalraum um', sag: ['Fünf Minuten. Dann bin ich wieder der Freundliche.', 'Im Spind hängt das Lächeln. Das ziehe ich gleich an.'] });
const PAUSE = von => ({ von, ort: 'personal.personalraum', platz: 'sitz', als: { hand: 'glas' }, tut: 'macht Pause im Personalraum', sag: ['Pause. Zwanzig Minuten, in denen keiner „Entschuldigung“ ruft.', 'Hier hinten gibt es den guten Kaffee. Sag es keinem.'] });
const LUFT = von => ({ von, ort: 'personal.anlieferung', tut: 'schnappt an der Anlieferung Luft', sag: ['Hier draußen hört man keine Bestellungen. Nur die Katzen.', 'Die Katze kriegt die Reste. Offiziell gibt es keine Katze.'] });
const trinkgeld = (haupt, sagt, n = 100, ruf = 1) => ({ text: `Trinkgeld geben (${n} Sats)`, kostet: { sats: n }, pleite: 'Dafür reichen die Sats nicht.', zeige: 'immer', sagt,
  wirkung: { ruf: { personal: ruf }, zaehle: 'trinkgeld', merkeBei: { [haupt]: { tip: '+1' } }, laune: 1 } });
const blume = haupt => ({ text: 'Die Hibiskusblüte überreichen', wenn: { hat: 'gaeste-blume' }, kostet: { 'gaeste-blume': 1 }, sagt: ['Für mich? Die stelle ich in ein Glas. Gracias.', 'Eine Blume! Im Dienst! Das hat seit 2019 keiner gemacht.'], wirkung: { ruf: { personal: 2 }, merkeBei: { [haupt]: { blume: '+1' } }, effekt: { art: 'steigt', was: 'herz' } } });
const gruss = k => (k.l.min < 720 ? 'Buenos días!' : k.l.min < 1200 ? 'Hola!' : 'Buenas noches.');

// ================= Kellner =================
const KE = 'gaeste-kellner';
const LOKALE = [['la-sal', 'La Sal'], ['sa-prunera', 'Sa Prunera'], ['portofino', 'Portofino am Strand'], ['dona-palazzo', 'La Doña und Il Palazzo'], ['first-wine', 'First und Wine'], ['nassau', 'Nassau'], ['beachouse', 'Beachouse']];
const woEssen = k => { const da = LOKALE.filter(([o]) => offen(o, k)).map(([, n]) => n); return da.length ? `Offen ist gerade: ${da.join(', ')}. Wer zuerst kommt, sitzt am Fenster.` : 'Gerade hat alles zu. An den Bars gibt es Nüsse. Die zählen als Mahlzeit, sagen die Engländer.'; };
const K_WAHL = [
  trinkgeld(KE, ['Gracias. Das merkt man sich hier.', 'Sehr freundlich. Ab jetzt sehe ich Sie zuerst.', 'Danke! Davon erzähle ich in der Küche.']),
  { text: 'Wo gibt es jetzt etwas zu essen?', sagt: woEssen },
  { text: 'Ein Glas Wasser, bitte', wenn: { zustand: ['verkatert', 'betrunken', 'angeheitert', 'sonnenbrand'], einmal: 'gaeste-wasser-heute' }, sagt: 'Kommt sofort. Groß, still, mit Eis. Sie sehen aus, als bräuchten Sie zwei.', wirkung: { kater: -12, pegel: -6, einmal: 'gaeste-wasser-heute', merkeBei: { [KE]: { wasser: '+1' } } } },
  { text: 'Beschweren: Reihe eins ist seit sechs belegt', wenn: { einmal: 'gaeste-beschwerde-heute' }, wirkung: { einmal: 'gaeste-beschwerde-heute' }, chance: { basis: 0.3, ruf: { personal: 0.04 }, zustand: { betrunken: -0.25, voll: -0.4 }, traegt: { schick: 0.15 } },
    gut: { sagt: 'Ich sage dem Poolboy Bescheid. Morgen früh räumt er zwei ab. Von mir haben Sie das nicht.', wirkung: { flag: { 'gaeste-liege-deal': 'poolboy' }, merkeBei: { [KE]: { beschwerde: '+1' } } } },
    schlecht: { sagt: 'Die Herrschaften haben all inclusive. Wie Sie. Das schließt Liegen ein.', wirkung: { laune: -2, merkeBei: { [KE]: { noergler: '+1' } } } } },
  { text: 'Wie trägt man fünf Teller?', wenn: { einmal: 'gaeste-teller-heute' }, wirkung: { einmal: 'gaeste-teller-heute' }, chance: { basis: 0.4, ruf: { personal: 0.02 }, zustand: { betrunken: -0.3, voll: -0.5, 'gaeste-beschwingt': 0.1 } },
    gut: { sagt: 'Drei auf den Unterarm, zwei in die Hand. Sie haben Talent. Wollen Sie anfangen?', wirkung: { laune: 5, ruf: { personal: 1 }, merkeBei: { [KE]: { teller: '+1' } }, tagebuch: 'Fünf Teller getragen. Der Kellner hat einen Job angeboten.' } },
    schlecht: { sagt: 'Das waren fünf Teller.', wirkung: { effekt: { art: 'fliegt', was: 'teller', farbe: '#FFFFFF', n: 5, pfuetze: false, ton: 'glas' }, ruf: { personal: -1 }, laune: -3, zustand: { 'gaeste-blamiert': 45 }, tagebuch: 'Fünf Teller fallen gelassen. Das ganze Restaurant hat geklatscht.' } } },
];
const K_VOR = [
  { id: 'voll', wenn: { zustand: 'voll' }, sagt: 'Für Sie gibt es heute nur noch Wasser. Anweisung von mir.', wahl: [
    { text: 'Dann eben Wasser', sagt: 'Groß. Still. Auf einen Zug. So.', wirkung: { pegel: -8, kater: -5, merkeBei: { [KE]: { wasser: '+1' } } } },
    { text: 'Ich bin völlig klar.', chance: { basis: 0.08, ruf: { personal: 0.01 } }, gut: { sagt: 'Wenn Sie den Satz noch einmal so sauber hinkriegen: bitte.', wirkung: { laune: 2 } }, schlecht: { sagt: 'Sie reden mit der Palme. Ich stehe hier.', wirkung: { ruf: { personal: -1 }, laune: -2 } } }] },
  { id: 'unten', wenn: { ruf: { personal: { bis: -8 } } }, sagt: ['Sie schon wieder. Ich komme gleich. Also nicht jetzt.', 'Für Sie habe ich einen schönen Tisch. Neben der Küchentür.'], wahl: [
    { text: 'Entschuldigung. Für die Kaffeekasse (300 Sats)', kostet: { sats: 300 }, pleite: 'Dafür reichen die Sats nicht.', zeige: 'immer', sagt: 'Schwamm drüber. Aber ich habe ein gutes Gedächtnis.', wirkung: { ruf: { personal: 4 }, zaehle: 'trinkgeld' } },
    { text: 'Schon gut.' }] },
  { id: 'stamm', wenn: { zaehler: { trinkgeld: 5 } }, einmal: 'tag', sagt: ['Ah, Zimmer 3102! Für Sie ist immer ein Tisch frei.', 'Der Herr mit dem Trinkgeld! Was darf es sein?'], wirkung: { laune: 3 }, wahl: K_WAHL },
  { id: 'kittel', wenn: { traegt: { tag: 'kittel' } }, einmal: 'tag', sagt: 'Neu hier? Tisch zwölf wartet auf sein Wasser. Hopp.', wirkung: { laune: 1 }, wahl: K_WAHL },
];
const K_NAH = [
  { wenn: { hat: 'liegen-broetchen', bei: ['la-sal', 'sa-prunera', 'la-sal-terrasse'] }, r: 3, sagt: 'Die Brötchen bleiben hier. Ich habe nichts gesehen. Noch.' },
  { wenn: { zustand: 'nass' }, r: 3, sagt: 'So tropfnass bitte nicht an die Tische.' },
  { wenn: { zustand: 'gaeste-blamiert' }, r: 3, sagt: 'Der mit den Tellern! Keine Sorge, wir haben noch welche.' },
  { wenn: { traegt: { tag: 'schick' } }, r: 3, sagt: 'Sehr elegant. Für Sie den Tisch am Fenster.', wirkung: { laune: 1 } },
  { wenn: { zustand: 'hungrig' }, r: 3, sagt: 'Sie sehen hungrig aus. Das Buffet ist groß. Da drüben.' },
  { wenn: { zaehler: { trinkgeld: 3 } }, r: 3, sagt: 'Guten Tag! Schön, Sie zu sehen.', einmal: 'tag' },
  { r: 2.5, sagt: gruss, einmal: 'tag' }];
const K_PLAUSCH = [['Tisch neun will die Rechnung.', 'Wir haben keine Rechnungen.', 'Sag du es ihm.'], ['Wie viele noch?', 'Zweihundert Gedecke.', 'Und danach?', 'Abendessen.'], ['Wer hat die Fünf?', 'Die Fünf ist seit Dienstag beleidigt.'],
  { wenn: { ereignis: 'gastro-tor' }, zeilen: ['Tor.', 'Ich hole den Wischer.'] }, { wenn: { wetter: 'regen' }, zeilen: ['Alle kommen rein.', 'Alle. Gleichzeitig. Nass.'] }];
const kellner = (id, n, x) => figur({ id, name: 'Kellner', n, versatz: x.versatz ?? 10, tags: ['personal', 'kellner'], look: { hemd: '#28282F', hose: '#28282F', kurz: false, hand: 'tablett', hut: '', ...x.look }, vor: K_VOR, wahl: K_WAHL, nah: K_NAH, plausch: K_PLAUSCH, sonst: 'Sofort.',
  ueberall: [alarm(x.sammel || 'vorfahrt-palace', 'zählt beim Feueralarm die Gäste durch', ['Zweihundertvierzig. Einer fehlt. Der sitzt noch am Buffet, wetten.', 'Bitte Ruhe bewahren. Und die Teller stehen lassen. Die TELLER stehen lassen.']), ...(x.ueberall || [])], plan: x.plan });
// Teildienst im Restaurant: Frühstück, mittags draußen, Zimmerstunde, Abendessen
const teildienst = R => [
  WEG('05:30'), UMZ('06:10'),
  { von: '06:30', ort: R.saal, als: { hand: 'teller' }, tut: 'deckt die Tische fürs Frühstück', sag: ['Zweihundertsechzig Plätze. Messer rechts. Jeden Morgen.', 'Um sieben stehen sie draußen. Um eine Minute nach sieben stehen sie hier.'] },
  ...wetter('07:00', { runde: R.runde, takt: 12, tut: 'serviert beim Frühstück', sag: R.frueh }, { runde: R.runde.slice(0, 3), takt: 12, tut: 'serviert beim Frühstück', sag: R.frueh }),
  { von: '10:30', ort: R.buffet, als: { hand: 'teller' }, tut: 'räumt das Frühstücksbuffet ab', sag: ['Um halb elf ist Schluss. Um zwanzig nach kommen die meisten.', 'Das Rührei geht zurück. Es war tapfer.'] },
  PAUSE('11:15'),
  ...wetter('12:00', { runde: R.mittag, takt: 15, tut: 'sammelt mittags Gläser ein', sag: R.mittags }, { ort: R.regen, tut: 'serviert bei Regen drinnen', sag: 'Bei Regen sitzen alle hier. Alle wollen dasselbe: den Tisch, der schon besetzt ist.' }),
  LUFT('15:00'), WEG('15:20'), UMZ('17:50'),
  { von: '18:10', ort: R.saal, als: { hand: 'teller' }, tut: 'deckt für das Abendessen ein', sag: ['Abends kommen Stoffservietten. Die falte ich. Dreihundert Stück.', 'Lange Hose ab halb sieben. Ich kontrolliere das nicht. Ich gucke nur.'] },
  ...wetter('18:30', { runde: R.runde, takt: 12, tut: 'serviert das Abendessen', sag: R.abends }, { runde: R.runde.slice(0, 3), takt: 12, tut: 'serviert das Abendessen', sag: R.abends }),
  { von: '21:45', ort: R.saal, tut: 'stellt die Stühle hoch', sag: ['Feierabend ist, wenn der letzte Stuhl oben ist. Der letzte Gast sitzt noch drauf.', 'Morgen um sechs dasselbe. Ich freue mich. Das ist mein Freugesicht.'] },
  UMZ('22:20'), WEG('22:35'),
];
const jeOrt = (orte, texte) => Object.fromEntries(orte.map((o, i) => [o, texte[i]]));
const LASAL = ['la-sal.tische-west', 'la-sal.tische-ost', 'la-sal.tische-fenster', 'la-sal-terrasse'], PRUNERA = ['sa-prunera.tische-nord', 'sa-prunera.tische-ost', 'sa-prunera.tische-west', 'sa-figuera'];
const KELLNER = [
  kellner(KE, 5, { plan: teildienst({ saal: 'la-sal', buffet: 'la-sal.buffet', regen: 'lobby-palace.salinas', runde: LASAL, mittag: ['la-sal-terrasse', 'pool-palace', 'bossa'],
    frueh: jeOrt(LASAL, ['Tisch vier will noch Kaffee. Tisch vier will immer noch Kaffee.', 'Hier sitzen die Frühaufsteher. Seit sieben fertig, bleiben bis zehn.', 'Die Fensterplätze sind seit Montag vergeben. Fragen Sie nicht, an wen.', 'Draußen fliegen die Servietten weg. Ich sammle sie seit acht Jahren ein.']),
    mittags: { 'la-sal-terrasse': 'Mittags sitzen hier die mit dem Sonnenbrand von gestern. Im Schatten. Zu spät.', 'pool-palace': 'Zwölf Gläser auf einem Tablett. Am Pool. Barfuß. Das ist mein Sport.', bossa: 'Die Poolbar gibt mir die Gläser zurück, die ich ihr vorhin gebracht habe.' },
    abends: jeOrt(LASAL, ['Der Herr an der Wand bestellt jeden Abend „wie gestern“. Ich weiß nicht mehr, was gestern war.', 'Abends wird hier Wein getrunken. Viel. Ich sage nichts, ich schenke nach.', 'Am Fenster sieht man den Sonnenuntergang. Deshalb isst dort keiner auf.', 'Auf der Terrasse brennen Kerzen. Die Mücken finden das auch romantisch.']) }) }),
  kellner(`${KE}-wi`, 5, { sammel: 'vorfahrt-white-island', plan: teildienst({ saal: 'sa-prunera', buffet: 'sa-prunera.buffet', regen: 'savina.savina', runde: PRUNERA, mittag: ['sa-figuera', 'pool-white-island', 'olivera'],
    frueh: jeOrt(PRUNERA, ['Im Nordteil ist es kühler. Deshalb sitzen hier die, die schon rot sind.', 'Am Weinregal wird morgens Saft getrunken. Mit Blick aufs Weinregal.', 'Die Familie am Westfenster braucht jeden Morgen einen Lappen. Und einen zweiten.', 'Unter dem Feigenbaum fällt alle zehn Minuten eine Feige. Auf den Kaffee. Immer.']),
    mittags: { 'sa-figuera': 'Mittags will jeder unter den Feigenbaum. Der Baum hat vier Tische.', 'pool-white-island': 'Ich bringe Wasser an die Liegen. Bestellt wird dann doch der mit dem Schirmchen.', olivera: 'An der Olivera stehen die Engländer von drüben. Die von hier. Es gibt zwei Sorten.' },
    abends: jeOrt(PRUNERA, ['Abends ist der Nordteil der ruhige. Bis die Kinder kommen.', 'Am Weinregal fragen alle, ob das Deko ist. Es ist Deko. Die echten sind hinten.', 'Der Tisch im Westen will getrennte Rechnungen. Es gibt keine Rechnungen. Jeden Abend.', 'Unter dem Feigenbaum wird es abends kühl. Dann wollen alle rein. Gleichzeitig.']) }) }),
  kellner(`${KE}-pool`, 3, { plan: [WEG('05:30'), UMZ('09:40'),
    ...wetter('10:00', { runde: ['pool-palace', 'bossa', 'kinderpool-palace', 'pool-ovalada', 'shake-it'], takt: 15, tut: 'bringt Getränke an die Liegen', sag: { 'pool-palace': 'Reihe eins bestellt nichts. In Reihe eins liegen nur Handtücher.', bossa: 'Ich hole hier ab und laufe los. Wenn ich ankomme, ist das Eis weg.', 'kinderpool-palace': 'Am Kinderbecken gibt es Saft. Die Eltern bestellen Saft mit etwas drin.', 'pool-ovalada': 'Am ovalen Pool liegen die Ruhigen. Die winken nur mit zwei Fingern.', 'shake-it': 'Die Shake-it-Bar macht Eimer. Mit Strohhalmen. Ich trage sie nicht, ich bewache sie.' } },
      { runde: ['lobby-palace.salinas', 'lobby-palace.sitzgruppe'], takt: 20, tut: 'serviert bei Regen in der Lobby', sag: { 'lobby-palace.salinas': 'Bei Regen ist die Halle der Pool. Nur ohne Wasser. Meistens.', 'lobby-palace.sitzgruppe': 'In der Sitzgruppe warten sie auf Sonne. Mit Getränk wartet es sich besser.' } }),
    PAUSE('13:30'),
    ...wetter('14:00', { runde: ['pool-ovalada', 'shake-it', 'pool-palace', 'bossa'], takt: 15, tut: 'sammelt am Pool Gläser ein', sag: { 'pool-ovalada': 'Nachmittags stehen die Gläser unter den Liegen. Ich finde sie mit den Zehen.', 'shake-it': 'Vier Eimer zurück. Einer fehlt. Einer fehlt immer.', 'pool-palace': 'Ab drei liegen in Reihe eins auch Menschen. Rote.', bossa: 'Die Poolbar hat seit zwölf dieselben Gäste. Sie stehen nur anders.' } },
      { ort: 'lobby-palace.salinas', tut: 'wischt in der Halle Regenpfützen weg', sag: 'Jeder kommt nass rein und bleibt in der Tür stehen. In MEINER Tür.' }),
    { von: '18:30', ort: 'bossa', tut: 'rechnet an der Poolbar die Gläser ab', sag: 'Zweihundert raus, hundertvierzig zurück. Der Rest liegt im Pool. Oder im Koffer.' },
    UMZ('18:50'), WEG('19:05')] }),
  kellner(`${KE}-salinas`, 3, { versatz: 15, plan: [WEG('05:30'), UMZ('08:40'),
    { von: '09:00', runde: ['lobby-palace.salinas', 'lobby-palace.sitzgruppe', 'lobby-palace.lounge'], takt: 15, tut: 'serviert vormittags in der Halle', sag: { 'lobby-palace.salinas': 'Vormittags sitzen hier die mit den Laptops. Die bestellen einen Kaffee für vier Stunden.', 'lobby-palace.sitzgruppe': 'In der Sitzgruppe wartet immer jemand auf ein Zimmer. Ich bringe Saft. Das hilft.', 'lobby-palace.lounge': 'In der Lounge liest man. Ich stelle das Glas leise hin. Das ist eine Kunst.' } },
    PAUSE('12:30'),
    { von: '13:00', runde: ['lobby-palace.salinas', 'lobby-palace.lounge', 'lobby-palace.sitzgruppe'], takt: 15, tut: 'serviert zur Siesta Kaffee', sag: { 'lobby-palace.salinas': 'Zur Siesta ist es hier still. Man hört die Klimaanlage. Und den einen, der telefoniert.', 'lobby-palace.lounge': 'Auf dem Sofa schläft einer. Ich habe ihm eine Serviette aufgelegt. Als Decke.', 'lobby-palace.sitzgruppe': 'Die Neuen sitzen hier mit ihren Koffern. Die Abreisenden auch. Man erkennt sie an der Farbe.' } },
    { von: '16:45', ort: 'lobby-palace.bar', tut: 'übergibt an die Spätschicht', sag: 'Tisch sechs hat einen Deckel. Tisch neun schläft. Der Rest ist deins.' },
    UMZ('17:05'), WEG('17:20')] }),
  kellner(`${KE}-spaet`, 4, { versatz: 15, plan: [WEG('05:30'), UMZ('16:25'),
    { von: '16:45', ort: 'lobby-palace.bar', tut: 'übernimmt die Spätschicht', sag: 'Tisch sechs, Tisch neun, alles klar. Wo ist der Korkenzieher? Er ist nie da, wo er war.' },
    ...wetter('17:10', { runde: ['lobby-palace.salinas', 'gavina', 'xtra-time-terrasse', 'lobby-palace.lounge'], takt: 15, tut: 'serviert am Abend', sag: { 'lobby-palace.salinas': 'Abends spielt hier einer Klavier. Er kann vier Lieder. Sehr gut kann er die.', gavina: 'An der Gavina sitzt man vor der Show. Und nach der Show. Und statt der Show.', 'xtra-time-terrasse': 'Auf der Terrasse wird vorgeglüht. Ich bringe nur noch die großen Gläser.', 'lobby-palace.lounge': 'In der Lounge will man Ruhe. Zwanzig Meter weiter singt England.' } },
      { runde: ['lobby-palace.salinas', 'lobby-palace.lounge', 'lobby-palace.sitzgruppe'], takt: 15, tut: 'serviert am Regenabend in der Halle', sag: { 'lobby-palace.salinas': 'Bei Regen ist die Halle voll. Jeder Stuhl. Auch die kaputten.', 'lobby-palace.lounge': 'Auf dem Sofa sitzen sie zu sechst. Es ist ein Zweisitzer.', 'lobby-palace.sitzgruppe': 'Die Sitzgruppe ist jetzt Bar. Die Rezeption guckt schon.' } }),
    PAUSE('20:30'),
    { von: '21:00', runde: ['lobby-palace.salinas', 'lobby-palace.lounge', 'lobby-palace.bar'], takt: 15, tut: 'serviert bis in die Nacht', sag: { 'lobby-palace.salinas': 'Nach zehn bestellen alle „einen letzten“. Ich zähle mit. Rekord sind elf.', 'lobby-palace.lounge': 'Um Mitternacht liegt hier immer ein Schuh. Einer. Nie zwei.', 'lobby-palace.bar': 'An der Bar wird jetzt philosophiert. Thema seit einer Stunde: Handtücher.' } }] }),
  kellner(`${KE}-xtra`, 3, { versatz: 15, ueberall: [{ wenn: { ereignis: 'gastro-tor' }, ort: 'xtra-time.bank', als: { hand: 'eimer' }, tut: 'wischt nach dem Tor das Bier auf', sag: ['Jedes Tor ein Eimer. Bei Verlängerung nehme ich den Schlauch.', 'Ich habe das Bier gebracht. Jetzt wische ich es auf. Kreislauf.'] }],
    plan: [WEG('05:30'), UMZ('11:10'),
      { von: '11:30', runde: ['xtra-time.tische', 'xtra-time.nischen', 'xtra-time.lounge'], takt: 20, tut: 'serviert mittags in der Sportsbar', sag: { 'xtra-time.tische': 'Mittags läuft hier die Wiederholung von gestern. Die gucken sie trotzdem.', 'xtra-time.nischen': 'In den Nischen sitzen die, die gestern hier saßen. Ich glaube, sie waren nicht weg.', 'xtra-time.lounge': 'In der Lounge laufen Nachrichten. Ohne Ton. Keiner will es so genau wissen.' } },
      PAUSE('15:00'),
      { von: '15:30', runde: ['xtra-time.tische', 'xtra-time-terrasse', 'xtra-time.billard'], takt: 20, tut: 'serviert nachmittags Bier', sag: { 'xtra-time.tische': 'Um vier bestellen sie Kaffee. Einer. Die anderen lachen ihn aus.', 'xtra-time-terrasse': 'Draußen sitzen die, die drinnen nicht mehr sitzen können.', 'xtra-time.billard': 'Am Billardtisch stelle ich nichts mehr ab. Der Tisch war mal grün.' } },
      { von: '19:30', runde: ['xtra-time.bank', 'xtra-time.tische', 'xtra-time.nischen'], takt: 12, tut: 'serviert während des Spiels', sag: { 'xtra-time.bank': 'Vor den Bildschirmen gehe ich nur geduckt. Wer im Bild steht, hört es.', 'xtra-time.tische': 'Bestellt wird mit Fingern. Vier heißt vier. Faust heißt alle.', 'xtra-time.nischen': 'Die Nischen singen. Jede ein anderes Lied.' } },
      { von: '22:30', ort: 'xtra-time', tut: 'räumt die Sportsbar auf', sag: 'Hundertzwanzig Gläser, ein Schal, ein Gebiss. Normaler Abend.' }] }),
  kellner(`${KE}-strand`, 3, { plan: [WEG('05:30'), UMZ('11:40'),
    ...wetter('12:00', { runde: ['portofino.pergola', 'portofino-terrasse', 'portofino.halle'], takt: 15, tut: 'serviert mittags am Strand', sag: { 'portofino.pergola': 'Unter der Pergola weht es. Die Karte beschwere ich mit dem Salzstreuer.', 'portofino-terrasse': 'Auf der Terrasse sitzen sie in Badehose. Das ist hier Abendgarderobe.', 'portofino.halle': 'Drinnen hängen Sessel von der Decke. Jeden Tag bleibt einer drin stecken.' } },
      { runde: ['portofino.halle', 'portofino.pergola'], takt: 20, tut: 'serviert bei Regen mit Meerblick', sag: { 'portofino.halle': 'Bei Regen gucken alle aufs Meer, als käme da was.', 'portofino.pergola': 'Die Pergola tropft an drei Stellen. Ich stelle Gläser drunter. Die sind dann voll.' } }),
    PAUSE('16:00'),
    { von: '18:30', runde: ['portofino.pergola', 'portofino.halle', 'portofino-terrasse'], takt: 15, tut: 'serviert abends Burger und Fisch', sag: { 'portofino.pergola': 'Abends wollen alle den Tisch ganz vorn. Da ist es am lautesten. Wegen der Wellen. Und der Engländer.', 'portofino.halle': 'Sieben Burger für einen Tisch. Und sieben für einen, der nicht da ist.', 'portofino-terrasse': 'Die Möwen kennen die Uhrzeit. Um halb acht sitzen sie auf dem Geländer.' } },
    UMZ('22:00'), WEG('22:15')] }),
  kellner(`${KE}-fein`, 4, { look: { hemd: '#FFFFFF' }, plan: [WEG('05:30'), UMZ('17:10'),
    { von: '17:30', ort: 'dona-palazzo.bar', als: { hand: 'glas' }, tut: 'poliert Gläser gegen das Licht', sag: ['Jedes Glas gegen das Licht. Hier wird à la carte gegessen. Hier sieht man Fingerabdrücke.', 'Um halb sieben kommt der Erste. In kurzer Hose. Jeden Abend kommt einer in kurzer Hose.'] },
    ...wetter('18:30', { runde: ['dona-palazzo.la-dona-a', 'dona-palazzo.il-palazzo-saal', 'il-palazzo-terrasse', 'dona-palazzo.la-dona-b'], takt: 15, tut: 'serviert à la carte', sag: { 'dona-palazzo.la-dona-a': 'Die Doña ist scharf. Das steht auf der Karte. Sie bestellen es trotzdem „wie die Einheimischen“.', 'dona-palazzo.il-palazzo-saal': 'Im Palazzo fragt jeder nach Spaghetti mit Löffel. Ich bringe den Löffel. Ich leide still.', 'il-palazzo-terrasse': 'Draußen stehen Kerzen und der Parmesan. Beides weht weg.', 'dona-palazzo.la-dona-b': 'Am Kamin sitzt man auch im August. Der Kamin ist aus. Die Stimmung nicht.' } },
      { runde: ['dona-palazzo.la-dona-a', 'dona-palazzo.il-palazzo-saal', 'dona-palazzo.la-dona-b'], takt: 15, tut: 'serviert à la carte, während es regnet', sag: { 'dona-palazzo.la-dona-a': 'Bei Regen wollen alle à la carte. Reserviert hat keiner.', 'dona-palazzo.il-palazzo-saal': 'Der Saal ist voll. Ich sage „zwanzig Minuten“. Ich meine morgen.', 'dona-palazzo.la-dona-b': 'Heute wäre der Kamin sinnvoll. Heute ist er Deko.' } }),
    { von: '22:15', ort: 'dona-palazzo.bar', tut: 'zählt das Besteck', sag: 'Zwölf Dessertlöffel fehlen. Die Löffel sind schön. Ich verstehe es ja.' },
    UMZ('23:00'), WEG('23:15')] }),
  kellner(`${KE}-wine`, 2, { sammel: 'vorfahrt-white-island', look: { hemd: '#FFFFFF' }, plan: [WEG('05:30'),
    { von: '17:45', ort: 'first-wine.theke', als: { hand: 'glas' }, tut: 'dekantiert einen Roten', sag: ['Der muss atmen. Zwanzig Minuten. Der Gast auch.', 'Hier kommt nur rein, wer das goldene Bändchen hat. Oder so guckt, als hätte er es.'] },
    ...wetter('18:30', { runde: ['first-wine.first', 'first-wine.wine', 'first-wine-terrasse'], takt: 15, tut: 'serviert im First und im Wine', sag: { 'first-wine.first': 'Im First gibt es sieben Gänge. Nach dem dritten fragen sie nach dem Buffet.', 'first-wine.wine': 'Im Wine erkläre ich den Jahrgang. Sie nicken. Sie wollen den, der „nicht so sauer“ ist.', 'first-wine-terrasse': 'Auf der Terrasse sitzen die mit Gold am Arm. Das Bändchen, meine ich. Meistens.' } },
      { runde: ['first-wine.first', 'first-wine.wine'], takt: 15, tut: 'serviert sieben Gänge bei Regen', sag: { 'first-wine.first': 'Regen ändert hier nichts. Sieben Gänge sind sieben Gänge.', 'first-wine.wine': 'Bei Regen trinken sie schneller. Der Wein kann nichts dafür.' } }),
    { von: '22:30', ort: 'first-wine.theke', tut: 'verkorkt die offenen Flaschen', sag: 'Die Reste gehen in die Küche. Sagt die Küche.' },
    WEG('23:00')] }),
  kellner(`${KE}-club`, 4, { sammel: 'vorfahrt-white-island', look: { hemd: '#FFFFFF', hose: '#FFFFFF' }, versatz: 20, plan: [WEG('05:30'),
    ...wetter('12:00', { runde: ['strand-nassau', 'nassau.terrasse', 'strand-tanit', 'nassau-tanit.terrasse'], takt: 20, tut: 'serviert an den Strandliegen', sag: { 'strand-nassau': 'Hier kostet die Liege. Dafür bringe ich die Karte auf einem Kissen.', 'nassau.terrasse': 'Auf der Terrasse steht ein Buddha. Er bestellt nichts. Mein liebster Gast.', 'strand-tanit': 'Im Tanit liegt man auf Betten. Am Strand. Ich frage auch nicht mehr.', 'nassau-tanit.terrasse': 'Die Preise stehen in Euro auf der Karte. Manche lesen sie zweimal.' } },
      { runde: ['nassau.restaurant', 'nassau-tanit.restaurant'], takt: 25, tut: 'serviert im Strandclub, während es regnet', sag: { 'nassau.restaurant': 'Bei Regen ist der Strandclub ein Club ohne Strand.', 'nassau-tanit.restaurant': 'Der DJ spielt gegen den Regen an. Der Regen gewinnt.' } }),
    { von: '16:30', ort: 'nassau.bar', tut: 'isst hinter der Bar im Stehen', sag: 'Meine Pause. Vier Minuten. Sushi-Abschnitte. Es gibt Schlimmeres.' },
    { von: '17:00', runde: ['nassau.restaurant', 'nassau.terrasse', 'nassau-tanit.restaurant', 'nassau-tanit.terrasse'], takt: 20, tut: 'serviert am Abend im Strandclub', sag: { 'nassau.restaurant': 'Sushi kommt auf einem Boot. Aus Holz. Das Boot will jeder mitnehmen.', 'nassau.terrasse': 'Zum Sonnenuntergang klatschen sie. Für die Sonne. Die macht das jeden Tag.', 'nassau-tanit.restaurant': 'Ab neun versteht man hier nur noch Handzeichen.', 'nassau-tanit.terrasse': 'Die Rechnung bringe ich in einer Muschel. Der Schreck bleibt derselbe.' } }] }),
  kellner(`${KE}-beach`, 2, { look: { hemd: '#FFFFFF', hose: '#FFFFFF' }, plan: [WEG('05:30'),
    ...wetter('11:30', { runde: ['strand-beachouse', 'beachouse.restaurant'], takt: 20, tut: 'serviert im Beachouse', sag: { 'strand-beachouse': 'Die Liegen hier haben Nummern. Liege zwölf bestellt für Liege vierzehn mit.', 'beachouse.restaurant': 'Hier zahlt man extra. Manche merken es erst beim Dessert.' } },
      { ort: 'beachouse.restaurant', tut: 'serviert Tee im Strandclub', sag: 'Tee. Im Strandclub. Bei Regen ist alles möglich.' }),
    { von: '17:00', ort: 'beachouse.bar', tut: 'macht kurz Pause hinter der Bar', sag: 'Zehn Minuten. Der DJ ist auch in der Pause. Hört man.' },
    { von: '17:20', runde: ['beachouse.restaurant', 'strand-beachouse', 'beachouse.yoga'], takt: 20, tut: 'serviert am Abend im Beachouse', sag: { 'beachouse.restaurant': 'Abends kommt hier der Fisch im Ganzen. Mit Kopf. Die Kinder schreien.', 'strand-beachouse': 'Bei Sonnenuntergang bestellen alle dasselbe. Den mit Minze. Die Minze ist um acht alle.', 'beachouse.yoga': 'Auf den Yogamatten liegen abends die, die tagsüber auf den Liegen lagen.' } }] }),
];

// ================= Barkeeper =================
const BK = 'gaeste-barkeeper';
const B_WAHL = [
  trinkgeld(BK, ['Salud! Der nächste geht schneller.', 'Gracias. Ich mache ihn etwas größer.']),
  { text: 'Hast du Dosenbier unter der Theke? (150 Sats)', kostet: { sats: 150 }, pleite: 'Dafür reichen die Sats nicht.', zeige: 'immer', sagt: ['Offiziell gibt es hier nur Gezapftes. Inoffiziell: bitte.', 'Zum Mitnehmen? Für die Engländer, stimmt’s? Die Währung kenne ich.'], wirkung: { gib: { dosenbier: 1 }, zaehle: 'gaeste-dose', merkeBei: { [BK]: { dose: '+1' } } } },
  { text: 'Eins aufs Haus?', wenn: { ruf: { personal: 5 }, einmal: 'gaeste-haus-heute' }, sagt: 'Für Stammgäste. Aber nicht weitersagen.', wirkung: { gib: { dosenbier: 1 }, einmal: 'gaeste-haus-heute' } },
  { text: 'Zeig mir den Trick mit dem Shaker', wenn: { einmal: 'gaeste-shaker-heute' }, wirkung: { einmal: 'gaeste-shaker-heute' }, chance: { basis: 0.45, ruf: { personal: 0.02 }, zustand: { betrunken: -0.3, voll: -0.5, angeheitert: -0.1 } },
    gut: { sagt: 'Hinter dem Rücken, über die Schulter, fangen. Sie haben gefangen! Der geht aufs Haus.', wirkung: { laune: 6, pegel: 10, merkeBei: { [BK]: { shaker: '+1' } }, tagebuch: 'Den Shaker gefangen. Hinter dem Rücken. Es gibt Zeugen.' } },
    schlecht: { sagt: 'Der Deckel. Ich sage jedes Mal: der Deckel.', wirkung: { nass: 55, laune: -2, effekt: { art: 'spritzt', gruppe: true, farbe: '#F28FB0' }, zustand: { 'gaeste-blamiert': 30 } } } },
  { text: 'Was ist heute los?', sagt: heuteText },
];
const B_NAH = [
  { wenn: { zustand: 'voll' }, r: 3, sagt: 'Für Sie einen Spezial. Er heißt Leitungswasser.' },
  { wenn: { zustand: 'verkatert' }, r: 3, sagt: 'Der Morgen danach? Tomatensaft. Vertrauen Sie mir.' },
  { wenn: { traegt: { tag: 'weiss' } }, r: 3, sagt: 'Ganz in Weiß? Dann lieber nichts mit Rotwein.' },
  { wenn: { merk: { [`${BK}.tip`]: 2 } }, r: 3, sagt: 'Mein Lieblingsgast! Wie immer?', einmal: 'tag' },
  { r: 2.5, sagt: ['Was darf es sein?', 'Hola! Durst?'], einmal: 'tag' }];
const B_PLAUSCH = [['Eis ist alle.', 'Um elf?', 'Engländer.'], ['Wie viele Schirmchen haben wir noch?', 'Vierhundert.', 'Das reicht bis vier.']];
const bar = (id, n, B) => figur({ id, name: 'Barkeeper', n, versatz: 0, tags: ['personal', 'kellner', 'barkeeper'], look: { hemd: '#FFFFFF', hose: '#28282F', kurz: false, hand: 'glas', hut: '' }, wahl: B_WAHL, nah: B_NAH, plausch: B_PLAUSCH, sonst: 'Sofort!',
  ueberall: [alarm(B.sammel || 'vorfahrt-palace', 'steht beim Feueralarm am Sammelplatz und zählt Flaschen', 'Die Bar ist unbewacht. Das ist der eigentliche Notfall.')],
  plan: [WEG('05:30'), UMZ(hhmm(minuten(B.von) - 20)),
    ...(B.draussen ? wetter(B.von, { ort: B.ort, platz: 'personal', was: B.was, tut: 'mixt an der Bar', sag: B.sag }, { ort: 'personal.lager', tut: 'zählt bei Regen im Lager Flaschen', sag: 'Die Poolbar hat bei Regen zu. Ich zähle Flaschen. Es sind viele. Ich zähle langsam.' })
      : [{ von: B.von, ort: B.ort, platz: 'personal', was: B.was, tut: 'mixt an der Bar', sag: B.sag }]),
    PAUSE(B.pause),
    ...(B.draussen ? wetter(hhmm(minuten(B.pause) + 30), { ort: B.ort, platz: 'personal', was: B.was, tut: 'schenkt nach der Pause weiter aus', sag: B.sag2 }, { ort: 'lobby-palace.bar', tut: 'hilft bei Regen an der Lobby-Bar aus', sag: 'Bei Regen trinken alle hier. Da helfe ich aus. Die Poolbar schwimmt allein.' })
      : [{ von: hhmm(minuten(B.pause) + 30), ort: B.ort, platz: 'personal', was: B.was, tut: 'schenkt nach der Pause weiter aus', sag: B.sag2 }]),
    ...(B.bis ? [{ von: B.bis, ort: B.ort, tut: 'wischt die Theke und rechnet ab', sag: 'Kasse stimmt. Es gibt keine Kasse. Also stimmt sie.' }, WEG(hhmm(minuten(B.bis) + 25))] : [])] });
const BARS = [
  bar(BK, 1, { ort: 'bossa', was: 'bar', draussen: true, von: '10:00', pause: '14:00', bis: '18:30', sag: ['Ab zehn ist offen. Ab zehn nach zehn ist England da.', 'Ich mache den ganzen Tag denselben Cocktail. Er heißt jedes Mal anders.'], sag2: ['Nachmittags bestellen sie nur noch mit Handzeichen. Ich verstehe alle.', 'Der Mixer läuft seit zwölf. Er klingt müde.'] }),
  bar(`${BK}-shake`, 1, { ort: 'shake-it', was: 'bar', draussen: true, von: '10:30', pause: '14:30', bis: '18:30', sag: ['Hier gibt es die Eimer. Mit Strohhalmen. Fragen Sie nicht, bestellen Sie.', 'Shake-it heißt die Bar. Ich schüttle seit vier Jahren.'], sag2: ['Die Junggesellen haben eine Standleitung. Jede halbe Stunde ein Eimer.', 'Um fünf ist die Minze alle. Dann ist es Petersilie. Merkt keiner.'] }),
  bar(`${BK}-olivera`, 1, { sammel: 'vorfahrt-white-island', ort: 'olivera', was: 'bar', draussen: true, von: '10:00', pause: '13:30', bis: '18:30', sag: ['Die Olivera ist die ruhige Poolbar. Bis mittags.', 'Olive im Glas? Gibt es. Deshalb der Name. Glaube ich.'], sag2: ['Die Engländer von White Island sind höflicher. Sie sagen „please“, bevor sie grölen.', 'Noch zwei Stunden. Dann gehört der Pool wieder den Mücken.'] }),
  bar(`${BK}-lobby`, 2, { ort: 'lobby-palace.bar', was: 'staff', von: '10:00', pause: '15:30', sag: ['Die Lobby-Bar hat immer offen. Fast. Zwischen zwei und zehn nicht. Nachts, meine ich.', 'Kaffee gibt es nebenan. Hier gibt es das, was danach kommt.'], sag2: ['Abends wollen alle den Cocktail aus dem Prospekt. Der im Prospekt ist aus Plastik.', 'Nach Mitternacht höre ich Lebensgeschichten. Alle. Jede Nacht.'] }),
  bar(`${BK}-piacere`, 1, { ort: 'lobby-palace.piacere', was: 'staff', von: '07:00', pause: '12:00', bis: '19:00', sag: ['Kaffee, Kuchen, Sandwiches. Das Piacere ist die Bar für Leute mit Plänen.', 'Cappuccino nach elf? Mache ich. Ich gucke nur kurz komisch.'], sag2: ['Um halb vier kommen die Rentner. Pünktlich. Ich stelle die Tassen vorher hin.', 'Der Kuchen ist von heute. Das fragen sie jeden Tag. Er ist jeden Tag von heute.'] }),
  bar(`${BK}-dona`, 2, { ort: 'dona-palazzo.bar', was: 'staff', von: '17:30', pause: '20:30', bis: '23:30', sag: ['Hier wartet man auf den Tisch. Mit einem Aperitif geht das schneller. Gefühlt.', 'Margarita oder Negroni? Links ist Mexiko, rechts Italien. Die Bar ist die Grenze.'], sag2: ['Die Kongressleute trinken auf Spesen. Die fragen nach der Quittung für die Quittung.', 'Nach dem Essen wollen alle einen Digestif. Keiner weiß, was das ist.'] }),
  bar(`${BK}-wine`, 2, { sammel: 'vorfahrt-white-island', ort: 'first-wine.theke', was: 'staff', von: '17:30', pause: '20:00', bis: '23:00', sag: ['Vierzig Weine. Bestellt wird der zweite von oben. Immer.', 'Riechen, schwenken, nicken. Sie können das gut. Fast wie ein Kenner.'], sag2: ['Der Rote ist warm, der Weiße kalt, der Gast zufrieden. Mehr Wissenschaft ist es nicht.', 'Eine Flasche ist noch offen. Die muss weg. Ich opfere mich.'] }),
  bar(`${BK}-savina`, 2, { sammel: 'vorfahrt-white-island', ort: 'savina.savina', was: 'staff', von: '10:00', pause: '15:00', sag: ['Die Savina hat vier Bildschirme und zwei Automaten. Es blinkt immer irgendwo.', 'Drüben im Palace ist es lauter. Sagen die, die von drüben kommen.'], sag2: ['Abends läuft das Spiel auch hier. Mit denselben Liedern.', 'Die Automaten zahlen nie aus. Das steht nirgends. Das weiß nur ich.'] }),
  bar(`${BK}-nassau`, 3, { sammel: 'vorfahrt-white-island', ort: 'nassau.bar', was: 'staff', von: '12:00', pause: '16:00', sag: ['Im Nassau kostet es. Dafür leuchtet das Eis.', 'All inclusive endet an der Treppe. Ich sage das zwanzigmal am Tag. Freundlich.'], sag2: ['Ab neun mixe ich im Takt. Der DJ gibt ihn vor.', 'Der mit dem Rauch kostet achtzehn. Der Rauch ist das Teure.'] }),
  bar(`${BK}-tanit`, 2, { sammel: 'vorfahrt-white-island', ort: 'nassau-tanit.bar', was: 'staff', von: '12:30', pause: '17:00', sag: ['Tanit ist der kleine Bruder vom Nassau. Lauter, dafür näher am Wasser.', 'Hier bestellt man nach Farbe. Blau ist der Renner.'], sag2: ['Nachts ist hier die Tanzfläche der Sand. Schuhe gebe ich nicht zurück, ich finde sie nur.', 'Der DJ wünscht sich nichts. Er nimmt, was ich hinstelle.'] }),
  bar(`${BK}-beach`, 2, { ort: 'beachouse.bar', was: 'staff', von: '11:30', pause: '16:30', sag: ['Beachouse. Mit einem h zu wenig. Das war schon so.', 'Hier wird morgens Yoga gemacht und abends das Gegenteil.'], sag2: ['Bis Mitternacht. Dann hört das Meer wieder allein.', 'Der letzte Gast tanzt immer barfuß. Es ist jeden Abend ein anderer.'] }),
];

// ================= Köche und Küche =================
const KO = 'gaeste-koch';
const pfanne = k => (k.l.min < 660 ? 'Rührei. Vierhundert Eier bis jetzt. Ich träume davon. In Gelb.' : k.l.min < 1020 ? 'Das wird die Paella für heute Abend. Die braucht Zeit. Wie ich.' : 'Heute Abend: Fisch vom Grill, Fleisch vom Grill, Gemüse vom Grill. Der Grill und ich, wir verstehen uns.');
const KO_WAHL = [
  { text: 'Was ist das in der Pfanne?', sagt: pfanne },
  { text: 'Kompliment an die Küche', wenn: { einmal: 'gaeste-lob-heute' }, sagt: ['Das hört man selten. Meistens höre ich „zu salzig“. Von Leuten mit Ketchup.', 'Gracias! Das sage ich den anderen. Die glauben mir nicht.'], wirkung: { ruf: { personal: 1 }, einmal: 'gaeste-lob-heute', merkeBei: { [KO]: { lob: '+1' } } } },
  { text: 'Gibt es eine Extraportion?', wenn: { einmal: 'gaeste-extra-heute', merk: { [`${KO}.lob`]: 1 } }, sagt: 'Für Sie? Immer. Von unten aus der Pfanne, da ist es am besten.', wirkung: { satt: 28, laune: 4, einmal: 'gaeste-extra-heute' } },
  { text: 'Gibt es eine Extraportion?', wenn: { einmal: 'gaeste-extra-heute', nicht: { merk: { [`${KO}.lob`]: 1 } } }, wirkung: { einmal: 'gaeste-extra-heute' }, chance: { basis: 0.25, ruf: { personal: 0.04 } },
    gut: { sagt: 'Na gut. Aber essen Sie es so, dass es keiner sieht.', wirkung: { satt: 22, laune: 2 } }, schlecht: { sagt: 'Hinten anstellen. Wie alle.', wirkung: { laune: -1 } } },
  { text: 'Das Omelett in der Luft wenden lassen', wenn: { einmal: 'gaeste-omelett-heute' }, wirkung: { einmal: 'gaeste-omelett-heute', effekt: { art: 'fliegt', was: 'teller', farbe: '#F2C94C', n: 1, r: 1.5, pfuetze: false } }, chance: { basis: 0.6, ruf: { personal: 0.02 } },
    gut: { sagt: 'Hopp! Gefangen. Mit dem Teller. Sie waren schneller als die Pfanne.', wirkung: { satt: 14, laune: 4 } }, schlecht: { sagt: 'Das klebt jetzt an der Lampe. Da hängen schon drei.', wirkung: { laune: 3, merkeBei: { [KO]: { lampe: '+1' } } } } },
];
const KO_NAH = [
  { wenn: { bei: 'personal', nicht: { traegt: { tag: 'kittel' } } }, r: 4, sagt: 'Raus aus meiner Küche!', einmal: 'besuch' },
  { wenn: { traegt: { tag: 'kittel' } }, r: 3, sagt: 'Du! Zwiebeln. Da drüben. Los.' },
  { wenn: { zustand: 'hungrig' }, r: 3, sagt: 'Der Magen von dem da knurrt lauter als meine Abzugshaube.' },
  { wenn: { merk: { [`${KO}.lob`]: 2 } }, r: 3, sagt: 'Mein Fan! Heute gibt es etwas Besonderes.', einmal: 'tag' },
  { r: 2.5, sagt: ['Heiß! Vorsicht!', 'Frisch aus der Pfanne!'], einmal: 'tag' }];
const koch = (id, n, C) => figur({ id, name: id === 'gaeste-spueler' ? 'Spüler' : 'Koch', n, versatz: 0, tags: ['personal', 'koch'], look: { hemd: '#FFFFFF', hose: '#28282F', kurz: false, hut: '', hand: 'teller' }, wahl: KO_WAHL, nah: KO_NAH, sonst: 'Gleich. Es brennt an.',
  plausch: [['Salz?', 'War schon drin.', 'Dann noch mal.'], ['Wie viele Eier noch?', 'Sechs Paletten.', 'Das reicht bis neun.'], ['Wer hat den Koriander bestellt?', 'Keiner. Er ist einfach da. Wie immer.']],
  ueberall: [alarm(C.sammel || 'lieferhof', 'steht beim Feueralarm im Hof', 'Ich war es nicht. Diesmal wirklich nicht.')], plan: C.plan });
const KOECHE = [
  koch(KO, 6, { plan: [
    { von: '05:30', ort: 'personal.kueche', platz: 'personal', tut: 'schneidet seit halb sechs Obst', sag: ['Melone, Ananas, Melone. Um sieben muss das aussehen wie ein Garten.', 'Um die Zeit rede ich nur mit dem Messer.'] },
    { von: '06:45', ort: 'la-sal.kochstationen', platz: 'personal', was: 'chef', tut: 'brät Eier an der Station', sag: ['Spiegelei, Rührei, Omelett. Bitte nicht alle drei auf einmal bestellen. Doch. Jeden Morgen.', 'Der Herr dort will sein Ei „wie zu Hause“. Ich war nie bei ihm zu Hause.'] },
    { von: '10:30', ort: 'personal.kueche', platz: 'personal', tut: 'räumt die Frühstücksstation in die Küche', sag: 'Das Rührei von elf Uhr isst die Katze. Offiziell gibt es keine Katze.' },
    PAUSE('11:15'),
    { von: '12:00', ort: 'personal.kueche', platz: 'personal', tut: 'bereitet das Abendbuffet vor', sag: ['Vierzig Kilo Kartoffeln. Geschält von Hand. Meiner.', 'Mittags wird hier gekocht, was abends „frisch“ heißt. Es ist ja frisch. Von mittags.'] },
    LUFT('15:00'), WEG('15:25'), UMZ('17:30'),
    { von: '17:50', ort: 'personal.kueche', platz: 'personal', tut: 'würzt ein letztes Mal nach', sag: 'Noch Salz. Die Hälfte sagt gleich „zu salzig“, die andere „fad“. Also stimmt es.' },
    { von: '18:20', ort: 'la-sal.kochstationen', platz: 'personal', was: 'chef', tut: 'grillt an der Showstation', sag: ['Medium? Hier gibt es durch und sehr durch. Es ist ein Buffet.', 'Die Flamme mache ich extra hoch. Für die Fotos. Das Fleisch kann nichts dafür.'] },
    { von: '21:40', ort: 'personal.spuelkueche', tut: 'schrubbt die Platten', sag: 'Die Platte war mal silbern. Ich bringe sie wieder hin. Bis morgen früh.' },
    UMZ('22:15'), WEG('22:30')] }),
  koch(`${KO}-wi`, 2, { sammel: 'vorfahrt-white-island', plan: [WEG('05:30'),
    { von: '06:40', ort: 'sa-prunera.showcooking', platz: 'personal', tut: 'bäckt Pfannkuchen vor Publikum', sag: ['Jeder Pfannkuchen fliegt einmal. Die Kinder zählen mit. Ich auch.', 'Mit Schokolade? Alle wollen mit Schokolade. Auch die Erwachsenen. Die flüstern es.'] },
    { von: '10:30', ort: 'sa-prunera.buffet', tut: 'trägt das Frühstück ab', sag: 'Sechs Kuchen angeschnitten, keiner aufgegessen. Jeden Morgen.' },
    PAUSE('11:20'), WEG('12:00'),
    { von: '17:45', ort: 'sa-prunera.buffet', tut: 'baut das Abendbuffet auf', sag: 'Erst die Deko, dann das Essen. Die Melone ist ein Schwan. Bitte nicht den Schwan essen.' },
    { von: '18:30', ort: 'sa-prunera.showcooking', platz: 'personal', tut: 'kocht Pasta vor Publikum', sag: ['Welche Soße? Rot oder weiß. Mehr Entscheidungen gibt es heute nicht.', 'Al dente heißt: Ich nehme sie raus, bevor Sie fragen.'] },
    { von: '21:40', ort: 'sa-prunera.buffet', tut: 'räumt das Abendbuffet ab', sag: 'Der Schwan hat überlebt. Wieder.' }, WEG('22:15')] }),
  koch(`${KO}-strand`, 2, { plan: [WEG('05:30'),
    { von: '11:30', ort: 'portofino.theke', platz: 'personal', was: 'chef', tut: 'grillt im Portofino Fisch', sag: ['Der Fisch ist von heute. Das Meer ist da drüben. Rechnen Sie selbst.', 'Burger, Fisch, Pommes. Am Strand isst keiner Salat. Ich stelle ihn trotzdem hin.'] },
    { von: '16:00', ort: 'portofino', tut: 'putzt den Grill', sag: 'Der Grill und ich haben zwei Stunden Pause. Er kühlt ab. Ich nicht.' },
    { von: '18:30', ort: 'portofino.theke', platz: 'personal', was: 'chef', tut: 'brät abends Burger im Akkord', sag: ['Sieben Burger für einen Tisch. Jeden Abend derselbe Tisch.', 'Abends kommt der Wind vom Meer. Dann riecht der ganze Strand nach mir.'] },
    WEG('22:00')] }),
  koch(`${KO}-sushi`, 2, { sammel: 'vorfahrt-white-island', plan: [WEG('05:30'),
    { von: '16:30', ort: 'nassau.sushi', platz: 'personal', was: 'chef', tut: 'schneidet Fisch für das Sushi', sag: ['Ein Schnitt. Nicht zwei. Wer sägt, fliegt.', 'Wasabi ist kein Avocado-Dip. Ich sage es vorher. Sie probieren es trotzdem.'] },
    { von: '19:30', ort: 'nassau.sushi', platz: 'personal', was: 'chef', tut: 'rollt Sushi im Takt der Musik', sag: ['Der DJ gibt hundertzwanzig Schläge vor. Ich rolle im Takt.', 'Das Boot mit sechzig Stück ist für zwei Personen. Die schaffen es nie. Die bestellen es immer.'] },
    WEG('23:00')] }),
  koch('gaeste-spueler', 2, { plan: [
    { von: '05:30', ort: 'personal.spuelkueche', platz: 'personal', als: { hand: 'eimer' }, tut: 'spült die Gläser der Nacht', sag: ['Vierhundert Gläser von gestern. Die Engländer waren fleißig.', 'Ich sehe nie, wer daraus trinkt. Nur, was übrig bleibt.'] },
    { von: '10:45', ort: 'personal.spuelkueche', platz: 'personal', als: { hand: 'eimer' }, tut: 'spült das Frühstücksgeschirr', sag: 'Zweitausend Teller. Auf jedem ein Rest Rührei. Jeden Tag.' },
    LUFT('13:00'), WEG('13:30'),
    { von: '18:00', ort: 'personal.spuelkueche', platz: 'personal', als: { hand: 'eimer' }, tut: 'spült, was das Abendessen übrig lässt', sag: ['Die Maschine läuft durch bis Mitternacht. Ich auch.', 'Wenn ein Teller zurückkommt wie neu, war es ein Kind. Oder der Fisch.'] }] }),
];

// ================= Putzkolonne =================
const PU = 'gaeste-putzkolonne';
const tuerPaare = fl => { const t = ORTE[`${fl}.flur`].spots.zimmertuer; return [...new Set(t.map(p => p[0]))].map(x => t.filter(p => p[0] === x).map(p => p[2])); }; // [[3101, 3102], [3103, 3104], …]
const PU_FREUND = { eins: [{ merk: { [`${PU}.tip`]: 1 } }, { ruf: { personal: 3 } }] };
const PU_WAHL = fl => [
  trinkgeld(PU, ['Gracias, guapo. Dein Zimmer mache ich zuerst.', 'Aufs Kissen legen die anderen eine Münze. Du bist mein Liebling.'], 200, 2),
  blume(PU),
  { text: 'Kann ich ein frisches Handtuch haben?', wenn: { einmal: 'gaeste-putztuch-heute', ...PU_FREUND }, sagt: 'Eins. Weil du es bist. Bring es heil zurück. Nicht in Reihe eins legen.', wirkung: { gib: { handtuch: 1 }, einmal: 'gaeste-putztuch-heute' } },
  { text: 'Kann ich ein frisches Handtuch haben?', wenn: { einmal: 'gaeste-putztuch-heute', nicht: PU_FREUND }, sagt: 'Handtücher gibt es am Pool. Ich bin nicht der Pool.' },
  { text: 'Falten Sie mir einen Schwan?', wenn: { einmal: 'gaeste-schwan-heute', ...PU_FREUND }, sagt: 'Zwei Handgriffe, ein Knick. Fertig. Nicht draufsetzen.', wirkung: { gib: { 'gaeste-handtuchschwan': 1 }, einmal: 'gaeste-schwan-heute', merkeBei: { [PU]: { schwan: '+1' } } } },
  { text: 'Falten Sie mir einen Schwan?', wenn: { einmal: 'gaeste-schwan-heute', nicht: PU_FREUND }, sagt: 'Keine Zeit, guapo. Sechzehn Zimmer.' },
  { text: 'Wann sind Sie wo auf dem Flur?', sagt: `Um Viertel vor acht fange ich vorn an, bei der ${tuerPaare(fl)[0][0]}. Meine Kollegin kommt von hinten und ist gegen halb elf vorn. Dazwischen ist vorn Ruhe. Abends ab halb sieben schlage ich die Betten auf, das geht schnell.` },
  { text: 'Beschweren: Mein Zimmer ist nicht gemacht', wenn: { einmal: 'gaeste-zimmerbeschwerde-heute' }, wirkung: { einmal: 'gaeste-zimmerbeschwerde-heute' }, chance: { basis: 0.35, ruf: { personal: 0.03 }, zustand: { betrunken: -0.2 } },
    gut: { sagt: 'Die 3102? Ich komme sofort. Und ich lege etwas aufs Kissen.', wirkung: { gib: { 'gaeste-handtuchschwan': 1 }, laune: 2 } },
    schlecht: { sagt: 'Die 3102 war um acht fertig. Ich habe ein Foto. Wollen Sie das Foto sehen?', wirkung: { ruf: { personal: -2 }, laune: -2, merkeBei: { [PU]: { noergler: '+1' } } } } },
];
const PU_VOR = fl => [{ id: 'zaehlt', wenn: { merk: { [`${PU}.wagen`]: 2 } }, einmal: 'tag', sagt: 'Seit Sie da sind, fehlen Handtücher vom Wagen. Ich zähle jetzt. Laut.', wirkung: { laune: -1 }, wahl: PU_WAHL(fl) }];
const PU_NAH = [
  { wenn: { traegt: { tag: 'kittel' } }, r: 3, sagt: 'Du bist neu? Die Acht am Ende ist noch nicht gemacht.' },
  { wenn: { zustand: 'nass' }, r: 3.5, sagt: 'Nicht mit nassen Füßen über meinen Flur!', wirkung: { laune: -1 } },
  { wenn: { hat: 'liegen-broetchen' }, r: 3, sagt: 'Krümel. Ich sehe Krümel.' },
  { wenn: { merk: { [`${PU}.tip`]: 1 } }, r: 3, sagt: 'Hola, guapo!', einmal: 'tag' },
  { r: 2.5, sagt: ['Vorsicht, frisch gewischt.', 'Bitte nicht in die Zimmer gucken.'], einmal: 'tag' }];
const PU_PLAUSCH = [['Die Zehn hat wieder das Schild draußen.', 'Seit drei Tagen.', 'Ich klopfe nicht.'], ['Wie viele Handtücher fehlen?', 'Alle, die in Reihe eins liegen.'], ['Wer faltet heute die Tiere?', 'Ich die Schwäne. Du den Elefanten.', 'Der Elefant ist schwer.'],
  { wenn: { wetter: 'nachflut' }, zeilen: ['Die Lobby schwimmt.', 'Dann schieben wir.'] }];
const PU_FLUT = (ort, sag) => ({ wenn: { wetter: 'nachflut' }, ort, als: { hand: 'besen' }, tut: 'schiebt nach der Flut Wasser aus der Halle', sag });
function putz(fl, i) {
  const paare = tuerPaare(fl), nr = fl.slice(5), a = i ? `${PU}-${nr}` : PU, b = `${PU}-${nr}b`, wi = +nr >= 6000, halle = `${fl}.halle`, flur = `${fl}.flur`;
  const gang = (von, takt, liste, x) => liste.map((p, k) => ({ von: hhmm(minuten(von) + k * takt), ort: flur, platz: 'zimmertuer', was: p, ...x }));
  const gemein = { name: 'Putzkolonne', tags: ['personal', 'putzkolonne'], look: { hemd: '#3FC1B0', hose: '#FFFFFF', kurz: false, hut: '' }, vor: PU_VOR(fl), wahl: PU_WAHL(fl), nah: PU_NAH, plausch: PU_PLAUSCH, sonst: 'Gleich, guapo.',
    ueberall: [PU_FLUT(wi ? 'savina.halle' : 'lobby-palace.eingang', ['Das Wasser will raus. Ich helfe ihm. Seit einer Stunde.', 'Marmor und Schlamm. Ich hatte gestern erst poliert.']),
      alarm(wi ? 'vorfahrt-white-island' : 'vorfahrt-palace', 'steht beim Feueralarm am Sammelplatz', 'Sechzehn Zimmer leer. Ich habe an jede Tür geklopft. Die Zehn hat nicht aufgemacht.')] };
  const zimmer = { als: { hand: 'besen' }, tut: 'macht die Zimmer', sag: ['Sechzehn Zimmer bis elf. In jedem liegt ein nasses Handtuch auf dem Boden. In jedem.', 'In der Minibar fehlen drei Wasser. Auf dem Balkon stehen drei Flaschen. Zufall.', 'Ich klopfe dreimal. Wer dann noch schläft, kriegt frische Handtücher vor die Tür.'] };
  const tiere = { als: { hand: 'handtuch' }, tut: 'faltet Handtuch-Tiere', sag: ['Montag Schwan, Dienstag Elefant. Der Elefant braucht zwei Handtücher und Geduld.', 'Die Leute fotografieren das Tier und werfen es auf den Boden. Ich falte es wieder.', 'Einer hat dem Schwan eine Sonnenbrille aufgesetzt. Das lasse ich so.'] };
  const abend = { als: { hand: 'handtuch' }, tut: 'schlägt abends die Betten auf', sag: ['Decke zurück, Schokolade aufs Kissen. Die Schokolade schmilzt. Das ist nicht mein Problem.', 'Abends bin ich in fünf Minuten durch. Wenn keiner auf dem Bett liegt.'] };
  return [
    figur({ ...gemein, id: a, plan: [WEG('05:30'), UMZ('07:10'),
      { von: '07:30', ort: flur, platz: 'geraet', was: 'putzwagen', tut: 'belädt den Putzwagen', sag: ['Vierzig Handtücher, sechzehn Seifen, ein Staubsauger. Der Wagen wiegt mehr als ich.', 'Ohne den Wagen bin ich nur eine Frau mit Schlüssel.'] },
      ...gang('07:45', 22, paare, zimmer),
      { von: '10:45', ort: halle, tut: 'macht Pause in der Halle', sag: 'Fünf Minuten sitzen. Auf dem Wäschesack. Der beste Platz im Haus.' },
      ...gang('11:15', 20, [...paare].reverse(), tiere),
      { von: '14:00', ort: 'personal.waescherei', als: { hand: 'tasche' }, tut: 'bringt die Wäsche in die Wäscherei', sag: 'Vier Säcke. In einem ist immer ein Badeschuh. Ein einzelner.' },
      WEG('14:40'),
      ...gang('18:30', 8, paare, abend),
      WEG('19:40')] }),
    figur({ ...gemein, id: b, look: { ...gemein.look, hand: 'eimer' }, plan: [WEG('05:30'), UMZ('07:25'),
      ...gang('08:00', 22, [...paare].reverse(), { ...zimmer, als: { hand: 'eimer' }, tut: 'wischt die Bäder' , sag: ['Ich mache die Bäder. In jedem zweiten klebt Sonnencreme am Spiegel. Wie kommt die dahin?', 'Sand in der Dusche. Kiloweise. Die tragen den Strand hierher.'] }),
      PAUSE('11:00'),
      ...gang('11:30', 20, paare, { als: { hand: 'besen' }, tut: 'saugt die Zimmer nach', sag: ['Unter jedem Bett liegt ein Flip-Flop. Nie das Paar.', 'Ich sauge. Der Gast schläft. Wir haben uns arrangiert.'] }),
      { von: '14:10', ort: halle, als: { hand: 'besen' }, tut: 'fegt die Halle', sag: 'Die Halle fege ich zuletzt. Dann kommt einer mit Sandschuhen. Jeden Tag derselbe.' },
      WEG('14:45')] }),
    // der Putzwagen fährt mit: steht an der Tür gegenüber, ist selbst ansprechbar (frisches Handtuch, mit Risiko)
    { id: `${a}-wagen`, name: 'Putzwagen', bild: 'ibiza-welt/gaeste/putzwagen', tags: ['putzwagen'], tag: [WEG('05:30'), { von: '07:30', mit: a, als: {}, tut: 'steht voll beladen im Flur' }, WEG('10:45'), { von: '11:15', mit: a, als: {}, tut: 'steht voll beladen im Flur' }, WEG('14:00'),
      { von: '18:30', mit: a, als: {}, tut: 'steht voll beladen im Flur' }, WEG('19:40')],
      rede: [{ sagt: ['Ein Putzwagen. Handtücher, Seife, kleine Shampoos. Niemand guckt. Vielleicht.', 'Der Wagen steht da. Vierzig frische Handtücher. Abgezählt, sagt man.'], wahl: [
        { text: 'Ein frisches Handtuch nehmen', wenn: { einmal: 'gaeste-wagentuch-heute' }, wirkung: { einmal: 'gaeste-wagentuch-heute' }, chance: { basis: 0.55, ruf: { personal: 0.02 }, traegt: { kittel: 0.35 }, zustand: { betrunken: -0.25, voll: -0.4 } },
          gut: { sagt: 'Eins weniger. Fällt bei vierzig nicht auf.', wirkung: { gib: { handtuch: 1 }, merkeBei: { [PU]: { wagen: '+1' } } } },
          schlecht: { sagt: 'Aus dem Zimmer ruft jemand: „Hände weg von meinem Wagen!“', wirkung: { ruf: { personal: -2 }, laune: -2, merkeBei: { [PU]: { wagen: '+1', erwischt: '+1' } }, tagebuch: 'Am Putzwagen erwischt. Sie zählt jetzt die Handtücher. Laut.' } } },
        { text: 'Nur gucken' }] }] },
  ];
}
const FLUEGEL = ['wing-3000', 'wing-2000', 'wing-4000', 'wing-5000', 'wing-6000', 'wing-7000', 'wing-8000', 'wing-9000'];
const HELFEN = [
  { text: 'Beim Zusammenlegen helfen', wenn: { tut: ['wäscht vierhundert Handtücher', 'mangelt Bettlaken', 'trocknet bei Regen alles doppelt', 'legt die Wäsche für morgen bereit'], einmal: 'gaeste-falten-heute' }, wirkung: { einmal: 'gaeste-falten-heute' }, chance: { basis: 0.5, ruf: { personal: 0.02 }, zustand: { betrunken: -0.3, voll: -0.5 } },
    gut: { sagt: 'Kante auf Kante. Sie haben das schon einmal gemacht. Nehmen Sie eins mit. Trocken, warm, ohne Löwe.', wirkung: { gib: { handtuch: 1 }, ruf: { personal: 3 }, laune: 2, merkeBei: { [PU]: { falten: '+1' } }, tagebuch: 'In der Wäscherei Laken gefaltet. Freiwillig. Im Urlaub.' } },
    schlecht: { sagt: 'Das ist kein gefaltetes Laken. Das ist ein Laken, das aufgegeben hat.', wirkung: { laune: -1, merkeBei: { [PU]: { geknuddelt: '+1' } } } } },
  { text: 'Haben Sie heute etwas gefunden?', wenn: { einmal: 'gaeste-fundtasche-heute' }, wirkung: { einmal: 'gaeste-fundtasche-heute' }, chance: { basis: 0.4, ruf: { personal: 0.03 } }, gut: { sagt: 'In einem Bademantel: ein Chip von der Animation. Mir nützt er nichts. Ich darf nicht mitmachen. Zum Glück.', wirkung: { gib: { 'gaeste-chip': 1 } } }, schlecht: { sagt: 'Einen Löffel, zwei Pflaster und eine Telefonnummer. Die Nummer habe ich weggeworfen. Sie war von 2019.', wirkung: { laune: 1 } } },
];
const hallenPutz = (id, n, H) => figur({ id, name: id === 'gaeste-waescherei' ? 'Wäscherei' : 'Putzkolonne', n, versatz: 20, tags: ['personal', 'putzkolonne'], look: { hemd: '#3FC1B0', hose: '#FFFFFF', kurz: false, hand: 'besen', hut: '' }, wahl: [trinkgeld(PU, ['Gracias. Das passiert hier selten.', 'Für mich? Sonst kriegen das immer die an der Bar.'], 200, 2), blume(PU), ...HELFEN], nah: PU_NAH, plausch: PU_PLAUSCH, sonst: 'Füße hoch, bitte.',
  ueberall: [PU_FLUT(H.flut, ['Erst das Wasser, dann der Schlamm, dann die Liegen. Eine Liege steht an der Rezeption und will einchecken.', 'Ich schiebe seit einer Stunde. Das Wasser kommt hinten wieder rein.']), alarm(H.sammel, 'fegt beim Feueralarm den Sammelplatz', 'Wenn schon alle hier stehen, kann ich auch fegen.')], plan: H.plan });
const PUTZ = [...FLUEGEL.flatMap(putz),
  hallenPutz('gaeste-putz-lobby', 3, { flut: 'lobby-palace.eingang', sammel: 'vorfahrt-palace', plan: [
    { von: '05:30', runde: ['lobby-palace.eingang', 'lobby-palace.sitzgruppe', 'lobby-palace.salinas', 'lobby-palace.rueckwand'], takt: 15, tut: 'wischt die Lobby, bevor jemand kommt', sag: { 'lobby-palace.eingang': 'Um halb sechs ist der Marmor noch sauber. Um sechs kommt Hildegard durch.', 'lobby-palace.sitzgruppe': 'In den Sofaritzen finde ich jede Woche zwölf Zimmerkarten. Keiner vermisst sie. Sagen sie.', 'lobby-palace.salinas': 'Unter jedem Tisch klebt etwas. Ich frage nicht, was.', 'lobby-palace.rueckwand': 'Das Glas am Shop putze ich täglich. Um zehn sind die Nasen wieder dran.' } },
    ...wetter('08:00', { runde: ['platz-lobby-west', 'garten-palace', 'baumplatz'], takt: 25, tut: 'leert draußen die Mülleimer', sag: { 'platz-lobby-west': 'Hier draußen liegen morgens die Dosen von gestern. Englische Dosen.', 'garten-palace': 'Im Garten leere ich sechs Eimer. In jedem liegt eine Sonnencreme. Leer.', baumplatz: 'Unter dem Baum finde ich jeden Morgen ein Handtuch. Ich glaube, es wohnt da.' } },
      { runde: ['lobby-palace.eingang', 'lobby-palace.salinas'], takt: 20, tut: 'wischt den Regen aus der Lobby', sag: { 'lobby-palace.eingang': 'Jeder bringt einen Liter Regen mit rein. Ich bringe ihn wieder raus.', 'lobby-palace.salinas': 'Nasse Schuhe auf Marmor. Ich stelle das gelbe Schild auf. Es rutscht trotzdem einer.' } }),
    PAUSE('10:30'),
    { von: '11:00', runde: ['xtra-time', 'shop', 'lobby-palace.salinas'], takt: 30, tut: 'putzt, wo gerade keiner sitzt', sag: { 'xtra-time': 'Die Sportsbar mittags: Der Boden klebt, die Luft auch.', shop: 'Im Shop wische ich um die Ständer herum. Die Sonnenbrillen gucken zu.', 'lobby-palace.salinas': 'Zur Siesta wische ich leise. Einer schläft immer auf dem Sofa.' } },
    { von: '14:00', ort: 'personal.waescherei', tut: 'holt frische Lappen', sag: 'Zwanzig Lappen am Tag. Die Lobby ist groß und die Gäste sind nass.' },
    WEG('14:30'),
    { von: '22:00', runde: ['la-sal.tische-ost', 'la-sal.buffet', 'la-sal.tische-fenster'], takt: 25, tut: 'wischt nachts das Restaurant', sag: { 'la-sal.tische-ost': 'Nachts gehört das La Sal mir. Und einem Gecko. Wir teilen uns das.', 'la-sal.buffet': 'Unter dem Buffet liegt jeden Abend eine Kartoffel. Immer genau eine.', 'la-sal.tische-fenster': 'Am Fenster kleben Kinderhände. Bis auf einen Meter zwanzig. Darüber ist es sauber.' } }] }),
  hallenPutz('gaeste-waescherei', 2, { flut: 'personal.gang', sammel: 'lieferhof', plan: [
    { von: '05:30', ort: 'personal.waescherei', platz: 'personal', was: 'waescherei', als: { hand: 'handtuch' }, tut: 'wäscht vierhundert Handtücher', sag: ['Vierhundert Handtücher am Tag. Die Hälfte lag nie auf einem Menschen. Nur auf Liegen.', 'Die mit dem Löwen sind nicht von uns. Die waschen wir trotzdem mit.'] },
    ...wetter('09:00', { runde: ['spa.empfang', 'pool-palace', 'personal.waescherei'], takt: 25, als: { hand: 'handtuch' }, tut: 'fährt frische Handtücher aus', sag: { 'spa.empfang': 'Im Spa wollen sie die weichen. Es sind dieselben. Ich sage, es sind die weichen.', 'pool-palace': 'Am Pool gebe ich vierzig aus und bekomme zwölf zurück. Der Rest reserviert.', 'personal.waescherei': 'Hier hinten ist es warm und laut. Wie am Pool. Nur ohne Pool.' } },
      { ort: 'personal.waescherei', platz: 'personal', was: 'waescherei', als: { hand: 'handtuch' }, tut: 'trocknet bei Regen alles doppelt', sag: 'Bei Regen kommt alles nass zurück. Auch das, was trocken rausging.' }),
    PAUSE('13:00'),
    { von: '13:30', ort: 'personal.waescherei', platz: 'personal', was: 'waescherei', als: { hand: 'handtuch' }, tut: 'mangelt Bettlaken', sag: ['Die Mangel ist älter als das Hotel. Sie hat einen Namen. Ich sage ihn nicht.', 'Hundertachtundzwanzig Zimmer, zwei Laken pro Bett. Rechnen Sie nicht nach.'] },
    ...wetter('17:30', { runde: ['pool-palace', 'pool-ovalada', 'personal.waescherei'], takt: 25, als: { hand: 'tasche' }, tut: 'sammelt nasse Handtücher ein', sag: { 'pool-palace': 'Um halb sechs sammle ich ein. Reihe eins zuerst. Die protestieren am lautesten.', 'pool-ovalada': 'Am ovalen Pool liegen sie ordentlich gefaltet. Da waren die Rentner.', 'personal.waescherei': 'Rein in die Trommel. Morgen um sechs liegen sie wieder draußen. Ohne mich.' } },
      { ort: 'personal.waescherei', platz: 'personal', was: 'waescherei', als: { hand: 'handtuch' }, tut: 'legt die Wäsche für morgen bereit', sag: 'Morgen wird es schön. Dann brauche ich das Doppelte.' }),
    WEG('19:30')] }),
];

// ================= Gärtner =================
const GA = 'gaeste-gaertner';
const GARTEN = ['garten-palace', 'zierbecken', 'garten-nord', 'rondell', 'garten-white-island', 'minigolf'];
const GAERTNER = figur({ id: GA, name: 'Gärtner', n: 4, versatz: 45, tags: ['personal', 'gaertner'], look: { hemd: '#3CA050', hose: '#8A5D36', hut: 'stroh', hand: 'eimer' }, sonst: 'Nicht auf den Rasen.',
  wahl: [
    { text: 'Darf ich eine Blüte haben?', wenn: { einmal: 'gaeste-blume-heute' }, sagt: 'Eine. Vom Hibiskus. Wenn einer fragt: Sie ist runtergefallen.', wirkung: { gib: { 'gaeste-blume': 1 }, einmal: 'gaeste-blume-heute', merkeBei: { [GA]: { blume: '+1' } } } },
    { text: 'Was blüht hier eigentlich?', sagt: ['Hibiskus, Bougainvillea, Oleander. Der Oleander ist giftig. Das steht nirgends. Schönen Urlaub.', 'Die Palmen sind echt. Die Kokosnüsse hänge ich jeden Morgen ab. Versicherung.', 'Der Rasen ist aus England importiert. Deshalb fühlen die sich hier so wohl.'] },
    { text: 'Wo ist es hier am schönsten?', sagt: ['Hinter Zentropia, bei den alten Olivenbäumen. Da kommt keiner hin. Verraten Sie es nicht.', 'Die Salinen, morgens. Die Flamingos sind die einzigen Gäste, die nichts liegen lassen.', 'Am Zierbecken, wenn die Sonne tief steht. Da setze ich mich selbst hin. Nach Feierabend.'], wirkung: { merkeBei: { [GA]: { tipp: '+1' } } } }],
  nah: [
    { wenn: { zustand: 'nass' }, r: 3, sagt: 'Sie tropfen auf den Hibiskus. Der mag das.' },
    { wenn: { hat: 'gaeste-blume' }, r: 3, sagt: 'Die ist runtergefallen. Sagen Sie es.', einmal: 'tag' },
    { r: 2.5, sagt: ['Bitte auf dem Weg bleiben.', 'Vorsicht, der Sprenger geht gleich an.'], einmal: 'tag' }],
  plausch: [['Der Rasen ist braun.', 'Das ist die Stelle vom Junggesellenabschied.'], ['Wer hat die Palme beschnitten?', 'Das war der Wind.', 'Der Wind hatte eine Säge.'], { wenn: { wetter: 'regen' }, zeilen: ['Heute muss ich nicht gießen.', 'Heute gießt er dich.'] }],
  ueberall: [{ wenn: { wetter: 'nachflut' }, ort: 'garten-palace', als: { hand: 'besen' }, tut: 'harkt nach der Flut Liegen aus den Beeten', sag: ['Eine Liege im Oleander, zwei im Hibiskus. Das Beet war gestern fertig.', 'Die Flut gießt gründlich. Zu gründlich.'] }, alarm('garten-palace', 'steht beim Feueralarm im Garten und gießt weiter', 'Wenn es brennt, bin ich der mit dem Schlauch.')],
  plan: [WEG('05:30'),
    ...wetter('06:00', { runde: GARTEN, takt: 40, tut: 'gießt, schneidet und harkt', sag: { 'garten-palace': 'Um sechs gieße ich. Um sieben liegt das erste Handtuch im Beet.', zierbecken: 'Im Zierbecken schwimmen Münzen. Und eine Sonnenbrille. Seit Mai.', 'garten-nord': 'Hinter den Tennisplätzen wächst alles besser. Da tritt keiner drauf.', rondell: 'Das Rondell mähe ich im Kreis. Dann ist mir schwindlig. Dann ist Pause.', 'garten-white-island': 'Drüben ist der Garten größer. Dafür gibt es mehr Liegen im Gras.', minigolf: 'Beim Minigolf schneide ich den Rasen mit der Schere. Bahn vier hat einen Vulkan.' } },
      { ort: 'wirtschaftshof', tut: 'wartet im Wirtschaftshof, dass es aufhört', sag: 'Bei Regen bin ich überflüssig. Das ist auch mal schön.' }),
    { von: '12:00', ort: 'wirtschaftshof', als: { hand: 'glas' }, tut: 'isst im Schatten des Wirtschaftshofs', sag: ['Brot, Tomate, Ruhe. Hier hinten ist das beste Restaurant der Anlage.', 'Die Katzen sitzen daneben. Sie warten auf den Käse.'] },
    ...wetter('13:00', { runde: [...GARTEN].reverse(), takt: 40, tut: 'schneidet nachmittags die Hecken', sag: { 'garten-palace': 'Die Hecke am Pool ist ein Sichtschutz. Dahinter liegen die, die keiner sehen soll.', zierbecken: 'Jemand hat Schaum ins Becken gekippt. Ich tippe auf rosa Hemden.', 'garten-nord': 'Tennisbälle im Beet. Vierzehn heute. Ich verkaufe sie zurück.', rondell: 'In der Mitte steht eine Palme. Jeder fotografiert sie. Sie ist aus Plastik. Die einzige.', 'garten-white-island': 'Nachmittags ist hier Schatten. Deshalb liegen sie hier. Auf meinem Rasen.', minigolf: 'Ein Ball im Vulkan. Ich hole ihn nicht raus. Der Vulkan hat gewonnen.' } },
      { ort: 'personal.lager', tut: 'schärft im Lager die Scheren', sag: 'Scharfe Schere, saubere Hecke. Stumpfe Schere: Kunst.' }),
    WEG('16:00')] });

// ================= Poolboys =================
const PB = 'gaeste-poolboy';
const PB_WAHL = [
  trinkgeld(PB, ['Gracias! Wenn Sie einen Schirm brauchen: Ich kenne die guten.', 'Danke. Dafür drehe ich Ihre Liege zur Sonne. Den ganzen Tag.']),
  { text: 'Kann ich ein frisches Handtuch haben?', wenn: { einmal: 'gaeste-pooltuch-heute', nicht: { hat: 'handtuch' } }, sagt: 'Eins pro Gast und Tag. Bringen Sie es zurück. Sagen Sie es auch den Herren aus Reihe eins.', wirkung: { gib: { handtuch: 1 }, einmal: 'gaeste-pooltuch-heute' } },
  { text: 'Kann ich ein frisches Handtuch haben?', wenn: { hat: 'handtuch' }, sagt: 'Sie haben doch eins. Ich sehe es. Ich sehe alle Handtücher.' },
  { text: 'Beschweren: Reihe eins ist seit sechs belegt', wenn: { einmal: 'gaeste-poolbeschwerde-heute', zeit: ['06:00', '17:30'] }, wirkung: { einmal: 'gaeste-poolbeschwerde-heute' }, chance: { basis: 0.3, ruf: { personal: 0.04 }, zustand: { betrunken: -0.25, voll: -0.4 } },
    gut: { sagt: 'Laut Hausordnung räume ich nach einer Stunde ab. Die ist um. Vier Stück. Wenn einer fragt: Das war der Wind.', wirkung: { einmal: tuecher(3, 4), ruf: { englaender: -2 }, merkeBei: { [PB]: { geraeumt: '+1' } }, tagebuch: 'Der Poolboy hat vier Handtücher aus Reihe eins abgeräumt. Offiziell war es der Wind.' } },
    schlecht: { sagt: 'Hausordnung, Paragraf vier: Ich habe nichts gesehen.', wirkung: { laune: -2 } } },
  { text: 'Halt mir morgen eine Liege frei (400 Sats)', wenn: { nicht: { flag: 'gaeste-liege-deal' } }, kostet: { sats: 400 }, pleite: 'Dafür reichen die Sats nicht.', zeige: 'immer', sperre: 'Für morgen ist schon etwas abgemacht.', sagt: 'Morgen früh fehlen in Reihe eins zwei Handtücher. Wer zuerst da ist, liegt. Ich war es nicht.', wirkung: { flag: { 'gaeste-liege-deal': 'poolboy' }, ruf: { personal: 1 }, zaehle: 'trinkgeld', merkeBei: { [PB]: { deal: '+1' } } } },
  { text: 'Wo ist das Wasser am wärmsten?', sagt: ['Am flachen Ende. Fragen Sie nicht, warum. Dort spielen die Kinder.', 'Im ovalen Pool, nachmittags. Im Palace-Pool liegt um die Zeit zu viel Engländer drin.'] },
];
const PB_NAH = [
  { wenn: heute('gaeste-tuch-heute'), r: 4, sagt: 'Das mit dem Handtuch hab ich gesehen. Ich sag nichts.', wirkung: { merkeBei: { [PB]: { gesehen: '+1' } } } },
  { wenn: { hat: { handtuch: 3 } }, r: 3, sagt: 'Drei Handtücher? Sammeln Sie die?' },
  { wenn: { zustand: 'sonnenbrand' }, r: 3, sagt: 'Schatten ist da drüben. Ich stelle Ihnen einen Schirm hin.', wirkung: { sonne: -4 } },
  { wenn: { zustand: ['betrunken', 'voll'] }, r: 3, sagt: 'Nicht ins Tiefe. Ich habe heute schon zwei rausgeholt.' },
  { r: 2.5, sagt: ['Bitte nicht vom Rand springen.', 'Liege gefällig? Reihe drei hat noch.'], einmal: 'tag' }];
const poolboy = (id, n, P) => figur({ id, name: 'Poolboy', n, versatz: 20, tags: ['personal', 'poolboy'], look: { hemd: '#FFFFFF', hose: '#E0634C', hut: 'kappe', hand: 'besen' }, wahl: PB_WAHL, nah: PB_NAH, sonst: 'Gleich. Ich habe einen Schwimmflügel im Filter.',
  plausch: [['Wie viele Handtücher um sechs?', 'Achtunddreißig.', 'Und Menschen?', 'Null.'], ['Der Filter ist zu.', 'Was ist es diesmal?', 'Ein Gebiss.'], { wenn: { wetter: 'nachflut' }, zeilen: ['Die Liegen schwimmen.', 'Dann hol das Netz.'] }],
  ueberall: [{ wenn: { wetter: 'nachflut' }, ort: P.pool, im: 'wasser', tut: 'fischt nach der Flut Liegen aus dem Pool', sag: ['Vierzehn Liegen im tiefen Teil. Auf einer liegt noch das Handtuch.', 'Normalerweise fische ich Blätter. Heute Möbel.'] },
    alarm(P.sammel, 'pfeift beim Feueralarm alle aus dem Wasser', 'Alle raus! Ja, auch Sie auf der Luftmatratze.')],
  plan: [WEG('05:30'),
    { von: '06:30', ort: P.pool, wenn: { nicht: { wetter: 'nass' } }, tut: 'rückt morgens die Liegen gerade', sag: ['Um sechs lagen schon Handtücher. Ich rücke die Liegen trotzdem gerade. Mit Handtuch.', 'Achtunddreißig Handtücher, kein Mensch. Ich zähle jeden Morgen.'] },
    { von: '06:30', ort: P.pool, tut: 'klappt bei Regen die Schirme zu', sag: 'Bei Regen klappe ich zu. Bei Wind auch. Bei Sonne wieder auf. Das ist der Job.' },
    { von: '08:30', ort: P.pool, platz: 'einstieg', tut: 'misst das Wasser', sag: ['Chlor passt. Temperatur passt. Sonnencreme-Film: wie immer.', 'Sechsundzwanzig Grad. Die Engländer sagen „freezing“. Die Rentner „herrlich“.'] },
    ...wetter('09:30', { runde: P.runde, takt: 25, tut: 'fischt Blätter und Schwimmflügel', sag: P.sag }, { ort: 'personal.waescherei', tut: 'faltet bei Regen Handtücher', sag: 'Bei Regen falte ich. Vierhundert Stück. Der Pool passt auf sich selbst auf.' }),
    PAUSE('13:00'),
    ...wetter('13:45', { ort: P.pool, tut: 'dreht die Schirme nach der Sonne', sag: ['Jede Stunde wandert der Schatten. Jede Stunde wandere ich hinterher.', 'Der Herr dort will Sonne am Kopf und Schatten am Bauch. Ich arbeite daran.'] }, { ort: P.pool, tut: 'schöpft Regenwasser von den Liegen', sag: 'Auf jeder Liege steht ein kleiner Pool. Den leere ich in den großen.' }),
    ...(P.wettbewerb ? [bei('14:30', 'gaeste-arschbombe', { ort: 'pool-palace', platz: 'einstieg', tut: 'wischt beim Wettbewerb den Beckenrand', sag: 'Jede Arschbombe sind vierzig Liter. Ich hole sie mit dem Wischer zurück.' })] : []),
    ...wetter('16:00', { runde: [...P.runde].reverse(), takt: 25, tut: 'sammelt nachmittags Luftmatratzen ein', sag: P.sag2 }, { ort: 'personal.personalraum', tut: 'wartet im Personalraum auf Sonne', sag: 'Kein Gast am Pool. Ich vermisse sie nicht. Sagen Sie das nicht weiter.' }),
    { von: '17:30', ort: P.pool, als: { hand: 'handtuch' }, tut: 'sammelt um halb sechs die Handtücher ein', sag: ['Um halb sechs ist Schluss mit Reservieren. Bis morgen um sechs.', 'Die Löwen-Handtücher gebe ich an der Sportsbar ab. Die wissen dann schon.'] },
    { von: '19:00', ort: P.pool, platz: 'einstieg', tut: 'schließt den Pool ab', sag: 'Der Pool ist zu. Das Schild steht da. Um Mitternacht liegt trotzdem einer drin.' },
    WEG('19:30')] });
const POOLBOYS = [
  poolboy(PB, 2, { pool: 'pool-palace', sammel: 'vorfahrt-palace', wettbewerb: true, runde: ['pool-palace', 'bossa', 'pool-palace', 'kinderpool-palace'],
    sag: { 'pool-palace': 'Ein Schwimmflügel, zwei Pflaster, ein Bändchen. Das war die erste Bahn.', bossa: 'An der Poolbar wische ich jede Stunde. Es klebt trotzdem.', 'kinderpool-palace': 'Im Kinderbecken ist das Wasser wärmer. Ich messe lieber nicht nach, warum.' },
    sag2: { 'pool-palace': 'Sechs Luftmatratzen, ein Krokodil, ein Einhorn. Das Einhorn hat ein Loch.', bossa: 'Die Hocker an der Poolbar stelle ich hoch. Auf einem sitzt noch einer.', 'kinderpool-palace': 'Um fünf treiben hier vierzehn Enten. Aus Gummi. Eine quietscht noch.' } }),
  poolboy(`${PB}-oval`, 1, { pool: 'pool-ovalada', sammel: 'vorfahrt-palace', runde: ['pool-ovalada', 'shake-it', 'pool-ovalada'],
    sag: { 'pool-ovalada': 'Der ovale Pool hat keine Ecken. Der Dreck sammelt sich trotzdem irgendwo. Bei mir.', 'shake-it': 'An der Shake-it-Bar liegen Strohhalme im Wasser. Sieben Stück. Immer sieben.' },
    sag2: { 'pool-ovalada': 'Nachmittags ist hier Aquajogging. Danach finde ich Schaumstoffnudeln in den Büschen.', 'shake-it': 'Ein Eimer treibt im Pool. Leer. Mit Strohhalmen.' } }),
  poolboy(`${PB}-wi`, 2, { pool: 'pool-white-island', sammel: 'vorfahrt-white-island', runde: ['pool-white-island', 'olivera', 'pool-white-island'],
    sag: { 'pool-white-island': 'Der White-Island-Pool ist der große. Mehr Wasser, mehr Liegen, mehr Handtücher um sechs.', olivera: 'An der Olivera fege ich Olivenkerne. Die spucken sie ins Beet. Ich sehe das.' },
    sag2: { 'pool-white-island': 'Vier Reihen Liegen. In Reihe vier liegt nachmittags noch die Zeitung von heute früh.', olivera: 'Die Bar macht um halb sieben zu. Um sechs wollen alle noch drei.' } }),
];

// ================= Rezeption und Pagen =================
const RZ = 'gaeste-rezeption';
const SHUTTLE = [['Zum Strand', 'zufahrt-strand'], ['White Island', 'vorfahrt-white-island'], ['Kreisel (Bus)', 'kreisel'], ['Zentropia', 'zierbecken'], ['Minigolf', 'minigolf']];
const RZ_WAHL = [
  { text: 'Was ist heute los?', sagt: heuteText },
  blume(RZ),
  { text: 'Beschweren: Die Engländer sind zu laut', wenn: { einmal: 'gaeste-laerm-heute' }, wirkung: { einmal: 'gaeste-laerm-heute' }, chance: { basis: 0.4, ruf: { personal: 0.04 }, zustand: { betrunken: -0.3, voll: -0.5 }, traegt: { schick: 0.15 } },
    gut: { sagt: 'Wir schicken jemanden vorbei. Heute bleibt es an der Poolbar ruhiger. Ein wenig.', wirkung: { einmal: 'gaeste-ruhe', ruf: { englaender: -2 }, merkeBei: { [RZ]: { beschwerde: '+1' } }, tagebuch: 'An der Rezeption über den Lärm beschwert. Es hat geholfen. Die Engländer wissen, von wem es kam.' } },
    schlecht: { sagt: 'Das ist die Urlaubsfreude anderer Gäste. Wir notieren es. Gern.', wirkung: { laune: -2, merkeBei: { [RZ]: { beschwerde: '+1' } } } } },
  { text: 'Für die Kaffeekasse (200 Sats)', kostet: { sats: 200 }, pleite: 'Dafür reichen die Sats nicht.', zeige: 'immer', sagt: ['Oh! Danke. Brauchen Sie ein zweites Kopfkissen? Sagen Sie einfach Bescheid.', 'Sehr aufmerksam. Ihr Name steht jetzt mit Sternchen im System.'], wirkung: { ruf: { personal: 2 }, zaehle: 'trinkgeld', merkeBei: { [RZ]: { tip: '+1' } } } },
  { text: 'Wo ist …?', sagt: 'La Sal: hinter Ihnen rechts. Sportsbar: durch die Halle links. Strand: geradeaus bis es nass wird. Alles andere: den Schildern nach, die wir nicht haben.' },
];
const RZ_VOR = [
  { id: 'bekannt', wenn: { zaehler: { erwischt: 3 } }, einmal: 'tag', sagt: 'Ah. Der Herr vom Personalgang. Die Security hat uns Ihr Foto gezeigt. Dreimal.', wirkung: { laune: -1 }, wahl: RZ_WAHL },
  { id: 'noergler', wenn: { merk: { [`${RZ}.beschwerde`]: 3 } }, einmal: 'tag', sagt: 'Guten Tag! Sie haben sicher wieder ein Anliegen. Ich habe das Formular schon vorbereitet.', wahl: RZ_WAHL },
  { id: 'gold', wenn: { band: 'gold' }, einmal: 'tag', sagt: 'Guten Tag! Schön, dass Sie bei uns sind. Darf ich Ihnen etwas bringen lassen?', wirkung: { laune: 2 }, wahl: RZ_WAHL },
];
const RZ_NAH = [
  { wenn: { zustand: 'nass' }, r: 3.5, sagt: 'Sie tropfen auf den Marmor.' },
  { wenn: { zaehler: { erwischt: 3 } }, r: 3, sagt: 'Die Tür rechts ist nur für Personal. Immer noch.' },
  { wenn: { traegt: { tag: ['schick'] } }, r: 3, sagt: 'Sehr elegant heute.' },
  { wenn: { merk: { [`${RZ}.tip`]: 1 } }, r: 3, sagt: 'Guten Tag! Alles zu Ihrer Zufriedenheit?', einmal: 'tag' },
  { r: 2.5, sagt: k => (k.l.min < 720 ? 'Guten Morgen! Gut geschlafen?' : k.l.min < 1140 ? 'Guten Tag!' : 'Guten Abend!'), einmal: 'tag' }];
const RZ_PLAUSCH = [['Die 4112 will Meerblick.', 'Die 4112 hat Meerblick.', 'Sie will mehr Meer.'], ['Wer hat die Zimmerkarten sortiert?', 'Niemand.', 'Das erklärt einiges.'], ['Wie viele Anreisen?', 'Vierzig. Und ein Koffer ohne Gast.'],
  { wenn: { wetter: 'regen' }, zeilen: ['Jetzt kommen sie alle und fragen nach dem Wetter.', 'Sag: morgen Sonne.', 'Das sage ich seit Dienstag.'] }];
const empfang = (id, n, x) => figur({ id, name: 'Rezeption', n, versatz: 0, tags: ['personal', 'rezeption'], look: { hemd: '#FFFFFF', hose: '#28282F', kurz: false, hut: '', hand: 'klemmbrett' }, vor: RZ_VOR, wahl: RZ_WAHL, nah: RZ_NAH, plausch: RZ_PLAUSCH, sonst: 'Einen Moment, bitte.',
  ueberall: [alarm(x.sammel, 'hakt beim Feueralarm die Zimmerliste ab', ['Zimmer 3102? Sind Sie das? Dann sind Sie gerettet. Bitte hier unterschreiben.', 'Bitte bleiben Sie am Sammelplatz. Die Bar ist kein Sammelplatz.'])], plan: x.plan });
const amPult = (von, ort, tut, sag) => ({ von, ort, platz: 'personal', was: 'staff', tut, sag });
const EMPFANG = [
  empfang(RZ, 3, { sammel: 'vorfahrt-palace', plan: [
    amPult('05:30', 'lobby-palace.rezeption', 'steht seit halb sechs am Empfang', ['Um halb sechs kommt nur Hildegard vorbei. Sie fragt, ob das La Sal schon auf hat. Es hat nicht auf.', 'Die Nacht war ruhig. Zwei Zimmerkarten, ein Koffer, ein Herr, der sein Hotel suchte. Es war dieses.']),
    amPult('09:00', 'lobby-palace.rezeption', 'checkt Abreisende aus', ['Drei Wasser aus der Minibar. Jeder schwört, er war es nicht.', 'Bis zehn müssen alle raus. Um zehn nach zehn stehen sie hier. Alle.']),
    PAUSE('12:00'),
    amPult('12:30', 'lobby-palace.rezeption', 'beantwortet mittags dieselbe Frage', ['„Wann wird das Wetter besser?“ Ich bin die Rezeption. Nicht der Himmel.', 'Nein, WLAN gibt es nur in der Lobby. Fragen Sie den jungen Mann dort, der sitzt seit Montag neben dem Router.']),
    { von: '14:30', ort: 'personal.personalraum', platz: 'spind', tut: 'zieht nach der Frühschicht die Schuhe aus', sag: 'Neun Stunden stehen. Meine Füße sind jetzt Gäste. Die liegen.' },
    WEG('14:50')] }),
  empfang(`${RZ}-spaet`, 3, { sammel: 'vorfahrt-palace', plan: [WEG('05:30'), UMZ('14:10'),
    amPult('14:30', 'lobby-palace.rezeption', 'checkt die Anreisenden ein', ['Zimmer ist ab drei fertig. Es ist halb drei. Ja, ich weiß, wie lange der Flug war.', 'Meerblick, hohe Etage, weit weg vom Aufzug, nah am Pool. Wir haben ein Zimmer. Es kann eins davon.']),
    PAUSE('19:30'),
    amPult('20:00', 'lobby-palace.rezeption', 'hat Abenddienst am Empfang', ['Abends kommen die verlorenen Zimmerkarten. Vier bis jetzt. Der Rekord sind elf.', 'Der Herr aus der Sportsbar wollte in die 3102. Er wohnt in der 2103. Passiert.']),
    amPult('23:00', 'lobby-palace.rezeption', 'hält nachts die Stellung', ['Nachts höre ich die Engländer heimkommen. Sie singen leise. Für ihre Verhältnisse.', 'Um Mitternacht fragt immer einer nach Pizza. Wir haben keine. Er fragt morgen wieder.'])] }),
  empfang(`${RZ}-wi`, 2, { sammel: 'vorfahrt-white-island', plan: [
    amPult('05:30', 'savina.rezeption', 'steht morgens am Empfang von White Island', ['White Island ist das ruhigere Haus. Sagen wir. Drüben sagen sie dasselbe.', 'Die Hälfte will ins Palace umziehen. Die andere Hälfte kommt gerade von dort.']),
    { von: '11:30', ort: 'savina.halle', tut: 'ordnet die Prospekte', sag: 'Minigolf, Tretboot, Seminar. Die Prospekte vom Seminar gehen am besten. Die legt jemand nach.' },
    amPult('12:00', 'savina.rezeption', 'checkt am Nachmittag ein', ['Ihr Zimmer ist im anderen Haus. Dreihundert Meter. Der Page fährt Sie. Wenn er wach ist.', 'Das goldene Bändchen gibt es hier. Wenn man es gebucht hat. Sonst gibt es Blau.']),
    amPult('18:00', 'savina.rezeption', 'hat Abenddienst in White Island', ['Abends ist es hier still. Bis die Savina-Bar das Spiel zeigt.', 'Ein Gast hat nach dem Weg zum Meer gefragt. Um elf. In Badehose. Ich habe ihm ein Handtuch mitgegeben.'])] }),
  figur({ id: 'gaeste-spa', name: 'Spa-Empfang', n: 2, versatz: 0, tags: ['personal', 'spa'], look: { hemd: '#FFFFFF', hose: '#FFFFFF', kurz: false, hut: '' }, sonst: 'Pst.',
    wahl: [trinkgeld(RZ, ['Namasté. Oder wie man hier sagt: gracias.'], 100, 1),
      { text: 'Nacken kurz durchkneten? (einmal am Tag)', wenn: { einmal: 'gaeste-nacken-heute' }, wirkung: { einmal: 'gaeste-nacken-heute' }, chance: { basis: 0.3, ruf: { personal: 0.05 }, zustand: { 'gaeste-zerrung': 0.3 } },
        gut: { sagt: 'Setzen Sie sich. Zwei Minuten. Sie sind verspannt wie ein Liegestuhl.', wirkung: { erholung: 12, laune: 3, ende: 'gaeste-zerrung' } }, schlecht: { sagt: 'Massagen bitte mit Termin. Der nächste freie ist am Donnerstag. In drei Wochen.', wirkung: { laune: -1 } } },
      { text: 'Was kostet die Ruhe hier?', sagt: ['Die Ruhe ist inklusive. Das Öl kostet extra.', 'Flüstern ist gratis. Alles andere steht im Prospekt.'] }],
    nah: [{ wenn: { team: 'viktor' }, r: 4, sagt: 'Vor der Sauna bitte duschen. Auch der Herr dort hinten.' }, { wenn: { zustand: ['betrunken', 'voll'] }, r: 3, sagt: 'Pst. Bitte. Hier wird geruht.' }, { r: 2.5, sagt: ['Pst.', 'Willkommen im Zentropia. Bitte flüstern.'], einmal: 'tag' }],
    plausch: [['Der Whirlpool blubbert nicht.', 'Dann ist er kaputt.', 'Oder leer.']],
    plan: [WEG('05:30'),
      { von: '08:30', ort: 'spa.empfang', platz: 'personal', was: 'spa', tut: 'faltet am Spa-Empfang Handtücher', sag: ['Handtücher links, Bademäntel rechts, Stimme unten.', 'Vor der Sauna duschen. Es steht auf sechs Schildern. In vier Sprachen.'] },
      { von: '13:00', ort: 'spa.flur', tut: 'füllt im Flur das Gurkenwasser auf', sag: 'Gurkenwasser. Schmeckt nach nichts. Kostet nichts. Alle lieben es.' },
      { von: '13:30', ort: 'spa.empfang', platz: 'personal', was: 'spa', tut: 'vergibt Massagetermine', sag: ['Heute ist voll. Morgen ist voll. Es regnet, also wollen alle.', 'Die Hot-Stone-Massage? Die Steine sind gerade im Urlaub. Scherz. Um vier.'] },
      WEG('20:00')] }),
  figur({ id: 'gaeste-page', name: 'Page', n: 3, versatz: 20, tags: ['personal', 'page'], look: { hemd: '#B03B2B', hose: '#28282F', kurz: false, hut: 'kappe', hand: 'koffer' }, sonst: 'Sofort. Der Koffer geht vor.',
    vor: [{ id: 'shuttle', nur: true, sagt: 'Wohin? Festhalten müssen Sie sich selbst.', wahl: [...SHUTTLE.map(([text, ort]) => ({ text, kostet: { sats: 80 }, pleite: 'Achtzig Sats. Die haben Sie gerade nicht.', zeige: 'immer', sagt: 'Einsteigen. Füße rein. Der Wagen hat keine Türen.', wirkung: { versetze: { ort }, zaehle: 'gaeste-shuttle', laune: 1, merkeBei: { 'gaeste-page': { fahrt: '+1' } } } })), { text: 'Doch nicht' }] }],
    wahl: [
      { text: 'Golfwagen-Shuttle (80 Sats)', sagt: 'Der Wagen steht draußen.', weiter: 'shuttle' },
      trinkgeld('gaeste-page', ['Danke! Ihren Koffer trage ich ab jetzt zuerst.', 'Gracias. Ich wusste, dass Sie großzügig sind. Am Gang erkennt man das.']),
      { text: 'Wann kommt der nächste Bus?', sagt: ['Vormittags gegen halb zehn, nachmittags gegen halb vier. Der Fahrer sagt: pünktlich. Der Fahrer sagt viel.', 'Wenn die Abreisenden nervös werden, kommt er in zehn Minuten. Das ist zuverlässiger als der Fahrplan.'] }],
    nah: [
      { wenn: { ereignis: 'weltlauf-reisebus' }, r: 4, sagt: 'Vierzig Koffer. Alle schwarz. Alle „meiner“.' },
      { wenn: { merk: { 'gaeste-abreise.koffer': 1 } }, r: 3, sagt: 'Sie tragen Koffer? Da tragen Sie mein Trinkgeld.', einmal: 'tag' },
      { r: 2.5, sagt: ['Gepäck?', 'Shuttle gefällig?'], einmal: 'tag' }],
    plausch: [['Wem gehört der rote Koffer?', 'Niemandem. Seit Juni.'], ['Der Bus ist da.', 'Welcher?', 'Der falsche.']],
    ueberall: [{ wenn: { ereignis: 'weltlauf-reisebus' }, ort: 'kreisel', platz: 'bus', tut: 'lädt am Bus Koffer aus', sag: ['Vierzig Koffer aus einem Bus. Der Bus hat dreißig Plätze. Ich frage nicht.', 'Jeder Koffer wiegt zweiundzwanzig Kilo. Genau. Die haben alle gewogen.'] },
      alarm('vorfahrt-palace', 'schiebt beim Feueralarm den Gepäckwagen ins Freie', 'Die Koffer sind gerettet. Die Gäste kommen gleich.')],
    plan: [WEG('05:30'),
      { von: '07:00', ort: 'lobby-palace.eingang', platz: 'geraet', was: 'gepaeckwagen', tut: 'poliert den Gepäckwagen', sag: ['Messing. Jeden Morgen. Die Gäste fassen ihn an, dann fange ich von vorn an.', 'Der Wagen ist älter als ich. Er quietscht nur bei schweren Koffern. Also immer.'] },
      { von: '09:00', runde: ['lobby-palace.eingang', 'vorfahrt-palace', 'kreisel'], takt: 15, tut: 'schleppt Koffer zwischen Lobby und Bus', sag: { 'lobby-palace.eingang': 'Zehn Koffer warten hier. Neun gehören jemandem.', 'vorfahrt-palace': 'An der Vorfahrt wird gehupt. Das Taxi will los. Der Gast sucht noch seinen Pass.', kreisel: 'Am Kreisel hält der Bus. Bis alle drin sind, habe ich zweimal Pause gemacht. Im Kopf.' } },
      PAUSE('11:45'),
      ...wetter('12:15', { ort: 'vorfahrt-palace', platz: 'geraet', was: 'caddy', tut: 'wartet am Golfwagen auf Fahrgäste', sag: ['Der Wagen fährt fünfzehn. Bergab zwanzig. Ich sage immer: Festhalten.', 'Shuttle? Achtzig Sats. Dafür laufe ich nicht, dafür fahren Sie.'] }, { ort: 'lobby-palace.eingang', tut: 'hält bei Regen Schirme bereit', sag: 'Zwölf Schirme. Elf kommen nie zurück. Der zwölfte ist kaputt.' }),
      { von: '15:00', runde: ['kreisel', 'vorfahrt-palace', 'lobby-palace.eingang'], takt: 15, tut: 'holt die Anreisenden vom Bus', sag: { kreisel: 'Die Neuen steigen aus und bleiben stehen. Alle. In der Tür.', 'vorfahrt-palace': '„Ist das unser Hotel?“ Das fragen sie hier. Zehn Meter vor dem Schild.', 'lobby-palace.eingang': 'Ich stelle die Koffer in eine Reihe. Sie nehmen trotzdem den falschen.' } },
      { von: '17:30', ort: 'lobby-palace.eingang', platz: 'geraet', was: 'gepaeckwagen', tut: 'sortiert liegengebliebene Koffer', sag: 'Drei Koffer ohne Namen. Einer tickt. Es ist ein Wecker. Hoffe ich.' },
      WEG('20:00')] }),
];

// ================= Security, Rettungsschwimmer, Technik, Lieferanten =================
const SC = 'gaeste-security';
const BLIND = heute('gaeste-security-blind');
const SC_WAHL = [
  { text: 'Bändchen zeigen', wenn: { band: 'gold' }, sagt: 'Gold. Angenehmen Aufenthalt. Wenn etwas ist: Ich bin der mit dem Funkgerät.', wirkung: { laune: 1 } },
  { text: 'Bändchen zeigen', wenn: { band: 'blau', nicht: { band: 'gold' } }, sagt: 'Blau. Passt. Weitergehen.' },
  { text: 'Bändchen zeigen', wenn: { nicht: { band: 'blau' } }, sagt: 'Ohne Bändchen kommen Sie hier nicht weiter. Ab zur Rezeption.', wirkung: { versetze: { ort: 'lobby-palace.rezeption', platz: 'theke' }, ruf: { personal: -1 } } },
  { text: 'Du hast mich heute nicht gesehen (500 Sats)', wenn: { einmal: 'gaeste-security-blind' }, kostet: { sats: 500 }, pleite: 'So viel haben Sie nicht dabei.', zeige: 'immer', sperre: 'Heute sieht er Sie ohnehin nicht.', sagt: 'Ich sehe heute schlecht. Das Alter. Gehen Sie.', wirkung: { einmal: 'gaeste-security-blind', merkeBei: { [SC]: { geld: '+1' } }, tagebuch: 'Die Security bestochen. Heute sind wir Luft.' } },
  { text: 'Ein Dosenbier für nach Feierabend?', wenn: { hat: 'dosenbier', einmal: 'gaeste-security-blind' }, kostet: { dosenbier: 1 }, chance: { basis: 0.45, ruf: { personal: 0.03 } },
    gut: { sagt: 'Nach Feierabend. Stellen Sie es da hin. Ich habe nichts angenommen und nichts gesehen.', wirkung: { einmal: 'gaeste-security-blind', merkeBei: { [SC]: { bier: '+1' } } } },
    schlecht: { sagt: 'Das ist ein Bestechungsversuch. Das Bier ist beschlagnahmt.', wirkung: { ruf: { personal: -1 }, merkeBei: { [SC]: { versuch: '+1' } } } } },
  { text: 'Wann ist hier Schichtwechsel?', wenn: { ruf: { personal: 3 } }, sagt: 'Um halb acht gehe ich meine Runde durch den Personalgang, über den Hof, aufs Dach und zurück. So lange steht an der Tür keiner. Das haben Sie nicht von mir.', wirkung: { merkeBei: { [SC]: { verraten: '+1' } } } },
  { text: 'Wann ist hier Schichtwechsel?', wenn: { nicht: { ruf: { personal: 3 } } }, sagt: 'Das geht Sie nichts an. Warum fragen Sie?', wirkung: { merkeBei: { [SC]: { neugierig: '+1' } } } },
  { text: 'Beschweren: Die Engländer sind laut', sagt: 'Die tun nichts. Die singen nur. Ich habe es geprüft. Drei Abende lang.' },
];
const SC_VOR = [{ id: 'bekannt', wenn: { zaehler: { erwischt: 3 } }, einmal: 'tag', sagt: 'Sie kenne ich. Dreimal hinten erwischt. Ihr Foto hängt bei uns im Spind. Neben dem vom Junggesellenabschied.', wirkung: { laune: -1 }, wahl: SC_WAHL },
  { id: 'neugierig', wenn: { merk: { [`${SC}.neugierig`]: 2 } }, einmal: 'tag', sagt: 'Sie fragen viel. Nach Schichten, nach Türen. Ich schreibe das auf.', wahl: SC_WAHL }];
const SC_NAH = [
  { wenn: { traegt: { tag: 'kittel' } }, r: 4, sagt: 'Schichtbeginn war um sechs. Los, rein.' },
  { wenn: { zustand: 'voll' }, r: 4, sagt: 'Alles gut bei Ihnen? Nein. Sehe ich.' },
  { wenn: { nicht: { band: 'blau' } }, r: 4, sagt: 'Moment. Bändchen?', einmal: 'besuch' },
  { wenn: { zaehler: { erwischt: 1 } }, r: 4, sagt: 'Ich behalte Sie im Auge.', einmal: 'tag' },
  { wenn: BLIND, r: 3, sagt: '…', einmal: 'tag' },
  { r: 2.5, sagt: ['Guten Tag.', 'Alles in Ordnung hier.'], einmal: 'tag' }];
const security = (id, n, x) => figur({ id, name: 'Security', n, versatz: x.versatz ?? 30, tags: ['personal', 'security'], look: { hemd: '#28282F', hose: '#28282F', kurz: false, hut: 'kappe', brille: true, hand: 'handy' }, vor: SC_VOR, wahl: SC_WAHL, nah: SC_NAH, sonst: 'Weitergehen.',
  plausch: [['Tür eins?', 'Zu.', 'Tür zwei?', 'Auch zu. Glaube ich.'], ['Hast du den vom Dach gesehen?', 'Welchen?', 'Dann war da keiner.'], ['Was war das für ein Geräusch?', 'Die Katze.', 'Die Katze hat geniest?']],
  ueberall: [alarm(x.sammel || 'vorfahrt-palace', 'regelt beim Feueralarm den Sammelplatz', ['Zügig, nicht rennen. Zügig. Das ist kein Büfett.', 'Alle hierher. Nein, nicht zur Bar. Hierher.']), ...(x.ueberall || [])], plan: x.plan });
const NACHTRUNDE = ['pool-palace', 'pool-ovalada', 'bruecke', 'strand-palace', 'wirtschaftshof', 'parkplatz-nord'];
const SECURITY = [
  security(SC, 2, { plan: [
    { von: '05:30', ort: 'lobby-palace.rezeption', platz: 'tuer', was: 'personal', tut: 'steht vor der Tür „Nur für Personal“', sag: ['Hier geht es nur für Personal durch. Sie sind kein Personal. Ich erkenne das an den Flip-Flops.', 'Hinter der Tür ist nichts Spannendes. Deshalb stehe ich davor.'] },
    { von: '07:30', runde: ['personal.gang', 'personal.anlieferung', 'lieferhof', 'personal.treppenhaus', 'dach-lobby', 'personal.gang', 'lobby-palace.rezeption'], takt: 20, tut: 'dreht die Runde durch den Personalbereich', sag: { 'personal.gang': 'Im Gang ist alles ruhig. Zu ruhig. Das sage ich jeden Tag, falls es mal stimmt.', 'personal.anlieferung': 'An der Anlieferung fehlt eine Kiste. Sie fehlt jeden Tag. Es ist die mit dem Käse.', lieferhof: 'Im Hof sitzen die Katzen. Die melden mir alles. Gegen Thunfisch.', 'personal.treppenhaus': 'Die Treppe führt aufs Dach. Da oben ist nichts. Außer der Aussicht. Und meiner Thermoskanne.', 'dach-lobby': 'Hier oben sieht man die ganze Anlage. Jeden, der hinten herumschleicht. Theoretisch.', 'lobby-palace.rezeption': 'Zurück an der Tür. Zehn Minuten stehen. Dann wieder los.' } },
    PAUSE('12:00'),
    { von: '12:30', ort: 'lobby-palace.rezeption', platz: 'tuer', was: 'personal', tut: 'bewacht mittags die Personaltür', sag: ['Mittags wollen alle durch diese Tür. Weil dahinter die Küche ist. Es riecht bis hier.', 'Die Tür steht manchmal offen. Das ist kein Angebot.'] },
    { von: '15:00', runde: ['personal.gang', 'personal.waescherei', 'personal.fundbuero', 'personal.anlieferung', 'lieferhof', 'wirtschaftshof', 'lobby-palace.rezeption'], takt: 20, tut: 'kontrolliert am Nachmittag Lager und Höfe', sag: { 'personal.gang': 'Nachmittags stehen hier die Wäschewagen. Dahinter könnte sich einer verstecken. Ich gucke nie nach.', 'personal.waescherei': 'In der Wäscherei ist es so laut, dass ich mein Funkgerät nicht höre. Angenehm.', 'personal.fundbuero': 'Im Fundbüro liegen vierzig Sonnenbrillen. Ich trage jeden Tag eine andere.', 'personal.anlieferung': 'Die zweite Fuhre kommt um drei. Dosenbier. Paletten. Ich zähle, die Engländer trinken.', lieferhof: 'Der Hof ist gesperrt für Gäste. Das Schild ist umgefallen. Seit März.', wirtschaftshof: 'Im Wirtschaftshof isst der Gärtner. Ich kontrolliere sein Brot. Es ist gut.', 'lobby-palace.rezeption': 'Tür steht. Ich stehe. Wir haben das gut im Griff.' } },
    { von: '19:00', ort: 'lobby-palace.rezeption', platz: 'tuer', was: 'personal', tut: 'steht abends an der Personaltür', sag: ['Abends ist die Küche offen und die Tür zu. Für Sie.', 'Um zehn gehe ich noch einmal durch. Bis dahin: Hier ist zu.'] },
    { von: '22:00', runde: ['personal.gang', 'personal.kueche', 'personal.anlieferung', 'lieferhof', 'lobby-palace.rezeption'], takt: 25, tut: 'macht die letzte Runde des Tages', sag: { 'personal.gang': 'Nachts brummt nur die Kühlung. Und ich.', 'personal.kueche': 'Die Küche ist kalt. Auf dem Herd steht ein Topf. Den hat mir der Koch hingestellt.', 'personal.anlieferung': 'Die Katzen wechseln die Schicht. Die graue übernimmt.', lieferhof: 'Im Hof ist es dunkel. Ich leuchte in jede Ecke. In einer sitzt immer einer und raucht.', 'lobby-palace.rezeption': 'Letzte Station. Die Rezeption gibt mir einen Kaffee. Das ist Tradition.' } }] }),
  security(`${SC}-tor`, 2, { versatz: 0, plan: [
    { von: '05:30', ort: 'vorfahrt-palace', tut: 'steht morgens an der Vorfahrt', sag: ['Um die Zeit kommen nur Lieferanten und Heimkehrer. Die Heimkehrer erkenne ich am Gang.', 'Guten Morgen. Bändchen? Danke. Schuhe? Auch gut. Weiter.'] },
    { von: '09:00', ort: 'lobby-palace.eingang', platz: 'tuer', tut: 'kontrolliert am Eingang Bändchen', sag: ['Blau heißt all inclusive. Gold heißt mehr. Ohne heißt: zur Rezeption.', 'Ich gucke auf Handgelenke. Den ganzen Tag. Ich träume von Handgelenken.'] },
    PAUSE('13:00'),
    { von: '13:30', ort: 'lobby-palace.eingang', platz: 'tuer', tut: 'passt nachmittags am Eingang auf', sag: ['Nachmittags kommen die vom Strand. Mit Sand. Ich sage nichts. Die Putzkolonne sagt es.', 'Einer wollte mit dem Tretboot durch die Lobby. Als Abkürzung.'] },
    ...wetter('18:00', { ort: 'the-stage', tut: 'steht am Theater', sag: ['Bei der Show stehe ich hinten. Ich kenne jede Nummer. Die mit den Tellern geht jedes dritte Mal schief.', 'Wer zu viel hatte, bleibt draußen. Wer viel zu viel hatte, glaubt, er ist die Show.'] }, { ort: 'lobby-palace.eingang', tut: 'steht am Regenabend in der Lobby', sag: 'Bei Regen ist die Lobby voll. Ich stehe im Weg. Beruflich.' }),
    { von: '21:30', ort: 'xtra-time', platz: 'tuer', tut: 'steht an der Tür der Sportsbar', sag: ['Nach dem Spiel gehen sie singend. Das ist erlaubt. Stuhl mitnehmen nicht.', 'Hier fliegt bei jedem Tor Bier. Ich stehe absichtlich an der Tür.'] }] }),
  security(`${SC}-nacht`, 3, { versatz: 40, plan: [
    ...wetter('05:30', { ort: 'strand-palace', tut: 'weckt am Strand die Übernachter', sag: ['Guten Morgen, die Herren. Das ist eine Liege, kein Zimmer.', 'Sieben in rosa Hemden. Jede Nacht dieselben sieben. Ich decke sie inzwischen zu.'] }, { ort: 'lobby-palace.sitzgruppe', tut: 'weckt in der Lobby die Übernachter', sag: 'Die Sitzgruppe ist kein Schlafsaal. Sagen Sie das den rosa Hemden.' }),
    UMZ('07:00'), WEG('07:20'), UMZ('19:30'),
    ...wetter('20:00', { runde: NACHTRUNDE, takt: 20, tut: 'läuft die Nachtrunde', sag: { 'pool-palace': 'Der Pool ist ab sieben zu. Um zehn sitzt der Erste drin. Mit Bier.', 'pool-ovalada': 'Am ovalen Pool ist nachts nur ein Pärchen. Jede Nacht ein anderes.', bruecke: 'Auf der Brücke bleibe ich kurz stehen. Dienstlich. Wegen der Aussicht.', 'strand-palace': 'Am Strand zähle ich Liegen. Und die, die darauf schlafen.', wirtschaftshof: 'Im Wirtschaftshof raschelt es. Katze oder Gast. Die Katze grüßt wenigstens.', 'parkplatz-nord': 'Auf dem Parkplatz steht seit Mai ein Mietwagen. Der Mieter ist längst abgereist.' } },
      { runde: ['lobby-palace.eingang', 'lobby-palace.salinas', 'xtra-time'], takt: 25, tut: 'läuft die Nachtrunde im Trockenen', sag: { 'lobby-palace.eingang': 'Bei Regen laufe ich innen. Dreimal im Kreis ist auch eine Runde.', 'lobby-palace.salinas': 'In der Halle ist heute jeder Stuhl besetzt. Ich stehe.', 'xtra-time': 'Die Sportsbar bei Regen: voll bis unter die Bildschirme.' } })] }),
  security(`${SC}-wi`, 2, { sammel: 'vorfahrt-white-island', plan: [
    { von: '05:30', ort: 'savina.halle', tut: 'steht morgens in der Halle von White Island', sag: ['White Island ist ruhig. Deshalb habe ich mich hierher versetzen lassen.', 'Drüben haben sie den Personalgang. Hier haben wir nur einen Geldautomaten. Der ist braver.'] },
    ...wetter('08:00', { runde: ['vorfahrt-white-island', 'pool-white-island', 'parkplatz-ost', 'garten-white-island'], takt: 30, tut: 'dreht die Runde um White Island', sag: { 'vorfahrt-white-island': 'An der Vorfahrt halten die Taxis. Und einer, der seit Jahren behauptet, er sei ein Taxi.', 'pool-white-island': 'Am Pool gucke ich nur. Für alles im Wasser ist der Poolboy da.', 'parkplatz-ost': 'Der Ostparkplatz ist halb Liegewiese. Ich habe es aufgegeben.', 'garten-white-island': 'Im Garten liegen Leute im Gras, die eine Liege hätten. Die Liege liegt daneben.' } },
      { ort: 'savina.halle', tut: 'bewacht bei Regen den Geldautomaten', sag: 'Bei Regen stehen alle hier und starren auf den Automaten. Er gibt trotzdem nicht mehr.' }),
    PAUSE('13:00'),
    { von: '13:40', ort: 'savina.savina', tut: 'steht in der Savina-Bar', sag: ['Vier Bildschirme, zwei Automaten, ein Problem pro Abend. Meistens der Automat.', 'Abends singen sie hier wie drüben. Nur eine Terz tiefer.'] },
    WEG('22:30')] }),
];
const SONSTIGE = [
  figur({ id: 'gaeste-rettung', name: 'Rettungsschwimmer', n: 2, versatz: 0, tags: ['personal', 'rettung'], look: { hemd: '#E0634C', hose: '#E0634C', hut: 'kappe', brille: true }, sonst: 'Zwischen den Fahnen schwimmen.',
    wahl: [
      { text: 'Ist Baden erlaubt?', sagt: k => (k.l.wetter?.schoen ? 'Grüne Fahne. Schwimmen Sie. Aber nicht bis zu den Tretbooten. Die lenken nicht.' : 'Rote Fahne. Bei dem Wetter geht keiner rein. Auch nicht „nur kurz“.') },
      { text: 'Schon jemanden gerettet heute?', sagt: ['Zwei Luftmatratzen und einen Hut. Der Hut hat sich bedankt.', 'Einen Engländer. Er stand im Knietiefen und rief um Hilfe. Sein Bier trieb ab.', 'Ein Tretboot. Es fuhr im Kreis. Seit einer Stunde. Sie hatten nur links getreten.'], wirkung: { merkeBei: { 'gaeste-rettung': { plausch: '+1' } } } },
      { text: 'Sonnencreme auf dem Rücken, bitte', wenn: { ohne: 'gaeste-eingecremt', ruf: { personal: 2 } }, sagt: 'Dienstlich. Sonnenbrand ist auch ein Notfall. Stillhalten.', wirkung: { zustand: { 'gaeste-eingecremt': 150 } } }],
    nah: [{ wenn: { fahrzeug: true }, r: 7, sagt: 'Nicht in den Schwimmbereich!', einmal: 'besuch' }, { wenn: { zustand: ['betrunken', 'voll'] }, r: 4, sagt: 'Sie gehen heute nicht ins Wasser. Das war keine Frage.' }, { wenn: { zustand: 'sonnenbrand' }, r: 3, sagt: 'Raus aus der Sonne. Das ist eine Anweisung.' }, { r: 2.5, sagt: ['Alles im Blick.', 'Schwimmen nur zwischen den Fahnen.'], einmal: 'tag' }],
    plausch: [['Siehst du den da draußen?', 'Das ist eine Boje.', 'Sie winkt.']],
    plan: [WEG('05:30'),
      ...wetter('09:30', { ort: 'rettungsturm', platz: 'turm', tut: 'sitzt auf dem Rettungsturm', sag: ['Von hier oben sehe ich alles. Vor allem die, die so tun, als könnten sie schwimmen.', 'Der Turm ist kein Fotostudio. Das sage ich vierzigmal am Tag.'] }, { ort: 'rettungsturm', tut: 'zieht bei Regen die rote Fahne auf', sag: 'Rot. Heißt: Niemand geht rein. Einer versucht es immer.' }),
      ...wetter('14:00', { runde: ['strand-mitte', 'wassersport', 'strand-palace'], takt: 30, tut: 'geht am Wasser Streife', sag: { 'strand-mitte': 'Am Wasser entlang. Jeder dritte fragt nach Quallen. Es gibt keine. Heute.', wassersport: 'Die Tretboote zähle ich abends. Es sind immer weniger als morgens.', 'strand-palace': 'Vor dem Palace liegen die meisten. Im Wasser sind die wenigsten. Gut für mich.' } }, { ort: 'portofino.halle', tut: 'trinkt im Portofino Kaffee und guckt aufs Meer', sag: 'Dienst ist Dienst. Ich gucke aufs Meer. Von drinnen.' }),
      WEG('18:30')] }),
  figur({ id: 'gaeste-techniker', name: 'Techniker', n: 1, tags: ['personal', 'techniker'], look: { hemd: '#3F8EF5', hose: '#28282F', kurz: false, hut: 'kappe', hand: 'eimer' }, sonst: 'Gleich. Erst muss ich wissen, was es ist.',
    wahl: [
      { text: 'Die Klimaanlage in 3102 … (ein Dosenbier)', wenn: { hat: 'dosenbier', nicht: { flag: 'gaeste-klima' } }, kostet: { dosenbier: 1 }, sagt: 'Die 3102? Die steht auf „Eco“. Ich stelle sie auf „Urlaub“. Heute Nacht schlafen Sie wie im Kühlhaus.', wirkung: { flag: 'gaeste-klima', merkeBei: { 'gaeste-techniker': { bier: '+1' } }, tagebuch: 'Der Techniker stellt die Klimaanlage um. Gegen ein Dosenbier.' } },
      { text: 'Was ist heute kaputt?', sagt: ['Der Aufzug im Flügel 4000, die Eismaschine im 2000er und mein Rücken.', 'Nichts. Das macht mir Sorgen.', 'Die Klimaanlage auf dem Dach macht ein Geräusch. Entweder ein Lager oder eine Möwe.'] },
      { text: 'Warum fällt der Strom aus?', sagt: 'Weil vierhundert Leute gleichzeitig föhnen. Und weil die Sicherung von 1987 ist. Ich habe sie lieb.' }],
    nah: [{ wenn: { ereignis: 'weltlauf-stromausfall' }, r: 5, sagt: 'Nicht ich! Die Sicherung!', einmal: 'besuch' }, { wenn: { flag: 'gaeste-klima' }, r: 3, sagt: 'Heute Nacht: Kühlhaus. Versprochen.', einmal: 'tag' }, { r: 2.5, sagt: ['Vorsicht, Leiter.', 'Nicht anfassen. Das ist heiß. Oder kalt.'], einmal: 'tag' }],
    plausch: [['Hast du den Zehner-Schlüssel?', 'Den hat die Möwe.']],
    ueberall: [{ wenn: { ereignis: 'weltlauf-stromausfall' }, ort: 'dach-lobby.klimageraete', tut: 'sucht auf dem Dach die Sicherung', sag: ['Es ist immer die Sicherung. Außer wenn es die Katze war.', 'Zehn Minuten. Sagen Sie unten: zehn Minuten. Ich sage das immer.'] }],
    plan: [WEG('05:30'),
      { von: '07:00', ort: 'personal.lager', tut: 'sucht im Lager eine Glühbirne', sag: 'Vierhundert Glühbirnen. Alle mit dem falschen Gewinde.' },
      { von: '08:00', runde: ['dach-lobby.klimageraete', 'personal.treppenhaus', 'wirtschaftshof', 'lieferhof', 'personal.lager'], takt: 30, tut: 'repariert, was gestern noch ging', sag: { 'dach-lobby.klimageraete': 'Neun Klimageräte. Acht brummen. Das neunte schweigt. Das ist das Problem.', 'personal.treppenhaus': 'Im Treppenhaus flackert das Licht. Das ist Absicht. Sage ich.', wirtschaftshof: 'Im Wirtschaftshof steht mein Ersatzteillager. Andere sagen Schrott dazu.', lieferhof: 'Das Rolltor im Hof klemmt. Man muss treten. Unten links.', 'personal.lager': 'Ich suche eine Dichtung. Ich finde eine Weihnachtskugel. Im August.' } },
      PAUSE('12:00'),
      { von: '12:45', runde: ['wing-2000.flur', 'wing-3000.flur', 'personal.gang', 'dach-lobby.klimageraete'], takt: 35, tut: 'geht die Störungsliste ab', sag: { 'wing-2000.flur': 'Die Eismaschine im 2000er macht Eis. Zu viel. Der Flur ist ein Gletscher.', 'wing-3000.flur': 'Im 3000er klemmt eine Balkontür. Der Gast sitzt draußen. Seit dem Frühstück.', 'personal.gang': 'Im Gang tropft ein Rohr. In einen Eimer. Der Eimer ist die Reparatur.', 'dach-lobby.klimageraete': 'Noch mal aufs Dach. Die Möwe hat das Kabel wieder rausgezogen.' } },
      WEG('16:30')] }),
  figur({ id: 'gaeste-lieferant', name: 'Lieferant', n: 2, versatz: 15, tags: ['personal', 'lieferant'], look: { hemd: '#F2C94C', hose: '#3F8EF5', hut: 'kappe', hand: 'koffer' }, sonst: 'Wohin damit?',
    wahl: [
      { text: 'Was ist in den Kisten?', sagt: ['Dosenbier. Vierzig Paletten. Für eine Woche. Die Engländer.', 'Eier. Sechstausend. Fahren Sie mal mit sechstausend Eiern über diese Straße.', 'Sonnencreme. Faktor fünfzig. Die liegt im Shop wie Blei. Faktor vier ist ausverkauft.'] },
      { text: 'Fällt da eine Dose vom Wagen? (200 Sats)', kostet: { sats: 200 }, pleite: 'Ohne Sats fällt nichts.', zeige: 'immer', sagt: 'Hoppla. Zwei Dosen. Direkt in Ihre Hand. So ein Zufall.', wirkung: { gib: { dosenbier: 2 }, zaehle: 'gaeste-dose', merkeBei: { 'gaeste-lieferant': { dose: '+1' } } } }],
    nah: [{ wenn: { nicht: { traegt: { tag: 'kittel' } } }, r: 4, sagt: 'Sie dürfen hier nicht sein. Egal. Ich bin nur der Fahrer.', einmal: 'tag' }, { r: 2.5, sagt: ['Achtung, Kiste!', 'Wo ist hier die Küche?'], einmal: 'tag' }],
    plausch: [['Wer unterschreibt?', 'Der Koch.', 'Der Koch schläft.']],
    plan: [WEG('05:30'),
      { von: '06:00', ort: 'lieferhof', platz: 'geraet', was: 'kisten', tut: 'lädt im Lieferhof Kisten ab', sag: ['Um sechs muss alles drin sein. Um sieben wird es gegessen.', 'Vierzig Kisten Melonen. Jeden Tag. Wer isst die? Ach so. Die Deko.'] },
      { von: '07:30', ort: 'personal.anlieferung', tut: 'schiebt Kisten durch die Anlieferung', sag: 'Die Tür ist zu schmal für die Palette. War sie schon immer. Ich schiebe trotzdem.' },
      { von: '08:30', ort: 'personal.lager', tut: 'räumt das Lager ein', sag: 'Neues nach hinten, Altes nach vorn. Sagt der Koch. Ich stelle es hin, wo Platz ist.' },
      WEG('09:30'),
      { von: '15:00', ort: 'lieferhof', platz: 'geraet', was: 'kisten', tut: 'bringt die zweite Fuhre', sag: ['Nachmittags kommen die Getränke. Schwerer als die Melonen. Beliebter auch.', 'Vierzig Paletten Dosenbier. Der Lkw hängt hinten durch.'] },
      WEG('16:15')] }),
];

// ================= Läden, Fundbüro, Kongress, DJs =================
const VK = 'gaeste-verkauf';
const verkauf = (id, O) => figur({ id, name: 'Verkauf', n: 1, tags: ['personal', 'verkauf'], look: { hemd: '#F2994A', hose: '#28282F', kurz: false, hut: '' }, sonst: 'Tüte?',
  wahl: [
    { text: 'Was geht heute am besten?', sagt: k => (k.l.wetter?.nass ? 'Regenschirme. Ich habe vier. Seit heute früh habe ich null.' : k.l.min < 720 ? 'Sonnencreme, Faktor vier. Fünfzig liegt da drüben. Die staubt.' : k.l.min < 1080 ? 'Aftersun. Die von heute früh kommen alle wieder.' : 'Kopfschmerztabletten. Die kaufen sie abends schon für morgen. Vorbildlich.') },
    { text: 'Handeln: Geht da noch was?', wenn: { einmal: 'gaeste-handeln-heute' }, wirkung: { einmal: 'gaeste-handeln-heute' }, chance: { basis: 0.3, ruf: { personal: 0.04 }, zustand: { betrunken: -0.2, 'gaeste-blamiert': -0.1 } },
      gut: { sagt: 'Der Preis ist der Preis. Aber hier, eine Quietscheente. Die ist unverkäuflich. Im wahrsten Sinn.', wirkung: { gib: { 'gaeste-ente': 1 }, laune: 3, merkeBei: { [VK]: { ente: '+1' } } } },
      schlecht: { sagt: 'Das ist ein Hotelshop. Hier wird nicht gehandelt. Hier wird gestaunt.', wirkung: { laune: -1, merkeBei: { [VK]: { feilscher: '+1' } } } } },
    { text: 'Drei Handtücher zurückgeben (für 150 Sats)', wenn: { hat: { handtuch: 3 } }, kostet: { handtuch: 3 }, sagt: 'Die sind vom Pool. Mit Löwe. Ich frage nicht. Ich kaufe.', wirkung: { sats: 150, merkeBei: { [VK]: { hehler: '+1' } }, ruf: { englaender: -1 } } }],
  nah: [{ wenn: { zustand: 'sonnenbrand' }, r: 3, sagt: 'Aftersun, zweites Regal. Nehmen Sie zwei.' }, { wenn: { zustand: 'nass' }, r: 3, sagt: 'Nichts anfassen, bitte. Erst abtropfen.' }, { wenn: { merk: { [`${VK}.hehler`]: 1 } }, r: 3, sagt: 'Haben Sie wieder … Ware?', einmal: 'tag' }, { r: 2.5, sagt: ['Nur gucken? Alle gucken nur.', 'Postkarten sind im Angebot. Seit 2011.'], einmal: 'tag' }],
  plausch: [['Haben Sie das auch in Groß?', 'Das ist groß.'], ['Wo sind die Briefmarken?', 'Aus.', 'Seit wann?', 'Seit E-Mail.']],
  ueberall: [alarm(O.sammel, 'schließt beim Feueralarm die Kasse ab', 'Kasse zu, Licht aus, raus. In dieser Reihenfolge.')],
  plan: [WEG('05:30'),
    { von: '08:30', ort: O.regale, als: { hand: 'tasche' }, tut: 'füllt die Regale auf', sag: ['Vierzig Flaschen Faktor vier. Bis Mittag sind die weg.', 'Die Krokodile puste ich selbst auf. Drei am Tag. Mehr schafft keiner.'] },
    { von: '09:30', ort: O.kasse, platz: 'personal', tut: 'steht vormittags an der Kasse', sag: ['Ein Eis, eine Zeitung, ein Eimer. Alle kaufen dasselbe. Nacheinander.', 'Die Dame mit den Plastiktüten war schon dreimal da. Sie sagt, es ist im Angebot. Es ist nichts im Angebot.'] },
    { von: '14:00', ort: O.mode, tut: 'faltet die Strohhüte wieder in Form', sag: ['Jeder setzt sie auf, keiner kauft sie. Ich forme sie abends zurück.', 'Der Hut steht jedem. Sage ich. Beruflich.'] },
    { von: '15:30', ort: O.kasse, platz: 'personal', tut: 'steht nachmittags an der Kasse', sag: ['Nachmittags kommen die Roten. Aftersun, Aftersun, Aftersun. Und eine Dose Bier.', 'Um sechs will immer einer eine lange Hose. Wegen des Restaurants. Um Viertel nach sechs kommt der nächste.'] },
    { von: '20:30', ort: O.regale, tut: 'räumt abends die Postkarten gerade', sag: 'Zweihundert Postkarten. Verkauft: eine. Er wollte die Rückseite als Notizzettel.' },
    WEG('21:30')] });
const DJ = 'gaeste-dj';
const dj = (id, O) => figur({ id, name: 'DJ', n: 1, tags: ['personal', 'dj'], look: { hemd: '#28282F', hose: '#28282F', brille: true, hut: 'kappe' }, sonst: 'Gleich kommt der Drop.',
  wahl: [
    { text: 'Einen Musikwunsch äußern', wenn: { einmal: 'gaeste-wunsch-heute' }, wirkung: { einmal: 'gaeste-wunsch-heute' }, chance: { basis: 0.35, traegt: { sonnenbrille: 0.2, schick: 0.1 }, zustand: { betrunken: 0.1, voll: -0.4, 'gaeste-blamiert': -0.1 } },
      gut: { sagt: 'Kenne ich nicht. Spiele ich trotzdem. … Alle tanzen. Respekt.', wirkung: { laune: 7, effekt: [{ art: 'steigt', was: 'note', n: 8 }, { art: 'jubelt', r: 8, gruppe: true }], merkeBei: { [DJ]: { wunsch: '+1' } }, tagebuch: 'Der DJ hat unser Lied gespielt. Er kannte es nicht. Es lief trotzdem.' } },
      schlecht: { sagt: 'Schlager? Hier? Raus. Nein, bleib. Aber sag das nie wieder.', wirkung: { laune: -2, zustand: { 'gaeste-blamiert': 30 }, merkeBei: { [DJ]: { schlager: '+1' } } } } },
    { text: 'Wann kommt der Drop?', sagt: ['Gleich.', 'Der Drop kommt, wenn er bereit ist.', 'Der war vorhin. Du hast geblinzelt.'] },
    { text: 'Ein Dosenbier aufs Pult stellen', wenn: { hat: 'dosenbier' }, kostet: { dosenbier: 1 }, sagt: 'Nicht neben die Regler! … Danke. Das nächste Lied ist für dich.', wirkung: { laune: 3, ruf: { personal: 1 }, effekt: { art: 'steigt', was: 'note', n: 5 }, merkeBei: { [DJ]: { bier: '+1' } } } }],
  nah: [{ wenn: { merk: { [`${DJ}.schlager`]: 1 } }, r: 4, sagt: 'Achtung, da kommt der mit dem Schlager.', einmal: 'tag' }, { wenn: { traegt: { tag: 'sonnenbrille' } }, r: 3, sagt: 'Brille drinnen. Du hast es verstanden.' }, { r: 3, sagt: ['Hände hoch!', 'Seid ihr da?'], einmal: 'tag' }],
  plausch: [['Kannst du leiser?', 'Was?', 'LEISER!', 'Danke!']],
  ueberall: [alarm(O.sammel, 'nickt beim Feueralarm im Takt mit', 'Der Alarm hat hundertzwanzig Schläge. Damit kann ich arbeiten.')],
  plan: [WEG('05:30'),
    { von: O.von, ort: O.pult, platz: O.platz, was: O.was, tut: 'legt am Nachmittag ruhig auf', sag: O.sag },
    { von: '18:00', ort: O.ess, tut: 'isst, bevor es laut wird', sag: 'Ich esse leise. Ist ein Ausgleich.' },
    { von: '18:45', ort: O.pult, platz: O.platz, was: O.was, als: { bewegt: 'tanzt' }, tut: 'legt am Abend auf', sag: O.sag2 }] });
const HO = 'gaeste-hostess';
const LADEN = [
  verkauf(VK, { regale: 'shop.regale', kasse: 'shop.kasse', mode: 'shop.mode', sammel: 'vorfahrt-palace' }), verkauf(`${VK}-wi`, { regale: 'shop-wi.regale', kasse: 'shop-wi.kasse', mode: 'shop-wi.mode', sammel: 'vorfahrt-white-island' }),
  dj(DJ, { von: '14:00', pult: 'nassau.lounge', platz: 'personal', was: 'dj', ess: 'nassau.terrasse', sammel: 'vorfahrt-white-island', sag: ['Nachmittags lege ich so auf, dass keiner merkt, dass ich auflege.', 'Ein Lied. Drei Stunden. Es entwickelt sich.'], sag2: ['Jetzt wird es ernst. Jetzt kommt die zweite Note.', 'Der Buddha auf der Terrasse nickt. Ich schwöre.'] }),
  dj(`${DJ}-tanit`, { von: '15:00', pult: 'nassau-tanit.bar', platz: 'personal', was: 'dj', ess: 'nassau-tanit.terrasse', sammel: 'vorfahrt-white-island', sag: ['Im Tanit spiele ich gegen die Wellen. Die haben mehr Bass.', 'Ich habe zwölftausend Lieder dabei. Gewünscht wird immer dasselbe.'], sag2: ['Um zehn klettert einer auf den Tisch. Um elf fällt er runter. Ich mische das ein.', 'Der Bass wackelt an den Gläsern. Der Barkeeper hält sie fest.'] }),
  dj(`${DJ}-beach`, { von: '16:00', pult: 'beachouse.bar', platz: 'personal', was: 'dj', ess: 'beachouse.restaurant', sammel: 'zufahrt-strand', sag: ['Das hier ist der Sonnenuntergangs-Mix. Er beginnt um vier. Sicherheitshalber.', 'Nebenan ist Yoga. Wir haben uns auf hundert Schläge geeinigt.'], sag2: ['Um Mitternacht mache ich aus. Dann singt der Strand allein weiter. Falsch.', 'Barfuß im Sand klingt jeder Schritt gleich. Das ist mein Schlagzeug.'] }),
  figur({ id: 'gaeste-fundbuero', name: 'Fundbüro', n: 1, tags: ['personal', 'fundbuero'], look: { hemd: '#9B6BDF', hose: '#28282F', kurz: false, brille: true, hut: '', hand: 'klemmbrett' }, sonst: 'Nummer ziehen. Wir haben keine Nummern.',
    wahl: [
      { text: 'Was wird hier am meisten verloren?', sagt: ['Einzelne Flip-Flops. Vierzig linke, zwei rechte. Fragen Sie mich nicht.', 'Zimmerkarten, Sonnenbrillen, Ehemänner. Die Ehemänner holt immer jemand ab.', 'Handtücher. Mit Löwe. Die melden sie einzeln. Unter Tränen.'] },
      { text: 'Ein gefundenes Handtuch abgeben', wenn: { hat: 'handtuch', nicht: { einmal: 'gaeste-tuch-heute' } }, kostet: { handtuch: 1 }, sagt: 'Mit Löwe. Ehrlich währt am längsten. Ich rufe in der Sportsbar an.', wirkung: { ruf: { englaender: 2, personal: 1 }, einmal: 'gaeste-tuch-geklaert', merkeBei: { 'gaeste-fundbuero': { ehrlich: '+1' } }, tagebuch: 'Ein Handtuch im Fundbüro abgegeben. Reihe eins atmet auf.' } },
      { text: 'Ich vermisse eine Quietscheente', wenn: { einmal: 'gaeste-entenmeldung-heute' }, wirkung: { einmal: 'gaeste-entenmeldung-heute' }, chance: { basis: 0.35, ruf: { personal: 0.03 }, zustand: { betrunken: -0.15 } },
        gut: { sagt: 'Gelb? Schaut etwas vorwurfsvoll? Hier. Bitte unterschreiben Sie. Dreimal.', wirkung: { gib: { 'gaeste-ente': 1 }, laune: 2 } }, schlecht: { sagt: 'Beschreiben Sie die Ente. … Das trifft auf alle vierzehn zu. Kommen Sie mit einem Foto wieder.', wirkung: { laune: -1 } } }],
    nah: [{ wenn: { traegt: { tag: 'kittel' } }, r: 3, sagt: 'Ah, die Aushilfe. Die Flip-Flops bitte nach Größe.' }, { wenn: { zaehler: { erwischt: 1 } }, r: 3, sagt: 'Diesmal wirklich das Fundbüro? Oder wieder „verlaufen“?', einmal: 'tag' }, { r: 2.5, sagt: ['Verloren oder gefunden?', 'Bitte nichts anlehnen.'], einmal: 'tag' }],
    plausch: [['Hat jemand ein Gebiss abgegeben?', 'Drei. Welche Größe?'], ['Der Koffer tickt.', 'Das ist der Wecker. Der tickt seit Juni.']],
    ueberall: [alarm('lieferhof', 'rettet beim Feueralarm die Kiste mit den Brillen', 'Vierzig Sonnenbrillen. Und keine gehört mir.')],
    plan: [WEG('05:30'),
      { von: '08:00', ort: 'personal.fundbuero', platz: 'personal', was: 'fundbuero', tut: 'sortiert die Fundsachen von gestern', sag: ['Von gestern: drei Schuhe, ein Hörgerät, ein Brautstrauß. Der Brautstrauß macht mir Sorgen.', 'Links Schuhe, rechts Brillen, in der Mitte alles, worüber keiner reden will.'] },
      { von: '12:30', ort: 'personal.personalraum', platz: 'sitz', als: { hand: 'glas' }, tut: 'macht Mittag und trägt dabei eine fremde Sonnenbrille', sag: 'Die trage ich nur ein. Falls der Besitzer kommt, ist sie bequem.' },
      { von: '13:15', ort: 'personal.fundbuero', platz: 'personal', was: 'fundbuero', tut: 'nimmt Verlustmeldungen auf', sag: ['Name, Zimmer, was fehlt, seit wann Sie es nicht vermissen.', 'Er hat seinen Koffer gemeldet. Er stand daneben.'] },
      { von: '18:00', ort: 'lobby-palace.rezeption', als: { hand: 'tasche' }, tut: 'bringt die Zimmerkarten zur Rezeption zurück', sag: 'Vierzehn Zimmerkarten heute. Eine davon ist eine Kundenkarte vom Baumarkt.' },
      WEG('18:40')] }),
  figur({ id: HO, name: 'Kongressempfang', n: 2, versatz: 0, tags: ['personal', 'hostess'], look: { hemd: '#3F8EF5', hose: '#28282F', kurz: false, hut: '', hand: 'klemmbrett' }, sonst: 'Ihr Namensschild, bitte.',
    wahl: [
      { text: 'Ein Namensschild mitnehmen', wenn: { einmal: 'gaeste-schild-heute' }, wirkung: { einmal: 'gaeste-schild-heute' }, chance: { basis: 0.35, traegt: { schick: 0.35, 'lange-hose': 0.15 }, zustand: { nass: -0.3, betrunken: -0.25, 'gaeste-blamiert': -0.1 } },
        gut: { sagt: 'Herr … Doktor … ich lese es nicht. Bitte sehr. Der Kaffee steht links.', wirkung: { kater: -10, satt: 6, laune: 4, ruf: { personal: 1 }, merkeBei: { [HO]: { doktor: '+1' } }, tagebuch: 'Auf dem Kongress als Doktor geführt worden. Der Kaffee war gut.' } },
        schlecht: { sagt: 'Sie stehen nicht auf der Liste. Und Sie stehen in einer Pfütze.', wirkung: { laune: -1, merkeBei: { [HO]: { abgewiesen: '+1' } } } } },
      { text: 'Was läuft heute in welchem Saal?', sagt: ['Es Vedrà: das Seminar mit den Ferienwohnrechten. Formentera: Synergien. Tagomago: weiß keiner.', 'In vier Sälen wird über Zeitmanagement geredet. Alle haben überzogen.'] }],
    nah: [{ wenn: { merk: { [`${HO}.doktor`]: 1 } }, r: 3, sagt: 'Guten Tag, Herr Doktor!', einmal: 'tag' }, { wenn: { zustand: 'nass' }, r: 3, sagt: 'Der Pool ist auf der anderen Seite.' }, { r: 2.5, sagt: ['Willkommen beim Kongress.', 'Sind Sie Teilnehmer oder verlaufen?'], einmal: 'tag' }],
    plausch: [['Wie viele Schilder sind noch da?', 'Vierzig.', 'Und Teilnehmer?', 'Am Pool.']],
    ueberall: [alarm('vorfahrt-palace', 'zählt beim Feueralarm Krawatten', 'Dreiundzwanzig Krawatten. Es fehlen zwölf. Die sind an der Poolbar.')],
    plan: [WEG('05:30'),
      { von: '08:15', ort: 'kongress.foyer', platz: 'personal', was: 'staff', tut: 'sortiert die Namensschilder', sag: ['Alphabetisch. Bis der Erste „nur kurz“ sucht.', 'Es gibt drei Müller. Alle drei haben das falsche Schild. Sie sind zufrieden.'] },
      { von: '10:00', ort: 'kongress.foyer', platz: 'personal', was: 'staff', tut: 'steht am Kongressempfang', sag: ['Der Kaffee ist für Teilnehmer. Ich erkenne Teilnehmer an den Augenringen.', 'Ab elf schleichen sie einzeln raus. Mit Handtuch unter dem Jackett.'] },
      { von: '14:00', ort: 'kongress.foyer', platz: 'personal', was: 'staff', tut: 'weckt nach der Mittagspause die Teilnehmer', sag: 'In Saal Tagomago schläft einer auf dem Flipchart. Ich habe ihm „Vision“ auf die Stirn geschrieben. Er merkt es morgen.' },
      { von: '17:30', ort: 'kongress.foyer', als: { hand: 'glas' }, tut: 'räumt im Foyer die Gläser weg', sag: 'Vierzig Gläser, elf Visitenkarten, ein Schuh. Kongress.' },
      WEG('18:45')] }),
];

export const figuren = [...KELLNER, ...BARS, ...KOECHE, ...PUTZ, GAERTNER, ...POOLBOYS, ...EMPFANG, ...SECURITY, ...SONSTIGE, ...LADEN];

// Wachen des Pakets: die Handtuch-Streife am Pool (wenn die Engländer einen verpfiffen haben) und der Türsteher für Volltrunkene.
// Die Regeln für verbotene Ecken gehören dem Paket entdecken; es nutzt dafür die Tags security und putzkolonne dieser Figuren.
const GEDECKT = { ruf: { englaender: 6 } };
export const wachen = [
  { id: 'gaeste-tuchstreife', name: 'Poolaufsicht', tags: ['poolboy', 'security'], orte: ['kind:pool', 'kind:poolbar'], wenn: heute('gaeste-verpfiffen'), ausser: { eins: [heute('gaeste-streife-durch'), BLIND] }, r: 5, frist: 2, pause: 30, ruft: 'Moment! Es geht um ein Handtuch.',
    folge: { wirkung: { ruf: { personal: -1 } }, rede: [{ sagt: 'Die Herren aus Reihe eins vermissen ein Handtuch. Mit Löwe. Sie wurden beschrieben. Ziemlich genau.', wahl: [
      { text: 'Hier ist es.', wenn: { hat: 'handtuch' }, kostet: { handtuch: 1 }, sagt: 'Geht doch. Ich bringe es zurück in Reihe eins.', wirkung: { einmal: 'gaeste-streife-durch', ruf: { englaender: 1 } } },
      { text: 'Das ist mein Handtuch.', chance: { basis: 0.3, ruf: { personal: 0.03 }, zustand: { betrunken: -0.2, voll: -0.3 }, traegt: { schick: 0.1 } },
        gut: { sagt: 'Na gut. Aber ich merke mir das Gesicht.', wirkung: { einmal: 'gaeste-streife-durch' } },
        schlecht: { sagt: 'Dann klären wir das an der Rezeption. Das Handtuch bleibt hier.', wirkung: { nimm: { handtuch: 1 }, ruf: { personal: -2 }, einmal: 'gaeste-streife-durch', versetze: { ort: 'lobby-palace.rezeption', platz: 'theke' }, tagebuch: 'Wegen eines Handtuchs zur Rezeption gebracht worden.' } } },
      { text: 'Fragen Sie die Engländer. Die kennen mich.', wenn: GEDECKT, sagt: 'Aus Reihe eins ruft einer: „He’s with us! Leave him alone!“ Gut. Dann ist ja alles geklärt.', wirkung: { einmal: 'gaeste-streife-durch', laune: 3, merkeBei: { 'gaeste-englaender': { gedeckt: '+1' } }, tagebuch: 'Die Engländer haben uns bei der Poolaufsicht gedeckt.' } },
      { text: 'Können wir das so regeln? (300 Sats)', kostet: { sats: 300 }, pleite: 'So viel haben Sie nicht dabei.', zeige: 'immer', sagt: 'Welches Handtuch? Schönen Tag noch.', wirkung: { einmal: 'gaeste-streife-durch', zaehle: 'trinkgeld' } }] }] } },
  { id: 'gaeste-tuersteher', name: 'Security', tags: ['security'], orte: ['lobby-palace', 'the-stage', 'xtra-time', 'savina', 'vorfahrt-palace'], wenn: { zustand: 'voll' }, ausser: BLIND, r: 5, frist: 2.5, pause: 60, ruft: 'Hallo! Sie da. Langsam.',
    folge: { rede: [{ sagt: 'Sie haben genug. Mehr als genug. Ich bringe Sie jetzt aufs Zimmer.', wahl: [
      { text: 'Ich gehe ja schon.', sagt: 'Bis vor die Tür. Die Schuhe ziehe ich Ihnen nicht aus.', wirkung: { pegel: -12, versetze: { ort: '@zimmer', platz: 'bett' }, tagebuch: 'Von der Security aufs Zimmer gebracht worden. Bis vors Bett.' } },
      { text: 'Ich bin nüchtern.', chance: { basis: 0.08, ruf: { personal: 0.01 } }, gut: { sagt: 'Sagen Sie „Liegestuhlreservierung“. … Respekt. Gehen Sie.', wirkung: { laune: 3 } },
        schlecht: { sagt: 'Das war nicht mal eine Sprache. Kommen Sie.', wirkung: { ruf: { personal: -2 }, pegel: -12, versetze: { ort: '@zimmer', platz: 'bett' }, tagebuch: 'Von der Security aufs Zimmer gebracht worden. Unter Protest.' } } },
      { text: 'Die Engländer bürgen für mich.', wenn: GEDECKT, sagt: 'Die Herren sagen, Sie gehören dazu. Das spricht nicht für Sie, aber es reicht.', wirkung: { einmal: 'gaeste-security-blind', merkeBei: { 'gaeste-englaender': { gedeckt: '+1' } }, tagebuch: 'Die Engländer haben bei der Security für uns gebürgt.' } }] }] } },
];
export const nacht = [{ wenn: { flag: 'gaeste-klima' }, wirkung: { erholung: 10, flagWeg: 'gaeste-klima', tagebuch: 'Die Klimaanlage lief die ganze Nacht auf „Urlaub“. Geschlafen wie im Kühlhaus.' } }];
