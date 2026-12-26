// Ibiza-Welt, Paket „einbruch“: was danach geschieht. Der Bewohner merkt den Verlust zu seiner Zeit und redet darüber, der Flügel wird ein, zwei Tage kontrolliert
// (Hausdame, zweiter Putzwagen, Siegel an den Türen, Taschenkontrolle), an der Rezeption hängt ein Zettel, der Generalschlüssel steht im Schloss-Protokoll.
// Dazu Rezeption (Belegungsplan, Kartenleser, Karte abgeben), das Ziel unter „Man hört“ und die Sammlung. Keine Ermittlerin, die von sich aus sucht.
import { REG, wirke, hat, nimm, hhmm } from '../kern.js';
import { E, P, R, BIT, jetzt, sag, hetze, fuehrer, fluegel, kennt, lerne } from './stand.js';
import { ZIMMER, ERSTES, bewohner, zimmerVon, daheim, wechsel } from './bewohner.js';
import { SAMMLUNG, FREMDKARTE, beute, dingeVon, bitVon, klone, leihkarte } from './zimmer.js';
import { TAGS } from './finger.js';

const name = d => REG.dinge.get(d)?.name || d, und = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0] || '');
const kreis = B => (B.art === 'englaender' ? 'englaender' : B.fig === 'familie-maita' ? 'kraemer' : 'personal');
const ALARM_EV = w => E(`alarm-${w}000`), FLUEGEL = [2, 3, 4, 5, 6, 7, 8, 9];
export const kontrolle = (k, w) => (P(k).alarm[w] ?? -1e9) >= k.l.tag;
const hier = k => +(/^wing-(\d)000$/.exec(k.karte)?.[1] || 0);
const meine = k => beute(k).filter(d => d.startsWith('einbruch-'));

// ---------- Der Bewohner merkt es ----------
function bemerkt(k, f) {
  const p = P(k), B = bewohner(f.nr), w = fluegel(f.nr), schwer = !!(f.g & (BIT.heikel | BIT.safe)) || f.wie === 'general';
  f.st = 1;
  p.alarm[w] = Math.max(p.alarm[w] ?? -1e9, k.l.tag + (schwer ? 2 : 1));
  for (const n of Object.keys(p.klon)) if (fluegel(+n) === w) delete p.klon[n]; // die Schlösser des Flügels werden neu eingestellt
  wirke({ loese: { [ALARM_EV(w)]: 900 }, merkeBei: { [B.fig]: { bestohlen: k.l.tag } }, ruf: { [kreis(B)]: -1 }, tagebuch: `Zimmer ${f.nr}: ${B.name} vermisst etwas. Im Flügel ${w}000 wird kontrolliert.` }, k);
  if (hier(k) === w) sag(k, `Weiter hinten im Flur ruft jemand: „${f.g & BIT.safe ? 'Mein Safe!' : 'Hier war einer drin!'}“`);
}
const fallVon = (k, figId) => { const nr = zimmerVon(figId); return nr ? P(k).faelle.find(f => f.nr === nr && f.st === 1) || null : null; };
function gibZurueck(k) {
  const f = fallVon(k, k.f.id), B = bewohner(f.nr); let lohn = 0; const l = [];
  for (const d of dingeVon(f.nr, f.g)) if (hat(k.s, d)) { nimm(k.s, d, 1); l.push(name(d)); lohn += Math.round((REG.dinge.get(d)?.hehler ?? 20) * 0.3); const b = bitVon(f.nr, d); f.g &= ~b; R(k, f.nr).g &= ~b; }
  if (!(f.g & ~BIT.bar)) f.st = 2;
  wirke({ sats: lohn, ruf: { [kreis(B)]: 3 }, fahndung: -6, laune: 3, zaehle: E('zurueck'), sammle: { [SAMMLUNG]: E('zurueck') }, merkeBei: { [B.fig]: { ehrlich: '+1' } }, effekt: { art: 'steigt', was: 'herz' } }, k);
  k.zt = `„Im Flur? ${und(l)}? Na so was.“ ${lohn} Sats Finderlohn.${f.st === 2 ? ' Für dieses Zimmer ist die Sache erledigt.' : ' Es fehlt aber noch etwas.'}`;
}
const KLAGE = { id: E('klage'), nur: true, sagt: k => { const f = fallVon(k, k.f.id), l = dingeVon(f.nr, f.g).map(name), m = k.s.merk[k.f.id] || {};
  return `„Bei uns in ${f.nr} war jemand drin! ${l.length ? `Weg: ${und(l)}.` : 'Es fehlt nichts mehr, aber darum geht es nicht.'}${f.g & BIT.bar ? ' Und die Minibar ist leer. Das steht jetzt auf unserer Rechnung!' : ''}${m.bett === f.tag ? ' Nur das Bett war gemacht. Besser als vom Haus, ehrlich gesagt.' : ''}${f.bei ? ` Gefunden haben sie etwas davon in ${f.bei}. Bei denen!` : ''}“`; }, wahl: [
  { text: 'Zurückgeben: „Das lag im Flur.“', wenn: k => { const f = fallVon(k, k.f.id); return !!f && dingeVon(f.nr, f.g).some(d => hat(k.s, d)); }, wirkung: gibZurueck, sagt: k => k.zt },
  { text: '„Das waren bestimmt die Engländer.“', wenn: { einmal: E('schuld') }, chance: { kunst: 'bluff', basis: 0.45 }, wirkung: { einmal: E('schuld') },
    gut: { sagt: '„Die mit den Dosen? Ich wusste es.“ Das erzählt er jetzt jedem. Auch der Security.', wirkung: { ruf: { englaender: -2 }, fahndung: -8, zustand: { 'fahndung-falsche-spur': 60 } } },
    schlecht: { sagt: '„Woher wissen Sie denn, was fehlt?“ Eine sehr gute Frage.', wirkung: { tat: { was: 'Sich beim Bestohlenen verplappert', schwere: 8, zeuge: true } } } },
  { text: 'Mitgefühl zeigen', sagt: '„Danke. Man fühlt sich ja nirgends mehr sicher. Außer am Buffet.“', wirkung: { laune: 1 } }] };
const gaeste = { tags: TAGS, wahl: [{ text: 'Was ist denn passiert?', vorn: true, wenn: k => !!fallVon(k, k.f?.id), weiter: E('klage') }], rede: [KLAGE], nah: [
  { wenn: k => k.s.merk[k.f?.id]?.einbrecher === k.l.tag, r: 4, sagt: ['Das ist er! Der aus unserem Zimmer!', 'Der da! Der stand an meinem Bett!'], einmal: 'besuch', wirkung: { fahndung: 4 } },
  { wenn: k => !!fallVon(k, k.f?.id), r: 4, sagt: ['Bei uns war einer drin!', 'Alles durchwühlt. Im Urlaub!', 'Mein Safe. Ich sage nur: mein Safe.'], einmal: 'tag' }] };

// ---------- Rezeption ----------
const rezeption = { tags: ['rezeption'], wahl: [
  { text: 'Den Belegungsplan auf dem Tresen mitlesen', wenn: [{ einmal: E('plan') }, k => P(k).weiss.length < ZIMMER.length], chance: { kunst: 'bluff', basis: 0.5, ruf: { personal: 0.01 } }, wirkung: { einmal: E('plan') }, dauert: 3,
    gut: { wirkung: k => { const neu = ZIMMER.filter(n => !kennt(k, n)).slice(0, 12); lerne(k, ...neu); k.zt = `Verkehrt herum, aber lesbar: ${neu.map(n => `${n} ${bewohner(n).name}`).join(' · ')}. Wann wer unterwegs ist, steht am Putzwagen im Flur.`; }, sagt: k => k.zt },
    schlecht: { sagt: '„Kann ich helfen?“ Der Plan liegt jetzt unter dem Tresen.', wirkung: { ruf: { personal: -1 } } } },
  { text: 'Am Kartenleser des Tresens klonen, während einer redet', wenn: [leihkarte, k => fuehrer(k).length > 1], chance: { kunst: 'technik', basis: 0.45, zustand: { betrunken: -0.2 } }, dauert: 3,
    gut: { wirkung: klone, sagt: 'Einer fragt nach dem Wetter in Wanne-Eickel, der andere hält die Karte ans Gerät. Es summt. Zwei Karten für ein Zimmer.' },
    schlecht: { sagt: '„Das Gerät ist nur für Mitarbeiter.“ Sie zieht es zu sich. Und merkt sich ein Gesicht.', wirkung: { tat: { was: 'Am Kartenleser der Rezeption gespielt', schwere: 10, zeuge: true } } } },
  { text: 'Eine Zimmerkarte abgeben: „Lag am Pool.“', wenn: { hat: FREMDKARTE }, wirkung: k => { const p = P(k); nimm(k.s, FREMDKARTE, 1); if (p.karte) delete p.zug[p.karte.fig]; p.karte = null; wirke({ sats: 40, ruf: { personal: 1 }, zaehle: E('zurueck'), sammle: { [SAMMLUNG]: E('zurueck') } }, k); }, sagt: '„Wie aufmerksam!“ 40 Sats Finderlohn aus der Kaffeekasse. Die Kopie in deiner Tasche erwähnst du nicht.' }] };
const liste = k => P(k).faelle.filter(f => f.st >= 1 && f.tag >= k.l.tag - 2);
const zettel = { id: E('zettel'), karte: 'lobby-palace', at: [24, 22], name: 'Zettel an der Rezeption', bild: 'ibiza-welt/einbruch/zettel', ohneMerk: true, wenn: k => liste(k).length > 0, rede: [{
  sagt: k => `Ein Zettel, mit Klebeband am Tresen: „Gäste vermissen: ${liste(k).map(f => `Zimmer ${f.nr}: ${und(dingeVon(f.nr, f.g).map(name)) || (f.st === 2 ? 'alles' : f.g & BIT.bar ? 'Inhalt der Minibar' : 'nichts, aber jemand war drin')}${f.st === 2 ? ' (wieder da)' : ''}${f.bei ? `, zum Teil gefunden in ${f.bei}` : ''}`).join('. ')}. Hinweise an die Rezeption. Bitte schließen Sie Ihre Balkontür.“`, wahl: [
    { text: 'Dazuschreiben: „Ich habe Engländer gesehen.“', wenn: { einmal: E('hinweis') }, wirkung: { einmal: E('hinweis'), fahndung: -5, ruf: { englaender: -1 }, dauert: 1 }, sagt: 'Mit dem Kugelschreiber vom Tresen, in verstellter Schrift. Sie sieht aus wie deine, nur schiefer.' },
    { text: 'Weitergehen' }] }] };

// ---------- Der Flügel wird kontrolliert ----------
function geprueft(k) {
  const l = meine(k);
  for (const d of l) nimm(k.s, d, hat(k.s, d));
  wirke({ tat: { was: 'Diebesgut bei der Türkontrolle', schwere: 20, zeuge: true }, ruf: { personal: -3 }, laune: -4 }, k);
  k.zt = `„${und(l.slice(0, 3).map(name))}. Auf allem steht eine Zimmernummer. Keine ist Ihre.“ Sie nimmt es mit. Und schreibt.`;
}
const wache = { id: E('kontrolle'), tags: ['einbruch-hausdame'], orte: ['kind:flur'], wenn: k => meine(k).length > 0, r: 4, frist: 2, pause: 90, ruft: 'Einen Moment. Taschenkontrolle.', folge: { rede: [{
  sagt: 'Die Hausdame, Klemmbrett, Lesebrille an der Kette. „In diesem Flügel fehlt etwas. Darf ich in Ihre Tasche sehen?“', wahl: [
    { text: 'Die Tasche aufmachen', wirkung: geprueft, sagt: k => k.zt },
    { text: '„Das sind alles meine Sachen.“', chance: { kunst: 'bluff', basis: 0.4, traegt: { schick: 0.1 } }, gut: { sagt: '„Sie reisen ungewöhnlich.“ Sie schreibt etwas auf, aber sie geht weiter.', wirkung: { ruf: { personal: -1 } } }, schlecht: { wirkung: geprueft, sagt: k => k.zt } },
    { text: 'Rennen', wirkung: k => wirke({ tat: { was: 'Vor der Taschenkontrolle weggerannt', schwere: 10, zeuge: true }, jagd: hetze(k, { von: ['security', 'einbruch-hausdame'], n: 1, ruft: 'Halt! Die Tasche!', grund: 'Taschenkontrolle' }) }, k) }] }] } };
const DAMEN = { 2: 'Roig', 3: 'Marí', 4: 'Tur', 5: 'Ribas', 6: 'Torres', 7: 'Cardona', 8: 'Planells', 9: 'Bonet' }; // je Flügel eine, mit eigenem Namen
const hausdame = w => ({ id: E(`hausdame-${w}000`), name: `Señora ${DAMEN[w]}, Hausdame`, zeigName: true, tags: ['personal', 'einbruch-hausdame'], look: { hemd: '#28282F', hose: '#28282F', kurz: false, haar: '#3A2A1E', brille: true, hand: 'klemmbrett' },
  tag: [{ von: '05:30', runde: [`wing-${w}000.flur`, `wing-${w}000.halle`], takt: 5, wenn: { ereignis: ALARM_EV(w) }, tut: 'kontrolliert jede Tür' }, { von: '05:30', weg: true }],
  rede: [{ sagt: ['Jede Tür, jeden Tag, bis es wieder stimmt. Ich habe ein Klemmbrett und Zeit.', 'Balkontür zu, Safe zu, Mund zu. Dann fehlt auch nichts.', k => `Flügel ${w}000 steht ${P(k).alarm[w] > k.l.tag ? 'bis morgen Abend' : 'heute'} auf meiner Liste. Danach wieder nur dienstags.`] }] });
const ereignisse = FLUEGEL.map(w => ({ id: ALARM_EV(w), name: `Türkontrolle im Flügel ${w}000`, text: `Im Flügel ${w}000 vermisst ein Gast etwas. Dort wird heute jede Tür kontrolliert.`, tage: [], chance: 0, dauer: 600, ort: `wing-${w}000.flur` })); // tage: [] = nie von selbst, nur über loese
const zweitwagen = FLUEGEL.map(w => ({ id: E(`zweitwagen-${w}000`), karte: `wing-${w}000`, at: [6, 14], passiv: true, wenn: { ereignis: ALARM_EV(w) }, zeichne: { form: 'wagen', farbe: '#9AA0A6' } }));

// ---------- Uhr ----------
export function minute(k) {
  const p = P(k), t = jetzt(k);
  for (const f of p.faelle) if (f.st === 0 && t >= f.ab) bemerkt(k, f);
  if (p.karte && t >= p.karte.bis) { // die geliehene Karte wird vermisst
    const n = p.karte.nr; delete p.klon[n]; delete p.zug[p.karte.fig]; if (hat(k.s, FREMDKARTE)) nimm(k.s, FREMDKARTE, 1); p.karte = null;
    wirke({ ruf: { personal: -1 }, sagt: `Die Karte von ${n} wird vermisst. Die Rezeption hat das Schloss neu eingestellt: Karte und Kopie öffnen nichts mehr.` }, k);
  }
  const n = meine(k).reduce((a, d) => a + hat(k.s, d), 0), v = k.s.zaehler['markt-verkauft'] || 0; // bei Micha verkauft: sein Zähler steigt, die eigene Beute wird weniger
  if (v > p.vk && n < p.beute) wirke({ sammle: { [SAMMLUNG]: E('micha') } }, k);
  p.vk = v; p.beute = n;
}
export function tag(k) {
  const p = P(k), t = k.l.tag;
  for (const q of p.proto.filter(q => q.tag < t)) { // das Schloss-Protokoll wird morgens gelesen
    const f = p.faelle.find(x => x.nr === q.nr && x.tag === q.tag && x.g);
    if (!f) continue;
    p.alarm[fluegel(q.nr)] = Math.max(p.alarm[fluegel(q.nr)] ?? -1e9, t + 1);
    wirke({ fahndung: 20, ruf: { personal: -3 }, tagebuch: `Das Schloss von ${q.nr} hat mitgeschrieben: Generalschlüssel, ${hhmm(q.min)} Uhr.`, sagt: `Die Haustechnik hat das Schloss von ${q.nr} ausgelesen: Generalschlüssel, gestern ${hhmm(q.min)} Uhr. Die Liste derer, die ihn haben könnten, ist kurz.` }, q.wer && (k.alle || k.team || []).includes(q.wer) ? { ...k, fuer: [q.wer] } : k);
  }
  p.proto = p.proto.filter(q => q.tag >= t);
  for (const [w, bis] of Object.entries(p.alarm)) { if (bis < t) delete p.alarm[w]; else wirke({ loese: { [ALARM_EV(w)]: 1400 } }, k); }
  p.faelle = p.faelle.filter(f => f.tag >= t - 3);
  for (const key of ['zug', 'unter']) for (const [f, q] of Object.entries(p[key])) if (q.tag < t - 2) delete p[key][f];
  for (const [n, bis] of Object.entries(p.klon)) if (bis < t) delete p.klon[n];
}

// ---------- „Man hört“: der erste Einbruch, Schritt für Schritt ----------
export function gehoert(k) {
  const p = P(k), s = k.s, id = E('ziel');
  if (p.drin) return [{ id, jetzt: true, text: `Zimmer ${p.drin.nr}: Bett, Schrank, Sideboard und Bad antippen, Zahlen merken, den Safe versuchen. ${p.drin.da ? 'Sie sind da: stillhalten, abwarten oder hinausschleichen.' : 'Kommen Schritte: verstecken oder raus.'}`, wann: 'jetzt', ort: bewohner(p.drin.nr).raum }];
  if (!(s.zaehler[E('drin')] > 0)) {
    const B = bewohner(ERSTES);
    if (!kennt(k, ERSTES)) return [{ id, jetzt: true, text: 'In den Zimmern liegt mehr herum als am Pool, und Onkel Micha kauft alles. Am Putzwagen im Flügel 3000 hängt der Putzplan: wer wo wohnt und wann keiner da ist.', wann: 'jederzeit', ort: 'wing-3000.flur' }];
    const da = daheim(B, k), w = wechsel(B, k);
    return [{ id, jetzt: !da, text: da ? `${B.name} aus ${ERSTES} ist auf dem Zimmer${w ? ` und geht gegen ${hhmm(w)}` : ''}. Liegt er am Pool, ist das Zimmer leer.`
      : `${B.name} aus ${ERSTES} ist unterwegs${w ? ` bis ${hhmm(w)}` : ''}. Hinein: vom eigenen Balkon nach nebenan klettern, im Kittel als Putzkolonne an die Tür, oder seine Karte leihen (ihn ansprechen) und am Putzwagen klonen.`, wann: w ? `${da ? 'ab' : 'bis'} ${hhmm(w)}` : 'heute', ort: 'wing-3000.flur' }];
  }
  if (meine(k).length && !s.alben?.[SAMMLUNG]?.[E('micha')]) return [{ id, jetzt: true, text: 'Die Beute aus dem Zimmer kauft Onkel Micha, oder seine Kiste im Garten. Zurückbringen geht auch: beim Bestohlenen, gegen Finderlohn.', wann: 'jederzeit', ort: 'garten-palace' }];
  return [];
}

const W = (kurz, nm, text, hinweis) => ({ id: E(kurz), name: nm, text, hinweis });
export default {
  figuren: FLUEGEL.map(hausdame), ereignisse, punkte: [zettel, ...zweitwagen], wachen: [wache], anhang: [gaeste, rezeption],
  zustaende: { [E('kontrolle')]: { name: 'Türkontrolle im Flügel', art: 'schlecht', wenn: k => { const w = hier(k); return !!w && kontrolle(k, w); }, blick: 1.3, erklaert: 'Hier vermisst ein Gast etwas. Die Hausdame geht von Tür zu Tür, das Personal sieht weiter, Tricks an der Tür misslingen eher. Das dauert ein, zwei Tage.' } },
  sammlungen: { [SAMMLUNG]: { name: 'Lange Finger', bild: 'ibiza-welt/einbruch/safe', text: 'Wege in fremde Zimmer, Verstecke und alles, was man mit fremden Taschen tun kann.', eintraege: [
    W('w-klon', 'Geklonte Karte', 'Grün. Als wäre es deins.', 'Die Karte eines Gastes leihen und am Putzwagen klonen.'), W('w-balkon', 'Über den Balkon', 'Die Balkontür war nur angelehnt.', 'Außen am Flügel hoch und am Geländer entlang.'),
    W('w-service', 'Zimmerservice', 'Bestellt hatte niemand.', 'An einer fremden Tür „Zimmerservice!“ rufen. Kochjacke hilft.'), W('w-putz', 'Putzkolonne', 'Die Kollegin hat aufgeschlossen.', 'Vormittags im Kittel an eine fremde Tür.'),
    W('w-falsch', 'Falsches Zimmer', '„Die Dinger entladen sich am Handy.“', 'Jemanden vom Haus bitten, weil die Karte „nicht geht“.'), W('w-alarm', 'Feueralarm', 'Alle draußen, alle Türen offen.', 'Beim Feueralarm stehen die Türen offen.'),
    W('w-general', 'Generalschlüssel', 'Das Schloss hat mitgeschrieben.', 'Der Generalschlüssel aus dem Fundbüro öffnet jede Tür.'), W('w-etage', 'Etagenkarte', 'Geliehen von der Putzkolonne. Ohne zu fragen.', 'Die Putzkolonne trägt eine Karte für ihren ganzen Flügel.'),
    W('safe', 'Safe erraten', 'Vier Stellen, aus dem Zimmer abgelesen.', 'Im Zimmer umsehen: Eine der Zahlen dort ist die des Safes.'), W('v-schrank', 'Im Schrank', 'Zwischen sieben Hemden.', 'Wenn Schritte kommen: der Schrank.'),
    W('v-bett', 'Unterm Bett', 'Staub von drei Vorgängern.', 'Wenn Schritte kommen: unters Bett. Ohne Viktor.'), W('v-balkon', 'Auf dem Balkon', 'Neben der Tür, an der Wand.', 'Wenn Schritte kommen: der Balkon.'),
    W('v-dusche', 'In der Dusche', 'Hinter Fischen, die nach rechts schauen.', 'Wenn Schritte kommen: die Dusche. Nicht am späten Nachmittag.'), W('griff', 'Der erste Griff', 'Aus einer Tasche, die nicht deine war.', 'Jemandem in die Tasche greifen, der nicht hersieht.'),
    W('personal', 'Vom Haus', 'Auch das Personal hat Taschen.', 'Jemandem vom Personal in die Tasche greifen.'), W('zurueck', 'Ehrlicher Finder', 'Finderlohn für etwas, das nie verloren war.', 'Etwas zurückgeben: beim Besitzer oder an der Rezeption.'),
    W('unter', 'Untergeschoben', 'Jetzt hat ein anderer etwas zu erklären.', 'Diebesgut unter ein fremdes Kopfkissen oder in eine fremde Tasche.'), W('micha', 'Bei Micha', 'Er fragt nie, woher.', 'Beute aus einem Zimmer bei Onkel Micha oder seiner Kiste verkaufen.')],
    belohnung: [{ ab: 6, text: 'Sechs Einträge: Micha legt etwas drauf', wirkung: { sats: 400 } }, { alle: true, text: 'Alles: lange Finger', wirkung: { sats: 2000 } }] } },
  sprueche: [
    { wenn: { zustand: E('drin') }, wer: 'viktor', sagt: 'Hausfriedensbruch. Paragraph 123. Ich sage es nur.' }, { wenn: { zustand: E('drin') }, wer: 'christian', sagt: 'Wir leihen uns nur den Raum. Zinsfrei.' },
    { wenn: { zustand: E('drin') }, wer: 'hildegard', sagt: 'Hier müsste gelüftet werden. Fass nichts an. Außer das da.' }, { wenn: { zustand: E('drin') }, wer: 'micha', sagt: 'Das Schloss ist von 2009. Das merkt gar nichts.' },
    { wenn: { zustand: E('drin') }, wer: 'ramona', sagt: 'Schuhe aus. Wir sind hier nicht zu Hause.' }, { wenn: { zustand: E('kontrolle') }, wer: 'christian', sagt: 'Kontrolle im Flur. Ab jetzt schauen alle auf ihr Handy.' },
    { wenn: { zustand: E('kontrolle') }, wer: 'hildegard', sagt: 'Die Hausdame hat einen Blick wie ich. Geh gerade.' }],
  daten: { sammle: { [SAMMLUNG]: ['w-klon', 'w-balkon', 'w-service', 'w-putz', 'w-falsch', 'w-alarm', 'w-general', 'w-etage', 'safe', 'v-schrank', 'v-bett', 'v-balkon', 'v-dusche', 'griff', 'personal', 'zurueck', 'unter', 'micha'].map(E) } },
};
