// Ibiza-Welt: Was ist mit uns los? Zu jedem Zustand ein bis zwei Sätze: was los ist, wodurch, was hilft (Antippen der Zustände oben links), dazu
// die Reihenfolge (das Wichtigste zuerst) und das Zeichen, das beim Wechsel über der Gruppe aufsteigt. Ohne DOM.
import { REG, aktivVon, beende } from './kern.js';

const T = {
  // Grundpaket
  hungrig: 'Der Magen ist leer, das drückt die Laune. Essen hilft: Buffet, Snackregal, zur Not ein Brötchen.',
  pappsatt: 'Bis zum Rand voll. Ihr lauft langsamer, dafür wirkt Alkohol schwächer. Gibt sich von selbst.',
  angeheitert: 'Ein, zwei Drinks im Blut: gute Laune, kräftige Farben. Noch ein paar mehr, und die Karte schwankt.',
  betrunken: 'Zu viele Drinks: Das Bild schwankt, ihr tippt daneben, Türsteher werden streng. Nur Zeit hilft, und ein voller Magen vor dem nächsten Glas. Morgen droht der Kater.',
  voll: 'Deutlich zu viele Drinks. Fast jede Tür bleibt zu. Da hilft nur Zeit oder Schlaf.',
  sonnenbrand: 'Zu lange in der Sonne, das zwiebelt. Schatten, drinnen sein und After-Sun aus dem Laden helfen, sonst schlaft ihr schlecht, und übermorgen pellt es sich. Nächstes Mal: Creme oder Hut.',
  erholt: 'Gut ausgeruht. Ihr werdet schneller bedient und findet mehr. Hält, solange ihr es ruhig angeht.',
  urlaubsreif: 'Völlig erledigt vom Urlaub. Liege, Spa oder Bett helfen.',
  gutdrauf: 'Beste Laune. Die Farben leuchten, ihr findet mehr.',
  mies: 'Die Laune ist im Keller, man lässt euch länger warten. Essen, Musik, ein Drink oder ein Programmpunkt helfen.',
  nass: 'Tropfnass, so kommt ihr in kein Restaurant und keinen Laden. Sonne trocknet schnell, drinnen dauert es.',
  verkatert: 'Gestern war lang. Alles ist grell und dumpf. Kaffee, Obst und die Katerkur im Spa helfen, sonst der Vormittag.',
  // familie
  'familie-trocken': 'Viktor hat euch seinen trockenen Weg gezeigt. Regen und Spritzer machen kaum nass.',
  'familie-zerredet': 'Viktor hat diskutiert, bis ihr aufgegeben habt. Der Kopf brummt. Ruhe hilft.',
  'familie-flau': 'Etwas Altes gegessen, vermutlich M&Ms. Der Magen will gerade nichts. Vergeht.',
  'familie-breit': 'Frisch vom Training bei Stefan. Ihr lauft schneller und werdet schneller hungrig.',
  'familie-muskelkater': 'Ein Satz zu viel bei Stefan, jeder Schritt zieht. Massage oder Zeit helfen.',
  'familie-wach': 'Kaffee mit Butter. Ihr seht alles, auch das Kleingedruckte. Lässt in ein, zwei Stunden nach.',
  // gaeste
  'gaeste-beschwingt': 'Mitgemacht und gut gewesen. Ihr lauft leichter, die Laune steigt.',
  'gaeste-zerrung': 'Beim Sport gezerrt, ihr hinkt. Eine Massage hilft, sonst Zeit.',
  'gaeste-blamiert': 'Vor Publikum danebengelangt. Ihr geht schneller, um nicht erkannt zu werden. Vergeht.',
  // gastro
  'gastro-zuckerschock': 'Zu viel Süßes auf einmal. Schnell, bunt, zappelig. Danach kommt das Tief. Etwas Herzhaftes hilft.',
  'gastro-koffeinrausch': 'Vier Kaffee. Schnelle Beine, scharfer Blick, zittrige Finger. Der Kater geht davon weg.',
  'gastro-mutig': 'Mut getrunken. Freches klappt jetzt eher.',
  'gastro-feuer': 'Zu scharf gegessen. Milch, Eis oder Brot löschen. Wasser verteilt es nur.',
  'gastro-sodbrennen': 'Zu viel Scharfes, Saures oder Kaffee. Milde Kost und Milch beruhigen.',
  'gastro-redselig': 'Der Drink hat die Zunge gelöst. Gespräche laufen besser.',
  'gastro-tanzlaune': 'Die Beine wollen Musik. Ihr lauft schneller, auf Tanzflächen klappt mehr.',
  'gastro-schluckauf': 'Zu hastig getrunken. Bei jedem Hick geht der Tipp daneben. Vergeht.',
  'gastro-hirnfrost': 'Zu kaltes Eis, zu schnell. Kurz stehen bleiben, gleich vorbei.',
  'gastro-blaustich': 'Ein sehr blauer Drink. Harmlos. Nur nicht fotografieren lassen.',
  'gastro-rosabrille': 'Alles sieht netter aus, als es ist. Vergeht leider.',
  'gastro-goldblick': 'Goldene Zeiten: Ihr seht, was glänzt, und findet mehr.',
  'gastro-gruenefee': 'Der grüne Drink war stärker als ihr. Bild und Finger schwanken. Zeit hilft.',
  'gastro-knoblauch': 'Aioli. Der Sommelier lässt euch so nicht an den Wein. Vergeht nach ein paar Stunden.',
  'gastro-weinselig': 'Guter Wein. Ihr geht langsamer und wartet geduldiger.',
  'gastro-grundlage': 'Ordentlich gegessen. Alkohol wirkt schwächer.',
  'gastro-fresskoma': 'Der letzte Teller war einer zu viel. Ihr schleicht. Hinlegen hilft und erholt.',
  'gastro-vitamin': 'Obst und Saft. Der Kater geht schneller, die Haut hält mehr aus.',
  'gastro-bierdusche': 'Beim Jubeln Bier abbekommen. Man riecht euch. Duschen hilft.',
  'gastro-gemerkt': 'Der Kellner hat sich euer Gesicht gemerkt, ihr wartet länger. Trinkgeld oder Zeit helfen.',
  'gastro-menue': 'Drei Gänge gegessen, wie es sich gehört. Zufrieden und etwas langsamer.',
  'gastro-frisch': 'Alles am Buffet ist noch warm und macht satter.',
  'gastro-zen': 'Yoga oder Kräutertee. Nichts eilt, auch die Kellner merken das.',
  'gastro-kuehl': 'Etwas Eiskaltes getrunken. Die Sonne macht euch gerade wenig aus.',
  'gastro-durst': 'Salzig gegessen. Alkohol wirkt jetzt stärker. Vergeht.',
  'gastro-aufgepumpt': 'Eiweißshake. Ihr lauft schneller, sagt der Shake.',
  'gastro-grossspurig': 'Ihr benehmt euch wie ein Vice President. Man bedient euch schneller, aus Vorsicht.',
  'gastro-plus70': 'Christians Drink. Gute Laune zählt gerade 70 Prozent mehr.',
  'gastro-abstand': 'Ihr riecht streng. Man bedient euch schnell, damit ihr geht. Duschen hilft.',
  'gastro-schwarzweiss': 'Der Drink hat die Farben mitgenommen. Sie kommen wieder.',
  'gastro-seegang': 'Rum mit Wellengang. Das Bild schaukelt. Vergeht.',
  'gastro-huepfer': 'Energiegetränk. Schnelle Beine, ungenaue Finger. Vergeht.',
  'gastro-zeitlupe': 'Sehr entspannter Drink. Ihr geht langsam und findet das gut.',
  'gastro-nostalgie': 'Schmeckt wie früher. Alles hat einen Braunstich. Vergeht.',
  'gastro-empfang': 'Fünf Balken. Ihr findet deutlich mehr. Micha wäre neidisch.',
  'gastro-koffeinkick': 'Einmal neu gestartet. Kurz sehr schnell, danach müde.',
  'gastro-gluecksstraehne': 'Heute läuft es. Ihr findet mehr. Gut für Automat und Bingo.',
  'gastro-heiser': 'Beim Spiel zu laut gewesen. Bestellen dauert länger. Vergeht, wenn ihr mal nichts ruft.',
  'gastro-rechenschmerz': 'Einen Euro-Preis in Sats umgerechnet. Vergeht. Der Preis nicht.',
  'gastro-spendabel': 'Eine Runde geschmissen. Der ganze Tresen bedient euch bevorzugt.',
  'gastro-hochnaesig': 'Feinen Wein getrunken. Das Personal hält euch für wichtig und ist schneller.',
  'gastro-meeresbrise': 'Seeluft geschnuppert. Kühlt die Haut und erholt.',
  'gastro-lieferant': 'Ihr tragt eine Weinkiste. Damit lässt man euch sogar ins First. Abliefern beendet es.',
  'gastro-eimertraeger': 'Ihr haltet einen Sangria-Eimer und nippt ständig. In der Tasche unter „Hand“ weglegen.',
  'gastro-kokos': 'Kokosnuss in der Hand, Urlaub im Gesicht. In der Tasche weglegen, wenn sie stört.',
  'gastro-stammgast': 'Euer Platz im Xtra Time. Hier kommt das Bier fast von selbst.',
  'gastro-feinschmecker': 'Ihr habt überall gegessen. Die Küche bedient euch schneller, für immer.',
  // zimmer
  'zimmer-schick': 'Gut angezogen: lange Hose, feines Oberteil. Ihr werdet schneller bedient.',
  'zimmer-tourist': 'Die Kleidung schreit „Tourist“. Lustig, aber man nimmt euch später dran. Umziehen in der Tasche.',
  'zimmer-getoent': 'Sonnenbrille auf, alles etwas dunkler. Absetzen geht in der Tasche.',
  'zimmer-flausch': 'Bademantel an. Erholt im Gehen. Im Restaurant weniger beliebt.',
  'zimmer-oel': 'Eingeölt wie ein Brathähnchen. Ihr bräunt schneller und verbrennt auch schneller. Schatten hilft.',
  'zimmer-rabatt': 'Im Laden gut verhandelt. Der nächste Einkauf ist billiger.',
  'zimmer-geduscht': 'Sauber. So kommt ihr in Sauna und Dampfbad, sogar mit Viktor.',
  'zimmer-viktor-sauer': 'Viktor musste duschen und ist beleidigt. Das gibt sich, wenn er wieder riecht wie immer.',
  'zimmer-aufgeheizt': 'Direkt aus der Sauna. Jetzt ins Tauchbecken oder unter die Dusche, sonst macht der Kreislauf schlapp.',
  'zimmer-abgekuehlt': 'Nach der Sauna abgekühlt. Jetzt noch ruhen, dann seid ihr wie neu.',
  'zimmer-tiefenentspannt': 'Spa in der richtigen Reihenfolge. Alles geht leichter und schneller.',
  'zimmer-kreislauf': 'Nach der Sauna nicht abgekühlt. Wasser vom Spender oder Kräutertee aus der Teebar helfen.',
  'zimmer-verschwitzt': 'Sport oder Sauna, man riecht es. Duschen hilft.',
  'zimmer-fit': 'Gerade trainiert. Ihr lauft schneller, der Kater geht zurück.',
  'zimmer-pump': 'Frisch von der Hantelbank. Wirkt vor allem auf euch selbst.',
  'zimmer-muskelkater': 'Gestern zu viel trainiert, heute langsam. Massage, Sauna und Zeit helfen.',
  'zimmer-massiert': 'Durchgeknetet. Weiche Schultern, schnellere Beine.',
  'zimmer-chaos': 'Das Zimmer sieht aus wie nach einem Junggesellenabschied. Aufräumen, oder die Putzkolonne lassen: Schild an der Tür abnehmen.',
  'zimmer-daheim': 'Frisch gemacht, Handtuch-Tier auf dem Bett. Hier erholt ihr euch schneller.',
  'zimmer-fleck': 'Fleck auf der Kleidung. Frisch geht er im Waschbecken im Zimmer raus, ein Handtuch verdeckt ihn. Mehr unter Tasche, Kleidung.',
  'zimmer-klamm': 'Die Haut ist trocken, die Kleidung nicht. Umziehen oder auf die Leine damit, beides unter Tasche, Kleidung.',
  'zimmer-muffig': 'Das lag zu lange nass in der Tasche. Auf die Leine damit oder ab in die Wäscherei, beides unter Tasche, Kleidung.',
  'zimmer-gebuegelt': 'Hemd gebügelt. Man nimmt euch etwas schneller dran.',
  'zimmer-querulant': 'Zu oft beschwert, die Rezeption lässt euch warten. Trinkgeld oder ein paar ruhige Stunden helfen.',
  'zimmer-vip': 'Goldenes Bändchen bis Mitternacht: First und Wine sind offen.',
  // entdecken
  'entdecken-spuernase': 'Ihr habt genug gefunden, um einen Blick dafür zu haben. Bleibt.',
  'entdecken-abgeschirmt': 'Kopfhörer auf, Welt leise. Erholt.',
  'entdecken-geduldet': 'Im Personalbereich wegschauen lassen. Für eine Weile dürft ihr hier sein.',
  'entdecken-abgelenkt': 'Das Personal ist gerade woanders. Gute Zeit für Türen, die sonst zu sind.',
  'entdecken-hausverbot': 'Im Personalbereich erwischt, dort bleibt die Tür bis morgen zu. Im Kittel sähe man euch vielleicht nicht.',
  'entdecken-auf-der-buehne': 'Ihr steht auf der Bühne. Genießen, dann runter, bevor der Ordner kommt.',
  'entdecken-vermerkt': 'An der Rezeption steht etwas über euch, man bedient euch langsamer. Benehmen oder Trinkgeld helfen.',
  'entdecken-lobbykalt': 'Jemand hat die Klimaanlage auf Schneeflocke gestellt. Jemand wart ihr.',
  'entdecken-lobbyheiss': 'Die Lobby ist auf Sonne gestellt. Dort will gerade keiner lange sitzen.',
  'entdecken-getarnt': 'Im Kittel haltet ihr als Personal durch. Dafür bedient euch keiner. Ausziehen in der Tasche.',
  'entdecken-ortskenntnis': 'Ihr kennt die Anlage. Kürzere Wege, bessere Funde. Bleibt.',
  'entdecken-ohrwurm': 'Ein Lied, seit Stunden. Ein anderes Lied hilft, oder Ruhe.',
  'entdecken-duftend': 'Ihr riecht nach Vanille. Man kommt gern zu euch.',
  'entdecken-gepudert': 'Beim Sushi geübt. Reis an den Händen, Stolz im Gesicht.',
  'entdecken-gestreckt': 'Gut gedehnt. Ihr lauft leichter.',
  // strand
  'strand-rampenlicht': 'Alle Scheinwerfer auf euch. Gleich ist es vorbei.',
  'strand-ohrwurm': 'Die Minidisco ist im Kopf geblieben. Harmlos.',
  'strand-geschminkt': 'Im Kinderclub zum Tiger geschminkt. Schwimmen wäscht es ab.',
  'strand-kinderfrei': 'Die Kinder sind versorgt. Leichte Schritte, tiefe Ruhe.',
  'strand-hypnotisiert': 'Doktor Trance hatte euch. Tipps gehen daneben. Jetzt nichts unterschreiben. Vergeht.',
  'strand-zersaegt': 'In der Zaubershow zersägt worden. Ober- und Unterteil müssen sich erst einigen.',
  'strand-russ': 'Zu nah an der Feuershow. Wasser hilft: Pool, Meer, Dusche.',
  'strand-motiviert': 'Frisch aus Moshes Seminar. Schneller Schritt, fester Blick, kein Plan. Vergeht.',
  'strand-zoepfe': 'Zöpfe vom Strand. Steht euch. Die Kopfhaut bekommt mehr Sonne ab.',
  'strand-magen': 'Vom Strandverkäufer gegessen. Jörgs Reiseapotheke hilft, sonst Zeit.',
  'strand-abgefaerbt': 'Das Wickeltuch färbt nass ab. Trocknen, dann ausziehen.',
  'strand-geschmeidig': 'Massage am Strand. Ihr lauft wie frisch geölt. Seid ihr auch.',
  'strand-verspannt': 'Beim Ballspielen verknackst. Eine Massage hilft, sonst Zeit.',
  'strand-verbrannt': 'Eine Qualle erwischt. Marlon am Rettungsturm hat etwas dagegen, sonst Zeit.',
  'strand-paniert': 'Sand klebt überall. Schwimmen oder duschen.',
  'strand-eingespielt': 'Warm gespielt. Beim nächsten Ballwechsel klappt mehr.',
  'strand-clubgefuehl': 'Tagesbett, Musik, Meer. Man bedient euch schneller.',
  'strand-burg-fertig': 'Eure Sandburg steht. Bis zur Flut seid ihr Bauherren.',
  'strand-burg-schmuck': 'Die Burg ist geschmückt. Beim Wettbewerb zählt das.',
  // zimmer: Schlaf
  'zimmer-muede': 'Die Augen fallen zu. Kaffee verschiebt es, ein Nickerchen hilft, das Bett auch. Wer sich jetzt nur kurz hinlegt, schläft leicht ein.',
  'zimmer-schlafmangel': 'Zu wenig geschlafen. Kaffee hält kürzer, Alkohol wirkt stärker. Eine Stunde Schlaf hilft: im Bett oder mittags unter den Oliven.',
  'zimmer-eingenickt': 'Schläft. Rechts am Rand das Gesicht antippen und wecken. Oder liegen lassen, dann wandert die Sonne weiter.',
  'zimmer-vorallen': 'Nicht im Bett geschlafen, dafür vor allen anderen wach. Alles ist leer: Ihr findet mehr und wartet kürzer. Bis halb acht.',
  'zimmer-zahnpasta': 'Jemand hat im Schlaf nachgeholfen: ein Bart aus Zahnpasta. Duschen oder baden hilft.',
  'zimmer-zugedeckt': 'Jemand hat ein Handtuch über ihn gelegt. Die Sonne kommt kaum durch.',
  // weltlauf
  'weltlauf-anreise': 'Erster Tag. Der Kopf ist noch zu Hause, der Koffer noch zu. Morgen ist es besser.',
  'weltlauf-angekommen': 'Ihr seid im Urlaub angekommen. Man kennt euch, es geht schneller.',
  'weltlauf-letzter-tag': 'Letzter Tag der Woche. Alles leuchtet noch einmal, ihr findet mehr.',
  'weltlauf-urlaubsmodus': 'So viel Schönes erlebt, dass die Uhr egal ist. Schneller bedient, mehr gefunden.',
  'weltlauf-kopf-im-buero': 'Der Kopf ist noch im Alltag. Pool, Programm und schöne Momente holen ihn ab.',
  'weltlauf-hat-heimweh': 'Zu Hause wäre jetzt … egal. Morgenluft, Gesellschaft und die Familie helfen.',
  'weltlauf-reizueberflutet': 'Zu viele Leute, zu viel Lärm. Zimmer, Garten oder ein stiller Strand helfen.',
  'weltlauf-morgenfrische': 'Früh draußen, kühle Luft, leere Wege. Ihr lauft leichter. Bis acht.',
  'weltlauf-mittagshitze': 'Pralle Mittagssonne. Schatten, Hut, Creme oder ein Sprung ins Wasser helfen. Ab vier lässt sie nach.',
  'weltlauf-siesta': 'Im Schatten und im Zimmer erholt ihr euch jetzt am schnellsten. Bis fünf.',
  'weltlauf-goldene-stunde': 'Goldenes Licht vor dem Sonnenuntergang. Beste Zeit für Fotos und Strand.',
  'weltlauf-abendkuehle': 'Die Hitze ist weg. Haut und Kopf kühlen ab.',
  'weltlauf-nachtstille': 'Die Anlage schläft. Hier draußen kommt man zur Ruhe.',
  'weltlauf-ausgeruht': 'Ausgeruht. Ihr werdet schneller bedient, und alles geht ein bisschen leichter.',
  'weltlauf-passend': 'Zum Themenabend richtig angezogen. Man grüßt und bedient euch schneller.',
  'weltlauf-unpassend': 'Heute gilt am Theater ein Motto, und ihr seid nicht danach angezogen. Der Laden hilft, oder ein anderer Ort.',
  'weltlauf-fleck': 'Rotwein abbekommen. Einmal schwimmen, dann ist er weg.',
  'weltlauf-ruecken': 'Limbo war ein Fehler. Massage oder Hinlegen helfen.',
  'weltlauf-jga-dabei': 'Ihr gehört jetzt zum Junggesellenabschied. Überall Vortritt, nirgends Ruhe.',
  'weltlauf-hochzeitsgast': 'Ihr geltet als Hochzeitsgäste. Alle sind nett, Getränke kommen schnell.',
  'weltlauf-beruehmt': 'Man hält euch für prominent. Schneller Service, viele Blicke. Vergeht.',
  'weltlauf-sternennacht': 'Sternschnuppen. Draußen bleiben, am Strand sieht man am meisten.',
  'weltlauf-dunkel': 'Stromausfall. Es dauert alles länger. Draußen ist es heller, und irgendwo gibt es einen Hebel.',
  'weltlauf-notlicht': 'Der Notstrom läuft. Ihr habt den Hebel gefunden.',
  'weltlauf-feierabend': 'Hier ist gleich Schluss. Zahlen, helfen, um Aufschub bitten oder gehen.',
  'weltlauf-nachtsimhaus': 'Es ist zu, und ihr seid drin. Alle 20 Minuten geht die Nachtwache durch. Bleibt aus ihrem Lichtkegel.',
  'weltlauf-gestochen': 'Wespenstich. Jörgs Reiseapotheke hilft, oder jemand mit einer halben Zwiebel. Sonst Zeit.',
  'weltlauf-sandig': 'Sandsturm, ihr seht kaum etwas. Sonnenbrille auf oder rein ins Haus.',
  'weltlauf-durchblick': 'Sandsturm, aber ihr tragt eine Sonnenbrille. Als Einzige seht ihr noch was.',
  'weltlauf-desinfiziert': 'Hände sauber. So lässt man euch ans Buffet.',
  'weltlauf-grummeln': 'Der Magen geht um, und ihr gehört dazu. Schonkost und Jörgs Reiseapotheke helfen.',
  'weltlauf-rutschig': 'Nasser Boden, ihr schlittert. Gummistiefel helfen, oder langsam gehen.',
  'weltlauf-lagerkoller': 'Regen, und alle sind hier drin. Ein leererer Raum hilft: Spa, Fitness, Zimmer.',
  'weltlauf-regengemuetlich': 'Draußen gießt es, drinnen ist es warm. Einfach sitzen bleiben.',
  // liegen
  'liegen-nachbar': 'Der andere Spieler liegt nebenan. Zu zweit liegt es sich besser.',
  'liegen-ruf-verrufen': 'Beim Personal habt ihr es euch verscherzt: lange warten, scharfe Blicke. Trinkgeld hilft, Benehmen auch.',
  'liegen-ruf-unbeliebt': 'Das Personal mag euch nicht besonders, ihr wartet länger. Trinkgeld hilft.',
  'liegen-ruf-gern': 'Das Personal mag euch. Ihr wartet kürzer.',
  'liegen-ruf-stamm': 'Man kennt euch hier. Kurze Wartezeit, und es wird öfter weggeschaut.',
  'liegen-ruf-liebling': 'Lieblinge des Hauses. Fast alles geht, fast sofort.',
  'liegen-tipp': 'Jemand vom Personal hat euch etwas gesteckt. Heute findet ihr mehr.',
  'liegen-tipp-brot': 'Ihr wisst, wann am Brotkorb keiner guckt.',
  'liegen-tipp-flur': 'Ihr geht hinter der Putzkolonne her. Sie sieht euch kaum.',
  'liegen-auge': 'Jemand drückt ein Auge zu. Schmuggeln ist gerade leicht.',
  'liegen-tisch': 'Ihr steht auf der guten Liste. Tische und Drinks kommen schneller.',
  'liegen-durchgewinkt': 'Man winkt euch durch.',
  'liegen-abgelenkt': 'Alle haben gerade andere Sorgen. Keiner achtet auf den Brotkorb.',
  'liegen-gerade': 'Hildegard hat euch zurechtgezupft. So fallt ihr weniger auf.',
  'liegen-unter-aufsicht': 'Beim Einstecken erwischt. Am Buffet schaut man euch heute auf die Finger.',
};
// Was hilft, hilft auch wirklich: Anlass → Zustände, die er beendet (welt.js meldet die Anlässe)
export const HEILT = {
  dusche: ['gastro-bierdusche', 'gastro-abstand', 'zimmer-verschwitzt', 'strand-paniert', 'strand-russ', 'strand-geschminkt', 'zimmer-zahnpasta'],
  bad: ['strand-eingecremt', 'strand-paniert', 'zimmer-zahnpasta', 'strand-russ', 'strand-geschminkt', 'weltlauf-fleck', 'gastro-bierdusche'],
  massage: ['familie-muskelkater', 'gaeste-zerrung', 'strand-verspannt', 'weltlauf-ruecken'],
  liegen: ['gastro-fresskoma', 'weltlauf-ruecken'],
  trinkgeld: ['gastro-gemerkt', 'zimmer-querulant'],
  apotheke: ['familie-flau', 'strand-magen', 'weltlauf-grummeln', 'weltlauf-gestochen'],
};
export const heile = (k, anlass) => (HEILT[anlass] || []).filter(id => k.s.zust[id] && (beende(k, id), true)); // nur bei denen, die duschen, liegen, baden
const NAMEN = { satt: 'satt', pegel: 'Pegel', sonne: 'Sonne', erholung: 'Erholung', laune: 'Laune', nass: 'Nässe', kater: 'Kater' };
export const erklaert = id => {
  const Z = REG.zustaende.get(id);
  if (Z?.erklaert || T[id]) return Z?.erklaert || T[id]; // der Satz am Zustand geht vor: Dieselbe Kennung heißt in der zweiten Welt etwas anderes
  if (!Z) return ''; // Zustand eines späteren Pakets ohne eigenen Satz: aus seinen Daten
  const l = Object.entries(Z.wirkt || {}).filter(([g]) => NAMEN[g] && Z.wirkt[g]).map(([g, r]) => `${NAMEN[g]} ${r > 0 ? 'steigt' : 'sinkt'}`);
  if (Z.tempo) l.push(Z.tempo > 1 ? 'ihr lauft schneller' : 'ihr lauft langsamer');
  if (Z.warte) l.push(Z.warte > 1 ? 'ihr wartet länger' : 'ihr werdet schneller bedient');
  return `${l.length ? `${l.join(', ')}. ` : ''}${Z.wenn ? '' : 'Vergeht von selbst.'}`.replace(/^./, c => c.toUpperCase()) || 'Gut zu wissen.';
};
export const hatText = id => !!(T[id] || REG.zustaende.get(id)?.erklaert); // hier oder am Zustand selbst

// Rang: Was das Spiel gerade am stärksten verändert, steht vorn. Tageszeit und Dauerhaftes treten zurück.
const NEBENBEI = /^weltlauf-(feierabend|nachtsimhaus|morgenfrische|abendkuehle|nachtstille|goldene-stunde|angekommen|letzter-tag|anreise|desinfiziert)$|^liegen-ruf-|^zimmer-(getoent|eingenickt|daheim)$|^entdecken-(spuernase|ortskenntnis)$|^gastro-feinschmecker$/;
export function rang(id) {
  const Z = REG.zustaende.get(id) || {}, S = Z.sicht || {};
  return (Z.art === 'schlecht' ? 10 : Z.art === 'gut' ? 3 : 2) + (S.schwank || S.unscharf || Z.tipp ? 5 : 0) + (Z.tempo && Z.tempo < 0.85 ? 3 : 0) + (['hungrig', 'nass', 'sonnenbrand', 'verkatert'].includes(id) ? 4 : 0) - (NEBENBEI.test(id) ? 9 : 0);
}
export const sortiert = s => [...aktivVon(s)].sort((a, b) => rang(b) - rang(a));
// Der kurze Hinweis beim Beginn: Name und der erste Satz
export const hinweis = (id, nur = '') => {
  const n = REG.zustaende.get(id)?.name || '', l = erklaert(id).split(/(?<=[.!?]) /), s = l[1] && l[0].slice(0, -1) === n ? l[1] : l[0]; // sagt der erste Satz nur den Namen („Stromausfall.“), steht der zweite da
  return s.startsWith(n) ? `${nur && `${nur}: `}${s}` : `${n}${nur && ` (${nur})`}: ${s}`; // fängt er mit dem Namen an, reicht er allein
};
// Was dabei über der Gruppe aufsteigt (Ding-Form oder Zeichen aus welt.js)
const BILD = { hungrig: 'teller', angeheitert: 'glas', betrunken: 'krug', voll: 'krug', verkatert: 'z', urlaubsreif: 'z', erholt: 'z', gutdrauf: 'herz', mies: 'rauch', 'zimmer-muede': 'z', 'zimmer-schlafmangel': 'z', 'zimmer-eingenickt': 'z' };
export const zeichenVon = id => BILD[id] || (REG.zustaende.get(id)?.art === 'schlecht' ? 'rauch' : 'stern');
export const nebenbei = id => NEBENBEI.test(id);
