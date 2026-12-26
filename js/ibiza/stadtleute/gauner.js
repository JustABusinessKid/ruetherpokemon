// Ibiza-Welt, Paket „stadtleute“: Taschendiebe (die Figuren; was sie tun, steht in dieb.js), der Mann mit den Rosen und die „Umfrage“.
// Rosen und Umfrage kommen von selbst herüber (wachen mit nebenbei: Sie rufen, kommen, warten; erst wer sie antippt, hat das Gespräch).
import { S, B, O, WEG, P, STADT, KONTROLLE, figur, sammle, wirke } from './hilfe.js';
import { DIEB, RUNDEN, bemerkt, zurueck, beuteText, stiehl } from './dieb.js';
import { tipp as hutTipp } from './huetchen.js';

// ---------- Taschendiebe: drei, unauffällig, immer dort, wo Leute schauen ----------
const runde = k => { const b = P(k).beute; if (b) b.runden = Math.min(9, b.runden + 1); };
const muede = k => bemerkt(k) && P(k).beute.runden >= RUNDEN;
const diebe = figur({ id: DIEB, name: 'Mann mit Zeitung über dem Arm', n: 3, verteilt: true, versatz: 4, tags: ['stadt-gauner', DIEB], look: { hemd: '#9AA0A6', hose: '#28282F', kurz: false, hand: 'zeitung', handFarbe: '#F4E8C8' }, sonst: 'Hm?',
  vor: [
    { wenn: muede, sagt: k => `Er steht vornübergebeugt, die Hände auf den Knien. „Schon gut. Schon gut. Ich kann nicht mehr. Ihr lauft ja wie die Bekloppten.“ In seiner Zeitung steckt: ${beuteText(k)}.`, wahl: [
      { text: 'Her damit.', sagt: k => `Er gibt es heraus, sorgfältig wie ein Kellner das Wechselgeld. „Nichts für ungut. Ihr habt so abgelenkt ausgesehen.“ Zurück: ${beuteText(k)}.`, wirkung: k => { zurueck(k); wirke({ laune: 8, merke: { gestellt: '+1' }, sammle: sammle('gestellt'), zaehle: S('dieb-gestellt'), tagebuch: 'Einen Taschendieb durch halb Sa Penya gejagt und gestellt. Alles wieder da.' }, k); } },
      { text: 'Christian verlangt Zinsen', wenn: { team: 'christian' }, sagt: '„Das war ein unbesicherter Kredit. Laufzeit zwanzig Minuten. Plus siebzig Prozent.“ Der Mann rechnet nach, findet keinen Fehler und zahlt.', wirkung: k => { zurueck(k, 1.7); wirke({ laune: 10, merke: { gestellt: '+1' }, sammle: sammle('gestellt'), zaehle: S('dieb-gestellt'), tagebuch: 'Christian hat einem Taschendieb Zinsen berechnet. Plus siebzig Prozent. Der Mann hat gezahlt.' }, k); } },
      { text: 'Viktor hält ihn fest, bis die Streife kommt', wenn: { team: 'viktor' }, sagt: '„Vorläufige Festnahme durch jedermann. Das dürfen Sie nachlesen, während wir warten.“ Die Streife kommt, nimmt den Mann mit und sieht Viktor an wie einen Kollegen, den keiner bestellt hat.', wirkung: k => { zurueck(k); wirke({ komm: ['polizei'], sats: 200, laune: 8, ruf: { personal: 2 }, merke: { gestellt: '+1', verhaftet: '+1' }, sammle: sammle('gestellt'), zaehle: S('dieb-gestellt'), tagebuch: 'Viktor hat einen Taschendieb festgehalten, bis die Streife kam. 200 Sats Finderlohn für den eigenen Geldbeutel.' }, k); } },
      { text: 'Laufen lassen, wenn er etwas verrät', sagt: k => `Er gibt es heraus und redet schnell: „${hutTipp(k)}“`, wirkung: k => { zurueck(k); P(k).hut.klar = 1; P(k).hut.tag = k.l.tag; wirke({ laune: 5, merke: { gestellt: '+1', tipp: '+1' }, sammle: sammle('gestellt'), zaehle: S('dieb-gestellt') }, k); } }] },
    { wenn: bemerkt, sagt: 'Ihr habt ihn am Ärmel. Eine Sekunde lang. Dann dreht er sich heraus wie ein nasser Fisch und rennt.', wirkung: runde, wahl: [{ text: 'Hinterher!' }] },
    { wenn: { merk: { gestellt: 1 } }, sagt: 'Er hebt beide Hände, bevor ihr etwas sagt. „Heute nicht. Bei euch nie wieder. Ich hab es den Kollegen auch gesagt.“', wahl: [{ text: 'Gut so.' }] }],
  wahl: [{ text: 'Was lesen Sie da?', sagt: 'Die Zeitung ist von 2019. Er hält sie verkehrt herum. „Sport.“' }, { text: 'Weitergehen.' }],
  nah: [
    { wenn: k => bemerkt(k) && P(k).beute.runden < RUNDEN, r: 4, flieht: 10, bleibt: 9, einmal: 'besuch', sagt: ['Ich? Ich hab nichts!', 'Lasst mich, ich muss zum Bus!', 'Hilfe! Die verfolgen mich!'], wirkung: runde },
    { wenn: muede, r: 4, einmal: 'besuch', sagt: 'Puh. Schon gut. Schon gut.' },
    { wenn: { merk: { gestellt: 1 } }, r: 3, flieht: 6, einmal: 'tag', sagt: 'Die schon wieder.' }],
  plan: [WEG('05:30'),
    { von: '11:00', runde: ['obelisk', 'hippiemarkt', 'kai-west', 'obelisk', 'placa-constitucio', 'obelisk'].map(O), takt: 25, tut: 'steht im Gedränge und liest Zeitung', sag: 'Hm? Ich lese.' },
    WEG('13:50'),
    { von: '18:00', runde: ['vara-de-rey', 'placa-parc', 'vara-de-rey', 'kai-west', 'obelisk', 'vara-de-rey'].map(O), takt: 25, tut: 'steht im Gedränge und liest Zeitung', sag: 'Hm? Ich lese.' },
    { von: '20:50', runde: ['hippiemarkt', 'kai-west', 'hippiemarkt', 'sa-penya', 'hippiemarkt', 'kai-ost'].map(O), takt: 25, tut: 'steht abends im Gedränge und liest im Dunkeln Zeitung', sag: 'Hm? Ich lese. Das Licht reicht.' },
    WEG('00:40')] });

// ---------- Der Mann mit den Rosen: abends an jedem Tisch, dreimal ----------
const RO = S('rosenmann'), ROSE = S('rose');
const roseRede = [{ sagt: 'Er hält euch eine Rose unter die Nase. „Für die Dame? Für die Mutter? Für die schöne Erinnerung?“', wahl: [
  { text: 'Eine Rose kaufen (300 Sats)', kostet: { sats: 300 }, pleite: 'Ohne Sats bleibt es beim Riechen.', sagt: '„Die schönste!“ Er nimmt die zweitwelkste aus dem Strauß.', wirkung: { gib: { [ROSE]: 1 }, merke: { kunde: '+1' }, sammle: sammle('rose') } },
  { text: 'Nein danke.', sagt: '„Geschenkt! Von Herzen!“ Er steckt euch die Rose in die Hand und bleibt stehen. Er bleibt sehr stehen. „Eine kleine Spende für das Herz? Fünfhundert?“', weiter: 'geschenkt' },
  { text: 'Hildegard feilscht', wenn: { team: 'hildegard' }, chance: { kunst: 'handeln', basis: 0.75 }, gut: { sagt: '„Dreihundert? Die lässt ja schon den Kopf hängen. Fünfzig, und Sie legen die da noch drauf.“ Er legt die da noch drauf.', wirkung: { sats: -50, gib: { [ROSE]: 2 }, merke: { kunde: '+1' }, sammle: sammle('rose') } }, schlecht: { sagt: '„Fünfzig?“ Er drückt die Rose an die Brust, als hätte sie jemand beleidigt. Hundertfünfzig.', wirkung: { sats: -150, gib: { [ROSE]: 1 }, sammle: sammle('rose') } } },
  { text: 'Weitergehen.' }] },
{ id: 'geschenkt', nur: true, sagt: 'Die Rose ist in eurer Hand. Der Mann ist vor eurem Gesicht. Um euch herum sehen Leute zu.', wahl: [
  { text: 'Fünfhundert zahlen', kostet: { sats: 500 }, sagt: 'Er verbeugt sich. Hinter ihm wartet schon der nächste Tisch.', wirkung: { gib: { [ROSE]: 1 }, laune: -3, merke: { opfer: '+1' }, sammle: sammle('rose') } },
  { text: 'Die Rose zurückgeben', sagt: 'Er nimmt sie nicht. Ihr legt sie auf den Boden. Er hebt sie auf, pustet darüber und geht zum Nachbartisch. „Für die Dame?“', wirkung: { laune: 1 } },
  { text: 'Viktor: „Unbestellte Ware begründet keine Zahlungspflicht.“', wenn: { team: 'viktor' }, sagt: '„Paragraf, Absatz, Satz.“ Der Mann hört sich alle drei an. Er lässt die Rose da und nimmt einen anderen Weg. Für immer.', wirkung: { gib: { [ROSE]: 1 }, laune: 6, merke: { recht: '+1' }, sammle: sammle('rose') } }] }];
const rosenmann = figur({ id: RO, name: 'Der Mann mit den Rosen', zeigName: true, tags: ['stadt-gauner', 'stadt-rosen'], look: { hemd: '#FFFFFF', kurz: false, hand: 'blumen', handFarbe: '#E0634C' }, sonst: 'Rose? Rose?',
  vor: [{ wenn: { merk: { recht: 1 } }, sagt: 'Er sieht Viktor. Er sieht die Rosen. Er macht einen Bogen von der Größe eines Hafenbeckens.', wahl: [{ text: 'Guten Abend.' }] }],
  wahl: [], nah: [{ wenn: { merk: { recht: 1 }, team: 'viktor' }, r: 4, flieht: 7, sagt: 'Der mit den Paragrafen!', einmal: 'besuch' }, { wenn: { hat: ROSE }, r: 3, sagt: 'Ah, schon versorgt. Eine zweite? Für die andere Hand?', einmal: 'tag' }],
  plan: [WEG('05:30'),
    ...['19:30', '23:30'].map(von => ({ von, runde: ['kai-west', 'lokal-01', 'lokal-02', 'hippiemarkt', 'kai-ost', 'lokal-04', 'lokal-03', 'placa-parc', 'lokal-13', 'sa-penya'].map(O), takt: 14, tut: 'geht mit einem Strauß von Tisch zu Tisch', sag: ['Rose für die Dame? Rose für den Herrn? Rose für den Tisch?', 'Jede ein Einzelstück. Heute Morgen noch am Strauch. Also gestern.'] })), // ab halb zwölf nur noch, was dann offen hat
    WEG('01:30')] });
rosenmann.rede = [...rosenmann.rede.slice(0, 1), ...roseRede];

// ---------- Die „Umfrage“: ein Klemmbrett, zwei Minuten, eine Unterschrift ----------
const UM = S('umfrage');
const umfrageRede = [{ sagt: 'Eine junge Frau mit Klemmbrett. „Nur zwei Minuten! Eine Umfrage für taubstumme Delfine! Nur eine Unterschrift!“ Das Blatt ist voller Unterschriften. Alle in derselben Handschrift.', wahl: [
  { text: 'Unterschreiben', dauert: 3, sagt: 'Ihr unterschreibt. Sie tippt auf die Spalte daneben. Da steht, sehr klein: „Spende mind. 400“. Alle vor euch haben gezahlt. Steht da.', wirkung: k => { wirke({ sats: -Math.min(400, k.env?.sats?.get?.() ?? 0), laune: -4, merke: { opfer: '+1' }, sammle: sammle('umfrage'), tagebuch: 'Für taubstumme Delfine unterschrieben. Es hat 400 Sats gekostet. Delfine sind nicht stumm.' }, k); stiehl(k, { p: 0.5 }); } },
  { text: 'Einen falschen Namen eintragen', dauert: 2, chance: { kunst: 'bluff', basis: 0.5 }, gut: { sagt: '„Herr … Klabautermann? Aus … Bottrop?“ Sie sucht die Spalte mit dem Geld. Ihr seid schon drei Läden weiter.', wirkung: { laune: 5, merke: { bluff: '+1' }, sammle: sammle('umfrage') } }, schlecht: { sagt: 'Sie liest den Namen laut vor. Sehr laut. Zwei Leute drehen sich um. In dem Moment greift jemand von hinten nach eurer Tasche.', wirkung: k => { wirke({ laune: -2, sammle: sammle('umfrage') }, k); stiehl(k, { p: 0.8 }); } } },
  { text: 'Christian: „Nimmst du auch Bitcoin?“', wenn: { team: 'christian' }, sagt: 'Er erklärt ihr die Blockchain. Mit Beispielen. Nach vier Minuten sagt sie, sie müsse weiter. Nach sechs geht sie rückwärts. Er ruft ihr noch die Adresse nach.', wirkung: { laune: 5, merke: { bitcoin: '+1' }, sammle: sammle('umfrage') } },
  { text: 'Ramona rechnet ihr den Stundenlohn aus', wenn: { team: 'ramona' }, sagt: '„Zwei Minuten von fünf Leuten sind zehn Minuten. Mal vierhundert. Sie schulden uns einen Kaffee.“ Die Frau gibt euch fünfzig Sats, damit ihr geht. Ramona zählt nach.', wirkung: { sats: 50, laune: 4, merke: { gerechnet: '+1' }, sammle: sammle('umfrage') } },
  { text: 'Keine Zeit.' }] }];
const umfrage = figur({ id: UM, name: 'Die Frau mit dem Klemmbrett', zeigName: true, tags: ['stadt-gauner', 'stadt-umfrage'], look: { hemd: '#3FC1B0', haar: '#3A2A1E', hand: 'klemmbrett' }, sonst: 'Nur zwei Minuten!',
  vor: [{ wenn: { merk: { bitcoin: 1 }, team: 'christian' }, sagt: 'Sie sieht Christian, dreht das Klemmbrett um und tut, als lese sie den Fahrplan auf der Rückseite.', wahl: [{ text: 'Schade.' }] }, { wenn: { merk: { opfer: 1 } }, einmal: 'tag', sagt: '„Sie haben doch gestern schon für die Delfine … Heute sind es die Schildkröten. Nur eine Unterschrift!“', wahl: [{ text: 'Nein.' }] }],
  wahl: [], nah: [{ wenn: { merk: { bitcoin: 1 }, team: 'christian' }, r: 4, flieht: 7, sagt: 'Nicht der schon wieder.', einmal: 'besuch' }],
  ueberall: [{ wenn: { ereignis: KONTROLLE }, ort: O('sa-penya'), tut: 'wartet mit dem Klemmbrett unterm Arm, bis die Streife weg ist', sag: 'Umfrage? Nein. Das ist mein Einkaufszettel.' }],
  plan: [WEG('05:30'),
    { von: '10:30', runde: ['vara-de-rey', 'placa-parc', 'placa-constitucio', 'obelisk', 'kai-west'].map(O), takt: 20, tut: 'spricht Leute mit einem Klemmbrett an', sag: ['Nur zwei Minuten! Für einen guten Zweck! Welcher? Ein guter!', 'Sie sehen aus wie jemand mit Herz. Und mit Kleingeld.'] },
    WEG('13:50'),
    { von: '17:30', runde: ['kai-west', 'hippiemarkt', 'obelisk', 'vara-de-rey', 'placa-parc'].map(O), takt: 20, tut: 'spricht Leute mit einem Klemmbrett an', sag: ['Nur eine Unterschrift! Es kostet nichts! Also die Unterschrift.', 'Zwei Minuten. Höchstens. Pro Seite.'] },
    WEG('22:30')] });
umfrage.rede = [...umfrage.rede.slice(0, 2), ...umfrageRede];

export default {
  figuren: [diebe, rosenmann, umfrage],
  wachen: [
    { id: S('rose-anbieten'), figur: RO, nebenbei: true, wenn: [STADT, { zeit: ['19:30', '01:30'] }, { nicht: { merk: { [`${RO}.recht`]: 1 } } }, { nicht: { hat: ROSE } }], r: 5, frist: 1.5, pause: 240, ruft: 'Rose für die Dame? Für den Herrn?', folge: { rede: roseRede } },
    { id: S('umfrage-anbieten'), figur: UM, nebenbei: true, wenn: [STADT, { nicht: { ereignis: KONTROLLE } }, { nicht: { merk: { [`${UM}.bitcoin`]: 1 } } }], r: 5, frist: 1.5, pause: 300, ruft: 'Nur zwei Minuten! Eine Unterschrift!', folge: { rede: umfrageRede } }],
  dinge: { [ROSE]: { name: 'Rose', text: 'Vom Mann mit den Rosen. Lässt den Kopf hängen, aber sie ist eine Rose. Hildegard und Ramona freuen sich. Auf dem Zimmer hält sie bis morgen.', stapel: 5, tags: ['souvenir'], bild: B('d-rose'),
    benutzen: { wenn: { ort: '@zimmer' }, sperre: 'Die gehört in ein Zahnputzglas auf dem Zimmer. Oder jemandem in die Hand.', wirkung: { zustand: { [S('rosenduft')]: 600 }, laune: 4, tagebuch: 'Eine Rose aus der Stadt steht im Zahnputzglas. Das Zimmer riecht nicht mehr nach Zimmer.' }, sagt: 'Sie steht im Zahnputzglas. Das Zimmer riecht jetzt nach etwas.' } } },
  zustaende: { [S('rosenduft')]: { name: 'Rose auf dem Zimmer', art: 'gut', erklaert: 'Eine Rose aus der Stadt steht im Zahnputzglas. Die Laune hält sich, solange sie hält.', wirkt: { laune: 3 } } },
  anhang: [
    { figur: 'familie-hildegard', wahl: [{ text: 'Eine Rose aus der Stadt', wenn: { hat: ROSE }, kostet: { [ROSE]: 1 }, sagt: 'Für mich? Junge. Die lässt ja den Kopf hängen. Die hat Durst. Wie du als Kind. Komm her.', wirkung: { ruf: { familie: 4 }, laune: 5, tagebuch: 'Hildegard eine Rose aus der Stadt mitgebracht. Sie hat sie sofort gegossen.' } }] },
    { figur: 'familie-ramona', wahl: [{ text: 'Eine Rose aus der Stadt', wenn: { hat: ROSE }, kostet: { [ROSE]: 1 }, sagt: 'Was hat die gekostet? Nein, sag es nicht. Doch, sag es. … Dafür hätte man drei gekriegt. Danke.', wirkung: { ruf: { familie: 3 }, laune: 4 } }] }],
  daten: [{ gib: { [ROSE]: 1 }, sammle: sammle('gestellt') }, { sammle: sammle('umfrage'), komm: ['polizei'] }],
};
export { RO, UM, ROSE };
