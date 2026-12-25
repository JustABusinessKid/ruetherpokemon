// Ibiza-Welt, Paket „strand“, Punkt 17 (zweiter Teil): Wassersport. Tretboot und Kajak mieten (Pfand, Zeit, Handeln), fahren, Orte, die man
// nur vom Wasser erreicht, zu spät zurück, kentern, abgeschleppt werden, Sonnenbrand auf dem Wasser; dazu die eigene Luftmatratze.
// Der Mietvertrag steht in Merkern: strand-boot (tretboot | kajak), strand-boot-bis (Urlaubsminute, jetzt()), strand-boot-pfand
// (sats | karte | uhr). Ein verlorenes Boot steht in strand-boot-weg, bis es mit dem Verleiher geklärt ist.
import { wirke, jeder } from '../kern.js';
import { BILD, DRAUSSEN, DRINNEN, jetzt } from './hilfe.js';

const LOG = 'strand-logbuch', PEPE = 'strand-verleiher', BOOTE = ['strand-tretboot', 'strand-kajak'], AN_BORD = { fahrzeug: [...BOOTE, 'strand-luftmatratze'] };
const DAUER = 60, KULANZ = 5, ABSCHLEPPEN = 45; // Urlaubsminuten: Mietzeit, Verspätung ohne Folgen, danach kommt das Motorboot
const boot = k => k.s.flags['strand-boot'] || null, rest = k => (k.s.flags['strand-boot-bis'] || 0) - jetzt(k);
const vertragEnde = k => { for (const f of ['strand-boot', 'strand-boot-bis', 'strand-boot-pfand', 'strand-boot-ruf']) delete k.s.flags[f]; };
const bootHeim = k => { for (const id of BOOTE) delete k.s.fzg[id]; }; // das Boot steht wieder an der Station
const pfandZurueck = k => { const p = k.s.flags['strand-boot-pfand']; wirke(p === 'karte' ? { gib: { zimmerkarte: 1 } } : p === 'uhr' ? { gib: { 'strand-uhr': 1 } } : p === 'sats' ? { sats: 200 } : {}, k); };
const miete = (art, pfand) => [{ wirkung: { flag: { 'strand-boot': art, 'strand-boot-pfand': pfand }, zaehle: 'strand-miete', merke: { gemietet: '+1' }, laune: 3, tagebuch: `${art === 'kajak' ? 'Kajak' : 'Tretboot'} gemietet. Eine Stunde, sagt Pepe. Er hat eine Pfeife.` } }, { wirkung: k => { k.s.flags['strand-boot-bis'] = jetzt(k) + DAUER; } }];

// Zurück an der Station: pünktlich gibt es das Pfand, zu spät einen Vortrag, viel zu spät nichts
export function rueckgabe(k) {
  if (!boot(k)) return;
  const spaet = -rest(k);
  k.f = { id: PEPE };
  if (spaet <= KULANZ) { pfandZurueck(k); wirke({ merke: { puenktlich: '+1' }, zaehle: 'strand-zurueck', laune: 2, sagt: 'Pünktlich zurück. Pepe schaut auf die Uhr, dann auf dich, dann noch mal auf die Uhr. Pfand zurück.', tagebuch: 'Das Boot pünktlich zurückgebracht.' }, k); }
  else { pfandZurueck(k); wirke({ sats: -120, ruf: { personal: -1 }, merke: { spaet: '+1' }, zaehle: ['strand-zurueck', 'strand-zu-spaet'], sagt: `${Math.round(spaet)} Minuten zu spät. Pepe pfeift, obwohl du schon neben ihm stehst. 120 Sats.`, tagebuch: 'Mit dem Boot zu spät zurückgekommen.' }, k); }
  vertragEnde(k);
}
// Kentern: Die Gruppe wird an den Strand gespült, das Boot treibt draußen, manches ist weg
const KENTERN = { versetze: { karte: 'out', at: [118, 189] }, laune: -8, pegel: -12, zaehle: 'strand-gekentert', sammle: { [LOG]: 'strand-l-gekentert' }, effekt: { art: 'spritzt', gruppe: true, n: 24 }, ton: 'wave', tagebuch: 'Gekentert. Das Meer war dagegen.' };
export function kentere(k, sagt) {
  wirke({ ...KENTERN, nass: 100, sagt }, k);
  if (boot(k)) { k.s.flags['strand-boot-weg'] = boot(k); }
  jeder(k, (wer, k) => { const kopf = k.s.an.kopf; if (kopf && k.rng() < 0.5) wirke({ nimm: kopf, tagebuch: 'Der Hut schwimmt noch. Richtung Formentera.' }, k); });
  if (k.s.tasche.zimmerkarte && k.rng() < 0.3) wirke({ nimm: 'zimmerkarte', sagt: 'Die Zimmerkarte ist weg. Sie öffnet jetzt eine Muschel.', tagebuch: 'Beim Kentern die Zimmerkarte verloren.' }, k);
}
function abschleppen(k) {
  const drin = BOOTE.includes(k.s.in);
  wirke({ zaehle: 'strand-abgeschleppt', ruf: { personal: -2 }, laune: -4, merkeBei: { [PEPE]: { geschleppt: '+1' } }, ...(drin && { versetze: { karte: 'out', at: [98, 188] }, ton: 'pfeifen' }),
    sagt: drin ? 'Ein Motorboot nimmt euch an die Leine. Der ganze Strand schaut zu. Pepe behält das Pfand.' : 'Pepe hat das Boot selbst geholt. Mit dem Schlauchboot. Das Pfand behält er.', tagebuch: 'Das Boot nicht zurückgebracht. Pepe hat es geholt, das Pfand auch.' }, k);
  vertragEnde(k); k.s.flags['strand-boot-heim'] = 1; // erst eine Minute später zurückstellen: Beim Aussteigen merkt sich der Rahmen noch die Stelle im Wasser
}
// Die Luftmatratze geht dahin, wohin der Wind weht: den Strand entlang, zurück an Land oder hinaus zum Retter
function treibe(k, W) {
  const weit = { zaehle: 'strand-abgetrieben', nass: 60, laune: -3, sammle: { [LOG]: 'strand-l-abgetrieben' }, ...(k.rng() < 0.4 && { nimm: 'strand-matratze' }) }, zu = (at, x) => wirke({ versetze: { karte: 'out', at }, ...x }, k);
  if (W.x > 0.3) zu([184, 189], { ...weit, sagt: 'Kurz eingenickt. Als du aufwachst, ist es ein anderer Strand.', tagebuch: 'Mit der Luftmatratze abgetrieben. Bis zum Nassau, schlafend.' });
  else if (W.x < -0.3) zu([20, 201], { ...weit, sagt: 'Kurz eingenickt. Als du aufwachst, ist der Strand zu Ende.', tagebuch: 'Mit der Luftmatratze abgetrieben. Bis ans westliche Ende vom Palace-Strand, schlafend.' });
  else if (W.y < 0) zu([57, 194], { nass: 20, laune: 1, sagt: 'Der Wind legt dich wieder am Strand ab. Wie eine Fundsache.' });
  else zu([125, 184], { ...weit, ruf: { personal: -1 }, merkeBei: { 'strand-retter': { gerettet: '+1' } }, ton: 'pfeifen', sagt: 'Eingenickt, Richtung Formentera. Der Retter holt dich mit einer Hand. In der anderen ein Brötchen.', tagebuch: 'Mit der Luftmatratze hinausgetrieben. Der Retter war schneller als Formentera.' });
}
function minute(k) {
  const s = k.s, W = k.l.wind;
  if (s.flags['strand-boot-heim'] && !BOOTE.includes(s.in)) { delete s.flags['strand-boot-heim']; bootHeim(k); }
  if (s.flags['strand-boot-weg'] && !s.in && boot(k)) vertragEnde(k); // nach dem Kentern gilt der Vertrag nicht mehr, nur noch die Rechnung
  if (boot(k)) {
    const r = rest(k);
    if (r <= 10 && !s.flags['strand-boot-ruf']) { s.flags['strand-boot-ruf'] = 1; wirke({ ton: 'pfeifen', sagt: 'Vom Strand pfeift es. Pepe zeigt auf sein Handgelenk. Noch zehn Minuten.' }, k); }
    else if (r < -KULANZ && s.flags['strand-boot-ruf'] === 1) { s.flags['strand-boot-ruf'] = 2; wirke({ ton: 'pfeifen', laune: -2, sagt: 'Pepe pfeift jetzt mit beiden Fingern. Die Zeit ist um.' }, k); }
    if (r < -ABSCHLEPPEN) return abschleppen(k);
  }
  if (!s.in) return;
  if (BOOTE.includes(s.in) && !k.l.wetter.schoen && !k.l.wetter.nachflut) { // Wetter schlägt um: raus aus dem Wasser
    if (s.einmal['strand-gewitter'] !== k.l.tag) wirke({ einmal: 'strand-gewitter', sagt: 'Der Himmel wird schwarz. Ans Ufer. Sofort.', laune: -3 }, k);
    else if (k.rng() < 0.12) kentere(k, 'Eine Welle, ein Schlag, kein Boot mehr unter dir.');
  } else if (BOOTE.includes(s.in) && W.st > 2) { // Sturm: Wer nicht umdreht, dreht um
    if (s.einmal['strand-boe'] !== k.l.tag) wirke({ einmal: 'strand-boe', sagt: 'Am Turm geht die rote Flagge hoch. Sturm. Ans Ufer.', laune: -3 }, k);
    else if (k.rng() < 0.1) kentere(k, `Eine Bö aus ${W.aus}. Das Boot liegt auf dir statt du in ihm.`);
  } else if (BOOTE.includes(s.in) && W.st > 1 && k.rng() < (s.in === 'strand-kajak' ? 0.006 : 0.002)) kentere(k, 'Eine Bö von der Seite. Das Boot legt sich hin. Du auch.'); // je Minute: in einer Mietstunde kippt jedes dritte Kajak, jedes neunte Tretboot
  else if (s.in === 'strand-luftmatratze' && k.rng() < [0, 0.04, 0.12, 0.3][W.st]) treibe(k, W); // bei Windstille bleibt sie liegen

}

const zeitText = k => { const r = rest(k); return r > 0 ? `Noch ${Math.max(1, Math.round(r))} Minuten auf der Uhr. Die läuft auch, wenn du hier stehst und redest.` : `Die Zeit ist seit ${Math.max(1, Math.round(-r))} Minuten um. Wo ist mein Boot?`; };
const PREIS = { tretboot: 200, kajak: 150 }, KAPITAEN = { traegt: 'strand-muetze' };
const vertrag = art => ({ id: `pfand-${art}`, nur: true, sagt: k => `${k.l.wind.st > 1 ? `Der Wind kommt aus ${k.l.wind.aus}. ${art === 'kajak' ? 'Das Kajak kippt heute gern.' : 'Das Tretboot kippt selten. Selten.'} ` : ''}Und das Pfand? Sats, Zimmerkarte, etwas, das weh tut.`, wahl: [
  { text: `200 Sats Pfand (zusammen ${PREIS[art] + 200} Sats)`, kostet: { sats: PREIS[art] + 200 }, pleite: 'So viel hast du nicht dabei.', sagt: 'Eine Stunde. Wenn ich pfeife, sind es noch zehn Minuten. Das Boot liegt da vorn.', wirkung: miete(art, 'sats') },
  { text: `Zimmerkarte als Pfand (${PREIS[art]} Sats)`, kostet: { sats: PREIS[art], zimmerkarte: 1 }, zeige: 'immer', pleite: 'Dafür brauchst du die Zimmerkarte und die Miete.', sagt: 'Zimmerkarte, gut. Wer zu spät kommt, schläft im Boot. Kleiner Scherz. Mittlerer.', wirkung: miete(art, 'karte') },
  { text: `Taucheruhr als Pfand (${PREIS[art]} Sats)`, wenn: { hat: 'strand-uhr' }, kostet: { sats: PREIS[art], 'strand-uhr': 1 }, sagt: 'Schöne Uhr. Zehn nach zwei. Gut, dann bis zehn nach drei.', wirkung: [...miete(art, 'uhr'), { wirkung: { merke: { uhr: 1 } } }] },
  { text: 'Kein Pfand, ich bin Kapitän.', wenn: KAPITAEN, kostet: { sats: PREIS[art] }, sagt: 'Käpt’n! Verzeihung, die Mütze. Natürlich ohne Pfand.', wirkung: miete(art, 'ohne') },
  { text: 'Doch nicht.' }] });

const figuren = [{ id: PEPE, name: 'Pepe', bild: BILD('verleiher'), zeigName: true, tags: ['personal'],
  tag: [{ von: '05:30', weg: true }, { von: '09:00', ort: 'wassersport', platz: 'boot', was: 'kajak', wenn: DRAUSSEN, tut: 'bewacht die Boote' }, { von: '09:00', ort: 'haus-beachouse', tut: 'wartet auf besseres Wetter' }, { von: '19:00', weg: true }],
  nah: [{ wenn: { flag: 'strand-boot-weg' }, r: 6, kommt: true, sagt: 'Du! Wo ist mein Boot?', einmal: 'tag' }, { wenn: KAPITAEN, r: 4, sagt: 'Käpt’n am Strand!', einmal: 'tag' }, { wenn: { zustand: ['betrunken', 'voll'] }, r: 4, sagt: 'Du fährst heute nichts. Nicht mal Rolltreppe.', einmal: 'tag' }, { r: 3, sagt: ['Boot?', 'Meer ist heute auf.'], einmal: 'besuch' }],
  plausch: [['Wie viele Boote sind draußen?', 'Zwei. Und eins, das ich nicht vermietet habe.'], { wenn: DRINNEN, zeilen: ['Das wird heute nichts mehr.', 'Das Meer hat Ruhetag.'] }],
  rede: [
    { wenn: { flag: 'strand-boot-weg' }, sagt: 'Mein Boot treibt da draußen. Kiel oben. Ich habe es gesehen, die Möwen haben es gesehen, der Strand hat geklatscht.', wahl: [
      { text: 'Bergung bezahlen (250 Sats)', kostet: { sats: 250 }, pleite: 'Dafür reicht es nicht. Dann schwimmst du.', sagt: 'Danke. Ich fahre gleich raus. Mit dem anderen Boot. Dem, das ich dir nicht gebe.', wirkung: [{ wirkung: { flagWeg: 'strand-boot-weg', merke: { gekentert: '+1' } } }, { wirkung: bootHeim }] },
      { text: 'Hinschwimmen und zurückschieben', chance: { basis: 0.5, zustand: { erholt: 0.25, betrunken: -0.3, voll: -0.4, pappsatt: -0.2, sonnenbrand: -0.1 } }, gut: { sagt: 'Eine halbe Stunde schieben. Pepe ist gerührt. Er zeigt es, indem er nichts sagt.', wirkung: [{ wirkung: { dauert: 30, flagWeg: 'strand-boot-weg', nass: 90, erholung: -15, laune: 4, ruf: { personal: 2 }, merke: { geborgen: '+1' }, zaehle: 'strand-geborgen', tagebuch: 'Das gekenterte Boot eigenhändig zurückgeschoben.' } }, { wirkung: bootHeim }] },
        schlecht: { sagt: 'Auf halber Strecke überholt dich das Boot. In die andere Richtung.', wirkung: { dauert: 15, nass: 90, erholung: -15, laune: -4 } } },
      { text: 'Welches Boot?', chance: { kunst: 'bluff', basis: 0.15, zustand: { 'strand-motiviert': 0.2 }, traegt: { sonnenbrille: 0.15 } }, gut: { sagt: 'Hm. War vielleicht der andere mit dem Gesicht.', wirkung: [{ wirkung: { flagWeg: 'strand-boot-weg', laune: 3 } }, { wirkung: bootHeim }] }, schlecht: { sagt: 'Das, aus dem du gefallen bist. Du tropfst noch.', wirkung: { ruf: { personal: -2 } } } }] },
    { wenn: { flag: 'strand-boot' }, sagt: zeitText, wahl: [
      { text: 'Eine halbe Stunde länger (100 Sats)', wenn: k => rest(k) > -KULANZ, kostet: { sats: 100 }, pleite: 'Zeit ist Geld. Du hast keins.', sagt: 'Halbe Stunde. Aber nicht bis Formentera.', wirkung: k => { k.s.flags['strand-boot-bis'] += 30; delete k.s.flags['strand-boot-ruf']; } },
      { text: 'Ich gebe es zurück.', wenn: k => BOOTE.some(b => k.s.fzg[b]?.tag === k.l.tag && k.s.fzg[b].karte === 'out' && Math.hypot(k.s.fzg[b].x - 99, k.s.fzg[b].y - 190) > 5), sagt: 'Und wo ist es? Ich sehe dich. Ich sehe kein Boot.', wirkung: { laune: -1 } },
      { text: 'Doch keine Lust.', wenn: k => !BOOTE.some(b => k.s.fzg[b]?.tag === k.l.tag), sagt: 'Pfand zurück, Miete bleibt. Das Meer hat sich auf dich gefreut.', wirkung: k => { pfandZurueck(k); vertragEnde(k); } }, { text: 'Bin schon weg.' }] },
    { wenn: { eins: [DRINNEN, { wind: 3 }] }, sagt: k => `${k.l.wetter.schoen ? 'Rote Flagge. Solange die hängt,' : 'Bei dem Wetter'} bleibt alles an Land. Ich auch. Du auch.`, wahl: [{ text: 'Schade.' }] },
    { wenn: { zustand: 'voll' }, sagt: 'Dir gebe ich ein Glas Wasser. Mehr Wasser kriegst du heute nicht.', wahl: [{ text: 'Wasser nehmen', dauert: 3, wirkung: { pegel: -10, laune: 1 } }] },
    { wenn: { merk: { uhr: 1 } }, sagt: 'Die Uhr von neulich. Zehn nach zwei. Ich hab gewartet, dass sie weitergeht. Den ganzen Abend. Ich hatte ein Date.', wirkung: { merke: { uhr: 2 }, ruf: { personal: -2 } }, wahl: [{ text: 'Dosenbier als Entschädigung', kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Du hast kein Dosenbier.', sagt: 'Kalt ist es auch nicht. Passt zur Uhr.', wirkung: { ruf: { personal: 3 } } }, { text: 'Zweimal am Tag geht sie richtig.', sagt: 'Hm. Das stimmt. Leider.', wirkung: { laune: 3 } }] },
    { sagt: k => ((k.s.merk[PEPE]?.gekentert || 0) + (k.s.merk[PEPE]?.geborgen || 0) > 0 ? 'Der Mann, der mein Boot umgedreht hat. Heute wieder richtig herum?' : (k.s.merk[PEPE]?.spaet || 0) + (k.s.merk[PEPE]?.geschleppt || 0) > 0 ? 'Du schon wieder. Heute mit Uhr?' : (k.s.merk[PEPE]?.puenktlich || 0) > 1 ? 'Der Pünktliche! Du bist der Einzige. Ich erzähle zu Hause von dir.' : 'Tretboot oder Kajak? Eine Stunde. Das Tretboot ist langsam und treu. Das Kajak ist schnell und beleidigt.'), wahl: [
      { text: 'Tretboot (200 Sats die Stunde)', weiter: 'pfand-tretboot' }, { text: 'Kajak (150 Sats die Stunde)', wenn: { ohne: 'betrunken' }, zeige: 'immer', sperre: 'Betrunken im Kajak: Das hatte er letzte Woche.', weiter: 'pfand-kajak' },
      { text: 'Was gibt es da draußen?', sagt: 'Eine Badeinsel mit einem Engländer, der sie gekauft haben will. Eine Boje mit Glocke, die man nicht läuten soll. Morgens einen Fischer. Ein Riff. Eine Sandbank weit im Osten. Und manchmal Post.', wirkung: { merke: { gefragt: 1 } } },
      { text: 'Schönen Tag.' }] },
    vertrag('tretboot'), vertrag('kajak')] }];

// ---------- Orte auf dem Wasser: zu sehen vom Strand, antippbar nur vom Boot (oder von der Luftmatratze) ----------
const draussen = (id, name, at, bild, rede, wenn = {}, extra = {}) => [
  { id: `strand-see-${id}`, karte: 'out', at, name, bild: BILD(bild), ohneZeichen: true, wenn: [AN_BORD, wenn], rede, ...extra },
  ...(extra.wechselt ? [] : [{ id: `strand-fern-${id}`, karte: 'out', at, passiv: true, bild: BILD(bild), wenn: [{ fahrzeug: false }, wenn] }])];
const L = id => ({ sammle: { [LOG]: `strand-l-${id}` } });
const POST = ['„Liege 12, Reihe 1, war immer meine. Bitte ausrichten.“', '„Hilfe, ich sitze auf einer Insel fest. Es gibt Buffet.“', '„Wer das liest, schuldet mir ein Dosenbier.“ Die Nummer ist verlaufen.', '„Mutter, uns geht es gut. Schick Sonnencreme.“ Abgestempelt 1987.', '„Woche 47 abzugeben. Günstig. Sehr günstig. Bitte.“'];
const punkte = [
  ...draussen('insel', 'Badeinsel', [78, 206], 'insel', [
    { wenn: { merk: { koenig: 2 } }, sagt: 'Auf der Insel liegt ein Schild: „Gavin ist duschen. Stellvertreter: du.“', wahl: [{ text: 'Regieren (hinlegen)', tun: { aktivitaet: 'strand-inselliegen' } }, { text: 'Weiterfahren' }] },
    { wenn: { merk: { koenig: 1 } }, sagt: 'Gavin hebt die Dose. „Mein Botschafter! Der Steg ist frei. Beide Bretter.“', wahl: [{ text: 'Anlegen und hinlegen', tun: { aktivitaet: 'strand-inselliegen' } }, { text: 'Noch ein Dosenbier dalassen', kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Du hast kein Dosenbier.', sagt: '„Hiermit ernenne ich dich zum Vizekönig.“ Er schläft ein, bevor er fertig ist.', wirkung: { merke: { koenig: 2 }, ruf: { englaender: 3 } } }, { text: 'Weiterfahren' }] },
    { sagt: 'Eine Badeinsel, vier mal drei Meter. Darauf ein Engländer mit Krone aus Kronkorken. „Halt! Das ist jetzt England. Visum?“', wahl: [
      { text: 'Ein Dosenbier als Visum', kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Du hast kein Dosenbier.', sagt: '„Willkommen im Königreich. Ich bin Gavin der Erste. Die Handtücher sind Staatsgebiet.“', wirkung: { merke: { koenig: 1 }, ruf: { englaender: 3 }, ...L('insel'), tagebuch: 'Auf der Badeinsel eingereist. Visum: ein Dosenbier.' } },
      { text: 'Die Insel entern', dauert: 5, chance: { basis: 0.35, zustand: { betrunken: 0.15, erholt: 0.1, voll: -0.3 }, ruf: { englaender: 0.02 } }, gut: { sagt: 'Kurzer Krieg, keine Verluste, eine nasse Krone. Er bittet um Asyl auf dem eigenen Handtuch.', wirkung: { merke: { koenig: 1 }, laune: 10, nass: 30, ruf: { englaender: -2 }, ...L('insel'), effekt: { art: 'spritzt', n: 20 }, tagebuch: 'Eine Badeinsel erobert. Gavin der Erste hat kapituliert.' } },
        schlecht: { sagt: '„Rule the waves“, singt er und tritt gegen den Bug.', wirkung: k => kentere(k, 'Das Königreich hat sich verteidigt. Du schwimmst.') } },
      { text: 'Weiterfahren' }] }]),
  ...draussen('boje', 'Boje mit Glocke', [112, 210], 'boje', [
    { wenn: { heute: { 'strand-boje': 2 } }, sagt: 'Am Turm steht der Retter schon mit dem Fernglas. Er zeigt auf dich. Dann auf seinen Mund: Nein.', wahl: [{ text: 'Trotzdem läuten', sagt: 'Bimm. Ein Megafon antwortet. Man versteht nur deinen Farbton.', wirkung: { zaehle: 'strand-boje', ton: 'bells', ruf: { personal: -3 }, laune: 3, merkeBei: { 'strand-retter': { glocke: '+1' } }, tagebuch: 'Dreimal an der Boje geläutet. Der Retter kennt jetzt mein Gesicht.' } }, { text: 'Hände weg' }] },
    { sagt: 'Die Boje markiert, wo das Hotel aufhört und das Meer anfängt. Daran hängt eine Glocke. Daneben ein Schild: „Nur im Notfall“.', wahl: [
      { text: 'Läuten', sagt: 'Bimm. Am Strand setzen sich vierzig Leute auf. Zwei stellen sich ans Buffet.', wirkung: { zaehle: 'strand-boje', ton: 'bells', laune: 5, ...L('boje'), effekt: { art: 'ruft', text: 'Bimm!' } } }, { text: 'Einmal drum herum', dauert: 5, sagt: 'Die Außengrenze umrundet. Es fühlt sich an wie Freiheit mit Rückgabezeit.', wirkung: { erholung: 5, ...L('boje') } }] }]),
  ...draussen('fischer', 'Fischerboot', [150, 206], 'fischer', [
    { wenn: { nicht: { einmal: 'strand-fischer' } }, sagt: 'Der Fischer winkt ab. Heute beißen nur noch Touristen.', wahl: [{ text: 'Petri Heil.' }] },
    { sagt: 'Ein Fischer in einem Boot, das älter ist als das Hotel. „Früher war hier Fisch. Dann kam das Buffet. Jetzt ist der Fisch am Buffet.“', wahl: [
      { text: 'Dosenbier gegen Fisch', kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Du hast kein Dosenbier.', sagt: 'Ein Tausch wie vor hundert Jahren. Der Fisch schaut dich an. Er wirkt enttäuscht.', wirkung: { einmal: 'strand-fischer', gib: { 'strand-fisch': 1 }, ...L('fischer'), tagebuch: 'Beim Fischer ein Dosenbier gegen einen Fisch getauscht.' } },
      { text: 'Mitangeln', dauert: 20, chance: { basis: 0.35, zustand: { erholt: 0.2, verkatert: -0.2, betrunken: -0.1 } }, gut: { sagt: 'Es zuckt. Du ziehst. Er auch. Gemeinsam habt ihr einen Fisch und eine Badelatsche.', wirkung: { einmal: 'strand-fischer', gib: { 'strand-fisch': 1 }, laune: 8, ...L('fischer') } }, schlecht: { sagt: 'Nach einer halben Stunde hast du nichts gefangen und viel geschwiegen. Er nennt das einen guten Tag.', wirkung: { einmal: 'strand-fischer', erholung: 14, ...L('fischer') } } },
      { text: 'Weiterfahren' }] }], { zeit: ['05:30', '12:30'], ...DRAUSSEN }),
  ...draussen('riff', 'Riff', [40, 212], 'riff', [{ sagt: 'Unter dem Boot wird es bunt. Ein Riff, sagt Pepe. Ein versunkener Liegenstapel, sagt der Anker.', wahl: [{ text: 'Reinspringen', tun: { aktivitaet: 'strand-riff' } }, { text: 'Trocken bleiben', wirkung: { erholung: 2 } }] }], DRAUSSEN),
  ...draussen('sandbank', 'Sandbank', [205, 207], 'burg-1', [
    { wenn: { nicht: { einmal: 'strand-sandbank' } }, sagt: 'Die Sandbank ist leer. Du hast sie heute schon geplündert.', wahl: [{ text: 'Weiter' }] },
    { sagt: 'Weit im Osten, wo kein Handtuch mehr liegt: eine Sandbank. Niemand da. Kein Buffet, keine Animation, keine Reihe eins.', wahl: [
      { text: 'Muscheln sammeln', dauert: 10, sagt: 'Vier Stück. Hier ist noch nie jemand mit einem Eimer gewesen.', wirkung: { einmal: 'strand-sandbank', gib: { 'strand-muschel': 4 }, laune: 4, ...L('sandbank') } }, { text: 'Einfach treiben lassen', dauert: 20, sagt: 'Es ist still. Wirklich still. Du hörst dein eigenes Bändchen.', wirkung: { einmal: 'strand-sandbank', erholung: 22, sonne: 10, laune: 6, ...L('sandbank'), tagebuch: 'An der Sandbank war niemand. Das war das Beste daran.' } }] }]),
  ...draussen('kueste', 'Ganz weit draußen', [100, 219], 'horizont', [{ sagt: 'Von hier passt das ganze Resort zwischen Daumen und Zeigefinger. Man hört noch den Animateur. Aber leise.', wahl: [
    { text: 'Aufs Hotel zeigen und schweigen', dauert: 5, sagt: k => (k.team.includes('christian') ? 'Christian rechnet: Kosten je Meter Strand. Dann hört er auf zu rechnen. Ganze zehn Sekunden.' : k.team.includes('viktor') ? 'Viktor sagt nichts. Rundherum ist Wasser. Er hält sich an seiner Logik fest.' : 'Einer sagt: schön hier. Keiner widerspricht. Das gab es lange nicht.'), wirkung: { einmal: 'strand-kueste', laune: 6, erholung: 8, ...L('kueste'), tagebuch: 'So weit draußen, dass man das Hotel mit dem Daumen zudecken kann.' } }, { text: 'Umdrehen' }] }]),
  ...draussen('post', 'Flaschenpost', [[60, 208], [130, 208], [190, 205], [95, 214]], 'flaschenpost', [{ sagt: k => `In der Flasche steckt ein Zettel: ${POST[k.l.tag % POST.length]}`, wahl: [
    { text: 'Zettel umdrehen', sagt: 'Auf der Rückseite: eine Skizze vom Oststrand, eine Palme, ein Kreuz, darunter „3 Schritte, dann tief“.', wirkung: { einmal: ['strand-post', 'strand-schatz'], ...L('post'), tagebuch: 'Eine Flaschenpost gefischt. Hinten drauf eine Skizze vom Oststrand mit einem Kreuz.' } },
    { text: 'Selbst etwas dazuschreiben', dauert: 3, sagt: 'Du schreibst: „Hier war schon jemand.“ Zurück ins Meer. In dreißig Jahren freut sich einer.', wirkung: { einmal: 'strand-post', laune: 6, ...L('post') } }] }], { einmal: 'strand-post', ...DRAUSSEN }, { wechselt: true }),
  // die Skizze aus der Flaschenpost führt zu einem Kreuz im Sand am Oststrand
  { id: 'strand-kreuz', karte: 'out', at: [[176, 187], [200, 189], [213, 190]], wechselt: true, name: 'Kreuz im Sand', zeichen: 'lupe', wenn: { nicht: { einmal: 'strand-schatz' }, einmal: 'strand-gegraben' }, rede: [{ sagt: 'Eine Palme, drei Schritte, ein Kreuz aus Eisstielen. Die Skizze stimmt.', wahl: [
    { text: 'Tief graben', dauert: 15, chance: { basis: 0.65, wert: { erholung: 0.002 } }, gut: { sagt: 'Eine Blechdose. Darin: 700 Sats, drei Kronkorken und ein Zettel: „Reserviert.“', wirkung: { einmal: 'strand-gegraben', sats: 700, laune: 12, zaehle: 'strand-schatz', ...L('schatz'), tagebuch: 'Am Oststrand einen Schatz ausgegraben. 700 Sats in einer Blechdose.' } }, schlecht: { sagt: 'Eine Blechdose. Darin: ein Dosenbier und Grundwasser. Immerhin.', wirkung: { einmal: 'strand-gegraben', gib: { dosenbier: 1 }, ...L('schatz') } } }, { text: 'Zuschütten' }] }] },
];

export default {
  figuren, punkte,
  fahrzeuge: {
    'strand-tretboot': { name: 'Tretboot', ort: 'wassersport', platz: 'boot', was: 'tretboot', auf: 'wasser', tempo: 0.8, zeichne: { form: 'tretboot', farbe: '#F2C94C' }, knopf: 'Lostreten', wenn: { ...DRAUSSEN, wind: { bis: 2 }, flag: { 'strand-boot': 'tretboot' } }, sperre: 'Angekettet. Erst bei Pepe mieten, gleich hier an der Station. Bei Regen und Sturm bleibt alles an Land.',
      text: k => `Zwei Sitze, vier Pedale, null Eile. ${zeitText(k)}`, ein: { laune: 4, zaehle: 'strand-gefahren', effekt: { art: 'spritzt', gruppe: true } }, aus: { effekt: { art: 'spritzt', gruppe: true }, nass: 15 }, zurueck: rueckgabe },
    'strand-kajak': { name: 'Kajak', ort: 'wassersport', platz: 'boot', was: 'kajak', auf: 'wasser', tempo: 1.3, zeichne: { form: 'kajak', farbe: '#E0634C' }, knopf: 'Einsteigen und hoffen', wenn: { ...DRAUSSEN, wind: { bis: 2 }, flag: { 'strand-boot': 'kajak' }, ohne: ['betrunken', 'voll'] }, sperre: 'Erst bei Pepe mieten, gleich hier an der Station. Nüchtern und bei gutem Wetter.',
      text: k => `Schnell, schmal, nachtragend. ${zeitText(k)}`, ein: { laune: 3, nass: 20, zaehle: 'strand-gefahren', effekt: { art: 'spritzt', gruppe: true } }, aus: { effekt: { art: 'spritzt', gruppe: true }, nass: 25 }, zurueck: rueckgabe },
    'strand-luftmatratze': { name: 'Luftmatratze', at: [57, 197], karte: 'out', auf: 'wasser', tempo: 0.45, zeichne: { form: 'matratze', farbe: '#F28FB0' }, knopf: 'Drauflegen', zeige: { hat: 'strand-matratze' }, wenn: { ...DRAUSSEN, wind: { bis: 2 }, hat: 'strand-matratze' }, sperre: 'Bei dem Wetter nicht mal du.', text: k => `Rosa, zwei Kammern. ${k.l.wind.st ? `Der Wind kommt aus ${k.l.wind.aus}. Man merkt es erst später.` : 'Kein Wind. Sie bleibt, wo sie ist. Du auch.'}`, ein: { laune: 5, nass: 20 }, aus: { nass: 20, effekt: { art: 'spritzt', gruppe: true } } },
  },
  dinge: {
    'strand-fisch': { name: 'Fisch', text: 'Frisch. Noch. Der Gastgeber im Beachouse nimmt ihn gern, sagt der Fischer.', stapel: 2, bild: BILD('fisch'), benutzen: { wirkung: { satt: 10, laune: -4, dauert: 5, zustand: { 'strand-magen': 60 } }, sagt: 'Roh. Mutig. Dumm, aber mutig.' } },
    'strand-muetze': { name: 'Kapitänsmütze', text: 'Weiß, mit Anker. Erspart Pfand und Rückfragen.', platz: 'kopf', tags: ['sonnenschutz'], schutz: { sonne: 0.5 }, zeichne: { form: 'kappe', farbe: '#FFFFFF' } },
  },
  umwelt: [
    { wenn: { fahrzeug: BOOTE, wetter: 'schoen', zeit: ['09:00', '18:00'] }, wirkt: { sonne: 14, erholung: 10, laune: 3 } }, // das Wasser spiegelt: auf dem Boot verbrennt man schneller als am Strand
    { wenn: { fahrzeug: 'strand-kajak' }, wirkt: { satt: -8, erholung: -6 } }, { wenn: { fahrzeug: 'strand-luftmatratze', wetter: 'schoen' }, wirkt: { sonne: 18, erholung: 22 } },
  ],
  sprueche: [
    { wenn: { fahrzeug: BOOTE }, wer: 'viktor', sagt: ['Unter mir: Wasser. Neben mir: Wasser. Gegen Wasser gibt es kein Argument.', 'Ich trete nicht. Ich berate.'] },
    { wenn: { fahrzeug: BOOTE }, wer: 'christian', sagt: ['200 Sats die Stunde. Wir haben erst für 40 getreten.', 'Der Kurs stimmt. Ungefähr Formentera.'] },
    { wenn: { fahrzeug: BOOTE }, wer: 'hildegard', sagt: ['Setz dich gerade hin, das Boot kippt.', 'Hast du dich eingecremt? Auf dem Wasser merkt man das nicht!'] },
    { wenn: { fahrzeug: BOOTE }, wer: 'micha', sagt: ['Hier draußen: null Balken. Endlich Ruhe. Schrecklich.'] },
    { wenn: { fahrzeug: BOOTE }, wer: 'ramona', sagt: ['Gibt es hier draußen gar keinen Laden?'] },
  ],
  sammlungen: { [LOG]: { name: 'Logbuch', text: 'Was man nur vom Wasser aus erlebt.', bild: BILD('boje'), eintraege: [
    ['insel', 'Königreich Badeinsel', 'Gavin der Erste, vier mal drei Meter.', 'Vor dem Strand in der Mitte.'], ['boje', 'Die Boje', 'Hier endet das Hotel.', 'Hinter der Wassersport-Station geradeaus.'], ['fischer', 'Der Fischer', 'Redet wenig. Meint viel.', 'Nur vormittags.'], ['riff', 'Das Riff', 'Vielleicht auch Liegen.', 'Vor dem Palace, weit draußen.'],
    ['sandbank', 'Die Sandbank', 'Kein Handtuch weit und breit.', 'Ganz im Osten.'], ['kueste', 'Ganz weit draußen', 'Das Resort passt unter einen Daumen.', 'So weit es geht.'], ['post', 'Flaschenpost', 'Jemand hat geschrieben.', 'Treibt jeden Tag woanders.'], ['schatz', 'Das Kreuz am Oststrand', 'Drei Schritte, dann tief.', 'Die Rückseite lesen.']].map(([id, name, text, hinweis]) => ({ id: `strand-l-${id}`, name, text, hinweis })).concat([
    { id: 'strand-l-gekentert', name: 'Gekentert', text: 'Das Meer war dagegen.', hinweis: 'Passiert.', geheim: true, von: 'kentere' }, { id: 'strand-l-abgetrieben', name: 'Abgetrieben', text: 'Eingeschlafen hier, aufgewacht dort.', hinweis: 'Luftmatratze, etwas Wind, Geduld.', geheim: true, von: 'minute' }]),
    belohnung: [{ ab: 5, text: 'Kapitänsmütze', wirkung: { gib: { 'strand-muetze': 1 }, sagt: 'Pepe hat dir eine Kapitänsmütze hinterlegt.' } }, { ab: 8, text: 'Alter Seebär', wirkung: { sats: 1500 } }, { alle: true, text: 'Logbuch voll', wirkung: { sats: 1000 } }] } },
  aktivitaeten: {
    'strand-inselliegen': { form: 'dauer', name: 'Auf der Insel liegen', text: 'Es schaukelt. England schaukelt mit.', haltung: 'liegt', min: 40, sek: 9, wenn: AN_BORD, sperre: 'Dahin kommst du nur übers Wasser.', wirkt: { erholung: 45, sonne: 16, laune: 8 }, ende: { zaehle: 'strand-insel', effekt: { art: 'steigt', was: 'z', gruppe: true }, tagebuch: 'Auf der Badeinsel geschlafen. Reihe eins, ganz ohne Handtuch.' } },
    'strand-riff': { form: 'dauer', name: 'Am Riff schnorcheln', text: 'Ohne Schnorchel. Also tauchen mit Husten.', im: 'wasser', min: 15, sek: 7, wenn: AN_BORD, sperre: 'Dahin kommst du nur übers Wasser.', wirkt: { erholung: 24, nass: 300, laune: 16 },
      ende: [{ wirkung: { sammle: { [LOG]: 'strand-l-riff' }, zaehle: 'strand-riff' } }, { wenn: { ereignis: 'strand-quallen' }, wirkung: { zustand: { 'strand-verbrannt': 90 }, laune: -6, sagt: 'Am Riff wohnen heute Quallen. Du wohnst dort jetzt auch ein bisschen.' } }, { wenn: { nicht: { ereignis: 'strand-quallen' } }, wirkung: { zufall: [{ p: 0.5, wirkung: { gib: { 'strand-muschel': 2 }, sagt: 'Zwei Muscheln und ein Fisch, der dich ausgelacht hat.' } }, { p: 0.25, wirkung: { sats: 150, sagt: 'Zwischen den Steinen: Kleingeld aus drei Jahrzehnten. 150 Sats.' } }] } }] },
  },
  ereignisse: [{ id: 'strand-bananenboot', name: 'Bananenboot', um: ['11:50', '14:20', '16:10'], dauer: 4, wenn: { ...DRAUSSEN, wind: { bis: 2 } }, text: 'Ein Bananenboot rast am Strand vorbei. Es schreit.', wirkung: [
    { wirkung: { effekt: [{ art: 'spritzt', karte: 'out', at: [104, 203], n: 26, r: 4 }, { art: 'ruft', karte: 'out', at: [104, 203], text: 'Aaaaaah!' }] } }, { wenn: { ort: 'tag:strand', fahrzeug: false }, wirkung: { laune: 1 } },
    { wenn: { fahrzeug: 'strand-tretboot' }, wirkung: k => { if (k.rng() < 0.25) kentere(k, 'Die Welle vom Bananenboot. Das Tretboot stellt sich auf und denkt nach.'); else wirke({ nass: 45, laune: 3, sagt: 'Die Bugwelle hebt euch hoch und setzt euch wieder ab. Nass, aber oben.' }, k); } },
    { wenn: { fahrzeug: 'strand-kajak' }, wirkung: k => { if (k.rng() < 0.55) kentere(k, 'Die Welle vom Bananenboot trifft das Kajak von der Seite. Das war die falsche Seite.'); else wirke({ nass: 60, laune: 6, sagt: 'Quer durch die Welle. Das Kajak ist beeindruckt. Kurz.' }, k); } }] }],
  on: { minute, tag(k) { if (boot(k)) { vertragEnde(k); wirke({ merkeBei: { [PEPE]: { geschleppt: '+1' } }, ruf: { personal: -2 }, tagebuch: 'Das Boot über Nacht behalten. Pepe hat das Pfand behalten.' }, k); } delete k.s.flags['strand-boot-weg']; } },
};
