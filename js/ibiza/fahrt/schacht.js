// Ibiza-Welt, Paket „fahrt“, Punkt 14: die Lüftung. Zwölf Gitter an echten Orten, dazwischen drei Kreuzungen. Man wählt nach Geruch und Geräusch, hört an jedem Gitter,
// was darunter geredet wird, und bleibt stecken, wenn man satt oder Viktor ist. Dazu die Wäscherutschen aus den Flügeln (nur abwärts).
import { wirke, gilt, hat, nimm, REG, hhmm } from '../kern.js';
import { programm } from '../wege.js';
import { HINWEISE, ortName } from '../entdecken/hilfen.js';
import { ECKEN } from '../entdecken/ecken.js';
import { BILD, stelle, weg, abgehaengt, aufmachen, loswerden } from './hilfe.js';

const O = (id, name, zeichen, hoert, ort, platz = null, i = 0, x = {}) => ({ id, name, zeichen, hoert, ...stelle(ort, platz, i), ...x });
// zeichen = was man im Dunkeln davon merkt; hoert = worum es unten geht (Art der Auskunft, siehe HOERT)
export const GITTER = [
  O('gang', 'Personalgang', 'Schlüssel klimpern', 'funk', 'personal.gang'), O('kueche', 'Küche', 'es riecht nach Knoblauch', 'essen', 'personal.kueche', null, 0, { weg: 'kueche' }),
  O('vernehmung', 'Vernehmungsraum', 'eine Lampe summt', 'akte', 'personal.vernehmung'), O('lasal', 'La Sal, Küchennische', 'Teller klappern', 'essen', 'la-sal.kuechennische', null, 0, { weg: 'lasal' }),
  O('xtra', 'Xtra Time', 'ein Torjubel, sehr leise', 'programm', 'xtra-time.nischen', null, 0, { weg: 'xtra' }), O('lobby', 'Lobby, Rückwand', 'Rollkoffer', 'gaeste', 'lobby-palace.rueckwand'),
  O('dach', 'Dach, Klimageräte', 'frische Luft von oben', 'ecken', 'dach-lobby.klimageraete', null, 0, { weg: 'dach' }), O('spa', 'Spa, Ostflur', 'Eukalyptus', 'spur', 'spa.ostflur', null, 0, { weg: 'spa' }),
  O('gym', 'Fitnessraum', 'Eisen auf Eisen', 'gaeste', 'gym.kraft', null, 0, { weg: 'gym' }), O('theater', 'The Stage, hinter der Bühne', 'jemand singt sich ein', 'programm', 'the-stage', null, 0, { karte: 'out', at: [97, 72], weg: 'theater' }),
  O('kongress', 'Kongresszentrum, Foyer', 'Kaffee und Teppich', 'ecken', 'kongress.foyer', null, 0, { weg: 'kongress' }), O('kids', 'Kinderclub', 'Knete und Gesang', 'tipp', 'kids.mini-club', null, 0, { weg: 'kids' }),
];
export const KREUZUNG = {
  mitte: { name: 'große Kreuzung', sagt: 'Der Hauptschacht. Vier Richtungen, ein Turnschuh, einzeln.', ab: ['gang', 'lobby', 'dach'], zu: ['west', 'ost'] },
  west: { name: 'Schacht nach Westen', sagt: 'Hier wird es wärmer. An der Wand steht mit Filzstift: „Hein war hier. Hein kommt nicht mehr raus.“', ab: ['kueche', 'vernehmung', 'lasal', 'xtra'], zu: ['mitte'] },
  ost: { name: 'Schacht nach Osten', sagt: 'Lang, gerade, kühl. In der Ferne tropft etwas im Takt.', ab: ['spa', 'gym', 'theater', 'kongress', 'kids'], zu: ['mitte'] },
};
const RICHTUNG = { mitte: 'zurück, wo es zieht', west: 'nach links, wo es warm ist', ost: 'geradeaus, wo es tropft' };
const g = id => GITTER.find(x => x.id === id), kreuz = id => Object.keys(KREUZUNG).find(x => KREUZUNG[x].ab.includes(id));
const kennt = (k, id) => !!k.s.flags[`fahrt-g-${id}`], dabei = k => (k.fuer?.length ? k.fuer : k.team);
const satz = s => (s && !/[.!?“]$/.test(s) ? `${s}.` : s);

// ---------- Lauschen: Was unten geredet wird, stimmt ----------
const naechste = (k, nur = () => true) => programm(k).filter(z => !z.ausfall && z.von > k.l.min && nur(z)).sort((a, b) => a.von - b.von)[0];
const sagtZeit = z => `„${z.name}, ${hhmm(z.von)}${z.ort ? `, ${ortName(z.ort)}` : ''}.“`;
export const HOERT = {
  funk: k => satz(HINWEISE.funk(k)) || '„Alle auf Posten?“ – „Welche Posten?“',
  essen: k => { const z = naechste(k, x => x.id.startsWith('essen')); return z ? `${sagtZeit(z)} „Wer eher kommt, wartet.“` : '„Heute gibt es nichts mehr. Außer Reste. Und die esse ich.“'; },
  programm: k => { const z = naechste(k, x => !x.id.startsWith('essen')); return z ? `${sagtZeit(z)} „Und wehe, einer klatscht zu früh.“` : '„Feierabend. Mach das Licht aus. Nein, das andere.“'; },
  akte: k => { const t = k.s.akte.at(-1), f = Math.round(k.s.werte.fahndung || 0); return `${t ? `„Letzter Eintrag: ${t.was}.“ – „Zeugen?“ – „${t.zeuge ? `Ja, ${REG.figuren.get(t.zeuge)?.name || 'jemand vom Haus'}.` : 'Keine.'}“` : '„Familie Rüther: keine Einträge.“ – „Das glaube ich nicht.“'} ${f > 30 ? '„Dann Augen auf, die laufen hier noch herum.“' : '„Dann machen wir Pause.“'}`; },
  spur: k => satz(HINWEISE.spur(k, '')) || '„Gestern lag hier noch etwas. Heute liegt es im Fundbüro.“',
  tipp: k => satz(HINWEISE.tipp(k)) || '„Und jetzt malen wir alle, was wir heute gesehen haben!“ Ein Kind malt ein Gitter mit Augen.',
  ecken: k => { const l = ECKEN.filter(e => typeof e.tipp === 'string'), e = l.length && l[(k.l.tag * 7 + (k.s.zaehler['fahrt-gelauscht'] | 0)) % l.length]; return e ? `„${satz(e.tipp)}“` : '„Hier oben war seit Jahren keiner.“'; },
  gaeste: k => { const l = [...REG.figuren.values()].filter(f => k.s.merk[f.id]?.misstrauen); return l.length ? `„${l[k.l.tag % l.length].name} traut den Rüthers nicht mehr.“ – „Wer schon?“` : '„Die Familie aus 3102? Sehr nett.“ – „Du kennst sie nicht.“'; },
};

// ---------- Im Schacht ----------
const LAERM = ['Klong. Unten sagt einer: „Mäuse.“', 'Klong. „Große Mäuse“, sagt ein anderer.', 'Das Blech ruft euren Namen. So klingt es.', 'Ein Kaugummi. Jetzt ein Kaugummi mit Knie.', 'Es ist enger als eben. Oder ihr seid weiter.'];
const eng = k => { const z = x => gilt({ zustand: x }, k); return Math.min(0.9, (dabei(k).includes('viktor') ? 0.34 : 0.04) + (z('pappsatt') ? 0.4 : k.s.werte.satt >= 80 ? 0.25 : 0) + (z('nass') ? -0.03 : 0)); };
const zeige = (k, name, sagt, wahl) => aufmachen(k, { id: 'fahrt-schacht', name, bild: BILD('gitter'), rede: [{ sagt, wahl }] });
function gehe(k, nach, vor = '') { // ein Stück weiter; nach = Gitter oder Kreuzung
  wirke({ zustand: { 'fahrt-staubig': 600 }, dauert: 1 }, k);
  if (k.rng() < eng(k)) return steckt(k, nach, 0);
  g(nach) ? amGitter(k, nach, vor) : anKreuzung(k, nach, vor || (k.rng() < 0.5 ? LAERM[Math.floor(k.rng() * LAERM.length)] : ''));
}
function anKreuzung(k, id, vor = '') {
  const K = KREUZUNG[id];
  zeige(k, 'Lüftungsschacht', `${vor ? `${vor} ` : ''}${K.sagt}`, [
    ...K.ab.map(a => ({ text: kennt(k, a) ? `Zum Gitter: ${g(a).name}` : `Da lang: ${g(a).zeichen}`, wirkung: q => gehe(q, a) })), ...K.zu.map(z => ({ text: `Weiter ${RICHTUNG[z]}`, wirkung: q => gehe(q, z) }))]);
}
function amGitter(k, id, vor = '') {
  const G = g(id); k.s.flags[`fahrt-g-${id}`] = 1;
  zeige(k, `Gitter: ${G.name}`, `${vor ? `${vor} ` : ''}Licht in Streifen. Darunter: ${G.name}.`, [
    { text: 'Lauschen', wirkung: q => { wirke({ zaehle: 'fahrt-gelauscht', dauert: 1, ...(['funk', 'akte'].includes(G.hoert) && { zustand: { 'fahrt-vorgewarnt': 90 } }) }, q); amGitter(q, id, HOERT[G.hoert](q)); } },
    { text: 'Gitter auf und hinunter', wirkung: q => heraus(q, id) }, { text: 'Weiterkriechen', wirkung: q => gehe(q, kreuz(id)) }]);
}
function heraus(k, id, vor = '') {
  const G = g(id);
  wirke({ versetze: { karte: G.karte, at: G.at }, zaehle: 'fahrt-schacht', sagt: `${vor}Ihr landet hier: ${G.name}. Es staubt. Niemand hat etwas gesehen, alle haben etwas gehört.`, tagebuch: `Durch die Lüftung gekommen: ${G.name}.`, tun: { wirkung: { effekt: { art: 'steigt', was: 'rauch', gruppe: true, n: 6 } } } }, k);
  if (G.weg) weg(k, G.weg);
}
function steckt(k, nach, mal) {
  const wer = dabei(k).includes('viktor') ? 'Viktor' : 'Ihr', andere = dabei(k).length > 1, frei = (q, sagt) => { wirke({ zaehle: 'fahrt-gesteckt' }, q); g(nach) ? amGitter(q, nach, sagt) : anKreuzung(q, nach, sagt); };
  const versuch = (p, gut, w = {}) => q => { wirke(w, q); if (q.rng() < p) return frei(q, gut); if (mal < 2) return steckt(q, nach, mal + 1); const z = GITTER[Math.floor(q.rng() * GITTER.length)].id; wirke({ ton: 'hit', laune: 2 }, q); heraus(q, z, 'Die Deckenplatte gibt nach. Sie hat lange durchgehalten. '); };
  zeige(k, 'Steckt fest', [`${wer === 'Ihr' ? 'Ihr steckt' : 'Viktor steckt'} fest. ${k.s.werte.satt >= 80 ? 'Das Buffet war gut. Zu gut.' : 'Der Schacht ist für Luft gebaut.'}`, 'Noch immer fest. Das Blech knarzt mitfühlend.', 'Es knirscht jetzt anders. Eine Schraube fällt. Man hört sie lange.'][mal], [
    { text: 'Luft anhalten, Bauch weg', wirkung: versuch(0.45, 'Plopp.') }, ...(andere ? [{ text: 'Die anderen ziehen lassen', wirkung: versuch(0.6, 'Hau ruck. Ein Schuh bleibt zurück. Dann kommt der Schuh nach.', { erholung: -2 }) }] : []),
    { text: 'Warten, bis das Essen sackt (10 Minuten)', wirkung: versuch(0.75, 'Zehn Minuten Stille. Dann passt es. Verdauung ist auch eine Technik.', { satt: -12, dauert: 10 }) },
    ...(hat(k.s, 'entdecken-f-butter') ? [{ text: 'Butter', wirkung: q => { nimm(q.s, 'entdecken-f-butter'); frei(q, 'Butter. Viktor hat es immer gesagt. Ihr gleitet.'); } }] : [])]);
}
export function hinein(k, id) { abgehaengt(k, 'schacht'); wirke({ zaehle: 'fahrt-hinein', ton: 'click', dauert: 1 }, k); k.s.flags[`fahrt-g-${id}`] = 1; gehe(k, kreuz(id), k.jagd ? 'Hinter euch klappt das Gitter zu. Die Security diskutiert, wer schmal genug ist.' : 'Vier Schrauben, dann Dunkelheit. Auf allen vieren.'); }

const RUTSCHEN = [['2000', 'wing-2000'], ['3000', 'wing-3000'], ['4000', 'wing-4000'], ['7000', 'wing-7000']];
const korbZiel = stelle('personal.waescherei');
export const punkte = [
  ...GITTER.map(G => ({ id: `fahrt-gitter-${G.id}`, karte: G.karte, at: G.at, name: 'Lüftungsgitter', zeichen: 'hand', art: 'geheim', jagd: true, bild: BILD('gitter'), ohneMerk: true, wenn: { fahrzeug: false }, rede: [{ sagt: k => `Ein Lüftungsgitter, breit wie ein Koffer. ${k.jagd ? 'Es ist nur angelehnt.' : `Dahinter zieht es${kennt(k, kreuz(G.id)) ? '' : ', und weit weg redet jemand'}.`}${dabei(k).includes('viktor') ? ' Viktor schaut das Gitter an. Das Gitter schaut weg.' : ''}`, wahl: [
    { text: 'Hineinkriechen', wirkung: k => hinein(k, G.id) }, { text: 'Nur horchen', wenn: { jagd: false }, sagt: k => HOERT[G.hoert](k), wirkung: { zaehle: 'fahrt-gelauscht' } }, { text: 'Zu lassen' }] }] })),
  ...RUTSCHEN.map(([nr, karte]) => ({ id: `fahrt-rutsche-${nr}`, ...stelle(`${karte}.flur`, null, 0), name: 'Klappe: „Nur Wäsche“', zeichen: 'hand', jagd: true, bild: BILD('klappe'), ohneMerk: true, wenn: { fahrzeug: false }, rede: [{ sagt: 'Eine Klappe in der Wand. Dahinter geht es schräg nach unten. Jemand hat „Huiii“ in den Lack geritzt.', wahl: [
    { text: 'Rutschen', wirkung: k => { abgehaengt(k, 'schacht'); wirke({ versetze: { karte: korbZiel.karte, at: korbZiel.at }, laune: 8, dauert: 1, zaehle: 'fahrt-gerutscht', sagt: 'Huiii. Dann Laken. Sehr viele Laken. Ihr seid in der Wäscherei.', tagebuch: 'Die Wäscherutsche genommen.' }, k); weg(k, 'personal'); } },
    { text: 'Nur ein Handtuch hinunterwerfen', kostet: { handtuch: 1 }, pleite: 'Kein Handtuch dabei.', sagt: 'Lange nichts. Dann, sehr leise: „Danke!“', wirkung: { ruf: { personal: 2 }, laune: 2 } }, { text: 'Weitergehen' }] }] })),
];
export const zustaende = {
  'fahrt-staubig': { name: 'Staubig', art: 'schlecht', erklaert: 'Grau vom Scheitel bis zur Sohle, aus der Lüftung. Jeder sieht, wo ihr wart.', tipp: 'Duschen, baden oder schwimmen: Wasser hilft.', sprueche: ['Hatschi. Das war ein Teil der Lobby.', 'Ich bin grau. Endlich passt der Bart.'] },
  'fahrt-vorgewarnt': { name: 'Vorgewarnt', art: 'gut', blick: 0.7, erklaert: 'In der Lüftung mitgehört, wo das Personal gerade ist. Es sieht euch später.' },
};
export const sprueche = [{ wenn: { zustand: 'fahrt-vorgewarnt' }, wer: 'christian', sagt: 'Insiderwissen. Ist hier nicht verboten. Glaube ich.' }, { wenn: { zustand: 'fahrt-staubig' }, wer: 'hildegard', sagt: 'Komm her, ich spuck auf ein Tuch.' }, { wenn: { zustand: 'fahrt-staubig' }, wer: 'micha', sagt: 'Da oben liegt Kabel für drei Router.' }, { wenn: { zustand: 'fahrt-staubig' }, wer: 'viktor', sagt: 'Ich war nicht zu breit. Der Schacht war zu früh zu Ende.' }];
export const on = { minute(k) { if (gilt({ zustand: ['fahrt-staubig'] }, k) && k.s.werte.nass >= 40) loswerden(k, 'fahrt-staubig'); } };
