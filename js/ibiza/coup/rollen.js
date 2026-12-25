// Ibiza-Welt, Paket „coup“: Wer macht was. Fünf Rollen, sechs Leute, dreißig Besetzungen; jede ist spielbar, nicht jede ist klug. Wer nicht in der eigenen Gruppe
// ist, wird in der Welt gefragt (Anhang an familie-<person>) und steht nachts als Figur auf seinem Posten (coup-f-<person>, über ein selbst ausgelöstes Ereignis).
import { wirke } from '../kern.js';
import { C, zeig, wann, vorher } from './hilfen.js';

export const LEUTE = { hildegard: 'Hildegard', christian: 'Christian', viktor: 'Viktor', micha: 'Micha', ramona: 'Ramona', moshe: 'Moshe' };
// wer: { person: [Güte 0..2, was sie zur Aufgabe sagt, was sie dort tut, was sie nachts auf dem Posten sagt] }. Was die Güte und die Person bewirken: nacht.js
export const ROLLEN = {
  ablenkung: { name: 'Ablenkung', was: 'beschäftigt die Nachtschicht an der Rezeption', ort: 'lobby-palace.rezeption', platz: 'theke', wer: {
    hildegard: [2, 'Ich beschwere mich über das Kissen. Danach über das andere Kissen. Ich habe Zeit.', 'beschwert sich an der Rezeption über ein Kissen', 'Und jetzt zur Matratze, junger Mann. Sie schreiben ja gar nicht mit.'],
    christian: [1, 'Ich erkläre denen Bitcoin. Unter vierzig Minuten geht das nicht.', 'erklärt der Rezeption die Blockchain', 'Und jeder Block kennt den davor. Wie hier auf dem Flur. Nein, nicht auflegen.'],
    viktor: [1, 'Ich verlange ein längeres Bett. Schriftlich. Mit Skizze.', 'verlangt an der Rezeption ein längeres Bett', 'Zwei Meter zehn. Ich diktiere noch einmal ab Absatz drei.'],
    micha: [0, 'Ich blinke draußen mit der Taschenlampe. Das lenkt ab. Bestimmt.', 'blinkt mit drei Taschenlampen vor der Rezeption', 'Kurz, kurz, lang. Das heißt … warte, ich habe das WLAN dafür gebraucht.'],
    ramona: [1, 'Ich hole mir Stadtpläne. Jeden einzeln.', 'nimmt an der Rezeption einen Stadtplan nach dem anderen', 'Und der hier ist auch gratis? Und der? Einzeln einpacken, bitte.'],
    moshe: [1, 'Eine Rezeption um halb eins. Müde Leute, volle Kasse. Gern.', 'verkauft der Nachtschicht eine Armbanduhr', 'Sie geht nach. Dafür haben Sie länger etwas davon.'] } },
  kamera: { name: 'Kamera', was: 'sorgt dafür, dass die Kamera vor der Direktion nichts sieht', ort: 'personal.gang', platz: 'geraet', was2: 'putzwagen', wer: {
    hildegard: [0, 'Eine Kamera? Die ist bestimmt ganz staubig.', 'putzt die Kamera', 'So. Jetzt sieht sie wieder richtig gut.'],
    christian: [1, 'Stecker raus. Das ist wie beim Verkaufen: einfach machen.', 'steht mit zwei Steckern in der Hand da', 'Einer war die Kamera. Der andere war etwas mit Eis.'],
    viktor: [1, 'Ich stelle mich davor. Dann sieht sie eine Wand.', 'steht vor der Kamera und ist eine Wand', 'Ich bewege mich nicht. Ich bin tragend.'],
    micha: [2, 'Ich spiele ihr zehn Minuten leeren Gang vor. In Schleife. Das kann ich ohne Empfang.', 'lässt die Kamera zehn Minuten leeren Gang sehen', 'Läuft in Schleife. Man sieht eine Motte. Alle zehn Minuten dieselbe.'],
    ramona: [1, 'Ich habe einen Stadtplan zu viel. Der kommt davor.', 'hält der Kamera einen Stadtplan hin', 'Sie sieht jetzt Palma. Schönes Wetter dort.'],
    moshe: [0, 'Eine Kamera, sagen Sie? Welche Marke? Ich frage für einen Kunden.', 'verkauft gerade die Kamera', 'Sie ist verkauft. Der Käufer probiert sie nur noch schnell aus.'] } },
  aufzug: { name: 'Speiseaufzug', was: 'fährt aus der Küche hoch und macht die Direktion von innen auf', ort: 'personal.kueche', platz: 'geraet', was2: 'kuehlschrank', wer: {
    hildegard: [1, 'Da passe ich hinein. Ich nehme die Keksdose auf den Schoß.', 'steigt mit der Keksdose in den Speiseaufzug', 'Drinnen war Staub. Jetzt nicht mehr.'],
    christian: [1, 'Endlich geht es mal wieder nach oben. Plus 70 Prozent.', 'steigt in den Speiseaufzug und redet vom Kurs', 'Er steigt! Er steigt! Er steht.'],
    viktor: [0, 'Das ist unter meiner Würde und über meiner Breite. Ich mache es.', 'steckt im Speiseaufzug', 'Sag nichts.'],
    micha: [1, 'Im Schacht habe ich keinen Empfang. Aber gut.', 'sucht im Speiseaufzug nach Empfang', 'Ein Balken. Zwischen dem zweiten Stock und der Suppe.'],
    ramona: [2, 'Ich bin drin, bevor ihr „Gewichtsgrenze“ sagt. Gibt es oben etwas gratis?', 'war schon oben und hat jetzt vierzehn Kugelschreiber', 'Vierzehn Kugelschreiber. Und auf dem Kalender klebte ein Zettel. Den habe ich gelesen, nicht genommen.'],
    moshe: [1, 'Ich bin schon durch engere Verträge gekommen.', 'verhandelt mit dem Speiseaufzug', 'Neunzig Kilo Höchstlast. Verhandlungsbasis.'] } },
  safe: { name: 'Tresor', was: 'weiß, wie man den Tresor aufbekommt', ort: 'personal.direktion', platz: 'sitz', wer: {
    hildegard: [0, 'Man klopft erst einmal an.', 'hat beim Tresor angeklopft', 'Keiner da. Aber sauber ist er jetzt.'],
    christian: [2, 'Drei Ziffern, tausend Möglichkeiten. Die meisten sind falsch. Ich rechne das.', 'rechnet am Tresor', 'Drei Ziffern. Das ist weniger als mein Verlust. Kleiner Spaß. Es sind plus 70 Prozent.'],
    viktor: [1, 'Zuletzt hat bei Kieser eine Maschine nachgegeben. Zeig mir den Griff.', 'dehnt sich vor dem Tresor', 'Langsam und mit Spannung. Vier Sekunden hoch, vier Sekunden runter.'],
    micha: [1, 'Ich leuchte überall hin. Akku: vier Prozent. Das reicht für zwei Ecken.', 'leuchtet die Direktion aus', 'Drei Prozent. Ich habe zwei Zettel gesehen.'],
    ramona: [1, 'Den Kalender vom Direktor habe ich auch. Der lag an der Rezeption aus. Gratis.', 'blättert in einem Gratis-Kalender', 'Derselbe Kalender. Bei mir steht nur nichts drin.'],
    moshe: [1, 'So einen habe ich dem Haus verkauft. Ich weiß, was sich jeder als letzte Ziffer merkt: seinen Ärger.', 'erkennt den Tresor wieder', 'Zwanzig Jahre Garantie. Seit einundzwanzig Jahren.'] } },
  flucht: { name: 'Flucht', was: 'wartet hinten und bringt alle hinaus', ort: 'personal.anlieferung', platz: 'geraet', was2: 'kisten', wer: {
    hildegard: [1, 'Ich warte mit der Keksdose. Nach so etwas hat man Hunger.', 'wartet mit der Keksdose', 'Erst wird gegessen. Dann wird geflohen.'],
    christian: [0, 'Ich bestelle ein Taxi. Auf halb. Welches halb, sehen wir dann.', 'wartet auf ein Taxi, das schon da ist', 'Es hupt nur, wenn man es warten lässt.'],
    viktor: [2, 'Ich halte das Rolltor oben. Zwölf Wiederholungen oder eine lange.', 'hält das Rolltor oben', 'Geht ruhig. Das ist mein zweiter Satz.'],
    micha: [0, 'Ich melde mich, wenn einer kommt. Falls ich Empfang habe.', 'sucht hinter den Kisten nach Empfang', 'Ich habe euch zwölf Nachrichten geschickt. Keine ist angekommen.'],
    ramona: [1, 'Ich habe zwei Stadtpläne. Der mit dem Kaffeefleck ist das Hotel. Der mit dem Fettfleck ist Palma.', 'hat zwei Stadtpläne und sieht auf den falschen', 'Kaffee ist richtig. Fett ist Palma. Merkt euch das, ich merke mir nur die Preise.'],
    moshe: [1, 'Ich stelle einen Wäschewagen bereit. Mietwagen. 200 Sats, der Tank ist voll mit Handtüchern.', 'vermietet einen Wäschewagen', 'Bitte vollgetankt zurückgeben.'] } },
};
export const postenId = (p, r) => C(`${p}-${r}`);
const FLAG = r => C(`rolle-${r}`), DABEI = p => C(`dabei-${p}`);
export const dabei = (k, p) => k.alle.includes(p) || !!k.s.flags[DABEI(p)];
export const besetzt = (k, r) => { const p = k.s.flags[FLAG(r)]; return LEUTE[p] && dabei(k, p) ? p : null; };
export const guete = (k, r) => { const p = besetzt(k, r); return p ? ROLLEN[r].wer[p][0] : 0; };
export const verteilt = k => Object.keys(ROLLEN).filter(r => besetzt(k, r)).length;
export const vergib = (k, r, p) => { for (const q of Object.keys(ROLLEN)) if (k.s.flags[FLAG(q)] === p) delete k.s.flags[FLAG(q)]; if (p) k.s.flags[FLAG(r)] = p; else delete k.s.flags[FLAG(r)]; };
// Wer nicht zur eigenen Gruppe gehört, geht nachts auf seinen Posten und danach wieder schlafen
const aussen = k => Object.keys(ROLLEN).map(r => [besetzt(k, r), r]).filter(([p]) => p && !k.alle.includes(p)).map(([p, r]) => postenId(p, r));
export const aufPosten = (k, min) => wirke({ loese: Object.fromEntries(aussen(k).map(id => [id, min])) }, k);
export const abPosten = k => wirke({ loeseAus: aussen(k) }, k);

// ---------- Im Plan: Rollen verteilen ----------
export const ROLLENREDE = [
  { id: 'rollen', nur: true, sagt: k => `${Object.entries(ROLLEN).map(([r, R]) => `${R.name}: ${LEUTE[besetzt(k, r)] || 'macht ihr selbst'}`).join(' · ')}. Jeder kann nur eins. Wer fehlt, muss erst gefragt werden.`,
    wahl: [...Object.entries(ROLLEN).map(([r, R]) => ({ text: k => `${R.name}: ${LEUTE[besetzt(k, r)] || 'noch keiner'}`, weiter: `rolle-${r}` })), { text: 'Wen könnten wir noch fragen?', wenn: k => Object.keys(LEUTE).some(p => !dabei(k, p)), weiter: 'fragen' }, { text: 'Zurück zum Plan', weiter: 'plan' }, { text: 'Zumachen' }] },
  { id: 'fragen', nur: true, sagt: k => `Noch nicht dabei: ${Object.keys(LEUTE).filter(p => !dabei(k, p)).map(p => `${LEUTE[p]} (${wann(`familie-${p}`, k).text})`).join(' · ')}. Hingehen und fragen, ob nachts Zeit ist.`,
    wahl: [...Object.keys(LEUTE).map(p => ({ text: `Weg zu ${LEUTE[p]} zeigen`, wenn: k => !dabei(k, p) && !!wann(`familie-${p}`, k).ort, wirkung: k => zeig(k, wann(`familie-${p}`, k).ort), sagt: 'Der Pfeil zeigt hin.', weiter: 'fragen' })), { text: 'Zurück', weiter: 'rollen' }, { text: 'Zumachen' }] },
  ...Object.entries(ROLLEN).map(([r, R]) => ({ id: `rolle-${r}`, nur: true, sagt: k => `${R.name}. Wer das macht, ${R.was}. ${besetzt(k, r) ? `Zurzeit ${LEUTE[besetzt(k, r)]}: „${R.wer[besetzt(k, r)][1]}“` : 'Unbesetzt macht ihr es selbst.'}`,
    wahl: [...Object.keys(LEUTE).map(p => ({ text: LEUTE[p], wenn: k => dabei(k, p) && besetzt(k, r) !== p, wirkung: k => vergib(k, r, p), sagt: `${LEUTE[p]}: „${R.wer[p][1]}“`, weiter: 'rollen' })), { text: 'Das machen wir selbst', wenn: k => !!besetzt(k, r), wirkung: k => vergib(k, r, null), weiter: 'rollen' }, { text: 'Zurück', weiter: 'rollen' }] })),
];

// ---------- Anwerben ----------
const FRAGE = 'Hättest du nachts Zeit? Es geht um Gold.';
const DEAL = { // je Person: [Optionen]; jede nimmt sie mit auf den Plan
  hildegard: [{ text: FRAGE, sagt: 'Nachts? Dann backe ich vorher. Ist da geheizt, wo wir hingehen?', w: { satt: 8 } }],
  christian: [{ text: `${FRAGE} (300 Sats Einlage)`, kostet: { sats: 300 }, pleite: 'Ohne Einlage kein Ertrag, sagt er.', sagt: 'Dreihundert rein, neuntausend raus. Das ist … Moment … plus 70 Prozent. Mindestens.' }, { text: 'Es ist all inclusive.', wenn: { einmal: C('frage-christian') }, chance: { kunst: 'bluff', basis: 0.45 }, w: { einmal: C('frage-christian') }, sagt: 'All-inclusive-Einbruch. Dass da keiner früher drauf gekommen ist.', nein: 'Und die Getränke? Siehst du. Kommt mit Zahlen wieder.' }],
  viktor: [{ text: FRAGE, wenn: { einmal: C('frage-viktor') }, chance: { kunst: 'ausdauer', basis: 0.45 }, w: { einmal: C('frage-viktor') }, sagt: 'Ich bin dagegen. Aus Prinzip. Wann treffen wir uns?', nein: 'Ich bin dagegen. Aus Prinzip. Morgen auch, aber dann leiser.' }, { text: 'Es ist ein schwerer Griff. Und es ist trocken dort.', sagt: 'Trocken. Und schwer. Warum sagt das keiner gleich?' }],
  micha: [{ text: `${FRAGE} (ein Dosenbier)`, kostet: { dosenbier: 1 }, pleite: 'Ohne Bier hört er dir nicht zu Ende zu.', sagt: 'Gibt es da Technik? … Eine Kamera? Ich hole mein Ladekabel.' }, { text: 'Im Personalgang ist das WLAN offen.', wenn: { einmal: C('frage-micha') }, chance: { kunst: 'bluff', basis: 0.5 }, w: { einmal: C('frage-micha') }, sagt: 'Offen? Ohne Zimmernummer? Ich bin dabei.', nein: 'Das habe ich geprüft. Zwei Balken, dann Suppe.' }],
  ramona: [{ text: FRAGE, sagt: 'Goldene Bändchen. Vierzig Stück. Und die sind dann gratis? Warum stehen wir hier noch?', w: { laune: 3 } }],
  moshe: [{ text: `${FRAGE} (500 Sats)`, kostet: { sats: 500 }, pleite: 'Moshe schüttelt den Kopf. „Diskretion ist im Preis enthalten. Der Preis nicht.“', sagt: 'Ich habe nichts gehört, nichts gesehen und bin um halb eins da.' }],
};
export const rollenAnhang = Object.entries(DEAL).map(([p, l]) => ({ figur: `familie-${p}`, wahl: l.map(({ w = {}, wenn, nein, chance, sagt, ...o }) => {
  const ja = { flag: { [DABEI(p)]: true }, tagebuch: `${LEUTE[p]} macht beim Coup mit.` }, gut = `${sagt} (Dabei. Im Plan eine Rolle geben.)`;
  return { ...o, wenn: [vorher, { nicht: { flag: DABEI(p) } }, k => !k.alle.includes(p), ...(wenn ? [wenn] : [])], ...(chance ? { chance, wirkung: w, gut: { sagt: gut, wirkung: ja }, schlecht: { sagt: nein } } : { sagt: gut, wirkung: { ...w, ...ja } }) };
}) }));

// ---------- Auf Posten ----------
export const posten = {
  ereignisse: Object.entries(LEUTE).flatMap(([p, n]) => Object.entries(ROLLEN).map(([r, R]) => ({ id: postenId(p, r), name: `${n} auf Posten: ${R.name}.`, dauer: 90, tage: [], ort: R.ort }))),
  figuren: Object.entries(LEUTE).map(([p, n]) => ({ id: C(`f-${p}`), name: n, gesicht: p, tags: ['coup-bande'], nachts: true,
    tag: [{ von: '05:30', weg: true }, ...Object.entries(ROLLEN).map(([r, R]) => ({ von: '22:00', ort: R.ort, platz: R.platz, ...(R.was2 && { was: R.was2 }), wenn: { ereignis: postenId(p, r) }, tut: R.wer[p][2] }))],
    rede: [...Object.values(ROLLEN).map(R => ({ wenn: { tut: R.wer[p][2] }, sagt: R.wer[p][3], wahl: [{ text: 'Weitermachen.' }] })), { sagt: 'Pst.', wahl: [{ text: 'Pst.' }] }] })),
};
