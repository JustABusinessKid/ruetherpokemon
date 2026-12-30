// Park-Welt, Paket „nacht“: was es nur nachts gibt. Über den ganzen Park verteilt; was davon gelingt, sieht man auf der Karte (Ringe im Wasser, Riesenschatten,
// Dampfsäule, grüner Himmel). Jede Nacht ist etwas anderes dran, manches hat einen Morgen danach.
import { wirke, hat, rnd, hashStr, hhmm, minuten } from '../../ibiza/kern.js';
import { N, NUR, nur, merk, jeNacht, heute, gestern, NACHTS, NOCH_NICHT, ZU, HELL, TROCKEN, KEIN_GEWITTER, kasten, imBild } from './nacht.js';
import { BAHNEN } from './fahrten.js';
import { STULLE } from './schicht.js';

const LAMPE = N('stirnlampe'), WEITER = { text: 'Weitergehen' }, B = n => `park/nacht/${n}`;
const punkt = (id, at, name, zeichen, wenn, rede, mehr = {}) => ({ id: N(id), karte: 'park', at, name, zeichen, wenn, ohneMerk: true, rede: [rede].flat(), ...mehr });
const je = (id, sperre, rest) => ({ wenn: { einmal: N(id) }, zeige: 'immer', sperre, ...rest });

// Was gerade im Bild passiert. Wirkungen stoßen es an, die Schicht zählt die Millisekunden
const FX = { ringe: [], schatten: null, dampf: null, ballon: null };
const los = (was, x) => { FX[was] = { ms: 0, ...x }; };
const NACHT = (l, von, bis) => l.min >= von && l.min < bis && !l.wetter?.gewitter;

// ---------- Fuchs am Hansaplatz: drei Nächte, bis er bleibt ----------
const FU = N('fuchs'), naehe = k => merk(k, 'fuchs').naehe || 0;
const fuchsNaeher = (k, sagt) => {
  wirke({ einmal: FU, merkeBei: { [FU]: { naehe: '+1' } }, laune: 6, ...nur('fuchs') }, k); const n = naehe(k);
  wirke(n === 3 ? { sats: 900, sagt: 'Er läuft los, bleibt stehen, schaut. Hinter der Bank scharrt er etwas frei: Münzen, ein ganzer Haufen, glatt geschleckt. Neunhundert Sats. Er hat die ganze Zeit gesammelt.', tagebuch: 'Der Fuchs vom Hansaplatz hat uns seinen Schatz gezeigt. Wir haben ihm versprochen, niemandem die Bank zu nennen.' } : { sagt }, k);
};
// Alle Viertelstunde eine andere Stelle auf dem Platz. Feste Felder: Wer nur einen Platz nimmt, geht jedes Mal an denselben zurück
export const SCHNUERT = [[173, 105], [178, 104], [183, 111], [178, 115], [175, 116], [169, 113], [168, 109], [170, 107], [177, 111], [181, 107]];
const fuchs = { id: FU, name: 'Fuchs', bild: B('fuchs'), tags: ['tier'], nachts: true,
  tag: [{ von: '05:30', weg: true }, ...Array.from({ length: 28 }, (_, i) => ({ von: hhmm(1310 + i * 15), ort: 'park.hansaplatz', at: SCHNUERT[i % SCHNUERT.length], wenn: [TROCKEN, { nicht: { ereignis: N('hell-hansaplatz') } }], tut: 'schnürt' })), { von: '21:50', weg: true, wenn: { nicht: TROCKEN } }, { von: '04:55', weg: true }, NOCH_NICHT],
  nah: [{ wenn: k => naehe(k) >= 2, r: 5, sagt: 'Er bleibt stehen und wartet auf euch.', einmal: 'tag' }, { r: 2.4, sagt: '…', flieht: 5, einmal: 'besuch', wenn: k => naehe(k) < 1 }],
  rede: [
    { wenn: heute('fuchs'), sagt: k => (naehe(k) >= 3 ? 'Er sitzt neben euch, als hätte er Eintritt bezahlt.' : 'Er leckt sich die Schnauze. Für heute seid ihr quitt.'), wahl: [WEITER] },
    { sagt: k => ['Ein Fuchs. Er steht mitten auf dem Platz, auf dem tagsüber dreitausend Leute stehen. Er hat das bemerkt.', 'Der Fuchs. Er kommt ein Stück näher als gestern. Ein Stück.', 'Der Fuchs. Er schnuppert an der Tasche und nicht mehr an der Luft.', 'Der Fuchs. Man grüßt sich.'][Math.min(3, naehe(k))], wahl: [
      { text: 'Addis Stulle hinlegen', wenn: { hat: STULLE }, kostet: { [STULLE]: 1 }, sagt: 'Leberwurst zuerst. Die Gurke legt er zurück.', wirkung: k => fuchsNaeher(k, 'Er frisst im Stehen und sieht euch dabei an. Das ist viel.') },
      { text: 'Hinhocken und still sein', chance: { basis: 0.5, zustand: { betrunken: -0.3 }, traegt: { [LAMPE]: -0.2 } }, gut: { sagt: 'Eine Minute. Zwei. Dann kommt eine Nase an den Handschuh, kalt und nass.', wirkung: k => fuchsNaeher(k, 'Er geht erst, als ihr aufsteht.') }, schlecht: { sagt: 'Hinten fällt eine Tür ins Schloss. Er ist weg, bevor der Ton ankommt. Morgen wieder.', wirkung: { einmal: FU, laune: 1 } } }, WEITER] }] };

// ---------- Eule: genau zählen ----------
const rufe = k => jeNacht([2, 3, 4, 5], k, 'eule'), WORT = ['', '', 'Zwei', 'Drei', 'Vier', 'Fünf'];
// ---------- Schattenspiel vor dem Leuchtturm ----------
const FORM = { // Pixel im 12er-Raster
  hase: { name: 'Einen Hasen', px: ['..##....##..', '..##....##..', '..##....##..', '..##....##..', '..########..', '.##########.', '.##..##..##.', '.##########.', '..########..', '...######...'], sagt: 'Ein Hase, so groß wie die Markthalle. Die Ohren reichen bis zum Kontorhaus.' },
  hund: { name: 'Viktors Hund', px: ['##..........', '###......##.', '.##########.', '.###########', '.######..###', '.######..###', '.##..##.....', '.##..##.....', '.##..##.....'], sagt: 'Ein Hund. Viktor sagt, es ist ein Wolf. Der Wolf wedelt.' },
  vogel: { name: 'Einen Vogel', px: ['##........##', '####....####', '.##########.', '...######...', '....####....', '....####....', '.....##.....'], sagt: 'Er fliegt einmal quer über das Hafenbecken. Eine echte Möwe duckt sich.' },
  krone: { name: 'Christian mit Krone', px: ['...#.##.#...', '...######...', '...######...', '..########..', '..########..', '..########..', '...######...', '.##########.', '############', '############'], sagt: 'Vierzig Meter Parkleiter an der Speicherwand. Er möchte, dass es so bleibt.' },
};
// ---------- Selbsttest: eine Lampe bleibt dunkel, und man sieht sie ----------
const TEST = [197, 345], dunkle = tag => Math.floor(rnd(tag, hashStr(N('test'))) * 6), ZAHL = ['erste', 'zweite', 'dritte', 'vierte', 'fünfte', 'sechste'];
// ---------- Mini-Fabrik: der Zug tauscht über Nacht ----------
const TAUSCH = N('tausch'), GABE = [
  ['ein Zettel: „Danke. Hier, passt auf den Rest auf.“ Darunter dreihundertvierzig Sats.', { sats: 340 }], ['eine Stulle in Papier. Leberwurst. Die kennt ihr.', { gib: { [STULLE]: 1 } }], ['eine goldene Schraube, warm, als hätte sie eben noch gearbeitet.', { gib: { [N('schraube')]: 1 } }], ['nichts. Nein, doch: ein Bonbon, und das Papier ist innen beschrieben. „Morgen wieder.“', { laune: 6, satt: 2 }]];
const gabe = tag => GABE[tag % GABE.length];
const SCHLUCHT = [['„Hallo!“', 'Hallo … allo … lo … und dann, sehr leise, noch eins: „Pscht.“'], ['„Wer ist da?“', 'Da … da … „Ihr doch.“ Das war kein Echo. Oder ein sehr gutes.'], ['„Plus siebzig Prozent!“', 'Prozent … zent … „Zieht man davon noch Steuern ab?“ Stille. Keiner von euch hat das gesagt.']];
const BLUME = ['einen Farn, der sich selbst zu Ende malt', 'sechs Sterne in einem siebten', 'etwas, das eindeutig ein Hirsch ist', 'eine Landkarte von einem Ort, den es nicht gibt', 'eine Kurve, die nach oben geht. Christian macht ein Foto'];
const MALEN = [['Ein Herz', 'ein Herz, leicht schief'], ['„70 %“', '„70 %“. Darunter hat jemand „weniger?“ geschrieben'], ['Einen Gruß an die Frühschicht', '„Guten Morgen“. Die vom Eiskiosk hat es stehen lassen']];
const NUN = [N('nordlicht'), 1410, 1455];
const sterne = k => jeNacht([0, 1, 1, 2, 3], k, 'sterne');

const punkte = [
  punkt('eule', [318, 176], 'Eule', 'frage', NACHTS, [
    { wenn: heute('eule'), sagt: 'Sie dreht den Kopf einmal ganz herum. Das heißt: Ich habe zu tun.', wahl: [WEITER] },
    { sagt: k => `Auf einem Pfosten sitzt eine Eule. Sie sieht euch an und ruft. ${'Huu. '.repeat(rufe(k)).replace(/(Huu\. ){2}/, 'Huu, huu. ')}Dann wartet sie. Wie oft war das?`, wahl: [2, 3, 4, 5].map(n => ({ text: `${WORT[n]} Mal`, wirkung: k => { wirke({ einmal: N('eule'), ...nur('eule') }, k); wirke(n === rufe(k) ? { laune: 6, ...(hat(k.s, N('feder')) ? { sats: 300 } : { gib: { [N('feder')]: 1 } }), sagt: 'Sie nickt. Eulen nicken nicht, aber diese nickt. Eine Feder segelt herunter.' } : { laune: 1, sagt: `Sie schließt ein Auge. ${WORT[rufe(k)]} Mal war es. Morgen Nacht fragt sie wieder.` }, k); } })) }], { bild: B('eule') }),
  punkt('stein', [181, 215], 'Flache Steine', 'hand', NACHTS, { sagt: k => (heute('stein')(k) ? 'Es liegen noch Steine da. Das Wasser ist wieder glatt, als wäre nichts gewesen.' : 'Nach Schluss stehen die Pumpen. Das Hafenbecken ist schwarz und so glatt, dass der Leuchtturm zweimal da ist. Davor liegt ein Häufchen flacher Steine.'), wahl: [
    { text: 'Einen flach werfen', chance: { basis: 0.6, zustand: { betrunken: -0.25 } }, gut: { sagt: 'Eins, zwei, drei, vier, fünf. Der Leuchtturm wackelt und setzt sich wieder zusammen.', wirkung: k => wirf(k, 5) }, schlecht: { sagt: 'Plumps. Ein einziger, sehr runder Ring. Auch schön.', wirkung: k => wirf(k, 1) } }, { text: 'Nur schauen', sagt: 'Unten im Wasser brennt noch Licht in den Speichern. Oben ist es schon aus.', wirkung: k => wirke({ ...nur('stein'), einmal: N('stein') }, k) }] }),
  punkt('schatten', [181, 221], 'Im Lichtkegel', 'stern', NACHTS, { sagt: 'Alle acht Sekunden kommt der Kegel vom Leuchtturm vorbei. Wer davorsteht, wird vierzig Meter groß.', wahl: [...Object.entries(FORM).map(([id, f]) => ({ text: f.name, sagt: f.sagt, wirkung: k => { los('schatten', { id, x: FX.u?.[0] ?? 181.5, y: FX.u?.[1] ?? 221.5 }); wirke([{ wenn: { einmal: N('schatten') }, wirkung: { einmal: N('schatten'), laune: 5 } }, { wirkung: nur('schatten') }], k); } })), WEITER] }),
  punkt('schiene', [172, 286], 'Schiene am Boden', 'lupe', NACHTS, { sagt: k => { const b = Object.values(BAHNEN).find(x => { const [v, z] = x.um.map(minuten); return k.l.min >= v && k.l.min < z; }); return b ? `Ihr legt das Ohr an die Schiene. Sie singt. Ganz hinten, ganz leise, wird gerade etwas geprüft: ${b.name}.` : 'Ihr legt das Ohr an die Schiene. Sie ist eiskalt und schläft.'; }, wirkung: nur('schiene'), wahl: [{ text: 'Wieder aufstehen', sagt: 'Einer hat jetzt ein kaltes Ohr und möchte darüber reden.' }] }),
  punkt('test', [196, 346], 'Schaltpult', 'stern', { ereignis: N('selbsttest') }, [
    { wenn: heute('test'), sagt: 'Die Maschinen sind mit sich zufrieden. Das Pult auch.', wahl: [WEITER] },
    { sagt: 'Halb vier. Auf dem Fabrikhof schaltet sich alles kurz selbst ein und sieht nach, ob es noch da ist. Über dem Pult laufen sechs Lampen von links nach rechts. Eine geht nicht an. Welche?', wahl: [...ZAHL.map((z, i) => ({ text: `Die ${z}`, wirkung: k => { wirke({ einmal: N('test'), ...nur('selbsttest') }, k); wirke(i === dunkle(k.l.tag) ? { sats: 500, laune: 4, sagt: 'Stimmt. Das Pult druckt einen Zettel: „Lampe gemeldet. Danke, Mensch.“ Fünfhundert Sats Prämie.' } : { laune: 1, sagt: `Das Pult brummt. Es war die ${ZAHL[dunkle(k.l.tag)]}. Es sagt es keinem.` }, k); } })), { text: 'Noch mal hinschauen' }] }], { bild: B('pult') }),
  punkt('nordlicht-p', [397, 239], 'Hochgucken', 'stern', { ereignis: N('nordlicht') }, { sagt: 'Die Polarlichterhalle prüft ihre Projektoren. Damit es drinnen nicht zu warm wird, fahren sie das Dach auf, und das Licht geht einfach oben hinaus. Das ganze Dorf ist grün.', wahl: [{ text: 'Stehen bleiben', tun: { aktivitaet: N('hochgucken') } }, WEITER] }),
  punkt('eisblume', [184, 226], 'Scheibe vom Eiskiosk', 'lupe', { zeit: ['03:30', '05:00'] }, [
    { wenn: heute('eisblume'), sagt: k => `Eure Zeichnung steht noch: ${MALEN[merk(k, 'eisblume').bild || 0][1]}. Der Rand friert schon wieder zu.`, wahl: [WEITER] },
    { sagt: k => `Kurz vor dem Morgen friert die Scheibe zu. Heute malt der Frost ${jeNacht(BLUME, k, 'blume')}. Daneben ist noch Platz.`, wirkung: nur('eisblume'), wahl: [...MALEN.map(([text], i) => ({ text, sagt: 'Mit dem Fingernagel, von innen beleuchtet. Bis der Kiosk aufmacht, hält es.', wirkung: { einmal: N('eisblume'), merke: { bild: i }, laune: 5 } })), WEITER] }], { bild: B('scheibe') }),
  punkt('eisblume-tag', [184, 226], 'Scheibe vom Eiskiosk', 'lupe', [{ zeit: ['05:30', '12:00'] }, gestern('eisblume')], { sagt: k => `In der Sonne taut sie langsam ab: ${MALEN[merk(k, 'eisblume').bild || 0][1]}. Drei Kinder stehen davor und behaupten, das sei die Feuerwehr gewesen.`, wahl: [WEITER] }, { bild: B('scheibe') }),
  punkt('ventil', [250, 296], 'Handrad', 'hand', { ereignis: N('ventil-auf') }, [
    { wenn: heute('ventil'), sagt: 'Der Druck ist unten. Das Rad ist noch warm und tropft.', wahl: [WEITER] },
    { sagt: 'Mitternacht. Der große Kessel will den Tagesdampf loswerden. Auf dem Rad steht: „LANGSAM. Wirklich.“', wahl: [
      { text: 'Langsam aufdrehen', sagt: 'Erst ein Pfeifen, dann ein Atmen, dann steht eine weiße Säule über dem Platz, höher als die Schornsteine. Der ganze Park seufzt.', wirkung: k => dampf(k, 1) },
      { text: 'In einem Zug aufreißen', sagt: 'FFFFFFFFF. Zwei Fensterläden gehen auf, ein Vogel geht weg, und im Funk sagt jemand: „Das war der Chef.“', wirkung: k => dampf(k, 2) }, WEITER] }], { bild: B('rad') }),
  punkt('fleder', [203, 303], 'Unterm Dachbalken', 'lupe', NACHTS, [
    { wenn: heute('fleder'), sagt: 'Sie hängen noch. Eine hat umgedreht. Oder ihr.', wahl: [WEITER] },
    { sagt: 'Unter dem Vordach vom Walzwerk hängen Fledermäuse und halten Winterschlaf. Dicht an dicht, kopfüber, jede so groß wie eine Backpflaume. Das Ordnungsamt will jedes Jahr wissen, wie viele.', wahl: [
      { text: 'Leise zählen', chance: { basis: 0.65, zustand: { betrunken: -0.4 }, traegt: { [LAMPE]: 0.2 } }, gut: { sagt: k => `${31 + k.l.tag % 7}. Ihr schreibt es an den Balken, unter die Zahl vom letzten Jahr. Da stand ${24 + k.l.tag % 5}.`, wirkung: { einmal: N('fleder'), sats: 400, laune: 4, ...nur('fledermaus') } }, schlecht: { sagt: 'Einer niest. Einunddreißig Augenpaare gehen auf, sehr langsam, und wieder zu. Noch mal von vorn, morgen.', wirkung: { einmal: N('fleder'), laune: 1, ...nur('fledermaus') } } },
      { text: 'Schlafen lassen', wirkung: nur('fledermaus'), sagt: 'Sie wachen im März auf. Dann ist hier wieder Betrieb. Bei ihnen auch.' }] }], { bild: B('fleder') }),
  punkt('ballon', [[172, 112], [401, 236], [320, 184], [256, 298], [272, 366], [200, 344]], 'Vergessener Ballon', 'frage', NACHTS, [
    { sagt: 'Ein Ballon ist übrig geblieben. Er hängt an nichts und schaut in Richtung Ausgang. Am Band klebt ein Zettel: „Wer mich findet, darf entscheiden.“', wahl: [
      { text: 'Fliegen lassen', sagt: 'Er steigt, wird rot, wird klein, wird ein Stern. Einer sagt: „Den sieht morgen ein Pilot.“', wirkung: k => { los('ballon', { x: k.team && FX.u ? FX.u[0] : 0, y: FX.u ? FX.u[1] : 0 }); wirke({ einmal: N('ballon'), laune: 5, ...nur('ballon') }, k); } },
      { text: 'An die Bank binden', sagt: 'Doppelter Knoten. Morgen früh gehört er dem ersten Kind, das hinsieht.', wirkung: k => wirke({ einmal: N('ballon'), laune: 4, sats: 120, tagebuch: 'Einen vergessenen Ballon an eine Bank gebunden. Für wen auch immer.', ...nur('ballon') }, k) }] }], { bild: B('ballon'), wechselt: true }),
  punkt('tausch', [198, 353], 'Kleiner Zug', 'hand', { zeit: ['21:00', '05:00'], ...ZU }, [
    { wenn: k => (k.s.flags[TAUSCH] ?? 1e9) < k.l.tag, sagt: k => `Der kleine Zug der Mini-Fabrik fährt nachts allein seine Runde. Er hält vor euch. Im Wagen liegt ${gabe(k.s.flags[TAUSCH])[0]}`, wahl: [{ text: 'Nehmen', sagt: 'Der Zug pfeift, sehr klein, und fährt weiter.', wirkung: k => { const g = gabe(k.s.flags[TAUSCH])[1]; wirke({ flagWeg: TAUSCH, ...g, einmal: TAUSCH }, k); wirke(nur('tausch'), k); } }] },
    { wenn: k => k.s.flags[TAUSCH] === k.l.tag, sagt: 'Der Zug ist unterwegs. Man hört ihn hinter der Hecke. Morgen Nacht hält er wieder.', wahl: [WEITER] },
    { sagt: 'Der kleine Zug der Mini-Fabrik fährt nachts allein seine Runde. Er hält vor euch. Am leeren Wagen klebt ein Schild: „TAUSCHE“.', wahl: [
      { text: '100 Sats hineinlegen', kostet: { sats: 100 }, sagt: 'Der Zug fährt an, ganz vorsichtig, als trüge er etwas. Morgen Nacht ist er wieder da.', wirkung: k => wirke({ flag: { [TAUSCH]: k.l.tag } }, k) },
      { text: 'Addis Stulle hineinlegen', wenn: { hat: STULLE }, kostet: { [STULLE]: 1 }, sagt: 'Der Zug fährt an und biegt sich ein bisschen. Morgen Nacht ist er wieder da.', wirkung: k => wirke({ flag: { [TAUSCH]: k.l.tag } }, k) }, WEITER] }], { bild: B('zug') }),
  punkt('echo', [280, 231], 'Tunnel', 'frage', NACHTS, [
    { wenn: heute('echo'), sagt: 'Der Tunnel schweigt. Er denkt über etwas nach.', wahl: [WEITER] },
    { sagt: 'Tagsüber hört man hier nur Leute. Jetzt hört man den Tunnel. Er klingt, als warte er.', wahl: [...SCHLUCHT.map(([text, sagt]) => ({ text: `${text} rufen`, sagt, wirkung: { einmal: N('echo'), laune: 5, ...nur('echo') } })), WEITER] }]),
  punkt('himmel', [430, 377], 'Auf dem Landeplatz liegen', 'bett', [NACHTS, { wetter: 'schoen', nicht: { wetter: 'schnee' } }], [
    { wenn: heute('himmel'), sagt: 'Der Himmel ist noch da. Der Rücken möchte nicht noch einmal auf den Beton.', wahl: [WEITER] },
    { sagt: 'Mitten auf dem großen H. Kein Baum, kein Dach, keine Lampe. Nirgends im Park ist der Himmel so groß.', wahl: [{ text: 'Hinlegen', tun: { aktivitaet: N('himmel-a') } }, WEITER] }]),
];
function wirf(k, n) { const u = FX.u || [181, 215], rx = -0.97, ry = 0.24; /* vom Steg nach Westen, da liegt kein Boot */ for (let i = 0; i < n; i++) FX.ringe.push({ x: u[0] + rx * (3.2 + i * 1.5), y: u[1] + ry * (3.2 + i * 1.5), ms: -i * 260 }); wirke({ ...nur('stein'), einmal: N('stein'), laune: n > 1 ? 4 : 2, ton: 'platsch' }, k); }
function dampf(k, staerke) { los('dampf', { staerke }); wirke({ einmal: N('ventil'), laune: 6, sats: staerke > 1 ? 100 : 400, effekt: { art: 'bebt', ms: 900 * staerke }, tagebuch: staerke > 1 ? 'Um Mitternacht den Kessel aufgerissen. Im Funk wusste man sofort, wer es war.' : 'Um Mitternacht den großen Kessel abgelassen. Der Park hat geseufzt.', ...nur('ventil') }, k); }

export const schicht = {
  id: 'nacht-bild', karten: ['park'],
  geht() { FX.ringe = []; FX.schatten = FX.dampf = FX.ballon = null; },
  takt(c, dt) {
    if (c.u) FX.u = [c.u.x, c.u.y];
    for (const r of FX.ringe) r.ms += dt; if (FX.ringe.length) FX.ringe = FX.ringe.filter(r => r.ms < 3600);
    for (const [w, bis] of [['schatten', 7000], ['dampf', 11000], ['ballon', 8000]]) if (FX[w] && (FX[w].ms += dt) > bis) FX[w] = null;
  },
  boden(g, c) {
    const T = c.TILE, V = c.view;
    for (const r of FX.ringe) if (r.ms > 0 && imBild(V, r.x, r.y, 4)) { const K = kasten(g, T, r.x, r.y); for (let i = 0; i < 3; i++) { const q = r.ms / 28 - i * 16; if (q < 3) continue; const a = Math.max(0, 0.75 - r.ms / 4600 - i * 0.12), n = Math.max(10, Math.round(q / 2.2)); for (let j = 0; j < n; j++) { const w = j / n * Math.PI * 2; K(`rgba(190,220,245,${a})`, Math.cos(w) * q, Math.sin(w) * q * 0.62, 4, 2); } } }
    if (FX.schatten) { const F = FORM[FX.schatten.id].px, t = FX.schatten.ms, S = T * 0.95, a = Math.min(1, t / 400, (7000 - t) / 700) * 0.8, dx = Math.sin(t / 1400) * T * 1.2, w = Math.sin(t / 260) * 3; g.fillStyle = `rgba(4,6,16,${a})`; F.forEach((z, y) => [...z].forEach((p, x) => { if (p === '#') g.fillRect(Math.round(FX.schatten.x * T + (x - 6) * S + dx), Math.round((FX.schatten.y + 1.4) * T + y * S * 0.9 + w), Math.ceil(S), Math.ceil(S * 0.9)); })); }
    if (NACHT(c.L, 1650, 1670) && imBild(V, ...TEST, 5)) { const K = kasten(g, T, TEST[0] - 2, TEST[1] - 1), an = Math.floor(c.t / 420) % 7; K('#12181C', -4, -12, 148, 24); K('#2A3038', -2, -10, 144, 20); for (let i = 0; i < 6; i++) { K('#0A0E12', 4 + i * 24, -7, 14, 14); K(i !== dunkle(c.L.tag) && (i === an || an === 6) ? '#8CFF9E' : '#23402C', 6 + i * 24, -5, 10, 10); } }
  },
  kronen(g, c) {
    const T = c.TILE, V = c.view, t = c.t;
    if (FX.dampf) { const q = FX.dampf.ms / 1000, n = 46 * FX.dampf.staerke; for (let i = 0; i < n; i++) { const a = (q * 0.55 + i / n) % 1, start = q - a / 0.55; if (start < 0 || q > 9 && a < (q - 9) / 2) continue; const s = 16 + a * 80, x = 250.5 * T + Math.sin(i * 7.3 + q * 1.4) * (6 + a * 70), y = 295 * T - a * 11 * T; g.fillStyle = `rgba(${i % 3 ? '244,248,252' : '206,218,232'},${(1 - a) * 0.55})`; g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), Math.round(s), Math.round(s)); } }
    if (FX.ballon) { const q = FX.ballon.ms / 1000, x = FX.ballon.x + Math.sin(q * 1.7) * 0.7, y = FX.ballon.y - 1 - q * q * 0.35, s = Math.max(4, 26 - q * 2.2), im = c.v.img?.('art/park/nacht/ballon.png'); if (im) g.drawImage(im, Math.round(x * T - s), Math.round(y * T - s), s * 2, s * 2); }
    if (NACHT(c.L, NUN[1], NUN[2]) && V.x1 > 372 && V.y1 > 200 && V.y0 < 290) for (let x = Math.floor(Math.max(372, V.x0) * 2) / 2; x < V.x1; x += 0.5) { // drei Vorhänge aus Licht
      for (let b = 0; b < 3; b++) { const y = V.y0 + (V.y1 - V.y0) * (0.16 + b * 0.27) + Math.sin(x * 0.42 + t / 2300 + b * 2) * 2.2 + Math.sin(x * 0.17 - t / 3700) * 1.6, h = 3.4 + Math.sin(x * 0.9 + t / 900 + b) * 1.3, a = 0.10 + 0.07 * Math.sin(x * 1.7 + t / 520 + b * 3); g.fillStyle = `rgba(${b === 1 ? '170,110,255' : '90,255,170'},${Math.max(0.02, a)})`; g.fillRect(Math.round(x * T), Math.round((y - h) * T), Math.ceil(T / 2), Math.round(h * T)); g.fillStyle = `rgba(210,255,235,${Math.max(0.02, a * 0.9)})`; g.fillRect(Math.round(x * T), Math.round((y - 0.25) * T), Math.ceil(T / 2), 5); } }
  },
  licht(c) {
    const l = [], V = c.view;
    if (NACHT(c.L, NUN[1], NUN[2]) && V.x1 > 372 && V.y1 > 200 && V.y0 < 290) for (let i = 0; i < 5; i++) l.push([V.x0 + (V.x1 - V.x0) * (0.1 + i * 0.2) + Math.sin(c.t / 1900 + i) * 2, V.y0 + (V.y1 - V.y0) * (0.5 + 0.42 * Math.sin(c.t / 2700 + i * 1.9)), 6.5, i % 2 ? [0.62, 0.4, 1] : [0.35, 1, 0.65], 0.75]);
    if (FX.schatten) l.push([FX.schatten.x, FX.schatten.y + 1, 5, [1, 0.94, 0.78], 1], [FX.schatten.x, FX.schatten.y + 6, 9, [1, 0.94, 0.78], Math.min(1, (7000 - FX.schatten.ms) / 700)]); // im Lichtkegel
    for (const r of FX.ringe) if (r.ms > 0) l.push([r.x, r.y, 2.6, [0.75, 0.88, 1], Math.max(0.1, 0.9 - r.ms / 4000)]);
    if (FX.dampf) for (const h of [0, 4, 8]) l.push([250.5, 295 - h, 4.5, [0.95, 0.97, 1], 0.9]);
    if (NACHT(c.L, 1650, 1670) && imBild(V, ...TEST, 5)) l.push([TEST[0], TEST[1] - 1, 3, [0.55, 1, 0.62], 0.8]);
    if (c.u && Object.values(c.s.an || {}).includes(LAMPE)) l.push([c.u.x, c.u.y - 0.2, 4.6, [1, 0.96, 0.82], 0.95]);
    for (const ort of Object.keys(HELL)) if (c.s.merk[N('ole')]?.tag === c.L.tag && c.s.merk[N('ole')].ort === ort) { const [x, y] = MITTE[ort]; if (imBild(V, x, y, 16)) for (let i = 0; i < 7; i++) { const w = i / 6 * Math.PI * 2, d = i === 6 ? 0 : 8; l.push([x + Math.cos(w) * d, y + Math.sin(w) * d, 9, [1, 0.84, 0.55], 1]); } }
    return l;
  },
};
const MITTE = { 'park.kesselplatz': [253.5, 299], 'park.fabrikhof': [198.5, 345], 'park.hansaplatz': [175.5, 110.5], 'park.tempelplatz': [316, 179], 'park.dorfplatz': [396, 237.5] };

const EINTRAEGE = [
  ['dunkel', 'Alles aus', 'Eine Fahrt ohne eine einzige Lampe im Park.', 'Swantje kann den Park ausschalten. Man muss nur fragen.'], ['kart', 'Gangmeister', 'Kalle geschlagen, im Gang, bei Nacht.', 'Unter dem Park, im Kart-Depot, ab neun.'],
  ['suppe', 'Dörtes Suppe', 'Linsen aus der Thermoskanne.', 'Dörte im Kart-Depot teilt. Einmal pro Nacht.'], ['uebung', 'Alle draußen', 'Vier Leute mit einem Satz bewegt.', 'Zwei Uhr, Kesselplatz.'],
  ['drohne', 'Von oben', 'Der Park, wie ihn nur Enno sieht.', 'Halb vier, Verteilerplatz.'], ['fundkiste', 'Rosis Kiste', 'Jede Nacht etwas, das einem von uns gehört.', 'Rosis Kolonne schrubbt ab halb elf die Plätze, am Hansaplatz fängt sie an.'],
  ['laterne', 'Ein heller Platz', 'Der letzte Platz mit Licht. Den habt ihr ausgesucht.', 'Wilko stellt die Laternen klein, sobald der Park zu ist.'], ['funk', 'Kapitel im Funk', 'Herr Lüttich liest, und der Park hält still.', 'Zwanzig vor drei am Stahltor.'],
  ['fuchs', 'Der Rote', 'Er kommt, wenn die Leute gehen.', 'Hansaplatz, wenn es dort dunkel und trocken ist.'], ['eule', 'Die Eule', 'Sie prüft, ob ihr zählen könnt.', 'Auf einem Pfosten am Tempelplatz.'],
  ['stein', 'Stilles Wasser', 'Fünf Ringe und ein doppelter Leuchtturm.', 'Auf dem Steg im Hafenbecken, sobald der Park zu ist.'], ['schatten', 'Vierzig Meter Hase', 'Im Kegel vom Leuchtturm ist jeder groß.', 'Auf dem Steg vor dem Leuchtturm.'],
  ['schiene', 'Die singende Schiene', 'Man hört, was am anderen Ende fährt.', 'Vor der Gießhalle, Ohr nach unten.'], ['selbsttest', 'Selbsttest', 'Die Maschinen sehen nach, ob sie noch da sind.', 'Fabrikhof, um halb vier.'],
  ['nordlicht', 'Grüner Himmel', 'Die Halle macht das Dach auf, und das Licht geht hinaus.', 'Dorfplatz, um halb zwölf.'], ['eisblume', 'Eisblumen', 'Der Frost malt, ihr malt daneben.', 'Am Eiskiosk, kurz vor dem Morgen.'],
  ['ventil', 'Der Kessel atmet aus', 'Eine weiße Säule um Mitternacht.', 'Kesselplatz, Punkt zwölf.'], ['fledermaus', 'Hängende Gäste', 'Bis März ausgebucht.', 'Unter dem Vordach vom Walzwerk.'],
  ['ballon', 'Der vergessene Ballon', 'Er wartet jede Nacht woanders.', 'Irgendein Platz. Er ist rot.'], ['tausch', 'Der Tauschzug', 'Etwas hinein, morgen etwas heraus.', 'Mini-Fabrik auf dem Fabrikhof, ab neun, wenn keiner mehr da ist.'],
  ['echo', 'Der Tunnel antwortet', 'Und nicht nur mit dem, was man ruft.', 'Im Tunnel zur Schlucht.'], ['schnuppe', 'Großer Himmel', 'Auf dem Rücken, auf dem H.', 'Hubschrauberlandeplatz, wenn es weder regnet noch schneit.'],
];
export default {
  figuren: [fuchs], punkte, schichten: [schicht],
  aktivitaeten: {
    [N('hochgucken')]: { form: 'dauer', name: 'Grüner Himmel', text: 'Niemand sagt etwas. Die Dächer haben die Farbe von Pfefferminz, die Gesichter auch.', min: 3, sek: 15, ende: { laune: 10, erholung: 8, ...nur('nordlicht'), tagebuch: 'Um halb zwölf war das ganze Dorf grün. Die Halle prüft ihre Lampen. Es war trotzdem schön.', sagt: 'Dann fährt das Dach zu, und das Dorf ist wieder einfach dunkel.' } },
    [N('himmel-a')]: { form: 'dauer', name: 'Großer Himmel', ort: 'park.heli', platz: 'treff', haltung: 'liegt', text: 'Der Beton ist kalt, die Milchstraße nicht. Einer erklärt ein Sternbild, das es nicht gibt.', min: 4, sek: 20, ende: k => { const n = sterne(k); wirke({ einmal: N('himmel'), erholung: 12, laune: 5 + n * 3, sats: n * 77, ...nur('schnuppe'), tagebuch: n ? `Auf dem Landeplatz gelegen. ${n === 1 ? 'Eine Sternschnuppe' : `${n} Sternschnuppen`}. Wünsche bleiben geheim.` : 'Auf dem Landeplatz gelegen. Keine Sternschnuppe. Egal.', sagt: n ? `${['', 'Eine Sternschnuppe.', 'Zwei Sternschnuppen, die zweite mit Schweif.', 'Drei Sternschnuppen. Bei der dritten rufen alle gleichzeitig.'][n]} Jeder wünscht sich etwas, und keiner sagt es.` : 'Keine Sternschnuppe. Dafür ein Satellit. Er hat sich Mühe gegeben.' }, k); } },
  },
  ereignisse: [
    { id: N('ventil-auf'), name: 'Der Kessel atmet aus', text: 'Um Mitternacht muss der Tagesdampf hinaus. Einer dreht am Rad.', ort: 'park.kesselplatz', um: '00:00', dauer: 25, chance: 1, still: true },
    { id: N('nordlicht'), name: 'Grüner Himmel', text: 'Die Polarlichterhalle prüft ihre Projektoren bei offenem Dach.', ort: 'park.dorfplatz', um: '23:30', dauer: 45, chance: 1, still: true, wenn: KEIN_GEWITTER },
    { id: N('selbsttest'), name: 'Selbsttest', text: 'Auf dem Fabrikhof sehen die Maschinen nach, ob sie noch da sind.', ort: 'park.fabrikhof', um: '03:30', dauer: 20, chance: 1, still: true, wenn: KEIN_GEWITTER },
  ],
  sammlungen: { [NUR]: { name: 'Nur nachts', text: 'Tagsüber steht nichts davon da. Fragt nicht das Personal, die glauben euch das nicht.', eintraege: EINTRAEGE.map(([id, name, text, hinweis]) => ({ id: N(`o-${id}`), name, text, hinweis })),
    belohnung: [{ ab: 5, text: 'Nachteule', wirkung: { sats: 700, laune: 4 } }, { ab: 12, text: 'Stirnlampe der Nachtschicht', wirkung: { gib: { [LAMPE]: 1 }, tagebuch: 'Die Nachtschicht hat uns eine Stirnlampe geschenkt. Man sieht jetzt mehr und wird mehr gesehen.' } }, { alle: true, text: 'Der Park gehört euch', wirkung: { sats: 6000, tagebuch: 'Alles gefunden, was es nur nachts gibt. Herr Lüttich hat es im Funk gesagt, und vierzig Leute haben geklatscht.' } }] } },
  daten: [...EINTRAEGE.map(([id]) => nur(id)), { gib: { [N('feder')]: 1, [N('schraube')]: 1 } }],
  dinge: {
    [N('feder')]: { name: 'Eulenfeder', text: 'Macht kein Geräusch, wenn man sie fallen lässt. Ihr habt es zwölfmal geprüft.', stapel: 1, bild: B('d-feder'), zeichen: 'karte' },
    [N('schraube')]: { name: 'Goldene Schraube', text: 'Aus dem kleinen Zug. Irgendwo fehlt sie. Es fährt trotzdem.', stapel: 3, bild: B('d-schraube'), zeichen: 'karte' },
    [LAMPE]: { name: 'Stirnlampe der Nachtschicht', text: 'Wer sie trägt, macht aus jeder Ecke einen Arbeitsplatz.', stapel: 1, platz: 'kopf', bild: B('d-stirnlampe'), zeichne: { form: 'kappe', farbe: '#28282F' } },
  },
};
