// Ibiza-Welt, Paket „entdecken“: die Sprinklerköpfe. Den Strahl selbst (und wer dabei nass wird) macht die Bildschicht ../bild/garten.js; hier steht, was man an
// den Köpfen drehen kann und was daraus wird: nasse Handtücher auf reservierten Liegen, eine kürzere Schlange, Personal auf der Suche nach dem Haupthahn, ein
// gelber Fleck am nächsten Tag. Der Gärtner führt Buch, über Tage; ab dem dritten Eintrag hängen Schlösser an den Köpfen.
import { wirke } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { KOEPFE, AUS, WEG, LIEGEN, laeuft, stellung, gelb, liegenVor } from '../bild/garten.js';
import { E, ABGELENKT } from './hilfen.js';

const HEFT = E('spr-heft'), SCHLOSS = E('spr-schloss'), GAERTNER = ['weltlauf-gaertner', 'gaertner'];
const heute = name => k => k.s.flags[E(`spr-${name}`)] === k.l.tag, merke = (k, name) => { k.s.flags[E(`spr-${name}`)] = k.l.tag; };
const zu = k => (k.s.flags[SCHLOSS] || 0) >= k.l.tag, heft = k => +k.s.flags[HEFT] || 0, flecken = k => KOEPFE.filter((_, i) => gelb(k.s, k.l.tag, i)).length;
const sag = (k, text) => k.meld.push({ art: 'text', text });

// Handtücher im Strahl: Was reserviert daliegt, ist nass und kommt weg. Die Liege ist für heute frei (derselbe Merker wie beim Wegräumen)
function traenke(k) {
  let n = 0;
  KOEPFE.forEach((_, i) => {
    if (stellung(k.s, k.l.tag, i) !== LIEGEN) return;
    for (const [ort, nr] of liegenVor(ORTE, i)) {
      const a = k.besetzt?.(ort, 'liege', nr);
      if (a?.nurDing && a.ablage?.form === 'handtuch') { k.s.einmal[`ab:${a.ablage.id}`] = k.l.tag; n++; }
    }
  });
  if (!n) return 0;
  merke(k, 'tuch');
  wirke({ laune: 3, zaehle: E('spr-tuch'), tagebuch: `Der Sprinkler hat ${n === 1 ? 'ein Handtuch' : `${n} Handtücher`} erwischt. Erste Reihe. Tragisch.` }, k);
  return n;
}
function dreh(i, z) {
  return k => {
    const f = k.s.flags, art = KOEPFE[i][3];
    f[E(`spr-${i}`)] = z ? k.l.tag * 10 + z : 0;
    if (z === AUS) { if (!gelb(k.s, k.l.tag, i)) f[E(`gelb-${i}`)] = k.l.tag; } else if (f[E(`gelb-${i}`)] === k.l.tag) f[E(`gelb-${i}`)] = 0; // rechtzeitig wieder aufgedreht: kein Fleck
    if (!z) return;
    const g = k.nahe?.(GAERTNER, 9);
    if (g) { f[HEFT] = heft(k) + 1; wirke({ ruf: { personal: -2 } }, k); sag(k, `Der Gärtner hat zugesehen. Er holt ein Heft aus der Hose und schreibt${heft(k) > 1 ? '. Es steht schon etwas drin.' : ' ein Wort.'}`); }
    if (z === LIEGEN) { const n = traenke(k); sag(k, n ? `${n === 1 ? 'Ein Handtuch ist' : `${n} Handtücher sind`} nass. ${n === 1 ? 'Eine Liege' : `${n} Liegen`} in der ersten Reihe frei.` : `Der Strahl steht auf den Liegen. Handtücher fehlen noch. ${k.l.min < 360 ? 'Um sechs kommen welche.' : 'Das nächste wird nass.'}`); }
    if (z !== WEG) return;
    merke(k, 'weg');
    if (art === 'schlange') { merke(k, 'schlange'); sag(k, 'Die Schlange vor dem La Sal hat jetzt eine Lücke. Eine große, nasse. Wer sich bis halb elf anstellt, rückt viel schneller vor.'); } else if (art === 'weg') sag(k, 'Der Weg steht unter Wasser. Zwei vom Personal rennen los und suchen den Haupthahn. Auf den Hof achtet jetzt keiner.');
  };
}
const FOLGE = { schlange: { laune: 2, ruf: { personal: -1 } }, weg: { zustand: { [ABGELENKT]: 40 }, ruf: { personal: -1 } }, liegen: { laune: 1 } }; // was der nasse Weg bringt
const STEHT = { 0: 'Klack, klack, klack. Zwei Strahlen, vier Sekunden Pause dazwischen.', [AUS]: 'Zu. Kein Tropfen. Der Rasen sieht dich an.', [WEG]: 'Zeigt auf den Weg. Wer hier langwill, muss rennen.', [LIEGEN]: 'Zeigt auf die erste Reihe. Die ist ab sechs reserviert.' };
const kopf = ([x, y, , art], i) => ({ id: E(`spr-${i}`), karte: 'out', at: [x, y], name: 'Sprinklerkopf', zeichen: 'tropfen', klein: true, ohneMerk: true, wenn: k => laeuft(k.l), rede: [
  { wenn: zu, sagt: 'Ein Vorhängeschloss. Daran ein Schild, laminiert: „Ich weiß, wer du bist. Der Gärtner.“', wahl: [
    { text: 'Am Schloss rütteln', chance: { basis: 0.2, zustand: { betrunken: 0.1 } }, gut: { sagt: 'Es war nur eingehängt. Der Gärtner glaubt an das Gute.', wirkung: { flag: { [SCHLOSS]: 0 }, laune: 3 } }, schlecht: { sagt: 'Hält. Dafür trifft dich der Strahl von hinten.', wirkung: k => wirke({ nass: 30, effekt: { art: 'spritzt', n: 12 } }, { ...k, fuer: [k.s.wer] }) } }, { text: 'Weitergehen' }] },
  { sagt: k => STEHT[stellung(k.s, k.l.tag, i)], wahl: [
    ...(art === 'liegen' ? [{ text: 'Auf die Liegen drehen', wenn: k => stellung(k.s, k.l.tag, i) !== LIEGEN, sagt: 'Ein Vierteldreh. Der Strahl streckt sich bis in die erste Reihe.', wirkung: dreh(i, LIEGEN) }] : []),
    { text: art === 'schlange' ? 'Auf die Schlange drehen' : 'Auf den Weg drehen', wenn: k => stellung(k.s, k.l.tag, i) !== WEG, sagt: 'Klack. Jetzt trifft er Pflaster.', wirkung: [{ wirkung: dreh(i, WEG) }, { wirkung: FOLGE[art] }] },
    { text: 'Abdrehen', wenn: k => stellung(k.s, k.l.tag, i) !== AUS, sagt: 'Der Strahl wird kürzer, tropft, hört auf. Morgen sieht man, wo.', wirkung: dreh(i, AUS) },
    { text: 'Zurückstellen', wenn: k => stellung(k.s, k.l.tag, i) > 0, sagt: 'Rundum, wie vorher. Du warst nie hier.', wirkung: dreh(i, 0) },
    { text: 'Finger weg' }] }] });
const fleck = ([x, y], i) => ({ id: E(`gelb-${i}`), karte: 'out', at: [x, y + 1], name: 'Gelber Fleck', zeichen: 'frage', klein: true, ohneMerk: true, wenn: k => gelb(k.s, k.l.tag, i) > 0 && !laeuft(k.l), rede: [
  { sagt: k => ['', 'Ein kreisrunder gelber Fleck. Gestern war hier noch Rasen. Und Wasser.', 'Der Fleck ist jetzt strohgelb. Eine Schnecke macht einen Bogen darum.', 'In der Mitte kommt etwas Grünes. Ein Halm. Er wirkt nachtragend.'][gelb(k.s, k.l.tag, i)], wahl: [
    { text: 'Gießen (10 Minuten)', sagt: 'Du trägst Wasser in den Händen vom Schlauch zum Fleck. Vierzehnmal. Er wird grün. Fast.', wirkung: k => { k.s.flags[E(`gelb-${i}`)] = 0; k.s.flags[HEFT] = Math.max(0, heft(k) - 1); wirke({ dauert: 10, erholung: -2, ruf: { personal: 1 }, tagebuch: 'Einen gelben Fleck gegossen. Von Hand. Im Heft des Gärtners ist jetzt etwas durchgestrichen.' }, k); } },
    { text: 'Unauffällig pfeifen' }] }] });

const beimGaertner = {
  nah: [{ wenn: k => flecken(k) > 0, r: 4, einmal: 'tag', sagt: k => ['Ein gelber Fleck. Rund. Ich habe einen Verdacht.', 'Noch ein Eintrag, und ich kaufe Schlösser.', 'Ich weiß, wie du gehst. Ich weiß, wie du drehst.'][Math.min(2, heft(k))] }],
  wahl: [{ text: 'Der gelbe Fleck … das war ich.', wenn: k => flecken(k) > 0 && k.s.einmal[E('spr-beichte')] !== k.l.tag, sagt: ['Ich weiß. Seite vier. Gieß ihn, dann streiche ich es.', 'Endlich sagt es einer. Bei den Engländern warte ich seit 2019.'],
    wirkung: k => { k.s.flags[HEFT] = Math.max(0, heft(k) - 1); wirke({ einmal: E('spr-beichte'), ruf: { personal: 2 } }, k); } }],
};
export default {
  punkte: [...KOEPFE.map((q, i) => (q[3] ? kopf(q, i) : null)).filter(Boolean), ...KOEPFE.map((q, i) => (q[3] ? fleck(q, i) : null)).filter(Boolean)],
  anhang: [
    { figur: 'weltlauf-gaertner', ...beimGaertner }, { tags: ['gaertner'], ...beimGaertner },
    { figur: 'familie-viktor', nah: [
      { wenn: heute('weg'), r: 4, einmal: 'tag', sagt: 'Der Weg war nass. Ich bin über die Hecke. Mit Koffer.', wirkung: { ruf: { familie: -1 } } },
      { wenn: k => KOEPFE.some((_, i) => stellung(k.s, k.l.tag, i) === AUS), r: 4, einmal: 'tag', sagt: 'Einer ist abgedreht. Kein Tropfen. Hier denkt jemand mit.', wirkung: { ruf: { familie: 1 }, laune: 2 } }] },
    { figur: 'familie-hildegard', nah: [{ wenn: heute('schlange'), r: 4, einmal: 'tag', sagt: 'Ich stand vorn. Vorn! Und dann kommt das Wasser.', wirkung: { ruf: { familie: -2 } } }] },
    { tags: ['englaender'], nah: [{ wenn: heute('tuch'), r: 4, einmal: 'tag', sagt: ['Me towel’s soaked. It’s not even raining, mate.', 'Sprinkler got the lot. First row’s gone. GONE.'] }],
      wahl: [{ text: 'It was the sprinkler.', wenn: k => heute('tuch')(k) && k.s.einmal[E('spr-ausrede')] !== k.l.tag, wirkung: { einmal: E('spr-ausrede') }, chance: { basis: 0.55, ruf: { englaender: 0.01 }, zustand: { nass: 0.25 } },
        gut: { sagt: 'Bloody thing. Got you as well, did it? Here, have a can.', wirkung: { ruf: { englaender: 2 }, gib: { dosenbier: 1 } } }, schlecht: { sagt: 'Funny. The gardener says it had help.', wirkung: { ruf: { englaender: -4 } } } }] },
  ],
  on: {
    minute(k) { if (heute('schlange')(k) && k.l.min < 630 && k.orte?.has('la-sal-terrasse')) k.schlange?.('gastro-la-sal', 1); // vorn lässt man lieber andere nass werden: jede Minute ein Platz
      if (laeuft(k.l)) { const n = traenke(k); if (n) sag(k, `Am Pool wird ${n === 1 ? 'ein Handtuch' : 'eine Handtuchreihe'} geduscht. Man hört Englisch.`); } },
    tag(k) { // Der Gärtner geht morgens seine Runde: Jeder neue Fleck kommt ins Heft
      KOEPFE.forEach((_, i) => { const z = +k.s.flags[E(`spr-${i}`)] || 0, am = Math.floor(z / 10); if (z % 10 === AUS && am < k.l.tag && am > (k.s.flags[E(`gelb-${i}`)] ?? 0)) { k.s.flags[E(`gelb-${i}`)] = am; k.s.flags[E(`spr-${i}`)] = 0; } }); // gestern noch einmal abgedreht: Der alte Fleck wird wieder frisch
      const n = KOEPFE.filter((_, i) => gelb(k.s, k.l.tag, i) === 1).length;
      if (!n) return;
      k.s.flags[HEFT] = heft(k) + n;
      if (heft(k) < 3 || zu(k)) return;
      Object.assign(k.s.flags, { [SCHLOSS]: k.l.tag + 1, [HEFT]: 0 });
      wirke({ ruf: { personal: -2 }, tagebuch: 'An allen Sprinklern hängen Schlösser. Zwei Tage lang. Es gibt ein Schild.' }, k);
    },
  },
};
