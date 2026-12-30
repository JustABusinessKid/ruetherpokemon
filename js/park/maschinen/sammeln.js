// Paket „maschinen“, Entdeckungen und Fotomotive: zwei Alben. Was man entdeckt, hat immer eine Folge (es zischt, dreht sich, geht auf); viele Funde hängen an Wetter, Uhr
// oder Betrieb. Die übrigen Funde vergeben platz.js, fabrik.js, lore.js, wagen.js, giesserei.js und nacht.js. Motive zeigen sich nur in ihrem Augenblick, Herr Blende am
// Kesselplatz verrät das nächste. Mit der Grubenlampe liest man nachts drei Zeilen an den Mauern, zusammen öffnen sie einen Spind am Walzwerk.
import { M, B, FUNDE, FOTOS, finde, hatFund, und, wirke, absMin, uhr, istNacht } from './hilfe.js';
import { gilt } from '../../ibiza/kern.js';
import { schreibeAn } from '../kueche/zettel.js';
import { offen, oeffnet, schluss, naechsterStoss, handstoss, abstich, lore, LORE_VON, loreBis, vorbei, wagen, BUCHTEN, rad, kinderFahren, spuk, spukt, fahrt, VENTILE, davor, KERBE, GITTER, SPIND, KALTROHR, KREIDE } from './takt.js';
import { stoss } from '../bild/leben.js';
import { ZEITEN, feuerschluss } from '../bild/licht.js';
import { BAHNEN } from '../bahnen/plan.js';
import { bis, faehrt, vorbei as warDa } from '../bahnen/lauf.js';

const abends = k => k.l.min >= ZEITEN.feuer[1] && k.l.min < feuerschluss(schluss(k.s)); // solange die Feuerschalen brennen

const KP = 'park.kesselplatz', neu = id => k => !hatFund(k, id), stelle = (id, at, name, zeichen, wenn, mehr) => ({ id: M(id), karte: 'park', at, name, zeichen, klein: true, ...(wenn && { wenn }), ...mehr });
const dampf = n => ({ art: 'steigt', was: 'rauch', n, gruppe: true });

// ---------- Entdeckungen: [Kennung, Name, Text im Album, Hinweis, geheim] ----------
const EINTRAEGE = [
  ['stoss', 'Der große Dampfstoß', 'Alle fünf Minuten holt die Maschine Luft, und der Kesselplatz ist weg.', 'Zu den Öffnungszeiten auf dem Kesselplatz stehen bleiben.'],
  ['hebel', 'Selbst gepfiffen', 'Am Schaltpult gezogen, als der Zeiger im Roten stand.', 'Eine Fabrikmarke öffnet das Schaltpult am Kesselplatz.'],
  ['totpunkt', 'Im Totpunkt', 'Der Kreuzkopf stand still, und genau da haben wir getippt.', 'Hinter der Schaltzentrale den Kreuzkopf beobachten, den Messingblock an der Pleuelstange.'],
  ['schippen', 'Eine Viertelstunde Heizer', 'Geschippt, geschwitzt, schwarz geworden. Der Druck stieg doppelt so schnell.', 'Frau Glutmann am Kessel gibt die Schippe gern her.'],
  ['rohrpost', 'Süße Rohrpost', 'Eine Büchse voll Zuckerkohle, vom Verteilerplatz zum Kessel, in elf Sekunden.', 'Am Verteilerplatz endet ein Rohr mit Klappe. Frau Glutmann mag Süßes.'],
  ['oel', 'Vier Räder, vier Schuss Öl', 'Was im Pflaster stand, dreht sich wieder.', 'Herr Fettig zieht mit der Ölkanne zwischen Stahltor und Kesselplatz herum.'],
  ['kater', 'Kolben, Werkskater', 'Er schnurrt im Takt der Maschine. Oder umgekehrt.', 'Wo ist es im Februar am wärmsten? Nachmittags liegt da jemand.'],
  ['winterwaerme', 'Rücken an der Mauer', 'Draußen Frost, hinter dem Stein das Feuer.', 'An einem kalten Tag an die warme Mauer unter der Schaltzentrale lehnen.'],
  ['fabrik', 'Alle drei zugleich', 'Pumpe, Karussell, Blasebalg: Die kleine Fabrik läuft und prägt.', 'In der Mini-Fabrik drehen sich drei Räder, aber nie lange.'],
  ['karussell', 'Schneller, schneller', 'Dreimal am Kupferrad gedreht. Vier Kinder sind heiser.', 'Am Karussellrad der Mini-Fabrik nicht aufhören.'],
  ['fontaene', 'Erst drehen, dann nass', 'Das Pumpenrad wirkt sofort. Auch auf den, der daneben steht.', 'Das Pumpenrad der Mini-Fabrik drehen, während einer am Wasser steht.'],
  ['helfer', 'Bezahlt wird in Zucker', 'Ein Kind dreht für uns. Es hat eine Uhr.', 'Emil und Frieda in der Mini-Fabrik arbeiten nicht umsonst.'],
  ['rutsche', 'Von drei bis neunundneunzig', 'Das Kletternetz hinauf, eine von drei Rutschen hinunter. Unten Sand.', 'In der Mini-Fabrik gibt es ein Alterslimit. Nach oben.'],
  ['rutschen', 'Messing, Blau, Rot', 'Alle drei Rutschen, unten jedes Mal Sand. Die Hose zählt mit.', 'Die Mini-Fabrik hat drei Rutschen. Eine reicht nicht.'],
  ['punkt', 'Ihr steht hier', 'Unter dem roten Punkt ist noch ein roter Punkt.', 'Am Verteilerplatz den gedruckten Plan genau ansehen.'],
  ['kessel', 'Kessel ohne Anschluss', 'Kein Rohr, kein Kabel, kein Feuer. Der Zeiger springt trotzdem, den halben Tag. Es fragt nur nie einer, warum.', 'Neben der Turbinenhalle steht ein kupferner Kessel. Sein Zeiger weiß mehr als die Tafel.'],
  ['lakritz', 'Linksgewinde', 'Eine Lakritzschnecke, gewickelt wie ein Ventil.', 'Die Karte der Kohlen-Lore ganz lesen.'],
  ['kakao', 'Kakao im Schnee', 'Heizerkakao, während die Flocken auf der Lore schmelzen.', 'Bei Schnee an der Kohlen-Lore etwas Heißes bestellen.'],
  ['muenze', 'Plattgefahren', 'Eine Münze auf dem Gleis, dann kam die Kohlen-Lore. Jetzt ist sie doppelt so groß und nichts mehr wert.', 'Auf dem Gleis zwischen Kesselplatz und Drehscheibe hat jemand eine Kerbe gefeilt.'],
  ['orgel', 'Die Ventilorgel', 'Fünf Pfeifen mit Handrad in der Ventilgasse, von unten nach oben: ein Akkord aus Dampf.', 'In der Ventilgasse stehen fünf Pfeifen mit rotem Handrad. Jede hat einen Ton. Bei der längsten am Kesselplatz anfangen.'],
  ['eisblume', 'Eisblume auf Kupfer', 'Sie wächst nur, wenn es morgens friert, und nur auf dem kalten Rohr.', 'An einem frostigen Tag die Rohrbrücke über der Ventilgasse ansehen.'],
  ['schneekessel', 'Schnee zischt', 'Überall liegt Schnee, nur auf dem Kessel nicht. Wir haben nachgeholfen.', 'Bei Schnee auf den Kesselplatz gehen und werfen, was da liegt.'],
  ['gewitter', 'Zeiger im Gewitter', 'Bei jedem Blitz zucken am Pult alle fünf Zeiger zugleich.', 'Bei Gewitter die Druckmesser am Podest beobachten.'],
  ['schatten', 'Schattentheater', 'Feuerschale hinten, Hände vorn, Backstein als Leinwand.', 'Wenn abends die Feuerschalen brennen, wirft man am Kesselplatz lange Schatten.'],
  ['horchen', 'Da wohnt doch jemand', 'Unter dem Gitter an der Gießhalle kocht jemand Kaffee.', 'Neben der Gießhalle ist ein Gitter im Boden. Ohr dran.', true],
  ['schrift', 'Die Schrift der Nachtschicht', 'Kreide, hundert Jahre alt. Man liest sie nur im Schein der Grubenlampe.', 'Nachts mit einer Grubenlampe durch die Gassen gehen.'],
  ['spind', 'Spind 482', 'Darin: eine Stullendose, ein Kamm und die Lohntüte vom 3. Februar 1880.', 'Drei Zeilen an drei Mauern ergeben drei Ziffern. Am Walzwerk steht ein Spind.', true],
  ['tornacht', 'Das Tor kennt uns', 'Nach Betriebsschluss, alles zu. Und das Stahltor geht trotzdem auf.', 'Nach Feierabend noch einmal ans Stahltor gehen.'],
  ['vergessen', 'Der letzte Wagen', 'Einer bleibt immer stehen. Drin saß ein Bär.', 'Nach zwanzig Uhr am Kinderwagenparkplatz vorbeisehen.'],
  ['wagen', 'Wagen gefunden', 'Einmal quer durch die Fabrikstadt geschoben. Er quietscht hinten links.', 'Wenn die Information nach einem Kinderwagen sucht, suchen.'],
  ['abstich', 'Abstich', 'Flüssiges Eisen, so hell, dass man die Hand vors Gesicht nimmt.', 'In der Gießhalle, immer um Viertel nach und Viertel vor.'],
  ['nachtschicht', 'Eine volle Nachtschicht', 'Vier Stempel von vieren, die längst Feierabend haben sollten.', 'Zu Halloween, nach sechs Uhr abends.', true],
];

// ---------- Stellen, die nur zu den Funden gehören ----------
const TOENE = [587, 659, 740, 880, 988];
const ORGEL = M('orgel'), KLINGT = M('orgel-klingt'); // Wie weit das Stück ist, und wann es zuletzt ganz war: Die Bildschicht lässt danach die Pfeifen dampfen
const ventil = (n, k) => {
  const o = +k.s.flags[ORGEL] || 0, bei = absMin(k.l) - Math.floor(o / 10) < 20 ? o % 10 : 0, richtig = n === bei, fertig = richtig && n === 4;
  k.s.flags[ORGEL] = Math.floor(absMin(k.l)) * 10 + (richtig ? n + 1 : n === 0 ? 1 : 0); // Zeit und wie viele schon richtig waren, in einer Zahl
  wirke({ ton: fertig ? TOENE.map(f => ({ f, f2: f * 1.02, type: 'triangle', t: 0.35, g: 0.12 })) : [{ f: TOENE[n], f2: TOENE[n] * 1.03, type: 'triangle', t: 0.8, g: 0.12 }], effekt: dampf(fertig ? 10 : 2), zaehle: M('ventil'),
    sagt: fertig ? 'Fünf Töne, fünf Fahnen Dampf, die ganze Gasse singt. Irgendwo geht ein Fenster auf, einer klatscht.' : richtig && n ? `Ein Ton höher als eben. Noch ${4 - n}.` : n === 0 ? 'Das Handrad geht schwer, dann singt die Pfeife. Tief. Die nächste steht ein Stück die Gasse hinauf.' : 'Ein schöner Ton, aber ohne Anfang. Die tiefste Pfeife ist die längste, ganz unten am Kesselplatz.' }, k);
  if (fertig) { delete k.s.flags[ORGEL]; k.s.flags[KLINGT] = Math.round(absMin(k.l) * 100) / 100; wirke([{ wirkung: { effekt: { art: 'jubelt', r: 12, ort: 'park.weg-ventilgasse' }, laune: 6 } }, { wirkung: finde('orgel') }], k); }
};
const SCHRIFT = [['ventil', KREIDE.ventil, 'Ventilgasse', 'Erste Ziffer: so viele Schichten hatte der Tag, plus eine. Wir hatten drei.', '4'], ['walzwerk', KREIDE.walzwerk, 'Walzwerk', 'Zweite Ziffer: Stunden am Kessel, bevor der Rücken Nein sagt. Gewerkschaft sagt: acht.', '8'], ['tor', KREIDE.tor, 'Stahltor', 'Dritte Ziffer: so viele Flügel hat das Tor. Zähl selbst, Lehrling.', '2']];
const liest = und({ traegt: M('lampe') }, istNacht);
const gelesen = k => SCHRIFT.filter(([id]) => k.s.flags[M(`schrift-${id}`)]);
const MUENZE = M('muenze'), KOMMT = vorbei(...KERBE); // zu diesen Minuten der Stunde rollt die Lore über die Kerbe, aus ihrem Fahrplan gerechnet
const naechste = (ab, s) => { const tag = Math.floor(ab / 1440) * 1440; for (const t of [tag, tag + 1440]) for (let h = LORE_VON; h < loreBis(s); h += 60) for (const m of KOMMT) if (t + h + m > ab) return t + h + m; }; // nächste Durchfahrt nach dieser Urlaubsminute
const ueberfahren = k => { const a = k.s.flags[MUENZE]; return a != null && naechste(a, k.s) < absMin(k.l); };
// Der Kessel neben der Turbinenhalle: Von außen sieht man der Halle den Abschuss nicht an, nur dieser Zeiger zuckt (../bild/maschinen.js malt ihn). Wer stehen bleibt, erlebt den nächsten
const KESSEL = [295, 367], GEDULD = M('kessel-schaut'), MLC = BAHNEN.mlc, amKessel = k => k.stehen().some(([x, y]) => Math.hypot(x - KESSEL[0], y - KESSEL[1]) < 4);
function kesselwacht(k) {
  if (!((k.s.flags[GEDULD] ?? 0) > absMin(k.l))) return; if (!amKessel(k)) { delete k.s.flags[GEDULD]; return; }
  bis(MLC, k.l.ms, k); const v = warDa(MLC, 53); if (!faehrt(k, MLC) || !v || v.s < 0 || v.s > 5.5) return; delete k.s.flags[GEDULD]; // Meter 53: Dort reißt sich der Zug los
  wirke(finde('kessel'), k); wirke({ laune: 4, ton: 'gas', effekt: { art: 'bebt', ms: 350 }, sagt: 'Der Zeiger springt ins Rote, der Stutzen pfeift, das Pflaster zittert. Dann steht er wieder auf null, als wäre nichts gewesen.' }, k);
}
const stellen = [
  stelle('kessel', KESSEL, 'Kupferner Kessel', 'lupe', null, { rede: [
    { wenn: k => !faehrt(k, MLC), sagt: 'Ein Kessel aus Kupfer, frisch poliert. Der Zeiger liegt auf null. Volldampf fährt gerade nicht.', wahl: [{ text: 'Aha' }] },
    { wenn: k => hatFund(k, 'kessel'), sagt: 'Der Zeiger steht auf null und tut unschuldig. Ihr wisst Bescheid.', wahl: [{ text: 'Zwinkern', wirkung: { laune: 1 } }] },
    { sagt: 'Ein Kessel aus Kupfer. Kein Rohr hinein, kein Rohr hinaus, kein Feuer. Der Zeiger steht auf null. Daneben ein Schild: „Nicht erschrecken.“', wahl: [{ text: 'Stehen bleiben und zusehen', sagt: 'Nichts. Noch nichts.', wirkung: k => { k.s.flags[GEDULD] = Math.round(absMin(k.l) + 40); } }, { text: 'Weitergehen' }] }] }),
  ...VENTILE.map((at, n) => stelle(`ventil-${n + 1}`, davor(at), `Pfeife ${n + 1}`, 'musik', null, { tun: { wirkung: k => ventil(n, k) } })),
  stelle('kerbe', KERBE.map(Math.floor), 'Kerbe im Gleis', 'lupe', k => { const l = lore(k.l, k.s); return neu('muenze')(k) && !(l.faehrt && Math.hypot(l.x - KERBE[0], l.y - KERBE[1]) < 4); }, { rede: [
    { wenn: ueberfahren, sagt: 'Die Lore war da. Die Münze ist jetzt groß wie ein Untersetzer und dünn wie Papier.', wahl: [{ text: 'Mitnehmen', wirkung: [{ wirkung: finde('muenze') }, { wirkung: { laune: 4, flagWeg: MUENZE, ton: 'coin' } }] }] },
    { wenn: k => k.s.flags[MUENZE] != null, sagt: k => `Die Münze liegt in der Kerbe. Jetzt muss nur noch die Kohlen-Lore kommen, hier das nächste Mal um ${uhr(naechste(absMin(k.l), k.s) % 1440)}${naechste(absMin(k.l), k.s) - absMin(k.l) > 90 ? ', also morgen' : ''}.`, wahl: [{ text: 'Zusehen, bis sie da war', wenn: k => naechste(absMin(k.l), k.s) - absMin(k.l) <= 60, wirkung: k => wirke({ dauert: Math.ceil(naechste(absMin(k.l), k.s) - absMin(k.l)) + 1 }, k) }, { text: 'Liegen lassen' }] },
    { sagt: 'Jemand hat eine Kerbe in die Schiene gefeilt, genau so breit wie eine Münze.', wahl: [{ text: 'Münze hineinlegen', kostet: { sats: 10 }, sagt: 'Passt. Jetzt warten, bis die Kohlen-Lore drüberfährt.', wirkung: k => { k.s.flags[MUENZE] = Math.round(absMin(k.l)); } }, { text: 'Geld ist Geld' }] }] }),
  stelle('eisblume', KALTROHR, 'Kaltes Rohr', 'lupe', und({ wetter: 'frost' }, neu('eisblume')), { rede: [{ sagt: 'Auf dem Kupferrohr der Rohrbrücke ist über Nacht eine Eisblume gewachsen, handgroß, mit sieben Blättern.', wahl: [{ text: 'Anhauchen', sagt: 'Sie wird durchsichtig, dann ein Tropfen, dann ein Zahnrad aus Wasser. Für eine Sekunde.', wirkung: [{ wirkung: finde('eisblume') }, { wirkung: { laune: 4, effekt: dampf(3), ton: [{ f: 1760, f2: 1320, type: 'sine', t: 0.5, g: 0.08 }] } }] }, { text: 'Lassen' }] }] }),
  stelle('schneekessel', [248, 316], 'Schnee vor dem Kessel', 'ball', { wetter: 'schnee' }, { rede: [{ sagt: 'Überall liegt Schnee. Auf dem Kessel nicht eine Flocke.', wahl: [{ text: 'Schneeball auf den Kessel', wirkung: [{ wirkung: finde('schneekessel') }, { wirkung: { laune: 3, zaehle: M('schneeball'), ton: 'gas', effekt: dampf(6), sagt: 'Tschhh. Weg war er, bevor er ankam.' } }, { wirkung: k => wirke({ effekt: { art: 'ruft', bei: M('heizerin'), text: 'He! Ich heize hier!' } }, k) }] }, { text: 'Hände in die Taschen' }] }] }),
  stelle('gewitter', [256, 315], 'Zuckende Zeiger', 'lupe', und({ wetter: 'gewitter' }, neu('gewitter')), { tun: { wirkung: [{ wirkung: finde('gewitter') }, { wirkung: { effekt: [{ art: 'blitzt' }, { art: 'bebt', ms: 400 }], laune: 2 } }], sagt: 'Es blitzt, und alle fünf Zeiger springen auf Anschlag und zurück. „Das ist die Erdung“, sagt Herr Bolzenthal. „Hoffentlich.“' } }),
  stelle('schatten', [251, 319], 'Lange Schatten', 'hand', und(abends, { nicht: { wetter: 'nass' } }), { rede: [{ sagt: 'Hinter euch brennt die Feuerschale, vor euch steht die Mauer. Alles, was ihr mit den Händen macht, ist vier Meter hoch.', wahl: [
    ['Ein Hund', 'Der Hund bellt nicht, aber ein echter antwortet.', '…wuff?'], ['Ein Zahnrad', 'Zehn Finger, zehn Zähne. Zwei Heizer nicken anerkennend.', 'Sauber gefräst!'], ['Viktor von der Seite', 'Alle erkennen ihn. Sofort. Am Schokoladenversteck.', 'Das ist doch Viktor!']].map(([text, sagt, ruf]) => ({ text, sagt, wirkung: [{ wirkung: finde('schatten') }, { wirkung: { laune: 4, zaehle: M('schatten'), dauert: 5, effekt: [{ art: 'jubelt', ort: KP, r: 9 }, { art: 'ruft', gruppe: true, text: ruf }] } }] })) }] }),
  stelle('horchen', GITTER, 'Gitter im Boden', 'lupe', null, { rede: [{ sagt: 'Warme Luft kommt aus dem Gitter. Und ein Geräusch.', wahl: [{ text: 'Ohr ans Gitter', sagt: 'Eine Kaffeemaschine. Dann eine Stimme: „Schatz, die Bahn kommt gleich wieder am Fenster vorbei.“ Unter der Gießhalle hat jemand ein Zimmer.', wirkung: [{ wirkung: finde('horchen') }, { wirkung: { laune: 3, dauert: 5, tagebuch: 'Unter der Gießhalle wohnt jemand. Mit Fenster zur Achterbahn. Der Eingang muss unten in den Servicegängen sein.' } }] }, { text: 'Weitergehen' }] }] }),
  ...SCHRIFT.map(([id, at, ort, satz]) => stelle(`schrift-${id}`, at, 'Kreide an der Mauer', 'lupe', liest, { tun: { wirkung: [{ wirkung: finde('schrift') }, { wirkung: { flag: M(`schrift-${id}`), tagebuch: `Kreide am ${ort}: „${satz}“`.replace('am Ventilgasse', 'in der Ventilgasse') } }, { wirkung: k => { const n = gelesen(k).length; wirke({ effekt: { art: 'steigt', was: 'stern', farbe: '#FFD27A', n: 3 }, ton: [{ f: 220 * (1 + n / 3), type: 'triangle', t: 0.5, g: 0.1 }], ...(n === 3 && { sagt: `„${satz}“ Das sind alle drei. Am Walzwerk steht ein Spind mit drei Rädchen.` }) }, k); } }], sagt: `Im Lampenlicht steht da: „${satz}“ Darunter ein Pfeil und „Spind, Walzwerk“.` } })),
  stelle('spind', davor(SPIND), 'Alter Spind', 'safe', neu('spind'), { rede: [{ sagt: k => { const n = gelesen(k).length; return `Ein Spind an der Mauer des Walzwerks, drei Rädchen, eingerostet, aber sie drehen. ${n ? `Von drei Ziffern kennt ihr ${n === 3 ? 'alle' : n}. Sie stehen im Tagebuch.` : 'Auf der Tür klebt ein Zettel: „Zahl vergessen? Steht an der Wand. Nachts lesen, mit Lampe.“'}`; }, wahl: [
    ...['284', '482', '824'].map(z => ({ text: `${z[0]} – ${z[1]} – ${z[2]}`, wenn: k => gelesen(k).length === 3, wirkung: z === '482' ? [{ wirkung: finde('spind') }, { wirkung: { sats: 1880, laune: 6, ton: 'levelup', tagebuch: 'Spind 482: eine Stullendose, ein Kamm und eine Lohntüte vom 3. Februar 1880. Der Lohn war noch drin.', sagt: 'Klack. Eine Stullendose, ein Kamm, eine Lohntüte vom 3. Februar 1880. Der Lohn ist noch drin.' } }] : { ton: 'miss', laune: -1, sagt: 'Nichts. Die Rädchen springen zurück.' } })),
    { text: 'Auf gut Glück drehen', wenn: k => gelesen(k).length < 3, sagt: 'Tausend Möglichkeiten, eine Februarnacht. Herr Docht, der Lampenwärter, weiß, wie man die Schrift lesbar macht.' }, { text: 'Zu lassen' }] }] }),
  ...BUCHTEN.map(([x, y], i) => ({ id: M(`letzter-${i + 1}`), karte: 'park', at: [Math.floor(x), Math.floor(y) + 1], name: 'Vergessener Kinderwagen', zeichen: 'lupe', klein: true, wenn: k => k.l.min >= 1200 && wagen(k.l, i, k.s) > 0 && k.s.flags[M('baer')] !== k.l.tag, rede: [{ sagt: 'Alle Buchten leer, eine nicht. Im Wagen sitzt ein Bär, angeschnallt.', wahl: [{ text: 'Bären in der Information abgeben', wirkung: [{ wirkung: finde('vergessen') }, { wirkung: { laune: 4, ruf: { personal: 1 }, zaehle: M('baer'), tagebuch: 'Einen Bären aus dem letzten Kinderwagen gerettet. Er wartet jetzt in der Information.', effekt: { art: 'steigt', was: 'herz', n: 4 }, sagt: 'Durch die Klappe der Information. Drinnen sitzen schon vier. Er ist nicht allein.' } }, { wirkung: k => { k.s.flags[M('baer')] = k.l.tag; } }] }, { text: 'Er passt auf' }] }] })),
];

// ---------- Fotomotive ----------
const KLICK = [{ f: 1800, t: 0.03 }, { f: 900, t: 0.05 }], brennt = und(abends, { nicht: { wetter: 'nass' } });
const imBetrieb = k => fahrt(k.l.min, schluss(k.s)) > 0.5;
const MOTIVE = [ // [Kennung, Name, Feld, Bedingung, Text, Hinweis, wann (für „jetzt lohnt sich“ und Warten), geheim]
  ['rad', 'Zwölf Meter Schwung', [255, 319], imBetrieb, 'Das Rad steht scharf, alles andere nicht.', 'Vor dem Schwungrad der Schaltzentrale, solange es läuft.'],
  ['stoss', 'Weiß', [245, 306], k => (stoss(k.l) != null && offen(k.l, k.s)) || handstoss(k.l, k.s) != null, 'Man sieht nichts. Es ist das beste Bild des Tages.', 'Auf dem Kesselplatz, genau im Dampfstoß.'],
  ['karussell', 'Vier Loren, vier Schreie', [198, 347], k => kinderFahren(k.l, k.s), 'Alle vier Kinder haben den Mund offen, eins die Augen zu.', 'Am Lorenkarussell der Mini-Fabrik, wenn Kinder mitfahren.'],
  ['fontaene', 'Regen von unten', [193, 362], k => rad(k.l, k.s, 1) > 0, 'Neun Fontänen, eine trockene Hose. Noch.', 'Am Wasser der Mini-Fabrik, während die Pumpe läuft.'],
  ['tresen', 'Schwarz und süß', [275, 389], k => lore(k.l, k.s).offen && lore(k.l, k.s).halt === 2, 'Die Kohlen-Lore unter sieben Zahnrädern.', 'Die Kohlen-Lore, wenn sie am Stahltor hält.'],
  ['fahrt', 'Volldampf, vier km/h', [262, 349], k => { const l = lore(k.l, k.s); return l.faehrt && l.y > 330 && l.y < 372; }, 'Die Lore in voller Fahrt. Ein Kind geht nebenher und gewinnt.', 'Die Kohlen-Lore am Verteilerplatz, während sie fährt.'],
  ['schalen', 'Feuer und Backstein', [240, 312], brennt, 'Die Schalen brennen, der Backstein glüht zurück.', 'Kesselplatz am Abend, wenn Herr Docht angezündet hat.'],
  ['dach', 'Das Dach atmet Funken', [188, 301], k => abstich(k.l) != null, 'Aus der Gießhalle steigen Funken wie ein verkehrter Schauer.', 'In der Schlackengasse vor der Gießhalle, beim Abstich.'],
  ['schnee', 'Schnee auf Zahnrad', [276, 366], { wetter: 'schnee' }, 'Jeder Zahn trägt eine Mütze.', 'Am Verteilerplatz, wenn es schneit.'],
  ['spiegel', 'Die Gasse steht kopf', [268, 340], { wetter: ['regen', 'nass'] }, 'Zwei Dampfgassen, eine davon in der Pfütze.', 'In der Dampfgasse, wenn das Pflaster nass ist.'],
  ['kater', 'Betriebsmittel, warm', [249, 317], k => k.l.min >= 900 && k.l.min < 1230, 'Kolben auf dem Kessel. Er hat ein Auge offen, für die Kamera.', 'Nachmittags am Kessel. Er schläft da.'],
  ['tor', 'Zu ist es auch schön', [284, 391], k => !offen(k.l, k.s), 'Sieben Räder, zwei Flügel, kein Mensch.', 'Das Stahltor nach Feierabend.'],
  ['wagen', 'Parade', [250, 351], k => BUCHTEN.filter((_, i) => wagen(k.l, i, k.s) > 0).length >= 4, 'Kinderwagen in Reihe, ausgerichtet wie Lokomotiven.', 'Am Kinderwagenparkplatz, wenn er voll ist.'],
  ['spuk', 'Die Nachtschicht tritt an', [258, 319], k => spukt(k.l, k.s), 'Auf dem Bild ist einer mehr, als wir waren.', 'Zu Halloween, abends auf dem Kesselplatz.', true],
].map(([id, name, at, wenn, text, hinweis, geheim]) => ({ id, name, at, wenn, text, hinweis, geheim }));
const hatFoto = (k, id) => k.s.alben[FOTOS]?.[M(`m-${id}`)] != null, fehlende = k => MOTIVE.filter(m => !hatFoto(k, m.id) && (!m.geheim || spuk(k.s)));
const motive = MOTIVE.map(m => stelle(`foto-${m.id}`, m.at, 'Motiv', 'kamera', und(k => !hatFoto(k, m.id), m.wenn), { tun: { wirkung: { sammle: { [FOTOS]: M(`m-${m.id}`) }, effekt: { art: 'blitzt' }, ton: KLICK, laune: 2, dauert: 2, zaehle: M('foto') }, sagt: `Klick: ${m.name}. ${m.text}` } }));
export const tipp = k => { const l = fehlende(k), jetzt = l.find(m => gilt(m.wenn, k)); return jetzt ? `Gerade jetzt: ${jetzt.hinweis}` : l.length ? l[Math.floor(k.l.min / 30) % l.length].hinweis : 'Ihr habt alles. Ich könnte Feierabend machen. Mache ich nicht.'; };

const PREIS = 9, blende = { id: M('fotograf'), name: 'Herr Blende', zeigName: true, bild: B('f-foto'), tags: ['personal', M('personal')],
  tag: [{ von: '05:30', weg: true }, { von: '09:10', ort: KP, at: [262, 318], tut: 'wartet auf den Dampf' }, { von: '20:05', weg: true }],
  nah: [{ wenn: { zustand: M('russ') }, r: 4, sagt: 'So bleiben! Das ist echt!', einmal: 'tag' }, { r: 4, sagt: 'Ein Bild? Kostet weniger als eine Reise ins Jahr 1880.', einmal: 'tag' }],
  rede: [{ sagt: k => (offen(k.l, k.s) ? `Um ${uhr(naechsterStoss(k.l))} pfeift sie. Wer dann vor dem Rad steht, sieht aus wie Geschichte.` : `Ohne Dampf kein Bild. Um ${uhr(oeffnet(k.s))} geht es los.`), wahl: [
    { text: `Gruppenbild im Dampf (${PREIS} Euro, auf den Zettel)`, wenn: k => offen(k.l, k.s), zeige: 'immer', sperre: 'Die Maschine steht.', wirkung: [{ wirkung: { gib: M('foto') } }, { wirkung: k => { const um = naechsterStoss(k.l); schreibeAn(k, { name: 'Gruppenbild im Dampf', wo: 'Herr Blende am Kesselplatz', euro: PREIS, zahl: 1 }); wirke({ dauert: Math.max(1, Math.ceil(um - k.l.min)), effekt: { art: 'blitzt' }, ton: KLICK, laune: 5, zustand: { [M('bedampft')]: 25 }, tagebuch: 'Gruppenbild im Dampf. Man erkennt alle, wenn man weiß, wer wo stand.', sagt: 'Zusammenrücken. Noch enger. Und … jetzt! Weißer Dampf, lauter Umrisse, ein Bild.' }, k); } }] },
    { text: 'Was lohnt sich zu fotografieren?', sagt: tipp, wirkung: k => wirke({ tagebuch: `Tipp von Herrn Blende: ${tipp(k)}` }, k) }, { text: 'Später' }] }] };

const eintrag = ([id, name, text, hinweis, geheim]) => ({ id: M(`e-${id}`), name, text, hinweis, ...(geheim && { geheim: true }), von: 'Reich der Maschinen' });
export { EINTRAEGE, MOTIVE, SCHRIFT };
export default {
  figuren: [blende], punkte: [...stellen, ...motive],
  dinge: { [M('foto')]: { name: 'Gruppenbild im Dampf', text: 'Umrisse vor einem Rad. Auf der Rückseite: „Kesselplatz, im Februar“.', stapel: 9, bild: B('d-foto') } },
  sammlungen: {
    [FUNDE]: { name: 'Entdeckt im Reich der Maschinen', text: 'Was sich dreht, zischt, glüht oder jemandem gehört.', bild: B('d-marke-kupfer'), eintraege: EINTRAEGE.map(eintrag),
      belohnung: [{ ab: 8, text: 'Lehrling', wirkung: { sats: 500, laune: 3 } }, { ab: 16, text: 'Geselle', wirkung: { sats: 1200, laune: 3 } }, { ab: 25, text: 'Ehrenheizer: Das Personal grüßt zuerst', wirkung: { sats: 2500, laune: 6, flag: M('ehrenheizer'), ruf: { personal: 5 } } }] },
    [FOTOS]: { name: 'Bilder aus der Fabrikstadt', text: 'Jedes Motiv hat seinen Augenblick. Herr Blende am Kesselplatz kennt das nächste.', bild: B('d-foto'), eintraege: MOTIVE.map(m => ({ id: M(`m-${m.id}`), name: m.name, text: m.text, hinweis: m.hinweis, ...(m.geheim && { geheim: true }), von: 'Motiv im Reich der Maschinen' })),
      belohnung: [{ ab: 5, text: 'Fünf Bilder', wirkung: { sats: 400 } }, { ab: 10, text: 'Zehn Bilder', wirkung: { sats: 900, laune: 4 } }] },
  },
  minute: kesselwacht,
  ort(k, ort) { if (ort === 'park.tor' && !offen(k.l, k.s) && !hatFund(k, 'tornacht')) wirke({ ...finde('tornacht'), laune: 2, sagt: 'Geschlossen, steht am Tor. Dann zischt es, sieben Räder drehen, und beide Flügel gehen auf. Für euch.' }, k); },
};
