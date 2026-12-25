// Ibiza-Welt, Paket „rollen“: Dienstkleidung und woher man sie hat, das Rollenbuch (welche Rollen es gibt, wo die Kleidung hängt, wer passt, wie gut
// man war), der Aushang in der Lobby, der Dienstplan und das Foto des Mitarbeiters des Monats. Jede Kleidung gibt es auf mindestens zwei Arten.
import { hat, wirke, rufname } from '../kern.js';
import { RUETHERS } from '../../data.js';
import { neben } from '../entdecken/hilfen.js';
import { R, B, P, ROLLEN, ALLE, MONAT, ding, tag, schichtText, ORTSNAME, satz, aktiv, gedeckt } from './rolle.js';

const BUCH = R('buch'), PLAN = R('dienstplan');
const TEXT = {
  koch: ['Kochmütze', 'kopf', 'Hoch, weiß, gestärkt. Wer sie trägt, wird gefragt, ob noch Salz fehlt.'], bademeister: ['Aufsicht-Shirt mit Pfeife', 'oben', 'Rot, mit Streifen und Pfeife. Wer es trägt, darf Erwachsenen das Rennen verbieten.'],
  arzt: ['Arztkittel', 'oben', 'Weiß, mit Stethoskop. Darin hat plötzlich jeder etwas.'], animateur: ['Animateur-Shirt', 'oben', 'Gelb, rosa, türkis. Man sieht es auch mit geschlossenen Augen.'], inspektor: ['Klemmbrett', 'hand', 'Mit Klammer und Stift. Wer es hält und nickt, ist Hotelinspektor.'],
};

// ---------- Woher ----------
const fehlt = r => k => !hat(k.s, ding(r));
// Anziehen gehört dazu: Wer es in der Hand hat, trägt es auch. Das Buch gibt es beim ersten Mal mit
const anziehen = (r, mehr) => [{ wirkung: { gib: { [ding(r)]: 1 }, sammle: { [R('rollen')]: R(`r-${r}`) }, trage: ding(r) } }, { wirkung: k => { if (!hat(k.s, BUCH)) { wirke({ gib: { [BUCH]: 1 } }, k); satz(k, 'In der Tasche steckte ein Rollenbuch. Darin steht, wer hier was spielt.'); } } }, ...(mehr ? [{ wirkung: mehr }] : [])];
const geliehen = was => ({ tat: { was, schwere: 5 } });
// je Rolle: [Ort, wo es steht, wie man es bekommt]
export const QUELLEN = {
  koch: [['personal.kueche', 'Haken in der Hotelküche', 'Zwischen 15 und 17 Uhr hat Doña Carmen Pause. Hinein geht es durch den Personalgang oder hinten im La Sal.'], ['la-sal', 'Koch am Buffet im La Sal', 'Ihm sagen, die Mütze müsse in die Wäsche. Oder ein Dosenbier dagegen tauschen.']],
  bademeister: [['rettungsturm', 'Marlon am Rettungsturm', 'Er tauscht sein Ersatz-Shirt gegen ein Dosenbier oder lässt sich ablösen.'], ['shop-wi', 'Laden bei White Island', 'Am Ständer mit den Shirts. Rot, 1200 Sats.'], ['personal.waescherei', 'Regal in der Wäscherei', 'Bei den Handtüchern. Montse macht von 13 bis 14 Uhr Pause.']],
  arzt: [['spa', 'Spind in der Umkleide des Spa', 'Der linke. Er klemmt nur ein bisschen.'], ['pool-palace', 'Jörg Krämer', 'Er hat seinen Apothekerkittel dabei. Im Urlaub. Er verleiht ihn ungern, aber stolz.']],
  animateur: [['pool-palace', 'Paco, der Animateur', 'Er sucht seit Mai eine Vertretung. Fragen genügt fast.'], ['shop-wi', 'Laden bei White Island', 'Am Ständer mit den Shirts. Grell, 900 Sats.'], ['personal.personalraum', 'Spind im Personalraum', 'Der mit dem Sticker. Vormittags ist der Raum leer.']],
  inspektor: [['kongress', 'Tisch im Foyer des Kongresszentrums', 'Da liegt eins herum. Es gehört niemandem mehr.'], ['lobby-palace', 'Rezeption', 'Nett fragen. Es liegt gleich neben dem Telefon.']],
};
const stelle = (id, wo, r, name, sagt, text, danach, was) => ({ id: R(id), ...wo, name, zeichen: 'tuch', bild: B(`i-${r === 'inspektor' ? 'klemmbrett' : r}`), wenn: fehlt(r), rede: [{ sagt, wahl: [{ text, wirkung: anziehen(r, was && geliehen(was)), sagt: danach }, { text: 'Hängen lassen', sagt: 'Es hängt weiter. Es wartet.' }] }] });
const heute = key => ({ einmal: R(key) }), JOERG = 'familie-joerg';
const bitte = (r, key, text, basis, kunst, gut, schlecht) => ({ text, wenn: { alle: [fehlt(r), heute(key)] }, chance: { basis, kunst, ruf: { personal: 0.005 } }, gut: { sagt: gut, wirkung: anziehen(r) }, schlecht: { sagt: schlecht, wirkung: { ...heute(key), ruf: { personal: -1 } } } });
const tausch = (r, text, sagt) => ({ text, wenn: fehlt(r), kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Dafür braucht es ein Dosenbier.', sagt, wirkung: anziehen(r, { ruf: { personal: 1 } }) });
const KOCHWAHL = [bitte('koch', 'frag-koch', '„Deine Mütze muss in die Wäsche. Anordnung.“', 0.6, 'bluff', '„Endlich sagt das mal einer.“ Er setzt sie ab und dir auf. Er hat darunter noch eine.', '„Von wem?“ – „Von oben.“ Er sieht nach oben. Da ist eine Lampe.')];
const MARLONWAHL = [{ ...tausch('bademeister', 'Ersatz-Shirt gegen ein Dosenbier tauschen', '„Deal.“ Er wirft es herunter. Die Pfeife hängt noch dran. „Nicht verschlucken.“') }, bitte('bademeister', 'frag-marlon', '„Ich bin die Ablösung.“', 0.4, 'bluff', '„Seit neun warte ich auf dich!“ Er zieht sein Ersatz-Shirt aus der Kiste und geht erst mal nichts tun.', '„Die Ablösung heißt Inés.“ Du heißt nicht Inés.')];
export const anhang = [
  ...['gaeste-koch', 'gastro-koch-ls'].map(figur => ({ figur, wahl: KOCHWAHL })), { figur: 'gaeste-koch', wahl: [tausch('koch', 'Kochmütze gegen ein Dosenbier tauschen', 'Die Dose verschwindet unter der Schürze. Die Mütze landet auf dir. Sie ist noch warm.')] },
  ...['strand-retter', 'gaeste-rettung'].map(figur => ({ figur, wahl: MARLONWAHL })),
  { figur: JOERG, wahl: [bitte('arzt', 'frag-joerg', '„Leihst du uns deinen Kittel?“', 0.7, 'mitleid', '„Den Kittel?“ Er streicht ihn glatt. „Kragen nicht knicken. Und wenn jemand fragt: Ich habe Sie ausgebildet.“', '„Ein Kittel ist kein Kostüm.“ Doch. Genau das ist er.')] },
  { figur: 'gaeste-animateur', wahl: [bitte('animateur', 'frag-paco', '„Brauchst du eine Vertretung?“', 0.75, 'mitleid', 'Er weint fast. Dann hast du das Shirt an. Dann ist er weg. „Nur kurz!“, ruft er, schon von sehr weit.', '„Kannst du Limbo?“ Du hast gezögert.')] },
  { tags: ['rezeption'], wahl: [bitte('inspektor', 'frag-brett', '„Dürfte ich mir das Klemmbrett kurz leihen?“', 0.65, 'mitleid', '„Kurz“, sagt er. Du klemmst es unter den Arm. Sofort richtet jemand seine Krawatte.', '„Wofür?“ – „Zum Klemmen.“ Er behält es.')] },
];
const STAENDER = R('staender');
export const karten = { [STAENDER]: { name: 'Ständer: Dienstlich aussehen', ort: 'shop-wi', warte: 0.3, text: '„Souvenir“ steht auf dem Schild. Das Personal kauft hier auch.', posten: [
  { id: R('k-bademeister'), name: 'Aufsicht-Shirt mit Pfeife', text: 'Rot. Ab dem ersten Pfiff kein Umtausch.', bild: B('i-bademeister'), preis: 1200, wenn: fehlt('bademeister'), sperre: 'Eins reicht. Zwei Bademeister widersprechen sich.', sagt: 'Die Verkäuferin salutiert. Aus Versehen.', wirkung: anziehen('bademeister') },
  { id: R('k-animateur'), name: 'Animateur-Shirt', text: 'Leuchtet auch nach.', bild: B('i-animateur'), preis: 900, wenn: fehlt('animateur'), sperre: 'Eins reicht. Man sieht es ja.', sagt: '„Kein Umtausch“, sagt die Verkäuferin. „Aus Mitleid schon, aber nicht offiziell.“', wirkung: anziehen('animateur') }] } };

// ---------- Rollenbuch ----------
const passt = r => Object.entries(ROLLEN[r].kann).sort((a, b) => b[1] - a[1]).map(([p]) => rufname(p));
const note = (k, r) => { const S = P(k), b = S.best[r], heuteG = S.g[r]; return `${b ? `Bestwert: ${b.n} (${rufname(b.p)}).` : 'Noch nie gespielt.'}${S.aus[r] === k.l.tag ? ' Heute aufgeflogen, morgen geht es wieder.' : heuteG != null ? ` Heute: ${heuteG}, ${S.gut[r] || 0} gute Antworten, ${S.min[r] || 0} Minuten im Dienst.` : ''}${S.deckt[r] ? ` Einmal dicht hält: ${gedeckt(k, r)}.` : ''}`; };
const zurueck = { text: 'Zurück zum Inhalt', weiter: 'inhalt' };
function buch() {
  const kapitel = ALLE.map(r => ({ text: k => `${ROLLEN[r].name}${hat(k.s, ding(r)) ? '' : ' (Kleidung fehlt)'}`, weiter: `k-${r}` }));
  return [{ id: 'inhalt', sagt: k => { const S = P(k), n = ALLE.filter(r => S.best[r]).length; return `Fünf Rollen, ${n} gespielt. Kleidung anziehen, hingehen, gefragt werden, gut antworten. ${S.schicht ? `Dienstplan: ${schichtText(k)}` : `Mitarbeiter des Monats wird, wer ${MONAT.min} Minuten durchhält, viermal gut antwortet und bei ${MONAT.g} oder mehr steht.`}`; }, wahl: [...kapitel, { text: 'Zumachen' }] },
    ...ALLE.map(r => ({ id: `k-${r}`, nur: true, sagt: k => `${ROLLEN[r].name}. ${note(k, r)} ${ROLLEN[r].dazu} Reihenfolge: ${passt(r).join(', ')}. Gefragt wird man ${ROLLEN[r].arbeit}. Offen steht dann auch der passende Personalbereich.`, wahl: [
      ...QUELLEN[r].map(([ort, name, wie]) => ({ text: `${name}`, wenn: fehlt(r), sagt: `${wie} Der Weg ist jetzt eingezeichnet.`, wirkung: { flag: { 'ziel-ort': ort }, kennt: [ort] } })),
      { text: k => `Zum Arbeitsplatz: ${ORTSNAME[ROLLEN[r].wo]}`, wenn: k => !fehlt(r)(k), sagt: 'Der Weg ist eingezeichnet.', wirkung: { flag: { 'ziel-ort': ROLLEN[r].wo }, kennt: [ROLLEN[r].wo] } }, zurueck, { text: 'Zumachen' }] }))];
}
export const dinge = {
  ...Object.fromEntries(ALLE.map(r => { const [name, platz, text] = TEXT[r]; return [ding(r), { name, text, platz, tags: [tag(r)], bild: B(`i-${r === 'inspektor' ? 'klemmbrett' : r}`), zeichne: r === 'inspektor' ? { form: 'klemmbrett' } : { bild: B(`k-${r}`) } }]; })),
  [BUCH]: { name: 'Rollenbuch', text: 'Ein Heft mit fünf Kapiteln: Koch, Bademeister, Arzt, Animateur, Hotelinspektor. Hinten ist Platz für Noten.', bild: B('i-buch'), benutzen: { bleibt: true, wirkung: { tun: { rede: { id: BUCH, name: 'Rollenbuch', bild: B('i-buch'), rede: buch() } } } } },
  [PLAN]: { name: 'Dienstplan', text: 'Eine Schicht ist rot umrandet. Es ist eure. Es ist kein Versehen.', bild: B('i-dienstplan'), benutzen: { bleibt: true, wirkung: k => { k.zt = schichtText(k); }, sagt: k => (k.zt ? `${k.zt} Eine halbe Stunde in Dienstkleidung genügt.` : 'Alle Schichten sind vorbei. Man darf ihn als Fächer benutzen.') } },
};
export const sammlungen = { [R('rollen')]: { name: 'Rollen', text: 'Wofür man uns schon gehalten hat.', bild: B('i-buch'), eintraege: ALLE.map(r => ({ id: R(`r-${r}`), name: ROLLEN[r].name, text: ROLLEN[r].dazu, bild: B(`i-${r === 'inspektor' ? 'klemmbrett' : r}`), hinweis: `${QUELLEN[r][0][1]} oder ${QUELLEN[r][1][1]}.` })), belohnung: [{ alle: true, text: 'Alle fünf: Das Personal lädt zur Weihnachtsfeier ein', wirkung: { ruf: { personal: 10 }, sats: 1500, laune: 10 } }] } };

// ---------- Stellen ----------
const LOBBY = [neben('lobby-palace.eingang'), neben('personal.personalraum', 'sitz', 4)];
const monat = p => k => P(k).monat?.p === p;
export const punkte = [
  { id: R('aushang'), ...neben('lobby-palace.rezeption', 'theke', 1), name: 'Aushang: Personal gesucht', zeichen: 'schild', bild: B('p-aushang'), rede: [{ sagt: '„Personal gesucht. Sofort. Koch, Bademeister, Arzt, Animateur. Erfahrung nicht nötig, Kleidung schon.“ Unten hängen Zettel zum Abreißen. Darunter steht mit Bleistift: „Und ein Hotelinspektor kommt auch bald.“', wahl: [
    { text: 'Einen Zettel abreißen', wenn: k => !hat(k.s, BUCH), wirkung: { gib: { [BUCH]: 1 }, tagebuch: 'Ein Rollenbuch vom Aushang mitgenommen. Wer Dienstkleidung trägt, wird hier für Personal gehalten.' }, sagt: 'Es ist ein ganzes Heft. Darin steht, wo die Dienstkleidung hängt und wer in der Familie wofür taugt. Es liegt jetzt in der Tasche.' },
    { text: 'Im Rollenbuch nachsehen', wenn: { hat: BUCH }, tun: { rede: { id: BUCH, name: 'Rollenbuch', bild: B('i-buch'), rede: buch() } } }, { text: '„Wir sind im Urlaub.“', sagt: 'Das sagt der Aushang auch. In Klammern: „Kein Hindernis.“' }] }] },
  stelle('haken', neben('personal.kueche', 'geraet', 4), 'koch', 'Haken mit Kochmütze', 'Am Haken hängt eine Kochmütze. Darunter steht „Reserve“. Niemand hat gesagt, wessen.', 'Aufsetzen', 'Sie sitzt. Irgendwo ruft jemand „Chef!“ und meint dich.', 'Kochmütze vom Haken genommen'),
  stelle('waescheregal', neben('personal.waescherei', 'regal', 0), 'bademeister', 'Regal: Aufsicht-Shirts', 'Zwischen den Handtüchern liegt ein roter Stapel. Obenauf eine Pfeife. Sie ist gebügelt.', 'Anziehen', 'Es passt. Es passt jedem, das ist das Geheimnis dieser Shirts.', 'Aufsicht-Shirt aus der Wäscherei genommen'),
  stelle('spind-arzt', neben('spa.umkleide', 'spind', 0), 'arzt', 'Spind: Weißer Kittel', 'Der linke Spind klemmt nicht mehr. Darin: ein weißer Kittel, ein Stethoskop, ein halbes Käsebrot.', 'Kittel anziehen, Käsebrot dalassen', 'Weiß. Sauber. Sofort fragt draußen jemand, ob du mal schauen kannst.', 'Arztkittel aus einem Spind genommen'),
  stelle('spind-animateur', neben('personal.personalraum', 'spind', 1), 'animateur', 'Spind mit Sticker', 'Auf dem Spind klebt „Lächeln!“. Darin hängt ein Shirt, das man auch hört.', 'Anziehen und lächeln', 'Es ist laut, obwohl es ein Kleidungsstück ist.', 'Animateur-Shirt aus einem Spind genommen'),
  stelle('brett', neben('kongress.foyer', 'tisch', 0), 'inspektor', 'Liegengebliebenes Klemmbrett', 'Auf dem Tisch liegt ein Klemmbrett. Darauf ein Blatt: „Mängel“. Sonst nichts. Es wartet auf jemanden mit Meinung.', 'Unter den Arm klemmen', 'Der Rücken wird von selbst gerade. Drei Leute grüßen.'),
  { id: R('staender-p'), ...neben('shop-wi.mode'), name: 'Ständer: Dienstlich aussehen', zeichen: 'tuch', tun: { karte: STAENDER } },
  // Mitarbeiter des Monats: das echte Gesicht, darüber der Rahmen (zweimal: in der Lobby und im Personalraum)
  ...LOBBY.flatMap((wo, i) => [...RUETHERS.map(r => ({ id: R(`foto-${r.id}-${i}`), ...wo, name: 'Mitarbeiter des Monats', zeichen: 'bild', gesicht: r.id, bild: `../sprites/${r.id}`, wenn: monat(r.id), ohneMerk: true, rede: [{ sagt: k => `Mitarbeiter des Monats: ${rufname(r.id)}, ${ROLLEN[P(k).monat?.r]?.name || 'Aushilfe'}. „Kam, half, wurde nie eingestellt.“`, wahl: [{ text: 'Den Dienstplan vom Brett nehmen', wenn: k => !!P(k).schicht && !hat(k.s, PLAN), wirkung: { gib: { [PLAN]: 1 } }, sagt: 'Eine Schicht ist rot umrandet. Es ist immer noch eure.' }, { text: 'Salutieren', wenn: { einmal: R('salut') }, wirkung: { einmal: R('salut'), laune: 3 }, sagt: 'Ein Page salutiert mit.' }, { text: 'Den Rahmen gerade rücken', sagt: 'Jetzt hängt er schief. Vorher auch, aber andersherum.' }] }] })),
    { id: R(`rahmen-${i}`), ...wo, passiv: true, bild: B('p-monat'), wenn: k => !!P(k).monat }]),
];

// ---------- „Man hört“ ----------
const MEHR = k => ALLE.filter(r => r !== 'inspektor' && aktiv(k, r));
export function gehoert(k) {
  const S = P(k), T = [];
  if (S.schicht) T.push({ id: R('g-schicht'), jetzt: S.schicht.tag === k.l.tag, text: `Dienstplan: ${schichtText(k)}`, wann: S.schicht.tag === k.l.tag ? 'heute' : 'morgen', ort: ROLLEN[S.schicht.r].schicht[0] });
  for (const r of MEHR(k)) T.push({ id: R(`g-${r}`), jetzt: true, text: `Als ${ROLLEN[r].name} unterwegs (${S.g[r] ?? '…'} von 100). Leute mit Anliegen: ${ROLLEN[r].arbeit}.`, wann: 'jetzt', ort: ROLLEN[r].wo });
  if (!hat(k.s, BUCH)) T.push({ id: R('g-aushang'), jetzt: true, text: 'In der Lobby hängt „Personal gesucht. Sofort.“ Wer Dienstkleidung trägt, wird hier nicht weiter gefragt.', wann: 'immer', ort: 'lobby-palace' });
  return T;
}
