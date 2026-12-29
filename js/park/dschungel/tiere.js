// Park-Welt, Paket „dschungel“: die Tiere. Zwölf sind Figurentechnik (Bilder art/park/dschungel/*.png aus tiere.py), einer ist echt. Bemerkt werden sie von selbst (nah),
// ins Album kommen sie erst, wenn man sich mit ihnen einlässt. Jedes hat seine Zeit, sein Wetter oder einen Haken
import { gestern, heute, tagZu, schritt, steht, DA } from './gemein.js';
import { fundTipp } from './leute.js';

const A = 'dschungel-tiere', da = id => ({ [A]: `dschungel-t-${id}` }), P = 'park.weg-pfad-der-ahnen', T = 'park.tempelpfad';
const tier = (id, name, tag, nah, rede, x = {}) => ({ id: `dschungel-${id}`, name, tags: ['tier', 'mechanik'], bild: `park/dschungel/${id}`, tag, nah, rede, ...x });
const TAG = (ort, von = '08:45', bis = '20:20') => DA(von, bis, ort);
const NASS = { eins: [{ wetter: 'nass' }, { ereignis: 'dschungel-nebelstoss' }] };

export const TIERE = [
  tier('tukan', 'Tukan', TAG(T), [{ wenn: { ereignis: 'dschungel-trommeln' }, r: 6, sagt: 'Klack klack klaaack!', einmal: 'tag' }, { r: 5, sagt: ['Klack.', 'Klack klack.'], einmal: 'besuch' }], [
    { sagt: k => (gestern(k, 'dschungel-geoelt') ? 'Der Tukan verbeugt sich bis zum Boden. Nichts quietscht. Er sieht euch an, als wüsste er, wer ihn geölt hat.' : 'Der Tukan verbeugt sich. Auf halber Höhe bleibt er hängen. Quietsch.'), wahl: [
      { text: 'Auch verbeugen', sagt: 'Er antwortet mit dem Schnabel: kurz, kurz, lang. Das macht er öfter. Das machen hier alle.', wirkung: { sammle: da('tukan'), flag: { 'dschungel-takt': true }, ton: [{ f: 1200, f2: 900, type: 'square', t: 0.05 }, { f: 1200, f2: 900, type: 'square', t: 0.12 }, { f: 700, f2: 500, type: 'square', t: 0.3 }] } },
      { text: 'Anschubsen', sagt: 'Klonk. Jetzt verbeugt er sich ganz und kommt nicht mehr hoch. Die Nachtschicht freut sich.', wirkung: { sammle: da('tukan'), laune: 2, ton: 'hit' } }] }]),
  tier('affe', 'Kapuzineraffe', TAG(P), [
    { wenn: { hat: 'dosenbier' }, r: 4.5, kommt: true, bleibt: 6, sagt: 'Uh-uh!', einmal: 'tag', wirkung: [{ wirkung: tagZu('dschungel-dose') }, { wirkung: { nimm: { dosenbier: 1 }, loese: { 'dschungel-beute': 240 }, sagt: 'Der Affe hat euer Dosenbier.', ton: 'steal', tagebuch: 'Ein mechanischer Affe hat uns ein Dosenbier gestohlen. Er hat vorher gelächelt.' } }] },
    { r: 4, sagt: ['Uh?', 'Uh-uh-uh.'], einmal: 'besuch' }], [
    { wenn: k => k.s.flags['dschungel-dose'] === k.l.tag, sagt: 'Er hält die Dose hoch und sieht euch dabei zu, wie ihr zuseht.', wahl: [
      { text: 'Zurückholen', chance: { basis: 0.45, zustand: { betrunken: -0.3 } }, gut: { sagt: 'Ihr zeigt auf den Tukan. Der Affe guckt. Dose zurück.', wirkung: { gib: { dosenbier: 1 }, flagWeg: 'dschungel-dose', loeseAus: 'dschungel-beute', sammle: da('affe'), laune: 6, ton: 'win' } }, schlecht: { sagt: 'Er macht sie auf. Das meiste landet auf euch, der Rest auf seinem Motor. Es zischt.', wirkung: [{ wirkung: tagZu('dschungel-dose-leer') }, { wirkung: { flagWeg: 'dschungel-dose', loeseAus: 'dschungel-beute', sammle: da('affe'), nass: 25, laune: -2, effekt: { art: 'spritzt', farbe: '#F2C94C', n: 12 } } }] } },
      { text: 'Gut, behalt sie', sagt: 'Er bringt sie nachher ins Lager. Dem Koch. Sie haben eine Abmachung.', wirkung: { sammle: da('affe') } }] },
    { wenn: heute('dschungel-dose-leer'), sagt: 'Er sitzt da und riecht nach Bier. Ihr auch. Man versteht sich.' },
    { sagt: 'Ein Kapuzineraffe. Er durchsucht mit den Augen eure Taschen.', wahl: [
      { text: 'Taschen umdrehen', sagt: 'Nichts Kaltes dabei. Er verliert sofort das Interesse und winkt euch weiter.', wirkung: { sammle: da('affe') } }, { text: 'Grimasse schneiden', sagt: 'Seine ist besser. Er hat dafür einen eigenen Motor.', wirkung: { sammle: da('affe'), laune: 3 } }] }], { bilder: { dose: 'park/dschungel/affe-dose' } }),
  tier('katze', 'Schwarze Katze', TAG('park.weg-schlucht'), [{ wenn: k => schritt(k) === 3, r: 5, sagt: 'Sie starrt. Meine Schwester starrt länger.', einmal: 'tag' }, { r: 4, sagt: '…', einmal: 'besuch' }], [
    { sagt: 'Eine schwarze Katze mit goldenem Halsband. Sie blinzelt nie. Ihr schon.', wahl: [
      { text: 'Streicheln', sagt: 'Sie schnurrt mit zwei Gängen. Ihre große Schwester am Expeditionscafé mag das nicht, die will angestarrt werden.', wirkung: { sammle: da('katze'), laune: 4, ton: [{ f: 52, f2: 48, type: 'sawtooth', t: 0.8, g: 0.12 }, { f: 48, f2: 52, type: 'sawtooth', t: 0.8, g: 0.12 }] } },
      { text: 'Miauen', sagt: 'Sie sieht weg. Aus Höflichkeit.', wirkung: { sammle: da('katze') } }] }], { bilder: { wach: 'park/dschungel/katze-wach' } }),
  tier('faultier', 'Faultier', DA('05:45', '04:50', P), [{ r: 3.5, sagt: ['Mo…', '… rgen.'], einmal: 'besuch' }], [
    { wenn: k => gestern(k, 'dschungel-faul'), einmal: 'tag', sagt: 'Es hängt weiter vorn als gestern. Einen ganzen Meter. Es sieht erschöpft aus und ein wenig stolz. Das waren eure Anfeuerungen.', wirkung: { laune: 3 }, wahl: [{ text: 'Weiter so!', sagt: 'Es nickt. Rechnet mit übermorgen.', wirkung: tagZu('dschungel-faul') }] },
    { sagt: k => `Ein Faultier auf dem Weg zum Schweber. Es hängt jeden Tag einen Meter weiter. Heute ist Etappe ${k.l.wt + 1} von 7.`, wahl: [
      { text: 'Anfeuern', sagt: 'Ein Auge geht auf. Das ist hier schon Applaus.', wirkung: [{ wirkung: tagZu('dschungel-faul') }, { wirkung: { sammle: da('faultier'), laune: 3 } }] },
      { text: 'Kurz mit ausruhen', dauert: 10, sagt: 'Zehn Minuten. Niemand hat etwas gesagt. Das Faultier findet euch gut.', wirkung: { sammle: da('faultier'), erholung: 6 } }] }], { nachts: true }),
  tier('python', 'Baumpython', TAG(T), [{ wenn: { nie: 'dschungel-python' }, r: 3, sagt: 'Tssssss.', einmal: 'immer', wirkung: { nie: 'dschungel-python', laune: -2, ton: 'gas' } }, { r: 3, sagt: 'Tss.', einmal: 'besuch' }], [
    { sagt: 'Vier Meter Python um einen Pfahl, mitten an der Bambusbrücke. Sie züngelt im Takt. Alle drei Sekunden.', wahl: [
      { text: 'Mitzählen', dauert: 2, sagt: 'Einundzwanzig, zweiundzwanzig, tss. Wer den Takt kennt, erschrickt nicht mehr.', wirkung: { sammle: da('python'), laune: 3, erholung: 2 } }, { text: 'Außen herum gehen', sagt: 'Es gibt kein Außenherum. Es ist eine Brücke.', wirkung: { sammle: da('python') } }] }]),
  tier('frosch', 'Pfeilgiftfrosch', [{ von: '05:30', weg: true }, { von: '06:00', ort: T, platz: 'treff', wenn: NASS }, { von: '06:00', weg: true }, { von: '22:00', weg: true }], [{ r: 5, sagt: ['Quoink.', 'Quoink quoink.'], einmal: 'besuch' }], [
    { sagt: 'Da sitzt er: blau, mit Punkten, so groß wie ein Fußball. Er kommt nur heraus, wenn es nass ist.', wahl: [
      { text: 'Leise fotografieren', sagt: 'Er hält still. Dann zwinkert er. Mats am Pfad der Ahnen würde alles dafür geben.', wirkung: { sammle: da('frosch'), effekt: { art: 'blitzt' }, laune: 4 } }, { text: 'Quoink?', sagt: 'Quoink. Ihr habt gerade etwas zugesagt. Was, ist unklar.', wirkung: { sammle: da('frosch'), laune: 5, ton: [{ f: 420, f2: 620, type: 'triangle', t: 0.12 }] } }] }], { ohneNacht: true }),
  tier('ameisen', 'Blattschneiderameisen', TAG(P, '08:45', '19:00'), [{ r: 3, sagt: 'Trippel trippel trippel.', einmal: 'besuch' }], [
    { sagt: 'Eine Kolonne quer über den Wegrand. Statt Blättern tragen sie Schnipsel vom Parkplan.', wahl: [
      { text: 'Einen Schnipsel lesen', ...fundTipp, wirkung: [{ wirkung: fundTipp.wirkung }, { wirkung: { sammle: da('ameisen') } }] }, { text: 'Einen Schnipsel dazulegen', sagt: 'Die Eintrittskarte von gestern. Sie wird geprüft, gedreht und mitgenommen.', wirkung: { sammle: da('ameisen'), laune: 2 } }] }]),
  tier('leguan', 'Leguan', [{ von: '05:30', weg: true }, { von: '10:30', ort: 'park.tempelplatz', platz: 'treff', wenn: { alle: [{ wetter: 'klar' }, { nicht: { wetter: ['schnee', 'frost'] } }] } }, { von: '10:30', weg: true }, { von: '16:30', weg: true }], [{ r: 3, sagt: 'Hm.', einmal: 'besuch' }], [
    { sagt: 'Ein Leguan auf einem Stein. Der Stein ist geheizt, die Sonne kostet nichts. Er kommt nur bei klarem Himmel, mittags.', wahl: [
      { text: 'Danebensetzen', dauert: 12, sagt: 'Der Stein ist wirklich warm. Zwölf Minuten im Februar. Der Leguan rückt ein Stück.', wirkung: { sammle: da('leguan'), erholung: 10, nass: -20 } }, { text: 'Nur die Hand auflegen', sagt: 'Fußbodenheizung. Unter einem Dschungel.', wirkung: { sammle: da('leguan'), erholung: 2 } }] }]),
  tier('papagei', 'Papagei „Protokoll“', TAG(T), [
    { wenn: { zustand: 'hungrig' }, r: 4.5, sagt: 'Hunger! Hunger! Der da hat Hunger!', einmal: 'tag' }, { wenn: { zustand: 'betrunken' }, r: 4.5, sagt: 'Hicks! Hicks! Ich hab nichts!', einmal: 'tag' }, { wenn: { zustand: 'nass' }, r: 4.5, sagt: 'Tropf! Tropf!', einmal: 'tag' },
    { wenn: k => gestern(k, 'dschungel-wort'), r: 4.5, sagt: k => `${k.s.flags['dschungel-wort-text']} ${k.s.flags['dschungel-wort-text']}`, einmal: 'besuch' }, { r: 4, sagt: ['Linsen! Linsen!', 'Antrag! Wo ist der Antrag?', 'Nicht auf die Karte treten!'], einmal: 'besuch' }], [
    { sagt: 'Der Papagei des Lagers. Er heißt Protokoll, weil er jedes Gespräch wiederholt. Man soll aufpassen, was man sagt.', wahl: [
      ...['Feierabend!', 'Der Chef zahlt!', 'Linsen sind auch nur Bohnen!'].map(s => ({ text: `„${s}“ beibringen`, wenn: k => k.s.flags['dschungel-wort'] !== k.l.tag, sagt: `Er legt den Kopf schief. „${s.slice(0, 3)}… ${s.slice(0, 3)}…“ Morgen kann er es. Das ganze Lager auch.`, wirkung: [{ wirkung: tagZu('dschungel-wort') }, { wirkung: { flag: { 'dschungel-wort-text': s }, sammle: da('papagei'), laune: 3 } }] })),
      { text: 'Nichts sagen', sagt: '„Nichts! Nichts!“ Zu spät.', wirkung: { sammle: da('papagei') } }] }]),
  tier('flughund', 'Flughund', DA('18:15', '23:30', P), [{ r: 4, sagt: 'Fiep.', einmal: 'besuch' }], [
    { sagt: 'Ein Flughund, kopfüber am Riesenbaum. Er hängt da erst, wenn die Laternen an sind.', wahl: [
      { text: 'Kopf auch verkehrt herum halten', sagt: 'So sieht er aus, als stünde er. Und der Park, als hinge er. Beides stimmt.', wirkung: { sammle: da('flughund'), laune: 4 } }, { text: 'Fiepen', sagt: 'Er fiept zurück. Aus dem Geäst fiepen neun weitere.', wirkung: { sammle: da('flughund'), ton: [{ f: 3200, f2: 3800, t: 0.05 }, { f: 3400, f2: 4000, t: 0.05 }, { f: 3000, f2: 3600, t: 0.08 }] } }] }]),
  tier('krokodil', 'Krokodil', TAG(T), [{ r: 4.5, sagt: ['Blubb.', '…'], einmal: 'besuch' }], [
    { sagt: 'Zwei Augen im Teich, dahinter vier Meter Krokodil. Es liegt genau so, dass man einen Finger ins Wasser halten könnte.', wahl: [
      { text: 'Einen Finger ins Wasser halten', sagt: 'SCHNAPP. Die Zähne sind aus Gummi. Der Schrei war echt.', wirkung: { loese: { 'dschungel-schnapp': 1 }, sammle: da('krokodil'), nass: 20, laune: 4, ton: 'knall', effekt: [{ art: 'spritzt', farbe: '#9ADBD0', n: 16, r: 3 }, { art: 'bebt', ms: 260 }], tagebuch: 'Vom Krokodil gebissen worden. Weiche Zähne.' } },
      { text: 'Finger behalten', sagt: 'Kluge Entscheidung. Es taucht ab, beleidigt.', wirkung: { sammle: da('krokodil') } }] }], { bilder: { auf: 'park/dschungel/krokodil-auf' } }),
  tier('kolibri', 'Kolibri', DA('08:45', '12:30', T), [{ r: 3.5, sagt: 'Bsssss.', einmal: 'besuch' }], [
    { sagt: 'Ein Kolibri vor einer Blüte. Achtzig Flügelschläge in der Sekunde. Der Motor ist kleiner als eine Erbse. Nach halb eins muss er laden.', wahl: [
      { text: 'Ganz still stehen', dauert: 2, sagt: 'Er prüft euer Ohr auf Nektar. Kein Nektar.', wirkung: { sammle: da('kolibri'), laune: 4, ton: [{ f: 160, f2: 170, type: 'sawtooth', t: 0.5, g: 0.06 }] } }, { text: 'Pusten', sagt: 'Er fliegt rückwärts. Das kann sonst nur die Verwaltung.', wirkung: { sammle: da('kolibri') } }] }]),
  tier('spatz', 'Spatz', DA('08:30', '19:00', 'park.expeditionscafe'), [{ r: 3.4, flieht: 4, bleibt: 9, sagt: 'Tschilp!', einmal: 'besuch' }], [
    { sagt: k => (k.s.flags['dschungel-spatz-tipp'] ? 'Der Echte. Er ist schneller als ihr. Krümel, hat es geheißen, und still sitzen.' : 'Ein Spatz. Grau, braun, ganz schlecht verarbeitet. Er hüpft weg, sobald ihr näher kommt.') }], { tags: ['tier'] }),
];

// Das Faultier: je Wochentag eine Stelle weiter am Rand des Riesenbaums, Richtung Schweber
const WOCHE = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'], FAUL = [[294, 139], [294, 140], [295, 141], [296, 142], [297, 143], [298, 144], [298, 145]];
export const PLAETZE = [
  steht('dschungel-tukan', { ort: T, at: [[289, 110]], wenn: { ereignis: 'dschungel-trommeln' }, als: { bewegt: 'wippt' } }, { ort: T, at: [[289, 110]] }),
  steht('dschungel-affe', { ort: P, at: [[261, 158]], wenn: { ereignis: 'dschungel-beute' }, als: { ansicht: 'dose' }, tut: 'hält eine Dose hoch' }, { ort: P, at: [[261, 158]] }),
  steht('dschungel-katze', { ort: 'park.weg-schlucht', at: [[293, 183]], wenn: { ereignis: 'dschungel-erwacht' }, als: { ansicht: 'wach' } }, { ort: 'park.weg-schlucht', at: [[293, 183]] }),
  steht('dschungel-faultier', ...WOCHE.map((tag, i) => ({ ort: P, at: [FAUL[i]], wenn: { tag }, tut: 'hängt' }))),
  steht('dschungel-python', { ort: T, at: [[260, 125]] }),
  steht('dschungel-frosch', { ort: T, at: [[268, 138]], wenn: NASS }),
  steht('dschungel-ameisen', { ort: P, at: [[303, 149]] }),
  steht('dschungel-leguan', { ort: 'park.tempelplatz', at: [[304, 174]] }),
  steht('dschungel-papagei', { ort: T, at: [[282, 107]] }),
  steht('dschungel-flughund', { ort: P, at: [[298, 147]] }),
  steht('dschungel-krokodil', { ort: T, at: [[265, 98]], wenn: { ereignis: 'dschungel-schnapp' }, als: { ansicht: 'auf' }, tut: 'schnappt' }, { ort: T, at: [[265, 98]] }),
  steht('dschungel-kolibri', { ort: T, at: [[301, 110]] }),
  steht('dschungel-spatz', { ort: 'park.expeditionscafe', at: [[276, 135]] }),
];
