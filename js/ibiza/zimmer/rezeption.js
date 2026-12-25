// Ibiza-Welt, Paket „zimmer“, Punkt 12: Rezeption (Palace und White Island). Beschwerden mit Kategorien, Beleg, Würfel und Folgen,
// Bändchen (kaufen, erschleichen, verlieren), Zimmerkarte verloren und ersetzt, Auskunft, Late Checkout, Weckruf, Rechnung, Post,
// Schlange zu Stoßzeiten. Wer sich danebenbenommen hat, wird hier anders begrüßt.
import { wirke, hat, traegt, gib, rnd, hashStr, aktivVon, satsJeEuro } from '../kern.js';
import { m, zahl, setze, sag, sats, ordnungVon, imFach, stempel, seit } from './gemein.js';
import { putze } from './zuhause.js';
import { programm, wetterbericht, kurs } from './auskunft.js';

const DA = { zeit: ['06:00', '23:30'] };                       // danach schläft der Nachtportier
const GOLD = 6000, GEBUEHR = 300;
const gratis = { ruf: { personal: 12 } };

// ---------- Beschwerden ----------
// beleg: Stimmt es, sieht die Rezeption das im Computer (hohe Chance, große Entschädigung). Sonst ist es frech und klappt selten.
// Ohne beleg gibt es keinen Beweis. folge: was sich dadurch wirklich ändert, über die Entschädigung hinaus.
const KLAGEN = [
  { id: 'laerm', name: 'Lärm von nebenan', text: '„Nebenan wurde bis vier gesungen.“', beleg: k => m(k, 'laerm') === k.l.tag, folge: { flag: 'zimmer-ruhe' },
    gut: 'Das steht hier schon. Dreimal. Nebenan bekommt heute einen Brief unter der Tür.', schlecht: 'Laut Protokoll war es still. Laut Protokoll ist es hier immer still.' },
  { id: 'putz', name: 'Zimmer nicht gemacht', text: '„Das Zimmer sieht aus wie gestern.“', beleg: k => ordnungVon(k) < 50 && !m(k, 'dnd'), folge: k => { setze(k, 'dnd', null); putze(k); },
    gut: 'Oh. Ich schicke die Putzkolonne sofort hoch. Alle.', schlecht: 'Hier steht: gemacht um elf. Mit Kante.' },
  { id: 'tier', name: 'Kein Handtuch-Tier', text: '„Auf dem Bett lag kein Tier.“', beleg: k => !m(k, 'tier') && k.s.einmal['zimmer-putz'] === k.l.tag, folge: k => { if (!m(k, 'tier')) setze(k, 'tier', 'hase'); },
    gut: 'Kein Tier? Das geht nicht. Ich lasse einen Hasen falten.', schlecht: 'Da liegt eins. Vielleicht erkennen Sie es nicht. Es ist Kunst.' },
  { id: 'liegen', name: 'Liegen besetzt', text: '„Um sechs sind alle Liegen reserviert.“', beleg: k => k.zaehle('pool-palace') >= 8, folge: { gib: { handtuch: 1 }, ruf: { englaender: -2 } },
    gut: 'Offiziell ist Reservieren verboten. Inoffiziell: Hier ist noch ein Handtuch.', schlecht: 'Am Pool ist gerade alles frei. Ich sehe es auf der Kamera.' },
  { id: 'wetter', name: 'Das Wetter', text: '„Im Prospekt war Sonne.“', beleg: k => k.l.wetter.nass, folge: { gib: { 'zimmer-schirm': 1 }, sammle: { 'zimmer-garderobe': 'zimmer-schirm' } },
    gut: 'Da haben Sie recht. Ich kann das Wetter nicht umtauschen. Aber hier ist ein Schirm.', schlecht: 'Draußen scheint die Sonne. Drehen Sie sich um.' },
  { id: 'moshe', name: 'Ferienwohnrechte', text: '„In der Lobby will mir jemand Ferienwohnrechte verkaufen.“', beleg: k => !!k.s.merk['familie-moshe']?.n, folge: { merkeBei: { 'familie-moshe': { verpetzt: '+1' } } },
    gut: 'Schon wieder? Der Herr sagt, er sei hier Partner. Wir prüfen das seit März.', schlecht: 'Welcher Herr? Haben Sie etwas unterschrieben? Bitte sagen Sie: nein.' },
  { id: 'warten', name: 'Die Wartezeit', text: '„Ich habe hier eine halbe Ewigkeit angestanden.“', beleg: k => !!k.s.heute.n['akt-zimmer-schlange'], folge: { einmal: 'zimmer-vortritt' },
    gut: 'Ich habe Sie stehen sehen. Heute kommen Sie direkt zu mir. Hinten herum.', schlecht: 'Hier war den ganzen Tag niemand. Ich hätte es gemerkt, ich habe gewartet.' },
  { id: 'blick', name: 'Kein Meerblick', text: '„Vom Balkon sieht man das Meer nur, wenn man sich hinauslehnt.“', folge: { flag: 'zimmer-kissen' },
    gut: 'Hinauslehnen ist verboten. Sie bekommen ein drittes Kissen. Damit sitzen Sie höher.', schlecht: 'Im Vertrag steht „Meerblick möglich“. Möglich ist er.' },
];
const KLAGE_CHANCE = basis => ({ kunst: 'ausdauer', basis, ruf: { personal: 0.01 }, traegt: { schick: 0.1, peinlich: -0.1, badesachen: -0.05 }, zustand: { betrunken: -0.25, voll: -0.5, 'zimmer-querulant': -0.2 } });
const klage = K => (K.beleg ? [true, false] : [false]).map(belegt => ({ text: K.text, wenn: [{ einmal: `zimmer-kl-${K.id}` }, k => !!K.beleg?.(k) === belegt], chance: KLAGE_CHANCE(belegt ? 0.8 : 0.22), dauert: 10, wirkung: { einmal: `zimmer-kl-${K.id}`, zaehle: 'zimmer-klage' },
  gut: { sagt: K.gut, wirkung: [{ wirkung: { sammle: { 'zimmer-beschwerden': `zimmer-b-${K.id}` }, tagebuch: `Beschwerde an der Rezeption: ${K.name}. Mit Erfolg.` } }, { wirkung: K.folge }], weiter: belegt ? 'sorry' : 'klein' },
  schlecht: { sagt: K.schlecht, wirkung: { ruf: { personal: -2 }, laune: -3, zustand: { 'zimmer-querulant': 300 }, tagebuch: `Beschwerde an der Rezeption: ${K.name}. Abgelehnt.` } } }));

// ---------- Zimmerkarte ----------
const bestellt = k => zahl(k, 'karte-neu') > 0;
const ohneKarte = k => !hat(k.s, 'zimmerkarte') && !imFach(k, 'safe', 'zimmerkarte');
const bestelle = min => k => setze(k, 'karte-neu', stempel(k, min));
const rest = k => Math.max(1, Math.ceil(-seit(k, 'karte-neu')));
// ---------- Bändchen ----------
const bisMitternacht = k => { setze(k, 'upgrade', k.l.tag); wirke({ band: 'gold' }, k); };
const GELIEHEN = ['strand-band-geliehen', 'weltlauf-leihgold']; // Gold auf Zeit aus anderen Paketen (Moshes Partnerband, Dank fürs Aufräumen)
const goldEcht = k => k.s.band === 'gold' && !m(k, 'upgrade') && !GELIEHEN.some(f => k.s.flags[f]);
const VIP = { ruf: { personal: 0.015 }, traegt: { schick: 0.2, 'zimmer-designerbrille': 0.1, peinlich: -0.15, badesachen: -0.1, kittel: -0.2 }, zustand: { betrunken: -0.2, voll: -0.4, 'zimmer-querulant': -0.15 } };
const vip = (text, basis, wenn, gut, schlecht) => ({ text, wenn: [{ einmal: 'zimmer-vip', nicht: { band: 'gold' } }, wenn], chance: { basis, ...VIP }, wirkung: { einmal: 'zimmer-vip' },
  gut: { sagt: gut, wirkung: [{ wirkung: bisMitternacht }, { wirkung: { zaehle: 'zimmer-erschlichen', tagebuch: 'Ein goldenes Bändchen erschlichen. Es gilt bis Mitternacht, wie bei Aschenputtel.' } }] },
  schlecht: { sagt: schlecht, wirkung: { ruf: { personal: -3 }, laune: -3, tagebuch: 'Beim Bändchen geschummelt. Das ganze Haus weiß es.' } } });

// ---------- Begrüßung: Die Rezeption weiß, was war ----------
function gruss(k) {
  const s = k.s, z = s.zaehler, ruf = s.ruf.personal || 0, wer = k.team;
  if (bestellt(k) && seit(k, 'karte-neu') >= 0) return 'Ihre neue Zimmerkarte liegt hier. Noch warm.';
  if (ohneKarte(k) && !bestellt(k)) return 'Sie suchen etwas. Ich sehe es an den Hosentaschen. Zimmerkarte?';
  if (s.band === 'ohne') return 'Ihr Handgelenk ist nackt. Ohne Bändchen sind Sie hier praktisch Laufkundschaft.';
  if (aktivVon(s).includes('voll')) return 'Halten Sie sich am Tresen fest. Dafür ist er da.';
  if (zahl(k, 'rechnung') >= 3000) return `Gut, dass Sie kommen. Auf Ihrem Zimmer stehen ${zahl(k, 'rechnung')} Sats. Die Minibar grüßt.`;
  if ((z.erwischt || 0) >= 3) return 'Ah. Der Gast, der sich immer verläuft. Die Security hat ein Foto von Ihnen im Pausenraum.';
  if (aktivVon(s).includes('zimmer-querulant')) return 'Sie schon wieder. Ich hole das Formular.';
  if (traegt(s, 'zimmer-kittel')) return 'Conchi, du hast doch heute frei. Oh. Verzeihung.';
  if ((z['zimmer-oeffentlich'] || 0) > zahl(k, 'umzug-gesagt')) { setze(k, 'umzug-gesagt', z['zimmer-oeffentlich']); return 'Kleiner Hinweis des Hauses: Umkleiden haben wir. Im Spa. Auch auf Ihrem Zimmer. Nicht im Gang.'; }
  if (zahl(k, 'dnd-tage') >= 3) return `Bei Ihnen hängt seit ${zahl(k, 'dnd-tage')} Tagen das Schild. Die Putzkolonne hat eine Wette laufen. Geht es Ihnen gut?`;
  if (Object.keys(s.alben['entdecken-fund'] || {}).length >= 3 && k.l.wt % 2) return 'Sie sind doch die, die ständig etwas finden. Das Fundbüro hat Ihretwegen ein zweites Regal.';
  if (ruf >= 15) return 'Da sind Sie ja! Für Sie habe ich immer Zeit. Für die anderen nicht.';
  if (ruf <= -8) return 'Ja, bitte. Nummer ziehen. Der Automat ist kaputt.';
  return [...(wer.includes('hildegard') ? ['Frau Rüther. Das Buffet öffnet um sieben. Auch heute.'] : []), ...(wer.includes('ramona') ? ['Frau Rüther, der Laden hat angerufen. Ihre Größe ist da.'] : []), 'Buenos días. Womit kann ich helfen, und seit wann?', 'Willkommen an der Rezeption. Das Lächeln ist inklusive.', 'Einen Moment. Noch einen. So. Bitte?'];
}
const tipp = k => {
  const s = k.s;
  if (aktivVon(s).includes('verkatert')) return 'Zentropia, Katerkur. Sagen Sie, ich hätte Sie geschickt. Das ändert nichts, aber sagen Sie es.';
  if (s.werte.sonne >= 60) return 'Sie leuchten. After-Sun gibt es im Laden, eine Packung im Spa. Beides heute.';
  if (k.l.min >= 1050 && !traegt(s, { tag: 'lange-hose' })) return 'Abends lange Hose. Der Laden hier in der Lobby hat bis zehn auf. Der Kellner macht keine Ausnahme, der kennt nur Hosen.';
  if (s.werte.satt < 25) return 'Sie müssen etwas essen. La Sal, hinten rechts. Ich höre es bis hier.';
  if (!Object.keys(s.alben['zimmer-spa'] || {}).length) return 'Waren Sie schon im Zentropia? Erst duschen. Das sage ich jedem. Manchen lauter.';
  if (!zahl(k, 'tip') && zahl(k, 'ohne-tip') >= 2) return 'Unter uns: Ein paar Sats auf dem Kopfkissen, und die Handtuch-Tiere werden ehrgeiziger.';
  return ['Bei Gewitter nehme ich die Treppe. Im Aufzug haben sich hier schon Leute kennengelernt.', 'Die ruhigste Rezeption ist die von White Island. Von mir haben Sie das nicht.', 'Um elf ist Aufguss in der Sauna. Mit Hut wird man dort ernst genommen.'][Math.floor(rnd(k.l.tag, hashStr(k.l.phase)) * 3)];
};
const zurueck = text => ({ text, weiter: 'schalter' });

// ---------- Das Gespräch am Tresen (dasselbe in beiden Lobbys und nach dem Anstehen) ----------
export const SCHALTER = [
  { id: 'schalter', sagt: gruss, wahl: [
    { text: 'Neue Zimmerkarte abholen', wenn: k => bestellt(k) && seit(k, 'karte-neu') >= 0, wirkung: [{ wirkung: k => { if (m(k, 'karte-weg')) setze(k, 'karte-ersetzt', 1); } }, { wirkung: { gib: { zimmerkarte: 1 }, flagWeg: ['zimmer-karte-neu', 'zimmer-karte-ruf'], tagebuch: 'Neue Zimmerkarte. Diesmal passen wir auf.' } }], sagt: 'Bitte. Nicht neben das Handy legen, nicht in den Pool nehmen, nicht verleihen.' },
    { text: 'Ist meine Karte fertig?', wenn: k => bestellt(k) && seit(k, 'karte-neu') < 0, sagt: k => `Noch ${rest(k)} Minuten. Die Maschine schreibt jede Karte einzeln. Mit Gefühl.` },
    { text: 'Meine Zimmerkarte ist weg', wenn: k => ohneKarte(k) && !bestellt(k), weiter: 'karte' },
    { text: 'Meine Karte liegt im Safe. Im Zimmer.', wenn: k => imFach(k, 'safe', 'zimmerkarte') > 0, kostet: { sats: 100 }, pleite: 'Der Page nimmt 100 Sats. Bar.', dauert: 10, wirkung: { flag: 'zimmer-drin', zaehle: 'zimmer-ausgesperrt', tagebuch: 'Die Karte im Safe eingeschlossen, den Safe im Zimmer, sich selbst davor.', versetze: { ort: '@zimmer', platz: 'balkon' } }, sagt: 'Im Safe. Hinter der Tür. Für die man die Karte braucht. Der Page kennt den Weg über den Balkon. Er sagt nichts, aber er denkt es.' },
    { text: 'Alte Zimmerkarte zurückgeben', wenn: { hat: 'zimmer-altekarte' }, kostet: { 'zimmer-altekarte': 1 }, wirkung: { sats: GEBUEHR, ruf: { personal: 1 } }, sagt: 'Ach, da ist sie. Klebrig. Die Gebühr bekommen Sie zurück.' },
    { text: 'Ich möchte mich beschweren', wenn: { heute: { 'zimmer-klage': { bis: 2 } } }, zeige: 'immer', sperre: 'Das Formular ist für heute leer.', weiter: 'klage' },
    { text: 'Es geht um das Bändchen', weiter: 'band' },
    { text: 'Eine Auskunft, bitte', weiter: 'auskunft' },
    { text: 'Es geht um das Zimmer', weiter: 'zimmer' },
    { text: 'Postkarte abgeben', wenn: { hat: 'zimmer-post' }, wirkung: k => { // jede geschriebene Karte geht dorthin, wohin sie adressiert ist; Ankunft am nächsten Urlaubstag
      for (const wer of ['kraemer', 'familie']) { const n = zahl(k, `schrieb-${wer}`); if (n) { setze(k, `post-${wer}`, zahl(k, `post-${wer}`) + n); setze(k, `schrieb-${wer}`, null); } }
      wirke({ nimm: { 'zimmer-post': hat(k.s, 'zimmer-post') }, zaehle: 'zimmer-post' }, k);
    }, sagt: 'Geht heute noch raus. Morgen ist sie da. Fragen Sie nicht, wie.' },
    { text: 'Der Safe ist gesperrt', wenn: { flag: 'zimmer-safe-zu' }, weiter: 'safe' },
    { text: 'Trinkgeld dalassen (100 Sats)', kostet: { sats: 100 }, pleite: 'Dafür reichen die Sats nicht.', wirkung: { ruf: { personal: 1 }, zaehle: 'trinkgeld', laune: 1 }, sagt: 'Das wäre doch nicht nötig gewesen. Doch.' },
    { text: 'Nichts, danke' }] },

  { id: 'karte', nur: true, sagt: 'Eine neue macht die Maschine in 20 Minuten. Die alte wird dabei gesperrt. Wo haben Sie sie zuletzt gesehen?', wahl: [
    { text: `Neue Karte bestellen (${GEBUEHR} Sats, 20 Minuten)`, kostet: { sats: GEBUEHR }, pleite: 'Dafür reichen die Sats nicht. Der Page sucht umsonst, aber langsam.', wirkung: bestelle(20), sagt: 'Die Maschine rattert. In 20 Minuten liegt sie hier. Der Pool läuft Ihnen nicht weg.' },
    { text: '„Muss ich dafür wirklich bezahlen?“', wenn: { einmal: 'zimmer-kulanz' }, chance: { kunst: 'mitleid', basis: 0.3, ruf: { personal: 0.03 }, traegt: { schick: 0.1 }, zustand: { betrunken: -0.2, voll: -0.3, 'zimmer-querulant': -0.2 } }, wirkung: { einmal: 'zimmer-kulanz' },
      gut: { sagt: 'Für Sie einmalig ohne Gebühr. In 20 Minuten. Pst.', wirkung: bestelle(20) }, schlecht: { sagt: 'Ja.', wirkung: { laune: -1 }, weiter: 'karte' } },
    { text: 'Wurde sie abgegeben?', wenn: k => zahl(k, 'karte-weg') > 0 && seit(k, 'karte-weg') >= 60, weiter: 'gefunden' },
    { text: 'Der Page soll sie suchen (umsonst, eine Stunde)', wirkung: [{ wirkung: bestelle(60) }, { wirkung: { flagWeg: 'zimmer-karte-weg' } }], sagt: 'Er sucht. Er war mal beim Zoll. In einer Stunde wissen wir mehr.' },
    zurueck('Moment, noch etwas anderes')] },
  { id: 'gefunden', nur: true, sagt: 'Laut Liste liegt eine Karte im Fundbüro. Hinter der Tür rechts, „Nur für Personal“. Da dürfen Sie nicht rein. Der Page holt sie in einer halben Stunde.', wahl: [
    { text: 'Der Page soll sie holen (30 Minuten)', wirkung: [{ wirkung: bestelle(30) }, { wirkung: { flagWeg: 'zimmer-karte-weg' } }], sagt: 'Ich sage ihm Bescheid. Er macht gerade Pause. Danach macht er noch eine.' },
    { text: 'Ich hole sie selbst', sagt: 'Das habe ich nicht gehört. Und die Tür habe ich auch nicht gesehen.', wirkung: { laune: 2 } }] },

  { id: 'klage', nur: true, sagt: 'Das Beschwerdeformular. Bitte ankreuzen. Mit Beleg geht es schneller.', wahl: [
    { text: 'Hildegard vorlassen', wenn: { team: 'hildegard', einmal: 'zimmer-kl-hildegard' }, chance: { kunst: 'mitleid', basis: 0.55, zustand: { 'zimmer-querulant': -0.1 } }, dauert: 10, wirkung: { einmal: 'zimmer-kl-hildegard', zaehle: 'zimmer-klage' },
      gut: { sagt: 'Hildegard sagt drei Sätze. Der Mann hinter dem Tresen steht jetzt gerade.', wirkung: { ruf: { familie: 1 }, tagebuch: 'Hildegard hat sich beschwert. Das Haus hat sich entschuldigt.' }, weiter: 'sorry' },
      schlecht: { sagt: 'Hildegard sagt drei Sätze. Die Rezeption holt den Direktor. Der Direktor holt Hildegard einen Stuhl. Mehr gibt es nicht.', wirkung: { ruf: { personal: -1 } } } },
    ...KLAGEN.flatMap(klage), zurueck('Doch nichts')] },
  { id: 'sorry', nur: true, sagt: 'Das Haus entschuldigt sich. Was darf es sein?', wahl: [
    { text: 'Zwei Gutscheine', wirkung: { gib: { 'zimmer-gutschein': 2 } }, sagt: 'Für das Spa oder das Frühstück ans Bett. Nicht für Bargeld. Alle fragen das.' },
    { text: '800 Sats', wirkung: { sats: 800 }, sagt: 'Bar auf den Tresen. Christian nennt es Dividende.' },
    { text: 'Ein goldenes Bändchen bis Mitternacht', wenn: { nicht: { band: 'gold' } }, wirkung: bisMitternacht, sagt: 'Gold bis Mitternacht. First und Wine sind damit offen. Danach werden Sie wieder blau. Im doppelten Sinn.' },
    { text: 'Eine Entschuldigung reicht', wirkung: { ruf: { personal: 5 }, laune: 3 }, sagt: 'Das sagt sonst nie jemand. Ich schreibe es an die Pinnwand.' }] },
  { id: 'klein', nur: true, sagt: 'Beweisen kann ich es nicht. Glauben auch nicht. Aber hinter Ihnen stehen Leute.', wahl: [
    { text: 'Einen Gutschein', wirkung: { gib: { 'zimmer-gutschein': 1 } }, sagt: 'Einer. Und Sie haben ihn nicht von mir.' },
    { text: '200 Sats', wirkung: { sats: 200 }, sagt: 'Aus der Kaffeekasse. Schämen Sie sich ruhig ein bisschen.' }] },

  { id: 'band', nur: true, sagt: k => (k.s.band === 'ohne' ? 'Kein Bändchen. Dann gibt es am Buffet auch nur Blicke.' : m(k, 'upgrade') ? 'Gold, aber nur bis Mitternacht. Ich sehe das am Glanz.' : k.s.band === 'gold' ? 'Gold. Damit kommen Sie überall rein, wo es leise ist.' : 'Blau. Alles inklusive, außer dem, was Spaß macht.'), wahl: [
    { text: 'Gold kaufen (6.000 Sats)', wenn: k => !goldEcht(k), kostet: { sats: GOLD }, pleite: 'Gold kostet Geld. Der Name ist ein Hinweis.', wirkung: { band: 'gold', flag: 'zimmer-goldkauf', flagWeg: ['zimmer-upgrade', 'zimmer-band-war', ...GELIEHEN], tagebuch: 'Goldenes Bändchen gekauft. Man geht sofort langsamer.' }, sagt: 'Klick. Gold steht Ihnen. Bitte nicht abschneiden, auch nicht zum Angeben.' },
    vip('„Wir sind VIP. Das muss im Computer stehen.“', 0.2, { nicht: { team: 'christian' } }, 'Im Computer steht nichts. Aber wie Sie das sagen. Gold, bis Mitternacht.', 'Im Computer steht: Vorsicht, behauptet VIP zu sein. Mit Ausrufezeichen.'),
    vip('Christian zeigt seine Visitenkarte', 0.38, { team: 'christian' }, '„Vice President.“ Der Mann am Tresen wird blass und greift zum Gold. Bis Mitternacht.', '„Vice President.“ „Ehemalig“, liest die Rezeption vor. Laut.'),
    { text: k => (m(k, 'band-war') === 'gold' ? 'Ersatz für mein goldenes (1.200 Sats)' : 'Ersatz für mein blaues (400 Sats)'), wenn: { nicht: { band: 'blau' } }, wirkung: k => { const gold = m(k, 'band-war') === 'gold', p = gold ? 1200 : 400; if (sats(k) < p) { k.zt = `Das macht ${p} Sats. Die haben Sie nicht. Der Page leiht nichts.`; return; } wirke({ sats: -p, band: gold ? 'gold' : 'blau', flagWeg: 'zimmer-band-war' }, k); k.zt = 'Neues Bändchen, eine Spur enger. Damit das nicht noch mal passiert.'; }, sagt: k => k.zt },
    { text: '„Es ist im Pool aufgegangen.“', wenn: [{ nicht: { band: 'blau' } }, { einmal: 'zimmer-band-kulanz' }], chance: { kunst: 'bluff', basis: 0.35, ruf: { personal: 0.02 }, zustand: { nass: 0.25, betrunken: -0.2, voll: -0.4 } }, wirkung: { einmal: 'zimmer-band-kulanz' },
      gut: { sagt: 'Das passiert nie. Außer Ihnen. Blau, ohne Gebühr.', wirkung: { band: 'blau', flagWeg: 'zimmer-band-war' } }, schlecht: { sagt: 'Die Dinger halten einen Orkan aus. Ich habe es selbst getestet.', wirkung: { laune: -2 }, weiter: 'band' } },
    { text: 'Gold gegen Blau tauschen (2.000 Sats zurück)', wenn: k => goldEcht(k) && !!m(k, 'goldkauf'), wirkung: { band: 'blau', flagWeg: 'zimmer-goldkauf', sats: 2000, tagebuch: 'Gold zurückgegeben. Die Leute grüßen schon weniger.' }, sagt: 'Rückgabe. Der Glanz war gemietet.' },
    zurueck('Etwas anderes')] },

  { id: 'auskunft', nur: true, sagt: 'Was möchten Sie wissen?', wahl: [
    { text: 'Was ist heute los?', sagt: programm, weiter: 'auskunft' }, { text: 'Wie wird das Wetter?', sagt: wetterbericht, weiter: 'auskunft' }, { text: 'Wie steht der Kurs?', sagt: kurs, weiter: 'auskunft' },
    { text: 'Haben Sie einen Tipp?', sagt: tipp, weiter: 'auskunft' }, zurueck('Etwas anderes'), { text: 'Danke, das war alles' }] },

  { id: 'zimmer', nur: true, sagt: k => `Zimmer 3102.${zahl(k, 'rechnung') ? ` Auf der Rechnung stehen ${zahl(k, 'rechnung')} Sats.` : ' Die Rechnung ist leer.'}${m(k, 'late') ? ' Late Checkout ist eingetragen.' : ''}${m(k, 'weckruf') ? ` Weckruf um ${m(k, 'weckruf')}.` : ''}`, wahl: [
    { text: k => `Rechnung bezahlen (${zahl(k, 'rechnung')} Sats)`, wenn: { flag: { 'zimmer-rechnung': 1 } }, wirkung: k => { const n = zahl(k, 'rechnung'); if (sats(k) < n) { k.zt = 'Dafür reicht es nicht. Wir laufen Ihnen nicht nach. Wir haben Ihr Gepäck.'; return; } wirke({ sats: -n, ruf: { personal: 1 }, flagWeg: 'zimmer-rechnung' }, k); k.zt = 'Beglichen. Die Minibar atmet auf.'; }, sagt: k => k.zt },
    { text: '„Die Erdnüsse waren schon offen.“', wenn: { flag: { 'zimmer-rechnung': 1 }, einmal: 'zimmer-nuesse' }, chance: { kunst: 'bluff', basis: 0.35, ruf: { personal: 0.02 }, zustand: { betrunken: -0.2, 'zimmer-querulant': -0.2 } }, wirkung: { einmal: 'zimmer-nuesse' },
      gut: { sagt: 'Die Hälfte ist gestrichen. Für die andere Hälfte habe ich Kameras.', wirkung: k => setze(k, 'rechnung', Math.round(zahl(k, 'rechnung') / 2)), weiter: 'zimmer' }, schlecht: { sagt: 'Offen, leer und die Tüte ordentlich gefaltet. Das machen unsere Nüsse nicht allein.', wirkung: { ruf: { personal: -1 } }, weiter: 'zimmer' } },
    { text: 'Late Checkout: morgen bis zehn schlafen (800 Sats)', wenn: { nicht: { eins: [{ flag: 'zimmer-late' }, gratis] } }, kostet: { sats: 800 }, pleite: 'Ausschlafen kostet. Aufstehen ist umsonst.', wirkung: { flag: 'zimmer-late' }, sagt: 'Eingetragen. Morgen klopft vor zehn niemand. Wer doch klopft, bekommt Ärger.' },
    { text: 'Late Checkout mit Gutschein', wenn: { nicht: { eins: [{ flag: 'zimmer-late' }, gratis] }, hat: 'zimmer-gutschein' }, kostet: { 'zimmer-gutschein': 1 }, wirkung: { flag: 'zimmer-late' }, sagt: 'Den Gutschein nehme ich. Schlafen Sie sich aus.' },
    { text: 'Late Checkout (für dich umsonst)', wenn: { nicht: { flag: 'zimmer-late' }, ...gratis }, wirkung: { flag: 'zimmer-late' }, sagt: 'Für Sie geht das aufs Haus. Bis zehn. Träumen Sie von uns.' },
    ...[['05:30', 'Hildegard-Zeit'], ['06:45', 'vor dem Frühstück'], ['08:30', 'ausgeschlafen']].map(([z, t]) => ({ text: `Weckruf ${z} (${t})`, wenn: k => m(k, 'weckruf') !== z, wirkung: { flag: { 'zimmer-weckruf': z } }, sagt: `Weckruf um ${z}, jeden Morgen. Wir lassen es klingeln, bis jemand flucht.` })),
    { text: 'Weckruf abbestellen', wenn: { flag: 'zimmer-weckruf' }, wirkung: { flagWeg: 'zimmer-weckruf' }, sagt: 'Abbestellt. Wer verschläft, verschläft auf eigene Rechnung.' },
    zurueck('Etwas anderes')] },

  { id: 'safe', nur: true, sagt: 'Dreimal falsch. Das kennt die Haustechnik. Sie öffnet und löscht den Code. Der Inhalt bleibt. Können Sie sich ausweisen?', wahl: [
    { text: 'Haustechnik rufen (200 Sats)', kostet: { sats: 200 }, pleite: 'Die Haustechnik arbeitet nicht auf Zuruf.', dauert: 5, wirkung: { flagWeg: ['zimmer-safe-zu', 'zimmer-safe-code', 'zimmer-safe-fehl'], tagebuch: 'Den Safe-Code vergessen. Die Haustechnik hat ihn mit einem Löffel geöffnet.' }, sagt: 'Schon passiert. Mit einem Löffel. Denken Sie da nicht zu lange drüber nach.' },
    { text: 'Sagen, was drin liegt', chance: { basis: 0.6, zustand: { betrunken: -0.3, voll: -0.5 } }, gut: { sagt: k => `„${zahl(k, 'safe')} Sats.“ Stimmt genau. Dann ist es Ihrer. Der Code ist gelöscht, kostet nichts.`, wirkung: { flagWeg: ['zimmer-safe-zu', 'zimmer-safe-code', 'zimmer-safe-fehl'] } }, schlecht: { sagt: 'Das sagen alle. Es sind immer mehr, als drin ist.', weiter: 'safe' } },
    zurueck('Später')] },
];

// ---------- Schlange zu Stoßzeiten ----------
// Vormittags reisen Leute ab, nachmittags an: Dann steht man an (Anreisende stehen wirklich in der Reihe). In White Island ist es leer.
const STOSS = { zeit: [['09:40', '10:50'], ['15:00', '16:15']] };
const vorne = { rede: { id: 'zimmer-p-rezeption', name: 'Rezeption', rede: SCHALTER } };
export const schlangen = { 'zimmer-rezeption': { kopf: { ort: 'lobby-palace.rezeption', platz: 'theke', i: 4 }, ort: 'lobby-palace.rezeption', ab: '09:45', takt: 4, richtung: [0, 1], laenge: 11 } };
export const aktivitaeten = {
  'zimmer-anstehen': { form: 'anstehen', name: 'An der Rezeption anstehen', text: 'Vor dir Koffer. Hinter den Koffern Menschen.', ort: 'lobby-palace', schlange: 'zimmer-rezeption', ruf: 'personal', dran: vorne,
    vor: { plaetze: 2, chance: { basis: 0.3, traegt: { schick: 0.15, kittel: 0.4 }, zustand: { betrunken: -0.15 } }, gut: { sagt: '„Nur eine ganz kurze Frage.“ Zwei Plätze gewonnen.', wirkung: { laune: 2 } }, schlecht: { sagt: 'Ein Rollkoffer fährt dir über den Fuß. Ans Ende.', wirkung: { laune: -4, ruf: { personal: -1 } } } } },
  'zimmer-busschlange': { form: 'anstehen', name: 'Hinter dem Reisebus anstehen', text: 'Vierzig Leute, ein Tresen. Alle haben dieselbe Frage.', ort: 'lobby-palace', min: 6, ruf: 'personal', dran: vorne, vor: { chance: { basis: 0.2, traegt: { kittel: 0.4 } }, gut: { sagt: 'Du gehst durch, als würdest du hier arbeiten.' }, schlecht: { sagt: 'Der Reiseleiter pfeift dich zurück.', wirkung: { laune: -3 } } } },
};
const gewartet = { zaehle: 'akt-zimmer-schlange' };
const NACHT = { wenn: { nicht: DA }, sagt: 'Der Nachtportier schläft im Sitzen. Auf dem Tresen steht eine Klingel.', wahl: [
  { text: 'Klingeln', chance: { basis: 0.65 }, gut: { sagt: 'Er ist sofort wach und tut so, als wäre er es immer gewesen.', weiter: 'schalter' }, schlecht: { sagt: 'Er murmelt „Buffet ab sieben“ und schläft weiter.', wirkung: { effekt: { art: 'steigt', was: 'z' } } } },
  { text: 'Schlafen lassen', wirkung: { ruf: { personal: 0.5 } } }] };
const WI = { text: 'Zur ruhigen Rezeption (White Island)', dauert: 2, wirkung: { versetze: { ort: 'savina.rezeption', platz: 'theke', i: 4 }, ton: 'bells' }, sagt: 'Der Aufzug fährt quer. Drüben steht niemand.' };

// ---------- Leute in der Schlange, Page auf dem Flur ----------
const LEUTE_NAH = [{ wenn: { traegt: 'zimmer-kittel' }, r: 3, sagt: 'Entschuldigung, arbeiten Sie hier?', einmal: 'tag', wirkung: { laune: 1 } }, { wenn: { traegt: 'zimmer-bademantel' }, r: 3, sagt: 'Der trägt Bademantel. In der Lobby.', einmal: 'tag' }, { wenn: { zustand: 'sonnenbrand' }, r: 3, sagt: 'So will ich nicht werden.', einmal: 'tag' }];
export const figuren = [
  { id: 'zimmer-abreise', name: 'Abreisende', n: 14, versatz: 40, tags: ['gast'], look: { hand: 'koffer', hut: null },
    tag: [{ von: '05:30', weg: true }, { von: '09:40', schlange: 'zimmer-rezeption', tut: 'reist ab' }, { von: '11:20', ort: 'lobby-palace.eingang', tut: 'wartet auf den Transfer' }, { von: '12:15', weg: true }],
    nah: LEUTE_NAH, plausch: [['Hast du den Ladestecker?', 'Welchen Ladestecker?'], ['Eine Woche war zu kurz.', 'Mit dir war sie lang.'], ['Was ist das auf der Rechnung?', 'Erdnüsse.']],
    rede: [{ wenn: { tut: 'reist ab' }, sagt: ['Wir reisen ab. Seit vierzig Minuten.', 'Die Erdnüsse aus der Minibar kosten extra. Sag es allen.', 'Unsere Karte lag die ganze Woche im Fundbüro.'] }, { sagt: ['Der Transfer kommt gleich. Sagt der Transfer.', 'Nächstes Jahr wieder. Aber mit Ohrstöpseln.'], wahl: [
      { text: 'Etwas übrig gelassen?', wenn: { einmal: 'zimmer-erbe' }, chance: { kunst: 'mitleid', basis: 0.5 }, wirkung: { einmal: 'zimmer-erbe' }, gut: { sagt: 'Die Sonnencreme passt nicht mehr in den Koffer. Nimm.', wirkung: { gib: { 'zimmer-sonnencreme': 1 } } }, schlecht: { sagt: 'Nur die Bräune.' } }, { text: 'Gute Reise', wirkung: { laune: 1 } }] }] },
  { id: 'zimmer-anreise', name: 'Anreisende', n: 14, versatz: 40, tags: ['gast'], look: { hand: 'koffer', hose: '#3A4A6B', kurz: false },
    tag: [{ von: '05:30', weg: true }, { von: '15:00', schlange: 'zimmer-rezeption', tut: 'reist an' }, { von: '17:00', ort: 'lobby-palace.sitzgruppe', platz: 'sitz', tut: 'wartet aufs Zimmer', als: { hand: 'glas' } }, { von: '18:15', weg: true }],
    nah: LEUTE_NAH, plausch: [['Ist das Meer da vorn?', 'Das ist der Zierbrunnen.'], ['Sind hier viele Engländer?', 'Hör mal kurz hin.'], ['Wann gibt es Essen?', 'Erst die Bändchen.']],
    rede: [{ wenn: { tut: 'reist an' }, sagt: ['Wir haben Meerblick gebucht. „Möglich“ stand da.', 'Im Bus saß jemand neben mir, der Ferienwohnrechte verkauft.', 'Muss man hier wirklich um sechs aufstehen?'], wahl: [
      { text: 'Handtuch-Tipp geben', wenn: { einmal: 'zimmer-tipp' }, wirkung: { einmal: 'zimmer-tipp', laune: 2, ruf: { englaender: -1 } }, sagt: 'Vor sechs? Mit Handtuch? Danke. Wir legen dann vier hin.' }, { text: 'Schönen Urlaub', wirkung: { laune: 1 } }] }, { sagt: ['Das Zimmer ist gleich fertig. Seit einer Stunde.', 'Der Begrüßungsdrink war gut. Der dritte auch.'] }] },
  { id: 'zimmer-page', name: 'Page', zeigName: true, tags: ['personal', 'page'], look: { hemd: '#B03B2B', hose: '#28282F', hut: 'kappe', haar: '#3A2A1E', kurz: false, brille: false },
    tag: [{ von: '05:30', weg: true }, { von: '07:00', runde: ['wing-3000.flur', 'wing-3000.halle'], takt: 25, tut: 'bringt etwas aufs Zimmer', als: { hand: 'tablett' } }, { von: '15:00', ort: 'lobby-palace.eingang', tut: 'trägt Koffer', als: { hand: 'koffer' } }, { von: '17:30', runde: ['wing-3000.flur', 'wing-3000.halle'], takt: 25, tut: 'bringt etwas aufs Zimmer', als: { hand: 'tablett' } }, { von: '23:30', weg: true }],
    nah: [{ wenn: { flag: { 'zimmer-karte-weg': 1 } }, r: 4, sagt: 'Ihre Karte? Fragen Sie im Fundbüro.', einmal: 'tag' }, { wenn: { traegt: 'zimmer-kittel' }, r: 4, sagt: 'Conchi? 3108 braucht Handtücher.', einmal: 'tag' }, { r: 3, sagt: ['Zimmerservice!', 'Vorsicht, heiß.', 'Guten Tag, 3102.'], einmal: 'besuch' }],
    plausch: [['Wer hat das Club-Sandwich bestellt?', 'Alle.']],
    rede: [{ wenn: { tut: 'trägt Koffer' }, sagt: ['Der hier wiegt vierzig Kilo. Da sind Steine drin. Oder Schuhe.', 'Koffer sind wie Gäste. Die Rollen klemmen immer links.'] }, { sagt: ['Ich kenne jede Tür hier. Und was dahinter läuft.', 'Trinkgeld? Ich sage nichts. Ich stehe nur etwas länger.'], wahl: [
      { text: 'Trinkgeld geben (100 Sats)', kostet: { sats: 100 }, pleite: 'Dafür reichen die Sats nicht.', wirkung: { ruf: { personal: 1 }, merke: { trinkgeld: '+1' }, zaehle: 'trinkgeld' }, sagt: 'Muchas gracias. Das nächste Sandwich kommt warm.' },
      { text: 'Etwas vom Tablett nehmen', wenn: { einmal: 'zimmer-tablett' }, chance: { basis: 0.45, ruf: { personal: 0.02 }, zustand: { hungrig: 0.1, betrunken: -0.15 } }, wirkung: { einmal: 'zimmer-tablett' }, gut: { sagt: 'Pommes zählt keiner. Eine Handvoll.', wirkung: { satt: 10, laune: 3 } }, schlecht: { sagt: 'Das ist für 3108. Und 3108 zählt.', wirkung: { ruf: { personal: -1 } } } }, { text: 'Weiter' }] }] },
];

export const zustaende = {
  'zimmer-querulant': { gruppe: true, name: 'Als Nörgler bekannt', art: 'schlecht', warte: 1.2, sprueche: { hildegard: ['Beschweren kann jeder. Man muss es auch können.'], viktor: ['Ungeschlagene Argumentationslogik. Nur leider abgelehnt.'], christian: ['Früher hätte ich den Laden gekauft.'] } },
  'zimmer-vip': { name: 'Gold bis Mitternacht', art: 'gut', wenn: { band: 'gold', flag: 'zimmer-upgrade' }, warte: 0.9, wirkt: { laune: 2 }, sprueche: { christian: ['Gold. Endlich erkennt mich mal jemand.'], ramona: ['Gold passt zu allem. Auch zu Pink.'], alle: ['Um Mitternacht ist alles wieder blau. Wir auch.'] } },
};
export const sammlungen = { 'zimmer-beschwerden': { name: 'Beschwerdebuch', text: 'Womit man an der Rezeption durchgekommen ist.', eintraege: KLAGEN.map(K => ({ id: `zimmer-b-${K.id}`, name: K.name, text: K.gut, hinweis: K.id === 'blick' ? 'Dafür gibt es keinen Beleg. Nur Mut.' : 'Am besten beschweren, wenn es stimmt.' })),
  belohnung: [{ ab: 3, text: 'Drei Beschwerden durchgesetzt', wirkung: { sats: 400 } }, { alle: true, text: 'Das ganze Formular', wirkung: { gib: { 'zimmer-gutschein': 3 }, sats: 1500, tagebuch: 'Alle Felder im Beschwerdeformular angekreuzt. Es wird jetzt neu gedruckt.' } }] } };

// ---------- Von selbst: Bändchen verlieren, gefundene Karte, Bescheid über die neue Karte ----------
export function phase(k) {
  const s = k.s, a = aktivVon(s), p = a.includes('voll') ? 0.2 : a.includes('nass') ? 0.05 : 0, r = rnd(k.l.tag, hashStr(k.l.phase), 77);
  if (s.band !== 'ohne' && r < p) {
    if (m(k, 'upgrade')) setze(k, 'upgrade', null); else if (s.band === 'gold') setze(k, 'band-war', 'gold');
    wirke({ band: 'ohne', zaehle: 'zimmer-band-weg', tagebuch: a.includes('voll') ? 'Das Bändchen ist weg. Es war gerade noch am Arm.' : 'Das Bändchen hat sich im Wasser gelöst.' }, k);
    sag(k, 'Das Bändchen ist weg. An der Rezeption gibt es Ersatz.');
  }
  // Wer sich mit den Engländern gut steht, bekommt die verlorene Karte zurückgebracht
  if (ohneKarte(k) && !bestellt(k) && m(k, 'karte-weg') && seit(k, 'karte-weg') >= 120 && (s.ruf.englaender || 0) >= 8) {
    gib(s, 'zimmerkarte', 1); setze(k, 'karte-weg', null);
    wirke({ laune: 5, tagebuch: 'Ein Engländer hat die Zimmerkarte zurückgebracht. Sie klebt.' }, k); sag(k, 'Ein Engländer drückt dir deine Zimmerkarte in die Hand. „Found it, mate.“ Sie klebt.');
  }
}
export function minute(k) { if (bestellt(k) && seit(k, 'karte-neu') >= 0 && !m(k, 'karte-ruf')) { setze(k, 'karte-ruf', 1); sag(k, 'Die Rezeption meldet: Die neue Zimmerkarte ist fertig.'); } }

// ---------- Stellen ----------
const PROSPEKTE = [{ sagt: 'Prospekte. Ausflüge, Boote, ein Wasserpark. Dazwischen ein Zettel mit dem Tagesprogramm.', wahl: [
  { text: 'Tagesprogramm lesen', sagt: programm }, { text: 'Den Prospekt vom eigenen Hotel lesen', wenn: { einmal: 'zimmer-prospekt' }, dauert: 5, wirkung: { einmal: 'zimmer-prospekt', laune: 2, erholung: 2 }, sagt: 'Auf den Bildern ist niemand am Pool. Und niemand rot. Sehr schön gemacht.' }, { text: 'Zurückstecken' }] }];
const AUTOMAT = [{ sagt: k => `Der Geldautomat. ${kurs(k)}`, wahl: [
  { text: 'Kurs verfolgen', wenn: { einmal: 'zimmer-automat' }, dauert: 5, wirkung: { einmal: 'zimmer-automat', zufall: [{ p: 0.6, wirkung: { laune: 4, sagt: 'Der Kurs steigt. Zwei Fremde klatschen.' } }, { p: 0.4, wirkung: { laune: -4, sagt: 'Der Kurs fällt. Alle schauen auf den Automaten, als wäre er schuld.' } }] } },
  { text: 'Gebühr ansehen', sagt: k => `Fünf Euro je Abhebung. Das sind ${5 * satsJeEuro(k)} Sats. Der Automat lächelt.` }, { text: 'Weiter' }] }];
export const punkte = [
  { id: 'zimmer-p-rezeption', ort: 'lobby-palace.rezeption', platz: 'theke', i: 4, name: 'Rezeption', zeichen: 'frage', ohneMerk: true, rede: [
    { wenn: [{ einmal: 'zimmer-vortritt' }, { ereignis: 'weltlauf-reisebus' }], sagt: 'Ein Reisebus ist da. Vor dem Tresen stehen vierzig Leute und ein Mann mit Fähnchen.', wahl: [{ text: 'Anstellen', wirkung: gewartet, tun: { aktivitaet: 'zimmer-busschlange' } }, WI, { text: 'Später' }] },
    { wenn: [{ einmal: 'zimmer-vortritt' }, STOSS], sagt: 'Stoßzeit. Koffer, Kinder, eine Reihe bis zur Tür.', wahl: [{ text: 'Anstellen', wirkung: gewartet, tun: { aktivitaet: 'zimmer-anstehen' } }, WI, { text: 'Später' }] },
    NACHT, ...SCHALTER] },
  { id: 'zimmer-p-rezeption-wi', ort: 'savina.rezeption', platz: 'theke', i: 4, name: 'Rezeption White Island', zeichen: 'frage', ohneMerk: true, rede: [NACHT, ...SCHALTER] },
  { id: 'zimmer-p-prospekte', ort: 'lobby-palace.rezeption', platz: 'geraet', was: 'prospekte', name: 'Prospekte', zeichen: 'karte', klein: true, ohneMerk: true, rede: PROSPEKTE },
  { id: 'zimmer-p-prospekte-wi', ort: 'savina.halle', platz: 'geraet', was: 'prospekte', name: 'Prospekte', zeichen: 'karte', klein: true, ohneMerk: true, rede: PROSPEKTE },
  { id: 'zimmer-p-automat', ort: 'lobby-palace.eingang', platz: 'geraet', was: 'geldautomat', name: 'Geldautomat', zeichen: 'karte', klein: true, ohneMerk: true, rede: AUTOMAT },
  { id: 'zimmer-p-automat-wi', ort: 'savina.halle', platz: 'geraet', was: 'geldautomat', name: 'Geldautomat', zeichen: 'karte', klein: true, ohneMerk: true, rede: AUTOMAT },
  // Die verlorene Karte liegt nach einer Stunde im Fundbüro (Personalbereich, Paket entdecken). Ist schon eine neue bestellt oder da, ist sie gesperrt.
  { id: 'zimmer-p-fundkarte', ort: 'personal.fundbuero', platz: 'theke', i: 3, name: 'Deine Zimmerkarte', zeichen: 'karte', wenn: k => zahl(k, 'karte-weg') > 0 && seit(k, 'karte-weg') >= 60, tun: {
    wirkung: [{ wenn: k => ohneKarte(k) && !bestellt(k), wirkung: { gib: { zimmerkarte: 1 }, sammle: { 'entdecken-fund': 'entdecken-f-zimmerkarte' }, tagebuch: 'Die Zimmerkarte aus dem Fundbüro geholt. Selbst. Ohne Page.' } }, { wenn: k => !!bestellt(k) || hat(k.s, 'zimmer-altekarte') > 0 || !!m(k, 'karte-ersetzt'), wirkung: { gib: { 'zimmer-altekarte': 1 } } }, { wirkung: { flagWeg: ['zimmer-karte-weg', 'zimmer-karte-ersetzt'], laune: 4, dauert: 5 } }],
    sagt: k => (hat(k.s, 'zimmer-altekarte') ? 'Deine alte Zimmerkarte. Gesperrt. Die Rezeption zahlt die Gebühr zurück.' : 'Deine Zimmerkarte. Zwischen einem Gebiss und vierzig Ladesteckern.') } },
];
export const fahrzeuge = { 'zimmer-gepaeckwagen': { name: 'Gepäckwagen', ort: 'lobby-palace.eingang', platz: 'geraet', was: 'gepaeckwagen', auf: 'land', tempo: 1.6, zeichne: { form: 'wagen', farbe: '#F2C94C' }, knopf: 'Aufsteigen', text: 'Messing, vier Rollen, eine davon hat eigene Pläne. Gedacht für Koffer.',
  ein: { laune: 6, ruf: { personal: -1 }, zaehle: 'zimmer-wagenfahrt', tagebuch: 'Auf dem Gepäckwagen durch die Lobby.' }, aus: { ton: 'click' }, zurueck: { ruf: { personal: 1 }, sagt: 'Zurückgestellt. Die Rezeption hat so getan, als hätte sie nichts gesehen.' } } };
const RUND = [['05:30', '00:30']];
export const orte = {
  'lobby-palace': { offen: RUND, zu: 'Die Lobby ist zu.' }, savina: { offen: RUND, zu: 'Die Lobby ist zu.' },
  'lobby-palace.rezeption': { offen: [DA.zeit], zu: 'Der Nachtportier schläft.', klang: [{ wenn: STOSS, rauschen: { laut: 0.4, tief: 1200 } }, { rauschen: { laut: 0.16, tief: 700 } }] },
  'savina.rezeption': { offen: [DA.zeit], zu: 'Der Nachtportier schläft.', klang: [{ rauschen: { laut: 0.1, tief: 500 } }] },
};
