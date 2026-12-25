// Ibiza-Welt, Paket „missionen“: was die Welt von den Missionen weiß. Drei Sachen, alle über vorhandene Bausteine (anhang mit nah, Punkte):
//   FOLGEN   Wer dabei war, spricht die Gruppe darauf an: einmal beim nächsten Treffen, einmal ab dem Urlaubstag danach.
//   HINWEISE Solange ein Startpunkt weder entdeckt noch geschafft ist, erwähnt ihn höchstens einmal am Tag jemand, der es wissen muss.
//   GEHOERT  Dasselbe im Blatt „Heute“ unter „Man hört“: höchstens vier Zeilen, was gerade geht zuerst, mit Ort, Zeit und „Hin“.
//   ZETTEL   Eine Zettelwand an der Rezeption: zwei Zettel am Tag, nur zu Unentdecktem. Ein Missionsmenü gibt es nicht; gefunden wird vor Ort.
// Merker „entdeckt“: missionen-da-<start> (setzt js/ibiza/welt.js, wenn die Gruppe der Marke nahe kommt). Sprechblasen fassen 60 Zeichen.
import { missionOffen, gilt, REG } from '../kern.js';
const M = n => `missionen-${n}`;

// [Mission, wer (Kennung oder „#tag“), kurz danach, später, Wirkung beim zweiten Mal]
export const FOLGEN = [
  ['buffet', 'familie-hildegard', 'Alle vier am Tisch. Einen Flan hab ich noch gebunkert.', 'So hab ich euch gern. Satt. Noch ein Brötchen?', { satt: 12, laune: 3 }],
  ['buffet', 'gastro-ober', 'Fünf Rüthers am Nachtisch. Wir bestellen jetzt mehr.', 'Für Ihre Familie bauen wir den Nachtisch doppelt auf.', { ruf: { personal: 1 } }],
  ['hose', 'familie-viktor', 'Lange Hose. Trocken. Ich bin jetzt quasi seriös.', 'Die Hose zieh ich nicht mehr aus. Waschen? Ausdiskutiert.'],
  ['hose', 'gastro-maitre', 'Monsieur Knie ist jetzt Monsieur Hose. Willkommen.', 'Der Tisch am Fenster ist frei. Für den Herrn mit der Hose.', { laune: 4 }],
  ['hose', 'entdecken-montse', 'Vom Wagen fehlt eine Hose. Ich hab nichts gesehen.', 'Der Wäschewagen quietscht jetzt mit Absicht. Als Warnung.'],
  ['bier', 'familie-christian', 'Zwanzig Krüge geliefert. Nennt mich Vorstand Bier.', 'Das Fass damals? Plus 70 Prozent Durst. Historisch.'],
  ['bier', 'gastro-mick', 'Ein Fass, ein Morgen, eine Familie. Respekt, Chef.', 'Das leere Fass steht noch da. Die Engländer grüßen es.', { gib: { dosenbier: 1 } }],
  ['bier', 'gastro-fan', 'Das ist er. Der mit dem Fass.', 'Wir reden noch über das Fass. Meistens weinend.', { ruf: { englaender: 1 } }],
  ['liegenkrieg', 'gaeste-englaender', 'Five beds. FIVE. All right, towel boy. Respect.', 'We get up at five now. Because of you.', { ruf: { englaender: 1 } }],
  ['liegenkrieg', '#poolboy', 'Ich hab „Rüther“ in die Liste geschrieben. Mit Kuli.', 'Eure Liegen zählt hier keiner mehr nach. Ich auch nicht.', { ruf: { personal: 1 } }],
  ['sauna', 'zimmer-saunameister', 'Er war drin. Trocken. Ich habe das so eingetragen.', 'Drei Aufgüsse, ungeduscht. Dafür gibt es jetzt ein Kapitel.'],
  ['sauna', 'zimmer-empfang', 'Das Schild vor der Sauna ist neu. Raten Sie, warum.', 'Den Schlauch haben wir jetzt griffbereit. Nur so.'],
  ['sauna', 'familie-viktor', 'Sauna ohne Dusche. Die Wissenschaft hat gesiegt.', 'Nachher duschen? Das diskutiere ich noch aus. Seit Tagen.'],
  ['masterclass', 'familie-moshe', 'Zwölf Plätze, zwölf Leute, null Unterschriften. Danke.', 'Ich plane eine Masterclass über Masterclasses. Ohne euch.'],
  ['masterclass', 'strand-assistent', 'Der Kegelclub will sein Geld zurück. Es war nie da.', 'Ich bin jetzt sein Assistent UND sein Publikum.'],
  ['masterclass', 'entdecken-seidel', 'Die Durchsage war der beste Vortrag der ganzen Woche.', 'Wir zitieren auf dem Kongress jetzt die Kegelbahn.', { laune: 3 }],
  ['strandverkauf', 'familie-micha', 'Zehn Stück weg! Die Wallets laufen. Heiß, aber sie laufen.', 'Zwei Kunden haben gewunken. Ich hab zurückgewunken. Schnell.'],
  ['strandverkauf', 'strand-streifengang', 'Hier verkauft niemand PS3. Oder? ODER?', 'Ich grabe jetzt jeden Morgen. Nur zur Sicherheit.'],
  ['strandverkauf', 'strand-brillenmann', 'Zehn Kisten an einem Tag. Und ich schleppe Brillen.', 'Ich führe jetzt auch Wallets. Meine sind aus Leder.'],
  ['credits', 'familie-maita', 'Die Boutique ist leer. Ich wollte nur EIN Kleid.', 'Ich bestelle jetzt online. Da steht keine Ramona davor.', { ruf: { kraemer: 1 } }],
  ['credits', 'familie-ramona', 'Ein Laden, eine Karte, kein Limit. Schön war das.', 'Die Hüte geb ich zurück. Alle zwölf. Nächste Woche.'],
  ['credits', 'zimmer-verkauf', 'Das Lager ist leer, die Kasse ist heiß gelaufen.', 'Wenn Ramona kommt, mach ich Pause. Und zwar vorher.'],
  ['landunter', '#rezeption', 'Zehn Koffer trocken! Nur Ihre Rechnung ist noch nass.', 'Den Strich an der Wand putzen wir nicht weg. Ehrensache.', { ruf: { personal: 1 } }],
  ['landunter', 'familie-hildegard', 'Meine Tasche! Die Brötchen sind noch gut. Fast.', 'Die Tasche trocknet seit Tagen. Die Brötchen auch.'],
  ['landunter', 'weltlauf-paco', 'Den Haupthahn hast DU gefunden? Ich such den seit 2009.', 'Beim nächsten Hochwasser gehst du vor. Mit dem Besen.'],
  ['rafting', 'familie-christian', 'Vier Runden durch die Lobby. Das wird noch olympisch.', 'Die Matratze hat jetzt einen Namen: Plus 70.'],
  ['rafting', 'gaeste-englaender', 'We lost to a mattress. A MATTRESS, Dave.', 'Rematch? When it rains. We’ve been practising.', { ruf: { englaender: 1 } }],
  ['rafting', 'gastro-ramon', 'Viermal an meiner Bar vorbei. Kein Glas kaputt. Danke.', 'Bei Regen stelle ich die Gläser jetzt nach oben.'],
  ['abreise-4', 'familie-hildegard', 'Gerade abgereist und schon wieder da. Gut so.', 'Der Koffer ist noch nicht ausgepackt. Wozu auch.'],
  ['abreise-4', 'entdecken-rafa', 'Auf meinem Dach ist etwas gelandet. Im Protokoll: Wind.', 'Das Landekreuz geht nicht weg. Ich nenne es jetzt Kunst.'],
];

const offen = n => ({ alle: [{ nicht: { mission: M(n) } }, { nicht: { flag: `missionen-da-${M(n)}` } }] });
export const HINWEISE = [
  ['buffet', 'familie-hildegard', 'Ab vier steht der Nachtisch auf der Wiese am La Sal!'],
  ['hose-karte', 'familie-viktor', 'Ins Il Palazzo komm ich nicht. Wegen Bermuda. Ab sechs.'],
  ['bier', 'familie-christian', 'Bis sieben früh gibt es im Xtra Time nur Bier. NUR BIER.'],
  ['liegenkrieg', '#poolboy', 'Am Palace-Pool ist Krieg. Handtücher. Ich zähle nur.'],
  ['sauna', 'familie-viktor', 'Im Zentropia soll ich VORHER duschen. Vor der Sauna!'],
  ['masterclass', 'familie-moshe', 'Masterclass im Kongresszentrum! Nur noch zwölf Plätze!'],
  ['strandverkauf', 'familie-micha', 'Mein Bollerwagen steht beim Portofino. Hinter den Büschen.'],
  ['credits', 'familie-ramona', 'Die Boutique hat noch volle Regale. Noch.'],
  ['landunter', '#rezeption', 'Bei Regen läuft die Lobby voll. Kommen Sie mit Stiefeln.'],
  ['rafting', 'gaeste-englaender', 'When it rains we race mattresses. In the lobby.'],
];
const an = wer => (wer[0] === '#' ? { tags: [wer.slice(1)] } : { figur: wer });
export const anhang = [
  ...FOLGEN.map(([n, wer, kurz, spaeter, wirkung], i) => ({ ...an(wer), nah: [ // einmal: '<kennung>' gilt, solange es heute noch nicht gesetzt ist: Das Zweite kommt frühestens am Tag nach dem Ersten
    { wenn: { mission: M(n) }, r: 4, sagt: kurz, einmal: 'immer', wirkung: { einmal: `missionen-folge-${i}` } },
    { wenn: { mission: M(n), einmal: `missionen-folge-${i}` }, r: 4, sagt: spaeter, einmal: 'immer', ...(wirkung && { wirkung }) }] })),
  ...HINWEISE.map(([n, wer, sagt]) => ({ ...an(wer), nah: [{ wenn: { ...offen(n), ohne: 'nass' /* da weicht Viktor aus, das geht vor */, zufall: [0.5, `missionen-tipp-${n}`] }, r: 3.5, sagt, einmal: 'tag' }] })),
  { figur: 'familie-hildegard', nah: [{ wenn: k => missionOffen(M('abreise-1'), k).neu === true /* erst, wenn man wirklich packen darf */, r: 4, sagt: 'Der Koffer packt sich nicht von selbst. Zimmer 3102.', einmal: 'tag' }] },
];

// „Man hört“ im Blatt „Heute“: Unentdecktes als Satz dessen, der es weiß, Entdecktes und der nächste Teil einer Geschichte mit Namen
const WO = { buffet: 'la-sal', 'hose-karte': 'il-palazzo-terrasse', 'hose-flur': 'wing-3000.halle', hose: 'pool-ovalada', bier: 'xtra-time', liegenkrieg: 'pool-palace', sauna: 'spa', masterclass: 'kongress', strandverkauf: 'portofino', credits: 'shop',
  landunter: 'lobby-palace', rafting: 'lobby-palace', 'abreise-1': '@zimmer', 'abreise-2': 'pool-ovalada', 'abreise-3': 'lieferhof', 'abreise-4': 'dach-lobby' };
const wann = ({ zeit, wetter, nicht }) => [zeit && `${zeit[0]} bis ${zeit[1]}`, wetter && (wetter === 'schoen' ? 'nur bei Sonne' : 'nur bei Regen'), nicht?.wetter && 'nicht bei Regen'].filter(Boolean).join(', ');
export function gehoert(k) {
  const out = [];
  for (const [n, ort] of Object.entries(WO)) {
    const S = REG.starts.get(M(n)), H = HINWEISE.find(h => h[0] === n), wer = H && (REG.figuren.get(H[1])?.name || { '#poolboy': 'Poolboy', '#rezeption': 'Rezeption' }[H[1]]);
    if (k.s.missionen[M(n)]?.done || !gilt(S.zeige, k)) continue;
    const { ok, grund } = missionOffen(M(n), k), da = k.s.flags[`missionen-da-${M(n)}`];
    if (!da && !H && !ok) continue; // davon weiß noch keiner
    out.push({ id: M(n), jetzt: ok, text: H && !da ? `${wer}: „${H[2]}“` : S.name, wann: wann(S.wenn) || (ok ? '' : grund), ort });
  }
  return out.sort((a, b) => b.jetzt - a.jetzt).slice(0, 4);
}

// Zettelwand: [Mission, Text]. Der Tag bestimmt, welche zwei hängen.
export const ZETTEL = [
  ['buffet', '„Gesucht: vier Familienmitglieder. Der Nachtisch steht ab 16 Uhr auf der Wiese am La Sal. Er wartet nicht. H. Rüther“'],
  ['hose-karte', '„Das Il Palazzo weist darauf hin: Knie sind ab 18 Uhr bedeckt zu tragen. Auch in Zimmer 3102.“ Darunter: „Wird ausdiskutiert. V.“'],
  ['bier', '„Xtra Time: 1 bis 7 Uhr nur Bier.“ Jemand hat dreimal unterstrichen: „NUR BIER“. Mit Uhrzeit: 5:30.'],
  ['liegenkrieg', '„Das Reservieren von Liegen am Pool Palace ist verboten.“ Mit Kuli: „Dann holt sie euch doch. Bei Sonne.“'],
  ['sauna', '„Zentropia, 9 bis 20 Uhr: Vor der Sauna wird geduscht. Es gibt einen Gast, der das anders sieht.“'],
  ['masterclass', '„MASTERCLASS IBIZA! Kongresszentrum, 10 bis 19 Uhr. Nur noch 12 Plätze!“ Der Zettel ist vergilbt.'],
  ['strandverkauf', '„Hardware-Wallets, fast neu. Strand beim Portofino, bei Sonne, hinter den Büschen. Klopfen. M.“'],
  ['credits', '„Die Boutique (9 bis 21 Uhr) bittet Frau Ramona R., einzelne Kleider hängen zu lassen.“'],
  ['landunter', '„Bei Regen: Koffer nicht in der Lobby abstellen. Sie kommen sonst allein an.“ Hier. Genau hier.'],
  ['rafting', '„Lobby-Cup! Bei Regen, Haupteingang. Matratze mitbringen. Haftung: nein.“ Unterschrift: Kevin, Kevin, Kevin.'],
];
const haengt = k => ZETTEL.filter(([n]) => !k.s.missionen[M(n)]?.done && !k.s.flags[`missionen-da-${M(n)}`]);
export const zettelHeute = k => { const l = haengt(k); return l.length < 3 ? l : [0, 1].map(i => l[(k.l.tag * 2 + i) % l.length]); };
export const punkte = [{
  id: M('zettelwand'), ort: 'lobby-palace.rezeption', at: [31, 25], name: 'Zettelwand', zeichen: 'karte',
  rede: [{ sagt: k => zettelHeute(k)[0]?.[1] || 'Alle Zettel sind abgerissen. Unten steht: „Danke, hat sich erledigt.“ Zehnmal.',
    wahl: [{ text: 'Den Zettel daneben lesen', wenn: k => zettelHeute(k).length > 1, sagt: k => zettelHeute(k)[1][1] }, { text: 'Weitergehen' }] }],
}];
