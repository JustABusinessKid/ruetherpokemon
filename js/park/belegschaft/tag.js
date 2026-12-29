// Belegschaft: was man anfassen kann. Tafeln (Schwarzes Brett, Dienstplan, Tagesplan), leere Stellen, Kantine, Paletten, Mützen, dazu der Tag: Schichten, Rundgang, Fest.
import { REG, hat, wirke } from '../../ibiza/kern.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { parkuhr } from '../simwelt.js';
import { S, PLAN, luecke } from './stellen.js';
import { istKoch } from './kleidung.js';
import { NAMEN, id, merk, ortName, ruf, seit, wahl, woJetzt } from './leute.js';
import { betrieb, chef, fehlt, mein, min, schicke, springer, zahl, eins } from './stand.js';
import { BOOTE, vorn } from './vorn.js';
import { hinten, MUETZEN } from './hinten.js';

export const menschen = [...vorn, ...hinten];
const plan = f => { const { anliegen, eintrag, kurz, ...def } = f; return def; };
export const figuren = menschen.map(plan);

// ---------- Schwarzes Brett: wer etwas auf dem Herzen hat und wo er gerade steht ----------
const offene = k => menschen.filter(f => f.anliegen?.offen(k)).map(f => ({ f, wo: woJetzt(f, k) })).sort((a, b) => !a.wo.ort - !b.wo.ort);
const seite = k => offene(k).slice((mein(k).seite || 0) * 4, (mein(k).seite || 0) * 4 + 4), seiten = k => Math.max(1, Math.ceil(offene(k).length / 4));
const karteVon = ort => ORTE[ort]?.map;
const draussen = ort => (karteVon(ort) === 'park' || !ORTE[ort] ? ort : ORTE[`park.${karteVon(ort).replace(/^park-/, '').replace(/-(og\d|ug)$/, '')}`] ? `park.${karteVon(ort).replace(/^park-/, '').replace(/-(og\d|ug)$/, '')}` : ort); // der Wegweiser führt zum Haus, drinnen steht ein Name über der Figur
const BRETT = [
  { id: 'brett', nur: true, sagt: k => { const n = offene(k).length; return !chef(k) ? 'Zettel über Zettel. „Suche Mitfahrer“, „Biete Kater“, „Wer hat meinen linken Schuh?“ Darunter ein leeres Feld: „Für die neuen Eigentümer“.' : n ? `Unter „Für die neuen Eigentümer“ ${n === 1 ? 'hängt noch ein Zettel' : `hängen ${n} Zettel`}.${seiten(k) > 1 ? ` Reihe ${(mein(k).seite || 0) + 1} von ${seiten(k)}.` : ''}` : 'Das Feld „Für die neuen Eigentümer“ ist leer. Jemand hat ein Herz hineingemalt. Es sieht aus wie ein Ventil.'; },
    wahl: [...[0, 1, 2, 3].map(i => ({ wenn: k => chef(k) && !!seite(k)[i], text: k => seite(k)[i].f.anliegen.kurz, sagt: k => { const { f, wo } = seite(k)[i]; return wo.ort ? `${f.name}, ${ortName(wo.ort)}. Den Punkten nach.` : `${f.name} ist gerade nicht da. Wieder ab ${wo.ab} Uhr, ${ortName(wo.spaeter)}.`; }, wirkung: k => { const { wo } = seite(k)[i]; if (wo.ort) k.s.flags['ziel-ort'] = draussen(wo.ort); } })),
      { text: 'Die nächste Reihe.', wenn: k => chef(k) && seiten(k) > 1, wirkung: k => { mein(k).seite = ((mein(k).seite || 0) + 1) % seiten(k); }, weiter: 'brett' }, { text: 'Zurück zur Tafel.', weiter: 'tafel' }] },
];
// ---------- Dienstplan ----------
const knappe = k => (betrieb(k)?.personal.unterbesetzt ?? []).map(s => ({ s, n: fehlt(k, s) })).sort((a, b) => b.n - a.n);
const HAEUSER = Object.keys(PLAN).filter(s => luecke(s) && !/^(springer|zentrale|bereit|direktion|verwaltung|bereichsleitung)/.test(s));
const LADEN = Object.keys(S).find(s => S[s].bereich === 'Shops' && !S[s].springer), mitSpringer = k => knappe(k).filter(x => springer(k, x.s) > 0), hingehen = k => knappe(k).filter(x => HAEUSER.includes(x.s) && !(springer(k, x.s) > 0));
const DIENST = [{ id: 'dienst', nur: true, sagt: k => { const b = betrieb(k); if (!b) return 'Der Dienstplan ist leer.'; const P = b.personal, l = knappe(k); return `Im Haus sind ${zahl(P.ist)}, davon ${zahl(P.pause)} in der Pause. Krank: ${zahl(P.krank)}. Soll zur Mittagsspitze: ${P.mittagsspitze}, nachts ${P.nachts}. ${l.length ? `Zu wenige sind es hier: ${l.slice(0, 5).map(x => `${S[x.s].name} (${x.n})`).join(', ')}${l.length > 5 ? ` und ${l.length - 5} weitere` : ''}.` : 'Alle Stationen sind besetzt.'} Springer frei: ${springer(k, 'volldampf')} für Bahnen, Küchen und Bars, ${springer(k, LADEN)} für die Shops.`; },
  wahl: [...[0, 1].map(i => ({ wenn: k => chef(k) && !!mitSpringer(k)[i], text: k => `Springer zu „${S[mitSpringer(k)[i].s].name}“`, sagt: 'Der Zettel ist noch warm, da rennt schon einer los.', wirkung: k => { if (schicke(k, mitSpringer(k)[i].s)) ruf(k, 1); }, weiter: 'dienst' })),
    ...[0, 1].map(i => ({ wenn: k => !!hingehen(k)[i], text: k => `Selbst einspringen bei „${S[hingehen(k)[i].s].name}“`, sagt: 'Den Punkten nach. Dort steht ein Schild, wo sonst einer steht.', wirkung: k => { k.s.flags['ziel-ort'] = draussen(PLAN[hingehen(k)[i].s].orte[0][0]); } })),
    { text: 'Zurück zur Tafel.', weiter: 'tafel' }] }];
// ---------- Tagesplan: was die Simulation heute abarbeitet ----------
const STEMPEL = { erledigt: ' Abgehakt.', laeuft: ' Läuft.', ausgefallen: ' Ausgefallen.' };
const TAGESPLAN = [{ id: 'heute', nur: true, sagt: k => { const l = betrieb(k)?.programm ?? [], u = parkuhr(k); if (!l.length || !u) return 'Heute steht hier nichts.'; const war = l.filter(x => min(x.um) <= u.minute), aus = war.slice(0, -1).filter(x => x.stand === 'ausgefallen'); // was heute ausfiel, das Letzte, dann was kommt
  return `Es ist ${u.zeit} Uhr. ${[...aus, ...war.slice(-1), ...l.filter(x => min(x.um) > u.minute).slice(0, 4)].map(x => `${x.um} ${x.text}${STEMPEL[x.stand] || ''}`).join(' ')}`; }, wahl: [{ text: 'Zurück zur Tafel.', weiter: 'tafel' }] }];
const TAFEL = [{ id: 'tafel', sagt: k => `Die Tafel für alle, die hier arbeiten. Links der Dienstplan, rechts der Tag, in der Mitte Zettel.${seit(k, 'kallmeyer') >= 1 ? ` Darüber ein Schild: „${{ personal: 'Das Personal hat recht.', gast: 'Der Gast hat recht.', nicht: 'Heute nicht.' }[wahl(k, 'kallmeyer')]}“` : ''}${k.s.flags[id('fest-tag')] >= k.l.tag ? ' Ein roter Zettel: „Betriebsfest, Montag, halb neun, Kantine. Der Chef zahlt.“' : ''}`,
  wahl: [{ text: k => (chef(k) && offene(k).length ? `Zettel lesen (${offene(k).length})` : 'Zettel lesen'), weiter: 'brett', wirkung: k => { mein(k).seite = 0; } }, { text: 'Dienstplan: Wer fehlt wo?', weiter: 'dienst' }, { text: 'Was steht heute an?', weiter: 'heute' }, { text: 'Die Leute, die ihr kennt', tun: { album: NAMEN } }, { text: 'Weitergehen.' }] }, ...BRETT, ...DIENST, ...TAGESPLAN];
const tafel = (n, wo) => ({ id: id(`tafel-${n}`), name: 'Tafel der Belegschaft', zeichen: 'ausruf', ...wo, rede: TAFEL });

// ---------- Leere Stellen: wo jemand fehlt, steht ein Schild an seinem Platz ----------
export const hier = { knapp: 0, wartet: false }; // Station, in deren Räumen die Gruppe steht, wenn dort jemand fehlt (je Minute, on.minute)
// Das Schild selbst steht auf dem Tresen, über der gebackenen Karte (Ding und Figur lägen darunter). Welche stehen, sagt die Minute
let stehen = { minute: -1, karte: '', l: [] };
export const schilder = { id: 'belegschaft-schilder', kronen(g, c) {
  const m = Math.floor(c.L.min), T = c.TILE; if (stehen.minute !== m || stehen.karte !== c.karte) { const k = c.kx(); stehen = { minute: m, karte: c.karte, l: HAEUSER.filter(s => luecke(s).karte === c.karte && fehlt(k, s) > 0).map(luecke) }; }
  for (const { x, y } of stehen.l) if (x > c.view.x0 - 1 && x < c.view.x1 + 1 && y > c.view.y0 - 1 && y < c.view.y1 + 1) { const R = (f, a, b, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x * T) - 13 + a, Math.round(y * T) + b, w, h); }; // links neben dem Punktzeichen, nicht darunter
    R('rgba(16,22,26,.3)', -12, 9, 26, 3); R('#1E2A22', -13, -8, 26, 18); R('#E4572E', -12, -7, 24, 16); R('#F7F3E8', -10, -4, 20, 9); R('#1E2A22', -8, -2, 16, 1); R('#1E2A22', -8, 1, 11, 1); R('#C9441F', -12, 7, 24, 2); }
} };
const EINSATZ = { koch: ['Ihr rührt, wendet und tragt. Einer von euch sagt „heiß“, der andere fasst trotzdem hin.', 'Dreißig Teller raus, einer zurück. Der war für Tisch neun, und Tisch neun sagt danke.'], bahn: ['Bügel zu, Daumen hoch, weg. Beim dritten Zug sitzt es.', 'Eine halbe Stunde lang fährt hier alles, weil ihr da seid.'], sonst: ['Ihr steht da, wo sonst einer steht, und tut, was er tut. Es ist mehr, als es aussieht.', 'Eine halbe Stunde. Der Rücken sagt: zwei.'] };
const typ = s => (S[s]?.bereich === 'Fahrgeschäfte' ? 'bahn' : istKoch(luecke(s)?.rolle) ? 'koch' : 'sonst');
const luecken = HAEUSER.map(s => { const q = luecke(s), n = S[s].name; return { id: id(`fehlt-${s}`), karte: q.karte, at: [q.x, q.y], name: 'Hier fehlt jemand', zeichen: 'hand', art: 'machen', wenn: k => fehlt(k, s) > 0, rede: [
  { sagt: k => `Ein Schild: „Bin gleich zurück“. Dahinter niemand. Bei „${n}“ ${fehlt(k, s) === 1 ? 'fehlt einer' : `fehlen ${fehlt(k, s)}`}, und das merkt man: Alles dauert länger, und wer da ist, rennt.`, wahl: [
    { text: 'Selbst einspringen (halbe Stunde).', tun: { aktivitaet: id(`einspringen-${typ(s)}`) }, wirkung: k => { merk(k, 'dienst').wo = s; } },
    { text: k => `Einen Springer rufen (${springer(k, s)} frei).`, wenn: k => chef(k) && springer(k, s) > 0, zeige: 'immer', sperre: 'Das darf nur die Leitung, und nur, solange einer frei ist.', sagt: k => (merk(k, 'dienst').ok ? 'Verstanden. Er ist unterwegs, durch die Gänge, das geht schnell.' : 'Alle Springer sind schon verteilt. Morgen früh kann die Personalabteilung jemanden einstellen.'), wirkung: k => { const ok = schicke(k, s); merk(k, 'dienst').ok = ok; if (ok) ruf(k, 1); } },
    { text: 'Schild gerade rücken.', sagt: 'Es steht jetzt gerade. Es fehlt immer noch jemand.' }] }] }; });
function geholfen(k) { const m = merk(k, 'dienst'), s = m.wo; if (!S[s]) return; const M = mein(k); M.hilfe[s] = (M.hilfe[s] || 0) + 1; M.lob[s] = k.l.tag; ruf(k, 4); schicke(k, s); k.meld.push({ art: 'text', text: EINSATZ[typ(s)][1] }); wirke({ zaehle: id('einsatz'), tagebuch: `Bei „${S[s].name}“ eine halbe Stunde mitgearbeitet, weil jemand fehlte.` }, k); }

// ---------- Kantine ----------
const fremd = () => [...REG.punkte.values()].some(p => p.paket !== 'belegschaft' && /^park-kantine/.test(p.ort || p.karte || '') && p.tun?.karte); // hat der Betriebshof dort eine eigene Karte, bleibt diese weg
const nachts = k => k.l.min >= 1380, freitag = k => k.l.wt === 4 && ['wurst', 'beides'].includes(wahl(k, 'broemme')), suppe = k => wahl(k, 'oksana') === 'suppe' && seit(k, 'oksana') >= 1;
export const kantineOffen = k => (k.l.min >= 420 && k.l.min < 1380) || (nachts(k) && suppe(k));
const tags = k => !nachts(k) && kantineOffen(k), ZU = 'Die Kantine hat von 07:00 bis 23:00 offen.';
const WOCHE = ['Linseneintopf', 'Frikadelle mit Kartoffelbrei', 'Nudelauflauf', 'Erbsensuppe mit Einlage', 'Quinoa mit Ofengemüse', 'Hühnerfrikassee', 'Braten mit Klößen'];
const KARTE = { id: id('kantine'), name: 'Mitarbeiterkantine', ort: 'park-kantine.ausgabe', preis: 0, warte: 2, ruf: 'personal', art: 'essen', posten: [
  ...WOCHE.map((n, i) => ({ id: id(`kantine-${i}`), name: n, text: i === 4 ? 'Gesund. Sagt die Tabelle.' : 'Das Tagesgericht. Umsonst für jeden im Betrieb. Auch für Chefs.', versteckt: true, wenn: k => tags(k) && k.l.min >= 660 && k.l.wt === i && !(i === 4 && wahl(k, 'broemme') === 'wurst'), wirkung: { satt: 45, laune: 3 } })),
  { id: id('kantine-wurst'), name: 'Currywurst-Freitag', text: 'Mit Pommes. Die Schlange geht bis zur Tür und singt.', versteckt: true, wenn: k => tags(k) && freitag(k), wirkung: { satt: 50, laune: 10, tagebuch: 'Currywurst-Freitag in der Kantine. Man kennt uns da jetzt.' } },
  { id: id('kantine-fruehstueck'), name: 'Schichtfrühstück', text: 'Zwei Brötchen, ein Ei, kein Gespräch vor sieben.', versteckt: true, wenn: k => tags(k) && k.l.min < 660, wirkung: { satt: 35, laune: 3 } },
  { id: id('kantine-kaffee'), name: 'Kaffee', text: 'Schwarz. Milch steht da, wo sie immer steht. Keiner sagt, wo.', wenn: tags, sperre: ZU, wirkung: { erholung: 4, laune: 2 } },
  { id: id('kantine-kuchen'), name: 'Blechkuchen', text: 'Streusel. Der Rand ist zuerst weg.', wenn: k => tags(k) && k.l.min >= 840, sperre: 'Kuchen gibt es ab 14:00.', wirkung: { satt: 15, laune: 5 } },
  { id: id('kantine-suppe'), name: 'Suppe für die Nachtschicht', text: 'Kartoffelsuppe aus dem großen Topf. Wer hier sitzt, wenn draußen keiner mehr ist, gehört dazu.', versteckt: true, wenn: k => nachts(k) && suppe(k), wirkung: { satt: 35, laune: 8, erholung: 4 } },
] };

// ---------- Mützen, Zeichnung, Bootsname, Spind ----------
const muetze = (n, ort, platz, i, sagt) => ({ id: id(`muetze-${n}`), ort, platz, i, name: 'Schiebermütze', zeichne: { form: 'tasche', farbe: '#6B665C' }, zeichen: 'lupe', wenn: k => wahl(k, 'tadsen') === 'suchen' && !k.s.flags[id(`muetze-${n}`)], tun: { wirkung: [{ flag: id(`muetze-${n}`) }, k => { merk(k, 'tadsen').muetzen = (merk(k, 'tadsen').muetzen || 0) + 1; }], sagt: k => { const r = MUETZEN - (merk(k, 'tadsen').muetzen || 0); return `${sagt} ${r > 0 ? `Noch ${r}.` : 'Das waren alle. Ab zu Frau Tadsen in die Umkleiden.'}`; } } });
export const punkte = [
  tafel('umkleiden', { karte: 'park-gaenge', at: [358.5, 377.5] }), tafel('kantine', { karte: 'park-kantine', at: [15.5, 8.5] }), tafel('verwaltung', { ort: 'park-zentrale.empfang', platz: 'geraet', was: 'prospekte' }),
  { id: id('kantine-theke'), ort: 'park-kantine.ausgabe', platz: 'buffet', was: 'food', name: 'Ausgabe', zeichen: 'teller', wenn: () => !fremd(), tun: { karte: KARTE.id } },
  ...luecken,
  { id: id('palette'), ort: 'park-lager.rampe', platz: 'palette', jede: true, name: 'Frischware', zeichen: 'hand', wenn: k => k.l.min < 375 && (betrieb(k)?.warenweg.heute.angeliefert ?? 0) > 0, rede: [{ sagt: 'Eine Palette Frischware, um fünf gekommen. Jemand muss sie abladen, bevor der Salat müde wird. Zwei Leute, viele Kisten.', wahl: [{ text: 'Mit anpacken.', tun: { aktivitaet: id('anpacken') } }, { text: 'Im Weg stehen.', sagt: 'Das macht schon einer.' }] }] },
  muetze(1, 'park.kesselplatz', 'sitz', 3, 'Unter der Bank am Kesselplatz. Noch warm. Nein, das ist der Dampf.'), muetze(2, 'park.fabrikhof', 'sitz', 2, 'Auf dem Fabrikhof. Jemand hat Popcorn darin gesammelt.'), muetze(3, 'park.verteilerplatz', 'sitz', 4, 'Am Verteilerplatz. Eine Taube schaut euch nach.'), { ...muetze(4, 'park-giesshalle', 'sitz', 0, 'In der Gießhalle, sauber zusammengelegt. Der war ordentlich und vergesslich.') },
  { id: id('zeichnung'), karte: 'park', at: [277.5, 389.5], name: 'Kinderzeichnungen', zeichen: 'stern', klein: true, zeichne: { form: 'schild', farbe: '#FFE58A' }, wenn: k => ['haengt', 'wand'].includes(wahl(k, 'samuel')) && seit(k, 'samuel') >= 1, tun: { sagt: k => (wahl(k, 'samuel') === 'wand' ? 'Vierzehn Bilder vom Tor. Auf neun steht Samuel davor, einmal mit Flügeln. Auf einem seid ihr. Ihr habt sehr viele Zähne.' : 'Das Tor, drei Farben, und davor ein Mann, drei Meter groß. Er sagt auf dem Bild „Guten Morgen“. Rechts unten: „für samuel“.') } },
  { id: id('boot'), ort: 'park-kontorhaus.anleger', platz: 'einstieg', name: 'Bootsschild', zeichen: 'stern', klein: true, zeichne: { form: 'schild', farbe: '#9fd0ea' }, wenn: k => !!BOOTE[wahl(k, 'fiete')], tun: { sagt: k => `Am Bug steht in weißer Farbe „${BOOTE[wahl(k, 'fiete')]}“. Darunter, durchgestrichen, eine Sieben.` } },
  { id: id('spind'), ort: 'park-gaenge.umkleiden', platz: 'spind', i: 2, name: 'Euer Spind', zeichen: 'stern', wenn: { flag: id('spind') }, rede: [{ sagt: k => `Spind Nummer drei. Auf dem Schild steht „Die Rüthers“. Daneben hat einer mit Bleistift ergänzt: „${(mein(k).einsaetze || k.s.zaehler[id('einsatz')] || 0) >= 3 ? 'packen mit an' : 'fragen wenigstens'}“.`, wahl: [{ text: 'Arbeitskleidung herausnehmen.', wenn: k => !hat(k.s, id('warn')), sagt: 'Latzhose, blau. In Blau fragt einen keiner, wohin man will.', wirkung: { gib: { [id('warn')]: 1 } } }, { text: 'Zumachen. Klemmt.' }] }] },
];

const DAUER = { form: 'dauer', haltung: 'steht' };
export const aktivitaeten = {
  ...Object.fromEntries(Object.entries(EINSATZ).map(([t, [text]]) => [id(`einspringen-${t}`), { ...DAUER, name: 'Einspringen', knopf: 'Einspringen', text, min: 30, sek: 12, wirkt: { erholung: -8, laune: 6 }, ende: geholfen, abbruch: k => { k.meld.push({ art: 'text', text: 'Ihr geht. Das Schild steht wieder da.' }); } }])),
  [id('vertretung')]: { ...DAUER, name: 'Am Bedienstand', ort: 'park-turbinenhalle', text: 'Grün heißt weg. Ines sitzt vorn, erste Reihe, und schaut euch an, als hättet ihr das noch nie gemacht. Ihr zählt zwanzig Köpfe. Dann Grün.', min: 10, sek: 10, wirkt: { laune: 8 }, ende: k => { merk(k, 'ines').vertreten = 1; wirke({ effekt: { art: 'jubelt', gruppe: true }, tagebuch: 'Volldampf selbst gestartet. Vorn saß Ines und hat zum ersten Mal in vier Jahren geschrien.' }, k); k.meld.push({ art: 'text', text: 'Der Zug ist zurück. Ines steigt aus, geht drei Schritte geradeaus und dann noch einen zur Seite.' }); } },
  [id('ersthelfer')]: { ...DAUER, name: 'Erste-Hilfe-Kurs', ort: 'park-medizin-1', text: 'Hatun zählt laut. Dreißigmal drücken, zweimal atmen. Volker bleibt ruhig. Dann der Defibrillator: Er redet, ihr tut, was er sagt.', min: 20, sek: 10, wirkt: { laune: 4 }, ende: { gib: { [id('anstecker')]: 1 }, tagebuch: 'Erste-Hilfe-Kurs bei Hatun bestanden. Volker lebt.' } },
  [id('anpacken')]: { ...DAUER, name: 'Paletten abladen', ort: 'park-lager', text: 'Kiste, Zettel, Rollwagen. Kiste, Zettel, Rollwagen. Nach der zwanzigsten Kiste grüßt ihr den Salat.', min: 15, sek: 8, wirkt: { satt: -6, laune: 4 }, ende: k => { ruf(k, 3); wirke({ zaehle: id('einsatz'), tagebuch: 'Vor sechs Uhr morgens Frischware abgeladen. Die Rampe hat genickt.' }, k); k.meld.push({ art: 'text', text: 'Um sechs ist die Rampe leer. Einer nickt euch zu. Mehr gibt es hier nicht, und das ist viel.' }); } },
};
export const dinge = {
  [id('ring')]: { name: 'Ring aus der Wäsche', text: 'Neu, schmal, in Seidenpapier. Er roch nach Weichspüler und gehört jemandem in Größe L.', stapel: 1, zeichne: { form: 'ring', farbe: '#F2C94C' } },
  [id('muetze')]: { name: 'Fünfte Schiebermütze', text: 'Frau Tadsen weiß von nichts. Im Reich der Maschinen halten einen damit alle für einen Kollegen.', platz: 'kopf', tags: ['kopfbedeckung', 'park-kostuem'], stapel: 1, zeichne: { form: 'kappe', farbe: '#6B665C' } },
  [id('weste')]: { name: 'Weste mit Zahnradknöpfen', text: 'Von Tilda. Zwölf Knöpfe, einer dreht sich wirklich.', platz: 'oben', tags: ['park-kostuem', 'schick'], stapel: 1, zeichne: { form: 'hemd', farbe: '#5B4636' } },
  [id('warn')]: { name: 'Latzhose in Arbeitsblau', text: 'Mit Kugelschreiber. Wer sie trägt, wird nach dem Weg gefragt und nie danach, was er hier will.', platz: 'oben', tags: ['kittel', 'park-kostuem'], stapel: 1, zeichne: { form: 'hemd', farbe: '#2C5C8F' } },
  [id('anstecker')]: { name: 'Anstecker Ersthelfer', text: 'Ein weißes Kreuz auf Grün. Hatun sagt: Tragen verpflichtet.', stapel: 1, zeichne: { form: 'schild', farbe: '#3CA050' } },
  [id('ente')]: { name: 'Gummiente Nummer 361', text: 'Die eine, die zu viel ist. Schaut nach links.', stapel: 1, zeichne: { form: 'ball', farbe: '#F2C94C' } },
  [id('tasse')]: { name: 'Tasse mit eurem Namen', text: 'Steht in der Kantine ganz links. Ruther, ohne Punkte. Es war der gute Wille.', platz: 'hand', stapel: 1, zeichne: { form: 'krug', farbe: '#FFFFFF' } },
};
export const sammlungen = { [NAMEN]: { name: 'Namen, die man kennt', text: 'Siebenhundert Leute arbeiten im Park. Diese hier haben euch ihren Namen gesagt.', eintraege: menschen.map(f => f.eintrag), belohnung: [
  { ab: 6, text: 'In der Kantine steht eine Tasse mit eurem Namen', wirkung: { gib: { [id('tasse')]: 1 }, ruf: { personal: 3 } } }, { ab: 12, text: 'Ein eigener Spind in den Umkleiden', wirkung: { flag: id('spind'), ruf: { personal: 5 } } }, { alle: true, text: 'Alle Namen', wirkung: { ruf: { personal: 15 }, tagebuch: 'Wir kennen alle beim Namen. Im Gang hat einer gepfiffen, und acht haben sich umgedreht. Wir auch.' } }] } };
export const zustaende = { [id('knapp')]: { name: 'Zu wenig Personal', art: 'schlecht', gruppe: true, wenn: () => hier.knapp > 0 && hier.wartet, warte: 1.7, tagebuch: 'Es dauerte ewig. Es fehlte einfach jemand.', sprueche: { alle: ['Da fehlt einer. Das sieht man.', 'Der rennt. Der rennt wirklich.', 'Soll ich helfen? Ich kann Teller.'] } } };

// ---------- Der Tag ----------
const E = (n, name, um, dauer, mehr = {}) => ({ id: id(n), name, um, dauer, ...mehr });
export const ereignisse = [E('anlieferung', 'Anlieferung an der Rampe', '05:30', 30), E('frueh', 'Frühschicht in den Umkleiden', '06:30', 15), E('pruefung', 'Jede Bahn wird geprüft, dann Leerfahrt', '07:00', 60), E('rundgang', 'Rundgang mit Herrn Kallmeyer, Start am Stahltor', '08:30', 115), E('spaet', 'Schichtwechsel, die Spätschicht kommt', '13:00', 20), E('nachtschicht', 'Schichtwechsel zur Nacht', '22:00', 20),
  E('ines-faehrt', 'Ines fährt mit', '06:50', 11, { tage: [] }), // löst das Gespräch mit ihr aus (vorn.js): So lange steht sie nicht am Pult
  E('fest', 'Betriebsfest in der Kantine', '20:30', 150, { tage: [], text: 'In der Kantine geht die Musik an. Betriebsfest.', wirkung: { ton: 'win' }, darin: [{ id: id('fest-rede'), name: 'Dr. Krug singt', ab: 60, dauer: 5, text: 'Dr. Krug singt. Es ist verschlüsselt.' }] })];

// Wo Gäste bedient werden: Bereich → Station, dazu das ganze Haus, wenn nur eine Station darin arbeitet. Steht die Gruppe dort und fehlt jemand, dauert alles länger (Zustand knapp)
const BEDIENT = Object.keys(PLAN).filter(s => s === 'kantine' || ['Restaurants, Bars, Cafés', 'Shops', 'Eingang und Information', 'Hotels'].includes(S[s].bereich)), hausVon = s => PLAN[s].orte[0]?.[0].split('.')[0];
const ORT_ZU = new Map(BEDIENT.flatMap(s => [...PLAN[s].orte.map(([o]) => [o, s]), ...(BEDIENT.filter(t => hausVon(t) === hausVon(s)).length === 1 && hausVon(s) !== 'park' ? [[hausVon(s), s]] : [])]));
const bau = ort => (ort || '').split('.')[0].replace(/-(og\d|ug)$/, ''), wartet = haus => [...REG.karten.values(), ...[...REG.aktivitaeten.values()].filter(q => q.form === 'anstehen')].some(q => bau(q.ort) === haus); // Der Zustand sagt „ihr wartet länger“: nur dort, wo man auf etwas warten kann
function wo(k) { const s = [...k.orte].map(o => ORT_ZU.get(o)).find(Boolean); hier.knapp = s ? fehlt(k, s) : 0; hier.wartet = !!s && wartet(bau(hausVon(s))); }

const GEDULD = 45; // Minuten unterbesetzt am Tag, bis es der Laune schadet, je Station einmal am Tag
export function minute(k) {
  const M = mein(k), b = betrieb(k); if (!b) { hier.knapp = 0; return; }
  wo(k);
  if (M.tag !== k.l.tag) { M.tag = k.l.tag; M.knapp = {}; }
  const l = b.personal.unterbesetzt; let schlecht = 0;
  for (const s of l) if ((M.knapp[s] = (M.knapp[s] || 0) + 1) === GEDULD) schlecht++;
  if (schlecht && chef(k)) ruf(k, -Math.min(2, schlecht)); // erst wer den Park übernommen hat, ist auch schuld
  if (k.s.flags[id('fest-tag')] === k.l.tag && k.l.min >= 1230 && k.l.min < 1235 && k.s.eigen[id('fest')]?.tag !== k.l.tag) wirke({ loese: { [id('fest')]: 150 } }, k);
}
export const karten = [KARTE];
