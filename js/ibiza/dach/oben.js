// Ibiza-Welt, Paket „dach“: was es nur oben gibt und was oben gilt. Gesehen werden (am Rand, von unten), Hitze auf dem Blech, Wind und Sturm, nasse Ziegel, Dunkelheit;
// Ausblicke (wer liegt wo, wo steht die Security), Manolo mit seinem Reich, Personal in der Pause, Möwen, Tauben, die Katze, Fundstücke, Nester, Sterne, die Funkantenne,
// die Leuchtschrift von hinten und die Sammlung „Über den Dächern“ (mit drei Fotomotiven).
import { wirke, gilt, hat, REG, minuten } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { ortBei, ortName, HINWEISE } from '../entdecken/hilfen.js';
import { PLAN, D, BILD, UEBER, mein, feld, amRand, wo, oben, nacht, sturm, nass, faellt, dachBei, fuehrt } from './hilfe.js';
import { SCHLUESSEL } from './wege.js';

const MANOLO = D('manolo'), WESTE = D('weste'), DREIZEHNER = D('dreizehner'), FERNGLAS = D('fernglas'), BALL = D('ball'), FEDER = D('feder'), UEBERBLICK = D('ueberblick'), GEDULDET = D('geduldet'), GESEHEN = D('gesehen');
const St = PLAN.stellen, Fe = PLAN.fest, da = (...a) => a.every(Boolean);
const REGEN = { wetter: ['regen', 'flut'] };

// ---------- Wer ist wo: aus den Tagesplänen der Figuren (dasselbe, was die Welt ausspielt) ----------
function planJetzt(k, f) { let best = null, bv = -1; for (const e of f.tag || []) { const v = minuten(e.von); if (v <= k.l.min && v > bv && gilt(e.wenn, k)) { best = e; bv = v; } else if (v <= k.l.min && v === bv && best && !gilt(best.wenn, k)) best = e; } return best; }
const istIn = (e, ort) => !!e && !e.weg && [e.ort, ...(e.runde || [])].some(o => o === ort || ORTE[o]?.teil === ort);
function security(k) {
  const f = REG.figuren.get('gaeste-security'), e = f && planJetzt(k, f);
  if (!e || e.weg) return 'Von der Security ist gerade niemand zu sehen.';
  return e.runde ? `Die Security dreht ihre Runde: ${e.runde.slice(0, 4).map(ortName).join(', ')}.` : `Die Security steht bei: ${ortName(e.ort)}.`;
}
const bekannte = (k, ort) => [...REG.figuren.values()].filter(f => f.zeigName !== false && f.name && (f.tags || []).some(t => ['familie', 'kraemer'].includes(t)) && istIn(planJetzt(k, f), ort)).map(f => f.name);

// ---------- Ausblicke ----------
const BLICK = [['blick-pool-palace', 'pool-palace', 'Der Pool Palace von oben: ein blaues L, drumherum Handtücher in allen Farben.'], ['blick-ovalada', 'pool-ovalada', 'Der ovale Pool mit seiner Insel. Auf der Insel sitzt jemand mit Zeitung.'],
  ['blick-vorfahrt', 'vorfahrt-palace', 'Die Vorfahrt mit dem Kreisel. Koffer, Taxis, ein Golfwagen.'], ['blick-lieferhof', 'lieferhof', 'Der Lieferhof: Container, Paletten, ein Lieferwagen mit offener Tür.'], ['blick-stage', 'the-stage', 'The Stage von schräg oben: die Sitzreihen wie ein Fächer.'],
  ['blick-wi-pool', ortBei('out', 166, 142), 'Der Innenhof von White Island: Terrakotta und das Becken in der Mitte.'], ['blick-strand', ortBei('out', 72, 166), 'Der Strand. Schirme in Reihen, dahinter wird es türkis.'],
  ['blick-kreisel', ortBei('out', 128, 98), 'Der Kreisel an der Straße. Der Bus wendet in drei Zügen.'], ['blick-kinderwelt', ortBei('out', 131, 70), 'Die Kinderwelt: zwei runde Becken und eine Rutsche in Fischform.']].filter(([s, ort]) => St[s] && ORTE[ort]);
const blicke = BLICK.map(([s, ort, text]) => ({ id: D(s), karte: 'dach', at: St[s], name: `Ausguck: ${ortName(ort)}`, zeichen: 'stern', ohneMerk: true, rede: [{ sagt: k => `${text} ${nacht(k) ? 'Jetzt sind unten nur Lampen.' : `Unten sind gerade etwa ${k.zaehle(ort)} Leute.`} ${security(k)} Am Rand sieht man euch auch von unten.`,
  wirkung: { zustand: { [UEBERBLICK]: 90 }, zaehle: D('ausblick') }, wahl: [
    { text: 'Mit dem Fernglas', wenn: { hat: FERNGLAS }, zeige: 'immer', sperre: 'Dafür bräuchte man ein Fernglas. Auf den Dächern bleibt manches liegen.', sagt: k => { const l = bekannte(k, ort); return l.length ? `Durchs Fernglas erkennst du: ${l.join(', ')}.` : 'Durchs Fernglas: lauter Fremde. Von uns ist keiner dabei.'; }, wirkung: { zustand: { [UEBERBLICK]: 180 } } },
    { text: 'Zurück vom Rand' }] }] }));

// ---------- Risiken: einmal je Urlaubsminute ----------
const FREMD = /^(garten|strand-abschnitt)/;
function leuteUnten(k, x, y) { for (let d = 1; d <= 4; d++) for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const o = ortBei('out', x + a * d, y + b * d); if (o && o !== 'out' && !FREMD.test(o)) return k.zaehle(o); } return 0; }
const getarnt = k => !!k.s.zust?.[GESEHEN] || gilt({ eins: [{ zustand: 'versteckt' }, { traegt: { tag: 'kittel' } }, { zustand: GESEHEN }] }, k); // wer gerade gesehen wurde, wird nicht jede Minute neu gemeldet
function minute(k) {
  if (!oben(k) || k.jagd) return;
  const p = wo(k); if (!p) return;
  const [x, y] = p, c = feld(x, y), r = k.rng(), b = dachBei(x, y);
  if (sturm(k)) {
    if ((c === '=' && r < 0.6) || (amRand(x, y) && r < 0.3)) { wirke({ zaehle: D('gerutscht') }, k); return faellt(k, b, c === '=' ? 'Der Steg schwankt. Links, rechts, ihr geradeaus nach unten. ' : 'Ein Schritt zur Seite. Der Rand war näher als gedacht. '); }
    if (gilt({ einmal: D('sturm') }, k)) wirke({ einmal: D('sturm'), laune: -2, sagt: 'Sturm auf dem Dach. Die Kabel summen, die Stege schwanken. In der Mitte steht man sicher, am Rand und auf den Stegen nicht.' }, k);
    return;
  }
  if (c === ',' && nass(k) && r < 0.18) { wirke({ zaehle: D('gerutscht'), nass: 30 }, k); return faellt(k, b, 'Nasse Ziegel. Es geht sehr schnell und endet in der Regenrinne. '); }
  if (amRand(x, y) && !nacht(k) && !getarnt(k)) { const n = leuteUnten(k, x, y); if (r < Math.min(0.25, 0.02 + n * 0.012)) wirke({ tat: { was: 'Auf dem Dach herumgelaufen', schwere: 6, zeuge: true }, zustand: { [GESEHEN]: 15 }, effekt: { art: 'ruft', gruppe: true, text: 'Da oben ist einer!' }, sagt: 'Unten zeigt jemand hoch. Am Rand sieht man euch von überall. Zwei Schritte zurück, und ihr seid wieder allein.' }, k); }
}
const aufBlech = k => { const p = oben(k) && wo(k); return !!p && feld(p[0], p[1]) === ':'; };
const MITTAG = { zeit: ['12:00', '16:30'], wetter: 'schoen' };

// ---------- Manolo und sein Reich ----------
const runter = (k, tat = true) => { const p = wo(k), a = Object.values(PLAN.auf).find(q => q.bereich === (p && dachBei(p[0], p[1]))) || PLAN.auf['treppe-2000'] || Object.values(PLAN.auf)[0]; wirke({ versetze: { karte: 'out', at: a.boden }, dauert: 4, ...(tat && { tat: { was: 'Auf dem Dach erwischt', schwere: 5, zeuge: true } }) }, k); };
const manolo = da(ORTE['dach.manolo']) ? [{ id: MANOLO, name: 'Manolo', zeigName: true, look: { hemd: '#F2994A', hose: '#3A4A5C', haar: '#3A2A1E', hut: 'kappe', hand: 'schluessel' }, tags: ['personal'],
  tag: [{ von: '05:30', weg: true }, { von: '08:30', ort: 'dach.manolo', platz: 'treff', tut: 'trinkt Kaffee unter dem Schirm' },
    { von: '10:00', ort: 'dach.manolo', platz: 'treff', wenn: REGEN, tut: 'sitzt den Regen unter dem Schirm aus' }, { von: '10:00', runde: ['dach.haupthaus', 'dach.fluegel-2000', 'dach.manolo'], takt: 25, tut: 'klopft an Klimageräte' },
    { von: '13:00', ort: 'dach.manolo', platz: 'treff', tut: 'hält Siesta im Liegestuhl' }, { von: '16:00', ort: 'dach.manolo', platz: 'treff', wenn: REGEN, tut: 'sitzt den Regen unter dem Schirm aus' },
    { von: '16:00', runde: ['dach.haupthaus', 'dach.manolo'], takt: 30, tut: 'zieht Schrauben nach' }, { von: '19:30', weg: true }],
  nah: [{ wenn: { traegt: WESTE }, r: 4, sagt: 'Die Weste steht dir. Jetzt siehst du aus wie einer, der Bescheid weiß.', einmal: 'tag' }, { wenn: { merk: { freund: 1 } }, r: 4, sagt: ['Ah, der mit dem Dreizehner.', 'Kaffee? Ist von heute früh.'], einmal: 'besuch' }],
  rede: [
    { wenn: { merk: { schrift: 1 } }, einmal: 'tag', sagt: 'Heute Nacht stand da „PLAYA RÜTHE“. Ich frage nicht, wer es war. Ich schaue nur.', wirkung: { merke: { schrift: 0 } } },
    { wenn: { ereignis: 'chaos-sturm' }, sagt: 'Runter mit euch. Heute gehört das Dach dem Blitz. Ich bleibe nur wegen der Kühlbox.' },
    { wenn: { hat: DREIZEHNER }, sagt: 'Das ist mein Dreizehner! Den suche ich seit Ostern. Wo war er? Nein, sag es nicht.', wahl: [
      { text: 'Zurückgeben', kostet: { [DREIZEHNER]: 1 }, sagt: 'Dafür kriegst du den Zweitschlüssel fürs Dach: Steigleiter, Dachhäuser, alles. Und die Weste. Mit Weste fragt keiner.', wirkung: { gib: { [SCHLUESSEL]: 1, [WESTE]: 1 }, merke: { freund: 1 }, ruf: { personal: 3 }, sammle: { [UEBER]: D('u-manolo') }, tagebuch: 'Manolo hat seinen Dreizehner wieder. Wir haben seinen Dachschlüssel.' } }, { text: 'Behalten' }] },
    { sagt: ['Manolo, Haustechnik. Neunzig Klimageräte, eine Leuchtschrift, vierzehn Tauben. Unten weiß keiner, dass ich hier oben einen Schirm habe.', 'Hier oben ist es ruhig. Bis einer an den Rand geht. Dann rufen sie von unten.'], wahl: [
      { text: 'Was gibt es hier oben?', sagt: 'Eine Rohrbrücke zum Flügel 2000. Vom Kongress eine Planke zum Lager und ein Kabelsteg zum 4000er. Einen Schacht bis unter den Keller. Die Rutsche der Animation. Am 2000er eine Kante über dem Pool, aber das hast du nicht von mir. Nachts die Sterne, und drüben auf White Island der Funk.', wirkung: { sammle: { [UEBER]: D('u-manolo') } } },
      { text: 'Wie komme ich wieder runter?', sagt: 'Jedes Dach hat eine Leiter oder eine Feuertreppe am Rand, gelb gestrichen. Durchs Dachhaus geht es nur mit Schlüssel. Meinen Dreizehner habe ich auf dem 2000er verloren: Wer ihn bringt, kriegt den Zweitschlüssel.' },
      { text: 'Ein Dosenbier?', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Du hast kein Dosenbier.', kostet: { dosenbier: 1 }, sagt: 'Kalt wäre besser. Warm ist auch Bier. Bleib, solange du willst. Ich habe dich nicht gesehen.', wirkung: { merke: { bier: '+1' }, einmal: GEDULDET, ruf: { personal: 1 }, laune: 3 } },
      { text: 'Wo steht gerade die Security?', sagt: k => `${security(k)} Von hier oben sehe ich die den ganzen Tag. Die mich nie.`, wirkung: { zustand: { [UEBERBLICK]: 60 } } }, { text: 'Bis später.' }] }] }] : [];
const wachen = manolo.length ? [{ id: D('revier'), figur: MANOLO, orte: ['dach'], ausser: { eins: [{ nicht: { einmal: GEDULDET } }, { traegt: { tag: 'kittel' } }, { merk: { [`${MANOLO}.freund`]: 1 } }] }, r: 6, frist: 2, pause: 90, ruft: 'Eh! Wer läuft da auf meinem Dach?',
  folge: { rede: [{ sagt: 'Manolo, Haustechnik. „Hier oben ist verboten. Für alle. Außer für mich, ich wohne hier praktisch.“', wahl: [
    { text: 'Wir suchen nur die Aussicht.', chance: { kunst: 'bluff', basis: 0.45, ruf: { personal: 0.03 }, zustand: { betrunken: -0.2 } }, gut: { sagt: '„Die Aussicht ist da hinten. Nicht an den Rand, nicht aufs Glas, nicht an meine Kühlbox.“', wirkung: { einmal: GEDULDET, laune: 2 } }, schlecht: { sagt: '„Die Aussicht gibt es auch von unten.“ Er bringt euch zur Leiter. Unterwegs erklärt er jedes Klimagerät.', wirkung: k => runter(k) } },
    { text: 'Ein Dosenbier dalassen', kostet: { dosenbier: 1 }, pleite: 'Kein Dosenbier dabei.', sagt: '„Ich habe nichts gesehen. Ich sehe hier oben seit Jahren nichts.“', wirkung: { einmal: GEDULDET, merkeBei: { [MANOLO]: { bier: '+1' } }, ruf: { personal: 1 } } },
    { text: 'Schon gut, wir gehen.', wirkung: k => runter(k, false) }] }] } }] : [];

// ---------- Personal in der Pause, Tiere ----------
const pause = (id, name, look, ort, von, bis, sagt) => (ORTE[ort] ? [{ id: D(id), name, zeigName: true, look, tags: ['pause'], tag: [{ von: '05:30', weg: true }, { von, weg: true, wenn: REGEN }, { von, ort, platz: 'treff', tut: 'macht Pause, wo keiner sucht' }, { von: bis, weg: true }],
  rede: [{ wenn: { merk: { pakt: 1 } }, sagt: 'Du schon wieder. Gilt noch: Keiner hat keinen gesehen.' }, { sagt, wahl: [{ text: 'Ich habe dich nicht gesehen.', sagt: 'Und ich dich nicht. So macht man das hier oben.', wirkung: { merke: { pakt: 1 }, ruf: { personal: 1 }, laune: 2 } }, { text: 'Wo ist es hier am ruhigsten?', sagt: 'In der Mitte. Am Rand schauen sie von unten hoch, und Manolo hört jeden Schritt auf dem Blech.' }] }] }] : []);
const tier = (id, name, n, ort, platz, x = {}) => (ORTE[ort] ? [{ id: D(id), name, ...(n > 1 && { n }), bild: BILD(x.bild || id), tags: ['tier'], tag: [{ von: '05:30', ort, platz }], nah: [{ r: 2.2, flieht: 6, einmal: 'besuch' }], ...x.mehr }] : []);
const figuren = [...manolo,
  ...pause('loli', 'Loli', { hemd: '#F4E8C8', haar: '#1E1E24' }, 'dach.pause-3000', '13:00', '15:00', 'Loli vom Zimmerservice, die Schuhe ausgezogen. „Pause. Offiziell bin ich im Wäschelager.“'),
  ...pause('vicente', 'Vicente', { hemd: '#FFFFFF', haar: '#6B4423', hut: 'kappe' }, 'dach.pause-2000', '15:15', '17:00', 'Vicente aus der Küche, noch mit Schürze. „Zehn Minuten Sonne. Unten ist es heißer als hier, glaub mir.“'),
  ...pause('maribel', 'Maribel', { hemd: '#3F8EF5', haar: '#8A5D36', brille: true }, 'dach.pause-wi', '12:00', '14:00', 'Maribel von der Rezeption, das Namensschild in der Tasche. „Hier oben fragt keiner nach dem WLAN.“'),
  ...tier('moewen', 'Möwe', 5, 'dach.haupthaus', 'moewe', { bild: 'moewe' }), ...tier('moewen-wi', 'Möwe', 3, 'dach.white-island', 'moewe', { bild: 'moewe' }), ...tier('tauben', 'Taube', 4, 'dach.fluegel-4000', 'treff', { bild: 'taube' }),
  ...(ORTE['dach.katze'] ? [{ id: D('katze'), name: 'Dachkatze', zeigName: true, bild: BILD('katze'), tags: ['tier'], tag: [{ von: '05:30', ort: 'dach.katze', platz: 'katze' }],
    nah: [{ wenn: { hat: 'entdecken-sardine' }, r: 4, kommt: true, sagt: 'Mau.', einmal: 'besuch' }, { r: 3, sagt: ['Mrr.', '…'], einmal: 'besuch' }],
    rede: [{ sagt: 'Eine graue Katze mit einem halben Ohr. Sie wohnt hier oben und kennt jeden Weg, den es nicht gibt.', wirkung: { sammle: { [UEBER]: D('u-katze') } }, wahl: [
      { text: 'Streicheln', sagt: 'Sie lässt es zu. Für ihre Verhältnisse ist das ein Fest.', wirkung: { laune: 3, merke: { gestreichelt: '+1' } } },
      { text: 'Eine Feder hinhalten', kostet: { [FEDER]: 1 }, pleite: 'Du hast keine Feder. Möwenfedern liegen auf jedem Dach.', sagt: 'Sie jagt die Feder über drei Klimageräte und kommt mit etwas im Maul zurück. Sie legt es dir hin.', wirkung: { gib: { dosenbier: 1 }, laune: 5, merke: { feder: '+1' } } }, { text: 'In Ruhe lassen' }] }] }] : [])];

// ---------- Dinge, die es nur oben gibt ----------
const fund = (nr, name, sagt, wirkung, x = {}) => { const l = PLAN.fund.filter((_, i) => i % 5 === nr); return l.length ? [{ id: D(`fund-${nr}`), karte: 'dach', at: l, wechselt: true, name, zeichen: 'lupe', klein: true, wenn: [{ einmal: D(`fund-${nr}`) }, { zeit: ['06:20', '20:15'] }, ...(x.wenn ? [x.wenn] : [])], tun: { wirkung: { einmal: D(`fund-${nr}`), zaehle: D('gefunden'), ...wirkung }, sagt } }] : []; };
const funde = [
  ...fund(0, 'Etwas Rundes im Kies', 'Ein Ball. Auf jedem Dach liegt einer, und keiner holt ihn.', { gib: { [BALL]: 1 }, laune: 2 }),
  ...fund(1, 'Eine Dose in der Sonne', 'Ein Dosenbier, zu. Es hat den ganzen Tag in der Sonne gelegen. Es ist jetzt Suppe.', { gib: { dosenbier: 1 } }, { wenn: { zufall: [0.6, 'dach-dose', 'fund'] } }),
  ...fund(2, 'Eine Feder', 'Eine Möwenfeder, fast ganz weiß.', { gib: { [FEDER]: 1 } }),
  ...fund(3, 'Etwas in der Dachrinne', 'Ein Fernglas. Eine Linse hat einen Sprung, die andere sieht alles. An den Ausgucken zeigt es, wer unten liegt.', { gib: { [FERNGLAS]: 1 }, nie: D('fernglas'), tagebuch: 'Auf dem Dach ein Fernglas gefunden.' }, { wenn: { nie: D('fernglas') } }),
  ...(PLAN.daecher['fluegel-2000'] ? [{ id: D('dreizehner'), karte: 'dach', at: PLAN.fund.filter(([x, y]) => dachBei(x, y) === 'fluegel-2000').slice(0, 3), wechselt: true, name: 'Etwas aus Metall', zeichen: 'lupe', klein: true, wenn: { nie: D('dreizehner') },
    tun: { wirkung: { gib: { [DREIZEHNER]: 1 }, nie: D('dreizehner') }, sagt: 'Ein Maulschlüssel, Größe 13. Auf dem Griff steht „M.“ Auf dem Haupthaus sitzt einer, der Manolo heißt.' } }] : [])];
const nester = ['nest-5000', 'nest-4000', 'nest-lobby'].filter(s => St[s]).map(s => ({ id: D(s), karte: 'dach', at: St[s], name: 'Möwennest', zeichen: 'pfote', klein: true, ohneMerk: true, rede: [{ sagt: 'Ein Nest aus Zweigen, Kabelbindern und einem Strohhalm mit Schirmchen. Drei Eier, grünlich gesprenkelt.', wirkung: { sammle: { [UEBER]: D('u-nest') } }, wahl: [
  { text: 'Nur schauen', sagt: 'Eins wackelt. Vielleicht der Wind.', wirkung: { laune: 2 } },
  { text: 'Ein Ei anfassen', sagt: 'Du legst es sofort zurück. Zu spät: Über euch kreisen jetzt vier Möwen und schreien. Unten schauen alle hoch.', wirkung: { zustand: { [D('moewen')]: 120 }, laune: -3, ton: 'pfeifen', effekt: { art: 'steigt', was: 'stern', gruppe: true, n: 5 } } }] }] }));
const sonst = [
  ...(St.sterne && ORTE['dach.sterne'] ? [{ id: D('sterne'), karte: 'dach', at: St.sterne, name: 'Sternenplatz', zeichen: 'stern', tun: { aktivitaet: D('sterne') } }] : []),
  ...(Fe.funkmast ? [{ id: D('funk'), karte: 'dach', at: Fe.funkmast.at, name: 'Funkantenne', zeichen: 'musik', ohneMerk: true, rede: [
    { wenn: { zeit: ['21:30', '05:00'] }, sagt: k => `Am Fuß des Mastes hängt ein Kopfhörer an einem grauen Kasten. Nachts hört man den Funk der Security: ${HINWEISE.funk(k) || '„Alles ruhig am Pool.“ – „An welchem?“ – „An allen.“'}${fuehrt(k).includes('micha') ? ' Micha hält das Handy hoch: „Vier Balken. VIER.“' : ''}`, wirkung: { zustand: { [UEBERBLICK]: 180 }, sammle: { [UEBER]: D('u-funk') }, dauert: 5, zaehle: D('gefunkt') } },
    { sagt: 'Ein rot-weißer Gittermast, oben ein rotes Licht. Am Kasten hängt ein Kopfhörer. Tagsüber rauscht es nur: zu viele Fritteusen. Nach halb zehn wird der Funk klar.' }] }] : []),
  ...(St['schrift-hinten'] ? [{ id: D('schrift'), karte: 'dach', at: St['schrift-hinten'], name: 'Die Leuchtschrift von hinten', zeichen: 'frage', jagd: true, ohneMerk: true, rede: [{ sagt: 'Von hinten steht da „REHTÜR AYALP“. Zwölf Blechkästen auf einem Gerüst, Kabel wie Spaghetti, ein Trafo, der brummt. Das Ü sitzt locker.', wahl: [
    { text: 'Das Ü festdrehen', wenn: { nie: D('ue') }, zeige: 'immer', sperre: 'Das Ü sitzt jetzt fest. Fester als alles andere hier oben.', sagt: 'Zwei Umdrehungen mit der Hand. Es brummt jetzt einen Ton tiefer.', wirkung: { nie: D('ue'), ruf: { personal: 1 }, laune: 3, sammle: { [UEBER]: D('u-schrift') } } },
    { text: 'Das R am Ende lockern', wenn: { einmal: D('r') }, zeige: 'immer', sperre: 'Das R hängt schon schief. Mehr geht heute nicht.', sagt: 'Ein Kabelschuh, eine Vierteldrehung. Heute Nacht steht über dem Hotel „PLAYA RÜTHE“.', wirkung: { einmal: D('r'), flag: { [D('schrift')]: 1 }, tat: { was: 'An der Leuchtschrift gedreht', schwere: 5, r: 6 }, sammle: { [UEBER]: D('u-schrift') }, laune: 4 } },
    { text: 'Dahinter verstecken', sagt: 'Zwischen Gerüst und Blech ist Platz für eine Familie. Von unten sieht man nur Buchstaben.', wirkung: { zustand: { versteckt: 20 } } }, { text: 'Weitergehen' }] }] }] : []),
  ...(St.glasdach ? [{ id: D('glasdach'), karte: 'dach', at: St.glasdach, name: 'Glasdach der Lobby', zeichen: 'lupe', ohneMerk: true, rede: [{ sagt: k => `Das Glasdach über der Salinas-Halle. Darunter: ${k.zaehle('lobby-palace') > 0 ? `etwa ${k.zaehle('lobby-palace')} Köpfe` : 'leere Sessel'}, ein Klavier, ein Kellner mit Tablett. Auf einem Schild: „Nicht betreten“.`, wirkung: { sammle: { [UEBER]: D('u-glas') }, zustand: { [UEBERBLICK]: 60 } }, wahl: [
    { text: 'Einen Fuß aufs Glas setzen', sagt: k => (fuehrt(k).includes('viktor') ? 'Viktor hebt den Fuß. Das Glas sagt „Tick“. Viktor stellt den Fuß wieder ab, woanders.' : 'Es knackt. Unten schaut ein Kind hoch und winkt. Du nimmst den Fuß wieder weg.'), wirkung: { laune: -1 } }, { text: 'Winken', sagt: 'Unten winkt jemand zurück. Er hält dich für den Fensterputzer.', wirkung: { laune: 2 } }, { text: 'Weg vom Glas' }] }] }] : []),
  ...(Fe.taubenschlag ? [{ id: D('taubenschlag'), karte: 'dach', at: Fe.taubenschlag.at, name: 'Taubenschlag', zeichen: 'pfote', ohneMerk: true, rede: [{ sagt: 'Ein Taubenschlag aus Obstkisten, das Dach aus alten Ziegeln. Vierzehn Tauben, jede mit Ring. Am Brett hängt eine Liste: Namen, Flugzeiten, ein Strich für jeden Sieg.', wirkung: { sammle: { [UEBER]: D('u-tauben') } }, wahl: [
    { text: 'Die Liste lesen', sagt: '„Paloma: 14 Siege. Die Graue: 9. Curro: 0, aber treu.“ Darunter in anderer Schrift: „Nächstes Rennen Sonntag, Start am Mast.“' }, { text: 'Leise weitergehen' }] }] }] : []),
  ...(Fe.werkstatt ? [{ id: D('reich'), karte: 'dach', at: Fe.werkstatt.at, name: 'Manolos Reich', zeichen: 'frage', klein: true, ohneMerk: true, rede: [{ sagt: 'Eine Werkbank, ein rot-weißer Sonnenschirm, ein Liegestuhl, eine Kühlbox, ein Radio mit Drahtbügel als Antenne. Auf der Werkbank liegt alles außer einem Dreizehner.', wahl: [
    { text: 'In die Kühlbox schauen', wenn: { einmal: D('kuehlbox') }, zeige: 'immer', sperre: 'Heute ist sie leer. Bis auf das Eis.', sagt: 'Zwei Dosen und ein Zettel: „Eine darfst du. M.“', wirkung: { einmal: D('kuehlbox'), gib: { dosenbier: 1 }, merkeBei: { [MANOLO]: { kuehlbox: '+1' } } } }, { text: 'Nichts anfassen' }] }] }] : []),
];
// Vermessungsmarken: je Dach eine, mit dem, was es dort gibt und wie man wegkommt
const TEXT = { haupthaus: 'Das größte Dach: Kies, die Leuchtschrift von hinten, das Glasdach der Halle, Manolos Reich, der Schacht.', 'fluegel-2000': 'Kies und Solar. Am Südende die Kante über dem Pool Palace.', 'fluegel-3000': 'Wassertanks und die Terrasse, auf der das Personal Pause macht.',
  'fluegel-4000': 'Der Antennenwald und der Taubenschlag.', 'fluegel-5000': 'Hier liegt, was nie wieder abgeholt wurde: Liegen, ein Weihnachtsstern, eine Schaufensterpuppe.', kongress: 'Weiße Bahnen, Solarfelder und ein Oberlicht über dem großen Saal.', lager: 'Blech. Mittags nichts für nackte Füße.',
  portofino: 'Flach und weiß. Von hier sieht man den Strand.', beachouse: 'Holzbohlen und Salz in der Luft.', 'white-island': 'Bitumen, Glasdach, die Funkantenne. Das zweite große Dach.', 'fluegel-6000': 'Dunkles Dach mit Wassertank.', 'fluegel-9000': 'Dunkles Dach mit Solar.',
  'wi-nebenhaus': 'Ein kleines weißes Dach am Parkplatz.', nassau: 'Ziegel. Begehbar ist nur der Rand, und bei Regen nicht einmal der.', tanit: 'Ziegel mit Solar. Der First gehört den Möwen.', zentropia: 'Rote Ziegel über dem Spa. Schmal.', 'dona-palazzo': 'Blech über zwei Restaurants, mit Oberlicht.',
  gym: 'Klein und weiß. Unter der Haube wird gepumpt.', kinderclub: 'Bunte Bahnen. Von unten hört man Kinderlieder.', wirtschaftshof: 'Blech und Rohre.', kuechentrakt: 'Hier kommt alles heraus, was die Küche loswerden will. Es riecht nach Knoblauch.', schuppen: 'Wellblech, drei Schritte lang.' };
const wegVon = b => { const a = Object.values(PLAN.auf).filter(x => x.bereich === b).map(x => (x.art === 'leiter' ? 'eine Steigleiter' : 'eine Feuertreppe')), s = Object.values(PLAN.stege).filter(x => dachBei(...x.von) === b || dachBei(...x.nach) === b).length; return `${a.length ? `Hinunter: ${a.join(' und ')} am Rand.` : 'Eine eigene Leiter hat dieses Dach nicht.'}${s ? ` ${s === 1 ? 'Ein Steg führt' : `${s} Stege führen`} auf ein Nachbardach.` : ''}`; };
const marken = Object.entries(PLAN.daecher).map(([b, d]) => ({ id: D(`marke-${b}`), karte: 'dach', at: d.mitte, name: `Dach: ${d.name}`, zeichen: 'karte', klein: true, ohneMerk: true, rede: [{ sagt: `Ein Messingbolzen im Dach, eingeschlagen: „${d.name}“. ${TEXT[b] || ''} ${wegVon(b)}`, wirkung: { sammle: { [UEBER]: D(`u-${b}`) } } }] }));
const FOTO = [['foto-schrift', 'REHTÜR AYALP', 'Die Leuchtschrift von hinten. So sieht sie nur, wer nicht hier sein darf.', 'Auf dem Haupthaus, hinter den großen Buchstaben.', null], ['foto-pool', 'Pool Palace von oben', 'Ein blaues L und hundert Handtücher.', 'Vom Dach des Flügels 2000, am Rand.', { zeit: ['06:20', '20:00'] }],
  ['foto-nacht', 'Die Anlage bei Nacht', 'Lichterketten, das Blau der Becken, dahinter schwarz das Meer.', 'Nachts vom Haupthaus, am Ostrand.', { zeit: ['21:30', '05:00'] }]].filter(([s]) => St[s]);
// Das Album von entdecken zählt seine Motive genau (kein Platz für fremde): Die drei Motive vom Dach stehen deshalb in der eigenen Sammlung. Zu sehen sind sie wie dort nur mit der Kamera in der Hand.
const fotos = FOTO.map(([s, , , , wenn]) => ({ id: D(s), karte: 'dach', at: St[s], name: 'Motiv', zeichen: 'kamera', wenn: [{ traegt: 'entdecken-kamera' }, { nicht: { gesammelt: { [UEBER]: D(`u-${s}`) } } }, ...(wenn ? [wenn] : [])], tun: { wirkung: { sammle: { [UEBER]: D(`u-${s}`) }, effekt: { art: 'blitzt' }, ton: 'click', laune: 2 }, sagt: 'Klick.' } }));

export const SPEZIAL = [['u-steg', 'Über den Steg', 'Planke, Rohrbrücke oder Kabelsteg: Hauptsache, es klingt hohl.', 'An jedem Steg steht, was er ist.'], ['u-sprung', 'Gesprungen', 'Über eine Lücke, an einem Seil oder an einer Regenrinne entlang.', 'Wo zwei Dächer nah beieinanderliegen. Ohne Viktor.'],
  ['u-schacht', 'Vierzig Steigeisen', 'Vom Dach durch den Schacht bis ganz nach unten.', 'Ein Betonkragen auf dem Haupthaus.'], ['u-poolsprung', 'Acht Komma fünf', 'Vom Dach in den Pool Palace.', 'Am Flügel 2000 hat jemand „Anlauf“ auf den Kies geschrieben.'], ['u-seilrutsche', 'Ohne Animateur', 'Mit der Seilrutsche zur Bühne.', 'Ein Holzpodest am Ostrand des Haupthauses.'],
  ['u-sterne', 'Bei vierzig aufgehört', 'Nachts auf dem Dach gelegen und Sterne gezählt.', 'Nach halb zehn, bei klarem Himmel, mitten auf dem Haupthaus.'], ['u-funk', 'Mitgehört', 'Den Funk der Security am Mast abgehört.', 'Nachts auf White Island.'], ['u-schrift', 'PLAYA RÜTHE', 'An der Leuchtschrift gedreht.', 'Von hinten sitzt das Ü locker.'],
  ['u-manolo', 'Manolos Reich', 'Mit dem Haustechniker geredet, der oben wohnt.', 'Auf dem Haupthaus steht ein rot-weißer Schirm.'], ['u-tauben', 'Vierzehn Tauben', 'Der Taubenschlag auf dem Flügel 4000.', 'Zwischen den Antennen.'], ['u-katze', 'Ein halbes Ohr', 'Die Dachkatze.', 'Auf dem Flügel 3000, wo es warm ist.'],
  ['u-nest', 'Drei Eier', 'Ein Möwennest gefunden.', 'Wo lange keiner war.'], ['u-glas', 'Köpfe von oben', 'Durchs Glasdach in die Lobby geschaut.', 'Mitten auf dem Haupthaus.'],
  ['u-flucht', 'Sie klettern nicht', 'Auf der Flucht übers Dach entkommen. Unten stand einer und schaute hoch.', 'Wer gejagt wird: Leitern, Dachhäuser, der Schacht und die Kante über dem Pool sind auch dann antippbar.']];
const BELOHNUNG = [{ ab: 6, text: 'Sechs Einträge: schwindelfrei', wirkung: { sats: 400 } }, { ab: 16, text: 'Sechzehn Einträge: ortskundig', wirkung: { sats: 900, laune: 10 } }, { alle: true, text: 'Alles gesehen, was oben ist', wirkung: { sats: 2500, tagebuch: 'Über allen Dächern gewesen. Unten kennt uns keiner, oben jede Möwe.' } }];

export default {
  figuren, wachen, punkte: [...blicke, ...funde, ...nester, ...sonst, ...marken, ...fotos], on: { minute, ort: (k, ort) => { const e = D(`u-${String(ort).slice(5)}`); if (String(ort).startsWith('dach.') && PLAN.daecher[String(ort).slice(5)] && k.s.alben?.[UEBER]?.[e] == null) wirke({ sammle: { [UEBER]: e } }, k); } },
  dinge: {
    [SCHLUESSEL]: { name: 'Manolos Dachschlüssel', text: 'Der Zweitschlüssel fürs Dach. Passt an der Steigleiter am Lieferhof und an jedem Dachhaus.', bild: BILD('schluessel') },
    [WESTE]: { name: 'Warnweste', text: 'Wer eine Warnweste trägt, gehört irgendwohin. Auf dem Dach fragt keiner, und von unten sieht man nur einen Handwerker.', platz: 'oben', tags: ['kittel'], zeichne: { form: 'hemd', farbe: '#E8F03C' } },
    [DREIZEHNER]: { name: 'Dreizehner', text: 'Ein Maulschlüssel, Größe 13. Auf dem Griff steht „M.“', bild: BILD('dreizehner') },
    [FERNGLAS]: { name: 'Fernglas vom Dach', text: 'Eine Linse hat einen Sprung, die andere sieht alles. An den Ausgucken zeigt es, wer von der Familie unten liegt.', bild: BILD('fernglas') },
    [BALL]: { name: 'Verflogener Ball', text: 'Lag auf dem Dach. Jemand unten vermisst ihn seit Dienstag.', stapel: 3, benutzen: { wirkung: { laune: 3 }, sagt: 'Dreimal aufgetippt. Es beruhigt.', bleibt: true } },
    [FEDER]: { name: 'Möwenfeder', text: 'Fast weiß. Die Katze auf dem Flügel 3000 hat eine Meinung dazu.', stapel: 9, bild: BILD('feder') },
  },
  zustaende: {
    [D('sohlen')]: { name: 'Heiße Sohlen', art: 'schlecht', wenn: k => aufBlech(k) && gilt(MITTAG, k) && !gilt({ traegt: { platz: 'fuss' } }, k), wirkt: { laune: -8, sonne: 6 }, tempo: 1.2, erklaert: 'Mittags auf dem Blechdach, ohne Schuhe. Man geht schneller, aber nicht gern.', tipp: 'Schuhe anziehen oder auf Kies und Holz bleiben.', sprueche: { alle: ['Heiß. Heiß. Heiß. Heiß.'], viktor: ['Ich stehe. Das Blech gibt nach. Es ist eine Frage der Zeit, wer zuerst aufgibt.'], hildegard: ['Barfuß aufs Blech. Wer macht denn so was. Wir.'] } },
    [GESEHEN]: { name: 'Von unten gesehen', art: 'schlecht', blick: 1.2, erklaert: 'Jemand hat hochgezeigt. Eine Weile schauen unten alle genauer hin.', sprueche: { alle: ['Die schauen alle hoch.'], christian: ['Ruhig bleiben. Wir sehen aus wie Dachdecker. Fast.'] } },
    [D('moewen')]: { name: 'Möwen über euch', art: 'schlecht', blick: 1.3, erklaert: 'Vier Möwen kreisen und schreien. Jeder schaut, über wem.', sprueche: { alle: ['Sie kreisen immer noch.'], micha: ['Das ist wie ein Marker über dem Kopf. Im Spiel wäre das ein Debuff.'] } },
  },
  umwelt: [{ wenn: k => oben(k) && gilt(MITTAG, k), wirkt: { sonne: 8 } }, { wenn: k => oben(k) && gilt({ zeit: ['21:30', '05:00'], wetter: 'klar' }, k), wirkt: { erholung: 4 } }],
  nacht: [{ wenn: { flag: D('schrift') }, wirkung: { flagWeg: D('schrift'), ruf: { personal: -1 }, merkeBei: { [MANOLO]: { schrift: 1 } }, tagebuch: 'Die ganze Nacht stand über dem Hotel „PLAYA RÜTHE“. Morgens hing Manolo am Gerüst.' } }],
  aktivitaeten: ORTE['dach.sterne'] ? { [D('sterne')]: { form: 'dauer', name: 'Sterne schauen', text: 'Auf den Kies legen, die Arme unter den Kopf. Unten ist das Hotel, oben ist mehr.', ort: 'dach.sterne', haltung: 'liegt', min: 40, sek: 6, wirkt: { erholung: 14, laune: 10 }, wenn: { zeit: ['21:30', '05:00'], wetter: 'klar' }, sperre: 'Sterne gibt es nur nachts und bei klarem Himmel. Nach halb zehn wiederkommen.',
    ende: { sammle: { [UEBER]: D('u-sterne') }, tagebuch: 'Auf dem Dach gelegen und Sterne gezählt. Bei vierzig aufgehört.', sagt: 'Einer davon blinkt. Christian sagt: Satellit. Micha sagt: Haunebu.' } } } : {},
  sammlungen: {
    [UEBER]: { name: 'Über den Dächern', text: 'Jedes Dach der Anlage und alles, was es nur oben gibt.', eintraege: [...Object.entries(PLAN.daecher).map(([b, d]) => ({ id: D(`u-${b}`), name: d.name, text: TEXT[b] || 'Ein Dach.', hinweis: 'Hinauf und über das Dach gehen. In der Mitte sitzt ein Messingbolzen.' })), ...SPEZIAL.map(([id, name, text, hinweis]) => ({ id: D(id), name, text, hinweis })), ...FOTO.map(([s, name, text, hinweis]) => ({ id: D(`u-${s}`), name: `Foto: ${name}`, text, hinweis: `${hinweis} Mit der Kamera in der Hand.` }))], belohnung: BELOHNUNG },
  },
  sprueche: [
    { wenn: { raum: 'dach' }, wer: 'viktor', sagt: ['Ich gehe in der Mitte. Die Mitte trägt.', 'Kies. Endlich ein Boden, der zurückredet.'] }, { wenn: { raum: 'dach' }, wer: 'hildegard', sagt: ['Die Wäsche da drüben hängt falsch herum.', 'Hier oben zieht es. Hast du eine Jacke?'] },
    { wenn: { raum: 'dach' }, wer: 'christian', sagt: ['Solar auf dem ganzen Dach. Das rechnet sich in elf Jahren. Ich habe es überschlagen.', 'Wenn einer fragt: Wir prüfen die Statik.'] }, { wenn: { raum: 'dach' }, wer: 'micha', sagt: ['Vier Balken. Hier oben wohne ich jetzt.', 'Das ist wie im Spiel, nur ohne Speicherpunkt.'] },
    { wenn: { raum: 'dach' }, wer: 'ramona', sagt: ['Gibt es hier oben eine Bar? Nein? Dann ist es keine Dachterrasse.'] }, { wenn: [{ raum: 'dach' }, { wetter: 'regen' }], wer: 'viktor', sagt: ['Regen auf Blech. Das ist das einzige Konzert, für das ich hinaufsteige.'] },
  ],
};
export { minute, security, planJetzt };
