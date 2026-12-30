// Toiletten: ein Raum für 18 Anlagen. Welche es ist, sagt die Tür, durch die man kam (Spielstand her). Reinigungsplan mit den Zahlen der Simulation, Kabinen mit Türsprüchen, Wischmopp für den Chef.
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { oeffnet, schluss } from '../simwelt.js';
import { lies, tafel, schalter, zahlText as z } from '../gaenge/stand.js';

const WC = 'park-wc', WISCHEN = 'betriebshof-wischen', ALBUM = 'betriebshof-tuersprueche', B = k => lies(k, 'betrieb'), heute = (k, was) => k.s.einmal[was] === k.l.tag, weiter = { text: 'Weitergehen.' };
const TUER = {
  'wc-ma': 'Dampf ablassen erlaubt.', 'wc-ma2': 'Wer das liest, verpasst gerade sein Zeitfenster.', 'wc-ma3': 'Uwe war hier. Darunter, andere Schrift: Uwe ist immer noch hier.', 'wc-ma4': 'Nicht an die Rohre klopfen. Es klopft zurück.',
  'wc-ma5': 'Das Ventil links ist Deko. Das Ventil rechts war auch mal Deko.', 'wc-ma6': 'Der ruhigste Ort im ganzen Park. Nicht weitersagen.', 'wc-ha': 'Backbord drehen, Steuerbord ziehen.', 'wc-ha2': 'Suche Anker. Biete Geduld.',
  'wc-ha3': 'Vier Fischbrötchen waren eins zu viel.', 'wc-ha4': 'Netze flicken lernt man hier nicht. Ich habe es versucht.', 'wc-ha5': 'Oben steht: Ebbe. Unten steht: Flut.', 'wc-ds': 'Hinter dieser Tür liegt kein Schatz.',
  'wc-ds2': 'Das Rauschen ist der Wasserfall. Meistens.', 'wc-ds3': 'Die Ahnen sehen alles. Außer hier.', 'wc-ds4': 'Pfad der Ahnen, 400 Meter. Pfad zum Papier, 2 Meter.', 'wc-ds5': 'Pyramide: vier Seiten. Kabinen: fünf. Papier: gestern.',
  'wc-po': 'Der Sitz ist beheizt. Das ist kein Zufall, das ist Liebe.', 'wc-po2': 'Eisbär, wenn du das liest: falscher Raum.',
};
/** Die Anlage, deren Tür man genommen hat → { id, name, welt } */
export function anlage(k) {
  const h = k.s.her, t = h?.karte === 'park' && Object.entries(ORTE).find(([id, { rect: r }]) => id.startsWith('park.wc-') && h.x >= r[0] && h.x < r[2] + 1 && h.y >= r[1] && h.y < r[3] + 1), id = t ? t[0].slice(5) : 'wc-ma', o = ORTE[`park.${id}`];
  return { id, name: o.name, welt: ['hafen', 'dschungel', 'polar'].find(w => o.tags.includes(w)) || 'maschinen' };
}
const plan = k => {
  const b = B(k), A = anlage(k); if (!b) return 'Ein Klemmbrett ohne Zettel. Keine Verbindung zur Zentrale.';
  const t = b.toiletten, spaet = t.ueberfaellig.includes(A.name); return `${A.name}: alle ${t.takt} Minuten einmal wischen. ${spaet ? 'Diese Anlage ist überfällig.' : k.l.min < oeffnet(k.s) || k.l.min >= schluss(k.s) + 180 ? 'Jetzt nicht, der Park ist zu.' : 'Hier ist alles im Takt.'} Heute ${z(t.reinigungen)} Reinigungen in ${t.anlagen} Anlagen, längste Pause ${z(t.laengsterAbstand)} Minuten. Sauberkeit der Welt: ${z(b.sauberkeit[A.welt])} von 100.`;
};
const sauberste = k => { const s = B(k)?.sauberkeit, w = anlage(k).welt; return s && Object.keys(s).filter(q => q !== w).sort((a, b) => s[b] - s[a])[0]; };
const wischen = { text: 'Selbst wischen (8 Minuten).', wenn: k => !heute(k, WISCHEN), tun: { aktivitaet: WISCHEN } };
const kabinen = (text, dauert, danach) => Object.keys(TUER).map(id => ({ text, wenn: k => anlage(k).id === id, dauert, wirkung: { laune: 2, erholung: 1, pegel: -0.05, ton: 'wave', sammle: { [ALBUM]: `betriebshof-${id}` } }, sagt: danach(TUER[id]) }));
const punkt = (id, bereich, platz, was, name, zeichen, rede, x = {}) => ({ id: `betriebshof-wc-${id}`, ort: `${WC}.${bereich}`, platz, ...(was && { was }), i: 0, name, zeichen, rede, ...x });

export const sammlungen = { [ALBUM]: { name: 'Türsprüche', eintraege: Object.entries(TUER).map(([id, text]) => ({ id: `betriebshof-${id}`, name: ORTE[`park.${id}`].name.replace('Toiletten ', ''), text, tipp: 'Kabine von innen lesen' })), belohnung: [{ alle: true, wirkung: { laune: 10, tagebuch: 'Alle 18 Toiletten des Parks von innen gesehen. Darüber redet man nicht. Man schreibt es nur auf.' } }] } };
export const aktivitaeten = {
  [WISCHEN]: { form: 'dauer', name: 'Wischen', text: 'Von hinten nach vorn. Wer vorn anfängt, steht am Ende in der Ecke.', ort: `${WC}.vorraum`, min: 8, sek: 7, haltung: 'steht', wirkt: { nass: 6 }, stand: k => (k.l.min % 6 < 2 ? 'Ein Gast läuft durch. Mit Matsch.' : k.l.min % 6 < 4 ? 'Noch einmal von vorn.' : 'Drei Leute fotografieren den Parkleiter mit Mopp.'),
    ende: [{ einmal: WISCHEN, ruf: { personal: 4, park: 1 }, laune: 3, zaehle: WISCHEN, sagt: 'Glänzt. Das Foto davon hängt morgen in der Kantine.' }] },
};
export const punkte = [
  punkt('plan', 'putzecke', 'geraet', 'putzwagen', 'Putzwagen · Reinigungsplan', 'lupe', tafel(plan, [schalter('Eine Kraft mehr in diese Welt schicken.', 'betrieb', k => ({ art: 'reinigung', von: sauberste(k), nach: anlage(k).welt, zahl: 1 }), k => !!sauberste(k), { weiter: 'an' }), wischen])),
  punkt('damen', 'damen', 'wc', 'kabine', 'Kabine Damen', 'tuer', [{ sagt: 'Fünf Türen, eine ist grün.', wahl: [...kabinen('Ramona zuerst.', 5, t => `An der Tür steht: „${t}“`), weiter] }]),
  punkt('herren', 'herren', 'wc', 'kabine', 'Kabine Herren', 'tuer', [{ sagt: 'Grün. Frei. Das Schloss dreht sich mit.', wahl: [...kabinen('Tür zu.', 4, t => `An der Tür steht: „${t}“`), weiter] }]),
  punkt('barrierefrei', 'barrierefrei', 'wc', 'barrierefrei', 'Barrierefreie Kabine', 'tuer', [{ sagt: 'Zwei Griffe, eine Notrufschnur bis zum Boden, viel Platz. Der Platz ist für die, die ihn brauchen.', wahl: [weiter] }]),
  punkt('wickeln', 'wickelraum', 'wickeltisch', null, 'Wickeltisch', 'hand', [{ sagt: 'Heizstrahler, Windeln in vier Größen, kostenlos. Über dem Tisch hängt ein Mobile aus Zahnrad, Anker, Pyramide und Schneestern.', wahl: [{ text: 'Das Mobile anstoßen.', wirkung: { laune: 2, ton: 'bells', einmal: 'betriebshof-mobile' }, sagt: 'Es klimpert. Nebenan hört ein Kind auf zu weinen.' }, weiter] }]),
  punkt('haende', 'vorraum', 'geraet', 'waschbecken', 'Waschbecken', 'tropfen', [{ sagt: 'Seife riecht nach Kiefer. Das Wasser kommt, wenn man die Hände hinhält. Wenn es will.', wahl: [{ text: 'Hände waschen.', wenn: k => !heute(k, 'betriebshof-haende'), zeige: 'immer', sperre: 'Sauber. Sauberer wird es nicht.', wirkung: { einmal: 'betriebshof-haende', laune: 1, effekt: { art: 'spritzt', gruppe: true, n: 8 } }, sagt: 'Zwanzig Sekunden. Christian zählt laut.' }, weiter] }]),
  punkt('spender', 'vorraum', 'geraet', 'wasserspender', 'Trinkwasser', 'glas', [{ sagt: 'Trinkwasser, kostenlos, in jeder der 18 Anlagen.', wahl: [{ text: 'Flasche auffüllen und trinken.', wirkung: { pegel: -0.05, kater: -4, erholung: 2 }, sagt: 'Kalt. Klar. Gratis. Das Beste im Park, sagt keiner, stimmt aber.' }, weiter] }]),
];
