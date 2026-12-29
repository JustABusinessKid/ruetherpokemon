// Park-Welt, Paket „bekannte“: Moshe im Park. Er verkauft Pakete, die es nicht gibt (fuehrung.js). Witze gehen nur über das Geschäft.
import { plan, figur, SCHOEN, TSCHUESS, preis, zahl, stoert } from './hilfe.js';
import { MO, KASSE, ENDE, TREFF, Z, phase, klagt, GESCHAEFT, ENDREDE } from './fuehrung.js';

const GELB = '#F2C94C', schild = { hand: 'schild', handFarbe: GELB };
const DAUER = 'bekannte-moshe-kennt';
const wahl = [
  { text: 'Was ist im VIP-Paket drin?', sagt: k => (Z(k).anteil === 'offiziell' ? 'Das, was draufsteht. Ich weiß. Ich muss mich auch erst daran gewöhnen.' : `Modul eins: Exklusivität. Modul zwei: mehr Exklusivität. Dazu die geheimen Gänge, mit dem Eigentümer persönlich. ${preis(k, 'vip') ? `An der Kasse kostet VIP ${zahl(preis(k, 'vip'))} Euro. Bei mir auch. Aber mit Laminat.` : 'Zweihundert Euro. Mit Laminat.'}`), wirkung: { flag: { [DAUER]: true } }, wahl: [
    { text: 'Der Eigentümer sind wir.', sagt: 'Sehen Sie? Es stimmt sogar. Das ist mir in dreißig Jahren noch nie passiert.' }, { text: 'Das gibt es doch gar nicht.', sagt: 'Noch nicht. Das nennt man Vorverkauf.' }] },
  { text: 'Wo stehen denn deine Käufer?', wenn: phase('wartet'), sagt: 'Beim Dschungelcamp, vor der Felswand. Da ist diese Tür, die aussieht wie Felsen. Ich hab gesagt: Klopfen Sie, bis einer kommt.', wirkung: { flag: { 'ziel-ort': TREFF, [DAUER]: true } }, wahl: [{ text: 'Ich geh hin.', wirkung: { reise: TREFF } }, { text: 'Lass sie klopfen.', sagt: 'Sie haben Nerven. Haben Sie schon mal über eine Karriere nachgedacht?' }] },
  { text: 'Gib mir auch so ein Paket.', wenn: { nicht: { hat: 'bekannte-vip-paket' } }, kostet: { sats: 70 }, zeige: 'immer', pleite: 'Moshe sieht dein Konto an. „Bei dem Stand gibt es nur das Paket Kohle.“', sagt: 'Für Familie nur 70 Sats. Glückwunsch! Sie dürfen ab sofort überall rein, wo Sie schon rein durften.', wirkung: { gib: { 'bekannte-vip-paket': 1 }, merke: { gekauft: 1 }, laune: 2 } },
  { text: 'Wir müssen über dein Geschäft reden.', wenn: k => (k.s.flags[DAUER] || Z(k).touren > 0) && ['', 'fertig', 'abgesagt'].includes(Z(k).phase), weiter: 'geschaeft' },
  TSCHUESS,
];
const ABRECHNUNG = [
  { id: 'abrechnung', sagt: k => { const z = Z(k); return z.stimmung >= 75 ? 'Ich hab es bis hierher gehört. Vier zufriedene Leute. Das ist schlecht fürs Geschäft, die erwarten das jetzt. Wie machen wir weiter?' : z.stimmung >= 40 ? 'Keiner hat geschrien. In meiner Branche heißt das Bestnote. Wie machen wir weiter?' : 'Ich hab die Gesichter gesehen. Ich war kurz ein Baum. Wie machen wir weiter?'; }, wahl: [...GESCHAEFT, { text: 'Später.', sagt: 'Später ist mein Lieblingstermin.' }] }];
for (const e of ENDREDE) e.wahl[0].tun.rede.rede = ABRECHNUNG;

const steht = (tut, spruch, mehr = {}) => ({ ort: ENDE, als: schild, tut, spruch, ...mehr });
export const moshe = figur({
  id: MO, name: 'Moshe', gesicht: 'moshe', rahmen: GELB, tags: ['verkaeufer'], look: { hemd: '#28282F', hose: '#28282F', kurz: false, hand: 'klemmbrett' }, wahl, sonst: 'Nur heute. Heute ist jeden Tag.',
  tag: plan([
    ['05:30', { weg: true }],
    ['08:30', { ort: KASSE, platz: 'treff', als: schild, tut: 'verkauft am Verteilerplatz das Paket Diamant', spruch: ['VIP-Paket Diamant! Nur heute! Es sind noch drei da! Das ist eine Zahl, kein Versprechen!', 'Die Kasse verkauft Eintritt. Ich verkaufe das Gefühl, dass man schon drin ist.', 'Gleich hinter dem Tor sind die Leute am glücklichsten. Da muss man stehen. Fachlich gesehen.'] }],
    ['10:30', [steht('steht am Tempelplatz und kennt keinen', ['Vier Leute vor einer Felswand? Seh ich zum ersten Mal. Also: von hier aus.', 'Ich liefere immer. Nur nicht immer das, was bestellt war.', 'Das Paket gibt es in Silber, Gold, Diamant und Raten.'], { wenn: SCHOEN }),
      steht('verkauft am Tempelplatz trockene Plätze', ['Regenschutz VIP: Sie stellen sich unter mein Schild. Zehn Minuten, zehn Euro.', 'Bei dem Wetter sind alle entscheidungsfreudig. Hauptsache, es geht schnell.'], { als: { hand: 'schirm', handFarbe: GELB } })]],
    ['17:30', { ort: 'park.tor', als: schild, tut: 'verkauft am Tor Erinnerungen an heute', spruch: ['Sie gehen schon? Nehmen Sie den Tag mit! Als Zertifikat!', 'Am Ausgang sind die Leute müde. Müde Leute sagen Ja, damit es aufhört.'] }],
    ['19:20', { ort: 'park.hafenbecken', platz: 'aussicht', nr: 1, als: schild, wenn: SCHOEN, tut: 'verkauft Stehplätze für die Abendshow', spruch: ['Stehplatz, erste Reihe! Der Platz ist kostenlos. Das Stehen berechne ich.', 'Die Fontäne ist von mir empfohlen. Sie weiß es nur nicht.'] }],
    ['20:30', { ort: 'park-hafenhotel.hotelbar', platz: 'theke', nr: 3, als: { hand: 'glas' }, tut: 'rechnet an der Hotelbar den Tag schön', spruch: ['Verkauft: vier. Geliefert: vier Laminate. Beschwerden: Die kommen erst morgen.', 'Christian und ich verstehen uns. Er verkauft Kurse, ich verkaufe Pakete. Keiner von uns hat ein Lager.'] }],
    ['22:45', { weg: true }],
  ].map(([v, e]) => [v, v === '19:20' ? [e, { ort: 'park-hafenhotel.lobby', als: schild, tut: 'verkauft in der Hotelhalle Zimmer mit Türen', spruch: ['Suite mit Hafenblick? Da ist schon einer mit Brille dran. Aber ich hätte einen Flur mit Hafenblick.', 'In der Lobby kenne ich mich aus. Lobbys sind überall gleich. Nur die Security nicht.'] }] : e]), [
    { ab: '08:30', bis: '20:30', ort: 'park.verteilerplatz', als: schild, wenn: { ereignis: 'sicherheit-raeumung' }, tut: 'verkauft bei der Räumung Plätze in der Schlange nach draußen', spruch: ['Sammelplatz VIP! Dieselbe Wiese, aber mit Laminat!', 'Bleiben Sie ruhig. Und bleiben Sie Kunde.'] },
  ]),
  vorweg: [
    { wenn: k => Z(k).alt, sagt: 'Das? Das ist kein VIP-Paket. Das ist ein Premium-Moment. Andere Firma. Andere Farbe. Derselbe Felsen.', wirkung: k => { Z(k).alt = false; }, wahl },
    { wenn: { merk: { ehrlich: 1 } }, einmal: 'immer', sagt: 'Sie haben vier Kunden die Wahrheit gesagt. Einfach so. Am helllichten Tag. Wissen Sie, was das kostet? Achthundert Euro. Ich hab es in Münzen gezählt.', wirkung: { ruf: { familie: 1 } }, wahl },
    { wenn: { merk: { schuld: 1 } }, sagt: 'Sie haben für mich zurückgezahlt? Ich zahl das zurück. In Raten. Hier ist die erste. Es ist auch die letzte.', wirkung: { merke: { schuld: 0 }, sats: 120 }, wahl },
    { wenn: klagt, sagt: 'Am Informationspunkt? Zwei Leute? Kenne ich nicht. Hab ich nie gesehen. Der Große heißt Pohl. Vermutlich.', wahl },
    { wenn: stoert('stillstand', 'gewitter'), einmal: 'tag', sagt: 'Alles steht. Perfekt. Wer nicht fahren kann, hört zu. Ich hab heute schon zweimal Diamant erklärt.', wahl },
    { id: 'geschaeft', nur: true, sagt: k => ({ halb: 'Partner! Was gibt es? Die Hälfte ist unterwegs.', offiziell: 'Ich hab jetzt eine Kasse. Mit Schublade. Ich mach sie manchmal nur so auf.', schluss: 'Ich hab doch schon aufgehört. Ich stehe hier privat. Mit Schild.' }[Z(k).anteil] || 'Mein Geschäft? Gern. Wollen Sie rein oder raus?'), wahl: [...GESCHAEFT, TSCHUESS] },
  ],
  nah: [
    { wenn: phase('laeuft'), r: 4, sagt: 'Ich kenne Sie nicht! Machen Sie weiter so!' },
    { wenn: { hat: 'bekannte-vip-paket' }, r: 3, sagt: 'Ah, Diamant! Man sieht es Ihnen an!' },
    { r: 3, sagt: ['VIP? Sie sehen nach VIP aus.', 'Nur noch drei Stück! Von was auch immer!', 'Kennen Sie schon die Gänge? Ich auch nicht!'] },
  ],
  plausch: [
    ['Und was ist da drin?', 'Alles.', 'Und was genau?', 'Alles Genaue.'],
    ['Haben Sie eine Lizenz?', 'Ich habe ein Schild.', 'Das ist nicht dasselbe.', 'Es ist größer.'],
    ['Kann man das umtauschen?', 'Selbstverständlich. In dasselbe.'],
  ],
});
