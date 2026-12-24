// Ibiza-Welt, Paket „entdecken“, Punkt 23: die Tiere der Anlage. Jedes Tier ist ein Individuum mit Namen, Revier, Tageszeit und Wetter.
// Sie reagieren (kommen, fliehen), lassen sich füttern und über mehrere Urlaubstage anfreunden (Gedächtnis freund: an so vielen Tagen
// gefüttert oder stillgehalten), klauen (die Möwe nimmt den Teller) und füllen die Sammlung entdecken-tiere.
import { hat, nimm, wirke } from '../kern.js';
import { E, B, TIERE, FOTOS, SARDINE, BROT, FEIGE, SCHOEN, plan, und, HINWEISE } from './hilfen.js';

const DOSE = E('f-leckerli');
const FUTTER = { [SARDINE]: 'Sardine geben', [BROT]: 'Brotreste hinstreuen', [FEIGE]: 'Feige geben', [DOSE]: 'Leckerli aus der Dose', 'liegen-broetchen': 'Brötchen teilen', 'gastro-teller': 'Den Teller hinstellen' };
const BLEIBT = new Set([DOSE]);
const ARTEN = {
  katze: { futter: [SARDINE, DOSE, 'gastro-teller'], laut: ['Miau.', 'Mau?'], scheu: 2.6, scheuText: 'Mustert dich aus sicherer Entfernung.', halb: 'Bleibt sitzen. Das ist bei Katzen schon viel.', knopf: 'Streicheln', streichel: 'Schnurrt. Lauter als die Klimaanlage.' },
  gecko: { futter: [], still: true, laut: ['Tk-tk.', 'Tk.'], scheu: 2.2, flieht: 4, scheuText: 'Klebt an der Wand und tut, als wäre er Putz.', halb: 'Er bleibt sitzen und blinzelt nicht. Kann er auch nicht.', knopf: 'Hand hinhalten', streichel: 'Er läuft dir über die Hand. Kalt. Trocken. Eine Ehre.' },
  moewe: { futter: [BROT, SARDINE, 'liegen-broetchen', 'gastro-teller'], laut: ['Krah.', 'KRAH!'], scheu: 2.2, flieht: 6, scheuText: 'Sie tut unbeteiligt. Das ist ihr Beruf.', halb: 'Sie bleibt stehen und schätzt deine Taschen.', knopf: 'Zunicken', streichel: 'Sie nickt zurück. Unter Kollegen.' },
  spatz: { futter: [BROT, 'liegen-broetchen'], laut: ['Tschilp.', 'Tschilp-tschilp!'], scheu: 2.4, scheuText: 'Fünf Köpfe drehen sich gleichzeitig.', halb: 'Sie hüpfen näher. Zentimeterweise.', knopf: 'Hand aufhalten', streichel: 'Einer landet auf deinem Finger. Wiegt nichts.' },
  taube: { futter: [BROT, 'liegen-broetchen'], laut: ['Gurr.', 'Gurr-gurr.'], scheu: 2, scheuText: 'Sie rücken einen Sitz weiter.', halb: 'Sie bleiben sitzen. Parkett, Reihe eins.', knopf: 'Mitgurren', streichel: 'Sie gurren im Chor. Besser als die Show.' },
  eidechse: { futter: [FEIGE], still: true, laut: ['…', '…'], scheu: 2.6, flieht: 4, scheuText: 'Ein Strich auf dem Stein. Dann kein Strich mehr.', halb: 'Bleibt liegen und tankt Sonne.', knopf: 'Finger hinhalten', streichel: 'Sie leckt kurz dran. Urteil: nicht essbar.' },
  esel: { futter: [FEIGE, BROT, 'liegen-broetchen'], fest: true, laut: ['I-aah.', 'Iii-aaah!'], scheuText: 'Er schaut über den Zaun. Lange. Sehr lange.', halb: 'Er kommt an den Zaun, wenn er dich sieht.', knopf: 'Hinter den Ohren kraulen', streichel: 'Er schließt die Augen. Du auch.' },
  fisch: { futter: [BROT], fest: true, laut: ['Blub.', 'Blub-blub.'], scheuText: 'Ein goldener Schatten unter dem Wasser.', halb: 'Er kommt an den Rand, wenn dein Schatten aufs Wasser fällt.', knopf: 'Finger ins Wasser', streichel: 'Er knabbert am Finger. Kitzelt.' },
  hund: { futter: [SARDINE, 'liegen-broetchen', 'gastro-teller'], laut: ['Wuff.', 'Wff?'], scheu: 1.2, flieht: 3, scheuText: 'Sie hebt den Kopf, sieht, dass du kein Bus bist, und legt ihn wieder ab.', halb: 'Sie wedelt. Einmal. Mehr gibt es erst nach dem Essen.', knopf: 'Kraulen', streichel: 'Sie legt dir die Schnauze aufs Knie.' },
  igel: { futter: [SARDINE, FEIGE, DOSE], laut: ['Schnff.', 'Schnff-schnff.'], scheu: 2, flieht: 3, scheuText: 'Eine Kugel mit Stacheln. Die Kugel atmet.', halb: 'Er rollt sich auf und schnüffelt weiter.', knopf: 'Bauch kraulen', streichel: 'Er lässt es zu. Stacheln nach hinten.' },
  fledermaus: { futter: [], still: true, fest: true, laut: ['…', 'Fftt.'], scheuText: 'Ein Zickzack über dem Wasser. Schon wieder weg.', halb: 'Sie dreht ihre Runde enger um dich.', knopf: 'Winken', streichel: 'Sie fliegt eine Acht. Vermutlich für dich.' },
  kroete: { futter: [], still: true, laut: ['Quak.', 'Quaak.'], scheu: 1.8, flieht: 2, scheuText: 'Sie sitzt da, als hätte sie eingecheckt.', halb: 'Sie bleibt sitzen. Die Lobby gehört jetzt ihr.', knopf: 'Zuprosten', streichel: 'Sie quakt. Es klingt nach Zustimmung.' },
  krebs: { futter: [SARDINE], laut: ['Klack.', 'Klack-klack.'], scheu: 2.4, flieht: 4, scheuText: 'Er geht seitwärts. Aus Prinzip.', halb: 'Er hebt eine Schere. Zum Gruß, hofft man.', knopf: 'Schere schütteln', streichel: 'Er kneift. Freundschaftlich.' },
  vogel: { futter: [], still: true, laut: ['Hup-hup-hup.', 'Hup.'], scheu: 3.2, flieht: 7, scheuText: 'Federhaube auf, Federhaube zu. Dann ist er weg.', halb: 'Er stochert weiter im Rasen und lässt dich zusehen.', knopf: 'Leise pfeifen', streichel: 'Er antwortet. Drei Töne, wie immer.' },
};
const STILL = new Map();
const herz = { art: 'steigt', was: 'herz', n: 3 };

function tier(t) {
  const id = E(t.kurz), A = ARTEN[t.art], futter = t.futter || A.futter, laut = t.laut || A.laut, bild = B(`t-${t.bild}`), fest = t.fest ?? A.fest;
  if (t.still ?? A.still) STILL.set(t.kurz, t.name);
  const stufe = k => { const f = k.s.merk[id]?.freund || 0; return f >= 3 ? t.zahm : f >= 1 ? t.halb || A.halb : t.scheuText || A.scheuText; };
  const fuettern = [
    { wenn: { einmal: `${id}-fut` }, wirkung: { einmal: `${id}-fut`, merke: { freund: '+1' }, zaehle: E('gefuettert') } },
    { wirkung: { laune: 3, merke: { futter: '+1' }, dauert: 3, effekt: herz } },
    { wenn: { merk: { freund: 3 }, nie: `${id}-gabe` }, wirkung: { nie: `${id}-gabe`, zaehle: E('tierfreund'), tagebuch: `${t.name}: Freundschaft geschlossen.`, ...(t.gabe || { laune: 8 }) } }];
  const wahl = [
    ...futter.map(d => ({ text: FUTTER[d], wenn: { hat: d }, ...(BLEIBT.has(d) ? {} : { kostet: { [d]: 1 } }), sagt: k => `${t.frisst || 'Weg ist es.'} ${stufe(k)}`, wirkung: fuettern })),
    ...((t.still ?? A.still) ? [{ text: 'Stillhalten und warten', wenn: { einmal: `${id}-still` }, zeige: 'immer', sperre: 'Heute hat es dich schon gemustert.', wirkung: { flag: { [E('still')]: t.kurz } }, tun: { aktivitaet: E('stillhalten') } }] : []),
    { text: A.knopf, wenn: { merk: { freund: 2 } }, zeige: 'immer', sperre: 'So weit seid ihr noch nicht.', sagt: t.streichel || A.streichel, wirkung: [{ wenn: { einmal: `${id}-str` }, wirkung: { einmal: `${id}-str`, laune: 5, erholung: 3, effekt: herz } }] },
    ...(t.wahl || []),
    { text: 'In Ruhe lassen' }];
  const nah = [...(t.nah || []),
    ...(fest ? [{ wenn: { merk: { freund: 1 } }, r: 3.5, sagt: laut[1], einmal: 'besuch', wirkung: { effekt: { ...herz, n: 1 } } }, { r: 3, sagt: laut[0], einmal: 'besuch' }] : [
      { wenn: { merk: { freund: 3 } }, r: 5, kommt: true, sagt: laut[1], einmal: 'besuch', wirkung: { effekt: { ...herz, n: 2 } } },
      ...(futter.length ? [{ wenn: { eins: futter.map(d => ({ hat: d })) }, r: 5, kommt: true, sagt: laut[1], einmal: 'besuch' }] : []),
      { wenn: { merk: { freund: 1 } }, r: 3, sagt: laut[0], einmal: 'besuch' },
      { r: t.scheu ?? A.scheu, flieht: A.flieht ?? 5, einmal: 'besuch' }])];
  return {
    figur: { id, name: t.name, bild, zeigName: !t.n, // eine Bande trägt ihren Namen nicht fünfmal übereinander
      tags: ['tier', t.art], ...(t.n && { n: t.n, zusammen: true, versatz: 0 }), tag: t.tag, nah,
      rede: [{ wenn: { nicht: { gesammelt: { [TIERE]: id } } }, sagt: t.erst, wirkung: { sammle: { [TIERE]: id }, zaehle: E('tier') }, wahl }, { sagt: stufe, wahl }] },
    eintrag: { id, name: t.name, text: t.text, geheim: true, bild },
  };
}

// Möwen klauen: was die Gruppe in der Hand oder Tasche hat, in dieser Reihenfolge. Mit Hildegard in der Gruppe traut sich keine.
const BEUTE = [['gastro-teller', 'den Teller'], ['liegen-broetchen', 'ein Brötchen'], [SARDINE, 'die Sardinen'], [BROT, 'die Brotreste']];
const lockt = dinge => ({ eins: dinge.map(d => ({ hat: d })) });
const klaut = (dinge, laut = 'KRAH!') => [
  { wenn: und({ team: 'hildegard' }, lockt(dinge), { nicht: { merk: { freund: 3 } } }), r: 4.5, sagt: 'Krah?', einmal: 'besuch', wirkung: [{ wirkung: { sagt: 'Die Möwe sieht Hildegard. Hildegard sieht die Möwe. Die Möwe überlegt es sich anders.', laune: 2 } }, { wenn: { nie: E('hildegard-moewe') }, wirkung: { nie: E('hildegard-moewe'), tagebuch: 'Die Möwen haben Respekt vor Hildegard. Als einzige.' } }] },
  { wenn: und(lockt(dinge), { nicht: { merk: { freund: 3 } } }), r: 4.5, kommt: true, bleibt: 3, sagt: laut, einmal: 'besuch', wirkung: k => {
    const b = BEUTE.find(([d]) => dinge.includes(d) && hat(k.s, d));
    if (!b) return;
    nimm(k.s, b[0], 1);
    wirke({ laune: -4, merke: { geklaut: '+1' }, merkeBei: { 'familie-hildegard': { moewe: '+1' } }, zaehle: E('beklaut'), tagebuch: `Die Möwe hat ${b[1]} geklaut.`, sagt: `Die Möwe hat ${b[1]}. Und du das Nachsehen.`, effekt: { art: 'fliegt', was: b[0] === 'gastro-teller' ? 'teller' : 'broetchen', n: 3, r: 2 }, ton: 'steal' }, k);
  } }];
// Katzen laufen Viktor nach, auch ohne Futter
const viktor = { wenn: { team: 'viktor' }, r: 5, kommt: true, sagt: 'Mrrrau!', einmal: 'besuch', wirkung: [{ wirkung: { laune: 1 } }, { wenn: { nie: E('viktor-katzen') }, wirkung: { nie: E('viktor-katzen'), tagebuch: 'Die Katzen laufen Viktor nach. Er tut, als merke er nichts.', sagt: 'Die Katze streicht Viktor um die Beine. Er tut, als merke er nichts.' } }] };
const katze = t => tier({ art: 'katze', nah: [viktor], ...t });

const TIERLISTE = [
  katze({ kurz: 'tigre', name: 'Tigre', bild: 'katze-rot', text: 'Hofkater im Lieferhof. Kennt jeden Lieferwagen und jeden Fisch darin.', erst: 'Ein roter Kater auf einer Kiste. Am Halsband steht nichts. Der Lagerist nennt ihn Tigre.', zahm: 'Tigre reibt den Kopf an deinem Bein. Der Hof gehört jetzt euch beiden.', frisst: 'Drei Bissen.',
    gabe: { gib: { dosenbier: 1 }, sagt: 'Tigre rollt dir eine Dose vor die Füße. Woher, will keiner wissen.' },
    tag: plan([{ von: '05:30', ort: 'lieferhof', platz: 'katze' }, { von: '11:00', ort: 'personal.anlieferung', platz: 'katze' }, { von: '15:00', ort: 'lieferhof', platz: 'katze' }, { von: '18:30', ort: 'la-sal-terrasse', platz: 'katze' }, { von: '21:30', ort: 'lieferhof', platz: 'katze' }], { ort: 'personal.anlieferung', platz: 'katze' }) }),
  katze({ kurz: 'senora', name: 'Señora Miau', bild: 'katze-grau', text: 'Die Dame von der Terrasse La Sal. Frühstückt mit, seit es das Buffet gibt.', erst: 'Eine graue Katze unter dem Tisch. Sie sitzt da wie eine, die reserviert hat.', zahm: 'Señora Miau springt auf den Stuhl neben dir. Der ist ab jetzt besetzt.', frisst: 'Sie isst langsam. Mit Haltung.',
    gabe: { ruf: { personal: 2 }, sagt: 'Die Kellner nicken dir zu. Wen die Katze mag, den mag das Haus.' },
    tag: plan([{ von: '05:30', ort: 'garten-palace', platz: 'katze' }, { von: '07:00', ort: 'la-sal-terrasse', platz: 'katze' }, { von: '10:30', ort: 'garten-palace', platz: 'katze' }]) }),
  katze({ kurz: 'tinto', name: 'Tinto', bild: 'katze-schwarz', text: 'Schwarz wie der Rotwein, nach dem er heißt. Nur nachts unterwegs.', erst: 'Zwei gelbe Augen unter dem Tisch. Der Rest ist Nacht.', zahm: 'Tinto setzt sich neben dich und schaut mit dir Fußball. Von draußen.', frisst: 'Lautlos.',
    gabe: { gib: { [E('f-kopfhoerer')]: 1 }, sammle: { [E('fund')]: E('f-kopfhoerer') }, sagt: 'Tinto schleppt etwas an und legt es dir hin: Kopfhörer.' },
    tag: plan([{ von: '05:30', weg: true }, { von: '20:00', ort: 'xtra-time-terrasse', platz: 'katze' }, { von: '22:30', ort: 'la-sal-terrasse', platz: 'katze' }]) }),
  katze({ kurz: 'flaca', name: 'Flaca', bild: 'katze-bunt', text: 'Die Dünne vom Strand. Wartet morgens auf die Fischer, die es hier gar nicht gibt.', erst: 'Eine dreifarbige Katze im Sand. Dünn, wach, misstrauisch.', zahm: 'Flaca läuft dir am Wasser entlang voraus und dreht sich um, ob du kommst.', frisst: 'Schneller, als du gucken kannst.',
    tag: plan([{ von: '05:30', ort: 'strand-beachouse', platz: 'katze' }, { von: '09:30', weg: true }, { von: '19:00', ort: 'strand-beachouse', platz: 'katze' }]) }),
  katze({ kurz: 'duquesa', name: 'Duquesa', bild: 'katze-weiss', text: 'Weiß, rund, vom Strandclub. Isst nichts, was nicht auf Porzellan lag.', erst: 'Eine weiße Katze auf dem Polster. Sie öffnet ein Auge. Es ist teurer als dein Zimmer.', zahm: 'Duquesa erlaubt dir, neben ihr zu sitzen. Das Polster teilt sie nicht.', frisst: 'Sie prüft, kostet, akzeptiert.', scheuText: 'Sie sieht durch dich hindurch. Du bist Personal.',
    gabe: { sats: 300, sagt: 'Unter Duquesas Polster klemmt ein Schein. Sie tut, als wüsste sie von nichts.' },
    tag: plan([{ von: '05:30', weg: true }, { von: '11:00', ort: 'strand-nassau', platz: 'katze' }, { von: '17:00', ort: 'strand-tanit', platz: 'katze' }, { von: '21:00', weg: true }]) }),
  katze({ kurz: 'mama', name: 'Mamá', bild: 'katze-mama', text: 'Wohnt im Wirtschaftshof, wo kein Gast hinkommt. Deshalb.', erst: 'Eine getigerte Katze vor dem Schuppen. Hinter ihr raschelt es dreifach.', zahm: 'Mamá lässt dich an die Kleinen. Mehr Vertrauen gibt es auf der Insel nicht.', frisst: 'Die Hälfte trägt sie in den Schuppen.',
    tag: plan([{ von: '05:30', ort: 'wirtschaftshof', platz: 'katze' }], null) }),
  tier({ art: 'katze', kurz: 'kaetzchen', name: 'Die Kleinen', bild: 'kaetzchen', n: 3, scheu: 0.4, text: 'Drei Kätzchen im Wirtschaftshof. Zählen kann man sie nur, wenn sie schlafen.', erst: 'Drei Kätzchen fallen übereinander aus dem Schuppen.', zahm: 'Alle drei schlafen auf deinen Füßen ein. Du kannst hier nie wieder weg.', scheuText: 'Sie jagen deinen Schnürsenkel.', halb: 'Sie erkennen deine Schuhe wieder.', frisst: 'Zu dritt, gleichzeitig.',
    nah: [{ r: 4, kommt: true, sagt: 'Miu!', einmal: 'besuch' }], tag: plan([{ von: '05:30', ort: 'wirtschaftshof' }], null) }),
  katze({ kurz: 'mimi', name: 'Mimi', bild: 'katze-klein', text: 'Klein, getigert, läuft Viktor nach. Den ganzen Tag. Keiner weiß, warum. Alle ahnen es.', erst: 'Eine kleine getigerte Katze. Sie sucht jemanden. Dich nicht.', zahm: 'Mimi mag dich jetzt auch. Viktor mag sie trotzdem lieber.', frisst: 'Hastig.',
    tag: plan([{ von: '05:30', ort: 'garten-nord', platz: 'katze' }, { von: '10:30', mit: 'familie-viktor' }, { von: '21:30', ort: 'garten-nord', platz: 'katze' }]) }),
  katze({ kurz: 'diesel', name: 'Diesel', bild: 'katze-diesel', text: 'Liegt mittags auf der wärmsten Motorhaube des Parkplatzes. Sucht sie sorgfältig aus.', erst: 'Ein grauweißer Kater auf einer Motorhaube. Der Mietwagen darunter ist noch warm.', zahm: 'Diesel rückt ein Stück. Auf der Haube ist Platz für zwei.', frisst: 'Er frisst im Liegen.',
    tag: plan([{ von: '05:30', weg: true }, { von: '12:00', ort: 'parkplatz-kinderwelt', platz: 'katze', wenn: SCHOEN }, { von: '16:30', weg: true }]) }),
  tier({ art: 'gecko', kurz: 'gregor', name: 'Gregor', bild: 'gecko-gruen', text: 'Sitzt nachts an der Laterne der Vorfahrt und isst, was das Licht anlockt.', erst: 'Ein Gecko an der Laterne. Er hängt kopfüber und hat es bequemer als du.', zahm: 'Gregor rührt sich nicht, wenn du kommst. Du gehörst zur Laterne.',
    gabe: { flag: E('gecko'), sagt: 'Gregor zieht um: in dein Zimmer. Mücken gibt es dort ab jetzt keine mehr.' },
    tag: plan([{ von: '05:30', ort: 'vorfahrt-palace', platz: 'gecko' }, { von: '07:00', weg: true }, { von: '20:30', ort: 'vorfahrt-palace', platz: 'gecko' }]) }),
  tier({ art: 'gecko', kurz: 'pepe', name: 'Paquito', bild: 'gecko-sand', text: 'Der Gecko vom Bushalt. Hat mehr Busse verpasst als alle Gäste zusammen.', erst: 'Ein sandfarbener Gecko am Fahrplan. Er sitzt auf der Abfahrtszeit.', zahm: 'Paquito gibt die Abfahrtszeit frei, wenn du kommst.',
    tag: plan([{ von: '05:30', ort: 'kreisel', platz: 'gecko' }, { von: '07:00', weg: true }, { von: '20:30', ort: 'kreisel', platz: 'gecko' }]) }),
  tier({ art: 'gecko', kurz: 'lola', name: 'Lupe', bild: 'gecko-gruen', text: 'Laternenweg White Island, dritte Laterne. Die anderen acht sind ihr zu hell.', erst: 'Ein kleiner Gecko im Laternenlicht. Er schnappt nach etwas. Trifft.', zahm: 'Lupe wartet an ihrer Laterne. Auf dich oder auf Motten. Schwer zu sagen.',
    tag: plan([{ von: '05:30', ort: 'garten-white-island', platz: 'gecko' }, { von: '07:00', weg: true }, { von: '21:00', ort: 'garten-white-island', platz: 'gecko' }]) }),
  tier({ art: 'gecko', kurz: 'don', name: 'Don Clima', bild: 'gecko-sand', text: 'Wohnt auf dem Dach an Klimagerät vier. Das läuft am wärmsten.', erst: 'Ein dicker Gecko in der Abluft des Klimageräts. Er hat die beste Lage des Hauses.', zahm: 'Don Clima lässt dich in seine Abluft. Fußwarm.',
    tag: plan([{ von: '05:30', weg: true }, { von: '09:00', ort: 'dach-lobby.klimageraete', platz: 'gecko' }, { von: '19:00', weg: true }]) }),
  tier({ art: 'moewe', kurz: 'ruediger', name: 'Rüdiger', bild: 'moewe', text: 'Die Möwe vom Pool Palace. Hat mehr Teller abgeräumt als jeder Kellner.', erst: 'Eine Möwe auf der Liege. Sie hat kein Handtuch und braucht keins.', zahm: 'Rüdiger klaut bei dir nicht mehr. Bei den anderen schon.', frisst: 'Am Stück.',
    gabe: { gib: { 'gastro-teller': 1 }, laune: 6, sagt: 'Rüdiger landet neben dir und lässt etwas fallen: einen Teller. Nicht deinen.' }, nah: klaut(['gastro-teller', 'liegen-broetchen', SARDINE, BROT]),
    tag: plan([{ von: '05:30', weg: true }, { von: '07:30', ort: 'pool-palace', platz: 'moewe' }, { von: '20:00', weg: true }]) }),
  tier({ art: 'moewe', kurz: 'gisela', name: 'Gisela', bild: 'moewe', text: 'Strandmöwe. Hat es auf Hildegards Brötchen abgesehen und traut sich nicht.', erst: 'Eine Möwe am Wasser. Sie beobachtet jemanden auf den Liegen. Sehr genau.', zahm: 'Gisela geht neben dir her wie ein Hund. Ein Hund, der schreit.', frisst: 'Sie schlingt.', nah: klaut(['liegen-broetchen', BROT], 'Krah!'),
    tag: plan([{ von: '05:30', ort: 'strand-palace', platz: 'moewe' }, { von: '10:30', mit: 'familie-hildegard', wenn: SCHOEN }, { von: '13:00', ort: 'strand-palace', platz: 'moewe' }, { von: '20:30', weg: true }]) }),
  tier({ art: 'moewe', kurz: 'kaeptn', name: 'Käpt’n', bild: 'moewe-kaeptn', text: 'Sitzt auf dem Rettungsturm, seit der Bademeister gestrichen wurde. Bei jedem Wetter.', erst: 'Eine alte Möwe auf dem Geländer des Turms. Sie hat den Posten übernommen.', zahm: 'Der Käpt’n lässt dich auf den Turm. Dienstlich.', frisst: 'Würdevoll.',
    tag: plan([{ von: '05:30', ort: 'rettungsturm', platz: 'moewe' }], null) }),
  tier({ art: 'moewe', kurz: 'jonathan', name: 'Jonathan', bild: 'moewe', text: 'Sitzt auf den Tretbooten und fährt mit, wenn man ihn lässt.', erst: 'Eine Möwe auf dem Bug eines Tretboots. Sie wartet auf einen Kapitän.', zahm: 'Jonathan fliegt voraus, wenn du ablegst.', frisst: 'Im Flug.',
    tag: plan([{ von: '05:30', weg: true }, { von: '08:00', ort: 'wassersport', platz: 'moewe' }, { von: '13:00', ort: 'strand-mitte', platz: 'moewe' }, { von: '19:30', weg: true }]) }),
  tier({ art: 'moewe', kurz: 'olga', name: 'Olga', bild: 'moewe', text: 'Möwe vom Pool White Island. Spezialgebiet: Pommes. Nebenfach: Eis.', erst: 'Eine sehr runde Möwe am Beckenrand. Sie sieht aus wie jemand, der das Buffet kennt.', zahm: 'Olga setzt sich auf deine Liege. Du liegst jetzt daneben.', frisst: 'Sie hebt nicht einmal den Kopf.', nah: klaut(['gastro-teller', BROT], 'KRAH?'),
    tag: plan([{ von: '05:30', weg: true }, { von: '10:00', ort: 'pool-white-island', platz: 'moewe' }, { von: '19:00', weg: true }]) }),
  tier({ art: 'moewe', kurz: 'brigitte', name: 'Brigitte', bild: 'moewe', text: 'Strandclub-Möwe. Frisst Garnelen, sonst nichts. Doch: Sardinen, wenn keiner guckt.', futter: [SARDINE], erst: 'Eine Möwe auf der Lehne einer sehr teuren Liege. Sie wartet auf den Kellner.', zahm: 'Brigitte lässt dich an ihre Liege. Der Kellner bringt jetzt zwei Handtücher.', frisst: 'Mit abgespreizter Kralle.',
    gabe: { sats: 400, sagt: 'Brigitte schiebt dir etwas Glänzendes hin: ein Trinkgeld von Tisch vier.' }, tag: plan([{ von: '05:30', weg: true }, { von: '11:30', ort: 'strand-nassau', platz: 'moewe' }, { von: '21:00', weg: true }]) }),
  tier({ art: 'moewe', kurz: 'praktikant', name: 'Der Praktikant', bild: 'moewe-jung', text: 'Junge Möwe, erstes Jahr. Klaut am Beachouse, übt am Oststrand. Lässt meistens alles fallen.', erst: 'Eine junge, braune Möwe. Sie zielt auf dein Brot, verfehlt es und tut, als wäre das so geplant.', zahm: 'Der Praktikant bringt dir, was er geklaut hat. Er weiß noch nicht, wie das geht.', frisst: 'Es fällt dreimal hin. Dann klappt es.',
    gabe: { gib: { [BROT]: 3 }, sagt: 'Der Praktikant legt dir ein fremdes Brötchen hin. Stolz.' }, tag: plan([{ von: '05:30', ort: 'strand-ost', platz: 'moewe' }, { von: '09:00', ort: 'strand-beachouse', platz: 'moewe' }, { von: '19:00', ort: 'strand-ost', platz: 'moewe' }, { von: '21:30', weg: true }]) }),
  tier({ art: 'moewe', kurz: 'dachmoewen', name: 'Die Dachmöwen', bild: 'moewe', n: 3, text: 'Kolonie auf dem Dach der Lobby. Schlagen Alarm, wenn jemand kommt, der dort nichts zu suchen hat. Also immer.', erst: 'Drei Möwen auf dem Kiesdach. Sie fanden es hier ruhiger ohne dich.', zahm: 'Die Dachmöwen schweigen, wenn du kommst. Der Haustechniker wundert sich.', frisst: 'Zu dritt. Unfair verteilt.',
    nah: [{ wenn: { nicht: { eins: [{ merk: { freund: 3 } }, { hat: BROT }, { hat: SARDINE }] } }, r: 4, sagt: 'KRAH! KRAH! KRAH!', einmal: 'besuch', wirkung: { komm: ['haustechnik'], ton: 'warn', sagt: 'Die Möwen schlagen Alarm.' } }],
    tag: plan([{ von: '05:30', ort: 'dach-lobby', platz: 'moewe' }], null) }),
  tier({ art: 'spatz', kurz: 'spatzen', name: 'Die Spatzenbande', bild: 'spatz', n: 5, text: 'Fünf Spatzen, ein Tisch. Sie sind vor dem Kellner da und nach ihm weg.', erst: 'Fünf Spatzen auf dem Nachbartisch. Sie räumen ab.', zahm: 'Die Bande landet auf deinem Tisch, bevor du sitzt.', frisst: 'Krümel für Krümel.',
    tag: plan([{ von: '05:30', weg: true }, { von: '07:00', ort: 'la-sal-terrasse', platz: 'tisch' }, { von: '10:30', ort: 'garten-palace', platz: 'muelleimer' }, { von: '13:00', ort: 'sa-figuera', platz: 'tisch' }, { von: '15:00', weg: true }, { von: '18:30', ort: 'la-sal-terrasse', platz: 'tisch' }, { von: '20:30', weg: true }]) }),
  tier({ art: 'taube', kurz: 'tauben', name: 'Die Tauben vom Theater', bild: 'taube', n: 4, text: 'Sitzen tagsüber im leeren Freilichttheater. Abo, beste Plätze.', erst: 'Vier Tauben in Reihe eins. Die Vorstellung ist erst abends. Sie warten.', zahm: 'Die Tauben halten dir einen Platz frei. Neben sich.', frisst: 'Nickend.',
    tag: plan([{ von: '05:30', ort: 'the-stage', platz: 'sitz' }, { von: '19:30', weg: true }]) }),
  tier({ art: 'eidechse', kurz: 'hector', name: 'Hector', bild: 'eidechse', text: 'Eidechse auf Bahn drei des Minigolfs. Liegt genau in der Ideallinie.', erst: 'Eine Eidechse auf der Bande von Bahn drei. Sie sonnt sich im Weg.', zahm: 'Hector bleibt liegen, wenn du schlägst. Er vertraut dir. Zu Unrecht.', frisst: 'Er zerrt die Feige unter die Bande.',
    tag: plan([{ von: '05:30', weg: true }, { von: '11:00', ort: 'minigolf', platz: 'bahn', wenn: SCHOEN }, { von: '17:00', weg: true }]) }),
  tier({ art: 'esel', kurz: 'ramon', name: 'Anselmo', bild: 'esel', text: 'Der Esel am Zaun bei den Salinen. Gehört zum Nachbarhof und zum Inventar.', erst: 'Ein Esel am Zaun. Er schaut, kaut und schaut weiter.', zahm: 'Anselmo schreit, wenn er dich kommen sieht. Bis zur Terrasse hört man es.', frisst: 'Er kaut vierzigmal.',
    gabe: { sammle: { [FOTOS]: E('m-eselgrinsen') }, effekt: { art: 'blitzt' }, sagt: 'Anselmo zieht die Lippe hoch. Du drückst ab. Das Bild des Urlaubs.' },
    wahl: [{ text: 'Den Strohhut hinhalten', wenn: { hat: 'zimmer-strohhut' }, kostet: { 'zimmer-strohhut': 1 }, sagt: 'Er frisst den Hut. Ganz. Dann sieht er dich an, als wäre da noch einer.', wirkung: [{ wirkung: { merke: { freund: '+2' }, laune: 4, dauert: 3, tagebuch: 'Anselmo hat den Strohhut gefressen.', effekt: herz } }] }],
    tag: plan([{ von: '05:30', ort: 'salinen', platz: 'sitz', haltung: 'steht' }], null) }),
  tier({ art: 'fisch', kurz: 'goldi', name: 'Goldi', bild: 'koi', text: 'Der Koi im Wasserbecken am Il Palazzo. Älter als das Restaurant.', erst: 'Im Becken zieht ein goldener Fisch seine Runde. Gegen den Uhrzeigersinn.', zahm: 'Goldi wartet am Rand, sobald dein Schatten aufs Wasser fällt.', frisst: 'Das Wasser schmatzt.',
    tag: [{ von: '05:30', ort: 'zierbecken', im: 'wasser' }] }),
  tier({ art: 'hund', kurz: 'chispa', name: 'Chispa', bild: 'hund', text: 'Die Hündin vom Bushalt. Wartet auf jeden Bus. Auf wen, weiß keiner mehr.', erst: 'Eine schmale Hündin mit großen Ohren am Bushalt. Sie schaut die Straße hinunter.', zahm: 'Chispa wartet jetzt auf den Bus und auf dich.', frisst: 'Vorsichtig aus der Hand.',
    wahl: [{ text: 'Such!', wenn: { merk: { freund: 3 } }, sagt: k => HINWEISE.spur?.(k, 'Chispa zieht dich am Ärmel') || 'Chispa schnüffelt, niest und legt sich wieder hin. Heute liegt nichts herum.' }],
    tag: plan([{ von: '05:30', weg: true }, { von: '09:00', ort: 'kreisel', platz: 'halt' }, { von: '10:15', ort: 'baumplatz', platz: 'treff' }, { von: '15:00', ort: 'kreisel', platz: 'halt' }, { von: '16:15', ort: 'baumplatz', platz: 'treff' }, { von: '20:00', weg: true }], { ort: 'kreisel', platz: 'halt' }) }),
  tier({ art: 'igel', kurz: 'erizo', name: 'Erizo', bild: 'igel', text: 'Der Igel vom Rondell. Kommt, wenn die Animation Feierabend hat.', erst: 'Am Rondell raschelt es. Ein Igel. Er hat es nicht eilig.', zahm: 'Erizo kommt dir entgegen. Tempo: Igel.', frisst: 'Schmatzend.',
    tag: plan([{ von: '05:30', weg: true }, { von: '22:00', ort: 'rondell', platz: 'treff' }]) }),
  tier({ art: 'fledermaus', kurz: 'murci', name: 'Murci', bild: 'fledermaus', text: 'Jagt nachts über dem ovalen Pool. Die einzige, die dort Bahnen zieht.', erst: 'Über dem Pool zuckt etwas durch das Laternenlicht. Eine Fledermaus.', zahm: 'Murci dreht eine Runde um deinen Kopf. Näher kommt keine.',
    tag: plan([{ von: '05:30', weg: true }, { von: '21:30', ort: 'pool-ovalada', platz: 'einstieg' }]) }),
  tier({ art: 'kroete', kurz: 'kroete', name: 'Die Kröte aus der Lobby', bild: 'kroete', text: 'Kommt mit der Flut und bleibt, bis die Putzkolonne sie findet.', erst: 'Mitten in der Eingangshalle sitzt eine Kröte. Sie hat die Flut als Shuttle genommen.', zahm: 'Die Kröte hüpft dir nach bis zur Rezeption. Einchecken will sie nicht.',
    tag: [{ von: '05:30', weg: true }, { von: '05:35', ort: 'lobby-palace.eingang', platz: 'sitz', haltung: 'steht', wenn: { wetter: 'nachflut' } }] }),
  tier({ art: 'krebs', kurz: 'kneifer', name: 'Kneifer', bild: 'krebs', text: 'Strandkrabbe im Osten. Nur zu sehen, bevor die ersten Handtücher kommen.', erst: 'Im nassen Sand bewegt sich ein Stein. Seitwärts.', zahm: 'Kneifer winkt mit der großen Schere. Die kleine hält er bedeckt.', frisst: 'Er zieht es in sein Loch.',
    tag: plan([{ von: '05:30', ort: 'strand-ost', platz: 'verkauf' }, { von: '08:00', weg: true }]) }),
  tier({ art: 'vogel', kurz: 'hoppo', name: 'Hoppo', bild: 'wiedehopf', text: 'Wiedehopf im Garten White Island. Federhaube wie ein Irokese, Ruf wie ein Wecker.', erst: 'Ein Vogel mit orangefarbener Haube stochert im Rasen. So einen gibt es zu Hause nur im Buch.', zahm: 'Hoppo stochert neben deinen Füßen. Du störst nicht mehr.',
    tag: plan([{ von: '05:30', ort: 'garten-white-island', platz: 'sitz', haltung: 'steht' }, { von: '09:30', weg: true }, { von: '18:00', ort: 'garten-white-island', platz: 'sitz', haltung: 'steht' }, { von: '20:00', weg: true }]) }),
];

// Tiere, die man nicht anfassen kann: Flamingos in den Salinen, der Schwarm und die Delfine draußen (nur vom Boot aus)
const FERN = [
  { id: E('flamingos'), name: 'Die Flamingos', text: 'Stehen früh und zur Dämmerung in den Salinen. Auf einem Bein, aus Prinzip.', geheim: true, bild: B('t-flamingo') },
  { id: E('schwarm'), name: 'Der Schwarm', text: 'Hunderte kleine Fische unter dem Boot. Vom Strand aus sieht man nur Wasser.', geheim: true, bild: B('t-schwarm') },
  { id: E('delfine'), name: 'Die Delfine', text: 'Ziehen an manchen Morgen vor dem Strand vorbei. Wer sie von Nahem will, braucht ein Boot und Glück.', geheim: true, bild: B('t-delfin') },
];
const brotkorb = (kurz, ort, i, sagt) => ({ id: E(`brot-${kurz}`), ort, platz: 'tisch', i, name: 'Brotkorb', zeichen: 'hand', klein: true, wenn: { einmal: E(`brot-${kurz}`), zeit: ['07:00', '22:00'] },
  tun: { wirkung: { gib: { [BROT]: 2 }, einmal: E(`brot-${kurz}`) }, sagt } });

export default {
  figuren: TIERLISTE.map(t => t.figur),
  sammlungen: { [TIERE]: { name: 'Tiere der Anlage', text: 'Wer hier wirklich wohnt. Jedes hat einen Namen, ein Revier und seine Zeiten.', bild: B('t-katze-rot'), eintraege: [...TIERLISTE.map(t => t.eintrag), ...FERN],
    belohnung: [{ ab: 5, text: 'Fünf Tiere kennengelernt: 800 Sats vom Gärtner', wirkung: { sats: 800 } }, { ab: 12, text: 'Zwölf Tiere: eine Dose Sardinen aus der Küche', wirkung: { gib: { [SARDINE]: 4 }, ruf: { personal: 2 } } },
      { ab: 22, text: 'Zweiundzwanzig Tiere: 3.000 Sats', wirkung: { sats: 3000 } }, { alle: true, text: 'Alle Tiere: Ehrenmitglied im Tierschutzverein der Anlage (gibt es seit eben)', wirkung: { sats: 6000, laune: 20, tagebuch: 'Alle Tiere der Anlage kennengelernt. Sie kennen uns jetzt auch.' } }] } },
  dinge: {
    [BROT]: { name: 'Brotreste', text: 'Vom Nachbartisch. Für Spatzen, Möwen, Fische und Notfälle.', stapel: 6, bild: B('d-brotrest'), benutzen: { wirkung: { satt: 4, dauert: 3 }, sagt: 'Trocken. Die Spatzen hätten sich mehr gefreut.' } },
    [SARDINE]: { name: 'Sardinen', text: 'Aus der Küche. Katzen riechen sie durch drei Wände.', stapel: 4, bild: B('d-sardine'), benutzen: { wirkung: { satt: 10, laune: -2, dauert: 5 }, sagt: 'Kalt und ölig. Die Katzen sehen dich enttäuscht an, wo immer sie sind.' } },
    [FEIGE]: { name: 'Feigen', text: 'Vom Baum. Der Esel am Zaun würde dafür alles tun, also nichts.', stapel: 4, bild: B('d-feige'), benutzen: { wirkung: { satt: 6, laune: 2, dauert: 3 }, sagt: 'Süß. Klebt.' } },
  },
  punkte: [
    brotkorb('lasal', 'la-sal-terrasse', 5, 'Zwei Scheiben vom Nachbartisch. Der war schon leer. Fast.'),
    brotkorb('portofino', 'portofino-terrasse', 2, 'Grissini, angebrochen. Zählt als Brot.'),
    brotkorb('palazzo', 'il-palazzo-terrasse', 4, 'Weißbrot vom Italiener. Die Möwen kennen den Unterschied.'),
    brotkorb('figuera', 'sa-figuera', 7, 'Der Korb stand noch da. Jetzt steht er leichter da.'),
    brotkorb('wine', 'first-wine-terrasse', 3, 'Brot zum Wein. Der Wein war schon weg.'),
    { id: E('feigenbaum'), ort: 'sa-figuera', platz: 'schirm', i: 2, name: 'Feigenbaum', zeichen: 'hand', klein: true, wenn: { einmal: E('feigenbaum') },
      tun: { wirkung: { gib: { [FEIGE]: 2 }, einmal: E('feigenbaum'), sonne: 2 }, sagt: 'Zwei reife Feigen. Sa Figuera heißt nicht umsonst so.' } },
    // Salinen: Flamingos stehen nur während des Ereignisses im Wasser; vom Ufer hinter der Hecke aus beobachtet man sie
    ...[[30, 61], [31, 60], [29, 63], [28, 61], [27, 64]].map((at, i) => ({ id: E(`flamingo-${i}`), karte: 'out', at, passiv: true, bild: B('t-flamingo'), wenn: { ereignis: E('flamingos') } })),
    { id: E('salinenbank'), karte: 'out', at: [34, 62], zu: 'salinen', name: 'Blick über die Salinen', zeichen: 'stern', rede: [
      { wenn: { ereignis: E('flamingos'), nicht: { gesammelt: { [TIERE]: E('flamingos') } } }, sagt: 'Im flachen Wasser stehen Flamingos. Rosa, reglos, auf einem Bein.', wirkung: { sammle: { [TIERE]: E('flamingos') }, erholung: 4, zaehle: E('tier') } },
      { wenn: { ereignis: E('flamingos') }, sagt: 'Die Flamingos sind da. Einer wechselt das Bein. Sonst passiert nichts. Es ist herrlich.', wirkung: [{ wenn: { einmal: E('flamingoruhe') }, wirkung: { einmal: E('flamingoruhe'), erholung: 5, laune: 3, dauert: 5 } }] },
      { sagt: 'Salz, Wasser, Wind. Die Flamingos kommen früh am Morgen und zur Dämmerung. Anselmo, der Esel, weiß das. Er sagt nur nichts.' }] },
    { id: E('schwarm'), karte: 'out', at: [104, 199], name: 'Unter dem Boot', bild: B('t-schwarm'), wenn: { fahrzeug: true }, rede: [
      { wenn: { nicht: { gesammelt: { [TIERE]: E('schwarm') } } }, sagt: 'Unter dem Boot kippt das Wasser von Blau nach Silber: ein Schwarm. Hunderte.', wirkung: { sammle: { [TIERE]: E('schwarm') }, zaehle: E('tier') } },
      { sagt: 'Der Schwarm steht unter dem Boot wie eine Wolke.', wahl: [{ text: 'Brotreste ins Wasser', wenn: { hat: BROT }, kostet: { [BROT]: 1 }, sagt: 'Das Wasser kocht. Dann ist es wieder blau.', wirkung: { laune: 4, effekt: { art: 'spritzt', n: 20 } } }, { text: 'Weiterfahren' }] }] },
    { id: E('delfine'), karte: 'out', at: [118, 204], name: 'Delfine', bild: B('t-delfin'), wenn: { ereignis: E('delfine') }, rede: [
      { wenn: { nicht: { gesammelt: { [TIERE]: E('delfine') } } }, sagt: 'Neben dem Boot taucht ein Rücken auf. Dann zwei. Sie schwimmen ein Stück mit. Schneller als jedes Tretboot.', wirkung: { sammle: { [TIERE]: E('delfine') }, laune: 12, erholung: 6, zaehle: E('tier'), effekt: { art: 'spritzt', n: 24, r: 2.5 } } },
      { sagt: 'Die Delfine springen. Du trittst in die Pedale. Es ist kein fairer Vergleich.', wirkung: [{ wenn: { einmal: E('delfinfreude') }, wirkung: { einmal: E('delfinfreude'), laune: 6 } }] }] },
  ],
  ereignisse: [
    { id: E('flamingos'), name: 'Flamingos in den Salinen', text: 'In den Salinen stehen die Flamingos.', um: ['05:35', '19:30'], dauer: 60 },
    { id: E('delfine'), name: 'Delfine vor dem Strand', text: 'Draußen vor dem Strand springen Delfine.', chance: 0.3, von: ['06:00', '10:00'], dauer: 50, wenn: { nicht: { wetter: 'flut' } }, tagebuch: 'Delfine vor dem Strand. Vom Ufer nur Punkte.' },
  ],
  aktivitaeten: {
    [E('stillhalten')]: { form: 'dauer', name: 'Stillhalten', text: 'Nicht bewegen. Nicht atmen. Na gut: atmen.', haltung: 'steht', min: 10, sek: 7, wirkt: { erholung: 6 }, abbruch: { flagWeg: E('still') },
      ende: k => { // wer bis zum Ende stillhält, ist dem Tier einen Tag näher
        const kurz = k.s.flags[E('still')], name = STILL.get(kurz), id = E(kurz);
        delete k.s.flags[E('still')];
        if (!name || k.s.einmal[`${id}-still`] === k.l.tag) return;
        k.f = { id };
        wirke([{ wirkung: { einmal: `${id}-still`, merke: { freund: '+1' }, zaehle: E('gefuettert'), sagt: `${name} hat sich an dich gewöhnt. Ein Stück.`, effekt: { ...herz, gruppe: true } } },
          { wenn: { merk: { freund: 3 }, nie: `${id}-gabe` }, wirkung: { nie: `${id}-gabe`, zaehle: E('tierfreund'), tagebuch: `${name}: Freundschaft geschlossen.`, laune: 8, ...(id === E('gregor') ? { flag: E('gecko'), sagt: 'Gregor zieht um: in dein Zimmer. Mücken gibt es dort ab jetzt keine mehr.' } : {}) } }], k);
      } },
  },
  // Wer mit einem Gecko befreundet ist, schläft ohne Mücken
  nacht: [{ wenn: { flag: E('gecko') }, wirkung: { erholung: 6, tagebuch: 'Keine einzige Mücke. Der Gecko hatte Nachtschicht.' } }],
  sprueche: [
    { wenn: { ort: ['lieferhof', 'la-sal-terrasse', 'wirtschaftshof', 'garten-nord'] }, wer: 'viktor', sagt: ['Die Katzen mögen mich. Ich hab nichts gemacht.', 'Die riechen die M&Ms. Von 2019.'] },
    { wenn: { ort: ['pool-palace', 'strand-palace'], wetter: 'schoen' }, wer: 'hildegard', sagt: ['Die Möwe guckt auf mein Brötchen. Ich gucke zurück.', 'Früher haben die Möwen noch gefragt.'] },
    { wenn: { ort: 'kreisel' }, wer: 'micha', sagt: 'Der Hund hat hier mehr Empfang als ich.' },
    { wenn: { ort: 'salinen' }, wer: 'christian', sagt: 'Der Esel hält. Der verkauft nie. Der hat es verstanden.' },
  ],
};
export { STILL, TIERLISTE };
