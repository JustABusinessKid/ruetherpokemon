// Ibiza-Welt, Paket „fahrt“, Punkt 5: der Roller (leihen oder nehmen, Stürze in beiseite.js) und der Wäschewagen, in dem man rollt, geschoben wird und als
// Bettwäsche gilt, bis einer den Deckel hebt. Das Paket „fahndung“ fährt darin aus dem Verhör (steig: 'fahrt-waeschewagen').
import { wirke, minuten } from '../kern.js';
import { BILD, auftritt, stelle, nahBei, erwischt, weg, loswerden, aufmachen, raus } from './hilfe.js';
import { sturz } from './beiseite.js';

export const ROLLER = 'fahrt-roller', KORB = 'fahrt-waeschewagen', FINA = 'fahrt-fina', MONTSE = 'entdecken-montse';
const STAND = [95, 62], IM_KORB = { fahrzeug: KORB };
// ---------- Roller ----------
const fina = k => k.s.merk[FINA] || {}, merke = (k, m) => Object.assign((k.s.merk[FINA] ||= {}), m), heute = (k, z) => fina(k)[z] === k.l.tag;
const nehmen = k => { merke(k, { genommen: k.l.tag, offen: 1 }); wirke({ steig: ROLLER, laune: 5, ton: 'click', zaehle: 'fahrt-roller', tagebuch: 'Einen Roller genommen. Der Zettel „Bitte fragen“ klebt noch dran.' }, k); erwischt(k, 'Roller genommen', 8, { n: 1, ruft: 'Der ist nicht umsonst!' }); };
const abgeben = k => { const geklaut = !!fina(k).offen; delete k.s.fzg[ROLLER]; merke(k, { offen: 0, miete: 0, genommen: 0 }); wirke(geklaut ? { fahndung: -5, sagt: 'Der Roller steht wieder am Ständer. Der Ständer hat nichts gesehen.' } : { sats: 20, ruf: { personal: 1 }, sagt: 'Zwanzig Sats Pfand zurück. Fina zählt die Schrammen. Laut.' }, k); };
const MIETE = [{ wirkung: k => { merke(k, { miete: k.l.tag }); } }, { wirkung: { gib: 'fahrt-helm', trage: 'fahrt-helm', steig: ROLLER, laune: 4, zaehle: 'fahrt-roller', tagebuch: 'Roller geliehen. Mit Helm.' } }];
const faehrt = k => heute(k, 'miete') || heute(k, 'genommen'), offen = { zeit: ['09:00', '19:00'], nicht: { wetter: 'flut' } };
const rollerFz = { name: 'Roller', karte: 'out', at: [96, 63], auf: 'land', tempo: 1.6, jagd: true, bild: BILD('roller'), zeichne: { bild: BILD('roller') }, wenn: { nicht: { wetter: 'flut' } }, zurueck: abgeben,
  tun: { rede: { id: ROLLER, name: 'Roller', bild: BILD('roller'), ohneMerk: true, rede: [
    { wenn: { fahrzeug: ROLLER }, sagt: 'Er klappert auf jeder Fuge. Stufen, nasse Fliesen und Sand mag er nicht.', wahl: [
      { text: 'Klingeln', sagt: 'Pling. Niemand springt. Alle schauen.', wirkung: { ton: 'bells', effekt: { art: 'ruft', gruppe: true, text: 'Pling!' }, laune: 1 } },
      { text: 'Freihändig', chance: { basis: 0.45, zustand: { angeheitert: -0.1, betrunken: -0.3 }, traegt: { 'fahrt-helm': 0.1 } }, gut: { sagt: 'Vier Sekunden. Ein Kind klatscht. Ein Vater nicht.', wirkung: { laune: 5, zaehle: 'fahrt-freihaendig', effekt: { art: 'jubelt', gruppe: true } } }, schlecht: { wirkung: k => sturz(k, 'Übermut') } },
      { text: 'Zurückgeben', wenn: k => nahBei(k, STAND, 6), wirkung: { steig: false, tun: { wirkung: abgeben } } }, { text: 'Abstellen', wirkung: { steig: false, sagt: 'Er steht. Er kippt um. Er liegt gern.' } }, { text: 'Weiterfahren' }] },
    { wenn: faehrt, sagt: k => (heute(k, 'miete') ? 'Euer Roller. Bezahlt bis heute Abend.' : 'Euer Roller. Sozusagen.'), wahl: [{ text: 'Aufsteigen', wirkung: { steig: ROLLER, ton: 'click' } }, { text: 'Zurückgeben', wenn: k => nahBei(k, STAND, 6), wirkung: abgeben }, { text: 'Zu Fuß weiter' }] },
    { sagt: 'Ein Roller am Ständer. Zettel: „Bitte fragen. Fina.“ Das Schloss ist ein Haargummi.', wahl: [
      { text: 'Bei Fina leihen (60 Sats, Helm inklusive)', wenn: offen, zeige: 'immer', sperre: 'Fina ist von 9 bis 19 Uhr da.', kostet: { sats: 60 }, pleite: 'Fina nimmt 60 Sats. Zwanzig gibt es zurück.', sagt: '„Bis heute Abend. Keine Treppen, keine Becken, kein Strand.“ Sie setzt dir den Helm auf.', wirkung: MIETE },
      { text: 'Haargummi abstreifen und los', wirkung: nehmen }, { text: 'Weitergehen' }] }] } } };

// ---------- Wäschewagen ----------
// Wohin Montse schiebt: jeden Tag eine andere Reihenfolge, wenn man sie nicht bittet
const Z = (id, ort, name, sagt, platz = null, i = 0) => ({ id, name, sagt, ...stelle(ort, platz, i) });
export const ZIELE = [
  Z('kueche', 'personal.kueche', 'in die Küche', 'Es wird warm. Es riecht nach Knoblauch. Jemand legt Schürzen auf euch.'), Z('lieferhof', 'lieferhof', 'auf den Lieferhof', 'Es holpert. Eine Katze steigt ein und wieder aus.'),
  Z('spa', 'spa.ostflur', 'ins Spa', 'Eukalyptus, leise Musik. Jemand nimmt oben ein Handtuch weg. Und noch eins.'), Z('flur', 'wing-2000.flur', 'in den Flügel 2000', 'Der Aufzug pingt. Der Teppich beginnt. Hier wohnen Leute.'),
  Z('kids', 'kids.mini-club', 'in den Kinderclub', 'Ein Kind schaut in den Wagen. Ihr schaut heraus. Es behält das für sich.'), Z('waescherei', 'personal.waescherei', 'zurück in die Wäscherei', 'Der Geruch von Stärke. Zu Hause.'),
];
const verstecke = k => wirke({ zustand: { versteckt: 30 } }, k);
export function schiebe(k, z) { // Montse fährt los; man bleibt drin, auch durch Türen
  wirke({ steig: false, versetze: { karte: z.karte, at: z.at }, dauert: 6, zaehle: 'fahrt-geschoben', sagt: `Montse schiebt euch ${z.name}. ${z.sagt}`, tagebuch: `Im Wäschewagen ${z.name} gerollt worden.`, tun: { wirkung: q => { q.s.in = KORB; q.s.fzg[KORB] = { tag: q.l.tag, karte: z.karte, x: z.at[0] + 0.5, y: z.at[1] + 0.5 }; verstecke(q); } } }, k);
  weg(k, 'waesche'); if (z.id === 'kids') weg(k, 'kids');
}
const naechstes = k => { const l = ZIELE.filter(z => z.karte !== k.karte || !nahBei(k, z.at, 8, z.karte)); return l[(k.l.tag + (k.s.zaehler['fahrt-geschoben'] | 0)) % l.length]; };
const heraus = (k, was) => { loswerden(k, 'versteckt'); wirke({ steig: false }, k); erwischt(k, was, 10, { zeuge: true, n: 1, ruft: 'Die Wäsche läuft weg!' }); };
// Jemand hebt den Deckel: Stillhalten, reden oder rennen
const deckel = (k, wer) => aufmachen(k, { id: 'fahrt-deckel', name: `${wer} hebt ein Laken an`, bild: BILD('waeschewagen'), rede: [{ sagt: 'Licht. Eine Hand. Dann ein Gesicht. Es sieht erst dich, dann seine Berufswahl.', wahl: [
  { text: 'Stillhalten. Ganz flach.', chance: { kunst: 'ausdauer', basis: 0.5 }, gut: { sagt: '„Schwere Bezüge“, murmelt es. Das Laken fällt zurück.', wirkung: { zaehle: 'fahrt-stillgehalten', laune: 3 } }, schlecht: { sagt: 'Dir läuft ein Fussel in die Nase. Hatschi.', wirkung: q => heraus(q, 'Im Wäschewagen erwischt') } },
  { text: '„Ich bin ein Bettbezug.“', chance: { kunst: 'bluff', basis: 0.4, ruf: { personal: 0.005 } }, gut: { sagt: '„Größe?“ – „Übergröße.“ – „Gut.“ Der Deckel geht zu. Das Wort des Tages steht fest.', wirkung: { laune: 6, zaehle: 'fahrt-bettbezug', ruf: { personal: 1 }, tagebuch: 'Als Bettbezug durchgegangen. Übergröße.' } }, schlecht: { sagt: '„Bezüge reden nicht.“ Da hat es recht.', wirkung: q => heraus(q, 'Im Wäschewagen erwischt') } },
  { text: 'Herausspringen und rennen', wirkung: q => heraus(q, 'Aus dem Wäschewagen gesprungen') }] }] });
const bitten = { text: 'Schieben Sie uns ein Stück?', chance: { kunst: 'mitleid', basis: 0.55, ruf: { personal: 0.006 } }, wirkung: { einmal: 'fahrt-bitten' }, gut: { sagt: '„Wenn einer fragt: Ich habe nichts gewusst.“', wirkung: k => aufmachen(k, { id: 'fahrt-wohin', name: 'Montse', bild: 'ibiza-welt/entdecken/g-montse', rede: [{ sagt: 'Montse krempelt die Ärmel hoch. „Rein. Knie einziehen. Wohin?“', wahl: [...ZIELE.filter(z => z.id !== 'waescherei').map(z => ({ text: `Bitte ${z.name}`, wirkung: q => schiebe(q, z) })), { text: 'Doch nicht' }] }] }) }, schlecht: { sagt: '„Ich schiebe vierzig Kilo Laken. Nicht vierzig Kilo Laken und einen Viktor.“' } };
export const anhang = [{ figur: MONTSE, wahl: [{ ...bitten, wenn: { einmal: 'fahrt-bitten' }, zeige: 'immer', sperre: 'Heute hat Montse schon geschoben. Ihr Rücken führt Buch.' }] }];
const korbFz = { name: 'Wäschewagen', ...stelle('personal.waescherei', 'geraet', 1), auf: 'land', tempo: 0.55, verdeckt: true, jagd: true, bild: BILD('waeschewagen'), zeichne: { bild: BILD('waeschewagen') },
  ein: k => { verstecke(k); wirke({ zaehle: 'fahrt-im-korb', sagt: 'Laken drüber. Von außen: Wäsche. Von innen: auch.' }, k); weg(k, 'waesche'); }, aus: k => { loswerden(k, 'versteckt'); wirke({ sagt: 'Ihr steigt aus. Ein Kissenbezug kommt mit.', laune: 1 }, k); },
  tun: { rede: { id: KORB, name: 'Wäschewagen', bild: BILD('waeschewagen'), ohneMerk: true, rede: [
    { wenn: IM_KORB, sagt: 'Dunkel, weich, warm. Man rollt mit den Füßen. Langsam, dann fällt es keinem auf.', wahl: [
      { text: 'Ein Handtuch behalten', wenn: { einmal: 'fahrt-tuch' }, sagt: 'Noch warm.', wirkung: { einmal: 'fahrt-tuch', gib: 'handtuch' } }, { text: 'Kurz die Augen zumachen', wenn: { einmal: 'fahrt-nickerchen', jagd: false }, sagt: 'Zwanzig Minuten. Das beste Bett des Hauses.', dauert: 20, wirkung: { einmal: 'fahrt-nickerchen', erholung: 12 } },
      { text: 'Aussteigen', wirkung: k => raus(k) }, { text: 'Weiterrollen' }] },
    { sagt: 'Ein Wagen voller Laken. Groß genug für eine Familie, wenn sie sich mag.', wahl: [{ text: 'Hineinsetzen und zudecken', wirkung: { steig: KORB } }, { text: 'Weitergehen' }] }] } } };
export const fahrzeuge = { [ROLLER]: rollerFz, [KORB]: korbFz };

export const figuren = [{ id: FINA, name: 'Fina', zeigName: true, bild: BILD('fina'), tags: ['personal', 'verleih'], tag: auftritt({ von: '09:00', ort: 'vorfahrt-palace', wenn: { nicht: { wetter: 'flut' } }, tut: 'verleiht Roller' }, { von: '19:00', weg: true }),
  nah: [{ wenn: k => fina(k).offen && fina(k).genommen < k.l.tag, r: 6, kommt: true, sagt: 'Mein Roller hat angerufen. Er vermisst mich.', einmal: 'tag' }],
  rede: [
    { wenn: k => fina(k).offen && fina(k).genommen < k.l.tag, sagt: 'Der Roller stand heute früh am falschen Ende vom Hotel. Er hat das Haargummi noch. Von mir ist es. Von Ihnen will ich 80.', wahl: [
      { text: 'Die Leihgebühr nachzahlen (80 Sats)', kostet: { sats: 80 }, pleite: '80 Sats sind gerade nicht drin.', sagt: '„Und das Haargummi.“ Du gibst ihr das Haargummi.', wirkung: { merke: { offen: 0, ehrlich: '+1' }, fahndung: -8, ruf: { personal: 3 } } },
      { text: 'Rollerständer putzen', dauert: 15, sagt: 'Fünfzehn Minuten. Der Ständer glänzt. Fina nickt dem Ständer zu.', wirkung: { merke: { offen: 0 }, erholung: -4, ruf: { personal: 2 } } }, { text: 'Welcher Roller?', sagt: 'Sie zeigt auf dein Knie. Dann auf den Roller. Das Muster passt.', wirkung: { fahndung: 5, merke: { misstrauen: '+1' } } }] },
    { wenn: { zustand: 'fahrt-pflaster' }, einmal: 'tag', sagt: 'Lassen Sie mich raten. Stufen. Es sind immer die Stufen. Der Helm liegt hier, der war dabei.', wirkung: { gib: 'fahrt-helm' } },
    { sagt: ['Sechzig der Tag, zwanzig Pfand zurück. Der Helm ist inklusive und Pflicht. In der Reihenfolge.', 'Keine Treppen, keine nassen Fliesen, kein Sand. Es bleibt: hier vorn.'], wahl: [
      { text: 'Einen Roller leihen (60 Sats)', wenn: k => !faehrt(k), kostet: { sats: 60 }, pleite: 'Fina nimmt 60 Sats.', sagt: 'Sie schließt das Haargummi auf.', wirkung: MIETE }, { text: 'Danke.' }] }] }];
export const dinge = { 'fahrt-helm': { name: 'Rollerhelm', text: 'Gelb. Halbiert die Stürze und die Würde.', platz: 'kopf', stapel: 4, zeichne: { form: 'kappe', farbe: '#F2C94C' } } };
export const zustaende = {
  'fahrt-pflaster': { name: 'Pflaster am Knie', art: 'schlecht', tempo: 0.92, erklaert: 'Vom Roller gefallen. Das Knie zieht beim Laufen, das Pflaster hat Dinosaurier.', tipp: 'Morgen ist es weg. Mit Helm fällt man halb so oft.', sprueche: ['Mein Knie sagt das Wetter voraus. Es sagt: Stufen.', 'Das Pflaster hat Dinosaurier. Ich habe nicht gefragt.'] },
};
export const punkte = [], sprueche = [
  { wenn: { fahrzeug: ROLLER }, wer: 'viktor', sagt: 'Es hat zwei Räder. Ich habe zwei Beine. Wozu?' }, { wenn: { fahrzeug: ROLLER }, wer: 'christian', sagt: 'Der Kurs geht bergab. Endlich mal gut.' }, { wenn: { fahrzeug: ROLLER }, wer: 'hildegard', sagt: 'Früher hieß das Kinderspielzeug.' },
  { wenn: IM_KORB, wer: 'hildegard', sagt: 'Wer hat denn die hier gebügelt?' }, { wenn: IM_KORB, wer: 'viktor', sagt: 'Jemand liegt auf mir. Ich glaube, es ist ein Kissen.' }, { wenn: IM_KORB, wer: 'christian', sagt: 'Übernachtung ohne Zimmer. Das ist die Zukunft.' }, { wenn: IM_KORB, wer: 'ramona', sagt: 'Und die Handtücher sind gratis.' },
];
export const on = {
  // Der Wäschewagen rollt mit durch Türen, und wer drinsitzt, bleibt versteckt
  ort(k) { const s = k.s, f = s.fzg[KORB], p = k.stehen?.()[0]; if (s.in === KORB && f && p && f.karte !== k.karte) s.fzg[KORB] = { tag: k.l.tag, karte: k.karte, x: p[0], y: p[1] }; },
  minute(k) {
    if (k.s.in !== KORB) return;
    if (k.jagd) return; // wer in der Jagd entdeckt wurde, ist es auch
    verstecke(k);
    const wer = k.nahe?.(['personal'], 3), arbeitet = k.l.min >= minuten('06:00') && k.l.min < minuten('19:00');
    if (wer?.id === MONTSE && arbeitet) { if (k.rng() < 0.25) schiebe(k, naechstes(k)); return; }
    if (wer && k.rng() < 0.12) return deckel(k, wer.name);
    if (k.karte === 'out' && k.rng() < 0.08) wirke({ gib: 'handtuch', sagt: 'Ein Gast wirft ein nasses Handtuch herein. „Danke!“, sagt er zum Wagen.', nass: 5 }, k);
  },
};
