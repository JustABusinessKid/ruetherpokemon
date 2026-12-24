// Ibiza-Welt, Paket „gastro“, Punkt 8: Xtra Time, die Sportsbar. Wochenprogramm auf acht Bildschirmen (Fußball mit Toren und fliegendem
// Bier, Darts, Pubquiz, Motorsport, Boxen), Tippzettel mit Sats, Stammplatz, Billard und Kicker, Verhältnis zu den Engländern.
// Spielplan und Torschützen hängen nur an der Tagesnummer: Beide Spieler sehen dasselbe Spiel.
import { REG, rnd, hashStr, wirke, gilt } from '../kern.js';
import { ereignisZeiten } from '../uhr.js';
import { BILD, po, lokal, wirt, service, mische, ausschank, stempel, ALARM, NUECHTERN, schauRede } from './bau.js';
import { st } from './stand.js';

const NURBIER = ['05:30', '07:00'], BIER = /pint|dosenbier/; // die Nacht klingt aus: Die Theke hat bis sieben offen, es gibt aber nur Bier (Startpunkt missionen-bier)
const nurBier = l => l.map(p => (p.wenn || BIER.test(p.id) ? p : { ...p, wenn: { nicht: { zeit: NURBIER } }, sperre: 'Bis sieben nur Bier. Mick zeigt auf das Schild. Es ist handgeschrieben.' }));
const FUSSBALL = ['di', 'mi', 'fr', 'sa', 'so'], IN = { ort: ['xtra-time', 'xtra-time-terrasse'] }, TIPP = 300;
const VEREINE = ['Hafenstolz 04', 'Dock Rovers', 'Real Balkonia', 'FC Nachspielzeit', 'Sporting Handtuch', 'Union Liegestuhl', 'Inter Buffet', 'Wanderers United', 'Atlético Sonnenbrand', 'Rot-Weiß Abseits'];
// Das Spiel dieses Urlaubstags: Mannschaften, Tore (Zeit und Seite), Anpfiff und Abpfiff · null = heute kein Fußball
export function spiel(tag) {
  const z = ereignisZeiten(REG.ereignisse.get('gastro-spiel'), tag)[0];
  if (!z) return null;
  const a = Math.floor(rnd(tag, 71) * VEREINE.length), b = (a + 1 + Math.floor(rnd(tag, 72) * (VEREINE.length - 1))) % VEREINE.length;
  return { heim: VEREINE[a], gast: VEREINE[b], von: z.von, bis: z.bis, tore: ereignisZeiten(REG.ereignisse.get('gastro-tor'), tag).map((t, i) => ({ von: t.von, seite: rnd(tag, 73, i) < 0.55 ? 'h' : 'a' })) };
}
export function spielstand(tag, min = 1e9) { const S = spiel(tag); if (!S) return null; const t = S.tore.filter(x => x.von <= min), h = t.filter(x => x.seite === 'h').length, a = t.length - h; return { ...S, h, a, sieger: h > a ? 'h' : a > h ? 'a' : 'u' }; }
export const QUOTE = { h: 2, u: 3.5, a: 2.5 };
const wahlText = (S, w) => (w === 'h' ? S.heim : w === 'a' ? S.gast : 'Unentschieden');
const tippe = w => ({ text: k => { const S = spiel(k.l.tag); return S ? `${w === 'u' ? 'Unentschieden' : `Sieg ${wahlText(S, w)}`} (Quote ${String(QUOTE[w]).replace('.', ',')})` : 'Kein Spiel'; },
  wenn: k => { const S = spiel(k.l.tag); return !!S && k.l.min < S.von + 15 && st(k).tipp?.tag !== k.l.tag; }, zeige: 'immer', sperre: 'Heute wird nicht mehr getippt.', kostet: { sats: TIPP }, pleite: 'Der Einsatz ist 300 Sats. Du hast nur Hoffnung.',
  wirkung: [{ wirkung: k => { st(k).tipp = { tag: k.l.tag, wahl: w, sats: TIPP }; } }, { wirkung: { gib: { 'gastro-tippzettel': 1 }, zaehle: 'gastro-tipp', laune: 2 } }], sagt: k => `Mick stempelt den Zettel. „${wahlText(spiel(k.l.tag), w)}. Mutig.“ Er sagt das zu jedem.` });
// Nach dem Abpfiff wird abgerechnet, egal wo die Gruppe gerade ist (auch am nächsten Tag)
export function abrechnen(k) {
  const s = st(k), t = s.tipp, S = t && spielstand(t.tag);
  if (!t) return;
  if (S && k.l.tag === t.tag && k.l.min < S.bis) return;
  s.tipp = null;
  if (!S) return wirke({ sats: t.sats, nimm: 'gastro-tippzettel' }, k);
  const stand = `${S.heim} gegen ${S.gast} ${S.h}:${S.a}`;
  if (S.sieger === t.wahl) wirke({ sats: Math.round(t.sats * QUOTE[t.wahl]), nimm: 'gastro-tippzettel', laune: 10, zaehle: 'gastro-tipp-gut', tagebuch: `Richtig getippt: ${stand}.`, sagt: `Abpfiff: ${stand}. Der Tipp war richtig!`, ton: 'coin' }, k);
  else wirke({ nimm: 'gastro-tippzettel', laune: -4, tagebuch: `Danebengetippt: ${stand}.`, sagt: `Abpfiff: ${stand}. Der Zettel ist jetzt ein Untersetzer.` }, k);
}
export function minute(k) {
  abrechnen(k);
  if (gilt({ ...IN, ereignis: ['gastro-spiel', 'gastro-darts', 'gastro-boxen', 'gastro-rennen'], einmal: 'gastro-spielabend' }, k)) wirke({ einmal: 'gastro-spielabend', zaehle: 'gastro-spielabend' }, k);
}

const alleSchirme = (zeigt, bild, text, wenn) => ({ wenn, zeigt, ...(bild && { bild: BILD + bild }), text });
const PROGRAMM = [
  alleSchirme('aus', null, 'Kein Strom, kein Sport. Jemand hält eine Kerze vor den Schirm und erzählt das Spiel nach.', { ereignis: 'weltlauf-stromausfall' }),
  alleSchirme('bild', 'p-tor', k => { const S = spielstand(k.l.tag, k.l.min); return S ? `TOR! ${S.heim} ${S.h}, ${S.gast} ${S.a}. In Zeitlupe, aus sechs Winkeln.` : 'TOR!'; }, { ereignis: 'gastro-tor' }),
  alleSchirme('fussball', null, k => { const S = spielstand(k.l.tag, k.l.min); return S ? `${S.heim} gegen ${S.gast}, es steht ${S.h}:${S.a}. Der Kommentator schreit auf Englisch.` : 'Fußball. Laut.'; }, { ereignis: 'gastro-spiel' }),
  alleSchirme('bild', 'p-darts', 'Darts. Zwei Männer im Hemd werfen Pfeile. Tausende verkleidet sich dazu.', { ereignis: 'gastro-darts' }),
  alleSchirme('bild', 'p-quiz', 'Auf dem Schirm steht die Frage. Daneben steht Mick und kennt die Antwort auch nicht.', { ereignis: 'gastro-quiz' }),
  alleSchirme('bild', 'p-rennen', 'Autos fahren im Kreis. Micha wartet auf den Ladebildschirm.', { ereignis: 'gastro-rennen' }),
  alleSchirme('bild', 'p-boxen', 'Boxen. Der in der blauen Hose blutet mehr. Der in der roten auch.', { ereignis: 'gastro-boxen' }),
  alleSchirme('bild', 'p-golf', 'Golf. Es passiert nichts, in sehr hoher Auflösung.', { zeit: ['12:00', '15:00'] }),
  alleSchirme('bild', 'p-tabelle', k => { const S = spiel(k.l.tag); return S ? `Vorschau auf heute Abend, 20 Uhr: ${S.heim} gegen ${S.gast}. Drei Experten, vier Meinungen.` : 'Die Tabelle von gestern. Hafenstolz 04 hat noch ein Spiel weniger. Seit Jahren.'; }),
];

const LIVE = ['gastro-spiel', 'gastro-darts', 'gastro-rennen', 'gastro-boxen'];

const drinks = lokal('xtra', {
  karte: { name: 'Xtra Time', text: 'Sportsbar. Von der Decke hängen Schals, vom Tresen hängen Engländer.', warteText: 'Mick zapft. Er schaut dabei aufs Spiel. Das Glas läuft über.' },
  posten: nurBier([
    po('pintklein', 'Kleines Bier', 'Ein halber Liter. Klein heißt hier: für Anfänger.', { pegel: 20, satt: 4, laune: 3 }, { g: 'g-bier' }),
    po('pintgross', 'Großes Bier', 'Ein Liter. Mick braucht beide Hände. Du auch.', { pegel: 36, satt: 9, laune: 5 }, { g: 'g-krug', dauert: 25 }),
    po('dosenbiertoast', 'Dosenbier, gezapft', 'Eine Dose, in ein Glas geschüttet. Christian nennt es Veredelung.', { pegel: 15, laune: 7, ruf: { englaender: 1 } }, { g: 'g-dose', sagt: 'Am Nebentisch hebt jemand sein Glas. Respekt.' }),
    po('elfmeter', 'Der Elfmeter', 'Elf Kurze, ein Brett, kein Torwart.', { pegel: 60, laune: 6, 'gastro-saeure': 14, tagebuch: 'Den Elfmeter getrunken. Alle elf.' }, { g: 'g-shot', dauert: 20, sagt: 'Nach dem siebten war die Wand im Weg.' }),
    po('abseits', 'Abseits', 'Niemand kann erklären, was drin ist. Alle versuchen es.', { pegel: 25, zustand: { 'gastro-redselig': 75, 'gastro-schwarzweiss': 15 } }, { g: 'g-gelb' }),
    po('rotekarte', 'Rote Karte', 'Kirschschnaps mit Platzverweis. Ein bisschen scharf.', { pegel: 27, 'gastro-schaerfe': 22, 'gastro-mut': 14 }, { g: 'g-rot', sagt: 'Mick hält sie dir vor die Nase. Du trinkst sie.' }),
    po('nachspielzeit', 'Die Nachspielzeit', 'Eigentlich ist Schluss. Eigentlich.', { pegel: 23, erholung: -8, 'gastro-koffein': 30 }, { g: 'g-kaffee', wenn: { zeit: ['21:30', '00:30'] }, sperre: 'Nachspielzeit gibt es erst ab halb zehn. Vorher ist reguläre Spielzeit.' }),
    po('eigentor', 'Das Eigentor', 'Du hast ihn selbst bestellt.', { pegel: 30, laune: -6, nass: 20 }, { g: 'g-tumbler', sagt: 'Die Hälfte läuft am Kinn vorbei. Der Kommentator hätte dazu etwas zu sagen.' }),
    po('halbzeittee', 'Halbzeittee', 'Schwarz, mit Milch. Die Engländer nicken ehrfürchtig.', { 'gastro-koffein': 18, kater: -11, ruf: { englaender: 2 }, erholung: 2 }, { g: 'g-tasse', sagt: 'Erst die Milch oder erst der Tee? Es wird ganz still. Du hast richtig geraten.' }),
    po('meisterschale', 'Die Meisterschale', 'Eine Schale. Man trinkt sie zu dritt. Oder mit Ehrgeiz.', { pegel: 48, laune: 12, effekt: { art: 'jubelt', r: 10 } }, { g: 'g-gold', dauert: 20, wenn: { ereignis: 'gastro-spiel' }, sperre: 'Nur solange Fußball läuft. Danach muss sie zurück in die Vitrine.' }),
    po('trikotwaesche', 'Trikotwäsche', 'Limo mit Schaum. Riecht nach Sieg und Weichspüler. Ohne Alkohol.', { 'gastro-zucker': 17, kater: -4, laune: 2, zaehle: 'gastro-wasser' }, { g: 'g-long' }),
  ]),
  an: [{ ort: 'xtra-time.bar', platz: 'theke', n: 0, name: 'Tresen' }, { k: 'podest', ort: 'xtra-time.podest', platz: 'theke', n: 0, name: 'Wandtresen' }, { k: 'terrasse', ort: 'xtra-time-terrasse', platz: 'tisch', jede: true, name: 'Terrassentisch', zeichen: 'glas', bringt: ['kellner', 'barkeeper'] },
    { k: 'tisch', ort: 'xtra-time', ohnePunkt: true, sitz: 'sitz', bringt: ['kellner', 'barkeeper'] }],
  runde: { ruf: { englaender: 8 }, gib: { dosenbier: 4 }, tagebuch: 'Xtra Time: ganze Karte. Die Engländer singen meinen Namen. Falsch, aber laut.', sagt: 'Xtra Time: ganze Karte. Die Engländer singen für dich. Falsch, aber laut.' },
});
const kueche = ausschank('xtra-kueche', { name: 'Xtra Time · Küche', text: 'Alles ist frittiert. Die Servietten vielleicht auch.', ai: true, warte: 2, ruf: 'personal', art: 'essen', sammlung: 'gastro-speisen', bringt: ['kellner', 'barkeeper'], warteText: 'Aus der Küche kommt ein Zischen. Das ist dein Essen oder der Koch.' }, nurBier([
  po('fanteller', 'Fan-Teller', 'Pommes, Nuggets, Zwiebelringe. Vitamine sind im Ketchup.', { satt: 34, laune: 7, 'gastro-saeure': 12, zustand: { 'gastro-durst': 60 }, ...stempel('xtra-time') }, { g: 'e-teller' }),
  po('fluegel', 'Flügel, Stufe Schiedsrichter', 'So scharf, dass man pfeift.', { satt: 22, 'gastro-schaerfe': 62, 'gastro-mut': 8, ...stempel('xtra-time') }, { g: 'e-fluegel', sagt: 'Du pfeifst. Zwei Tische bleiben stehen.' }),
  po('burgerdoppelpass', 'Doppelpass-Burger', 'Zwei Etagen, einer davon für später. Es gibt kein Später.', { satt: 42, laune: 5, zustand: { 'gastro-grundlage': 120 }, ...stempel('xtra-time') }, { g: 'e-burger' }),
  po('fishchips', 'Fisch im Teigtrikot', 'Mit Essig. Die Engländer beobachten, ob du Essig nimmst.', { satt: 30, 'gastro-saeure': 9, ruf: { englaender: 1 }, laune: 3, ...stempel('xtra-time') }, { g: 'e-fisch', sagt: 'Du nimmst Essig. Es wird genickt.' }),
  po('nachosxl', 'Nachos für die ganze Kurve', 'Der Käse zieht Fäden bis zum Nachbartisch. So lernt man sich kennen.', { satt: 24, 'gastro-schaerfe': 16, laune: 8, ruf: { englaender: 2 } }, { g: 'e-nachos' }),
  po('brownie', 'Brownie in der dritten Halbzeit', 'Schwarz, schwer, warm.', { satt: 16, 'gastro-zucker': 26, erholung: 3 }, { g: 'e-dessert' }),
]), [{ ort: 'xtra-time', ohnePunkt: true, sitz: 'sitz' }]);

const TOR_FX = [{ art: 'fliegt', ort: 'xtra-time.tische', was: 'krug', n: 10, r: 6 }, { art: 'spritzt', ort: 'xtra-time.bank', farbe: '#F2C94C', n: 26, r: 4 }, { art: 'jubelt', ort: 'xtra-time.tische', r: 14 }, { art: 'ruft', ort: 'xtra-time.bank', text: 'TOOOR!' }];
const FRAGE = (id, sagt, richtig, falsch, weiter) => ({ id, nur: true, sagt, wahl: [...falsch.map(t => ({ text: t, dauert: 5, wirkung: { laune: -1 }, sagt: 'Falsch. Mick macht ein Geräusch wie eine Hupe.', weiter })), { text: richtig, dauert: 5, wirkung: { merke: { quiz: '+1' }, laune: 2 }, sagt: 'Richtig. Am Nebentisch stöhnt jemand.', weiter }].sort((a, b) => (a.text < b.text ? -1 : 1)) });

const rest = {
  orte: { 'xtra-time': { offen: [NURBIER, ['12:00', '00:30']], zu: 'Xtra Time macht bis zwölf sauber. Dringend. Von eins bis sieben gibt es nur Bier.', zugang: [NUECHTERN('Mick steht in der Tür: „Du hattest genug für eine ganze Mannschaft.“'), ALARM],
    klang: [{ wenn: { ereignis: 'gastro-tor' }, rauschen: { laut: 1, tief: 4200, hoch: 300 } }, { wenn: { ereignis: 'gastro-spiel' }, rauschen: { laut: 0.8, tief: 1400, welle: 0.35 }, musik: { bpm: 100, noten: [55, 55, 58, 55, 0, 60, 58, 0], form: 'sawtooth', laut: 0.13 } }, { wenn: { ereignis: ['gastro-darts', 'gastro-boxen'] }, rauschen: { laut: 0.65, tief: 1700, welle: 0.2 } }, { wenn: { ereignis: 'gastro-rennen' }, rauschen: { laut: 0.6, tief: 900, hoch: 120, welle: 0.8 } }, { rauschen: { laut: 0.35, tief: 1500 }, musik: { bpm: 96, noten: [60, 0, 64, 67, 0, 64, 62, 0], form: 'square', laut: 0.1 } }] },
  'xtra-time-terrasse': { offen: [['12:00', '00:30']], zu: 'Die Terrasse vom Xtra Time öffnet um zwölf.', klang: [{ wenn: { ereignis: 'gastro-spiel' }, rauschen: { laut: 0.5, tief: 1100, welle: 0.35 } }, { rauschen: { laut: 0.25, tief: 1500 } }] } },
  ereignisse: [
    { id: 'gastro-spiel', name: 'Fußball im Xtra Time', text: 'Anpfiff im Xtra Time. Man hört es bis zum Pool.', tage: FUSSBALL, um: '20:00', dauer: 105, tagebuch: 'Im Xtra Time lief Fußball.',
      darin: [{ id: 'gastro-tor', name: 'Tor', text: 'TOOOR!', n: [1, 5], dauer: 2, wirkung: [
        { wirkung: { effekt: TOR_FX, ton: 'win' } },
        { wenn: { ort: 'xtra-time', ruf: { englaender: { bis: 4.99 } } }, wirkung: { nass: 45, laune: 6, zustand: { 'gastro-bierdusche': 60 }, tagebuch: 'Beim Tor flog Bier. Auch auf uns.' } },
        { wenn: { ort: 'xtra-time', ruf: { englaender: 5 } }, wirkung: { nass: 18, laune: 12, pegel: 6, ruf: { englaender: 1 }, zustand: { 'gastro-bierdusche': 25 }, tagebuch: 'Tor! Die Engländer haben uns hochgehoben. Und fast wieder abgesetzt.' } },
        { wenn: { ort: 'xtra-time', ruf: { englaender: { bis: -5 } } }, wirkung: { nass: 40, laune: -8, sagt: 'Der zweite Krug war gezielt.' } },
        { wirkung: k => { const S = spielstand(k.l.tag, k.l.min); if (S && gilt(IN, k)) k.meld.push({ art: 'text', text: `${S.heim} ${S.h}, ${S.gast} ${S.a}` }); } }] }] },
    { id: 'gastro-darts', name: 'Dartsabend im Xtra Time', text: 'Im Xtra Time ist Dartsabend. Es wird im Kostüm gebrüllt.', tage: ['mo'], um: '20:00', dauer: 100, tagebuch: 'Dartsabend im Xtra Time.',
      darin: [{ id: 'gastro-180', name: 'Einhundertachtzig', text: 'EINHUNDERTACHTZIG!', n: [2, 4], dauer: 2, wirkung: [{ wirkung: { effekt: [{ art: 'jubelt', ort: 'xtra-time.tische', r: 14 }, { art: 'ruft', ort: 'xtra-time.bank', text: '180!' }], ton: 'levelup' } }, { wenn: IN, wirkung: { laune: 6, pegel: 4, tagebuch: '180! Alle standen auf den Bänken.' } }] }] },
    { id: 'gastro-quiz', name: 'Pubquiz im Xtra Time', text: 'Pubquiz im Xtra Time. Handys weg, Köpfe an.', tage: ['do'], um: '20:00', dauer: 100, tagebuch: 'Donnerstag ist Pubquiz.' },
    { id: 'gastro-rennen', name: 'Autorennen im Xtra Time', text: 'Im Xtra Time läuft das Rennen. 66 Runden, eine Kurve zählt.', tage: ['so'], um: '15:00', dauer: 90, tagebuch: 'Sonntagsrennen im Xtra Time.',
      darin: [{ id: 'gastro-unfall', name: 'Reifenplatzer', text: 'Reifenplatzer! Alle sehen hin.', n: [1, 2], dauer: 2, wirkung: [{ wirkung: { effekt: { art: 'bebt', ort: 'xtra-time.bank' } } }, { wenn: IN, wirkung: { laune: 4, zustand: { 'gastro-koffeinkick': 15 } } }] }] },
    { id: 'gastro-boxen', name: 'Boxen im Xtra Time', text: 'Im Xtra Time läuft Boxen. Zwölf Runden, eine Meinung.', tage: ['sa'], um: '22:15', dauer: 60, tagebuch: 'Boxnacht im Xtra Time.',
      darin: [{ id: 'gastro-ko', name: 'Niederschlag', text: 'Er liegt! Zehn, neun, acht …', n: 1, dauer: 2, wirkung: [{ wirkung: { effekt: [{ art: 'jubelt', ort: 'xtra-time.tische', r: 14 }, { art: 'steigt', ort: 'xtra-time.bank', was: 'stern', n: 8 }], ton: 'hit' } }, { wenn: IN, wirkung: { laune: 7, 'gastro-mut': 20 } }] }] },
  ],
  ansagen: [{ phase: 'show', wenn: { ort: 'xtra-time' }, text: k => { const S = spiel(k.l.tag); return S ? `Anpfiff: ${S.heim} gegen ${S.gast}. Mick macht lauter.` : 'Heute kein Fußball. Mick entschuldigt sich persönlich.'; } }],
  punkte: [
    { id: 'gastro-schirm', ort: 'xtra-time.bank', platz: 'bildschirm', jede: true, name: 'Bildschirm', schirm: PROGRAMM, ohneMerk: true, rede: schauRede(PROGRAMM, [
      { text: 'Sitzen bleiben und mitfiebern', wenn: { ereignis: LIVE }, zeige: 'immer', sperre: 'Es läuft gerade nur die Vorschau.', tun: { aktivitaet: 'gastro-schauen' } },
      { text: 'Was läuft diese Woche?', sagt: 'Dienstag, Mittwoch, Freitag und am Wochenende um acht Fußball. Montag Darts, Donnerstag Quiz. Sonntag um drei das Rennen, samstags spät Boxen. Der Rest der Woche ist Wiederholung.', wirkung: { tagebuch: 'Xtra Time: Fußball Di, Mi, Fr, Sa, So um acht. Mo Darts, Do Quiz.' } }]) },
    { id: 'gastro-tippbrett', ort: 'xtra-time.podest', platz: 'theke', i: 0, name: 'Tippbrett', zeichen: 'ball', rede: [
      { wenn: k => !spiel(k.l.tag), sagt: 'Das Tippbrett ist leer. Montag Darts, Donnerstag Quiz. Darauf nimmt Mick keine Wetten an. Nicht mehr.' },
      { wenn: k => st(k).tipp?.tag === k.l.tag, sagt: k => { const S = spielstand(k.l.tag, k.l.min), t = st(k).tipp; return `Dein Zettel hängt: ${wahlText(S, t.wahl)}. ${k.l.min < S.von ? 'Anpfiff ist um acht.' : `Es steht ${S.h}:${S.a}.`}`; } },
      { sagt: k => { const S = spiel(k.l.tag); return `Heute um acht: ${S.heim} gegen ${S.gast}. Einsatz 300 Sats, getippt wird bis Viertel nach acht.`; }, wahl: [tippe('h'), tippe('u'), tippe('a'), { text: 'Nicht tippen' }] }] },
    { id: 'gastro-xt-tische', ort: 'xtra-time', platz: 'tisch', jede: true, klein: true, name: 'Tisch', zeichen: 'teller', ohneMerk: true, rede: [
      { wenn: { ereignis: 'gastro-spiel', ruf: { englaender: { bis: -5 } } }, sagt: 'Der Tisch ist frei. Bis du näher kommst. Dann liegen sechs Schals darauf.', wahl: [
        { text: 'Dosenbier auf den Tisch stellen', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Ohne Dosenbier keine Diplomatie.', kostet: { dosenbier: 1 }, wirkung: { ruf: { englaender: 5 } }, sagt: 'Die Schals verschwinden. Der Frieden kostet hier 0,5 Liter.' }, { text: 'Trotzdem an der Theke bestellen', tun: { karte: 'gastro-xtra' } }] },
      { sagt: ['Der Tisch klebt. Das ist hier ein Qualitätsmerkmal.', 'Auf dem Tisch steht mit Kuli: „Hier saß Dave.“ Darunter: „Zu lange.“'], wahl: [{ text: 'Etwas trinken', tun: { karte: 'gastro-xtra-tisch' } }, { text: 'Etwas essen', tun: { karte: 'gastro-xtra-kueche' } }, { text: 'Auf die Bildschirme schauen', sagt: k => { const t = PROGRAMM.find(e => gilt(e.wenn, k)).text; return typeof t === 'function' ? t(k) : t; }, wirkung: { laune: 1 } }, { text: 'Sitzen bleiben und mitfiebern', wenn: { ereignis: LIVE }, zeige: 'immer', sperre: 'Gerade läuft nichts, wofür man sitzen bleibt.', tun: { aktivitaet: 'gastro-schauen' } }, { text: 'Weitergehen' }] }] },
    { id: 'gastro-stammhocker', ort: 'xtra-time.podest', platz: 'theke', i: 2, name: 'Dein Hocker', zeichen: 'stern', wenn: { flag: 'gastro-stammplatz' }, tun: { aktivitaet: 'gastro-stammsitzen' } },
    { id: 'gastro-billard', ort: 'xtra-time.billard', platz: 'geraet', was: 'billard', name: 'Billard', zeichen: 'ball', rede: [
      { wenn: { merk: { siege: 3 } }, einmal: 'immer', sagt: 'Drei Siege. An der Wand hängt jetzt ein Foto von deinem Rücken, wie er sich über den Tisch beugt.', wirkung: { ruf: { englaender: 3 }, laune: 6 } },
      { sagt: ['Dave hat schon aufgebaut. Er hat auch schon angestoßen. Und die Acht versenkt. Aus Versehen.', 'Der Queue ist krumm. Beide sind krumm. Es ist also fair.'], wahl: [
        { text: 'Gegen Dave spielen (Einsatz: ein Dosenbier)', dauert: 25, kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Dave spielt nur um Dosenbier.', chance: { basis: 0.45, wert: { pegel: -0.003 }, zustand: { angeheitert: 0.2, 'gastro-koffeinrausch': -0.15, 'gastro-zen': 0.15 } }, gut: { sagt: 'Die Acht rollt, überlegt, fällt. Dave zahlt doppelt.', wirkung: { gib: { dosenbier: 2 }, laune: 8, merke: { siege: '+1' }, ruf: { englaender: 1 } } }, schlecht: { sagt: 'Die Weiße fällt. Dann die Schwarze. Dann dein Glas.', wirkung: { laune: -3, ruf: { englaender: 2 }, ton: 'glas' } } },
        { text: 'Absichtlich verlieren', dauert: 20, kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Ohne Dosenbier kann man nicht einmal verlieren.', sagt: 'Dave weint fast. Er hat seit 2016 nicht gewonnen.', wirkung: { ruf: { englaender: 5 }, laune: 2 } }, { text: 'Nur die Kugeln sortieren', dauert: 3, wirkung: { erholung: 4 }, sagt: 'Volle links, halbe rechts. Es tut gut.' }] }] },
    { id: 'gastro-kicker', ort: 'xtra-time.billard', platz: 'geraet', was: 'kicker', name: 'Kicker', zeichen: 'ball', rede: [{ sagt: 'Ein Stürmer fehlt. Dem Torwart fehlt der Kopf. Realistischer wird Fußball nicht.', wahl: [
      { text: 'Rüther gegen England', dauert: 15, chance: { basis: 0.5, zustand: { 'gastro-koffeinrausch': 0.25, 'gastro-aufgepumpt': 0.1, voll: -0.3 } }, gut: { sagt: '10:8. Das letzte Tor schoss der Mann ohne Kopf.', wirkung: { laune: 9, erholung: -2, zaehle: 'gastro-kicker', effekt: { art: 'jubelt', r: 6 } } }, schlecht: { sagt: 'Kurbeln verboten, sagen sie. Und kurbeln.', wirkung: { laune: -2, ruf: { englaender: 1 }, zaehle: 'gastro-kicker' } } }, { text: 'Später' }] }] },
  ],
  aktivitaeten: {
    'gastro-schauen': { form: 'dauer', name: 'Mitfiebern', text: 'Sitzen, starren, besser wissen.', ort: 'xtra-time', platz: 'sitz', min: 30, sek: 7, wirkt: { laune: 12, erholung: 4, pegel: 3 }, wenn: { ereignis: LIVE }, sperre: 'Es läuft gerade nur die Vorschau.', fertig: 'Du hast jetzt eine Meinung zur Abseitsregel.', ende: { zaehle: 'gastro-geschaut', zustand: { 'gastro-redselig': 30 } } },
    'gastro-stammsitzen': { form: 'dauer', name: 'Stammplatz', text: 'Dein Hocker. Dein Name steht drauf. Fast richtig geschrieben.', ort: 'xtra-time', haltung: 'sitzt', min: 25, sek: 6, wirkt: { laune: 20, erholung: 24 }, fertig: 'Mick hat ungefragt etwas hingestellt.', ende: [{ wenn: { einmal: 'gastro-stammbier' }, wirkung: { einmal: 'gastro-stammbier', pegel: 12, laune: 4, sagt: 'Das Stammbier. Einmal am Tag, ohne Worte.' } }] },
  },
  figuren: [
    wirt('mick', 'Mick', { hemd: '#B03B2B', haar: '#C98A3E' }, { ort: 'xtra-time.bar' }, ['11:45', '00:30'], { frueh: '07:00', karte: 'gastro-xtra', flag: 'gastro-karte-xtra', haus: ['Was darf es sein, Chef? Wir haben Bier und Bier mit Schaum.', 'Setz dich, wo es klebt. Also irgendwo.'],
      tipp: ['Halbzeittee. Damit gewinnst du die Kurve.', 'Den Elfmeter nur mit Begleitperson.'],
      nah: [{ wenn: { flag: 'gastro-stammplatz' }, r: 4, sagt: 'Dein Hocker ist warm.', einmal: 'tag' }],
      rede: [{ wenn: { zaehler: { 'gastro-spielabend': 3 }, nicht: { flag: 'gastro-stammplatz' } }, sagt: 'Drei Sportabende. Und du kommst immer noch. Der Hocker da am Podest: deiner. Ich hab ein Schild gemacht. „Rüter“. Das H war aus.', wirkung: { flag: { 'gastro-stammplatz': true }, laune: 12, ruf: { englaender: 3, personal: 2 }, tagebuch: 'Stammplatz im Xtra Time. Mit Schild. Mit Schreibfehler.' } },
        { wenn: { ereignis: 'gastro-quiz', einmal: 'gastro-quiz' }, sagt: 'Pubquiz! Fünf Fragen, ein Kasten für den Sieger. Bist du dabei?', wahl: [{ text: 'Teamname: „Plus 70 Prozent“', wirkung: { einmal: 'gastro-quiz', merke: { quiz: 0 }, zaehle: 'gastro-quiz' }, weiter: 'q1' }, { text: 'Lieber trinken', tun: { karte: 'gastro-xtra' } }] },
        FRAGE('q1', 'Frage eins: Wie weit steigt laut Christian jeder Kurs?', '70 Prozent', ['7 Prozent', 'Bis Freitag'], 'q2'), FRAGE('q2', 'Frage zwei: Aus welchem Jahr sind Ramonas M&Ms?', '2019', ['2027', '1998'], 'q3'), FRAGE('q3', 'Frage drei: Worauf bewahrt Micha seine Bitcoins auf?', 'Auf einer PS3', ['Auf einem Zettel', 'In der Minibar'], 'q4'),
        FRAGE('q4', 'Frage vier: Was tut Stefan in seinen Kaffee?', 'Butter', ['Milch', 'Eiweiß'], 'q5'), FRAGE('q5', 'Letzte Frage: Wann steht Hildegard vor dem La Sal?', 'Um Viertel vor sechs', ['Um sieben', 'Nie, sie lässt bringen'], 'qende'),
        { id: 'qende', nur: true, sagt: k => { const n = k.s.merk['gastro-mick']?.quiz || 0; return n >= 5 ? 'Fünf von fünf! Der Kasten gehört euch. Die Engländer verlangen eine Untersuchung.' : n >= 3 ? `${n} von fünf. Dritter Platz. Es gibt zwei Dosen und Respekt.` : `${n} von fünf. Letzter. Hinter dem Tisch, der eingeschlafen ist.`; },
          wirkung: [{ wenn: { merk: { quiz: 5 } }, wirkung: { gib: { dosenbier: 6 }, laune: 15, ruf: { englaender: 3 }, nie: 'gastro-quizsieg', tagebuch: 'Pubquiz gewonnen. Fünf von fünf.', effekt: { art: 'jubelt', r: 12 } } }, { wenn: { merk: { quiz: [3, 4] } }, wirkung: { gib: { dosenbier: 2 }, laune: 5, tagebuch: 'Pubquiz: solides Mittelfeld.' } }, { wenn: { merk: { quiz: { bis: 2 } } }, wirkung: { laune: -4, tagebuch: 'Pubquiz: Letzter.' } }] }] }),
    { ...service('xtra', 'Bedienung', ['xtra-time.tische', 'xtra-time.nischen', 'xtra-time.lounge', 'xtra-time-terrasse'], [['12:00', '00:30']], { n: 2, hemd: '#B03B2B', takt: 10, sagt: ['Vorsicht, voll. Das Tablett auch.', 'Das ist nicht mein Bier auf dem Hemd. Das ist euer Bier auf meinem Hemd.'] }) },
    { id: 'gastro-fan', name: 'Fan im Trikot', n: 7, versatz: 18, tags: ['fan', 'englaender'], look: { hemd: '#FFFFFF', hand: 'krug', rot: 0.8, kurz: true },
      tag: [{ von: '05:30', ort: 'xtra-time.tische', platz: 'sitz', tut: 'trinkt seit eins nur Bier' }, { von: '07:00', weg: true }, ...[['14:45', ['gastro-rennen'], { tag: 'so' }], ['16:45', null, null], ['19:30', ['gastro-tor', 'gastro-180', 'gastro-ko'], {}], ['23:30', null, null]].flatMap(([von, jubel, wenn]) => (!wenn ? [{ von, weg: true }] : [
        ...(jubel[0] === 'gastro-tor' ? [{ von, ort: 'xtra-time', platz: 'sitz', tut: 'jubelt', als: { hand: 'krug', rot: 0.9, bewegt: 'jubelt' }, wenn: { ereignis: jubel } }] : []), { von, ort: 'xtra-time', platz: 'sitz', tut: 'schaut Sport', ...(wenn.tag && { wenn }) }, ...(wenn.tag ? [{ von, weg: true }] : [])]))],
      nah: [{ wenn: { ereignis: 'gastro-spiel', ruf: { englaender: 5 } }, r: 3, sagt: 'Rüther! Rüther! Rüther!', einmal: 'tag', wirkung: { laune: 4 } }, { wenn: { ruf: { englaender: { bis: -5 } } }, r: 3, sagt: 'Handtuchdieb.', einmal: 'tag' }, { wenn: { zustand: 'gastro-heiser' }, r: 3, sagt: 'Schöne Stimme hattest du.', einmal: 'tag' }],
      plausch: [['Das war nie Abseits.', 'Das war sogar im Stehen Abseits.'], ['Noch eins?', 'Ich hab noch zwei.', 'Also noch eins.'], { wenn: { ereignis: 'gastro-spiel' }, zeilen: ['Den hätte meine Oma gehalten.', 'Deine Oma spielt bei Dock Rovers.'] }],
      rede: [{ wenn: { tut: 'trinkt seit eins nur Bier' }, sagt: ['Nur noch Bier. Seit eins. Wir halten durch.', 'Frühstück? Das hier IST Frühstück.'] },
        { wenn: { ruf: { englaender: 10 } }, einmal: 'tag', sagt: 'Du bist einer von uns. Tut uns leid.', wirkung: { gib: { dosenbier: 2 }, laune: 5 } },
        { wenn: { ereignis: 'gastro-spiel' }, sagt: ['Pscht. Doch, red weiter. Ist nur Einwurf.', 'Singst du mit? Der Text ist einfach. Es gibt keinen.'], wahl: [
          { text: 'Mitgrölen', dauert: 5, chance: { basis: 0.45, wert: { pegel: 0.004 }, zustand: { 'gastro-mutig': 0.2, 'gastro-redselig': 0.1, 'gastro-schluckauf': -0.25, 'gastro-heiser': -0.3 } }, gut: { sagt: 'Du triffst keinen Ton. Genau richtig.', wirkung: { ruf: { englaender: 3 }, laune: 9, zustand: { 'gastro-heiser': 90 }, tagebuch: 'Mit den Engländern gesungen. Lautstärke: ja.', effekt: { art: 'steigt', was: 'note', n: 8 } } }, schlecht: { sagt: 'Falsche Strophe. Das war die Hymne vom Gegner.', wirkung: { ruf: { englaender: -2 }, laune: -3, zustand: { 'gastro-heiser': 45 } } } },
          { text: 'Für die anderen jubeln', chance: { basis: 0.15, zustand: { 'gastro-mutig': 0.15 } }, gut: { sagt: 'Kurze Stille. Dann lachen alle. Du lebst.', wirkung: { ruf: { englaender: 4 }, laune: 10 } }, schlecht: { sagt: 'Das Bier kommt diesmal nicht vom Himmel. Es kommt von vorn.', wirkung: { ruf: { englaender: -4 }, nass: 60, zustand: { 'gastro-bierdusche': 90 }, effekt: { art: 'fliegt', was: 'krug', n: 5 } } } },
          { text: 'Runde Dosenbier ausgeben', wenn: { hat: { dosenbier: 3 } }, zeige: 'immer', sperre: 'Eine Runde sind drei Dosen.', kostet: { dosenbier: 3 }, wirkung: { ruf: { englaender: 8 }, laune: 6, effekt: { art: 'jubelt', r: 8 }, tagebuch: 'Eine Runde für die Kurve ausgegeben.' }, sagt: 'Drei Dosen, sieben Männer. Sie teilen. Es ist fast rührend.' }, { text: 'Weiterschauen' }] },
        { sagt: ['Heute Abend läuft was. Es läuft immer was.', 'Ich war heute schon am Meer. Durchs Fenster.'] }] },
  ],
};
export default mische(drinks, { karten: kueche.karten, punkte: kueche.punkte }, rest);
