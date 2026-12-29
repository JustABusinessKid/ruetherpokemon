// Ibiza-Welt: Eigenleben. Wer stehen bleibt, geht nach etwa einer Minute seinen Gewohnheiten nach (welt.js ruft takt je Trupp, den man nicht steuert).
// Er geht sichtbar hin (Reise im Schritt), sitzt, liegt oder steht dort, und was er dabei bekommt, ist echt: Pegel, Hunger, Sachen, Sats, Netz, Platz in
// der Schlange. Wer zu ihm wechselt oder „Alle“ drückt, hört einen Satz und bekommt, was er bis dahin hat (heim).
// Gewohnheit: { id, name (zum …), wo: ['ort:art der Stelle'], wenn, hin, da, heim: Sätze, je: Urlaubsminuten je Portion, mal: so viele Portionen,
//   wirkt: Wirkung je Portion | (k, E) → { wirkung, fakt, heim }, fakt: Text oder (n) → Text (die Meldung), buch: Tagebuch, tag: so oft am Tag (Vorgabe 2),
//   ding: [Form, Farbe] (in der Hand und am Gesicht), vor: geht allem vor, trocken: nie nah am Wasser, bei Sonne lieber im Schatten, zu: neben eine Figur mit diesem Merkmal (sie kommt dazu und sagt ruf), drin: was er statt hin sagt, wenn er schon in einem Haus ist, akt: Aktivität, mit: nur, wo gerade einer steht, den wen meint (allein verkauft und streitet man nicht) }
import * as K from './kern.js';
import * as F from './figuren.js';
import { WLAN, balken } from './familie/ruethers.js';
import { schattenVon, sonnig } from './strand/haut.js';

const RUHE = 60_000, NOCHMAL = 20_000, WEIT = 70, NASS = 6; // ms der Weltuhr, bis einer losgeht · bis er es noch einmal versucht · Umkreis in Feldern um die Stelle, an der man ihn stehen ließ · so weit bleibt Viktor vom Wasser weg
const BIER = ['krug', '#F0C23C'], HANDY = ['handy', '#9fd0ea'], TELLER = ['teller', '#E0A860'], TASCHE = ['tasche', '#E0634C'], GLAS = ['glas', '#F2A0B5'], BUCH = ['buch', '#B03B2B'], SCHIRM = ['schirm', '#3FC1B0'];
const DRIN = ' la-sal.tische-ost:sitz sa-prunera.tische-nord:sitz portofino.halle:sitz kongress:sitz spa.empfang:sitz nassau.lounge:sitz nassau-tanit:sitz xtra-time.lounge:sitz'; // Räume, in denen es sonst nur Stühle gibt: Hinsetzen geht dort auch
const LEUTE = ['barkeeper', 'kellner'], GAST = ['gast'];
export const G = (id, name, wo, x) => ({ id, name, wo: wo ? wo.split(' ').map(o => o.split(':')) : [], je: 12, mal: 3, tag: 2, hin: [], da: [], heim: [], ...x });
const heute = (k, key) => k.s.einmal[key] !== k.l.tag; // höchstens ein Kauf am Tag
const eins = (k, l) => l[Math.floor(k.rng() * l.length)];

// ---------- Was jeder von sich aus tut ----------
export const GEWOHNHEITEN = {
  christian: [
    G('theke', 'zur Theke', 'bossa:theke shake-it:theke olivera:theke xtra-time-terrasse:sitz gavina:sitz lobby-palace.bar:theke xtra-time.bar:theke xtra-time.podest:theke savina.savina:theke', { wenn: { wert: { pegel: { bis: 69.99 } } }, ding: BIER, wen: LEUTE,
      hin: ['Ich schau nur kurz, was der Kurs macht. An der Theke.', 'Ich geh mal eben vor. Eins bestellen. Höchstens.'], da: ['Eins. Höchstens.', 'Plus 70 Prozent. Noch eins.', 'Du kennst Bitcoin nicht? Setz dich.'],
      wirkt: { pegel: 13, laune: 2, zaehle: 'leben-bier' }, fakt: n => `${n} Bier an der Theke`, heim: ['Der Herr neben mir kauft jetzt auch Bitcoin. Und Bier.', 'Ich bin hier Stammgast. Seit eben.'], buch: 'Christian kurz stehen lassen. Er stand dann an der Theke.' }),
    G('kurs', 'den Kurs prüfen', 'platz-lobby-west:treff rondell:treff kreisel:treff bruecke:treff baumplatz:treff kinder-terrasse:treff zierbecken:treff lobby-palace.sitzgruppe:sitz savina.halle:sitz' + DRIN, { wenn: { sats: 70 }, ding: HANDY, je: 15, mal: 1, tag: 1,
      hin: ['Hier drüben lädt der Kurs besser.'], da: ['Rot heißt nur, dass Grün noch kommt.', 'Nicht gucken. Halten.'], buch: 'Christian hat unbeaufsichtigt gehandelt.',
      wirkt: k => (k.rng() < 0.7 ? { wirkung: { sats: 70 }, fakt: 'Kurs gestiegen: +70 Sats', heim: 'Plus 70. Prozent, Sats, egal. Plus 70.' } : { wirkung: { sats: -70 }, fakt: 'Kurs gefallen: −70 Sats', heim: 'Das ist kein Verlust. Das ist ein Einstieg.' }) }),
    G('liege', 'auf eine Liege', 'garten-palace:liege pool-ovalada:liege pool-palace:liege kinder-liegewiese:liege garten-white-island:liege', { wenn: { zeit: ['12:30', '18:00'], wetter: 'schoen', wert: { sonne: { bis: 55 } } }, ding: null,
      hin: ['Ich mach kurz die Augen zu. Der Markt schläft auch.'], da: ['Ich schlafe nicht. Ich halte.', 'Chrrr. Einundzwanzig Millionen. Chrrr.'], wirkt: { erholung: 3, pegel: -5, kater: -5 }, fakt: 'ausgeschlafen', heim: ['Hab ich was verpasst? Der Kurs?'], buch: 'Christian hat auf einer Liege den Markt verschlafen.' }),
  ],
  hildegard: [
    G('schlange', 'zur Schlange vor dem La Sal', 'la-sal-terrasse:schlange', { akt: 'gastro-anstehen', at: [56, 49], vor: true, tag: 1, wenn: { zeit: [['05:45', '09:30'], ['12:15', '14:15'], ['17:45', '20:45']], einmal: 'gastro-dran' }, ding: TASCHE,
      hin: ['Ich stell mich schon mal an. Einer muss ja.'], da: ['Vordrängeln? Nicht mit mir, junger Mann.'], fakt: 'Platz in der Schlange vor dem La Sal', heim: ['Ich halte uns den Platz. Trödelt nicht.'], buch: 'Hildegard stand schon an, bevor jemand Hunger hatte.' }),
    G('stullen', 'Stullen schmieren', 'la-sal-terrasse:sitz portofino-terrasse:sitz sa-figuera:sitz lobby-palace.salinas:sitz savina.savina:sitz la-sal.tische-ost:sitz sa-prunera.tische-nord:sitz', { wenn: { zeit: ['08:00', '21:30'] }, ding: ['broetchen', '#E0A860'], je: 15, mal: 2, tag: 1,
      hin: ['Ich schmier euch was. Ihr seht dünn aus.'], da: ['Das schmeißen die sonst weg.', 'Viktor isst ja nur M&Ms. Von 2019.'], wirkt: { gib: { 'familie-stulle': 1 } }, fakt: n => `${n > 1 ? `${n} Stullen` : 'eine Stulle'} in der Tasche`, heim: ['Ich hab euch was geschmiert. Keine Widerrede.'], buch: 'Hildegard hat in der Wartezeit Stullen geschmiert.' }),
    G('bank', 'sich hinsetzen', 'garten-palace:sitz rondell:sitz garten-white-island:sitz lobby-palace.sitzgruppe:sitz savina.halle:sitz lobby-palace.eingang:sitz' + DRIN, { ding: TASCHE, wen: GAST,
      hin: ['Ich setz mich mal. Lauft ihr nur.'], da: ['Der Junge hat bestimmt keine Mütze auf.', 'Wo die wohl stecken?', 'Sie haben auch Enkel? Meine essen nichts.'], wirkt: (k, E) => ({ wirkung: { erholung: 2, laune: 1 }, fakt: E.fig ? 'Bekanntschaft im Sitzen gemacht' : 'ausgeruht', heim: E.fig ? 'Die Dame neben mir hat drei Enkel. Alle mit Beruf.' : 'Da seid ihr ja. Ich hab mir schon Sorgen gemacht.' }), buch: 'Hildegard hat sich hingesetzt und sich Sorgen gemacht.' }),
    G('kaffee', 'auf einen Kaffee', 'lobby-palace.piacere:theke kongress.foyer:theke toni-gos-shack:treff', { wenn: { zeit: ['08:00', '18:00'] }, ding: ['glas', '#8A5D36'], wen: LEUTE, je: 12, mal: 2, tag: 1,
      hin: ['Nur ein Tässchen. Und was für die Tasche.'], da: ['Zwei Stück. Eins für den Heimweg.'], wirkt: { laune: 2, gib: { 'strand-kuchen': 1 } }, fakt: n => `${n > 1 ? `${n} Stück` : 'ein Stück'} Kuchen in Servietten`, heim: ['Hier, Kuchen. Der war eh offen.'], buch: 'Hildegard hat Kuchen in Servietten gerettet.' }),
  ],
  micha: [
    G('netz', 'Netz suchen', '', { ding: HANDY, je: 8, mal: 1, tag: 5, buch: 'Micha hat allein nach Netz gesucht.', hin: ['Ich such mal eben Netz.', 'Da drüben war gerade ein Balken.', 'Update. Ich brauch nur kurz Netz.'], da: ['Nicht bewegen. Ich hab was. Nein.'],
      ziele: k => WLAN.filter(q => heute(k, `leben-netz-${q.id}`)).map(q => [q.stelle.ort, q.stelle.platz, q.stelle.was, q.stelle.i ?? 0]), // jeden Messpunkt einmal am Tag
      wirkt: (k, E) => {
        const i = WLAN.findIndex(q => q.stelle.ort === E.z.ort), w = WLAN[i], b = E.balken = balken(i, k.l.tag), neu = heute(k, 'familie-wlan-fund');
        return { wirkung: { einmal: [`leben-netz-${w.id}`, ...(b === 4 && neu ? ['familie-wlan-fund'] : [])], ...(b === 4 && { flag: { 'familie-wlan-ort': w.name }, laune: 5, ...(neu && { tagebuch: `Micha hat Netz gefunden: ${w.name}.` }) }) },
          fakt: b === 4 ? `volle Balken ${w.name}` : `${['kein Balken', 'ein Balken', 'zwei Balken', 'drei Balken'][b]} ${w.name}`, heim: b === 4 ? 'Volle Balken! Keiner redet. Ich lade.' : b === 3 ? 'Drei Balken. Es ist hier ganz in der Nähe.' : b ? 'Ein bisschen was. Wärmer wird es woanders.' : 'Nichts. Hier endet das Internet.' };
      } }),
    G('tausch', 'Filme tauschen', 'baumplatz:treff platz-lobby-west:treff kreisel:treff bruecke:treff kinder-terrasse:treff rondell:treff lobby-palace.sitzgruppe:sitz savina.halle:sitz', { ding: ['tuete', '#28282F'], je: 20, mal: 1, tag: 1, wen: GAST, mit: true,
      hin: ['Da wartet einer mit einem Stick.'], da: ['Das ist eine Sicherungskopie.', 'Kinoqualität. Man hört die Leute husten.'], wirkt: { gib: { 'familie-raubkopie': 1 } }, fakt: 'einen Film eingetauscht', heim: ['Getauscht. Der Ton ist ungarisch. Aber gut.'], buch: 'Micha hat am Treffpunkt Filme getauscht.' }),
    G('update', 'die PS3 abkühlen', 'garten-palace:sitz garten-nord:liege garten-white-island:sitz lobby-palace.sitzgruppe:sitz' + DRIN, { ding: HANDY, hin: ['Die PS3 braucht Luft. Ich auch.'], da: ['Update. Noch neun Stunden.', 'Nicht ausschalten steht da.', '41 Prozent. Nein. 40.'], wirkt: { erholung: 2, sonne: -3 }, fakt: 'Update bei 40 Prozent', heim: ['40 Prozent. Letzte Woche waren es 38.'], buch: 'Micha hat einem Ladebalken zugesehen.' }),
  ],
  ramona: [
    G('handel', 'zu den Verkäufern', '', { zu: 'strand-haendler', ruf: '400. Für die Dame 300.', wen: ['strand-haendler'], wenn: { sats: 150 }, ding: TASCHE, je: 14, mal: 1, tag: 1,
      hin: ['Ich guck nur, was die da haben.', 'Der da vorn hat Prozente. Das spür ich.'], da: ['300? Ich lach gleich. 100.', 'Das ist doch ein Faden. Da. Und da.'], buch: 'Ramona war kurz unbeaufsichtigt. Es hat 150 Sats gekostet.',
      wirkt: k => { const [d, t] = eins(k, [['strand-muschelkette', 'Muschelkette'], ['strand-tuch', 'Wickeltuch'], ['strand-ball', 'Wasserball'], ['zimmer-strohhut', 'Strohhut']]); return { wirkung: { sats: -150, gib: { [d]: 1 }, laune: 4, ruf: { familie: -1 } }, fakt: `${t} gekauft, 150 Sats weniger`, heim: 'Statt 400 nur 150. Eigentlich verdient.' }; } }),
    G('schaufenster', 'zu den Regalen', 'shop.mode:regal shop.regale:regal shop-wi.mode:regal shop-wi.regale:regal nassau.boutique:regal', { wenn: { sats: 120 }, ding: TASCHE, je: 14, mal: 1, tag: 1, hin: ['Ich fass das nur kurz an.'], da: ['Das gibt es zu Hause für die Hälfte.', 'Oh. Reduziert.'], buch: 'Ramona hat im Laden 120 Sats gespart. Sagt sie.',
      wirkt: k => { const [d, t] = eins(k, [['zimmer-magnet', 'Kühlschrankmagnet'], ['zimmer-esel', 'Plüschesel'], ['zimmer-schneekugel', 'Schneekugel']]); return { wirkung: { sats: -120, gib: { [d]: 1 }, laune: 3 }, fakt: `${t} gekauft, 120 Sats weniger`, heim: 'Das war runtergesetzt. Ich hab gespart.' }; } }),
    G('hemd', 'etwas verkaufen', 'platz-lobby-west:treff baumplatz:treff kreisel:treff bruecke:treff rondell:treff kinder-terrasse:treff lobby-palace.sitzgruppe:sitz savina.halle:sitz', { ding: ['tuete', '#F2C94C'], je: 16, mal: 1, tag: 1, wen: GAST, mit: true, hin: ['Ich hab da noch ein altes Hemd von Christian.'], da: ['Kaum getragen. Der schwitzt nur an Zahltagen.', '90. Weil Sie es sind.'],
      wirkt: { sats: 90, laune: 2 }, fakt: 'Christians altes Hemd verkauft: +90 Sats', heim: ['Christians altes Hemd ist weg. Er merkt nichts.'], buch: 'Ramona hat ein Hemd von Christian verkauft. 90 Sats.' }),
    G('drink', 'auf ein Glas', 'shake-it:theke olivera:theke bossa:theke gavina:sitz lobby-palace.lounge:sitz lobby-palace.bar:theke savina.savina:theke', { wenn: { wert: { pegel: { bis: 49.99 } } }, ding: GLAS, wen: LEUTE, mal: 2, hin: ['Eins mit Schirmchen. Ich hab Urlaub.'], da: ['Da fehlt das Schirmchen.', 'Bei uns kostet das zwölf Euro.'], wirkt: { pegel: 10, laune: 2 }, fakt: n => `${n > 1 ? `${n} Gläser` : 'ein Glas'} mit Schirmchen`, heim: ['Der Kellner sagt jetzt Frau Ramona. So gehört sich das.'], buch: 'Ramona hat an der Bar das Du angeboten bekommen. Abgelehnt.' }),
  ],
  viktor: [
    G('trocken', 'ins Trockene', 'garten-palace:sitz garten-nord:liege garten-palace:liege baumplatz:treff rondell:sitz kinder-terrasse:treff garten-white-island:liege garten-white-island:sitz lobby-palace.sitzgruppe:sitz savina.halle:sitz xtra-time.nischen:sitz' + DRIN, { trocken: true, ding: SCHIRM, drin: ['Hier drin ist es mir zu feucht. Ich setz mich um.'],
      hin: ['Hier ist mir zu viel Wasser. Ich geh.', 'Das Becken guckt mich an. Ich such mir was Trockenes.'], da: ['Kein Wasser in Sicht. Guter Platz.', 'Abstand ist auch Urlaub.', 'Luftfeuchtigkeit ist auch Wasser. Nur feiger.'], wirkt: { sonne: -8, nass: -20, erholung: 2 }, fakt: 'trocken geblieben', heim: ['Zwanzig Schritte bis zum Wasser. Das war knapp.', 'Trocken geblieben. Wie geplant.'], buch: 'Viktor hat den trockensten Platz der Anlage gefunden.' }),
    G('streit', 'diskutieren', 'platz-lobby-west:treff rondell:treff baumplatz:treff kreisel:treff kinder-terrasse:treff lobby-palace.rezeption:theke kongress.foyer:theke savina.rezeption:theke', { trocken: true, ding: BUCH, je: 18, mal: 1, wen: ['gast', 'personal'], mit: true, hin: ['Der da hat gerade etwas Falsches gesagt.'], da: ['Sie widersprechen sich. Ich warte.', 'Definieren Sie erst mal „all inclusive“.'], buch: 'Viktor hat diskutiert. Der andere wollte nur vorbei.',
      wirkt: k => (k.rng() < 0.6 ? { wirkung: { ruf: { personal: 1 }, laune: 4 }, fakt: 'eine Diskussion gewonnen', heim: 'Er hat mir recht gegeben. Nach vierzig Minuten.' } : { wirkung: { ruf: { personal: -1 }, laune: 2 }, fakt: 'eine Diskussion durch Abgang gewonnen', heim: 'Er ist gegangen. Also hatte ich recht.' }) }),
    G('mms', 'einen Vorrat holen', 'garten-palace:sitz rondell:sitz baumplatz:treff kreisel:treff garten-white-island:sitz lobby-palace.sitzgruppe:sitz lobby-palace.eingang:sitz savina.halle:sitz', { trocken: true, ding: ['tuete', '#B03B2B'], mal: 1, tag: 1, hin: ['Ich hab da noch was in der Jacke.'], da: ['2019. Ein trockener Jahrgang.'], wirkt: { satt: 6, gib: { 'familie-mms': 1 } }, fakt: 'M&Ms von 2019 in der Tasche', heim: ['Die grünen hab ich dir gelassen.'], buch: 'Viktor hat seinen Vorrat umgelagert.' }),
  ],
};
// Was jeden irgendwann trifft: Hunger, Sonne, Müdigkeit, Regen. Geht vor; der Satz dazu gehört trotzdem ihm
const HUNGER = { christian: 'Grundlage schaffen. Fürs nächste.', hildegard: 'Nur ein Häppchen. Ihr esst ja auch nichts.', micha: 'Das Buffet hat kein Passwort. Gut so.', ramona: 'Zweimal Nachtisch. Kostet dasselbe.', viktor: 'Essen ist trocken. Meistens.' };
const FRUEH = { christian: 'Zu früh ausgestiegen. Wie immer.', hildegard: 'Ich saß gerade erst. Na gut.', micha: 'Es hätte gleich geladen.', ramona: 'Ich hatte noch nicht mal gehandelt.', viktor: 'Ich war noch nicht fertig. Nie.' }; // geholt, bevor etwas dabei herauskam
const essen = { vor: true, ding: TELLER, mal: 2, je: 10, wen: ['kellner'], hin: ['Ich hol mir was. Bin gleich zurück.'], wirkt: { satt: 22, laune: 2 }, fakt: 'satt geworden', heim: ['Satt. Ihr habt was verpasst.'] };
export const FUER_ALLE = [
  G('regen', 'an eine Hauswand', 'vorfahrt-palace:treff vorfahrt-white-island:treff haus-personal:tuer haus-wing-2000:tuer haus-wing-3000:tuer haus-wing-4000:tuer haus-wing-5000:tuer haus-wing-6000:tuer haus-wing-9000:tuer haus-savina:tuer haus-kongress:tuer haus-spa:tuer haus-portofino:tuer haus-beachouse:tuer haus-nassau:tuer haus-nassau-tanit:tuer', { vor: true, regen: true, ding: SCHIRM, tag: 3, je: 1, mal: 40, wenn: { wetter: 'regen' }, hin: ['Es regnet. Ich stell mich unter.'], da: ['Hier tropft es nur ein bisschen.'], wirkt: { nass: -20 }, fakt: 'untergestellt', heim: ['Trocken. Fast.'] }),
  G('hunger', 'etwas essen', 'portofino-terrasse:sitz sa-figuera:sitz xtra-time-terrasse:sitz lobby-palace.piacere:theke xtra-time.tische:sitz savina.savina:sitz la-sal.tische-ost:sitz sa-prunera.tische-nord:sitz portofino.halle:sitz', { ...essen, wenn: { wert: { satt: { bis: 25 } } } }),
  G('hunger-ls', 'etwas essen', 'la-sal-terrasse:sitz', { ...essen, wenn: { wert: { satt: { bis: 25 } }, zeit: [['07:00', '10:30'], ['13:00', '15:00'], ['18:30', '21:30']] } }),
  G('rot', 'in den Schatten', 'garten-palace:liege garten-nord:liege rondell:sitz garten-palace:sitz garten-white-island:liege kinder-liegewiese:liege', { vor: true, tag: 1, wenn: { wert: { sonne: 75 } }, trocken: true, ding: SCHIRM, hin: ['Ich bin rot. Ich geh in den Schatten.'], da: ['Schatten. Endlich.', 'Nicht anfassen.'], wirkt: { sonne: -10 }, fakt: 'im Schatten abgekühlt', heim: ['Geht wieder. Nicht auf die Schulter klopfen.'] }),
  G('muede', 'hinlegen', 'garten-palace:liege kinder-liegewiese:liege garten-white-island:liege garten-nord:liege pool-ovalada:liege', { vor: true, wenn: { eins: [{ wert: { erholung: { bis: 15 } } }, { zustand: 'zimmer-muede' }], nicht: { wetter: 'regen' } }, ding: null, hin: ['Ich leg mich kurz ab.'], da: ['Chrrr.', 'Fünf Minuten. Oder fünfzig.'], wirkt: { erholung: 6, 'zimmer-muede': -5 }, fakt: 'ausgeruht', heim: ['Wer hat das Licht angemacht?'] }),
];
// Eine zweite Welt bringt ihre Liste und den Anfang der Kennung ihrer Familienfiguren mit: WELT.eigenleben = { gewohnheiten, alle, figur } (kern.js weltDef); ohne sie gilt das Resort
const alleVon = wer => { const E = K.weltDef().eigenleben; return [...((E?.gewohnheiten || GEWOHNHEITEN)[wer] || []), ...(E ? E.alle || [] : FUER_ALLE)]; };
export const figVon = wer => `${K.weltDef().eigenleben?.figur || 'familie-'}${wer}`;
const haupt = () => K.weltDef().haupt || 'out';
const HALTUNG = { liege: 'liegt', sitz: 'sitzt', theke: 'sitzt' };

// w = Zugriff auf den Trupp, der gerade rechnet (welt.js): orte, frei(), tuer() (wartet auf die anderen), kx(), lage(), karte(), figuren(), gitter(), ansicht(), fuehrer(), leer(ort, stelle), reiseNach, reise(),
// halt() (Reise zu Ende), setzePose, loesePose, akt(), starteAkt, fertig, sag, blase, effekt, figOrt, name(u), ruft(fig, minuten) (kommt her und bleibt so lange), teile(i) (einer geht allein), fuer(T, fn)
export function createEigenleben(w) {
  const sagt = (T, l) => { const u = w.fuehrer(); if (u && l?.length) w.ansicht()?.sagt(u.i, eins(w.kx(), l), 3200); };
  // Trifft er dort sich selbst (die gleichnamige Figur der Familie), wird es eng: solche Stellen lässt er aus, und kommt der andere dazu, geht er
  const doppelt = (wer, x, y, r) => { const p = w.figOrt(figVon(wer)); return !!p && p.karte === w.karte() && Math.hypot(p.x - x, p.y - y) < r; };
  const wasser = (x, y) => { const g = w.gitter(); for (let r = 2; r <= NASS; r += 2) for (let i = 0; i < 8; i++) if (g.wasser(x + Math.cos(i * Math.PI / 4) * r, y + Math.sin(i * Math.PI / 4) * r)) return true; return false; };
  const HOEFE = Object.values(w.orte).filter(O => O.tags.includes('verboten')), verboten = (x, y) => HOEFE.some(O => O.map === w.karte() && x >= O.rect[0] && x < O.rect[2] + 1 && y >= O.rect[1] && y < O.rect[3] + 1);
  const erlaubt = (ort, k) => !w.orte[ort].tags.includes('verboten') && !K.istDicht(ort) && K.zugang(ort, k).ok;
  const oft = (wer, H) => `leben-${wer}-${H.id}`;

  // Die nächste freie Stelle für eine Gewohnheit, zu der man zu Fuß und ohne Tür kommt. Erst messen (billig), dann von der nächsten an fragen, ob sie frei ist
  function platzFuer(H, u, anker, k) {
    const W = w.figuren(), L = w.lage(), karte = w.karte(), weit = (q, p) => Math.hypot(q.x - p.x, q.y - p.y), ich = w.figOrt(figVon(u.id));
    const daneben = platz => (platz === 'treff' ? [[0, 0], [1.3, 0.2], [-1.3, 0.2], [0.2, 1.3]] : platz === 'tuer' ? [[2, 1.2], [-2, 1.2], [3.2, 1.2], [-3.2, 1.2]] : [[0, 0]]); // am Treffpunkt ist auch neben dem anderen Platz; vor einer Tür steht man daneben
    const fern = q => weit(q, u) + (q.platz && q.platz !== H.wo[0]?.[1] ? 25 : 0) + (H.trocken && karte === 'out' && sonnig(L) && !schattenVon(L, q.x, q.y) ? 25 : 0) + (!H.vor && !HALTUNG[q.platz] && weit(q, u) < 5 ? 25 : 0); // nur dort weiter herumstehen, wo er schon steht, sieht nach nichts aus · die zuerst genannte Art von Platz ist ihm lieber: die Theke vor dem Tisch
    let l = [];
    if (H.zu) { const f = F.nahe(W, L, karte, u.x, u.y, [H.zu], WEIT), p = f && F.stand(W, f, L, { n: 1 }); if (p) l.push({ x: p.x + 1.1, y: p.y + 0.3 }); }
    for (const [ort, platz, was, nr] of H.ziele ? H.ziele(k) : H.wo) if (w.orte[ort]?.map === karte && erlaubt(ort, k)) l.push(...(H.at ? [H.at] : K.stellen(ort, platz, was)).filter((p, i) => nr == null || i === nr).flatMap(p => daneben(platz).map(([a, b]) => ({ x: p[0] + a, y: p[1] + b, p: [p[0] + a, p[1] + b], ort, platz }))));
    l = l.filter(q => weit(q, anker) <= WEIT && (H.akt || ich?.karte !== karte || weit(q, ich) >= 9) && !verboten(q.x, q.y)).map(q => ({ ...q, fern: fern(q) })).sort((a, b) => a.fern - b.fern);
    let wege = 3, fragen = 16; const umsonst = new Set(); // Orte, zu denen es keinen erlaubten Weg gibt: Ihre übrigen Stellen brauchen keine Wegsuche mehr
    for (const q of l) {
      if (umsonst.has(q.ort)) continue;
      if (!fragen--) return null;
      if ((q.p && !H.at && !w.leer(q.ort, q.p)) || (H.trocken && karte === haupt() && wasser(q.x, q.y)) || (H.mit && !F.nahe(W, L, karte, q.x, q.y, H.wen, 6))) continue;
      if (!wege--) return null; // höchstens drei Wegsuchen
      umsonst.add(q.ort);
      const f = F.naheFrei(w.gitter(), q.x, q.y, 8), legs = F.reiseweg(W, { karte, x: u.x, y: u.y }, { karte, x: f[0], y: f[1] });
      if (legs.length !== 1) continue;
      const weg = F.wegVon(W, legs[0]);
      if (weg.len > WEIT * 1.6 || (weg.pts.length < 3 && weg.len > 3)) continue; // zwei Punkte weit auseinander: Es gab keinen Weg
      let geht = true; for (let i = 1; i < 24 && geht; i++) { const [x, y] = F.aufWeg(weg, i / 24); geht = !verboten(x, y); }
      if (geht) return { ...q, fx: f[0] + 0.5, fy: f[1] + 0.5 };
    }
    return null;
  }
  // Was gerade infrage kommt (in K.als gerechnet: eigener Körper)
  const moeglich = (T, wer, k) => alleVon(wer).filter(H => (k.s.heute.n[oft(wer, H)] || 0) < H.tag && H.id !== T.zuletzt && !(H.akt && k.gerade().some(g => g.akt?.schlange)) /* einer von uns steht schon an */ && !(K.aussen(w.karte()) && k.l.wetter.regen && !H.regen) && K.gilt(H.wenn, k));
  const allein = wer => ({ ...w.kx(), team: [wer], wer });
  // Was tut er als Nächstes? Bedürfnisse gehen vor, danach ist es jeden Tag eine andere Reihenfolge (die erste Gewohnheit seiner Liste ist ihm die liebste)
  function waehle(T, u) {
    const s = w.kx().s, L = w.lage();
    if ((w.karte() === 'out' && L.wetter.flut) || s.pakete.weltlauf?.zu?.versteckt) return null; // im Versteck nach Ladenschluss (weltlauf/schluss.js) rührt sich keiner
    return K.als(s, u.id, () => {
      const k = allein(u.id), n = Object.entries(s.heute.n).reduce((a, [z, x]) => a + (z.startsWith(`leben-${u.id}-`) ? x : 0), 0);
      const l = moeglich(T, u.id, k).map((H, i) => ({ H, r: (H.vor ? -1 : 0) + K.rnd(L.tag, K.hashStr(u.id + H.id), n) * (i ? 1 : 0.5) })).sort((a, b) => a.r - b.r);
      for (const { H } of l) { const z = platzFuer(H, u, T.anker, k); if (z) return { H, z }; }
      return null;
    });
  }
  function beginne(T) {
    const us = T.ids.map(i => w.ansicht().st.units[i]).filter(u => u && !u.down), L = w.lage(), ab = Math.floor(K.rnd(L.tag, 77) * us.length);
    T.anker ||= us[0] && { x: us[0].x, y: us[0].y };
    for (let i = 0; i < us.length; i++) {
      const u = us[(i + ab) % us.length], q = waehle(T, u);
      if (!q) continue;
      const M = us.length > 1 ? w.teile(u.i) : T; // aus einer Gruppe geht einer nach dem anderen los
      M.anker = T.anker;
      return void w.fuer(M, () => los(M, u, q));
    }
  }
  function los(T, u, { H, z }) {
    const k = w.kx();
    T.leben = { H, z, wer: u.id, tag: k.l.tag, da: null, n: 0, fakt: '', heim: null, satz: 0 };
    if (!w.reiseNach({ at: { x: z.fx, y: z.fy }, name: H.name }, { dann: () => an(T) })) return void (T.leben = null);
    sagt(T, H.id.startsWith('hunger') && HUNGER[u.id] ? [HUNGER[u.id], ...H.hin] : (w.karte() !== haupt() && H.drin) || H.hin);
    if (k.s.einmal['leben-erklaert'] == null) { K.wirke({ nie: 'leben-erklaert' }, k); w.sag(`macht sich selbstständig (${H.name}). Gesicht antippen holt zurück, „Bleib hier“ hält fest.`, 6500); }
  }
  function an(T) { // angekommen: Platz nehmen, und wer dort arbeitet, kennt ihn vielleicht schon
    const E = T.leben;
    if (!E) return;
    const { H, z } = E, L = w.lage(), k = w.kx();
    E.da = L.min; E.tag = L.tag;
    if (H.akt) { if (F.inReihe(w.figuren(), L, K.REG.aktivitaeten.get(H.akt)?.schlange) >= 0 && !w.akt()) w.starteAkt(H.akt); if (!w.akt()) return ende(T); E.fakt = H.fakt; zaehle(T, k); return sagt(T, H.da); }
    const f = H.wen && F.nahe(w.figuren(), L, w.karte(), z.x, z.y, H.wen, H.zu ? 16 : 6);
    if ((H.zu || H.mit) && !f) { ende(T); T.zuletzt = null; return; }
    if (H.zu) { w.ruft(f, H.je + 3); w.blase(f, H.ruf, 4200); E.satz = -1; } // ist der Händler weitergezogen, geht sie ihm nach einer Minute wieder nach
    const art = HALTUNG[z.platz] || 'steht', fest = art !== 'steht' && w.leer(z.ort, z.p);
    w.setzePose(art, [fest ? { x: z.x, y: z.y } : { x: z.fx, y: z.fy }], 'leben');
    E.fig = f?.def.id || null;
    if (f && gruss(f, E.wer, k)) E.da -= H.je; // wie immer: Das Erste steht schon da
    if (!H.zu) sagt(T, H.da.slice(0, 1));
  }
  // Man kennt sich: einmal am Tag ein Wort, etwas gute Laune, etwas Ruf. Wer eben erst dort war (Urlaubsstunde), wird nicht begrüßt
  const eben = new Map();
  const grussKey = (fig, wer) => `leben-gruss-${fig}-${wer}`.slice(0, 64);
  const GRUSS = n => [`${n}! Wie immer?`, `Ah, ${n}. Ich hab schon gewartet.`, `Guck an, ${n}. Das Übliche?`];
  function gruss(f, wer, k) {
    const s = k.s, key = grussKey(f.def.id, wer);
    if (!(s.merk[f.def.id]?.[`leben-${wer}`] > 0) || !heute(k, key) || Math.abs(k.l.ms - (eben.get(key) ?? -1e12)) < 60 * K.MIN_MS) return false;
    w.blase(f, eins(k, GRUSS(K.rufname(wer))), 3600);
    K.wirke({ einmal: key, laune: 2, ruf: { personal: 0.5 } }, k); k.meld.length = 0;
    return true;
  }
  const zaehle = (T, k) => { const E = T.leben, erst = heute(k, `buch-${oft(E.wer, E.H)}`); K.wirke({ zaehle: oft(E.wer, E.H), ...(erst && E.H.buch && { einmal: `buch-${oft(E.wer, E.H)}`, tagebuch: E.H.buch }), ...(erst && E.fig && { merkeBei: { [E.fig]: { [`leben-${E.wer}`]: '+1' } } }) }, k); };
  function portion(T) {
    const E = T.leben, { H } = E, k = w.kx(), r = typeof H.wirkt === 'function' ? H.wirkt(k, E) : { wirkung: H.wirkt };
    if (++E.n === 1) zaehle(T, k);
    E.fakt = r.fakt || (typeof H.fakt === 'function' ? H.fakt(E.n) : H.fakt || ''); E.heim = r.heim || E.heim;
    K.wirke(r.wirkung, k);
    const geld = k.meld.find(m => m.art === 'sats'); // Sats sieht man sofort, alles andere erzählt er, wenn man ihn holt
    k.meld = k.meld.filter(m => m.art === 'auftrag' || m === geld);
    if (geld) geld.text = E.fakt;
    w.fertig(k);
    if (H.ding && H.je > 1) w.effekt({ art: 'steigt', was: H.ding[0], farbe: H.ding[1], n: 2, ms: 1600, gruppe: true });
  }
  function ende(T) { // fertig hier: aufstehen, eine Weile stehen, dann das Nächste
    const E = T.leben;
    if (E?.fakt) (T.erlebt ||= []).push({ fakt: E.fakt, heim: E.heim || (E.H.heim.length ? eins(w.kx(), E.H.heim) : '') });
    if (T.erlebt?.length > 3) T.erlebt.shift();
    if (E?.fig) eben.set(grussKey(E.fig, E.wer), w.lage().ms);
    T.zuletzt = E?.H.id; T.leben = null; T.seit = w.lage().ms;
    w.loesePose('leben');
  }
  function lebt(T) {
    const E = T.leben, { H } = E, L = w.lage(), u = w.fuehrer();
    if (E.da == null) { if (!w.reise()) { T.leben = null; T.seit = L.ms; } return; } // unterwegs angehalten worden
    if (H.akt) { if (!w.akt()) { ende(T); if (w.tuer()) w.sag('steht ganz vorn und darf hinein. Gesicht antippen, dann geht ihr alle.', 5000); } return; } // die Schlange rechnet sich selbst; vorn wartet er auf die anderen
    if (!u || L.tag !== E.tag || L.wetter.flut || (K.aussen(w.karte()) && !!L.wetter.regen !== !!H.regen) /* ins Trockene, sobald es regnet, und weiter, sobald es aufhört */ || (E.z.ort && !K.zugang(E.z.ort, w.kx()).ok)) return ende(T);
    if (doppelt(E.wer, u.x, u.y, 4)) { sagt(T, ['Der da sieht aus wie ich. Nur älter. Ich geh.']); ende(T); T.seit -= RUHE - 6000; return; }
    const vorher = E.n;
    while (E.n < H.mal && L.min - E.da >= H.je * (E.n + 1)) portion(T);
    if (E.n > vorher && !H.vor && K.als(w.kx().s, E.wer, () => moeglich(T, E.wer, allein(E.wer)).some(X => X.vor))) { ende(T); T.seit -= RUHE; return; } // Hunger, Sonne oder die Schlange gehen vor
    if (E.satz < H.da.length - 1 && L.min - E.da >= Math.max(1, 5 + H.je * E.satz)) sagt(T, [H.da[++E.satz]]);
    if (E.n >= H.mal && L.min - E.da >= H.je * H.mal + 6) ende(T);
  }
  let grussAb = 0;
  return {
    // je Trupp, den man nicht steuert (eingetauscht mit mit()); echt = Laufzeit der Welt
    takt(T, echt) {
      if (echt < (T.lebenAb || 0)) return;
      T.lebenAb = echt + 400;
      if (T.leben) return lebt(T);
      const L = w.lage();
      if (T.bleib || !w.frei() || !(T.seit <= L.ms)) { T.seit = L.ms; return; }
      if (L.ms - T.seit < RUHE) return;
      T.seit = L.ms - RUHE + NOCHMAL;
      beginne(T);
    },
    // Der Gesteuerte kommt zu Leuten, die ihn vom Alleinsein kennen
    kennt(echt) {
      if (echt < grussAb) return;
      grussAb = echt + 2000;
      const u = w.fuehrer(), k = w.kx(), ids = u ? Object.keys(k.s.merk).filter(f => k.s.merk[f][`leben-${u.id}`] > 0) : [], f = ids.length ? F.nahe(w.figuren(), w.lage(), w.karte(), u.x, u.y, ids, 3) : null;
      if (f) gruss(f, u.id, k);
    },
    // Man holt ihn: Schluss damit, ein Satz von ihm, und was dabei herauskam (→ Text für die Meldung). Wer in der Schlange steht, behält seinen Platz
    heim(T, weg = false) { // weg: Er muss sofort mit, auch aus der Schlange
      const E = T.leben, u = w.fuehrer(), raus = weg && E && w.akt();
      if (raus) E.fakt = '';
      if (E) { if (!w.akt()) w.halt(); ende(T); }
      const l = T.erlebt || [], z = l.at(-1);
      T.erlebt = T.anker = T.zuletzt = null; T.seit = undefined; T.bleib = false;
      if (!u || !(E || l.length)) return '';
      w.ansicht()?.sagt(u.i, raus ? 'Ich stand schon fast vorne. Jetzt nicht mehr.' : z?.heim || (E.da == null ? 'Ich war noch gar nicht da.' : FRUEH[u.id] || 'Ich war gerade erst angekommen.'), 3600);
      return l.length ? `${w.name(u)}: ${l.map(x => x.fakt).join(', ')}` : '';
    },
    // Kleines Zeichen unten links am Gesicht: Form und Farbe des Dings, mit dem er beschäftigt ist, oder dass er bleiben soll
    zeichen: T => (T.leben ? { form: T.leben.H.ding?.[0] || 'handtuch', farbe: T.leben.H.ding?.[1] || '#3F8EF5', text: T.leben.H.name } : T.bleib ? { bleib: true, text: 'bleibt hier' } : null),
    // An der Figur (Mitte 0/0): was er in der Hand hat; Micha hält seine Balken hoch
    anFigur(g, u, T) {
      const E = T.leben;
      if (!E?.H.ding || u.down || (E.da == null && E.H.ding !== HANDY && E.H.ding !== TASCHE)) return; // unterwegs hat er noch kein Glas
      F.maleDing(g, E.H.ding[0], E.H.ding[1], -17, 6, 2);
      if (E.H.id === 'netz' && E.da != null) for (let i = 0; i < 4; i++) { g.fillStyle = '#1E2A22'; g.fillRect(-26 + i * 4, -6 - i * 2, 4, 6 + i * 2); g.fillStyle = i < (E.balken ?? 0) ? '#3FC1B0' : '#F4E8C8'; g.fillRect(-25 + i * 4, -5 - i * 2, 2, 4 + i * 2); }
    },
  };
}
