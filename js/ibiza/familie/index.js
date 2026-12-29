// Ibiza-Welt, Paket „familie“ (Punkte 1, 4, 5): Rüthers mit eigenem Tag, Krämers im Urlaub, Stefan im Fitnessraum, Moshe in der Lobby.
// Die Figuren mit Tagesablauf, Gesprächen und Reaktionen stehen in ruethers.js, kraemers.js, stefan.js, moshe.js (Bauhilfen: hilfe.js).
// Hier: was sie sich teilen (Dinge, Album, Zustände, Aufträge, Fundstellen) und was über Nacht passiert.
import { wirke, schreibe } from '../kern.js';
import { merkTag } from './hilfe.js';
import { ruethers, wlanPunkte, wlanEintraege } from './ruethers.js';
import { kraemers, kraemerAkt, reiseapotheke, krClean, schritt } from './kraemers.js';
import { stefans, stefanAkt } from './stefan.js';
import { moshes, moshePunkte, mosheAkt } from './moshe.js';

const HI = 'familie-hildegard', CH = 'familie-christian', RA = 'familie-ramona', MI = 'familie-micha';
const b = n => `ibiza-welt/familie/${n}`;

const aktivitaeten = {
  'familie-platzhalten': { form: 'dauer', name: 'Hildegards Platz halten', text: 'Ganz vorn. Hinter dir räuspert sich jemand auf Englisch.', haltung: 'steht', min: 20, sek: 9, wirkt: { laune: -6 }, fertig: 'Hildegard ist zurück. Sie zählt die Leute vor sich. Null. Gut.',
    ende: [{ wirkung: merkTag(HI, 'platz') }, { wirkung: { einmal: 'familie-platzhalten', ruf: { familie: 3 }, tagebuch: 'Zwanzig Minuten Hildegards Platz gehalten. Keiner kam vorbei.' } },
      { wirkung: { zufall: [{ p: 0.35, wirkung: { ruf: { englaender: -1, familie: 1 }, sagt: 'Einer wollte vor. Du hast geguckt wie Hildegard. Er steht jetzt hinten.' } }] } }],
    abbruch: { einmal: 'familie-platzhalten', ruf: { familie: -3 }, sagt: 'Der Platz ist weg. Hildegard wird es erfahren. Hildegard weiß es schon.' } },
  'familie-platz-xtra': { form: 'dauer', name: 'Christians Platz halten', text: 'Mitte, freie Sicht. Du breitest die Arme aus.', ort: 'xtra-time', platz: 'sitz', min: 20, sek: 8, wirkt: { erholung: 10 }, fertig: 'Christian ist mit dem Bier zurück. Mit einem.',
    ende: [{ wirkung: merkTag(CH, 'platz') }, { wirkung: { einmal: 'familie-platz-xtra', ruf: { familie: 2 }, tagebuch: 'Christians Platz vor dem Bildschirm verteidigt.' } }],
    abbruch: { einmal: 'familie-platz-xtra', ruf: { familie: -1 }, sagt: 'Da sitzt jetzt jemand im Trikot.' } },
  'familie-essen-bringen': { form: 'weg', name: 'Essen ins Xtra Time bringen', text: 'Hildegards Teller für Christian. Kellner sehen so etwas nicht gern.', start: { einmal: 'familie-essen-bringen' }, ziel: 'xtra-time', waechter: ['kellner'], r: 2.2, tempo: 0.9, traegt: { form: 'teller', farbe: '#E0A860' },
    erwischt: { ruf: { personal: -2 }, laune: -2, tagebuch: 'Mit Hildegards Teller erwischt worden.' }, erwischtText: 'Der Kellner nimmt den Teller. „Essen bleibt im Restaurant.“',
    geschafft: { merkeBei: { [CH]: { essen: 1 }, [HI]: { bote: 1 } }, ruf: { familie: 2 }, tagebuch: 'Christian das Essen von Hildegard gebracht.' }, geschafftText: 'Der Teller ist im Xtra Time. Jetzt nur noch Christian.', abbruch: { satt: 15, sagt: 'Du hast den Teller selbst gegessen.', ruf: { familie: -1 } } },
  'familie-tueten': { form: 'weg', name: 'Ramonas Tüten tragen', text: 'Sechs Tüten zur Rezeption im Haupthaus. Unten in einer ist Eis.', start: { einmal: 'familie-tueten' }, ziel: 'lobby-palace.rezeption', sek: 130, tempo: 0.8, traegt: { form: 'tuete', farbe: '#F2C94C' },
    geschafft: [{ wirkung: merkTag(RA, 'traeger') }, { wirkung: { ruf: { familie: 3 }, laune: 2, tagebuch: 'Ramonas Tüten zur Rezeption getragen. Alle sechs.' } }], geschafftText: 'Alle sechs Tüten abgegeben. Die Rezeption hat ein eigenes Regal dafür.',
    abbruch: { merkeBei: { [RA]: { fallen: 1 } }, ruf: { familie: -1 }, sagt: 'Das Eis ist durch. Die Tüten bleiben, wo sie sind.' } },
  ...kraemerAkt, ...stefanAkt, ...mosheAkt,
};

const dinge = {
  'familie-stulle': { name: 'Stulle von Hildegard', text: 'In Alufolie. Darin: alles.', stapel: 4, bild: b('stulle'), benutzen: { wirkung: { satt: 25, laune: 3, dauert: 10 }, sagt: 'Schmeckt wie die Schanze. Also gut.' } },
  'familie-mms': { name: 'M&Ms von 2019', text: 'Ramona sagt, die sind noch gut. Viktor auch.', stapel: 12, bild: b('mms'), benutzen: { wirkung: [{ wirkung: { satt: 5, laune: 4 } }, { wirkung: { zufall: [{ p: 0.35, wirkung: { zustand: { 'familie-flau': 45 }, sagt: 'Das war ein grünes. Die grünen sind nicht von 2019. Die sind älter.' } }] } }], sagt: 'Knackig. Zu knackig.' } },
  'familie-lesebrille': { name: 'Hildegards Lesebrille', text: 'Goldener Rand. Alles wird größer, auch der Ärger.', stapel: 1, bild: b('lesebrille'), platz: 'augen', zeichne: { form: 'brille', farbe: '#F2C94C' } },
  'familie-hemd': { name: 'Ramonas Fehlkauf', text: 'Ein Hemd in Rosa mit Muster. War reduziert.', stapel: 1, bild: b('hemd'), platz: 'oben', tags: ['schick'], zeichne: { form: 'hemd', farbe: '#F28FB0' } },
  'familie-raubkopie': { name: 'Michas Raubkopie', text: 'Selbst gebrannt. Die Hülle ist besser als der Film.', stapel: 5, bild: b('raubkopie'), benutzen: { wirkung: { laune: 7, erholung: 4, zaehle: 'familie-film', dauert: 90 }, sagt: 'Mittendrin steht einer im Kinosaal auf. Es ist Micha.' } },
  'familie-brause': { name: 'Brausetablette', text: 'Aus Jörgs Reiseapotheke. In Wasser, nicht in Bier.', stapel: 6, bild: b('brause'), benutzen: { wirkung: { kater: -30, pegel: -8, erholung: 2, dauert: 3 }, sagt: 'Es sprudelt. Im Glas und im Kopf.' } },
  'familie-prospekt': { name: 'Moshes Prospekt', text: 'Hochglanz. Lesen lohnt sich ab Seite vier.', stapel: 1, bild: b('prospekt'), benutzen: { bleibt: true, wirkung: { flag: { 'familie-kleingedruckt': true }, laune: -1, dauert: 5 }, sagt: 'Seite vier, Absatz neun: „Fenster nicht enthalten.“ Das merkst du dir.' } },
  'familie-wohnrecht': { name: 'Ferienwohnrecht, Woche 47', text: 'Studio Palace Superior, ruhige Innenlage. Der Schlüssel liegt im Lager des Personals.', stapel: 1, bild: b('wohnrecht'), benutzen: { bleibt: true, wirkung: { laune: -1 }, sagt: k => (k.s.flags['familie-wohnrecht-plus'] ? 'Woche 47, mit Bild vom Fenster. Nebenkosten: 40 Sats am Tag.' : 'Woche 47. Nebenkosten: 80 Sats am Tag. Das stand hinten.') } },
  'familie-rechnung': { name: 'Christians Bierdeckel', text: 'Eine Rechnung, unten steht etwas mit minus. Für Moshe.', stapel: 1, bild: b('rechnung') },
  'familie-butter': { name: 'Butter vom Buffet', text: 'Zwölf Gramm mal acht. Sie wird weich.', stapel: 1, bild: b('butter') },
  'familie-butterkaffee': { name: 'Kaffee mit Butter', text: 'Von Stefan. Oben schwimmt etwas.', stapel: 3, bild: b('butterkaffee'), benutzen: { wirkung: [{ wirkung: { kater: -25, satt: 15, pegel: -10, erholung: 4, dauert: 10 } }, { wenn: { zustand: 'pappsatt' }, wirkung: { zustand: { 'familie-flau': 40 } } }, { wirkung: { zustand: { 'familie-wach': 90 } } }], sagt: 'Fettig. Heiß. Du bist wach. Sehr wach.' } },
  'familie-klammer': { name: 'Krämers Handtuchklammer', text: 'Edelstahl, nummeriert. Ein geklammertes Handtuch nehmen dir die Engländer nicht von der Liege.', stapel: 4, bild: b('klammer') },
  'familie-stirnband': { name: 'Stefans Stirnband', text: 'Rot. Verliehen für drei Tage Training am Stück.', stapel: 1, bild: b('stirnband'), platz: 'kopf', zeichne: { bild: b('stirnband-an') } },
};

const ein = (id, bild, name, text, hinweis) => ({ id: `familie-a-${id}`, bild, name, text, hinweis });
const sammlungen = {
  // Beide Alben erscheinen erst, wenn etwas darin steht (vorher weiß man ja nichts davon)
  'familie-album': { name: 'Familienalbum', bild: b('stulle'), text: 'Was man mit der Verwandtschaft erlebt haben muss.', wenn: { gesammelt: { 'familie-album': 1 } }, eintraege: [
    ein('brille', b('lesebrille'), 'Die Lesebrille', 'Gefunden, gebracht, belohnt.', 'Frag Hildegard, ob es etwas zu tun gibt.'), ein('rat', 'q-aushang', 'Familienrat', 'Hildegard führt Buch.', 'Sonntags um fünf in der Lobby.'),
    ein('rendite', 'icon-btc', 'Plus 70 Prozent', 'Es gab wirklich Geld zurück.', 'Leg bei Christian etwas an.'), ein('netz', 'q-router', 'Volle Balken', 'Micha hat geweint. Innerlich.', 'Such Micha die Stelle mit Netz.'),
    ein('wallet', 'q-ps3', 'Die PS3-Wallet', 'Das Update ist durch.', 'Micha braucht mehrere Tage Netz.'), ein('dusche', 'q-soap', 'Viktor hat geduscht', 'Es gibt keine Zeugen.', 'Gewinn ein Streitgespräch. Drei Runden.'),
    ein('preis', b('joerg'), 'Regulär 480', 'Bis zum Ende zugehört.', 'Lass dir von Jörg das Zimmer erklären.'), ein('kraemer', b('joerg-bar'), 'Eine Stunde mit Krämers', 'Danach mussten sie leider los.', 'Verabrede dich. Und noch mal. Und noch mal.'),
    ein('verkauft', b('joerg-karte'), 'Eigentum für Jörg', 'Woche 47 hat einen neuen Besitzer.', 'Wer hält sich für etwas Besseres?'), ein('breit', b('stirnband'), 'Bewegung', 'Drei Tage am Stück bei Stefan.', 'Ein Satz am Tag, drei Tage lang.'),
    ein('eigentum', b('wohnrecht'), 'Herr Eigentümer', 'Unterschrieben. Leider.', 'Bleib bei Moshe einfach sitzen.'), ein('nein', b('prospekt'), 'Dreimal Nein', 'Moshe zitiert dich jetzt.', 'Wimmel Moshe an drei Tagen ab.'),
    ein('chef', 'q-phone', 'Der Anruf beim Chef', 'Du warst selbst am Apparat.', 'Lass dir den Chef geben.'), ein('viktor', 'fx-chart-up', 'Die Börse von außen', 'Moshe hat bezahlt, damit es aufhört.', 'Als Vermittler kann man jeden schicken.'),
    ein('konter', b('rechnung'), 'Der Bierdeckel', 'Minus 340 Prozent.', 'Christian kann rechnen.'), ein('zurueck', 'icon-coin', 'Geld zurück', 'Das hat vor dir noch keiner geschafft.', 'Such das Studio. Es ist im Haus.')],
  belohnung: [{ ab: 5, text: 'Fünf Erlebnisse: Hildegard legt etwas dazu', wirkung: { sats: 800, ruf: { familie: 3 } } }, { ab: 10, text: 'Zehn Erlebnisse: die Familie redet über dich', wirkung: { sats: 2000, ruf: { familie: 5, kraemer: 5 } } }, { alle: true, text: 'Alles erlebt', wirkung: { sats: 5000, band: 'gold' } }] },
  'familie-wlan': { name: 'Michas Netzkarte', bild: 'q-router', text: 'Zwölf Messpunkte, jeden Tag ein anderer mit vollen Balken.', wenn: { gesammelt: { 'familie-wlan': 1 } }, eintraege: wlanEintraege,
    belohnung: [{ ab: 6, text: 'Halbe Karte', wirkung: { gib: { 'familie-raubkopie': 2 } } }, { alle: true, text: 'Ganze Karte: Micha druckt sie aus', wirkung: { sats: 1500, ruf: { familie: 4 } } }] },
};

const zustaende = {
  'familie-trocken': { name: 'Viktors trockener Weg', art: 'gut', mal: { nass: 0.35 }, wirkt: { laune: 1 } },
  'familie-zerredet': { name: 'Zerredet', art: 'schlecht', wirkt: { erholung: -4 }, fund: 0.8, sicht: { unscharf: 0.3 }, tagebuch: 'Viktor hat gewonnen. Der Kopf brummt.', sprueche: { alle: ['Worum ging es noch mal?'], viktor: ['Ungeschlagene Argumentationslogik.'] } },
  'familie-flau': { name: 'Flauer Magen', art: 'schlecht', wirkt: { laune: -6 }, mal: { satt: 0.6 }, tempo: 0.9, sicht: { farbton: 14, saett: 0.85 }, tagebuch: 'Dem Magen war nicht gut.', sprueche: { alle: ['Das waren die M&Ms.'], ramona: ['Die waren noch gut!'], viktor: ['Mir geht es hervorragend.'] } },
  'familie-breit': { name: 'Breit', art: 'gut', wirkt: { satt: -3, laune: 2 }, tempo: 1.12, sprueche: { alle: ['Die Tür war gestern noch breiter.'], christian: ['Muskeln sind auch Anlagevermögen.'], hildegard: ['Iss was dazu!'] } },
  'familie-muskelkater': { name: 'Muskelkater', art: 'schlecht', wirkt: { laune: -3, erholung: -2 }, tempo: 0.78, tagebuch: 'Drei Sätze bei Stefan waren einer zu viel. Alles zieht.', sprueche: { alle: ['Treppen. Wer hat Treppen erfunden?'], micha: ['Ich spür den Controllerdaumen nicht mehr.'] } },
  'familie-wach': { name: 'Sehr wach', art: 'gut', wirkt: { erholung: -2, laune: 2 }, tempo: 1.08, fund: 1.15, sicht: { kontrast: 1.1 } },
};

const punkte = [
  { id: 'familie-brille', karte: 'out', at: [[52, 51], [56, 66], [53, 70], [57, 84], [47, 89], [59, 93], [44, 98]], wechselt: true, name: 'Etwas Goldenes', zeichen: 'lupe', wenn: { flag: 'familie-brille-suche', nicht: { hat: 'familie-lesebrille' } },
    tun: { wirkung: { gib: { 'familie-lesebrille': 1 } }, sagt: 'Goldener Rand, ein Fingerabdruck. Hildegards.' } },
  { id: 'familie-butter-buffet', ort: 'la-sal.buffet', platz: 'buffet', was: 'plates', i: 0, name: 'Butter', zeichen: 'hand', wenn: { nicht: { einmal: 'familie-butter' }, einmal: 'familie-butter-weg' }, tun: { aktivitaet: 'familie-butter-bringen' } },
  ...wlanPunkte, ...moshePunkte,
];

// Die Reisegruppe hat selbst eine Meinung zu Orten, an denen die Verwandtschaft sitzt (es redet, wer mitreist)
const sprueche = [
  { wenn: { ort: 'xtra-time' }, wer: 'christian', sagt: ['Mein Hocker. Da sitze ich schon. Ich sehe gut aus.', 'Hier bleibe ich. Plus 70 Prozent Sitzkomfort.'] },
  { wenn: { ort: 'la-sal', phase: ['fruehstueck', 'abendessen'] }, wer: 'hildegard', sagt: ['Hier kann man was einpacken.', 'Gerade sitzen. Alle.'] },
  { wenn: { ort: ['shop', 'shop-wi'] }, wer: 'ramona', sagt: ['Ich brauche nur fünf Minuten. Und noch einen Koffer.', 'Unlimited Credits. Ich probiere es noch mal.'] },
  { wenn: { ort: 'kind:pool' }, wer: 'viktor', sagt: ['Nicht so nah ans Becken.', 'Wasser. In Mengen. Freiwillig.'] },
  { wenn: { ort: ['kongress', 'dach-lobby'] }, wer: 'micha', sagt: ['Hier sind Balken! Nicht bewegen!', 'Hätte ich die PS3 dabei, wäre das mein Büro.'] },
  { wenn: { ort: 'gym' }, wer: 'christian', sagt: 'Ich hebe hier nur eins: ab.' },
  { wenn: { ort: 'gym' }, wer: 'hildegard', sagt: 'Eine Handtasche wiegt mehr als das da.' },
  { wenn: { hat: 'familie-wohnrecht' }, wer: 'christian', sagt: 'Woche 47. Ich sage nichts. Ich war Vice President.' },
  { wenn: { hat: 'familie-wohnrecht' }, wer: 'hildegard', sagt: 'Ohne Fenster! Junge!' },
  { wenn: [{ flag: 'familie-kraemer-treffen' }, { ort: 'pool-palace' }], wer: 'hildegard', sagt: 'Eine Stunde hatten die Krämers. Eine.' },
];

// Über Nacht: Christians Anlage arbeitet, Michas Update lädt, das Wohnrecht kostet, Stefans Übungen melden sich
function neuerTag(k) {
  const f = k.s.flags, micha = k.s.merk[MI] || {}, lohn = k.s.einmal['familie-wlan-lohn'];
  if (f['familie-anlage']) f['familie-rendite'] = true;
  if (lohn != null && lohn < k.l.tag && micha.geladen !== lohn) { micha.geladen = lohn; micha.update = k.l.tag; f['familie-update'] = Math.min(100, (+f['familie-update'] || 0) + 34); }
  if (k.s.tasche['familie-wohnrecht']) wirke({ sats: f['familie-wohnrecht-plus'] ? -40 : -80, tagebuch: 'Nebenkosten für Woche 47 abgebucht.', sagt: 'Nebenkosten Ferienwohnrecht' }, k);
  if (f['familie-ueber']) { delete f['familie-ueber']; wirke({ zustand: { 'familie-muskelkater': 480 } }, k); }
}

export default {
  id: 'familie',
  figuren: [...ruethers, ...kraemers, ...stefans, ...moshes],
  punkte, aktivitaeten, dinge, sammlungen, zustaende, sprueche,
  karten: { 'familie-reiseapotheke': reiseapotheke },
  nacht: [
    { wenn: { heute: { 'familie-satz': 3 } }, wirkung: { flag: { 'familie-ueber': true } } },
    { wenn: { flag: 'familie-fasten', max: { satt: 90 } }, wirkung: { flag: { 'familie-fasten-pech': true }, flagWeg: 'familie-fasten' } }, // einer reicht
    { wenn: { flag: 'familie-fasten' }, wirkung: { flag: { 'familie-fasten-ok': true }, flagWeg: 'familie-fasten' } },
  ],
  ereignisse: [{ id: 'familie-familienrat', name: 'Familienrat', text: 'Familienrat! Hildegard ruft alle in die Sitzgruppe der Lobby.', tage: ['so'], um: '17:00', dauer: 75, tagebuch: 'Sonntag, fünf Uhr: Familienrat in der Lobby.' }],
  clean: raw => ({ kr: krClean(raw?.kr) }),
  on: { tag: neuerTag, minute: k => { schritt(k); } },
};
