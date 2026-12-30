// Park-Welt, Paket „dschungel“: Dschungelabenteuer lebt. Arbeitsanweisung: docs/park/welt.md, Übergabe: docs/park/dschungel.md
// leute.js (Figuren), tiere.js (Figurentechnik), pfad.js (Forscherbuch, Fotos, Lagerfeuer), funde.js (versteckte Szenen), haeuser.js (Information, Galerie der Pyramide); das Bild macht js/park/bild/dschungel.js
import bild, { fruehling } from '../bild/dschungel.js';
import { schritt, zeigSchritt, spurZu, naechstes, hatte, SEITEN } from './gemein.js';
import { LEUTE, ORTE_DER_LEUTE } from './leute.js';
import { TIERE, PLAETZE } from './tiere.js';
import { FUNDE } from './funde.js';
import { schleusenklang } from '../polar/klang.js';
import { NICHT_IM_PROGRAMM } from '../../ibiza/wege.js';
import { HAUSLEUTE, HAUSPLAETZE, HAUSPUNKTE, HAUSKLANG, AHNENALBUM } from './haeuser.js';
import { PUNKTE, AKTIVITAETEN, FOTOS, FARN, BLUETEN, GESCHICHTEN } from './pfad.js';

const eintrag = ({ id, name, text, hinweis, bild: b }) => ({ id, name, text, hinweis, ...(b && { bild: b }) });
const TIERTEXT = { // Name, was im Album steht, Hinweis solange es fehlt
  tukan: ['Tukan', 'Verbeugt sich. Klemmt.', 'Rechts vom Forscherlager.'], affe: ['Kapuzineraffe', 'Alles, was kalt ist, ist seins.', 'Am Säulenhof hinter dem Wurzeltunnel. Dosen festhalten.'], katze: ['Schwarze Katze', 'Schnurrt in zwei Gängen.', 'Am Weg zwischen Schlucht und Tempelplatz.'],
  faultier: ['Faultier', 'Ein Meter am Tag. Mit Pause.', 'Am Pfad der Ahnen, jeden Tag ein Stück weiter.'], python: ['Baumpython', 'Züngelt im Takt.', 'An der Bambusbrücke. Es gibt kein Außenherum.'], frosch: ['Pfeilgiftfrosch', 'Blau, mit Punkten, zwinkert.', 'Vor dem Steinfrosch am kleinen Wasserfall. Nur wenn es nass ist, und der Nebelmeister kann nachhelfen.'],
  ameisen: ['Blattschneiderameisen', 'Tragen den Parkplan nach Hause.', 'Am Pfad der Ahnen, kurz vor dem Schweber.'], leguan: ['Leguan', 'Der Stein ist geheizt.', 'Am Tempelplatz, mittags bei klarem Himmel.'], papagei: ['Papagei „Protokoll“', 'Merkt sich alles bis morgen.', 'Im Forscherlager. Aufpassen, was man sagt.'],
  flughund: ['Flughund', 'Kopfüber ist auch eine Haltung.', 'Am Riesenbaum, wenn die Laternen an sind.'], krokodil: ['Krokodil', 'Zähne aus Gummi, Größe M.', 'Im Teich hinter dem Lager.'], kolibri: ['Kolibri', 'Ein Motor, kleiner als eine Erbse.', 'Vormittags am Nordende des Tempelpfads.'], spatz: ['Spatz', 'Der einzige echte Vogel im Dschungel.', 'Vor dem Expeditionscafé. Krümel streuen, still sitzen.'],
};
const abmin = k => k.l.tag * 1440 + Math.floor(k.l.min);
const wald = (laut, x = {}) => ({ rauschen: { laut, hoch: 1800, tief: 6500, welle: 0.13, ...x } }), wasser = (laut, tief = 1500) => ({ rauschen: { laut, tief, welle: 0.08 } }), regen = laut => ({ wenn: { wetter: 'regen' }, rauschen: { laut, hoch: 700, tief: 5200 } });

for (const e of ['aufzug', 'abend', 'beute', 'schnapp', 'papa-da']) NICHT_IM_PROGRAMM.add(`dschungel-${e}`); // stellt nur Figuren um, ist kein Programmpunkt

export default {
  id: 'dschungel',
  figuren: [...LEUTE, ...HAUSLEUTE, ...TIERE], anhang: [...ORTE_DER_LEUTE, ...HAUSPLAETZE, ...PLAETZE], punkte: [...PUNKTE, ...HAUSPUNKTE], aktivitaeten: AKTIVITAETEN,
  dinge: {
    'dschungel-forscherbuch': { name: 'Forscherbuch', text: 'Fünf Seiten, fünf Zeichen. Ein Eselsohr.', bild: 'park/dschungel/buch', stapel: 1, benutzen: { bleibt: true, sagt: zeigSchritt, wirkung: spurZu } },
    'dschungel-wasser': { name: 'Volle Kalebasse', text: 'Teichwasser. Nicht für euch.', platz: 'hand', stapel: 1, bild: 'park/dschungel/kalebasse-voll', zeichne: { form: 'krug', farbe: '#C9843A' } },
    'dschungel-poncho': { name: 'Regenponcho', text: 'Mit Blattmuster, gratis. Von der Information Dschungel.', platz: 'oben', stapel: 5, zeichne: { form: 'hemd', farbe: '#7FB069' }, schutz: { nass: 0.25 } },
    'dschungel-hut': { name: 'Forscherhut', text: 'Ehrenmitglied der Expedition Morgenthau.', platz: 'kopf', stapel: 1, tags: ['sonnenschutz', 'expedition'], zeichne: { form: 'strohhut', farbe: '#D8B878' } },
  },
  zustaende: {
    'dschungel-beschlagen': { name: 'Linse beschlagen', art: 'schlecht', gruppe: true, sicht: { unscharf: 0.5 }, erklaert: 'Aus der Kälte in die Feuchte: Fünf Minuten lang wird kein Foto etwas.', sprueche: { alle: ['Ich seh nur Weiß.', 'Ist das Nebel oder meine Brille?'] } },
    'dschungel-expedition': { name: 'Expedition', art: 'gut', wenn: { traegt: 'dschungel-hut', ort: 'park.dschungel' }, wirkt: { laune: 4, erholung: 2 }, fund: 1.2, erklaert: 'Mit dem Hut gehört man dazu. Man sieht mehr.' },
  },
  sammlungen: {
    'dschungel-tiere': { name: 'Tiere im Dschungel', text: 'Dreizehn Stück. Zwölf haben einen Motor.', eintraege: Object.entries(TIERTEXT).map(([id, [name, text, hinweis]]) => ({ id: `dschungel-t-${id}`, name, text, hinweis, bild: `park/dschungel/${id}` })), belohnung: [{ ab: 6, text: 'Sechs Tiere', wirkung: { sats: 600 } }, { alle: true, text: 'Alle dreizehn. Frau Elster applaudiert, leise.', wirkung: { sats: 2000, laune: 8 } }] },
    'dschungel-fotos': { name: 'Dschungelbilder', text: 'Motive, die es nur zu ihrer Zeit gibt.', eintraege: [...FOTOS.map(eintrag), FARN], belohnung: [{ ab: 5, text: 'Fünf Bilder', wirkung: { sats: 600 } }, { alle: true, text: 'Ein ganzes Album Dschungel', wirkung: { sats: 2000, laune: 8 } }] },
    'dschungel-funde': { name: 'Versteckte Stellen', text: 'Lindwurms Karte, von euch vervollständigt.', eintraege: FUNDE.map(eintrag), belohnung: [{ ab: 7, text: 'Die halbe Karte', wirkung: { sats: 800 } }, { alle: true, text: 'Die Karte ist fertig. Lindwurm muss sich setzen.', wirkung: { sats: 2500, laune: 8 } }] },
    'dschungel-ahnen': AHNENALBUM,
    'dschungel-geschichten': { name: 'Geschichten am Feuer', text: 'Jeden Abend eine.', eintraege: GESCHICHTEN, belohnung: [{ alle: true, text: 'Alle vier Geschichten. Ottokar schwört, sie sind wahr.', wirkung: { sats: 500 } }] },
    'dschungel-blueten': { name: 'Frühlingserwachen', text: 'Blüten, die nur kommen, wenn die Leitung den Frühling ausruft.', wenn: k => fruehling(k.s), eintraege: BLUETEN.map(eintrag), belohnung: [{ alle: true, text: 'Alle vier Blüten', wirkung: { sats: 800, laune: 6 } }] },
  },
  ereignisse: [
    // Wer zu Fuß kommt, muss vorher los: Die Trommler ziehen zwanzig Minuten vor der Zeremonie quer durch den Dschungel, die Expedition geht zum Feuer, bevor es brennt
    { id: 'dschungel-aufzug', name: 'Die Trommler ziehen los', um: ['11:10', '14:10', '17:10'], dauer: 33, still: true, wenn: { nicht: { wetter: 'gewitter' } } },
    { id: 'dschungel-abend', name: 'Die Expedition geht zum Feuer', um: '18:05', dauer: 130, still: true, wenn: { nicht: { wetter: ['regen', 'gewitter'] } } },
    { id: 'dschungel-trommeln', name: 'Trommeln am Tempelplatz', um: ['11:30', '14:30', '17:30'], dauer: 12, still: true, ort: 'park.tempelplatz', wenn: { nicht: { wetter: 'gewitter' } }, wirkung: [{ wenn: { ort: 'park.dschungel' }, wirkung: { sagt: 'Vom Tempelplatz ruft die große Trommel. Es steht noch eine frei.' } }] },
    { id: 'dschungel-lagerfeuer', name: 'Lagerfeuer im Forscherlager', um: '18:30', dauer: 105, still: true, ort: 'park.weg-der-vergessene-tempel-3', wenn: { nicht: { wetter: ['regen', 'gewitter'] } }, wirkung: [{ wenn: { ort: 'park.tempelpfad' }, wirkung: { sagt: 'Im Forscherlager brennt das Feuer. Einer rückt zur Seite.' } }] },
    { id: 'dschungel-erwacht', name: 'Das Idol ist wach', text: 'Der Dschungel läuft golden an. Alle Trommeln zum Tempelplatz!', chance: 0, dauer: 30, ort: 'park.tempelplatz' },
    { id: 'dschungel-nebelstoss', name: 'Alle Düsen auf', text: 'Zweiundsechzig Düsen gleichzeitig. Man sieht die Hand vor Augen, mehr nicht.', chance: 0, dauer: 12, ort: 'park.tempelpfad' },
    { id: 'dschungel-beute', name: 'Der Affe hat eine Dose', chance: 0, still: true, dauer: 240 }, { id: 'dschungel-schnapp', name: 'Schnapp', chance: 0, still: true, dauer: 1 },
    { id: 'dschungel-papa-da', name: 'Herr Pohl ist wieder da', chance: 0, still: true, dauer: 600 },
  ],
  // Klang je Gassenstück: Die Lautstärke wächst mit jedem Schritt hinein und fällt mit jedem hinaus; Trommeln, Rufe und den Sturz spielt die Bildschicht nach Entfernung
  orte: {
    ...HAUSKLANG,
    'park.dschungel': { klang: [regen(0.5), { wenn: { zeit: ['19:00', '05:00'] }, ...wald(0.2, { hoch: 3600, tief: 7800, welle: 0.9 }) }, wald(0.26)] },
    'park.weg-netzmachergasse-4': { klang: [regen(0.34), wald(0.15)] }, 'park.tor-dschungel': { klang: [wald(0.16, { tief: 3000 })] }, 'park.weg-pfad-der-ahnen-1': { klang: [regen(0.45), wald(0.22)] },
    'park.weg-der-vergessene-tempel-1': { klang: [wasser(0.5)] }, 'park.weg-der-vergessene-tempel-2': { klang: [wasser(0.26, 2200)] }, 'park.weg-pfad-der-ahnen-2': { klang: [wasser(0.4)] },
    'park.weg-tempelring-2': { klang: [wasser(0.32, 1100)] }, 'park.weg-tempelring-3': { klang: [wasser(0.55, 1100)] }, 'park.weg-tempelring-4': { klang: [wasser(0.32, 1100)] },
    'park.weg-schlucht-1': { klang: [wald(0.17)] }, 'park.tor-schlucht': { klang: [{ rauschen: { laut: 0.2, hoch: 2600, tief: 7000, welle: 0.5 } }] },
    'park.weg-eisspalte-1': { klang: [{ ...wald(0.18), musik: { ...schleusenklang(0).musik, laut: 0.35 } }] }, // vor der Klimaschleuse: Die Trommeln, die drinnen verklingen, hört man hier zuerst. Ab dem Tor klingt sie nach dem Paket polar
  },
  umwelt: [{ wenn: { ort: 'park.dschungel', draussen: true, nicht: { wetter: 'gewitter' } }, wirkt: { erholung: 2 } }],
  sprueche: [
    { wenn: { ort: 'park.tor-dschungel' }, wer: 'christian', sagt: 'Hier muss mal einer die Wurzeln schneiden.' }, { wenn: { ort: 'park.tor-dschungel' }, wer: 'hildegard', sagt: 'Feucht ist das. Das zieht in die Knie.' },
    { wenn: { ort: 'park.weg-eisspalte-2' }, wer: 'viktor', sagt: 'Warm, kalt, warm, kalt. Das ist quasi Duschen.' }, { wenn: { ort: 'park.weg-eisspalte-3' }, wer: 'micha', sagt: 'Die Trommeln sind weg. Man hört nichts. Unheimlich.' }, { wenn: { ort: 'park.weg-eisspalte-1' }, wer: 'ramona', sagt: 'Erst die Jacke aus, dann die Jacke an. Typisch.' },
    { wenn: { ort: 'park.tor-schlucht' }, wer: 'micha', sagt: 'Hinten Dampf, vorne Vögel. Wer hat das geplant?' }, { wenn: { ort: 'park.tor-schlucht' }, wer: 'christian', sagt: 'Der Dampf ist umsonst. Der Dschungel nicht.' },
    { wenn: { ort: 'park.weg-tempelring-3' }, wer: 'viktor', sagt: 'Da fallen Leute ins Wasser. Freiwillig.' }, { wenn: { ort: 'park.weg-tempelring-3' }, wer: 'christian', sagt: 'Zehn Plätze, alle voll. So fällt man richtig.' },
    { wenn: { ereignis: 'dschungel-erwacht', ort: 'park.dschungel' }, wer: 'hildegard', sagt: 'Kind, was hast du jetzt wieder angefasst?' }, { wenn: { ereignis: 'dschungel-erwacht', ort: 'park.dschungel' }, wer: 'micha', sagt: 'Das lade ich hoch. Das glaubt mir keiner.' },
    { wenn: { ort: 'park.dschungel', flag: { 'dschungel-nebel': 2 } }, wer: 'ramona', sagt: 'Wo seid ihr? Sagt mal alle was.' }, { wenn: k => fruehling(k.s) && k.orte?.has?.('park.dschungel'), wer: 'hildegard', sagt: 'Die Blüten sind echt. Ich hab eine angefasst.' },
    ...SEITEN.slice(1).map((S, i) => ({ wenn: k => schritt(k) === i + 1 && k.orte?.has?.('park.dschungel'), wer: ['christian', 'viktor', 'hildegard', 'micha', 'christian'][i], sagt: `Im Buch steht: „${S.vers}“` })),
  ],
  planEbenen: (karte, k) => (karte !== 'park' ? [] : [
    ...(naechstes(k.s) ? [{ id: 'dschungel-plan-buch', name: 'Forscherbuch: nächstes Zeichen', farbe: '#FFD75E', punkte: [naechstes(k.s)] }] : []),
    ...(FUNDE.some(f => hatte(k, 'dschungel-funde', f.id)) ? [{ id: 'dschungel-plan-funde', name: 'Dschungel: gefunden', farbe: '#3FC1B0', punkte: FUNDE.filter(f => hatte(k, 'dschungel-funde', f.id)).map(f => f.at) }] : [])]),
  on: {
    ort(k, ort) {
      if (ort === 'park.weg-eisspalte-2') k.s.heute.n['dschungel-schleuse'] = (k.s.heute.n['dschungel-schleuse'] || 0) + 1; // Knut zählt mit
      if (ort.startsWith('park.weg-nordlichtgasse')) k.s.flags['dschungel-kalt'] = abmin(k);
      if (ort === 'park.weg-eisspalte-1' && abmin(k) - (k.s.flags['dschungel-kalt'] ?? -999) < 12) { delete k.s.flags['dschungel-kalt']; k.s.zust['dschungel-beschlagen'] = k.l.ms + 5 * 5000; k.meld.push({ art: 'text', text: 'Warme, feuchte Luft. Die Linse beschlägt.' }); }
    },
  },
  schichten: [bild],
};
