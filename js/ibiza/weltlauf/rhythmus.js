// Ibiza-Welt, Paket „weltlauf“, Punkt 29: der Tagesrhythmus. Jede Phase des Urlaubstags fühlt sich anders an: Ansagen (Gong,
// Durchsage, Animateur), Geräuschkulisse je Ort und Phase, Licht und Hitze als Zustände, eigene Größen über mehrere Tage
// (Urlaubsstimmung, Heimweh, Trubel), Sprüche der eigenen Rüther zur Tageszeit, Stellen, die nur zu ihrer Zeit etwas tun,
// die Nacht mit ihren Folgen und das Tagebuch, das den Tag nacherzählt (Haken in index.js).
import { REG, WT, hhmm, aktivVon, schreibe } from '../kern.js';
import { tagesplan, WT_NAME } from '../uhr.js';
import { showers } from '../../quest/ibiza-weather.js';
import { ORTE } from '../orte.gen.js';
import { BILD, TON, teil, lief, geplant, orteDerArt, orteMitTag, zahlwort, jeTag, klangAn, flaeche } from './hilfe.js';
import { SCHLAGZEILEN, RUECKBLICK } from './texte.js';
import { KOEPFE } from '../bild/garten.js';
import { SHOWTEXT, NACHTTEXT } from './themen.js';
import { heuteNacht, satz } from '../nachts/nacht.js';

const SCHOEN = 'schoen';
// Schatten: drinnen und überall, wo wirklich etwas über dem Kopf ist (Bäume, Segel, Vordächer, offene Schirme: strand/haut.js)
const SCHATTEN = { eins: [{ draussen: false }, { schatten: true }] };
const STILL = ['salinen', 'zierbecken', 'zentropia-garten', 'baumplatz', 'minigolf', '@zimmer', 'spa', 'dach-lobby'];
const SPRINKLER = KOEPFE.filter(q => !q[3]).map(([x, y]) => [x, y]); // die Köpfe, an denen man nichts drehen kann (bild/garten.js)
const STAPEL = [[44, 98], [61, 103], [39, 110]];
// Gedränge: an einem der Orte, in denen die Gruppe steht, sind viele Figuren (ein Raum zählt seine Bereiche mit)
// gemessen an der Fläche: Vierzehn Leute füllen die Salinas-Halle, am großen Pool verlaufen sie sich
// Wen der Nachtwächter meint: Einer im Trupp hat zu viel getrunken, oder jemand davon hat unter den Fenstern Lärm gemacht (entdecken/fassaden.js)
const zuLaut = k => k.team.some(p => ['betrunken', 'voll'].some(z => aktivVon(k.s, p).includes(z)) || (k.s.flags['entdecken-laut'] && String(k.s.flags['entdecken-laut-wer']).split(',').includes(p)));
const gedraenge = ab => k => [...k.orte].some(o => k.zaehle(o) >= Math.max(ab, flaeche(o) / 25));

// ---------- Aushang, Zeitung, Wetterbericht ----------
export function programm(k) {
  const T = REG.themen[WT[k.l.wt]], z = tagesplan(k.l).filter(z => z.von > k.l.min).slice(0, 5).map(z => `${hhmm(z.von)} ${z.name}`);
  return `Heute, ${WT_NAME[WT[k.l.wt]]}: ${z.length ? z.join(' · ') : 'für heute steht nichts mehr an'}.${T && k.l.thema !== T.id ? ` Abends: ${T.name}.` : T ? ` Jetzt: ${T.name}.` : ''}`;
}
// Das Wetter hängt an der echten Uhr (js/quest/ibiza-weather.js): Der Bericht liest den Schauerplan und rechnet in Urlaubsstunden um
export function wetterbericht(k) {
  if (k.l.wetter.regen || k.l.wetter.flut) return 'Wetter: Es regnet. Das steht auch so am Himmel.';
  if (k.l.wetter.nachflut) return 'Wetter: wieder trocken. Was man vom Boden nicht sagen kann.';
  const real = k.l.ms - (k.l.vor || 0), off = real - new Date(real).getTimezoneOffset() * 60_000, tag = Math.floor(off / 86_400_000), t = off - tag * 86_400_000; // wie uhr.js wetter()
  const s = showers(tag).find(x => x.at > t && x.at - t < 95 * 60_000);
  if (!s) return 'Wetter: kein Schauer in Sicht. Die Engländer cremen trotzdem nicht.';
  const h = Math.max(1, Math.round((s.at - t) / 300_000));
  return `Wetter: In etwa ${h === 1 ? 'einer Urlaubsstunde' : `${zahlwort(h)} Urlaubsstunden`} zieht es zu.${s.peak >= 0.3 ? ' Es wird nass bis in die Lobby.' : ' Ein Schauer, mehr nicht.'}`;
}
const FUELLER = ['Flamingo am Salzsee gesichtet. Er wirkte unbeeindruckt.', 'Liegen-Statistik: Reihe eins seit 06:04 Uhr vollständig belegt.', 'Leserbrief: „Das Buffet war gestern zu weit weg.“',
  'Kreuzworträtsel, drei waagerecht: Urlaubsbeschäftigung mit vier Buchstaben. Lösung: Essen.', 'Die Minigolfbahn sechs gilt weiterhin als unbezwingbar.', 'Vermisst: ein linker Flipflop, Größe 44.'];
export function zeitung(k) {
  const g = teil(k)?.gestern || [], zeile = Object.keys(SCHLAGZEILEN).find(id => g.includes(id));
  const morgen = geplant('weltlauf-fluglotsen', k.l.tag + 1) ? ' Kleingedruckt: Die Fluglotsen drohen für morgen mit Streik.' : '';
  return `„Playa-Bote“ von heute. ${zeile ? SCHLAGZEILEN[zeile] : jeTag(FUELLER, k, 'bote')} ${wetterbericht(k)}${morgen}`;
}
// Was heute schon war (der Nachtwächter weiß es)
export function rueckblick(k) {
  const h = (teil(k)?.heute || []).filter(id => RUECKBLICK[id]);
  return h.length ? `Heute? ${h.slice(-2).map(id => RUECKBLICK[id]).join(' ')}` : 'Heute? Nichts. Das ist hier die Ausnahme.';
}

// ---------- Geräuschkulisse je Ort und Phase (Grundkulisse: läuft, wenn kein Ereignis und kein Themenabend etwas anderes spielt) ----------
const vogel = { musik: { bpm: 72, noten: [88, 0, 0, 91, 88, 0, 0, 0, 86, 0, 89, 0, 0, 0, 0, 0], form: 'sine', laut: 0.22 } };
const zikaden = { rauschen: { laut: 0.3, hoch: 5200, tief: 9000, welle: 7 } };
const grillen = { musik: { bpm: 230, noten: [96, 96, 0, 0, 0, 0, 96, 96, 0, 0, 0, 0, 0, 0], form: 'sine', laut: 0.14 }, rauschen: { laut: 0.1, tief: 420 } };
const nachtgarten = { musik: { bpm: 150, noten: [96, 96, 0, 0, 0, 0, 0, 0, 96, 96, 0, 0, 0, 0, 67, 0, 65, 0, 0, 0, 96, 96, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], form: 'sine', laut: 0.24 }, rauschen: { laut: 0.05, tief: 260 } }; // nach halb eins: Grillen lauter, sonst nichts, ein Käuzchen
const stimmen = (laut, tief = 1700) => ({ rauschen: { laut, hoch: 280, tief, welle: 0.5 } });
const meer = laut => ({ rauschen: { laut, tief: 700, welle: 0.18 } });
const POOL_KLANG = [{ wenn: { phase: 'frueh' }, ...vogel }, { wenn: { phase: 'fruehstueck' }, ...stimmen(0.15) }, { wenn: { phase: ['pool', 'mittag', 'nachmittag'], wetter: 'klar' }, ...stimmen(0.5, 2200) },
  { wenn: { phase: 'siesta', wetter: 'klar' }, ...zikaden }, { wenn: { phase: ['abendessen', 'show'] }, ...stimmen(0.12, 900) }, { wenn: { phase: 'tief', wetter: ['klar', 'schoen'] }, ...nachtgarten }, { wenn: { phase: ['nacht', 'tief'] }, ...grillen }, { wenn: { wetter: ['regen', 'flut'] }, rauschen: { laut: 0.7, hoch: 1200, tief: 7000 } }];
const STRAND_KLANG = [{ wenn: { phase: 'tief', wetter: ['klar', 'schoen'] }, rauschen: { laut: 0.55, tief: 520, welle: 0.11 } }, { wenn: { phase: ['frueh', 'nacht', 'tief'] }, ...meer(0.35) }, { wenn: { wetter: ['regen', 'flut'] }, ...meer(0.9) }, { wenn: { phase: 'siesta' }, ...meer(0.45) }, { ...meer(0.6) }];
const GARTEN_KLANG = [{ wenn: { phase: 'frueh' }, ...vogel }, { wenn: { phase: ['mittag', 'siesta'], wetter: 'klar' }, ...zikaden }, { wenn: { phase: 'tief', wetter: ['klar', 'schoen'] }, ...nachtgarten }, { wenn: { phase: ['nacht', 'tief'] }, ...grillen }, { wenn: { wetter: ['regen', 'flut'] }, rauschen: { laut: 0.6, hoch: 1200, tief: 7000 } }];
const LOBBY_KLANG = [{ wenn: { wetter: ['regen', 'flut'] }, ...stimmen(0.6) }, { wenn: { phase: ['frueh', 'nacht', 'tief'] }, rauschen: { laut: 0.08, tief: 300 } }, { wenn: { phase: ['fruehstueck', 'abendessen'] }, ...stimmen(0.35) }, { ...stimmen(0.2) }];

export default {
  orte: [klangAn(orteDerArt('pool'), POOL_KLANG), klangAn(orteMitTag('strand'), STRAND_KLANG), klangAn(orteDerArt('garten', 'platz', 'natur'), GARTEN_KLANG), klangAn(['lobby-palace', 'savina'], LOBBY_KLANG)],

  // ---------- eigene Größen: laufen über mehrere Tage ----------
  groessen: {
    // Urlaubsstimmung: wächst mit dem, was man erlebt, und bleibt über Nacht (der Morgen nimmt ein wenig weg, gute Erholung gibt dazu)
    'weltlauf-stimmung': { name: 'Stimmung', start: 35, h: 0, morgen: (v, s) => v - 3 + (s.werte.erholung >= 60 ? 6 : 0) - ((s.werte.kater || 0) >= 30 ? 6 : 0) },
    'weltlauf-heimweh': { name: 'Heimweh', start: 18, h: -3, morgen: v => v * 0.7 },
    'weltlauf-trubel': { name: 'Trubel', start: 10, h: -28, morgen: 0 },
  },

  zustaende: {
    // der Urlaub hat eine Länge: Tag 1 von 7 ist nicht Tag 3, und der letzte ist wieder anders (Merker weltlauf-tag, Haken in index.js)
    'weltlauf-anreise': { name: 'Gerade angekommen', art: 'schlecht', wenn: { flag: { 'weltlauf-tag': { ist: 1 } } }, wirkt: { erholung: -2, 'weltlauf-heimweh': 4 }, tempo: 1.08, fund: 0.9,
      tagebuch: 'Erster Tag. Der Kopf ist noch zu Hause, der Koffer noch zu.', sprueche: { alle: ['Wo war noch mal der Pool?', 'Ich geh noch viel zu schnell für Urlaub.'], hildegard: ['Ich hab den Herd ausgemacht. Glaube ich.'], christian: ['Erst mal den Kurs prüfen. Dann Urlaub.'], micha: ['Das WLAN reicht bis genau vor die Zimmertür.'] } },
    'weltlauf-angekommen': { name: 'Angekommen', art: 'gut', wenn: { flag: { 'weltlauf-tag': [3, 6] } }, wirkt: { erholung: 2, 'weltlauf-stimmung': 1.5 }, warte: 0.9,
      tagebuch: 'Dritter Tag. Angekommen. Der Wochentag ist geraten.', sprueche: { alle: ['Welcher Tag ist heute? Egal.', 'Ich kenne den Kellner jetzt beim Vornamen.'], viktor: ['Ich hab meinen Platz gefunden. Er ist trocken.'] } },
    'weltlauf-letzter-tag': { name: 'Letzter Tag', art: 'gut', wenn: { flag: { 'weltlauf-tag': { ist: 7 } } }, wirkt: { 'weltlauf-heimweh': -12 }, fund: 1.25, sicht: { saett: 1.12 },
      tagebuch: 'Letzter Tag. Alles noch einmal. Vor allem das Buffet.', sprueche: { alle: ['Noch einmal überall hin.', 'Morgen um die Zeit sitzen wir im Bus.'], christian: ['Rechnerisch müssen wir heute für zwei essen.'], hildegard: ['Habt ihr schon gepackt? Ich seit Dienstag.'], ramona: ['Ich brauch noch Mitbringsel. Für mich.'] } },
    'weltlauf-urlaubsmodus': { name: 'Urlaubsmodus', art: 'gut', wenn: { wert: { 'weltlauf-stimmung': 70 } }, wirkt: { laune: 2, erholung: 2 }, warte: 0.85, fund: 1.15, sicht: { saett: 1.08 },
      tagebuch: 'Urlaubsmodus. Die Uhr ist egal geworden.', sprueche: { alle: ['So. Jetzt ist Urlaub.'], christian: ['Ich hab seit zwei Stunden nicht auf den Kurs geschaut. Fast.'], micha: ['Ich vermisse die PS3 nur noch ein bisschen.'] } },
    'weltlauf-kopf-im-buero': { name: 'Kopf noch im Alltag', art: 'schlecht', wenn: { wert: { 'weltlauf-stimmung': { bis: 18 } } }, wirkt: { erholung: -3 }, tempo: 1.1, warte: 1.15,
      sprueche: { alle: ['Ich müsste eigentlich noch was erledigen.'], christian: ['Ich schau nur kurz auf den Kurs.'], micha: ['Hat hier jemand WLAN? Nur kurz.'] } },
    'weltlauf-hat-heimweh': { name: 'Heimweh', art: 'schlecht', wenn: { wert: { 'weltlauf-heimweh': 60 } }, staerke: { wert: 'weltlauf-heimweh', von: 55, bis: 95 }, wirkt: { laune: -5, 'weltlauf-stimmung': -3 }, sicht: { saett: 0.8 },
      tagebuch: 'Heimweh. Ausgerechnet am Buffet.', sprueche: { alle: ['Zu Hause wäre jetzt …', 'Ob zu Hause alles steht?'], hildegard: ['Ob die Nachbarin die Blumen gießt?'], viktor: ['Zu Hause ist es wenigstens trocken.'], ramona: ['Mein Paket liegt bestimmt seit Montag beim Nachbarn.'] } },
    'weltlauf-reizueberflutet': { name: 'Reizüberflutet', art: 'schlecht', wenn: { wert: { 'weltlauf-trubel': 70 } }, staerke: { wert: 'weltlauf-trubel', von: 62, bis: 100 }, wirkt: { laune: -4, erholung: -5 },
      sicht: { kontrast: 1.2, saett: 1.3, unscharf: 0.5 }, klang: { dumpf: 0.4 }, tipp: 0.5, warte: 1.2, tagebuch: 'Zu viel von allem. Sogar vom Buffet.',
      sprueche: { alle: ['Kann mal jemand die Anlage leiser drehen?', 'Ich brauche eine Bank. Eine stille.'], viktor: ['Zu viele Leute. Zu viel Wasser. Zu viel.'], hildegard: ['Früher war Urlaub leiser.'] } },
    // Tageszeit und Licht: Der Zustand steht oben in der Anzeige, färbt das Bild und ändert, was die Zeit mit einem macht
    'weltlauf-morgenfrische': { name: 'Morgenfrische', art: 'gut', wenn: { zeit: ['05:30', '08:00'], draussen: true, wetter: SCHOEN }, wirkt: { erholung: 4, 'weltlauf-heimweh': -4 }, tempo: 1.08, sicht: { saett: 0.94, hell: 1.03 },
      sprueche: { hildegard: ['Um die Zeit ist die Luft noch gut.', 'Wer jetzt schläft, hat die Liegen nicht verdient.'], micha: ['Halb sechs. Um die Zeit geh ich sonst ins Bett.'], alle: ['So leer ist es hier sonst nie.'] } },
    'weltlauf-mittagshitze': { name: 'Mittagshitze', art: 'schlecht', wenn: { zeit: ['12:30', '16:00'], draussen: true, wetter: SCHOEN, wind: { bis: 1 }, fahrzeug: false, nicht: { eins: [SCHATTEN, { traegt: { tag: 'sonnenschutz' } }, { zustand: ['nass', 'strand-eingecremt'] }] } },
      mal: { sonne: 1.5 }, wirkt: { erholung: -5, laune: -2 }, tempo: 0.9, sicht: { hell: 1.12, saett: 1.15, kontrast: 1.05 }, tagebuch: 'Mittagshitze. Der Weg zur Poolbar war weiter als gedacht.',
      sprueche: { alle: ['Schatten. Egal welcher.', 'Der Boden ist Lava. Wirklich.'], viktor: ['Bei der Hitze geh ich erst recht nicht ins Wasser.'], hildegard: ['Kopfbedeckung! Wie oft denn noch.'], christian: ['Sonne ist gratis. Deshalb gibt es zu viel davon.'] } },
    'weltlauf-siesta': { name: 'Siesta', art: 'gut', wenn: { phase: 'siesta', wetter: 'klar', ohne: ['betrunken', 'voll'], eins: [SCHATTEN, { ort: '@zimmer' }] }, wirkt: { erholung: 14, 'weltlauf-trubel': -45 }, klang: { dumpf: 0.25 }, tempo: 0.92,
      tagebuch: 'Siesta im Schatten. Niemand wollte etwas.', sprueche: { alle: ['Pssst. Siesta.', 'Nur kurz die Augen zu.'], hildegard: ['Mittagsruhe ist von eins bis drei. Hier eben von drei bis fünf.'], viktor: ['Im Schatten ist es am trockensten.'] } },
    'weltlauf-goldene-stunde': { name: 'Goldene Stunde', art: 'gut', wenn: { zeit: ['18:45', '20:15'], draussen: true, wetter: SCHOEN }, wirkt: { laune: 3, 'weltlauf-stimmung': 2.5 }, sicht: { saett: 1.18, hell: 1.03 },
      sprueche: { alle: ['Das Licht jetzt. Guck doch mal.'], ramona: ['In dem Licht sehe sogar ich erholt aus.'], christian: ['Sonnenuntergang kostet nichts. Mitnehmen.'] } },
    'weltlauf-abendkuehle': { name: 'Abendkühle', art: 'gut', wenn: { zeit: ['20:15', '23:00'], draussen: true }, wirkt: { sonne: -8, erholung: 2 },
      sprueche: { hildegard: ['Zieh dir was über. Es zieht.'], alle: ['Endlich Luft.'] } },
    'weltlauf-nachtstille': { name: 'Nachtstille', art: 'gut', wenn: { zeit: ['23:00', '05:00'], draussen: true, nicht: { ort: 'kind:bar' } }, wirkt: { sonne: -8, 'weltlauf-trubel': -60, 'weltlauf-heimweh': 7 }, sicht: { saett: 0.85 }, klang: { dumpf: 0.15 },
      sprueche: { alle: ['So still war es den ganzen Tag nicht.'], micha: ['Jetzt wäre die beste Zeit zum Zocken.'], viktor: ['Nachts ist der Pool wenigstens ruhig. Nass bleibt er.'] } },
    'weltlauf-ausgeruht': { name: 'Ausgeruht', art: 'gut', wirkt: { erholung: 4, laune: 2 }, warte: 0.9 },   // nur auf Zeit: nach Bank, Nickerchen, Sternen
  },

  umwelt: [
    { wenn: { zeit: ['11:30', '17:00'], draussen: true, wetter: SCHOEN, wind: 2, fahrzeug: false, nicht: { eins: [SCHATTEN, { traegt: { tag: 'sonnenschutz' } }] } }, wirkt: { sonne: 8 } }, // Wind kühlt: Mittagshitze gibt es dann nicht, die Sonne brennt trotzdem, und keiner merkt es
    { wenn: gedraenge(14), wirkt: { 'weltlauf-trubel': 45 } },                                                                   // wo viele sind, ist es laut
    { wenn: { ort: STILL }, wirkt: { 'weltlauf-trubel': -40 } },                                                                  // stille Ecken
    { wenn: { phase: 'siesta', draussen: true, wetter: SCHOEN, nicht: SCHATTEN }, wirkt: { erholung: -4 } },                      // Siesta in der Sonne erholt nicht
    { wenn: { wert: { erholung: 70 } }, wirkt: { 'weltlauf-stimmung': 1.5 } },
    { wenn: { zustand: 'gutdrauf' }, wirkt: { 'weltlauf-stimmung': 2, 'weltlauf-heimweh': -6 } },
    { wenn: { zustand: ['hungrig', 'mies', 'verkatert'] }, wirkt: { 'weltlauf-stimmung': -2.5, 'weltlauf-heimweh': 4 } },
    { wenn: { wetter: ['regen', 'flut'], draussen: false }, wirkt: { 'weltlauf-heimweh': 5, 'weltlauf-trubel': 16 } },             // alle drinnen
    { wenn: { phase: ['nacht', 'tief'], ort: 'tag:strand' }, wirkt: { 'weltlauf-trubel': -30, erholung: 3 } },
  ],

  // Was gestern war, wirkt heute (die Regeln laufen beim Tageswechsel, vor dem Morgen der Größen)
  nacht: [
    { wenn: { max: { 'weltlauf-trubel': 85 } }, wirkung: { erholung: -8, tagebuch: 'Im Ohr lief die Musik weiter. Bis vier.' } },
    { wenn: { max: { 'weltlauf-heimweh': 75 } }, wirkung: { 'weltlauf-stimmung': -6, tagebuch: 'Nachts von zu Hause geträumt. Vom eigenen Kissen.' } },
    { wenn: { heute: { 'akt:weltlauf-sonnenaufgang': 1 } }, wirkung: { 'weltlauf-stimmung': 4 } },
    { wenn: { heute: { 'akt:weltlauf-sterne': 1 } }, wirkung: { erholung: 5, 'weltlauf-heimweh': -10 } },
    { wenn: { flag: 'weltlauf-h-suppe' }, wirkung: { kater: -15, tagebuch: 'Die Suppe von Mitternacht hat den Morgen gerettet.' } },
    { wenn: { flag: 'weltlauf-h-wasser' }, wirkung: { kater: -8 } },
    { wenn: { flag: 'weltlauf-h-postkarte' }, wirkung: { 'weltlauf-heimweh': -10, tagebuch: 'Die Postkarte ist unterwegs. Sie kommt nach uns an.' } },
    { wenn: { heute: { erwischt: 2 } }, wirkung: { 'weltlauf-stimmung': -4, tagebuch: 'Zweimal erwischt worden. Das Personal grüßt heute knapper.' } },
  ],

  sprueche: [
    { wenn: { phase: 'fruehstueck' }, wer: 'christian', sagt: ['Frühstück ist die sicherste Rendite des Tages.', 'Wer bis halb elf isst, spart das Mittagessen. Theoretisch.'] },
    { wenn: { phase: 'fruehstueck' }, wer: 'hildegard', sagt: 'Seit Viertel vor sechs wach. Und ihr?' },
    { wenn: { phase: 'pool', ort: 'kind:pool' }, wer: 'viktor', sagt: ['Ich bleib am Rand. Der Rand ist trocken.', 'Alle rennen zum Wasser. Freiwillig.'] },
    { wenn: { phase: 'pool' }, wer: 'ramona', sagt: 'Die Shops machen um zehn auf. Es ist nach zehn.' },
    { wenn: { phase: 'mittag' }, wer: 'micha', sagt: ['Mittag schon? Ich hab doch gerade erst gefrühstückt.', 'Am Buffet gibt es bestimmt kein WLAN.'] },
    { wenn: { phase: 'siesta', draussen: true }, wer: 'hildegard', sagt: 'Um die Zeit geht man nicht in die Sonne. Das weiß hier nur keiner.' },
    { wenn: { phase: 'nachmittag' }, wer: 'christian', sagt: 'Kaffee und Kuchen sind inklusive. Also ist es Pflicht.' },
    { wenn: { phase: 'abendessen' }, wer: 'viktor', sagt: 'Lange Hose. Ich hab eine. Irgendwo.' },
    { wenn: { phase: 'show' }, wer: 'micha', sagt: ['Die Show gibt es bestimmt auch als Stream.', 'Showtime. Ich setz mich nach hinten.'] },
    { wenn: { phase: ['nacht', 'tief'], draussen: true }, wer: 'ramona', sagt: 'Die Lichterketten sind schön. Die gibt es bestimmt im Shop.' },
    { wenn: { phase: ['nacht', 'tief'] }, wer: 'hildegard', sagt: ['Jetzt aber ins Bett. Morgen um sechs ist Buffet.', 'Um die Zeit ist kein anständiger Mensch mehr wach.'] },
    { wenn: { ereignis: 'weltlauf-nachtruhe' }, wer: 'christian', sagt: 'Nachtruhe. Der Kurs schläft nie.' },
    { wenn: { zeit: ['05:30', '07:00'], ort: 'tag:strand' }, sagt: ['So leer ist der Strand nur jetzt.', 'Die Möwen gucken, als gehöre ihnen das hier.'] },
    { wenn: { zeit: ['05:30', '07:00'], ort: 'garten-palace', wetter: 'klar' }, wer: 'viktor', sagt: 'Die Sprinkler. Ich geh außen rum.' },
    { wenn: { ereignis: 'weltlauf-liegenstapeln', ort: 'kind:pool' }, sagt: ['Die stapeln die Liegen. Mit Handtuch.', 'Feierabend für Reihe eins.'] },
  ],

  ansagen: [
    { phase: 'frueh', text: k => (k.orte.has(k.s.flags.zimmer) ? 'Halb sechs. Nebenan klappert schon jemand mit Handtüchern.' : k.karte === 'out' && !k.l.wetter?.klar ? 'Halb sechs. Die Sprinkler haben frei. Es gießt von oben.' : k.karte === 'out' ? 'Halb sechs. Die Sprinkler laufen, die Anlage schläft.' : 'Halb sechs. Im Haus ist es noch still.'), tagebuch: 'Halb sechs. Noch ist es kühl.' },
    { phase: 'fruehstueck', text: 'Gong. Frühstück bis halb elf. Die Schlange war zuerst da.', wirkung: { ton: TON.gong } },
    { phase: 'pool', wenn: { nicht: { wetter: 'klar' } }, text: 'Durchsage: „Guten Morgen, Playa Rüther! Programm ist heute, wo ein Dach ist.“', wirkung: { ton: 'pfeifen' } },
    { phase: 'pool', wenn: { wetter: 'klar' }, text: ['Durchsage: „Guten Morgen, Playa Rüther! Gleich Programm am Pool!“', 'Durchsage: „Hola! Die Sonne ist da, die Animation auch. Fluchtwege sind ausgeschildert.“'], wirkung: { ton: 'pfeifen' } },
    { phase: 'pool', wenn: { ort: 'kind:pool', wetter: SCHOEN }, wirkung: { 'weltlauf-trubel': 12, effekt: { art: 'ruft', gruppe: true, text: 'Programm!' } } },
    { phase: 'mittag', wenn: { wetter: 'klar' }, text: 'Gong. Mittagessen. Die Sonne steht senkrecht, die Schlange auch.', wirkung: { ton: TON.gong }, tagebuch: 'Mittag. Ab jetzt brennt es.' },
    { phase: 'mittag', wenn: { nicht: { wetter: 'klar' } }, text: 'Gong. Mittagessen. Der Himmel ist dunkel, die Suppe ist hell.', wirkung: { ton: TON.gong }, tagebuch: 'Mittag. Von der Sonne keine Spur.' },
    { phase: 'siesta', text: k => (k.karte === 'out' ? 'Siesta. Die Animation macht Pause. Im Schatten wird geschnarcht.' : 'Siesta. Draußen ist jetzt niemand, der bei Verstand ist.') },
    { phase: 'siesta', wenn: { eins: [SCHATTEN, { ort: '@zimmer' }] }, wirkung: { erholung: 3 } },
    { phase: 'nachmittag', text: 'Durchsage: „Kaffee und Kuchen an den Poolbars. Ab sechs werden die Liegen gestapelt.“', wirkung: { ton: TON.durchsage } },
    { phase: 'abendessen', text: k => `Gong. Abendessen. ${REG.themen[WT[k.l.wt]]?.text || 'Lange Hose, wer eine hat.'}`, wirkung: { ton: TON.gong }, tagebuch: 'Abend. Die Anlage zieht sich um.' },
    { phase: 'show', text: k => (k.l.wetter.regen || k.l.wetter.flut ? 'Durchsage: „Showtime! Wegen Wasser in der Salinas-Halle. Bitte die Füße heben.“' : SHOWTEXT[k.l.thema] || 'Durchsage: „Showtime am Theater! Die Plätze vorn sind seit sieben belegt.“'), wirkung: { ton: TON.durchsage } },
    { phase: 'nacht', text: k => NACHTTEXT[k.l.thema] || (k.karte === 'out' ? 'Halb zehn. Die Lichterketten gehen an, die Kinder aus.' : 'Halb zehn. Draußen gehen die Lichterketten an.'), tagebuch: 'Halb zehn. Jetzt gehört die Anlage den Erwachsenen.' },
    { phase: 'tief', text: k => { const z = heuteNacht(k)[0]; return `${k.karte === 'out' ? 'Halb eins. Die Bars machen zu, das Hotel gehört der Nachtschicht.' : 'Halb eins. Irgendwo fällt eine Tür ins Schloss.'} Bis fünf darf man überall herumlaufen.${z ? ` ${satz(z)}` : ''}`; } }, // sagt gleich, was heute Nacht geht
  ],

  ereignisse: [
    { id: 'weltlauf-liegenstapeln', name: 'Liegen werden gestapelt', um: '18:15', dauer: 50, wenn: { nicht: { wetter: ['regen', 'flut'] } }, text: 'Durchsage: „Die Liegen werden jetzt gestapelt. Handtücher bitte mitnehmen. Auch die fremden.“', wirkung: { ton: TON.durchsage } },
    { id: 'weltlauf-nachtruhe', name: 'Nachtruhe', um: '23:00', dauer: 90, text: 'Durchsage, geflüstert: „Nachtruhe. Die Poolbars schließen. Bitte leise weiterfeiern.“', wirkung: { ton: TON.durchsage }, tagebuch: 'Elf Uhr. Nachtruhe. Angeblich.' },
  ],

  figuren: [
    { id: 'weltlauf-gaertner', name: 'Gärtner', zeigName: true, tags: ['personal'], look: { hemd: '#3CA050', hose: '#8A5D36', hut: 'stroh', hand: 'eimer', handFarbe: '#3F8EF5' },
      tag: [{ von: '05:30', weg: true }, { von: '05:35', runde: ['garten-palace', 'platz-lobby-west', 'baumplatz'], takt: 25, wenn: { wetter: 'klar' }, tut: 'sieht nach den Sprinklern' }, { von: '10:30', weg: true },
        { von: '17:00', runde: ['baumplatz', 'zierbecken', 'rondell'], takt: 25, wenn: { wetter: 'klar' }, tut: 'gießt, was die Sonne übrig ließ' }, { von: '19:00', weg: true }],
      nah: [{ wenn: { zeit: ['05:30', '07:00'] }, r: 3, sagt: ['Früh dran. Wie die Schnecken.', 'Vorsicht, die Sprinkler drehen gleich.'], einmal: 'tag' }, { wenn: { wetter: 'nachflut' }, r: 3, sagt: 'Gegossen hat heute ein anderer.', einmal: 'tag' }],
      rede: [{ sagt: ['Die Sprinkler laufen bis sieben. Wer drunter durchläuft, ist selbst schuld.', 'Der Rasen hier trinkt mehr als die Engländer.'], wahl: [
        { text: 'Wird es heute regnen?', sagt: k => `Mein Knie sagt: ${wetterbericht(k).replace('Wetter: ', '')}` },
        { text: 'Kann ich helfen?', wenn: { einmal: 'weltlauf-giessen' }, zeige: 'immer', sperre: 'Für heute ist gegossen.', sagt: 'Hier, der Schlauch. Nicht auf die Gäste. Meistens nicht.', wirkung: { erholung: -3, nass: 15, ruf: { personal: 1 }, 'weltlauf-stimmung': 3, einmal: 'weltlauf-giessen', merke: { half: '+1' }, dauert: 10 } },
        { text: 'Schönen Tag.' }] }] },
    { id: 'weltlauf-nachtwache', name: 'Nachtwächter', zeigName: true, tags: ['personal', 'security'], nachts: true, look: { hemd: '#28282F', hose: '#28282F', kurz: false, hut: 'kappe', hand: 'schluessel' },
      tag: [{ von: '05:30', weg: true }, { von: '22:00', runde: ['pool-palace', 'platz-lobby-west', 'pool-ovalada', 'vorfahrt-palace'], takt: 20, tut: 'dreht seine Runde' }],
      nah: [{ wenn: { zustand: ['betrunken', 'voll'] }, r: 4, sagt: 'Leise. Hier schlafen Leute. Angeblich.', einmal: 'besuch' }, { r: 3, sagt: ['Noch wach?', 'Der Pool ist zu. Offiziell.'], einmal: 'tag' }],
      plausch: [{ wenn: { einmal: 'entdecken-2107' }, zeilen: ['Alles ruhig?', 'Bis auf Zimmer 2107.'] }, { wenn: { nicht: { einmal: 'entdecken-2107' } }, zeilen: ['Alles ruhig?', 'Sogar Zimmer 2107. Das ist verdächtig.'] }, ['Die Katze war wieder am Buffet.', 'Die zahlt auch nichts.']],
      rede: [{ sagt: ['Um die Zeit sehe ich nur Katzen und Engländer.', k => (k.s.einmal['entdecken-2107'] === k.l.tag ? 'Nachts hört man hier das Meer. Heute sogar ohne Zimmer 2107.' : 'Nachts hört man hier das Meer. Und Zimmer 2107.')], wahl: [
        { text: 'Dosenbier geben', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Du hast kein Dosenbier.', kostet: { dosenbier: 1 }, sagt: 'Für nach dem Dienst. Und ich hab heute Nacht nichts gesehen. Am Pool schon gar nicht.', wirkung: { merke: { bier: '+1' }, ruf: { personal: 1 } } },
        { text: 'Was war heute los?', sagt: rueckblick },
        { text: 'Gute Nacht.' }] }] },
    { id: 'weltlauf-stapler', n: 3, tags: ['personal', 'poolboy'], look: { hemd: '#FFFFFF', hose: '#3F8EF5' },
      tag: [{ von: '05:30', weg: true }, { von: '05:31', ort: 'pool-palace', wenn: { ereignis: 'weltlauf-liegenstapeln' }, tut: 'stapelt Liegen' }],
      plausch: [['Wem gehört das Handtuch?', 'Dem, der es morgen sucht.'], ['Noch vierzig.', 'Sag nicht die Zahl.']],
      rede: [{ wenn: { einmal: 'weltlauf-stapelhilfe' }, sagt: 'Hundertvierunddreißig Liegen. Jeden Abend. Willst du mit anfassen?', wahl: [{ text: 'Mit anfassen', tun: { aktivitaet: 'weltlauf-stapeln' } }, { text: 'Lieber zusehen', sagt: 'Das machen hier alle.' }] },
        { sagt: 'Danke fürs Anfassen. Morgen wieder? Morgen wieder.' }] },
  ],

  wachen: [
    { id: 'weltlauf-ruhestoerung', tags: ['security'], wenn: { ereignis: 'weltlauf-nachtruhe', draussen: true, alle: [zuLaut] }, r: 5, frist: 2, pause: 90, ruft: 'Pssst!',
      folge: { wirkung: { ruf: { personal: -1 }, laune: -2 }, rede: [{ sagt: 'Nachtruhe. Sie singen.', wahl: [
        { text: 'Ich summe nur.', chance: { basis: 0.35, zustand: { voll: -0.25 }, ruf: { personal: 0.03 } }, gut: { sagt: 'Dann summen Sie leiser. Und woanders.' }, schlecht: { sagt: 'Ab Richtung Zimmer. Ich bringe Sie bis zur Tür.', wirkung: { versetze: { ort: 'haus-wing-3000', platz: 'tuer' }, tagebuch: 'Vom Nachtwächter zur Tür gebracht worden. Höflich.' } } },
        { text: 'Schon gut.', wirkung: { laune: -1 } }] }] } },
  ],

  karten: {
    'weltlauf-nachtkueche': { name: 'Mitternachtssuppe', text: 'Ab elf steht in der Kaffee-Ecke ein Topf. Niemand weiß, wer ihn hinstellt.', ai: true, warte: 1, art: 'essen', posten: [
      { id: 'weltlauf-suppe', name: 'Gulaschsuppe', text: 'Um Mitternacht die klügste Entscheidung des Tages.', dauert: 15, wirkung: { satt: 30, pegel: -8, flag: { 'weltlauf-h-suppe': true } }, sagt: 'Heiß. Richtig.' },
      { id: 'weltlauf-kaesebrot', name: 'Käsebrot', text: 'Hält bis zum Frühstück. Knapp.', dauert: 10, wirkung: { satt: 18, laune: 2 } },
      { id: 'weltlauf-wasser', name: 'Großes Wasser', text: 'Niemand bestellt es. Alle sollten.', wirkung: { pegel: -12, flag: { 'weltlauf-h-wasser': true } }, sagt: 'Vernünftig. Ausnahmsweise.' }] },
  },

  aktivitaeten: {
    'weltlauf-sonnenaufgang': { form: 'dauer', name: 'Sonnenaufgang', text: 'Hinsetzen. Zusehen, wie es hell wird.', haltung: 'sitzt', min: 30, sek: 7, wenn: { zeit: ['05:30', '07:15'], wetter: 'klar' }, sperre: 'Die Sonne ist längst oben. Morgen wieder, ab halb sechs.',
      wirkt: { erholung: 24, 'weltlauf-stimmung': 20, 'weltlauf-heimweh': -20 }, ende: { sammle: { 'weltlauf-momente': 'weltlauf-m-sonnenaufgang' }, zustand: { 'weltlauf-ausgeruht': 120 }, effekt: { art: 'steigt', was: 'stern', gruppe: true }, tagebuch: 'Den Sonnenaufgang am Strand gesehen. Außer uns nur Möwen.' } },
    'weltlauf-sonnenuntergang': { form: 'dauer', name: 'Sonnenuntergang', text: 'Die Sonne geht hinter dem Salzsee unter. Mehr passiert nicht. Das reicht.', haltung: 'sitzt', min: 25, sek: 7, wenn: { zeit: ['19:00', '20:30'], wetter: 'klar' }, sperre: 'Der Sonnenuntergang ist zwischen sieben und halb neun. Bei klarem Himmel.',
      wirkt: { erholung: 14, laune: 12, 'weltlauf-stimmung': 26, 'weltlauf-heimweh': -8 }, ende: { sammle: { 'weltlauf-momente': 'weltlauf-m-sonnenuntergang' }, effekt: { art: 'steigt', was: 'herz', gruppe: true }, tagebuch: 'Sonnenuntergang über dem Salzsee. Keiner hat etwas gesagt. Fast keiner.' } },
    'weltlauf-bank': { form: 'dauer', name: 'Gartenbank', text: 'Eine Bank im Schatten. Davor ein Weg, auf dem nichts passiert.', ort: 'garten-palace', platz: 'sitz', min: 20, sek: 5, wirkt: { erholung: 12, 'weltlauf-trubel': -120 },
      ende: [{ wirkung: { zaehle: 'weltlauf-bank' } }, { wenn: { phase: 'siesta' }, wirkung: { zustand: { 'weltlauf-ausgeruht': 90 }, sammle: { 'weltlauf-momente': 'weltlauf-m-siesta' }, tagebuch: 'Siesta auf der Gartenbank. Eine Katze hat zugesehen.' } }] },
    'weltlauf-nickerchen': { form: 'dauer', name: 'Nickerchen unter den Oliven', text: 'Schatten, Zikaden, nichts zu tun.', haltung: 'liegt', min: 45, sek: 7, wenn: { phase: ['mittag', 'siesta'], wetter: 'klar' }, sperre: 'Unter den Oliven schläft man mittags und zur Siesta. Bei trockenem Boden.',
      wirkt: { erholung: 40, 'weltlauf-trubel': -120 }, ende: { zustand: { 'weltlauf-ausgeruht': 120 }, sammle: { 'weltlauf-momente': 'weltlauf-m-siesta' }, effekt: { art: 'steigt', was: 'z', gruppe: true }, tagebuch: 'Unter den Olivenbäumen eingeschlafen. Aufgewacht mit Abdruck.' } },
    'weltlauf-sterne': { form: 'dauer', name: 'Sterne gucken', text: 'Hinlegen, hochsehen. Der Sand ist noch warm.', haltung: 'liegt', min: 40, sek: 7, wenn: { zeit: ['21:30', '05:00'], wetter: 'klar' }, sperre: 'Sterne gibt es nachts. Bei klarem Himmel.',
      wirkt: { erholung: 14, 'weltlauf-stimmung': 18, 'weltlauf-heimweh': 8 }, ende: { zustand: { 'weltlauf-ausgeruht': 90 }, sammle: { 'weltlauf-momente': 'weltlauf-m-sterne' }, tagebuch: 'Am Strand gelegen und Sterne gezählt. Bei vierzig aufgehört.' } },
    'weltlauf-nachtbaden': { form: 'dauer', name: 'Nachtbaden', text: 'Der Pool gehört dir. Und dem Mond.', ort: 'pool-palace', im: 'wasser', min: 20, sek: 6, wirkt: { erholung: 20, nass: 220, 'weltlauf-stimmung': 22 },
      ende: { sammle: { 'weltlauf-momente': 'weltlauf-m-nachtbaden' }, effekt: { art: 'spritzt', gruppe: true }, tagebuch: 'Nachts im Pool geschwommen. Verboten gut.' } },
    'weltlauf-stapeln': { form: 'dauer', name: 'Liegen stapeln', text: 'Anheben, drauflegen, nächste.', haltung: 'steht', min: 25, sek: 6, wenn: { ereignis: 'weltlauf-liegenstapeln' }, sperre: 'Gestapelt wird abends ab Viertel nach sechs.', wirkt: { erholung: -14 },
      ende: [{ wirkung: { ruf: { personal: 2 }, zaehle: 'weltlauf-geholfen', einmal: 'weltlauf-stapelhilfe', sammle: { 'weltlauf-momente': 'weltlauf-m-stapler' }, tagebuch: 'Beim Liegenstapeln geholfen. Der Rücken hat es gemerkt, das Personal auch.',
        zufall: [{ p: 0.4, wirkung: { gib: { dosenbier: 1 }, sagt: 'Unter der dritten Liege: ein Dosenbier. Noch zu.' } }, { p: 0.25, wirkung: { sats: 150, sagt: 'Zwischen den Auflagen klimpert es.' } }] } }] },
  },

  punkte: [
    // Aushang mit dem Tagesprogramm (alle geplanten Ereignisse aller Pakete), dazu Postkarten gegen Heimweh
    ...[['weltlauf-aushang', 'lobby-palace', [34, 26]], ['weltlauf-aushang-wi', 'savina', [1, 15]]].map(([id, karte, at]) => ({ id, karte, at, name: 'Aushang und Postkarten', zeichen: 'karte', rede: [{ sagt: programm, wahl: [
      { text: 'Postkarte nach Hause (150 Sats)', wenn: { einmal: 'weltlauf-postkarte' }, zeige: 'immer', sperre: 'Heute ist schon eine unterwegs.', kostet: { sats: 150 }, pleite: 'Für die Briefmarke reicht es nicht.',
        sagt: '„Wetter gut, Essen viel, Liegen weg.“ Abgeschickt.', wirkung: { 'weltlauf-heimweh': -35, 'weltlauf-stimmung': 4, flag: { 'weltlauf-h-postkarte': true }, einmal: 'weltlauf-postkarte', zaehle: 'weltlauf-postkarte', dauert: 5 } },
      { text: 'Und das Wetter?', sagt: wetterbericht },
      { text: 'Weitergehen' }] }] })),
    { id: 'weltlauf-zeitung', ort: 'lobby-palace.sitzgruppe', platz: 'tisch', i: 0, name: 'Zeitung von heute', zeichne: { form: 'zeitung' }, zeichen: 'frage', klein: true, wenn: { zeit: ['05:30', '13:00'] },
      tun: { sagt: zeitung, wirkung: [{ wenn: { einmal: 'weltlauf-zeitung' }, wirkung: { einmal: 'weltlauf-zeitung', 'weltlauf-heimweh': -4, laune: 1, dauert: 5 } }] } },
    // Bildschirm in der Eingangshalle: zeigt, was in der Anlage los ist (und ist beim Stromausfall aus)
    { id: 'weltlauf-infoschirm', karte: 'lobby-palace', at: [33, 27], name: 'Infobildschirm', schirm: [
      { wenn: { ereignis: 'weltlauf-stromausfall' }, zeigt: 'aus', text: 'Schwarz. Man sieht sich selbst. Auch nicht besser.' },
      { wenn: { ereignis: 'weltlauf-feueralarm' }, zeigt: 'text', farbe: '#B03B2B', text: 'ALARM. Sammelplatz: Westseite der Lobby. Ruhe bewahren. Handtücher liegen lassen.' },
      { wenn: { ereignis: 'weltlauf-fluglotsen' }, zeigt: 'text', farbe: '#B03B2B', text: 'Abflüge: annulliert, annulliert, annulliert, verspätet, annulliert.' },
      { wenn: { wetter: ['regen', 'flut'] }, zeigt: 'text', farbe: '#2b4a7a', text: 'Regenprogramm: Kartenrunde in der Salinas-Halle. Bingo fällt nicht aus.' },
      { wenn: { ereignis: 'weltlauf-promi' }, zeigt: 'nachrichten', text: 'Laufband: „Prominenter Gast im Haus? Hotel schweigt.“' },
      { wenn: { thema: true }, zeigt: 'musik', text: programm },
      { zeigt: 'text', text: programm }] },
    // früh: Sonnenaufgang am Rettungsturm, Sprinkler in den Gärten
    { id: 'weltlauf-sonnenaufgang', ort: 'rettungsturm', platz: 'turm', name: 'Sonnenaufgang', zeichen: 'stern', wenn: { zeit: ['05:30', '07:15'], wetter: 'klar' }, tun: { aktivitaet: 'weltlauf-sonnenaufgang' } },
    ...SPRINKLER.map((at, i) => ({ id: `weltlauf-sprinkler-${i}`, karte: 'out', at, name: 'Sprinkler', bild: BILD('sprinkler'), zeichen: 'tropfen', klein: true, wenn: { zeit: ['05:30', '07:00'], wetter: 'klar' }, tun: { sagt: 'Einmal mittendurch. Kalt. Sehr kalt.',
      wirkung: [{ wirkung: { nass: 35, sonne: -4, effekt: { art: 'spritzt', n: 18, r: 1.8 } } }, { wenn: { einmal: 'weltlauf-sprinkler' }, wirkung: { laune: 4, 'weltlauf-stimmung': 3, einmal: 'weltlauf-sprinkler', sammle: { 'weltlauf-momente': 'weltlauf-m-sprinkler' } } }] } })),
    // jederzeit: die acht Bänke in den Gärten (zur Siesta zählt das als Siesta), mittags der Schatten unter den Oliven
    { id: 'weltlauf-bank', ort: 'garten-palace', platz: 'sitz', jede: true, name: 'Gartenbank', zeichen: 'bett', klein: true, tun: { aktivitaet: 'weltlauf-bank' } },
    { id: 'weltlauf-oliven', ort: 'baumplatz', platz: 'treff', name: 'Schatten unter den Oliven', zeichen: 'bett', wenn: { phase: ['mittag', 'siesta'], wetter: 'klar' }, tun: { aktivitaet: 'weltlauf-nickerchen' } },
    // abends: Sonnenuntergang von der Bank am Salzsee und von der Terrasse, gestapelte Liegen am Pool
    { id: 'weltlauf-abendbank', ort: 'salinen', platz: 'sitz', name: 'Bank am Salzsee', zeichen: 'stern', wenn: { zeit: ['19:00', '20:30'], wetter: 'klar' }, tun: { aktivitaet: 'weltlauf-sonnenuntergang' } },
    { id: 'weltlauf-abendtisch', karte: 'out', at: [45, 48], name: 'Tisch mit Blick auf den Salzsee', zeichen: 'stern', wenn: { zeit: ['19:00', '20:30'], wetter: 'klar' }, tun: { aktivitaet: 'weltlauf-sonnenuntergang' } },
    ...STAPEL.map((at, i) => ({ id: `weltlauf-liegenstapel-${i}`, karte: 'out', at, passiv: true, bild: BILD('liegenstapel'), wenn: { zeit: ['18:40', '05:00'], nicht: { wetter: ['regen', 'flut'] } } })),
    // nachts: Sterne am Strand, der Pool (gesperrt, also reizvoll), die Suppe in der Kaffee-Ecke
    { id: 'weltlauf-sterne', ort: 'strand-mitte', platz: 'verkauf', i: 0, name: 'Sternenhimmel', zeichen: 'stern', wenn: { zeit: ['21:30', '05:00'], wetter: 'klar' }, tun: { aktivitaet: 'weltlauf-sterne' } },
    { id: 'weltlauf-nachtpool', ort: 'pool-palace', platz: 'einstieg', i: 3, name: 'Pool bei Nacht', zeichen: 'tropfen', wenn: { zeit: ['22:00', '05:00'], nicht: { wetter: ['regen', 'flut'] } }, rede: [{ sagt: 'Der Pool ist nachts gesperrt. Das Schild sagt es. Das Wasser sagt etwas anderes.', wahl: [
      { text: 'Reinspringen (er schaut weg)', wenn: { merk: { 'weltlauf-nachtwache.bier': 1 } }, sagt: 'Der Nachtwächter prüft sehr gründlich eine Palme.', tun: { aktivitaet: 'weltlauf-nachtbaden' } },
      { text: 'Reinspringen', chance: { basis: 0.55, zustand: { betrunken: -0.2, voll: -0.35 }, ruf: { personal: 0.02 } }, gut: { sagt: 'Keiner da. Rein.', tun: { aktivitaet: 'weltlauf-nachtbaden' } },
        schlecht: { sagt: 'Eine Taschenlampe. „Der Pool ist zu.“ Du stehst da, ein Bein drin.', wirkung: { ruf: { personal: -2 }, nass: 30, laune: -2, zaehle: 'erwischt', tagebuch: 'Beim Nachtbaden erwischt. Mit einem Bein.' } } },
      { text: 'Lieber nicht' }] }] },
    { id: 'weltlauf-nachtkueche', ort: 'lobby-palace.piacere', platz: 'theke', i: 0, name: 'Mitternachtssuppe', zeichen: 'teller', wenn: { zeit: ['23:00', '00:30'], nicht: { ereignis: 'weltlauf-stromausfall' } }, tun: { karte: 'weltlauf-nachtkueche' } },
  ],

  // Puls der Welt: jede Urlaubsminute, solange die Bedingung gilt (Haken minute in index.js)
  puls: [
    { wenn: { zeit: ['05:30', '07:00'], wetter: 'klar', raum: 'out' }, effekt: SPRINKLER.map(at => ({ art: 'spritzt', at, karte: 'out', n: 8, r: 1.4, ms: 1500 })) },
  ],

  sammlungen: {
    'weltlauf-momente': { name: 'Urlaubsmomente', text: 'Was man später erzählt. Oder verschweigt.', eintraege: [
      { id: 'weltlauf-m-sonnenaufgang', name: 'Sonnenaufgang am Strand', text: 'Halb sechs, Rettungsturm, niemand sonst.', hinweis: 'Ganz früh am Rettungsturm.' },
      { id: 'weltlauf-m-sonnenuntergang', name: 'Sonnenuntergang am Salzsee', text: 'Von der Bank oder vom Terrassentisch.', hinweis: 'Abends Richtung Salzsee schauen.' },
      { id: 'weltlauf-m-sprinkler', name: 'Durch den Sprinkler', text: 'Kalt. Wach.', hinweis: 'Früh morgens in den Gärten.' },
      { id: 'weltlauf-m-siesta', name: 'Siesta im Schatten', text: 'Bank oder Olivenbaum. Hauptsache nichts.', hinweis: 'Zur Siesta hinlegen, wo Schatten ist.' },
      { id: 'weltlauf-m-sterne', name: 'Sternenhimmel', text: 'Bei vierzig aufgehört zu zählen.', hinweis: 'Nachts am Strand.' },
      { id: 'weltlauf-m-nachtbaden', name: 'Nachtbaden', text: 'Verboten gut.', hinweis: 'Nachts am Pool. Offiziell nicht.', geheim: true },
      { id: 'weltlauf-m-stapler', name: 'Liegen gestapelt', text: 'Hundertvierunddreißig. Jeden Abend.', hinweis: 'Abends dem Personal am Pool helfen.' },
    ], belohnung: [{ ab: 8, text: 'Acht Urlaubsmomente', wirkung: { sats: 800, 'weltlauf-stimmung': 10 } }, { ab: 20, text: 'Zwanzig Urlaubsmomente', wirkung: { sats: 2500, ruf: { personal: 5 } } }, { alle: true, text: 'Alles erlebt', wirkung: { sats: 6000, band: 'gold' } }] },
  },
};

// ---------- Tagebuch, das den Tag nacherzählt (aufgerufen aus den Haken in index.js) ----------
const PHASE_SATZ = { frueh: 'Früher Morgen', fruehstueck: 'Frühstückszeit', pool: 'Vormittag', mittag: 'Mittag', siesta: 'Siesta', nachmittag: 'Nachmittag', abendessen: 'Abendessen', show: 'Showzeit', nacht: 'Die Nacht', tief: 'Nach der Sperrstunde' };
const NACHSATZ = [['voll', 'Der Rest ist verschwommen.'], ['weltlauf-reizueberflutet', 'Es war zu laut für alles.'], ['sonnenbrand', 'Die Haut meldet sich.'], ['betrunken', 'Die Wege waren schräger als sonst.'], ['weltlauf-hat-heimweh', 'Mit den Gedanken zu Hause.'],
  ['weltlauf-mittagshitze', 'Zu heiß für alles.'], ['hungrig', 'Mit leerem Magen.'], ['weltlauf-siesta', 'Niemand wollte etwas.'], ['weltlauf-urlaubsmodus', 'So darf es bleiben.'], ['erholt', 'Gut erholt.'], ['nass', 'Noch nicht wieder trocken.']];
const mal = n => (n === 1 ? 'einmal' : `${zahlwort(n)}mal`);
const summe = (n, vor) => Object.entries(n || {}).filter(([key]) => key.startsWith(vor)).reduce((s, [, v]) => s + v, 0);
// Eine Zeile über die Phase, die gerade zu Ende ging: wo die Gruppe vor allem war, was sie dort tat, wie es ihr dabei ging
export function erzaehle(k, alt, p) {
  const top = Object.entries(p.wo).sort((a, b) => b[1] - a[1])[0];
  if (!top || top[1] < 4 || !ORTE[top[0]] || !PHASE_SATZ[alt]) return '';
  const jetzt = k.s.heute.n, best = summe(jetzt, 'karte:') - summe(p.n, 'karte:'), akt = summe(jetzt, 'akt:') - summe(p.n, 'akt:'), erw = (jetzt.erwischt || 0) - (p.n.erwischt || 0);
  const tat = [best > 0 && `${zahlwort(best)} ${best === 1 ? 'Bestellung' : 'Bestellungen'}`, akt > 0 && `${mal(akt)} etwas unternommen`, erw > 0 && `${mal(erw)} erwischt`].filter(Boolean);
  const nach = NACHSATZ.find(([z]) => aktivVon(k.s).includes(z))?.[1] || '';
  return `${PHASE_SATZ[alt]}: meist ${ORTE[top[0]].name.split(' · ')[0]}. ${tat.length ? `${tat.join(', ')}. ` : ''}${nach}`.trim();
}
// Die Bilanz des Tages (Regel der Nacht: die Zähler von gestern stehen noch)
export function bilanz(k) {
  const p = teil(k), n = k.s.heute.n, max = k.s.heute.max;
  if (!p || !Object.keys(n).length) return;
  const neu = Object.values(k.s.alben['weltlauf-momente'] || {}).filter(t => t === k.l.tag - 1).length, best = summe(n, 'karte:');
  schreibe(k.s, k.l, `Bilanz von gestern (Tag ${(p.tage - 1) % 7 + 1} von 7): ${zahlwort(best)} ${best === 1 ? 'Bestellung' : 'Bestellungen'}, Pegel bis ${Math.round(max.pegel || 0)}, Sonne bis ${Math.round(max.sonne || 0)}${neu ? `, ${zahlwort(neu)} ${neu === 1 ? 'neuer Urlaubsmoment' : 'neue Urlaubsmomente'}` : ''}.`);
}
