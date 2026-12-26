// Ibiza-Welt, Paket „wetten“: was das Büro selbst ausrichtet (Wasserball, Wettschlafen, der Patzer in der Show) und wie man jeden Ausgang verschiebt.
// Schieben ist immer eine Tat (Akte, Zeuge). Wissen ist die leise Art: Wetterbericht, wer verkatert ist, welche Nummer wackelt.
import { REG, hhmm, wirke, hat } from '../kern.js';
import { TEAM, partien } from '../gaeste/sport.js';
import { tuecher } from '../gaeste/englaender.js';
import { zimmerVon, bewohner, daheim } from '../einbruch/bewohner.js';
import { P, STAMM, SCHEIN, dabei, mess, merke, schub } from './stand.js';
import { WETTE, WB, WB_TOR, WB_TEAM, WB_FIG, WS, SCHLAEFER, wasserball, schlaf, patzer, nummern, PATZT, dreheSport, gleiche, regenKommt, programm, annahme, fix } from './welt.js';
import { schiebe, stempel } from './buero.js';

const E = id => REG.ereignisse.get(id), laeuft = (k, id) => k.l.ereignisse.includes(id);
const offen = (k, w) => !schub(k, w) && WETTE[w].da(k.l.tag) && k.l.min < WETTE[w].um(k.l.tag);

// ---------- Bier vor der Partie: Wer es bekommt, verliert ----------
const sportBier = (w, art, seite, wen) => ({ text: 'Drei Dosenbier ausgeben, vor dem Spiel', wenn: k => { const s = seite(k); return s != null && s >= 0 && offen(k, w) && k.l.min < WETTE[w].zu(k.l.tag) - 5; }, kostet: { dosenbier: 3 }, pleite: 'Drei Dosenbier hast du nicht dabei.', zeige: 'immer', sperre: 'Heute nicht mehr: Das Spiel läuft schon, ist vorbei oder findet nicht statt.',
  wirkung: k => { const s = seite(k), d = dreheSport(k.l.tag, art, s); schiebe(k, w, { was: 'bier', o: `s${1 - s}`, n: d.n, pid: d.pid }, { was: `drei Bier vor ${WETTE[w].name}`, wen }); gleiche(k); },
  sagt: ['„Vor dem Spiel? Eins geht.“ Es gehen drei. Der Aufschlag wird heute sehr weich.', 'Die Dosen zischen nacheinander. „Isotonisch“, sagt einer. Keiner widerspricht.'] });
const seiteIn = (art, fig) => k => { const tag = k.l.tag, Q = WETTE[art === 'volleyball' ? 'volley' : art].da(tag) ? liga(tag, art) : null; return Q ? (art === 'tennis' ? Q.figs.indexOf(fig) : Q.wer.findIndex(t => TEAM[t].fig === fig)) : null; };
const liga = (tag, art) => partien(tag).find(q => !q.uebt && (art === 'tennis' ? q.id === `${tag}-v` : q.id === `${tag}-c`));
const bierAn = [
  ...['gaeste-herbert', 'gaeste-silke', 'gaeste-nigel', 'gaeste-uschi'].map(f => ({ figur: f, wahl: [sportBier('tennis', 'tennis', seiteIn('tennis', f), f)] })),
  ...Object.values(TEAM).map(T => ({ figur: T.fig, wahl: [sportBier('cup', 'cup', seiteIn('cup', T.fig), T.fig)] })),
  { figur: 'strand-volley-team', wahl: [sportBier('volley', 'volleyball', () => 0, 'strand-volley-team')] }, { figur: 'strand-volley-gegner', wahl: [sportBier('volley', 'volleyball', () => 1, 'strand-volley-gegner')] }];

// ---------- Wasserball ----------
const wbVor = k => offen(k, 'wasserball') && k.l.min < WETTE.wasserball.zu(k.l.tag) - 5;
const mannschaft = (i, farbe, sag) => ({ id: WB_FIG[i], name: `Wasserballer der ${WB_TEAM[i]}`, n: 3, tags: ['gast', 'wetten-wasserball'], look: { hemd: farbe, hut: 'kappe', kurz: true },
  tag: [{ von: '05:30', weg: true }, { von: '06:20', schlange: 'gastro-la-sal', wenn: { ereignis: 'wetten-sekt' }, tut: 'steht für das Sektfrühstück an' }, { von: '07:20', weg: true },
    { von: '15:45', ort: 'pool-ovalada', im: 'wasser', als: { bewegt: 'winkt' }, wenn: { tag: ['di', 'do', 'sa', 'so'], wetter: 'schoen' }, tut: 'spielt im ovalen Pool Wasserball' }, { von: '16:45', weg: true }],
  nah: [{ wenn: { merk: { geschoben: 1 } }, r: 4, sagt: 'Du. Mit den Dosen. Wir reden nach dem Spiel.', einmal: 'tag', wirkung: { laune: -2 } }],
  rede: [{ sagt: sag, wahl: [{ text: 'Dem Torwart drei Dosenbier reichen', wenn: wbVor, kostet: { dosenbier: 3 }, pleite: 'Drei Dosenbier hast du nicht dabei.', wirkung: k => schiebe(k, 'wasserball', { was: 'bier', o: `s${1 - i}` }, { was: 'drei Bier für den Torwart', wen: WB_FIG[i] }), sagt: 'Er trinkt sie im Wasser, auf dem Rücken. Ein Tor ist heute etwas sehr Großes für ihn.' }, { text: 'Viel Erfolg' }] }] });
const wbTafel = { id: 'wetten-wb-tafel', ort: 'pool-ovalada', platz: 'einstieg', i: 1, name: 'Anzeigetafel Wasserball', zeichen: 'ball', wenn: { tag: ['di', 'do', 'sa', 'so'] }, rede: [
  { wenn: { ereignis: WB }, sagt: k => `Eine Schultafel am Beckenrand, einer schreibt mit nasser Kreide: ${wasserball(k, k.l.tag, k.l.min).text}. Gespielt wird bis ${hhmm(WETTE.wasserball.um(k.l.tag))}.` },
  { wenn: k => WETTE.wasserball.da(k.l.tag) && k.l.min >= WETTE.wasserball.um(k.l.tag) && !mess(k, 'ab:wasserball'), sagt: k => `Endstand: ${wasserball(k, k.l.tag).text}.` },
  { sagt: k => (WETTE.wasserball.da(k.l.tag) ? 'Wasserball um vier: Orcas gegen Bojen. Die Orcas werfen hart, die Bojen spielen kurz.' : 'Heute kein Wasserball.') }] };
const wbNetz = { id: 'wetten-wb-netz', ort: 'pool-ovalada', platz: 'einstieg', i: 0, name: 'Ballnetz', zeichne: { form: 'ball', farbe: '#F2C94C' }, wenn: { tag: ['di', 'do', 'sa', 'so'], zeit: ['13:00', '16:00'], wetter: 'schoen' }, rede: [{ sagt: 'Der Spielball liegt allein im Netz am Beckenrand. Prall wie eine Melone.', wahl: [
  { text: 'Mit der Stecknadel vom Wettschein hineinstechen', wenn: k => wbVor(k) && !!hat(k.s, SCHEIN), zeige: 'immer', sperre: 'Dazu fehlt die Nadel, oder es ist zu spät.', wirkung: k => schiebe(k, 'wasserball', { was: 'luft', o: 's1' }, { was: 'Spielball angestochen', schwere: 10, wen: WB_FIG[0] }), sagt: 'Es zischt ganz leise. Ein weicher Ball fliegt nicht weit: schlecht für die Orcas, die werfen. Gut für die Bojen, die schieben.' },
  { text: 'Liegen lassen' }] }] };
function tor(k) { if (!k.orte.has('pool-ovalada')) return; const S = wasserball(k, k.l.tag, k.l.min), t = S.tore.at(-1); if (t) wirke({ effekt: [{ art: 'ruft', ort: 'pool-ovalada', platz: 'einstieg', i: 1, text: `Tor für die ${WB_TEAM[t.s]}! ${S.a}:${S.b}`, ms: 3200 }, { art: 'spritzt', ort: 'pool-ovalada', platz: 'einstieg', i: 1, n: 10 }, { art: 'jubelt', ort: 'pool-ovalada', platz: 'einstieg', i: 1, r: 9 }], ton: 'pfeifen' }, k); }

// ---------- Wettschlafen ----------
const wsVor = k => offen(k, 'schlafen') && k.l.min >= 870;
const schlaefer = ([o, name, id], i, look, text) => ({ id, name, zeigName: true, tags: ['gast', 'wetten-stammgast'], look,
  tag: [{ von: '05:30', ...STAMM, tut: 'sitzt an Tomeus Stammtisch' }, { von: '06:20', schlange: 'gastro-la-sal', wenn: { ereignis: 'wetten-sekt' }, tut: 'steht für das Sektfrühstück an' }, { von: '07:20', ...STAMM, tut: 'sitzt an Tomeus Stammtisch' },
    { von: '14:50', ort: 'kinder-liegewiese', platz: 'liege', wenn: { tag: ['mo', 'mi', 'fr', 'so'], wetter: 'schoen' }, tut: 'liegt beim Wettschlafen' }, { von: '16:45', ...STAMM, tut: 'sitzt an Tomeus Stammtisch' }],
  nah: [{ wenn: { merk: { geschoben: 1 } }, r: 4, sagt: 'Ich habe von einem Wecker geträumt. Dann warst da du.', einmal: 'tag' }],
  plausch: [['Wer gewinnt heute?', 'Tomeu.'], ['Ich hab ein System.', 'Du hast Schulden.']],
  rede: [{ wenn: { tut: 'liegt beim Wettschlafen' }, sagt: k => { const x = schlaf(k, k.l.tag).find(q => q.o === o), z = WETTE.schlafen.da(k.l.tag) ? WETTE.schlafen.zu(k.l.tag) - 5 : 0; return k.l.min >= z + x.wach ? `${name} ist wach und tut, als wäre nichts.` : k.l.min >= z ? `${name} schläft. Tief, gleichmäßig, mit Anspruch.` : `${name} richtet das Handtuch. Gleich geht es los.`; }, wahl: [
    { text: 'Ohrstöpsel zustecken', wenn: wsVor, wirkung: k => schiebe(k, 'schlafen', { was: 'stoepsel', o }, { was: `Ohrstöpsel für ${name} beim Wettschlafen`, schwere: 5, wen: id }), sagt: 'Zwei Stück Wachs. Ab jetzt hört die Liegewiese auf zu existieren, samt Minidisco.' },
    { text: 'Den Wecker unter die Liege schieben', wenn: wsVor, wirkung: k => schiebe(k, 'schlafen', { was: 'wecker', o }, { was: `Wecker unter der Liege von ${name}`, wen: id }), sagt: 'Gestellt auf drei Minuten nach Beginn. Er tickt wie ein kleines schlechtes Gewissen.' },
    { text: 'Leise weitergehen' }] },
  { sagt: text, wahl: [{ text: 'Was läuft heute?', sagt: k => `${programm(k.l.tag).map(W => `${W.name} um ${hhmm(W.um(k.l.tag))}`).join(', ')}. „Steht alles an der Tafel.“`, wirkung: k => { P(k).kennt = 1; } }, { text: 'Bis später' }] }] });
const wsTafel = { id: 'wetten-ws-tafel', karte: 'out', at: [126, 76], name: 'Tafel des Schlafrichters', zeichen: 'bett', wenn: { tag: ['mo', 'mi', 'fr', 'so'] }, rede: [
  { wenn: k => WETTE.schlafen.da(k.l.tag) && k.l.min >= WETTE.schlafen.zu(k.l.tag) - 5 && !mess(k, 'ab:schlafen'), sagt: k => { const ab = WETTE.schlafen.zu(k.l.tag) - 5, m = k.l.min - ab, l = schlaf(k, k.l.tag); return k.l.min >= WETTE.schlafen.um(k.l.tag) ? `Ergebnis: ${l.map(x => `${x.name} ${x.wach} Minuten`).join(', ')}. Sieger: ${l[0].name}.` : `Der Schlafrichter flüstert und zeigt auf die Tafel. Wach: ${l.filter(x => x.wach <= m).map(x => x.name).join(', ') || 'noch keiner'}. Es schlafen: ${l.filter(x => x.wach > m).map(x => x.name).join(', ')}.${l.some(x => x.o === 'f') ? ' Der Verwandte schläft im Zimmer, dort steht ein Babyfon.' : ''}`; } },
  { sagt: k => (WETTE.schlafen.da(k.l.tag) ? 'Wettschlafen ab zehn nach drei. Wer zuletzt aufwacht, gewinnt. Die Minidisco nebenan gehört zur Prüfung.' : 'Heute wird hier nur gewöhnlich geschlafen.') }] };

// ---------- Wecker der Engländer, Sektgerücht, das falsche Band, die Dose vor zwölf ----------
const stelleWecker = (k, tag) => { if (tag === k.l.tag) for (const key of tuecher(0, 24)) k.s.einmal[key] = tag; else P(k).wecker = tag; };
export const weckerHeute = k => { if (P(k).wecker === k.l.tag) { stelleWecker(k, k.l.tag); P(k).wecker = 0; } };
// Wo die Engländer wohnen und ob sie gerade da sind, sagt das Paket einbruch (BELEGUNG, daheim): dieselbe Tür und derselbe Tagesablauf wie beim Türschloss dort
export const ENG_NR = zimmerVon('gaeste-englaender'), ENG_FLUR = `wing-${Math.floor(ENG_NR / 1000)}000.flur`;
const wecker = { id: 'wetten-wecker', ort: ENG_FLUR, platz: 'zimmertuer', was: ENG_NR, name: 'Zimmer der Engländer', zeichen: 'tuer', rede: [{ sagt: k => (daheim(bewohner(ENG_NR), k) ? `Zimmer ${ENG_NR}, die Tür ist angelehnt. Drinnen schnarcht es in vier Tonlagen. Sechs Wecker in einer Reihe, alle auf Viertel vor sechs: So kommt man zur ersten Reihe.` : `Zimmer ${ENG_NR}, die Tür ist nur angelehnt. Keiner da. Auf dem Nachttisch stehen sechs Wecker in einer Reihe, alle auf Viertel vor sechs.`), wahl: [
  { text: k => (dabei(k, 'micha') ? 'Micha stellt alle sechs auf elf' : 'Alle sechs Wecker auf elf stellen'), wenn: k => (k.l.min >= 1200 || k.l.min < 358) && !schub(k, 'reihe', k.l.min >= 1200 ? k.l.tag + 1 : k.l.tag), zeige: 'immer', sperre: 'Das geht nur, bevor sie losziehen: abends ab acht für morgen, oder in aller Frühe.',
    wirkung: k => { const ziel = k.l.min >= 1200 ? k.l.tag + 1 : k.l.tag; P(k).schub.tuecher = { tag: ziel, was: 'wecker', o: 'unter', n: 0, pid: '', auf: 0 }; schiebe(k, 'reihe', { was: 'wecker' }, { was: 'Wecker der Engländer verstellt', technik: true, wen: 'gaeste-englaender' }, ziel); stelleWecker(k, ziel); },
    sagt: k => (dabei(k, 'micha') ? 'Micha macht es mit einer Hand, im Dunkeln, und stellt nebenbei die Sommerzeit richtig. Morgen um sechs liegt am Pool kein englisches Handtuch.' : 'Sechsmal klick. Morgen um sechs liegt am Pool kein englisches Handtuch. Um elf wird es dafür laut.') },
  { text: 'Tür wieder anlehnen' }] }] };
const aushang = { id: 'wetten-aushang', ort: 'la-sal-terrasse', platz: 'tisch', i: 22, name: 'Aushang am La Sal', zeichen: 'karte', wenn: { zeit: ['05:30', '07:00'] }, rede: [{ sagt: 'Der Speiseplan hängt im Glaskasten. Der Glaskasten ist nicht abgeschlossen. Darunter liegt ein Stift.', wahl: [
  { text: '„Heute Sektfrühstück, solange der Vorrat reicht“ dazuschreiben', wenn: k => offen(k, 'schlange') && k.l.min < 400, zeige: 'immer', sperre: 'Zu spät: Wer jetzt noch kommt, kommt sowieso.', wirkung: [{ wirkung: k => schiebe(k, 'schlange', { was: 'sekt', o: 'ueber' }, { was: 'Sektgerücht am La Sal ausgehängt', schwere: 5, wen: 'gaeste-kellner' }) }, { wirkung: { loese: { 'wetten-sekt': 100 } } }],
    sagt: 'In Schönschrift. Nach vier Minuten weiß es der Stammtisch, nach sechs die Wasserballer. Die Schlange bekommt einen zweiten Knick.' }, { text: 'Nur lesen' }] }] };
const band = { id: 'wetten-pult', ort: 'the-stage', platz: 'tisch', i: 0, name: 'Technikpult', zeichen: 'musik', wenn: { zeit: ['18:00', '20:00'] }, rede: [{ sagt: k => `Fünf Bänder für heute Abend, sauber beschriftet: ${nummern(k.l.tag).map((n, i) => `${i + 1} „${E(n.id)?.name}“`).join(', ')}. Daneben eine Kiste mit Bändern vom Kindergeburtstag.`, wahl: [
  ...[0, 1, 2, 3, 4].map(i => ({ text: k => `Band ${i + 1} gegen eins vom Kindergeburtstag tauschen`, wenn: k => offen(k, 'show') && k.l.min < 1200, wirkung: k => schiebe(k, 'show', { was: 'band', o: `n${i}` }, { was: 'dem Animateur das falsche Band untergeschoben', technik: true, wen: 'gaeste-animateur' }), sagt: k => `${dabei(k, 'micha') ? 'Micha überspielt es lieber gleich: mit dem Startton einer sehr alten Konsole. ' : ''}Auftritt ${i + 1} beginnt heute mit einem Lied über einen Elefanten.` })),
  { text: 'Finger weg' }] }] };
const dose = { tags: ['englaender'], wahl: [{ text: 'Ein Dosenbier, jetzt gleich, auf den Vormittag', wenn: k => P(k).kennt && k.l.min < 720 && !mess(k, 'bier'), kostet: { dosenbier: 1 }, pleite: 'Du hast kein Dosenbier.', wirkung: k => { merke(k, 'bier', 1, 'dose'); schiebe(k, 'bier', { was: 'dose', o: 'ja' }, { was: 'einem Engländer vor zwölf ein Bier in die Hand gedrückt', schwere: 4, wen: 'gaeste-englaender' }); }, sagt: k => `„Before noon? Mate.“ Er sieht auf die Uhr, es ist ${hhmm(k.l.min)}, und macht sie auf. Tomeus Stammtisch hat es gesehen: Das zählt.` }],
  nah: [{ wenn: { merk: { geschoben: 1 } }, r: 3, sagt: 'Oi. You. The alarm clock bloke.', einmal: 'tag', wirkung: { ruf: { englaender: -1 } } }] };

// ---------- Wissen: fragen kostet nichts ----------
const weiss = (k, w, o) => { P(k).wissen[w] = { tag: k.l.tag, o }; };
const wetterFrage = { text: 'Wie wird das Wetter bis drei?', wenn: k => P(k).kennt && k.l.min < 780, sagt: k => (k.l.wetter.regen || regenKommt(k) ? 'Er riecht in die Luft. „Vor drei wird es nass. Mein Knie sagt das, und das Knie hat Abitur.“' : '„Bis drei kommt nichts. Die Wolken da hinten sind Dekoration.“'), wirkung: k => weiss(k, 'regen', k.l.wetter.regen || regenKommt(k) ? 'ja' : 'nein') };
const katerFrage = { text: 'Wer hat gestern lange gesessen?', wenn: k => P(k).kennt && ['tennis', 'volley', 'cup'].some(w => annahme(k, WETTE[w]) === k.l.tag), sagt: k => { const W = ['tennis', 'volley', 'cup'].map(w => WETTE[w]).find(W => annahme(k, W) === k.l.tag), A = W.aus(k, k.l.tag), S = W.seiten(k.l.tag, k); weiss(k, W.id, A.o || S[0][0]); return `„Von denen, die heute spielen? ${S.find(x => x[0] !== A.o)?.[1]}. Bis halb drei, mit Gesang.“ Er poliert ein Glas. „${W.name}. Ich habe nichts gesagt.“`; } };
const nummerFrage = { text: 'Welche Nummer wackelt heute Abend?', wenn: k => P(k).kennt && annahme(k, WETTE.show) === k.l.tag, sagt: k => { const i = patzer(k, k.l.tag), sicher = [0, 1, 2, 3, 4].filter(x => x !== i).slice(0, 3); weiss(k, 'show', `n${i}`); return `„Die ${sicher.map(x => x + 1).join(', die ')}: Die sitzen. Bei der ${i + 1} haben wir seit Dienstag das Problem.“ Welches, sagt er nicht.`; } };
const fragen = [{ tags: ['poolboy'], wahl: [wetterFrage] }, { tags: ['rezeption'], wahl: [wetterFrage] }, { tags: ['barkeeper'], wahl: [katerFrage] }, { tags: ['animateur'], wahl: [nummerFrage], nah: [{ wenn: { merk: { geschoben: 1 } }, r: 4, sagt: 'Das Band mit dem Elefanten. Das warst du.', einmal: 'tag', wirkung: { ruf: { personal: -1 } } }] }];

// Jede Urlaubsminute: Was das Büro selbst ausrichtet, hört und sieht man am Ort
export function ansagen(k) {
  const tag = k.l.tag, min = k.l.min, einmal = (key, fn) => { if (k.s.einmal[key] !== tag) { k.s.einmal[key] = tag; fn(); } };
  if (min >= 1200 && min < 1275 && !mess(k, 'ab:show')) { const i = patzer(k, tag), n = nummern(tag)[i]; if (n && laeuft(k, n.id) && (k.orte.has('the-stage') || k.orte.has('lobby-palace'))) einmal('wetten-patzer', () => { stempelPatzer(k, i); wirke({ sagt: `Auftritt ${i + 1}, „${E(n.id)?.name}“: ${PATZT[i]} Das war der Patzer des Abends.`, ton: 'lose', effekt: { art: 'ruft', gruppe: true, text: 'Oh.', ms: 2200 } }, k); }); }
  if (laeuft(k, WS) && k.orte.has('kinder-liegewiese')) { const ab = WETTE.schlafen.zu(tag) - 5; for (const x of schlaf(k, tag)) if (min >= ab + x.wach) einmal(`wetten-wach-${x.o}`, () => wirke({ effekt: { art: 'ruft', karte: 'out', at: [126, 76], text: `${x.name} ist wach.`, ms: 3000 } }, k)); }
}
const stempelPatzer = (k, i) => merke(k, 'patzer', i);

export default {
  figuren: [mannschaft(0, '#22303C', ['Orcas. Wir werfen hart und fragen später.', 'Um vier im ovalen Pool. Bring ein Handtuch mit, vorn spritzt es.']), mannschaft(1, '#F2994A', ['Bojen. Wir gehen nicht unter, das ist die ganze Taktik.', 'Kurz spielen, lang jubeln.']),
    schlaefer(SCHLAEFER[0], 0, { haut: '#F0B9A0', haar: '#D9D4CC', hemd: '#C0392B', kurz: true, rot: 0.5 }, ['Colin. Mein Rückflug war 2019. Ich habe ihn verwettet.', 'Ich schlafe heute für Geld. Also wie immer, nur mit Publikum.']),
    schlaefer(SCHLAEFER[1], 1, { haut: '#E8C4A0', haar: '#8A8A92', hemd: '#7B5EA7', hut: 'stroh', brille: true }, ['Dorn. Ich stricke und ich setze. Beides auf Lücke.', 'Der Schal ist für den, der mir Geld schuldet. Er wird sehr lang.']),
    schlaefer(SCHLAEFER[2], 2, { haut: '#D9A87A', haar: '#3A2A1E', hemd: '#4A6A8A', kurz: true }, ['(Kurt nickt.)', '(Kurt hebt zwei Finger. Es bedeutet etwas.)'])],
  punkte: [wbTafel, wbNetz, wsTafel, wecker, aushang, band],
  ereignisse: [
    { id: WB, name: 'Wasserball: Orcas gegen Bojen', text: 'Im ovalen Pool wird angepfiffen: Wasserball, Orcas gegen Bojen.', tage: ['di', 'do', 'sa', 'so'], um: '16:00', dauer: 40, wenn: { wetter: 'schoen' }, ort: 'pool-ovalada', darin: [{ id: WB_TOR, name: 'Tor im Wasserball', n: [4, 7], dauer: 2, wirkung: tor }] },
    { id: WS, name: 'Wettschlafen auf der Liegewiese', text: 'Auf der Liegewiese an der Kinderwelt beginnt das Wettschlafen. Bitte flüstern.', tage: ['mo', 'mi', 'fr', 'so'], um: '15:10', dauer: 90, wenn: { wetter: 'schoen' }, ort: 'kinder-liegewiese' },
    { id: 'wetten-sekt', name: 'Gerücht vom Sektfrühstück', chance: 0, dauer: 100, still: true }],
  anhang: [...bierAn, dose, ...fragen],
};
