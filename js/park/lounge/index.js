// Park-Welt, Paket „lounge“: Flughafen-Lounge Frankfurt. Vorschau der vier Welten, Buchung, Check-in, Transfer in beide Richtungen. Arbeitsanweisung: docs/park/welt.md, Übergabe: docs/park/lounge.md
// Bei der Ankunft sind das die Schritte 3 bis 6 (../einzug/schritt.js), danach arbeitet die Lounge weiter: Reisegruppen, Kontingente, eine Schicht am Schalter.
import { rnd, satsJeEuro, wirke } from '../../ibiza/kern.js';
import { NICHT_IM_PROGRAMM } from '../../ibiza/wege.js';
import { dichte, offen, park, parkuhr, schlange } from '../simwelt.js';
import { PERSONEN, WELT, WELTEN, geh, gesehen, parkName, redeZu, schritt, stunde, weiter } from '../einzug/schritt.js';
import { RATTERN, auftritt, ruft } from '../einzug/auftakt.js';
import bild from './bild.js';

// Der Leitstand schaltet die Lounge („Park und Tag“): Merker eigentuemer-lounge 'zu'. Dann fährt kein Bus, und dort arbeitet nur noch Detlef, der jeden zurückbringt, der gerade da ist. Die Ankunft betrifft das nie
export const LOUNGE = 'eigentuemer-lounge', istZu = k => k.s.flags[LOUNGE] === 'zu' && !schritt(k);
const ZU = 'lounge-zu', FREI = { von: '05:30', weg: true, vorrang: true, wenn: { ereignis: ZU } };

const B = n => `park/lounge/${n}`, R = 'lounge-rechnung', L = 'park-lounge', zahl = n => Math.round(n).toLocaleString('de-DE');
const los = (von, text) => ({ text, wenn: k => schritt(k) === von, wirkung: k => { weiter(k, von); geh(k); } });

// ---------- Rechnung: Alles aus der Lounge steht auf einem Zettel, gezahlt wird beim Transfer ----------
const offenerBetrag = k => +k.s.flags[R] || 0;
export const anschreiben = (k, sats) => { k.s.flags[R] = offenerBetrag(k) + Math.round(sats); };
function zahle(k) { const n = Math.min(offenerBetrag(k), k.env?.sats?.get?.() ?? 0); k.s.flags[R] = offenerBetrag(k) - n; if (!k.s.flags[R]) delete k.s.flags[R]; wirke({ sats: -n, ton: 'coin' }, k); }
const mitZettel = k => (offenerBetrag(k) ? ` Er hält einen Zettel hoch: „Lounge, ${zahl(offenerBetrag(k))} Sats. Die Getränke waren frei. Das hier nicht.“` : '');
const posten = (id, name, euro, text, wirkung, sagt) => ({ id: `lounge-${id}`, name, euro, text, wirkung: [{ wirkung }, ...(euro ? [{ wirkung: k => anschreiben(k, euro * satsJeEuro(k)) }] : [])], sagt });
const BAR = { id: 'lounge-bar', name: 'Erfrischungen', ort: `${L}.erfrischung`, preis: 0, warte: 1, zettel: true, text: 'Getränke sind frei. Was man kauen muss, kommt auf den Zettel.', posten: [
  posten('kaffee', 'Kaffee', 0, 'Aus der großen Maschine. Sie zischt vorher.', { erholung: 6, laune: 1, ton: [{ f: 900, f2: 400, t: 0.5, type: 'sawtooth', g: 0.05 }] }, 'Heiß, stark, gratis. Christian nimmt drei.'),
  posten('saft', 'Orangensaft', 0, 'Mit Fruchtfleisch. Oder Teppich.', { satt: 3, erholung: 3 }, 'Viktor trinkt ihn aus der Karaffe. Keiner sagt was.'),
  posten('brezel', 'Butterbrezel', 4.2, 'So groß wie ein Handgepäckstück.', { satt: 28, laune: 2 }, 'Kommt auf den Zettel. Hildegard hat ihre eigene Butter dabei.'),
  posten('lachs', 'Lachsbrötchen', 8.9, 'Für Leute mit Vielfliegerkarte. Und Christian.', { satt: 32, laune: 4 }, 'Kommt auf den Zettel. Micha fotografiert den Preis.'),
  posten('nuesse', 'Schale Nüsse', 3.5, 'Gesalzen. Vermutlich von heute.', { satt: 12, laune: 1 }, 'Kommt auf den Zettel. Ramona sortiert sie nach Farben. Es gibt nur eine.')] };

// ---------- 3: die vier Nischen ----------
const BAHN = { maschinen: '28 Meter hoch, 97 km/h', hafen: 'sechs Leute in einem runden Boot', dschungel: '20 Plätze, 13 Meter hoch', polar: 'im Liegen, Gesicht nach unten' };
const NISCHE = {
  maschinen: ['Kleine Zahnräder, echter Dampf und ein Schornstein in Kniehöhe.', 'Am Rand sitzt ein Hebel mit der Aufschrift „Nicht dauernd“.', 'Alles dreht sich, der Schornstein pfeift, und irgendwo im Flughafen geht eine Durchsage aus. Micha: „Bestimmt Zufall.“', { ton: [...RATTERN, { f: 880, t: 0.5, type: 'sine' }], effekt: [{ art: 'steigt', was: 'rauch', at: [3, 2], karte: L, n: 14 }, { art: 'bebt', ms: 400 }] }],
  hafen: ['Ein Leuchtturm, ein Fischerdorf, Wasser bis zur Kante.', 'Ein Knopf, daneben ein nasser Fleck.', 'Eine Welle schwappt durch den Hafen und einmal über Christians Schuhe. Ein sehr kleiner Pirat ruft etwas sehr Unhöfliches.', { ton: [{ f: 500, f2: 90, t: 0.8, type: 'sawtooth', g: 0.08 }, { f: 1300, f2: 900, t: 0.2, type: 'sine' }], effekt: { art: 'spritzt', at: [7, 3], karte: L, n: 26, r: 2 } }],
  dschungel: ['Eine Pyramide, Moos, Fackeln. Es riecht nach warmer Erde.', 'Eine Trommel. Jemand hat „nur einmal“ darübergeschrieben.', 'Aus den Büschen trommelt es zurück. Dann fällt ein Blatt herunter, so groß wie Hildegard. „Das macht mir keiner weg“, sagt sie.', { ton: [110, 110, 165, 110, 147].map(f => ({ f, f2: f / 2, t: 0.16, type: 'triangle', g: 0.3 })), effekt: { art: 'fliegt', at: [13, 3], karte: L, was: 'ball', farbe: '#5BB55A', n: 12, r: 2, pfuetze: false } }],
  polar: ['Eisberge, eine Forschungsstation, ein grüner Himmel.', 'Ein Drehknopf: „Schnee“. Er geht von eins bis elf.', 'Viktor dreht auf elf. Es schneit bis zum Check-in. Der Mann mit der Laptoptasche klappt den Kragen hoch und tippt weiter.', { ton: [{ f: 1600, f2: 700, t: 0.9, type: 'sine', g: 0.08 }, { f: 2100, t: 0.3, type: 'sine', g: 0.08 }], effekt: [{ art: 'fliegt', at: [17, 3], karte: L, was: 'ball', farbe: '#FFFFFF', n: 40, r: 5, ms: 3200, pfuetze: false }, { art: 'blende', farbe: '#DDF2FF', ms: 900 }] }],
};
const lage = (k, w) => { const W = WELTEN[w]; if (schritt(k)) return ` Die Bahn dazu: ${W.bahn}, ${BAHN[w]}. Auf der Anzeige steht: „Gäste heute: 0.“ ${{ maschinen: 'Micha klopft dagegen.', hafen: '„Kaputt“, sagt Micha.', dschungel: '„Auch kaputt.“', polar: 'Micha sagt jetzt nichts mehr.' }[w]}`; // vor der Übergabe ist der Park zu
  const o = offen(k, W.id), s = schlange(k, W.id), d = dichte(k, w), an = d?.personen ? ` Gerade sind ${zahl(d.personen)} Leute dort.` : '';
  return ` Die Bahn dazu: ${W.bahn}, ${BAHN[w]}.${o?.offen === false ? ` Im Moment steht sie. ${o.grund}` : s?.wartende ? ` Wartezeit jetzt: ${s.minuten <= 1 ? 'eine Minute' : `${zahl(s.minuten)} Minuten`}.` : ''}${an}`; };
const naechste = k => Object.keys(WELTEN).find(w => !gesehen(k).includes(w));
const nische = w => ({ name: WELTEN[w].name, bild: B(w), ohneMerk: true, rede: [
  { sagt: k => `${NISCHE[w][0]}${lage(k, w)} ${NISCHE[w][1]}`, wahl: [{ text: 'Ausprobieren', weiter: 'an', wirkung: { sammle: { 'lounge-welten': `lounge-${w}` }, laune: 3, ...NISCHE[w][3] } }, { text: 'Nur gucken' }] },
  { id: 'an', nur: true, sagt: NISCHE[w][2], wahl: [
    { text: k => `Weiter: ${WELTEN[naechste(k)]?.name}`, wenn: k => schritt(k) === 3 && !!naechste(k), wirkung: geh },
    los(3, 'Zur Buchung'), { text: 'Noch mal', weiter: 'an', wirkung: NISCHE[w][3] }, { text: 'Weitergehen', wenn: k => schritt(k) !== 3 }] }] });
const NISCHEN = Object.fromEntries(Object.keys(WELTEN).map(w => [w, nische(w)]));

// ---------- 4: Buchung ----------
const einmalHeute = (was, k) => k.s.flags[`lounge-${was}-tag`] === k.l.tag;
const befehl = (k, b) => park(k)?.befehl('leitung', b) ?? { ok: false, text: 'Das Buchungssystem startet gerade neu. Es startet oft neu.' };
const bucht = (sorte, gruppe) => k => { const S = park(k); if (S) befehl(k, { art: 'saison', sorte, tag: parkuhr(k).tag + 1 }); wirke({ flag: { 'lounge-gruppe-tag': k.l.tag, 'lounge-gruppe': gruppe }, ton: 'coin', tagebuch: `Für morgen gebucht: ${GRUPPEN[gruppe][0]}.` }, k); };
const GRUPPEN = { chor: ['der Kirchenchor aus Bad Vilbel', '„Vierzig Stimmen, ein Bus. Die stehen an und singen dabei.“'], schule: ['drei Schulklassen', '„Drei Klassen, zwei Lehrer. Ich habe den Zaun am Fluss vorgewarnt.“'], club: ['der Schaffner-Stammtisch', '„Die kommen pünktlich und beschweren sich über alles, was nicht pünktlich ist.“'] };
const kontingent = (was, wert) => k => { const S = park(k)?.lies('leitung'); const r = befehl(k, { art: 'kontingent', was, wert: (S?.kontingent?.[was]?.plaetze ?? 0) + wert }); wirke({ flag: { 'lounge-kontingent-tag': k.l.tag }, ton: 'tap', ...(r.text && { sagt: r.text }) }, k); };
const BUCHUNG = { name: 'Frau Sommer, Buchung', bild: B('sommer'), ohneMerk: true, rede: [
  { wenn: k => schritt(k) === 4, sagt: '„Willkommen. Sie sind die mit dem Park? Dann buche ich Ihnen die erste Welt. An der steht nachher jemand, der auf Sie wartet. Welche darf es sein?“', wahl: [
    ...Object.entries({ maschinen: 'Gute Wahl. Bitte nichts Weißes anziehen.', hafen: 'Sehr schön. Wechselsocken haben Sie dabei? Schade.', dschungel: 'Wunderbar. Da ist es warm. Also, wärmer als draußen.', polar: 'Mutig. Im Februar. Die meisten wollen da nur gucken.' }).map(([w, sagt]) => ({ text: `${WELTEN[w].name}: ${WELTEN[w].bahn}`, sagt: `„${sagt}“`, weiter: 'gebucht', wirkung: { flag: { [WELT]: w }, ton: 'tap' } })) ] },
  { id: 'gebucht', nur: true, sagt: k => `Sie tippt lange. „${WELTEN[k.s.flags[WELT]]?.bahn}, ${WELTEN[k.s.flags[WELT]]?.vorn || 'erste Reihe'}, vermerkt. Suite 528 ist auch frei. Die ist immer frei, die gehört Ihnen ja jetzt. Zum Check-in gegenüber, bitte.“`, wahl: [los(4, 'Zum Check-in')] },
  { wenn: k => schritt(k) > 0 && schritt(k) < 4, sagt: '„Gleich, gleich. Schauen Sie sich erst die Welten an. Sonst buchen Sie wieder das, was Ihr Sohn sagt.“' },
  { sagt: k => `„Der Herr Direktor. ${parkName(k)}, was darf ich buchen?“ Auf ihrem Bildschirm steht morgen noch ziemlich leer da.`, wahl: [
    ...Object.entries({ chor: ['event', 'Kirchenchor, eine Busladung'], schule: ['hauptsaison', 'Drei Schulklassen'], club: ['nebensaison', 'Stammtisch der Schaffner, ruhig'] }).map(([g, [sorte, text]]) => ({ text: `Für morgen: ${text}`, wenn: k => !einmalHeute('gruppe', k), sagt: GRUPPEN[g][1], wirkung: bucht(sorte, g) })),
    { text: 'Premium Day: 50 Plätze mehr', wenn: k => !einmalHeute('kontingent', k), sagt: '„Kürzer anstehen, mehr zahlen. Verkauft sich von allein.“', wirkung: kontingent('premium', 50) },
    { text: 'VIP: 5 Plätze mehr', wenn: k => !einmalHeute('kontingent', k), sagt: '„VIP heißt, dass jemand die Tür aufhält. Ich gebe es weiter.“', wirkung: kontingent('vip', 5) },
    { text: 'Wer kommt morgen?', wenn: k => einmalHeute('gruppe', k), sagt: k => `„Gebucht ist: ${GRUPPEN[k.s.flags['lounge-gruppe']]?.[0]}. Umbuchen geht nicht, sie packen schon.“` }, { text: 'Heute nichts' }] }] };

// ---------- 5: Check-in, später eine Schicht am Schalter ----------
const FAELLE = [
  ['Ein Herr will ein Surfbrett als Handgepäck mitnehmen. „Das ist ein Laptop“, sagt er.', 'Durchwinken', 'Es passt nicht ins Fach. Es passt auch nicht in den Gang. Der Herr sitzt jetzt darauf.', 'Aufgeben lassen', 'Er weint kurz. Das Brett nicht.'],
  ['Eine Dame mit einer Katze in der Handtasche. Die Katze schaut dich an.', 'Nichts gesehen', 'Die Katze blinzelt. Ihr habt jetzt ein Geheimnis.', 'Katze einchecken', 'Die Katze bekommt Platz 4A. Am Fenster. Die Dame sitzt hinten.'],
  ['Ein Koffer tickt. Der Besitzer sagt, es seien seine zwölf Wecker.', 'Glauben', 'Um Punkt klingeln alle zwölf. Drei Leute stehen auf und gehen zur Arbeit.', 'Aufmachen lassen', 'Zwölf Wecker. Und ein dreizehnter, von dem er nichts wusste.'],
  ['Eine Familie möchte „irgendwohin, wo es keine Rutschen gibt“.', 'In den Park schicken', 'Es gibt dort Rutschen. Die Eltern winken euch später sehr müde zu.', 'Nach Hause schicken', 'Sie umarmen sich. Der Kleinste fragt, ob es zu Hause Rutschen gibt.'],
  ['Übergepäck, 40 Kilo. Inhalt: Sand. „Vom letzten Urlaub“, sagt der Mann. „Er gehört mir.“', 'Zahlen lassen', 'Er zahlt. In sehr kleinen Münzen. Dazwischen ist Sand.', 'Hierlassen', 'Neben dem Schalter ist jetzt ein kleiner Strand. Er kommt gut an.'],
  ['Ein junger Mann hat keinen Ausweis. Aber ein sehr gutes Foto von seinem Ausweis.', 'Reicht', 'Er zeigt noch ein Foto vom Koffer. Den hat er auch vergessen.', 'Reicht nicht', 'Er ruft seine Mutter an. Die Mutter ruft euch an. Sie ist sehr nett.'],
  ['Ein Chor möchte wissen, ob Stimmen als Gepäck zählen.', 'Nein', 'Sie singen es dem Schalter vor. Es ist schön. Es dauert neun Minuten.', 'Nur der Bass', 'Der Bass brummt. Das Gepäckband auch. Sie verstehen sich.'],
];
const fall = (k, i) => FAELLE[Math.floor(rnd(k.l.tag, 41) * FAELLE.length + i * 2) % FAELLE.length];
const schicht = i => ({ id: `gast-${i}`, nur: true, sagt: k => `Gast ${i + 1} von 3. ${fall(k, i)[0]}`, wahl: [1, 3].map(a => ({ text: k => fall(k, i)[a], sagt: k => fall(k, i)[a + 1], weiter: i < 2 ? `gast-${i + 1}` : 'feierabend', wirkung: { ton: 'tap', laune: 2 } })) });
const BORDKARTE = { gib: { 'lounge-bordkarte': 1 }, flag: { 'lounge-koffer': true }, ton: 'tap' };
const KARTEN_ZAHL = k => ['Fünf', 'Sechs', 'Sieben', 'Acht'][Math.min(3, (k.alle?.length ? k.alle : k.team).filter(p => p === 'moshe' || !PERSONEN.includes(p)).length)]; // die fünf Rüthers sind immer dabei (familie.js), dazu, wer sonst noch in der Gruppe ist
const CHECKIN = { name: 'Herr Waage, Check-in', bild: B('waage'), ohneMerk: true, rede: [
  { wenn: k => schritt(k) === 5, sagt: 'Herr Waage heißt wirklich so. „Ein Koffer?“ Er stellt Hildegards Koffer auf das Band. Die Anzeige überlegt. „31 Kilo. Erlaubt sind 23.“', wahl: [
    { text: 'Was ist da drin?', weiter: 'koffer' },
    { text: 'Umpacken: alles anziehen', weiter: 'karte', dauert: 3, wirkung: { laune: 3, flag: { 'lounge-gepaeck': 'angezogen' }, effekt: { art: 'fliegt', gruppe: true, was: 'handtuch', farbe: '#B03B2B', n: 5, r: 1.5, pfuetze: false } }, sagt: 'Micha trägt jetzt drei Pullover, Viktor zwei Hosen und Christian den Wintermantel über dem Anzug. „23 Kilo genau“, sagt Herr Waage. „Sie sehen warm aus.“' },
    { text: 'Übergepäck zahlen', weiter: 'karte', wirkung: [{ wirkung: { flag: { 'lounge-gepaeck': 'gezahlt' } } }, { wirkung: k => anschreiben(k, 12 * satsJeEuro(k)) }], sagt: '„Acht Kilo mehr, zwölf Euro. Kommt auf den Lounge-Zettel.“ Hildegard sagt nichts. Sie sagt es sehr laut.' }] },
  { id: 'koffer', nur: true, sagt: 'Ein Bügeleisen, Stullen für 28 Tage, ein zweites Bügeleisen. „Falls das erste eins braucht“, sagt Hildegard.', wahl: [
    { text: 'Acht Kilo Stullen aufessen', weiter: 'karte', dauert: 6, wirkung: { satt: 60, laune: 4, flag: { 'lounge-gepaeck': 'gegessen' } }, sagt: 'Die ganze Familie isst schweigend neben der Waage. Dann: „23 Kilo.“ Herr Waage bekommt auch eine. „Junger Mann, Sie müssen was essen.“' },
    { text: 'Doch das Übergepäck', weiter: 'karte', wirkung: [{ wirkung: { flag: { 'lounge-gepaeck': 'gezahlt' } } }, { wirkung: k => anschreiben(k, 12 * satsJeEuro(k)) }], sagt: '„Zwölf Euro. Kommt auf den Lounge-Zettel.“' }] },
  { id: 'karte', nur: true, wirkung: BORDKARTE, sagt: k => `${KARTEN_ZAHL(k)} Bordkarten für einen Bus. „Der Koffer fährt vor und steht nachher in Suite 528. Der Transfer geht unten an der Glastür. Detlef will die Karten sehen, er sammelt sie.“`, wahl: [los(5, 'Zum Transfer')] },
  { wenn: k => schritt(k) > 0 && schritt(k) < 5, sagt: '„Erst die Buchung gegenüber, dann der Koffer. Sonst weiß der Koffer nicht, wohin.“' },
  { wenn: k => schritt(k) === 6, sagt: '„Die Karten haben Sie. Detlef steht unten an der Glastür. Er wartet nicht gern. Er wartet aber.“' },
  { sagt: '„Der Herr Direktor. Ich müsste mal kurz weg.“ Er zeigt auf den Schalter. „Drei Leute. Sie sind doch Führungskraft.“', wahl: [
    { text: 'Schicht übernehmen, drei Gäste', wenn: k => !einmalHeute('schicht', k), weiter: 'gast-0' }, { text: 'Heute nicht' }] },
  schicht(0), schicht(1), schicht(2),
  { id: 'feierabend', nur: true, sagt: 'Herr Waage ist zurück und riecht nach Brezel. „Niemand hat sich beschwert. Das ist neu.“ Aus dem Trinkgeldglas gibt es die Hälfte.', wirkung: k => { k.s.flags['lounge-schicht-tag'] = k.l.tag; wirke({ sats: 600, laune: 4, zaehle: 'lounge-schichten', tagebuch: 'Eine Schicht am Check-in. Drei Gäste, keine Beschwerde.' }, k); }, wahl: [{ text: 'Gern geschehen' }] }] };

// ---------- 6: Transfer, hin und zurück ----------
const BUS = [[90, 0.3], [120, 0.4], [150, 0.6]].map(([f, t]) => ({ f, t, type: 'sawtooth', g: 0.12 }));
const zumPark = k => wirke({ dauert: 35, ton: BUS, versetze: { karte: 'park', at: [282, 420] } }, k), zurLounge = k => wirke({ dauert: 35, ton: BUS, versetze: { karte: L, at: [9, 10] } }, k);
const konto = k => k.env?.sats?.get?.() ?? 0, reicht = k => konto(k) >= offenerBetrag(k);
const zahlen = nach => [{ text: k => (reicht(k) ? `Zettel zahlen, ${zahl(offenerBetrag(k))} Sats` : `Zettel zahlen, ${zahl(konto(k))} von ${zahl(offenerBetrag(k))} Sats, mehr ist nicht da`), wenn: k => offenerBetrag(k) > 0 && konto(k) > 0, wirkung: zahle, weiter: nach,
  sagt: k => (offenerBetrag(k) ? `Er schreibt den Zettel um. „Bleiben ${zahl(offenerBetrag(k))}.“ Dann steckt er ihn wieder ein.` : '„Stimmt so.“ Er reißt den Zettel durch.') }]; // nach dem Buchen gefragt: offen ist, was fehlt
const DETLEF = { name: 'Detlef, Transfer', bild: B('detlef'), ohneMerk: true, rede: [
  { wenn: k => schritt(k) === 6, sagt: k => `„Bordkarten?“ Detlef stempelt sie einzeln ab, mit einem Gesicht, als würde er etwas unterschreiben, das er bereut.${mitZettel(k)}`, wahl: [
    ...zahlen('los'), { text: 'Kommt aufs Zimmer', wenn: k => offenerBetrag(k) > 0, weiter: 'los', sagt: '„Zimmer 528. Natürlich.“ Er steckt den Zettel wieder ein. Er vergisst ihn nicht.' }, { text: 'Kann losgehen', wenn: k => !offenerBetrag(k), weiter: 'los' }] },
  { id: 'los', nur: true, sagt: 'Der Bus hat Vorhänge. Draußen Felder, Wald, dann ein Schornstein, der sich dreht. „Schornsteine drehen sich nicht“, sagt Micha. Dieser schon.', wahl: [
    { text: 'Aussteigen', wirkung: [{ wirkung: k => { weiter(k, 6); } }, { wirkung: { nimm: { 'lounge-bordkarte': 1 }, tagebuch: 'Flughafen-Lounge, Bordkarten für einen Bus, 35 Minuten Fahrt. Dann ein Schornstein, der sich dreht.' } }, { wirkung: zumPark }], sagt: 'Endstation Haupteingang. Geradeaus durch das Drehkreuz, dahinter das Stahltor. Davor warten drei Leute in Mänteln.' }] },
  { wenn: k => schritt(k) > 0 && schritt(k) < 6, sagt: '„Ohne Bordkarte fährt hier keiner. Check-in ist da oben rechts.“' },
  { wenn: istZu, sagt: '„Lounge ist zu, auf Ihre Anordnung. Sommer und Waage sind schon weg. Ich fahre Sie noch zurück, dann ist auch für mich Schluss.“', wahl: [{ text: 'Einsteigen', wirkung: zumPark, sagt: 'Endstation Haupteingang. Der Bus fährt leer weiter, in die Halle.' }, { text: 'Noch nicht' }] },
  { sagt: k => `„Zurück in den Park? ${parkName(k)}, 35 Minuten, wie immer.“${mitZettel(k)}`, wahl: [{ text: 'Einsteigen', wirkung: zumPark, sagt: 'Endstation Haupteingang.' }, ...zahlen('fertig'), { text: 'Noch nicht' }] },
  { id: 'fertig', nur: true, sagt: '„Der Bus steht vor der Tür.“', wahl: [{ text: 'Einsteigen', wirkung: zumPark, sagt: 'Endstation Haupteingang.' }, { text: 'Noch nicht' }] }] };
const UWE = { name: 'Uwe, Shuttle', bild: B('detlef'), ohneMerk: true, rede: [
  { wenn: k => schritt(k) > 0, sagt: '„Uwe. Nicht Detlef, das ist mein Bruder. Zum Stahltor geradeaus, durch das Drehkreuz. Man wartet auf Sie.“' },
  { wenn: istZu, sagt: '„Uwe. Nicht Detlef, das ist mein Bruder. Die Lounge ist zu, auf Ihre Anordnung. Der Bus steht in der Halle. Ich stehe hier, das ist mein Platz.“', wahl: [{ text: 'Die Lounge wieder öffnen', wirkung: { flagWeg: LOUNGE, ruf: { personal: 1 } }, sagt: 'Er telefoniert zwei Worte lang. Dann biegt der Bus um die Ecke. Mit Vorhängen.' }, { text: 'Bleibt zu' }] },
  { sagt: k => `„Uwe. Nicht Detlef, das ist mein Bruder. Zum Flughafen, in die Lounge? 35 Minuten.“${mitZettel(k)}`, wahl: [{ text: 'Zur Lounge am Flughafen', wirkung: zurLounge, sagt: 'Der Bus hat immer noch Vorhänge.' }, ...zahlen('danke'), { text: 'Heute nicht' }] },
  { id: 'danke', nur: true, sagt: '„Ich sage es Detlef. Der freut sich. Man sieht es ihm nicht an.“', wahl: [{ text: 'Zur Lounge am Flughafen', wirkung: zurLounge }, { text: 'Heute nicht' }] }] };

for (const [id, r] of [['an-3', k => NISCHEN[naechste(k) || 'maschinen']], ['an-4', BUCHUNG], ['an-5', CHECKIN], ['an-6', DETLEF]]) redeZu(id, r);

// ---------- Leute ----------
const fest = (id, name, bildName, ort, at, tut, rede, nah = [], vor) => ({ ...(vor && { vor }), id: `lounge-${id}`, name, zeigName: true, nachts: true, tags: ['personal'], bild: B(bildName), tag: [{ von: '05:30', ort, at, tut }, ...(['uwe', 'detlef'].includes(id) ? [] : [FREI])], nah, rede });
const steht = (von, bis, ort, at, tut, mehr) => [{ von: '05:30', weg: true }, { von, ort, at, tut, ...mehr }, { von: bis, weg: true }, FREI];
const REISENDE = [
  ['tasche', 'Mann mit Laptoptasche', { hemd: '#3F5E8C', hose: '#28282F', kurz: false, brille: true, haar: '#5A3A1E' }, '06:00', '20:30', `${L}.checkin`, [16, 8], '„Ich stehe hier seit gestern. Es gibt vorn keinen Schalter für Leute, die stehen.“'],
  ['paar', 'Frau mit zwei Koffern', { hemd: '#F28FB0', hose: '#5A3A1E', haar: '#F2C94C', kurz: false }, '07:10', '19:40', `${L}.checkin`, [17, 8], '„Zwei Koffer, zwei Kilo. Im zweiten ist der erste.“'],
  ['kind', 'Kind mit Flugzeug', { hemd: '#F2994A', hose: '#26509E', haar: '#8A5D36', kurz: true }, '08:00', '18:30', `${L}.vorschau`, [9, 4], '„Das große da draußen hat zwei Motoren. Meins hat keinen und fliegt trotzdem.“'],
];
export const figuren = [
  fest('sommer', 'Frau Sommer, Buchung', 'sommer', `${L}.buchung`, [3, 5], 'tippt', BUCHUNG.rede, ruft('an-4', 'Hier wäre die Buchung!', 3), [3, 7]),
  fest('waage', 'Herr Waage, Check-in', 'waage', `${L}.checkin`, [15, 5], 'wiegt', CHECKIN.rede, ruft('an-5', 'Der Koffer, bitte. Aufs Band.', 3), [15, 7]),
  fest('detlef', 'Detlef, Transfer', 'detlef', `${L}.transfer`, [11, 10], 'wartet am Bus', DETLEF.rede, ruft('an-6', 'Einmal zum Park? Bordkarten!', 2.5)),
  fest('uwe', 'Uwe, Shuttle', 'detlef', 'park', [284, 420], 'wartet am Bus', UWE.rede),
  fest('bar', 'Mira, Erfrischungen', 'bar', `${L}.erfrischung`, [12, 4], 'füllt nach', [{ sagt: '„Kaffee und Saft sind frei. Beim Rest schreibe ich mit. Ich schreibe schön.“', wahl: [{ text: 'Was gibt es?', tun: { karte: 'lounge-bar' } }, { text: 'Danke' }] }]),
  ...REISENDE.map(([id, name, look, von, bis, ort, at, satz]) => ({ id: `lounge-${id}`, name, look, tag: steht(von, bis, ort, at, 'wartet'), rede: [{ sagt: satz }] })),
  ...[1, 2, 3].map(i => ({ id: `lounge-schlaf-${i}`, name: 'Schläft', look: { hemd: ['#9B6BDF', '#5BB55A', '#BEC4CC'][i - 1], hose: '#28282F', kurz: false, haar: ['#28282F', '#D4C59A', '#8A5D36'][i - 1] }, nachts: true, tag: [{ von: '05:30', ort: `${L}.sitzgruppe-ost`, platz: 'sitz', i, tut: 'schläft' }], rede: [{ sagt: ['Er schläft mit offenem Mund. Auf dem Schoß eine Bordkarte von letztem Dienstag.', 'Sie schläft und hält dabei ihren Kaffee gerade. Respekt.', 'Er murmelt „Gate geändert“ und dreht sich um.'][i - 1], wahl: [{ text: 'Zudecken', wirkung: { laune: 2, zaehle: 'lounge-zugedeckt', effekt: { art: 'steigt', was: 'z', n: 3 } }, sagt: 'Hildegard hat dafür immer eine Decke dabei.' }, { text: 'Schlafen lassen' }] }] })),
  // Die Reisegruppe, die gestern gebucht wurde, ist heute wirklich da
  ...Array.from({ length: 9 }, (_, i) => ({ id: `lounge-gruppe-${i + 1}`, name: i ? 'Reisegruppe' : 'Reiseleitung', look: { hemd: i ? ['#3FC1B0', '#E0634C', '#F2C94C', '#3F8EF5'][i % 4] : '#F2994A', hose: '#28282F', kurz: false, aermel: true, haar: ['#5A3A1E', '#BEC4CC', '#F2C94C'][i % 3] }, tag: auftritt('lounge-reisegruppe', 'park', [276.2 + (i % 3) * 1.3, 406.4 + Math.floor(i / 3) * 1.3] /* auf dem großen Zahnrad vor dem Eingang: Am Tor stehen Übergabe und Finale */, 'wartet auf den Rest'),
    rede: [{ sagt: k => (i ? { chor: '„Mi-mi-mi. Verzeihung. Wir singen uns ein. In der Achterbahn trifft man den hohen Ton von allein.“', schule: '„Herr Lehrer hat gesagt, wir sollen zusammenbleiben. Herr Lehrer ist weg.“', club: '„Abfahrt laut Aushang alle 62 Sekunden. Ich habe 63 gemessen.“' }[k.s.flags['lounge-gruppe']] || '„Wir gehören dazu. Wozu, sagt uns gleich einer.“' : '„Achtunddreißig, neununddreißig. Es waren vierzig. Es sind nie vierzig.“') }] })),
];
export const minute = k => {
  if (istZu(k) !== k.l.ereignisse.includes(ZU)) wirke(istZu(k) ? { loese: { [ZU]: 1410 } } : { loeseAus: ZU }, k); // Tagespläne dürfen nur nach Ereignissen fragen
  // am Tag nach der Buchung steht die Gruppe von 9:30 bis 14 Uhr vor dem Haupteingang
  const f = k.s.flags; if (f['lounge-gruppe-tag'] === k.l.tag - 1 && k.l.min > 570 && k.l.min < 840 && !(k.s.eigen?.['lounge-reisegruppe']?.bis > k.l.min)) wirke({ loese: { 'lounge-reisegruppe': Math.max(5, 840 - k.l.min) } }, k);
};
// „Man hört“: Nach der ersten Stunde steht hier immer, was die Lounge gerade hergibt
const gehoert = k => {
  if (schritt(k) || stunde(k)) return [];
  const f = k.s.flags, wer = GRUPPEN[f['lounge-gruppe']]?.[0], tag = f['lounge-gruppe-tag'];
  return [wer && tag === k.l.tag ? { id: 'lounge-morgen', text: `Morgen ab halb zehn vor dem Haupteingang: ${wer}` } : wer && tag === k.l.tag - 1 && k.l.min < 840 ? { id: 'lounge-heute', jetzt: k.l.min > 570, text: `Vor dem Haupteingang, von halb zehn bis 14 Uhr: ${wer}` }
    : istZu(k) ? { id: 'lounge-geschlossen', text: 'Die Lounge am Flughafen ist zu. Uwe steht trotzdem vor dem Haupteingang' }
    : { id: 'lounge-buchung', jetzt: true, text: k.karte === L ? 'Für morgen ist noch keine Reisegruppe gebucht. Frau Sommer hat Zeit' : 'Für morgen ist noch keine Reisegruppe gebucht. Uwes Bus vor dem Haupteingang fährt zur Lounge am Flughafen', ...(k.karte === L && { ort: `${L}.buchung` }) }];
};
NICHT_IM_PROGRAMM.add('lounge-reisegruppe').add(ZU);
const auskunft = (id, at, name, text) => ({ id: `lounge-${id}`, karte: L, at, name, art: 'ansehen', rede: [{ sagt: text }] });

export default {
  id: 'lounge', figuren, schichten: [bild],
  ereignisse: [{ id: 'lounge-reisegruppe', name: 'Reisegruppe', chance: 0, still: true, dauer: 270 }, { id: ZU, name: 'Lounge geschlossen', chance: 0, still: true, dauer: 60 }],
  karten: [BAR],
  dinge: {
    'lounge-bordkarte': { name: 'Bordkarte, für einen Bus', text: 'Reihe 1, Fenster. Der Bus hat Vorhänge.', stapel: 4, bild: B('bordkarte') },
    'lounge-kugel': { name: 'Schneekugel mit allen vier Welten', text: 'Schornstein, Leuchtturm, Pyramide, Eisberg. Schütteln hilft.', stapel: 1, bild: B('kugel'), benutzen: { bleibt: true, wirkung: { laune: 2, ton: [{ f: 1800, f2: 1200, t: 0.4, type: 'sine', g: 0.08 }], effekt: { art: 'fliegt', gruppe: true, was: 'ball', farbe: '#FFFFFF', n: 24, r: 3, ms: 2600, pfuetze: false } }, sagt: 'Kurz schneit es in allen vier Welten. Draußen auch ein bisschen.' } },
  },
  sammlungen: [{ id: 'lounge-welten', name: 'Vier Welten im Kleinen', text: 'Die Nischen in der Flughafen-Lounge.', bild: B('kugel'), eintraege: Object.entries(WELTEN).map(([w, W]) => ({ id: `lounge-${w}`, name: W.name, text: NISCHE[w][2], hinweis: 'Lounge, oben an der Wand: ausprobieren', bild: B(w) })), belohnung: [{ alle: true, text: 'Eine Schneekugel mit allen vieren', wirkung: { gib: { 'lounge-kugel': 1 } } }] }],
  punkte: [
    ...Object.keys(WELTEN).map(w => ({ id: `lounge-nische-${w}`, karte: L, at: [WELTEN[w].nische[0], 2], name: WELTEN[w].name, art: 'ansehen', zeichen: 'lupe', rede: NISCHEN[w].rede })),
    { id: 'lounge-tresen', karte: L, at: [10, 3], name: 'Erfrischungen', art: 'essen', tun: { karte: 'lounge-bar' } },
    auskunft('modell', [10, 6], 'Modell des Parks', k => { const u = parkuhr(k); return `${parkName(k)} auf einem Tisch: 560 Schritte lang, 560 breit, hier sind es sieben. ${schritt(k) ? 'Vier Lämpchen, alle aus. Daneben steht: „Leuchtet, wenn offen.“' : u?.offen ? 'Die vier Lämpchen zeigen, wie voll es gerade ist. Grün ist Platz, Rot ist Samstag.' : 'Die Lämpchen sind aus. Im Park ist gerade zu.'}`; }),
    auskunft('waage-koffer', [19, 6], 'Gepäckwaage', 'Micha stellt sich drauf. „Die geht falsch“, sagt Micha.'),
  ],
  gehoert,
  on: { minute },
};
