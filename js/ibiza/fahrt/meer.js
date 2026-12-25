// Ibiza-Welt, Paket „fahrt“, Punkte 5 und 14: das Tretboot mitsamt den Leuten darin kapern (und am nächsten Tag dafür zahlen), Schwimmen als eigener Weg durch
// Becken und Meer (nass, Kamera in der Tasche, Viktor, Pegel) und die Pool-Insel. Mieten, Baden und Bootstouren selbst gehören dem Paket „strand“.
import { wirke, REG, minuten, jeder, traegt, hat, gib, nimm, gilt } from '../kern.js';
import { BILD, auftritt, mein, wo, erwischt, weg, raus } from './hilfe.js';

const BOOT = 'fahrt-tretboot', SCHWIMMEN = 'fahrt-schwimmen', PEPE = 'strand-verleiher', PAAR = 'fahrt-paar', NASS = 'fahrt-nasses-geraet';
const TROCKEN = { wetter: 'schoen' }, IM_BOOT = { fahrzeug: BOOT };
const GERAETE = ['entdecken-kamera', 'entdecken-tele', 'entdecken-f-handy'];
const geraetInTasche = k => !hat(k.s, 'fahrt-beutel') && GERAETE.some(d => hat(k.s, d));
function absaufen(k) { for (const d of GERAETE) if (hat(k.s, d)) { nimm(k.s, d); mein(k).nass[d] = k.l.tag; wirke({ sagt: `${REG.dinge.get(d).name} war in der Tasche. Es gluckert. Reis hilft (La Sal, Küchennische), oder eine Nacht.` }, k); } }
// ---------- Tretboot ----------
export const schuld = k => k.s.flags['fahrt-schuld'] | 0;
const setzeSchuld = (k, n) => { if (n > 0) k.s.flags['fahrt-schuld'] = Math.min(500, n); else delete k.s.flags['fahrt-schuld']; };
const an = (k, m) => wirke({ merkeBei: { [PAAR]: m } }, k), paar = k => k.s.merk[PAAR] || {};
function kapern(k, nett = false) {
  wirke({ steig: BOOT, zaehle: 'fahrt-gekapert', laune: 8, ton: 'wave', effekt: { art: 'spritzt', gruppe: true, n: 20 } }, k);
  k.s.flags['fahrt-an-bord'] = 1; an(k, { gekapert: k.l.tag, mal: '+1' });
  if (nett) return wirke({ tagebuch: 'Bei Jutta und Bernd im Tretboot mitgefahren.' }, k);
  setzeSchuld(k, schuld(k) + 250); k.s.flags['fahrt-schuld-tag'] = k.l.tag;
  wirke({ tagebuch: 'Ein Tretboot gekapert. Mit Inhalt: Jutta und Bernd. Der Verleiher rief noch etwas von 250 Sats.', effekt: { art: 'ruft', ort: 'wassersport', text: 'He! Das ist vermietet!' } }, k);
  erwischt(k, 'Tretboot gekapert', 20, { ruft: 'Zurück an Land! Das ist vermietet!', r: 12 }); weg(k, 'boot');
}
// Was die beiden an Bord sagen, Minute für Minute: erst Entsetzen, dann der beste Tag ihres Urlaubs
const AN_BORD = [[1, 'Jutta: „Bernd, tu was.“ Bernd tritt.'], [3, 'Bernd: „Wir haben nur eine halbe Stunde bezahlt.“'], [6, 'Jutta: „Wo fahren wir denn hin?“ Sie klingt interessiert.'], [9, 'Bernd: „Schneller! Die holen auf!“ Keiner holt auf.'], [13, 'Jutta: „In zweiundzwanzig Jahren Ehe waren wir nie auf der Flucht.“'], [18, 'Bernd: „Morgen wieder? Gleiche Zeit?“']];
const FROH = 9;
const zahltag = k => schuld(k) > 0 && (k.s.flags['fahrt-schuld-tag'] ?? k.l.tag) < k.l.tag;
const sats = k => k.env?.sats?.get?.() ?? 0;
const beglichen = (k, x) => { setzeSchuld(k, 0); wirke({ merkeBei: { [PEPE]: { beglichen: '+1' } }, ...x }, k); };
export const anhang = [{ figur: PEPE,
  nah: [{ wenn: zahltag, r: 7, kommt: true, sagt: ['Sie! Zweihundertfünfzig! Das Boot hat jetzt Gefühle!', 'Da sind ja meine Seeräuber. Kasse ist hier.'], einmal: 'tag' }],
  wahl: [
    { vorn: true, text: k => `Das Boot von neulich bezahlen (${schuld(k)} Sats)`, wenn: k => zahltag(k) && sats(k) >= schuld(k), sagt: '„Danke. Beim nächsten Mal fragen Sie einfach. Kostet dasselbe, klingt aber besser.“', wirkung: k => { const n = schuld(k); beglichen(k, { sats: -n, fahndung: -10, ruf: { personal: 3 }, tagebuch: `Pepe das gekaperte Tretboot bezahlt: ${n} Sats.` }); } },
    { vorn: true, text: k => `Wegen der ${schuld(k)} Sats: So viel ist gerade nicht da.`, wenn: k => zahltag(k) && sats(k) < schuld(k), sagt: '„Ich habe vier Boote und einen Schwamm. Sie haben Arme.“' },
    { vorn: true, text: 'Über den Preis reden', wenn: k => zahltag(k) && !k.s.flags['fahrt-gehandelt'], chance: { kunst: 'handeln', basis: 0.5, ruf: { personal: 0.004 } }, gut: { sagt: '„Gut. Die Hälfte. Weil Jutta und Bernd fünf Sterne gegeben haben.“', wirkung: k => { k.s.flags['fahrt-gehandelt'] = 1; setzeSchuld(k, Math.ceil(schuld(k) / 2)); } }, schlecht: { sagt: '„Der Preis ist fest. Wie der Boden, auf dem Sie bleiben sollten.“', wirkung: { flag: 'fahrt-gehandelt' } } },
    { vorn: true, text: 'Das waren andere.', wenn: zahltag, chance: { kunst: 'bluff', basis: 0.3 }, gut: { sagt: 'Er schaut auf sein Klemmbrett. Dann auf euch. „Die sahen tatsächlich größer aus.“', wirkung: k => beglichen(k, { laune: 4, merke: { misstrauen: '+1' } }) }, schlecht: { sagt: '„Es gibt ein Foto. Sie winken.“ Fünfzig mehr, fürs Papier.', wirkung: k => { setzeSchuld(k, schuld(k) + 50); wirke({ fahndung: 5 }, k); } } },
    { vorn: true, text: 'Dafür Boote schrubben', wenn: zahltag, dauert: 30, sagt: 'Vier Boote, ein Schwamm. Eins heißt jetzt „Rüther“. Er meint es nett, glaube ich.', wirkung: k => beglichen(k, { erholung: -8, nass: 25, ruf: { personal: 5 }, fahndung: -10, zaehle: 'fahrt-geschrubbt', flag: 'fahrt-boot-ruether', tagebuch: 'Bei Pepe Boote geschrubbt. Schulden: null. Fingernägel: grün.' }) },
  ] }];
const amUfer = k => (wo(k)?.[1] ?? 999) < 200;
const IM_TRETBOOT = [
  { text: 'Schneller treten!', wenn: { einmal: 'fahrt-treten' }, zeige: 'immer', sperre: 'Die Waden sind für heute fertig.', chance: { kunst: 'ausdauer', basis: 0.5 }, wirkung: { einmal: 'fahrt-treten', erholung: -4, satt: -5 }, gut: { sagt: 'Das Heck hebt sich. Bernd jubelt. Physikalisch geht das nicht.', wirkung: { laune: 5, zustand: { 'fahrt-schwung': 12 }, effekt: { art: 'spritzt', gruppe: true, n: 24 } } }, schlecht: { sagt: 'Ihr fahrt im Kreis. Der Kreis ist sehr rund.' } },
  { text: 'Kurs wechseln: Wohin wollten Sie eigentlich?', wenn: k => paar(k).ziel !== k.l.tag, sagt: 'Jutta: „Einmal um die Boje.“ Bernd: „Einmal weg von Jutta.“ Beide lachen. Länger als nötig.', wirkung: k => { an(k, { ziel: k.l.tag, froh: 1 }); wirke({ laune: 3 }, k); } },
  { text: 'Zurückbringen und entschuldigen', wenn: amUfer, zeige: 'immer', sperre: 'Erst zurück ans Ufer, zur Station.', sagt: 'Pepe steht bis zu den Knien im Wasser. Er rechnet. Er lässt hundert nach.', wirkung: k => { setzeSchuld(k, schuld(k) - 100); raus(k); wirke({ fahndung: -8, ruf: { personal: 2 }, tagebuch: 'Das Tretboot zurückgebracht. Leicht benutzt.' }, k); } },
  { text: 'An Land springen', wenn: amUfer, zeige: 'immer', sperre: 'Zu weit draußen. Erst näher ans Ufer.', wirkung: k => raus(k) }, { text: 'Weiter' }];
export const fahrzeuge = {
  [BOOT]: { name: 'Tretboot mit Jutta und Bernd', karte: 'out', at: [107, 193], auf: 'wasser', tempo: 1, jagd: true, bild: BILD('tretboot-paar'), zeichne: { bild: BILD('tretboot-paar') }, zeige: k => k.s.in === BOOT || gilt({ zeit: ['10:00', '17:30'], ...TROCKEN }, k) && (k.l.wind?.st ?? 0) <= 2,
    ein: { ton: 'wave' }, aus: k => { const f = k.s.flags; delete k.s.fzg[BOOT]; delete f['fahrt-an-bord']; wirke({ nass: 15, effekt: { art: 'spritzt', gruppe: true }, sagt: paar(k).froh ? 'Jutta und Bernd treten allein zurück. Sie winken beidhändig. Das Boot fährt im Kreis.' : 'Jutta und Bernd treten sehr schnell zurück. Bernd salutiert.' }, k); },
    tun: { rede: { id: BOOT, name: 'Jutta und Bernd im Tretboot', bild: BILD('tretboot-paar'), ohneMerk: true, rede: [
      { wenn: IM_BOOT, sagt: k => (paar(k).froh ? 'Jutta steuert. Bernd hält Ausschau nach Verfolgern. Er hat eine Mütze aus Zeitung.' : 'Jutta schaut Bernd an. Bernd schaut euch an. Alle treten.'), wahl: IM_TRETBOOT },
      { sagt: k => (paar(k).froh ? 'Da sind Sie ja! Bernd hat extra gefrühstückt. Schwimmwesten haben wir auch.' : 'Ein Tretboot, einen Schritt vom Ufer. Jutta und Bernd sitzen drin und streiten, wo links ist.'), wahl: [
        { text: k => (paar(k).froh ? 'Leinen los!' : 'Rutschen Sie mal! Das ist ein Notfall!'), sagt: k => (paar(k).froh ? 'Bernd ruft „Volle Kraft!“. Pepe ruft etwas anderes.' : 'Sie rutschen. Aus Reflex. Dann legt ihr ab. „Bernd“, sagt Jutta, „wer sind diese Leute?“'), wirkung: k => kapern(k) },
        { text: 'Höflich fragen, ob noch Platz ist', wenn: { jagd: false }, chance: { kunst: 'mitleid', basis: 0.45, zustand: { betrunken: -0.2 } }, gut: { sagt: '„Wenn Sie mittreten.“ Man kann also auch fragen.', wirkung: k => kapern(k, true) }, schlecht: { sagt: '„Wir haben das Boot gemietet, um allein zu sein“, sagt Jutta. Bernd schaut aufs Meer.' } },
        { text: 'Wo gibt es so eins?', sagt: 'Bernd zeigt auf die Station: „Bei Pepe. Mit Pfand. Bis 18 Uhr.“' }, { text: 'Schönen Tag.' }] }] } } },
  [SCHWIMMEN]: { name: 'Schwimmen', karte: 'out', at: [48, 100], auf: 'wasser', schwimmt: true, tempo: 0.6, zeichne: { form: 'keins' }, zeige: () => false, wenn: k => k.karte === 'out' && !k.l.wetter.flut && !gilt({ zustand: 'voll' }, k), sperre: 'Nicht mit dem Pegel. Nicht mal als Flucht.', ein: [{ wirkung: insWasser }, { wenn: geraetInTasche, wirkung: { gib: NASS } }, { wenn: geraetInTasche, wirkung: absaufen }], aus: { effekt: { art: 'spritzt', gruppe: true, n: 10 }, ton: 'wave', sagt: 'Raus aus dem Wasser. Der Boden wird nass. Der Boden kann nichts dafür.' } },
};

// ---------- Schwimmen ----------
const imMeer = k => (wo(k)?.[1] ?? 0) > 188;
function insWasser(k) {
  const erst = k.s.einmal['fahrt-nass'] !== k.l.tag; k.s.einmal['fahrt-nass'] = k.l.tag;
  jeder(k, (wer, q) => {
    const bade = traegt(k.s, { tag: 'badesachen' }), viktor = wer === 'viktor', nudel = hat(k.s, 'fahrt-nudel');
    wirke({ nass: bade ? 60 : 100, laune: viktor ? (nudel ? 1 : -8) : bade ? 4 : 1, ...(viktor && erst && { sprich: { wer: 'viktor', sagt: nudel ? 'Die Nudel trägt. Sie trägt mich. Ich sage nichts mehr gegen Nudeln.' : 'Ich gehe nicht rein. Ich BIN drin. Wer war das?' } }) }, q);
    if (!bade && erst && !viktor) wirke({ sagt: 'Mit allem an. Die Hose wiegt jetzt das Doppelte.' }, q);
  });
  wirke({ zaehle: 'fahrt-geschwommen', ton: 'wave', effekt: { art: 'spritzt', gruppe: true, n: 26 } }, k);
  if (!imMeer(k) && !k.jagd && gilt({ zeit: ['21:00', '05:00'] }, k) && k.s.einmal['fahrt-nachtbad'] !== k.l.tag) { k.s.einmal['fahrt-nachtbad'] = k.l.tag; erwischt(k, 'Nachts im Pool gebadet', 5, { n: 1, ruft: 'Das Becken ist zu! Seit neun!' }); }
}
export function trocknen(k, wie) { // jedes nasse Gerät kommt zurück, nichts geht verloren
  const m = mein(k), l = Object.keys(m.nass); if (!l.length) return false;
  for (const d of l) gib(k.s, d);
  nimm(k.s, NASS); m.nass = {};
  wirke({ sagt: `${l.map(d => REG.dinge.get(d)?.name || d).join(', ')}: ${wie}`, laune: 3 }, k); return true;
}
const REIN = [['palace', [46, 93], 'Pool Palace'], ['ovalada', [75, 123], 'ovaler Pool'], ['insel', [160, 141], 'Pool White Island'], ['meer', [84, 192], 'Meer']];
const LIEGT = { nass: 20, erholung: 14, laune: 5 };
export const punkte = [
  ...REIN.map(([id, at, name]) => ({ id: `fahrt-rein-${id}`, karte: 'out', at, name: `${name}: ins Wasser`, zeichen: 'tropfen', jagd: true, ohneMerk: true, wenn: { fahrzeug: false, nicht: { wetter: 'flut' } }, rede: [{ sagt: k => (id === 'meer' ? 'Das Meer. Es hört hinten nicht auf.' : `Quer durch ist kürzer als außen herum.${gilt({ zeit: ['21:00', '05:00'] }, k) ? ' Das Becken ist seit 21 Uhr zu. Das Wasser weiß das nicht.' : ''}`) + (k.team.includes('viktor') && !hat(k.s, 'fahrt-nudel') ? ' Viktor steht schon hinter euch. Weit hinter euch.' : ''), wahl: [
    { text: 'Hineinspringen und schwimmen', wenn: { nicht: { zustand: 'voll' } }, zeige: 'immer', sperre: 'Nicht mit dem Pegel. Erst etwas essen, dann schwimmen.', wirkung: { steig: SCHWIMMEN } },
    { text: 'Die Schwimmnudel mitnehmen', wenn: k => !hat(k.s, 'fahrt-nudel') && id !== 'meer', sagt: 'Orange, einmal angebissen. Viktor nimmt sie an sich, ohne etwas zu sagen.', wirkung: { gib: 'fahrt-nudel' } }, { text: 'Trocken bleiben' }] }] })),
  { id: 'fahrt-insel', karte: 'out', at: [82, 125], vor: [75.5, 125.5], name: 'Aufblasbare Insel mit Palme', zeichen: 'stern', jagd: true, bild: BILD('insel'), wenn: { nicht: { wetter: ['regen', 'flut'] } }, rede: [
    { wenn: { nicht: { fahrzeug: SCHWIMMEN } }, sagt: 'Eine aufblasbare Insel mitten im ovalen Pool. Mit Palme. Ein Herr mit Zeitung wohnt dort, so sieht es aus.', wahl: [
      { text: 'Offiziell übersetzen lassen (40 Sats)', kostet: { sats: 40 }, pleite: 'Der Poolboy nimmt 40 Sats für die Überfahrt.', wenn: { zeit: ['10:00', '18:00'] }, zeige: 'immer', sperre: 'Die Überfahrt gibt es von 10 bis 18 Uhr. Schwimmen geht immer.', sagt: 'Der Poolboy zieht euch auf einem Brett hinüber. Er summt dabei. Nach zehn Minuten zieht er euch zurück.', dauert: 12, wirkung: { ...LIEGT, tagebuch: 'Mit der Fähre auf der Pool-Insel gewesen.' } }, { text: 'Hinschwimmen: vom Beckenrand aus ins Wasser', sagt: 'Der Einstieg ist links am Rand. Von dort sind es zehn Züge.' }, { text: 'Nur winken', sagt: 'Der Herr winkt mit der Zeitung zurück.' }] },
    { wenn: k => !k.s.einmal['fahrt-insel-erst'], sagt: 'Der Herr senkt die Zeitung. „Besuch. Ich bin seit Dienstag hier. Meine Frau denkt, ich hole Wasser.“', wirkung: k => { k.s.einmal['fahrt-insel-erst'] = 9e6; weg(k, 'insel'); }, wahl: [{ text: 'Dazulegen', dauert: 10, sagt: 'Die Insel sinkt vier Zentimeter. Er rückt. Man versteht sich.', wirkung: { ...LIEGT, zustand: { versteckt: 25 } } }, { text: 'Ihrer Frau etwas ausrichten?', sagt: '„Ja. Dass der Brunnen weit ist.“', wirkung: { laune: 4, zaehle: 'fahrt-robinson' } }, { text: 'Weiterschwimmen' }] },
    { sagt: k => `„Ah, die Nachbarn.“ Er zeigt auf Seite drei. ${k.s.akte.length ? `„Hier steht: ${k.s.akte.at(-1).was}. Waren Sie das?“` : '„Nichts los auf dem Festland.“'}`, wahl: [
      { text: 'Hinter der Palme verstecken', wenn: { jagd: true }, wirkung: { zustand: { versteckt: 30 } }, sagt: 'Die Palme ist einen Meter hoch. Der Herr hält die Zeitung davor. Doppelseite.' }, { text: 'Dazulegen', wenn: { einmal: 'fahrt-insel-liegen' }, zeige: 'immer', sperre: 'Heute wart ihr schon dran. Er führt eine Liste.', dauert: 10, sagt: 'Er liest vor. Das Wetter. Zweimal.', wirkung: { ...LIEGT, einmal: 'fahrt-insel-liegen', gib: 'dosenbier' } }, { text: 'Weiterschwimmen' }] }] },
  { id: 'fahrt-reis', karte: 'la-sal', at: [21, 4], name: 'Reis, sehr viel', zeichen: 'teller', art: 'nehmen', ohneMerk: true, wenn: k => !!Object.keys(mein(k).nass).length || !hat(k.s, 'fahrt-beutel'), rede: [{ sagt: 'Ein Kübel ungekochter Reis neben der Küchentür. Daneben eine Rolle Gefrierbeutel.', wahl: [
    { text: 'Das nasse Gerät in den Reis legen', wenn: k => !!Object.keys(mein(k).nass).length, dauert: 20, sagt: 'Zwanzig Minuten. Der Reis knistert. Morgen gibt es Paella mit Blitz.', wirkung: k => trocknen(k, 'trocken und geht wieder.') },
    { text: 'Einen Gefrierbeutel nehmen', wenn: { nicht: { hat: 'fahrt-beutel' } }, sagt: 'Drei Liter, mit Verschluss. Da passt jede Kamera hinein.', wirkung: { gib: 'fahrt-beutel' } }, { text: 'Weiter' }] }] },
  { id: 'fahrt-aushang', karte: 'out', at: [101, 187], name: 'Aushang an der Station', zeichen: 'lupe', art: 'ansehen', bild: BILD('aushang'), wenn: k => zahltag(k) && k.l.tag - k.s.flags['fahrt-schuld-tag'] >= 2, ohneMerk: true, rede: [{ sagt: k => `„Gesucht: Familie, gelbes Boot. Offen: ${schuld(k)} Sats. Winkt gern.“ Das Foto ist gut. Hildegard hätte gern einen Abzug.`, wahl: [{ text: 'Zu Pepe gehen', sagt: 'Er steht zehn Schritte weiter. Zahlen, handeln oder schrubben.' }, { text: 'Den Aushang abnehmen', wenn: { einmal: 'fahrt-aushang' }, sagt: 'Morgen hängt er wieder. Pepe hat einen Kopierer.', wirkung: k => { k.s.einmal['fahrt-aushang'] = k.l.tag; erwischt(k, 'Steckbrief abgenommen', 4, { n: 1 }); } }] }] },
];
export const figuren = [{ id: PAAR, name: 'Jutta und Bernd', n: 2, zusammen: true, zeigName: true, look: { hemd: '#F2C94C', haar: '#C9A26B', hut: 'stroh' }, tags: ['gast'],
  tag: auftritt({ von: '08:00', ort: 'la-sal', tut: 'frühstückt' }, { von: '09:45', weg: true }, { von: '17:45', ort: 'strand-palace', platz: 'liege', haltung: 'liegt', wenn: { nicht: { wetter: ['regen', 'flut'] } }, tut: 'liegt noch in der letzten Sonne' }, { von: '19:30', ort: 'la-sal', tut: 'isst zu Abend' }, { von: '21:30', weg: true }),
  nah: [{ wenn: k => paar(k).froh && paar(k).gekapert < k.l.tag, r: 4, sagt: ['Käpt’n! Wann legen wir ab?', 'Bernd, da sind sie! Die Seeräuber!'], einmal: 'tag' }],
  plausch: [['Links ist da, wo der Daumen rechts ist.', 'Dann sind wir seit Montag falsch.']],
  rede: [
    { wenn: k => paar(k).froh && paar(k).gekapert < k.l.tag, sagt: 'Seit neulich schläft Bernd durch. Wir haben Pepe fünf Sterne gegeben. Unter „Freizeitangebot“ steht jetzt: Entführung.', wahl: [{ text: 'Morgen um zehn, am Steg.', sagt: '„Ich bringe Brote mit“, sagt Jutta. Hier ist schon mal eins.', wenn: { einmal: 'fahrt-brote' }, wirkung: { einmal: 'fahrt-brote', satt: 12, laune: 4 } }, { text: 'Hat Sie jemand nach uns gefragt?', wenn: k => k.s.werte.fahndung > 0 && paar(k).ausgesagt !== k.l.tag, sagt: '„Die Security. Bernd hat gesagt: ein Boot voller Delfine.“', wirkung: { fahndung: -12, merke: { gedeckt: '+1' } } }, { text: 'Bis später.' }] },
    { wenn: k => paar(k).gekapert != null && !paar(k).froh, sagt: 'Bernd stellt sich vor Jutta. „Heute sind wir zu Fuß.“', wahl: [{ text: 'Ein Bier als Entschuldigung', kostet: { dosenbier: 1 }, pleite: 'Dafür bräuchtest du ein Dosenbier.', sagt: '„Na ja“, sagt Bernd, „der Fahrtwind war schön.“', wirkung: { merke: { froh: 1 }, ruf: { gaeste: 3 } } }, { text: 'Schönen Tag.' }] },
    { sagt: 'Wir haben für heute ein Tretboot. Von zehn bis halb sechs. Bernd will links herum, ich will Ruhe.' }] }];
export const dinge = {
  'fahrt-nudel': { name: 'Schwimmnudel', text: 'Orange. Viktor geht damit ins Wasser. Unter Protest, aber er geht.', stapel: 1, bild: BILD('nudel') },
  'fahrt-beutel': { name: 'Gefrierbeutel', text: 'Drei Liter. Kamera und Handy bleiben beim Schwimmen trocken.', stapel: 1, bild: BILD('beutel') },
  [NASS]: { name: 'Nasses Gerät', text: 'Es gluckert. In den Reis im La Sal legen oder eine Nacht warten, dann geht es wieder.', stapel: 1, bild: BILD('nass'), benutzen: { wirkung: { laune: -1, effekt: { art: 'spritzt', n: 4 } }, sagt: 'Schütteln hilft nicht. Es macht nur mehr Tropfen.' } },
};
export const zustaende = { 'fahrt-schwung': { name: 'In Fahrt', art: 'gut', tempo: 1.35, erklaert: 'Alle treten im Takt. Das Boot ist schneller.' } };
export const umwelt = [{ wenn: { fahrzeug: SCHWIMMEN }, wirkt: { satt: -6, erholung: 4 } }];
export const sprueche = [
  { wenn: { fahrzeug: SCHWIMMEN }, wer: 'viktor', sagt: ['Hier ist es überall nass. Auch unten.', 'Ich zähle die Züge. Es ist einer.'] }, { wenn: { fahrzeug: SCHWIMMEN }, wer: 'hildegard', sagt: 'Kopf hoch! Die Frisur!' }, { wenn: { fahrzeug: SCHWIMMEN }, wer: 'christian', sagt: 'Liquide. Endlich.' },
  { wenn: IM_BOOT, wer: 'hildegard', sagt: 'Entschuldigen Sie meine Familie. Kekse?' }, { wenn: IM_BOOT, wer: 'ramona', sagt: 'Zu fünft wird es günstiger.' }, { wenn: IM_BOOT, wer: 'viktor', sagt: 'Ein Boot ist ein Loch im Wasser. Wir sitzen drin.' },
];
export const on = {
  tag(k) { trocknen(k, 'über Nacht getrocknet. Geht wieder.'); delete k.s.flags['fahrt-an-bord']; delete k.s.flags['fahrt-gehandelt']; if (zahltag(k) && k.l.tag - k.s.flags['fahrt-schuld-tag'] >= 2) setzeSchuld(k, schuld(k) + 50); },
  minute(k) {
    const s = k.s, id = s.in;
    if (id === BOOT) { const n = (s.flags['fahrt-an-bord'] = (s.flags['fahrt-an-bord'] | 0) + 1), z = AN_BORD.find(x => x[0] === n - 1); if (z) wirke({ sagt: z[1], ...(n - 1 >= FROH && { laune: 1 }) }, k); if (n - 1 === FROH) an(k, { froh: 1 }); return; }
    if (id !== SCHWIMMEN) return void (s.flags['fahrt-lang'] && delete s.flags['fahrt-lang']);
    const n = (s.flags['fahrt-lang'] = (s.flags['fahrt-lang'] | 0) + 1), schief = gilt({ zustand: 'betrunken' }, k), offen = k.l.min < minuten('21:00');
    if (n % 4 === 0) wirke({ nass: 30 }, k);
    if (n >= (schief ? 3 : 10) && (imMeer(k) || schief) && !k.jagd) { const mal = (s.merk['fahrt-rettung'] ||= {}); mal.n = (mal.n | 0) + 1; wirke({ steig: false, laune: 2, ton: 'pfeifen', zaehle: 'fahrt-gerettet', ...(imMeer(k) && { versetze: { karte: 'out', at: [84, 188] } }), sagt: `${schief ? 'Ihr schwimmt im Kreis. Der Kreis wird kleiner.' : 'Die Boje war erst der Anfang.'} ${offen ? 'Der Rettungsschwimmer' : 'Ein Spaziergänger'} holt euch heraus.${mal.n > 1 ? ` „Schon wieder“, sagt er. „Das ${mal.n}. Mal.“` : ' Er sagt nichts. Er atmet nur laut.'}`, tagebuch: 'Aus dem Wasser geholt worden. Freiwillig war das nicht.' }, k); }
  },
};
