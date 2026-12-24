// Ibiza-Welt, Paket „liegen“, Punkt 28: Hildegard hamstert. Aufträge je Mahlzeit, einstecken am Buffet (wie viel passt wohin),
// der Weg aufs Zimmer an Kellnern, Putzkolonne und Security vorbei, Ausreden mit Würfel, das Lager im Zimmer, das wächst und alt
// wird, Hildegards Urteil und ihre steigenden Wünsche über mehrere Urlaubstage.
// Hildegard selbst (familie-hildegard) gehört dem Paket familie. Hier spricht sie am Zimmertelefon und über ihre Zettel; was sie von
// den Lieferungen weiß, steht in ihrem Gedächtnis (merk familie-hildegard: broetchen, lieferung, erwischt, verpasst), dort kann familie anknüpfen.
import { hat, gib, nimm, traegt, gilt, wirke, chance, setOrte, stellen } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { P, sag, fl, flPlus, buch, zuf } from './hilfe.js';

// Schmuggelgut und wie viel Platz es braucht
export const GROESSE = { 'liegen-broetchen': 2, 'liegen-butter': 1, 'liegen-aufschnitt': 1, 'liegen-obst': 2, 'liegen-kanne-voll': 2, 'liegen-kuchen': 8 };
export const LAGERBAR = Object.keys(GROESSE);
const WORT = { 'liegen-broetchen': 'Brötchen', 'liegen-butter': 'Butter', 'liegen-aufschnitt': 'Aufschnitt', 'liegen-obst': 'Obst', 'liegen-kanne-voll': 'Kanne Kaffee', 'liegen-kuchen': 'ganzer Kuchen' };
const STAPEL = { 'liegen-broetchen': 6, 'liegen-butter': 8, 'liegen-aufschnitt': 4, 'liegen-obst': 6, 'liegen-kanne-voll': 1, 'liegen-kuchen': 1 };
const liste = o => Object.entries(o).map(([d, n]) => `${n} ${WORT[d]}`).join(', ') || 'nichts';
setOrte(ORTE); // die Stellen unten werden beim Laden gebraucht, bevor index.js das Verzeichnis meldet
export const last = s => LAGERBAR.reduce((n, d) => n + hat(s, d) * GROESSE[d], 0);
// Wo etwas hineinpasst: Kleidung und Tasche zählen → [[Name, Platz], …]
export function verstecke(k) {
  const s = k.s, v = [['Hände', 2], traegt(s, { tag: 'lange-hose' }) ? ['lange Hose', 4] : traegt(s, { platz: 'beine' }) ? ['Hosentaschen', 2] : ['Badehose', 1]];
  if (traegt(s, { platz: 'oben' })) v.push(['unterm Hemd', 3]);
  if (traegt(s, { platz: 'kopf' })) v.push(['unterm Hut', 2]);
  const t = Math.min(2, hat(s, 'handtuch'));
  if (t) v.push([t > 1 ? 'zwei Handtücher' : 'ins Handtuch gewickelt', 3 * t]);
  if (hat(s, 'liegen-beutel')) v.push(['Hildegards Stoffbeutel', 6]);
  if (traegt(s, 'liegen-handtasche')) v.push(['Hildegards Handtasche', 10]);
  if (hat(s, 'liegen-tuete')) v.push(['Papiertüte', 8]);
  return v;
}
export const platz = k => verstecke(k).reduce((n, v) => n + v[1], 0);
export const frei = k => platz(k) - last(k.s);
const platzText = k => `Platz: noch ${Math.max(0, frei(k))} von ${platz(k)} (${verstecke(k).map(v => v[0]).join(', ')}).`;

// ---------- Aufträge je Mahlzeit, Stufe 1 bis 5 ----------
export const MAHL = { frueh: { name: 'Frühstück', zeit: ['07:00', '10:30'] }, abend: { name: 'Abendessen', zeit: ['18:30', '21:30'] } };
const ESSENSZEIT = Object.values(MAHL).map(m => m.zeit);
const WUNSCH = {
  frueh: s => ({ 'liegen-broetchen': Math.min(6, 2 + s), ...(s >= 2 && { 'liegen-butter': s }), ...(s >= 3 && { 'liegen-aufschnitt': 2 }), ...(s >= 4 && { 'liegen-kanne-voll': 1 }) }),
  abend: s => ({ 'liegen-broetchen': Math.min(6, 1 + s), ...(s >= 2 && { 'liegen-obst': 2 }), ...(s >= 3 && { 'liegen-aufschnitt': 2 }), ...(s >= 5 && { 'liegen-kuchen': 1 }) }),
};
export const stufeH = k => Math.max(1, Math.min(5, fl(k, 'liegen-h-stufe') || 1));
export const mahlJetzt = k => Object.keys(MAHL).find(m => gilt({ zeit: MAHL[m].zeit }, k)) || null;
export const soll = (k, mahl) => WUNSCH[mahl](stufeH(k));
const fehlt = (k, A) => Object.fromEntries(Object.entries(soll(k, A.mahl)).map(([d, n]) => [d, n - (A.ist[d] || 0)]).filter(([, n]) => n > 0));
const hilde = (k, m) => wirke({ merkeBei: { 'familie-hildegard': m } }, k);
// Der Auftrag der laufenden Mahlzeit; beginnt eine neue, legt Hildegard einen neuen auf (und rechnet den alten ab)
export function auftrag(k) {
  const p = P(k), m = mahlJetzt(k);
  if (!m) return { neu: false, auf: p.auf && p.auf.tag === k.l.tag ? p.auf : null };
  if (p.auf && p.auf.tag === k.l.tag && p.auf.mahl === m) return { neu: false, auf: p.auf };
  const alt = p.auf;
  if (alt && !alt.ok && k.l.tag - alt.tag <= 1) { // nicht geliefert
    wirke({ ruf: { familie: -1 }, laune: -2 }, k); hilde(k, { verpasst: '+1' });
    sag(k, `Hildegard: „Zum ${MAHL[alt.mahl].name} kam nichts aufs Zimmer. Ich hab trocken Zwieback gegessen. Macht ja nichts.“`);
  }
  p.auf = { tag: k.l.tag, mahl: m, ok: false, ist: {} };
  buch(k, `Hildegards Auftrag zum ${MAHL[m].name}: ${liste(soll(k, m))} aufs Zimmer.`);
  return { neu: true, auf: p.auf };
}
const auftragText = k => { const { auf } = auftrag(k); return !auf ? '' : auf.ok ? 'Hildegards Auftrag ist erfüllt. Mehr nimmt sie trotzdem.' : `Hildegard will noch: ${liste(fehlt(k, auf))}.`; };
const ANSAGE = ['Und trödel nicht.', 'Die von gestern sind hart.', 'Nicht die hellen. Die dunklen.', 'Und lass dich nicht wieder erwischen.', 'Dein Vater hätte das in einem Gang geschafft.'];
function ansage(k) {
  const { auf } = auftrag(k);
  if (!auf || auf.ok) return '';
  wirke({ effekt: { art: 'ruft', bei: 'familie-hildegard', text: 'Junge! Aufs Zimmer!' } }, k); // steht Hildegard auf dieser Karte, ruft sie es selbst
  return `Hildegard: „Junge! ${liste(soll(k, auf.mahl))} aufs Zimmer. ${zuf(k, ANSAGE)}“`;
}

// ---------- Einstecken am Buffet ----------
const GRIFF = { basis: 0.82, zustand: { betrunken: -0.2, voll: -0.35, 'liegen-unter-aufsicht': -0.3, 'liegen-ruf-stamm': 0.05, 'liegen-ruf-liebling': 0.1, 'liegen-ruf-unbeliebt': -0.08, 'liegen-ruf-verrufen': -0.15, 'zimmer-schick': 0.05, 'liegen-tipp-brot': 0.2, 'liegen-auge': 0.15, 'liegen-abgelenkt': 0.18 } };
const kellnerNah = k => !!k.nahe?.(['kellner', 'security'], 4, true); // wer aufgehalten wird, sieht den Griff nicht
function verwarne(k, nah) {
  const n = flPlus(k, 'liegen-verwarnung', 1);
  wirke({ zustand: { 'liegen-unter-aufsicht': 360 }, zaehle: ['daneben', 'liegen-verwarnt'], laune: -2, ...(n >= 2 && { ruf: { personal: -1 } }) }, k);
  if (n >= 3) hilde(k, { verwarnt: '+1' });
  sag(k, n === 1 ? `${nah ? 'Der Kellner neben dir' : 'Ein Kellner'} räuspert sich: „Am Buffet wird gegessen. Nicht eingepackt.“ Erste Verwarnung.` : n === 2 ? '„Das zweite Mal. Ich schreibe mir die Zimmernummer auf.“ Er schreibt wirklich.' : 'Dritte Verwarnung. Neben dem Brotkorb steht jetzt ein Kellner. Nur für dich.');
}
// Die Tasche teilen sich alle, die Beule in der Hose hat, wer zugegriffen hat: Nur bei dem schaut das Personal hin
const hatEs = k => { const wer = k.s.flags['liegen-wer']; return !k.alle?.includes(wer) || k.team.includes(wer); };
function greife(k, G) {
  const nah = kellnerNah(k);
  if (k.rng() < chance(GRIFF, k) - (nah ? 0.35 : 0) - (G.risiko || 0)) { wirke(G.wirkung, k); k.s.flags['liegen-wer'] = k.s.wer; sag(k, G.gut); return; }
  for (const [d, n] of Object.entries(G.kostet || {})) gib(k.s, d, n); // was der Griff gekostet hätte (die leere Kanne), bleibt
  verwarne(k, nah);
}
// Stationen: was es wo gibt. wirkung steht als Daten da (die Prüfung des Rahmens sieht, woher jedes Ding kommt)
const griff = (ding, text, gut, x = {}) => ({ ding, text, gut, wirkung: { gib: { [ding]: 1 }, zaehle: 'liegen-eingesteckt' }, ...x });
export const STATIONEN = [
  { id: 'liegen-brotkorb', ort: 'la-sal.buffet', platz: 'buffet', was: 'bread', name: 'Einstecken: Brötchen', da: 'Der Brotkorb. Brötchen, hell und dunkel, daneben die Butter in Gold.',
    griffe: [griff('liegen-broetchen', 'Brötchen einstecken', 'Ein Brötchen weniger im Korb. Niemand hat gezählt.'), griff('liegen-butter', 'Butter einstecken', 'Zehn Gramm Butter. Hält in der Hosentasche ungefähr bis zur Lobby.')] },
  { id: 'liegen-brotwagen', ort: 'la-sal.kuechennische', platz: 'geraet', was: 'brotwagen', name: 'Einstecken: warme Brötchen', da: 'Der Brotwagen vor der Küche. Oben die warmen Brötchen, unten ein Stapel Papiertüten. Die Küchentür schwingt.',
    griffe: [griff('liegen-broetchen', 'Warmes Brötchen einstecken', 'Noch warm. Das merkt Hildegard. Das merkt aber auch die Küche.', { risiko: 0.12, wirkung: { gib: { 'liegen-broetchen': 1 }, zaehle: 'liegen-eingesteckt', einmal: 'liegen-warm' } }),
      { ding: 'liegen-tuete', text: 'Papiertüte nehmen', gut: 'Eine Tüte. Jetzt passt mehr. Jetzt sieht man es auch.', sicher: true, wirkung: { gib: { 'liegen-tuete': 1 } } }] },
  { id: 'liegen-aufschnitt', ort: 'la-sal.buffet', platz: 'buffet', was: 'food', name: 'Einstecken: Aufschnitt', da: 'Die Aufschnittplatte. Gefächert wie ein Kartenspiel.',
    griffe: [griff('liegen-aufschnitt', 'Aufschnitt in die Serviette', 'Vier Scheiben in einer Serviette. Die Serviette wird durchsichtig.', { ab: 3, sperre: '„Aufschnitt hält sich nicht“, hat Hildegard gesagt. Noch. Und irgendwo hinein muss er auch.' })] },
  { id: 'liegen-obstkorb', ort: 'la-sal.buffet', platz: 'buffet', was: 'fruit', name: 'Einstecken: Obst', da: 'Obst. Das Einzige am Buffet, das man offiziell mitnehmen dürfte. Es nimmt nur keiner.',
    griffe: [griff('liegen-obst', 'Obst einstecken', 'Eine Banane. Sie beult die Tasche wie nichts sonst.', { risiko: -0.1 })] },
  { id: 'liegen-kuchenplatte', ort: 'la-sal.buffet', platz: 'buffet', was: 'cake', name: 'Einstecken: den Kuchen', da: 'Ein ganzer Kuchen unter einer Haube. Daneben ein Messer, das niemand benutzt hat.',
    griffe: [griff('liegen-kuchen', 'Den ganzen Kuchen nehmen', 'Die Haube bleibt da. Der Kuchen nicht.', { ab: 5, risiko: 0.15, sperre: 'Einen ganzen Kuchen nimmt man nicht einfach mit. Sagt Hildegard. Bis jetzt. Und er muss irgendwo hineinpassen.' })] },
  { id: 'liegen-kaffeestation', ort: 'la-sal.getraenke', platz: 'buffet', was: 'coffee', name: 'Thermoskanne füllen', da: 'Die Kaffeemaschine. Eine Tasse dauert zwölf Sekunden. Eine Thermoskanne dauert länger. Viel länger.',
    griffe: [griff('liegen-kanne-voll', 'Thermoskanne füllen', 'Die Maschine röchelt. Die Kanne ist voll. Hinter dir stehen jetzt sechs Leute.', { kostet: { 'liegen-thermoskanne': 1 }, pleite: 'Ohne Thermoskanne wird das nichts. Hildegard hat eine.', risiko: 0.1, wirkung: { gib: { 'liegen-kanne-voll': 1 }, zaehle: 'liegen-eingesteckt', dauert: 3 } })] },
  { id: 'liegen-prunera-obst', ort: 'sa-prunera.buffet', platz: 'buffet', was: 'fruit', name: 'Obstinsel', da: 'Die Obstinsel im Sa Prunera. Melone, geschnitzt wie ein Schwan. Die Bananen sind normal.',
    griffe: [griff('liegen-obst', 'Obst einstecken', 'Die Banane, nicht den Schwan.', { risiko: -0.1 })] },
  { id: 'liegen-prunera-kuchen', ort: 'sa-prunera.buffet', platz: 'buffet', was: 'cake', name: 'Kuchentheke', da: 'Die Kuchentheke im Sa Prunera. Drei Kuchen. Einer davon ist ganz.',
    griffe: [griff('liegen-kuchen', 'Den ganzen Kuchen nehmen', 'Der Kuchen wechselt den Besitzer. Der Tortenheber bleibt.', { ab: 5, risiko: 0.15, sperre: 'Einen ganzen Kuchen nimmt man nicht einfach mit. Sagt Hildegard. Bis jetzt. Und er muss irgendwo hineinpassen.' })] },
];
const LOS = [
  { text: 'Ab aufs Zimmer', wenn: k => last(k.s) > 0 && !hat(k.s, 'liegen-kuchen') && !hat(k.s, 'liegen-tuete'), tun: { aktivitaet: 'liegen-schmuggeln' } },
  { text: 'Ab aufs Zimmer, mit der Tüte', wenn: k => last(k.s) > 0 && !hat(k.s, 'liegen-kuchen') && !!hat(k.s, 'liegen-tuete'), tun: { aktivitaet: 'liegen-schmuggeln-tuete' } },
  { text: 'Ab aufs Zimmer, mit dem ganzen Kuchen', wenn: k => !!hat(k.s, 'liegen-kuchen'), tun: { aktivitaet: 'liegen-schmuggeln-kuchen' } },
];
// Die Stationen stehen einen Schritt neben der Stelle: Auf der Stelle selbst hat das Paket gastro seine Punkte (Teller füllen), beide bleiben antippbar
const neben = S => { const [x, y] = stellen(S.ort, S.platz, S.was).at(-1); return { karte: ORTE[S.ort].map, at: [x - 0.5 + (S.dx ?? 0), y - 0.5 + (S.dy ?? 0.45)] }; };
const stationPunkt = S => ({ id: S.id, ...neben(S), name: S.name, zeichen: 'hand', klein: true, wenn: { zeit: ESSENSZEIT }, rede: [{ id: 'buffet', sagt: k => [S.da, auftragText(k), platzText(k)].filter(Boolean).join(' '), wahl: [
  ...S.griffe.map(G => ({ text: G.text, zeige: 'immer', kostet: G.kostet, pleite: G.pleite,
    wenn: k => (!G.ab || stufeH(k) >= G.ab) && (G.ding === 'liegen-tuete' ? !hat(k.s, G.ding) : frei(k) >= GROESSE[G.ding] && hat(k.s, G.ding) < STAPEL[G.ding]),
    sperre: G.sperre || (G.ding === 'liegen-tuete' ? 'Eine Tüte reicht. Zwei sind ein Geständnis.' : 'Mehr passt nicht. Die Hose spannt, das Handtuch auch.'),
    wirkung: k => (G.sicher ? (wirke(G.wirkung, k), sag(k, G.gut)) : greife(k, G)), weiter: 'buffet' })),
  ...LOS, { text: 'Nur gucken' }] }] });

// ---------- Erwischt: Ausreden mit Würfel ----------
function konfisziere(k, hart) {
  const s = k.s, was = {};
  for (const d of LAGERBAR) if (hat(s, d)) { was[d] = hat(s, d); nimm(s, d, was[d]); }
  if (was['liegen-kanne-voll']) gib(s, 'liegen-thermoskanne', 1); // die Kanne bleibt Hildegards, der Kaffee nicht
  nimm(s, 'liegen-tuete', 1);
  if (!hart) return;
  flPlus(k, 'liegen-verwarnung', 1);
  wirke({ zaehle: ['daneben', 'liegen-konfisziert'], ruf: { familie: -1, ...(hart > 1 && { personal: -2 }) }, laune: -4, tagebuch: `Erwischt mit ${liste(was)}. Alles zurück ans Buffet. Angeblich.` }, k);
  hilde(k, { erwischt: '+1' });
  sag(k, 'Hildegard erfährt es noch vor dir: „Erwischt? Dein Vater hat sich nie erwischen lassen.“');
}
const DURCH = { zustand: { 'liegen-durchgewinkt': 40 }, sammle: { 'liegen-hamster': 'liegen-h-ausrede' }, laune: 3 };
const ausrede = (text, basis, gut, schlecht, hart = 1, zustand = {}) => ({ text, chance: { basis, ruf: { personal: 0.01 }, zustand: { betrunken: -0.2, voll: -0.3, 'zimmer-schick': 0.1, 'liegen-unter-aufsicht': -0.1, ...zustand } }, gut: { sagt: gut, wirkung: DURCH }, schlecht: { sagt: schlecht, wirkung: k => konfisziere(k, hart) } });
const beule = k => (hat(k.s, 'liegen-kuchen') ? 'den Kuchen' : hat(k.s, 'liegen-tuete') ? 'die Tüte' : traegt(k.s, { platz: 'kopf' }) && last(k.s) > 6 ? 'deinen Hut' : 'deine Hosentaschen');
const AUSREDEN = [{ sagt: k => `„Lebensmittel bleiben im Restaurant. Hausordnung, Paragraf sieben.“ Der Blick geht auf ${beule(k)}.`, wahl: [
  ausrede('„Die sind für die Katzen.“', 0.35, '„Für die Katzen. So viele. Na gut. Aber nur für die Katzen.“', '„Die Katzen kriegen hier Fisch.“ Die Hand ist schon ausgestreckt.'),
  ausrede('„Meine Mutter steht seit Viertel vor sechs an. Sie hat es sich verdient.“', 0.45, '„Die Dame aus der Schlange? Dann einen Gruß. Ich habe nichts gesehen.“', '„Dann soll sie hier essen. Wie alle.“', 1, { 'liegen-ruf-stamm': 0.1, 'liegen-ruf-liebling': 0.2 }),
  ausrede('„Welche Brötchen?“', 0.12, 'Lange Pause. „… Stimmt. Welche Brötchen.“ Er geht. Er dreht sich zweimal um.', '„Die in Ihrer Hose.“', 2, { betrunken: 0.1 }),
  { text: 'Trinkgeld zustecken (300 Sats)', kostet: { sats: 300 }, pleite: 'So viel Verständnis kannst du dir gerade nicht leisten.', zeige: 'immer', sagt: '„Ich habe nichts gesehen. Ich sehe öfter nichts.“', wirkung: { zustand: { 'liegen-durchgewinkt': 60 }, merke: { tg: '+1' }, flag: { 'liegen-funk': '+1' } } },
  { text: 'Alles zurückgeben', sagt: '„Geht doch.“ Alles geht zurück. Wohin, willst du nicht wissen.', wirkung: k => konfisziere(k, 0) }] }];

// ---------- Das Lager im Zimmer ----------
const summe = p => p.lager.reduce((n, e) => n + e[1], 0);
const im = (p, d) => p.lager.reduce((n, e) => n + (e[0] === d ? e[1] : 0), 0);
const ORDEN = { 'liegen-butter': 'liegen-h-butter', 'liegen-aufschnitt': 'liegen-h-aufschnitt', 'liegen-kanne-voll': 'liegen-h-kanne', 'liegen-kuchen': 'liegen-h-kuchen' };
const TEAM = { christian: 'Christian: „All inclusive heißt: Jedes Brötchen ist schon bezahlt. Das ist kein Diebstahl, das ist Rendite.“', micha: 'Micha: „Die könnte ich vom Handtuch aus verkaufen. Zwei Stück, 500 Sats.“',
  viktor: 'Viktor: „Ich hab noch M&Ms von 2019. Die werden auch nicht schlecht.“', ramona: 'Ramona: „Im Shop kostet ein Brötchen 400 Sats. Wir haben also gespart. Ich gehe das Gesparte ausgeben.“', hildegard: 'Hildegard prüft jedes einzeln. Mit dem Daumen.' };
const teamSagt = k => { const da = Object.keys(TEAM).filter(w => k.team.includes(w)); return da.length ? TEAM[zuf(k, da)] : ''; };
const URTEIL = ['„Na also. Geht doch. Die von gestern nach vorn, die neuen nach hinten.“', '„Schön. Eins ist eingedrückt. Das isst du.“', '„Gut gemacht, Junge. Morgen dasselbe.“'];
// Was die Gruppe an Schmuggelgut bei sich hat, kommt in den Schrank; Hildegard rechnet gegen ihren Auftrag
export function liefere(k, lauf = false) {
  const s = k.s, p = P(k), tag = k.l.tag, A = p.auf && p.auf.tag === tag ? p.auf : null, was = {};
  for (const d of LAGERBAR) { const m = hat(s, d); if (!m) continue; nimm(s, d, m); was[d] = m; const e = p.lager.find(x => x[0] === d && x[2] === tag); if (e) e[1] += m; else p.lager.push([d, m, tag]); if (A) A.ist[d] = (A.ist[d] || 0) + m; }
  nimm(s, 'liegen-tuete', 1);
  if (!Object.keys(was).length) return sag(k, 'Nichts dabei. Der Schrank bleibt, wie er ist. Hildegard merkt so etwas.');
  s.flags['liegen-lager'] = summe(p);
  hilde(k, { broetchen: `+${was['liegen-broetchen'] || 0}`, lieferung: '+1' });
  const orden = ['liegen-h-erste', ...Object.keys(was).map(d => ORDEN[d]).filter(Boolean), ...(lauf ? ['liegen-h-lauf'] : []), ...(summe(p) >= 12 ? ['liegen-h-dutzend'] : []), ...(s.einmal['liegen-warm'] === tag && was['liegen-broetchen'] ? ['liegen-h-warm'] : [])];
  wirke({ zaehle: ['liegen-lieferung', ...(lauf ? ['liegen-lauf'] : [])], sammle: { 'liegen-hamster': orden }, tagebuch: `Aufs Zimmer gebracht: ${liste(was)}.${lauf ? ' In einem Gang, ungesehen.' : ''}` }, k);
  if (A && !A.ok && !Object.keys(fehlt(k, A)).length) {
    A.ok = true;
    wirke({ ruf: { familie: 2 }, sats: 200 + 150 * stufeH(k), laune: 4, zaehle: 'liegen-auftrag', flag: { 'liegen-h-erfuellt': '+1' } }, k);
    if (A.mahl === 'abend' && stufeH(k) >= 5) s.flags['liegen-h-finale'] = true;
    sag(k, `Hildegard: ${zuf(k, URTEIL)}${lauf ? ' „Und keiner hat dich gesehen? Das hast du von mir.“' : ''} Sie steckt dir etwas zu. „Für ein Eis.“`);
  } else if (A && !A.ok) sag(k, `Hildegard zählt nach: „Fehlt noch: ${liste(fehlt(k, A))}.“`);
  else sag(k, 'Eingelagert. Hildegard nickt, ohne aufzusehen. „Kann man immer brauchen.“');
  sag(k, teamSagt(k));
}
const HALTBAR = { 'liegen-broetchen': 3, 'liegen-obst': 2, 'liegen-kuchen': 2, 'liegen-kanne-voll': 1, 'liegen-butter': 4, 'liegen-aufschnitt': 4 };
// Über Nacht: Vorräte werden alt. Butter und Aufschnitt halten nur in der Minibar (sechs Plätze), der Rest hat seine Tage.
export function altern(k) {
  const p = P(k), tag = k.l.tag, bleibt = [];
  let weg = 0, kuehl = 6, hart = 0;
  for (const [d, n, t] of p.lager) {
    const alt = tag - t;
    let rest = n;
    if (d === 'liegen-butter' || d === 'liegen-aufschnitt') { const drin = Math.min(n, kuehl); kuehl -= drin; if (alt >= 1) rest = drin; }
    if (alt >= HALTBAR[d]) rest = 0;
    if (d === 'liegen-kanne-voll' && !rest) { gib(k.s, 'liegen-thermoskanne', 1); sag(k, 'Hildegard hat den Kaffee von gestern getrunken. Kalt. Die Kanne steht wieder vor der Tür.'); continue; }
    weg += n - rest;
    if (rest) bleibt.push([d, rest, t]);
    if (d === 'liegen-broetchen' && rest && alt >= 1) hart += rest;
  }
  p.lager = bleibt; k.s.flags['liegen-lager'] = summe(p);
  if (!k.s.flags['liegen-lager']) delete k.s.flags['liegen-lager'];
  const putz = fl(k, 'liegen-abt-putzkolonne') >= 4;
  if (weg && putz) { sag(k, `Die Putzkolonne hat ${weg} verdorbene Sachen diskret entsorgt. Auf dem Kissen liegt ein Zettel: „Riecht.“`); buch(k, 'Die Putzkolonne hat im Schrank aufgeräumt und nichts gesagt. Das Trinkgeld auf dem Kissen hat gewirkt.'); }
  else if (weg) { wirke({ ruf: { personal: -1, familie: -1 }, flag: { 'liegen-funk': weg >= 4 ? '-2' : '-1' }, tagebuch: `Die Putzkolonne hat ${weg} verdorbene Sachen aus dem Schrank geholt. Mit Handschuhen. Das spricht sich herum.` }, k); sag(k, 'Hildegard: „Verderben lassen! Dafür stand ich nicht um Viertel vor sechs an.“'); }
  else if (summe(p) > 40 && !putz) { flPlus(k, 'liegen-funk', -1); buch(k, 'Der Schrank geht nicht mehr zu. Die Putzkolonne hat es gesehen und einen Zettel geschrieben. Nicht an dich.'); }
  else if (hart) sag(k, `Im Schrank liegen ${hart} Brötchen von gestern. Hildegard: „Aufbacken. Auf der Heizung.“`);
}
const STEIGERUNG = { 2: '„Brötchen ohne Butter ist Strafe. Ab heute auch Butter.“', 3: '„Der Aufschnitt am Buffet ist gut. Der gehört nicht nur den Engländern.“', 4: '„Ich hab dir die Thermoskanne hingestellt. Die muss ja nicht leer bleiben.“', 5: '„Abends steht am Buffet ein ganzer Kuchen. Ein ganzer. Das fällt gar nicht auf, wenn der fehlt.“' };
function stufeHoch(k) {
  if (stufeH(k) >= 5) return;
  const s = stufeH(k) + 1;
  k.s.flags['liegen-h-stufe'] = s; hilde(k, { stufe: s });
  if (s === 4 && !hat(k.s, 'liegen-kanne-voll')) gib(k.s, 'liegen-thermoskanne', 1);
  sag(k, `Hildegard hat über Nacht nachgedacht: ${STEIGERUNG[s]}`); buch(k, `Hildegards Wünsche wachsen: ${STEIGERUNG[s]}`);
}
function lagerText(k) {
  const p = P(k), tag = k.l.tag, teile = LAGERBAR.map(d => { const n = im(p, d), alt = p.lager.reduce((m, e) => m + (e[0] === d && e[2] < tag ? e[1] : 0), 0); return n ? `${n} ${WORT[d]}${alt ? ` (${alt} von gestern)` : ''}` : ''; }).filter(Boolean);
  const zettel = k.s.flags['liegen-h-finale'] ? '„Viertel vor sechs. Bei uns. Buffet.“' : ['„Hier fehlen Brötchen.“', '„Und Butter.“', '„Aufschnitt gehört in die Minibar.“', '„Die Kanne nach links.“', '„Platz lassen für den Kuchen.“'][stufeH(k) - 1];
  return `${teile.length ? `Im Schrank und in der Minibar: ${teile.join(', ')}.` : 'Der Schrank ist leer. Ein Bügel, ein Wäschesack, Platz.'} An der Tür klebt Hildegards Zettel: ${zettel} ${auftragText(k)}`.trim();
}
function zimmerbuffet(k) {
  const p = P(k);
  let rest = 12;
  p.lager = p.lager.map(([d, n, t]) => { const x = Math.min(n, rest); rest -= x; return [d, n - x, t]; }).filter(e => e[1] > 0);
  k.s.flags['liegen-lager'] = summe(p); delete k.s.flags['liegen-h-finale']; // das nächste erst nach dem nächsten Kuchen
  wirke({ satt: 80, laune: 15, erholung: 10, ruf: { familie: 5 }, sats: 2000, sammle: { 'liegen-hamster': 'liegen-h-buffet' }, zaehle: 'liegen-zimmerbuffet', tagebuch: 'Hildegards Zimmerbuffet in 3102. Es gab alles, was unten seit Tagen fehlt. Ohne Schlange.' }, k);
  sag(k, teamSagt(k));
}
const TELEFON = [{ sagt: k => (summe(P(k)) >= 12 ? ['„Junge! Der Schrank ist voll. Das ist kein Grund aufzuhören. Das ist ein Grund für einen zweiten Schrank.“'] : ['„Junge! Gut, dass du anrufst. Am Buffet liegen Brötchen. Auf dem Zimmer liegen keine. Fällt dir etwas auf?“', '„Du rufst an? Dann hast du Zeit. Dann kannst du auch gehen.“', '„Der Aufschnitt war gut. Der von gestern nicht mehr.“', '„Die Kanne! Denk an die Kanne. Und an den Deckel.“', '„Ich sage nur: Kuchen.“'])[summe(P(k)) >= 12 ? 0 : stufeH(k) - 1], wahl: [
  { text: 'Was soll ich holen?', sagt: k => { const m = mahlJetzt(k) || (k.l.min < 630 ? 'frueh' : 'abend'); return `„Zum ${MAHL[m].name}: ${liste(soll(k, m))}. ${mahlJetzt(k) ? 'Jetzt. Das Buffet ist offen.' : 'Wenn das Buffet aufmacht. Nicht vorher, nicht nachher.'}“`; } },
  { text: 'Wie stehe ich da?', sagt: k => { const m = k.s.merk['familie-hildegard'] || {}; return `„${m.lieferung || 0} Lieferungen. ${m.erwischt ? `${m.erwischt} Mal erwischt. Das merke ich mir.` : 'Nie erwischt. Bisher.'} ${m.verpasst ? `${m.verpasst} Mal nichts gebracht. Das merke ich mir auch.` : ''}“`; } },
  { text: 'Wo ist die Thermoskanne?', wenn: k => stufeH(k) >= 4 && !hat(k.s, 'liegen-thermoskanne') && !hat(k.s, 'liegen-kanne-voll') && !im(P(k), 'liegen-kanne-voll'), sagt: '„Im Schrank, oben links. Mit Deckel. Bring sie voll zurück.“', wirkung: { gib: { 'liegen-thermoskanne': 1 } } },
  { text: 'Ich mach das nicht mehr.', sagt: '„So. Dann esse ich eben trocken Zwieback. Macht ja nichts.“ Sie legt nicht auf. Sie wartet.', wirkung: { ruf: { familie: -1 }, laune: -3 } },
  { text: 'Auflegen' }] }];
const LAGER = [{ id: 'lager', sagt: lagerText, wahl: [
  { text: 'Einlagern', wenn: k => last(k.s) > 0, wirkung: k => liefere(k, false), weiter: 'lager', dauert: 3 },
  { text: 'Ein Brötchen herausnehmen', wenn: k => im(P(k), 'liegen-broetchen') > 0 && hat(k.s, 'liegen-broetchen') < 6, sagt: 'Eins weniger. Hildegard führt Buch. Im Kopf.', weiter: 'lager',
    wirkung: k => { const p = P(k), e = p.lager.find(x => x[0] === 'liegen-broetchen'); e[1]--; p.lager = p.lager.filter(x => x[1] > 0); k.s.flags['liegen-lager'] = summe(p); if (p.auf?.ist['liegen-broetchen']) p.auf.ist['liegen-broetchen']--; gib(k.s, 'liegen-broetchen', 1); } },
  { text: 'Trinkgeld aufs Kopfkissen legen (200 Sats)', wenn: { einmal: 'liegen-kissen' }, zeige: 'immer', sperre: 'Heute liegt schon etwas auf dem Kissen.', kostet: { sats: 200 }, pleite: 'Dafür reicht es gerade nicht.', sagt: 'Zwei Scheine aufs Kissen. Die Putzkolonne sieht ab jetzt nur noch das Kissen.', wirkung: { einmal: 'liegen-kissen', flag: { 'liegen-abt-putzkolonne': '+3', 'liegen-funk': '+1' } } },
  { text: 'Zimmerbuffet eröffnen', wenn: k => !!k.s.flags['liegen-h-finale'] && summe(P(k)) >= 8, sagt: 'Hildegard deckt das Bett. Als Tisch. Sie hat an alles gedacht, sogar an die Reihenfolge der Schlange: sie zuerst.', wirkung: zimmerbuffet, dauert: 60 },
  { text: 'Hildegard anrufen', tun: { rede: { id: 'liegen-telefon', name: 'Hildegard am Zimmertelefon', gesicht: 'hildegard', rede: TELEFON } } },
  { text: 'Schrank zu' }] }];
const lagerPunkt = (n, wenn, bild) => ({ id: `liegen-lager-${n}`, ort: '@zimmer', at: [4, 22.6], name: 'Vorratsschrank', bild: `ibiza-welt/liegen/${bild}`, ohneZeichen: true, wenn, rede: LAGER });
export const minute = k => { auftrag(k); };

// ---------- Daten für das Paket ----------
const schmuggel = (name, text, r, tempo, form, farbe) => ({ form: 'weg', name, text, ziel: '@zimmer', waechter: ['kellner', 'putzkolonne', 'security'], r, tempo, traegt: { form, farbe },
  start: { zaehle: 'liegen-los' }, erwischt: { merke: { brot: '+1' }, zaehle: 'liegen-gestellt' }, erwischtText: 'Jemand vom Personal stellt sich in den Weg.', geschafft: k => liefere(k, true), abbruch: { laune: -1 } });
// Hildegard selbst, wo sie auch steht (Figur von familie): Auftrag, Stand der Dinge
const VOR_ORT = { figur: 'familie-hildegard', wahl: [{ text: 'Was soll aufs Zimmer?', weiter: 'liegen-hildegard' }], rede: [{ id: 'liegen-hildegard', nur: true, sagt: TELEFON[0].sagt, wahl: [
  ...TELEFON[0].wahl.slice(0, 2),
  { text: 'Taschen zeigen', wenn: k => last(k.s) > 0, sagt: k => `„${last(k.s) >= 8 ? 'Sehr gut. Und jetzt lauf, als hättest du nichts.' : 'Das ist alles? Damit kommt man nicht mal bis zum Mittag.'}“ Sie zieht dir das Hemd gerade.`, wirkung: k => wirke({ laune: 2, ...(k.s.einmal['liegen-gerade'] !== k.l.tag && { einmal: 'liegen-gerade', ruf: { familie: 1 }, zustand: { 'liegen-gerade': 60 } }) }, k) },
  { text: 'Später, Mutter' }] }] };
export const hamstern = {
  anhang: [VOR_ORT],
  dinge: {
    'liegen-broetchen': { name: 'Brötchen', text: 'Vom Buffet. Offiziell nicht.', stapel: 6, bild: 'ibiza-welt/liegen/broetchen', benutzen: { wirkung: { satt: 12, dauert: 5 }, sagt: 'Trocken.' } },
    'liegen-butter': { name: 'Butter', text: 'Zehn Gramm in Gold. Schmilzt in der Hosentasche.', stapel: 8, bild: 'ibiza-welt/liegen/butter', benutzen: { wirkung: { satt: 3, laune: -1 }, sagt: 'Pur. Warum.' } },
    'liegen-aufschnitt': { name: 'Aufschnitt', text: 'In einer Serviette. Die Serviette hat aufgegeben.', stapel: 4, bild: 'ibiza-welt/liegen/aufschnitt', benutzen: { wirkung: { satt: 9, dauert: 3 }, sagt: 'Warm. Das war er vorher nicht.' } },
    'liegen-obst': { name: 'Obst', text: 'Eine Banane. Für morgen.', stapel: 6, bild: 'ibiza-welt/liegen/obst', benutzen: { wirkung: { satt: 7, laune: 1, dauert: 3 }, sagt: 'Gesund. Fällt hier auf.' } },
    'liegen-kuchen': { name: 'Ganzer Kuchen', text: 'Ein ganzer. Er passt in keine Hosentasche der Welt.', stapel: 1, bild: 'ibiza-welt/liegen/kuchen', benutzen: { wirkung: { satt: 45, laune: 6, dauert: 30 }, sagt: 'Ein ganzer Kuchen. Allein. Hildegard darf das nie erfahren.' } },
    'liegen-thermoskanne': { name: 'Thermoskanne', text: 'Hildegards. Leer. Das ist der Fehler.', stapel: 1, bild: 'ibiza-welt/liegen/thermoskanne' },
    'liegen-kanne-voll': { name: 'Thermoskanne, voll', text: 'Kaffee vom Buffet. Heiß bis morgen, sagt Hildegard.', stapel: 1, bild: 'ibiza-welt/liegen/thermoskanne', benutzen: { wirkung: { kater: -15, erholung: 2, gib: { 'liegen-thermoskanne': 1 }, dauert: 15 }, sagt: 'Ausgetrunken. Die Kanne ist wieder leer. Das ist wieder der Fehler.' } },
    'liegen-tuete': { name: 'Papiertüte', text: 'Vom Brotwagen. Macht aus einer Hosentasche ein Lager. Und aus dir einen Verdächtigen.', stapel: 1, bild: 'ibiza-welt/liegen/tuete' },
    'liegen-beutel': { name: 'Hildegards Stoffbeutel', text: 'Mit Aufdruck einer Apotheke. Sechs Brötchen passen hinein, sagt sie. Sie hat es ausprobiert.', stapel: 1, bild: 'ibiza-welt/liegen/beutel' },
    'liegen-handtasche': { name: 'Hildegards Handtasche', text: 'Nicht nur zum Tragen da. In Hildegards Handtasche schaut keiner zweimal.', stapel: 1, platz: 'hand', zeichne: { form: 'tasche', farbe: '#8A5D36' }, bild: 'ibiza-welt/liegen/handtasche' },
  },
  zustaende: {
    'liegen-durchgewinkt': { gruppe: true, name: 'Durchgewinkt', art: 'gut' },
    // Ereignisse von weltlauf: Bei Stromausfall und Feueralarm guckt niemand auf Brötchen
    'liegen-abgelenkt': { name: 'Keiner guckt', art: 'gut', wenn: { ereignis: ['weltlauf-stromausfall', 'weltlauf-feueralarm'] }, blick: 0.35, tagebuch: 'Alle hatten etwas anderes zu tun. Der Brotkorb stand allein da.', sprueche: { hildegard: ['Junge! Jetzt! Jetzt guckt keiner!'], christian: ['Antizyklisch handeln. Alle raus, wir rein.'] } },
    'liegen-gerade': { gruppe: true, name: 'Von Hildegard zurechtgezupft', art: 'gut', blick: 0.85 },
    'liegen-unter-aufsicht': { gruppe: true, name: 'Am Buffet unter Beobachtung', art: 'schlecht', sprueche: { alle: ['Der Kellner am Brotkorb guckt schon wieder.'], hildegard: ['Der guckt nur. Greif zu.'] } },
  },
  punkte: [
    ...STATIONEN.map(stationPunkt),
    lagerPunkt(0, { flag: { 'liegen-lager': { bis: 0 } } }, 'lager-0'), lagerPunkt(1, { flag: { 'liegen-lager': [1, 7] } }, 'lager-1'), lagerPunkt(2, { flag: { 'liegen-lager': [8, 19] } }, 'lager-2'), lagerPunkt(3, { flag: { 'liegen-lager': 20 } }, 'lager-3'),
    { id: 'liegen-lager-minibar', ort: '@zimmer', platz: 'minibar', passiv: true, wenn: { flag: { 'liegen-lager': 12 } }, bild: 'ibiza-welt/liegen/stapel' },
    { id: 'liegen-lager-balkon', ort: '@zimmer', platz: 'balkon', passiv: true, wenn: { flag: { 'liegen-lager': 30 } }, bild: 'ibiza-welt/liegen/stapel' },
  ],
  aktivitaeten: {
    'liegen-schmuggeln': schmuggel('Brötchen schmuggeln', 'Aufs Zimmer. Zügig, aber nicht so, dass es zügig aussieht.', 3, 1, 'broetchen', '#E0A860'),
    'liegen-schmuggeln-tuete': schmuggel('Mit der Tüte aufs Zimmer', 'Die Tüte knistert. Jeder Kellner hört Papier auf zwanzig Meter.', 4.5, 0.85, 'tuete', '#E8D8B0'),
    'liegen-schmuggeln-kuchen': schmuggel('Ein ganzer Kuchen unterwegs', 'Ein Kuchen hat keine unauffällige Seite.', 6, 0.75, 'teller', '#C98A4A'),
  },
  wachen: [{ id: 'liegen-brotwache', name: 'Personal', tags: ['kellner', 'security', 'putzkolonne'], wenn: k => last(k.s) > 2 && !k.orte.has(k.s.flags.zimmer) && hatEs(k), ausser: { zustand: 'liegen-durchgewinkt' }, r: 7, frist: 1.2, pause: 45, ruft: 'Moment mal. Was ist das da?', folge: { rede: AUSREDEN } }],
  sammlungen: { 'liegen-hamster': { name: 'Hildegards Vorratsbuch', text: 'Was es aufs Zimmer geschafft hat. Sie führt es. Im Kopf, und hier.', eintraege: [
    { id: 'liegen-h-erste', name: 'Erste Lieferung', text: 'Das erste Brötchen im Schrank. „Na bitte.“', hinweis: 'Etwas vom Buffet aufs Zimmer bringen.' },
    { id: 'liegen-h-butter', name: 'Butter', text: 'Butter in der Minibar. Neben dem Wasser für 90 Sats.', hinweis: 'Hildegard wird Butter wollen.' },
    { id: 'liegen-h-aufschnitt', name: 'Aufschnitt', text: 'In einer Serviette, die ihr Bestes gegeben hat.', hinweis: 'Ab dem dritten Tag.' },
    { id: 'liegen-h-kanne', name: 'Die Thermoskanne', text: 'Voll. Sechs Leute haben an der Maschine gewartet.', hinweis: 'Hildegard hat eine Kanne. Sie ist leer.' },
    { id: 'liegen-h-kuchen', name: 'Ein ganzer Kuchen', text: 'Ein ganzer. Durch die Lobby.', hinweis: 'Das größte Ding.', geheim: true },
    { id: 'liegen-h-lauf', name: 'In einem Gang', text: 'Vom Buffet bis zum Zimmer, und keiner hat es gesehen.', hinweis: 'Ohne Zwischenfall aufs Zimmer.' },
    { id: 'liegen-h-ausrede', name: 'Rausgeredet', text: 'Erwischt, und trotzdem weitergegangen.', hinweis: 'Wer gestellt wird, muss reden können.' },
    { id: 'liegen-h-warm', name: 'Noch warm', text: 'Vom Brotwagen vor der Küche. Hildegard hat es sofort gemerkt.', hinweis: 'Es gibt wärmere Brötchen als die im Korb.' },
    { id: 'liegen-h-dutzend', name: 'Ein Dutzend', text: 'Zwölf Teile im Schrank. Er geht noch zu.', hinweis: 'Das Lager wächst.' },
    { id: 'liegen-h-buffet', name: 'Zimmerbuffet', text: 'Viertel vor sechs, Zimmer 3102. Ohne Schlange.', hinweis: 'Wofür das alles.', geheim: true }],
    belohnung: [{ ab: 3, text: 'Drei Einträge: Hildegards Stoffbeutel', wirkung: { gib: { 'liegen-beutel': 1 } } }, { ab: 6, text: 'Sechs Einträge', wirkung: { sats: 3000 } }, { alle: true, text: 'Alles: Hildegards Handtasche', wirkung: { gib: { 'liegen-handtasche': 1 }, trage: 'liegen-handtasche' } }] } },
  ansagen: [{ phase: ['fruehstueck', 'abendessen'], text: ansage }],
  nacht: [
    { wenn: { heute: { 'liegen-auftrag': 1 } }, wirkung: stufeHoch },
    { wenn: { flag: 'liegen-verwarnung' }, wirkung: { flag: { 'liegen-verwarnung': '-1' } } },
  ],
  sprueche: [
    { wenn: k => last(k.s) > 0, wer: 'christian', sagt: 'Lauf normal. Wer rennt, hat Brötchen.' },
    { wenn: k => last(k.s) > 0, wer: 'hildegard', sagt: 'Junge, halt dich gerade. Dann beult es weniger.' },
    { wenn: k => last(k.s) > 0, wer: 'micha', sagt: 'In eine PS3 passen vier Brötchen. Hab ich getestet.' },
    { wenn: k => last(k.s) > 0, wer: 'viktor', sagt: 'Ich trag nichts. An mir kommt keiner so nah ran, dass er es merkt.' },
    { wenn: { flag: { 'liegen-lager': 12 }, ort: '@zimmer' }, wer: 'ramona', sagt: 'Der Schrank ist voll mit Brötchen. Wo hänge ich jetzt die neuen Sachen hin?' },
    { wenn: { flag: { 'liegen-lager': 12 }, ort: '@zimmer' }, wer: 'christian', sagt: 'Das ist kein Schrank mehr. Das ist ein Depot. Plus 70 Prozent seit Montag.' },
  ],
  // Für die Prüfung des Rahmens sichtbar: woher die Dinge kommen (Stationen) und welche Einträge der Code vergibt (liefere, zimmerbuffet)
  daten: { zupft: { zustand: ['liegen-gerade', 'liegen-unter-aufsicht', 'liegen-durchgewinkt'] }, stationen: STATIONEN, vergibt: { sammle: { 'liegen-hamster': ['liegen-h-erste', 'liegen-h-butter', 'liegen-h-aufschnitt', 'liegen-h-kanne', 'liegen-h-kuchen', 'liegen-h-lauf', 'liegen-h-warm', 'liegen-h-dutzend', 'liegen-h-buffet'] } } },
};
