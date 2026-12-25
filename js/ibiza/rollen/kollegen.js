// Ibiza-Welt, Paket „rollen“: die Echten. Wer die Arbeit wirklich macht, merkt es als Erster. Mancher lässt sich etwas erzählen, mancher will einen
// Gefallen und hält dann dicht (deckt: rettet einmal vor dem Auffliegen, stellt sich vorher einmal am Tag dazu), und wer schlecht über euch denkt, verpfeift
// euch. Dazu die eigene Familie: Sie erkennt jeden, in jeder Verkleidung, und sagt es laut.
import { wirke, rufname } from '../kern.js';
import { auftritt } from '../weltlauf/hilfe.js';
import { R, B, P, ROLLEN, ALLE, aktiv, glaube, satz, folge, setzeFolge, gedeckt } from './rolle.js';
import { antworte } from './anliegen.js';

// [Rolle, wer, ruft, fragt, Ausrede, geht gut, geht schief, Gefallen (Knopf, Minuten, Dosenbier, danach), hält dicht mit, verpfeift mit]
const KOLLEGEN = [
  ['koch', { figur: 'entdecken-carmen' }, 'Wer trägt da MEINE Mütze?', 'Doña Carmen legt das Messer hin. Sehr langsam. Sehr parallel zum Brett. „Ich kenne jeden Koch in diesem Haus. Ich habe jeden angeschrien. Dich nicht.“',
    '„Die Zentrale schickt mich. Vertretung.“', '„Die Zentrale.“ Sie schnaubt. „Dann rühr. Und fass die Paella nicht an.“', '„Ich BIN die Zentrale.“',
    ['Einen Sack Kartoffeln schälen', 30, 0, 'Sie nimmt eine Kartoffel und hält sie ins Licht. „Dünn geschält. Du bist kein Koch. Aber du bist kein Dummkopf.“'], 'Der gehört zu mir. Weitermachen.', 'Das ist KEIN Koch! Das ist ein Gast mit Hut!'],
  ['koch', { figur: 'gastro-ober' }, 'Sie sind neu in der Küche?', 'Der Kellner hat ein Tablett auf der einen Hand und einen Verdacht auf der anderen. „Der Dienstplan sagt: heute kein Neuer.“',
    '„Der Dienstplan ist auch neu.“', 'Das leuchtet ihm ein. Es ist der dritte diese Woche.', 'Er holt den Dienstplan. Er ist alt. Er ist laminiert.',
    ['Zwei Tische abräumen', 20, 0, 'Kein Glas zerbrochen. „Ich habe nichts gesehen“, sagt er. „Und Sie waren sehr gut.“'], 'Der Koch? Den kenn ich. Alles gut.', 'Fragen Sie den mal nach dem Dienstplan!'],
  ['bademeister', { figur: 'strand-retter' }, 'Moment. ICH bin hier die Aufsicht.', 'Marlon steigt vom Turm. Er braucht dafür elf Sprossen, und bei jeder sieht er {n} an. „Zwei Pfeifen. Ein Strand. Das gibt Streit.“',
    '„Ich bin für das flache Wasser.“', '„Endlich. Da ist es am schlimmsten.“', '„Hier gibt es kein flaches Wasser.“ Hinter ihm steht ein Kind bis zu den Knien drin.',
    ['Ein Dosenbier für nach dem Dienst', 0, 1, 'Er stellt es in den Schatten. „Für nach dem Dienst“, sagt er und sieht auf die Uhr. Lange.'], 'Der ist von uns. Der pfeift nur anders.', 'Der hat gar keinen Schwimmschein!'],
  ['bademeister', { tags: ['poolboy'] }, 'Seit wann haben wir zwei Bademeister?', 'Der Poolboy hält den Kescher wie ein Fragezeichen. „Und wer von euch wischt die Liegen?“',
    '„Der andere.“', 'Er nickt. Das sagt der andere auch immer.', '„Es gibt keinen anderen.“ Der Kescher tropft.',
    ['Zwanzig Liegen abwischen', 25, 0, 'Zwanzig Liegen. Auf neunzehn liegen sofort wieder Handtücher. „Du bist einer von uns“, sagt er.'], 'Lasst ihn, der wischt mit!', 'Der wischt NIE! Der ist nicht echt!'],
  ['arzt', { figur: 'rollen-vidal' }, 'Interessant. Ein Kollege?', 'Doctora Vidal ist die Hotelärztin. Sie hat den gleichen Kittel, nur mit Namen. „Welche Klinik, Herr Kollege?“',
    '„Die mit dem langen Flur.“', 'Sie lacht. „Die kenne ich. Da habe ich auch gelernt.“', '„Die gibt es nicht.“ – „Der Flur war sehr lang.“ – „Trotzdem.“',
    ['Das Wartezimmer sortieren', 30, 0, 'Die Zeitschriften liegen jetzt nach Jahrgang. Die neueste ist von 2009. „Nehmen Sie die Leichten“, sagt sie. „Sonnenbrand, Heimweh, Muschel im Schuh. Alles andere zu mir.“'], 'Den Kollegen habe ich selbst eingearbeitet.', 'Dieser Mann ist kein Arzt. Er ist Urlauber.'],
  ['animateur', { figur: 'gaeste-animateur' }, 'Hey! Das ist MEIN Lächeln!', 'Paco mustert das Shirt. Dann das Gesicht darüber. „Du lächelst falsch. Man muss es in den Knien spüren.“',
    '„Ich bin die Verstärkung.“', 'Ihm kommen die Tränen. „Seit Mai“, sagt er. „Seit MAI.“', '„Verstärkung meldet sich mit dem Tanz an.“ Du hast nicht getanzt.',
    ['Die Gästegymnastik übernehmen', 30, 0, 'Er sitzt zum ersten Mal seit Mai. Er weiß nicht, wohin mit den Händen. „Du bist mein Bruder“, sagt er.'], 'Das ist mein Bruder! Von der anderen Seite!', 'Der kann nicht mal Limbo!'],
];
const boese = k => (k.s.ruf.personal || 0) <= -12; // so wenig hält das Personal von euch: Dann hilft auch kein Gefallen
const kennt = i => `kollege-${i}`, name = (k, r) => rufname(aktiv(k, r) || k.s.wer);
const decken = (k, r, i, danach) => { P(k).deckt[r] = i + 1; setzeFolge(k, kennt(i), 'dicht'); glaube(k, r, 10, `Einmal dicht hält jetzt ${gedeckt(k, r)}.`); wirke({ ruf: { personal: 2 }, zaehle: R('gedeckt') }, k); };
const verpfeifen = (k, r, i, text) => { setzeFolge(k, kennt(i), 'petzt'); glaube(k, r, -25, text); };
const rede = ([r, , , fragt, ausrede, gut, schlecht, [was, dauert, bier, danach], , petzt], i) => [
  { sagt: k => fragt.replace('{n}', name(k, r)), wahl: [
    { text: ausrede, wirkung: k => { setzeFolge(k, kennt(i), 'glaubt'); k.zt = antworte(k, r, 0.5, [gut, 8], [schlecht, -12]); }, sagt: k => k.zt },
    { text: 'Leise die Wahrheit sagen', sagt: k => (boese(k) ? '„Urlauber also.“ Kurze Pause. „Und ausgerechnet ihr.“' : '„Urlauber also.“ Lange Pause. „Freiwillig?“ Noch längere Pause. „Gut. Ich sage nichts. Aber es kostet einen Gefallen.“'), weiter: 'gefallen' },
    { text: 'Umdrehen und weggehen', sagt: 'Ein Blick folgt euch. Er hat Zeit.', wirkung: k => { setzeFolge(k, kennt(i), 'ahnt'); glaube(k, r, -6); } }] },
  { id: 'gefallen', nur: true, sagt: k => (boese(k) ? 'Beim Personal habt ihr gerade keinen guten Ruf. Da hilft kein Gefallen. Da hilft höchstens Tempo.' : `Der Gefallen: ${was}${dauert ? ` (${dauert} Minuten)` : ''}. Dafür wird einmal weggesehen, wenn es eng wird.`), wahl: [
    { text: was, wenn: k => !boese(k), ...(dauert && { dauert }), ...(bier && { kostet: { dosenbier: bier }, zeige: 'immer', pleite: 'Dafür braucht es ein Dosenbier.' }), sagt: danach, wirkung: k => decken(k, r, i) },
    { text: 'Jetzt nicht', wenn: k => !boese(k), sagt: '„Dann weiß ich von nichts. Bis morgen.“', wirkung: k => setzeFolge(k, kennt(i), 'ahnt') },
    { text: 'Schnell weiterarbeiten', wenn: boese, sagt: `„${petzt}“ Das war laut.`, wirkung: k => verpfeifen(k, r, i, 'Verpfiffen.') }] }];
const heuteKollege = (k, r, i) => !!aktiv(k, r) && !P(k).deckt[r] && !folge(k, kennt(i), null, 0, 0) && P(k).g[r] != null;
export const wachen = KOLLEGEN.map((K, i) => ({ id: R(`kollege-${i}`), nebenbei: true, name: ROLLEN[K[0]].name, ...K[1], r: 5, frist: 1.5, pause: 60, ruft: K[2], wenn: k => heuteKollege(k, K[0], i), folge: { rede: rede(K, i) } }));

// Von sich aus: Wer dichthält, stellt sich dazu, wenn es wackelt. Wer etwas ahnt und euch nicht mag, ruft es über den Platz
const einmalAmTag = (k, key) => !P(k).e[key], hak = (k, key) => { P(k).e[key] = 1; };
const vonSelbst = ([r, , , , , , , , dicht, petzt], i) => ({ nah: [
  { r: 6, einmal: 'tag', wenn: k => !!aktiv(k, r) && !!P(k).deckt[r] && (P(k).g[r] ?? 99) < 55 && einmalAmTag(k, `hilft-${r}`), sagt: dicht, wirkung: k => { hak(k, `hilft-${r}`); glaube(k, r, 12, 'Jemand vom Haus stellt sich dazu.'); } },
  { r: 5, einmal: 'tag', wenn: k => !!aktiv(k, r) && boese(k) && folge(k, kennt(i), 'ahnt', 0, 3) && einmalAmTag(k, `petzt-${r}`), sagt: petzt, wirkung: k => { hak(k, `petzt-${r}`); verpfeifen(k, r, i, 'Jemand ruft es über den Platz.'); } },
  { r: 4, einmal: 'tag', wenn: k => folge(k, kennt(i), 'dicht', 1, 2) && !aktiv(k, r), sagt: 'Heute frei? Ich hab dich gestern noch gedeckt.' }] });

// ---------- Die eigene Familie und die Nachbarn ----------
const RUFT = {
  koch: ['Seit wann kannst du kochen?', 'Setz das ab, das ist nicht deine!'], bademeister: ['Du kannst doch gar nicht pfeifen!', 'Was hast du da an? Ist das Rot?'], arzt: ['Was hast du da an? Bist du krank?', 'Doktor? Du? Seit wann?'],
  animateur: ['Was hast du da an? Mach das aus!', 'Man hört dich bis zum Zimmer!'], inspektor: ['Was schreibst du denn da auf?', 'Was hast du da an … in der Hand?'],
};
const ruhig = k => folge(k, 'familie', 'spielt-mit', 0, 2), spieler = (k, r) => aktiv(k, r);
const FAMILIE = ALLE.flatMap(r => RUFT[r].map((t, i) => ({ r: 4, einmal: 'tag', wenn: k => !!spieler(k, r) && !ruhig(k) && (P(k).e.familie || 0) < 2 && (P(k).e.familie || 0) === i, sagt: k => `${name(k, r)}! ${t}`, wirkung: k => { P(k).e.familie = (P(k).e.familie || 0) + 1; glaube(k, r, -8, 'Die Leute drehen sich um: Die eigene Familie steht daneben.'); } })));
const rolleVon = k => ALLE.find(r => aktiv(k, r));
const FAMILIENWAHL = [
  { text: '„Sie müssen mich verwechseln.“', wenn: k => !!rolleVon(k) && !ruhig(k) && !P(k).e.verwechselt, wirkung: k => { P(k).e.verwechselt = 1; k.zt = antworte(k, rolleVon(k), 0.55, ['Kurze Pause. „Verzeihung. Sie sehen jemandem ähnlich, der auch nie zuhört.“', 9], ['„Verwechseln? Ich kenne dieses T-Shirt. Ich habe es GEWASCHEN.“', -7]); }, sagt: k => k.zt },
  { text: '„Spiel bitte mit.“ (kostet ein Dosenbier)', wenn: k => !!rolleVon(k) && !ruhig(k), kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Ohne Dosenbier spielt hier keiner mit.', sagt: '„Na gut.“ Und dann, viel zu laut: „VIELEN DANK, HERR FACHMANN!“ Drei Tage lang verrät euch keiner aus der Familie.', wirkung: k => { setzeFolge(k, 'familie', 'spielt-mit'); glaube(k, rolleVon(k), 6); } },
];
const KRAEMERS = { tags: ['kraemer'], nah: [
  { r: 4, einmal: 'tag', wenn: k => !!spieler(k, 'arzt') && !P(k).e.kraemer, sagt: 'Ein Kollege! Na ja. Fast. Ich bin Apotheke.', wirkung: k => { P(k).e.kraemer = 1; glaube(k, 'arzt', 6, 'Ein Apotheker grüßt fachlich.'); } },
  ...['koch', 'bademeister', 'animateur'].map(r => ({ r: 4, einmal: 'tag', wenn: k => !!spieler(k, r) && !P(k).e.kraemer, sagt: k => `Ach, ${name(k, r)}. Arbeitet ihr jetzt hier? Tapfer.`, wirkung: k => { P(k).e.kraemer = 1; glaube(k, r, -4, 'Die Nachbarn erkennen euch.'); } })) ] };

export const anhang = [...KOLLEGEN.map((K, i) => ({ ...K[1], ...vonSelbst(K, i) })), { tags: ['familie'], nah: FAMILIE, wahl: FAMILIENWAHL }, KRAEMERS];

// ---------- Die echte Ärztin ----------
export const figuren = [{ id: R('vidal'), name: 'Doctora Vidal', bild: B('g-vidal'), zeigName: true, tags: ['personal'],
  tag: auftritt({ von: '08:30', ort: 'spa.empfang', tut: 'hat Sprechstunde' }, { von: '12:00', ort: 'personal.personalraum', tut: 'isst im Stehen' }, { von: '13:00', runde: ['pool-palace', 'platz-lobby-west', 'pool-ovalada'], takt: 30, tut: 'macht ihre Runde' }, { von: '17:00', ort: 'lobby-palace.sitzgruppe', tut: 'hat Abendsprechstunde' }, { von: '20:00', weg: true }),
  plausch: [['Wieder ein Sonnenbrand?', 'Wieder derselbe Mann.'], ['Wer hat dem Herrn den ganzen Kopf verbunden?', 'Ein Kollege. Sagt er.']],
  nah: [{ r: 4, einmal: 'tag', wenn: k => folge(k, 'mumie', null, 0, 2), sagt: 'Wer verbindet einen Zeh bis zum Scheitel?' }, { r: 4, einmal: 'tag', wenn: k => folge(k, 'quark', null, 0, 2), sagt: 'Quark. Auf den KOPF. Wer verschreibt das?' }],
  rede: [{ sagt: 'Doctora Vidal ist die Hotelärztin. Seit neunzehn Sommern. „Sonnenbrand, Seeigel, Sangría“, sagt sie. „Mehr ist es nie. Was ist es bei Ihnen?“', wahl: [
    { text: 'Den Sonnenbrand zeigen', wenn: { zustand: 'sonnenbrand' }, sagt: 'Sie malt weiße Salbe in Streifen auf. „Zebra“, sagt sie. „Das versteht jeder.“', wirkung: { ende: 'sonnenbrand', laune: 2 } },
    { text: 'Den Kater erklären', wenn: { zustand: 'verkatert' }, sagt: 'Sie gibt ein Glas Wasser und einen Blick. Beides wirkt.', wirkung: { ende: 'verkatert' } },
    { text: '„Brauchen Sie Hilfe in der Praxis?“', sagt: '„Immer. Ein Ersatzkittel hängt in der Umkleide vom Spa, linker Spind. Aber den nehmen nur Ärzte.“ Sie sieht euch an. „Oder Leute, die so gucken wie Sie gerade.“', wirkung: { kennt: ['spa', 'spa.umkleide'], flag: { 'ziel-ort': 'spa' } } }, { text: 'Nichts, alles gut', sagt: '„Das sagen sie alle.“' }] }] }];
