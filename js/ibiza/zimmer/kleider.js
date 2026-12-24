// Ibiza-Welt, Paket „zimmer“: Kleidung hat Folgen, und zwar für den, der sie trägt. Wer im Kittel steckt, wird um Hilfe gebeten, ob er will oder
// nicht. Wer im Bademantel zum Essen kommt, wird darauf angesprochen. Einen Hut kann man einem Engländer verkaufen, und wer ohne Hut in der Sonne
// war, hört es abends. Gemeint ist immer der Träger, auch wenn man gerade einen anderen steuert.
import { hat, traegt, nimm, wirke, als, ziele, chance, leibVon, rufname } from '../kern.js';
import { RUETHERS } from '../../data.js';
import { m, setze, sag, merkeAn, ding } from './gemein.js';
import { KLEIDUNG } from './shops.js';

const KITTEL = [{ tag: 'kittel' }], BADEMANTEL = ['zimmer-bademantel', 'gaeste-bademantel'], HUT = [{ tag: 'sonnenschutz' }];
const wer = (k, was) => ziele(k).find(p => als(k.s, p, () => was.some(x => traegt(k.s, x)))) || null;
const rot = { zustand: { betrunken: -0.3, voll: -0.5 } }; // betrunken trägt es sich schlecht
// Je Rüther ein Gespräch: Der Träger entscheidet, was gesagt wird und wie gut es geht
const jeTraeger = (was, f) => RUETHERS.map(r => ({ wenn: k => wer(k, was) === r.id, ...f(r.id, rufname(r.id)) }));
const trifft = (p, w) => k => wirke(w, { ...k, fuer: [p] });
// Der Träger versucht es: gut | schlecht = [Text, Wirkung], beides trifft ihn
const versuch = (p, basis, gut, schlecht) => ({ wirkung: k => { const [t, w] = als(k.s, p, () => k.rng() < chance({ basis, ...rot }, k)) ? gut : schlecht; wirke(w, { ...k, fuer: [p] }); k.zt = t; }, sagt: k => k.zt });
const ablegen = p => k => { wirke({ lege: 'oben' }, { ...k, fuer: [p] }); merkeAn(k); }; // hinter der Garderobe, nicht mitten im Gang

// ---------- Kittel: Das Haus hält einen für Personal ----------
// Rüther → Geschick, was er dazu sagt, was für ihn dabei herausspringt
const HELFER = {
  christian: [0.5, 'Vice President, und jetzt das. Gut.', { sats: 200 }], hildegard: [0.95, 'Gib her. Ihr macht das ja falsch.', { ruf: { personal: 1 } }], viktor: [0.4, 'Unter Protest. Und nur trocken.', { laune: 2 }],
  ramona: [0.7, 'Und was ist für mich drin?', { sats: 400 }], micha: [0.5, 'Krieg ich dafür das Personal-WLAN?', { laune: 5 }] };
const BITTEN = [
  { kurz: 'wasser', tags: ['kellner'], orte: ['kind:restaurant'], ruft: 'Kollege! Tisch neun wartet auf Wasser!', sagt: n => `Der Kellner drückt ${n} ein Tablett in die Hand. „Tisch neun. Vier Gläser. Ohne Pfütze.“`, min: 10,
    gut: 'Vier Gläser, kein Tropfen daneben. Tisch neun gibt Trinkgeld.', schlecht: 'Drei Gläser stehen. Das vierte steht in einer Handtasche.', pech: { ton: 'glas' } },
  { kurz: 'handtuecher', tags: ['putzkolonne'], ruft: 'Du! Zimmer 4107 braucht Handtücher!', sagt: n => `Ein Stapel landet auf ${n}s Armen. „4107. Zweimal klopfen. Nicht reinschauen.“`, min: 15,
    gut: 'Geklopft, gewartet, nicht reingeschaut. Ein Handtuch ist übrig.', schlecht: 'Reingeschaut. Das hätte wirklich nicht sein müssen.', lohn: { gib: { handtuch: 1 } } },
  { kurz: 'gast', tags: ['englaender'], ruft: 'Excuse me! Two towels and a beer!', sagt: n => `Er winkt ${n} heran, ohne hinzusehen. „Two towels, one beer. Quick, yes?“`, min: 10, kreis: 'englaender',
    gut: '„Cheers, mate.“ Er gibt Trinkgeld. Für ein Bier, das nichts kostet.', schlecht: 'Er wollte zwei Handtücher und ein Bier. Bekommen hat er zwei Bier. Er beschwert sich nicht.', pech: { ruf: { englaender: 3 } } },
  { kurz: 'koffer', tags: ['page', 'rezeption'], orte: ['kind:lobby', 'vorfahrt-palace'], ruft: 'Zwei Koffer für White Island. Zügig, bitte!', sagt: n => `Zwei Koffer stehen vor ${n}. „Der große ist der leichte.“ Das stimmt nicht.`, min: 20,
    gut: 'Beide Koffer sind drüben. Der Besitzer verneigt sich ein bisschen.', schlecht: 'Ein Koffer ist drüben. Der andere ist Treppe gefahren.', pech: { effekt: { art: 'bebt', gruppe: true } } }];
const bitte = B => ({ id: `zimmer-kittel-${B.kurz}`, nebenbei: true, name: 'Personal', tags: B.tags, ...(B.orte && { orte: B.orte }), wenn: k => !!wer(k, KITTEL) && (k.s.heute.n['zimmer-kittel-gerufen'] || 0) < 2, r: 5, frist: 0.8, pause: 60, ruft: B.ruft,
  folge: { ruf: { zaehle: 'zimmer-kittel-gerufen' }, rede: jeTraeger(KITTEL, (p, n) => { const [basis, ja, extra] = HELFER[p], kreis = B.kreis || 'personal'; return { sagt: B.sagt(n), wahl: [
    { text: `„${ja}“ (helfen, ${B.min} Minuten)`, dauert: B.min, ...versuch(p, basis,
      [B.gut, [{ wirkung: { sats: 200, ruf: { [kreis]: 2 }, erholung: -3, zaehle: 'zimmer-ausgeholfen', ...B.lohn, tagebuch: `${n} im Kittel, wieder für Personal gehalten. Diesmal mit Trinkgeld.` } }, { wirkung: extra },
        { wenn: { zaehler: { 'zimmer-ausgeholfen': 3 }, nie: 'zimmer-aushilfe' }, wirkung: { nie: 'zimmer-aushilfe', gib: { 'zimmer-gutschein': 1 }, tagebuch: 'Aushilfe des Monats. Es gab einen Gutschein und kein Gehalt.', sagt: 'Aushilfe des Monats! Ein Gutschein fürs Spa.' } }]],
      [B.schlecht, [{ wirkung: { laune: -2, erholung: -3, ruf: { personal: -1 }, zaehle: 'zimmer-verholfen' } }, { wirkung: B.pech }]]) },
    { text: `${n} zieht den Kittel aus`, wirkung: ablegen(p), sagt: `${n} ist wieder Gast. Sofort fragt jemand, ob alles recht ist.` },
    { text: '„Ich arbeite hier nicht.“', wirkung: { ruf: { [kreis]: -1 } }, sagt: 'Ein Blick auf den Kittel. „Das sagen alle in der ersten Woche.“' }] }; }) } });

// ---------- Bademantel am Tisch ----------
const REDET = { christian: 0.4, hildegard: 0.5, viktor: 0.65, ramona: 0.6, micha: 0.3 };
const BADEGAST = { id: 'zimmer-bademantel-tisch', nebenbei: true, name: 'Kellner', tags: ['kellner', 'maitre'], orte: ['kind:restaurant'], wenn: k => !!wer(k, BADEMANTEL), r: 5, frist: 0.8, pause: 60, ruft: 'Im Bademantel? Das hier ist ein Restaurant.',
  folge: { ruf: { ruf: { personal: -1 } }, rede: jeTraeger(BADEMANTEL, (p, n) => ({ sagt: `Er sieht ${n} an. Dann den Gürtel. Dann wieder ${n}. „Essen aufs Zimmer kostet nichts extra.“`, wahl: [
    { text: `${n} legt den Bademantel ab`, dauert: 3, wirkung: [{ wirkung: ablegen(p) }, { wirkung: { ruf: { personal: 2 } } }], sagt: `Der Bademantel hängt am Haken. ${n} bekommt eine Serviette. Eine große.` },
    { text: '„Das ist Leinen.“', ...versuch(p, REDET[p], ['Er fühlt am Kragen. „Leinen. Natürlich.“ Der Nachtisch geht aufs Haus.', { laune: 5, satt: 8, ruf: { personal: 1 } }], [`„Das ist Flausch. Mit Wappen. Mit unserem.“ Ab jetzt dauert für euch alles etwas länger.`, { laune: -2, zustand: { 'gastro-gemerkt': 60 } }]) },
    { text: 'Trinkgeld (200 Sats)', kostet: { sats: 200 }, pleite: 'Dafür reichen die Sats nicht.', zeige: 'immer', sagt: 'Jetzt sieht er einen sehr eleganten Mantel.', wirkung: { ruf: { personal: 2 }, zaehle: 'trinkgeld' } }] })) } };

// ---------- Der Hut ist gefragt ----------
const hutVon = (k, p) => { const id = leibVon(k.s, p).an.kopf; return ding(id)?.tags?.includes('sonnenschutz') ? id : null; }, preis = (k, p) => Math.round((KLEIDUNG[hutVon(k, p)]?.preis || 500) * 0.012) * 100;
const hutWeg = (p, w) => k => als(k.s, p, () => { const id = hutVon(k, p); if (id && nimm(k.s, id, 1)) wirke({ ruf: { englaender: 2 }, tagebuch: `${rufname(p)}: ${ding(id).name} an einen Engländer abgegeben. Die Sonne freut sich.`, ...w(k, id) }, k); });
const HANDEL = { id: 'zimmer-hut-handel', nebenbei: true, name: 'Engländer', tags: ['englaender'], wenn: k => k.karte === 'out' && !!k.l.wetter.schoen && k.l.min >= 600 && k.l.min < 1020 && !!wer(k, HUT), r: 4, frist: 0.8, pause: 60, ruft: 'Nice hat, mate! Wanna sell it?',
  folge: { rede: jeTraeger(HUT, (p, n) => ({ sagt: `Er hat die Farbe eines Hummers und zeigt auf ${n}s Kopf. „That one. How much?“`, wahl: [
    { text: k => `Verkaufen (${preis(k, p)} Sats)`, wirkung: k => { const n = preis(k, p); hutWeg(p, () => ({ sats: n }))(k); }, sagt: `Der Hut geht. Die Sonne kommt. ${n} blinzelt.` },
    { text: 'Tauschen: vier Dosenbier', wirkung: hutWeg(p, () => ({ gib: { dosenbier: 4 } })), sagt: `Vier Dosen, ein Hut. ${n} steht ab jetzt in der Sonne.` },
    { text: 'Der Hut bleibt auf', wirkung: { laune: 1 }, sagt: 'Er nickt. Er wird noch etwas röter.' }] })) } };

export const wachen = [...BITTEN.map(bitte), BADEGAST, HANDEL];

// ---------- Wer ohne Hut in der Sonne war, hört es abends ----------
const ROT = 60, ABENDS = 19 * 60 + 25, /* um 19 Uhr reden schon alle */ hutlos = p => `zimmer-hutlos-${p}`;
const namen = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0]);
export function minute(k) {
  const s = k.s, alle = k.alle?.length ? k.alle : ziele(k), sprich = (l, sagt) => { const v = alle.find(p => p === 'hildegard' && !l.includes(p)) || alle.find(p => !l.includes(p)) || l[0]; wirke({ sprich: { wer: v, sagt } }, k); return v; };
  if (k.karte === 'out' && k.l.wetter.schoen && k.l.min < ABENDS) {
    for (const p of alle) if (leibVon(s, p).werte.sonne >= ROT && !hutVon(k, p)) s.heute.n[hutlos(p)] = 1;
    const brav = String(m(k, 'hut-morgen') || '').split(',').filter(p => alle.includes(p) && hutVon(k, p)); // versprochen war: morgen mit Hut
    if (brav.length && s.einmal['zimmer-abendrot'] !== k.l.tag && s.einmal['zimmer-abendrot'] != null && k.l.min >= 600) { setze(k, 'hut-morgen', null); sprich(brav, `${namen(brav.map(rufname))} mit Hut. Dass ich das noch erlebe.`); wirke({ laune: 4, ruf: { familie: 1 } }, k); }
  }
  if (k.l.min < ABENDS || s.einmal['zimmer-abendrot'] === k.l.tag) return;
  const l = alle.filter(p => s.heute.n[hutlos(p)]), wieder = l.some(p => String(m(k, 'hut-morgen') || '').split(',').includes(p)), n = namen(l.map(rufname));
  s.einmal['zimmer-abendrot'] = k.l.tag; setze(k, 'hut-morgen', l.join(','));
  if (!l.length) return;
  const dabei = Object.keys(s.tasche).some(id => ding(id)?.tags?.includes('sonnenschutz') && hat(s, id));
  const ruf = l.length > 2 ? 'Ihr da' : n, v = sprich(l, alle.length === l.length ? (l.length > 1 ? 'Wir glühen alle. Morgen mit Hut.' : 'Mein Gesicht glüht. Morgen mit Hut.') : wieder ? `${ruf}! Schon wieder ohne Hut!` : dabei ? `${ruf}! Der Hut war in der Tasche!` : `${ruf}! Rot wie Hummer. Morgen mit Hut.`);
  wirke({ laune: wieder ? -4 : -2, ...(wieder && { ruf: { familie: -1 } }), ...(v === 'hildegard' && !l.includes(v) && { sonne: -12 }), tagebuch: `Ohne Hut in der Sonne: ${n}. Abends gab es ${v === 'hildegard' && !l.includes(v) ? 'Quark und ' : ''}einen Vortrag.` }, { ...k, fuer: l });
  if (v === 'hildegard' && !l.includes(v)) sag(k, `Hildegard hat Quark dabei. ${n} ${l.length > 1 ? 'kühlen' : 'kühlt'} ab.`);
}
