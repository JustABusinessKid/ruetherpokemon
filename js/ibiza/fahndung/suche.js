// Ibiza-Welt, Paket „fahndung“, Punkt 1: Die Fahndung gilt im ganzen Resort und je Person. Ab 15 schaut das Personal zweimal hin, bedient langsam und
// feine Häuser winken ab; ab 40 rennt die Security, sobald sie einen sieht, ab 70 zu dritt. Wer nicht zur Security gehört, telefoniert.
// Senken: umziehen, sich entschuldigen, einen anderen verdächtig machen, im Zimmer oder im Versteck abwarten, das Plakat (bild.js), Akte und
// Stempel (chef.js), freiwillige Sozialstunden (verhoer.js). Alle Wege stehen im Kleingedruckten unter dem Phantombild.
import * as K from '../kern.js';
import { F, FALCO, ATEMPAUSE, VERKLEIDET, GEMELDET, SPUR, FEHLALARM, GEWAHRSAM, KAUTION, SOZIAL, HAFT, mein, heiss, wertVon, alleVon, senke, nur, gesehen, tarnung, namen } from './stand.js';

const BLIND = { nicht: { einmal: 'gaeste-security-blind' } }; // bestochen (gaeste/personal.js)
const RUHE = [ATEMPAUSE, 'versteckt', VERKLEIDET, SPUR, FEHLALARM, GEWAHRSAM, SOZIAL]; // solange erkennt einen keiner
const NICHT = { eins: [{ zustand: RUHE }, BLIND, { flag: HAFT, raum: 'personal' }] }; // … und Besuch bei einem Gefassten bleibt unbehelligt
const ab = (a, b) => ({ wert: { fahndung: b ? [a, b - 0.01] : a } }), offen = { ohne: RUHE };
const zuFuss = k => !['wasser', 'luft'].includes(K.REG.fahrzeuge.get(k.s.in)?.auf); // vom Ufer aus jagt es sich schlecht
export const GRUND = 'Fahndung';

const RUF_40 = ['Da! Der von der Wand!', 'Stehen bleiben! Sie hängen bei uns!', 'Halt! Ich habe Ihr Bild auswendig!'];
const jagd = (n, x = {}) => ({ jagd: { von: ['security'], n, sek: 8, grund: GRUND, entkommen: { zustand: { [ATEMPAUSE]: 20 } }, ...x } });
const wachen = [
  { id: F('wache-40'), name: 'Security', tags: ['security'], wenn: [ab(40, 70), zuFuss], ausser: NICHT, r: 7, frist: 1.2, pause: 45, ruft: RUF_40, folge: { wirkung: { zaehle: F('gejagt') }, ...jagd(1) } },
  { id: F('wache-70'), name: 'Security', tags: ['security'], wenn: [ab(70), zuFuss], ausser: NICHT, r: 8, frist: 0.8, pause: 45, ruft: ['Alle zu mir! Das sind sie!', 'Zugriff! … Wie war das Wort? Zugriff!'], folge: { wirkung: { zaehle: F('gejagt') }, ...jagd(3, { sek: 10 }) } },
];

// ---------- was das Personal sagt ----------
const ZWEIMAL = ['Guten … Moment. Guten Tag.', 'Sie waren doch schon mal hier. Auf Papier.', 'Kennen wir uns? Ich kenne Sie. Glaube ich.', 'Bitte sehr. … Bitte lächeln. Nur zum Vergleich.', 'Mein Kollege hat eben so geguckt. Ich gucke jetzt auch.'];
const MELDET = ['Einen Augenblick. Ich muss kurz … telefonieren.', 'Bleiben Sie ruhig stehen. Ich hole nur jemanden.', 'Ach was. Sie! … Hallo, Zentrale?'];
const SUCHT = { bart: 'Haben Sie einen Mann mit Schnurrbart gesehen? Sehr viel Schnurrbart.', brille: 'Wir suchen eine Brille. Mit jemandem dahinter.', haare: 'Gesucht wird jemand mit sehr viel Haar. Sie sind es nicht.', englaender: 'Wir suchen einen Engländer. Es gibt vierhundert.' };
const spurText = k => SUCHT[mein(k).bild?.gemalt?.was] || 'Wir suchen jemand anderen. Weitergehen.';
const keinSec = k => !k.f?.tags?.includes('security');
const nah = [
  { wenn: { zustand: SPUR }, r: 4, sagt: spurText, einmal: 'tag' },
  { wenn: [ab(40), offen, keinSec], r: 3.5, sagt: k => MELDET[K.hashStr(k.f?.id || '') % MELDET.length], einmal: 'tag', wirkung: melden },
  { wenn: [ab(15, 40), { ohne: [VERKLEIDET, SPUR] }], r: 3.5, sagt: k => ZWEIMAL[(K.hashStr(k.f?.id || '') + k.l.tag) % ZWEIMAL.length], einmal: 'tag' },
];
function melden(k) {
  const m = mein(k), ort = [...k.orte].sort((a, b) => b.length - a.length)[0];
  if (m.gemeldet || k.jagd || !ort) return;
  m.gemeldet = { ort, ab: k.l.ms + 4 * K.MIN_MS };
  K.wirke({ sagt: 'Da telefoniert jemand. Und schaut dabei her.' }, k);
}
// Der Anruf wirkt nach vier Urlaubsminuten: Wer dann noch dort steht und noch so aussieht, wird gejagt
export function anrufSchritt(k) {
  const m = mein(k), g = m.gemeldet;
  if (!g || k.l.ms < g.ab) return;
  delete m.gemeldet;
  const T = (k.leute || [{ team: k.team, orte: k.orte }]).find(T => T.orte === (k.hier || k.orte)) || { team: k.team, orte: k.orte };
  const wen = T.team.filter(w => wertVon(k.s, w) >= 40 && !K.aktivVon(k.s, w).some(z => RUHE.includes(z)));
  if (!T.orte.has(g.ort)) return void K.wirke({ sagt: 'Die Security steht jetzt da, wo ihr eben wart.', laune: 3 }, k);
  if (wen.length && zuFuss(k)) K.wirke(jagd(heiss(k, wen) >= 70 ? 3 : 1, { ruft: 'Da drüben! Wie am Telefon!' }), k);
}

// ---------- Senken im Gespräch ----------
const nochNicht = (was, k) => k.s.einmal[`${F(was)}:${k.f?.id}`] !== k.l.tag;
const merken = (was, k) => { k.s.einmal[`${F(was)}:${k.f?.id}`] = k.l.tag; };
const WAREN = ['Der mit dem rosa Hemd da drüben. Der war das.', 'Fragen Sie mal den Mann mit den drei Liegen.', 'Das war mein Doppelgänger. Er wohnt in White Island.'];
export const verdacht = (k, min) => K.wirke({ zustand: { [SPUR]: min }, zaehle: F('spur') }, nur(k, alleVon(k)));
const wahl = [
  { text: 'Sich entschuldigen', wenn: k => heiss(k) >= 15 && k.f?.id !== FALCO && nochNicht('leid', k), chance: { kunst: 'mitleid', basis: 0.55, ruf: { personal: 0.006 }, traegt: { kittel: -0.1 } }, wirkung: k => merken('leid', k),
    gut: { sagt: ['Schon gut. Ich gebe es weiter. Es hat hier noch nie jemand gesagt.', 'Entschuldigung angenommen. Ich streiche Sie von meinem Zettel. Vom großen Zettel nicht.'], wirkung: k => { senke(k, 12); K.wirke({ zaehle: ['nett', F('leid')], merke: { fahndungLeid: '+1' }, tagebuch: 'Beim Personal entschuldigt. Es hat geholfen.' }, k); } },
    schlecht: { sagt: 'Das sagen sie alle. Meistens mit vollem Mund.', wirkung: { laune: -2 } } },
  { text: 'Das war jemand anderes', wenn: k => heiss(k) >= 15 && k.f?.id !== FALCO && k.s.einmal[F('andere')] !== k.l.tag, chance: { kunst: 'bluff', basis: 0.4, ruf: { personal: 0.004 } }, wirkung: { einmal: F('andere') },
    gut: { sagt: k => `„${WAREN[k.l.tag % WAREN.length < 0 ? 0 : k.l.tag % WAREN.length]}“ Ein langer Blick hinüber. Dann ein Funkspruch. Zwei Stunden lang sucht man jetzt den.`, wirkung: [{ wirkung: k => senke(k, 15) }, { wirkung: { zustand: { [SPUR]: 120 }, zaehle: F('spur'), ruf: { englaender: -3 }, tagebuch: 'Den Verdacht auf einen Engländer gelenkt. Er weiß noch nichts davon.' } }] },
    schlecht: { sagt: '„Der? Der ist seit gestern abgereist.“ Es wird etwas aufgeschrieben.', wirkung: { fahndung: 6, ruf: { personal: -2 } } } },
];

// ---------- Türen ----------
const Tuer = (von, sonst) => ({ zugang: [{ wenn: { eins: [{ wert: { fahndung: { bis: von - 0.01 } } }, { zustand: [VERKLEIDET, SPUR, KAUTION] }] }, sonst }] });
const FEIN = 'Der Maître schaut auf Sie, dann unter sein Pult, dann wieder auf Sie. „Leider voll.“ Mit Hut und Sonnenbrille, in anderer Kleidung oder nach einer Entschuldigung wäre etwas frei.';
const orte = {
  'dona-palazzo': Tuer(15, FEIN), 'first-wine': Tuer(15, FEIN),
  'xtra-time': Tuer(40, 'An der Tür hängt dein Bild, daneben eine Dartscheibe. „Heute nicht.“ Verkleidet käme man hinein, oder wenn sich die Fahndung legt.'),
  nassau: Tuer(40, 'Der Türsteher hält ein Blatt neben dein Gesicht. „Erstaunlich.“ So nicht. Verkleidet schon.'),
  'sa-prunera': Tuer(40, 'Der Kellner erkennt dich und deckt den Tisch wieder ab. La Sal nimmt noch jeden. Verkleidet ginge es auch hier.'),
};

export function entkommen(k, { grund }) {
  gesehen(k, K.ziele(k)); // ab jetzt weiß man, was sie anhatten: Umziehen hilft
  if (grund === GRUND) senke(k, 8);
  K.wirke({ zustand: { [ATEMPAUSE]: 20 } }, nur(k, alleVon(k)));
}
export function tat(k, { zeuge, wer }) { if (zeuge) gesehen(k, wer); }
export const gehoert = k => {
  const wer = alleVon(k).filter(w => wertVon(k.s, w) >= 15); if (!wer.length) return [];
  const g = wer.filter(w => wertVon(k.s, w) >= 40), t = wer.filter(w => tarnung(k, w));
  return [{ id: F('gesucht'), jetzt: true, ort: 'lobby-palace.rezeption', wann: '', text: `${namen(g.length ? g : wer)}: ${g.length ? 'Die Security rennt los, sobald sie euch sieht.' : 'Das Personal schaut zweimal hin.'} ${t.length ? `${namen(t)}: gut verkleidet.` : 'Umziehen, entschuldigen, abwarten.'} Mehr steht klein unter dem Aushang an der Rezeption.` }];
};

export default {
  wachen, orte, anhang: [{ tags: ['personal', 'security'], nah, wahl }],
  zustaende: {
    [F('beaeugt')]: { name: 'Unter Beobachtung', art: 'schlecht', wenn: [ab(15), { ohne: [VERKLEIDET, SPUR] }], warte: 1.45, erklaert: 'Wer gesucht wird, wird langsam bedient, und feine Restaurants sind plötzlich voll. Hut mit Sonnenbrille, andere Kleidung oder eine Entschuldigung beim Personal helfen.' },
    [VERKLEIDET]: { name: 'Verkleidet', art: 'gut', wenn: [ab(15), k => !!tarnung(k)], wirkt: { fahndung: -14 }, blick: 0.7, erklaert: 'So sucht dich keiner. Die Fahndung vergeht jetzt schneller, solange du das anbehältst und dich keiner bei etwas Neuem sieht.', sprueche: { hildegard: ['Mit der Brille sehe ich nichts. Aber die mich auch nicht.'], christian: ['Inkognito. Wie früher, zweite Klasse.'], viktor: ['Ich bin zu groß für Verkleidungen. Trotzdem guckt keiner.'], micha: ['Ich habe jetzt andere Kleidung an. Neue Hülle, selbes Gerät.'], ramona: ['Der Hut war im Angebot. Das zählt doppelt.'] } },
    [ATEMPAUSE]: { name: 'Atempause', art: 'gut', gruppe: true, blick: 0.6, erklaert: 'Die Security sucht gerade woanders. Eine gute Gelegenheit, sich umzuziehen.' },
    [GEMELDET]: { name: 'Gemeldet', art: 'schlecht', gruppe: true, wenn: k => !!k.s.pakete.fahndung?.gemeldet, erklaert: 'Jemand vom Personal hat telefoniert. Gleich kommt die Security hierher. Weggehen, umziehen oder verstecken.', vorbei: 'Das Telefonat ist vorbei.' },
    [SPUR]: { name: 'Falsche Spur', art: 'gut', gruppe: true, wirkt: { fahndung: -8 }, erklaert: 'Die Security sucht gerade jemand anderen. Das hält eine Weile, dann schauen sie noch einmal genau hin.' },
    [FEHLALARM]: { name: 'Fehlalarm', art: 'gut', gruppe: true, erklaert: 'Alle Wachen laufen zu den Salinen. Dort ist nichts. Das dauert, bis sie es glauben.' },
  },
  umwelt: [
    { wenn: { zustand: 'versteckt', wert: { fahndung: 1 } }, wirkt: { fahndung: -30 } },
    { wenn: { ort: '@zimmer', wert: { fahndung: 1 } }, wirkt: { fahndung: -15 } }, // im eigenen Zimmer sucht keiner
  ],
  sprueche: [
    { wer: 'viktor', wenn: ab(40), sagt: ['Ich bin jetzt offiziell gesucht. Als Einziger mit Foto von hinten.', 'Die Fahndung ist rechtlich dünn. Ich könnte das ausführen.'] },
    { wer: 'hildegard', wenn: ab(40), sagt: ['Gesucht! In meinem Alter! Hoffentlich nehmen sie ein gutes Bild.'] },
    { wer: 'christian', wenn: ab(40), sagt: ['Mein Marktwert steigt. Gesucht. Plus 70 Prozent.'] },
    { wer: 'micha', wenn: ab(40), sagt: ['Handy aus. Die orten einen. Hier ortet einen zum Glück gar nichts.'] },
    { wer: 'ramona', wenn: ab(40), sagt: ['Gibt es für mich eine Belohnung? Wie hoch? … Interessant.'] },
  ],
};
