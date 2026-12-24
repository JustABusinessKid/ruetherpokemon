// Ibiza-Welt, Paket „entdecken“: Kleinigkeiten mit Folge an den übrigen Orten. Hier steht die Bauform, die Texte stehen in
// kleines-draussen.js und kleines-drinnen.js. Jede Kleinigkeit ist einmal am Urlaubstag zu haben, ändert etwas und stempelt beim ersten Mal
// die Entdeckerkarte (Sammlung entdecken-karte). MORGEN: was erst am nächsten Urlaubstag nachkommt.
import { E, B, KARTE, neben } from './hilfen.js';
import DRAUSSEN from './kleines-draussen.js';
import DRINNEN from './kleines-drinnen.js';
import { ORTE } from '../orte.gen.js';

// Zeile: { ort, an: [platz, i, was], name, z (Zeichen), erst, danach, w (Wirkung sofort) | wahl: [[Text, Antwort, Wirkung, {mehr}], …], wenn, id }
const LISTE = [...DRAUSSEN, ...DRINNEN];
const kennung = x => `o-${x.id || x.ort.replace('.', '-')}`;
const mitTag = (key, w) => [{ wirkung: { einmal: key } }, ...(w == null ? [] : Array.isArray(w) ? w : [{ wirkung: w }])];
const punkte = LISTE.map(x => {
  const id = E(kennung(x)), stempel = { wirkung: { sammle: { [KARTE]: id } } };
  const wahl = x.wahl && [...x.wahl.map(([text, sagt, w, mehr = {}]) => {
    if (mehr.chance != null) return { text, ...mehr, wirkung: { einmal: id }, gut: { sagt: sagt[0], wirkung: w[0] }, schlecht: { sagt: sagt[1], wirkung: w[1] } };
    return { text, sagt, ...mehr, wirkung: mitTag(id, w) };
  }), { text: x.nein || 'Weitergehen' }];
  return { id, ...neben(x.ort, ...(x.an || [])), ohneMerk: true, name: x.name, zeichen: x.z || 'frage', klein: true, wenn: x.wenn,
    rede: [{ wenn: { einmal: id }, sagt: x.erst, wirkung: [stempel, ...(wahl ? [] : mitTag(id, x.w))], ...(wahl && { wahl }) }, { sagt: x.danach }] };
});

// ---------- was am nächsten Morgen nachkommt: Merker E('mo-…') am Vortag gesetzt ----------
const MORGEN = {
  wunsch: { sats: 700, tagebuch: 'Der Buddha hat geliefert. 700 Sats unter dem Kopfkissen. Er lächelt ja nicht ohne Grund.' },
  brunnen: { sats: 300, laune: 6, tagebuch: 'Die Münze im Becken am Il Palazzo hat sich gelohnt: 300 Sats im Schuh gefunden.' },
  beschwerde: { ruf: { personal: -3 }, tagebuch: 'Die Beschwerde wurde gelesen. Laut. In der Frühbesprechung.' },
  lob: { ruf: { personal: 4 }, tagebuch: 'Das Lob aus dem Gästebuch hängt jetzt im Personalraum.' },
  massage: { erholung: 15, tagebuch: 'Die Massage wirkt nach. Der Nacken ist wieder ein Nacken.' },
  muskelkater: { erholung: -10, laune: 3, tagebuch: 'Muskelkater. An Stellen, von denen man nichts wusste.' },
  koffer: { sats: 500, tagebuch: 'Der verirrte Koffer ist angekommen. Der Besitzer hat 500 Sats an der Rezeption gelassen.' },
  wette: { sats: 800, tagebuch: 'Die Schnecke Nummer drei hat gewonnen. 800 Sats Wettgewinn.' },
  karte: { laune: 8, ruf: { familie: 2 }, tagebuch: 'Die Postkarte ist angekommen. Zu Hause sind jetzt alle neidisch. Mission erfüllt.' },
  baum: { erholung: 5, laune: 4, tagebuch: 'Den Namen im Olivenbaum geträumt. Er stand da schon vorher.' },
  bestellt: { satt: 30, laune: 5, tagebuch: 'Das Frühstück stand vor der Tür. Man hatte es gestern angekreuzt und vergessen.' },
  streich: { ruf: { englaender: -2 }, laune: 8, tagebuch: 'Die Engländer standen um halb sechs vor den falschen Liegen. Jemand hatte die Schilder vertauscht.' },
};
const nacht = Object.entries(MORGEN).map(([id, w]) => ({ wenn: { flag: E(`mo-${id}`) }, wirkung: { ...w, flagWeg: E(`mo-${id}`) } }));

// ---------- Minigolf: sechs Bahnen, die Schläge des Tages zählen, der eigene Rekord bleibt ----------
const BAHN = [['Die Gerade', 'Geradeaus. Es gibt keine Ausrede.', 0.75], ['Die Windmühle', 'Ohne Wind. Sie dreht sich trotzdem, wenn man hinsieht.', 0.5], ['Hectors Bande', 'Mittags liegt hier eine Eidechse in der Ideallinie.', 0.5], ['Der Buckel', 'Der Ball geht hoch. Der Ball kommt zurück.', 0.45], ['Der Tunnel', 'Links rein, rechts raus. In der Theorie.', 0.55], ['Das Netz', 'Ein Loch, ein Netz, sieben Zuschauer, die es alle besser wissen.', 0.4]];
const GOLF = E('golf'), REKORD = E('golf-rekord'), schlag = (n, letzte) => k => {
  const f = k.s.flags; f[GOLF] = (+f[GOLF] || 0) + n;
  if (!letzte) return;
  const summe = f[GOLF], alt = +f[REKORD] || 0, voll = BAHN.every((_, i) => i === BAHN.length - 1 || k.s.einmal[E(`bahn-${i + 1}`)] === k.l.tag);
  f[GOLF] = 0;
  if (!voll) { k.meld.push({ art: 'text', text: 'Zählt nur, wenn alle sechs Bahnen gespielt sind.' }); return; }
  const neu = !alt || summe < alt;
  if (neu) { f[REKORD] = summe; k.env?.sats?.add?.(400); k.s.werte.laune = Math.min(100, k.s.werte.laune + 8); }
  k.meld.push({ art: 'text', text: neu ? `${summe} Schläge: persönlicher Rekord, 400 Sats.` : `${summe} Schläge. Dein Rekord bleibt ${alt}.` });
  k.s.buch.push({ tag: k.l.tag, min: Math.floor(k.l.min), text: `Minigolf: ${summe} Schläge${neu ? ', persönlicher Rekord' : ''}.` });
};
const golf = BAHN.map(([name, text, p], i) => { const key = E(`bahn-${i + 1}`), letzte = i === BAHN.length - 1; return { id: key, ...neben('minigolf', 'bahn', i), ohneMerk: true, name: `Bahn ${i + 1}: ${name}`, zeichen: 'ball', rede: [
  { wenn: { einmal: key }, sagt: k => `${text}${k.s.flags[GOLF] ? ` Bisher ${k.s.flags[GOLF]} Schläge.` : ''}${letzte && k.s.flags[REKORD] ? ` Dein Rekord: ${k.s.flags[REKORD]}.` : ''}`, wahl: [
    { text: 'Gefühlvoll', dauert: 5, chance: { basis: p, zustand: { betrunken: -0.2, voll: -0.35, erholt: 0.1 } }, wirkung: { einmal: key }, gut: { sagt: 'Drin. Ein Schlag. Du nickst, als wäre das normal.', wirkung: [{ wirkung: { laune: 3 } }, { wirkung: schlag(1, letzte) }] }, schlecht: { sagt: 'Vorbei, zurück, vorbei, drin. Vier.', wirkung: [{ wirkung: schlag(4, letzte) }] } },
    { text: 'Mit Gewalt', dauert: 5, chance: { basis: 0.3, zustand: { betrunken: 0.1 } }, wirkung: { einmal: key }, gut: { sagt: 'Der Ball trifft die Bande, die Mühle, einen Baum und das Loch. Ein Schlag.', wirkung: [{ wirkung: { laune: 6 } }, { wirkung: schlag(1, letzte) }] }, schlecht: { sagt: 'Der Ball liegt auf dem Parkplatz. Sechs.', wirkung: [{ wirkung: { effekt: { art: 'fliegt', was: 'ball', n: 1, r: 6 } } }, { wirkung: schlag(6, letzte) }] } },
    { text: 'Später' }] },
  { sagt: 'Heute schon gespielt. Morgen ist die Bahn wieder böse.' }] }; });

export default {
  punkte: [...punkte, ...golf], nacht,
  sammlungen: { [KARTE]: { name: 'Entdeckerkarte', text: 'Ein Stempel für jeden Ort, an dem etwas zu finden war.', bild: B('d-karte'),
    eintraege: LISTE.map(x => ({ id: E(kennung(x)), name: x.titel || ORTE[x.ort].name.replace('Gebäude: ', 'Hauswand ').split(' · ').slice(0, 2).join(' · '), text: x.name, hinweis: 'Noch nicht erkundet.' })),
    belohnung: [{ ab: 15, text: 'Fünfzehn Orte: 500 Sats', wirkung: { sats: 500 } }, { ab: 40, text: 'Vierzig Orte: Ortskenntnis (findet mehr)', wirkung: { flag: E('ortskenntnis'), sagt: 'Du kennst dich hier aus. Man sieht mehr, wenn man nicht mehr sucht.' } }, { ab: 80, text: 'Achtzig Orte: 3.000 Sats', wirkung: { sats: 3000 } }, { alle: true, text: 'Alle Orte: Die Rezeption fragt dich nach dem Weg', wirkung: { sats: 8000, ruf: { personal: 10 }, tagebuch: 'Jeden Winkel der Anlage gesehen. Die Rezeption fragt jetzt uns nach dem Weg.' } }] } },
  zustaende: {
    [E('ortskenntnis')]: { name: 'Ortskenntnis', art: 'gut', wenn: { flag: E('ortskenntnis') }, tempo: 1.05, fund: 1.15 },
    [E('ohrwurm')]: { name: 'Ohrwurm', art: 'schlecht', wirkt: { laune: 2, erholung: -4 }, sprueche: { alle: ['Dadada, da-da. Geht nicht mehr weg.'], christian: ['Mein Klingelton geht anders. Aber plus 70 Prozent lauter.'] } },
    [E('duftend')]: { name: 'Riecht nach Duftkerze', art: 'gut', wirkt: { laune: 3 }, warte: 0.9 },
    [E('gepudert')]: { name: 'Beim Sushi geübt', art: 'gut', wirkt: { laune: 2 } },
    [E('gestreckt')]: { name: 'Gut gedehnt', art: 'gut', wirkt: { erholung: 3 }, tempo: 1.1 },
  },
  on: { tag(k) { k.s.flags[GOLF] = 0; } }, // die Zählkarte gilt nur heute
};
export { LISTE, MORGEN, kennung };
