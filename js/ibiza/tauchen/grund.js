// Ibiza-Welt, Paket „tauchen“: was am Meeresgrund liegt und was man dort tut (Karte „meer“). Fundsachen, Krake, Amphoren, Wrack, die drei Boote von unten
// (Anker lichten, Beute im Netz verstecken, Schraube befreien), versenkte Schmugglerkiste, Treibgut nach dem Sturm, Glockenboje, Badeinsel, Reuse, Riff, Grotte.
import { wirke, gilt, hat, nimm, gib, REG } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { LAGE } from './lage.gen.js';
import { T, BILD, ALBUM, LAMPE, FLOSSEN, mein } from './tauchen.js';
import { herein } from '../tunnel/ausgaenge.js';

const S = id => ({ [ALBUM]: T(`s-${id}`) }), G = LAGE.grotte, Q = LAGE.p;
const finster = k => (k.l.min >= 1260 || k.l.min < 360) && !hat(k.s, LAMPE); // nachts ohne Lampe sieht man unten nichts, also findet man auch nichts
const P = (id, at, name, zeichen, rede, x = {}) => ({ id: T(id), karte: 'meer', at, name, zeichen, ohneMerk: true, jagd: true, ...x, wenn: k => !finster(k) && gilt(x.wenn, k), rede });
const hatW = w => k => k.team.includes(w);
// ---------- Beute unter dem Boot: Was im Netz hängt, findet kein Verhör ----------
const beute = k => [...REG.dinge.values()].filter(D => D.tags?.includes('diebesgut') && hat(k.s, D.id) > 0);
const imNetz = k => Object.values(mein(k).netz).reduce((a, b) => a + b, 0);
function rein(k) { const m = mein(k); for (const D of beute(k)) { if (!m.netz[D.id] && Object.keys(m.netz).length >= 24) continue; const n = hat(k.s, D.id); nimm(k.s, D.id, n); m.netz[D.id] = Math.min(99, (m.netz[D.id] || 0) + n); } }
function raus(k) { const m = mein(k); for (const [d, n] of Object.entries(m.netz)) if (REG.dinge.has(d)) gib(k.s, d, n); m.netz = {}; }
// ---------- Fundsachen: jeden Tag eine, jeden Tag woanders ----------
const FUND = [
  ['Im Sand steckt ein Ring. Gold, innen graviert: „Für immer, G.“', { gib: T('ring') }, 'Ein Ring. Wer G. ist, weiß das Meer.'],
  ['Eine Sonnenbrille, halb eingegraben. Auf dem linken Glas wohnt jemand.', { gib: T('brille') }, 'Eine Sonnenbrille mit Bewuchs.'],
  ['Eine Zimmerkarte, weiß mit goldenem Streifen. Aufgeweicht, aber ganz.', k => wirke({ gib: REG.dinge.has('einbruch-fremdkarte') ? 'einbruch-fremdkarte' : T('karte') }, k), 'Eine fremde Zimmerkarte.'],
];
const KARTE_EIGEN = { gib: T('karte') }; // dasselbe ohne das Paket einbruch (für die Pflichtprüfung sichtbar)
const fund = k => FUND[((k.l.tag % 3) + 3) % 3];
const SPUREN = LAGE.funde.slice(0, 5), TREIB = LAGE.funde.slice(5, 9);
const KISTE_TAG = { di: 'mi', do: 'fr', so: 'mo' };
const tunnelZiel = () => { const o = Object.entries(ORTE).find(([id, O]) => O.map === 'tunnel' && /grotte/.test(id)) || Object.entries(ORTE).find(([id, O]) => O.map === 'tunnel' && id === 'tunnel'); return o ? { ort: o[0] } : null; };

export const punkte = [
  P('fund', SPUREN, 'Etwas blinkt im Sand', 'lupe', [{ sagt: k => fund(k)[0], wahl: [
    { text: 'Einstecken', sagt: k => `${fund(k)[2]} ${k.team.includes('hildegard') ? 'Hildegard nickt: Fundsachen gibt man ab. Sie sagt nicht, wann.' : 'Finder ist, wer taucht.'}`, wirkung: [{ wirkung: k => wirke(fund(k)[1], k) }, { wirkung: { einmal: T('fund'), sammle: S('fund'), zaehle: T('funde') } }] },
    { text: 'Liegen lassen', sagt: 'Morgen liegt es woanders. Oder jemand anders hat es.' }] }], { wechselt: true, wenn: { einmal: T('fund') } }),
  P('krake', Q.krake, 'Krake in der Amphore', 'pfote', [
    { wenn: { nie: T('krake-getauscht') }, sagt: 'In der Amphore sitzt ein Krake. Zwei Arme halten den Rand, einer hält etwas Goldenes, fünf tun so, als wäre nichts.', wahl: [
      { text: 'Tauschen: Dosenbier gegen das Goldene', kostet: { dosenbier: 1 }, pleite: 'Er zeigt auf deine leeren Hände. Er hat acht davon und trotzdem mehr.', sagt: 'Er nimmt die Dose, dreht sie, steckt sie zu den anderen Dingen. Dann gibt er die Münze her. Zögernd. Mit drei Armen.', wirkung: { gib: T('muenze'), nie: T('krake-getauscht'), sammle: S('krake'), laune: 6, tagebuch: 'Mit einem Kraken gehandelt. Er hat besser verhandelt.' } },
      { text: 'Einfach danach greifen', chance: { kunst: 'geschick', basis: 0.25 }, gut: { sagt: 'Du hast die Münze. Er hat deine Uhrzeit: Er hält jetzt dein Handgelenk. Nach einer Weile lässt er los.', wirkung: { gib: T('muenze'), nie: T('krake-getauscht'), sammle: S('krake') } }, schlecht: { sagt: 'Tinte. Sehr viel Tinte. Als man wieder etwas sieht, ist die Amphore zu: Er hat den Deckel von innen gefunden.', wirkung: { effekt: { art: 'blende', farbe: '#101018', ms: 1600 }, laune: -2, sammle: S('krake') } } },
      { text: 'Nur schauen', sagt: 'Er schaut zurück. Mit einem Auge. Das andere passt auf die Münze auf.', wirkung: { sammle: S('krake'), laune: 2 } }] },
    { sagt: 'Der Krake winkt mit der Dose. Er hat sie nicht aufbekommen. Er wirkt trotzdem zufrieden.', wahl: [{ text: 'Winken', wirkung: { laune: 2 } }] }]),
  ...LAGE.amphoren.map((_, i) => P(`amphore-${i}`, Q[`amphore${i}`], 'Amphore', 'stern', [{ sagt: k => `Eine Amphore, halb im Sand. Ein Henkel fehlt seit ungefähr zweitausend Jahren.${k.team.includes('christian') ? ' Christian überschlägt den Wert und atmet dabei Luft aus, die er noch braucht.' : ''}`, wahl: [
    { text: 'Ansehen und liegen lassen', sagt: 'Sie liegt gut da. Länger als das Hotel.', wirkung: { sammle: S('amphore'), laune: 3 } },
    { text: 'Mitnehmen', wenn: { nie: T(`amphore-${i}`) }, zeige: 'immer', sperre: 'Hier liegen nur noch Scherben. Die ganze hast du schon.', sagt: k => (k.team.includes('hildegard') ? 'Hildegard zeigt nach oben: Die kommt auf den Balkon. Für die Geranien.' : 'Schwer, glitschig, verboten. Unter Wasser sieht es keiner.'), wirkung: { gib: T('amphore'), nie: T(`amphore-${i}`), sammle: S('amphore'), tat: { was: 'Amphore vom Meeresgrund geholt', schwere: 15, zeuge: false }, tagebuch: 'Eine Amphore geborgen. Geborgen ist ein schönes Wort dafür.' } }] }])),
  P('wrack', Q.wrack, 'Wrack', 'frage', [{ sagt: 'Ein Fischerboot, auf die Seite gelegt. Am Bug steht „Bernd II“. Was aus Bernd I wurde, steht nirgends. Im Rumpf klafft ein Loch.', wahl: [
    { text: 'Hineinleuchten', wenn: { hat: LAMPE }, zeige: 'immer', sperre: 'Drinnen ist es schwarz. Ohne Lampe findet man nicht einmal das Loch wieder.', sagt: k => (hat(k.s, FLOSSEN) ? (gilt({ einmal: T('wrack') }, k) ? 'In der Kajüte: eine Kiste mit grünen Münzen. Eine Handvoll passt in die Badehose.' : 'Die Kiste ist für heute leer. Das Meer füllt langsam nach.') : 'In der Kajüte hängt ein Paar Flossen am Haken. Mit Leihnummer. Daneben eine Kiste.'),
      wirkung: [{ wenn: { nicht: { hat: FLOSSEN } }, wirkung: { gib: FLOSSEN, trage: FLOSSEN } }, { wenn: { einmal: T('wrack') }, wirkung: { sats: 150, einmal: T('wrack') } }, { wirkung: { sammle: S('wrack'), zaehle: T('wrack') } }] },
    { text: 'Außen herum', sagt: 'Schwämme, Muscheln, ein Lenkrad. Ein Fisch wohnt im Auspuff und schaut heraus wie ein Hausmeister.', wirkung: { sammle: S('wrack'), laune: 3 } }] }]),
  P('anker', Q.anker0, 'Anker (Boot im Westen)', 'hand', [{ sagt: 'Ein Anker, eine Kette, oben ein weißer Rumpf. Der Anker hält mit einem Zahn im Sand.', wahl: [
    { text: 'Den Anker aus dem Sand heben', wenn: { einmal: T('anker') }, zeige: 'immer', sperre: 'Der hängt heute schon lose. Das Boot ist unterwegs.', sagt: k => `Er kommt frei. Oben dreht sich der Rumpf langsam Richtung Strand.${k.team.includes('viktor') ? ' Viktor hat gehoben. Viktor schaut woanders hin.' : ''}`, wirkung: { einmal: T('anker'), loese: { [T('treibt')]: 240 }, tat: { was: 'Anker eines Boots gelichtet', schwere: 15, zeuge: false }, sammle: S('anker'), zaehle: T('anker'), tagebuch: 'Einen Anker gelichtet. Das Boot hat sich bedankt und ist gegangen.' } },
    { text: 'Lassen', sagt: 'Der Anker tut seine Arbeit. Einer hier muss.' }] }]),
  P('netz', Q.anker1, 'Netz unter dem Rumpf', 'tuch', [{ sagt: k => `Unter dem Boot hängt ein Netz mit alten Fendern. Hier sucht keiner, auch kein Verhör.${imNetz(k) ? ` Drin liegt, was du hineingelegt hast: ${imNetz(k)} Stück.` : ''}`, wahl: [
    { text: 'Die Beute hineinlegen', wenn: k => beute(k).length > 0, zeige: 'immer', sperre: 'Du hast nichts bei dir, das jemand vermisst.', sagt: 'Alles ins Netz, Knoten drauf. Oben schaukelt das Boot, als wüsste es von nichts.', wirkung: [{ wirkung: rein }, { wirkung: { sammle: S('netz'), zaehle: T('versteckt'), tagebuch: 'Die Beute unter einem Boot versteckt. Getaucht, geknotet, unschuldig aufgetaucht.' } }] },
    { text: 'Alles wieder herausholen', wenn: k => imNetz(k) > 0, sagt: 'Der Knoten hält besser als gedacht. Dann hast du alles wieder.', wirkung: raus },
    { text: 'Weiter' }] }]),
  P('schraube', Q.anker2, 'Netz in der Schraube', 'hand', [{ sagt: 'Unter dem Boot im Osten: Ein Stück Netz hat sich um die Schraube gewickelt. Drin zappelt etwas. Daneben hängt etwas Ledernes.', wahl: [
    { text: 'Freischneiden mit den Fingernägeln', wenn: { einmal: T('schraube') }, zeige: 'immer', sperre: 'Die Schraube ist frei. Der Fisch auch.', dauert: 3, sagt: 'Zwei Fische bedanken sich nicht. Das Lederne ist ein Portemonnaie: 200 Sats und ein Angelschein von 1998.', wirkung: { einmal: T('schraube'), sats: 200, ruf: { personal: 2 }, sammle: S('schraube'), laune: 4 } },
    { text: 'Weiter' }] }]),
  ...Object.keys(LAGE.kisten).map(tag => P(`kiste-${tag}`, Q[`kiste-${tag}`], 'Versenkte Kiste', 'ausruf', [{ sagt: 'Zwei Kisten an einem Tau, am Grund vertäut. Heute Nacht lag hier ein Boot ohne Licht. Die eine Kiste ist offen und leer, die andere nicht.', wahl: [
    { text: 'Die volle Kiste losbinden', sagt: k => (k.team.includes('micha') ? 'Micha hat sie schon unter dem Arm. Er nennt das Bergungsrecht.' : 'Sie ist schwer und will nach unten. Du willst nach oben. Du gewinnst knapp.'), wirkung: { gib: T('ware'), einmal: T('kiste'), sammle: S('kiste'), merkeBei: { 'nachts-schmuggler': { kiste: '+1' } }, tat: { was: 'Schmugglerkiste vom Grund geholt', schwere: 10, zeuge: false }, tagebuch: 'Eine Kiste vom Meeresgrund geholt. Sie gehört jemandem, der nachts kommt.' } },
    { text: 'Nicht meine Kiste', sagt: 'Vernünftig. Die Kiste sagt nichts dazu.' }] }], { wenn: { gestern: 'nachts-schmuggel', tag: KISTE_TAG[tag], einmal: T('kiste') } })),
  ...TREIB.map((at, i) => P(`treibgut-${i}`, at, 'Treibgut', 'lupe', [{ sagt: ['Ein Koffer. Der Sturm hat ihn vom Strand geholt und hier abgestellt, ordentlich, mit dem Griff nach oben.', 'Eine Kühlbox, Deckel zu. Drin gluckert es.', 'Ein Sonnenschirm, aufgespannt am Grund. Darunter stehen Fische im Schatten.', 'Eine Luftmatratze, platt, mit einem Stein darauf. Jemand hat aufgegeben.'][i], wahl: [
    { text: 'Mitnehmen, was geht', sagt: ['Der Koffer kommt mit.', 'Zwei Dosen, kalt wie das Meer.', 'Der Schirm bleibt. Unter dem Schirm lag ein Handtuch, das kommt mit.', 'Unter dem Stein: ein Portemonnaie mit 120 Sats.'][i], wirkung: [{ wirkung: [{ gib: T('koffer') }, { gib: { dosenbier: 2 } }, { gib: 'handtuch' }, { sats: 120 }][i] }, { wirkung: { einmal: T(`treibgut-${i}`), sammle: S('treibgut'), zaehle: T('treibgut') } }] },
    { text: 'Liegen lassen' }] }], { wenn: { eins: [{ gestern: 'chaos-sturm' }, { wetter: 'nachflut' }], einmal: T(`treibgut-${i}`) } })),
  P('glocke', Q.glocke, 'Kette der Glockenboje', 'musik', [{ sagt: 'Die Kette der Glockenboje. Oben hängt die Glocke, die man nicht läuten soll. Von hier unten kommt man nur an die Kette.', wahl: [
    { text: 'Kräftig ziehen', sagt: 'Oben läutet es, dumpf und lange. Am Strand stehen sie auf. Der Retter sucht mit dem Fernglas das Wasser ab und findet niemanden.', wirkung: { ton: 'bells', zaehle: 'strand-boje', laune: 5, sammle: S('glocke'), effekt: { art: 'ruft', text: 'Bimm!' } } },
    { text: 'Lieber nicht' }] }]),
  P('insel', Q.insel, 'Unter der Badeinsel', 'dose', [{ sagt: 'Über dir die Badeinsel: Holzrost, vier blaue Tonnen. Unter dir, was von oben herunterfällt: Dosen, sehr viele, ordentlich verteilt wie ein Friedhof.', wahl: [
    { text: 'Nach einer vollen suchen', wenn: { einmal: T('dosen') }, zeige: 'immer', sperre: 'Die vollen hast du heute alle. Morgen fällt Nachschub.', chance: { basis: 0.7 }, gut: { sagt: 'Eine ist zu und schwer. Kalt gelagert, sechs Meter tief.', wirkung: { gib: 'dosenbier', einmal: T('dosen'), sammle: S('insel') } }, schlecht: { sagt: 'Alle leer. In einer wohnt ein Einsiedlerkrebs. Er will sie behalten.', wirkung: { einmal: T('dosen'), sammle: S('insel') } } },
    { text: 'Aufräumen', dauert: 12, wenn: { einmal: T('aufgeraeumt') }, sagt: 'Vierzig Dosen in ein altes Netz. Oben fragt eine Stimme: „Who took my collection?“', wirkung: { einmal: T('aufgeraeumt'), ruf: { personal: 3, englaender: -1 }, erholung: -3, sammle: S('insel'), tagebuch: 'Unter der Badeinsel aufgeräumt. Oben war einer dagegen.' } },
    { text: 'Von unten an die Tonne klopfen', sagt: 'Dreimal. Oben wird es still. Dann sehr laut. Jemand ruft ein Wort mit „Sh“.', wirkung: { laune: 5, ruf: { englaender: -1 }, sammle: S('insel') } }] }]),
  P('reuse', Q.reuse, 'Reuse', 'pfote', [{ sagt: 'Eine Reuse aus Draht. Drin: drei Fische und ein Tintenfisch, der so tut, als gehöre er zum Personal.', wahl: [
    { text: 'Die Klappe aufmachen', wenn: { einmal: T('reuse') }, zeige: 'immer', sperre: 'Die Reuse ist leer und offen. Der Fischer wird sich wundern.', sagt: 'Die Fische sind weg, bevor die Klappe ganz auf ist. Der Tintenfisch bleibt noch und macht die Klappe wieder zu. Von außen.', wirkung: { einmal: T('reuse'), sammle: S('reuse'), laune: 4, zaehle: T('befreit') } },
    { text: 'Nur schauen', wirkung: { sammle: S('reuse') } }] }]),
  P('riff', Q.riff, 'Versunkener Liegenstapel', 'tuch', [{ sagt: k => `Fünf Liegen, aufeinander, bewachsen. Pepe nennt es ein Riff. Auf der obersten liegt ein Handtuch.${k.team.includes('hildegard') ? ' Hildegard prüft den Stoff. Sie kennt das Muster: Das ist von 2019.' : ''}`, wahl: [
    { text: 'Das Handtuch mitnehmen', wenn: { einmal: T('riff') }, zeige: 'immer', sperre: 'Heute liegt kein neues da.', sagt: 'Schwer vor Wasser, aber ein Handtuch ist ein Handtuch. Oben reserviert es wieder.', wirkung: { gib: 'handtuch', einmal: T('riff'), sammle: S('riff') } },
    { text: 'Probeliegen', dauert: 2, sagt: 'Bequemer als die am Pool. Kein Engländer weit und breit.', wirkung: { erholung: 3, sammle: S('riff') } }] }]),
  // ---------- Grotte ----------
  { id: T('laterne'), karte: 'meer', at: Q.laterne, name: 'Laterne der Schmuggler', zeichen: 'stern', ohneMerk: true, jagd: true, rede: [{ sagt: 'Eine Laterne auf dem Fels, daneben eine zweite Lampe mit Gummiring und Aufkleber: „dicht“.', wahl: [
    { text: 'Die dichte Lampe einstecken', wenn: { nicht: { hat: LAMPE } }, zeige: 'immer', sperre: 'Die hast du schon. Die Laterne bleibt, sonst findet hier keiner mehr heraus.', sagt: 'Sie geht an. Unter Wasser auch, sagt der Aufkleber.', wirkung: { gib: LAMPE, merkeBei: { 'nachts-schmuggler': { lampe: 1 } } } },
    { text: 'Hinsetzen und atmen', dauert: 15, sagt: 'Es tropft. Sonst nichts. Hier sucht euch keiner.', wirkung: { erholung: 6, fahndung: -6, sammle: S('grotte') } }] }] },
  { id: T('lager'), karte: 'meer', at: Q.lager, name: 'Kisten in der Grotte', zeichen: 'ausruf', ohneMerk: true, jagd: true, rede: [{ sagt: 'Drei Kisten, vernagelt, ohne Aufschrift. Auf einer liegt ein Hut.', wahl: [
    { text: 'Eine Kiste mitnehmen', wenn: { einmal: T('lager') }, zeige: 'immer', sperre: 'Eine am Tag fällt nicht auf. Zwei schon.', sagt: 'Die kleinste. Sie ist trotzdem schwer. Der Hut bleibt liegen: Den erkennt jeder.', wirkung: { gib: T('ware'), einmal: T('lager'), merkeBei: { 'nachts-schmuggler': { lager: '+1' } }, tat: { was: 'Kiste aus der Grotte genommen', schwere: 10, zeuge: false }, sammle: S('grotte') } },
    { text: 'Hinter den Kisten verstecken', wenn: { jagd: true }, sagt: 'Zwischen Fels und Kiste. Es riecht nach Tabak und Salz.', wirkung: { zustand: { versteckt: 30 } } },
    { text: 'Finger weg', wirkung: { sammle: S('grotte') } }] }] },
  { id: T('gang'), karte: 'meer', at: Q.gang, name: 'Stahltür im Fels', zeichen: 'tuer', ohneMerk: true, jagd: true, rede: [{ sagt: k => (tunnelZiel() ? 'Eine Stahltür im Fels, ein rotes Handrad. Dahinter summt es wie unter einem Hotel.' : 'Eine Stahltür im Fels, ein rotes Handrad. Das Rad dreht leer. Daneben führt ein Kriechgang nach oben, es riecht nach Sonnencreme.'), wahl: [
    { text: k => (tunnelZiel() ? 'Am Rad drehen und durchgehen' : 'Durch den Kriechgang zum Strand'), sagt: k => (tunnelZiel() ? 'Die Tür geht schwer und fällt hinter euch zu. Auf dieser Seite hat sie kein Rad. Zurück zum Meer geht es von hier nur durch den Spalt im Fels.' : 'Oben schiebt man einen Stein beiseite und steht zwischen zwei Liegen.'), wirkung: [{ wirkung: { sammle: S('gang'), zaehle: T('gang') } }, { wirkung: k => (tunnelZiel() ? herein(k, 'grotte') /* Paket tunnel: Ausgang „grotte“ ist damit bekannt, offen und im Album; es versetzt selbst */ : wirke({ versetze: { karte: 'out', at: G.strand } }, k)) }] },
    { text: 'Hierbleiben' }] }] },
];
export const ereignisse = [{ id: T('treibt'), name: 'Ein Boot treibt ab', ort: 'strand-palace', dauer: 240, chance: 0, text: 'Vor dem Strand treibt ein weißes Boot ohne Anker Richtung Ufer. Der Retter pfeift, der Verleiher rudert hinterher. Wem es gehört, steht an der Rezeption auf einem Zettel.', tagebuch: 'Ein Boot trieb an den Strand. Keiner wusste, warum.' }];
export const daten = [KARTE_EIGEN, ...FUND.map(f => f[1]).filter(w => typeof w === 'object')]; // was Funktionen vergeben (für die Pflichtprüfung sichtbar)
