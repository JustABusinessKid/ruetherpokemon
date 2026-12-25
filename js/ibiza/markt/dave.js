// Ibiza-Welt, Paket „markt“, Punkt 5: Dave (der Engländer, der abends auf die Bühne geholt wird) führt am Pool die Konkurrenz. Sein Stand zeigt, wie es zwischen euch steht:
// neutral, Krieg, Partner oder zu. Der Zustand bleibt über Tage; was ihn ändert, tut man selbst (Bier, Geschäft, Schild geklaut, verpfiffen).
import { rnd, hat, nimm, wirke, hhmm, REG } from '../kern.js';
import { P, sag, heiz, buche } from './stand.js';
import { laeuft, stand, RABATT } from './verleih.js';
import { plane, kommt } from './razzia.js';
import { umlauf } from './handel.js';

const WEG = 'markt-dave-weg', D = k => P(k).dave, da = { nicht: { eins: [{ ereignis: WEG }, { wetter: ['regen', 'flut'] }] } }, ausgeschlafen = { nicht: { ereignis: WEG } };
const mag = (k, n) => { D(k).w = Math.max(-10, Math.min(10, D(k).w + n)); };
const krieg = (k, n = -4) => { mag(k, n); D(k).st = 'krieg'; D(k).rab = 0; };
function schickeWeg(k, tage, warum) { Object.assign(D(k), { st: 'weg', bis: k.l.tag + tage, warum, siege: 0 }); wirke({ loese: { [WEG]: 2000 } }, k); }

export function neuerTag(k) {
  const d = D(k); d.rab = 0; d.pfiff = 0;
  if (d.st === 'weg' && k.l.tag >= d.bis) {
    if (d.warum === 'verpfiffen') { d.w = -6; d.st = 'krieg'; sag(k, 'Dave ist zurück. Auf seinem neuen Schild steht dein Name. Falsch geschrieben.'); } else { d.w = 3; d.st = 'neutral'; sag(k, 'Dave macht wieder auf. „No hard feelings, mate.“'); }
    d.warum = '';
  }
  if (d.st === 'weg') wirke({ loese: { [WEG]: 2000 } }, k);
  const kiste = P(k).kiste, ids = Object.keys(kiste); // im Krieg findet er manchmal die Kiste
  if (d.st === 'krieg' && ids.length && rnd(k.l.tag, 815) < 0.4) { const id = ids[Math.floor(rnd(k.l.tag, 816) * ids.length)]; if (!--kiste[id]) delete kiste[id]; const text = `${REG.dinge.get(id)?.name || 'Etwas'} fehlt in der Kiste`; buche(k, text); sag(k, `${text}. Dafür liegt ein englischer Kronkorken darin.`); }
}
const RAB = { neutral: [900], krieg: [660, 900] }; // 15:00, im Krieg auch 11:00
export function minute(k) {
  const d = D(k), min = k.l.min, R = RAB[d.st] || [];
  if (laeuft(k) && !k.l.wetter.nass && d.rab < R.filter(z => z <= min).length) {
    const zu = min > R[d.rab] + 45; d.rab++;
    if (!zu) {
      wirke({ loese: { [RABATT]: 45 } }, k);
      for (const i of stand(k).wartet) if (i % 2) P(k).miete.lage[i] = { bis: 0, sats: 0, ab: 0, wunsch: '', ok: 0, nein: Math.floor(min) + 105 }; // wen du nicht zurückholst, der überlegt danach noch eine Stunde
      sag(k, 'Wer bei dir wartet, geht hinüber zu Dave. Sprich die Leute dort an, sonst bleiben sie da.');
    }
  }
  if (d.st === 'krieg' && !d.pfiff && min >= 690 + rnd(k.l.tag, 817) * 240 && min < 1080 && (laeuft(k) || P(k).hitze > 15)) { d.pfiff = 1; if (plane(k, min + 35)) sag(k, 'Dave telefoniert. Er schaut dabei die ganze Zeit zu dir.'); }
}

const bier = { text: 'Ein Dosenbier für Dave', wenn: { hat: 'dosenbier', einmal: 'markt-dave-bier' }, sagt: '„Cheers, mate.“ Er trinkt es in einem Zug und wird sehr höflich.', wirkung: [{ wirkung: { nimm: { dosenbier: 1 }, einmal: 'markt-dave-bier', ruf: { englaender: 1 } } }, { wirkung: k => { mag(k, 2); if (D(k).st === 'krieg' && D(k).w >= 0) { D(k).st = 'neutral'; sag(k, 'Dave dreht sein Schild um. Der Krieg ist vorbei.'); } } }] };
const friede = k => { D(k).w = Math.max(0, D(k).w); D(k).st = 'neutral'; };
const dave = { id: 'markt-dave', name: 'Dave', look: { haut: '#F2C8A0', haar: '#B5542E', hemd: '#FFFFFF', rot: 0.6 }, tags: ['gast', 'englaender', 'markt-dave'],
  tag: [{ von: '05:30', weg: true }, { von: '09:00', schlange: 'markt-dave-platz', tut: 'vermietet Liegen', wenn: da }, { von: '13:00', ort: 'bossa', platz: 'theke', tut: 'macht Mittagspause', wenn: da }, { von: '14:00', schlange: 'markt-dave-platz', tut: 'vermietet Liegen', wenn: da },
    { von: '18:00', ort: 'xtra-time.bar', platz: 'theke', tut: 'zählt seine Kasse', wenn: ausgeschlafen }, { von: '19:30', weg: true }, { von: '21:20', ort: 'xtra-time.bar', platz: 'theke', tut: 'erzählt von der Bühne', wenn: ausgeschlafen }, { von: '23:30', weg: true }], // 19:36 steht er im Theater auf der Bühne (Paket strand)
  nah: [{ wenn: k => D(k).st === 'krieg', r: 3, sagt: 'Oi! Towel thief!' }, { wenn: k => D(k).st === 'partner', r: 3, sagt: 'Partner! Business is booming!' }],
  rede: [
    { id: 'partner', wenn: k => D(k).st === 'partner', sagt: k => `„Dave and Rüther. Klingt wie eine Kanzlei.“ Er schickt dir Kunden und bekommt 30 Prozent der Kasse. ${kommt(k) ? `Dann leiser: „Inspection today. ${hhmm(P(k).razzia.um)}. My cousin drives the golf cart.“` : '„No inspection today. My cousin drives the golf cart.“'}`, wahl: [bier,
      { text: 'Drei Goldbändchen für Dave (330 Sats)', wenn: { hat: { 'markt-goldband': 3 } }, sagt: '„Gold! My mum will love it.“', wirkung: k => { nimm(k.s, 'markt-goldband', 3); umlauf(k, 3); buche(k, '3 × Goldbändchen an Dave', 330); } },
      { text: 'Schluss mit den 30 Prozent', sagt: '„That’s war, mate.“ Er holt schon die rote Farbe.', wirkung: k => krieg(k, -6) }, { text: 'Bis später' }] },
    { id: 'krieg', wenn: k => D(k).st === 'krieg', sagt: '„Cheaper than the Germans. Steht auf dem Schild. Read it.“ Er hat dich auch schon bei der Security beschrieben. Mit Zeichnung.', wahl: [bier,
      { text: 'Hier ist dein altes Schild', wenn: { hat: 'markt-daves-schild' }, sagt: '„You cleaned it?“ Dave ist gerührt. Frieden.', wirkung: k => { nimm(k.s, 'markt-daves-schild', 1); friede(k); } },
      { text: 'Frieden für 150 Sats', kostet: { sats: 150 }, sagt: '„Peace. Für 150. Churchill wäre teurer gewesen.“', wirkung: friede }, { text: 'Bis später' }] },
    { id: 'neutral', sagt: k => `„Morning! Dave’s Beds. Twenty-five an hour. Du machst auch in Liegen? Es gibt genug Sonne für zwei.“${D(k).siege ? ` Er schaut auf deine Dose. ${D(k).siege} Mal hattest du mehr drin.` : ''}`, wahl: [bier,
      { text: 'Machen wir es zusammen?', wenn: k => D(k).w >= 2 && k.s.einmal['markt-dave-frage'] !== k.l.tag, zeige: 'immer', sperre: 'Dafür kennt ihr euch heute zu wenig. Ein Dosenbier hilft, morgen fragst du noch einmal.', chance: { kunst: 'handeln', basis: 0.6 }, gut: { sagt: '„Deal. Thirty percent for me. I bring the people.“ Ab jetzt stehen zwei Namen auf dem Schild.', wirkung: k => { D(k).st = 'partner'; mag(k, 3); wirke({ ruf: { englaender: 3 }, tagebuch: 'Mit Dave zusammengetan. Er bekommt 30 Prozent.' }, k); } }, schlecht: { sagt: '„Fifty.“ „Dreißig.“ „Sixty.“ So wird das heute nichts.', wirkung: { einmal: 'markt-dave-frage' } } },
      { text: 'Ich übernehme deinen Stand (300 Sats)', wenn: k => D(k).siege >= 2, zeige: 'immer', sperre: 'Er lacht. Erst brauchst du an zwei Tagen mehr als 450 Sats Kasse. Dann lacht er nicht.', kostet: { sats: 300 }, sagt: '„Fair enough.“ Dave nimmt vier Tage Urlaub vom Urlaub. Seine Kunden kommen zu dir und zahlen mehr.', wirkung: k => { schickeWeg(k, 4, 'aus'); wirke({ laune: 8, tagebuch: 'Dave ausgebootet. Er macht vier Tage Urlaub vom Urlaub.' }, k); } },
      { text: 'Bis später' }] },
  ] };

const amStand = k => k.l.min >= 540 && k.l.min < 780 || k.l.min >= 840 && k.l.min < 1080;
const TAFEL = { neutral: '„Dave’s Beds. 25 an hour. Music free.“', krieg: '„CHEAPER THAN THE GERMANS.“ Mit deinem Gesicht, durchgestrichen. Er ist kein Maler. Versöhnen lässt er sich mit Bier, Geld oder seinem alten Schild.', partner: '„Dave & Rüther. Beds.“ Dein Name ist richtig geschrieben. Du hast es dreimal kontrolliert.', weg: '' };
const bude = [['neutral', 'dave'], ['krieg', 'dave-krieg'], ['partner', 'dave-partner'], ['weg', 'dave-zu']].map(([st, bild]) => ({ id: `markt-stand-${st}`, at: [66, 101], name: 'Daves Stand', bild: `ibiza-welt/markt/${bild}`, wenn: k => D(k).st === st, rede: [
  { sagt: k => (st === 'weg' ? `Zu. Zettel: ${D(k).warum === 'verpfiffen' ? '„Closed by security. SOMEONE talked.“' : '„On holiday from my holiday. Ask the Germans.“'} Bis in ${Math.max(1, D(k).bis - k.l.tag)} ${D(k).bis - k.l.tag > 1 ? 'Tagen' : 'Tag'}.` : TAFEL[st]), wahl: [
    ...(st === 'weg' || st === 'partner' ? [] : [{ text: 'Sein Schild abschrauben', wenn: k => !amStand(k) && !hat(k.s, 'markt-daves-schild'), zeige: 'immer', sperre: 'Dave steht davor. Zwischen 13 und 14 Uhr macht er Pause, ab 18 Uhr zählt er im Xtra Time.', sagt: 'Vier Schrauben, eine Minute. Morgen weiß er es. Dave weiß es jetzt schon.', wirkung: [{ wirkung: { gib: { 'markt-daves-schild': 1 }, tat: { was: 'Daves Schild abgeschraubt', schwere: 5 }, ruf: { englaender: -2 } } }, { wirkung: k => krieg(k) }] }]),
    { text: 'Danke' }] }] }));
const verpfeifen = { tags: ['security'], wahl: [{ text: 'Der Engländer am Pool vermietet Liegen', wenn: k => D(k).st !== 'weg' && P(k).gesamt > 0, sagt: '„Danke für den Hinweis. Wir kümmern uns.“ Zwei Tage ist Dave weg. Danach weiß er, wer es war. Alle wissen es.', wirkung: k => { schickeWeg(k, 2, 'verpfiffen'); heiz(k, 8); wirke({ ruf: { englaender: -6, personal: 3 }, laune: -1, tagebuch: 'Dave bei der Security verpfiffen.' }, k); } }] };
const kumpel = { tags: ['englaender'], nah: [{ wenn: k => D(k).st === 'weg' && D(k).warum === 'verpfiffen', r: 2.5, sagt: 'Someone grassed on Dave. We know who.' }] };

export default { figuren: [dave], punkte: bude, anhang: [verpfeifen, kumpel],
  dinge: [{ id: 'markt-daves-schild', name: 'Daves Schild', bild: 'ibiza-welt/markt/schild', stapel: 1, tags: ['diebesgut', 'markt-g-deko'], hehler: 90, text: '„Dave’s Beds“. Handgemalt, mit Herz über dem i, wo keins ist.' }],
  schlangen: [{ id: 'markt-dave-platz', name: 'Daves Stand', kopf: { karte: 'out', at: [67, 102] }, laenge: 1, takt: 240 }], // eine Schlange aus ihm allein hält ihn genau neben dem Stand; „dran“ ist er nach vier Stunden: Mittag, Feierabend
  ereignisse: [{ id: RABATT, name: 'Dave unterbietet', text: '„Beds! Only fifteen!“ Dave hat eine Trillerpfeife.', chance: 0, dauer: 45 }, { id: WEG, name: 'Daves Stand bleibt zu', text: 'Daves Stand am Pool ist zu.', chance: 0, dauer: 600 }] };
export const DAVE_TEXT = { neutral: 'Dave: jeder für sich.', krieg: 'Dave: Krieg. Er unterbietet und telefoniert.', partner: 'Dave: Partner, 30 Prozent.', weg: 'Dave: zu.' };
