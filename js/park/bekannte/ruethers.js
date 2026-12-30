// Park-Welt, Paket „bekannte“: Die fünf Rüthers haben einen Park gewonnen, und jeder macht daraus seinen eigenen Tag. Um Punkt sechs sitzt die Familie am langen Tisch im Tempelsaal;
// Christian vergisst es, wenn ihm keiner Bescheid sagt (Hildegards Auftrag; dann steht es über das stille Ereignis bekannte-um-sechs in seinem Tagesplan, siehe zeichen.js).
import { wirke } from '../../ibiza/kern.js';
import { plan, figur, SCHOEN, WEISS, merkTag, war, jetzt, dabei, TSCHUESS, leitung, imPark, zahl, teurer, billiger, stoert } from './hilfe.js';
import { stoerfaelle } from '../simwelt.js';

export const HI = 'bekannte-hildegard', CH = 'bekannte-christian', MI = 'bekannte-micha', RA = 'bekannte-ramona', VI = 'bekannte-viktor';
// Der lange Tisch links im Tempelsaal: fünf Stühle für die Familie, die anderen neun für euch
export const TISCH = { karte: 'park-pyramide', ort: 'park-pyramide.tempelsaal', x: 6.5, y: 9.5 }, PLATZ = { [HI]: 86, [CH]: 88, [MI]: 85, [RA]: 87, [VI]: 90 };
const name = k => (k.s.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane');
// Der Weg quer durch den Park dauert eine halbe Stunde: Wer von weit kommt, geht früher los. „wartet“ im tut heißt für den Rahmen: bricht zügig auf (sonst bis zu zwölf Minuten später)
const essen = (id, tut, spruch, als) => ({ ort: TISCH.ort, platz: 'sitz', nr: PLATZ[id], als, tut, spruch });
const erste = k => stoerfaelle(k)[0];
const SHOW = 'park.hafenbecken'; // Man sieht sie vom Nordkai, rechts neben Maitas Reihe; feste Felder, denn der Ort hat nur vier Aussichtsplätze
const show = (vorher, dann) => k => (k.l.min < 1170 ? vorher : dann); // sie beginnt um 19:30

// Hildegards Auftrag: Die Punkte führen dorthin, wo Christian gerade ist oder hingeht, und ziehen mit ihm um. Am nächsten Tag ist es zu spät
export function auftrag(k) {
  const f = k.s.flags, m = k.s.merk[HI], e = jetzt(k, CH); if (!f['bekannte-bescheid']) return;
  if (m?.auftrag !== k.l.tag) { f['bekannte-bescheid'] = false; (k.s.merk[HI] ||= {}).vertan = k.l.tag - 1; if (m && f['ziel-ort'] === m.wo) delete f['ziel-ort']; }
  else if (e && e.ort !== m.wo && !k.nahe?.([CH], 14)) { // steht man schon vor ihm, zeigen sie nicht an ihm vorbei
    if (!f['ziel-ort'] || f['ziel-ort'] === m.wo) f['ziel-ort'] = e.ort; m.wo = e.ort; }
}
export const ruetherZustaende = { 'bekannte-auftrag': { name: 'Christian Bescheid sagen', art: 'neutral', wenn: { flag: 'bekannte-bescheid', zeit: ['05:30', '18:00'] },
  erklaert: 'Hildegard hat gesagt: Um sechs ist Essen. Christian weiß es noch nicht. Die goldenen Punkte führen dorthin, wo er gerade ist oder gleich ankommt. Ihn antippen und Bescheid sagen, vor sechs.' } };

// ---------- Hildegard: hat den Tagesplan der Familie im Kopf, sechs Uhr ist sechs Uhr ----------
const UM_SECHS = { ereignis: 'bekannte-um-sechs' };
const hildegardWahl = [
  { text: 'Ich setz mich dazu.', wenn: { tut: 'sitzt am Tisch und wartet', zeit: ['17:55', '18:30'], einmal: 'bekannte-tisch' }, sagt: ['Hier. Neben mich. Hände gewaschen?', 'Setz dich gerade hin. Der Stuhl hat Geld gekostet. Unseres.'], tun: { aktivitaet: 'bekannte-abendessen' } },
  { text: 'Essen wir um sechs mit?', wenn: [{ zeit: ['16:30', '18:00'], einmal: 'bekannte-tisch' }, k => !war(HI, 'auftrag')(k) && !war(HI, 'tisch')(k)], wirkung: [merkTag(HI, 'tisch')], sagt: 'Was denn sonst. Im Tempelsaal, am langen Tisch. Ich sag der Dame mit dem Buch Bescheid. Reservieren, in der eigenen Pyramide. So weit kommt es noch.' },
  { text: 'Hast du was für mich zu tun?', wenn: [{ zeit: ['07:00', '17:40'], nicht: { flag: 'bekannte-bescheid' }, einmal: 'bekannte-auftrag' }, k => !!jetzt(k, CH)], sagt: k => `Sag Christian Bescheid. Um sechs ist Essen, im Tempelsaal in der Pyramide. Er ${jetzt(k, CH).tut}. Und er denkt, um sechs sei der Kurs.`,
    wirkung: k => { const e = jetzt(k, CH); Object.assign(k.s.merk[HI] ||= {}, { auftrag: k.l.tag, wo: e.ort }); wirke({ einmal: 'bekannte-auftrag', flag: { 'bekannte-bescheid': true, 'ziel-ort': e.ort } }, k); }, wahl: [{ text: 'Ich geh gleich los.', wirkung: k => { const e = jetzt(k, CH); if (e) wirke({ reise: e.ort }, k); } }, { text: 'Mach ich nachher.', sagt: 'Vor sechs. Nachher ist nach sechs.' }] },
  { text: 'Was kostet hier eigentlich eine Bratwurst?', wenn: teurer('erwachsene'), sagt: 'Zu viel. Und am Tor hat er auch aufgeschlagen. Ich hab ihm gesagt: Junge, die Leute haben Kinder. Er sagt, das sei der Markt. Der Markt ist mittwochs vor der Kirche.' },
  { text: 'Wo sind die anderen?', sagt: k => { const l = [[CH, 'Christian'], [MI, 'Micha'], [RA, 'Ramona'], [VI, 'Viktor']].map(([id, wer]) => [wer, jetzt(k, id)?.tut]); return l.some(q => q[1]) ? l.map(([wer, tut]) => (tut ? `${wer} ${tut}.` : `${wer} schläft.`)).join(' ') : 'Schlafen. Alle vier.'; } },
  TSCHUESS,
];
const hildegard = figur({
  id: HI, name: 'Hildegard', gesicht: 'hildegard', tags: ['familie'], look: { hemd: '#7A4E8A', hose: '#3b3b46', kurz: false }, wahl: hildegardWahl, sonst: 'Junge, zieh dir was an. Es ist Februar.',
  tag: plan([
    ['05:30', { weg: true }],
    ['07:00', { ort: 'park-hafenhotel.lobby', platz: 'sitz', nr: 4, als: { hand: 'tasche' }, tut: 'sitzt in der Hotelhalle und zählt, wer schon wach ist', spruch: ['Einer von fünf. Der eine bin ich.', 'Ein Hotel, ein Park, ein Leuchtturm. Und trotzdem steht keiner vor acht auf.', 'Das Frühstück ist reichlich. Ich hab eine große Tasche.'] }],
    ['08:45', { ort: 'park.info-ma', als: { hand: 'schirm' }, tut: 'verteilt am Eingang gute Ratschläge', spruch: ['Mütze! Schal! Und wer aufs Klo muss, geht jetzt.', 'Ich steh hier, bis der letzte Bus durch ist. Einer muss die Leute ja begrüßen.', 'Der junge Mann an der Auskunft weiß viel. Aber nicht, wie man sich anzieht.'] }],
    ['10:15', [{ ort: 'park.verteilerplatz', platz: 'sitz', nr: 1, wenn: SCHOEN, als: { hand: 'tasche' }, tut: 'sitzt auf der Bank und hat alles im Blick', spruch: ['Von hier sieht man, wer zu welchem Tor rennt. Rennen. Mit vollem Magen.', 'Das ist jetzt unsere Bank. Alle Bänke sind unsere. Man kommt gar nicht rum.'] },
      { ort: 'park-kesselhaus.gastraum', platz: 'sitz', nr: 6, als: { hand: 'teller' }, tut: 'wärmt sich im Kesselhaus auf', spruch: ['Bei dem Wetter bleibt man drin. Und isst. Beides ist gesund.', 'Die Suppe ist gut. Es fehlt Salz. Ich hab es der Küche gesagt. Persönlich.'] }]],
    ['12:00', { ort: 'park.dorfplatz', als: { hand: 'schirm' }, tut: 'sucht im Schnee Kinder ohne Mütze', spruch: ['Drei hab ich schon. Einer war dreißig. Der hat jetzt auch eine auf.', 'Der Schnee kommt aus Maschinen. Hinter dem Haus lag er früher umsonst.'] }],
    ['13:15', { ort: 'park-markthalle.staende', platz: 'sitz', nr: 4, als: { hand: 'teller' }, tut: 'vergleicht in der Markthalle die Preise', spruch: ['Ein Fischbrötchen kostet so viel wie früher ein Fisch. Mit Kutter.', 'Ich hab eine Stulle dabei. Aber gucken kostet nichts.'] }],
    ['14:45', { ort: 'park-premium-lounge.kamin', platz: 'sitz', nr: 2, tut: 'macht am Kamin die Augen zu', spruch: ['Ich schlafe nicht. Ich höre zu. Der Herr hinten links kauft ein Boot.', 'Hier drin ist es warm, und keiner schreit. Dafür zahlen die Leute extra.'] }],
    ['16:30', [{ ort: 'park.tempelplatz', platz: 'sitz', nr: 0, wenn: SCHOEN, als: { hand: 'tasche' }, tut: 'wartet am Tempelplatz auf sechs Uhr', spruch: ['Um sechs ist Essen. Es ist noch nicht sechs. Also warte ich hier.', 'Die Pyramide ist innen hohl. Das hätte man früher vollgestellt.'] },
      { ort: 'park-pyramide.vorhalle', platz: 'sitz', nr: 1, als: { hand: 'tasche' }, tut: 'wartet in der Vorhalle auf sechs Uhr', spruch: ['Drinnen ist es trocken. Und man hat die Tür im Blick.', 'Um sechs ist Essen. Um halb sechs geh ich rein. Einer muss ja der Erste sein.'] }]],
    ['17:25', { ort: 'park-pyramide.empfang', platz: 'theke', nr: 1, tut: 'steht am Empfang vom Tempelsaal', spruch: ['Fünf Rüthers und wer noch kommt. Der lange Tisch. Wie gestern.', 'Die Dame fragt, ob ich reserviert habe. Ich habe das Haus.'] }],
    ['17:50', essen(HI, 'sitzt am Tisch und wartet', [k => (k.l.min < 1080 ? 'Gleich sechs. Ich sitze schon. Pünktlich ist, wer vorher da ist.' : 'Es ist sechs durch. Ich sitze. Wer jetzt noch kommt, kommt zu spät.'), 'Es gibt, was es gibt. Und dazu das, was ich mitgebracht habe.', 'Ellenbogen vom Tisch. Das ist ein Tempel.'], { hand: 'teller' })],
    ['19:05', [{ ort: SHOW, at: [193, 176], wenn: SCHOEN, tut: 'wartet am Hafen auf die Abendshow und lässt keinen vor', spruch: [show('Um halb acht geht es los. Dann soll es auch um halb acht losgehen.', 'Das Wasser tanzt. Unser Wasser. Was das kostet, frag ich lieber nicht.'), 'Früher hat der Bürgermeister geredet. Das hier ist besser.'] },
      { ort: 'park-hafenhotel.lobby', platz: 'sitz', nr: 5, als: { hand: 'tasche' }, tut: 'sieht sich das Wetter von drinnen an', spruch: ['Die Show läuft auch ohne mich. Meine Füße laufen nicht mehr.', 'Hier drin ist auch Programm. Die Drehtür zum Beispiel.'] }]],
    ['20:15', { ort: 'park-hafenhotel.lobby', platz: 'sitz', nr: 6, tut: 'zählt in der Hotelhalle die Familie durch', spruch: ['Ramona an der Bar. Christian an der Bar. Micha am Kabel. Viktor am Kamin. Alle da.', 'Ich geh erst hoch, wenn alle drin sind. Das war nie anders.'] }],
    ['22:15', { weg: true }],
  ], [
    { ab: '08:45', bis: '20:15', ort: 'park.verteilerplatz', wenn: { ereignis: 'sicherheit-raeumung' }, tut: 'zählt bei der Räumung die Familie durch', spruch: ['Eins, zwei, drei. Christian fehlt. Der sucht den Kurs.', 'Alle raus, keiner rennt, Jacke zu. In der Reihenfolge.'] },
    { ab: '08:45', bis: '17:25', ort: 'park.info-ma', wenn: { ereignis: 'sicherheit-kind' }, tut: 'hält ein verlorenes Kind an der Hand, das keins ist', spruch: ['Der hier sagt, er sei der Praktikant. Das sagen sie alle.', 'Ein Kind geht nicht verloren. Es geht weiter. Man muss nur überlegen, wohin.'] },
  ]),
  vorweg: [
    { wenn: [{ zeit: ['17:50', '19:05'], einmal: 'bekannte-hin' }, war(CH, 'bescheid'), k => !!k.nahe?.([CH], 6)], einmal: 'tag', sagt: 'Christian sitzt. Vor mir. Das hat er zuletzt bei seiner Konfirmation gemacht. Du hast ihm wirklich Bescheid gesagt. Hier, für unterwegs.',
      wirkung: { einmal: 'bekannte-hin', gib: { 'bekannte-stulle': 2 }, ruf: { familie: 4 }, laune: 6, sammle: { 'bekannte-album': 'bekannte-a-sechs' }, tagebuch: 'Christian saß um sechs am Tisch. Hildegard hat es sich im Kalender angestrichen.' }, wahl: hildegardWahl },
    { wenn: [war(HI, 'vertan', 1)], einmal: 'tag', sagt: 'Gestern war sein Stuhl leer. Du wolltest ihm Bescheid sagen. Ich sag nichts. Ich sag nur: Ich hab den ganzen Abend den Stuhl angesehen.', wirkung: { ruf: { familie: -2 }, laune: -3 }, wahl: hildegardWahl },
    { wenn: stoert('raeumung', 'stromausfall', 'notfall'), einmal: 'tag', sagt: k => `Da ist was los. ${erste(k)?.name || 'Etwas'}, sagt das Personal. Du bleibst hier, bis du die Jacke zuhast. Dann kannst du helfen gehen.`, wahl: hildegardWahl },
    { wenn: stoert('kaelte'), einmal: 'tag', sagt: 'Die Rohre frieren ein, hab ich gehört. Früher hat man eine Decke drumgelegt. Und einen Dackel.', wahl: hildegardWahl },
  ],
  nah: [
    { wenn: { wetter: ['schnee', 'frost'] }, r: 3, sagt: ['Mütze auf! Alle! Du auch!', 'Wo ist dein Schal, Junge?'] },
    { wenn: { zeit: ['16:00', '17:59'] }, r: 3, sagt: 'Um sechs ist Essen. Tempelsaal. Pünktlich.' },
    { wenn: { team: 'viktor' }, r: 3, sagt: 'Viktor. Was hast du da in der Tasche? Von wann ist das?' },
    { r: 2.5, sagt: ['Junge, komm mal her.', 'Hast du was gegessen?', 'So ein großer Park. Und keiner fegt.'] },
  ],
  plausch: [
    ['Christian, du hast abgenommen.', 'Das ist der Kurs, Mama.', 'Dann iss den Kurs auch noch auf.'],
    ['Viktor, das ist ein Tempel. Schuhe zu.', 'Der ist von 2009. Aus Beton.', 'Beton hat auch Augen.'],
    { wenn: { bei: TISCH.ort }, zeilen: ['Wer betet?', 'Ich hab Netz.', 'Das zählt nicht.'] },
    { wenn: teurer('erwachsene'), zeilen: ['Du hast am Tor aufgeschlagen.', 'Nur ein bisschen.', 'Ein bisschen gibt es beim Salz.'] },
    ['Ramona, das Kleid ist aus dem Souvenirladen.', 'Das ist Personalrabatt.', 'Hundert Prozent?'],
  ],
});

// ---------- Christian: am Tor, im Büro, in der Zentrale. Alles meins ----------
const lage = k => { const L = leitung(k), n = imPark(k), z = erste(k);
  if (!L) return 'Läuft. Ich sehe nur gerade nichts. Aber es läuft.';
  if (z) return `Gut. Bis auf: ${z.name}. Das regelt die Zentrale. Ich regle die Zentrale.`;
  return n > 0 ? `${zahl(n)} Leute im Park. Jeder hat ein Portemonnaie. Das ist die Kennzahl.` : 'Noch keiner drin. Null Gäste, null Beschwerden. Bester Wert der Woche.'; };
const christianWahl = [
  { text: 'Hildegard sagt: Um sechs ist Essen.', wenn: [{ flag: 'bekannte-bescheid' }], sagt: k => (k.l.min < 1080 ? 'Um sechs. Tempelsaal. Ich stell mir einen Wecker. Zwei. Einer ist der Kurs.' : 'Um sechs? Es ist nach sechs. Dann sag ihr, ich sei quasi unterwegs.'),
    wirkung: [k => { k.s.flags['bekannte-bescheid'] = false; if (k.s.flags['ziel-ort'] === k.s.merk[HI]?.wo) delete k.s.flags['ziel-ort']; if (k.l.min < 1080) merkTag(CH, 'bescheid')(k); else merkTag(HI, 'vertan')(k); }, { wenn: { zeit: ['05:30', '18:00'] }, wirkung: { ruf: { familie: 1 }, tagebuch: 'Christian weiß Bescheid: um sechs im Tempelsaal.' } }] },
  { text: 'Wie läuft der Laden?', sagt: lage },
  { text: 'Sind die Preise nicht ein bisschen hoch?', wenn: teurer('erwachsene'), sagt: k => `${zahl(leitung(k).preise.erwachsene)} Euro. In Sats ist das fast nichts. Wer das zu teuer findet, hat zu früh verkauft.`, wahl: [
    { text: 'Hildegard findet das auch zu teuer.', wenn: { einmal: 'bekannte-teuer' }, sagt: 'Hat sie das gesagt? Vor Leuten? Ich guck mir das nachher noch mal an. Nachher.', wirkung: { einmal: 'bekannte-teuer', ruf: { familie: 1, gaeste: 1 } } }, { text: 'Plus 70 Prozent, oder?', wenn: { einmal: 'bekannte-teuer' }, sagt: 'Genau. Du hast das verstanden. Dich mach ich zum Abteilungsleiter.', wirkung: { einmal: 'bekannte-teuer', laune: 3, ruf: { gaeste: -1 } } }, TSCHUESS] },
  { text: 'So billig war es ja noch nie.', wenn: billiger('erwachsene'), sagt: 'Das ist kein Rabatt. Das ist ein Dip. Alle kaufen den Dip.' },
  { text: 'Moshe verkauft Führungen mit dir.', wenn: { flag: 'bekannte-fuehrung' }, sagt: 'Mit mir? Persönlich? Was krieg ich davon? Bring die Leute her. Ich hab ein Foto von mir auf dem Schreibtisch, das können sie sehen.' },
  TSCHUESS,
];
const christian = figur({
  id: CH, name: 'Christian', gesicht: 'christian', tags: ['familie', 'eigentuemer'], look: { hemd: '#28282F', hose: '#28282F', kurz: false }, wahl: christianWahl, sonst: 'Parkleiter. Ex Vice President. In der Reihenfolge.',
  tag: plan([
    ['05:30', { weg: true }],
    ['08:15', { ort: 'park.tor', als: { hand: 'klemmbrett' }, tut: 'steht am Tor und zählt die Schlange', spruch: ['Jeder, der da steht, will mein Geld. Ich meine: will mir Geld geben.', k => `Willkommen in ${name(k)}! Das Lächeln ist im Preis drin. Noch.`, 'Das Schild da oben? Das bin ich. Also bald.'] }],
    ['09:30', { ort: 'park-gaenge.buero', platz: 'sitz', nr: 0, als: { hand: 'handy' }, tut: 'regiert unten in seinem Büro vom Schreibtisch aus', spruch: ['Setz dich. Der Stuhl ist niedriger als meiner. Das ist Absicht.', 'Vier Bildschirme. Drei Park, einer Kurs. Umgekehrt wäre auch gegangen.', 'Ein Büro unter der Erde. Kein Fenster, kein Mama. Perfekt.'] }],
    ['12:00', [{ ort: 'park.kesselplatz', wenn: SCHOEN, als: { hand: 'klemmbrett' }, tut: 'macht am Kesselplatz seinen Rundgang', spruch: ['Rundgang. Ich geh einmal rum, und alle tun so, als wäre was.', 'Der Schornstein ist nur Deko. Ich hab gefragt, ob er wenigstens nach Geld riecht.'] },
      { ort: 'park-kesselhaus.gastraum', platz: 'theke', nr: 0, als: { hand: 'krug' }, tut: 'macht seinen Rundgang bis zur Theke im Kesselhaus', spruch: ['Rundgang. Bei dem Wetter ist die Runde kürzer.', 'Der Kollege zapft in elf Sekunden. Ich hab gestoppt. Mehrfach.'] }]],
    ['13:00', { ort: 'park-kesselhaus.gastraum', platz: 'sitz', nr: 12, als: { hand: 'krug' }, tut: 'macht im Kesselhaus Mittag mit der Bilanz', spruch: ['Bier ist ein Getränk. Umsatz ist ein Gefühl. Prost.', 'Ich bezahle hier nicht. Ich buche mich ab.'] }],
    ['14:15', { ort: 'park-gaenge.buero', platz: 'sitz', nr: 0, als: { hand: 'handy' }, tut: 'sitzt unten in seinem Büro und dreht an den Preisen', spruch: ['Man kann die Pommes teurer machen, während einer sie isst. Rechtlich. Technisch auch.', 'Plus 70 Prozent. Auf alles. Der Rechner fragt, ob ich sicher bin. Süß.', 'Wenn der Kurs fällt, müssen die Luftballons es richten.'] }],
    ['16:45', { ort: 'park-gaenge.sicherheitszentrale', platz: 'sitz', nr: 3, tut: 'sitzt unten in der Zentrale und darf nichts anfassen', spruch: ['Achtzehn Monitore. Und auf keinem läuft der Kurs.', 'Da ist ein roter Knopf. Daneben klebt ein Zettel: NEIN, CHRISTIAN. Ich hab noch gar nichts gefragt.'] }],
    ['17:25', { ...essen(CH, 'sitzt pünktlich am langen Tisch im Tempelsaal', ['Ich sitze. Zwei Wecker haben geklingelt. Der zweite war der Kurs.', 'Sechs Uhr, Tisch, Hände auf der Decke. Wie zu Hause. Nur größer.'], { hand: 'krug' }), wenn: UM_SECHS }],
    ['18:00', [{ ...essen(CH, 'sitzt pünktlich am langen Tisch im Tempelsaal', null, { hand: 'krug' }), wenn: UM_SECHS }, { ort: 'park-gaenge.buero', platz: 'sitz', nr: 0, als: { hand: 'handy' }, tut: 'sitzt noch im Büro und hat die Zeit vergessen', spruch: ['Essen? Um sechs? Wie spät ist es denn? Ach. Schon.', 'Um sechs schließt eine Börse. Irgendwo. Ich muss zugucken.'] }]],
    ['19:05', [{ ort: SHOW, at: [196, 175], wenn: SCHOEN, tut: 'wartet am Hafen auf seine Abendshow und hält schon mal die Rede dazu', spruch: [show('Gleich geht das Licht aus. Das mach ich persönlich. Also: Das macht einer für mich.', 'Das Wasser kostet mich pro Minute mehr als mein erstes Auto. Klatscht!'), 'Ich hab gefragt, ob mein Gesicht auf die Fontäne passt. Man prüft das.'] },
      { ort: 'park-hafenhotel.hotelbar', platz: 'theke', nr: 2, als: { hand: 'krug' }, tut: 'verlegt den Feierabend an die Hotelbar', spruch: ['Bei dem Wetter ist die Show im Glas.', 'Der Barkeeper nennt mich Herr Direktor. Er kriegt mehr Geld. Morgen. Vielleicht.'] }]],
    ['20:15', { ort: 'park-hafenhotel.hotelbar', platz: 'theke', nr: 1, als: { hand: 'krug' }, tut: 'erklärt an der Hotelbar den Aufschwung', spruch: ['Noch eins. Auf den Kurs. Egal, wohin.', 'Früher hab ich in Bars getrunken. Heute trink ich in meiner. Das nennt man Eigenkapital.'] }],
    ['23:00', { weg: true }],
  ], [
    { ab: '08:15', bis: '23:00', ort: 'park-gaenge.sicherheitszentrale', platz: 'sitz', nr: 3, wenn: { ereignis: ['sicherheit-raeumung', 'sicherheit-stromausfall', 'sicherheit-notfall', 'sicherheit-gedraenge'] }, tut: 'steht der Zentrale im Weg', spruch: ['Ich hab alles unter Kontrolle. Die Zentrale hat alles unter Kontrolle. Das ist dasselbe.', 'Alarm? Bei mir heißt das bewegter Markt.'] },
    { ab: '08:15', bis: '17:25', ort: 'park-gaenge.buero', platz: 'sitz', nr: 0, als: { hand: 'handy' }, wenn: { ereignis: 'bekannte-haendedruck' }, tut: 'wartet unten in seinem Büro auf die Leute, die ihm die Hand geben wollen', spruch: ['Da kommen vier Leute, nur wegen meiner Hand. Ich hab sie gewaschen. Beide.', 'Moshe hat meine Hand verkauft. Ich will wissen, für wie viel. Und warum so billig.'] },
  ]),
  vorweg: [
    { wenn: { merk: { hand: 1 } }, einmal: 'immer', sagt: 'Deine Reisegruppe hat mir die Hand geschüttelt. Einer hat gefragt, ob ich echt bin. Ich hab ja gesagt. Man wächst ja an so was.', wirkung: { ruf: { familie: 2 }, laune: 4 }, wahl: christianWahl },
    { wenn: [stoert('stromausfall')], einmal: 'tag', sagt: 'Der Strom ist weg? Dann ist auch der Kurs weg. Dann kann er nicht fallen. Lass das ruhig noch einen Moment so.', wahl: christianWahl },
    { wenn: [stoert('gewitter')], einmal: 'tag', sagt: 'Gewitter. Alle Bahnen stehen. Weißt du, was nicht steht? Der Getränkeverkauf.', wahl: christianWahl },
  ],
  nah: [
    { wenn: [{ zeit: ['17:50', '19:05'] }, k => k.bei === TISCH.ort], sagt: 'Ich sitze. Sie hat geguckt. Ich sitze.' },
    { wenn: teurer('erwachsene'), sagt: ['Plus. Alles plus. Guck auf die Tafel am Tor.', 'Der Eintritt ist gestiegen. Ich bin so stolz.'] },
    { r: 2.5, sagt: ['Alles meins. Das da auch.', 'Fass nichts an. Außer du kaufst es.', 'Weißt du, was das hier in Sats kostet?'] },
  ],
  plausch: [
    ['Micha, wieso ist die Stromrechnung sechsstellig?', 'Update.', 'Ach so.'],
    ['Ramona, wo ist meine Uhr?', 'In guten Händen.', 'In wessen?'],
    { wenn: teurer('vip'), zeilen: ['Der VIP-Pass kostet jetzt mehr.', 'Was ist denn neu?', 'Der Preis.'] },
    ['Früher war ich Vice President.', 'Wovon?', 'Das war nie die Frage.'],
  ],
});

// ---------- Micha: wohnt bei den Servern, weil dort das schnellste Kabel endet ----------
const michaWahl = [
  { text: 'Was machst du hier eigentlich?', wenn: { bei: 'park-gaenge.serverraum' }, sagt: 'Zocken. Die Server brauchen nur neunzig Prozent. Der Rest war frei. Der Rest bin ich.' },
  { text: 'Moshe sagt, du seist die KI.', wenn: { flag: 'bekannte-fuehrung' }, sagt: 'Die KI? Ich hab nur gesagt, dass ich hier unten nachts die Tickets lösche, bis es passt. Also: ja. Bring sie her.' },
  { text: 'Wo ist heute das beste Netz?', sagt: 'Hier. Am Kabel. Draußen wandert es. Lass mich mal allein draußen stehen, dann find ich es.' },
  { text: 'Hast du ein Fahrtfoto für mich?', wenn: { zeit: ['15:00', '18:00'], einmal: 'bekannte-micha-foto', nicht: { hat: 'bekannte-fahrtfoto' } }, sagt: 'Such dir eins aus. Du bist auf keinem drauf. Dafür sind sie scharf.', wirkung: { einmal: 'bekannte-micha-foto', gib: { 'bekannte-fahrtfoto': 1 } } },
  { text: 'Komm mal an die Luft.', wenn: { bei: 'park-gaenge.serverraum', zeit: ['11:30', '17:00'], einmal: 'bekannte-luft' }, wirkung: { einmal: 'bekannte-luft' }, chance: { basis: 0.4, ruf: { familie: 0.02 } }, gut: { sagt: 'Fünf Minuten. Aber nur, weil das Update eh noch neun Stunden braucht.', wirkung: { loese: 'bekannte-luft', laune: 4, ruf: { familie: 1 }, tagebuch: 'Micha ist für fünf Minuten an die Luft gegangen. Es gibt Zeugen.' } }, schlecht: { sagt: 'Luft hab ich hier auch. Zwei Umluftkühler. Beste Luft im Park.' } },
  TSCHUESS,
];
const micha = figur({
  id: MI, name: 'Onkel Micha', gesicht: 'micha', tags: ['familie'], look: { hemd: '#3E5C76', hose: '#2f3644', kurz: false }, wahl: michaWahl, sonst: 'Lädt noch.',
  tag: plan([
    ['05:30', { weg: true }],
    ['10:30', { ort: 'park-hafenhotel.lobby', platz: 'sitz', nr: 0, als: { hand: 'handy' }, tut: 'frühstückt im Netz der Hotelhalle', spruch: ['Guten Morgen. Zwei Balken. Zum Frühstück reicht das.', 'Das Hotelnetz heißt „Leuchtturm“. Das Passwort auch. Ich hab geweint.'] }],
    ['11:30', { ort: 'park-gaenge.serverraum', platz: 'geraet', nr: 0, als: { hand: 'handy' }, tut: 'steht am Server und nennt es Arbeit', spruch: ['Der dritte Schrank von links ist jetzt meine PS3. Kopie. Von einer Kopie.', 'Achtzehn Grad, Dauerrauschen, keiner redet. Ich zieh hier ein.', 'Nicht den Stecker. Nicht DEN Stecker.'] }],
    ['15:00', [{ ort: 'park.turbinenhalle', als: { hand: 'kamera' }, wenn: SCHOEN, tut: 'fotografiert Fahrtfotos ab', spruch: ['Das Foto kostet neun Euro. Das Foto vom Foto kostet: mich.', 'Volldampf hab ich auch auf Kassette. Die Bahn, nicht den Film.'] },
      { ort: 'park-turbinenhalle.fotostand', platz: 'kasse', als: { hand: 'kamera' }, tut: 'fotografiert drinnen Fahrtfotos ab', spruch: ['Drinnen spiegelt es weniger. Regen ist gut für die Bildqualität.', 'Ich kaufe nichts. Ich archiviere.'] }]],
    ['16:15', { ort: 'park-gaenge.serverraum', platz: 'geraet', nr: 1, als: { hand: 'handy' }, tut: 'macht unten bei den Servern eine Datensicherung', spruch: ['Ich sichere den Park. Falls er weg ist, hab ich ihn noch auf Platte.', 'Bei 99 Prozent bleibt es immer stehen. Das ist wie bei mir morgens.'] }],
    ['17:34', essen(MI, 'isst mit einer Hand', ['Es gibt hier kein Netz. In einem Tempel! Wozu baut man das?', 'Hildegard hat das Handy in die Suppe gucken lassen. Als Warnung.'], { hand: 'handy' })],
    ['19:15', { ort: 'park-gaenge.serverraum', platz: 'geraet', nr: 0, als: { hand: 'handy' }, tut: 'sitzt die Abendschicht bei den Servern ab', spruch: ['Nachts gehört das Netz mir. Allein. Alles.', 'Draußen tanzt das Wasser? Ich hab das als Datei.'] }],
    ['00:30', { weg: true }],
  ], [
    { ab: '10:30', bis: '19:15', ort: 'park-gaenge.gang-dschungel-7', als: { hand: 'lampe' }, wenn: { ereignis: 'sicherheit-stromausfall' }, tut: 'steht mit der Lampe im Gang und trauert', spruch: ['Der Spielstand. Der Spielstand!', 'Ich hatte nicht gespeichert. Sag Hildegard, ich komm nicht zum Essen.'] },
    { ab: '11:30', bis: '17:34', ort: 'park.dschungelcamp', at: [281, 194], als: { hand: 'handy' }, wenn: { ereignis: 'bekannte-luft' }, tut: 'steht beim Dschungelcamp an der Luft und wartet, dass fünf Minuten um sind', spruch: ['Das ist also draußen. Die Auflösung ist gut.', 'Fünf Minuten. Zwei davon war ich im Aufzug. Das zählt.'] },
  ]),
  vorweg: [
    { wenn: [stoert('stromausfall')], einmal: 'tag', sagt: 'Strom weg. Drei Stunden Spielstand weg. Wenn das Notlicht an ist, wieso ist dann nicht die Not-PS3 an?', wahl: michaWahl },
    { wenn: { merk: { ki: 1 } }, einmal: 'immer', sagt: 'Deine Leute vom VIP-Paket haben mich gefragt, ob ich denke. Ich hab gesagt: selten. Sie haben geklatscht.', wirkung: { laune: 3, ruf: { familie: 1 } }, wahl: michaWahl },
  ],
  nah: [
    { wenn: { bei: 'park-gaenge.serverraum' }, sagt: ['Nicht auf das Kabel treten.', 'Leise. Das Update schläft.'] },
    { r: 2.5, sagt: ['Hast du Netz? Hier? Wo genau?', 'Einen Schritt nach links. Du stehst im Signal.'] },
  ],
  plausch: [
    ['Ich hab den Parkplan gespeichert.', 'Der hängt überall aus.', 'Ja. Noch.'],
    ['Weißt du, wie viel Speicher so ein Park braucht?', 'Nein.', 'Ich auch nicht. Er ist voll.'],
    ['Iss was, Junge.', 'Gleich. Speicherpunkt.', 'Der Speicherpunkt ist jetzt.'],
  ],
});

// ---------- Ramona: Der Souvenirladen gehört uns, also gehört mir das schon halb ----------
const ramonaWahl = [
  { text: 'Hast du was Billiges?', wenn: [{ sats: 80, nicht: { hat: 'bekannte-schneekugel' }, einmal: 'bekannte-ramona-kugel' }], sagt: 'Schneekugel. Kaum benutzt. 80 Sats, für dich. Im Laden kostet sie mehr, und da ist weniger Schnee drin.', kostet: { sats: 80 }, wirkung: { einmal: 'bekannte-ramona-kugel', gib: { 'bekannte-schneekugel': 1 }, merke: { verkauft: '+1' } } },
  { text: 'Gehört das nicht Christian?', sagt: ['Gehörte. Das ist die Vergangenheitsform.', 'Er hat gesagt, alles ist meins. Er hat nur nicht gesagt, wer „meins“ ist.'] },
  { text: 'Moshe will ins Sortiment.', wenn: { flag: 'bekannte-moshe-kennt' }, sagt: 'Der mit den Führungen? Der hat ein gutes Produkt: nichts. Kein Lager, keine Retouren. Von dem kann ich noch was lernen.' },
  TSCHUESS,
];
const ramona = figur({
  id: RA, name: 'Ramona', gesicht: 'ramona', tags: ['familie', 'verkaeufer'], look: { hemd: '#C2456E', hose: '#3b3b46', kurz: false }, wahl: ramonaWahl, sonst: 'Willst du was kaufen? Von mir, nicht vom Regal.',
  tag: plan([
    ['05:30', { weg: true }],
    ['09:15', { ort: 'park-hafenhotel.lobby', platz: 'sitz', nr: 3, als: { hand: 'tasche' }, tut: 'sortiert in der Hotelhalle Christians Sachen', spruch: ['Der Bademantel hier gehört dem Hotel. Das Hotel gehört uns. Also: 60 Sats.', 'Er hat drei Uhren. Er kann nur eine lesen.'] }],
    ['10:15', { ort: 'park-schiffskammer.regale', platz: 'verkauf', nr: 2, als: { hand: 'tasche' }, tut: 'stellt in der Schiffskammer eigene Ware ins Regal', spruch: ['Zwischen den Leuchttürmen steht jetzt Christians Pokal. Gefällt mir besser als bei uns im Flur.', 'Die Verkäuferin guckt. Ich hab gesagt: Inventur. Das sagt man so.'] }],
    ['12:00', { ort: 'park-mechanikerladen.kleidung', platz: 'regal', nr: 0, als: { hand: 'tuete' }, tut: 'probiert im Mechanikerladen das halbe Sortiment an', spruch: ['Steht mir die Schweißerbrille? Eben. Nehm ich.', 'Der Overall hat elf Taschen. Elf! Da passt der halbe Laden rein.'] }],
    ['13:30', { ort: 'park-expeditionscafe.gastraum', platz: 'sitz', nr: 2, als: { hand: 'glas', handFarbe: '#8A5D36' }, tut: 'macht im Expeditions-Café Pause vom Ausgeben', spruch: ['Mit Sahne. Und dann noch mal nur die Sahne.', 'Ich hab heute 400 Sats gespart. Ich weiß nur nicht mehr, wo.'] }],
    ['14:45', { ort: 'park-pyramide.tempelwaechter', platz: 'regal', nr: 1, als: { hand: 'tasche' }, tut: 'handelt im Tempelwächter um eine Mumie', spruch: ['Die Mumie steht nicht zum Verkauf? Alles steht zum Verkauf. Frag Christian.', 'Den Hut nehm ich. Den hat bestimmt noch keiner in der Kirche getragen.'] }],
    ['16:15', { ort: 'park-arktisstation.souvenirs', platz: 'regal', nr: 0, als: { hand: 'tuete' }, tut: 'kauft in der Arktisstation Mützen auf', spruch: ['Drinnen kosten sie 19, draußen bei Schnee 30. Ich steh gleich draußen.', 'Handschuhe verkauft man einzeln. Dann kommen die Leute zweimal.'] }],
    ['17:30', essen(RA, 'zeigt am Tisch, was sie gekauft hat', ['Alles runtergesetzt. Also gespart. Also verdient.', 'Christian hat gefragt, wem der Pokal im Laden gehört. Ich hab gesagt: einem Sammler.'], { hand: 'tuete' })],
    ['19:00', [{ ort: 'park.schiffskammer', platz: 'verkauf', wenn: SCHOEN, als: { hand: 'tuete' }, tut: 'wartet zur Abendshow mit Mützen am Hafen auf kalte Ohren', spruch: ['Mützen! Selbst gestrickt! Von wem, steht nicht dabei!', 'Nach der Show ist allen kalt. Ich hab den Markt studiert.'] },
      { ort: 'park-schiffskammer.kasse', platz: 'kasse', als: { hand: 'tasche' }, tut: 'tauscht in der Schiffskammer den Tag um', spruch: ['Umtausch ohne Bon. Das ist mein Sport.', 'Der Bon ist weg. Die Freundlichkeit auch gleich.'] }]],
    ['20:15', { ort: 'park-hafenhotel.hotelbar', platz: 'sitz', nr: 0, als: { hand: 'glas', handFarbe: '#8A5D36' }, tut: 'sitzt an der Hotelbar und rechnet ab', spruch: ['Eingenommen 300, ausgegeben 700. Gewinn: ein Hut.', 'Noch einen mit Sahne. Und für den Herrn Direktor da drüben Wasser.'] }],
    ['22:30', { weg: true }],
  ]),
  vorweg: [
    { wenn: [stoert('stromausfall')], einmal: 'tag', sagt: 'Kein Strom, keine Kasse, keine Kamera. Ich nenne das eine Gelegenheit. Christian nennt es Alarm. Wir sind ein gutes Paar.', wahl: ramonaWahl },
    { wenn: teurer('premium'), einmal: 'tag', sagt: 'Er hat den Schnellzugang teurer gemacht. Weißt du, was ich hab? Vier alte. Zum alten Preis. Fast.', wahl: ramonaWahl },
  ],
  nah: [
    { wenn: { team: 'christian' }, sagt: 'Christian! Dreh dich mal um. Nein, lass die Jacke hier.' },
    { r: 2.5, sagt: ['Psst. Uhr. Echt. 90.', 'Das im Regal da? Das ist von uns. Von zu Hause.'] },
  ],
  plausch: [
    ['Was kostet der Hut?', 'Steht dran.', 'Und was kostet er wirklich?'],
    ['Haben Sie den auch in Rot?', 'Nein.', 'Dann ist der hier fehlerhaft. Was geht da am Preis?'],
    ['Das ist doch meine Uhr.', 'War.', 'Ach so.'],
  ],
});

// ---------- Viktor: vier Wasserbahnen, ein Kanal, ein Hafenbecken. Er kennt den Abstand zu jedem davon ----------
const viktorWahl = [
  { text: 'Kommst du mit auf die Wasserbahn?', sagt: ['Nein. Definitiv. Und das begründe ich gern. Setz dich.', 'Ich bin 2019 einmal nass geworden. Es hat nichts verbessert.'], wahl: [
    { text: 'Begründe es.', sagt: 'Erstens: Wasser. Zweitens siehe erstens. Drittens fährt man bergab, um unten zu sein. Da bin ich schon.', wirkung: { dauert: 10, laune: 2, zaehle: 'bekannte-viktor-recht' } }, { text: 'Schon gut.', sagt: 'Das ist kein Argument. Aber ich nehme es.' }] },
  { text: 'Hast du noch M&Ms?', wenn: { nicht: { hat: 'bekannte-mms' }, einmal: 'bekannte-viktor-mms' }, sagt: 'Von 2019. Damit haben wir das hier gewonnen. Nimm. Aber mit Verstand.', wirkung: { einmal: 'bekannte-viktor-mms', gib: { 'bekannte-mms': 1 } } },
  { text: 'Hier steht: 35 Minuten Wartezeit.', wenn: { tut: 'streitet mit einer Wartezeitanzeige', einmal: 'bekannte-anzeige' }, wirkung: { einmal: 'bekannte-anzeige' }, chance: { basis: 0.35, ruf: { familie: 0.01 } }, gut: { sagt: 'Ab hier? Ab dort? Mit Hose binden? Du hast recht. Das ist Willkür. Endlich einer, der mitdenkt.', wirkung: { laune: 4, ruf: { familie: 2 } } }, schlecht: { sagt: 'Das steht da. Aber stimmt es? Ich steh seit einer Stunde hier, und ich will gar nicht fahren.', wirkung: { dauert: 10 } } },
  TSCHUESS,
];
const viktor = figur({
  id: VI, name: 'Viktor', gesicht: 'viktor', tags: ['familie', 'wasserscheu'], look: { hemd: '#5C4636', hose: '#3b3b46', kurz: false }, wahl: viktorWahl, sonst: 'Das ist nicht das, was du denkst. Das ist schlimmer. Das ist Fakt.',
  tag: plan([
    ['05:30', { weg: true }],
    ['08:45', { ort: 'park.kassen', als: { hand: 'buch' }, tut: 'diskutiert an der Kasse, obwohl er nichts zahlt', spruch: ['Ich will gar nicht rein. Ich bin schon drin. Ich will wissen, wie Sie auf 59 kommen.', 'Kinder unter drei frei. Wer prüft das? Eben. Keiner prüft das.'] }],
    ['10:30', [{ ort: 'park.verteilerplatz', platz: 'sitz', nr: 3, wenn: SCHOEN, als: { hand: 'buch' }, tut: 'sitzt auf dem trockensten Platz im Park', spruch: ['Von hier sieht man in keine Richtung Wasser. Ich hab alle Richtungen geprüft. Zweimal.', 'Ich beobachte. Das ist auch eine Attraktion.'] },
      { ort: 'park-kesselhaus.gastraum', platz: 'sitz', nr: 20, als: { hand: 'buch' }, tut: 'sitzt das Wetter im Kesselhaus aus', spruch: ['Es regnet. Ich hab es kommen sehen. Seit Dienstag.', 'Unter einem Dach ist man im Recht.'] }]],
    ['12:00', [{ ort: 'park.fabrikhof', wenn: SCHOEN, tut: 'streitet mit einer Wartezeitanzeige', spruch: ['Fünfunddreißig Minuten. Ab wann? Eben. Das steht da nicht.', 'Sie blinkt nur. Das ist kein Argument.'] },
      { ort: 'park-turbinenhalle.fotostand', platz: 'kasse', nr: 1, tut: 'erklärt am Fotostand, dass das Foto lügt', spruch: ['Der Mann auf dem Bild schreit. Woher wissen wir, dass er nicht singt?', 'Ein Bild sagt mehr als tausend Worte. Das ist mir zu wenig.'] }]],
    ['13:30', { ort: 'park-dampfkessel.gastraum', platz: 'theke', nr: 1, als: { hand: 'tuete', handFarbe: '#B03B2B' }, tut: 'isst im Dampfkessel mitgebrachte M&Ms', spruch: ['Ich hab ein Wasser bestellt. Als Provokation. Ich trink das nicht.', 'Man guckt, weil ich mein Essen mitbringe. Sollen sie. Es ist reif.'] }],
    ['15:00', { ort: 'park-mechanikerladen.zahnraeder', platz: 'regal', nr: 0, tut: 'prüft im Mechanikerladen, ob die Zahnräder echt sind', spruch: ['Aus Kunststoff. Ich hab reingebissen. Man muss Belege haben.', 'Hinten steht ein großes Rad. Das dreht sich. Wozu? Fragt keiner. Ich schon.'] }],
    ['16:30', { ort: 'park-hafenhotel.lobby', platz: 'sitz', nr: 10, als: { hand: 'buch' }, tut: 'liest in der Hotelhalle und widerspricht dem Buch', spruch: ['Seite vierzig. Falsch. Seite einundvierzig: auch falsch, aber besser geschrieben.', 'Zimmer mit Hafenblick wollten sie mir geben. Hafen! Ich hab jetzt eins mit Parkplatzblick.'] }],
    ['17:28', essen(VI, 'isst seine eigenen Vorräte am Tisch', ['Ich ess nur, was ich kenne. Und das kenne ich seit 2019.', 'Hildegard sagt: ordentlich essen. Ich ess der Reihe nach. Erst die blauen.'], { hand: 'tuete', handFarbe: '#B03B2B' })],
    ['19:15', { ort: 'park-premium-lounge.kamin', platz: 'sitz', nr: 4, als: { hand: 'buch' }, tut: 'sitzt am Kamin, weit weg von der Fontäne', spruch: ['Draußen spritzt es zwanzig Meter hoch, und die Leute zahlen dafür. Ich sitze am Feuer.', 'Feuer ist das Gegenteil von Wasser. Das ist kein Zufall.'] }],
    ['22:45', { weg: true }],
  ], [
    { ab: '08:45', bis: '22:45', ort: 'park-kesselhaus.gastraum', platz: 'sitz', nr: 21, wenn: { ereignis: 'sicherheit-rohrbruch' }, tut: 'sitzt oben und hat es immer gesagt', spruch: ['Rohrbruch. Unter der Erde. Ich hab gesagt: In dem Park ist zu viel Wasser. Hat einer zugehört?', 'Es kommt von unten. Daran hab ich nicht gedacht. Das ist das Schlimme.'] },
  ]),
  vorweg: [
    { wenn: [stoert('rohrbruch')], einmal: 'tag', sagt: 'Ein Rohr ist geplatzt. Ein Rohr! Ich sitze hier, und unter mir ist Wasser. Das ist persönlich.', wahl: viktorWahl },
    { wenn: { zaehler: { 'bekannte-viktor-recht': 3 } }, einmal: 'immer', sagt: 'Dreimal hast du mir zugehört. Bis zum Ende. Das hat noch keiner geschafft, der nicht angebunden war. Hier.', wirkung: { sats: 300, ruf: { familie: 3 }, gib: { 'bekannte-mms': 1 }, sammle: { 'bekannte-album': 'bekannte-a-viktor' } }, wahl: viktorWahl },
  ],
  nah: [
    { wenn: { zustand: 'nass' }, r: 3.5, sagt: 'Halt! Nicht näher! Du tropfst!' },
    { wenn: WEISS, sagt: ['Schnee ist auch Wasser. Nur in Tarnung.', 'Das schmilzt irgendwann. Und dann?'] },
    { r: 2.5, sagt: ['Moment. Da muss ich widersprechen.', 'Kurze Frage: Warum?'] },
  ],
  plausch: [
    ['Die Bahn fährt 97.', 'Wo?', 'Am tiefsten Punkt.', 'Dann ist sie da ja fast fertig.'],
    ['Willst du ein M&M?', 'Von wann?', 'Von uns.'],
    ['Warum heißt das Erlebnis?', 'Weil man es erlebt.', 'Und wenn nicht?'],
  ],
});

export const RUETHERS = [hildegard, christian, micha, ramona, viktor];
