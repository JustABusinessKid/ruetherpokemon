// Park-Welt, Paket „eigentuemer“: Christian als Parkleiter. Herr Klemm (klemm.js) nimmt ihm den Park ab oder hält ihm das Klemmbrett hin, was er an den Preisen dreht, sieht man
// draußen (folgen.js), und im Büro hängt die Urkunde. Getauft wird der Park beim Festakt (Paket einzug). Die Zahlen und Knöpfe dazu zeigt das Paket leitstand.
import { wirke } from '../../ibiza/kern.js';
import { park } from '../simwelt.js';
import { ANKUNFT } from '../einzug/schritt.js';
import { ruft } from '../einzug/auftakt.js';
import { aufSeite } from '../leitstand/tafel.js';
import { KLEMM, rede, folge, nachricht, parkname } from './klemm.js';
import { folgen, eintritt, kreide, aufkleber, STAFFELEI, TEUER, BILLIG } from './folgen.js';
import { euro } from '../leitstand/seiten.js';

const RUNDGANG = ['park.tor', 'park.kesselplatz', 'park.hansaplatz', 'park.tempelplatz', 'park.dorfplatz'], im = id => ({ ereignis: `eigentuemer-${id}` });
// Vor dem Festakt ist er nicht im Park; danach wartet er in der Suite am Leitstand, bis man ihn kennt (Paket einzug, erste Stunde), auch nachts
const SUITE = { ort: 'park-hafenhotel-og5.suite-buero', at: [13, 143] /* hinter der Gruppe: Vor ihr läge er unter dem Gesprächsblatt */, tut: 'wartet am Leitstand', wenn: { ereignis: ['einzug-suite', 'einzug-leitstand'] } };
const seite = (id, ort, was, name, tafel) => ({ id: `eigentuemer-${id}`, ort, platz: 'geraet', was, name, zeichen: 'lupe', tun: { tafel: aufSeite(tafel) } });
// Leute an den Kassen: Zum Listenpreis stehen sie an, bei gesalzenen Preisen drehen die meisten um, zum Sparpreis kommen mehr
const mantel = c => [[c, -5, -10, 1, 3], [c, 4, -10, 1, 3]]; // Ärmel (look.teile kommt mit dem Paket belegschaft; ohne den Rahmen dazu bleiben die Arme bloß)
const kunde = (id, n, tag, nah, muetze) => ({ id: `eigentuemer-${id}`, n, name: 'Tagesgast', tags: ['gast'], look: { kurz: false, hut: false, teile: [...mantel('#3A4250'), [muetze, -3, -17, 6, 2]] }, tag: [{ von: '05:30', weg: true }, ...tag, { von: '19:00', weg: true }], nah });
// Ihr Auto steht in der Reihe gleich vor den Kassen (feste Felder): Wer umkehrt, ist nach einer knappen Minute dort, und wer zurückkommt, ebenso schnell wieder an der Kasse
// Die Schlange der Simulation (Paket besucher) steht auf den Plätzen der Kasse. Diese sieben stehen als zweite Reihe links daneben, jeder auf seinem Feld; ganz vorn bis neun die Rubberts (Paket bekannte)
const REIHE = { kunde: [393, 392, 391, 390, 389].map(y => [253, y]), zahler: [395, 394].map(y => [253, y]) }, kasse = (von, wer) => ({ von, ort: 'park.kassen', at: REIHE[wer], tut: 'wartet auf die Eintrittskarten' }), AUTOS = [253, 255, 257, 259, 263].map(x => [x, 435]), umkehren = von => ({ von, ort: 'park.parkplatz', at: AUTOS, vorrang: true, wenn: im('teuer'), tut: 'geht wieder zum Auto' });
const ZU_TEUER = k => { const p = park(k)?.lies('leitung')?.preise.erwachsene ?? 0, n = p.toLocaleString('de-DE', { maximumFractionDigits: 0 }); return [`${n} Euro? Pro Kopf?`, `Für ${n} Euro will ich eine Bahn mitnehmen.`, 'Wir gehen in den Zoo. Der ist auch kalt.', 'Kinder, wir fahren heim. Papa rechnet.'][k.l.tag % 4]; };

export default {
  id: 'eigentuemer',
  figuren: [
    { id: KLEMM, name: 'Herr Klemm', zeigName: true, nachts: true, nah: ruft('st-2', 'Herr Rüther? Das hier blinkt für Sie.', 4), tags: ['personal', 'leitung'], look: { hemd: '#2F4858', hose: '#28282F', haar: '#8A8F94', brille: true, hand: 'klemmbrett', kurz: false, hut: false, teile: [...mantel('#2F4858'), ['#C0563B', -2.5, -11, 5, 1.2]] }, rede,
      tag: [{ von: '05:30', weg: true, vorrang: true, wenn: { ereignis: ANKUNFT } }, { von: '05:30', vorrang: true, ...SUITE }, { von: '05:30', ...SUITE }, { von: '05:30', weg: true }, { von: '06:30', ort: 'park-zentrale-og1.direktion', platz: 'personal', was: 'direktion', tut: 'liest, was die Nacht geschrieben hat' }, { von: '08:30', runde: RUNDGANG, takt: 20, tut: 'geht den Park ab' },
        { von: '10:30', ort: 'park-zentrale-og1.direktion', platz: 'personal', was: 'direktion', tut: 'telefoniert mit dem Lager' }, { von: '13:00', ort: 'park-kantine.gastraum', platz: 'sitz', tut: 'isst, was auf dem Klemmbrett steht' },
        { von: '13:45', runde: [...RUNDGANG].reverse(), takt: 25, tut: 'geht den Park noch einmal ab' }, { von: '17:00', ort: 'park-zentrale-og1.direktion', platz: 'personal', was: 'direktion', tut: 'zählt zusammen' },
        { von: '19:30', ort: 'park.tor', platz: 'treff', tut: 'verabschiedet die Letzten' }, { von: '20:45', ort: 'park-zentrale-og1.direktion', platz: 'personal', was: 'direktion', tut: 'schreibt den Tagesbericht' }, { von: '23:50', ...SUITE }, { von: '23:50', weg: true }] },
    kunde('kunde', 5, [umkehren('08:45'), kasse('08:45', 'kunde')], [{ wenn: { tut: 'geht wieder zum Auto' }, r: 4, sagt: ZU_TEUER, einmal: 'besuch' }, { r: 3, sagt: ['Zweimal Erwachsene, dreimal quengelig.', 'Ich steh hier schon seit dem Frühstück. Im Auto.', 'Die Jahreskarte lohnt sich ab dreimal. Haben wir ausgerechnet.'], einmal: 'tag' }], '#8A2B1F'),
    kunde('zahler', 2, [kasse('09:00', 'zahler')], [{ wenn: im('teuer'), r: 3, sagt: 'Ist mir egal. Ich habe den Kindern den Drachen versprochen. Gibt es hier einen Drachen?', einmal: 'tag' }, { r: 3, sagt: 'Einmal alles, bitte.', einmal: 'tag' }], '#E9DFC2'),
    kunde('sparer', 7, [{ von: '08:45', ort: 'park.kassen', platz: 'treff', wenn: im('billig'), tut: 'hat vom Sparpreis gehört' }, { von: '08:45', weg: true }], [{ r: 3, sagt: ['Bei dem Preis hab ich den Schwager mitgebracht.', 'Stimmt das Schild? Schnell, bevor es einer merkt.'], einmal: 'besuch' }], '#2B6E5E'),
  ],
  ereignisse: [ // nur von Hand (minute): Die Preise stehen so, dass man es an den Kassen sieht
    { id: 'eigentuemer-teuer', name: 'Gesalzene Preise', chance: 0, von: ['09:00', '19:00'], dauer: 60 }, { id: 'eigentuemer-billig', name: 'Sparpreise', chance: 0, von: ['09:00', '19:00'], dauer: 60 },
  ],
  punkte: [
    { id: 'eigentuemer-gerahmt', karte: 'park-gaenge', at: STAFFELEI, name: 'Urkunde, gerahmt', zeichen: 'lupe', klein: true, wenn: { flag: { 'eigentuemer-umbenannt': true } }, rede: [{ id: 'gerahmt', sagt: '„Rütherland“, in Christians Schrift. Das R ist größer als der Rest.', wahl: [{ text: 'Das Schild am Tor ansehen', wirkung: { reise: 'park.tor' } }, { text: 'Schon gut' }] }] },
    seite('modell', 'park-gaenge.buero', 'parkmodell', 'Parkmodell: Wo sind die Gäste?', 'gaeste'), seite('tresor', 'park-gaenge.buero', 'tresor', 'Tresor: Umsatz von heute', 'umsatz'),
    seite('suitenmodell', 'park-hafenhotel-og5.suite-buero', 'parkmodell', 'Parkmodell: Wo sind die Gäste?', 'gaeste'), seite('akten', 'park-hafenhotel-og5.suite-buero', 'aktenschrank', 'Tagesberichte', 'bericht'),
    { id: 'eigentuemer-preistafel', karte: 'park', at: [259.5, 390.9], name: 'Preistafel', zeichen: 'lupe', rede: [{ id: 'preistafel', sagt: k => { const l = park(k)?.lies('leitung'); if (!l) return 'Die Tafel ist leer. Jemand sucht die Kreide.'; const p = euro(l.preise.erwachsene), schild = aufkleber(l);
      return { rot: `Erwachsene ${p}, in Rot. ${schild ? `An der Ecke klebt noch ein Schild: ${schild}.` : 'Man muss schon hinsehen.'}`, gruen: `Erwachsene ${p}, in Grün. Kein Tippfehler. Zweimal geprüft.`, gelb: `Erwachsene ${p}, wie im Prospekt.` }[kreide(l)]; },
      wahl: [{ text: 'Plus 70 Prozent. Auf alles.', wirkung: k => { park(k)?.befehl('leitung', { art: 'plus70' }); preisSchau(k); }, sagt: 'Die Zahlen klappen um. Rot steht ihnen.' }, { text: 'Zurück zum Listenpreis', wirkung: k => { park(k)?.befehl('leitung', { art: 'listenpreis' }); preisSchau(k); }, sagt: 'Die Zahlen klappen zurück. Wieder Gelb.' },
        { text: 'Einzeln einstellen', wirkung: { tun: { tafel: aufSeite('preise') } } }, { text: 'Weiter' }] }] },
  ],
  sprueche: [
    { wenn: im('teuer'), wer: 'hildegard', sagt: 'Christian, die Leute drehen am Schild um. Ich sehe das von hier.' }, { wenn: im('teuer'), wer: 'christian', sagt: 'Weniger Leute, mehr pro Kopf. Das ist kein Schaden, das ist eine Strategie.' },
    { wenn: im('billig'), wer: 'christian', sagt: 'So billig war ich noch nie. Mir ist nicht gut.' }, { wenn: { ort: 'park.tor', flag: { 'eigentuemer-umbenannt': true } }, wer: 'christian', sagt: 'Lies mal vor, was da steht. Nein, laut.' },
  ],
  schichten: [folgen, folge],
  on: { minute: k => { preisSchau(k); nachricht(k); const a = park(k)?.lies('sicherheit')?.alarmstufe; if (a && k.s.flags['eigentuemer-alarm'] !== a) k.s.flags['eigentuemer-alarm'] = a; } },
};
// Hält die beiden Ereignisse auf dem Stand der Preise: Tagesabläufe dürfen nur nach Ereignissen fragen, nicht nach der Simulation
function preisSchau(k) {
  const l = park(k)?.lies('leitung'), p = l ? eintritt(l) : 1;
  for (const [id, an] of [['eigentuemer-teuer', p >= TEUER], ['eigentuemer-billig', p <= BILLIG]]) if (an !== k.l.ereignisse.includes(id)) wirke(an ? { loese: { [id]: 1410 } } : { loeseAus: id }, k);
}
export { parkname };
