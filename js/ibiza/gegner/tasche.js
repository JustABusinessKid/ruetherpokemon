// Ibiza-Welt, Paket „gegner“, Teil 4: Hildegards Handtasche. Es gibt sie einmal für beide Spieler (Fach tasche, online.js). Einer nimmt sie mit und
// versteckt sie, der andere bekommt einen Brief: Dosenbier gegen Tasche. Zahlen, handeln, suchen oder eine Falle stellen. Solange sie weg ist, sucht
// Hildegard sie in BEIDEN Welten, und Kekse gibt es keine. Meldet sich keiner, findet sie sie nach der Frist selbst; Bier kommt immer zurück.
import { wirke, gib, nimm, hat, gilt, minuten } from '../kern.js';
import { VERSTECKE, UEBERGABEN, MENGEN } from './tafeln.js';
import { P, feind, sende, sag, buch, tasche, jetzt, sperre, ruhe, vz, werHat } from './hilfe.js';
import { STUNDE } from './online.js';

const HT = 'gegner-handtasche', HI = 'familie-hildegard', SUCHE = 'gegner-suche';
const bier = n => `${n} Dosenbier`;
export const inDerHand = k => hat(k.s, HT) > 0;
export const weg = k => inDerHand(k) || !!tasche(k);                        // Hildegard hat sie nicht (für jeden der beiden Spieler wahr)
const meine = k => { const T = tasche(k); return T && T.von === feind(k).ich ? T : null; };      // ich habe sie entführt
const fremde = k => { const T = tasche(k); return T && T.von !== feind(k).ich ? T : null; };     // der andere hat sie
const frist = (k, T) => { const h = Math.max(0, (T.bis - jetzt(k)) / STUNDE); return h >= 1.5 ? `noch ${Math.round(h)} echte Stunden` : `noch ${Math.max(1, Math.round(h * 60))} echte Minuten`; };
const amt = k => (P(k).tasche ||= { i: 0, taeter: false, bier: 0, h: 0, such: 0, geschaut: false });
export const wannWieder = k => { const T = feind(k).fach.tasche, ab = T && !tasche(k) ? (T.et ?? T.bis) + (feind(k).solo ? STUNDE / 4 : 6 * STUNDE) : 0; return Math.max(0, ab - jetzt(k)); };

// ---------- Hinweise auf das Versteck ----------
export function hinweis(k, nr) { const T = fremde(k), a = T && amt(k); if (!a) return ''; a.h |= 1 << nr; const V = VERSTECKE[T.v]; if (a.h === 7) wirke({ kennt: V.ort }, k); return V.h[nr]; }
export const hinweise = k => { const T = fremde(k), h = P(k).tasche?.h || 0; return T ? VERSTECKE[T.v].h.filter((_, i) => h >> i & 1) : []; };
export const versteckOrt = k => { const T = fremde(k); return T && (P(k).tasche?.h || 0) & 4 ? VERSTECKE[T.v].ort : null; };

// ---------- Stand aus dem Fach nachziehen (jede Urlaubsminute) ----------
const ENDE = {
  bezahlt: { t: k => `Das Dosenbier ist deins, die Handtasche steht wieder neben Hildegard. Sie hat dreimal nachgezählt.`, o: k => `Die Handtasche ist wieder da. ${werHat(feind(k))} das Bier, du hast Hildegards Dank. Der hält länger.` },
  falle: { t: k => `In den Dosen war Wasser. Hinter dem Busch ${vz(feind(k), 'stand', 'standen')} ${feind(k).name}. Hildegard hat ihre Tasche wieder, und du hast nichts.`, o: k => `Die Falle ist zugeschnappt: ${werHat(feind(k))} Dosen voll Wasser nach Hause getragen. Hildegard hat ihre Tasche wieder.` },
  fund: { t: k => `${werHat(feind(k))} das Versteck gefunden. Die Handtasche ist weg, das Lösegeld auch.`, o: () => '' },
  zurueck: { t: () => '', o: k => `${werHat(feind(k))} die Handtasche zurückgebracht. „Gefunden“, angeblich.` },
  hildegard: { t: () => 'Die Frist ist um. Hildegard hat ihre Handtasche selbst gefunden. Sie hat einen Stuhl daneben gestellt und wartet, wer sie holen kommt.', o: () => 'Hildegard hat ihre Handtasche selbst gefunden. „Man muss nur da suchen, wo ein Dummkopf sie verstecken würde.“' } };
export function minute(k) {
  const F = feind(k), p = P(k), T = F.fach.tasche, a = p.tasche, da = tasche(k, F);
  const zurueck = () => { if (a.bier) { gib(k.s, 'dosenbier', a.bier); sag(k, `${bier(a.bier)} zurück im Rucksack.`); a.bier = 0; } };
  if (da && da.i !== a?.i) { // neu: von mir (eben versteckt) oder vom anderen
    if (a?.i) zurueck();
    p.tasche = { ...(a && !a.i ? a : { bier: 0, h: 0, such: 0, geschaut: false }), i: da.i, taeter: da.von === F.ich }; p.los = true;
    if (!p.tasche.taeter) { p.tasche.h |= 1; sag(k, `Unter der Tür liegt ein Brief: „Handtasche. ${bier(da.m)}. Kein Personal.“ Mit Foto. Alles Weitere im Fehdeheft.`); buch(k, `${werHat(F)} Hildegards Handtasche entführt. Lösegeld: ${bier(da.m)}.`); }
    if (inDerHand(k)) { nimm(k.s, HT, 1); if (!p.tasche.taeter) sag(k, 'In deiner Tasche steckt die falsche: innen steht „Mrs. Higgins“. Die echte war schneller weg.'); }
  } else if (a?.i && !da) {
    if (T?.i === a.i) { const art = T.ende || 'hildegard'; sag(k, ENDE[art][a.taeter ? 't' : 'o'](k)); if (!a.taeter && art === 'bezahlt') { a.bier = 0; wirke({ ruf: { familie: 4 }, gib: { 'gegner-keks': 1 } }, k); } if (art !== 'fund' || a.taeter) buch(k, 'Hildegard hat ihre Handtasche wieder.'); }
    zurueck();
    p.tasche = null;
  } else if (da && a && !a.taeter && a.bier && da.st === 'weg') { zurueck(); sag(k, `Die Übergabe ist geplatzt. Neuer Ort: ${UEBERGABEN[da.u].name}.`); }
  // Hildegards Tag: Solange die Tasche weg ist, läuft in dieser Welt die Suche (ihr Plan fragt danach, index.js)
  const sucht = k.l.ereignisse.includes(SUCHE);
  if (weg(k) && !sucht && k.l.min >= 540 && k.l.min < 1290) wirke({ loese: { [SUCHE]: 1300 - Math.floor(k.l.min) } }, k); else if (!weg(k) && sucht) wirke({ loeseAus: SUCHE }, k);
}
export function tag(k) { // Wer sie über Nacht behält, statt sie zu verstecken oder abzugeben, hat Hildegard unterschätzt
  if (!inDerHand(k)) return;
  nimm(k.s, HT, 1); wirke({ ruf: { familie: -2 }, tagebuch: 'Hildegard hat ihre Handtasche in deinem Rucksack gefunden.' }, k);
  sag(k, 'Hildegard hat ihre Handtasche in deinem Rucksack gefunden. „Danke fürs Tragen.“ Danach war es sehr lange still.');
}
export function post(k, F, N) { // Nachrichten zur laufenden Entführung (die erste und das Ende erzählt minute)
  const T = tasche(k, F), wo = T && UEBERGABEN[T.u].name;
  if (N.was === 'zahl') sag(k, `${werHat(F)} geliefert. ${T ? `${bier(T.m)} stehen ${wo}. Abholen.` : ''}`);
  if (N.was === 'biete') sag(k, `Gegenangebot von ${F.name}: ${bier(N.g || 1)}. Antworten kannst du im Fehdeheft.`);
  if (N.was === 'nimm') sag(k, `${F.name}: Abgemacht. ${T ? `${bier(T.m)}, ${wo}.` : ''}`);
  if (N.was === 'nein') sag(k, `${F.name}: Nein. ${T ? `Es bleibt bei ${bier(T.m)}.` : ''}`);
}

// ---------- Hildegard ----------
function griff(k, gut) { if (gut) { gib(k.s, HT, 1); P(k).los = true; wirke({ tat: { was: 'Hildegards Handtasche mitgenommen', schwere: 10, zeuge: false }, tagebuch: 'Hildegards Handtasche unterm Arm. Jetzt schnell ein Versteck, bevor der Tag um ist.' }, k); } }
const belohnung = k => { nimm(k.s, HT, 1); wirke({ gib: { 'gegner-keks': 3 }, ruf: { familie: 5 }, laune: 8, tagebuch: 'Hildegard ihre Handtasche gebracht. Drei Kekse.' }, k); };
const darf = k => P(k).los && !weg(k) && !ruhe(k, feind(k)) && !wannWieder(k) && !sperre(k, 'tasche');
export const HILDEGARD = {
  figur: HI,
  tag: [ // nur an Tagen, an denen die Suche läuft: sie sitzt nicht, sie sucht
    ...['09:00', '10:30'].map(von => ({ von, ort: 'lobby-palace.rezeption', platz: 'theke', wenn: { ereignis: SUCHE }, tut: 'meldet an der Rezeption eine Entführung' })), { von: '13:00', ort: 'pool-palace', wenn: { ereignis: SUCHE, wetter: 'schoen' }, tut: 'sieht unter jeder Liege nach' }, { von: '13:00', ort: 'lobby-palace.lounge', wenn: { ereignis: SUCHE }, tut: 'sieht unter jedem Sessel nach' },
    { von: '15:00', ort: 'lobby-palace.sitzgruppe', wenn: { ereignis: SUCHE }, tut: 'verhört die Familie' }, { von: '17:00', ort: 'garten-palace', wenn: { ereignis: SUCHE, wetter: 'schoen' }, tut: 'durchsucht den Garten' }, { von: '17:00', ort: 'lobby-palace.rezeption', wenn: { ereignis: SUCHE }, tut: 'fragt an der Rezeption nach' }, { von: '20:00', ort: 'lobby-palace.sitzgruppe', wenn: { ereignis: SUCHE }, tut: 'sitzt da und sieht jeden an' }],
  nah: [
    { wenn: k => inDerHand(k), r: 3, sagt: 'Was trägst du da unterm Arm? Ach so. Ein Handtuch. Eckig.', einmal: 'besuch', wirkung: { laune: -2 } },
    { wenn: k => !!meine(k), r: 6, kommt: true, sagt: 'Meine Handtasche ist WEG! Und du guckst so.', einmal: 'tag', wirkung: { laune: -4 } },
    { wenn: weg, r: 6, kommt: true, sagt: 'Meine Handtasche ist WEG! Mit allem! Mit den Keksen!', einmal: 'tag', wirkung: { laune: -3 } },
    { wenn: weg, r: 4, sagt: ['Hast du sie gesehen? Braun. Mit Bügel.', 'Keiner geht hier weg.', 'Ich zähle jetzt die, die nicht suchen.'], einmal: 'besuch' }],
  wahl: [
    { vorn: true, text: 'Hier ist deine Handtasche', wenn: { hat: HT }, wirkung: belohnung, sagt: 'Sie macht sie auf. Sie zählt. Sie macht sie zu. „Es fehlt nichts.“ Pause. „Wo war sie?“ Pause. „Ich will es nicht wissen.“ Du bekommst drei Kekse.' },
    { vorn: true, text: 'Wie ist das mit der Handtasche passiert?', wenn: k => !!fremde(k) && !((P(k).tasche?.h || 0) & 2), wirkung: k => { k.zt = hinweis(k, 1); }, sagt: k => `„Ich habe eine Sekunde weggesehen. EINE. Und ich habe herumgefragt.“ Sie senkt die Stimme. „${k.zt}“`, dauert: 5 },
    { vorn: true, text: 'Weißt du schon, wer es war?', wenn: k => !!meine(k), chance: { kunst: 'bluff', basis: 0.6 }, gut: { sagt: '„Ein Profi. Handschuhe. Organisiert.“ Sie meint dich. Sie weiß es nur nicht.', wirkung: { laune: 3 } }, schlecht: { sagt: '„Du hast Krümel am Hemd. Kekskrümel.“ Sie sieht dich sehr lange an.', wirkung: { ruf: { familie: -2 }, laune: -4 } } },
    { text: 'Hast du einen Keks?', wenn: [k => !weg(k), { einmal: 'gegner-keks-heute' }], wirkung: { gib: { 'gegner-keks': 1 }, einmal: 'gegner-keks-heute' }, sagt: 'Die Handtasche geht auf. Ein Keks kommt heraus. Die Handtasche geht zu. „Nicht vor dem Essen.“' },
    { text: 'Hast du einen Keks?', wenn: weg, wirkung: { laune: -3 }, sagt: '„Die Kekse sind in der Handtasche. Die Handtasche ist weg. Es gibt keine Kekse. Für niemanden. Bis sie wieder da ist.“' },
    { text: 'Ihre Handtasche mitnehmen', wenn: darf, weiter: 'gegner-griff' }],
  rede: [{ id: 'gegner-griff', nur: true, sagt: k => `Die Handtasche steht neben ihr. Braun, mit Bügel, schwer wie ein Kleinwagen. Wer sie hat, kann von ${feind(k).name} Lösegeld verlangen.`, wahl: [
    { text: '„Hildegard, am Buffet gibt es frische Waffeln!“', wenn: { einmal: 'gegner-griff-heute' }, zeige: 'immer', sperre: 'Heute hat sie die Hand auf dem Bügel. Morgen wieder.', wirkung: { einmal: 'gegner-griff-heute' }, chance: { kunst: 'bluff', basis: 0.6, zustand: { 'gegner-rechnung': 0.15, betrunken: -0.2 } }, gut: { sagt: 'Sie steht schon. Die Tasche steht noch. Jetzt nicht mehr. Such ein Versteck, das der andere nicht kennt: Stellen mit einer Lupe, überall auf der Anlage. Heute noch.', wirkung: k => griff(k, true) }, schlecht: { sagt: '„Waffeln sind mittwochs.“ Sie zieht die Tasche näher heran. Heute wird das nichts mehr.', wirkung: { ruf: { familie: -1 } } } },
    { text: 'Leise zugreifen, während sie die Augen ausruht', wenn: [{ einmal: 'gegner-griff-heute' }, { tut: ['hält Siesta mit einem Auge', 'hält Siesta im Sessel'] }], zeige: 'immer', sperre: 'Sie schaut dich direkt an. Siesta hält sie von 15:00 bis 17:00.', wirkung: { einmal: 'gegner-griff-heute' }, chance: { basis: 0.85, zustand: { voll: -0.4 } }, gut: { sagt: 'Ein Auge ist offen. Es ist das falsche. Du hast sie. Jetzt ein Versteck: Stellen mit einer Lupe, überall auf der Anlage. Heute noch.', wirkung: k => griff(k, true) }, schlecht: { sagt: '„Finger weg.“ Sie hat die Augen nicht einmal aufgemacht.', wirkung: { ruf: { familie: -2 } } } },
    { text: 'Lieber nicht' }] }] };
export const woHildegard = k => { // wo sie heute gerade sucht
  if (EIGENE_HILDEGARD(k)) return '@zimmer';
  const l = HILDEGARD.tag.filter(e => minuten(e.von) <= k.l.min && gilt(e.wenn, k)); return l.find(e => e.von === l.at(-1).von)?.ort || 'lobby-palace.sitzgruppe'; };
export const EIGENE_HILDEGARD = k => k.team.includes('hildegard');         // reist sie selbst mit, steht sie nicht als Figur herum: dann liegt die Tasche in 3102 auf dem Stuhl

// ---------- Verstecke ----------
const lauf = { v: 0, m: 0 };                                                // Versteck und Menge, vom ersten Blatt des Gesprächs zum zweiten
function verstecke(k, u) {
  if (!inDerHand(k) || !sende(k, { a: 'tasche', was: 'klau', v: lauf.v, g: lauf.m, u })) return;
  nimm(k.s, HT, 1); minute(k);
  const T = meine(k);
  k.zt = T ? `Der Brief ist unterwegs: ${bier(T.m)}, ${UEBERGABEN[T.u].name}. ${frist(k, T)[0].toUpperCase()}${frist(k, T).slice(1)}. Im Fehdeheft siehst du, was ${feind(k).name} ${vz(feind(k), 'macht', 'machen')}.` : 'Zu spät. Jemand war schneller, das hier ist nur eine ähnliche.';
}
const versteck = (V, i) => ({ id: `gegner-versteck-${i}`, ort: V.ort, platz: V.platz, i: V.i, name: 'Gutes Versteck', zeichen: 'lupe', klein: true, ohneMerk: true, wenn: k => inDerHand(k) ? !tasche(k) && !wannWieder(k) : !!tasche(k) && tasche(k).st === 'weg' && (!!fremde(k) || meine(k)?.v === i), rede: [
  { wenn: k => inDerHand(k), sagt: 'Hier passt eine Handtasche hin. Wie viel ist sie wert?', wahl: [...MENGEN.map(m => ({ text: `${bier(m)} verlangen`, wirkung: () => { lauf.v = i; lauf.m = m; }, weiter: 'wo' })), { text: 'Doch nicht hier' }] },
  { wenn: k => !!meine(k), sagt: 'Die Handtasche ist noch da. Sie sieht dich vorwurfsvoll an.', wahl: [{ text: 'Zurückgeben, bevor es schlimmer wird', wirkung: k => { sende(k, { a: 'tasche', was: 'zurueck' }); minute(k); wirke({ ruf: { familie: 1 } }, k); }, sagt: '„Gefunden“, sagst du. Hildegard sagt nichts. Es ist die Art Nichts, die man hört.' }, { text: 'Weitergehen' }] },
  { wenn: k => !!((P(k).tasche?.such || 0) >> i & 1), sagt: 'Hier hast du schon gesucht. Sie ist nicht nachgewachsen.', wahl: [{ text: 'Weitergehen' }] },
  { sagt: k => `Hier könnte sie sein. Oder hundert andere Sachen. ${hinweise(k).at(-1) || ''}`.trim(), wahl: [
    { text: 'Alles absuchen (10 Minuten)', dauert: 10, wirkung: k => suche(k, i), sagt: k => k.zt }, { text: 'Weitergehen' }] },
  { id: 'wo', nur: true, sagt: 'Und wo soll das Bier stehen?', wahl: UEBERGABEN.map((U, u) => ({ text: U.name[0].toUpperCase() + U.name.slice(1), wirkung: k => verstecke(k, u), sagt: k => k.zt })) }] });
function suche(k, i) {
  const T = fremde(k), a = amt(k);
  if (!T) return void (k.zt = 'Hier liegt nichts mehr.');
  if (T.v !== i) { a.such |= 1 << i; k.zt = 'Ein Korken, eine Sonnenbrille mit einem Glas, keine Handtasche.'; return; }
  if (T.st !== 'weg' || !sende(k, { a: 'tasche', was: 'fund', v: i })) return void (k.zt = 'Hier liegt nichts mehr.');
  gib(k.s, HT, 1); minute(k);
  wirke({ laune: 8, tagebuch: `Hildegards Handtasche gefunden: ${VERSTECKE[i].h[2]}` }, k);
  k.zt = 'Da ist sie. Braun, mit Bügel, beleidigt. Bring sie Hildegard, heute noch.';
}

// ---------- Übergabe ----------
const uebergabe = (U, u) => ({ id: `gegner-uebergabe-${u}`, ort: U.ort, platz: 'treff', name: 'Übergabeort', zeichen: 'dose', ohneMerk: true, wenn: k => tasche(k)?.u === u && (fremde(k)?.st === 'weg' || meine(k)?.st === 'bezahlt'), rede: [
  { wenn: k => !!meine(k), sagt: k => `Da steht ein Karton. Darin ${bier(meine(k).m)}, von außen gesehen.`, wahl: [
    { text: 'Den Karton nehmen', wirkung: k => holen(k), sagt: k => k.zt },
    { text: 'Erst eine halbe Stunde aus dem Gebüsch zusehen', wenn: k => !P(k).tasche?.geschaut, dauert: 30, wirkung: k => { amt(k).geschaut = true; k.zt = meine(k).falle && k.rng() < 0.75 ? 'Der Busch gegenüber niest. Der Karton klingt beim Anstoßen nach Wasser. Das ist eine Falle.' : 'Eine Möwe. Ein Jogger. Dieselbe Möwe. Sieht sauber aus.'; }, sagt: k => k.zt },
    { text: 'Absagen und einen neuen Ort nennen', wirkung: k => { sende(k, { a: 'tasche', was: 'platzt', u: (u + 1) % UEBERGABEN.length }); amt(k).geschaut = false; }, sagt: `Der Karton bleibt stehen. Neuer Ort: ${UEBERGABEN[(u + 1) % UEBERGABEN.length].name}.` }, { text: 'Weitergehen' }] },
  { sagt: k => `Hier soll das Lösegeld hin: ${bier(fremde(k).m)}. ${frist(k, fremde(k))[0].toUpperCase()}${frist(k, fremde(k)).slice(1)}.`, wahl: [
    { text: k => `${bier(fremde(k).m)} hinstellen`, wenn: k => hat(k.s, 'dosenbier') >= fremde(k).m, zeige: 'immer', sperre: 'So viel Dosenbier hast du nicht dabei. Ein Gegenangebot geht im Fehdeheft, suchen geht immer.', wirkung: k => { const n = fremde(k).m; nimm(k.s, 'dosenbier', n); amt(k).bier = n; sende(k, { a: 'tasche', was: 'zahl', f: 0 }); }, sagt: 'Der Karton steht. Du gehst, ohne dich umzudrehen. Fast ohne.' },
    { text: 'Eine Falle stellen: Dosen mit Wasser, dann ab ins Gebüsch', dauert: 15, wirkung: k => sende(k, { a: 'tasche', was: 'zahl', f: 1 }), sagt: k => `Aus der Ferne sieht es nach Bier aus. Wenn ${feind(k).name} ${vz(feind(k), 'zugreift', 'zugreifen')}, hast du gewonnen. Wer genau hinsieht, merkt es.` }, { text: 'Weitergehen' }] }] });
function holen(k) {
  const T = meine(k), n = T.m, falle = T.falle;
  if (!sende(k, { a: 'tasche', was: 'hol' })) return void (k.zt = 'Der Karton klemmt.');
  if (!falle) wirke({ gib: { dosenbier: n }, laune: 6 }, k); else wirke({ laune: -6 }, k);
  k.zt = falle ? 'Schwer. Zu schwer. Wasser. Aus dem Gebüsch klatscht jemand, langsam.' : `${bier(n)}. Lauwarm, wie es sich gehört. Die Handtasche bringt der Page zurück.`;
  minute(k);
}

// ---------- Heft: was ich mit der laufenden Entführung tun kann ----------
export const stand = k => {
  const T = tasche(k), F = feind(k);
  if (inDerHand(k)) return wannWieder(k) ? 'Du hast Hildegards Handtasche gefunden. Bring sie ihr, heute noch.' : 'Du hast Hildegards Handtasche im Rucksack. Versteck sie heute noch an einer Stelle mit Lupe, oder gib sie ihr zurück.';
  if (!T) return '';
  if (T.von === F.ich) return T.st === 'bezahlt' ? `Handtasche: Das Lösegeld steht bereit, ${UEBERGABEN[T.u].name} (${frist(k, T)}).` : `Handtasche: versteckt. Du verlangst ${bier(T.m)}, ${UEBERGABEN[T.u].name}. ${T.gebot ? `${F.name} ${vz(F, 'bietet', 'bieten')} ${T.gebot}.` : `Warten auf ${F.name}.`} Meldet sich keiner, findet Hildegard sie selbst (${frist(k, T)}).`;
  return T.st === 'bezahlt' ? `Handtasche: Dein Karton steht ${UEBERGABEN[T.u].name}. ${F.name} ${vz(F, 'ist', 'sind')} dran (${frist(k, T)}).` : `Handtasche: ${F.name} ${vz(F, 'verlangt', 'verlangen')} ${bier(T.m)}, ${UEBERGABEN[T.u].name} (${frist(k, T)}).${T.nein ? ' Handeln: abgelehnt.' : T.gebot ? ` Dein Angebot: ${T.gebot}.` : ''} Hinweise: ${hinweise(k).join(' ')}${hinweise(k).length < 3 ? ' Mehr wissen Hildegard und der Suchzettel in der Lobby.' : ''}`;
};
const wahlTasche = [
  { text: k => `Handtasche: ${Math.max(1, Math.floor(fremde(k).m / 2))} Dosenbier bieten`, wenn: k => fremde(k)?.st === 'weg' && !fremde(k).gebot && !fremde(k).nein, wirkung: k => sende(k, { a: 'tasche', was: 'biete', g: Math.max(1, Math.floor(fremde(k).m / 2)) }), sagt: 'Der Zettel ist unterwegs. Suchen kannst du trotzdem.' },
  { text: k => `Handtasche: ${meine(k).gebot} Dosenbier annehmen`, wenn: k => !!meine(k)?.gebot, wirkung: k => sende(k, { a: 'tasche', was: 'nimm' }), sagt: 'Abgemacht. Jetzt muss geliefert werden.' },
  { text: 'Handtasche: Angebot ablehnen', wenn: k => !!meine(k)?.gebot, wirkung: k => sende(k, { a: 'tasche', was: 'nein' }), sagt: 'Nein ist auch ein Satz.' }];
export { wahlTasche };

export const punkteTasche = [
  ...VERSTECKE.map(versteck), ...UEBERGABEN.map(uebergabe),
  { id: 'gegner-suchzettel', karte: 'lobby-palace', at: [29, 25], name: 'Suchzettel', zeichen: 'ausruf', ohneMerk: true, zeichne: { form: 'brief', farbe: '#FFFFFF' }, wenn: weg, rede: [
    { wenn: k => !!fremde(k) && !((P(k).tasche?.h || 0) & 4), wirkung: k => { k.zt = hinweis(k, 2); }, sagt: k => `„VERMISST: Handtasche, braun, mit Bügel. Inhalt geht keinen etwas an. H. Rüther, 3102.“ Darunter mit Kuli: „Gesehen! ${VERSTECKE[fremde(k).v].h[2]}“`, wahl: [{ text: 'Das reicht', wirkung: k => { const o = versteckOrt(k); if (o) wirke({ kennt: o }, k); } }] },
    { wenn: k => !!meine(k) && !k.s.flags['gegner-zettel-ab'], sagt: '„VERMISST: Handtasche, braun, mit Bügel. H. Rüther, 3102.“ Das H ist durch das Papier gedrückt.', wahl: [{ text: 'Mit ernster Miene nicken', sagt: 'Ein Herr nickt mit. „Schlimm, so etwas.“ Schlimm, sagst du.' }, { text: 'Weitergehen' }] },
    { sagt: '„VERMISST: Handtasche, braun, mit Bügel. H. Rüther, 3102.“ Der Zettel hängt gerade. Sie hat nachgemessen.', wahl: [{ text: 'Weitergehen' }] }] },
  { id: 'gegner-stuhl', ort: '@zimmer', platz: 'sitz', name: 'Hildegards Handtasche', zeichen: 'hand', ohneMerk: true, zeichne: { form: 'tasche', farbe: '#8A5D36' }, wenn: k => EIGENE_HILDEGARD(k) && (darf(k) || inDerHand(k)), rede: [
    { wenn: { hat: HT }, sagt: 'Hier stand sie. Der Stuhl hat einen Abdruck.', wahl: [{ text: 'Zurückstellen', wirkung: belohnung, sagt: 'Hildegard zählt nach. Es fehlt nichts. Drei Kekse.' }, { text: 'Weitergehen' }] },
    { sagt: 'Hildegards Handtasche. Sie selbst sieht gerade nach, ob der Schrank richtig zu ist.', wahl: [{ text: 'Mitnehmen', wenn: { einmal: 'gegner-griff-heute' }, zeige: 'immer', sperre: 'Heute hat sie die Hand auf dem Bügel. Morgen wieder.', wirkung: { einmal: 'gegner-griff-heute' }, chance: { basis: 0.7, zustand: { 'gegner-rechnung': 0.15 } }, gut: { sagt: 'Der Schrank war richtig zu. Die Tasche ist weg. Jetzt ein Versteck: Stellen mit einer Lupe, überall auf der Anlage. Heute noch.', wirkung: k => griff(k, true) }, schlecht: { sagt: '„Die trage ich selbst.“ Schade.' } }, { text: 'Stehen lassen' }] }] }];
