// Ibiza-Welt, Paket „laeden“: Läden und Stände. Jede Parzelle stadt.laden-NN hat Namen, Händler, Sortiment und Öffnungszeiten; dazu Hippiemarkt, Plaça de sa Riba,
// Mercat Vell und Fischhalle als Stände. Gekauft wird über die Karte des Rahmens (Listenpreis), gefeilscht im Gespräch: Jeder Händler gibt bei genau einem
// Argument nach (man sieht es an ihm und seinem Laden), jeder Rüther hat seine eigene Art. Was ausgehandelt ist, gilt für den Urlaubstag und kommt beim Kauf zurück
// (oder obendrauf). Stehlen an der Auslage: Würfel, Tat, Zeuge, Jagd durch die Gassen; die Beute ist ein eigenes Ding mit dem Merkmal diebesgut.
import { hat, traegt, wirke, minuten } from '../kern.js';
import { WAREN, LAEDEN, STAENDE, ZEITEN, S, HANDARBEIT } from './daten.js';
import { P, feil, sag, mit, runde } from './stand.js';
import { frage } from './suche.js';

export const D = id => `laeden-${id}`, X = id => `laeden-x-${id}`;
export const STREIFE = 'laeden-streife', FLUCHT = 'wartet, bis die Luft rein ist'; // „wartet“: Dann bricht die Figur binnen Sekunden auf (figuren.js), nicht erst nach Minuten
const zeitText = z => z.map(([a, b]) => `${a} bis ${b}`).join(' und ');
// ---------- alle Verkaufsstellen in einer Form ----------
export const PARZELLEN = LAEDEN.map(L => ({ ...L, key: L.nr, ort: `stadt.laden-${L.nr}`, fig: `laeden-h-${L.nr}`, mid: `laeden-h-${L.nr}`, karte: `laeden-k-${L.nr}`, vorn: L.waren.slice(0, 3) }));
export const BUDEN = STAENDE.map(L => ({ ...L, key: L.kurz, mid: `laeden-stand-${L.kurz}`, karte: `laeden-k-${L.kurz}`, vorn: [] }));
export const STELLEN = [...PARZELLEN, ...BUDEN];
export const stelle = key => STELLEN.find(L => L.key === key);
export const preisIn = (L, id) => runde(WAREN[id].p * L.lage);
export const KLAUBAR = [...new Set(PARZELLEN.flatMap(L => L.vorn))];
export const M = (k, L) => (k.s.merk[L.mid] ||= {});
const kreuzfahrt = k => k.l.ereignisse.includes('hafen-kreuzfahrt');
const kunst = L => L.waren.some(id => WAREN[id].kunst), bastelbar = L => !!L.decke || L.waren.some(id => ['metall', 'technik'].includes(WAREN[id].g) || WAREN[id].tags.includes('leder'));
const handarbeit = L => L.waren.some(id => HANDARBEIT.includes(id));
const wer = L => L.wer || 'Die Händlerin';
// Kurz vor Ladenschluss (Siesta oder Feierabend): Dann wirkt Hunger
const vorSchluss = (k, L) => ZEITEN[L.zeiten].some(([, bis]) => k.l.min >= minuten(bis) - 90 && k.l.min < minuten(bis));
export const offenJetzt = (k, L) => ZEITEN[L.zeiten].some(([a, b]) => k.l.min >= minuten(a) && k.l.min < minuten(b)) && !(L.decke && k.l.ereignisse.includes(STREIFE));
// Hausverbot: heute hinausgeflogen oder gestern beim Stehlen erwischt
export const verbot = (k, L) => { const m = k.s.merk[L.mid] || {}; return m.raus === k.l.tag || (m.dieb != null && m.dieb >= k.l.tag - 1); };
const kette = (k, L) => { const m = k.s.merk[L.mid] || {}; return (m.fehlt || 0) >= 2 || (m.dieb != null && m.dieb >= k.l.tag - 3); };

// ---------- Kaufen: Die Karte nimmt den Listenpreis, hier kommt der Unterschied zurück oder obendrauf ----------
export function kauf(k, L, id, n = 1) {
  const z = feil(k, L.key), W = WAREN[id], pr = preisIn(L, id) * n, m = M(k, L), voll = kreuzfahrt(k) && !L.fest;
  let f = L.fest ? 1 : z.f;
  if (voll) f *= 1.15;
  if (k.s.flags['laeden-kenner']) f *= 0.95;
  if (m.freund) f *= 0.8;
  if ((m.fehlt || 0) > 0 && !L.fest) f *= 1.05;
  const d = Math.round(pr * (1 - f) / 10) * 10, t = [], konto = k.env?.sats;
  if (d > 0) { konto?.add?.(d); t.push(`Ausgehandelt: ${d} Sats zurück.`); } else if (d < 0) { konto?.take?.(-d); t.push(voll && z.f <= 1 ? `Kreuzfahrttag, die Stadt ist voll: ${-d} Sats Aufschlag.` : `${wer(L)} schlägt ${-d} Sats auf.`); }
  z.n += 1; z.sum += pr - d;
  if (z.menge === 1 && z.n >= 3) { const r = runde(z.sum * 0.25); z.menge = 0; konto?.add?.(r); t.push(`Das dritte Stück: ${r} Sats zurück, wie versprochen.`); }
  P(k).bezahlt[D(id)] = Math.round((pr - d) / n);
  if (z.zert && W.kunst) { P(k).zert[D(id)] = (P(k).zert[D(id)] || 0) + 1; t.push('Mit Echtheitszertifikat. Der Stempel ist noch feucht.'); }
  m.kauf = (m.kauf || 0) + 1;
  if (m.kauf === 5 && !L.fest) t.push(`${wer(L)} kennt dich jetzt beim Gesicht.`);
  sag(k, t.join(' '));
}
export const posten = (L, id, x = {}) => ({ id: `laeden-p-${L.key}-${id}`, name: WAREN[id].name, text: WAREN[id].text, bild: WAREN[id].bild, preis: preisIn(L, id), ...x,
  wirkung: [{ wirkung: k => kauf(k, L, id) }, { wirkung: { gib: { [D(id)]: 1 }, sammle: { [S]: D(id) }, zaehle: 'laeden-kauf' } }] }); // erst der Preis: Die Meldung zeigt nur drei Zeilen

// ---------- Feilschen ----------
const ARG = {
  schmeichel: 'Schmeicheln: „So einen Laden gibt es in der ganzen Stadt nicht.“', weg: 'Weggehen: „Dann eben nicht.“ Und zwei Schritte machen.', menge: 'Menge: „Und wenn ich drei nehme?“',
  bar: 'Bar zahlen: „Auf die Hand, ohne Zettel.“', fussball: 'Fußball: „Die Blau-Weißen steigen dieses Jahr auf.“', hunger: 'Mittag: „Sie wollen doch essen gehen. Machen wir es kurz.“',
};
const RABATT = { schmeichel: 0.7, weg: 0.7, bar: 0.75, fussball: 0.7, hunger: 0.7 };
const pct = f => `${Math.round(Math.abs(1 - f) * 100)} Prozent`;
const setze = (k, L, f) => { const z = feil(k, L.key); z.f = Math.min(z.f, f); z.zu = 1; };
// Falsches Argument: einmal geht, beim zweiten Mal kostet es, beim dritten fliegt man
function frech(k, L, text = L.nein) {
  const z = feil(k, L.key), m = M(k, L);
  z.frech += 1;
  if (z.frech >= 3) { m.raus = k.l.tag; m.frech = (m.frech || 0) + 1; z.zu = 1; wirke({ laune: -3, zaehle: 'laeden-rauswurf', tagebuch: `Bei ${L.name} hinausgeflogen.` }, k); return `${text} Das war einmal zu viel. „Raus. Morgen wieder, wenn du Manieren mitbringst.“`; }
  if (z.frech === 2) { z.f = Math.max(z.f, 1.2); return `${text} Ab jetzt kostet hier heute alles ein Fünftel mehr. „Nervenzuschlag.“ Noch ein falsches Wort, und du stehst draußen.`; }
  return `${text} Falsches Argument. Sieh genau hin: ${L.wink}`;
}
function argument(k, L, a) {
  const z = feil(k, L.key);
  if (a !== L.schwach) return frech(k, L);
  if (a === 'hunger' && !vorSchluss(k, L)) return 'Hunger ist da, man hört ihn. Aber es ist noch lange nicht Schluss. Das zieht erst in der letzten Stunde, bevor zugemacht wird.';
  if (a === 'menge') { z.menge = 1; z.zu = 1; return L.ja; }
  setze(k, L, RABATT[a]);
  return `${L.ja} Heute hier: ${pct(z.f)} weniger. Der Unterschied kommt beim Bezahlen zurück.`;
}
// Jeder Rüther feilscht anders
function ruether(k, L, was) {
  const z = feil(k, L.key);
  if (was === 'mark') { setze(k, L, 0.85); return `Hildegard rechnet laut in Mark um, dann in Pfennig, dann erzählt sie, was Butter 1974 gekostet hat. Nach zwanzig Minuten gibt ${wer(L)} auf: fünfzehn Prozent.`; }
  if (was === 'futter') { setze(k, L, L.schwach === 'hunger' ? 0.6 : 0.9); return L.schwach === 'hunger' ? `${wer(L)} isst das Brötchen in zwei Bissen. „Señora, Sie haben mir das Leben gerettet.“ Vierzig Prozent, und Hildegard bekommt einen Hocker.` : `${wer(L)} kaut höflich. „Trocken. Aber nett.“ Zehn Prozent, aus Anstand.`; }
  if (was === 'sitzen') { if (L.decke) return frech(k, L, 'Hier gibt es keinen Hocker. Viktor setzt sich auf die Decke. Auf drei Uhren.'); setze(k, L, 0.9); return `Viktor sitzt. Eine Viertelstunde. Die Kundschaft macht einen Bogen um die Tür. „Zehn Prozent, wenn der Herr woanders sitzt.“`; }
  if (was === 'recht') {
    if (L.decke) { setze(k, L, 0.6); return 'Bei dem Wort „Gewerbeschein“ wird der Preis sehr klein. Viktor hätte gern noch Paragraph zwei erläutert.'; }
    if (handarbeit(L) && k.s.flags['laeden-aufkleber']) { setze(k, L, 0.8); return 'Viktor hält die Schale hoch und liest den zweiten Aufkleber vor. Langsam. Mit Herkunftsangabe. Zwanzig Prozent, damit er aufhört.'; }
    return frech(k, L, 'Viktor will erst das Prinzip klären. Der Preis steigt um das Prinzip.');
  }
  if (was === 'sats') {
    if (L.schwach === 'bar') return frech(k, L, '„Internetgeld? Hier?“ Die Schublade geht zu.');
    if (kunst(L)) { z.f = Math.max(z.f, 1.1); z.zert = 1; z.zu = 1; return 'Christian zahlt zehn Prozent MEHR und bekommt dafür zu jedem Bild ein Echtheitszertifikat. „Kunst ist ein Wertspeicher. Plus 70 Prozent, mindestens.“ Mit Zertifikat zahlt Micha später mehr.'; }
    setze(k, L, 0.95); return 'Christian rechnet den Preis in Sats um, dann in Rendite. Fünf Prozent Skonto für sofortige Zahlung. Er nennt es einen Trade.';
  }
  if (was === 'bastel') { if (!bastelbar(L)) return 'Micha dreht jedes Stück um und findet nichts. Er wirkt enttäuscht. Der Preis bleibt.'; setze(k, L, 0.8); return 'Micha findet die Klebestelle in vier Sekunden. „Das hält bis zum Flughafen.“ Zwanzig Prozent, und er zeigt sie keinem.'; }
  if (was === 'liste') {
    let best = null; // dasselbe Stück, anderswo gesehen und billiger
    for (const id of L.waren) for (const o of STELLEN.concat(GROSS)) if (o.key !== L.key && P(k).sah[o.key] && o.waren.includes(id)) { const q = preisIn(o, id) / preisIn(L, id); if (q < 1 && (!best || q < best.q)) best = { q, id, o }; }
    if (!best) return frech(k, L, '„Wo denn?“ Ramona blättert im Notizbuch. Da steht noch kein Laden, der dasselbe billiger hat. Erst woanders die Preise ansehen.');
    setze(k, L, Math.max(0.6, best.q)); return `Ramona liest vor: „${WAREN[best.id].name}: bei ${best.o.name} ${preisIn(best.o, best.id)} Sats. Hier ${preisIn(L, best.id)}.“ ${wer(L)} gleicht an, für alles im Laden.`;
  }
  return '';
}
// Der große Laden hat feste Preise; für Ramonas Liste zählt er mit (gross.js trägt sich hier ein)
export const GROSS = [];
const zt = k => P(k).zt, merk = fn => k => { P(k).zt = fn(k) || ''; };
const feilschen = L => ({ id: 'feil', nur: true, sagt: `${L.wink} Womit versuchst du es?`, wahl: [
  ...Object.keys(ARG).map(a => ({ text: ARG[a], sagt: zt, wirkung: merk(k => argument(k, L, a)) })),
  { text: 'Hildegard: „Das hat früher die Hälfte gekostet. In Mark.“', wenn: { team: 'hildegard' }, dauert: 20, sagt: zt, wirkung: merk(k => ruether(k, L, 'mark')) },
  { text: 'Hildegard packt ein Brötchen aus: „Sie haben doch noch nichts gegessen.“', wenn: { team: 'hildegard', hat: 'liegen-broetchen' }, kostet: { 'liegen-broetchen': 1 }, sagt: zt, wirkung: merk(k => ruether(k, L, 'futter')) },
  { text: 'Viktor setzt sich auf den Hocker neben der Tür. Und bleibt.', wenn: { team: 'viktor' }, dauert: 15, sagt: zt, wirkung: merk(k => ruether(k, L, 'sitzen')) },
  { text: 'Viktor: „Rein rechtlich muss der Preis dranstehen. Und die Herkunft.“', wenn: { team: 'viktor' }, sagt: zt, wirkung: merk(k => ruether(k, L, 'recht')) },
  { text: 'Christian: „In Sats ist das fast geschenkt. Ich zahle sofort.“', wenn: { team: 'christian' }, sagt: zt, wirkung: merk(k => ruether(k, L, 'sats')) },
  { text: 'Micha dreht alles um: „Das ist doch nur geklebt.“', wenn: { team: 'micha' }, sagt: zt, wirkung: merk(k => ruether(k, L, 'bastel')) },
  { text: 'Ramona: „Zwei Gassen weiter kostet das weniger. Ich habe es aufgeschrieben.“', wenn: { team: 'ramona' }, sagt: zt, wirkung: merk(k => ruether(k, L, 'liste')) },
  { text: 'Einfach handeln, ohne Plan', chance: { kunst: 'handeln', basis: 0.35 }, gut: { sagt: '„Zehn Prozent. Und du sagst es keinem.“', wirkung: k => setze(k, L, 0.9) }, schlecht: { sagt: zt, wirkung: merk(k => frech(k, L)) } },
  { text: 'Lieber doch nicht' }] });
function gruss(k, L) {
  const z = feil(k, L.key), m = k.s.merk[L.mid] || {}, t = [];
  t.push(L.gruss ? `„${L.gruss[(k.l.tag + (m.n || 0)) % L.gruss.length]}“` : `${L.name}: ${L.art}.`);
  if (!z.zu && !z.frech) t.push(L.wink);
  if (m.freund) t.push('Für dich gilt der Preis für Freunde: ein Fünftel weniger.');
  if ((m.frech || 0) >= 2 && !z.zu) t.push('Dein Gesicht kennt man hier. Nicht im Guten.');
  if ((m.fehlt || 0) > 0 && !L.fest) t.push('Seit hier etwas fehlt, ist alles etwas teurer.');
  if (z.menge) t.push(`Abgemacht ist: Beim dritten Stück gibt es ein Viertel zurück. Bisher ${z.n}.`); else if (z.f < 1) t.push(`Heute ausgehandelt: ${pct(z.f)} weniger.`); else if (z.f > 1) t.push(`Heute für dich: ${pct(z.f)} mehr.`);
  if (kreuzfahrt(k)) t.push('Ein Kreuzfahrtschiff liegt im Hafen. Heute ist alles teurer.');
  return t.join(' ');
}
// Das Gespräch am Händler und am Stand: zu, Hausverbot, sonst Ware, Feilschen, Eidechse
const zuText = L => `${L.name} hat zu. Offen ist von ${zeitText(ZEITEN[L.zeiten])}.`;
export const gespraech = (L, davor = [], dazu = []) => [...davor,
  { wenn: k => verbot(k, L), sagt: k => ((k.s.merk[L.mid] || {}).raus === k.l.tag ? '„Du nicht. Heute nicht mehr.“ Die Tür bleibt dir zu. Morgen ist das vergessen.' : '„Der Dieb! Dass du dich hertraust!“ Hier bedient dich übermorgen wieder jemand.') },
  { sagt: k => gruss(k, L), wirkung: k => { P(k).sah[L.key] = 1; }, wahl: [
    { text: 'Ware ansehen', tun: { karte: L.karte } },
    { text: 'Feilschen', wenn: k => !feil(k, L.key).zu, weiter: 'feil' },
    ...frage(L), ...dazu,
    ...(handarbeit(L) ? [{ text: 'Unter Ihrer Schale klebt ein zweiter Aufkleber.', wenn: [{ flag: 'laeden-aufkleber' }, k => !M(k, L).ertappt], sagt: `${wer(L)} wird rot bis unter die Brille. „Das ist … die Verpackungsfirma. Nimm, was du willst, ein Drittel weniger. Heute. Und kein Wort auf der Gasse.“`,
      wirkung: k => { M(k, L).ertappt = 1; const z = feil(k, L.key); z.f = Math.min(z.f, 0.67); z.zu = 1; wirke({ zaehle: 'laeden-ertappt', laune: 3 }, k); } }] : []),
    { text: 'Nur schauen' }] },
  feilschen(L)];

// ---------- Stehlen an der Auslage ----------
const klauWahl = (L, id) => ({ text: `${WAREN[id].name} einstecken`, wenn: [{ zeit: ZEITEN[L.zeiten] }, k => !kette(k, L) && !verbot(k, L) && offenJetzt(k, L)], zeige: 'immer',
  sperre: 'Geht gerade nicht: Entweder ist zu und die Auslage steht drinnen, oder hier hängt seit neulich alles an einer Kette.',
  chance: { kunst: 'bluff', basis: 0.45, zustand: { betrunken: -0.2, voll: -0.35 }, wert: { fahndung: -0.003 }, traegt: { sonnenbrille: 0.05 } },
  gut: { sagt: `${WAREN[id].name}: in der Tasche. ${wer(L)} zählt gerade Wechselgeld und zählt sich dabei laut vor.`,
    wirkung: { gib: { [X(id)]: 1 }, sammle: { [S]: D(id) }, tat: { was: `${WAREN[id].name} bei ${L.name} eingesteckt`, schwere: 10, zeuge: false }, merkeBei: { [L.mid]: { fehlt: '+1' } }, zaehle: 'laeden-klau', laune: 2 } },
  schlecht: { sagt: `„¡Ladrón! Haltet den Dieb!“ ${wer(L)} hat Augen im Hinterkopf. Die Gasse dreht sich um.`,
    wirkung: [{ wirkung: { sagt: `„¡Ladrón!“ ${wer(L)} hat es gesehen. Lauf.`, tat: { was: `Bei ${L.name} beim Einstecken erwischt`, schwere: 12, zeuge: true }, zaehle: 'laeden-erwischt', laune: -4,
      // Der Händler steht zwei Schritte neben der Auslage: Ohne Hindernis hat er einen nach gut einer Sekunde, bevor man einen Schritt tun kann. Er stolpert erst über die eigene Ware.
      hindernis: { r: 2.6, sek: 5, halt: 2, ruft: L.decke ? '¡Mi manta!' : '¡Mi mesa!', form: 'tasche', farbe: '#D9B36A' },
      jagd: { von: [L.fig, 'polizei'], n: 2, ruft: '¡Ladrón!', sek: 8, grund: 'Ladendiebstahl', entkommen: { tagebuch: `${wer(L)} durch die Gassen abgehängt.`, laune: 3 } } } }, { wirkung: k => { M(k, L).dieb = k.l.tag; } }] } });
const auslageText = (k, L) => { if (!offenJetzt(k, L)) return L.decke && k.l.ereignisse.includes(STREIFE) ? 'Wo eben die Decke lag, liegt ein Kronkorken. Die Streife ist unterwegs.' : zuText(L); const m = k.s.merk[L.mid] || {};
  return `Vor ${L.name} ${L.decke ? 'liegt die Decke' : 'steht die Auslage'}: ${L.vorn.map(id => `${WAREN[id].name} (${preisIn(L, id)})`).join(', ')}.${kette(k, L) ? ' Alles hängt an einer dünnen Kette. Das ist neu.' : (m.fehlt || 0) === 1 ? ` ${wer(L)} zählt die Stücke jetzt jede Stunde durch.` : ''}`; };

// ---------- Figuren: die Händler der Parzellen mit ihrem Tag ----------
const ab = (z, d) => { const m = minuten(z) + d; return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
function plan(L) {
  const t = [{ von: '05:30', weg: true }], z = ZEITEN[L.zeiten];
  z.forEach(([von, bis], i) => {
    if (L.flucht) t.push({ von: ab(von, -15), ort: L.flucht, tut: FLUCHT, wenn: { ereignis: STREIFE }, als: { hand: 'tasche' } });
    t.push({ von: ab(von, -15), ort: L.ort, platz: 'personal', tut: 'wartet auf Kundschaft' });
    if (L.siesta && minuten(bis) <= minuten('14:30')) { t.push({ von: ab(bis, 5), ort: L.siesta, platz: 'sitz', tut: 'hält Siesta' }); if (i === z.length - 1) t.push({ von: '17:00', weg: true }); } else t.push({ von: ab(bis, 5), weg: true });
  });
  return t;
}
const rueckgabe = L => ({ text: 'Die Uhr haben Sie vorhin verloren.', wenn: k => (k.s.merk[L.mid] || {}).fund > 0 && hat(k.s, D('uhr-fake')) > 0, kostet: { [D('uhr-fake')]: 1 }, sagt: '„Du bringst sie ZURÜCK?“ Er sieht dich an wie ein Wunder. „Mein Freund. Für immer. Ein Fünftel weniger, jedes Mal. Und wenn du Ware in Kartons willst: Im Imperio hinten, sag, ich schicke dich.“',
    wirkung: [{ wirkung: { flag: { 'laeden-hinten': true }, ruf: { familie: 1 }, laune: 4, zaehle: 'laeden-ehrlich', tagebuch: `${L.wer} hat seine Uhr zurück. Er nennt dich jetzt Bruder.` } }, { wirkung: k => { const m = M(k, L); m.fund = 0; m.freund = 1; } }] });
const jagdNah = L => ({ wenn: k => L.vorn.some(id => traegt(k.s, X(id))) && (k.s.merk[L.mid] || {}).gesehen !== k.l.tag, r: 4, einmal: 'tag', sagt: '„Das kenne ich! Das hing gestern noch bei mir!“',
  wirkung: [{ wirkung: { tat: { was: `Mit Geklautem an ${L.name} vorbeigelaufen`, schwere: 8, zeuge: true }, jagd: { von: [L.fig, 'polizei'], n: 2, ruft: '¡Mío! ¡Eso es mío!', sek: 8, grund: 'Ladendiebstahl' } } }, { wirkung: k => { M(k, L).gesehen = k.l.tag; M(k, L).dieb = k.l.tag; } }] });
const figuren = PARZELLEN.map(L => ({ id: L.fig, name: L.wer, zeigName: true, tags: ['haendler', 'stadt'], look: L.look, tag: plan(L),
  nah: [jagdNah(L), { wenn: k => (k.s.merk[L.mid] || {}).dieb != null && offenJetzt(k, L), r: 4, sagt: 'Du! Hände dahin, wo ich sie sehe.', einmal: 'besuch' }, { wenn: { tut: 'wartet auf Kundschaft' }, r: 3, sagt: L.gruss, einmal: 'besuch' }],
  rede: gespraech(L, [
    ...(L.siesta ? [{ wenn: { tut: 'hält Siesta' }, sagt: ['Siesta. Um fünf wieder. Auch für dich.', 'Jetzt ist zu. Der Laden, die Augen, alles.'] }] : []),
    ...(L.flucht ? [{ wenn: { tut: FLUCHT }, sagt: k => `„Ich? Ich sitze hier nur. Die Tasche gehört meinem Cousin.“ ${k.l.ereignisse.includes(STREIFE) ? 'Solange die Streife da ist, gibt es hier nichts zu kaufen.' : ''}`, wahl: [
      rueckgabe(L),
      { text: 'Schon gut' }] }] : []),
    { wenn: k => !offenJetzt(k, L), sagt: zuText(L) }],
  L.decke ? [rueckgabe(L), { text: 'Gibt es das auch im Karton?', wenn: k => (M(k, L).kauf || 0) >= 3 && !k.s.flags['laeden-hinten'], sagt: '„Im Karton? Psst.“ Er sieht nach links, dann nach rechts. „Souvenir Imperio. Hinten. Sag, ich schicke dich.“', wirkung: { flag: { 'laeden-hinten': true }, kennt: 'stadt-laden' } }] : []) }));
// Leben an den Märkten: stehen abends am Hippiemarkt, morgens unter den Säulen
figuren.push({ id: 'laeden-marktleute', n: 6, versatz: 8, name: 'Leute vom Markt', tags: ['haendler', 'stadt'], look: { hand: 'tuete' },
  tag: [{ von: '05:30', weg: true }, { von: '07:15', ort: 'stadt.mercat-vell', tut: 'baut auf' }, { von: '14:10', weg: true }, { von: '18:40', ort: 'stadt.hippiemarkt', tut: 'baut auf', als: { hand: 'koffer' } }, { von: '19:00', ort: 'stadt.hippiemarkt', tut: 'steht am Stand' }, { von: '00:35', weg: true }],
  plausch: [['Wie läuft es?', 'Drei Traumfänger. Und einer hat gefragt, ob es die auch in Schwarz gibt.'], ['Morgen kommt ein Schiff.', 'Dann nehme ich die teuren Schilder mit.'], { wenn: { wetter: 'regen' }, zeilen: ['Planen drüber!', 'Die Batik läuft schon aus. In die Keramik.'] }],
  rede: [{ wenn: { tut: 'baut auf' }, sagt: ['Gleich. Erst muss der Tisch gerade stehen. Er steht nie gerade.', 'Fass mal mit an. Nein, das andere Ende.'] }, { sagt: ['Die Stände sind die mit den Lichterketten. Ich bin nur der Schwager.', 'Feilschen? Bei mir nicht. Ich verkaufe nichts, ich passe auf die Kasse auf.'] }] });

// ---------- Orte, Karten, Punkte ----------
const orte = {}, karten = {}, punkte = [];
for (const L of PARZELLEN) {
  orte[L.ort] = { name: L.name, offen: L.decke ? { zeit: ZEITEN[L.zeiten], nicht: { ereignis: STREIFE } } : ZEITEN[L.zeiten], zu: L.decke ? 'Die Decke ist weg. Der Händler kommt von elf bis zwei und ab sechs, wenn keine Streife in der Nähe ist.' : zuText(L),
    zugang: [{ wenn: k => !verbot(k, L), sonst: `Bei ${L.name} hast du Hausverbot. Morgen oder übermorgen ist das vergessen.` }] };
  karten[L.karte] = { name: L.name, ort: L.ort, text: `${L.art}. ${L.wink}`, warte: 0.3, warteText: 'Wird eingepackt. In Zeitung von vorgestern.', posten: L.waren.map(id => posten(L, id)) };
  punkte.push({ id: `laeden-auslage-${L.nr}`, ort: L.ort, platz: 'verkauf', i: L.decke ? 1 : 0, name: L.decke ? L.name : `Auslage · ${L.name}`, ...(L.decke ? { zeichne: { form: 'handtuch', farbe: L.decke, gross: true }, wenn: k => offenJetzt(k, L) } : { zeichen: 'hand', klein: true }), ohneMerk: true,
    rede: [{ sagt: k => auslageText(k, L), wahl: [{ text: 'Preise ansehen', wenn: k => offenJetzt(k, L), tun: { karte: L.karte } }, ...L.vorn.map(id => klauWahl(L, id)), { text: 'Weitergehen' }] }] });
  if (L.decke) { // die Decke: zwei Stücke liegen sichtbar darauf; bei Streife bleibt manchmal eins liegen
    punkte.push({ id: `laeden-decke-${L.nr}-a`, ort: L.ort, platz: 'verkauf', i: 0, passiv: true, zeichne: { form: 'tasche', farbe: '#C9A24A' }, wenn: k => offenJetzt(k, L) }, { id: `laeden-decke-${L.nr}-b`, ort: L.ort, platz: 'verkauf', i: 2, passiv: true, zeichne: { form: 'ring', farbe: '#D8DEE4' }, wenn: k => offenJetzt(k, L) });
    punkte.push({ id: `laeden-liegt-${L.nr}`, ort: L.ort, platz: 'verkauf', i: 2, name: 'Liegen geblieben', zeichen: 'lupe', ohneMerk: true, wenn: [{ ereignis: STREIFE, einmal: `laeden-liegt-${L.nr}` }, { zufall: [0.6, `laeden-liegt-${L.nr}`] }],
      rede: [{ sagt: `Wo eben noch die Decke lag, liegt eine einzelne Uhr. Sie tickt. ${L.wer} ist schon um die Ecke.`, wahl: [
        { text: 'Einstecken', sagt: 'Eingesteckt. Sie tickt in der Tasche weiter, etwas zu schnell.', wirkung: { gib: { [D('uhr-fake')]: 1 }, sammle: { [S]: D('uhr-fake') }, einmal: `laeden-liegt-${L.nr}`, merkeBei: { [L.mid]: { fund: '+1' } } } },
        { text: 'Liegen lassen', sagt: 'Die Uhr bleibt liegen. Eine Möwe sieht sie sich an.', wirkung: { einmal: `laeden-liegt-${L.nr}` } }] }] });
  }
}
for (const L of BUDEN) {
  const zeit = { zeit: ZEITEN[L.zeiten] };
  karten[L.karte] = { name: L.name, text: `${L.art}. ${L.wink}`, warte: 0.3, warteText: 'Wird in eine Tüte gesteckt, die schon einmal eine Tüte war.', posten: L.waren.map(id => posten(L, id, { wenn: zeit, sperre: `Der Stand ist nicht aufgebaut. Offen von ${zeitText(ZEITEN[L.zeiten])}.` })) };
  punkte.push({ id: L.mid, ort: L.ort, platz: 'stand', i: L.i, name: L.name, zeichen: 'hand', rede: gespraech(L, [{ wenn: { nicht: zeit }, sagt: `Hier steht ${L.name}: ${L.art}. Aufgebaut ist von ${zeitText(ZEITEN[L.zeiten])}.` }]) });
}
// Stadtplan: alle Läden stehen danach auf dem Plan
const dinge = Object.fromEntries(Object.entries(WAREN).map(([id, W]) => [D(id), W]));
dinge[D('stadtplan')] = { ...WAREN.stadtplan, benutzen: { bleibt: true, wirkung: { kennt: [...PARZELLEN.map(L => L.ort), 'stadt.hippiemarkt', 'stadt.mercat-vell', 'stadt.peixateria', 'stadt.placa-riba', 'stadt-laden'], dauert: 2 }, sagt: 'Aufgefaltet. Alle Läden stehen jetzt auf dem Plan. Norden weiterhin nicht.' } };
// Beute: dasselbe Stück ohne Bon. Micha (Paket markt) kauft es über Merkmal und Grundpreis, die Fahndung zieht es ein
for (const id of KLAUBAR) { const W = WAREN[id]; dinge[X(id)] = { ...W, name: `${W.name} (ohne Bon)`, text: `${W.text} Das Preisschild hängt noch dran.`, tags: [...W.tags, 'diebesgut', `markt-g-${W.g}`], hehler: Math.round(W.p * 0.4) }; }

const ereignisse = [
  { id: STREIFE, name: 'Streife bei den Decken', chance: 0.55, von: ['11:30', '23:30'], mal: 3, dauer: 14, still: true, ort: 'stadt.laden-19',
    wirkung: [{ wenn: { ort: PARZELLEN.filter(L => L.decke).map(L => L.ort) }, wirkung: { sagt: 'Ein Pfiff vom Ende der Promenade. Vier Schnüre, ein Ruck: Die Decke ist ein Bündel, der Händler ein Spaziergänger.', effekt: { art: 'ruft', text: '¡Agua, agua!', gruppe: true }, ton: 'pfeifen' } }] },
  { id: 'laeden-hippiemarkt', name: 'Hippiemarkt am Hafen', um: '19:00', dauer: 330, still: true, ort: 'stadt.hippiemarkt' },
  { id: 'laeden-mercat', name: 'Markt am Mercat Vell', um: '07:30', dauer: 390, still: true, ort: 'stadt.mercat-vell' },
];
// Kommt die echte Streife (Paket stadtleute: Merkmal polizei) an die Decke, während man davorsteht, rennt der Händler jetzt
export function minute(k) {
  if (k.karte !== 'stadt' || k.l.ereignisse.includes(STREIFE)) return;
  if (PARZELLEN.some(L => L.decke && k.orte.has(L.ort) && offenJetzt(k, L)) && k.nahe?.(['polizei'], 10)) wirke({ loese: { [STREIFE]: 12 }, sagt: 'Die Streife biegt um die Ecke. Vier Schnüre, ein Ruck: Die Decke ist ein Bündel.', ton: 'pfeifen' }, k);
}
export default { figuren, orte, karten, punkte, dinge, ereignisse,
  sprueche: [
    { wenn: { raum: 'stadt', ort: 'kind:laden' }, wer: 'hildegard', sagt: ['Nicht den ersten Preis. Nie den ersten Preis.', 'Fass nichts an, was wir nicht bezahlen können.'] },
    { wenn: { raum: 'stadt', ort: 'kind:laden' }, wer: 'christian', sagt: ['Das sind umgerechnet vierhundert Sats Marge pro Magnet. Respekt.', 'Hier ist nichts inklusive. Das ist der freie Markt.'] },
    { wenn: { raum: 'stadt', ort: 'kind:laden' }, wer: 'viktor', sagt: ['Gibt es hier irgendwo einen Stuhl?', 'Ohne ausgezeichneten Preis ist das rechtlich ein Basar.'] },
    { wenn: { raum: 'stadt', ort: 'kind:laden' }, wer: 'micha', sagt: ['Das bau ich dir aus drei Kronkorken nach.', 'Kartenzahlung? Bei dem Kabel? Niemals.'] },
    { wenn: { raum: 'stadt', ort: 'kind:laden' }, wer: 'ramona', sagt: ['Das war vorn am Hafen sechzig teurer. Ich schreibe mit.', 'Gibt es das auch in Pink?'] },
    { wenn: { ort: 'stadt.hippiemarkt', zeit: ['19:00', '00:30'] }, wer: 'viktor', sagt: 'Lichterketten. Alles hier hängt an einer Mehrfachsteckdose.' },
    { wenn: { ort: 'stadt.hippiemarkt', zeit: ['19:00', '00:30'] }, wer: 'hildegard', sagt: 'Selbst gehäkelt. Das sehe ich. Die dritte Reihe ist falsch.' },
  ] };
