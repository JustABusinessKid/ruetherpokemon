// Paket „maschinen“, Kesselplatz und Schaltzentrale: Wer eine Marke aus der Mini-Fabrik hat, darf ans Schaltpult und zieht den Dampfstoß von Hand, sobald der Zeiger im
// Roten steht. Die Heizerin lässt schippen (danach steigt der Druck doppelt so schnell), Herr Fettig verleiht die Ölkanne (vier Bodenräder drehen sich wieder), Herr Docht
// zündet um sechs die Feuerschalen an und löscht sie, an der warmen Mauer wird man trocken, und Kater Kolben schläft auf dem Kessel.
import { M, B, FUNDE, finde, hatFund, hin, warten, wirke, absMin, uhr } from './hilfe.js';
import { ROHRPOST, davor, druck, ROT, bar, fahrt, schluss, oeffnet, offen, naechsterStoss, OELSTELLEN, geoelt, winkel, totpunkt } from './takt.js';
import { SCHICHT, NACHT } from './nacht.js';

const KP = 'park.kesselplatz';
const zugelassen = k => !!k.s.flags[M('zugelassen')], p = k => druck(k.l, k.s), laeuft = k => fahrt(k.l.min, schluss(k.s)) > 0.5;
const imRoten = k => { // Minute, in der der Zeiger das nächste Mal ins Rote kommt
  for (let d = 0.5; d < 7; d += 0.5) if (druck({ ...k.l, min: k.l.min + d }, k.s) >= ROT + 0.05) return k.l.min + d;
  return null;
};
export function ziehen(k) { // der Hebel: ein Stoß, wie ihn sonst nur die Uhr auslöst
  if (p(k) < ROT) return wirke({ sagt: 'Daneben: Der Zeiger stand nicht im Roten. Es zischt nur.', effekt: { art: 'steigt', was: 'rauch', n: 3, gruppe: true } }, k);
  wirke({ flag: { [M('stoss')]: Math.floor(absMin(k.l) * 100) / 100 }, zaehle: M('hebel'), zustand: { [M('bedampft')]: 30 }, laune: 5, tagebuch: 'Am Schaltpult gezogen. Der ganze Kesselplatz war weiß.', sagt: 'Der Hebel rastet ein, die Pfeifen gehen, der Platz verschwindet im Dampf. Das Rad legt zu.',
    effekt: [{ art: 'bebt', ms: 700 }, { art: 'jubelt', ort: KP, r: 18, ms: 3200 }, { art: 'steigt', was: 'rauch', n: 8, gruppe: true }] }, k);
}
const ZUG = { text: 'Hebel ziehen', wirkung: [{ wenn: k => p(k) >= ROT, wirkung: finde('hebel') }, { wirkung: ziehen }] };
const pult = [
  { id: 'rot', nur: true, sagt: 'Der Zeiger kriecht ins Rote, das Podest zittert. Herr Bolzenthal nickt.', wahl: [ZUG, { text: 'Lieber nicht' }] },
  { wenn: k => !laeuft(k), sagt: k => `Alles steht, die Zeiger liegen links am Anschlag. ${k.l.min < 480 ? 'Ab acht Uhr wird angeheizt.' : 'Morgen ab acht Uhr wird wieder angeheizt.'}` },
  { wenn: k => !zugelassen(k), sagt: 'Ein Schloss über den Hebeln, darüber ein Schild: „Bedienung nur mit Fabrikmarke.“ Marken prägt die Mini-Fabrik, wenn alle drei Räder zugleich laufen. Mit der Marke zu Herrn Bolzenthal, er steht hier am Pult.', wahl: [hin('park.mini-fabrik', 'Spur zur Mini-Fabrik'), { text: 'Später' }] },
  { wenn: k => p(k) >= ROT, sagt: k => `Der Zeiger steht auf ${bar(p(k))} bar, tief im Roten. Jetzt gilt es.`, wahl: [ZUG, { text: 'Lieber nicht' }] },
  { sagt: k => `${bar(p(k))} bar. Rot beginnt bei ${bar(ROT)}, darunter hustet die Pfeife nur. Von selbst pfeift sie um ${uhr(naechsterStoss(k.l))}.`, wahl: [{ ...warten(imRoten, () => 'Warten, bis er im Roten steht'), wirkung: k => wirke({ dauert: imRoten(k) - k.l.min }, k), weiter: 'rot' }, { text: 'Trotzdem ziehen', sagt: 'Pfft. Zwei Tropfen und ein Räuspern. Herr Bolzenthal sieht weg, aus Anstand.', wirkung: { zaehle: M('gehustet'), laune: -1, effekt: { art: 'steigt', was: 'rauch', n: 2, gruppe: true } } }, { text: 'Später' }] },
];

// ---------- Personal ----------
const steht = (von, x, y, tut, mehr) => ({ von, ort: KP, at: [x, y], tut, ...mehr });
const bolzenthal = { id: M('obermaschinist'), name: 'Herr Bolzenthal', zeigName: true, bild: B('f-maschinist'), tags: ['personal', M('personal')],
  tag: [{ von: '05:30', weg: true }, steht('07:40', 257, 316, 'heizt an'), steht('09:00', 257, 316, 'liest Zeiger'), steht('20:20', 257, 316, 'macht Überstunden', { wenn: { ereignis: NACHT } }), { von: '20:20', ort: 'park-dampfkessel', tut: 'hat Feierabend' }, { von: '23:10', weg: true }],
  nah: [{ wenn: { zustand: M('bedampft') }, r: 4, sagt: 'So sieht man aus, wenn man richtig steht.', einmal: 'tag' }, { wenn: k => p(k) > 0.85 && laeuft(k), r: 5, sagt: ['Gleich.', 'Mund zu, Augen auf.', 'Achtung, sie holt Luft.'], einmal: 'besuch' }],
  rede: [...SCHICHT,
    { wenn: [{ hat: M('marke') }, k => !zugelassen(k)], sagt: 'Moment. Ist das eine Marke aus der Mini-Fabrik? Selbst geprägt?', wahl: [
      { text: 'Marke abgeben', kostet: { [M('marke')]: 1 }, sagt: 'Dann dürft ihr ans Pult, rechts neben mir. Regel eins: erst ziehen, wenn der Zeiger im Roten steht. Regel zwei gibt es nicht.', wirkung: { flag: M('zugelassen'), laune: 3, tagebuch: 'Zugelassen am Schaltpult der Schaltzentrale.', effekt: { art: 'steigt', was: 'stern', n: 4 } } }, { text: 'Die behalte ich' }] },
    { wenn: { bei: 'park-dampfkessel' }, sagt: ['Zwölf Meter Rad, und abends dreht sich nur noch der Bierdeckel.', 'Ich höre sie noch im Ohr. Sie steht seit halb neun, aber sie pfeift.'] },
    { wenn: k => absMin(k.l) - (k.s.flags[M('stoss')] ?? -1e9) < 60, einmal: 'tag', sagt: 'Der war von euch. Hab ich gehört. Hat man in der Hafenstadt gehört.' },
    { sagt: k => (zugelassen(k) ? 'Das Pult ist offen. Der Zeiger sagt, wann, nicht ihr.' : 'Ans Pult darf, wer eine Fabrikmarke bringt. Die prägt die Mini-Fabrik, drüben am Fabrikhof.'), wahl: [
      { text: 'Wie hängt das alles zusammen?', sagt: 'Dampf drückt den Kolben, der Kolben schiebt den Kreuzkopf, der die Pleuelstange, die Pleuelstange die Kurbel. Das Rad hat 48 Zähne, das graue daneben 24, das kupferne 13. Rechnet selbst, wie oft das kleine rennt.', wirkung: { merke: { erklaert: true } } },
      { text: 'Wann pfeift es wieder?', sagt: k => (offen(k.l, k.s) ? `Um ${uhr(naechsterStoss(k.l))}. Alle fünf Minuten, von ${uhr(oeffnet(k.s))} bis ${uhr(schluss(k.s))}.` : `${k.l.min < oeffnet(k.s) ? 'Um' : 'Morgen um'} ${uhr(oeffnet(k.s))}. Vorher schläft sie.`) },
      { ...hin('park.mini-fabrik', 'Spur zur Mini-Fabrik'), wenn: k => !zugelassen(k) }, { text: 'Weitermachen' }] },
  ] };
const glutmann = { id: M('heizerin'), name: 'Frau Glutmann', zeigName: true, bild: B('f-heizerin'), tags: ['personal', M('personal')],
  tag: [{ von: '05:30', weg: true }, steht('07:30', 250, 316, 'heizt an', { als: { bewegt: 'wippt' } }), steht('09:00', 250, 316, 'schippt', { als: { bewegt: 'wippt' } }), { von: '13:00', ort: 'park-kesselhaus', platz: 'sitz', tut: 'macht Pause' }, steht('13:40', 250, 316, 'schippt', { als: { bewegt: 'wippt' } }), steht('20:00', 250, 316, 'schippt nach', { wenn: { ereignis: NACHT } }), { von: '20:00', weg: true }],
  nah: [{ wenn: { hat: M('kohle') }, r: 3, sagt: 'Ich rieche Zucker.', einmal: 'tag' }, { wenn: { zustand: M('russ') }, r: 3.5, sagt: 'Steht euch, das Schwarz.', einmal: 'tag' }],
  rede: [
    { wenn: { bei: 'park-kesselhaus' }, sagt: 'Zwanzig vor zwei bin ich wieder am Kessel. Bis dahin brennt nur die Suppe.' },
    { wenn: k => k.s.flags[M('rohrpost')] === true, sagt: 'Aus dem Rohr kam Zuckerkohle. Noch warm. Das wart ihr? Dann nehmt die Grubenlampe, ich sehe hier auch so genug.', wahl: [{ text: 'Danke', wirkung: { gib: M('lampe'), flagWeg: M('rohrpost'), nie: M('lampe-da'), ruf: { personal: 2 }, tagebuch: 'Grubenlampe von Frau Glutmann. Nachts zeigt sie, was tagsüber keiner sieht.' } }] },
    { sagt: ['Die frisst vier Tonnen am Tag. Und ihr?', 'Vorn wirft man hinein, hinten kommt Applaus heraus.'], wahl: [
      { text: 'Schippen helfen', tun: { aktivitaet: M('schippen') }, wenn: k => laeuft(k) },
      { text: 'Zuckerkohle schenken', kostet: { [M('kohle')]: 1 }, wenn: { hat: M('kohle') }, sagt: 'Die eine esse ich, die andere auch.', wirkung: { ruf: { personal: 2 }, laune: 2, effekt: { art: 'steigt', was: 'herz', n: 2 } } },
      { text: 'Was ist mit dem Rohr da?', sagt: 'Rohrpost. Fängt unten am Verteilerplatz an und endet bei mir. Seit Jahren schickt mir keiner was. Schon gar nichts Süßes.', wirkung: { merke: { rohr: true }, tagebuch: 'Frau Glutmanns Rohrpost beginnt am Verteilerplatz. Sie mag Süßes.' } }, { text: 'Weiterschippen' }] },
  ] };
const OEL_FERTIG = k => OELSTELLEN.every(o => geoelt(k.l, k.s, o.n)), LOHN = k => OEL_FERTIG(k) && k.s.flags[M('oel-lohn')] !== k.l.tag;
const fettig = { id: M('schmierer'), name: 'Herr Fettig', zeigName: true, bild: B('f-schmierer'), tags: ['personal', M('personal')],
  tag: [{ von: '05:30', weg: true }, { von: '08:30', runde: ['park.verteilerplatz', KP, 'park.tor'], takt: 40, tut: 'hört auf Räder' }, { von: '18:00', weg: true }],
  nah: [{ wenn: LOHN, r: 6, kommt: true, sagt: 'Hört ihr das? Nichts. Herrlich.', einmal: 'tag' }],
  rede: [
    { wenn: LOHN, sagt: 'Alle vier laufen, keins quietscht. Hier, für jedes Rad ein bisschen was. Und die Kanne bitte zurück.', wahl: [{ text: 'Lohn nehmen', wirkung: [{ wenn: { hat: M('oel') }, wirkung: { nimm: M('oel') } }, { wirkung: { sats: 400, ruf: { personal: 3 }, laune: 3, tagebuch: 'Vier Räder geölt, Lohn von Herrn Fettig.' } }, { wirkung: k => { k.s.flags[M('oel-lohn')] = k.l.tag; } }] }] },
    { wenn: { hat: M('oel') }, sagt: k => { const o = OELSTELLEN.filter(x => !geoelt(k.l, k.s, x.n)); return `Noch ${o.length === 1 ? 'eins' : o.length}. ${o.map(x => ORT_OEL[x.n - 1]).join(', ')}. Die Tropfen über den Rädern zeigen, wo.`; } },
    { sagt: 'Vier Räder im Pflaster stehen still, weil sie keiner schmiert. Ich habe zwei Hände und elf Kilometer Rohr.', wahl: [
      { text: 'Ölkanne ausleihen', sagt: 'Je ein Schuss, dann drehen sie. Kommt wieder, wenn alle vier laufen, dann ist Zahltag.', wirkung: { gib: M('oel'), trage: M('oel') } }, { text: 'Keine Zeit' }] },
  ] };
const ORT_OEL = ['Kupfer vor der Information', 'Messing drüben an der Turbinenhalle', 'Kupfer gleich am Stahltor', 'Eisen unten links am Verteilerplatz'];
const docht = { id: M('lampenwaerter'), name: 'Herr Docht', zeigName: true, bild: B('f-docht'), tags: ['personal', M('personal')],
  tag: [{ von: '05:30', weg: true }, steht('17:30', 251, 319, 'wartet auf sechs'), { von: '17:58', runde: [KP, 'park.verteilerplatz', 'park.tor', 'park.kesselplatz'], takt: 12, tut: 'zündet Feuerschalen an' }, steht('18:46', 251, 319, 'bewacht das Feuer'), { von: '20:28', runde: ['park.tor', 'park.verteilerplatz', KP], takt: 12, tut: 'löscht Feuerschalen' }, { von: '21:10', weg: true }],
  nah: [{ wenn: { tut: 'wartet auf sechs' }, r: 4, sagt: 'Punkt sechs. Keine Minute früher.', einmal: 'tag' }],
  rede: [
    { wenn: { tut: 'zündet Feuerschalen an' }, sagt: 'Eine nach der anderen. Wer rennt, dem geht die Lunte aus.' },
    { wenn: { tut: 'löscht Feuerschalen' }, sagt: 'Feierabend für die Flammen. Bleibt ihr noch? Dann nehmt ein Licht mit, nachts steht hier manches an den Wänden, das tagsüber keiner liest.', wahl: [{ text: 'Woher bekommt man eine Lampe?', sagt: 'Frau Glutmann hat eine übrig. Die gibt sie her, wenn man ihr mal was schickt. Per Rohrpost.' }, { text: 'Gute Nacht' }] },
    { sagt: 'Ich mache um sechs das Licht an und um halb neun wieder aus. Mehr will ich vom Tag gar nicht.', wahl: [{ text: 'Und nachts?', sagt: 'Nachts reden die Wände. Mit einer Grubenlampe kann man es lesen. Frau Glutmann am Kessel hat eine.' }, { text: 'Schönen Dienst' }] },
  ] };
const kater = { id: M('kolben'), name: 'Kolben', bild: B('f-kater'), bilder: { liegt: B('f-kater-liegt'), schlaeft: B('f-kater-liegt') }, tags: ['tier'], nachts: true,
  tag: [steht('05:30', 250, 314, 'schläft auf dem Kessel', { als: { ansicht: 'schlaeft' } }), { von: '11:00', runde: [KP, 'park.verteilerplatz', 'park.weg-hinterhofgasse-4'], takt: 35, tut: 'geht seine Runde' }, steht('15:00', 250, 314, 'schläft auf dem Kessel', { als: { ansicht: 'schlaeft' } }), { von: '20:30', runde: ['park.verteilerplatz', KP, 'park.mini-fabrik'], takt: 50, tut: 'jagt Funken' }],
  nah: [{ wenn: { hat: M('glut') }, r: 3, sagt: 'Mrrp?', einmal: 'besuch' }, { r: 2.2, flieht: 4, einmal: 'besuch', wenn: k => k.l.min >= 660 && k.l.min < 900 && !hatFund(k, 'kater') }],
  rede: [{ sagt: k => (k.f?.id && k.tut === 'schläft auf dem Kessel' ? 'Kolben, Werkskater. Er liegt auf dem Kessel und schnurrt genau im Takt der Maschine.' : 'Kolben, Werkskater. Weiße Pfoten, sonst Ruß.'), wahl: [
    { text: 'Streicheln', sagt: 'Er schnurrt. Die Hand ist danach schwarz.', wirkung: [{ wirkung: finde('kater') }, { wirkung: { laune: 3, merke: { streich: '+1' }, zustand: { [M('russ')]: 40 }, effekt: { art: 'steigt', was: 'herz', n: 3 } } }] }, { text: 'Schlafen lassen' }] }] };

// ---------- Stellen ----------
const oelen = o => k => { k.s.flags[M(`oel-${o.n}`)] = k.l.tag; const n = OELSTELLEN.filter(x => geoelt(k.l, k.s, x.n)).length; wirke({ laune: 1, zaehle: M('geoelt'), effekt: { art: 'steigt', was: 'stern', farbe: '#D9B56A', n: 3 }, ton: [{ f: 1500, f2: 900, type: 'triangle', t: 0.12, g: 0.08 }, { f: 220, f2: 260, type: 'triangle', t: 0.3, g: 0.12 }], sagt: n < 4 ? `Ein Schuss Öl, das Rad ruckt und läuft. ${n} von 4.` : 'Das vierte Rad läuft. Herr Fettig wartet mit dem Lohn, er macht seine Runde zwischen Stahltor und Kesselplatz.' }, k); };
const punkte = [
  { id: M('ventilrad'), karte: 'park', at: [313, 303], name: 'Rotes Ventilrad', zeichen: 'lupe', klein: true, rede: [{ sagt: 'Zwei Rohre laufen quer über die Kohlengasse, dazwischen ein rotes Rad. Auf dem Schild steht „Nicht drehen“. Das Rad ist blank poliert.' }] },
  { id: M('schaltpult'), karte: 'park', at: [259, 316], name: 'Schaltpult', zeichen: 'hand', rede: pult },
  { id: M('mauer'), karte: 'park', at: [253, 315], name: 'Warme Mauer', zeichen: 'hand', klein: true, wenn: k => k.l.min >= 510 && k.l.min < 1380, tun: { aktivitaet: M('aufwaermen') } },
  { id: M('rohrpost-ein'), karte: 'park', at: davor(ROHRPOST), name: 'Rohrpost', zeichen: 'karte', klein: true, rede: [
    { wenn: k => k.s.flags[M('rohrpost')] === true, sagt: 'Die Büchse ist unterwegs. Oder schon da. Frau Glutmann am Kessel weiß es.' },
    { sagt: 'Ein Rohr mit Klappe, darauf in Messing: „Kesselplatz, Heizer.“ Hinten liegt noch eine leere Büchse.', wahl: [
      { text: 'Zuckerkohle hineinlegen', wenn: { hat: M('kohle') }, zeige: 'immer', sperre: 'Leer schickt man nichts. Zuckerkohle gibt es an der Kohlen-Lore.', kostet: { [M('kohle')]: 1 }, sagt: 'Klappe zu, Hebel um. Es saugt, es rumpelt, dann läuft das Rumpeln Richtung Kesselplatz davon.', wirkung: [{ wirkung: finde('rohrpost') }, { wirkung: { flag: M('rohrpost'), ton: [{ f: 90, f2: 420, type: 'sawtooth', t: 0.6, g: 0.1 }], effekt: { art: 'bebt', ms: 250 }, kennt: [KP] } }] }, { text: 'Klappe zu' }] }] },
  { id: M('totpunkt'), karte: 'park', at: [255, 300], name: 'Kreuzkopf', zeichen: 'lupe', klein: true, wenn: { nicht: { gesammelt: { [FUNDE]: M('e-totpunkt') } } }, rede: [
    { wenn: k => !laeuft(k), sagt: 'Der Kreuzkopf steht. Hier sieht man nur im Betrieb etwas, ab halb neun.' },
    { sagt: 'Der Messingblock läuft hin und her. An beiden Enden steht er kurz still: Totpunkt. Genau dann tippen.', wahl: [{ text: 'Jetzt!', wirkung: [{ wenn: k => { const t = totpunkt(winkel(k.l, k.s)); return t < 0.07 || t > 0.93; }, wirkung: { ...finde('totpunkt'), laune: 4, sagt: 'Genau im Totpunkt. Der Block steht, das Rad nicht.', effekt: { art: 'steigt', was: 'stern', n: 5, gruppe: true } } }, { wenn: { nicht: { gesammelt: { [FUNDE]: M('e-totpunkt') } } }, wirkung: { sagt: 'Daneben, er war mitten im Hub. Noch einmal hinsehen.' } }] }, { text: 'Nur zusehen' }] }] },
  ...OELSTELLEN.map(o => ({ id: M(`oel-${o.n}`), karte: 'park', at: [Math.floor(o.x), Math.floor(o.y)], name: 'Trockenes Rad', zeichen: 'tropfen', wenn: k => !!k.s.tasche[M('oel')] && !geoelt(k.l, k.s, o.n), tun: { wirkung: [{ wirkung: oelen(o) }, { wenn: OEL_FERTIG, wirkung: finde('oel') }] } })),
];

export default {
  figuren: [bolzenthal, glutmann, fettig, docht, kater], punkte,
  dinge: {
    [M('oel')]: { name: 'Ölkanne', text: 'Messing, langer Hals. Gehört Herrn Fettig und will zurück.', stapel: 1, platz: 'hand', bild: B('d-oel'), zeichne: { form: 'krug', farbe: '#B5894A' } },
    [M('lampe')]: { name: 'Grubenlampe', text: 'In der Hand leuchtet sie. Nachts zeigt sie Schrift an Mauern, die tagsüber keiner liest.', stapel: 1, platz: 'hand', bild: B('d-lampe'), zeichne: { form: 'lampe', farbe: '#FFD27A' } },
  },
  zustaende: {
    [M('bedampft')]: { name: 'Bedampft', art: 'gut', erklaert: 'Ihr standet im Dampfstoß. Warm, etwas feucht, bester Laune.', wirkt: { laune: 6 }, sprueche: { alle: ['Ich sehe nichts. Super.', 'Meine Brille ist jetzt ein Aquarium.'], hildegard: ['Das war Dampfbad, das bezahlen andere.'] } },
    [M('russ')]: { name: 'Rußig', art: 'schlecht', erklaert: 'Schwarze Hände, schwarze Nase. Wasser hilft: die Fontänen in der Mini-Fabrik oder ein Schauer.', warte: 1.15, sprueche: { alle: ['Fass mich nicht an, ich färbe ab.'], daniel: ['Schwarz macht schlank.'] } },
    [M('warm')]: { name: 'Durchgewärmt', art: 'gut', erklaert: 'Vom Kessel gewärmt. Das hält eine Weile vor, auch bei Schnee.', wirkt: { erholung: 5, laune: 2 } },
  },
  aktivitaeten: {
    [M('schippen')]: { form: 'dauer', name: 'Kohlen schippen', text: 'Eine Viertelstunde an der Feuertür. Danach steigt der Druck eine Stunde lang doppelt so schnell, und ihr seid schwarz.', knopf: 'Schippe her', ort: KP, min: 15, sek: 7, wirkt: { erholung: -16, satt: -12 },
      ende: [{ wirkung: { zustand: { [M('russ')]: 90 }, laune: 4, zaehle: M('geschippt'), ruf: { personal: 2 }, tagebuch: 'Eine Viertelstunde geschippt. Der Kessel hat es gemerkt.', sagt: 'Der Zeiger steigt sichtbar schneller. Eure Gesichter auch, ins Dunkle.', effekt: { art: 'steigt', was: 'rauch', n: 5, gruppe: true } } }, { wirkung: finde('schippen') }, { wirkung: k => { k.s.flags[M('geheizt')] = Math.round(absMin(k.l)) + 60; } }], abbruch: { laune: -1 } },
    [M('aufwaermen')]: { form: 'dauer', name: 'An der warmen Mauer', text: 'Hinter den Bögen brennt das Feuer der Maschine. Der Stein ist warm bis tief in den Abend. Wer nass ist, wird hier trocken.', knopf: 'Anlehnen', ort: KP, min: 15, sek: 5, wirkt: { erholung: 30, nass: -400 },
      ende: [{ wirkung: { zustand: { [M('warm')]: 90 }, laune: 2, sagt: 'Warmer Rücken, trockene Jacke.' } }, { wenn: { wetter: ['schnee', 'frost'] }, wirkung: { ...finde('winterwaerme'), tagebuch: 'Februar, Frost, und der Rücken so warm wie im August.' } }] },
  },
  minute(k) {
    if (k.karte !== 'park' || !offen(k.l, k.s) || Math.floor(k.l.min) % 5 || !k.orte.has(KP)) return;
    wirke([{ wirkung: { zustand: { [M('bedampft')]: 25 }, zaehle: M('stoss-erlebt') } }, { wenn: { nicht: { gesammelt: { [FUNDE]: M('e-stoss') } } }, wirkung: { ...finde('stoss'), sagt: 'Der große Dampfstoß. Alle fünf Minuten holt die Maschine Luft.' } }], k);
  },
};
