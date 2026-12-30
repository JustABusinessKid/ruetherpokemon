// Park-Welt, Paket „jahreszeit“: der Umschalter für die vier Jahreszeiten und was der ganze Park davon hat (Öffnungszeit, Schmuck am Verteilerplatz, Licht,
// Mitmachen, Schulprogramme, Sommernacht). Was sich in einer Welt ändert, zeigt die Welt selbst: Merker eigentuemer-jahreszeit. Übergabe: docs/park/jahreszeit.md.
import { wirke, gilt, minuten } from '../../ibiza/kern.js';
import { park, betrieb, schluss } from '../simwelt.js';
import { J, FLAGGE, JAHR, jahr, HELFER, DABEI, dabei, werk, ereignis, NAECHSTE } from './jahr.js';
import { schicht } from './bild.js';
import { schicht as klang } from './klang.js';
import klassen from './klassen.js';

const std = min => min / 60, BETRIEB = J('betrieb');
// Der Merker darf von überall kommen (Rad im Büro, Leitstand): Hier folgt der Park, einmal je Wechsel. Ohne Simulation bleibt es beim Schmuck
function folge(k) {
  const P = (k.s.pakete.jahreszeit ||= {}), z = jahr(k.s), alt = P.an || 'februar';
  if (z.id !== alt) {
    P.an = z.id; wirke({ loeseAus: ereignis(alt) }, k);
    const a = park(k)?.befehl('leitung', { art: 'oeffnung', von: z.zeit[0], bis: z.zeit[1] });
    wirke({ tagebuch: `Der Park ist jetzt auf „${z.name}“ gestellt.${a?.ok ? ` Offen von ${std(z.zeit[0])} bis ${std(z.zeit[1])} Uhr.` : ''}`, sagt: `${z.durchsage}` }, k);
  }
  if (z.id !== 'februar' && !gilt({ ereignis: ereignis(z.id) }, k)) wirke({ loese: { [ereignis(z.id)]: 1410 } }, k);
  // BETRIEB: Solange Gäste da sind und kein Gewitter steht. Wird geräumt oder macht die Leitung früher zu, gehen Laternenzug und Spuk nach Hause (der Tageslauf einer Figur sieht nur die Lage, darum ein Ereignis)
  const soll = z.id !== 'februar' && betrieb(k) && !k.l.wetter?.gewitter; if (soll !== gilt({ ereignis: BETRIEB }, k)) wirke(soll ? { loese: { [BETRIEB]: Math.max(1, Math.ceil(schluss(k.s) - k.l.min)) } } : { loeseAus: BETRIEB }, k);
}
const stelle = id => k => { if (id === 'februar') wirke({ flagWeg: FLAGGE }, k); else wirke({ flag: { [FLAGGE]: id } }, k); wirke({ effekt: { art: 'blende' }, ton: [{ f: 220, f2: 440, type: 'triangle', t: 0.5, g: 0.1 }] }, k); folge(k); };
const rad = { id: J('rad'), name: 'Jahresrad', karte: 'park-gaenge', at: [270, 193], zeichen: 'stern', klein: true, ohneMerk: true, rede: [{
  sagt: k => `Ein Rad aus Holz, so hoch wie ein Schrank. Fünf Felder, ein Zeiger, eine Kurbel. Er steht auf „${jahr(k.s).name}“. Wer kurbelt, stellt den ganzen Park um.`,
  wahl: [...JAHR.map(z => ({ text: `${z.name}: ${z.kurz}`, wenn: k => jahr(k.s).id !== z.id, zeige: 'immer', sperre: 'Steht schon so.', sagt: z.gestellt, wirkung: stelle(z.id) })), { text: 'Finger weg' }] }] };

// ---------- Frau Lohse, Saisonlager: im Büro neben dem Rad, sobald etwas umgestellt ist am Verteilerplatz ----------
const mach = z => z.mach && { wenn: { ereignis: ereignis(z.id) }, sagt: k => (werk(k.s, z.id).length ? `${z.mach.wieder} Bis jetzt: ${werk(k.s, z.id).length} von ${NAECHSTE}.` : z.mach.sagt), wahl: [
  ...z.mach.wahl.map(([text, sagt], i) => ({ text, sagt, wenn: [{ einmal: J('werk') }, k => werk(k.s, z.id).length < NAECHSTE], zeige: 'immer', sperre: k => (werk(k.s, z.id).length >= NAECHSTE ? 'Kein Platz mehr. Schöner wird es nicht.' : 'Eins am Tag. Sonst habt ihr morgen nichts mehr zu tun.'), wirkung: k => {
    const P = (k.s.pakete.jahreszeit ||= {}); P.werk = { ...P.werk, [z.id]: [...werk(k.s, z.id), i] }; const n = P.werk[z.id].length;
    wirke([{ wirkung: { einmal: J('werk'), laune: 5, effekt: { art: 'steigt', was: 'stern', gruppe: true } } }, { wirkung: dabei(z.id) }], k);
    if (n === 3) wirke({ gib: { [J(`ding-${z.id}`)]: 1 }, tagebuch: z.mach.buch }, k); if (n === NAECHSTE) wirke({ sats: 2000, sagt: 'Voll. Frau Lohse macht ein Foto. Sie sagt, für die Versicherung. Es hängt morgen an ihrem Kühlschrank.' }, k); } })),
  { text: 'Was ist das hier?', sagt: z.erklaert }, { text: 'Weiter' }] };
// Dasselbe am Stück selbst: Wer es antippt, muss Frau Lohse nicht suchen
const platz = { id: J('platz'), name: 'Mitmachen am Verteilerplatz', karte: 'park', at: [272.5, 376.5], zeichen: 'stern', klein: true, r: 3, wenn: { eins: HELFER.map(id => ({ ereignis: ereignis(id) })) }, ohneMerk: true, rede: JAHR.map(mach).filter(Boolean) };
const lohse = {
  id: J('lohse'), name: 'Frau Lohse', zeigName: true, look: { hemd: '#6B5BC2', hose: '#33405A', haar: '#D8C08A', brille: true, hand: 'schluessel', kurz: false }, tags: ['personal'],
  tag: [{ von: '05:30', weg: true }, { von: '09:00', ort: 'park.verteilerplatz', platz: 'sitz', haltung: 'steht', tut: 'hilft mit', wenn: { eins: HELFER.map(id => ({ ereignis: ereignis(id) })) } }, { von: '09:00', ort: 'park-gaenge.buero', platz: 'sitz', tut: 'wartet auf die nächste Jahreszeit' }, { von: '21:30', weg: true }],
  nah: [{ wenn: { tut: 'hilft mit' }, r: 5, sagt: ['Ihr kommt genau richtig. Es fehlt noch etwas.', 'Nicht drauftreten, das ist Jahreszeit.'], einmal: 'tag' }],
  rede: [...JAHR.map(mach).filter(Boolean),
    { sagt: 'Lohse, Saisonlager. Unten stehen vier Kisten: Frühling, Sommer, Halloween, Winter. Am Rad wird gekurbelt, ich trage. Der Februar braucht keine Kiste, der Februar ist einfach da.', wahl: [
      { text: 'Welche ist die beste?', sagt: 'Halloween. Da darf ich Leute erschrecken und bekomme es bezahlt. Vierzig Zusatzkräfte brauchen wir dann, ich kenne alle. Tagsüber sind das Zahnarzthelferinnen.' },
      { text: 'Im Februar Sommer?', sagt: 'Das Rad stellt den Park um, nicht das Wetter. Lampions im Schnee, das ist sogar schöner. Sagt es aber nicht dem Sommer.' }, { text: 'Danke' }] }],
};

// ---------- Sommernacht: der Laternenzug, und Lichter auf dem Wasser ----------
const LAEUFT = id => ({ alle: [{ ereignis: ereignis(id) }, { ereignis: BETRIEB }] });
const SOMMER = LAEUFT('sommer'), zug = { id: J('zug'), name: 'Laternenzug', n: 7, zusammen: true, versatz: 10, tags: ['gast', 'familie'], look: { hemd: '#F2C94C', hose: '#33405A', hand: 'lampe' },
  tag: [{ von: '05:30', weg: true }, { von: '20:15', ort: 'park.verteilerplatz', platz: 'treff', tut: 'sammelt sich', wenn: SOMMER }, { von: '20:15', weg: true }, { von: '20:45', ort: 'park.leuchtturm', platz: 'treff', tut: 'zieht zum Hafen', wenn: SOMMER }, { von: '20:45', weg: true }, { von: '22:55', weg: true }],
  nah: [{ r: 5, sagt: ['Wir ziehen zum Leuchtturm. Kommt mit, es ist nicht weit. Es ist weit.', 'Rabimmel. Oder heißt das hier anders?'], einmal: 'tag' }],
  rede: [{ sagt: k => (k.s.werte && werk(k.s, 'wasser').length ? 'Eure Laterne von neulich schwimmt noch. Die da, die kleine, die andere überholt.' : 'Sieben Leute mit Laternen. Am Steg setzen sie die aufs Wasser, und die Strömung macht den Rest.'), wahl: [
    { text: 'Eine Laterne aufs Wasser setzen', wenn: [{ tut: 'zieht zum Hafen', einmal: J('wasser'), zeit: ['21:00', '23:00'] }], zeige: 'immer', sperre: 'Eine je Abend, am Leuchtturm, ab neun.', sagt: 'Sie dreht sich einmal, dann weiß sie, wohin. Von heute an fährt sie jede Sommernacht mit.', wirkung: k => { const P = (k.s.pakete.jahreszeit ||= {}); P.werk = { ...P.werk, wasser: [...werk(k.s, 'wasser'), 1].slice(-12) }; wirke([{ wirkung: { einmal: J('wasser'), laune: 8, erholung: 6, tagebuch: 'Eine Laterne auf den Kanal gesetzt. Sie ist nicht untergegangen. Christian hat gefragt, was die Miete kostet.' } }, { wirkung: dabei('wasser') }], k); } },
    { text: 'Schön macht ihr das' }] }] };

// ---------- Halloween: die vierzig Zusatzkräfte. Um fünf in der Maske, ab sechs zu zehnt auf vier Plätzen ----------
// Ohne platz: Der eine Treff je Ort gehört dem Stammpersonal und wird für das ganze Jahr vergeben, auch wenn gerade niemand spukt. Hinterhof statt Stahltor: Dort lägen fünf von zehn unter den Zahnrädern
const SPUK = LAEUFT('halloween'), zusatz = [['kesselplatz', '#9FC28A', '#4A4038'], ['fabrikhof', '#C9D4DA', '#5A3A6A'], ['weg-hinterhofgasse-4', '#B7A6D8', '#28282F'], ['verteilerplatz', '#D8CBA0', '#6B2E2E']].map(([ort, haut, hemd], g) => ({
  id: J(`zusatz-${g}`), name: 'Zusatzkraft', n: 10, zusammen: true, abstand: 1.5, versatz: 14, tags: ['personal'], look: { haut, hemd, hose: '#28282F' },
  tag: [{ von: '05:30', weg: true }, { von: '16:45', ort: 'park.verteilerplatz', platz: 'sitz', haltung: 'steht', tut: 'ist in der Maske', wenn: SPUK }, { von: '16:45', weg: true }, { von: '17:40', ort: `park.${ort}`, tut: 'spukt', wenn: SPUK }, { von: '17:40', weg: true }, { von: '23:00', weg: true }],
  nah: [{ wenn: { tut: 'spukt' }, r: 3.5, sagt: ['Buh. Also: BUH.', 'Entschuldigung, wo ist hier die Horrorzone?', 'Ich bin tot. Seit sechs. Bis elf.'], einmal: 'besuch', wirkung: { effekt: { art: 'bebt', ms: 200 } } }, { wenn: { tut: 'ist in der Maske' }, r: 4, sagt: 'Nicht lachen, das reißt.', einmal: 'tag' }],
  rede: [{ wenn: { tut: 'ist in der Maske' }, sagt: 'Vierzig Leute, zwei Schminkkoffer. Wer zuletzt kommt, wird Geist, da reicht das Laken.', wahl: [{ text: 'Viel Spaß' }] }, { sagt: ['Vierzig Zusatzkräfte sind wir. Tagsüber mache ich Zahnreinigung. Das hier ist entspannter.', 'Ein Kind hat mich getröstet. Ich glaube, ich mache das falsch.', 'Um elf ist Feierabend. Dann fahren zehn Untote mit dem Bus.'], wahl: [{ text: 'Zurück erschrecken', wenn: { einmal: J('buh') }, zeige: 'immer', sperre: 'Für heute habt ihr genug erschreckt.', sagt: 'Er lässt den Eimer fallen. Dann schüttelt er euch die Hand. Mit der falschen, die echte steckt im Ärmel.', wirkung: { einmal: J('buh'), laune: 6, effekt: { art: 'jubelt', gruppe: true } } }, { text: 'Weiterspuken' }] }] }));

// ---------- „Man hört“: wohin man heute gehen kann. Im Februar das Rad, bis einmal gekurbelt wurde; sonst, was die Jahreszeit gerade hat ----------
export function gehoert(k) {
  const z = jahr(k.s), da = id => !!k.s.alben[DABEI]?.[J(`e-${id}`)], frei = key => gilt({ einmal: J(key) }, k), l = [];
  const neu = (id, von, bis, ort, text) => { if (k.l.min < minuten(bis)) l.push({ id: J(`h-${id}`), ort, wann: id === 'rad' ? '' : `${von} bis ${bis}`, von: minuten(von), jetzt: k.l.min >= minuten(von), text }); };
  if (z.id === 'februar') { if (!HELFER.some(da)) neu('rad', '05:30', '04:55', 'park-gaenge.buero', 'Im Büro des Eigentümers, unter dem Park, steht ein Jahresrad. Wer kurbelt, stellt alles um: Frühling, Nachtpark, Halloween, Wintertraum.'); return l; }
  if (frei('werk') && werk(k.s, z.id).length < NAECHSTE) neu('werk', '09:00', '21:30', J('platz'), z.mach.hoert);
  if (z.id === 'fruehling') for (const [id, ...x] of klassen.gehoert) if (frei(id) && !da(id)) neu(id, ...x);
  if (!betrieb(k) || k.l.wetter?.gewitter) return l;
  if (z.id === 'sommer') { neu('sammeln', '20:15', '20:45', 'park.verteilerplatz', 'Der Laternenzug sammelt sich.'); if (frei('wasser')) neu('zug', '20:45', '22:55', 'park.leuchtturm', 'Der Laternenzug ist am Leuchtturm. Ab neun kommen die Lichter aufs Wasser.'); }
  if (z.id === 'halloween') { neu('maske', '16:45', '17:40', 'park.verteilerplatz', 'Vierzig Zusatzkräfte sitzen in der Maske.'); if (frei('buh')) neu('spuk', '17:40', '23:00', 'park.kesselplatz', 'Im Reich der Maschinen arbeiten vierzig Leute, die nicht auf dem Dienstplan stehen.'); }
  return l;
}

export default {
  id: 'jahreszeit', gehoert,
  figuren: [lohse, zug, ...zusatz, ...klassen.figuren], punkte: [rad, platz], schichten: [schicht, klang],
  ereignisse: [...JAHR.slice(1).map(z => ({ id: ereignis(z.id), name: z.name, text: z.durchsage, still: true, chance: 0, dauer: 1410 })), { id: BETRIEB, name: 'Es sind Gäste da', still: true, chance: 0, dauer: 1410 }],
  dinge: Object.fromEntries(JAHR.filter(z => z.ding).map(z => [J(`ding-${z.id}`), { stapel: 1, ...z.ding }])),
  sammlungen: { [DABEI]: { name: 'Vier Jahreszeiten', text: 'Einmal rund ums Jahr, ohne den Park zu verlassen.', eintraege: [...JAHR.filter(z => z.mach).map(z => ({ id: J(`e-${z.id}`), name: z.mach.name, text: z.mach.eintrag, hinweis: `Das Jahresrad im Büro des Eigentümers auf „${z.name}“ stellen, dann zu Frau Lohse am Verteilerplatz.` })), { id: J('e-wasser'), name: 'Licht auf dem Wasser', text: 'Eine Laterne, die jede Sommernacht wiederkommt.', hinweis: 'Nachtpark, ab neun am Leuchtturm.' }, ...klassen.eintraege],
    belohnung: [{ ab: 4, text: 'Halbes Jahr', wirkung: { sats: 900, laune: 4 } }, { alle: true, text: 'Ganzes Jahr', wirkung: { sats: 3500, tagebuch: 'Alle vier Jahreszeiten in einem Februar geschafft. Frau Lohse nennt es Überstunden.' } }] } },
  daten: [...JAHR.filter(z => z.mach).flatMap(z => [dabei(z.id), { gib: { [J(`ding-${z.id}`)]: 1 } }]), dabei('wasser'), ...klassen.daten, { loese: Object.fromEntries(JAHR.slice(1).map(z => [ereignis(z.id), 1410])) }, { loese: { [BETRIEB]: 1410 } }],
  on: { minute: folge },
  clean: r => ({ ...(JAHR.some(z => z.id === r?.an) && { an: r.an }), werk: Object.fromEntries([...JAHR.map(z => z.id), 'wasser'].map(id => [id, (Array.isArray(r?.werk?.[id]) ? r.werk[id] : []).filter(n => [0, 1, 2].includes(n)).slice(0, 12)]).filter(([, l]) => l.length)) }),
};
