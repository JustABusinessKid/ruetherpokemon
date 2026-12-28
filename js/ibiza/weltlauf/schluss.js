// Ibiza-Welt, Paket „weltlauf“: Ladenschluss. Wer drinsteht, wenn ein Haus schließt, stand bisher einfach weiter da. Jetzt sagt das Haus 15 und 5 Minuten
// vorher Bescheid (Personal, Licht, Musik, Stühle), man kann helfen, um Aufschub bitten oder sich verstecken, und zum Schluss geht es vor die nächste Tür.
// Wer in ein geschlossenes Haus einsteigt, ist drin, bis ihn jemand sieht: Die Nachtwache kommt sichtbar durch die Tür und geht mit der Lampe ihre Runde.
// Nie betroffen: Zimmertrakt und Lobbys (rund um die Uhr offen), Personalbereich, Lager und Lieferhof (entdecken/ecken.js, eigene Regeln), Missionen (dann
// steht die Welt). Bezahltes Essen, Bestelltes und Vorstellungen laufen zu Ende. Haus = Innenraum mit eigener Karte: Alle stehen immer im selben.
import { REG, MIN_MS, TAG1, hhmm, offen, wirke, melde } from '../kern.js';
import { WACHE } from '../bild/nachtwache.js';
import { ORTE } from '../orte.gen.js';
import { nameVon } from '../wege.js';
import { zurueck as umkleiden } from '../zimmer/spa.js';
import { begleiche } from '../gastro/clubs.js';
import { VERMERK } from '../entdecken/hilfen.js';
import { teil, zahlwort, klangAn, TON } from './hilfe.js';

const TAFEL = ['Stühle hochstellen helfen', 'Vierzig Stühle. Danach packt euch die Küche den Rest ein.', { satt: 12, gib: { 'entdecken-brotrest': 1 } }], TRESEN = ['Stühle hochstellen helfen', 'Der letzte Stuhl steht. Der letzte Schluck geht aufs Haus.', { pegel: 6, laune: 5 }];
const LADEN = ['Kleiderständer hereinrollen', 'Einer rollt in die falsche Richtung. Dafür gibt es das Wechselgeld aus der Kasse.', { sats: 200 }];
// wer: Figur des Hauses (ohne: Durchsage) · an: was sie 15 und 5 Minuten vorher sagt (bis 60 Zeichen) · raus: wie es endet · hilf: [Knopf, Satz, Lohn]
export const HAUS = {
  spa: { wer: 'zimmer-empfang', an: ['In einer Viertelstunde ziehen wir den Stöpsel.', 'Fünf Minuten. Auch das Becken braucht Schlaf.'], raus: 'Der Empfang hält die Tür auf, sehr freundlich, sehr weit. „Morgen ist das Wasser wieder warm.“', hilf: ['Handtücher zählen helfen', 'Vierundachtzig. Es müssten neunzig sein. Ein Blick auf eure Tasche, keine Frage.', { gib: { handtuch: 1 } }] },
  gym: { an: ['Durchsage: Bitte die letzte Übung beginnen.', 'Durchsage: Bitte die letzte Übung beenden.'], raus: 'Das Licht geht aus. Der Bewegungsmelder findet, ihr habt genug getan.' },
  shop: { wer: 'zimmer-verkauf', an: ['Wir schließen gleich. Die Kasse ist vorn.', 'Fünf Minuten. Anprobieren geht auch morgen.'], raus: 'Die Verkäuferin lässt das Gitter herunter. Langsam, damit alle mitkommen.', hilf: LADEN },
  'shop-wi': { wer: 'zimmer-verkauf-wi', an: ['Viertelstunde noch. Ich zähle schon die Kasse.', 'Letzte Sonnencreme! Danach ist hier Schatten.'], raus: 'Der Verkäufer dreht das Schild um. Ihr steht jetzt auf der richtigen Seite.', hilf: LADEN },
  'la-sal': { wer: 'gastro-ober', an: ['Viertelstunde. Dann geht das Buffet schlafen.', 'Letzte Runde ans Buffet. Ohne Rennen, bitte.'], raus: 'Der Oberkellner faltet eure Servietten, während ihr noch danebensitzt. „Bis zur nächsten Mahlzeit.“', hilf: TAFEL, isst: true },
  'sa-prunera': { wer: 'gastro-koch-sp', an: ['Fünfzehn Minuten, dann ist die Insel kalt.', 'Letzte Pfanne! Danach brate ich nur noch für mich.'], raus: 'Der Koch wischt die Kochinsel ab. Dann euren Platz. „Hasta luego.“', hilf: TAFEL, isst: true },
  'dona-palazzo': { wer: 'gastro-maitre', an: ['Die Küche ist zu. Die Herrschaften bald auch.', 'Der Grappa geht aufs Haus. Sie gehen nach Hause.'], raus: 'Maître Fausto bringt die Jacken. Auch zwei, die euch nicht gehören.', hilf: TAFEL, isst: true },
  portofino: { wer: 'gastro-kellner-portofino', an: ['In 15 Minuten kehren wir den Sand hinaus.', 'Fünf Minuten. Der Besen steht schon bereit.'], raus: 'Der Strandkellner kehrt bis an eure Füße. Und dann weiter, bis ihr draußen steht.', hilf: TAFEL, isst: true },
  'xtra-time': { wer: 'gastro-mick', an: ['Letzte Runde! Nachspielzeit gibt es nicht.', 'Abpfiff in fünf Minuten.'], raus: 'Mick macht die Fernseher aus, einen nach dem anderen. Beim letzten steht ihr draußen.', hilf: TRESEN, isst: true },
  kongress: { wer: 'strand-saaldiener', an: ['Ich schließe gleich ab. Ich bin immer pünktlich.', 'Fünf Minuten. Bitte keine Fragen mehr.'], raus: 'Der Saaldiener löscht das Licht Reihe für Reihe. Eure kommt zuletzt.', hilf: ['Stühle gerade rücken', 'Zweihundertachtundachtzig Stühle. Er prüft mit der Schnur und nickt.', { sats: 250 }] },
  kids: { wer: 'gaeste-animateur-mila', an: ['Gleich werden alle abgeholt. Euch holt keiner ab.', 'Aufräumlied! Und dann Schuhe an.'], raus: 'Mila singt das Abschiedslied. Ihr müsst mitsingen. Dann geht die Tür zu.', hilf: ['Bauklötze einsammeln', 'Ein Klotz fehlt. Es fehlt immer einer. Mila schenkt euch dafür ein Lob.', { laune: 8 }] },
  'first-wine': { wer: 'gastro-sommelier', an: ['Den letzten Jahrgang des Abends, bitte.', 'Ich verkorke gleich. Auch den Raum.'], raus: 'Der Sommelier verneigt sich, bis ihr rückwärts zur Tür hinaus seid.', hilf: TRESEN, isst: true },
  nassau: { wer: 'gastro-bruno', an: ['Letzte Bestellung! Den Rest trinkt das Meer.', 'Noch ein Lied. Dann gehört der Strand den Krebsen.'], raus: 'Bruno stellt die Stühle hoch. Auch den, auf dem gerade noch jemand saß.', hilf: TRESEN, isst: true },
  'nassau-tanit': { wer: 'gastro-nuria', an: ['Letzte Bestellung. Danach kommt nur noch Ebbe.', 'Fünf Minuten. Die Kissen gehen zuerst.'], raus: 'Inma zieht das letzte Kissen unter euch weg. Sehr höflich.', hilf: TRESEN, isst: true },
  beachouse: { wer: 'gastro-sol', an: ['Letzte Runde, ihr Lieben. Namaste.', 'Fünf Minuten. Ausatmen. Und dann hinaus.'], raus: 'Sol löscht die Kerzen und wünscht guten Heimweg. Barfuß.', hilf: TRESEN, isst: true },
};
// Tresen, die mitten im Freien oder in einer offenen Lobby schließen: Dort muss keiner gehen, aber man hört rechtzeitig, dass es das letzte Glas ist
export const TRESEN_ZU = {
  bossa: ['gastro-dani', 'Letzte Runde! Danach werfe ich nur noch Müll weg.'], 'shake-it': ['gastro-bea', 'Letzter Shake. Der Mixer braucht auch Schlaf.'], olivera: ['gastro-olivo', 'Letzte Runde. Meine Oliven gehen früh ins Bett.'],
  'toni-gos-shack': ['gastro-toni', 'Letztes Eis! Dann muss auch Toni nach Hause.'], gavina: ['gastro-zoe', 'Letzter Akt, letztes Getränk.'], 'savina.savina': ['gastro-ines', 'Letzte Bestellung. Dann spült Inés die Nacht weg.'],
  'lobby-palace.bar': ['gastro-ramon', 'Letzte Runde, Caballeros.'], 'lobby-palace.piacere': ['gastro-chiara', 'Letzter Espresso. Danach schlafe ich. Sie nicht.'], 'nassau.sushi': ['gastro-sushimeister', 'Der letzte Fisch. Er war geduldig.'],
};
// Verstecke: wo, was vorher dasteht, wie es sich nachts anfühlt, und was man allein im Haus anstellen kann (einmal, und es ist zu hören)
const VERSTECK = {
  spa: { at: [32, 5], name: 'Hinter dem Duschvorhang', nachts: 'Nur die Pumpe läuft. Das Becken leuchtet von selbst.', tat: ['Das Becken für euch allein', 'Kein Aufguss, kein Handtuchkrieg, keine Engländer. Nur Platschen. Lautes Platschen.', { erholung: 30, laune: 12, nass: 200, dauert: 12 }] },
  gym: { at: [17, 8], name: 'Hinter dem Mattenstapel', nachts: 'Die Laufbänder schlafen. Eins summt.', tat: ['Die Musikanlage auf Schlager stellen', 'Morgen um sechs trainieren alle zu Schlager. Es gibt keine Taste zurück.', { laune: 14, dauert: 6 }] },
  shop: { at: [16, 6], name: 'Zwischen den Schaufensterpuppen', nachts: 'Ihr steht sehr still. Die Puppe neben euch kann es besser.', tat: ['Alle Hüte anprobieren', 'Vierunddreißig Hüte. Keiner passt. Der Spiegel ist ehrlich, wenn niemand zuschaut.', { laune: 14, dauert: 10 }] },
  'la-sal': { at: [20, 14], name: 'Unter dem Desserttisch', nachts: 'Die Kellner decken schon fürs Frühstück ein. Keiner schaut unter den Tisch.', tat: ['Das Dessertbuffet leer räumen', 'Achtmal Flan. Morgen steht im Dienstbuch: „Schwund“.', { satt: 45, laune: 8, dauert: 10 }] },
  kongress: { at: [1, 4], name: 'Hinter dem Rednerpult', nachts: 'Zweihundertachtundachtzig leere Stühle. Alle schauen her.', tat: ['Eine Rede vor leeren Stühlen halten', 'Niemand widerspricht. Es ist die beste Rede deines Lebens. Das Mikrofon war an.', { laune: 16, dauert: 8 }] },
  kids: { at: [11, 6], name: 'Neben dem Bällebad', nachts: 'Ein Plüschtier sieht euch an. Es blinzelt nicht.', tat: ['Das Bällebad für euch allein', 'Vierhundert Bälle, null Kinder. Es ist genau so schön, wie man es sich vorstellt.', { laune: 18, erholung: 10, dauert: 10 }] },
};
const RUNDE = 20, RUNDEN = 3; // alle 20 Minuten geht die Nachtwache durch, dreimal; danach kommt nur noch die Putzkolonne

// ---------- Wie lange noch? ----------
const um = k => Math.floor(k.l.ms / MIN_MS); // fortlaufende Urlaubsminute
// Minuten bis Schluss (0 = zu)
export const rest = (ort, k, weit = 15) => { const n = Math.floor(k.l.min); for (let m = 0; m <= weit && n + m < TAG1; m++) if (!offen(ort, { ...k, l: { ...k.l, min: n + m } })) return m; return Infinity; };
const uhr = (k, r) => Math.floor(k.l.min) + r;
// zu: { ort, um: Schluss, stufe: 0..2 angesagt, bis: Aufschub, seit: seit wann zu ist, hilfe, frage, gewarnt, versteckt, ein: 1 = in ein geschlossenes Haus eingestiegen, laut, tat, erwischt } im eigenen Teil des Spielstands
const FELDER = ['um', 'stufe', 'bis', 'seit', 'hilfe', 'frage', 'gewarnt', 'versteckt', 'ein', 'laut', 'tat', 'erwischt'];
export const clean = r => (r && typeof r === 'object' && Object.hasOwn(HAUS, r.ort) ? { ort: r.ort, ...Object.fromEntries(FELDER.map(f => [f, Number.isFinite(r[f]) ? Math.floor(r[f]) : 0])) } : null);
const zuVon = (k, H = k.karte) => { const z = teil(k)?.zu; return z?.ort === H && k.karte === H ? z : null; };
const kurzVor = (k, H) => { const z = zuVon(k, H); return !!z && !z.seit; }; // die letzten 15 Minuten
const merk = (k, H) => k.s.merk[HAUS[H].wer] || {};
const tuer = (k, H) => k.env?.karten?.out?.doors?.[H];
const imSpind = (k, H) => H === 'spa' && Object.keys(k.s.pakete.zimmer?.spind || {}).length > 0;
const satz = (k, t) => k.meld.push({ art: 'text', text: t, vorn: true });
const ruft = (wer, text) => ({ effekt: { art: 'ruft', bei: wer, text, ms: 4200 } });
const abstand = (k, x, y, f) => { const l = k.stehen?.() || []; return l.length ? f(...l.map(p => Math.hypot(p[0] - x, p[1] - y))) : null; }; // wie weit steht der Nächste (Math.min) oder der Letzte (Math.max) von uns weg?

// ---------- Hinaus ----------
function hinaus(k, H, t, w = null) {
  const z = zuVon(k, H), at = tuer(k, H);
  for (const g of k.gerade?.() || []) if (g.akt?.nick) { melde('ruhe', k, g.akt); t = `${k.meld.pop()?.text || ''} ${t}`.trim(); } // wer eingenickt ist, wacht jetzt auf (zimmer/schlaf.js)
  if (imSpind(k, H)) { umkleiden({ ...k, fuer: k.alle?.length ? k.alle : k.fuer }); t += ' Eure Straßensachen habt ihr wieder an.'; }
  t += begleiche(H, k); // Strandclubs: Wer hinausgebeten wird, prellt keine Zeche
  satz(k, t); wirke({ ton: TON.klack, ...(at && { versetze: { karte: 'out', at: [...at], sauber: true } }), ...w }, k);
  if (z) z.bis = um(k) + 5; // die Karte draußen lädt noch
}
function schluss(k, H, z) {
  const h = HAUS[H], brav = z.hilfe || z.bis || !z.gewarnt, f = h.wer || 'gym', n = brav ? 0 : ((k.s.merk[f] ||= {}).schluss = (k.s.merk[f].schluss || 0) + 1); // ausgereizt hat es nur, wer bescheid wusste und einfach sitzen blieb
  const wer = REG.figuren.get(h.wer)?.name || 'Das Haus';
  hinaus(k, H, `${h.raus}${z.hilfe ? ' „Danke fürs Helfen.“' : n === 2 ? ' „Schon wieder die Letzten.“' : n > 2 ? ` ${wer} führt eine Strichliste. Das war Nummer ${zahlwort(n)}.` : ''}`,
    { zaehle: 'weltlauf-ladenschluss', ...(n > 2 && { ruf: { personal: -1 }, laune: -2 }), ...(n === 3 && { tagebuch: `${nameVon(H, k.s)}: zum dritten Mal hinausgebeten. Man kennt uns jetzt mit Namen.` }) });
}
// Was zu Ende laufen darf (der Satz dazu) oder null
function haelt(k, z) {
  const seit = um(k) - z.seit;
  for (const g of k.gerade?.() || []) {
    const A = g.akt && REG.aktivitaeten.get(g.akt.id);
    if (g.akt?.bis) return 'Die Vorstellung läuft noch. So lange bleibt die Tür offen.';
    if (g.akt?.nick) continue; // wer dabei eingeschlafen ist, wird geweckt
    if (seit < 40 && (g.warte || /essen|^zimmer-a-/.test(A?.id || ''))) return g.warte ? 'Zu ist. Was bestellt ist, kommt noch.' : /essen/.test(A.id) ? 'Zu ist. Aber was auf dem Tisch steht, wird aufgegessen.' : 'Zu ist. Aber bezahlt ist bezahlt: Die Behandlung geht zu Ende.';
    if (seit < 10 && (g.schub > 0 || (A?.form === 'dauer' && g.akt.rest <= 10))) return 'Zu ist. Das hier macht ihr noch fertig.';
    if (seit < 5 && g.blatt?.art === 'reise' && !g.leben) return 'Zu ist. Ihr seid ja schon auf dem Weg.';
    if (seit < 3 && g.blatt && !['akt', 'karte', 'wartet'].includes(g.blatt.art)) return g.blatt.art === 'rede' ? 'Zu ist. Ihr dürft noch ausreden.' : 'Zu ist. Einen Augenblick habt ihr noch.';
  }
  return null;
}

// ---------- Jede Urlaubsminute ----------
export function minute(k) {
  const p = teil(k), H = k.karte, h = HAUS[H];
  if (!p) return;
  for (const [ort, [wer, text]] of Object.entries(TRESEN_ZU)) if ((k.da?.(ort) ?? k.orte.has(ort)) && k.s.einmal[`weltlauf-zu:${ort}`] !== k.l.tag) {
    const r = rest(ort, k); if (r > 0 && r <= 15) { satz(k, `${nameVon(ort, k.s)} schließt um ${hhmm(uhr(k, r))}: letzte Bestellung.`); wirke({ einmal: `weltlauf-zu:${ort}`, ...ruft(wer, text) }, k); }
  }
  const r = h ? rest(H, k) : Infinity;
  if (r > 15) { p.zu = null; return; }
  // Beim Schließen war das Spiel zu: Dann ist keiner sitzen geblieben, und es gibt keinen Strich auf der Liste
  const weg = p.zu && r <= 0 && !p.zu.seit && !p.zu.versteckt && um(k) > Math.max(p.zu.um, p.zu.bis) + 5;
  const z = p.zu?.ort === H && !weg && um(k) - Math.max(p.zu.um, p.zu.seit) < 180 ? p.zu : (p.zu = clean({ ort: H })); // was älter ist, stammt von einem früheren Abend (Spiel war aus)
  if (r > 0) { // gleich ist Schluss: zweimal Bescheid sagen, am Tag je Schluss einmal
    z.um = um(k) + r; z.seit = 0;
    const stufe = r <= 5 ? 2 : 1, abend = uhr(k, r), key = `weltlauf-zu:${H}:${abend}:${stufe}`;
    if (z.versteckt || z.stufe >= stufe) return; // wer schon hockt, weiß es
    z.stufe = stufe; z.gewarnt = 1;
    if (k.s.einmal[key] === k.l.tag) return; // noch einmal hereingeschaut: schon gehört
    k.s.einmal[key] = k.l.tag;
    satz(k, stufe === 1 ? `${nameVon(H, k.s)} schließt um ${hhmm(abend)}.${h.wer ? ` Helfen oder um Aufschub bitten: ${REG.figuren.get(h.wer).name} fragen.` : ''}` : `Letzter Aufruf: Um ${hhmm(abend)} ist hier Schluss.${h.isst ? ' Wer isst, isst fertig.' : imSpind(k, H) ? ' Die Straßensachen liegen im Spind.' : ''}`);
    return void wirke(h.wer ? ruft(h.wer, h.an[stufe - 1]) : { sagt: h.an[stufe - 1], ton: TON.durchsage }, k);
  }
  if (!z.seit) { z.seit = um(k); if (!z.gewarnt && !z.bis) { z.ein = 1; satz(k, dunkel(k) ? 'Hier ist geschlossen. Alles dunkel, keiner da. Nur die Nachtwache macht ihre Runde.' : 'Hier ist gerade geschlossen. Wer vom Haus euch sieht, schickt euch hinaus.'); } }
  if (z.versteckt || z.ein) return nacht(k, H, z);
  if (um(k) < z.bis) return;
  const noch = haelt(k, z);
  if (noch) { if (z.stufe < 3) { z.stufe = 3; satz(k, noch); } return; }
  schluss(k, H, z);
}

// ---------- Allein im Haus: die Nachtwache ----------
const strafe = { flag: { [VERMERK]: '+1' }, ruf: { personal: -2 }, laune: -4, zaehle: 'weltlauf-erwischt', tagebuch: 'Nach Ladenschluss erwischt worden. Es gibt jetzt einen Vermerk.' };
const ab = (t, w) => ({ sagt: t, wirkung: k => hinaus(k, k.karte, '', w) }); // seine Antwort steht draußen als Erstes
const REDE = [
  { text: '„Wir sind eingeschlafen.“', chance: { kunst: 'bluff', basis: 0.4, zustand: { betrunken: 0.1, voll: 0.2 }, ruf: { personal: 0.01 } }, gut: ab('Er leuchtet euch der Reihe nach ins Gesicht. „Schlafwandler“, schreibt er auf.', { zaehle: 'weltlauf-schlafwandler' }), schlecht: ab('„Alle gleichzeitig?“ Er holt den Block heraus.', strafe) },
  { text: 'An sein gutes Herz appellieren', chance: { kunst: 'mitleid', basis: 0.4, ruf: { personal: 0.02 } }, gut: ab('Er seufzt, teilt sein Brot und zeigt euch den kurzen Weg.', { satt: 8, ruf: { personal: 1 } }), schlecht: ab('„Mein Herz hat schon Feierabend.“ Er holt den Block heraus.', strafe) },
  { text: '„Das Dosenbier neulich. Erinnern Sie sich?“', wenn: { merk: { [`${WACHE}.bier`]: 1 }, einmal: 'weltlauf-kennt-uns' }, wirkung: [{ wirkung: { einmal: 'weltlauf-kennt-uns' } }, { wirkung: k => { const z = zuVon(k); if (z) z.erwischt = 0; } }], sagt: '„Ich war hier drin. Es war leer.“ Er macht die Lampe aus und geht weiter. Einmal je Nacht.' },
  { text: '„Schon gut. Wir gehen.“', ...ab('„Danke. Die meisten rennen.“', { ruf: { personal: -1 } }) }];
export const VERHOER = [{ wenn: k => k.f?.id === WACHE, sagt: 'Eine Taschenlampe. Dahinter ein Schnurrbart. „Feierabend war vorhin. Für alle.“', wahl: REDE }, { sagt: '„Hier ist geschlossen.“ Ein Blick zur Tür, ein Blick auf euch. „Und die Tür war zu.“', wahl: REDE }];
export const dunkel = k => k.l.min >= 1080; // ab sechs bis zum Morgen geht die Nachtwache; am Tag schaut jemand vom Haus herein
const wer = (k, H) => (dunkel(k) ? WACHE : HAUS[H].wer || 'gaeste-security');
const imVersteck = (k, H) => { const V = VERSTECK[H]; return !!V && (abstand(k, V.at[0] + 0.5, V.at[1] + 0.5, Math.max) ?? 9) <= 2.6; }; // wirklich dort, nicht nur in der Nähe
const alsPersonal = k => Object.values(k.s.an || {}).some(d => REG.dinge.get(d)?.tags?.some(t => t === 'kittel' || t === 'nachtpersonal' || t.startsWith('rolle-'))); // wer Dienstkleidung trägt, gehört zum Haus
const ERST = 12; // eingestiegen: Die erste Runde kommt nach acht Minuten, danach alle zwanzig
const naechste = (k, z) => RUNDE - (um(k) - z.seit + (z.ein ? ERST : 0)) % RUNDE;
// Die Stellen einer Runde: die Mitte jedes Bereichs im Haus, höchstens sechs
const stellen = H => { const l = raeume.filter(o => ORTE[o].map === H && o !== H), r = l.length ? l : [H]; return Array.from({ length: Math.min(6, r.length) }, (_, i) => ORTE[r[Math.floor(i * r.length / Math.min(6, r.length))]].rect).map(q => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]); };
function nacht(k, H, z) {
  const t = um(k) - z.seit, vor = naechste(k, z);
  if (z.ein) z.um = um(k); // die ganze Nacht derselbe Einstieg
  if (z.erwischt) { const seit = um(k) - z.erwischt; if (seit >= 15 || (seit >= 2 && !k.gerade?.().some(g => g.blatt?.art === 'rede'))) hinaus(k, H, `${dunkel(k) ? 'Die Nachtwache' : REG.figuren.get(wer(k, H)).name} begleitet euch wortlos zur Tür.`, { ruf: { personal: -1 } }); return; }
  if (z.versteckt && t > RUNDE * RUNDEN + 10) { // drei Runden überstanden: Ab jetzt gehört ihnen das Haus, die Wache kommt weiter alle zwanzig Minuten
    z.versteckt = 0; z.ein = 1; satz(k, 'Eine Stunde, und keiner hat euch gesehen. Das Haus gehört euch.');
    return void wirke({ laune: 8, zaehle: 'weltlauf-nacht-im-haus', tagebuch: `${nameVon(H, k.s)}: eine Stunde nach Ladenschluss geblieben. Keiner hat uns gesehen.` }, k);
  }
  if (vor === 4) { satz(k, `Schritte, ein Schlüsselbund. ${VERSTECK[H] && dunkel(k) ? 'Schnell ins Versteck, oder raus aus dem Licht!' : 'Raus aus dem Blick!'}`); return void wirke({ ton: 'warn' }, k); }
  if (!t || vor !== RUNDE) return;
  // Er kommt wirklich herein. Im Versteck hört er einen höchstens; wer herumsteht, den findet er, wenn er ihn sieht (Wache unten). Dass er Geräusche hört, führt ihn hin
  const sicher = imVersteck(k, H) && dunkel(k), p = sicher ? 0.12 + 0.22 * z.laut : 0.92, figur = wer(k, H), hoert = k.rng() < p; z.laut = 0;
  if (sicher && hoert) { z.erwischt = um(k); return void wirke({ ton: 'lose', effekt: { art: 'blitzt', farbe: '#FFF6D8' }, besuch: { figur, als: { hand: 'lampe' }, ruft: 'Da atmet doch einer.', rede: VERHOER } }, k); }
  const s = hoert && k.stehen?.()[0];
  wirke({ besuch: { figur, tut: 'geht die Runde', als: { hand: 'lampe' }, runde: [...stellen(H), ...(s ? [[s[0] - 0.5, s[1] - 0.5]] : [])], danach: { sagt: dunkel(k) ? 'Der Lichtkegel wandert vorbei, die Tür fällt zu. In 20 Minuten kommt er wieder.' : 'Die Tür fällt wieder zu. Keiner hat euch gesehen.' } } }, k);
}
const verstecke = Object.entries(VERSTECK).map(([H, V]) => ({ id: `weltlauf-versteck-${H}`, karte: H, at: V.at, name: V.name, zeichen: 'frage', klein: true, ohneMerk: true, wenn: k => !!zuVon(k, H) && !zuVon(k, H).erwischt && k.l.min >= 1080 /* nach dem Frühstück und dem Mittagessen kommt keine Nachtwache */, rede: [
  { wenn: k => !!zuVon(k, H)?.seit && !!(zuVon(k, H).versteckt || zuVon(k, H).ein), sagt: k => `${V.nachts} Nachtwache in ${naechste(k, zuVon(k, H))} Minuten. Dann hier sein.`, wahl: [
    { text: V.tat[0], wenn: k => !zuVon(k, H)?.tat, sagt: V.tat[1], wirkung: [{ wirkung: k => { const z = zuVon(k, H); z.tat = 1; z.laut = 1; } }, { wirkung: { ...V.tat[2], tagebuch: `Nach Ladenschluss: ${V.tat[0]}.` } }] },
    { text: 'Still sitzen, bis die Wache durch ist', sagt: 'Ihr atmet nacheinander.', wirkung: k => wirke({ dauert: naechste(k, zuVon(k, H)) + 1 }, k) },
    { text: 'Leise hinausgehen', wirkung: k => hinaus(k, H, 'Die Tür klickt hinter euch. Niemand hat etwas gesehen. Außer dem Mond.', { laune: 3 }) }, { text: 'Umsehen' }] },
  { wenn: k => !!zuVon(k, H)?.versteckt, sagt: 'Ihr hockt schon. Draußen klappern Schlüssel.' },
  { sagt: `${V.name} ist Platz für alle. Nach Ladenschluss geht hier alle 20 Minuten die Nachtwache durch. Wen sie nicht findet, dem gehört das Haus. Wen sie findet, der bekommt einen Vermerk.`, wahl: [
    { text: 'Hier bleiben, bis alle weg sind', wenn: k => kurzVor(k, H), sagt: 'Ihr haltet die Luft an. Ein Lichtschalter nach dem anderen klackt.', wirkung: k => { const z = zuVon(k, H); z.versteckt = 1; z.laut = 0; wirke({ dauert: Math.max(1, z.um - um(k) + 1), zaehle: 'weltlauf-versteckt' }, k); } }, { text: 'So nötig ist es nicht' }] }] }));

// ---------- Vorher: helfen, um Aufschub bitten, wiedererkannt werden ----------
const hilf = ([text, sagt, lohn]) => H => ({ text, vorn: true, wenn: k => kurzVor(k, H) && !zuVon(k, H).hilfe, sagt, wirkung: [{ wirkung: k => { zuVon(k, H).hilfe = 1; } }, { wirkung: { dauert: 5, erholung: -4, ruf: { personal: 2 }, zaehle: 'weltlauf-aufgeraeumt', ...lohn } }, { wenn: { nie: 'weltlauf-aufgeraeumt' }, wirkung: { nie: 'weltlauf-aufgeraeumt', tagebuch: 'Beim Zumachen geholfen. Das merken die sich hier.' } }] });
export const anhang = Object.entries(HAUS).filter(([, h]) => h.wer).map(([H, h]) => ({ figur: h.wer, wahl: [hilf(h.hilf)(H),
  { text: 'Dürfen wir noch zehn Minuten?', vorn: true, wenn: k => kurzVor(k, H) && !zuVon(k, H).frage, chance: { kunst: 'mitleid', basis: 0.4, ruf: { personal: 0.02 }, zustand: { betrunken: -0.2, voll: -0.4 } }, wirkung: k => { zuVon(k, H).frage = 1; }, gut: { sagt: 'Zehn Minuten. Ich habe nichts gesehen und drehe die Musik leiser.', wirkung: k => { const z = zuVon(k, H); z.bis = z.um + 10; } }, schlecht: { sagt: 'Nein. Aber schön gefragt.' } }],
  nah: [{ wenn: k => (merk(k, H).schluss || 0) > 1 && k.karte === H && !zuVon(k, H), r: 4, einmal: 'tag', sagt: 'Heute geht ihr vor den Stühlen, ja?' }] }));

// ---------- Man sieht und hört es: Licht, Musik, Stühle ----------
const HAEUSER = Object.keys(HAUS), raeume = Object.keys(ORTE).filter(o => HAUS[ORTE[o].map]);
const stuehle = HAEUSER.filter(H => HAUS[H].isst).flatMap(H => { // höchstens sechzehn Tische je Haus, nur leere: Wo wir oder andere noch sitzen, bleibt der Stuhl unten
  const l = raeume.filter(o => ORTE[o].map === H).flatMap(o => (ORTE[o].spots?.tisch || []).map(([x, y]) => [x, y, o, (ORTE[o].spots.sitz || []).flatMap((p, i) => (Math.hypot(p[0] - x, p[1] - y) < 1.4 ? [i] : []))])), n = Math.min(16, l.length);
  return Array.from({ length: n }, (_, i) => l[Math.floor(i * l.length / n)]).map(([x, y, o, plaetze], i) => ({ id: `weltlauf-stuhl-${H}-${i}`, karte: H, at: [x - 0.5, y - 0.5], passiv: true, zeichne: { form: 'stuhl', farbe: '#D9694A' },
    wenn: k => { const z = zuVon(k, H); return !!z && (z.stufe > 1 || !!z.seit || i % 2 === 0) && (abstand(k, x, y, Math.min) ?? 9) >= 2 && !plaetze.some(q => k.besetzt?.(o, 'sitz', q)); } }));
});
export default {
  // Wer in einem geschlossenen Haus gesehen wird: die Nachtwache oder wer sonst vom Haus gerade da ist. Im Versteck sieht einen keiner
  wachen: [{ id: 'weltlauf-eingestiegen', name: 'Nachtwächter', tags: ['personal'], orte: Object.keys(HAUS), wenn: k => { const z = zuVon(k); return !!z?.seit && !!(z.versteckt || z.ein) && !z.erwischt; }, ausser: k => (dunkel(k) && imVersteck(k, k.karte)) || alsPersonal(k), r: 6, frist: 1.2, pause: 40,
    ruft: 'Halt! Wer ist da?', folge: { wirkung: k => { const z = zuVon(k); if (z) z.erwischt = um(k); }, rede: VERHOER } }],
  punkte: [...verstecke, ...stuehle,
    { id: 'weltlauf-schluss-hanteln', karte: 'gym', at: [16, 7], name: 'Hanteln einräumen', zeichen: 'hand', klein: true, ohneMerk: true, wenn: k => kurzVor(k, 'gym'), rede: [{ sagt: 'Der Boden liegt voll. Sortiert nach: gar nichts.', wahl: [hilf(['Nach Gewicht sortieren', 'Jetzt findet jeder seine Zwanziger. Sie werden euch dafür hassen.', { laune: 4, satt: -8 }])('gym'), { text: 'Liegen lassen' }] }] }],
  zustaende: {
    'weltlauf-feierabend': { name: 'Gleich Schluss', art: '', wenn: k => { const z = zuVon(k); return !!z && !z.versteckt && !z.ein && (z.stufe > 1 || !!z.seit); }, sicht: { hell: 0.72 } },
    'weltlauf-nachtsimhaus': { name: 'Allein im Haus', art: '', wenn: k => { const z = zuVon(k); return !!z?.seit && (!!z.versteckt || !!z.ein) && dunkel(k); }, sicht: { hell: 0.6, saett: 0.7 }, klang: { dumpf: 0.4 } },
  },
  orte: klangAn(raeume, [{ vor: true, wenn: k => { const z = zuVon(k); return !!z && (z.stufe > 1 || !!z.seit); }, rauschen: { laut: 0.08, hoch: 160, tief: 700, welle: 0.2 } }]),
};
