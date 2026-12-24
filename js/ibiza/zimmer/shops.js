// Ibiza-Welt, Paket „zimmer“, Punkt 10: Shops. Kleidung, die man trägt und sieht, Sonnenschutz, Souvenirs mit Nutzen oder Pointe,
// Dinge zum Verschenken; Feilschen, Umtausch, Angebot des Tages. Jeder Laden hat sein eigenes Sortiment.
import { hat, traegt, traeger, nimm, wirke, rnd, satsJeEuro, ziele, als } from '../kern.js';
import { m, setze, sag, schenke, imFach } from './gemein.js';

const B = 'ibiza-welt/zimmer/';
// ---------- Dinge ----------
// Kleidung: platz + tags (feste Merkmale: lange-hose, schick, sonnenschutz, sonnenbrille, badesachen, weiss, kittel; eigen: peinlich) + zeichne.
// preis = Ladenpreis in Sats (für Umtausch und Angebot), laden = wo es hängt.
export const KLEIDUNG = {
  'zimmer-strohhut': { name: 'Strohhut', text: 'Schützt vor Sonne und vor Stil.', platz: 'kopf', tags: ['sonnenschutz'], schutz: { sonne: 0.45 }, zeichne: { form: 'strohhut', farbe: '#F0D48A' }, preis: 600 },
  'zimmer-kappe': { name: 'Kappe „Playa“', text: 'Schirm nach vorn. Nach hinten nur unter Aufsicht.', platz: 'kopf', tags: ['sonnenschutz'], schutz: { sonne: 0.65 }, zeichne: { form: 'kappe', farbe: '#E0634C' }, preis: 400 },
  'zimmer-sombrero': { name: 'Sombrero XXL', text: 'Falsches Land, richtiger Schatten. Passt durch keine Tür gerade.', platz: 'kopf', tags: ['sonnenschutz', 'peinlich'], schutz: { sonne: 0.3 }, zeichne: { bild: `${B}k-sombrero` }, preis: 900 },
  'zimmer-fischerhut': { name: 'Fischerhut', text: 'Sieht nach Angeln aus. Geangelt wird am Buffet.', platz: 'kopf', tags: ['sonnenschutz'], schutz: { sonne: 0.55 }, zeichne: { bild: `${B}k-fischerhut` }, preis: 500 },
  'zimmer-saunahut': { name: 'Saunahut', text: 'Filz. Hält den Kopf kühl, sagt der Saunameister. Er trägt keinen.', platz: 'kopf', tags: ['badesachen'], zeichne: { bild: `${B}k-saunahut` }, preis: 350 },
  'zimmer-sonnenbrille': { name: 'Sonnenbrille', text: 'Macht alles dunkler. Auch den Kater.', platz: 'augen', tags: ['sonnenbrille'], zeichne: { form: 'brille', farbe: '#F2C94C' }, preis: 450 },
  'zimmer-designerbrille': { name: 'Designer-Sonnenbrille', text: 'Kostet mehr als die Minibar. Sieht aus wie die für 450.', platz: 'augen', tags: ['sonnenbrille', 'schick'], zeichne: { form: 'brille', farbe: '#FFFFFF' }, euro: 120, safe: true },
  'zimmer-taucherbrille': { name: 'Taucherbrille', text: 'Unter Wasser sieht man alles. Vor allem Beine.', platz: 'augen', tags: ['badesachen'], zeichne: { bild: `${B}k-taucherbrille` }, preis: 400 },
  'zimmer-hemd': { name: 'Leinenhemd', text: 'Knittert schon beim Ansehen. Gilt hier als schick.', platz: 'oben', tags: ['schick'], zeichne: { bild: `${B}k-hemd`, farbe: '#9FD0EA' }, preis: 900 },
  'zimmer-weisseshemd': { name: 'Weißes Hemd', text: 'Für die Weiße Nacht. Bis zum ersten Rotwein.', platz: 'oben', tags: ['schick', 'weiss'], zeichne: { bild: `${B}k-weisseshemd`, farbe: '#FFFFFF' }, preis: 1000 },
  'zimmer-hawaiihemd': { name: 'Hawaiihemd', text: 'Papageien. Sehr viele Papageien.', platz: 'oben', tags: ['peinlich'], zeichne: { bild: `${B}k-hawaiihemd`, farbe: '#E0634C' }, preis: 700 },
  'zimmer-shirt-insel': { name: 'Souvenir-Shirt „Falsche Insel“', text: 'Aufdruck von der Nachbarinsel. Deshalb halber Preis.', platz: 'oben', tags: ['peinlich'], zeichne: { bild: `${B}k-shirt-insel`, farbe: '#F6E278' }, preis: 500 },
  'zimmer-shirt-70': { name: 'Shirt „Plus 70 Prozent“', text: 'Ein Pfeil nach oben. Christian hat drei davon bestellt.', platz: 'oben', tags: ['peinlich'], zeichne: { bild: `${B}k-shirt-70`, farbe: '#2B3A5C' }, preis: 700 },
  'zimmer-bademantel': { name: 'Bademantel', text: 'Weiß, flauschig, mit Wappen. Außerhalb des Spas eine Aussage.', platz: 'oben', tags: ['badesachen', 'weiss'], zeichne: { bild: `${B}k-bademantel`, farbe: '#FCFAF3' }, preis: 1500 },
  'zimmer-kittel': { name: 'Kittel der Putzkolonne', text: 'Mit Namensschild: „Conchi“. Wer ihn trägt, wird nach dem Weg gefragt.', platz: 'oben', tags: ['kittel'], zeichne: { bild: `${B}k-kittel`, farbe: '#96C8E2' } },
  'zimmer-polo': { name: 'Poloshirt in Hausfarben', text: 'Restposten. Sieht aus wie Dienstkleidung. Ist keine.', platz: 'oben', tags: ['kittel'], zeichne: { bild: `${B}k-polo`, farbe: '#383842' }, preis: 600 },
  'zimmer-sakko': { name: 'Leinensakko', text: 'Für Leute, die im Urlaub Termine haben.', platz: 'oben', tags: ['schick'], zeichne: { bild: `${B}k-sakko`, farbe: '#D6BE96' }, euro: 160, safe: true },
  'zimmer-hose': { name: 'Lange Hose', text: 'Für den Dresscode. Bei 30 Grad eine Charakterfrage.', platz: 'beine', tags: ['lange-hose'], zeichne: { form: 'hose', farbe: '#28282F' }, preis: 800 },
  'zimmer-weissehose': { name: 'Weiße Leinenhose', text: 'Lang, weiß, durchsichtig bei Gegenlicht.', platz: 'beine', tags: ['lange-hose', 'weiss', 'schick'], zeichne: { form: 'hose', farbe: '#FFFFFF' }, preis: 1100 },
  'zimmer-badehose': { name: 'Badehose', text: 'Mit Flamingos. Trocknet nie ganz.', platz: 'beine', tags: ['badesachen'], zeichne: { bild: `${B}k-badehose` }, preis: 500 },
  'zimmer-flipflops': { name: 'Flip-Flops', text: 'Man hört dich kommen.', platz: 'fuss', tags: ['badesachen'], zeichne: { form: 'schuhe', farbe: '#3FC1B0' }, preis: 300 },
  'zimmer-schuhe': { name: 'Lederschuhe', text: 'Geschlossen. Im August.', platz: 'fuss', tags: ['schick'], zeichne: { form: 'schuhe', farbe: '#6B4A2A' }, euro: 90 },
  'zimmer-schirm': { name: 'Regenschirm', text: 'Mit Hotelwappen. Hält den halben Regen ab.', platz: 'hand', schutz: { nass: 0.25 }, zeichne: { form: 'schirm', farbe: '#E0634C' }, preis: 500 },
  'zimmer-schwimmring': { name: 'Schwimmring', text: 'Flamingo. Um den Bauch oder um den Hals, je nach Tagesform.', platz: 'hand', tags: ['badesachen'], zeichne: { bild: `${B}k-schwimmring` }, preis: 450 },
  'zimmer-strandball': { name: 'Strandball', text: 'Hält bis zum ersten Engländer.', platz: 'hand', zeichne: { form: 'ball', farbe: '#F2994A' }, preis: 250 },
};
for (const [id, D] of Object.entries(KLEIDUNG)) D.bild = `${B}i-${id.slice(7)}`; // Symbol für Tasche, Laden und Garderobe (zeichne ist das Stück an der Figur; farbe färbt den Körper beim Sitzen)
const peinlichText = { familie: 'Die Familie schaut. Genommen wird es trotzdem.', kraemer: '„Oh. Das hätten wir auch fast gekauft.“', englaender: '„Cheers, mate!“ Das Geschenk kreist schon.', personal: '„Für mich? Das dürfen wir eigentlich nicht.“ Eingesteckt ist es schnell.' };
export const SACHEN = {
  'zimmer-sonnencreme': { name: 'Sonnencreme LSF 50', text: 'Weiß wie die Wand. Hält drei Stunden, bis zum nächsten Wasser.', stapel: 3, bild: `${B}d-sonnencreme`,
    benutzen: { wirkung: { zustand: { 'zimmer-eingecremt': 180 }, ende: 'zimmer-oel', zaehle: 'zimmer-cremen', dauert: 3 }, sagt: 'Eingecremt. Auch hinter den Ohren.' } },
  'zimmer-sonnenoel': { name: 'Sonnenöl „Tiefenbraun“', text: 'Lichtschutzfaktor 2. Auf der Flasche steht: für Fortgeschrittene.', stapel: 3, bild: `${B}d-sonnenoel`,
    benutzen: { wirkung: { zustand: { 'zimmer-oel': 120 }, ende: 'zimmer-eingecremt', laune: 2, dauert: 3 }, sagt: 'Es brutzelt schon beim Auftragen.' } },
  'zimmer-aftersun': { name: 'After-Sun', text: 'Kühlt. Riecht nach Gurke und Reue.', stapel: 3, bild: `${B}d-aftersun`, benutzen: { wirkung: { sonne: -25, laune: 2, dauert: 3 }, sagt: 'Kalt. Gut. Kalt.' } },
  'zimmer-ohrstoepsel': { name: 'Ohrstöpsel', text: 'Solange sie in der Tasche sind, hört man nachts nichts von nebenan.', bild: `${B}d-ohrstoepsel` },
  'zimmer-kartenhuelle': { name: 'Kartenhülle zum Umhängen', text: 'Sieht nach Kongress aus. Dafür geht die Zimmerkarte nicht mehr verloren.', bild: `${B}d-kartenhuelle` },
  'zimmer-magnet': { name: 'Kühlschrankmagnet', text: 'Ein Flamingo mit Thermometer. Zum Verschenken, wenn jemand in der Nähe steht.', stapel: 5, bild: `${B}d-magnet`, safe: true,
    benutzen: { bleibt: true, wirkung: k => schenke(k, 'zimmer-magnet', 2, peinlichText) } },
  'zimmer-schneekugel': { name: 'Schneekugel', text: 'Ibiza im Schnee. Schütteln hilft der Laune, verschenken dem Ruf.', stapel: 3, bild: `${B}d-schneekugel`, safe: true,
    benutzen: { bleibt: true, wirkung: k => { if (!k.nahe?.(['familie', 'kraemer', 'englaender', 'personal'], 3.5)) { wirke({ laune: 2 }, k); sag(k, 'Es schneit auf Ibiza. Nur hier drin.'); } else schenke(k, 'zimmer-schneekugel', 3, peinlichText); } } },
  'zimmer-esel': { name: 'Plüschesel', text: 'Schaut vorwurfsvoll. Ein Geschenk für Leute, die schon alles haben.', stapel: 2, bild: `${B}d-esel`, safe: true,
    benutzen: { bleibt: true, wirkung: k => schenke(k, 'zimmer-esel', 4, { ...peinlichText, kraemer: '„Der kommt in die Apotheke. Ins Schaufenster.“' }) } },
  'zimmer-postkarte': { name: 'Postkarte', text: 'Pool von oben. Am Balkontisch schreiben, an der Rezeption abgeben.', stapel: 5, bild: `${B}d-postkarte` },
  'zimmer-post': { name: 'Geschriebene Postkarte', text: 'Fehlt nur noch die Rezeption. Die Marke klebt.', stapel: 5, bild: `${B}d-postkarte` },
  'zimmer-linsen': { name: 'Schokolinsen', text: 'Offen. Haltbar bis 2019. Ramona sagt: Die sind noch gut.', stapel: 6, bild: `${B}d-linsen`,
    benutzen: { wirkung: { satt: 2, zufall: [{ p: 0.5, wirkung: { laune: 3, sagt: 'Schmecken nach 2019. Gutes Jahr.' } }, { p: 0.5, wirkung: { laune: -3, sagt: 'Schmecken nach 2019. Und nach Tasche.' } }] } } },
  'zimmer-wasserpistole': { name: 'Wasserpistole', text: 'Grün, undicht. Trifft, wer in der Nähe steht.', bild: `${B}d-wasserpistole`,
    benutzen: { bleibt: true, wirkung: k => {
      const f = k.nahe?.(['familie', 'kraemer', 'englaender', 'personal'], 5);
      if (!f) { wirke({ nass: 8, effekt: { art: 'spritzt', gruppe: true } }, k); return sag(k, 'Niemand da. Der Strahl trifft dich selbst.'); }
      const kreis = ['englaender', 'familie', 'kraemer', 'personal'].find(t => f.tags?.includes(t));
      wirke({ laune: 4, ruf: { [kreis]: kreis === 'englaender' ? 1 : -2 }, merkeBei: { [f.id]: { nass: '+1' } }, effekt: { art: 'spritzt', bei: f.id }, zaehle: 'zimmer-spritzer' }, k);
      sag(k, kreis === 'englaender' ? 'Volltreffer. Die Engländer johlen und wollen auch eine.' : `${f.name || 'Das Opfer'} tropft. Und merkt es sich.`);
    } } },
  'zimmer-seife': { name: 'Hotelseife', text: 'Klein, eingeschweißt, vom Putzwagen. Hildegard sammelt die. Zum Verschenken.', stapel: 12, bild: `${B}d-seife`,
    benutzen: { bleibt: true, wirkung: k => schenke(k, 'zimmer-seife', 1, { familie: '„Die nehm ich mit auf die Schanze. Hast du noch mehr?“' }) } },
  'zimmer-eiswuerfel': { name: 'Becher Eiswürfel', text: 'Aus der Maschine auf dem Flur. In den Nacken oder in die Kühlbox der Engländer.', stapel: 3, bild: `${B}d-eiswuerfel`,
    benutzen: { bleibt: true, wirkung: k => { if (k.nahe?.(['englaender'], 3.5)) return schenke(k, 'zimmer-eiswuerfel', 2, { englaender: '„Ice! Finally!“ Das Bier wird trotzdem warm getrunken.' }); nimm(k.s, 'zimmer-eiswuerfel', 1); wirke({ sonne: -8, laune: 2, kater: -3 }, k); sag(k, 'In den Nacken. Kurz ist alles gut.'); } } },
  'zimmer-gutschein': { name: 'Gutschein der Rezeption', text: 'Entschädigung. Gilt im Zentropia für eine Anwendung oder im Zimmer für ein Frühstück ans Bett.', stapel: 5, bild: `${B}d-gutschein`, safe: true },
  'zimmer-tier': { name: 'Handtuch-Tier', text: 'Vom Bett mitgenommen. Hält die Form, solange niemand duscht. Zum Verschenken.', stapel: 3, bild: `${B}t-schwan`,
    benutzen: { bleibt: true, wirkung: k => schenke(k, 'zimmer-tier', 3, { familie: '„Das hat aber jemand mit Liebe gefaltet.“', englaender: 'Der Schwan bekommt ein Dosenbier in den Flügel.', personal: '„Das ist von uns. Das wissen Sie?“' }) } },
  'zimmer-altekarte': { name: 'Alte Zimmerkarte', text: 'Gesperrt. An der Rezeption gibt es dafür die Gebühr zurück.', bild: `${B}d-altekarte` },
};
export const DINGE = Object.fromEntries([...Object.entries(KLEIDUNG).map(([id, D]) => { const { preis, euro, safe, ...x } = D; return [id, x]; }), ...Object.entries(SACHEN).map(([id, D]) => { const { safe, ...x } = D; return [id, x]; })]);
export const SAFE_DINGE = [...Object.entries(KLEIDUNG), ...Object.entries(SACHEN)].filter(([, D]) => D.safe).map(([id]) => id);
export const LAGERBAR = [...Object.keys(KLEIDUNG), 'dosenbier', 'zimmer-sonnencreme', 'zimmer-magnet', 'zimmer-schneekugel', 'zimmer-esel', 'zimmer-seife', 'zimmer-linsen'];

// ---------- Zustände aus Kleidung und Tuben ----------
export const zustaende = {
  'zimmer-schick': { name: 'Schick', art: 'gut', wenn: { traegt: { tag: 'schick' }, alle: [{ traegt: { tag: 'lange-hose' } }], ohne: ['nass'] }, warte: 0.8, wirkt: { laune: 1 },
    sprueche: { christian: ['So sah ich als Vice President jeden Tag aus.'], hildegard: ['Na also. Geht doch.'], viktor: ['Deutsche Bank ist kein Geringverdiener. Jetzt sieht man es.'], ramona: ['Das Hemd gab es auch in Lachs.'], micha: ['Die Hose hat keine Tasche für den Controller.'] } },
  'zimmer-tourist': { name: 'Tourist', art: 'schlecht', wenn: { traegt: { tag: 'peinlich' } }, warte: 1.15, wirkt: { laune: 3 },
    sprueche: { alle: ['Das trägt man hier so. Sagt der Laden.'], ramona: ['Das gab es auch in Pink. Hab ich auch.'], hildegard: ['So gehst du mir nicht zum Essen.'], christian: ['Das Shirt ist ein Investment. In die Stimmung.'] } },
  'zimmer-getoent': { name: 'Getönt', wenn: { traegt: { tag: 'sonnenbrille' } }, sicht: { hell: 0.86, saett: 0.92 }, sprueche: { viktor: ['Mit Brille erkennt mich an der Börse keiner.'] } },
  'zimmer-flausch': { name: 'Im Bademantel', art: 'gut', wenn: { traegt: 'zimmer-bademantel' }, wirkt: { erholung: 3 }, sprueche: { alle: ['Im Bademantel ist alles ein Spa.'], hildegard: ['Zieh dir was an, Junge.'] } },
  'zimmer-eingecremt': { name: 'Eingecremt', art: 'gut', mal: { sonne: 0.3 }, sprueche: { hildegard: ['Na also. Eingecremt.'] } },
  'zimmer-oel': { name: 'Eingeölt', art: 'schlecht', mal: { sonne: 1.5 }, wirkt: { laune: 2 }, sprueche: { alle: ['Ich glänze. Das ist Absicht.'] } },
  'zimmer-rabatt': { gruppe: true, name: 'Rabatt ausgehandelt', art: 'gut', sprueche: { christian: ['Zwanzig Prozent. Fast wie plus siebzig, nur andersrum.'] } },
};

// ---------- Karten der Läden ----------
// Preis fest in Sats; wer Rabatt ausgehandelt hat (Zustand) oder Stammkunde ist (sechs Stücke in der Garderobe), bekommt einen Teil zurück.
const zurueck = p => [{ wenn: { zustand: 'zimmer-rabatt' }, wirkung: { sats: Math.round(p * 0.2) } }, { wenn: { gesammelt: { 'zimmer-garderobe': 6 } }, wirkung: { sats: Math.round(p * 0.1) } }];
const ware = (id, name, text, preis, wirkung, x = {}) => ({ id: `zimmer-w-${id}`, name, text, preis, ...x, wirkung: [{ wirkung }, ...zurueck(preis)] });
const fehlt = id => k => !hat(k.s, id) && !imFach(k, 'schrank', id) && !imFach(k, 'safe', id);
const kurz = id => id.slice(7);
const nochEins = id => k => hat(k.s, id) + imFach(k, 'schrank', id) + imFach(k, 'safe', id) < Math.max(1, (k.alle || k.team).length); // jedem seins, mehr nicht
// ein Kleidungsstück: für jeden eins zu haben, kommt in die Garderobe (Sammlung), der Kauftag gilt für den Umtausch
const stueck = (id, text = null, x = {}) => { const D = KLEIDUNG[id]; return { id: `zimmer-w-${kurz(id)}`, name: D.name, text: text || D.text, bild: D.bild, ...(D.euro ? { euro: D.euro } : { preis: D.preis }), wenn: nochEins(id), sperre: 'Davon hat schon jeder eins.', ...(['oben', 'beine', 'fuss'].includes(D.platz) && { dauert: 8 }) /* mit Anprobe hinter dem Vorhang */, ...x,
  wirkung: [{ wirkung: { gib: { [id]: 1 }, sammle: { 'zimmer-garderobe': id }, merkeBei: { 'familie-ramona': { einkauf: '+1' } }, zaehle: 'zimmer-kleidung' } }, { wirkung: k => setze(k, `kauf-${kurz(id)}`, k.l.tag + 1) }, ...(D.preis ? zurueck(D.preis) : [])] }; };
const SONNE = [
  ware('sonnencreme', 'Sonnencreme LSF 50', 'Hält drei Stunden. Oder bis zum Pool.', 400, { gib: { 'zimmer-sonnencreme': 1 } }, { bild: `${B}d-sonnencreme` }),
  ware('sonnenoel', 'Sonnenöl „Tiefenbraun“', 'Faktor 2. Die Engländer kaufen es kistenweise.', 200, { gib: { 'zimmer-sonnenoel': 1 } }, { bild: `${B}d-sonnenoel` }),
  ware('aftersun', 'After-Sun', 'Für danach. Es gibt immer ein Danach.', 350, { gib: { 'zimmer-aftersun': 1 } }, { bild: `${B}d-aftersun` }),
];
export const karten = {
  // Boutique im Palace
  'zimmer-huete': { name: 'Hüte', ort: 'shop', text: 'Ein Drehständer. Er quietscht.', warte: 0.4, posten: [stueck('zimmer-strohhut'), stueck('zimmer-kappe'), stueck('zimmer-sombrero')] },
  'zimmer-mode': { name: 'Kleiderständer', ort: 'shop', text: 'Abends gilt in den Restaurants: lange Hose.', warte: 0.4, posten: [stueck('zimmer-hose'), stueck('zimmer-hemd'), stueck('zimmer-badehose'), stueck('zimmer-shirt-insel'), stueck('zimmer-shirt-70')] },
  'zimmer-puppe': { name: 'Schaufensterpuppe', ort: 'shop', text: 'Die Puppe trägt Weiß. Sie hat auch keinen Rotwein.', warte: 0.4, posten: [stueck('zimmer-weisseshemd'), stueck('zimmer-weissehose'), stueck('zimmer-sonnenbrille')] },
  'zimmer-sonnenregal': { name: 'Sonnenregal', ort: 'shop', text: 'Von 50 bis 2. Dazwischen nichts.', warte: 0.3, posten: [...SONNE,
    ware('ohrstoepsel', 'Ohrstöpsel', 'Gegen nebenan. Nebenan ist immer jemand.', 150, { gib: { 'zimmer-ohrstoepsel': 1 } }, { bild: `${B}d-ohrstoepsel`, wenn: fehlt('zimmer-ohrstoepsel'), sperre: 'Hast du schon.' })] },
  'zimmer-souvenirs': { name: 'Souvenirs', ort: 'shop', text: 'Alles mit Flamingo. Flamingos gibt es hier keine.', warte: 0.3, posten: [
    ware('magnet', 'Kühlschrankmagnet', 'Zum Verschenken. Zeigt die Temperatur falsch an.', 200, { gib: { 'zimmer-magnet': 1 } }, { bild: `${B}d-magnet` }),
    ware('schneekugel', 'Schneekugel', 'Ibiza im Schnee.', 350, { gib: { 'zimmer-schneekugel': 1 } }, { bild: `${B}d-schneekugel` }),
    ware('kartenhuelle', 'Kartenhülle zum Umhängen', 'Wer die trägt, verliert seine Zimmerkarte nicht mehr.', 300, { gib: { 'zimmer-kartenhuelle': 1 } }, { bild: `${B}d-kartenhuelle`, wenn: fehlt('zimmer-kartenhuelle'), sperre: 'Hast du schon.' }),
    stueck('zimmer-schirm', 'Für die Tage, an denen der Prospekt lügt.')] },
  'zimmer-postkarten': { name: 'Postkarten', ort: 'shop', text: 'Zwölf Motive. Elfmal der Pool.', warte: 0.3, posten: [
    ware('postkarte', 'Postkarte', 'Mit Marke. Schreiben am Balkontisch.', 100, { gib: { 'zimmer-postkarte': 1 } }, { bild: `${B}d-postkarte` })] },
  'zimmer-spielzeug': { name: 'Spielzeugregal', ort: 'shop', text: 'Für Kinder. Gekauft von Vätern.', warte: 0.3, posten: [
    ware('wasserpistole', 'Wasserpistole', 'Trifft, wer in der Nähe steht.', 400, { gib: { 'zimmer-wasserpistole': 1 } }, { bild: `${B}d-wasserpistole`, wenn: fehlt('zimmer-wasserpistole'), sperre: 'Eine reicht.' }),
    stueck('zimmer-strandball'), ware('esel', 'Plüschesel', 'Schaut, als hätte er die Preise gesehen.', 600, { gib: { 'zimmer-esel': 1 } }, { bild: `${B}d-esel` })] },
  'zimmer-snacks': { name: 'Snacks und Kühlregal', ort: 'shop', text: 'Was es am Buffet gratis gibt, kostet hier.', warte: 0.3, art: 'snack', posten: [
    ware('dose', 'Dosenbier', 'Kalt. Unter Engländern eine Währung.', 200, { gib: { dosenbier: 1 } }),
    ware('sechser', 'Sechserpack Dosenbier', 'Mengenrabatt. Christian nennt es Portfolio.', 1000, { gib: { dosenbier: 6 } }),
    ware('wasser', 'Wasser', 'Still. Hilft gegen gestern.', 80, { kater: -8, satt: 1 }),
    ware('chips', 'Chips', 'Paprika. Machen Durst, das ist das Geschäftsmodell.', 150, { satt: 10, laune: 2 }),
    ware('eis', 'Eis am Stiel', 'Tropft schneller, als man isst.', 150, { laune: 5, sonne: -4, satt: 4 }, { dauert: 8 }),
    ware('linsen', 'Schokolinsen', 'Im Angebot. Auf der Tüte steht 2019.', 120, { gib: { 'zimmer-linsen': 2 } }, { bild: `${B}d-linsen` })] },
  // Shop White Island: Strand
  'zimmer-wi-strand': { name: 'Strandmode', ort: 'shop-wi', text: 'Alles, was nass werden darf.', warte: 0.4, posten: [stueck('zimmer-fischerhut'), stueck('zimmer-flipflops'), stueck('zimmer-hawaiihemd'), stueck('zimmer-polo'),
    ware('strandtuch', 'Strandtuch', 'Ein zweites Handtuch. Am Pool eine Machtfrage.', 700, { gib: { handtuch: 1 } }, { wenn: { nicht: { hat: { handtuch: 3 } } }, sperre: 'Mehr als drei Handtücher trägt keiner.' })] },
  'zimmer-wi-spiel': { name: 'Wasserspielzeug', ort: 'shop-wi', text: 'Aufblasbar, bunt, morgen platt.', warte: 0.3, posten: [stueck('zimmer-taucherbrille'), stueck('zimmer-schwimmring'), stueck('zimmer-strandball', 'Derselbe wie drüben. Hier teurer wäre unverschämt.')] },
  'zimmer-wi-sonne': { name: 'Sonnenregal', ort: 'shop-wi', text: 'Dieselben Tuben wie im Palace. Der Sand ist inklusive.', warte: 0.3, posten: SONNE.map(q => ({ ...q, id: q.id.replace('zimmer-w-', 'zimmer-wi-') })) },
  'zimmer-wi-snacks': { name: 'Kühltruhe', ort: 'shop-wi', text: 'Die Truhe brummt lauter als die Minidisco.', warte: 0.3, art: 'snack', posten: [
    ware('wi-eis', 'Eis am Stiel', 'Wassermelone. Angeblich.', 150, { laune: 5, sonne: -4, satt: 4 }, { dauert: 8 }),
    ware('wi-melone', 'Becher Melone', 'Kalt. Das Gesündeste im Laden.', 200, { satt: 8, kater: -5, laune: 2 }),
    ware('wi-dose', 'Dosenbier', 'Mit Sand am Deckel.', 220, { gib: { dosenbier: 1 } }),
    ware('wi-souvenir', 'Kühlschrankmagnet', 'Hier mit Palme statt Flamingo. Verschenkt sich genauso.', 200, { gib: { 'zimmer-magnet': 1 } }, { bild: `${B}d-magnet` })] },
  // Boutique im Nassau: Preise in Euro
  'zimmer-boutique': { name: 'Boutique im Nassau', ort: 'nassau.boutique', text: 'Preisschilder in Euro. Klein gedruckt.', faktor: 0.02, warte: 0.5, posten: [stueck('zimmer-designerbrille'), stueck('zimmer-sakko'), stueck('zimmer-schuhe')] },
  // Regal am Empfang des Zentropia
  'zimmer-spa-shop': { name: 'Zentropia-Regal', ort: 'spa.empfang', text: 'Alles riecht nach Lavendel. Auch das Preisschild.', warte: 0.4, posten: [stueck('zimmer-bademantel'), stueck('zimmer-saunahut'),
    { ...SONNE[2], id: 'zimmer-w-spa-aftersun' }] },
};

// ---------- Sammlung: Garderobe ----------
export const sammlungen = {
  'zimmer-garderobe': { name: 'Garderobe', text: 'Jedes Kleidungsstück der Anlage, einmal besessen.', bild: `${B}i-hawaiihemd`,
    eintraege: Object.entries(KLEIDUNG).map(([id, D]) => ({ id, name: D.name, text: D.text, bild: D.bild, hinweis: id === 'zimmer-kittel' ? 'Hängt an einem Wagen auf dem Flur.' : D.euro ? 'In der Boutique am Strand. In Euro.' : D.tags?.includes('badesachen') ? 'Am Strand oder im Spa.' : 'In einem der Läden.' })),
    belohnung: [{ ab: 3, text: 'Drei Stücke: Kassenbon-Bonus', wirkung: { sats: 300 } }, { ab: 6, text: 'Sechs Stücke: Stammkunde (10 Prozent zurück)', wirkung: { tagebuch: 'Stammkunde im Laden. Man kennt die Größe.', ruf: { personal: 2 } } },
      { ab: 12, text: 'Zwölf Stücke: zwei Gutscheine', wirkung: { gib: { 'zimmer-gutschein': 2 } } }, { alle: true, text: 'Alles anprobiert', wirkung: { sats: 3000, ruf: { personal: 5 }, tagebuch: 'Die ganze Kollektion. Ramona ist stolz.' } }] },
};

// ---------- Kasse: Feilschen, Umtausch, Beratung ----------
const rat = k => {
  const a = k.s, einem = f => ziele(k).some(p => als(a, p, f)); // sie sieht jeden an
  if (einem(() => a.werte.sonne >= 60 && !traegt(a, { tag: 'sonnenschutz' }))) return ziele(k).length > 1 ? 'Da ist einer schon rot. Hut. Sofort. Hinten rechts.' : 'Sie sind schon rot. Hut. Sofort. Hinten rechts.';
  if (k.l.min >= 17 * 60 && einem(() => !traegt(a, { tag: 'lange-hose' }))) return 'Abends lassen die Restaurants nur lange Hosen rein. Am Kleiderständer.';
  if (einem(() => traegt(a, { tag: 'peinlich' }))) return 'Ehrlich? Das Shirt verkaufen wir. Tragen tut es sonst keiner.';
  if (!hat(a, 'zimmer-sonnencreme')) return 'Sonnencreme. Jeder sagt: brauche ich nicht. Jeder kommt wieder.';
  return 'Sie sind versorgt. Das höre ich mich selten sagen.';
};
const umtausch = Object.entries(KLEIDUNG).filter(([, D]) => D.preis).map(([id, D]) => ({ text: `Umtauschen: ${D.name} (${Math.round(D.preis * 0.7)} Sats zurück)`,
  wenn: k => hat(k.s, id) > traeger(k.s, id).length && m(k, `kauf-${kurz(id)}`) === k.l.tag + 1, wirkung: [{ wirkung: { nimm: { [id]: 1 }, sats: Math.round(D.preis * 0.7), ruf: { personal: -1 } } }, { wirkung: k => setze(k, `kauf-${kurz(id)}`, null) }], sagt: 'Mit Bon, am selben Tag, ungetragen. Dreißig Prozent bleiben hier. Fürs Falten.' }));
const kasse = wer => [
  { wenn: { zeit: ['21:30', '22:00'] }, einmal: 'tag', sagt: 'Wir schließen gleich. Kaufen Sie schnell oder morgen.' },
  { sagt: k => (k.s.merk['familie-ramona']?.n ? 'Sie gehören zu Frau Rüther? Dann wissen Sie ja, wo alles hängt.' : ['Hola. Tüte kostet extra.', 'Nur gucken kostet nichts. Anfassen auch nicht.', 'Die Umkleide ist der Vorhang da hinten.'][Math.floor(rnd(k.l.tag, 5, k.s.merk[wer]?.n || 0) * 3)]), wahl: [
    { text: 'Geht da noch was am Preis?', wenn: { einmal: 'zimmer-feilschen', nicht: { team: 'ramona' } },
      chance: { basis: 0.3, ruf: { personal: 0.01 }, traegt: { schick: 0.12, peinlich: -0.1 }, zustand: { betrunken: -0.15, voll: -0.3, 'zimmer-tiefenentspannt': 0.08 } }, dauert: 3, wirkung: { einmal: 'zimmer-feilschen' },
      gut: { sagt: 'Zwanzig Prozent. Aber Sie haben mich nicht gesehen. Eine Stunde lang.', wirkung: { zustand: { 'zimmer-rabatt': 60 }, tagebuch: 'Im Laden zwanzig Prozent herausgehandelt.' } },
      schlecht: { sagt: 'Die Preise macht die Zentrale. Die Zentrale kennt keinen Spaß.', wirkung: { laune: -2 } } },
    { text: 'Ramona verhandeln lassen', wenn: { einmal: 'zimmer-feilschen', team: 'ramona' }, chance: { basis: 0.7, traegt: { peinlich: -0.1 } }, dauert: 10, wirkung: { einmal: 'zimmer-feilschen' },
      gut: { sagt: 'Ramona zeigt ihre Kundenkarte. Die Kasse seufzt. Zwanzig Prozent, zwei Stunden lang.', wirkung: { zustand: { 'zimmer-rabatt': 120 }, ruf: { familie: 1 }, tagebuch: 'Ramona hat verhandelt. Der Laden hat verloren.' } },
      schlecht: { sagt: 'Ramona verhandelt. Am Ende hat sie selbst drei Tüten. Rabatt gab es keinen.', wirkung: { sats: -300, gib: { 'zimmer-linsen': 1 } } } },
    ...umtausch,
    { text: 'Kann ich etwas umtauschen?', sagt: 'Am Tag des Kaufs, mit Bon, nicht am Leib. Dreißig Prozent bleiben hier.' },
    { text: 'Was brauche ich?', sagt: rat },
    { text: 'Nur gucken' },
  ] },
];
const VERKAUF_NAH = [
  { wenn: { traegt: 'zimmer-bademantel' }, r: 4, sagt: 'Der Bademantel ist aber nicht von uns.', einmal: 'tag' },
  { wenn: { traegt: 'zimmer-kittel' }, r: 4, sagt: 'Conchi? Du hast abgenommen.', einmal: 'tag', wirkung: { laune: 2 } },
  { wenn: { traegt: { tag: 'peinlich' } }, r: 4, sagt: 'Das Shirt! Steht Ihnen. Umtausch ausgeschlossen.', einmal: 'tag' },
  { wenn: { zustand: 'sonnenbrand' }, r: 4, sagt: 'Oh. Die Sonnencreme steht links. Fürs nächste Mal.', einmal: 'tag' },
  { wenn: { team: 'ramona' }, r: 4, sagt: 'Frau Rüther! Ihre Tüten von gestern stehen noch hier.', einmal: 'tag', wirkung: { ruf: { personal: 1 } } },
  { r: 3, sagt: ['Hola!', 'Neu reingekommen: alles.', 'Die Hüte sind heute im Angebot. Gestern auch.'], einmal: 'besuch' },
];
const VERKAUF_PLAUSCH = [['Haben Sie das auch in Grün?', 'Nur in Pink. Und in Pink.'], ['Ist das echtes Stroh?', 'Echtes Plastikstroh.'], { wenn: { wetter: 'nass' }, zeilen: ['Schirme sind aus.', 'Die sind seit dem ersten Tropfen aus.'] }];
export const figuren = [
  { id: 'zimmer-verkauf', name: 'Verkäuferin', zeigName: true, tags: ['personal', 'verkauf'], look: { hemd: '#F28FB0', hose: '#28282F', haar: '#3A2A1E', hut: null, brille: true },
    tag: [{ von: '05:30', weg: true }, { von: '08:50', ort: 'shop.kasse', platz: 'personal', tut: 'steht an der Kasse' }, { von: '22:00', weg: true }], rede: kasse('zimmer-verkauf'), nah: VERKAUF_NAH, plausch: VERKAUF_PLAUSCH },
  { id: 'zimmer-verkauf-wi', name: 'Verkäufer', zeigName: true, tags: ['personal', 'verkauf'], look: { hemd: '#3FC1B0', hose: '#F0D48A', haar: '#C9A24A', hut: 'kappe', brille: false },
    tag: [{ von: '05:30', weg: true }, { von: '08:50', ort: 'shop-wi.kasse', platz: 'personal', tut: 'steht an der Kasse' }, { von: '22:00', weg: true }], rede: kasse('zimmer-verkauf-wi'), nah: VERKAUF_NAH.slice(1), plausch: VERKAUF_PLAUSCH },
];

// ---------- Angebot des Tages in der Auslage der Lobby ----------
const ANGEBOT = Object.keys(KLEIDUNG).filter(id => KLEIDUNG[id].preis && id !== 'zimmer-schirm');
const angebot = k => ANGEBOT[Math.floor(rnd(k.l.tag, 4711) * ANGEBOT.length)];
const angebotPreis = k => Math.round(KLEIDUNG[angebot(k)].preis * 0.6 / 10) * 10;

// ---------- Stellen in den Läden ----------
const regal = (id, ort, was, i, name, karte, zeichen = 'hand') => ({ id, ort, platz: 'regal', was, i, name, zeichen, klein: true, tun: { karte } });
export const punkte = [
  regal('zimmer-p-huete', 'shop.mode', 'huete', 0, 'Hüte', 'zimmer-huete'), regal('zimmer-p-huete2', 'shop.mode', 'huete', 1, 'Hüte', 'zimmer-huete'),
  regal('zimmer-p-mode', 'shop.mode', 'kleiderstaender', 0, 'Kleiderständer', 'zimmer-mode'), regal('zimmer-p-puppe', 'shop.mode', 'schaufensterpuppe', 0, 'Schaufensterpuppe', 'zimmer-puppe'),
  regal('zimmer-p-puppe2', 'shop.mode', 'schaufensterpuppe', 1, 'Schaufensterpuppe', 'zimmer-puppe'), regal('zimmer-p-karten', 'shop.mode', 'postkarten', 0, 'Postkarten', 'zimmer-postkarten', 'karte'),
  regal('zimmer-p-karten2', 'shop.mode', 'postkarten', 1, 'Postkarten', 'zimmer-postkarten', 'karte'), regal('zimmer-p-sonne', 'shop.regale', 'sun', 0, 'Sonnenregal', 'zimmer-sonnenregal', 'tropfen'),
  regal('zimmer-p-souvenir', 'shop.regale', 'goods', 0, 'Souvenirs', 'zimmer-souvenirs', 'stern'), regal('zimmer-p-souvenir2', 'shop.regale', 'goods', 1, 'Souvenirs', 'zimmer-souvenirs', 'stern'),
  regal('zimmer-p-spiel', 'shop.regale', 'toys', 0, 'Spielzeug', 'zimmer-spielzeug', 'ball'), regal('zimmer-p-snacks', 'shop.regale', 'snacks', 0, 'Snacks', 'zimmer-snacks', 'dose'),
  regal('zimmer-p-kuehl', 'shop.regale', 'kuehlregal', 0, 'Kühlregal', 'zimmer-snacks', 'dose'),
  regal('zimmer-p-wi-mode', 'shop-wi.mode', 'kleiderstaender', 0, 'Strandmode', 'zimmer-wi-strand'), regal('zimmer-p-wi-huete', 'shop-wi.mode', 'huete', 0, 'Strandmode', 'zimmer-wi-strand'),
  regal('zimmer-p-wi-puppe', 'shop-wi.mode', 'schaufensterpuppe', 0, 'Strandmode', 'zimmer-wi-strand'), regal('zimmer-p-wi-spiel', 'shop-wi.regale', 'toys', 0, 'Wasserspielzeug', 'zimmer-wi-spiel', 'ball'),
  regal('zimmer-p-wi-sonne', 'shop-wi.regale', 'sun', 0, 'Sonnenregal', 'zimmer-wi-sonne', 'tropfen'), regal('zimmer-p-wi-snacks', 'shop-wi.regale', 'snacks', 0, 'Kühltruhe', 'zimmer-wi-snacks', 'dose'),
  regal('zimmer-p-wi-kuehl', 'shop-wi.regale', 'kuehlregal', 0, 'Kühltruhe', 'zimmer-wi-snacks', 'dose'),
  regal('zimmer-p-boutique', 'nassau.boutique', 'kleiderstaender', 0, 'Boutique', 'zimmer-boutique'),
  { id: 'zimmer-p-boutique-puppe', ort: 'nassau.boutique', platz: 'regal', was: 'schaufensterpuppe', name: 'Schaufensterpuppe', zeichen: 'hand', klein: true, rede: [
    { wenn: { team: 'christian' }, sagt: k => `Christian rechnet: Das Sakko kostet ${Math.round(160 * satsJeEuro(k) * 0.02)} Sats. „Dafür bekomme ich zwei Dosenbier-Portfolios.“`, wahl: [{ text: 'Trotzdem ansehen', tun: { karte: 'zimmer-boutique' } }, { text: 'Er hat recht' }] },
    { sagt: 'Die Puppe trägt ein Sakko und schaut über dich hinweg.', wahl: [{ text: 'Ansehen', tun: { karte: 'zimmer-boutique' } }, { text: 'Weitergehen' }] }] },
  regal('zimmer-p-spa-regal', 'spa.empfang', 'products', 0, 'Zentropia-Regal', 'zimmer-spa-shop', 'tropfen'),
  // Auslage in der Lobby: jeden Urlaubstag ein anderes Stück zum Sonderpreis
  { id: 'zimmer-p-auslage', ort: 'lobby-palace.rueckwand', platz: 'regal', was: 'goods', name: 'Auslage', zeichen: 'stern', rede: [
    { wenn: k => !nochEins(angebot(k))(k), sagt: k => `Angebot des Tages: ${KLEIDUNG[angebot(k)].name}. Davon hat schon jeder eins. Morgen liegt etwas anderes hier.` },
    { sagt: k => `Angebot des Tages: ${KLEIDUNG[angebot(k)].name}, heute ${angebotPreis(k)} statt ${KLEIDUNG[angebot(k)].preis} Sats. ${KLEIDUNG[angebot(k)].text}`, wahl: [
      { text: k => `Kaufen (${angebotPreis(k)} Sats)`, wenn: k => (k.env?.sats?.get?.() ?? 0) >= angebotPreis(k), zeige: 'immer', sperre: 'Dafür reichen die Sats nicht.',
        wirkung: k => { const id = angebot(k); wirke({ sats: -angebotPreis(k), gib: { [id]: 1 }, sammle: { 'zimmer-garderobe': id }, tagebuch: `Angebot des Tages mitgenommen: ${KLEIDUNG[id].name}.` }, k); setze(k, `kauf-${kurz(id)}`, k.l.tag + 1); },
        sagt: 'Eingepackt. In Papier mit Flamingos.' },
      { text: 'Morgen wieder schauen' }] }] },
];

// Der Laden reagiert auf nasse Kundschaft; im Laden darf man sich umziehen (Vorhang hinten): merkeAn hält das fest
export const orte = {
  shop: { offen: [['09:00', '22:00']], zu: 'Der Laden hat zu. Geöffnet von neun bis zehn.', zugang: [{ wenn: { ohne: ['nass'] }, sonst: 'Tropfnass in den Laden? Erst abtrocknen.', wer: 'zimmer-verkauf' }],
    klang: [{ musik: { bpm: 104, noten: [64, 67, 71, 67, 62, 66, 69, 66], form: 'triangle', laut: 0.22 } }] },
  'nassau.boutique': { offen: [['11:00', '22:00']], zu: 'Die Boutique öffnet um elf. In Euro.' },
  'shop-wi': { offen: [['09:00', '22:00']], zu: 'Der Laden hat zu. Geöffnet von neun bis zehn.', zugang: [{ wenn: { ohne: ['nass'] }, sonst: 'Mit nassen Sachen nicht an die Ware.', wer: 'zimmer-verkauf-wi' }],
    klang: [{ musik: { bpm: 112, noten: [60, 64, 67, 72, 67, 64], form: 'triangle', laut: 0.22 } }] },
};
export const umkleiden = ['shop', 'shop-wi', 'spa.umkleide', 'nassau.boutique'];
