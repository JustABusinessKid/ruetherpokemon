// Ibiza-Welt, Paket „chaos“, Punkt 18: die Auslöser. Zehn Stellen im Resort, an denen man etwas anrichten kann. Jede geht einmal am Tag, jede ist eine Tat (tat),
// jede löst ein Ereignis aus, das man sieht (bild.js) und das in der Kette weiterrechnet (kette.js), und jede lässt sich wieder richten.
// Eintrag: { id, stelle (Punkt), name, sagt, wahl: [{ text, ev (Ereignis), min, was, schwere, r, sagt, wirkung }], laeuft, richten: { text, kunst, sagt }, zu: Bedingung + zuText }
import { wirke } from '../kern.js';
import { TON, zugangAn, klangAn } from '../weltlauf/hilfe.js';
import { GAESTE, teil, an, sag, starte, stoppe, heute, bremse, GROSS } from './stand.js';

const nass = { art: 'spritzt', gruppe: true, n: 24, r: 2.6 }, beben = { art: 'bebt', gruppe: true, ms: 500 };
const buero = { zeichne: { form: 'schild', farbe: '#E0634C', gross: 2.5 } }, rad = { zeichne: { form: 'ring', farbe: '#E0634C', gross: 2.5 } };

export const HEBEL = [
  { id: 'chaos-sicherung', stelle: { karte: 'personal', at: [12, 11], bild: 'ibiza-welt/weltlauf/sicherung', wenn: { nicht: { eins: [{ ereignis: 'weltlauf-stromausfall' }, k => k.s.flags['coup-schritt'] === 3] } } /* in der Nacht des Coups hat er dort einen eigenen Schalter */ }, name: 'Sicherungskasten',
    zu: k => heute(k, 'weltlauf-hebel'), zuText: 'Manolo hat ein Vorhängeschloss davorgehängt. Der Kasten war heute schon einmal dran. Morgen hängt es wieder an seinem Fahrrad.',
    sagt: 'Der Sicherungskasten des ganzen Hauses. Ein Hauptschalter, so groß wie eine Banane. Darunter ein Zettel: „NEIN.“',
    wahl: [{ text: 'Hauptschalter umlegen', ev: 'weltlauf-stromausfall', min: 150, was: 'Hauptschalter umgelegt', schwere: 25, r: 9, sagt: 'Klack. Das Haus atmet aus. Licht, Musik, Kühlung: weg. In zehn Minuten merkt es die Küche.', wirkung: { ton: TON.klack } }] }, // gerichtet wird an den drei Hebeln (weltlauf-sicherung)
  { id: 'chaos-melder', stelle: { karte: 'lobby-palace', at: [23, 27], ...buero }, name: 'Feuermelder',
    sagt: 'Ein roter Kasten mit Scheibe. „Missbrauch wird verfolgt.“ Es steht nicht da, wie schnell.',
    wahl: [{ text: 'Scheibe einschlagen', ev: 'weltlauf-feueralarm', min: 35, was: 'Feuermelder eingeschlagen', schwere: 25, r: 12, sagt: 'Es heult. Vierhundert Leute suchen gleichzeitig ihre Schuhe. Die Zimmer stehen offen.', wirkung: { ton: 'alarm' } }],
    laeuft: 'Der Melder blinkt beleidigt. Abstellen kann man ihn nur an der Brandmeldetafel draußen auf dem Vorplatz, bei Frau Brandt.' },
  { id: 'chaos-haupthahn', stelle: { karte: 'out', at: [122, 46], ...rad }, name: 'Haupthahn',
    sagt: 'Ein Handrad im Wirtschaftshof, frisch gestrichen. Links herum steht „ZU“, rechts herum steht „NIE“.',
    wahl: [{ text: 'Zudrehen', ev: 'chaos-wasser-weg', min: 90, was: 'Haupthahn zugedreht', schwere: 20, r: 9, sagt: 'Zwölf Umdrehungen. Irgendwo steht jetzt jemand mit Schaum in den Haaren.', wirkung: { ton: TON.klack } },
      { text: 'Nach „NIE“ drehen', ev: 'chaos-rohrbruch', min: 60, was: 'Haupthahn überdreht', schwere: 30, r: 9, sagt: 'Es zittert, es pfeift, dann macht es drüben im Haupthaus „Plopp“. Die Lobby läuft voll.', wirkung: { effekt: beben, ton: 'knall' } }],
    laeuft: 'Das Rad steht falsch. Das hört man bis hierher.', richten: { text: 'Zurück auf Mitte drehen', kunst: 'technik', sagt: 'Mitte. Die Leitungen gluckern dankbar.' } },
  { id: 'chaos-zapfhebel', stelle: { karte: 'out', at: [47, 118], zeichne: { form: 'krug', farbe: '#F2C94C', gross: 2.5 } }, name: 'Zapfhahn der Poolbar',
    sagt: 'Der Zapfhahn steht auf der Gästeseite. Ein Planungsfehler, sagt die Bar. Ein Angebot, sagt Christian.',
    wahl: [{ text: 'Aufdrehen und weggehen', ev: 'chaos-zapfhahn', min: 40, was: 'Zapfhahn laufen lassen', schwere: 10, r: 6, sagt: 'Es läuft. Und läuft. Unter der Theke entsteht ein See mit Schaumkrone.', wirkung: { effekt: { ...nass, farbe: '#F2C94C' }, laune: 3 } }],
    laeuft: 'Goldgelb rinnt es in den Abfluss. Ein Engländer sieht zu und sagt nichts mehr.', richten: { text: 'Zudrehen', kunst: 'ausdauer', sagt: 'Zu. Der letzte Tropfen hängt lange. Alle schauen hin.' } },
  { id: 'chaos-regler', stelle: { karte: 'out', at: [99, 84], zeichne: { form: 'handy', farbe: '#9fd0ea', gross: 3 } }, name: 'Musikanlage',
    sagt: 'Das Mischpult der Bühne. Jemand hat mit Edding eine Elf hinter die Zehn gemalt. Im Fach liegt eine CD: „Schlager, sehr viele“.',
    wahl: [{ text: 'CD rein, Regler auf elf', ev: 'chaos-musik', min: 60, was: 'Die Anlage auf elf gedreht', schwere: 10, r: 9, sagt: 'Die Palmen beugen sich nach hinten. Die Siesta ist vorbei.', wirkung: { effekt: beben, laune: 4, ton: TON.tusch } }],
    laeuft: 'Der Regler ist heiß. Vor der Bühne tanzen Leute, die eben noch geschlafen haben.', richten: { text: 'Leise drehen', kunst: 'technik', sagt: 'Stille. Man hört wieder Grillen. Und jemanden, der allein weitersingt.' } },
  { id: 'chaos-pumpe', stelle: { karte: 'out', at: [43, 107], zeichne: { form: 'eimer', farbe: '#9fd0ea', gross: 2.5 } }, name: 'Poolpumpe',
    sagt: 'Eine Klappe im Boden, darunter die Poolpumpe. Zwei Stufen: „Umwälzen“ und „Fontäne (nur Eröffnung 1998)“.',
    wahl: [{ text: 'Auf „Fontäne“ stellen', ev: 'chaos-fontaene', min: 45, was: 'Fontäne im Pool angestellt', schwere: 10, r: 8, sagt: 'Der Pool holt Luft. Dann steht mitten im Becken eine Wassersäule, vier Meter hoch.', wirkung: { effekt: nass, ton: TON.summen } }],
    laeuft: 'Die Pumpe hüpft in ihrem Schacht. Die Fontäne trifft inzwischen auch Reihe drei.', richten: { text: 'Zurück auf „Umwälzen“', kunst: 'technik', sagt: 'Die Säule fällt um. Der Pool klatscht sich selbst Beifall.' } },
  { id: 'chaos-pruefhahn', stelle: { karte: 'lobby-palace', at: [1, 26], ...rad }, name: 'Prüfhahn der Sprinkler',
    sagt: 'Hinter der Säule: „Sprinkler Lobby, Prüfhahn. Nächste Prüfung: 30. Februar.“',
    wahl: [{ text: 'Prüfen', ev: 'chaos-sprinkler', min: 45, was: 'Sprinkler in der Lobby ausgelöst', schwere: 15, r: 9, sagt: 'Es regnet. Drinnen. Der Boden glänzt wie eine Rutschbahn. An der Bar stehen übrigens Tabletts.', wirkung: { nass: 60, effekt: nass } }],
    laeuft: 'Es nieselt auf die Sofas. Die Palme ist die Einzige, die sich freut.', richten: { text: 'Hahn schließen', kunst: 'ausdauer', sagt: 'Er klemmt, dann nicht mehr. Der Boden bleibt noch eine Weile glatt.' } },
  { id: 'chaos-mikrofon', stelle: { karte: 'lobby-palace', at: [25, 22], zeichne: { form: 'handy', farbe: '#E0634C', gross: 2.5 } }, name: 'Mikrofon der Durchsage',
    sagt: 'Das Mikrofon der Rezeption liegt auf der Theke. Das Lämpchen ist grün. Was hier gesagt wird, glaubt das ganze Hotel.',
    wahl: [{ text: '„Freibier an der Poolbar!“', ev: 'chaos-freibier', min: 120, was: 'Falsche Durchsage: Freibier', schwere: 10, r: 6, sagt: 'Man hört es erst aus allen Lautsprechern und dann als Getrappel.', wirkung: { ton: TON.durchsage, laune: 4 } },
      { text: '„Das Buffet schließt in fünf Minuten.“', ev: 'chaos-buffetsturm', min: 30, was: 'Falsche Durchsage: Buffet', schwere: 10, r: 6, sagt: 'Stille. Dann Stühle. Dann nur noch Rücken.', wirkung: { ton: TON.durchsage } }],
    laeuft: 'Das Lämpchen ist noch grün. Man könnte alles zurücknehmen.', richten: { text: '„Entschuldigung, das war ein Test.“', kunst: 'mitleid', sagt: 'Ein Raunen geht durchs Haus. Es klingt nach Menschen, die umdrehen.' } },
  { id: 'chaos-kuehlhaus', stelle: { karte: 'personal', at: [17, 17], zeichne: { form: 'eis', farbe: '#9fd0ea', gross: 2.5 } }, name: 'Stecker der Kühlwand',
    sagt: 'Sieben Kühlschränke, ein Stecker. Jemand hat mit Herzchen „bitte nicht“ darauf geschrieben.',
    wahl: [{ text: 'Stecker ziehen', ev: 'chaos-kueche-zu', min: 90, was: 'Kühlwand ausgesteckt', schwere: 20, r: 9, sagt: 'Das Brummen hört auf. Der Koch schaut auf. Ohne Kühlung kocht er nichts, das ist Vorschrift.', wirkung: { ton: TON.klack } }],
    laeuft: 'Aus der untersten Tür läuft Vanille.', richten: { text: 'Stecker wieder rein', kunst: 'technik', sagt: 'Es brummt. Der Koch hebt den Daumen. Er weiß nicht, wofür.' } },
  { id: 'chaos-klima', stelle: { karte: 'dach-lobby', at: [15, 2], ...buero }, name: 'Klimaanlage',
    sagt: 'Neun Ventilatoren auf dem Dach, ein Drehknopf: Schneeflocke, Sonne. Er steht auf Schneeflocke. Es sind 34 Grad.',
    wahl: [{ text: 'Auf Sonne drehen', ev: 'chaos-hitze', min: 90, was: 'Klimaanlage auf Heizen gestellt', schwere: 15, r: 9, sagt: 'Unten in der Lobby wird es still. Dann wird gewedelt. Wer kann, geht an die Poolbar.', wirkung: { ton: TON.summen } }],
    laeuft: 'Aus den Schächten kommt Sahara.', richten: { text: 'Zurück auf Schneeflocke', kunst: 'technik', sagt: 'Kalte Luft. Unten seufzt ein ganzes Hotel.' } },
];
export const EV_VON = Object.fromEntries(HEBEL.flatMap(H => H.wahl.map(w => [w.ev, H])));

export function ausloesen(H, w) { // die Tat, das Ereignis, was sich die Welt davon merkt
  return k => {
    const p = teil(k);
    wirke({ einmal: H.id, tat: { was: w.was, schwere: w.schwere, r: w.r }, zaehle: 'chaos-ausgeloest', sammle: { 'chaos-hebel': `${H.id}-e` }, tagebuch: `${w.was}. ${w.sagt.split('. ')[0].replace(/\.$/, '')}.` }, k);
    p.serie.push({ id: w.ev, gesehen: !!k.s.akte.at(-1)?.zeuge });
    if (GROSS.includes(w.ev)) p.gross++;
    if (w.ev === 'chaos-kueche-zu') p.warm = k.l.min + w.min;
    starte(k, w.ev, w.min);
    wirke(w.wirkung, k);
  };
}
export function gerichtet(k, H) { // wieder in Ordnung: Wer es selbst war, bekommt trotzdem Dank, solange es keiner gesehen hat
  const p = teil(k), evs = H.wahl.map(w => w.ev), eigen = p.serie.find(x => evs.includes(x.id));
  stoppe(k, ...evs);
  if (evs.includes('chaos-kueche-zu')) p.warm = 0;
  wirke({ zaehle: 'chaos-gerichtet', ...(eigen?.gesehen ? { fahndung: -10 } : { ruf: { personal: 3 }, laune: 3 }) }, k);
  sag(k, eigen?.gesehen ? 'Man hat euch vorhin gesehen. Aber auch jetzt. Das gleicht sich fast aus.' : eigen ? 'Das Personal bedankt sich bei euch. Ausgerechnet.' : 'Das Personal bedankt sich.');
}
const laeuft = H => ({ eins: H.wahl.map(w => ({ ereignis: w.ev })) });
const gross = H => H.wahl.every(w => GROSS.includes(w.ev));
const punkt = H => ({ id: H.id, name: H.name, zeichen: 'hand', ...H.stelle, rede: [
  ...(H.laeuft ? [{ wenn: laeuft(H), sagt: H.laeuft, wahl: [
    ...(H.richten ? [{ text: H.richten.text, dauert: 3, chance: { basis: 0.75, kunst: H.richten.kunst }, gut: { sagt: H.richten.sagt, wirkung: k => gerichtet(k, H) }, schlecht: { sagt: 'Es klemmt. Noch einmal, mit mehr Gefühl.', wirkung: { laune: -1 } } },
      { text: 'Laut fragen: „Wer war DAS denn?“', wenn: { einmal: `${H.id}-ton` }, chance: { basis: 0.5, kunst: 'bluff' }, wirkung: { einmal: `${H.id}-ton` }, gut: { sagt: 'Köpfe schütteln sich. Eurer am längsten. Keiner denkt mehr an euch.', wirkung: k => { for (const x of teil(k).serie) if (H.wahl.some(w => w.ev === x.id)) x.gesehen = false; wirke({ fahndung: -8 }, k); } }, schlecht: { sagt: 'Zu laut. Zu schnell. Jemand schreibt etwas auf.', wirkung: k => { for (const x of teil(k).serie) if (H.wahl.some(w => w.ev === x.id)) x.gesehen = true; wirke({ fahndung: 6 }, k); } } }] : []),
    { text: 'Laufen lassen' }] }] : []),
  ...(H.zu ? [{ wenn: H.zu, sagt: H.zuText }] : []),
  { wenn: { nicht: { einmal: H.id } }, sagt: 'Heute habt ihr hier schon gedreht. Ein frischer Zettel: „WER WAR DAS?“ Morgen ist er weg.' },
  ...(gross(H) ? [{ wenn: k => !!bremse(k), sagt: k => bremse(k) }] : []),
  { sagt: H.sagt, wahl: [...H.wahl.map(w => ({ text: w.text, wenn: k => !GROSS.includes(w.ev) || !bremse(k), zeige: 'immer', sperre: 'Gerade läuft schon genug schief.', sagt: w.sagt, wirkung: ausloesen(H, w) })), { text: 'Finger weg' }] }] });

// Die Ereignisse der Auslöser. chance: 0 = kommt nie von selbst
const E = (id, name, dauer, text, x) => ({ id, name, dauer, chance: 0, text, ...x });
const LOBBY = ['lobby-palace'], gegenteil = id => ({ nicht: { ereignis: id } });
export default {
  punkte: [...HEBEL.map(punkt),
    { id: 'chaos-tafel', karte: 'out', at: [54, 60], name: 'Brandmeldetafel', zeichen: 'hand', zeichne: { form: 'klemmbrett', farbe: '#E0634C', gross: 2.5 }, wenn: { ereignis: 'weltlauf-feueralarm' }, rede: [
      { wenn: k => !k.s.eigen['weltlauf-feueralarm'] || k.s.eigen['weltlauf-feueralarm'].tag !== k.l.tag, sagt: 'Die Tafel blinkt bei „2107, Toast“. Das ist echt. Da muss die Feuerwehr ran.' },
      { sagt: 'Die Tafel zeigt: „Melder Lobby, Scheibe“. Daneben ein Knopf „Fehlalarm“. Frau Brandt schaut gerade auf ihre Liste.', wahl: [
        { text: '„Fehlalarm“ drücken', chance: { basis: 0.7, kunst: 'technik' }, gut: { sagt: 'Es wird still. Vierhundert Bademäntel gehen gleichzeitig durch eine Tür.', wirkung: k => gerichtet(k, EV_VON['weltlauf-feueralarm']) }, schlecht: { sagt: 'Das war „Probealarm“. Es wird lauter.', wirkung: { laune: -2, ton: 'alarm' } } },
        { text: 'Noch nicht' }] }] }],
  ereignisse: [
    E('chaos-wasser-weg', 'Kein Wasser', 90, 'Aus den Leitungen kommt nichts mehr. Kein Kaffee, keine Dusche, kein Spa. Alle haben Durst.', { sperrt: { grund: 'kein Wasser', orte: ['spa'] }, tagebuch: 'Im ganzen Hotel kein Wasser. Keiner duscht. Man merkt es.' }),
    E('chaos-rohrbruch', 'Rohrbruch', 60, 'Rohrbruch! In der Lobby steht das Wasser. Die Sofas schwimmen.', { sperrt: { grund: 'Rohrbruch', orte: LOBBY }, tagebuch: 'Rohrbruch. Die Lobby war ein See. Mit Sofas.' }),
    E('chaos-zapfhahn', 'Der Zapfhahn läuft', 40, 'An der Poolbar läuft Bier aus. Keiner macht etwas.'),
    E('chaos-musik', 'Schlager auf elf', 60, 'Schlager. Im ganzen Garten. Auf elf.', { tagebuch: 'Eine Stunde Schlager, so laut, dass das Meer mitging.' }),
    E('chaos-fontaene', 'Fontäne im Pool', 45, 'Mitten im Pool Palace steht eine Fontäne. Reihe eins bis drei wird nass.', { tagebuch: 'Eine Fontäne im Pool. Vier Meter. Alle Handtücher nass.' }),
    E('chaos-sprinkler', 'Regen in der Lobby', 45, 'In der Lobby gehen die Sprinkler. Der Boden ist spiegelglatt.', { tagebuch: 'Es hat geregnet. In der Lobby.' }),
    E('chaos-freibier', 'Durchsage: Freibier', 120, 'Durchsage: „Freibier an der Poolbar!“ Das halbe Hotel steht auf.'),
    E('chaos-buffetsturm', 'Sturm aufs Buffet', 30, 'Durchsage: „Das Buffet schließt in fünf Minuten.“ Es rennt, wer rennen kann.'),
    E('chaos-hitze', 'Sauna in der Lobby', 90, 'Die Klimaanlage heizt. In der Lobby sind es 41 Grad. Alle wollen raus und trinken.', { tagebuch: 'Die Klimaanlage hat geheizt. Die Kerzen haben sich verbeugt.' }),
  ],
  orte: [zugangAn(['spa'], [{ wenn: gegenteil('chaos-wasser-weg'), sonst: 'Kein Wasser, kein Spa. An der Tür hängt ein Handtuch auf halbmast. Der Haupthahn ist im Wirtschaftshof.' }]),
    klangAn(['the-stage', 'pool-palace', 'bossa', 'platz-lobby-west'], [{ vor: true, wenn: { ereignis: 'chaos-musik' }, musik: { bpm: 132, noten: [60, 64, 67, 64, 65, 69, 72, 0], form: 'square', laut: 0.4 } }]),
    klangAn(['lobby-palace'], [{ vor: true, wenn: { eins: [{ ereignis: 'chaos-rohrbruch' }, { ereignis: 'chaos-sprinkler' }] }, rauschen: { laut: 0.3, hoch: 300, tief: 2200, welle: 0.6 } }])],
  zustaende: {
    'chaos-schwitzt': { name: 'Schweißgebadet', art: 'schlecht', erklaert: 'Die Klimaanlage heizt. Raus hier oder den Knopf auf dem Dach zurückdrehen.', wenn: { ereignis: 'chaos-hitze', ort: 'lobby-palace' }, wirkt: { erholung: -8, laune: -4 }, tempo: 0.85, sicht: { hell: 1.12, saett: 1.1 }, sprueche: { viktor: ['41 Grad. Wenigstens trocken.'], hildegard: ['Fenster auf! Welche Fenster?'], christian: ['Sauna inklusive. Steht so im Vertrag.'], alle: ['Es tropft. Von mir.'] } },
    'chaos-taub': { name: 'Schlagerohren', art: 'schlecht', erklaert: 'Zu lange Schlager auf elf. Abstand von der Bühne hilft oder der Regler am Mischpult.', wenn: { ereignis: 'chaos-musik', ort: 'the-stage' }, wirkt: { erholung: -6, laune: 5 }, klang: { dumpf: 0.35 }, sprueche: { alle: ['WAS?', 'ICH HÖR DICH NICHT!'], ramona: ['Ich kenne den Text. Das bleibt unter uns.'] } },
  },
  // Wer die Folgen abbekommt, zieht wirklich um
  anhang: [{ tags: GAESTE, tag: [
    { ort: 'platz-lobby-west', teil: 0.14, wenn: { ereignis: 'weltlauf-feueralarm' }, als: { hemd: '#FFFFFF', hose: '#FFFFFF' }, tut: 'steht im Bademantel da' },
    { ort: 'la-sal.buffet', teil: 0.12, wenn: { ereignis: 'chaos-buffetsturm' }, tut: 'rettet, was zu retten ist' },
    { ort: 'the-stage', teil: 0.12, wenn: { ereignis: 'chaos-musik' }, als: { bewegt: 'tanzt' }, tut: 'tanzt, ob er will oder nicht' }] }],
  sprueche: [
    { wenn: { ereignis: 'chaos-wasser-weg' }, wer: 'viktor', sagt: ['Kein Wasser. Ich sehe das Problem nicht.', 'Endlich ein trockenes Hotel.'] }, { wenn: { ereignis: 'chaos-wasser-weg' }, wer: 'hildegard', sagt: 'Und womit spüle ich jetzt die Tasse?' },
    { wenn: { ereignis: 'chaos-rohrbruch' }, wer: 'viktor', sagt: 'Es kommt rein. Ich hab es immer gesagt. ES KOMMT REIN.' }, { wenn: { ereignis: 'chaos-rohrbruch' }, wer: 'ramona', sagt: 'Meerblick aus der Lobby. Das kostet sonst extra.' },
    { wenn: { ereignis: 'chaos-musik' }, wer: 'christian', sagt: 'Lauter! Wir haben dafür bezahlt!' }, { wenn: { ereignis: 'chaos-fontaene' }, wer: 'micha', sagt: 'Vier Bar. Das ist nicht ab Werk.' },
    { wenn: { ereignis: 'chaos-freibier' }, wer: 'christian', sagt: 'Freibier bei All-inclusive. Plus 70 Prozent umsonst.' }, { wenn: { ereignis: 'chaos-buffetsturm' }, wer: 'hildegard', sagt: 'Langsam! Es ist genug da! … Ist genug da?' }],
};
export function minute(k) { // was die Ereignisse mit der Gruppe machen, solange sie dabeisteht
  if (an(k, 'chaos-fontaene') && k.orte.has('pool-palace')) wirke({ nass: 25, laune: 1, effekt: { art: 'spritzt', ort: 'pool-palace', n: 18, r: 4 } }, k);
  if (an(k, 'chaos-sprinkler') && k.orte.has('lobby-palace')) wirke({ nass: 18 }, k);
  if (an(k, 'chaos-rohrbruch') && k.orte.has('lobby-palace') && !k.s.in) wirke({ nass: 12 }, k);
  if (an(k, 'chaos-musik') && k.l.phase === 'siesta' && !heute(k, 'chaos-siesta')) { wirke({ einmal: 'chaos-siesta', ruf: { englaender: 2 } }, k); sag(k, 'Auf drei Balkonen steht jemand im Schlafanzug und sucht die Bühne.'); }
}
