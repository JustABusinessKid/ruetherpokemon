// Ibiza-Welt, Paket „ausflug“: Einsteigen, unterwegs, ankommen. Jede Fahrt ist ein Gespräch: Fahrer bzw. Kapitän, eine kleine Szene unterwegs (im Bus manchmal
// der Kontrolleur), dann steht die Gruppe am Ziel. Wer beim Einsteigen im Trupp steht, fährt mit; die anderen bleiben im Hotel (stand daheim, stadt.js).
import * as K from '../kern.js';
import { A, B, FAHRT, HOTEL, HAFEN, STRAFE, mein, karteGilt, taxiPreis, war } from './plan.js';

export const ALBUM = A('album'), S = e => ({ [ALBUM]: A(`s-${e}`) });
const FAHRSCHEIN = A('fahrschein'), TAGESKARTE = A('tageskarte'), FALTPLAN = A('faltplan');
const und = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0] || '');
export const namen = l => und(l.map(K.rufname));
export const DAHEIM_ORT = 'lobby-palace'; // dort warten sie (drinnen: weder Sonne noch Regen), bis die anderen wieder am Hotel sind
const HOTEL_PLATZ = { bus: 'treff', nachtbus: 'treff', boot: 'verkauf', taxi: 'treff' };

// ---------- Ankommen ----------
const ERSTMALS = 'Ibiza-Stadt. Vorn der Hafen, dahinter die Gassen, ganz oben die Burg. Das Bändchen gilt hier nichts: Alles kostet Sats. Den goldenen Spuren nach geht es zum Obelisken am Kai.';
const DA = { bus: 'Endstation Hafen. Der Bus leert sich in eine Richtung: zum Wasser.', boot: 'Angelegt. Der Kapitän wirft das Tau, ohne hinzusehen. Es trifft.', taxi: '„Taxistand. Weiter fahre ich nicht, da wohnen Fußgänger.“', nachtbus: 'Hafen. Um diese Zeit steigt hier keiner aus. Außer euch.' };
const HEIM = { bus: 'Kreisel. Das Hotel hat euch wieder. Ab hier ist alles inklusive, sogar die Luft.', boot: 'Der Strand vom Hotel. Das Boot setzt euch ab, wo die Tretboote wohnen.', taxi: 'Vorfahrt. Der Fahrer redet noch, als die Tür schon zu ist.', nachtbus: 'Kreisel, tief in der Nacht. Der Nachtbus fährt weiter. Er hat noch neun Hotels vor sich.' };
export function ankunft(k) {
  const m = mein(k), f = m.fahrt; if (!f) return;
  delete m.fahrt;
  const P = FAHRT[f.art];
  if (f.nach === 'stadt') {
    const neu = !war(k);
    K.wirke({ dauert: P.min, zaehle: A('hin'), nie: A('war-da'), kennt: [...new Set(Object.values(HAFEN)), 'stadt.obelisk'], sammle: S(f.art), tagebuch: `Mit dem ${P.name} nach Ibiza-Stadt.`, ...(neu && { gib: { [FALTPLAN]: 1 }, flag: { 'ziel-ort': 'stadt.obelisk' } }), sagt: neu ? ERSTMALS : DA[f.art] }, k);
    if (m.daheim) K.wirke({ sammle: S('allein'), sagt: `${namen(m.daheim.wer)} ${m.daheim.wer.length > 1 ? 'bleiben' : 'bleibt'} im Hotel.` }, k);
    K.wirke({ versetze: { ort: HAFEN[f.art], platz: 'treff', sauber: true } }, k);
  } else {
    if (m.daheim) m.daheim.da = true; // am Hotel stehen die Daheimgebliebenen wieder da (stadt.js: heimkehr)
    K.wirke({ dauert: P.min, zaehle: A('zurueck'), sammle: S(f.art), tagebuch: `Mit dem ${P.name} zurück ins Hotel.`, sagt: HEIM[f.art], versetze: { ort: HOTEL[f.art], platz: HOTEL_PLATZ[f.art], sauber: true } }, k);
  }
}
const an = k => ankunft(k);
// Einsteigen: Wer gerade zusammen handelt, fährt; alle anderen (und wer in ohne steht) bleiben im Hotel. Danach die Szene unterwegs
export function einsteigen(k, art, richtung, { schwarz = false, ohne = [] } = {}) {
  const m = mein(k), mit = k.team.filter(w => !ohne.includes(w));
  m.fahrt = { art, nach: richtung === 'hin' ? 'stadt' : 'hotel', schwarz };
  if (richtung === 'hin') { const bleibt = (k.alle?.length ? k.alle : k.team).filter(w => !mit.includes(w)); if (bleibt.length) m.daheim = { wer: bleibt, ort: DAHEIM_ORT, tag: k.l.tag, min: Math.floor(k.l.min) }; else delete m.daheim; }
  K.wirke({ zaehle: A(art), tun: { rede: unterwegs(k, art, richtung, mit) } }, { ...k, team: mit });
}

// ---------- Unterwegs ----------
// Szene: [Text, [[Knopf, Rüther oder null, Wirkung mit sagt], …]]. Eine Option mit Rüther gibt es nur, wenn er mitfährt
const BUS = [
  ['Der Bus fährt los, bevor alle sitzen. Vorn läuft Radio, hinten ein Kind, das jede Haltestelle mitsingt.', [
    ['Mitsingen', null, { laune: 4, sagt: 'Ab der dritten Haltestelle singt der halbe Bus. Der Fahrer macht das Radio lauter.' }],
    ['Aus dem Fenster schauen', null, { erholung: 3, sagt: 'Salinen, Kreisel, Kreisel, Plakat, Kreisel. Dann das Meer.' }],
    ['Hildegard: dem Kind ein Brötchen geben', 'hildegard', { laune: 5, ruf: { familie: 1 }, sagt: 'Hildegard hat ein Brötchen in der Handtasche. Sie hat immer eins in der Handtasche. Das Kind ist still.' }],
    ['Micha: am Radio des Fahrers drehen', 'micha', { laune: 3, sagt: 'Micha dreht am Radio. Jetzt läuft ein Sender aus Algerien. Sehr klar. Der Fahrer lässt ihn.' }]]],
  ['Neben euch sitzt ein Mann mit einem Käfig auf dem Schoß. Im Käfig sitzt ein Huhn. Es schaut euch an.', [
    ['Fragen, wohin das Huhn fährt', null, { laune: 2, kennt: 'stadt.mercat-vell', sagt: '„Zum Mercat Vell“, sagt der Mann. Das Huhn schaut weg.' }],
    ['Das Huhn anstarren', null, { laune: -1, sagt: 'Es gewinnt.' }],
    ['Viktor: die Rechtslage zu Geflügel im Nahverkehr erläutern', 'viktor', { laune: 4, sagt: 'Viktor zitiert eine Beförderungsbedingung. Der Mann löst für das Huhn nach. Das Huhn hat jetzt mehr Fahrschein als mancher hier.' }],
    ['Christian: dem Mann Bitcoin erklären', 'christian', { laune: 3, sagt: 'Bis zum Hafen weiß der Mann, was ein Wallet ist. Das Huhn heißt jetzt Satoshi.' }]]],
  ['Stehplatz. In jeder Kurve hält sich der ganze Bus an derselben Stange fest. An eurer.', [
    ['Festhalten', null, { erholung: -2, sagt: 'Elf Kurven. Ihr habt jetzt einen Unterarm mehr als vorher.' }],
    ['Einer älteren Dame den Halt überlassen', null, { laune: 3, sagt: 'Sie bedankt sich auf Ibizenkisch. Es klingt wie ein Rezept.' }],
    ['Viktor: sitzen wollen', 'viktor', { laune: 2, erholung: 4, sagt: 'Viktor will sitzen. Zwei Leute stehen auf. Er braucht beide Plätze.' }],
    ['Ramona: ausrechnen, was die Fahrt je Kilometer kostet', 'ramona', { laune: 2, sagt: 'Ramona kommt auf vierzehn Sats je Kilometer. Das Taxi kostet das Siebenfache. Sie sagt es laut. Zweimal.' }]]],
  ['Der Bus hält an jedem Hotel der Küste. Überall steigt jemand mit Strohhut ein. Es riecht jetzt nach Sonnencreme, Stufe fünfzig.', [
    ['Hüte zählen', null, { laune: 2, sagt: 'Neunzehn Strohhüte, eine Kappe. Die Kappe wirkt einsam.' }],
    ['Die Augen zumachen', null, { erholung: 4, sagt: 'Kurz weg. Beim Aufwachen lehnt ein fremder Strohhut an eurer Schulter.' }],
    ['Hildegard: fragen, ob alle eingecremt sind', 'hildegard', { laune: 3, ruf: { familie: 1 }, sagt: 'Hildegard cremt einem Fremden den Nacken ein. Er wehrt sich nicht. Keiner wehrt sich.' }],
    ['Christian: den Sitznachbarn nach seiner Rendite fragen', 'christian', { laune: 2, sagt: 'Der Nachbar hat ein Sparbuch. Christian schweigt lange. Dann sagt er: „Plus 70 Prozent. Nur zum Vergleich.“' }]]],
];
const EINFAHRT = [
  'Das Boot schaukelt aus der Bucht. Nach zwanzig Minuten dreht es um die Mole: links das Leuchtfeuer, rechts die Yachten, darüber Dalt Vila mit der Kathedrale ganz oben.',
  'Draußen ist das Meer dunkelblau und will nichts von euch. Dann kommt die Mole, dahinter der Hafen: Masten, Fähren, und über allem die Mauern der Altstadt.',
  'Gischt, Diesel, ein Hund am Bug. Hinter der Mole wird das Wasser glatt. Die Stadt steigt vom Kai bis zur Burg, als hätte sie jemand gestapelt.'];
const BOOT = [
  ['An die Reling', null, { erholung: 5, laune: 3, nass: 8, sammle: S('einfahrt'), sagt: 'Die Hafeneinfahrt von vorn. Eine Welle kommt auch von vorn.' }],
  ['Die Stadt fotografieren', null, { laune: 4, sammle: S('einfahrt'), effekt: { art: 'blitzt', gruppe: true }, sagt: 'Klick. Die Burg ist drauf. Ein Daumen auch.' }],
  ['Hildegard: die Möwen füttern', 'hildegard', { laune: 5, sammle: S('einfahrt'), sagt: 'Hildegard füttert eine Möwe. Dann elf. Das Boot läuft mit Geleit in den Hafen ein.' }],
  ['Christian: die Yachten in Sats schätzen', 'christian', { laune: 3, sammle: S('einfahrt'), sagt: 'Christian schätzt die größte Yacht auf vier Milliarden Sats. „Der Besitzer hat zu früh verkauft. Sonst wäre sie größer.“' }],
  ['Micha: dem Motor zuhören', 'micha', { laune: 3, sammle: S('einfahrt'), sagt: 'Micha sagt, der dritte Zylinder läuft unrund. Der Kapitän sagt, das Boot hat zwei. Beide haben recht.' }],
  ['Ramona: nachrechnen, was eine Minute Boot kostet', 'ramona', { laune: 2, sammle: S('einfahrt'), sagt: 'Knapp dreizehn Sats die Minute. Ramona schaut ab jetzt auf die Uhr. Die Einfahrt sieht sie trotzdem.' }]];
const TAXI = [
  ['„Ich fahre seit dreißig Jahren. Früher war hier nichts. Jetzt ist hier alles, und es gehört einem Engländer.“', 'stadt.vara-de-rey', 'Am Passeig de Vara de Rey könne man sitzen, sagt er. Das habe sich in dreißig Jahren nicht geändert.'],
  ['„Das Hotel? Schön. Ich war nie drin. Ich fahre die Leute nur weg davon. Die wollen alle zum Hafen und dann wieder zurück.“', 'stadt.mercat-vell', 'Am Mercat Vell gebe es Obst, das nach Obst schmeckt. Er sagt es wie eine Warnung.'],
  ['„Mein Schwager hat ein Boot. Kein großes. Aber er redet darüber wie über ein großes.“', 'stadt.kai-west', 'Am Westkai liegen die Boote, über die keiner reden muss, sagt er.'],
  ['„Oben, die Burg: Da gehen Sie zu Fuß. Ich fahre da nicht hoch. Da ist mein Vater mal stecken geblieben. Mit einem Esel.“', 'stadt.portal-taules', 'Durch das Portal de ses Taules, dann immer bergauf. Der Esel habe es auch geschafft. Am Ende.'],
  ['„Kennen Sie den mit dem Touristen und dem Kreisel?“ Er erzählt ihn. Er hat sieben Kreisel lang Zeit.', 'stadt.placa-parc', 'Der Witz endet auf der Plaça del Parc. Da gebe es Schatten, sagt er, und das sei die Pointe.']];
const TAXI_WAHL = (tipp, satz) => [
  ['Zuhören', null, { laune: 2, kennt: tipp, sagt: satz }],
  ['Trinkgeld geben (100 Sats)', null, { sats: -100, flag: { [A('taxi-stamm')]: true }, laune: 2, kennt: tipp, sagt: `${satz} Für das Trinkgeld nickt er. Beim nächsten Mal kennt er euch: 150 Sats weniger.` }],
  ['Christian: „Nehmen Sie auch Bitcoin?“', 'christian', { laune: 3, sagt: '„Ich nehme alles, was man falten kann.“ Christian erklärt bis zum Ziel, warum man Bitcoin nicht falten muss.' }],
  ['Viktor: sich nach hinten setzen und nichts sagen', 'viktor', { erholung: 5, sagt: 'Viktor sitzt. Das Taxi liegt hinten tiefer. Der Fahrer redet einfach in den Rückspiegel.' }]];
const ZURUECK = {
  bus: [['Der Bus zurück ist stiller. Tüten rascheln, einer schläft mit offenem Mund an der Scheibe.', [
    ['Die Beute des Tages durchsehen', null, { laune: 3, sagt: 'In den Taschen ist mehr als heute Morgen. Auf dem Konto weniger. So war das gedacht.' }],
    ['Dösen', null, { erholung: 5, sagt: 'Kreisel um Kreisel. Dann die Lichter vom Hotel.' }],
    ['Hildegard: nachzählen, ob alle da sind', 'hildegard', { laune: 2, ruf: { familie: 1 }, sagt: 'Hildegard zählt durch. Zweimal. Beim zweiten Mal zählt sie den Fahrer mit.' }],
    ['Christian: ausrechnen, was der Tag gekostet hat', 'christian', { laune: -1, sagt: 'Christian rechnet den Tag in Sats um. Dann in das, was die Sats in zehn Jahren wert sind. Dann sagt er nichts mehr.' }]]]],
  boot: [['Das Boot zurück fährt in die tiefe Sonne. Die Stadt wird hinter euch kleiner, die Burg zuletzt.', [
    ['Zurückschauen', null, { erholung: 5, laune: 3, sagt: 'Erst verschwinden die Yachten, dann die Gassen, dann die Mauern. Die Kathedrale bleibt noch eine Weile.' }],
    ['Nach vorn schauen', null, { laune: 2, nass: 6, sagt: 'Vorn kommt der Strand vom Hotel. Und eine Welle.' }],
    ['Viktor: mitten im Boot sitzen bleiben', 'viktor', { laune: 1, sagt: 'Viktor sitzt genau in der Mitte. Dort ist am wenigsten Meer.' }]]]],
  taxi: [['Der Fahrer zurück ist ein anderer. Er redet genauso.', [
    ['Zuhören', null, { laune: 2, sagt: '„Das Hotel? Da war ich nie drin.“ Das sagen sie alle.' }],
    ['Schlafen', null, { erholung: 4, sagt: 'Zwölf Minuten Schlaf. Es fühlt sich an wie elf.' }],
    ['Hildegard: fragen, ob er was gegessen hat', 'hildegard', { laune: 3, sagt: 'Er hat nichts gegessen. Hildegard findet ein Brötchen. Er fährt den Rest einhändig.' }]]]],
  nachtbus: [['Der Nachtbus hält an elf Hotels. An jedem steigt einer aus, der es für seins hält.', [
    ['Wach bleiben', null, { erholung: -3, sagt: 'Ihr zählt die Hotels mit. Eures ist das zwölfte.' }],
    ['Schlafen', null, { erholung: 4, sagt: 'Der Fahrer weckt euch mit der Hupe. Er macht das gern.' }],
    ['Micha: dem Fahrer das Fernlicht erklären', 'micha', { laune: 3, sagt: 'Micha findet den Schalter. Zum ersten Mal seit Jahren sieht der Fahrer die Straße. Er ist nicht sicher, ob er das mag.' }]]]],
};
const wahl = l => l.map(([text, wer, w]) => ({ text, ...(wer && { wenn: { team: wer } }), ...(w.sats < 0 && { kostet: { sats: -w.sats }, pleite: 'So viel ist gerade nicht da.' }), wirkung: [(({ sats, ...x }) => x)(w), an] }));

// Der Kontrolleur (nur im Bus, etwa jede dritte Fahrt). Mit Fahrschein ein Stempel, ohne: zahlen, reden oder auffliegen
const strafe = (k, mal = 1) => K.wirke({ sats: -Math.min(STRAFE * mal, k.env?.sats?.get?.() ?? 0), tat: { was: 'Beim Schwarzfahren erwischt', schwere: 6, zeuge: true }, laune: -4, tagebuch: 'Im Bus ohne Fahrschein erwischt. Mit Durchschlag.' }, k);
const KONTROLLE_OK = { sagt: 'Zwei Haltestellen später steigt ein Mann mit Weste und Klemmbrett zu. „Die Fahrscheine, bitte.“ Der Bus wird sehr still.', wahl: [
  { text: 'Vorzeigen', wirkung: [{ laune: 2, sammle: S('kontrolle'), sagt: 'Er knipst ein Loch hinein, das es nicht gebraucht hätte. „Gute Fahrt.“ Drei Reihen weiter schaut einer sehr genau aus dem Fenster.' }, an] }] };
const KONTROLLE_SCHWARZ = { sagt: 'Zwei Haltestellen später steigt ein Mann mit Weste und Klemmbrett zu. „Die Fahrscheine, bitte.“ Ihr habt keinen. Er kommt von vorn. Die hintere Tür ist zu.', wahl: [
  { text: `Zahlen (${STRAFE} Sats)`, kostet: { sats: STRAFE }, pleite: 'So viel ist nicht da. Er zückt den Stift.', wirkung: [{ laune: -4, tagebuch: 'Erhöhtes Beförderungsentgelt gezahlt. Die Quittung war länger als der Fahrschein.', sagt: 'Erhöhtes Beförderungsentgelt. Die Quittung ist länger, als es der Fahrschein gewesen wäre.' }, an] },
  { text: 'Ausrede: „Der Automat war kaputt.“', chance: { kunst: 'bluff', basis: 0.35, zustand: { betrunken: -0.15 } },
    gut: { wirkung: [{ laune: 4, sammle: S('schwarz'), sagt: 'Der Automat ist wirklich kaputt. Seit 2019. Der Kontrolleur nickt müde und geht weiter.' }, an] },
    schlecht: { wirkung: [{ sagt: '„Im Bus gibt es keinen Automaten.“ Er schreibt eure Namen auf. Mit Durchschlag.' }, k => strafe(k), an] } },
  { text: 'Viktor: „Nach den Beförderungsbedingungen …“', wenn: { team: 'viktor' }, chance: { basis: 0.5, zustand: { betrunken: -0.2 } },
    gut: { wirkung: [{ laune: 5, sammle: S('schwarz'), sagt: 'Viktor redet vier Minuten. Der Kontrolleur steigt freiwillig aus. An keiner Haltestelle.' }, an] },
    schlecht: { wirkung: [{ sagt: 'Viktor zitiert den falschen Absatz. Es war der mit dem doppelten Entgelt.' }, k => strafe(k, 2), an] } },
  { text: 'Hildegard: ihm einen Keks anbieten', wenn: { team: 'hildegard' }, chance: { basis: 0.4, ruf: { familie: 0.01 } },
    gut: { wirkung: [{ laune: 4, sammle: S('schwarz'), sagt: 'Er nimmt den Keks. Dann noch einen. Mit vollem Mund kontrolliert man nicht.' }, an] },
    schlecht: { wirkung: [{ sagt: '„Bestechung mit Gebäck.“ Er schreibt es wörtlich auf. Den Keks isst er trotzdem.' }, k => strafe(k), an] } },
  { text: 'Christian: in Sats zahlen wollen', wenn: { team: 'christian' }, kostet: { sats: STRAFE }, pleite: 'Christian hat gerade „keine Liquidität“.', wirkung: [{ laune: -2, sagt: `Christian zahlt ${STRAFE} Sats und nennt es „Lehrgeld für ihn“. Der Kontrolleur weiß nicht, wer hier wen belehrt hat.` }, an] }] };

export function unterwegs(k, art, richtung, mit = k.team) {
  const m = mein(k), bild = B(art === 'nachtbus' ? 'bus' : art), name = { bus: 'Im Bus', nachtbus: 'Im Nachtbus', boot: 'Auf dem Boot', taxi: 'Im Taxi' }[art], pick = l => l[Math.floor(k.rng() * l.length) % l.length];
  let n;
  if (art === 'bus' && k.rng() < 0.34) n = m.fahrt?.schwarz ? KONTROLLE_SCHWARZ : KONTROLLE_OK;
  else if (richtung !== 'hin' || art === 'nachtbus') { const [sagt, l] = pick(ZURUECK[art]); n = { sagt, wahl: wahl(l) }; }
  else if (art === 'bus') { const [sagt, l] = pick(BUS); n = { sagt, wahl: wahl(l) }; }
  else if (art === 'boot') n = { sagt: pick(EINFAHRT), wahl: wahl(BOOT) };
  else { const [sagt, tipp, satz] = pick(TAXI); n = { sagt, wahl: wahl(TAXI_WAHL(tipp, satz)) }; }
  if (m.fahrt?.schwarz && n !== KONTROLLE_SCHWARZ) n = { ...n, wahl: n.wahl.map(o => ({ ...o, wirkung: [{ sammle: S('schwarz') }, ...o.wirkung] })) }; // ohne Fahrschein durchgekommen
  return { id: A(`fahrt-${art}`), name, bild, ohneMerk: true, rede: [n] };
}

// ---------- Fahrer, Kapitän, Taxi: einsteigen ----------
const los = (art, richtung, x) => k => einsteigen(k, art, richtung, x);
export const fahrer = richtung => ({ id: A(`fahrer-${richtung}`), name: 'Busfahrer', bild: B('fahrer'), ohneMerk: true, rede: [{ id: 'fs',
  sagt: k => `${K.gilt({ zustand: 'nass' }, k) ? '„Tropfnass? Dann Stehplatz.“ ' : ''}„${richtung === 'hin' ? 'Stadt' : 'Hotel'}? Fahrschein.“ Der Fahrer schaut dabei auf die Straße. Der Bus steht.`, wahl: [
    { text: 'Fahrschein abgeben', wenn: { hat: FAHRSCHEIN }, kostet: { [FAHRSCHEIN]: 1 }, wirkung: los('bus', richtung) },
    { text: 'Tageskarte zeigen', wenn: karteGilt, wirkung: los('bus', richtung) },
    { text: 'Tageskarte von gestern zeigen', wenn: k => K.hat(k.s, TAGESKARTE) > 0 && !karteGilt(k), sagt: '„Die ist von gestern.“ Er sagt es, ohne hinzusehen. Er riecht das.', weiter: 'fs' },
    { text: `Beim Fahrer lösen (${FAHRT.bus.beimFahrer} Sats)`, wenn: k => !K.hat(k.s, FAHRSCHEIN) && !karteGilt(k), kostet: { sats: FAHRT.bus.beimFahrer }, pleite: 'Dafür reicht es nicht. Der Fahrer zeigt nach hinten: Da ist die Tür.', wirkung: los('bus', richtung) },
    { text: 'Hinten einsteigen, ohne Fahrschein', wirkung: [{ tat: { was: 'Schwarzgefahren', schwere: 5, zeuge: false } }, los('bus', richtung, { schwarz: true })] },
    { text: 'Hildegard: „Der Junge fährt noch umsonst.“', wenn: [{ team: 'hildegard' }, k => k.team.length > 1], chance: { basis: 0.45, ruf: { familie: 0.01 } },
      gut: { wirkung: [{ laune: 3, sagt: 'Der Fahrer schaut den Jungen an. Der Junge hat Bartschatten. Der Fahrer winkt durch. Mit Hildegard diskutiert man nicht.' }, los('bus', richtung)] },
      schlecht: { sagt: '„Der Junge ist über vierzig.“ Hildegard: „Für mich nicht.“ Es hilft nichts.', weiter: 'fs' } },
    { text: 'Doch nicht' }] }] });
// Viktor meidet alles mit Wasser: Aufs Boot kommt er nur überredet, sonst bleibt er am Strand zurück (und damit im Hotel)
const VIKTOR_BOOT = { text: 'Viktor überreden: „Das Boot hat eine Mitte.“', wenn: { team: 'viktor' }, chance: { kunst: 'mitleid', basis: 0.4 } };
export const bootWahl = (richtung, weiter) => {
  const preis = FAHRT.boot.preis, zahlt = { kostet: { sats: preis }, pleite: 'Der Kapitän rechnet nicht in Raten.' };
  return richtung === 'hin' ? [
    { text: `An Bord gehen (${preis} Sats)`, wenn: { nicht: { team: 'viktor' } }, ...zahlt, wirkung: los('boot', richtung) },
    { ...VIKTOR_BOOT, ...zahlt, gut: { wirkung: [{ sagt: 'Viktor geht an Bord wie auf ein Urteil zu. Er setzt sich genau in die Mitte und hält sich am Boot fest. Am ganzen Boot.' }, los('boot', richtung)] },
      schlecht: { sagt: '„Ich habe ein Verhältnis zu Wasser. Es ist geklärt.“ Viktor bleibt stehen. Das Geld ist trotzdem weg: Der Kapitän hat schon abgerissen.', weiter } },
    { text: `Ohne Viktor an Bord gehen (${preis} Sats)`, wenn: [{ team: 'viktor' }, k => k.team.length > 1], ...zahlt, wirkung: [{ sagt: 'Viktor winkt vom Strand. Nicht traurig.' }, los('boot', richtung, { ohne: ['viktor'] })] },
    { text: 'Doch nicht' }] : [
    { text: `An Bord gehen (${preis} Sats)`, ...zahlt, wirkung: [{ wenn: { team: 'viktor' }, wirkung: { sagt: 'Viktor steigt ein, weil die Alternative Schwimmen wäre.' } }, los('boot', richtung)] },
    { text: 'Doch nicht' }];
};
export const taxiWahl = (richtung, weiter) => [
  { text: k => `Einsteigen (${taxiPreis(k)} Sats)`, wenn: k => K.gilt({ sats: taxiPreis(k) }, k), zeige: 'immer', sperre: 'So viel ist gerade nicht da. Das Taxameter läuft trotzdem schon.', wirkung: [k => K.wirke({ sats: -taxiPreis(k) }, k), los('taxi', richtung)] },
  { text: 'Hildegard: handeln', wenn: [{ team: 'hildegard' }, k => K.gilt({ sats: taxiPreis(k) - 250 }, k)], chance: { kunst: 'handeln', basis: 0.5 },
    gut: { wirkung: [k => K.wirke({ sats: -(taxiPreis(k) - 250), laune: 3, sagt: 'Hildegard nennt eine Zahl. Der Fahrer lacht. Hildegard nicht. Es werden 250 Sats weniger.' }, k), los('taxi', richtung)] },
    schlecht: { sagt: '„Für den Preis fahre ich Sie bis zur Schranke.“', weiter } },
  { text: 'Doch nicht' }];
export { FAHRSCHEIN, TAGESKARTE, FALTPLAN };
