// Park-Welt, Paket „hafenstadt“: die Schatzsuche „Das verlorene Logbuch“. Start an der Information Hafen (Frau Petersen), fünf herausgewehte Seiten an versteckten Orten der Hafenstadt, auf jeder ein
// Buchstabe und das Rätsel zur nächsten, am Ende eine Truhe mit fünf Buchstaben auf dem Steg im Hafenbecken. Merker hafenstadt-logbuch: 1 bis 5 = diese Seite fehlt, 6 = alle da, 7 = Truhe offen;
// hafenstadt-geloest: Nummer der Seite, deren Rätsel schon beantwortet ist (dann führt die goldene Spur bis vor das Blatt). Das Rätsel steht jederzeit im Logbuch in der Tasche.
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { H, w } from './hilfe.js';

export const LOG = H('logbuch'), GELOEST = H('geloest'), SEITEN_ALBUM = H('seiten'), WORT = 'STURM', TRUHE = [182, 212];
export const stufe = k => k.s.flags[LOG] | 0;
const ortName = id => (ORTE[id].name.split(' · ')[0]);
const auf = n => k => stufe(k) === n;
// ort: Name der Gegend · karte, at: Feld, an dem das Blatt klemmt (man sieht es, ../bild/hafenstadt-dinge.js) · vor: Feld davor, dort endet die Spur und bleibt die Gruppe stehen; draußen zwei Felder, denn der Zweite steht hinter dem Ersten und läge sonst auf dem Blatt · hoch: so viele Felder über dem Boden · frage: das Rätsel dahin, antworten[0] stimmt · text: was auf der Seite steht
export const SEITEN = [
  { ort: 'park.weg-netzmachergasse', karte: 'park', at: [230, 170], vor: [230, 172], buchstabe: 'U', name: 'Seite 12', frage: '„Ich bestehe aus Löchern, die jemand mit Schnur zusammengebunden hat. Eine ganze Gasse lebt von mir.“', antworten: ['Ein Netz', 'Ein Käse', 'Ein Sieb'], falsch: ['Käse wird nicht gebunden. Jedenfalls nicht hier.', 'Ein Sieb hat keine Gasse. Nicht mal eine Ecke.'],
    fund: 'Hinter einem Pfosten klemmt Papier, zwischen lauter Schnur.', text: 'Tag 1. Suppe abgestellt. Himmel hat die Farbe der Suppe.' },
  { ort: 'park-hafenkneipe.gastraum', karte: 'park-hafenkneipe', at: [2, 11], vor: [3, 11], hoch: 0.3, buchstabe: 'M', name: 'Seite 31', frage: '„Ich habe einen Bauch und keinen Hunger. In der Kneipe stehe ich voll herum, und keiner schmeißt mich raus.“', antworten: ['Ein Fass', 'Ein Stammgast', 'Das Klavier'], falsch: ['Hinter dem Tresen lacht jemand. Es ist nicht falsch. Es ist nur nicht gemeint.', 'Das Klavier ist verstimmt. Aber leer.'],
    fund: 'Unter dem Fassreifen, dreimal gefaltet und leicht beschwipst.', text: 'Tag 2. Kater hat Ruder übernommen. Er macht das nicht zum ersten Mal.' },
  { ort: 'park.weg-ankergasse', karte: 'park', at: [194, 137], vor: [194, 139], buchstabe: 'S', name: 'Seite 7', frage: '„Man wirft mich weg, wenn man mich braucht, und holt mich zurück, wenn nicht. An Land heiße ich Gasse.“', antworten: ['Ein Anker', 'Ein Ball', 'Eine Angel'], falsch: ['Eine Ballgasse gäbe Ärger mit den Fenstern.', 'Nah dran. Aber viel zu leicht.'],
    fund: 'Zwischen zwei Pflastersteinen, hochkant, wie ein schlechter Zug.', text: 'Tag 3. Licht gesehen. Geblinkt. Es blinkt zurück. Bin nicht sicher, wer von uns der Leuchtturm ist.' },
  { ort: 'park-leuchtturm.wartebereich', karte: 'park-leuchtturm', at: [4, 11], vor: [5, 11], hoch: 0.6, buchstabe: 'R', name: 'Seite 65', frage: '„Ich sage jedem die Wahrheit, sobald er sich an mich lehnt. Einen Meter braucht man, dann geht es hoch hinaus.“', antworten: ['Eine Messlatte', 'Eine Leiter', 'Hildegard'], falsch: ['Eine Leiter sagt nichts. Sie wackelt nur.', 'Stimmt eigentlich. Passt aber nicht hinter ein Brett.'],
    fund: 'Hinter der Messlatte, genau auf Höhe von 100 Zentimetern.', text: 'Tag 4. Windstille. Schiff ist ohne mich weitergefahren. Es hat nicht einmal gewinkt.' },
  { ort: 'park.weg-lotsengang', karte: 'park', at: [215, 128], vor: [215, 130], buchstabe: 'T', name: 'Letzte Seite', frage: '„Ich kenne jede Untiefe und bringe jeden sicher herein. Danach gehe ich zu Fuß nach Hause, durch meinen eigenen Gang.“', antworten: ['Der Lotse', 'Der Taxifahrer', 'Der Kater'], falsch: ['Der kennt auch jede Untiefe. Aber er nimmt die Umgehungsstraße.', 'Der Kater kennt alles. Er bringt aber niemanden irgendwohin.'],
    fund: 'Um einen losen Pflasterstein geknotet. Mit einem sehr guten Knoten.', text: 'Falls einer das findet: Die Truhe steht da, wo abends das Wasser tanzt. Das Schloss will hören, was ich jeden Tag um halb acht rufe.' },
];
const buchstaben = n => SEITEN.slice(0, n).map(S => S.buchstabe).join(' ');
const misch = [[0, 1, 2], [1, 0, 2], [2, 1, 0], [1, 2, 0], [2, 0, 1]];
const raetsel = n => ({ sagt: `Rätsel ${n} von 5, in Tinte: ${SEITEN[n - 1].frage}`, wahl: misch[n - 1].map(i => (i ? { text: SEITEN[n - 1].antworten[i], sagt: SEITEN[n - 1].falsch[i - 1], weiter: `r${n}` }
  : { text: SEITEN[n - 1].antworten[0], sagt: `Das ist es. Also: ${ortName(SEITEN[n - 1].ort)}. Die goldene Spur führt hin. Dort klemmt ein vergilbtes Blatt.`, wirkung: { flag: { [GELOEST]: n, 'ziel-ort': H(`seite-${n}`) }, laune: 3, ton: 'quest' } })) });
const RAETSEL = [1, 2, 3, 4, 5].map(n => ({ id: `r${n}`, nur: true, ...raetsel(n) }));
const TRUHENWEG = { flag: { 'ziel-ort': H('truhe') } };

// Das Logbuch in der Tasche: jederzeit der Stand und das Rätsel
const LESEN = [
  ...[1, 2, 3, 4, 5].flatMap(n => [
    { wenn: k => stufe(k) === n && k.s.flags[GELOEST] === n, sagt: `${n > 1 ? `Bisher: ${buchstaben(n - 1)}. ` : ''}Die nächste Seite: „${SEITEN[n - 1].antworten[0]}“. ${ortName(SEITEN[n - 1].ort)}. Dort klemmt ein vergilbtes Blatt, am Ende der goldenen Spur.`, wahl: [{ text: 'Weg zeigen', wirkung: { flag: { 'ziel-ort': H(`seite-${n}`) } } }, { text: 'Zuklappen' }] },
    { wenn: auf(n), ...raetsel(n) }]),
  { wenn: auf(6), sagt: `Alle Seiten da: ${buchstaben(5)}. Fünf Buchstaben, ein Wort. Die Truhe steht auf dem Steg am Leuchtturm.`, wahl: [{ text: 'Weg zeigen', wirkung: TRUHENWEG }, { text: 'Zuklappen' }] },
  { sagt: 'Das Logbuch ist komplett. Auf der letzten Seite steht jetzt auch euer Name, in sehr eckiger Schrift.' }, ...RAETSEL,
];
export const dinge = {
  [LOG]: { name: 'Logbuch des Kapitäns', stapel: 1, bild: 'park/hafenstadt/logbuch', text: 'Der Einband. Fünf Seiten hat der Sturm geholt. Aufschlagen zeigt das nächste Rätsel.', benutzen: { text: 'Aufschlagen', bleibt: true, wirkung: { tun: { rede: { id: LOG, name: 'Logbuch', bild: 'park/hafenstadt/logbuch', ohneMerk: true, rede: LESEN } } } } },
  [H('suedwester')]: { name: 'Südwester', stapel: 5, bild: 'park/hafenstadt/suedwester', platz: 'kopf', zeichne: { form: 'kappe', farbe: '#F2C94C' }, schutz: { nass: 0.4 }, tags: ['hafen'], text: 'Gelb, geölt, unbesiegbar. Der Kapitän sagt „mein alter“, das ist ein Ritterschlag.' },
};
export const beginn = [ // Gesprächseinträge der Information (leute.js hängt sie vorn an)
  { wenn: k => !stufe(k), sagt: 'Information Hafen, Petersen. Ihr seht aus wie Leute, die etwas finden. Dem Kapitän hat der Sturm sein Logbuch zerlegt. Fünf Seiten. Er sagt nichts. Er sagt es sehr laut.', wahl: [
    { text: 'Wir suchen die Seiten', wirkung: w({ flag: { [LOG]: 1 }, gib: LOG, tagebuch: 'Schatzsuche: Fünf Seiten aus dem Logbuch von Kapitän Sturmwind fehlen.' }), sagt: 'Hier ist der Einband, der ist noch da. Vorn klebt ein Rätsel. Wer es löst, weiß, wo die erste Seite hängt.', weiter: 'r1' },
    { text: 'Was gibt es dafür?', sagt: 'Eine Truhe. Sie steht auf dem Steg am Leuchtturm, und keiner kriegt sie auf. Fünf Buchstaben. Ich hab es mit „PEDRO“ versucht. Fragt nicht.' },
    { text: 'Nur eine Auskunft', weiter: 'auskunft' }] },
  { wenn: k => stufe(k) >= 1 && stufe(k) <= 5, sagt: k => `${stufe(k) - 1} von 5 Seiten. ${stufe(k) > 3 ? 'So weit war im Januar nur eine Schulklasse. Die waren zu dreißigst.' : 'Das Rätsel steht im Logbuch, das Logbuch steckt in eurer Tasche.'}`, wahl: [
    { text: 'Das Rätsel noch mal', wirkung: { tun: { rede: { id: LOG, name: 'Logbuch', bild: 'park/hafenstadt/logbuch', ohneMerk: true, rede: LESEN } } } }, { text: 'Noch eine Auskunft', weiter: 'auskunft' }] },
  { wenn: auf(6), sagt: 'Alle fünf? Dann steht nicht hier herum. Die Truhe! Der Steg! Ich darf hier nicht weg, das ist das Schlimmste an der Stelle.', wahl: [{ text: 'Zur Truhe', wirkung: TRUHENWEG }, { text: 'Noch eine Auskunft', weiter: 'auskunft' }] },
];
export { RAETSEL };

export const punkte = [
  ...SEITEN.map((S, j) => ({ id: H(`seite-${j + 1}`), karte: S.karte, at: S.at, ...(S.vor && { vor: S.vor }), name: 'Vergilbtes Papier', zeichen: 'karte', klein: true, ohneMerk: true, wenn: auf(j + 1), rede: [
    { sagt: `${S.fund} „${S.text}“ Unten, groß und in Rot: ${S.buchstabe}.`, wahl: [{ text: 'Seite ins Logbuch legen', wirkung: w({ flag: { [LOG]: j + 2 }, sammle: { [SEITEN_ALBUM]: H(`s-${j + 1}`) }, laune: 6, ton: 'quest' }, { effekt: { art: 'steigt', gruppe: true, was: 'stern', n: 6 } }, ...(j === 4 ? [TRUHENWEG] : [])), sagt: j < 4 ? 'Auf der Rückseite steht das nächste Rätsel.' : `Das war die letzte. ${buchstaben(5)}. Fünf Buchstaben, ein Wort. Die Truhe wartet auf dem Steg am Leuchtturm.`, ...(j < 4 && { weiter: `r${j + 2}` }) }] }, ...(j < 4 ? [RAETSEL[j + 1]] : [])] })),
  { id: H('truhe'), karte: 'park', at: TRUHE, name: 'Truhe mit fünf Buchstaben', zeichen: 'safe', ohneMerk: true, rede: [
    { wenn: auf(7), sagt: 'Leer, bis auf ein Bonbonpapier. Der Kapitän sagt, das war schon vorher drin.' },
    { wenn: auf(6), sagt: `Fünf Messingräder. Auf euren Seiten steht: ${buchstaben(5)}. Welches Wort ruft einer jeden Abend um halb acht?`, wahl: [
      { text: '„TRUMS“', sagt: 'Klick, klick, nichts. Die Truhe wirkt beleidigt.', wirkung: { laune: -1 } },
      { text: `„${WORT}!“`, wirkung: w({ flag: { [LOG]: 7 }, flagWeg: 'ziel-ort', sats: 1500, gib: H('suedwester'), trage: H('suedwester'), laune: 20, ton: 'win', tagebuch: 'Die Truhe am Leuchtturm geöffnet. Das Wort war STURM. Drin: Gold, Bonbons und ein Südwester.' }, { effekt: [{ art: 'fliegt', gruppe: true, was: 'ring', farbe: '#F2C94C', n: 16, r: 3.4 }, { art: 'jubelt', gruppe: true, r: 14, ms: 3000 }, { art: 'steigt', gruppe: true, was: 'stern', n: 12 }] }), sagt: 'KLACK. Der Deckel springt auf, als hätte er darauf gewartet. Goldtaler, 1.500 Sats und ein gelber Südwester. Vom Turm ruft jemand: „ENDLICH!“ Der Kapitän will euch sprechen.' },
      { text: '„WURST“', wenn: { team: 'viktor' }, sagt: 'Viktor sagt, einen Versuch war es wert. Das W gibt es nicht. Er dreht trotzdem dran.', wirkung: { laune: 3 } },
      { text: 'Dagegentreten', sagt: 'Die Truhe bleibt zu. Der Zeh nicht.', wirkung: { laune: -2, erholung: -2 } }] },
    { wenn: k => stufe(k) > 0, sagt: k => `Fünf Räder, fünf Buchstaben. ${stufe(k) > 1 ? `Ihr habt ${buchstaben(stufe(k) - 1)}.` : 'Ihr habt noch keinen.'}` },
    { sagt: 'Eine Truhe, ein Schloss mit fünf Buchstaben und ein Zettel: „Auskunft gibt die Information im Hafen. Rütteln gibt nichts.“', wahl: [{ text: 'Zur Information', wirkung: { kennt: 'park.info-ha', flag: { 'ziel-ort': 'park-info-ha.schatzsuche' } } }, { text: 'Rütteln', sagt: 'Stimmt. Gibt nichts.' }] }] },
];
export const sammlung = { [SEITEN_ALBUM]: { name: 'Logbuch von Kapitän Sturmwind', text: 'Fünf Seiten, die der Sturm geholt hat. Beginn an der Information Hafen.', eintraege: SEITEN.map((S, j) => ({ id: H(`s-${j + 1}`), name: S.name, text: S.text, hinweis: S.frage })) } };
export const truhe = { id: 'truhe', at: TRUHE, bild: z => { z.mal(z.s.flags[LOG] === 7 ? 'truheauf' : 'truhe', 0, 0); if (z.s.flags[LOG] === 6 && Math.floor(z.t / 700) % 2) { z.g.fillStyle = '#FFE9A8'; z.g.fillRect(z.X - 2, z.Y - 26, 4, 4); } } };
