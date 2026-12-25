// Ibiza-Welt, Paket „fahndung“: Verstecke und Dinge, die im Weg landen, auf jeder Karte und in jedem Außenbereich (Punkte mit jagd: true).
// Verstecken geht immer: In Ruhe vergeht darin die Fahndung schneller, und einmal am Tag hört man jemanden reden. Umwerfen hilft nur auf der Flucht;
// vorher kann man das Ding günstig hinstellen. Die Zeichen während der Jagd malt schicht.js.
import * as K from '../kern.js';
import { neben, HINWEISE } from '../entdecken/hilfen.js';
import { F, B, WACKLIG, mein } from './stand.js';

// [Kennung, Ort, Platz, Nr., Ding, Name, Bild, Minuten, riskant, Text, dazu]. riskant: Wer daneben sucht, findet einen. Eine Minute sind fünf echte Sekunden
const VERSTECKE = [
  // draußen
  ['vorfahrt', 'vorfahrt-palace', 'gecko', 0, null, 'Oleander an der Vorfahrt', 'v-busch', 20, 0, 'Mitten im Oleander. Es juckt. Ein Taxi hupt dem Busch.'],
  ['parkdeck', 'parkplatz-nord', 'parkplatz', 24, null, 'Hinter einem Mietwagen', null, 10, 1, 'Geduckt hinter einem Mietwagen. Innen sitzt jemand und isst ein Brot. Er sagt nichts. Du auch nicht.'],
  ['container', 'lieferhof', 'geraet', 0, 'muellcontainer', 'Papiercontainer', null, 30, 0, 'Zwischen alten Speisekarten. Montag war Paella. Dienstag auch.', { laune: -2 }],
  ['kinderhecke', 'parkplatz-kinderwelt', 'gecko', 2, null, 'Hecke am Kinderparkplatz', 'v-busch', 15, 0, 'In der Hecke sitzt schon ein Kind. Ihr einigt euch wortlos.'],
  ['konferenzliege', 'parkplatz-kongress', 'liege', 6, null, 'Unter einer Liege', null, 8, 1, 'Flach unter der Liege. Oben schläft jemand. Er schnarcht Alibi.'],
  ['kreisel', 'kreisel', 'gecko', 2, null, 'Busch im Kreisel', 'v-busch', 15, 0, 'Drei Busse fahren um dich herum. Einer zweimal.'],
  ['zufahrt', 'zufahrt-strand', 'schirm', 3, null, 'Zugeklappter Sonnenschirm', 'v-vorhang', 8, 1, 'Im Schirm. Unten schauen Füße heraus. Es sind deine.'],
  ['bushecke', 'parkstreifen-strasse', 'gecko', 0, null, 'Hecke an der Straße', 'v-busch', 15, 0, 'Hinter der Hecke ist noch eine Hecke. Du bist dazwischen.'],
  ['strassencaddy', 'parkstreifen-strasse', 'geraet', 0, 'caddy', 'Hinter dem Caddy', null, 8, 1, 'Hinter dem Caddy. Wenn er losfährt, war es ein kurzes Versteck.'],
  ['handtuchwagen-wi', 'vorfahrt-white-island', 'treff', 0, null, 'Handtuchwagen', 'v-tuchwagen', 25, 0, 'Unter vierzig weißen Handtüchern. Warm. Man vergisst fast, warum.'],
  ['parkost', 'parkplatz-ost', 'gecko', 0, null, 'Ginster am Parkplatz', 'v-busch', 12, 0, 'Ginster. Er sticht. Er schweigt.'],
  ['tischdecke', 'la-sal-terrasse', 'tisch', 9, null, 'Unter der langen Tischdecke', null, 10, 1, 'Unter dem Tisch. Jemand reicht dir, ohne zu fragen, eine Olive herunter.', { satt: 1 }],
  ['fotowand', 'platz-lobby-west', 'treff', 0, null, 'Fotowand mit Löchern', 'v-fotowand', 15, 1, 'Gesicht durchs Loch. Du bist jetzt ein Flamenco-Tänzer. Lächeln, falls einer knipst.'],
  ['buehnenvorhang', 'the-stage', 'buehne', 0, null, 'Bühnenvorhang', 'v-vorhang', 20, 0, 'Hinter dem Vorhang steht noch der Zauberer von Dienstag. Er sucht auch jemanden.'],
  ['handtuchwagen', 'pool-palace', 'tagesbett', 1, null, 'Handtuchwagen', 'v-tuchwagen', 25, 0, 'Zwischen frischen Handtüchern. Hildegard würde hier nie wieder herauskommen.'],
  ['liege-ovalada', 'pool-ovalada', 'tagesbett', 1, null, 'Vorhang am Tagesbett', 'v-vorhang', 15, 0, 'Vorhang zu. Neben dir liegt ein Herr aus Leeds. Er rückt ein Stück.'],
  ['kinderliege', 'kinderpool-palace', 'liege', 5, null, 'Unter einer Liege', null, 8, 1, 'Unter der Liege. Ein Kind zeigt auf dich und sagt „Tot“. Danke.'],
  ['kuebel', 'portofino-terrasse', 'tisch', 1, null, 'Kübelpflanze', 'v-busch', 12, 0, 'Du bist jetzt ein Lorbeer. Jemand zupft ein Blatt für die Suppe.'],
  ['bruecke', 'bruecke', 'treff', 0, null, 'Unter der Brücke', null, 40, 0, 'Unter der Brücke ist es kühl und still. Hier könnte man wohnen, sagt Ramona. Mietfrei.', { erholung: 3 }],
  ['baumplatz', 'baumplatz', 'treff', 0, null, 'Hinter der dicken Kiefer', 'v-busch', 15, 0, 'Die Kiefer ist breiter als du. Außer du bist Viktor.'],
  ['ballschrank', 'fussball', 'feld', 0, null, 'Ballschrank', 'v-schrank', 20, 0, 'Im Ballschrank. Vierzig Bälle und du. Einer hat noch Luft.'],
  ['netzschrank', 'tennis-nord', 'liege', 2, null, 'Netzkiste', 'v-schrank', 20, 0, 'Eingewickelt in ein Tennisnetz. Hinein war leicht.'],
  ['sandplatz', 'tennis-sand', 'schirm', 0, null, 'Abziehmatte', null, 8, 1, 'Unter der Abziehmatte. Von oben: eine Welle im Sand mit Schuhen.'],
  ['tagesbett', 'zentropia-garten', 'tagesbett', 0, null, 'Vorhang am Tagesbett', 'v-vorhang', 15, 0, 'Vorhang zu. Es riecht nach Lavendel und teurer Ruhe.'],
  ['buchsbaum', 'il-palazzo-terrasse', 'schirm', 0, null, 'Buchsbaum in Kugelform', 'v-busch', 12, 1, 'Der Buchsbaum war eine Kugel. Jetzt ist er eine Birne.'],
  ['schuppen', 'wirtschaftshof', 'liege', 0, null, 'Geräteschrank', 'v-schrank', 30, 0, 'Zwischen Harken. Nicht treten. Auf keine. Nie.'],
  ['wasserpilz', 'wasserpark', 'geraet', 0, 'wasserpilz', 'Unter dem Wasserpilz', null, 15, 0, 'Hinter dem Wasservorhang sieht dich keiner. Du siehst auch keinen. Nass wird man trotzdem.', { nass: 50 }],
  ['spielhaus', 'spielplatz', 'schirm', 0, null, 'Spielhäuschen', 'v-schrank', 15, 1, 'Knie an den Ohren. Ein Kind verlangt Miete.'],
  ['handtuchwagen-pw', 'pool-white-island', 'schirm', 20, null, 'Handtuchwagen', 'v-tuchwagen', 25, 0, 'Unter den Handtüchern liegt schon ein Handtuch mit Namen. Es ist reserviert.'],
  ['feigenbusch', 'sa-figuera', 'schirm', 2, null, 'Feigenbaum', 'v-busch', 15, 0, 'Im Feigenbaum. Zwei Feigen sind reif. Eine fällt.', { satt: 2 }],
  ['windmuehle', 'minigolf', 'bahn', 3, null, 'Windmühle von Bahn vier', null, 12, 1, 'In der Windmühle. Alle acht Sekunden kommt ein Ball vorbei.'],
  ['korb-palace', 'strand-palace', 'schirm', 5, null, 'Strandkorb', 'v-strandkorb', 25, 0, 'Haube herunter. Der einzige Strandkorb der Insel. Jemand hat ihn von Rügen mitgebracht.'],
  ['boot', 'wassersport', 'boot', 0, null, 'Umgedrehtes Boot', 'v-boot', 30, 0, 'Unter dem Boot. Dunkel, sandig, ein Krebs hat Vorfahrt.'],
  ['netzstange', 'volleyball', 'feld', 0, null, 'Strandkorb am Netz', 'v-strandkorb', 20, 0, 'Im Strandkorb. Ein Volleyball klopft an.'],
  ['strandvorhang', 'strand-beachouse', 'liege', 20, null, 'Strandzelt', 'v-vorhang', 15, 0, 'Im Strandzelt. Es ist auf drei Kinder ausgelegt und auf keinen Rüther.'],
  ['turm', 'rettungsturm', 'turm', 0, null, 'Unter dem Rettungsturm', null, 8, 1, 'Direkt unter dem Rettungsschwimmer. Er schaut aufs Meer. Das ist sein Beruf.'],
  ['korb-mitte', 'strand-mitte', 'schirm', 4, null, 'Strandkorb', 'v-strandkorb', 25, 0, 'Haube herunter. Von innen steht dran: „Hier war Heinz, 1998“.'],
  ['korb-tanit', 'strand-tanit', 'liege', 15, null, 'Kissenberg', 'v-tuchwagen', 15, 1, 'Im Kissenberg. Eine Kellnerin schüttelt dich auf.'],
  ['nassauvorhang', 'strand-nassau', 'liege', 160, null, 'Vorhang am Himmelbett', 'v-vorhang', 15, 0, 'Weißer Stoff, leise Musik. Hier fällt nur auf, wer nichts bestellt.'],
  ['boot-ost', 'strand-ost', 'schirm', 9, null, 'Umgedrehtes Fischerboot', 'v-boot', 30, 0, 'Unter dem Fischerboot. Es riecht nach 1974.'],
  ['salz', 'salinen', 'sitz', 0, null, 'Hinter dem Salzhaufen', null, 40, 0, 'Hinter vier Tonnen Salz. Danach hast du Durst.', { nass: -20 }],
  ['kaktus', 'garten-palace', 'gecko', 0, null, 'Zwischen den Kakteen', 'v-busch', 12, 0, 'Zwischen den Kakteen. Hier sucht keiner. Du weißt jetzt auch, warum.', { laune: -1 }],
  ['jasmin', 'garten-palace', 'liege', 30, null, 'Jasminhecke', 'v-busch', 20, 0, 'Im Jasmin. Ein Hotelgast lobt laut den Duft.'],
  ['hecke-nord', 'garten-nord', 'gecko', 0, null, 'Pinienhecke', 'v-busch', 20, 0, 'Harz im Haar. Dafür unsichtbar.'],
  ['bambus', 'garten-white-island', 'gecko', 3, null, 'Bambus', 'v-busch', 20, 0, 'Bambus wächst vier Zentimeter in der Stunde. Du hörst es.'],
  ['agave', 'garten-white-island', 'liege', 90, null, 'Agavenbeet', 'v-busch', 15, 0, 'Im Agavenbeet. Stillhalten fällt hier leicht.'],
  ['agaven-west', 'garten-palace', 'sitz', 0, null, 'Agaven am Westweg', 'v-busch', 20, 0, 'Zwischen den Agaven am Westweg. Bis hierher läuft beim Personal keiner freiwillig.'],
  ['palmen-sued', 'garten-palace', 'sitz', 6, null, 'Palmengruppe', 'v-busch', 15, 0, 'Drei Palmen und du. Eine davon schwitzt.'],
  ['korb-west', 'strand-palace', 'liege', 27, null, 'Vergessenes Boot', 'v-boot', 30, 0, 'Unter dem Boot. Innen hat jemand Strichlisten geführt. Bis 212.'],
  ['schirm-ost', 'strand-ost', 'liege', 0, null, 'Zugeklappter Sonnenschirm', 'v-vorhang', 8, 1, 'Im Schirm. Eine Möwe setzt sich obendrauf und schaut hinein.'],
  // drinnen
  ['gepaeckwagen', 'lobby-palace.eingang', 'geraet', 0, 'gepaeckwagen', 'Gepäckwagen', null, 10, 1, 'Zwischen acht Koffern. Du bist der neunte. Jemand sucht deinen Griff.'],
  ['lobbyvorhang', 'lobby-palace.salinas', 'sitz', 40, null, 'Samtvorhang', 'v-vorhang', 20, 0, 'Hinter dem Samt steht der Staub von zwanzig Jahren. Nicht niesen.'],
  ['brotwagen', 'la-sal.kuechennische', 'geraet', 0, 'brotwagen', 'Brotwagen', null, 10, 1, 'Unten im Brotwagen. Oben duftet es. Ein Brötchen fällt dir zu.', { satt: 3 }],
  ['fenstertisch', 'la-sal.tische-fenster', 'tisch', 12, null, 'Unter dem Fenstertisch', null, 8, 1, 'Unter dem Tisch. Acht Knie. Keines verrät dich.'],
  ['weinregal', 'sa-prunera.tische-nord', 'regal', 0, null, 'Hinter dem Weinregal', 'v-schrank', 15, 0, 'Hinter dem Wein. Du liest zum ersten Mal ein Etikett ganz.'],
  ['standuhr', 'sa-prunera.tische-west', 'tisch', 3, null, 'Hinter der Standuhr', 'v-schrank', 15, 0, 'Hinter der Standuhr. Sie geht falsch. Dafür geht sonst keiner her.'],
  ['menuetafel', 'sa-prunera.fluegel-ost', 'tisch', 2, null, 'Hinter der Menütafel', 'v-fotowand', 10, 1, 'Hinter der Tafel. Von vorn: „Heute: Gans“. Du hältst still wie eine.'],
  ['besenschrank', 'dona-palazzo.la-dona-b', 'tisch', 5, null, 'Besenschrank', 'v-schrank', 20, 0, 'Im Besenschrank. Zwei Besen, ein Eimer, ein Kellner in der Pause. Er macht Platz.'],
  ['flurvorhang', 'dona-palazzo.il-palazzo-flur', null, 0, null, 'Roter Vorhang', 'v-vorhang', 20, 0, 'Hinter dem roten Vorhang. Auf der anderen Seite singt jemand leise über Pasta.'],
  ['rednerpult', 'kongress.es-vedra', 'buehne', 0, 'rednerpult', 'Unter dem Rednerpult', null, 15, 0, 'Unter dem Pult liegt ein Kaugummi und eine Rede. Die Rede ist länger.'],
  ['leinwand', 'kongress.formentera', 'sitz', 16, null, 'Hinter der Leinwand', 'v-vorhang', 15, 1, 'Hinter der Leinwand. Man sieht deinen Umriss auf Folie zwölf. Alle nicken.'],
  ['spind', 'spa.umkleide', 'spind', 0, null, 'Leerer Spind', 'v-schrank', 20, 0, 'Im Spind. Tür zu. Aufschrift innen: „Pfand kommt zurück“.'],
  ['billard', 'xtra-time.billard', 'geraet', 0, 'billard', 'Unter dem Billardtisch', null, 12, 1, 'Unter dem Billardtisch. Klack. Klack. Eine Kugel kommt zu Besuch.'],
  ['fass', 'first-wine.theke', 'regal', 0, null, 'Hinter dem Weinschrank', 'v-schrank', 15, 0, 'Vierzehn Grad, siebzig Prozent Luftfeuchte. Man reift.'],
  ['pergola', 'portofino.pergola', 'tisch', 8, null, 'Rankende Pergola', 'v-busch', 15, 0, 'Im Efeu. Er ist aus Stoff. Du auch bald.'],
  ['pappfigur', 'savina.halle', 'sitz', 2, null, 'Pappaufsteller „Willkommen“', 'v-fotowand', 12, 1, 'Du stehst hinter einem Paar aus Pappe. Es lächelt für dich mit.'],
  ['umkleide', 'shop.mode', 'regal', 0, null, 'Umkleidekabine', 'v-vorhang', 15, 0, 'In der Kabine. Von draußen: „Passt es?“ – „Noch nicht.“'],
  ['puppe', 'shop-wi.mode', 'regal', 0, 'schaufensterpuppe', 'Zwischen den Schaufensterpuppen', null, 6, 1, 'Arm hoch, Blick leer. Jemand prüft dein Preisschild.'],
  ['baellebad', 'kids.mini-club', 'geraet', 0, 'baellebad', 'Bällebad', null, 25, 0, 'Bis zum Kinn in Bällen. Unten liegt noch ein Schuh. Und ein Erzieher.', { laune: 4 }],
  ['kissenburg', 'kids.junior-club', 'sitz', 5, null, 'Kissenburg', 'v-tuchwagen', 20, 0, 'In der Kissenburg. Passwort war „Pups“. Du bist drin.'],
  ['kissen', 'nassau.lounge', 'sitz', 1, null, 'Kissenlager', 'v-tuchwagen', 15, 0, 'Unter elf Kissen. Der Bass massiert dich.'],
  ['djpult', 'nassau-tanit.bar', 'geraet', 0, 'dj-pult', 'Unter dem DJ-Pult', null, 12, 1, 'Unter dem Pult. Der DJ nickt. Er nickt immer.'],
  ['garderobe', 'la-sal.tische-west', 'sitz', 6, null, 'Garderobe', 'v-vorhang', 15, 0, 'Zwischen drei Mänteln. Im August. Wem gehören die?'],
  ['matten', 'beachouse.yoga', 'geraet', 0, 'matte', 'Schrank mit Yogamatten', 'v-schrank', 20, 0, 'Eingerollt zwischen Matten. Das ist fast schon Yoga.', { erholung: 2 }],
  ['hantelregal', 'gym.kraft', 'geraet', 0, 'hantelregal', 'Hinter dem Hantelregal', null, 12, 0, 'Hinter dem Hantelregal. Viktor würde jetzt sagen, wie man richtig hockt.'],
  ['kuehlraum', 'personal.kueche', 'geraet', 0, 'kuehlschrank', 'Kühlraum', null, 8, 0, 'Vier Grad. Neben dir hängt ein Schinken. Er war länger hier.', { sonne: -10 }],
  ['kistenlager', 'personal.anlieferung', 'geraet', 0, 'kisten', 'Zwischen den Kisten', 'v-schrank', 20, 0, 'Zwischen Tomaten und Tomaten. Es ist sehr rot.'],
  ['asservaten', 'personal.vernehmung', 'geraet', 0, 'muelltonne', 'Schrank „Unerledigt“', 'v-schrank', 15, 0, 'Im Schrank „Unerledigt“. Hier sucht dich niemand. Hier sucht nie jemand etwas.'],
  ['klimageraet', 'dach-lobby.klimageraete', 'geraet', 2, null, 'Hinter dem Klimagerät', null, 20, 0, 'Hinten bläst es warm heraus. So klingt also Sommer in der Lobby.'],
];
const WINGS = [2, 3, 4, 5, 6, 7, 8, 9].map(n => `wing-${n}000`), NISCHE = ['Zwischen Eismaschine und Wand. Es brummt. Es tropft. Es reicht.', 'Hinter der Eismaschine liegt eine Fernbedienung. Seit wann, weiß sie selbst nicht.', 'Hinter der Eismaschine. Jemand holt Eis. Sehr viel Eis. Sehr langsam.'];
for (const [i, w] of WINGS.entries()) VERSTECKE.push([`nische-${w.slice(5)}`, `${w}.flur`, 'geraet', 0, 'eismaschine', 'Nische hinter der Eismaschine', null, 15, i % 3 === 2 ? 1 : 0, NISCHE[i % 3]]);

// Was umfällt: r Felder breit, halt Sekunden je Verfolger
const ARTEN = {
  eimer: { bild: 'h-eimer', form: 'eimer', farbe: '#3F6FB5', r: 1.6, halt: 2.6, ruft: ['Nass! Alles nass!', 'Wer stellt hier Eimer hin!'], text: 'Platsch. Der Boden glänzt.' },
  kisten: { bild: 'h-kisten', form: 'tasche', farbe: '#B08A5B', r: 1.4, halt: 3.4, ruft: ['Meine Kisten!', 'Wer räumt das weg? Ich?'], text: 'Rumms. Der Turm steht jetzt waagerecht.' },
  melonen: { bild: 'h-melonen', form: 'ball', farbe: '#3E9B4F', r: 2, halt: 3, ruft: ['Melone! Von links!', 'Sie rollen! Alle!'], text: 'Vierzehn Melonen nehmen den Weg nach unten.' },
  putzwagen: { bild: 'h-putzwagen', form: 'wagen', farbe: '#F2C94C', r: 1.4, halt: 3.8, ruft: ['Mein Wagen!', 'Frisch gewischt! … Zu spät.'], text: 'Der Putzwagen kippt. Er hat lange darauf gewartet.' },
  tablettwagen: { bild: 'h-tablettwagen', form: 'tablett', farbe: '#C9CFD4', r: 1.6, halt: 2.8, ruft: ['Das Geschirr!', 'Nicht die Gläser!'], text: 'Klirr. Danach sehr lange Stille. Dann noch ein Glas.' },
};
const HINDERNISSE = [ // [Kennung, Art, Ort, Platz, Nr., Ding, Name]
  ['koffer', 'kisten', 'vorfahrt-palace', 'treff', 0, null, 'Kofferberg'], ['kisten-hof', 'kisten', 'lieferhof', 'geraet', 0, 'kisten', 'Kistenstapel'], ['eimer-park', 'eimer', 'parkplatz-kongress', 'liege', 14, null, 'Wischeimer'], ['tablett-lasal', 'tablettwagen', 'la-sal-terrasse', 'tisch', 3, null, 'Tablettwagen'],
  ['eimer-pool', 'eimer', 'pool-palace', 'schirm', 12, null, 'Eimer mit Poolwasser'], ['tablett-ovalada', 'tablettwagen', 'pool-ovalada', 'schirm', 6, null, 'Tablettwagen'], ['kisten-stage', 'kisten', 'the-stage', 'liege', 4, null, 'Requisitenkisten'], ['tablett-garten', 'tablettwagen', 'zentropia-garten', 'liege', 6, null, 'Tablettwagen'],
  ['eimer-kinder', 'eimer', 'kinder-liegewiese', 'liege', 4, null, 'Eimer mit Förmchen'], ['putz-garten', 'putzwagen', 'garten-palace', 'sitz', 2, null, 'Gartenkarre'], ['putz-nord', 'putzwagen', 'garten-nord', 'liege', 6, null, 'Gartenkarre'], ['tablett-wi', 'tablettwagen', 'pool-white-island', 'liege', 70, null, 'Tablettwagen'],
  ['putz-wi', 'putzwagen', 'garten-white-island', 'gecko', 6, null, 'Gartenkarre'], ['eimer-golf', 'eimer', 'minigolf', 'bahn', 1, null, 'Eimer mit Golfbällen'], ['kisten-baum', 'kisten', 'tennis-sand', 'feld', 0, null, 'Ballkisten'], ['melonen-palace', 'melonen', 'strand-palace', 'verkauf', 2, null, 'Melonenstand'],
  ['melonen-mitte', 'melonen', 'strand-mitte', 'verkauf', 3, null, 'Melonenstand'], ['melonen-nassau', 'melonen', 'strand-nassau', 'verkauf', 0, null, 'Melonenstand'], ['tablett-tanit', 'tablettwagen', 'strand-tanit', 'tisch', 4, null, 'Tablettwagen'], ['melonen-ost', 'melonen', 'strand-ost', 'verkauf', 3, null, 'Melonenstand'],
  ['putz-lobby', 'putzwagen', 'lobby-palace.sitzgruppe', 'sitz', 3, null, 'Putzwagen'], ['tablett-buffet', 'tablettwagen', 'la-sal.tische-ost', 'tisch', 5, null, 'Tablettwagen'], ['tablett-prunera', 'tablettwagen', 'sa-prunera.tische-ost', 'tisch', 3, null, 'Tablettwagen'], ['tablett-dona', 'tablettwagen', 'dona-palazzo.la-dona-a', 'tisch', 1, null, 'Tablettwagen'],
  ['kisten-kongress', 'kisten', 'kongress.foyer', 'tisch', 0, null, 'Karton mit Kugelschreibern'], ['eimer-spa', 'eimer', 'spa.empfang', 'sitz', 1, null, 'Aufgusseimer'], ['kisten-xtra', 'kisten', 'xtra-time.tische', 'tisch', 2, null, 'Bierkisten'], ['kisten-wein', 'kisten', 'first-wine.wine', 'tisch', 2, null, 'Weinkisten'],
  ['tablett-portofino', 'tablettwagen', 'portofino.halle', 'tisch', 1, null, 'Tablettwagen'], ['putz-savina', 'putzwagen', 'savina.halle', 'sitz', 5, null, 'Putzwagen'], ['melonen-shop', 'melonen', 'shop.regale', 'regal', 0, null, 'Melonenpyramide'], ['kisten-shop', 'kisten', 'shop-wi.regale', 'regal', 1, null, 'Karton mit Schwimmflügeln'],
  ['eimer-kids', 'eimer', 'kids.anmeldung', 'sitz', 1, null, 'Eimer mit Bauklötzen'], ['tablett-nassau', 'tablettwagen', 'nassau.restaurant', 'tisch', 2, null, 'Tablettwagen'], ['tablett-ntanit', 'tablettwagen', 'nassau-tanit.restaurant', 'tisch', 2, null, 'Tablettwagen'], ['tablett-beach', 'tablettwagen', 'beachouse.restaurant', 'tisch', 3, null, 'Tablettwagen'],
  ['eimer-gym', 'eimer', 'gym.cardio', 'geraet', 3, null, 'Wischeimer'], ['kisten-personal', 'kisten', 'personal.gang', 'geraet', 0, 'kisten', 'Kistenstapel'], ['tablett-spuel', 'tablettwagen', 'personal.spuelkueche', 'geraet', 2, null, 'Geschirrwagen'], ['putz-personal', 'putzwagen', 'personal.gang', 'geraet', 0, 'putzwagen', 'Putzwagen'], ['eimer-dach', 'eimer', 'dach-lobby.lichthof', 'aussicht', 0, null, 'Eimer mit Dachpappe'],
  ...WINGS.map(w => [`putz-${w.slice(5)}`, 'putzwagen', `${w}.flur`, 'geraet', 0, 'putzwagen', 'Putzwagen']),
];

const LIEGT = 30; // Minuten, dann hat es jemand aufgehoben
const basis = (n, wo, bild, x) => ({ id: F(n), ...neben(...wo), ohneMerk: true, jagd: true, zeichen: 'hand', art: 'machen', ...(bild && { bild: B(bild), ohneZeichen: true }), ...x });
const versteck = ([n, ort, platz, i, was, name, bild, min, riskant, text, dazu]) => basis(`v-${n}`, [ort, platz, i, was], bild, { name, versteck: true, tun: { wirkung: [{ wirkung: { zustand: { versteckt: min, ...(riskant && { [WACKLIG]: min }) }, zaehle: F('versteckt'), sagt: text, ...dazu } }, { wirkung: k => {
  if (!k.jagd && k.s.einmal[F('gelauscht')] !== k.l.tag) K.wirke({ einmal: F('gelauscht'), tagebuch: `Im Versteck zwei vom Haus belauscht. ${HINWEISE.funk(k)}`, sagt: 'Zwei vom Haus bleiben daneben stehen und reden. Wer wo ist, steht jetzt im Tagebuch.' }, k);
} }] } });
const kippe = (k, id, A) => { const m = mein(k), gut = m.bereit?.[id]; delete m.bereit?.[id]; m.um[id] = k.l.ms + LIEGT * K.MIN_MS; K.wirke({ hindernis: { r: A.r + (gut ? 0.5 : 0), halt: A.halt + (gut ? 1.5 : 0), sek: 14, ruft: A.ruft[Math.floor(k.rng() * A.ruft.length)], form: A.form, farbe: A.farbe }, zaehle: F('umgeworfen'), ton: 'hit', sagt: gut ? `${A.text} Genau da, wo du es hingestellt hast.` : A.text }, k); };
const hindernis = ([n, art, ort, platz, i, was, name]) => {
  const A = ARTEN[art], id = `h-${n}`;
  return basis(id, [ort, platz, i, was], A.bild, { name, wenn: k => !(k.s.pakete.fahndung?.um?.[id] > k.l.ms), tun: { wirkung: k => (k.jagd ? kippe(k, id, A) : K.wirke({ tun: { frei: true, rede: [{ sagt: `${name}. Steht wackelig. Auf der Flucht wäre das ein Geschenk: antippen, und es liegt den anderen im Weg.`, wahl: [
    { text: 'Günstiger hinstellen', wenn: q => !mein(q).bereit?.[id], zeige: 'immer', sperre: 'Steht schon genau richtig.', sagt: 'Ein kleines Stück nach links. Wer hier einmal hinterherrennt, hat länger etwas davon.', wirkung: q => { (mein(q).bereit ||= {})[id] = 1; } },
    { text: 'Jetzt schon umwerfen', sagt: `${A.text} Es war kein Notfall. Es war schön.`, wirkung: [{ wirkung: q => { mein(q).um[id] = q.l.ms + LIEGT * K.MIN_MS; } }, { wirkung: { laune: 3, zaehle: F('umgeworfen'), ton: 'hit', tat: { was: `${name} umgeworfen`, schwere: 5, r: 7 } } }] },
    { text: 'Stehen lassen.' }] }] } }, k)) } });
};
// Wer aufsteht, sitzt auch nicht mehr auf wackligem Posten
export const wacklig = k => { for (const w of k.team) if (K.aktivVon(k.s, w).includes(WACKLIG) && !K.aktivVon(k.s, w).includes('versteckt')) K.beende({ ...k, fuer: [w] }, WACKLIG); };

export default {
  punkte: [
    { id: F('versteck-waesche'), ort: 'personal.waescherei', platz: 'geraet', was: 'waeschewagen', i: 0, name: 'Wäschewagen', zeichen: 'hand', art: 'machen', ohneMerk: true, jagd: true, versteck: true, tun: { wirkung: { zustand: { versteckt: 30 }, sagt: 'Zwischen den Laken. Es riecht nach Weichspüler und Freiheit.' } } },
    ...VERSTECKE.map(versteck), ...HINDERNISSE.map(hindernis)],
  zustaende: { [WACKLIG]: { name: 'Wackliges Versteck', art: 'schlecht', verraet: 2.2, erklaert: 'Von Weitem sieht dich keiner. Wer direkt daneben sucht, schon.' } },
};
