// Ibiza-Welt, Paket „gegner“, Teil 5 und 6: das Fehdeheft (Stand, letzte Taten, offene Fälle, Waffenstillstand, was als Nächstes geht), „Man hört“ im
// Tagesprogramm und der Ersatzgegner: Ist kein zweiter Spieler da, spielen Krämers mit, im eigenen Fach und ohne eine einzige Nachricht.
import { wirke, rnd } from '../kern.js';
import { BEUTE, GRUENDE, ZETTEL, UMRAEUMEN, UEBERGABEN, RUETHER } from './tafeln.js';
import { P, feind, sende, soloZug, uhr, punkte, rechnung, frieden, ruhe, tasche, sperre, beute, vz, nrVon, fluegelVon, jetzt, KRAEMER, neu, liegen, kerbholz } from './hilfe.js';
import { KIND, STUNDE } from './online.js';
import { offener, tatort, hebAuf, taschenfund, annehmen, VERDACHT, FUND, KANN, kalt } from './faelle.js';
import { stand as taschenStand, wahlTasche, wannWieder, versteckOrt, weg, inDerHand, woHildegard, EIGENE_HILDEGARD } from './tasche.js';

export const stand = k => {
  const F = feind(k), a = punkte(F, F.ich), b = punkte(F, F.id), r = rechnung(F), fr = frieden(k, F), O = F.fach.offen?.[F.id];
  return [`Du ${a}, ${F.name} ${b}. ${a > b ? 'Du führst.' : a < b ? `${F.name} ${vz(F, 'führt', 'führen')}.` : 'Unentschieden.'}`,
    fr?.ja ? `Waffenstillstand, noch ${Math.max(1, Math.round((fr.bis - jetzt(k)) / STUNDE))} echte Stunden.` : r ? `Offene Rechnung: ${r}. Wer zurückschlägt, hat es leichter und bekommt einen Punkt mehr.` : O?.von === F.ich ? `${F.name} ${vz(F, 'hat', 'haben')} noch ${O.n} ${O.n === 1 ? 'Rechnung' : 'Rechnungen'} mit dir offen.` : 'Keine offenen Rechnungen.',
    taschenStand(k), F.solo ? (F.netz ? 'Vom anderen Spieler war hier noch nichts zu sehen. Bis dahin sind Krämers dran, die wissen es nur noch nicht.' : 'Kein Netz zum anderen Spieler. Solange spielst du gegen Krämers, das geht ohne.') : ''].filter(Boolean).join(' ');
};
const TAT = {
  bruch: N => [N.zur ? `hat ${BEUTE[N.g].name.replace(/^der /, 'den ')} zurückgeholt` : N.g ? `hat etwas mitgenommen (${BEUTE[N.g].name})` : '', N.u ? 'hat umgeräumt' : '', N.z ? 'hat einen Zettel dagelassen' : ''].filter(Boolean).join(', ') || 'war im Zimmer',
  unter: () => 'hat etwas untergeschoben', meld: N => `hat gemeldet: „${GRUENDE[N.g].text}“${N.o ? '' : ' (keiner hat es geglaubt)'}`, ueber: () => 'hat den Täter überführt', frieden: N => ['hat den Frieden gekündigt', 'hat Frieden angeboten', 'hat Frieden geschlossen'][N.j], tasche: N => ({ klau: 'hat Hildegards Handtasche entführt', zahl: 'hat das Lösegeld hingestellt', biete: 'hat gehandelt', fund: 'hat die Handtasche gefunden', hol: 'hat den Karton geholt' }[N.was] || 'hat wegen der Handtasche geschrieben') };
export function taten(k) { // die letzten vier: Eigenes mit Namen, Fremdes nur, was man selbst gesehen hat (wer es war, muss man herausfinden)
  const F = feind(k), t = N => { const h = Math.round((jetzt(k) - N.t) / STUNDE); return h < 1 ? 'eben' : h < 48 ? `vor ${h} Std.` : `vor ${Math.round(h / 24)} Tagen`; };
  const wahr = N => !['bruch', 'unter', 'meld'].includes(N.a) || N.ueb, heimlich = N => P(k).faelle.some(f => f.i === N.i && f.st === 'neu');
  const l = [...(F.fach.post?.[F.id] || []).filter(N => N.von === F.ich).map(N => ({ N, wer: 'Du' })), ...(F.fach.post?.[F.ich] || []).filter(N => N.von === F.id && !heimlich(N)).map(N => ({ N, wer: wahr(N) ? F.name : 'Jemand' }))].sort((a, b) => b.N.t - a.N.t).slice(0, 4);
  return l.length ? l.map(({ N, wer }) => `${wer} ${wer === 'Du' ? TAT[N.a](N).replace(/\bhat\b/g, 'hast').replace(/^war/, 'warst') : wer === 'Krämers' ? TAT[N.a](N).replace(/\bhat\b/g, 'haben') : TAT[N.a](N)}, ${t(N)}.`).join(' ') : 'Noch keine. Das Heft ist neu.';
}

// ---------- Was als Nächstes geht: dieselben Sätze im Heft und unter „Man hört“ ----------
export function schritte(k) { // [{ id, text, ort, wann, jetzt }]
  const p = P(k), F = feind(k), T = tasche(k, F), f = offener(k), out = [], z = (id, text, ort, wann = '', ja = true) => out.push({ id: `gegner-${id}`, text, ort, wann, jetzt: ja });
  if (p.faelle.some(x => x.st === 'neu')) z('neu', 'In 3102 stimmt etwas nicht. Sieh nach.', '@zimmer');
  if (inDerHand(k)) wannWieder(k) ? z('bringen', 'Hildegard ihre Handtasche bringen', woHildegard(k), 'heute noch') : z('verstecken', 'Ein Versteck für Hildegards Handtasche suchen (Stellen mit Lupe)', 'garten-palace', 'heute noch');
  if (T && T.von === F.ich && T.st === 'bezahlt') z('holen', `Das Lösegeld abholen, ${UEBERGABEN[T.u].name}`, UEBERGABEN[T.u].ort);
  if (T && T.von !== F.ich && T.st === 'weg') versteckOrt(k) ? z('fundort', 'Die Handtasche holen: Das Versteck ist bekannt', versteckOrt(k)) : z('suchzettel', 'Hinweise auf die Handtasche: Hildegard und der Suchzettel', 'lobby-palace.rezeption');
  if (taschenfund(k)) z('schwer', 'Deine Tasche ist schwerer als sonst. Fehdeheft aufschlagen, Tasche ausräumen.', '@zimmer');
  if (tatort(k)?.u) z('ordnung', '3102 wieder herrichten', '@zimmer');
  if (f && KANN(2)(k)) f.a === 'bruch' ? z('nachbar', 'Nebenan in 3104 fragen, wer da war', 'wing-3000.flur') : z('security', 'Die Security fragen, wer dich angeschwärzt hat', 'lobby-palace.rezeption');
  if (f && KANN(1)(k) && f.a !== 'bruch') z('theke', 'An der Rezeption nach dem Meldezettel fragen', 'lobby-palace.rezeption', '6:00 bis 23:30', k.l.min >= 360 && k.l.min < 1410);
  if (f && KANN(4)(k)) z('putz', 'Die Putzkolonne fragen, wann das war', 'wing-3000.flur', 'vormittags in den Fluren', k.l.min >= 540 && k.l.min < 780);
  return out;
}
export const gehoert = k => (P(k).los ? schritte(k).slice(0, 3) : []);
const IDEEN = k => { const F = feind(k), nr = nrVon(F.zimmer); return ruhe(k, F) ? 'Gerade nichts. Es ist Frieden. Ungewohnt.' : [
  sperre(k, 'bruch') ? '' : `Einbrechen: Zimmer ${nr}, Flügel ${fluegelVon(F.zimmer)}. Hinein mit einer Zweitkarte (Rezeption), hinter der Putzkolonne (10:30 bis 12:30) oder über den Balkon.`,
  `Unterschieben: Diebesgut in das Zimmer legen oder in der Lobby auf den Gepäckwagen.${beute(k).length ? '' : ' Du hast gerade keins. Am Buffet im La Sal liegen Vorlegelöffel.'}`,
  'Melden: an der Rezeption oder im Beschwerdekasten daneben. Nur was stimmt, wird sicher geglaubt.', weg(k) ? '' : wannWieder(k) ? 'Hildegards Handtasche: Sie hält sie gerade fest umklammert. Später wieder.' : 'Entführen: Hildegards Handtasche. ' + (EIGENE_HILDEGARD(k) ? 'Sie steht in 3102 auf dem Stuhl.' : 'Sie passt beim Mittagsschlaf (15:00 bis 17:00) am schlechtesten auf.')].filter(Boolean).join(' '); };

export const HEFT = [
  { id: 'stand', sagt: stand, wirkung: k => { P(k).los = true; anwesend(k); }, wahl: [
    { text: 'Meine Tasche ausräumen', wenn: k => !!taschenfund(k), wirkung: k => { k.zt = hebAuf(k, 1); }, weiter: 'fund' },
    { text: 'Was jetzt?', wenn: k => schritte(k).length > 0, weiter: 'jetzt' },
    ...wahlTasche,
    { text: 'Wer war das?', wenn: k => P(k).faelle.some(f => f.st === 'da'), weiter: 'verdacht' },
    { text: 'Was kann ich anstellen?', weiter: 'ideen' }, { text: 'Letzte Taten', weiter: 'taten' }, { text: 'Krieg und Frieden', weiter: 'frieden' }, { text: 'Zumachen' }] },
  { id: 'jetzt', nur: true, sagt: k => schritte(k).map(s => `${s.text}${s.wann ? ` (${s.wann})` : ''}.`.replace('..', '.')).join(' ') || 'Gerade nichts.', wahl: [{ text: 'Zurück', weiter: 'stand' }] },
  { id: 'ideen', nur: true, sagt: IDEEN, wahl: [{ text: k => `Zum Zimmer ${nrVon(feind(k).zimmer)} gehen`, wenn: k => !sperre(k, 'bruch'), wirkung: k => { const ort = `wing-${fluegelVon(feind(k).zimmer)}.flur`; wirke({ kennt: ort, reise: ort }, k); } }, { text: 'Zurück', weiter: 'stand' }] },
  { id: 'taten', nur: true, sagt: taten, wahl: [{ text: 'Zurück', weiter: 'stand' }] },
  { id: 'frieden', nur: true, sagt: k => { const F = feind(k), f = frieden(k, F); return f?.ja ? `Mit ${F.name} herrscht Frieden. Wer ihn bricht, verliert zwei Punkte.` : f ? (f.von === F.ich ? `Dein Angebot liegt bei ${F.name}. Bis eine Antwort kommt, gilt: aufpassen.` : `${F.name} ${vz(F, 'bietet', 'bieten')} Waffenstillstand an. ${vz(F, 'Zwei echte Tage', 'Zwei Stunden')}, alle offenen Rechnungen sind dann vom Tisch.`) : `Krieg. Ein Waffenstillstand hält ${vz(F, 'zwei echte Tage', 'zwei echte Stunden')}, wenn ${F.name} zustimm${vz(F, 't', 'en')}.`; }, wahl: [
    { text: 'Waffenstillstand anbieten', wenn: k => !frieden(k), wirkung: k => sende(k, { a: 'frieden', j: 1 }), sagt: 'Weißes Handtuch über dem Balkon. Rosa ging auch, sagt Hildegard.' },
    { text: 'Annehmen', wenn: k => { const f = frieden(k); return !!f && !f.ja && f.von !== feind(k).ich; }, wirkung: k => sende(k, { a: 'frieden', j: 2 }), sagt: 'Handschlag über Funk. Alle Rechnungen sind bezahlt.' },
    { text: 'Den Frieden kündigen (kostet zwei Punkte)', wenn: k => ruhe(k, feind(k)), wirkung: k => sende(k, { a: 'frieden', j: 0 }), sagt: 'Das weiße Handtuch ist wieder ein Handtuch.' }, { text: 'Zurück', weiter: 'stand' }] },
  FUND, VERDACHT];

// Dem anderen zeigen, dass man da ist: sobald einer von beiden das Heft aufgeschlagen hat, einmal in zwanzig Stunden
// und wenn sich sein Kerbholz oder seine Liegen geändert haben, frühestens nach drei: Danach richtet sich, was der andere im Zimmer liest und melden kann
export function anwesend(k) {
  const p = P(k), on = k.env?.online, ich = on?.ich?.(), roh = ich?.length === 43 ? on.fach?.(KIND) : null, t = jetzt(k);
  if (!roh || (!p.los && !Object.keys(roh.wer || {}).some(id => id !== ich))) return;
  const W = roh.wer?.[ich], l = Math.min(999, liegen(k)), m = kerbholz(k);
  if (p.ab.length || t - (W?.t || 0) < (W && (W.l !== l || W.m !== m) ? 3 : 20) * STUNDE) return;
  p.ab.push({ t, d: { a: 'da', l, m, i: Math.max(Math.floor(t / 1000), p.lief + 1) }, n: 0, um: 0 }); p.lief = p.ab[0].d.i; neu(k);
}

// ---------- Krämers als Gegner ----------
const wuerfel = (k, salz) => rnd(uhr(k), salz);
const KR = { s: 7, r: RUETHER[0] };
export function kraemerZug(k) { // ein Zug, wenn seine Zeit gekommen ist
  const F = feind(k), p = P(k), ki = p.ki;
  if (!F.solo || !p.los || p.drin) return;
  if (!ki.ab) ki.ab = uhr(k, 90);
  if (uhr(k) < ki.ab) return;
  const T = tasche(k, F), fr = frieden(k, F), w = wuerfel(k, 1), dran = min => { ki.ab = uhr(k, min); };
  if (fr && !fr.ja && fr.von === F.ich) { soloZug(k, { a: 'frieden', j: 2 }); return dran(60); }
  if (T?.von === F.ich) { // sie wollen die Tasche zurück: handeln, zahlen, Falle, suchen. Steht der Karton, warten sie
    if (T.st === 'weg') soloZug(k, w < 0.3 && !T.gebot && !T.nein && T.m > 2 ? { a: 'tasche', was: 'biete', g: T.m / 2 } : w < 0.75 ? { a: 'tasche', was: 'zahl', f: wuerfel(k, 2) < 0.35 ? 1 : 0 } : wuerfel(k, 3) < 0.4 ? { a: 'tasche', was: 'fund', v: T.v } : { a: 'tasche', was: 'zahl', f: 0 });
    return dran(60);
  }
  if (T) { // sie haben sie
    if (T.gebot) soloZug(k, { a: 'tasche', was: w < 0.6 ? 'nimm' : 'nein' });
    else if (T.st === 'bezahlt') soloZug(k, T.falle && w < 0.4 ? { a: 'tasche', was: 'platzt', u: (T.u + 1) % UEBERGABEN.length } : { a: 'tasche', was: 'hol' });
    return dran(45);
  }
  if (fr?.ja || p.faelle.some(f => f.st !== 'zu' && !kalt(k, f)) || p.besuch || inDerHand(k)) return dran(120); // eins nach dem anderen, aber wer nichts klärt, wird nicht ewig verschont
  const zug = [() => ({ a: 'bruch', ...KR, w: 1, g: 0, u: 4, z: 1 + Math.floor(wuerfel(k, 4) * (ZETTEL.length - 1)), b: '', bo: 0 }), () => ({ a: 'meld', ...KR, g: 5, o: 1 }), () => ({ a: 'tasche', was: 'klau', v: Math.floor(wuerfel(k, 5) * 14), g: 4, u: Math.floor(wuerfel(k, 6) * 4) }),
    () => ({ a: 'bruch', ...KR, w: 0, g: 1 + Math.floor(wuerfel(k, 7) * (BEUTE.length - 1)), u: 1 + Math.floor(wuerfel(k, 8) * (UMRAEUMEN.length - 1)), z: 0, b: '', bo: 0 }), () => ({ a: 'unter', ...KR, b: 'gegner-loeffel' })];
  const Z = zug[ki.n++ % zug.length]();
  soloZug(k, Z); dran(Z.a === 'tasche' ? 60 : 1000); // etwa einmal am Urlaubstag
}
// Auch zu zweit lüften Krämers gelegentlich: Sonst wäre jeder Verdacht schon die Lösung
export function fremderFall(k) {
  const F = feind(k), p = P(k);
  if (F.solo || !p.los || k.l.tag % 4 !== 2 || p.faelle.some(f => f.st !== 'zu')) return;
  annehmen(k, F, { a: 'bruch', i: Math.floor(jetzt(k) / 1000), von: KRAEMER, name: 'Krämers', t: jetzt(k), ...KR, w: 1, g: 0, u: 4, z: 3, b: '', bo: 0 });
}
