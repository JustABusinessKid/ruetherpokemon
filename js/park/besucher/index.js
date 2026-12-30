// Park-Welt, Paket „besucher“: die Gäste. Die Menge selbst ist eine Bildschicht (./bild.js), geredet wird in ./reden.js, was daraus folgt, steht in ./leben.js.
// Hier: Einlass und Abschied am Stahltor, der Reisebus, der Gästeservice in der Kassenhalle, das Gästebuch und der Zustand im Gedränge.
import { wirke } from '../../ibiza/kern.js';
import { park, parkuhr, offen, oeffnet, schluss } from '../simwelt.js';
import { planzeit, heutezeit, uhrwort } from '../oeffnung.js';
import { A, VORP } from '../sim/gaeste/netz.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import bild, { M } from './bild.js';
import { clean, sammlungen, stand, parkName } from './reden.js';
import { busWo, klasseWo, BUS } from './leben.js';
import * as Info from './info.js';

const G = k => park(k)?.lies('gaeste'), o = (text, sagt, wirkung = null, x = {}) => ({ text, sagt, wirkung, ...x }), ade = (text = 'Weiter so.') => ({ text });
const uhr = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const MANTEL = { haut: '#D99A6C', haar: '#B9B4AC', hemd: '#7A1F2B', hose: '#28282F', hut: 'kappe', hand: 'klemmbrett', brille: false, kurz: false }, FAHRER = { haut: '#F6C9A8', haar: '#6B4A2A', hemd: '#2F4F6B', hose: '#3B3B40', hut: false, hand: 'zeitung', brille: true, kurz: false };
let antwort = null; const befehl = b => k => { antwort = park(k)?.befehl('gaeste', b) || { ok: false, text: 'Gerade antwortet keiner.' }; };

// ---------- Stahltor ----------
const klasse = k => { const wo = parkuhr(k) && klasseWo(parkuhr(k), stand(k)); return wo ? ` Klasse 4b steht ${wo === 'Kesselplatz' || wo === 'Fabrikhof' ? 'am' : 'auf dem'} ${wo} und weiß nicht, wohin.` : ''; };
const abend = P => P.minute >= P.zu - 60 || P.minute < 300, frueh = P => P.minute >= 300 && P.minute < P.auf;
export const amTor = k => {
  const g = G(k), P = parkuhr(k); if (!g || !P) return 'Heute zählt keiner. Die Technik ist dran.';
  if (frueh(P)) return g.vorDemTor ? `${g.vorDemTor} stehen vor dem Tor. Um ${uhr(P.auf)} geht es auf, keine Minute früher.` : `Um ${uhr(P.auf)} geht das Tor auf. Noch ist es ruhig. Das hält nicht.`;
  if (P.minute >= P.zu || P.minute < 300) return g.imPark > 30 ? `Zu ist zu. ${g.imPark} sind noch drin, die gehen jetzt. Manche langsamer.` : `Alle draußen. ${g.gekommen} waren heute da.`;
  if (abend(P)) return `Feierabend für die meisten. ${g.gegangen} sind schon heim, ${g.imPark} noch da. Ich sage jedem Tschüss. Bei der Hälfte meine ich es auch.`;
  return g.einlass.offen ? `${g.imPark} im Park, ${g.gekommen} kamen heute durch dieses Tor.${g.vorDemTor ? ` ${g.vorDemTor} warten davor.` : ''}${klasse(k)}` : `Zu. ${offen(k, 'park.tor')?.grund || ''} ${g.vorDemTor} warten davor.`;
};
export const umfrage = k => { const u = stand(k).heute.umfrage, n = u.length; if (!n) return 'Noch keiner gefragt. Wer nach Hause geht, hat drei Antworten frei. Fragen müsst ihr, mir sagen sie nur Tschüss.'; const m = Math.round(u.reduce((s, q) => s + q.warten, 0) / n), t = u.filter(q => q.preis).length, w = u.filter(q => q.wieder).length;
  return `${n} Zettel. Angestanden: im Schnitt ${m} Minuten. Zu teuer: ${t}. Kommen wieder: ${w}.${n < 5 ? ` Bei fünf hefte ich es zusammen.` : ' Zusammengeheftet.'}`; };
export const bilanz = k => { const p = stand(k), g = G(k); if (g && !g.eingelassen) return `Fragt mich nach ${uhrwort(oeffnet(k.s))}. Noch ist keiner drin, der sich beschweren könnte.`; const z = g?.zufriedenheit, l = z ? [['die Schlangen', z.abzugWartezeit], ['das Gedränge', z.abzugGedraenge], ['der Hunger', z.abzugHunger], ['die Preise', z.abzugPreis], ['der Dreck', z.abzugSauberkeit]].sort((a, b) => b[1] - a[1])[0] : null;
  return `${z ? `Zufrieden sind sie zu ${Math.round(z.gesamt)} von 100. ${l[1] >= 0.5 ? `Am meisten stören ${l[0]}.` : 'Es stört sie nichts Größeres.'}`.replace('stören der', 'stört der').replace('stören das', 'stört das') : ''} Geholfen habt ihr heute ${p.heute.geholfen}-mal.${p.heute.murren ? ` ${p.heute.murren}-mal ging einer brummend weiter.` : ''}`; };

// Wo es am vollsten ist: erst, was die Zentrale meldet (überfüllte Gasse, gelbe Ampel), sonst der dichteste Weg dieser Minute. ort: für die Punkte auf dem Boden, manche Seitengasse hat keinen
const slug = n => n.toLowerCase().replace(/[äöüß]/g, c => ({ ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' })[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function vollste(k) {
  const g = G(k), l = [...M.voll].filter(([, v]) => v.ampel !== 'gruen' || v.gasse?.laeuft).map(([ab, v]) => ({ ab, ...v })), a = (l.length ? l : (g?.abschnitte || []).filter(a => a.nr !== VORP && a.art !== 'notgasse' && a.personen).map(a => ({ ab: a.nr, dichte: a.dichte, ampel: a.ampel }))).sort((a, b) => b.dichte - a.dichte)[0];
  return a ? { ...a, name: a.gasse?.name || A[a.ab].n, ort: [`park.weg-${slug(A[a.ab].n)}`, `park.${slug(A[a.ab].n)}`].find(o => ORTE[o]) || null } : null;
}
const wo = k => { const a = vollste(k); return a ? `${a.name}. ${a.dichte.toLocaleString('de-DE', { maximumFractionDigits: 1 })} Leute auf den Quadratmeter. ${a.ampel === 'rot' ? 'Das ist rot. Ein Ordner steht schon da.' : a.ampel === 'gelb' ? 'Das ist gelb. Ein Ordner steht schon da.' : 'Ab zwei wird es gelb. Heute schieben sie nur, wenn sie wollen.'}${a.ort ? ' Den Punkten nach.' : ''}` : 'Nirgends. Man hört die Vögel.'; };

// Kassenhalle: Preise und Karten kommen aus der Leitung, gezählt wird, was wirklich durch das Tor ging
const preise = k => park(k).lies('leitung').preise, KASSE = { haut: '#F6C9A8', hemd: '#7A1F2B', hose: '#28282F', hut: false, kurz: false }, amSchalter = (n, i, name, look, tut, sagt, wahl) => ({ id: `besucher-${n}`, name, zeigName: true, look: { ...KASSE, ...look }, tags: ['personal', 'kasse'], versatz: 0,
  tag: [{ von: '05:30', weg: true }, { von: '08:00', ort: n === 'service' ? 'park-kassen.gaesteservice' : 'park-kassen.kasse', platz: 'personal', nr: i, tut }, { von: '19:30', weg: true }], rede: [{ sagt, wahl: [...wahl, ade('Weitermachen.')] }] });
const tafel = k => { const p = preise(k); return `Erwachsene ${p.erwachsene} Euro, Kinder von drei bis elf ${p.kinder}, darunter frei. Familie ${p.familie}. Jahreskarte ${p.jahreskarte}. Premium Day ${p.premium} dazu, VIP ${p.vip}. Parken ${p.parken}.`; };
const kassen = [
  amSchalter('kasse-1', 0, 'Frau Tiedemann, Kasse eins', { haar: '#D9D2C5', brille: true }, 'zählt Wechselgeld', k => { const g = G(k), P = parkuhr(k); return !g || !P || P.minute < P.auf ? 'Die Kasse stimmt. Noch hat auch keiner daran gerüttelt.' : `${g.gekommen} waren heute hier. Sie zahlen nicht, Sie sind der Chef. Ich schreibe es trotzdem auf.`; }, [o('Was kostet der Eintritt?', tafel), o('Was wird am meisten gefragt?', k => `Ob Oma Kind ist. Oma ist nicht Kind. Oma zahlt ${preise(k).erwachsene}.`)]),
  amSchalter('kasse-2', 1, 'Marten, Kasse zwei', { haar: '#6B4A2A', kurz: true }, 'druckt Karten', ['Karten druckt die Maschine. Ich lächle dazu.', 'Wer online kauft, geht rechts an mir vorbei und winkt. Ich winke zurück.'], [o('Lohnt sich die Jahreskarte?', k => { const p = preise(k); return `${p.jahreskarte} Euro. Ab dem ${Math.floor(p.jahreskarte / p.erwachsene) + 1}. Besuch ist sie geschenkt. Die meisten kommen zweimal und reden vom dritten.`; })]),
  amSchalter('service', 0, 'Frau Hansen, Gästeservice', { haar: '#A8492A', hand: 'klemmbrett' }, 'öffnet die Post', k => { const n = stand(k).post.length, z = G(k)?.zufriedenheit?.gesamt; return `${n ? `${n === 1 ? 'Ein Brief' : `${n} Briefe`} für Sie. Liegt alles hier auf der Theke.` : 'Keine Post. Das ist die beste Post.'}${z ? ` Zufrieden sind sie zu ${Math.round(z)} von 100.` : ''}`; }, [o('Wie lange warten Beschwerden?', 'Eine Viertelstunde, dann schreiben sie. Auf den Brief haben wir 24 Stunden. Wer vorher hingeht, spart mir den Umschlag.'), o('Was wird am meisten verliehen?', 'Bollerwagen. Zurück kommen sie voll. Mit Kindern.')]),
];

const fahrer = (id, von, bis, feld, tut, x) => ({ id, name: 'Herr Lüders', zeigName: true, look: FAHRER, tags: ['reisebus'], versatz: 0, text: 'Fährt Reisebus. Sagt nie, wie lange schon.', tag: [{ von: '05:30', weg: true }, { von, ort: 'park.tor', platz: 'treff', tut }, { von: bis, weg: true }, { von, ort: 'park.tor', vorrang: true, at: [feld], tut }], ...x });
export const figuren = [...kassen, ...Info.figuren,
  { id: 'besucher-einlass', name: 'Herr Dornbusch', zeigName: true, look: MANTEL, tags: ['personal', 'einlass'], nachts: true, versatz: 0, text: 'Steht am Stahltor, seit es das Stahltor gibt.',
    tag: [{ von: '05:30', ort: 'park.tor', platz: 'treff', tut: 'zählt die Gäste' }, { von: '21:30', weg: true }, { von: '05:30', ort: 'park.tor', vorrang: true, at: [[278, 390]] /* vor dem Tor: Darunter sähe man ihn nicht */, tut: 'zählt die Gäste' }],
    nah: [{ r: 4, wenn: { zeit: ['08:00', '09:00'] }, sagt: [k => `Um ${uhrwort(oeffnet(k.s))}, Herrschaften. Um ${uhrwort(oeffnet(k.s))}.`, 'Nicht drücken. Das Tor ist aus Stahl.'] }, { r: 4, wenn: { zeit: ['09:00', '09:30'] }, sagt: k => `Willkommen ${parkName(k) === 'Rütherland' ? 'im Rütherland' : 'in Imaginelane'}. Langsam!` }, { r: 4, wenn: { zeit: ['19:00', '21:30'] }, sagt: ['Kommen Sie gut heim.', 'Tschüss. Das Auto steht da, wo es stand.', 'Bis zum nächsten Mal. Der Kleine schläft ja schon.'] }],
    rede: [{ sagt: amTor, wahl: [
      o('Einlass stoppen.', () => antwort.text, befehl({ art: 'einlass', offen: false }), { wenn: k => !!G(k)?.einlass.offen }),
      o('Tor aufmachen.', () => antwort.text, befehl({ art: 'einlass', offen: true }), { wenn: k => !!G(k)?.einlass.gesperrt }),
      o('Wie sind die Leute drauf?', bilanz), o('Wo ist es am vollsten?', wo, k => { const a = vollste(k); if (a?.ort) k.s.flags['ziel-ort'] = a.ort; }, { wenn: k => !!G(k)?.eingelassen }), o('Was sagen die, die gehen?', umfrage, null, { wenn: k => { const P = parkuhr(k); return !!P && P.minute > 960; } }), ade()] }] },
  // Herr Lüders steht tagsüber am Bus und abends am Tor. Zwei Figuren, weil ein festes Feld (vorrang, at) den ganzen Dienst lang gilt
  fahrer('besucher-busfahrer-halt', '08:30', '18:10', [336, 409], 'wischt den Spiegel', { nah: [{ r: 5, wenn: { zeit: ['08:30', '10:30'] }, sagt: [k => `Um ${uhrwort(schluss(k.s))} heute Abend fahre ich. Um ${uhrwort(schluss(k.s))}!`, 'Merken Sie sich den Bus. Er ist der, der hier steht.'] }],
    rede: [{ sagt: k => (planzeit(parkuhr(k)?.minute) < 660 ? 'Alle ausgestiegen. Einer hat gefragt, ob ich mitkomme. Ich komme nie mit.' : `Um ${uhrwort(schluss(k.s))} geht es heim. Bis dahin habe ich eine Zeitung. Eine.`), wahl: [ade('Schönen Tag.')] }] }),
  fahrer('besucher-busfahrer', '18:20', '21:00', [284, 390], 'zählt noch einmal durch', { nah: [{ r: 6, wenn: k => busFehlt(k), sagt: 'Zwei fehlen. Es fehlen immer zwei.' }],
    rede: [{ wenn: k => stand(k).bus.was === 'da' && parkuhr(k)?.tag === stand(k).bus.tag, sagt: 'Achtundvierzig. Voll. So früh waren wir noch nie zu spät.', wahl: [ade('Gute Fahrt.')] },
      { wenn: k => busFehlt(k), sagt: k => `Achtundvierzig Plätze, sechsundvierzig Leute. Reihe sieben fehlt. Zuletzt gesehen: ${busWo(parkuhr(k))}. Bis ${uhrwort(heutezeit(BUS[1]))} warte ich hier am Tor, dann schlafen mir die anderen ein.`,
        wahl: [o('Wir holen sie.', k => `Zwei ältere Herrschaften. Er mit neuen Schuhen. Den Punkten nach zum ${busWo(parkuhr(k))}.`, k => { stand(k).bus = { tag: parkuhr(k).tag, was: 'sucht' }; k.s.flags['ziel-ort'] = `park.${busWo(parkuhr(k)).toLowerCase()}`; }), o('Fahren Sie ruhig.', 'Ohne Reihe sieben? Die haben die Kühltasche.')] },
      { wenn: k => planzeit(parkuhr(k)?.minute) >= BUS[1], sagt: 'Reihe sieben bleibt leer. Die zwei nehmen ein Taxi, hat die Zentrale gesagt. Ich habe gewartet, bis der Erste geschnarcht hat.', wahl: [ade('Gute Fahrt.')] },
      { sagt: k => `Um ${uhrwort(schluss(k.s))} geht es heim. Spätestens. Meistens später.`, wahl: [ade('Schönen Abend.')] }] }),
];
const busFehlt = k => { const P = parkuhr(k); return !!P && !!busWo(P) && !(stand(k).bus.tag === P.tag && stand(k).bus.was === 'da'); };

// ---------- Gästeservice: Wer keine Antwort bekam, hat geschrieben ----------
const WAS = { warten: q => `Zu lange angestanden: ${q.wo}`, steht: q => `Stand still, und keiner sagte etwas: ${q.wo}`, preis: q => `Zu teuer: ${q.wo}`, hunger: () => 'Nirgends ein freier Tisch', gedraenge: q => `Zu voll: ${q.wo}` };
const brief = k => stand(k).post[0], zuSpaet = k => { const q = brief(k), P = parkuhr(k); return !!q && !!P && (P.tag - q.tag) * 1440 + P.minute - q.um > 1440; }; // schriftlich binnen 24 Stunden (Vorgabe des Auftrags)
const fertig = (treue, w) => k => { const p = stand(k), q = p.post.shift(); if (!q) return; p.treue += treue; wirke(w, k); };
export const punkte = [{ id: 'besucher-gaesteservice', ort: 'park-kassen.gaesteservice', platz: 'theke', name: 'Post der Gäste', rede: [
  { id: 'brief', wenn: k => !!brief(k), sagt: k => { const q = brief(k), n = stand(k).post.length; return `${n === 1 ? 'Ein Brief liegt' : `${n} Briefe liegen`} hier. Der oberste, ${TAGE[(q.tag + 6) % 7]}: „${WAS[q.art](q)}. Wir haben eine Viertelstunde auf jemanden gewartet.“ ${zuSpaet(k) ? 'Darunter, in Rot: „Und einen Tag auf Post.“' : 'Antwort binnen 24 Stunden, steht auf dem Umschlag.'}`; },
    wahl: [o('Freikarten schicken.', 'Umschlag zu, Marke drauf. Die kommen wieder.', k => fertig(zuSpaet(k) ? 2 : 4, { laune: 3 })(k)), o('Um Entschuldigung bitten.', 'Zwei Sätze, von Hand. Den zweiten versteht man sogar.', k => fertig(zuSpaet(k) ? 0 : 1, { laune: 1 })(k)), o('Zu den anderen legen.', 'Der Stapel wird höher. Er lehnt schon an der Wand.', fertig(0, { laune: -2 }))] },
  { sagt: k => `Keine Post. ${stand(k).treue ? `Dafür eine Liste: ${stand(k).treue} Leute, die wiederkommen wollen.` : 'Wer sich im Park beschwert und keine Antwort bekommt, schreibt hierher.'}`, wahl: [ade('Gut so.')] }] }];

export default {
  id: 'besucher', schichten: [bild], figuren, punkte: [...punkte, ...Info.punkte], dinge: Info.dinge, sammlungen, clean,
  zustaende: { 'besucher-gedraenge': { name: 'Im Gedränge', art: 'schlecht', wenn: k => k.karte === 'park' && !!M.eng, wirkt: { laune: -4 }, tempo: 0.72, erklaert: 'Hier stehen so viele, dass man nur schiebt. Nebenan ist Platz.', sprueche: { alle: ['Wer schiebt?', 'Ich sehe nur Mützen.', 'Nicht stehen bleiben.'] } } },
};
