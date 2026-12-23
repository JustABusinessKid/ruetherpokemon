// „Liegen-Krieg“ am Pool Palace (Außenkarte, bis zu drei Rüther). Acht umkämpfte Liegen: Wer die Mehrheit (fünf) HALTEN ms lang hält, während der
// Poolboy herumgeht und aufschreibt, hat gewonnen; nach sechs Minuten zählt er so oder so durch. Eigene Mechanik:
//   Tauschen: eigenes Handtuch hin, fremdes in die Hand. Herumlaufen darf jeder; auffällig ist nur, wer gerade tauscht oder ein fremdes
//   Handtuch trägt, und nur für die, denen es gehört (WEM); der Poolboy achtet nur aufs Tragen. Erwischt = ihr Handtuch liegt wieder auf der Liege.
//   Das fremde Handtuch ist die Ablenkung: geworfen läuft sein Besitzer hinterher. Am Handtuchwagen wird daraus ein frisches eigenes.
//   Die Gegenseite legt auf ihren Runden nach. Dosenbier hält Engländer auf, nach dem dritten schlafen sie ein.
//   Durchmarsch: Ab ALARM_AB Liegen steht die Bossa auf. So viele Engländer, wie Rüther dabei sind, laufen gezielt eure Liegen ab und legen
//   für alle nach, bis ihr nur noch ALARM_AUS haltet; dann gehen sie zurück an die Bar und kommen beim nächsten Mal wieder.
import { buehne } from '../buehne.js';
import OUT from '../../../quest/ibiza.js';
import { A, BASIS, alle, sagt, melde, start, nachschub } from './gemeinsam.js';
import { ansage, nah } from '../ansage.js';

const KREIS = { e: 'eng', f: 'eng', r: 'rub', s: 'rub', m: 'kra', n: 'kra' }, LIEGEN = Object.keys(KREIS).join('');
const WEM = { 'iw-tuchtrupp': ['eng'], 'mutter-rubbert': ['rub'], 'vater-rubbert': ['rub'], maita: ['kra'], 'iw-poolboy': ['eng', 'rub', 'kra'] };
export const MEHRHEIT = 5, BIER_VOLL = 3, ALARM_AB = 6, ALARM_AUS = 5, HALTEN = 25_000;
const ALARM_PAUSE = 12_000, BAR = { x: 51, y: 117 }; // so lange bleibt die Bar nach einem Einsatz sitzen; hier kommen sie her
const WENIGE = { 1: 5, 2: 2 }; // kleinere Reisegruppe: Die Gegenseite legt entsprechend langsamer nach
const RUHIG = new Set(['patrol', 'suspicious', 'investigate', 'distracted']);

// Wessen Handtuch hat die Einheit gerade am Wickel? Getragen, oder sie tauscht es in diesem Moment
export function beute(st, u) {
  if (u.thing === 'fremd') return KREIS[st.objs[u.thingFrom]?.ch] || null;
  return u.busy?.kind === 'use' ? KREIS[st.objs[u.busy.obj]?.ch] || null : null;
}
export const gehalten = st => alle(st, LIEGEN).filter(o => o.count > 0).length;

// Zwischen sechzig gemalten Liegen sah man die acht umkämpften nicht: Über jeder steht ein Fähnchen in der Farbe des Besitzers, über den eigenen ein Haken
const FAHNE = { eng: '#E0634C', rub: '#F28FB0', kra: '#F4E8C8' };
function male(ebene, st, V) {
  if (ebene !== 'oben') return;
  const g = V.g, R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  for (const o of alle(st, LIEGEN)) {
    const wir = o.count > 0, x = (o.x + 0.5) * V.TILE, y = o.y * V.TILE - 22 + (wir ? 0 : Math.round(Math.sin(V.rt / 300 + o.x) * 2));
    R(V.INK, x - 2, y + 4, 4, 18); R(V.INK, x - 2, y - 8, 22, 15); R(wir ? V.TEAL : FAHNE[KREIS[o.ch]], x, y - 6, 18, 11);
    if (wir) { for (const [a, b] of [[4, -1], [6, 1], [8, -1], [10, -3], [12, -5]]) R(V.INK, x + a, y + b, 3, 3); }
  }
}
// Was jetzt dran ist, immer für den nächsten Rüther, der gerade nichts tut: Handtuch holen, auflegen, fremdes am Wagen gegen ein frisches tauschen.
// Gezeigt wird keine Liege, neben der ihr Besitzer steht oder auf die er schaut
const zeigt = st => {
  const n = gehalten(st), u = st.units.find(x => !x.busy && !x.intent && !x.path.length && !x.held && !x.down) || st.units[st.regie.wer], fuer = l => l.map(o => ({ ...o, wer: u.i }));
  if (u.thing === 'fremd') return { text: 'Fremdes Handtuch tauschen: Handtuchwagen', zu: fuer(alle(st, 'w')) };
  if (u.thing !== 'eigen') return { text: 'Handtuch holen: Stapel', zu: fuer(alle(st, 'h')) };
  const vergeben = new Set(st.units.filter(x => x !== u).map(x => x.intent?.obj ?? x.busy?.obj)), l = nah(st, u, alle(st, LIEGEN).filter(o => !o.count && !vergeben.has(o.id)).map(o => ({ ...o, wer: u.i }))), frei = l.filter(o => !st.enemies.some(e => !e.gone && e.state !== 'sleep' && WEM[e.type]?.includes(KREIS[o.ch]) && !(st.time < st.iw.satt[e.i]) && Math.hypot(e.x - o.x - 0.5, e.y - o.y - 0.5) < (st.regie.kegel.has(o.y * st.w + o.x) ? 9 : 4)));
  if (n >= MEHRHEIT) return { text: `Fünf Liegen halten: noch ${Math.max(0, Math.ceil((st.iw.seit + HALTEN - st.time) / 1000)) || HALTEN / 1000} Sekunden` }; // ab sechs steht die Bar auf: Wer mehr will, probiert es selbst
  return frei.length ? { text: `Handtuch auflegen: Liege (${n} von ${MEHRHEIT})`, zu: frei.slice(0, 1) } : { text: 'Kurz warten: Die Besitzer schauen hin' };
};
const regie = {
  male,
  offen: st => st.time - st.iw.seit < HALTEN,
  sieht(st, e, u) { const w = WEM[e.type]; if (st.time < st.iw?.satt[e.i]) return false; return w ? w.includes(beute(st, u)) && !(e.type === 'iw-poolboy' && u.thing !== 'fremd') : Math.hypot(e.x - u.x, e.y - u.y) < 2.6; }, // dem Poolboy fällt nur auf, wer ein fremdes Handtuch trägt; der Animateur greift nur, wer ihm zu nahe kommt, und ist danach eine Weile zufrieden
  vorab(st, dt, ev, K) {
    const S = start(st, () => ({ ...(st.units.length < 2 && { allein: st.timeLimit += 120_000 }), trug: [], bier: {}, satt: {}, legt: {}, alarm: false, ruhe: 0, seit: Infinity, warm: false, rufe: [120_000, 60_000, 20_000] })), liegen = alle(st, LIEGEN);
    for (const o of liegen) o.free = false; // nachgelegt oder zurückgeholt: das nächste Tauschen kostet wieder ein eigenes Handtuch
    // Wer hat gerade geworfen? Die Landung soll wissen, wessen Handtuch da fliegt
    for (const p of st.pending) if (p.kind === 'dud' && p.thing === 'fremd' && !p.kreis) { const i = st.units.findIndex((u, k) => S.trug[k] && !u.thing); p.kreis = S.trug[i] || 'eng'; }
    st.units.forEach((u, i) => { S.trug[i] = u.thing === 'fremd' ? beute(st, u) : null; });
    // Der Wecker der Engländer ist verstellt: Der Nachschub verschläft
    if (alle(st, 'k')[0]?.count && !S.verschlafen) { S.verschlafen = true; S.spaeter = S.spaeter.filter(n => n.ab > 1e9); } // die an der Bar sind schon wach
    nachschub(st, ev);
    for (const e of st.enemies) if (S.bier[e.i] >= BIER_VOLL && e.state === 'patrol') { e.state = 'sleep'; sagt(ev, e, 'Zzz … Football …'); }
    st.enemies.forEach((e, i) => {
      if (e.state === 'talk') S.satt[i] = st.time + (WEM[e.type] ? 60_000 : 1e9); // wer gerade geschimpft hat, hat eine Weile genug; der Animateur macht es nur einmal
      const legt = st.variant.enemies[i]?.resets; // wer nachgelegt hat, holt erst ein neues Handtuch: so lange legt er nichts nach
      if (!legt) return;
      if (e.task?.kind === 'reset') S.legt[i] = st.time + (st.variant.enemies[i].bar ? st.mission.nachlegen * 0.3 : st.mission.nachlegen * (WENIGE[st.units.length] || 1)); else e.opt.resets = st.time < S.legt[i] ? null : legt;
    });
    const n = gehalten(st), rest = st.timeLimit - st.time;
    bar(st, S, n, ev, K);
    // Die Mehrheit: Der Poolboy geht einmal herum. Fällt sie, fängt er wieder von vorn an
    if (n < MEHRHEIT) { if (S.seit < Infinity) melde(ev, 'Eine ist wieder weg. Der Poolboy streicht durch, was er notiert hat.'); S.seit = Infinity; S.warm = false; }
    else if (S.seit === Infinity) { S.seit = st.time; melde(ev, `Fünf! Der Poolboy geht herum und schreibt auf. Haltet sie ${HALTEN / 1000} Sekunden.`); }
    else if (!S.warm && st.time - S.seit > HALTEN - 10_000) { S.warm = true; melde(ev, 'Noch zehn Sekunden, er ist auf der anderen Seite vom Pool.'); }
    if (S.rufe.length && rest <= S.rufe[0]) { const t = S.rufe.shift(); melde(ev, `Noch ${t >= 60_000 ? `${t / 60_000} ${t === 60_000 ? 'Minute' : 'Minuten'}` : '20 Sekunden'} bis zur Zählung. Ihr haltet ${n} von ${liegen.length}.`); }
    if (rest <= 0 && n >= MEHRHEIT) K.end(st, 'success', 'time', ev); // lange genug gehalten: finish 'goal' der Engine
  },
  wurf(st, p, ev, K) {
    const S = st.iw, bier = p.thing === 'bier', nah = st.enemies
      .filter(e => RUHIG.has(e.state) && K.dist(e, p) <= p.r && (bier ? e.type === 'iw-tuchtrupp' : e.type !== 'iw-poolboy' && WEM[e.type]?.includes(p.kreis)))
      .sort((a, b) => K.dist(a, p) - K.dist(b, p)).slice(0, 2);
    ev.push({ type: 'noise', kind: 'fizz', x: p.x, y: p.y, r: p.r, enemies: nah.map(e => e.i) });
    for (const e of nah) {
      if (bier) S.bier[e.i] = (S.bier[e.i] || 0) + 1;
      K.setTask(st, e, { kind: bier ? 'insider' : 'handtuch', to: { x: p.x, y: p.y }, near: 1, ms: p.ms }, ev, bier ? 'Oi! Free beer!' : 'Das ist doch MEIN Handtuch!');
    }
    return true;
  },
};

// Die Bossa steht auf (siehe oben): Gegner mit „bar“ sitzen drinnen (gone), bis zu viele Liegen den Rüthern gehören
function bar(st, S, n, ev, K) {
  const leute = st.enemies.filter((e, i) => st.variant.enemies[i]?.bar && st.variant.enemies[i].bar <= st.units.length && e.state !== 'sleep');
  if (!S.alarm && n >= ALARM_AB && st.time >= S.ruhe && leute.length) {
    S.alarm = true; melde(ev, `Ihr haltet ${n}. An der Bossa stehen sie auf und kommen nachlegen!`);
    leute.forEach((e, k) => { if (e.gone) Object.assign(e, { state: 'patrol', reason: null, gone: false, x: BAR.x + k + 0.5, y: BAR.y + 0.5, path: [], goal: null, suspicion: 0 }); });
    sagt(ev, leute[0], 'Oi! Lads! They’re taking the POOL!');
  } else if (S.alarm && n <= ALARM_AUS) { S.alarm = false; S.ruhe = st.time + ALARM_PAUSE; sagt(ev, leute[0] || st.enemies[0], 'Job done. Noch eine Runde!'); }
  for (const e of leute) if (!e.gone) {
    e.opt.resetAfter = S.alarm ? 0 : null; // im Einsatz gehen sie auf direktem Weg zur nächsten eurer Liegen
    if (!S.alarm && e.state === 'patrol' && K.dist(e, { x: BAR.x + 0.5, y: BAR.y + 0.5 }) < 2.2) Object.assign(e, { state: 'ko', reason: 'bar', gone: true });
  }
}

// ---------- Karte ----------
const liege = (tuch, lage, name, say) => ({ art: A(`tuch-${tuch}-${lage}`), fertig: A(`tuch-wir-${lage}`), name, ms: 2200, quiet: true, goal: true, needs: 'eigen', gives: 'fremd', done: 'Getauscht!', say });
const ENG = 'Liege der Engländer', RUB = 'Liege der Rubberts', KRA = 'Liege von Krämers';

// bar: k = kommt nur mit, wenn mindestens k Rüther dabei sind
const BARLEUTE = [1, 2, 3].map(k => ({ type: 'iw-tuchtrupp', at: [50 + k, 117], dir: 270, bar: k, ab: 1e12, resets: LIEGEN, confiscate: true, talks: 4000 }));

export const liegenkrieg = buehne('out', {
  ...BASIS, id: 'iw-liegenkrieg', name: 'Liegen-Krieg', place: 'Pool Palace', life: OUT.life, labels: [[58.9, 108.2, 'Stammplatz'], [47.6, 118.4, 'Bossa']],
  timeMs: 360_000, nachlegen: 150_000, regie: ansage(regie, zeigt),
  objective: { type: 'do', min: MEHRHEIT, label: `Liegen halten, ${MEHRHEIT} reichen`, art: A('tuch-wir-a') },
  texts: {
    success: 'Der Poolboy zählt zweimal und schreibt „Rüther“ auf sein Klemmbrett. Die Engländer sagen „fair play“ und bestellen eine Runde. Mutter Rubbert sagt, das Handtuch lag da zuerst. Hildegard liegt schon. Ab jetzt steht sie dafür um fünf auf.',
    fail: 'Der Pool gehört den anderen.',
    time: 'Der Poolboy hat durchgezählt, und es hat nicht gereicht. Ihr liegt auf dem Rasen, zwischen dem Aschenbecher und der Außendusche. Mutter Rubbert winkt.',
  },
  lines: {
    'mutter-rubbert': { sus: ['Moment. Das ist doch mein Blümchenmuster.'], talk: ['Hier ist reserviert. Seit sechs Uhr. Eigentlich seit 1998.', 'Wir legen uns gleich hin. Nach dem zweiten Frühstück.'], take: ['Das nehm ich wieder mit. Und du setzt dich zu uns, es gibt Fischplatte.', 'Finger weg, das ist das gute vom Küstenbengel!'], reset: ['Da ist mir wohl was verrutscht.', 'Reserviert ist reserviert.'] },
    'vater-rubbert': { sus: ['Na? Suchst du auch noch eine Liege?'], talk: ['Ich halt hier nur den Platz warm. Seit Dienstag.', 'Die Mutter sagt: nicht aufstehen. Also steh ich nicht auf.'], take: ['Lass liegen, Junge. Sonst muss ich aufstehen.'] },
    maita: { sus: ['Entschuldigung? Das sind unsere.'], talk: ['Die Liegen sind reserviert. Alle vier. Auch die zwei, die man nicht sieht.', 'Wir liegen da gar nicht. Wir haben sie nur.'], take: ['Das ist ägyptische Baumwolle. Bitte nicht am Boden.', 'Das kommt zurück. Jörg erklärt euch gleich, was das kostet.'], reset: ['Es lag schräg. Ich sehe das.'] },
    animateur: { talk: ['Wassergymnastik in zwei Minuten! Und die Arme!', 'Handtuch-Yoga! Du hast ja schon eins!'] },
  },
  things: {
    eigen: { art: A('eigen'), label: 'Unser Handtuch' },
    fremd: { art: A('fremd'), label: 'Fremdes Tuch', throw: { range: 6, r: 9, ms: 6500, text: 'Flapp!' } },
    bier: { art: 'q-dose', label: 'Dosenbier', throw: { range: 6, r: 8, ms: 11_000, text: 'Zisch!' } },
  },
  legend: {
    e: liege('eng', 'a', ENG, 'Gefaltet wie eine Fahne. Runter damit.'), f: liege('eng', 'b', ENG, 'Lauwarm. Vom Bier, nicht vom Liegen.'),
    r: liege('rub', 'a', RUB, 'Blümchen. Drunter liegt noch ein Schälchen Kartoffelsalat.'), s: liege('rub', 'b', RUB, 'Das Handtuch hat ein Namensschild. Mit Zimmernummer.'),
    h: { art: A('stapel'), name: 'Unsere Handtücher', ms: 700, quiet: true, gives: 'eigen', say: 'Hildegard hat zwanzig eingepackt und auf zwei Stapel verteilt. Für alle Fälle.' },
    w: { art: A('wagen'), name: 'Handtuchwagen', ms: 1200, quiet: true, needs: 'fremd', gives: 'eigen', done: 'Alt gegen frisch.', say: 'Ein Handtuch rein, eins raus. Fragt keiner.' },
    b: { art: A('kuehlbox'), name: 'Christians Kühlbox', ms: 900, quiet: true, gives: 'bier', say: 'Zwanzig Cent investiert, eine Liege gewonnen. Plus 70 Prozent.' },
    g: { art: A('glocke'), name: 'Glocke an der Bossa', ms: 1500, quiet: true, n: 99, cd: 40_000, fuse: { ms: 2500, r: 15, text: 'FISCHPLATTE!' }, done: 'Gleich läutet es.', say: 'Wenn die läutet, stehen sogar Rubberts auf.' },
    k: { art: A('wecker'), name: 'Wecker der Engländer', ms: 5000, quiet: true, done: 'Verstellt!', say: 'Auf halb zwölf. Der Rest vom Trupp schläft heute aus.' },
    q: { art: A('regeln'), name: 'Poolordnung', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Das Reservieren von Liegen ist verboten.“ Darunter hängt ein Handtuch.' },
  },
  start: [58, 109],
  setze: { e: [[50, 96], [57, 92], [44, 106], [49, 112]], f: [[42, 100]], r: [[57, 106]], s: [[60, 104], [54, 110]], h: [[60, 111], [45, 94]], b: [[57, 111]], w: [[47, 94], [46, 110], [62, 98]], g: [[51, 116]], k: [[60, 91]], q: [[61, 113]] },
  layoutId: 'pool', layout: { name: 'Pool Palace' },
  variants: [{
    id: 'handtuchtrupp', name: 'Der Handtuchtrupp', desc: 'Zwei Engländer laufen Streife und legen nach, bei Halbzeit kommt Verstärkung aus den Zimmern. Mutter Rubbert pendelt zwischen ihren Liegen, Vater Rubbert hält eine persönlich warm.',
    enemies: [
      { type: 'iw-tuchtrupp', at: [49, 94], dir: 0, resets: 'ef', confiscate: true, talks: 4000, patrol: [[49, 95, 5000, 90], [55, 91, 2500, 0], [58, 93, 5000, 180], [62, 93, 2500, 90]] },
      { type: 'iw-tuchtrupp', at: [41, 101], dir: 90, resets: 'ef', confiscate: true, talks: 4000, patrol: [[41, 101, 5000, 0], [42, 107, 4000, 0], [47, 112, 5000, 0], [42, 109, 2500, 180]] },
      { type: 'iw-tuchtrupp', at: [48, 113], dir: 0, resets: 'ef', confiscate: true, talks: 4000, ab: 180_000, abText: 'Halbzeit. Aus den Zimmern kommt frischer Handtuchtrupp.', fest: true, patrol: [[52, 115, 1500, 0], [48, 113, 5000, 90], [43, 107, 5000, 0], [41, 101, 3000, 90]] },
      { type: 'mutter-rubbert', at: [58, 106], dir: 0, resets: 'rs', confiscate: true, talks: 4500, patrol: [[59, 105, 5000, 0], [56, 107, 4500, 0], [56, 110, 5000, 180], [60, 107, 3000, 270]] },
      { type: 'vater-rubbert', at: [55, 111], dir: 180, blocker: true, confiscate: true, talks: 5000, look: [180, 225] },
      { type: 'iw-poolboy', at: [62, 101], dir: 270, confiscate: true, talks: 4000, patrol: [[63, 101, 2500], [62, 95, 2500], [54, 91, 2500], [46, 95, 2500], [41, 103, 2500], [46, 95, 1000], [54, 91, 1000], [62, 95, 1000]] },
      { type: 'animateur', at: [62, 105], dir: 180, talks: 5000, patrol: [[63, 104, 4000], [63, 97, 4000]] },
      ...BARLEUTE,
    ],
  }, {
    id: 'laenderspiel', name: 'Länderspiel', desc: 'An der Bossa läuft Fußball. Fällt ein Tor, schauen alle Engländer zur Bar und lassen ihre Handtücher Handtücher sein. Dafür haben Krämers zwei Liegen belegt, und Maita übersieht nichts, was geradeaus liegt.',
    over: { nachlegen: 150_000, takt: { a: 19_000, b: 9000, at: [48, 117], label: 'Torjubel an der Bar' },
      intro: 'Acht gute Liegen hat der Pool, und auf keiner liegt ein Rüther-Handtuch. Zwei gehören Krämers, die gar nicht liegen wollen, sondern nur haben. Der Poolboy zählt gleich durch, und an der Bossa läuft Fußball.' },
    patch: [[50, 96, '.'], [49, 94, 'e'], [57, 92, 'm'], [60, 104, '.'], [64, 99, 'n'], [62, 98, '.'], [66, 97, 'w']],
    enemies: [
      { type: 'iw-tuchtrupp', at: [51, 93], dir: 180, resets: 'ef', confiscate: true, talks: 4000, takt: true, patrol: [[51, 95, 5000, 180], [47, 96, 3000, 0], [47, 92, 3000, 90]] },
      { type: 'iw-tuchtrupp', at: [41, 101], dir: 90, resets: 'ef', confiscate: true, talks: 4000, takt: true, patrol: [[41, 101, 5000, 0], [42, 107, 4000, 0], [41, 104, 2000, 90]] },
      { type: 'iw-tuchtrupp', at: [48, 113], dir: 0, resets: 'ef', confiscate: true, talks: 4000, takt: true, patrol: [[48, 113, 5000, 0], [52, 115, 3000, 180], [45, 109, 4000, 270]] },
      { type: 'maita', at: [61, 95], dir: 180, resets: 'mn', confiscate: true, talks: 5000, patrol: [[59, 93, 7000, 180], [62, 97, 3000, 45], [63, 100, 7000, 0]] },
      { type: 'mutter-rubbert', at: [56, 108], dir: 90, resets: 'rs', confiscate: true, talks: 4500, patrol: [[56, 107, 5000, 0], [56, 110, 5000, 180], [60, 108, 3000, 180]] },
      { type: 'iw-poolboy', at: [62, 103], dir: 270, confiscate: true, talks: 4000, patrol: [[62, 103, 3000], [62, 95, 3000], [54, 91, 3000], [46, 95, 3000], [54, 91, 1000], [62, 95, 1000]] },
      { type: 'animateur', at: [41, 104], dir: 0, talks: 6000, patrol: [[41, 104, 3500], [45, 110, 3500]] },
      ...BARLEUTE,
    ],
  }],
});
// Krämers Liegen gibt es nur beim Länderspiel, die Legende kennt sie immer (patch setzt die Zeichen)
liegenkrieg.legend.m = liege('kra', 'a', KRA, 'Mit Monogramm. Das Waschetikett ist auch ein Monogramm.');
liegenkrieg.legend.n = liege('kra', 'b', KRA, 'Noch die Falten vom Laden drin. Hier lag nie einer.');
