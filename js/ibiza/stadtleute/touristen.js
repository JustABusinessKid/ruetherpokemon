// Ibiza-Welt, Paket „stadtleute“: Touristen in erkennbaren Arten. Jede Art hat ihren Tag, ihre Sätze und eine Kleinigkeit, die man mit ihr tun kann und die
// hängen bleibt: Reisegruppe mit Kappen, Paar mit Stadtplan, Familie mit Kinderwagen, Kreuzfahrer mit Aufkleber, Rucksackreisende, die mit dem Selfie-Stab.
import { S, B, O, WEG, KREUZ, figur, sammle, wirke, hat, jeTag } from './hilfe.js';
import { R, FRAGEN } from './tag.js';
import { stiehl } from './dieb.js';

const KAPPE = S('kappe'), AUFKLEBER = S('aufkleber'), LUNCH = S('lunch'), FUEHRER = S('reisefuehrer'), BALLON = S('ballon');
const T = ['stadt-tourist'];

// ---------- Reisegruppe mit Kappen: zwei Gruppen, je eine Leiterin mit hochgehaltenem Schirm ----------
const RG = S('reisegruppe'), RL = S('reiseleiterin');
const mitlaufen = k => wirke({ kennt: [O('portal-taules'), O('placa-vila'), O('kathedralplatz')], laune: 4, sammle: sammle('reisegruppe'), merkeBei: { [RG]: { mit: '+1' } }, tagebuch: 'Bei einer Reisegruppe mitgelaufen. Drei Jahreszahlen gelernt, zwei behalten.' }, k);
const gruppeWahl = [
  { text: 'Hinten anschließen und zuhören', dauert: 15, wenn: { einmal: S('mitgelaufen') }, zeige: 'immer', sperre: 'Zweimal am Tag fällt auf. Die Leiterin zählt durch.', wirkung: { einmal: S('mitgelaufen') },
    chance: { basis: 0.45, traegt: { [KAPPE]: 0.45 }, zustand: { betrunken: -0.25 } },
    gut: { sagt: 'Niemand merkt es. „Dieses Tor ist von 1585. Bitte nicht anfassen. Bitte auch nicht fotografieren, während Sie anfassen.“ Ihr wisst jetzt, wo es hinaufgeht.', wirkung: mitlaufen },
    schlecht: { sagt: 'Die Leiterin zählt durch. „Vierundzwanzig. Ich habe dreiundzwanzig.“ Dreiundzwanzig Kappen drehen sich um. Mit Kappe wäre das nicht passiert.', wirkung: { laune: -2, merkeBei: { [RL]: { erwischt: '+1' } } } } },
  { text: 'Nach einer übrigen Kappe fragen', wenn: { nie: S('kappe-da') }, sagt: 'Einer hat zwei. „Die ist von meiner Frau. Die ist im Hotel geblieben. Die Frau.“ Eine Kappe mit dem Aufdruck „Gruppe Sonnenschein“.', wirkung: { nie: S('kappe-da'), gib: { [KAPPE]: 1 } } },
  { text: 'Viktor korrigiert eine Jahreszahl', wenn: { team: 'viktor', einmal: S('jahreszahl') }, sagt: '„1585 war die Fertigstellung. Baubeginn 1555. Das ist ein Unterschied von dreißig Jahren Lohn.“ Die Gruppe klatscht. Die Leiterin nicht.', wirkung: { einmal: S('jahreszahl'), laune: 6, merkeBei: { [RL]: { viktor: '+1' } }, sammle: sammle('reisegruppe') } },
  FRAGEN];
const reise = (id, n, hemd, vm, nm) => figur({ id, name: 'Reisegruppe', n, zusammen: true, tags: [...T, 'stadt-reisegruppe'], look: { hut: 'kappe', hemd }, sonst: 'Wir gehören zur Gruppe.', wahl: gruppeWahl,
  nah: [{ wenn: { traegt: KAPPE }, r: 3, sagt: ['Sie sind auch bei uns? Welcher Bus?', 'Nicht trödeln, die wartet nicht.'], einmal: 'tag' }, { r: 2.5, sagt: ['Entschuldigung, wir müssen hinterher.', 'Wo ist die mit dem Schirm?'], einmal: 'besuch' }],
  plausch: [['Was hat sie gesagt?', '1585.', 'Was war da?', 'Das hat sie auch gesagt.'], ['Ich muss mal.', 'Das hättest du am Bus sagen müssen.'], ['Meine Füße.', 'Noch zwei Kirchen.']],
  plan: [WEG('05:30'),
    { von: '09:30', runde: vm, takt: 22, tut: 'läuft dem Schirm der Reiseleiterin hinterher', sag: ['Wir haben vierzig Minuten für die ganze Altstadt. Dann kommt der Bus zum Keramikladen.', 'Ich weiß nicht, wo wir sind. Aber wir sind alle da.', 'Die mit dem Schirm weiß alles. Sie sagt es nur sehr schnell.'] },
    WEG('13:40'),
    { von: '17:10', runde: nm, takt: 22, tut: 'hat Freizeit bis zum Bus', sag: ['Freizeit. Vierzig Minuten. Wir stehen sicherheitshalber schon am Treffpunkt.', 'Ohne den Schirm traut sich keiner um die Ecke.'] },
    WEG('19:40')] });
const leiterin = (id, name, gruppe) => figur({ id, name, zeigName: true, tags: [...T, 'stadt-reiseleitung'], look: { hemd: '#E0634C', hut: 'stroh', hand: 'schirm', handFarbe: '#F2C94C' }, sonst: 'Bitte zusammenbleiben!',
  nah: [{ wenn: { merk: { [`${RL}.viktor`]: 1 }, team: 'viktor' }, r: 4, sagt: 'Der Herr mit den Jahreszahlen. Bitte. Nicht heute.', einmal: 'tag' }, { wenn: { merk: { [`${RL}.erwischt`]: 1 } }, r: 3, sagt: 'Ich zähle. Nur dass Sie es wissen.', einmal: 'tag' }, { r: 3, sagt: ['Gruppe Sonnenschein zu mir!', 'Bitte nicht in die Läden, wir haben einen eigenen Laden.'], einmal: 'besuch' }],
  wahl: [
    { text: 'Trinkgeld geben und mitlaufen dürfen (150 Sats)', kostet: { sats: 150 }, wenn: { einmal: S('mitgelaufen') }, dauert: 15, sagt: 'Sie steckt es ein, ohne hinzusehen. „Sie sind ab jetzt Herr und Frau Nachzügler. Hinten bleiben.“', wirkung: k => { wirke({ einmal: S('mitgelaufen'), merke: { tip: '+1' } }, k); mitlaufen(k); } },
    { text: 'Wo geht es zur Burg?', sagt: 'Durch das Portal de ses Taules, über die Plaça de Vila, dann jede Treppe, die nach oben führt. Wenn es nicht mehr höher geht, sind Sie da. Oder falsch.', wirkung: { kennt: [O('portal-taules'), O('burg')] } }],
  plan: [WEG('05:30'), { von: '09:30', mit: gruppe, tut: 'hält den Schirm hoch und zählt', sag: ['Dreiundzwanzig. Es müssen dreiundzwanzig sein. Stehen Sie still, sonst zähle ich Sie doppelt.', 'Links das Tor, rechts die Mauer, geradeaus ich. Bitte in dieser Reihenfolge schauen.'] }, WEG('13:40'),
    { von: '17:10', mit: gruppe, tut: 'wartet am Treffpunkt auf die Letzten', sag: ['Um halb acht fährt der Bus. Es fehlen immer dieselben zwei.', 'Freizeit heißt: Ich habe frei. Theoretisch.'] }, WEG('19:40')] });
const reisegruppen = [
  reise(RG, 11, '#F2C94C', ['obelisk', 'placa-constitucio', 'portal-taules', 'pati-armes', 'placa-vila', 'sa-carrossa', 'rathausplatz', 'kathedralplatz'].map(O), ['placa-constitucio', 'mercat-vell', 'hippiemarkt', 'obelisk'].map(O)), leiterin(RL, 'Reiseleiterin Montse', RG),
  reise(`${RG}-2`, 9, '#3FC1B0', ['vara-de-rey', 'placa-parc', 'placa-constitucio', 'portal-taules', 'placa-vila', 'placa-sol', 'kathedralplatz', 'burg'].map(O), ['vara-de-rey', 'placa-parc', 'vara-de-rey', 'bushalt'].map(O)), leiterin(`${RL}-2`, 'Reiseleiter Gerd', `${RG}-2`)];

// ---------- Paar mit Stadtplan: acht Paare, jedes dreht den Plan anders herum ----------
const PA = S('paar');
const paarWahl = [
  { text: 'Den Weg erklären', dauert: 4, wenn: { einmal: S('weg-erklaert') }, zeige: 'immer', sperre: 'Einem Paar am Tag den Weg erklären reicht. Die Verantwortung.', wirkung: { einmal: S('weg-erklaert') }, chance: { basis: 0.5, zustand: { betrunken: -0.3, voll: -0.4 } },
    gut: { sagt: 'Ihr zeigt. Sie nicken. Sie gehen los, und zwar richtig. „Danke! Hier, für ein Eis.“', wirkung: { sats: 80, laune: 3, merkeBei: { [PA]: { gut: '+1' } }, sammle: sammle('paar') } },
    schlecht: { sagt: 'Ihr zeigt mit großer Sicherheit in eine Richtung. Sie gehen los. Ihr seht ihnen nach. Dann seht ihr auf das Straßenschild.', wirkung: { merkeBei: { [PA]: { falsch: '+1' } }, laune: -1, sammle: sammle('paar') } } },
  { text: 'Micha dreht den Plan richtig herum', wenn: { team: 'micha', einmal: S('plan-gedreht') }, sagt: 'Er dreht ihn um 180 Grad. Dann um 90 zurück. „Der Plan ist von 2009. Die Gassen stimmen, nur die Richtung nicht.“ Sie finden es. Zum ersten Mal heute.', wirkung: { einmal: S('plan-gedreht'), laune: 4, sats: 50, merkeBei: { [PA]: { gut: '+1' } }, sammle: sammle('paar') } },
  FRAGEN];
const paar = (nr, vm, ab) => figur({ id: nr ? `${PA}-${nr + 1}` : PA, name: 'Paar mit Stadtplan', n: 2, zusammen: true, tags: [...T, 'stadt-paar'], look: { hand: 'zeitung', handFarbe: '#F4E8C8', hut: nr % 2 ? 'stroh' : undefined }, sonst: 'Wir sind hier. Nein, hier.', wahl: paarWahl,
  vor: [{ id: 'falsch', wenn: { merk: { [`${PA}.falsch`]: 1 } }, einmal: 'tag', sagt: 'Sie! Sie haben uns vorhin den Weg erklärt. Wir waren an einer Mülltonne mit Aussicht. Eine Stunde.', wahl: [
    { text: 'Ein Eis ausgeben (200 Sats)', kostet: { sats: 200 }, sagt: 'Zwei Kugeln Versöhnung. „Aber den Weg fragen wir jetzt jemand anderen.“', wirkung: { merkeBei: { [PA]: { falsch: 0, gut: '+1' } }, laune: 2 } },
    { text: 'Das war ein Geheimtipp.', chance: { kunst: 'bluff', basis: 0.35 }, gut: { sagt: '„Die Mülltonne mit Aussicht?“ Sie sehen sich an. „Es war eigentlich ganz schön da.“ Sie tragen es in ihren Reiseführer ein.', wirkung: { merkeBei: { [PA]: { falsch: 0 } }, laune: 5 } }, schlecht: { sagt: 'Sie falten den Plan sehr langsam zusammen. Das ist bei diesem Plan eine Drohung.', wirkung: { laune: -3 } } }] }],
  nah: [{ wenn: { merk: { [`${PA}.gut`]: 2 } }, r: 3, sagt: 'Die Leute, die sich auskennen! Wo ist noch mal …', einmal: 'tag' }, { r: 2.5, sagt: ['Entschuldigung, wo sind wir?', 'Laut Plan stehen wir im Wasser.'], einmal: 'besuch' }],
  plausch: [['Wir sind hier.', 'Da ist Wasser.', 'Dann sind wir da.', 'Da ist auch Wasser.'], ['Dreh ihn mal um.', 'Dann steht die Schrift auf dem Kopf.', 'Aber die Burg ist oben.'], ['Frag doch jemanden.', 'Ich frage niemanden. Ich habe einen Plan.']],
  plan: [WEG('05:30'),
    { von: ab, runde: vm, takt: 25, tut: 'sucht auf dem Stadtplan, wo es ist', sag: ['Laut Plan ist hier ein Brunnen. Das hier ist eine Apotheke.', 'Wir suchen die Kathedrale. Man sieht sie von überall. Nur hin kommt man nicht.', 'Der Plan war im Hotel umsonst. Jetzt wissen wir, warum.'] },
    { von: '14:00', ort: O('placa-parc'), platz: 'sitz', voll: { ort: O('vara-de-rey') }, teil: 0.25, tut: 'sitzt in der Siesta auf einer Bank und faltet den Plan', sag: 'Alles zu. Auf dem Plan steht davon nichts. Auf dem Plan steht überhaupt wenig.' }, WEG('14:00'),
    { von: '17:30', runde: [...vm].reverse(), takt: 25, tut: 'sucht ein Lokal, das auf dem Plan steht', sag: ['Das Lokal gibt es seit 2011 nicht mehr. Sagt der Mann, der jetzt dort Handyhüllen verkauft.', 'Wir essen einfach da, wo Licht ist.'] },
    WEG('23:20')] });
const PAAR_WEGE = [[R.marina, '10:00'], [R.tor, '10:10'], [R.oben, '10:30'], [R.kai, '09:50'], [R.west, '10:20'], [R.ost, '10:40'], [R.aussicht, '11:00'], [R.markt, '09:40']];
const paare = PAAR_WEGE.map(([w, ab], i) => paar(i, w, ab));

// ---------- Familie mit Kinderwagen: fünf Familien, der Wagen fährt als eigene Figur mit ----------
const FA = S('familie');
const famWahl = [
  { text: 'Den Kinderwagen die Stufen hochtragen', dauert: 8, wenn: { einmal: S('wagen-getragen') }, zeige: 'immer', sperre: 'Ein Kinderwagen am Tag. Der Rücken hat mitgezählt.', sagt: 'Vierzig Stufen, ein Wagen, ein Kind, das dabei die ganze Zeit zusieht wie ein Prüfer. Oben drückt es euch seinen Luftballon in die Hand. Geschenkt ist geschenkt.', wirkung: { einmal: S('wagen-getragen'), erholung: -5, laune: 6, gib: { [BALLON]: 1 }, merkeBei: { [FA]: { hilfe: '+1' } }, sammle: sammle('familie'), tagebuch: 'Einen Kinderwagen durch Dalt Vila getragen. Bezahlt wurde mit einem Luftballon.' } },
  { text: 'Hildegard nimmt das Kind', wenn: { team: 'hildegard', einmal: S('kind-genommen') }, dauert: 5, sagt: 'Sie hat es auf dem Arm, bevor jemand fragt. Es hört sofort auf zu schreien. Sie gibt es erst zurück, als es etwas gegessen hat. Die Eltern sehen aus wie nach einer Woche Urlaub.', wirkung: { einmal: S('kind-genommen'), laune: 6, ruf: { familie: 1 }, merkeBei: { [FA]: { hilfe: '+1' } }, sammle: sammle('familie') } },
  FRAGEN];
const familie = (nr, weg) => {
  const id = nr ? `${FA}-${nr + 1}` : FA;
  return [figur({ id, name: 'Familie mit Kinderwagen', n: 3, zusammen: true, tags: [...T, 'stadt-familie'], look: {}, sonst: 'Gleich gibt es Eis. Gleich.', wahl: famWahl,
    nah: [{ wenn: { merk: { [`${FA}.hilfe`]: 1 } }, r: 3, sagt: ['Die Träger! Kinder, sagt Hallo.', 'Sie schickt der Himmel. Da vorn ist wieder eine Treppe.'], einmal: 'tag' }, { wenn: { hat: BALLON }, r: 3, sagt: 'Guck mal, die haben auch einen Ballon!', einmal: 'tag' }, { r: 2.5, sagt: ['Vorsicht, Wagen!', 'Nicht anfassen. Nein, das auch nicht.'], einmal: 'besuch' }],
    plausch: [['Ich will Eis.', 'Nach der Kirche.', 'Ich will keine Kirche.', 'Ich auch nicht.'], ['Wer hat gesagt, die Altstadt geht mit Kinderwagen?', 'Das Internet.'], ['Trag du mal.', 'Ich trage seit Montag.']],
    plan: [WEG('05:30'),
      { von: '09:40', runde: weg, takt: 25, tut: 'schiebt den Kinderwagen über das Pflaster', sag: ['Kopfsteinpflaster. Die Kleine schläft davon ein. Die Räder nicht.', 'Im Reiseführer stand „malerische Treppen“. Das ist kein Lob, das ist eine Warnung.', 'Wir machen alle zehn Minuten Pause. Die Kinder bestimmen, wann zehn Minuten um sind.'] },
      WEG('13:30'),
      { von: '17:30', runde: [O('hippiemarkt'), O('lokal-05'), O('kai-west'), O('obelisk'), O('placa-parc'), O('lokal-13')], takt: 25, tut: 'sucht abends ein Eis und einen Hochstuhl', sag: ['Um neun essen die hier erst. Um neun liegen meine im Koma.', 'Ein Eis kostet hier, was zu Hause ein Kind kostet. Pro Monat.'] },
      WEG('21:40')] }),
  { id: `${id}-wagen`, name: 'Kinderwagen', bild: B('kinderwagen'), nachts: true, tags: [...T], tag: [WEG('05:30'), { von: '09:40', mit: id, tut: 'wird geschoben' }, WEG('13:30'), { von: '17:30', mit: id, tut: 'wird geschoben' }, WEG('21:40')],
    rede: [{ sagt: ['Im Wagen: ein Kind, ein Hase, drei Brezeln und eine Sandale, die niemandem gehört.', 'Das Kind sieht euch an. Es hat eine Meinung, sagt sie aber nicht.'], wahl: [{ text: 'Winken', wirkung: { laune: 1 }, sagt: 'Es winkt nicht zurück. Es merkt es sich.' }] }] }];
};
const familien = [[...R.kai, O('placa-constitucio')], R.tor, R.west, R.marina, [...R.markt, O('portal-taules'), O('placa-vila')]].flatMap((w, i) => familie(i, w));

// ---------- Kreuzfahrer mit Aufkleber: nur an Kreuzfahrttagen, vier Gruppen, jede mit Nummer ----------
const KF = S('kreuzfahrer'), AN_LAND = { ereignis: KREUZ };
const kreuzWahl = [
  { text: 'Einen Aufkleber abstauben', wenn: { einmal: S('aufkleber-heute') }, zeige: 'immer', sperre: 'Heute klebt schon einer. Mehr als eine Nummer kann man nicht sein.', wirkung: { einmal: S('aufkleber-heute') }, chance: { kunst: 'bluff', basis: 0.55 },
    gut: { sagt: '„Meiner ist abgefallen.“ „Ach je. Hier, ich hab den von meinem Mann. Der ist an Bord geblieben. Wegen dem Buffet.“ Ihr seid jetzt Gruppe 7.', wirkung: { gib: { [AUFKLEBER]: 1 }, sammle: sammle('kreuzfahrer') } },
    schlecht: { sagt: '„Welches Deck?“ Ihr sagt eine Zahl. Es gibt dieses Deck nicht. Es gibt nicht einmal annähernd so viele Decks.', wirkung: { laune: -2 } } },
  { text: 'Christian fragt nach dem Kabinenpreis', wenn: { team: 'christian', einmal: S('kabine') }, sagt: '„Was kostet das pro Nacht? In Sats?“ Sie sagen es in Euro. Er rechnet um. Er rechnet noch einmal. „Dafür kriege ich ein halbes Prozent von einem Schiff. Aber nur vom Rettungsboot.“', wirkung: { einmal: S('kabine'), laune: 4 } },
  FRAGEN];
const kreuz = (nr, weg) => figur({ id: nr ? `${KF}-${nr + 1}` : KF, name: `Kreuzfahrer, Gruppe ${[7, 12, 19, 23][nr]}`, n: 20, zusammen: true, tags: [...T, 'stadt-kreuzfahrer'], look: { hut: 'kappe', hemd: '#FFFFFF', hand: 'kamera' }, sonst: 'Wir müssen um halb fünf an Bord sein.', wahl: kreuzWahl,
  nah: [{ wenn: { hat: AUFKLEBER, zeit: ['15:30', '17:00'] }, r: 5, kommt: true, sagt: 'Gruppe 7! Sie da! Zum Schiff, wir legen ab!', einmal: 'besuch' }, { wenn: { hat: AUFKLEBER }, r: 3, sagt: ['Auch Gruppe 7? Wo ist denn Ihr Namensschild?', 'Waren Sie gestern beim Kapitänsdinner? Ich erinnere mich nicht an Sie. Aber ich erinnere mich an wenig.'], einmal: 'tag' }, { r: 2.5, sagt: ['Ist das hier schon Dalt Vila?', 'Wir haben sechs Stunden.'], einmal: 'besuch' }],
  plausch: [['Wie heißt die Insel?', 'Die von gestern oder die von heute?'], ['Um halb fünf alle an Bord.', 'Und wenn nicht?', 'Dann winken wir.'], ['Ich hab das Buffet an Bord schon bezahlt.', 'Dann iss hier nichts.', 'Ich guck ja nur.']],
  plan: [WEG('05:30'),
    { von: '09:10', runde: weg, takt: 18, wenn: AN_LAND, tut: 'läuft mit Aufkleber und Nummer durch die Stadt', sag: ['Wir sind Gruppe sieben. Gruppe sechs ist schon oben. Gruppe acht hat sich verlaufen. Sagt Gruppe neun.', 'Sechs Stunden Landgang. Abzüglich Anstehen, Zählen und Toilette sind es zwei.', 'Das Mittagessen an Bord ist inklusive. Deshalb essen wir hier nichts. Deshalb haben wir Hunger.'] }, WEG('09:10'),
    { von: '15:40', ort: O('faehrterminal'), wenn: AN_LAND, tut: 'wartet am Terminal auf das Boot zum Schiff', sag: ['Alle da? Es fehlt immer einer. Bei uns ist es Herbert.', 'Schöne Stadt. Wie hieß sie?'] }, WEG('15:40'),
    WEG('17:00')] });
const kreuzfahrer = [[...R.kai.slice(0, 4), ...R.tor], [...R.marina.slice(0, 9), ...R.tor.slice(0, 4)], [...R.tor, ...R.oben], [...R.west, ...R.markt]].map((w, i) => kreuz(i, w));
const lunchPunkt = { id: S('lunchpakete'), ort: O('faehrterminal'), platz: 'schlange', name: 'Lunchpakete vom Schiff', zeichen: 'teller', ohneMerk: true, wenn: { ereignis: KREUZ, zeit: ['11:30', '15:30'] },
  rede: [{ sagt: 'Ein Klapptisch, eine Kühlbox, ein Mann mit Liste. „Lunchpakete nur für Gäste des Schiffs. Gruppe?“', wahl: [
    { text: '„Gruppe 7.“ (Aufkleber zeigen)', wenn: [{ hat: AUFKLEBER }, { einmal: S('lunch-heute') }], zeige: 'immer', sperre: 'Ohne Aufkleber gibt es nichts. Mit Aufkleber einmal am Tag. Kreuzfahrer verschenken ihre manchmal.', sagt: 'Er hakt Gruppe 7 ab. Zum dritten Mal heute. Er sieht kurz auf, dann wieder weg. In der Stadt ist sonst nichts umsonst.', wirkung: { einmal: S('lunch-heute'), gib: { [LUNCH]: 1 }, sammle: sammle('lunch'), tagebuch: 'Mit einem fremden Aufkleber ein Lunchpaket vom Kreuzfahrtschiff geholt. Das einzige Gratisessen der Stadt.' } },
    { text: 'Ramona rechnet ihm die Liste nach', wenn: { team: 'ramona', einmal: S('liste') }, sagt: '„Gruppe 7 hat laut Ihrer Liste 31 Pakete geholt und 16 Leute.“ Er schwitzt. Er gibt euch eins, damit ihr geht.', wirkung: { einmal: S('liste'), gib: { [LUNCH]: 1 }, laune: 3 } },
    { text: 'Weitergehen' }] }] };

// ---------- Rucksackreisende: wenig Geld, viel Zeit, wissen alles, was nichts kostet ----------
const RU = S('rucksack');
const TIPPS = [['es-soto', 'Außen um die Mauer herum führt ein Trampelpfad. Unten am Hang ist ein Loch in der Mauer: eine Treppe direkt unter die Burg. Kein Mensch. Keine Kasse.'], ['mole', 'Ganz vorn auf der Mole, beim Leuchtfeuer. Da kostet der Sonnenuntergang nichts, und keiner verkauft dir was.'], ['bastion-santa-llucia', 'Auf dem Bollwerk über Sa Penya stehen Kanonen und sonst niemand. Abends hört man von da alle Bars gleichzeitig. Gratis.'], ['fischerkai', 'Morgens um sieben am Fischerkai. Was die Katzen nicht wollen, geben sie billig ab.'], ['placa-sol', 'Plaça del Sol, oben am zweiten Tor. Der einzige Platz mit Aussicht, auf dem ein Wasser kein Vermögen kostet.']];
const rucksack = (nr, weg) => figur({ id: nr ? `${RU}-${nr + 1}` : RU, name: 'Rucksackreisende', n: 2, zusammen: true, tags: [...T, 'stadt-rucksack'], look: { hemd: '#3CA050', hand: 'tasche', handFarbe: '#8A6A45', kurz: true }, sonst: 'Hast du Feuer? Oder ein Brötchen?',
  wahl: [
    { text: 'Ein Dosenbier abgeben', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Ohne Dosenbier wird das hier kein Gespräch.', kostet: { dosenbier: 1 },
      sagt: k => `Sie teilen es sich. Dann: „${TIPPS[jeTag(k, 'tipp', TIPPS.length)][1]}“`, wirkung: k => { const t = TIPPS[jeTag(k, 'tipp', TIPPS.length)]; wirke({ kennt: O(t[0]), merkeBei: { [RU]: { bier: '+1' } }, sammle: sammle('rucksack') }, k); if (!hat(k.s, FUEHRER) && (k.s.merk[RU]?.bier || 0) >= 2) wirke({ gib: { [FUEHRER]: 1 }, sagt: 'Beim zweiten Bier schenken sie euch ihren Reiseführer. „Wir kennen ihn auswendig. Die Hälfte stimmt nicht mehr, aber die andere Hälfte kostet nichts.“' }, k); } },
    { text: 'Ramona rechnet nach, was die am Tag ausgeben', wenn: { team: 'ramona', einmal: S('budget') }, sagt: '„Elf Euro am Tag. Zu zweit.“ Sie rechnet es dreimal. Es ist weniger als euer Frühstück gekostet hätte, wenn es etwas kosten würde. Sie ist erschüttert und will die Liste haben.', wirkung: { einmal: S('budget'), laune: 3, sammle: sammle('rucksack') } },
    FRAGEN],
  nah: [{ wenn: { hat: 'dosenbier', merk: { [`${RU}.bier`]: 1 } }, r: 4, sagt: 'Die mit dem Bier! Setzt euch!', einmal: 'tag' }, { r: 2.5, sagt: ['Habt ihr vielleicht einen Euro?', 'Wisst ihr, wo man hier umsonst duschen kann?'], einmal: 'besuch' }],
  plausch: [['Wie viel haben wir noch?', 'Elf.', 'Euro?', 'Tage.'], ['Im Hostel kostet das Wasser extra.', 'Welches Wasser?', 'Alles Wasser.']],
  plan: [WEG('05:30'),
    { von: '08:00', runde: weg, takt: 30, tut: 'sitzt mit dem Rucksack auf dem Boden', sag: ['Wir sind seit Mai unterwegs. Geld ist seit Juni keins mehr da. Es geht trotzdem.', 'Die Insel ist teuer, wenn man was will. Wir wollen nichts. Das ist der Trick.', 'Wir schlafen am Strand. Bis einer mit Taschenlampe kommt. Dann schlafen wir an einem anderen Strand.'] },
    { von: '14:00', ort: O('placa-parc'), tut: 'schläft die Siesta im Schatten durch', sag: 'Pst. Er schläft. Ich bewache den Rucksack. Eigentlich schlafe ich auch.' },
    { von: '17:00', runde: [...weg].reverse(), takt: 30, tut: 'sitzt mit dem Rucksack auf dem Boden', sag: ['Abends machen wir Musik am Kai. Also er. Ich halte den Hut.', 'Wenn die Streife kommt, sind wir Touristen. Wenn der Kellner kommt, sind wir Einheimische.'] },
    { von: '22:00', ort: O('mole'), tut: 'liegt auf der Mole und schaut in die Sterne', sag: 'Das ist unser Zimmer. Meerblick, Frühstück nicht inklusive.' },
    WEG('02:00')] });
const rucksaecke = [[O('placa-parc'), O('vara-de-rey'), O('obelisk')], [O('placa-riba'), O('kai-ost'), O('mole')], [O('placa-constitucio'), O('portal-taules'), O('placa-sol')], [O('kathedralplatz'), O('bastion-santa-llucia'), O('rathausplatz')], [O('fischerkai'), O('kai-west'), O('hippiemarkt')]].map((w, i) => rucksack(i, w));

// ---------- Die mit dem Selfie-Stab: an jeder Aussicht eine, immer mit dem Rücken zur Sache ----------
const SE = S('selfie');
const selfie = figur({ id: SE, name: 'Die mit dem Selfie-Stab', n: 9, verteilt: true, versatz: 15, tags: [...T, 'stadt-selfie'], look: { hand: 'handy', brille: true, hemd: '#F28FB0' }, sonst: 'Moment. Noch eins.',
  wahl: [
    { text: 'Ein Foto für sie machen', dauert: 3, wenn: { einmal: S('foto-gemacht') }, zeige: 'immer', sperre: 'Sie hat für heute genug von euren Fotos.', wirkung: k => { wirke({ einmal: S('foto-gemacht') }, k); stiehl(k, { p: 0.35 }); }, chance: { basis: 0.5, kunst: 'technik', zustand: { betrunken: -0.3 } },
      gut: { sagt: 'Sie sieht es an. Sie sieht es lange an. „Okay. Das ist es. Das ist DAS Foto.“ Sie drückt euch etwas in die Hand.', wirkung: { sats: 100, merke: { foto: '+1' }, sammle: sammle('selfie') } },
      schlecht: { sagt: 'Auf dem Bild: ein Daumen, ein halbes Ohr, im Hintergrund scharf eine Mülltonne. „Danke“, sagt sie. Es klingt nicht so.', wirkung: { laune: -1, merke: { daumen: '+1' }, sammle: sammle('selfie') } } },
    { text: 'Im richtigen Moment durchs Bild laufen', wenn: { einmal: S('durchs-bild') }, sagt: 'Dreiundvierzig Versuche hatte sie schon. Der vierundvierzigste hat jetzt euch im Hintergrund. Winkend.', wirkung: { einmal: S('durchs-bild'), laune: 5, merke: { bombe: '+1' }, zaehle: S('fotobombe'), sammle: sammle('selfie') } },
    { text: 'Hildegard zupft ihr den Kragen zurecht', wenn: { team: 'hildegard', einmal: S('kragen') }, sagt: '„So geht man nicht auf ein Foto, Kind.“ Kragen, Haare, Träger. Das nächste Bild ist das erste, auf dem sie aussieht wie jemand mit Großmutter.', wirkung: { einmal: S('kragen'), laune: 4, merke: { foto: '+1' } } }],
  nah: [{ wenn: { merk: { bombe: 2 } }, r: 4, sagt: 'Nicht. Schon. Wieder. Ihr.', einmal: 'tag' }, { wenn: { merk: { foto: 1 } }, r: 3, sagt: 'Meine Fotografen! Könnt ihr noch mal? Von oben?', einmal: 'tag' }, { r: 2.2, sagt: ['Achtung, Sie stehen im Bild.', 'Kannst du mal kurz? Nur eins. Also zehn.'], einmal: 'besuch' }],
  plan: [WEG('05:30'),
    { von: '09:30', runde: ['obelisk', 'portal-taules', 'bastion-santa-llucia', 'kathedralplatz', 'bastion-sant-bernat', 'rathausplatz', 'mauergang', 'placa-vila', 'mole'].map(O), takt: 30, tut: 'fotografiert sich vor der Aussicht', sag: ['Die Burg ist hinter mir, oder? Ich sehe sie nicht. Ich sehe ja mich.', 'Das Licht ist falsch. Wir warten, bis die Sonne da drüben steht. Dauert nur drei Stunden.', 'Ich war jetzt überall. Ich habe nichts davon gesehen, aber ich habe es.'] },
    WEG('14:00'),
    { von: '17:30', runde: ['bastion-santa-llucia', 'kathedralplatz', 'es-revelli', 'bastion-sant-joan', 'mauergang', 'bastion-sant-bernat', 'kai-west', 'mole', 'obelisk'].map(O), takt: 30, tut: 'wartet auf das Licht kurz vor Sonnenuntergang', sag: ['Goldene Stunde. Die dauert zwanzig Minuten und ich brauche vierzig.', 'Könnt ihr da weggehen? Nein, ihr seid gut. Bleibt. Nein, geht.'] },
    WEG('21:40')] });

export default {
  figuren: [...reisegruppen, ...paare, ...familien, ...kreuzfahrer, ...rucksaecke, selfie],
  punkte: [lunchPunkt],
  dinge: {
    [KAPPE]: { name: 'Kappe „Gruppe Sonnenschein“', text: 'Mit Kappe gehört man dazu. Reisegruppen zählen dann falsch, und zwar zu euren Gunsten.', platz: 'kopf', tags: ['sonnenschutz', 'souvenir'], schutz: { sonne: 0.5 }, zeichne: { form: 'kappe', farbe: '#F2C94C' }, bild: B('d-kappe') },
    [AUFKLEBER]: { name: 'Aufkleber „Gruppe 7“', text: 'Vom Kreuzfahrtschiff. Am Fährterminal gibt es damit mittags ein Lunchpaket. Ab halb vier will man euch an Bord bringen.', bild: B('d-aufkleber') },
    [LUNCH]: { name: 'Lunchpaket vom Schiff', text: 'Ein Sandwich, ein Apfel, ein Saft, eine Serviette mit Anker. Das einzige Essen der Stadt, das nichts kostet.', stapel: 3, bild: B('d-lunch'), benutzen: { wirkung: { satt: 32, laune: 3 }, sagt: 'Das Sandwich schmeckt nach Schiff. Aber es war umsonst, und das schmeckt man auch.' } },
    [FUEHRER]: { name: 'Zerlesener Reiseführer', text: 'Von Rucksackreisenden. Jede Seite hat einen Tipp am Rand, mit Kugelschreiber: was nichts kostet.', bild: B('d-fuehrer'), benutzen: { bleibt: true, wenn: { einmal: S('gelesen') }, sperre: 'Eine Seite am Tag. Mehr Geheimtipps verträgt keiner.', wirkung: k => { const t = TIPPS[(jeTag(k, 'tipp', TIPPS.length) + 1 + (k.s.zaehler[S('gelesen')] || 0)) % TIPPS.length]; wirke({ einmal: S('gelesen'), zaehle: S('gelesen'), kennt: O(t[0]), sagt: `Am Rand steht: „${t[1]}“` }, k); } } },
    [BALLON]: { name: 'Luftballon', text: 'Rot, an einer Schnur, von einem Kind verliehen bekommen. In der Hand getragen sieht man mit ihm harmlos aus.', platz: 'hand', tags: ['souvenir'], zeichne: { form: 'ball', farbe: '#E0634C' }, bild: B('d-ballon') },
  },
  daten: [{ kennt: [O('portal-taules'), O('placa-vila'), O('kathedralplatz'), ...TIPPS.map(t => O(t[0]))], gib: { [FUEHRER]: 1 }, sammle: sammle('reisegruppe') }],
};
export { KAPPE, AUFKLEBER, BALLON };
