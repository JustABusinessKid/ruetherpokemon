// Ibiza-Welt, Paket „nachtleben“: die Tanzbar „Es Soterrani“. Oben in der Gasse (stadt.bar-04) stehen Türsteher und Schlange, unten im Keller (Karte stadt-club,
// tools/nachtleben/raeume.py) Bar, Tanzfläche, DJ-Pult, die Ecke hinter der Kordel und der Notausgang zur Plaça de sa Drassaneta. Alles erfunden.
import { N, drink, stempel, heute, hat, wirke, gilt, CLUB, TUER, GASSE, CLUB_AUF, hose, baden, souvenirHut, verkleidet, hut, brille, touristennacht } from './gemein.js';

const TS = N('tuersteher'), DJ = N('dj'), KORDEL = N('kordel'), NEUS = N('barfrau'), EINTRITT = 900, sats = k => k.env?.sats?.get?.() ?? 0;
const AUF = [CLUB_AUF], BAND = N('bandchen');
// Wer nicht ansteht und nicht zahlt: Bändchen vom Verteiler, Name auf der Liste, für immer auf der Liste (DJ, Maciàs Stulle) oder mittwochs der Souvenir-Hut
export const frei = k => hat(k.s, BAND) > 0 || heute(k, 'liste') || !!k.s.flags[N('stammgast')] || (touristennacht(k) && souvenirHut(k));
const RAUS = { einmal: N('raus'), versetze: { ort: TUER, platz: 'treff' }, laune: -4, ruf: { nachtleben: -2 }, ...stempel('raus'), tagebuch: 'Aus dem Soterrani geflogen. Die Treppe hoch ging schneller als runter.' };
const rein = { einmal: [N('dran'), N('eintritt')], reise: CLUB };

// Die Tür, Regel für Regel. id = woran auswege() erkennt, was fehlt. Die Regeln eines Raums gelten auch für seine Bereiche (Bar, Kordel): Wer schon unten ist,
// wird nicht noch einmal gemustert (unten gelten die eigenen Regeln von Bar und Kordel)
const tuer = w => k => k.karte === CLUB || gilt(w, k);
const REGELN = [
  { id: 'raus', wenn: tuer(k => !heute(k, 'raus') || verkleidet(k)), sonst: 'Dich habe ich heute schon hinausgetragen. Mein Rücken erinnert sich an dein Gesicht.', wer: TS },
  { id: 'voll', wenn: tuer({ ohne: 'voll' }), sonst: 'Du stehst schief. Unten ist eine Treppe. Nein.', wer: TS },
  { id: 'nass', wenn: tuer({ ohne: 'nass' }), sonst: 'Tropfend kommt hier keiner runter. Der Keller ist feucht genug.', wer: TS },
  { id: 'baden', wenn: tuer(k => !baden(k)), sonst: 'Keine Badehose, keine Schlappen. Das ist ein Keller, kein Strand.', wer: TS },
  { id: 'hose', wenn: tuer(k => hose(k) || touristennacht(k)), sonst: 'Lange Hose. Unten sieht keiner die Knie, aber ich weiß, dass sie da sind.', wer: TS },
  { id: 'hut', wenn: tuer(k => !souvenirHut(k) || touristennacht(k)), sonst: 'Mit dem Hut nicht. Der Hut weiß, warum. Mittwochs ist es andersherum.', wer: TS },
  { id: 'reihe', wenn: tuer(k => frei(k) || heute(k, 'dran')), sonst: 'Hinten anstellen. Die Schlange fängt da an, wo sie aufhört.', wer: TS },
  { id: 'eintritt', wenn: tuer(k => frei(k) || heute(k, 'eintritt')), sonst: 'Eintritt neunhundert. In Sats, nicht in Geschichten.', wer: TS },
];
const gestempelt = k => !heute(k, 'hinten') || heute(k, 'eintritt') || frei(k) || heute(k, 'geduldet');   // wer durch die Luke kam, hat keinen Stempel
// Was an der Tür geht, je nachdem, woran es hängt (fuer = Kennung der Regel). Dieselben Wege bietet Macià im Gespräch an
const WEGE = [
  { fuer: ['raus'], nur: k => !verkleidet(k), text: 'Was, wenn ich anders aussehe?', sagt: 'Macià schaut in die Gasse: „Ich merke mir Gesichter. Hüte und Brillen merke ich mir nicht.“ Hut und Brille gibt es im Hotelladen und in La Marina.', wirkung: { einmal: N('tipp-hut') } },
  { fuer: ['hut'], text: 'Hut abnehmen', sagt: 'Der Hut verschwindet in der Tasche. Macià nickt: „Jetzt sehe ich einen Menschen.“', wirkung: { lege: 'kopf' } },
  { fuer: ['hose', 'baden'], text: 'Wo bekommt man jetzt eine Hose?', sagt: 'Macià zuckt mit den Schultern: „Mode in La Marina, bis elf. Oder Mittwoch wiederkommen, da ist Touristennacht. Da ist alles egal, solange ein Hut dabei ist.“', wirkung: { kennt: 'stadt.hippiemarkt' } },
  { fuer: ['reihe'], text: 'Hinten anstellen', tun: { aktivitaet: N('anstehen') } },
  { fuer: ['eintritt'], text: `Eintritt zahlen (${EINTRITT} Sats)`, kostet: { sats: EINTRITT }, pleite: 'Macià zählt mit. Es reicht nicht.', sagt: 'Ein Stempel auf den Handrücken. Er zeigt einen Keller. Oder einen Fleck.', wirkung: rein },
  { fuer: ['eintritt'], team: 'ramona', text: 'Ramona: „Neunhundert für alle oder je Nase? Dann will ich die Preisliste sehen.“', wenn: { einmal: N('rabatt') }, kostet: { sats: 600 }, pleite: 'Auch sechshundert sind nicht da.', sagt: 'Macià hat keine Preisliste. Ramona hat einen Stift. Man einigt sich auf sechshundert.', wirkung: { ...rein, einmal: [N('dran'), N('eintritt'), N('rabatt')] } },
  { fuer: ['eintritt'], team: 'micha', text: 'Micha: „Dein Funkgerät rauscht. Gib mal her.“', wenn: { einmal: N('funk') }, dauert: 8, sagt: 'Micha dreht an einer Schraube, die es vorher nicht gab. Das Rauschen ist weg. Macià hört zum ersten Mal, was unten los ist. Er winkt euch durch.', wirkung: { ...rein, einmal: [N('dran'), N('eintritt'), N('funk')], merkeBei: { [TS]: { funk: '+1' } } } },
  { fuer: ['reihe', 'eintritt'], team: 'viktor', text: 'Viktor: „Hausrecht? Nach welchem Paragraphen? Und wo hängt der aus?“', wenn: { einmal: N('recht') }, dauert: 12, wirkung: { zaehle: N('diskutiert') }, chance: { basis: 0.4, zustand: { angeheitert: 0.1, betrunken: -0.15 }, ruf: { nachtleben: 0.02 } },
    gut: { sagt: 'Nach zwölf Minuten über Aushangpflicht, Vertragsfreiheit und die Zumutbarkeit von Treppen tritt Macià zur Seite. Nicht aus Überzeugung. Damit es aufhört.', wirkung: { ...rein, einmal: [N('dran'), N('eintritt'), N('recht')], ...stempel('recht'), tagebuch: 'Viktor hat den Türsteher mit Vertragsrecht mürbe gemacht.' } },
    schlecht: { sagt: 'Macià hört zwölf Minuten zu. Dann sagt er: „Paragraph Tür.“ Und zeigt in die Gasse.', wirkung: { ...RAUS, einmal: [N('raus'), N('recht')] } } },
  { fuer: ['reihe', 'eintritt'], team: 'hildegard', text: 'Hildegard: „Junge, hast du heute schon was gegessen?“', wenn: { nie: N('stulle') }, sagt: 'Aus der Handtasche kommt ein Brot in Alufolie. Macià isst es im Stehen und sagt lange nichts. Dann: „Die Señora und ihre Leute stehen ab heute auf der Liste. Immer.“',
    wirkung: { nie: N('stulle'), flag: { [N('stammgast')]: true }, merkeBei: { [TS]: { stulle: '+1' } }, ...stempel('stulle'), tagebuch: 'Hildegard hat den Türsteher gefüttert. Wir stehen jetzt auf der Liste.', reise: CLUB } },
  { fuer: ['reihe', 'eintritt'], team: 'christian', text: 'Christian: „Ich zahle on-chain. Hast du eine Adresse?“', wenn: { einmal: N('onchain') }, dauert: 10, sagt: 'Macià hat ein Klemmbrett. Christian erklärt zehn Minuten lang, warum das dasselbe ist. Die Schlange hinter euch wird länger und dann sehr still.', wirkung: { einmal: N('onchain'), ruf: { nachtleben: -1 }, laune: 2 } },
  { fuer: ['reihe', 'eintritt'], nur: k => !!k.s.flags[N('luke')], text: 'Zur Luke an der Plaça de sa Drassaneta', wirkung: { reise: GASSE } },
];
const nackt = ({ fuer, team, nur, ...o }) => o, passt = (o, k, was) => o.fuer.includes(was) && (!o.team || k.team.includes(o.team)) && (!o.nur || o.nur(k));
const haengt = k => REGELN.find(R => !gilt(R.wenn, k))?.id || '';                  // woran es bei dem, der fragt, gerade hängt
const wege = (k, was) => WEGE.filter(o => passt(o, k, was) && gilt(o.wenn, k)).map(nackt);
const WEGE_REDE = WEGE.map(o => ({ ...nackt(o), wenn: { alle: [k => passt(o, k, haengt(k)), ...(o.wenn ? [o.wenn] : [])] } }));
const VIP = { einmal: N('vip'), ...stempel('vip') };
const VIP_WEGE = [
  { text: 'Wie kommt man hinter die Kordel?', sagt: 'Guillem zählt an den Fingern ab: „Flasche mit Wunderkerze von der Bar. Oder man kennt jemanden. Oder man ist jemand.“', wirkung: { einmal: N('tipp-vip') } },
  { text: 'Christian: „Ich bin Investor. Der Herr da drin erwartet mich.“', wenn: { team: 'christian', einmal: N('investor') }, wirkung: { zaehle: N('diskutiert') }, chance: { basis: 0.45, traegt: { schick: 0.25 }, zustand: { betrunken: -0.2 } },
    gut: { sagt: 'Guillem hebt die Kordel. Christian geht durch, als gehöre ihm der Keller. In vier Jahren vielleicht.', wirkung: { ...VIP, einmal: [N('vip'), N('investor')] } }, schlecht: { sagt: '„Investoren tragen andere Schuhe.“ Die Kordel bleibt unten.', wirkung: { einmal: N('investor'), laune: -2 } } },
  { text: '„Ich habe vorhin auf der Bühne gesungen.“', wenn: { zustand: N('lokalheld'), einmal: N('vip') }, sagt: 'Guillem summt den Refrain. Falsch, aber gern. Die Kordel geht hoch.', wirkung: VIP },
];
export const auswege = (ort, z, k) => (ort === CLUB && z.regel?.id ? wege(k, z.regel.id) : ort === `${CLUB}.vip` ? VIP_WEGE.filter(o => gilt(o.wenn, k)) : []);

const KARTE = N('karte-04');
// Wirkungen aus on.ort als Daten (die Prüfung des Rahmens sieht nur Daten)
const FOLGEN = { vip: stempel('vip'), drin: { ...stempel('drin'), einmal: N('unterwegs') }, verkleidet: { ...stempel('verkleidet'), sagt: 'Macià hat lange geschaut. Auf den Hut, auf die Brille, auf den Hut. Dann hat er gewunken.' } };
const tanzSatz = k => (k.team.includes('hildegard') ? 'Hildegard tanzt Foxtrott zu allem. Es passt erstaunlich oft.' : k.team.includes('viktor') ? 'Viktor steht am Rand der Tanzfläche und bewacht die Jacken. Er nennt es Tanzen.' : k.team.includes('micha') ? 'Micha tanzt nicht. Er zählt die Lampen der Lichtorgel. Zwei sind defekt.' : 'Zwanzig Minuten im Takt. Das Hemd klebt, die Laune nicht.');
const bankSatz = k => (k.team.includes('viktor') ? 'Viktor schläft im Sitzen. Aufrecht, mit verschränkten Armen. Zwei Gäste halten ihn für den zweiten Türsteher.' : 'Die Bank vibriert im Takt. Man gewöhnt sich daran.');

export default {
  orte: {
    [TUER]: { name: 'Es Soterrani', klang: [{ wenn: { zeit: AUF }, musik: { bpm: 128, noten: [33, 0, 33, 0, 36, 0, 33, 0], form: 'sine', laut: 0.2 }, rauschen: { laut: 0.3, tief: 260 } }] },
    [CLUB]: { offen: AUF, zu: 'Rollladen unten. Zettel: „Ab zehn. Wer vorher klopft, weckt den Türsteher. Das will keiner.“', zugang: REGELN, licht: 0.05,
      klang: [{ musik: { bpm: 128, noten: [45, 0, 45, 57, 48, 0, 45, 52], form: 'square', laut: 0.28 }, rauschen: { laut: 0.35, tief: 320 } }] },
    [`${CLUB}.bar`]: { zugang: [{ wenn: { ohne: 'voll' }, sonst: 'Xisca schiebt dir ein Wasser hin. Es kostet nichts. Das ist hier das deutlichste Zeichen.', wer: NEUS }, { wenn: gestempelt, sonst: 'Xisca dreht deine Hand um. Kein Stempel. „Erst zu Guillem. Der steht an der Kordel.“', wer: NEUS }] },
    [`${CLUB}.vip`]: { dicht: true, zugang: [{ id: 'vip', wenn: k => heute(k, 'vip'), sonst: 'Hinter die Kordel nur mit Namen. Oder mit Flasche.', wer: KORDEL }] },
  },
  schlangen: { [N('club')]: { kopf: { ort: TUER, platz: 'schlange' }, ort: TUER, ab: AUF, takt: 4, laenge: 12 } },
  karten: { [KARTE]: { name: 'Es Soterrani: Bar', text: 'Kellerpreise. Sie steigen um Mitternacht, wie alles hier unten.', ort: `${CLUB}.bar`, art: 'bar', warte: 4, ruf: 'nachtleben', platz: 'theke', posten: [
    ...drink('kellergeist', 'Kellergeist', 'Dunkel, kalt, mit einem Schuss von etwas, das Xisca nicht nennt.', 1500, { pegel: 26, laune: 6, zaehle: [N('drink'), N('in-04')], zustand: { [N('mut')]: 120 }, ...stempel('bar-04') }),
    ...drink('stroboskop', 'Stroboskop', 'Hell, süß, blinkt nicht wirklich. Fühlt sich aber so an.', 1400, { pegel: 20, laune: 10, zaehle: [N('drink'), N('in-04')], ...stempel('bar-04') }),
    ...drink('wunderkerze', 'Flasche mit Wunderkerze', 'Wird durch den ganzen Keller getragen. Der Weg ist im Preis.', 6000, { pegel: 30, laune: 12, zaehle: [N('drink'), N('in-04')], ...VIP, effekt: { art: 'steigt', was: 'stern', n: 10 }, ton: 'levelup', tagebuch: 'Im Soterrani eine Flasche mit Wunderkerze bestellt. Alle haben geschaut. Darum ging es.' }),
    ...drink('kellerwasser', 'Leitungswasser', 'Das teuerste Wasser der Insel. Mit Eis kostet es dasselbe.', 400, { pegel: -6, erholung: 3 }, { dauert: 5 }),
  ] } },
  dinge: { [BAND]: { name: 'Bändchen vom Soterrani', text: 'Neonpapier, gilt heute Nacht: an der Schlange vorbei, Eintritt frei.', zeichne: { form: 'ring', farbe: '#39FF8A' } } },
  aktivitaeten: {
    [N('anstehen')]: { form: 'anstehen', name: 'Anstehen vor dem Soterrani', text: 'Hinten anstellen. Vorn mustert Macià jeden einzeln, von unten nach oben und zurück.', ort: TUER, schlange: N('club'), min: 3, ruf: 'nachtleben',
      dran: { wirkung: { einmal: N('dran'), ...stempel('schlange') }, sagt: 'Du bist dran. Macià mustert dich von unten nach oben. Und zurück. Jetzt zur Tür.' },
      vor: { plaetze: 2, chance: { basis: 0.25, zustand: { [N('mut')]: 0.2, betrunken: -0.1, [N('lokalheld')]: 0.3 } }, gut: { sagt: 'Zwei Plätze weiter vorn. Die hinter dir zählen leise nach.', wirkung: { ruf: { nachtleben: -1 } } }, schlecht: { sagt: 'Macià zeigt nach hinten, ohne hinzusehen. Ganz nach hinten.', wirkung: { ruf: { nachtleben: -1 }, laune: -2 } } } },
    [N('tanzen')]: { form: 'dauer', name: 'Tanzen', text: 'Die Lichtorgel zählt bis vier. Mehr muss man nicht können.', knopf: 'Auf die Tanzfläche', ort: `${CLUB}.tanz`, min: 20, sek: 5, wirkt: { laune: 36, erholung: -18, pegel: -12 },
      ende: [{ wirkung: { zustand: { [N('getanzt')]: 240 }, ...stempel('tanz'), zaehle: N('getanzt'), tagebuch: 'Im Keller getanzt, bis das Hemd klebte.' } }, { wirkung: k => wirke({ sagt: tanzSatz(k) }, k) }], abbruch: { laune: -1 } },
    [N('bank')]: { form: 'dauer', name: 'Auf der Bank an der Wand', text: 'Hier sitzen die, die mitgekommen sind.', knopf: 'Hinsetzen', ort: `${CLUB}.bank`, platz: 'sitz', min: 30, sek: 5, wirkt: { erholung: 30, laune: -2 },
      ende: [{ wirkung: k => wirke({ sagt: bankSatz(k) }, k) }, { wenn: { team: 'viktor' }, wirkung: { ...stempel('schlaf'), tagebuch: 'Viktor hat im Soterrani im Sitzen geschlafen. Neben der Box.' } }] },
  },
  punkte: [
    { id: N('theke-04'), ort: `${CLUB}.bar`, platz: 'theke', i: 2, name: 'Bar im Keller', zeichen: 'glas', tun: { karte: KARTE } },
    { id: N('zettel-04'), ort: TUER, platz: 'tuer', name: 'Es Soterrani: Rollladen', zeichen: 'frage', klein: true, wenn: { nicht: { zeit: AUF } }, tun: { sagt: 'Rollladen unten. Zettel: „Ab zehn. Lange Hose. Kein Hut vom Souvenirstand, außer mittwochs. Wer vorher klopft, weckt den Türsteher.“', wirkung: { kennt: CLUB, einmal: N('zettel-04') } } },
    { id: N('tanzflaeche'), ort: `${CLUB}.tanz`, platz: 'tanz', i: 10, name: 'Tanzfläche', zeichen: 'musik', tun: { aktivitaet: N('tanzen') } },
    { id: N('bank'), ort: `${CLUB}.bank`, platz: 'sitz', i: 1, name: 'Bank an der Wand', zeichen: 'hand', klein: true, tun: { aktivitaet: N('bank') } },
    // Notausgang: schwere Tür, Treppe, eine andere Gasse. Geht auch mitten in einer Jagd. Wer ihn einmal benutzt hat, kennt die Luke von außen
    { id: N('notausgang'), ort: CLUB, platz: 'notausgang', name: 'Notausgang', zeichen: 'tuer', jagd: true, tun: { sagt: 'Grünes Schild, schwere Tür, eine Treppe. Oben hebt sich ein Eisendeckel. Eine Katze springt beleidigt zur Seite.',
      wirkung: [{ wirkung: { versetze: { ort: GASSE, platz: 'treff' }, flag: { [N('luke')]: true }, ton: 'click', ...stempel('notausgang') } }, { wenn: { jagd: true }, wirkung: { jagd: false } }] } },
    { id: N('luke'), ort: GASSE, platz: 'stadtkatze', i: 1, name: 'Eisendeckel', zeichen: 'tuer', klein: true, rede: [
      { wenn: { nicht: { flag: N('luke') } }, sagt: 'Ein Eisendeckel im Pflaster. Darauf sitzt eine Katze und schaut, als gehöre er ihr.', wahl: [{ text: 'Katze kraulen', sagt: 'Sie lässt es zu. Vom Deckel geht sie nicht.', wirkung: { laune: 2, einmal: N('katze') } }, { text: 'Schon gut' }] },
      { wenn: { nicht: { zeit: AUF } }, sagt: 'Der Deckel ist kalt. Unten ist es still. Vor zehn ist da niemand.', wahl: [{ text: 'Schon gut' }] },
      { sagt: 'Unter dem Deckel wummert es. Die Katze geht freiwillig.', wahl: [
        { text: 'Hinuntersteigen', wenn: { ohne: 'voll' }, zeige: 'immer', sperre: 'Die Leiter hat zwölf Sprossen. Du siehst vierundzwanzig.', sagt: 'Zwölf Sprossen, eine schwere Tür, dann Bass. Keiner hat gestempelt.', wirkung: { einmal: N('hinten'), versetze: { ort: CLUB, platz: 'notausgang' }, ...stempel('luke'), tagebuch: 'Durch die Luke an der Plaça de sa Drassaneta in den Soterrani gestiegen.' } },
        { text: 'Lieber nicht' }] }] },
  ],
  figuren: [
    { id: TS, name: 'Macià', zeigName: true, tags: ['stadt', N('aufsicht')], look: { hemd: '#111111', hose: '#111111', haar: '#111111', brille: true, haut: '#C68642' }, nachts: true,
      tag: [{ von: '05:30', weg: true }, { von: '21:45', ort: TUER, platz: 'personal', tut: 'steht in der Tür' }, { von: '04:00', weg: true }],
      nah: [{ wenn: k => heute(k, 'raus') && !verkleidet(k), r: 4, sagt: 'Du schon wieder. Nein.', einmal: 'besuch' }, { wenn: k => heute(k, 'raus') && verkleidet(k), r: 4, sagt: 'Neu hier? Schöner Hut.', einmal: 'tag' },
        { wenn: k => touristennacht(k) && souvenirHut(k), r: 4, sagt: 'Touristennacht. Mit dem Hut frei. Fragen Sie nicht, wer sich das ausgedacht hat.', einmal: 'tag' }, { wenn: k => souvenirHut(k), r: 4, sagt: 'Der Hut bleibt draußen. Du darfst mit.', einmal: 'tag' },
        { wenn: { flag: N('stammgast'), team: 'hildegard' }, r: 4, sagt: 'Señora! Gibt es wieder Brot?', einmal: 'tag' }, { wenn: { zustand: 'voll' }, r: 4, sagt: 'Nein.', einmal: 'besuch' }],
      rede: [{ sagt: ['Lange Hose, trockene Füße, kein Hut vom Stand. Dann reden wir.', 'Die Schlange ist da. Die Tür ist hier. Dazwischen bin ich.'], wahl: [
        { text: 'Was muss man anhaben?', sagt: 'Lange Hose. Keine Badesachen. Nicht nass, nicht voll. Kein Hut vom Souvenirstand. Mittwochs ist Touristennacht, da ist es umgekehrt: Wer mit so einem Hut kommt, geht an allen vorbei.', wirkung: { kennt: CLUB, einmal: N('regeln') } },
        { text: 'Wie kommt man hier rein?', weiter: 'rein' }, { text: 'Schon gut' }] },
        { id: 'rein', nur: true, sagt: k => (frei(k) ? 'Du? Du gehst einfach durch.' : heute(k, 'dran') ? 'Neunhundert. Dann die Treppe.' : 'Anstellen, zahlen, Treppe. Oder Bändchen vom Mann mit den Zetteln. Oder du stehst auf der Liste.'), wahl: [...WEGE_REDE, { text: 'Schon gut' }] }] },
    { id: N('ansteher'), n: 6, versatz: 3, tags: ['stadt', N('gast')], nachts: true, tag: [{ von: '05:30', weg: true }, { von: '21:50', schlange: N('club'), tut: 'steht an' }, { von: '22:05', ort: `${CLUB}.tanz`, platz: 'tanz', als: { bewegt: 'tanzt' }, tut: 'tanzt' }, { von: '03:40', weg: true }] },
    { id: N('nachzuegler'), n: 4, versatz: 4, tags: ['stadt', N('gast')], nachts: true, tag: [{ von: '05:30', weg: true }, { von: '23:20', schlange: N('club'), tut: 'steht an' }, { von: '23:40', ort: `${CLUB}.tanz`, platz: 'tanz', als: { bewegt: 'tanzt' }, tut: 'tanzt' }, { von: '03:50', weg: true }] },
    { id: NEUS, name: 'Xisca', zeigName: true, tags: ['stadt', 'wirt', N('wirt')], look: { hemd: '#7A1F5C', haar: '#F2C94C', hand: 'glas' }, nachts: true,
      tag: [{ von: '05:30', weg: true }, { von: '21:50', ort: `${CLUB}.bar`, platz: 'personal', tut: 'steht hinter der Bar' }, { von: '04:00', weg: true }],
      nah: [{ wenn: { zustand: 'voll' }, r: 3, sagt: 'Wasser. Jetzt. Geht aufs Haus.', einmal: 'besuch' }, { wenn: { zustand: N('getanzt') }, r: 3, sagt: 'Du tropfst auf meine Theke. Respekt.', einmal: 'tag' }],
      rede: [{ sagt: ['Lauter! Ich lese von den Lippen, aber du nuschelst.', 'Karte gibt es keine. Ich bin die Karte.'], wahl: [{ text: 'Was gibt es?', tun: { karte: KARTE } },
        { text: 'Ein Wasser aufs Haus', wenn: { zustand: ['betrunken', 'voll'] }, sagt: 'Sie stellt es hin und bleibt stehen, bis es leer ist.', wirkung: { pegel: -8, dauert: 5, merke: { wasser: '+1' } } }, { text: 'Schon gut' }] }] },
    { id: DJ, name: 'Tòfol', zeigName: true, tags: ['stadt', N('gast')], look: { hemd: '#2D2D8E', haar: '#111111', hut: 'kappe' }, nachts: true,
      tag: [{ von: '05:30', weg: true }, { von: '21:50', ort: CLUB, platz: 'personal', was: 'dj', als: { bewegt: 'wippt' }, tut: 'legt auf' }, { von: '04:00', weg: true }],
      rede: [{ sagt: ['Wünsche nehme ich an. Ich spiele sie nur nicht.', 'Siehst du die Lampe links? Die macht, was sie will.'], wahl: [
        { text: '„Von der Tante.“', wenn: k => heute(k, 'liste') && !heute(k, 'tante'), sagt: 'Tòfol wird rot. „Drei Sommer. Ich weiß.“ Er schiebt zwei Getränkemarken über das Pult.', wirkung: { einmal: N('tante'), sats: 600, laune: 4 } },
        { text: 'Micha: „Dein Pult brummt. Das ist eine Masseschleife.“', wenn: { team: 'micha', nie: N('pult') }, dauert: 15, sagt: 'Micha kriecht unter das Pult, zieht einen Stecker und steckt ihn andersherum ein. Das Brummen ist weg. Tòfol: „Seit 2019! Ihr steht auf der Liste. Für immer.“', wirkung: { nie: N('pult'), flag: { [N('stammgast')]: true }, ruf: { nachtleben: 4 }, ...stempel('pult'), tagebuch: 'Micha hat im Soterrani das DJ-Pult entbrummt. Wir stehen jetzt auf der Liste.' } },
        { text: 'Ein Lied wünschen', wenn: { einmal: N('dj-wunsch') }, sagt: 'Er nickt, dreht an einem Regler und spielt etwas völlig anderes. Es ist besser.', wirkung: { einmal: N('dj-wunsch'), laune: 6, effekt: { art: 'jubelt', r: 8 }, zustand: { [N('ohrwurm')]: 120 } } }, { text: 'Schon gut' }] }] },
    { id: KORDEL, name: 'Guillem', zeigName: true, tags: ['stadt', N('aufsicht')], look: { hemd: '#111111', haar: '#5B3A29', hose: '#111111' }, nachts: true,
      tag: [{ von: '05:30', weg: true }, { von: '21:50', ort: `${CLUB}.bank`, platz: 'personal', tut: 'hält die Kordel' }, { von: '04:00', weg: true }],
      rede: [{ sagt: ['Dahinter sitzen Leute mit Namen. Davor stehen Leute mit Fragen.', 'Die Kordel ist aus Samt. Ich nicht.'], wahl: [...VIP_WEGE, { text: 'Schon gut' }] }] },
    { id: N('yacht'), name: 'Der Mann mit der Yacht', zeigName: true, tags: ['stadt', N('gast')], look: { hemd: '#FFFFFF', hose: '#F4E8C8', haar: '#C8C8C8', brille: true, hand: 'glas' }, nachts: true,
      tag: [{ von: '05:30', weg: true }, { von: '22:30', ort: `${CLUB}.vip`, platz: 'sitz', haltung: 'sitzt', tut: 'sitzt hinter der Kordel' }, { von: '03:00', weg: true }],
      rede: [{ sagt: ['Kennen wir uns? Nein. Gut. Setzen Sie sich.', 'Ich habe ein Boot am zweiten Steg. Es ist zu groß. Das sagen alle. Ich auch.'], wahl: [
        { text: 'Zuhören, wie er von seinem Boot erzählt (15 Minuten)', wenn: { einmal: N('boot') }, dauert: 15, sagt: 'Vierzig Meter, sechs Mann Besatzung, ein Koch, der nichts kochen darf, was riecht. Am Ende schreibt er etwas auf eine Serviette: „Zeigen Sie das an der Gangway.“', wirkung: { einmal: N('boot'), flag: { [N('serviette')]: true }, kennt: 'stadt.yachtsteg-2', ...stempel('yacht'), tagebuch: 'Im Soterrani einen Mann mit Yacht kennengelernt. Er hat uns eine Serviette mitgegeben.' } },
        { text: 'Christian: „Was wirft so ein Boot ab?“', wenn: { team: 'christian', einmal: N('rendite') }, sagt: '„Nichts. Es kostet zehn Prozent im Jahr.“ Christian wird blass. Dann rechnet er es in Sats um und muss sich setzen.', wirkung: { einmal: N('rendite'), laune: 3, erholung: -2 } }, { text: 'Schönen Abend' }] }] },
  ],
  wachen: [
    // Durch die Luke gekommen: kein Stempel auf der Hand. Guillem sieht so etwas
    { id: N('stempelkontrolle'), figur: KORDEL, orte: [CLUB], wenn: k => !gestempelt(k), r: 4, frist: 4, pause: 90, ruft: 'Moment. Zeig mal die Hand.',
      folge: { rede: [{ sagt: 'Kein Stempel. Durch welche Tür bist du gekommen?', wahl: [
        { text: 'Der ist abgewaschen. Vom Schwitzen.', chance: { basis: 0.35, zustand: { [N('getanzt')]: 0.35, betrunken: -0.15 } }, gut: { sagt: 'Er schaut auf dein Hemd. Es klebt. „Na gut. Weitertanzen.“', wirkung: { einmal: N('geduldet') } }, schlecht: { sagt: '„Hier schwitzt keiner Stempel ab. Die sind aus dem Baumarkt.“ Er zeigt zur Treppe.', wirkung: RAUS } },
        { text: 'Eintritt nachzahlen (1.200 Sats)', kostet: { sats: 1200 }, pleite: 'So viel ist nicht mehr da.', zeige: 'immer', sagt: 'Er stempelt selbst. Fest.', wirkung: { einmal: N('eintritt') } },
        { text: 'Schon gut, ich gehe.', sagt: 'Die Treppe hoch, an Macià vorbei. Er merkt sich das Gesicht.', wirkung: RAUS }] }] } },
    // Wer unten voll ist, wird hinaufgetragen und kommt heute nur noch verkleidet wieder herein
    { id: N('rauswurf'), tags: [N('aufsicht')], orte: [CLUB], wenn: { zustand: 'voll' }, r: 5, frist: 3, pause: 60, ruft: 'Du da. Feierabend.', folge: { wirkung: RAUS, sagt: 'Guillem trägt dich die Treppe hoch wie einen Getränkekasten. Oben stellt er dich ab. Gerade.' } },
  ],
  sprueche: [
    { wenn: { raum: CLUB, team: 'hildegard' }, wer: 'hildegard', sagt: 'Ich tanze nicht. Ich bewege mich nur zur Musik.' }, { wenn: { raum: CLUB, team: 'viktor' }, wer: 'viktor', sagt: 'Gibt es hier einen Stuhl mit Lehne? Und jemanden, der zuständig ist?' },
    { wenn: { raum: CLUB, team: 'christian' }, wer: 'christian', sagt: 'Ein Kellergeist: fünfzehnhundert Sats. In vier Jahren ist das ein Abendessen. Ich trinke trotzdem.' }, { wenn: { raum: CLUB, team: 'micha' }, wer: 'micha', sagt: 'Die Lichtorgel flackert auf 50 Hertz. Das ist kein Effekt. Das ist ein Defekt.' },
    { wenn: { raum: CLUB, team: 'ramona' }, wer: 'ramona', sagt: 'Auf dem Bon steht „Service“. Wir haben selbst getragen.' }, { wenn: { ort: TUER, zeit: AUF, team: 'viktor' }, wer: 'viktor', sagt: 'Ich stelle mich nicht an. Ich lasse anstehen.' },
  ],
  daten: [FOLGEN],
  on: {
    ort(k, o) {
      if (o === `${CLUB}.vip`) wirke(FOLGEN.vip, k);
      if (o !== CLUB) return;
      wirke(FOLGEN.drin, k);
      if (heute(k, 'raus') && hut(k) && brille(k)) wirke(FOLGEN.verkleidet, k);
    },
  },
};
