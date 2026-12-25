// Ibiza-Welt, Paket „markt“, Punkt 3: Liegen-Verleih am Pool Palace. Morgens legt man Handtücher auf zehn Liegen, ab zehn stehen Kunden an der Tafel, liegen auf
// genau diesen Liegen, wollen etwas und zahlen beim Aufstehen in die Kasse. Die Buchführung ist rein lokal (Stand des Pakets), online geht davon nichts hinaus.
import { hat, nimm, wirke, hhmm } from '../kern.js';
import { P, sag, heiz, buche, beende, KASSENBUCH, KUNDEN, POOL } from './stand.js';

export const V = 'markt-verleih', RABATT = 'markt-dave-rabatt', ZU = 1080, tafelAt = [38, 98]; // 18:00
const M = i => `markt-miete-${i}`, F = i => `markt-kunde-${i}`, ABLAGE = i => `ab:${F(i)}:1:0`; // Eintrag 1 im Plan legt das Handtuch hin
// [Name, Aussehen, Wunsch, zahlt höchstens je Stunde, Stunden, kommt um, Begrüßung]
const KUNDE = [
  ['Frau Sommer', { haut: '#F2C8A0', haar: '#C98A3A', hemd: '#F29BB0', hut: 'stroh' }, 'schatten', 40, 2, '10:00', 'Ich bin seit sechs wach und habe trotzdem keine Liege.'],
  ['Herr Winter', { haut: '#F6D8C0', haar: '#DDDDDD', hemd: '#FFFFFF', rot: 0.5 }, 'creme', 35, 3, '10:10', 'Ich zahle nicht für Liegen. Aus Prinzip. Was kostet es?'],
  ['Nigel', { haut: '#F2C8A0', haar: '#B5542E', hemd: '#2F5FD0', rot: 0.7 }, 'durst', 30, 1, '10:25', 'Morning. Dave sagt, du bist teurer. Is that true?'],
  ['Uwe mit den Zwillingen', { haut: '#E8B88A', haar: '#5A3A22', hemd: '#3FC1B0' }, 'ruhe', 50, 2, '10:40', 'Eine Liege. Nur eine. Die Zwillinge sind im Wasserpark. Schnell!'],
  ['Die Yogalehrerin', { haut: '#D9A273', haar: '#2A1A12', hemd: '#9B6BDF' }, 'ruhe', 40, 1, '11:00', 'Ich brauche keinen Besitz. Aber eine Liege.'],
  ['Herr Krause vom Reisebus', { haut: '#F2C8A0', haar: '#999999', hemd: '#C8B070', hut: 'kappe' }, 'tuch', 25, 2, '11:20', 'Wir haben vier Stunden Aufenthalt. Ich will davon zwei liegen.'],
  ['Schwester Ingrid', { haut: '#F6D8C0', haar: '#EEEEEE', hemd: '#F2C94C', brille: true }, 'schatten', 55, 3, '11:45', 'Ist das hier das Geschäft, über das alle flüstern?'],
  ['Der Bräutigam von gestern', { haut: '#E8B88A', haar: '#2A1A12', hemd: '#FFFFFF', brille: true }, 'durst', 60, 1, '12:30', 'Leise bitte. Irgendwo hinlegen. Preis egal.'],
  ['Frau Doktor Albers', { haut: '#F2C8A0', haar: '#7A3B1E', hemd: '#D84634' }, 'creme', 45, 2, '13:15', 'Bekomme ich eine Quittung? Nein? Umso besser.'],
  ['Nachtschwärmer Timo', { haut: '#D9A273', haar: '#111111', hemd: '#1E1E24', brille: true }, 'ruhe', 35, 3, '14:00', 'Ist es noch früh? Es fühlt sich früh an.'],
];
export const laeuft = k => k.l.ereignisse.includes(V);
export const tuch = (k, i) => laeuft(k) && k.s.einmal[ABLAGE(i)] !== k.l.tag; // liegt auf seiner Liege noch unser Handtuch?
export const miete = (k, i) => { const m = P(k).miete.lage[i]; return m && m.bis > k.l.min ? m : null; };
const da = (k, i) => laeuft(k) && k.l.min >= zeit(i), zeit = i => +KUNDE[i][5].slice(0, 2) * 60 + +KUNDE[i][5].slice(3);
const leer = { bis: 0, sats: 0, ab: 0, wunsch: '', ok: 0, nein: 0 };
const alle = [...Array(KUNDEN).keys()];
export const stand = k => ({ frei: alle.filter(i => tuch(k, i) && !miete(k, i)), weg: alle.filter(i => !tuch(k, i) && !miete(k, i)), belegt: alle.filter(i => miete(k, i)), wartet: alle.filter(i => da(k, i) && !miete(k, i) && !((P(k).miete.lage[i]?.nein || 0) > k.l.min)), will: alle.filter(i => miete(k, i)?.wunsch && miete(k, i).ok === 0) });
export const grenze = (k, i) => KUNDE[i][3] + (k.l.min >= 720 && k.l.min < 900 ? 5 : 0) + ({ partner: 10, weg: 5, krieg: -5 }[P(k).dave.st] || 0);

export function vermiete(k, i, jeStunde) {
  const std = Math.min(KUNDE[i][4], (ZU - k.l.min) / 60), min = Math.floor(std * 60);
  P(k).miete.lage[i] = { ...leer, ab: Math.floor(k.l.min), bis: Math.floor(k.l.min) + min, sats: Math.round(jeStunde * std) };
  P(k).miete.n++;
  wirke({ loese: { [M(i)]: min }, zaehle: 'markt-vermietet' }, k);
}
const lehntAb = (k, i, min = 60) => { P(k).miete.lage[i] = { ...leer, nein: Math.floor(k.l.min) + min }; };
// Er steht auf und zahlt: zufrieden mit Trinkgeld, verärgert die Hälfte
function zahlt(k, i, anteil = 1) {
  const m = P(k).miete.lage[i], s = Math.round(m.sats * anteil * (m.ok < 0 ? 0.5 : m.ok >= 1 ? 1.15 : 1));
  P(k).miete.kasse += s; P(k).miete.lage[i] = { ...leer, ok: 1, nein: Math.floor(k.l.min) + 120 }; // ok ohne Miete: war heute schon da
  beende(k, [M(i)]);
  buche(k, `Liege ${i + 1}, ${KUNDE[i][0]}: ${s} in die Kasse`);
}
function schliesse(k, anteil, text) { for (const i of stand(k).belegt) zahlt(k, i, anteil); beende(k, [V, RABATT, ...alle.map(M)]); sag(k, text); }

// ---------- jede Urlaubsminute ----------
const RUNDEN = [690, 780, 870, 960]; // 11:30, 13:00, 14:30, 16:00: Der Poolboy räumt Handtücher ab, auf denen keiner liegt
const runde = min => RUNDEN.filter(r => r <= min).length;
export function minute(k) {
  const m = P(k).miete, min = Math.floor(k.l.min);
  for (const i of alle) {
    const x = m.lage[i]; if (!x?.bis) continue;
    if (min >= x.bis) zahlt(k, i);
    else if (!x.wunsch && x.ok === 0 && min >= x.ab + 12 + i % 4 * 4) { x.wunsch = KUNDE[i][2]; sag(k, `Liege ${i + 1} (${KUNDE[i][0]}) winkt.`); }
    else if (x.wunsch && x.ok === 0 && min >= x.ab + 65) { x.ok = -1; m.klagen++; heiz(k, 6); wirke({ zaehle: 'markt-beschwerde' }, k); sag(k, `Liege ${i + 1} beschwert sich laut. Es gibt nur die halbe Miete.`); if (m.klagen === 3) raeume(k, 9, 'Drei Beschwerden: Das Haus räumt alle freien Handtücher ab.'); }
  }
  if (!laeuft(k)) return;
  if (k.l.wetter.nass) return schliesse(k, 0.5, 'Regen. Alle rennen. Bezahlt wird die Hälfte, geworfen aus dem Laufen.');
  if (m.rund < runde(min)) { m.rund = runde(min); if (k.s.einmal['markt-poolboy'] !== k.l.tag && !P(k).razzia.pause) raeume(k, P(k).hitze > 40 ? 3 : 1, ''); }
}
export function raeume(k, n, text) {
  const l = stand(k).frei.slice(-n);
  for (const i of l) k.s.einmal[ABLAGE(i)] = k.l.tag;
  if (l.length) { wirke({ flag: { 'liegen-abgabe': `+${l.length}` } }, k); sag(k, text || `Der Poolboy hat ${l.length > 1 ? `${l.length} Handtücher` : 'ein Handtuch'} von deinen freien Liegen geräumt. Nachlegen geht an der Tafel.`); }
  return l.length;
}

// ---------- Gespräche ----------
const nimmAn = (i, je, ja, nein) => ({ wirkung: k => (je(k) <= grenze(k, i) ? vermiete(k, i, je(k)) : lehntAb(k, i, 25)), sagt: k => (miete(k, i) ? `${ja} ${KUNDE[i][0]} geht zu Liege ${i + 1}.` : nein) });
const erfuellt = (i, w = {}) => [{ wirkung: k => { const x = P(k).miete.lage[i]; if (x) x.ok = 1; } }, { wirkung: { laune: 2, zaehle: 'markt-wunsch', ...w } }];
const WUNSCH = {
  schatten: ['Die Sonne ist gewandert. Ich nicht. Ich hätte gern Schatten.', i => [
    { text: 'Sonnenschirm aufstellen', wenn: { hat: 'markt-sonnenschirm' }, zeige: 'immer', sperre: 'Am anderen Ufer, bei Daves Stand, steht einer unbenutzt. Der ginge.', sagt: 'Der Schirm steht. Er gehört dem Hotel, also bleibt er hier.', wirkung: erfuellt(i, { nimm: { 'markt-sonnenschirm': 1 } }) },
    { text: 'Den Schirm von nebenan drehen', chance: { kunst: 'bluff', basis: 0.55 }, gut: { sagt: 'Nebenan schläft einer. Er wird rot aufwachen.', wirkung: erfuellt(i, { tat: { was: 'Fremden Sonnenschirm gedreht', schwere: 5 } }) }, schlecht: { sagt: 'Nebenan war doch wach.', wirkung: { ruf: { englaender: -1 }, laune: -1 } } }]],
  ruhe: ['Da drüben singt jemand. Seit einer Stunde dasselbe Lied. Ich habe Ruhe gemietet.', i => [
    { text: 'Die Sänger um Ruhe bitten', dauert: 4, chance: { kunst: 'mitleid', basis: 0.5 }, gut: { sagt: 'Sie singen jetzt leise. Es ist ein Wiegenlied geworden.', wirkung: erfuellt(i) }, schlecht: { sagt: 'Sie haben dir eine Strophe gewidmet.', wirkung: { laune: 1 } } },
    { text: 'Ohrstöpsel verleihen', wenn: { hat: 'zimmer-ohrstoepsel' }, sagt: '„WAS HABEN SIE GESAGT?“ Zufrieden.', wirkung: erfuellt(i, { nimm: { 'zimmer-ohrstoepsel': 1 } }) },
    { text: '40 Sats für ein anderes Lied', kostet: { sats: 40 }, sagt: 'Sie singen jetzt drüben am ovalen Pool.', wirkung: erfuellt(i) }]],
  durst: ['Von hier bis zur Bar sind es dreißig Schritte. Ich habe nur zwanzig.', i => [
    { text: 'Ein Dosenbier hinstellen', wenn: { hat: 'dosenbier' }, sagt: 'Zisch. Mehr sagt er nicht.', wirkung: erfuellt(i, { nimm: { dosenbier: 1 } }) },
    { text: 'Selbst zur Bar laufen', dauert: 12, sagt: 'All-inclusive, einmal quer getragen. Christian nennt das Wertschöpfung.', wirkung: erfuellt(i) }]],
  creme: ['Mein Rücken brennt. Da komme ich nicht hin. Da kam ich noch nie hin.', i => [
    { text: 'Sonnencreme leihen', wenn: { hat: 'zimmer-sonnencreme' }, sagt: 'Die Tube kommt leer zurück.', wirkung: erfuellt(i, { nimm: { 'zimmer-sonnencreme': 1 } }) },
    { text: 'Einmal eincremen, mit Creme von nebenan', dauert: 8, sagt: 'Es wurde nicht gesprochen. So steht es auch im Kassenbuch.', wirkung: erfuellt(i, { laune: -2 }) }]],
  tuch: ['Das Handtuch hier ist feucht. Von wem, will ich nicht wissen.', i => [
    { text: 'Frisches Handtuch geben', wenn: { hat: 'handtuch' }, zeige: 'immer', sperre: 'Frische gibt es an der Handtuchausgabe hinter der Poolbar.', sagt: 'Trocken. Gefaltet. Er fühlt sich wie im Hotel.', wirkung: erfuellt(i, { nimm: { handtuch: 1 } }) },
    { text: 'Umdrehen', chance: { kunst: 'bluff', basis: 0.45 }, gut: { sagt: '„Ah, ein frisches.“', wirkung: erfuellt(i) }, schlecht: { sagt: '„Das ist dasselbe. Nur andersherum.“', wirkung: { laune: -1 } } }]],
};
const kunde = ([name, look, wunsch, , std, kommt, gruss], i) => ({ id: F(i), name, look, tags: ['gast', 'markt-kunde'],
  tag: [{ von: '05:30', weg: true },
    { von: '06:30', ort: POOL, platz: 'liege', reihe: 2, ...(i && { neben: F(0) }), wenn: { ereignis: V }, legt: { form: 'handtuch', farbe: '#F2C94C', bis: '18:00', name: `Verleih, Liege ${i + 1}`, rede: [{ sagt: `Ein gelbes Handtuch, darauf ein Zettel: „Liege ${i + 1}. Vermietet. Ab zehn Uhr. Fragen an die Tafel.“` }] } },
    { von: '06:31', weg: true },
    { von: kommt, schlange: 'markt-kundschaft', tut: 'wartet auf eine Liege', wenn: { ereignis: V } },
    { von: hhmm(zeit(i) + 1), schlange: 'markt-dave-schlange', tut: 'steht bei Dave an', wenn: { ereignis: RABATT } },
    { von: hhmm(zeit(i) + 2), ort: POOL, platz: 'liege', reihe: 2, tut: 'liegt auf deiner Liege', wenn: { ereignis: M(i) } },
    { von: '18:00', weg: true }],
  nah: [{ wenn: k => miete(k, i)?.wunsch && miete(k, i).ok === 0, r: 3, sagt: 'Hallo? Verleih?' }],
  rede: [
    { id: 'wunsch', wenn: k => miete(k, i)?.wunsch && miete(k, i).ok === 0, sagt: WUNSCH[wunsch][0], wahl: [...WUNSCH[wunsch][1](i),
      { text: 'Nachlass geben', sagt: '„Dreißig Prozent? Dann ist es mir egal.“', wirkung: k => { const x = P(k).miete.lage[i]; x.sats = Math.round(x.sats * 0.7); x.ok = 0.1; } }, { text: 'Später' }] },
    { id: 'liegt', wenn: k => !!miete(k, i), sagt: k => `${miete(k, i).ok < 0 ? 'Ich habe mich beschwert. Beim Schirmständer. Aber laut.' : miete(k, i).ok >= 1 ? 'Herrlich. Das erzähle ich weiter. Leise.' : 'Alles gut hier.'} Bis ${hhmm(miete(k, i).bis)}, dann zahle ich.` },
    { id: 'dave', wenn: { ereignis: RABATT }, sagt: 'Dave nimmt heute nur 15. Für eine Stunde wie deine. Und er hat Musik.', wahl: [
      { text: 'Bei mir 10', sagt: k => (miete(k, i) ? '„Zehn? Dann komme ich.“' : 'Er hört gar nicht mehr zu.'), wenn: k => tuch(k, i), wirkung: k => vermiete(k, i, 10) },
      { text: '„Unter Daves Liegen wohnt eine Möwe.“', wenn: k => tuch(k, i), chance: { kunst: 'bluff', basis: 0.45 }, gut: { sagt: '„Eine Möwe? Nein danke.“ Er kommt mit.', wirkung: k => vermiete(k, i, Math.min(P(k).miete.preis, grenze(k, i))) }, schlecht: { sagt: '„Ich mag Möwen.“', wirkung: k => { P(k).dave.w = Math.max(-10, P(k).dave.w - 1); lehntAb(k, i, 90); } } },
      { text: 'Lieber nicht' }] },
    { id: 'war-da', wenn: k => { const x = P(k).miete.lage[i]; return x?.ok === 1 && !x.bis && x.nein > k.l.min; }, sagt: k => `Schön war es. Erst einmal ins Wasser, dann essen. Ab ${hhmm(P(k).miete.lage[i].nein)} vielleicht noch einmal.` },
    { id: 'ueberlegt', wenn: k => (P(k).miete.lage[i]?.nein || 0) > k.l.min, sagt: k => `Ich überlege noch. Bis ${hhmm(P(k).miete.lage[i].nein)}.`, wahl: [
      { text: k => `Und für ${Math.max(10, P(k).miete.preis - 10)} je Stunde?`, wenn: k => tuch(k, i) && k.l.min < ZU - 40, ...nimmAn(i, k => Math.max(10, P(k).miete.preis - 10), '„Na also.“', '„Immer noch viel. Dave nimmt 25.“') }, { text: 'Später' }] },
    { id: 'kein-tuch', wenn: k => !tuch(k, i), sagt: `Liege ${i + 1} hat kein Handtuch. Ohne Handtuch ist es nur eine Liege. Die gibt es umsonst.`, wahl: [{ text: 'Handtuch von mir drauflegen', wenn: { hat: 'handtuch' }, zeige: 'immer', sperre: 'Handtücher gibt es an der Ausgabe hinter der Poolbar.', sagt: 'Jetzt ist es ein Geschäft. Frag ihn noch einmal.', wirkung: k => { nimm(k.s, 'handtuch', 1); delete k.s.einmal[ABLAGE(i)]; } }, { text: 'Später' }] },
    { id: 'wartet', sagt: k => `${gruss} ${std} ${std > 1 ? 'Stunden' : 'Stunde'}, was macht das?`, wahl: [
      { text: k => `${P(k).miete.preis} je Stunde, macht ${P(k).miete.preis * std}`, wenn: k => k.l.min < ZU - 40, zeige: 'immer', sperre: 'Kurz vor sechs lohnt es nicht mehr.', ...nimmAn(i, k => P(k).miete.preis, '„In Ordnung.“', '„Dafür bekomme ich bei Dave zwei. Ich überlege.“') },
      { text: k => `Erst mal ${grenze(k, i) + 15} verlangen`, wenn: k => k.l.min < ZU - 40, chance: { kunst: 'handeln', basis: 0.4 }, gut: { sagt: '„Das ist viel. Aber Sie schauen so überzeugt.“', wirkung: k => vermiete(k, i, grenze(k, i) + 15) }, schlecht: { sagt: '„Ich bin im Urlaub, nicht verrückt.“ Eine Stunde lang ist das sein letztes Wort.', wirkung: k => lehntAb(k, i) } },
      { text: 'Später' }] },
  ] });

const tuecher = k => Math.min(KUNDEN, hat(k.s, 'handtuch') + 10 * hat(k.s, 'markt-tuchberg'));
const kasse = k => { const m = P(k).miete, teil = P(k).dave.st === 'partner' ? Math.round(m.kasse * 0.3) : 0, s = m.kasse - teil; m.kasse = 0; if (teil) buche(k, `Dave bekommt ${teil} (30 Prozent)`); buche(k, 'Kasse vom Liegen-Verleih', s); if (s > 450 && ['neutral', 'krieg'].includes(P(k).dave.st)) { P(k).dave.siege++; sag(k, 'Mehr als Dave heute. Er hat es gesehen.'); } wirke({ laune: 4, zaehle: 'markt-kasse', tagebuch: `Liegen-Verleih: ${s} Sats an einem Tag.` }, k); };
const punkt = { id: 'markt-tafel', at: tafelAt, name: 'Tafel am Pool', bild: 'ibiza-welt/markt/tafel', rede: [
  { id: 'offen', wenn: { ereignis: V }, sagt: k => { const s = stand(k); return `Verleih geöffnet, ${P(k).miete.preis} Sats je Stunde. Vermietet: ${s.belegt.length}, frei: ${s.frei.length}, ohne Handtuch: ${s.weg.length}. ${k.l.min < 600 ? 'Ab zehn stehen die ersten hier.' : `${s.wartet.length} ${s.wartet.length === 1 ? 'Kunde wartet' : 'Kunden warten'}.`} ${s.will.length ? `Es winkt: Liege ${s.will.map(i => i + 1).join(', ')}. ` : ''}Kasse: ${P(k).miete.kasse}.`; }, wahl: [
    ...[20, 30, 45].map(n => ({ text: `Preis: ${n} je Stunde`, wenn: k => P(k).miete.preis !== n, wirkung: k => { P(k).miete.preis = n; }, weiter: 'offen' })),
    { text: 'Handtuch nachlegen', wenn: k => stand(k).weg.length > 0 && hat(k.s, 'handtuch') > 0, wirkung: k => { nimm(k.s, 'handtuch', 1); delete k.s.einmal[ABLAGE(stand(k).weg[0])]; }, weiter: 'offen' },
    { text: 'Tafel umdrehen (gerade kein Verleih)', wenn: k => !P(k).razzia.pause && P(k).razzia.warn === 1, sagt: 'Auf der Rückseite steht: „Familientreffen“. Wer jetzt kontrolliert, findet nur Verwandte.', wirkung: k => { P(k).razzia.pause = 1; } },
    { text: 'Für heute schließen', wenn: k => k.l.min >= 660, sagt: 'Alle stehen auf. Bezahlt wird die Hälfte der Zeit.', wirkung: k => schliesse(k, 0.5, 'Verleih geschlossen. Die Kasse steht hier.') },
    { text: 'Später' }] },
  { id: 'kasse', wenn: k => P(k).miete.kasse > 0, sagt: k => `Feierabend. In der Dose klappern ${P(k).miete.kasse} Sats aus ${P(k).miete.n} Vermietungen.${P(k).dave.st === 'partner' ? ' Dave bekommt 30 Prozent. Er steht schon daneben.' : ''}`, wahl: [{ text: 'Kasse machen', sagt: 'Gezählt. Zweimal, weil es so schön war.', wirkung: kasse }, { text: 'Später' }] },
  { id: 'zu', sagt: k => `Eine leere Tafel. „Liegen je Stunde“ ließe sich gut daraufschreiben. ${k.l.wetter.nass ? 'Bei Regen mietet keiner.' : k.l.min >= 900 ? 'Für heute ist es zu spät, die Leute liegen schon. Morgen vor zehn.' : `Handtücher auf zehn Liegen, ab zehn Uhr wird vermietet. Du hast Handtücher für ${tuecher(k)} ${tuecher(k) === 1 ? 'Liege' : 'Liegen'}.`}`, wahl: [
    { text: 'Handtücher auslegen', wenn: k => tuecher(k) > 0 && k.l.min < 900 && !k.l.wetter.nass, zeige: 'immer', sperre: 'Dafür braucht es Handtücher, trockenes Wetter und eine Uhrzeit vor 15 Uhr. Neben der Handtuchausgabe hinter der Poolbar liegt ein ganzer Berg.', tun: { aktivitaet: 'markt-auslegen' } },
    { text: 'Später' }] }] };
const auslegen = { id: 'markt-auslegen', form: 'dauer', name: 'Handtücher auslegen', text: 'Gerade, glatt, mit Zettel. Hildegard hätte das in vier Minuten geschafft. Vor dem Frühstück.', min: 20, sek: 7, ort: POOL, sperre: 'Ohne Handtücher wird das nichts.', wenn: k => tuecher(k) > 0,
  ende: [KASSENBUCH, { wirkung: k => { const n = tuecher(k); if (hat(k.s, 'markt-tuchberg')) nimm(k.s, 'markt-tuchberg', 1); else nimm(k.s, 'handtuch', hat(k.s, 'handtuch')); for (const i of alle) if (i < n) delete k.s.einmal[ABLAGE(i)]; else k.s.einmal[ABLAGE(i)] = k.l.tag;
    P(k).miete = { ...P(k).miete, lage: {}, n: 0, klagen: 0, rund: runde(k.l.min) }; wirke({ loese: { [V]: Math.max(1, ZU - Math.floor(k.l.min)) }, tat: { was: `${n} Liegen für den Verleih reserviert`, schwere: 5 }, zaehle: 'markt-verleih', tagebuch: `${n} Liegen am Pool reserviert. Geschäftlich.` }, k); sag(k, k.l.min < 600 ? 'Ab zehn stehen die ersten Kunden an der Tafel.' : 'Die ersten Kunden kommen zur Tafel.'); } }] };
const poolboy = { tags: ['poolboy'], wahl: [{ text: 'Die gelben Handtücher bleiben liegen (80 Sats)', wenn: { ereignis: V, einmal: 'markt-poolboy' }, kostet: { sats: 80 }, sagt: '„Gelb? Ich sehe kein Gelb. Ich bin heute farbenblind.“', wirkung: { einmal: 'markt-poolboy', zaehle: 'trinkgeld', ruf: { personal: 1 } } }] };

export const neuerTag = k => { for (const i of alle) if (P(k).miete.lage[i]?.bis) zahlt(k, i); P(k).miete = { ...P(k).miete, lage: {}, n: 0, klagen: 0, rund: 0 }; }; // wer über Nacht noch „lag“, hat bezahlt

export default {
  figuren: KUNDE.map(kunde), punkte: [punkt], aktivitaeten: [auslegen], anhang: [poolboy],
  schlangen: [{ id: 'markt-kundschaft', name: 'Kundschaft', kopf: { karte: 'out', at: [37, 100] }, richtung: [0, 1], laenge: 10, takt: 9999 }, { id: 'markt-dave-schlange', name: 'Schlange bei Dave', kopf: { karte: 'out', at: [65, 103] }, richtung: [-1, 0], laenge: 10, takt: 9999 }],
  ereignisse: [{ id: V, name: 'Liegen-Verleih', text: 'Auf der Tafel am Pool steht jetzt: „Liegen je Stunde“.', chance: 0, dauer: 600 }, ...alle.map(i => ({ id: M(i), name: `Liege ${i + 1} vermietet`, text: `Liege ${i + 1} ist vermietet: ${KUNDE[i][0]}.`, chance: 0, dauer: 120 }))],
};
export const mieten = k => stand(k).belegt.map(i => `Liege ${i + 1} bis ${hhmm(miete(k, i).bis)} (${miete(k, i).sats}${miete(k, i).wunsch && miete(k, i).ok === 0 ? ', winkt' : ''})`);
