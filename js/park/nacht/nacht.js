// Park-Welt, Paket „nacht“: gemeinsame Kennungen und der Nachtplan (wer wann wo ist). Übergabe: docs/park/nacht.md.
import { gilt, minuten, hhmm, rnd, hashStr, wirke } from '../../ibiza/kern.js';
import { schluss as parkschluss } from '../simwelt.js';

export const N = n => `nacht-${n}`;
export const NUR = N('nur'), FAHRTEN = N('fahrten');
export const nur = id => ({ sammle: { [NUR]: N(`o-${id}`) } });
// Hat der Park länger auf (Nachtpark, Halloween, Wintertraum, Leitstand), beginnt die Nacht erst mit dem Schluss. OFFEN läuft ab 20 Uhr, solange noch Gäste da sind; SPAET bis zum Morgen danach
export const OFFEN = N('offen'), SPAET = N('spaet'), ZU = { nicht: { ereignis: OFFEN } }, schluss = k => parkschluss(k.s);
export const uhr = min => (min % 60 ? hhmm(min) : ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf'][min / 60 % 12]);
export const NOCH_NICHT = { von: '05:30', weg: true, vorrang: true, wenn: { ereignis: OFFEN } }; // Planeintrag für alle, die erst nach dem Schluss anfangen
export const NACHTS = { zeit: ['20:00', '05:00'], ...ZU }, TROCKEN = { nicht: { wetter: ['regen', 'gewitter'] } }, KEIN_GEWITTER = { nicht: { wetter: 'gewitter' } };
export const heute = key => k => k.s.einmal[N(key)] === k.l.tag, gestern = key => k => k.s.einmal[N(key)] === k.l.tag - 1;
export const jeNacht = (l, k, salz) => l[Math.floor(rnd(k.l.tag, hashStr(N(salz))) * l.length)];
export const parkname = k => (k.s.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane');
export const merk = (k, wer) => k.s.merk[N(wer)] || {};
export const TSCHUESS = { text: 'Gute Nacht.' };
export const spur = (k, ziel) => wirke({ flag: { 'ziel-ort': ziel }, merkeBei: { [N('spur')]: { ziel } } }, k); // goldene Spur, die mit der Nacht wieder verschwindet
// Kasten zeichnen, in Feldern mit Versatz in Pixeln
export const kasten = (g, T, x, y) => (f, a, b, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x * T + a), Math.round(y * T + b), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
export const imBild = (v, x, y, r = 6) => x > v.x0 - r && x < v.x1 + r && y > v.y0 - r && y < v.y1 + r;

// Wilkos Runde: Platz: [Name, dann geht er dorthin los]. Hatte der Park länger auf, macht er danach noch den Kesselplatz
export const HELL = { 'park.kesselplatz': ['Kesselplatz', '20:05'], 'park.fabrikhof': ['Fabrikhof', '20:27'], 'park.hansaplatz': ['Hansaplatz', '21:00'], 'park.tempelplatz': ['Tempelplatz', '21:40'], 'park.dorfplatz': ['Dorfplatz', '22:10'] };
export const oleDran = min => (min >= 1365 ? null : Object.entries(HELL).filter(([, [, von]]) => minuten(von) <= min).at(-1)?.[0]) || 'park.kesselplatz';

// Was heute Nacht wo los ist: [Kennung, Ort, von, bis, Satz, Bedingung]. Lüttich sagt es an, im Tagesprogramm steht es unter „Man hört“
export const PLAN = [
  ['sturz', 'park.giesshalle', '20:15', '21:20', 'Prüffahrt auf dem Sturz der Maschine. Swantje nimmt Freiwillige.', KEIN_GEWITTER],
  ...[['22:45', { nicht: { ereignis: SPAET } }], ['00:30', { ereignis: SPAET }]].map(([bis, wenn]) => ['laterne', oleDran, '20:05', bis, 'Wilko stellt die Laternen klein. Einen Platz lässt er auf Wunsch hell.', wenn]),
  ['kart', 'park-gaenge.kart-depot', '21:00', '04:30', 'Unter dem Park fahren sie Rennen. Dörte im Kart-Depot weiß angeblich von nichts.', null],
  ['volldampf', 'park.turbinenhalle', '21:45', '22:35', 'Prüffahrt auf Volldampf.', KEIN_GEWITTER],
  ['putz', 'park.hansaplatz', '22:30', '23:50', 'Rosis Kolonne schrubbt die Plätze und fängt am Hansaplatz an. Sie finden jede Nacht etwas.', null],
  ['nordlicht', 'park.dorfplatz', '23:30', '00:15', 'Die Polarlichterhalle prüft ihre Projektoren, bei offenem Dach. Über dem Dorfplatz wird es grün.', KEIN_GEWITTER],
  ['inka', 'park.inka-station', '23:15', '00:20', 'Prüffahrt auf der Rache der Inka.', KEIN_GEWITTER],
  ['ventil', 'park.kesselplatz', '00:00', '00:20', 'Um Mitternacht lässt der Kessel ab. Einer muss am Rad drehen.', null],
  ['familie', 'park.familien-station', '00:45', '01:45', 'Prüffahrt auf der Familienachterbahn.', KEIN_GEWITTER],
  ['uebung', 'park.kesselplatz', '02:00', '02:20', 'Evakuierungsübung. Frau Brandmeier sucht noch jemanden, der Leute überreden kann.', { nicht: { ereignis: N('ue-laeuft') } }],
  ['kanal', 'park.kontorhaus', '02:15', '04:30', 'Die Barkasse fährt nachts über schwarzes Wasser.', KEIN_GEWITTER],
  ['drohnen', 'park.verteilerplatz', '03:30', '04:00', 'Drohnenrunde. Enno lässt mitgucken.', KEIN_GEWITTER],
  ['selbsttest', 'park.fabrikhof', '03:30', '03:40', 'Um halb vier testen sich die Maschinen auf dem Fabrikhof selbst.', KEIN_GEWITTER],
];
export function heuteNacht(k) {
  const zu = schluss(k), ab = (id, von) => (id === 'kart' ? minuten(von) : Math.max(minuten(von), zu)); // die Karts fahren unter dem Park, da merkt kein Gast etwas
  return PLAN.filter(([id, , von, bis, , wenn]) => minuten(bis) > Math.max(k.l.min, ab(id, von)) && gilt(wenn, k)).map(([id, ort, von, bis, text]) => ({ id: N(id), ort: ort.call ? ort(Math.max(k.l.min, zu)) : ort, wann: `${hhmm(ab(id, von))} bis ${bis}`, von: ab(id, von), jetzt: k.l.min >= ab(id, von), text })).sort((a, b) => a.von - b.von);
}
export const satz = z => `${z.text} (${z.jetzt ? 'jetzt' : `ab ${hhmm(z.von)}`})`;
export const gehoert = k => (k.l.min >= 1170 ? heuteNacht(k).sort((a, b) => b.jetzt - a.jetzt || a.von - b.von).slice(0, 5) : []);

export function minute(k) { // läuft jede Minute: Ist noch offen? Und am Morgen führt keine Spur der Nacht mehr irgendwohin
  const zu = schluss(k), offen = k.l.min >= 1195 && k.l.min < zu, an = gilt({ ereignis: OFFEN }, k), z = merk(k, 'spur').ziel;
  if (offen && !an) wirke({ loese: { [OFFEN]: zu - k.l.min } }, k); if (!offen && an) wirke({ loeseAus: OFFEN }, k);
  if (offen && zu > 1200 && !gilt({ ereignis: SPAET }, k)) wirke({ loese: { [SPAET]: 1740 - k.l.min } }, k);
  if (z && k.l.min < 1170) { delete k.s.merk[N('spur')]; if (k.s.flags['ziel-ort'] === z) wirke({ flagWeg: 'ziel-ort' }, k); }
}

// ---------- Fundstücke: Rosis Kolonne findet jede Nacht etwas, das einem aus der Nachtschicht gehört ----------
// wem: [Name, Fund, Text, was er sagt, wenn er es wiederbekommt]
export const FUNDE = {
  enno: ['Propeller', 'Drei Blätter, daumennagelgroß. Eine fliegt heute im Kreis.', 'Die Zwei! Seit Dienstag fliegt die Zwei nur Linkskurven. Hier, das wollte ich eigentlich für einen neuen ausgeben.'],
  doerte: ['Deckel einer Thermoskanne', 'Riecht nach Linsen. Seit Jahren.', 'Der Deckel! Ich trinke seit Sonntag aus dem Kännchen für Batteriewasser. Aus einem neuen, bevor ihr fragt.'],
  swantje: ['Stempel „GEPRÜFT“', 'Mit Datum. Das Datum stimmt sogar.', 'Mein Stempel. Offiziell ist seit gestern keine Bahn geprüft. Das bleibt unter uns und dem Hafenbecken.'],
  luettich: ['Lesezeichen', 'Eine Busfahrkarte von 1987, laminiert.', 'Seite 214. Ich habe drei Nächte lang geraten, wo ich war. Der Mörder stand schon fest und ich wusste es nicht.'],
  addi: ['Handschuh, links', 'Größe elf. Innen Fell, außen Geschichte.', 'Der linke! Ich habe seit gestern zwei rechte an. Man greift dann immer daneben.'],
  ole: ['Haken', 'Messing, an einem Ende blank. Er passt auf keine Tür.', 'Ohne den komme ich an die hohen Laternen nur mit Springen. Und ich springe seit 2011 nicht mehr.'],
};
export const fundDing = wer => N(`f-${wer}`);
export const zurueck = wer => ({ text: `Gehört das Ihnen? (${FUNDE[wer][0]})`, vorn: true, wenn: { hat: fundDing(wer) }, kostet: { [fundDing(wer)]: 1 }, sagt: FUNDE[wer][2], wirkung: { sats: 350, laune: 4, zaehle: N('zurueck'), merkeBei: { [N(wer)]: { fund: 1 } } } });
