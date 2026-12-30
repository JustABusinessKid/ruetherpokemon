// Park-Welt, Paket „shops“: Fotodruck an den großen Bahnen, der eine Stand je Ausgang. Auf dem Bildschirm hängt, was die Kameras der Bahn heute von euch gemerkt haben (bahnen/foto.js,
// dasselbe Bild wie im Mitfahr-Pass und in der App); wer nicht mitgefahren ist, setzt sich in den Pappwagen. Hier wird es Papier: 12 € auf den Zettel, für Fotomappe und Rahmen der Suite.
import { wirke, rufname, hhmm } from '../../ibiza/kern.js';
import { dienst, und } from '../kueche/bau.js';
import { schreibeAn } from '../kueche/zettel.js';
import { park, oeffnet, schluss } from '../simwelt.js';
import { bildVon, dasselbe, gText, maleFoto } from '../bahnen/foto.js';
import { BAHNEN } from '../bahnen/plan.js';
import { stand } from './stand.js';

const EURO = 12;
/** Stand: b Bahn, auch zweite Bahn am selben Stand (sie steht dann auch auf dem Pappwagen), stelle (Verkaufspunkt), figur (ort, was, i), schirm [x, y] = Mitte des Bildschirms in Feldern */
export const STAENDE = [
  { b: 'dive', karte: 'park-giesshalle', stelle: { ort: 'park-giesshalle.ausgang', platz: 'kasse', i: 0 }, figur: { ort: 'park-giesshalle.ausgang', was: 'foto', i: 0 }, wer: 'Fotografin Tilda', schirm: [32, 2.2], szene: 'Die Kamera steht genau da, wo es senkrecht wird.' },
  { b: 'mlc', karte: 'park-turbinenhalle', stelle: { ort: 'park-turbinenhalle.fotostand', platz: 'kasse', i: 0 }, figur: { ort: 'park-turbinenhalle.fotostand', was: 'foto', i: 0 }, wer: 'Fotograf Veit', schirm: [5, 14.6], szene: 'Ausgelöst im Tunnel, beim Abschuss. Dampf von links, Reue von rechts.' },
  { b: 'inka', karte: 'park-inka-station', stelle: { ort: 'park-inka-station.fotodruck', platz: 'verkauf', i: 0 }, figur: { ort: 'park-inka-station.fotodruck', was: 'foto', i: 0 }, wer: 'Fotografin Pilar', schirm: [25.6, 8.1], szene: 'Hinter euch der Tempel, vor euch die nächste Kurve.' },
  { b: 'familie', karte: 'park-familien-station', stelle: { ort: 'park-familien-station.ausstieg', platz: 'ausstieg', i: 3 }, figur: { ort: 'park-familien-station.ausstieg', platz: 'ausstieg', i: 4 }, wer: 'Fotografin Lore', schirm: [19.4, 3], szene: 'Vorn schreit das Kind vor Freude, hinten schreit der Vater.' },
  { b: 'wildwasser', auch: 'grabkammern', karte: 'park-pyramide', stelle: { ort: 'park-pyramide.fotodruck', platz: 'verkauf', i: 0 }, figur: { ort: 'park-pyramide.fotodruck', was: 'foto', i: 0 }, wer: 'Fotograf Samir', schirm: [44.4, 43.2], szene: 'Genau da, wo das Wasser schneller ist als die Frisur.', szeneAuch: 'Der im Hintergrund gehört nicht zu uns. Wir haben nachgezählt.' },
  { b: 'flug', karte: 'park-polarhalle', stelle: { ort: 'park-polarhalle.flug-ausgang', platz: 'verkauf', i: 0 }, figur: { ort: 'park-polarhalle.flug-ausgang', was: 'fotodruck', i: 0 }, wer: 'Fotografin Inga', schirm: [25.5, 5.7], szene: 'Achttausend Meter, sagt das Bild. Zwei Meter, sagt der Techniker.' },
  { b: 'nordlicht', karte: 'park-polarhalle', stelle: { ort: 'park-polarhalle.legende-ausgang', platz: 'verkauf', i: 0 }, figur: { ort: 'park-polarhalle.legende-ausgang', was: 'fotodruck', i: 0 }, wer: 'Fotograf Arvid', schirm: [42.4, 11.8], szene: 'Sehr dunkel, sehr romantisch. Einer isst im Boot.' },
  { b: 'eis', karte: 'park-polarhalle', stelle: { ort: 'park-polarhalle.eis-ausgang', platz: 'verkauf', i: 0 }, figur: { ort: 'park-polarhalle.eis-ausgang', was: 'fotodruck', i: 0 }, wer: 'Fotografin Yrsa', schirm: [22.4, 76.3], szene: 'Kurz vor der Eiswand. Alle bremsen, keiner hat eine Bremse.' },
  { b: 'grotte', karte: 'park-schmugglergrotte', stelle: { ort: 'park-schmugglergrotte.ausgang', platz: 'theke', i: 0 }, figur: { ort: 'park-schmugglergrotte.ausgang', was: 'fotostand', i: 0 }, wer: 'Fotograf Hauke', schirm: [29.6, 13.7], szene: 'Zwischen Schatz und Zoll. Ihr seht nach Zoll aus.' },
];
const MIENE = { christian: 'Christian schaut mitten in der Fahrt auf die Kurse', hildegard: 'Hildegard hält mit beiden Händen ihre Frisur fest', micha: 'Micha lacht, aber nur mit dem Mund', viktor: 'Viktor hat die Augen zu und sucht trotzdem etwas', ramona: 'Ramona winkt in die falsche Richtung', moshe: 'Moshe hält der Kamera eine Preisliste hin' };
/** Was heute an diesem Stand von euch hängt, das Neueste: { b: Bahn, bild } oder null */
export const aufDemBild = (k, s) => [s.b, s.auch].map(b => ({ b, bild: bildVon(k, b) })).filter(q => q.bild?.tag === k.l.tag).sort((x, y) => y.bild.min - x.bild.min)[0] || null;
export const frisch = { foto: null, ab: null }; // das eben gedruckte Bild, groß im Blick (../bild/shops.js); nur dieser Lauf
const pappe = (k, s) => ({ b: s.auch || s.b, bild: { wer: [...k.team].slice(0, 3), sitz: 0, wahl: 0, tag: k.l.tag, min: Math.floor(k.l.min), fotos: [{ nr: 0, tempo: 0, h: 0, g: 1 }], pappe: true } });
const drucke = (s, gestellt) => k => {
  const f = gestellt ? pappe(k, s) : aufDemBild(k, s), S = stand(k); if (!f) return; const neu = { b: f.b, bild: structuredClone(f.bild) }; S.fotos = [...S.fotos, neu].slice(-24); frisch.foto = neu; frisch.ab = null;
  schreibeAn(k, { name: `Fahrtfoto „${BAHNEN[f.b].name}“`, wo: 'Fotodruck', euro: EURO, zahl: 1, wer: [] }); wirke({ laune: gestellt ? 3 : 7, zaehle: 'shops-foto', effekt: { art: 'blitzt' }, tagebuch: `Fahrtfoto gekauft: ${BAHNEN[f.b].name}${gestellt ? ', im Pappwagen' : ''}.` }, k);
};
const kauf = (s, gestellt) => [{ gib: 'shops-mappe' }, drucke(s, gestellt)]; // die Mappe gibt es nur einmal (stapel 1)
const hatFoto = (k, s) => { const f = aufDemBild(k, s); return stand(k).fotos.some(q => q.b === f?.b && dasselbe(q.bild, f.bild)); }, hatPappe = (k, s) => stand(k).fotos.some(q => q.b === (s.auch || s.b) && q.bild.pappe && q.bild.tag === k.l.tag);
const beschreibe = w => und(w.map(x => MIENE[x] || `${rufname(x)} sieht aus wie im Pass`));
const ABZUG = s => ({ text: `Abzug kaufen, ${EURO} € auf den Zettel`, wenn: k => !!aufDemBild(k, s) && !hatFoto(k, s), wirkung: kauf(s, false), sagt: 'Der Drucker summt, das Papier ist noch warm. Es kommt in die Fotomappe, und in der Suite hängen noch leere Rahmen.' });
// Das Bild groß im Blatt. Die Wahl der Kamera gilt überall: Schirm, Mitfahr-Pass, App
const zeige = s => ({ wirkung: k => wirke({ tun: { rede: gross(k, s) } }, k) });
function gross(k, s) {
  const { b, bild } = aufDemBild(k, s), a = bild.fotos[bild.wahl];
  return { id: `shops-schirm-${s.b}`, name: BAHNEN[b].name, ohneMerk: true, breit: true, male: cv => maleFoto(cv, b, bild), rede: [{ sagt: `${a.tempo} km/h, ${gText(a.g)}, und keiner guckt in die Kamera. Umsonst klebt es im Mitfahr-Pass, auf Papier kostet es.`, wahl: [
    { text: 'Das Bild der anderen Kamera nehmen', wenn: bild.fotos.length > 1 ? null : () => false, wirkung: () => { bild.wahl = 1 - bild.wahl; }, sagt: 'Schlimmer. Also besser.', tun: zeige(s) },
    ABZUG(s), { text: 'Mitfahr-Pass aufschlagen', tun: { album: 'bahnen-pass' } }, { text: 'Später' }] }] };
}
const ZEITEN = [['09:00', '20:00']];
/** Die Stände laufen, solange der Park auf hat, auch wenn die Bahn gerade steht */
export const auf = k => k.l.min % 1440 >= oeffnet(k.s) && k.l.min % 1440 < schluss(k.s) && !park(k)?.lies('gaeste')?.raeumung;
function standVon(s) {
  const rede = [
    { wenn: k => !auf(k), sagt: k => `Die Bildschirme sind schwarz. Fotodruck gibt es, solange der Park auf hat: ${hhmm(oeffnet(k.s))} bis ${hhmm(schluss(k.s))} Uhr.` },
    { wenn: k => !!aufDemBild(k, s), sagt: k => { const { b, bild } = aufDemBild(k, s); return `Da seid ihr. ${b === s.b ? s.szene : s.szeneAuch} ${beschreibe(bild.wer)}.`; }, wahl: [
      { text: 'Groß ansehen', tun: zeige(s) }, ABZUG(s),
      { text: 'Kann man das löschen?', sagt: 'Nein. Es hängt den ganzen Tag hier oben. Alle haben es schon gesehen, die im Wartebereich zweimal.' }, { text: 'Weiter' }] },
    { sagt: `Auf den Bildern seid ihr nicht. Fahrt heute eine Runde mit ${s.auch ? `„${BAHNEN[s.b].name}“ oder „${BAHNEN[s.auch].name}“` : `„${BAHNEN[s.b].name}“`}, dann hängt ihr hier oben. Oder ihr setzt euch in den Pappwagen da drüben.`, wahl: [
      { text: `Im Pappwagen knipsen, ${EURO} € auf den Zettel`, wenn: k => !hatPappe(k, s), wirkung: kauf(s, true), sagt: 'Alle reißen die Arme hoch und schreien. Der Wagen ist aus Pappe und steht. Auf dem Bild sieht man es nur, wenn man es weiß.' },
      { text: 'Wer sind die da oben?', sagt: 'Reihe zwei hat die Augen zu, Reihe drei hat Reihe zwei zu. Gekauft haben sie es trotzdem.' }, { text: 'Weiter' }] }];
  return { punkt: { id: `shops-foto-${s.b}`, name: 'Fotodruck', zeichen: 'kamera', art: 'kaufen', ...s.stelle, ohneMerk: true, rede },
    figur: { id: `shops-foto-${s.b}-wer`, name: s.wer, look: { hemd: '#3FC1B0', hose: '#28282F', haar: ['#1E1A18', '#7A4A2E', '#C98A3C'][s.b.length % 3], kurz: false, brille: s.b.length % 2 > 0 }, tags: ['personal', 'verkauf'], versatz: 0, zeigName: true,
      tag: dienst({ zeiten: ZEITEN }, { ...s.figur, tut: 'druckt Fotos', als: { hand: 'kamera', handFarbe: '#5A82A0' } }), nah: [{ r: 3, wenn: k => !!aufDemBild(k, s), sagt: 'Euch kenne ich. Von oben. Schaut mal auf den Schirm.' }], rede } };
}
const gebaut = STAENDE.map(standVon);
export const punkte = gebaut.map(x => x.punkt), figuren = gebaut.map(x => x.figur);
export const fotoText = f => `${BAHNEN[f.b].name}${f.bild.pappe ? ', im Pappwagen' : ''}: ${beschreibe(f.bild.wer)}`;
