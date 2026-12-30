// Park-Welt, Paket „nacht“: Bahnen im Dunkeln fahren. Jede Bahn wird nachts einmal geprüft; Swantje zieht mit dem Prüfplan von Station zu Station und nimmt mit,
// wer sich traut. Gefahren wird dieselbe Fahrt wie am Tag (Paket „bahnen“: mitfahrt, platzwahl): Reihe wählen, Szenen, Kamera, Onride-Foto, Stillstand. Hier steht nur, was
// nachts anders ist: Wasserkanister auf den freien Plätzen, Swantjes Protokoll am Ende und „Alles aus“, das für die Fahrt die Lampen des ganzen Parks abschaltet.
import { wirke, gilt, minuten } from '../../ibiza/kern.js';
import { park } from '../simwelt.js';
import { BAHNEN as PLAN } from '../bahnen/plan.js';
import { mitfahrt, platzwahl } from '../bahnen/index.js';
import { eigene } from '../bild/bahnen.js';
import { N, FAHRTEN, nur, merk, spur, KEIN_GEWITTER, NOCH_NICHT, SPAET, TSCHUESS, zurueck } from './nacht.js';

const SW = N('swantje');
// b: Bahn im Paket „bahnen“ · um: von bis an der Station · los: dann geht Swantje dorthin los
export const BAHNEN = {
  sturz: { b: PLAN.dive, name: 'Der Sturz der Maschine', ort: 'park.giesshalle', um: ['20:15', '21:20'], text: 'Sechs Sekunden hängt ihr über der Kante. Unten ist nichts zu sehen. Es ist aber da.' },
  volldampf: { b: PLAN.mlc, name: 'Volldampf', ort: 'park.turbinenhalle', los: '21:22', um: ['21:45', '22:35'], text: 'Zwei Starts. Der zweite geht über die Dächer.' },
  inka: { b: PLAN.inka, name: 'Die Rache der Inka', ort: 'park.inka-station', los: '22:37', um: ['23:15', '00:20'], text: 'Die Füße hängen frei. Darunter hängt der Dschungel.' },
  familie: { b: PLAN.familie, name: 'Familienachterbahn', ort: 'park.familien-station', los: '00:22', um: ['00:45', '01:45'], text: 'Klein, sagen alle. Im Dunkeln sagt das keiner.' },
  kanal: { b: PLAN.rundfahrt, name: 'Nachtbarkasse', ort: 'park.kontorhaus', los: '01:47', um: ['02:15', '04:30'], boot: true, text: 'Das Wasser ist so still, dass das Boot zweimal da ist.',
    texte: ['Leinen los am Kontorhaus. Die Wäsche hängt noch. Die Gäste sind weg.', 'Die Werft. Die Figuren klopfen auch ohne Publikum. Genau das wird nachts geprüft.', 'Der Fischmarkt. Der Automat brüllt seine Preise in die Nacht.', 'Am Fenster winkt die Seemannsbraut. Nachts hört man den Motor dahinter.', 'Der Kartograf im Turmzimmer zeichnet weiter. Er hat keinen Schalter.', 'Der Walbeobachter reißt das Fernrohr hoch. Um diese Zeit hört ihn nur der Wal.', 'Heimkehr. Die Kapelle spielt nur für euch.'] }, // die Uferfiguren laufen bei der Prüffahrt mit, Leute sind keine mehr da
};
const SCHREI = {
  hildegard: ['Christian! Wer hat das genehmigt?', 'Ich habe noch die Handtasche auf!'], viktor: ['Schneller!', 'Das merkt mein Rücken morgen.'], ramona: ['Meine Schuhe!', 'Ich filme! Ich filme nicht mehr!'], micha: ['Oh nein. Oh nein. Oh ja.', 'Das ist nur Physik. Das ist nur Physik.'],
  christian: ['MEIN! PARK!', 'Das kostet morgen siebzig Prozent mehr!'],
};
const steht = (k, b) => ['stoerung', 'stillstand', 'evakuierung', 'notstopp'].includes(park(k)?.lies('bahnen')?.fahrgeschaefte?.[BAHNEN[b].b.sim]?.status); // ohne Simulation steht nichts

const zahl = (n, d = 0) => n.toFixed(d).replace('.', ',');
function danach(b, k, F) { // am Ziel: Swantjes Protokoll statt des Textes vom Ausgang
  const B = BAHNEN[b], m = (k.s.merk[SW] ||= {}); m.fahrten = (m.fahrten || 0) + 1; m.zuletzt = b;
  wirke({ laune: B.boot ? 1 : 6, erholung: B.boot ? 12 : -3, sammle: { [FAHRTEN]: N(`f-${b}`) }, zaehle: N('fahrt') }, k); // acht Punkte Laune bringt schon die Fahrt selbst
  if (F.dunkel) wirke(nur('dunkel'), k);
  wirke({ tagebuch: B.boot ? 'Nachts mit der Barkasse gefahren. Oben Sterne, unten auch.' : `${B.name} im Dunkeln gefahren: ${zahl(F.max)} km/h${F.dunkel ? ', ohne eine einzige Lampe im Park' : ''}.`,
    sagt: B.boot ? 'Angelegt. Keiner sagt etwas. Das ist hier ein Kompliment.' : `Geprüft. ${zahl(F.max)} km/h, ${zahl(F.g, 1)} g. Swantje schreibt: „Fährt. Gäste laut.“` }, k);
}
const aktivitaeten = Object.fromEntries(Object.entries(BAHNEN).map(([b, B]) => [N(`fahrt-${b}`), mitfahrt(B.b, {
  name: B.name, text: B.text, wenn: KEIN_GEWITTER, sperre: 'Bei Gewitter fährt nichts. Auch nicht für den Chef.', nachts: k => ({ dunkel: !!k.s.flags[N('alles-aus')], kanister: true, rufe: SCHREI, ...(B.texte && { texte: B.texte }) }), danach: (k, F) => danach(b, k, F),
  heim: { versetze: { ort: B.ort, platz: 'treff' } }, ab: B.boot ? 'Swantje dreht um. Ohne ein Wort.' : 'Swantje drückt den Halt. Ihr geht den Steg hinunter, zu Fuß, im Dunkeln.',
})]));

let dunkel = false; // „Alles aus“, solange die eigene Fahrt läuft
export const schicht = {
  id: 'nacht-fahrten', karten: ['park'],
  geht() { dunkel = false; },
  takt(c) { const F = eigene(c); dunkel = !!F?.dunkel && !F.fertig; },
  hell: l => (dunkel ? { ...l, lampen: 0, fenster: 0, feuer: 0 } : l), // nur noch Sterne
};

// ---------- Swantje, Fahrdienst Nacht ----------
const faehrt = b => k => gilt(KEIN_GEWITTER, k) && !steht(k, b), platz = b => `bahnen-platz-${BAHNEN[b].b.x}`;
const wahl = b => { const geht = faehrt(b), sperre = 'Heute Nacht nicht. Entweder steht sie, oder es blitzt. Beides ist mir zu spannend.', weiter = platz(b);
  return BAHNEN[b].boot
    ? [{ text: 'Einsteigen', wenn: geht, zeige: 'immer', sperre, sagt: 'Hinsetzen, Finger nicht ins Wasser. Es ist Februar.', wirkung: { flagWeg: N('alles-aus') }, weiter }, { text: 'Einsteigen, und alles aus', wenn: geht, sperre, sagt: 'Sie spricht in den Funk. Hinter euch geht gleich der Park aus, Welt für Welt.', wirkung: { flag: N('alles-aus') }, weiter }]
    : [{ text: 'Mitfahren, mit Scheinwerfer', wenn: geht, zeige: 'immer', sperre, sagt: 'Der Kanister neben euch ist Wasser, der war gestern auch schon tapfer.', wirkung: { flagWeg: N('alles-aus') }, weiter },
      { text: 'Mitfahren, und alles aus', wenn: geht, sperre, sagt: 'Sie spricht in den Funk. „Einmal dunkel, bitte.“ Sobald ihr rollt, geht der ganze Park aus.', wirkung: { flag: N('alles-aus') }, weiter }]; };
const swantje = {
  id: SW, name: 'Swantje', zeigName: true, look: { hemd: '#F2994A', hose: '#28282F', haar: '#C9A24A', hut: 'kappe', hand: 'lampe', kurz: false }, tags: ['personal', 'nachtschicht'], nachts: true,
  tag: [{ von: '05:30', weg: true }, ...Object.entries(BAHNEN).flatMap(([b, B]) => [...(B.los ? [{ von: B.los, ort: B.ort, platz: 'treff', tut: 'unterwegs' }] : []), { von: B.um[0], ort: B.ort, platz: 'treff', tut: b }]), { von: '04:30', weg: true }, NOCH_NICHT],
  nah: [{ r: 4, sagt: ['Prüffahrt. Wer mit will, sagt es jetzt.', 'Vorsicht, nachts sind die Schienen kalt. Ich auch.'], einmal: 'tag' }],
  rede: [
    ...Object.entries(BAHNEN).map(([b, B]) => ({ wenn: { tut: b }, sagt: k => { const m = merk(k, 'swantje');
      return steht(k, b) ? `${B.name} steht. Die Technik hat etwas ausgebaut und schaut es an.` : m.zuletzt === b ? 'Noch einmal? Einmal ist Prüfung. Zweimal ist Vergnügen. Steht in keinem Plan, also geht es.' : (m.fahrten || 0) > 3 ? `Meine Freiwilligen. ${B.name} wartet. ${B.boot ? 'Die Kanister lasse ich hier.' : 'Ich habe zwei Kanister ausgeladen.'}`
        : B.boot ? 'Die letzte Runde ist immer der Kanal. Kein Lift, kein Geschrei. Ich brauche das.' : `Jede Bahn fährt nachts einmal leer. ${B.name} ist dran. Leer heißt: mit Wasserkanistern. Oder mit euch.`; },
      wahl: [zurueck('swantje'), ...wahl(b), { text: 'Was kommt danach?', sagt: k => `Halle, Turbine, Inka, Familie, Kanal. In der Reihenfolge, jede Nacht. ${gilt({ ereignis: SPAET }, k) ? 'Heute war lange auf. Was vor dem Schluss dran gewesen wäre, prüft die Frühschicht.' : 'Um halb fünf bin ich weg und die Bahnen sind heil.'}` }, TSCHUESS] })),
    ...Object.entries(BAHNEN).map(([b, B]) => platzwahl(B.b, N(`fahrt-${b}`), faehrt(b))),
    { sagt: k => { const B = Object.values(BAHNEN).find(x => x.ort === k.bei); return B ? `Die eine ist geprüft, die nächste wartet: ${B.name}, ab ${B.um[0]}. Ich gehe zu Fuß. Von oben kenne ich den Park ja.` : 'Sie schreibt etwas auf und sieht dabei nicht auf das Blatt.'; }, wahl: [zurueck('swantje'), { text: 'Wir kommen hin', wenn: k => !!k.bei, wirkung: k => spur(k, k.bei), sagt: 'Dann bis gleich. Zieht euch etwas an die Ohren.' }, TSCHUESS] }],
};
export default {
  figuren: [swantje], aktivitaeten, schichten: [schicht],
  daten: [...Object.keys(BAHNEN).map(b => ({ sammle: { [FAHRTEN]: N(`f-${b}`) } })), nur('dunkel')],
  sammlungen: { [FAHRTEN]: { name: 'Nachts gefahren', text: 'Fünf Bahnen, fünf Prüfstempel. Swantje stempelt sehr gerade.', eintraege: Object.entries(BAHNEN).map(([b, B]) => ({ id: N(`f-${b}`), name: B.name, text: B.text, hinweis: `${B.um[0]} bis ${B.um[1]} an der Station.${minuten(B.um[1]) <= 1380 ? ' Hat der Park dann noch auf, fällt die Prüfung aus.' : ''}` })),
    belohnung: [{ ab: 3, text: 'Prüffahrer', wirkung: { sats: 600, laune: 4 } }, { alle: true, text: 'Prüfplan voll', wirkung: { sats: 2000, gib: { [N('jacke')]: 1 }, tagebuch: 'Alle fünf Bahnen im Dunkeln gefahren. Swantje hat uns eine Jacke gegeben. Sie leuchtet.' } }] } },
};
