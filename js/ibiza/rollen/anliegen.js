// Ibiza-Welt, Paket „rollen“: Was die Leute von einem wollen, der aussieht, als arbeite er hier. Jedes Anliegen ist eine Wache mit nebenbei
// (welt.js wachSchritt): Einer kommt von sich aus, fragt, und die Antwort ändert etwas, das später an anderer Stelle wieder auftaucht (folgen.js).
// Antwort: [Knopf, Aussicht (null = sicher), gut, schlecht, Zusatz] mit gut/schlecht = [Text, Glaubwürdigkeit, Wirkung, { Folge: Wert }].
// {n} ist der Name dessen, der die Rolle spielt; ihm gilt auch die Wirkung. je: { viktor: Antwort } ersetzt sie für einen Rüther.
import { chance, als, rufname, wirke } from '../kern.js';
import { R, ROLLEN, P, aktiv, kann, glaube, gelungen, setzeFolge, folge, fuer } from './rolle.js';

const ESSEN = ['kind:restaurant', 'kind:buffet'], BECKEN = ['pool-palace', 'pool-ovalada', 'pool-white-island', 'kinderpool-palace'], TRUBEL = [...BECKEN, 'lobby-palace', 'kind:strand', 'kind:sport', 'kind:platz'];
const GAST = ['gast', 'rentner', 'englaender', 'familie-gast'], los = (id, min) => ({ loese: { [R(id)]: min } }), jubel = { effekt: { art: 'jubelt', gruppe: true, r: 6 } };
const A = (id, rolle, tags, orte, ruft, sagt, wahl, x = {}) => ({ id, rolle, tags, orte, ruft, sagt, wahl, ...x });

// ---------- Koch ----------
const KOCH = [
  A('tafel', 'koch', ['kellner', 'maitre', 'gastro-ober'], ESSEN, 'Chef! Was schreib ich auf die Tafel?', 'Er hält die Kreide bereit und sieht {n} an wie jemanden, der Antworten hat. „Tagesgericht. Zwei Wörter reichen.“', [
    ['„Kartoffelsalat. Mit Gurke. Ohne Diskussion.“', 0.6, ['Er schreibt es groß hin. Unterstrichen. Am Nebentisch wird genickt.', 12, null, { gericht: 'kartoffelsalat' }], ['Er schreibt „Kartoffelsalad“. Die ersten Engländer stehen auf.', -4, null, { gericht: 'kartoffelsalat' }]],
    ['„Pommes an Pommes.“', 0.5, ['„Zweierlei von der Kartoffel“, murmelt er andächtig. Es steht da.', 10, null, { gericht: 'pommes' }], ['„Das haben wir doch jeden Tag.“ Er schreibt es trotzdem.', -5, null, { gericht: 'pommes' }]],
    ['„Seegurke an Enttäuschung.“', 0.3, ['Stille. Dann bestellt es jemand mit Halstuch. Dann alle mit Halstuch.', 16, { ruf: { personal: 2 } }, { gericht: 'seegurke' }], ['Er schreibt es hin und bekreuzigt sich.', -8, null, { gericht: 'seegurke' }]],
    ['„Weiß ich auch nicht.“', null, ['Er schreibt: „Weiß er auch nicht.“ Es klingt modern.', -5, null, { gericht: 'weiss' }]]]),
  A('suppe', 'koch', ['kellner', 'koch'], [...ESSEN, 'personal.kueche'], 'Chef, die Suppe! Einmal kosten!', 'Ein Löffel kommt auf {n} zu. Dahinter ein Gesicht voller Hoffnung.', [
    ['„Da fehlt Salz.“', 0.35, ['Eine Prise. Er kostet nach. „Das war es. Das war es die ganze Zeit.“', 14], ['Eine Prise. Die Dose war offen. Es war ein Pfund.', -8, { merkeBei: { 'entdecken-carmen': { salz: 1 } }, tagebuch: '{n} hat die Suppe versalzen. Den großen Topf.' }, { salz: 1 }]],
    ['„Perfekt. Nichts mehr anfassen.“', 0.75, ['Er stellt sich schützend vor den Topf. Bis heute Abend rührt da keiner.', 8], ['„Das ist das Wischwasser, Chef.“ Er wollte nur sehen, ob {n} es merkt.', -10]],
    ['„Das ist Wischwasser.“', 0.4, ['Er wird blass. Er stellt den Eimer weg. „Beinahe.“', 16, { ruf: { personal: 2 } }], ['„Das ist das Rezept meiner Mutter.“', -9, { ruf: { personal: -2 } }]]]),
  A('bohnen', 'koch', ['englaender'], ESSEN, 'Chef! Where are the beans, mate?', 'Hinter ihm stehen noch sieben mit leeren Schüsseln. Es ist sehr ruhig. Zu ruhig.', [
    ['„Ten minutes!“', 0.7, ['Sie stellen sich an. In einer Reihe. Zehn Minuten sind für sie kein Problem, sie sind eine Kultur.', 10, { ...los('bohnen', 60), ruf: { englaender: 3 } }, { bohnen: 1 }], ['„That’s what the last chef said.“ Sie stellen sich trotzdem an.', -3, los('bohnen', 60), { bohnen: 1 }]],
    ['„Beans are dessert here.“', 0.5, ['Sie sehen einander an. „Fancy.“ Der Nachtisch heißt heute Beans Royale.', 14, { ruf: { englaender: 5 } }, { gericht: 'bohnen' }], ['Einer setzt sich hin. Er muss das erst verarbeiten.', -7, { ruf: { englaender: -3 } }]],
    ['„No beans.“', 0.35, ['Sie nehmen die Mützen ab. Eine Schweigeminute. Dann gibt es Speck.', 10], ['Sie singen. Es ist ein Lied über Bohnen. Es hat elf Strophen.', -8, { ruf: { englaender: -2 }, laune: -3 }]]]),
  A('fisch', 'koch', ['gast', 'paar', 'rentner'], ESSEN, 'Entschuldigung! Ist da Fisch drin?', 'Der Teller zittert ein wenig. „Ich darf keinen Fisch. Gar keinen. Ist da welcher drin?“', [
    ['„Nein.“', null, ['Es war Fisch. Es war sogar nur Fisch. Er wird langsam rot, von unten nach oben.', -9, { ...los('fischgast', 300), tagebuch: '{n} hat „kein Fisch“ gesagt. Es war Fisch.' }, { fisch: 1 }]],
    ['„Ich frage nach.“ (5 Minuten)', null, ['Es ist Fisch. Er bekommt ein Omelett und erzählt am ganzen Tisch, was für ein Koch das ist.', 11, { ruf: { personal: 1 } }], null, { dauert: 5 }],
    ['„Fisch ist eine Haltung.“', 0.3, ['Er denkt nach. Er isst nur noch die Beilage. „Tief“, sagt er.', 12], ['„Also ja?“ – „Vielleicht.“ Er schiebt den Teller sehr weit weg.', -6]]]),
  A('pommes', 'koch', ['kellner', 'koch'], [...ESSEN, 'personal.kueche'], 'Chef, der Lieferant ist dran! Wie viele?', '„Pommes für morgen. Wie viele Kisten?“ Er hält das Telefon zu. Am anderen Ende atmet jemand.', [
    ['„Tausend.“', 0.5, ['„Tausend“, sagt er ins Telefon. Pause. „Ja. Er hat es ernst gesagt.“', 9, null, { pommes: 'tausend' }], ['„Tausend?“ Er bestellt sie. Aber er hat sich den Namen notiert. {n}.', -6, null, { pommes: 'tausend' }]],
    ['„Zehn. Wie immer.“', 0.8, ['„Wie immer“, sagt er erleichtert. Die zwei schönsten Wörter in dieser Küche.', 8, null, { pommes: 'zehn' }], ['„Wie immer sind vierzig, Chef.“', -5, null, { pommes: 'zehn' }]],
    ['„Keine. Morgen ist Gemüse.“', 0.35, ['Er legt langsam auf. „Mutig.“ Er meint das genau so.', 13, null, { pommes: 'keine' }], ['Am Nebentisch lässt ein Kind die Gabel fallen.', -8, null, { pommes: 'keine' }]]]),
  A('flamme', 'koch', ['kellner', 'maitre'], ESSEN, 'Tisch acht will es flambiert, Chef!', 'Tisch acht hat schon die Handys draußen. Man reicht {n} die Pfanne und tritt einen Schritt zurück. Dann noch einen.', [
    ['„Zurücktreten!“', 0.45, ['Eine Stichflamme, ein Raunen, Applaus. Der Pfannkuchen hat überlebt.', 15, { ...jubel, sats: 300, tagebuch: '{n} hat flambiert. Mit Applaus. Der Tisch steht noch.' }, { flamme: 'gut' }], ['Es wird erst hell und dann sehr dunkel. {n} hat vorn keine Augenbrauen mehr.', -6, { zustand: { [R('verrusst')]: 180 }, effekt: [{ art: 'blitzt', farbe: '#FFB43C' }, { art: 'steigt', gruppe: true, was: 'rauch', n: 10 }], laune: -3 }, { flamme: 'braue' }]],
    ['„Wir flambieren kalt.“ (Eiswürfel)', 0.5, ['Drei Eiswürfel, ein Kopfnicken. Tisch acht filmt andächtig, wie nichts passiert.', 12, null, { flamme: 'kalt' }], ['„Da brennt nichts.“ – „Noch nicht.“ – Tisch acht zahlt nicht. Es ist all-inclusive.', -7]],
    ['„Nur freitags.“', 0.6, ['„Natürlich. Freitags.“ Tisch acht reserviert für Freitag.', 6], ['„Es ist Freitag, Chef.“ Es ist nicht Freitag. Aber {n} hat gezögert.', -8]]]),
  A('torte', 'koch', ['kellner', 'maitre', 'familie-gast'], ESSEN, 'Tisch vier hat Geburtstag! Torte?', '„Achtzig wird sie. In einer Viertelstunde. Wir haben nichts.“', [
    ['Backen (20 Minuten)', 0.65, ['Drei Stockwerke. Sie neigt sich leicht nach Portugal, aber sie steht.', 15, { ...los('geburtstag', 50), tagebuch: '{n} hat eine Torte gebacken. Für eine Fremde. Die hat geweint.' }, { torte: 'gut' }], ['Außen Torte, innen Teig, unten Backpapier. Gesungen wird trotzdem.', -4, los('geburtstag', 50), { torte: 'teig' }], { dauert: 20 }],
    ['Drei Flans stapeln', 0.5, ['Es wackelt im Takt des Geburtstagslieds. Die Jubilarin möchte nie wieder etwas anderes.', 12, los('geburtstag', 50), { torte: 'flan' }], ['Beim Hinstellen sind es drei Flans. Beim Singen einer.', -5, los('geburtstag', 50)]],
    ['Einfach laut singen', 0.4, ['Das ganze Lokal steht auf. Wer singt, fragt nicht nach Torte.', 10, { ...los('geburtstag', 50), ...jubel }, { torte: 'lied' }], ['Es singt nur {n}. Alle Strophen.', -6, { laune: -3 }]]]),
  A('reis', 'koch', ['koch'], [...ESSEN, 'personal.kueche'], 'Sag mal, Kollege. Kurze Frage.', 'Der Koch sieht {n} beim Rühren zu. Ziemlich lange. „Wie lange kocht bei dir Reis?“', [
    ['„Bis er fertig ist.“', 0.6, ['Er nickt langsam. „Endlich einer, der das versteht.“', 12, null, { reis: 1 }], ['„Aha“, sagt er. In „Aha“ steckt sehr viel.', -8]],
    ['„Achtzehn Minuten.“', null, ['„Achtzehn.“ Er wirkt fast enttäuscht. Er hatte schon das Telefon in der Hand.', 9]],
    ['„Reis kocht nicht. Reis wartet.“', 0.35, ['Er schreibt sich das auf den Unterarm.', 16, null, { reis: 1 }], ['„Du kommst nicht aus der Gastronomie, oder?“', -12]]]),
  A('lob', 'koch', ['kraemer', 'rentner', 'paar'], ESSEN, 'Den Koch bitte! Sofort!', '„Wer hat das hier gemacht?“ Auf dem Teller liegt etwas, das {n} zum ersten Mal sieht.', [
    ['„Ich. Persönlich.“', 0.55, ['„Dann richten Sie sich aus: ausgezeichnet.“ Man möchte {n} für eine Familienfeier buchen.', 12, { ruf: { personal: 1 } }, { lob: 1 }], ['„Dann richten Sie sich aus: kalt.“', -7]],
    ['„Der Koch ist leider krank.“', null, ['Der Blick geht zur Mütze. Zu {n}. Zur Mütze. „Gute Besserung.“', -9]],
    ['„Noch ein Löffelchen?“', 0.6, ['Gegen ein Löffelchen kommt niemand an. Der Teller wird leer.', 10], ['„Ich bin zweiundsiebzig.“ Aber das Löffelchen kommt trotzdem.', -4]]]),
];

// ---------- Bademeister ----------
const matratze = { effekt: { art: 'spritzt', gruppe: true, n: 26, r: 2.6 } };
const BADEMEISTER = [
  A('ertrinkt', 'bademeister', GAST, BECKEN, 'Hilfe! Da ertrinkt jemand!', 'Alle zeigen aufs tiefe Ende. Da treibt etwas. Es bewegt sich nicht. Es ist rosa.', [
    ['Hineinspringen', 0.85, ['{n} packt es, dreht es, schleppt es an Land. Es ist eine Luftmatratze. Applaus. Sie atmet schon wieder.', 15, { ...matratze, nass: 200, tagebuch: '{n} hat eine Luftmatratze gerettet. Sie liegt jetzt zum Trocknen am Pool.' }, { matratze: 1 }], ['Sprung, Griff, Pfffff. Es war eine Luftmatratze. Jetzt ist es eine Tischdecke.', -3, { ...matratze, nass: 200 }, { matratze: 0 }],
      { je: { viktor: ['„Ich gehe da nicht rein.“ (Viktor bleibt am Rand)', 0.7, ['Viktor zeigt mit dem Arm. So lange, bis die Strömung nachgibt. Es ist eine Luftmatratze. Sie kommt von selbst.', 14, { tagebuch: 'Viktor hat eine Luftmatratze gerettet, ohne nass zu werden. Mit dem Zeigefinger.' }, { matratze: 1 }], ['Viktor hält die lange Stange. Von sehr weit weg. Das fällt auf.', -8]] } }],
    ['Pfeifen und rufen: „Alle raus!“', 0.6, ['Alle sind draußen. Übrig bleibt eine Luftmatratze. Sie heißt laut Aufdruck Gerd.', 10, null, { matratze: 1 }], ['Alle raus, bis auf den, der nicht hört. Der ist aus Plastik.', -4]],
    ['„Das ist eine Luftmatratze.“', null, ['Betretenes Schweigen. „Aber es ist MEINE“, sagt ein Kind.', 5]]]),
  A('braun', 'bademeister', [...GAST, 'poolboy'], ['pool-palace'], 'Da schwimmt etwas Braunes!', 'Rund um das Braune ist ein Kreis von vier Metern frei. Niemand sagt, was er denkt.', [
    ['„Pool sperren! Alle raus!“', null, ['Alle steigen aus. Alle. Ein Band kommt, ein Taucher kommt. {n} bleibt am Beckenrand stehen und sieht ernst aus.', 14, { loese: { 'weltlauf-poolsperrung': 45 }, einmal: 'weltlauf-poolhilfe', tagebuch: '{n} hat den großen Pool räumen lassen. Wegen etwas Braunem.' }, { keks: 'gesperrt' }]],
    ['Hinsehen. Es ist ein Keks.', 0.65, ['Haselnuss. Hildegards Rezept. {n} fischt ihn heraus und isst ihn. Der Kreis wird größer, der Respekt auch.', 12, { satt: 2 }, { keks: 'gegessen' }], ['Es ist ein Keks. Aber {n} hat ihn sehr lange angesehen, bevor das klar war.', -4, null, { keks: 'gegessen' }]],
    ['Umrühren', null, ['Jetzt ist es überall ein bisschen. Vier Gäste ziehen an den anderen Pool um.', -9, { ruf: { personal: -1 } }, { keks: 'verruehrt' }]]]),
  A('rennen', 'bademeister', ['familie-gast', 'rentner', 'gast'], BECKEN, 'Die Kinder rennen schon wieder!', 'Vier Kinder, nasse Fliesen, eine Kurve. „Machen Sie doch was!“', [
    ['Pfiff!', 0.7, ['Ein Pfiff. Alle Kinder gehen. Alle Erwachsenen auch. Einer geht sogar rückwärts.', 11, { ton: 'warn' }, { pfiff: 1 }], ['Ein Pfiff. Die Kinder halten es für den Start.', -6, { ton: 'warn' }]],
    ['Hinterherrennen', 0.35, ['{n} holt sie ein, in der dritten Runde. Jetzt gibt es eine Bestenliste.', 9, { erholung: -4, laune: 4 }, { pfiff: 1 }], ['In der Kurve liegt {n}. Die Kinder gehen drum herum. Sie GEHEN.', -5, { laune: -3, effekt: { art: 'bebt', gruppe: true } }, { pfiff: 1 }]],
    ['„Rennen ist Sport.“', null, ['Fünf Minuten später rennt auch der Vater.', -5, { ruf: { personal: -1 } }]]]),
  A('liege', 'bademeister', ['rentner', 'paar', 'gast'], BECKEN, 'Der Herr liegt auf MEINER Liege!', 'Zwei Handtücher, eine Liege, zwei Zeugen, die sich widersprechen. Alle warten auf {n}.', [
    ['„Jeder eine Hälfte.“', 0.5, ['Sie sehen sich an. Sie liegen. Kopf an Fuß. Es ist erstaunlich ruhig.', 13, null, { liege: 'halb' }], ['„Die linke!“ – „ICH nehme die linke!“', -6]],
    ['„Handtuch zählt nicht.“', 0.5, ['Es wird still am ganzen Becken. Neununddreißig Handtücher werden verlegen eingerollt.', 14, { ruf: { personal: 2 } }, { liege: 'verbot' }], ['Das hätte {n} nicht sagen sollen. Nicht hier. Nicht zu Deutschen.', -9, { laune: -3 }]],
    ['Münze werfen', 0.7, ['Kopf. Der Herr geht. Er nimmt es sportlich und die nächste Liege.', 8], ['Die Münze fällt in den Pool. Beide tauchen danach. Die Liege nimmt ein Dritter.', -2]]]),
  A('bahnen', 'bademeister', ['rentner', 'sportlich', 'gast'], ['pool-palace'], 'Könnten Sie mal eine Bahn absperren?', '„Ich schwimme seit zwanzig Minuten im Slalom.“ Er hat eine Badekappe und einen Puls.', [
    ['„Alle in Bahnen! Rechtsverkehr!“', 0.6, ['Es entsteht Ordnung. Acht Leute schwimmen hintereinander. Zwei setzen Blinker.', 13, los('bahnen', 60), { bahnen: 1 }], ['Rechtsverkehr. Die Engländer schwimmen links.', -4, los('bahnen', 60), { bahnen: 1 }]],
    ['„Das ist Urlaub, kein Training.“', 0.5, ['Er steht still im Wasser. Zum ersten Mal seit 1987. „Schön hier“, sagt er.', 10], ['„Für Sie vielleicht.“', -5]],
    ['„Nur mit Badekappe.“', 0.6, ['Jetzt suchen alle eine Badekappe. Das Becken ist frei.', 9, null, { kappe: 1 }], ['„Und wo ist Ihre?“', -7]]]),
  A('kalt', 'bademeister', ['englaender', 'gast', 'paar'], BECKEN, 'Das Wasser ist viel zu kalt!', 'Er steht bis zum Knöchel drin und klammert sich ans Geländer. „Können Sie da nicht was machen?“', [
    ['„Ich dreh mal auf.“', 0.5, ['Es wird warm. Es wird sehr warm. Leichter Dampf. Niemand geht mehr raus.', 12, { effekt: { art: 'steigt', gruppe: true, was: 'rauch', n: 8 } }, { warm: 1 }], ['Falsches Rad. Irgendwo im Hotel duscht gerade jemand sehr kalt.', -5, null, { warm: 0 }]],
    ['„Das ist frisch, nicht kalt.“', 0.55, ['„Frisch.“ Er probiert das Wort. Er geht bis zum Knie.', 8], ['„Ich bin aus Manchester. Ich weiß, was kalt ist.“', -6]],
    ['„Bewegen! Fünf Minuten!“', 0.6, ['Er bewegt sich. Ein Zweiter macht mit. Ein Dritter fragt, was das kostet.', 9], ['Er bewegt sich. Zur Rezeption.', -5, { ruf: { personal: -1 } }]]]),
  A('pferd', 'bademeister', ['familie-gast', 'strand-kind'], BECKEN, 'Darf Lotte bei Ihnen Seepferdchen machen?', 'Lotte ist sechs, hat die Brille schon auf und sieht {n} an wie einen Berg.', [
    ['Abnehmen (15 Minuten)', 0.75, ['Fünfundzwanzig Meter. Ein Ring vom Grund. Lotte hat bestanden. Sie erzählt es ab jetzt jedem.', 14, { ...los('lotte', 240), ...jubel, tagebuch: '{n} hat Lotte das Seepferdchen abgenommen. Ob es gilt, fragt keiner.' }, { lotte: 1 }], ['Der Ring liegt noch unten. {n} hat ihn hineingeworfen und nicht hinterhergeschaut.', -6], { dauert: 15 }],
    ['„Erst die Theorie.“', 0.5, ['„Was macht man bei Gewitter?“ – „Raus.“ – „Bestanden.“ Lotte ist beeindruckt.', 9, los('lotte', 240), { lotte: 1 }], ['„Welche Theorie?“, fragt Lotte. Darauf gibt es keine Antwort.', -7]],
    ['„Heute nur Walrosse.“', 0.4, ['Lotte macht das Walross. Es gab das Abzeichen nicht. Jetzt gibt es eins.', 12, los('lotte', 240), { lotte: 2 }], ['Lotte weint. Laut. Mit Echo.', -10, { laune: -4 }]]]),
  A('tief', 'bademeister', ['poolboy', 'rettung', 'strand-retter'], [...BECKEN, 'kind:strand'], 'Neu hier? Kurze Frage unter Kollegen.', 'Er lehnt am Kescher und mustert die Pfeife. „Wie tief ist das Becken hier?“', [
    ['„Einen Meter vierzig.“', null, ['„Stimmt.“ Er lässt den Kescher sinken. „Der Letzte sagte ‚blau‘.“', 11]],
    ['„Bis unten.“', 0.5, ['Er lacht so, dass er sich festhalten muss. Der Satz geht heute noch durchs ganze Team.', 13, null, { unten: 1 }], ['Er lacht nicht. Er schreibt etwas auf.', -9]],
    ['„Kommt drauf an, wer drinliegt.“', 0.45, ['„Seit der Große da ist, zwei Meter“, sagt er. Man versteht sich.', 11, null, { unten: 1 }], ['„Nein“, sagt er. „Kommt es nicht.“', -8]]]),
  A('flagge', 'bademeister', ['strand-badegast', 'englaender', 'paar', 'strand-kind', 'strand-retter', 'gast', 'strandgast'], ['kind:strand'], 'Welche Flagge haben wir heute?', 'Der Mast am Rettungsturm ist leer. Drei Flaggen liegen bereit. Der halbe Strand sieht {n} an.', [
    ['Grün', 0.75, ['Der Strand geht baden. Geschlossen. Es ist ein schöner Anblick, wenn man nicht drinsteht.', 9, null, { flagge: 'gruen' }], ['Grün. Eine Welle nimmt das als Einladung.', -4, null, { flagge: 'gruen' }]],
    ['Gelb', 0.7, ['Alle gehen genau bis zum Bauchnabel. Gelb ist eine sehr deutsche Farbe.', 9, null, { flagge: 'gelb' }], ['„Was heißt Gelb?“ – „Vielleicht.“', -4, null, { flagge: 'gelb' }]],
    ['Rot', 0.4, ['Das Meer ist leer. Ein Mann mit Pfeife hat das geschafft. Man flüstert von Quallen.', 14, { ruf: { personal: 1 } }, { flagge: 'rot' }], ['Rot, bei Windstille. Das Meer liegt da wie ein Teller. Man sieht {n} lange an.', -9, null, { flagge: 'rot' }]]]),
];

// ---------- Arzt ----------
const ARZT = [
  A('hitze', 'arzt', GAST, TRUBEL, 'Doktor! Mir ist so heiß!', 'Er hat seit neun Uhr in der Sonne gelegen. Auf derselben Seite. Man sieht, auf welcher.', [
    ['Quark auf den Kopf', 0.7, ['Ein Pfund. Mit Schnittlauch, war gerade da. Er lächelt. Er läuft jetzt so herum.', 13, { ...los('quark', 240), tagebuch: '{n} hat einem Mann Quark auf den Kopf verschrieben. Er trägt ihn.' }, { quark: 1 }], ['Der Quark rutscht. Er sieht nichts mehr. Er sagt, es sei besser so.', 2, los('quark', 240), { quark: 1 }]],
    ['„Schatten. Wasser. Hinlegen.“', null, ['Das ist richtig. Er ist fast ein bisschen enttäuscht.', 8]],
    ['„Das nennt man Urlaub.“', 0.4, ['„Ach so.“ Er bedankt sich und geht zurück in die Sonne.', 9], ['„Mein Hausarzt sagt immer etwas auf Latein.“', -7]]]),
  A('zeh', 'arzt', GAST, TRUBEL, 'Herr Doktor! Mein Zeh!', 'Der Zeh hat eine Liege getroffen. Die Liege steht noch. „Muss das verbunden werden?“', [
    ['Verbinden. Ganz. (10 Minuten)', 0.75, ['Der Mull reichte weiter als gedacht. Er sieht nur noch Weiß. Der Zeh ist sicher.', 14, { ...los('mumie', 700), tagebuch: '{n} hat einen Zeh verbunden. Und den Rest auch.' }, { mumie: 1 }], ['Bei der Schulter ging der Mull aus. {n} hat mit Tischdecke weitergemacht.', 3, los('mumie', 700), { mumie: 1 }], { dauert: 10 }],
    ['Pusten', 0.5, ['Einmal. Er spürt sofort etwas. Er weiß nicht, was.', 10], ['„Pusten?“ Er ist fünfundfünfzig.', -6]],
    ['„Welcher Zeh?“', 0.4, ['Er zählt nach. Beim Zählen vergisst er den Schmerz.', 11], ['„Der große, blaue, Herr Doktor.“', -6]]]),
  A('attest', 'arzt', ['gast', 'leser', 'rentner', 'paar'], TRUBEL, 'Ich brauche ein Attest! Schnell!', 'Er sieht sich um. Paco ist noch zwanzig Meter entfernt. „Gegen Animation.“', [
    ['Ausstellen. Lebenslang.', 0.7, ['Er rahmt es ein. Bis zum Abend wollen es noch vierzehn andere.', 12, { sats: 300 }, { attest: 1 }], ['{n} unterschreibt mit „Dr. Urlaub“. Paco sammelt solche Zettel.', -7, null, { attest: 1 }]],
    ['„Animation ist Medizin.“', 0.5, ['Er schluckt. Er geht hin. Er tanzt. Er hasst es. Es wirkt.', 11], ['„Dann möchte ich eine zweite Meinung.“', -6]],
    ['„Dreimal täglich hinlegen.“', 0.6, ['Er bittet um das Rezept. Schriftlich. Für seine Frau.', 9, null, { attest: 1 }], ['„Das mache ich seit Montag.“ – „Dann viermal.“', 1]]]),
  A('kater', 'arzt', ['englaender'], TRUBEL, 'Doc! My head! It’s talking!', 'Er trägt eine Sonnenbrille unter einer Sonnenbrille. „What do I take?“', [
    ['„One beer. Slowly.“', 0.5, ['Er weint fast. „Best doctor ever.“ Sein ganzer Tisch möchte einen Termin.', 12, { ruf: { englaender: 5 } }, { kater: 1 }], ['Das Bier hilft. Bis zum zweiten. Er liegt jetzt in den Oleandern.', -5, { ruf: { englaender: 2 } }, { kater: 1 }]],
    ['„Water. Toast. Darkness.“', null, ['„Harsh“, sagt er. Aber er geht.', 8]],
    ['„We must amputate.“', 0.55, ['Eine sehr lange Sekunde. Dann lacht er. Dann hält er sich den Kopf.', 11, { laune: 4 }], ['Er wird ohnmächtig. Nur kurz. Alle sehen {n} an.', -9]]]),
  A('notfall', 'arzt', ['kellner', 'maitre'], ESSEN, 'Ist hier ein Arzt? EIN ARZT?', 'Tisch sechs. Ein Herr, ein Brötchen, keine Luft. Alle Köpfe drehen sich zum weißen Kittel.', [
    ['Auf den Rücken klopfen. Kräftig.', 0.85, ['Das Brötchen fliegt. Quer durch den Saal. Es landet in einer Suppe. Applaus an drei Tischen.', 18, { effekt: { art: 'fliegt', gruppe: true, was: 'broetchen', n: 1, r: 6 }, sats: 500, ruf: { personal: 3 }, tagebuch: '{n} hat einem Mann das Leben gerettet. Und eine Suppe ruiniert.' }, { broetchen: 1 }], ['Es war der falsche Rücken. Der richtige hustet, das Brötchen fliegt, alles gut. Gemerkt hat es jeder.', -4, { effekt: { art: 'fliegt', gruppe: true, was: 'broetchen', n: 1, r: 4 } }, { broetchen: 1 }]],
    ['„Platz machen! Fenster auf!“', 0.6, ['Es zieht. Er niest. Das Brötchen verlässt ihn auf dem Dienstweg.', 11, { ruf: { personal: 1 } }, { broetchen: 1 }], ['Das Fenster ist ein Bild. Der Kellner klopft selbst.', -8]],
    ['„Ich bin privat hier.“', null, ['Im Kittel. Man hört das Besteck. Der Kellner klopft, das Brötchen fliegt, {n} schrumpft.', -16, { ruf: { personal: -3 } }]]]),
  A('rezept', 'arzt', ['gast', 'paar', 'rentner', 'familie-gast'], TRUBEL, 'Können Sie mir etwas verschreiben?', '„Drei Tage. Urlaub. Auf Rezept.“ Er hat den Stift schon dabei. „Mein Chef glaubt nur Stempel.“', [
    ['Verschreiben', 0.65, ['Der Stempel ist ein Flaschenboden. Das Papier geht an die Rezeption.', 12, { sats: 400 }, { rezept: 1 }], ['{n} hat das Rezept auf eine Serviette vom Strandclub geschrieben. Mit Preisen.', -5, null, { rezept: 1 }]],
    ['„Nur mit Überweisung.“', 0.6, ['„Von wem?“ – „Vom Bademeister.“ Er geht los und sucht ihn.', 10], ['Er überweist sofort. Zweihundert Sats. Das war nicht gemeint.', 1, { sats: 200 }]],
    ['„Ich verschreibe nur Montage.“', 0.45, ['Er schaudert. „Dann bin ich gesund.“ Eine Blitzheilung.', 12], ['Er versteht den Witz nicht. Er ist Beamter.', -6]]]),
  A('fach', 'arzt', ['kraemer'], [...TRUBEL, ...ESSEN], 'Ach. Ein Kollege vom Fach?', 'Ein Krämer sieht den Kittel an, dann {n}, dann wieder den Kittel. „Was gibt man eigentlich bei Reflux?“', [
    ['„Zwei Löffel Zurückhaltung.“', 0.55, ['Eine Pause. „Das habe ich so noch nie gehört.“ In der Apotheke hängt es bald gerahmt.', 13, null, { fach: 1 }], ['„Aha.“ Bei den Krämers wird heute Abend über {n} gesprochen.', -7]],
    ['„Was geben SIE denn?“', null, ['Eine Viertelstunde Vortrag. {n} nickt an den richtigen Stellen.', 9]],
    ['„Reflux? Gesundheit!“', 0.25, ['Ein Lachen. Ein echtes. Das hat dort seit Jahren keiner gehört.', 17, { laune: 6 }, { fach: 1 }], ['Man lacht nicht. Man notiert.', -11]]]),
  A('ruecken', 'arzt', ['rentner'], TRUBEL, 'Mein Rücken, Herr Doktor!', 'Er steht da wie eine Sieben. „Seit dem Aqua-Fit. Einmal bücken, und zack.“', [
    ['„Krafttraining. Langsam. Bis es zittert.“', 0.6, ['Er steht in der Einfahrt und hebt einen Koffer. Langsam. Es zittert. Er strahlt.', 11, null, { kieser: 1 }], ['„Mit ACHTUNDSIEBZIG?“', -5], { je: { viktor: ['„Kieser. Zwei Minuten. Bis nichts mehr geht.“', 0.85, ['Viktor erklärt es ihm. Er erklärt es ihm ganz. Danach steht der Mann gerade, vielleicht auch nur aus Angst.', 16, null, { kieser: 1 }], ['Viktor macht es vor. Eine Fliese springt.', -3]] } }],
    ['Einrenken', 0.45, ['Knack. Drei Leute drehen sich um. Er steht senkrecht und einen Zentimeter höher.', 15, { ton: 'hit' }, { kieser: 1 }], ['Knack. Jetzt ist er eine Acht.', -8, { ton: 'hit' }]],
    ['„Zeigen Sie mal den anderen.“', 0.45, ['Er überlegt. Er dreht sich um. Dabei macht es knack. „Weg!“', 12], ['„Welchen anderen?“', -5]]]),
  A('rot', 'arzt', ['gast', 'kellner', 'familie-gast'], [...TRUBEL, ...ESSEN], 'Doktor! Der Mann da ist ganz rot!', 'Es ist der Herr, der keinen Fisch darf. Er leuchtet. „Der Koch hat gesagt, es ist keiner.“', [
    ['„Wer war dieser Koch?“', 0.7, ['Empörung am ganzen Tisch. {n} schüttelt den Kopf über so jemanden. Sehr lange.', 13, { loeseAus: R('fischgast') }, { geheilt: 1 }], ['„Der hatte so ein Gesicht wie Sie“, sagt der Mann langsam.', -9]],
    ['Kühlen. Mit Sorbet.', 0.75, ['Zitrone außen, Mango innen. Nach zehn Minuten ist er nur noch rosa.', 12, { loeseAus: R('fischgast') }, { geheilt: 1 }], ['Er mag kein Mango. Jetzt ist er rot und beleidigt.', -4]],
    ['„Das ist Sonne.“', 0.3, ['„Unter dem Hemd?“ – „Reflexion.“ Er glaubt es. Er war Lehrer.', 10], ['Die Schwester am Nebentisch ist wirklich Schwester.', -11]]], { wenn: { ereignis: R('fischgast') } }),
];

// ---------- Animateur ----------
const turnen = (was, min = 45) => ({ loeseAus: ['jubelt', 'winkt', 'wippt', 'liegt'].filter(x => x !== was).map(x => R(`gym-${x}`)), loese: { [R(`gym-${was}`)]: min } });
const ANIMATEUR = [
  A('bingo', 'animateur', ['rentner', 'gast', 'paar'], ['lobby-palace'], 'Wer sagt hier heute die Zahlen an?', 'Vierzig Karten, vierzig Stifte, kein Ansager. Alle sehen auf das grelle Shirt.', [
    ['„B sieben!“', 0.75, ['Vierzig Stifte. Einer ruft „Bingo“ nach der ersten Zahl. Er wird von allen angesehen, bis er sich setzt.', 10, los('bingo', 45), { bingo: 1 }], ['„Die hatten wir schon.“ Beim ersten Zug.', -4, los('bingo', 45)]],
    ['Alle Zahlen auf einmal', 0.45, ['Vierzig Leute rufen gleichzeitig „BINGO!“. Es gibt nur einen Preis. Es ist ein schöner Moment und ein kurzer.', 16, { ...los('bingo', 45), ...jubel, tagebuch: '{n} hat beim Bingo alle Zahlen auf einmal gezogen. Alle haben gewonnen.' }, { bingo: 2 }], ['Einer hat trotzdem nicht gewonnen. Er möchte das geklärt haben.', -6, los('bingo', 45), { bingo: 2 }]],
    ['Selbst „Bingo!“ rufen', 0.35, ['Lachen. Echtes. Paco macht das seit neun Jahren und hat das noch nie gehört.', 12], ['Vierzig Stifte werden gleichzeitig hingelegt.', -10]]]),
  A('gym', 'animateur', [...GAST, 'paar'], ['pool-palace'], 'Wann geht die Gymnastik los?', 'Es sind schon zwölf. Sie stehen am Pool, die Arme leicht angehoben, und warten auf eine Bewegung. Irgendeine.', [
    ['Hampelmann!', 0.65, ['Zwölf Hampelmänner. Die Erde merkt es.', 13, { ...turnen('jubelt'), laune: 3 }, { gym: 'jubelt' }], ['Sie machen ihn nach. Auch den Moment, in dem {n} keine Luft mehr kriegt.', -2, turnen('jubelt'), { gym: 'jubelt' }]],
    ['Nur winken. Mit Gefühl.', 0.8, ['Zwölf Leute winken aufs Meer hinaus. Ein Schiff hupt zurück.', 11, turnen('winkt'), { gym: 'winkt' }], ['Sie winken. Ein Kellner kommt.', 2, turnen('winkt'), { gym: 'winkt' }]],
    ['Kniebeugen, bis Viktor zufrieden ist', 0.45, ['Er ist nie zufrieden. Um halb sind es zweihundert. Niemand traut sich aufzuhören.', 15, turnen('wippt'), { gym: 'wippt' }], ['Bei vierzig setzt sich eine hin und bleibt.', -4, turnen('wippt'), { gym: 'wippt' }], { je: { viktor: ['„Kniebeugen. Ich zähle.“', 0.85, ['Viktor zählt. Langsam. Zwischen sieben und acht liegt eine Minute. Niemand hört auf. Niemand traut sich.', 20, turnen('wippt'), { gym: 'wippt' }], ['Viktor zählt rückwärts. Er fängt bei tausend an.', 2, turnen('wippt'), { gym: 'wippt' }]] } }],
    ['Hinlegen. Atmen. Nichts tun.', 0.6, ['Die beliebteste Stunde des Jahres. Einer schnarcht im Takt.', 14, turnen('liegt'), { gym: 'liegt' }], ['„Dafür bin ich nicht aufgestanden.“ – „Doch.“', -2, turnen('liegt'), { gym: 'liegt' }]]]),
  A('kroko', 'animateur', ['familie-gast', 'strand-kind'], [...TRUBEL, 'kids'], 'Wo ist Kroko? WO IST KROKO?', 'Neun Kinder. Achtzehn Augen. Das Krokodil sollte vor fünf Minuten hier sein.', [
    ['„Ich BIN Kroko.“ (vormachen)', 0.55, ['{n} macht das Maul mit den Armen. Es ist beängstigend gut. Ab jetzt läuft immer ein Kind hinterher.', 15, { ...jubel, tagebuch: '{n} war heute Kroko. Ohne Kostüm.' }, { kroko: 'ich' }], ['„Du bist ein Mensch.“ Kinder sind sehr genau.', -8]],
    ['„Kroko schläft. Leise!“', 0.7, ['Neun Kinder schleichen. Zwanzig Minuten lang. Die Eltern sehen {n} an wie eine Erscheinung.', 13, { ruf: { personal: 1 } }, { kroko: 'schlaeft' }], ['„WO schläft es?“ Sie suchen. Überall.', -4, null, { kroko: 'schlaeft' }]],
    ['„Kroko ist im Shop. Als Handtasche.“', null, ['Stille. Dann das lauteste Geräusch des Tages.', -14, { laune: -4 }, { kroko: 'tasche' }]]]),
  A('langweilig', 'animateur', ['englaender', 'gast', 'paar'], ['pool-palace'], 'Uns ist sooo langweilig!', 'Sie liegen seit Tagen richtig herum. „Macht hier mal einer was?“', [
    ['„Wettschlafen! Ab jetzt!“', 0.65, ['Sieben melden sich an. Es ist sehr spannend, wenn man sehr nah herangeht.', 14, los('schlaf', 60), { schlaf: 1 }], ['Zwei disqualifizieren sich durch Fragen.', -3, los('schlaf', 60), { schlaf: 1 }]],
    ['„Arschbombe! Mit Haltungsnoten!“', 0.6, ['Neun Komma acht. Die Jury wurde dabei nass und besteht auf Wiederholung.', 13, { ...matratze, nass: 80, laune: 5 }, { bombe: 1 }], ['Einer trifft den Rand der Wertung. Und die Zeitung eines Herrn aus Lüneburg.', -5, { ...matratze, nass: 40 }]],
    ['„Liegestuhl-Slalom!“', 0.4, ['Es gibt jetzt eine Strecke. Es gibt auch schon einen Protest.', 12, null, { bombe: 1 }], ['Eine Liege klappt zu. Es war jemand drin. Es geht ihm gut. Er möchte das nur nicht noch mal.', -7]]]),
  A('mikro', 'animateur', ['gast', 'kellner', 'barkeeper', 'rentner', 'paar'], BECKEN, 'Das Mikro ist an! Sag irgendwas!', 'Eine Rückkopplung. Dann vierhundert Gesichter. {n} hält das Mikrofon.', [
    ['„Gratis-Eis am Kinderpool!“', 0.6, ['Vierhundert Leute stehen auf. Eis kostet hier nie etwas. Darum ging es nicht.', 14, los('eis', 60), { eis: 1 }], ['„Eis ist doch immer gratis.“ Sie gehen trotzdem. Man weiß ja nie.', 1, los('eis', 60), { eis: 1 }]],
    ['„Der Fahrer des Golfwagens bitte!“', 0.55, ['Elf Männer stehen auf. Keiner hat einen Golfwagen. Alle fühlen sich gemeint.', 11, null, { golf: 1 }], ['Es meldet sich der echte Fahrer. Er hätte gern gewusst, warum.', -6]],
    ['„Test. Test.“', null, ['„Ja“, sagt jemand. Mehr war nicht.', 4]]]),
  A('polo', 'animateur', ['englaender', 'gast', 'rentner'], [...BECKEN, 'lobby-palace', 'platz-lobby-west'], 'Conga! Conga! CONGA!', 'Eine Hand liegt schon auf {n}s Schulter. Dahinter noch eine.', [
    ['Losgehen. Nicht umdrehen.', 0.7, ['Es werden immer mehr. Am Buffet kommen sie einmal durch und nehmen Melone mit.', 14, { ...los('polonaise', 60), laune: 6, tagebuch: '{n} hat eine Polonaise angeführt. Sie läuft wahrscheinlich noch.' }, { polo: 1 }], ['In der Kurve überholt die Polonaise sich selbst.', -1, los('polonaise', 60), { polo: 1 }]],
    ['„Erst wenn alle stehen.“', 0.45, ['Alle stehen. Damit hatte niemand gerechnet, am wenigsten {n}.', 13, los('polonaise', 60), { polo: 1 }], ['Es steht einer. Er wollte zur Toilette.', -4]],
    ['„Rückwärts!“', 0.35, ['Es klappt. Es dürfte nicht klappen.', 16, los('polonaise', 60), { polo: 1 }], ['Domino.', -7, { effekt: { art: 'bebt', gruppe: true } }]]]),
  A('witz', 'animateur', [...GAST, 'strand-kind'], TRUBEL, 'Erzähl mal einen Witz!', 'Ein Kreis bildet sich. Es ist die Sorte Kreis, die erst nach einer Pointe wieder aufgeht.', [
    ['Der mit dem Handtuch', 0.65, ['„… und da sagt die Liege: besetzt.“ Einer lacht so, dass er sein Handtuch verliert. Und die Liege.', 11, { laune: 3 }, { witz: 1 }], ['Den kennt hier jeder. Den LEBT hier jeder.', -5]],
    ['Der mit dem Bitcoin', 0.25, ['Keiner versteht ihn. Alle lachen sicherheitshalber.', 13, null, { witz: 1 }], ['Er dauert vierzehn Minuten. Der Kreis hat Lücken.', -8], { je: { christian: ['Der mit dem Bitcoin', 0.6, ['Christian erzählt ihn. Er ist lang. Am Ende haben drei Leute eine Wallet und keiner weiß, wo der Witz war.', 15, { sats: 300 }, { witz: 1 }], ['„Und dann war er plus 70 Prozent!“ Christian lacht. Allein.', -6]] } }],
    ['Eine lange Pause', 0.4, ['Nach acht Sekunden lacht der Erste. Nach zwölf alle. Niemand weiß, worüber.', 15, null, { witz: 1 }], ['Nach acht Sekunden geht der Erste.', -6]]]),
  A('mitmachen', 'animateur', ['leser', 'gast', 'paar', 'kraemer'], TRUBEL, 'Ich mache NICHT mit!', 'Er hat noch gar nichts gefragt bekommen. Er hält das Buch wie einen Schild.', [
    ['„Perfekt. Genau das ist die Übung.“', 0.6, ['Er macht jetzt nicht mit, und zwar als Bester. Er bekommt eine Urkunde.', 14, null, { stur: 1 }], ['„Dann mache ich auch das nicht mit.“', -4]],
    ['„Ihr Attest, bitte.“', 0.5, ['Er zieht wirklich eins heraus. Unterschrift unleserlich. {n} kommt sie bekannt vor.', 10], ['„Brauche ich eins?“ Er steht vor Schreck auf. Er macht mit. Er ist böse.', -3]],
    ['„Doch.“', 0.25, ['Zwei Sekunden Blickkontakt. Er klappt das Buch zu. „Aber nur einmal.“', 16], ['„Nein.“ – „Doch.“ – „Nein.“ Das Buch hat achthundert Seiten.', -8]]]),
  A('programm', 'animateur', [...GAST, 'paar'], TRUBEL, 'Was ist denn heute noch los?', 'Sie haben den Tag freigeräumt. Ganz. „Was machen wir?“', [
    ['„Steht am Aushang.“', null, ['Richtig, sachlich, traurig. Sie gehen zum Aushang.', 5]],
    ['„Alles. Sofort. Mitkommen.“', 0.5, ['Sie kommen mit. Sie fragen nicht einmal, wohin.', 13, { laune: 4 }, { mit: 1 }], ['„Alles“ stellt sich als „Boccia um vier“ heraus.', -5]],
    ['„Ein Überraschungsgast.“', 0.45, ['Die Nachricht ist schneller als {n}. Am Abend stehen Leute in der Lobby und warten auf niemanden.', 12, null, { stargast: 1 }], ['„Wer?“ – „Überraschung.“ – „Also keiner.“', -5]]]),
];

// ---------- Inspektor ----------
const INSPEKTOR = [
  A('hummer', 'inspektor', ['kellner', 'maitre'], ESSEN, 'Señor Inspektor! Ganz zufällig: Hummer!', 'Der Teller ist größer als der Tisch. „Den hat jemand bestellt und vergessen. Wäre schade drum.“', [
    ['„Zufälle esse ich.“', 0.6, ['{n} isst. {n} notiert dabei nichts. Der Oberkellner atmet zum ersten Mal heute aus.', -2, { satt: 40, laune: 8 }, { hummer: 1 }], ['{n} isst mit den Händen. Am Nebentisch schreibt jemand mit.', -8, { satt: 40 }]],
    ['„Ich bin nicht käuflich.“', null, ['Man verneigt sich. Der Hummer wird sehr langsam weggetragen. {n} sieht ihm nach.', 11, { laune: -2 }]],
    ['„Und wo ist die Zitrone?“', 0.7, ['Drei Leute rennen. Es kommen elf Zitronen. Eine davon poliert.', 13, { satt: 40, laune: 5 }, { hummer: 1 }], ['Unter dem Hummer. Da lag sie die ganze Zeit.', -5]]]),
  A('petze', 'inspektor', [...GAST, 'paar'], [...TRUBEL, ...ESSEN], 'Sind Sie der Inspektor? Endlich!', '„Seit Tagen will ich das loswerden.“ Er hat eine Liste. Sie ist laminiert.', [
    ['Alles aufschreiben (10 Minuten)', 0.75, ['Vierunddreißig Punkte. Punkt neun ist die Sonne. Er geht erleichtert schwimmen.', 11, null, { petze: 1 }], ['Bei Punkt zwölf ist {n} kurz weg gewesen. Mit offenen Augen.', -4], { dauert: 10 }],
    ['„Wohnen Sie schon oder klagen Sie noch?“', 0.45, ['Er stutzt. Er lacht. Er zerreißt die Liste. Laminiert, also symbolisch.', 13], ['Punkt fünfunddreißig ist jetzt {n}.', -8]],
    ['„Das ist nicht mein Ressort.“', 0.6, ['Damit kennt er sich aus. Er war Beamter. Er grüßt militärisch.', 9], ['„Wessen dann?“ Gute Frage.', -5]]]),
  A('stand', 'inspektor', ['rezeption', 'page', 'maitre'], null, 'Verzeihung. Wie steht es um uns?', '„Nur so ungefähr. Vier Sterne? Fünf?“ Er flüstert. Hinter ihm flüstern noch zwei.', [
    ['„Das steht im Bericht.“', null, ['Er nickt blass. Eine Minute später bekommt die Palme frisches Wasser. Sie ist aus Plastik.', 8]],
    ['Lange auf eine Lampe schauen', 0.65, ['Die Lampe wird ausgetauscht. Dann alle Lampen.', 14, null, { lampe: 1 }], ['„Die ist aus“, sagt er. – „Eben“, sagt {n}. Es war ein Rauchmelder.', -5]],
    ['„Kommt auf das Frühstück an.“', 0.6, ['Morgen stehen vier Leute am Eierkocher. Alle für eine Person.', 12, null, { ei: 1 }], ['„Welches Frühstück?“ Ein Inspektor kennt so etwas auswendig.', -5]]]),
];

// ---------- Laufzeit ----------
export const ANLIEGEN = [...KOCH, ...BADEMEISTER, ...ARZT, ...ANIMATEUR, ...INSPEKTOR];
const PAUSE = 3; // Tage, bis dasselbe Anliegen wiederkommt: Am zweiten Tag kommen die übrigen dran
export const offen = (k, x) => { const p = aktiv(k, x.rolle), z = P(k).a[x.id]; return !!p && (z == null || k.l.tag - z >= PAUSE) && (!x.wenn || k.l.ereignisse.includes(x.wenn.ereignis)); };
const wort = (t, n) => t.replaceAll('{n}', n);
const ROT = { zustand: { betrunken: -0.25, voll: -0.45, angeheitert: 0.03 } }; // ein Glas macht mutig, mehr macht Fehler
export const wurf = (k, r, p, basis) => als(k.s, p, () => k.rng() < chance({ basis: Math.max(0.05, Math.min(0.95, basis + (kann(r, p) - 0.5) * 0.5)), ...ROT }, k));
// Namen in Tagebuchzeilen einsetzen (sie stehen als Daten in der Wirkung)
const mitName = (w, n) => (w?.tagebuch ? { ...w, tagebuch: wort(w.tagebuch, n) } : w);
export function antworte(k, r, basis, gut, schlecht) { // → Text; trifft den, der die Rolle spielt
  const p = aktiv(k, r); if (!p) return 'Ihr seht gar nicht mehr aus, als arbeitet ihr hier. Er geht weiter.';
  const ok = basis == null || wurf(k, r, p, basis), [t, d, w, f] = ok ? gut : schlecht;
  for (const [key, x] of Object.entries(f || {})) setzeFolge(k, key, x);
  if (w) wirke(mitName(w, rufname(p)), fuer(k, p));
  glaube(k, r, d); if (d > 0) gelungen(k, r);
  return wort(t, rufname(p));
}
const knopf = (x, W, wenn) => { const [text, basis, gut, schlecht, { je, ...rest } = {}] = W; return { text, ...rest, ...(wenn && { wenn }), moeglich: [gut, schlecht].filter(q => q?.[2]).map(q => ({ sagt: q[0], wirkung: q[2] })) /* nur für die Prüfungen: Was hier herauskommen kann, steht sonst in der Funktion */, wirkung: k => { P(k).a[x.id] = k.l.tag; k.zt = antworte(k, x.rolle, basis, gut, schlecht); }, sagt: k => k.zt }; };
const knoepfe = x => x.wahl.flatMap(W => { const je = Object.entries(W[4]?.je || {}); return [...je.map(([p, V]) => knopf(x, V, k => aktiv(k, x.rolle) === p)), knopf(x, W, je.length ? k => !W[4].je[aktiv(k, x.rolle)] : null)]; });
export const wachen = ANLIEGEN.map(x => ({ id: R(`a-${x.id}`), nebenbei: true, name: ROLLEN[x.rolle].name, tags: x.tags, ...(x.orte && { orte: x.orte }), wenn: k => offen(k, x), r: 8, frist: 0.8, pause: 45, ruft: x.ruft,
  folge: { rede: [{ sagt: k => wort(x.sagt, rufname(aktiv(k, x.rolle) || k.s.wer)), wahl: knoepfe(x) }] } }));
export { folge };
