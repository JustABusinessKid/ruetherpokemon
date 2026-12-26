// Ibiza-Welt, Paket „einbruch“: hinein (geklonte Karte, Etagenkarte, Generalschlüssel, Feueralarm, drei Tricks, Balkon), drinnen (umsehen, einstecken, Safe,
// unterschieben), sie kommen zurück (hören, verstecken, abwarten, hinausschleichen, übers Geländer), hinaus. Was danach geschieht: folgen.js.
import { REG, stellen, wirke, hat, nimm, hhmm, rnd, satsJeEuro } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import * as Klettern from '../fahrt/klettern.js';   // nur lesen: wo man unten landet und wie gut es geht
import { E, P, R, RAUM, BIT, SPUR, LOS, los, jetzt, sag, hetze, fuehrer, dabei, fluegel, raumVon, kennt, lerne } from './stand.js';
import { BELEGUNG, ZIMMER, ALARM, SPUR_NAME, bewohner, daheim, wechsel, lage } from './bewohner.js';

export const SAMMLUNG = E('finger'), KLON = E('klon'), FREMDKARTE = E('fremdkarte'), ETAGE = E('etagenkarte'), GENERAL = 'entdecken-f-generalschluessel';
const ortDaten = id => ORTE[id] || null;
const D = k => P(k).drin, name = d => REG.dinge.get(d)?.name || d, wer = k => fuehrer(k)[0];
const FL = Object.fromEntries((Klettern.FLUEGEL || []).map(f => [f.nr / 1000, f]));
const flurVor = nr => { const t = stellen(`wing-${fluegel(nr)}000.flur`, 'zimmertuer').find(q => q[2] === nr); return { karte: `wing-${fluegel(nr)}000`, at: [Math.floor(t?.[0] ?? 22), 14] }; };
const absMin = (k, m) => k.l.tag * 1440 + m;
export const beute = k => Object.keys(k.s.tasche).filter(d => hat(k.s, d) && REG.dinge.get(d)?.tags?.includes('diebesgut'));
export const EINLASS = [k => !!D(k) && k.ziel === raumVon(D(k).nr)];   // hebt „Das ist nicht dein Zimmer“ auf, solange der Besuch läuft (kern.js zugang)
export const drinnen = k => !!D(k) && k.orte.has(raumVon(D(k).nr));

// ---------- Hinein ----------
const LEISE = ['klon', 'alarm', 'service', 'putz', 'falsch'];        // sieht aus wie ein Gast oder wie Personal: Wer zusieht, denkt sich nichts
export function hinein(k, wie, nr) {
  const B = bewohner(nr), p = P(k), r = R(k, nr), t = jetzt(k), da = daheim(B, k);
  if (da && wie !== 'balkon') return ertappt(k, B, `Die Tür geht auf. ${B.name}: drinnen, wach und sehr überrascht.`);
  const w = wechsel(B, k);
  let zurueck = da ? t : w != null ? absMin(k, w) : t + 600, frueh = 0;
  if (!da && wie !== 'alarm' && zurueck - t > 25 && rnd(k.l.tag, nr, 77) < 0.22) { zurueck = t + 8 + Math.floor(rnd(k.l.tag, nr, 78) * 10); frueh = 1; } // etwas vergessen
  p.drin = { nr, wie, ab: t, zurueck, plan: da ? t : w != null ? absMin(k, w) : t + 600, frueh, hoert: da ? 1 : 0, da: da ? 1 : 0, bleibt: da && w != null ? absMin(k, w) : 0, v: da ? 'balkon' : '', g0: r.g, wer: wer(k) || null, px: da ? k.stehen?.()[0]?.[0] ?? null : null, py: da ? k.stehen?.()[0]?.[1] ?? null : null };
  if (wie === 'general') { p.proto.push({ nr, tag: k.l.tag, min: Math.floor(k.l.min), wer: wer(k) || null }); if (p.proto.length > 8) p.proto.shift(); }
  wirke({ flag: { [RAUM]: B.raum, [LOS]: true }, zustand: { [E('drin')]: 600 }, zaehle: E('drin'), sammle: { [SAMMLUNG]: E(`w-${wie}`) }, tat: { was: `In Zimmer ${nr} eingestiegen`, schwere: 25, r: 4, ...(LEISE.includes(wie) && { zeuge: false }) },
    ...(wie !== 'balkon' && { versetze: { ort: B.raum, platz: 'bett' }, dauert: 1 }) }, k);
  sag(k, da ? `Balkon von ${nr}. Drinnen ist jemand: ${B.name}. Hier draußen sieht dich keiner, solange du stillhältst.`
    : `Drin, Zimmer ${nr}. ${kennt(k, nr) ? `${B.name} ${w != null ? `kommt laut Plan gegen ${hhmm(w)}` : 'kommt heute nicht mehr'}.` : 'Wer hier wohnt und wann er kommt, weißt du nicht.'} Bett, Schrank, Sideboard und Bad haben etwas.`);
  return true;
}
// Wer auf einem fremden Balkon landet (Klettern des Pakets fahrt), ist damit drin. Durch die Tür kommt so keiner: Wer vom Flur hereintritt, steht nicht auf dem Balkon (Zeilen 24, 25 der Flügelkarte)
export function betreten(k, ort) {
  const O = ortDaten(ort), nr = +String(ort).slice(-4), s = k.stehen?.()[0];
  if (!s || s[1] < 23.5) return;
  if (O?.kind !== 'zimmer' || D(k) || !BELEGUNG[nr] || ort === k.s.flags.zimmer || ort === k.s.flags['rollen-zimmer'] || k.s.pakete.gegner?.drin?.raum === ort) return;
  hinein(k, 'balkon', nr);
}
// Der Besuch ist vorbei: Was fehlt, wird ein Fall (folgen.js liest p.faelle)
export function ende(k, sofort = false) {
  const p = P(k), x = p.drin; if (!x) return null;
  const r = R(k, x.nr), neu = r.g & ~x.g0;
  p.drin = null;
  wirke({ ende: [E('drin'), 'versteckt'], flagWeg: RAUM }, k);
  if (neu || sofort) { p.faelle.push({ nr: x.nr, tag: k.l.tag, ab: sofort || neu & BIT.heikel ? jetzt(k) : Math.max(x.zurueck, jetzt(k)), g: neu, st: 0, wie: x.wie, wer: x.wer, bei: null }); if (p.faelle.length > 10) p.faelle.shift(); }
  return { x, neu };
}
function raus(k, satz = '') {
  const x = D(k); if (!x) return;
  const B = bewohner(x.nr), innen = drinnen(k), e = ende(k);
  if (innen) wirke({ versetze: flurVor(x.nr) }, k);
  sag(k, `${satz}${satz ? ' ' : ''}${e.neu ? `Wieder draußen. ${B.name} ${e.neu & BIT.heikel ? 'merkt es sofort' : 'merkt es, wenn das Zimmer wieder bewohnt ist'}. Die Beute nimmt Micha.` : 'Wieder draußen. Es fehlt nichts. Das erfährt nie jemand.'}`);
}
// Der Bewohner steht vor einem: Geschrei, Zeuge, Jagd. Das Verhör macht das Paket fahndung
export function ertappt(k, B, satz) {
  const x = D(k);
  if (x) ende(k, true);
  wirke({ sagt: satz, laune: -4, ton: 'alarm', zaehle: E('ertappt'), merkeBei: { [B.fig]: { einbrecher: k.l.tag } }, tat: { was: `In Zimmer ${B.nr} überrascht worden`, schwere: 25, zeuge: true },
    effekt: { art: 'ruft', text: 'HILFE! EINBRECHER!', gruppe: true, ms: 3200 }, ...(k.orte.has(B.raum) && { versetze: flurVor(B.nr) }), jagd: hetze(k, { von: ['security', 'polizei'], n: 1, ruft: 'Stehen bleiben!', grund: `Einbruch in Zimmer ${B.nr}` }) }, k);
  return false;
}

// ---------- Vor der Tür ----------
const tuer = k => { const t = stellen(k.f.ort, 'zimmertuer')[k.f.nr]; return t ? { nr: t[2], offen: t[3] === 1 } : null; };
const etageGilt = (k, nr) => hat(k.s, ETAGE) > 0 && P(k).etage?.w === fluegel(nr) && P(k).etage.tag === k.l.tag;
// Die Stelle gibt es erst, wenn die Gruppe angefangen hat (vorher bleibt jede Zimmertür, wie das Paket zimmer sie gebaut hat), und nur an Türen, von denen man weiß,
// wer dahinter wohnt. Ausnahmen: Feueralarm (alle Türen stehen offen), Generalschlüssel und Etagenkarte (die fragen nicht, wer dort wohnt)
const fremd = k => {
  if (!los(k)) return false;
  const t = tuer(k);
  if (!t || !t.offen || !BELEGUNG[t.nr] || raumVon(t.nr) === k.s.flags.zimmer || raumVon(t.nr) === k.s.flags['rollen-zimmer']) return false;
  return kennt(k, t.nr) || k.l.ereignisse.includes(ALARM) || hat(k.s, GENERAL) > 0 || etageGilt(k, t.nr);
};
const kontrolle = (k, nr) => (P(k).alarm[fluegel(nr)] ?? -1e9) >= k.l.tag;
const personalNah = k => !!k.nahe?.(['putzkolonne', 'page', 'security', 'personal'], 14, false);
function tuerText(k) {
  const t = tuer(k), B = bewohner(t.nr);
  return `Zimmer ${t.nr}. ${daheim(B, k) ? 'Drinnen läuft ein Fernseher.' : 'Drinnen ist es still.'} ${kennt(k, t.nr) ? lage(B, k) : 'Wer hier wohnt, weißt du nicht. Der Putzplan am Wagen vorn im Flur weiß es.'}${kontrolle(k, t.nr) ? ' Am Rahmen klebt ein Siegel der Hausdame: „kontrolliert“. Heute schaut hier jeder zweimal hin.' : ''}`;
}
// Ein Trick an der Tür: Jemand vom Haus schließt auf. Ist der Bewohner da, öffnet er selbst, und es wird nur peinlich oder aufschlussreich
const trick = (wie, text, chance, daheimSatz, gut, schlecht, x = {}) => ({ text, ...x, chance: { kunst: 'bluff', zustand: { betrunken: -0.2, voll: -0.4, aufgefallen: -0.1, gesucht: -0.25, [E('kontrolle')]: -0.2 }, ...chance }, dauert: 3,
  gut: { sagt: k => (daheim(bewohner(tuer(k).nr), k) ? daheimSatz : gut), wirkung: k => { const nr = tuer(k).nr, B = bewohner(nr); if (daheim(B, k)) { lerne(k, nr); R(k, nr).c |= wie === 'service' ? 15 : 0; } else hinein(k, wie, nr); } },
  schlecht: { sagt: schlecht, wirkung: k => wirke({ einmal: abgeblitzt(tuer(k).nr), ruf: { personal: -1 }, laune: -2, tat: { was: `An der Tür von ${tuer(k).nr} aufgefallen`, schwere: kontrolle(k, tuer(k).nr) ? 12 : 5, r: 6 } }, k) } });
const abgeblitzt = nr => E(`tuer-${nr}`); // heute an dieser Tür schon aufgefallen: Dann glaubt einem dort keiner mehr etwas
const KARTEN = [
  { text: 'Mit der geklonten Karte öffnen', wenn: k => hat(k.s, KLON) > 0 && (P(k).klon[tuer(k).nr] ?? -1e9) >= k.l.tag, zeige: 'immer', sperre: 'Für dieses Schloss hast du keine Karte. Die Karte des Gastes leihen (sie liegt neben ihm, wo er gerade sitzt) und am Putzwagen im Flur klonen.',
    wirkung: k => hinein(k, 'klon', tuer(k).nr), sagt: 'Grün.' },
  { text: 'Mit der Etagenkarte der Putzkolonne', wenn: k => etageGilt(k, tuer(k).nr), wirkung: k => hinein(k, 'etage', tuer(k).nr), sagt: 'Grün. Die Karte gilt heute für diesen Flügel.' },
  { text: 'Mit dem Generalschlüssel', wenn: { hat: GENERAL }, wirkung: k => hinein(k, 'general', tuer(k).nr), sagt: 'Das Schloss summt länger als sonst. Es schreibt mit, wer wann mit welchem Schlüssel da war.' },
  { text: 'Hineingehen: Beim Feueralarm stehen die Türen offen', wenn: { ereignis: ALARM }, wirkung: k => hinein(k, 'alarm', tuer(k).nr), sagt: 'Die Tür steht einen Spalt offen. Alle anderen stehen am Sammelplatz.' },
];
const TUER = [
  { wenn: k => k.s.einmal[abgeblitzt(tuer(k).nr)] === k.l.tag, sagt: k => `${tuerText(k)} An dieser Tür bist du heute schon aufgefallen. Mit einer Geschichte kommst du hier erst morgen wieder durch.`, wahl: [...KARTEN, { text: 'Weitergehen' }] },
  { sagt: tuerText, wahl: [...KARTEN,
  trick('service', '„Zimmerservice!“', { basis: 0.3, traegt: { 'rolle-koch': 0.4, kittel: 0.15 }, hat: { 'gastro-teller': 0.15 } },
    'Die Tür geht auf. „Ich habe nichts bestellt.“ Über die Schulter siehst du das ganze Zimmer: Pass, Foto, Hemd im Schrank, Zettel am Spiegel. Vier Zahlen, gemerkt.',
    'Ein Page hält dir im Vorbeigehen die Tür auf. „Stell es einfach hin.“', '„Zimmerservice kommt mit Wagen.“ Die Dame vom Haus schaut dir lange nach.', { wenn: { zeit: ['07:00', '23:00'] }, zeige: 'immer', sperre: 'Zimmerservice gibt es von 7 bis 23 Uhr.' }),
  trick('putz', 'Als Putzkolonne aufschließen lassen', { basis: 0.15, traegt: { kittel: 0.55, 'rolle-koch': 0.1, 'rolle-bademeister': 0.1, 'rolle-animateur': 0.1 }, ruf: { personal: 0.01 } },
    '„Später bitte!“, ruft es von drinnen. Immerhin weißt du jetzt, wer da ist.', 'Die Kollegin schließt auf, ohne hinzusehen. „Die 4 Handtücher sind im Wagen.“', '„Sie sind doch Gast.“ Sie tippt auf dein Bändchen.',
    { wenn: { zeit: [['07:45', '13:00'], ['18:30', '19:40']] }, zeige: 'immer', sperre: 'Geputzt wird von 7:45 bis 13 Uhr und abends um halb sieben. Im Kittel fällt man dann nicht auf.' }),
  trick('falsch', '„Meine Karte geht nicht.“ (jemanden vom Haus bitten)', { basis: 0.3, traegt: { schick: 0.1 }, ruf: { personal: 0.012 } },
    'Jemand vom Haus klopft erst. Die Tür geht von innen auf. „Das ist nicht Ihr Zimmer.“ Alle schauen dich an. Du schaust auf die Nummer und nickst langsam.',
    '„Die Dinger entladen sich am Handy.“ Die Tür geht auf. „Schönen Tag noch.“', '„Sie wohnen in 3102. Ich habe da gestern den Schwan gefaltet.“', { wenn: personalNah, zeige: 'immer', sperre: 'Dafür muss jemand vom Haus im Flur sein. Die Putzkolonne kommt vormittags und um halb sieben.' }),
  { text: 'Weitergehen' }] }];

// ---------- Drinnen ----------
const B_ = k => bewohner(D(k).nr), r_ = k => R(k, D(k).nr);
const rest = k => { const x = D(k), t = jetzt(k); return x.hoert && !x.da ? 'Im Flur sind Schritte.' : kennt(k, x.nr) ? `Laut Plan noch etwa ${Math.max(1, (x.plan ?? x.zurueck) - t)} Minuten.` : 'Wann jemand kommt, weißt du nicht.'; };
const sehe = spur => k => { r_(k).c |= SPUR[spur]; };
function stecke(k, bit, ding) {
  r_(k).g |= bit;
  wirke({ gib: { [ding]: 1 }, zaehle: E('klau'), dauert: 2, ton: 'steal', tat: { was: `${name(ding)} aus Zimmer ${D(k).nr}`, schwere: 10, zeuge: false } }, k);
}
const nehmen = (bit, ding, sagt) => ({ text: k => `${name(ding(k))} einstecken`, wenn: k => !(r_(k).g & bit), wirkung: k => stecke(k, bit, ding(k)), sagt });
const RAUS = { text: 'Fertig, raus hier', wirkung: k => raus(k) }, WEITER = { text: 'Weitersuchen' };
const HEIKEL = { [E('pass')]: 'Der Pass selbst liegt lose da.', [E('tabletten')]: 'Daneben eine Tablettendose mit sieben Fächern. Heute ist noch voll.', [E('kuscheltier')]: 'Es schaut zur Tür.', [E('brille')]: 'Die Lesebrille liegt auf dem aufgeschlagenen Buch.', [E('diensthandy')]: 'Ein Diensthandy lädt. Es hat vierzehn neue Nachrichten.', [E('boerse')]: 'Ein Portemonnaie liegt offen da.' };
// Verstecke: wie wahrscheinlich man dort gefunden wird, und was man dann liest
const VERSTECK = {
  schrank: { name: 'im Schrank', p: () => 0.3, gut: 'Die Schranktür ist zu. Draußen fällt ein Koffer aufs Bett. Ein Bügel drückt dir ins Ohr.', schlecht: 'Die Schranktür geht auf. Jemand will eine Jacke aufhängen. Du bist keine Jacke.' },
  bett: { name: 'unterm Bett', p: k => (dabei(k, 'viktor') ? 0.6 : 0.12), gut: k => (dabei(k, 'viktor') ? 'Viktor liegt halb unterm Bett. Die andere Hälfte nennt er „Teppich“. Es geht gut.' : 'Unterm Bett liegt Staub von drei Vorgängern. Über dir quietscht die Matratze.'), schlecht: k => (dabei(k, 'viktor') ? 'Unterm Bett ist Platz für einen halben Viktor. Die andere Hälfte wird gefunden.' : 'Ein Schuh rollt unters Bett. Eine Hand tastet nach. Sie findet ein Gesicht.') },
  balkon: { name: 'auf dem Balkon', p: k => (k.l.min < 1260 && !k.l.wetter?.regen ? 0.3 : 0.08), gut: 'Du stehst neben der Balkontür an der Wand. Drinnen geht das Licht an. Keiner kommt heraus.', schlecht: 'Die Balkontür geht auf. Jemand will ein Handtuch aufhängen und hängt es fast über dich.' },
  dusche: { name: 'in der Dusche', p: k => (k.l.min >= 960 && k.l.min < 1200 ? 0.5 : 0.15), gut: 'Hinter dem Duschvorhang. Er hat Fische drauf. Sie schauen alle nach rechts.', schlecht: 'Jemand kommt vom Pool und will zuerst duschen. Der Vorhang geht auf.' },
};
const txt = (v, k) => (typeof v === 'function' ? v(k) : v);
const stehe = k => k.stehen?.()[0] || null;
function verstecke(k, wo) {
  const x = D(k), s = stehe(k);
  Object.assign(x, { v: wo, px: s?.[0] ?? null, py: s?.[1] ?? null });
  wirke({ zustand: { versteckt: 240 }, zaehle: E('versteckt'), sammle: { [SAMMLUNG]: E(`v-${wo}`) } }, k);
  if (x.da) return;
  k.zt = `Du bist ${VERSTECK[wo].name}. Jetzt heißt es warten.`;
}
const versteck = wo => ({ text: `Verstecken: ${VERSTECK[wo].name}`, wenn: k => D(k).v !== wo, wirkung: k => verstecke(k, wo), sagt: k => k.zt });
// Sie sind im Zimmer, die Gruppe im Versteck
const naechsteRueckkehr = (k, B) => { const w = wechsel(B, k); return w != null ? absMin(k, w) : jetzt(k) + 600; };
function gehen(k, B, x) { // die Bewohner gehen wieder
  x.da = 0; x.hoert = 0; x.frueh = 0; x.bleibt = 0; x.zurueck = Math.max(jetzt(k) + 20, naechsteRueckkehr(k, B));
  sag(k, 'Die Tür fällt ins Schloss. Schritte entfernen sich. Du atmest zum ersten Mal seit Minuten.');
}
function warte(k) {
  const x = D(k), B = B_(k), t = jetzt(k) + 10;
  wirke({ dauert: 10 }, k);
  if (k.rng() < VERSTECK[x.v || 'schrank'].p(k) * 0.4) return ertappt(k, B, txt(VERSTECK[x.v || 'schrank'].schlecht, k));
  if (x.bleibt && t >= x.bleibt) { gehen(k, B, x); k.zt = 'Zehn Minuten. Dann gehen sie. Das Zimmer gehört wieder dir.'; } else k.zt = x.bleibt ? `Zehn Minuten vergehen. Sie sind noch da. Nach Plan bis etwa ${hhmm(x.bleibt % 1440)}.` : 'Zehn Minuten vergehen. Sie bleiben. Heute geht hier keiner mehr weg.';
}
function schleiche(k) {
  const x = D(k), B = B_(k), nacht = k.l.min >= 1410 || k.l.min < 420, p = 0.4 + (nacht ? 0.3 : 0) - (dabei(k, 'viktor') ? 0.2 : 0) + (dabei(k, 'micha') ? 0.1 : 0) - (x.v === 'balkon' ? 0.1 : 0);
  if (k.rng() >= p) return ertappt(k, B, nacht ? 'Die Diele knarrt. Das Licht geht an.' : 'Auf halbem Weg zur Tür dreht sich jemand um.');
  raus(k, nacht ? 'Sie schlafen. Du gehst auf den Außenkanten der Füße.' : 'Sie stehen beide im Bad. Du gehst hinter ihrem Rücken zur Tür.');
}
function klettere(k) {
  const x = D(k), f = FL[fluegel(x.nr)], p = Klettern.aussicht?.(k, 0) ?? 0.7, gut = k.rng() < p;
  ende(k);
  wirke(f ? { versetze: { karte: 'out', at: gut ? f.at : f.busch }, laune: gut ? 2 : -2, dauert: 2, ...(gut ? {} : { ton: 'hit', erholung: -3 }) } : { versetze: flurVor(x.nr) }, k);
  sag(k, gut ? 'Über das Geländer, an der Fassade hinunter. Unten. Keiner hat hochgeschaut.' : 'Über das Geländer, und dann schneller als geplant. Der Busch fängt dich. Er hat das schon öfter gemacht.');
}
const WARTET = { wenn: k => !!D(k)?.da, sagt: k => { const x = D(k); return `${B_(k).name}: im Zimmer. Du bist ${VERSTECK[x.v]?.name || 'mitten im Raum'}. ${x.bleibt ? `Nach Plan gehen sie gegen ${hhmm(x.bleibt % 1440)} wieder.` : 'Heute gehen sie nicht mehr weg.'}`; }, wahl: [
  { text: 'Abwarten (zehn Minuten)', wirkung: warte, sagt: k => k.zt }, { text: 'Hinausschleichen', wirkung: schleiche },
  { text: 'Über das Geländer hinunter', wenn: k => D(k).v === 'balkon', wirkung: klettere }, { text: 'Stillhalten' }] };
const kommen = k => !!D(k)?.hoert && !D(k).da;
const VORBEI = { text: 'Durch die Tür hinaus, an ihnen vorbei', chance: { kunst: 'bluff', basis: 0.4, traegt: { kittel: 0.3 } }, gut: { wirkung: k => raus(k, '„Entschuldigung, falsche Etage.“ Sie nicken. Du trägst ihren Föhn an ihnen vorbei.') }, schlecht: { wirkung: k => ertappt(k, B_(k), 'Ihr steht euch in der Tür gegenüber. Sie schauen auf deine Tasche. Die Tasche summt. Es ist ihr Rasierer.') } };
const innen = (id, platz, nm, zeichen, wo, sagt, wahl, x = {}) => ({ id: E(`z-${id}`), ort: `@${RAUM}`, platz, name: nm, zeichen, ohneMerk: true, wenn: k => !!D(k), ...x, rede: [WARTET,
  { wenn: kommen, sagt: 'Schritte im Flur. Eine Karte piept an der Tür. Jetzt.', wahl: [...(wo ? [versteck(wo)] : []), VORBEI, ...(wo === 'balkon' ? [{ text: 'Über das Geländer hinunter', wirkung: klettere }] : [])] },
  { sagt, wahl: [...wahl, ...(wo ? [versteck(wo)] : []), RAUS, WEITER] }, ...(x.dazu || [])] });
const unter = Array.from({ length: 5 }, (_, i) => ({ text: k => name(beute(k)[i]), wenn: k => !!beute(k)[i], wirkung: k => { const d = beute(k)[i], x = D(k); nimm(k.s, d, 1); r_(k).u = d; const f = P(k).faelle.find(q => q.st < 2 && q.nr !== x.nr && bitVon(q.nr, d) & q.g); if (f) f.bei = x.nr; wirke({ sammle: { [SAMMLUNG]: E('unter') }, zaehle: E('unter'), dauert: 3, fahndung: -10 }, k); },
  sagt: k => `Unters Kopfkissen. Wenn die Hausdame kontrolliert, hat ${B_(k).name} etwas zu erklären.` }));
// zu welchem Stück eines Zimmers ein Ding gehört (für Rückgabe und Unterschieben)
export function bitVon(nr, ding) { const B = bewohner(nr); return !B ? 0 : ding === B.sachen[0] ? BIT.s0 : ding === B.sachen[1] ? BIT.s1 : ding === B.heikel ? BIT.heikel : ding === B.safe ? BIT.safe : ding === E('foehn') ? BIT.foehn : 0; }
export const dingeVon = (nr, g) => { const B = bewohner(nr); return [[BIT.s0, B.sachen[0]], [BIT.s1, B.sachen[1]], [BIT.heikel, B.heikel], [BIT.safe, B.safe], [BIT.foehn, E('foehn')]].filter(([b]) => g & b).map(([, d]) => d); };
function tippe(k, key) {
  const x = D(k), B = B_(k), r = r_(k), z = B.zahlen[key];
  if (z.code === B.code) { r.s = 1; r.g |= BIT.safe; wirke({ sats: B.sats, gib: { [B.safe]: 1 }, sammle: { [SAMMLUNG]: E('safe') }, zaehle: E('safe'), ton: 'coin', dauert: 2, tat: { was: `Safe in Zimmer ${x.nr} geleert`, schwere: 15, zeuge: false } }, k); k.zt = `${z.code}. Klack. Die Tür schwingt auf: ein Umschlag mit Reisegeld und ${name(B.safe)}.`; return; }
  r.v++;
  if (r.v >= 3) { r.s = 2; x.zurueck = Math.min(x.zurueck, jetzt(k) + 5); wirke({ ton: 'alarm', dauert: 1 }, k); k.zt = `${z.code}. Falsch. Der Safe piept, erst kurz, dann durchgehend. Das hört man bis zur Rezeption. In fünf Minuten steht hier jemand.`; } else { wirke({ ton: 'warn', dauert: 1 }, k); k.zt = `${z.code}. Falsch. Ein kurzes Piepen. Noch ${3 - r.v === 1 ? 'ein Versuch' : 'zwei Versuche'}, dann piept er richtig.`; }
}
const hatSpur = key => k => key === 'werk' || !!(r_(k).c & SPUR[key]);
// In jedem zweiten Zimmer steht das Bett quer vor der Balkontür (3104, 3112, 3116 …): Zu Fuß kommt man dort weder hinein noch hinaus. Deshalb geht es an beiden Enden über eine Wahl
const sued = k => !!D(k) && !!ortDaten(raumVon(D(k).nr))?.tags.includes('sued');
const HINEIN = { text: 'Durch die Balkontür ins Zimmer', wirkung: k => wirke({ versetze: { ort: raumVon(D(k).nr), platz: 'bett' }, sagt: 'Die Balkontür ist nur angelehnt. Drin.' }, k) };
const HINAUS = { text: 'Auf den Balkon hinaus', wenn: sued, wirkung: k => { const nr = D(k).nr; wirke({ versetze: { karte: `wing-${fluegel(nr)}000`, at: [ortDaten(raumVon(nr)).rect[0] + 2, 24], fest: true }, sagt: 'Die Balkontür klemmt kurz. Draußen: ein Geländer, ein Handtuch, unten ein Busch.' }, k); } };
const drin = [
  innen('bett', 'bett', 'Bett und Nachttisch', 'bett', 'bett', k => { sehe('pass')(k); const B = B_(k); return `${B.bett} Auf dem Nachttisch liegt ein Pass, aufgeschlagen: geboren am ${B.zahlen.pass.text} ${r_(k).g & BIT.heikel ? '' : HEIKEL[B.heikel] || ''} ${rest(k)}`; }, [
    nehmen(BIT.heikel, k => B_(k).heikel, 'Eingesteckt. So etwas fehlt, sobald jemand zur Tür hereinkommt.'),
    { text: 'Diebesgut unters Kopfkissen schieben', wenn: k => !r_(k).u && beute(k).length > 0, weiter: 'unter' },
    { text: 'Hildegard macht das Bett', wenn: [{ team: 'hildegard' }, { einmal: E('bett') }], wirkung: [{ wirkung: { einmal: E('bett'), dauert: 4, laune: 3 } }, { wirkung: k => wirke({ merkeBei: { [B_(k).fig]: { bett: k.l.tag } } }, k) }], sagt: 'Hildegard zieht das Laken glatt und klopft die Kissen auf. „So geht man nicht aus dem Haus.“ Jetzt sieht jeder, dass jemand hier war. Jemand Ordentliches.' },
    { text: 'Viktor legt sich kurz hin', wenn: [{ team: 'viktor' }, { einmal: E('liegen') }], wirkung: { einmal: E('liegen'), dauert: 12, erholung: 8 }, sagt: 'Viktor liegt. „Ich prüfe nur die Matratze. Das ist Verbraucherschutz.“ Zwölf Minuten später ist sie geprüft.' },
    HINAUS],
    { dazu: [{ id: 'unter', nur: true, sagt: 'Was soll man hier finden?', wahl: [...unter, { text: 'Doch nicht' }] }] }),
  innen('schrank', 'safe', 'Schrank und Safe', 'safe', 'schrank', k => { sehe('trikot')(k); const B = B_(k), r = r_(k); return `${B.schrank} Dazwischen hängt ${B.hemd}: ${B.zahlen.trikot.text}. Unten steht der Safe${r.s === 1 ? ', offen und leer' : r.s === 2 ? '. Er piept beleidigt vor sich hin' : ''}. ${rest(k)}`; }, [
    nehmen(BIT.s0, k => B_(k).sachen[0], 'Eingesteckt. Jetzt ist es Diebesgut.'),
    { text: 'Den Safe versuchen', wenn: k => r_(k).s === 0, zeige: 'immer', sperre: 'Der Safe ist für heute erledigt.', weiter: 'safe' },
    { text: 'Micha schaut sich die Tasten an', wenn: [{ team: 'micha' }, k => r_(k).s === 0], wirkung: { dauert: 3 }, sagt: k => `Micha hält das Handy schräg an das Tastenfeld. „Abgegriffen: ${[...new Set(B_(k).code)].sort().join(', ')}. Der Rest ist wie neu.“` }],
    { dazu: [{ id: 'safe', nur: true, sagt: k => `${B_(k).denkt} Vier Stellen. ${r_(k).v ? `Noch ${3 - r_(k).v}, dann piept er.` : 'Drei Versuche, dann piept er.'} Zur Wahl steht, was du in diesem Zimmer an Zahlen gesehen hast.`,
      wahl: [...['pass', 'foto', 'trikot', 'spiegel', 'werk'].map(key => ({ text: k => `${B_(k).zahlen[key].code}: ${SPUR_NAME[key]}`, wenn: hatSpur(key), wirkung: k => tippe(k, key), sagt: k => k.zt })), { text: 'Lassen' }] }] }),
  innen('bord', 'minibar', 'Sideboard und Minibar', 'lupe', null, k => { sehe('foto')(k); const B = B_(k); return `${B.bord} Daneben ein gerahmtes Foto. Hinten steht mit Kugelschreiber: „${B.zahlen.foto.text}, unser Tag“. ${rest(k)}`; }, [
    nehmen(BIT.s1, k => B_(k).sachen[1], 'Eingesteckt. Jetzt ist es Diebesgut.'),
    { text: 'Die Minibar leeren', wenn: k => !(r_(k).g & BIT.bar), wirkung: k => { r_(k).g |= BIT.bar; wirke({ gib: { dosenbier: 2 }, dauert: 2, tat: { was: `Minibar in Zimmer ${D(k).nr} geleert`, schwere: 5, zeuge: false } }, k); }, sagt: 'Zwei Dosen. Die Rechnung geht aufs Zimmer. Auf dieses.' },
    { text: 'Christian rechnet die Minibar um', wenn: [{ team: 'christian' }, { einmal: E('umrechnen') }], wirkung: { einmal: E('umrechnen'), satt: 4, dauert: 2 }, sagt: k => `Christian: „Ein Wasser für sechs Euro. Das sind ${6 * satsJeEuro(k)} Sats. Für Wasser. Ich nehme nichts, aus Protest.“ Er nimmt die Erdnüsse.` },
    { text: 'Ramona schätzt, was hier etwas wert ist', wenn: { team: 'ramona' }, wirkung: { dauert: 2 }, sagt: k => { const B = B_(k); return `Ramona, ohne etwas anzufassen: „${[...B.sachen, B.heikel].map(d => `${name(d)} ${REG.dinge.get(d)?.hehler ?? '?'}`).join(', ')}. Im Safe mehr. ${name(B.heikel)} würde ich liegen lassen, das vermisst man in der ersten Minute.“`; } }]),
  innen('bad', 'dusche', 'Bad', 'tropfen', 'dusche', k => { sehe('spiegel')(k); const B = B_(k); return `${B.bad} Am Spiegel klebt ein Zettel: „Wecker ${B.zahlen.spiegel.text}!“ ${rest(k)}`; }, [
    { ...nehmen(BIT.foehn, () => E('foehn'), 'Eingesteckt. Er ist noch warm.'), wenn: k => !(r_(k).g & BIT.foehn) && !B_(k).sachen.includes(E('foehn')) }]),
];
// Balkone der Südzimmer: je eine Stelle draußen am Geländer (eine Zeile unter der Stelle des Pakets fahrt)
const balkone = ZIMMER.filter(nr => ortDaten(raumVon(nr))?.tags.includes('sued')).map(nr => ({ id: E(`balkon-${nr}`), karte: `wing-${fluegel(nr)}000`, at: [ortDaten(raumVon(nr)).rect[0] + 2, 25], name: `Balkon ${nr}`, zeichen: 'hand', klein: true, ohneMerk: true, jagd: true, wenn: k => D(k)?.nr === nr,
  rede: [{ ...WARTET, wenn: k => !!D(k)?.da }, { wenn: kommen, sagt: 'Drinnen piept eine Karte an der Tür. Jetzt.', wahl: [versteck('balkon'), { text: 'Über das Geländer hinunter', wirkung: klettere }] },
    { sagt: k => `Der Balkon von ${nr}. Über dem Geländer hängt ein Handtuch, die Zimmernummer mit Filzstift. Unten ein Busch. ${rest(k)}`, wahl: [HINEIN, versteck('balkon'), { text: 'Über das Geländer hinunter', wirkung: klettere }, WEITER] }] }));

// ---------- Jede Urlaubsminute: Sie kommen zurück ----------
export function minute(k) {
  const p = P(k), x = p.drin; if (!x) return;
  const B = bewohner(x.nr), t = jetzt(k);
  if (!k.orte.has(B.raum)) { const e = ende(k); return void sag(k, e.neu ? `Draußen. ${B.name} merkt es, sobald das Zimmer wieder bewohnt ist.` : 'Draußen. Es fehlt nichts.'); }
  if (k.jagd) return;
  if (x.da) { // im Versteck: Wer sich von der Stelle rührt, steht im Zimmer
    const s = stehe(k);
    if (!x.v || (s && x.px != null && Math.hypot(s[0] - x.px, s[1] - x.py) > 1.7)) return void ertappt(k, B, x.v ? 'Du kommst aus dem Versteck. Sie sind noch da.' : 'Mitten im Zimmer steht ihr euch gegenüber.');
    if (x.bleibt && t >= x.bleibt) gehen(k, B, x);
    return;
  }
  if (!x.frueh && x.wie !== 'alarm' && k.l.wetter?.regen && x.zurueck - t > 8) { x.frueh = 2; x.zurueck = t + 4 + x.nr % 4; sag(k, 'Regen an der Scheibe. Am Pool packen jetzt alle zusammen.'); }
  if (x.wie === 'alarm' && !k.l.ereignisse.includes(ALARM) && x.zurueck - t > 6) { x.zurueck = t + 6; sag(k, 'Der Alarm ist aus. Im Treppenhaus kommen sie zurück.'); }
  if (!x.hoert && t >= x.zurueck - 3) { x.hoert = 1; wirke({ ton: 'step', sagt: x.frueh === 1 ? `Stimmen im Flur. ${B.name}: früher zurück, etwas vergessen. Verstecken oder raus.` : `Stimmen im Flur. ${B.name}: gleich an der Tür. Verstecken oder raus.` }, k); }
  if (t < x.zurueck) return;
  x.da = 1; x.hoert = 1;
  if (!x.v) return void ertappt(k, B, `Die Tür geht auf. ${B.name}: in der Tür. Du: mitten im Zimmer.`);
  const V = VERSTECK[x.v];
  if (k.rng() < V.p(k)) return void ertappt(k, B, txt(V.schlecht, k));
  // wie lange sie bleiben: nach Plan bis zum nächsten Aufbruch; wer nur etwas holt, vier Minuten; wer wegen Regen oder Safe-Alarm außer der Reihe kommt, eine Weile
  x.bleibt = x.frueh === 1 ? t + 4 : (() => { const heim = daheim(B, k), w = wechsel(B, k); return heim ? (w != null ? absMin(k, w) : 0) : t + (x.frueh === 2 ? 25 : 12); })();
  const s = stehe(k); if (s && x.px == null) { x.px = s[0]; x.py = s[1]; }
  wirke({ sagt: txt(V.gut, k), tun: { rede: { id: E('wartet'), name: `Zimmer ${x.nr}`, ohneMerk: true, rede: [WARTET, { sagt: 'Still.' }] } } }, k);
}

// ---------- Putzwagen: Putzplan, Lesegerät, Zeitung ----------
function plan(k, w) {
  const nrn = ZIMMER.filter(n => fluegel(n) === w); lerne(k, ...nrn);
  k.zt = `Putzplan Flügel ${w}000. ${nrn.map(n => { const B = bewohner(n), da = daheim(B, k), x = wechsel(B, k); return `${n} ${B.name} (${da ? 'da' : 'weg'}${x ? ` bis ${hhmm(x)}` : ''})`; }).join(' · ')}. Renoviert wird der Rest.`;
}
// Die fremde Karte in der Tasche: geliehen (finger.js, p.karte steht) oder gefunden (Paket tauchen: vom Meeresgrund, ohne p.karte). Eine gefundene gehört zu einem
// bestimmten Zimmer. Welches, steht fest, sobald man sie zum ersten Mal ansieht oder benutzt; von da an gilt für sie alles wie für eine geliehene
// (klonen, zurücklegen beim Bewohner, abgeben, nach einer Dreiviertelstunde vermisst)
export function fremdkarte(k) {
  const p = P(k);
  if (!(hat(k.s, FREMDKARTE) > 0)) return null;
  if (!p.karte) { const nr = ZIMMER[Math.floor(rnd(k.l.tag, 91) * ZIMMER.length)]; p.karte = { nr, bis: jetzt(k) + 45, fig: BELEGUNG[nr] }; lerne(k, nr); }
  return p.karte;
}
export function klone(k) { const p = P(k), c = fremdkarte(k); if (!c) return; p.klon[c.nr] = k.l.tag + 2; const keys = Object.keys(p.klon); if (keys.length > 8) delete p.klon[keys[0]]; wirke({ gib: { [KLON]: 1 }, zaehle: E('geklont'), tat: { was: 'Zimmerkarte geklont', schwere: 8, r: 4 } }, k); }
const KLONEN = { kunst: 'technik', basis: 0.6, zustand: { betrunken: -0.2, voll: -0.4 } };
const wagen = [2, 3, 4, 5, 6, 7, 8, 9].map(w => ({ id: E(`wagen-${w}000`), ort: `wing-${w}000.flur`, platz: 'geraet', was: 'putzwagen', name: 'Putzplan und Lesegerät', bild: 'ibiza-welt/einbruch/putzplan', ohneMerk: true, rede: [
  { sagt: k => `Der Putzwagen vom Flügel ${w}000. Am Griff hängt der Putzplan: wer wo wohnt und wann man nicht stören soll. In der Halterung klemmt das Lesegerät für die Karten.${(P(k).alarm[w] ?? -1e9) >= k.l.tag ? ' Heute steht ein zweiter Wagen daneben. Es wird kontrolliert.' : ''}`, wahl: [
    { text: 'Den Putzplan lesen', wirkung: [{ wirkung: { dauert: 3, flag: LOS } }, { wirkung: k => plan(k, w) }], sagt: k => k.zt },
    { text: 'Die geliehene Karte klonen', wenn: { hat: FREMDKARTE }, zeige: 'immer', sperre: 'Dafür brauchst du die Karte eines Gastes. Sie liegt neben ihm, wo er gerade sitzt oder liegt: ansprechen und leihen.', chance: KLONEN, dauert: 3,
      gut: { wirkung: klone, sagt: k => `Das Gerät summt. Ein Rohling aus dem Wagen, und es gibt zwei Karten für Zimmer ${fremdkarte(k).nr}. Die echte gehört zurück, bevor sie fehlt.` },
      schlecht: { sagt: 'Das Gerät piept dreimal. Auf der Anzeige steht: „FEHLER, Karte 3102 nicht berechtigt“. Das ist deine Nummer.', wirkung: { tat: { was: 'Am Lesegerät der Putzkolonne gespielt', schwere: 8, r: 6 }, laune: -1 } } },
    { text: 'Die Zeitung von gestern mitnehmen', wenn: { nicht: { hat: E('zeitung') } }, wirkung: { gib: { [E('zeitung')]: 1 }, flag: LOS }, sagt: 'Über den Arm gelegt verdeckt sie eine Hand. In der Tasche benutzt: ein Griff in die Tasche dessen, der am nächsten steht und gerade nicht hersieht.' },
    { text: 'Weitergehen' }] }] }));

export default {
  orte: Object.fromEntries(ZIMMER.map(nr => [raumVon(nr), { einlass: EINLASS }])), // je Zimmer, nicht an 'kind:zimmer': Dort steht die Regel des Pakets gegner, und dessen Test zählt sie
  punkte: [...[2, 3, 4, 5, 6, 7, 8, 9].map(w => ({ id: E(`schloss-${w}000`), ort: `wing-${w}000.flur`, platz: 'zimmertuer', jede: true, name: 'Türschloss', ohneZeichen: true, klein: true, ohneMerk: true, wenn: fremd, rede: TUER })), ...drin, ...balkone, ...wagen],
  zustaende: { [E('drin')]: { name: 'In fremdem Zimmer', art: 'schlecht', erklaert: 'Du bist in einem Zimmer, das nicht deins ist. Bett, Schrank, Sideboard, Bad und Balkon antippen. Wenn Schritte kommen: verstecken oder raus.' } },
  daten: { zustand: [E('drin'), 'versteckt'], KLONEN },
  on: { ort: betreten },
};
