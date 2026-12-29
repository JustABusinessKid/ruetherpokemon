// Ibiza-Welt, Paket „familie“, Punkt 4: Krämers machen hier Urlaub. Maita (echtes Gesicht) belegt um zwanzig vor sieben die Liegen und
// achtet auf Status, Jörg (gezeichnet) erklärt an der Poolbar, was das Zimmer normalerweise kostet, und ist sehr gern Apotheker. Sie
// treten zu zweit auf. Zeit haben sie auch hier nicht: Wer sich verabredet, wird über Urlaubstage hinweg verschoben und abgesagt, mit
// Ausreden aus ihrem Tagesprogramm. Wer dranbleibt und sich ihren Respekt verdient (Ruf „kraemer“), bekommt eine Stunde.
import { WT, hat, minuten, wirke, schreibe } from '../kern.js';
import { plan, figur, bilder, SCHOEN, REGEN, FLUT, NACHFLUT, an, TSCHUESS } from './hilfe.js';

const MA = 'familie-maita', JO = 'familie-joerg';
const MO_WEG = { weg: true, wenn: { tag: 'mo', nicht: FLUT } }; // montags Ausflug; bei Hochwasser fährt kein Bus
const TUCH = { form: 'handtuch', farbe: '#F4F1E4', bis: '19:00', name: 'Krämers Handtuch',
  nimm: { knopf: 'Einstecken', sagt: 'Weiß, schwer, mit nummerierter Edelstahlklammer. Das fällt auf.', wirkung: { gib: { handtuch: 1, 'familie-klammer': 1 }, merkeBei: { [MA]: { tuch: '+1' } }, ruf: { kraemer: -5 }, tagebuch: 'Ein Handtuch von Krämers eingesteckt. Mit Klammer.' } } };

// ---------- Die Verabredung ----------
// Stand im eigenen Teil des Spielstands (pakete.familie.kr): n Anfragen, a verbrauchte Ausreden (keine zweimal hintereinander), ab Absagen seit dem letzten Treffen, vs Verschiebungen,
// tr Treffen, letzt Tag des letzten Treffens, t = laufender Termin { art, tag, st: 'ok' (mit Bleistift) | 'fest', mv }
export const ART = {
  essen: { name: 'Abendessen', wo: 'Il Palazzo', um: '18:30', ab: '17:00', bis: '20:00', ort: 'dona-palazzo', akt: 'familie-treffen-essen', kleid: ' Abends trägt man dort lang.' },
  drink: { name: 'Drink', wo: 'Lobby-Bar', um: '21:30', ab: '20:00', bis: '22:30', ort: 'lobby-palace.bar', akt: 'familie-treffen-drink', kleid: '' },
  liege: { name: 'Liege daneben', wo: 'Pool, erste Reihe', um: '10:00', ab: '09:00', bis: '12:30', ort: 'pool-palace', akt: 'familie-treffen-liege', kleid: '' },
};
// Was an dem Wochentag auf dem Programm steht und dem Termin im Weg ist
const PROGRAMM = {
  essen: { mo: 'Montags ruht im Il Palazzo die Nonna. Wir essen dann im First. Mit Gold. Du verstehst.', fr: 'Freitags essen wir im Strandclub. Der Tisch ist seit Januar reserviert, und zwar für vier.' },
  drink: {},
  liege: { mo: 'Montag ist der Ausflug in die Altstadt. Da liegen wir nicht, da werden wir geführt.', mi: 'Mittwoch ist Tennis. Der Platz ist für eine Stunde gebucht, wir brauchen drei.' },
};
const AUSREDEN = {
  essen: ['Der Tisch im Il Palazzo ist für vier. Jana und Finn zählen doppelt.', 'An dem Abend sitzen Bekannte vom Nachbartisch bei uns. Wichtige Bekannte.', 'Jörg verträgt abends nichts Schweres. Und nichts Leichtes in Gesellschaft.',
    'Die Show fängt um acht an, und Maita braucht eine Stunde für die erste Reihe.', 'Wir haben an dem Abend schon reserviert. Für uns. Das war ein Versehen, lässt sich aber nicht ändern.',
    'Finn isst an dem Abend mit. Das kommt zweimal im Jahr vor, das müssen wir ausnutzen.', 'Maita hat an dem Tag ihren Termin im Zentropia. Danach darf sie zwei Tage nicht kauen.', 'Der Küchenchef hat Jörg gegrüßt. Wir möchten das an dem Abend vertiefen.'],
  drink: ['Jörg muss um zwanzig vor sieben raus. Die Liegen belegen sich nicht von selbst.', 'An dem Abend hat der Barkeeper Dienst, der Jörg kennt. Das wird dann privat.', 'Nach neun trinkt Maita nichts mehr. Außer es fragt jemand anders.',
    'Wir müssen an dem Abend die Fotos vom Tag sortieren. Es sind über vierhundert.', 'Jörg hat für den Abend ein Telefonat mit der Apotheke angesetzt. Die Vertretung findet den Schlüssel nicht.',
    'An dem Abend ist Vollmond. Den wollen wir vom Balkon aus sehen. Allein. Zu viert.', 'Jörg hält an dem Abend an der Bar einen kleinen Vortrag über Magnesium. Es haben sich schon Leute hingesetzt.', 'Wir packen an dem Abend die Koffer um. Der eine wiegt mehr als der andere. Das sieht man.'],
  liege: ['Die vierte Liege ist für die Taschen.', 'Jana braucht zwei Liegen. Eine für das Licht.', 'Auf der Liege daneben liegt schon Jörgs Zeitung. Seit Dienstag.',
    'Neben uns liegt an dem Tag ein Ehepaar aus Düsseldorf. Die kennen wir vom letzten Jahr. Vom Sehen.', 'Wir drehen die Liegen an dem Tag zur Sonne. Dann ist daneben kein Platz mehr.',
    'An dem Tag liegt Maita auf der linken Seite. Da darf links keiner liegen. Und rechts auch nicht.', 'Jörg testet an dem Tag vier Liegen im Vergleich. Er macht eine Tabelle.', 'Finn braucht den Schatten. Den ganzen.'],
};
const WETTER_AUSREDE = { regen: 'Bei dem Wetter hat Maita ihren Termin im Zentropia vorgezogen. Der geht dann bis abends.', flut: 'Bei Hochwasser verhandelt Jörg an der Rezeption über die Erstattung. Das dauert.' };
const BESTAETIGT = ['Passt! {wann}, {um} Uhr, {wo}. Ist fest eingetragen. Diesmal wirklich.', 'Super, wir freuen uns. {wann}, {um} Uhr, {wo}. Steht im Kalender. Mit Bleistift.', 'Bestätigt: {wann}, {um} Uhr, {wo}. Da kommt uns garantiert nichts dazwischen.', 'Perfekt. {wann}, {um} Uhr, {wo}. Das halten wir uns komplett frei.'];
const TAGNAME = { mo: 'Montag', di: 'Dienstag', mi: 'Mittwoch', do: 'Donnerstag', fr: 'Freitag', sa: 'Samstag', so: 'Sonntag' };
const wtVon = tag => WT[((tag % 7) + 7) % 7];
const wann = (k, tag) => (tag === k.l.tag ? 'heute' : tag === k.l.tag + 1 ? 'morgen' : tag === k.l.tag + 2 ? 'übermorgen' : `am ${TAGNAME[wtVon(tag)]}`);
const gross = s => s[0].toUpperCase() + s.slice(1);

export const krLeer = () => ({ n: 0, a: 0, ab: 0, vs: 0, tr: 0, letzt: -1, t: null });
export function krClean(r) {
  const p = r && typeof r === 'object' && !Array.isArray(r) ? r : {}, z = (v, max = 1e6) => Math.max(0, Math.min(max, Math.floor(+v) || 0));
  const t = p.t && typeof p.t === 'object' && ART[p.t.art] && Number.isFinite(+p.t.tag) ? { art: p.t.art, tag: Math.floor(+p.t.tag), st: p.t.st === 'fest' ? 'fest' : 'ok', mv: z(p.t.mv, 9) } : null;
  return { n: z(p.n), a: z(p.a), ab: z(p.ab), vs: z(p.vs), tr: z(p.tr), letzt: Number.isFinite(+p.letzt) ? Math.floor(+p.letzt) : -1, t };
}
export const KR = k => ((k.s.pakete.familie ||= {}).kr ||= krLeer());
// Die Auflösung muss man sich erarbeiten: drei Absagen aushalten und zehn Punkte Ruf bei Krämers
export const reif = k => KR(k).ab >= 3 && (k.s.ruf.kraemer || 0) >= 10;
const freierTag = (art, tag) => { while (PROGRAMM[art][wtVon(tag)]) tag++; return tag; };
const ausrede = (k, t) => { const kr = KR(k), L = AUSREDEN[t.art]; return (k.l.wetter?.flut && WETTER_AUSREDE.flut) || (k.l.wetter?.regen && WETTER_AUSREDE.regen) || L[kr.a++ % L.length]; };

export function frage(k, art) {
  const kr = KR(k);
  kr.n++;
  kr.t = { art, tag: k.l.tag + 1, st: 'ok', mv: 0 };
  const A = ART[art];
  k.kr = BESTAETIGT[kr.n % BESTAETIGT.length].replace('{wann}', gross(wann(k, kr.t.tag))).replace('{um}', A.um).replace('{wo}', A.wo);
  schreibe(k.s, k.l, `Krämers angefragt (${A.name}). Sie haben zugesagt. Mit Bleistift.`);
  return k.kr;
}
// Ein Schritt im Terminkalender der Krämers (jede Urlaubsminute und wenn man nachfragt): verschieben, absagen oder, wenn man es sich
// verdient hat, zusagen. → Nachricht | null. Läuft auch nach, wenn man Tage weg war.
export function schritt(k, gefragt = false) {
  const kr = KR(k), t = kr.t;
  if (!t) return null;
  const A = ART[t.art], jetzt = k.l.tag * 10000 + k.l.min, faellig = t.tag * 10000 + minuten(A.ab), ende = t.tag * 10000 + minuten(A.bis);
  let text;
  if (t.st === 'fest') {
    if (t.art === 'liege' && k.l.tag === t.tag && jetzt >= faellig && jetzt < ende && !k.l.wetter?.schoen) { t.tag = freierTag('liege', t.tag + 1); text = `Krämers: Bei dem Wetter liegen wir nicht. Gleiche Liege, ${wann(k, t.tag)}.`; }
    else if (jetzt < ende) return null;
    else { kr.t = null; wirke({ ruf: { kraemer: -4 } }, k); text = 'Krämers: Wir waren da. Du nicht. Schade. Wirklich. Das sagen wir nicht nur so.'; }
  } else if (!gefragt && jetzt < faellig) return null;
  else if (jetzt < ende && PROGRAMM[t.art][wtVon(t.tag)]) { const g = PROGRAMM[t.art][wtVon(t.tag)]; t.tag++; kr.vs++; text = `Krämers: ${g} Wir haben dich auf ${wann(k, t.tag)} geschoben.`; }
  else if (jetzt < ende && reif(k)) { t.st = 'fest'; text = `Krämers: Na gut. Es bleibt dabei: ${wann(k, t.tag)}, ${A.um} Uhr, ${A.wo}. Eine Stunde. Danach müssen wir direkt los.${A.kleid}`; }
  else if (jetzt < ende && !t.mv && kr.n % 2 === 1) { const g = ausrede(k, t); t.tag++; t.mv = 1; kr.vs++; text = `Krämers: Kleine Änderung. ${g} Wir haben dich auf ${wann(k, t.tag)} geschoben.`; }
  else { const g = ausrede(k, t); kr.ab++; kr.t = null; wirke({ sats: 21 }, k); text = `Krämers: Wir müssen leider absagen. ${g} Das lässt sich nicht verschieben.`; }
  schreibe(k.s, k.l, text.length > 160 ? text.slice(0, text.lastIndexOf('. ', 158) + 1) : text); // das Tagebuch fasst 160 Zeichen: ganze Sätze
  if (!gefragt) k.meld.push({ art: 'text', text });
  return text;
}
// Treffen geht nur am Treffpunkt: Krämers sind laut Plan dort, und die Gruppe steht auch da (nicht unterwegs auf dem Weg dahin)
export const treffenJetzt = (k, art) => { const t = KR(k).t, A = ART[art]; return !!t && t.st === 'fest' && t.art === art && t.tag === k.l.tag && k.l.min >= minuten(A.um) - 30 && k.l.min < minuten(A.bis) && String(k.bei || '').startsWith(A.ort) && k.orte.has(A.ort); };
function treffenEnde(k) { const kr = KR(k); kr.tr++; kr.ab = 0; kr.letzt = k.l.tag; kr.t = null; }
const lassPlatzen = k => { KR(k).t = null; };

const GEMEINSAM = { sammle: { 'familie-album': 'familie-a-kraemer' }, flag: 'familie-kraemer-treffen', ruf: { kraemer: 5, familie: 2 }, sats: 2000, laune: 10, tagebuch: 'Krämers hatten Zeit. Eine Stunde. Danach mussten sie leider los.' };
const treffenAkt = (art, name, text, x, lohn) => ({ form: 'dauer', name, text, ort: ART[art].ort, min: 60, sek: 12, fertig: 'So. Das war nett. Wir müssen dann leider los.', ...x,
  ende: [{ wirkung: { ...GEMEINSAM, ...lohn } }, { wirkung: treffenEnde }], abbruch: [{ wirkung: { ruf: { kraemer: -3 }, sagt: 'Mitten im Satz aufgestanden. Das vergisst Maita nicht.' } }, { wirkung: lassPlatzen }] });
export const kraemerAkt = {
  'familie-treffen-essen': treffenAkt('essen', 'Abendessen mit Krämers', 'Eine Stunde. Jörg liest die Karte vor, Maita sieht auf die Uhr.', { ort: 'dona-palazzo.il-palazzo-saal', platz: 'sitz', wirkt: { satt: 45, laune: 8 } }, { band: 'gold', sagt: 'Jörg regelt das mit dem Bändchen. Er kennt den Direktor. Vom Sehen.' }),
  'familie-treffen-drink': treffenAkt('drink', 'Drink mit Krämers', 'Ein Glas. Jörg rechnet vor, was es draußen kosten würde.', { platz: 'theke', wirkt: { pegel: 30, laune: 10 } }, { gib: { 'familie-brause': 2 }, sagt: 'Jörg steckt dir zwei Brausetabletten zu. „Für morgen früh. Ich sehe so was.“' }),
  'familie-treffen-liege': treffenAkt('liege', 'Liege neben Krämers', 'Erste Reihe. Maita erklärt, wer hier wie lange bleibt.', { platz: 'liege', wirkt: { erholung: 35, sonne: 15 } }, { gib: { handtuch: 1, 'familie-klammer': 1 }, sagt: 'Krämers leihen dir ein Handtuch. Mit Klammer. Die Klammer zählen sie nach.' }),
  'familie-liegen-wache': { form: 'dauer', name: 'Auf Krämers Liegen achten', text: 'Vier Handtücher, vier Klammern. Du stehst daneben und guckst streng.', haltung: 'steht', min: 20, sek: 8, wirkt: { laune: -3 },
    ende: [{ wirkung: { einmal: 'familie-liegen-wache', tagebuch: 'Zwanzig Minuten auf Krämers Liegen aufgepasst.' } }, { wenn: { nicht: { merk: { [`${MA}.tuch`]: 1 } } }, wirkung: { ruf: { kraemer: 3 }, sagt: 'Maita zählt nach. Vier. „Brav.“' } },
      { wenn: { merk: { [`${MA}.tuch`]: 1 } }, wirkung: { ruf: { kraemer: -2 }, sagt: 'Maita zählt nach. Es sind drei. Sie sieht dich lange an.' } }], abbruch: { ruf: { kraemer: -1 } } },
};
export const reiseapotheke = { name: 'Jörgs Reiseapotheke', text: 'Apothekenpreise. Jörg hat sie im Kopf und rundet auf.', art: 'apotheke', posten: [
  { id: 'familie-p-brause', name: 'Brausetablette', text: 'Gegen gestern Abend. Zum Mitnehmen.', preis: 250, wirkung: { gib: { 'familie-brause': 1 }, ruf: { kraemer: 1 } }, sagt: 'In Wasser auflösen. Nicht in Bier. Das fragen mich die Leute wirklich.' },
  { id: 'familie-p-aftersun', name: 'After-Sun aus der Apotheke', text: 'Kühlt. Mit Zulassungsnummer.', preis: 300, wirkung: { sonne: -30, laune: 2, ruf: { kraemer: 1 } }, sagt: 'Dünn auftragen. Das ist Medizin, kein Brotaufstrich.' },
  { id: 'familie-p-klammer', name: 'Handtuchklammer', text: 'Edelstahl, nummeriert. Hält Engländer von der Liege ab.', preis: 600, wirkung: { gib: { 'familie-klammer': 1 }, ruf: { kraemer: 1 } }, sagt: 'Die hat noch kein Engländer aufbekommen. Vier Sommer Testphase.' },
  { id: 'familie-p-tropfen', name: 'Magentropfen', text: 'Zwanzig Tropfen, wenn es flau wird.', preis: 150, wirkung: { ende: ['familie-flau'], laune: 3, ruf: { kraemer: 1 } }, sagt: 'Bitter. Das muss so. Was nicht bitter ist, wirkt nicht.' },
  { id: 'familie-p-kur', name: 'Vitamin-Kur', text: 'Jörgs eigene Mischung. Nur für gute Bekannte.', preis: 400, wenn: { ruf: { kraemer: 5 } }, sperre: 'Nur für Bekannte. Gute Bekannte.', wirkung: { erholung: 20, kater: -10 }, sagt: 'Die mische ich selbst. Das Rezept kennt nur die Kammer.' },
] };

// ---------- Das Gespräch übers Treffen (bei Maita und bei Jörg dasselbe) ----------
const anfrage = (text, art) => ({ text, wenn: [k => !KR(k).t, { einmal: 'familie-kr-anfrage' }], wirkung: [{ wirkung: { einmal: 'familie-kr-anfrage' } }, { wirkung: k => frage(k, art) }], sagt: k => k.kr });
const treffenKnoten = { id: 'treffen', nur: true,
  sagt: k => { const kr = KR(k), t = kr.t; return t ? `Wir haben doch einen Termin: ${wann(k, t.tag)}, ${ART[t.art].um} Uhr, ${ART[t.art].wo}. ${t.st === 'fest' ? 'Der steht. Leider. Also: schön.' : 'Steht im Kalender. Mit Bleistift.'}` : k.s.einmal['familie-kr-anfrage'] === k.l.tag ? 'Heute haben wir schon darüber gesprochen. Frag morgen. Oder nächste Woche.' : kr.n ? 'Ein Treffen? Schon wieder? Wir sehen uns doch dauernd. Von weitem.' : 'Ein Treffen? Grundsätzlich gern. Wir haben nur sehr wenig Zeit. Eigentlich gar keine. Was schwebt dir vor?'; },
  wahl: [anfrage('Abendessen im Il Palazzo?', 'essen'), anfrage('Ein Drink an der Lobby-Bar?', 'drink'), anfrage('Eine Liege neben euch?', 'liege'),
    { text: 'Bleibt es bei unserem Termin?', wenn: [k => KR(k).t?.st === 'ok', { einmal: 'familie-kr-nachfrage' }], wirkung: [{ wirkung: { einmal: 'familie-kr-nachfrage' } }, { wirkung: k => { k.kr = schritt(k, true); } }], sagt: k => `Gut, dass du fragst. ${String(k.kr || '').replace(/^Krämers: /, '')}` },
    { text: 'Ich sage ab.', wenn: k => !!KR(k).t, wirkung: [{ wirkung: { ruf: { kraemer: 1 } } }, { wirkung: lassPlatzen }], sagt: 'Oh. Wie schade. Wirklich. Das ist das Netteste, was du je für uns getan hast.' },
    { text: 'Schon gut.' }] };
const treffenEintrag = (art, sagt, text, extra = {}) => ({ wenn: k => treffenJetzt(k, art), sagt, wahl: [{ text, ...extra, tun: { aktivitaet: ART[art].akt } },
  { text: 'Ich muss leider absagen.', sagt: 'Du sagst ab. Uns. Das ist neu. Das merken wir uns.', wirkung: [{ wirkung: { ruf: { kraemer: -2 } } }, { wirkung: lassPlatzen }] }] });
const treffenVorweg = wahl => [
  treffenEintrag('essen', 'Ach. Du bist wirklich gekommen. Pünktlich sogar. Der Stuhl da ist frei. Der andere nicht.', 'Dazusetzen', { wenn: { traegt: { tag: 'lange-hose' } }, zeige: 'immer', sperre: 'Maita mustert dich: „Im Il Palazzo trägt man abends lang. Der Maître verleiht Hosen. Frag nicht, an wen vor dir.“' }),
  treffenEintrag('drink', 'Da bist du ja. Ein Glas. Wir haben gesagt: eine Stunde. Die Uhr läuft seit halb zehn.', 'Dazustellen'),
  treffenEintrag('liege', 'Die Liege links ist deine. Für eine Stunde. Das Handtuch darauf ist unseres, das bleibt liegen.', 'Hinlegen'),
  { wenn: k => KR(k).letzt === k.l.tag - 1, einmal: 'tag', sagt: 'Das war nett gestern. Das machen wir wieder. Irgendwann. Wir melden uns.', wahl },
  treffenKnoten,
];

// ---------- Der Tag der Krämers: eine Tabelle, zwei Figuren. m = Maita [tut, Sprüche …], j = Jörg neben ihr (jb = sein Bild dabei), jo = Jörg woanders ----------
const zeilen = [
  ['05:30', [{ weg: true }]],
  ['06:40', [{ ort: 'pool-palace', platz: 'liege', reihe: 1, wenn: SCHOEN, legt: TUCH, jb: 'tuecher', m: ['belegt die Liegen', 'Vier Liegen, erste Reihe, Blick zum Becken. Die Klammern haben wir von zu Hause mitgebracht.', 'Um zwanzig vor sieben ist die Auswahl am besten. Das wissen hier sonst nur das Personal und die Engländer.'],
    j: ['trägt die Handtücher zu den Liegen', 'Vier Handtücher. Ich trage, Maita legt. Das ist Arbeitsteilung.', 'Als Apotheker stehe ich gern früh auf. Der Notdienst härtet ab.'] }]],
  ['07:10', [{ ort: 'la-sal.tische-fenster', platz: 'sitz', m: ['frühstückt am Fenster, bevor die anderen kommen', 'Um zehn nach sieben ist das Buffet noch unberührt. Danach waren alle mit den Fingern dran.', 'Wir sitzen immer an diesem Tisch. Am Fenster. Der Kellner weiß das.'],
    j: ['frühstückt und erklärt das Rührei', 'Das Rührei ist aus Pulver. Als Apotheker erkenne ich Pulver.', 'Ich nehme nur das Müsli. Und danach alles andere.'] }]],
  ['08:30', [{ ort: 'spa.empfang', platz: 'sitz', m: ['wartet im Zentropia auf ihren Termin', 'Ich habe einen Termin. Welchen, geht keinen was an. Man sieht danach nichts. Das ist ja der Sinn.', 'Der Termin war drei Monate ausgebucht. Wir haben den Urlaub danach gelegt.'],
    jo: { ort: 'lobby-palace.rezeption', platz: 'theke', tut: 'fragt an der Rezeption nach einem Upgrade', spruch: ['Wir sind zum achten Mal hier. Ich frage nur, ob das bei der Zimmervergabe bekannt ist.', 'Upgrade heißt nicht größer. Upgrade heißt: Die anderen sehen, dass man es hat.'] } }]],
  ['10:00', [
    { ort: 'kreisel', platz: 'halt', wenn: an('mo'), m: ['wartet auf den Bus zum Ausflug', 'Montags ist der Ausflug in die Altstadt. Mit Führung. Privat, also zu vierzehnt.', 'Der Bus kommt um halb elf. Wir stehen seit zehn. Sicher ist sicher.'],
      j: ['erklärt an der Haltestelle die Altstadt', 'Die Altstadt ist Weltkulturerbe. Ich habe das nachgelesen. Im Bus erzähle ich es allen.', 'In der Altstadt gibt es eine Apotheke von 1890. Die sehe ich mir an. Beruflich.'] },
    { ort: 'tennis-nord', platz: 'feld', wenn: an('mi', 'schoen'), als: { bewegt: 'winkt' }, jb: 'tennis', m: ['spielt Tennis, ganz in Weiß', 'Mittwochs ist Tennis. In Weiß. Die anderen tragen bunt, das ist deren Sache.', 'Der Platz ist für eine Stunde gebucht. Wir brauchen drei. Das regelt Jörg.'],
      j: ['spielt Tennis und zählt laut', 'Vierzig null. Für mich. Maita zählt anders, aber ich habe studiert.', 'Tennis ist gut für den Kreislauf. Das sage ich jedem Kunden. Ob er will oder nicht.'] },
    { ort: 'pool-palace', platz: 'liege', reihe: 1, wenn: SCHOEN, m: ['liegt auf der reservierten Liege', 'Erste Reihe. Seit zwanzig vor sieben belegt, seit zehn genutzt. So macht man das.', 'Neben uns ist nichts frei. Die Liegen sind für Jana und Finn. Und für die Taschen.'],
      j: ['steht an der Liege und erklärt das Resort', 'Die Anlage hat fünf Sterne. Ich habe sie gezählt. Auf dem Schild am Eingang.', 'Wir liegen immer hier. Vom Becken aus sieht man uns am besten.'] },
    { ort: 'lobby-palace.salinas', platz: 'sitz', wenn: REGEN, m: ['sitzt im Salinas und bewertet das Wetter', 'Regen. Im Prospekt stand davon nichts. Ich habe den Prospekt dabei.', 'Bei dem Preis darf es eigentlich nicht regnen.'],
      j: ['liest im Salinas den Wetterbericht vor', 'Sechzig Prozent Regenwahrscheinlichkeit. Das heißt: Es regnet zu sechzig Prozent. Jetzt gerade.', 'Ich habe eine Wetter-App. Die kostet. Dafür stimmt sie auch nicht.'] },
    { ort: 'lobby-palace.rezeption', platz: 'theke', wenn: FLUT, m: ['verlangt an der Rezeption Geld zurück', 'Das Wasser steht in der Lobby. Dafür haben wir nicht gebucht. Wir haben Meerblick gebucht, nicht Meer.', 'Ich möchte den Direktor sprechen. Den richtigen. Nicht den vom Dienst.'],
      j: ['rechnet der Rezeption die Erstattung vor', 'Regulär 480 die Nacht. Bei Hochwasser halte ich 240 für angemessen. Ich habe das ausgerechnet.', 'Als Apotheker kenne ich mich mit Reklamationen aus. Von der anderen Seite.'] },
    { ort: 'pool-palace', wenn: NACHFLUT, m: ['sucht ihre vier Handtücher', 'Vier Handtücher. Mit Klammern. Weg. Eins treibt da hinten, das ist aber nicht unseres. Unseres ist sauberer.', 'Die Liegen stehen im Becken. Reserviert sind sie trotzdem.'],
      j: ['fischt nach den Handtuchklammern', 'Die Klammern sind aus Edelstahl. Die schwimmen nicht. Die liegen da unten. Ich sehe sie.', 'Vier Klammern, das Stück zu sechs neunzig. Die hole ich raus.'] }]],
  ['10:30', [MO_WEG]],
  ['12:30', [MO_WEG,
    { ort: 'bossa', platz: 'theke', wenn: SCHOEN, als: { hand: 'glas' }, jb: 'bar', m: ['steht an der Poolbar', 'Jörg erklärt wieder das Zimmer. Ich stehe daneben und nicke. Das ist mein Urlaub.', 'An der Poolbar sieht man, wer wie lange bleibt. Die mit dem blauen Bändchen bleiben eine Woche.'],
      j: ['erklärt an der Poolbar die Zimmerpreise', 'Regulär 480 die Nacht. Wir zahlen 310. Ich sage das nicht, um anzugeben. Ich sage es zur Einordnung.', 'Der Cocktail hier kostet draußen 14 Euro. Hier nichts. Mit jedem Glas verdiene ich also.'] },
    { ort: 'lobby-palace.bar', platz: 'theke', als: { hand: 'glas' }, jb: 'bar', m: ['steht an der Lobby-Bar, weil die Poolbar nass ist', 'Die Lobby-Bar ist nicht dasselbe. Hier sieht einen keiner von der Liege aus.', 'Ich trinke stilles Wasser. Mit Zitrone. Das kostet auch nichts, sieht aber besser aus.'],
      j: ['erklärt an der Lobby-Bar die Zimmerpreise', 'Bei Regen ist das Zimmer natürlich weniger wert. Regulär trotzdem 480. Das muss man wissen.', 'Ich kenne den Barkeeper. Er heißt … er kennt mich jedenfalls.'] }]],
  ['14:00', [MO_WEG,
    { ort: 'nassau.terrasse', platz: 'sitz', wenn: an('fr'), jb: 'karte', m: ['isst im Strandclub, wo es extra kostet', 'Freitags sind wir im Strandclub. Der ist nicht inklusive. Deshalb sind wir hier.', 'Hier sitzt man unter sich. Unter sich und der Rechnung.'],
      j: ['liest im Strandclub die Preise vor', 'Der Fisch: 38 Euro. Ich lese das nur vor, damit ihr es wisst. Wir nehmen zwei.', 'Hier ist nichts inklusive. Das nenne ich ehrlich.'] },
    { ort: 'portofino.halle', platz: 'sitz', jb: 'karte', m: ['isst mittags im Portofino, mit Serviette', 'Mittags essen wir am Meer. Die mit den Tabletts essen drüben. Am Buffet. Im Stehen, gefühlt.', 'Der Tisch wackelt nicht. Ich habe das am ersten Tag klären lassen. Schriftlich.'],
      j: ['fragt im Portofino nach dem Fisch von heute', 'Der Fisch ist von heute. Ich habe gefragt, von welchem Heute.', 'Beim Olivenöl zählt der Säuregrad. Den weiß der Kellner nicht. Ich schon.'] }]],
  ['15:30', [
    { ort: 'pool-palace', platz: 'tagesbett', wenn: SCHOEN, m: ['liegt auf dem Tagesbett', 'Das Tagesbett kostet extra. Das sieht man ihm an. Das soll man auch.', 'Von hier sehe ich unsere vier Liegen. Die halten wir natürlich trotzdem.'],
      j: ['erklärt, was das Tagesbett kostet', 'Tagesbett: 60 Euro. Am Tag. Dafür liegt man zehn Zentimeter höher als die anderen.', 'Mit Vorhang. Den zieht man nicht zu. Sonst sieht es ja keiner.'] },
    { ort: 'spa.empfang', platz: 'sitz', m: ['sitzt im Zentropia und wartet auf besseres Wetter', 'Bei Regen ist hier alles ausgebucht. Wir sitzen trotzdem. Man kennt uns.', 'Ich lasse mir einen Tee bringen. Der ist inklusive, aber man muss wissen, wen man fragt.'],
      j: ['liest im Zentropia die Inhaltsstoffe', 'Das Massageöl: Mandel, Duftstoff, Wasser. Das mische ich in der Apotheke für ein Zehntel.', 'Wellness ist Placebo mit Musik. Wirkt trotzdem. Das ist das Schöne am Placebo.'] }]],
  ['17:00', [{ ort: 'shop.mode', platz: 'regal', was: 'schaufensterpuppe', m: ['sieht sich im Shop um, ohne etwas anzufassen', 'Ich kaufe hier nichts. Ich sehe mir an, was die anderen kaufen.', 'Die Frau mit den Tüten war heute schon dreimal hier. Die gehört zu euch, oder?'],
    jo: { ort: 'shop.regale', platz: 'regal', was: 'sun', tut: 'prüft im Shop die Sonnencreme-Preise', spruch: ['Lichtschutzfaktor 50 für 24 Euro. In meiner Apotheke: 9,95. Ich sage das nur.', 'Die haben hier kein einziges Produkt mit Zulassungsnummer. Ich habe alle umgedreht.'] } }]],
  ['18:30', [
    { ort: 'nassau.restaurant', platz: 'sitz', wenn: an('fr'), jb: 'karte', m: ['isst im Nassau zu Abend', 'Freitagabend im Nassau. Der Tisch ist seit Januar reserviert.', 'Hier fragt keiner nach dem Bändchen. Hier fragt man nach der Karte.'],
      j: ['bestellt im Nassau den Wein nach Nummer', 'Ich nehme die 47. Nicht weil sie teuer ist. Weil ich sie aussprechen kann.', 'Sushi ist roher Fisch. Als Apotheker sehe ich das kritisch. Ich nehme es trotzdem.'] },
    { ort: 'first-wine.first', platz: 'sitz', jb: 'karte', wenn: an('mo'), m: ['isst im First, mit goldenem Bändchen', 'Ins First kommt man nur mit Gold. Wir haben Gold. Seit dem dritten Aufenthalt.', 'Hier ist es ruhiger. Die mit Blau essen drüben. Am Buffet. Mit Tablett.'],
      j: ['zeigt im First sein goldenes Bändchen', 'Gold. Siehst du? Das gibt es nicht zu kaufen. Also schon. Aber nicht billig.', 'Im First gibt es eine Weinkarte. Ich lese sie ganz. Jedes Mal.'] },
    { ort: 'dona-palazzo.il-palazzo-saal', platz: 'sitz', jb: 'karte', m: ['isst im Il Palazzo, Tisch am Fenster', 'Der Tisch am Fenster. Immer. Sonst sieht man uns ja nicht von draußen.', 'Hier isst man mit langer Hose. Das hält die Richtigen draußen. Die Falschen, meine ich.'],
      j: ['liest im Il Palazzo die Karte vor', 'Die Pasta ist hausgemacht. Steht da. Ich frage gleich nach, in welchem Haus.', 'Reservierung ist alles. Ich reserviere am Anreisetag für die ganze Woche.'] }]],
  ['20:00', [
    { ort: 'the-stage', platz: 'sitz', reihe: 1, wenn: SCHOEN, m: ['sitzt in der Show in der ersten Reihe', 'Erste Reihe. Ich habe mittags ein Tuch hingelegt. Das macht hier jeder, der etwas auf sich hält.', 'Die Show ist jedes Jahr dieselbe. Wir sitzen jedes Jahr besser.'],
      j: ['erklärt in der Show die Show', 'Das ist jetzt der Flamenco. Gleich kommt das Medley. Ich sage dir, wann du klatschen musst.', 'Die Tänzer sind Profis. Das sehe ich an der Haltung. Orthopädisch einwandfrei.'] },
    { ort: 'lobby-palace.salinas', platz: 'sitz', m: ['trinkt im Salinas einen Aperitif', 'Aperitif. Das Wort kennen hier nicht viele. Der Kellner inzwischen schon.', 'Ohne Show ist der Abend eigentlich vorbei. Aber man muss gesehen werden.'],
      j: ['erklärt im Salinas, was ein Aperitif ist', 'Ein Aperitif regt die Magensäfte an. Das ist Pharmakologie. Prost.', 'Ich trinke nur einen. Dann noch einen zur Kontrolle.'] }]],
  ['21:30', [{ ort: 'lobby-palace.bar', platz: 'theke', jb: 'bar', m: ['nimmt an der Lobby-Bar den Absacker', 'Ein Absacker. Dann ist Schluss. Um zwanzig vor sieben müssen die Handtücher liegen.', 'Abends sieht man hier, wer morgen abreist. Die trinken schneller.'],
    j: ['bestellt an der Lobby-Bar das Übliche', 'Das Übliche. Der Barkeeper weiß, was das ist. Ich inzwischen auch.', 'Abends rechne ich zusammen, was wir heute gespart haben. Es wird jeden Tag mehr.'] }]],
  ['22:30', [{ weg: true }]],
];
const ueber = [
  { ab: '07:10', bis: '22:30', ort: 'vorfahrt-palace', wenn: { ereignis: 'weltlauf-feueralarm' }, m: ['steht beim Alarm vorn an der Vorfahrt', 'Bei Alarm stehen wir vorn. Falls ein Bus kommt, sitzen wir auch vorn.', 'Ich habe die Wertsachen dabei. Und die Handtuchklammern.'],
    j: ['zählt beim Alarm die Notausgänge', 'Vier Notausgänge. Ich habe sie am ersten Tag gezählt. Das macht man so.', 'Kein Rauch, kein Feuer. Fehlalarm. Dafür gibt es Minderung. Ich rechne schon.'] },
  { ab: '10:00', bis: '20:00', ort: 'strand-palace', wenn: { ereignis: 'weltlauf-hochzeit' }, m: ['sieht der Hochzeit zu, als gehöre sie dazu', 'Wir kennen das Paar nicht. Aber wir stehen so, dass wir auf den Fotos sind.', 'Das Kleid ist hübsch. Für den Preis.'],
    j: ['schätzt, was die Hochzeit kostet', 'Strandhochzeit, sechzig Gäste, Blumenbogen. Zwölftausend. Mindestens. Das sage ich gleich dem Brautvater.', 'Bei unserer Hochzeit gab es einen Saal. Mit Dach. Das war durchdacht.'] },
];
const stelle = ({ m, j, jo, jb, ...x }) => x;
const maitaZeile = v => (v.weg ? v : { ...stelle(v), tut: v.m[0], spruch: v.m.slice(1) });
const joergZeile = v => (v.weg ? v : v.jo ? { ...v.jo, wenn: v.wenn } : { mit: MA, wenn: v.wenn, als: { ...v.als, ansicht: v.jb }, legt: v.legt, ab: v.ab, bis: v.bis, tut: v.j[0], spruch: v.j.slice(1) });

const AM_POOL = ['liegt auf der reservierten Liege', 'steht an der Poolbar', 'liegt auf dem Tagesbett', 'belegt die Liegen'];
const maitaWahl = [
  { text: 'Wollen wir uns mal treffen?', weiter: 'treffen' },
  { text: 'Tolle Liegen. Erste Reihe.', wenn: { einmal: 'familie-kr-kompliment' }, wirkung: { einmal: 'familie-kr-kompliment' }, chance: { basis: 0.35, traegt: { schick: 0.25, sonnenbrille: 0.1, 'lange-hose': 0.1 }, zustand: { sonnenbrand: -0.2, betrunken: -0.25, nass: -0.2 }, ruf: { kraemer: 0.01 } },
    gut: { sagt: 'Nicht wahr? Man muss nur wissen, wie. Jörg, es hat Geschmack.', wirkung: { ruf: { kraemer: 3 }, laune: 2 } }, schlecht: { sagt: 'Danke. Das sagen viele. Meistens die, die später kommen.', wirkung: { ruf: { kraemer: -1 } } } },
  { text: 'Soll ich auf eure Liegen achten?', wenn: { tut: AM_POOL, einmal: 'familie-liegen-wache' }, sagt: 'Würdest du? Zwanzig Minuten. Wenn ein Engländer kommt: Die Liegen gehören dem Direktor. Das glauben die.', tun: { aktivitaet: 'familie-liegen-wache' } },
  { text: 'Der Herr in der Lobby hat Ferienwohnungen.', wenn: { flag: 'familie-vermittler', nicht: { merk: { moshe: 1 } } }, sagt: 'Wir kaufen nicht in Lobbys. Wir werden angesprochen. Von Direktoren.', wirkung: { merke: { moshe: 1 }, ruf: { kraemer: -1 } } },
  { text: 'Habt ihr eine Handtuchklammer übrig?', wenn: { einmal: 'familie-klammer', nicht: { eins: [{ hat: 'familie-klammer' }, { merk: { klammer: 1 } }] } }, wirkung: { einmal: 'familie-klammer' }, chance: { basis: 0.35, traegt: { schick: 0.15 }, ruf: { kraemer: 0.03 }, zustand: { betrunken: -0.2 } },
    gut: { sagt: 'Eine. Nummer sieben. Geliehen, nicht geschenkt. Jörg, schreib es auf.', wirkung: { gib: { 'familie-klammer': 1 }, merke: { klammer: 1 } } }, schlecht: { sagt: 'Die sind abgezählt. Frag Jörg, der verkauft dir eine. Zum Apothekenpreis.' } },
  { text: 'Hier, Klammer Nummer sieben.', wenn: { hat: 'familie-klammer', merk: { klammer: 1 } }, kostet: { 'familie-klammer': 1 }, sagt: 'Zurück, und nicht verbogen. Jörg, streich sie von der Liste.', wirkung: { merke: { klammer: 0 }, ruf: { kraemer: 3 } } },
  TSCHUESS,
];
const LIEGE_WEG = { eins: [{ merk: { liege: 1 } }, { merk: { [`${JO}.liege`]: 1 } }, { merk: { 'familie-jana.liege': 1 } }, { merk: { 'familie-finn.liege': 1 } }] };
const maita = figur({
  id: MA, name: 'Maita', gesicht: 'maita', rahmen: '#F2C94C', tags: ['kraemer'], look: { hemd: '#FFFFFF', hose: '#F4F1E4', brille: true },
  tag: plan(zeilen.map(([von, vs]) => [von, vs.map(maitaZeile)]), ueber.map(maitaZeile)),
  vorweg: [
    ...treffenVorweg(maitaWahl),
    { wenn: { merk: { tuch: 1 } }, einmal: 'tag', sagt: 'Uns fehlt ein Handtuch. Weiß, mit Klammer. Die Klammer war nummeriert. Du hast nicht zufällig eins zu viel?', wahl: [
      { text: 'Doch. Hier.', wenn: { hat: 'handtuch' }, kostet: { handtuch: 1 }, sagt: 'Gefunden. Aha. Na dann. Danke fürs Finden.', wirkung: [{ merke: { tuch: 0 }, ruf: { kraemer: 2 } }, { wenn: k => hat(k.s, 'familie-klammer') > (k.s.merk[MA]?.klammer ? 1 : 0), wirkung: { nimm: 'familie-klammer' } }] },
      { text: 'Nein.', chance: { basis: 0.4, ruf: { kraemer: 0.02 }, traegt: { schick: 0.15 }, zustand: { betrunken: -0.2 } }, gut: { sagt: 'Dann waren es die Engländer. Jörg, schreib das auf.', wirkung: { merke: { tuch: 0 }, ruf: { englaender: -1 } } },
        schlecht: { sagt: 'Jörg. Es hat unser Handtuch. Ich sehe das an den Ohren.', wirkung: { merke: { tuch: 0 }, ruf: { kraemer: -3 } } } }] },
  ],
  wahl: maitaWahl,
  sonst: ['Wir haben leider gar keine Zeit.', 'Ach. Ihr auch hier.'],
  nah: [
    { wenn: LIEGE_WEG, r: 4, sagt: 'Jemand hat unser Handtuch weggeräumt. In deiner Größe.', wirkung: { ruf: { kraemer: -3 }, merkeBei: { [MA]: { liege: 0 }, [JO]: { liege: 0 }, 'familie-jana': { liege: 0 }, 'familie-finn': { liege: 0 } } } },
    { wenn: { merk: { tuch: 1 } }, sagt: 'Uns fehlt ein Handtuch. Mit Klammer.', wirkung: { ruf: { kraemer: -1 } } },
    { wenn: { zustand: ['betrunken', 'voll'] }, sagt: 'Jörg, guck nicht hin.', wirkung: { ruf: { kraemer: -1 } } },
    { wenn: { zustand: 'nass' }, sagt: 'Du tropfst. Auf unsere Seite.' },
    { wenn: { merk: { klammer: 1 } }, einmal: 'tag', sagt: 'Nummer sieben fehlt noch. Ich sage nur: sieben.' },
    { wenn: { merk: { 'gaeste-englaender.klau': 1 } }, einmal: 'tag', sagt: 'Die Engländer, hört man. Bei uns nie. Wir klammern.' },
    { wenn: { band: 'gold' }, einmal: 'immer', sagt: 'Oh. Gold. Seit wann denn das?', wirkung: { ruf: { kraemer: 2 } } },
    { wenn: { traegt: { tag: 'schick' } }, sagt: 'Na also. Geht doch.', wirkung: { ruf: { kraemer: 1 } } },
    { wenn: { zustand: 'sonnenbrand' }, sagt: 'Rot trägt man dieses Jahr nicht.' },
    { wenn: { team: 'hildegard' }, sagt: 'Ach, Hildegard ist auch dabei. Wie … schön.' },
    { wenn: { team: 'viktor' }, sagt: 'Ach. Viktor auch. Wir wollten gerade gehen.' },
    { r: 3, sagt: ['Ach. Ihr auch hier.', 'Wir haben leider gar keine Zeit.', 'Die Liegen sind alle belegt. Von uns.'], einmal: 'besuch' },
  ],
  plausch: [
    ['Vierhundertachtzig, Maita. Regulär.', 'Lauter, Jörg. Am Nebentisch weiß es noch keiner.'],
    ['Die mit den Tüten gehört zu denen.', 'Zu welchen?', 'Zu denen. Guck nicht hin.'],
    { wenn: { wetter: 'nass' }, zeilen: ['Im Prospekt stand Sonne.', 'Ich habe den Prospekt dabei, Maita.', 'Dann zeig ihn dem Himmel.'] },
    { wenn: { bei: 'pool-palace' }, zeilen: ['Liegen alle vier Handtücher?', 'Ich habe zweimal gezählt.', 'Zähl noch mal.'] },
  ],
});

const preis = (id, sagt, weiter, antwort) => ({ id, nur: true, sagt, wahl: [{ text: antwort, weiter, dauert: 5 }, { text: 'Ich muss los.', sagt: 'Schade. Der beste Teil kommt noch. Die Kurtaxe.', wirkung: { ruf: { kraemer: -1 } } }] });
const AN_DER_BAR = ['erklärt an der Poolbar die Zimmerpreise', 'erklärt an der Lobby-Bar die Zimmerpreise'];
const joergWahl = [
  { text: 'Was kostet das Zimmer denn normalerweise?', wenn: { einmal: 'familie-preis' }, wirkung: { einmal: 'familie-preis' }, weiter: 'preis1', dauert: 5 },
  { text: 'Hast du was aus der Apotheke dabei?', tun: { karte: 'familie-reiseapotheke' } },
  { text: 'Wollen wir uns mal treffen?', weiter: 'treffen' },
  { text: 'Ich hätte da ein Ferienwohnrecht. Sehr exklusiv.', wenn: { hat: 'familie-wohnrecht', einmal: 'familie-verkauf', nicht: { merk: { wohnrecht: 1 } } }, wirkung: { einmal: 'familie-verkauf' }, dauert: 10, chance: { basis: 0.3, ruf: { kraemer: 0.03 }, traegt: { schick: 0.15 }, zustand: { betrunken: -0.2 } },
    gut: { sagt: 'Woche 47? Die hat nicht jeder. Maita, wir haben jetzt Eigentum auf Ibiza. Hier, das ist der Apothekenpreis.', wirkung: { nimm: { 'familie-wohnrecht': 1 }, flagWeg: 'familie-wohnrecht-plus', sats: 2600, merke: { wohnrecht: 1 }, flag: 'familie-wohnrecht-joerg', ruf: { kraemer: 2 }, sammle: { 'familie-album': 'familie-a-verkauft' }, tagebuch: 'Das Ferienwohnrecht gehört jetzt Jörg. Er findet es exklusiv.' } },
    schlecht: { sagt: 'Als Apotheker lese ich Beipackzettel. Auch diesen. Nein. Heute nicht.', wirkung: { ruf: { kraemer: -1 } } } },
  TSCHUESS,
];
const joerg = figur({
  id: JO, name: 'Jörg', bild: 'ibiza-welt/familie/joerg', bilder: bilder('joerg', 'sitzt', 'liegt', 'bar', 'karte', 'tuecher', 'tennis'), zeigName: true, tags: ['kraemer'],
  tag: plan(zeilen.map(([von, vs]) => [von, vs.map(joergZeile)]), ueber.map(joergZeile)),
  vorweg: [
    ...treffenVorweg(joergWahl),
    { wenn: { merk: { internet: 1 } }, einmal: 'immer', sagt: 'Ich habe nachgefragt. Die 89 Euro gelten für Zimmer ohne Meerblick. Unseres hat Blick auf den Parkplatz. Mit Meer dahinter. Das ist ein Unterschied.', wirkung: { merke: { internet: 2 } } },
    { wenn: { merk: { wohnrecht: 1 } }, einmal: 'tag', sagt: 'Wir haben hier übrigens Eigentum. Woche 47. Das Zimmer geht zum Lichthof. Der Lichthof gehört mit dazu, sagt der Herr in der Lobby.', wahl: joergWahl },
    preis('preis1', 'Gut, dass du fragst. Regulär 480 Euro. Die Nacht. Ohne Frühstück gerechnet, das Frühstück ist ja inklusive, also eigentlich mehr. Wir zahlen 310.', 'preis2', 'Und wie kommt man auf 310?'),
    preis('preis2', 'Treue. Achter Aufenthalt. Dazu Frühbucher, dazu ein Gutschein von der Kammer, dazu habe ich angerufen. Persönlich. Zweimal.', 'preis3', 'Und was spart ihr da insgesamt?'),
    { id: 'preis3', nur: true, sagt: 'Vierzehn Nächte mal 170. Das sind 2.380 Euro. Die haben wir nicht ausgegeben. Die haben wir also verdient. So muss man das sehen.', wahl: [
      { text: 'Wahnsinn.', sagt: 'Nicht wahr? Du hörst wenigstens zu. Das merke ich mir.', wirkung: { ruf: { kraemer: 3 }, laune: -3, sammle: { 'familie-album': 'familie-a-preis' }, tagebuch: 'Jörgs Zimmerpreis-Vortrag bis zum Ende angehört.' } },
      { text: 'Im Internet stand 89 Euro.', chance: { kunst: 'handeln', basis: 0.3, hat: { 'familie-rechnung': 0.25 }, zustand: { betrunken: -0.15 } }, gut: { sagt: 'Neunundachtzig? … Maita. Wir müssen an die Rezeption. Jetzt.', wirkung: { ruf: { kraemer: -2 }, laune: 8, merke: { internet: 1 }, tagebuch: 'Jörg erfahren lassen, was das Zimmer im Internet kostet.' } },
        schlecht: { sagt: 'Im Internet steht viel. Ich bin Apotheker, ich lese Studien.', wirkung: { ruf: { kraemer: -1 } } } }] },
  ],
  wahl: joergWahl,
  sonst: ['Ich bin Apotheker. Frag ruhig.', 'Wir sind zum achten Mal hier. Man kennt uns.'],
  nah: [
    { wenn: { tut: AN_DER_BAR }, r: 4.5, einmal: 'besuch', sagt: ['Weißt du, was das Zimmer hier normalerweise kostet?', 'Regulär 480 die Nacht. Wir haben da einen Tarif.', 'Der Cocktail kostet draußen 14 Euro. Rechne das mal aus.'] },
    { wenn: { zustand: 'verkatert' }, sagt: 'Kater? Das sehe ich als Apotheker. Ich hätte da was.' },
    { wenn: { zustand: 'sonnenbrand' }, sagt: 'Sonnenbrand ersten Grades. Zweiten, wenn du so weitermachst.' },
    { wenn: { hat: 'familie-wohnrecht' }, sagt: 'Was hast du da? Einen Vertrag? Zeig mal. Ich lese alles.' },
    { wenn: { hat: 'zimmer-sonnencreme' }, sagt: 'Die Creme da kostet bei mir 9,95. Ich sage das nur.' },
    { wenn: { band: 'gold' }, einmal: 'immer', sagt: 'Gold. Willkommen. Ich lese dir im First die Weinkarte vor.' },
    { wenn: { team: ['christian', 'micha'] }, sagt: 'Christian und Micha. Seid ihr auch regulär hier?' },
    { wenn: { team: 'viktor' }, sagt: 'Viktor. Ich hätte da eine Seife. Rezeptfrei.', wirkung: { laune: 1 } },
    { r: 3, sagt: ['Ah. Die Verwandtschaft.', 'Ich bin Apotheker. Frag ruhig.', 'Wir sind zum achten Mal hier.'], einmal: 'besuch' },
  ],
  plausch: [
    ['Regulär 480, Maita.', 'Das weiß ich, Jörg. Ich war dabei. Jedes Mal.'],
    ['Ich habe eben jemandem das Zimmer erklärt.', 'Wem?', 'Allen.'],
    { wenn: { wetter: 'nass' }, zeilen: ['Ich verlange Minderung.', 'Verlang sie leiser.'] },
  ],
});

// Jana und Finn sind Statisten: kein Gespräch, kein Gedächtnis. Morgens liegt statt ihrer nur ihr Handtuch auf der Liege (Maita legt es).
const tuchStatist = { mit: MA, wenn: SCHOEN, als: { form: 'handtuch', farbe: TUCH.farbe }, legt: TUCH, tut: 'Ein Handtuch von Krämers. Frisch gelegt, mit Klammer.' };
const jana = { id: 'familie-jana', name: 'Jana', bild: 'q-jana', bilder: bilder('jana', 'sitzt', 'liegt'), tags: ['kraemer'], tag: [{ von: '05:30', weg: true }, { von: '06:45', ...tuchStatist }, { von: '06:55', weg: true },
  { von: '11:00', ...MO_WEG }, { von: '11:00', ort: 'pool-palace', platz: 'liege', wenn: SCHOEN, tut: 'Jana macht Selfies auf der Liege. Sie hat keine Zeit. Auch nicht für Krämers.' },
  { von: '11:00', ort: 'lobby-palace.salinas', platz: 'sitz', tut: 'Jana sucht Licht für ein Selfie. Bei dem Wetter gibt es keins.' }, { von: '17:00', weg: true }] };
const finn = { id: 'familie-finn', name: 'Finn', bild: 'q-finn', bilder: bilder('finn', 'sitzt', 'liegt'), tags: ['kraemer'], tag: [{ von: '05:30', weg: true }, { von: '06:45', ...tuchStatist }, { von: '06:55', weg: true },
  { von: '11:30', ...MO_WEG }, { von: '11:30', ort: 'pool-palace', platz: 'liege', wenn: SCHOEN, tut: 'Finn sieht aufs Handy und hebt den Kopf nicht. Das Handtuch unter ihm liegt seit zwanzig vor sieben.' },
  { von: '14:00', ...MO_WEG }, { von: '14:00', ort: 'kids.junior-club', platz: 'sitz', tut: 'Finn sitzt im Junior-Club und sagt nichts. Onkel Micha hat ihm den Highscore abgenommen.' }, { von: '18:00', weg: true }] };

export const kraemers = [maita, joerg, jana, finn];
