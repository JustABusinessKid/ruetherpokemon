// Park-Welt, Paket „hafenstadt“: die Abendshow am Hafenbecken (19:30 Uhr, 15 Minuten, sechs Akte) und die kurzen Projektionen danach. Was man sieht, zeichnet ../bild/hafenstadt-show.js;
// hier stehen Ereignisse, Zuschauer, Zusehen (Aktivität mit Kamera) und was passiert, wenn die Zentrale absagt.
import { hhmm, wirke } from '../../ibiza/kern.js';
import { park, schluss } from '../simwelt.js';
import { AKTE } from '../bild/hafenstadt-show.js';
import { H, SHOW, KURZ, LICHT, SCHAU, SHOWAUS, RAEUM, ZU, AUS, ZUSCHAUEN, an, w } from './hilfe.js';

export const EINLASS = H('einlass'), KAPITAEN = H('sturmwind'), STEG = [181, 210], SHOWZEIT = 1170, SHOWENDE = 1185;
const NAMEN = { stille: 'Der Leuchtturm geht aus', sturm: 'Der Kapitän ruft den Sturm', fontaenen: 'Zwölf Fontänen', fassaden: 'Das Meer steigt an den Häusern', schiff: 'Ein Schiff über den Dächern', finale: 'Warmes Licht' };
const am = { karte: 'park', at: [182, 206] }, GEWITTER = { wetter: 'gewitter' };
export const LAEUFT = { ereignis: SHOW };
const GRUND = { [SHOWAUS]: 'Gewitterschutz', [RAEUM]: 'Räumung', [ZU]: 'Park geschlossen' };

export const ereignisse = [
  { id: EINLASS, name: 'Die Leute stellen sich ans Hafenbecken', um: '19:05', dauer: 25, ort: 'park.hafenbecken', wenn: { nicht: GEWITTER }, grund: 'Gewitter', text: 'In 25 Minuten beginnt die Abendshow am Hafenbecken. Vorn wird man nass.' },
  { id: SHOW, name: 'Abendshow: Der Kapitän ruft den Sturm', um: '19:30', dauer: 15, ort: 'park.hafenbecken', wenn: { nicht: GEWITTER }, grund: 'Gewitter',
    darin: AKTE.map(([id, ab, dauer]) => ({ id: H(`akt-${id}`), name: NAMEN[id], ab, dauer, ...(id === 'finale' && { wirkung: { effekt: { art: 'jubelt', ...am, r: 34, ms: 9000 } } }), ...(id === 'sturm' && { wirkung: { effekt: { art: 'ruft', karte: 'park', at: [181.5, 209], text: 'WIND! WO BLEIBT ER?', ms: 4200 } } }) })) },
  ...AUS.map(id => ({ id, name: 'Die Abendshow fällt aus', dauer: 15, tage: [], ort: 'park.hafenbecken', sperrt: { grund: GRUND[id], ereignisse: [SHOW, EINLASS] } })),
  // Eine Zeile im Programm, darin zwölf Bilder von 20:00 bis 22:45 Uhr
  { id: LICHT, name: 'Lichtbilder am Nordufer, alle 15 Minuten', um: '19:45', dauer: 184, ort: 'park.hafenbecken', wenn: { nicht: GEWITTER }, grund: 'Gewitter', darin: [{ id: KURZ, name: 'Ein Bild aus Licht', alle: 15, dauer: 4 }] },
];

// Sagt die Zentrale ab (Gewitter in der Nähe, Räumung), fällt die Show auch hier aus. Ohne Simulation entscheidet das Wetter allein
// Schließt der Park schon vor der Show oder wird er geräumt, hält hier keiner mehr einen Platz frei: abgesagt ab Parkschluss, bei einer Räumung, solange sie läuft
export function minute(k) {
  const { l } = k; if (l.min < 1050 || l.min >= 1290 || AUS.some(id => an(l, id))) return;
  const S = park(k), b = S?.lies('betrieb'), zu = schluss(k.s), aus = (id, bis = SHOWENDE) => wirke({ loese: { [id]: Math.ceil(bis - l.min) }, ...(l.min < SHOWENDE && { ton: 'warn' }) }, k);
  if (l.min >= SHOWZEIT - 26 && S?.lies('gaeste')?.raeumung) return aus(RAEUM, Math.max(SHOWENDE, l.min + 5));
  if (l.min >= zu && zu <= SHOWZEIT && l.min < SHOWZEIT) return aus(ZU); // im Frühling ist um sechs Schluss: Dann stellt sich um fünf nach sieben auch keiner an
  if (l.min < SHOWZEIT || l.min >= SHOWENDE || (an(l, SHOW) && !(b && b.minute >= SHOWZEIT && b.minute < SHOWENDE /* die Zentrale rechnet bis zu einer Minute voraus */ && !b.abendshow))) return;
  aus(b?.offen === false ? ZU : SHOWAUS);
}

// Der Kai: 35 Leute stehen ab fünf nach sieben am Wasser, einer neben dem anderen, und zwei haben ihren Platz auf den Rollstuhlplätzen am Westkai (hilfe.js: ROLLPLATZ; auch das Publikum lässt sie frei, ../besucher/bild.js)
export const KAI = [[154, 197], [154, 193], [155, 189], [156, 185], [159, 182], [162, 179], [166, 178], [170, 177], [174, 177], [178, 177], [186, 176], [190, 177], [194, 178], [198, 180], [201, 182], [203, 186], [205, 190], [206, 194], [207, 196], [206, 200], [206, 205], [199, 214], [195, 217], [192, 219], [188, 220], [184, 222], [178, 223], [174, 223], [170, 223], [166, 222], [162, 220], [159, 217], [156, 213], [155, 209], [154, 201]];
const BUMMEL = ['park.weg-teergasse-1', 'park.weg-ankergasse-1', 'park.weg-seitengasse-hafenstadt-1-3', 'park.weg-schmugglertor-3', 'park.hansaplatz', 'park.weg-netzmachergasse-1'];
const dazu = (tut, bewegt) => ({ von: '05:30', ort: 'park.hafenbecken', vorrang: true, at: [...KAI] /* je Eintrag eine eigene Liste: figuren.js zählt die Plätze je Liste */, tut, ...(bewegt && { als: { bewegt } }) });
export const zuschauer = { id: H('zuschauer'), n: 35, versatz: 8, tags: ['besucher'], name: 'Zuschauer',
  tag: [{ von: '05:30', weg: true }, { von: '17:30', runde: BUMMEL, takt: 9, tut: 'bummelt durch den Hafen' }, { von: '21:30', weg: true }, { ...dazu('schaut aufs Wasser', 'jubelt'), wenn: { ereignis: H('akt-finale') } }, { ...dazu('hält die Kapuze fest', 'winkt'), wenn: { ereignis: H('akt-sturm') } }, { ...dazu('schaut aufs Wasser'), wenn: { ereignis: [EINLASS, SHOW] } }, { von: '05:30', weg: true, vorrang: true, wenn: { ereignis: RAEUM } }],
  nah: [{ wenn: { ereignis: EINLASS }, r: 2, einmal: 'tag', sagt: 'Hier vorn wird man nass. Deswegen steh ich hier.' }],
  plausch: [{ wenn: { ereignis: EINLASS }, zeilen: ['Geht das Licht vom Turm wirklich aus?', 'Um halb acht. Ganz aus.', 'Und wenn jetzt ein Schiff kommt?', 'Kommt ja. Über die Häuser.'] }, { wenn: { ereignis: SHOW }, zeilen: ['Ist das echtes Wasser?', 'Frag meine Brille.'] }],
  rede: [{ wenn: { ereignis: SHOW }, sagt: 'Psst. Gleich kommt mein Lieblingsteil. Ich kenn ihn nicht. Aber gleich kommt er.' }, { sagt: ['Um halb acht geht der Leuchtturm aus. Dann ruft der Alte den Sturm, und dann kommt er. Jeden Abend. Pünktlich.', 'Wir waren gestern schon da. Gestern standen wir hinten. Man lernt.'] }] };

// Zwei Gäste im Rollstuhl, von der Seite gemalt und mit Blick aufs Wasser (art/park/hafenstadt/bogen.py). Danach, bei Gewitter und wenn abgesagt ist, sitzen sie im Trockenen: Die Hafenkneipe liegt gleich nördlich
const KNEIPE = { ort: 'park-hafenkneipe.gastraum', haltung: 'sitzt', tut: 'wärmt sich die Hände am Glas' }, SATZ = ['Zwei Plätze, blau markiert, erste Reihe, jeden Abend frei. Wer sich draufstellt, bekommt einen Blick von mir. Der reicht.', 'Vorn wird man nass. Ich hab Bremsen, keine Ausrede.'];
export const rollis = [[H('rollplatz'), 'rolli-1', [154, 204], [4, 8]], [H('rollplatz-2'), 'rolli-2', [154, 206], [7, 8]]].map(([id, bild, kai, innen], i) => ({ id, tags: ['besucher'], name: 'Gast in der ersten Reihe', bild: `park/hafenstadt/${bild}`, bilder: { geht: `park/hafenstadt/${bild}-links` },
  tag: [{ von: '05:30', weg: true }, { von: `17:3${i * 2}`, ort: 'park.hafenbecken', at: kai, haltung: 'sitzt', tut: 'hat den besten Platz am Becken' }, { von: `19:5${i * 2}`, ...KNEIPE, at: innen }, { von: '21:30', weg: true },
    { von: '05:30', weg: true, vorrang: true, wenn: { ereignis: [RAEUM, ZU] } }, { von: '05:30', ...KNEIPE, at: innen, vorrang: true, wenn: GEWITTER }],
  rede: [{ wenn: { ereignis: SHOW }, sagt: 'Psst. Erste Reihe.' }, { wenn: { tut: KNEIPE.tut }, sagt: 'Der beste Platz ist der am Wasser. Der zweitbeste ist der, an dem es nicht spritzt.' }, { sagt: [SATZ[i], 'Alle stehen sich die Beine in den Bauch und suchen einen Stuhl. Ich hab meinen dabei.'] }] }));

const stumm = id => ({ nummer: H(id), wenn: () => false, rede: [{ sagt: 'Schauen.' }] }); // ein Akt ohne Gespräch: Es öffnet sich nichts, aber sein Name steht unter dem Balken
const nass = n => ({ nass: n });
export const aktivitaeten = {
  [ZUSCHAUEN]: { name: 'Abendshow', form: 'dauer', bis: SHOW, tempo: 1, ort: 'park.hafenbecken', haltung: 'steht' /* ohne platz: Sonst steht jeder der Familie an einem anderen Ufer */, wenn: LAEUFT, sperre: 'Die Abendshow läuft um 19:30 Uhr. Gerade nicht.',
    text: 'Hafenbecken, der Turm ist dunkel. Das Wasser wartet.', umzug: 'Eine ruhige Durchsage, dann geht das Licht an. Die Show bricht ab, der Kai leert sich.', wirkt: { laune: 40, erholung: 12 },
    szenen: [
      stumm('akt-stille'),
      { nummer: H('akt-sturm'), figur: KAPITAEN, rede: [{ sagt: 'Der Kapitän steht auf dem Steg, das Sprachrohr in der Faust. „Allein schaff ich das nicht! Ihr da am Kai! Ruft den WIND!“', wahl: [
        { text: '„WIIIND!“', sagt: 'Der ganze Kai brüllt mit. Drei Sekunden Stille. Dann kippt dem Kapitän fast die Mütze vom Kopf. Er hat gelächelt. Ganz kurz.', wirkung: w({ laune: 6, merkeBei: { [KAPITAEN]: { gerufen: '+1' } } }, { ton: [{ f: 140, f2: 60, t: 1.4, type: 'sawtooth', g: 0.08 }] }, { effekt: { art: 'ruft', gruppe: true, text: 'WIIIND!' } }) },
        { text: 'Viktor pustet', wenn: { team: 'viktor' }, sagt: 'Viktor holt Luft und pustet. Genau da kommt die Böe. Von nun an kann ihm das keiner mehr ausreden.', wirkung: w({ laune: 8, merkeBei: { [KAPITAEN]: { gerufen: '+1' } }, tagebuch: 'Viktor hat gepustet, und es kam Sturm.' }, { effekt: { art: 'steigt', gruppe: true, was: 'stern', n: 6 } }) },
        { text: 'Nur leise sagen', sagt: 'Ihr sagt „Wind“, wie man „Butter“ sagt. Er kommt trotzdem. Aber von hinten, und nur bei euch.', wirkung: { laune: 2, ...nass(6) } }] }] },
      { nummer: H('akt-fontaenen'), name: 'Zwölf Fontänen', rede: [{ sagt: 'Zwölf Düsen holen Luft. Vorn an der Kante sind plötzlich Plätze frei. Das hat einen Grund.', wahl: [
        { text: 'An die Kante', sagt: 'Neun Meter Wasser stehen in der Luft und überlegen kurz. Dann nicht mehr. Ihr seid jetzt Teil der Show.', wirkung: w({ laune: 9, ...nass(45), tagebuch: 'Abendshow in der ersten Reihe. Trocken war sie nicht.' }, { effekt: { art: 'spritzt', gruppe: true, farbe: '#BFE8FF', n: 34, r: 2.6 } }, { ton: 'wave' }) },
        { text: 'Hinter einen großen Mann', chance: { basis: 0.6 }, gut: { sagt: 'Er bekommt alles ab. Er sagt nichts. Er dreht sich nur langsam um, und es tropft.', wirkung: { laune: 6 } }, schlecht: { sagt: 'Er bückt sich nach seiner Mütze. Genau jetzt.', wirkung: w({ laune: 3, ...nass(30) }, { effekt: { art: 'spritzt', gruppe: true, farbe: '#BFE8FF', n: 20, r: 1.8 } }) } },
        { text: 'Hinten bleiben', sagt: 'Trocken. Von hier hinten sieht man auch, wer gleich nass wird. Das ist fast schöner.', wirkung: { laune: 4 } }] }] },
      ...['akt-fassaden', 'akt-schiff', 'akt-finale'].map(stumm),
    ],
    ende: [{ wirkung: { sammle: { [H('entdeckungen')]: H('e-show') }, zaehle: H('show-gesehen'), merkeBei: { [KAPITAEN]: { show: true } }, erholung: 4 } }, { wenn: { nicht: { flag: 'eigentuemer-umbenannt' } }, wirkung: { nie: H('show'), tagebuch: 'Die Abendshow gesehen: Ein Schiff fährt über die Dächer, und keiner ruft an.' } },
      { wenn: { flag: 'eigentuemer-umbenannt' }, wirkung: { nie: H('show'), tagebuch: 'Die Abendshow gesehen. Am Ende steht „Rütherland“ auf dem Wasser. Der Name hält, bis die Pumpe ausgeht.' } }],
    abbruch: { laune: -1 }, fertig: 'Der Leuchtturm geht wieder an. Eine Sekunde lang sagt keiner etwas. Ab acht gibt es alle 15 Minuten Lichtbilder auf den Häusern.' },
  [SCHAU]: { name: 'Lichtbilder', form: 'dauer', bis: KURZ, tempo: 1, ort: 'park.hafenbecken', haltung: 'steht', wenn: { ereignis: KURZ }, sperre: 'Gerade sind die Häuser nur Häuser.',
    text: 'Nordufer. Die Fassaden leuchten, und auf ihnen schwimmt etwas, das da nicht wohnt.', umzug: 'Der Projektor geht aus. Es blitzt.', wirkt: { laune: 30 }, szenen: [stumm('projektion')], abbruch: {}, fertig: 'Die Häuser sind wieder Häuser. Ein Kind fragt, wo die Fische jetzt schlafen.' },
};
export const naechstes = L => 1200 + 15 * Math.max(0, Math.ceil((L.min + 0.5 - 1200) / 15)); // die Minute, zu der das nächste Lichtbild anfängt; das letzte um 22:45

const ABEND = { alle: [k => schluss(k.s) > SHOWZEIT, { zeit: ['17:30', '19:30'], nicht: { eins: [GEWITTER, { ereignis: AUS }] } }] };
export const LICHTPLATZ = [182, 175]; // von hier stehen die bestrahlten Häuser genau vor einem
const GEHT = { text: 'Weitergehen' };
export const punkte = [
  { id: H('show-kai'), ort: 'park.hafenbecken', platz: 'aussicht', jede: true, name: 'Platz am Wasser', zeichen: 'stern', wenn: ABEND, rede: [{ sagt: k => `Heute, 19:30 Uhr: Der Leuchtturm geht aus, der Kapitän ruft den Sturm. 15 Minuten, Eintritt frei, vorn nass.${k.l.min < SHOWZEIT - 25 ? ' Noch ist Platz.' : ' Es wird voll.'}`, wahl: [
    { text: 'Hier warten bis halb acht', wirkung: { warte: { bis: '19:30' } }, sagt: 'Ihr nehmt den Platz am Geländer. Wer jetzt noch Pommes holt, steht später hinten.' }, { text: 'Später wiederkommen', sagt: 'Der Platz verspricht nichts.' }] }] },
  { id: H('show-jetzt'), ort: 'park.hafenbecken', platz: 'aussicht', jede: true, name: 'Abendshow ansehen', zeichen: 'stern', wenn: LAEUFT, tun: { aktivitaet: ZUSCHAUEN } },
  { id: H('licht'), karte: 'park', at: LICHTPLATZ, name: 'Lichtbilder ansehen', zeichen: 'stern', wenn: { ereignis: LICHT }, rede: [
    { wenn: { ereignis: KURZ }, sagt: 'Der Projektor summt. Auf den Häusern am Ufer bewegt sich etwas, und es ist kein Bewohner.', wahl: [{ text: 'Ansehen', tun: { aktivitaet: SCHAU } }, GEHT] },
    { wenn: k => naechstes(k.l) <= 1365, sagt: k => `Der Projektor ruht. Das nächste Lichtbild kommt um ${hhmm(naechstes(k.l))} Uhr, auf den Häusern gleich hier. Alle 15 Minuten eins, das letzte um 22:45 Uhr.`, wahl: [{ text: 'Auf das nächste Bild warten', wirkung: k => wirke({ warte: { bis: hhmm(naechstes(k.l)) } }, k), sagt: 'Ihr stellt euch hin. Neben euch steht schon einer mit Klappstuhl. Er kennt den Fahrplan.' }, GEHT] },
    { sagt: 'Der Projektor ist aus. Morgen um acht malt er weiter.' }] },
  { id: H('show-aus-schild'), ort: 'park.hafenbecken', platz: 'aussicht', jede: true, name: 'Heute keine Show', zeichen: 'ausruf', wenn: { ereignis: AUS }, rede: [
    { wenn: { ereignis: RAEUM }, sagt: 'Ein Schild am Geländer: „Heute keine Abendshow. Der Park wird geräumt. Bitte ruhig zum nächsten Ausgang.“ Darunter ein Pfeil. Morgen um 19:30 Uhr wieder.' },
    { wenn: { ereignis: ZU }, sagt: 'Ein Schild am Geländer: „Heute keine Abendshow. Der Park hat schon geschlossen.“ Morgen um 19:30 Uhr wieder.' },
    { sagt: 'Ein Schild am Geländer, frisch gewischt: „Heute keine Abendshow. Der echte Sturm hat Vorrang.“ Morgen um 19:30 Uhr wieder.' }] },
];
