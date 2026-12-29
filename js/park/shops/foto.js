// Park-Welt, Paket „shops“: Fotodruck an den großen Bahnen. Wer heute mitgefahren ist (Aktivität „<bahn>-fahrt“ oder Zähler „<bahn>“ des Pakets bahnen), hängt auf dem
// Bildschirm über dem Stand; wer nicht, setzt sich in den Pappwagen. Das Bild selbst malt ../bild/shops.js aus den echten Gesichtern und der Kulisse foto-<bahn>.png.
import { wirke, rufname } from '../../ibiza/kern.js';
import { dienst, und } from '../kueche/bau.js';
import { schreibeAn } from '../kueche/zettel.js';
import { park } from '../simwelt.js';
import { stand } from './stand.js';

const EURO = 12;
/** Stand: b Bahn, name, stelle (Verkaufspunkt), figur (ort, was, i), schirm [x, y] = Mitte des Bildschirms in Feldern */
export const STAENDE = [
  { b: 'dive', name: 'Der Sturz der Maschine', karte: 'park-giesshalle', stelle: { ort: 'park-giesshalle.ausgang', platz: 'kasse', i: 0 }, figur: { ort: 'park-giesshalle.ausgang', was: 'foto', i: 0 }, wer: 'Fotografin Tilda', schirm: [32, 2.2], szene: 'Die Kamera steht genau da, wo es senkrecht wird.' },
  { b: 'mlc', name: 'Volldampf', karte: 'park-turbinenhalle', stelle: { ort: 'park-turbinenhalle.fotostand', platz: 'kasse', i: 0 }, figur: { ort: 'park-turbinenhalle.fotostand', was: 'foto', i: 0 }, wer: 'Fotograf Veit', schirm: [5, 14.6], szene: 'Ausgelöst im Tunnel, beim Abschuss. Dampf von links, Reue von rechts.' },
  { b: 'inka', name: 'Die Rache der Inka', karte: 'park-inka-station', stelle: { ort: 'park-inka-station.fotodruck', platz: 'verkauf', i: 0 }, figur: { ort: 'park-inka-station.fotodruck', was: 'foto', i: 0 }, wer: 'Fotografin Pilar', schirm: [25.6, 8.1], szene: 'Hinter euch der Tempel, vor euch die nächste Kurve.' },
  { b: 'grabkammern', name: 'Die Grabkammern', karte: 'park-pyramide', stelle: { ort: 'park-pyramide.fotodruck', platz: 'verkauf', i: 0 }, figur: { ort: 'park-pyramide.fotodruck', was: 'foto', i: 0 }, wer: 'Fotograf Samir', schirm: [44.4, 43.2], szene: 'Der im Hintergrund gehört nicht zu uns. Wir haben nachgezählt.' },
  { b: 'flug', name: 'Flug über die Arktis', karte: 'park-polarhalle', stelle: { ort: 'park-polarhalle.flug-ausgang', platz: 'verkauf', i: 0 }, figur: { ort: 'park-polarhalle.flug-ausgang', was: 'fotodruck', i: 0 }, wer: 'Fotografin Inga', schirm: [25.5, 5.7], szene: 'Achttausend Meter, sagt das Bild. Zwei Meter, sagt der Techniker.' },
  { b: 'nordlicht', name: 'Die Legende des Nordlichts', karte: 'park-polarhalle', stelle: { ort: 'park-polarhalle.legende-ausgang', platz: 'verkauf', i: 0 }, figur: { ort: 'park-polarhalle.legende-ausgang', was: 'fotodruck', i: 0 }, wer: 'Fotograf Arvid', schirm: [42.4, 11.8], szene: 'Sehr dunkel, sehr romantisch. Einer isst im Boot.' },
  { b: 'eis', name: 'Durch das Eis', karte: 'park-polarhalle', stelle: { ort: 'park-polarhalle.eis-ausgang', platz: 'verkauf', i: 0 }, figur: { ort: 'park-polarhalle.eis-ausgang', was: 'fotodruck', i: 0 }, wer: 'Fotografin Yrsa', schirm: [22.4, 76.3], szene: 'Kurz vor der Eiswand. Alle bremsen, keiner hat eine Bremse.' },
  { b: 'grotte', name: 'Die Schmugglergrotte', karte: 'park-schmugglergrotte', stelle: { ort: 'park-schmugglergrotte.ausgang', platz: 'theke', i: 0 }, figur: { ort: 'park-schmugglergrotte.ausgang', was: 'fotostand', i: 0 }, wer: 'Fotograf Hauke', schirm: [29.6, 13.7], szene: 'Zwischen Schatz und Zoll. Ihr seht nach Zoll aus.' },
];
const MIENE = { christian: 'Christian schaut mitten in der Fahrt auf die Kurse', hildegard: 'Hildegard hält mit beiden Händen ihre Frisur fest', micha: 'Micha lacht, aber nur mit dem Mund', viktor: 'Viktor hat die Augen zu und sucht trotzdem etwas', ramona: 'Ramona winkt in die falsche Richtung', moshe: 'Moshe hält der Kamera eine Preisliste hin' };
const id = b => `bahnen-${b}`, heuteGefahren = (k, b) => stand(k).fahrt[b]?.t === k.l.tag || [id(b), `${id(b)}-fahrt`].some(z => k.s.heute.n[z] > 0);
export const aufDemBild = (k, b) => (heuteGefahren(k, b) ? (stand(k).fahrt[b]?.t === k.l.tag && stand(k).fahrt[b].w.length ? stand(k).fahrt[b].w : k.team) : null);
/** Einmal in der Minute: Wer sitzt gerade in einer Bahn mit Kamera? */
export function minute(k) { for (const T of k.gerade?.() || []) { const b = /^bahnen-(.+)-fahrt$/.exec(T.akt?.id || '')?.[1]; if (STAENDE.some(s => s.b === b)) stand(k).fahrt[b] = { t: k.l.tag, w: [...k.team] }; } }
export const frisch = { foto: null, ab: null }; // das eben gedruckte Bild, groß im Blick (../bild/shops.js); nur dieser Lauf
const drucke = (s, gestellt) => k => {
  const w = gestellt ? k.team : aufDemBild(k, s.b) || k.team, S = stand(k), f = { b: s.b, w: [...w], t: k.l.tag, g: gestellt }; S.fotos = [...S.fotos, f].slice(-24); frisch.foto = f; frisch.ab = null;
  schreibeAn(k, { name: `Fahrtfoto „${s.name}“`, wo: 'Fotodruck', euro: EURO, zahl: 1, wer: [] }); wirke({ laune: gestellt ? 3 : 7, zaehle: 'shops-foto', effekt: { art: 'blitzt' }, tagebuch: `Fahrtfoto gekauft: ${s.name}${gestellt ? ', im Pappwagen' : ''}.` }, k);
};
const kauf = (s, gestellt) => [{ gib: 'shops-mappe' }, drucke(s, gestellt), ...(gestellt ? [] : [{ sammle: { 'shops-fotos': `shops-f-${s.b}` } }])]; // die Mappe gibt es nur einmal (stapel 1)
const hatFoto = (k, b, gestellt) => stand(k).fotos.some(f => f.b === b && f.t === k.l.tag && f.g === gestellt);
const beschreibe = (k, w) => und(w.map(x => MIENE[x] || `${rufname(x)} sieht aus wie im Pass`));
const ZEITEN = [['09:00', '20:00']];
/** Die Stände laufen, solange der Park auf hat, auch wenn die Bahn gerade steht */
export const auf = k => k.l.min % 1440 >= 540 && k.l.min % 1440 < 1200 && !park(k)?.lies('gaeste')?.raeumung;
function standVon(s) {
  const rede = [
    { wenn: k => !auf(k), sagt: 'Die Bildschirme sind schwarz. Fotodruck gibt es, solange der Park auf hat: 9 bis 20 Uhr.' },
    { wenn: k => !!aufDemBild(k, s.b), sagt: k => `Da seid ihr. ${s.szene} ${beschreibe(k, aufDemBild(k, s.b))}.`, wahl: [
      { text: `Abzug kaufen, ${EURO} € auf den Zettel`, wenn: k => !hatFoto(k, s.b, false), wirkung: kauf(s, false), sagt: 'Der Drucker summt, das Papier ist noch warm. Es kommt in die Fotomappe, und in der Suite hängen noch leere Rahmen.' },
      { text: 'Kann man das löschen?', sagt: 'Nein. Es hängt den ganzen Tag hier oben. Alle haben es schon gesehen, die im Wartebereich zweimal.' }, { text: 'Weiter' }] },
    { sagt: `Auf den Bildern seid ihr nicht. Fahrt heute eine Runde mit „${s.name}“, dann hängt ihr hier oben. Oder ihr setzt euch in den Pappwagen da drüben.`, wahl: [
      { text: `Im Pappwagen knipsen, ${EURO} € auf den Zettel`, wenn: k => !hatFoto(k, s.b, true), wirkung: kauf(s, true), sagt: 'Alle reißen die Arme hoch und schreien. Der Wagen ist aus Pappe und steht. Auf dem Bild sieht man es nur, wenn man es weiß.' },
      { text: 'Wer sind die da oben?', sagt: 'Reihe zwei hat die Augen zu, Reihe drei hat Reihe zwei zu. Gekauft haben sie es trotzdem.' }, { text: 'Weiter' }] }];
  return { punkt: { id: `shops-foto-${s.b}`, name: 'Fotodruck', zeichen: 'kamera', art: 'kaufen', ...s.stelle, ohneMerk: true, rede },
    figur: { id: `shops-foto-${s.b}-wer`, name: s.wer, look: { hemd: '#3FC1B0', hose: '#28282F', haar: ['#1E1A18', '#7A4A2E', '#C98A3C'][s.b.length % 3], kurz: false, brille: s.b.length % 2 > 0 }, tags: ['personal', 'verkauf'], versatz: 0, zeigName: true,
      tag: dienst({ zeiten: ZEITEN }, { ...s.figur, tut: 'druckt Fotos', als: { hand: 'kamera', handFarbe: '#5A82A0' } }), nah: [{ r: 3, wenn: k => !!aufDemBild(k, s.b), sagt: 'Euch kenne ich. Von oben. Schaut mal auf den Schirm.' }], rede } };
}
const gebaut = STAENDE.map(standVon);
export const punkte = gebaut.map(x => x.punkt), figuren = gebaut.map(x => x.figur);
export const fotoText = f => `${STAENDE.find(s => s.b === f.b).name}${f.g ? ', im Pappwagen' : ''}: ${beschreibe(null, f.w)}`;
export const sammlung = { id: 'shops-fotos', name: 'Fahrtfotos', text: 'Echte Fahrt, echter Schreck, echtes Papier. Pappwagen zählt nicht.', bild: 'park/shops/mappe', eintraege: STAENDE.map(s => ({ id: `shops-f-${s.b}`, name: s.name, text: s.szene, bild: `park/shops/foto-${s.b}` })),
  belohnung: [{ ab: 4, text: 'Vier Bilder', wirkung: { laune: 6, ruf: { shops: 5 } } }, { alle: true, text: 'Alle acht: Die Fotografen grüßen zuerst', wirkung: { laune: 15, ruf: { shops: 15 }, tagebuch: 'Auf allen acht Fahrtfotos des Parks. Auf keinem sieht einer gut aus.' } }] };
