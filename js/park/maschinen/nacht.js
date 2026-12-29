// Paket „maschinen“, Halloween: Steht der Merker eigentuemer-jahreszeit auf „halloween“, gehört das Reich ab 18 Uhr der Nachtschicht (bis 23 Uhr, die Maschine läuft so lange mit).
// Vier Darsteller sind unterwegs. Wer von Herrn Bolzenthal eine Stechkarte holt, sammelt bei jedem einen Stempel: stehen bleiben oder schreien. Kürbisse, Nebel, Augen: Bildschicht.
import { gilt, rnd } from '../../ibiza/kern.js';
import { M, B, finde, wirke, absMin } from './hilfe.js';
import { spukt, H } from './takt.js';

export const NACHT = M('nachtschicht'), KARTE = M('stechkarte');
const vom = (k, id) => k.s.flags[M(`stempel-${id}`)] === k.l.tag, SPUK = ['heizer', 'frau', 'rad', 'rohr'], zahl = k => SPUK.filter(id => vom(k, id)).length;
const stempeln = (id, wie) => k => {
  k.s.flags[M(`stempel-${id}`)] = k.l.tag; const n = zahl(k);
  wirke({ zaehle: M('stempel'), ton: [{ f: 180, f2: 60, type: 'square', t: 0.12, g: 0.12 }], effekt: { art: 'steigt', was: 'stern', farbe: '#FFC23A', n: 4 }, sagt: `${wie} Tock, Stempel ${n} von 4.${n === 4 ? ' Die Karte ist voll. Herr Bolzenthal am Schaltpult will sie sehen.' : ''}` }, k);
};
const TON = [{ f: 110, f2: 52, type: 'sawtooth', t: 0.7, g: 0.12 }, { f: 880, f2: 300, type: 'triangle', t: 0.5, g: 0.08 }];
const wer = (id, name, bild, runde, ruf, text, kostuem) => ({ id: M(`spuk-${id}`), name, zeigName: true, bild: B(bild), tags: ['personal', M('spuk')],
  tag: [{ von: '05:30', weg: true }, { von: '18:00', runde, takt: 14, tut: 'hat Nachtschicht', wenn: { ereignis: NACHT } }, { von: '18:00', weg: true }, { von: '23:00', weg: true }],
  nah: [{ wenn: k => !vom(k, id), r: 4.5, kommt: true, sagt: ruf, einmal: 'besuch', wirkung: { zustand: { [M('erschrocken')]: 12 }, effekt: { art: 'bebt', ms: 350 }, ton: TON } }, { wenn: k => vom(k, id), r: 4, sagt: 'Kollegen.', einmal: 'besuch' }],
  rede: [
    { wenn: k => vom(k, id), sagt: 'Euch hab ich schon. Weiter, die Schicht ist lang.' },
    { sagt: text, wahl: [
      { text: 'Stehen bleiben', wenn: { hat: KARTE }, chance: { basis: 0.7, zustand: { [M('erschrocken')]: -0.15 } }, gut: { wirkung: stempeln(id, 'Kein Zucken. Respekt.') }, schlecht: { sagt: 'Einer von euch war doch schon um die Ecke. Kein Stempel. Noch mal.', wirkung: { zustand: { [M('erschrocken')]: 20 }, effekt: { art: 'bebt', ms: 400 }, laune: 1 } } },
      { text: 'Aus vollem Hals schreien', wenn: { hat: KARTE }, wirkung: [{ wirkung: { laune: 4, effekt: { art: 'ruft', gruppe: true, text: 'AAAAAH!' }, ton: 'alarm', zustand: { [M('erschrocken')]: 10 } } }, { wirkung: stempeln(id, 'Endlich gibt sich jemand Mühe.') }] },
      { text: 'Ist das ein Kostüm?', sagt: kostuem }, { text: 'Weg hier' }] }] });
const figuren = [
  wer('heizer', 'Der Heizer von 1880', 'f-spuk-heizer', ['park.kesselplatz', 'park.weg-dampfgasse-5', 'park.weg-hinterhofgasse-4'], 'Habt ihr Kohle?', 'Er hat die Schippe noch. Er sagt, er wartet auf die Ablösung, seit hundertsiebenundvierzig Jahren.', 'Leinen, Ruß und Haferschleim. Und jetzt Ruhe, ich muss gleich wieder stöhnen.'),
  wer('frau', 'Die Frau aus dem Rohr', 'f-spuk-frau', ['park.weg-ventilgasse-1', 'park.weg-ventilgasse-2', 'park.weg-kohlengasse-1'], 'Es pfeift. Es pfeift immer noch.', 'Sie steht da, wo eben Dampf war. Ihre Haare stehen auch.', 'Zwei Stunden Maske. Fassen Sie es nicht an, das ist noch feucht.'),
  wer('rad', 'Das Rad, das nachläuft', 'f-spuk-rad', ['park.verteilerplatz', 'park.weg-dampfgasse-3', 'park.tor'], 'Quieeetsch.', 'Ein Zahnrad auf zwei Beinen. Es bleibt stehen, wenn ihr stehen bleibt.', 'Sperrholz. Acht Kilo. Ich sehe übrigens nichts, sagt mir, wenn eine Stufe kommt.'),
  wer('rohr', 'Der Klempner, der nie fertig wurde', 'f-spuk-rohr', ['park.weg-schlackengasse-1', 'park.weg-schlackengasse-2', 'park.weg-schlackengasse-3'], 'Nur noch eine Dichtung …', 'Er sucht das Rohr, das tropft. Es tropft hinter euch.', 'Das ist meine echte Arbeitshose. Den Rest habe ich aus der Requisite.'),
];
// Für Herrn Bolzenthal (platz.js): Stechkarte ausgeben und abnehmen
export const SCHICHT = [
  { wenn: [{ ereignis: NACHT }, { hat: KARTE }, k => zahl(k) === 4], sagt: 'Vier Stempel. In einer Nacht. Die letzten, die das geschafft haben, sind heute auch Darsteller.', wahl: [{ text: 'Karte abgeben', kostet: { [KARTE]: 1 }, wirkung: [{ wirkung: { sats: 1300, laune: 8, ruf: { personal: 4 }, flag: M('nacht-voll'), effekt: { art: 'jubelt', ort: 'park.kesselplatz', r: 14 }, tagebuch: 'Eine volle Nachtschicht im Reich der Maschinen: vier Stempel, kein Schlaf.', sagt: 'Nachtzuschlag, bar. Und jetzt zieht am Hebel, die da draußen sollen auch was davon haben.' } }, { wirkung: finde('nachtschicht') }] }] },
  { wenn: [{ ereignis: NACHT }, { nicht: { hat: KARTE } }, k => zahl(k) === 0], sagt: 'Tagschicht ist um. Ab sechs laufen hier vier herum, die nicht auf dem Dienstplan stehen. Wer von allen einen Stempel bringt, bekommt Nachtzuschlag.', wahl: [{ text: 'Stechkarte nehmen', sagt: 'Der Heizer geht am Kesselplatz um, die Frau in der Ventilgasse, das Rad am Verteilerplatz, der Klempner in der Schlackengasse. Stehen bleiben oder schreien, beides zählt.', wirkung: { gib: KARTE, tagebuch: 'Stechkarte der Nachtschicht: Heizer (Kesselplatz), Frau aus dem Rohr (Ventilgasse), Rad (Verteilerplatz), Klempner (Schlackengasse).' } }, { text: 'Lieber am Tag wieder' }] },
];

export default {
  figuren,
  dinge: { [KARTE]: { name: 'Stechkarte', text: 'Nachtschicht, vier Felder, vier Stempel. Heizer am Kesselplatz, Frau in der Ventilgasse, Rad am Verteilerplatz, Klempner in der Schlackengasse.', stapel: 1, bild: B('d-stechkarte') } },
  zustaende: { [M('erschrocken')]: { name: 'Erschrocken', art: 'schlecht', erklaert: 'Der Puls ist oben. Das legt sich nach ein paar Minuten.', tipp: 0.3, sprueche: { alle: ['Ich hab mich nicht erschrocken. Ich bin gesprungen.', 'Das war Sport.'], hildegard: ['Der sieht aus wie mein erster Chef.'] } } },
  ereignisse: [{ id: NACHT, name: 'Die Nachtschicht', text: 'Achtzehn Uhr. Im Reich der Maschinen tritt die Nachtschicht an.', chance: 0, von: ['18:00', '18:01'], dauer: 300 }],
  minute(k) {
    const an = gilt({ ereignis: NACHT }, k), soll = spukt(k.l, k.s);
    if (soll !== an) wirke(soll ? { loese: { [NACHT]: Math.max(1, Math.floor(1380 - k.l.min)) } } : { loeseAus: NACHT }, k);
    if (!an && k.s.tasche[KARTE] && !soll) wirke({ nimm: KARTE }, k); // die Karte gilt für eine Nacht
    if (soll && k.orte.has('park.maschinen') && rnd(Math.floor(absMin(k.l)), 77, H) < 0.12) wirke({ ton: rnd(Math.floor(absMin(k.l)), 78, H) < 0.5 ? [{ f: 1300, f2: 900, type: 'square', t: 0.05, g: 0.05 }, { f: 1100, f2: 700, type: 'square', t: 0.05, g: 0.05 }, { f: 1250, f2: 800, type: 'square', t: 0.06, g: 0.04 }] : [{ f: 98, f2: 88, type: 'sawtooth', t: 1.4, g: 0.07 }] }, k); // eine Kette, ein Tor
  },
};
