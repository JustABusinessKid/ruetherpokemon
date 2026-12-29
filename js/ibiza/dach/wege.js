// Ibiza-Welt, Paket „dach“: alles, was hinauf, hinunter und hinüber führt. Leitern und Feuertreppen am Boden, Dachhäuser mit Treppe, die Balkone des Pakets fahrt,
// Sprünge, das Stahlseil, die Regenrinne, der Sprung in den Pool, die Seilrutsche der Animation, Lüftungshauben und Oberlichter (hinein in die Räume) und der Schacht
// in den Tunnel. Auf der Flucht ist jeder Auf- und Abgang antippbar; Verfolger klettern nicht, sie warten unten an der Stelle, an der man hochkam.
import { wirke, gilt, hat, offen } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { neben } from '../entdecken/hilfen.js';
import { FLUEGEL, vomDach, aussicht } from '../fahrt/klettern.js';
import { PLAN, D, UEBER, mein, mitViktor, faellt, chance, wort, sturm, nacht, dachBei } from './hilfe.js';
import { herein } from '../tunnel/ausgaenge.js';

export const SCHLUESSEL = D('schluessel'), GENERAL = 'entdecken-f-generalschluessel';
const mitSchluessel = k => hat(k.s, SCHLUESSEL) > 0 || hat(k.s, GENERAL) > 0;
const dachName = b => PLAN.daecher[b]?.name || 'Dach', hin = at => ({ karte: 'dach', at, fest: true });
const entkommen = k => { if (!k.jagd) return false; wirke({ jagd: false, sammle: { [UEBER]: D('u-flucht') } }, k); return true; };
const WIND = 'Bei dem Wind nicht. Der Wind ist stärker als die Idee.';
// Eine Option, die gerade nicht geht, bleibt wählbar und sagt, warum (der Grund hängt davon ab, wer dabei ist und wie das Wetter ist)
const geht = (grund, text) => k => (grund(k) ? `${typeof text === 'function' ? text(k).split(':')[0] : text} (geht gerade nicht)` : typeof text === 'function' ? text(k) : text);
const oder = (grund, fn) => k => { const g = grund(k); if (g) wirke({ sagt: g }, k); else fn(k); };

// ---------- Leitern und Feuertreppen: unten und oben je ein Punkt ----------
const WAS = { leiter: ['Steigleiter', 'Eine Steigleiter aus Stahl, gelb gestrichen, mit Rückenkorb.'], feuertreppe: ['Feuertreppe', 'Eine Feuertreppe außen am Haus. Unten hängt eine Kette mit Schild: „Nur im Brandfall“.'] };
const wartet = (k, id) => { const s = mein(k).sucht; return !!s && s.id === id && s.tag === k.l.tag && k.l.min < s.bis; };
function hinauf(k, id, A) {
  const flucht = entkommen(k);
  if (flucht) mein(k).sucht = { id, tag: k.l.tag, bis: Math.floor(k.l.min) + 25 };
  else wirke({ tat: { was: 'Aufs Dach gestiegen', schwere: 5, r: 7 } }, k);
  wirke({ versetze: hin(A.dach), dauert: A.hoch > 2 ? 3 : 1, zaehle: D('hinauf'), sagt: flucht ? 'Oben. Unten bleibt die Security stehen und schaut hoch. Sie klettert nicht. Sie wartet.' : `Oben: ${dachName(A.bereich)}.${mitViktor(k) ? ' Viktor kommt als Letzter. Die Sprossen erholen sich.' : ''}` }, k);
}
function hinunter(k, id, A, trotz = false) {
  wirke({ versetze: { karte: 'out', at: A.boden }, dauert: A.hoch > 2 ? 3 : 1, zaehle: D('hinunter') }, k);
  if (trotz) { mein(k).sucht = null; wirke({ jagd: { von: 'security', n: 1, ruft: 'Da ist er ja!', grund: 'Vom Dach gestiegen' } }, k); }
}
const auf = Object.entries(PLAN.auf).flatMap(([id, A]) => {
  const [was, text] = WAS[A.art], zu = id === 'leiter-haupthaus';
  return [
    { id: D(`hoch-${id}`), karte: 'out', at: A.boden, name: `${was} aufs Dach`, zeichen: 'hand', jagd: true, ohneMerk: true, rede: [{ sagt: k => `${text} Oben: ${dachName(A.bereich)}. Betreten verboten. Wer dabei gesehen wird, steht in der Akte.${zu && !mitSchluessel(k) ? ' Vor den Sprossen hängt ein Gitter mit Vorhängeschloss.' : ''}`, wahl: [
      { text: 'Hinauf', wenn: k => !zu || mitSchluessel(k), zeige: 'immer', sperre: 'Abgeschlossen. Den Schlüssel hat Manolo, der Haustechniker: Er sitzt oben. Die Feuertreppe am Flügel 2000 hat kein Schloss.', wirkung: k => hinauf(k, id, A) },
      { text: 'Was ist da oben?', sagt: 'Kies, Klimageräte, Antennen, Wäsche. Man kommt über Stege von Haus zu Haus, sieht alles von oben und wird von unten nur am Rand gesehen. Mittags ist das Blech heiß, bei Regen sind die Ziegel glatt.' }, { text: 'Unten bleiben' }] }] },
    { id: D(`runter-${id}`), karte: 'dach', at: A.dach, name: `${was} hinunter`, zeichen: 'hand', jagd: true, ohneMerk: true, rede: [
      { wenn: k => wartet(k, id), sagt: 'Unten steht einer von der Security und schaut hoch. Er hat Zeit. Er hat sogar einen Stuhl.', wahl: [{ text: 'Trotzdem hinunter', wirkung: k => hinunter(k, id, A, true) }, { text: 'Einen anderen Abgang suchen' }] },
      { sagt: `${was} nach unten, ${A.hoch} Stockwerk${A.hoch > 1 ? 'e' : ''}. Unten ist niemand, der wartet.`, wahl: [{ text: 'Hinunter', wirkung: k => hinunter(k, id, A) }, { text: 'Oben bleiben' }] }] },
  ];
});

// ---------- Stege: begehbar, hier steht nur, was es ist ----------
const STEG = { rohr: 'Die Rohrbrücke: ein Gitterrost über den Leitungen, links Zuluft, rechts Wasser. Sie klingt bei jedem Schritt.', planke: 'Zwei Gerüstbohlen, vier Nägel. Jemand geht hier jeden Tag hinüber. Vermutlich Manolo.', steg: 'Ein Kabelsteg mit gelben Holmen. Die Kabel darunter summen.' };
const stege = Object.entries(PLAN.stege).map(([id, s]) => ({ id: D(`steg-${id}`), karte: 'dach', at: s.von, name: s.art === 'planke' ? 'Planke' : s.art === 'rohr' ? 'Rohrbrücke' : 'Kabelsteg', zeichen: 'frage', klein: true, ohneMerk: true,
  rede: [{ sagt: k => `${STEG[s.art]} Drüben: ${dachName(dachBei(...s.nach))}.${sturm(k) ? ' Bei dem Wind schwankt alles. Wer jetzt hinübergeht, rutscht ab.' : ''}`, wirkung: { sammle: { [UEBER]: D('u-steg') } } }] }));

// ---------- Sprünge, Seil, Regenrinne: von Stelle zu Stelle, mit Würfel ----------
const VIKTOR = 'Viktor springt nicht. Er hat es angekündigt, begründet und abgeheftet.';
const UEBERGANG = [
  { id: 'seil', a: 'seil-lobby', b: 'seil-kongress', weite: 2, name: 'Stahlseil der Lichterkette', text: 'Ein Stahlseil, daran die Lichterkette der Vorfahrt. Sieben Felder Luft bis zum anderen Dach.', tun: 'Hinüberhangeln', gut: 'Drüben. Die Hände riechen nach Stahl und Glühbirne.', viktor: 'Viktor hängt sich nicht an eine Lichterkette. Er hat sie gesehen.' },
  { id: 'gasse', a: 'sprung-dona', b: 'sprung-schuppen', weite: 0, name: 'Sprung über die Gasse', text: 'Zwei Felder Gasse. Unten stehen die Tonnen der Küche, Deckel offen.', tun: 'Springen', gut: 'Drüben. Das Blech sagt „Dong“.', viktor: VIKTOR },
  { id: 'hof', a: 'sprung-hof-west', b: 'sprung-hof-ost', weite: 0, name: 'Sprung über den Lichtschacht', text: 'Ein Lichtschacht, zwei Felder breit, vier Stockwerke tief. Unten stehen Liegen, sehr klein.', tun: 'Springen', gut: 'Drüben. Unten klatscht jemand. Einmal.', viktor: VIKTOR },
  { id: 'rinne', a: 'rinne-5000', b: 'rinne-portofino', weite: 1, name: 'Regenrinne', text: 'Die Regenrinne zwischen Flügel 5000 und dem Flachdach vom Portofino. Zwei Schellen fehlen, die dritte überlegt noch.', tun: 'An der Rinne entlang', gut: 'Angekommen. Die Rinne hat jetzt einen Knick, der zu dir passt.', viktor: 'Viktor und die Regenrinne haben sich angesehen. Die Rinne hat zuerst weggeschaut.' },
];
const uebergaenge = UEBERGANG.flatMap(U => [[U.a, U.b], [U.b, U.a]].filter(([a, b]) => PLAN.stellen[a] && PLAN.stellen[b]).map(([a, b]) => ({ id: D(`ueber-${a}`), karte: 'dach', at: PLAN.stellen[a], name: U.name, zeichen: 'hand', jagd: true, ohneMerk: true, rede: [
  { sagt: k => `${U.text} Drüben: ${dachName(dachBei(...PLAN.stellen[b]))}.${nacht(k) ? ' Im Dunkeln sieht man die andere Seite kaum.' : ''}`, wahl: [
    { text: geht(k => (mitViktor(k) ? U.viktor : sturm(k) ? WIND : ''), k => `${U.tun}: ${wort(chance(k, U.weite))}`), wirkung: [{ wenn: k => !mitViktor(k) && !sturm(k), wirkung: { sammle: { [UEBER]: D('u-sprung') } } },
      { wirkung: oder(k => (mitViktor(k) ? U.viktor : sturm(k) ? WIND : ''), k => { if (k.rng() < chance(k, U.weite)) wirke({ versetze: hin(PLAN.stellen[b]), laune: 3, zaehle: D('gesprungen'), dauert: 1, sagt: U.gut }, k); else faellt(k, dachBei(...PLAN.stellen[a]), 'Fast. '); }) }] },
    { text: 'Lieber außen herum' }] }] })));

// ---------- Balkone (Paket fahrt): vom Dach hinunter auf den obersten Balkon; hinauf geht es dort am Balkon ----------
const balkone = FLUEGEL.filter(f => PLAN.balkon[f.nr]).map(f => ({ id: D(`balkon-${f.nr}`), karte: 'dach', at: PLAN.balkon[f.nr], name: `Brüstung über den Balkonen ${f.nr}`, zeichen: 'hand', klein: true, jagd: true, ohneMerk: true, rede: [
  { sagt: `Unter der Brüstung liegen die Balkone vom Flügel ${f.nr}. Ein Fallrohr führt hinunter. Auf ${f.wohnt} wohnt jemand: ${f.name}.`, wahl: [
    { text: k => `Hinunter auf den Balkon: ${wort(aussicht(k, 1))}`, wirkung: k => vomDach(k, f.nr) }, { text: 'Oben bleiben' }] }] }));

// ---------- Dachhäuser mit Treppe ----------
const lobbyTuer = neben('dach-lobby', 'aussicht', 0);
const haus = PLAN.fest['dachhaus-lobby'] ? [
  { id: D('haus-lobby'), karte: 'dach', at: PLAN.fest['dachhaus-lobby'].at, name: 'Dachhaus · Treppe zur Lobby', zeichen: 'tuer', jagd: true, ohneMerk: true, rede: [{ sagt: 'Die Stahltür vom Dachhaus. Jemand hat einen Kieselstein in den Rahmen gelegt. Dahinter: das Kiesdach über der Lobby, die Treppe und der Personalgang.', wahl: [
    { text: 'Hinein, zum Kiesdach der Lobby', wirkung: k => { entkommen(k); wirke({ versetze: { karte: lobbyTuer.karte, at: lobbyTuer.at, fest: true }, dauert: 1 }, k); } }, { text: 'Draußen bleiben' }] }] },
  { id: D('bruestung'), ...lobbyTuer, name: 'Über die Brüstung', zeichen: 'hand', jagd: true, ohneMerk: true, rede: [{ sagt: 'Hinter der Brüstung geht das Dach weiter: das ganze Haupthaus, eine Rohrbrücke zum Flügel 2000 und alles, was niemand sehen soll. Rafa schaut gerade woanders hin.', wahl: [
    { text: 'Hinüber auf die Dächer', wirkung: k => { const f = entkommen(k); wirke({ versetze: hin(PLAN.fest['dachhaus-lobby'].at), dauert: 1, zaehle: D('hinauf'), sagt: f ? 'Drüben. Hinter euch bleibt jemand an der Brüstung stehen. Wegen der Versicherung.' : 'Über die Brüstung. Ab hier gehört das Dach euch und Manolo.' }, k); } }, { text: 'Hier bleiben' }] }] }] : [];
const TREPPE = [['3000', 'wing-3000'], ['4000', 'wing-4000'], ['7000', 'wing-7000'], ['8000', 'wing-8000']].filter(([n, raum]) => PLAN.fest[`dachhaus-${n}`] && ORTE[`${raum}.halle`]).map(([n, raum]) => ({ n, raum, at: PLAN.fest[`dachhaus-${n}`].at, innen: neben(`${raum}.halle`) }));
const keil = (k, n) => mein(k).keil[n] === k.l.tag;
const treppen = TREPPE.flatMap(({ n, raum, at, innen }) => [
  { id: D(`treppe-${n}`), ...innen, name: 'Tür zum Dach', zeichen: 'tuer', klein: true, jagd: true, ohneMerk: true, rede: [{ sagt: k => `Eine Stahltür am Ende des Treppenhauses: „Dach. Zutritt nur für Technik“. ${gilt({ zeit: ['10:00', '11:30'] }, k) ? 'Sie steht offen. Manolo lüftet.' : 'Sie ist zu.'}`, wahl: [
    { text: 'Hinauf aufs Dach', wenn: k => mitSchluessel(k) || gilt({ zeit: ['10:00', '11:30'] }, k) || keil(k, n), zeige: 'immer', sperre: 'Abgeschlossen. Zwischen zehn und halb zwölf lüftet Manolo, dann steht sie offen. Oder man hat seinen Schlüssel.',
      wirkung: k => { entkommen(k); mein(k).keil[n] = k.l.tag; wirke({ versetze: hin(at), dauert: 2, zaehle: D('hinauf'), sagt: 'Oben. Du klemmst einen Kronkorken in die Tür: Von außen hat sie nur einen Knauf.' }, k); } }, { text: 'Unten bleiben' }] }] },
  { id: D(`haus-${n}`), karte: 'dach', at, name: `Dachhaus · Treppenhaus ${n}`, zeichen: 'tuer', jagd: true, ohneMerk: true, rede: [{ sagt: k => `Das Dachhaus über dem Flügel ${n}. Eine Stahltür, außen nur ein Knauf.${keil(k, n) ? ' Dein Kronkorken klemmt noch im Rahmen.' : ''}`, wahl: [
    { text: 'Hinein und die Treppe hinunter', wenn: k => mitSchluessel(k) || keil(k, n), zeige: 'immer', sperre: 'Zu. Von außen geht sie nur mit Schlüssel auf, oder wenn man vorher von innen etwas in die Tür geklemmt hat.',
      wirkung: k => { entkommen(k); wirke({ versetze: { karte: innen.karte, at: innen.at, fest: true }, dauert: 2, sagt: `Im Treppenhaus vom Flügel ${n}. Es riecht nach Putzmittel und Sonnencreme.` }, k); } }, { text: 'Draußen bleiben' }] }] }]);

// ---------- Hinein in die Räume: Lüftungshauben und Oberlichter ----------
const ortName = id => ORTE[id]?.name || id; // mit dem Haus davor („Fitnessraum · Kraft“): „Darunter liegt: Kraft“ sagt keinem, wo er landet
// Die Kletterzeit läuft erst nach der Ankunft im Zeitraffer ab. In einem geschlossenen Haus verbrauchte sie die drei Minuten, die der Ladenschluss (weltlauf/schluss.js)
// einem lässt: Man stand nach dem Einbruch sofort wieder vor der Tür. Dort kostet der Einstieg deshalb keine Zeit
const kriecht = (k, raum, min) => (offen(raum, k) ? { dauert: min } : {});
const einbruch = (k, raum, was) => { if (!offen(raum, k)) wirke({ tat: { was, schwere: 15, r: 6 } }, k); };
const zuDick = k => (mitViktor(k) ? 'Viktor passt nicht in die Haube. Die Haube ist erleichtert.' : gilt({ zustand: 'pappsatt' }, k) ? 'So satt passt keiner durch die Klappe. Erst verdauen.' : '');
const HAUBE = [['haube-lobby', 'lobby-palace.rueckwand', 'lobby-palace', 'Rollkoffer und Parfüm'], ['haube-kongress', 'kongress.foyer', 'kongress', 'Kaffee und Teppich'], ['haube-zentropia', 'spa.ostflur', 'spa', 'Eukalyptus'], ['haube-gym', 'gym.kraft', 'gym', 'Eisen und Gummimatte'], ['haube-wi', 'sa-prunera', 'sa-prunera', 'Knoblauch und Spülmaschine']]
  .filter(([f, ort]) => PLAN.fest[f] && ORTE[ort]).map(([f, ort, raum, riecht]) => ({ f, ort, raum, riecht, ziel: neben(ort) }));
const hauben = HAUBE.map(({ f, ort, raum, riecht, ziel }) => ({ id: D(f), karte: 'dach', at: PLAN.fest[f].at, name: 'Lüftungshaube', zeichen: 'hand', jagd: true, ohneMerk: true, rede: [{ sagt: `Eine Lüftungshaube, die Klappe steht offen. Von unten kommt warme Luft: ${riecht}. Darunter liegt: ${ortName(ort)}.`, wahl: [
  { text: geht(zuDick, 'Hineinsteigen'), wirkung: oder(zuDick, k => { entkommen(k); einbruch(k, raum, 'Durch die Lüftung eingestiegen'); wirke({ versetze: { karte: ziel.karte, at: ziel.at, fest: true }, zustand: { 'fahrt-staubig': 240 }, ...kriecht(k, raum, 6), zaehle: D('eingestiegen'), sagt: `Zwei Biegungen, ein Gitter, ein Plumps: ${ortName(ort)}. Grau vom Scheitel bis zur Sohle.`, tagebuch: `Durch die Lüftung vom Dach in ${ortName(ort)}.` }, k); }) },
  { text: 'Nur horchen', sagt: k => (k.zaehle(raum) > 0 ? `Stimmen. Unten sind ungefähr ${k.zaehle(raum)} Leute.` : 'Still. Unten ist gerade keiner.') }, { text: 'Zumachen' }] }] }));
const LICHT = [['oberlicht-lasal', 'la-sal.buffet', 'la-sal', 'das Buffet vom La Sal. Von oben sieht man, wer sich zweimal anstellt'], ['oberlicht-xtra', 'xtra-time.tische', 'xtra-time', 'das Xtra Time. Auf dem Bildschirm läuft etwas mit Ball'],
  ['oberlicht-kongress', 'kongress.es-vedra', 'kongress', 'der große Saal. Stuhlreihen, ein Rednerpult, eine vergessene Jacke'], ['oberlicht-palazzo', 'dona-palazzo.il-palazzo-saal', 'dona-palazzo', 'der Saal vom Il Palazzo. Weiße Tischdecken, jede gebügelt'], ['oberlicht-prunera', 'sa-prunera', 'sa-prunera', 'das Sa Prunera. Die Kochinsel dampft']]
  .filter(([f, ort]) => PLAN.fest[f] && ORTE[ort]).map(([f, ort, raum, sieht]) => ({ f, ort, raum, sieht, ziel: neben(ort) }));
const lichter = LICHT.map(({ f, ort, raum, sieht, ziel }) => ({ id: D(f), karte: 'dach', at: PLAN.fest[f].at, name: 'Oberlicht', zeichen: 'lupe', jagd: true, ohneMerk: true, rede: [{ sagt: k => `Ein Oberlicht. Darunter: ${sieht}. ${k.zaehle(raum) > 0 ? `Gerade sind ungefähr ${k.zaehle(raum)} Leute im Raum.` : 'Gerade ist niemand im Raum.'}${offen(raum, k) ? '' : ' Unten ist abgeschlossen.'}`,
  wirkung: { zustand: { [D('ueberblick')]: 60 } }, wahl: [
    { text: k => `Das Fenster aufstemmen und hinunter: ${wort(chance(k, 1))}`, wenn: k => !mitViktor(k), zeige: 'immer', sperre: 'Viktor und ein Oberlicht: Das Oberlicht ist dagegen. Für ihn gibt es die Dachhäuser mit Treppe.', wirkung: k => {
      const leise = k.rng() < chance(k, 1), voll = k.zaehle(raum) > 0; entkommen(k);
      if (!offen(raum, k) || !leise) wirke({ tat: { was: 'Durchs Oberlicht eingestiegen', schwere: offen(raum, k) ? 8 : 20, r: 8, ...(voll && !leise && { zeuge: true }) } }, k);
      wirke({ versetze: { karte: ziel.karte, at: ziel.at, fest: true }, ...kriecht(k, raum, 3), zaehle: D('eingestiegen'), ...(leise ? { laune: 4 } : { laune: -1, erholung: -3, ton: 'glas' }), sagt: leise ? `Am Fensterheber hinunter, auf einen Tisch, auf den Boden: ${ortName(ort)}. Keiner hat hochgesehen.` : `Der Fensterheber gibt nach. Landung mit Geräusch: ${ortName(ort)}.${voll ? ' Alle schauen her.' : ''}`, tagebuch: `Durchs Oberlicht in ${ortName(ort)} eingestiegen.` }, k); } },
    { text: 'Nur schauen' }] }] }));

// ---------- Der Schacht am Haupthaus: hinunter in den Versorgungstunnel (Paket tunnel); solange es den nicht gibt, in den Personalgang ----------
// Wer von oben durch den Gitterdeckel steigt, lässt ihn offen und weiß, wohin die Leiter führt: Unten am Ausgang „lobby“ des Tunnels klemmt dann nichts mehr
const tunnelZiel = () => (ORTE['tunnel.schacht-lobby'] ? { ort: 'tunnel.schacht-lobby' } : { ort: 'personal.gang' });
const schacht = PLAN.fest.schacht ? [{ id: D('schacht'), karte: 'dach', at: PLAN.fest.schacht.at, name: 'Schacht', zeichen: 'hand', jagd: true, ohneMerk: true, rede: [{ sagt: 'Ein Betonkragen mit Gitterdeckel, halb offen. Steigeisen führen ins Dunkle, durchs ganze Haus bis unter den Keller. Es riecht nach Chlor und kaltem Kaffee.', wahl: [
  { text: 'Hinuntersteigen', wirkung: [{ wirkung: { sammle: { [UEBER]: D('u-schacht') } } }, { wirkung: k => { const flucht = entkommen(k), unten = !!ORTE['tunnel.schacht-lobby']; wirke({ ...(!unten && { versetze: tunnelZiel(), dauert: 5 }), zaehle: D('schacht'), sagt: ORTE['tunnel.schacht-lobby'] ? 'Vierzig Steigeisen. Unten ist es kühl, und es brummt: der Versorgungstunnel.' : 'Vierzig Steigeisen. Unten ist der Personalgang. Der Schacht geht noch tiefer, aber da ist ein Gitter.', tagebuch: 'Vom Dach durch den Schacht nach ganz unten gestiegen.' }, k); if (unten) herein(k, 'lobby', flucht); /* Paket tunnel: Ausgang „lobby“ ist damit bekannt, offen und im Album; es versetzt selbst */ } }] },
  { text: k => (mitViktor(k) ? 'Viktor fragt, ob es einen Aufzug gibt' : 'Hineinrufen'), sagt: k => (mitViktor(k) ? 'Es gibt keinen. Aber der Schacht ist breit genug. Viktor nickt, als hätte er das geprüft.' : 'Es antwortet jemand. Sehr weit unten. Mit deiner Stimme.') }, { text: 'Deckel zu' }] }] }] : [];

// ---------- Sprung in den Pool, Seilrutsche ----------
const beckenLeer = k => gilt({ eins: [{ ereignis: 'fahrt-wagen-palace' }, { ereignis: 'weltlauf-poolsperrung' }] }, k);
const nichtInsBecken = k => (mitViktor(k) ? 'Viktor springt nicht. Der Pool hat darum gebeten.' : beckenLeer(k) ? 'Das Becken ist gesperrt. Heute nicht.' : sturm(k) ? WIND : '');
const NOTE = { hildegard: 'Hildegard taucht auf: „Kalt.“ Vom Beckenrand: fünf Komma null, für Haltung.', christian: 'Christian taucht auf und sucht seine Brille. Vom Beckenrand: sieben Komma fünf.', micha: 'Micha macht eine Schraube, die keiner bestellt hat. Vom Beckenrand: neun Komma null.', ramona: 'Ramona hält sich die Nase zu. Vom Beckenrand: acht Komma null, für Stil.' };
const pool = PLAN.stellen.poolsprung && PLAN.pool ? [
  { id: D('poolsprung'), karte: 'dach', at: PLAN.stellen.poolsprung, name: 'Die Kante über dem Pool', zeichen: 'tropfen', jagd: true, ohneMerk: true, rede: [{ sagt: k => `Die Kante über dem Pool Palace. Vier Stockwerke, unten ist es blau. Jemand hat mit Kreide einen Strich gezogen und „Anlauf“ danebengeschrieben.${beckenLeer(k) ? ' Heute ist das Becken gesperrt.' : ''}`, wahl: [
    { text: geht(nichtInsBecken, 'Springen'),
      wirkung: [{ wenn: k => !nichtInsBecken(k), wirkung: { sammle: { [UEBER]: D('u-poolsprung') }, zustand: { [D('gesehen')]: 30 }, nass: 100, laune: 8, erholung: -3, ruf: { englaender: 3, personal: -2 }, zaehle: D('poolsprung'), ton: 'wave', tagebuch: 'Vom Dach in den Pool gesprungen. Der Pool hat überlebt.' } },
        { wirkung: oder(nichtInsBecken, k => { const flucht = entkommen(k), tag = !nacht(k); wirke({ versetze: { karte: 'out', at: PLAN.pool }, sagt: `${NOTE[(k.fuer?.length ? k.fuer : k.team)[0]] || 'Platsch. Vom Beckenrand: acht Komma fünf.'}${flucht ? ' Die Security steht am Rand. Ins Wasser geht sie nicht.' : ''}`, tun: { wirkung: { effekt: [{ art: 'spritzt', gruppe: true, n: 60, r: 4 }, { art: 'jubelt', gruppe: true, r: 8 }] } } }, k);
          if (!flucht) wirke({ tat: { was: 'Vom Dach in den Pool gesprungen', schwere: 12, r: 12, ...(tag && { zeuge: true }) } }, k); }) }] },
    { text: 'Hinunterschauen', sagt: k => `Unten liegen ungefähr ${k.zaehle('pool-palace')} Leute am Becken. Von hier sind sie so groß wie ihre Handtücher.` }, { text: 'Zurücktreten' }] }] },
  { id: D('schild'), karte: 'out', at: PLAN.pool, name: 'Neues Schild', zeichen: 'frage', klein: true, wenn: { zaehler: { [D('poolsprung')]: 1 } }, ohneMerk: true, rede: [{ sagt: 'Ein neues Schild am Beckenrand: „Springen vom Dach verboten.“ Darunter, kleiner und von Hand: „Auch nicht mit Anlauf.“', wahl: [{ text: 'Das gilt uns', sagt: 'Die Engländer nicken dir zu. Einer hält eine Neun hoch.', wirkung: { laune: 3, einmal: D('schild') } }] }] }] : [];
const nichtAnsSeil = k => (mitViktor(k) ? 'Das Seil ist bis 120 Kilo geprüft. Viktor verzichtet. Das Seil auch.' : sturm(k) ? WIND : '');
const seil = PLAN.fest.seilturm && PLAN.seil ? [{ id: D('seilrutsche'), karte: 'dach', at: PLAN.fest.seilturm.at, name: 'Seilrutsche der Animation', zeichen: 'hand', jagd: true, ohneMerk: true, rede: [{ sagt: 'Ein Holzpodest, ein Mast, ein Stahlseil hinunter zur Bühne von The Stage. Am Haken hängt ein Gurt. Auf dem Schild: „Nur mit Animateur“.', wahl: [
  { text: geht(nichtAnsSeil, 'Einhängen und los'),
    wirkung: [{ wenn: k => !nichtAnsSeil(k), wirkung: { sammle: { [UEBER]: D('u-seilrutsche') }, laune: 10, zaehle: D('seilrutsche'), tagebuch: 'Mit der Seilrutsche vom Dach zur Bühne. Ohne Animateur.' } },
      { wirkung: oder(nichtAnsSeil, k => { const flucht = entkommen(k), show = gilt({ ereignis: 'strand-show' }, k); wirke({ versetze: { karte: 'out', at: PLAN.seil }, dauert: 1, sagt: show ? 'Landung mitten in der Vorstellung. Applaus: Sie halten es für eine Nummer.' : flucht ? 'Sssssst. Unten an der Bühne. Oben am Podest steht jemand und sucht den zweiten Gurt. Es gibt keinen.' : 'Sssssst. Unten an der Bühne, Haare nach hinten.', ...(show && { ruf: { gaeste: 2 } }), tun: { wirkung: { effekt: { art: 'jubelt', gruppe: true, r: 7 } } } }, k);
        if (!flucht && !show && !gilt({ traegt: { tag: 'rolle-animateur' } }, k)) wirke({ tat: { was: 'Die Seilrutsche der Animation benutzt', schwere: 8, r: 8 } }, k); }) }] },
  { text: 'Wem gehört das?', sagt: 'Dem Animationsteam. Donnerstags fliegt damit der Pirat in die Show. Die übrige Woche hängt der Gurt hier und wartet.' }, { text: 'Lieber nicht' }] }] }] : [];

export const punkte = [...auf, ...stege, ...uebergaenge, ...balkone, ...haus, ...treppen, ...hauben, ...lichter, ...schacht, ...pool, ...seil];
export const daten = { sammle: { [UEBER]: [D('u-flucht')] } }; // für die Prüfung des Rahmens: was entkommen() vergibt, steht hier noch einmal als Daten
export const zustaende = { [D('ueberblick')]: { name: 'Überblick', art: 'gut', blick: 0.8, erklaert: 'Von oben gesehen, wo wer steht. Wer das weiß, läuft den Wachen seltener in die Arme.', sprueche: { alle: ['Von oben sieht alles machbar aus.'], christian: ['Ich habe jetzt einen Lageplan im Kopf. Maßstab eins zu ungefähr.'] } } };
