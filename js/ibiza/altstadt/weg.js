// Ibiza-Welt, Paket „altstadt“: der Weg hinauf. Vom Mercat Vell durch das Portal de ses Taules über Pati d’Armes, Plaça de Vila, Sant Domingo und
// Rathausplatz bis zur Kathedrale: an jedem Pflichtort etwas zu tun, zu erfahren oder falsch zu machen. Je höher, desto müder (Erholung, Durst), Viktor zählt
// die Stufen. Zu jedem Ziel oben der amtliche und der dumme Weg (TABELLE): Dumme Wege sind Taten, manche mit Zeugen.
import { wirke, hat } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { A, B, ST, KAT, MUS, KA, MU, DV, WEGE, DURST, KAMERA, WEITER, BOLLWERKE, an, am, bei, punkt, stufe, wo, mein, dumm, laeuft, zeit, stellen } from './hilfe.js';

const WASSER = A('wasser'), BEDECKT = A('bedeckt');
const stufenHeute = k => { const p = mein(k); return p.tag === k.l.tag ? p.heute : 0; };
const zahl = n => n.toLocaleString('de-DE');

// ---------- amtlich und dumm ----------
// id = Eintrag altstadt-w-<id> · ziel · amtlich · dumm · risiko · wo der dumme Weg beginnt (steht im Tagebuch, wenn man ihn sich am Wegweiser merkt)
const W = (id, wohin, amtlich, daemlich, risiko, start) => ({ id, wohin, amtlich, daemlich, risiko, start });
export const TABELLE = [
  W('karren', 'Plaça de Vila', 'durch das Portal de ses Taules und die Rampe hinauf', 'hinten auf dem Karren des Getränkelieferanten, morgens zwischen sieben und elf', 'Der Fahrer zählt seine Kisten. Ihr seid keine', 'unten an der Rampe'),
  W('mauer', 'Baluard de Sant Joan', 'durch das Tor und oben an der Mauer entlang', 'an der Rampe die Bollwerksmauer hinauf, es sind nur elf Meter', 'Wer fällt, fällt auf die Rampe. Vor Publikum', 'auf halber Rampe, rechts'),
  W('garten', 'Kathedralplatz', 'über Sa Carrossa und die Treppengassen', 'durch den Privatgarten am Carrer Major', 'Doña Pepita sitzt am Fenster. Sie hat Blumentöpfe', 'am Gartentor im Carrer Major'),
  W('dach', 'Glockenstube', 'mit Turmkarte über die Treppe in der Kathedrale', 'vom Kathedralplatz über die Dachterrassen und durch ein Schallloch', 'Ziegel sind lose. Der Küster hört jeden', 'an der Regenrinne am Kathedralplatz'),
  W('kasematte', 'Museum im Bollwerk', 'durch die Tür, an der Kasse vorbei, 300 Sats', 'durch die vergitterte Luke der Kasematte am Baluard de Sant Jaume', 'Drinnen ist abgesperrt, und Señor Bonet hört gut', 'an der Luke neben den Kanonen'),
  W('zaun', 'Burg, der höchste Punkt', 'gar nicht: Baustelle seit Jahren, der Wachmann sitzt davor', 'durch das Loch im Bauzaun', 'Der Wachmann hat einen Klappstuhl und eine Trillerpfeife', 'am Bauzaun, drei Felder neben dem Schild'),
  W('soto', 'Kathedrale von hinten', 'durch das Portal de ses Taules', 'außen herum über die Trampelpfade von Es Soto und durch den Túnel de la Catedral', 'Kein Licht, kein Geländer, lose Stufen', 'am Südhang unter der Mauer'),
];
export const hinweis = z => `Amtlich: ${z.amtlich}. Dumm: ${z.daemlich}.`;
const weg = id => TABELLE.find(z => z.id === id);
// gesehen: die Streife kommt (wenn eine da ist) · sonst nur die Akte. Wo man landet, sagt nach
const los = (k, id, was, schwere, nach, x = {}) => { const g = dumm(k, id, was, schwere, x); wirke({ versetze: { ...nach, fest: true }, dauert: x.dauert ?? 5 }, k); return g; };

// ---------- Stellen, die es braucht ----------
const RAMPE = bei('stadt', 243, 183), KLETTER = bei('stadt', 244, 191), GARTEN = bei('stadt', 262, 96), RINNE = bei('stadt', 226, 96), TUNNEL = bei('stadt', 219, 65), SOTO = an(ST('es-soto'), 'treff');
const oben = (ort, platz = 'treff', i = 0) => { const s = stellen(ort, platz)[i]; return { karte: 'stadt', at: [Math.floor(s[0]), Math.floor(s[1])] }; };

// ---------- Viktor zählt, die Gruppe wird müde ----------
// Jede Urlaubsminute: Wer höher steht als eben, ist Stufen gestiegen (18 je Höhenstufe von 3 m). Das kostet Erholung und macht Durst.
export function minute(k) {
  const p = mein(k), pos = wo(k);
  if (k.karte !== 'stadt' || !pos) { p.hoch = null; }
  else {
    const h = stufe(pos[0], pos[1]);
    if (p.tag !== k.l.tag) { p.tag = k.l.tag; p.heute = 0; }
    if (p.hoch != null && h > p.hoch && h - p.hoch <= 8) {
      const n = (h - p.hoch) * 18, alt = p.heute; p.heute += n; p.stufen += n;
      wirke({ erholung: -(h - p.hoch), [DURST]: (h - p.hoch) * 2 }, k);
      if (k.team.includes('viktor') && Math.floor(p.heute / 100) > Math.floor(alt / 100)) wirke({ sagt: `Viktor: „${zahl(Math.floor(p.heute / 100) * 100)}.“ Er sagt es zu niemandem. Er sagt es fürs Protokoll.` }, k);
    }
    p.hoch = h;
    for (const [o, id, st] of OBEN) if (k.orte.has(o) && k.s.alben[DV]?.[A(`d-${id}`)] == null && st.some(q => Math.hypot(q[0] - pos[0], q[1] - pos[1]) <= 6)) wirke({ sammle: { [DV]: A(`d-${id}`) } }, k);
  }
  // Wer irgendwo etwas bestellt (Pakete lokale, nachtleben, gastro), hat getrunken
  const n = k.s.heute.n.bestellt || 0;
  if (n > p.best) wirke({ [DURST]: -35 }, k);
  p.best = n;
}

// ---------- Sammlung „Dalt Vila“: hingehen genügt ----------
// Tore, Burg und Turm zählen beim Betreten. Ein Bollwerk zählt erst oben auf der Plattform (sein Rechteck reicht bis an den Fuß der Mauer): höchstens sechs
// Felder von einer seiner Stellen (Treffpunkt, Aussicht, Kanone, Fahne)
const BESUCH = { [ST('portal-taules')]: 'tor-taules', [ST('portal-nou')]: 'tor-nou', [ST('burg')]: 'burg', [KA('turm')]: 'turm' };
const OBEN = [...BOLLWERKE.map(b => [ST(`bastion-${b}`), b]), [ST('es-revelli'), 'es-revelli']].map(([o, id]) => [o, id, Object.values(ORTE[o].spots).flat()]);
export function ort(k, o) {
  if (BESUCH[o]) wirke({ sammle: { [DV]: A(`d-${BESUCH[o]}`) } }, k);
  if (o === ST('kathedralplatz') && k.s.einmal[A('oben')] !== k.l.tag) {
    const n = stufenHeute(k);
    wirke({ einmal: A('oben'), laune: 6, tagebuch: n > 150 ? `Oben an der Kathedrale. ${k.team.includes('viktor') ? `Viktor hat ${zahl(n)} Stufen gezählt und verlangt eine Quittung.` : `${zahl(n)} Stufen, sagt das Schienbein.`}` : 'Oben an der Kathedrale. Auf einem Weg, der in keinem Reiseführer steht.' }, k);
    if (k.team.includes('viktor') && n > 150) wirke({ sagt: `Viktor: „${zahl(n)} Stufen. Ohne Geländer, ohne Aufzug, ohne Hinweis. Ich kenne die Rechtslage.“` }, k);
  }
}

const BANK_ORTE = ['pati-armes', 'placa-vila', 'sa-carrossa', 'placa-sol', 'rathausplatz', 'kathedralplatz', 'es-revelli'];
const WISSEN = (w, text) => ({ flag: A(`wissen-${w}`), tagebuch: text });

export default {
  groessen: { [DURST]: { name: 'Durst', start: 0, h: -18, morgen: 0 } },
  zustaende: {
    [A('durstig')]: { name: 'Durstig', art: 'schlecht', gruppe: true, wenn: { wert: { [DURST]: 60 } }, wirkt: { laune: -8, erholung: -6 }, tempo: 0.9, staerke: { wert: DURST, von: 60, bis: 100 }, sicht: { hell: 1.05, saett: 0.9 },
      erklaert: 'Die Sonne steht über Dalt Vila, und oben ist alles teurer. Der Brunnen auf der Plaça de Vila kostet nichts.', tagebuch: 'In Dalt Vila fast verdurstet. Dreißig Meter über einer Stadt mit vierzig Bars.',
      sprueche: { alle: ['Wasser. Egal, was es kostet.', 'Wer hat die Flasche im Hotel gelassen?'], viktor: ['Ich schwitze. Das ist auch Wasser. Ich will keins von beidem.'], christian: ['Oben kostet das Wasser 600 Sats. Unten 400. Die Marge ist die Treppe.'], hildegard: ['Ich hab gesagt, nehmt was zu trinken mit. Ich hab es zweimal gesagt.'], micha: ['Mein Akku ist bei zwölf Prozent. Meiner, nicht der vom Handy.'], ramona: ['Ein Liter je Stunde, steht im Reiseführer. Wir sind bei null Komma zwei.'] } },
    [A('haken')]: { name: 'Michas Haken', art: 'gut', gruppe: true, erklaert: 'Ein Kleiderbügel, zwei Kabelbinder. Damit rutscht auf den Dächern keiner ab. Sagt Micha.' },
    [BEDECKT]: { name: 'Schultern bedeckt', art: 'gut', gruppe: true, erklaert: 'Mit einem Tuch um die Schultern lässt einen der Küster in die Kathedrale.' },
  },
  umwelt: [
    { wenn: { raum: 'stadt', draussen: true, wetter: 'schoen', zeit: ['10:30', '19:00'] }, wirkt: { [DURST]: 34 } },
    { wenn: { raum: 'stadt', zeit: [['05:30', '10:30'], ['19:00', '05:00']] }, wirkt: { [DURST]: 24 } },
    { wenn: { raum: [KAT, MUS] }, wirkt: { erholung: 5 } },
  ],
  dinge: {
    [WASSER]: { name: 'Flasche Brunnenwasser', text: 'Von der Plaça de Vila. Schmeckt nach Stein und kostet nichts. Das Einzige hier oben.', stapel: 3, bild: B('wasser'), benutzen: { name: 'Trinken', wirkung: { [DURST]: -55, laune: 2 }, sagt: 'Kalt. Die Flasche ist halb so schwer und doppelt so beliebt.' } },
  },
  sammlungen: {
    [WEGE]: { name: 'Dumme Wege nach oben', text: 'Nach Dalt Vila führt ein Tor. Und der Rest.', eintraege: TABELLE.map(z => ({ id: A(`w-${z.id}`), name: z.wohin, text: `${z.daemlich[0].toUpperCase()}${z.daemlich.slice(1)}. ${z.risiko}.`, hinweis: `Beginnt ${z.start}.` })),
      belohnung: [{ ab: 3, text: 'Drei dumme Wege: Die Stadtführerin nimmt euch als Beispiel', wirkung: { sats: 400, laune: 5 } }, { alle: true, text: 'Alle dummen Wege: Das Tor ist beleidigt', wirkung: { sats: 2000, tagebuch: 'Jeden dummen Weg nach Dalt Vila gegangen. Durch das Tor sind wir nur noch aus Höflichkeit.' } }] },
    [DV]: { name: 'Dalt Vila', text: 'Sieben Bollwerke, ein Vorwerk, zwei Tore, ein Turm, eine Burg und eine Frau mit gelbem Schirm.', eintraege: [
      ...[['santa-llucia', 'Baluard de Santa Llúcia', 'Vier Kanonen und der Hafen zu Füßen.'], ['sant-joan', 'Baluard de Sant Joan', 'Über dem Tor. Unten die Dächer von La Marina.'], ['sant-pere', 'Baluard de Sant Pere', 'Hier geht abends die Sonne unter. Vor Publikum.'], ['sant-jaume', 'Baluard de Sant Jaume', 'Fünf Kanonen und ein Museum im Bauch.'], ['sant-jordi', 'Baluard de Sant Jordi', 'Ganz hinten, ganz oben. Wind.'], ['sant-bernat', 'Baluard de Sant Bernat', 'Unter der Burg. Dahinter nur noch Meer.'], ['santa-tecla', 'Baluard de Santa Tecla', 'Mit Fahne. Die Fahne hat mehr Urlaub gesehen als ihr.'], ['es-revelli', 'Es Revellí', 'Das Vorwerk vor dem Rathaus. Zwei Bänke, kein Mensch.']].map(([id, name, text]) => ({ id: A(`d-${id}`), name, text, hinweis: 'Hingehen.' })),
      { id: A('d-tor-taules'), name: 'Portal de ses Taules', text: 'Zugbrücke, zwei Römer ohne Kopf, ein Wappen.', hinweis: 'Das Haupttor über der Rampe.' }, { id: A('d-tor-nou'), name: 'Portal Nou', text: 'Das neue Tor. Neu heißt hier: 1585.', hinweis: 'Im Westen, neben dem Baluard de Sant Pere.' },
      { id: A('d-turm'), name: 'Glockenturm', text: '96 Stufen über dem Rest. Die Glocke wiegt mehr als Viktor. Knapp.', hinweis: 'In der Kathedrale, mit Turmkarte. Oder anders.' }, { id: A('d-burg'), name: 'Burg', text: 'Baustelle seit Jahren. Das Schild kennt vier Fertigstellungstermine.', hinweis: 'Ganz oben, hinter der Kathedrale.' },
      { id: A('d-fuehrung'), name: 'Führung zu Ende gehört', text: 'Alle fünf Stationen. Neus hat am Ende geklatscht. Für euch.', hinweis: 'Täglich um halb elf und um fünf am Portal de ses Taules. Bis zur Burg dabeibleiben.' }],
      belohnung: [{ ab: 6, text: 'Sechs Orte: 800 Sats', wirkung: { sats: 800 } }, { alle: true, text: 'Ganz Dalt Vila: Ehrenbürger für einen Tag', wirkung: { sats: 3000, laune: 20, tagebuch: 'Ganz Dalt Vila gesehen. Der Mann mit dem Schlüsselbund hat genickt. Das ist hier die höchste Auszeichnung.' } }] },
  },
  aktivitaeten: {
    [A('verschnaufen')]: { form: 'dauer', name: 'Verschnaufen', knopf: 'Hinsetzen', text: 'Eine Steinbank. Sie war schon warm, als die Mauer gebaut wurde.', haltung: 'sitzt', min: 12, sek: 5, wirkt: { erholung: 75, laune: 12 }, ende: { sagt: 'Die Beine gehören wieder euch.' } },
  },
  punkte: [
    // Mercat Vell: Wegweiser
    punkt('wegweiser', an(ST('placa-constitucio'), 'treff'), 'Wegweiser nach Dalt Vila', 'frage', [{ sagt: k => `„Dalt Vila“, Pfeil nach oben. Darunter, von Hand: „Es sind mehr Stufen, als man denkt.“${stufenHeute(k) ? ` Heute bisher: ${zahl(stufenHeute(k))}.` : ''}`, wahl: [
      { text: 'Den amtlichen Weg merken', wirkung: { kennt: [ST('portal-taules'), ST('pati-armes'), ST('placa-vila'), ST('kathedralplatz'), ST('burg'), KAT], flag: { 'ziel-ort': ST('portal-taules') }, tagebuch: 'Nach Dalt Vila: Rampe, Portal de ses Taules, Pati d’Armes, Plaça de Vila, dann immer bergauf bis zur Kathedrale. Dahinter die Burg.' }, sagt: 'Rampe, Tor, Waffenhof, Plaça de Vila, dann immer bergauf. Steht jetzt im Plan.' },
      { text: 'Und der dumme Weg?', sagt: k => { const z = TABELLE[(k.l.tag + (k.s.zaehler[A('gefragt')] || 0)) % TABELLE.length]; return `Jemand hat mit Kugelschreiber ergänzt: „Zur ${z.wohin === 'Glockenstube' ? 'Glocke' : z.wohin}: ${z.daemlich}.“ Darunter: „${z.risiko}.“`; }, wirkung: { zaehle: A('gefragt') } },
      { text: 'Viktor: Wie viele Stufen sind das?', wenn: { team: 'viktor' }, sagt: '„Dreihundertsiebenundvierzig bis zur Kathedrale“, sagt eine Frau mit Einkaufsnetz. Viktor rechnet in Stockwerke um. Neunzehn. Er will einen Aufzug sehen oder einen Anwalt.', wirkung: { laune: -1 } }, WEITER] }]),
    // Portal de ses Taules: Zugbrücke, Statuen, Wappen
    punkt('zugbruecke', an(ST('portal-taules'), 'treff'), 'Zugbrücke', 'hand', [{ sagt: 'Die Zugbrücke. Sie ging zuletzt hoch, als es noch Piraten gab. Die Kette hängt in Griffhöhe.', wahl: [
      { text: 'An der Kette ziehen', wenn: { einmal: A('kette') }, wirkung: { einmal: A('kette') }, chance: { basis: 0.25, wert: { erholung: 0.004 } }, gut: { sagt: 'Es knirscht. Die Brücke hebt sich zwei Zentimeter. Vierzig Leute bleiben stehen und filmen. Ein Kind fragt, ob ihr die Stadt jetzt zumacht.', wirkung: { laune: 10, tat: { was: 'An der Zugbrücke von Dalt Vila gezogen', schwere: 4, r: 10 }, effekt: { art: 'bebt', ms: 500 }, tagebuch: 'Die Zugbrücke am Portal de ses Taules zwei Zentimeter gehoben.' } }, schlecht: { sagt: 'Rost an den Händen. Die Brücke hat sich nicht bewegt. Ihr auch kaum.', wirkung: { laune: -2, erholung: -3 } } },
      { text: 'Micha: Die Mechanik ansehen', wenn: { team: 'micha' }, sagt: 'Micha kriecht unter die Brücke und kommt mit einem Urteil zurück: „Verschweißt. Wartungsintervall: nie. Und das Lager ist von 1585, da gab es noch keine Updates.“', wirkung: { laune: 3, ...WISSEN('tor', 'Micha sagt: Die Zugbrücke am Tor ist verschweißt. Das Tor ist von 1585.') } }, WEITER] }]),
    ...[0, 1].map(i => punkt(`statue-${i}`, an(ST('portal-taules'), 'statue', i), 'Römische Statue ohne Kopf', 'frage', [
      { wenn: k => k.s.flags[A('toga')] === i + 1, sagt: 'Der Römer trägt ein Hotelhandtuch um die Schultern. „Playa Rüther“ steht darauf. Eine Reisegruppe fotografiert es als Toga.', wahl: [{ text: 'Das Handtuch wieder mitnehmen', sagt: 'Er sieht ohne noch kopfloser aus.', wirkung: { gib: { handtuch: 1 }, flagWeg: A('toga') } }, WEITER] },
      { sagt: `Ein Römer, zweitausend Jahre alt, seit ${i ? 'siebzehnhundert' : 'achtzehnhundert'} ohne Kopf. Er steht in einer Nische neben dem Tor und wartet.`, wahl: [
        { text: 'Den eigenen Kopf drüberhalten', dauert: 2, sagt: 'Von der Rampe aus sieht es aus, als hätte er wieder einen. Zwei Leute klatschen.', wirkung: [{ wirkung: { laune: 4 } }, { wenn: { traegt: KAMERA }, wirkung: { sammle: { [A('fotos')]: A('m-kopflos') }, effekt: { art: 'blitzt' } } }] },
        { text: 'Hildegard: Der friert doch', wenn: [{ team: 'hildegard' }, { hat: 'handtuch' }, k => !k.s.flags[A('toga')]], sagt: 'Hildegard legt ihm ihr Handtuch um. „So. Und morgen bringe ich ihm eine Mütze.“ Die Mütze scheitert am Kopf.', wirkung: { nimm: { handtuch: 1 }, flag: { [A('toga')]: i + 1 }, laune: 6, tagebuch: 'Hildegard hat dem Römer am Tor ein Handtuch umgelegt. Er hat nicht widersprochen.' } },
        { text: 'Hochklettern', chance: { basis: 0.5, zustand: { betrunken: -0.3 } }, gut: { sagt: 'Ihr sitzt auf seinen Schultern, wo der Kopf fehlt. Ihr seid jetzt der Kopf.', wirkung: { laune: 8, tat: { was: 'Auf die römische Statue am Tor geklettert', schwere: 6, r: 10 } } }, schlecht: { sagt: 'Der Römer hält. Ihr nicht.', wirkung: { erholung: -8, laune: -3, tat: { was: 'Von der römischen Statue am Tor gefallen', schwere: 3, r: 10 } } } }, WEITER] }])),
    punkt('wappen', an(ST('portal-taules'), 'tor'), 'Wappen über dem Tor', 'lupe', [{ sagt: 'Ein Wappen, so groß wie ein Garagentor. Darunter Latein, darunter eine Jahreszahl: 1585. Philipp II. hat unterschrieben, in Stein.', wahl: [
      { text: 'Die Inschrift entziffern', dauert: 4, sagt: '„Philippus II Rex.“ Der Rest ist verwittert oder absichtlich klein. Sieben Bollwerke, ein Baumeister aus Italien, dreißig Jahre Bauzeit. Das merkt man sich.', wirkung: WISSEN('tor', 'Das Portal de ses Taules ist von 1585, unter Philipp II. Die Mauer hat sieben Bollwerke.') },
      { text: 'Christian: Was hat die Mauer gekostet?', wenn: { team: 'christian' }, sagt: 'Christian überschlägt: dreißig Jahre Bauzeit, zwei Kilometer Mauer. „In Sats eine Zahl mit elf Nullen. Und null Rendite. Die haben das nie vermietet.“', wirkung: { laune: 2 } }, WEITER] }]),
    // Rampe: der Karren des Lieferanten (dumm), die Mauer (dümmer)
    punkt('karren', RAMPE, 'Karren des Lieferanten', 'hand', [{ sagt: 'Ein Elektrokarren voller Getränkekisten für oben. Der Fahrer trinkt gegenüber seinen Kaffee. Hinten ist Platz zwischen Limo und Wasser.', wahl: [
      { text: 'Hinten aufsitzen', wirkung: k => { const g = los(k, 'karren', 'Schwarz auf dem Lieferkarren nach Dalt Vila gefahren', 5, oben(ST('placa-vila')), { r: 7 }); wirke({ erholung: 6, laune: 5, [DURST]: -10, sagt: g ? 'Der Karren surrt die Rampe hoch, durchs Tor, über den Waffenhof. Auf der Plaça de Vila dreht sich der Fahrer um und zählt: zwölf Kisten, drei Leute. Das hat einer gesehen.' : 'Der Karren surrt die Rampe hoch, durchs Tor, über den Waffenhof. Auf der Plaça de Vila steigt ihr ab wie von einer Kutsche. Keine einzige Stufe.' }, k); } },
      { text: 'Viktor: Fragen, ob das zulässig ist', wenn: { team: 'viktor' }, sagt: 'Viktor fragt den Fahrer über die Gasse. Der Fahrer versteht nur „sitzen“. Er nickt und hebt zwei Finger. Zweihundert.', wirkung: { merke: { gefragt: true } } },
      { text: 'Mitfahren, bezahlt (200 Sats)', wenn: { merk: { gefragt: true } }, kostet: { sats: 200 }, pleite: 'Zweihundert. So viel ist nicht mehr da.', sagt: 'Amtlich ist das nicht, aber bezahlt. Der Fahrer hupt am Tor. Die Touristen gehen zur Seite, ihr winkt.', wirkung: k => { mein(k).hoch = null; wirke({ versetze: { ...oben(ST('placa-vila')), fest: true }, dauert: 5, erholung: 8, laune: 6 }, k); } }, WEITER] }], { wenn: { zeit: ['07:00', '11:00'] }, zeichne: { form: 'wagen', farbe: '#3E8E7E' } }),
    punkt('mauer', KLETTER, 'Fugen in der Bollwerksmauer', 'hand', [{ sagt: 'Elf Meter Mauer, schräg, mit Fugen, in die eine Hand passt. Oben das Baluard de Sant Joan. Daneben, einen Steinwurf weiter, das Tor für alle anderen.', wahl: [
      { text: 'Hochklettern', chance: { basis: 0.55, wert: { erholung: 0.003 }, zustand: { betrunken: -0.35, [A('gepanzert')]: -0.5 } },
        gut: { wirkung: k => { const g = los(k, 'mauer', 'Die Stadtmauer von Dalt Vila hochgeklettert', 8, oben(ST('bastion-sant-joan')), { r: 12, dauert: 8 }); wirke({ erholung: -10, laune: 8, [DURST]: 12, sagt: g ? 'Oben. Hände wie Schmirgelpapier. Unten auf der Rampe stehen zwanzig Leute und schauen hoch. Einer davon trägt eine Uniform.' : 'Oben. Hände wie Schmirgelpapier, Knie auch. Das Tor wäre vierzig Meter weiter gewesen.' }, k); } },
        schlecht: { sagt: 'Auf vier Metern geht die Fuge aus. Abwärts ist schneller. Die Rampe ist aus Stein, das merkt man.', wirkung: { erholung: -14, laune: -4, tat: { was: 'An der Stadtmauer abgerutscht', schwere: 3, r: 12 } } } }, WEITER] }]),
    // Pati d’Armes und Plaça de Vila
    punkt('arkaden', an(ST('pati-armes'), 'treff'), 'Arkaden im Waffenhof', 'frage', [{ sagt: 'Zehn Bögen, darunter Schatten. Ein Emailleschild: Hier war der erste Hippiemarkt der Insel. Das Schild ist von 2009 und schon rostiger als die Kanonen.', wahl: [{ text: 'Im Schatten stehen bleiben', dauert: 5, sagt: 'Fünf Minuten ohne Sonne. Kostet nichts. Das Erste heute.', wirkung: { erholung: 4, [DURST]: -4 } }, WEITER] }]),
    punkt('brunnen', an(ST('placa-vila'), 'brunnen'), 'Brunnen auf der Plaça de Vila', 'tropfen', [{ sagt: 'Ein Steinbecken mit einem Hahn. Das Wasser ist kalt und kostet nichts. Ringsum kostet ein Wasser 400 Sats.', wahl: [
      { text: 'Trinken', sagt: 'Kalt bis in die Zähne.', wirkung: { [DURST]: -60, laune: 3 } },
      { text: 'Eine Flasche füllen', wenn: k => hat(k.s, WASSER) < 3, sagt: 'Aus dem Papierkorb daneben, ausgespült. Geht.', wirkung: { gib: { [WASSER]: 1 } } },
      { text: 'Die Füße hineinhalten', wenn: { einmal: A('fuesse') }, dauert: 6, sagt: 'Sechs Füße in einem Becken von 1700. Am Tisch gegenüber legt jemand die Gabel weg.', wirkung: { einmal: A('fuesse'), erholung: 12, sonne: -6, laune: 5, tat: { was: 'Füße im Brunnen der Plaça de Vila gewaschen', schwere: 5, r: 9 } } },
      { text: 'Viktor: Abstand halten', wenn: { team: 'viktor' }, sagt: 'Viktor geht im Bogen um den Brunnen. Drei Meter. Es spritzt manchmal.', wirkung: { laune: 1 } },
      { text: 'Ramona: Nachrechnen', wenn: { team: 'ramona' }, sagt: 'Ramona zählt: drei Liter für null Sats gegen drei Flaschen zu 400. „Wir haben gerade 1.200 Sats verdient. Durch Trinken.“', wirkung: { laune: 3 } }, WEITER] }]),
    // Sant Domingo, Rathausplatz
    punkt('domingo', an(ST('sant-domingo'), 'tuer'), 'Sant Domingo', 'tuer', [
      { wenn: { hat: A('schluesselbund') }, sagt: 'Der dritte Schlüssel passt. Drinnen ist es kühl, drei Kuppeln, kein Mensch.', wahl: [{ text: 'Hineinsetzen', dauert: 10, sagt: 'Zehn Minuten Stille. Der Schlüsselbund in der Tasche wird schwerer.', wirkung: { erholung: 14, [DURST]: -6 } }, WEITER] },
      { wenn: { flag: A('toni-gunst') }, sagt: 'Toni hat aufgeschlossen und ist wieder gegangen. Drinnen ist es kühl: drei Kuppeln, bemalt bis in die Ecken, kein Mensch.', wahl: [{ text: 'Hineinsetzen', dauert: 10, sagt: 'Zehn Minuten Stille unter drei Kuppeln. Draußen läuft die Welt ohne euch weiter, und es ist ihr recht.', wirkung: [{ wirkung: { erholung: 16, [DURST]: -6, laune: 5 } }, { wenn: { traegt: KAMERA }, wirkung: { sammle: { [A('fotos')]: A('m-kuppeln') }, effekt: { art: 'blitzt' } } }] }, WEITER] },
      { sagt: 'Zu. Ein Zettel an der Tür: „Messe sonntags. Schlüssel beim Rathaus, bei Toni.“ Toni ist der mit dem Schlüsselbund.', wahl: [{ text: 'Am Griff rütteln', sagt: 'Die Tür ist älter als euer Land. Sie bleibt zu.', wirkung: { laune: -1 } }, WEITER] }]),
    punkt('poet', an(ST('rathausplatz'), 'denkmal'), 'Stein des Dichters', 'frage', [{ sagt: 'Auf einer Steinplatte liegt eine Figur aus Stein, die Hände gefaltet. Am Rand vier Zeilen auf Katalanisch. Dahinter das Meer, sehr weit unten. Der Dichter hat hier gestanden. Vermutlich hat er auch geschnauft.', wahl: [{ text: 'Laut vorlesen', sagt: 'Ihr trefft kein einziges Wort. Ein alter Mann auf der Bank verbessert euch viermal und ist danach besserer Laune.', wirkung: { laune: 4, merkeBei: { [A('toni')]: { gedicht: true } } } }, WEITER] }]),
    // Bänke: verschnaufen
    ...BANK_ORTE.map(o => ({ id: A(`bank-${o}`), ort: ST(o), platz: 'sitz', jede: true, name: 'Steinbank', zeichen: 'bett', klein: true, tun: { aktivitaet: A('verschnaufen') } })),
    // Carrer Major: der Privatgarten
    punkt('gartentor', GARTEN, 'Gartentor im Carrer Major', 'tuer', [
      { wenn: { nicht: { einmal: A('garten-frei') } }, sagt: 'Das Gartentor steht offen. Doña Pepita winkt von oben: „Aber die Feigen bleiben dran!“', wahl: [{ text: 'Durch den Garten', sagt: 'Zitronen, ein Feigenbaum, eine Wäscheleine mit sehr großen Unterhosen. Hinten eine Pforte, dahinter der Kathedralplatz.', wirkung: k => { mein(k).hoch = null; wirke({ versetze: { ...oben(ST('kathedralplatz')), fest: true }, dauert: 3, laune: 4 }, k); } }, WEITER] },
      { sagt: 'Ein Eisentor, angelehnt. Dahinter ein Garten mit Zitronen, und am Ende eine Pforte zum Kathedralplatz. Auf dem Schild: „Privat. Perro.“ Einen Hund sieht man nicht. Ein Fenster darüber schon.', wahl: [
        { text: 'Durch den Garten abkürzen', wirkung: k => { const da = zeit(k, '08:30', '14:00') || zeit(k, '17:00', '21:30'), g = los(k, 'garten', 'Durch Doña Pepitas Garten abgekürzt', 6, oben(ST('kathedralplatz')), { zeuge: da, dauert: 3 }); if (g) wirke({ erholung: -4, effekt: { art: 'fliegt', gruppe: true, was: 'blumen', n: 2, r: 2 }, merkeBei: { [A('pepita')]: { garten: '+1' } } }, k); wirke({ sagt: g ? '„LADRONES!“ Ein Blumentopf schlägt neben euch ein, dann noch einer. Doña Pepita trifft gut für ihr Alter. Ihr kommt am Kathedralplatz heraus, mit Erde im Haar.' : 'Zitronen, ein Feigenbaum, eine Wäscheleine. Kein Hund. Das Fenster ist zu. Ihr kommt am Kathedralplatz heraus und habt vierzig Stufen gespart.' }, k); } }, WEITER] }]),
    // Dachterrassen zur Glockenstube
    punkt('rinne', RINNE, 'Regenrinne am Kathedralplatz', 'hand', [{ sagt: 'Eine Regenrinne, daneben ein Mäuerchen, darüber eine Dachterrasse mit Wäsche. Von dort ist es ein Schritt aufs nächste Dach und noch einer bis zum Turm. Die Schalllöcher stehen offen.', wahl: [
      { text: 'Über die Dächer zum Turm', chance: { basis: 0.6, zustand: { betrunken: -0.4, [A('gepanzert')]: -0.5, [A('haken')]: 0.5 }, wert: { erholung: 0.003 } },
        gut: { wirkung: k => { const g = dumm(k, 'dach', 'Über die Dächer in den Glockenturm gestiegen', 9, { r: 10 }); wirke({ zustand: { [A('im-turm')]: 90 }, versetze: { karte: KAT, at: [33, 11], fest: true }, dauert: 8, erholung: -6, laune: 9, sagt: g ? 'Drei Dächer, ein loser Ziegel, ein Schallloch. Ihr steht neben der Glocke. Unten auf dem Platz zeigt jemand nach oben.' : 'Drei Dächer, ein loser Ziegel, ein Schallloch. Ihr steht neben der Glocke, und keiner hat eine Turmkarte sehen wollen.' }, k); } },
        schlecht: { sagt: 'Der zweite Ziegel war auch lose. Ihr hängt kurz an der Wäscheleine und steht dann wieder auf dem Platz, mit einem fremden Kissenbezug.', wirkung: { erholung: -10, laune: -3, tat: { was: 'Von einer Dachterrasse am Kathedralplatz gefallen', schwere: 4, r: 10 } } } },
      { text: 'Micha: Erst einen Haken basteln', wenn: [{ team: 'micha' }, { einmal: A('haken') }], dauert: 6, sagt: 'Micha biegt aus einem Kleiderbügel und zwei Kabelbindern einen Haken. „Hält. Glaube ich. Die Kabelbinder sind von 2019.“ Heute rutscht hier keiner mehr ab.', wirkung: { einmal: A('haken'), zustand: { [A('haken')]: 240 } } }, WEITER] }]),
    // Es Soto und der Túnel de la Catedral
    punkt('pfad', SOTO, 'Trampelpfad am Südhang', 'frage', [{ sagt: 'Ein Pfad zwischen Agaven, außen an der Mauer entlang. Kein Schild. Weiter oben verschwindet er in einem Loch in der Mauer.', wahl: [{ text: 'Merken', sagt: 'Der Túnel de la Catedral: eine Treppe durch die Mauer, direkt unter die Burg. Steht jetzt im Plan.', wirkung: { kennt: [ST('es-soto'), ST('bastion-sant-bernat')], tagebuch: 'Am Südhang führt ein Trampelpfad zu einem Loch in der Stadtmauer: der Túnel de la Catedral.' } }, WEITER] }]),
    punkt('tunnel', TUNNEL, 'Túnel de la Catedral', 'tuer', [{ sagt: 'Eine Treppe durch die Mauer. Kein Licht, kein Geländer. Es riecht nach kaltem Stein und nach etwas, das hier wohnt.', wahl: [
      { text: 'Durchtasten', wenn: { einmal: A('tunnel') }, dauert: 4, chance: { basis: 0.7, zustand: { betrunken: -0.3 } }, gut: { sagt: 'Vierzig Stufen im Dunkeln, jede anders hoch. Oben ist es so hell, dass ihr niest.', wirkung: { einmal: A('tunnel'), laune: 5, sammle: { [WEGE]: A('w-soto') } } }, schlecht: { sagt: 'Stufe elf fehlt. Das merkt ihr auf Stufe zehn. Oben kommt ihr trotzdem an, einer humpelt.', wirkung: { einmal: A('tunnel'), erholung: -8, sammle: { [WEGE]: A('w-soto') } } } }, WEITER] }]),
  ],
  sprueche: [
    { wenn: { ort: ST('pati-armes') }, wer: 'viktor', sagt: ['Ein Waffenhof ohne Sitzgelegenheit für Schwerbehinderte. Ich notiere das.', 'Das war erst das Tor? Das war erst das TOR?'] },
    { wenn: { ort: ST('placa-vila') }, wer: 'christian', sagt: ['Hier oben nehmen sie für einen Kaffee, was unten ein Abendessen kostet. Das ist keine Lage, das ist eine Rendite.'] },
    { wenn: { ort: ST('kathedralplatz') }, wer: 'hildegard', sagt: ['Schön hier oben. Aber gefegt hat hier seit Tagen keiner.', 'Die armen Leute, die das alles hochtragen mussten.'] },
    { wenn: { ort: ST('carrer-major') }, wer: 'micha', sagt: ['Kein Netz. Dicke Mauern. Die haben das damals mit Absicht so gebaut.'] },
    { wenn: { ort: ST('rathausplatz') }, wer: 'ramona', sagt: ['Vom Hafen bis hier 34 Höhenmeter. Bis zur Kathedrale noch mal 38. Ich sage das nur.'] },
    { wenn: { raum: 'stadt', wert: { erholung: { bis: 30 } }, ort: [ST('carrer-major'), ST('sa-carrossa'), ST('sant-domingo')] }, sagt: ['Noch eine Treppe.', 'Wer wollte hier hoch? Ich will Namen.'] },
  ],
};
