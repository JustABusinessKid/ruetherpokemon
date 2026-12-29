// Park-Welt, Paket „bekannte“: Gewohnheiten. Wer allein stehen bleibt, geht im Park ihnen nach (Rahmen und Form: js/ibiza/eigenleben.js; eingehängt über WELT.eigenleben).
// Nur Stellen, zu denen man ohne Tür kommt: Plätze und Terrassen draußen, dazu die Räume, in denen man jemanden stehen lässt.
import { G } from '../../ibiza/eigenleben.js';
import * as K from '../../ibiza/kern.js';
import { stoerfaelle, park } from '../simwelt.js';

const BIER = ['krug', '#F0C23C'], HANDY = ['handy', '#9fd0ea'], TELLER = ['teller', '#E0A860'], TASCHE = ['tasche', '#E0634C'], TUETE = ['tuete', '#B03B2B'], BECHER = ['glas', '#8A5D36'], SCHIRM = ['schirm', '#3FC1B0'];
const alle = (orte, platz) => orte.split(' ').map(o => `${o}:${platz}`).join(' ');
const PLAETZE = 'park.verteilerplatz park.kesselplatz park.fabrikhof park.tempelplatz park.hansaplatz park.dorfplatz';
const BAENKE = alle(PLAETZE, 'sitz'), MITTE = alle(PLAETZE, 'treff');
const TERRASSEN = alle('park.kesselhaus park.dampfkessel park.schornstein-lounge park.hafenkneipe park.kapitaenskajuete park.markthalle park.eiskiosk park.dschungelcamp park.expeditionscafe park.polarimbiss park.arktisches-cafe park.forschungsstation', 'sitz');
const STUBEN = alle('park-kesselhaus.gastraum park-hafenkneipe.gastraum park-schornstein-lounge.gastraum park-dschungelcamp.gastraum park-expeditionscafe.gastraum park-arktisches-cafe.lounge park-polarimbiss.gastraum park-forschungsstation.gastraum park-markthalle.staende park-kantine.gastraum', 'sitz');
const DRIN = ` ${STUBEN} ${alle('park-hafenhotel.lobby park-hafenhotel.hotelbar park-premium-lounge.kamin park-polarhalle.lichtung park-pyramide.vorhalle park-kontorhaus.wartebereich', 'sitz')}`; // Hinsetzen geht auch dort, wo es sonst nur Stühle gibt
const LADEN = 'park-schiffskammer.regale:regal park-mechanikerladen.kleidung:regal park-pyramide.tempelwaechter:regal park-arktisstation.souvenirs:regal park.schiffskammer:verkauf park.arktisstation:verkauf park.mechanikerladen:treff';
const TOR = alle('park.tor park.tor-hafen park.tor-schlucht park.tor-dschungel park.tor-eis park.tor-kohle', 'treff');
const imPark = k => { const n = park(k)?.lies('leitung')?.gaeste?.imPark; return Number.isFinite(n) ? Math.round(n) : null; };

// Netz im Park: vier Balken gibt es jeden Tag an genau einer dieser Stellen
const NETZ = [['park.verteilerplatz', 'am Verteilerplatz'], ['park.kesselplatz', 'am Kesselplatz'], ['park.schaltzentrale', 'an der Schaltzentrale'], ['park.tempelplatz', 'am Tempelplatz'], ['park.hansaplatz', 'am Hansaplatz'], ['park.dorfplatz', 'am Dorfplatz'], ['park.fabrikhof', 'im Fabrikhof']];
export const balken = (i, tag) => (i === Math.floor(K.rnd(tag, 4711) * NETZ.length) ? 4 : Math.floor(K.rnd(tag, 4712, i) * 4));

export const GEWOHNHEITEN = {
  christian: [
    G('theke', 'auf ein Bier', `park.kesselhaus:sitz park.hafenkneipe:sitz park-hafenkneipe.bar:theke park-hafenhotel.hotelbar:theke park-kesselhaus.gastraum:theke park.dampfkessel:sitz ${STUBEN}`, { wenn: { wert: { pegel: { bis: 69.99 } } }, ding: BIER, wen: ['personal'],
      hin: ['Qualitätskontrolle. Eins. Höchstens.', 'Ich prüf mal die Zapfanlage. Dienstlich.'], da: ['Aufs Haus. Also auf mich.', 'Plus 70 Prozent. Noch eins.', 'Als Parkleiter muss man das probieren.'],
      wirkt: { pegel: 13, laune: 2 }, fakt: n => `${n} Bier geprüft`, heim: ['Die Zapfanlage ist in Ordnung. Ich hab zweimal geprüft.', 'Das war eine Dienstbesprechung. Mit mir.'], buch: 'Christian stand kurz allein. Danach war die Zapfanlage geprüft.' }),
    G('rundgang', 'nach dem Rechten sehen', MITTE, { ding: ['klemmbrett', '#FFFFFF'], je: 10, mal: 1, hin: ['Ich seh mal nach dem Rechten. Ist ja meins.'], da: ['Alles meins. Der Mülleimer auch.', 'Guten Tag. Parkleiter. Ex Vice President.'], buch: 'Christian hat sich Gästen vorgestellt, die nicht gefragt haben.',
      wirkt: k => { const n = imPark(k), z = stoerfaelle(k)[0]; return { wirkung: { laune: 3 }, fakt: z ? `Rundgang: ${z.name}` : n > 0 ? `Rundgang: ${n.toLocaleString('de-DE')} Gäste im Park` : 'Rundgang ohne Befund', heim: z ? 'Da ist was. Die Ampel in der Zentrale weiß mehr.' : n > 0 ? `${n.toLocaleString('de-DE')} Leute. In Sats sind das mehr.` : 'Alles steht noch. Gute Führung.' }; } }),
    G('kurs', 'den Kurs prüfen', BAENKE + DRIN, { wenn: { sats: 70 }, ding: HANDY, je: 15, mal: 1, tag: 1, hin: ['Hier drüben lädt der Kurs besser.'], da: ['Rot heißt nur, dass Grün noch kommt.', 'Nicht gucken. Halten.'], buch: 'Christian hat auf einer Parkbank gehandelt.',
      wirkt: k => (k.rng() < 0.7 ? { wirkung: { sats: 70 }, fakt: 'Kurs gestiegen: +70 Sats', heim: 'Plus 70. Prozent, Sats, egal. Plus 70.' } : { wirkung: { sats: -70 }, fakt: 'Kurs gefallen: −70 Sats', heim: 'Das ist kein Verlust. Das ist ein Einstieg.' }) }),
  ],
  hildegard: [
    G('stullen', 'Stullen schmieren', BAENKE + DRIN, { ding: ['broetchen', '#E0A860'], je: 15, mal: 2, tag: 1, hin: ['Ich schmier euch was. Bei den Preisen hier.'], da: ['Mit Butter. Auch in den Ecken.', 'Viktor isst ja nur M&Ms. Von 2019.'],
      wirkt: { gib: { 'bekannte-stulle': 1 } }, fakt: n => `${n > 1 ? `${n} Stullen` : 'eine Stulle'} in der Tasche`, heim: ['Ich hab euch was geschmiert. Keine Widerrede.'], buch: 'Hildegard hat auf einer Parkbank Stullen geschmiert.' }),
    G('bank', 'sich hinsetzen', BAENKE + DRIN, { ding: TASCHE, wen: ['gast'], hin: ['Ich setz mich mal. Lauft ihr nur.'], da: ['Der Junge hat bestimmt keine Mütze auf.', 'Wo die wohl stecken?', 'So ein großer Park. Und keiner fegt die Bank ab.'],
      wirkt: { erholung: 2, laune: 1 }, fakt: 'ausgeruht', heim: ['Da seid ihr ja. Ich hab mir schon Sorgen gemacht.', 'Ich hab die Bank abgewischt. Beide Seiten.'], buch: 'Hildegard hat sich hingesetzt und sich Sorgen gemacht.' }),
    G('kinder', 'Kinder zählen', TOR, { ding: TASCHE, je: 12, mal: 1, hin: ['Da laufen Kinder ohne Schal. Ich geh da hin.'], da: ['Eins, zwei, drei. Wo ist der mit der roten Mütze?', 'Nase putzen. Dann darfst du fahren.'],
      wirkt: { laune: 2, ruf: { gaeste: 1 } }, fakt: 'eine Schulklasse durchgezählt', heim: ['Siebenundzwanzig. Der Lehrer hatte sechsundzwanzig.'], buch: 'Hildegard hat eine fremde Schulklasse durchgezählt. Es stimmte erst danach.' }),
  ],
  micha: [
    G('netz', 'Netz suchen', '', { ding: HANDY, je: 8, mal: 1, tag: 5, buch: 'Micha hat allein nach Netz gesucht.', hin: ['Ich such mal eben Netz.', 'Da drüben war gerade ein Balken.'], da: ['Nicht bewegen. Ich hab was. Nein.'],
      ziele: k => NETZ.filter(([ort]) => k.s.einmal[`leben-netz-${ort}`] !== k.l.tag).map(([ort]) => [ort, 'treff', undefined, 0]),
      wirkt: (k, E) => {
        const i = Math.max(0, NETZ.findIndex(([ort]) => ort === E.z.ort)), [ort, wo] = NETZ[i], b = E.balken = balken(i, k.l.tag), voll = b === 4;
        return { wirkung: { einmal: `leben-netz-${ort}`, ...(voll && { laune: 5, tagebuch: `Micha hat Netz gefunden: ${wo}.` }) }, fakt: `${voll ? 'volle Balken' : ['kein Balken', 'ein Balken', 'zwei Balken', 'drei Balken'][b]} ${wo}`,
          heim: voll ? 'Volle Balken! Keiner redet. Ich lade.' : b ? 'Ein bisschen was. Woanders ist mehr.' : 'Nichts. Der Fels ist echt, das Netz nicht.' };
      } }),
    G('foto', 'ein Fahrtfoto abfotografieren', 'park.giesshalle:treff park.turbinenhalle:treff park.inka-station:treff park.polarhalle:treff park.pyramide:treff park-giesshalle.ausgang:kasse park-turbinenhalle.fotostand:kasse', { ding: ['kamera', '#28282F'], je: 14, mal: 1, tag: 1, hin: ['Die wollen Geld für ein Foto. Ich fotografier das Foto.'], da: ['Schräg halten. Dann spiegelt es nicht.', 'Das ist eine Sicherungskopie.'],
      wirkt: { gib: { 'bekannte-fahrtfoto': 1 } }, fakt: 'ein Fahrtfoto gesichert', heim: ['Da sind fremde Leute drauf. Aber gestochen scharf.'], buch: 'Micha hat das Foto eines Fotos gemacht.' }),
    G('update', 'die PS3 abkühlen', BAENKE + DRIN, { ding: HANDY, hin: ['Die PS3 braucht Luft. Ich auch.'], da: ['Update. Noch neun Stunden.', '41 Prozent. Nein. 40.'], wirkt: { erholung: 2 }, fakt: 'Update bei 40 Prozent', heim: ['40 Prozent. Im Februar kühlt sie wenigstens gratis.'], buch: 'Micha hat eine Konsole an die frische Luft gebracht.' }),
  ],
  ramona: [
    G('laden', 'zu den Regalen', LADEN, { wenn: { sats: 120 }, ding: TASCHE, je: 14, mal: 1, tag: 1, hin: ['Ich fass das nur kurz an.', 'Der Laden gehört uns. Also gehört mir das schon halb.'], da: ['Das gibt es zu Hause für die Hälfte.', 'Oh. Reduziert.'],
      wirkt: { sats: -120, gib: { 'bekannte-schneekugel': 1 }, laune: 4 }, fakt: 'Schneekugel gekauft, 120 Sats weniger', heim: ['Das war runtergesetzt. Ich hab gespart.'], buch: 'Ramona hat im eigenen Laden 120 Sats gespart. Sagt sie.' }),
    G('muetze', 'eine Mütze verkaufen', `${MITTE} ${TOR}`, { ding: ['tuete', '#F2C94C'], je: 16, mal: 1, tag: 1, hin: ['Ich hab da noch eine Mütze von Christian.'], da: ['Handgestrickt. Von wem, sag ich nicht.', '90. Weil es schneit.'], wirkt: { sats: 90, laune: 2 }, fakt: 'Christians Mütze verkauft: +90 Sats', heim: ['Christians Mütze ist weg. Er denkt, er hat kalte Ohren vom Kurs.'], buch: 'Ramona hat eine Mütze von Christian verkauft. 90 Sats.' }),
    G('punsch', 'auf einen Becher', `park.schornstein-lounge:sitz park.expeditionscafe:sitz park.arktisches-cafe:sitz park.hafenkneipe:sitz ${STUBEN} park-hafenhotel.hotelbar:theke`, { wenn: { wert: { pegel: { bis: 49.99 } } }, ding: BECHER, wen: ['personal'], mal: 2, hin: ['Eins mit Sahne. Ich hab gleich Feierabend.'], da: ['Da fehlt die Sahne.', 'Für die Besitzerin bitte ohne Pappbecher.'],
      wirkt: { pegel: 9, laune: 2 }, fakt: n => `${n > 1 ? `${n} Becher` : 'ein Becher'} mit Sahne`, heim: ['Der Kellner sagt jetzt Frau Direktorin. So gehört sich das.'], buch: 'Ramona ist an einem Pappbecher zur Direktorin geworden.' }),
  ],
  viktor: [
    G('trocken', 'ins Trockene', BAENKE + DRIN, { trocken: true, ding: SCHIRM, drin: ['Hier drin ist es mir zu feucht. Ich setz mich um.'], hin: ['Vier Wasserbahnen in einem Park. Ich geh Abstand halten.', 'Schnee ist auch Wasser. Nur in Tarnung.'],
      da: ['Kein Wasser in Sicht. Guter Platz.', 'Zum nächsten Wasser müsste ich laufen. Mach ich nicht.', 'Luftfeuchtigkeit ist auch Wasser. Nur feiger.'], wirkt: { nass: -20, erholung: 2 }, fakt: 'trocken geblieben', heim: ['Trocken geblieben. Wie geplant.', 'Ein Kind hat einen Schneeball geworfen. Daneben.'], buch: 'Viktor hat den trockensten Platz im Park gefunden.' }),
    G('streit', 'diskutieren', `${TOR} ${MITTE} park-hafenhotel.lobby:treff`, { trocken: true, ding: ['buch', '#B03B2B'], je: 18, mal: 1, wen: ['gast', 'personal'], hin: ['Auf dem Schild steht eine Behauptung. Ich geh da hin.'], da: ['Fünfunddreißig Minuten. Ab wann? Eben.', 'Definieren Sie erst mal „Erlebnis“.'], buch: 'Viktor hat mit einer Wartezeitanzeige diskutiert.',
      wirkt: k => (k.rng() < 0.6 ? { wirkung: { laune: 4 }, fakt: 'gegen eine Anzeigetafel gewonnen', heim: 'Sie hat die Zahl geändert. Also hatte ich recht.' } : { wirkung: { laune: 2 }, fakt: 'gegen eine Anzeigetafel unentschieden', heim: 'Sie blinkt nur noch. Das ist kein Argument.' }) }),
    G('mms', 'einen Vorrat holen', BAENKE + DRIN, { trocken: true, ding: TUETE, mal: 1, tag: 1, hin: ['Ich hab da noch was in der Jacke.'], da: ['2019. Ein trockener Jahrgang.'], wirkt: { satt: 6, gib: { 'bekannte-mms': 1 } }, fakt: 'M&Ms von 2019 in der Tasche', heim: ['Damit haben wir den Park gewonnen. Etwas Respekt.'], buch: 'Viktor hat seinen Vorrat umgelagert.' }),
  ],
};
const HAEUSER = alle('park.schornstein-lounge park.dampfkessel park.kesselhaus park.mechanikerladen park.info-ma park.premium-lounge park.markthalle park.hafenkneipe park.schiffskammer park.info-ha park.kapitaenskajuete park.dschungelcamp park.expeditionscafe park.info-ds park.polarimbiss park.arktisches-cafe park.arktisstation park.info-po park.forschungsstation park.hafenhotel park.polarhotel', 'tuer');
// Was jeden irgendwann trifft: Regen, Hunger, kalte Füße, müde Beine. Geht vor
export const FUER_ALLE = [
  G('regen', 'an eine Hauswand', HAEUSER, { vor: true, regen: true, ding: SCHIRM, tag: 3, je: 1, mal: 40, wenn: { wetter: 'regen' }, hin: ['Es regnet. Ich stell mich unter.'], da: ['Hier tropft es nur ein bisschen.'], wirkt: { nass: -20 }, fakt: 'untergestellt', heim: ['Trocken. Fast.'] }),
  G('essen', 'etwas essen', `${TERRASSEN} ${STUBEN}`, { vor: true, ding: TELLER, mal: 2, je: 10, wen: ['personal'], wenn: { wert: { satt: { bis: 25 } }, zeit: ['09:00', '21:00'] }, hin: ['Ich hol mir was. Bin gleich zurück.'], da: ['Heiß. Gut. Meins.'], wirkt: { satt: 22, laune: 2 }, fakt: 'satt geworden', heim: ['Satt. Ihr habt was verpasst.'] }),
  G('kalt', 'die Füße aufwärmen', `${TERRASSEN} ${STUBEN}`, { tag: 1, mal: 1, ding: BECHER, wenn: { eins: [{ wetter: 'schnee' }, { wetter: 'frost' }], zeit: ['09:00', '20:00'] }, hin: ['Meine Füße haben gekündigt. Ich wärm mich auf.'], da: ['Der Becher ist die Heizung.'], wirkt: { laune: 3, erholung: 2 }, fakt: 'aufgewärmt', heim: ['Zehen wieder da. Alle.'] }),
  G('muede', 'die Beine hochlegen', BAENKE + DRIN, { vor: true, wenn: { wert: { erholung: { bis: 15 } } }, ding: null, hin: ['Ich setz mich kurz ab.'], da: ['Chrrr.', 'Zwanzigtausend Schritte. Sagt das Knie.'], wirkt: { erholung: 6 }, fakt: 'ausgeruht', heim: ['Wer hat das Licht angemacht?'] }),
];
export default { gewohnheiten: GEWOHNHEITEN, alle: FUER_ALLE, figur: 'bekannte-' }; // figur: Trifft einer dort seinen Doppelgänger (Figur bekannte-<rüther>), macht er Platz

