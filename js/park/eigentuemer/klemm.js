// Park-Welt, Paket „eigentuemer“: Herr Klemm, Betriebsleiter und Stellvertreter. In Casual führt er den Park und geht seinen Rundgang. In der Simulation läuft er
// der Gruppe hinterher, hält einem die nächste Entscheidung hin und trifft sie selbst, wenn die Frist um ist (das rechnet js/park/sim/leitung). Abends bringt er den Tagesbericht.
// Hier steht, was er will (anlass), was er sagt (rede) und wie er hinterherläuft (Bildschicht); der Tagesplan steht in index.js.
import * as F from '../../ibiza/figuren.js';
import { REG, rnd, hashStr } from '../../ibiza/kern.js';
import { park, modus, vorfaelle, MODUS } from '../simwelt.js';
import { aufSeite, spruch } from '../leitstand/tafel.js';
import { berichtZeilen, optionName, ortVon, satz, ansage, CHEF } from '../leitstand/seiten.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { FIN, ersteWelt, geh, parkName as parkname, rundgangAus, schritt, stunde, weiterStunde } from '../einzug/schritt.js';
import { bestellbar, bestellen } from '../einzug/finale.js';
import { hoert } from './folgen.js';

export const KLEMM = 'eigentuemer-klemm';
export { parkname };
const lage = (k, m) => park(k)?.lies(m) ?? null, L = k => lage(k, 'leitung'), zahl = n => Math.round(n).toLocaleString('de-DE');
export const offene = k => [...(L(k)?.entscheidungen ?? [])].sort((a, b) => a.frist - b.frist);
// Ankunft, erste Stunde und Finale führt das Paket einzug: Er wartet, bis er dran ist (Schritt 2, am Leitstand der Suite). Danach lässt er die Gruppe den Rest des Tages in Ruhe, solange der Rundgang noch läuft
const ruhe = k => !!(schritt(k) || k.s.flags[FIN] || (stunde(k) && (stunde(k) < 3 || k.s.einmal['eigentuemer-gruss'] === k.l.tag)));
// Der Tagesbericht gilt von 23 Uhr bis zur Öffnung am nächsten Morgen; danach liegt er im Leitstand unter „Tagesbericht“, und niemand läuft ihm hinterher
const neuerBericht = k => { const l = L(k), b = l?.bericht; return b && b.tag > (+k.s.flags['eigentuemer-bericht'] || 0) && (b.tag === l.tag || (b.tag === l.tag - 1 && l.minute < l.oeffnung.von)) ? b : null; };
const rest = e => (e.frist <= 1 ? 'Noch eine Minute' : `Noch ${e.frist} Minuten`);

// Was er gerade von der Gruppe will: gruss (stellt sich vor) · offen (eine Entscheidung) · bericht · folgt (läuft mit) · null (er hat seinen eigenen Tag)
export function anlass(k) {
  if (!L(k) || ruhe(k)) return null;
  if (!k.s.flags['eigentuemer-da']) return k.l.min < 1320 ? 'gruss' : null; // nach zehn stellt sich niemand mehr vor: Die Nacht gehört der Familie, er kommt am Morgen
  if (modus(k) === 'simulation' && offene(k).length) return 'offen';
  if (modus(k) === 'simulation' && neuerBericht(k)) return 'bericht'; // in Casual hebt er ihn auf, bis ihn jemand anspricht
  const f = k.s.flags['eigentuemer-folgt']; // 'ja' und 'nein' hat jemand gesagt; sonst läuft er in der Simulation mit, solange der Park offen ist
  return f === 'ja' || (f !== 'nein' && modus(k) === 'simulation' && L(k).offen) ? 'folgt' : null;
}

// ---------- Gespräch ----------
let thema = null, antwort = ''; // die Entscheidung, die er gerade hinhält; was der Park darauf gesagt hat
const dran = k => offene(k).find(e => e.id === thema);
const HER = { stoerfall: 'Kurz und ruhig:', bahn: 'Eine Bahn steht.', wartung: 'Die Technik fragt.', besetzung: 'Es fehlt jemand.', bestellung: 'Das Lager fragt.', sonst: 'Eine Unterschrift.' };
const NACH = { stoerfall: 'Ich gebe es durch. Ohne Blaulicht im Gesicht.', bahn: 'Ich rufe die Technik. Die sitzt schon im Kart.', wartung: 'Notiert, mit Uhrzeit.', besetzung: 'Es geht jemand hin. Er weiß es noch nicht.', bestellung: 'Kommt morgen vor sechs. Durch den Keller.', sonst: 'Abgeheftet.' };
const frage = k => { const e = offene(k)[0]; thema = e?.id ?? null; if (!e) return 'Hat sich erledigt.'; const n = offene(k).length - 1;
  return `${HER[e.sorte] ?? HER.sonst} ${satz(e.text)} ${rest(e)}, danach nehme ich „${optionName(e, 0)}“.${n ? ` Und ${n === 1 ? 'eine Sache' : `${n} Sachen`} danach.` : ''}`; };
const optionen = [0, 1, 2, 3].map(i => ({ wenn: k => { const e = dran(k); return !!e && i < e.optionen.length; }, text: k => { const e = dran(k); return e ? optionName(e, i) : ''; }, weiter: 'nochwas', sagt: () => antwort,
  wirkung: k => { const e = dran(k), r = park(k)?.befehl('leitung', { art: 'entscheide', id: thema, wahl: i }); antwort = r?.ok ? NACH[e?.sorte] ?? NACH.sonst : r?.text ?? 'Das Funkgerät schweigt.'; k.meld.push({ art: 'auftrag', was: 'ton', v: 'ui' }); } }));
const zumOrt = { text: 'Hinlaufen und nachsehen', wenn: k => { const e = dran(k); return !!e && !!ortVon({ lies: m => lage(k, m) }, e); }, wirkung: k => { const o = ortVon({ lies: m => lage(k, m) }, dran(k)); if (o) k.meld.push({ art: 'auftrag', was: 'reise', v: o }); } };
const entscheidung = { sagt: frage, wahl: [...optionen, zumOrt, { text: 'Später' }] };

function lagebericht(k) { // drei Sätze: erst was klemmt, dann die Zahlen
  const l = L(k), B = lage(k, 'bahnen'), P = lage(k, 'betrieb'), N = lage(k, 'netze'), G = lage(k, 'gaeste'), s = [];
  if (!l) return 'Ich warte auf die ersten Zahlen.';
  const steht = l.offen && B ? Object.values(B.fahrgeschaefte).filter(f => f.status !== 'offen') : [], fehlt = P?.personal.unterbesetzt.length || 0;
  if (steht.length) s.push(`${steht[0].name} steht${steht.length > 1 ? `, dazu ${steht.length - 1} weitere` : ''}.`);
  if (G?.gedraenge.rot) s.push('In einer Gasse ist es zu voll.');
  if (N && !N.strom.ok) s.push('Wir laufen auf Notstrom.');
  if (fehlt) s.push(`${fehlt === 1 ? 'Eine Station ist' : `${fehlt} Stationen sind`} knapp besetzt.`);
  const d = l.zufriedenheit.abzuege, schlimm = Object.keys(d).sort((a, b) => d[b] - d[a])[0];
  if (l.offen && d[schlimm] >= 3) s.push(`Am meisten stört die Gäste: ${l.zufriedenheit.abzugNamen[schlimm]}.`);
  return `${s.slice(0, 3).join(' ') || 'Es klemmt nichts. Ich habe zweimal nachgesehen.'} ${l.offen ? `${zahl(l.gaeste.imPark)} Gäste, ${zahl(l.umsatz.heute)} Euro bis jetzt.` : 'Der Park ist zu, die Nacht gehört der Technik.'}`;
}
const rundgang = k => { const r = lage(k, 'betrieb')?.rundgang; return !r ? 'Der Rundgang steht noch aus.' : r.ok ? 'Einmal ganz herum, um halb neun. Alles sauber, alles besetzt. Ich habe trotzdem etwas aufgeschrieben.' : `Um halb neun, einmal herum. ${r.maengel.slice(0, 2).join('. ')}. Steht auf dem Klemmbrett.`; };
const kurz = B => berichtZeilen(B).slice(0, 3).map(z => `${z.n} ${z.w}`).join(', ');
const gelesen = k => { const b = L(k)?.bericht; if (b) k.s.flags['eigentuemer-bericht'] = b.tag; };
const fuehre = m => ({ flag: { [MODUS]: m, 'eigentuemer-folgt': '' } });
const stellt = m => [fuehre(m), { flag: { 'eigentuemer-da': 'ja' }, einmal: 'eigentuemer-gruss' }, k => { weiterStunde(k, 2); }]; // die Frage ist beantwortet: Er ist vorgestellt, und der Rundgang geht weiter
const tafel = { text: 'Leitstand zeigen', wirkung: [{ wenn: { nicht: { hat: 'leitstand-tafel' } }, wirkung: { gib: { 'leitstand-tafel': 1 } } }, { tun: { tafel: aufSeite('start') } }] };

const FUEHRT = [{ text: 'Casual: Machen Sie das, wir gehen spazieren', weiter: 'gefuehrt', wirkung: stellt('casual'), sagt: 'Gern. Preise, Personal, Störungen: Sie merken davon nichts. Das ist der Sinn der Sache.' },
  { text: 'Simulation: Wir führen den Park selbst', weiter: 'gefuehrt', wirkung: stellt('simulation'), sagt: k => `Dann laufe ich mit${stunde(k) ? ', sobald Sie sich umgesehen haben' : ''}. Wenn etwas zu entscheiden ist, halte ich Ihnen das Klemmbrett hin. Zumachen kann der Park nicht, keine Sorge.` }];
const ALLEIN = { text: 'Ab hier finden wir allein weiter', wirkung: k => { rundgangAus(k); }, sagt: 'Dann lasse ich Sie laufen. Was heute los ist, steht unter „Heute“.' }; // der Rundgang ist aus, der Knopf oben auch
export const rede = [
  // Er stellt sich genau einmal vor und fragt genau einmal, wer den Park führt: am Leitstand der Suite, oder, wer den Rundgang ausgelassen hat, wo man ihn trifft. Umschalten geht danach jederzeit
  { wenn: k => stunde(k) === 1, sagt: 'Klemm, Betriebsleiter. Gleich. Erst das Bett, dann der Park. Frau Polster steht in der Diele und hat eine Liste.', wahl: [{ text: 'Bis gleich' }] },
  { wenn: k => !k.s.flags['eigentuemer-da'] || stunde(k) === 2, wirkung: [{ wenn: { nicht: { hat: 'leitstand-tafel' } }, wirkung: { gib: { 'leitstand-tafel': 1 } } }],
    sagt: 'Klemm, Betriebsleiter. Ihnen gehört das jetzt alles, ich habe es gezählt. Auf dieser Tafel sehen Sie den ganzen Park. Eine Frage: Führen Sie ihn selbst, oder soll ich?',
    wahl: [...FUEHRT, { text: 'Was macht der rote Knopf?', weiter: 'rot' }] },
  { id: 'rot', nur: true, sagt: 'An dem Knopf klebt ein Zettel: „Nein.“ Christians Finger schwebt darüber. Hildegard: „Junge.“ Der Finger schwebt weg. Herr Klemm atmet aus. „Also: Sie oder ich?“', wahl: FUEHRT },
  { id: 'gefuehrt', nur: true, sagt: k => (stunde(k) ? 'Die Tafel gehört jetzt in Ihre Tasche. Wechseln können Sie jederzeit, bei mir oder dort unter „Führung“. Und jetzt fahren Sie erst mal Bahn.' : 'Die Tafel gehört jetzt in Ihre Tasche. Wechseln können Sie jederzeit, bei mir oder dort unter „Führung“.'), wahl: [
    { text: k => `Zur ersten Fahrt: ${ersteWelt(k).bahn}`, wenn: k => stunde(k) === 3, wirkung: k => { geh(k); } }, { ...ALLEIN, wenn: k => stunde(k) === 3 }, { text: 'Gleich', wenn: k => stunde(k) > 0 }, { text: 'Weitermachen', wenn: k => !stunde(k) }] },
  { wenn: k => modus(k) === 'simulation' && offene(k).length > 0, ...entscheidung },
  { wenn: k => !!neuerBericht(k), sagt: k => { const B = neuerBericht(k) ?? L(k)?.bericht; return `Der Tagesbericht, Tag ${B.tag}. ${kurz(B)}.${B.satz ? ` Auf der Rückseite steht: „${B.satz.text}“ Unterschrift: ${B.satz.name}.` : ''}`; },
    wahl: [{ text: 'Gut gemacht, sagen Sie das allen', wirkung: [gelesen, { ruf: { personal: 2 }, laune: 2 }], sagt: 'Ich hänge es an die Kantinentür. Neben den Speiseplan. Da lesen sie es.' },
      { text: 'Morgen geht das besser', wirkung: [gelesen, { ruf: { personal: -1 } }], sagt: 'Ich sage es weiter. In meinen Worten.' }, { text: 'Den ganzen Bericht zeigen', wirkung: [gelesen, { tun: { tafel: aufSeite('bericht') } }] }] },
  { sagt: k => (modus(k) === 'simulation' ? lagebericht(k) : L(k)?.offen ? `Läuft alles. ${lagebericht(k)}` : `Läuft alles. ${parkname(k)} schläft, ich noch nicht.`),
    wahl: [{ text: 'Wie war der Rundgang?', wenn: { zeit: ['09:00', '20:00'] }, sagt: rundgang },
      { text: 'Kommen Sie mit', wenn: k => anlass(k) !== 'folgt', wirkung: { flag: { 'eigentuemer-folgt': 'ja' } }, sagt: 'Zwei Schritte dahinter. Wie immer.' },
      { text: 'Gehen Sie ruhig vor', wenn: k => anlass(k) === 'folgt', wirkung: { flag: { 'eigentuemer-folgt': 'nein' } }, sagt: 'Dann mache ich meine Runde. Wenn etwas ist, bin ich da, bevor Sie rufen.' },
      tafel, { text: 'Ab jetzt führen wir selbst', wenn: k => modus(k) === 'casual', wirkung: fuehre('simulation'), sagt: 'Dann halte ich Ihnen ab jetzt das Klemmbrett hin.' },
      { text: 'Führen Sie den Park, Herr Klemm', wenn: k => modus(k) === 'simulation', wirkung: fuehre('casual'), sagt: 'Ich übernehme. Sie merken davon nichts.' },
      { ...ALLEIN, wenn: k => stunde(k) > 0 }, { text: 'Die alte Direktion schon heute bestellen', wenn: bestellbar, wirkung: bestellen }, { text: 'Weitermachen' }] },
  { id: 'nochwas', nur: true, sagt: k => (offene(k).length ? frage(k) : 'Das war alles. Für jetzt.'), wahl: [...optionen, zumOrt, { text: 'Weitergehen' }] },
];

// ---------- Er läuft hinterher ----------
const DRAUSSEN = /^park-(wc|u-)/, PRIVAT = /\.(zimmer-(?!528)|wc|umkleide|suite-(bad|schlafraum))/; // hier wartet er vor der Tür: Toiletten, Verstecke, Zimmer, Bad und Schlafraum der Suite (Zimmer 528 ist die Suite selbst)
const STILLE = Object.entries(ORTE).filter(([id]) => PRIVAT.test(id)).map(([, o]) => o), privat = (karte, u) => STILLE.some(o => o.map === karte && u.x >= o.rect[0] && u.x < o.rect[2] + 1 && u.y >= o.rect[1] && u.y < o.rect[3] + 1);
const punkteAuf = karte => [...REG.punkte.values()].map(p => F.stelleVon(p, ORTE)).filter(s => s?.karte === karte); // wo etwas zum Antippen ist, stellt er sich nicht hin
const RUFT = { gruss: ['Herr Rüther? Einen Moment, bitte.', 'Entschuldigung, die neuen Eigentümer?'], bericht: ['Der Tagesbericht wäre da.', 'Eine Unterschrift noch, dann ist Feierabend.'], morgens: ['Der Bericht von gestern wäre noch da.', 'Von gestern fehlt eine Unterschrift.'] };
const UNTERWEGS = [
  [k => L(k)?.preisindex > 1.3, ['Die Preise stehen jetzt oben. Die Gäste noch unten.', 'Bei dem Eintritt gehen sie langsamer. Sie rechnen im Gehen.']],
  [k => L(k)?.auslastung > 0.9, ['Voller wird es heute nicht. Darf es auch nicht.']],
  [k => k.l.wetter.gewitter, ['Bei Gewitter fahren die Bahnen draußen nicht. Und ich nicht im offenen Kart.']],
  [k => k.karte === 'park-gaenge', ['Hier unten fährt alles, was oben keiner sehen soll.', 'Rechts gehen. Die Karts sind leise und haben Vorrang.']],
  [() => true, ['Ich laufe nur mit. Beachten Sie mich nicht.', 'Dreißigtausend Schritte. Gestern.', 'Der Mülleimer da stand gestern noch gerade.', 'Wenn alles läuft, sieht es aus, als wäre nichts zu tun.']],
];
let ab = 0, sitz = null, rufAb = 0, redeAb = 0, gerufen = null, meiner = false, seit = 0;
const frei = (G, x, y, max) => { const z = F.naheFrei(G, x, y, max); return z && G.frei(z[0], z[1]) ? [z[0] + 0.5, z[1] + 0.5] : null; };
export const folge = {
  id: 'eigentuemer-klemm',
  stand: () => ({ meiner }),
  geht(c) { const fig = c?.W && F.figur(c.W, KLEMM); if (meiner && fig) { fig.lokal = null; fig.q = fig.c = null; } meiner = false; sitz = null; }, // die Karte wechselt: Er kommt gleich durch dieselbe Tür nach
  takt(c) {
    if (!c.W || !c.u || c.echt < ab) return; ab = c.echt + 350;
    const fig = F.figur(c.W, KLEMM), u = c.u, G = c.W.N.G[c.karte]; if (!fig || !G) return;
    if (sitz?.karte !== c.karte) sitz = { karte: c.karte, x: u.x, y: u.y, seit: c.echt, punkte: punkteAuf(c.karte) }; // hier kam die Gruppe herein
    const k = c.kx(), will = DRAUSSEN.test(c.karte) || c.s.in ? null : anlass(k);
    if (!will) { if (meiner && fig.lokal) F.lasse(c.W, fig, c.L); meiner = false; return; }
    if (c.echt - sitz.seit < 2200 || privat(c.karte, u)) return; // im Bad und im Schlafraum bleibt er stehen, wo er ist, und schweigt
    const alle = [u, ...(c.v?.st?.units ?? [])], x0 = Math.min(...alle.map(q => q.x)), x1 = Math.max(...alle.map(q => q.x)); // die Gruppe steht nebeneinander: Er bleibt links oder rechts davon, nie mittendrin
    const nah = p => Math.min(...alle.map(q => Math.hypot(p.x - q.x, p.y - q.y))), v = c.view; let p = F.stand(c.W, fig, c.L), d = p?.karte === c.karte ? nah(p) : Infinity;
    const versperrt = z => sitz.punkte.some(q => Math.hypot(q.x - z[0], q.y - z[1]) < 1.1); // lieber daneben als auf dem Zeichen
    const neben = p => { const l = [[x0 - 1.7, u.y + 0.1], [x1 + 1.7, u.y + 0.1], [u.x, u.y + 1.8], [u.x, u.y - 1.8]].map(([x, y]) => frei(G, x, y, 2)).filter(z => z && nah({ x: z[0], y: z[1] }) > 1.2 && !privat(c.karte, { x: z[0], y: z[1] })).sort((a, b) => versperrt(a) - versperrt(b)); return (p ? l.sort((a, b) => versperrt(a) - versperrt(b) || Math.hypot(a[0] - p.x, a[1] - p.y) - Math.hypot(b[0] - p.x, b[1] - p.y))[0] : l[0]) || frei(G, u.x, u.y, 4); }, daneben = () => neben(null);
    if (d > 26 || !p) { // er war woanders: kommt vom Bildrand (draußen) oder durch die Tür (drinnen)
      const rand = [[v.x0 - 1.5, u.y], [v.x1 + 1.5, u.y], [u.x, v.y1 + 1.5], [u.x, v.y0 - 1.5]].map(([x, y]) => frei(G, x, y, 4)).filter(z => z && Math.hypot(z[0] - u.x, z[1] - u.y) < 26);
      const z = c.karte === 'park' || c.karte === 'park-gaenge' ? rand[0] || daneben() : frei(G, sitz.x, sitz.y, 4) || daneben();
      if (!z) return; F.setze(fig, c.karte, z[0], z[1], { tut: 'läuft mit' }); meiner = true; seit = c.echt; p = fig.lokal.p; d = nah(p);
    }
    const ziel = fig.lokal?.leg && c.L.ms < fig.lokal.start + fig.lokal.leg.ms ? fig.lokal.ziel : p;
    const eng = nah(ziel); if (eng > 2.7 || eng < 1) {
      if (d > 6 && meiner && c.echt - seit > 9000) { const z = daneben(); if (z) { F.setze(fig, c.karte, z[0], z[1], { tut: 'läuft mit' }); seit = c.echt; return; } } // kein Weg herüber: Er kennt eine Abkürzung
      const z = neben(p), l = z && F.hole(c.W, fig, c.L, z[0], z[1]); if (!l) return;
      if (l.leg) l.leg.ms *= d > 5 ? 0.45 : 0.8; if (!meiner) seit = c.echt; meiner = true; if (d <= 6) seit = c.echt;
    } else seit = c.echt;
    if (d > 5) return;
    const e = will === 'offen' ? offene(k)[0] : null, was = e ? e.id : will;
    if (will !== 'folgt' && (was !== gerufen || c.echt > rufAb)) { gerufen = was; rufAb = c.echt + (will === 'bericht' ? 600_000 : 24_000); redeAb = c.echt + 40_000; c.blase(p, e ? `${rest(e)}: ${satz(e.text)}` : /* die Frist zuerst: Eine Blase fasst 60 Zeichen */ RUFT[will === 'bericht' && c.L.min < 720 ? 'morgens' : will][Math.floor(rnd(c.L.tag, Math.floor(c.L.min / 9)) * 2)]); }
    else if (will === 'folgt' && c.echt > redeAb) { redeAb = c.echt + 55_000 + 40_000 * rnd(c.L.tag, Math.floor(c.L.min)); const l = UNTERWEGS.find(([w]) => w({ ...k, karte: c.karte }))[1]; c.blase(p, l[Math.floor(rnd(c.L.tag, Math.floor(c.L.min), hashStr(KLEMM)) * l.length)]); }
  },
  kronen(g, c) { // hält er einem etwas hin, sieht man es von Weitem: ein Klemmbrett mit Ausrufezeichen über dem Kopf
    if (!meiner || !c.W) return; const k = c.kx(), will = anlass(k); if (!will || will === 'folgt') return;
    const p = F.stand(c.W, F.figur(c.W, KLEMM), c.L); if (!p || p.karte !== c.karte) return;
    const x = Math.round(p.x * c.TILE), y = Math.round((p.y - 1.5) * c.TILE - 3 + 2 * Math.sin(c.t / 260)), rot = will === 'offen' && offene(k)[0]?.frist <= 5;
    g.fillStyle = '#1E2A22'; g.fillRect(x - 9, y - 22, 18, 24); g.fillStyle = '#A9743F'; g.fillRect(x - 7, y - 20, 14, 20); g.fillStyle = '#FFFDF2'; g.fillRect(x - 5, y - 17, 10, 15); g.fillStyle = '#9AA7AD'; g.fillRect(x - 3, y - 22, 6, 4);
    g.fillStyle = rot ? '#D23B32' : '#E08A1E'; g.fillRect(x - 1, y - 14, 3, 6); g.fillRect(x - 1, y - 6, 3, 3);
  },
};

// ---------- Was er selbst entschieden hat ----------
// Den Störfall führt der Funk (Paket sicherheit): Klemm wiederholt die Frage nicht, er sagt nur, wo und was. Alltag (es fehlt jemand, das Lager, die Wartung) kommt einmal am Tag als Tafel, alles Weitere steht im Leitstand unter „Meldungen“
let gesehen = null, lagen = new Map(); // letzte Meldung, die schon verarbeitet ist; was vor einer Minute offen war und was er davon nimmt (Anlass → { nahm, sorte, ort })
function frist(k, was, { nahm, sorte, ort } = {}) {
  const s = k.s.einmal, alltag = !!nahm && sorte !== 'stoerfall' && sorte !== 'bahn'; if (alltag && s['eigentuemer-alltag'] === k.l.tag) return; if (alltag) s['eigentuemer-alltag'] = k.l.tag;
  const wo = sorte === 'stoerfall' && ort, um = `Die Frist war um, ich habe ${nahm ? `entschieden: ${nahm}` : 'entschieden'}.`;
  k.meld.push({ art: 'text', text: `Herr Klemm: „${wo ? `${wo}. ${um}` : `${satz(was)} ${um}`}“${alltag ? ' Was er heute sonst noch entscheidet, steht im Leitstand unter „Meldungen“.' : ''}` });
}
export function nachricht(k) {
  const l = vorfaelle(k), letzte = l.at(-1), vorhin = lagen, uhr = L(k); lagen = new Map(offene(k).map(e => [e.text, { nahm: optionName(e, 0), sorte: e.sorte, ort: e.ort.split(' · ')[0] /* beim Störfall der Name der Stelle */ }])); if (!letzte) return;
  if (schritt(k)) { gesehen = letzte; return; } // in Frankfurt und vor dem Festakt hört man vom Betrieb noch nichts
  for (const v of gesehen && l.includes(gesehen) ? l.slice(l.indexOf(gesehen) + 1) : l.filter(v => v.tag === uhr?.tag && v.minute >= uhr.minute - 2)) { // nach einem Zeitsprung oder dem Laden: nur, was gerade eben war (ein Befehl steht mit seiner Minute im Protokoll, da ist die Uhr schon zwei weiter)
    if (v.art === 'leitung-stellvertreter' && !ruhe(k)) { const was = v.text.replace(/^Frist abgelaufen, der Stellvertreter hat entschieden: /, ''); frist(k, was, vorhin.get(was)); }
    if (/-durchsage$/.test(v.art)) { // die Lautsprecher: ein Gong, der Satz, und wer ihn hört, sagt etwas dazu
      k.meld.push({ art: 'auftrag', was: 'ton', v: [{ f: 659, t: 0.28 }, { f: 523, t: 0.45 }] }); hoert(v.text);
      if (lage(k, 'sicherheit')?.alarmstufe !== 'rot') k.meld.push({ art: 'text', text: ansage(v.text) }); // bei Rot steht auf der Tafel der Zentrale schon, wohin es geht: eine zweite liest keiner
      if (v.text === CHEF) k.meld.push({ art: 'auftrag', was: 'sprich', v: { wer: 'christian', sagt: 'Das war ich. Ohne Zettel.' } }); }
    const s = spruch(v); if (s && k.team.includes(s.wer)) k.meld.push({ art: 'auftrag', was: 'sprich', v: { wer: s.wer, sagt: s.text } });
  }
  gesehen = letzte;
}
