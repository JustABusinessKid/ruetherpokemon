// Ibiza-Welt: Wer redet, und wer müsste erst herkommen? Ein Würfel mit kunst: '<art>' (chance in kern.js) hängt davon ab, wer von denen, die gerade
// zusammenstehen, das Wort führt: der mit der besten Aussicht, mit seinem eigenen Pegel und seinen eigenen Sachen. Die Figur merkt sich, mit wem sie
// verhandelt hat (merk: redner, rednerGut, rednerUm). Fehlt für eine Option einer, der woanders ist, steht sie blass da, und ein Tipp ruft ihn (welt.js rufe).
import { REG, MIN_MS, gilt, als, chance, aktivVon, rufname } from './kern.js';

// Kunst → Rüther → [Aufschlag, was man vorher über ihn liest, warum es klappte, warum nicht]
export const KUNST = {
  handeln: {
    ramona: [0.22, 'handelt gut', 'Ramona hat nur eine Augenbraue gehoben.', 'Nicht einmal Ramona. Heute ist der Preis aus Stein.'],
    hildegard: [0.02, 'rechnet in D-Mark', 'Hildegard hat laut in D-Mark gerechnet.', 'Hildegard fand den Preis eigentlich ganz fair.'],
    micha: [-0.04, 'zeigt Preise im Netz', 'Micha hat den Preis im Netz gezeigt. Wortlos.', 'Micha hatte kein WLAN. Also kein Argument.'],
    viktor: [-0.06, 'klärt erst das Prinzip', 'Viktor hat geredet, bis Ruhe billiger war.', 'Viktor wollte erst das Prinzip klären.'],
    christian: [-0.12, 'bietet Bitcoin', 'Christian hat Bitcoin geboten. Bar war ihnen lieber.', 'Christian hat in Bitcoin geboten.'],
  },
  bluff: {
    christian: [0.2, 'blufft gut', 'Christian hat nicht einmal geblinzelt.', 'Christian hat geblinzelt.'],
    ramona: [0.06, 'bleibt kühl', 'Ramona hat es gesagt, als stünde es im Vertrag.', 'Ramona fand es unter ihrer Würde. Man sah es.'],
    micha: [-0.06, 'nuschelt', 'Micha hat genuschelt. Das klang amtlich.', 'Micha hat genuschelt.'],
    viktor: [-0.06, 'erklärt zu viel', 'Viktor hat es so lange erklärt, bis es stimmte.', 'Viktor hat Fußnoten angefügt.'],
    hildegard: [-0.18, 'kann nicht lügen', 'Hildegard wurde rot. Man hielt es für Sonne.', 'Hildegard hat alles zugegeben. Auch Älteres.'],
  },
  mitleid: {
    hildegard: [0.22, 'bekommt Mitleid', 'Hildegard hat nur geschaut. Das reichte.', 'Selbst Hildegards Blick hilft heute nicht.'],
    micha: [0.08, 'sieht verloren aus', 'Micha sah aus wie ohne WLAN. Das rührt.', 'Micha sah aus wie immer.'],
    christian: [-0.04, 'grinst dabei', 'Christian hat gegrinst. Es ging trotzdem.', 'Christian hat dabei gegrinst.'],
    ramona: [-0.06, 'bittet ungern', 'Ramona hat „bitte“ gesagt. Das kommt selten vor.', 'Ramonas „bitte“ klang wie eine Rechnung.'],
    viktor: [-0.1, 'bittet wie ein Antrag', 'Viktor stellte einen Antrag. Genehmigt.', 'Viktors Bitte hatte drei Absätze.'],
  },
  ausdauer: {
    viktor: [0.22, 'hält lange durch', 'Viktor war noch nicht fertig. Die anderen schon.', 'Viktor hat zum ersten Mal zuerst aufgehört.'],
    ramona: [0.04, 'gibt ungern nach', 'Ramona ist einfach stehen geblieben.', 'Ramona hatte noch einen Termin.'],
    hildegard: [0, 'redet vom Wetter', 'Hildegard kam vom Wetter auf alles andere.', 'Hildegard kam vom Thema ab. Zum Essen.'],
    christian: [-0.06, 'bekommt Durst', 'Christian hatte Durst und blieb trotzdem.', 'Christian hatte Durst.'],
    micha: [-0.12, 'verliert die Lust', 'Micha ist geblieben. Sein Akku war leer.', 'Micha war innerlich schon weg.'],
  },
  technik: {
    micha: [0.25, 'kennt sich aus', 'Micha hat es aus- und eingeschaltet. Fachmännisch.', 'Micha kennt das Modell nicht. Das nimmt er persönlich.'],
    christian: [0.04, 'kennt ein Video dazu', 'Christian kannte ein Video dazu.', 'Christians Video dazu war von 2009.'],
    ramona: [-0.04, 'drückt alles', 'Ramona hat alles gedrückt. Eins war richtig.', 'Ramona hat alles gedrückt.'],
    viktor: [-0.06, 'diskutiert mit dem Gerät', 'Viktor hat diskutiert. Das Gerät gab nach.', 'Das Gerät hatte die besseren Argumente als Viktor.'],
    hildegard: [-0.08, 'wischt es erst ab', 'Hildegard hat es abgewischt. Jetzt geht es.', 'Hildegard hat es abgewischt. Jetzt ist es nur sauber.'],
  },
};
// Was einer ruft, wenn man ihn holt, und was er sagt, wenn er da ist
export const RUFT = {
  christian: ['Ich komme. Mein Glas auch.', 'Da bin ich. Worum geht es, um Geld?'], hildegard: ['Ich komme schon! Ist was passiert?', 'So. Hat hier schon jemand gegessen?'], viktor: ['Ich komme. Unter Protest.', 'Da bin ich. Ich bin dagegen.'],
  ramona: ['Was wollen die dafür haben?', 'Lasst mich mal.'], micha: ['Gleich. … Ja, gleich!', 'Bin da. Wie heißt hier das WLAN?'],
};
const um = k => Math.floor(k.l.ms / MIN_MS), merkVon = k => (k.f?.id && k.s.merk[k.f.id]) || {};
const kann = (kunst, wer) => KUNST[kunst]?.[wer] || [0, 'redet', '', ''];
const wurf = (c, k, wer) => { // dieselbe Chance, wenn dieser eine redet: sein Talent, sein Zustand, seine Kleidung und was die Figur von ihm noch weiß
  const m = merkVon(k), alt = m.redner === wer ? (m.rednerGut ? 0.06 : -0.06) : 0;
  return als(k.s, wer, () => chance({ ...c, kunst: null, basis: (c.basis ?? 0.5) + kann(c.kunst, wer)[0] + alt }, k));
};
const bester = (c, k, l) => l.map(wer => ({ wer, p: wurf(c, k, wer) })).sort((a, b) => b.p - a.p)[0] || null;
export const redner = (c, k) => (c?.kunst && k.team?.length ? bester(c, k, k.team) : null);
const fehlende = k => (k.wo ? k.alle.filter(p => !k.team.includes(p) && k.wo(p)) : []); // k.wo gibt es nur mit Ansicht: welt.js kx
const stoert = (c, k, wer) => aktivVon(k.s, wer).find(z => c.zustand?.[z] < 0);

// Vor dem Wurf: wer redet, was er kann, was ihn stört, wie es steht
const aussicht = p => (p >= 0.7 ? 'Gute Aussicht' : p >= 0.45 ? 'Kann klappen' : p >= 0.25 ? 'Wackelig' : 'Kaum Aussicht');
export function vorher(c, k) {
  const R = redner(c, k), z = R && stoert(c, k, R.wer), m = merkVon(k);
  return R ? `${rufname(R.wer)} ${kann(c.kunst, R.wer)[1]}${z ? `, ist aber ${REG.zustaende.get(z).name.toLowerCase()}` : m.redner === R.wer ? (m.rednerGut ? ', man kennt sich' : ', man erinnert sich') : ''}. ${aussicht(R.p)}.` : '';
}
// Nach dem Wurf: warum. Dazu merkt sich die Figur, mit wem sie es zu tun hatte
export function nachher(c, k, R, gut) {
  if (!R) return '';
  if (REG.figuren.has(k.f?.id)) Object.assign(k.s.merk[k.f.id] ||= {}, { redner: R.wer, rednerGut: gut ? 1 : 0, rednerUm: um(k) });
  const z = !gut && stoert(c, k, R.wer), b = !gut && bester(c, k, fehlende(k));
  return `${kann(c.kunst, R.wer)[gut ? 2 : 3]}${z ? ` Dazu noch ${REG.zustaende.get(z).name.toLowerCase()}.` : ''}${b && b.p >= R.p + 0.1 ? ` Mit ${rufname(b.wer)} wäre es leichter.` : ''}`.trim();
}
// Beim nächsten Besuch (frühestens nach einer Stunde) fragt sie einmal nach dieser Person
export function gruss(k) {
  const m = merkVon(k), wer = m.redner;
  if (!KUNST.handeln[wer] || m.rednerUm == null || um(k) - m.rednerUm < 60 || !REG.figuren.has(k.f.id)) return '';
  delete m.rednerUm;
  const n = rufname(wer);
  return k.team.includes(wer) ? (m.rednerGut ? `„Ah, ${n}! Heute passe ich besser auf.“` : `„${n}. Neuer Versuch?“`) : m.rednerGut ? `„Wo steckt ${n}? Das war ein gutes Gespräch.“` : `„Heute ohne ${n}? Ich beschwere mich nicht.“`;
}

// Höchstens eine blasse Zeile je Blatt: zuerst eine Option, die nur mit einem Abwesenden geht, sonst der, der hier deutlich besser reden würde
const zeile = (wer, text, k, was = '') => { const w = k.wo(wer); return { text, aus: true, ruf: wer, icon: { gesicht: wer }, klein: w.kommt ? `${rufname(wer)} kommt schon.` : `${was}${rufname(wer)} ${w.text}, ${w.m} m. Antippen ruft.` }; };
export function ruflinie(o, k, text) {
  if (o.ohneRuf) return null; // dafür lohnt es nicht, jemanden zu holen
  const l = fehlende(k).filter(p => gilt(o.wenn, { ...k, team: [...k.team, p] })).sort((a, b) => k.wo(a).m - k.wo(b).m);
  return l.length ? zeile(l[0], text(), k) : null;
}
export function mitBesserem(e, l, k) { // l: die fertigen Zeilen eines Eintrags
  let vor = ''; // redet überall derselbe, steht nur in der ersten Zeile, was er kann; darunter nur noch, wie es steht
  for (const z of l) if (z.klein && !z.ruf) { const s = z.klein.split('. ')[0]; if (s === vor) z.klein = z.klein.slice(s.length + 2); vor = s; }
  if (l.some(z => z.ruf) || !fehlende(k).length) return l;
  for (const [n, z] of l.entries()) {
    const c = !z.aus && e.wahl[z.i].chance, R = redner(c, k), b = R && bester(c, k, fehlende(k));
    if (b && b.p >= R.p + 0.1) return [...l.slice(0, n + 1), zeile(b.wer, `${rufname(b.wer)} dazuholen`, k, `${rufname(b.wer)} ${kann(c.kunst, b.wer)[1]}. `), ...l.slice(n + 1)];
  }
  return l;
}
