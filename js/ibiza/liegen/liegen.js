// Ibiza-Welt, Paket „liegen“, Punkt 25: der Liegen-Krieg. Reservieren, benutzen, verlieren; fremde Handtücher wegräumen, tauschen,
// verstecken, melden; Hausordnung für alle; liegen als Urlaubshandlung mit Wahl; „Liege frei!“ zwischen den beiden Spielern.
// Der Rahmen stellt Plätze (Aktivität platz mit teilen, nutzen, verdraengen). Dieses Paket legt an jede Liege einen eigenen Punkt mit
// Gespräch, der erscheint, sobald dort etwas ist, womit man mehr tun kann als reservieren: die eigene Liege, das Handtuch einer Figur,
// die Liege des anderen Spielers. Er liegt vor dem Platz-Punkt des Rahmens und fängt den Tipp ab.
import { TAG1, REG, MIN_MS, istGemalt, hat, gib, nimm, gilt, wirke, hhmm, platzStand, verdraenge, gibFrei, zugang, verzehr, rufname } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { ereignisZeiten } from '../uhr.js';
import { P, belegt, sag, fl, flPlus, spots, buch, rufStufe } from './hilfe.js';
import { cremen, cremeText, schattenVon, sonnig, tuchAbdruck } from '../strand/haut.js';
import { notizen } from './online.js';
import { uebernachte } from '../zimmer/schlaf.js';
import { STRAND, RECHNUNG, rechnungRede } from '../gastro/clubs.js'; // die Liegen vor den Strandclubs: Was man dort bestellt, läuft auf den Zettel des Clubs
import { schatten, schirmSteht, schirmHaelt, spannAuf, klappZu, schirmWort, schirmKnopf, schirmRede, nachbarPunkt } from './schirm.js'; // der Sonnenschirm an der eigenen Liege

export const ART = 'ibiza-liege';
const KLAMMER = 'familie-klammer', geklammert = (k, key) => P(k).kl.includes(key); // Krämers Klammer: Ein geklammertes Handtuch lassen die Engländer liegen
// Orte mit Liegen: [Ort, Art der Stelle, Lage, „wo“ im Satz]. Lage bestimmt, wie es sich dort liegt (ertrag unten).
export const PLAETZE = [
  ['pool-palace', 'liege', 'pool', 'am Pool Palace'], ['pool-ovalada', 'liege', 'pool', 'am ovalen Pool'], ['kinderpool-palace', 'liege', 'kinder', 'am Kinderpool'],
  ['pool-white-island', 'liege', 'pool', 'am Pool White Island'], ['olivera', 'liege', 'pool', 'an der Olivera'], ['zentropia-garten', 'liege', 'spa', 'im Garten des Zentropia'],
  ['strand-palace', 'liege', 'strand', 'am Strand vor dem Palace'], ['strand-mitte', 'liege', 'strand', 'am Strand'], ['strand-ost', 'liege', 'strand', 'am Oststrand'],
  ['strand-beachouse', 'liege', 'club', 'im Beachouse'], ['strand-tanit', 'liege', 'club', 'im Tanit'], ['strand-nassau', 'liege', 'club', 'im Nassau'],
  ['pool-palace', 'tagesbett', 'bett', 'am Pool Palace'], ['pool-ovalada', 'tagesbett', 'bett', 'am ovalen Pool'], // die Liegen im Zentropia selbst gehören dem Paket zimmer (Ruhen nach der Sauna)
  ['garten-palace', 'liege', 'garten', 'im Palace-Garten'], ['garten-white-island', 'liege', 'garten', 'im Garten von White Island'], ['garten-nord', 'liege', 'garten', 'im Nordgarten'], ['kinder-liegewiese', 'liege', 'kinder', 'auf der Kinderwiese'],
  ['strand-palace', 'handtuch', 'sand', 'im Sand vor dem Palace'], ['strand-mitte', 'handtuch', 'sand', 'im Sand'], ['strand-ost', 'handtuch', 'sand', 'im Sand am Oststrand'], ['wassersport', 'handtuch', 'sand', 'im Sand bei den Tretbooten'],
];
const CLUB = Object.fromEntries(Object.entries(STRAND).map(([club, ort]) => [ort, club])); // Strandstreifen → Club
export const LIEGEN_ORTE = [...new Set(PLAETZE.map(p => p[0]))];
const kurz = ort => ort.replace('.', '-');
export const aktId = (ort, platz) => (ort === 'pool-palace' && platz === 'liege' ? 'liegen-liege' : `liegen-${platz}-${kurz(ort)}`);
const NAME = { liege: 'Liege', tagesbett: 'Tagesbett', handtuch: 'Platz im Sand' };
export const DAUER = 240;
const FRIST_FREMD = 120;          // Urlaubsminuten: so lange hält ein Handtuch; ab dann greift bei fremden die Hausordnung
// Hausordnung für die Gruppe: so lange darf das eigene Handtuch ohne Gast liegen (Urlaubsminuten), je nach Ruf beim Personal und beim Poolboy
export const frist = k => [45, 60, 90, 120, 150, 210][rufStufe(k) + 2] + (fl(k, 'liegen-abt-poolboy') >= 6 ? 60 : 0);
export const kostetTuch = key => { const [ort, platz] = key.split(':'), pl = PLAETZE.find(p => p[0] === ort && p[1] === platz); return !!pl && pl[2] !== 'club' && pl[2] !== 'bett'; };
export const eigene = k => Object.entries(k.s.plaetze).filter(([key, bis]) => bis > k.l.ms && LIEGEN_ORTE.includes(key.split(':')[0]));

// ---------- Wem gehört das Handtuch? Folgen nach Kreis ----------
const kreis = f => (f?.tags?.includes('englaender') ? 'englaender' : f?.tags?.includes('kraemer') ? 'kraemer' : f?.tags?.includes('familie') ? 'familie' : null);
const istKreis = x => k => kreis(k.f) === x;
// Wegräumen (verdraengen des Rahmens): Würfel; klappt es, gehört die Liege der Gruppe, und der Besitzer steht später daneben
const RAEUMEN = { knopf: 'Handtuch wegräumen',
  chance: { basis: 0.75, zustand: { betrunken: -0.15, voll: -0.3, 'liegen-ruf-stamm': 0.08, 'liegen-ruf-liebling': 0.12, 'liegen-ruf-verrufen': -0.15 } },
  gut: { sagt: 'Weg damit. Jetzt ist es deine.', wirkung: [
    { wenn: istKreis('englaender'), wirkung: { ruf: { englaender: -4 }, merke: { liege: '+1' }, zaehle: ['liegen-geraeumt', 'liegen-raeum-eng'], tagebuch: 'Ein Handtuch der Engländer weggeräumt. Das gibt Ärger, aber erst mittags.' } },
    { wenn: istKreis('kraemer'), wirkung: { ruf: { kraemer: -5 }, merke: { liege: '+1' }, zaehle: ['liegen-geraeumt', 'liegen-raeum-kra'], tagebuch: 'Eine von Maitas vier Liegen genommen. Krämers zählen nach.' } },
    { wenn: istKreis('familie'), wirkung: { ruf: { familie: -3 }, merke: { liege: '+1' }, zaehle: 'liegen-geraeumt', tagebuch: 'Das Handtuch der eigenen Familie weggeräumt. Das kommt beim Abendessen zur Sprache.' } },
    { wenn: istKreis(null), wirkung: { merke: { liege: '+1' }, zaehle: 'liegen-geraeumt', tagebuch: 'Ein fremdes Handtuch weggeräumt. Es lag ja nur da.' } }] },
  schlecht: { sagt: 'Das hat jemand gesehen. Das Handtuch bleibt liegen.', wirkung: [
    { wenn: istKreis('englaender'), wirkung: { ruf: { englaender: -2 } } }, { wenn: istKreis('kraemer'), wirkung: { ruf: { kraemer: -3 } } }, { wenn: istKreis('familie'), wirkung: { ruf: { familie: -2 } } },
    { wirkung: { merke: { gesehen: '+1' }, zaehle: 'daneben', laune: -2 } }] } };

const nichtMeine = k => { const [id, i] = k.f.tun.platz, A = REG.aktivitaeten.get(id); return !(k.s.plaetze[`${A.ort}:${A.platz}:${i}`] > k.l.ms); }; // die eigene Liege zeigt ihr eigenes Bild (tuchPunkte)
function platzAkt([ort, platz, lage, wo]) {
  const club = lage === 'club', bett = platz === 'tagesbett';
  return [aktId(ort, platz), { form: 'platz', name: NAME[platz], ort, platz, min: DAUER, teilen: ART, zeige: nichtMeine, wenn: { nicht: { wetter: 'flut' } }, sperre: 'Schwimmt gerade. Ohne Gast, ohne Ziel.', nutzen: 'liegen-sonnen', verdraengen: RAEUMEN,
    kostet: club ? { sats: 900 } : bett ? { 'liegen-bettkarte': 1 } : { handtuch: 1 },
    pleite: club ? 'Im Strandclub kostet die Liege 900 Sats. Das Handtuch stellt der Club, die Rechnung auch.' : bett ? 'Tagesbetten gibt es nur mit Bettkarte. Die hat der Poolboy. Für Stammgäste.' : 'Ohne Handtuch keine Liege. Handtücher gibt es an der Handtuchausgabe.',
    knopf: club ? 'Liege mieten (900 Sats)' : bett ? 'Bettkarte hinlegen' : 'Handtuch drauf',
    text: club ? 'Frei. Im Strandclub kostet das.' : bett ? 'Ein Tagesbett mit Dach. Frei, was selten ist.' : platz === 'handtuch' ? 'Ein Fleck Sand. Noch gehört er niemandem.' : 'Frei. Noch.',
    meins: 'Deine. Das Handtuch liegt.', besetzt: 'Da liegt schon jemand.', reserviert: 'Da liegt schon ein Handtuch. Sonst niemand.',
    frei: { laune: 3, zaehle: 'liegen-reserviert' }, geschafftText: `Reserviert ${wo}. Die Hausordnung läuft mit.` }];
}

// ---------- Auf der Liege liegen ----------
// Ohne k: Steht hier ein Schirm? Mit k: Liegt die Liege gerade im Schatten eines offenen?
const schirmBei = (ort, platz, nr, k = null) => (k ? schatten(k, `${ort}:${platz}:${nr}`) : platz === 'tagesbett' || schirmSteht(`${ort}:${platz}:${nr}`));
// Woher der Schatten gerade kommt: 'schirm' (an dieser Liege offen), 'dach' (Baum, Segel, Tagesbett) oder ''
const schattig = (k, I) => { if (I.platz === 'tagesbett') return 'dach'; const sp = spots(I.ort, I.platz)[I.nr]; return sp ? schattenVon(k.l, sp[0], sp[1]) : ''; };
export function liegeInfo(key, k = null) {
  const [ort, platz, nr] = String(key || '').split(':'), pl = PLAETZE.find(p => p[0] === ort && p[1] === platz), sp = spots(ort, platz)[+nr];
  return pl && sp ? { ort, platz, nr: +nr, lage: pl[2], wo: pl[3], reihe: platz === 'liege' ? sp[2] || 0 : 0, schirm: schirmBei(ort, platz, +nr, k) } : null;
}
// Was das Liegen bringt, über die Grundwirkung der Aktivität hinaus: je Lage, Reihe, Tageszeit, Wetter, Schirm und Ereignis
export function ertrag(k, was) { // was: sonnen | schatten | doesen | lesen | gucken
  const p = P(k), jetzt = k.f?.merke || p.jetzt, I = liegeInfo(jetzt, k) || { lage: 'pool', reihe: 2, schirm: false, wo: '' }, m = k.l.min, w = k.l.wetter, e = {}, t = [];
  const plus = (g, n) => { e[g] = (e[g] || 0) + n; }, mittag = m >= 720 && m < 960, siesta = m >= 900 && m < 1020, abend = m >= 1110, hell = w.schoen && m >= 600 && m < 1110, imSchatten = schattig(k, I);
  const braet = k.f?.merke && k.schatten ? k.team.filter(p => !k.schatten(p)) : was === 'sonnen' || !imSchatten ? k.team : [], wen = { ...k, fuer: braet }; // zu dritt liegt jeder auf seiner eigenen Liege, der eine unterm Schirm, der andere nicht
  const ruhe = { spa: 10, garten: 7, bett: 7, strand: 5, sand: 3, pool: I.reihe === 1 ? 0 : I.reihe >= 3 ? 5 : 2, club: -4, kinder: -7 }[I.lage] ?? 0, vorn = I.reihe === 1 || I.lage === 'bett';
  const sonneAb = n => { if (hell && braet.length) wirke({ sonne: n }, wen); };
  if (was === 'sonnen') {
    sonneAb(mittag ? 32 : 22); plus('laune', vorn ? 4 : 1);
    if (I.lage === 'strand' || I.lage === 'sand') { sonneAb(4); plus('erholung', 4); t.push('Das Meer spiegelt. Es bräunt von zwei Seiten.'); }
    else if (mittag) t.push('Mittagssonne. Die Liege knistert.'); else if (vorn) t.push('Erste Reihe. Man liegt hier nicht, man zeigt sich.');
  } else if (was === 'schatten') {
    plus('erholung', mittag ? 10 : 5); plus('sonne', -4);
    t.push(w.regen ? 'Regen trommelt obendrauf. Darunter ist Urlaub.' : mittag ? 'Mittags ist Schatten das Einzige, was hier knapp ist.' : imSchatten === 'schirm' ? 'Im Schatten. Der Schirm knarrt zufrieden.' : 'Im Schatten. Nur die Zikaden arbeiten.');
    if (w.regen) plus('nass', 6);
  } else if (was === 'doesen') {
    plus('erholung', ruhe + (siesta ? 10 : 0));
    if (hell && braet.length) { sonneAb(mittag ? 24 : 12); tuchAbdruck(wen); t.push(`${braet.length < k.team.length ? `${braet.map(rufname).join(', ')}: ` : ''}In der Sonne eingeschlafen. Der Abdruck vom Handtuch bleibt die ganze Woche.`); }
    else t.push(ruhe < 0 ? (I.lage === 'kinder' ? 'Gedöst. Zwischen zwei Arschbomben.' : 'Gedöst. Der Bass vom Strandclub döst nicht mit.') : siesta ? 'Siesta. Die ganze Anlage atmet aus.' : ruhe >= 7 ? 'Tief geschlafen. Hier flüstern sogar die Vögel.' : 'Weggedöst.');
  } else if (was === 'lesen') {
    plus('laune', I.lage === 'spa' ? 6 : imSchatten ? 4 : 2);
    if (hell && mittag && braet.length) { plus('laune', -3); sonneAb(8); t.push('Die Seite blendet. Dreimal denselben Satz gelesen.'); }
    else t.push(I.lage === 'club' ? 'Gelesen. Also eine Seite. Dann kam der DJ.' : 'Zwölf Seiten. Für den Urlaub ist das ein Roman.');
  } else if (was === 'gucken') plus('laune', vorn ? 6 : 2);
  if (k.l.ereignisse.includes('gaeste-wassergymnastik') && (I.lage === 'pool' || I.lage === 'bett') && I.reihe <= 1) { plus('nass', 14); if (was === 'doesen') plus('erholung', -6); t.push('Die Wassergymnastik spritzt bis in die erste Reihe.'); }
  if (w.nachflut) { plus('nass', 10); plus('laune', -2); t.push('Die Auflage ist noch nass von der Flut.'); }
  if (abend && w.schoen && was !== 'doesen') { plus('laune', 4); t.push('Die Sonne geht hinter dem Flügel 3000 unter. Alle filmen es.'); }
  wirke(e, k);
  if (jetzt) p.lg[jetzt] = k.l.ms; // benutzt: die Hausordnung fängt von vorn an
  if (p.jetzt === jetzt) p.jetzt = '';
  sag(k, t[0]);
  if (was !== 'gucken') wirke({ zaehle: `liegen-${was}` }, k);
  return k;
}
const aufstehen = k => { P(k).jetzt = ''; };
const liegeAkt = (name, text, min, sek, wirkt, was, extra = {}) => ({ form: 'dauer', name, text, haltung: 'liegt', min, sek, wirkt, merke: k => P(k).jetzt, ende: k => ertrag(k, was), abbruch: aufstehen, ...extra });
// Leute beobachten: was es zu sehen gibt, hängt an Ort, Uhrzeit, Wetter und Ereignis. Je Mal eine neue Beobachtung fürs Album.
const B = 'liegen-beobachtet', beob = (id, name, wenn, sagt) => ({ name, wenn, wirkung: { sammle: { [B]: id }, sagt } });
export const BEOB = [
  beob('liegen-b-ballett', 'Handtuch-Ballett um sechs', { ort: 'kind:pool', zeit: ['05:30', '07:00'] }, 'Sechs Uhr. Handtücher fliegen auf die erste Reihe wie Tischdecken. Dann ist wieder Ruhe.'),
  beob('liegen-b-kontrolle', 'Die Kontrolle', { ereignis: 'liegen-kontrolle' }, 'Der Poolboy geht die Reihen ab. Wo niemand liegt, liegt gleich auch kein Handtuch mehr.'),
  beob('liegen-b-gymnastik', 'Wassergymnastik, trocken', { ereignis: 'gaeste-wassergymnastik', ort: 'kind:pool' }, 'Wassergymnastik von der Liege aus: die einzige Art, bei der man trocken bleibt.'),
  beob('liegen-b-flut', 'Treibende Liegen', { wetter: 'nachflut' }, 'Im Becken treiben drei Liegen. Auf einer liegt noch ein Handtuch. Reserviert ist reserviert.'),
  beob('liegen-b-regen', 'Er hat bezahlt', { wetter: 'regen' }, 'Regen. Ein Engländer bleibt liegen. Er hat bezahlt.'),
  beob('liegen-b-rot', 'Von Rosa nach Hummer', { ort: 'kind:pool', zeit: ['15:00', '18:30'], wetter: 'schoen' }, 'Reihe eins wechselt die Farbe. Von Rosa nach Hummer. Keiner dreht sich um.'),
  beob('liegen-b-moewe', 'Die Möwe prüft', { ort: 'tag:strand', zeit: ['10:30', '17:00'] }, 'Eine Möwe geht zu Fuß an den Liegen entlang und prüft die Teller. Systematisch.'),
  beob('liegen-b-verkauf', 'Dieselbe Sonnenbrille', { ort: 'tag:strand', zeit: ['11:00', '19:00'] }, 'Der Verkäufer verkauft dieselbe Sonnenbrille zum dritten Mal. An denselben Mann.'),
  beob('liegen-b-club', 'Gesehen werden', { ort: 'tag:strandclub' }, 'Im Strandclub liegt man nicht. Man wird gesehen, wie man liegt.'),
  beob('liegen-b-ruhe', 'Die Stille', { ort: 'zentropia-garten' }, 'Im Garten des Zentropia beobachtet man höchstens die Stille. Sie bewegt sich nicht.'),
  beob('liegen-b-kinder', 'Siebzehn Regeln', { ort: 'kinderpool-palace' }, 'Ein Kind erklärt einem anderen Kind die Regeln. Es gibt siebzehn. Sie ändern sich.'),
  beob('liegen-b-abend', 'Vierzig Handys', { zeit: ['18:30', '21:30'], wetter: 'schoen' }, 'Sonnenuntergang. Vierzig Handys gehen hoch, keiner guckt hin.'),
  beob('liegen-b-nacht', 'Die Katzen', { zeit: ['21:30', '00:30'] }, 'Nachts gehören die Liegen den Katzen. Jede hat ihre. Ohne Handtuch.'),
  beob('liegen-b-buch', 'Seite zwölf', { ort: 'kind:pool', zeit: ['10:30', '15:00'] }, 'Der Mann gegenüber liest seit drei Tagen Seite zwölf.'),
  beob('liegen-b-zentimeter', 'Zwei Zentimeter', { ort: 'kind:pool' }, 'Der Poolboy rückt eine Liege um zwei Zentimeter. Tritt zurück. Rückt sie zurück.'),
  beob('liegen-b-meer', 'Das Tretboot', { ort: 'tag:strand' }, 'Ein Tretboot fährt hinaus. Es kommt sehr langsam nirgends an.'),
];
function beobachte(k) {
  const neu = BEOB.find(b => gilt(b.wenn, k) && k.s.alben[B]?.[b.wirkung.sammle[B]] == null);
  ertrag(k, 'gucken');
  if (neu) wirke(neu.wirkung, k); else sag(k, 'Alles schon gesehen. Trotzdem hingeguckt.');
  wirke({ zaehle: 'liegen-gucken' }, k);
}

// ---------- Das Gespräch an der Liege ----------
function stand(k, ort, platz) {
  const nr = k.f?.nr;
  if (nr == null) return {};
  const st = platzStand(aktId(ort, platz), nr, k), key = `${ort}:${platz}:${nr}`;
  if (st.wer === 'ich') return { art: 'ich', key, bis: st.bis };
  if (st.wer === 'spieler') return { art: P(k).ol[key] === st.bis ? 'gerufen' : 'spieler', key, name: st.name, bis: st.bis };
  if (st.wer === 'figur' && st.nurDing) return { art: 'tuch', key, figur: st.figur };
  return { key };
}
const REIHE = ['', 'Erste Reihe', 'Zweite Reihe', 'Dritte Reihe'];
function meineText(k, ort, platz) {
  const st = stand(k, ort, platz), I = liegeInfo(st.key, k), rest = Math.round(frist(k) - (k.l.ms - (P(k).lg[st.key] ?? k.l.ms)) / MIN_MS);
  return [platz === 'tagesbett' ? 'Dein Tagesbett.' : `${platz === 'handtuch' ? 'Dein Platz im Sand' : `Deine Liege. ${REIHE[I.reihe] || (I.reihe ? `Reihe ${I.reihe}` : 'Einzeln')}`}, ${{ schirm: 'mit Schirm: Schatten', dach: 'im Schatten' }[schattig(k, I)] || schirmWort(k, st.key) || (sonnig(k.l) ? 'pralle Sonne' : 'ohne Schirm')}.`,
    `Reserviert bis ${hhmm(k.l.min + (st.bis - k.l.ms) / MIN_MS)}.`, `Hausordnung: ohne Gast wird in ${Math.max(0, rest)} Minuten abgeräumt.`, geklammert(k, st.key) && 'Geklammert: Engländer kommen da nicht ran, der Poolboy schon.'].filter(Boolean).join(' ');
}
// Die Liege-Aktivitäten und der Service gelten dort, wo man gerade liegt: Mit ort bricht Weggehen ab, mit platz legt sich jeder der Gruppe auf eine eigene
// Liege (nur wenn genug in der Nähe frei sind, sonst rücken sie auf der einen zusammen)
const LIEGEND = ['liegen-sonnen', 'liegen-schatten', 'liegen-doesen', 'liegen-lesen', 'liegen-gucken'];
const hinlegen = (ort, platz) => k => {
  const p = P(k), nr = k.f.nr, key = `${ort}:${platz}:${nr}`, l = spots(ort, platz), [x, y] = l[nr];
  p.jetzt = key; p.lg[key] = k.l.ms;
  const frei = l.filter((s, i) => Math.hypot(s[0] - x, s[1] - y) < 6 && (i === nr || (!istGemalt(ort, s, k) && !k.besetzt?.(ort, platz, i)))).length;
  const wo = { ort, platz: frei >= Math.min(3, k.team.length) ? platz : null };
  for (const id of LIEGEND) Object.assign(REG.aktivitaeten.get(id), wo);
  Object.assign(REG.karten.get('liegen-service'), wo);
};
const trocken = (ort, platz) => k => !k.l.wetter.regen || !!schattig(k, { ort, platz, nr: k.f.nr }) || schirmHaelt(k, `${ort}:${platz}:${k.f.nr}`);
function meine(ort, platz) {
  const los = hinlegen(ort, platz), sch = k => schattig(k, { ort, platz, nr: k.f.nr }), lieg = (text, akt, extra = {}) => ({ text, wirkung: los, tun: { aktivitaet: akt }, ...extra }), nass = { wenn: trocken(ort, platz), zeige: 'immer', sperre: 'Im Regen liegt nur, wer einen Schirm hat.', wirkung: k => { if (k.l.wetter.regen && !sch(k)) spannAuf(k, `${ort}:${platz}:${k.f.nr}`); los(k); } };
  return [
    lieg(k => (sch(k) === 'schirm' ? 'In die Sonne legen (Schirm zu)' : 'In die Sonne legen'), 'liegen-sonnen', { wenn: [{ wetter: 'schoen', zeit: ['07:00', '20:00'] }, k => sch(k) !== 'dach'], zeige: 'immer', sperre: 'Hier scheint gerade nichts hin. Liegen kannst du trotzdem.', wirkung: k => { if (sch(k) === 'schirm') sag(k, klappZu(k, `${ort}:${platz}:${k.f.nr}`)); los(k); } }),
    lieg(k => (sch(k) ? 'In den Schatten legen' : 'Schirm aufspannen, in den Schatten'), 'liegen-schatten', { wenn: k => !!sch(k) || schirmHaelt(k, `${ort}:${platz}:${k.f.nr}`), zeige: 'immer', sperre: 'Hier geht kein Schirm auf. Bei Sturm sind alle zugebunden, sonst sind die Liegen mit Schirm seit sechs weg.', wirkung: k => { if (!sch(k)) spannAuf(k, `${ort}:${platz}:${k.f.nr}`); los(k); } }),
    { text: 'Eincremen', wenn: { hat: 'zimmer-sonnencreme' }, kostet: { 'zimmer-sonnencreme': 1 } /* wie aus der Tasche */, zeige: 'immer', sperre: 'Keine Sonnencreme dabei. Im Shop gibt es welche.', sagt: cremeText, wirkung: cremen, weiter: 'meine', dauert: 3 },
    lieg('Dösen', 'liegen-doesen', nass), lieg('Lesen', 'liegen-lesen', nass), lieg('Leute beobachten', 'liegen-gucken'),
    { text: 'Liegenservice rufen', wirkung: k => { los(k); fuelleService(k, P(k).jetzt); }, tun: { karte: 'liegen-service' } },
    ...(CLUB[ort] ? [RECHNUNG(CLUB[ort])] : []),
    { text: 'Mit Krämers Klammer festmachen', wenn: k => { const key = `${ort}:${platz}:${k.f.nr}`; return hat(k.s, KLAMMER) > 0 && kostetTuch(key) && !geklammert(k, key); }, sagt: 'Klack. Edelstahl, nummeriert. Die Engländer haben es einmal versucht und sich dann eine andere Liege gesucht.', wirkung: k => { nimm(k.s, KLAMMER, 1); P(k).kl.push(`${ort}:${platz}:${k.f.nr}`); } },
    { text: 'Handtuch einpacken', sagt: 'Eingepackt. Die Liege ist frei, für ungefähr vier Sekunden.', wirkung: k => { const key = `${ort}:${platz}:${k.f.nr}`; gibFrei(aktId(ort, platz), k.f.nr, k); delete P(k).lg[key]; } },
    ...(platz === 'tagesbett' ? [] : [schirmKnopf]),
    // Über Nacht: Man wacht auf ihr auf, und sie bleibt bis zehn die eigene
    { text: 'Hier schlafen bis morgen', wenn: k => k.l.min >= 1290 && trocken(ort, platz)(k), wirkung: k => { const key = `${ort}:${platz}:${k.f.nr}`; uebernachte(k, platz === 'handtuch' ? 'strand' : 'liege', { ort, platz }, k => { const auf = k.l.ms + (TAG1 - k.l.min) * MIN_MS; k.s.plaetze[key] = auf + 270 * MIN_MS; P(k).lg[key] = auf; }); } },
  ];
}
// Fremdes Handtuch (nur das Ding einer Figur liegt da): das Handtuch ist für heute weg (derselbe Merker wie beim Einstecken im Rahmen)
const fremd = (k, ort, platz) => platzStand(aktId(ort, platz), k.f.nr, k).figur || null;
function nimmWeg(k, ort, platz, wie) {
  const f = fremd(k, ort, platz), kr = kreis(f);
  if (!f?.ablage) return;
  k.s.einmal[`ab:${f.ablage.id}`] = k.l.tag;
  const merk = m => ({ merkeBei: { [f.id]: m } });
  if (wie === 'tausch') wirke({ ...(kr && { ruf: { [kr]: -1 } }), ...merk({ getauscht: '+1' }), zaehle: 'liegen-getauscht', tagebuch: 'Zwei Handtücher getauscht. Erste Reihe gegen letzte. Noch hat es keiner gemerkt.' }, k);
  else if (wie === 'versteck') wirke({ ...merk({ versteckt: '+1' }), zaehle: ['liegen-versteckt', ...(kr === 'englaender' ? ['liegen-raeum-eng'] : kr === 'kraemer' ? ['liegen-raeum-kra'] : [])], tagebuch: 'Ein Handtuch liegt jetzt hinter der Hecke. Es sucht seinen Besitzer.' }, k);
  else { // gemeldet: der Poolboy räumt nach Hausordnung ab. Zweimal am Tag ist das Ordnungssinn, danach Petzen.
    const oft = (k.s.heute.n['liegen-gemeldet'] || 0) >= 2;
    wirke({ komm: ['poolboy'], ...merk({ gemeldet: '+1' }), zaehle: 'liegen-gemeldet', flag: { 'liegen-abt-poolboy': oft ? '-1' : '+1' }, tagebuch: 'Ein Handtuch ohne Gast gemeldet. Hausordnung, Paragraf vier.' }, k);
    if (oft) sag(k, 'Der Poolboy seufzt. Petzen ist auch Arbeit. Seine.');
  }
}
function gesehen(k, ort, platz, n) {
  const f = fremd(k, ort, platz), kr = kreis(f);
  wirke({ ...(kr && { ruf: { [kr]: -n } }), ...(f && { merkeBei: { [f.id]: { gesehen: '+1' } } }), zaehle: 'daneben', laune: -2 }, k);
}
function tuchText(k, ort, platz) {
  const f = fremd(k, ort, platz), a = f?.ablage, I = liegeInfo(`${ort}:${platz}:${k.f.nr}`);
  return `${a?.name || 'Ein Handtuch'}. Es liegt seit ${hhmm(a?.von ?? k.l.min)} hier${I?.reihe === 1 ? ', erste Reihe' : ''}. Vom Besitzer keine Spur.`;
}
const fremde = (ort, platz) => [
  { text: 'Wegräumen und die Liege nehmen', wenn: k => Object.entries(preis(ort, platz).kostet).every(([d, n]) => (d === 'sats' ? (k.env?.sats?.get?.() ?? 0) : hat(k.s, d)) >= n), zeige: 'immer', sperre: preis(ort, platz).pleite, wirkung: k => { const key = `${ort}:${platz}:${k.f.nr}`, r = verdraenge(aktId(ort, platz), k.f.nr, k); sag(k, r.ok ? r.sagt : r.grund); if (r.ok && r.gut) { P(k).lg[key] = k.l.ms; k.env?.online?.send?.(ART, { p: key, bis: k.s.plaetze[key] - (k.l.vor || 0) }); } } },
  { text: 'Mit einem Handtuch aus der letzten Reihe tauschen', chance: { basis: 0.8, zustand: { betrunken: -0.2, voll: -0.3 } },
    gut: { sagt: 'Getauscht. Dieses liegt jetzt ganz hinten, das von hinten bei dir in der Hand. Die Liege ist frei.', wirkung: k => nimmWeg(k, ort, platz, 'tausch') },
    schlecht: { sagt: 'Mitten im Tausch guckt jemand hoch. Beide Handtücher liegen wieder, wo sie lagen.', wirkung: k => gesehen(k, ort, platz, 2) }, dauert: 3 },
  { text: 'Handtuch verstecken', chance: { basis: 0.65, zustand: { betrunken: -0.2, voll: -0.3 } },
    gut: { sagt: 'Liegt jetzt hinter der Hecke. Die Liege ist frei. Heute Nacht wird jemand suchen.', wirkung: k => nimmWeg(k, ort, platz, 'versteck') },
    schlecht: { sagt: 'Die Hecke raschelt lauter als gedacht. Jemand hat es gesehen.', wirkung: k => gesehen(k, ort, platz, 3) }, dauert: 3 },
  { text: 'Dem Poolboy melden (Hausordnung)', wenn: k => k.l.min - (fremd(k, ort, platz)?.ablage?.von ?? k.l.min) >= FRIST_FREMD, zeige: 'immer', sperre: 'Liegt noch keine zwei Stunden da. Hausordnung, Paragraf vier.',
    chance: { basis: 0.7, ruf: { personal: 0.01 } },
    gut: { sagt: 'Der Poolboy nickt, nimmt das Handtuch und sagt nichts. Die Liege ist frei.', wirkung: k => nimmWeg(k, ort, platz, 'meldung') },
    schlecht: { sagt: 'Der Poolboy räumt ab. Der halbe Pool sieht zu, wer gepetzt hat.', wirkung: k => { gesehen(k, ort, platz, 2); nimmWeg(k, ort, platz, 'meldung'); } }, dauert: 5 },
  { text: 'Einstecken', wenn: k => !!fremd(k, ort, platz)?.ablage?.nimm, wirkung: k => { const f = fremd(k, ort, platz), a = f.ablage, alt = k.f; k.s.einmal[`ab:${a.id}`] = k.l.tag; k.f = f; wirke(a.nimm.wirkung, k); k.f = alt; sag(k, typeof a.nimm.sagt === 'string' ? a.nimm.sagt : 'Eingesteckt.'); } },
  { text: 'Liegen lassen' },
];
// Die Liege des anderen Spielers: freigeben („Liege frei!“), wegnehmen, Handtuch danebenlegen. Jede Tat geht als Nachricht an ihn.
const nachbar = (k, ort, platz) => { const l = spots(ort, platz), a = l[k.f.nr]; let best = -1, bd = 3; l.forEach((p, i) => { const d = Math.hypot(p[0] - a[0], p[1] - a[1]); if (i !== k.f.nr && d < bd && !platzStand(aktId(ort, platz), i, k).wer) { bd = d; best = i; } }); return best; };
function tat(k, ort, platz, was) {
  const key = `${ort}:${platz}:${k.f.nr}`, st = stand(k, ort, platz), p = P(k), bis = k.l.ms + DAUER * MIN_MS, echt = bis - (k.l.vor || 0), sende = d => k.env?.online?.send?.(ART, d), wer = st.name || 'der andere';
  const nehme = key2 => { k.s.plaetze[key2] = bis; p.lg[key2] = k.l.ms; };
  if (was === 'frei') { sende({ p: key, tat: 'frei' }); p.ol[key] = st.bis; wirke({ laune: 2, zaehle: 'liegen-freigerufen', tagebuch: `„Liege frei!“ gerufen. Das Handtuch von ${wer} ist unterwegs zur Handtuchausgabe.` }, k); }
  else if (was === 'weg') { sende({ p: key, tat: 'weg', bis: echt }); nehme(key); wirke({ laune: 3, zaehle: 'liegen-weggenommen', tagebuch: `Die Liege von ${wer} genommen. Sein Handtuch liegt jetzt an der Ausgabe, deins auf der Liege.` }, k); }
  else if (was === 'selbst') { sende({ p: key, bis: echt }); delete p.ol[key]; nehme(key); }
  else { const j = nachbar(k, ort, platz), nb = `${ort}:${platz}:${j}`; sende({ p: key, tat: 'neben', n: nb, bis: echt }); nehme(nb); wirke({ laune: 4, zustand: { 'liegen-nachbar': DAUER }, zaehle: 'liegen-daneben', tagebuch: `Das Handtuch neben das von ${wer} gelegt. Nachbarn.` }, k); }
}
const preis = (ort, platz) => platzAkt(PLAETZE.find(p => p[0] === ort && p[1] === platz))[1];
function spieler(ort, platz) {
  const A = preis(ort, platz), zahl = { kostet: A.kostet, pleite: A.pleite, zeige: 'immer' };
  return [
    { text: '„Liege frei!“ rufen', sagt: 'Liege frei! Das Handtuch wandert zur Handtuchausgabe. Der andere erfährt es. Mit deinem Namen.', wirkung: k => tat(k, ort, platz, 'frei') },
    { text: 'Wegnehmen und selbst hinlegen', ...zahl, sagt: 'Seins runter, deins drauf. Er bekommt Bescheid.', wirkung: k => tat(k, ort, platz, 'weg') },
    { text: 'Handtuch danebenlegen', ...zahl, wenn: k => nachbar(k, ort, platz) >= 0, sperre: 'Daneben ist nichts frei.', sagt: 'Deins liegt jetzt daneben. Er bekommt Bescheid. Diesmal einen netten.', wirkung: k => tat(k, ort, platz, 'neben') },
    { text: 'Liegen lassen' },
  ];
}
function menuePunkt([ort, platz]) {
  const st = k => stand(k, ort, platz).art, A = preis(ort, platz);
  return { id: `liegen-m-${platz}-${kurz(ort)}`, ort, platz, jede: true, name: `${NAME[platz]} mit Handtuch`, ohneZeichen: true, klein: true, wenn: k => !!st(k), rede: [
    { wenn: k => st(k) === 'ich' && k.l.wetter.flut, sagt: 'Deine Liege treibt. Das Handtuch auch. Hausordnung, höhere Gewalt.', wahl: [meine(ort, platz).find(o => o.text === 'Handtuch einpacken'), { text: 'Treiben lassen' }] },
    { id: 'meine', wenn: k => st(k) === 'ich', sagt: k => meineText(k, ort, platz), wahl: meine(ort, platz) },
    ...(platz === 'tagesbett' ? [] : [schirmRede(ort, platz)]), ...(CLUB[ort] ? rechnungRede(CLUB[ort]) : []),
    { wenn: k => st(k) === 'gerufen', sagt: k => `Du hast „Liege frei!“ gerufen. Das Handtuch von ${stand(k, ort, platz).name || 'dem anderen'} ist unterwegs zur Ausgabe.`, wahl: [
      { text: 'Jetzt selbst nehmen', kostet: A.kostet, pleite: A.pleite, zeige: 'immer', sagt: 'Deins liegt. Schneller als er zurück ist.', wirkung: k => tat(k, ort, platz, 'selbst') }, { text: 'Frei lassen' }] },
    { wenn: k => st(k) === 'spieler', sagt: k => `Auf der Liege liegt das Handtuch von ${stand(k, ort, platz).name || 'dem anderen'}. Sonst niemand.`, wahl: spieler(ort, platz) },
    { wenn: k => st(k) === 'tuch', sagt: k => tuchText(k, ort, platz), wahl: fremde(ort, platz) },
  ] };
}
// „Leider reserviert“: Wer beim Personal unbeliebt ist, findet auf den freien Liegen der ersten Reihe ein Schild
const schildPunkt = ort => ({ id: `liegen-schild-${ort}`, ort, platz: 'liege', jede: true, name: 'Schild „Reserviert“', bild: 'ibiza-welt/liegen/schild', ohneZeichen: true, klein: true,
  wenn: k => rufStufe(k) < 0 && spots(ort, 'liege')[k.f.nr]?.[2] === 1 && k.s.einmal['liegen-schild'] !== k.l.tag && !platzStand(aktId(ort, 'liege'), k.f.nr, k).wer,
  rede: [{ sagt: 'Auf der Liege steht ein Schild: „Reserviert“. Gestern stand es noch nicht da. Gestern warst du auch noch nicht unbeliebt.', wahl: [
    { text: 'Dem Poolboy 200 Sats zustecken', kostet: { sats: 200 }, pleite: 'So viel ist nicht in der Börse.', zeige: 'immer', sagt: 'Das Schild war ein Versehen. Alle Schilder waren ein Versehen.', wirkung: { einmal: 'liegen-schild', flag: { 'liegen-abt-poolboy': '+2', 'liegen-funk': '+1' } } },
    { text: 'Schild umdrehen', chance: { basis: 0.45, zustand: { betrunken: -0.2 } }, gut: { sagt: 'Auf der Rückseite hat jemand mit Kugelschreiber „meinetwegen“ geschrieben. Das gilt.', wirkung: { einmal: 'liegen-schild' } }, schlecht: { sagt: 'Der Poolboy dreht es wieder um. Langsam. Mit Blickkontakt.', wirkung: { zaehle: 'daneben', laune: -3 } } },
    { text: 'Zweite Reihe ist auch schön' }] }] });

// ---------- Handtuchausgabe ----------
const grenze = k => 1 + (rufStufe(k) >= 1) + (rufStufe(k) >= 2);
const draussen = k => eigene(k).filter(([key]) => kostetTuch(key)).length;
function kontrollText(k) {
  const z = ereignisZeiten(REG.ereignisse.get('liegen-kontrolle'), k.l.tag).find(q => q.bis > k.l.min);
  return z ? `Heute um ${hhmm(z.von)}. Wo dann keiner liegt, liegt danach auch kein Handtuch mehr. Von mir haben Sie das nicht.` : 'Heute keine mehr. Von mir haben Sie das nicht.';
}
const abholen = k => { const n = fl(k, 'liegen-abgabe'), d = gib(k.s, 'handtuch', n); delete k.s.flags['liegen-abgabe']; sag(k, d < n ? 'Mehr als drei Handtücher trägt hier keiner. Der Rest bleibt im Wagen.' : ''); };
const AUSGABE = [
  { wenn: { flag: 'liegen-abgabe' }, sagt: k => `Im Wagen ${fl(k, 'liegen-abgabe') > 1 ? `liegen ${fl(k, 'liegen-abgabe')} Handtücher` : 'liegt ein Handtuch'} mit deiner Zimmernummer. Abgeräumt. Der Zettel daran sagt, von wem.`, wahl: [
    { text: 'Abholen', wenn: { ohne: ['liegen-ruf-unbeliebt', 'liegen-ruf-verrufen'] }, sagt: 'Bitte. Und diesmal drauf liegen bleiben.', wirkung: abholen },
    { text: 'Abholen (Pfand 200 Sats)', wenn: { zustand: ['liegen-ruf-unbeliebt', 'liegen-ruf-verrufen'] }, kostet: { sats: 200 }, pleite: 'Ohne Pfand kein Handtuch. Neuerdings.', zeige: 'immer', sagt: 'Das Pfand ist neu. Nur für Sie.', wirkung: abholen },
    { text: 'Später' }] },
  { id: 'ausgabe', sagt: k => ['Handtuchausgabe. Für Sie dauert alles etwas länger. Das ist keine Absicht. Doch.', 'Handtuchausgabe. Die Formulare sind heute leider aus. Die Handtücher fast.', 'Handtuchausgabe. Eins pro Zimmer, steht hier.', 'Handtuchausgabe. Für Sie schaue ich mal, was hinten liegt.', 'Ah, Zimmer 3102. Die guten Handtücher liegen unten.', 'Zimmer 3102! Ich habe Ihnen eins zurückgelegt. Das flauschige.'][rufStufe(k) + 2], wahl: [
    { text: 'Ein Handtuch, bitte', wenn: k => hat(k.s, 'handtuch') + draussen(k) < grenze(k), zeige: 'immer', sperre: 'Eins pro Zimmer. Ein zweites gibt es für Gäste, die man hier gern sieht.', sagt: 'Frisch. Riecht nach Chlor und Hoffnung.', wirkung: { gib: { handtuch: 1 }, zaehle: 'liegen-ausgabe' } },
    { text: 'Noch eins, unter der Hand (300 Sats)', wenn: k => hat(k.s, 'handtuch') < 3, kostet: { sats: 300 }, pleite: 'Unter der Hand kostet. Auch hier.', sagt: 'Der Stapel ist heute irgendwie höher. Bitte.', wirkung: { gib: { handtuch: 1 }, flag: { 'liegen-abt-poolboy': '+2', 'liegen-funk': '+1' } } },
    { text: 'Bettkarte fürs Tagesbett', wenn: k => (rufStufe(k) >= 2 || fl(k, 'liegen-abt-poolboy') >= 8) && !hat(k.s, 'liegen-bettkarte'), zeige: 'immer', sperre: 'Tagesbetten sind reserviert. Für Stammgäste. Und für Leute, die der Poolboy mag.', sagt: 'Die Bettkarte. Nicht knicken, nicht verleihen, nicht den Engländern zeigen.', wirkung: { gib: { 'liegen-bettkarte': 1 }, sammle: { 'liegen-haus': 'liegen-post-bettkarte' } } },
    { text: 'Wann ist heute Kontrolle?', wenn: { zustand: ['liegen-ruf-gern', 'liegen-ruf-stamm', 'liegen-ruf-liebling'] }, zeige: 'immer', sperre: 'Darüber spricht man hier nicht mit jedem.', sagt: kontrollText },
    { text: 'Vorn noch etwas frei?', wenn: k => rufStufe(k) >= 2 && k.s.einmal['liegen-gefallen-poolboy'] !== k.l.tag && hat(k.s, 'handtuch') > 0, zeige: 'immer', sperre: 'Vorn ist voll. Für Stammgäste mit Handtuch ist vorn nie voll. Einmal am Tag.', wirkung: k => { wirke({ einmal: 'liegen-gefallen-poolboy' }, k); vorn(k); } },
    { text: 'Beim Liegenrücken helfen', wenn: { zeit: ['18:00', '21:00'], einmal: 'liegen-ruecken' }, zeige: 'immer', sperre: 'Liegen werden abends gerückt. Einmal. Das reicht dem Poolboy.', tun: { aktivitaet: 'liegen-ruecken' } },
    { text: 'Danke, nichts' }] },
];
const ausgabe = p => ({ name: 'Handtuchausgabe', zeichen: 'tuch', rede: AUSGABE, ...p });

// Bessere Plätze für Leute, die der Poolboy mag: die nächste freie Liege in der ersten Reihe, ohne Suchen und ohne Handtuch-Krieg
export function vorn(k) {
  const nah = LIEGEN_ORTE.find(o => k.orte.has(o) && spots(o, 'liege').some(s => s[2] === 1)), ort = nah || 'pool-palace', id = aktId(ort, 'liege');
  const i = hat(k.s, 'handtuch') ? spots(ort, 'liege').findIndex((s, j) => s[2] === 1 && !platzStand(id, j, k).wer) : -1;
  if (i < 0) { sag(k, 'Vorn ist wirklich voll. Oder dein Handtuch fehlt. Er hebt die Schultern.'); return false; }
  const key = `${ort}:liege:${i}`, bis = k.l.ms + DAUER * MIN_MS;
  nimm(k.s, 'handtuch', 1); k.s.plaetze[key] = bis; P(k).lg[key] = k.l.ms;
  k.env?.online?.send?.(ART, { p: key, bis: bis - (k.l.vor || 0) });
  const text = `Der Poolboy legt dein Handtuch in die erste Reihe ${liegeInfo(key).wo}. Keiner sagt etwas. Alle gucken.`;
  sag(k, text); wirke({ zaehle: 'liegen-reserviert', laune: 5, sammle: { 'liegen-haus': 'liegen-post-reihe' }, tagebuch: text }, k);
  return true;
}

// ---------- Liegenservice: eigene Karte, dazu die Karte der nächsten Bar (Paket gastro) ----------
const posten = (id, name, text, wirkung, sagt, x = {}) => ({ id: `liegen-s-${id}`, name, text, wirkung, sagt, ...x });
const SERVICE = [
  posten('wasser', 'Wasser, kalt', 'Mit Gurke. Die Gurke zählt als Salat.', { kater: -10, laune: 2, erholung: 2 }, 'Kalt. Der Kopf bedankt sich.'),
  posten('eiskaffee', 'Eiskaffee', 'Mehr Eis als Kaffee.', { kater: -14, laune: 5, satt: 4 }, 'Der Strohhalm biegt sich schon.'),
  posten('spiess', 'Obstspieß', 'Melone, Ananas, eine Kirsche, die gewinnt.', { satt: 9, laune: 4 }, 'Im Liegen gegessen. Drei Flecken, alle verschieden.'),
  posten('sandwich', 'Club-Sandwich', 'Vier Etagen. Ein Zahnstocher hält alles zusammen.', { satt: 28, laune: 5 }, 'Die unterste Etage gehört jetzt der Liege.'),
  posten('dose', 'Dosenbier, im Eimer', 'Für den Handtuch-Frieden. Oder für dich.', { gib: { dosenbier: 1 } }, 'Eisgekühlt. Für ungefähr vier Minuten.'),
  posten('tuch', 'Kaltes Tuch', 'Auf die Stirn. Riecht nach Minze.', { sonne: -10, erholung: 6 }, 'Zisch. Das war die Stirn.'),
  posten('frisch', 'Handtuch wenden lassen', 'Der Poolboy dreht dich um. Also das Handtuch.', { laune: 8, erholung: 5, tagebuch: 'Wenden lassen. Beide Seiten gleich.' }, 'Von beiden Seiten gleich. Wie ein Steak.', { wenn: { zustand: ['liegen-ruf-stamm', 'liegen-ruf-liebling'] }, sperre: 'Das macht er nur für Stammgäste.' }),
];
const EIGENE = SERVICE.length;
export function fuelleService(k, key) {
  SERVICE.length = EIGENE;
  const ort = String(key).split(':')[0], raum = CLUB[ort], mitte = o => { const r = ORTE[o].rect; return [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]; }, m = ORTE[ort] ? mitte(ort) : [0, 0];
  const bars = [...REG.karten.values()].filter(K => K.paket !== 'liegen' && ORTE[K.ort] && K.art === 'bar' && zugang(K.ort, k).ok && (raum ? K.ort === raum || ORTE[K.ort].teil === raum : ORTE[K.ort].map === 'out'));
  const weit = K => { const [x, y] = mitte(K.ort); return Math.hypot(x - m[0], y - m[1]); }, K = bars.sort((a, b) => weit(a) - weit(b))[0];
  Object.assign(REG.karten.get('liegen-service'), { faktor: K?.faktor, zettel: K?.zettel }); // Preisniveau und Zettel wie an der Bar, von der es kommt
  for (const q of K?.posten || []) SERVICE.push({ ...q, id: `liegen-von-${q.id}`, text: `${q.text || ''} (${K.name})`.trim(), ...(q.preis == null && q.euro == null && !q.kostet && !K.ai && { preis: K.preis ?? 0 }), ...(!q.band && K.band && { band: K.band }), dauert: verzehr(K.id, q.id), // so lange wie an der Bar
    wirkung: [{ wirkung: q.wirkung }, ...(K.sammlung && !q.ohneEintrag ? [{ wirkung: { sammle: { [K.sammlung]: q.id } } }] : []), { wirkung: { zaehle: 'art:bar' } }] }); // zählt für die Cocktailkarte, als hätte man an der Bar gesessen
  return K || null;
}

// ---------- Handtücher im Bild: je Zustand ein anderes ----------
const tuchPunkte = ([ort, platz]) => {
  const key = k => `${ort}:${platz}:${k.f.nr}`, mein = k => k.s.plaetze[key(k)] > k.l.ms, rest = k => frist(k) - (k.l.ms - (P(k).lg[key(k)] ?? k.l.ms)) / MIN_MS;
  const andere = k => { const f = k.env?.online?.fach?.(ART)?.[key(k)]; return !!f && f.bis + (k.l.vor || 0) > k.l.ms && f.id !== k.env.online.ich?.() && !mein(k); }, frei = k => P(k).ol[key(k)] > k.l.ms;
  const T = [['meins', k => mein(k) && rest(k) >= 20 && rufStufe(k) < 2 && !k.l.wetter.nass], ['flausch', k => mein(k) && rest(k) >= 20 && rufStufe(k) >= 2 && !k.l.wetter.nass], ['nass', k => mein(k) && rest(k) >= 20 && !!k.l.wetter.nass],
    ['frist', k => mein(k) && rest(k) < 20], ['spieler', k => andere(k) && !frei(k)], ['frei', k => andere(k) && frei(k)]];
  return T.map(([art, wenn]) => ({ id: `liegen-t-${art}-${platz}-${kurz(ort)}`, ort, platz, jede: true, passiv: true, bild: `ibiza-welt/liegen/tuch-${art}`, name: 'Handtuch', wenn }));
};

// ---------- Hausordnung, Rache, Post vom anderen Spieler (jede Urlaubsminute) ----------
function raeumeAb(k, key, text) {
  const [ort, platz, nr] = key.split(':'), p = P(k), I = liegeInfo(key);
  if (!gibFrei(aktId(ort, platz), +nr, k)) return false;
  delete p.lg[key];
  if (kostetTuch(key) && nimm(k.s, 'handtuch', 1)) flPlus(k, 'liegen-abgabe', 1); // das Handtuch wartet an der Ausgabe
  sag(k, text(I)); buch(k, text(I));
  return true;
}
export function minute(k) {
  const p = P(k), jetzt = k.l.ms, meineKeys = eigene(k).map(([key]) => key);
  for (const key of Object.keys(p.lg)) if (!meineKeys.includes(key)) delete p.lg[key];
  p.kl = p.kl.filter(key => { const mein = meineKeys.includes(key); if (!mein) gib(k.s, KLAMMER, 1); return mein; }); // Liege weg: Die Klammer steckt man wieder ein
  if (p.jetzt && !k.orte.has(p.jetzt.split(':')[0])) p.jetzt = ''; // aufgestanden und weggegangen
  for (const key of Object.keys(p.ol)) if (!(p.ol[key] > jetzt)) delete p.ol[key];
  for (const key of meineKeys) {
    const ort = key.split(':')[0];
    if (belegt(k, key)) k.s.plaetze[key] = Math.max(k.s.plaetze[key], jetzt + 60 * MIN_MS); // wer darauf liegt, dem läuft die Reservierung nicht ab
    if (p.lg[key] == null || k.orte.has(ort) ) { p.lg[key] = jetzt; continue; } // Gast in der Nähe: die Frist fängt von vorn an
    if ((jetzt - p.lg[key]) / MIN_MS >= frist(k)) { raeumeAb(k, key, I => `Hausordnung: Dein Handtuch ${I.wo} lag zu lange ohne Gast. Abgeräumt. Abzuholen an der Handtuchausgabe.`); wirke({ zaehle: 'liegen-abgeraeumt' }, k); }
  }
  // Liegen am großen Pool sind umkämpft: Wer weggeht, verliert seine irgendwann zwischen zehn und halb sechs an die Engländer, je schlechter der
  // Ruf bei ihnen, desto eher (höchstens einmal am Tag, nie bei Freunden). Das Handtuch hat dann der Engländer: Gespräch „geklaut“ im Paket gaeste.
  const ruf = k.s.ruf.englaender || 0;
  if (ruf < 6 && k.l.wetter.schoen && k.l.min >= 600 && k.l.min < 1050 && k.s.einmal['liegen-geschnappt'] !== k.l.tag && k.rng() < (ruf <= -4 ? 0.08 : 0.03) * (k.s.flags['missionen-pool-koenig'] ? 0.4 : 1) /* wer den Liegen-Krieg gewonnen hat, wird seltener beklaut */) {
    const key = eigene(k).map(([x]) => x).find(x => /^pool-(palace|white-island):liege:/.test(x) && !geklammert(k, x) && !k.orte.has(x.split(':')[0]) && (jetzt - (p.lg[x] ?? jetzt)) / MIN_MS >= (ruf <= -4 ? 5 : 20)), I = key && liegeInfo(key);
    if (I && gibFrei(aktId(I.ort, I.platz), I.nr, k)) {
      delete p.lg[key]; if (kostetTuch(key)) nimm(k.s, 'handtuch', 1);
      sag(k, `Vom Pool hört man jemanden „Lovely!“ rufen. Es kommt von deiner Liege ${I.wo}.`);
      wirke({ einmal: 'liegen-geschnappt', zaehle: 'liegen-geschnappt', laune: -4, merkeBei: { 'gaeste-englaender': { klau: 1 } }, tagebuch: 'Die Engländer haben uns die Liege weggenommen. Mit unserem Handtuch drauf.' }, k);
    }
  }
  // Rache der Engländer am Morgen danach: Das erste Handtuch der Gruppe an einem Pool, auf dem keiner liegt, fliegt ins Becken
  if (k.s.flags['liegen-rache'] && k.l.min < 780) {
    const key = eigene(k).map(([x]) => x).find(x => kostetTuch(x) && !geklammert(k, x) && ['pool', 'kinder'].includes(liegeInfo(x)?.lage) && !belegt(k, x) && (jetzt - (p.lg[x] ?? jetzt)) / MIN_MS >= 3);
    const I = key && liegeInfo(key);
    if (I && raeumeAb(k, key, () => 'Platsch. Dein Handtuch schwimmt im Becken. Auf deiner Liege steht eine Dose. Leer. Die Engländer grüßen.')) {
      delete k.s.flags['liegen-rache'];
      wirke({ laune: -5, zaehle: 'liegen-rache', effekt: [{ art: 'spritzt', ort: I.ort, platz: I.platz, i: I.nr, n: 20 }, { art: 'ruft', ort: I.ort, platz: I.platz, i: I.nr, text: 'Platsch.' }] }, k);
    }
  }
  // Post vom anderen Spieler: was er mit meinen Liegen gemacht hat
  const on = k.env?.online, ich = on?.ich?.(), f = ich ? on.fach?.(ART) : null;
  for (const n of notizen(f, ich, p.post)) {
    p.post = n.t;
    if (n.t < jetzt - (k.l.vor || 0) - 6 * 3600_000) continue; // alte Post: die Liege wäre längst abgelaufen
    const I = liegeInfo(n.p), wer = n.name || 'Der andere', wo = I?.wo || 'am Pool';
    if (n.tat === 'neben') { wirke({ laune: 4, zustand: { 'liegen-nachbar': DAUER }, tagebuch: `${wer} hat sein Handtuch ${wo} neben deins gelegt.`, sagt: `${wer} liegt jetzt neben dir ${wo}.` }, k); continue; }
    if (k.s.plaetze[n.p] > jetzt) { delete k.s.plaetze[n.p]; delete p.lg[n.p]; if (kostetTuch(n.p)) flPlus(k, 'liegen-abgabe', 1); }
    const text = n.tat === 'weg' ? `${wer} hat deine Liege ${wo} genommen. Dein Handtuch liegt an der Handtuchausgabe.` : `„Liege frei!“ ${wer} hat dein Handtuch ${wo} abgeräumt. Es liegt an der Handtuchausgabe.`;
    wirke({ laune: n.tat === 'weg' ? -6 : -4, zaehle: 'liegen-verloren', tagebuch: text, sagt: text }, k);
  }
}
// Liegenkontrolle (Ereignis): Wo die Gruppe gerade ist, räumt der Poolboy ab, was länger als die Frist ohne Gast liegt, auch bei Fremden
function kontrolle(k) {
  const ort = LIEGEN_ORTE.find(o => k.orte.has(o));
  if (!ort) return;
  let n = 0;
  for (const platz of ['liege', 'tagesbett', 'handtuch']) spots(ort, platz).forEach((sp, i) => { const b = k.besetzt?.(ort, platz, i); if (b?.nurDing && b.ablage && k.l.min - b.ablage.von >= FRIST_FREMD) { k.s.einmal[`ab:${b.ablage.id}`] = k.l.tag; n++; } });
  wirke({ komm: ['poolboy'], tagebuch: n ? `Liegenkontrolle: ${n} Handtücher ohne Gast abgeräumt. Der Poolboy trägt sie wie Beweisstücke.` : 'Liegenkontrolle. Diesmal lag auf jedem Handtuch jemand. Oder es lag noch nicht lange genug.', zaehle: 'liegen-kontrolle' }, k);
  sag(k, n ? `Der Poolboy räumt ${n} Handtücher ab. Hausordnung.` : '');
}
export function ortBetreten(k, ort) {
  if (!LIEGEN_ORTE.includes(ort) || !k.s.flags['liegen-rache-kra']) return;
  delete k.s.flags['liegen-rache-kra'];
  flPlus(k, 'liegen-funk', -2);
  sag(k, 'Maita hat an der Rezeption erwähnt, wer gestern an ihren Liegen war. Beiläufig. Dreimal.'); buch(k, 'Maita hat sich über die Liegen beschwert. An der Rezeption kennt man jetzt die Zimmernummer.');
}

// ---------- Daten für das Paket ----------
export const liegen = {
  dinge: { 'liegen-bettkarte': { name: 'Bettkarte', text: 'Fürs Tagesbett. Gibt es nur vom Poolboy, und nur für Leute, die er mag.', stapel: 1, bild: 'ibiza-welt/liegen/bettkarte' } },
  karten: { 'liegen-service': { name: 'Liegenservice', text: 'Hand heben reicht. Meistens.', ai: true, warte: 4, ruf: 'personal', art: 'service', bringt: ['kellner', 'poolboy'], haltung: 'liegt', warteText: 'Jemand hat dich gesehen. Er tut noch so, als nicht.', posten: SERVICE } },
  aktivitaeten: {
    ...Object.fromEntries(PLAETZE.map(platzAkt)),
    'liegen-sonnen': liegeAkt('Sonnen', 'Liegen. In der Sonne. Mehr nicht.', 60, 7, { erholung: 20, laune: 4 }, 'sonnen', { knopf: 'Hinlegen' }),
    'liegen-schatten': liegeAkt('Im Schatten liegen', 'Schatten von Kopf bis Knöchel. Die Welt hat Pause.', 60, 7, { erholung: 26, laune: 3 }, 'schatten'),
    'liegen-doesen': liegeAkt('Dösen', 'Augen zu. Nur kurz.', 90, 9, { erholung: 32, satt: -2 }, 'doesen', { ende: k => { ertrag(k, 'doesen'); wirke({ effekt: { art: 'steigt', was: 'z', gruppe: true } }, k); } }),
    'liegen-lesen': liegeAkt('Lesen', 'Das Buch vom Flughafen. Seite eins.', 45, 6, { erholung: 14, laune: 8 }, 'lesen'),
    'liegen-gucken': liegeAkt('Leute beobachten', 'Sonnenbrille auf. Niemand merkt, wohin du guckst.', 30, 5, { erholung: 6, laune: 6 }, 'gucken', { ende: beobachte }),
    'liegen-ruecken': { form: 'dauer', name: 'Liegen rücken', text: 'Jede Liege zurück in die Reihe. Der Poolboy misst nach.', min: 30, sek: 8, wirkt: { erholung: -8, satt: -4 },
      ende: { einmal: 'liegen-ruecken', flag: { 'liegen-abt-poolboy': '+3', 'liegen-funk': '+2' }, zaehle: 'nett', laune: 3, tagebuch: 'Dem Poolboy beim Liegenrücken geholfen. Er hat genickt. Das ist bei ihm viel.' } },
  },
  zustaende: {
    'liegen-nachbar': { name: 'Liegt neben dem anderen', art: 'gut', wirkt: { laune: 3 } },
  },
  punkte: [
    ...PLAETZE.map(menuePunkt),
    ...PLAETZE.filter(p => p[1] !== 'tagesbett').map(nachbarPunkt),
    ...PLAETZE.flatMap(tuchPunkte),
    ...PLAETZE.filter(p => p[1] === 'liege' && ['pool', 'kinder', 'strand'].includes(p[2]) && spots(p[0], 'liege').some(s => s[2] === 1)).map(p => schildPunkt(p[0])),
    ausgabe({ id: 'liegen-ausgabe-palace', karte: 'out', at: [54, 116], bild: 'ibiza-welt/liegen/wagen' }),
    ausgabe({ id: 'liegen-ausgabe-island', karte: 'out', at: [172, 133], bild: 'ibiza-welt/liegen/wagen' }),
    ausgabe({ id: 'liegen-ausgabe-strand', karte: 'out', at: [28, 178], bild: 'ibiza-welt/liegen/wagen' }),
    ausgabe({ id: 'liegen-ausgabe-spa', ort: 'spa.empfang', platz: 'regal', was: 'products', name: 'Handtuchregal' }),
    { id: 'liegen-waescheregal', ort: 'personal.waescherei', platz: 'regal', was: 'towels', name: 'Regal mit frischen Handtüchern', zeichen: 'tuch', rede: [{ sagt: 'Frische Handtücher bis unter die Decke. Hier kommen sie her. Hier zählt auch jemand.', wahl: [
      { text: 'Eins mitnehmen', wenn: k => hat(k.s, 'handtuch') < 3, zeige: 'immer', sperre: 'Mehr als drei trägst du nicht.', chance: { basis: 0.55, traegt: { kittel: 0.3 }, ruf: { personal: 0.01 }, zustand: { betrunken: -0.2 } },
        gut: { sagt: 'Noch warm von der Mangel. Niemand hat hochgeschaut.', wirkung: { gib: { handtuch: 1 }, zaehle: 'liegen-waesche' } },
        schlecht: { sagt: 'Die Wäscherei zählt nach. Immer. Das Handtuch bleibt hier, dein Name auf einem Zettel.', wirkung: { zaehle: 'daneben', flag: { 'liegen-abt-putzkolonne': '-2' }, laune: -2 } } },
      { text: 'Nur riechen', sagt: 'Riecht nach Urlaub, bevor ihn jemand benutzt hat.', wirkung: { laune: 1 } }] }] },
  ],
  sammlungen: {
    [B]: { name: 'Von der Liege aus', text: 'Was man sieht, wenn man nur hinguckt.', eintraege: BEOB.map(b => ({ id: b.wirkung.sammle[B], name: b.name, text: b.wirkung.sagt, hinweis: 'Leute beobachten. Woanders. Oder später.' })),
      belohnung: [{ ab: 5, text: 'Fünf Beobachtungen', wirkung: { sats: 600, laune: 5 } }, { ab: 10, text: 'Zehn Beobachtungen', wirkung: { sats: 1000, ruf: { personal: 2 } } }, { alle: true, text: 'Alles gesehen', wirkung: { sats: 2000 } }] },
  },
  ereignisse: [{ id: 'liegen-kontrolle', name: 'Liegenkontrolle', text: 'Der Poolboy kontrolliert die Liegen. Hausordnung, Paragraf vier.', chance: 0.6, von: ['09:30', '12:00'], dauer: 25, wenn: { wetter: 'schoen' }, wirkung: kontrolle }],
  nacht: [
    { wenn: { heute: { 'liegen-raeum-eng': 1 } }, wirkung: { flag: { 'liegen-rache': 'englaender' }, tagebuch: 'Die Engländer haben beim letzten Bier etwas beschlossen. Es hat mit Handtüchern zu tun.' } },
    { wenn: { heute: { 'liegen-raeum-kra': 1 } }, wirkung: { flag: 'liegen-rache-kra' } },
  ],
  sprueche: [
    { wenn: { zeit: ['05:30', '07:00'], ort: 'kind:pool' }, wer: 'hildegard', sagt: 'Um sechs ist die erste Reihe weg. Dein Vater war immer um halb da.' },
    { wenn: { heute: { 'liegen-geraeumt': 1 } }, wer: 'christian', sagt: 'Eine Liege in der ersten Reihe ist eine Lage. Lage, Lage, Lage.' },
    { wenn: { heute: { 'liegen-abgeraeumt': 1 } }, wer: 'micha', sagt: 'Abgeräumt. Hätten wir das Handtuch festgeschraubt, wäre das nicht passiert.' },
    { wenn: { ort: 'kind:pool', wetter: 'schoen' }, wer: 'viktor', sagt: 'Ich lege mich hin. Aber nicht in die Nähe vom Wasser.' },
    { wenn: { ort: 'tag:strandclub' }, wer: 'christian', sagt: '900 Sats für eine Liege. Das sind am Pool null. Ich rechne das gleich hoch.' },
    { wenn: { ort: 'tag:strandclub' }, wer: 'ramona', sagt: 'Hier gibt es die Liege mit Getränk. Das ist quasi geschenkt.' },
    { wenn: { wind: 2, ort: 'kind:pool' }, wer: 'christian', sagt: 'Wind ist nur Volatilität zum Anfassen.' },
    { wenn: { wind: 2, ort: 'tag:strand' }, wer: 'ramona', sagt: 'Mein Hut! Nein, der bleibt. Der war teuer.' },
  ],
  daten: { beob: BEOB, neben: { zustand: { 'liegen-nachbar': DAUER } } }, // für die Prüfung des Rahmens sichtbar: jede Beobachtung ist ein Eintrag der Sammlung; tat und minute setzen liegen-nachbar
};
