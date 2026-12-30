// Park-Welt, Paket „nacht“: die Evakuierungsübung um zwei und die Drohnenrunde um halb vier.
// Übung: Vier aus der Nachtschicht spielen Gäste, die nicht gehen wollen. Jeder hat einen Grund, und ein Satz passt darauf. Frau Brandmeier stoppt die Zeit am Sammelplatz Süd.
// Drohnen: Enno fliegt die Runde am Schirm, die Kamera fliegt mit. Die Drohnen melden nur (sim.md): Sie leuchten, grüßen und tun niemandem etwas.
import { REG, wirke, hat, gilt } from '../../ibiza/kern.js';
import { N, NUR, nur, merk, spur, TROCKEN, KEIN_GEWITTER, TSCHUESS, zurueck, kasten, imBild } from './nacht.js';

const BR = N('brandmeier'), LAEUFT = N('ue-laeuft'), SUED = 'park.sammelplatz-sued', ENDE = 1630, DAUER = 70, GUT = 25; // Um 03:10 (Minute 1630) ist Schluss, egal wann sie begonnen hat
// ---------- Übung ----------
// at: sein Feld; daneben steht, solange die Übung läuft, ein Kegel, und bis dorthin führt die Spur · rolle: was er spielt · satz: warum er nicht geht · passt: der eine Satz, der hilft · daneben: [Satz, Antwort]
export const GAESTE = [
  { id: 'wuttke', name: 'Herr Wuttke', beruf: 'Küche', ort: 'park.kesselplatz', at: [248, 301], sitzt: true, look: { hemd: '#8A5D36', hose: '#4A4038', haar: '#8E8E92', hut: 'stroh', hand: 'kamera' }, rolle: 'einen Gast, der bezahlt hat',
    satz: 'Ich habe Eintritt bezahlt. Ich gehe erst, wenn ich alles gefahren bin. Ich habe eine Liste.', passt: ['„Die Karte gilt morgen noch einmal.“', 'Noch einmal? Den ganzen Tag? Dann packe ich die Liste ein. Wo lang?'],
    daneben: [['„Es brennt!“', 'Na endlich ist es hier mal warm. Ich bleibe.'], ['„Bitte.“', 'Danke. Nein.']] },
  { id: 'siebert', name: 'Frau Siebert', beruf: 'Wäscherei', ort: 'park.walzwerk', at: [207, 305], look: { hemd: '#C77DA0', hose: '#33405A', haar: '#D8C08A', hand: 'tasche' }, rolle: 'eine Frau, die ihren Mann sucht',
    satz: 'Ich gehe nicht ohne meinen Mann. Er wollte nur kurz schauen. Das war um elf.', passt: ['„Sagen Sie am Sammelplatz Bescheid. Dort wird nach ihm gesucht.“', 'Da sucht jemand? Mit Funk? Gut. Er trägt Beige. Er trägt immer Beige.'],
    daneben: [['„Der kommt schon.“', 'Das sagt er selbst auch immer. Ich warte hier.'], ['„Suchen Sie ihn schnell.“', 'Gern. Dann sind wir zu zweit weg.']] },
  { id: 'jonas', name: 'Jonas', beruf: 'Zentrale', ort: 'park.fabrikhof', at: [198, 350], look: { hemd: '#6B5BC2', hose: '#28282F', haar: '#2A2420', hut: 'kappe', hand: 'handy' }, rolle: 'einen, der alles filmt',
    satz: 'Moment. Ich filme das. Das ist Inhalt.', passt: ['„Am Sammelplatz siehst du alle auf einmal.“', 'Alle? Totale? Das ist besser als hier. Bin weg.'],
    daneben: [['„Handy weg!“', 'Danke, das war der beste Satz bis jetzt. Noch mal, in die Kamera.'], ['„Dann filme ich dich.“', 'Oh. Von links, bitte.']] },
  { id: 'krause', name: 'Mutter Krause', beruf: 'Reinigung', ort: 'park.fabrikhof', at: [208, 335], look: { hemd: '#3FC1B0', hose: '#4A3B52', haar: '#6B4326', hand: 'wagen' }, rolle: 'eine Mutter mit Kinderwagen und einem Mehlsack darin',
    satz: 'Mit dem Wagen? Da sind Stufen. Ich nehme den Aufzug.', passt: ['„Links ist eine Rampe. Ich fasse vorn mit an.“', 'Endlich einer, der anfasst statt ruft. Leise. Er schläft. Es ist ein Sack Mehl, aber er schläft.'],
    daneben: [['„Der Aufzug ist schneller.“', 'Und bleibt bei Alarm stehen. Falsch, minus zehn Punkte. Das sagt jetzt Frau Krause, nicht die Mutter.'], ['„Lassen Sie den Wagen da.“', 'Wissen Sie, was der gekostet hat?']] },
];
const raus = k => GAESTE.filter(g => merk(k, `g-${g.id}`).raus === k.l.tag), naechster = k => GAESTE.find(g => merk(k, `g-${g.id}`).raus !== k.l.tag);
const gestartet = k => merk(k, 'brandmeier').tag === k.l.tag, kegel = g => N(`z-${g.id}`), gebraucht = k => Math.round(k.l.min - merk(k, 'brandmeier').start); // eine Zahl für Satz, Prämie und Bestzeit
const fort = g => k => { // überredet: Er geht selbst los, der Weg zum Nächsten erscheint
  wirke({ merkeBei: { [N(`g-${g.id}`)]: { raus: k.l.tag } }, loese: { [N(`ue-${g.id}`)]: ENDE - k.l.min }, laune: 2 }, k);
  const n = naechster(k); spur(k, n ? kegel(n) : SUED);
};
const mitten = (l, x, i) => [...l.slice(0, i), x, ...l.slice(i)];
const gast = (g, i) => ({
  id: N(`g-${g.id}`), name: g.name, zeigName: true, look: g.look, tags: ['nachtschicht'], nachts: true,
  tag: [{ von: '05:30', weg: true }, ...['01:45', '02:20'].flatMap(von => [{ von, ort: SUED, platz: 'treff', tut: 'ist draußen', wenn: { ereignis: N(`ue-${g.id}`) } }, { von, ort: g.ort, at: g.at, ...(g.sitzt && { haltung: 'sitzt' }), tut: 'spielt', ...(von === '02:20' && { wenn: { ereignis: LAEUFT } }) }]), { von: '02:20', weg: true }, { von: '03:10', weg: true }],
  nah: [{ wenn: [{ tut: 'spielt', ereignis: LAEUFT }], r: 5, sagt: g.satz.split('. ')[0].replace(/\.?$/, '.'), einmal: 'tag' }],
  rede: [
    { wenn: { tut: 'ist draußen' }, sagt: `${g.beruf}, seit neun Jahren. Einmal im Monat werde ich gerettet. Man fühlt sich danach besser.`, wahl: [TSCHUESS] },
    { wenn: k => !gestartet(k), sagt: `Ich bin eigentlich ${g.beruf === 'Küche' ? 'aus der Küche' : `aus der ${g.beruf}`}. Gleich spiele ich ${g.rolle}. Frau Brandmeier am Kesselplatz sagt, wann es losgeht.`, wahl: [TSCHUESS] },
    { sagt: g.satz, wahl: [...mitten(g.daneben, [...g.passt, true], [1, 0, 2, 1][i]).map(([text, sagt, gut]) => ({ text, sagt, wirkung: gut ? fort(g) : { dauert: 2, laune: -1 } })), { text: 'Erst mal weiter' }] }],
});
function fertigUe(k) {
  const m = k.s.merk[BR], P = (k.s.pakete.nacht ||= {}), t = gebraucht(k); if (!P.uebung || t < P.uebung) P.uebung = t; m.fertig = k.l.tag;
  wirke([{ wirkung: { sats: t <= GUT ? 900 : 400, laune: 8, zaehle: N('uebung'), effekt: { art: 'jubelt', gruppe: true }, tagebuch: `Evakuierungsübung um zwei Uhr nachts: vier Leute überredet, ${t} Minuten. Einer war ein Sack Mehl.` } }, { wirkung: nur('uebung') }], k);
  if (!hat(k.s, N('weste'))) wirke({ gib: { [N('weste')]: 1 } }, k);
}
// Die Zeit ist um, und es war noch nicht alles fertig: Frau Brandmeier sagt es, zahlt für jeden, der draußen ist, und die Spur ist weg
export function schlusswort(k) {
  const m = merk(k, 'brandmeier'), n = raus(k).length; if (!gestartet(k) || m.fertig === k.l.tag || m.aus === k.l.tag || k.l.min < ENDE) return;
  if ([SUED, ...GAESTE.map(kegel)].includes(k.s.flags['ziel-ort'])) wirke({ flagWeg: 'ziel-ort' }, k);
  wirke({ merkeBei: { [BR]: { aus: k.l.tag } }, sats: n * 100, laune: 2, tagebuch: `Evakuierungsübung: ${['Keiner', 'Einer', 'Zwei', 'Drei', 'Vier'][n]} von vieren draußen, dann war die Zeit um.`,
    sagt: `Frau Brandmeier, über Funk: „Zehn nach drei, die Übung ist vorbei. ${n === 4 ? 'Vier von vier sind draußen. Vermisst wurden zuletzt nur Sie.' : n ? `${['', 'Einer', 'Zwei', 'Drei'][n]} von vier, das ist ein Anfang. Den Rest hole ich.` : 'Null von vier. Die holt jetzt der Kaffeeduft.'} Morgen um zwei wieder.“` }, k);
}
const brandmeier = {
  id: BR, name: 'Frau Brandmeier', zeigName: true, look: { hemd: '#D8443A', hose: '#28282F', haar: '#C9C4BA', brille: true, hand: 'klemmbrett' }, tags: ['personal', 'nachtschicht'], nachts: true,
  tag: [{ von: '05:30', weg: true }, { von: '01:40', ort: SUED, platz: 'treff', tut: 'stoppt', wenn: { ereignis: LAEUFT } }, { von: '01:40', ort: 'park.kesselplatz', platz: 'treff', tut: 'wartet' }, { von: '02:50', ort: SUED, platz: 'treff', tut: 'stoppt', wenn: { ereignis: LAEUFT } }, { von: '02:50', weg: true }, { von: '03:10', weg: true }],
  nah: [{ wenn: { tut: 'wartet' }, r: 6, sagt: 'Sie da! Können Sie reden?', einmal: 'tag' }],
  rede: [
    { wenn: [{ ereignis: LAEUFT }, k => raus(k).length === 4 && merk(k, 'brandmeier').fertig !== k.l.tag], sagt: k => { const t = gebraucht(k); return `Alle vier. ${t} Minuten. ${t <= GUT ? 'Das ist besser als die Feuerwehr, und die war beleidigt.' : 'Der Park brennt langsam, das hilft. Beim nächsten Mal unter fünfundzwanzig.'}`; }, wirkung: fertigUe,
      wahl: [{ text: 'Und wenn es echt ist?', sagt: 'Dann genau so. Kurz, freundlich, und jedem einen Grund. Geschrien wird nur im Film.' }, { text: 'Gute Nacht' }] },
    { wenn: k => merk(k, 'brandmeier').fertig === k.l.tag, sagt: 'Für heute ist der Park gerettet. In einem Monat wieder. Oder morgen, wenn Sie Lust haben.', wahl: [TSCHUESS] },
    { wenn: [{ ereignis: LAEUFT }], sagt: k => `${['Keiner', 'Einer', 'Zwei', 'Drei', 'Alle'][raus(k).length]} von vier. Es fehlt: ${naechster(k)?.name}. Gehen Sie hin, ich laufe nicht weg. Ich darf auch gar nicht.`, wahl: [{ text: 'Wo war das noch?', wirkung: k => spur(k, kegel(naechster(k))), sagt: 'Den Punkten nach, bis zum Kegel.' }, { text: 'Schon unterwegs' }] },
    { wenn: { zeit: ['01:40', '02:20'] }, sagt: k => `Um zwei ist Übung. Die Lautsprecher bleiben aus, sonst wachen die Hotels auf. Vier Kollegen spielen Gäste, die nicht gehen wollen. Sie überreden sie, einen nach dem anderen, und kommen zum Sammelplatz Süd.${k.s.pakete.nacht?.uebung ? ` Ihre Bestzeit: ${k.s.pakete.nacht.uebung} Minuten.` : ''}`, wahl: [
      { text: 'Wir machen mit', sagt: 'Zeit läuft. Neben jedem der vier steht ein Kegel. Herr Wuttke sitzt gleich hier auf der Bank. Jeder hat einen Grund, finden Sie den passenden Satz. Ich gehe vor zum Sammelplatz und warte bis zehn nach drei.', wirkung: k => { wirke({ merkeBei: { [BR]: { tag: k.l.tag, start: k.l.min } }, loese: { [LAEUFT]: ENDE - k.l.min } }, k); spur(k, kegel(GAESTE[0])); } },
      { text: 'Was, wenn einer nicht will?', sagt: 'Anschreien macht Beine, aber in die falsche Richtung. Zuhören, dann ein Satz. Mehr braucht es nicht.' }, TSCHUESS] },
    { sagt: 'Zu spät für heute, die Zeit ist um. Morgen Nacht um zwei, am Kesselplatz.', wahl: [TSCHUESS] }],
};

// ---------- Drohnen ----------
const RUNDEN = [ // [x, y, was der Schirm meldet, wozu es gehört (Eintrag in „Nur nachts“), Ort]
  [[265.5, 363.5, 'Start vom Verteilerplatz. Akku voll.'], [253.5, 300.5, 'Kesselplatz. Dampf, sonst niemand.', 'ventil', 'park.kesselplatz'], [203.5, 303.5, 'Walzwerk. Unter dem Dach hängt etwas. Vieles davon.', 'fledermaus', 'park.walzwerk'], [172.5, 286.5, 'Gießhalle. Die Schiene ist noch warm.', 'schiene', 'park.giesshalle'], [183.5, 228, 'Eiskiosk. Die Scheibe friert zu.', 'eisblume', 'park.eiskiosk'], [181.5, 209.5, 'Leuchtturm. Der Kegel blendet die Kamera.', 'schatten', 'park.leuchtturm'], [200, 178, 'Hafenbecken. Das Wasser meldet nichts zurück.', 'stein', 'park.hafenbecken'], [175.5, 111.5, 'Hansaplatz. Kleines Tier, rot, schaut in die Kamera.', 'fuchs', 'park.hansaplatz']],
  [[265.5, 363.5, 'Start vom Verteilerplatz. Akku voll.'], [255, 310, 'Kesselplatz von oben. Die Rohre leuchten im Wärmebild.', 'ventil', 'park.kesselplatz'], [281.5, 231, 'Tunnel zur Schlucht. Der Funk kommt doppelt zurück.', 'echo', 'park.tor-schlucht'], [315.5, 179.5, 'Tempelplatz. Zwei Augen auf dem Tor. Sie blinzeln langsam.', 'eule', 'park.tempelplatz'], [396.5, 237.5, 'Dorfplatz. Alles dunkel, keine Spuren.', 'nordlicht', 'park.dorfplatz'], [418.5, 189.5, 'Familienachterbahn. Steht. Kühlt.'], [430.5, 300, 'Der Rand des Dorfs. Dahinter nur Wald.'], [430.5, 376.5, 'Landeplatz. Hier ist der Himmel am größten.', 'schnuppe', 'park.heli']],
];
const TEMPO = 8.5;
export const laenge = r => r.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r[i][0], p[1] - r[i][1]), 0);
export function flug(r, d) { // nach d Feldern: Ort, Richtung und die letzte Station
  let i = 0; for (; i < r.length - 2; i++) { const l = Math.hypot(r[i + 1][0] - r[i][0], r[i + 1][1] - r[i][1]); if (d <= l) break; d -= l; }
  const a = r[i], b = r[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = Math.min(1, d / l); return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, r: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], bei: f > 0.92 ? b : a };
}
let D = null; // Mitfliegen: { r (Runde), d (Felder), rest }
export const fliegt = () => D;
const SEK = Math.round(laenge(RUNDEN[0]) / TEMPO);
const welche = k => (merk(k, 'enno').runden || 0) % 2;
// Was davon fehlt noch, und geht es jetzt gleich? Zeit, Wetter und Ereignis fragt der Punkt selbst (nurnachts.js); der Fuchs ist kein Punkt, er mag es trocken
const PUNKT = { fledermaus: 'fleder', schnuppe: 'himmel', nordlicht: 'nordlicht-p' }, fehlt = (k, r) => r.filter(p => p[3] && k.s.alben[NUR]?.[N(`o-${p[3]}`)] == null);
const ziel = (k, [, , , id, ort]) => { const P = REG.punkte.get(N(PUNKT[id] || id)); return P ? gilt(P.wenn, k) && P.id : gilt([TROCKEN, { nicht: { ereignis: N('hell-hansaplatz') } }], k) && ort; };
const mitfliegen = {
  form: 'dauer', name: 'Drohnenrunde', text: 'Enno fliegt, ihr guckt. Alles unter euch ist Park, und nichts davon steht an.', min: SEK / 5, sek: SEK, wenn: KEIN_GEWITTER, sperre: 'Bei Gewitter bleiben beide auf dem Dach.',
  merke: k => { D = { r: RUNDEN[welche(k)], d: 0, rest: 0 }; return 1; }, stand: () => (D ? flug(D.r, D.d).bei[2] : ''),
  ende: k => { const r = RUNDEN[welche(k)], l = fehlt(k, r), o = l.find(p => ziel(k, p)), wann = l[0] && REG.sammlungen.get(NUR).eintraege.find(e => e.id === N(`o-${l[0][3]}`)).hinweis; D = null; wirke({ merkeBei: { [N('enno')]: { runden: '+1' } }, kennt: r.filter(p => p[4]).map(p => p[4]), laune: 8, erholung: 4, tagebuch: 'Eine Runde mit der Drohne über den dunklen Park geflogen. Im Stehen, mit kalten Füßen.' }, k); wirke(nur('drohne'), k);
    if (o) spur(k, ziel(k, o));
    wirke(o ? { sagt: `Gelandet. Enno zeigt auf den Schirm: „Da war doch etwas.“ ${o[2]}` } : wann ? { sagt: `Gelandet. Enno schreibt euch etwas auf: „${wann}“ Für heute ist das vorbei. Morgen nicht.` } : { sagt: 'Gelandet. Keine Meldung. Enno schreibt „keine Meldung“ und ist zufrieden.' }, k); },
  abbruch: () => { D = null; },
};
const ZEIT = l => l.min >= 1650 && l.min < 1680 && !l.wetter?.gewitter;
export const schicht = {
  id: 'nacht-drohnen', karten: ['park'],
  geht() { D = null; },
  blick: karte => (D && karte === 'park' ? (({ x, y }) => ({ x, y }))(flug(D.r, D.d)) : null),
  takt(c, dt) {
    if (D) { const L = laenge(D.r); D.d = Math.min(L, D.d + dt / 1000 * L / SEK); if (D.d >= L && (D.rest += dt) > 4000) D = null; return; }
    if (!ZEIT(c.L) || !c.u || c.s.einmal[N('gegruesst')] === c.L.tag) return;
    if (drohnen(c).some(q => Math.hypot(q.x - c.u.x, q.y - c.u.y) < 3.5)) { c.s.einmal[N('gegruesst')] = c.L.tag; c.sag('Der Lichtkegel bleibt kurz auf euch stehen, nickt und zieht weiter. Melden dürfen sie. Mehr nicht.', 3400); }
  },
  kronen(g, c) {
    const T = c.TILE; for (const q of drohnen(c)) { if (!imBild(c.view, q.x, q.y, 3)) continue; const K = kasten(g, T, q.x, q.y - 0.5), p = Math.floor(c.t / 40) % 2, b = Math.floor(c.t / 400) % 2;
      kasten(g, T, q.x + 0.5, q.y + 1.1)('rgba(4,8,14,.3)', -9, -4, 18, 8);
      K('#12181C', -11, -2, 22, 4); K('#12181C', -2, -9, 4, 18); K('#3A444E', -6, -5, 12, 10); K('#F2994A', -4, -3, 8, 3); for (const [x, y] of [[-13, -10], [7, -10], [-13, 6], [7, 6]]) K(p ? 'rgba(220,235,245,.55)' : 'rgba(220,235,245,.25)', p ? x - 1 : x + 2, y, p ? 9 : 3, 3); K(b ? '#FF4A3D' : '#6E1F1A', -2, 5, 4, 3); }
  },
  licht: c => drohnen(c).map(q => [q.x + q.r[0] * 1.2, q.y + q.r[1] * 1.2 + 0.6, 3.4, [0.85, 0.95, 1], 1]),
};
function drohnen(c) { // zwei Drohnen, jede auf ihrer Runde; wer mitfliegt, sitzt in einer davon
  return RUNDEN.flatMap((r, i) => { if (D?.r === r) return [flug(r, D.d)]; if (!ZEIT(c.L)) return []; const L = laenge(r), d = (c.t / 1000 * 2.2 + i * 0.4 * L) % (2 * L); return [flug(r, d > L ? 2 * L - d : d)]; });
}
const enno = {
  id: N('enno'), name: 'Enno', zeigName: true, look: { hemd: '#4A6FB5', hose: '#28282F', haar: '#E2C27A', brille: true, hand: 'handy' }, tags: ['personal', 'nachtschicht'], nachts: true,
  tag: [{ von: '05:30', weg: true }, { von: '22:00', ort: 'park-zentrale-og2.drohnenstation', platz: 'personal', tut: 'lädt Akkus' }, { von: '02:50', ort: 'park.verteilerplatz', at: [268, 363], tut: 'fliegt' }, { von: '04:05', ort: 'park-zentrale-og2.drohnenstation', platz: 'personal', tut: 'lädt Akkus' }, { von: '04:50', weg: true }],
  nah: [{ wenn: { tut: 'fliegt' }, r: 5, sagt: 'Nicht erschrecken. Die zwei Lichter da oben sind meine.', einmal: 'tag' }],
  rede: [
    { wenn: { tut: 'fliegt' }, sagt: k => (k.l.min < 1650 ? 'Um halb vier geht es los. Zwei Stück, zwei Runden: eine über den Hafen, eine über das Dorf. Sie gucken, ob jemand im Park schläft, der nicht hierhergehört.' : ['Alles ruhig. Eine meldet eine Katze. Es ist ein Hydrant.', 'Beide in der Luft, keine Meldung. Das ist mein Lieblingssatz.'][k.l.tag % 2]), wahl: [zurueck('enno'),
      { text: 'Mitfliegen', wenn: [{ zeit: ['03:30', '04:00'] }, KEIN_GEWITTER], zeige: 'immer', sperre: 'Erst um halb vier. Bis dahin sind die Akkus an der Steckdose und ich auch.', sagt: 'Er hält euch den Schirm hin. Bitte nicht auf Rot drücken.', tun: { aktivitaet: N('mitfliegen') } },
      { text: 'Fangen die auch jemanden?', sagt: 'Die melden. Fangen dürfen sie nicht, und schubsen erst recht nicht. Einmal hat eine gewunken.' }, TSCHUESS] },
    { sagt: 'Zwei Drohnen, sechs Akkus, eine Steckdosenleiste. Um halb vier fliege ich die Runde vom Verteilerplatz aus.', wahl: [zurueck('enno'), { text: 'Wo ist das?', wirkung: k => spur(k, N('koffer')), sagt: 'Den Punkten nach.' }, TSCHUESS] }],
};
// Woran man sie von weitem erkennt, und wohin die goldene Spur führt
const punkte = [...GAESTE.map(g => ({ id: kegel(g), name: g.name, karte: 'park', at: [g.at[0] + 1, g.at[1]], passiv: true, bild: 'park/nacht/kegel', wenn: { ereignis: LAEUFT } })),
  { id: N('koffer'), name: 'Enno', karte: 'park', at: [269, 364], passiv: true, bild: 'park/nacht/koffer', wenn: { zeit: ['02:50', '04:05'] } }];
export default {
  punkte, figuren: [...GAESTE.map(gast), brandmeier, enno], schichten: [schicht], aktivitaeten: { [N('mitfliegen')]: mitfliegen },
  ereignisse: [
    { id: N('uebung'), name: 'Evakuierungsübung', text: 'Frau Brandmeier räumt den Park, probehalber. Sie sucht noch jemanden, der reden kann.', ort: 'park.kesselplatz', um: '02:00', dauer: 20, chance: 1, still: true },
    { id: LAEUFT, name: 'Die Übung läuft', still: true, chance: 0, dauer: DAUER }, ...GAESTE.map(g => ({ id: N(`ue-${g.id}`), name: `${g.name} ist draußen`, still: true, chance: 0, dauer: DAUER })),
    { id: N('drohnen'), name: 'Drohnenrunde', text: 'Zwei Lichter über dem dunklen Park. Enno lässt mitgucken.', ort: 'park.verteilerplatz', um: '03:30', dauer: 30, chance: 1, still: true, wenn: KEIN_GEWITTER },
  ],
  daten: [nur('uebung'), nur('drohne'), { gib: { [N('weste')]: 1 } }, { loese: Object.fromEntries([LAEUFT, ...GAESTE.map(g => N(`ue-${g.id}`))].map(e => [e, DAUER])) }],
  dinge: { [N('weste')]: { name: 'Weste „Übungsleitung“', text: 'Orange, mit Streifen. Wer sie trägt, wird gefragt, wo es langgeht.', stapel: 1, platz: 'oben', zeichne: { form: 'hemd', farbe: '#F2994A' } } },
};
