// Park-Welt, Paket „bekannte“: Moshe verkauft das VIP-Paket Diamant, eine Führung durch die geheimen Gänge. Es gibt sie nicht, die Käufer schon.
// Ein Verkaufstag: ab 08:45 stehen vier Käufer bei Moshe am Verteilerplatz, ab 10:30 vor der Kulissentür beim Dschungelcamp. Wer sie abholt, hat sie im Schlepptau (Gänsemarsch, auch durch
// Türen, Schicht in leute.js) und erfüllt unten vier Versprechen, die Moshe gegeben hat. Oben am Tempelplatz wird abgerechnet, mit den Gästen und mit Moshe. Holt sie bis 17 Uhr keiner
// oder geht es schief, stehen zwei von ihnen am nächsten Tag am Informationspunkt. Stand: s.pakete.bekannte (clean unten).
import { wirke } from '../../ibiza/kern.js';
import { park } from '../simwelt.js';
import { bild, TSCHUESS } from './hilfe.js';

export const MO = 'bekannte-moshe', KASSE = 'park.verteilerplatz', TREFF = 'park.dschungelcamp', INFO = 'park.info-ds', ENDE = 'park.tempelplatz';
const KAUFT = 525, WARTET = 630, ZU = 1020, SCHLUSS = 1110, KLAGE = [600, 840]; // Minuten: 08:45, 10:30, 17:00, 18:30 · 10 bis 14 Uhr
const sag = (k, text) => k.meld.push({ art: 'text', text });

// ---------- Stand ----------
const LEER = { v: 1, tage: 0 /* Tage im Park */, tag: 0, naechste: 0, phase: '', ziele: [], wer: [], n: 0, stimmung: 50, fuehrt: '', seit: 0, touren: 0, anteil: '', klage: 0, kommen: [], ohne: false /* sie warteten umsonst */, alt: false };
const PHASEN = ['', 'kauft', 'wartet', 'laeuft', 'fertig', 'abgesagt', 'verpasst'];
export const Z = k => { const s = k.s.pakete; return s.bekannte?.v ? s.bekannte : (s.bekannte = clean(null)); };
export function clean(r) {
  const o = r && typeof r === 'object' && !Array.isArray(r) ? r : {}, zahl = (v, max = 1e6) => (Number.isFinite(v) ? Math.min(max, Math.max(0, Math.round(v))) : 0), aus = (l, erlaubt, n) => [...new Set((Array.isArray(l) ? l : []).filter(x => erlaubt.includes(x)))].slice(0, n);
  const z = { ...LEER, tage: zahl(o.tage), tag: zahl(o.tag), naechste: zahl(o.naechste), phase: PHASEN.includes(o.phase) ? o.phase : '', ziele: aus(o.ziele, HALTE.map(h => h.id), 4), wer: aus(o.wer, KAEUFER.map(q => q.id), 4), n: zahl(o.n, 4), stimmung: 'stimmung' in o ? zahl(o.stimmung, 100) : 50,
    fuehrt: typeof o.fuehrt === 'string' ? o.fuehrt.slice(0, 20) : '', seit: zahl(o.seit), touren: zahl(o.touren), anteil: ['halb', 'offiziell', 'schluss'].includes(o.anteil) ? o.anteil : '', klage: zahl(o.klage), kommen: aus(o.kommen, KAEUFER.map(q => q.id), 2), ohne: o.ohne === true, alt: o.alt === true };
  return z.phase && (z.wer.length < 4 || z.ziele.length < 4) ? { ...z, phase: '' } : z; // ohne Leute kein Verkaufstag
}

// ---------- Die fünf Versprechen, in der Reihenfolge des Wegs vom Dschungelcamp zurück zur Zentrale; an einem Tag gelten vier davon ----------
// Jede Antwort ändert die Stimmung der Gruppe (0 bis 100, Anfang 50). Sagt man die Wahrheit, ist es nie falsch; das Beste gibt es, wenn der Richtige dabei ist
const weiter = 'naechster';
const antwort = (text, d, sagt, mehr = {}) => { const { wirkung, ...rest } = mehr; return { text, sagt, weiter, ...rest, wirkung: k => { wirke(wirkung, k); erfuellt(k, d); } }; };
const wurf = (text, basis, gut, schlecht, mehr = {}) => ({ text, chance: { basis, zustand: { betrunken: -0.2 }, ruf: { gaeste: 0.005 } }, gut: { sagt: gut, weiter, wirkung: k => erfuellt(k, 18) }, schlecht: { sagt: schlecht, weiter, wirkung: k => erfuellt(k, -14) }, ...mehr });
export const HALTE = [
  { id: 'tiefe', ort: 'park-gaenge.ruhe-dschungel', chip: 'Führung: zum Aquarium', wohin: 'zu den Wesen aus der Tiefe', kauft: 'die Wesen aus der Tiefe sehen', frage: 'Hier also. Die Wesen aus der Tiefe. Herr Moshe sagt, die Wissenschaft kennt sie noch nicht.', wahl: [
    antwort('Das ist das Aquarium im Pausenraum.', 6, 'Ein Pausenraum? Ein echter? Mit Leuten, die echt Pause machen? So was zeigt einem ja sonst keiner.'),
    wurf('Der mit dem Bart ist der Älteste. Nicht klopfen.', 0.6, 'Er hat mich angesehen. Er WEISS etwas.', 'Das ist ein Wels. Ich hab selbst Aquaristik. Der ist aus dem Baumarkt.'),
    antwort('Viktor, erklär du das.', 20, 'Viktor steht drei Meter weg vom Glas. „Da drin ist Wasser. Mehr muss man nicht wissen.“ Alle schreiben mit.', { wenn: { team: 'viktor' } })] },
  { id: 'hand', ort: 'park-gaenge.buero', chip: 'Führung: zum Büro von Christian', wohin: 'zum Händedruck mit dem Vice President', kauft: 'dem Vice President die Hand geben', frage: 'Das Büro! Und jetzt der Händedruck mit dem Vice President. Persönlich, steht im Paket.', wahl: [
    antwort('Er war mal Vice President. Heute gehört ihm der Laden.', 10, 'Dann ist es ja noch besser! Christian gibt allen die Hand. Zweimal. Er sagt, das gibt es in Sats umsonst.', { wirkung: { merkeBei: { 'bekannte-christian': { hand: 1 } } } }),
    wurf('Setzen Sie sich in seinen Stuhl. Macht jeder VIP.', 0.55, 'Der dreht sich! Sehen Sie? Ich regiere! Machen Sie ein Foto!', 'Jetzt ist die Lehne ab. Christian sagt, der Stuhl war aus einem anderen Bullenmarkt.'),
    antwort('Christian, sag was Wichtiges.', 20, '„Plus 70 Prozent“, sagt Christian und nickt. Es wird still. Einer klatscht. Dann alle.', { wenn: { team: 'christian' }, wirkung: { merkeBei: { 'bekannte-christian': { hand: 1 } } } })] },
  { id: 'knopf', ort: 'park-gaenge.sicherheitszentrale', chip: 'Führung: zur Zentrale', wohin: 'zum roten Knopf', kauft: 'den roten Knopf drücken', frage: 'Da ist er. Der rote Knopf. Ich hab zweihundert Euro bezahlt, damit ich den drücken darf.', wahl: [
    antwort('Nein. Der hält den ganzen Park an.', 4, 'Den GANZEN Park? Und der liegt da einfach so? Darf ich wenigstens daneben stehen? Danke. Danke. Das reicht mir.'),
    wurf('Drücken Sie den da. Ist auch rot.', 0.6, 'Es hat geklickt! Haben Sie das gehört? Irgendwo ist jetzt was passiert! (Die Kaffeemaschine ist an.)', 'Die Dame am Funk hat seine Hand genommen und woanders hingelegt. Alle sind ein bisschen erschrocken.'),
    antwort('Hildegard, darf er?', 20, 'Hildegard: „Finger weg. Hände in die Taschen. Alle.“ Zehn Hände, zehn Taschen. Der Herr sagt, so eine Führung hatte er noch nie.', { wenn: { team: 'hildegard' } })] },
  { id: 'kart', ort: 'park-gaenge.bereitschaft-1', chip: 'Führung: zum Bereitschaftsraum', wohin: 'zum Rennwagen', kauft: 'im geheimen Rennwagen sitzen', frage: 'Wo ist der Rennwagen? Herr Moshe hat gesagt, hier unten steht der schnellste Wagen des Parks.', wahl: [
    antwort('Das ist das Kart der Bereitschaft. Probesitzen geht.', 10, 'Mit Blaulicht! Sitzen reicht mir. Machen Sie mal das Geräusch. Nein? Dann mach ich es. Tatütata.'),
    wurf('Zwölf Zylinder. Elektrische.', 0.5, 'Man hört ihn gar nicht! So gut ist der! Ich hab eine Gänsehaut.', 'Da steht „Höchstens 15“. Ich hab ein Mofa, das ist schneller.'),
    antwort('Ramona, was kostet der?', 20, 'Ramona hat ihn fast verkauft. Mit Blaulicht. Alle vier haben mitgeboten. Beste Führung seit Jahren, sagt die Dame.', { wenn: { team: 'ramona' } })] },
  { id: 'ki', ort: 'park-gaenge.serverraum', chip: 'Führung: zum Serverraum', wohin: 'zur künstlichen Intelligenz', kauft: 'die künstliche Intelligenz kennenlernen', frage: 'Hier wohnt sie also. Die künstliche Intelligenz, die den ganzen Park lenkt. Darf man sie was fragen?', wahl: [
    antwort('Sie heißt Onkel Micha und hat Hunger.', 10, 'Ein Mensch? IN der Maschine? Das ist ja noch viel moderner!', { wirkung: { merkeBei: { 'bekannte-micha': { ki: 1 } } } }),
    wurf('Fragen Sie. Aber deutlich sprechen.', 0.55, '„Wie wird das Wetter?“ Aus dem Schrank brummt es. „Sie denkt!“ Alle vier halten die Luft an.', '„Wie wird das Wetter?“ Aus dem Schrank brummt es. „Das ist ein Lüfter“, sagt der Herr. „Den hab ich auch im Bad.“', { wirkung: { merkeBei: { 'bekannte-micha': { ki: 1 } } } }),
    antwort('Micha, sag mal was.', 20, '„Update“, sagt Micha. „Noch neun Stunden.“ Keiner atmet. Dann flüstert einer: „Sie plant voraus.“', { wenn: { team: 'micha' } })] },
];
const HALT = Object.fromEntries(HALTE.map(h => [h.id, h]));
const FAELLT_AUS = ['tiefe', 'kart', 'knopf', 'hand', 'ki']; // welches Versprechen an diesem Verkaufstag keiner gekauft hat

// ---------- Die Käufer: acht Leute, je Versprechen einer oder zwei ----------
export const KAEUFER = [
  { id: 'bekannte-kaeufer-1', name: 'Herr Pohl', will: 'ki', art: 'Ich schreibe alles mit. Für die Bewertung.' }, { id: 'bekannte-kaeufer-2', name: 'Frau Siebert', will: 'hand', art: 'Meine Schwester hat nur das normale Ticket. Die Arme.' },
  { id: 'bekannte-kaeufer-3', name: 'Herr Kranz', will: 'tiefe', art: 'Ich hab extra das Fernglas dabei. Für unter der Erde.' }, { id: 'bekannte-kaeufer-4', name: 'Lena', will: 'kart', art: 'Gibt es unten Empfang? Ich muss das zeigen.' },
  { id: 'bekannte-kaeufer-5', name: 'Herr Ohlsen', will: 'knopf', art: 'Ich war dreißig Jahre im Amt. Ich durfte nie auf einen Knopf drücken.' }, { id: 'bekannte-kaeufer-6', name: 'Frau Anker', will: 'tiefe', art: 'Ich hab bar bezahlt. Mit Rabatt. Der Rabatt war aber extra.' },
  { id: 'bekannte-kaeufer-7', name: 'Tim', will: 'ki', art: 'Ich wollte eigentlich nur einen Hotdog.' }, { id: 'bekannte-kaeufer-8', name: 'Frau Wendt', will: 'hand', art: 'Diamant ist besser als Gold, hat er gesagt. Härter.' }];
const KAEUFER_VON = Object.fromEntries(KAEUFER.map(q => [q.id, q]));

// ---------- Ein Tag ----------
export function neuerTag(k) {
  const z = Z(k), t = k.l.tag; if (z.tag === t) return z;
  z.klage = ['wartet', 'laeuft', 'verpasst'].includes(z.phase) || (z.phase === 'fertig' && z.stimmung < 40) ? t : 0; z.kommen = z.klage ? z.wer.slice(0, 2) : [];
  if (z.klage) z.ohne = z.phase === 'wartet' || z.phase === 'verpasst';
  if (z.phase === 'wartet' || z.phase === 'laeuft') z.naechste = t + 1;
  z.tag = t; z.tage++; z.phase = ''; z.fuehrt = ''; k.s.flags['bekannte-fuehrung'] = false;
  if (!z.naechste) z.naechste = k.l.min < 900 ? t : t + 1; // der erste Tag im Park zählt, wenn er nicht schon halb um ist
  if (t >= z.naechste) {
    if (z.anteil === 'schluss') { z.anteil = ''; z.alt = true; } // umfirmiert
    z.ziele = HALTE.map(h => h.id).filter(id => id !== FAELLT_AUS[z.touren % 5]); z.wer = z.ziele.map(id => { const l = KAEUFER.filter(q => q.will === id); return l[(t + z.touren) % l.length].id; });
    z.phase = 'kauft'; z.n = 0; z.stimmung = z.anteil === 'offiziell' ? 62 : 50; z.naechste = t + 2;
  }
  return z;
}
// jede Urlaubsminute (und nach langem Schlaf gleich richtig): wer wo steht
export function minute(k) {
  const z = neuerTag(k), m = k.l.min;
  if (z.phase === 'kauft' && m >= WARTET) { z.phase = 'wartet'; if (m < ZU - 30) sag(k, 'Beim Dschungelcamp stehen vier Leute mit goldenem Band vor einer Felswand. Moshe hat ihnen eine Führung verkauft. Sie warten auf euch.'); }
  if (z.phase === 'wartet' && m >= ZU) { z.phase = 'verpasst'; sag(k, 'Die vier vor der Felswand sind gegangen. Einer hat dreimal angeklopft. An den Felsen.'); wirke({ ruf: { gaeste: -2 } }, k); }
  if (z.phase === 'laeuft' && m >= SCHLUSS) { z.stimmung = Math.max(0, z.stimmung - 15); ende(k); sag(k, 'Eure VIP-Gruppe muss zum Bus. Sie winken. Zwei von vier.'); }
  if (z.klage === z.tag && m >= KLAGE[1]) { z.klage = 0; wirke({ ruf: { gaeste: -4 }, zaehle: 'bekannte-ein-stern', tagebuch: 'Am Informationspunkt haben zwei Leute eine Bewertung hinterlassen. Ein Stern. Für den Felsen.' }, k); sag(k, 'Am Informationspunkt haben zwei Leute eine Bewertung geschrieben. Ein Stern. Für den Felsen.'); }
}
export const phase = p => k => Z(k).phase === p;
export const klagt = k => { const z = Z(k); return z.klage === k.l.tag && k.l.min >= KLAGE[0] && k.l.min < KLAGE[1]; };
export const naechster = k => { const z = Z(k); return z.phase === 'laeuft' ? HALT[z.ziele[z.n]] || null : null; };
const amHalt = k => { const h = naechster(k); return !!h && k.orte.has(h.ort); };

function starte(k) {
  const z = Z(k); z.phase = 'laeuft'; z.n = 0; z.fuehrt = k.wer || k.team[0]; z.seit = k.l.min; k.s.flags['bekannte-fuehrung'] = true;
  wirke({ flag: { 'ziel-ort': naechster(k).ort }, tagebuch: 'Vier Leute mit goldenem Band laufen uns hinterher. Moshe hat ihnen alles versprochen.' }, k);
}
function erfuellt(k, d) { const z = Z(k); z.stimmung = Math.max(0, Math.min(100, z.stimmung + d)); z.n++; const h = naechster(k); wirke({ flag: { 'ziel-ort': h ? h.ort : ENDE }, dauert: 5 }, k); }
function ende(k, p = 'fertig') { const z = Z(k); z.phase = p; z.touren++; z.naechste = k.l.tag + ({ halb: 1, offiziell: 3, schluss: 7 }[z.anteil] || 2); k.s.flags['bekannte-fuehrung'] = false; if (['park-gaenge', ENDE].some(o => k.s.flags['ziel-ort']?.startsWith(o))) delete k.s.flags['ziel-ort']; }
const absage = (text, sagt) => ({ text, sagt, wirkung: [k => ende(k, 'abgesagt'), { wirkung: { ruf: { gaeste: 3 }, merkeBei: { [MO]: { ehrlich: '+1' } }, laune: 3, sammle: { 'bekannte-album': 'bekannte-a-ehrlich' }, tagebuch: 'Vier Leuten gesagt, dass es das VIP-Paket Diamant nicht gibt. Moshe hat zurückgezahlt. In Münzen.' } }] });

// ---------- Was man mit den Käufern spricht ----------
const hin = k => { const h = naechster(k); return h ? `Und jetzt ${h.wohin}, bitte.` : 'Das waren alle vier. Bringen Sie uns wieder ans Licht? Herr Moshe steht am Tempelplatz.'; };
const LOS = { id: weiter, nur: true, sagt: hin, wahl: [{ text: 'Mir nach!', wirkung: k => { const h = naechster(k); wirke({ reise: h ? h.ort : ENDE }, k); } }, { text: 'Nicht trödeln, ich geh vor.', sagt: 'Wir bleiben dicht hinter Ihnen. Sehr dicht.' }] };
export const HALT_REDE = [...HALTE.map(h => ({ wenn: k => naechster(k) === h, sagt: h.frage, wahl: h.wahl })), LOS];
const START = [
  { text: 'Ja. Mir nach.', sagt: k => `Endlich! Ich hab ${{ ki: 'Fragen', hand: 'mir extra die Hände gewaschen', knopf: 'schon geübt', kart: 'den Helm im Auto', tiefe: 'keine Angst' }[Z(k).ziele[0]] || 'so gewartet'}! Durch den Felsen, oder? Durch den FELSEN?`, weiter, wirkung: starte },
  absage('Das Paket gibt es nicht. Holt euch das Geld wieder.', 'Gibt es nicht? Aber es ist doch laminiert! … Na gut. Danke, dass Sie es sagen. Dann holen wir uns das Geld. Alle vier. Gleichzeitig.'),
  { text: 'Kleinen Moment noch.', sagt: 'Wir stehen hier. Vor dem Felsen. Wie im Heft.' }];
export const ENDREDE = [
  { wenn: k => Z(k).stimmung >= 75, sagt: 'Das war das Beste, was wir je gekauft haben. Ich weiß nur nicht, was es war. Hier, für Sie. Von uns allen!', wirkung: [k => ende(k), { wirkung: { sats: 480, laune: 10, ruf: { gaeste: 5 }, effekt: { art: 'jubelt', gruppe: true, r: 5 }, ton: 'win', sammle: { 'bekannte-album': 'bekannte-a-fuehrung' }, tagebuch: 'Die VIP-Führung, die es nicht gibt, war ein Erfolg. 480 Sats Trinkgeld.' } }] },
  { wenn: k => Z(k).stimmung >= 40, sagt: 'Doch. War schön. Etwas kurz für zweihundert Euro. Aber die Gänge waren echt. Hier, für den Kaffee.', wirkung: [k => ende(k), { wirkung: { sats: 160, laune: 4, ruf: { gaeste: 2 }, tagebuch: 'Die VIP-Führung, die es nicht gibt, ging gerade so. 160 Sats Trinkgeld.' } }] },
  { sagt: 'Wir schreiben eine Bewertung. Eine lange. Morgen früh stehen wir am Informationspunkt. Mit dem Heft.', wirkung: [k => ende(k), { wirkung: { laune: -6, ruf: { gaeste: -2 }, tagebuch: 'Die VIP-Führung ging schief. Morgen stehen sie am Informationspunkt.' } }] },
].map(e => ({ ...e, wahl: [{ text: 'Moshe, kommst du mal?', tun: { rede: { id: MO, name: 'Moshe', gesicht: 'moshe', rede: null } } }, { text: 'Schönen Tag noch.' }] })); // die Rede von Moshe hängt moshe.js ein
const KLAGE_WAHL = [
  { text: 'Tut uns leid. Hier ist Ihr Geld.', kostet: { sats: 240 }, zeige: 'immer', pleite: 'So viel habt ihr nicht dabei.', sagt: 'Einfach so? Ohne Formular? Dann machen wir aus dem einen Stern drei.', wirkung: [k => { Z(k).klage = 0; }, { wirkung: { ruf: { gaeste: 5 }, tagebuch: 'Zwei Käufern ihr Geld gegeben. 240 Sats. Moshe schuldet uns was.', merkeBei: { [MO]: { schuld: 1 } } } }] },
  { text: 'Dann machen wir die Führung jetzt.', wenn: k => ['', 'verpasst'].includes(Z(k).phase) && k.l.min < 840, sagt: 'Jetzt? Richtig jetzt? Wir holen die anderen beiden!', weiter, wirkung: k => { const z = Z(k); z.klage = 0; if (z.wer.length < 4) return; z.stimmung = 38; starte(k); } },
  { text: 'Das zahlt Moshe.', chance: { basis: 0.4, ruf: { gaeste: 0.01 } }, gut: { sagt: 'Er hat gezahlt! In Münzen, aber er hat gezahlt.', wirkung: [k => { Z(k).klage = 0; }, { wirkung: { ruf: { gaeste: 3 }, laune: 3 } }] }, schlecht: { sagt: 'Da waren wir schon. Er sagt, das zahlen Sie.', wirkung: { ruf: { gaeste: -1 } } } },
  TSCHUESS];
const kaeufer = q => ({
  id: q.id, name: q.name, bild: bild(q.id.slice(9)), tags: ['kaeufer'], zeigName: true, tag: [{ von: '05:30', weg: true }], // ganztags weg: Die Schicht in leute.js stellt sie hin, je nach Stand
  rede: [
    { wenn: klagt, sagt: k => (Z(k).ohne ? 'Wir haben gestern vor einem Felsen gestanden. Für zweihundert Euro. Es war ein schöner Felsen. Aber eben ein Felsen.' : 'Die Führung gestern. Vier Flure und ein Lüfter. Für zweihundert Euro. Wir hätten gern das Geld. Den Lüfter können Sie behalten.'), wahl: KLAGE_WAHL },
    { wenn: phase('kauft'), sagt: k => (Z(k).anteil === 'offiziell' ? 'Eben gekauft. Mit Quittung! ' : 'Eben gekauft. Diamant! Mit Laminat! ') + `Ich darf damit ${HALT[q.will].kauft}. ${q.art}`, wahl: [
      { text: 'Und wo geht das los?', sagt: 'Um halb elf beim Dschungelcamp, an der Felswand. Da ist eine Tür. Man sieht sie nicht. Das macht es ja so exklusiv.' }, absage('Das gibt es alles gar nicht.', 'Wie, gibt es nicht? … Ach. Ach! Leute! Geld zurück! Alle!'), TSCHUESS] },
    { wenn: phase('wartet'), sagt: k => (k.l.min > 840 ? 'Sind Sie die Führung? Wir stehen seit halb elf hier. Der Felsen ist sehr schön. Wir kennen ihn jetzt. ' : 'Sind Sie unsere Führung? Wir haben Diamant. ') + `Ich darf ${HALT[q.will].kauft}!`, wahl: START },
    { wenn: amHalt, sagt: k => naechster(k).frage, wahl: null },
    ...ENDREDE.map(e => ({ ...e, wenn: k => Z(k).phase === 'laeuft' && !naechster(k) && k.orte.has(ENDE) && (!e.wenn || e.wenn(k)) })),
    { wenn: phase('laeuft'), sagt: k => `${Z(k).stimmung >= 70 ? 'Das ist die beste Führung meines Lebens.' : Z(k).stimmung >= 40 ? 'Hier riecht es nach Arbeit. Spannend.' : 'Im Heft sah das größer aus.'} ${q.art} ${hin(k)}`, wahl: [...LOS.wahl, { text: 'Wir brechen das hier ab.', sagt: 'Mitten im Berg? Na, dann. Wir finden raus. Hoffentlich.', wirkung: k => { Z(k).stimmung = 20; ende(k); } }] },
    LOS,
    { sagt: k => (Z(k).phase === 'abgesagt' ? 'Danke noch mal. Ich hab mir für das Geld jetzt Pommes gekauft. Eine.' : Z(k).stimmung >= 75 ? 'Ich erzähl das allen. Diamant!' : Z(k).stimmung >= 40 ? 'War nett. Ich setz mich mal.' : 'Mit Ihnen rede ich nur noch schriftlich.') },
  ].flatMap(e => (e.wahl === null ? HALTE.map(h => ({ wenn: k => amHalt(k) && naechster(k) === h, sagt: h.frage, wahl: h.wahl })) : [e])),
  nah: [{ wenn: phase('wartet'), r: 4, sagt: ['Da! Sind Sie die Führung?', 'Entschuldigung? Diamant?'] }, { wenn: klagt, r: 4, sagt: 'Das sind sie! Das sind die von gestern!' }],
});
export const FIGUREN = KAEUFER.map(kaeufer);

// Unterwegs reden sie; die Schicht zeigt es als Sprechblase
export const UNTERWEGS = [['Ich hab eben einen Mann mit einem Schlüsselbund gesehen!', 'Hier riecht es nach echter Arbeit.', 'Ist das da eine geheime Leitung?', 'Wir sind UNTER dem Park. Unter!', 'Nicht schubsen. Diamant geht zuerst.'],
  ['Kommt da noch was?', 'Mir tun die Füße weh. In Diamant.', 'Im Heft war das heller.', 'Das ist ein Flur. Ich hab zu Hause auch einen Flur.']];

// ---------- Haken ----------
export function ort(k, id) { // die Gruppe betritt einen Ort: am richtigen Halt fragt der, der dafür bezahlt hat; oben am Tempelplatz wird abgerechnet
  const z = Z(k); if (z.phase !== 'laeuft' || !k.team.includes(z.fuehrt)) return;
  const h = naechster(k), fertig = !h && id === ENDE; if (!(h && h.ort === id) && !fertig) return;
  const q = KAEUFER_VON[h ? z.wer.find(w => KAEUFER_VON[w].will === h.id) || z.wer[0] : z.wer[0]];
  wirke({ tun: { frei: true, gleich: true, rede: { id: q.id, name: q.name, bild: bild(q.id.slice(9)), ohneMerk: true, rede: h ? HALT_REDE : ENDREDE } } }, k);
}
const chip = (name, wenn, erklaert) => ({ name, art: 'neutral', wenn, erklaert });
export const zustaende = {
  'bekannte-wartet': chip('VIP-Gäste warten', phase('wartet'), 'Vier Leute mit goldenem Band stehen beim Dschungelcamp vor der Felswand. Moshe hat ihnen eine Führung verkauft, die es nicht gibt. Hingehen, einen antippen. Bis 17 Uhr warten sie.'),
  ...Object.fromEntries(HALTE.map(h => [`bekannte-halt-${h.id}`, chip(h.chip, k => naechster(k) === h, `Die vier VIP-Gäste laufen hinter euch her und wollen ${h.wohin}. Den goldenen Punkten nach. Einen von ihnen antippen bringt euch auch hin.`)])),
  'bekannte-halt-ende': chip('Führung: zurück zum Tempelplatz', k => Z(k).phase === 'laeuft' && !naechster(k), 'Alle vier Versprechen sind durch. Bringt die Gruppe nach oben zum Tempelplatz. Dort steht Moshe.'),
  'bekannte-klage': chip('Beschwerde am Informationspunkt', klagt, 'Zwei von Moshes VIP-Käufern stehen am Informationspunkt Dschungel und wollen ihr Geld. Bis 14 Uhr, dann schreiben sie eine Bewertung.'),
};

// ---------- Moshes Seite des Geschäfts ----------
const entscheide = (anteil, d) => k => { const z = Z(k); z.anteil = anteil; z.naechste = k.l.tag + d; };
export const GESCHAEFT = [
  { text: 'Halbe-halbe.', wenn: k => Z(k).anteil !== 'halb', sagt: 'Partner! Ab morgen jeden Tag. Sie führen, ich kassiere. Halbe-halbe. Die kleinere Hälfte ist Ihre.', wirkung: [entscheide('halb', 1), { wirkung: { sats: 250, ruf: { gaeste: -3, familie: -1 }, tagebuch: 'Mit Moshe halbe-halbe gemacht. Er hat vorher noch die Hälfte ausgerechnet.' } }] },
  { text: 'Dann mach es richtig. Offiziell, mit Kasse.', wenn: k => Z(k).anteil !== 'offiziell', sagt: 'Offiziell? Mit Quittung? Ich hab so was mal im Fernsehen gesehen. Gut. Ein Paket, das es gibt. Verrückt. Das hat noch keiner probiert.',
    wirkung: [entscheide('offiziell', 3), k => { park(k)?.befehl('leitung', { art: 'kontingent', was: 'vip', wert: 8 }); }, { wirkung: { ruf: { gaeste: 4, familie: 2 }, sammle: { 'bekannte-album': 'bekannte-a-moshe' }, tagebuch: 'Moshes VIP-Paket gibt es jetzt wirklich. Er hat eine Kasse bekommen und sie umarmt.' } }] },
  { text: 'Schluss damit.', wenn: k => Z(k).anteil !== 'schluss', sagt: 'Schluss. Gut. Verstanden. Ich firmiere um. Das dauert eine Woche.', wirkung: [entscheide('schluss', 7), { wirkung: { ruf: { gaeste: 3, familie: 1 }, sammle: { 'bekannte-album': 'bekannte-a-moshe' }, tagebuch: 'Moshe verkauft keine Führungen mehr. Er sagt, er firmiert um.' } }] },
];
