// Ibiza-Welt, Paket „gegner“: die festen Listen. Über das Netz gehen nur Nummern daraus, nie Text; der Merge (online.js) prüft gegen ihre Länge.
// Neue Einträge nur ANHÄNGEN: Die Nummern stehen in Nachrichten und Spielständen. Eintrag 0 heißt überall „nichts“, wo es das gibt.
import { REG } from '../kern.js';

export const RUETHER = ['christian', 'hildegard', 'micha', 'viktor', 'ramona']; // wer die Tat angeführt hat
export const WEGE = [
  { name: 'mit einer Zweitkarte', spur: 0b101 }, { name: 'mit der Putzkolonne', spur: 0b110 }, { name: 'über den Balkon', spur: 0b011 }];
// Was im fremden Zimmer herumliegt und mitgeht. fehlt: so merkt es der Bestohlene
export const BEUTE = [null,
  { ding: 'gegner-fernbedienung', name: 'die Fernbedienung', fehlt: 'Der Fernseher läuft. Die Verkaufssendung. Umschalten geht nicht, es fehlt die Fernbedienung.' },
  { ding: 'gegner-kissen', name: 'das Kopfkissen', fehlt: 'Auf dem Bett fehlt ein Kopfkissen. Deins.' },
  { ding: 'gegner-latsche', name: 'die linke Badelatsche', fehlt: 'Neben dem Bett steht eine Badelatsche. Die rechte.' },
  { ding: 'gegner-stoepsel', name: 'der Stöpsel vom Waschbecken', fehlt: 'Das Waschbecken läuft leer. Immer. Der Stöpsel ist weg.' },
  { ding: 'gegner-kapseln', name: 'die Kaffeekapseln', fehlt: 'Die Kaffeemaschine steht da. Die Kapseln stehen nicht mehr daneben.' }];
export const UMRAEUMEN = [null,
  { text: 'Das Bett quer vor die Tür schieben', da: 'Das Bett steht quer. Zur Tür kommt man seitlich.', weg: 'Das Bett steht wieder längs. Der Boden hat jetzt Streifen.' },
  { text: 'Die Klimaanlage auf 16 Grad stellen und den Knopf abziehen', da: 'Es sind 16 Grad. Der Knopf der Klimaanlage liegt in der Seifenschale.', weg: 'Knopf drauf, 22 Grad. Die Seife taut.' },
  { text: 'Alle Schuhe vertauschen, links gegen rechts', da: 'Die Schuhe stehen ordentlich in einer Reihe. Kein Paar passt zusammen.', weg: 'Links ist wieder links. Das hat länger gedauert, als man zugeben möchte.' },
  { text: 'Alles nach dem Alphabet sortieren', da: 'Alles steht nach dem Alphabet. Die Zahnbürste liegt bei Z, hinter dem Vorhang.', weg: 'Die Zahnbürste wohnt wieder im Bad.' }];
export const ZETTEL = [null, 'Schönes Zimmer. Meins ist größer.', 'Dein Schrank geht nicht zu. Ich hab es versucht.', 'Hier war niemand. Gezeichnet: niemand.', 'Ich hab nichts angefasst. Fast.',
  'Die Matratze ist zu weich. Zwei von fünf Sternen.', 'Das war für die Liege.', 'Nimm dir was zu essen. Du siehst müde aus.', 'Revanche? Du weißt, wo ich wohne.'];
// Vorwürfe an der Rezeption. Bit g in „m“ (was einer selbst auf dem Kerbholz hat) macht Vorwurf g wahr
export const GRUENDE = [
  { text: 'Schleicht herum, wo Gäste nichts zu suchen haben', indiz: 'Unter dem Bett stehen Schuhe mit Mehl und Schmieröl. Sauber ist nur der Personalgang nicht.' },
  { text: 'Lässt Sachen mitgehen', indiz: 'Im Schrank hängen Handtücher in fünf Farben. Das Haus verleiht eine.' },
  { text: 'Fährt mit Fahrzeugen, die ihm nicht gehören', indiz: 'Auf dem Nachttisch liegt ein Schlüssel mit dem Anhänger „Golfwagen 2“.' },
  { text: 'Bricht in fremde Zimmer ein', indiz: 'In der Schublade: drei Zimmerkarten, drei verschiedene Flügel.' },
  { text: 'War am Tresor der Direktion', indiz: 'An der Wand klebt ein Grundriss. Ein Raum ist eingekreist: Direktion.' },
  { text: 'Reserviert Liegen und liegt nicht darauf', indiz: 'Auf dem Stuhl liegt eine Liste: Liegen, Reihe eins, mit Uhrzeit.' }];
// Verstecke der Handtasche: h = drei Hinweise, vom Groben zum Genauen
export const VERSTECKE = [
  { ort: 'minigolf', platz: 'bahn', i: 4, h: ['Auf dem Foto ist Filz zu sehen. Grüner.', 'Jemand hat sie bei den Leuten gesehen, die kleine Bälle zählen.', 'Minigolf, bei der fünften Bahn.'] },
  { ort: 'rettungsturm', platz: 'turm', i: 0, h: ['Auf dem Foto ist Sand. Viel Sand.', 'Jemand mit Pfeife sitzt darüber und merkt nichts.', 'Unter dem Rettungsturm am Strand.'] },
  { ort: 'wassersport', platz: 'boot', i: 2, h: ['Auf dem Foto ist Sand und ein Stück Pedal.', 'Sie wartet auf eine Bootsfahrt.', 'In einem Tretboot beim Wassersport.'] },
  { ort: 'garten-palace', platz: 'sitz', i: 3, h: ['Auf dem Foto sind Palmen und ein Gecko.', 'Hildegard geht jeden Abend fast daran vorbei.', 'Unter einer Bank im Garten vom Palace.'] },
  { ort: 'strand-ost', platz: 'verkauf', i: 2, h: ['Auf dem Foto ist Sand und eine sehr weiße Wade.', 'Ein Strandverkäufer hat gefragt, was sie kostet.', 'Am Strand im Osten, wo die Verkäufer ihre Decken auslegen.'] },
  { ort: 'zierbecken', platz: 'treff', i: 0, h: ['Auf dem Foto glitzert Wasser. Kein Pool, zu klein.', 'Man hört dort Besteck und Leute in langen Hosen.', 'Am Wasserbecken vor dem Il Palazzo.'] },
  { ort: 'spielplatz', platz: 'schirm', i: 0, h: ['Auf dem Foto ist ein Fuß. Schuhgröße 28.', 'Dort schreit es. Es gehört so.', 'Unter dem Sonnenschirm am Spielplatz.'] },
  { ort: 'lobby-palace.buehne', platz: 'buehne', i: 0, h: ['Das Foto ist drinnen gemacht. Teppich.', 'Abends spielt jemand Klavier darüber.', 'Unter der kleinen Bühne im Salinas, in der Lobby.'] },
  { ort: 'savina.halle', platz: 'sitz', i: 2, h: ['Das Foto ist drinnen gemacht. Alles weiß.', 'Sie ist umgezogen. Ins andere Hotel.', 'Hinter einem Sessel in der Halle von White Island.'] },
  { ort: 'wing-7000.halle', platz: 'geraet', i: 0, h: ['Das Foto ist drinnen gemacht. Neutrales Licht, ein Rollkoffer.', 'Alle Flügel sehen gleich aus. Dieser hat eine Sieben.', 'Zwischen den Koffern in der Halle von Flügel 7000.'] },
  { ort: 'kreisel', platz: 'halt', i: 0, h: ['Auf dem Foto ist Asphalt.', 'Sie wartet auf einen Bus, den es laut Fahrplan gibt.', 'An der Bushaltestelle am Kreisel.'] },
  { ort: 'garten-white-island', platz: 'schirm', i: 40, h: ['Auf dem Foto sind Palmen und ein weißer Schirm.', 'Weit weg vom Palace, im Grünen.', 'Unter einem Schirm im Garten von White Island.'] },
  { ort: 'kinder-terrasse', platz: 'treff', i: 0, h: ['Auf dem Foto sind Kreidestriche.', 'Jemand hat ihr ein Gesicht gemalt. Mit Kreide.', 'Auf der runden Terrasse an der Kinderwelt.'] },
  { ort: 'salinen', platz: 'sitz', i: 0, h: ['Auf dem Foto ist es rosa. Es ist kein Sonnenbrand.', 'Dort schmeckt die Luft nach Pommes ohne Pommes.', 'Am Salzsee, bei den Salinen.'] }];
export const UEBERGABEN = [ // nur echte Treffpunkte draußen: immer offen, für jeden erreichbar
  { ort: 'bruecke', name: 'auf der Brücke' }, { ort: 'baumplatz', name: 'am Platz mit den Olivenbäumen' }, { ort: 'platz-lobby-west', name: 'auf dem Pflasterplatz westlich der Lobby' }, { ort: 'rondell', name: 'am Rondell am Klinkerweg' }];
export const MENGEN = [2, 4, 6]; // Lösegeld in Dosenbier
export const TASCHE = ['klau', 'zahl', 'biete', 'nimm', 'nein', 'hol', 'platzt', 'fund', 'zurueck'];
export const istBeute = id => !!REG.dinge.get(id)?.tags?.includes('diebesgut'); // was sich unterschieben lässt: nur Dinge, die es im Spiel gibt
