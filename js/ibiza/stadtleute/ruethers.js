// Ibiza-Welt, Paket „stadtleute“: die Rüthers in der Stadt. Sprüche je Person und Ort, was jeder von sich aus tut, wenn man ihn stehen lässt (Eigenleben:
// wer wohin zieht, wer wo nicht weiterwill), was die Stadt mit ihnen macht (umwelt), und Bekannte aus dem Hotel, die man auf ihrem Ausflug trifft.
import { GEWOHNHEITEN } from '../eigenleben.js';
import { S, B, O, STADT, SIESTA, KREUZ, sammle } from './hilfe.js';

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
  viktor: [G('stadt-sitzen', 'auf eine Bank', 'vara-de-rey:sitz placa-parc:sitz obelisk:sitz placa-constitucio:sitz pati-armes:sitz placa-vila:sitz kathedralplatz:sitz sa-penya:sitz rathausplatz:sitz', { vor: true, ding: ['buch', '#B03B2B'], je: 10, mal: 4, tag: 4, hin: ['Da ist eine Bank. Ich nehme sie.', 'Ich bleibe hier. Holt mich auf dem Rückweg.', 'Weiter gehe ich nicht. Letztes Wort, letzte Stufe.'], da: ['Hier sitzt es sich. Geht ihr nur.', 'Von hier aus sehe ich alles, was ich sehen will.', 'Stadtbesichtigung im Sitzen. So war das gedacht.'], wirkt: { erholung: 5, sonne: -3 }, fakt: 'gesessen', heim: ['Ich war noch nicht fertig mit Sitzen.', 'Schon? Ich hatte gerade die richtige Stelle.'], buch: 'Viktor hat in der Stadt eine Bank gefunden und sie nicht mehr hergegeben.' })],
};
for (const [wer, l] of Object.entries(STADT_LEBEN)) for (const H of l) if (!GEWOHNHEITEN[wer].some(X => X.id === H.id)) GEWOHNHEITEN[wer].push(H);

// ---------- Bekannte auf Ausflug: An ihren Tagen sind sie in der Stadt. Es sind dieselben Figuren wie im Hotel (Paket familie): Ein Ereignis je Ausflug,
// und solange es läuft, geht der angehängte Planeintrag ihrem eigenen Plan vor (anhang mit tag). Was hier geschieht, steht in ihrem Gedächtnis ----------
const KR = S('ausflug-kraemers'), STE = S('ausflug-stefan'), MOE = S('ausflug-moshe');
const KR_TUT = 'macht mit Jörg einen Stadtbummel an der Vara de Rey', JO_TUT = 'sitzt beim Stadtbummel neben Maita', ST_TUT = 'läuft die Rampe am Tor zum dritten Mal hoch', MO_TUT = 'verteilt am Yachtsteg Prospekte für Wohnrechte mit Hafenblick';
const ausfluege = [
  { id: KR, name: 'Krämers machen einen Stadtbummel', tage: ['sa'], um: '10:30', dauer: 200, still: true, ort: O('vara-de-rey') },
  { id: STE, name: 'Stefan trainiert an der Rampe von Dalt Vila', tage: ['fr'], um: '08:30', dauer: 120, still: true, ort: O('portal-taules') },
  { id: MOE, name: 'Moshe wirbt am Hafen', tage: ['so'], um: '18:00', dauer: 180, still: true, ort: O('yachtsteg-1') }];
const bekannte = [
  { figur: 'familie-maita', tag: [{ ort: O('vara-de-rey'), wenn: { ereignis: KR }, tut: KR_TUT }],
    nah: [{ wenn: { tut: KR_TUT }, r: 4, sagt: ['Huhu! Hier! Wir sind es!', 'Na so ein Zufall! Jörg, guck, wer da ist!'], einmal: 'tag' },
      { wenn: { merk: { stadt: 1 }, nicht: { tut: KR_TUT } }, r: 3, sagt: ['In der Stadt wart ihr ja auch! Jörg redet seitdem nur von dem Kaffee.', 'Unser Kaffee in der Stadt! Das machen wir wieder. Jörg zahlt.'], einmal: 'tag' }],
    wahl: [
      { text: 'Was macht ihr denn in der Stadt?', vorn: true, wenn: { tut: KR_TUT }, sagt: ['Wir machen heute Kultur. Jörg hat sich extra das gute Polohemd angezogen. Mit dem Taxi, im Bus gibt es keine Klimaanlage, die er versteht.', 'Die Stadt ist ja ganz nett. Aber unser Hotel hat mehr Sterne als die Kathedrale Türme.'] },
      { text: 'Zusammen einen Kaffee trinken', vorn: true, dauert: 20, wenn: { tut: KR_TUT, einmal: S('kaffee-kraemers') }, sagt: 'Jörg bestellt für alle und sagt dreimal, dass er zahlt. Dann zahlt er, und sagt es noch einmal. Maita zeigt Fotos vom Hotel, in dem ihr auch wohnt.', wirkung: { einmal: S('kaffee-kraemers'), laune: 4, satt: 6, ruf: { kraemer: 3 }, merke: { stadt: '+1' }, sammle: sammle('bekannte'), tagebuch: 'In der Stadt die Krämers getroffen. Jörg hat gezahlt und es erwähnt.' } }] },
  { figur: 'familie-joerg', tag: [{ ort: O('vara-de-rey'), wenn: { ereignis: KR }, tut: JO_TUT }],
    wahl: [{ text: 'Wie ist der Kaffee hier?', vorn: true, wenn: { tut: JO_TUT }, sagt: 'Vier Euro. Im Hotel wäre er inklusive. Im Hotel wäre er aber auch nicht so gut. Sag das nicht Maita. Das Taxi hierher: sechzig. Hin. Das muss man sich leisten wollen.', wirkung: { laune: 2, merke: { stadt: '+1' } } }] },
  { figur: 'familie-stefan', tag: [{ ort: O('portal-taules'), wenn: { ereignis: STE }, tut: ST_TUT }],
    nah: [{ wenn: { tut: ST_TUT }, r: 4, sagt: ['Grundspannung! Auch im Urlaub!', 'Ah, die Familie. Treppe oder Rampe?'], einmal: 'tag' }],
    wahl: [
      { text: 'Was machst du in der Stadt?', vorn: true, wenn: { tut: ST_TUT }, sagt: 'Im Hotel gibt es nur ein Laufband. Hier gibt es vierhundert Stufen und keine Schlange davor. Dritte Runde. Die Rampe ist besser als jedes Gerät.' },
      { text: 'Mit Stefan die Rampe hochgehen', vorn: true, dauert: 12, wenn: { tut: ST_TUT, einmal: S('treppe-stefan') }, sagt: 'Langsam. Jede Stufe neunzig Sekunden gedacht, auch wenn sie nur zwei dauert. Oben seid ihr außer Atem, er hat den Puls von einem Briefkasten.', wirkung: { einmal: S('treppe-stefan'), erholung: -6, laune: 5, versetze: { ort: O('placa-vila') }, merke: { stadt: '+1' }, sammle: sammle('bekannte'), tagebuch: 'Mit Stefan die Rampe nach Dalt Vila hoch. Er nennt es Aufwärmen.' } }] },
  { figur: 'familie-moshe', tag: [{ ort: O('yachtsteg-1'), wenn: { ereignis: MOE }, tut: MO_TUT }],
    nah: [{ wenn: { tut: MO_TUT }, r: 4, sagt: ['Die Familie Rüther! Auch in der Stadt braucht man ein Zuhause!', 'Fünf Minuten! Mit Hafenblick!'], einmal: 'tag' },
      { wenn: { merk: { stadt: 1 }, nicht: { tut: MO_TUT } }, r: 3, sagt: 'Der Prospekt vom Hafen! Haben Sie ihn gelesen?', einmal: 'tag', wirkung: { sagt: 'Moshe: „Woche 47 ist noch frei. Sie ist immer frei.“' } }],
    wahl: [
      { text: 'Was machst du am Hafen?', vorn: true, wenn: { tut: MO_TUT }, sagt: 'Kundschaft, mein Freund. Wer auf diesem Steg steht und Yachten ansieht, träumt. Und wer träumt, unterschreibt. Im Hotel verkaufe ich Urlaub. Hier verkaufe ich das Gefühl, hier zu wohnen. Es ist derselbe Vertrag.' },
      { text: 'Den Prospekt vom Hafen nehmen', vorn: true, wenn: { tut: MO_TUT, einmal: S('prospekt-moshe') }, sagt: '„Wohnrecht mit Hafenblick. Woche 47.“ Auf dem Foto ist der Hafen. Auf dem Foto ist auch ein Kran. Der Kran ist nicht mehr da. Das Haus auch noch nicht.', wirkung: { einmal: S('prospekt-moshe'), laune: 2, merke: { stadt: '+1' }, sammle: sammle('bekannte') } }] },
];

export default {
  sprueche,
  ereignisse: ausfluege,
  // Was die Stadt mit ihnen macht: Viktor wird vom Steigen müde und vom Sitzen wieder ganz, Hildegard blüht auf dem Markt auf
  umwelt: [
    { wenn: { team: 'viktor', ort: 'tag:viertel-oben' }, wirkt: { erholung: -5 } },
    { wenn: { team: 'hildegard', ort: 'tag:markt' }, wirkt: { laune: 5 } },
    { wenn: { team: 'christian', ort: 'tag:yachten' }, wirkt: { laune: 4 } },
    { wenn: { ...STADT, ereignis: SIESTA, draussen: true }, wirkt: { sonne: 4 } },
  ],
  dinge: { [S('faecher')]: { name: 'Fächer', text: 'Aus einem Laden in La Marina. Ramona sagt, er war reduziert. Wedeln hilft gegen die Sonne.', stapel: 3, tags: ['souvenir'], bild: B('d-faecher'), benutzen: { bleibt: true, wenn: { einmal: S('gefaechert') }, sperre: 'Der Arm ist für heute müde.', wirkung: { einmal: S('gefaechert'), sonne: -8, laune: 1 }, sagt: 'Wedel, wedel. Es wird nicht kühler, aber die Luft ist jetzt woanders warm.' } } },
  anhang: bekannte,
  daten: [{ gib: { [S('faecher')]: 1 } }, STADT_LEBEN],
};
export { STADT_LEBEN, KR, STE, MOE };
