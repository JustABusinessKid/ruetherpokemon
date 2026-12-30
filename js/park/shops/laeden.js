// Park-Welt, Paket „shops“: die vier Läden. Karte, Personal, Waren. Verkauft wird auf den Eigentümerzettel (../kueche/zettel.js), Großes bringt der Bote (./bote.js).
import { hhmm, rnd, traegt, als } from '../../ibiza/kern.js';
import { ZETTEL, lage, dienst, und } from '../kueche/bau.js';
import { park, parkuhr, oeffnet } from '../simwelt.js';
import { LADENTAG, uhrwort } from '../oeffnung.js';
import { schicke, sendbar, besitzt } from './bote.js';

const BILD = 'park/shops/', ZEITEN = [['09:00', '20:00']];
// Ware: [Kennung, Name, Euro, Text am Regal, Satz nach dem Kauf, Ding (Zusätze: platz, tags, zeichne, benutzen, stapel), sperrig]
const an = bild => ({ zeichne: { bild: `${BILD}an-${bild}` } }), kopf = (b, ...tags) => ({ platz: 'kopf', tags, ...an(b), stapel: 5 }), oben = (b, ...tags) => ({ platz: 'oben', tags, ...an(b), stapel: 5 });
const taeglich = (id, wirkung) => ({ einmal: `shops-${id}`, ...wirkung });

// ---------- Was die Dinge können ----------
export const kuerzeste = k => (park(k)?.lies('gaeste')?.orte ?? []).filter(o => o.typ === 'fahrt' && o.offen && o.wartezeit !== undefined).map(o => ({ n: o.name.replace('Pyramide: ', ''), minuten: o.wartezeit })).sort((a, b) => a.minuten - b.minuten);
const blick = k => { const l = kuerzeste(k); if (!l.length) return 'Durch das Glas: Nebel, eine Möwe, keine einzige offene Bahn.'; const [a, b] = l, z = l.at(-1); return `Am kürzesten steht man bei: ${a.n}, ${a.minuten} Minuten${b ? `. Dann ${b.n}, ${b.minuten}` : ''}. Am längsten: ${z.n}, ${z.minuten} Minuten. Arme Leute.`; };
const uhrzeit = k => { const u = parkuhr(k); if (!u) return `Es ist ${hhmm(k.l.min)} Uhr. Die Uhr geht genau, der Träger nicht.`; const r = Math.round(u.zu - u.minute); return u.offen ? `${hhmm(k.l.min)} Uhr. Noch ${Math.floor(r / 60)} Stunden ${r % 60} Minuten bis zum letzten Pfiff.` : `${hhmm(k.l.min)} Uhr. Der Park macht um ${hhmm(u.auf)} Uhr auf. Bis dahin gehört er euch allein.`; };
// An wen eine Postkarte geht und was am nächsten Morgen zurückkommt
export const POST = { moshe: ['Moshe', 'Moshe schreibt zurück: „Danke für die Karte. Ihre Antwort kostet 40 Prozent weniger, aber nur heute. Rückgabe ausgeschlossen.“'], jana: ['Jana Krämer', 'Jana schreibt zurück: „Sieht toll aus! Wer passt auf die Technik auf?“'], stefan: ['Stefan', 'Stefan schreibt zurück: „Super Laune, super Park! Wann darf ich kommen?“'], kapitaen: ['Kapitän Sturmwind', 'Der Kapitän schreibt zurück: „Sand ist nur Meer, das aufgegeben hat.“'] };

const LAEDEN = [
  { id: 'mechanikerladen', name: 'Mechanikerladen', wo: 'park-mechanikerladen', kasse: 'park-mechanikerladen.kasse', text: 'Unter der Decke laufen die Riemen, an der Wand die Räder. Alles hier drin dreht sich, auch der Verkäufer.',
    klang: [{ rauschen: { laut: 0.22, tief: 420 } }],
    stellen: [{ ort: 'park-mechanikerladen.kasse', platz: 'kasse', name: 'Kasse' }, { ort: 'park-mechanikerladen.zahnraeder', platz: 'verkauf', was: 'zahnraeder' }, { ort: 'park-mechanikerladen.dampfmaschinen', platz: 'verkauf', was: 'dampfmaschine' }, { ort: 'park-mechanikerladen.kleidung', platz: 'regal', was: 'vintage-kleidung' }],
    waren: [
      ['dampfmaschine', 'Mini-Dampfmaschine', 79, 'Kupferkessel, rotes Schwungrad. Läuft mit Wasser und Geduld. Zum Hinstellen.', 'Meister Ritzel zündet sie einmal an. Das Rad dreht sich, Christian auch.', { stellt: { sagt: 'Kupfer, Messing, ein rotes Rad. Sie wartet auf Feuer.', text: 'Anheizen', tat: 'Es zischt, das Rad läuft an, die Pfeife piept. Kein Mensch im Zimmer sagt mehr etwas Wichtiges.', wirkung: { laune: 6, ton: 'steam' }, heiss: 30 } }, true],
      ['zahnrad', 'Abgelegtes Zahnrad', 12, 'Von einer Bahn, geprüft, ausgemustert. Mit Zeugnis. Glücksbringer für die Hosentasche.', 'Es wiegt so viel wie ein schlechtes Gewissen und dreht sich leichter.', { benutzen: { text: 'Kreiseln lassen', wenn: { einmal: 'shops-zahnrad' }, sperre: 'Heute hat es schon gekreiselt. Das Glück braucht Pause.', bleibt: true, wirkung: taeglich('zahnrad', { laune: 4 }), sagt: 'Es kreiselt neun Sekunden. Christian sieht darin einen Kursverlauf.' } }],
      ['schiebermuetze', 'Schiebermütze', 24, 'Tweed, wie um 1890. Damals auch schon zu teuer.', 'Sie sitzt schräg. Das ist richtig so.', kopf('schiebermuetze', 'vintage')],
      ['weste', 'Weste mit Uhrkette', 49, 'Dunkles Leder, weißes Hemd, goldene Kette. Damit kommt man in jedes Restaurant.', 'Damit lässt euch sogar Madame Zineb durch. Sie nickt dabei nicht, aber fast.', oben('weste', 'schick', 'vintage')],
      ['schweisserbrille', 'Schweißerbrille', 24, 'Grünes Glas, Lederband. Man trägt sie auf der Stirn, sonst sieht man nichts.', 'Alle fragen, ob etwas zu schweißen sei. Nein. Noch nicht.', { platz: 'augen', tags: ['vintage'], ...an('schweisserbrille'), stapel: 5 }],
      ['latzhose', 'Mechanikerhose', 59, 'Blau, mit Zollstock in der Tasche. Achtung: Man sieht darin aus wie Personal.', 'Zollstock ist dabei. Ab jetzt werdet ihr nach dem Weg gefragt.', { platz: 'beine', tags: ['vintage', 'dienst'], ...an('latzhose'), stapel: 5 }],
      ['taschenuhr', 'Taschenuhr', 36, 'Zum Aufklappen. Sagt, wie lange der Park noch auf hat.', 'Sie tickt lauter als Hildegards Küchenuhr. Hildegard will sie haben.', { benutzen: { text: 'Aufklappen', bleibt: true, sagt: uhrzeit } }],
      ['becher', 'Emaillebecher „Überdruck“', 12, 'Rot, unkaputtbar. Einmal am Tag füllt ihn der Kessel im Laden mit Kakao.', 'Der erste Kakao ist drin. Der Kessel pfeift dazu.', { benutzen: { text: 'Kakao trinken', wenn: { einmal: 'shops-becher' }, sperre: 'Leer. Morgen füllt ihn der Kessel wieder.', bleibt: true, wirkung: taeglich('becher', { satt: 4, laune: 3, zustand: { 'kueche-warm': 45 } }), sagt: 'Heiß, süß, aus Blech. So schmeckt Schichtbeginn.' } }],
      ['blaupause', 'Blaupause, dritte Kopie', 15, 'Grundriss vom Reich der Maschinen. Zwei Kreuze, eins davon im Kästchen: Das liegt unter der Erde.', 'Die Kreuze stehen jetzt im Plan, Ebene „Blaupause“. Das im Kästchen liegt unten in den Servicegängen. Ritzel hat nichts gesehen.', { plan: true }],
    ],
    leute: [
      { k: 'meister', name: 'Meister Ritzel', ort: 'park-mechanikerladen.kasse', was: 'kasse', tut: 'zieht Uhren auf', look: { hemd: '#7A4A2E', hose: '#28282F', haar: '#C9C4BC', brille: true }, als: { hand: 'lampe' }, nah: 'Vorsicht oben. Und unten. Hier läuft alles.', plausch: [['Der Riemen quietscht.', 'Er singt.', 'Dann singt er falsch.']],
        sagt: ['Die Welle unter der Decke treibt seit elf Jahren alles an. Auch die Kasse. Bei Flaute rechne ich langsam.', 'Ein Zahnrad allein ist ein Briefbeschwerer. Zwei sind eine Maschine.', 'Von der großen Bahn kommt jeden Winter ein Eimer Zahnräder. Der Eimer ist auch zu verkaufen.'], rat: 'weste' },
      { k: 'lehrling', name: 'Lehrling Pepe', ort: 'park-mechanikerladen.zahnraeder', platz: 'verkauf', was: 'parkartikel', tut: 'sortiert Zahnräder', look: { hemd: '#2F4A6B', hose: '#28282F', haar: '#7A4A2E', kurz: true }, als: { hand: 'eimer', handFarbe: '#8A5D36' }, sagt: ['Links zählen, rechts zählen. Es sind immer eins mehr als gestern. Fragen Sie nicht.', 'Wer eine Mechanikerhose trägt, wird hier alles gefragt. Ich weiß, wovon ich rede.'], rat: 'latzhose' },
    ] },
  { id: 'schiffskammer', name: 'Die Schiffskammer', wo: 'park-schiffskammer', kasse: 'park-schiffskammer.kasse', text: 'Die Regale sind Spanten, der Boden knarrt nach Backbord. Hier kauft, wer nie fährt.',
    klang: [{ rauschen: { laut: 0.18, tief: 700 } }],
    stellen: [{ ort: 'park-schiffskammer.kasse', platz: 'kasse', name: 'Kasse' }, { ort: 'park-schiffskammer.regale', platz: 'verkauf', was: 'modellschiffe' }, { ort: 'park-schiffskammer.regale', platz: 'verkauf', was: 'seekarten' }, { ort: 'park-schiffskammer.regale', platz: 'verkauf', was: 'muetzen' }],
    waren: [
      ['dreimaster', 'Dreimaster „Hildegard“', 89, 'Ein Meter zehn, vierzig Segel, von Hand getakelt. Zum Hinstellen, nicht zum Baden.', 'Der Name stand schon dran. Hildegard glaubt das nicht.', { stellt: { sagt: 'Volle Segel, kein Wind. Sie steht da, als käme gleich einer.', text: 'In See stechen', tat: 'Christian pustet. Das Großsegel bläht sich. Alle Mann bleiben an Bord, es ist ja nur das Zimmer.', wirkung: { laune: 6 } } }, true],
      ['buddelschiff', 'Buddelschiff', 24, 'Wie das Schiff in die Flasche kam, verrät keiner. Zum Hinstellen.', 'Viktor hält es gegen das Licht und sucht die Naht.', { stellt: { sagt: 'Ein Schiff in einer Flasche. In der Flasche ist Flaute.', text: 'Sturm machen', tat: 'Ihr kippt die Flasche. Das Schiff kentert nicht. Das ist mehr, als man von euch sagen kann.', wirkung: { laune: 4 } } }],
      ['kapitaensmuetze', 'Kapitänsmütze', 29, 'Weiß, Goldkordel, Anker. Sieht nach Befehl aus und kommt durch jede feine Tür.', 'Alle stehen gerade. Es hält ungefähr eine Minute.', kopf('kapitaensmuetze', 'schick', 'maritim')],
      ['troyer', 'Troyer „Nordwest“', 45, 'Dicke Wolle mit Reißverschluss. Hält warm, auch wenn der Wind Meinung hat.', 'Kratzt. Das ist die Qualität.', oben('troyer', 'warm', 'maritim')],
      ['oelzeug', 'Ölzeug mit Südwester', 55, 'Gelb, dicht, laut. Regen perlt ab, Eleganz auch.', 'Ab jetzt ist Regen nur noch ein Geräusch.', oben('oelzeug', 'regenfest', 'maritim')],
      ['fernrohr', 'Fernrohr', 39, 'Messing, dreimal ausziehbar. Man sieht damit, wo die Schlangen am kürzesten sind.', 'Christian sieht als Erstes in fremde Portemonnaies. Reflex.', { benutzen: { text: 'Hindurchsehen', bleibt: true, sagt: blick } }],
      ['kompass', 'Kompass, leicht verstellt', 19, 'Zeigt nach Norden, wenn man ihm gut zuredet.', 'Die Nadel dreht sich zum Imbiss. Kapitän Sturmwind sagt, das sei normal.', { benutzen: { text: 'Nadel fragen', wenn: { einmal: 'shops-kompass' }, sperre: 'Die Nadel hat heute schon alles gesagt.', bleibt: true, wirkung: taeglich('kompass', { laune: 3 }), sagt: k => `Die Nadel zittert und zeigt auf: ${['die Hafenkneipe', 'das Kesselhaus', 'das Arktische Café', 'das Dschungelcamp', 'den Eiskiosk', 'Hildegard'][Math.floor(rnd(k.l.tag, 91) * 6)]}. Ihr folgt ihr. Man soll nicht gegen die Physik leben.` } }],
      ['seekarte', 'Seekarte mit Fehlern', 15, 'Der Hafen von oben. Drei Kreuze, eins davon im Kästchen: Das liegt unter dem Hafen.', 'Die Kreuze stehen jetzt im Plan, Ebene „Seekarte“. Das im Kästchen liegt unten in den Servicegängen. Der Zeichner war nie hier.', { plan: true }],
    ],
    leute: [
      { k: 'kasse', name: 'Herr Klüver', ort: 'park-schiffskammer.kasse', was: 'kasse', tut: 'takelt eine Flasche auf', look: { hemd: '#2F4A6B', hose: '#F4EFE4', haar: '#C9C4BC', hut: 'kappe' }, als: { hand: 'glas', handFarbe: '#C6E2EC' }, nah: 'Nicht anlehnen. Das Regal ist ein Schiff.', sagt: ['Die Regale stammen von einem Kutter. Er hat es nicht mehr gebraucht.', 'Vierzig Segel, und der Kunde fragt, ob es schwimmt.', 'Kapitän Sturmwind kauft hier nie. Er sagt, er habe schon ein Schiff verloren.'], rat: 'kapitaensmuetze' },
      { k: 'beratung', name: 'Frau Wanten', ort: 'park-schiffskammer.regale', was: 'beratung', tut: 'berät am Kartentisch', look: { hemd: '#F4EFE4', hose: '#2F4A6B', haar: '#7A4A2E' }, als: { hand: 'buch', handFarbe: '#2F6F8F' }, nah: 'Suchen Sie Küste oder Horizont?', sagt: ['Die Karten stimmen. Nur das Wasser hat sich bewegt.', 'Drei Kreuze. Fragen Sie mich nicht, ich habe es dem Zeichner auch verboten.'], rat: 'fernrohr' },
    ] },
  { id: 'tempelwaechter', name: 'Der Tempelwächter', wo: 'park-pyramide.tempelwaechter', kasse: 'park-pyramide.tempelwaechter', text: 'Helme, Laternen, Funde. Ein Teil davon ist alt, ein Teil ist ehrlich.',
    klang: [{ rauschen: { laut: 0.1, tief: 300 } }],
    stellen: [{ ort: 'park-pyramide.tempelwaechter', platz: 'kasse', i: 0, name: 'Kasse' }, { ort: 'park-pyramide.tempelwaechter', platz: 'regal', was: 'huete' }, { ort: 'park-pyramide.tempelwaechter', platz: 'regal', was: 'masken' }, { ort: 'park-pyramide.tempelwaechter', platz: 'regal', was: 'postkarten' }],
    waren: [
      ['tropenhelm', 'Tropenhelm', 29, 'Kork, Lederband. Schützt vor Sonne, Kokosnüssen und Fragen.', 'Im Februar. In einer Pyramide. Er steht euch trotzdem.', kopf('tropenhelm', 'abenteuer')],
      ['expeditionsweste', 'Expeditionsweste', 45, 'Vierzehn Taschen. In der dreizehnten steckt schon ein Keks.', 'Der Keks war gut. Es bleiben dreizehn Taschen und eine Frage.', oben('expeditionsweste', 'abenteuer')],
      ['maske', 'Kopftuch des Pharao', 35, 'Gold und Blau, aus Pappe und Überzeugung. Das Gesicht bleibt frei, die Würde nicht.', 'Christian verlangt, dass sich jemand verbeugt. Viktor sucht etwas am Boden, das zählt.', kopf('maske', 'peinlich', 'abenteuer')],
      ['laterne', 'Grubenlaterne', 24, 'Kupfer, echtes Glas, falsches Feuer. Leuchtet in der Hand und auf dem Kaminsims.', 'Hildegard sagt, die nimmt sie mit aufs Klo. Der Weg nachts ist lang.', { platz: 'hand', tags: ['licht', 'abenteuer'], zeichne: { form: 'lampe', farbe: '#FFE58A' }, stapel: 2, stellt: { sagt: 'Sie flackert, obwohl nichts brennt. Dafür hat jemand lange studiert.', text: 'Heller drehen', tat: 'Der Schatten von Micha wird doppelt so groß. Micha gefällt das.', wirkung: { laune: 3 } } }],
      ['grabungsset', 'Grabungsset', 19, 'Kelle, Pinsel, Knieschoner. Gegraben wird hinten im Laden in der Kiste, dreimal am Tag.', 'Die Kiste steht rechts im Laden. Herr Nassar tut so, als wüsste er nicht, was drin ist.', { stapel: 1 }],
      ['mumie', 'Mumie „Herbert“, lebensgroß', 149, 'Gewickelt, freundlich, schwer. Zum Hinstellen. Nachts leuchten die Augen, sagt der Beipackzettel.', 'Zwei Mann tragen ihn hinaus. Er winkt.', { stellt: { sagt: 'Herbert steht. Herbert steht immer. Hat er sich bewegt?', text: 'Hand schütteln', tat: 'Sein Händedruck ist fester als der von Micha. Danach zählt ihr alle eure Finger.', wirkung: { laune: 7 } } }, true],
      ['postkarten', 'Postkarten, zehn Stück', 8, 'Pyramide bei Sonnenuntergang. Die Sonne ist gemalt. Schreiben, einwerfen, am nächsten Tag kommt Antwort.', 'Zehn Karten, zehn Briefmarken, null Ideen.', { stapel: 10, menge: 10, post: true }],
      ['papyrus', 'Papyrus, garantiert alt', 15, 'Schatzkarte vom Dschungel. Vier Kreuze, eins davon im Kästchen: Das liegt in der Pyramide. Der Kaffeefleck ist original.', 'Die Kreuze stehen jetzt im Plan, Ebene „Papyrus“. Das im Kästchen liegt in der Pyramide, am Gang zur Wildwasserbahn. Der Fleck ist kein Kreuz.', { plan: true }],
    ],
    leute: [
      { k: 'kasse', name: 'Herr Nassar', ort: 'park-pyramide.tempelwaechter', was: 'verkauf', i: 0, tut: 'poliert Skarabäen', look: { haut: '#C68C5E', hemd: '#7A2438', hose: '#E2C48A', haar: '#1E1A18' }, als: { hand: 'handtuch' }, nah: 'Willkommen. Bitte nichts aufwecken.', sagt: ['Alles hier ist dreitausend Jahre alt. Außer dem, was neu ist. Das ist billiger.', 'Das Regal dahinten? Bücher. Nur Bücher. Bitte nicht zu fest ziehen.', 'Herbert hat schon mal einer umgetauscht. Er war am nächsten Morgen wieder hier.'], rat: 'tropenhelm' },
      { k: 'hilfe', name: 'Amina', ort: 'park-pyramide.tempelwaechter', was: 'verkauf', i: 2, tut: 'bürstet Sand aus der Kiste', look: { haut: '#8A5A3A', hemd: '#E2C48A', hose: '#6B4A2E', haar: '#1E1A18' }, als: { hand: 'besen' }, sagt: ['Morgens vergrabe ich, abends graben die Kinder aus. Ein ehrlicher Kreislauf.', 'Den Helm bitte nicht im Tempelsaal tragen. Madame Zineb hat da eine Liste.'], rat: 'grabungsset' },
    ] },
  { id: 'arktisstation', name: 'Die Arktisstation', wo: 'park-arktisstation', kasse: 'park-arktisstation.kasse', text: 'Expeditionslager: alles, was einen Winter überlebt. Und Plüsch.',
    klang: [{ rauschen: { laut: 0.25, tief: 900 } }],
    stellen: [{ ort: 'park-arktisstation.kasse', platz: 'kasse', name: 'Kasse' }, { ort: 'park-arktisstation.kleidung', platz: 'regal', was: 'parkas' }, { ort: 'park-arktisstation.souvenirs', platz: 'regal', was: 'souvenirs' }, { ort: 'park-arktisstation.fotos', platz: 'regal', was: 'polarlichtfotos' }],
    waren: [
      ['parka', 'Parka „Minus vierzig“', 99, 'Daunen, Fellkragen, wasserdicht. Man hört nichts mehr, das ist auch schön.', 'Drinnen Sauna, draußen Februar. Der Reißverschluss entscheidet.', oben('parka', 'warm', 'regenfest')],
      ['fellmuetze', 'Fellmütze mit Ohren', 35, 'Kunstfell. Die Ohrenklappen klappen, wenn man rennt.', 'Viktor hört damit nichts. Er ist sehr zufrieden.', kopf('fellmuetze', 'warm')],
      ['elchpulli', 'Strickpullover mit Elch', 49, 'Handgestrickt, warm. Die Nase vom Elch leuchtet nicht. Noch nicht.', 'Hildegard prüft die Maschen. Drei sind falsch. Sie sagt nicht, welche.', oben('elchpulli', 'warm', 'peinlich')],
      ['stiefel', 'Schneestiefel', 69, 'Bis minus vierzig, innen Lammfell. Man geht darin wie ein Pinguin mit Plan.', 'Warme Füße. Der Rest des Menschen zieht nach.', { platz: 'fuss', tags: ['warm'], ...an('stiefel'), stapel: 5 }],
      ['handwaermer', 'Handwärmer, drei Stück', 6, 'Knicken, kneten, warm. Reicht für eine Schlange.', 'Drei Stück. Micha knickt den ersten schon hier.', { stapel: 9, menge: 3, benutzen: { text: 'Knicken', wirkung: { nimm: 'shops-handwaermer', laune: 3, nass: -20, zustand: { 'kueche-warm': 60 } }, sagt: 'Es knackt, dann wird es warm. Beste Erfindung nach dem Bett.' } }],
      ['schneekugel', 'Schneekugel mit Station', 19, 'Einmal schütteln, eine Minute Winter. Zum Hinstellen.', 'Drinnen schneit es. Draußen auch. Man verliert den Überblick.', { stellt: { sagt: 'Eine kleine Station unter Glas. Wenn man genau hinsieht, brennt Licht.', text: 'Schütteln', tat: 'Schneesturm auf sechs Zentimetern. Der kleine Forscher da drin hat es kommen sehen.', wirkung: { laune: 4 }, heiss: 5 } }],
      ['polarlicht', 'Polarlichtfoto im Leuchtrahmen', 39, 'Aufgenommen am Dach, 23:40 Uhr. Leuchtet die ganze Nacht. Zum Hinstellen.', 'Grün, violett, grün. Hildegard fragt, ob man das leiser stellen kann.', { stellt: { sagt: 'Das Licht wandert über die Wand. Grün, dann violett, dann wieder grün.', text: 'Eine Weile zusehen', tat: 'Zehn Minuten sagt keiner etwas. Das hat noch nie ein Bild geschafft.', wirkung: { erholung: 6, laune: 3 } } }],
      ['eisbaer', 'Eisbär „Bodo“, Plüsch', 45, 'So groß wie Hildegard, nur weicher. Zum Hinstellen.', 'Er passt durch keine Tür, durch die Christian auch will. Der Bote übernimmt.', { stellt: { sagt: 'Bodo sitzt. Er trägt Schal und keine Verantwortung.', text: 'Umarmen', tat: 'Er gibt nach. Endlich einer.', wirkung: { laune: 6, erholung: 4 } } }, true],
      ['polarkarte', 'Expeditionskarte', 15, 'Eis, Eis, ein Kreuz im Kästchen, Eis. Das Kästchen ist die Polarlichterhalle. Die Expedition kam zurück, aber sie redet nicht darüber.', 'Das Kreuz steht jetzt im Plan, Ebene „Expeditionskarte“. Es liegt drinnen, in der Polarlichterhalle, ganz hinten rechts im Eis.', { plan: true }],
    ],
    leute: [
      { k: 'kasse', name: 'Jorunn', ort: 'park-arktisstation.kasse', was: 'kasse', tut: 'faltet Pullover', look: { hemd: '#B03B2B', hose: '#2F4A6B', haar: '#E8DCC0' }, als: { hand: 'tuete', handFarbe: '#F4EFE4' }, nah: 'Tür zu. Es zieht bis zum Nordpol.', sagt: ['Minus vierzig ist keine Temperatur, das ist eine Haltung.', 'Bodo ist der dritte Bodo. Die ersten beiden wohnen jetzt bei einer Familie in Bochum.', 'Die Fotos macht Eskil vom Dach. Er friert für die Kunst, ich verkaufe sie.'], rat: 'parka' },
      { k: 'verkauf', name: 'Eskil', ort: 'park-arktisstation.souvenirs', was: 'verkauf', tut: 'staubt Schneekugeln ab', look: { hemd: '#2F6F8F', hose: '#28282F', haar: '#C98A3C', hut: 'kappe' }, als: { hand: 'handtuch' }, sagt: ['Das Bild im Leuchtrahmen ist von mir. Dreiundzwanzig Uhr vierzig, minus elf Grad, ein Handschuh.', 'Wer die Kugel schüttelt, bekommt Schnee. Wer mich schüttelt, bekommt Kaffee.'], rat: 'polarlicht' },
    ] },
];

// ---------- Beratung: nach Wetter und nach dem, was man anhat ----------
const hatJeder = (k, tag) => k.team.every(w => als(k.s, w, () => traegt(k.s, { tag })));
function empfehle(k, L, p) {
  const da = id => L.waren.some(w => w[0] === id), name = id => L.waren.find(w => w[0] === id)[1];
  if (k.l.wetter?.regen && !hatJeder(k, 'regenfest')) for (const id of ['oelzeug', 'parka']) if (da(id)) return `Bei dem Wetter? ${name(id)}. Dann werdet ihr draußen nicht mehr nass und kommt überall trocken hinein.`;
  if (!hatJeder(k, 'warm')) for (const id of ['parka', 'troyer']) if (da(id)) return `Februar. ${name(id)}. In die Eisbar kommt man damit auch ohne Umhang.`;
  if (!hatJeder(k, 'schick')) for (const id of ['weste', 'kapitaensmuetze']) if (da(id)) return `Schon im Tempelsaal gegessen? Da kommt nur hinein, wer etwas Feines trägt. ${name(id)}, und die Garderobe könnt ihr euch sparen.`;
  const w = L.waren.find(x => x[0] === p.rat); return `${w[1]}. ${w[3]}`;
}

export function laden(L) {
  const l = { id: L.id, sim: L.id, wo: L.wo, zeiten: ZEITEN, eigeneZeiten: true }, id = `shops-${L.id}`, offenJetzt = k => lage(k, l).offen, zu = k => lage(k, l).grund;
  const posten = L.waren.map(([w, name, euro, text, sagt, x, sperrig]) => { const d = `shops-${w}`, gib = x.menge ? { [d]: x.menge } : d, eins = sperrig || x.plan || x.stapel === 1 || !!x.stellt || w === 'taschenuhr' || w === 'fernrohr' || w === 'kompass' || w === 'becher' || w === 'zahnrad';
    return { id: `${d}-kauf`, name, euro, bild: BILD + w, text: sperrig ? `${text} Bringt der Bote.` : text, wirkung: sperrig ? [{ gib }, schicke(d)] : { gib }, sagt: sperrig ? `${sagt} In einer Stunde steht es in der Suite.` : sagt, ...(eins && { wenn: k => !besitzt(k, d), sperre: 'Habt ihr schon. Zwei davon sind eine Sammlung, und die muss einer abstauben.' }) }; });
  const dinge = Object.fromEntries(L.waren.map(([w, name, , text, , { stellt, plan, menge, post, ...x }]) => [`shops-${w}`, { name, bild: BILD + w, stapel: 1, text: plan ? `${text} Zu sehen im Plan.` : stellt ? `${text} Der Platz dafür ist eure Suite 528 im Hafenhotel, dort steht „Andenken aufstellen“.` : text, ...x, tags: ['shops', ...(x.tags || [])] }]));
  return {
    orte: { [L.kasse]: { offen: offenJetzt, zu, klang: L.wo === L.kasse ? L.klang : null }, ...(L.wo !== L.kasse && { [L.wo]: { klang: L.klang } }) },
    karten: { [id]: { name: L.name, text: L.text, ort: L.kasse, wo: L.name, ruf: 'shops', warte: 0.6, dauert: 2, stueck: true, warteText: 'Wird eingepackt.', ...ZETTEL, zettel: 'auf den Zettel', posten } },
    dinge,
    stellbar: L.waren.filter(w => w[5].stellt).map(([w, name, , , , x, gross]) => ({ gross, id: `shops-${w}`, bild: BILD + w, name, ...x.stellt })),
    punkte: L.stellen.map((s, i) => ({ id: `${id}-k${i}`, name: s.name || L.name, zeichen: 'karte', klein: i > 0, ...s, tun: { karte: id } })),
    figuren: L.leute.map(p => ({ id: `${id}-${p.k}`, name: p.name, look: { kurz: false, ...p.look }, tags: ['personal', 'verkauf'], versatz: 0, zeigName: true, tag: dienst(l, p), anker: LADENTAG(L.id, [[540, 1200]]), ...(p.nah && { nah: [{ r: 3, wenn: offenJetzt, sagt: p.nah }] }), ...(p.plausch && { plausch: p.plausch }), rede: [
      { wenn: k => !offenJetzt(k), sagt: k => `${zu(k)} Aber schauen Sie ruhig. Schauen kostet erst ab ${uhrwort(oeffnet(k.s))}.` },
      { sagt: p.sagt, wahl: [{ text: 'Was gibt es zu kaufen?', tun: { karte: id } }, { text: 'Was raten Sie uns?', sagt: k => empfehle(k, L, p) },
        { text: 'Einkäufe ins Hotel bringen lassen', wenn: k => sendbar(k).length > 0, wirkung: schicke(null, 'hotel'), sagt: k => `${und(sendbar(k, true))}: in einer Stunde in der Suite. Was ihr anhabt, behaltet ihr an.` },
        { text: 'Einkäufe zum Ausgang bringen lassen', wenn: k => sendbar(k).length > 0, wirkung: schicke(null, 'ausgang'), sagt: 'Schließfach 528, im Eingangsgebäude bei den Kassen. Der Bote geht gleich los.' }] }] })),
  };
}
export default LAEDEN;
