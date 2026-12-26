// Ibiza-Welt, Paket „stadtleute“: die Rüthers in der Stadt. Sprüche je Person und Ort, was jeder von sich aus tut, wenn man ihn stehen lässt (Eigenleben:
// wer wohin zieht, wer wo nicht weiterwill), was die Stadt mit ihnen macht (umwelt), und Bekannte aus dem Hotel, die man auf ihrem Ausflug trifft.
import { GEWOHNHEITEN } from '../eigenleben.js';
import { S, B, O, WEG, STADT, SIESTA, KREUZ, figur, sammle } from './hilfe.js';

const in_ = (ort, x = {}) => ({ ort: O(ort), ...x }), ueberall = x => ({ ...STADT, ...x });
const sprueche = [
  // Christian: rechnet alles in Sats und Rendite
  { wer: 'christian', wenn: { ort: 'tag:yachten' }, sagt: ['Die da. In zwei Halvings. Höchstens drei.', 'Die Yacht kostet am Tag mehr als wir im Jahr. Ich hab es überschlagen.', 'Liegeplatz pro Nacht: ein halber Bitcoin. Ich hab gefragt.'] },
  { wer: 'christian', wenn: { ort: 'kind:laden' }, sagt: ['Das sind 4.000 Sats für einen Magneten. In zehn Jahren ist das ein Auto.', 'Hier ist nichts inklusive. Ich vermisse das Bändchen.'] },
  { wer: 'christian', wenn: in_('kathedralplatz'), sagt: 'Von hier oben sieht man, wem alles gehört. Noch.' },
  { wer: 'christian', wenn: ueberall({ ereignis: SIESTA }), sagt: 'Drei Stunden zu. Bei den Preisen können die sich das leisten.' },
  { wer: 'christian', wenn: in_('vara-de-rey'), sagt: 'Ein Kaffee: 6.000 Sats. Ich trinke ihn langsam. Wegen der Rendite.' },
  // Hildegard: feilscht und füttert
  { wer: 'hildegard', wenn: { ort: 'tag:markt' }, sagt: ['Die Tomaten sind schön. Zu teuer, aber schön. Ich frag mal.', 'Was kostet der Käse? Und ohne Touristenaufschlag?', 'Ich nehm nichts. Ich guck nur, was es kosten würde.'] },
  { wer: 'hildegard', wenn: ueberall({ ereignis: SIESTA }), sagt: ['Mittags zu. Wie früher bei uns. Da hat man noch gekocht.', 'Die armen Katzen. In der Hitze. Hat einer Wasser dabei?'] },
  { wer: 'hildegard', wenn: in_('kathedralplatz'), sagt: 'Eine Kerze zünden wir an. Für alle. Was kostet die?' },
  { wer: 'hildegard', wenn: { ort: 'kind:lokal' }, sagt: ['Im Hotel ist das Essen bezahlt. Ich sag ja nur.', 'Ich hab Stullen dabei. Aber bitte, wenn ihr hier wollt.'] },
  { wer: 'hildegard', wenn: ueberall({ zeit: ['21:00', '03:00'] }), sagt: ['So viele Leute. Haltet eure Taschen fest. Ich halte meine.', 'Um die Zeit gehören anständige Leute ins Bett. Wir bleiben noch.'] },
  // Viktor: will sitzen und kennt die Rechtslage
  { wer: 'viktor', wenn: in_('portal-taules'), sagt: ['Da hoch? Das ist kein Weg, das ist eine Behauptung.', 'Eine Rampe ist eine Treppe, die lügt.'] },
  { wer: 'viktor', wenn: { ort: 'tag:viertel-oben' }, sagt: ['Ich brauche eine Bank. Rechtlich steht mir eine zu.', 'Ab hier sitze ich. Ihr dürft mir berichten.', 'Die Aussicht kenne ich von der Postkarte. Die war ebenerdig.'] },
  { wer: 'viktor', wenn: in_('vara-de-rey'), sagt: ['Bänke. Schatten. Kein Wasser in Sicht. Hier könnte man leben.', 'Die drei Herren da machen es richtig.'] },
  { wer: 'viktor', wenn: { ort: 'tag:kai' }, sagt: ['Zu viel Wasser. Und alles davon gehört jemand anderem.', 'Eine Hafenordnung gibt es auch. Die hält hier keiner ein.'] },
  { wer: 'viktor', wenn: ueberall({ ereignis: SIESTA }), sagt: 'Endlich eine Stadt, die mittags vernünftig wird.' },
  // Micha: bastelt und misstraut der Technik
  { wer: 'micha', wenn: { ort: 'tag:yachten' }, sagt: ['Radar, Satellit, drei Antennen. Und trotzdem legen die schief an.', 'Auf dem Boot läuft bestimmt noch XP.'] },
  { wer: 'micha', wenn: { ort: 'tag:bollwerk' }, sagt: ['Die Kanone ist von 1700 und funktioniert vermutlich noch. Im Gegensatz zu meinem Router.', 'Keine Elektronik. So baut man für die Ewigkeit.'] },
  { wer: 'micha', wenn: in_('hippiemarkt'), sagt: ['Der Stand da hat einen Wackelkontakt in der Lichterkette. Ich könnte das.', 'Handgemacht. Mit der Heißklebepistole. Respekt.'] },
  { wer: 'micha', wenn: ueberall({ zeit: ['21:00', '03:00'] }), sagt: 'Hier hat jede Bar ihr eigenes WLAN. Keins davon geht.' },
  { wer: 'micha', wenn: in_('faehrterminal'), sagt: 'Der Fahrkartenautomat nimmt keine Scheine, keine Münzen und keine Karten. Er ist konsequent.' },
  // Ramona: rechnet nach
  { wer: 'ramona', wenn: { ort: 'kind:laden' }, sagt: ['Reduziert von was? Das Schild ist älter als der Preis.', 'Drei zum Preis von zwei. Ich brauche keins. Also nehme ich drei.', 'Zu Hause kostet das die Hälfte. Aber zu Hause sind wir ja nicht.'] },
  { wer: 'ramona', wenn: { ort: 'kind:lokal' }, sagt: ['Das Gedeck kostet extra. Das Brot auch. Der Stuhl vermutlich.', 'Ich rechne das mal durch vier. Nein. Durch fünf. Viktor hat zwei Nachspeisen.'] },
  { wer: 'ramona', wenn: in_('hippiemarkt'), sagt: 'Die will 800. Ich sag 200. Wir treffen uns bei 750, ich kenn mich.' },
  { wer: 'ramona', wenn: ueberall({ ereignis: KREUZ }), sagt: 'Wenn das Schiff da ist, kostet alles einen Euro mehr. Ich hab verglichen.' },
  { wer: 'ramona', wenn: in_('bushalt'), sagt: 'Bus: 300 Sats pro Kopf. Taxi: 2.400 durch fünf. Ich rechne noch.' },
];

// ---------- Eigenleben: Wer stehen bleibt, geht in der Stadt seinen Gewohnheiten nach (js/ibiza/eigenleben.js, dieselbe Form) ----------
const G = (id, name, wo, x) => ({ id, name, wo: wo.split(' ').map(o => { const [ort, platz] = o.split(':'); return [O(ort), platz]; }), je: 12, mal: 2, tag: 2, hin: [], da: [], heim: [], ...x });
const STADT_LEBEN = {
  christian: [G('stadt-yachten', 'zu den Yachten', 'kai-west:sitz yachtsteg-1:treff kai-ost:sitz obelisk:sitz', { ding: ['handy', '#9fd0ea'], je: 12, mal: 2, hin: ['Ich schau mir nur kurz die Yachten an.', 'Da vorn liegt meine. Also später.'], da: ['Die da. In zwei Halvings.', 'Ich fotografiere nur die Preisschilder.'], wirkt: { laune: 3 }, fakt: 'eine Yacht ausgesucht', heim: ['Ich hab eine gefunden. 40 Meter. Fehlt nur Geld.'], buch: 'Christian stand am Kai und hat Yachten bewertet.' })],
  hildegard: [G('stadt-tauben', 'Tauben füttern', 'placa-parc:sitz vara-de-rey:sitz placa-constitucio:sitz obelisk:sitz', { ding: ['broetchen', '#E0A860'], hin: ['Ich setz mich da hin. Die Tauben haben Hunger.', 'Da sitzt was Dünnes. Ich hab noch Brot.'], da: ['Nicht drängeln. Jeder kriegt was.', 'Du da hinten, du auch.'], wirkt: { erholung: 3, laune: 2 }, fakt: 'Tauben gefüttert', heim: ['Die waren ganz ausgehungert. Wie ihr.'], buch: 'Hildegard hat in der Stadt Tauben durchgefüttert.' }),
    G('stadt-feilschen', 'an einen Marktstand', 'hippiemarkt:stand mercat-vell:stand placa-riba:stand', { ding: ['tasche', '#E0634C'], je: 14, mal: 1, tag: 1, hin: ['Ich guck nur, was das kosten würde.'], da: ['Zwölf? Für das bisschen? Acht.', 'Ich komm morgen wieder. Dann sechs.'], wirkt: { laune: 4 }, fakt: 'einen Preis halbiert und nichts gekauft', heim: ['Ich hab ihn auf die Hälfte. Gekauft hab ich nichts.'], buch: 'Hildegard hat auf dem Markt gefeilscht. Aus Prinzip.' })],
  micha: [G('stadt-basteln', 'etwas reparieren', 'hippiemarkt:stand placa-riba:stand faehrterminal:theke', { ding: ['schluessel', '#9AA0A6'], je: 15, mal: 1, tag: 1, hin: ['Da flackert eine Lichterkette. Ich kann das nicht sehen.', 'Der Stand wackelt. Zwei Minuten.'], da: ['Wer hat das verkabelt? Und warum?', 'Hält jetzt. Bis zum nächsten Wind.'], wirkt: { sats: 60, laune: 3 }, fakt: 'einen Marktstand repariert: +60 Sats', heim: ['Repariert. Sie wollte mir einen Traumfänger schenken.'], buch: 'Micha hat in der Stadt ungefragt etwas repariert.' })],
  ramona: [G('stadt-schaufenster', 'vor ein Schaufenster', 'laden-02:verkauf laden-04:verkauf laden-05:verkauf laden-07:verkauf laden-14:verkauf laden-15:verkauf laden-01:verkauf', { ding: ['tasche', '#E0634C'], je: 14, mal: 1, tag: 1, wenn: { sats: 150 }, hin: ['Ich fass das nur kurz an.', 'Da steht „Sale“. Ich muss.'], da: ['Reduziert. Von was, steht nicht da.', 'Ich rechne nur kurz.'], wirkt: { sats: -120, gib: { [S('faecher')]: 1 }, laune: 3 }, fakt: 'einen Fächer gekauft, 120 Sats weniger', heim: ['Der war runtergesetzt. Ich hab gespart.'], buch: 'Ramona war in der Stadt kurz unbeaufsichtigt. Es wurde ein Fächer.' })],
  viktor: [G('stadt-sitzen', 'auf eine Bank', 'vara-de-rey:sitz placa-parc:sitz obelisk:sitz placa-constitucio:sitz pati-armes:sitz placa-vila:sitz kathedralplatz:sitz sa-penya:sitz rathausplatz:sitz', { vor: true, ding: ['buch', '#B03B2B'], je: 10, mal: 4, tag: 4, hin: ['Da ist eine Bank. Ich nehme sie.', 'Ich bleibe hier. Holt mich auf dem Rückweg.', 'Weiter gehe ich nicht. Das ist mein letztes Wort und meine letzte Stufe.'], da: ['Hier sitzt es sich. Geht ihr nur.', 'Von hier aus sehe ich alles, was ich sehen will.', 'Stadtbesichtigung im Sitzen. So war das gedacht.'], wirkt: { erholung: 5, sonne: -3 }, fakt: 'gesessen', heim: ['Ich war noch nicht fertig mit Sitzen.', 'Schon? Ich hatte gerade die richtige Stelle.'], buch: 'Viktor hat in der Stadt eine Bank gefunden und sie nicht mehr hergegeben.' })],
};
for (const [wer, l] of Object.entries(STADT_LEBEN)) for (const H of l) if (!GEWOHNHEITEN[wer].some(X => X.id === H.id)) GEWOHNHEITEN[wer].push(H);

// ---------- Bekannte auf Ausflug: An ihren Tagen sind sie in der Stadt (eigene Figuren; was hier geschieht, merkt sich die Figur im Hotel) ----------
const AUSFLUG = (tage, von, bis, plan) => [WEG('05:30'), ...plan.flatMap(e => [{ ...e, wenn: { tag: tage } }, WEG(e.von)]), WEG(bis)];
const MA = S('maita'), JO = S('joerg'), ST = S('stefan-stadt'), MOS = S('moshe');
const bekannte = [
  figur({ id: MA, name: 'Maita', gesicht: 'maita', rahmen: '#F2C94C', tags: ['kraemer', 'stadt-bekannte'], look: { hemd: '#FFFFFF', hose: '#F4F1E4', brille: true }, sonst: 'Ach, ihr auch hier!',
    wahl: [{ text: 'Zusammen einen Kaffee trinken', dauert: 20, wenn: { einmal: S('kaffee-kraemers') }, sagt: 'Jörg bestellt für alle und sagt dreimal, dass er zahlt. Dann zahlt er, und sagt es noch einmal. Maita zeigt Fotos vom Hotel, in dem ihr auch wohnt.', wirkung: { einmal: S('kaffee-kraemers'), laune: 4, satt: 6, ruf: { kraemer: 3 }, merkeBei: { 'familie-maita': { stadt: '+1' } }, sammle: sammle('bekannte'), tagebuch: 'In der Stadt die Krämers getroffen. Jörg hat gezahlt und es erwähnt.' } },
      { text: 'Wie seid ihr hergekommen?', sagt: 'Mit dem Taxi. Jörg sagt, im Bus gibt es keine Klimaanlage, die er versteht.' }],
    nah: [{ r: 4, sagt: ['Huhu! Hier! Wir sind es!', 'Na so ein Zufall! Jörg, guck, wer da ist!'], einmal: 'tag' }],
    plan: AUSFLUG(['mi', 'sa'], '10:30', '16:30', [
      { von: '10:30', ort: O('vara-de-rey'), platz: 'sitz', tut: 'sitzt mit Jörg an der Vara de Rey', sag: ['Wir machen heute Kultur. Jörg hat sich extra das gute Polohemd angezogen.', 'Die Stadt ist ja ganz nett. Aber unser Hotel hat mehr Sterne als die Kathedrale Türme.'] },
      { von: '12:30', ort: O('placa-vila'), tut: 'sucht auf der Plaça de Vila ein Lokal mit Tischdecke', sag: 'Hier oben kann man essen wie die Einheimischen. Sagt der Reiseführer. Die Einheimischen sehe ich allerdings nicht.' },
      { von: '14:30', ort: O('kai-west'), tut: 'schaut am Kai nach den Yachten', sag: 'Jörg kennt einen, der einen kennt, der so eine hat. Fast.' }]) }),
  { id: JO, name: 'Jörg', bild: 'ibiza-welt/familie/joerg', zeigName: true, nachts: true, tags: ['kraemer', 'stadt-bekannte'], tag: [WEG('05:30'), { von: '10:30', mit: MA }, WEG('16:30')],
    rede: [{ sagt: ['Der Kaffee hier kostet vier Euro. Im Hotel wäre er inklusive. Im Hotel wäre er aber auch nicht so gut. Sag das nicht Maita.', 'Die Apotheke da vorn hat nicht mal ein Kreuz, das blinkt. So führt man kein Geschäft.', 'Taxi, sechzig Euro. Hin. Das muss man sich leisten wollen.'], wahl: [{ text: 'Was kostet hier eigentlich eine Apotheke?', sagt: 'In der Lage? Unbezahlbar. Ich habe trotzdem gefragt. Er hat aufgelegt.', wirkung: { laune: 2, merkeBei: { 'familie-joerg': { stadt: '+1' } } } }, { text: 'Schönen Ausflug noch.' }] }] },
  figur({ id: ST, name: 'Stefan', bild: 'ibiza-welt/familie/stefan', zeigName: true, tags: ['stadt-bekannte'], sonst: 'Treppen sind Training.',
    wahl: [{ text: 'Mit Stefan die Treppe hochgehen', dauert: 12, wenn: { einmal: S('treppe-stefan') }, sagt: 'Langsam. Jede Stufe neunzig Sekunden gedacht, auch wenn sie nur zwei dauert. Oben seid ihr außer Atem, er hat den Puls von einem Briefkasten.', wirkung: { einmal: S('treppe-stefan'), erholung: -6, laune: 5, versetze: { ort: O('placa-vila') }, merkeBei: { 'familie-stefan': { stadt: '+1' } }, sammle: sammle('bekannte'), tagebuch: 'Mit Stefan die Rampe nach Dalt Vila hoch. Er nennt es Aufwärmen.' } },
      { text: 'Was machst du in der Stadt?', sagt: 'Im Hotel gibt es nur ein Laufband. Hier gibt es vierhundert Stufen und keine Schlange davor.' }],
    nah: [{ r: 4, sagt: ['Grundspannung! Auch im Urlaub!', 'Ah, die Familie. Treppe oder Rampe?'], einmal: 'tag' }],
    plan: AUSFLUG(['di', 'fr'], '08:30', '12:00', [
      { von: '08:30', ort: O('portal-taules'), tut: 'läuft die Rampe am Tor zum dritten Mal hoch', sag: ['Dritte Runde. Die Rampe ist besser als jedes Gerät. Und sie hat keine Öffnungszeiten.', 'Langsam hoch, langsam runter. Die Touristen machen es genau falsch herum.'] },
      { von: '10:15', ort: O('kathedralplatz'), tut: 'dehnt sich vor der Kathedrale', sag: 'Hier oben ist die Luft dünner. Nein. Aber man kann es sich einreden, dann zählt es doppelt.' }]) }),
  figur({ id: MOS, name: 'Moshe', gesicht: 'moshe', rahmen: '#F2C94C', tags: ['verkaeufer', 'stadt-bekannte'], look: { hemd: '#28282F', hose: '#28282F', kurz: false, hand: 'klemmbrett' }, sonst: 'Haben Sie fünf Minuten für Ihre Zukunft?',
    wahl: [{ text: 'Den Prospekt nehmen', wenn: { einmal: S('prospekt-moshe') }, sagt: '„Wohnrecht mit Hafenblick. Woche 47.“ Auf dem Foto ist der Hafen. Auf dem Foto ist auch ein Kran. Der Kran ist nicht mehr da. Das Haus auch noch nicht.', wirkung: { einmal: S('prospekt-moshe'), laune: 2, merkeBei: { 'familie-moshe': { stadt: '+1' } }, sammle: sammle('bekannte') } },
      { text: 'Was machst du am Hafen?', sagt: 'Kundschaft, mein Freund. Wer hier steht und Yachten ansieht, träumt. Und wer träumt, unterschreibt.' }],
    nah: [{ r: 4, sagt: ['Die Familie Rüther! Auch in der Stadt braucht man ein Zuhause!', 'Fünf Minuten! Mit Hafenblick!'], einmal: 'tag' }],
    plan: AUSFLUG(['do', 'so'], '17:30', '21:30', [
      { von: '17:30', ort: O('kai-west'), tut: 'verteilt am Kai Prospekte für Wohnrechte mit Hafenblick', sag: ['Sehen Sie die Yacht? Die können Sie nicht haben. Aber die Woche 47 im Haus dahinter, die schon.', 'Im Hotel verkaufe ich Urlaub. Hier verkaufe ich das Gefühl, hier zu wohnen. Es ist derselbe Vertrag.'] },
      { von: '19:30', ort: O('obelisk'), tut: 'spricht am Obelisken Leute mit Tüten an', sag: 'Wer Tüten trägt, hat schon ja gesagt. Zu irgendwas. Ich biete nur das Größere an.' }]) }),
];

export default {
  sprueche,
  figuren: bekannte,
  // Was die Stadt mit ihnen macht: Viktor wird vom Steigen müde und vom Sitzen wieder ganz, Hildegard blüht auf dem Markt auf
  umwelt: [
    { wenn: { team: 'viktor', ort: 'tag:viertel-oben' }, wirkt: { erholung: -5 } },
    { wenn: { team: 'hildegard', ort: 'tag:markt' }, wirkt: { laune: 5 } },
    { wenn: { team: 'christian', ort: 'tag:yachten' }, wirkt: { laune: 4 } },
    { wenn: { ...STADT, ereignis: SIESTA, draussen: true }, wirkt: { sonne: 4 } },
  ],
  dinge: { [S('faecher')]: { name: 'Fächer', text: 'Aus einem Laden in La Marina. Ramona sagt, er war reduziert. Wedeln hilft gegen die Sonne.', stapel: 3, tags: ['souvenir'], bild: B('d-faecher'), benutzen: { bleibt: true, wenn: { einmal: S('gefaechert') }, sperre: 'Der Arm ist für heute müde.', wirkung: { einmal: S('gefaechert'), sonne: -8, laune: 1 }, sagt: 'Wedel, wedel. Es wird nicht kühler, aber die Luft ist jetzt woanders warm.' } } },
  anhang: [
    { figur: 'familie-maita', nah: [{ wenn: { merk: { stadt: 1 } }, r: 3, sagt: ['In der Stadt wart ihr ja auch! Jörg redet seitdem nur von dem Kaffee.', 'Unser Kaffee in der Stadt! Das machen wir wieder. Jörg zahlt.'], einmal: 'tag' }] },
    { figur: 'familie-moshe', nah: [{ wenn: { merk: { stadt: 1 } }, r: 3, sagt: 'Der Prospekt vom Hafen! Haben Sie ihn gelesen? Woche 47 ist noch frei. Sie ist immer frei.', einmal: 'tag' }] }],
  daten: [{ gib: { [S('faecher')]: 1 } }, STADT_LEBEN],
};
export { STADT_LEBEN };
