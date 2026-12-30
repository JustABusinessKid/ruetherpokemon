// Paket sicherheit: Reden und Mithelfen. Der Knopf „Funk“, jede zuständige Figur vor Ort und die Zentrale führen dasselbe Gespräch: Was ist los, was kommt als Nächstes, was sollen
// wir tun. Eine Antwort gilt sofort oder, wenn die Frage erst noch kommt, sobald sie dran ist (lage.js entscheide). Ohne Antwort entscheidet die Zentrale selbst.
import { faelle, fall, wichtigster, frageZu, entscheide, fach, HILFSBEREIT, jetzt, toreDerWelt } from './lage.js';
import { schauplatz, HELI, SAMMEL, TORE } from './szene.js';
import { park, imAmt } from '../simwelt.js';
import { wirke } from '../../ibiza/kern.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';

let gewaehlt = null, antwort = ''; // der Fall, über den gerade gefunkt wird, und was auf die letzte Wahl zu sagen ist
export const rolle = new Map(); // Kennung der Figur → ihre Rolle auf der Bühne: { fall, key, x, y, … } (buehne.js trägt ein und aus)
const FUNK = 'sicherheit-funk';
const um = k => (k.f?.id === FUNK ? fall(k, gewaehlt) ?? wichtigster(k) : fall(k, rolle.get(k.f?.id)?.fall)); // um welchen Fall es in diesem Gespräch geht
const nr = (k, i) => { const q = frageZu(k, um(k)), o = q?.optionen[i]; return o && { ...q, o }; };
const satz = t => (/[.!?]$/.test(t) ? t : `${t}.`);

const ohneUhr = t => t.replace(/\d+:\d+/g, ''); // „Es ist 14:46 Uhr. Wieder öffnen?“: Zwischen Meldung und Frage springt die Minute um
/** Lage in drei Sätzen: was gerade geschieht, was zu entscheiden ist, was schon gesagt wurde. */
export function lagebericht(k, f) {
  if (!f) return 'Hier ist alles vorbei. Danke.';
  const q = frageZu(k, f), g = q?.gewaehlt && q.optionen.find(o => o[0] === q.gewaehlt)?.[1];
  return [satz(f.text), !q ? 'Zu entscheiden ist nichts mehr.' : q.offen ? (ohneUhr(f.text).includes(ohneUhr(q.frage)) ? 'Jetzt entscheiden.' : `Jetzt entscheiden: ${q.frage}`) /* ist die Frage dran, ist sie selbst der Text des Schritts */ : `Gleich zu entscheiden: ${q.frage}`, g ? `Ihr habt gesagt: ${satz(g)}` : ''].filter(Boolean).join(' ');
}
const wahl = [0, 1, 2].map(i => ({ text: k => { const q = nr(k, i); return `${q.gewaehlt && q.gewaehlt !== q.o[0] ? 'Doch: ' : ''}${q.o[1]}`; }, wenn: k => { const q = nr(k, i); return !!q && q.gewaehlt !== q.o[0]; }, wirkung: k => { const q = nr(k, i); antwort = q ? entscheide(k, um(k), q.schritt, q.o[0]).text : 'Das ist schon vorbei.'; }, sagt: () => antwort }));

// ---------- Mithelfen ----------
// Je Störfall eine Sache, die man selbst tun kann. Was danach anders ist, steht in szene.js (hilfe)
const HILFE = {
  kind: ['Bei dem Kind bleiben', 'Dableiben', 'Ihr setzt euch auf den Boden. Kinder reden lieber mit Leuten, die so klein sind wie sie.', 'Es zeigt euch einen Stein. Ihr zeigt ihm einen anderen Stein. Damit ist die Sache geklärt.', 'sitzt'],
  bahn: ['Decken und Tee verteilen', 'Decken und Tee', 'Ihr geht die Reihe entlang. Eine Decke, ein Becher, ein Satz.', 'Der Tee ist zu heiß und genau richtig. Keiner schimpft mehr.'],
  medizin: ['Platz schaffen', 'Platz schaffen', 'Ihr stellt euch mit dem Rücken davor und schickt die Leute weiter. Freundlich, aber es ist kein Vorschlag.', 'Die Schaulustigen gehen. Einer entschuldigt sich sogar.'],
  gewitter: ['Gäste in die Halle führen', 'Ins Trockene', 'Ihr geht voran und dreht euch bei jedem Donner um. Alle noch da.', 'Alle drin. Einer war gar kein Gast, er hat die Post gebracht.'],
  strom: ['Mit Licht vorangehen', 'Licht tragen', 'Ihr nehmt die Lampe und geht. Hinter euch wird es eine Schlange.', 'Alle sind da, wo Licht ist. Es ist euer Licht.'],
  rohrbruch: ['Wasser hinausschieben', 'Am Wasserschieber', 'Ihr bekommt zwei Wasserschieber und einen Satz: Immer in dieselbe Richtung. In welche, klärt ihr unterwegs.', 'Das Wasser geht zurück. Eure Schuhe trocknen später.'],
  kaelte: ['Werkzeug anreichen', 'Handlanger', 'Schlüssel zwölf. Nein, der andere. Nein, der andere andere.', 'Der Verdichter sitzt. Oben tropft nichts mehr von der Decke.'],
  gasse: ['Den Umweg zeigen', 'Umweg zeigen', 'Ihr stellt euch hin, wo es eng wird, und zeigt dorthin, wo es weit ist.', 'Sie gehen. Einer nimmt gleich zwanzig mit.'],
  raeumung: ['Am Sammelplatz mitzählen', 'Mitzählen', 'Köpfe zählen, nicht Mützen. Wer sich bewegt, zählt trotzdem nur einmal.', 'Eure Zahl stimmt. Die vom Team stimmt danach auch.'],
};
// Wen man dafür vor sich haben muss (Schlüssel der Bühne): das Kind, die Leute in der Schlange, den Patienten … Wer woanders Dienst hat, bietet nichts an
const SACHE = { kind: /:kind$/, bahn: /:(wartet|raus)\d$/, medizin: /:patient$/, gewitter: /:p\dg\d$/, strom: /:(d\d|p\dg\d)$/, rohrbruch: /:t[01]$/, kaelte: /:t0$/, gasse: /:g\d+$/, raeumung: /:s\d(g\d)?$/ }, REICHT = 10; // Felder
const dabei = (k, f) => k.stehen().some(([x, y]) => [...rolle.values()].some(r => r.fall === f.id && SACHE[f.art].test(r.key) && Math.hypot(r.x - x, r.y - y) < REICHT));
/** Kann man hier und jetzt mit anfassen? Nur wo die Sache ist, höchstens zehn Felder weg. */
export const helfbar = (k, f) => !!f && !fach(k.s).hilfe[f.id] && HILFSBEREIT[f.art].includes(f.schritt) && dabei(k, f);
export const aktivitaeten = Object.entries(HILFE).map(([art, [, name, text, fertig, haltung]]) => ({ id: `sicherheit-hilfe-${art}`, form: 'dauer', name, text, min: 2, sek: 8, ...(haltung && { haltung }), solange: k => !!fall(k, art), umzug: 'Es ist schon vorbei. Alle nicken euch zu.', fertig,
  ende: k => { const f = fall(k, art); if (!f) return; fach(k.s).hilfe[f.id] = true; k.s.zaehler['sicherheit-geholfen'] = (k.s.zaehler['sicherheit-geholfen'] || 0) + 1; for (const g of ['personal', 'gaeste']) k.s.ruf[g] = Math.min(100, (k.s.ruf[g] || 0) + 1); } }));
const helfen = Object.entries(HILFE).map(([art, [text]]) => ({ text, wenn: k => { const f = um(k); return f?.art === art && helfbar(k, f); }, tun: { aktivitaet: `sicherheit-hilfe-${art}` } }));

// Der Posten am geschlossenen Tor: Er hält die Familie auf und lässt sie durch die Fluchttür. Eingeschlossen ist hier keiner, nie
const tor = k => { const m = /^tor(\d):([01])$/.exec(rolle.get(k.f?.id)?.key ?? ''); return m && { nr: +m[1], i: +m[2] }; };
const rauch = k => { const f = fall(k, 'raeumung'), t = tor(k); return f && !f.d.geraeumt && t && toreDerWelt(f.ort).includes(t.nr) ? f : null; };
const drueben = (k, seite) => { const t = tor(k), o = TORE[t.nr].seiten[seite], m = TORE[t.nr].seiten[1 - seite], l = Math.hypot(o.x - m.x, o.y - m.y); return { karte: o.karte, at: [o.x + (o.x - m.x) / l * 3, o.y + (o.y - m.y) / l * 3] }; };
const amTor = { id: 'tor', wenn: k => !!tor(k), sagt: k => { const t = tor(k), n = park(k).lies('sicherheit').tore[t.nr].name.replace(' – ', ' und '), nachts = k.l.min >= 1200 || k.l.min < 420; return `Tor ${n}: zu. ${rauch(k) ? `Drüben raucht es, ${rauch(k).ort.name}. Hinein geht keiner, heraus jeder.` : nachts ? (t.nr ? 'Von acht Uhr abends bis sieben Uhr früh ist zwischen den Welten Ruhe.' : 'Der Park schläft. Hinaus dürfen alle, hinein nur Sie.') : 'Die Zentrale hat es so gesagt. Die Zentrale hat vermutlich Sie gefragt.'} Die Fluchttür daneben geht von beiden Seiten auf, ohne Schlüssel.`; },
  wahl: [{ text: 'Durch die Fluchttür.', wenn: k => !k.s.in, wirkung: k => { k.meld.push({ art: 'auftrag', was: 'versetze', v: drueben(k, 1 - tor(k).i) }); } },
    { text: 'Aufmachen, bitte.', wenn: k => !rauch(k), wirkung: k => { park(k).befehl('sicherheit', { art: 'tor', tor: tor(k).nr, zu: false }); }, sagt: 'Das Tor geht auf. Acht Sekunden, wie beim Zumachen. Es war nie das Tor, das Ärger macht.' },
    { text: 'Dann drehen wir um.', wirkung: k => { k.meld.push({ art: 'auftrag', was: 'versetze', v: drueben(k, tor(k).i) }); } }] };

// Wer Dienst hat: Lage, Entscheidung, Mithelfen. Wer vom Tag danach erzählt oder gerade fertig ist, sagt seinen eigenen Satz
const danach = k => rolle.get(k.f?.id)?.satz;
export const redeDienst = [
  amTor,
  { id: 'satz', wenn: k => !!danach(k), sagt: danach, wahl: [{ text: 'Gut zu wissen.' }] },
  { id: 'lage', wenn: k => !!um(k), sagt: k => lagebericht(k, um(k)), wahl: [...wahl, ...helfen, { text: 'Weiter so.' }] },
  { id: 'aus', sagt: 'Das war es. Aufräumen, Bericht schreiben, weiter.' },
];
export const redeGast = saetze => [
  { id: 'satz', wenn: k => !!danach(k), sagt: danach, wahl: [{ text: 'Danke.' }] },
  { id: 'gast', sagt: k => { const r = rolle.get(k.f?.id), f = um(k), l = saetze[f?.art ?? r?.art] ?? saetze.sonst; return l[Math.abs(r?.n ?? 0) % l.length]; }, wahl: [...helfen, { text: 'Schon gut.' }] },
];

// ---------- Der Knopf „Funk“ ----------
// Wo die Familie auf der Karte des Parks ist, auch wenn sie in den Gängen (deckungsgleich) oder in einem Haus steht
const hier = k => { if (/^park(-gaenge)?$/.test(k.karte)) { const [x, y] = k.stehen()[0] ?? [0, 0]; return { x, y }; } const O = ORTE[`park.${k.karte.replace(/^park-/, '').replace(/-(og\d|ug|gondel)$/, '')}`]; return O ? { x: O.rect[0], y: O.rect[1] } : { x: 280, y: 280 }; };
const ziel = (k, f) => { const o = schauplatz(f, hier(k)); return { at: { karte: o.karte, x: o.x, y: o.y + 1 }, name: f.name }; };
// Zu Fuß quer durch den Park dauert länger als mancher Störfall: Ab 40 Feldern holt die Bereitschaft die Familie mit dem Kart (über Wege, nicht durch die Gänge). Das Kart steht danach daneben (buehne.js)
export const kart = { o: null, bis: -1 };
const FAHRER = 'sicherheit-raum2-0', mitKart = (k, f) => { const o = schauplatz(f, f.art === 'kind' ? null /* das Kart ist beim Kind, bevor es jemand holt */ : hier(k)); return { karte: o.karte, x: o.x, y: o.y + 1 }; };
const zuWeit = (k, f) => { const z = mitKart(k, f), h = hier(k); return z.karte === 'park' && !k.s.in && Math.hypot(z.x - h.x, z.y - h.y) > 40; };
const abholen = (k, id) => wirke({ besuch: { figur: FAHRER, tut: 'fährt das Kart', ruft: 'Einsteigen, bitte!', rede: [{ id: 'kart', sagt: 'Kart zwei. Fünfundvierzig fährt es, und bremsen kann es auch. Meistens in der Reihenfolge.', wahl: [
  { text: 'Einsteigen.', wirkung: q => { const f = fall(q, id); if (!f) return; const v = mitKart(q, f); kart.o = { karte: v.karte, x: v.x + 3, y: v.y + 1 } /* wo die Gruppe steht: buehne.js platz() sucht daneben Boden */; kart.bis = jetzt(q.l, q.s) + 12; wirke({ versetze: { karte: v.karte, at: [v.x + 3, v.y + 1] /* daneben, nicht auf die Füße */ }, dauert: 1 }, q); } },
  { text: 'Wir laufen lieber.', wirkung: q => { const f = fall(q, id); if (f) q.meld.push({ art: 'auftrag', was: 'reise', v: ziel(q, f) }); } }] }] } }, k);
const quelle = { id: FUNK, name: 'Zentrale', bild: 'park/sicherheit/funk', ohneMerk: true, rede: [{ id: 'lage',
  sagt: k => { const f = um(k); return f ? `${f.name}, ${f.ort.name}. Schritt ${f.nr} von ${f.von}. ${lagebericht(k, f)}` : 'Hier Zentrale. Es ist ruhig. Das meinen wir als gute Nachricht.'; },
  wahl: [...wahl,
    { text: 'Wir kommen hin.', wenn: k => { const f = um(k), z = f && ziel(k, f).at, [x, y] = k.stehen()[0] ?? []; return !!f && !(z.karte === k.karte && Math.hypot(z.x - x, z.y - y) < 5); } /* wer schon da ist, muss nicht hin */, wirkung: k => { const f = um(k); k.meld.push({ art: 'auftrag', was: 'reise', v: ziel(k, f) }); } },
    { text: 'Holt uns mit dem Kart.', wenn: k => { const f = um(k); return !!f && zuWeit(k, f); }, wirkung: k => abholen(k, um(k).id) },
    { text: k => { const l = faelle(k), i = l.indexOf(um(k)); return `Was ist mit: ${l[(i + 1) % l.length].name}?`; }, wenn: k => faelle(k).length > 1, wirkung: k => { const l = faelle(k); gewaehlt = l[(l.indexOf(um(k)) + 1) % l.length].id; }, weiter: 'lage' },
    { text: 'Ende.' }] }] };
export const funke = (k, id = null) => { gewaehlt = id ?? wichtigster(k)?.id ?? null; k.meld.push({ art: 'auftrag', was: 'tun', v: { rede: quelle }, f: quelle }); };
const fragt = k => faelle(k).some(f => { const q = frageZu(k, f); return q && !q.gewaehlt; });
export const knoepfe = [
  { id: 'sicherheit-entscheiden', name: 'Funk: entscheiden', wenn: k => imAmt(k) && fragt(k), wirkung: k => { const f = faelle(k).filter(x => { const q = frageZu(k, x); return q && !q.gewaehlt; }).sort((a, b) => !!b.frage - !!a.frage || b.schwere - a.schwere)[0]; funke(k, f?.id); } },
  { id: 'sicherheit-funk', name: 'Funk', wenn: k => imAmt(k) && faelle(k).length > 0 && !fragt(k), wirkung: k => funke(k) },
];

// ---------- Aus dem Weg ----------
// Unter dem Hubschrauber und in einem Park, der geräumt wird, bleibt keiner stehen: Wer dort Dienst hat, ruft, kommt her und nimmt die Familie mit
const landet = k => { const f = fall(k, 'medizin'), t = jetzt(k.l, k.s), L = f?.d.landung; return !!f && f.wahl.transport === 'luftrettung' && L != null && t > L - 6 && t < L + 5.5; };
const DIENST = /^park-(lounge|gaenge|zentrale.*|leitstand.*|suite.*|energie|medizin-\d|sanitaet)$/; // Flughafen, Betrieb, Sanitäter: Dort bleibt man, auch wenn der Park geräumt wird
const raus = k => { const f = fall(k, 'raeumung'); return !!f?.d.geraeumt && ['rot', 'raeumung'].includes(f.schritt) && !DIENST.test(k.karte) && !(k.karte === 'park' && SAMMEL.some(p => weit(p, k) < 16)); };
const weit = (p, k) => { const [x, y] = k.stehen()[0] ?? [0, 0]; return Math.hypot(p.x - x, p.y - y); };
const sammeln = k => { const h = hier(k), p = [...SAMMEL].sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; k.meld.push({ art: 'auftrag', was: 'versetze', v: { karte: p.karte, at: [p.x, p.y + 2] } }); };
// Wo der Rauchmelder angeschlagen hat, kommt keiner hinein, und wer drin sitzt, wird geholt. Drei Häuser kann es treffen (js/park/sim/sicherheit/ablaeufe.js)
const MELDET = ['kesselhaus', 'pyramide', 'polarhalle'];
const rauchtIn = (k, h) => { const f = fall(k, 'raeumung'), [x0, y0, x1, y1] = ORTE[`park.${h}`].rect; return f && !f.d.befohlen && f.schritt !== 'abschluss' && f.ort.x > x0 - 4 && f.ort.x < x1 + 5 && f.ort.y > y0 - 4 && f.ort.y < y1 + 5 ? f : null; };
export const orte = Object.fromEntries(MELDET.map(h => [`park-${h}`, { zugang: [{ wenn: k => !rauchtIn(k, h), sonst: 'Hier hat der Rauchmelder angeschlagen. Hinein geht nur, wer einen Helm trägt.' }] }]));
// Wird der ganze Park geräumt, kommt zwei Minuten nach der Durchsage einer und nimmt die Familie mit zum nächsten Sammelplatz, wo immer sie steht. Er fragt einmal am Tag
function mitnehmen(k) {
  const f = fall(k, 'raeumung'); if (!raus(k) || k.s.in || k.gerade().some(T => T.blatt?.art === 'reise') /* wer schon läuft, wird nicht aufgehalten */ || k.s.einmal['sicherheit-raus'] === k.l.tag || (f.schritt === 'rot' && jetzt(k.l, k.s) - f.seit < 2)) return; k.s.einmal['sicherheit-raus'] = k.l.tag;
  wirke({ besuch: { figur: 'sicherheit-bereit-1', tut: 'geht die Reihen ab', ruft: 'Hier entlang, bitte!', rede: [{ id: 'raus', sagt: 'Alarmstufe Rot. Alle gehen. Auch die, denen er gehört.', wahl: [{ text: 'Wir gehen mit.', wirkung: sammeln }, { text: 'Wir gehen als Letzte.', sagt: 'Dann schauen Sie in jede Toilette. Da ist immer noch einer.' }] }] } }, k);
}
export function ausDemHaus(k) {
  mitnehmen(k);
  const h = MELDET.find(q => k.karte === `park-${q}` || k.karte.startsWith(`park-${q}-`)), f = h && rauchtIn(k, h); if (!f) return;
  const v = ziel(k, f).at, wirkung = { versetze: { karte: v.karte, at: [v.x + 3, v.y + 3] } };
  wirke({ besuch: { figur: 'sicherheit-bereit-1', tut: 'holt alle heraus', ruft: 'Alle raus, bitte!', rede: [{ id: 'raus', sagt: 'Der Rauchmelder. Wahrscheinlich nichts. Wahrscheinlich ist es meistens nichts. Kommen Sie, wir warten draußen.', wahl: [{ text: 'Wir gehen mit.', wirkung }, { text: 'Darf ich noch aufessen?', sagt: 'Nein.', weiter: 'raus' }] }] } }, k);
}
export const wachen = [
  { id: 'sicherheit-landeplatz', tags: ['sicherheit-feuer'], orte: ['park.heli'], wenn: landet, r: 14, frist: 0.8, pause: 12, ruft: 'Runter vom Kreis!',
    folge: { rede: [{ sagt: 'Hier landet gleich einer. Der Wind von oben wirft Erwachsene um. Kommen Sie mit hinter die Absperrung, da sieht man es auch besser.', wahl: [{ text: 'Wir gehen mit.', wirkung: { versetze: { karte: 'park', at: [HELI.x, HELI.y + 9.5] } } }] }] } },
];
