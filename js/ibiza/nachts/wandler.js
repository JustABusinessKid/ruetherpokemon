// Ibiza-Welt, Paket „nachts“, Punkt 2: Schlafwandler. Vier Gäste und manchmal einer aus der Familie laufen auf echten Wegen durch die Anlage.
// Man kann ihnen leise folgen (sie wissen im Schlaf, wo etwas liegt), sie an der Hand führen (dann tun sie unterwegs, was am Ort zu tun ist),
// sie nach Hause bringen oder aus Versehen wecken. Am Tag erinnern sie sich an nichts, die Folgen sieht man trotzdem.
// Jeder hängt an einem Ereignis nachts-wandelt-<wer>: Endet es, ist er im Bett (Wirkung loese mit einer Minute).
import { WT, wirke, rnd, hashStr, rufname } from '../kern.js';
import { N, B, TROCKEN, mond, jeNacht } from './nacht.js';
import { MUETZE } from './schicht.js';

const WEG = { von: '05:30', weg: true }, WEGE = N('wege'), EV = id => N(`wandelt-${id}`), FIG = id => N(`wandler-${id}`), HEIM = id => N(`heim-${id}`);
const HINTER = N('hinter'), HAND = N('hand'); // Merker: wem man folgt, wen man führt
const album = id => ({ [WEGE]: N(`w-${id}`) });

// haus: wo sie wohnen · ziel: wohin sie führen · fund: was dort liegt · am: [Tage, Uhrzeit] · tag: wo man sie tagsüber trifft
const GAESTE = [
  { id: 'albers', name: 'Herr Albers', er: 'Er', ihn: 'ihn', haus: 'wing-4000', ziel: 'lobby-palace.rezeption', runde: ['wing-4000.halle', 'platz-lobby-west', 'lobby-palace.sitzgruppe', 'lobby-palace.rezeption'], am: [['mo', 'do', 'sa'], '00:50'],
    look: { hemd: '#9DB7D9', hose: '#9DB7D9', kurz: false, haar: '#E8E0D0' }, murmelt: ['Dreimal kurz. Einmal. Zweimal. Dann machen sie auf.', 'Hinter der Rezeption wird getanzt. Ich habe es gehört. 1987.'],
    fund: { sagt: 'Herr Albers klopft im Schlaf an die Personaltür: dreimal, einmal, zweimal. Drinnen ruft jemand „Moment!“. Das ist das Klopfzeichen. Ihr kennt es jetzt.', wirkung: { flag: N('klopfzeichen'), tagebuch: 'Einem Schlafwandler gefolgt. Er kennt das Klopfzeichen der Personaltür: dreimal, einmal, zweimal.' } },
    tag: ['09:30', 'lobby-palace.eingang', 'sitz', 'sitzt neben seinem Koffer'], amTag: 'Ich schlafe wie ein Stein. Meine Fingerknöchel tun weh. Komisch, oder?' },
  { id: 'wendland', name: 'Frau Wendland', er: 'Sie', ihn: 'sie', haus: 'wing-2000', ziel: 'strand-mitte', runde: ['wing-2000.halle', 'pool-palace', 'zufahrt-strand', 'strand-mitte'], am: [['di', 'fr', 'so'], '01:10'],
    look: { hemd: '#FFFFFF', hose: '#FFFFFF', kurz: false, haar: '#E8E0D0' }, murmelt: ['Unter der dritten Palme. Nein. Unter dem Sand unter der dritten Palme.', 'Horst findet es nie. Horst sucht im Schrank.'],
    fund: { sagt: 'Frau Wendland gräbt mit beiden Händen, holt eine Keksdose heraus, zählt nach und gibt euch die Hälfte. „Für den Kellner.“ Dann gräbt sie sie wieder ein.', wirkung: { sats: 900, tagebuch: 'Eine Schlafwandlerin hat uns am Strand 900 Sats Trinkgeld gegeben. Aus einer Keksdose.' } },
    tag: ['11:00', 'pool-palace', 'sitz', 'sucht etwas in der Handtasche'], amTag: 'Mein Mann sagt, es fehlt Geld aus der Keksdose. Ich weiß gar nichts von einer Keksdose.' },
  { id: 'whitcombe', name: 'Mr. Whitcombe', er: 'Er', ihn: 'ihn', tags: ['englaender'], haus: 'wing-6000', ziel: 'pool-white-island', runde: ['wing-6000.halle', 'garten-white-island', 'pool-white-island', 'garten-white-island'], am: [['mi', 'sa', 'mo'], '01:00'],
    look: { hemd: '#C8402E', hose: '#28348A', haar: '#C9A24A', hand: 'handtuch' }, murmelt: ['Row one. Row one. Mine. Mine. Not mine. Mine.', 'Don’t tell the Germans about the shed.'],
    fund: { sagt: 'Mr. Whitcombe verteilt im Schlaf Handtücher und greift dafür hinter die Hecke: Dort liegt das ganze Lager. Zwei nehmt ihr mit.', wirkung: { gib: { handtuch: 2 }, ruf: { englaender: -1 }, tagebuch: 'Das Handtuchlager der Engländer gefunden: hinter der Hecke am Pool White Island. Der Besitzer schlief dabei.' } },
    tag: ['12:00', 'pool-white-island', null, 'bewacht elf Liegen'], amTag: 'Slept like a baby, mate. No idea who put my towels out. Every single night.' },
  { id: 'bellini', name: 'Signora Bellini', er: 'Sie', ihn: 'sie', haus: 'wing-7000', ziel: 'wasserpark', runde: ['wing-7000.halle', 'spielplatz', 'garten-nord', 'wasserpark'], am: [['do', 'so', 'di'], '01:30'],
    look: { hemd: '#7A1F5A', hose: '#7A1F5A', kurz: false, haar: '#1E1E22' }, murmelt: ['Die Hörner zu früh. Immer die Hörner.', 'Und jetzt … Wasser! Nein. Noch nicht.'],
    fund: { sagt: 'Signora Bellini hebt die Arme. Sie dirigiert den Wasserpilz. Beim dritten Takt dreht sie an einem Handrad, das ihr nie gesehen habt, und er setzt ein. Fortissimo.', wirkung: { flag: N('handrad'), nass: 40, laune: 12, effekt: { art: 'spritzt', ort: 'wasserpark', platz: 'geraet', i: 0, n: 14, r: 3 }, tagebuch: 'Eine Dirigentin hat im Schlaf den Wasserpilz eingesetzt. Das Handrad ist hinten links.' } },
    tag: ['17:00', 'the-stage', 'sitz', 'wartet auf ein Orchester'], amTag: 'Ich habe geträumt, das Wasser hört auf mich. Und meine Schuhe sind nass. Beides!' },
];
// Einer aus der Familie, den gerade keiner steuert. spur: was am Morgen danach da ist · weiss: was man ihm oder ihr am Tag sagen kann
const FAMILIE = [
  { id: 'hildegard', name: 'Hildegard', er: 'Sie', ihn: 'sie', def: { gesicht: 'hildegard' }, haus: 'wing-3000', ziel: 'pool-palace', runde: ['wing-3000.halle', 'pool-ovalada', 'pool-palace'], murmelt: ['Christian. Sitz gerade. Ich reserviere.', 'Erste Reihe. Alle elf. Man weiß nie, wer kommt.'],
    fund: 'Hildegard legt elf Handtücher auf elf Liegen und streicht jedes glatt. Im Schlaf. Dann nickt sie der Liege zu.', spur: { ort: 'pool-palace', platz: 'liege', i: 3, form: 'handtuch', farbe: '#F28FB0', name: 'Elf rosa Handtücher', sagt: 'Elf rosa Handtücher in der ersten Reihe, alle mit eingesticktem H. Die Engländer stehen davor und flüstern.', text: 'Eins davon nehmen', wirkung: { gib: { handtuch: 1 }, ruf: { englaender: 1 } } }, sagtTags: 'Meine Füße sind ganz schwarz. Und mir fehlen elf Handtücher.' },
  { id: 'christian', name: 'Christian', er: 'Er', ihn: 'ihn', def: { gesicht: 'christian' }, haus: 'wing-3000', ziel: 'lobby-palace.eingang', runde: ['wing-3000.halle', 'platz-lobby-west', 'lobby-palace.eingang'], murmelt: ['Kaufen. Kaufen. Nachkaufen. Schlafen. Nachkaufen.', 'Plus 70 Prozent. Der Kissenbezug. Plus 70.'],
    fund: 'Christian steht am Geldautomaten und drückt vierzigmal „Bestätigen“. Der Automat gibt auf und spuckt eine Quittung und 210 Sats aus.', spur: { ort: 'lobby-palace.eingang', platz: 'geraet', was: 'geldautomat', i: 0, form: 'zeitung', name: 'Vierzig Quittungen', sagt: 'Vierzig Quittungen liegen vor dem Geldautomaten. Auf allen steht: „Vorgang abgebrochen“. Auf einer: „Bitte schlafen Sie.“', text: 'Unter den Quittungen nachsehen', wirkung: { sats: 210 } }, sagtTags: 'Ich habe im Schlaf investiert. Ich sag nur: Quittungen.' },
  { id: 'micha', name: 'Onkel Micha', er: 'Er', ihn: 'ihn', def: { gesicht: 'micha', look: { hand: 'handy' } }, haus: 'wing-5000', ziel: 'bruecke', runde: ['wing-5000.halle', 'garten-palace', 'bruecke'], murmelt: ['Ein Balken. Zwei. Keiner. Ein Balken.', 'Wenn ich den Bügel so halte, geht Edge.'],
    fund: 'Micha hängt sieben Kleiderbügel ans Brückengeländer und hält das Handy hoch. Im Schlaf hat er vier Balken. So viele hatte er wach nie.', spur: { ort: 'bruecke', platz: 'treff', i: 0, form: 'schild', name: 'Antenne aus Kleiderbügeln', sagt: 'Sieben Kleiderbügel am Geländer, mit Draht verbunden. Davor stehen drei Gäste und telefonieren.', text: 'Auch kurz telefonieren', wirkung: { 'weltlauf-heimweh': -15, laune: 4 } }, sagtTags: 'Mir fehlen sieben Bügel. Und ich habe 40 Nachrichten verschickt.' },
  { id: 'ramona', name: 'Ramona', er: 'Sie', ihn: 'sie', def: { gesicht: 'ramona' }, haus: 'wing-3000', ziel: 'lobby-palace.sitzgruppe', runde: ['wing-3000.halle', 'platz-lobby-west', 'lobby-palace.sitzgruppe'], murmelt: ['Die ersten zehn kriegen was gratis. Ich bin eins bis vier.', 'Ist das reduziert? Dann träume ich weiter.'],
    fund: 'Ramona stellt sich vor den geschlossenen Laden an. Allein. Sie lässt niemanden vor. Nach zehn Minuten nimmt sie sich zufrieden vier Prospekte.', spur: { ort: 'lobby-palace.sitzgruppe', platz: 'sitz', i: 7, form: 'tuete', farbe: '#F2C94C', name: 'Tüte mit Proben', sagt: 'Eine Tüte mit neun Gratisproben. Ein Zettel: „Reserviert. R.“ Die Schrift ist geschlossen. Also, die Augen waren es.', text: 'Eine Probe nehmen', wirkung: { laune: 4, sonne: -6 } }, sagtTags: 'Ich hab geträumt, es gab alles umsonst. Und dann lag da die Tüte!' },
  { id: 'viktor', name: 'Viktor', er: 'Er', ihn: 'ihn', def: { gesicht: 'viktor' }, haus: 'wing-4000', ziel: 'pool-ovalada', runde: ['wing-4000.halle', 'garten-palace', 'pool-ovalada'], murmelt: ['Ich diskutiere das nicht. Ich gehe jetzt da rein.', 'Drei Sätze Rücken. Im Wasser. Sag es keinem.'],
    fund: 'Viktor steigt in den Pool. Freiwillig. Er schwimmt zwei saubere Bahnen, steigt aus und trocknet sich an einer Hecke ab. Das glaubt euch niemand.', spur: { ort: 'pool-ovalada', platz: 'einstieg', i: 1, form: 'eimer', name: 'Große nasse Fußspuren', sagt: 'Fußspuren, Größe 49, vom Beckenrand bis Flügel 4000. Ein Gast misst sie aus. Er tippt auf einen Bären.', text: 'Einen Bären bestätigen', wirkung: { laune: 6, ruf: { englaender: 1 } } }, sagtTags: 'Meine Haare sind nass. Jemand hat mich angegriffen. Mit Wasser.' },
  { id: 'stefan', name: 'Stefan', er: 'Er', ihn: 'ihn', def: { bild: 'ibiza-welt/familie/stefan' }, haus: 'wing-5000', ziel: 'rettungsturm', runde: ['wing-5000.halle', 'bruecke', 'zufahrt-strand', 'rettungsturm'], murmelt: ['Und noch zehn. Der Schlaf ist nur eine Satzpause.', 'Tief. Tiefer. Das ist kein Traum, das ist Technik.'],
    fund: 'Stefan macht am Rettungsturm vierzig Kniebeugen. Im Schlaf, mit perfekter Technik. Bei jeder zehnten sagt er „Butter“.', spur: { ort: 'rettungsturm', platz: 'turm', i: 0, form: 'eimer', name: 'Zwei tiefe Löcher im Sand', sagt: 'Zwei Fußabdrücke, dreißig Zentimeter tief, schulterbreit. Der Rettungsschwimmer hat sie abgesperrt.', text: 'Hineinstellen und mitmachen', wirkung: { zustand: { 'familie-breit': 90 }, erholung: -4 } }, sagtTags: 'Vierzig Kniebeugen in den Beinen. Und ich war noch gar nicht im Gym.' },
];
const ALLE = [...GAESTE, ...FAMILIE], BEI = Object.fromEntries(ALLE.map(w => [w.id, w]));

// ---------- Führen: Was ein Schlafender unterwegs tut, wenn man ihn an der Hand hat ----------
const UNTERWEGS = [
  { ort: 'the-stage', key: 'buehne', sagt: w => `${w.name} betritt die Bühne, verbeugt sich und bedankt sich bei der Akademie. Schlafend. Zwei Balkone klatschen.`, wirkung: { laune: 8, ruf: { personal: 1 } }, tags: 'Alle gratulieren mir. Wozu denn?' },
  { ort: 'tennis-nord', key: 'tennis', sagt: w => `${w.name} klettert auf den Schiedsrichterstuhl und ruft: „Aus!“ Es spielt keiner. Es stimmt trotzdem.`, wirkung: { laune: 6 }, tags: 'Ich bin heiser. Ich habe das Wort „Aus“ im Hals.' },
  { ort: 'minigolf', key: 'golf', sagt: w => `${w.name} nimmt einen Schläger, holt aus und trifft Bahn sechs. Mit einem Schlag. Mit geschlossenen Augen.`, wirkung: { laune: 8, sats: 200 }, tags: 'In meinem Bett lag ein Golfball.' },
  { ort: ['strand-ost', 'strand-palace', 'strand-mitte'], wenn: { ereignis: N('schmuggel') }, key: 'kiste', sagt: w => `${w.name} hebt eine Kiste aus dem Boot und trägt sie wortlos zum Wagen. Der Mann mit dem Hut zieht den Hut.`, wirkung: { sats: 500, merkeBei: { [N('schmuggler')]: { v: '+2' } } }, tags: 'Ich habe Muskelkater. Vom Liegen?' },
  { ort: 'kreisel', key: 'kreisel', sagt: w => `${w.name} regelt am Kreisel den Verkehr. Ein Auto kommt. Es hält sich daran.`, wirkung: { laune: 6 }, tags: 'Der Busfahrer hat mich heute gegrüßt. Mit Hupe.' },
];

// ---------- Folgen, führen, wecken ----------
const LAUF = new WeakMap(); // nur zur Laufzeit: wie lange zu nah, wie lange außer Sicht
const lauf = k => { let x = LAUF.get(k.s); if (!x) LAUF.set(k.s, x = { nah: 0, fern: 0 }); return x; };
const merk = (k, w) => (k.s.merk[FIG(w.id)] ||= {});
export function los(k, w, art) { LAUF.delete(k.s); wirke({ flagWeg: [HINTER, HAND] }, k); wirke({ flag: { [art]: w.id }, zustand: { [art]: 240 } }, k); }
export function lass(k) { LAUF.delete(k.s); wirke({ flagWeg: [HINTER, HAND], ende: [HINTER, HAND] }, k); }
export function wecke(k, w) {
  lass(k); const m = merk(k, w); m.geweckt = k.l.tag; m.zu = k.l.tag;
  wirke([{ wirkung: { loese: { [EV(w.id)]: 1 }, ton: 'alarm', laune: -4, ruf: { personal: -1 }, sammle: album('geweckt'), effekt: { art: 'ruft', text: 'WO BIN ICH?', ms: 3000, gruppe: true } } }, { wirkung: { tagebuch: `${w.name} beim Schlafwandeln geweckt. Man soll das nicht. Jetzt wissen wir, warum.`, sagt: `${w.name} schreit, ihr schreit, ein Hund schreit. ${w.er} rennt nach Hause. Das wird ein Thema beim Frühstück.`, komm: ['security'] } }], k);
}
function heim(k, w) { lass(k); const m = merk(k, w); m.heim = k.l.tag; m.zu = k.l.tag; wirke({ loese: { [EV(w.id)]: 1 }, laune: 8, ruf: FAMILIE.includes(w) ? { familie: 3 } : { personal: 2 }, zaehle: N('heimgebracht'), sammle: album('heim'), tagebuch: `${w.name} im Schlaf nach Hause gebracht. ${w.er} hat dem Türrahmen Gute Nacht gesagt.` }, k); }
function finde(k, w) {
  lass(k); const m = merk(k, w); m.gefolgt = k.l.tag;
  wirke([{ wirkung: { sammle: album(FAMILIE.includes(w) ? 'familie' : w.id), zaehle: N('gefolgt') } }, ...(FAMILIE.includes(w) ? [{ wirkung: { laune: 10, tagebuch: w.fund } }] : [{ wirkung: w.fund.wirkung }]), { wirkung: { tun: { frei: true, gleich: true, rede: { name: w.name, ...w.def, ohneMerk: true, rede: [{ sagt: FAMILIE.includes(w) ? w.fund : w.fund.sagt, wahl: [{ text: 'Nach Hause bringen', tun: { aktivitaet: HEIM(w.id) } }, { text: 'Leise gehen' }] }] } } } }], k);
}
export function minute(k) {
  const id = k.s.flags[HINTER] || k.s.flags[HAND], w = BEI[id];
  if (!w) return familieLos(k);
  if (!k.l.ereignisse.includes(EV(id))) { lass(k); return k.l.phase === 'tief' && k.s.merk[FIG(id)]?.zu !== k.l.tag ? wirke({ sagt: `${w.name} liegt wieder im Bett. Allein gefunden.` }, k) : undefined; }
  const x = lauf(k), hand = k.s.flags[HAND], da = r => !!k.nahe?.([FIG(id)], r);
  if (hand) wirke({ komm: [FIG(id)] }, k);
  x.fern = da(hand ? 40 : 18) ? 0 : x.fern + 1;
  if (x.fern > (hand ? 6 : 8)) { lass(k); return wirke({ sagt: `${w.name} ist weg. Im Schlaf läuft es sich schneller. Wer ${w.ihn} wiederfindet, kann von vorn anfangen.` }, k); }
  if (hand) {
    const U = x.fern ? null : UNTERWEGS.find(u => [u.ort].flat().some(o => k.orte.has(o)) && (!u.wenn || k.l.ereignisse.includes(u.wenn.ereignis)) && merk(k, w)[u.key] !== k.l.tag);
    if (U) { merk(k, w)[U.key] = k.l.tag; merk(k, w).tat = U.key; wirke({ ...U.wirkung, sagt: U.sagt(w), tagebuch: U.sagt(w), sammle: album('unterwegs') }, k); }
    return;
  }
  if (k.orte.has(w.ziel) && da(9)) return finde(k, w);
  x.nah = da(1.8) ? x.nah + 1 : 0;
  if (x.nah === 2) wirke({ sagt: `${w.name} blinzelt. Zu nah. Zwei Schritte zurück.` }, k); else if (x.nah > 3) wecke(k, w);
}
// In mancher Nacht, bei Vollmond in jeder, wandelt einer aus der Familie: aus denen gewürfelt, die gerade keiner steuert
const wer = k => { const frei = FAMILIE.filter(w => !(k.alle || k.team).includes(w.id)); return frei[Math.floor(rnd(k.l.tag, hashStr(N('familie'))) * frei.length)]; };
export const familieHeute = k => mond(k.l.tag) === 4 || rnd(k.l.tag, hashStr(N('wandelt'))) < 0.45;
function familieLos(k) {
  for (const w of FAMILIE) if (k.l.ereignisse.includes(EV(w.id)) && (k.alle || k.team).includes(w.id)) wirke({ loeseAus: EV(w.id) }, k); // wer dazugeholt wird, ist wach
  if (k.l.min < 1515 || k.l.min > 1690 || k.s.einmal[N('fam')] === k.l.tag || !familieHeute(k) || k.l.wetter.nass) return;
  const w = wer(k); wirke({ einmal: N('fam') }, k); if (!w) return;
  merk(k, w).gewandelt = k.l.tag; wirke({ loese: { [EV(w.id)]: 170 } }, k);
  if (k.karte === 'out' || k.karte.startsWith('lobby')) wirke({ sagt: `Aus Flügel ${w.haus.slice(5)} kommt jemand im Schlafanzug. Den Gang kennt ihr: ${w.name}.` }, k);
}
export function phase(k) { // bei Vollmond laufen alle vier Gäste
  if (k.l.phase === 'tief' && mond(k.l.tag) === 4 && !k.l.wetter.nass) wirke({ loese: Object.fromEntries(GAESTE.filter(w => !w.am[0].includes(WT[k.l.wt])).map(w => [EV(w.id), 200])) }, k);
}

// ---------- Ein gespielter Rüther wacht woanders auf: selten, nur mit Kater und wenig Schlaf ----------
const WACH = [
  { at: ['minigolf', 'bahn', 5], sagt: wer => `${wer} wacht auf Bahn sechs auf. Im Loch: ein Ball. In der Hand: kein Schläger.`, wirkung: { sats: 100 } },
  { at: ['the-stage', 'buehne', 1], sagt: wer => `${wer} wacht auf der Bühne auf. Der Vorhang geht auf. Drei Techniker klatschen höflich.`, wirkung: { laune: 6 } },
  { at: ['kreisel', 'halt', 0], sagt: wer => `${wer} wacht an der Bushaltestelle auf, mit einem Fahrschein der Linie null in der Hand.`, wirkung: { gib: { [N('fahrschein')]: 1 } } },
  { at: ['wasserpark', 'geraet', 3], sagt: wer => `${wer} wacht in der Fischrutsche auf. Von oben fragt ein Kind, ob das noch lange dauert.`, wirkung: { nass: 20, laune: 4 } },
  { at: ['parkplatz-nord', 'liege', 0], sagt: wer => `${wer} wacht auf einer Liege auf. Auf dem Parkplatz. Mit Handtuch. Reserviert ist reserviert.`, wirkung: { gib: { handtuch: 1 } } },
];
export function morgen(k) {
  const N2 = k.s.pakete.zimmer?.nacht, blau = k.team.find(id => (k.s.leib?.[id]?.werte.kater ?? k.s.werte.kater) >= 30);
  if (!blau || !N2 || N2.tag !== k.l.tag - 1 || N2.muede < 15 || k.l.wetter.nass || k.s.flags[N('woanders')] > k.l.tag - 4 || rnd(k.l.tag, hashStr(N('woanders'))) >= 0.3) return;
  const W = jeNacht(WACH, k, 'aufgewacht'), t = `${W.sagt(rufname(blau))} Zimmerkarte da, Sats da, Würde unterwegs.`;
  wirke([{ wirkung: { flag: { [N('woanders')]: k.l.tag }, versetze: { ort: W.at[0], platz: W.at[1], i: W.at[2], sauber: true }, sammle: album('selbst'), zustand: { 'zimmer-vorallen': 60 }, tagebuch: t } }, { wirkung: W.wirkung }, { wirkung: { tun: { frei: true, gleich: true, rede: { name: 'Guten Morgen', ohneMerk: true, rede: [{ sagt: t, wahl: [{ text: 'Unauffällig aufstehen' }] }] } } } }], k);
}

// ---------- Daten ----------
const redet = w => ({ id: 'schlaf', wenn: { tut: 'schlafwandelt' }, sagt: k => `${w.name} geht an euch vorbei, Augen zu, Arme vorn. „${jeNacht(w.murmelt, k, w.id)}“ Schlafwandler weckt man nicht.`, wahl: [
  { text: 'Leise folgen', wenn: k => merk(k, w).gefolgt !== k.l.tag, sagt: `Zwei Schritte Abstand, sonst wacht ${w.er === 'Er' ? 'er' : 'sie'} auf. Nicht aus den Augen lassen. ${w.er} will irgendwohin.`, wirkung: k => los(k, w, HINTER) },
  { text: 'An die Hand nehmen und führen', sagt: `${w.er} kommt mit. Bühne, Tennisplatz, Minigolf, Kreisel: Unterwegs tut ${w.er === 'Er' ? 'er' : 'sie'}, was dort zu tun ist.`, wirkung: k => los(k, w, HAND) },
  { text: 'Nach Hause bringen', tun: { aktivitaet: HEIM(w.id) } },
  { text: '„Zimmer ist rechts, bitte sehr.“', wenn: { traegt: MUETZE }, vorn: true, sagt: `Die Mütze wirkt. ${w.er} salutiert, dreht um und geht von selbst ins Bett. 200 Sats Trinkgeld, im Schlaf.`, wirkung: k => { heim(k, w); wirke({ sats: 200 }, k); } },
  { text: '„HALLO! Alles gut?“', sagt: `Das Schlimmste, was man tun kann. Ihr habt es getan.`, wirkung: k => wecke(k, w) },
  { text: 'Vorbeilassen' }] });
const nachts = w => [{ von: '00:30', wenn: { ereignis: EV(w.id) }, runde: w.runde, takt: 14, tut: 'schlafwandelt', tags: ['schlafwandler'] }, { von: '00:30', weg: true }];
const folge = (k, w) => { const m = k.s.merk[FIG(w.id)] || {}, g = k.l.tag - 1; return m.geweckt === g ? 'Nachts hat mich jemand angeschrien! Ich habe ihn genau beschrieben. Sie hören sich übrigens ähnlich an.' : m.zu !== g && UNTERWEGS.find(u => m[u.key] === g) ? UNTERWEGS.find(u => m[u.key] === g).tags : m.heim === g ? 'Heute lag ein Zettel an meiner Tür: „Bitte nicht wecken. Er wandert.“ Von Ihnen? Dann trinken Sie etwas auf mich.' : w.amTag; };
const gast = w => ({
  id: FIG(w.id), name: w.name, zeigName: true, tags: ['gast', ...(w.tags || [])], nachts: true, look: w.look,
  tag: [WEG, { von: w.tag[0], ort: w.tag[1], ...(w.tag[2] && { platz: w.tag[2] }), wenn: { wetter: 'schoen' }, tut: w.tag[3] }, { von: w.tag[0], weg: true }, { von: '18:30', weg: true }, ...nachts(w)],
  nah: [{ wenn: { tut: 'schlafwandelt' }, r: 4, sagt: w.murmelt.map(t => t.slice(0, 58)), einmal: 'tag' }],
  rede: [redet(w), { sagt: k => folge(k, w), wahl: [
    { text: 'Vielen Dank für das Trinkgeld', wenn: k => k.s.merk[FIG(w.id)]?.heim === k.l.tag - 1 && k.s.einmal[N(`dank-${w.id}`)] !== k.l.tag, sagt: 'Wofür auch immer. Gern.', wirkung: { einmal: N(`dank-${w.id}`), sats: 400, laune: 4 } },
    { text: 'Entschuldigung sagen', wenn: k => k.s.merk[FIG(w.id)]?.geweckt === k.l.tag - 1 && k.s.einmal[N(`dank-${w.id}`)] !== k.l.tag, sagt: 'SIE waren das! Gut. Wenigstens war es kein Traum. Der Arzt hatte schon Angst.', wirkung: { einmal: N(`dank-${w.id}`), ruf: { personal: 1 } } },
    { text: 'Nichts sagen' }] }],
});
const verwandt = w => ({ id: FIG(w.id), name: `${w.name}, schlafend`, zeigName: true, ...w.def, tags: ['schlafwandler'], nachts: true, tag: [WEG, ...nachts(w)], nah: [{ r: 4, sagt: w.murmelt.map(t => t.slice(0, 58)), einmal: 'tag' }], rede: [redet(w)] });
const spurWahl = w => { const g = k => k.s.merk[FIG(w.id)]?.gewandelt === k.l.tag - 1, offen = [g, { einmal: N(`sagen-${w.id}`) }]; return { figur: `familie-${w.id}`, nah: [{ wenn: g, r: 3, sagt: w.sagtTags.slice(0, 60), einmal: 'tag' }], wahl: [
  { text: 'Gut geschlafen?', wenn: offen, weiter: N('nacht') }], rede: [{ id: N('nacht'), nur: true, sagt: `${w.sagtTags} Geschlafen habe ich wie ein Stein. Wieso?`, wahl: [
  { text: 'Alles erzählen', sagt: 'Das glaube ich dir nicht. … Das bleibt in der Familie. Verstanden?', wirkung: { einmal: N(`sagen-${w.id}`), ruf: { familie: 2 }, laune: 6, merke: { nachtweiss: 1 } } },
  { text: '„Nur so.“', sagt: 'Du grinst. Warum grinst du?', wirkung: { einmal: N(`sagen-${w.id}`), laune: 3, merke: { nachtweiss: 0 } } },
  { text: 'Schweigegeld verlangen', sagt: '200 Sats. Und kein Wort zu Krämers.', wirkung: { einmal: N(`sagen-${w.id}`), sats: 200, ruf: { familie: -2 } } }] }] }; };
const heimweg = w => [HEIM(w.id), { form: 'weg', name: `${w.name} nach Hause bringen`, text: `Bis in den Flügel ${w.haus.slice(5)}. Langsam, leise, keine Stufen erwähnen.`, ziel: `${w.haus}.halle`, sek: 240, tempo: 0.85, waechter: ['englaender'], r: 1.6, start: k => los(k, w, HAND), geschafft: k => heim(k, w), abbruch: k => lass(k),
  erwischt: k => wecke(k, w), erwischtText: 'Ein Engländer singt euch entgegen. Jetzt sind alle wach.', geschafftText: `${w.name} liegt im Bett. ${w.er} hat euch zugedeckt, nicht umgekehrt.` }];
const E = (id, name, text, hinweis) => ({ id: N(`w-${id}`), name, text, hinweis });

export default {
  daten: [{ sammle: { [WEGE]: ['geweckt', 'heim', 'familie', 'unterwegs', 'selbst', ...GAESTE.map(w => w.id)].map(x => N(`w-${x}`)) }, zustand: { [HINTER]: 1, [HAND]: 1 } }, WACH],
  figuren: [...GAESTE.map(gast), ...FAMILIE.map(verwandt)],
  ereignisse: [...GAESTE.map(w => ({ id: EV(w.id), name: `${w.name} schlafwandelt`, still: true, tage: w.am[0], um: w.am[1], chance: 1, dauer: 190, wenn: TROCKEN })), ...FAMILIE.map(w => ({ id: EV(w.id), name: `${w.name} schlafwandelt`, still: true, chance: 0, dauer: 170 }))],
  aktivitaeten: Object.fromEntries(ALLE.map(heimweg)),
  anhang: FAMILIE.map(spurWahl),
  punkte: FAMILIE.map(w => ({ id: N(`spur-${w.id}`), ort: w.spur.ort, platz: w.spur.platz, ...(w.spur.was && { was: w.spur.was }), i: w.spur.i, name: w.spur.name, zeichen: 'lupe', zeichne: { form: w.spur.form, farbe: w.spur.farbe }, ohneMerk: true, wenn: [{ zeit: ['05:30', '14:00'] }, k => k.s.merk[FIG(w.id)]?.gewandelt === k.l.tag - 1],
    rede: [{ sagt: w.spur.sagt, wahl: [{ text: w.spur.text, wenn: { einmal: N(`spur-${w.id}`) }, sagt: 'So geht das also. Das sollte man öfter nicht wissen.', wirkung: { einmal: N(`spur-${w.id}`), ...w.spur.wirkung } }, { text: 'Liegen lassen' }] }] })),
  zustaende: {
    [HINTER]: { name: 'Leise hinterher', art: 'gut', gruppe: true, tempo: 0.92, erklaert: 'Ihr folgt jemandem, der schläft. Zwei Schritte Abstand halten, aber nicht aus den Augen verlieren. Wo er stehen bleibt, liegt etwas.' },
    [HAND]: { name: 'Führt einen Schlafenden', art: 'gut', gruppe: true, tempo: 0.88, erklaert: 'Ein Schlafwandler geht an eurer Hand mit. Nach Hause bringen, oder vorher über Bühne, Tennisplatz, Minigolf oder Kreisel gehen.' },
  },
  sammlungen: { [WEGE]: { name: 'Schlafwandler', text: 'Nachts gehen hier Leute, die davon nichts wissen.', eintraege: [
    E('albers', 'Herr Albers klopft', 'Dreimal, einmal, zweimal.', 'Montags, donnerstags, samstags ab Flügel 4000.'), E('wendland', 'Frau Wendland gräbt', 'Eine Keksdose, unter der dritten Palme.', 'Dienstags, freitags, sonntags ab Flügel 2000.'), E('whitcombe', 'Mr. Whitcombe reserviert', 'Row one. Im Schlaf.', 'Mittwochs, samstags, montags ab Flügel 6000.'), E('bellini', 'Signora Bellini dirigiert', 'Der Wasserpilz setzt pünktlich ein.', 'Donnerstags, sonntags, dienstags ab Flügel 7000.'),
    E('familie', 'Einer von uns', 'Es liegt also in der Familie.', 'Bei Vollmond geht einer von euch um.'), E('heim', 'Nach Hause gebracht', 'Auf Zehenspitzen, beide.', 'Einen Schlafwandler in seinen Flügel bringen.'), E('unterwegs', 'Umweg an der Hand', 'Er war großartig. Er weiß es nicht.', 'Einen Schlafenden dorthin führen, wo etwas zu tun ist.'), E('geweckt', 'Geweckt', 'Man soll das wirklich nicht.', 'Das Schlimmste, was man tun kann.'), E('selbst', 'Selber gewandelt', 'Der Zettel in der Tasche ist eure Handschrift.', 'Mit Kater und zu wenig Schlaf ins Bett. Selten.')],
    belohnung: [{ ab: 3, text: 'Drei Wege', wirkung: { sats: 600, laune: 4 } }, { alle: true, text: 'Alle Schlafwandler', wirkung: { sats: 2500, tagebuch: 'Alle Schlafwandler der Anlage kennengelernt. Keiner von ihnen uns.' } }] } },
  on: { minute, phase, tag: morgen },
};
