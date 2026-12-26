// Ibiza-Welt, Paket „stadtleute“: der Mann mit den drei Bechern und seine Leute. Kein Kleinspiel: Wer setzt, verliert. Wer hinsieht (zusehen, die Herren auf der
// Bank, Doña Catalina, ein Rüther mit dem passenden Blick), erkennt, wer von den vier Zuschauern dazugehört. Dann kann man mit dem Lockvogel setzen (der muss
// gewinnen), ihn auffliegen lassen (Schweigegeld) oder die Streife holen. Jeden Urlaubstag gehört ein anderer dazu.
import { S, O, WEG, P, KONTROLLE, figur, sammle, wirke, heutig, jeTag } from './hilfe.js';
import { stiehl } from './dieb.js';

const HU = S('huetchen'), EINSATZ = 300;
export const KOMPLIZEN = [
  { id: S('zuschauer-hut'), name: 'Der Herr mit dem Strohhut', kurz: 'der Herr mit dem Strohhut', look: { hut: 'stroh', hemd: '#F4F1E4', kurz: false } },
  { id: S('zuschauer-tasche'), name: 'Die Dame mit der großen Tasche', kurz: 'die Dame mit der großen Tasche', look: { hemd: '#F28FB0', hand: 'tasche', handFarbe: '#B03B2B', haar: '#B5532E' } },
  { id: S('zuschauer-brille'), name: 'Der Junge mit der Sonnenbrille', kurz: 'der Junge mit der Sonnenbrille', look: { brille: true, hemd: '#28282F', kurz: true } },
  { id: S('zuschauer-hemd'), name: 'Der Mann im gelben Hemd', kurz: 'der Mann im gelben Hemd', look: { hemd: '#F2C94C', hose: '#F4F1E4', kurz: false, haar: '#1E1E22' } }];
export const lockvogel = k => jeTag(k, 'lockvogel', 4);
export const schmiere = k => (lockvogel(k) + 1 + jeTag(k, 'schmiere', 3)) % 4;
const H = k => heutig(k, P(k).hut);
export const klar = k => !!H(k).klar;
const wo = k => (k.l.min < 840 ? 'am Obelisken' : k.l.min < 1250 ? 'an der Vara de Rey' : 'am Markt am Hafen');
const gross = t => t.charAt(0).toUpperCase() + t.slice(1);
export const tipp = k => `Der mit den drei Bechern steht ${wo(k)}. ${gross(KOMPLIZEN[lockvogel(k)].kurz)} gewinnt bei ihm jedes Mal, jeden Tag. Und ${KOMPLIZEN[schmiere(k)].kurz} schaut nie auf die Becher, nur zur Ecke. Die drei gehen abends zusammen essen.`;

// Zusehen: jedes Mal sieht man mehr. Beim dritten Mal ist es klar
function zusehen(k) {
  const h = H(k); h.gesehen = Math.min(3, h.gesehen + 1);
  const L = KOMPLIZEN[lockvogel(k)], Sm = KOMPLIZEN[schmiere(k)], un = KOMPLIZEN.find((z, i) => i !== lockvogel(k) && i !== schmiere(k));
  if (h.gesehen >= 3) h.klar = 1;
  const text = ['Fünf Minuten. Die Hände sind schnell, aber darum geht es nicht. Einer von den vieren gewinnt. Immer derselbe? Noch nicht sicher.', `Noch einmal fünf Minuten. ${gross(un.kurz)} hat gerade verloren und ist ehrlich wütend. Der gehört nicht dazu. ${gross(Sm.kurz)} hat noch kein einziges Mal auf die Becher gesehen.`, `Jetzt ist es klar: ${gross(L.kurz)} gewinnt, steckt das Geld ein, und zwei Runden später liegt es wieder im Einsatz. Das ist der Lockvogel. ${gross(Sm.kurz)} steht Schmiere.`][h.gesehen - 1];
  wirke({ sagt: text, ...(h.klar && { sammle: sammle('durchschaut') }) }, k);
  stiehl(k, { p: 0.3 });
}
const einsatz = k => (k.s.einmal[S('hut-billig')] === k.l.tag ? EINSATZ / 2 : EINSATZ);
const setze = (k, mit) => {
  const h = H(k), e = einsatz(k);
  if ((k.env?.sats?.get?.() ?? 0) < e) return void wirke({ sagt: 'Ohne Einsatz kein Spiel. Zusehen kostet nichts. Vorerst.' }, k);
  if (mit) { h.gewonnen = 1; wirke({ sats: e, laune: 8, sammle: sammle('gewonnen'), zaehle: S('hut-gewonnen'), sagt: `Ihr legt euer Geld auf denselben Becher wie ${KOMPLIZEN[lockvogel(k)].kurz}. Der Mann mit den Bechern sieht euch an. Er sieht seinen Mann an. Er kann nicht anders: Der Lockvogel muss gewinnen. Einsatz zurück und ${e} Sats dazu. „Glück gehabt“, sagt er. Es klingt wie eine Kündigung.`, tagebuch: 'Beim Hütchenspiel gewonnen. Man muss nur auf den setzen, der immer gewinnt.' }, k); }
  else { h.verloren += e; wirke({ sats: -e, laune: -3, zaehle: S('hut-verloren'), sagt: ['Links. Ganz sicher links. Unter dem linken Becher ist Luft. Unter den anderen übrigens auch, aber das zeigt er nicht.', 'Die Kugel war in der Mitte. Ihr habt sie gesehen. Sie ist nicht in der Mitte. Sie war nie in der Mitte.', 'Verloren. Neben euch gewinnt gerade jemand zum dritten Mal. Manche haben eben Glück.'][(k.s.zaehler[S('hut-verloren')] || 0) % 3] }, k); }
  stiehl(k, { p: 0.45 });
};
const anklage = KOMPLIZEN.map((z, i) => ({ text: `„${z.name} gehört zu Ihnen.“`, sagt: k => (i === lockvogel(k) || i === schmiere(k) ? `Stille. ${z.name} sieht auf den Boden. Der Mann mit den Bechern klappt den Karton zusammen und drückt euch etwas in die Hand: „Für die scharfen Augen. Und für den Mund, der zu bleibt.“` : `${z.name} ist Lehrkraft aus Kassel, hat 300 Sats verloren und fängt jetzt an zu weinen. Die anderen drei sehen euch an, als hättet ihr die Becher erfunden.`),
  wirkung: k => { const h = H(k); if (i === lockvogel(k) || i === schmiere(k)) { const s = h.verloren + 400; h.verloren = 0; h.klar = 1; wirke({ einmal: S('hut-durch'), sats: s, laune: 8, merke: { durchschaut: '+1' }, sammle: sammle('durchschaut'), zaehle: S('hut-durchschaut'), tagebuch: 'Dem Hütchenspieler gesagt, wer sein Lockvogel ist. Er hat gezahlt, damit wir leiser reden.' }, k); } else wirke({ einmal: S('hut-falsch'), laune: -5 }, k); } }));

const spieler = figur({ id: HU, name: 'Der Mann mit den drei Bechern', zeigName: true, tags: ['stadt-gauner', 'stadt-fliegend'], look: { hemd: '#B03B2B', hut: 'kappe', kurz: false, hand: 'dose', handFarbe: '#F2C94C' }, sonst: 'Wo ist die Kugel? Wo ist sie?',
  vor: [
    { wenn: { tut: 'wartet angeblich auf den Bus' }, sagt: 'Becher? Welche Becher? Ich warte auf den Bus. Der Karton gehört mir nicht. Der gehört dem Wind.', wahl: [{ text: 'Verstehe.' }] },
    { wenn: { nicht: { einmal: S('hut-streife') } }, sagt: 'Der Karton liegt da, die Becher liegen da. Der Mann steht drei Schritte daneben und liest sehr aufmerksam einen Fahrplan. „Becher? Nie gesehen.“', wahl: [{ text: 'Weitergehen.' }] },
    { wenn: { nicht: { einmal: S('hut-durch') } }, sagt: k => `„Nicht ihr.“ Er legt die Hand auf die Becher. „Für euch ist heute geschlossen. Morgen ist ein anderer Tag.“ ${klar(k) && !H(k).gewonnen ? 'Morgen gehört auch ein anderer dazu.' : ''}`, wahl: [{ text: 'Bis morgen.' }] }],
  wahl: [
    { text: k => `Setzen (${einsatz(k)} Sats)`, wenn: k => !klar(k) || !!H(k).gewonnen, wirkung: k => setze(k, false) },
    { text: k => `Mit dem Lockvogel setzen (${einsatz(k)} Sats)`, wenn: k => klar(k) && !H(k).gewonnen, wirkung: k => setze(k, true) },
    { text: 'Erst zusehen', dauert: 5, wenn: k => H(k).gesehen < 3, zeige: 'immer', sperre: 'Mehr gibt es nicht zu sehen. Ihr wisst jetzt, wie es läuft.', wirkung: zusehen },
    { text: 'Ich weiß, wer zu Ihnen gehört.', wenn: [{ einmal: S('hut-falsch') }], zeige: 'immer', sperre: 'Nach der Sache mit der Lehrkraft aus Kassel hört euch heute keiner mehr zu.', weiter: 'anklage' },
    { text: 'Christian rechnet die Rendite aus', wenn: { team: 'christian', einmal: S('hut-rendite') }, sagt: '„Erwartungswert minus hundert Prozent. Das ist schlechter als alles, was ich je gekauft habe. Und ich habe viel gekauft.“ Er sieht den an, der gerade gewinnt. „Außer bei dem da. Der hat plus siebzig.“', wirkung: k => { wirke({ einmal: S('hut-rendite') }, k); const h = H(k); h.gesehen = Math.min(3, h.gesehen + 2); if (h.gesehen >= 3) h.klar = 1; } },
    { text: 'Ramona zählt die Kugeln', wenn: { team: 'ramona', einmal: S('hut-kugeln') }, sagt: '„Drei Becher. Eine Kugel. Ich hab mitgezählt: Beim Hinstellen war sie schon nicht mehr da.“ Sie sagt es laut. Zwei Zuschauer stecken ihr Geld wieder ein.', wirkung: k => { wirke({ einmal: S('hut-kugeln'), laune: 3 }, k); const h = H(k); h.gesehen = Math.min(3, h.gesehen + 1); if (h.gesehen >= 3) h.klar = 1; } },
    { text: 'Hildegard feilscht den Einsatz herunter', wenn: { team: 'hildegard', einmal: S('hut-billig') }, sagt: '„Dreihundert? Für dreimal Becherschieben? Junger Mann.“ Sie sieht ihn an wie einen Metzger, der den Daumen auf der Waage hat. Hundertfünfzig. Für heute.', wirkung: { einmal: S('hut-billig') } },
    { text: 'Micha sucht den Magneten', wenn: { team: 'micha', einmal: S('hut-magnet') }, wirkung: { einmal: S('hut-magnet') }, chance: { kunst: 'technik', basis: 0.5 },
      gut: { sagt: 'Er hebt den Karton an. Kein Magnet. Aber eine Kugel, die zwischen zwei Fingern klemmt, und ein Blick zu einem der Zuschauer. „Analog. Hätte ich mir denken können.“', wirkung: k => { H(k).klar = 1; wirke({ sammle: sammle('durchschaut') }, k); } },
      schlecht: { sagt: 'Er hebt den Karton an. Nichts. „Dann ist es Funk.“ Es ist kein Funk.', wirkung: { laune: -1 } } },
    { text: 'Viktor zitiert das Glücksspielrecht', wenn: [{ team: 'viktor', einmal: S('hut-recht') }, k => H(k).verloren > 0], sagt: k => `„Unerlaubtes Glücksspiel im öffentlichen Raum. Wobei: Glück ist hier keines im Spiel. Das macht es zu Betrug, und der ist teurer.“ Er hört erst auf, als ${H(k).verloren} Sats wieder vor ihm liegen.`, wirkung: k => { const s = H(k).verloren; H(k).verloren = 0; wirke({ einmal: S('hut-recht'), sats: s, laune: 6 }, k); } },
    { text: 'Laut nach der Streife rufen', wenn: { einmal: S('hut-streife') }, sagt: 'Ein Pfiff von irgendwo. Der Karton klappt zu, die Becher sind weg, vier Zuschauer sind plötzlich fünf Meter auseinander und kennen einander nicht. Die Streife kommt gemächlich um die Ecke.', wirkung: { einmal: S('hut-streife'), komm: ['polizei'], laune: 3, ruf: { personal: 1 }, merke: { gepetzt: '+1' }, sammle: sammle('pfiff') } }],
  nah: [{ wenn: { merk: { durchschaut: 1 } }, r: 4, sagt: ['Die mit den Augen. Geht bitte woanders gucken.', 'Für euch heute nicht.'], einmal: 'tag' }, { wenn: { nicht: { ereignis: KONTROLLE } } /* solange die Streife am Kai steht, wartet er auf den Bus und ruft niemanden heran */, r: 3.5, sagt: ['Wo ist die Kugel? Der Herr? Die Dame?', 'Dreihundert rein, sechshundert raus! Ganz einfach!', 'Nur hinschauen! Mehr ist es nicht!'], einmal: 'besuch' }],
  ueberall: [{ wenn: { ereignis: KONTROLLE }, ort: O('sa-penya'), tut: 'wartet angeblich auf den Bus', sag: 'Becher? Welche Becher?' }],
  plan: [WEG('05:30'),
    { von: '11:00', ort: O('obelisk'), tut: 'schiebt am Obelisken drei Becher über einen Karton', sag: ['Wo ist die Kugel? Links? Mitte? Der Herr hat gerade gewonnen, der Herr kann es bezeugen!', 'Dreihundert rein, sechshundert raus. Ganz einfach. Man muss nur hinschauen.'] },
    WEG('13:50'),
    { von: '18:00', ort: O('vara-de-rey'), tut: 'schiebt an der Vara de Rey drei Becher über einen Karton', sag: ['Wo ist die Kugel? Die Dame hat gute Augen, das sehe ich!', 'Abends ist die Hand müde. Abends gewinnt jeder. Fragen Sie den Herrn.'] },
    { von: '20:50', ort: O('hippiemarkt'), tut: 'schiebt am Markt drei Becher über einen Karton', sag: ['Letzte Runde! Seit einer Stunde letzte Runde!', 'Wo ist die Kugel? Wer sie findet, zahlt heute Abend nicht selbst.'] },
    WEG('00:20')] });
spieler.rede.push({ id: 'anklage', nur: true, sagt: 'Er hört auf zu schieben. „So? Wer denn?“ Vier Zuschauer sehen sehr interessiert auf ihre Schuhe.', wahl: [...anklage, { text: 'Niemand. Vergessen Sie es.' }] });

// Vier Zuschauer, immer bei ihm. Zwei gehören dazu (jeden Tag andere), zwei verlieren wirklich
const zuschauer = KOMPLIZEN.map((z, i) => ({ id: z.id, name: z.name, zeigName: true, nachts: true, tags: ['stadt-zuschauer'], look: z.look,
  tag: [WEG('05:30'), { von: '11:00', mit: HU }, WEG('13:50'), { von: '18:00', mit: HU }, WEG('00:20')],
  rede: [
    { wenn: { tut: 'wartet angeblich auf den Bus' }, sagt: k => (i === lockvogel(k) || i === schmiere(k) ? 'Ich kenne den Mann nicht. Ich kenne hier niemanden. Ich bin zum ersten Mal auf dieser Insel. Seit zwölf Jahren.' : 'Eben waren hier noch Becher. Und mein Geld.'), wahl: [{ text: 'Aha.' }] },
    { sagt: k => (i === lockvogel(k) ? ['Schon wieder gewonnen! Sechshundert! Es ist ganz einfach, man muss nur hinschauen! Setzen Sie, setzen Sie!', 'Ich hab heute schon viermal gewonnen. Ich weiß gar nicht, wohin mit dem Geld. Probieren Sie es!'] : i === schmiere(k) ? ['Ich schaue nur. Nicht auf die Becher. Auf die Ecke da hinten. Aus Interesse an Ecken.', 'Spielen? Ich? Nein, nein. Ich stehe hier nur. Sehr gern. Jeden Tag.'] : ['Dreihundert Sats. Weg. Die Kugel war in der Mitte, ich schwöre es.', 'Meine Frau darf das nicht erfahren. Ich hab gesagt, ich hole Eis.', 'Noch einmal, dann habe ich es wieder drin. Bestimmt.']),
      wahl: [{ text: 'Wie oft haben Sie heute gewonnen?', sagt: k => (i === lockvogel(k) ? 'Jedes Mal! Also fast. Also jedes Mal. Glück!' : i === schmiere(k) ? 'Ich spiele nicht. Ich habe es gerade gesagt. Warum fragen Sie? Wer fragt das?' : 'Gewonnen? Hier gewinnt nur einer. Und der steht nicht auf meiner Seite vom Karton.') }, { text: 'Weitergehen.' }] }] }));

export default {
  figuren: [spieler, ...zuschauer],
  daten: [{ sammle: { ...sammle('durchschaut') } }, { sammle: sammle('gewonnen') }],
};
export { HU };
