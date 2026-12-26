// Ibiza-Welt, Paket „altstadt“: wer in Dalt Vila wohnt. Doña Pepita am Fenster im Carrer Major (sieht alles, hat einen Garten), Toni mit dem Schlüsselbund
// (schließt die halbe Stadt auf und ab), Katzen als Kulisse. Dazu die Fotomotive von Dalt Vila: mit der Kamera des Pakets „entdecken“ in der Hand.
import { wirke, hat } from '../kern.js';
import { A, B, ST, KAT, KA, MUS, MU, FOTOS, DURST, KAMERA, WEITER, an, am, bei, punkt, mein, stellen } from './hilfe.js';

const PEPITA = A('pepita'), TONI = A('toni'), BUND = A('schluesselbund'), STRAUSS = A('brautstrauss'), TRAGEN = A('schluessel-tragen');
const heute = (k, key) => k.s.einmal[key] === k.l.tag;

// ---------- Fotomotive ----------
// [Kürzel, Name, Stelle, Bedingung, Text im Album, Hinweis]. Stelle: am(...) oder { karte, at }. Die mit null werden woanders vergeben (Statue, Sonne, Helm, Kuppeln, Gipfel).
const MOTIVE = [
  ['tor', 'Das Tor von unten', an(ST('portal-taules'), 'treff'), null, 'Rampe, Zugbrücke, Wappen. Und ein Mann, der genau in der Mitte stehen bleibt.', 'Am Fuß der Rampe vor dem Portal de ses Taules.'],
  ['kopflos', 'Römer mit Kopf', null, null, 'Der Kopf ist geliehen. Er steht ihm.', 'An den Statuen am Tor den eigenen Kopf drüberhalten.'],
  ['waffenhof', 'Zehn Bögen', an(ST('pati-armes'), 'sitz', 1), null, 'Im Waffenhof ist Schatten. Deshalb sind alle hier.', 'Im Pati d’Armes hinter dem Tor.'],
  ['brunnen', 'Der Gratis-Brunnen', an(ST('placa-vila'), 'brunnen'), null, 'Das einzige Foto des Urlaubs, auf dem nichts etwas kostet.', 'Auf der Plaça de Vila.'],
  ['rohr', 'Blick durchs Rohr', an(ST('bastion-santa-llucia'), 'kanone', 0), null, 'Am Ende des Rohrs: der Hafen, kreisrund. Und eine Taube, beleidigt.', 'An den Kanonen auf dem Baluard de Santa Llúcia.'],
  ['schiff', 'Das Schiff von oben', an(ST('bastion-santa-llucia'), 'aussicht', 0), { ereignis: 'hafen-kreuzfahrt' }, 'Elf Decks. Von hier oben zählt man zwölf.', 'Vom Baluard de Santa Llúcia, an einem Tag mit Kreuzfahrtschiff.'],
  ['sonne', 'Sonne, erste Reihe', null, null, 'Vorn die Sonne. Dahinter vierzig Leute, die klatschen.', 'Abends auf der Mauer des Baluard de Sant Pere sitzen bleiben, bis sie weg ist.'],
  ['fassade', 'Kathedrale mit Messdienern', an(ST('kathedralplatz'), 'sitz', 0), { zeit: ['16:00', '18:30'] }, 'Das Portal ist das Tor. Es steht vier zu eins.', 'Am Nachmittag vor der Kathedrale.'],
  ['reis', 'Reis im Gegenlicht', an(ST('kathedralplatz'), 'sitz', 1), { ereignis: A('reis') }, 'Ein Brautpaar, zwei Kilo Reis, ein Hund.', 'Samstags, wenn das Brautpaar aus der Kathedrale kommt.'],
  ['glocke', '1.750 Kilo', an(KA('turm'), 'glocke'), null, 'Die Glocke. Auf dem Schild steht, was man nicht darf.', 'Oben im Glockenturm.'],
  ['daecher', 'Dächer bis zum Meer', an(KA('turm'), 'aussicht', 0), null, 'Alles weiß, alles schief, überall Wäsche.', 'Aus einem Schallloch der Glockenstube.'],
  ['ritter', 'Vier Ritter, keiner da', an(MU('ruestungen'), 'ruestung', 2), null, 'Sie stehen sehr gerade. Sie haben Übung.', 'Im Saal der Rüstungen.'],
  ['helm', 'Mit Helm', null, null, 'Der Wärter hat ihn gehalten. Mit beiden Händen.', 'Den Wärter im Museum so lange fragen, bis er weich wird.'],
  ['kuppeln', 'Drei Kuppeln', null, null, 'Sant Domingo von innen. Dafür braucht man einen Schlüssel oder einen Freund.', 'In Sant Domingo, wenn Toni aufschließt.'],
  ['zaun', 'Schöner Zaun', an(ST('burg'), 'treff'), null, 'Die Burg. Davor: ein Zaun, ein Schild, ein Klappstuhl. Seit 2009.', 'Vor der Baustelle der Burg.'],
  ['gipfel', 'Ganz oben', null, null, 'Höher geht es nicht. Vorn ein Bauzaun, hinten ganz Ibiza.', 'Am höchsten Punkt, hinter dem Bauzaun.'],
  ['pepita', 'Doña Pepita am Fenster', bei('stadt', 276, 95), { zeit: [['08:30', '14:00'], ['17:00', '21:30']] }, 'Sie hat zuerst geguckt. Sie guckt immer zuerst.', 'Im Carrer Major, wenn das Fenster offen ist.'],
  ['mauergang', 'Abendlicht auf dem Mauergang', an(ST('mauergang'), 'aussicht', 1), { zeit: ['18:00', '20:15'] }, 'Die Mauer wird orange. Die Leute darauf auch.', 'Gegen Abend auf der Westmauer.'],
  ['nacht', 'Kathedrale, angestrahlt', an(ST('kathedralplatz'), 'treff'), { zeit: ['21:30', '00:30'] }, 'Gelbes Licht, schwarzer Himmel, eine Katze im Bild. Die Katze war Absicht. Ihre.', 'Nachts auf dem Kathedralplatz.'],
];

// ---------- Katzen: Kulisse, jeden Tag woanders ----------
const felder = (...a) => a.flatMap(([ort, platz]) => stellen(ST(ort), platz).map(p => [Math.floor(p[0]), Math.floor(p[1])]));
const KATZEN = [
  ['a', [bei('stadt', 249, 168).at, bei('stadt', 269, 165).at, bei('stadt', 201, 164).at]], ['b', felder(['rathausplatz', 'sitz'], ['es-revelli', 'sitz'])],
  ['c', felder(['kathedralplatz', 'sitz'], ['burg', 'stadtkatze'])], ['d', felder(['bastion-sant-jaume', 'kanone'], ['bastion-santa-llucia', 'kanone'])],
];

export default {
  sammlungen: {
    [FOTOS]: { wenn: { hat: KAMERA }, name: 'Fotoalbum Dalt Vila', text: 'Was es oben zu sehen gibt, wenn man die Kamera aus dem Hotel dabeihat.', eintraege: MOTIVE.map(([kurz, name, , , text, hinweis]) => ({ id: A(`m-${kurz}`), name, text, hinweis })),
      belohnung: [{ ab: 6, text: 'Sechs Motive: 500 Sats', wirkung: { sats: 500 } }, { ab: 12, text: 'Zwölf Motive: Das Museum hängt eins auf', wirkung: { sats: 900, flag: A('im-museum'), tagebuch: 'Zwölf Bilder aus Dalt Vila. Eins hängt jetzt im Museumsladen. Es ist das mit dem Zaun.' } }, { alle: true, text: 'Alle Motive: 2.500 Sats', wirkung: { sats: 2500, laune: 15 } }] },
  },
  dinge: {
    [BUND]: { name: 'Tonis Schlüsselbund', text: 'Zweiunddreißig Schlüssel an einem Ring: Sant Domingo, die Sakristei, der Turm, ein Fahrradschloss. Toni sucht ihn.', tags: ['diebesgut'], hehler: 400, bild: B('schluessel') },
  },
  aktivitaeten: {
    [TRAGEN]: { form: 'weg', name: 'Schlüssel zur Kathedrale bringen', text: 'Toni hat ein Knie. Der zweite Schlüsselbund muss hoch zum Küster.', start: { gib: { [BUND]: 1 } }, ziel: ST('kathedralplatz'), sek: 0, traegt: { form: 'schluessel', farbe: '#C9A24A' }, tempo: 0.95,
      geschafft: { nimm: { [BUND]: 1 }, sats: 300, flag: A('toni-gunst'), merkeBei: { [TONI]: { geholfen: '+1' } }, tagebuch: 'Tonis Schlüsselbund zur Kathedrale hochgetragen. Dafür schließt er uns Sant Domingo auf.' }, geschafftText: 'Der Küster nimmt den Schlüsselbund entgegen, zählt nach und nickt. Toni schuldet euch etwas. Er weiß es.',
      abbruch: { tat: { was: 'Tonis Schlüsselbund behalten', schwere: 10, zeuge: false }, merkeBei: { [TONI]: { bestohlen: '+1' } } } },
  },
  figuren: [
    { id: PEPITA, name: 'Doña Pepita am Fenster', look: { hemd: '#7A4E8C', haar: '#EEEEEE', kurz: false, brille: true }, zeigName: true,
      tag: [{ von: '05:30', weg: true }, { von: '08:30', ort: ST('carrer-major'), platz: 'treff', tut: 'schaut aus dem Fenster' }, { von: '12:00', ort: ST('kathedralplatz'), platz: 'sitz', wenn: { ereignis: A('hochzeit') }, tut: 'schaut sich die Hochzeit an' }, { von: '12:00', ort: ST('carrer-major'), platz: 'treff', tut: 'schaut aus dem Fenster' },
        { von: '14:00', weg: true }, { von: '17:00', ort: ST('carrer-major'), platz: 'treff', tut: 'schaut aus dem Fenster' }, { von: '21:30', weg: true }],
      nah: [{ wenn: { merk: { garten: 1 } }, r: 5, sagt: 'DIE! Die aus dem Garten! Ich hab noch Töpfe!', einmal: 'tag' }, { wenn: k => k.s.akte.some(t => t.tag === k.l.tag), r: 5, sagt: 'Ich hab das gesehen. Ich sehe alles. Ich sage nur nichts. Noch nicht.', einmal: 'tag' }, { wenn: { traegt: A('ruestung') }, r: 5, sagt: 'Mein Mann hatte auch so eine. Aus Cord.', einmal: 'tag' }, { r: 4, sagt: ['Na? Wohin?', 'Die Kathedrale ist links. Alle wollen zur Kathedrale.'], einmal: 'besuch' }],
      rede: [
        { wenn: { tut: 'schaut sich die Hochzeit an' }, sagt: '„Die dritte in diesem Jahr. Die erste hat gehalten. Bis jetzt.“ Sie hat Reis in der Schürzentasche. Sehr viel Reis.' },
        { sagt: k => ((k.s.merk[PEPITA]?.rezept || 0) ? 'Doña Pepita beugt sich aus dem Fenster. „Die mit dem Rezept! Kommt, der Garten ist offen.“' : 'Eine Frau im Fenster, die Arme auf einem Kissen. Sie sitzt hier seit 1961. Sie weiß, wer wann wo war.'), wahl: [
          { text: 'Was ist heute los?', sagt: k => `„${k.l.ereignisse.includes(A('fuehrung')) ? 'Die mit dem gelben Schirm ist unterwegs. ' : 'Die Führung geht um halb elf und um fünf. '}Der Küster schläft von halb zwei bis drei. Der an der Burg von zwei bis halb fünf. Montags putzen sie die Kanonen. Und abends rennen alle zum Sant Pere, wegen der Sonne. Als ob die nicht jeden Tag käme.“`, wirkung: { flag: A('glocke-weiss') } },
          { text: 'Darf man durch Ihren Garten?', wenn: [{ einmal: A('garten-frei') }, { nicht: { merk: { rezept: 1 } } }], chance: { basis: 0.3, kunst: 'mitleid' }, gut: { sagt: '„Weil ihr gefragt habt. Das tut sonst keiner. Aber die Feigen bleiben dran.“', wirkung: { einmal: A('garten-frei') } }, schlecht: { sagt: '„Nein.“ Sie sagt es wie jemand, der seit 1961 Übung hat.' } },
          { text: 'Den Brautstrauß hinaufreichen', wenn: { hat: STRAUSS }, kostet: { [STRAUSS]: 1 }, sagt: 'Sie riecht daran, lange. „Meiner war aus Plastik. 1961 gab es nichts.“ Dann, ohne Übergang: „Der Garten ist offen. Immer. Für euch.“', wirkung: { merke: { rezept: '+1' }, einmal: A('garten-frei'), laune: 8 } },
          { text: 'Hildegard: Rezepte tauschen', wenn: [{ team: 'hildegard' }, { nicht: { merk: { rezept: 1 } } }], dauert: 12, sagt: 'Zwölf Minuten über Hefe. Hildegard gibt den Butterkuchen her, Doña Pepita den Flaó. Am Ende kommt ein Körbchen an einer Schnur herunter: zwei Stück, noch warm.', wirkung: { merke: { rezept: '+1' }, einmal: A('garten-frei'), satt: 22, laune: 8, tagebuch: 'Hildegard hat mit Doña Pepita Rezepte getauscht. Der Garten im Carrer Major steht uns jetzt offen.' } },
          { text: 'Sich für den Garten entschuldigen', wenn: { merk: { garten: 1 } }, kostet: { sats: 150 }, sagt: '„Für den Topf.“ Sie nimmt das Geld an der Schnur hoch. „Der Topf war von meiner Mutter. Aber gut.“', wirkung: { merke: { garten: 0 } } }, WEITER] }] },
    { id: TONI, name: 'Toni mit dem Schlüsselbund', look: { hemd: '#8A8F98', hose: '#3A4250', kurz: false, hand: 'schluessel', haar: '#555555' }, zeigName: true, tags: ['personal'],
      tag: [{ von: '05:30', weg: true }, { von: '07:00', runde: [ST('rathausplatz'), ST('sant-domingo'), ST('placa-vila'), ST('portal-taules')], takt: 25, tut: 'schließt auf' }, { von: '13:00', ort: ST('rathausplatz'), platz: 'sitz', tut: 'isst sein Brot' }, { von: '14:00', weg: true },
        { von: '17:00', runde: [ST('rathausplatz'), ST('sant-domingo'), ST('kathedralplatz')], takt: 25, tut: 'kontrolliert die Schlösser' }, { von: '21:00', runde: [ST('placa-vila'), ST('portal-taules'), ST('rathausplatz')], takt: 20, tut: 'schließt ab' }, { von: '22:30', weg: true }],
      nah: [{ wenn: { hat: BUND, merk: { bestohlen: 1 } }, r: 6, kommt: true, sagt: 'MEINE SCHLÜSSEL!', einmal: 'besuch' }, { wenn: { merk: { geholfen: 1 } }, r: 4, sagt: 'Die Träger! Sant Domingo ist offen, wenn ihr wollt.', einmal: 'tag' }, { wenn: { merk: { gedicht: true } }, r: 4, sagt: 'Die mit dem Gedicht. Viermal falsch. Aber laut.', einmal: 'tag' }],
      rede: [
        { wenn: { hat: BUND, merk: { bestohlen: 1 } }, sagt: 'Toni steht vor euch. Er klimpert nicht. Das ist das Schlimme. „Zweiunddreißig Schlüssel. Ich habe jeden einzeln feilen lassen.“', wahl: [
          { text: 'Zurückgeben', sagt: 'Er zählt. Zweiunddreißig. Er zählt noch einmal. „Das Fahrradschloss klemmt jetzt.“', wirkung: { nimm: { [BUND]: 1 }, merke: { bestohlen: 0 }, fahndung: -6 } },
          { text: 'Welche Schlüssel?', chance: { basis: 0.15, kunst: 'bluff' }, gut: { sagt: 'Er sieht euch lange an. Dann geht er. Er glaubt euch nicht. Er hat nur keine Zeit.' }, schlecht: { sagt: 'Es klimpert. In eurer Tasche. Toni ruft etwas über den Platz, und der Platz hört zu.', wirkung: { tat: { was: 'Mit Tonis Schlüsselbund erwischt', schwere: 8, zeuge: true }, nimm: { [BUND]: 1 }, merke: { bestohlen: 0 } } } }] },
        { wenn: { tut: 'isst sein Brot' }, sagt: 'Toni sitzt auf der Bank und isst ein Brot mit etwas Rotem. Der Schlüsselbund liegt neben ihm wie ein Hund.', wahl: [{ text: 'Guten Appetit', sagt: '„Sobrassada. Wollt ihr?“ Er bricht ein Stück ab.', wirkung: { satt: 8, laune: 2 } }, WEITER] },
        { sagt: 'Toni, Hausmeister der halben Oberstadt. An seinem Gürtel hängen zweiunddreißig Schlüssel. Er kennt jeden am Klang.', wahl: [
          { text: 'Was schließen Sie alles auf?', sagt: '„Rathaus. Sant Domingo. Die Sakristei, wenn Don Vicent seinen verlegt. Den Turm. Drei Kasematten. Ein Fahrrad.“ Er überlegt. „Die Burg nicht. Da gibt es nichts abzuschließen. Da ist ein Loch im Zaun.“', wirkung: { tagebuch: 'Toni mit dem Schlüsselbund sagt: Im Bauzaun der Burg ist ein Loch.' } },
          { text: 'Können Sie Sant Domingo aufschließen?', wenn: k => !k.s.flags[A('toni-gunst')], sagt: '„Könnte ich. Aber ich habe ein Knie, und der zweite Bund muss hoch zum Küster.“ Er hält ihn euch hin. Er wiegt wie ein kleiner Anker.', tun: { aktivitaet: TRAGEN } },
          { text: 'Christian: Was ist so ein Schlüsselbund wert?', wenn: { team: 'christian' }, sagt: '„Nichts. Und alles.“ Christian nickt. Das ist die erste Anlage, die er sofort versteht.' }, WEITER] }] },
  ],
  wachen: [
    { id: A('toni-sucht'), figur: TONI, nebenbei: true, wenn: { hat: BUND, merk: { [`${TONI}.bestohlen`]: 1 } }, r: 8, frist: 1.5, ruft: 'He! Meine Schlüssel!', folge: { rede: [{ sagt: 'Toni hält die leere Hand auf. Am Gürtel hängt ein Ring ohne alles.', wahl: [{ text: 'Zurückgeben', wirkung: { nimm: { [BUND]: 1 }, merkeBei: { [TONI]: { bestohlen: 0 } }, fahndung: -6 }, sagt: 'Zweiunddreißig. Er zählt. Er zählt noch einmal.' }, { text: 'Weitergehen', wirkung: { tat: { was: 'Tonis Schlüsselbund nicht zurückgegeben', schwere: 6, zeuge: true } } }] }] } },
  ],
  punkte: [
    ...MOTIVE.filter(m => m[2]).map(([kurz, , stelle, wenn]) => ({ id: A(`m-${kurz}`), ...stelle, name: 'Motiv', zeichen: 'kamera', wenn: [{ traegt: KAMERA }, { nicht: { gesammelt: { [FOTOS]: A(`m-${kurz}`) } } }, ...(wenn ? [wenn] : [])], tun: { wirkung: { sammle: { [FOTOS]: A(`m-${kurz}`) }, effekt: { art: 'blitzt' }, ton: 'click' }, sagt: 'Klick.' } })),
    ...KATZEN.map(([n, at], i) => ({ id: A(`katze-${n}`), karte: 'stadt', at, wechselt: true, name: 'Katze', ...(i === 0 ? { zeichen: 'pfote', klein: true, ohneMerk: true, rede: [{ sagt: 'Eine Katze auf warmem Stein. Sie hat ein halbes Ohr und die ganze Ruhe.', wahl: [
      { text: 'Streicheln', wenn: { einmal: A('katze') }, sagt: 'Sie lässt es zu. Genau dreimal.', wirkung: { einmal: A('katze'), laune: 3 } },
      { text: 'Hildegard: Füttern', wenn: [{ team: 'hildegard' }, { hat: 'liegen-broetchen' }], kostet: { 'liegen-broetchen': 1 }, sagt: 'Hildegard hat ein Brötchen vom Frühstück dabei. Natürlich. Nach einer Minute sitzen vier Katzen da. Nach zwei Minuten elf.', wirkung: { laune: 6, tagebuch: 'Hildegard hat in Dalt Vila elf Katzen mit einem Hotelbrötchen gefüttert.' } }, WEITER] }] } : { passiv: true }), bild: B(`katze-${n}`) })),
  ],
};
