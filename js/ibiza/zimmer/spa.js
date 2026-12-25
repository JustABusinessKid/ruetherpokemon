// Ibiza-Welt, Paket „zimmer“, Punkt 9: Zentropia (Spa) und Fitnessraum. Erholung mit Reihenfolge: duschen, schwitzen, abkühlen, ruhen.
// Wer es falsch macht, merkt es (Kreislauf, kalt ohne Grund, klebt an der Liege). Der Saunameister setzt die Regeln durch. Viktor kommt
// nicht in die Sauna, bevor er geduscht hat: zimmer-geduscht (feste Kennung) gilt mit Viktor im Team nur, wenn auch er unter der Dusche war.
import { hhmm, minuten, lege, trage, wirke, jeder, ziele } from '../kern.js';
import { P, m, zahl, setze, sag, garnitur, merkeAn, ding, nurEiner } from './gemein.js';

const AUFGUSS = ['11:00', '15:00', '18:30'], KURS = ['09:00', '17:30'];
const aufgussText = k => { const n = AUFGUSS.find(z => minuten(z) > k.l.min); return k.l.ereignisse.includes('zimmer-aufguss') ? 'Jetzt. Die Tür ist gleich zu.' : n ? `Der nächste Aufguss ist um ${n}. Eukalyptus. Pünktlich sein, die Tür bleibt zu.` : 'Für heute ist aufgegossen. Morgen um elf, um drei und um halb sieben.'; };
const S = e => ({ sammle: { 'zimmer-spa': `zimmer-s-${e}` } });
const WASCH = ['strand-eingecremt', 'zimmer-oel']; // Wasser wäscht die Creme ab

// ---------- Duschen (Umkleide, Garten, eigenes Zimmer): mit Viktor ein Drama ----------
const rein = text => ({ sagt: text, wirkung: { zaehle: 'zimmer-viktor-dusche', flagWeg: 'zimmer-viktor-nein', ruf: { familie: 1 }, tagebuch: 'Viktor hat geduscht. Datum merken.' }, tun: { aktivitaet: 'zimmer-duschen' } });
const nein = (text, x = {}) => ({ sagt: text, wirkung: { flag: { 'zimmer-viktor-nein': '+1' }, laune: -2, ...x } });
const viktorSteht = k => ['Viktor steht vor der Dusche wie vor einem Abgrund. „Wasser. Von oben. Freiwillig.“', 'Viktor mustert den Duschkopf. „Der schaut mich an.“', 'Viktor: „Ich habe 2019 geduscht. Das hält.“'][Math.min(2, zahl(k, 'viktor-nein'))];
export const DUSCH_REDE = [
  { wenn: { team: 'viktor', ohne: ['zimmer-geduscht'] }, sagt: viktorSteht, wahl: [
    { text: '„Danach riechst du nach Erfolg.“', chance: { basis: 0.35, ruf: { familie: 0.02 }, wert: { laune: 0.002 } },
      gut: rein('Viktor überlegt. „Erfolg riecht also nach Kiefernnadel.“ Er geht rein.'), schlecht: nein('„Ich rieche bereits nach Erfolg.“ Viktor verschränkt die Arme.') },
    { text: '„Die Deutsche Bank duscht auch.“', wenn: { nicht: { team: 'christian' } }, chance: { basis: 0.4 },
      gut: rein('„Deutsche Bank ist kein Geringverdiener.“ Viktor nickt und geht unter den Strahl. Mit Würde.'), schlecht: nein('„Ungeschlagene Argumentationslogik: Wer nicht nass wird, muss sich nicht abtrocknen.“') },
    { text: 'Christian soll es ihm vorrechnen', wenn: { team: 'christian' }, chance: { basis: 0.7 },
      gut: rein('Christian: „Ich als Vice President: täglich. Rendite plus 70 Prozent.“ Viktor geht rein.'), schlecht: nein('Christian rechnet. Viktor rechnet dagegen. Es steht unentschieden, und trocken.', { dauert: 5 }) },
    { text: 'Ein Dosenbier für danach', kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Du hast kein Dosenbier.', chance: { basis: 0.8 },
      gut: rein('Viktor nimmt die Dose mit unter die Dusche. „Zur Sicherheit.“'), schlecht: nein('Viktor trinkt das Bier. Vor der Dusche. „Danke.“', { dauert: 10 }) },
    { text: 'Einfach reinschieben', chance: { basis: 0.5, zustand: { 'zimmer-pump': 0.25, betrunken: -0.15 } },
      gut: { sagt: 'Viktor steht unter dem Strahl und schreit, als wäre es Säure. Geduscht ist geduscht.', tun: { aktivitaet: 'zimmer-duschen' },
        wirkung: { zaehle: 'zimmer-viktor-dusche', flagWeg: 'zimmer-viktor-nein', ruf: { familie: -2 }, zustand: { 'zimmer-viktor-sauer': 120 }, tagebuch: 'Viktor unter die Dusche geschoben. Er redet nicht mehr mit uns.' } },
      schlecht: nein('Viktor hält sich am Türrahmen fest. Jetzt sind alle nass, nur er nicht.', { nass: 55, ruf: { personal: -1 }, effekt: { art: 'spritzt', gruppe: true } }) },
    { text: 'Hildegard anrufen', wenn: { eins: [{ team: 'hildegard' }, { flag: { 'zimmer-viktor-nein': 2 } }] },
      sagt: '„Viktor! Dusche! Jetzt!“ Man hört es bis in den Ruheraum. Viktor geht. Wortlos.', wirkung: { zaehle: 'zimmer-viktor-dusche', flagWeg: 'zimmer-viktor-nein', ruf: { familie: 1 }, tagebuch: 'Hildegard hat Viktor unter die Dusche befohlen. Es hat vier Sekunden gedauert.' }, tun: { aktivitaet: 'zimmer-duschen' } },
    { text: 'Heute nicht', sagt: 'Viktor atmet auf. Die Sauna bleibt zu.' }] },
  { wenn: { zustand: 'zimmer-geduscht' }, sagt: 'Noch frisch geduscht. Mehr wäre Verschwendung.', wahl: [{ text: 'Trotzdem duschen', tun: { aktivitaet: 'zimmer-duschen' } }, { text: 'Stimmt' }] },
  { sagt: 'Eine Dusche. Warm, kalt oder Regenwald.', wahl: [{ text: 'Duschen', tun: { aktivitaet: 'zimmer-duschen' } }, { text: 'Später' }] },
];

// ---------- Anwendungen mit Termin ----------
// Am Empfang buchen (Sats oder Gutschein), zur Zeit im Behandlungsraum sein. Wer nicht kommt, hat bezahlt, und der nächste Termin dauert.
const ANW = [
  { id: 'massage', name: 'Klassische Massage', preis: 1500, raum: 1, min: 30, wirkt: { erholung: 60 }, ende: { zustand: { 'zimmer-massiert': 300 }, flagWeg: 'zimmer-muskelkater', laune: 8 }, text: 'Die Masseurin findet Stellen, von denen du nichts wusstest.' },
  { id: 'steine', name: 'Heiße Steine', preis: 2200, raum: 1, min: 30, wirkt: { erholung: 44, kater: -90 }, ende: { zustand: { 'zimmer-tiefenentspannt': 180 }, laune: 6 }, text: 'Warme Steine auf dem Rücken. Einer liegt genau auf dem Handy-Nerv.' },
  { id: 'gurke', name: 'After-Sun-Packung', preis: 1200, raum: 2, min: 20, wirkt: { sonne: -165, erholung: 24 }, ende: { laune: 4 }, text: 'Kalte Packung, Gurke auf den Augen. Es zischt leise.' },
  { id: 'kur', name: 'Katerkur „Morgen danach“', preis: 1800, raum: 2, min: 20, wirkt: { kater: -260, erholung: 18 }, ende: { satt: -8, laune: 5 }, text: 'Dunkler Raum, kaltes Tuch, niemand spricht. Genau richtig.' },
];
const termin = k => (m(k, 'termin-was') && m(k, 'termin-tag') === k.l.tag ? { was: m(k, 'termin-was'), um: zahl(k, 'termin-um'), A: ANW.find(a => a.id === m(k, 'termin-was')) } : null);
const status = k => { const t = termin(k); return !t ? null : k.l.min < t.um - 5 ? 'frueh' : k.l.min <= t.um + 25 ? 'jetzt' : 'spaet'; };
function buche(k, A) {
  const um = Math.min(1230, Math.ceil((k.l.min + 15 + Math.min(40, k.zaehle('spa') * 5) + Math.min(2, zahl(k, 'noshow')) * 30) / 30) * 30); // spätestens 20:30, das Spa schließt um neun
  setze(k, 'termin-was', A.id); setze(k, 'termin-um', um); setze(k, 'termin-tag', k.l.tag);
  k.zt = `${A.name}: ${hhmm(um)}, Behandlungsraum ${A.raum}. Bitte geduscht und pünktlich. Wer zu spät kommt, hat bezahlt.`;
}
const terminWeg = k => { for (const key of ['termin-was', 'termin-um', 'termin-tag']) setze(k, key, null); delete k.s.einmal['zimmer-liegt']; }; // liegt: solange man auf der Liege liegt, verfällt nichts
// jede Urlaubsminute: verpasste Termine verfallen (mit Folgen)
export function terminTakt(k) {
  if (!m(k, 'termin-was') || (status(k) !== 'spaet' && m(k, 'termin-tag') === k.l.tag) || k.s.einmal['zimmer-liegt'] === k.l.tag) return;
  const A = ANW.find(a => a.id === m(k, 'termin-was'));
  terminWeg(k); setze(k, 'noshow', zahl(k, 'noshow') + 1);
  k.s.ruf.personal = Math.max(-50, (k.s.ruf.personal || 0) - 2);
  sag(k, `Termin verpasst: ${A?.name || 'Anwendung'}. Bezahlt ist bezahlt.`);
}
const liege = raum => ({ id: `zimmer-p-liege-${raum}`, ort: `spa.behandlung-${raum}`, platz: 'geraet', was: 'massageliege', name: `Behandlungsraum ${raum}`, zeichen: 'bett', rede: [
  ...ANW.filter(A => A.raum === raum).flatMap(A => [
    { wenn: [k => status(k) === 'jetzt' && termin(k).was === A.id, { ohne: ['zimmer-geduscht'] }], sagt: 'Die Masseurin hebt eine Augenbraue. „Erst duschen. Ich warte. Kurz.“' },
    { wenn: k => status(k) === 'jetzt' && termin(k).was === A.id, sagt: `${A.name}. Die Liege ist vorgewärmt.`, wahl: [{ text: 'Hinlegen', wirkung: { einmal: 'zimmer-liegt' }, tun: { aktivitaet: `zimmer-a-${A.id}` } }, { text: 'Moment noch' }] }]),
  { wenn: k => status(k) === 'frueh' && termin(k).A?.raum === raum, sagt: k => `Dein Termin ist um ${hhmm(termin(k).um)}. Bis dahin: Ruheraum. Oder Sauna, in der richtigen Reihenfolge.` },
  { wenn: k => !!termin(k) && termin(k).A?.raum !== raum, sagt: k => `Falscher Raum. Dein Termin ist in Behandlungsraum ${termin(k).A.raum}.` },
  { sagt: 'Eine Massageliege, frisch bezogen. Ohne Termin legt sich hier niemand hin. Der Empfang macht welche.' }] });

// ---------- Spind: umziehen ----------
function umziehen(k) {
  const p = P(k);
  let ab = 0;
  jeder(k, wer => { for (const pl of ['oben', 'beine', 'fuss']) { const id = k.s.an[pl]; if (id && !ding(id).tags?.includes('badesachen')) { (p.spind[wer] ||= {})[pl] = id; lege(k.s, pl); ab++; } } });
  const an = garnitur(k, ['badesachen'], [], ['kopf', 'oben', 'beine', 'fuss']);
  if (ab || an.length) wirke({ dauert: 5 }, k);
  k.zt = an.length ? `Im Spind: die Straßensachen. An: ${an.join(', ')}.` : Object.keys(p.spind).length ? 'Straßensachen im Spind. Badesachen hast du keine: Handtuch um die Hüfte. Geht auch.' : 'Du trägst schon, was man hier trägt.';
}
export function zurueck(k) {
  const p = P(k), an = [];
  jeder(k, wer => {
    for (const pl of ['kopf', 'oben', 'beine', 'fuss']) if (k.s.an[pl] && ding(k.s.an[pl]).tags?.includes('badesachen')) lege(k.s, pl);
    for (const id of Object.values({ ...p.spind['*'], ...p.spind[wer] })) if (trage(k.s, id)) an.push(ding(id).name);
    delete p.spind['*']; delete p.spind[wer];
  });
  merkeAn(k);
  k.zt = an.length ? `Wieder an: ${[...new Set(an)].join(', ')}. Der Spind ist leer.` : 'Der Spind ist leer.';
}

const SPIND = [{ text: 'Für das Spa umziehen', wirkung: umziehen, sagt: k => k.zt }, { text: 'Straßensachen wieder anziehen', wenn: k => ziele(k).some(p => P(k).spind[p]) || !!P(k).spind['*'], dauert: 5, wirkung: zurueck, sagt: k => k.zt }];
const EINER = nurEiner(SPIND, 'zieht den Vorhang zu.');

// ---------- Figuren ----------
const aufgussPlan = AUFGUSS.flatMap(z => [{ von: z, ort: 'spa.sauna', wenn: { ereignis: 'zimmer-aufguss' }, tut: 'macht den Aufguss', als: { hand: 'eimer', bewegt: 'winkt' } }, { von: z, ort: 'spa.ostflur', tut: 'passt auf' }]);
export const figuren = [
  { id: 'zimmer-saunameister', name: 'Saunameister', zeigName: true, tags: ['personal', 'saunameister'], look: { hemd: '#FFFFFF', hose: '#FFFFFF', haar: '#E8E0D0', hut: null, brille: false, hand: 'handtuch', handFarbe: '#3FC1B0' },
    tag: [{ von: '05:30', weg: true }, { von: '08:00', ort: 'spa.ostflur', tut: 'passt auf' }, ...aufgussPlan, { von: '21:00', weg: true }],
    nah: [
      { wenn: { team: 'viktor', ohne: ['zimmer-geduscht'] }, r: 4, sagt: 'Moment. Der Herr hinten: erst duschen.', einmal: 'besuch' },
      { wenn: { zustand: 'zimmer-kreislauf' }, r: 4, sagt: 'Hinsetzen. Wasser trinken. Ich hab es gesagt.', einmal: 'tag' },
      { wenn: { traegt: 'zimmer-saunahut' }, r: 4, sagt: 'Ein Hut. Ein Kenner.', einmal: 'tag', wirkung: { ruf: { personal: 1 } } },
      { wenn: { zustand: 'zimmer-aufgeheizt' }, r: 3, sagt: 'Abkühlen. Tauchbecken, geradeaus.', einmal: 'besuch' },
      { r: 3, sagt: ['Ruhe, bitte.', 'Handtuch dabei?', 'Nicht rennen.'], einmal: 'besuch' }],
    plausch: [['Der Aufguss gestern war zu heiß.', 'Der war genau richtig. Sie waren zu weich.'], ['Darf man im Ruheraum schnarchen?', 'Man darf. Man sollte nicht.']],
    rede: [
      { wenn: { tut: 'macht den Aufguss' }, sagt: 'Psst. Aufguss. Reinsetzen oder draußen bleiben.' },
      { wenn: { team: 'viktor', ohne: ['zimmer-geduscht'] }, sagt: 'Der Herr dort duscht vorher. Ich kontrolliere das. Ich habe Zeit, ich habe einen Stuhl.', wahl: [
        { text: 'Und wenn er nur zuschaut?', sagt: 'Zuschauen ist Dampfbad. Da gilt dasselbe.' }, { text: 'Wo sind die Duschen?', sagt: 'Umkleide, rechts. Zwei Stück. Eine reicht. Viel Erfolg.' }] },
      { wenn: { zaehler: { 'zimmer-viktor-dusche': 1 }, team: 'viktor' }, einmal: 'tag', sagt: 'Der Herr hat geduscht. Ich habe es ins Buch eingetragen. Mit Datum und Zeugen.', wirkung: { ruf: { personal: 1 } } },
      { sagt: ['Sauna neunzig Grad, Dampfbad fünfundvierzig, Tauchbecken zwölf. Fragen?', 'Handtuch unter alle Körperteile. Alle.', 'Duschen, schwitzen, abkühlen, ruhen. Nicht umgekehrt.'], wahl: [
        { text: 'Wann ist Aufguss?', sagt: aufgussText },
        { text: 'Was passiert, wenn man die Reihenfolge ändert?', sagt: 'Zweimal schwitzen ohne Abkühlen: Kreislauf. Tauchbecken ohne Schwitzen: sinnlos kalt. Liege ohne Abkühlen: Sie kleben fest. Alles schon gesehen.' },
        { text: 'Dosenbier anbieten', wenn: { hat: 'dosenbier' }, kostet: { dosenbier: 1 }, sagt: 'Im Spa? Das nehme ich an mich. Als Beweisstück.', wirkung: { ruf: { personal: -1 } } },
        { text: 'Darf ich auch mal aufgießen?', chance: { basis: 0.08, ruf: { personal: 0.03 }, traegt: { 'zimmer-saunahut': 0.35 } },
          gut: { sagt: 'Mit dem Hut? Na gut. Eine Kelle. Ich schaue zu.', wirkung: { ...S('kelle'), laune: 6, ruf: { personal: 1 }, dauert: 3, effekt: { art: 'steigt', was: 'rauch', ort: 'spa.sauna', n: 8 } } }, schlecht: { sagt: 'Der Aufguss ist Chefsache.' } },
        { text: 'Alles klar' }] }] },
  { id: 'zimmer-empfang', name: 'Empfang Zentropia', zeigName: true, tags: ['personal'], look: { hemd: '#FFFFFF', hose: '#3FC1B0', haar: '#6B4A2A', hut: null, brille: false },
    tag: [{ von: '05:30', weg: true }, { von: '07:50', ort: 'spa.empfang', platz: 'personal', tut: 'steht am Empfang' }, { von: '21:00', weg: true }],
    nah: [{ wenn: { zustand: 'zimmer-verschwitzt' }, r: 4, sagt: 'Die Duschen sind hinten rechts. Nur als Hinweis.', einmal: 'tag' }, { wenn: { zustand: 'sonnenbrand' }, r: 4, sagt: 'Oh. Für Sie hätten wir die After-Sun-Packung.', einmal: 'tag' },
      { wenn: { zustand: 'verkatert' }, r: 4, sagt: 'Sie sehen nach Katerkur aus. Wir haben eine.', einmal: 'tag' }, { r: 3, sagt: ['Willkommen im Zentropia. Leise, bitte.', 'Handtücher gibt es hier.'], einmal: 'besuch' }],
    plausch: [['Ist die Sauna gemischt?', 'Gemischt und beaufsichtigt.']],
    rede: [{ sagt: k => (termin(k) ? `Ihr Termin: ${termin(k).A.name} um ${hhmm(termin(k).um)}, Behandlungsraum ${termin(k).A.raum}.` : zahl(k, 'noshow') ? 'Ah. Der Gast, der Termine bucht und dann nicht kommt. Heute dauert es länger.' : 'Zentropia. Becken, Sauna, Dampfbad, Anwendungen. Die Handtücher sind gezählt.'), wahl: [
      ...ANW.flatMap(A => [
        { text: `${A.name} buchen (${A.preis} Sats)`, wenn: [{ nicht: { flag: 'zimmer-termin-was' } }, { zeit: ['07:50', '19:30'] }], kostet: { sats: A.preis }, pleite: 'Dafür reichen die Sats nicht.', wirkung: k => buche(k, A), sagt: k => k.zt },
        { text: `${A.name} mit Gutschein`, wenn: [{ nicht: { flag: 'zimmer-termin-was' } }, { zeit: ['07:50', '19:30'] }, { hat: 'zimmer-gutschein' }], kostet: { 'zimmer-gutschein': 1 }, wirkung: k => buche(k, A), sagt: k => k.zt }]),
      { text: 'Termin absagen (halbes Geld zurück)', wenn: k => status(k) === 'frueh', wirkung: k => { const A = termin(k).A; terminWeg(k); k.env?.sats?.add?.(Math.round(A.preis / 2)); }, sagt: 'Storniert. Die Hälfte bleibt hier. Für die vorgewärmte Liege.' },
      { text: 'Ein Handtuch, bitte', wenn: { einmal: 'zimmer-spa-tuch', nicht: { hat: { handtuch: 2 } } }, wirkung: { gib: { handtuch: 1 }, einmal: 'zimmer-spa-tuch' }, sagt: 'Eins pro Gast und Tag. Wir zählen.' },
      { text: 'Bademantel leihen (500 Sats Pfand)', wenn: k => !k.s.tasche['zimmer-bademantel'] && !P(k).schrank['zimmer-bademantel'], kostet: { sats: 500 }, pleite: 'Ohne Pfand kein Mantel.',
        wirkung: { gib: { 'zimmer-bademantel': 1 }, sammle: { 'zimmer-garderobe': 'zimmer-bademantel' }, flag: 'zimmer-pfand' }, sagt: 'Größe passt allen. Zurückbringen, dann gibt es das Pfand wieder.' },
      { text: 'Bademantel zurückgeben', wenn: [{ flag: 'zimmer-pfand', hat: 'zimmer-bademantel' }, { nicht: { traegt: 'zimmer-bademantel' } }], wirkung: { nimm: { 'zimmer-bademantel': 1 }, sats: 500, flagWeg: 'zimmer-pfand' }, sagt: 'Danke. Der kommt in die Wäscherei. Zu den anderen vierhundert.' },
      { text: 'Wie geht das hier?', sagt: 'Umkleide, duschen, schwitzen, abkühlen, ruhen. In dieser Reihenfolge. Straßenkleidung bleibt im Spind. Der Saunameister sieht alles.' },
      { text: 'Wann ist Aufguss?', sagt: aufgussText },
      { text: 'Zentropia-Runde ansehen', tun: { album: 'zimmer-spa' } },
      { text: 'Danke' }] }] },
  { id: 'zimmer-masseurin', name: 'Masseurin', zeigName: true, tags: ['personal'], look: { hemd: '#3FC1B0', hose: '#FFFFFF', haar: '#1E1E22', hut: null, brille: false },
    tag: [{ von: '05:30', weg: true }, { von: '08:30', ort: 'spa.behandlung-1', platz: 'theke', tut: 'wartet auf den nächsten Termin' }, { von: '20:30', weg: true }],
    nah: [{ wenn: { zustand: 'zimmer-muskelkater' }, r: 3, sagt: 'So gehen Sie? Das ist Muskelkater. Ich hätte Termine.', einmal: 'tag' }, { wenn: { zustand: 'zimmer-pump' }, r: 3, sagt: 'Aufgepumpt und verspannt. Das eine kommt vom anderen.', einmal: 'tag' }],
    rede: [{ wenn: k => status(k) === 'jetzt', sagt: 'Sie sind dran. Auf die Liege, Gesicht nach unten, Handy aus.' },
      { wenn: k => status(k) === 'frueh', sagt: k => `Ihr Termin ist um ${hhmm(termin(k).um)}. Ich knete gerade noch jemand anderen.` },
      { sagt: ['Termine macht der Empfang. Ich mache Rücken.', 'Sie stehen schief. Das sehe ich von hier.'] }] },
];

// ---------- Zustände ----------
export const zustaende = {
  'zimmer-geduscht': { name: 'Frisch geduscht', art: 'gut', wirkt: { laune: 1 },
    sprueche: { viktor: ['Ich fühle mich wie ein anderer Mensch. Ich will den alten zurück.', 'Ungeschlagene Argumentationslogik: Wer nass wird, wird wieder trocken. Also wozu.'], hildegard: ['Na siehst du. Tat doch nicht weh.'] } },
  'zimmer-viktor-sauer': { gruppe: true, name: 'Viktor ist beleidigt', art: 'schlecht', wirkt: { laune: -3 }, sprueche: { viktor: ['Das war Freiheitsberaubung. Mit Wasser.', 'Ich sage dazu nichts. Ich sage dazu gar nichts.'] } },
  'zimmer-aufgeheizt': { name: 'Aufgeheizt', art: 'schlecht', wirkt: { erholung: -5, laune: -3 }, sicht: { rot: 0.35 }, tempo: 0.95, sprueche: { alle: ['Ich glühe. Wo war das Tauchbecken?'], viktor: ['Schwitzen ist auch eine Art Dusche.'] } },
  'zimmer-abgekuehlt': { name: 'Abgekühlt', art: 'gut', wirkt: { laune: 3 }, sprueche: { alle: ['Jetzt eine Liege. Und Ruhe.'] } },
  'zimmer-tiefenentspannt': { name: 'Tiefenentspannt', art: 'gut', wirkt: { erholung: 6, laune: 4 }, warte: 0.85, fund: 1.1, tempo: 0.95, tagebuch: 'Einmal alles richtig gemacht: geduscht, geschwitzt, abgekühlt, geruht.',
    sprueche: { alle: ['Mir ist gerade alles recht.'], christian: ['Der Kurs ist mir egal. Bis morgen.'], hildegard: ['Jetzt könnte ich sogar die Engländer ertragen.'], micha: ['Mein Puls ist im Energiesparmodus.'] } },
  'zimmer-kreislauf': { name: 'Kreislauf', art: 'schlecht', wirkt: { laune: -8, erholung: -6 }, sicht: { unscharf: 0.9, hell: 1.15, schwank: 0.3 }, tempo: 0.75, tagebuch: 'Im Spa die Reihenfolge verwechselt. Der Kreislauf hat es gemerkt.',
    sprueche: { alle: ['Ich setz mich kurz. Auf den Boden.'], hildegard: ['Junge, trink was!'] } },
  'zimmer-verschwitzt': { name: 'Verschwitzt', art: 'schlecht', wirkt: { laune: -1 }, sprueche: { alle: ['Ich brauche eine Dusche.'], viktor: ['Jetzt riecht ihr alle wie ich. Willkommen.'] } },
  'zimmer-fit': { name: 'Auf Trab', art: 'gut', tempo: 1.1, wirkt: { laune: 2 }, mal: { kater: 0.8 }, sprueche: { alle: ['Der Urlaub kann kommen. Er ist schon da.'] } },
  'zimmer-pump': { name: 'Aufgepumpt', art: 'gut', wirkt: { laune: 3 }, sprueche: { christian: ['Vice President im Bankdrücken.'], viktor: ['An der Börse nennt man das Bullenmarkt.'], micha: ['Die Arme sind jetzt übertaktet.'] } },
  'zimmer-muskelkater': { name: 'Muskelkater', art: 'schlecht', wenn: k => { const [tag, wer] = String(m(k, 'muskelkater')).split(':'); return +tag === k.l.tag && (!wer || wer.split(',').includes(k.s.wer)); } /* '<tag>:<rüther>,…' = nur die haben ihn (gaeste/sport.js) */, tempo: 0.88, wirkt: { laune: -3 }, tagebuch: 'Muskelkater. Gestern war mehr, als der Körper wusste.', sprueche: { alle: ['Treppen sind heute gestrichen.', 'Massage. Oder nie wieder Sport.'] } },
  'zimmer-massiert': { name: 'Durchgeknetet', art: 'gut', wirkt: { erholung: 5, laune: 2 }, warte: 0.9, tempo: 1.05, sprueche: { christian: ['Die Masseurin hat eine Verspannung gefunden. Sie heißt Deutsche Bank.'], hildegard: ['Die hat Hände wie ein Schraubstock. Gut so.'] } },
};

// ---------- Aktivitäten ----------
const NASS_ENDE = { ende: WASCH, effekt: { art: 'spritzt', gruppe: true } };
const kuehlt = text => ({ wenn: { zustand: 'zimmer-aufgeheizt' }, wirkung: { ende: 'zimmer-aufgeheizt', zustand: { 'zimmer-abgekuehlt': 30 }, erholung: 6, laune: 5, sagt: text } });
const schwitzt = (min, e, x = []) => [
  { wenn: { zustand: ['betrunken', 'voll'] }, wirkung: { zustand: { 'zimmer-kreislauf': 60 }, laune: -6, sagt: 'Schwitzen mit Pegel. Der Raum dreht sich, und zwar gegen dich.' } },
  { wenn: { zustand: 'zimmer-aufgeheizt' }, wirkung: { zustand: { 'zimmer-kreislauf': 45 }, sagt: 'Zweimal schwitzen ohne Abkühlen. Der Kreislauf meldet sich ab.' } },
  { wenn: { zustand: 'pappsatt' }, wirkung: { laune: -4, sagt: 'Mit vollem Magen. Das Buffet schwitzt mit.' } },
  ...x, { wirkung: { zustand: { 'zimmer-aufgeheizt': min }, ...S(e), zaehle: 'zimmer-schwitzen' } }];
const sport = (e, x = {}) => [
  { wenn: { zustand: ['betrunken', 'voll'] }, wirkung: { zustand: { 'zimmer-kreislauf': 30 }, laune: -6, effekt: { art: 'bebt', gruppe: true }, sagt: 'Sport mit Pegel. Das Gerät war schneller.' } },
  { wirkung: { zustand: { 'zimmer-verschwitzt': 120, ...x }, ende: 'zimmer-geduscht', ...S(e), zaehle: 'zimmer-training', merkeBei: { 'familie-stefan': { training: '+1' } } } }];
const anwendung = A => [`zimmer-a-${A.id}`, { form: 'dauer', name: A.name, text: A.text, ort: `spa.behandlung-${A.raum}`, platz: 'geraet', was: 'massageliege', haltung: 'liegt', min: A.min, sek: 8, wirkt: A.wirkt,
  wenn: k => status(k) === 'jetzt' && termin(k).was === A.id, sperre: 'Nur mit Termin. Der Empfang macht welche.',
  ende: [{ wirkung: { ...A.ende, ...S('anwendung'), zaehle: 'zimmer-anwendung', tagebuch: `${A.name} im Zentropia.` } }, { wirkung: k => { terminWeg(k); setze(k, 'noshow', null); } }], abbruch: [{ wirkung: { laune: -2, sagt: 'Mittendrin aufgestanden. Die Masseurin schaut dir nach.' } }, { wirkung: terminWeg }] }];
export const aktivitaeten = {
  'zimmer-duschen': { form: 'dauer', name: 'Duschen', text: 'Wasser von oben.', haltung: 'steht', min: 6, sek: 3, wirkt: { kater: -40, erholung: 20 },
    ende: [{ wirkung: k => setze(k, 'ohne-viktor', (k.alle || k.team).includes('viktor') ? null : 1) }, { wirkung: { zustand: { 'zimmer-geduscht': 180 }, ende: [...WASCH, 'zimmer-verschwitzt'], zaehle: 'zimmer-dusche', effekt: { art: 'spritzt', gruppe: true } } },
      { wenn: { zustand: 'zimmer-aufgeheizt' }, wirkung: { ende: 'zimmer-aufgeheizt', zustand: { 'zimmer-abgekuehlt': 20 }, sagt: 'Kalt abgebraust. Zählt als Abkühlen.' } },
      { wenn: { hat: 'handtuch' }, wirkung: { nass: 15 } }, { wenn: { nicht: { hat: 'handtuch' } }, wirkung: { nass: 60, sagt: 'Kein Handtuch dabei. Lufttrocknen.' } }] },
  'zimmer-sauna': { form: 'dauer', name: 'Sauna', text: 'Neunzig Grad. Niemand redet.', ort: 'spa.sauna', haltung: 'sitzt', min: 15, sek: 6, wirkt: { erholung: 24, kater: -30, satt: -10, pegel: -12 },
    ende: schwitzt(40, 'sauna', [{ wenn: { ereignis: 'zimmer-aufguss' }, wirkung: { erholung: 6, laune: 5, ...S('aufguss'), sagt: 'Aufguss. Eukalyptus. Der Saunameister wedelt, als ginge es um sein Leben.', effekt: { art: 'steigt', was: 'rauch', gruppe: true, n: 8 } } }]), abbruch: { laune: -1 } },
  'zimmer-dampfbad': { form: 'dauer', name: 'Dampfbad', text: 'Man sieht die Hand vor Augen nicht. Auch nicht die anderen. Gut so.', ort: 'spa.dampfbad', platz: 'sitz', min: 10, sek: 5, wirkt: { erholung: 18, sonne: -30, kater: -18 }, ende: schwitzt(25, 'dampf') },
  'zimmer-tauchen': { form: 'dauer', name: 'Tauchbecken', text: 'Zwölf Grad. Einmal unter und wieder raus.', ort: 'spa.tauchbecken', im: 'wasser', min: 3, sek: 3, wirkt: { nass: 900 },
    ende: [kuehlt('Kalt. Sehr kalt. Genau richtig.'), { wenn: { ohne: ['zimmer-aufgeheizt'] }, wirkung: { laune: -6, erholung: -3, sagt: 'Eiskalt, ohne vorher zu schwitzen. Wozu?' } }, { wirkung: { ...NASS_ENDE, ...S('tauch') } }] },
  'zimmer-whirlpool': { form: 'dauer', name: 'Whirlpool', text: 'Es blubbert. Jemand sagt jedes Mal: wie Sekt.', ort: 'spa.whirlpool', im: 'wasser', min: 10, sek: 5, wirkt: { erholung: 30, laune: 18, nass: 600 },
    ende: [{ wenn: { zustand: 'zimmer-aufgeheizt' }, wirkung: { laune: -4, erholung: -4, sagt: 'Aufgeheizt in den warmen Whirlpool. Das kühlt nichts.' } }, { wirkung: { ...NASS_ENDE, ...S('whirl') } }] },
  'zimmer-bahnen': { form: 'dauer', name: 'Bahnen ziehen', text: 'Das Innenbecken. Blau gekachelt, sehr still.', ort: 'spa.beckenhalle', im: 'wasser', min: 15, sek: 6, wirkt: { erholung: 16, satt: -12, nass: 500, kater: -12 },
    ende: [kuehlt('Lauwarm abgekühlt. Zählt, sagt der Saunameister. Knapp.'), { wirkung: { ...NASS_ENDE, ...S('innen') } }] },
  'zimmer-aussenbecken': { form: 'dauer', name: 'Außenbecken', text: 'Das Becken im Garten. Hierher verirrt sich kein Wasserball.', ort: 'zentropia-garten', im: 'wasser', min: 15, sek: 6, wirkt: { erholung: 20, laune: 10, nass: 500, sonne: 8 },
    wenn: { wetter: 'klar', zeit: ['08:00', '21:00'] }, sperre: 'Das Außenbecken ist zu. Wetter oder Uhrzeit.', ende: [kuehlt('Abgekühlt unter freiem Himmel.'), { wirkung: { ...NASS_ENDE, ...S('aussen') } }] },
  ...Object.fromEntries([['zimmer-ruhen', 'spa.ruheraum', 'Eine Liege, eine Decke, kein Empfang.'], ['zimmer-beckenruhe', 'spa.beckenhalle', 'Eine Liege am Becken. Das Wasser gluckst.']].map(([id, ort, text]) => [id, { form: 'dauer', name: 'Ruhen', text, ort, platz: 'liege', min: 20, sek: 6, wirkt: { erholung: 24 },
    ende: [{ wenn: { zustand: 'zimmer-abgekuehlt' }, wirkung: { erholung: 22, ende: 'zimmer-abgekuehlt', zustand: { 'zimmer-tiefenentspannt': 240 }, zaehle: 'zimmer-saunagang', sagt: 'Geduscht, geschwitzt, abgekühlt, geruht. So war das gedacht.' } },
      { wenn: { zustand: 'zimmer-aufgeheizt' }, wirkung: { laune: -4, erholung: -6, sagt: 'Ungekühlt auf die Liege. Du klebst fest.' } }, { wirkung: { ...S('ruhe'), effekt: { art: 'steigt', was: 'z', gruppe: true } } }] },])),
  'zimmer-tagesbett': { form: 'dauer', name: 'Tagesbett', text: 'Vier Pfosten, weißer Stoff, ein Vorhang gegen die Welt.', ort: 'zentropia-garten', platz: 'tagesbett', min: 30, sek: 6, wirkt: { erholung: 36, sonne: 14 }, wenn: { wetter: 'schoen' }, sperre: 'Die Polster sind nass.',
    ende: [{ wenn: { zustand: 'zimmer-abgekuehlt' }, wirkung: { ende: 'zimmer-abgekuehlt', zustand: { 'zimmer-tiefenentspannt': 240 }, zaehle: 'zimmer-saunagang' } }, { wirkung: S('tagesbett') }] },
  'zimmer-laufband': { form: 'dauer', name: 'Laufband', text: 'Laufen, ohne anzukommen. Mit Blick auf den Parkplatz.', ort: 'gym.cardio', platz: 'geraet', was: 'laufband', haltung: 'steht', min: 20, sek: 6, wirkt: { satt: -30, erholung: -12, laune: 15, kater: -30 }, ende: sport('laufband', { 'zimmer-fit': 240 }), abbruch: { laune: -1 } },
  'zimmer-rad': { form: 'dauer', name: 'Ergometer', text: 'Stufe drei. Die Anzeige behauptet 40 Kalorien.', ort: 'gym.cardio', platz: 'geraet', was: ['crosstrainer', 'ergometer'], haltung: 'sitzt', min: 20, sek: 6, wirkt: { satt: -24, erholung: -8, laune: 12, kater: -24 }, ende: sport('rad', { 'zimmer-fit': 180 }) },
  'zimmer-hantelbank': { form: 'dauer', name: 'Hantelbank', text: 'Langsam, bis nichts mehr geht. Dann noch einmal.', ort: 'gym', platz: 'geraet', was: 'hantelbank', haltung: 'liegt', min: 15, sek: 6, wirkt: { satt: -20, erholung: -16, laune: 20 },
    ende: [...sport('kraft', { 'zimmer-pump': 180 }), { wirkung: { zaehle: 'zimmer-kraft' } }] },
  'zimmer-dehnen': { form: 'dauer', name: 'Dehnen', text: 'Auf der Matte. Es knackt, das gehört so.', ort: 'gym.freihanteln', haltung: 'sitzt', min: 10, sek: 5, wirkt: { erholung: 24 }, ende: { flagWeg: 'zimmer-muskelkater', laune: 3, ...S('matte'), sagt: 'Gedehnt. Was vorher wehtat, tut jetzt anders weh.' } },
  'zimmer-spinning': { form: 'dauer', name: 'Spinning', text: 'Neun Räder auf der Terrasse. Keines fährt weg.', ort: 'spa.spinning', platz: 'geraet', was: 'spinning-rad', haltung: 'sitzt', min: 30, sek: 8, wirkt: { satt: -36, erholung: -14, laune: 20, kater: -40 },
    ende: [{ wenn: { ereignis: 'zimmer-spinning' }, wirkung: { laune: 6, ...S('kurs'), sagt: 'Im Kurs mitgefahren. Die Musik war schneller als du.' } }, ...sport('spinning', { 'zimmer-fit': 240 })] },
  ...Object.fromEntries(ANW.map(anwendung)),
};

// ---------- Teebar im Ruheraum ----------
export const karten = {
  'zimmer-teebar': { name: 'Teebar im Ruheraum', ort: 'spa.ruheraum', ai: true, warte: 0.3, art: 'spa', text: 'Selbstbedienung. Flüstern.', posten: [
    { id: 'zimmer-tee', name: 'Kräutertee', text: 'Schmeckt nach Wiese. Hilft gegen gestern und gegen Kreislauf.', wirkung: { kater: -10, erholung: 2, ende: 'zimmer-kreislauf' } },
    { id: 'zimmer-ingwer', name: 'Ingwerwasser', text: 'Scharf und kalt.', wirkung: { kater: -6, laune: 2, ende: 'zimmer-kreislauf' } },
    { id: 'zimmer-obst', name: 'Trockenobst', text: 'Aprikosen. Jemand hat alle Feigen herausgesucht.', wirkung: { satt: 8 } }] },
};

// ---------- Sammlung: Zentropia-Runde ----------
const E = (id, name, text, hinweis, geheim = false) => ({ id: `zimmer-s-${id}`, name, text, hinweis, geheim });
export const sammlungen = {
  'zimmer-spa': { name: 'Zentropia-Runde', text: 'Jede Station im Spa und im Fitnessraum einmal.', eintraege: [
    E('sauna', 'Sauna', 'Neunzig Grad ausgesessen.', 'Hinter der Umkleide. Erst duschen.'), E('aufguss', 'Aufguss', 'Dabei gewesen, als gewedelt wurde.', 'Um elf, um drei, um halb sieben in der Sauna sitzen.'),
    E('dampf', 'Dampfbad', 'Nichts gesehen. Viel geschwitzt.', 'Neben der Sauna.'), E('tauch', 'Tauchbecken', 'Zwölf Grad überlebt.', 'Das kleine Becken beim Ruheraum.'),
    E('whirl', 'Whirlpool', 'Wie Sekt, nur außen.', 'Am Ostflur.'), E('innen', 'Innenbecken', 'Bahnen gezogen.', 'Die Beckenhalle.'), E('aussen', 'Außenbecken', 'Geschwommen, wo keiner planscht.', 'Im Garten des Zentropia, bei gutem Wetter.'),
    E('ruhe', 'Ruheraum', 'Zwanzig Minuten gar nichts.', 'Die freie Liege im Ruheraum.'), E('tagesbett', 'Tagesbett', 'Hinter dem Vorhang verschwunden.', 'Im Garten des Zentropia, bei Sonne.'),
    E('anwendung', 'Anwendung', 'Mit Termin. Pünktlich. Geduscht.', 'Am Empfang buchen, zur Zeit im Behandlungsraum sein.'), E('laufband', 'Laufband', 'Gelaufen, ohne anzukommen.', 'Im Fitnessraum.'),
    E('rad', 'Ergometer', 'Vierzig Kalorien. Laut Anzeige.', 'Im Fitnessraum.'), E('kraft', 'Hantelbank', 'Bis nichts mehr ging.', 'Im Fitnessraum, hinten.'), E('matte', 'Matte', 'Gedehnt, bis es knackte.', 'Bei den Freihanteln.'),
    E('spinning', 'Spinning-Rad', 'Auf der Terrasse gestrampelt.', 'Die Terrasse am Spa.'), E('kurs', 'Spinning-Kurs', 'Im Kurs mitgefahren.', 'Um neun und um halb sechs auf einem Rad sitzen.', true),
    E('kelle', 'Die Kelle', 'Der Saunameister hat dich aufgießen lassen.', 'Der Saunameister respektiert Hüte. Und er sieht nicht alles.', true)],
    belohnung: [{ ab: 4, text: 'Vier Stationen: ein Gutschein', wirkung: { gib: { 'zimmer-gutschein': 1 } } }, { ab: 9, text: 'Neun Stationen', wirkung: { sats: 1500, ruf: { personal: 3 } } },
      { alle: true, text: 'Die ganze Runde', wirkung: { sats: 4000, gib: { 'zimmer-saunahut': 1 }, sammle: { 'zimmer-garderobe': 'zimmer-saunahut' }, tagebuch: 'Jede Station im Zentropia. Der Saunameister hat genickt.' } }] },
};

// ---------- Orte ----------
const SAUNAREGEL = [
  { wenn: { eins: [{ nicht: { team: 'viktor' } }, { zustand: 'zimmer-geduscht' }] }, sonst: 'Viktor kommt erst rein, wenn er geduscht hat.', wer: 'zimmer-saunameister' },
  { wenn: { zustand: 'zimmer-geduscht' }, sonst: 'Erst duschen. Dann schwitzen. In dieser Reihenfolge.', wer: 'zimmer-saunameister' },
  { wenn: { nicht: { traegt: [{ tag: 'lange-hose' }, 'zimmer-schuhe', 'zimmer-sakko'] } }, sonst: 'In Straßenkleidung zum Schwitzen? Die Umkleide ist nebenan.', wer: 'zimmer-saunameister' }];
export const orte = {
  spa: { offen: [['08:00', '21:00']], zu: 'Zentropia hat zu. Geöffnet von acht bis neun.', zugang: [{ wenn: { ohne: ['voll'] }, sonst: 'So kommst du nicht ins Spa. Morgen wieder.', wer: 'zimmer-empfang' }],
    wirkt: { erholung: 3 }, klang: [{ musik: { bpm: 52, noten: [60, 0, 67, 0, 64, 0, 72, 0], form: 'sine', laut: 0.2 }, rauschen: { laut: 0.12, tief: 500, welle: 0.1 } }] },
  'spa.sauna': { dicht: true, zugang: [...SAUNAREGEL, { wenn: { hat: 'handtuch' }, sonst: 'Ohne Handtuch kein Platz. Der Empfang hat welche.', wer: 'zimmer-saunameister' }], klang: [{ rauschen: { laut: 0.3, tief: 300 } }] },
  'spa.dampfbad': { dicht: true, zugang: SAUNAREGEL, klang: [{ rauschen: { laut: 0.4, hoch: 2000 } }] },
  'spa.spinning': { klang: [{ wenn: { ereignis: 'zimmer-spinning' }, musik: { bpm: 140, noten: [57, 57, 64, 57, 60, 57, 64, 67], form: 'square', laut: 0.35 } }] },
  gym: { offen: [['06:00', '22:00']], zu: 'Der Fitnessraum hat zu. Geöffnet von sechs bis zehn.', klang: [{ musik: { bpm: 128, noten: [48, 0, 48, 55, 48, 0, 51, 55], form: 'square', laut: 0.25 } }] },
  'zentropia-garten': { wirkt: { erholung: 3 }, klang: [{ rauschen: { laut: 0.2, tief: 800, welle: 0.15 } }] },
};
export const ereignisse = [
  { id: 'zimmer-aufguss', name: 'Aufguss in der Sauna', text: 'Zentropia: Aufguss in der Sauna.', um: AUFGUSS, dauer: 15, wirkung: [{ wenn: { ort: 'spa' }, wirkung: { effekt: { art: 'steigt', was: 'rauch', ort: 'spa.sauna', n: 8 } } }] },
  { id: 'zimmer-spinning', name: 'Spinning-Kurs', text: 'Auf der Terrasse am Spa beginnt der Spinning-Kurs.', um: KURS, dauer: 30 },
];
// Der Saunameister sieht, wer in Straßenkleidung oder mit Pegel im Nassbereich steht
export const wachen = [{ id: 'zimmer-saunaregeln', figur: 'zimmer-saunameister', orte: ['spa.beckenhalle', 'spa.whirlpool', 'spa.tauchbecken', 'spa.ruheraum', 'spa.ostflur'],
  wenn: { eins: [{ traegt: [{ tag: 'lange-hose' }, 'zimmer-schuhe', 'zimmer-sakko'] }, { zustand: ['betrunken', 'voll'] }] }, ausser: { nicht: { einmal: 'zimmer-geduldet' } }, r: 6, frist: 2, pause: 40, ruft: 'Moment!',
  folge: { wirkung: { ruf: { personal: -1 } }, rede: [
    { wenn: { zustand: ['betrunken', 'voll'] }, sagt: 'Mit dem Pegel im Nassbereich? Das Spa ist für heute vorbei.', wahl: [
      { text: 'Ich bin nur müde.', chance: { basis: 0.15, ruf: { personal: 0.02 } }, gut: { sagt: 'Müde. Soso. Ruheraum, und zwar leise.', wirkung: { einmal: 'zimmer-geduldet' } }, schlecht: { sagt: 'Müde sieht anders aus. Raus.', wirkung: { versetze: { ort: 'spa.empfang', platz: 'theke' }, ruf: { personal: -2 } } } },
      { text: 'Ich gehe ja schon.', wirkung: { versetze: { ort: 'spa.empfang', platz: 'theke' } } }] },
    { sagt: 'Straßenkleidung im Nassbereich. Hausordnung, Absatz zwei.', wahl: [
      { text: 'Ich ziehe mich um.', sagt: 'Umkleide. Ich begleite Sie. Mit Blick.', wirkung: { versetze: { ort: 'spa.umkleide', platz: 'spind' } } },
      { text: 'Das ist Bademode.', chance: { basis: 0.15, traegt: { weiss: 0.25 } }, gut: { sagt: 'Weiß und lang. Könnte ein Saunakilt sein. Weitergehen.', wirkung: { einmal: 'zimmer-geduldet' } },
        schlecht: { sagt: 'Bademode hat keine Bügelfalte.', wirkung: { versetze: { ort: 'spa.umkleide', platz: 'spind' }, ruf: { personal: -1 } } } }] }] } }];
export const nacht = [{ wenn: { heute: { 'zimmer-kraft': 2 } }, wirkung: k => setze(k, 'muskelkater', k.l.tag) }];
export const umwelt = [{ wenn: { ort: 'spa.sauna', zustand: 'zimmer-aufgeheizt' }, wirkt: { erholung: -10 } }];

// ---------- Stellen ----------
const start = (id, ort, platz, name, zeichen, akt, x = {}) => ({ id, ort, platz, name, zeichen, tun: { aktivitaet: akt }, ...x });
const wasser = { wirkung: [{ wenn: { einmal: 'zimmer-wasser' }, wirkung: { kater: -6, einmal: 'zimmer-wasser' } }, { wirkung: { ende: 'zimmer-kreislauf', laune: 1 } }], sagt: 'Ein Becher Wasser. Der Kreislauf bedankt sich.' };
export const punkte = [
  { id: 'zimmer-p-spind', ort: 'spa.umkleide', platz: 'spind', jede: true, name: 'Spind', zeichen: 'tuer', klein: true, ohneMerk: true, rede: [{ sagt: 'Ein Spind. Die Nummer merkt man sich bis zur Tür.', wahl: [...SPIND, EINER[0], { text: 'Nur schauen' }] }, ...EINER.slice(1)] },
  { id: 'zimmer-p-dusche', ort: 'spa.umkleide', platz: 'dusche', jede: true, name: 'Dusche', zeichen: 'tropfen', ohneMerk: true, rede: DUSCH_REDE },
  { id: 'zimmer-p-gartendusche', ort: 'zentropia-garten', platz: 'dusche', jede: true, name: 'Gartendusche', zeichen: 'tropfen', klein: true, ohneMerk: true, rede: DUSCH_REDE },
  { id: 'zimmer-p-sauna', ort: 'spa.sauna', at: [29, 11], name: 'Saunabank', zeichen: 'stern', tun: { aktivitaet: 'zimmer-sauna' } }, // oben auf der Bank sitzen schon drei, davor ist Platz
  { id: 'zimmer-p-ofen', ort: 'spa.sauna', platz: 'geraet', was: 'saunaofen', name: 'Saunaofen', zeichen: 'tropfen', klein: true, ohneMerk: true, rede: [{ sagt: 'Der Ofen. Daneben ein Eimer und eine Kelle. Darüber ein Schild: Nur der Saunameister.', wahl: [
    { text: 'Heimlich aufgießen', wenn: { einmal: 'zimmer-kelle' }, chance: { basis: 0.35, traegt: { 'zimmer-saunahut': 0.3 }, zustand: { betrunken: -0.25 } }, dauert: 3, wirkung: { einmal: 'zimmer-kelle' },
      gut: { sagt: 'Es zischt. Drei Fremde nicken anerkennend. Keiner hat etwas gesehen, es ist zu viel Dampf.', wirkung: { ...S('kelle'), laune: 6, effekt: { art: 'steigt', was: 'rauch', n: 8 } } },
      schlecht: { sagt: 'Halbe Flasche Eukalyptus. Alle husten. Draußen räuspert sich der Saunameister.', wirkung: { ruf: { personal: -2 }, laune: -3, effekt: { art: 'steigt', was: 'rauch', n: 12 }, komm: ['saunameister'] } } },
    { text: 'Finger weg' }] }] },
  start('zimmer-p-dampfbad', 'spa.dampfbad', 'sitz', 'Dampfbad', 'stern', 'zimmer-dampfbad', { i: 1 }),
  start('zimmer-p-tauchbecken', 'spa.tauchbecken', 'becken', 'Tauchbecken', 'tropfen', 'zimmer-tauchen'),
  start('zimmer-p-whirlpool', 'spa.whirlpool', 'einstieg', 'Whirlpool', 'tropfen', 'zimmer-whirlpool'),
  start('zimmer-p-becken', 'spa.beckenhalle', 'einstieg', 'Innenbecken', 'tropfen', 'zimmer-bahnen'),
  start('zimmer-p-ruheliege', 'spa.ruheraum', 'liege', 'Ruheliege', 'bett', 'zimmer-ruhen', { i: 2 }),
  start('zimmer-p-beckenliege', 'spa.beckenhalle', 'liege', 'Liege am Becken', 'bett', 'zimmer-beckenruhe', { jede: true, klein: true }),
  { id: 'zimmer-p-teebar', ort: 'spa.ruheraum', platz: 'theke', i: 0, name: 'Teebar', zeichen: 'glas', klein: true, tun: { karte: 'zimmer-teebar' } },
  liege(1), liege(2),
  start('zimmer-p-aussenbecken', 'zentropia-garten', 'einstieg', 'Außenbecken', 'tropfen', 'zimmer-aussenbecken', { jede: true, klein: true }),
  start('zimmer-p-tagesbett', 'zentropia-garten', 'tagesbett', 'Tagesbett', 'bett', 'zimmer-tagesbett', { jede: true, klein: true }),
  start('zimmer-p-spinning', 'spa.spinning', 'geraet', 'Spinning-Rad', 'stern', 'zimmer-spinning', { was: 'spinning-rad', jede: true, klein: true }),
  { id: 'zimmer-p-spender', ort: 'spa.spinning', platz: 'geraet', was: 'wasserspender', name: 'Wasserspender', zeichen: 'glas', klein: true, tun: wasser },
  start('zimmer-p-laufband', 'gym.cardio', 'geraet', 'Laufband', 'stern', 'zimmer-laufband', { was: 'laufband', jede: true, klein: true }),
  start('zimmer-p-rad', 'gym.cardio', 'geraet', 'Ergometer', 'stern', 'zimmer-rad', { was: ['crosstrainer', 'ergometer'], jede: true, klein: true }),
  { id: 'zimmer-p-hantelbank', ort: 'gym', platz: 'geraet', was: 'hantelbank', jede: true, name: 'Hantelbank', zeichen: 'stern', klein: true, ohneMerk: true, rede: [
    { wenn: { merk: { 'familie-stefan.n': 1 } }, sagt: 'Eine Hantelbank. Stefan hat erklärt, wie es geht: langsam, und dann noch langsamer.', wahl: [
      { text: 'Nach Stefans Methode', tun: { aktivitaet: 'zimmer-hantelbank' }, wirkung: { laune: 3, zaehle: 'zimmer-kraft' }, sagt: 'Neunzig Sekunden pro Satz. Die Arme zittern schon beim Hinlegen.' }, { text: 'Normal trainieren', tun: { aktivitaet: 'zimmer-hantelbank' } }, { text: 'Lieber nicht' }] },
    { sagt: 'Eine Hantelbank. Das Polster ist noch warm.', wahl: [{ text: 'Trainieren', tun: { aktivitaet: 'zimmer-hantelbank' } }, { text: 'Lieber nicht' }] }] },
  start('zimmer-p-matte', 'gym.freihanteln', 'geraet', 'Matte', 'stern', 'zimmer-dehnen', { was: 'matte', klein: true }),
  { id: 'zimmer-p-ball', ort: 'gym.freihanteln', platz: 'geraet', was: 'gymnastikball', name: 'Gymnastikball', zeichen: 'ball', klein: true, rede: [{ sagt: 'Ein Gymnastikball. Er rollt schon, bevor du draufsitzt.', wahl: [
    { text: 'Draufsetzen und balancieren', chance: { basis: 0.55, zustand: { betrunken: -0.35, voll: -0.5, 'zimmer-fit': 0.15 }, wert: { pegel: -0.003 } },
      gut: { sagt: 'Zehn Sekunden freihändig. Niemand hat es gesehen.', wirkung: { laune: 5, erholung: 2 } }, schlecht: { sagt: 'Der Ball geht nach links, du nach rechts. Alle haben es gesehen.', wirkung: { laune: -3, effekt: { art: 'bebt', gruppe: true }, ruf: { personal: -1 }, zaehle: 'zimmer-ball' } } },
    { text: 'Zurückrollen' }] }] },
  { id: 'zimmer-p-gymspender', ort: 'gym.kraft', platz: 'geraet', was: 'wasserspender', name: 'Wasserspender', zeichen: 'glas', klein: true, tun: wasser },
  { id: 'zimmer-p-gymschirm', ort: 'gym.cardio', platz: 'bildschirm', name: 'Bildschirm', schirm: [{ wenn: { ereignis: 'gastro-spiel' }, zeigt: 'fussball', text: 'Fußball. Auf dem Laufband schaut man trotzdem hin.' }, { wenn: { ereignis: 'weltlauf-stromausfall' }, zeigt: 'aus', text: 'Schwarz. Die Laufbänder stehen auch.' },
    { zeigt: 'musik', text: 'Musikvideos ohne Ton. Der Ton kommt aus der Decke.' }] },
];
