// Ibiza-Welt, Paket „nachtleben“: die zehn Bars der Stadt (die elfte Parzelle, stadt.bar-04, ist der Eingang der Tanzbar: club.js). Jede hat einen Namen,
// einen Wirt, eine Karte in drei Preisstufen, einen Stammgast und einen eigenen Dreh mit Folgen. Alle Namen, Wirte und Gäste sind erfunden.
import { N, drink, stempel, preisJetzt, heute, hat, wirke } from './gemein.js';

const ort = nr => `stadt.bar-${nr}`, W = nr => N(`wirt-${nr}`), G = nr => N(`gast-${nr}`), K = nr => N(`karte-${nr}`);
const merk = (k, id, key) => k.s.merk[id]?.[key] || 0, sats = k => k.env?.sats?.get?.() ?? 0;
const trink = (nr, pegel, x = {}) => ({ pegel, zaehle: [N('drink'), N(`in-${nr}`)], merkeBei: { [W(nr)]: { glas: '+1' } }, flag: { [N('zuletzt')]: ort(nr) }, ...stempel(`bar-${nr}`), ...x });
const NICHT_VOLL = nr => ({ wenn: { ohne: 'voll' }, sonst: 'Du hast genug. Wasser gibt es am Brunnen, einen Stuhl gibt es hier.', wer: W(nr) });

// Verlieren, was lose in der Tasche steckt: Es liegt danach im Fundkorb der Bar, in der man zuletzt etwas bestellt hat (oder dieser), und kommt am Tresen zurück
const LOSE = ['dosenbier', 'handtuch', N('flasche'), N('kraeuter'), N('flyer')];
export function verliere(k, bar) {
  const d = LOSE.find(x => hat(k.s, x) > 0);
  if (!d || k.s.flags[N('fund')]) return wirke({ sats: -Math.min(200, sats(k)), sagt: 'Aus der Hosentasche fehlen Münzen. Die Hosentasche schweigt.' }, k);
  wirke({ nimm: { [d]: 1 }, flag: { [N('fund')]: d, [N('fund-bar')]: bar }, sagt: 'Irgendetwas fehlt. Die Tasche ist leichter als vorhin.', tagebuch: 'In der Stadt etwas verloren. Was, merkt man morgen.' }, k);
}
const FUND = nr => ({ text: 'Ist hier etwas liegen geblieben?', wenn: k => k.s.flags[N('fund-bar')] === ort(nr) && !!k.s.flags[N('fund')], sagt: 'Der Korb unter der Theke. Such es dir raus. Die Zahnprothese gehört jemand anderem.',
  wirkung: k => { const d = k.s.flags[N('fund')]; wirke({ gib: { [d]: 1 }, flagWeg: [N('fund'), N('fund-bar')], ruf: { nachtleben: 1 }, tagebuch: 'Das Verlorene lag im Fundkorb hinter der Theke.' }, k); } });

// ---------- Der Dreh jeder Bar: Optionen beim Wirt, dazu Regeln, Dinge, Aktivitäten ----------
const deckel = k => merk(k, W('01'), 'deckel'), alt = k => deckel(k) > 0 && merk(k, W('01'), 'dtag') < k.l.tag, schuld = k => Math.round(deckel(k) * (alt(k) ? 1.2 : 1));
const wunsch = w => [{ wenn: k => !heute(k, 'wunsch-frei'), wirkung: { sats: -300 } }, { wirkung: { ...w, ...stempel('wunsch'), merkeBei: { [G('09')]: { wunsch: '+1' } }, tagebuch: 'Der Band in La Marina ein Lied bezahlt.', dauert: 6 } }];
const DREH = {
  '01': { // Deckel: anschreiben geht, aber der Strich bleibt bis morgen stehen und kostet dann mehr
    wahl: [
      { text: 'Eine Runde auf den Deckel', wenn: k => deckel(k) < 2100 && !alt(k), zeige: 'immer', sperre: 'Der Deckel ist voll. Erst zahlen.', sagt: ['Marisol macht einen Strich. Den Strich sieht man von der Straße aus.', 'Noch ein Strich. Der Deckel biegt sich.'],
        wirkung: [{ wirkung: { ...trink('01', 16, { laune: 4 }), merke: { deckel: '+700' }, dauert: 10 } }, { wirkung: k => wirke({ merke: { dtag: k.l.tag } }, k) }] },
      { text: k => `Deckel zahlen (${schuld(k)} Sats${alt(k) ? ', mit Zins von gestern' : ''})`, wenn: k => deckel(k) > 0, sagt: k => (sats(k) >= schuld(k) ? 'Marisol wischt den Deckel ab. Mit dem Ärmel. Damit ist es amtlich.' : 'Das reicht nicht. Der Deckel bleibt. Marisol auch.'),
        wirkung: k => { const n = schuld(k); if (sats(k) >= n) wirke({ sats: -n, merke: { deckel: 0 }, ruf: { nachtleben: 2 }, tagebuch: 'Den Deckel bei Marisol bezahlt.' }, k); } },
    ],
    orte: { zugang: [{ wenn: k => !alt(k), sonst: 'Erst der Deckel von gestern. Mit Zins. Dann reden wir über heute.', wer: W('01') }] },
  },
  '02': { // Lokalrunde: teuer, aber danach hängt ein eigener Krug an der Wand, und die Engländer im Hotel wissen es
    wahl: [{ text: 'Lokalrunde! (2.000 Sats)', wenn: { nicht: { hat: N('krug') } }, kostet: { sats: 2000 }, pleite: 'Für alle reicht es nicht. Für dich auch kaum.', zeige: 'immer', sperre: 'Dein Krug hängt schon.',
      sagt: 'Gareth läutet die Glocke. Vierzehn Leute sagen deinen Namen falsch. Dein Krug kommt an Haken 14.',
      wirkung: { ...trink('02', 14, { laune: 8 }), gib: { [N('krug')]: 1 }, ruf: { englaender: 4, nachtleben: 3 }, merkeBei: { 'gaeste-englaender': { lokalrunde: '+1' } }, effekt: { art: 'jubelt', r: 7 }, ton: 'bells', ...stempel('runde'), tagebuch: 'Im Pub am Hafen eine Lokalrunde gegeben. Haken 14 gehört jetzt uns.' } }],
    posten: [{ id: N('eigener-krug'), name: 'Pint im eigenen Krug', text: 'Haken 14. Gareth füllt bis zum Strich über dem Strich.', preis: 250, versteckt: true, wenn: { hat: N('krug') }, ohneEintrag: true, wirkung: trink('02', 15, { laune: 5 }), sagt: 'Dein Krug. Er war nie sauberer.' }],
    dinge: { [N('krug')]: { name: 'Marke von Haken 14', text: 'Blech, eingestanzt: 14. Dazu gehört ein Krug im Pub am Hafen.', zeichne: { form: 'ring', farbe: '#C9A24A' } } },
    anhang: [{ tags: ['englaender'], nah: [{ wenn: { merk: { lokalrunde: 1 }, nicht: { raum: ['stadt', 'stadt-club'] } }, r: 3, sagt: ['Oi! Round man! Cheers!', 'That’s the fella from Gareth’s!'], einmal: 'tag', wirkung: { laune: 3 } }] }],
  },
  '03': { // Offene Bühne: Einer singt. Gelingt es, kennt einen die halbe Stadt; sonst ist die Stimme weg
    wahl: [{ text: 'Auf die offene Bühne (einer singt)', wenn: { zeit: ['21:00', '05:00'], einmal: N('buehne') }, zeige: 'immer', sperre: 'Die Bühne macht um neun auf. Jeder nur einmal am Abend.', dauert: 15,
      chance: { basis: 0.4, zustand: { angeheitert: 0.2, betrunken: 0.05, voll: -0.35, [N('mut')]: 0.2 }, ruf: { nachtleben: 0.02 } },
      gut: { sagt: k => (k.team.includes('hildegard') ? 'Hildegard singt alle Strophen. Auch die, die der Dichter gestrichen hat. Der Laden steht.' : k.team.includes('christian') ? 'Christian singt den Kursverlauf. Beim Refrain „plus 70 Prozent“ singen alle mit.' : 'Drei Akkorde, ein Refrain, kein Text. Es reicht völlig. Der Laden steht.'),
        wirkung: { einmal: [N('buehne'), N('gesungen')], zustand: { [N('lokalheld')]: 300 }, ruf: { nachtleben: 4 }, laune: 10, effekt: { art: 'jubelt', r: 8 }, ...stempel('held'), tagebuch: 'Auf der offenen Bühne gesungen. Es wurde geklatscht. Freiwillig.' } },
      schlecht: { sagt: k => (k.team.includes('viktor') ? 'Viktor trägt die Hausordnung vor. Im Stehen. Nach Paragraph 4 ist die Stimme weg.' : 'Der zweite Ton war der falsche. Der dritte kam nicht mehr. Bernat stellt ein Wasser hin.'),
        wirkung: { einmal: [N('buehne'), N('gesungen')], zustand: { [N('heiser')]: 300 }, laune: -3, tagebuch: 'Auf der offenen Bühne gesungen. Die Stimme ist dort geblieben.' } } }],
  },
  '05': { // Würfelbecher: Der Wirt mixt, was der Becher sagt
    wahl: [{ text: 'Würfeln (600 Sats): Der Becher entscheidet', wenn: { ohne: 'voll' }, zeige: 'immer', sperre: 'Wer doppelt sieht, würfelt nicht.', kostet: { sats: 600 }, pleite: 'Der Becher bleibt zu. Erst Geld.', sagt: 'Quim schüttelt den Lederbecher und knallt ihn auf die Theke.', dauert: 10,
      wirkung: [{ wirkung: stempel('bar-05') }, { wirkung: { zufall: [
        { p: 0.2, wirkung: { pegel: -4, sagt: 'Eine Eins. Leitungswasser, mit Schirmchen. Der Preis bleibt.' } },
        { p: 0.35, wirkung: { ...trink('05', 20), laune: 4, sagt: 'Eine Drei. Der Hausdrink. Schmeckt nach Mandel und Vorsatz.' } },
        { p: 0.25, wirkung: { ...trink('05', 36), laune: 6, sagt: 'Ein Pasch. Doppelt eingeschenkt, einfach bezahlt.' } },
        { p: 0.14, wirkung: { ...trink('05', 46), zustand: { [N('mut')]: 180 }, sagt: 'Eine Fünf: „Die grüne Wand“. Danach traut man sich Dinge.' } },
        { p: 0.06, wirkung: { gib: { [N('flasche')]: 1 }, ruf: { nachtleben: 3 }, ...stempel('pasch'), sagt: 'Sechserpasch! Quim wird blass und holt die Flasche unter der Theke hervor.' } }] } }] }],
  },
  '06': { // Dachterrasse: An der Brüstung sitzt man nur mit Mindestverzehr. Zum Sonnenuntergang klatschen alle
    wahl: [{ text: 'An die Brüstung setzen (Mindestverzehr 500 Sats)', tun: { aktivitaet: N('bruestung') } }],
    aktivitaeten: { [N('bruestung')]: { form: 'dauer', name: 'An der Brüstung', text: 'Unten der Hafen, oben der Himmel, dazwischen ein Glas, das zum Platz gehört.', knopf: 'Hinsetzen', ort: ort('06'), min: 25, sek: 5, kostet: { sats: 500 }, pleite: 'Ohne Mindestverzehr steht man. Hinten.',
      wirkt: { erholung: 40, laune: 20 }, ende: [{ wirkung: { ...trink('06', 12), zustand: { [N('abendrot')]: 180 }, tagebuch: 'Auf der Dachterrasse in Dalt Vila gesessen. Mit Mindestverzehr und Aussicht.' } }, { wenn: { zeit: ['19:40', '20:45'] }, wirkung: { ...stempel('abendrot'), effekt: { art: 'jubelt', r: 6 }, sagt: 'Die Sonne ist weg. Alle klatschen. Sie kommt trotzdem nicht zurück.' } }], abbruch: { laune: -2 } } },
  },
  '07': { // Don Pep erklärt jeden Drink. Wer dreimal zugehört hat, bekommt den aus dem Regal dahinter
    wahl: [{ text: 'Zuhören, wie er einen Drink erklärt (12 Minuten)', dauert: 12, sagt: ['„Zuerst das Eis. Nicht irgendein Eis.“ Zwölf Minuten später weißt du, welches.', '„Die Orange kommt aus Sóller. Der Mann, der sie pflückt, heißt Tomeu.“ Es folgt Tomeus Leben.', '„Rühren. Nie schütteln. Schütteln ist Schreien.“ Er rührt. Es ist sehr leise.'],
      wirkung: [{ wirkung: { merke: { zu: '+1' }, ruf: { nachtleben: 1 }, erholung: 2 } }, { wenn: { merk: { zu: 3 } }, wirkung: { ...stempel('regal'), sagt: 'Don Pep nickt. Du darfst jetzt den aus dem Regal dahinter bestellen.' } }] }],
    posten: [{ id: N('regal-dahinter'), name: 'Der aus dem Regal dahinter', text: 'Ohne Etikett. Don Pep erklärt ihn nicht. Zum ersten Mal.', preis: 700, versteckt: true, wenn: { merk: { [`${W('07')}.zu`]: 3 } }, ohneEintrag: true, wirkung: trink('07', 24, { laune: 10, erholung: 6, zustand: { [N('mut')]: 120 } }), sagt: 'Er stellt das Glas hin und sagt nichts. Es ist das höchste Lob.' }],
  },
  '08': { // In der Kneipe läuft seit Jahren dasselbe Endspiel. Alle tun, als wäre es offen
    wahl: [
      { text: 'Mitfiebern (20 Minuten)', dauert: 20, sagt: ['Neunzigste Minute. Alle halten die Luft an. Wie jeden Abend.', 'Der Elfmeter. Ximena dreht den Ton lauter. Er geht rein. Wie jeden Abend.'], wirkung: { laune: 6, ruf: { nachtleben: 1 }, merke: { fan: '+1' }, effekt: { art: 'jubelt', r: 6 }, ton: 'win' } },
      { text: k => (k.team.includes('micha') ? 'Micha: „Das Ergebnis steht seit Jahren im Netz.“' : 'Sagen, wie es ausgeht'), sagt: 'Stille. Ximena stellt den Ton ab. Dann zeigt sie zur Tür. Alle zeigen zur Tür.',
        wirkung: { einmal: N('raus-08'), ruf: { nachtleben: -3 }, laune: -4, versetze: { ort: 'stadt.vara-de-rey', platz: 'treff' }, ...stempel('verraten'), tagebuch: 'In der Kneipe das Ende des Spiels verraten. Wir standen sehr schnell draußen.' } },
      { text: 'Hildegard: „Die armen Jungs in Weiß.“', wenn: { team: 'hildegard', einmal: N('trost') }, sagt: 'Hildegard tröstet die Verlierer von damals. Ximena stellt ein Bier hin: „Für die Señora. Die versteht das Spiel.“', wirkung: { einmal: N('trost'), ...trink('08', 12, { laune: 5 }), ruf: { nachtleben: 2 } } },
    ],
    orte: { zugang: [{ wenn: { einmal: N('raus-08') }, sonst: 'Du hast das Ende verraten. Heute nicht mehr. Morgen ist es wieder offen.', wer: W('08') }] },
  },
  '09': { // Wunschlied: Die Band spielt, was bezahlt wird
    wahl: [{ text: k => (heute(k, 'wunsch-frei') ? 'Ein Lied wünschen (der Bassist hat es versprochen)' : 'Ein Lied wünschen (300 Sats)'), wenn: k => heute(k, 'wunsch-frei') || sats(k) >= 300, zeige: 'immer', sperre: 'Ohne Schein kein Lied.', weiter: 'wunsch' }],
    rede: [{ id: 'wunsch', nur: true, sagt: 'Candela hält die Hand auf und den Kopf schief: „Welches?“', wahl: [
      { text: 'Hildegard: „Etwas zum Schunkeln.“', wenn: { team: 'hildegard' }, sagt: 'Die Band kennt es nicht. Hildegard singt vor. Nach vier Takten schunkelt der Laden, nach acht die Gasse.', wirkung: wunsch({ laune: 12, zustand: { [N('ohrwurm')]: 240 }, effekt: { art: 'jubelt', r: 8 } }) },
      { text: 'Das Lauteste, was ihr habt', sagt: 'Der Schlagzeuger lächelt zum ersten Mal. Danach hört man eine Weile nichts mehr.', wirkung: wunsch({ laune: 8, erholung: -4, zustand: { [N('ohrwurm')]: 180 }, effekt: [{ art: 'bebt', ms: 900 }, { art: 'steigt', was: 'note', n: 8 }] }) },
      { text: k => (k.team.includes('viktor') ? 'Viktor: „Eine Pause. Ich zahle für eine Pause.“' : 'Etwas Ruhiges'), sagt: k => (k.team.includes('viktor') ? 'Die Band legt die Instrumente weg. Fünf Minuten Stille. Viktor nickt: „Das Beste des Abends.“' : 'Eine Gitarre, sonst nichts. Sogar die Gläser werden leiser.'), wirkung: wunsch({ erholung: 8, laune: 4 }) },
      { text: 'Doch nicht' }] }],
  },
  '10': { // Blindprobe: drei Gläser, eine Frage
    wahl: [{ text: 'Blindprobe: drei Gläser, welcher ist der teure? (500 Sats)', wenn: { einmal: N('probe') }, zeige: 'immer', sperre: 'Eine Probe am Abend. Sonst ist es Trinken.', kostet: { sats: 500 }, pleite: 'Die Probe kostet. Das Raten auch.', dauert: 15,
      chance: { basis: 0.3, zustand: { angeheitert: 0.1, betrunken: -0.15, voll: -0.3 }, ruf: { nachtleben: 0.02 } },
      gut: { sagt: k => (k.team.includes('christian') ? 'Christian nimmt den, der nach Geld riecht. Es ist der richtige. Llorenç holt eine Flasche aus dem Keller.' : 'Das mittlere. Llorenç zieht die Augenbraue hoch und holt eine Flasche aus dem Keller.'),
        wirkung: { einmal: N('probe'), ...trink('10', 18, { laune: 6 }), gib: { [N('flasche')]: 1 }, ruf: { nachtleben: 3 }, ...stempel('kenner'), tagebuch: 'In der Weinbar blind den teuren erkannt. Es war geraten.' } },
      schlecht: { sagt: k => (k.team.includes('ramona') ? 'Falsch. Ramona rechnet nach: drei Gläser, ein Wein. Es war dreimal derselbe.' : 'Falsch. Es war dreimal derselbe. Llorenç sagt, das sei die eigentliche Probe.'), wirkung: { einmal: N('probe'), ...trink('10', 18), laune: -2 } } }],
  },
  '11': { // Am Fels: Nach ein paar Gläsern springt man. Was lose in der Tasche steckt, bleibt im Meer oder im Fundkorb
    wahl: [
      { text: 'Vom Fels ins Wasser springen', wenn: { wert: { pegel: 25 }, einmal: N('sprung') }, zeige: 'immer', sperre: 'Nüchtern traut sich das keiner. Und nur einmal am Abend.', sagt: 'Drei Meter. Das Wasser ist schwarz und warm. Oben klatscht Tià mit einer Hand, in der anderen hält er dein Glas.', dauert: 8,
        wirkung: [{ wirkung: { einmal: N('sprung'), nass: 300, pegel: -15, laune: 8, erholung: 4, zustand: { [N('salz')]: 150 }, effekt: { art: 'spritzt', gruppe: true, n: 14 }, ...stempel('fels'), tagebuch: 'Nachts vom Fels gesprungen. Mit Anlauf und ohne Plan.' } },
          { wenn: k => !heute(k, 'tasche-sicher') && k.rng() < 0.5, wirkung: k => verliere(k, ort('11')) }] },
      { text: 'Die Füße ins Wasser hängen (15 Minuten)', tun: { aktivitaet: N('fuesse') } },
    ],
    aktivitaeten: { [N('fuesse')]: { form: 'dauer', name: 'Füße im Wasser', text: 'Der Fels ist noch warm vom Tag. Das Meer nicht mehr.', knopf: 'Hinsetzen', ort: ort('11'), min: 15, sek: 4, wirkt: { erholung: 36, laune: 12 }, ende: { zustand: { [N('salz')]: 90 }, tagebuch: 'An der Felsbar die Füße ins Meer gehängt.' } } },
  },
};

// ---------- Die zehn Bars ----------
// drinks: [Kennung, Name, Text, Grundpreis, Wirkung] · gast: [Name, look, Sätze, Text der Option, Preis, Antwort, Wirkung]
const BARS = [
  { nr: '01', name: 'El Ancla Torcida', art: 'Cocktailbar am Hafen', auf: ['19:00', '01:30'], farbe: [1, 0.36, 0.55], wirt: ['Marisol', { hemd: '#E0457B', haar: '#2B1B12' }],
    zettel: 'Rollladen unten. Zettel: „Ab sieben. Vorher bin ich am Strand. Nicht suchen. Marisol.“', gruss: ['Setzt euch. Die Hocker wackeln alle. Das Schiff auch.', 'Wer zahlt? Oder schreiben wir an?'],
    klang: { musik: { bpm: 104, noten: [64, 0, 67, 69, 0, 67, 64, 62], form: 'triangle', laut: 0.16 }, rauschen: { laut: 0.3, tief: 900, welle: 0.25 } },
    drinks: [['anker', 'Schiefer Anker', 'Rum, Limette, Schlagseite.', 900, { pegel: 22, laune: 5 }], ['hafenwasser', 'Hafenwasser', 'Blau. Schmeckt besser, als es heißt.', 800, { pegel: 18, laune: 7 }], ['landgang', 'Landgang', 'Ohne Alkohol, mit Minze. Für den, der noch fahren muss. Oder gehen.', 500, { pegel: -3, erholung: 5, laune: 2 }], ['oliven', 'Oliven', 'Eine Schale. Zählt als Abendessen.', 400, { satt: 14 }]],
    gast: ['Kapitän Rufus', { hemd: '#27408B', hut: 'kappe', haar: '#D8D8D8' }, ['Ich hatte ein Boot. Dann hatte die Bank ein Boot.', 'Der Hafen war früher leiser. Ich auch.'], 'Einen ausgeben (400 Sats)', 400, 'Der letzte Bus fährt um zehn nach zwölf. Der davor mit der Drei im Fenster fährt im Kreis. Den nehmen nur die, die schon doppelt sehen.', { einmal: N('gewarnt'), kennt: ['stadt.bushalt', 'stadt.taxistand'] }] },
  { nr: '02', name: 'The Leaky Dinghy', art: 'Pub am Hafen', auf: ['19:00', '02:00'], farbe: [0.35, 0.9, 0.45], wirt: ['Gareth', { hemd: '#1E5C3A', haar: '#B5651D', haut: '#F3C9A8' }],
    zettel: 'Rollladen unten. Zettel: „Open at seven. If closed: knock. If still closed: it’s closed.“', gruss: ['Alright? Pint oder Pint?', 'Fußball läuft. Welches Spiel, ist egal.'],
    klang: { rauschen: { laut: 0.6, tief: 1500, welle: 0.3 }, musik: { bpm: 100, noten: [55, 55, 58, 55, 0, 60, 58, 0], form: 'sawtooth', laut: 0.1 } },
    drinks: [['pint', 'Pint', 'Lauwarm aus Überzeugung.', 500, { pegel: 15, laune: 4 }], ['cider', 'Cider', 'Apfel, der es hinter sich hat.', 550, { pegel: 13, laune: 6 }], ['chips', 'Chips mit Essig', 'In einer Schale, die mal ein Aschenbecher war.', 350, { satt: 16, pegel: -2 }], ['kurzer', 'Ein Kurzer', 'Gareth sagt nicht, was drin ist. Gareth weiß es auch nicht.', 400, { pegel: 20, laune: 2 }]],
    gast: ['Kenneth', { hemd: '#FFFFFF', haut: '#F0A58C', rot: 0.6, hand: 'krug' }, ['Since ninety-four, mate. Came for a week.', 'Die Sonne ist nichts für mich. Deshalb sitze ich hier.'], 'Ein Pint für Kenneth (500 Sats)', 500, 'Cheers. Ich sag den Jungs im Hotel, dass du in Ordnung bist. Die hören auf mich. Manchmal.', { ruf: { englaender: 2 }, merkeBei: { 'gaeste-englaender': { kenneth: '+1' } } }] },
  { nr: '03', name: 'Sa Guitarra Coixa', art: 'Bar mit Live-Musik in Sa Penya', auf: ['20:00', '02:00'], farbe: [1, 0.75, 0.25], wirt: ['Bernat', { hemd: '#5B3A29', haar: '#1B1B1B', brille: true }],
    zettel: 'Rollladen unten. Zettel: „Ab acht. Die Gitarre schläft. Der Wirt auch.“', gruss: ['Leise bestellen. Laut klatschen.', 'Die Bühne ist offen. Der Applaus nicht immer.'],
    klang: { musik: { bpm: 92, noten: [57, 60, 64, 60, 57, 0, 55, 59, 62, 59, 55, 0], form: 'triangle', laut: 0.22 }, rauschen: { laut: 0.25, tief: 1100 } },
    drinks: [['hierbas', 'Hierbas', 'Kräuter von der Insel. Hilft gegen alles, außer gegen sich selbst.', 600, { pegel: 18, kater: -4 }], ['roter', 'Roter vom Fass', 'Im Wasserglas. Das Glas ist das Ehrlichste daran.', 500, { pegel: 14, laune: 4 }], ['mut', 'Bühnenwasser', 'Klar, kurz, scharf. Danach singt man.', 700, { pegel: 16, zustand: { [N('mut')]: 120 } }], ['mandeln', 'Geröstete Mandeln', 'Warm. Die Tüte knistert im Takt.', 400, { satt: 12, laune: 2 }]],
    gast: ['Rosalia', { hemd: '#8E2A8E', haar: '#3A1F1F', hand: 'glas' }, ['Der DJ im Soterrani ist mein Neffe. Er schuldet mir drei Sommer.', 'Ich habe hier schon gesungen, da stand das Haus noch gerade.'], 'Einen ausgeben und nach der Gästeliste fragen (600 Sats)', 600, 'Sag an der Tür: „Von der Tante.“ Mehr nicht. Er weiß dann schon.', { einmal: N('liste'), ...stempel('liste'), kennt: 'stadt-club' }] },
  { nr: '05', name: 'La Lluna Torta', art: 'Cocktailbar in der Carrer Alt', auf: ['20:00', '02:30'], farbe: [0.55, 0.6, 1], wirt: ['Quim', { hemd: '#22223B', haar: '#6B4A2A', hand: 'glas' }],
    zettel: 'Rollladen unten. Zettel: „Wenn der Mond da ist, bin ich auch da. Ab acht.“', gruss: ['Karte oder Becher?', 'Der Becher lügt nie. Er übertreibt nur.'],
    klang: { musik: { bpm: 84, noten: [62, 0, 65, 0, 69, 67, 65, 0], form: 'sine', laut: 0.18 } },
    drinks: [['mond', 'Schiefer Mond', 'Gin, Zitrone, eine Scheibe Gurke, die sich fehl am Platz fühlt.', 1000, { pegel: 22, laune: 6 }], ['neumond', 'Neumond', 'Kaffee, Likör, kein Schlaf.', 900, { pegel: 14, erholung: -4, laune: 5 }], ['halbmond', 'Halbmond', 'Halb so stark. Kostet dasselbe.', 800, { pegel: 10, laune: 3 }], ['wasser', 'Wasser vom Berg', 'Der Berg ist der Hahn hinter der Theke.', 300, { pegel: -5, kater: -3 }]],
    gast: ['El Mudo', { hemd: '#3D3D3D', haar: '#111111', hut: 'kappe' }, ['…', '(Er nickt. Dann nickt er nochmal.)'], 'Einen hinstellen (500 Sats)', 500, 'Er sagt nichts. Er zeichnet auf den Bierdeckel: einen Platz, eine Katze, eine Luke, einen Pfeil nach unten. Den Deckel schiebt er herüber.', { flag: { [N('luke')]: true }, gib: { [N('deckel')]: 1 }, kennt: 'stadt.sa-penya' }] },
  { nr: '06', name: 'Es Terrat', art: 'Dachterrasse in Dalt Vila', auf: ['19:00', '01:00'], farbe: [1, 0.55, 0.2], wirt: ['Aina', { hemd: '#F4F1E8', haar: '#8A5A2B', brille: true }],
    zettel: 'Rollladen unten. Zettel: „Die Treppe ist ab sieben offen. Der Aufzug ist die Treppe.“', gruss: ['Sechsundneunzig Stufen. Der erste Schluck geht aufs Herz.', 'An der Brüstung nur mit Glas. Die Aussicht arbeitet nicht umsonst.'],
    klang: { musik: { bpm: 76, noten: [69, 0, 0, 72, 0, 67, 0, 0], form: 'sine', laut: 0.14 }, rauschen: { laut: 0.2, tief: 600, welle: 0.15 } },
    drinks: [['abendrot', 'Abendrot', 'Orange unten, rot oben. Wie draußen, nur teurer.', 1300, { pegel: 20, laune: 9 }], ['burgblick', 'Burgblick', 'Schaumwein. Die Burg ist nicht im Preis. Fühlt sich aber so an.', 1500, { pegel: 16, laune: 10, erholung: 3 }], ['zisterne', 'Zisterne', 'Wasser mit Zitrone, im Weinglas, zum Weinpreis.', 600, { pegel: -4, erholung: 4 }], ['brotzeit', 'Brot mit Öl', 'Vier Scheiben. Das Öl hat einen Namen und eine Familie.', 700, { satt: 18 }]],
    gast: ['Das Paar mit dem Selfiestab', { hemd: '#F2C94C', hand: 'kamera', hut: 'stroh' }, ['Können Sie mal? Nein, quer. Nein, mit der Burg.', 'Wir sind seit sechs hier. Wegen des Lichts.'], 'Ein Foto von den beiden machen (10 Minuten)', 0, 'Vierzig Fotos. Auf einem haben beide die Augen offen. Er drückt dir zum Dank zwei Scheine in die Hand.', { sats: 300, laune: 3, dauert: 10 }] },
  { nr: '07', name: 'Sol i Ombra', art: 'Cocktailbar an der Plaça del Sol', auf: ['19:00', '01:30'], farbe: [1, 0.9, 0.35], wirt: ['Don Pep', { hemd: '#FFFFFF', haar: '#C8C8C8', hose: '#111111' }],
    zettel: 'Rollladen unten. Zettel: „Geöffnet ab 19 Uhr. Erklärungen ab 19:05.“', gruss: ['Sie möchten etwas trinken. Dann müssen wir zuerst über Eis sprechen.', 'Nehmen Sie Platz. Es dauert. Es lohnt sich.'],
    klang: { musik: { bpm: 70, noten: [60, 64, 67, 71, 67, 64], form: 'sine', laut: 0.13 } },
    drinks: [['sol', 'Sol', 'Hell, bitter, ehrlich. Don Pep sagt: der Tag.', 1100, { pegel: 18, laune: 6 }], ['ombra', 'Ombra', 'Dunkel, süß, langsam. Don Pep sagt: der Abend.', 1100, { pegel: 22, erholung: 4 }], ['siesta', 'Siesta', 'Ohne Alkohol. Don Pep sagt nichts dazu. Er schaut nur.', 700, { pegel: -3, erholung: 7 }], ['oliventrio', 'Drei Oliven', 'Auf einem Spieß. Jede hat eine Geschichte.', 500, { satt: 8, laune: 3 }]],
    gast: ['Señora Remei', { hemd: '#6B2D5C', haar: '#EDEDED', brille: true, hand: 'glas' }, ['Ich trinke seit vierzig Jahren denselben. Er hat sich verändert. Ich nicht.', 'Früher hat Pep schneller erklärt. Da kannte er weniger.'], 'Ihr den nächsten bezahlen (700 Sats)', 700, 'Sie holt ein Fläschchen aus der Handtasche: „Von meiner Mutter. Morgen früh einen Löffel. Nicht riechen.“', { gib: { [N('kraeuter')]: 1 } }] },
  { nr: '08', name: 'La Prórroga', art: 'Kneipe mit Fußball an der Vara de Rey', auf: ['19:00', '01:30'], farbe: [0.3, 0.75, 1], wirt: ['Ximena', { hemd: '#B22222', haar: '#1A1A1A' }],
    zettel: 'Rollladen unten. Zettel: „Anpfiff 19 Uhr. Wie jeden Tag.“', gruss: ['Psst. Es steht noch null zu null.', 'Setz dich. Gleich kommt die Ecke.'],
    klang: { rauschen: { laut: 0.7, tief: 1400, welle: 0.35 } },
    drinks: [['cana', 'Caña', 'Klein, kalt, schnell. Das Gegenteil vom Spiel.', 400, { pegel: 10, laune: 3 }], ['halbzeit', 'Halbzeit', 'Bier mit Limo. Für die zweite Hälfte.', 450, { pegel: 7, laune: 4, erholung: 2 }], ['bocadillo', 'Bocadillo', 'Schinken, Brot, sonst nichts. Hält bis zur Verlängerung.', 600, { satt: 30 }], ['verlaengerung', 'Verlängerung', 'Anis. Für alle, die nicht nach Hause wollen.', 500, { pegel: 19 }]],
    gast: ['Die drei vom Tresen', { hemd: '#D8D8D8', hand: 'krug' }, ['Heute schaffen sie es.', 'Der Schiedsrichter war schon damals gekauft. Also heute.'], 'Eine Runde für die drei (900 Sats)', 900, 'Sie rücken zusammen. Einer schiebt dir die Hälfte von seinem Bocadillo hin. Das ist hier ein Orden.', { satt: 14, ruf: { nachtleben: 3 } }] },
  { nr: '09', name: 'El Trasto', art: 'Bar mit Live-Musik in La Marina', auf: ['20:00', '02:00'], farbe: [0.95, 0.35, 0.95], wirt: ['Candela', { hemd: '#111111', haar: '#C0392B' }],
    zettel: 'Rollladen unten. Zettel: „Ab acht laut. Vorher: Soundcheck. Auch laut.“', gruss: ['Was?! … WAS?! … Ach so. Die Karte.', 'Die Band nimmt Wünsche. Die Band nimmt auch Scheine.'],
    klang: { musik: { bpm: 132, noten: [52, 52, 55, 52, 57, 52, 55, 59], form: 'square', laut: 0.2 }, rauschen: { laut: 0.4, tief: 2200 } },
    drinks: [['verstaerker', 'Verstärker', 'Wodka, Ingwer, Rückkopplung.', 900, { pegel: 24, laune: 6 }], ['zugabe', 'Zugabe', 'Dasselbe nochmal. Steht so auf der Karte.', 900, { pegel: 24, laune: 4 }], ['ohrstoepsel', 'Stilles Wasser', 'Das Einzige hier, das still ist.', 350, { pegel: -4, erholung: 3 }], ['nachos', 'Nachos', 'Mit Käse, der Fäden zieht bis zur Bühne.', 600, { satt: 20 }]],
    gast: ['Der Bassist', { hemd: '#2C2C54', haar: '#111111', brille: true }, ['Mich hört keiner. Aber wenn ich aufhöre, merken es alle.', 'Vier Saiten. Reicht.'], 'Dem Bassisten einen ausgeben (500 Sats)', 500, 'Er nickt im Takt: „Dein nächstes Lied geht auf mich. Sag es Candela nicht.“', { einmal: N('wunsch-frei') }] },
  { nr: '10', name: 'Es Celleret', art: 'Weinbar an der Carrossa', auf: ['19:00', '00:45'], farbe: [0.75, 0.2, 0.35], wirt: ['Llorenç', { hemd: '#4A2C2A', haar: '#7A7A7A', brille: true }],
    zettel: 'Rollladen unten. Zettel: „Der Wein ruht bis 19 Uhr. Ich auch.“', gruss: ['Rot, weiß oder ehrlich?', 'Hier wird nicht bestellt. Hier wird beraten. Dann wird bestellt.'],
    klang: { rauschen: { laut: 0.22, tief: 800 }, musik: { bpm: 60, noten: [57, 0, 64, 0, 60, 0, 0, 0], form: 'triangle', laut: 0.1 } },
    drinks: [['rot', 'Glas Roter', 'Von der Insel. Schwer wie der Heimweg.', 700, { pegel: 15, laune: 5 }], ['weiss', 'Glas Weißer', 'Kalt. Llorenç sagt „mineralisch“. Er meint: kalt.', 700, { pegel: 13, laune: 5, erholung: 2 }], ['flasche', 'Die Flasche zum Mitnehmen', 'Mit Korken. Für später oder für jemanden.', 1800, { gib: { [N('flasche')]: 1 } }], ['kaese', 'Käseteller', 'Vier Sorten, eine davon lebt.', 800, { satt: 22, laune: 3 }]],
    gast: ['Madó Antònia', { hemd: '#2F4F4F', haar: '#F5F5F5', hand: 'glas' }, ['Ich komme wegen des Käses. Der Wein kommt wegen mir.', 'Llorenç stellt bei der Probe immer denselben hin. Aber das weißt du nicht von mir.'], 'Ihr ein Glas spendieren (700 Sats)', 700, 'Sie beugt sich herüber: „Wenn er dich raten lässt: das mittlere. Immer. Seit neunzehnhundertirgendwas.“', { zustand: { [N('mut')]: 120 }, merkeBei: { [W('10')]: { tipp: '+1' } } }] },
  { nr: '11', name: 'Sa Roca Calenta', art: 'Strandbar am Fels', auf: ['20:00', '02:00'], farbe: [0.2, 0.9, 0.85], wirt: ['Tià', { hemd: '#3FC1B0', haar: '#E8D6A0', kurz: true, haut: '#B9773F' }],
    zettel: 'Rollladen unten. Zettel: „Tagsüber gehört der Fels den Möwen. Ab acht wieder mir.“', gruss: ['Schuhe aus. Der Fels mag keine Schuhe.', 'Wer springt, trinkt vorher aus.'],
    klang: { rauschen: { laut: 0.55, tief: 700, welle: 0.2 }, musik: { bpm: 88, noten: [59, 62, 66, 62, 0, 64, 62, 0], form: 'triangle', laut: 0.12 } },
    drinks: [['brandung', 'Brandung', 'Rum und Kokos. Das Salz kommt vom Wind.', 800, { pegel: 20, laune: 7 }], ['ebbe', 'Ebbe', 'Bier aus der Kühlbox. Die Kühlbox ist das Meer.', 450, { pegel: 12, laune: 4 }], ['flut', 'Flut', 'Dasselbe, nur doppelt.', 850, { pegel: 24, laune: 5 }], ['melone', 'Melone', 'Ein Viertel, kalt. Tropft bis zum Ellbogen.', 400, { satt: 10, pegel: -3, erholung: 3 }]],
    gast: ['Die Schwimmerin', { hemd: '#1B6CA8', haar: '#3B2F2F', kurz: true }, ['Ich schwimme jeden Abend zur Mole und zurück. Es fragt keiner, warum.', 'Spring nie mit voller Tasche.'], 'Ihr eine Melone ausgeben (400 Sats)', 400, 'Sie zeigt auf einen Spalt im Fels: „Da rein mit den Sachen. Da kommt keine Welle hin und keine Möwe.“', { einmal: N('tasche-sicher') }] },
];

const AUF = Object.fromEntries(BARS.map(b => [b.nr, b.auf]));
const SPRUECHE = [ // was die eigenen Rüthers in den Bars sagen
  ['01', 'christian', k => `Ein Schiefer Anker: ${Math.round(preisJetzt(900, k) / 100) / 10}k Sats. In vier Jahren ist das ein Boot.`], ['01', 'ramona', 'Auf dem Deckel sind sechs Striche. Wir hatten fünf.'],
  ['02', 'viktor', 'Endlich ein Stuhl mit Lehne. Hier bleibe ich.'], ['02', 'micha', 'Der Fernseher hat einen Farbstich. Das ist der Kondensator.'],
  ['03', 'hildegard', 'Der Junge an der Gitarre ist zu dünn. Hat hier jemand eine Stulle?'], ['03', 'viktor', 'Offene Bühne. Geschlossene Ohren.'],
  ['05', 'christian', 'Würfeln ist Risiko ohne Rendite. Ich nehme zwei.'], ['05', 'micha', 'Der Becher ist gezinkt. Ich höre das.'],
  ['06', 'viktor', 'Sechsundneunzig Stufen. Ich habe mitgezählt. Runter zähle ich auch.'], ['06', 'hildegard', 'So eine Aussicht. Und keiner isst etwas.'],
  ['07', 'ramona', 'Zwölf Minuten Erklärung, vier Schlucke. Das sind drei Minuten je Schluck.'], ['07', 'christian', 'Der Mann verkauft Zeit. Kluges Modell.'],
  ['08', 'micha', 'Das Spiel ist älter als meine PS3.'], ['08', 'viktor', 'Abseits. Das war damals schon Abseits.'],
  ['09', 'hildegard', 'Schön laut. Da hört man wenigstens nichts.'], ['09', 'viktor', 'Ich verklage den Schlagzeuger. Auf Unterlassung.'],
  ['10', 'christian', 'Wein als Geldanlage. Er liegt nur herum und wird teurer. Wie ich.'], ['10', 'hildegard', 'Zu dem Käse gehört Brot. Ich habe welches dabei.'],
  ['11', 'micha', 'Die Kühlbox ist das Meer. Endlich Technik, der ich traue.'], ['11', 'ramona', 'Drei Meter Fels, ein Meter Wasser. Ich habe nachgemessen. Mit den Augen.'],
];

function bar(b) {
  const { nr } = b, o = ort(nr), D = DREH[nr] || {}, auf = [b.auf], zu = { nicht: { zeit: auf } }, [wname, wlook] = b.wirt, [gname, glook, gsagt, gtext, gpreis, gantwort, gwirk] = b.gast, sitz = ['01', '02', '07', '08'].includes(nr);
  const posten = [...b.drinks.flatMap(([id, name, text, basis, w]) => drink(id, name, text, basis, w.pegel >= 10 ? trink(nr, w.pegel, w) : { ...w, ...stempel(`bar-${nr}`) }, w.pegel >= 10 ? {} : { dauert: w.satt ? 15 : 6 })), ...(D.posten || [])];
  return {
    orte: { [o]: { name: b.name, offen: auf, zu: b.zettel, zugang: [NICHT_VOLL(nr), ...(D.orte?.zugang || [])], klang: [{ wenn: { zeit: auf }, ...b.klang }] } },
    karten: { [K(nr)]: { name: b.name, text: `${b.art}. Die Preise steigen um zehn und um Mitternacht.`, ort: o, art: 'bar', warte: 3, ruf: 'nachtleben', platz: 'theke', posten } },
    punkte: [
      { id: N(`theke-${nr}`), ort: o, platz: 'theke', i: 0, name: b.name, zeichen: 'glas', wenn: { zeit: auf }, tun: { karte: K(nr) } },
      { id: N(`zettel-${nr}`), ort: o, platz: 'tuer', name: `${b.name}: Rollladen`, zeichen: 'frage', klein: true, wenn: zu, tun: { sagt: b.zettel, wirkung: { kennt: o, einmal: N(`zettel-${nr}`) } } },
    ],
    figuren: [
      { id: W(nr), name: wname, zeigName: true, tags: ['stadt', 'wirt', N('wirt')], look: wlook, nachts: true,
        tag: [{ von: '05:30', weg: true }, { von: b.auf[0], ort: o, platz: 'personal', tut: 'steht hinter der Theke' }, { von: b.auf[1], weg: true }],
        nah: [{ wenn: k => k.s.flags[N('fund-bar')] === o, r: 3, sagt: 'Du hast gestern etwas liegen lassen. Es liegt im Korb.', einmal: 'tag' }, { wenn: { zustand: 'voll' }, r: 3, sagt: 'Für dich nur noch Wasser.', einmal: 'besuch' }, { wenn: { zustand: N('lokalheld') }, r: 3, sagt: 'Da kommt die Stimme von der Bühne!', einmal: 'tag', wirkung: { laune: 2 } }, { wenn: { merk: { glas: 6 } }, r: 3, sagt: 'Das Übliche?', einmal: 'tag' }],
        rede: [{ sagt: b.gruss, wahl: [{ text: 'Die Karte', tun: { karte: K(nr) } }, ...(D.wahl || []), FUND(nr), { text: 'Schon gut' }] }, ...(D.rede || [])] },
      { id: G(nr), name: gname, zeigName: true, tags: ['stadt', N('stammgast')], look: glook, nachts: true, ...(nr === '08' && { n: 3, zusammen: true }), ...(nr === '06' && { n: 2, zusammen: true }),
        tag: [{ von: '05:30', weg: true }, { von: b.auf[0], ort: o, platz: sitz ? 'sitz' : 'treff', tut: 'sitzt, wo er immer sitzt', ...(nr === '08' && { als: { bewegt: 'jubelt', hand: 'krug' } }) }, { von: b.auf[1], weg: true }],
        nah: [{ wenn: { merk: { drink: 1 } }, r: 3, sagt: 'Mein Sponsor!', einmal: 'tag' }],
        rede: [{ sagt: gsagt, wahl: [{ text: gtext, wenn: { einmal: N(`aus-${nr}`) }, ...(gpreis && { kostet: { sats: gpreis }, pleite: 'So viel ist nicht mehr da.' }), zeige: 'immer', sperre: 'Heute schon erledigt.', sagt: gantwort, wirkung: { merke: { drink: '+1' }, ruf: { nachtleben: 1 }, laune: 2, ...gwirk, einmal: [N(`aus-${nr}`), ...[gwirk.einmal || []].flat()] } }, { text: 'Schönen Abend noch' }] }] },
    ],
    dinge: D.dinge || {}, aktivitaeten: D.aktivitaeten || {}, anhang: D.anhang || [],
    sprueche: SPRUECHE.filter(s => s[0] === nr).map(([, wer, sagt]) => ({ wenn: { ort: o, zeit: auf, team: wer }, wer, sagt })),
  };
}

const teile = BARS.map(bar);
export const BAR_LISTE = BARS.map(b => ({ nr: b.nr, ort: ort(b.nr), name: b.name, art: b.art, auf: b.auf, farbe: b.farbe }));
export { AUF };
export default {
  orte: Object.assign({}, ...teile.map(t => t.orte)), karten: Object.assign({}, ...teile.map(t => t.karten)), punkte: teile.flatMap(t => t.punkte), figuren: teile.flatMap(t => t.figuren),
  dinge: { ...Object.assign({}, ...teile.map(t => t.dinge)),
    [N('flasche')]: { name: 'Flasche von der Insel', text: 'Rot, schwer, mit Korken. Zum Trinken, Verschenken oder Hinstellen.', tags: ['souvenir'], stapel: 3, zeichne: { form: 'dose', farbe: '#7A1F35' }, benutzen: { wirkung: { pegel: 30, laune: 6, zaehle: N('drink'), dauert: 20 }, sagt: 'Der Korken ploppt. Gläser hat keiner. Es geht auch so.' } },
    [N('kraeuter')]: { name: 'Fläschchen von Remeis Mutter', text: 'Braun, ohne Etikett. Ein Löffel am Morgen. Nicht riechen.', stapel: 3, zeichne: { form: 'dose', farbe: '#5B3A29' }, benutzen: { wirkung: { kater: -35, laune: -2, dauert: 2 }, sagt: 'Es schmeckt, wie ein Keller riecht. Der Kopf wird leiser.' } },
    [N('deckel')]: { name: 'Bierdeckel von El Mudo', text: 'Gezeichnet: ein Platz, eine Katze, eine Luke, ein Pfeil nach unten.', zeichne: { form: 'brief', farbe: '#E9E4D2' }, benutzen: { wirkung: { kennt: 'stadt.sa-penya', flag: { [N('luke')]: true } }, sagt: 'Plaça de sa Drassaneta. Wo die Katze sitzt, geht es hinunter.', bleibt: true } },
  },
  aktivitaeten: Object.assign({}, ...teile.map(t => t.aktivitaeten)), anhang: teile.flatMap(t => t.anhang), sprueche: teile.flatMap(t => t.sprueche),
};
