// Ibiza-Welt, Paket „lokale“: Restaurants, Cafés und Imbisse von Ibiza-Stadt (Parzellen stadt.lokal-01 bis -15, Innenraum stadt-lokal).
// bau.js Baukasten (Zettel, Rechnung, Trinkgeld, Zeche prellen, Wirt) · lokale.js vierzehn Lokale · fein.js das feine Lokal mit Innenraum.
// Übergabe, Kennungen und Ausprobieren: docs/ibiza/lokale.md. Alle Lokale, Wirte, Karten und Preise sind erfunden.
import { zugang } from '../kern.js';
import { L, ORT, clean, lokal, st, summe, verbot, flag, fmt } from './bau.js';
import { LOKALE, TURISTEN } from './lokale.js';
import fein, { L07, RAUM } from './fein.js';

const ALLE = [...LOKALE, L07].sort((a, b) => a.nn.localeCompare(b.nn)), TEILE = [...ALLE.map(lokal), fein];
const liste = was => TEILE.flatMap(t => t[was] || []), obj = was => Object.assign({}, ...TEILE.map(t => t[was] || {}));
const orte = {}; for (const t of TEILE) for (const [o, r] of Object.entries(t.orte || {})) orte[o] = orte[o] ? { ...orte[o], ...r, zugang: [...(orte[o].zugang || []), ...(r.zugang || [])] } : r;

// ---------- Schlepper: fangen einen vor der Tür ab, Hungrige von weiter weg ----------
const SCHLEPPER = [
  { nn: '01', id: L('schlepper-01'), name: 'Tolo', look: { hemd: '#E0C23C', haar: '#2B2B2B', hand: 'klemmbrett' }, von: '11:00', ruft: 'Amigo! Nur schauen! Bester Fisch am Hafen!', hunger: 'Amigo! Du hast Hunger. Ich sehe das von hier!',
    sagt: ['„Frischer Fisch, schöner Tisch, Blick auf Yacht! Karte mit Fotos! Nur schauen, kostet nichts!“ Er hat dich schon am Ellbogen.', '„Du siehst aus wie einer, der Fisch mag. Ich sehe so etwas. Komm, komm, komm.“'],
    sitzt: k => { if (!summe(k, '01')) st(k).zettel['01'] = [['Platzgebühr', 200]]; }, satz: 'Du sitzt. Vor dir liegt eine Karte mit Fotos. Auf dem Zettel steht schon etwas: Platzgebühr.' },
  { nn: '04', id: L('schlepper-04'), name: 'Xesca mit den Zetteln', look: { hemd: '#B0392E', haar: '#6B3F2A', hand: 'brief' }, von: '18:00', ruft: 'Pizza! Bis vier Uhr früh! Nimm einen Zettel!', hunger: 'Du da! Du fällst gleich um. Pizza. Jetzt.',
    sagt: ['„Pizza bis vier Uhr früh, Stück vom Blech sofort!“ Sie drückt dir einen Zettel in die Hand und noch einen in die Tasche.', '„Der Ofen ist heiß, der Tisch ist frei. Was willst du mehr?“'],
    sitzt: null, satz: 'Du sitzt vor dem Mitternachtsofen. Gino schaut herüber und hebt fragend ein Blech.' },
];
const sitz = S => ({ versetze: { ort: ORT(S.nn), platz: 'sitz' }, zaehle: 'lokale-geschleppt', tagebuch: `Vom Schlepper ins ${ALLE.find(x => x.nn === S.nn).name} gesetzt worden.` });
const setz = S => [{ wirkung: sitz(S) }, ...(S.sitzt ? [{ wirkung: S.sitzt }] : [])];
const schlepperRede = S => [{ sagt: S.sagt, wahl: [
  { text: 'Nein, danke.', chance: { basis: 0.75, zustand: { hungrig: -0.5, betrunken: -0.15 } }, gut: { sagt: 'Er lässt los. Fast. Die Karte hast du trotzdem in der Hand.', wirkung: { laune: 1 } }, schlecht: { sagt: `Du hast Nein gesagt. Der Magen hat Ja gesagt. ${S.satz}`, wirkung: setz(S) } },
  { text: 'Na gut. Nur schauen.', sagt: `„Nur schauen“ ist hier ein Tisch für vier. ${S.satz}`, wirkung: setz(S) },
  { text: 'Hildegard fragt, was das Brot kostet', wenn: { team: 'hildegard' }, sagt: `„Brot? Brot ist Geschenk, Señora!“ Hildegard merkt sich das. Wörtlich. ${S.satz}`, wirkung: [{ wirkung: { flag: { [L(`brot-${S.nn}`)]: true } } }, ...setz(S)] },
  { text: 'Viktor fragt, ob es Stühle gibt', wenn: { team: 'viktor' }, sagt: '„Stühle! Mit Kissen!“ Viktor sitzt schon. Die anderen stehen noch und haben nichts mehr zu entscheiden.', wirkung: [{ wirkung: { erholung: 4 } }, ...setz(S)] },
  { text: 'Christian will erst alle Preise in Sats', wenn: { team: 'christian' }, chance: { basis: 0.65, zustand: { hungrig: -0.2 } }, gut: { sagt: 'Der Schlepper rechnet. Er verrechnet sich. Christian korrigiert ihn, mit Kurs von heute. Der Schlepper sucht sich jemand anderen.', wirkung: { laune: 4, zaehle: 'lokale-schlepper-los' } }, schlecht: { sagt: `„Sats, Euro, alles gut, Amigo!“ ${S.satz}`, wirkung: setz(S) } },
] }];
const frei = S => k => verbot(k, S.nn) || summe(k, S.nn) > 0 || !zugang(ORT(S.nn), k).ok;
const schlepper = {
  figuren: SCHLEPPER.map(S => ({ id: S.id, name: S.name, zeigName: true, tags: ['lokale-schlepper'], look: S.look, tag: [{ von: '05:30', weg: true }, { von: S.von, ort: ORT(S.nn), platz: 'schlange', tut: 'fängt Gäste ab' }, { von: '23:30', weg: true }], rede: schlepperRede(S) })),
  wachen: SCHLEPPER.flatMap(S => [
    { id: L(`fang-${S.nn}-hunger`), name: 'Schlepper', figur: S.id, wenn: { zustand: 'hungrig', raum: 'stadt', jagd: false }, ausser: frei(S), r: 9, frist: 0.8, pause: 120, ruft: S.hunger, folge: { wirkung: { zaehle: 'lokale-abgefangen' }, rede: schlepperRede(S) } },
    { id: L(`fang-${S.nn}`), name: 'Schlepper', figur: S.id, wenn: { ohne: 'hungrig', raum: 'stadt', jagd: false }, ausser: frei(S), r: 3.5, frist: 2.2, pause: 240, ruft: S.ruft, folge: { wirkung: { zaehle: 'lokale-abgefangen' }, rede: schlepperRede(S) } }]),
};

// ---------- Schlange am Imbiss, Gäste auf den Terrassen ----------
const steh = (von, bis) => [{ von, schlange: 'lokale-imbiss', tut: 'steht am Imbiss an' }, { von: bis, weg: true }];
const gast = (id, name, mittag, abend, x) => ({ id: L(`gast-${id}`), name, n: 2, zusammen: true, tags: ['lokale-gast'], look: x.look,
  tag: [{ von: '05:30', weg: true }, { von: '13:10', ort: ORT(mittag), platz: 'sitz', tut: 'isst zu Mittag', als: { hand: 'glas' } }, { von: '15:20', weg: true }, { von: '20:20', ort: ORT(abend), platz: 'sitz', tut: 'isst zu Abend', als: { hand: 'glas' } }, { von: '22:50', weg: true }],
  nah: [{ r: 3, sagt: x.nah, einmal: 'tag' }], plausch: x.plausch, rede: [{ sagt: x.sagt }] });
const leute = {
  // Kopf an der Luke, von dort den Gehweg hinunter: Die Stelle „schlange“ der Parzelle und alles darüber liegt auf der Fahrbahn der Avinguda
  schlangen: { 'lokale-imbiss': { kopf: { ort: ORT('11'), platz: 'tuer' }, richtung: [0, 1], ort: ORT('11'), ab: ['11:00', '03:00'], takt: 4, laenge: 10 } },
  aktivitaeten: {
    'lokale-anstehen': { form: 'anstehen', name: 'Anstehen am Imbiss', text: 'Hinten anstellen. Kiko ist schnell, die Schlange nicht.', ort: ORT('11'), schlange: 'lokale-imbiss', ruf: 'wirte', min: 4, dran: { karte: L('11') },
      vor: { plaetze: 2, chance: { kunst: 'bluff', basis: 0.25, zustand: { betrunken: -0.15 } }, gut: { sagt: '„Ich hatte vorbestellt.“ Keiner hier hat je vorbestellt. Es wirkt trotzdem.' }, schlecht: { sagt: 'Kiko, ohne aufzusehen: „Hinten anstellen. Und für dich das Brot von gestern.“', wirkung: { ruf: { wirte: -2 }, laune: -2 } } } },
    'lokale-sitzen': { form: 'dauer', name: 'Sitzen bleiben', text: 'Ein Kaffee reicht für Stunden. Hier hat es keiner eilig, am wenigsten der Kellner.', knopf: 'Sitzen bleiben', ort: ORT('13'), platz: 'sitz', min: 90, sek: 7, wirkt: { erholung: 28, laune: 8 },
      wenn: k => summe(k, '13') > 0, sperre: 'Erst etwas bestellen. Ein Kaffee reicht. Für Stunden.', ende: { zaehle: 'lokale-gesessen', flag: { 'lokale-stamm-13': '+1' }, tagebuch: 'Anderthalb Stunden im Café gesessen. Mit einem Kaffee.' }, abbruch: { laune: -1 } },
  },
  figuren: [
    { id: L('hungrige'), name: 'Hungrige', n: 5, versatz: 1, // alle kommen fast zugleich, bedient wird alle vier Minuten: Nur so steht wirklich eine Schlange
      tags: ['lokale-gast'], look: { kurz: true }, tag: [{ von: '05:30', weg: true }, ...steh('12:30', '12:56'), ...steh('13:00', '13:40'), ...steh('21:00', '21:26'), ...steh('21:30', '22:10'), ...steh('01:00', '01:26'), ...steh('01:30', '02:10')],
      plausch: [['Wie lange stehst du schon?', 'Seit dem Tintenfisch von dem da vorn.'], ['Der heißt „Ràpid“.', 'Der Name ist älter als die Schlange.']], rede: [{ sagt: ['„Lende mit Käse. Das nehmen alle. Deshalb dauert es.“', '„Nicht drängeln. Kiko sieht alles.“'] }] },
    gast('a', 'Paar aus dem Norden', '01', '02', { look: { hut: 'stroh' }, nah: 'Pst. Hier kostet das Brot extra. Und der Blick. Steht ganz unten im Fenster.', plausch: [['Auf dem Foto waren es mehr Ringe.', 'Auf dem Foto warst du auch jünger.']], sagt: ['„Wir sind reingefallen. Sie müssen ja nicht.“'] }),
    gast('b', 'Zwei von hier', '12', '09', { look: { hemd: '#3B5B7A' }, nah: 'Bei Vicent fragt man nicht nach der Karte. Man isst.', plausch: [['Was gibt es heute?', 'Was es gibt.']], sagt: ['„In der Bodega oben kennt man uns. Deshalb bekommen wir die andere Karte.“'] }),
    gast('c', 'Wanderer mit Stöcken', '08', '14', { look: { hut: 'kappe', kurz: true }, nah: 'Mittags das Menü! Neunhundert! Für drei Gänge!', plausch: [['Abends kostet der Schinken allein mehr.', 'Deshalb essen wir mittags zweimal.']], sagt: ['„Pep hat heute nur, was im Netz war. Das ist das Schöne. Und das Problem.“'] }),
    gast('d', 'Alte Herren', '13', '13', { look: { haar: '#EFEFEF', hemd: '#FFFFFF' }, nah: 'Setz dich. Hier steht keiner auf, bevor der Schatten wandert.', plausch: [['Hat er die Rechnung gebracht?', 'Seit 1987 nicht.']], sagt: ['„Man legt das Geld unter die Tasse. Bartomeu zählt es nie. Es stimmt immer.“'] }),
  ],
};

// ---------- Dinge, Zustände, Sammlungen, Sprüche ----------
const INSEL = [['arros', 'Arròs a banda', 'Reis im Fischsud, der Fisch daneben.', 'Im Arròs a Banda am Hafen, zu zweit.'], ['sobrassada', 'Sobrassada', 'Die rote Streichwurst der Inseln.', 'Am Spieß oder in der Bodega.'], ['ensaimada', 'Ensaïmada', 'Schnecke aus Schmalzteig.', 'Beim Bäcker, vor elf.'],
  ['flao', 'Flaó', 'Käsekuchen mit Minze und Anis.', 'Beim Bäcker am Markt.'], ['orelletes', 'Orelletes', 'Anisgebäck in Ohrform.', 'Beim Bäcker.'], ['mandelkuchen', 'Mandelkuchen', 'Nur Mandeln, Eier, Zucker, Zitrone.', 'Beim Bäcker, vor elf.'], ['brot', 'Belegtes Brot', 'Mit Tomate eingerieben.', 'Bäcker, Imbiss oder Café.'],
  ['bauernsalat', 'Bauernsalat mit Trockenfisch', 'Zwieback, Tomate, Fisch von der Leine.', 'An der Plaça de Vila.'], ['greixonera', 'Greixonera', 'Pudding aus Ensaïmadas von gestern.', 'An der Plaça de Vila.'], ['hierbas', 'Hierbas ibicencas', 'Der Kräuterlikör der Insel.', 'In der Bodega, auf der richtigen Karte.'],
  ['frigola', 'Frígola', 'Thymianlikör.', 'In der Bodega, auf der richtigen Karte.'], ['caleta', 'Café caleta', 'Kaffee mit Rum, Zimt und Zitrone, angezündet.', 'In der Bodega oder im feinen Lokal.'], ['matanca', 'Arròs de matança', 'Reis vom Schlachtfest.', 'Dienstags bei Vicent.'],
  ['sofrit', 'Sofrit pagès', 'Der Bauerntopf.', 'Mittwochs bei Vicent.'], ['bullit', 'Bullit de peix', 'Erst der Fisch, dann der Reis aus dem Sud.', 'Bei Pep, wenn es im Netz war.'], ['guisat', 'Guisat de peix', 'Fischeintopf mit Safran.', 'Bei Pep, wenn es im Netz war.'], ['borrida', 'Borrida de ratjada', 'Rochen in Mandelsoße.', 'Bei Pep, an guten Tagen.']];
const ART = { '01': 'Fisch am Kai', '02': 'Reis am Hafen', '03': 'Spieße', '04': 'Pizza bis vier', '05': 'Eis', '06': 'Bäckerei', '07': 'fein', '08': 'Tapas', '09': 'Bodega', '10': 'Saft', '11': 'Imbiss', '12': 'Mittagstisch', '13': 'Café', '14': 'Fisch', '15': 'Wein' };
const inhalt = {
  dinge: {
    'lokale-ensaimada': { name: 'Ensaïmada in der Schachtel', text: 'Achteckig, mit Schnur. Hält bis zum Flughafen, wenn man nicht hineinschaut.', stapel: 2, benutzen: { wirkung: { satt: 22, 'gastro-zucker': 20, laune: 6, dauert: 10 }, sagt: 'Puderzucker bis zum Ellbogen.' } },
    'lokale-bocata': { name: 'Belegtes Brot', text: 'In Papier gewickelt. Für den Weg nach oben.', stapel: 3, benutzen: { wirkung: { satt: 24, laune: 3, dauert: 10 }, sagt: 'Tomate, Schinken, Öl. Das Papier ist durch.' } },
    'lokale-wein': { name: 'Flasche von der Vinya Alta', text: 'In Seidenpapier. Als Geschenk gedacht.', stapel: 2, benutzen: { wirkung: { pegel: 30, laune: 10, dauert: 20 }, sagt: 'Aus der Flasche. Thibault spürt es bis hinauf zum Carrer Major.' } },
    'lokale-flasche': { name: 'Staubige Flasche, Jahrgang 1998', text: 'Aus dem Keller des Bastió Daurat. Micha kauft so etwas.', stapel: 2, tags: ['diebesgut'], hehler: 1200, benutzen: { wirkung: { pegel: 34, laune: 14, dauert: 20 }, sagt: 'Schmeckt nach Leder, Kirsche und schlechtem Gewissen.' } },
    'lokale-ehrenloeffel': { name: 'Ehrenlöffel', text: 'Golden. Aus Plastik. Für alle vierzig Sorten. Bei Aina gibt er jeden Tag eine Kugel.', stapel: 1, benutzen: { wirkung: { laune: 2 }, sagt: 'Er glänzt. Man sieht sich darin, verkehrt herum.', bleibt: true } },
  },
  zustaende: {
    'lokale-stammtisch': { name: 'Der gute Tisch', art: 'gut', wirkt: { erholung: 6, laune: 4 }, warte: 0.6, erklaert: 'Stammgast: der Tisch im Schatten, und der Kellner kommt zuerst zu dir.' },
    'lokale-fein': { name: 'Fein gegessen', art: 'gut', wirkt: { laune: 6, erholung: 3 }, erklaert: 'Sieben Gänge. Man geht aufrechter.', sprueche: { viktor: ['Sieben Gänge. Ich habe vier gezählt und drei geglaubt.'], hildegard: ['Schön war es. Satt bin ich nicht.'], christian: ['6.500 Sats. Pro Punkt auf dem Teller sind das 900.'] } },
    'lokale-ablenkung': { name: 'Der Koch ist abgelenkt', art: 'gut', erklaert: 'Solange er redet oder zuschaut, sieht er nicht, wer durch seine Küche geht.' },
    'lokale-reisbauch': { name: 'Reisbauch', art: 'schlecht', wirkt: { erholung: -6, laune: -2 }, tempo: 0.9, erklaert: 'Reis aus der Mikrowelle. Er liegt quer.', sprueche: { alle: ['Der Reis ist noch da. Er hat sich hingelegt.'], hildegard: ['Das kommt davon. Vierzig Minuten hätte man warten können.'] } },
    'lokale-schwarzzahn': { name: 'Schwarze Zähne', art: 'schlecht', wirkt: { laune: -1 }, erklaert: 'Tinte vom schwarzen Reis. Lächeln ist gerade keine gute Idee.', sprueche: { hildegard: ['Mach den Mund zu, Junge.'], micha: ['Zeig mal. Krass. Mach noch mal.'] } },
    'lokale-blauzunge': { name: 'Blaue Zunge', art: 'schlecht', erklaert: 'Vom Eis Nummer 36. Geht mit Wasser und Seife ab, oder morgen.', sprueche: { alle: ['Ist meine Zunge noch blau?'], viktor: ['Ich habe eine blaue Zunge. Das ist ein Mangel der Ware.'] } },
    'lokale-knoblauch': { name: 'Knoblauchfahne', art: 'schlecht', warte: 0.8, erklaert: 'Man wird schneller bedient. Damit man schneller geht.', sprueche: { alle: ['Warum treten alle einen Schritt zurück?'], hildegard: ['Knoblauch ist gesund. Für dich. Für uns nicht.'] } },
  },
  sammlungen: {
    'lokale-gegessen': { name: 'Durch die Stadt gegessen', text: 'Jedes Lokal von Ibiza-Stadt einmal, dazu die Küche der Insel.', eintraege: [
      ...ALLE.map(Lk => ({ id: L(`in-${Lk.nn}`), name: Lk.name, text: `${ART[Lk.nn]}. Dort etwas bestellt.`, hinweis: `${ART[Lk.nn]}: ${Lk.zu}` })),
      ...INSEL.map(([id, name, text, hinweis]) => ({ id: L(`g-${id}`), name, text, hinweis })),
      { id: L('g-fang'), name: 'Der eigene Fang', text: 'Selbst mitgebracht, von Pep gekocht.', hinweis: 'Pep von der Barca Vella kocht, was man vom Fischerkai mitbringt.' },
      { id: L('g-fenster'), name: 'Durch das Küchenfenster', text: 'Das feine Lokal durch die Küche verlassen. Ohne die Rechnung.', geheim: true }],
      belohnung: [{ ab: 5, text: 'Fünf Einträge', wirkung: { ruf: { wirte: 3 }, laune: 5 } }, { ab: 15, text: 'Fünfzehn Einträge', wirkung: { sats: 1500, ruf: { wirte: 3 } } }, { ab: 28, text: 'Achtundzwanzig Einträge', wirkung: { gib: { 'lokale-wein': 1 }, ruf: { wirte: 8 } } }] },
    'lokale-eis': { name: 'Vierzig Sorten', text: 'Jede Kugel im Quaranta einmal. Auch die Vierzig.', eintraege: [], belohnung: [{ ab: 10, text: 'Zehn Sorten', wirkung: { laune: 8, ruf: { wirte: 2 } } }, { ab: 25, text: 'Fünfundzwanzig Sorten', wirkung: { sats: 800 } }, { alle: true, text: 'Alle vierzig', wirkung: { gib: { 'lokale-ehrenloeffel': 1 } } }] },
  },
  sprueche: [
    { wenn: { ort: 'kind:lokal' }, wer: 'hildegard', sagt: ['Hier kostet das Wasser Geld.', 'Im Hotel wäre das alles schon bezahlt.', 'Das Brot nehmen wir mit. Das haben wir bezahlt.'] },
    { wenn: { ort: 'kind:lokal' }, wer: 'viktor', sagt: ['Ich sitze. Von mir aus kann es dauern.', 'Preise müssen aushängen. Das ist Gesetz. Auch hier.'] },
    { wenn: { ort: 'kind:lokal' }, wer: 'christian', sagt: ['Ich rechne das kurz in Sats um. … Ich hätte es nicht umrechnen sollen.', 'Für das Geld hätte ich 2013 die ganze Gasse bekommen.'] },
    { wenn: { ort: 'kind:lokal' }, wer: 'micha', sagt: ['Haben die WLAN? Das Passwort steht bestimmt auf der Rechnung.', 'Das Kartengerät ist von 2009. Ich fasse das nicht an. Doch.'] },
    { wenn: { ort: 'kind:lokal' }, wer: 'ramona', sagt: ['Ich rechne mit. Nur damit ihr es wisst.', 'Die Summe unten glaube ich erst, wenn ich sie selbst habe.'] },
    { wenn: { raum: 'stadt', zustand: 'hungrig' }, wer: 'viktor', sagt: ['Ich rieche Fisch. Ich folge dem Fisch.', 'Der Mann mit der Karte winkt. Der meint uns.'] },
    { wenn: { raum: 'stadt', zustand: 'hungrig' }, wer: 'hildegard', sagt: ['Junge, du musst was essen. Aber nicht da, wo einer davorsteht und winkt.'] },
    { wenn: { raum: RAUM }, wer: 'hildegard', sagt: ['Stoffservietten. Die fasst man nicht an, die legt man nur hin.'] },
    { wenn: { raum: RAUM }, wer: 'viktor', sagt: ['Der Punkt auf dem Teller ist ein Gang. Das muss man sich vorstellen.'] },
  ],
  nacht: [{ wenn: { heute: { 'lokale-nachtpizza': 1 } }, wirkung: { kater: -15, tagebuch: 'Die Pizza nach Mitternacht hat das Schlimmste verhindert.' } }],
};

// ---------- „Man hört“: was in der Stadt als Nächstes geht ----------
function gehoert(k) {
  const out = [], inStadt = String(k.karte || '').startsWith('stadt');
  for (const Lk of ALLE) { const n = summe(k, Lk.nn); if (n) out.push({ jetzt: true, text: `Im ${Lk.name} liegt noch ein Zettel: ${fmt(n)} Sats. Zahlen oder rennen.`, ort: ORT(Lk.nn) }); }
  for (const Lk of ALLE) if (verbot(k, Lk.nn)) out.push({ jetzt: false, text: `Hausverbot im ${Lk.name}. Wer beim Wirt die Schuld doppelt zahlt, darf wieder hinein.`, ort: ORT(Lk.nn) });
  if (!inStadt) return out.slice(0, 2);
  if (k.s.einmal['lokale-reserviert'] === k.l.tag) out.push({ jetzt: k.l.min >= 1200, text: 'Tisch im Bastió Daurat an der Plaça de Vila: ab acht, mit langer Hose.', wann: '20:00', ort: ORT('07') });
  const offen = ALLE.filter(Lk => zugang(ORT(Lk.nn), k).ok), neu = offen.filter(Lk => k.s.alben['lokale-gegessen']?.[L(`in-${Lk.nn}`)] == null), z = (neu.length ? neu : offen)[(k.l.tag + Math.floor(k.l.min / 120)) % Math.max(1, (neu.length ? neu : offen).length)];
  if (z) out.push({ jetzt: true, text: `${neu.length ? 'Noch nicht probiert' : 'Offen'}: ${z.name} (${ART[z.nn]}).`, ort: ORT(z.nn) });
  if (flag(k, L('geprellt')) < 1 && out.length < 3) out.push({ jetzt: false, text: 'Gegessen wird am Tisch auf den Zettel, gezahlt am Schluss. Wer großzügig Trinkgeld gibt, wird Stammgast.', ort: null });
  return out.slice(0, 3);
}

export default {
  id: 'lokale', clean, gehoert,
  orte, karten: { ...obj('karten'), ...TURISTEN }, punkte: liste('punkte'),
  figuren: [...liste('figuren'), ...schlepper.figuren, ...leute.figuren], wachen: [...liste('wachen'), ...schlepper.wachen],
  schlangen: leute.schlangen, aktivitaeten: leute.aktivitaeten, ...inhalt,
  rufworte: { wirte: { name: 'Wirte der Stadt', stufen: [[25, 'Stammgast der halben Stadt'], [10, 'gern gesehen'], [0, 'ein Gast'], [-10, 'der mit dem Zettel'], [-50, 'Zechpreller']] } },
};
