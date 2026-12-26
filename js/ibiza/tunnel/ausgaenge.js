// Ibiza-Welt, Paket „tunnel“: die dreizehn Ein- und Ausgänge. Jeder hat unten eine Stelle (Karte tunnel, Platz „ausgang“) und oben eine an dem Ort,
// unter dem er liegt, ein eigenes Hindernis und mindestens einen Weg, es zu lösen. Oben ist ein Ausgang erst zu sehen, wenn die Gruppe ihn kennt
// (unten benutzt, auf einem Schild gelesen, auf dem Plan gefunden); die Kellertür im Personalgang sieht man immer.
// Auf der Flucht sind alle antippbar. Wer flieht, ist unten die Verfolger los; sie warten aber 25 Minuten an den drei nächsten Ausgängen.
import { wirke, gilt, hat, offen, REG } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { neben } from '../entdecken/hilfen.js';
import { N, TAGE, HAKEN, ZANGE, U, P, jetzt, dabei, lerne, kennt, istAuf, lassAuf, stromlos, zeit, viktor } from './hilfe.js';

const kittel = k => gilt({ eins: [{ traegt: { tag: 'kittel' } }, { traegt: { tag: 'rolle-koch' } }] }, k), zuZweit = k => dabei(k).length >= 2, wurf = (k, p) => k.rng() < p;
const schluessel = k => ['entdecken-f-generalschluessel', 'coup-schluessel', 'nachts-schluessel'].some(d => hat(k.s, d));
const heute = (k, key) => k.s.einmal[N(key)] === k.l.tag, sag = (k, text, w = {}) => wirke({ ...w, sagt: text }, k);
const barOffen = k => offen('bossa', k) && zeit(k, '10:00', '18:30'), fassZu = k => heute(k, 'fass-zu'), auto = k => k.l.tag % 3 === 0 && !heute(k, 'auto-weg');
const beregnung = k => (zeit(k, '06:00', '06:40') || zeit(k, '19:00', '19:40')) && !heute(k, 'schieber');
const show = k => k.l.ereignisse.some(id => /^strand-show/.test(id));
const oben = (ort, platz, i, was) => { const s = neben(ort, platz, i, was); return { karte: s.karte, at: s.at }; };
const STRAND = oben('strand-ost', 'liege', 0);

// zu(k, von): Text, warum es nicht weitergeht, oder null · wege: was man dagegen tun kann. tut(k, von) → 'durch' (geschafft, gleich hindurch) | false (misslungen) |
// sonst: geht es jetzt, geht es hindurch · bleibtAuf: einmal von unten benutzt, ist er auch von oben offen
export const AUSGAENGE = [
  { id: 'personal', name: 'Kellertreppe', obenName: 'Kellertür „Keller · Technik“', ziel: 'Personalgang', oben: oben('personal.gang'), hilft: 'Ein Schlüssel vom Haus passt. Im Kittel lässt einen die Haustechnik mit durch. Von unten geht die Tür immer auf.',
    zu: (k, von) => (von === 'unten' || istAuf(k, 'personal') || schluessel(k) ? null : 'Abgeschlossen. Auf dem Schild steht „Keller · Technik“.'),
    wege: [{ text: 'Im Kittel warten, bis die Haustechnik kommt', wenn: k => kittel(k) && zeit(k, '06:00', '18:00'), tut: k => { sag(k, '„Zählerablesen? Dann mal runter.“ Er hält euch die Tür auf.', { dauert: 6 }); return 'durch'; } },
      { text: 'Am Schloss wackeln', tut: k => { if (wurf(k, 0.25 + (dabei(k).includes('micha') ? 0.2 : 0))) { lassAuf(k, 'personal'); sag(k, 'Das Schloss gibt nach. Es schließt jetzt gar nicht mehr.'); return 'durch'; } sag(k, 'Es klappert bis in die Lobby. Die Tür bleibt zu.', { tat: { was: 'An der Kellertür gerüttelt', schwere: 5, r: 6 }, dauert: 2 }); return false; } }] },
  { id: 'kueche', name: 'Lastenaufzug', obenName: 'Lastenaufzug hinter den Kühlschränken', ziel: 'Küche La Sal', oben: oben('personal.kueche', 'geraet', 1), dauert: 2, hilft: 'Zwischen 15 und 17 Uhr und nachts steht keiner davor. Im Kittel fragt niemand.',
    zu: (k, von) => (stromlos(k.l) ? 'Ohne Strom fährt der Lastenaufzug nicht.' : von === 'oben' && zeit(k, '06:00', '22:00') && !zeit(k, '15:00', '17:00') && !kittel(k) ? 'Vor der Aufzugtür stapeln sich Kisten. Drei Köche stehen daneben.' : null),
    wege: [{ text: 'Kisten wegräumen und einsteigen', von: 'oben', wenn: k => !stromlos(k.l), tut: k => { sag(k, 'Sechs Kisten Tomaten später steht ihr im Aufzug. Ein Koch schaut. Die Tür geht zu.', { dauert: 5, tat: { was: 'Mit dem Lastenaufzug der Küche gefahren', schwere: 5, r: 6 } }); return 'durch'; } }] },
  { id: 'waescherei', name: 'Wäscheband', obenName: 'Wäscheband in den Keller', ziel: 'Wäscherei', oben: oben('personal.waescherei', 'geraet', 0), dauert: 2, hilft: 'Das Band läuft von 7 bis 15 Uhr. Sonst gibt es eine Kurbel. Hinunter rutscht man immer.',
    zu: (k, von) => (von === 'oben' || (zeit(k, '07:00', '15:00') && !stromlos(k.l)) ? null : 'Das Band steht.'),
    wege: [{ text: 'Von Hand kurbeln', von: 'unten', tut: k => { sag(k, zuZweit(k) ? 'Einer kurbelt, einer fährt, dann umgekehrt.' : 'Kurbeln und gleichzeitig mitfahren. Es geht. Schön ist es nicht.', { dauert: zuZweit(k) ? 4 : 8, erholung: -4 }); return 'durch'; } }] },
  { id: 'buehne', name: 'Hubpodest', obenName: 'Klappe im Bühnenboden', ziel: 'The Stage', oben: oben('the-stage', 'buehne', 0), bleibtAuf: true, hilft: 'Einmal von unten hochfahren, dann bleibt der Riegel offen.',
    zu: (k, von) => (stromlos(k.l) ? 'Ohne Strom hebt das Podest nichts.' : von === 'oben' && !istAuf(k, 'buehne') ? 'Die Klappe im Bühnenboden hat den Riegel innen.' : null), wege: [],
    nach: (k, von) => { if (von !== 'unten') return; wirke({ sammle: { [TAGE]: N('t-podest') } }, k); if (show(k)) wirke({ effekt: [{ art: 'jubelt', r: 9 }, { art: 'steigt', was: 'rauch', n: 10 }], ruf: { englaender: 2 }, laune: 8, tagebuch: 'Mitten in der Show aus dem Bühnenboden gefahren.', sagt: 'Nebel, Scheinwerfer, ihr. Der Saal hält es für die Nummer. Die Tänzer nicht.' }, k); else sag(k, 'Das Podest fährt hoch. Die Bühne ist leer. Ihr verbeugt euch trotzdem.'); } },
  { id: 'poolbar', name: 'Luke unter der Poolbar', obenName: 'Luke hinter der Theke', ziel: 'Poolbar Bossa', oben: oben('bossa', 'personal', 0), hilft: 'Ist die Bar zu, ist die Luke frei. Oder das Bier bleibt weg: Der Hahn dafür ist im Getränkelager.',
    zu: (k, von) => (barOffen(k) && !fassZu(k) ? (von === 'unten' ? 'Auf der Luke steht jemand. Durch den Spalt sieht man Sohlen.' : 'Die Luke ist genau da, wo der Barmann steht.') : null),
    wege: [{ text: 'Von unten klopfen', von: 'unten', tut: k => { if (wurf(k, 0.35)) { sag(k, '„Moment.“ Die Sohlen gehen zur Seite. Eine Hand reicht ein Bier herunter. Dann euch hinauf.', { gib: { dosenbier: 1 } }); return 'durch'; } sag(k, 'Oben stampft es zweimal zurück. Das heißt wohl nein.', { dauert: 1 }); return false; } },
      { text: 'Den Barmann bitten, kurz Platz zu machen', von: 'oben', wenn: k => kittel(k) || (k.s.ruf.personal || 0) >= 8, tut: k => { sag(k, '„Ihr wollt da runter? Bringt mir ein Fass mit hoch.“ Er macht Platz.'); return 'durch'; } }] },
  { id: 'spa', name: 'Treppe zum Spa', obenName: 'Tür „Technik“ im Ostflur', ziel: 'Zentropia', oben: oben('spa.ostflur'), hilft: 'Die Zahl hat sich die Haustechnik notiert: Am großen Kessel im Heizraum klebt ein Zettel.',
    zu: k => { if (P(k).code) lassAuf(k, 'spa'); return istAuf(k, 'spa') ? null : 'Ein Zahlenschloss mit vier Stellen.'; },
    wege: [{ text: 'Raten', tut: k => { if (wurf(k, 0.08)) { lassAuf(k, 'spa'); sag(k, '1-2-3-4. Es klickt. Niemand hier unten hat je etwas geändert.'); return 'durch'; } sag(k, 'Falsch. Das Schloss piept beleidigt.', { dauert: 2 }); return false; } }] },
  { id: 'kongress', name: 'Treppe ins Kongresszentrum', obenName: 'Tür „Stuhllager“', ziel: 'Kongresszentrum', oben: oben('kongress.foyer'), hilft: 'Von unten lassen sich die Stühle umstapeln.',
    zu: (k, von) => (istAuf(k, 'kongress') ? null : von === 'unten' ? 'Vor der Treppe stehen Stuhlstapel bis unter die Decke.' : 'Die Tür geht eine Handbreit auf. Dahinter: Stühle.'),
    wege: [{ text: k => (viktor(k) ? 'Viktor räumt die Stühle weg' : 'Stühle umstapeln'), von: 'unten', tut: k => { lassAuf(k, 'kongress'); sag(k, viktor(k) ? 'Viktor trägt je Arm einen Stapel. Vier Minuten.' : 'Vierhundert Stühle. Danach kennt ihr jeden.', { dauert: viktor(k) ? 4 : 12, erholung: viktor(k) ? 0 : -5 }); } },
      { text: 'Dagegen drücken', von: 'oben', tut: k => { if (wurf(k, viktor(k) ? 0.7 : 0.25)) { lassAuf(k, 'kongress'); sag(k, 'Ein Stapel kippt, der Rest folgt. Der Weg ist frei, die Ruhe nicht.', { effekt: { art: 'bebt', ms: 500 }, ton: 'knall' }); return 'durch'; } sag(k, 'Es poltert bis in den Seminarraum. Die Tür bewegt sich nicht.', { tat: { was: 'Lärm im Stuhllager', schwere: 5, r: 7 }, dauert: 2 }); return false; } }] },
  { id: 'fluegel', name: 'Wäscheschacht', obenName: 'Klappe „Schmutzwäsche Keller“', ziel: 'Flügel 3000', oben: oben('wing-3000.flur', 'geraet', 1), dauert: 2, hilft: 'Zu zweit zieht einer den anderen im Korb hoch. Hinunter geht es immer.',
    zu: (k, von) => (von === 'oben' || zuZweit(k) ? null : 'Der Wäschekorb hängt an einer Kette. Einer zieht, einer fährt. Ihr seid einer.'),
    wege: [{ text: 'Sich selbst hochkurbeln', von: 'unten', tut: k => { sag(k, viktor(k) ? 'Viktor kurbelt Viktor. Die Kette singt.' : 'Neun Minuten Kette. Die Arme kommen später nach.', { dauert: 9, erholung: -6 }); return 'durch'; } }] },
  { id: 'parkplatz', name: 'Leiter zum Gully', obenName: 'Gullydeckel am Parkplatz', ziel: 'Parkplatz Nord', oben: oben('parkplatz-nord'), bleibtAuf: true, hilft: 'Von unten heben ihn zwei. Von oben braucht es den Deckelheber aus der Werkstatt. Parkt einer darauf, hilft nur warten.',
    zu: (k, von) => (auto(k) ? 'Auf dem Deckel steht ein Mietwagen.' : von === 'unten' ? (zuZweit(k) || viktor(k) || hat(k.s, HAKEN) ? null : 'Der Deckel wiegt mehr als ihr.') : istAuf(k, 'parkplatz') || hat(k.s, HAKEN) ? null : 'Ein Gullydeckel ohne Griff.'),
    wege: [{ text: 'Warten, bis der Wagen wegfährt', wenn: auto, tut: k => { sag(k, 'Eine halbe Stunde. Dann zwei Türen, ein Motor, Licht im Schacht.', { dauert: 30, einmal: N('auto-weg') }); } }] },
  { id: 'strandbar', name: 'Luke zur Strandbar', obenName: 'Luke im Lager der Strandbar', ziel: 'Beachouse', oben: oben('beachouse.bar'), bleibtAuf: true, hilft: 'Unten hängt der Schlüssel am Nagel daneben.',
    zu: (k, von) => (von === 'oben' && !istAuf(k, 'strandbar') ? 'Die Luke im Lagerboden hat auf dieser Seite kein Schloss.' : null), wege: [] },
  { id: 'tennis', name: 'Schieberschacht', obenName: 'Schachtgitter am Tennisplatz', ziel: 'Tennis, Sandplätze', oben: oben('tennis-sand', 'feld', 0), bleibtAuf: true, hilft: 'Von unten sind es vier Flügelmuttern.',
    zu: (k, von) => (von === 'oben' && !istAuf(k, 'tennis') ? 'Ein Schachtgitter am Platzrand, von unten verschraubt.' : null), wege: [],
    nach: k => { if (beregnung(k)) sag(k, 'Die Beregnung läuft. Ihr kommt gegossen an.', { nass: 70 }); } },
  { id: 'grotte', name: 'Spalt zur Grotte', obenName: 'Felsspalt am Ende des Strands', ziel: 'Meeresgrotte', vonOben: 'Hinter der Tür hängt ein rostiges Gitter im Spalt. Von dieser Seite ist die Kette nur eingehakt. Ihr lasst sie unten.',
    oben: () => { const p = REG.punkte.get('tauchen-gang'); return p?.at ? { karte: p.karte || 'out', at: p.at } : ORTE['meer.grotte'] ? { ort: 'meer.grotte' } : STRAND; }, hilft: 'Der Bolzenschneider aus der Werkstatt hilft. Schmale kommen so durch. Unter Wasser hört das Gitter auf.',
    zu: k => (istAuf(k, 'grotte') ? null : 'Ein rostiges Gitter mit Kette versperrt den Spalt zum Meer.'),
    wege: [{ text: 'Kette durchkneifen', wenn: k => !!hat(k.s, ZANGE), tut: k => { lassAuf(k, 'grotte'); sag(k, 'Knack. Die Kette fällt ins Wasser und ist weg.', { ton: 'click' }); } },
      { text: 'Durchzwängen', wenn: k => !viktor(k), tut: k => { if (wurf(k, 0.5)) { sag(k, 'Es kostet einen Knopf und etwas Würde.', { laune: -2 }); return 'durch'; } sag(k, 'Ihr steckt halb drin und kommt gerade so zurück.', { dauert: 3, erholung: -2 }); return false; } },
      { text: 'Unter dem Gitter durchtauchen', wenn: k => gilt({ eins: [{ traegt: { tag: 'badesachen' } }, { hat: N('taucherbrille') }] }, k), tut: k => { sag(k, 'Luft holen, runter, drüben wieder hoch.', { nass: 100 }); return 'durch'; } }] },
  { id: 'lobby', name: 'Leiter im Schacht', obenName: 'Schacht am Haupthaus', ziel: 'Dach', dauert: 6, oben: () => { const p = REG.punkte.get('dach-schacht'); return p?.at ? { karte: p.karte || 'out', at: p.at } : ORTE.dach ? { ort: 'dach' } : { ort: 'dach-lobby.klimageraete' }; }, hilft: 'Mit Kraft oder mit dem Deckelheber aus der Werkstatt.',
    zu: k => (istAuf(k, 'lobby') ? null : 'Zwanzig Meter Leiter. Ganz oben sitzt ein Gitter, und es klemmt.'),
    wege: [{ text: 'Mit der Schulter dagegen', tut: k => { if (wurf(k, viktor(k) ? 0.9 : 0.45)) { lassAuf(k, 'lobby'); sag(k, 'Das Gitter fliegt auf. Oben schreit eine Möwe zurück.', { dauert: 4 }); return; } sag(k, 'Es gibt nicht nach. Zwanzig Meter wieder hinunter.', { dauert: 8, erholung: -4 }); return false; } },
      { text: 'Mit dem Deckelheber aufhebeln', wenn: k => !!hat(k.s, HAKEN), tut: k => { lassAuf(k, 'lobby'); sag(k, 'Ein Ruck. Dafür ist das Ding gemacht.', { dauert: 4 }); } }] },
].map(E => ({ ...E, unten: U('ausgang', E.id) }));
export const A = id => AUSGAENGE.find(E => E.id === id);
const dist = (a, b) => Math.hypot(a.unten.at[0] - b.unten.at[0], a.unten.at[1] - b.unten.at[1]);
// dort sucht die Security, wenn einer bei E verschwunden ist: an E selbst und an den zwei nächsten
export const naechste = id => [...AUSGAENGE].sort((a, b) => dist(a, A(id)) - dist(b, A(id))).slice(0, 3).map(E => E.id);
export const lauert = (k, id) => { const s = P(k).suche; return !!s && s.bis > jetzt(k) && s.wo.includes(id); };

export function durch(k, E, von, flucht = !!k.jagd) {
  const p = P(k), ziel = von === 'unten' ? (typeof E.oben === 'function' ? E.oben(k) : E.oben) : E.unten, abgepasst = von === 'unten' && lauert(k, E.id);
  lerne(k, E.id);
  if (E.bleibtAuf && von === 'unten') lassAuf(k, E.id);
  if (flucht) { wirke({ jagd: false, sagt: von === 'oben' ? 'Über euch fällt etwas ins Schloss. Schritte, ein Funkgerät, dann nichts mehr.' : 'Deckel zu. Unten flucht jemand und sucht den Lichtschalter.' }, k); if (von === 'oben') p.suche = { bis: jetzt(k) + 25, wo: naechste(E.id) }; }
  wirke({ versetze: ziel, dauert: E.dauert || 1, ton: 'click', sammle: { [TAGE]: N(`e-${E.id}`) }, zaehle: N(von === 'oben' ? 'hinunter' : 'hinauf'), ...(von === 'oben' && { flag: { [N('drin')]: true } }) }, k);
  E.nach?.(k, von);
  if (abgepasst) { p.suche = null; wirke({ jagd: { von: 'security', n: 2, ruft: 'Da kommen sie raus!', grund: 'Am Tunnelausgang abgepasst' } }, k); }
}
const text = (k, E, von) => {
  const z = E.zu(k, von), wohin = von === 'unten' ? (kennt(k, E.id) ? `Hier geht es hinauf: ${E.ziel}.` : 'Hier geht es hinauf. Wohin, steht nicht da.') : 'Darunter geht es in den Versorgungstunnel.';
  return `${E[von === 'unten' ? 'name' : 'obenName']}. ${wohin}${z ? ` ${z} ${E.hilft}` : ''}${von === 'unten' && lauert(k, E.id) ? ' Über euch knackt ein Funkgerät.' : ''}${k.jagd ? ' Schnell!' : ''}`;
};
// für dach und tauchen: Wer durch deren Zugang kommt (Schacht auf dem Haupthaus, Stahltür in der Grotte), kommt durch denselben Ausgang herein wie an einer Stelle dieses Pakets:
// bekannt, im Album, Verfolger abgehängt (flucht: Die Jagd hat der Aufrufer schon beendet). Der Verschluss, der von unten versperrt war, bleibt danach offen.
// Der Rahmen zeigt je Handgriff höchstens drei Sätze: Was der Aufrufer selbst sagt, sagt er vor diesem Aufruf.
export function herein(k, id, flucht = !!k.jagd) { const E = A(id); if (!istAuf(k, id) && E.vonOben) sag(k, E.vonOben); lassAuf(k, id); durch(k, E, 'oben', flucht); }
function versuche(k, E, von, w) { const r = w.tut(k, von); if (r === 'durch' || (r !== false && !E.zu(k, von))) durch(k, E, von); }
const rede = (E, von) => [{ sagt: k => text(k, E, von), wahl: [
  { text: von === 'unten' ? 'Hinauf' : 'Hinunter', wenn: k => !E.zu(k, von), wirkung: k => durch(k, E, von) },
  ...E.wege.filter(w => !w.von || w.von === von).map(w => ({ text: w.text, wenn: k => !!E.zu(k, von) && (!w.wenn || w.wenn(k)), wirkung: k => versuche(k, E, von, w) })),
  ...(von === 'unten' ? [{ text: 'Horchen', wenn: { jagd: false }, sagt: k => (lauert(k, E.id) ? 'Zwei Stimmen. „Die kommen hier raus. Die kommen immer hier raus.“' : E.zu(k, von) ? 'Über euch ist Betrieb.' : 'Nichts. Die Luft ist rein.'), wirkung: { dauert: 1 } }] : []),
  { text: 'Lassen' }] }];

// feste Kennung aus der Absprache der drei Ebenen: Der Punkt im Tunnel zur Grotte heißt tunnel-grotte
export const untenId = id => (id === 'grotte' ? N('grotte') : N(`aus-${id}`));
export const punkte = [
  ...AUSGAENGE.map(E => ({ id: untenId(E.id), ...E.unten, name: E.name, zeichen: 'tuer', jagd: true, ohneMerk: true, rede: rede(E, 'unten') })),
  ...AUSGAENGE.filter(E => typeof E.oben !== 'function').map(E => ({ id: N(`ein-${E.id}`), ...E.oben, name: E.obenName, zeichen: 'tuer', klein: E.id !== 'personal', jagd: true, ohneMerk: true, wenn: k => E.id === 'personal' || kennt(k, E.id), rede: rede(E, 'oben') })),
  // die Grotte baut das Paket tauchen (Karte meer); solange es sie nicht gibt, ist der Spalt am Ostende des Strands
  { id: N('ein-grotte'), ...STRAND, name: A('grotte').obenName, zeichen: 'tuer', klein: true, jagd: true, ohneMerk: true, wenn: k => !ORTE['meer.grotte'] && kennt(k, 'grotte'), rede: rede(A('grotte'), 'oben') },
];
// für die Prüfung des Rahmens: Was die Funktionen oben vergeben, steht hier noch einmal als Daten
export const daten = { sammle: { [TAGE]: [...AUSGAENGE.map(E => N(`e-${E.id}`)), N('t-podest')] }, gib: { dosenbier: 1 } };
