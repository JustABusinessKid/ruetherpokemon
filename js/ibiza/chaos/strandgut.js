// Ibiza-Welt, Paket „chaos“, Punkt 22, dritter Teil: Strandgut gehört dem Finder. Nach Sturm und Flut liegen an zwölf Stellen am Strand und in den Gärten bis zu neun Dinge
// (was wo liegt, steht mit Tag und Anlass fest; was der Sturm bringt, sieht man vorher fliegen: bild.js). Zwei Trupps sammeln mit: Herr Sonntag geht von Westen nach Osten,
// die Zwillinge andersherum. Nach gut einer Stunde haben sie alles. Manches hat einen Besitzer: zurückgeben mit Finderlohn, leugnen oder an Micha verkaufen (diebesgut).
import { wirke, rnd, hashStr, hat } from '../kern.js';
import { ereignisseAm } from '../uhr.js';
import { auftritt } from '../weltlauf/hilfe.js';
import { teil, an, seit, sag, heute, starte } from './stand.js';

export const STELLEN = [[24, 176], [44, 180], [72, 194], [96, 178], [112, 188], [142, 182], [178, 190], [204, 190], [106, 164], [84, 136], [62, 114], [36, 110]];
const VIEL = 9, S = (id, name, form, farbe, wo, text, x) => ({ id, name, form, farbe, wo, text, wirkung: { sammle: { 'chaos-strandgut': `chaos-s-${id}` }, laune: 3, ...x } });
const G = (id, name, form, farbe, wo, text, wirkung) => ({ id, name, form, farbe, wo, text, wirkung });
const B = (id, name, form, farbe, wo, text, beute) => ({ id, name, form, farbe, wo, text, beute, wirkung: { gib: { [beute.ding]: 1 } } });
// wo: s = nach Sturm, f = nach Flut
export const FUNDE = [
  S('drachen', 'Lenkdrachen ohne Lenker', 'schirm', '#E0634C', 's', 'Ein Drachen. An der Schnur hängt noch ein Kinderschuh. Leer, zum Glück.'),
  S('schild', 'Schild „Strand geschlossen“', 'schild', '#3FC1B0', 's', 'Es lag auf dem Strand. Der Strand war offen. Beide haben sich geirrt.'),
  S('hut', 'Sombrero, Größe Wagenrad', 'teller', '#F0D48A', 's', 'Ein Sombrero, in dem schon ein Krebs wohnt. Er hat ihn abgegeben.'),
  S('gardine', 'Gardine von Zimmer 2107', 'handtuch', '#F2A6C0', 's', 'Eine Gardine mit Brandloch. Toast.'),
  S('feder', 'Sehr große Feder', 'besen', '#FFFFFF', 's', 'Eine Feder, so lang wie ein Arm. Die Möwe dazu will man nicht kennenlernen.'),
  S('speisekarte', 'Speisekarte von 1998', 'buch', '#8A5D36', 'sf', 'Tagesgericht: Paella, 450 Peseten. Jemand hat damals schon „lauwarm“ daneben geschrieben.'),
  S('ruder', 'Ruder mit Namen', 'besen', '#8A5D36', 'f', 'Ein Ruder. Eingeritzt: „Manolo war hier“. Es ist nicht klar, wo hier war.'),
  S('tresor', 'Zimmertresor, zu', 'koffer', '#9AA0A6', 'f', 'Ein Zimmertresor. Er klappert. Der Code ist 0000. Drin: ein Zettel mit dem Code.'),
  S('ente', 'Admiral der Enten', 'ball', '#F2C94C', 'f', 'Eine Gummiente mit Kapitänsmütze. Sie hat viel gesehen und sagt nichts.'),
  S('klingel', 'Rezeptionsklingel', 'glas', '#F2C94C', 'f', 'Die Klingel der Rezeption. Pling. Irgendwo sagt jemand automatisch „Ein Moment“.'),
  S('palme', 'Topfpalme auf Reisen', 'blumen', '#3CA050', 'f', 'Eine Palme samt Topf. Sie stand gestern noch in der Lobby. Sie sieht erholt aus.'),
  G('dosen', 'Sixpack, minus eins', 'dose', '#E0634C', 'sf', 'Fünf Dosen Bier an einem Plastikring. Die sechste hat das Meer getrunken.', { gib: { dosenbier: 3 }, laune: 4 }),
  G('tuch', 'Fremde Handtücher', 'handtuch', '#3FC1B0', 's', 'Zwei Handtücher, ineinander verliebt. Mit Löwe. Damit reserviert man zwei Liegen.', { gib: { handtuch: 2 } }),
  G('creme', 'Sonnencreme, dreiviertel voll', 'dose', '#F2C94C', 'sf', 'Lichtschutzfaktor 50. Der Vorbesitzer war offenbar fertig mit der Sonne.', { gib: { 'zimmer-sonnencreme': 1 } }),
  G('geld', 'Nasser Umschlag', 'brief', '#FFFFFF', 'f', 'Ein Umschlag: „Für den Pagen“. 350 Sats. Der Page hat nie davon erfahren.', { sats: 350 }),
  G('schirm', 'Regenschirm, einmal gewendet', 'schirm', '#2B4C8C', 's', 'Innen ist jetzt außen. Er funktioniert erstaunlicherweise trotzdem.', { gib: { 'chaos-wendeschirm': 1 } }),
  G('tablett', 'Serviertablett', 'tablett', '#C9C9C9', 'sf', 'Ein Tablett der Lobbybar. Es ist weit gekommen. Auf nassem Boden kommt es noch weiter.', { gib: { 'chaos-serviertablett': 1 } }),
  G('gutschein', 'Laminierter Gutschein', 'karte', '#7A3B5E', 'sf', 'Ein Gutschein des Hauses. Wasserfest. Jemand hat mitgedacht.', { gib: { 'weltlauf-gutschein': 1 } }),
  G('muell', 'Netz voller Müll', 'tuete', '#3CA050', 'sf', 'Ein Netz mit Flaschen, Deckeln und einer halben Luftmatratze. Kein Schatz. Aber einer sollte es wegräumen.', { ruf: { personal: 3 }, laune: 2, fahndung: -4, zaehle: 'chaos-muell' }),
  B('wettbuch', 'Barrys Wettbuch', 'buch', '#28282F', 's', 'Ein schwarzes Notizbuch voller Quoten. Auf Seite drei: „Christian, plus 70 %, NIE annehmen.“', { ding: 'chaos-wettbuch', figur: 'gaeste-barry', lohn: 700, sucht: 'My book. Black. Full of numbers. Seen it?', dank: 'Barry blättert, zählt die Seiten und atmet wieder. „You read page three?“' }),
  B('pfeife', 'Trillerpfeife der Rettung', 'ring', '#E0634C', 's', 'Eine Trillerpfeife am Band. „RETTUNG“ steht darauf. Ohne sie rettet es sich leise.', { ding: 'chaos-pfeife', figur: 'gaeste-rettung', lohn: 450, sucht: 'Meine Pfeife ist weg. Ich muss jetzt „Pfiff“ rufen.', dank: 'Ein Pfiff. Vierzig Leute kommen aus dem Wasser. „Geht noch.“' }),
  B('platten', 'Festplatte des DJs', 'handy', '#9fd0ea', 'f', 'Eine Festplatte in einer Gefriertüte. „ALLE HITS. NICHT VERLIEREN.“', { ding: 'chaos-festplatte', figur: 'gaeste-dj', lohn: 800, sucht: 'Ohne meine Festplatte habe ich heute genau ein Lied.', dank: 'Er umarmt erst die Festplatte, dann euch. In dieser Reihenfolge.' }),
  B('musterkoffer', 'Musterkoffer Sonnenbrillen', 'koffer', '#28282F', 'sf', 'Vierzig Sonnenbrillen, original, sagt das Schild. Es sind neununddreißig.', { ding: 'chaos-musterkoffer', figur: 'strand-brillenmann', lohn: 600, sucht: 'Mein Koffer! Vierzig Brillen, alle original! Wer hat ihn?', dank: 'Er zählt neununddreißig und nickt. „Die eine war sowieso echt.“' }),
  B('dose', 'Rasselnde Blechdose', 'dose', '#8A5D36', 'f', 'Eine Blechdose. Sie rasselt. Hinter euch sitzen plötzlich drei Katzen.', { ding: 'chaos-katzendose', figur: 'entdecken-petersen', lohn: 300, sucht: 'Meine Futterdose ist weg. Die Katzen geben mir die Schuld.', dank: 'Sie rasselt einmal. Es kommen elf Katzen. Eine davon ist ein Marder.' }),
];
const BEUTE = FUNDE.filter(f => f.beute);

// Was liegt an diesem Tag nach diesem Anlass wo? Zwölf Stellen, neun belegt, jedes Ding höchstens einmal
const fach = { key: '', liste: [] };
export function lage(tag, art) {
  const key = `${tag}:${art}`;
  if (fach.key === key) return fach.liste;
  const topf = FUNDE.filter(f => f.wo.includes(art === 'flut' ? 'f' : 's')).map(f => [rnd(tag, hashStr(f.id + art)), f]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const orte = STELLEN.map((_, i) => [rnd(tag, hashStr(`gut${art}`), i), i]).sort((a, b) => a[0] - b[0]).slice(0, VIEL).map(x => x[1]);
  fach.key = key; fach.liste = STELLEN.map((_, i) => { const n = orte.indexOf(i); return n >= 0 ? topf[n] || null : null; });
  return fach.liste;
}
export const fund = (k, i) => { const g = teil(k).gut; return g.tag === k.l.tag && !g.weg.includes(i) ? lage(g.tag, g.art)[i] : null; };
const heuteDa = (k, id) => { const g = teil(k).gut; return g.tag === k.l.tag && lage(g.tag, g.art).some(f => f?.id === id); };

function beginn(k, art) {
  const p = teil(k);
  p.gut = { tag: k.l.tag, art, ab: k.l.min, weg: [], meins: [] };
  starte(k, 'chaos-strandgut', 150);
}
export function minute(k) {
  const p = teil(k), jetzt = k.l.wetter.flut ? 'flut' : an(k, 'chaos-sturm') || an(k, 'weltlauf-sandsturm') ? 'sturm' : '', vor = p.wx;
  p.wx = jetzt;
  if (!jetzt && vor) beginn(k, vor);
  else if (!jetzt && p.gut.tag !== k.l.tag && ereignisseAm(k.l.tag).some(({ E, z }) => E.id === 'chaos-sturm' && z.bis <= k.l.min && k.l.min < z.bis + 180)) beginn(k, 'sturm'); // der Sturm war, während keiner spielte
  if (!an(k, 'chaos-strandgut') || p.gut.tag !== k.l.tag) return;
  const j = Math.floor((k.l.min - p.gut.ab - 14) / 10), l = lage(p.gut.tag, p.gut.art); // sechs Minuten nach der Ankunft ist es eingesteckt
  for (let q = 0; q <= Math.min(5, j); q++) for (const [i, name] of [[q, 'Herr Sonntag'], [11 - q, 'Die Zwillinge']]) if (!p.gut.weg.includes(i)) { p.gut.weg.push(i); if (l[i] && k.karte === 'out' && k.orte.size && [...k.orte].some(o => /strand|garten|pool/.test(o)) && seit(k, 'chaos-strandgut') < 80) sag(k, `${name === 'Die Zwillinge' ? 'Die Zwillinge haben' : 'Herr Sonntag hat'} etwas gefunden: ${l[i].name}. ${p.gut.weg.length < 11 ? 'Es liegt noch mehr herum.' : 'Das war das Letzte.'}`); }
}
const nimm = i => k => { const f = fund(k, i), g = teil(k).gut; if (!f) return; g.weg.push(i); g.meins.push(i); wirke({ zaehle: 'chaos-gefunden', effekt: { art: 'fliegt', gruppe: true, was: 'sand', farbe: '#E8D7A8', n: 8, r: 1.2, pfuetze: false } }, k); wirke(f.wirkung, k); };
const punkte = [
  ...STELLEN.map((at, i) => ({ id: `chaos-gut-${i}`, karte: 'out', at, name: 'Strandgut', zeichen: 'hand', wenn: k => !!fund(k, i), rede: [{ sagt: k => { const f = fund(k, i); return f ? `${f.name}. ${f.text}` : 'Nur noch ein Abdruck im Sand.'; }, wahl: [
    { text: k => (fund(k, i)?.beute ? 'Einstecken (der Besitzer sucht es bestimmt)' : 'Gehört dem Finder: mitnehmen'), wenn: k => !!fund(k, i), sagt: k => (teil(k).gut.weg.length < 11 ? 'Eingesteckt. Es liegt noch mehr herum, und ihr seid nicht die Einzigen, die suchen.' : 'Eingesteckt.'), wirkung: nimm(i) }, { text: 'Liegen lassen' }] }] })),
  ...STELLEN.map(([x, y], i) => ({ id: `chaos-hutstelle-${i}`, karte: 'out', at: [x + 1, y + 1], name: 'Euer Hut', zeichen: 'hand', zeichne: { form: 'teller', farbe: '#F0D48A', gross: 2.5 }, wenn: k => !an(k, 'chaos-sturm') && teil(k).hut.some(h => h.i === i), rede: [{ sagt: 'Da liegt er. Etwas Sand, sonst unverletzt. Er tut, als wäre nichts gewesen.', wahl: [{ text: 'Aufheben', sagt: 'Ausklopfen. Aufsetzen. Würde wiederherstellen.', wirkung: k => { const p = teil(k), l = p.hut.filter(h => h.i === i); p.hut = p.hut.filter(h => h.i !== i); wirke({ gib: Object.fromEntries(l.map(h => [h.ding, 1])), laune: 4 }, k); } }] }] })),
];
const abkauf = k => { const g = teil(k).gut, i = g.tag === k.l.tag ? g.weg.find(i => !g.meins.includes(i) && lage(g.tag, g.art)[i]) : null; return i == null ? null : [i, lage(g.tag, g.art)[i]]; };
const kaufe = k => { const [i, f] = abkauf(k) || []; if (!f) return; teil(k).gut.meins.push(i); wirke(f.wirkung, k); };
const tausch = [
  { text: k => `${abkauf(k)?.[1].name || 'Fund'} abkaufen (150 Sats)`, wenn: k => !!abkauf(k), kostet: { sats: 150 }, sagt: 'Er wischt es ab, bevor er es hergibt. „Pflegen Sie es.“', wirkung: kaufe },
  { text: k => `Gegen ein Dosenbier tauschen: ${abkauf(k)?.[1].name || 'Fund'}`, wenn: k => !!abkauf(k) && hat(k.s, 'dosenbier') > 0, kostet: { dosenbier: 1 }, sagt: '„Ein fairer Kurs.“ Christian würde widersprechen.', wirkung: kaufe }];
const SUCHE = { ereignis: 'chaos-strandgut' };
const figuren = [
  { id: 'chaos-sonntag', name: 'Herr Sonntag', zeigName: true, tags: ['gast', 'chaos-sammler'], look: { haar: '#C9C9C9', hemd: '#F0D48A', hose: '#8A5D36', hut: 'stroh', brille: true, hand: 'besen' }, tag: auftritt({ ort: 'strand-palace', wenn: SUCHE, tut: 'sucht mit dem Detektor' }),
    nah: [{ r: 4, sagt: ['Piep. … Piep. … PIEEEP. Kronkorken.', 'Ich war zuerst hier. Also gleich.'], einmal: 'besuch' }],
    rede: [{ sagt: k => (abkauf(k) ? 'Ich gehe jeden Sturm ab, von Westen nach Osten. Seit 1994. Die Zwillinge kommen von der anderen Seite, die haben keinen Respekt.' : 'Ich habe noch nichts. Aber der Detektor hat ein Gefühl. Ich gehe von Westen nach Osten. Wer schneller sein will, fängt in der Mitte an.'), wahl: [...tausch,
      { text: 'Ihm ein Bein stellen (nur im übertragenen Sinn)', wenn: { einmal: 'chaos-kronkorken' }, dauert: 3, chance: { basis: 0.55, kunst: 'bluff' }, wirkung: { einmal: 'chaos-kronkorken' }, gut: { sagt: '„Dahinten hat es geglänzt.“ Er dreht um. Das kostet ihn eine Viertelstunde.', wirkung: k => { teil(k).gut.ab += 15; } }, schlecht: { sagt: '„Dahinten war ich 1996.“', wirkung: { laune: -1 } } }, { text: 'Gut Fund.' }] }] },
  { id: 'chaos-zwillinge', name: 'Die Zwillinge', zeigName: true, n: 2, versatz: 1, tags: ['gast', 'chaos-sammler'], look: { haar: '#F0D48A', hemd: '#3FC1B0', hand: 'eimer', kurz: true }, tag: auftritt({ ort: 'garten-palace', wenn: SUCHE, tut: 'sammelt um die Wette' }),
    nah: [{ r: 3, sagt: ['MEINS!', 'Das haben WIR gesehen!'], einmal: 'besuch' }], plausch: [['Ich hab eine Uhr!', 'Das ist ein Krebs.']],
    rede: [{ sagt: 'Wir haben schon alles. Also fast. Mama sagt, wir dürfen tauschen, aber nicht gegen Süßes. Gegen Bier hat sie nichts gesagt.', wahl: [{ text: k => `${abkauf(k)?.[1].name || 'Fund'} abkaufen (100 Sats)`, wenn: k => !!abkauf(k), kostet: { sats: 100 }, sagt: 'Der eine nimmt das Geld, der andere das Wechselgeld. Es gab keins.', wirkung: kaufe }, { text: 'Weitersuchen.' }] }] },
];
const LOHN = f => k => Math.round(f.beute.lohn * (k.s.merk[f.beute.figur]?.[`chaos-${f.id}`] ? 0.6 : 1));
const besitzer = BEUTE.map(f => ({ figur: f.beute.figur,
  nah: [{ wenn: k => heuteDa(k, f.id) && !heute(k, `chaos-zurueck-${f.id}`), r: 5, sagt: f.beute.sucht, einmal: 'tag' }],
  wahl: [
    { text: `${f.name} zurückgeben`, vorn: true, wenn: { hat: f.beute.ding }, kostet: { [f.beute.ding]: 1 }, sagt: k => `${f.beute.dank} Finderlohn: ${LOHN(f)(k)} Sats.`, wirkung: k => { wirke({ sats: LOHN(f)(k), einmal: `chaos-zurueck-${f.id}`, ruf: { personal: 2, englaender: 1 }, laune: 6, zaehle: 'chaos-ehrlich', sammle: { 'chaos-momente': 'chaos-m-ehrlich' } }, k); } },
    { text: `Mehr Finderlohn verlangen (${f.name})`, wenn: { hat: f.beute.ding, einmal: `chaos-mehr-${f.id}` }, chance: { basis: 0.4, kunst: 'handeln' }, wirkung: { einmal: `chaos-mehr-${f.id}` }, gut: { sagt: k => `Ein tiefer Seufzer. ${Math.round(f.beute.lohn * 1.6)} Sats. Die Übergabe erfolgt wortlos.`, wirkung: k => { wirke({ nimm: { [f.beute.ding]: 1 }, sats: Math.round(f.beute.lohn * 1.6), einmal: `chaos-zurueck-${f.id}`, ruf: { personal: -1 } }, k); } }, schlecht: { sagt: '„Erpressung. Ich merke mir Ihr Gesicht.“ Der normale Finderlohn ist gerade gesunken.', wirkung: { ruf: { personal: -2 }, merke: { [`chaos-${f.id}`]: 1 } } } },
    { text: `„${f.name}? Nie gesehen.“`, wenn: { hat: f.beute.ding, einmal: `chaos-luege-${f.id}` }, chance: { basis: 0.5, kunst: 'bluff' }, wirkung: { einmal: `chaos-luege-${f.id}` }, gut: { sagt: 'Geglaubt. Jetzt nicht mehr damit herumlaufen. Micha kennt da jemanden, nämlich Micha.' }, schlecht: { sagt: 'Euer Blick ging zur Tasche. Der Blick gegenüber auch.', wirkung: { fahndung: 12, ruf: { personal: -2 }, merke: { [`chaos-${f.id}`]: 1 } } } }] }));
const D = (f, text) => [f.beute.ding, { name: f.name, text, tags: ['diebesgut'], hehler: Math.round(f.beute.lohn * 0.8), zeichne: { form: f.form, farbe: f.farbe } }], von = id => BEUTE.find(f => f.id === id);
export default {
  funde: FUNDE, punkte, figuren,
  ereignisse: [{ id: 'chaos-strandgut', name: 'Strandgut', ort: 'strand-mitte', dauer: 150, chance: 0, text: 'Am Strand und in den Gärten liegt, was Wind und Wasser übrig gelassen haben. Es gehört dem Finder. Herr Sonntag hat schon den Detektor an.', tagebuch: 'Strandgut. Wer zuerst kommt, dem gehört es.', darin: [0, 1, 2, 3, 4, 5].map(i => ({ id: `chaos-suche-${i}`, name: 'Suche', ab: 4 + i * 10, dauer: i === 5 ? 200 : 10 })) }],
  anhang: [{ figur: 'chaos-sonntag', tag: [0, 1, 2, 3, 4, 5].map(i => ({ ort: 'strand-mitte', at: [STELLEN[i]], wenn: { ereignis: `chaos-suche-${i}` }, tut: 'sucht mit dem Detektor' })) },
    { figur: 'chaos-zwillinge', tag: [0, 1, 2, 3, 4, 5].map(i => ({ ort: 'strand-mitte', at: [STELLEN[11 - i], [STELLEN[11 - i][0] + 1, STELLEN[11 - i][1]]], wenn: { ereignis: `chaos-suche-${i}` }, tut: 'sammelt um die Wette' })) }, ...besitzer],
  dinge: { ...Object.fromEntries([D(von('wettbuch'), 'Schwarz, voll, fremd. Barry sucht es an der Poolbar.'), D(von('pfeife'), 'Einmal pusten, und der Strand steht still. Gehört der Rettung.'), D(von('platten'), 'Alle Hits. Der DJ hat seitdem genau ein Lied.'), D(von('musterkoffer'), 'Neununddreißig Originale. Der Brillenmann am Strand vermisst sie.'), D(von('dose'), 'Rasselt. Katzen folgen euch. Frau Petersen auch.')]),
    'chaos-wendeschirm': { name: 'Gewendeter Regenschirm', text: 'Innen ist außen. Hält trotzdem trocken.', platz: 'hand', zeichne: { form: 'schirm', farbe: '#2B4C8C' }, schutz: { nass: 0.35 } } },
  sammlungen: { 'chaos-strandgut': { name: 'Strandgut', text: 'Was Wind und Wasser hergeben. Nach jedem Sturm und jeder Flut liegt anderes da.', eintraege: [...FUNDE.filter(f => f.wirkung.sammle).map(f => ({ id: `chaos-s-${f.id}`, name: f.name, text: f.text, hinweis: { s: 'Nach einem Sturm.', f: 'Nach einer Flut.', sf: 'Nach Sturm oder Flut.' }[f.wo] })), { id: 'chaos-s-kugel', name: 'Schneekugel vom obersten Regal', text: 'Es schneit auf Ibiza.', hinweis: 'Bei Hochwasser in der Lobby, mit dem Boot.' }], belohnung: [{ ab: 5, wirkung: { sats: 800, sagt: 'Fünf Stücke Strandgut. Hildegard räumt dafür ein Fach frei.' } }, { alle: true, wirkung: { sats: 3000, sagt: 'Alles, was das Meer hatte. Herr Sonntag zieht den Hut. Er hat nur den einen.' } }] } },
  sprueche: [{ wenn: SUCHE, wer: 'ramona', sagt: ['Gratis UND angespült? Los!', 'Das liegt da einfach so. Also ist es unseres.'] }, { wenn: SUCHE, wer: 'micha', sagt: 'Was einen Besitzer hat, kaufe ich. Was keinen hat, auch.' }, { wenn: SUCHE, wer: 'hildegard', sagt: 'Das nehmen wir mit. Das kann man noch gebrauchen.' }],
};
