// Ibiza-Welt, Paket „coup“: was bleibt. Die Beute (Kassette, goldene Bändchen) und wohin damit, drei Tage Gerede mit falschen Verdächtigen, und nach vier Tagen
// steht etwas Neues im Tresor: die Goldene Ananas, am hellen Tag, als Tresorwartung. Danach steht der Tresor offen, mit einem Pausenbrot.
import { hat, wirke, traegt, als } from '../kern.js';
import { C, KASSETTE, BAND, SCHRITT, schritt, tageDanach, freund, fremd } from './hilfen.js';
import { besetzt } from './rollen.js';

const AUFTRAG = C('auftrag'), ECHT = C('ananas-echt'), PAPIER = C('goldpapier'), ANANAS = C('ananas'), SPUR = C('spur'), GOLD = C('gold');
export const GRUND2 = 'Die Goldene Ananas';
const heiss = k => schritt(k) === 4 && tageDanach(k) >= 1 && tageDanach(k) <= 3;

// ---------- Wen man verdächtigt (nie die, die es waren) ----------
const VERDACHT = {
  englaender: { wer: 'einen Engländer mit Handtuch', bild: 'ein Handtuch mit Sonnenbrand. Darunter haben schon drei Engländer „Yes, me“ geschrieben' },
  moshe: { wer: 'den Herrn mit den Ferienwohnrechten', bild: 'einen lächelnden Herrn im schwarzen Hemd. Unten hängt ein Abreißzettel mit Telefonnummer, von ihm selbst' },
  kraemer: { wer: 'jemanden mit Husten und sehr gutem Benehmen', bild: 'ein Hustenbonbon. Es trägt eine Perlenkette' },
  tourist: { wer: 'einen Touristen, der glaubt, er sei in Palma', bild: 'einen Stadtplan mit Beinen' },
  haus: { wer: 'einen vom Haus, der sich auskennt', bild: 'einen Schnurrbart mit Taschenlampe. Señor Ortega hat „Das bin ich nicht“ danebengeschrieben' },
  direktor: { wer: 'den Direktor. Er hat kein Alibi und geht nicht ans Telefon', bild: 'einen leeren Bürostuhl. Bis Januar nicht zu sprechen' },
};
const verdacht = k => VERDACHT[k.s.flags[SPUR]] ? k.s.flags[SPUR] : 'haus', V = k => VERDACHT[verdacht(k)];
// Was die Leute in jener Nacht noch gesehen haben: aus der Rollenverteilung
const ZEUGEN = { hildegard: 'eine Dame, die sich nachts um halb zwei über ein Kissen beschwert hat', christian: 'einen Herrn, der jemandem am Telefon „plus 70 Prozent“ versprach', viktor: 'einen Mann von zwei Metern zehn, laut Antrag', micha: 'ein Blinken vor der Lobby, vermutlich ein Schiff', ramona: 'eine Frau mit elf Stadtplänen', moshe: 'eine sehr günstige Armbanduhr' };
const aushang = k => `„Wer kennt diese Person?“ Das Phantombild zeigt ${V(k).bild}. ${besetzt(k, 'ablenkung') ? `Zeugen erinnern sich außerdem an ${ZEUGEN[besetzt(k, 'ablenkung')]}. ` : ''}${k.s.flags[C('film')] ? 'Daneben ein Kamerabild: sehr unscharf, von hinten, mit Bierdeckel. ' : ''}${k.s.zaehler[C('steckt')] ? 'Und eine Skizze von zwei Beinen, die aus einem Speiseaufzug ragen. ' : ''}Belohnung: ein Abendessen im First.`;
const neuerVerdacht = (id, sagt, w = {}) => ({ wirkung: { flag: { [SPUR]: id }, einmal: C('hinweis'), zaehle: C('hinweis'), ...w }, sagt });

export const punkte = [
  { id: C('aushang'), karte: 'lobby-palace', at: [34, 17], name: 'Aushang: Gesucht!', zeichen: 'ausruf', wenn: heiss, ohneMerk: true, rede: [{ sagt: aushang, wahl: [
    { text: 'Einen Schnurrbart dazumalen', wenn: { einmal: C('bart') }, sagt: 'Jetzt sieht es aus wie jeder zweite Kellner. Vier werden heute befragt.', wirkung: { einmal: C('bart'), laune: 6, tagebuch: 'Dem Phantombild einen Schnurrbart gemalt.' } },
    { text: 'Selbst einen Hinweis hinterlassen', wenn: { einmal: C('hinweis') }, weiter: 'hinweis' }, { text: 'Unauffällig weitergehen.' }] },
  { id: 'hinweis', nur: true, sagt: 'Ein Kasten, ein Stift, ein Zettel: „Ich habe gesehen, wie …“', wahl: [
    { text: '„… ein Engländer etwas reserviert hat.“', ...neuerVerdacht('englaender', 'Das glaubt man sofort.', { ruf: { englaender: -2 } }) },
    { text: '„… jemand in der Lobby zu günstig verkauft hat.“', ...neuerVerdacht('moshe', 'Drei andere haben dasselbe geschrieben. Moshe war einer davon.') },
    { text: '„… der Direktor es selbst war.“', ...neuerVerdacht('direktor', 'Man wird ihn fragen. Im Januar.', { ruf: { personal: 3 } }) }, { text: 'Doch nichts.' }] }] },
  // zweite Beute
  { id: C('auftragsbuch'), karte: 'personal', at: [32, 8], name: 'Auftragsbuch der Haustechnik', zeichen: 'lupe', wenn: k => schritt(k) === 5 && !hat(k.s, AUFTRAG), ohneMerk: true, rede: [{ sagt: 'Durchschläge in Rosa. Die letzte Seite ist leer, aber schon unterschrieben. Rafa denkt voraus.', wahl: [{ text: 'Die Seite herausreißen und „Tresorwartung“ eintragen', sagt: 'In Druckbuchstaben. Das wirkt technisch.', wirkung: { gib: { [AUFTRAG]: 1 }, dauert: 3, tat: { was: 'Wartungsauftrag gefälscht', schwere: 6 } } }, { text: 'Zuklappen.' }] }] },
  { id: C('obstkiste'), karte: 'personal', at: [36, 20], name: 'Obstkiste', zeichen: 'hand', wenn: k => schritt(k) === 5 && !hat(k.s, ECHT), ohneMerk: true, rede: [{ sagt: 'Melonen, Mangos, eine Ananas. Auf dem Aufkleber: 1200 Gramm.', wahl: [{ text: 'Die Ananas nehmen', sagt: 'Sie pikst. Sie ist echt.', wirkung: { gib: { [ECHT]: 1 }, tat: { was: 'Ananas geklaut', schwere: 3 } } }, { text: 'Liegen lassen.' }] }] },
];

// ---------- Tresor nach dem ersten Mal (hängt an tresorRede, nacht.js) ----------
const bereit = k => hat(k.s, AUFTRAG) && hat(k.s, ECHT) && hat(k.s, PAPIER) && k.team.some(p => als(k.s, p, () => traegt(k.s, { tag: 'kittel' })));
const tausch = { nimm: { [AUFTRAG]: 1, [ECHT]: 1, [PAPIER]: 1 }, gib: { [ANANAS]: 1 }, trage: ANANAS, tat: { was: GRUND2, schwere: 40 }, dauert: 3 };
const ruhig = k => k.s.einmal[C('eile')] !== k.l.tag;
export function erfolg2(k) { if (schritt(k) !== 5 || !hat(k.s, ANANAS)) return; wirke({ flag: { [SCHRITT]: 6, [C('tag')]: k.l.tag }, zaehle: C('gelungen'), laune: 15, ton: 'win', effekt: { art: 'jubelt', gruppe: true }, sagt: 'Die Goldene Ananas gehört euch. Im Tresor steht jetzt Obst.', tagebuch: 'Die Goldene Ananas gegen eine echte getauscht. Bis jemand Hunger bekommt, merkt das keiner.' }, k); }
const flucht2 = k => wirke({ jagd: { von: ['security', 'entdecken-ortega', 'personal'], n: 2, sek: 36, ruft: 'Die Ananas! Halt!', grund: GRUND2, entkommen: erfolg2 } }, k);
const gewicht = (t, richtig, sagt) => ({ text: t, sagt, wirkung: [{ wirkung: tausch }, { wirkung: richtig ? k => (ruhig(k) ? erfolg2(k) : flucht2(k)) : flucht2 }] });
export const tresorDanach = [
  { wenn: k => schritt(k) === 4, sagt: 'Neues Schloss, neue Kette, neuer Zettel: „Ab jetzt wirklich geheim.“ Drinnen ist nichts. Das hängt nur nirgends. In ein paar Tagen kommt bestimmt wieder etwas hinein.', wahl: [{ text: 'Anerkennend nicken.' }] },
  { wenn: k => schritt(k) === 5 && !(k.l.min >= 540 && k.l.min < 1080), sagt: 'Das neue Schloss hat eine Schaltuhr: „Bürozeiten 09:00 bis 18:00.“ Nach dem letzten Mal öffnet es nachts gar nicht mehr. Dann eben am Tag.' },
  { wenn: k => schritt(k) === 5 && !bereit(k), sagt: 'Hinter Panzerglas: die Goldene Ananas. Auf dem Tresor steht: „Öffnen nur durch die Wartung.“ Es fehlt also etwas: ein Wartungsauftrag, der Kittel (angezogen), eine echte Ananas oder Goldpapier. Auf dem Bierdeckel steht, woher.' },
  { wenn: k => schritt(k) === 5, sagt: 'Ihr zeigt dem Tresor den Auftrag. Er ist beeindruckt. Da klingelt das Telefon auf dem Schreibtisch. „Rezeption. Wer ist da bitte am Tresor?“', wahl: [
    { text: '„Tresorwartung. Steht im Auftrag.“', chance: { kunst: 'bluff', basis: 0.55, zustand: { betrunken: -0.3, voll: -0.5 } }, gut: { sagt: '„Ach, dass da mal einer kommt.“ Aufgelegt.', weiter: 'waage' }, schlecht: { sagt: '„Ich schicke Ihnen jemanden zum Helfen.“ Das ist freundlich gemeint und sehr schlecht. Beeilung!', wirkung: { einmal: C('eile') }, weiter: 'waage' } },
    { text: '„Der Direktor. Ich bin früher zurück.“', chance: { kunst: 'bluff', basis: 0.3 }, gut: { sagt: 'Stille. Dann, sehr leise: „Schönen Urlaub gehabt zu haben.“ Aufgelegt.', wirkung: { laune: 6 }, weiter: 'waage' }, schlecht: { sagt: '„Der Direktor hat noch nie angerufen.“ Beeilung!', wirkung: { einmal: C('eile') }, weiter: 'waage' } }, { text: 'Auflegen und später wiederkommen.' }] },
  { id: 'waage', nur: true, sagt: 'Der Tresor ist offen. Die Goldene Ananas steht auf einer Waage, darauf leuchtet: 1400 Gramm. Eure echte wiegt 1200 und trägt schon Goldpapier. Auf dem Schreibtisch liegt Büromaterial, ordentlich beschriftet.', wahl: [
    gewicht('Einfach tauschen', false, '1200. Die Waage hustet. Dann heult sie.'), gewicht('Einen Notizblock darunter (200 Gramm)', true, '1400. Die Waage schweigt. Ihr auch.'), gewicht('Den Locher darunter (600 Gramm)', false, '1800. Die Waage sagt „Bitte einzeln“. Dann heult sie.'), gewicht('Drei Büroklammern darunter (3 Gramm)', false, '1203. Knapp ist auch daneben. Sie heult.')] },
  { wenn: k => schritt(k) === 6, sagt: 'Hinter Panzerglas steht eine Ananas in Goldpapier. Eine Fliege interessiert sich dafür. Sonst niemand.', wahl: [{ text: 'Leise gehen.' }] },
  { sagt: 'Der Tresor steht offen. Ein Zettel: „Hier ist nichts mehr. Bitte lassen Sie wenigstens das Schloss heil.“ Daneben liegt das Pausenbrot des Direktors. Jeden Tag ein frisches. Keiner weiß, von wem.', wahl: [{ text: 'Das Pausenbrot nehmen', wenn: { einmal: C('pausenbrot') }, zeige: 'immer', sperre: 'Heute ist es schon weg.', sagt: 'Käse und Gurke. Es schmeckt nach Verantwortung.', wirkung: { einmal: C('pausenbrot'), satt: 25, laune: 6, zaehle: C('pausenbrot') } }, { text: 'Liegen lassen.' }] },
];

// ---------- Neuer Tag ----------
export function tag(k) {
  const n = schritt(k), d = tageDanach(k);
  if (n === 4 && d >= 4) wirke({ flag: { [SCHRITT]: 5 }, ton: 'quest', sagt: 'Neues vom Tresor: Er hat wieder etwas zu bewachen, die Goldene Ananas. Der Bierdeckel hat noch eine freie Seite.', tagebuch: 'Im Tresor steht jetzt die Goldene Ananas. Ehrenpreis für das zweitbeste Buffet der Insel. Diesmal am Tag, denken wir.' }, k);
  else if (n === 4 && d >= 1 && k.s.einmal[C('gerede')] == null) wirke({ nie: C('gerede'), sagt: 'Das ganze Haus redet vom Tresor. An der Rezeption hängt ein Aushang.', tagebuch: 'Die Direktion sucht einen Dieb. Man sucht den falschen. Wir helfen beim Suchen.' }, k);
  if (n === 6 && d >= 3) wirke({ flag: { [SCHRITT]: 7 }, sagt: 'Die Goldene Ananas ist braun geworden. Im Haus sagt man: Gold altert eben. Der Tresor steht ab jetzt offen.', tagebuch: 'Die Goldene Ananas im Tresor schimmelt. Der Direktor lässt ausrichten, das sei Patina.' }, k);
}
export function entkommen2(k, grund) { if (grund === GRUND2) erfolg2(k); }
export function gefasst2(k) { if (schritt(k) !== 5 || !hat(k.s, ANANAS)) return; wirke({ nimm: { [ANANAS]: 1 }, gib: { [PAPIER]: 1 }, laune: -8, sagt: 'Die Goldene Ananas ist zurück im Tresor. Das Goldpapier habt ihr noch. Ein neuer Auftrag, eine neue Ananas, und es geht wieder.', tagebuch: 'Mit einer goldenen Ananas unter dem Kittel erwischt. „Das ist mein Pausenobst.“' }, k); }

// ---------- Goldene Bändchen verschenken ----------
// person: [was sie sagt, Wirkung, was sie an den Tagen danach ruft (bis 60 Zeichen), was sie erzählt]
const GESCHENK = {
  hildegard: ['Für mich? Das ist doch viel zu schade zum Tragen. Ich ziehe es an.', { ruf: { familie: 4 }, laune: 8, satt: 10 }, 'Im First duzen sie mich. Ich habe Kekse dagelassen.', 'Im First gibt es Stoffservietten. Ich habe sie gebügelt zurückgegeben.'],
  christian: ['Gold! Endlich eine Anlage, die ich am Arm tragen kann. Plus 70 Prozent. Vom Gefühl her.', { ruf: { familie: 3 }, sats: 210 }, 'Gold am Arm, Bitcoin im Herzen. Diversifiziert!', 'Ich habe es dem Barkeeper als Sicherheit angeboten. Er wollte lieber das Hemd.'],
  micha: ['Ist da ein Chip drin? … Nein. Gut. Noch nicht.', { ruf: { familie: 3 }, laune: 4 }, 'Mein Bändchen öffnet jetzt auch die Garage. Fast.', 'Im First gibt es drei Balken. Ich gehe da nur noch zum Telefonieren hin.'],
  ramona: ['Gratis? Echt gratis? Ich nehme es sofort. Hast du zwei?', { ruf: { familie: 4 }, laune: 6 }, 'Mit Gold sind auch die Kugelschreiber besser.', 'Ich habe im First nach einem Stadtplan gefragt. Er kam auf einem Tablett.'],
  viktor: ['Ich bin gegen Zweiklassengesellschaft. Es passt nicht ums Handgelenk. Mach es enger. Weiter, meine ich.', { ruf: { familie: 3 } }, 'Ich trage es unter Protest. Seit gestern. Durchgehend.', 'Im First sind die Stühle breiter. Das ist kein Luxus, das ist Statik.'],
  stefan: ['Gold ist eine Trophäe. Trophäen verdient man sich. Zehn Kniebeugen, dann nehme ich es.', { ruf: { familie: 2 }, laune: 3 }, 'Das Band wiegt fünf Gramm. Ich trage es links und rechts.', 'Im First fragen sie nach dem Garpunkt. Ich frage nach dem Eiweiß.'],
  maita: ['Oh. Gold. Woher … Nein. Ich will es nicht wissen. Leg es mir an, bevor Jörg kommt.', { ruf: { kraemer: 8 }, laune: 5 }, 'Kein Wort darüber, von wem das ist. Danke.', 'Man hat uns wieder ins First gelassen. Ich habe so getan, als wäre das normal.'],
};
const verschenken = Object.entries(GESCHENK).map(([p, [sagt, w, ruf, spaeter]]) => ({ figur: `familie-${p}`,
  nah: [{ r: 3, wenn: [{ merk: { [GOLD]: 1 } }, { einmal: C(`gold-${p}`) }], sagt: ruf }],
  wahl: [{ text: 'Ein goldenes Bändchen, für dich.', wenn: [{ hat: BAND, nicht: { merk: { [GOLD]: 1 } } }, k => !k.alle.includes(p)], kostet: { [BAND]: 1 }, sagt, wirkung: { ...w, merke: { [GOLD]: 1 }, einmal: C(`gold-${p}`), zaehle: C('verschenkt'), tagebuch: `${p[0].toUpperCase()}${p.slice(1)} hat jetzt ein goldenes Bändchen. Von uns. Also vom Haus.` } },
    { text: 'Wie lebt es sich mit Gold?', wenn: [{ merk: { [GOLD]: 1 } }, { einmal: C(`gold-${p}`) }], sagt: spaeter }] }));

// ---------- Das Haus redet ----------
const GEREDE = [k => `Der Tresor! Leer! Man sucht ${V(k).wer}.`, k => `Vierzig goldene Bändchen. Weg. Meine Schwester sagt, es war ${verdacht(k) === 'englaender' ? 'der mit dem Handtuch' : 'eine Bande mit elf Mann'}. Ich sage nichts.`, k => `Im Dienstbuch steht: „Täter unbekannt, aber höflich.“ Gesucht wird ${V(k).wer}.`, () => 'Es heißt, sie hätten sich durch den Speiseaufzug abgeseilt. Im Smoking.', k => `Der Direktor weiß es noch nicht. Er ist ja bis Januar nicht zu sprechen. So lange suchen wir ${V(k).wer}.`];
export const anhang = [
  { tags: ['personal'], nah: [{ r: 3, wenn: [heiss, { band: 'gold' }], sagt: ['Schönes Bändchen. Ist das neu?', 'Gold? Heute? Mutig.'] }, { r: 3, wenn: heiss, sagt: ['Schon gehört? Der Tresor ist leer.', 'Wir dürfen nichts sagen. Der Tresor war es.', 'Elf Mann sollen es gewesen sein. Mindestens.', 'Taschenkontrolle! … Ach, Gäste. Weiter.'] }],
    wahl: [{ text: 'Was ist denn hier passiert?', wenn: heiss, sagt: GEREDE }] },
  { tags: ['rentner', 'paar', 'familie-gast'], nah: [{ r: 2.5, wenn: heiss, sagt: ['Im Hotel wurde eingebrochen! Endlich ist mal was los.', 'Wir waren es nicht. Wir waren beim Buffet.', 'Elf Mann. Mit Seilen. Hat der Kellner gesagt.'] }] },
  ...['gaeste-rezeption', 'gaeste-rezeption-spaet'].map(figur => ({ figur, wahl: [
    { text: 'Der war es bestimmt nicht.', wenn: [heiss, k => verdacht(k) !== 'direktor'], sagt: k => `„Sie meinen ${V(k).wer}? … Wenn Sie das sagen. Dann bleibt nur einer, der einen Schlüssel hat und nie da ist.“ Ab jetzt sucht man den Direktor.`, wirkung: [
      { wenn: { flag: { [SPUR]: { ist: 'englaender' } } }, wirkung: { ruf: { englaender: 6 }, sagt: 'Die Engländer haben davon gehört. Ihr zahlt heute nichts. Es kostet ja auch nichts.' } }, { wenn: { flag: { [SPUR]: { ist: 'moshe' } } }, wirkung: { merkeBei: { 'familie-moshe': { [C('entlastet')]: 1 } } } },
      { wenn: { flag: { [SPUR]: { ist: 'kraemer' } } }, wirkung: { ruf: { kraemer: 6 } } }, { wenn: { flag: { [SPUR]: { ist: 'haus' } } }, wirkung: { ruf: { personal: 5 }, merkeBei: { 'entdecken-ortega': { bier: '+1' } } } }, { wirkung: { flag: { [SPUR]: 'direktor' }, laune: 4, tagebuch: 'Einen Unschuldigen entlastet. Es war das Mindeste. Wirklich das Mindeste.' } }] },
    { text: 'Wir kommen wegen der Garantie für den Tresor.', wenn: [k => schritt(k) === 5 && !hat(k.s, AUFTRAG), { einmal: C('garantie') }], wirkung: { einmal: C('garantie') }, chance: { kunst: 'bluff', basis: 0.4, traegt: { kittel: 0.25 } }, gut: { sagt: 'Endlich! Hier, der Wartungsauftrag. Unterschrieben ist er schon, vom Direktor, von letztem Jahr.', wirkung: { gib: { [AUFTRAG]: 1 } } }, schlecht: { sagt: 'Garantie? Der Tresor ist älter als ich. Versuchen Sie es bei der Haustechnik. Rafa.' } }] })),
  { tags: ['englaender'], nah: [{ r: 3, wenn: [heiss, { flag: { [SPUR]: { ist: 'englaender' } } }], sagt: 'They think it was me, mate! Me! Brilliant!' }], wahl: [{ text: 'Ihr werdet gesucht.', wenn: [heiss, { flag: { [SPUR]: { ist: 'englaender' } } }, { einmal: C('gesucht') }], sagt: 'I know! Best holiday ever. Ich habe unterschrieben, dass ich es war. Hier, nimm eine Dose. Für die Fahndung.', wirkung: { einmal: C('gesucht'), gib: { dosenbier: 1 }, ruf: { englaender: 2 } } }] },
  { figur: 'gastro-kellner-first', nah: [{ r: 3.5, wenn: { zaehler: { [C('verschenkt')]: 3 } }, sagt: 'Lauter Gold heute. Alle mit demselben Nachnamen.' }] },
  { figur: 'familie-maita', nah: [{ r: 3.5, wenn: [heiss, { nicht: { merk: { [GOLD]: 1 } } }], sagt: 'Man hat uns das Gold abgenommen. Uns!' }], wahl: [
    { text: 'Wo ist denn euer Gold?', wenn: [heiss, { nicht: { merk: { [GOLD]: 1 } } }], sagt: k => `Eingezogen. „Zur Überprüfung.“ Alle goldenen, im ganzen Haus. Ich trage Blau. Ich habe einen Schal darübergezogen.${verdacht(k) === 'kraemer' ? ' Und jetzt fragen sie Jörg nach seinen Hustenbonbons.' : ''}`, wirkung: { laune: 6, ruf: { kraemer: -1 } } },
    { text: 'Zufällig hätten wir eins übrig. (1.500 Sats)', wenn: [heiss, { hat: BAND, nicht: { merk: { [GOLD]: 1 } } }], kostet: { [BAND]: 1 }, sagt: 'Tausendfünfhundert. Bar. Und du hast mich nie ohne gesehen.', wirkung: { sats: 1500, merke: { [GOLD]: 1 }, einmal: C('gold-maita'), ruf: { kraemer: 2 }, tagebuch: 'Maita ein goldenes Bändchen verkauft. Vermutlich ihr eigenes Kontingent.' } },
    { text: 'Hast du noch Goldpapier von den Pralinen?', wenn: k => schritt(k) === 5 && !hat(k.s, PAPIER), sagt: 'Ich hebe so etwas nicht auf. … Hier. Es war zufällig in der Tasche. Elf Stück, zufällig.', wirkung: { gib: { [PAPIER]: 1 } } }] },
  { figur: 'familie-joerg', nah: [{ r: 3.5, wenn: heiss, sagt: 'Blau. Ich. Das klären meine Anwälte.' }], wahl: [
    { text: 'Du trägst ja Blau.', wenn: heiss, sagt: k => `Vorübergehend. Bis der Fall gelöst ist. ${verdacht(k) === 'kraemer' ? 'Sie haben ein Hustenbonbon gefunden. Aus meiner Apotheke. Ich bin Zeuge, kein Verdächtiger. Das habe ich denen dreimal erklärt.' : 'Ich habe der Rezeption meine Hilfe angeboten. Sie sagen, sie melden sich.'}`, wirkung: { laune: 5 } }] },
  { figur: 'familie-hildegard', wahl: [{ text: 'Hast du noch Goldpapier in der Handtasche?', wenn: k => schritt(k) === 5 && !hat(k.s, PAPIER) && !k.alle.includes('hildegard'), sagt: 'Achtzehn Stück, glatt gestrichen. Seit 1998. Ich wusste, dass das einmal wichtig wird.', wirkung: { gib: { [PAPIER]: 1 } } }] },
  { figur: 'familie-moshe', nah: [{ r: 3.5, wenn: [heiss, { flag: { [SPUR]: { ist: 'moshe' } } }], sagt: 'Mein Gesicht hängt an der Rezeption. Gratis!' }], wahl: [
    { text: 'Man sucht Sie.', wenn: [heiss, { flag: { [SPUR]: { ist: 'moshe' } } }, { einmal: C('gesucht') }], sagt: 'Seit drei Tagen kommen die Leute von selbst zu mir. Sie wollen mich nur ansehen, aber dann unterschreiben sie. Hier, Ihr Anteil.', wirkung: { einmal: C('gesucht'), sats: 250 } },
    { text: 'Wir haben Sie an der Rezeption entlastet.', wenn: { merk: { [C('entlastet')]: 1 } }, sagt: 'Entlastet? Das Plakat war meine beste Werbung seit 2011! … Trotzdem. Danke. Das macht sonst keiner. 300 Sats, und sagen Sie es nicht weiter.', wirkung: { merke: { [C('entlastet')]: 2 }, sats: 300 } },
    { text: 'Ein goldenes Bändchen, zu verkaufen. (500 Sats für euch)', wenn: { hat: BAND }, kostet: { [BAND]: 1 }, sagt: 'Fünfhundert. Ich verkaufe es als gebraucht. An den, dem es fehlt.', wirkung: { sats: 500 } },
    { text: 'Eine Kassette, ungeöffnet. (3.000 Sats für euch)', wenn: { hat: KASSETTE }, kostet: { [KASSETTE]: 1 }, sagt: 'Was ist drin? … Sagen Sie es nicht. Dreitausend für etwas, das ich nie gesehen habe.', wirkung: { sats: 3000, tagebuch: 'Moshe hat die Kassette gekauft. Er hat sie nie gesehen.' } },
    { text: 'Eine goldene Ananas. (5.000 Sats für euch)', wenn: { hat: ANANAS }, kostet: { [ANANAS]: 1 }, sagt: 'Ehrenpreis für das zweitbeste Buffet. Das verkaufe ich morgen dem besten.', wirkung: { sats: 5000, tagebuch: 'Moshe hat jetzt eine goldene Ananas im Angebot. Nur noch drei Stück.' } },
    { text: 'Haben Sie eine Ananas? (400 Sats)', wenn: k => schritt(k) === 5 && !hat(k.s, ECHT), kostet: { sats: 400 }, pleite: 'Vierhundert, mit Zertifikat. In der Anlieferung liegt eine ohne.', sagt: 'Eine Ananas mit Zertifikat. 1200 Gramm. Woche 47 gehört Ihnen beiden.', wirkung: { gib: { [ECHT]: 1 } } }] },
  { figur: 'entdecken-carmen', nah: [{ r: 3.5, einmal: 'immer', wenn: { merk: { [C('steckt')]: 1 } }, sagt: 'Der Aufzug hat Dellen. In Menschenform.' }], wahl: [{ text: 'Hätten Sie eine Ananas für uns?', wenn: k => schritt(k) === 5 && !hat(k.s, ECHT), sagt: 'Eine ganze? Ihr Deutschen. Hier, 1200 Gramm. Schneidet sie nicht mit dem Schlüssel auf.', wirkung: { gib: { [ECHT]: 1 } } }] },
  { figur: 'entdecken-rafa', wahl: [
    { text: 'Unterschreibst du uns eine Tresorwartung?', wenn: [k => schritt(k) === 5 && !hat(k.s, AUFTRAG), freund({ leiter: 1 })], sagt: 'Für den Leiterhalter? Hier. Ich habe nicht gelesen, was draufsteht. Lese ich nie.', wirkung: { gib: { [AUFTRAG]: 1 } } },
    { text: 'Unterschreibst du uns eine Tresorwartung? (zwei Dosenbier)', wenn: [k => schritt(k) === 5 && !hat(k.s, AUFTRAG), fremd({ leiter: 1 })], kostet: { dosenbier: 2 }, pleite: 'Zwei Dosenbier, sagt er. Seine Unterschrift hat einen Kurs.', sagt: 'Tresorwartung. Zwei Dosen, eine Unterschrift. So läuft das Haus.', wirkung: { gib: { [AUFTRAG]: 1 } } },
    { text: 'Unterschreibst du uns eine Tresorwartung? (600 Sats)', wenn: [k => schritt(k) === 5 && !hat(k.s, AUFTRAG), fremd({ leiter: 1 })], kostet: { sats: 600 }, pleite: 'Dafür reicht es nicht.', sagt: 'Sechshundert. Dafür bekommst du auch den Stempel.', wirkung: { gib: { [AUFTRAG]: 1 } } }] },
  { figur: 'entdecken-ortega', nah: [{ r: 3.5, wenn: [heiss, { flag: { [SPUR]: { ist: 'haus' } } }], sagt: 'Ich war es nicht. Ich war im Bett. Seit elf Jahren.' }] },
  ...verschenken,
];

export const dinge = {
  [KASSETTE]: { name: 'Kassette aus dem Tresor', text: 'Schwer, golden, zu. In der Hand sieht sie jeder, in der Tasche keiner. Aufmachen: auf dem Bierdeckel.', stapel: 1, zeichen: 'safe', platz: 'hand', zeichne: { form: 'koffer', farbe: '#F2C94C' }, tags: ['diebesgut', 'markt-g-gold'], hehler: 9000 },
  [BAND]: { name: 'Goldenes Bändchen (aus dem Tresor)', text: 'Antippen: umbinden, dann ist die ganze Gruppe Gold. Oder verschenken: Familie und Freunde darauf ansprechen. Oder verkaufen.', stapel: 12, zeichen: 'stern', tags: ['diebesgut', 'markt-g-gold'], hehler: 900, benutzen: { wenn: { nicht: { band: 'gold' } }, sperre: 'Ihr tragt schon Gold. Zwei wären verdächtig.', wirkung: { band: 'gold', laune: 6, zaehle: C('umgebunden'), tagebuch: 'Goldenes Bändchen umgebunden. Wir gehören jetzt ins First. Sagt das Handgelenk.' }, sagt: 'Klick. Gold. First und Wine sind offen.' } },
  [AUFTRAG]: { name: 'Wartungsauftrag „Tresor“', text: 'Rosa Durchschlag, unterschrieben. Mit Kittel zusammen öffnet er tagsüber die Direktion.', stapel: 1, zeichen: 'karte' },
  [ECHT]: { name: 'Ananas, echt', text: '1200 Gramm. Sieht mit Goldpapier aus wie ein Ehrenpreis.', stapel: 1, zeichen: 'teller' },
  [PAPIER]: { name: 'Goldpapier', text: 'Von Pralinen. Glatt gestrichen. Reicht genau für eine Ananas.', stapel: 1, zeichen: 'stern' },
  [ANANAS]: { name: 'Goldene Ananas', text: 'Ehrenpreis für das zweitbeste Buffet der Insel. Hohl. Der Hehler zahlt trotzdem.', stapel: 1, zeichen: 'stern', platz: 'hand', zeichne: { form: 'pokal', farbe: '#F2C94C' }, tags: ['diebesgut', 'markt-g-gold'], hehler: 15000 },
};
