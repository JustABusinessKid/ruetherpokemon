// Ibiza-Welt, Paket „ausflug“: die drei Halte im Hotel und in der Stadt (Fahrplan, Schlange, Fahrschein), letzter Bus, Nachtbus, durchgemacht, Faltplan,
// wer im Hotel bleibt (Trupp „fort“, welt.js Notausgang), Polizei, Sammlung. Fahrten selbst: fahrten.js.
import * as K from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { A, B, FAHRT, HOTEL, HAFEN, IN_STADT, IM_HOTEL, TAGESKARTE as KARTENPREIS, LETZTER_BUS, LETZTES_BOOT, NACHTBUS, STREIFE_MIN, EINSTIEG, inStadt, mein, naechste, steht, fenster, ausfall, karteGilt, taxiPreis, nachts, war } from './plan.js';
import { ALBUM, S, FAHRSCHEIN, TAGESKARTE, FALTPLAN, namen, einsteigen, fahrer, bootWahl, taxiWahl } from './fahrten.js';

const GEHEN = { text: 'Weitergehen' }, arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const hin = (ort, text) => ({ text, wirkung: { kennt: ort, flag: { 'ziel-ort': ort }, sagt: 'Den goldenen Spuren nach.' } });
const um = m => K.hhmm(m);

// ---------- Bus: Haltestelle mit Fahrplan, Automat, Schlange ----------
const karteKaufen = k => { const n = K.hat(k.s, TAGESKARTE); if (n > 1) K.nimm(k.s, TAGESKARTE, n - 1); k.s.flags[A('karte-tag')] = k.l.tag; };
const automat = [
  { text: `Fahrschein ziehen (${FAHRT.bus.preis} Sats)`, kostet: { sats: FAHRT.bus.preis }, pleite: 'Der Automat nimmt nur, was da ist. Es ist zu wenig da.', wirkung: { gib: { [FAHRSCHEIN]: 1 }, sagt: 'Der Automat druckt langsam. Er genießt das.' }, weiter: 'plan' },
  { text: `Tageskarte ziehen (${KARTENPREIS} Sats)`, wenn: k => !karteGilt(k), kostet: { sats: KARTENPREIS }, pleite: 'Für die Tageskarte reicht es nicht.', wirkung: [{ gib: { [TAGESKARTE]: 1 } }, karteKaufen, { sagt: 'Gilt heute in jedem Bus, auch im Nachtbus. Morgen gilt sie als Lesezeichen.' }], weiter: 'plan' }];
const nachtbus = k => k.l.min >= NACHTBUS - 10 && k.l.min <= NACHTBUS + 6, verpasst = k => k.l.min > LETZTER_BUS + 1 && k.l.min < K.TAG1;
const busRede = richtung => {
  const stadt = richtung === 'zurueck', P = FAHRT.bus, akt = A(stadt ? 'anstehen-stadt' : 'anstehen'), n = k => naechste('bus', richtung, k.l.min);
  return [
    { wenn: k => ausfall(k, 'bus'), sagt: 'Am Fahrplan klebt ein Zettel: „Wegen Hochwasser kein Busverkehr. Die Straße am Kreisel ist ein Fluss.“ Darunter, kleiner: „Taxi fährt. Taxi fährt immer.“', wahl: [hin(stadt ? HAFEN.taxi : HOTEL.taxi, 'Zum Taxi'), GEHEN] },
    ...(stadt ? [
      { wenn: k => verpasst(k) && nachtbus(k), wirkung: { sammle: S('verpasst') }, sagt: 'Der Nachtbus steht da: Licht an, Motor aus, Fahrer wach. „Hotels. Alle. Ihres auch. Irgendwann.“', wahl: [
        { text: 'Fahrschein abgeben', wenn: { hat: FAHRSCHEIN }, kostet: { [FAHRSCHEIN]: 1 }, wirkung: k => einsteigen(k, 'nachtbus', richtung) },
        { text: 'Tageskarte zeigen', wenn: karteGilt, wirkung: k => einsteigen(k, 'nachtbus', richtung) },
        { text: `Beim Fahrer lösen (${FAHRT.nachtbus.preis} Sats)`, kostet: { sats: FAHRT.nachtbus.preis }, pleite: 'Dafür reicht es nicht. Der Fahrer zuckt mit einer Schulter. Die andere schläft.', wirkung: k => einsteigen(k, 'nachtbus', richtung) }, GEHEN] },
      { wenn: verpasst, wirkung: { sammle: S('verpasst') }, sagt: k => `Der letzte Bus ist um ${um(LETZTER_BUS)} gefahren. ${k.l.min < NACHTBUS - 10 ? `Um ${um(NACHTBUS)} hält hier noch der Nachtbus.` : 'Auch der Nachtbus ist durch.'} Sonst: Taxi (nachts doppelt) oder durchmachen bis zum ersten Bus um ${um(P.zurueck[0])}.`, wahl: [
        { text: `Auf den Nachtbus warten (${um(NACHTBUS)})`, wenn: k => k.l.min < NACHTBUS - 10, wirkung: { warte: { bis: um(NACHTBUS - 8) } } },
        hin(HAFEN.taxi, 'Zum Taxistand'),
        { text: 'Durchmachen', wirkung: { laune: 2, sagt: 'Mutig. Die Bänke am Hafen sind aus Stein. Die Bars nicht.' } }, GEHEN] }] : []),
    { wenn: k => n(k) == null, sagt: `Der letzte Bus in die Stadt ist um ${um(P.hin.at(-1))} gefahren. Der erste fährt um ${um(P.hin[0])}. Das Taxi an der Vorfahrt fährt immer.`, wahl: [hin(HOTEL.taxi, 'Zur Vorfahrt'), GEHEN] },
    { id: 'plan', sagt: k => `${stadt ? 'Fahrplan am Hafen' : 'Fahrplan am Kreisel'}: ${stadt ? `zum Hotel alle 30 Minuten, letzter Bus ${um(LETZTER_BUS)}, Nachtbus ${um(NACHTBUS)}` : `in die Stadt alle 30 Minuten von ${um(P.hin[0])} bis ${um(P.hin.at(-1))}, zurück bis ${um(LETZTER_BUS)}`}. Fahrzeit ${P.min} Minuten. ${steht('bus', richtung, k.l.min) ? `Der Bus steht da, Abfahrt ${um(n(k))}.` : `Nächster Bus: ${um(n(k))}.`}${stadt && K.gilt({ ereignis: A('letzter-bus') }, k) ? ' Das ist der letzte.' : ''} Daneben ein Automat.`, wahl: [
      { text: k => (steht('bus', richtung, k.l.min) ? 'Vorn anstellen und einsteigen' : `Anstellen (Abfahrt ${um(n(k))})`), tun: { aktivitaet: akt } },
      ...automat,
      { text: 'Christian: den Fahrpreis in Rendite umrechnen', wenn: [{ team: 'christian' }, { einmal: A('rendite') }], wirkung: { einmal: A('rendite'), laune: 2 }, sagt: `„${P.preis} Sats für ${P.min} Minuten. Hätte man die vor zehn Jahren gehalten, wäre das heute ein Bus.“`, weiter: 'plan' },
      GEHEN] }];
};

// ---------- Boot: stündlich, teurer, bei Regen gar nicht ----------
const bootRede = richtung => {
  const stadt = richtung === 'zurueck', P = FAHRT.boot, n = k => naechste('boot', richtung, k.l.min), da = k => steht('boot', richtung, k.l.min);
  return [
    { wenn: k => ausfall(k, 'boot'), sagt: 'An der Kette hängt ein Schild: „Bei Regen kein Boot. Der Kapitän ist aus Zucker. Sagt der Kapitän.“', wahl: [hin(stadt ? HAFEN.bus : HOTEL.bus, 'Zum Bus'), GEHEN] },
    { wenn: k => n(k) == null, sagt: stadt ? `Das letzte Boot zum Hotel ist um ${um(LETZTES_BOOT)} gefahren. Zurück geht es noch mit dem Bus (letzter ${um(LETZTER_BUS)}) oder dem Taxi.` : `Das letzte Boot in die Stadt ist um ${um(P.hin.at(-1))} gefahren. Morgen ab ${um(P.hin[0])} wieder. Der Bus am Kreisel fährt bis ${um(FAHRT.bus.hin.at(-1))}.`, wahl: [hin(stadt ? HAFEN.bus : HOTEL.bus, 'Zum Bus'), GEHEN] },
    { id: 'boot', sagt: k => `Hafenboot: ${stadt ? `zum Hotel stündlich, letztes Boot ${um(LETZTES_BOOT)}` : `in die Stadt stündlich von ${um(P.hin[0])} bis ${um(P.hin.at(-1))}, zurück bis ${um(LETZTES_BOOT)}`}. ${P.min} Minuten übers Wasser, ${P.preis} Sats. ${da(k) ? `Das Boot liegt da, der Kapitän zählt Taue. Abfahrt ${um(n(k))}.` : `Nächstes Boot: ${um(n(k))}.`}`, wahl: [
      { text: k => `Warten, bis das Boot anlegt (${um(n(k) - EINSTIEG)})`, wenn: k => !da(k), wirkung: k => K.wirke({ warte: { bis: um(n(k) - EINSTIEG + 1) } }, k) },
      ...bootWahl(richtung, 'boot').map(o => (o.wirkung || o.chance ? { ...o, wenn: [da, ...arr(o.wenn)] } : o))] }];
};
// ---------- Taxi: jederzeit, teuer, schnell, der Fahrer redet ----------
const taxiRede = richtung => [{ id: 'taxi', sagt: k => `„${richtung === 'hin' ? 'Stadt' : 'Hotel'}? ${taxiPreis(k)} Sats, ${FAHRT.taxi.min} Minuten.${nachts(k) ? ' Nachts doppelt. Das steht nirgends, gilt aber.' : ''}${k.s.flags[A('taxi-stamm')] ? ' Für Sie 150 weniger. Ich vergesse kein Trinkgeld.' : ''}“ Der Fahrer faltet eine Zeitung, die er nicht gelesen hat.`, wahl: taxiWahl(richtung, 'taxi') }];

const P = (id, wo, name, bild, rede, mehr = {}) => ({ id: A(id), ...wo, name, bild: B(bild), art: 'fahren', ohneMerk: true, rede, ...mehr });
export const punkte = [
  P('halt', { ort: HOTEL.bus, platz: 'halt' }, 'Bus nach Ibiza-Stadt', 'halt', busRede('hin'), { wenn: { zeit: ['05:30', '00:30'] } }), // danach gehört das Schild dem Nachtbus der Linie 0 (Paket nachts)
  P('boot', { ort: HOTEL.boot, platz: 'verkauf' }, 'Boot nach Ibiza-Stadt', 'boot', bootRede('hin')),
  P('taxi', { ort: HOTEL.taxi, platz: 'parkplatz' }, 'Taxi nach Ibiza-Stadt', 'taxi', taxiRede('hin')),
  P('s-halt', { ort: HAFEN.bus, platz: 'halt' }, 'Bus zum Hotel', 'halt', busRede('zurueck')),
  P('s-boot', { ort: HAFEN.boot, platz: 'halt' }, 'Boot zum Hotel', 'boot', bootRede('zurueck')),
  P('s-taxi', { ort: HAFEN.taxi, platz: 'halt' }, 'Taxi zum Hotel', 'taxi', taxiRede('zurueck')),
];
export const schlangen = {
  [A('bus')]: { kopf: { ort: HOTEL.bus, platz: 'halt' }, ort: HOTEL.bus, ab: fenster('bus', 'hin'), takt: 1, laenge: 8 },
  [A('bus-stadt')]: { kopf: { ort: HAFEN.bus, platz: 'schlange' }, ort: HAFEN.bus, ab: fenster('bus', 'zurueck'), takt: 1, laenge: 8 },
};
export const aktivitaeten = {
  [A('anstehen')]: { form: 'anstehen', name: 'Auf den Bus warten', text: 'Hinten anstellen. Der Bus hält vorn am Schild, acht Minuten vor der Abfahrt geht die Tür auf.', ort: HOTEL.bus, schlange: A('bus'), dran: { rede: fahrer('hin') } },
  [A('anstehen-stadt')]: { form: 'anstehen', name: 'Auf den Bus warten', text: 'Hinten anstellen. Wer vorn steht, sitzt. Wer hinten steht, steht.', ort: HAFEN.bus, schlange: A('bus-stadt'), dran: { rede: fahrer('zurueck') } },
};
// Wer mit ansteht: Fahrgäste zu ein paar Abfahrten, in der Stadt auch zum letzten Bus
const OHNE_FLUT = { nicht: { wetter: 'flut' } };
const gaeste = (id, name, schlange, zeiten, sagt, tipp) => ({ id: A(id), name, n: 5, versatz: 2, look: { hand: 'tasche' },
  tag: [{ von: '05:30', weg: true }, ...zeiten.flatMap(z => [{ von: um(K.minuten(z) - 14), schlange, wenn: OHNE_FLUT, tut: 'wartet auf den Bus' }, { von: um(K.minuten(z) + 2), weg: true }])],
  rede: [{ sagt, wahl: [{ text: 'Und was lohnt sich?', wirkung: { kennt: tipp[0], laune: 1 }, sagt: tipp[1] }, GEHEN] }] });
export const figuren = [
  gaeste('fahrgast', 'Fahrgast', A('bus'), ['10:00', '11:30', '14:00', '17:00', '19:30', '21:30'], ['Ich fahre jeden Tag in die Stadt. Das Hotel ist mir zu inklusive.', 'Der Bus kommt pünktlich. Das ist das Unheimliche an ihm.', 'Drüben kostet alles. Das macht es irgendwie echter.'], ['stadt.mercat-vell', 'Der Mercat Vell, unten vor dem Tor. Und dann durchs Tor und einfach hoch, bis es nicht mehr höher geht.']),
  gaeste('heimfahrer', 'Fahrgast', A('bus-stadt'), ['13:10', '18:10', '22:10', '00:10'], ['Ich habe drei Tüten und weiß bei keiner mehr, warum.', 'Der letzte fährt um zehn nach zwölf. Danach wird es teuer oder lang.', 'Oben an der Burg war ich. Runter ging schneller.'], ['stadt.portal-taules', 'Das Portal de ses Taules. Wer da durchgeht, kommt mit Muskelkater wieder heraus. Lohnt sich.']),
];

// ---------- Dinge ----------
const ZIELE = [['stadt.obelisk', 'Hafen: Obelisk am Kai'], ['stadt.mercat-vell', 'Mercat Vell'], ['stadt.portal-taules', 'Portal de ses Taules'], ['stadt.kathedralplatz', 'Kathedrale'], ['stadt.burg', 'Burg'], ['stadt.vara-de-rey', 'Passeig de Vara de Rey'], [HAFEN.bus, 'Zurück: Bushaltestelle'], [HAFEN.boot, 'Zurück: Anleger'], [HAFEN.taxi, 'Zurück: Taxistand']];
const PLAN_REDE = { id: A('plan'), name: 'Faltplan', bild: B('faltplan'), ohneMerk: true, rede: [{ id: 'auf', wirkung: { kennt: ZIELE.map(z => z[0]) }, sagt: 'Der Faltplan von Ibiza-Stadt. Hafen unten, Burg oben, dazwischen Gassen, die nur auf dem Papier gerade sind. Wohin?', wahl: [
  ...ZIELE.map(([ort, text]) => ({ text, wenn: k => !k.orte.has(ort), wirkung: { flag: { 'ziel-ort': ort }, sagt: 'Den goldenen Spuren nach.' } })),
  { text: 'Ramona: noch zwei mitnehmen, die sind umsonst', wenn: [{ team: 'ramona' }, { einmal: A('plaene') }], wirkung: { einmal: A('plaene'), gib: { [FALTPLAN]: 2 }, laune: 3 }, sagt: 'Ramona hat jetzt drei. Einen zum Benutzen, einen zum Schonen, einen falls.', weiter: 'auf' },
  { text: 'Wieder zusammenfalten', chance: { kunst: 'technik', basis: 0.15 }, gut: { sagt: 'Er ist zu. Flach. Wie neu. Das hat hier seit Jahren keiner geschafft.', wirkung: { laune: 6, zaehle: A('gefaltet') } }, schlecht: { sagt: 'Er ist jetzt größer als vorher. Und hat eine Falte mehr, die keiner bestellt hat.', wirkung: { laune: -1 } } }] }] };
export const dinge = {
  [FAHRSCHEIN]: { name: 'Fahrschein', text: 'Eine Fahrt mit dem Linienbus, Hotel oder Stadt. Der Fahrer will ihn sehen, der Kontrolleur lochen.', stapel: 6, bild: B('fahrschein') },
  [TAGESKARTE]: { name: 'Tageskarte', text: 'Gilt am Tag des Kaufs in jedem Bus, auch im Nachtbus. Am nächsten Tag gilt sie als Lesezeichen.', bild: B('tageskarte') },
  [FALTPLAN]: { name: 'Faltplan Ibiza-Stadt', text: 'Nennt die Orte der Stadt und legt eine Spur dorthin. Lässt sich auf-, aber selten wieder zufalten.', stapel: 3, bild: B('faltplan'), benutzen: { wenn: IN_STADT, sperre: 'Im Hotel zeigt er nur, wo man gerade nicht ist.', bleibt: true, wirkung: { tun: { rede: PLAN_REDE } } } },
};

// ---------- Sammlung ----------
const VIERTEL = { hafen: 'Hafen', marina: 'La Marina', penya: 'Sa Penya', tor: 'Am Tor und Plaça de Vila', oben: 'Ganz oben', mauer: 'Mauer und Bollwerke', west: 'Vara de Rey und Westen' };
export const sammlungen = { [ALBUM]: { name: 'Ausflug', text: 'Hin, zurück und was dazwischen schiefging.', eintraege: [
  ['bus', 'Linienbus', 'Vom Kreisel in die Stadt oder zurück.', 'Am Kreisel hält ein Bus.'], ['boot', 'Hafenboot', 'Übers Wasser, teurer, schöner.', 'Am Wassersport legt stündlich ein Boot ab.'], ['taxi', 'Taxi', 'Zwölf Minuten Monolog.', 'An der Vorfahrt wartet immer eins.'],
  ['einfahrt', 'Hafeneinfahrt', 'Um die Mole, Dalt Vila über allem.', 'Die sieht man nur vom Boot.'], ['kontrolle', 'Gelocht', 'Der Kontrolleur kam, und alles war in Ordnung.', 'Manchmal steigt einer mit Weste zu.'], ['schwarz', 'Durchgekommen', 'Ohne Fahrschein angekommen.', 'Hinten einsteigen geht auch.'],
  ['allein', 'Nicht alle', 'Einer blieb im Hotel und hat es überlebt.', 'Es müssen nicht alle mit.'], ['verpasst', 'Letzter Bus verpasst', 'Zehn nach zwölf war es schon.', 'Nach Mitternacht am Bushalt in der Stadt.'], ['nachtbus', 'Nachtbus', 'Elf Hotels, eins davon eures.', 'Um halb drei hält am Hafen noch einer.'],
  ['durch', 'Durchgemacht', 'Um fünf noch in der Stadt gewesen.', 'Wer gar nicht heimfährt.'], ['streife', 'Streifenwagen', 'Kostenlos zurück ins Hotel. Hinten.', 'In der Stadt gefasst werden.'],
  ...Object.entries(VIERTEL).map(([v, name]) => [`v-${v}`, `Viertel: ${name}`, 'Betreten.', 'Ein Viertel von Ibiza-Stadt.'])].map(([id, name, text, hinweis]) => ({ id: A(`s-${id}`), name, text, hinweis })),
  belohnung: [{ ab: 6, text: 'Sechs Einträge: zwei Fahrscheine und 300 Sats', wirkung: { gib: { [FAHRSCHEIN]: 2 }, sats: 300 } }, { alle: true, text: 'Alles gesehen', wirkung: { sats: 2500, tagebuch: 'Ausflug komplett: jeder Weg, jedes Viertel, jede Panne.' } }] } };

// ---------- Wer im Hotel bleibt ----------
// Stand daheim = { wer, ort, tag, min, da }: da = 0, solange sie fort sind; ab der Rückkehr zählt da die Minuten, nach zwölf ist der Eintrag weg.
const DAHEIM = {
  hildegard: [['Ich war dreimal am Buffet. Einer muss ja. Ich hab euch was eingepackt.', { satt: 60, gib: { 'liegen-broetchen': 2 } }], ['Ich habe eure Betten neu bezogen. Die vom Hotel können das nicht.', { erholung: 6, laune: 3 }]],
  viktor: [['Ich saß im Schatten. Es war derselbe Schatten wie gestern. Er hat sich bewährt.', { erholung: 14, satt: 25 }], ['Ich habe die Hausordnung gelesen. Ganz. Paragraf neun ist anfechtbar.', { laune: 5, satt: 20 }]],
  christian: [['Ich habe den Kurs beobachtet. Vom Xtra Time aus. Plus 70 Prozent. Beim Bier.', { pegel: 35, laune: 4, satt: 15 }], ['Ich habe dem Barkeeper ein Wallet eingerichtet. Er weiß es noch nicht.', { pegel: 20, laune: 3 }]],
  micha: [['Ich habe das WLAN gefunden. Es wohnt hinter der Eismaschine. Sagt es keinem.', { laune: 6, satt: 20 }], ['Vier Raubkopien verkauft. Vom Handtuch aus. Bar.', { sats: 200, sonne: 15 }]],
  ramona: [['Ich war in allen Shops. Zweimal. Gekauft habe ich nichts, aber ich weiß jetzt alles.', { laune: 4, satt: 20 }], ['Ich habe nachgerechnet, was euer Ausflug gekostet hat. Wollt ihr es wissen? Nein.', { laune: 2, satt: 25 }]],
};
const JETZT = { hildegard: 'steht vermutlich vor dem La Sal. Oder in eurem Zimmer und räumt um.', viktor: 'sitzt. Wo, ist offen. Dass, nicht.', christian: 'ist im Xtra Time und hält. Den Kurs und ein Glas.', micha: 'sucht WLAN oder verkauft etwas vom Handtuch aus.', ramona: 'ist in einem der Shops. In welchem, ändert sich minütlich.' };
const wahlVon = (wer, d) => DAHEIM[wer]?.[Math.floor(K.rnd(d.tag * 31 + d.min, wer) * 2)] || ['Es war ruhig. Verdächtig ruhig.', { erholung: 5 }];
export function heimkehr(k) {
  const m = mein(k), d = m.daheim; if (!d || d.da) return;
  d.da = 1;
  const lang = (k.l.tag - d.tag) * 1410 + k.l.min - d.min > 90; // wer nur kurz weg war, hat drüben nichts verpasst
  for (const wer of d.wer) { const [, w] = wahlVon(wer, d); if (lang) K.wirke(w, { ...k, fuer: [wer] }); }
  if (k.l.tag > d.tag) K.wirke({ ruf: { familie: -2 }, tagebuch: `${namen(d.wer)} ${d.wer.length > 1 ? 'haben' : 'hat'} die ganze Nacht nichts von euch gehört.` }, k);
}
export const fort = {
  an: s => !!s.pakete.ausflug?.daheim,
  wer: s => { const d = s.pakete.ausflug.daheim; return d.da ? [] : d.wer; },
  entlasse: s => { const d = s.pakete.ausflug?.daheim; if (d && !d.da) d.da = 1; },
  ort: s => s.pakete.ausflug.daheim.ort, zurueck: () => 'War im Hotel. Jetzt wieder dabei.',
  satz: (wer, s) => wahlVon(wer, s.pakete.ausflug.daheim)[0],
  anruf: (k, wer, name) => ({ id: A('daheim'), name, gesicht: wer[0], ohneMerk: true, rede: [{ sagt: `${name} ${wer.length > 1 ? 'sind' : 'ist'} im Hotel geblieben. ${K.rufname(wer[0])} ${JETZT[wer[0]] || 'macht Urlaub.'} Am Hotel ${wer.length > 1 ? 'sind sie' : `ist ${wer[0] === 'hildegard' || wer[0] === 'ramona' ? 'sie' : 'er'}`} wieder dabei.`, wahl: [
    { text: 'Anrufen', wenn: { einmal: A('anruf') }, wirkung: { einmal: A('anruf'), ruf: { familie: 1 }, laune: 1 }, sagt: wer[0] === 'micha' ? 'Kein Netz. Bei ihm, nicht bei dir. Die Mailbox sagt: „Hinter der Eismaschine.“' : wer[0] === 'hildegard' ? '„Habt ihr was gegessen? Was Richtiges?“ Dann erst: „Hallo.“' : wer[0] === 'viktor' ? '„Ich sitze. Ist was?“ Es ist nichts. Er legt auf.' : wer[0] === 'christian' ? '„Was kostet das drüben? Nein, sag es nicht. In Sats. Doch, sag es.“' : '„Bringt Stadtpläne mit. Die sind umsonst.“' },
    { text: 'Gut so' }] }] }),
  abholung: (wer, name, frei) => ({ id: A('daheim'), name, gesicht: wer[0], ohneMerk: true, rede: [{ sagt: 'Da seid ihr ja wieder.', wahl: [{ text: 'Weiter zusammen', wirkung: frei }] }] }),
};

// ---------- Haken ----------
const HAFT = 'fahndung-haft';
export const on = {
  ort(k, ort) { const v = ORTE[ort]?.tags?.find(t => t.startsWith('viertel-'))?.slice(8); if (v && VIERTEL[v]) K.wirke({ sammle: S(`v-${v}`) }, k); },
  minute(k) {
    const m = mein(k), d = m.daheim;
    if (d && !m.fahrt && !inStadt(k) && !k.s.flags[HAFT]) { if (!d.da) heimkehr(k); else if (++d.da > 12) delete m.daheim; }
    if (m.fahrt && !k.gerade?.().some(T => T.blatt) && (m.fahrt.t = (m.fahrt.t || 0) + 1) > 3) K.wirke(ankunftSpaet, k); // Blatt weggetippt, bevor die Fahrt zu Ende war: Sie kommt trotzdem an
  },
  // In der Stadt gefasst: Die Streife fährt die Gruppe ins Hotel; das Verhör dort führt das Paket fahndung (es versetzt ins Vernehmungszimmer)
  gefasst(k, { wen }) { if (!inStadt(k) || !wen?.length) return; delete mein(k).fahrt; K.wirke({ dauert: STREIFE_MIN, zaehle: A('streife'), sammle: S('streife'), tagebuch: `In Ibiza-Stadt gefasst. ${namen(wen)} im Streifenwagen zurück ins Hotel.`, sagt: 'Die Streife fährt euch ins Hotel zurück. Ohne Blaulicht. Das kränkt am meisten.' }, k); },
  // Um fünf noch in der Stadt: Die Nacht selbst rechnet das Paket zimmer (durchgemacht); hier nur, was die Stadt dazutut
  tag(k) {
    if (k.s.flags[A('karte-tag')] != null && k.s.flags[A('karte-tag')] < k.l.tag - 3) delete k.s.flags[A('karte-tag')];
    if (!inStadt(k)) return;
    K.wirke({ sammle: S('durch'), zustand: { [A('gestrandet')]: 240 }, laune: -2, tagebuch: 'Um fünf noch in der Stadt gewesen. Die Kehrmaschine hat einen Bogen um euch gemacht. Einen kleinen.', sagt: `Halb sechs am Hafen. Der erste Bus zum Hotel fährt um ${um(FAHRT.bus.zurueck[0])}. Das Frühstück dort beginnt ohne euch.` }, k);
  },
};
import { ankunft } from './fahrten.js';
const ankunftSpaet = k => ankunft(k);

// ---------- Rest: Zustände, Ereignis, „Man hört“, Rezeption ----------
export const zustaende = {
  [A('unterwegs')]: { name: 'In der Stadt', art: '', gruppe: true, wenn: IN_STADT, erklaert: 'Das Bändchen gilt hier nichts: Alles kostet Sats. Tasche, Kleidung und Zustand kommen mit. Zurück: Bus, Boot oder Taxi.' },
  [A('gestrandet')]: { name: 'Gestrandet', art: 'schlecht', wirkt: { erholung: -6 }, tempo: 0.92, tagebuch: 'Die Nacht in der Stadt steckt in den Beinen.', erklaert: 'Die Nacht in der Stadt durchgemacht. Das gibt sich nach ein paar Stunden oder in einem Bett.', sprueche: { hildegard: ['Ich habe im Sitzen geschlafen. Mit Haltung.'], viktor: ['Die Bank war aus Stein. Ich bin es jetzt auch.'], christian: ['Durchmachen ist wie halten. Nur mit Rücken.'], micha: ['Ich hab am Hafen ein offenes WLAN gefunden. Um vier. Es hieß „Yacht 3“.'], ramona: ['Die Nacht war umsonst. Im guten Sinn.'] } },
};
export const ereignisse = [{ id: A('letzter-bus'), name: 'Letzter Bus aus der Stadt', um: um(LETZTER_BUS - 30), dauer: 30, ort: HAFEN.bus, still: true,
  wirkung: [{ wenn: IN_STADT, wirkung: { ton: 'bells', sagt: `Vom Hafen hupt es zweimal: In einer halben Stunde, um ${um(LETZTER_BUS)}, fährt der letzte Bus zum Hotel.` } }] }];
export function gehoert(k) {
  if (inStadt(k)) {
    const l = [], bus = naechste('bus', 'zurueck', k.l.min), boot = naechste('boot', 'zurueck', k.l.min);
    if (!ausfall(k, 'bus')) l.push(bus != null ? { id: A('h-bus'), jetzt: steht('bus', 'zurueck', k.l.min), wann: `nächster ${um(bus)}, letzter ${um(LETZTER_BUS)}`, ort: HAFEN.bus, text: 'Bus zurück zum Hotel.' } : { id: A('h-bus'), jetzt: nachtbus(k), wann: k.l.min <= NACHTBUS + 6 ? `Nachtbus ${um(NACHTBUS)}` : `erster Bus ${um(FAHRT.bus.zurueck[0])}`, ort: HAFEN.bus, text: 'Der letzte Bus ist weg.' });
    if (boot != null && !ausfall(k, 'boot')) l.push({ id: A('h-boot'), jetzt: steht('boot', 'zurueck', k.l.min), wann: `nächstes ${um(boot)}, letztes ${um(LETZTES_BOOT)}`, ort: HAFEN.boot, text: 'Boot zurück zum Hotel.' });
    l.push({ id: A('h-taxi'), jetzt: false, wann: `jederzeit, ${taxiPreis(k)} Sats`, ort: HAFEN.taxi, text: 'Taxi zurück zum Hotel.' });
    return l;
  }
  if (war(k) || k.karte == null) return [];
  const bus = naechste('bus', 'hin', k.l.min);
  return ausfall(k, 'bus') || bus == null ? [{ id: A('h-tipp'), jetzt: false, wann: `jederzeit, ${taxiPreis(k)} Sats`, ort: HOTEL.taxi, text: 'Ibiza-Stadt: Hafen, Gassen, oben die Burg. Das Taxi an der Vorfahrt fährt hin.' }]
    : [{ id: A('h-tipp'), jetzt: steht('bus', 'hin', k.l.min), wann: `nächster Bus ${um(bus)}`, ort: HOTEL.bus, text: 'Vom Kreisel fährt ein Bus nach Ibiza-Stadt: Hafen, Gassen, oben die Burg.' }];
}
// Die Rezeption erwähnt den Ausflug, solange man ihn noch nie gemacht hat
export const anhang = [{ tags: ['rezeption'], wahl: [{ text: 'Kommt man von hier in die Stadt?', wenn: [IM_HOTEL, { nie: A('war-da') }], sagt: `Ibiza-Stadt: Bus vom Kreisel, alle 30 Minuten, ${FAHRT.bus.preis} Sats. Boot vom Strand bei den Tretbooten, stündlich, schöner, teurer. Taxi von der Vorfahrt, immer, noch teurer. Und drüben gilt Ihr Bändchen nicht. Nirgends.`, wirkung: { kennt: [HOTEL.bus, HOTEL.boot, HOTEL.taxi], flag: { 'ziel-ort': HOTEL.bus } } }] }];
export const sprueche = [
  { wenn: { ort: HAFEN.bus, zeit: ['23:30', '00:10'] }, wer: 'ramona', sagt: 'Der letzte Bus kostet dasselbe wie der erste. Das Taxi danach nicht.' },
  { wenn: { ort: HAFEN.boot }, wer: 'viktor', sagt: 'Ich warte hier. Mit Abstand zur Kante.' },
  { wenn: { ort: HAFEN.taxi }, wer: 'christian', sagt: 'Taxi ist eine Steuer auf Ungeduld.' },
  { wenn: { ort: HOTEL.bus, zeit: ['08:00', '23:30'] }, wer: 'hildegard', sagt: 'In der Stadt gibt es bestimmt einen Markt. Ich nehme die große Tasche.' },
];
// Was in Funktionen vergeben wird (für die Prüfung der Verweise)
export const daten = [{ gib: { [FALTPLAN]: 1 }, zustand: { [A('gestrandet')]: 240 }, sammle: { [ALBUM]: ['bus', 'boot', 'taxi', 'nachtbus', 'einfahrt', 'kontrolle', 'schwarz', 'allein', 'durch', 'streife', ...Object.keys(VIERTEL).map(v => `v-${v}`)].map(e => A(`s-${e}`)) } }];
