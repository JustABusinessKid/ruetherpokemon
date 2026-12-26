// Ibiza-Welt, Paket „hafen“: Fährterminal (Schalter, Anzeigetafel, Wartende; Schiffe legen nach Fahrplan an und ab, mitfahren kann man nie), Hafenrundfahrt
// (40 Urlaubsminuten, der Kapitän erklärt alles falsch, vom Wasser sieht man, was auf den Yachten los ist) und der Kreuzfahrttag (hafen-kreuzfahrt: Die Stadt ist voll,
// Preise steigen, Führungen im Akkord). Fahrplan, Gründe, Namen und alles, was der Kapitän sagt, sind erfunden.
import { wirke, hhmm, minuten } from '../kern.js';
import { H, FAEHRE, KREUZ, VOLL, klebe, lerne, wt, preisOption, WEG } from './hilfe.js';

const TERMINAL = 'stadt.faehrterminal';
export const FAHRPLAN = ['08:30', '11:30', '14:30', '17:30', '20:00'], LIEGEZEIT = 25;
// Ausgebucht, jeden Tag aus einem anderen Grund
export const GRUND = {
  mo: 'Ausgebucht. Ein Kegelclub aus Gütersloh hat alle Plätze. Auch die Stehplätze. Sie kegeln an Deck.',
  di: 'Ausgebucht. Heute fährt nur Fracht: vierhundert Liegestühle für Formentera. Die liegen schon.',
  mi: 'Ausgebucht. Das Kreuzfahrtschiff hat die Fähre für einen Landausflug gemietet. Alle beide.',
  do: 'Ausgebucht. Eine Hochzeit. Die Braut ist an Bord, der Bräutigam noch nicht, deshalb fährt keiner.',
  fr: 'Ausgebucht. Freitags fahren die, die montags gebucht haben. Für nächsten Freitag hätten Sie letzten Montag kommen müssen.',
  sa: 'Ausgebucht. Ein Filmteam dreht „Die Fähre“. Es spielt auf einer Fähre. Sie brauchen sie leer.',
  so: 'Ausgebucht. Sonntags fährt die Fähre für die Besatzung. Die will auch mal nach Formentera.',
};
const naechste = k => FAHRPLAN.map(minuten).find(m => m + LIEGEZEIT > k.l.min);
const tafel = k => { const n = naechste(k), an = n != null && k.l.min >= n; return `ABFAHRT FORMENTERA\n${FAHRPLAN.map(z => `${hhmm(minuten(z) + LIEGEZEIT)}  AUSGEBUCHT`).join(' · ')}. ${n == null ? 'Heute legt keine mehr an.' : an ? `Die Fähre liegt am Pierkopf, bis ${hhmm(n + LIEGEZEIT)}.` : `Nächste Ankunft ${hhmm(n)}.`}`; };
const gehoertGrund = k => { const n = (k.s.flags[H('gruende')] || 0) | (1 << k.l.wt); wirke([{ wirkung: { flag: { [H('gruende')]: n }, sammle: klebe('ausgebucht'), merke: { gefragt: '+1' } } }, { wenn: () => n === 127, wirkung: { sammle: klebe('gruende') } }], k); };
const anlegen = (von, eintrag) => FAHRPLAN.flatMap(z => [{ von: z, wenn: { ereignis: FAEHRE }, ...eintrag }, { von: z, ...von }]);

const amparo = {
  id: H('schalter'), name: 'Señora Amparo', zeigName: true, tags: ['hafen-terminal'], look: { hemd: '#1F3A5F', hose: '#1F3A5F', kurz: false, haar: '#28282F', brille: true },
  tag: [WEG, { von: '07:30', ort: TERMINAL, platz: 'personal', tut: 'sitzt am Schalter' }, { von: '20:30', weg: true }],
  nah: [{ r: 3, sagt: ['Ausgebucht.', 'Bevor Sie fragen: ausgebucht.'], einmal: 'besuch' }],
  rede: [{ sagt: k => GRUND[wt(k)], wirkung: gehoertGrund, wahl: [
    { text: 'Und morgen?', sagt: 'Morgen ist auch ausgebucht. Aus einem anderen Grund. Kommen Sie vorbei, ich sage ihn Ihnen.' },
    { text: 'Ramona rechnet nach', wenn: { team: 'ramona' }, sagt: 'Ramona zählt die Sitze auf dem Aushang, dann die Leute in der Halle. „Da sind achtzig frei.“ Señora Amparo zählt auch. „Die sind reserviert. Für Ausgebuchte.“ Ramona schreibt sich das auf.', wirkung: { laune: 2, merke: { ramona: '+1' }, sammle: klebe('nachgerechnet') } },
    { text: 'Viktor verlangt das Beschwerdebuch', wenn: { team: 'viktor' }, dauert: 10, sagt: 'Es gibt eines. Es ist ausgebucht: Die letzte freie Zeile ist von 2019. Viktor schreibt an den Rand. Mit Datum und Uhrzeit.', wirkung: { laune: 3, merke: { viktor: '+1' }, sammle: klebe('nachgerechnet') } },
    { text: 'Christian: Was kostet es, wenn es etwas gäbe?', wenn: { team: 'christian' }, sagt: k => `Einfach ${k.l.ereignisse.includes(KREUZ) ? 'sechsundsiebzigtausend' : 'einundfünfzigtausend'} Sats. Christian rechnet die Strecke in Sats je Meter um und ist froh, dass es ausgebucht ist.`, wirkung: { laune: 1 } },
    { text: 'Danke.' }] }],
};
const wartende = {
  id: H('wartende'), name: 'Wartende', n: 8, versatz: 9, tags: ['hafen-terminal'], look: { hand: 'koffer' },
  tag: [WEG, { von: '08:00', ort: TERMINAL, platz: 'sitz', tut: 'wartet auf die Fähre' }, { von: '12:00', ort: TERMINAL, platz: 'schlange', tut: 'steht am Schalter' }, { von: '13:00', ort: TERMINAL, tut: 'wartet auf die Fähre' }, { von: '20:30', weg: true }],
  nah: [{ r: 3, sagt: ['Wir warten seit Dienstag.', 'Angeblich wird manchmal einer krank.', 'Mein Mann holt Kaffee. Seit zwei Fähren.'], einmal: 'besuch' }],
  plausch: [['Haben Sie ein Ticket?', 'Nein. Sie?', 'Nein.', 'Schön hier.'], ['Was hat sie heute gesagt?', 'Kegelclub.', 'Gestern waren es Liegestühle.']],
  rede: [{ sagt: 'Wir sammeln die Gründe. Wer alle sieben hat, sagt man, bekommt ein Ticket. Es hat noch keiner alle sieben.', wahl: [{ text: 'Viel Glück.' }] }],
};
const passagiere = {
  id: H('passagiere'), name: 'Leute von der Fähre', n: 12, versatz: 1, tags: ['hafen-terminal'], look: { hand: 'koffer' },
  tag: [WEG, ...anlegen({ weg: true }, { ort: TERMINAL, platz: 'halt', tut: 'steigt aus' })],
  nah: [{ r: 3, sagt: ['Wo geht es zur Altstadt?', 'Formentera war ausgebucht. Wir waren trotzdem da.'], einmal: 'besuch' }],
  rede: [{ sagt: 'Wie wir an die Tickets gekommen sind? Geerbt. Von meiner Großmutter.', wahl: [{ text: 'Glückwunsch.' }] }],
};

// ---------- Hafenrundfahrt ----------
const BALTASAR = H('baltasar');
const FALSCH = [
  'Links die Kathedrale. Erbaut von den Wikingern, als Leuchtturm. Darum ist sie oben.',
  'Die Mauer da oben ist aus dem Jahr 1987. Davor war da ein Zaun.',
  'Der Obelisk erinnert an die Erfindung der Sangria. Ein Korsar hat sie hier zum ersten Mal verschüttet.',
  'Diese Yachten gehören alle demselben Mann. Er kann sich nicht entscheiden.',
  'Unter uns liegt die versunkene Stadt Atlantis. Bei klarem Wasser sieht man die Tiefgarage.',
  'Rechts die Mole. Sie ist beweglich. Im Winter wird sie eingefahren.',
  'Ibiza heißt übersetzt „die Insel ohne Parkplatz“. Das stimmt als Einziges.',
];
const etappe = (i, nach) => ({ id: `fahrt${i}`, nur: true, sagt: k => `${FALSCH[(k.l.tag + i) % FALSCH.length]} Niemand widerspricht. Das Boot tuckert weiter. Wohin schaut ihr?`, wahl: [
  { text: 'Durchs Bullauge der Gran Dividendo', dauert: 10, sagt: 'Durch das Bullauge der Kabine: Ein Mann mit Kapitänsmütze dreht an einem Tresor. Vier Rädchen. Er murmelt dabei sein Geburtsjahr. Laut. Er ist allein, denkt er.', wirkung: lerne('tresor'), weiter: nach },
  { text: 'Auf das Heck der Gran Dividendo', dauert: 10, sagt: 'Am Heck hängt die Badeleiter im Wasser, daneben hängt eine Leine durch, die straff sein müsste. Niemand steht dort. Alle stehen vorn.', wirkung: lerne('heck'), weiter: nach },
  { text: 'Auf die Gangway', dauert: 10, sagt: 'Der Mann in Schwarz an der Gangway sieht auf die Uhr, dann zur Kombüse. Er sieht aus wie einer, der jeden Tag zur selben Minute isst.', wirkung: lerne('wache'), weiter: nach },
  { text: 'Auf die Yachten am Ostkai', dauert: 10, sagt: 'Auf der längsten putzen drei Mann ein Deck, auf dem keiner steht. Auf der nächsten spielt eine alte Dame Karten. Auf der dritten malt einer am Heck.', wirkung: [{ wirkung: lerne('gisela') }, { wirkung: lerne('aktenzeichen') }], weiter: nach },
  { text: 'Einfach aufs Wasser', dauert: 10, sagt: 'Das Wasser ist grün, dann blau, dann schwimmt eine Sandale vorbei.', wirkung: { erholung: 6, laune: 3 }, weiter: nach }] });
const fahrtEnde = { id: 'fahrt-ende', nur: true, sagt: '„Und damit endet unsere Fahrt um die Welt“, sagt Kapitän Baltasar. „Trinkgeld ist auf dieser Insel gesetzlich vorgeschrieben.“', wahl: [
  { text: 'Trinkgeld geben', kostet: { sats: 100 }, pleite: 'Dafür reicht es nicht.', sagt: 'Er salutiert. „Für Sie stimmt morgen alles.“', wirkung: { merke: { trinkgeld: '+1' }, ruf: { hafen: 1 } } },
  { text: 'Viktor: Das steht in keinem Gesetz.', wenn: { team: 'viktor' }, sagt: '„Doch. Im Seerecht. Paragraf elf.“ „Paragraf elf regelt die Flaggenführung.“ Baltasar nimmt die Mütze ab. Er hat seinen Meister gefunden.', wirkung: { laune: 5, merke: { viktor: '+1' } } },
  { text: 'Aussteigen' }] };
const baltasar = {
  id: BALTASAR, name: 'Kapitän Baltasar', zeigName: true, tags: ['hafen-rundfahrt'], look: { hemd: '#FFFFFF', hose: '#1F3A5F', kurz: false, hut: 'kappe', haar: '#FFFFFF', hand: 'schild' },
  tag: [WEG, { von: '10:00', ort: 'stadt.kai-west', platz: 'liegeplatz', was: 16, wenn: { nicht: { wetter: ['regen', 'flut', 'nachflut'] } }, tut: 'ruft zur Rundfahrt' }, { von: '10:00', weg: true }, { von: '19:00', weg: true }],
  nah: [{ r: 5, sagt: ['Hafenrundfahrt! Vierzig Minuten! Alles erklärt!', 'Einsteigen! Das Boot ist älter als die Burg!'], einmal: 'besuch' }],
  rede: [
    { sagt: k => `Die „Sirena de Hierro“. Vierzig Minuten um das ganze Becken, und ich erkläre alles. ${k.s.merk[BALTASAR]?.fahrten ? 'Ihr wart schon mal dabei. Heute erzähle ich es anders.' : 'Ich fahre das seit 1971. Ich weiß alles.'}`, wahl: [
      ...preisOption({ text: 'Einsteigen', pleite: 'Ohne Sats fährt nicht einmal dieses Boot.', sagt: 'Der Motor hustet, das Boot legt ab. Vom Wasser sieht die Stadt aus wie ein Stapel weißer Würfel mit einer Kirche obendrauf.', wirkung: { merke: { fahrten: '+1' }, sammle: klebe('rundfahrt'), zaehle: H('rundfahrt'), tagebuch: 'Hafenrundfahrt mit Kapitän Baltasar. Nichts davon stimmt. Wir wissen jetzt trotzdem mehr.' }, weiter: 'fahrt0' }, 600, 900),
      { text: 'Stimmt das alles, was Sie erzählen?', sagt: 'Alles. Manches sogar zweimal.' }, { text: 'Später.' }] },
    etappe(0, 'fahrt1'), etappe(1, 'fahrt2'), etappe(2, 'fahrt3'), etappe(3, 'fahrt-ende'), fahrtEnde],
};

// ---------- Kreuzfahrttag ----------
const RUNDE = ['stadt.kai-west', 'stadt.obelisk', 'stadt.placa-constitucio', 'stadt.portal-taules', 'stadt.hippiemarkt', 'stadt.vara-de-rey', 'stadt.kai-ost'];
const kreuzfahrer = {
  id: H('kreuzfahrer'), name: 'Kreuzfahrer', n: 30, versatz: 4, tags: ['hafen-kreuzfahrer', 'tourist'], look: { hut: 'kappe', hemd: '#F2994A', hand: 'kamera' },
  tag: [WEG, { von: '09:00', runde: RUNDE, takt: 25, wenn: VOLL, tut: 'hat vier Stunden Landgang' }, { von: '09:00', weg: true }, { von: '17:00', weg: true }],
  nah: [{ r: 3, sagt: ['Ist das hier schon Mallorca?', 'Wir müssen um fünf zurück sein. Wo ist das Schiff? Ach, da. Überall.', 'Entschuldigung, wo gibt es hier das Buffet?'], einmal: 'besuch' }],
  plausch: [['Kabine mit Balkon?', 'Innen. Aber mit Bild vom Balkon.'], ['Wie heißt die Stadt?', 'Tag vier.']],
  rede: [{ sagt: ['Wir haben neun Städte in sieben Tagen. Diese hier ist die mit dem Berg.', 'Das Schiff hat vierzehn Decks. Ich war auf zweien.'], wahl: [
    { text: 'Hildegard zeigt ihnen den Weg', wenn: { team: 'hildegard' }, sagt: 'Hildegard zeigt nach oben und erklärt den Weg so genau, dass sechs Leute mitschreiben. Zwei wollen sie als Reiseleitung buchen.', wirkung: { laune: 4, ruf: { hafen: 1 } } }, { text: 'Schönen Landgang.' }] }],
};
const fuehrerin = {
  id: H('fuehrung'), name: 'Stadtführerin im Akkord', n: 3, versatz: 8, tags: ['hafen-kreuzfahrer'], look: { hemd: '#EB5757', hose: '#28282F', hand: 'schirm', handFarbe: '#EB5757', kurz: false },
  tag: [WEG, { von: '09:00', runde: RUNDE, takt: 9, wenn: VOLL, tut: 'führt im Akkord' }, { von: '09:00', weg: true }, { von: '17:00', weg: true }],
  nah: [{ r: 4, sagt: ['Gruppe sieben zu mir! Sieben! Nicht siebzehn!', 'Links Kirche, rechts Meer, weiter, weiter!'], einmal: 'besuch' }],
  rede: [{ sagt: 'Vierzehn Sehenswürdigkeiten in zwölf Minuten, 450 Sats. Fragen bitte schriftlich, nach der Abfahrt.', wahl: [
    { text: 'Mitlaufen', kostet: { sats: 450 }, pleite: 'Ohne Sats keine Führung, nicht einmal eine schnelle.', dauert: 12, sagt: '„Tor, Mauer, Kirche, Kanone, Aussicht, Foto, weiter, Burg, zu, weiter, Laden meines Schwagers, fertig.“ Ihr steht wieder, wo ihr losgegangen seid. Ihr schwitzt.', wirkung: { erholung: -4, laune: -1, sammle: klebe('akkord'), zaehle: H('akkord'), kennt: ['stadt.portal-taules', 'stadt.kathedralplatz'], tagebuch: 'Stadtführung im Akkord: vierzehn Sehenswürdigkeiten in zwölf Minuten. Wir erinnern uns an den Laden des Schwagers.' } },
    { text: 'Hildegard: Langsamer, junge Frau.', wenn: { team: 'hildegard' }, sagt: 'Die Führerin bleibt stehen. Zum ersten Mal heute. Vierzig Leute laufen auf. „Danke“, sagt eine von hinten.', wirkung: { laune: 3 } },
    { text: 'Nein danke.' }] }],
};

export default {
  figuren: [amparo, wartende, passagiere, baltasar, kreuzfahrer, fuehrerin],
  ereignisse: [
    { id: FAEHRE, name: 'Fähre am Pierkopf', text: 'Die Fähre legt an.', still: true, chance: 1 /* jedes Mal, aber nicht im Tagesprogramm des Hotels: Wann sie kommt, steht in der Stadt unter „Man hört“ und an der Tafel */, ort: TERMINAL, um: FAHRPLAN, dauer: LIEGEZEIT,
      wirkung: [{ wenn: { raum: 'stadt' }, wirkung: { ton: [{ f: 147, t: 0.7, type: 'sawtooth' }, { f: 147, t: 0.4, type: 'sawtooth' }], effekt: { art: 'ruft', ort: TERMINAL, platz: 'halt', text: 'TUUT', ms: 2400 } } },
        { wenn: { ort: TERMINAL }, wirkung: { sammle: klebe('faehre'), sagt: 'Die Fähre schiebt sich an den Pierkopf. Leute steigen aus. Niemand steigt ein.' } }] },
    { id: KREUZ, name: 'Kreuzfahrtschiff im Hafen', text: 'Ein Kreuzfahrtschiff hat am Pier festgemacht. Die Stadt ist voll, alles kostet mehr.', still: true, ort: 'stadt.kai-ost', tage: ['mi', 'sa'], um: '09:00', dauer: 480, tagebuch: 'Kreuzfahrttag in Ibiza-Stadt: viertausend Leute mit demselben Hut.' },
  ],
  punkte: [
    { id: H('anzeige'), ort: TERMINAL, platz: 'theke', i: 0, name: 'Anzeigetafel', zeichen: 'karte', rede: [{ sagt: tafel, wahl: [
      { text: 'Auf die nächste Fähre warten', wenn: k => naechste(k) != null && k.l.min < naechste(k), zeige: 'immer', sperre: 'Heute kommt keine mehr, oder sie liegt gerade da.', wirkung: k => wirke({ warte: { bis: hhmm(naechste(k)) } }, k), sagt: 'Ihr setzt euch zu den anderen.' },
      { text: 'Weitergehen' }] }] },
    { id: H('bug'), karte: 'stadt', at: [216, 330], name: 'Bug des Kreuzfahrtschiffs', zeichen: 'lupe', wenn: VOLL, rede: [{ sagt: 'Der Bug ragt über den Pier wie ein Hochhaus, das umgefallen ist. Oben winkt jemand. Von unten sieht man nur den Arm.', wahl: [
      { text: 'Zurückwinken', sagt: 'Vierzehn Decks winken zurück.', wirkung: { laune: 3, sammle: klebe('bug'), effekt: { art: 'jubelt', r: 6 } } },
      { text: 'Christian schätzt die Tagesrate', wenn: { team: 'christian' }, sagt: 'Viertausend Kabinen, Vollpension, Getränkepaket. Christian kommt auf eine Zahl, bei der er den Hut zieht, und dann auf die Hafengebühr, bei der er ihn wieder aufsetzt.', wirkung: { laune: 2, sammle: klebe('bug') } },
      { text: 'Weitergehen' }] }] },
  ],
  orte: {
    [TERMINAL]: { klang: [{ wenn: { ereignis: FAEHRE }, rauschen: { laut: 0.6, tief: 300, welle: 0.4 } }, { rauschen: { laut: 0.35, tief: 1600 } }] },
  },
  ansagen: [{ phase: 'pool', wenn: [{ raum: 'stadt' }, VOLL], text: 'Am Pier liegt ein Kreuzfahrtschiff. In jeder Gasse steht jemand mit Stadtplan. Heute kostet alles mehr.' }],
  daten: [{ sammle: { [H('album')]: ['ausgebucht', 'gruende', 'nachgerechnet', 'rundfahrt', 'akkord', 'bug', 'faehre'].map(x => H(`a-${x}`)) } }, { flag: [H('w-tresor'), H('w-heck'), H('w-wache'), H('w-gisela'), H('w-aktenzeichen')] }],
};
