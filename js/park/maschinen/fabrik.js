// Paket „maschinen“, Mini-Fabrik am Fabrikhof: Drei Räder im Sand treiben Pumpe, Karussell und Blasebalg, jedes läuft eine halbe Minute nach. Laufen alle drei zugleich,
// prägt die kleine Fabrik eine Marke. Zu zweit teilt man sich auf, allein muss man rennen, oder man besticht Emil und Frieda mit Süßem aus der Kohlen-Lore.
// Marken öffnen das Schaltpult am Kesselplatz (platz.js), für drei gibt es die Schiebermütze.
import { M, B, finde, wirke, absMin, uhr } from './hilfe.js';
import { RAEDER, RUTSCHEN, RUTSCHT, NACHLAUF, STANZT, rad, alleDrei, stanzt, offen } from './takt.js';

const MF = 'park.mini-fabrik', MARKEN = M('marken'), KIND = 45; // so viele Minuten dreht ein Kind für eine Süßigkeit
const da = k => +k.s.flags[M('marke-da')] || 0;
const auf = k => offen(k.l, k.s) || k.l.min >= 1080 && k.l.min < 1200;
export function anwerfen(k) { // laufen alle drei, beginnt die Fabrik zu prägen
  if (!alleDrei(k.l, k.s) || stanzt(k.l, k.s) != null || da(k) >= 3) return;
  wirke({ flag: { [M('fabrik')]: Math.floor(absMin(k.l) * 100) / 100 }, zaehle: M('fabrik-lief'), ton: [{ f: 494, f2: 520, type: 'triangle', t: 0.25, g: 0.12 }, { f: 660, f2: 700, type: 'triangle', t: 0.4, g: 0.12 }], effekt: { art: 'jubelt', ort: MF, r: 16, ms: 3000 }, laune: 3,
    sagt: 'Alle drei Räder laufen. Die kleine Fabrik pfeift, stampft und prägt eine Marke. Sie kommt unten an der Tür heraus.' }, k);
}
export function drehe(k, n, minuten = NACHLAUF) {
  k.s.flags[M(`rad-${n}`)] = Math.max(k.s.flags[M(`rad-${n}`)] || 0, Math.round((absMin(k.l) + minuten) * 100) / 100);
  anwerfen(k);
}
const TUT = ['Tief unten schlürft es, dann stehen die Fontänen mannshoch.', 'Das Karussell legt zu, die Kinder in den Loren kreischen.', 'Der Blasebalg schnauft, aus dem kleinen Schornstein kommt schwarzer Rauch.'];
const fehlt = k => RAEDER.filter(r => !rad(k.l, k.s, r.n));
const andrehen = r => [
  { wirkung: k => drehe(k, r.n) },
  { wirkung: k => { const f = fehlt(k); wirke({ zaehle: M(`rad-${r.n}`), ton: [{ f: 160, f2: 260, type: 'triangle', t: 0.3, g: 0.12 }], ...(f.length && { sagt: `${TUT[r.n - 1]} Es läuft eine halbe Minute nach. ${f.length === 2 ? 'Fehlen noch' : 'Fehlt noch'}: ${f.map(x => x.name).join(' und ')}.` }) }, k); } },
  ...(r.n === 1 ? [{ wenn: k => k.stehen().some(([x, y]) => Math.hypot(x - 197, y - 364) < 4.5) /* irgendeiner von uns, nicht nur der am Rad */, wirkung: { ...finde('fontaene'), nass: 45, effekt: { art: 'spritzt', gruppe: true, farbe: '#9ADFF0', n: 10, r: 2 } } }] : []),
  ...(r.n === 2 ? [{ wenn: k => rad(k.l, k.s, 2) > 0 && (k.s.zaehler?.[M('rad-2')] || 0) >= 3, wirkung: finde('karussell') }] : []),
  { wenn: k => alleDrei(k.l, k.s), wirkung: finde('fabrik') },
];
const gepraegt = k => k.s.zaehler?.[M('gepraegt')] || 0; // nacheinander Messing, Kupfer, Eisen: Das Album zeigt, welche noch fehlt
const NEHMEN = [
  { wirkung: { gib: { [M('marke')]: 1 }, ton: 'coin', laune: 3 } },
  ...[['messing', 'Messing'], ['kupfer', 'Kupfer'], ['eisen', 'Eisen']].flatMap(([id, aus], i) => [{ wenn: k => gepraegt(k) % 3 === i, wirkung: { sammle: { [MARKEN]: M(`marke-${id}`) } } }, { wenn: k => gepraegt(k) > 0 && gepraegt(k) % 3 === i, wirkung: { sagt: `Noch eine Marke, diesmal aus ${aus}. Noch warm.` } }]),
  { wenn: k => gepraegt(k) === 0, wirkung: { sagt: 'Eine Marke, noch warm. Damit lässt euch Herr Bolzenthal am Kesselplatz ans Schaltpult.', tagebuch: 'Die Mini-Fabrik hat eine Marke geprägt. Herr Bolzenthal am Kesselplatz wartet darauf.', kennt: ['park.kesselplatz'], flag: { 'ziel-ort': 'park.kesselplatz' } } },
  { wirkung: { zaehle: M('gepraegt') } }, { wirkung: k => { if (da(k) > 1) k.s.flags[M('marke-da')] = da(k) - 1; else delete k.s.flags[M('marke-da')]; } },
];

// ---------- Leute ----------
const S = { ort: MF }, frei = { von: '05:30', weg: true };
const zahn = { id: M('aufsicht'), name: 'Frau Zahn', zeigName: true, bild: B('f-zahn'), tags: ['personal', M('personal')],
  tag: [frei, { von: '08:40', ...S, at: [198, 367], tut: 'steht am Eingang' }, { von: '12:30', ...S, at: [206, 354], tut: 'sieht nach der Rutsche' }, { von: '13:30', ...S, at: [198, 367], tut: 'steht am Eingang' }, { von: '20:00', weg: true }],
  nah: [{ wenn: k => fehlt(k).length < 3 && fehlt(k).length > 0, r: 9, sagt: ['Weiter, die anderen auch!', 'Nicht stehen bleiben!'], einmal: 'besuch' }, { r: 4, sagt: 'Willkommen. Drei Räder, eine Fabrik, keine Anleitung.', einmal: 'tag' }],
  rede: [
    { wenn: [{ hat: { [M('marke')]: 3 } }, { nie: M('muetze-da') }], sagt: 'Drei Marken? Das schaffen sonst nur Schulklassen. Dafür habe ich etwas.', wahl: [{ text: 'Drei Marken tauschen', kostet: { [M('marke')]: 3 }, sagt: 'Eine Schiebermütze, echter Tweed. Damit hält euch hier jeder für Personal. Fast jeder.', wirkung: { gib: M('muetze'), nie: M('muetze-da'), laune: 5, tagebuch: 'Schiebermütze aus der Mini-Fabrik.' } }, { text: 'Behalten' }] },
    { sagt: 'Ein Eingang, damit keiner verloren geht. Und drei Räder, damit keiner allein gewinnt.', wahl: [
      { text: 'Wie geht das mit den Rädern?', sagt: 'Messing treibt die Pumpe, Kupfer das Karussell, Eisen den Blasebalg. Jedes läuft eine halbe Minute nach. Laufen alle drei zugleich, prägt die Fabrik eine Marke. Teilt euch auf, oder ihr rennt. Emil und Frieda drehen auch, aber nicht umsonst.', wirkung: { tagebuch: 'Mini-Fabrik: Pumpenrad, Karussellrad und Blasebalgrad müssen zugleich laufen. Emil und Frieda helfen gegen Süßes.' } },
      { text: 'Wer sind Emil und Frieda?', sagt: 'Emil steht am Eisenrad und nimmt Zuckerkohle. Frieda steht am Kupferrad und nimmt Glutdrops. Beides hat die Kohlen-Lore. Zahnarzt bin ich nicht.' },
      { text: 'Darf ich rutschen?', sagt: 'Drei Rutschen: Messing, Blau, Rot. Von drei bis neunundneunzig. Bei hundert machen wir eine Ausnahme.' }, { text: 'Danke' }] }] };
const helfer = (id, name, bild, n, at, suess, was, text) => ({ id: M(id), name, zeigName: true, bild: B(bild), tags: ['gast', 'kind'],
  tag: [frei, { von: '09:20', ...S, at, tut: 'dreht für Süßes', als: { bewegt: 'wippt' } }, { von: '18:30', weg: true }],
  nah: [{ wenn: { hat: M(suess) }, r: 4, sagt: `Ist das ${was}?`, einmal: 'besuch' }],
  rede: [
    { wenn: k => rad(k.l, k.s, n) > NACHLAUF, sagt: k => `Ich dreh ja schon! Bis ${uhr(k.l.min + rad(k.l, k.s, n))}, dann ist ${was} alle.` },
    { sagt: text, wahl: [
      { text: `${was[0].toUpperCase()}${was.slice(1)} geben`, wenn: { hat: M(suess) }, zeige: 'immer', sperre: `Hast du keine. Die gibt es an der Kohlen-Lore.`, kostet: { [M(suess)]: 1 }, sagt: 'Deal. Eine Dreiviertelstunde. Ich hab eine Uhr.', wirkung: [{ wirkung: finde('helfer') }, { wirkung: { merke: { suess: '+1' }, laune: 2, effekt: { art: 'steigt', was: 'herz', n: 2 } } }, { wirkung: k => drehe(k, n, KIND) }] },
      { text: 'Wo ist die Kohlen-Lore?', sagt: 'Die fährt doch! Kesselplatz, Drehscheibe, Stahltor. Steht alles an den Tafeln.', wirkung: { kennt: ['park.kesselplatz', 'park.verteilerplatz', 'park.tor'] } }, { text: 'Später' }] }] });
// Vier warten am Lorenkarussell und steigen ein, sobald es fährt (dann malt sie die Bildschicht in den Loren), zwei baggern. Jedes hat sein eigenes Feld im Hof
const SPIELT = [[196, 344], [198, 345], [200, 345], [201, 344], [194, 347], [196, 348]], SPAETER = { 4: [194, 361], 5: [200, 364] };
const kinder = SPIELT.map((at, i) => ({ id: M(`kind-${i + 1}`), name: 'Kind', bild: B(`f-kind-${i % 3 + 1}`), tags: ['gast', 'kind'],
  tag: [frei, { von: '09:10', ...S, at, tut: i < 4 ? 'wartet auf die nächste Runde' : 'baggert im Sand', als: { bewegt: i < 4 ? 'jubelt' : 'wippt' } }, ...(SPAETER[i] ? [{ von: '15:00', ...S, at: SPAETER[i], tut: 'rennt um die Fontänen', als: { bewegt: 'tanzt' } }] : []), { von: '19:00', weg: true }],
  rede: [{ sagt: ['Ich bin Lokführer. Du bist Kohle.', 'Noch mal! Noch mal!', 'Papa sagt, das ist Mechanik. Ich sag, das ist Karussell.', 'Wenn das große Rad umfällt, rollt es bis zum Hafen.'] }] }));
const eltern = { id: M('eltern'), name: 'Eltern auf der Bank', n: 4, versatz: 12, tags: ['gast'], tag: [frei, { von: '09:20', ort: 'park.fabrikhof', platz: 'sitz', tut: 'sitzt endlich', als: { hand: 'glas' } }, { von: '19:10', weg: true }],
  plausch: [['Welches ist deins?', 'Das laute.'], ['Hier gibt es nur einen Ausgang.', 'Ich weiß. Ich genieße das.'], { wenn: k => !!stanzt(k.l, k.s), zeilen: ['Die Fabrik läuft. Wer war das?', 'Unsere nicht. Unsere isst Sand.'] }],
  rede: [{ sagt: ['Sitzen. Einfach sitzen.', 'Der Kaffee ist kalt, die Kinder sind warm. Umgekehrt wäre schlimmer.', 'Vier Stunden. Wir waren noch auf keiner Bahn.'] }] };

// ---------- Drei Rutschen ----------
const RUTSCHTEXT = { rutsche: ['Vier Meter Blech, oben eng, unten Sand. Ein Schild: „Von 3 bis 99“.', 'Unten steht man auf und tut, als wäre nichts gewesen.'],
  'rutsche-messing': ['Messing, blank gerieben von zehntausend Hosen. Flach, aber glatt.', 'Kaum Gefälle, trotzdem kein Halten. Der Sand bremst.'],
  'rutsche-rot': ['Die kurze Rote. Steil. Ein Kind sagt: „Nicht nachdenken.“', 'Es war kein Nachdenken nötig. Es war keins möglich.'] };
const gleiten = (r, mehr) => [{ wirkung: { versetze: { karte: 'park', at: r.aus }, zaehle: M(`auf-${r.id}`), ton: { f: 880, f2: 240, type: 'triangle', t: 0.9, g: 0.08 }, ...mehr } }, { wirkung: { zaehle: M('gerutscht') } }, { wirkung: () => { RUTSCHT.r = r; RUTSCHT.neu = true; } },
  ...(r.id === 'rutsche' ? [{ wirkung: finde('rutsche') }] : []), { wenn: k => RUTSCHEN.every(q => k.s.zaehler?.[M(`auf-${q.id}`)]), wirkung: finde('rutschen') }];
const rutsche = r => ({ id: M(r.id), karte: 'park', at: r.at, name: r.name, zeichen: 'hand', klein: true, wenn: auf, rede: [
  { wenn: { wetter: ['regen', 'schnee'] }, sagt: 'Die Rutsche ist nass. Sie wird schneller, ihr werdet nasser.', wahl: [{ text: 'Trotzdem', wirkung: gleiten(r, { nass: 50, laune: 5, effekt: { art: 'spritzt', gruppe: true, n: 10 }, sagt: 'Rekordzeit. Hose hin.' }) }, { text: 'Lieber nicht' }] },
  { sagt: RUTSCHTEXT[r.id][0], wahl: [{ text: 'Rutschen', wirkung: gleiten(r, { laune: 4, effekt: { art: 'steigt', was: 'stern', gruppe: true, n: 4 }, sagt: RUTSCHTEXT[r.id][1] }) }, { text: 'Zu alt dafür' }] }] });

// ---------- Stellen ----------
const punkte = [
  ...RAEDER.map(r => ({ id: M(`rad-${r.n}`), karte: 'park', at: [Math.floor(r.x), Math.floor(r.y)], name: r.name, zeichen: 'hand', wenn: k => auf(k) && rad(k.l, k.s, r.n) < 1.5, tun: { wirkung: andrehen(r) } })),
  { id: M('ausgabe'), karte: 'park', at: [204, 351], name: 'Marke aus der Fabrik', bild: B('d-marke-messing'), wenn: k => da(k) > 0, tun: { wirkung: NEHMEN } },
  ...RUTSCHEN.map(rutsche),
  { id: M('waschen'), karte: 'park', at: [199, 366], name: 'Wasserbecken', zeichen: 'tropfen', klein: true, wenn: { zustand: M('russ') }, tun: { wirkung: { ende: M('russ'), nass: 15, effekt: { art: 'spritzt', gruppe: true, n: 6 }, laune: 2 }, sagt: 'Das Wasser wird schwarz, ihr werdet hell. Ein Kind zeigt seiner Mutter, was da eben passiert ist.' } },
];

export default {
  figuren: [zahn, helfer('emil', 'Emil', 'f-kind-3', 3, [210, 363], 'kohle', 'Zuckerkohle', 'Ich kann das Eisenrad drehen, eine ganze Dreiviertelstunde. Aber nur für Zuckerkohle.'), helfer('frieda', 'Frieda', 'f-kind-2', 2, [196, 360], 'glut', 'Glutdrops', 'Das Kupferrad ist meins. Für einen Glutdrops dreh ich, bis dem Karussell schlecht wird.'), ...kinder, eltern],
  punkte,
  dinge: {
    [M('marke')]: { name: 'Fabrikmarke', text: 'Geprägt in der Mini-Fabrik. Herr Bolzenthal am Kesselplatz lässt damit ans Schaltpult, Frau Zahn tauscht drei gegen eine Mütze.', stapel: 9, bild: B('d-marke-messing') },
    [M('muetze')]: { name: 'Schiebermütze', text: 'Tweed, Größe Heizer. Das Personal im Reich der Maschinen grüßt zurück.', stapel: 5, platz: 'kopf', tags: ['schiebermuetze'], bild: B('d-muetze'), zeichne: { bild: B('t-muetze') } },
  },
  sammlungen: { [MARKEN]: { name: 'Fabrikmarken', text: 'Drei Metalle, eine kleine Fabrik.', bild: B('d-marke-messing'), belohnung: [{ alle: true, text: 'Messing, Kupfer, Eisen', wirkung: { sats: 600, laune: 4 } }],
    eintraege: [['messing', 'Messing'], ['kupfer', 'Kupfer'], ['eisen', 'Eisen']].map(([id, name]) => ({ id: M(`marke-${id}`), name: `Marke aus ${name}`, text: 'Zahnkranz, Loch in der Mitte, auf der Rückseite die Jahreszahl 1880.', hinweis: 'Die Mini-Fabrik prägt, wenn alle drei Räder laufen. Jede Marke ist aus einem anderen Metall.', bild: B(`d-marke-${id}`), von: 'Ausgabe der Mini-Fabrik' })) } },
  minute(k) { // fertig geprägt: Die Marke liegt unten an der Tür, bis sie jemand holt
    const f = k.s.flags[M('fabrik')]; if (f == null || absMin(k.l) - f < STANZT) return;
    delete k.s.flags[M('fabrik')]; k.s.flags[M('marke-da')] = Math.min(3, da(k) + 1);
    if (k.orte.has(MF)) wirke({ sagt: 'Klack. Unten an der Tür der kleinen Fabrik liegt eine Marke.', ton: 'coin' }, k);
  },
};
