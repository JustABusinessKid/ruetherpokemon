// Ibiza-Welt, Paket „laeden“: Hildegard sucht eine Eidechse aus Ton. Grün, aber nicht zu grün, mit freundlichem Gesicht. Die gibt es überall fast.
// Der Merker laeden-suche zählt die Schritte: 0 noch nichts · 1 bis 5 von Laden zu Laden · 6 im großen Laden an der Kasse und im Hinterzimmer · 7 gefunden, zu Hildegard · 8 erledigt.
// Unter „Man hört“ steht immer der nächste Laden (gehoert), der Wegweiser zeigt hin (Merker ziel-ort).
import { wirke, minuten, gilt, REG, nimm } from '../kern.js';
import { mit, dabei, sag } from './stand.js';

export const FRAGE = 'Für Hildegard: eine Eidechse aus Ton? Grün, freundlich?';
// key: Laden oder Stand (daten.js) · hoert: Zeile unter „Man hört“ · antwort: was man dort erfährt · hilde: was Hildegard dazu sagt, wenn sie dabei ist
export const SUCHE = [null,
  { key: '01', ort: 'stadt.laden-01', hoert: 'Hildegard sucht eine Eidechse aus Ton. Paquita in der Carrer de Josep Verdera hat Eidechsen.',
    antwort: '„Eidechse! Hier, hundert Stück. Grün, freundlich.“ Paquita drückt eine. Sie quietscht. „Ton? Ton hat Catalina in der Carrer de Mar. Aber meine quietschen.“', hilde: 'Plastik. Die schmilzt mir auf der Fensterbank.' },
  { key: '03', ort: 'stadt.laden-03', hoert: 'Eidechsen aus Ton: Catalina, Cerámica Sa Teulera.',
    antwort: '„Aus Ton, natürlich aus Ton. In Blau.“ – „Und in Grün?“ – „Grün ist Kitsch. Grün macht Biel, unten am Tor. Der macht alles.“', hilde: 'Blau. Hat man je eine blaue Eidechse gesehen? Eben.' },
  { key: '13', ort: 'stadt.laden-13', hoert: 'Grüne Eidechsen aus Ton macht Biel, Terra Cuita unter dem Tor.',
    antwort: 'Biel holt eine grüne Eidechse vom Regal. Sie schaut, als hättest du ihr Geld geliehen. „Freundlich? Freundliche macht der Lange vom Hippiemarkt. Abends am Hafen, Stand mit den Tieren.“', hilde: 'Die schaut wie das Finanzamt. Die kommt mir nicht ins Haus.' },
  { key: 'h7', ort: 'stadt.hippiemarkt', wann: 'ab 19 Uhr', hoert: 'Freundliche Eidechsen: Stand „Ton und Tier“ auf dem Hippiemarkt am Hafen.',
    antwort: 'Sie ist grün. Sie lächelt. Sie ist so groß wie ein Schäferhund. „Kleiner? Kleine macht meine Cousine Dolors, oben in Sa Penya. Sehr kleine.“', hilde: 'Schön ist sie. Und wer trägt die? Du trägst die.' },
  { key: '15', ort: 'stadt.laden-15', hoert: 'Kleine Eidechsen: Dolors, Es Tresor in Sa Penya.',
    antwort: 'Dolors legt zwei Eidechsen auf die Theke. Grün, freundlich, jede so groß wie ein Fingernagel. Ohrringe. „Für die Fensterbank? Dann die aus dem Imperio, dem großen Laden. Die steht hinten. Die stellt keiner ins Fenster, die ist zu schön. Sag an der Kasse, du kommst wegen der Eidechse.“', hilde: 'Für die Ohren. Ich habe gesagt: für die Fensterbank.' },
  { key: 'g', ort: 'stadt-laden', hoert: 'Die richtige Eidechse steht im Souvenir Imperio, hinten. An der Kasse sagen: wegen der Eidechse.' },
  { key: '', ort: null, hoert: 'Die Eidechse ist gefunden. Sie muss nur noch zu Hildegard.' },
];
export const schritt = k => +k.s.flags['laeden-suche'] || 0;
// Wo eine Figur laut Plan gerade ist (wie markt/stand.js woIst)
const woIst = (k, id) => { const e = (REG.figuren.get(id)?.tag || []).filter(e => minuten(e.von) <= k.l.min && gilt(e.wenn, k)).reduce((a, b) => (a && minuten(a.von) >= minuten(b.von) ? a : b), null); return !e || e.weg ? null : e.ort || null; };
// Die Auswahl am Händler oder Stand, der gerade dran ist
export const frage = L => { const n = SUCHE.findIndex(s => s && s.key === L.key && s.antwort); return n < 1 ? [] : [{ text: FRAGE, wenn: k => schritt(k) === n, dauert: 4,
  sagt: k => `${SUCHE[n].antwort}${mit(k, 'hildegard') ? ` Hildegard: „${SUCHE[n].hilde}“` : ''}`,
  wirkung: { flag: { 'laeden-suche': n + 1, 'ziel-ort': SUCHE[n + 1].ort }, kennt: SUCHE[n + 1].ort, tagebuch: `Eidechse für Hildegard: Bei ${L.name} gab es sie fast.` } }]; };
// Unterwegs losgeschickt: beim ersten Schritt in die Stadt, oder von Hildegard selbst (nutzen.js hängt die Frage an sie)
export const AUFTRAG = 'Eine Eidechse aus Ton für die Fensterbank. Grün, aber nicht zu grün. Mit freundlichem Gesicht.';
export function beginne(k, vonIhr = false) {
  if (schritt(k)) return false;
  wirke({ flag: { 'laeden-suche': 1 }, kennt: SUCHE[1].ort, tagebuch: 'Hildegard will eine Eidechse aus Ton. Grün, freundlich.' }, k);
  if (!vonIhr) { if (mit(k, 'hildegard')) wirke({ sprich: { wer: 'hildegard', sagt: 'Wenn wir schon hier sind: Ich brauche eine Eidechse aus Ton. Grün, aber nicht zu grün.' } }, k); else sag(k, `In der Tasche steckt Hildegards Zettel: „${AUFTRAG}“ Unter „Heute“ steht, wo es so etwas geben soll.`); }
  return true;
}
// Gekauft: Ist Hildegard dabei, nimmt sie sie gleich; sonst trägt man sie ihr hinterher (Verschenken in nutzen.js)
export const ENDE = 'Hildegard dreht sie um. Unten klebt ein Aufkleber: „Handarbeit von der Insel“. Darunter klebt ein zweiter. Den liest sie nicht. „Die ist richtig. So eine hatte ich schon mal, 1987. Die ist mir von der Fensterbank gefallen.“ Sie zählt dir das Doppelte in die Hand. In Münzen.';
export function gefunden(k) {
  if (schritt(k) >= 8 || !nimm(k.s, 'laeden-eidechse-recht', 1)) return false;
  wirke({ flag: { 'laeden-suche': 8 }, flagWeg: 'ziel-ort', sats: 1500, ruf: { familie: 6 }, laune: 8, merkeBei: { 'familie-hildegard': { eidechse: 1 } }, zaehle: 'laeden-suche-fertig', tagebuch: 'Hildegard hat ihre Eidechse. Sie steht jetzt auf der Fensterbank und lächelt.', effekt: { art: 'steigt', was: 'herz', gruppe: true } }, k);
  return true;
}
export function gekauft(k) {
  wirke({ flag: { 'laeden-suche': 7 }, flagWeg: 'ziel-ort' }, k);
  if (dabei(k, 'hildegard') && gefunden(k)) wirke({ tun: { rede: { id: 'laeden-ende', name: 'Hildegard', ohneMerk: true, rede: [{ sagt: ENDE }] } } }, k); // als Blatt: Eine Meldung zeigt nur drei Zeilen, und die Pointe wäre die vierte
}
// „Man hört“: der nächste Schritt, solange die Suche läuft
export function gehoert(k) {
  const n = schritt(k), s = SUCHE[n];
  if (!s || n >= 8) return [];
  const ort = s.ort || woIst(k, 'familie-hildegard') || k.s.flags.zimmer || 'la-sal';
  return [{ id: 'laeden-suche', jetzt: n === 7 || n === 6 || !s.wann || k.l.min >= minuten('19:00'), text: s.hoert, wann: s.wann || '', ort }];
}
