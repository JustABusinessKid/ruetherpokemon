// Ibiza-Welt, Paket „zimmer“, Punkt 11: das eigene Zimmer ('@zimmer' = wing-3000.zimmer-3102), Flure und Aufzüge.
// Bett (schlafen beendet den Tag), Schrank, Minibar, Safe mit Zahlencode, Balkon, Bad, Fernseher, Türschild, Zimmerservice. Das Zimmer
// verändert sich: Ordnung, Minibar, frische Handtücher und das Handtuch-Tier hängen daran, ob die Putzkolonne durch war und was auf dem
// Kopfkissen lag. Auf den Fluren: fremde Türen bleiben zu, hinter manchen hört man etwas (Sammlung Flurfunk).
import { WT, minuten, wirke, nimm, hat, lege, rnd, hashStr, stellen, aktivVon, traeger, rufname, ziele, leibVon } from '../kern.js';
import { P, m, zahl, setze, sag, imZimmer, sats, ordnung, ordnungVon, garnitur, merkeAn, umgezogenSind, nurEiner, lagere, hole, ding, kleider, mit, stempel } from './gemein.js';
import { TIER, tierFuer } from './tiere.js';
import { LAGERBAR, SAFE_DINGE, umkleiden } from './shops.js';
import { DUSCH_REDE, terminTakt } from './spa.js';
import { programm, wetterbericht, kurs } from './auskunft.js';
import { PFLEGE } from './stoff.js';
import { bucheNacht } from './schlaf.js';
import { nachtText } from '../nachts/nacht.js';
import { stelleWecker, WECKER } from '../nachts/geraedert.js';

const B = 'ibiza-welt/zimmer/';
const WINGS = [2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000];

// ---------- Die Putzkolonne ----------
// Sie kommt jeden Urlaubstag zwischen halb elf und zwölf (je Tag fest), außer das Schild hängt. Ist die Gruppe gerade im Zimmer, klopft sie
// und kommt eine Stunde später. Trinkgeld vom Kopfkissen wird Ruf; je nach Trinkgeld und Ruf ist das Zimmer danach mehr oder weniger gemacht.
export const putzZeit = tag => 630 + Math.floor(rnd(tag, 3102) * 90);
export function putze(k) {
  const tip = zahl(k, 'tip'), ruf = k.s.ruf.personal || 0, id = tierFuer(k);
  if (tip > 0) { wirke({ ruf: { personal: Math.min(5, tip / 100) }, zaehle: 'trinkgeld' }, k); setze(k, 'ohne-tip', null); } else setze(k, 'ohne-tip', zahl(k, 'ohne-tip') + 1);
  setze(k, 'ordnung', ruf <= -8 ? 55 : Math.min(100, 75 + Math.round(tip / 20) + Math.max(0, Math.min(10, ruf))));
  setze(k, 'tier', id); setze(k, 'tier-zorn', null); setze(k, 'dnd-war', null); setze(k, 'dnd-tage', null);
  setze(k, 'hupferl', tip >= 100 || ruf >= 10 ? 1 : null);
  setze(k, 'frotte', 1 + (tip >= 300 ? 1 : 0) + (zahl(k, 'tuch-balkon') ? 1 : 0)); setze(k, 'tuch-balkon', null); // das Handtuch vom Balkon liegt frisch gefaltet im Bad
  P(k).bar = {};
  setze(k, 'tip', null); setze(k, 'gemacht', 1);
  k.s.einmal['zimmer-putz'] = k.l.tag;
}
function putzTakt(k) {
  const L = k.l, um = putzZeit(L.tag);
  if (k.s.einmal['zimmer-putz'] === L.tag || L.min < um) return;
  if (m(k, 'dnd')) { k.s.einmal['zimmer-putz'] = L.tag; setze(k, 'dnd-war', 1); setze(k, 'dnd-tage', zahl(k, 'dnd-tage') + 1); return ordnung(k, -15); }
  if (imZimmer(k) && L.min < um + 60) { if (k.s.einmal['zimmer-klopf'] !== L.tag) { k.s.einmal['zimmer-klopf'] = L.tag; sag(k, 'Es klopft. „Housekeeping!“ Solange du im Zimmer bist, kommt die Putzkolonne nicht.'); } return; }
  putze(k);
  if (imZimmer(k)) { setze(k, 'gemacht', null); sag(k, `Die Putzkolonne putzt um dich herum. Auf dem Bett jetzt: ${TIER[m(k, 'tier')]?.name || 'ein gefaltetes Handtuch'}.`); }
}

// ---------- Schlafen und der Morgen danach ----------
function schlaf(k, bis = null) {
  const pegel = k.s.heute.max.pegel || 0, late = !!m(k, 'late');
  let um = late ? '10:00' : m(k, 'weckruf') || bis;
  if (!um && pegel >= 60) um = '09:15';
  wirke({ schlafe: { um: um || true, vorher: k => { // gebucht wird erst, wenn alle mitkommen
    if (um === '09:15') setze(k, 'verschlafen', 1);
    setze(k, 'bett', 1); P(k).tag = k.l.tag; bucheNacht(k, 'bett');
    wirke({ tagebuch: late ? 'Ins Bett. Morgen wird ausgeschlafen.' : um === '09:15' ? 'Ins Bett gefallen. Ohne Weckruf.' : 'Ins eigene Bett.' }, k);
  } } }, k);
}
function neuerTag(k) {
  const s = k.s, p = P(k), direkt = p.tag === k.l.tag - 1;
  p.tag = k.l.tag;
  if (m(k, 'upgrade') && m(k, 'upgrade') < k.l.tag) { setze(k, 'upgrade', null); if (s.band === 'gold') { s.band = 'blau'; sag(k, 'Das Upgrade galt bis Mitternacht. Das Bändchen ist wieder blau.'); } }
  for (const kreis of ['kraemer', 'familie']) if (zahl(k, `post-${kreis}`)) { // abgegebene Postkarten kommen am nächsten Urlaubstag an
    wirke({ ruf: { [kreis]: 2 * zahl(k, `post-${kreis}`) }, laune: 3, tagebuch: kreis === 'kraemer' ? 'Die Postkarte ist angekommen. Krämers haben sie an die Kasse der Apotheke gehängt.' : 'Die Postkarte ist angekommen. Sie hängt jetzt am Kühlschrank auf der Schanze.' }, k);
    setze(k, `post-${kreis}`, null);
  }
  if (zahl(k, 'rechnung') >= 3000) wirke({ ruf: { personal: -1 }, tagebuch: `Unter der Tür liegt ein Umschlag: Zimmerrechnung, ${zahl(k, 'rechnung')} Sats. Unterstrichen.` }, k);
  if (!m(k, 'bett')) return;
  setze(k, 'bett', null);
  if (direkt) {
    const o = ordnungVon(k), text = [];
    let plus = 10;
    if (o >= 75) plus += 5; else if (o < 30) { plus -= 10; text.push('Im Chaos schläft es sich schlecht.'); }
    if (m(k, 'kissen')) { plus += 8; text.push('Das dritte Kissen war eine gute Idee.'); }
    if (m(k, 'late')) { plus += 15; text.push('Ausgeschlafen bis zehn. Das Frühstück ist fast vorbei.'); }
    else if (m(k, 'verschlafen')) text.push('Verschlafen. Kein Weckruf, zu viel Pegel.');
    else if (m(k, 'weckruf')) text.push(`Der Weckruf. Es ist ${m(k, 'weckruf')}.`);
    if (m(k, 'ruhe')) text.push('Nebenan war es still. Der Brief der Rezeption hat gewirkt.');
    else if (rnd(k.l.tag, 3104) < (WT[k.l.wt] === 'so' ? 0.5 : 0.3)) { // nebenan wurde gefeiert
      if (hat(s, 'zimmer-ohrstoepsel')) text.push('Nebenan wurde gesungen. Mit Ohrstöpseln ein Gerücht.');
      else { plus -= 12; setze(k, 'laerm', k.l.tag); text.push('Nebenan wurde bis vier gesungen. Die Rezeption sollte das wissen.'); }
    }
    wirke({ erholung: plus, kater: -6, tagebuch: text.join(' ') || 'Im eigenen Bett geschlafen.' }, k);
    sag(k, text.join(' '));
  }
  for (const key of ['late', 'verschlafen', 'kissen', 'ruhe']) setze(k, key, null);
  ordnung(k, -18);
}
// Wer mit Pegel unterwegs ist, verliert beim Wechsel der Tagesphase gern die Zimmerkarte (je Urlaubstag und Phase fest; die Hülle aus dem Laden schützt)
function kartenPech(k) {
  const s = k.s, a = aktivVon(s), p = a.includes('voll') ? 0.3 : a.includes('betrunken') ? 0.12 : 0;
  if (!p || !hat(s, 'zimmerkarte') || hat(s, 'zimmer-kartenhuelle') || imZimmer(k) || rnd(k.l.tag, hashStr(k.l.phase), 31) >= p) return;
  verliereKarte(k);
}
export function verliereKarte(k) {
  if (!nimm(k.s, 'zimmerkarte', 1)) return;
  setze(k, 'karte-weg', stempel(k)); // das Fundbüro braucht eine Weile (rezeption.js)
  wirke({ zaehle: 'zimmer-karte-weg', tagebuch: 'Irgendwo ist die Zimmerkarte geblieben.' }, k);
  sag(k, 'Irgendetwas fehlt in der Tasche.');
}
// Filmriss (Pegel über 92): Am Abend wurde eine Runde geschmissen. Was im Safe lag, liegt noch da.
function filmriss(k) {
  const weg = Math.min(1000, Math.round(sats(k) * 0.1 / 50) * 50);
  if (weg >= 50) { k.env.sats.take(weg); wirke({ ruf: { englaender: 2 }, tagebuch: `Gestern Abend eine Runde für alle geschmissen: ${weg} Sats. Was im Safe lag, liegt noch da.` }, k); }
  const id = SAFE_DINGE.find(d => hat(k.s, d) > traeger(k.s, d).length);
  if (id && rnd(k.l.tag, 92) < 0.5) { nimm(k.s, id, 1); wirke({ tagebuch: `${ding(id).name} verschenkt. An wen, weiß keiner mehr. Im Safe wäre das nicht passiert.` }, k); }
}
// Oberteil oder Hose woanders gewechselt als im Zimmer, in einer Umkleide oder im Laden: Das hat jemand gesehen (die Rezeption erwähnt es)
function umgezogen(k) {
  const wer = umgezogenSind(k);
  merkeAn(k);
  if (!wer.length || imZimmer(k) || umkleiden.some(o => k.orte.has(o)) || !k.orte.size) return;
  wirke({ laune: -1, tagebuch: k.s.heute.n['zimmer-oeffentlich'] ? '' : 'Mitten im Gang umgezogen. Es gab Zuschauer.', zaehle: 'zimmer-oeffentlich' }, k); // ins Tagebuch nur einmal am Tag
  sag(k, `${wer.length < (k.alle || k.team).length ? `${wer.map(rufname).join(' und ')}: ` : ''}Umgezogen, wo alle zuschauen. Im Zimmer oder in der Umkleide geht das ohne Publikum.`);
}
// Geduscht hat nur, wer dabei war: Kommt Viktor erst nach der Dusche ins Team, zählt sie für ihn nicht
const duschFrage = k => { if (mit(k, 'viktor') && m(k, 'ohne-viktor')) { delete k.s.zust['zimmer-geduscht']; setze(k, 'ohne-viktor', null); } };
function balkonSturm(k) {
  if (!zahl(k, 'tuch-balkon') || !(k.l.wetter.regen || k.l.wetter.flut || k.l.wind.st > 1) || k.s.einmal['zimmer-sturm'] === k.l.tag) return;
  k.s.einmal['zimmer-sturm'] = k.l.tag;
  if (rnd(k.l.tag, 77) < 0.7) { setze(k, 'tuch-balkon', null); setze(k, 'tuch-unten', 1); wirke({ tagebuch: 'Der Wind hat das Handtuch vom Balkon geholt.' }, k); if (imZimmer(k)) sag(k, 'Das Handtuch fliegt vom Balkon. Es landet im Beet vor dem Flügel.'); }
}
export const on = {
  tag: neuerTag,
  minute(k) { duschFrage(k); putzTakt(k); terminTakt(k); balkonSturm(k); umgezogen(k); },
  phase: kartenPech,
  ort(k, ort) {
    duschFrage(k);
    if (!imZimmer(k) && !k.da?.(k.s.flags.zimmer)) setze(k, 'drin', null);
    if (ort !== k.s.flags.zimmer) return;
    if (hat(k.s, 'zimmerkarte')) setze(k, 'drin', 1); // wer drin ist, darf sich drin bewegen, auch wenn die Karte danach im Safe liegt
    if (m(k, 'gemacht')) { setze(k, 'gemacht', null); sag(k, `Das Zimmer ist gemacht. Auf dem Bett: ${TIER[m(k, 'tier')]?.name || 'ein gefaltetes Handtuch. Kein Tier'}.`); }
    else if (ordnungVon(k) < 30 && k.s.einmal['zimmer-chaos'] !== k.l.tag) { k.s.einmal['zimmer-chaos'] = k.l.tag; sag(k, 'Das Zimmer sieht aus wie Michas Laden nach dem Sale.'); }
  },
};
export const nacht = [{ wenn: { max: { pegel: 92 } }, wirkung: filmriss }];
export const umwelt = [{ wenn: { ort: '@zimmer' }, wirkt: { erholung: 4, sonne: -3 } }];
export const erstes = { flag: { 'zimmer-tier': 'schwan', 'zimmer-ordnung': 95, 'zimmer-frotte': 1, 'zimmer-gemacht': 1 } };
export const zustaende = {
  'zimmer-chaos': { name: 'Zimmerchaos', art: 'schlecht', wenn: k => imZimmer(k) && ordnungVon(k) < 30, wirkt: { laune: -4, erholung: -3 }, sprueche: { hildegard: ['Wie sieht es denn hier aus!'], micha: ['Das ist kein Chaos. Das ist ein System.'], christian: ['Ordnung ist eine Assetklasse. Wir sind unterinvestiert.'] } },
  'zimmer-daheim': { name: 'Frisch gemachtes Zimmer', art: 'gut', wenn: k => imZimmer(k) && ordnungVon(k) >= 75, wirkt: { erholung: 5, laune: 2 }, sprueche: { hildegard: ['So ein Bett machen die mir zu Hause nicht.'], ramona: ['Im Schrank ist noch Platz. Noch.'] } },
  'zimmer-gebuegelt': { name: 'Gebügelt', art: 'gut', warte: 0.92, sprueche: { viktor: ['Mit Bügelfalte. Wie vor der Börse.'] } },
};

// ---------- Bett ----------
const bettText = k => {
  const o = ordnungVon(k), tier = TIER[m(k, 'tier')], tip = zahl(k, 'tip');
  return `${o >= 75 ? 'Dein Bett. Gemacht, mit Kante.' : o >= 30 ? 'Dein Bett. Benutzt, aber erkennbar.' : 'Dein Bett. Irgendwo unter den Sachen.'}${tier ? ` Am Kopfende: ${tier.name}.` : ''}${m(k, 'hupferl') ? ' Auf dem Kissen liegt ein Schokotaler.' : ''}${tip ? ` Auf dem Kissen liegen ${tip} Sats für die Putzkolonne.` : ''}${m(k, 'dnd') ? ' An der Tür hängt das Schild.' : ''}`;
};
// ---------- Schrank ----------
const schrankText = k => { const f = P(k).schrank, n = Object.entries(f); return n.length ? `Im Schrank: ${n.map(([id, x]) => `${ding(id)?.name || id}${x > 1 ? ` ×${x}` : ''}`).join(', ')}.` : 'Der Schrank. Sechs Bügel, fünf davon festgeschraubt. Leer.'; };
const anziehen = (tags, weg, leer, nur) => k => { const an = garnitur(k, tags, weg, nur); ordnung(k, -2); if (an.length && weg.length) wirke({ dauert: 5 }, k); k.zt = an.length ? `Angezogen: ${an.join(', ')}.` : leer; };
const GARNITUREN = [
  { text: 'Für den Abend anziehen', wirkung: anziehen(['schick', 'lange-hose'], ['oben', 'beine', 'fuss'], 'Nichts Schickes im Haus. Der Laden in der Lobby hilft.'), sagt: k => k.zt },
  { text: 'Ganz in Weiß', wenn: k => kleider(k).some(id => ding(id).tags?.includes('weiss')), wirkung: anziehen(['weiss'], ['oben', 'beine'], 'Nichts Weißes da.'), sagt: k => k.zt },
  { text: 'Badesachen anziehen', wirkung: anziehen(['badesachen'], ['oben', 'beine', 'fuss'], 'Keine Badesachen. Alles ausgezogen, Handtuch um die Hüfte.', ['oben', 'beine', 'fuss']), sagt: k => k.zt },
  { text: 'Für die Sonne: Hut und Brille', wirkung: anziehen(['sonnenschutz', 'sonnenbrille'], [], 'Weder Hut noch Brille. Die Sonne freut sich.'), sagt: k => k.zt },
  { text: 'Alles ausziehen und aufhängen', wenn: k => ziele(k).some(p => Object.keys(leibVon(k.s, p).an).some(pl => pl !== 'hand')), dauert: 3, wirkung: k => { wirke({ lege: ['kopf', 'augen', 'oben', 'beine', 'fuss'] }, k); merkeAn(k); }, sagt: 'Alles hängt. Du stehst da wie am ersten Tag.' },
];
const EINER = nurEiner(GARNITUREN, 'steht vor dem Spiegel. Und jetzt?');
// ---------- Safe ----------
const CODES = ['1234', '2019', '0070', '4711', '0815', '3102'];
const tanzt = (k, c) => (aktivVon(k.s).some(z => z === 'betrunken' || z === 'voll') ? [...c].sort((a, b) => rnd(k.l.tag, hashStr(c), a.charCodeAt(0) * 7 + b.charCodeAt(0)) - 0.5).join('') : c);
const safeInhalt = k => { const d = Object.entries(P(k).safe); return `Im Safe: ${zahl(k, 'safe')} Sats${d.length ? `, dazu ${d.map(([id, n]) => `${ding(id)?.name || id}${n > 1 ? ` ×${n}` : ''}`).join(', ')}` : ''}.`; };
const falsch = k => { const n = zahl(k, 'safe-fehl') + 1; setze(k, 'safe-fehl', n); if (n >= 3) { setze(k, 'safe-zu', 1); setze(k, 'safe-fehl', null); } k.zt = n >= 3 ? 'Dreimal falsch. Der Safe piept lange und sperrt. Die Haustechnik kommt über die Rezeption.' : `Falsch. Der Safe piept. Noch ${3 - n} ${n === 2 ? 'Versuch' : 'Versuche'}.`; };
// ---------- Flure: was man hinter den Türen hört ----------
const FUNK = [
  ['foehn', 'Der Föhn', 'Ein Föhn. Seit einer Stunde.'], ['bingo', 'Die Bingo-Probe', 'Jemand übt Bingo-Zahlen auf Englisch. „Two little ducks.“'], ['schnarchen', 'Der Schnarcher', 'Schnarchen. Die Tür vibriert mit.'],
  ['klima', 'Der Klimastreit', 'Ein Streit über die Klimaanlage. Es steht 18 gegen 24 Grad.'], ['konsole', 'Die Konsole', 'Der Startton einer PS3. Danach ein Lüfter wie ein Föhn.'], ['koffer', 'Der Koffer', 'Ein Koffer geht nicht zu. Jemand sitzt drauf und flucht leise.'],
  ['chor', 'Der Chor', 'Drei Männer singen ein Fußballlied. Zwei kennen den Text.'], ['kurs', 'Der Anruf', 'Jemand telefoniert laut: „Der Kurs! Was macht der Kurs?“'], ['sender', 'Die Verkaufssendung', 'Der Fernseher, sehr laut: eine Verkaufssendung für Ferienwohnrechte.'],
  ['dusche', 'Der Sänger', 'Die Dusche läuft. Jemand singt dazu, falsch und glücklich.'], ['tueten', 'Die Tüten', 'Tüten rascheln. Sehr viele Tüten. Dann: „Das gab es auch in Pink.“'], ['broetchen', 'Die Zählung', 'Jemand zählt Brötchen. Bei zwölf fängt die Stimme wieder von vorn an.'],
].map(([id, name, text]) => ({ id, eid: `zimmer-f-${id}`, name, text }));
const tuerNr = k => stellen(k.f.ort, 'zimmertuer')[k.f.nr]?.[2];
const eigene = k => `${String(k.f.ort).split('.')[0]}.zimmer-${tuerNr(k)}` === k.s.flags.zimmer;
const PHASE_NR = { frueh: 0, fruehstueck: 1, pool: 2, mittag: 3, siesta: 4, nachmittag: 5, abendessen: 6, show: 7, nacht: 8, tief: 8 };
const hoert = k => { const h = hashStr(`${k.f.ort}${k.f.nr}`) % 9973, ph = PHASE_NR[k.l.phase] || 0; return rnd(h, k.l.tag, ph) < 0.5 ? Math.floor(rnd(h, k.l.tag, 50 + ph) * FUNK.length) : -1; };
const klopfKey = k => `zimmer-klopf:${k.f.id}`;
const KLOPFEN = [
  { text: 'Klopfen', wenn: [k => k.s.einmal[klopfKey(k)] !== k.l.tag, { zeit: ['05:30', '21:30'] }], chance: { basis: 0.45, hat: { dosenbier: 0.15 }, traegt: { kittel: 0.3 } }, wirkung: k => { k.s.einmal[klopfKey(k)] = k.l.tag; },
    gut: { sagt: 'Die Tür geht einen Spalt auf. Eine Hand reicht etwas heraus. Die Tür geht wieder zu.', wirkung: { laune: 3, zufall: [{ p: 0.45, wirkung: { gib: { dosenbier: 1 } } }, { p: 0.35, wirkung: { gib: { 'zimmer-seife': 1 } } }, { p: 0.2, wirkung: { gib: { 'zimmer-linsen': 1 } } }] } },
    schlecht: { sagt: '„Do not disturb!“ Die Tür bleibt zu.', wirkung: { laune: -1 } } },
  { text: 'Klopfen', wenn: [k => k.s.einmal[klopfKey(k)] !== k.l.tag, { zeit: ['21:30', '05:00'] }], wirkung: [{ wirkung: { ruf: { personal: -1 }, laune: -2 } }, { wirkung: k => { k.s.einmal[klopfKey(k)] = k.l.tag; } }], sagt: 'Drinnen geht Licht an. Jemand ruft die Rezeption an. Wegen dir.' },
  { text: 'Weitergehen' }];
const SCHILD = [
  { text: 'Schild „Bitte nicht stören“ hinhängen', wenn: { nicht: { flag: 'zimmer-dnd' } }, wirkung: { flag: 'zimmer-dnd' }, sagt: 'Das Schild hängt. Heute kommt niemand: kein Klopfen, kein Putzen, kein Handtuch-Tier.' },
  { text: 'Schild abnehmen', wenn: { flag: 'zimmer-dnd' }, wirkung: { flagWeg: 'zimmer-dnd' }, sagt: 'Das Schild ist ab. Die Putzkolonne darf wieder.' }];
const TUER_REDE = [
  { wenn: eigene, sagt: k => `Zimmer ${tuerNr(k)}. Deins.${m(k, 'dnd') ? ' Am Griff hängt „Bitte nicht stören“.' : ''}${hat(k.s, 'zimmerkarte') ? '' : ' Ohne Karte geht hier nichts auf. Die Rezeption macht eine neue.'}`, wahl: [...SCHILD, { text: 'Weiter' }] },
  ...FUNK.map((T, i) => ({ wenn: k => hoert(k) === i, sagt: k => `Zimmer ${tuerNr(k)}. ${T.text}`, wirkung: { sammle: { 'zimmer-flurfunk': T.eid } }, wahl: KLOPFEN })),
  { sagt: k => `Zimmer ${tuerNr(k)}. Still. ${stellen(k.f.ort, 'zimmertuer')[k.f.nr]?.[3] ? 'Unter der Tür ist es dunkel.' : 'Am Griff hängt ein Zettel: wird renoviert.'}`, wahl: [{ text: 'Weitergehen' }] }];
const fahr = (text, ziel, x = {}) => ({ sagt: text, wirkung: { versetze: ziel, ton: 'bells', dauert: 2, ...x } });
const DEIN = { ort: 'wing-3000.flur', platz: 'aufzug' };
const AUFZUG = [
  { wenn: { ereignis: 'weltlauf-stromausfall' }, sagt: 'Der Aufzug steht. Stromausfall. Von innen klopft jemand, ganz ruhig, im Takt.', wirkung: { laune: -1 } },
  { sagt: 'Der Aufzug. Vier Knöpfe, drei davon leuchten.', wahl: [
    { text: 'Flügel 3000 (dein Flur)', wenn: { nicht: { raum: 'wing-3000' }, ohne: ['betrunken', 'voll'] }, ...fahr('Pling. Flügel 3000. Der Teppich riecht nach Zitrone.', DEIN) },
    { text: 'Flügel 3000 (dein Flur)', wenn: { nicht: { raum: 'wing-3000' }, zustand: ['betrunken', 'voll'] }, chance: { basis: 0.5, zustand: { voll: -0.3 } },
      gut: fahr('Pling. Flügel 3000. Beim zweiten Versuch den richtigen Knopf getroffen.', DEIN), schlecht: fahr('Pling. Die Teppiche sehen alle gleich aus. Das hier ist Flügel 5000.', { ort: 'wing-5000.flur', platz: 'aufzug' }, { zaehle: 'zimmer-verfahren', tagebuch: 'Im falschen Flügel ausgestiegen. Die Türen sehen alle gleich aus.' }) },
    { text: 'Lobby', wenn: { nicht: { raum: 'lobby-palace' } }, ...fahr('Pling. Lobby.', { ort: 'lobby-palace.rezeption', platz: 'aufzug' }) },
    { text: 'Rezeption White Island', wenn: { nicht: { raum: 'savina' } }, ...fahr('Pling. White Island. Dieser Aufzug fährt auch quer.', { ort: 'savina.rezeption', platz: 'aufzug' }) },
    { text: 'Irgendeinen Knopf drücken', wirkung: k => { const n = WINGS[Math.floor(k.rng() * WINGS.length)]; k.zt = `Pling. Flügel ${n}. Hier warst du noch nie. Oder doch.`; wirke({ versetze: { ort: `wing-${n}.flur`, platz: 'aufzug' }, ton: 'bells', dauert: 2 }, k); }, sagt: k => k.zt },
    { text: 'Doch die Treppe' }] }];
const WAGEN = [{ sagt: 'Der Putzwagen. Handtücher, Fläschchen, ein Kittel am Haken, eine Dose mit Schlitz.', wahl: [
  { text: 'Trinkgeld in die Dose (100 Sats)', kostet: { sats: 100 }, pleite: 'Dafür reichen die Sats nicht.', wirkung: { ruf: { personal: 1 }, zaehle: 'trinkgeld', merkeBei: { 'gaeste-putzkolonne': { trinkgeld: '+1' } }, laune: 1 }, sagt: 'Es klimpert. Irgendwo hinter einer Tür ruft jemand: „Gracias!“' },
  { text: 'Frisches Handtuch nehmen', wenn: { einmal: 'zimmer-wagentuch', nicht: { hat: { handtuch: 2 } } }, wirkung: { gib: { handtuch: 1 }, einmal: 'zimmer-wagentuch' }, sagt: 'Noch warm vom Trockner.' },
  { text: 'Seifen einstecken', wenn: { einmal: 'zimmer-wagenseife' }, wirkung: { gib: { 'zimmer-seife': 2 }, einmal: 'zimmer-wagenseife', zaehle: 'zimmer-seifen' }, sagt: 'Zwei Stück. Hildegard würde zwölf nehmen.' },
  { text: 'Den Kittel vom Haken nehmen', wenn: k => !hat(k.s, 'zimmer-kittel') && !P(k).schrank['zimmer-kittel'], chance: { basis: 0.6, zustand: { betrunken: -0.2, voll: -0.4 }, ruf: { personal: 0.01 } },
    gut: { sagt: 'Passt. Riecht nach Zitrone. Auf dem Schild steht „Conchi“.', wirkung: { gib: { 'zimmer-kittel': 1 }, sammle: { 'zimmer-garderobe': 'zimmer-kittel' }, tagebuch: 'Einen Kittel der Putzkolonne geliehen. Dauerhaft.' } },
    schlecht: { sagt: '„Das ist meiner!“ Die Putzkolonne hat Augen im Rücken.', wirkung: { ruf: { personal: -2 }, merkeBei: { 'gaeste-putzkolonne': { kittel: '+1' } } } } },
  { text: 'Nichts anfassen' }] }];

// ---------- Karten: Minibar und Zimmerservice ----------
const bar = (id, name, text, max, wirkung, sats0 = 0, x = {}) => ({ id: `zimmer-mb-${id}`, name, text, wenn: k => (P(k).bar[`zimmer-mb-${id}`] || 0) < max, sperre: 'Leer. Aufgefüllt wird, wenn die Putzkolonne durch war.', ...(sats0 && { rechnung: k => (k.s.band === 'gold' ? 0 : sats0) }), ...x,
  wirkung: [{ wirkung }, ...(sats0 ? [{ wenn: { nicht: { band: 'gold' } }, wirkung: { flag: { 'zimmer-rechnung': `+${sats0}` } } }] : []), { wirkung: k => { const b = P(k).bar; b[`zimmer-mb-${id}`] = (b[`zimmer-mb-${id}`] || 0) + 1; ordnung(k, -3); } }] });
const offen = k => zahl(k, 'rechnung') < 3000;
const dienst = (id, name, text, preis, wirkung, x = {}) => ({ id: `zimmer-zs-${id}`, name, text, preis, ...x, wenn: x.wenn ? [offen, x.wenn] : offen, sperre: x.sperre || 'Erst die Zimmerrechnung. Die Rezeption wartet.', wirkung: [{ wirkung }, { wirkung: k => ordnung(k, -6) }] });
export const karten = {
  'zimmer-minibar': { name: 'Minibar', ort: '@zimmer', warte: 0.2, art: 'minibar', text: 'An der Tür steht „inklusive“. Klein darunter: inklusive Zimmerrechnung. Wirklich frei sind Wasser und Limo, mit goldenem Bändchen alles.', posten: [
    bar('wasser', 'Wasser', 'Still. Inklusive.', 2, { kater: -8, satt: 1 }),
    bar('limo', 'Limo', 'Orange. Sehr orange. Inklusive.', 2, { laune: 4, satt: 3 }, 0, { dauert: 10 }),
    bar('bier', 'Dosenbier', 'Kalt, anders als das am Pool. Zum Mitnehmen.', 2, { gib: { dosenbier: 1 } }, 250),
    bar('sekt', 'Piccolo', 'Reicht für ein Glas und ein schlechtes Gewissen.', 1, { pegel: 16, laune: 6 }, 600),
    bar('nuesse', 'Erdnüsse', '40 Gramm, abgezählt.', 1, { satt: 8, laune: 1 }, 300, { dauert: 5 }),
    bar('riegel', 'Schokoriegel', 'Angetaut.', 1, { satt: 6, laune: 4 }, 200, { dauert: 5 }),
    bar('linsen', 'Schokolinsen', 'Ramona hat nachgefüllt. Haltbar bis 2019.', 1, { gib: { 'zimmer-linsen': 2 } }, 0, { versteckt: true, wenn: [k => (P(k).bar['zimmer-mb-linsen'] || 0) < 1, { team: 'ramona' }] }),
    bar('gruss', 'Gruß vom Haus', 'Ein Obstteller. Steht einfach da. Das Personal mag dich.', 1, { satt: 10, laune: 5 }, 0, { versteckt: true, wenn: [k => (P(k).bar['zimmer-mb-gruss'] || 0) < 1, { ruf: { personal: 10 } }] })] },
  'zimmer-service': { name: 'Zimmerservice', ort: '@zimmer', warte: 9, ruf: 'personal', art: 'essen', bringt: ['page'], text: 'Die Karte liegt in einer Ledermappe. Bezahlt wird an der Tür.', warteText: 'Die Küche ist informiert. Der Weg ist weit.', posten: [
    dienst('fruehstueck', 'Frühstück ans Bett', 'Rührei, Brötchen, Kaffee, eine Rose. Bis elf.', 1200, { satt: 45, kater: -15, laune: 6, tagebuch: 'Frühstück ans Bett. Die Schlange vor dem La Sal stand ohne uns.' }, { wenn: { zeit: ['06:30', '11:00'] }, sperre: 'Frühstück gibt es bis elf. Oder die Rechnung ist offen.' }),
    { id: 'zimmer-zs-gutschein', name: 'Frühstück ans Bett (Gutschein)', text: 'Die Rezeption zahlt. Bis elf.', kostet: { 'zimmer-gutschein': 1 }, wenn: { zeit: ['06:30', '11:00'] }, sperre: 'Frühstück gibt es bis elf.', versteckt: true, wirkung: { satt: 45, kater: -15, laune: 8 } },
    dienst('sandwich', 'Club-Sandwich', 'Drei Etagen, ein Spieß, Pommes im Körbchen.', 900, { satt: 38, laune: 3 }),
    dienst('kater', 'Katerfrühstück', 'Rollmops, Brühe, Stille.', 1000, { kater: -40, satt: 20 }),
    dienst('sekt', 'Sekt im Kübel', 'Mit zwei Gläsern, egal wie viele ihr seid.', 2200, { pegel: 30, laune: 10 }, { dauert: 30 }),
    dienst('nudeln', 'Mitternachtsnudeln', 'Nach zehn. Bremsen den Pegel.', 700, { satt: 30, pegel: -8 }, { wenn: { zeit: ['22:00', '05:00'] }, sperre: 'Erst ab zehn. Oder die Rechnung ist offen.' }),
    dienst('kissen', 'Kissenmenü', 'Ein drittes Kissen. Kostet nichts, die nächste Nacht wird besser.', 0, { flag: 'zimmer-kissen' }),
    dienst('buegeln', 'Bügelservice', 'Hemd und Hose kommen trocken und glatt zurück. Flecken vorher raus, sonst sind sie drin.', 400, { zustand: { 'zimmer-gebuegelt': 600 } }, { dauert: 20 })] },
};

// ---------- Aktivitäten im Zimmer ----------
export const aktivitaeten = {
  'zimmer-nickerchen': { form: 'dauer', name: 'Nickerchen', text: 'Vorhang zu. Die Klimaanlage summt.', ort: '@zimmer', platz: 'bett', min: 60, sek: 6, wirkt: { erholung: 34, kater: -20 }, ende: [{ wirkung: { laune: 3, effekt: { art: 'steigt', was: 'z', gruppe: true } } }, { wirkung: k => ordnung(k, -8) }], abbruch: { laune: -2 } },
  'zimmer-aufraeumen': { form: 'dauer', name: 'Aufräumen', text: 'Sachen vom Boden in den Schrank. Der Schrank wehrt sich.', ort: '@zimmer', haltung: 'steht', min: 15, sek: 5, wirkt: { erholung: -6 },
    ende: [{ wirkung: k => ordnung(k, 35) }, { wenn: { team: 'hildegard' }, wirkung: { ruf: { familie: 1 }, sagt: 'Hildegard: „Na endlich.“' } }, { wenn: { nicht: { team: 'hildegard' } }, wirkung: { sagt: 'Aufgeräumt. Die Putzkolonne stellt trotzdem alles anders hin.' } }] },
  'zimmer-fernsehen': { form: 'dauer', name: 'Fernsehen', text: 'Vom Bett aus. Die Fernbedienung klebt.', ort: '@zimmer', haltung: 'sitzt', min: 30, sek: 6, wirkt: { erholung: 16, laune: 6 },
    ende: [{ wenn: { ereignis: 'gastro-spiel' }, wirkung: { laune: 6, sagt: 'Das Spiel vom Bett aus. Kein Bier fliegt. Fast schade.' } }, { wirkung: k => ordnung(k, -3) }] },
  'zimmer-sonnenbad': { form: 'dauer', name: 'Balkonliege', text: 'Eine Liege, die niemand reservieren kann.', ort: '@zimmer', platz: 'liege', min: 30, sek: 6, wirkt: { erholung: 30, nass: -300 }, ende: [{ wenn: { wetter: 'schoen', zeit: ['10:00', '18:00'] }, wirkung: { sonne: 8, laune: 3 } }] },
  'zimmer-balkonsitzen': { form: 'dauer', name: 'Am Balkontisch', text: 'Sitzen und schauen.', ort: '@zimmer', platz: 'sitz', min: 15, sek: 5, wirkt: { erholung: 20, laune: 8 } },
  'zimmer-sitzung': { form: 'dauer', name: 'Stilles Örtchen', text: 'Tür zu. Die Zeitung ist von gestern, auf Spanisch.', ort: '@zimmer', haltung: 'sitzt', min: 10, sek: 4, wirkt: { erholung: 12, pegel: -18, laune: 6 } },
};

// ---------- Sammlung Flurfunk ----------
export const sammlungen = {
  'zimmer-flurfunk': { name: 'Flurfunk', text: 'Was man hinter fremden Zimmertüren hört. In allen Flügeln, zu jeder Tageszeit etwas anderes.', eintraege: FUNK.map(T => ({ id: T.eid, name: T.name, text: T.text, hinweis: 'Hinter einer Zimmertür. An anderen Türen und zu anderen Zeiten horchen.' })),
    belohnung: [{ ab: 4, text: 'Vier Geräusche', wirkung: { sats: 300 } }, { ab: 8, text: 'Acht Geräusche: Ohrstöpsel vom Haus', wirkung: { gib: { 'zimmer-ohrstoepsel': 1 } } },
      { alle: true, text: 'Der ganze Flurfunk', wirkung: { sats: 2000, tagebuch: 'Der ganze Flurfunk. Man kennt jetzt alle, ohne jemanden gesehen zu haben.' } }] },
};

// ---------- Stellen ----------
const aussicht = k => {
  const w = k.l.wetter, ph = k.l.phase, unten = k.zaehle('pool-palace');
  const himmel = w.flut ? 'Unten steht das Wasser in den Beeten. Eine Liege treibt vorbei.' : w.regen ? 'Es schüttet. Vom Balkon tropft es auf den Balkon darunter.' : w.nachflut ? 'Alles glänzt. Unten schiebt jemand Wasser mit einem Besen.'
    : ph === 'frueh' ? 'Die Sonne kommt hinter Flügel 2000 hoch. Unten legt jemand Handtücher aus.' : ph === 'nacht' || ph === 'tief' ? 'Lichterketten, ein Bass von der Bühne, darüber Sterne.' : ph === 'show' || ph === 'abendessen' ? 'Der Himmel wird orange. Die Palmen sind Scherenschnitte.' : ph === 'siesta' ? 'Flirrende Hitze. Kein Mensch bewegt sich.' : 'Palmen, ein Stück Pool, ein Streifen Meer.';
  return `Der Balkon. ${himmel}${unten ? ` Am Pool zählst du ${unten} Leute.` : ' Am Pool ist niemand.'}${zahl(k, 'tuch-balkon') ? ' Über dem Geländer hängt dein Handtuch.' : ''}`;
};
const BALKON_WAHL = [
  { text: 'Handtuch über das Geländer hängen', wenn: { hat: 'handtuch', nicht: { flag: 'zimmer-tuch-balkon' } }, kostet: { handtuch: 1 }, wirkung: { flag: 'zimmer-tuch-balkon' }, sagt: 'Hängt. Die Putzkolonne legt es morgen gefaltet ins Bad. Bei Wind besser abnehmen.' },
  { text: 'Handtuch abnehmen', wenn: { flag: 'zimmer-tuch-balkon' }, wirkung: { gib: { handtuch: 1 }, flagWeg: 'zimmer-tuch-balkon', laune: 2 }, sagt: 'Trocken und warm. Riecht nach Sonne.' },
  { text: 'Zur Wäscheleine', tun: { rede: PFLEGE } },
  { text: 'Zurück ins Zimmer' }];
const raum = (id, x) => ({ id: `zimmer-${id}`, ort: '@zimmer', ...x });
const fluegel = n => [
  { id: `zimmer-tuer-${n}`, ort: `wing-${n}.flur`, platz: 'zimmertuer', jede: true, name: 'Zimmertür', zeichen: 'tuer', klein: true, ohneMerk: true, rede: TUER_REDE },
  { id: `zimmer-aufzug-${n}`, ort: `wing-${n}.flur`, platz: 'aufzug', name: 'Aufzug', zeichen: 'tuer', ohneMerk: true, rede: AUFZUG },
  { id: `zimmer-wagen-${n}`, ort: `wing-${n}.flur`, platz: 'geraet', was: 'putzwagen', name: 'Putzwagen', zeichen: 'hand', klein: true, ohneMerk: true, rede: WAGEN },
  { id: `zimmer-eis-${n}`, ort: `wing-${n}.flur`, platz: 'geraet', was: 'eismaschine', name: 'Eismaschine', zeichen: 'glas', klein: true,
    tun: { wirkung: [{ wenn: { nicht: { hat: { 'zimmer-eiswuerfel': 3 } } }, wirkung: { gib: { 'zimmer-eiswuerfel': 1 }, ton: 'glas' } }], sagt: 'Es rumpelt. Dann fällt Eis heraus. Meistens in den Becher.' } }];
export const punkte = [
  raum('bett', { at: [1.8, 21.4], name: 'Bett', zeichen: 'bett', klein: true, rede: [{ sagt: bettText, wahl: [
    { text: 'Schlafen bis morgen', wenn: { zeit: ['20:00', '05:00'] }, zeige: 'immer', sperre: 'Vor acht geht hier keiner ins Bett. Mittagsschlaf geht.', wirkung: k => schlaf(k) },
    { text: 'Ausschlafen (bis halb acht)', wenn: { zeit: ['20:00', '05:00'] }, wirkung: k => schlaf(k, '07:30'), sagt: 'Kein Wecker. Hildegard steht ohne euch an.' },
    { text: 'Wecker stellen: mitten in der Nacht aufstehen', wenn: { zeit: ['20:00', '03:45'] }, weiter: 'wecker' },
    { text: 'Mittagsschlaf', wenn: { zeit: ['11:00', '19:00'] }, tun: { aktivitaet: 'zimmer-nickerchen' } },
    { text: 'Eine Stunde nachschlafen', wenn: { zeit: ['05:30', '11:00'], zustand: 'zimmer-schlafmangel' }, tun: { aktivitaet: 'zimmer-nickerchen' } },
    { text: 'Schokotaler essen', wenn: { flag: 'zimmer-hupferl' }, wirkung: { laune: 4, satt: 2, flagWeg: 'zimmer-hupferl' }, sagt: 'Zartbitter. Vom Haus.' },
    { text: 'Trinkgeld aufs Kissen legen (100 Sats)', kostet: { sats: 100 }, pleite: 'Dafür reichen die Sats nicht.', wirkung: { flag: { 'zimmer-tip': '+100' } }, sagt: k => `Auf dem Kissen liegen jetzt ${zahl(k, 'tip')} Sats. Die Putzkolonne faltet nach Tarif.` },
    { text: 'Trinkgeld wieder einstecken', wenn: { flag: { 'zimmer-tip': 1 } }, wirkung: k => { wirke({ sats: zahl(k, 'tip') }, k); setze(k, 'tip', null); }, sagt: 'Eingesteckt. Das Kissen schaut dich an.' },
    { text: 'Bett machen und aufräumen', wenn: k => ordnungVon(k) < 75, tun: { aktivitaet: 'zimmer-aufraeumen' } },
    { text: 'Noch nicht' }] },
    { id: 'wecker', nur: true, sagt: k => `Von halb eins bis fünf ist das ganze Hotel begehbar. Heute: ${nachtText(k)} Was man vorher schläft, zählt.`, wahl: [
      ...WECKER.map(um => ({ text: `Wecker auf ${um}`, wenn: k => minuten(um) - k.l.min >= 15, wirkung: k => stelleWecker(k, um) })), { text: 'Doch nicht' }] }] }),
  raum('schrank', { at: [4, 20], name: 'Schrank', zeichen: 'hand', klein: true, ohneMerk: true, rede: [
    { sagt: schrankText, wahl: [...GARNITUREN, EINER[0],
      { text: 'Etwas einlagern', weiter: 'rein' },
      { text: 'Alles aus dem Schrank nehmen', wenn: k => Object.keys(P(k).schrank).length > 0, wirkung: k => { for (const id of Object.keys(P(k).schrank)) hole(k, 'schrank', id); ordnung(k, -2); }, sagt: 'Der Schrank ist leer. Die Tasche nicht mehr.' },
      { text: 'Zumachen' }] }, ...EINER.slice(1),
    { id: 'rein', nur: true, sagt: 'Was soll in den Schrank? Was dort liegt, kann unterwegs nicht verloren gehen. Die Putzkolonne sieht es allerdings.', wahl: [
      ...LAGERBAR.map(id => ({ text: k => `${ding(id)?.name || id} in den Schrank`, wenn: k => hat(k.s, id) > 0, wirkung: k => { lagere(k, 'schrank', id, hat(k.s, id)); merkeAn(k); }, weiter: 'rein' })), { text: 'Fertig' }] }] }),
  raum('minibar', { platz: 'minibar', name: 'Minibar', zeichen: 'glas', klein: true, tun: { karte: 'zimmer-minibar' } }),
  raum('safe', { platz: 'safe', name: 'Safe', zeichen: 'safe', klein: true, ohneMerk: true, rede: [
    { wenn: { flag: 'zimmer-safe-zu' }, sagt: 'Der Safe ist gesperrt. Drei falsche Codes. Die Haustechnik kommt über die Rezeption.' },
    { wenn: { nicht: { flag: 'zimmer-safe-code' } }, sagt: k => `Der Safe steht offen. ${zahl(k, 'safe') || Object.keys(P(k).safe).length ? safeInhalt(k) : 'Er ist leer.'} Erst einen Code wählen. Und merken: Der Safe merkt ihn sich, du musst es auch.`, wahl: [
      ...CODES.map(c => ({ text: c, wirkung: { flag: { 'zimmer-safe-code': c } }, weiter: 'offen' })), { text: 'Später' }] },
    { sagt: k => (aktivVon(k.s).some(z => z === 'betrunken' || z === 'voll') ? 'Der Safe ist zu. Die Ziffern tanzen. Welcher Code war es?' : 'Der Safe ist zu. Welcher Code war es?'), wahl: [
      ...CODES.flatMap(c => [{ text: k => tanzt(k, c), wenn: k => m(k, 'safe-code') === c, wirkung: { flagWeg: 'zimmer-safe-fehl' }, weiter: 'offen' }, { text: k => tanzt(k, c), wenn: k => m(k, 'safe-code') !== c, wirkung: falsch, sagt: k => k.zt }]), { text: 'Lieber nicht raten' }] },
    { id: 'offen', nur: true, sagt: safeInhalt, wahl: [
      { text: '500 Sats einlegen', kostet: { sats: 500 }, pleite: 'So viel hast du nicht dabei.', wirkung: { flag: { 'zimmer-safe': '+500' } }, weiter: 'offen' },
      { text: '2.000 Sats einlegen', kostet: { sats: 2000 }, pleite: 'So viel hast du nicht dabei.', wirkung: { flag: { 'zimmer-safe': '+2000' } }, weiter: 'offen' },
      { text: '500 Sats herausnehmen', wenn: { flag: { 'zimmer-safe': 500 } }, wirkung: { sats: 500, flag: { 'zimmer-safe': '-500' } }, weiter: 'offen' },
      { text: 'Alle Sats herausnehmen', wenn: { flag: { 'zimmer-safe': 1 } }, wirkung: k => { wirke({ sats: zahl(k, 'safe') }, k); k.s.flags['zimmer-safe'] = 0; }, weiter: 'offen' },
      { text: 'Wertsachen einschließen', wenn: k => SAFE_DINGE.some(id => hat(k.s, id) > traeger(k.s, id).length), wirkung: k => { for (const id of SAFE_DINGE) { const n = hat(k.s, id) - traeger(k.s, id).length; if (n > 0) lagere(k, 'safe', id, n); } }, weiter: 'offen' },
      { text: 'Zimmerkarte einschließen', wenn: { hat: 'zimmerkarte' }, wirkung: k => lagere(k, 'safe', 'zimmerkarte', 1), sagt: 'Die Karte liegt im Safe. Sicher. Vor allem vor dir: Wer jetzt rausgeht, kommt nicht wieder rein.' },
      { text: 'Alles herausnehmen', wenn: k => Object.keys(P(k).safe).length > 0, wirkung: k => { for (const id of Object.keys(P(k).safe)) hole(k, 'safe', id); }, weiter: 'offen' },
      { text: 'Code löschen', wenn: k => !zahl(k, 'safe') && !Object.keys(P(k).safe).length, wirkung: { flagWeg: 'zimmer-safe-code' }, sagt: 'Der alte Code ist gelöscht. Beim nächsten Mal einen neuen wählen.' },
      { text: 'Zumachen' }] }] }),
  raum('balkon', { platz: 'balkon', name: 'Balkon', zeichen: 'kamera', ohneMerk: true, rede: [
    { wenn: { zeit: ['19:30', '21:00'], wetter: 'schoen', einmal: 'zimmer-abendrot' }, sagt: 'Der Balkon. Die Sonne geht hinter Flügel 2000 unter. Fünf Minuten lang ist alles Gold.', wirkung: { laune: 8, erholung: 4, dauert: 5, einmal: 'zimmer-abendrot', tagebuch: 'Sonnenuntergang vom eigenen Balkon.', effekt: { art: 'blitzt', farbe: '#F2C94C', ms: 900 } }, wahl: BALKON_WAHL },
    { sagt: aussicht, wahl: BALKON_WAHL }] }),
  raum('balkonliege', { platz: 'liege', name: 'Balkonliege', zeichen: 'bett', klein: true, tun: { aktivitaet: 'zimmer-sonnenbad' } }),
  raum('balkontisch', { platz: 'tisch', name: 'Balkontisch', zeichen: 'karte', klein: true, ohneMerk: true, rede: [
    { sagt: 'Der Balkontisch. Zwei Stühle, ein Aschenbecher mit Hotelwappen.', wahl: [
      { text: 'Postkarte schreiben', wenn: { hat: 'zimmer-postkarte' }, zeige: 'immer', sperre: 'Du hast keine Postkarte. Im Laden gibt es welche.', weiter: 'an' },
      { text: 'Hinsetzen und schauen', tun: { aktivitaet: 'zimmer-balkonsitzen' } }, { text: 'Weiter' }] },
    { id: 'an', nur: true, sagt: 'An wen geht die Karte?', wahl: [
      { text: 'An Krämers', kostet: { 'zimmer-postkarte': 1 }, dauert: 10, wirkung: { gib: { 'zimmer-post': 1 }, flag: { 'zimmer-schrieb-kraemer': '+1' } }, sagt: 'Du schreibst: „Zimmer mit Meerblick. Normalpreis unbekannt. Grüße an die Apotheke.“ Abgeben an der Rezeption.' },
      { text: 'Nach Hause, auf die Schanze', kostet: { 'zimmer-postkarte': 1 }, dauert: 10, wirkung: { gib: { 'zimmer-post': 1 }, flag: { 'zimmer-schrieb-familie': '+1' } }, sagt: 'Du schreibst: „Essen gut, Wetter gut, Hildegard steht um Viertel vor sechs am Buffet.“ Abgeben an der Rezeption.' },
      { text: 'Doch nicht' }] }] }),
  raum('dusche', { platz: 'dusche', name: 'Dusche', zeichen: 'tropfen', klein: true, ohneMerk: true, rede: DUSCH_REDE }),
  raum('waschbecken', { platz: 'geraet', was: 'waschbecken', name: 'Waschbecken', zeichen: 'tropfen', klein: true, ohneMerk: true, rede: [{ sagt: k => `Das Waschbecken. ${zahl(k, 'frotte') ? 'Auf der Ablage liegen frische Handtücher, gefaltet wie Servietten.' : 'Die Ablage ist leer. Frische Handtücher bringt die Putzkolonne.'}`, wahl: [
    { text: 'Frisches Handtuch nehmen', wenn: { flag: { 'zimmer-frotte': 1 }, nicht: { hat: { handtuch: 3 } } }, wirkung: { gib: { handtuch: 1 }, flag: { 'zimmer-frotte': '-1' } }, sagt: 'Ein Handtuch mehr. Am Pool ist das Macht.' },
    { text: 'Kleidung auswaschen', tun: { rede: PFLEGE } },
    { text: 'Zähne putzen', wenn: { einmal: 'zimmer-zaehne' }, dauert: 3, wirkung: { laune: 2, kater: -4, einmal: 'zimmer-zaehne' }, sagt: 'Minze gegen gestern.' },
    { text: 'Kaltes Wasser ins Gesicht', wenn: { einmal: 'zimmer-wach' }, wirkung: { kater: -6, sonne: -3, einmal: 'zimmer-wach', effekt: { art: 'spritzt', gruppe: true } }, sagt: 'Wach. Wacher wird es nicht.' },
    { text: 'Seife einstecken', wenn: { einmal: 'zimmer-badseife' }, wirkung: { gib: { 'zimmer-seife': 1 }, einmal: 'zimmer-badseife' }, sagt: 'Eingesteckt. Morgen liegt eine neue da.' },
    { text: 'Weiter' }] }] }),
  raum('wc', { platz: 'wc', name: 'Stilles Örtchen', zeichen: 'tuer', klein: true, tun: { aktivitaet: 'zimmer-sitzung' } }),
  raum('tv', { platz: 'geraet', was: 'sideboard', name: 'Fernseher', ohneMerk: true,
    schirm: [{ wenn: { ereignis: 'weltlauf-stromausfall' }, zeigt: 'aus' }, { wenn: { ereignis: 'gastro-spiel' }, zeigt: 'fussball' }, { wenn: { zeit: ['05:30', '09:00'] }, zeigt: 'nachrichten' }, { wenn: { zeit: ['21:30', '05:00'] }, zeigt: 'musik' }, { zeigt: 'text', farbe: '#2b4a7a' }],
    rede: [{ wenn: { ereignis: 'weltlauf-stromausfall' }, sagt: 'Schwarz. Der Strom ist weg, die Fernbedienung klebt trotzdem.' },
      { sagt: 'Der Fernseher. Kanal eins ist das Hotel selbst.', wahl: [
        { text: 'Hotelkanal: Tagesprogramm', sagt: programm }, { text: 'Wetterkanal', sagt: wetterbericht }, { text: 'Kurskanal', sagt: kurs },
        { text: 'Eine halbe Stunde schauen', tun: { aktivitaet: 'zimmer-fernsehen' } }, { text: 'Aus' }] }] }),
  raum('telefon', { at: [4, 21.9], name: 'Telefon', zeichen: 'karte', klein: true, ohneMerk: true, rede: [
    { sagt: 'Das Telefon. Auf jeder Taste ein Bildchen.', wahl: [
      { text: 'Zimmerservice', tun: { karte: 'zimmer-service' } }, { text: 'Weckruf bestellen', weiter: 'weck' },
      { text: 'Rezeption: Was ist heute los?', sagt: programm },
      { text: 'Rezeption: Beschwerde', sagt: 'Beschwerden bitte persönlich an der Rezeption. Mit Gesicht.' }, { text: 'Auflegen' }] },
    { id: 'weck', nur: true, sagt: k => `Weckruf. ${m(k, 'weckruf') ? `Bestellt ist ${m(k, 'weckruf')}, jeden Morgen.` : 'Bisher keiner. Ohne Weckruf und mit Pegel wird verschlafen.'}`, wahl: [
      ...[['05:30', 'Hildegard-Zeit'], ['06:45', 'vor dem Frühstück'], ['08:30', 'ausgeschlafen']].map(([z, t]) => ({ text: `${z} (${t})`, wirkung: { flag: { 'zimmer-weckruf': z } }, sagt: `Weckruf um ${z}. Jeden Morgen, bis du ihn abbestellst.` })),
      { text: 'Abbestellen', wenn: { flag: 'zimmer-weckruf' }, wirkung: { flagWeg: 'zimmer-weckruf' }, sagt: 'Kein Weckruf mehr. Auf eigene Gefahr.' }, { text: 'Auflegen' }] }] }),
  raum('schild', { at: [3, 16], name: 'Türschild', zeichen: 'tuer', klein: true, ohneMerk: true, rede: [{ sagt: k => (m(k, 'dnd') ? 'Das Schild „Bitte nicht stören“ hängt draußen.' : 'Am Türgriff innen hängt das Schild „Bitte nicht stören“.'), wahl: [...SCHILD, { text: 'Weiter' }] }] }),
  // Was man dem Zimmer ansieht: Sachen auf dem Boden, Trinkgeld und Schokotaler auf dem Kissen
  raum('chaos-1', { at: [2, 19], passiv: true, bild: `${B}z-haufen`, wenn: k => ordnungVon(k) < 60 }),
  raum('chaos-2', { at: [2.1, 22], passiv: true, bild: `${B}z-tuete`, wenn: k => ordnungVon(k) < 45 }),
  raum('chaos-3', { at: [2, 16.6], passiv: true, bild: `${B}z-koffer`, wenn: k => ordnungVon(k) < 30 }),
  raum('kissengeld', { at: [0.85, 21], passiv: true, bild: `${B}z-geld`, wenn: { flag: { 'zimmer-tip': 1 } } }),
  raum('schokotaler', { at: [0.85, 20.2], passiv: true, bild: `${B}z-taler`, wenn: { flag: 'zimmer-hupferl' } }),
  raum('tuch-haengt', { at: [2, 25], passiv: true, zeichne: { form: 'handtuch', farbe: '#3F8EF5' }, wenn: { flag: 'zimmer-tuch-balkon' } }),
  { id: 'zimmer-dnd-schild', karte: 'wing-3000', at: [4, 15], passiv: true, bild: `${B}z-dnd`, wenn: { flag: 'zimmer-dnd' } },
  { id: 'zimmer-tuch-unten', karte: 'out', at: [73, 119], name: 'Ein Handtuch im Beet', zeichen: 'lupe', zeichne: { form: 'handtuch', farbe: '#3F8EF5' }, wenn: { flag: 'zimmer-tuch-unten' },
    tun: { wirkung: { gib: { handtuch: 1 }, flagWeg: 'zimmer-tuch-unten', laune: 2, nass: 5 }, sagt: 'Dein Handtuch. Nass, sandig, wieder deins.' } },
  ...WINGS.flatMap(fluegel),
  { id: 'zimmer-aufzug-lobby', ort: 'lobby-palace.rezeption', platz: 'aufzug', name: 'Aufzug', zeichen: 'tuer', ohneMerk: true, rede: AUFZUG },
  { id: 'zimmer-aufzug-wi', ort: 'savina.rezeption', platz: 'aufzug', name: 'Aufzug', zeichen: 'tuer', ohneMerk: true, rede: AUFZUG },
];
export const orte = {
  'kind:zimmer': { offen: [['05:30', '05:00']], zu: 'Zu.', dicht: true, zugang: [{ wenn: { ziel: '@zimmer' }, sonst: 'Das ist nicht dein Zimmer.' }, { wenn: { eins: [{ hat: 'zimmerkarte' }, { flag: 'zimmer-drin' }] }, sonst: 'Ohne Zimmerkarte bleibt die Tür zu.' }], klang: [{ rauschen: { laut: 0.14, tief: 420 } }] },
  'kind:zimmerfluegel': { offen: [['05:30', '05:00']], zu: 'Der Flügel ist zu.', klang: [{ rauschen: { laut: 0.1, tief: 260 } }] },
};
