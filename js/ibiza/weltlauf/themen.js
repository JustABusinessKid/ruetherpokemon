// Ibiza-Welt, Paket „weltlauf“, Punkt 30: sieben Themenabende, je Wochentag einer. Jeder ändert sichtbar die Anlage (Deko am Theater,
// an der Theaterbar, am Pool, auf der Terrasse und in der Lobby), die Musik, das Verhalten (Chefanimateur Rico, Themengäste, die
// Polonaise), hat einen Dresscode über Kleidungs-Tags, einen Stand mit eigener Karte und eine eigene Station zum Mitmachen.
// Bei Regen zieht der Abend in die Salinas-Halle um. Andere Pakete hängen sich über die Kennungen in THEMEN an (thema: 'weltlauf-weiss' …).
import { WT } from '../kern.js';
import { hatFleck } from '../zimmer/stoff.js';
import { BILD, TON, stelleHeute } from './hilfe.js';

const NASS = ['regen', 'flut'];
const STILLE = ['strand-show', 'weltlauf-stromausfall', 'weltlauf-feueralarm'];   // dann schweigt die Musik des Themenabends
const stimmen = { laut: 0.3, hoch: 300, tief: 1800, welle: 0.6 };
// Wo der Schatz des Piratenabends liegen kann (jeden Urlaubstag an einer anderen Stelle) und wie die Karte die Stelle beschreibt
const SCHATZ = [[12, 185], [88, 180], [127, 140], [38, 71], [119, 43]];
const SCHATZ_WO = ['weit im Westen am Strand, wo keine Liege mehr steht', 'am Beachvolleyballfeld, dicht am Netz', 'unter den Olivenbäumen', 'am Salzsee, bei der einsamen Bank', 'am Wasserbecken beim Il Palazzo'];

// Die sieben Abende. dress = was als passend gilt (Kleidungs-Tags von zimmer und eigene), ding = was man sich an dem Abend dazu holen kann.
export const THEMEN = [
  { wt: 'mo', id: 'weltlauf-weiss', kurz: 'weiss', name: 'Weiße Nacht', farbe: '#FFFFFF', dress: [{ tag: 'weiss' }], ding: 'weltlauf-leihhemd',
    text: 'Durchsage: „Heute Weiße Nacht. Wer Weiß trägt, ist dabei. Wer Rotwein trägt, auch.“', show: 'Durchsage: „Showtime! Heute ganz in Weiß. Die Fotowand steht am Theater.“', nacht: 'Halb zehn. Die Weiße Nacht leuchtet bis zum Pool.',
    musik: { bpm: 92, noten: [60, 0, 67, 0, 64, 0, 67, 72, 0, 71, 67, 0], form: 'sine', laut: 0.4 },
    rico: 'Weiße Nacht! Alles in Weiß. Die Fotowand steht, der Rotwein leider auch.', tipp: 'Zieh etwas Weißes an. Im Shop hängt welches. Oder ich leihe dir ein Hemd.',
    lob: 'Weiß von oben bis unten. So gehört das. Hier, ein Gutschein vom Haus.', tadel: 'Das ist … Beige. Heute ist Weiß. Ich hab Leihhemden. Pfand dreihundert.' },
  { wt: 'di', id: 'weltlauf-spanisch', kurz: 'spanisch', name: 'Spanischer Abend', farbe: '#E0634C', dress: [{ tag: 'weltlauf-spanisch' }, { tag: 'schick' }], ding: 'weltlauf-rose',
    text: 'Durchsage: „Heute Spanischer Abend: Paella am Theater, Flamenco auf der Bühne, Sangria überall.“', show: 'Durchsage: „Showtime! Flamenco am Theater. Mitklatschen auf eigene Gefahr.“', nacht: 'Halb zehn. Am Theater wird noch gestampft.',
    musik: { bpm: 150, noten: [64, 65, 64, 62, 60, 62, 64, 0, [57, 64], 0, [57, 64], 0], form: 'triangle', laut: 0.45 },
    rico: 'Olé! Spanischer Abend. Die Paella ist fertig, der Flamenco gleich.', tipp: 'Schick machen. Oder mit einer Rose kommen. Die gibt es beim Flamenco.',
    lob: 'Olé! Genau so. Ein Gutschein für den Herrn mit Stil.', tadel: 'Für Spanien fehlt dir etwas. Eine Rose zum Beispiel. Frag beim Flamenco.' },
  { wt: 'mi', id: 'weltlauf-piraten', kurz: 'piraten', name: 'Piratenabend', farbe: '#28282F', dress: [{ tag: 'weltlauf-pirat' }], ding: 'weltlauf-piratenhut',
    text: 'Durchsage: „Ahoi! Piratenabend. Irgendwo in der Anlage liegt ein Schatz. Die Karte hängt am Theater.“', show: 'Durchsage: „Showtime, ihr Landratten! Am Theater wird gemeutert.“', nacht: 'Halb zehn. Der Schatz liegt noch, sagt man.',
    musik: { bpm: 132, noten: [57, 0, 57, 60, 64, 0, 64, 62, 60, 0, 59, 57], form: 'square', laut: 0.32 },
    rico: 'Arrr! Piratenabend. Die Schatzkarte hängt da drüben. Wer den Schatz hebt, behält ihn.', tipp: 'Ohne Hut kein Pirat. Ich falte dir einen.',
    lob: 'Ein echter Pirat! Fast. Nimm den Gutschein, bevor ich ihn selbst einlöse.', tadel: 'So siehst du aus wie ein Passagier. Ich falte dir einen Hut.' },
  { wt: 'do', id: 'weltlauf-gala', kurz: 'gala', name: 'Galadinner', farbe: '#F2C94C', dress: [{ tag: 'schick' }], ding: 'weltlauf-fliege',
    text: 'Durchsage: „Heute Galadinner. Lange Hose, Hemd, Haltung. Der Sektempfang ist am Theater.“', show: 'Durchsage: „Showtime. Heute festlich. Wer klatscht, bitte gedämpft.“', nacht: 'Halb zehn. Die Fliegen sitzen nicht mehr ganz gerade.',
    musik: { bpm: 108, noten: [[48, 60], 64, 67, [53, 65], 69, 72, [55, 67], 71, 74, [48, 60], 67, 64], form: 'triangle', laut: 0.36 },
    rico: 'Guten Abend. Galadinner. Heute sage ich „Sie“. Sektempfang nebenan, Trinksprüche willkommen.', tipp: 'Schick muss es sein. Lange Hose, Hemd. Notfalls leihe ich eine Fliege.',
    lob: 'Sehr elegant. Sie bekommen den Gutschein für den Jahrgangssekt.', tadel: 'Badelatschen zum Galadinner. Ich hätte eine Leihfliege. Sie rettet nicht alles, aber einiges.' },
  { wt: 'fr', id: 'weltlauf-neunziger', kurz: 'neunziger', name: 'Neunziger-Party', farbe: '#9B6BDF', dress: [{ tag: 'sonnenbrille' }], ding: 'weltlauf-neonbrille',
    text: 'Durchsage: „Heute Neunziger-Party. Neon, Karaoke, Bowle in Blau. Niemand ist zu alt, alle sind es.“', show: 'Durchsage: „Showtime! Karaoke am Theater. Das Mikro ist offen. Leider.“', nacht: 'Halb zehn. Am Theater singt jemand. Man hört es bis zum Strand.',
    musik: { bpm: 168, noten: [60, 60, 72, 60, 63, 60, 67, 65, 60, 60, 72, 60, 70, 68, 67, 63], form: 'square', laut: 0.34 },
    rico: 'Yo! Neunziger-Party. Karaoke ist offen, die Bowle ist blau, die Brille ist Pflicht.', tipp: 'Sonnenbrille auf, auch nachts. Eine in Neon tausche ich gegen ein Dosenbier.',
    lob: 'Die Brille! Wie damals. Ein Gutschein, total kultig.', tadel: 'Ohne Sonnenbrille siehst du aus wie heute. Neonbrille gegen ein Dosenbier?' },
  { wt: 'sa', id: 'weltlauf-schlager', kurz: 'schlager', name: 'Schlagernacht', farbe: '#F28FB0', dress: [{ tag: 'weltlauf-schlager' }], ding: 'weltlauf-glitzerhut',
    text: 'Durchsage: „Heute Schlagernacht. Die Polonaise startet am Theater und endet, wo sie will.“', show: 'Durchsage: „Showtime! Schlager. Wer den Text nicht kann, singt lauter.“', nacht: 'Halb zehn. Die Polonaise ist jetzt am Pool. Oder schon weiter.',
    musik: { bpm: 124, noten: [60, 64, 67, 64, 62, 65, 69, 65, 59, 62, 67, 62, 60, 64, 67, 72], form: 'triangle', laut: 0.42 },
    rico: 'Hossa! Schlagernacht. Die Polonaise geht gleich los. Hände auf die Schultern.', tipp: 'Glitzer hilft. Den Hut bekommt, wer die Polonaise bis zum Pool durchhält.',
    lob: 'Der Hut! Du warst bei der Polonaise. Ehrengutschein.', tadel: 'Dir fehlt Glitzer. Den Hut gibt es am Ende der Polonaise.' },
  { wt: 'so', id: 'weltlauf-karibik', kurz: 'karibik', name: 'Karibische Nacht', farbe: '#3FC1B0', dress: [{ tag: 'weltlauf-karibik' }, { tag: 'badesachen' }], ding: 'weltlauf-blumenkette',
    text: 'Durchsage: „Heute Karibische Nacht. Fackeln am Pool, Limbo am Theater, Rum in allem.“', show: 'Durchsage: „Showtime! Limbo. Die Stange liegt heute tiefer als die Erwartungen.“', nacht: 'Halb zehn. Die Fackeln brennen, die Limbo-Stange liegt auf Kniehöhe.',
    musik: { bpm: 138, noten: [72, 0, 76, 79, 0, 76, 72, 0, 74, 77, 0, 74, 71, 0, 74, 67], form: 'sine', laut: 0.42 },
    rico: 'Aloha! Na ja, fast. Karibische Nacht. Limbo ist da drüben, die Kokosnüsse am Stand.', tipp: 'Blumenkette oder Badesachen. Eine Kette bekommst du von mir.',
    lob: 'Blumen stehen dir. Der Gutschein auch.', tadel: 'Zu viel Stoff für die Karibik. Hier, eine Blumenkette.' },
];
const T = Object.fromEntries(THEMEN.map(t => [t.kurz, t]));
export const SHOWTEXT = Object.fromEntries(THEMEN.map(t => [t.id, t.show])), NACHTTEXT = Object.fromEntries(THEMEN.map(t => [t.id, t.nacht]));
const heuteThema = k => THEMEN.find(t => t.wt === WT[k.l.wt]);
const SPASS = { zaehle: 'weltlauf-themenspass', 'weltlauf-stimmung': 8, 'weltlauf-trubel': 14 };   // wer mitmacht, nimmt etwas mit

// ---------- Deko: dieselben Stellen, jeden Abend anders bestückt (reine Kulisse) ----------
const WEG = [[82, 60], [86, 64], [89, 73], [87, 79], [70, 86], [62, 86]];   // Lichterweg von der Lobby zum Theater und zum Pool
// Am Theater und am Rand der Terrasse: neben, nicht unter den Schirmen (die liegen auf der Deck-Ebene und würden alles verdecken)
const THEATER = [[90, 84], [99, 85], [104, 76], [104, 71]], TERRASSE = [[49.7, 42], [48.9, 43.8], [46.3, 45.7], [42.8, 49.4]];
const deko = t => [
  ...[['theater', THEATER, 'deko'], ['terrasse', TERRASSE, 'tisch']].flatMap(([wo, orte, b]) => orte.map((at, i) => ({ id: `weltlauf-deko-${t.kurz}-${wo}${i}`, karte: 'out', at, passiv: true, bild: BILD(`${b}-${t.kurz}`), wenn: { thema: t.id } }))),
  { id: `weltlauf-deko-${t.kurz}-bar`, ort: 'gavina', platz: 'tisch', jede: true, passiv: true, bild: BILD(`tisch-${t.kurz}`), wenn: { thema: t.id } },
  { id: `weltlauf-deko-${t.kurz}-pool`, ort: 'pool-palace', platz: 'einstieg', jede: true, passiv: true, bild: BILD(`deko-${t.kurz}`), wenn: { thema: t.id } },
  { id: `weltlauf-deko-${t.kurz}-lobby`, ort: 'lobby-palace.buehne', platz: 'buehne', passiv: true, bild: BILD(`deko-${t.kurz}`), wenn: { thema: t.id } },
  ...WEG.map((at, i) => ({ id: `weltlauf-deko-${t.kurz}-weg${i}`, karte: 'out', at, passiv: true, bild: BILD(`deko-${t.kurz}`), wenn: { thema: t.id } })),
];
// Stand und Station stehen am Theater; bei Regen dieselben in der Salinas-Halle
const zweimal = (id, p, aussen, innen) => [{ ...p, id, karte: 'out', at: aussen, wenn: { ...p.wenn, nicht: { wetter: NASS } } }, { ...p, id: `${id}-innen`, karte: 'lobby-palace', at: innen, wenn: { ...p.wenn, wetter: NASS } }];
const stand = t => zweimal(`weltlauf-stand-${t.kurz}`, { name: `Stand: ${t.name}`, bild: BILD('themenstand'), zeichen: 'glas', wenn: { thema: t.id }, tun: { karte: `weltlauf-karte-${t.kurz}` } }, [95, 85], [12, 14]);
const station = (t, name, bild, rede) => zweimal(`weltlauf-station-${t.kurz}`, { name, bild: BILD(bild), zeichen: 'stern', wenn: { thema: t.id }, rede }, [93, 88], [15, 13]);
const passend = { wenn: { zustand: 'weltlauf-passend' }, sperre: 'Nur für passend Angezogene.' };
const karte = (t, text, posten) => ({ name: `Stand: ${t.name}`, text, ai: true, warte: 2, ruf: 'personal', art: 'bar', sammlung: 'weltlauf-spezial', posten });

// ---------- Rico, der Chefanimateur: tagsüber kündigt er den Abend an, abends führt er durch ----------
const ricoAbend = t => ({ wenn: { thema: t.id }, sagt: t.rico, wahl: [
  { text: 'Passt mein Aufzug?', wenn: { zustand: 'weltlauf-passend' }, sagt: t.lob, wirkung: [{ wenn: { einmal: 'weltlauf-lob' }, wirkung: { einmal: 'weltlauf-lob', ruf: { personal: 1 }, laune: 4, gib: { 'weltlauf-gutschein': 1 } } }] },
  { text: 'Passt mein Aufzug?', wenn: { ohne: 'weltlauf-passend' }, sagt: t.tadel, wirkung: { laune: -1 } },
  ...(t.kurz === 'weiss' ? [{ text: 'Leihhemd nehmen (Pfand 300 Sats)', wenn: { nicht: { hat: 'weltlauf-leihhemd' } }, kostet: { sats: 300 }, pleite: 'Ohne Pfand kein Hemd.', sagt: 'Größe passt immer. Bitte ohne Rotwein zurück.', wirkung: { gib: { 'weltlauf-leihhemd': 1 }, trage: 'weltlauf-leihhemd', dauert: 5 } }] : []),
  ...(t.kurz === 'piraten' ? [{ text: 'Hut falten lassen', wenn: { nicht: { hat: 'weltlauf-piratenhut' } }, sagt: 'Aus dem Speiseplan von gestern. Steht dir.', wirkung: { gib: { 'weltlauf-piratenhut': 1 }, trage: 'weltlauf-piratenhut', dauert: 3 } }] : []),
  ...(t.kurz === 'gala' ? [{ text: 'Leihfliege (200 Sats Trinkgeld)', wenn: { nicht: { hat: 'weltlauf-fliege' } }, kostet: { sats: 200 }, pleite: 'Ohne Trinkgeld keine Fliege.', sagt: 'Sitzt. Kinn hoch.', wirkung: { gib: { 'weltlauf-fliege': 1 }, trage: 'weltlauf-fliege', ruf: { personal: 1 }, dauert: 3 } }] : []),
  ...(t.kurz === 'neunziger' ? [{ text: 'Neonbrille gegen Dosenbier', wenn: { nicht: { hat: 'weltlauf-neonbrille' } }, kostet: { dosenbier: 1 }, pleite: 'Ohne Dosenbier kein Neon.', sagt: 'Deal. Die leuchtet im Dunkeln. Angeblich.', wirkung: { gib: { 'weltlauf-neonbrille': 1 }, trage: 'weltlauf-neonbrille' } }] : []),
  ...(t.kurz === 'karibik' ? [{ text: 'Blumenkette nehmen', wenn: { nicht: { hat: 'weltlauf-blumenkette' } }, sagt: 'Eine pro Gast. Ich zähle mit.', wirkung: { gib: { 'weltlauf-blumenkette': 1 }, trage: 'weltlauf-blumenkette' } }] : []),
  { text: 'Mit Attest: nicht mittanzen', wenn: { hat: 'weltlauf-attest' }, sagt: 'Ein Attest. Gegen Animation. Das hatte ich noch nie. Gilt.', wirkung: { 'weltlauf-trubel': -30, laune: 3 } },
  { text: 'Viel Spaß noch' }] });
// Er steht vor der Theaterbar: Die Bühne selbst liegt unter ihrem Dach (Deck-Ebene), dort sähe ihn niemand.
const rico = { id: 'weltlauf-rico', name: 'Rico', zeigName: true, tags: ['personal', 'animateur'], look: { haut: '#D99A6C', haar: '#1E1E22', hemd: '#F2994A', hose: '#3F8EF5', hand: 'klemmbrett' },
  tag: [{ von: '05:30', weg: true },
    { von: '10:30', ort: 'gavina', wenn: { ereignis: 'weltlauf-streik' }, als: { hand: 'schild' }, tut: 'streikt' },
    { von: '10:30', ort: 'lobby-palace.buehne', platz: 'buehne', wenn: { wetter: NASS }, tut: 'rettet das Regenprogramm' },
    { von: '10:30', ort: 'pool-palace', tut: 'kündigt den Abend an', als: { bewegt: 'winkt' } },
    { von: '13:00', weg: true },
    { von: '18:30', ort: 'lobby-palace.salinas', wenn: { thema: true, wetter: NASS, ereignis: 'strand-show' }, als: { bewegt: 'winkt' }, tut: 'moderiert in der Halle' }, // die Bühne gehört bei Regen von acht bis Viertel nach neun der Show
    { von: '18:30', ort: 'lobby-palace.buehne', platz: 'buehne', wenn: { thema: true, wetter: NASS }, als: { bewegt: 'winkt' }, tut: 'moderiert in der Halle' },
    ...THEMEN.map(t => ({ von: '18:30', ort: 'gavina', wenn: { thema: t.id }, als: { hemd: t.farbe, bewegt: 'winkt' }, tut: `moderiert: ${t.name}` })),
  ],
  nah: [
    { wenn: { thema: true, zustand: 'weltlauf-passend' }, r: 4, sagt: ['So gehört sich das!', 'Seht ihn euch an. Vorbildlich.'], einmal: 'tag', wirkung: { laune: 3 } },
    { wenn: { thema: ['weltlauf-weiss', 'weltlauf-gala'], ohne: 'weltlauf-passend' }, r: 4, sagt: ['Heute ist Dresscode. Nur so.', 'Das trägst du … mit Absicht?'], einmal: 'tag' },
    { wenn: { tut: 'kündigt den Abend an' }, r: 5, sagt: k => `Heute Abend: ${heuteThema(k)?.name}! Sei dabei!`, einmal: 'tag' },
    { wenn: { tut: 'streikt' }, r: 4, sagt: 'Heute kein Programm. Heute Arbeitskampf.', einmal: 'tag' },
  ],
  rede: [
    { wenn: { flag: 'weltlauf-g-streikbrecher' }, einmal: 'tag', sagt: 'Der Streikbrecher von gestern. Du machst heute den Ententanz. Ohne Gage.', wirkung: { laune: -2, 'weltlauf-trubel': 15 } },
    { wenn: { flag: 'weltlauf-g-soli' }, einmal: 'tag', sagt: 'Du hast gestern zu uns gehalten. Das vergisst die Animation nicht. Hier.', wirkung: { gib: { 'weltlauf-gutschein': 1 }, laune: 4 } },
    { wenn: { flag: 'weltlauf-g-limbo' }, einmal: 'tag', sagt: 'Der Limbo-König von gestern! Der Rücken wieder gerade?', wirkung: { laune: 3, ruf: { personal: 1 } } },
    { wenn: { tut: 'streikt' }, sagt: 'Mehr Lohn, weniger Ententanz! Heute animiert sich die Anlage selbst.', wahl: [{ text: 'Solidarität!', sagt: 'Danke. Sag es den anderen am Theater. Die mit den Schildern.' }, { text: 'Und der Themenabend?', sagt: 'Der findet statt. Abends streike ich nicht. Abends ist Trinkgeld.' }] },
    { wenn: { hat: 'weltlauf-leihhemd', nicht: { thema: 'weltlauf-weiss' } }, sagt: 'Ah, das Leihhemd. Bringst du es zurück?', wahl: [
      { text: 'Zurückgeben', wenn: [{ ohne: 'weltlauf-fleck' }, k => !hatFleck(k.s, 'weltlauf-leihhemd')], zeige: 'immer', sperre: 'Mit dem Fleck nimmt er es nicht zurück.', kostet: { 'weltlauf-leihhemd': 1 }, sagt: 'Sauber. Hier ist das Pfand.', wirkung: { sats: 300, ruf: { personal: 1 } } },
      { text: 'Ich behalte es', sagt: 'Dann behalte ich das Pfand. Wir sehen uns nächsten Montag.' }] },
    ...THEMEN.map(ricoAbend),
    { sagt: k => { const t = heuteThema(k); return t ? `Heute Abend ab halb sieben: ${t.name}. ${t.tipp}` : 'Heute Abend ist frei. Das gab es noch nie.'; }, wahl: [
      { text: 'Was gibt es da?', sagt: k => ({ weiss: 'Fotowand, weißer Stand, Rotwein auf eigene Gefahr.', spanisch: 'Paella aus der Riesenpfanne, Flamenco zum Mitklatschen.', piraten: 'Eine Schatzkarte. Und irgendwo in der Anlage ein echtes Kreuz im Sand.', gala: 'Sektempfang und Trinksprüche. Wer einen hält, wird gehört.',
        neunziger: 'Karaoke. Das Mikro ist offen, die Engländer auch.', schlager: 'Die Polonaise. Vom Theater bis zum Pool. Wer ankommt, bekommt den Hut.', karibik: 'Limbo in drei Runden. Der Pokal ist aus Plastik, der Ruhm echt.' })[heuteThema(k)?.kurz] || 'Lass dich überraschen.' },
      { text: 'Bis heute Abend.' }] },
  ] };

export default {
  themen: Object.fromEntries(THEMEN.map(t => [t.wt, { id: t.id, name: t.name, von: '18:30', bis: '00:30', text: t.text }])),

  orte: THEMEN.map(t => { const klang = [{ vor: true, wenn: { thema: t.id, nicht: { ereignis: STILLE } }, musik: t.musik, rauschen: stimmen }]; return { 'the-stage': { klang }, gavina: { klang }, 'lobby-palace.buehne': { klang: [{ vor: true, wenn: { thema: t.id, wetter: NASS, nicht: { ereignis: STILLE } }, musik: t.musik, rauschen: stimmen }] },
    ...(['weiss', 'karibik'].includes(t.kurz) && { 'pool-palace': { klang: [{ vor: true, wenn: { thema: t.id, nicht: { ereignis: STILLE, wetter: NASS } }, musik: { ...t.musik, laut: 0.3 } }] } }) }; }),

  zustaende: {
    'weltlauf-passend': { name: 'Passend angezogen', art: 'gut', wenn: { alle: [{ eins: THEMEN.map(t => ({ thema: t.id, traegt: t.dress })) }, { ohne: ['weltlauf-fleck', 'zimmer-fleck'] }] }, wirkt: { laune: 3, 'weltlauf-stimmung': 4 }, warte: 0.75,
      tagebuch: 'Zum Themenabend passend angezogen. Man wurde gegrüßt.', sprueche: { alle: ['Wir sehen aus, als gehörten wir dazu.'], ramona: ['Siehst du. Einkaufen lohnt sich doch.'], hildegard: ['So kann man sich sehen lassen.'] } },
    'weltlauf-unpassend': { name: 'Falsch angezogen', art: 'schlecht', wenn: { thema: ['weltlauf-weiss', 'weltlauf-gala'], ort: ['the-stage', 'gavina'], ohne: 'weltlauf-passend' }, wirkt: { laune: -2 }, warte: 1.3,
      sprueche: { alle: ['Alle gucken. Auf die Hose.'], viktor: ['Ich bin angezogen. Das muss reichen.'], hildegard: ['So gehst du mir nicht unter die Leute.'] } },
    'weltlauf-fleck': { name: 'Rotweinfleck', art: 'schlecht', wirkt: { laune: -1 }, sprueche: { alle: ['Man sieht ihn kaum. Man sieht nur ihn.'], hildegard: ['Salz drauf! Sofort!'] } },   // auf Zeit: Rotwein in der Weißen Nacht
    'weltlauf-ruecken': { name: 'Rücken', art: 'schlecht', wirkt: { erholung: -5 }, tempo: 0.82, tagebuch: 'Beim Limbo den Rücken verrenkt.', sprueche: { alle: ['Ich bücke mich heute nach nichts mehr.'], hildegard: ['Limbo. In deinem Alter.'] } },
  },

  dinge: {
    'weltlauf-gutschein': { name: 'Gutschein vom Haus', text: 'Gilt für etwas Besonderes am Themenstand. Oder als Trumpf im Gespräch.', stapel: 9, zeichen: 'karte' },
    'weltlauf-leihhemd': { name: 'Leihhemd, weiß', text: 'Von Rico. Pfand dreihundert. Bitte ohne Rotwein zurück.', platz: 'oben', tags: ['weiss'], zeichne: { form: 'hemd', farbe: '#FFFFFF' } },
    'weltlauf-rose': { name: 'Rose', text: 'Vom Flamenco. Gehört zwischen die Zähne, liegt aber besser in der Hand.', platz: 'hand', tags: ['weltlauf-spanisch'], zeichne: { form: 'blumen', farbe: '#E0634C' } },
    'weltlauf-piratenhut': { name: 'Piratenhut', text: 'Gefaltet aus dem Speiseplan von gestern.', platz: 'kopf', tags: ['weltlauf-pirat', 'sonnenschutz'], schutz: { sonne: 0.6 }, zeichne: { bild: BILD('piratenhut') } },
    'weltlauf-fliege': { name: 'Leihfliege', text: 'Rettet nicht alles, aber einiges.', platz: 'oben', tags: ['schick'], zeichne: { form: 'hemd', farbe: '#28282F' } },
    'weltlauf-neonbrille': { name: 'Neonbrille', text: 'Leuchtet im Dunkeln. Angeblich.', platz: 'augen', tags: ['sonnenbrille', 'weltlauf-neon'], zeichne: { form: 'brille', farbe: '#F28FB0' } },
    'weltlauf-glitzerhut': { name: 'Glitzerhut', text: 'Gibt es nur am Ende der Polonaise.', platz: 'kopf', tags: ['weltlauf-schlager'], zeichne: { form: 'kappe', farbe: '#F2C94C' } },
    'weltlauf-blumenkette': { name: 'Blumenkette', text: 'Eine pro Gast. Rico zählt mit.', platz: 'oben', tags: ['weltlauf-karibik'], zeichne: { form: 'hemd', farbe: '#F28FB0' } },
    'weltlauf-dublone': { name: 'Golddublone', text: 'Schokolade in Goldpapier. Trotzdem ein Schatz.', stapel: 9, zeichen: 'stern', benutzen: { wirkung: { satt: 6, laune: 6 }, sagt: 'Geschmolzen. Immer noch gut.' } },
    'weltlauf-limbopokal': { name: 'Limbo-Pokal', text: 'Aus Plastik. Der Ruhm ist echt.', platz: 'hand', tags: ['weltlauf-pokal'], zeichne: { form: 'pokal', farbe: '#F2C94C' } },
  },

  sammlungen: {
    'weltlauf-spezial': { name: 'Themenabend-Karte', text: 'Jeder Abend hat seinen Stand. Alles einmal probieren dauert eine Woche.', belohnung: [{ ab: 7, text: 'Sieben Spezialitäten', wirkung: { sats: 700, 'weltlauf-stimmung': 10 } }, { alle: true, text: 'Die ganze Woche probiert', wirkung: { sats: 3000, gib: { 'weltlauf-gutschein': 3 } } }] },
    'weltlauf-momente': { eintraege: [
      { id: 'weltlauf-m-weiss', name: 'Gruppenfoto in Weiß', text: 'Palme, Meer, Rahmen. Einer blinzelt.', hinweis: 'Montags an der Fotowand.' },
      { id: 'weltlauf-m-flamenco', name: 'Im Takt geklatscht', text: 'Flamenco hat keine Eins. Du hast sie trotzdem gefunden.', hinweis: 'Dienstags beim Flamenco.' },
      { id: 'weltlauf-m-schatz', name: 'Schatz gehoben', text: 'Ein Kreuz im Sand, eine Kiste, Schokolade in Gold.', hinweis: 'Mittwochs der Schatzkarte folgen.' },
      { id: 'weltlauf-m-trinkspruch', name: 'Trinkspruch gehalten', text: 'Alle haben das Glas gehoben. Sogar Krämers.', hinweis: 'Donnerstags beim Sektempfang.' },
      { id: 'weltlauf-m-karaoke', name: 'Karaoke überlebt', text: 'Die Engländer haben mitgesungen.', hinweis: 'Freitags ans Mikro.' },
      { id: 'weltlauf-m-polonaise', name: 'Polonaise bis zum Pool', text: 'Vorn wusste keiner weiter. Hinten war es egal.', hinweis: 'Samstags mitlaufen.' },
      { id: 'weltlauf-m-limbo', name: 'Limbo-König', text: 'Kniehöhe. Durch.', hinweis: 'Sonntags alle drei Runden.', geheim: true },
    ] },
  },

  karten: {
    'weltlauf-karte-weiss': karte(T.weiss, 'Alles hier ist weiß. Bis auf eine Flasche.', [
      { id: 'weltlauf-schorle', name: 'Weißweinschorle auf Eis', text: 'Passt zur Tischdecke.', wirkung: { pegel: 12, laune: 4 } },
      { id: 'weltlauf-baiser', name: 'Kokos-Baiser', text: 'Krümelt in Weiß. Fällt nicht auf.', wirkung: { satt: 10, laune: 5 } },
      { id: 'weltlauf-rotwein', name: 'Rotwein, mutig', text: 'In der Weißen Nacht. Auf eigene Gefahr.', wirkung: { pegel: 16, laune: 5, zufall: [{ p: 0.4, wirkung: { zustand: { 'weltlauf-fleck': 480 }, sagt: 'Ein Tropfen. Auf Weiß. Natürlich.', tagebuch: 'Rotwein auf Weiß. Der Abend war trotzdem gut.' } }] } },
      { id: 'weltlauf-champagnerbowle', name: 'Bowle „Schneeweiß“', text: 'Nur für die ganz in Weiß.', ...passend, wirkung: { pegel: 18, laune: 9, 'weltlauf-stimmung': 6 } }]),
    'weltlauf-karte-spanisch': karte(T.spanisch, 'Eine Pfanne, so groß wie ein Tretboot.', [
      { id: 'weltlauf-paella', name: 'Paella aus der Riesenpfanne', text: 'Der Reis unten ist der beste. Sagt der Koch.', wirkung: { satt: 40, laune: 5 } },
      { id: 'weltlauf-sangria', name: 'Sangria aus dem Eimer', text: 'Mit Strohhalm, einen Meter lang.', wirkung: { pegel: 20, laune: 6 } },
      { id: 'weltlauf-churros', name: 'Churros mit Schokolade', text: 'Für die mit Rose oder Stil.', ...passend, wirkung: { satt: 15, laune: 9, 'weltlauf-stimmung': 5 } }]),
    'weltlauf-karte-piraten': karte(T.piraten, 'Ein Fass, ein Papagei aus Plastik.', [
      { id: 'weltlauf-punsch', name: 'Rum-Punsch aus dem Fass', text: 'Was im Fass ist, bleibt im Fass. Bis auf das hier.', wirkung: { pegel: 24, laune: 5 } },
      { id: 'weltlauf-fischstaebchen', name: 'Fischstäbchen „Käpt’n“', text: 'Fünf Stück. Wie im Bilderbuch.', dauert: 15, wirkung: { satt: 25, laune: 3 } },
      { id: 'weltlauf-grog', name: 'Grog für echte Piraten', text: 'Nur mit Hut.', ...passend, wirkung: { pegel: 18, laune: 8, 'weltlauf-stimmung': 5 } }]),
    'weltlauf-karte-gala': karte(T.gala, 'Sektempfang. Die Gläser stehen in Reih und Glied.', [
      { id: 'weltlauf-sekt', name: 'Sekt auf Eis', text: 'Zum Anstoßen. Und zum Nachschenken.', wirkung: { pegel: 14, laune: 6 } },
      { id: 'weltlauf-sorbet', name: 'Sorbet zwischen den Gängen', text: 'Macht Platz für den nächsten Gang. Angeblich.', wirkung: { satt: 6, laune: 6, erholung: 2 } },
      { id: 'weltlauf-jahrgang', name: 'Jahrgangssekt', text: 'Nur gegen Gutschein vom Haus.', kostet: { 'weltlauf-gutschein': 1 }, wirkung: { pegel: 16, laune: 12, 'weltlauf-stimmung': 10 }, sagt: 'So schmeckt also der gute.' },
      { id: 'weltlauf-hummer', name: 'Hummerschwanz, angeblich', text: 'Nur für die Eleganten.', ...passend, wirkung: { satt: 30, laune: 8 } }]),
    'weltlauf-karte-neunziger': karte(T.neunziger, 'Alles hier hatte man schon vergessen.', [
      { id: 'weltlauf-bowle', name: 'Blaue Bowle', text: 'Blau. Mehr weiß man nicht.', wirkung: { pegel: 22, laune: 5 } },
      { id: 'weltlauf-ananastoast', name: 'Toast mit Ananas', text: 'Überbacken. Mit Kirsche.', wirkung: { satt: 22, laune: 3 } },
      { id: 'weltlauf-brause', name: 'Brausepulver, pur', text: 'Nur mit Brille. Aus Sicherheitsgründen.', ...passend, wirkung: { laune: 10, erholung: 3, 'weltlauf-stimmung': 5 } }]),
    'weltlauf-karte-schlager': karte(T.schlager, 'Ein Stand wie auf dem Schützenfest.', [
      { id: 'weltlauf-eierlikoer', name: 'Eierlikör im Waffelbecher', text: 'Becher mitessen. Das ist der Trick.', dauert: 5, wirkung: { pegel: 14, satt: 4, laune: 5 } },
      { id: 'weltlauf-mettigel', name: 'Mettigel', text: 'Mit Zwiebelstacheln. Er sieht dich an.', wirkung: { satt: 28, laune: 3 } },
      { id: 'weltlauf-weinbrandlimo', name: 'Weinbrand-Limo', text: 'Nur mit Glitzer.', ...passend, wirkung: { pegel: 18, laune: 8, 'weltlauf-stimmung': 5 } }]),
    'weltlauf-karte-karibik': karte(T.karibik, 'Kokosnüsse, aufgeschlagen mit einem Hammer vom Hausmeister.', [
      { id: 'weltlauf-kokosrum', name: 'Rum in der Kokosnuss', text: 'Mit Schirmchen. Und einem zweiten Schirmchen.', wirkung: { pegel: 22, laune: 7 } },
      { id: 'weltlauf-grillananas', name: 'Gegrillte Ananas', text: 'Heiß, süß, tropft.', wirkung: { satt: 14, laune: 4 } },
      { id: 'weltlauf-flammenteller', name: 'Flammender Teller', text: 'Nur mit Blumenkette oder Badesachen.', ...passend, wirkung: { satt: 26, laune: 8, 'weltlauf-stimmung': 5, effekt: { art: 'steigt', was: 'rauch', gruppe: true } } }]),
  },

  aktivitaeten: {
    'weltlauf-polonaise': { form: 'weg', name: 'Polonaise', text: 'Hände auf die Schultern des Vordermanns. Einmal bis zum Pool Palace.', wenn: { thema: 'weltlauf-schlager' }, sperre: 'Die Polonaise gibt es nur in der Schlagernacht.', ziel: 'pool-palace', sek: 150, tempo: 0.8,
      geschafft: { gib: { 'weltlauf-glitzerhut': 1 }, trage: 'weltlauf-glitzerhut', sammle: { 'weltlauf-momente': 'weltlauf-m-polonaise' }, effekt: { art: 'jubelt', gruppe: true, r: 8 }, ruf: { englaender: 1 }, ...SPASS, tagebuch: 'Polonaise bis zum Pool. Vorn wusste keiner weiter.' },
      geschafftText: 'Angekommen. Jemand setzt dir einen Glitzerhut auf.', abbruch: { laune: -1 } },
  },

  punkte: [
    ...THEMEN.flatMap(deko), ...THEMEN.flatMap(stand),
    ...[[93, 84], [97, 84]].map((at, i) => ({ id: `weltlauf-paellapfanne-${i}`, karte: 'out', at, passiv: true, bild: BILD('paella'), wenn: { thema: 'weltlauf-spanisch', nicht: { wetter: NASS } } })),
    ...station(T.weiss, 'Fotowand', 'fotowand', [{ sagt: 'Die Fotowand. Palme, Meer, Rahmen. Davor eine Schlange in Weiß.', wahl: [
      { text: 'Gruppenfoto', wenn: { einmal: 'weltlauf-foto' }, dauert: 5, zeige: 'immer', sperre: 'Ein Foto am Abend reicht.', sagt: 'Bitte lächeln. Der in der Mitte auch.',
        wirkung: [{ wirkung: { einmal: 'weltlauf-foto', sammle: { 'weltlauf-momente': 'weltlauf-m-weiss' }, effekt: { art: 'blitzt' }, ...SPASS, tagebuch: 'Gruppenfoto in der Weißen Nacht.' } }, { wenn: { zustand: 'weltlauf-passend' }, wirkung: { sats: 300, sagt: 'Das Foto kommt in den Prospekt. Honorar gibt es auch.' } }] },
      { text: 'Weitergehen' }] }]),
    ...station(T.spanisch, 'Flamenco', 'deko-spanisch', [{ sagt: 'Zwei Tänzerinnen, eine Gitarre, sehr viel Absatz. Das Publikum soll klatschen.', wahl: [
      { text: 'Mitklatschen', wenn: { einmal: 'weltlauf-flamenco' }, dauert: 10, zeige: 'immer', sperre: 'Die Tänzerinnen haben dich schon gehört.', chance: { basis: 0.45, zustand: { angeheitert: 0.15, betrunken: -0.2, voll: -0.4 }, traegt: { schick: 0.1 } }, wirkung: { einmal: 'weltlauf-flamenco' },
        gut: { sagt: 'Im Takt! Eine Tänzerin wirft dir ihre Rose zu.', wirkung: { gib: { 'weltlauf-rose': 1 }, trage: 'weltlauf-rose', sammle: { 'weltlauf-momente': 'weltlauf-m-flamenco' }, effekt: { art: 'fliegt', was: 'blumen', farbe: '#E0634C', n: 3 }, ...SPASS } },
        schlecht: { sagt: 'Du klatschst auf die Eins. Flamenco hat keine Eins.', wirkung: { laune: -2, 'weltlauf-trubel': 10 } } },
      { text: 'Still genießen', wirkung: { laune: 2, dauert: 10 } }] }]),
    ...station(T.piraten, 'Schatzkarte', 'deko-piraten', [{ sagt: k => `Eine Karte, an den Rändern angekokelt. Ein Kreuz. Darunter steht: „${SCHATZ_WO[stelleHeute('weltlauf-schatz', SCHATZ.length, k.l.tag)]}“.`, wahl: [
      { text: 'Suchen gehen', sagt: 'Die Schaufel ist die Hand. So steht es auf der Karte.', wirkung: { einmal: 'weltlauf-schatzkarte' } }, { text: 'Den Schatz den Kindern lassen', wirkung: { laune: 1 } }] }]),
    { id: 'weltlauf-schatz', karte: 'out', at: SCHATZ, wechselt: true, name: 'Kreuz im Sand', bild: BILD('schatz'), zeichen: 'lupe', wenn: { thema: 'weltlauf-piraten', nicht: { einmal: 'weltlauf-schatzkarte' }, einmal: 'weltlauf-schatz' },
      tun: { sagt: 'Eine Kiste. Darin: Schokolade in Goldpapier und ein Umschlag.', wirkung: { einmal: 'weltlauf-schatz', sats: 800, dauert: 10, gib: { 'weltlauf-dublone': 3 }, sammle: { 'weltlauf-momente': 'weltlauf-m-schatz' }, effekt: { art: 'steigt', was: 'stern' }, ...SPASS, tagebuch: 'Den Piratenschatz gehoben. Die Kinder haben geguckt.' } } },
    ...station(T.gala, 'Sektempfang', 'tisch-gala', [{ sagt: 'Der Sektempfang. Alle halten ein Glas und warten, dass jemand etwas sagt.', wahl: [
      { text: 'Einen Trinkspruch ausbringen', wenn: { einmal: 'weltlauf-trinkspruch' }, dauert: 4, zeige: 'immer', sperre: 'Ein Trinkspruch am Abend. Mehr hält keiner aus.', chance: { basis: 0.4, zustand: { angeheitert: 0.1, betrunken: -0.25, voll: -0.5, 'weltlauf-passend': 0.25 } }, wirkung: { einmal: 'weltlauf-trinkspruch' },
        gut: { sagt: '„Auf das Buffet. Möge es nie enden.“ Alle heben das Glas.', wirkung: { ruf: { kraemer: 2, personal: 1 }, sammle: { 'weltlauf-momente': 'weltlauf-m-trinkspruch' }, effekt: { art: 'jubelt', r: 7 }, ton: TON.tusch, ...SPASS, tagebuch: 'Beim Galadinner einen Trinkspruch gehalten. Er kam an.' } },
        schlecht: { sagt: 'Du fängst mit „Ich mach es kurz“ an. Nach vier Minuten klatscht jemand dazwischen.', wirkung: { laune: -3, ruf: { kraemer: -1 } } } },
      { text: 'Nur anstoßen', wirkung: { laune: 2 } }] }]),
    ...station(T.neunziger, 'Karaoke', 'tisch-schlager', [{ sagt: 'Das Mikro ist frei. Auf der Liste stehen Lieder, die es nie gab.', wahl: [
      ...[['„Kein Handtuch auf Liege drei“', 0.4], ['„Wind am Strand (Maxi-Version)“', 0.3]].map(([lied, basis]) => ({ text: `Singen: ${lied}`, wenn: { einmal: 'weltlauf-karaoke' }, dauert: 5, zeige: 'immer', sperre: 'Du warst schon dran. Alle erinnern sich.',
        chance: { basis, zustand: { angeheitert: 0.2, betrunken: 0.25, voll: -0.3 }, traegt: { sonnenbrille: 0.1 } }, wirkung: { einmal: 'weltlauf-karaoke', 'weltlauf-trubel': 12 },
        gut: { sagt: 'Der Refrain sitzt. Die Engländer singen mit, drei Töne daneben und sehr laut.', wirkung: { ruf: { englaender: 2 }, sammle: { 'weltlauf-momente': 'weltlauf-m-karaoke' }, effekt: [{ art: 'jubelt', r: 8 }, { art: 'steigt', was: 'note', n: 6 }], ...SPASS, tagebuch: 'Karaoke gesungen. Es gibt angeblich ein Video.' } },
        schlecht: { sagt: 'Die zweite Strophe kennst du nicht. Die Engländer singen dich nieder.', wirkung: { ruf: { englaender: -1 }, laune: -2 } } })),
      { text: 'Lieber zuhören' }] }]),
    ...station(T.schlager, 'Start der Polonaise', 'deko-schlager', [{ sagt: 'Hier stellt sich die Polonaise auf. Der Erste weiß nicht, wohin. Das ist das Prinzip.', wahl: [{ text: 'Einreihen', tun: { aktivitaet: 'weltlauf-polonaise' } }, { text: 'Vom Rand winken', wirkung: { laune: 1 } }] }]),
    ...station(T.karibik, 'Limbo', 'limbo', [
      { sagt: 'Die Limbo-Stange. Im Moment auf Hüfthöhe. Das ist die Aufwärmrunde.', wahl: [
        { text: 'Drunter durch', wenn: { einmal: 'weltlauf-limbo' }, dauert: 5, zeige: 'immer', sperre: 'Einmal Limbo am Abend. Sagt der Rücken.', chance: { basis: 0.8, zustand: { angeheitert: 0.1, betrunken: -0.15, voll: -0.5 } }, wirkung: { einmal: 'weltlauf-limbo' },
          gut: { sagt: 'Durch. Die Stange geht runter.', weiter: 'limbo2' }, schlecht: { sagt: 'Die Stange fällt. In der Aufwärmrunde.', wirkung: { laune: -2 } } },
        { text: 'Nur zusehen' }] },
      { id: 'limbo2', nur: true, sagt: 'Jetzt liegt sie auf Brusthöhe eines Achtjährigen.', wahl: [
        { text: 'Weiter', dauert: 5, chance: { basis: 0.5, zustand: { angeheitert: 0.1, betrunken: -0.2, voll: -0.5, 'weltlauf-ausgeruht': 0.15 }, traegt: { 'weltlauf-karibik': 0.1 } },
          gut: { sagt: 'Durch! Die Engländer johlen.', weiter: 'limbo3', wirkung: { ruf: { englaender: 1 } } }, schlecht: { sagt: 'Knapp. Der Rücken sagt: bis hierhin und nicht weiter.', wirkung: { zustand: { 'weltlauf-ruecken': 180 }, flag: { 'weltlauf-h-ruecken': true }, ...SPASS } } },
        { text: 'Aufhören, solange es gut aussieht', wirkung: { laune: 3, ...SPASS } }] },
      { id: 'limbo3', nur: true, sagt: 'Kniehöhe. Rico grinst. Niemand hat das je geschafft, sagt er.', wahl: [
        { text: 'Alles oder nichts', dauert: 5, chance: { basis: 0.25, zustand: { angeheitert: 0.1, betrunken: -0.15, 'weltlauf-ausgeruht': 0.2 }, traegt: { 'weltlauf-karibik': 0.1 } },
          gut: { sagt: 'DURCH. Rico überreicht einen Pokal aus Plastik. Der Ruhm ist echt.', wirkung: { gib: { 'weltlauf-limbopokal': 1 }, sammle: { 'weltlauf-momente': 'weltlauf-m-limbo' }, flag: { 'weltlauf-h-limbo': true }, effekt: { art: 'jubelt', r: 9 }, ton: TON.tusch, ruf: { personal: 2, englaender: 2 }, 'weltlauf-stimmung': 15, ...SPASS, tagebuch: 'Limbo auf Kniehöhe geschafft. Es gibt Zeugen.' } },
          schlecht: { sagt: 'Es knackt. Es war nicht die Stange.', wirkung: { zustand: { 'weltlauf-ruecken': 240 }, flag: { 'weltlauf-h-ruecken': true }, ...SPASS } } },
        { text: 'Zweiter Platz reicht', wirkung: { laune: 4, ...SPASS } }] }]),
  ],

  figuren: [
    rico,
    // Gäste, die abends zum Thema kommen: sitzen an der Theaterbar bzw. tanzen am Theater (Weiß und Karibik: am Pool), bei Regen in der Halle
    { id: 'weltlauf-themengast', n: 10, versatz: 25, look: { hand: 'glas' }, tag: [{ von: '05:30', weg: true }, { von: '18:45', ort: 'lobby-palace.salinas', wenn: { thema: true, wetter: NASS }, tut: 'feiert in der Halle' },
      ...THEMEN.map(t => ({ von: '18:45', ort: 'gavina', platz: 'sitz', voll: { ort: 'the-stage' }, wenn: { thema: t.id }, als: { hemd: t.farbe, hand: 'glas' }, tut: `feiert: ${t.name}` })), { von: '23:40', weg: true }],
      nah: [{ wenn: { zustand: 'weltlauf-passend' }, r: 3, sagt: ['Schick!', 'Du passt hier rein.', 'Setz dich zu uns!'], einmal: 'tag', wirkung: { laune: 2 } }, { wenn: { zustand: 'weltlauf-unpassend' }, r: 3, sagt: ['Das Thema war angekündigt.', 'Mutig.'], einmal: 'tag' }],
      plausch: [['Letzte Woche war der Abend besser.', 'Letzte Woche warst du nicht da.'], ['Wer ist der mit dem Klemmbrett?', 'Rico. Er sieht alles.'], { wenn: { thema: 'weltlauf-weiss' }, zeilen: ['Ist das Weiß oder Creme?', 'Das ist ein Bademantel.'] },
        { wenn: { thema: 'weltlauf-gala' }, zeilen: ['Wo sitzt der Kapitän?', 'Das ist ein Hotel.'] }, { wenn: { thema: 'weltlauf-neunziger' }, zeilen: ['Das Lied kenn ich!', 'Das ist der Feueralarm vom Probelauf.'] }] },
    { id: 'weltlauf-tanzgast', n: 10, versatz: 30, look: {}, tag: [{ von: '05:30', weg: true }, { von: '19:15', ort: 'lobby-palace.buehne', wenn: { thema: true, wetter: NASS }, als: { bewegt: 'tanzt' }, tut: 'tanzt in der Halle' },
      ...THEMEN.map(t => ({ von: '19:15', ort: ['weiss', 'karibik'].includes(t.kurz) ? 'pool-palace' : 'gavina', wenn: { thema: t.id }, als: { hemd: t.farbe, bewegt: 'tanzt' }, tut: `tanzt: ${t.name}` })), { von: '23:55', weg: true }],
      nah: [{ r: 2.5, sagt: ['Tanz mit!', 'Platz da!', 'Wuhu!'], einmal: 'besuch' }] },
    // Samstags zieht die Polonaise durch die Anlage
    { id: 'weltlauf-polonaise', n: 8, zusammen: true, look: {}, tag: [{ von: '05:30', weg: true }, { von: '19:30', runde: ['the-stage', 'platz-lobby-west', 'pool-palace', 'xtra-time-terrasse'], takt: 15, wenn: { thema: 'weltlauf-schlager', nicht: { wetter: NASS } }, als: { bewegt: 'tanzt', hemd: '#F28FB0' }, tut: 'zieht als Polonaise durch die Anlage' }, { von: '23:30', weg: true }],
      nah: [{ r: 3, sagt: ['Häng dich dran!', 'Hinten ist noch Platz!'], einmal: 'besuch' }], plausch: [['Wo gehen wir hin?', 'Frag den vorn.'], ['Wer ist vorn?', 'Niemand weiß es.']] },
  ],

  nacht: [
    { wenn: { heute: { 'weltlauf-themenspass': 1 } }, wirkung: { 'weltlauf-stimmung': 5, 'weltlauf-heimweh': -8 } },
    { wenn: { flag: 'weltlauf-h-ruecken' }, wirkung: { erholung: -10, tagebuch: 'Der Rücken vom Limbo hat nachts mitgeredet.' } },
    { wenn: { flag: 'weltlauf-h-limbo' }, wirkung: { tagebuch: 'Als Limbo-König eingeschlafen. Mit Pokal.' } },
  ],

  sprueche: [
    { wenn: { thema: 'weltlauf-weiss' }, wer: 'viktor', sagt: 'Weiß. Das sieht man doch jeden Fleck.' },
    { wenn: { thema: 'weltlauf-weiss' }, wer: 'ramona', sagt: 'Ich hab genau das richtige Kleid. Ich muss es nur noch kaufen.' },
    { wenn: { thema: 'weltlauf-spanisch' }, wer: 'christian', sagt: 'Paella für alle. Die Stückkosten gehen gegen null.' },
    { wenn: { thema: 'weltlauf-piraten' }, wer: 'micha', sagt: ['Raubkopierer sind auch Piraten. Ich fühl mich gesehen.', 'Ein Schatz ohne Wallet. Wie altmodisch.'] },
    { wenn: { thema: 'weltlauf-piraten' }, wer: 'christian', sagt: 'Ein Schatz, vergraben. Selbstverwahrung, sag ich doch.' },
    { wenn: { thema: 'weltlauf-gala' }, wer: 'hildegard', sagt: ['Hemd in die Hose. Wir sind hier nicht am Pool.', 'Zum Galadinner kämmt man sich.'] },
    { wenn: { thema: 'weltlauf-gala' }, wer: 'viktor', sagt: 'Lange Hose. Schon wieder.' },
    { wenn: { thema: 'weltlauf-neunziger' }, wer: 'micha', sagt: ['Die PS3 ist von 2006. Knapp daneben.', 'In den Neunzigern hab ich das alles gebrannt.'] },
    { wenn: { thema: 'weltlauf-neunziger' }, wer: 'christian', sagt: 'Neunziger. Da hätte man kaufen müssen. Egal was.' },
    { wenn: { thema: 'weltlauf-schlager' }, wer: 'hildegard', sagt: ['Das ist wenigstens noch Musik.', 'Bei dem Lied hab ich euren Vater … egal.'] },
    { wenn: { thema: 'weltlauf-schlager' }, wer: 'micha', sagt: 'Wenn die Polonaise kommt, bin ich im WLAN.' },
    { wenn: { thema: 'weltlauf-karibik' }, wer: 'viktor', sagt: 'Karibik. Das ist doch alles Wasser.' },
    { wenn: { thema: 'weltlauf-karibik' }, wer: 'ramona', sagt: 'Die Blumenkette nehm ich mit. Die ist inklusive.' },
    { wenn: { zustand: 'weltlauf-ruecken' }, wer: 'christian', sagt: 'Limbo war eine Fehlinvestition.' },
  ],

  // Noten über der Bühne, solange Musik läuft; Rauch über den Fackeln der Karibischen Nacht
  puls: [
    { wenn: { thema: true, raum: 'out', nicht: { ereignis: STILLE, wetter: NASS } }, effekt: [{ art: 'steigt', was: 'note', ort: 'the-stage', platz: 'buehne', i: 1, n: 3 }] },
    { wenn: { thema: 'weltlauf-karibik', raum: 'out', nicht: { wetter: NASS } }, effekt: [0, 1, 2, 3].map(i => ({ art: 'steigt', was: 'rauch', ort: 'pool-palace', platz: 'einstieg', i, n: 2 })) },
    { wenn: { thema: 'weltlauf-neunziger', raum: 'out', nicht: { ereignis: STILLE, wetter: NASS } }, effekt: [{ art: 'steigt', was: 'stern', farbe: '#F28FB0', ort: 'the-stage', platz: 'buehne', i: 0, n: 4 }] },
  ],
};
// Für Tests und die Übergabe: je Themenabend, was man davon sehen kann
export const THEMEN_PLAN = THEMEN.map(t => ({ ...t, stand: `weltlauf-stand-${t.kurz}`, station: `weltlauf-station-${t.kurz}`, karte: `weltlauf-karte-${t.kurz}` }));
