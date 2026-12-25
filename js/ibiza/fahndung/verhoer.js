// Ibiza-Welt, Paket „fahndung“, Punkte 1 und 19: Wer gefasst wird (on.gefasst, auch ohne Jagd über festnahme), kommt ins Vernehmungszimmer. Zwei werden
// getrennt befragt: Jeder schweigt oder verpfeift den anderen, die Strafe hängt an beiden, und wer verpfiffen wurde, vergisst es nicht (merk). Danach
// Ermahnung, Kaution, Sozialstunden, Arrest oder die Flucht im Wäschewagen. Die Übrigen dürfen mit hinein, zahlen oder ablenken. Wer gefasst wird,
// während man andere steuert, wartet auf der Bank (../entdecken/rezeption.js), bis man ihn holt. Stand: haft, bank, merk, treu, sozial, kaution (stand.js).
import * as K from '../kern.js';
import * as Rez from '../entdecken/rezeption.js';
import { neben, HINWEISE } from '../entdecken/hilfen.js';
import { WEGGERANNT } from '../entdecken/ecken.js';
import { F, B, FALCO, HAFT, ZELLE, BUERO, ATEMPAUSE, GEWAHRSAM, KAUTION, SOZIAL, mein, heiss, wertVon, alleVon, senke, setzeAuf, nur, offene, abgegolten, und, namen } from './stand.js';
import { zeile } from './chef.js';

const WAGEN = 'fahrt-waeschewagen', AUSBRUCH = 'Ausbruch';
const haft = k => mein(k).haft, ruhe = (k, wen, min) => K.wirke({ zustand: { [ATEMPAUSE]: min } }, nur(k, wen));
const eins = (l, k) => l[Math.floor(k.rng() * l.length)];
const setzeFlag = (k, wen) => (wen?.length ? K.wirke({ flag: { [HAFT]: wen.join(',').slice(0, 80) } }, k) : K.wirke({ flagWeg: HAFT }, k));

// ---------- Gefasst ----------
export function gefasst(k, { wen, grund = '' }) {
  if (!wen.length) return;
  ruhe(k, alleVon(k), 15);
  if (grund === WEGGERANNT && heiss(k, wen) < 40) return; // aus einer Ecke weggerannt: Rauswurf und Vermerk genügen (../entdecken/ecken.js)
  const h = haft(k), m = mein(k); m.einzug = true;
  const last = Math.min(100, offene(k, wen).reduce((n, T) => n + T.schwere, 0)) + 10;
  if (h && k.team.some(w => h.wen.includes(w))) { // zurück aus dem Gang: Die Zeit beginnt von vorn, teurer wird es auch
    Object.assign(h, { schritt: 'urteil', last: Math.min(130, h.last + 20), da: false, runden: 0, bis: 0 }); h.punkte = Object.fromEntries(h.wen.map(w => [w, h.last]));
    return void K.wirke({ versetze: { ort: ZELLE, platz: 'sitz', i: 1, sauber: true }, sagt: 'Zurück ins Vernehmungszimmer. Señora Falcó hat den Stuhl warm gehalten.' }, k);
  }
  K.wirke({ zaehle: F('festnahme'), kennt: [ZELLE, BUERO], tagebuch: `${namen(wen)} festgenommen${grund ? ` (${grund})` : ''}.` }, k);
  if (wen.some(w => k.team.includes(w))) {
    m.haft = { wen, grund, schritt: 'verhoer', last, da: false, runden: 0, bis: 0, punkte: {} }; setzeFlag(k, wen);
    K.wirke({ versetze: { ort: ZELLE, platz: 'sitz', i: 1, sauber: true } }, k);
  } else { // man steuert gerade andere: Die Gefassten warten auf der Bank
    m.bank = { wen: [...new Set([...(m.bank?.wen || []), ...wen])], last, bis: k.l.ms + BANKZEIT * K.MIN_MS }; for (const w of m.bank.wen) Rez.setze(k, w, 'personal', BANKZEIT); setzeFlag(k, m.bank.wen);
    K.wirke({ sagt: `${namen(wen)} ${wen.length > 1 ? 'sitzen' : 'sitzt'} jetzt auf der Bank im Security-Büro. Gesicht rechts antippen: hingehen, zahlen oder befreien.` }, k);
  }
}
// Alles mit dem Merkmal „diebesgut“ ist weg, sonst nichts. Erst bei der Ankunft (haftSchritt): Vorher sehen die anderen Pakete in on.gefasst noch, was man dabeihatte
function beschlagnahme(k) {
  if (!mein(k).einzug) return; delete mein(k).einzug;
  const l = Object.keys(k.s.tasche).filter(d => K.REG.dinge.get(d)?.tags?.includes('diebesgut') && K.hat(k.s, d));
  for (const d of l) K.nimm(k.s, d, k.s.tasche[d]);
  if (l.length) { const satz = `Beschlagnahmt: ${und(l.map(d => K.REG.dinge.get(d).name))}.`; K.wirke({ tagebuch: satz, sagt: satz }, k); }
}
export function frei(k, wen, satz, { raus = true } = {}) {
  const m = mein(k); delete m.haft; setzeFlag(k, m.bank?.wen);
  setzeAuf(k, wen, 8); abgegolten(k, wen); ruhe(k, alleVon(k), 20);
  K.wirke({ ...(satz && { tagebuch: satz }), ...(raus && { versetze: { ort: 'lobby-palace.rezeption', platz: 'theke', i: 2, sauber: true } }) }, k);
}

// ---------- Schweigen oder reden ----------
// Wahrscheinlichkeit, dass p redet. Der Ruf in der Familie, frühere Verhöre und die eigene Art entscheiden
const REDET = { hildegard: 0.05, christian: 0.45, viktor: 0.35, micha: 0.45, ramona: 0.4 };
export const pRedet = (k, p, ich) => { const m = mein(k), v = m.merk[p]; return Math.max(0.03, Math.min(0.95, (REDET[p] ?? 0.4) - (k.s.ruf.familie || 0) * 0.004 + (v?.von === ich ? 0.35 : 0) - Math.min(0.3, (m.treu[ich] || 0) * 0.15))); };
const GEREDET = {
  hildegard: 'Hildegard hat geredet. Eine Stunde. Über alle. Mit Geburtsdatum.', christian: 'Christian hat alles erzählt, danach Bitcoin erklärt. Man hat ihn gebeten, wieder zu schweigen.', viktor: 'Viktor hat die Rechtslage dargelegt. Leider mit Beispielen. Die Beispiele warst du.',
  micha: 'Micha hat dich gegen das WLAN-Passwort eingetauscht. Es war das Gäste-WLAN.', ramona: 'Ramona bekam zwölf Stadtpläne und eine Tragetasche. Dafür hat sie deinen Namen buchstabiert.',
};
const GESCHWIEGEN = {
  hildegard: 'Hildegard hat geschwiegen und Kekse verteilt. Zwei Beamte haben gestanden.', christian: 'Christian hat vierzig Minuten über seine Zeit als Vice President gesprochen. Zur Sache: nichts.', viktor: 'Viktor hat geschwiegen. Er brauchte dafür den ganzen Stuhl.',
  micha: 'Micha hat nichts gesagt. Er hat das Funkgerät repariert. Man hat ihn vergessen.', ramona: 'Ramona wollte erst wissen, was eine Aussage bringt. Es gab nichts. Also gab es auch nichts.',
};
const geredet = p => GEREDET[p] || `${K.rufname(p)} hat geredet.`, geschwiegen = p => GESCHWIEGEN[p] || `${K.rufname(p)} hat geschwiegen.`;
const steuert = (k, h = haft(k)) => (h.wen.includes(k.s.wer) ? k.s.wer : h.wen.find(w => k.team.includes(w)) || h.wen[0]);
const partner = (k, h = haft(k)) => h.wen.filter(w => w !== steuert(k, h));

// was: 'schweigt' | 'redet' (gegen wen) | 'nimmt' (alles auf sich) → Punkte je Kopf. Liefert den Satz dazu
function aussage(k, was, gegen = null) {
  const h = haft(k), m = mein(k), ich = steuert(k), P = partner(k), L = h.last, teil = [];
  if (!P.length) h.punkte[ich] = L * ({ schweigt: 0.6, nimmt: 0.5 }[was]);
  else {
    const p = gegen || P[0], redet = was !== 'nimmt' && k.rng() < pRedet(k, p, ich); // wer den Kopf hinhält, wird nicht verraten
    const [a, b] = was === 'nimmt' ? [1.1, 0] : was === 'schweigt' ? (redet ? [1.3, 0] : [0.5, 0.5]) : redet ? [0.8, 0.8] : [0, 1.3];
    h.punkte = Object.fromEntries(h.wen.map(w => [w, L * (w === ich ? a : w === p ? b : 0.5)]));
    if (was === 'redet') { m.merk[p] = { von: ich, tag: k.l.tag, n: (m.merk[p]?.n || 0) + 1, gesagt: false }; K.wirke({ ruf: { familie: -3 }, zaehle: F('verpfiffen') }, k); }
    else m.treu[ich] = (m.treu[ich] || 0) + 1;
    if (redet) { m.merk[ich] = { von: p, tag: k.l.tag, n: (m.merk[ich]?.n || 0) + 1, gesagt: false }; teil.push(geredet(p)); } else { teil.push(geschwiegen(p)); if (was !== 'redet') K.wirke({ ruf: { familie: 1 } }, k); }
  }
  h.schritt = 'urteil';
  return teil.join(' ');
}
const strafen = k => haft(k).wen.filter(w => (haft(k).punkte[w] ?? haft(k).last) > 0), schwere = k => Math.max(0, ...haft(k).wen.map(w => haft(k).punkte[w] ?? haft(k).last));
const stufe = k => { const n = schwere(k); return n < 20 ? 0 : n < 60 ? 1 : 2; };
const ausgehend = f => ({ sagt: k => k.f.antwort || '', wirkung: k => { k.f.antwort = f(k); } }); // die Antwort steht erst fest, wenn die Wirkung gewürfelt hat

const akteVor = k => { const h = haft(k), l = offene(k, h.wen); return l.length ? `Sie liest vor: ${l.slice(-3).map(zeile).join(' · ')}${l.length > 3 ? ` · und ${l.length - 3} weitere` : ''}.` : `Sie schlägt die Akte auf. Sie ist leer. Sie blättert trotzdem.${h.grund ? ` „Aber da war doch was. ${h.grund}, nicht wahr?“` : ''}`; };
const verhoer = [
  { wenn: k => haft(k)?.schritt === 'verhoer' && partner(k).length > 0, sagt: k => `Lampe an. ${akteVor(k)} „${namen(partner(k))} ${partner(k).length > 1 ? 'sitzen' : 'sitzt'} nebenan. Reden beide, wird es teuer. Redet nur einer, geht der nach Hause. Schweigen beide, habe ich wenig. Das sage ich eigentlich nicht laut.“`, wahl: [
    { text: 'Schweigen', ...ausgehend(k => `Du sagst nichts. Lange. Die Lampe summt. Dann geht die Tür nebenan auf. ${aussage(k, 'schweigt')}`), weiter: F('urteil') },
    ...[0, 1, 2].map(i => ({ text: k => `„Es war ${K.rufname(partner(k)[i] || '')}.“`, wenn: k => partner(k).length > i, ...ausgehend(k => { const p = partner(k)[i]; return `Du sagst es leise. Sie schreibt es groß. ${aussage(k, 'redet', p)} ${K.rufname(p)} wird davon erfahren.`; }), weiter: F('urteil') })),
    { text: '„Ich war das alles allein.“', ...ausgehend(k => { aussage(k, 'nimmt'); K.wirke({ ruf: { familie: 6 }, zaehle: F('kopf-hingehalten') }, k); return `Nebenan geht die Tür auf. ${namen(partner(k))} darf gehen. Das vergisst dir keiner. Die Strafe leider auch nicht.`; }), weiter: F('urteil') }] },
  { wenn: k => haft(k)?.schritt === 'verhoer', sagt: k => `Lampe an. ${akteVor(k)} Sie lehnt sich zurück. „Ihr Komplize hat schon alles erzählt.“ Sie schaut dabei kurz auf den Spickzettel in ihrer Hand.`, wahl: [
    { text: 'Schweigen', ...ausgehend(k => { aussage(k, 'schweigt'); return 'Du schweigst. Sie schweigt. Der Kühlschrank „Beweismittel“ springt an. Du gewinnst nach Punkten.'; }), weiter: F('urteil') },
    { text: '„Welcher Komplize?“', chance: { kunst: 'bluff', basis: 0.45, ruf: { personal: 0.004 } }, gut: { sagt: 'Sie dreht den Zettel um. Hinten steht nichts. „Der … andere.“ Es gibt keinen anderen. Das meiste wird gestrichen.', wirkung: k => { haft(k).punkte[steuert(k)] = haft(k).last * 0.3; haft(k).schritt = 'urteil'; }, weiter: F('urteil') },
      schlecht: { sagt: '„Ha! Sie haben ‚welcher‘ gesagt. Also gibt es mehrere.“', wirkung: k => { haft(k).punkte[steuert(k)] = haft(k).last * 1.2; haft(k).schritt = 'urteil'; }, weiter: F('urteil') } },
    { text: 'Alles zugeben', ...ausgehend(k => { aussage(k, 'nimmt'); return 'Du gibst alles zu. Auch Sachen von 1998. Sie ist gerührt und rechnet nur die Hälfte.'; }), weiter: F('urteil') }] },
];

// ---------- Strafe ----------
export const kautionFuer = n => Math.min(1500, Math.max(150, Math.round((100 + 12 * n) / 50) * 50));
const kaution = (k, n, wen) => { const S = kautionFuer(n); K.wirke({ sats: -S, zaehle: F('kaution') }, k); mein(k).kaution = { sats: S, tag: k.l.tag }; return S; };
const reicht = (k, n) => (k.env?.sats?.get?.() ?? 0) >= kautionFuer(n);
const zahlen = (n, ja, zurueck, danach) => [
  { text: k => `Kaution hinterlegen (${kautionFuer(n(k))} Sats)`, wenn: k => ja(k) && reicht(k, n(k)), sagt: 'Sie zählt nach. Sie zählt noch einmal nach. „Morgen früh gibt es das zurück. Wenn bis dahin nichts ist.“', wirkung: danach },
  { text: k => `Kaution (${kautionFuer(n(k))} Sats, so viel ist nicht da)`, wenn: k => ja(k) && !reicht(k, n(k)), sagt: 'Du legst hin, was da ist. Sie schiebt es zurück. „Wir sind kein Flohmarkt.“ Es geht auch ohne Geld.', weiter: zurueck }];
const freie = k => k.team.filter(w => !haft(k)?.wen.includes(w));
const urteilText = k => {
  const n = stufe(k), wen = strafen(k), dran = namen(wen);
  if (!wen.length || n === 0) return '„Das reicht nicht einmal für ein Formular. Ermahnung. Mündlich. Streng.“ Sie schaut streng.';
  return `„${dran}: ${n === 1 ? 'mittelschwerer Fall' : 'schwerer Fall, mit Ordner'}.“ Kaution, Sozialstunden oder ein Weilchen auf der Bank. ${freie(k).length ? `${namen(freie(k))} ${freie(k).length > 1 ? 'dürfen' : 'darf'} mitreden.` : ''}`;
};
const AM_TISCH = {}; // tun: { rede: FALCOS_TISCH } (unten eingetragen): Nach der Antwort geht das Gespräch gleich weiter
const urteil = [{ id: F('urteil'), wenn: k => haft(k)?.schritt === 'urteil', sagt: urteilText, wahl: [
  { text: 'Verstanden.', wenn: k => stufe(k) === 0, sagt: '„Und lächeln Sie nicht so.“ Die Tür geht auf.', wirkung: k => frei(k, haft(k).wen, 'Ermahnt worden. Mündlich. Sehr streng.') },
  ...zahlen(schwere, k => stufe(k) > 0, F('urteil'), k => { const S = kaution(k, schwere(k)); frei(k, haft(k).wen, `Gegen ${S} Sats Kaution frei. Morgen früh gibt es sie zurück, wenn niemand mehr auffällt.`); }),
  { text: k => `Sozialstunden (${stufe(k) * 2})`, wenn: k => stufe(k) > 0, ...ausgehend(k => { const wen = strafen(k), n = stufe(k) * 2; frei(k, haft(k).wen, `${n} Sozialstunden bekommen.`); sozialdienst(k, wen, n); return `„${n} Stationen, heute noch. Die erste: ${STATIONEN[0].was}.“ Es steht unter „Heute“, jede Station einzeln.`; }) },
  { text: k => `Absitzen (Bank im Security-Büro, ${stufe(k) + 1} Runden)`, wenn: k => stufe(k) > 0, sagt: 'Die Bank ist kurz und hart. An der Wand hängen elf Phantombilder. Alle sehen aus wie ihr Schwager.', wirkung: k => { const h = haft(k); Object.assign(h, { schritt: 'arrest', runden: stufe(k) + 1, da: false }); K.wirke({ versetze: { ort: BUERO, platz: 'sitz', i: 1 } }, k); }, tun: AM_TISCH },
  { text: 'Hildegard: „Jetzt hören Sie mal zu.“', wenn: [k => stufe(k) > 0 && k.team.includes('hildegard'), { einmal: F('hildegard') }], sagt: 'Hildegard steht auf. Señora Falcó setzt sich. Es geht um Manieren, Lampen und ob hier jemand schon gegessen hat. Aus dem Fall wird ein kleinerer.', wirkung: k => { const h = haft(k); for (const w of h.wen) h.punkte[w] = (h.punkte[w] ?? h.last) * 0.45; K.wirke({ einmal: F('hildegard') }, k); }, weiter: F('urteil') },
  { text: k => `${K.rufname(freie(k)[0] || '')} lenkt sie ab, alle anderen hinaus`, wenn: k => stufe(k) > 0 && freie(k).length > 0, chance: { kunst: 'bluff', basis: 0.45, ruf: { personal: 0.003 } }, gut: { sagt: '„Draußen parkt jemand auf dem Kiesmandala!“ – „Auf WELCHEM?“ Sie rennt. Ihr auch.', wirkung: k => befreit(k, haft(k).wen) }, schlecht: { sagt: '„Welches Mandala? … Setzen. Alle.“ Der Fall wird dicker.', wirkung: k => { const h = haft(k); for (const w of h.wen) h.punkte[w] = Math.min(130, (h.punkte[w] ?? h.last) + 15); }, weiter: F('urteil') } },
  { text: '„Darf ich mal zur Toilette?“', wenn: k => stufe(k) > 0, sagt: 'Links, dann gerade. Sie sieht dir nicht nach. Links geht es auch zur Wäscherei, dort steht ein voller Wäschewagen. Etwa eine Minute, dann wundert sie sich.', wirkung: flucht }] }];
function befreit(k, wen, x) { frei(k, wen, `${namen(wen)} aus dem Security-Büro geholt. Ohne Quittung.`, x); K.wirke({ zaehle: F('befreit'), ruf: { familie: 5 }, tat: { was: 'Gefangene befreit', schwere: 12, zeuge: true } }, k); }

// ---------- Arrest: jede Runde eine Möglichkeit ----------
const runde = (k, n = 1) => { const h = haft(k); h.runden = Math.max(0, h.runden - n); if (!h.runden) { K.wirke({ ruf: { englaender: 2 } }, k); frei(k, h.wen, 'Strafe abgesessen. Auf Holz.'); } };
const rundeWahl = (text, x, n = 1) => ({ ...x, text, tun: AM_TISCH, wirkung: k => { K.wirke(x.wirkung, k); K.wirke({ dauert: 12 }, k); runde(k, n); } });
const arrest = [{ id: F('arrest'), wenn: k => haft(k)?.schritt === 'arrest', sagt: k => `Auf der Bank. Noch ${haft(k).runden} ${haft(k).runden === 1 ? 'Runde' : 'Runden'}. Neben euch sitzt ein Engländer mit Sombrero. Er ist seit Montag hier. Freiwillig.`, wahl: [
  rundeWahl('Señora Falcós Bilder loben (kürzt ab)', { wenn: { einmal: F('bilder') }, sagt: 'Du nennst es „Spätwerk“. Sie holt noch zwei Bilder. Dann noch eins. Dabei vergeht eine Runde von selbst.', wirkung: { einmal: F('bilder'), merkeBei: { [FALCO]: { lob: '+1' } } } }, 2),
  rundeWahl('Hildegard verteilt Kekse (kürzt ab)', { wenn: [{ team: 'hildegard' }, { einmal: F('kekse') }], sagt: 'Kekse für die Bank, Kekse für die Security. Der Kollege am Monitor drückt für zwei Kekse auf die Uhr.', wirkung: { einmal: F('kekse'), satt: 6, ruf: { personal: 2 } } }, 2),
  rundeWahl('Mit dem Engländer reden', { sagt: k => `Er kennt jeden Dienstplan. „Listen, mate.“ ${HINWEISE.funk(k).replace(/Krrk\. ?/g, '')}`, wirkung: { ruf: { englaender: 2 }, laune: 3 } }),
  rundeWahl('Dösen', { sagt: 'Im Sitzen, Mund offen. Man wird dabei gezeichnet.', wirkung: { erholung: 10 } }),
  { text: '„Darf ich mal zur Toilette?“', sagt: 'Links, dann gerade. Links geht es auch zur Wäscherei, dort steht ein voller Wäschewagen. Etwa eine Minute, dann wundert sie sich.', wirkung: flucht }] }];

// ---------- Flucht ----------
function flucht(k) { const h = haft(k); Object.assign(h, { schritt: 'flucht', bis: k.l.ms + 12 * K.MIN_MS }); K.wirke({ kennt: 'personal.waescherei', tagebuch: 'Zur Toilette gegangen. Die Wäscherei liegt am selben Gang.' }, k); }
const hinterher = (k, ruft) => K.wirke({ jagd: { von: [FALCO, 'security'], n: 2, sek: 9, grund: AUSBRUCH, ruft } }, k);
function entwischt(k) {
  const h = haft(k), wen = h.wen; delete mein(k).haft; setzeFlag(k, mein(k).bank?.wen);
  K.wirke({ tat: { was: 'Aus der Vernehmung entwischt', schwere: 25, zeuge: true } }, nur(k, wen)); ruhe(k, alleVon(k), 20);
  K.wirke({ zaehle: F('geflohen'), laune: 10, einmal: F('geflohen'), tagebuch: `${namen(wen)}: aus dem Vernehmungszimmer entkommen. Jetzt hängt überall ein Bild. Umziehen wäre klug.` }, k);
}
const imWagen = k => {
  if (K.REG.fahrzeuge.has(WAGEN)) return void K.wirke({ steig: WAGEN, sagt: 'Deckel zu. Er rollt. Zur Tür in die Lobby, dann seid ihr draußen.' }, k);
  const wen = haft(k).wen; entwischt(k);
  K.wirke({ versetze: { ort: 'wing-3000.flur', platz: 'geraet', was: 'putzwagen', i: 0, sauber: true }, sagt: 'Zwischen den Laken rumpelt es durch halb Ibiza. Jemand sagt: „Der ist heute aber schwer.“ Dann steht der Wagen still. Zimmerflügel 3000.' }, k);
  K.wirke({ zustand: { versteckt: 6 } }, nur(k, wen));
};

// ---------- Sozialstunden ----------
const STATIONEN = [ // nur Orte, die immer offen sind: Die Frist läuft bis zum Morgen
  { n: 'liegen', wo: ['pool-palace', 'liege', 20], name: 'Liege schrubben', was: 'Liegen am großen Pool schrubben' }, { n: 'teller', wo: ['la-sal-terrasse', 'tisch', 2], name: 'Tellerberg', was: 'Teller auf der Terrasse vom La Sal stapeln' },
  { n: 'muell', wo: ['garten-palace', 'muelleimer', 2], name: 'Volle Mülltonne', was: 'Müll im Palmengarten sammeln' }, { n: 'prospekte', wo: ['lobby-palace.sitzgruppe'], name: 'Prospektstapel', was: 'Prospekte in der Lobby nach Farben sortieren' }];
const station = m => STATIONEN[(m.sozial.von - m.sozial.n) % STATIONEN.length];
export const sozialdienst = (k, wen, n) => { mein(k).sozial = { wer: wen, n, von: n, tag: k.l.tag }; K.wirke({ kennt: STATIONEN.slice(0, n).map(S => S.wo[0]) }, k); };
function gestundet(k) {
  const m = mein(k), z = m.sozial; if (!z) return;
  z.n--; senke(k, 8, z.wer);
  K.wirke({ ruf: { personal: 2 }, zaehle: F('sozialstunde') }, k);
  if (z.n) return void K.wirke({ sagt: `Geschafft: ${z.von - z.n} von ${z.von}. Als Nächstes: ${station(m).was}.` }, k);
  delete m.sozial; setzeAuf(k, z.wer, 0); abgegolten(k, z.wer);
  K.wirke({ laune: 6, merkeBei: { [FALCO]: { sozial: '+1' } }, tagebuch: `Alle ${z.von} Sozialstunden geleistet. Die Akte ist geschlossen.`, sagt: 'Alles geschafft. Señora Falcó stempelt „ERLEDIGT“ und legt das Bild zu den fertigen.' }, k);
}

// ---------- Gedächtnis: Wer verpfiffen wurde, spricht es an ----------
const VORWURF = {
  hildegard: 'Ich habe dich großgezogen. Oder wenigstens gefüttert. Und du sagst denen MEINEN Namen?', christian: 'Du hast mich verpfiffen. Früher hatte ich für so was eine Rechtsabteilung.', viktor: 'Du hast mich belastet. Ich bin ohnehin schwer.',
  micha: 'Du hast denen meinen Namen gegeben. Mit Nachnamen! Den hat jetzt jeder im Netz.', ramona: 'Und was hast du dafür bekommen? … Nichts? Umsonst verpfiffen? Das ist ja noch schlimmer.',
};
const REUE = { hildegard: 'Das in dem Zimmer. Die Frau sah so hungrig aus. Da redet man eben.', christian: 'Wegen vorhin: Das war ein strategisches Geständnis. Langfristig steigen wir alle.', viktor: 'Ich habe ausgesagt. Es war juristisch die bessere Lösung. Für mich.', micha: 'Das Passwort war sehr lang. Ich bin schwach geworden. Es ging nicht mal.', ramona: 'Zwölf Stadtpläne. Zwölf! Du hättest auch geredet. Hier, einer ist für dich.' };
const spaeter = k => { mein(k).still = k.l.ms + 120 * K.MIN_MS; }; // höchstens ein Vorwurf alle zwei Stunden, und nie direkt nach dem Verhör
const fertig = (k, w) => { const M = mein(k).merk[w]; if (M) M.gesagt = true; };
const sprichtAn = w => ({ id: `familie-${w}`, name: K.rufname(w), gesicht: w, ohneMerk: true, rede: [{ sagt: VORWURF[w] || 'Du hast mich verpfiffen.', wahl: [
  { text: 'Es tut mir leid.', sagt: 'Eine lange Pause. „Na gut. Aber du trägst heute die Handtücher.“', wirkung: k => { fertig(k, w); delete mein(k).merk[w]; K.wirke({ ruf: { familie: 3 }, erholung: -3 }, k); } },
  { text: 'Du hättest auch geredet.', sagt: 'Schulterzucken. Das heißt ja. Und dass es beim nächsten Mal auch so kommt.', wirkung: k => { fertig(k, w); K.wirke({ ruf: { familie: -2 } }, k); } },
  { text: 'Welches Verhör?', sagt: 'Ein Blick, wie ihn sonst nur leere Buffets bekommen. Das wird gemerkt.', wirkung: k => { fertig(k, w); mein(k).merk[w].n++; K.wirke({ laune: 3, ruf: { familie: -4 } }, k); } }] }] });
const bereut = (p, ich) => ({ id: `familie-${p}`, name: K.rufname(p), gesicht: p, ohneMerk: true, rede: [{ sagt: REUE[p] || 'Ich habe geredet. Tut mir leid.', wahl: [
  { text: 'Vergeben.', sagt: 'Erleichterung. Beim nächsten Mal wird geschwiegen, sagt der Blick.', wirkung: k => { fertig(k, ich); mein(k).treu[ich] = (mein(k).treu[ich] || 0) + 1; K.wirke({ ruf: { familie: 3 } }, k); } },
  { text: 'Dafür schuldest du mir ein Bier.', sagt: 'Aus einer Tasche kommt ein Dosenbier. Es war also schon vorbereitet.', wirkung: k => { fertig(k, ich); K.wirke({ gib: 'dosenbier' }, k); } }, { text: 'Das merke ich mir.', sagt: 'Beide merken es sich jetzt.', wirkung: k => { fertig(k, ich); K.wirke({ ruf: { familie: -2 } }, k); } }] }] });
function erinnern(k) {
  const m = mein(k), T = (k.leute || [{ team: k.team }]).find(T => T.team.includes(k.s.wer)) || { team: k.team };
  for (const [w, M] of Object.entries(m.merk)) if (!M.gesagt && !(m.still > k.l.ms) && T.team.includes(w) && T.team.includes(M.von) && !k.jagd) {
    spaeter(k);
    return void K.wirke({ tun: { frei: true, rede: w === k.s.wer ? bereut(M.von, w) : sprichtAn(w) } }, k);
  }
}

// ---------- Uhr, Ort, Tag, Tat ----------
const FALCOS_TISCH = { id: FALCO, name: 'Señora Falcó', bild: B('g-falco'), ohneMerk: true, rede: [...verhoer, ...urteil, ...arrest, { sagt: '„Sie dürfen gehen. Bitte. Ich habe Pause.“' }] };
AM_TISCH.rede = FALCOS_TISCH;
const RAUM = { verhoer: ZELLE, urteil: ZELLE, arrest: BUERO };
export function haftSchritt(k) {
  beschlagnahme(k);
  const m = mein(k), h = m.haft, hier = k.hier || k.orte;
  if (m.bank && !Rez.sitzt(k.s, k.l).length && k.l.ms > m.bank.bis + K.MIN_MS) { const wen = m.bank.wen; delete m.bank; setzeFlag(k, h?.wen); setzeAuf(k, wen, 20); abgegolten(k, wen); }
  if (!h) return erinnern(k);
  spaeter(k);
  if (h.schritt === 'flucht') {
    if (![...hier].some(o => o.startsWith('personal'))) return entwischt(k);
    if (h.bis && k.l.ms > h.bis) { h.bis = 0; hinterher(k, 'Die Toilette ist leer! ALLE ZU MIR!'); }
    return;
  }
  if (hier.has(RAUM[h.schritt])) { h.da = true; if (!k.jagd) K.wirke({ tun: { frei: true, rede: FALCOS_TISCH } }, k); } else if (h.da) { // einfach hinausgegangen
    if ([...hier].some(o => o.startsWith('personal'))) { h.schritt = 'flucht'; h.bis = 0; hinterher(k, 'Halt! Wir waren noch nicht fertig!'); } else entwischt(k);
  } else K.wirke({ versetze: { ort: RAUM[h.schritt], platz: 'sitz', i: 1, sauber: true } }, k); // geladen, während man noch unterwegs dorthin war
}
export function ort(k, o) { const h = mein(k).haft; if (h && o === RAUM[h.schritt]) haftSchritt(k); }
export function tag(k) {
  const m = mein(k);
  if (m.haft) { const wen = m.haft.wen; delete m.haft; setzeFlag(k, null); setzeAuf(k, wen, 15); abgegolten(k, wen); K.wirke({ tagebuch: 'Eine Nacht hat die Sache erledigt. Señora Falcó hatte Feierabend.' }, k); }
  if (m.bank) { delete m.bank; setzeFlag(k, null); }
  if (m.kaution && m.kaution.tag < k.l.tag) { K.wirke({ sats: m.kaution.sats, tagebuch: `Kaution zurück: ${m.kaution.sats} Sats. Passend gezählt.` }, k); delete m.kaution; }
  if (m.sozial && m.sozial.tag < k.l.tag) { const z = m.sozial; delete m.sozial; k.s.akte = [...k.s.akte, { was: 'Sozialstunden geschwänzt', schwere: 20, zeuge: FALCO, wer: z.wer, tag: k.l.tag, min: 330 }].slice(-30); K.wirke({ fahndung: 25 }, nur(k, z.wer)); K.wirke({ tagebuch: `Sozialstunden geschwänzt (${z.von - z.n} von ${z.von}). Das steht jetzt in der Akte.` }, k); }
}
export function tat(k, { zeuge, wer, was }) {
  const m = mein(k); if (!zeuge || !m.kaution || !wer.some(w => alleVon(k).includes(w)) || was === 'Phantombild verziert') return;
  K.wirke({ sagt: `Damit ist die Kaution weg: ${m.kaution.sats} Sats.`, tagebuch: `Aufgefallen. Die Kaution (${m.kaution.sats} Sats) behält das Haus.` }, k); delete m.kaution;
}
export const gehoert = k => {
  const m = mein(k), l = [];
  if (m.sozial) l.push({ id: F('sozial'), jetzt: true, wann: 'bis heute Abend', ort: station(m).wo[0], text: `Sozialstunde ${m.sozial.von - m.sozial.n + 1} von ${m.sozial.von}: ${station(m).was}.` });
  if (m.haft?.schritt === 'flucht') l.push({ id: F('flucht'), jetzt: true, wann: '', ort: 'personal.waescherei', text: 'Weg hier: In der Wäscherei steht ein voller Wäschewagen. Hineinklettern.' });
  else if (m.haft) l.push({ id: F('verhoer'), jetzt: true, wann: '', ort: RAUM[m.haft.schritt], text: `${namen(m.haft.wen)}: Señora Falcó wartet auf eine Antwort.` });
  if (m.kaution) l.push({ id: F('kautionszettel'), jetzt: false, wann: 'morgen früh', ort: 'lobby-palace.rezeption', text: `Kaution: ${m.kaution.sats} Sats zurück, wenn bis dahin keiner auffällt.` });
  return l;
};

// ---------- Auf der Bank: gefasst, während man andere steuerte ----------
const BANKZEIT = 24, SATZ = { christian: 'Die Bank war hart. Nicht meine Bank. Die Bank.', hildegard: 'Da müsste mal gewischt werden. Und die Frau isst zu wenig.', viktor: 'Ich habe die ganze Bank gebraucht. Beide.', ramona: 'Ich habe ein Phantombild von mir bekommen. Umsonst.', micha: 'Ich habe deren Monitor repariert. Jetzt sehen sie noch mehr.' };
const bankFrei = (k, holt, w) => { delete mein(k).bank; frei(k, w, null, { raus: false }); holt(k); };
Rez.bank({
  an: s => !!s.pakete.fahndung?.bank, ort: BUERO, zurueck: 'Die Security hat fertig belehrt. Wieder da.', satz: w => SATZ[w] || 'Die Bank ist sehr hart.',
  anruf: (k, wer, name, hin) => ({ id: F('bank'), name, gesicht: wer[0], ohneMerk: true, rede: [{ sagt: `${name} ${wer.length > 1 ? 'sitzen' : 'sitzt'} auf der Bank im Security-Büro. Besuch darf durch den Personalgang. Nach ein paar Minuten ist es sonst von selbst vorbei.`, wahl: [{ text: 'Hingehen', wirkung: hin }, { text: 'Noch nicht' }] }] }),
  abholung: (wer, name, holt) => ({ id: FALCO, name: 'Señora Falcó', bild: B('g-falco'), ohneMerk: true, rede: [{ id: F('bankwahl'), sagt: `„${name}. Gehört das Ihnen?“ Auf der Bank wird erleichtert gewinkt.`, wahl: [
    ...zahlen(k => mein(k).bank?.last ?? 10, () => true, F('bankwahl'), k => { const S = kaution(k, mein(k).bank?.last ?? 10); K.wirke({ ruf: { familie: 4 }, tagebuch: `${name} für ${S} Sats Kaution abgeholt.` }, k); bankFrei(k, holt, wer); }),
    { text: 'Hildegard: „Ich regel das.“', wenn: [{ team: 'hildegard' }, { einmal: F('hildegard') }], sagt: 'Hildegard stellt eine Dose Kekse auf die Akte. Die Akte geht nicht mehr auf.', wirkung: k => { K.wirke({ einmal: F('hildegard'), ruf: { personal: 1 } }, k); bankFrei(k, holt, wer); } },
    { text: 'Ablenken und mitnehmen', chance: { kunst: 'bluff', basis: 0.5 }, gut: { sagt: '„Hinter Ihnen brennt der Laminator!“ Er brennt nicht. Als sie sich wieder umdreht, ist die Bank leer.', wirkung: k => { delete mein(k).bank; befreit(k, wer, { raus: false }); holt(k); } }, schlecht: { sagt: '„Ich habe zwei Laminatoren.“ Die Bank bleibt besetzt. Ihr steht jetzt auch in der Akte.', wirkung: { tat: { was: 'Befreiungsversuch', schwere: 8, zeuge: true } }, weiter: F('bankwahl') } },
    { text: 'Nie gesehen.', sagt: `${name} hat das gehört. Die Bank bleibt besetzt.`, wirkung: { ruf: { familie: -3 }, laune: 2 } }] }] }),
});

export default {
  punkte: [
    { id: F('fluchtwagen'), ...neben('personal.waescherei', 'geraet', 0, 'waeschewagen'), name: 'Voller Wäschewagen', bild: B('v-tuchwagen'), zeichen: 'hand', art: 'machen', ohneMerk: true, jagd: true, versteck: true, wenn: k => k.s.pakete.fahndung?.haft?.schritt === 'flucht', tun: { wirkung: imWagen } },
    ...STATIONEN.map(S => ({ id: F(`dienst-${S.n}`), ...neben(...S.wo), name: `Sozialstunden: ${S.name}`, zeichen: 'stern', art: 'machen', ohneMerk: true, wenn: k => { const m = k.s.pakete.fahndung; return !!m?.sozial && station(m) === S; }, tun: { aktivitaet: F('sozialstunden') } }))],
  // auf dem Weg zur Wäscherei schaut im Gang doch einer hin; im Kittel nicht
  wachen: [{ id: F('wache-gang'), name: 'Personal', tags: ['aufpasser', 'security'], orte: ['personal'], wenn: k => k.s.pakete.fahndung?.haft?.schritt === 'flucht', ausser: { eins: [{ zustand: 'versteckt' }, { traegt: { tag: 'kittel' } }] }, r: 5, frist: 2.5, pause: 20, ruft: 'Zur Toilette geht es da lang!', folge: { wirkung: { zaehle: F('gejagt') }, jagd: { von: ['personal'], n: 1, sek: 7, grund: AUSBRUCH } } }],
  anhang: [{ tags: ['security', 'personal'], wahl: [{ text: 'Sich freiwillig zu Sozialstunden melden (2)', wenn: k => heiss(k) >= 15 && !mein(k).sozial && !mein(k).haft && (k.f?.tags?.includes('security') || k.f?.id === FALCO), sagt: `Freiwillig? Das gab es hier noch nie. Er sucht das Formular. Die erste Station: ${STATIONEN[0].was}. Danach ist die Akte zu.`, wirkung: k => { const wen = k.team.filter(w => wertVon(k.s, w) >= 15); senke(k, 10, wen); sozialdienst(k, wen, 2); } }] }],
  aktivitaeten: { [F('sozialstunden')]: { form: 'dauer', name: 'Sozialstunden', text: 'Schrubben, stapeln, sammeln. Ein Gast fotografiert euch und nennt es „authentisch“.', haltung: 'steht', min: 20, sek: 8, wirkt: { erholung: -10 }, ende: gestundet, abbruch: { laune: -1, sagt: 'Abgebrochen. Diese Station zählt noch nicht.' } } },
  zustaende: {
    [GEWAHRSAM]: { name: 'In Gewahrsam', art: 'schlecht', wenn: k => !!(k.s.pakete.fahndung?.haft?.wen.includes(k.s.wer) || k.s.pakete.fahndung?.bank?.wen.includes(k.s.wer)), erklaert: 'Festgenommen. Señora Falcó stellt Fragen; danach gibt es Kaution, Sozialstunden, die Bank oder einen Wäschewagen.' },
    [KAUTION]: { name: 'Auf Kaution frei', art: '', gruppe: true, wenn: k => !!k.s.pakete.fahndung?.kaution, erklaert: 'Fällt bis morgen früh keiner auf, gibt es die Sats zurück. Beim nächsten Zeugen sind sie weg.' },
    [SOZIAL]: { name: 'Sozialstunden', art: '', wenn: k => !!k.s.pakete.fahndung?.sozial?.wer.includes(k.s.wer), erklaert: 'Die nächste Station steht unter „Heute“ und trägt dort ein Zeichen. Solange lässt dich die Security in Ruhe. Bis morgen früh muss alles erledigt sein.' },
  },
};
