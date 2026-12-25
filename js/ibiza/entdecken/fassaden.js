// Ibiza-Welt, Paket „entdecken“: unter den Zimmerflügeln stehen, ablesen, wer wach ist, und hinaufrufen. Fenster, Handtücher und Bewohner kommen aus
// bild/fassaden.js: Gezählt wird, was wirklich zu sehen ist. Rote Handtücher am Abend sind die Engländer, die morgen ab sechs Reihe eins belegen. Lärm
// nach der Nachtruhe macht Fenster an; ab SCHWELLE kommt der Nachtwächter (Wache weltlauf-ruhestoerung), am Morgen wartet die Rezeption.
import { wirke, gilt, rnd, hhmm, ziele, aktivVon, rufname } from '../kern.js';
import { fenster, vomHaus, vorn, stand, licht, geht, abVon, imBett, bettruhe, tuchAmGelaender, VOR, WACH, UM, RUHE, GEKLAUT, LICHT } from '../bild/fassaden.js';
import { E, REGEN } from './hilfen.js';

const SCHWELLE = 8, LAUT = E('laut'), WER = E('laut-wer'), LAERM = E('laerm'), GEMELDET = E('gemeldet'), VERSCHLAFEN = E('verschlafen');
const NACHTRUHE = { ereignis: 'weltlauf-nachtruhe' }, zimmer = n => (n === 1 ? 'Ein Zimmer' : `${n} Zimmer`), nass = k => !!(k.l.wetter.regen || k.l.wetter.flut);
const palace = () => fenster().filter(f => f.eng?.def === 'gaeste-englaender'), liegenlassen = (k, f) => { k.s.einmal[abVon(f.eng)] = k.l.tag; };
const nochDa = k => palace().filter(f => !imBett(f.eng, k.l, k.s) && k.l.min < geht(f.eng)), rote = k => palace().filter(f => tuchAmGelaender(f, k.l, k.s));

// ---------- Lärm: n weitere Fenster gehen an ----------
const RUFE = { 2000: ['Oi! Some of us have sunbeds to catch!', 'Ruhe! Ich muss um sechs ans Handtuch!', 'Is it morning? Is it sunbeds?', 'Das ist ein Hotel, kein Karaoke!'],
  3000: ['Ruhe da unten! Hier schläft ein Rücken!', 'Ich rufe jetzt an. Also gleich.', 'Falsche Tonart!', 'Weitersingen! Aber woanders!'] };
export const wecke = (haus, n) => k => {
  const f = k.s.flags, jetzt = k.l.tag * 2000 + k.l.min, alt = jetzt - (+f[UM] || 0) < 10 ? +f[WACH(haus)] || 0 : 0, vorher = +f[LAERM] || 0, wir = ziele(k);
  for (const h of Object.keys(VOR)) if (h !== haus) delete f[WACH(h)]; // die Uhrzeit des Weckens gilt nur für einen Flügel
  f[WACH(haus)] = alt + n; f[UM] = jetzt - Math.min(1.6, alt * 0.12); f[LAERM] = Math.min(vorher + n, vomHaus(haus).filter(x => x.rang < 1e9).length); // mehr Zimmer als da sind, können sich nicht beschweren
  const o = vorn(haus).find(x => x.rang === alt), r = RUFE[haus];
  if (o) wirke({ effekt: { art: 'ruft', text: r[(alt + k.l.tag) % r.length], at: [o.x, o.y], karte: 'out' } }, k);
  if (haus === '2000' && k.l.min >= 1420) f[VERSCHLAFEN] = Math.min(12, (+f[VERSCHLAFEN] || 0) + Math.ceil(n / 3)); // jetzt kommen die Engländer heim und bleiben noch auf
  if (f[LAERM] < SCHWELLE) return;
  f[WER] = [...new Set([...(f[LAUT] ? String(f[WER] || '').split(',') : []), ...wir])].join(','); f[LAUT] = jetzt + 30; // so lange sucht der Nachtwächter, wer das war
  if (!k.wer || wir.includes(k.wer)) wirke({ komm: ['security'] }, k); // war es ein anderer Trupp, läuft er nicht zu uns
  if (vorher < SCHWELLE) wirke({ sagt: 'Das war zu laut. Oben gehen Lichter an, unten kommt eine Taschenlampe.', tagebuch: `Nach der Nachtruhe war es vor Flügel ${haus} zu laut. Oben ging ein Fenster nach dem anderen an.` }, k);
};

// ---------- Was man von unten abliest ----------
const morgens = k => {
  const da = nochDa(k), n = palace().filter(f => !imBett(f.eng, k.l, k.s)).length, hell = palace().filter(f => licht(f, k.l, k.s)).length;
  if (!da.length) return 'Alles dunkel, die roten Handtücher sind weg. Sie liegen jetzt in Reihe eins. Und die Engländer gleich wieder im Bett.';
  const erster = Math.min(...da.map(f => geht(f.eng)));
  return `${hell ? `${hell} Fenster hell` : 'Noch alles dunkel'}, ${da.length === 1 ? 'ein rotes Handtuch' : `${da.length} rote Handtücher`} am Geländer. ${n > da.length ? `${n - da.length === 1 ? 'Ein Engländer ist' : `${n - da.length} Engländer sind`} schon unterwegs.` : `Der Erste bricht um ${hhmm(erster)} auf. Bis dahin ist Reihe eins frei.`}`;
};
const lichter = S => (!S.hell ? 'Noch brennt nirgends Licht.' : `${S.hell} von ${S.n} Fenstern ${S.hell === 1 ? 'ist' : 'sind'} hell${!S.tv ? '' : S.tv === S.hell ? ', da läuft der Fernseher' : S.tv === 1 ? ', in einem flimmert ein Fernseher' : `, in ${S.tv} flimmert ein Fernseher`}.`);
const abends = { 2000: k => {
  const S = stand('2000', k.l, k.s), n = rote(k).length;
  return `${lichter(S)} ${nass(k) ? 'Bei Regen hängt kein Handtuch draußen. Wer morgen früh aufsteht, bleibt geheim.' : `Dazu ${n} rote Handtücher am Geländer: So viele Engländer wollen morgen ab sechs in Reihe eins.`}`;
}, 3000: k => {
  const S = stand('3000', k.l, k.s);
  return `Unser Fenster ist das mit den türkisen Vorhängen, erster Stock. ${k.s.flags[LICHT] ? 'Es brennt Licht. Man findet heim.' : k.da?.(k.s.flags.zimmer) ? 'Es brennt Licht. Einer von uns ist oben.' : 'Es ist dunkel. Wir sind ja auch nicht oben.'} Daneben: ${lichter(S)}`;
} };
const nachts = haus => k => { const S = stand(haus, k.l, k.s); return `Nachtruhe. ${S.hell ? `${S.hell} von ${S.n} Fenstern ${S.hell === 1 ? 'ist' : 'sind'} noch hell.` : 'Alle Fenster dunkel.'} ${haus === '2000' && k.s.einmal[RUHE] !== k.l.tag ? 'In 2107 wechselt das Licht die Farbe. Man hört Bass.' : 'Man hört das Meer und jemanden, der schnarcht wie eine Fähre.'}`; };
const tags = haus => k => {
  const n = stand(haus, k.l, k.s).waesche, r = haus === '2000' ? rote(k).length : 0, frueh = k.l.min < 600;
  return nass(k) ? 'Leere Geländer. Beim ersten Tropfen haben alle gleichzeitig alles hereingeholt. Es klang wie Applaus.' : `${n ? `${n === 1 ? 'Ein einziges Teil hängt am Geländer.' : `${n} Teile hängen am Geländer, Handtücher und Badehosen.`}` : frueh ? 'An den Geländern hängt nichts. Es ist noch früh.' : 'An den Geländern hängt nichts. Alle am Pool.'} ${r ? `Rot sind ${r}: So viele Engländer wollen morgen ab sechs in Reihe eins.` : haus === '2000' ? 'Abends kommen die roten der Engländer dazu. Wer mitzählt, weiß, wie voll Reihe eins morgen wird.' : k.l.min < 900 ? 'Nachmittags kommen alle vom Pool, dann wird es bunt.' : 'Der Pool kommt nach Hause, Stück für Stück.'}`;
};

// ---------- Was man tun kann ----------
const DURCHSAGE = E('durchsage'), GERUFEN = E('hinaufgerufen'), KRIMI = E('krimi'), HOSE = E('hose'), GEZAEHLT = E('gezaehlt'), einmal = (key, w) => [{ wirkung: { einmal: key } }, { wirkung: w }];
const amGelaender = k => rote(k).filter(f => f.st === 1 && f.haus === '2000')[0]; // an die unteren kommt man mit Anlauf heran
const ZAHL = ['', 'Ein', 'Zwei', 'Drei', 'Vier', 'Fünf'];
const LEISE = { text: 'Leise weitergehen' };
const singen = haus => ({ text: 'Singen. Nur eine Strophe', dauert: 4, sagt: 'Die zweite Strophe kannte keiner. Oben geht ein Fenster nach dem anderen an.', wirkung: [{ wirkung: { laune: 5, 'weltlauf-heimweh': -8, effekt: { art: 'steigt', was: 'note', gruppe: true } } }, { wirkung: wecke(haus, 9) }] });
const WAHL = {
  morgens: [
    { text: 'Durchsage nachmachen: „Der Pool öffnet heute um neun“', wenn: k => k.s.einmal[DURCHSAGE] !== k.l.tag && nochDa(k).length > 0, zeige: 'immer', sperre: 'Heute glaubt das keiner mehr.', chance: { basis: 0.55, ruf: { personal: 0.01 }, zustand: { betrunken: -0.2, voll: -0.35 } }, wirkung: { einmal: DURCHSAGE },
      gut: { sagt: k => `„Nine? Lovely.“ Oben gehen Lichter aus. ${k.wieviele > 1 ? `${ZAHL[k.wieviele]} Engländer legen sich wieder hin, ${ZAHL[k.wieviele].toLowerCase()} Handtücher` : 'Der letzte Engländer legt sich wieder hin, ein Handtuch'} weniger in Reihe eins.`,
        wirkung: k => { const l = nochDa(k).slice(-5); k.wieviele = l.length; for (const f of l) liegenlassen(k, f); bettruhe(k.l, k.s); wirke({ laune: 6, tagebuch: `Durch die hohle Hand verkündet, der Pool öffne erst um neun. ${l.length > 1 ? `${ZAHL[l.length]} Engländer haben` : 'Ein Engländer hat'} es geglaubt.` }, k); } },
      schlecht: { sagt: '„That’s a German doing a voice!“ Jetzt sind alle wach. Auch die, die nichts am Pool wollten.', wirkung: k => { k.s.flags[WACH('2000')] = 12; k.s.flags[UM] = k.l.tag * 2000 + k.l.min; wirke({ ruf: { englaender: -2 }, laune: -1 }, k); } } },
    LEISE],
  2000: [
    { text: 'Hinaufrufen: „Habt ihr noch Bier?“', wenn: { einmal: GERUFEN }, zeige: 'immer', sperre: 'Einmal am Abend reicht.', dauert: 3, chance: { basis: 0.4, ruf: { englaender: 0.02 } }, wirkung: { einmal: GERUFEN },
      gut: { sagt: '„Catch!“ Einer holt gerade Nachschub. Gefangen, fast. Eine Dose, verbeult, noch zu.', wirkung: { gib: { dosenbier: 1 }, ruf: { englaender: 1 } } },
      schlecht: { sagt: 'Es kommt etwas von oben. Es ist kein Bier. Es ist ein Eimer Wasser, gut gezielt.', wirkung: { nass: 60, laune: -2, effekt: { art: 'spritzt', gruppe: true } } } },
    { text: 'Ein rotes Handtuch vom Geländer ziehen', wenn: k => !k.s.flags[GEKLAUT] && !!amGelaender(k), zeige: 'immer', sperre: 'Da hängt keins, an das man herankommt.', chance: { basis: 0.6, zustand: { betrunken: -0.25, voll: -0.4 } },
      gut: { sagt: 'Ein Ruck, ein Löwe, weg. Morgen um sechs sucht oben jemand sein Handtuch, statt es auszulegen.', wirkung: k => { k.s.flags[GEKLAUT] = amGelaender(k).i + 1; wirke({ gib: { handtuch: 1 }, zaehle: 'gaeste-tuch' }, k); } },
      schlecht: { sagt: '„OI! THIEF!“ Das Handtuch ist angeklammert, und die Terrasse vom Xtra Time hat freie Sicht.', wirkung: { ruf: { englaender: -3 }, laune: -2 } } },
    { text: 'Weitergehen' }],
  3000: [
    { text: 'Hinaufrufen: „Was läuft im Fernsehen?“', wenn: k => k.s.einmal[KRIMI] !== k.l.tag && stand('3000', k.l, k.s).tv > 0, zeige: 'immer', sperre: 'Da oben schaut gerade keiner fern, der noch antwortet.', dauert: 3, chance: 0.6, wirkung: { einmal: KRIMI },
      gut: { sagt: '„Ein Krimi! Der Hoteldirektor war es!“ Drei Balkone weiter ruft jemand: „DANKE! Ich war erst bei der Hälfte!“', wirkung: { laune: 6 } },
      schlecht: { sagt: 'Der Vorhang geht zu. Dann geht er noch einmal auf und noch einmal zu, damit man es merkt.', wirkung: { laune: -1 } } },
    { text: 'Weitergehen' }],
};
const nachtWahl = haus => [
  singen(haus),
  ...(haus === '2000' ? [
    { text: 'Drüben singen die Engländer auf dem Heimweg. Mitsingen: „One more song!“', wenn: { zeit: ['23:40', '00:30'] }, dauert: 5, sagt: 'Sie kennen sechs Lieder und singen immer dasselbe. Morgen um sechs wird das für ein paar von ihnen knapp.', wirkung: [{ wirkung: { laune: 8, ruf: { englaender: 2 }, effekt: { art: 'steigt', was: 'note', gruppe: true } } }, { wirkung: wecke(haus, 12) }] },
    { text: '„RUHE DA OBEN!“ (Zimmer 2107)', wenn: { einmal: RUHE }, zeige: 'immer', sperre: 'In 2107 ist es dunkel. Zum ersten Mal seit Tagen.', chance: { basis: 0.45, ruf: { personal: 0.02 } },
      gut: { sagt: 'Der Bass hört auf. Das Licht geht aus. Irgendwo klatscht jemand, sehr leise.', wirkung: { einmal: RUHE, ruf: { personal: 2 }, laune: 4, tagebuch: 'Zimmer 2107 zur Ruhe gebracht. Der Nachtwächter wird es nicht glauben.' } },
      schlecht: { sagt: 'In 2107 hat es keiner gehört. Alle anderen schon.', wirkung: wecke(haus, 7) } }] : []),
  { text: 'Hinaufrufen: „Wer ist noch wach?“', dauert: 2, sagt: 'Drei Köpfe am Fenster. Einer sagt: „Jetzt alle.“', wirkung: wecke(haus, 3) },
  LEISE];

const DUNKEL = { wenn: { ereignis: 'weltlauf-stromausfall' }, sagt: 'Kein einziges Fenster. Oben sucht jemand eine Kerze und findet einen Schrank.' };
const WIND = { wenn: { wind: 2, zeit: ['06:30', '18:30'], einmal: HOSE, nicht: REGEN }, sagt: 'Im Gras liegt eine Badehose. Der Wind hat sie vom Geländer geholt. Oben schaut niemand herunter, das ist verdächtig.', wahl: [
  { text: 'Hinaufwerfen', chance: 0.5, wirkung: { einmal: HOSE }, gut: { sagt: 'Dritter Stock, genau aufs Geländer. Von oben kommt eine Dose zurück. So funktioniert Handel.', wirkung: { gib: { dosenbier: 1 }, laune: 3 } }, schlecht: { sagt: 'Sie hängt jetzt in der Palme. Man kann von hier aus die Größe lesen.', wirkung: { laune: 4, ruf: { personal: -1 } } } },
  { text: 'An der Rezeption abgeben', dauert: 8, sagt: 'Man bedankt sich mit zwei Fingern und einer Tüte.', wirkung: einmal(HOSE, { ruf: { personal: 1 } }) },
  { text: 'Liegen lassen' }] };
const punkt = (haus, rede) => ({ id: E(`fassade-${haus}`), karte: 'out', at: VOR[haus], zu: `haus-wing-${haus}`, name: `Fenster von Flügel ${haus}`, zeichen: 'frage', art: 'ansehen', ohneMerk: true, rede: [DUNKEL, ...rede,
  { wenn: NACHTRUHE, sagt: nachts(haus), wahl: nachtWahl(haus) },
  { wenn: { zeit: ['18:30', '05:00'] }, sagt: abends[haus], wahl: WAHL[haus],
    wirkung: k => { if (haus === '2000' && !nass(k) && gilt({ einmal: GEZAEHLT }, k)) wirke({ einmal: GEZAEHLT, dauert: 3, tagebuch: `Unter Flügel 2000 gezählt: ${rote(k).length} rote Handtücher. So viele Engländer legen morgen ab sechs aus, wenn es trocken bleibt.` }, k); } },
  WIND, { sagt: tags(haus) }] });

export default {
  punkte: [
    punkt('2000', [{ wenn: { zeit: ['05:30', '06:30'], nicht: { wetter: 'nass' } }, sagt: morgens, wahl: WAHL.morgens }]),
    punkt('3000', [{ wenn: { zeit: ['05:30', '06:30'], nicht: { wetter: 'nass' } }, sagt: k => `Flügel 3000 schläft. Drüben in 2000 ${nochDa(k).length ? 'brennt schon Licht. Da werden Handtücher gefaltet.' : 'ist es schon wieder dunkel. Die Handtücher liegen am Pool.'}` }]),
    { id: E('lichtschalter'), karte: 'wing-3000', at: [3, 17], zu: 'wing-3000.zimmer-3102', name: 'Lichtschalter', zeichen: 'hand', klein: true, ohneMerk: true, rede: [
      { wenn: { flag: LICHT }, sagt: 'Das Licht bleibt an, wenn ihr geht. Von unten sieht man es bis zum Pool.', wahl: [{ text: 'Ausmachen', sagt: 'Aus. Der Mond übernimmt.', wirkung: { flagWeg: LICHT } }, { text: 'Anlassen' }] },
      { sagt: 'Ein Schalter, drei Lampen, keine davon da, wo man sie erwartet.', wahl: [{ text: 'Licht anlassen, damit man heimfindet', sagt: 'Abends sieht man jetzt von draußen, welches Fenster uns gehört.', wirkung: { flag: LICHT } }, { text: 'Aus lassen' }] }] },
  ],

  nacht: [
    { wenn: { flag: GEMELDET }, wirkung: { sats: -250, ruf: { personal: -1 }, flagWeg: GEMELDET, tagebuch: 'Auf der Rechnung steht „Lärm, pauschal“: 250 Sats. An der Rezeption hätte man darüber reden können.' } }, // die Beschwerde von gestern blieb liegen
    { wenn: { flag: { [LAERM]: SCHWELLE } }, wirkung: k => { k.s.flags[GEMELDET] = k.s.flags[LAERM]; wirke({ ruf: { personal: -2 }, tagebuch: `${zimmer(k.s.flags[LAERM])} haben sich über den Lärm beschwert. An der Rezeption wartet man auf uns.` }, k); } },
    { wenn: { flag: VERSCHLAFEN, nicht: { wetter: 'nass' } }, wirkung: k => { const l = palace().filter(f => !imBett(f.eng, k.l, k.s)).slice(0, k.s.flags[VERSCHLAFEN]); l.forEach(f => liegenlassen(k, f)); wirke({ tagebuch: `Nach der Nacht ${l.length === 1 ? 'kommt ein Engländer' : `kommen ${l.length} Engländer`} nicht aus dem Bett. In Reihe eins ${l.length === 1 ? 'fehlt sein Handtuch' : 'fehlen ihre Handtücher'}.` }, k); } },
    { wenn: { flag: GEKLAUT }, wirkung: k => { const f = fenster()[k.s.flags[GEKLAUT] - 1]; if (f?.eng) liegenlassen(k, f); wirke({ ruf: { englaender: -1 }, tagebuch: 'In Flügel 2000 sucht ein Engländer sein Handtuch. Seine Liege in Reihe eins bleibt heute frei.' }, k); } },
    { wenn: { flag: LICHT }, wirkung: { erholung: -6, flagWeg: LICHT, tagebuch: 'Bei Licht geschlafen. Drei Mücken fanden es gemütlich.' } },
  ],

  anhang: [{ tags: ['rezeption'], nah: [{ wenn: { flag: GEMELDET }, r: 4, sagt: 'Die 3102? Ein Wort wegen heute Nacht.', einmal: 'tag' }],
    wahl: [{ text: 'Wegen heute Nacht …', wenn: { flag: GEMELDET }, weiter: E('laerm') }],
    rede: [{ id: E('laerm'), nur: true, sagt: k => `${zimmer(k.s.flags[GEMELDET] || 1)} haben angerufen. Eins wollte wissen, ob noch Platz ist. Die anderen wollten schlafen.`, wahl: [
      { text: 'Entschuldigung. Kommt nicht wieder vor.', chance: { basis: 0.55, ruf: { personal: 0.02 } }, wirkung: { flagWeg: GEMELDET }, gut: { sagt: 'Das sagen alle. Bei Ihnen schreibe ich es mit Bleistift auf.', wirkung: { ruf: { personal: 2 } } }, schlecht: { sagt: 'Das sagen alle. Ich schreibe es mit Kugelschreiber auf.', wirkung: { ruf: { personal: -1 } } } },
      { text: 'Das waren die Engländer.', chance: 0.45, wirkung: { flagWeg: GEMELDET }, gut: { sagt: 'Natürlich. Es sind immer die Engländer.', wirkung: { ruf: { englaender: -3, personal: 1 } } }, schlecht: { sagt: 'Die Engländer haben auch angerufen. Als Erste. Das macht 200 Sats.', wirkung: { sats: -200, ruf: { personal: -2 } } } },
      { text: 'Einen Obstkorb für jedes Zimmer (400 Sats)', kostet: { sats: 400 }, pleite: 'Für so viel Obst reichen die Sats nicht.', sagt: 'Mit Karte und Unterschrift. Gut. Dann war es heute Nacht ganz ruhig.', wirkung: { flagWeg: GEMELDET, ruf: { personal: 4, englaender: 1 } } },
      { text: 'Später.' }] }] }],

  on: {
    minute(k) {
      const L = k.l, s = k.s, steht = (T, haus) => T.orte.has(`haus-wing-${haus}`), blau = T => T.team.filter(p => ['betrunken', 'voll'].some(z => aktivVon(s, p).includes(z)));
      bettruhe(L, s);
      if (s.flags[LAUT] < L.tag * 2000 + L.min) { delete s.flags[LAUT]; delete s.flags[WER]; }
      if (gilt({ ...NACHTRUHE, draussen: true }, k) && rnd(L.tag, Math.floor(L.min), 77) < 0.3) for (const T of k.leute || [{ team: k.team, orte: k.orte }]) { // wer getrunken hat, flüstert laut. Es zählt, wer dort steht
        const haus = Object.keys(VOR).find(h => steht(T, h)), wer = blau(T);
        if (!haus || !wer.length) continue;
        if (gilt({ einmal: E('gefluester') }, k)) wirke({ einmal: E('gefluester'), sagt: !k.wer || T.team.includes(k.wer) ? 'Ihr flüstert. Oben gehen davon Lichter an.' : `${rufname(wer[0])} flüstert vor Flügel ${haus}. Oben gehen davon Lichter an.` }, k);
        wecke(haus, 2)({ ...k, team: T.team, fuer: null });
        break;
      }
      if (steht({ orte: k.hier || k.orte }, '3000') && s.flags[LICHT] && L.min > 1245 && gilt({ draussen: true, einmal: E('heimlicht') }, k)) wirke({ einmal: E('heimlicht'), 'weltlauf-heimweh': -10, laune: 3, sagt: 'Oben brennt Licht. Türkise Vorhänge. Das ist unseres.' }, k);
    },
    tag(k) { for (const f of [LAERM, LAUT, WER, VERSCHLAFEN, GEKLAUT, UM, ...Object.keys(VOR).map(WACH)]) delete k.s.flags[f]; },
  },
};
