// Park-Welt, Paket „polar“: Entdeckungen und Fotomotive. Jede Entdeckung hat eine Handlung mit Folge; wo sie steckt, sagt der Hinweis im Album.
import { schluss } from '../simwelt.js';
import { rufname } from '../../ibiza/kern.js';
import { zeiten } from '../bild/licht.js';
import { P, BILD, ALBUM, MOTIVE, FARBEN, fund, st, brennt, grad, stromDa, wirke } from './grund.js';
import { KALT, aussenGrad } from './kaelte.js';
import { decke, stelleDecke } from './decke.js';
import { kletterer } from './wand.js';

const H = 'park-polarhalle';
// [Kennung, Name, Text, Hinweis]
const E = [
  ['schleuse', 'Einmal durch die Klimaschleuse', 'Von 24 Grad auf null in dreißig Metern, ohne Tür.', 'Zwischen Dschungel und Dorf: ganz durchgehen, langsam.'],
  ['kuehlhaus', 'Durch das Kühlhaustor', 'Drüben zischt es, hier knirscht es. Dazwischen beschlägt die Brille.', 'Am anderen Ende der Nordlichtgasse geht es ins Reich der Maschinen.'],
  ['schokolade', 'Brunas Schokolade', 'Beide Hände an die Tasse.', 'Der Wagen steht mitten auf dem Dorfplatz.'],
  ['feuer', 'Am Feuer gestanden', 'Vorne gebraten, hinten gefroren.', 'Ab 18 Uhr geht Ole im Dorf von Schale zu Schale. Eine halbe Stunde nach dem Schluss löscht er sie wieder.'],
  ['anzuenden', 'Selbst angezündet', 'Ole hat die Fackel aus der Hand gegeben.', 'Um sechs geht Ole mit der Fackel von Schale zu Schale. Fragen kostet nichts.'],
  ['ofen', 'Am Ofen aufgetaut', 'Die Finger gehen wieder einzeln.', 'In den Wartebereichen der Halle ist geheizt.'],
  ['frost', 'Frost, der Hund', 'Unterwolle wie eine Heizung.', 'Er ist immer da, wo Ole ist.'],
  ['frierer', 'Zwei Erfrorene gerettet', 'Badehose, Strandkleid, Minusgrade.', 'Am späten Vormittag zittern zwei auf dem Dorfplatz.'],
  ['umhang', 'Umhang der Eisbar', 'Königlich und geliehen.', 'Runa hängt ihn um, am Einlass der Eisbar.'],
  ['skulptur', 'An der Skulptur geklebt', 'Warnschilder haben Gründe.', 'In der Eisbar steht ein Schild an einem Bären aus Eis.'],
  ['robbe', 'Mit der Robbe geredet', 'Sie hat angefangen.', 'Am Wasserloch in der Halle liegen zwei.'],
  ['rentier', 'Glöckchen am Geweih', 'Es hat so geschaut.', 'Drei Rentiere stehen in der Halle, eins trägt etwas am Geweih.'],
  ['raupe', 'In der Schneeraupe gehupt', 'Danach war alles weiß.', 'Sie parkt auf dem Gletscher, die Kabine ist offen.'],
  ['iglu', 'Im Iglu gesessen', 'So still ist es sonst nirgends im Park.', 'Unten im Kletterpark stehen zwei.'],
  ['oberlicht', 'In die Eishöhle geschaut', 'Unten hat jemand zurückgewinkt.', 'In der Halle ist ein Fenster im Boden, hinten rechts.'],
  ['seismograf', 'Ein Erdbeben gemacht', 'Alle gleichzeitig, sonst zählt es nicht.', 'Das Gerät neben dem Zelt misst jeden Hüpfer.'],
  ['logbuch', 'Ins Logbuch geschrieben', 'Direkt unter „Tag 42: Kakao alle, Schnee“.', 'In der Erzählstube liegt es offen auf dem Tisch.'],
  ['wettermast', 'Das Wetter abgelesen', 'Dreizehn Grad, kein Wind, keine Aussicht auf Änderung.', 'In der Halle steht ein Mast mit Messgeräten.'],
  ['nachtlicht', 'Die Halle bei Nacht', 'Heruntergedreht, leer, nur für euch.', 'Nach 23 Uhr läuft das Polarlicht auf kleiner Stufe.'],
  ['theodolit', 'Durch den Theodolit geschaut', 'Der Stern links ist eine Lampe.', 'Ganz oben in der Forschungsstation.'],
  ['kompass', 'Auf dem Kompass gedreht', 'Norden ist da, wo die Schokolade steht.', 'Er liegt in der Mitte des Dorfplatzes, groß wie ein Zimmer.'],
  ['bohrkern', 'Drei Bohrkerne gelesen', 'Getaut, geascht, geatmet.', 'Forschungslager: alle drei Tiefen bohren und deuten.'],
  ['funk', 'Vier Kanäle gehört', 'Ende.', 'Forschungslager: Das Funkgerät hat vier Kanäle.'],
  ['kanne', 'Die Kanne aus dem Zelt', 'Per Funk bestellt, von Nils gebracht.', 'Kanal 4 ist der wichtigste.'],
  ['krone', 'Die Krone', 'Heben, wiegen, beide Arme hoch.', 'Forschungslager: Das Schild am Ring sagt, in welcher Reihenfolge.'],
  ['spurenleser', 'Vier Fährten bestimmt', 'Zehen zählen hilft.', 'Forschungslager: Fuchs, Bär, Hase, Rentier.'],
  ['forscher', 'In die Station aufgenommen', 'Mit Ausweis und Jacken.', 'Alle vier Mitmachstationen, dann zu Dr. Edda Frost.'],
  ['wand-blau', 'Blaue Route', 'Leicht, sagt Sturla.', 'Eiswand.'],
  ['wand-violett', 'Violette Route', 'Die Leiterbrücke schwingt noch.', 'Eiswand, mittel.'],
  ['wand-weiss', 'Weiße Route', 'Drei Stellen, eine Glocke.', 'Eiswand, schwer.'],
  ['glocke', 'Die Glocke geläutet', 'Man hat sie bis ins Lager gehört.', 'Sie hängt ganz oben an der Weißen Route.'],
  ['wand-alle', 'Alle drei Routen', 'Eine vierte gibt es nicht.', 'Blau, Violett, Weiß.'],
  ['bellen', 'Ein Bellen im Rauschen', 'Da ist kein Sender.', 'Zwischen den Kanälen ist noch etwas.', true],
  ['fuenfte', 'Die fünfte Fährte', 'Frisch. Und nicht im Heft.', 'Wer vier Fährten kennt, findet beim Wettermast des Lagers noch eine.', true],
  ['fuchs', 'Der echte Fuchs', 'Auf keiner Gästeliste, in keinem Dienstplan.', 'Er kommt, wenn die Halle leer ist. Nicht hinterherlaufen.', true],
];
const M = [
  ['feuer', 'Dorf mit Feuer', 'Vier Schalen, viel Schnee, ein roter Bart.', 'Dorfplatz, wenn die Schalen brennen.'], ['kompass', 'Der große Kompass', 'Polarlicht aus Mosaik.', 'Mitte des Dorfplatzes, bei Tag und solange es nicht schneit.'],
  ['cafe', 'Arktisches Café', 'Lichterketten bis zum Dach.', 'Vor dem Café, wenn es dämmert.'], ['schleuse', 'Halb Dschungel, halb Eis', 'Auf dem Bild sind zwei Jahreszeiten.', 'Genau in der Mitte der Klimaschleuse, solange es draußen hell ist.'],
  ['spalte', 'Gletscherspalte', 'Der Eingang zur Halle.', 'Unten im Dorf, am Steg zur Halle, wenn die Laternen brennen.'], ['schneefall', 'Dorf im Schneefall', 'Jede Flocke eine andere. Behauptet Edda.', 'Dorfplatz, wenn es schneit.'],
  ['kohle', 'Tor im Dampf', 'Links Glut, rechts Eis.', 'Am Kühlhaustor, wenn es dämmert.'], ['gruen', 'Polarlicht in Grün', 'Das häufigste. Trotzdem.', 'Halle, an einem der Aussichtspunkte: Die Farbe wechselt alle zwanzig Minuten.'],
  ['blau', 'Polarlicht in Blau', 'Tief und kalt.', 'Halle, Aussichtspunkt. Oder die Farbe im Forschungslager selbst stellen.'], ['violett', 'Polarlicht in Violett', 'Das seltenste.', 'Halle, Aussichtspunkt. Geduld oder Forschungslager.'],
  ['krone', 'Die Krone', 'Zwanzig Minuten lang, dann ist sie weg.', 'Halle, Aussichtspunkt, während die Krone steht.'], ['wand', 'Die Eiswand', 'Mit jemandem drin.', 'Vor dem Kletterpark, solange der Park auf hat und jemand in der Wand hängt.'],
  ['rentier', 'Rentier unter Polarlicht', 'Es hat die Augen offen gehabt.', 'Bei den drei Rentieren, solange das Polarlicht voll leuchtet: von der Öffnung bis zum Schluss.'], ['raupe', 'Schneeraupe', 'Rot auf Blau.', 'Vor dem Gletscher, wenn das Polarlicht gerade blau ist.'],
];
const SYMBOL = { schleuse: 'foto-schleuse', kuehlhaus: 'foto-kohle', schokolade: 'schoko', feuer: 'foto-feuer', anzuenden: 'ole', ofen: 't-ofen', frost: 'husky', frierer: 'frierer-1', umhang: 'umhang', skulptur: 't-skulptur', robbe: 't-robbe', rentier: 'foto-rentier', raupe: 'foto-raupe', iglu: 't-iglu', oberlicht: 't-oberlicht', seismograf: 't-seismograf', logbuch: 't-logbuch', wettermast: 't-wettermast', nachtlicht: 'foto-nacht', theodolit: 't-theodolit', kompass: 'foto-kompass', bohrkern: 'bohrkern', funk: 't-funk', kanne: 't-kanne', krone: 'foto-krone', spurenleser: 't-spuren', forscher: 'ausweis', 'wand-blau': 'foto-wand', 'wand-violett': 'foto-wand', 'wand-weiss': 'foto-wand', 'wand-alle': 'sturla', glocke: 't-glocke', bellen: 't-bellen', fuenfte: 't-fuenfte', fuchs: 'fuchs' };
export const sammlungen = {
  [ALBUM]: { name: 'Polar-Tagebuch', text: 'Was man in der Polarlichterwelt nur findet, wenn man stehen bleibt.', bild: BILD('raute'),
    eintraege: E.map(([id, name, text, hinweis, geheim]) => ({ id: P(`e-${id}`), name, text, hinweis, von: hinweis, bild: BILD(SYMBOL[id]), ...(geheim && { geheim: true }), tagebuch: `${name}. ${text}` })),
    belohnung: [
      { ab: 10, text: 'Sturla leiht euch Steigeisen, für immer', wirkung: { gib: { [P('steigeisen')]: 1 }, laune: 6 } },
      { ab: 24, text: 'Ein Kristall vom Rand der Gletscherspalte', wirkung: { gib: { [P('kristall')]: 1 }, laune: 10 } },
      { alle: true, text: 'Das Tagebuch ist voll', wirkung: { laune: 20, ruf: { personal: 10 }, tagebuch: 'Das Polar-Tagebuch ist voll. Dr. Edda Frost hat es gestempelt. Mit Schnee.' } }] },
  [MOTIVE]: { name: 'Bilder aus dem Eis', text: 'Vierzehn Motive. Für jedes gibt es einen richtigen Moment.', bild: BILD('foto-gruen'),
    eintraege: M.map(([id, name, text, hinweis]) => ({ id: P(`m-${id}`), name, text, hinweis, von: hinweis, bild: BILD(`foto-${id}`), tagebuch: `Foto: ${name}. ${text}` })),
    belohnung: [{ ab: 7, text: 'Die Hälfte der Bilder', wirkung: { laune: 6 } }, { alle: true, text: 'Alle vierzehn Bilder. Die Frau mit Kamera nickt', wirkung: { laune: 15, ruf: { gaeste: 5 }, tagebuch: 'Alle vierzehn Polar-Motive. Die Frau mit Kamera hat elf.' } }] },
};
export const dinge = {
  [P('steigeisen')]: { name: 'Steigeisen', text: 'Zwölf Zacken je Fuß. Solange sie in der Tasche sind, hält an der Eiswand jeder Tritt besser.', stapel: 1, bild: BILD('steigeisen') },
  [P('kristall')]: { name: 'Eiskristall', text: 'Hält man ihn in der Polarhalle gegen die Decke, wechselt das Polarlicht die Farbe.', stapel: 1, bild: BILD('raute'),
    benutzen: { wenn: { raum: H }, sperre: 'Hier ist kein Polarlicht, das ihn brechen könnte.', bleibt: true, wirkung: k => { const d = decke(k.l, st(k).decke); stelleDecke(st(k), k.l, { farbe: FARBEN[(FARBEN.indexOf(d.farbe) + 1) % 3] }); wirke({ ton: 'wave', laune: 1, zaehle: P('kristall') }, k); }, sagt: 'Ein Funken im Stein, und oben läuft eine andere Farbe durch die Vorhänge.' } },
};

// ---------- Fotomotive ----------
const KLICK = [{ f: 1900, t: 0.03, g: 0.12, type: 'square' }, { f: 1200, t: 0.05, g: 0.1, type: 'square' }];
const REIHE = { christian: 'Christian: „Behalten. Bilder steigen im Wert.“', hildegard: 'Hildegard: „Ich hab die Augen zu. Noch mal.“ Es gibt kein Nochmal.', viktor: 'Viktor steht im Bild wie ein Denkmal: beleidigt und standfest.', ramona: 'Ramona schaut nach, ob es ihre gute Seite ist. Sie hat zwei.', micha: 'Micha hält sein Handy vor die Kamera, damit man sieht, dass er auch eins macht.' };
const wer = k => (k.team.length ? k.team[k.l.tag % k.team.length] : 'christian');
const motiv = (id, wo, wenn = null) => { const m = M.find(x => x[0] === id), eintrag = { [MOTIVE]: P(`m-${id}`) }, da = { gesammelt: { [MOTIVE]: P(`m-${id}`) } };
  return { id: P(`motiv-${id}`), ...wo, name: `Motiv: ${m[1]}`, zeichen: 'ansehen', wenn: { alle: [{ nicht: da }, wenn].filter(Boolean) }, tun: { wirkung: { tun: { frei: true, rede: { id: P(`motiv-${id}`), name: m[1], bild: BILD(`foto-${id}`), ohneMerk: true, rede: [{ sagt: `${m[2]} Genau jetzt stimmt alles.`, wahl: [
    { text: 'Abdrücken', wirkung: { sammle: eintrag, effekt: { art: 'blitzt' }, ton: KLICK, laune: 2, zaehle: P('foto') }, sagt: `Klick. ${m[1]}.` },
    { text: 'Alle stellen sich davor', wirkung: { sammle: eintrag, effekt: { art: 'blitzt' }, ton: KLICK, laune: 4, dauert: 2, zaehle: P('foto') }, sagt: k => `Klick. ${REIHE[wer(k)] || 'Alle drauf, alle scharf.'}` },
    { text: 'Noch warten' }] }] } } } } }; };
const oben = k => decke(k.l, st(k).decke, stromDa(k) ? 'an' : 'aus', schluss(k.s));
const farbe = f => k => { const d = oben(k); return d.form !== 'krone' && d.farbe === f && d.k >= 0.6 && d.an > 0.1; };
const TAG = { zeit: ['08:00', '17:00'] }, DAEMMERT = { eins: [{ zeit: ['16:45', '21:00'] }, { zeit: ['06:45', '08:15'] }] };
const AUS = { karte: H, at: [63, 40] };
const motive = [
  motiv('feuer', { karte: 'park', at: [388, 232] }, k => brennt(k, 0)), motiv('kompass', { karte: 'park', at: [398, 240] }, { alle: [TAG, { nicht: { wetter: 'schnee' } }] }), motiv('cafe', { karte: 'park', at: [382, 232] }, DAEMMERT),
  motiv('schleuse', { karte: 'park', at: [401, 210] }, TAG), motiv('spalte', { karte: 'park', at: [403, 254] }, k => zeiten(k.l.min).lampen > 0.4), motiv('schneefall', { karte: 'park', at: [400, 230] }, { wetter: 'schnee' }), motiv('kohle', { karte: 'park', at: [338, 287] }, DAEMMERT),
  ...FARBEN.map(f => motiv(f, AUS, farbe(f))), motiv('krone', AUS, k => { const d = oben(k); return d.form === 'krone' && d.an > 0.1; }),
  motiv('wand', { karte: H, at: [55, 52] }, k => kletterer(k.l).some(q => q.klettert && q.art === 'wand')), motiv('rentier', { karte: H, at: [18, 51] }, k => oben(k).an > 0.95), motiv('raupe', { karte: H, at: [13, 73] }, farbe('blau')),
];

// ---------- Entdeckungen am Ort ----------
const ding = (id, wo, name, zeichen, sagt, wahl, x = {}) => ({ id: P(id), ...wo, name, zeichen, ohneMerk: true, ...x, rede: [{ sagt, wahl: [...wahl, { text: 'Weiter' }] }] });
const HUEPF = { christian: '2,1. „Wie der Markt am Montag.“', hildegard: '3,4. „Ich hab noch gar nicht richtig.“', viktor: '4,0. Er ist nicht gesprungen. Er hat sich hingesetzt.', ramona: '1,8, mit Drehung.', micha: '0,3. Er hat den Knopf gesucht.' };
const orte_ = [
  ding('kompass', { karte: 'park', at: [396, 240] }, 'Kompass', 'machen', 'Ein Kompass aus Stein, groß wie ein Zimmer. Die rote Spitze zeigt nach Norden.', [
    { text: 'Einmal im Kreis drehen', wirkung: { ...fund('kompass'), laune: 2, erholung: -1, effekt: { art: 'bebt' } }, sagt: k => `Alle drehen sich, bis keiner mehr weiß, wo oben ist. ${rufname(wer(k))} zeigt sehr sicher auf den Schokoladenwagen. Norden.` }]),
  ding('robbe', { ort: H, platz: 'geraet', was: 'tier-robbe' }, 'Robbe', 'reden', 'Die Robbe am Eisloch hebt den Kopf. „Orrr.“ Dann schaut sie, was ihr damit macht.', [
    { text: '„Orrr.“', chance: { kunst: 'bluff', basis: 0.6 }, gut: { sagt: '„Orrr!“ „ORRR!“ Die zweite Robbe klatscht. Ein Kind klatscht auch. Es war ein gutes Gespräch.', wirkung: { ...fund('robbe'), laune: 6, effekt: { art: 'jubelt', r: 6 } } }, schlecht: { sagt: 'Falscher Dialekt. Die Robbe dreht sich um.', wirkung: { laune: 1 } } }]),
  ding('rentier', { ort: H, platz: 'geraet', was: 'tier-rentier' }, 'Rentier', 'machen', 'Am Geweih hängt ein Glöckchen. Das Tier bewegt sich, aber nur alle zwölf Sekunden und immer gleich.', [
    { text: 'Läuten', wirkung: { ...fund('rentier'), ton: 'bells', laune: 3 }, sagt: 'Es klingelt. Alle drei Rentiere drehen den Kopf. Das machen sie sonst nie, sagt Edda später.' }]),
  ding('raupe', { ort: `${H}.eis-gletscher`, platz: 'geraet', was: 'schneeraupe' }, 'Schneeraupe', 'fahren', 'Die Kabine ist offen, der Schlüssel fehlt. Die Hupe braucht keinen.', [
    { text: 'Hupen', wirkung: { ...fund('raupe'), ton: { f: 196, t: 0.7, type: 'sawtooth', g: 0.18 }, nass: 6, [KALT]: 6, laune: 6, effekt: [{ art: 'bebt', ms: 900 }, { art: 'spritzt', n: 24, r: 3, farbe: '#F4FAFF', gruppe: true }] }, sagt: 'TUUUT. Oben am Gletscher löst sich etwas. Unten steht jetzt eine Familie aus Schnee.' }]),
  ding('iglu', { ort: `${H}.eiswand`, platz: 'geraet', was: 'iglu', jede: true }, 'Iglu', 'setzen', 'Der Eingang ist für Kinder gemacht. Drinnen brennt ein Licht aus Papier.', [{ text: 'Hineinkriechen', tun: { aktivitaet: P('iglu') } }]),
  ding('oberlicht', { karte: H, at: [77, 77] }, 'Fenster im Eis', 'ansehen', 'Im Boden ist ein Fenster. Darunter: ein Zimmer aus Eis, ein Bett, Felle, eine Lampe. Jemand wohnt da.', [
    { text: 'Winken', wirkung: { ...fund('oberlicht'), laune: 4, effekt: { art: 'steigt', was: 'herz' } }, sagt: 'Unten setzt sich jemand mit Mütze auf und winkt zurück. Dann zieht er sich die Decke über den Kopf. Minus zwei Grad, und er hat Urlaub.' }]),
  ding('seismograf', { ort: H, platz: 'geraet', was: 'seismograf' }, 'Seismograf', 'machen', 'Eine Nadel zeichnet einen Strich. Er ist sehr gerade. Es wäre schade, wenn das so bliebe.', [
    { text: 'Alle springen, auf drei', wirkung: { ...fund('seismograf'), laune: 5, satt: -1, [KALT]: -10, effekt: [{ art: 'bebt', ms: 700 }, { art: 'jubelt', r: 3 }] }, sagt: k => `Die Nadel schlägt aus. ${k.team.map(t => (HUEPF[t] ? `${rufname(t)}: ${HUEPF[t]}` : '')).filter(Boolean).slice(0, 3).join(' ')}` }]),
  ding('logbuch', { ort: `${H}.legende-warte`, platz: 'geraet', was: 'logbuch' }, 'Logbuch', 'machen', 'Tag 40: Schnee. Tag 41: Schnee. Tag 42: Kakao alle, Schnee. Danach ist Platz.', [
    { text: 'Etwas hineinschreiben', wirkung: { ...fund('logbuch'), laune: 3 }, sagt: k => ({ christian: 'Christian schreibt: „Tag 43. Schnee überbewertet. Halte trotzdem.“', hildegard: 'Hildegard schreibt: „Tag 43. Hier müsste mal gewischt werden.“', viktor: 'Viktor schreibt: „Tag 43. Ich widerspreche Tag 41.“', ramona: 'Ramona malt ein Herz und schreibt ihre Schuhgröße dazu.', micha: 'Micha sucht den Speichern-Knopf.' }[k.s.wer] || 'Tag 43: Besuch.') }]),
  ding('wettermast', { ort: H, platz: 'geraet', was: 'wettermast' }, 'Wettermast', 'ansehen', k => `Halle ${grad(k).toFixed(1).replace('.', ',')} Grad, Soll 13. Draußen ${aussenGrad(k.l)}. Wind: keiner. Nordlicht: ${({ gruen: 'grün', blau: 'blau', violett: 'violett' })[decke(k.l, st(k).decke).farbe]}.`, [
    { text: 'Ins Windrad pusten', wirkung: { ...fund('wettermast'), laune: 3, [KALT]: 2 }, sagt: 'Windstärke zwei, aus Richtung Familie. Es wird aufgezeichnet.' }]),
  ding('theodolit', { ort: 'park-forschungsstation-og2.observatorium', platz: 'geraet', was: 'theodolit' }, 'Theodolit', 'ansehen', 'Ein Fernrohr mit Winkelmesser, auf den Himmel gerichtet.', [
    { text: 'Durchsehen', wirkung: { ...fund('theodolit'), laune: 3 }, sagt: k => (k.l.wetter?.faellt ? 'Schneeflocken, sehr groß. Eine sieht zurück.' : k.l.min > 1080 || k.l.min < 420 ? 'Grüne Schleier über dem Dorf, dahinter Sterne. Der helle Stern links ist die Lampe am Leuchtturm.' : 'Taghimmel. Der Punkt in der Mitte ist ein Fleck auf der Linse. Er hat einen Namen, sagt das Schild: Gustav.') }]),
  ding('skulptur', { ort: `${H}.eisbar`, platz: 'geraet', was: 'eisskulptur' }, 'Eisskulptur', 'ansehen', 'Ein Bär aus Eis, von innen beleuchtet. Davor ein Schild: „Bitte nicht mit der Zunge.“ Darunter eine Strichliste.', [
    { text: 'Jemand macht es natürlich doch', wirkung: [{ wirkung: { ...fund('skulptur'), dauert: 8, laune: 6, [KALT]: 8 } }, { wirkung: { besuch: { figur: P('runa'), ruft: 'Nicht ziehen! Ich komme!', rede: [
      { sagt: k => `${rufname(k.s.wer === '*' ? 'christian' : k.s.wer)} klebt. „Daf ift nicht luftig.“ Runa gießt lauwarmes Wasser darüber, bis es knackt, und macht einen Strich auf die Liste.`, wahl: [{ text: 'Danke, Runa' }] }] } } }] }]),
];
export const punkte = [...motive, ...orte_];
export const aktivitaeten = {
  [P('iglu')]: { form: 'dauer', name: 'Im Iglu', text: 'Man hört das eigene Blut. Und Micha, der fragt, wie lange noch.', ort: `${H}.eiswand`, min: 12, haltung: 'sitzt', wirkt: { erholung: 70, [KALT]: -80 }, fertig: 'Draußen klettern sie noch. Drinnen war es eine Woche später.', ende: { ...fund('iglu'), laune: 4 } },
};
