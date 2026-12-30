// Belegschaft: was die Leute sagen, die keine eigene Geschichte haben. Jeder hat Namen, Arbeitsplatz und einen Satz über sich, die Zahlen kommen aus der Simulation.
// Die benannten Mitarbeiter stehen in leute.js. Eingehängt über bild.js: rede(WER), nah(WER), plausch(i, WER); WER = Figur → Person, die sie gerade ist.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { park } from '../simwelt.js';
import { S } from './stellen.js';
import { allein, betrieb, bahn, chef, fahrt, fehlt, mein, parkname, schicke, springer, zahl, eins } from './stand.js';

// Über den Arbeitsplatz, je Station
const PLATZ = {
  dive: ['Oben steht der Zug drei Sekunden still. Unten glauben alle, das sei ein Fehler. Ist es nicht.', 'Hundertmal am Tag lasse ich los. Und jedes Mal schreit einer schon vorher.'],
  volldampf: ['Erst Dunkelheit, dann zweiundsiebzig. Ich höre seit Mittwoch nur noch die hohen Töne.', 'Zwanzig Plätze je Zug. Neunzehn wollen in die erste Reihe.'],
  inka: ['Viermal kopfüber. Ich sage immer: Handy weg. Dann holen wir das Handy.', 'Gestern ein Gebiss. Der Herr hat es wieder. Er hat gelacht, so gut es ging.'],
  familie: ['Hier fahren Großeltern mit. Die Großeltern wollen zweimal.', 'Ab einem Meter zehn. Auf Zehenspitzen sind es alle.'],
  arktis: ['Erst sitzen sie, dann kippt es, dann fliegen sie. Beim Kippen lerne ich Vornamen.', 'Vorn wird gestaunt und hinten geschlafen. Beides ist in Ordnung.'],
  eis: ['Es ist kalt, dunkel und schnell. Wir haben zwei Paar Socken an, die Gäste ein T-Shirt.', 'Das Eis knackt vom Band. Das Knacken unter meinem Stuhl nicht.'],
  sturmbucht: ['Nass wird immer der, der sich hinten sicher fühlt.', 'Das Rundboot dreht sich, wie es will. Gelenkt wird hier nur die Schlange.'],
  wildwasser: ['Vorn sitzt, wer es nicht weiß. Hinten sitzt, wer schon mal da war.', 'Senkrecht hinauf, kurz über den Park schauen, und dann ist unter dem Boot nichts mehr. Das sieht der ganze Dschungel.'],
  schmuggler: ['Beim Kartenspiel verrät einer jedes Mal den Schatz. Seit Jahren. Er lernt es nicht.', 'Leise, da kommt ein Boot.'],
  grabkammern: ['Die Mumie heißt bei uns Horst. Bitte nicht weitersagen.', 'Es ist dunkel, weil es dunkel sein soll. Die eine Lampe da hinten ist kaputt.'],
  nordlicht: ['Den ganzen Tag dieselbe Legende. Beim Ende habe ich trotzdem Gänsehaut.', 'Das Nordlicht ist echt gemacht. Also gemacht. Aber echt gut.'],
  leuchtturm: ['Oben ist Wind. Unten ist Schlange. Dazwischen bin ich.', 'Die Gondel dreht sich beim Aufstieg. Vierzig Plätze, und jeder will am Fenster stehen.'],
  rundfahrt: ['Unter Brücken und Wäscheleinen durch. Ein Hemd hängt seit der Eröffnung. Es gehört jetzt dazu.', 'Die Boote kennen den Weg. Wir winken nur.'],
  schweber: ['Wer oben schwebt, sieht den ganzen Dschungel. Wer unten steht, sieht Schuhe.', 'Der Schweber ist leise. Die Leute darin nicht.'],
  minifabrik: ['Drei Rutschen, ein Karussell aus Loren und Eltern, die auch wollen.', 'Das große Zahnrad dreht jedes Kind einmal zu weit.'],
  eiswand: ['Hoch geht jeder. Herunter fragen sie nach mir.', 'Klettern ohne Eis an den Fingern. Die Hängebrücke wackelt trotzdem.'],
  tempelpfad: ['Wer den Weg verliert, war auf dem richtigen.', 'Bambusbrücke, Bach, versteckte Szenen. Drei Viertel der Leute laufen daran vorbei. Ich zeige nicht hin.'],
  forschungslager: ['Hier wird geforscht, bis die Eltern den Kaffee ausgetrunken haben.', 'Das Funkgerät geht wirklich. Gestern hat sich einer gemeldet, den wir nicht kennen.'],
  'springer-fahrt': ['Ich bin Springer. Morgens weiß ich nie, wo ich mittags stehe.', 'Wenn das Funkgerät knackt, renne ich. Bis dahin sitze ich hier. Dazwischen gibt es nichts.'],
  kesselhaus: ['Zweihundert Plätze. Um zwölf sind es gefühlt vierhundert.', 'Heiß, laut, voll. Wer hier eine Woche schafft, bleibt zehn Jahre.'],
  dampfkessel: ['Das Schnellste im Reich der Maschinen. Schneller ist nur der Hunger.', 'Hinten dampft es wirklich. Vorn ist es Kulisse. Verwechseln Sie das nicht.'],
  schornstein: ['Waffeln mit Aussicht. Bis neun nur Hotel und wir.', 'Von hier sieht man, wer unten in der Schlange steht. Man winkt nicht.'],
  kohlenlore: ['Die Lore ist echt, die Kohle ist Lakritz.', 'Im Stehen essen sie. Im Gehen kleckern sie. Dann kommt die Reinigung und schaut mich an.'],
  hafenkneipe: ['Der dritte Hocker wackelt. Er gehört Stammgästen.', 'Wer einmal ein Seemannslied anfängt, zahlt die nächste Runde. Steht nirgends, gilt aber.'],
  kajuete: ['Hummer, Austern, weiße Tischdecken. Wir laufen leise und fluchen hinten.', 'Fünf Gänge. Beim vierten lockern sie den Gürtel, beim fünften die Zunge.'],
  markthalle: ['Kleine Stände, großer Hunger. Die Leute stehen in der Mitte und können sich nicht entscheiden.', 'Um zwölf ist das hier kein Markt mehr, sondern ein Naturereignis.'],
  eiskiosk: ['Eis im Februar. Die Schlange gibt uns recht.', 'Die Kühlung liegt im Kanalwasser, das sieht man durchs Glas. Kinder fragen, ob da Fische ins Eis kommen.'],
  tempelsaal: ['Fackellicht, Steintische, und dann fragt einer nach Pommes.', 'Die Teller sind schwer, damit es alt wirkt. Mein Rücken wirkt auch alt.'],
  dschungelcamp: ['Hier sitzt man auf Kisten. Die Leute zahlen dafür und loben die Kisten.', 'Der Papagei in der Ecke ist aus Holz. Zwei Gäste reden trotzdem mit ihm.'],
  tempelbar: ['Unter der Pyramide gibt es keinen Empfang. Darum bleiben sie so lange.', 'Der Drink raucht. Der Gast darf nicht.'],
  expeditionscafe: ['Forscherfrühstück geht den ganzen Tag. Forscher schlafen lange.', 'Die Karte an der Wand stimmt nicht. Fragen Sie nicht, wer schon losgelaufen ist.'],
  forschungsstation: ['Lachs, Elch, Bison. Und jeden Abend einer, der fragt, ob es auch Nudeln gibt.', 'Unten friert es, oben wird getafelt. Ich laufe dazwischen.'],
  eisbar: ['Die Gläser sind aus Eis. Wer langsam trinkt, trinkt aus der Hand.', 'Umhänge geben wir aus. Zurück bekommen wir fast alle.'],
  polarimbiss: ['Suppe. Alle wollen Suppe. Ich verstehe es.', 'Der Forscherlunch hat noch nie einen Forscher gesehen.'],
  arktiscafe: ['Kakao mit Sahne, sechshundertmal am Tag. Ich träume in Braun.', 'Hier tauen sie auf. Erst die Finger, dann die Laune.'],
  hotelbar: ['Nach elf wird hier entweder geschwiegen oder alles erzählt.', 'Der Eckplatz gehört einem Herrn, den keiner kennt. Er zahlt pünktlich.'],
  mechanikerladen: ['Zahnradwand, Riemen unter der Decke, und an der Kasse will einer wissen, ob die echt sind.', 'Die Mützen gehen weg, als gäbe es morgen keine Köpfe mehr.'],
  schiffskammer: ['Modellschiffe. Alle fragen, wie es in die Flasche kommt. Keiner fragt, wie es herauskommt.', 'Ein Kompass zeigt hier nach Süden. Den kaufen sie am liebsten.'],
  tempelwaechter: ['Der goldene Schädel ist hohl. Der Preis nicht.', 'Hier wird viel angefasst und wenig zurückgestellt.'],
  arktisstation: ['Plüschrobben. Wir haben klein, groß und unvernünftig.', 'Im Februar Handschuhe verkaufen kann jeder. Ich verkaufe Eiswürfelformen.'],
  'springer-shop': ['Shops brauchen mich, wenn es regnet. Bei Regen kauft der Mensch.', 'Vier Kassen, vier verschiedene Schubladen. Ich kann sie alle blind.'],
  zentrale: ['Fünf Stühle, eine Wand voller Bilder. Es reicht, wenn man nicht blinzelt.', 'Wenn es hier langweilig ist, ist der Tag gut.'],
  'tech-bahnen': ['Jede Schraube hat eine Akte. Meine liebste ist sehr kurz: sitzt.', 'Ein Rad hält zweitausend Fahrten. Wir wechseln es nach fünfzehnhundert.'],
  'tech-wasser': ['Dem Kanal ist es egal, welche Welt gerade offen hat. Er läuft durch alle.', 'Wasser findet jedes Loch. Ich auch, aber erst danach.'],
  'tech-gebaeude': ['Wir halten zwei Hotels warm. Und dann ruft einer an, weil die Lampe am Klo flackert.', 'Bei uns heißt es nie: geht nicht. Es heißt: morgen.'],
  'tech-it': ['Aus und wieder an. Fragen Sie nicht, bei wie vielen Sachen das hilft.', 'Das Netz läuft. Wenn das einer merkt, läuft es nicht mehr.'],
  kantine: ['Hier essen die, die anderen den ganzen Tag Essen bringen. Da gibt man sich Mühe.', 'Freitags wird es voll. Freitags gibt es das, wovon keiner reden soll.'],
  lager: ['Zwei Tage kühl, vierzehn Tage trocken. Fällt der Lastwagen aus, haben wir noch lange Nudeln.', 'Hier unten ist immer Dezember. Das liegt an der Kühlung.'],
  waescherei: ['Siebenhundert Kostüme. Ich erkenne am Fleck, aus welcher Welt es kommt.', 'Ein Streifenhemd schrumpft genau einmal.'],
  rampe: ['Um fünf stehen die Lastwagen da. Wer um fünf lächelt, kommt mir verdächtig vor.', 'Palette runter, Zettel drauf, Tor zu. Reden tun wir ab sechs.'],
  einlass: ['Sieben Zahnräder, sechs Sekunden, viel Dampf. Ich sage nur „Guten Morgen“, und es geht auf.', 'Kaum ist das Tor auf, kommen sie alle auf einmal. Fünf Minuten später fragt der Erste, wo der Ausgang ist.'],
};
const BEREICH = {
  'Mobile Stände': ['Ich stehe, wo viele laufen. Laufen weniger, werde ich geschoben.', 'Um zwölf machen wir auf. Um fünf nach kennt mich hier jeder.'],
  Standardsicherheit: ['Ich gehe meine Runde. Wenn alles gut geht, hat mich abends keiner gesehen.', 'Meistens suche ich Mützen. Und die Kinder dazu.', 'Bitte nicht rennen. Außer Sie sind auf dem Weg zum Klo.'],
  'Präventionsteam in Zivil': ['Ich? Ich bin Gast. Ich gucke nur.', 'Schöner Park, oder? Ich stehe hier ganz zufällig.', 'Ich stehe hier an. Seit neun. Vorgelassen habe ich schon vierhundert.'],
  Bereitschaftsteam: ['Unter sechzig Sekunden zu jeder Stelle im Park. Wir üben es, damit es keiner braucht.', 'Die Stiefel stehen offen. Man steigt nur hinein.'],
  Reinigung: ['Popcorn ist leicht. Kaugummi ist persönlich.', 'Keiner bemerkt, dass es sauber ist. Alle bemerken, wenn nicht.', 'Achtzehn Toiletten, alle zwanzig Minuten. Fertig ist man nie. Nur kurz vorn.'],
  'Notfall- und Evakuierungsteam': ['Wir holen Leute herunter, wo andere Leute hinaufwollen.', 'Der Gurt ist geprüft, das Seil ist geprüft, der Kaffee ist kalt. So muss das.'],
  Sanitäter: ['Kreislauf, Knie, Kreislauf, Splitter, Kreislauf. Ein ruhiger Tag.', 'Wir haben eine Liege. Meistens liegt darauf eine Jacke. So soll es sein.'],
  'Eingang und Information': ['Am häufigsten fragen sie nach der Toilette. Danach, ob es hier M&Ms gibt.', 'Ich sage hundertmal am Tag „links“. Abends gehe ich rechts nach Hause.'],
  Hotels: ['Um drei wollen alle ins Zimmer. Um elf will keiner heraus.', 'Jeder Koffer rollt. Nur der eine, den ich trage, nicht.'],
  'Leitung und Verwaltung': ['Siebenhundert Leute, siebenhundert Urlaubswünsche, ein Kalender.', 'Hier oben ist Papier. Draußen ist Park. Man vergisst es, dann hört man einen schreien und weiß wieder, wofür.'],
};
// Über sich, je Mensch immer derselbe Satz
const UEBER = ['Ich bin seit der Eröffnung dabei. Mein Spind ist die Nummer acht, darauf bin ich stolz.', 'Eigentlich bin ich Tischlerin. Hier wackelt auch genug.', 'Mein Sohn erzählt in der Schule, ich arbeite in einer Rakete. Ich lasse ihn.', 'Ich komme jeden Tag mit dem Rad. Vierzehn Kilometer, davon zwölf Gegenwind.',
  'Ich habe hier meinen Mann kennengelernt. Er stand in der Schlange und hat gemeckert.', 'Vorher war ich zwanzig Jahre im Büro. Da hat nie jemand vor Freude geschrien.', 'Ich fahre selbst keine Bahn. Höhe. Sagen Sie es keinem aus der Schicht.', 'Ich studiere abends. Das Skript liegt unter der Kasse.', 'Meine Mutter ruft jeden Mittag an, ob ich gegessen habe. Habe ich nie.',
  'Ich singe im Chor. Hier unten in den Gängen hallt es am besten.', 'Zu Hause habe ich drei Katzen und kein Karussell. Hier ist es umgekehrt.', 'Ich zähle Schritte. Gestern waren es sechsundzwanzigtausend. Keiner davon vom Fleck.', 'Ich spare auf einen Wohnwagen. Zwei Räder habe ich schon.', 'Ich war früher auf See. Hier schaukelt es weniger, aber es wird mehr geschrien.',
  'Meine Nachbarin war gestern hier. Sie hat mich in der Uniform nicht erkannt. Ich habe nichts gesagt.', 'Ich bin die Zweite aus meiner Familie hier. Meine Schwester ist bei den Booten. Wir teilen uns ein Auto und nie eine Meinung.', 'Ich kann alle Hallenansagen auswendig. Auf Feiern will das keiner hören.', 'Ich lerne gerade jonglieren. In der Pause, mit Brötchen.', 'Noch acht Jahre bis zur Rente. Ich zähle nicht. Doch, ich zähle.', 'Ich habe mal den Hauptgewinn im Tippspiel verpasst. Eine Zahl. Seitdem tippe ich nichts mehr, auch keine Mails.'];
const WOZU = { maschinen: 'im Reich der Maschinen', hafen: 'in der Hafenstadt', dschungel: 'im Dschungel', polar: 'in der Polarwelt', eingang: 'am Eingang', betrieb: 'hier hinten' };
const SCHICHT = { frueh: 'Frühschicht, bis drei', haupt: 'Hauptschicht, neun bis sechs', spaet: 'Spätschicht, bis zehn', nacht: 'Nachtschicht, bis sieben' };

const mal = (p, k, n) => rnd(k.l.tag, hashStr(p.id), n), eines = (l, p, k, n = 0) => l[Math.floor(mal(p, k, n + Math.floor(k.l.min / 60)) * l.length)];
export const kennt = (p, k) => mein(k).kennt[p.id] != null;
const zivil = p => p.station.startsWith('praev-');
export const platzsatz = (p, k) => eines(PLATZ[p.station] || BEREICH[S[p.station].bereich] || UEBER, p, k, 3);

/** Eine Auskunft aus der laufenden Simulation: was an dieser Station gerade los ist */
export function lage(k, id) {
  const B = betrieb(k), s = S[id]; if (!B || !s) return 'Läuft.';
  const st = B.stationen[id], f = fahrt(k, id), x = B.betriebe[id], n = fehlt(k, id), leer = n ? ` Es ${n === 1 ? 'fehlt einer' : `fehlen ${n}`}. Das merkt man.` : '';
  if (f) {
    if (f.status === 'pruefung') return bahn(k, id) === 'leer' ? 'Der Zug fährt gerade leer. Kommt er heil zurück, dürfen Leute hinein.' : 'Zwei von uns prüfen das Gleis. Danach fährt der Zug einmal leer.';
    if (f.status === 'offen') return `${f.gaesteHeute ? `${eins(f.gaesteHeute, 'Gast', 'Gäste')} heute.` : 'Heute ist noch keiner gefahren.'} ${f.schlange > 5 ? `Draußen stehen ${zahl(f.schlange)}, das sind ${eins(f.wartezeit ?? 0, 'Minute', 'Minuten')}.` : 'Schlange gibt es gerade keine.'}${leer}`;
    return `${f.grund ? `Steht. ${f.grund}.` : 'Steht gerade.'}${leer}`.replace('..', '.');
  }
  if (x) return `${x.offen ? `${eins(x.verkauft, 'Essen', 'Essen')} heute.` : 'Wir haben gerade zu.'}${x.ausverkauft?.length ? ` Aus ist: ${x.ausverkauft.slice(0, 2).join(' und ')}.` : x.knapp ? ' Das Lager wird knapp.' : ''}${leer}`;
  if (s.bereich === 'Reinigung') { const w = B.sauberkeit[s.welt], a = B.abfall.welt[s.welt]; return `Die Welt ist zu ${Math.round(w ?? 100)} von hundert sauber.${a?.voll ? ' Der Presscontainer ist voll.' : ''} Geputzte Toiletten heute: ${zahl(B.toiletten.reinigungen)}.${leer}`; }
  if (id === 'lager' || id === 'rampe') { const z = B.lager.zentral.kuehl; return `Kühlware für ${String(z.tage).replace('.', ',')} Tage, ${eins(z.unterMelde, 'Artikel', 'Artikel')} unter dem Meldebestand.${B.warenweg.schritt ? ` Lieferung: ${B.warenweg.schritt}.` : ''}`; }
  if (id === 'waescherei') return `In der Wäsche sind ${zahl(B.waesche.inDerWaesche)} Teile, fertig ${zahl(B.waesche.fertig)}.${B.waesche.ohneKostuem ? ` Ohne Kostüm: ${zahl(B.waesche.ohneKostuem)}.` : ''}`;
  if (id === 'kantine') return `${eins(B.kantine.essen, 'Essen', 'Essen')} heute.${B.kantine.ohneEssen ? ` ${zahl(B.kantine.ohneEssen)} gingen hungrig. Das vergesse ich nicht.` : ''}`;
  if (s.bereich === 'Hotels') { const h = park(k).lies('leitung').hotels[id === 'hotel-hafen' ? 'hafenhotel' : 'polarhotel']; return `${zahl(h.belegt)} von ${zahl(h.zimmer)} Zimmern belegt.${leer}`; }
  if (s.springer) return `${eins(springer(k, id === 'springer-shop' ? 'mechanikerladen' : 'dive'), 'Springer ist', 'Springer sind')} im Dienst. Unterbesetzt ${B.personal.unterbesetzt.length === 1 ? 'ist eine Station' : `sind ${zahl(B.personal.unterbesetzt.length)} Stationen`}.`;
  const g = park(k).lies('gaeste')?.imPark ?? 0;
  return `${st ? `Wir sind zu ${zahl(st.ist)}.` : ''} Im Park: ${eins(g, 'Gast', 'Gäste')}.${st?.krank ? ` Krank gemeldet: ${zahl(st.krank)}.` : ''}${leer}`.trim();
}

const STATUS = {
  umkleide: ['Nicht gucken. Ich bin noch ich.', 'Gleich bin ich jemand anderes. Mit Mütze.', 'Spind klemmt. Spind klemmt immer.'], ausgabe: ['Größe M. Bekommen werde ich L.', 'Kostüm holen, dann geht es los.'], rueckgabe: ['Feierabend. Die Mütze bleibt hier, der Dampf im Haar kommt mit.', 'Durchgeschwitzt, abgegeben, fertig.'],
  pause: ['Pause. Dreißig Minuten. Davon zehn Weg.', 'Ich sitze. Zum ersten Mal seit heute früh.', 'Kantine ist umsonst. Darum schmeckt sie auch dem Letzten.'], zugang: ['Der Aufzug kommt. Irgendwann.', 'Hoch, raus, lächeln. In der Reihenfolge.'], unterwegs: ['Ich muss weiter.'],
};
function anfang(p, k) {
  const n = fehlt(k, p.station), wetter = k.l.wetter, chefin = chef(k), da = kennt(p, k);
  const gruss = zivil(p) ? '' : da ? eines(['Sie schon wieder. Schön.', 'Ah, Sie. Ich habe von Ihnen erzählt.', 'Na? Immer noch da?'], p, k, 11) : chefin ? eines(['Chef.', 'Guten Tag, Chef.', 'Oh. Die neuen Eigentümer.'], p, k, 12) : eines(['Hallo.', 'Moin.', 'Guten Tag.'], p, k, 13);
  if (p.status !== 'dienst') return `${gruss} ${eines(STATUS[p.status] || STATUS.unterwegs, p, k, 14)}`.trim();
  if (p.zusatz === 'rot') return 'Alarmstufe Rot. Bitte ganz ruhig nach draußen. Wir sind viele, und wir kennen den Weg.';
  if (p.zusatz) return `${gruss} ${eines(['Alarmstufe Gelb. Da gehen wir zu zweit. Sie müssen gar nichts tun, außer weiter Eis essen.', 'Doppelte Besetzung. Ich war eben noch in der Bereitschaft, mit einem halben Brötchen.', 'Die Zentrale hat hochgestuft. Von uns gibt es heute das Doppelte, vom Rest bleibt alles gleich.'], p, k, 15)}`.trim();
  if (p.tut === 'prüft die Bahn') return `${gruss} Vorsicht am Gleis. Wir prüfen zu zweit. Er sagt „fest“, ich sage „zeig“.`.trim();
  if (p.tut === 'wartet auf den leeren Zug') return `${gruss} Psst. Der Zug fährt leer. Beim ersten Mal des Tages hören wir zu, wie er klingt.`.trim();
  if (n) return `${gruss} ${eines([`Uns fehlt hier ${n === 1 ? 'einer' : 'jemand'}. Ich mache gerade zwei Sachen und beide halb.`, allein(k, p.station) ? 'Hier stehe ich. Mehr gibt es heute nicht.' : `Wir sind ${zahl(betrieb(k).stationen[p.station].ist)}. Im Plan stehen ${zahl(betrieb(k).stationen[p.station].soll)}. Rechnen Sie selbst.`, 'Entschuldigung, es dauert heute. Wir sind zu wenige.'], p, k, 15)}`;
  if (!zivil(p) && p.ort.karte === 'park' && mal(p, k, 21 + Math.floor(k.l.min / 30)) < 0.3 && (wetter.schnee || wetter.regen || wetter.gewitter)) return `${gruss} ${wetter.gewitter ? 'Bei Gewitter stehen alle Bahnen. Nur wir stehen draußen.' : wetter.schnee ? 'Schnee. Schön, solange man nicht streuen muss.' : 'Regen. Es gibt kein schlechtes Wetter, es gibt nur meine Schuhe.'}`;
  return `${gruss} ${platzsatz(p, k)}`.trim();
}
const lob = (k, id) => mein(k).lob[id] !== k.l.tag;
const WAHL = WER => { const P = k => WER.get(k.f?.id); return [
  { text: 'Wie läuft es hier?', wenn: k => !!P(k) && !zivil(P(k)), sagt: k => lage(k, P(k).station), weiter: 'mehr' },
  { text: k => `Einen Springer schicken (${eins(springer(k, P(k)?.station), 'ist', 'sind')} frei)`, wenn: k => !!P(k) && chef(k) && fehlt(k, P(k).station) > 0 && springer(k, P(k).station) > 0,
    sagt: k => (mein(k).geschickt === false ? 'Es kommt keiner mehr. Alle Springer sind schon unterwegs.' : 'Danke. In ein paar Minuten steht hier jemand. Das merkt sich die ganze Schicht.'),
    wirkung: k => { const ok = schicke(k, P(k).station); mein(k).geschickt = ok; if (ok) k.s.ruf.personal = Math.min(100, (k.s.ruf.personal || 0) + 1); }, weiter: 'mehr' },
  { text: 'Gute Arbeit.', wenn: k => !!P(k) && P(k).status === 'dienst' && !zivil(P(k)) && lob(k, P(k).station), sagt: k => (chef(k) ? 'Das hat hier noch nie ein Chef gesagt. Ich gebe es weiter.' : 'Danke. Das sagt sonst keiner. Die meisten sagen: „Wie lange noch?“'),
    wirkung: k => { mein(k).lob[P(k).station] = k.l.tag; k.s.ruf.personal = Math.min(100, (k.s.ruf.personal || 0) + 1); }, weiter: 'mehr' },
  { text: 'Und wer bist du?', wenn: k => !!P(k) && !zivil(P(k)) && !kennt(P(k), k), sagt: k => { const p = P(k), s = S[p.station]; return `${p.ganz}. ${SCHICHT[p.schicht]}, ${s.springer ? 'Springer' : `${s.name}`} ${WOZU[s.welt]}. ${UEBER[hashStr(p.id) % UEBER.length]}`; }, wirkung: k => { mein(k).kennt[P(k).id] = k.l.tag; }, weiter: 'mehr' },
  { text: k => `Was macht das andere Leben, ${P(k)?.ganz.split(' ')[0] || ''}?`, wenn: k => !!P(k) && kennt(P(k), k) && mein(k).kennt[P(k).id] !== k.l.tag, sagt: k => UEBER[(hashStr(P(k).id) + mein(k).kennt[P(k).id] + 1) % UEBER.length], wirkung: k => { mein(k).kennt[P(k).id] = k.l.tag; }, weiter: 'mehr' },
  { text: 'Sind Sie wirklich Gast?', wenn: k => !!P(k) && zivil(P(k)), sagt: k => (chef(k) ? 'Prävention, Chef. Drei Taschendiebe in fünf Wochen, und keiner hat gemerkt, dass wir es waren. Jetzt gehen Sie bitte weiter, Sie fallen auf.' : 'Aber ja. Ich stehe nur gern herum und merke mir Gesichter.') },
  { text: 'Weitermachen.' },
]; };
export const rede = WER => [{ sagt: k => { const p = WER.get(k.f?.id); return p ? anfang(p, k) : 'Moment, ich muss los.'; }, wahl: WAHL(WER) }, { id: 'mehr', nur: true, sagt: '', wahl: WAHL(WER) }];

// Im Vorbeigehen: höchstens jeder Dritte grüßt, je Stunde neu gewürfelt; wer einen kennt, immer
let grussAb = 0; // in vollen Räumen redet einer nach dem anderen, nicht zwölf zugleich
export const nah = WER => [{ r: 2.6, einmal: 'tag', wirkung: k => { grussAb = k.l.ms + 5000; }, wenn: k => { const p = WER.get(k.f?.id); return !!p && !zivil(p) && (k.l.ms > grussAb || grussAb > k.l.ms + 5000) && (kennt(p, k) || mal(p, k, 31 + Math.floor(k.l.min / 60)) < (fehlt(k, p.station) ? 0.6 : 0.3)); },
  sagt: k => { const p = WER.get(k.f.id), n = p.status === 'dienst' && fehlt(k, p.station);
    if (n) return eines([allein(k, p.station) ? 'Moment! Ich bin allein hier!' : 'Moment! Hier fehlt einer!', 'Komme gleich! Gleich!', 'Wir sind heute zu wenige.'], p, k, 32);
    if (kennt(p, k)) return eines(['Ach, Sie! Hallo!', 'Da sind Sie ja wieder.'], p, k, 33);
    if (p.status !== 'dienst') return eines({ umkleide: ['Besetzt!', 'Hat wer meinen zweiten Schuh?'], pause: ['Pause.', 'Mahlzeit.'], rueckgabe: ['Schönen Feierabend.'] }[p.status] || ['Vorsicht, bitte.', 'Ich muss hoch.'], p, k, 34);
    return chef(k) ? eines(['Chef.', 'Tag, Chef.', 'Läuft, Chef.'], p, k, 35) : eines([`Willkommen im Park ${parkname(k)}.`, 'Moin.', 'Hallo zusammen.'], p, k, 36); } }];

// Unter sich. Jede Figur trägt ein paar dieser Gespräche; der Nachbar antwortet
const PLAUSCH = [['Hast du die Kerstin gesehen?', 'Welche?', 'Eben.'], ['Wie viele heute?', 'Alle.'], ['Meine Schuhe quietschen.', 'Das ist nicht der Schuh, das ist der Boden.'], ['Tauschst du Sonntag?', 'Gegen was?', 'Gegen Dank.'], ['Riechst du das?', 'Popcorn.', 'Gut. Dann brennt nichts.'],
  ['Mein Spind klemmt.', 'Tritt ihn.', 'Er hat zurückgetreten.'], ['Kantine?', 'Was gibt es?', 'Schlange.'], ['Der eine Gast war schon wieder da.', 'Der mit dem Hut?', 'Der ohne.'], ['Funk eins, hörst du?', 'Ich stehe neben dir.'], ['Noch wie lange?', 'Frag nicht.', 'Also lange.'], ['Einer wollte sein Geld zurück.', 'Warum?', 'Es war zu schnell vorbei.'], ['Die Neuen sollen nett sein.', 'Welche Neuen?', 'Die mit dem Park.']];
export const plausch = i => [0, 1, 2].map(n => PLAUSCH[(i * 5 + n * 4) % PLAUSCH.length]);
