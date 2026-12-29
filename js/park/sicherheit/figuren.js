// Paket sicherheit: die Besetzung. Auf der Bühne (buehne.js) steht ein Vorrat von Leuten, die ihr Plan nirgends hat (weg: true): Sie kommen, wenn es einen Störfall gibt, und gehen danach.
// In der Zentrale, den Bereitschaftsräumen, den Sanitätsstationen und auf dem Drohnendach stehen dieselben Berufe nach Dienstplan (zentrale.js).
import { redeDienst, redeGast } from './funk.js';
import { GAESTE } from './szene.js';

const WEG = [{ von: '05:30', weg: true }];
export const KLEID = {
  dienst: { hemd: '#24344F', hose: '#28282F', hut: 'kappe', brille: false }, zivil: { hemd: '#6E7F5A', hose: '#5B4A3A', hut: '', brille: false }, bereit: { hemd: '#4A5568', hose: '#2E3440', hut: '', brille: false }, technik: { hemd: '#2F6FB0', hose: '#26435F', hut: 'kappe', brille: false },
  evak: { hemd: '#F2782E', hose: '#28282F', hut: 'kappe', brille: false }, sani: { hemd: '#D83A34', hose: '#F4EFE4', hut: '', brille: false }, notarzt: { hemd: '#F4EFE4', hose: '#D83A34', hut: '', brille: true }, feuer: { hemd: '#CDB98A', hose: '#CDB98A', hut: 'kappe', brille: false },
  polizei: { hemd: '#2B4C9E', hose: '#1E2A44', hut: 'kappe', brille: false }, info: { hemd: '#E3B23C', hose: '#28282F', hut: '', brille: false }, koch: { hemd: '#FFFFFF', hose: '#4A4A52', hut: 'kappe', brille: false }, presse: { hemd: '#8A6D9E', hose: '#3B3340', hut: '', brille: true }, aufsicht: { hemd: '#7C8591', hose: '#3A3F47', hut: '', brille: true },
};
const NAME = { dienst: 'Sicherheitsdienst', zivil: 'Sicherheit in Zivil', bereit: 'Bereitschaft', technik: 'Technik', evak: 'Evakuierungsteam', sani: 'Sanitäter', notarzt: 'Notarzt', feuer: 'Feuerwehr', polizei: 'Polizei', info: 'Parkkraft', koch: 'Küchenkraft', presse: 'Reporterin', aufsicht: 'Aufsichtsbehörde',
  gast: 'Gast', neugier: 'Gast', patient: 'Patient', mutter: 'Mutter', vater: 'Vater', kind: 'Kind', kindbild: 'Kind', kindzwei: 'Kind' };
export const VORRAT = { info: 5, dienst: 5, zivil: 5, bereit: 2, technik: 5, evak: 6, sani: 2, notarzt: 1, feuer: 2, polizei: 1, koch: 1, presse: 1, aufsicht: 1, gast: 26, neugier: 3, patient: 1, mutter: 2, vater: 2, kind: 2, kindbild: 1, kindzwei: 1 };

// Was Gäste sagen, je Störfall. Über Verletzte lacht hier keiner
const GAST = {
  bahn: ['Mein Bügel war so fest, ich spüre ihn noch. Das beruhigt mich.', 'Wir stehen, weil da oben einer steht. So ist das im Leben.', 'Erst wollte ich hinauf, dann hinunter. Jetzt will ich ein Eis.', 'Die Aussicht war gut. Zwanzig Minuten lang.', 'Alle sagen, bleiben Sie ruhig. Ich war ruhig. Bis sie es gesagt haben.'],
  medizin: ['Ich gehe schon. Ich wollte nur sehen, ob jemand hilft. Es hilft jemand.', 'Sie haben recht. Hier stehe ich nur im Weg.', 'So schnell war bei mir noch nie jemand da. Ich hatte allerdings auch nur Husten.'],
  gewitter: ['Unter dem Vordach ist die Stimmung besser als in der Bahn.', 'Dreißig Minuten nach dem letzten Blitz. Der letzte war gerade. Also dreißig.', 'Der Poncho steht mir nicht. Er hängt.', 'Ich zähle zwischen Blitz und Donner. Ich komme nie über drei.'],
  strom: ['Mein Handy hat noch vier Prozent. Ich leuchte sparsam.', 'Es ist nicht dunkel. Es ist romantisch. Sagt mein Mann.', 'Ich wusste nicht, wie laut so ein Park ist, bis er aus war.', 'Ich stand gerade vor dem Föhn.'],
  gasse: ['Ich wollte nur kurz durch. Das war vor zwanzig Minuten.', 'Der Herr hinter mir kennt jetzt meine Jacke. Von innen.', 'Vorn sagen sie, hinten geht es weiter. Hinten sagen sie, vorn.', 'Ich habe keine Platzangst. Ich habe nur keinen Platz.', 'Mein Eis ist oben. Ich bin unten.'],
  raeumung: ['Wir gehen ganz ruhig. Mein Mann ist ruhig vorausgerannt.', 'Ich habe mein Tablett mitgenommen. Aus Versehen. Es sind noch Pommes drauf.', 'Man lernt hier Leute kennen.', 'Alle sagen, es ist nichts. Es sind viele, die das sagen.', 'Ich zähle durch. Wir sind einer mehr als vorhin.'],
  sonst: ['Hier war etwas los. Jetzt nicht mehr.'],
};
const EIGEN = {
  mutter: { kind: ['Rote Jacke, zwei Zöpfe. Eben war es noch da. Eben ist schon so lange her.', 'Sie rufen es nicht aus, haben sie gesagt. Damit kein Falscher kommt. Das ist klug. Es hilft mir nur gerade nicht.'], sonst: ['Es geht wieder. Danke.'] },
  vater: { kind: ['Ich habe nur kurz auf den Plan geschaut. Ganz kurz.', 'Rote Jacke. Habe ich schon gesagt. Rote Jacke.'], medizin: ['Sie reden die ganze Zeit mit ihm. Das ist gut, oder. Das ist gut.', 'Die haben gesagt, ich soll dableiben und seine Hand halten. Das kann ich.'], sonst: ['Es geht wieder. Danke.'] },
  kind: { kind: ['Ich bin nicht verloren. Ich weiß, wo ich bin. Hier.', 'Mama ist weggegangen. Ich bin stehen geblieben, wie man soll.'], medizin: ['Die Frau redet mit mir über Pinguine.', 'Ich weiß viel über Pinguine.'], sonst: ['Hallo.'] },
  kindzwei: { sonst: ['Ist das ein echter Krankenwagen? Darf der über Rot?', 'Ich bin vier. Fast fünf. Vier.'] },
  patient: { sonst: ['Der Sanitäter schüttelt den Kopf. Jetzt nicht, heißt das. Aber freundlich.'] },
};
EIGEN.kindbild = EIGEN.kind;
const BILD = { kind: 'park/sicherheit/kind', kindbild: 'park/sicherheit/kind-bild', kindzwei: 'park/sicherheit/kind-zwei' };
const gastrolle = r => GAESTE.has(r);
export const buehnenleute = Object.entries(VORRAT).flatMap(([r, n]) => Array.from({ length: n }, (_, i) => ({ id: `sicherheit-${r}-${i}`, name: NAME[r], ohneMerk: true, tags: gastrolle(r) ? ['gast'] : ['personal', 'sicherheit', ...(r === 'feuer' ? ['sicherheit-feuer'] : [])], tag: WEG, ...(BILD[r] ? { bild: BILD[r] } : { look: { kurz: false, hut: '', ...(gastrolle(r) && { hut: i % 3 ? '' : 'kappe' }), ...KLEID[r] } }), rede: gastrolle(r) ? redeGast(EIGEN[r] ?? GAST) : redeDienst })));
export const NAMEN = NAME;
