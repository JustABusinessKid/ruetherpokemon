// Ibiza-Welt, Paket „altstadt“: die Kathedrale (Karte stadt-kathedrale, erfunden). Kleiderregel am Portal, Stille im Schiff (der Küster passt auf), Kerzen,
// Opferstock, Beichtstuhl, Sakristei, Turmaufgang mit Kasse, oben die Glocke: zur vollen Stunde ein Dienst, sonst eine Tat. Samstags Hochzeit.
import { wirke, hat, gilt, aktivVon } from '../kern.js';
import { A, B, ST, KAT, KA, DV, FOTOS, DURST, KAMERA, WEITER, an, am, bei, punkt, mein, tor, zeit, laeuft } from './hilfe.js';

const KUESTER = A('kuester'), BEDECKT = A('bedeckt'), LAUT = A('laut'), HOCHZEIT = A('hochzeit'), JA = A('ja'), REIS = A('reis'), STRAUSS = A('brautstrauss'), BUND = A('schluesselbund');
const PLATZ = ST('kathedralplatz');
const aktiv = (k, z) => aktivVon(k.s).includes(z), heute = (k, key) => k.s.einmal[key] === k.l.tag;
const raus = { versetze: { ort: PLATZ, platz: 'treff' } };
// Regeln der Kirchentür gelten an der Tür: Wer drin ist, scheitert in Turm und Sakristei nicht mehr an ihnen (Bereiche erben die Regeln ihres Raums)
const anDerTuer = regel => k => k.karte === KAT || gilt(regel, k);
const lauter = (min = 4) => ({ zustand: { [LAUT]: min } });
const KERZEN = [
  ['Für die Familie', null, 1, 'Eine Kerze für die Familie. Sie brennt schief, aber sie brennt.'],
  ['Christian: Für den Kurs', 'christian', 2, 'Christian stellt sie ganz nach vorn. „Sicher ist sicher. Diversifikation.“'],
  ['Micha: Für die PS3', 'micha', 3, 'Micha flüstert etwas von Laufwerk und Laser. Die Heilige der Fischer hört zu. Sie kennt sich mit Netzen aus.'],
  ['Viktor: Für das Knie', 'viktor', 4, 'Viktor zündet sie an und setzt sich gleich daneben. Vorsorglich.'],
  ['Für schönes Wetter', null, 5, 'Für Sonne. Draußen sind es vierunddreißig Grad. Man kann nicht genug haben.'],
];
// Am Morgen danach wirkt die Kerze von gestern (on.tag)
export function tag(k) {
  if (k.s.einmal[A('kerze')] !== k.l.tag - 1) return;
  const f = k.s.flags[A('kerze')] || 1, gut = Math.abs(k.l.tag * 13) % 3 !== 0;
  wirke([{ ruf: { familie: 2 }, tagebuch: 'Die Kerze von gestern wirkt: Beim Frühstück sind alle nett zueinander. Bis zum zweiten Kaffee.' }, gut ? { sats: 300, tagebuch: 'Die Kerze von gestern wirkt: Der Kurs ist gestiegen. Christian sagt, das war er.' } : { sats: -100, tagebuch: 'Die Kerze von gestern: Der Kurs ist gefallen. Christian sagt, die Kerze war zu billig.' },
    { laune: 4, tagebuch: 'Die Kerze von gestern: Die PS3 läuft. Sie lief vorher auch. Micha dankt trotzdem.' }, { erholung: 10, tagebuch: 'Die Kerze von gestern wirkt: Viktors Knie knackt heute eine Terz tiefer.' }, { laune: 5, tagebuch: 'Die Kerze von gestern: Sonne. Wie jeden Tag. Aber heute mit Absicht.' }][f - 1] || {}, k);
}
const kerze = o => ({ id: A(`kerze-${o}`), ort: KA(o), platz: 'kerze', jede: true, name: 'Opferkerzen', zeichen: 'stern', ohneMerk: true, rede: [
  { wenn: { nicht: { einmal: A('kerze') } }, sagt: 'Eure Kerze von heute brennt noch. Es ist die schiefste. Sie hält durch.' },
  { sagt: 'Opferkerzen auf einem Eisengestell. Daneben ein Kasten mit Schlitz: 50 Sats das Stück. Der Kasten vertraut euch.', wahl: [
    { text: 'Bezahlen und anzünden (50 Sats)', kostet: { sats: 50 }, pleite: 'Nicht einmal 50 Sats. Der Kasten sieht weg.', sagt: 'Die Münzen fallen tief. Für wen soll sie brennen?', weiter: 'wen', wirkung: { merkeBei: { [KUESTER]: { spende: '+1' } } } },
    { text: 'Anzünden, ohne zu bezahlen', sagt: 'Die Kerze brennt genauso. Der Kasten merkt es trotzdem. Für wen?', weiter: 'wen', wirkung: { tat: { was: 'Eine Opferkerze nicht bezahlt', schwere: 4, r: 8 } } },
    { text: 'Hildegard: Drei für zwei', wenn: { team: 'hildegard' }, chance: { basis: 0.45, kunst: 'handeln' }, gut: { sagt: 'Hildegard verhandelt mit einem Kasten. Der Küster kommt dazu, hört sich das an und gibt nach, bevor es peinlich wird. Drei Kerzen, hundert Sats.', weiter: 'wen', wirkung: { sats: -100, laune: 4 } }, schlecht: { sagt: '„Señora. Das ist eine Kirche.“ Hildegard findet, das sei kein Argument.', wirkung: { laune: -1 } } }, WEITER] },
  { id: 'wen', nur: true, sagt: 'Für wen soll sie brennen?', wahl: KERZEN.map(([text, wer, f, sagt]) => ({ text, ...(wer && { wenn: { team: wer } }), sagt, wirkung: { einmal: A('kerze'), flag: { [A('kerze')]: f }, laune: 4, effekt: { art: 'steigt', was: 'stern', n: 2 }, tagebuch: 'In der Kathedrale eine Kerze angezündet.' } })) }] });

export default {
  orte: {
    [KAT]: { offen: [['08:00', '20:30']], zu: 'Die Kathedrale ist zu. Am Portal hängen die Zeiten: acht bis halb neun abends.', licht: 0.34,
      zugang: [{ wenn: anDerTuer({ einmal: A('hausverbot') }), sonst: 'Der Küster steht in der Tür und schüttelt den Kopf. Heute nicht mehr.', wer: KUESTER },
        { wenn: anDerTuer({ eins: [{ traegt: { platz: 'oben' } }, { zustand: BEDECKT }] }), sonst: 'Schultern bedecken, sagt das Schild in sechs Sprachen. Neben dem Portal steht ein Korb mit Tüchern.', wer: KUESTER },
        { wenn: anDerTuer({ ohne: 'voll' }), sonst: 'So kommt ihr nicht hinein. Der Küster hat eine Nase für Messwein und eine für alles andere.', wer: KUESTER }],
      klang: [{ wenn: { ereignis: HOCHZEIT }, musik: { bpm: 66, noten: [60, 64, 67, 72, [60, 67], 65, 64, 62], form: 'sine', laut: 0.35 } }, { rauschen: { laut: 0.12, tief: 260 } }] },
    [KA('turm')]: { dicht: true, zugang: [{ wenn: tor('turm', k => k.orte.has(KA('turm')), k => heute(k, A('turmkarte')) || aktiv(k, A('im-turm')) || hat(k.s, A('turmschluessel')) > 0 || hat(k.s, BUND) > 0), sonst: 'Zur Glockenstube nur mit Turmkarte. Die Kasse steht unten an der Treppe.' }] },
    [KA('sakristei')]: { dicht: true, zugang: [{ wenn: tor('sakristei', k => k.orte.has(KA('sakristei')), k => !!k.s.flags[A('sakristei')] || hat(k.s, BUND) > 0), sonst: 'Die Sakristei ist privat. Sagt die Kordel. Der Küster lässt nur hinein, wer weiß, wem die Kathedrale geweiht ist.' }] },
  },
  ereignisse: [
    { id: HOCHZEIT, name: 'Hochzeit in der Kathedrale', text: 'In der Kathedrale von Dalt Vila wird geheiratet. Vor dem Portal sammeln sich Hüte.', tage: ['sa'], um: '12:00', dauer: 80, ort: PLATZ,
      darin: [{ id: JA, name: 'Das Jawort', text: 'In der Kathedrale fragt jemand, ob einer etwas einzuwenden hat.', ab: 42, dauer: 4 },
        { id: REIS, name: 'Reis vor dem Portal', text: 'Das Brautpaar kommt heraus. Es regnet Reis.', ab: 66, dauer: 10, wirkung: [{ wirkung: { effekt: { art: 'fliegt', ort: PLATZ, platz: 'tuer', was: 'blumen', farbe: '#FFFFFF', n: 12, r: 4 }, ton: 'bells' } }, { wenn: { ort: PLATZ }, wirkung: { laune: 6 } }] }] },
  ],
  zustaende: {
    [LAUT]: { name: 'Zu laut', art: 'schlecht', gruppe: true, erklaert: 'In der Kathedrale hallt alles viermal. Der Küster hört es fünfmal.' },
    [A('im-turm')]: { name: 'Im Turm', art: 'gut', gruppe: true, erklaert: 'Ihr seid oben, egal wie. Hinaus kommt man immer.' },
  },
  dinge: {
    [A('turmschluessel')]: { name: 'Turmschlüssel', text: 'An einem Holzklotz, auf dem „TORRE“ steht. Gehört an den Haken in der Sakristei.', tags: ['diebesgut'], hehler: 150, bild: B('schluessel') },
    [STRAUSS]: { name: 'Brautstrauß', text: 'Gefangen vor der Kathedrale. Weiße Rosen, ein Band, an dem noch Reis klebt.', platz: 'hand', tags: ['souvenir'], zeichne: { form: 'blumen', farbe: '#FFFFFF' }, bild: B('strauss') },
  },
  aktivitaeten: {
    [A('andacht')]: { form: 'dauer', name: 'In der Bank sitzen', knopf: 'Hinsetzen', text: 'Kühl, dunkel, still. Draußen sind es vierunddreißig Grad.', ort: KA('schiff'), platz: 'sitz', min: 15, sek: 6, wirkt: { erholung: 88, [DURST]: -32 },
      ende: [{ wenn: { ereignis: JA }, wirkung: { laune: 10, tagebuch: 'Bei einer fremden Hochzeit in der letzten Bank gesessen. Wir haben geweint. Wegen der Klimaanlage, die es nicht gibt.', sagt: 'Vorn sagt jemand Ja. Hinten putzt sich eine ganze Bank die Nase. Ihr auch.' } }, { wenn: { nicht: { ereignis: JA } }, wirkung: { sagt: 'Eine Viertelstunde Stille. Der Küster nickt, als hättet ihr etwas richtig gemacht.', merkeBei: { [KUESTER]: { still: '+1' } } } }] },
  },
  figuren: [
    { id: KUESTER, name: 'Don Vicent, Küster', look: { hemd: '#28282F', hose: '#28282F', kurz: false, haar: '#DDDDDD', hand: 'schluessel' }, zeigName: true, tags: ['personal', A('aufsicht')],
      tag: [{ von: '05:30', weg: true }, { von: '07:45', ort: KA('schiff'), platz: 'personal', was: 'kuester', tut: 'passt auf' },
        { von: '12:00', ort: KA('chor'), platz: 'personal', was: 'pfarrer-altar', wenn: { ereignis: HOCHZEIT }, tut: 'hält die Ringe' }, { von: '12:00', ort: KA('schiff'), platz: 'personal', was: 'kuester', tut: 'passt auf' },
        { von: '13:20', ort: KA('sakristei'), platz: 'personal', was: 'pfarrer', tut: 'hält Siesta' }, { von: '15:00', ort: KA('schiff'), platz: 'personal', was: 'kuester', tut: 'passt auf' }, { von: '20:30', weg: true }],
      nah: [{ wenn: { traegt: A('ruestung') }, r: 4, sagt: 'Ein Ritter. Endlich wieder einer, der sich für die Kirche anständig anzieht.', einmal: 'tag' }, { wenn: { flag: A('handtuch-um') }, r: 4, sagt: '„Playa Rüther.“ Schön gestickt. Der Herr sieht auch Frottee.', einmal: 'tag' },
        { wenn: { merk: { glocke: 1 } }, r: 4, sagt: 'Der Glöckner! Um die volle Stunde. Sie wissen ja.', einmal: 'tag' }, { wenn: { traegt: { platz: 'kopf' } }, r: 3, sagt: 'Den Hut. Bitte.', einmal: 'besuch' }, { r: 3, sagt: ['Pssst.', 'Leise, bitte. Der Hall.'], einmal: 'besuch' }],
      rede: [
        { wenn: { tut: 'hält Siesta' }, sagt: 'Don Vicent schläft im Sessel der Sakristei, die Hände über dem Schlüsselbund gefaltet. Er schnarcht in zwei Tonarten.', wahl: [{ text: 'Schlafen lassen' }] },
        { wenn: { tut: 'hält die Ringe' }, sagt: 'Er hält ein Kissen mit zwei Ringen und sieht euch an, als wärt ihr ein Luftzug.', wahl: [{ text: 'Leise zurücktreten' }] },
        { sagt: k => (k.s.merk[KUESTER]?.glocke ? 'Die Glöckner. Der Motor ist immer noch kaputt. Die volle Stunde gehört euch, wenn ihr wollt.' : 'Don Vicent, Küster seit vierzig Jahren. Er spricht leise und meint es laut.'), wahl: [
          { text: 'Was darf man hier nicht?', sagt: 'Er zählt an den Fingern ab: „Rufen. Essen. Hüte. Die Sakristei. Die Glocke. Barfuß.“ Er hat nicht genug Finger. „Und die Kerzen kosten.“' },
          { text: 'Wie kommt man auf den Turm?', sagt: '„Mit einer Karte. Hinten rechts die Treppe, davor die Kasse. Sechsundneunzig Stufen. Oben die Glocke. Die Glocke fasst man nicht an.“ Pause. „Außer zur vollen Stunde. Der Motor ist seit März kaputt, und ich habe ein Knie.“', wirkung: { flag: A('glocke-weiss'), kennt: [KA('turm')] } },
          { text: 'Die Kathedrale ist Santa Maria de les Neus geweiht', wenn: [{ flag: A('wissen-kathedrale') }, k => !k.s.flags[A('sakristei')]], sagt: 'Er sieht euch lange an. „Maria vom Schnee. Auf einer Insel ohne Schnee. Das weiß sonst keiner, der kurze Hosen trägt.“ Er hakt die Kordel aus. „Die Sakristei. Fünf Minuten. Nichts anfassen.“', wirkung: { flag: A('sakristei'), merke: { achtung: '+1' }, tagebuch: 'Der Küster hat uns die Sakristei geöffnet, weil wir wussten, wem die Kathedrale geweiht ist.' } },
          { text: 'Viktor: Die Hausordnung verlangen', wenn: { team: 'viktor' }, sagt: 'Viktor will die Hausordnung schriftlich. Don Vicent bringt ein Blatt von 1974, auf Latein. Viktor liest es ganz. Er findet nichts. Das beunruhigt ihn.', wirkung: { laune: 2 }, dauert: 8 }, WEITER] }] },
    { id: A('messdiener'), name: 'Messdiener', tags: ['einheimisch'], n: 2, zusammen: true, look: { hemd: '#FFFFFF', hose: '#B03A3A', kurz: false },
      tag: [{ von: '05:30', weg: true }, { von: '11:30', ort: KA('chor'), platz: 'sitz', wenn: { tag: 'sa' }, tut: 'wartet auf die Hochzeit' }, { von: '11:30', weg: true }, { von: '13:30', weg: true },
        { von: '16:00', ort: PLATZ, platz: 'treff', als: { hand: 'ball' }, tut: 'spielt Fußball am Portal' }, { von: '18:30', ort: KA('chor'), platz: 'sitz', tut: 'übt den Einzug' }, { von: '19:30', weg: true }],
      plausch: [['Der Küster schläft von halb zwei bis drei.', 'Pst. Das ist ein Geheimnis.'], ['Wie oft hast du heute geläutet?', 'Gar nicht. Der Motor ist kaputt.']],
      rede: [{ wenn: { tut: 'spielt Fußball am Portal' }, sagt: 'Zwei Jungen in Fußballtrikots. Das Portal der Kathedrale ist das Tor. Es hat schon schlimmere Schüsse gesehen, 1936.', wahl: [
        { text: 'Mitspielen', dauert: 10, wenn: { einmal: A('kick') }, sagt: 'Ihr verliert vier zu eins. Das eine Tor war ein Eigentor von ihnen. Aus Mitleid.', wirkung: { einmal: A('kick'), laune: 8, erholung: -5, [DURST]: 10 } },
        { text: 'Ein Eis ausgeben (60 Sats)', kostet: { sats: 60 }, sagt: '„Der Küster schläft von halb zwei bis drei in der Sakristei. Der Turmschlüssel hängt am Schrank. Und zur vollen Stunde darf man läuten, da freut er sich. Sonst nicht.“ Sie rennen los.', wirkung: { flag: A('glocke-weiss'), merke: { eis: '+1' }, tagebuch: 'Die Messdiener sagen: Der Küster schläft von halb zwei bis drei. Zur vollen Stunde darf man läuten.' } }, WEITER] },
        { sagt: 'Sie stehen sehr gerade und flüstern, ohne die Lippen zu bewegen. „Nicht jetzt. Er guckt.“' }] },
    { id: A('braut'), name: 'Braut', tags: ['einheimisch'], look: { hemd: '#FFFFFF', hose: '#FFFFFF', kurz: false, hand: 'blumen', haar: '#3A2A1A' }, zeigName: true,
      tag: [{ von: '05:30', weg: true }, { von: '11:50', ort: KA('chor'), platz: 'braut', wenn: { tag: 'sa' }, tut: 'heiratet' }, { von: '11:50', weg: true }, { von: '12:54', ort: PLATZ, platz: 'treff', wenn: { tag: 'sa' }, als: { bewegt: 'winkt' }, tut: 'wirft den Strauß' }, { von: '12:54', weg: true }, { von: '13:40', weg: true }],
      rede: [{ wenn: { merk: { einspruch: 1 } }, sagt: 'Sie sieht euch an. Dann lacht sie. „Ihr wart das. Er hat drei Sekunden gezögert. Jetzt weiß ich wenigstens, woran ich bin.“' }, { sagt: 'Sie sieht durch euch hindurch auf etwas, das in vierzig Jahren liegt.' }] },
    { id: A('braeutigam'), name: 'Bräutigam', tags: ['einheimisch'], look: { hemd: '#28282F', hose: '#28282F', kurz: false }, tag: [{ von: '05:30', weg: true }, { von: '11:50', mit: A('braut') }, { von: '13:40', weg: true }],
      rede: [{ sagt: ['Er schwitzt durch drei Lagen Stoff und lächelt in alle Richtungen.', 'Er fragt, ob jemand die Ringe gesehen hat. Der Küster hebt ein Kissen.'] }] },
    { id: A('gaeste'), name: 'Hochzeitsgäste', tags: ['einheimisch'], n: 12, zusammen: true, look: { kurz: false },
      tag: [{ von: '05:30', weg: true }, { von: '11:40', ort: KA('schiff'), platz: 'sitz', wenn: { tag: 'sa' }, tut: 'sitzt in der Bank' }, { von: '11:40', weg: true }, { von: '12:50', ort: PLATZ, platz: 'treff', wenn: { tag: 'sa' }, als: { bewegt: 'jubelt' }, tut: 'wirft Reis' }, { von: '12:50', weg: true }, { von: '13:40', weg: true }],
      plausch: [['Sie hätte den anderen nehmen sollen.', 'Welchen?', 'Irgendeinen.'], ['Wie lange noch?', 'Bis er Ja sagt. Das kann dauern.']],
      rede: [{ sagt: ['Seid ihr von ihrer Seite oder von seiner? Egal. Hinten ist noch Platz.', 'Die Schuhe drücken. Bei allen. Das verbindet.'] }] },
  ],
  wachen: [
    { id: A('stille'), figur: KUESTER, orte: [KAT], wenn: { zustand: [LAUT, 'betrunken', 'voll'] }, r: 10, frist: 1.2, pause: 30, ruft: 'Pssst!',
      folge: { wirkung: { merkeBei: { [KUESTER]: { laut: '+1' } } }, rede: [
        { wenn: { merk: { laut: 3 } }, sagt: 'Don Vicent sagt nichts mehr. Er zeigt nur. Zur Tür. Für heute.', wahl: [{ text: 'Gehen', wirkung: { ...raus, einmal: A('hausverbot'), ende: LAUT, laune: -3, tagebuch: 'Hausverbot in der Kathedrale, für einen Tag. Wegen des Halls.' } }] },
        { sagt: 'Der Küster steht neben euch, Finger an den Lippen. Er war eben noch am anderen Ende.', wahl: [
          { text: 'Flüsternd entschuldigen', chance: { basis: 0.55, kunst: 'mitleid', zustand: { betrunken: -0.3 } }, gut: { sagt: 'Er nickt. Einmal. Das ist hier ein Freispruch.', wirkung: { ende: LAUT } }, schlecht: { sagt: 'Ihr flüstert, wie andere rufen. Er begleitet euch hinaus.', wirkung: { ...raus, ende: LAUT, laune: -2 } } },
          { text: 'Eine Kerze stiften (50 Sats)', kostet: { sats: 50 }, sagt: 'Er nimmt die Münzen, ohne hinzusehen, und geht.', wirkung: { ende: LAUT, merke: { spende: '+1' } } },
          { text: 'Gehen', wirkung: { ...raus, ende: LAUT } }] }] } },
  ],
  punkte: [
    // Neben dem Portal, nicht davor: Ein Punkt näher als gut ein Feld am Türfeld (221, 98) fängt jeden Tipp auf das Portal ab, und keiner kommt hinein
    punkt('tuecher', bei('stadt', 224, 101), 'Korb mit Tüchern', 'tuch', [
      { wenn: { zustand: BEDECKT }, sagt: 'Ihr tragt schon Tuch. Drinnen ist es kühler als hier.' },
      { sagt: 'Ein Korb mit Leihtüchern, daneben eine Frau auf einem Hocker. „Schultern. Zweihundert für alle, Rückgabe am Abend.“ Die Tücher sind lila und riechen nach Weihrauch und Sonnencreme.', wahl: [
        { text: 'Tücher leihen (200 Sats)', kostet: { sats: 200 }, pleite: 'Zweihundert habt ihr nicht mehr. Die Schultern bleiben draußen.', sagt: 'Lila steht keinem. Aber die Tür geht auf.', wirkung: { zustand: { [BEDECKT]: 240 } } },
        { text: 'Das Hotelhandtuch umlegen', wenn: { hat: 'handtuch' }, sagt: 'Ein Handtuch für alle, straff über sechs Schultern. Die Frau am Korb schaut weg. Aus Anstand.', wirkung: { zustand: { [BEDECKT]: 180 }, flag: A('handtuch-um') } },
        { text: 'Hildegard: Die Strickjacke', wenn: { team: 'hildegard' }, sagt: 'Hildegard hat eine Strickjacke dabei. Bei vierunddreißig Grad. „Man weiß nie.“ Heute weiß man. Die anderen kriechen mit darunter.', wirkung: { zustand: { [BEDECKT]: 240 }, laune: 3 } },
        { text: 'Viktor: Das ist rechtlich zulässig?', wenn: { team: 'viktor' }, sagt: 'Viktor kennt die Rechtslage: Hausrecht. „Da kann man nichts machen.“ Er sagt es, als hätte er verloren.' }, WEITER] }]),
    ...['chor', 'kapelle-1', 'kapelle-2', 'kapelle-3'].map(kerze),
    punkt('weihwasser', am(KA('schiff'), 'weihwasser'), 'Weihwasserbecken', 'tropfen', [{ sagt: 'Ein Steinbecken am Eingang. Das Wasser ist kühl. Es ist nicht zum Trinken.', wahl: [
      { text: 'Die Finger eintauchen', sagt: 'Kühl. Man macht das so.', wirkung: { laune: 1 } },
      { text: 'Trinken', wenn: { wert: { [DURST]: 40 } }, sagt: 'Es schmeckt nach Stein und nach schlechtem Gewissen. Der Durst ist weg.', wirkung: { [DURST]: -40, tat: { was: 'Weihwasser getrunken', schwere: 5, r: 9 }, ...lauter(2) } },
      { text: 'Viktor: Abstand halten', wenn: { team: 'viktor' }, sagt: 'Viktor geht im Bogen um das Becken. „Wasser bleibt Wasser.“', wirkung: { laune: 1 } }, WEITER] }]),
    punkt('opferstock', am(KA('schiff'), 'opferstock'), 'Opferstock', 'safe', [{ sagt: 'Ein Holzkasten mit Schlitz und einem Vorhängeschloss von der Größe einer Erbse. „Für das Dach“, steht darauf. Das Dach sieht man von hier.', wahl: [
      { text: 'Spenden (100 Sats)', kostet: { sats: 100 }, sagt: 'Es klimpert tief unten. Der Küster hebt eine Augenbraue: die gute.', wirkung: { merkeBei: { [KUESTER]: { spende: '+1' } }, laune: 3 } },
      { text: 'Schütteln', sagt: 'Es klingt nach vielen kleinen Münzen und einem Knopf.', wirkung: lauter(3) },
      { text: 'Aufhebeln', wenn: { einmal: A('stock') }, chance: { basis: 0.5, kunst: 'technik' }, gut: { sagt: 'Das Schloss gibt nach wie ein Keks. Drinnen: Münzen, ein Knopf, ein Zettel „Danke“.', wirkung: { einmal: A('stock'), sats: 260, tat: { was: 'Den Opferstock der Kathedrale aufgebrochen', schwere: 14, r: 10 }, ...lauter(5) } }, schlecht: { sagt: 'Das Schloss hält. Der Kasten nicht: Er fällt um. In einer Kirche. Um diese Zeit.', wirkung: { einmal: A('stock'), tat: { was: 'Am Opferstock der Kathedrale gehebelt', schwere: 8, r: 12 }, ...lauter(8), ton: 'knall' } } }, WEITER] }]),
    punkt('beichtstuhl', am(KA('kapelle-2'), 'beichtstuhl'), 'Beichtstuhl', 'tuer', [{ sagt: 'Dunkles Holz, zwei Vorhänge. Hinter dem Gitter atmet jemand. Oder das Holz.', wahl: [
      { text: 'Beichten', wenn: { einmal: A('beichte') }, dauert: 10, sagt: k => { const t = k.s.akte.at(-1); return t ? `Ihr fangt mit dem Letzten an: „${t.was}.“ Hinter dem Gitter bleibt es lange still. Dann: „Und das Handtuch?“ Ihr beichtet auch das Handtuch. Danach ist euch leichter.` : 'Euch fällt nichts ein. Hinter dem Gitter seufzt jemand: „Touristen.“ Ihr bekommt trotzdem drei Vaterunser, auf Vorrat.'; }, wirkung: { einmal: A('beichte'), fahndung: -12, laune: 5, tagebuch: 'In der Kathedrale gebeichtet. Die Akte ist dieselbe, aber sie wiegt weniger.' } },
      { text: 'Christian: Die Rendite beichten', wenn: { team: 'christian' }, sagt: 'Christian beichtet plus siebzig Prozent. Von drinnen: „Das ist keine Sünde, mein Sohn. Das ist auch keine Rendite. Das war Glück.“ Christian kommt blass heraus.', wirkung: { laune: 4 } }, WEITER] }]),
    punkt('altar', am(KA('chor'), 'altar'), 'Altar', 'stern', [
      { wenn: { ereignis: JA }, sagt: 'Vorn steht das Brautpaar. Der Pfarrer fragt in die Stille, ob jemand etwas einzuwenden hat. Es ist die längste Pause des Jahres.', wahl: [
        { text: '„Einspruch!“', sagt: 'Zweihundert Köpfe drehen sich um. Die Braut auch. Der Bräutigam sieht aus, als hätte er darauf gewartet. Dann stehen vier Onkel auf.', wirkung: { tat: { was: 'Bei einer fremden Hochzeit Einspruch erhoben', schwere: 9, zeuge: true }, merkeBei: { [A('braut')]: { einspruch: '+1' } }, einmal: A('hausverbot'), ...raus, laune: 6, tagebuch: 'Bei einer fremden Hochzeit „Einspruch“ gerufen. Vier Onkel haben uns hinausgetragen. Höflich.' } },
        { text: 'Viktor: Rechtlich wäre das zulässig', wenn: { team: 'viktor' }, sagt: 'Viktor erklärt flüsternd, dass ein Einspruch formfrei möglich ist. Er flüstert es drei Reihen weit. Niemand erhebt einen. Aber vier denken darüber nach.', wirkung: lauter(3) },
        { text: 'Schweigen' }] },
      { sagt: 'Der Altar, weiß gedeckt, dahinter Gold in fünf Feldern. Jede Figur darauf schaut woanders hin. Keine zu euch.', wahl: [{ text: 'Ansehen', dauert: 3, sagt: 'Je länger man schaut, desto mehr Gold. Christian wüsste, was das wiegt.', wirkung: { laune: 2 } }, WEITER] }]),
    punkt('kanzel', am(KA('chor'), 'buehne', 0, 'rednerpult'), 'Lesepult', 'musik', [{ sagt: 'Ein Pult mit einem aufgeschlagenen Buch. Von hier trägt jede Stimme bis zur Tür. Das ist der Sinn. Und das Problem.', wahl: [
      { text: '„Hallo?“', sagt: 'Hallo. Hallo. Hallo. Hallo. Der Küster dreht sich um, beim dritten.', wirkung: { ...lauter(5), laune: 3 } },
      { text: 'Christian: Über Rendite predigen', wenn: { team: 'christian' }, sagt: '„Liebe Gemeinde. Es geht um plus siebzig Prozent.“ Zwei Touristinnen setzen sich. Eine schreibt mit.', wirkung: { ...lauter(6), laune: 6, sats: 80 } }, WEITER] }]),
    punkt('reliquie', am(KA('kapelle-3'), 'geraet', 0, 'vitrine'), 'Reliquie', 'lupe', [{ sagt: 'Hinter Glas ein Fingerknochen auf rotem Samt. Wessen, steht nicht da. Darunter ein Schild: „Santa Maria de les Neus“, Maria vom Schnee, der die Kathedrale geweiht ist.', wahl: [{ text: 'Merken', sagt: 'Maria vom Schnee. Auf Ibiza. Das vergisst man nicht.', wirkung: { flag: A('wissen-kathedrale'), tagebuch: 'Die Kathedrale von Dalt Vila ist Santa Maria de les Neus geweiht: Maria vom Schnee.' } }, WEITER] }]),
    punkt('messwein', am(KA('sakristei'), 'theke', 0), 'Schrank mit Messwein', 'glas', [{ sagt: 'Ein Wandschrank, nicht abgeschlossen. Sechs Flaschen ohne Etikett und ein Kelch, der sehr sauber ist.', wahl: [
      { text: 'Probieren', wenn: { einmal: A('messwein') }, sagt: 'Süß, schwer, warm. Man versteht, warum der Küster nach dem Mittag schläft.', wirkung: { einmal: A('messwein'), pegel: 20, laune: 4, [DURST]: -10, tat: { was: 'In der Sakristei den Messwein probiert', schwere: 7, r: 6 } } }, WEITER] }]),
    punkt('haken', am(KA('sakristei'), 'geraet', 0, 'schrank'), 'Haken am Schrank', 'lupe', [
      { wenn: { hat: A('turmschluessel') }, sagt: 'Der Haken ist leer. Der Schlüssel dazu steckt in eurer Tasche.', wahl: [{ text: 'Zurückhängen', sagt: 'Er hängt wieder, als wäre nichts gewesen.', wirkung: { nimm: { [A('turmschluessel')]: 1 }, fahndung: -3 } }, WEITER] },
      { sagt: 'Am Schrank hängt ein Schlüssel an einem Holzklotz: „TORRE“.', wahl: [{ text: 'Mitnehmen', sagt: 'Der Klotz ist schwerer als der Schlüssel. Mit Absicht.', wirkung: { gib: { [A('turmschluessel')]: 1 }, tat: { was: 'Den Turmschlüssel aus der Sakristei genommen', schwere: 8, r: 6 } } }, WEITER] }]),
    punkt('rechner', am(KA('sakristei'), 'geraet', 0, 'schreibtisch'), 'Rechner im Pfarrbüro', 'frage', [{ sagt: 'Ein Rechner mit Röhrenbildschirm. Auf dem Schirm: die Turmkarten von heute, als Tabelle. Das Passwort klebt am Rand.', wahl: [
      { text: 'Micha: Eine Turmkarte drucken', wenn: [{ team: 'micha' }, { einmal: A('turmkarte') }], chance: { basis: 0.5, kunst: 'technik' }, gut: { sagt: 'Der Nadeldrucker schreit sechs Sekunden lang. Dann liegt da eine Turmkarte. Micha bläst sie trocken. „Ein Rechner von 1998, und er läuft. Ich hatte Tränen in den Augen.“', wirkung: { einmal: A('turmkarte'), ...lauter(4), tat: { was: 'Im Pfarrbüro eine Turmkarte gedruckt', schwere: 6, r: 6 } } }, schlecht: { sagt: 'Der Drucker schreit, frisst das Papier und schreit weiter. Micha zieht den Stecker. Zu spät.', wirkung: lauter(8) } }, WEITER] }]),
    punkt('turmkasse', am(KA('turmaufgang'), 'kasse'), 'Turmkasse', 'karte', [
      { wenn: { nicht: { einmal: A('turmkarte') } }, sagt: 'Eure Turmkarte gilt heute den ganzen Tag. Sechsundneunzig Stufen, steht darauf. Viktor hat nachgezählt: achtundneunzig.' },
      { sagt: 'Ein Tisch, eine Geldkassette, ein Schild: „Turm 250 Sats. Oben nichts anfassen.“ Dahinter die Treppe.', wahl: [
        { text: 'Turmkarte kaufen (250 Sats)', wenn: { nicht: { team: 'ramona' } }, kostet: { sats: 250 }, pleite: 'Für 250 reicht es nicht. Die Glocke bleibt oben.', sagt: 'Ein Zettel mit Stempel. Die Treppe gehört euch.', wirkung: { einmal: A('turmkarte') } },
        { text: 'Ramona: Familienkarte (180 Sats)', wenn: { team: 'ramona' }, kostet: { sats: 180 }, pleite: 'Auch 180 sind zu viel.', sagt: 'Ramona zeigt auf das Kleingedruckte: Familien 180. „Wir sind eine. Leider.“ Der Stempel kommt etwas fester.', wirkung: { einmal: A('turmkarte') } }, WEITER] }]),
    punkt('glocke', am(KA('turm'), 'glocke'), 'Die große Glocke', 'musik', [{ sagt: k => `Die Glocke. Am Joch steht: 1.750 Kilo. Das Seil hängt in Griffhöhe, daneben ein Schild: „No tocar.“ ${k.s.flags[A('glocke-weiss')] ? 'Zur vollen Stunde freut sich der Küster. Sonst nicht.' : 'Unten ist die Stadt sehr klein und sehr still.'}`, wahl: [
      { text: 'Läuten', wirkung: k => {
        const m = Math.floor(k.l.min) % 60, voll = m <= 4 || m >= 56;
        if (voll && !heute(k, A('gelaeutet'))) return wirke({ einmal: A('gelaeutet'), sats: 150, laune: 8, ton: 'bells', effekt: { art: 'bebt', ms: 700 }, merkeBei: { [KUESTER]: { glocke: '+1' } }, tagebuch: 'In der Kathedrale die Glocke geläutet, zur vollen Stunde. Der Küster hat sich bedankt.', sagt: 'BOOONG. Unten stellt jemand seine Uhr. Der Küster kommt die Treppe hoch, außer Atem, mit drei Münzen: „Der Motor ist seit März kaputt. Pünktlich. Danke.“' }, k);
        if (voll) return wirke({ ton: 'bells', laune: 2, sagt: 'BOOONG. Zum zweiten Mal in dieser Stunde. Es ist jetzt offiziell sehr volle Stunde.' }, k);
        const was = laeuft(k, HOCHZEIT) ? 'Unten sagt gerade jemand Ja. Man hört es nicht mehr.' : laeuft(k, 'stadtleute-siesta') || zeit(k, '14:00', '17:00') ? 'Siesta. Die Glocke schlägt dreizehnmal, weil ihr nicht aufhören könnt. Unten gehen Fensterläden auf. Alle.' : `Es ist ${m} nach. Die Glocke schlägt trotzdem. Unten schauen vierhundert Leute auf vierhundert Uhren.`;
        wirke({ tat: { was: 'Die Glocke der Kathedrale zur falschen Zeit geläutet', schwere: 10, zeuge: true }, loese: { [A('gelaeut')]: 15 }, ton: 'bells', effekt: { art: 'bebt', ms: 900 }, laune: 7, merkeBei: { [KUESTER]: { laut: '+1' } }, komm: [A('aufsicht')], tagebuch: 'In der Kathedrale die Glocke geläutet. Zur falschen Zeit. Die ganze Stadt weiß es.', sagt: `BOOONG. ${was} Auf der Treppe hört man ein Knie und einen Schlüsselbund.` }, k);
      } },
      { text: 'Nur das Seil anfassen', sagt: 'Rau, dick wie ein Handgelenk. Es zieht ein wenig zurück.', wirkung: { laune: 1 } }, WEITER] }]),
    { id: A('turmblick'), ort: KA('turm'), platz: 'aussicht', jede: true, name: 'Schallloch', zeichen: 'stern', tun: { aktivitaet: A('aussicht') } },
    punkt('bank', am(KA('schiff'), 'sitz', 60), 'Letzte Bank', 'bett', [{ sagt: 'Die letzte Bank. Von hier sieht man alles und wird nicht gesehen.', wahl: [{ text: 'Hinsetzen', tun: { aktivitaet: A('andacht') } }, WEITER] }]),
    punkt('strauss', an(PLATZ, 'treff'), 'Der Brautstrauß fliegt', 'ausruf', [{ sagt: 'Die Braut dreht sich um, zählt bis drei und wirft. Der Strauß steigt. Unter ihm vierzehn Hände und ein Hund.', wahl: [
      { text: 'Fangen', wenn: { einmal: A('strauss') }, wirkung: { einmal: A('strauss') }, chance: { basis: 0.35, kunst: 'ausdauer' }, gut: { sagt: k => (k.team.includes('hildegard') ? 'Hildegard hat Ellbogen aus vierzig Jahren Schlussverkauf. Der Strauß gehört euch, bevor er weiß, dass er fällt.' : 'Gefangen. Eine Cousine weint. Der Hund auch.'), wirkung: { gib: { [STRAUSS]: 1 }, laune: 10, tagebuch: 'Vor der Kathedrale den Brautstrauß gefangen. Niemand von uns wollte heiraten.' } }, schlecht: { sagt: 'Der Hund hat ihn. Er will auch nicht heiraten.', wirkung: { laune: -1 } } }, WEITER] }], { wenn: { ereignis: REIS } }),
  ],
  sprueche: [
    { wenn: { raum: KAT }, wer: 'micha', sagt: ['Kein Netz. Dafür Hall. Ich höre meine eigenen Gedanken doppelt.'] },
    { wenn: { raum: KAT }, wer: 'hildegard', sagt: ['Hier ist es kühl. Hier bleibe ich.', 'Die Blumen am Altar sind von gestern. Das sehe ich von hier.'] },
    { wenn: { ort: KA('turm') }, wer: 'viktor', sagt: ['Achtundneunzig. Auf der Karte stehen sechsundneunzig. Ich habe ein Recht auf zwei Stufen Erstattung.'] },
    { wenn: { ort: KA('turm') }, wer: 'christian', sagt: ['Von hier oben sieht man jede Yacht. Ich könnte jede haben. In vierzig Jahren. Bei plus siebzig.'] },
  ],
};
