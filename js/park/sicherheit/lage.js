// Paket sicherheit: Was die Welt von den Störfällen weiß. Die Regeln rechnet js/park/sim/sicherheit, hier wird nur gelesen (faelle), entschieden (entscheide) und
// mitgeschrieben (minute): neue Fälle melden, Vorentscheide abgeben, sobald die Frage dran ist, abgeschlossene Fälle als Akte für den nächsten Tag behalten.
import { schreibe, wirke } from '../../ibiza/kern.js';
import { park, stoerfaelle, parkzeit, imAmt } from '../simwelt.js';
import { ABLAEUFE } from '../sim/sicherheit/ablaeufe.js';
import { PARK } from '../daten.gen.js';
import { punkte } from '../sim/sicherheit/regeln.js';

const TAG = 1440;
export const FELD = 1.28; // Meter je Feld
export const EREIGNIS = { kind: 'sicherheit-kind', bahn: 'sicherheit-stillstand', medizin: 'sicherheit-notfall', gewitter: 'sicherheit-gewitter', strom: 'sicherheit-stromausfall', rohrbruch: 'sicherheit-rohrbruch', kaelte: 'sicherheit-kaelte', gasse: 'sicherheit-gedraenge', raeumung: 'sicherheit-raeumung' };
export const ARTEN = Object.keys(EREIGNIS);
// Bis es Rot wird, ist die Räumung ein Rauchmelder, den einer ansieht: Da steht noch keiner vor dem Tor (simwelt.js stoerfaelle ereignis)
export const MELDER = 'sicherheit-rauchmelder', RAEUMT = EREIGNIS.raeumung;
const LANG = 1380, KENNUNGEN = [...Object.values(EREIGNIS), MELDER]; // Ereignisse gelten, bis der Ablauf zu Ende ist. Die Räumung sperrt das Programm (index.js) und meldet darum je halbe Stunde weiter: Sonst fiele mittags schon die Abendshow aus

const leer = () => ({ v: 1, vorab: {}, hilfe: {}, laufend: {}, akten: [], geschickt: [] });
export const fach = s => (s.pakete.sicherheit?.v === 1 ? s.pakete.sicherheit : (s.pakete.sicherheit = leer()));

/** Parkminute, gezählt ab Tag 1, 0 Uhr, mit Bruchteil: dieselbe Zeit wie start, von und bis der Abläufe. null: keine Simulation. */
export const jetzt = (l, s) => { const z = s.pakete.sim; if (!z) return null; return (parkzeit(l, z.tag0).tag - 1) * TAG + (l.min % TAG); };

// Laufende Fälle: stoerfaelle (Orte in Feldern) und dazu, was der Ablauf über sich weiß. Einmal je Minute und nach jedem eigenen Befehl
let vorrat = { stand: null, liste: [] };
export function faelle(k) {
  const S = park(k), st = k.s.pakete.sim?.stand; if (!S?.lies('sicherheit')) return [];
  if (vorrat.stand === st) return vorrat.liste;
  const roh = S.z?.m?.sicherheit?.ablaeufe ?? [], L = S.lies('sicherheit').ablaeufe;
  const liste = stoerfaelle(k).map((f, i) => { const a = roh.find(x => x.id === f.id), q = L[i]; return { ...f, ort: { ...f.ort, name: { strom: 'im ganzen Park', gewitter: 'über dem Park' }[q.art] ?? f.ort.name.split(' · ')[0].replace('unter: ', 'unter ') }, art: q.art, start: q.start, seit: q.verlauf?.at(-1)?.von ?? q.start, verlauf: q.verlauf, mess: q.mess, d: a?.daten ?? {}, wahl: a?.wahl ?? {} }; });
  vorrat = { stand: st, liste }; return liste;
}
export const fall = (k, art) => faelle(k).find(f => f.art === art || f.id === art) ?? null;
/** Der Fall, der gerade am meisten verlangt: eine offene Frage zuerst, dann der schwerste, dann der jüngste. */
export const wichtigster = k => [...faelle(k)].sort((a, b) => !!b.frage - !!a.frage || b.schwere - a.schwere || b.start - a.start)[0] ?? null;

// ---------- Entscheiden ----------
// Die Fragen der Abläufe in der Reihenfolge, in der sie kommen. frage: wie die Zentrale vorher fragt; optionen: [Kennung der Simulation, was man sagt, was man davon sieht].
// Ist die Frage noch nicht dran, merkt sich die Zentrale die Antwort. Welche Antworten es wirklich gibt, weiß die Simulation (offene Frage: ihre Texte gelten nicht, ihre Kennungen schon)
export const FRAGEN = {
  kind: { schicken: { frage: 'Ist das Kind gefunden: Wer geht hin?', optionen: [['praevention', 'Jemand in Zivil', 'Eine Frau in Zivil geht hin und kniet sich zu ihm.'], ['bereitschaft', 'Der Trupp mit dem Kart', 'Der Trupp fährt los. Das Kart findet das Kind gut.'], ['standard', 'Die in Dienstkleidung', 'Zwei in Dienstkleidung gehen hin. Kinder mögen keine Uniformen. Es wird weinen.']] } },
  bahn: { wasser: { frage: 'Die Leute in der Schlange warten. Wasser und Snacks ausgeben?', optionen: [['ja', 'Ausgeben', 'Kisten mit Wasser kommen. Die Schlange bleibt ruhig.'], ['nein', 'Nicht ausgeben', 'Keine Kisten. Die Ersten schauen auf die Uhr, dann auf euch.']] },
    weiter: { frage: 'Wenn die Technik fertig geprüft hat: neu starten oder die Gäste herausholen?', optionen: [['neustart', 'Neu starten', 'Die Technik zählt an. Klappt es nicht, kommt doch die Treppe.'], ['evakuierung', 'Herausholen', 'Das Evakuierungsteam kommt mit der Treppe. Sicher, aber heute fährt hier so bald nichts.']] } },
  medizin: { transport: { frage: 'Wenn der Befund da ist: Wohin mit der Person?', optionen: [['station', 'In unsere Station', 'Die Trage geht zu Fuß in die Medizinische Station.'], ['notarzt', 'Notarztwagen', 'Der Wagen kommt über die Ringstraße, mit Blaulicht und im Schritt.'], ['luftrettung', 'Hubschrauber', 'Der Hubschrauber ist angefordert. Die Feuerwehr macht den Landeplatz frei.']] } },
  gewitter: { schliessen: { frage: 'Blitze in der Nähe. Die Bahnen im Freien schließen?', optionen: [['schliessen', 'Jetzt schließen', 'Letzte Runde, dann stehen sie. Einer meckert, keiner wird vom Blitz getroffen.'], ['warten', 'Noch fünf Minuten', 'Die Bahnen fahren weiter. Der Himmel schaut zu.']] },
    freigabe: { frage: 'Dreißig Minuten ohne Blitz: Die Bahnen wieder freigeben?', optionen: [['freigeben', 'Freigeben', 'Sitze trocken wischen, Leerfahrt, dann geht es wieder.']] } },
  strom: { reihenfolge: { frage: 'Die Generatoren reichen nicht für alles. Was zuerst?', optionen: [['vorrang', 'Medizin, Kälte, Hotels', 'Dort geht das Licht zuerst wieder an. Der Rest wartet im Notlicht.'], ['bahnen', 'Die Bahnen', 'Die Züge rucken an und stehen wieder. Die Generatoren tragen das nicht. Sechs Minuten weg, dann doch nach Plan.'], ['alles', 'Alles zugleich', 'Alles an. Und gleich wieder aus. Die Generatoren sind auch nur Motoren.']] },
    zuege: { frage: 'Züge stehen auf der Strecke. Herausholen oder warten?', optionen: [['evakuieren', 'Herausholen', 'Das Team geht mit der Treppe von Zug zu Zug.'], ['warten', 'Auf den Strom warten', 'Die Gäste bleiben sitzen und bekommen Decken.']] } },
  rohrbruch: { sperren: { frage: 'Wasser im Gang. Sperren?', optionen: [['sperren', 'Gang sperren', 'Absperrung hin, Umleitung an. Keiner rutscht.'], ['offen', 'Offen lassen', 'Die Karts fahren durchs Wasser. Eins bleibt stehen.']] },
    wann: { frage: 'Das neue Rohr dauert anderthalb Stunden. Wann?', optionen: [['jetzt', 'Jetzt', 'Die Technik legt sofort los.'], ['nachts', 'Heute Nacht', 'Bis Parkschluss hält eine Schelle. Der Gang bleibt zu.']] } },
  kaelte: { auftrag: { frage: 'Eine Kälteanlage trägt gerade alles allein. Wann wird die andere repariert?', optionen: [['jetzt', 'Jetzt', 'Zwei Mann, ein Verdichter, {min} Minuten.'], ['nachts', 'Heute Nacht', 'Tagsüber hängt der ganze Winter an einer Maschine.']] } },
  gasse: { umleiten: { frage: 'In der Gasse wird es zu eng. Umleiten?', optionen: [['umleitung', 'Umleiten', 'Schilder hin, zwei Leute winken. Die Gasse leert sich.'], ['abwarten', 'Abwarten', 'Es verläuft sich. Erst einmal stehen alle.']] } },
  raeumung: { erkunden: { frage: 'Rauchmelder. Erst nachsehen oder gleich alle hinaus?', optionen: [['erkunden', 'Erst nachsehen', 'Der Bereitschaftstrupp ist unterwegs.'], ['raeumen', 'Alle hinaus', 'Alarmstufe Rot. Alle Ausgänge gehen auf.']] },
    ausloesen: { frage: 'Wenn es wirklich brennt: den ganzen Park räumen?', optionen: [['raeumen', 'Den ganzen Park', 'Alarmstufe Rot. Alle gehen ruhig zu den Sammelplätzen.'], ['bereich', 'Nur diese Welt', 'Die Tore dieser Welt gehen zu. Nebenan wird weiter Karussell gefahren.']] },
    danach: { frage: 'Gibt die Feuerwehr den Park frei: Wieder öffnen?', optionen: [['oeffnen', 'Wieder öffnen', 'Das Tor geht auf. Die Ersten rennen.']] } },
};
/** Die Frage, um die es geht: { schritt, offen, frage, optionen: [[id, Text, Folge]], gewaehlt } | null. offen: Sie ist jetzt dran, sonst kommt sie noch. */
export function frageZu(k, f) {
  if (!f) return null;
  const F = FRAGEN[f.art], P = fach(k.s), schritte = ABLAEUFE[f.art].schritte.map(s => s.id), i = schritte.indexOf(f.schritt);
  if (f.frage) { const Q = F[f.schritt], da = new Set(f.frage.optionen.map(o => o.id)); return { schritt: f.schritt, offen: true, frage: f.frage.frage, optionen: f.frage.optionen.map(o => Q?.optionen.find(q => q[0] === o.id) ?? [o.id, o.text, '']).filter(o => da.has(o[0])), gewaehlt: null }; }
  const s = Object.keys(F).find(q => schritte.indexOf(q) > i && !f.wahl[q] && F[q].optionen.length > 1 && !spaeter(f, q));
  return s ? { schritt: s, offen: false, frage: F[s].frage, optionen: F[s].optionen, gewaehlt: P.vorab[`${f.id}:${s}`] ?? null } : null;
}
// Fragen, die in diesem Ablauf nicht mehr kommen: ohne hängende Züge keine Frage nach ihnen, bei falschem Alarm keine Räumung
const spaeter = (f, q) => (q === 'zuege' && !f.d.zuege) || (q === 'ausloesen' && f.schritt === 'entwarnung') || (q === 'wasser' && f.d.evakuiert);

/** Was man von einer Antwort sieht, als Satz. {min}: so lange dauert die Reparatur in diesem Fall. */
const folge = (f, schritt, wahl) => (FRAGEN[f.art][schritt]?.optionen.find(o => o[0] === wahl)?.[2] ?? '').replace('{min}', f.d.reparaturMin);
// Die Antwort der Familie hat gegolten. Wer die Gasse umleiten ließ, bekommt dafür die Seite im Gästebuch (Paket besucher)
function gegolten(k, schritt, wahl) { k.s.zaehler['sicherheit-entschieden'] = (k.s.zaehler['sicherheit-entschieden'] || 0) + 1; if (schritt === 'umleiten' && wahl === 'umleitung') wirke({ laune: 2, sammle: { 'besucher-buch': 'gedraenge' } }, k); }
/** Antwort der Familie: Ist die Frage offen, gilt sie sofort, sonst merkt sie sich die Zentrale. → { ok, text } */
export function entscheide(k, f, schritt, wahl) {
  const P = fach(k.s), satz = folge(f, schritt, wahl);
  const a = fall(k, f.id);
  if (!a) return { ok: false, text: 'Das ist schon vorbei.' };
  if (a.schritt === schritt && a.frage) { const r = park(k).befehl('sicherheit', { art: 'entscheid', ablauf: f.id, schritt, wahl }); vorrat.stand = null; if (r.ok) gegolten(k, schritt, wahl); return { ok: r.ok, text: r.ok ? satz || r.text : r.text }; }
  if (a.wahl[schritt]) return { ok: false, text: `Zu spät, die Zentrale hat entschieden: ${FRAGEN[f.art][schritt].optionen.find(o => o[0] === a.wahl[schritt])?.[1] ?? a.wahl[schritt]}.` };
  P.vorab[`${f.id}:${schritt}`] = wahl; return { ok: true, vorab: true, text: `Verstanden. Sobald es so weit ist, machen wir es so. ${satz}` };
}

/** In diesen Schritten kann die Familie selbst mit anfassen (funk.js). */
export const HILFSBEREIT = {
  kind: ['kamera', 'schicken', 'hin'], bahn: ['technik', 'wasser', 'weiter', 'neustart', 'evakuierung'], medizin: ['sanitaeter', 'versorgung', 'transport', 'nachfordern', 'notarzt', 'luftrettung'], gewitter: ['raeumen', 'leiten', 'abwarten'],
  strom: ['generator', 'halt', 'reihenfolge', 'lastabwurf', 'zuschalten', 'zuege', 'evakuierung', 'netz'], rohrbruch: ['ventile', 'sperren', 'panne', 'umleitung', 'wann', 'warten', 'reparatur'], kaelte: ['auftrag', 'doppelt', 'warten', 'reparatur'], gasse: ['gedraenge', 'lenken', 'abfluss'], raeumung: ['raeumung', 'kontrolle', 'leer', 'danach'],
};

// ---------- Jede Minute ----------
export const letzte = new Map(); // die Fälle, wie sie zuletzt liefen: für die Minuten danach (buehne.js), nicht im Spielstand
const URTEIL = { sauber: 'Es lief sauber.', holprig: 'Es lief holprig.', verschleppt: 'Es hat zu lange gedauert.' };
const BEGINN = { // Fälle, die der Park nicht durchsagt (Schwere 2): Die Zentrale meldet sich über Funk
  kind: f => `Funk: Ein Kind ist weg, ${f.d.alter ?? 6} Jahre. Die Eltern warten hier: ${f.ort.name}. Keine Durchsage, wir suchen still.`,
  rohrbruch: () => 'Funk: Druckabfall unten in den Gängen. Da läuft Wasser, wo keins laufen soll.',
  kaelte: f => `Funk: Kälteanlage ${f.d.anlage ?? 'A'} steht. Die andere trägt gerade den ganzen Winter allein.`,
  gasse: f => `Funk: ${f.ort.name} ist zu voll, ${f.d.dichte.toLocaleString('de-DE')} Leute auf dem Quadratmeter. Es geht nicht vor und nicht zurück.`,
};
const kurz = f => ({ id: f.id, art: f.art, name: f.name, ort: f.ort, start: f.start, wahl: { ...f.wahl }, d: { fund: f.d.fund ? { x: f.d.fund.x, y: f.d.fund.y } : null, bahn: f.d.bahn ?? null, befund: f.d.befund ?? null, begleitung: f.d.begleitung ?? null, echt: f.d.echt ?? null, geraeumt: !!f.d.geraeumt, evakuiert: !!f.d.evakuiert, anlage: f.d.anlage ?? null, warm: f.mess?.halleGrad > 13 } });
// „Nur diese Welt“: Die Simulation wartet dann vier Minuten, bis die Feuerwehr doch alles räumen lässt, die Tore rührt sie nicht an. Zu machen wir sie, bei Rot öffnet sie alle selbst.
const WELT = { maschinen: 'Maschinen', hafen: 'Hafen', dschungel: 'Dschungel', polar: 'Polar' };
export function toreDerWelt(o) {
  const m = punkte(PARK).weltMitte, w = Object.keys(WELT).reduce((b, q) => (Math.hypot(m[q].x - o.x * FELD, m[q].y - o.y * FELD) < Math.hypot(m[b].x - o.x * FELD, m[b].y - o.y * FELD) ? q : b));
  return PARK.sicherheit.sektortore.flatMap((t, i) => (t.name.includes(WELT[w]) ? [i] : []));
}
export function minute(k) {
  const S = park(k), L = S?.lies('sicherheit'); if (!L) return;
  const { s, l } = k, P = fach(s), F = faelle(k), um = Math.floor(jetzt(l, s)), tag = Math.floor(um / TAG) + 1;
  for (const f of F) {
    if (!P.laufend[f.id]) {
      s.zaehler['sicherheit-faelle'] = (s.zaehler['sicherheit-faelle'] || 0) + 1;
      if (f.schwere < 3 && um - f.start < 30 && imAmt(k)) k.meld.push({ art: 'text', text: BEGINN[f.art](f) });
    }
    if (s.einmal['sicherheit-funk-erklaert'] == null && imAmt(k) && !k.gerade?.().some(T => T.akt) /* während einer Fahrt sind die Knöpfe oben weg */) { s.einmal['sicherheit-funk-erklaert'] = 1e6; k.meld.push({ art: 'text', text: 'Der Knopf „Funk“ oben verbindet euch mit der Zentrale. Dort sagt ihr, was passieren soll.' }); }
    P.laufend[f.id] = kurz(f); letzte.set(f.id, f);
    if (f.schritt === 'bereich') for (const i of toreDerWelt(f.ort)) if (!L.tore[i].zu) S.befehl('sicherheit', { art: 'tor', tor: i, zu: true });
    const id = f.ereignis, da = l.ereignisse.includes(id), z = s.eigen?.[id], um0 = Math.floor(l.min);
    if (!da || (id === RAEUMT && z && z.bis - l.min < 3)) s.eigen = { ...s.eigen, [id]: { tag: l.tag, von: da ? z.von : um0, bis: Math.min(1740, um0 + (id === RAEUMT ? 33 : LANG)) } };
    const w = f.frage && P.vorab[`${f.id}:${f.schritt}`];
    if (w) { const r = S.befehl('sicherheit', { art: 'entscheid', ablauf: f.id, schritt: f.schritt, wahl: w }); vorrat.stand = null; delete P.vorab[`${f.id}:${f.schritt}`]; k.meld.push({ art: 'text', text: r.ok ? `Funk: Es ist so weit. ${folge(f, f.schritt, w)}` : 'Funk: Das geht hier nicht. Die Zentrale nimmt den anderen Weg.' }); if (r.ok) gegolten(k, f.schritt, w); }
  }
  for (const id of KENNUNGEN) if (s.eigen?.[id]?.bis > l.min && !F.some(f => f.ereignis === id)) s.eigen = { ...s.eigen, [id]: { ...s.eigen[id], bis: Math.floor(l.min) } };
  P.geschickt = P.geschickt.filter(g => um < g.bis);
  for (const [id, a] of Object.entries(P.laufend)) {
    if (F.some(f => f.id === id)) continue;
    const E = L.heute?.faelle?.find(x => x.id === id), urteil = E?.urteil ?? 'sauber', roh = S.z?.m?.sicherheit?.archiv?.find(x => x.id === id);
    delete P.laufend[id];
    P.akten.push({ ...a, wahl: { ...a.wahl, ...roh?.wahl }, ende: um, tag: E ? tag : Math.floor(a.start / TAG) + 1, urteil, hilfe: !!P.hilfe[id] }); if (P.akten.length > 12) P.akten.shift();
    delete P.hilfe[id]; for (const q of Object.keys(P.vorab)) if (q.startsWith(`${id}:`)) delete P.vorab[q];
    if (imAmt(k)) k.meld.push({ art: 'text', text: `Funk: ${a.name}, ${a.ort.name}. Vorbei. ${URTEIL[urteil]}` });
    schreibe(s, l, `${a.name}, ${a.ort.name}. ${URTEIL[urteil]}${P.akten.at(-1).hilfe ? ' Wir haben mitgeholfen.' : ''}`);
  }
}

/** Ein Team der Zentrale an einen Punkt der Karte park schicken (Felder). Es steht dort eine Stunde. */
export function schicke(k, team, o, name) {
  const r = park(k).befehl('sicherheit', { art: 'team', team, ziel: { x: o.x * FELD, y: o.y * FELD }, minuten: 60 }), P = fach(k.s);
  if (r.ok) { P.geschickt = [...P.geschickt.filter(g => g.team !== team), { team, x: o.x, y: o.y, name, bis: Math.floor(jetzt(k.l, k.s)) + 60 }]; k.s.zaehler['sicherheit-streifen'] = (k.s.zaehler['sicherheit-streifen'] || 0) + 1; }
  return r;
}

// ---------- Was gestern war ----------
/** Akten vom Parktag davor: Sie stehen heute sichtbar an ihrem Ort (szene.js nachtag). */
export const gestern = (l, s) => { const um = jetzt(l, s); if (um == null) return []; const tag = Math.floor(um / TAG) + 1; return fach(s).akten.filter(a => a.tag === tag - 1); };
/** Gerade abgeschlossene Fälle: Die Leute gehen nicht auf den Schlag nach Hause. */
export const NACH = 14;
export const eben = (l, s) => { const um = jetzt(l, s); return um == null ? [] : fach(s).akten.filter(a => um - a.ende < NACH && um >= a.ende - 1); };

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), fin = Number.isFinite, wort = (v, n = 60) => (typeof v === 'string' ? v.slice(0, n) : '');
const stelle = o => (plain(o) && fin(o.x) && fin(o.y) ? { karte: o.karte === 'park-gaenge' ? 'park-gaenge' : 'park', x: o.x, y: o.y, name: wort(o.name, 80) } : null);
const karteRein = o => Object.fromEntries(Object.entries(plain(o) ? o : {}).filter(([a, b]) => /^[a-z0-9:-]{1,40}$/i.test(a) && typeof b === 'string').slice(0, 20).map(([a, b]) => [a, wort(b, 24)]));
const akteRein = a => { const ort = plain(a) && ARTEN.includes(a.art) && stelle(a.ort); return ort && fin(a.start) ? { id: wort(a.id, 12), art: a.art, name: wort(a.name), ort, start: a.start, wahl: karteRein(a.wahl), d: { ...Object.fromEntries(['bahn', 'befund', 'begleitung', 'anlage'].map(n => [n, wort(a.d?.[n]) || null])), fund: plain(a.d?.fund) && fin(a.d.fund.x) && fin(a.d.fund.y) ? { x: a.d.fund.x, y: a.d.fund.y } : null, echt: a.d?.echt ?? null, geraeumt: a.d?.geraeumt === true, evakuiert: a.d?.evakuiert === true, warm: a.d?.warm === true } } : null; };
export function clean(raw) {
  if (!plain(raw) || raw.v !== 1) return leer();
  return { ...leer(), vorab: karteRein(raw.vorab), hilfe: Object.fromEntries(Object.entries(plain(raw.hilfe) ? raw.hilfe : {}).filter(([a]) => /^a\d+$/.test(a)).slice(0, 12).map(([a]) => [a, true])),
    laufend: Object.fromEntries(Object.entries(plain(raw.laufend) ? raw.laufend : {}).map(([id, a]) => [id, akteRein(a)]).filter(([, a]) => a).slice(0, 12)),
    akten: (Array.isArray(raw.akten) ? raw.akten : []).map(a => { const r = akteRein(a); return r && fin(a.ende) && fin(a.tag) ? { ...r, ende: a.ende, tag: a.tag, urteil: URTEIL[a.urteil] ? a.urteil : 'sauber', hilfe: a.hilfe === true } : null; }).filter(Boolean).slice(-12),
    geschickt: (Array.isArray(raw.geschickt) ? raw.geschickt : []).filter(g => plain(g) && /^(st|pr)-[a-z]+$/.test(g.team) && fin(g.x) && fin(g.y) && fin(g.bis)).slice(-8).map(g => ({ team: g.team, x: g.x, y: g.y, bis: g.bis, name: wort(g.name, 60) })) };
}
