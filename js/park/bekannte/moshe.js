// Park-Welt, Paket „bekannte“: Moshe im Park. Er verkauft Pakete, die es nicht gibt (fuehrung.js). Witze gehen nur über das Geschäft.
import { plan, figur, SCHOEN, TSCHUESS, preis, zahl, stoert } from './hilfe.js';
import { MO, KASSE, ENDE, TREFF, Z, phase, klagt, kannReden, heisst, GESCHAEFT, ENDREDE } from './fuehrung.js';
import { imAmt } from '../simwelt.js';
import { FLUG } from '../leitstand/flug.js';

const GELB = '#F2C94C', schild = { hand: 'schild', handFarbe: GELB };
const DAUER = 'bekannte-moshe-kennt';
const wahl = [
  { text: 'Was ist im VIP-Paket drin?', wenn: k => Z(k).anteil !== 'schluss', sagt: k => (Z(k).anteil === 'offiziell' ? 'Das, was draufsteht. Ich weiß. Ich muss mich auch erst daran gewöhnen.' : `Modul eins: Exklusivität. Modul zwei: mehr Exklusivität. Dazu die geheimen Gänge, mit dem Eigentümer persönlich. ${preis(k, 'vip') ? `An der Kasse kostet VIP ${zahl(preis(k, 'vip'))} Euro. Bei mir auch. Aber mit Laminat.` : 'Zweihundert Euro. Mit Laminat.'}`), wirkung: { flag: { [DAUER]: true } }, wahl: [
    { text: 'Der Eigentümer sind wir.', sagt: 'Sehen Sie? Es stimmt sogar. Das ist mir in dreißig Jahren noch nie passiert.' }, { text: 'Das gibt es doch gar nicht.', sagt: 'Noch nicht. Das nennt man Vorverkauf.' }] },
  { text: 'Wo stehen denn deine Käufer?', wenn: phase('wartet'), sagt: 'Beim Dschungelcamp, vor der Felswand. Da ist diese Tür, die aussieht wie Felsen. Ich hab gesagt: Klopfen Sie, bis einer kommt.', wirkung: { flag: { 'ziel-ort': TREFF, [DAUER]: true } }, wahl: [{ text: 'Ich geh hin.', wirkung: { reise: TREFF } }, { text: 'Lass sie klopfen.', sagt: 'Sie haben Nerven. Haben Sie schon mal über eine Karriere nachgedacht?' }] },
  { text: 'Gib mir auch so ein Paket.', wenn: [{ nicht: { hat: 'bekannte-vip-paket' } }, k => Z(k).anteil !== 'schluss'], kostet: { sats: 70 }, zeige: 'immer', pleite: 'Moshe sieht dein Konto an. „Bei dem Stand gibt es nur das Paket Kohle.“', sagt: 'Für Familie nur 70 Sats. Glückwunsch! Sie dürfen ab sofort überall rein, wo Sie schon rein durften.', wirkung: { gib: { 'bekannte-vip-paket': 1 }, merke: { gekauft: 1 }, laune: 2 } },
  { text: 'Was zeigst du den Investoren?', wenn: imAmt, sagt: 'Alles, und zwar schnell. Neunzig Sekunden mit der Drohne: vier Welten, ein Keller, keine Fragen. Wer blinzelt, hat Anteile.', wahl: [{ text: 'Mitfliegen', tun: { aktivitaet: FLUG } }, { text: 'Später.' }] },
  { text: 'Wir müssen über dein Geschäft reden.', wenn: k => (k.s.flags[DAUER] || Z(k).touren > 0) && ['', 'fertig', 'abgesagt'].includes(Z(k).phase), weiter: 'geschaeft' },
  TSCHUESS,
];
const ABRECHNUNG = [
  { id: 'abrechnung', sagt: k => { const z = Z(k); return !kannReden(k) ? 'Wir haben uns geeinigt. Per Handschlag. Mehr Vertrag gab es bei mir noch nie.' : z.stimmung >= 75 ? 'Ich hab es bis hierher gehört. Vier zufriedene Leute. Das ist schlecht fürs Geschäft, die erwarten das jetzt. Wie machen wir weiter?' : z.stimmung >= 40 ? 'Keiner hat geschrien. In meiner Branche heißt das Bestnote. Wie machen wir weiter?' : 'Ich hab die Gesichter gesehen. Ich war kurz ein Baum. Wie machen wir weiter?'; }, wahl: [...GESCHAEFT, { text: 'Später.', sagt: 'Später ist mein Lieblingstermin.' }] }];
for (const e of ENDREDE) e.wahl[0].wirkung.besuch.rede = ABRECHNUNG;

// Was er sagt, hängt daran, was heute mit seinem Geschäft ist: Verkaufstag, keiner (bekannte-ruhetag) oder „Schluss damit“ (bekannte-umfirmiert); die stillen Ereignisse setzt zeichen.js
const RUHT = { ereignis: 'bekannte-ruhetag' }, AUS = { ereignis: 'bekannte-umfirmiert' }, FUEHRT = { ereignis: 'bekannte-tour' };
const heute = (l, sonst) => k => { const x = l[Z(k).phase] ?? sonst; return typeof x === 'function' ? x(k) : x; };
const nochDa = 'Vier Leute vor einer Felswand? Seh ich zum ersten Mal. Also: von hier aus.';
export const moshe = figur({
  id: MO, name: 'Moshe', gesicht: 'moshe', rahmen: GELB, tags: ['verkaeufer'], look: { hemd: '#28282F', hose: '#28282F', kurz: false, hand: 'klemmbrett' }, wahl, sonst: 'Nur heute. Heute ist jeden Tag.',
  tag: plan([
    ['05:30', { weg: true }],
    ['08:30', { ort: 'park.tor', at: [284, 391], als: schild, tut: 'steht vor dem Tor und übt sein Lächeln', spruch: ['Um neun macht das Tor auf. Ich bin vorher da. Das ist mein ganzer Vorsprung.', 'Die Leute in der Schlange sind noch frisch. Frische Leute stellen Fragen. Ich warte, bis sie drin sind.'] }],
    ['09:00', [{ ort: KASSE, platz: 'treff', als: schild, wenn: AUS, tut: 'steht am Verteilerplatz und verkauft ausdrücklich nichts', spruch: ['Ich firmiere um. Das ist wie Umziehen, nur ohne Möbel.', 'Führungen? Hab ich aufgehört. Ich halte das Schild nur noch, weil es mir steht.'] },
      { ort: KASSE, platz: 'treff', als: schild, wenn: RUHT, tut: 'wirbt am Verteilerplatz für die nächste Führung', spruch: ['Diamant ist für heute ausverkauft. Ausverkauft klingt besser als: Es kommt keiner.', 'Die nächste Führung gibt es bald. Bald ist ein Fachbegriff.', 'Heute berate ich nur. Beraten ist Verkaufen, aber man sitzt gerader.'] },
      { ort: KASSE, platz: 'treff', als: schild, tut: 'verkauft am Verteilerplatz das Paket Diamant', spruch: ['VIP-Paket Diamant! Nur heute! Es sind noch drei da! Das ist eine Zahl, kein Versprechen!', 'Die Kasse verkauft Eintritt. Ich verkaufe das Gefühl, dass man schon drin ist.', 'Gleich hinter dem Tor sind die Leute am glücklichsten. Da muss man stehen. Fachlich gesehen.'] }]],
    ['10:05', [{ ort: ENDE, at: [314, 185], als: schild, wenn: [SCHOEN, AUS], tut: 'steht am Tempelplatz und hat mit nichts etwas zu tun', spruch: ['Ich stehe hier privat. Das Schild ist auch privat.', 'Sieben Tage ohne Führung. Ich hab heute schon zweimal jemandem den Weg gesagt. Umsonst. Beides.'] },
      { ort: ENDE, at: [314, 185], als: schild, wenn: [SCHOEN, RUHT], tut: 'berät am Tempelplatz Leute, die nicht gefragt haben', spruch: ['Das Paket gibt es in Silber, Gold, Diamant und Raten. Nur eben nicht heute.', 'Ich liefere immer. Nur nicht immer das, was bestellt war. Heute war nichts bestellt.'] },
      { ort: ENDE, at: [314, 185], als: schild, wenn: SCHOEN, tut: 'steht am Tempelplatz und kennt keinen', spruch: [heute({ kauft: 'Die vier sind unterwegs zum Felsen. Ich bin unterwegs zu keinem Felsen.', wartet: nochDa, laeuft: 'Unter uns laufen gerade vier Leute herum und sind begeistert. Oder das Gegenteil. Ich hör nichts.', fertig: 'Die vier sind wieder oben. Alle vier! Das war nicht garantiert. Das stand sogar im Heft.', abgesagt: 'Umtausch ist heute der Trend. Vier Pakete raus, vier Pakete rein. Das Laminat ist weg.', verpasst: 'Sie haben den ganzen Tag gewartet? Dann war es ja lang genug für eine Führung.' }, nochDa), 'Ich liefere immer. Nur nicht immer das, was bestellt war.', 'Das Paket gibt es in Silber, Gold, Diamant und Raten.'] },
      { ort: ENDE, at: [314, 185], als: { hand: 'schirm', handFarbe: GELB }, tut: 'verkauft am Tempelplatz trockene Plätze', spruch: ['Regenschutz: Sie stellen sich unter mein Schild. Zehn Minuten, zehn Euro.', 'Bei dem Wetter sind alle entscheidungsfreudig. Hauptsache, es geht schnell.'] }]],
    ['17:30', [{ ort: ENDE, at: [314, 185], als: schild, wenn: FUEHRT, tut: 'wartet am Tempelplatz auf seine Reisegruppe', spruch: ['Die kommen gleich hier oben an. Ich will nur die Gesichter sehen. Von hinter dem Schild.', 'Eine Führung mit Überlänge. Das kostet woanders extra.'] },
      { ort: 'park.tor', als: schild, tut: 'verkauft am Tor Erinnerungen an heute', spruch: ['Sie gehen schon? Nehmen Sie den Tag mit! Als Zertifikat!', 'Am Ausgang sind die Leute müde. Müde Leute sagen Ja, damit es aufhört.'] }]],
    ['18:50', [{ ort: 'park.hafenbecken', at: [198, 176], als: schild, wenn: SCHOEN, tut: 'wartet am Hafen auf die Abendshow und verkauft Stehplätze', spruch: ['Stehplatz, erste Reihe! Der Platz ist kostenlos. Das Stehen berechne ich.', 'Die Fontäne ist von mir empfohlen. Sie weiß es nur nicht.'] },
      { ort: 'park-hafenhotel.lobby', als: schild, tut: 'verkauft in der Hotelhalle Zimmer mit Türen', spruch: ['Suite mit Hafenblick? Da ist schon einer mit Brille dran. Aber ich hätte einen Flur mit Hafenblick.', 'In Hotelhallen kenne ich mich aus. Drehtüren sind überall gleich. Nur die Security nicht.'] }]],
    ['20:30', { ort: 'park-hafenhotel.hotelbar', platz: 'theke', nr: 3, als: { hand: 'glas' }, tut: 'rechnet an der Hotelbar den Tag schön', spruch: [heute({ fertig: k => (Z(k).stimmung >= 40 ? 'Verkauft: vier. Geliefert: vier Laminate und eine Führung. So viel hab ich noch nie geliefert.' : 'Verkauft: vier. Geliefert: vier Laminate. Beschwerden: Die kommen erst morgen.'), abgesagt: 'Verkauft: vier. Zurückgegeben: vier. Unterm Strich hatte ich Gesellschaft.', verpasst: 'Verkauft: vier. Abgeholt: keiner. Der Felsen war aber da. Den hab ich geliefert.' },
      k => (Z(k).anteil === 'schluss' ? 'Verkauft: nichts. Beschwerden: keine. Das hängt anscheinend zusammen.' : 'Verkauft: heute nichts. Aber sehr viel angekündigt.')), k => (Z(k).anteil === 'schluss' ? 'Christian hat mir ein Glas hingestellt. Er sagt, so fängt jede Umfirmierung an.' : 'Christian und ich verstehen uns. Er verkauft Kurse, ich verkaufe Pakete. Keiner von uns hat ein Lager.')] }],
    ['22:45', { weg: true }],
  ], [
    { ab: '09:00', bis: '20:30', ort: 'park.verteilerplatz', als: schild, wenn: { ereignis: 'sicherheit-raeumung' }, tut: 'verkauft bei der Räumung Plätze in der Schlange nach draußen', spruch: ['Sammelplatz VIP! Dieselbe Wiese, aber mit Laminat!', 'Bleiben Sie ruhig. Und bleiben Sie Kunde.'] },
  ]),
  vorweg: [
    { wenn: k => Z(k).alt, sagt: 'Das? Das ist kein VIP-Paket. Das ist ein Premium-Moment. Andere Firma. Andere Farbe. Derselbe Felsen.', wirkung: k => { Z(k).alt = false; }, wahl },
    { wenn: { merk: { ehrlich: 1 } }, einmal: 'immer', sagt: 'Sie haben vier Kunden die Wahrheit gesagt. Einfach so. Am helllichten Tag. Ich hab denen erklärt, das sei ein Bonusmodul: Modul drei, Ehrlichkeit. Alle vier waren verwirrt. Eine hat Danke gesagt.', wirkung: { ruf: { familie: 1 } }, wahl },
    { wenn: { merk: { schuld: 1 } }, sagt: 'Sie haben für mich zurückgezahlt? 240 Sats? Hier. Alles, sofort. Und dazu ein Laminat, da steht „Danke“ drauf. Das ist das ehrlichste, das ich je gedruckt habe.', wirkung: { merke: { schuld: 0 }, sats: 240, laune: 3 }, wahl },
    { wenn: klagt, sagt: k => `Am Informationspunkt? Kenne ich nicht. Nie gesehen. ${heisst(Z(k).kommen[0])} redet am meisten. Vermutlich.`, wahl },
    { wenn: [stoert('stillstand', 'gewitter'), k => Z(k).anteil !== 'schluss'], einmal: 'tag', sagt: 'Alles steht. Perfekt. Wer nicht fahren kann, hört zu. Ich hab heute schon zweimal Diamant erklärt.', wahl },
    { id: 'geschaeft', nur: true, sagt: k => (!kannReden(k) ? 'Das haben wir doch besprochen. Nach der nächsten Führung reden wir neu.' : { halb: 'Partner! Was gibt es? Ich hab uns schon ein gemeinsames Schild gemalt. Ihr Name kommt noch drauf.', offiziell: 'Ich hab jetzt einen Stempel. „Gibt es wirklich“ steht drauf. Ich stemple alles. Auch die Bank da.', schluss: 'Ich hab doch schon aufgehört. Ich stehe hier privat. Mit Schild.' }[Z(k).anteil] || 'Mein Geschäft? Gern. Wollen Sie rein oder raus?'), wahl: [...GESCHAEFT, TSCHUESS] },
  ],
  nah: [
    { wenn: phase('laeuft'), r: 4, sagt: 'Ich kenne Sie nicht! Machen Sie weiter so!' },
    { wenn: { hat: 'bekannte-vip-paket' }, r: 3, sagt: 'Ah, Diamant! Man sieht es Ihnen an!' },
    { wenn: k => Z(k).anteil === 'schluss', r: 3, sagt: ['Ich verkaufe nichts! Fragen Sie mich ruhig!', 'Nur gucken. Ich gucke auch nur.'] },
    { r: 3, sagt: ['VIP? Sie sehen nach VIP aus.', 'Nur noch drei Stück! Von was auch immer!', 'Kennen Sie schon die Gänge? Ich auch nicht!'] },
  ],
  plausch: [
    ['Und was ist da drin?', 'Alles.', 'Und was genau?', 'Alles Genaue.'],
    ['Haben Sie eine Lizenz?', 'Ich habe ein Schild.', 'Das ist nicht dasselbe.', 'Es ist größer.'],
    ['Kann man das umtauschen?', 'Selbstverständlich. In dasselbe.'],
  ],
});
