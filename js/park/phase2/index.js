// Park-Welt, Paket „phase2“: „Die Naturgewalt“ auf der Westwiese. Ohne Merker ist dort Feld mit einem Schild; nach dem Spatenstich eine Baustelle, auf der man jedes
// Stück einmal probieren kann, bevor es gebaut wird. Dazu das Modell, an dem ehrlich steht, wie viel Fläche fehlt. Übergabe: docs/park/phase2.md.
import { wirke, gilt, minuten } from '../../ibiza/kern.js';
import { rechne, planVon, kurz, zahl, HOCH, KURZ, DA, TEILE, UMRISS } from './flaeche.js';
import { Q, FLAGGE, baut, stufe, schicht, TAFEL, DAUER, los, aus, grundriss } from './bild.js';

const PROBEN = Q('proben'), HELM = Q('helm'), KARTE = Q('einladung'), SCHLUSS = { text: 'Weiter' }, WEST = 'park.sammelplatz-west', hoch = k => planVon(k.s.pakete.phase2).hoehe, P = k => (k.s.pakete.phase2 ||= {}), R = k => rechne(k.s.pakete.phase2);
const probe = id => ({ sammle: { [PROBEN]: Q(`p-${id}`) } }), hat = (k, id) => !!k.s.alben[PROBEN]?.[Q(`p-${id}`)], tag = key => ({ einmal: Q(key) }), BAUT = k => baut(k.s), STEHT = { flag: FLAGGE }, RUHIG = { nicht: { wetter: 'gewitter' } };
// [Kennung, Name, wo es vom Sammelplatz aus steht, Text im Album]
const LISTE = [
  ['schlot', 'Launch Tower', 'beim Schacht im Fels, links hinter dem Gerüst', 'Sechs Sekunden im Dunkeln, dann oben.'], ['boote', 'Höhlenfahrt', 'am Probebecken, die Baustraße hinunter', 'Wasser, das leuchtet, wenn man es stört.'],
  ['hotel', 'Hotel im Fels', 'in der offenen Musterhöhle, rechts', 'Probegelegen. Kein Fenster, kein Nachbar.'], ['felsen', 'Felsenbahn', 'am Felsspalt mit der Lore', 'Eine Lore, ein Spalt, eine Hand am Hut.'],
  ['grotte', 'Restaurant Grotte', 'am Tisch auf der Steininsel', 'Über die Steine zum Tisch und zurück.'], ['plateau', 'Felsplateau', 'an der Feuerstelle neben dem Wasserfall', 'Feuer neben Wasser. Beide geben nicht nach.'],
  ['bahn', 'Hypercoaster', 'an der Winde mit dem Ballon, ganz unten', 'Die ganze Höhe, einmal mit den Augen gefahren.'], ['hinter', 'Hinter dem Wasserfall', 'hinter dem Probewasserfall. Nur auf Einladung', 'Der einzige Tisch, den man nicht reservieren kann.'],
];
const naechste = k => LISTE.find(([id]) => !hat(k, id)), alleSieben = k => LISTE.slice(0, 7).every(([id]) => hat(k, id));
const weiter = k => { const n = naechste(k); return !n ? 'Alles probiert. Jetzt muss es nur noch jemand bauen.' : n[0] === 'hinter' ? (k.s.tasche?.[KARTE] ? 'Ihr habt die Einladung. Hinter dem Probewasserfall ist gedeckt.' : 'Kommt bei mir am Sammelplatz vorbei. Ich habe etwas für euch.') : `Als Nächstes: ${n[1]}, ${n[2]}.`; };

// ---------- Spatenstich und Rückbau ----------
export function spatenstich(k) {
  const v = k.team, wer = v.includes('viktor') ? 'Viktor sticht, dreißig Zentimeter tief, mit gerader Kante.' : v.includes('micha') ? 'Micha sticht. Er fragt vorher, wo die Leitungen liegen. Es liegen keine da.' : 'Einer sticht, die anderen klatschen.';
  wirke([{ wirkung: { flag: { [FLAGGE]: 'an' }, effekt: { art: 'blende' }, ton: [{ f: 90, f2: 45, type: 'square', t: 0.4, g: 0.14 }], laune: 8 } }, { wenn: { nicht: { hat: HELM } }, wirkung: { gib: { [HELM]: 1 } } }, { wenn: { nie: Q('spaten') }, wirkung: { nie: Q('spaten'), tagebuch: `Spatenstich für „Die Naturgewalt“. ${v.includes('christian') ? 'Christians Rede war länger als das Loch tief.' : 'Es hat niemand eine Rede gehalten. Das war die Rede.'}` } }], k); P(k).seit = k.l.tag;
  return `${wer} Dann kommen die Bagger.`;
}
const STECHEN = { text: 'Spatenstich!', vorn: true, wenn: k => !baut(k.s), sagt: 'Einer sticht, alle klatschen, dann kommen die Bagger. Frau Steinhauer am Sammelplatz West erklärt den Rest. Helm auf.', wirkung: k => { const t = spatenstich(k); wirke({ flag: { 'ziel-ort': WEST }, sagt: `${t} Frau Steinhauer am Sammelplatz West verteilt Helme.` }, k); } };
const STECHEN_BEI_IHR = { ...STECHEN, sagt: 'Na endlich. Einer sticht, alle klatschen, und dann komme ich mit den Baggern. Helm auf.', wirkung: k => wirke({ sagt: `${spatenstich(k)} Die Helme liegen schon da, einer passt immer.` }, k) }; // dieselbe Tat, von ihr selbst angesagt
const RUECK = { text: 'Alles wieder zumachen', wenn: BAUT, sagt: 'Die Bagger fahren weg, das Feld ist wieder Feld. Der Plan bleibt. Pläne sind geduldig.', wirkung: k => { delete P(k).seit; wirke({ loeseAus: Q('bau'), flagWeg: FLAGGE, effekt: { art: 'blende' } }, k); } };

// ---------- Das Modell: rechnen, ehrlich ----------
const satz = k => { const r = R(k); return `Da sind ${zahl(r.da)} Quadratmeter. „Die Naturgewalt“ braucht ${zahl(r.braucht)}. ${kurz(r)}`; };
const legen = t => [
  { text: `${t.name} in den Berg legen`, wenn: k => !planVon(P(k)).berg.includes(t.id), sagt: `Der Block verschwindet im Gips. Das spart oben ${zahl(t.m2(HOCH))} Quadratmeter, mit Wegen noch etwas mehr.`, wirkung: k => { P(k).berg = [...planVon(P(k)).berg, t.id]; wirke({ sagt: satz(k), ton: [{ f: 300, f2: 200, type: 'square', t: 0.08, g: 0.08 }] }, k); } },
  { text: `${t.name} wieder daneben stellen`, wenn: k => planVon(P(k)).berg.includes(t.id), sagt: 'Der Block steht wieder daneben. Im Berg bleibt ein Loch, das passt schon.', wirkung: k => { P(k).berg = planVon(P(k)).berg.filter(x => x !== t.id); wirke({ sagt: satz(k) }, k); } }];
const MODELL = { sagt: k => `Ein Berg aus Gips, so groß wie ein Kuchen für zwanzig. Um ihn herum liegen Holzklötze, und nicht alle liegen auf der Platte. ${satz(k)}`, wahl: [
  { text: 'Was braucht wie viel?', sagt: k => { const r = R(k); return `${r.teile.map(t => `${t.name}: ${zahl(t.m2)}, ${t.vor}${t.innen ? ' (liegt im Berg)' : ''}.`).join(' ')} Dazu 15 Prozent für Wege: ${zahl(r.wege)}.`; } },
  ...TEILE.filter(t => t.berg).flatMap(legen),
  { text: `Achterbahn auf ${KURZ} Meter kürzen`, wenn: k => planVon(P(k)).hoehe === HOCH, sagt: `Der Gipfel lässt sich abnehmen. Kleinerer Grundriss, weniger Fläche. Ab sofort steht auf dem Schild ${KURZ} statt ${HOCH}. Still verkleinert wird hier nichts.`, wirkung: k => { P(k).hoehe = KURZ; wirke({ sagt: satz(k) }, k); } },
  { text: `Achterbahn wieder auf ${HOCH} Meter`, wenn: k => planVon(P(k)).hoehe === KURZ, sagt: 'Der Gipfel sitzt wieder. Er sah ohne auch traurig aus.', wirkung: k => { delete P(k).hoehe; wirke({ sagt: satz(k) }, k); } },
  STECHEN, RUECK, SCHLUSS] };

// ---------- Leute ----------
const etage = k => ['Heute das Fundament. Man sieht nichts. Das ist bei Fundamenten ein gutes Zeichen.', 'Die erste Etage Stahl steht. Höhe: ungefähr Christian mit ausgestrecktem Arm, mal vier.', 'Zwei Etagen, und unten spritzen wir schon Fels. Echter Fels wäre billiger, aber der hört nicht zu.', 'Drei Etagen. Die Dohlen sind eingezogen. Die Dohlen zahlen auch nichts.', `Der Probeberg steht. Acht Meter fünfzig. Bis zum Gipfel fehlen noch ${String(hoch(k) - 8.5).replace('.', ',')}.`][stufe(k.s, k.l)];
const steinhauer = {
  id: Q('steinhauer'), name: 'Frau Steinhauer', zeigName: true, look: { hemd: '#F2994A', hose: '#33405A', haar: '#8E8E92', hut: 'kappe', hand: 'buch' }, tags: ['personal'],
  tag: [{ von: '05:30', weg: true }, { von: '07:30', ort: WEST, platz: 'treff', tut: 'leitet den Bau' }, { von: '17:30', weg: true }],
  nah: [{ wenn: BAUT, r: 5, sagt: ['Helm auf. Alle. Auch die mit Frisur.', 'Nicht auf dem Geysir stehen. Der ist pünktlich.'], einmal: 'tag' }, { r: 5, sagt: 'Vorsicht, hier entsteht etwas. Noch nicht. Aber es entsteht.', einmal: 'tag' }],
  rede: [
    { wenn: [k => alleSieben(k) && !hat(k, 'hinter'), { nicht: { hat: KARTE } }], sagt: 'Sieben Tafeln, sieben Mal nicht gejammert. Dann gehört das hier euch. Fragt nicht, wo man das kaufen kann.', wahl: [{ text: 'Die Einladung nehmen', wirkung: { gib: { [KARTE]: 1 }, sagt: 'Eine Karte aus schwerem Papier. Hinter dem Probewasserfall ist gedeckt.' } }, { text: 'Später' }] },
    { wenn: BAUT, sagt: k => `${etage(k)} ${weiter(k)}`, wahl: [
      { text: 'Wie viel Platz fehlt?', sagt: k => `${satz(k)} Vom Gerüst oben sieht man es am besten. Am Modell könnt ihr schieben.` },
      { text: 'Was wird das alles?', sagt: 'Nur Fels und Wasser. Keine Geschichte, kein Schild, kein Haus, das man sieht. Achtzig Zimmer sind im Berg, und wer es nicht weiß, klettert drüber.' }, RUECK, SCHLUSS] },
    { sagt: k => `Steinhauer, Bauleitung. Das hier ist Phase 2, „Die Naturgewalt“. Ich habe ${zahl(DA)} Quadratmeter, einen Container und eine Zahl, die nicht passt.`, wahl: [
      STECHEN_BEI_IHR, { text: 'Welche Zahl?', sagt: k => satz(k) }, { text: 'Was soll das werden?', sagt: k => `Eine Achterbahn, ${hoch(k)} Meter hoch. Ein Turm, der aus dem Fels schießt. Boote durch Höhlen, eine Bahn durch Spalten, ein Hotel im Berg. Alles Fels, alles Wasser. Heute ist es Gerste.` }, { text: 'Später' }] }],
};
const kolonne = { id: Q('kolonne'), name: 'Baukolonne', n: 4, versatz: 6, bild: 'park/phase2/bau-a', tags: ['personal'], tag: [{ von: '05:30', weg: true }, { von: '11:55', ort: WEST, platz: 'treff', tut: 'macht Pause', wenn: { ereignis: Q('bau') } }, { von: '11:55', weg: true }, { von: '12:45', weg: true }],
  rede: [{ sagt: ['Mahlzeit. Der Sammelplatz ist für Notfälle. Hunger ist einer.', 'Den Berg bauen wir von oben nach unten, sagt der Plan. Wir halten den Plan jetzt andersherum.', 'Der Geysir geht alle vierundzwanzig Sekunden. Wir stellen unsere Uhren danach. Und die Kaffeemaschine.'], wahl: [{ text: 'Mahlzeit' }] }] };
const m2 = k => planVon(P(k)).geschenkt, schenke = k => { P(k).geschenkt = m2(k) + 1; wirke({ einmal: Q('meter'), laune: 5, tagebuch: m2(k) === 1 ? 'Einen Quadratmeter Feld bekommen. Geschenkt. Christian will wissen, ob man darauf bauen darf.' : null, sagt: `${kurz(R(k))} Vorhin war es einer mehr.` }, k); };
const brinkmeier = {
  id: Q('brinkmeier'), name: 'Bauer Brinkmeier', zeigName: true, look: { hemd: '#5E6B3A', hose: '#33405A', haar: '#C9C9C4', hut: 'kappe', kurz: false }, tags: ['gast'],
  tag: [{ von: '05:30', weg: true }, { von: '14:15', ort: WEST, platz: 'treff', tut: 'guckt sich das an' }, { von: '17:15', weg: true }],
  nah: [{ r: 5, sagt: ['Das war mal Gerste.', 'Ich guck nur.'], einmal: 'tag' }],
  rede: [{ sagt: k => (m2(k) ? `Na, meine Quadratmeterleute. ${m2(k) === 1 ? 'Einer ist weg.' : `${m2(k)} sind weg.`} Ich hab noch ein paar.` : 'Brinkmeier. Alles hinter der Schnur ist meins. Was euch fehlt, das habe ich. Ich sag es nur.'), wahl: [
    { text: 'Verkaufen Sie uns das Feld?', sagt: 'Nein. Mein Opa hat Nein gesagt, mein Vater hat Nein gesagt, und die Kuh hat auch noch nie Ja gesagt.' },
    { text: 'Beim Zaun anfassen', wenn: tag('meter'), zeige: 'immer', sperre: 'Für heute steht der Zaun.', chance: { basis: 0.7, zustand: { nass: -0.2 } }, gut: { sagt: 'Der Zaun steht, und er steht einen Meter weiter links als vorher. „Den Streifen könnt ihr haben“, sagt er. Es ist genau ein Quadratmeter.', wirkung: schenke }, schlecht: { sagt: 'Der Pfosten steht. Schief, aber von seinem Land aus gesehen gerade. Morgen noch mal.', wirkung: { ...tag('meter'), laune: 2 } } },
    { text: 'Was sagt die Kuh zum Bau?', sagt: 'Die guckt den ganzen Tag dem Geysir zu. Seitdem gibt sie zwei Liter mehr. Das bleibt unter uns, sonst wollt ihr Prozente.' }, SCHLUSS] }],
};

// ---------- Die Tafeln ----------
const pt = (id, name, rede, mehr = {}) => ({ id: Q(id), name, karte: 'park', at: TAFEL[id].map(v => v - 0.5), zeichen: 'stern', klein: true, r: 3, wenn: STEHT, ohneMerk: true, rede: [rede], ...mehr });
const akt = (art, text, wenn = RUHIG) => ({ text, wenn, zeige: 'immer', sperre: 'Nicht bei Gewitter. Hier ist alles aus Stahl, nass oder beides.', tun: { aktivitaet: Q(art) } });
const punkte = [
  { id: Q('schild'), name: 'Bauschild', karte: 'park', at: [91.5, 331], zeichen: 'stern', r: 3, ohneMerk: true, rede: [{ sagt: k => `„Hier entsteht DIE NATURGEWALT. Fels. Wasser. ${planVon(P(k)).hoehe} Meter.“ Darunter klebt ein Zettel in Handschrift: ${satz(k)}`, wahl: [STECHEN, { text: 'Woher kommt die Zahl?', sagt: k => `Jedes Stück bekommt so viel Platz wie sein Vorbild im Park. Die Achterbahn bekommt den Grundriss vom Sturz der Maschine, von 45 auf ${hoch(k)} Meter vergrößert. Wer größer baut, braucht eben mehr Wiese.` }, { text: 'Zur Bauleitung', wirkung: { flag: { 'ziel-ort': WEST } }, sagt: 'Frau Steinhauer steht am Sammelplatz West, von halb acht bis halb sechs. Den Punkten nach.' }, SCHLUSS] }] },
  { id: Q('buero'), name: 'Modell Phase 2', karte: 'park-gaenge', at: [276.5, 197], zeichen: 'stern', klein: true, r: 3, ohneMerk: true, rede: [MODELL] },
  pt('modell', 'Modell', MODELL),
  pt('ausblick', 'Aussichtsgerüst', { sagt: 'Vier Treppen, neununddreißig Stufen. Oben hängt eine Tafel: Der Plan in wahrer Größe, einmal über die Wiese gelegt.', wahl: [akt('ausblick', 'Hochsteigen'), SCHLUSS] }),
  pt('schlot', 'Launch Tower', { sagt: 'Tafel: „Einstieg im dunklen Schlot. Man hört nur Wasser und einen Geysir. Dann Abschuss, Durchbruch mit Fontäne, kurzer Rundblick, mehrere Schübe.“ Die Probegondel hat fünf Sitze. Ein Bauarbeiter sagt, der Knopf sei nur Deko.', wahl: [akt('schub', 'Einsteigen und warten'), SCHLUSS] }),
  pt('boote', 'Höhlenfahrt', { sagt: k => (k.l.ereignisse.includes(Q('leuchten')) ? 'Das Becken leuchtet. Wo jemand hineinfasst, wird es heller. Es sind Algen. Sie sind beleidigt, das sieht nur so schön aus.' : 'Tafel: „Boote auf einem Fluss unter der Erde, Geysire, Wasserfälle und Wasser, das selbst leuchtet.“ Das Probebecken ist schwarz und ganz still.'), wahl: [
    { text: 'Mit der Hand hineinrühren', wenn: { nicht: { ereignis: Q('leuchten') } }, sagt: k => `Erst nichts. Dann läuft es blaugrün von den Fingern weg, bis an den Rand.${k.l.min < 1050 ? ' Im Hellen ahnt man es. Nach Sonnenuntergang müsst ihr noch mal kommen.' : ' Es sagt keiner etwas. Ein seltenes Tier, dieser Moment.'}`, wirkung: { loese: { [Q('leuchten')]: 90 }, laune: 5, erholung: 5, ...probe('boote') } }, SCHLUSS] }),
  pt('hotel', 'Hotel im Fels', { sagt: 'Tafel: „80 Zimmer, von außen keins. 50 Standardhöhlen zu 160 Euro, 18 Wasserfall-Suiten zu 280, 12 Gipfelzimmer zu 380.“ Dahinter ein aufgeschnittenes Zimmer. Das Bett ist bezogen.', wahl: [
    { text: 'Probeliegen', wenn: tag('liegen'), zeige: 'immer', sperre: 'Das Bett hat jetzt eine Kuhle. Morgen wieder.', sagt: 'Zehn Minuten. Kein Geräusch, außer dem Bagger. Einer schläft mitten im Satz ein. Der Satz war über das Kissen.', wirkung: { ...tag('liegen'), dauert: 10, erholung: 16, ...probe('hotel') } }, { text: 'Wo ist das Fenster?', sagt: 'Nur die zwölf Gipfelzimmer schauen hinaus. Alle anderen sind innen. Dafür kostet das Nichts-Sehen auch nur 160 Euro.' }, SCHLUSS] }),
  pt('felsen', 'Felsenbahn', { sagt: 'Tafel: „Familienbahn durch Spalten und Tunnel, am Wasserfall vorbei.“ Auf dem Probegleis stehen Loren. Der Spalt ist so breit wie die Lore und eine Hand. Die Hand gehört in die Lore.', wahl: [akt('lore', 'Einsteigen, einmal durch den Spalt', null), SCHLUSS] }),
  pt('grotte', 'Restaurant Grotte', { sagt: 'Tafel: „Ein Fluss läuft durch den Raum, die Tische stehen auf Steininseln.“ Der Probetisch steht schon. Zwischen euch und ihm liegen vier nasse Steine.', wahl: [
    { text: 'Über die Steine zum Tisch', wenn: tag('steine'), zeige: 'immer', sperre: 'Einmal am Tag reicht. Die Steine sind noch nass, und ihr auch.', chance: { basis: 0.65, zustand: { nass: -0.15 } }, gut: { sagt: 'Vier Steine, null Verluste. Am Tisch brennt eine Kerze. Man sitzt mitten im Fluss und redet automatisch leiser.', wirkung: { ...tag('steine'), laune: 7, erholung: 5, ...probe('grotte') } }, schlecht: { sagt: 'Der dritte Stein war kein Stein. Es war ein Eimer. Der Kellner müsste hier Schwimmweste tragen, das notiert jemand.', wirkung: { ...tag('steine'), nass: 140, laune: 3, effekt: { art: 'spritzt', gruppe: true }, ...probe('grotte') } } }, SCHLUSS] }),
  pt('plateau', 'Felsplateau', { sagt: k => (k.l.ereignisse.includes(Q('feuer')) ? 'Das Feuer brennt, das Wasser fällt daneben. Es zischt, wenn der Wind dreht. Eure Schuhe dampfen.' : 'Tafel: „Offenes Feuer neben einem zwanzig Meter hohen Wasserfall.“ Der Probewasserfall hat fünf. Holz liegt da, Streichhölzer auch.'), wahl: [
    { text: 'Feuer machen', wenn: { nicht: { ereignis: Q('feuer') } }, sagt: 'Einer pustet, einer schichtet um, einer nimmt einfach das Feuerzeug. Es wird warm, von vorn. Von hinten kommt der Wasserfall.', wirkung: { loese: { [Q('feuer')]: 180 }, laune: 5, ...probe('plateau') } }, { text: 'Trocknen und aufwärmen', wenn: [{ ereignis: Q('feuer') }, tag('warm')], sagt: 'Einmal drehen wie ein Hähnchen. Fertig.', wirkung: { ...tag('warm'), dauert: 15, nass: -400, erholung: 8 } }, SCHLUSS] }),
  pt('hinter', 'Hinter dem Wasserfall', { sagt: k => (hat(k, 'hinter') ? 'Euer Tisch. Das Schild sagt „reserviert“, ohne Namen und ohne Uhrzeit. Vor dem Fenster fällt Wasser.' : k.s.tasche?.[KARTE] ? 'Durch das Wasser schimmert Licht. An der Seite ist ein Spalt, gerade so breit wie jemand, der eingeladen ist.' : 'Tafel: „Nur auf Einladung.“ Mehr steht da nicht. Dahinter ist Licht.'), wahl: [
    { text: 'Mit der Einladung hineingehen', wenn: [{ hat: KARTE }, k => !hat(k, 'hinter')], sagt: 'Fünf Stühle, ein Tisch, eine Lampe. Draußen fällt die Wiese herunter, so sieht es durch das Wasser aus. Unter jedem Teller liegt ein Zettel: „Danke, dass ihr nichts still verkleinert.“', wirkung: { dauert: 25, laune: 14, erholung: 20, flag: Q('tisch'), effekt: { art: 'jubelt', gruppe: true }, tagebuch: 'Hinter dem Wasserfall gegessen, ohne Karte und ohne Rechnung. Es gab Stille mit Beilage.', ...probe('hinter') } },
    { text: 'Kurz hinsetzen', wenn: [k => hat(k, 'hinter'), tag('sitzen')], sagt: 'Man hört nichts. Man hört sogar, wie einer nichts sagt.', wirkung: { ...tag('sitzen'), dauert: 10, erholung: 14, laune: 4 } }, { text: 'Wie kommt man an eine Einladung?', wenn: k => !k.s.tasche?.[KARTE] && !hat(k, 'hinter'), sagt: k => `Man probiert erst alles andere. ${weiter(k)}` }, SCHLUSS] }),
  pt('bahn', 'Hypercoaster', { sagt: k => `Tafel: „${hoch(k)} Meter. Über Gipfel, in Täler, und unten schießt das Wasser hoch, wenn der Zug kommt.“${hoch(k) === KURZ ? ` Die Zahl ist überklebt. Darunter steht ${HOCH}.` : ''} Damit man sich das vorstellen kann, hängt an einer Winde ein roter Ballon. Die Schnur ist genau so lang.`, wahl: [akt('schnur', 'Ballon hochlassen und hinterhersehen'), SCHLUSS] }),
  pt('berg', 'Probeberg', { sagt: k => `Tafel: „Musterstück Fels, Maßstab eins zu eins, wächst täglich.“ ${etage(k)}`, wahl: [{ text: 'Dagegen klopfen', sagt: 'Unten klingt es wie Fels. Weiter oben klingt es wie Phase 2.' }, SCHLUSS] }),
  pt('geysir', 'Geysir', { sagt: 'Tafel: „Alle vierundzwanzig Sekunden.“ Daneben hat jemand mit Filzstift geschrieben: „Stimmt.“', wahl: [{ text: 'Abwarten' }] }),
];

// ---------- Was man ausprobiert ----------
const ende = { schub: k => { aus(); wirke([{ wirkung: { nass: 60, laune: 9, erholung: -4, zaehle: Q('schub') } }, { wirkung: probe('schlot') }, { wenn: { nie: Q('schub') }, wirkung: { nie: Q('schub'), tagebuch: 'Im Probeschacht gesessen. Sechs Sekunden Dunkel, dann stand die Welt unter uns. Der Knopf war keine Deko.' } }], k); wirke({ sagt: 'Wieder unten. Alle nass, einer sagt „noch mal“, keiner will es gewesen sein.' }, k); },
  lore: k => { aus(); wirke([{ wirkung: { laune: 6, zaehle: Q('lore') } }, { wirkung: probe('felsen') }], k); wirke({ sagt: 'Einmal durch und zurück. Der Fels war kalt und sehr nah. Hut ist noch da.' }, k); },
  schnur: k => { aus(); wirke([{ wirkung: { loese: { [Q('ballon')]: 240 }, laune: 6 } }, { wirkung: probe('bahn') }], k); wirke({ sagt: `${hoch(k)} Meter. Die höchste Bahn im Park hat 45. ${kurz(R(k))}` }, k); },
  ausblick: k => { const r = R(k); aus(); wirke([{ wirkung: { laune: 5, zaehle: Q('ausblick') } }, { wenn: { nie: Q('ausblick') }, wirkung: { nie: Q('ausblick'), tagebuch: r.fehlt > 0 ? `Vom Gerüst aus den Plan in wahrer Größe gesehen. Es fehlen ${zahl(r.fehlt)} Quadratmeter. So steht es auch auf dem Schild.` : 'Vom Gerüst aus den Plan in wahrer Größe gesehen. Er passt, weil wir vorher gesagt haben, was wir weglassen.' } }], k); wirke({ sagt: `${kurz(r)} ${r.fehlt > 0 ? 'Am Modell lässt sich etwas in den Berg legen. Wegzaubern lässt es sich nicht.' : 'Und auf dem Schild steht, was es gekostet hat.'}` }, k); } };
const AKT = { schub: ['Probegondel', 'Dunkel. Wasser tropft. Irgendwo unter euch atmet etwas.'], lore: ['Durch den Spalt', 'Hände in die Lore. Kopf auch.'], schnur: ['Hinterhersehen', 'Rot, klein, kleiner. An der Schnur hängen Fähnchen.'], ausblick: ['Ausblick', 'Der Plan liegt in wahrer Größe auf der Wiese. Und daneben.'] };

const planEbenen = (karte, k) => { if (karte !== 'park' || !baut(k?.s)) return []; // vor dem Spatenstich steht nichts auf dem Plan
  const G = grundriss(rechne(k?.s?.pakete?.phase2)), zu = P => [...P, P[0]]; return [{ id: Q('plan'), name: 'Phase 2', farbe: '#F2994A', linien: [zu(UMRISS), ...G.teile.map(t => zu(t.form))], punkte: Object.values(TAFEL) }, ...(G.fehlt ? [{ id: Q('luecke'), name: 'Phase 2: was fehlt', farbe: '#D8443A', linien: [zu(G.fehlt)], punkte: [] }] : [])]; };

// „Man hört“: vor dem Spatenstich das Bauschild und wer darüber etwas weiß, danach das nächste Stück zum Ausprobieren
const gehoert = k => {
  const n = naechste(k), [von, bis] = ['07:30', '17:30'].map(minuten), da = k.l.min < bis && { von, jetzt: k.l.min >= von, wann: '07:30 bis 17:30' };
  if (!baut(k.s)) return da ? [{ id: Q('h-schild'), ort: WEST, ...da, text: `Auf der Westwiese steht ein Bauschild. ${kurz(R(k))} Frau Steinhauer am Sammelplatz weiß, wofür.` }] : [];
  if (!n) return []; if (n[0] === 'hinter' && !k.s.tasche?.[KARTE]) return da ? [{ id: Q('h-karte'), ort: WEST, ...da, text: 'Frau Steinhauer hat etwas für euch. Es hat mit dem Wasserfall zu tun.' }] : [];
  return [{ id: Q('h-probe'), ort: Q(n[0]), von: 0, jetzt: true, wann: '', text: `Baustelle Naturgewalt: ${n[1]} zum Ausprobieren, ${n[2]}.` }];
};
export default {
  id: 'phase2', gehoert, figuren: [steinhauer, kolonne, brinkmeier], punkte, schichten: [schicht], planEbenen,
  aktivitaeten: Object.fromEntries(Object.entries(AKT).map(([a, [name, text]]) => [Q(a), { form: 'dauer', name, text, min: DAUER[a] / 5, sek: DAUER[a], merke: los(a), ende: ende[a], abbruch: aus }])),
  ereignisse: [['bau', 'Baustelle Phase 2'], ['leuchten', 'Das Becken leuchtet'], ['feuer', 'Feuer am Plateau'], ['ballon', 'Ballon über der Westwiese']].map(([id, name]) => ({ id: Q(id), name, still: true, chance: 0, dauer: id === 'bau' ? 1410 : 180 })),
  dinge: { [HELM]: { name: 'Bauhelm', text: 'Gelb. Innen steht „Besuch“. Darunter, durchgestrichen: „Chef“.', stapel: 1, platz: 'kopf', bild: 'park/phase2/d-helm', zeichne: { form: 'kappe', farbe: '#F2C94C' } }, [KARTE]: { name: 'Einladung', text: 'Schweres Papier, ein blauer Tropfen als Siegel. „Hinter dem Wasserfall.“ Kein Datum.', stapel: 1, bild: 'park/phase2/d-einladung' } },
  sammlungen: { [PROBEN]: { name: 'Die Naturgewalt, Probe', text: 'Acht Tafeln auf der Westwiese. Hinter jeder steht ein Stück, das man anfassen darf.', eintraege: LISTE.map(([id, name, wo, text]) => ({ id: Q(`p-${id}`), name, text, hinweis: `Baustelle Phase 2, ${wo}.` })), belohnung: [{ ab: 4, text: 'Halber Berg', wirkung: { sats: 800, laune: 4 } }, { alle: true, text: 'Probegelaufen', wirkung: { sats: 3000, tagebuch: 'Alle acht Stücke der Naturgewalt probiert. Es wird großartig. Es braucht nur mehr Wiese.' } }] } },
  daten: [...LISTE.map(([id]) => probe(id)), { gib: { [HELM]: 1, [KARTE]: 1 } }, { flag: { [FLAGGE]: 'an' } }, { loese: { [Q('leuchten')]: 90, [Q('feuer')]: 180, [Q('ballon')]: 240, [Q('bau')]: 1410 } }],
  on: { minute(k) { const da = baut(k.s), p = P(k); if (da && p.seit == null) p.seit = k.l.tag; if (!da && p.seit != null) { delete p.seit; wirke({ loeseAus: Q('bau') }, k); } if (da && !gilt({ ereignis: Q('bau') }, k)) wirke({ loese: { [Q('bau')]: 1410 } }, k); } }, // auch wenn der Schalter im Leitstand umgelegt wurde
  clean: r => { const p = planVon(r); return { ...(p.hoehe === KURZ && { hoehe: KURZ }), ...(p.berg.length && { berg: p.berg }), ...(p.geschenkt && { geschenkt: p.geschenkt }), ...(Number.isFinite(r?.seit) && { seit: Math.floor(r.seit) }) }; },
};
