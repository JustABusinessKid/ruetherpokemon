// Ibiza-Welt, Paket „weltlauf“: was man vom Verkehr hat. Wer wann fährt, hält und parkt, steht im Fahrplan der Bildschicht (../bild/strasse.js): Ein Taxi lässt sich
// nur winken, wenn wirklich eins vorfährt, abladen nur, wenn der Wagen im Hof steht, und die Mietwagen am Parkplatz Nord sagen, wie voll es morgen früh wird.
import { hhmm, wirke } from '../kern.js';
import { naht, haelt, endet, naechste, morgens, parkend } from '../bild/strasse.js';

// ---------- Taxi an der Vorfahrt ----------
// Merker weltlauf-taxi: Tag × 1000 + Nummer der Fahrt, die auf uns wartet (negativ: die ein anderer bekommen hat)
const nr = k => { const q = naht(k.l, 'taxi'); return q ? k.l.tag * 1000 + q.f.id : 0; }, unser = k => !!nr(k) && k.s.flags['weltlauf-taxi'] === nr(k), fort = k => !!nr(k) && k.s.flags['weltlauf-taxi'] === -nr(k);
const da = k => !!haelt(k.l, 'taxi'), wann = (k, art = 'taxi') => { const q = naechste(k.l, art); return q ? `um ${hhmm(q.um)}` : 'morgen früh'; };
const winke = v => k => { k.s.flags['weltlauf-taxi'] = v * nr(k); }, KRIEGT = [{ wirkung: winke(1) }, { wirkung: { laune: 3, zaehle: 'weltlauf-taxi' } }];
const FORT = { zeige: 'immer', sperre: 'Es ist weg. Um die Kurve sieht man noch den Blinker.' }, EIN = { flagWeg: 'weltlauf-taxi' };
const ziele = (nah, stadt) => [
  { text: `Zum Strand (${nah} Sats)`, kostet: { sats: nah }, wenn: da, ...FORT, pleite: '„Der Strand ist umsonst. Der Weg nicht.“', sagt: 'Er fährt außen herum. Du sagst nichts. Es ist kühl hier drin.', wirkung: { versetze: { ort: 'zufahrt-strand', platz: 'treff' }, erholung: 3, dauert: 4, ...EIN } },
  { text: `Zum White Island (${nah} Sats)`, kostet: { sats: nah }, wenn: da, ...FORT, pleite: '„Zu Fuß ist es umsonst. Und gesund.“', sagt: 'Drei Minuten. Er erzählt vier Minuten lang von seinem Schwager.', wirkung: { versetze: { ort: 'vorfahrt-white-island', platz: 'treff' }, erholung: 3, dauert: 5, ...EIN } },
  { text: `In die Altstadt (${stadt} Sats)`, wenn: { einmal: 'weltlauf-ausflug' }, zeige: 'immer', sperre: 'Einmal Altstadt am Tag reicht den Füßen.', kostet: { sats: stadt }, pleite: '„Dafür fahre ich dich bis zur Schranke.“', wirkung: EIN, tun: { aktivitaet: 'weltlauf-ausflug' } },
  { text: 'Doch nicht' }];
const taxi = { id: 'weltlauf-taxi', karte: 'out', at: [79, 56] /* neben der Spur: Wer winkt, darf dem Taxi nicht im Weg stehen */, name: 'Taxi', zeichen: 'hand', ohneMerk: true, wenn: k => nr(k) > 0, rede: [
  { wenn: fort, sagt: k => { const { f } = naht(k.l, 'taxi'), q = naechste({ ...k.l, min: Math.max(k.l.min, f.t0 + f.teile[0].zeit + 1) }, 'taxi'); return `Besetzt. Der Strohhut winkt aus dem Fenster. ${q ? `Das nächste kommt um ${hhmm(q.um)}.` : 'Es war das letzte.'}`; } },
  { wenn: k => unser(k) && da(k), sagt: 'Die Beifahrertür geht von innen auf. „Ihr habt gewunken wie Leute von hier. Freundschaftspreis.“', wahl: ziele(100, 450) },
  { wenn: unser, sagt: 'Es blinkt. Für euch. Noch ein paar Meter.', wahl: [{ text: 'Stehen bleiben' }] },
  { wenn: da, sagt: 'Das Taxi steht, der Taxameter läuft. „Ich warte auf niemanden Bestimmten. Das kostet aber.“', wahl: ziele(150, 600) },
  { sagt: 'Ein Taxi biegt in die Vorfahrt. Neben euch hebt schon jemand mit Strohhut den Arm.', wahl: [
    { text: 'Winken', chance: { basis: 0.5, zustand: { betrunken: -0.25, nass: -0.2 }, ruf: { personal: 0.01 } }, gut: { sagt: 'Es blinkt. Für euch. Der Strohhut lässt den Arm sinken und tut, als hätte er sich gestreckt.', wirkung: KRIEGT }, schlecht: { sagt: 'Der Strohhut war höher.', wirkung: [{ wirkung: winke(-1) }, { wirkung: { laune: -2 } }] } },
    { text: 'Hildegard pfeift', wenn: { team: 'hildegard' }, chance: { basis: 0.9 }, gut: { sagt: 'Auf zwei Fingern. Das Taxi steht. Zwei andere auch.', wirkung: KRIEGT }, schlecht: { sagt: 'Sie pfeift. Der Fahrer duckt sich und nimmt den Strohhut.', wirkung: [{ wirkung: winke(-1) }, { wirkung: { laune: 1 } }] } },
    { text: 'Mit 50 Sats winken', kostet: { sats: 50 }, zeige: 'immer', pleite: 'Mit leerer Hand winken kannst du umsonst.', sagt: 'Der Schein ist weg, das Taxi ist da.', wirkung: KRIEGT },
    { text: 'Vorbeilassen' }] }] };

// ---------- Lieferwagen: hinterher durchs Hoftor, solange einer unterwegs ist ----------
const kater = k => !!k.nahe?.(['entdecken-tigre'], 12);
const WARE = {
  brot: { name: 'Brot', sagt: 'Vierhundert Brötchen, noch warm. Die Scheiben sind von innen beschlagen.', gib: { 'liegen-broetchen': 2 } },
  fisch: { name: 'Fisch', sagt: k => `Eis, Kisten, Augen. ${kater(k) ? 'Der rote Kater sitzt schon da. Er hat einen Termin.' : 'Der rote Kater wartet drinnen. Er mag keinen Regen.'}`, gib: { 'entdecken-sardine': 2 } },
  waesche: { name: 'Wäsche', sagt: 'Rollwagen voller Handtücher. Hier fängt jede Reservierung an.', gib: { handtuch: 1 } },
  getraenke: { name: 'Getränke', sagt: 'Vierzig Paletten. Der Wagen steht vorn höher als hinten.', gib: { dosenbier: 2 } },
}, ladung = k => haelt(k.l, 'liefer')?.f.was, bleibt = k => { const q = haelt(k.l, 'liefer'); return !!q && endet(k.l, q.f) >= 15; };
const gibt = was => Object.entries(WARE).map(([id, w]) => ({ wenn: k => was(k) === id, wirkung: { gib: w.gib } }));
const LIEFERSCHEIN = 'entdecken-f-lieferschein';
const hinterher = { id: 'weltlauf-hinterher', karte: 'out', at: [83, 48], name: 'Hinter dem Lieferwagen', zeichen: 'hand', klein: true, ohneMerk: true, wenn: k => !!naht(k.l, 'liefer', 4), rede: [
  { sagt: k => `${ladung(k) ? 'Im Hof steht die Heckklappe offen, das Tor auch.' : 'Der Lieferwagen kommt. Gleich geht es im Schritt durchs Hoftor.'} Auf der Plane steht: ${WARE[naht(k.l, 'liefer', 4)?.f.was]?.name || 'nichts'}.`, wahl: [{ text: 'Hinterher', tun: { aktivitaet: 'weltlauf-hinterher' } }, { text: 'Stehen bleiben' }] }] };
const wagen = { id: 'weltlauf-lieferung', karte: 'out', at: [77, 38], name: 'Lieferwagen', zeichen: 'hand', ohneMerk: true, wenn: k => !!ladung(k), rede: [
  { sagt: k => { const w = WARE[ladung(k)]; return `${w?.name}. ${typeof w?.sagt === 'function' ? w.sagt(k) : w?.sagt}`; }, wahl: [
    { text: 'Abladen helfen (15 Minuten)', wenn: k => bleibt(k) && k.s.einmal['weltlauf-abladen'] !== k.l.tag, zeige: 'immer', sperre: 'Einmal am Tag, und nur, solange der Wagen voll ist.', wirkung: { zustand: { 'entdecken-geduldet': 20 } }, tun: { aktivitaet: 'weltlauf-abladen' } },
    { text: 'Tigre etwas abgeben', wenn: k => ladung(k) === 'fisch' && kater(k) && k.s.einmal['weltlauf-tigre'] !== k.l.tag, sagt: 'Er nimmt den Fisch, ohne dich anzusehen. Dann sieht er dich an.', wirkung: { einmal: 'weltlauf-tigre', merkeBei: { 'entdecken-tigre': { freund: '+1' } }, laune: 4, effekt: { art: 'steigt', was: 'herz', n: 3 } } },
    { text: 'Fällt da was vom Wagen?', wenn: { einmal: 'weltlauf-vomwagen' }, chance: { basis: 0.45, traegt: { kittel: 0.3 }, ruf: { personal: 0.01 } }, wirkung: { einmal: 'weltlauf-vomwagen' },
      gut: { sagt: 'Hoppla. Der Fahrer sieht weg. Er sieht sehr gründlich weg.', wirkung: gibt(ladung) }, schlecht: { sagt: '„Hier fällt nichts. Hier fliegt höchstens einer.“', wirkung: { ruf: { personal: -2 }, laune: -3, versetze: { ort: 'parkplatz-nord', platz: 'parkplatz', i: 0 } } } },
    { text: 'Weitergehen' }] }] };

// ---------- Mietwagen zählen: Sie sagen, wie viele morgen früh vor dem La Sal stehen. Nach den Bustagen sind es viele ----------
const VOLL = ['mo', 'fr'], voll = tag => morgens(tag) >= 14, steht = k => parkend(k.l).filter(q => q.ort === 'nord').length;
const autos = { id: 'weltlauf-autos', karte: 'out', at: [96, 47], name: 'Mietwagen zählen', zeichen: 'lupe', art: 'ansehen', klein: true, ohneMerk: true, wenn: { nicht: { wetter: 'flut' } }, rede: [
  { wenn: { einmal: 'weltlauf-autos' }, sagt: 'Mietwagen, alle klein, alle geliehen. Auf jedem Armaturenbrett derselbe Prospekt.', wahl: [
    { text: 'Autos zählen (5 Minuten)', sagt: k => `${steht(k)} Mietwagen mit Aufkleber von dieser Woche. ${voll(k.l.tag) && k.l.min < 630 ? 'Alle seit gestern da. Vor dem La Sal wird es heute eng, drüben bei Sa Prunera nicht.' : voll(k.l.tag + 1) ? `${k.l.min < 1020 ? 'Und es kommen noch mehr. ' : ''}Die stehen morgen früh ALLE vor dem La Sal. Das muss Hildegard wissen.` : 'Morgen früh wird es ruhig. Du bekommst zwei Eier.'}`,
      wirkung: [{ wirkung: { einmal: 'weltlauf-autos', dauert: 5 } }, { wenn: k => voll(k.l.tag + 1), wirkung: { flag: { 'weltlauf-h-autos': true }, tagebuch: 'Mietwagen gezählt. Morgen früh wird es voll. Hildegard ist gewarnt.' } }, { wenn: k => !voll(k.l.tag + 1), wirkung: { laune: 3 } }] },
    { text: 'Weitergehen' }] },
  { sagt: k => `Gezählt sind sie schon. ${steht(k)}. Es werden nicht mehr, wenn man starrt.` }] };

// Hildegard hält Plätze frei: Wer morgens ansteht, rückt jede Minute einen zusätzlich vor
export const vorlassen = k => { if (k.s.flags['weltlauf-h-platz'] && k.l.min < 630 && k.orte.has('la-sal-terrasse')) k.schlange?.('gastro-la-sal', 1); };
// Gewunken und nicht eingestiegen: Wer bezahlt hat, soll wenigstens wissen, wo sein Taxi ist
export const verpasst = k => { const t = k.s.flags['weltlauf-taxi']; if (!(t > 0) || unser(k)) return; delete k.s.flags['weltlauf-taxi']; if (Math.floor(t / 1000) === k.l.tag) k.meld.push({ art: 'text', text: k.l.wetter?.flut ? 'Euer Taxi steckt im Wasser. Das wird heute nichts.' : 'Euer Taxi ist ohne euch gefahren. Der Strohhut sitzt drin.' }); };
export default {
  punkte: [taxi, hinterher, wagen, autos],
  aktivitaeten: {
    'weltlauf-hinterher': { form: 'weg', name: 'Hinter dem Lieferwagen her', text: 'Links die Straße hoch in den Lieferhof. Wer an der Heckklappe mitläuft, gehört dazu.', ziel: 'lieferhof', sek: 60,
      start: { zustand: { 'entdecken-geduldet': 12 } }, geschafft: { zustand: { 'entdecken-geduldet': 25 }, laune: 4, zaehle: 'weltlauf-hinterher' }, geschafftText: 'Drin. Chema zählt Kisten, keine Gäste. Abgeladen wird am Müll.', abbruch: { laune: -1 } },
    'weltlauf-abladen': { form: 'dauer', name: 'Abladen', text: 'Kiste, Rampe, Kiste, Rampe. Niemand fragt, wer du bist.', ort: 'lieferhof', min: 15, sek: 8, merke: ladung,
      ende: [{ wirkung: { einmal: 'weltlauf-abladen', ruf: { personal: 4 }, erholung: -6, sats: 60, zustand: { 'entdecken-geduldet': 60 }, tagebuch: 'Beim Abladen geholfen. Eine Stunde lang gehörst du zum Personal.' } }, ...gibt(k => k.f?.merke),
        { wenn: { nie: 'weltlauf-lieferschein' }, wirkung: { nie: 'weltlauf-lieferschein', gib: { [LIEFERSCHEIN]: 1 }, sammle: { 'entdecken-fund': LIEFERSCHEIN } } }], fertig: 'Leer. Der Fahrer drückt dir deinen Anteil in die Hand und nennt dich Kollege.', abbruch: { ruf: { personal: -1 } } },
  },
  figuren: [
    { id: 'weltlauf-mietwagengast', name: 'Mietwagengast', n: 2, versatz: 6, look: { haut: '#F6C9A8', hut: 'stroh' }, tag: [{ von: '05:30', weg: true },
      { von: '06:50', schlange: 'gastro-la-sal', wenn: { tag: VOLL }, tut: 'steht mit dem Autoschlüssel in der Hand an' }, { von: '07:20', ort: 'la-sal', platz: 'sitz', wenn: { tag: VOLL }, als: { hand: 'teller' }, tut: 'frühstückt und plant drei Strände' }, { von: '08:40', weg: true }, { von: '15:20', ort: 'parkplatz-nord', platz: 'parkplatz', wenn: { tag: VOLL }, tut: 'sucht das richtige weiße Auto' }, { von: '16:40', weg: true }],
      nah: [{ wenn: { tut: 'sucht das richtige weiße Auto' }, r: 4, sagt: ['Weiß war es. Glaube ich.', 'Der piept auch nicht.'], einmal: 'tag' }],
      rede: [{ wenn: { tut: 'sucht das richtige weiße Auto' }, sagt: k => `Weiß, klein, vier Räder. Es stehen ${steht(k)} Mietwagen da. Der Schlüssel piept, aber man hört nicht, wo.`, wahl: [
        { text: 'Suchen helfen (8 Minuten)', wenn: { einmal: 'weltlauf-weisses' }, sagt: 'Das vierzehnte blinkt. Auf dem Rücksitz schläft Herr Pohl. Niemand fragt.', wirkung: { einmal: 'weltlauf-weisses', dauert: 8, sats: 120, ruf: { personal: 1 }, laune: 4 } }, { text: 'Viel Erfolg' }] },
        { sagt: ['Wir fahren heute alle Strände ab. Erst mal anstehen.', 'Im Prospekt steht: kein Anstehen. Ich stehe hinter vierzehn Leuten.'] }] },
    { id: 'weltlauf-tagesgast', name: 'Tagesgast', n: 4, versatz: 9, look: { hut: 'stroh' }, tag: [{ von: '05:30', weg: true }, ...[['10:20', 'zufahrt-strand', { als: { hand: 'tuete' }, tut: 'schleppt alles aus dem Auto' }], ['10:45', 'strand-mitte', { haltung: 'liegt', tut: 'liegt auf dem eigenen Handtuch' }], ['16:40', 'zufahrt-strand', { als: { rot: 0.7, hand: 'tuete' }, tut: 'schleppt alles zurück, und Sand' }]].map(([von, ort, x]) => ({ von, ort, wenn: { tag: ['sa', 'so', 'do'], wetter: 'schoen' }, ...x })), { von: '17:30', weg: true }],
      nah: [{ wenn: { tut: 'schleppt alles aus dem Auto' }, r: 3.5, sagt: ['Wer hat den Schirm?', 'Kühltasche. KÜHLTASCHE!'], einmal: 'tag' }],
      rede: [{ wenn: { tut: 'schleppt alles aus dem Auto' }, sagt: 'Schirm, Kühltasche, Melone, noch ein Schirm. Zwei Hände. Der Mann ist am Rechnen.', wahl: [
        { text: 'Die Melone nehmen (10 Minuten)', wenn: { einmal: 'weltlauf-melone' }, sagt: 'Bis ans Wasser. Zum Dank gibt es ein Viertel. Es ist das Viertel mit Sand.', wirkung: { einmal: 'weltlauf-melone', dauert: 10, satt: 12, laune: 4, sonne: 3 } }, { text: 'Gute Reise' }] },
        { wenn: { tut: 'liegt auf dem eigenen Handtuch' }, sagt: 'Wir haben ein Handtuch zu wenig. Seit einer Stunde liege ich auf der Karte von Mallorca.', wahl: [
          { text: 'Ein Handtuch abtreten', wenn: { hat: 'handtuch' }, kostet: { handtuch: 1 }, sagt: 'Er bezahlt sofort. Es ist ein Hotelhandtuch. Er wird es nie erfahren.', wirkung: { sats: 140, laune: 2 } }, { text: 'Schönen Strandtag' }] },
        { sagt: 'Der Wagen war weiß. Und davor war kein Sand. Mehr weiß ich nicht mehr.' }] },
  ],
  anhang: [
    { figur: 'entdecken-tigre', nah: [{ wenn: k => ladung(k) === 'fisch', r: 5, einmal: 'besuch', sagt: 'MRRRAU!' }] },
    { figur: 'entdecken-paco', wahl: [{ text: 'Wann kommt der nächste Wagen?', wenn: k => !!naechste(k.l, 'liefer') && !ladung(k), sagt: k => `${WARE[naechste(k.l, 'liefer')?.was]?.name}, ${wann(k, 'liefer')}. Wenn ich pfeife, bist du nicht hier. Oder du trägst.`, wirkung: k => wirke({ tagebuch: `Chema sagt: Der nächste Lieferwagen kommt ${wann(k, 'liefer')}.` }, k) }] },
    { figur: 'familie-hildegard', nah: [{ wenn: { flag: 'weltlauf-g-autos', tag: VOLL, zeit: ['05:30', '10:30'] }, r: 5, einmal: 'tag', sagt: 'Gut gezählt. Ich halte vorn Plätze frei. Mit Ellenbogen.', wirkung: { flag: { 'weltlauf-h-platz': true }, ruf: { familie: 2 } } }] },
    { tags: ['rezeption'], wahl: [{ text: 'Wann fährt ein Taxi vor?', wenn: k => !!naechste(k.l, 'taxi'), sagt: k => `Das nächste ${wann(k)}. Ich kann es nicht rufen. Ich kann es nur wissen.`, wirkung: k => wirke({ tagebuch: `Das nächste Taxi fährt ${wann(k)} vor.` }, k) }] },
  ],
};
