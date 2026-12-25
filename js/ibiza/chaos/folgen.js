// Ibiza-Welt, Paket „chaos“: der Tag danach. Was gestern war (Tagwerk in stand.js), hängt am Aushang, steht im Gespräch der Leute und hat Folgen: Dank, Vorrecht, Rechnung.
// Dazu die Sammlungen und „Man hört“ im Tagesprogramm (gehoert): der nächste Schritt jeder laufenden Stufe, mit Ort.
import { wirke, hhmm, hat } from '../kern.js';
import { ereignisseAm } from '../uhr.js';
import { windTag } from '../wind.js';
import { teil, clean, an, lauf, sag, uhr } from './stand.js';
import { hueteZurueck } from './sturm.js';
import { FUNDE } from './strandgut.js';
import { durst, FORDERUNG } from './kette.js';

const DANK = { held: { ruf: { personal: 3 }, gib: { 'chaos-dankeskarte': 1 } }, vorrecht: { zustand: { 'chaos-vorrecht': 600 } } };
export function tag(k) { // heute wird gestern; was fehlt, kommt wieder (Bier, Hüte, Küche), was ihr getan habt, bleibt an euch hängen
  const p = teil(k), direkt = k.l.tag - p.tag === 1, { serie, rolle, ergebnis, forderung, sprecher, verkauft, held } = p, neu = clean({ rekord: p.rekord, hut: p.hut, gut: p.gut, wx: p.wx });
  Object.assign(p, neu, { tag: k.l.tag, gestern: direkt ? { serie, rolle, ergebnis, forderung, sprecher, verkauft, held } : neu.gestern });
  hueteZurueck(k);
  const g = p.gestern;
  if (g.ergebnis === 'freibier') p.bier = 160;
  if (g.ergebnis === 'vorrecht') { wirke(DANK.vorrecht, k); sag(k, 'Auf dem Nachttisch liegt ein Bierdeckel mit Stempel: „Inhaber steht nicht an.“ Er gilt bis zum Nachmittag.'); }
  if (g.held) wirke(DANK.held, k);
  if (g.serie.some(x => x.gesehen)) wirke({ fahndung: 10 }, k);
  const beute = FUNDE.filter(f => f.beute && hat(k.s, f.beute.ding));
  if (beute.length) sag(k, `An der Rezeption hängt ein Zettel: „Verloren: ${beute.map(f => f.name).join(', ')}. Finderlohn!“ Es ist in eurer Tasche.`);
}
const NAME = { 'weltlauf-stromausfall': 'STROM WEG', 'weltlauf-feueralarm': 'FEHLALARM IM BADEMANTEL', 'chaos-wasser-weg': 'KEINER HAT GEDUSCHT', 'chaos-rohrbruch': 'LOBBY WIRD SEE', 'chaos-zapfhahn': 'BIER IM ABFLUSS', 'chaos-musik': 'SCHLAGER WECKT INSEL', 'chaos-fontaene': 'POOL SPUCKT ZURÜCK', 'chaos-sprinkler': 'REGEN IN DER LOBBY', 'chaos-freibier': 'WER HAT „FREIBIER“ GESAGT?', 'chaos-buffetsturm': 'BUFFET ÜBERRANNT', 'chaos-kueche-zu': 'KÜCHE BLEIBT KALT', 'chaos-hitze': '41 GRAD IN DER LOBBY' };
export function schlagzeilen(k) {
  const g = teil(k).gestern, G = k.l.gestern || [], out = [];
  if (g.ergebnis) out.push(`ENGLÄNDER-AUFSTAND ${g.ergebnis === 'vertagt' ? 'VERTAGT' : 'BEENDET'}. ${g.rolle === 'anfuehrer' ? 'Ein Gast vom Balkon 3102 führte ihn an.' : g.rolle === 'vermittler' ? 'Ein Gast vermittelte. Mit Händen und Füßen.' : `Sprecher war ${g.sprecher || 'niemand'}.`} ${FORDERUNG[g.ergebnis] ? `Ergebnis: ${FORDERUNG[g.ergebnis][1]}, gültig heute.` : g.ergebnis === 'handschlag' ? 'Ergebnis: ein Handschlag.' : ''}`.trim());
  for (const x of g.serie) out.push(`${NAME[x.id] || 'VORFALL'}. ${x.gesehen ? 'Zeugen beschreiben eine Gruppe Rheinländer mit Keksen.' : 'Von den Tätern fehlt jede Spur.'}`);
  if (g.held) out.push('STROM WIEDER DA. Das Haus dankt einem Gast mit ruhiger Hand.');
  if (g.verkauft > 5) out.push(`SCHWARZMARKT AM POOL. ${g.verkauft} Dosen, Preise wie in Norwegen.`);
  if (k.s.einmal['chaos-uhr'] === k.l.tag - 1) out.push('DIE HOTELUHR GING NACH. Das Frühstück begann eine Stunde später. Keiner hat sich beschwert, alle waren ausgeschlafen.');
  if (G.includes('chaos-sturm')) out.push('STURM ÜBER DER ANLAGE. Vermisst werden elf Hüte und ein Kellner. Der Kellner ist zurück.');
  if (!g.serie.length && G.includes('weltlauf-stromausfall')) out.push('STROMAUSFALL. Die Technik sagt: „Die alte Sicherung.“ Die Sicherung sagt nichts.');
  return out;
}
const gesucht = k => teil(k).gestern.serie.some(x => x.gesehen);
export function gehoert(k) {
  const p = teil(k), out = [], d = durst(k), ja = (text, ort, id) => out.push({ jetzt: true, text, ort, wann: id && lauf(k, id) ? `bis ${uhr(lauf(k, id).bis)}` : '' });
  if (an(k, 'weltlauf-stromausfall') && !p.held) ja('Strom weg. Drei Hebel im Personalgang hinter der Rezeption, einer ist heute richtig.', 'personal', 'weltlauf-stromausfall');
  if (an(k, 'chaos-aufstand')) ja(p.rolle === 'anfuehrer' && p.forderung ? 'Ihr sprecht für die Engländer. Frau Costa verhandelt an der Barrikade.' : p.sprecher ? 'Aufstand der Engländer. Frau Costa sucht an der Barrikade einen Vermittler.' : 'Aufstand der Engländer. Auf der Bierkiste an der Poolbar wird ein Sprecher gewählt.', 'bossa', 'chaos-aufstand');
  else if (an(k, 'chaos-bier-leer')) ja('Das Bier ist alle. Im Lieferhof steht ein Ersatzfass. Und Dosen sind gerade viel wert.', 'lieferhof', 'chaos-bier-leer');
  else if (d) ja('Alles drängt an die Theke. Dani an der Poolbar könnte rationieren.', 'bossa', d);
  if (an(k, 'weltlauf-feueralarm')) ja('Alle stehen auf dem Vorplatz. In den Zimmerflügeln stehen Türen offen, hinein geht es durch die Fluchttür neben dem Eingang.', 'platz-lobby-west', 'weltlauf-feueralarm');
  if (an(k, 'chaos-sturm')) ja(`Der Wind trägt. Schirmständer: am großen Pool, an der Bühne, am Strand. Es weht nach ${windTag(k.l.tag).nach}.`, 'pool-palace', 'chaos-sturm');
  if (['chaos-wischtag', 'chaos-sprinkler', 'chaos-rohrbruch'].some(id => an(k, id)) || k.l.wetter.flut || k.l.wetter.nachflut) ja('Die Lobby ist glatt. Mit einem Tablett von der Lobbybar rutscht man auf drei Bahnen, die Rentner geben Noten.', 'lobby-palace');
  if (an(k, 'chaos-strandgut')) ja('Strandgut. Herr Sonntag kommt von Westen, die Zwillinge von Osten.', 'strand-mitte', 'chaos-strandgut');
  for (const { E, z } of ereignisseAm(k.l.tag)) if (z.von > k.l.min && (E.id === 'chaos-sturm' || E.id === 'chaos-wischtag')) out.push({ jetzt: false, text: E.id === 'chaos-sturm' ? 'Sturm angesagt. Schirme heben ab, danach liegt Strandgut herum.' : 'Wischtag: Die Lobby wird zur Rutschbahn.', wann: hhmm(z.von), ort: E.id === 'chaos-sturm' ? 'pool-palace' : 'lobby-palace' });
  return out;
}
// von: gesammelt wird in Funktionen, die Pflichtprüfung sieht das nicht (chaos-wetter.test.mjs prüft es)
const M = (id, name, text, hinweis) => ({ id: `chaos-m-${id}`, name, text, hinweis, von: 'chaos' }), L = (id, name, hinweis) => ({ id: `chaos-${id}`, name, text: 'Erledigt.', hinweis, von: 'chaos' });
export default {
  dank: DANK,
  punkte: [{ id: 'chaos-aushang', karte: 'lobby-palace', at: [24, 19], name: 'Aushang von heute', zeichen: 'karte', zeichne: { form: 'zeitung', gross: 3 }, wenn: k => schlagzeilen(k).length > 0, rede: [
    { sagt: k => schlagzeilen(k).join(' · '), wahl: [
      { text: 'Fahndungszettel abreißen', wenn: k => gesucht(k) && k.s.einmal['chaos-zettel'] !== k.l.tag, chance: { basis: 0.6, kunst: 'ausdauer' }, wirkung: { einmal: 'chaos-zettel' }, gut: { sagt: 'Er klebte gut. Darunter hängt derselbe Zettel vom letzten Mal.', wirkung: { fahndung: -10, laune: 3 } }, schlecht: { sagt: 'Er reißt genau um eure Gesichter herum. Jetzt sind es nur noch die Gesichter.', wirkung: { fahndung: 5 } } },
      { text: 'Einen Leserbrief anstecken: „Alles halb so wild“', wenn: { einmal: 'chaos-leserbrief' }, sagt: 'Bis zum Abend stehen elf Antworten darunter. Drei davon sachlich.', wirkung: { einmal: 'chaos-leserbrief', laune: 3, ruf: { familie: 1 } } }, { text: 'Weitergehen' }] }] }],
  anhang: [
    { tags: ['personal'], nah: [{ wenn: gesucht, r: 3, sagt: ['Sie kommen mir bekannt vor. Vom Aushang.', 'Heute bitte nichts anfassen, was einen Hebel hat.'], einmal: 'tag' }, { wenn: k => teil(k).gestern.held, r: 3, sagt: ['Danke noch mal. Wegen dem Strom.'], einmal: 'tag' }] },
    { tags: ['rentner'], nah: [{ wenn: k => teil(k).gestern.serie.some(x => x.id === 'chaos-musik'), r: 3, sagt: 'Ich habe von „Atemlos“ geträumt. Sitzend.', einmal: 'tag' }] },
    { figur: 'weltlauf-elektriker', nah: [{ wenn: k => teil(k).serie.some(x => x.id === 'weltlauf-stromausfall'), r: 4, sagt: 'Der Hauptschalter. Der fällt nicht von allein.', einmal: 'tag' }] }],
  dinge: { 'chaos-dankeskarte': { name: 'Dankeskarte des Hauses', text: '„Für Ihre ruhige Hand am Sicherungskasten.“ Einlösbar für ein bisschen Ruhm.', benutzen: { name: 'Vorzeigen', wirkung: { laune: 6, erholung: 4, ruf: { personal: 2 } }, sagt: 'Man nickt euch zu. Zwei Leute klatschen kurz.' } } },
  sammlungen: {
    'chaos-momente': { name: 'Katastrophen von innen', text: 'Wo ihr dabei wart. Und was ihr daraus gemacht habt.', eintraege: [M('held', 'Der richtige Hebel zur richtigen Zeit', 'Strom weg, Strom da. Ihr dazwischen.', 'Bei Stromausfall den richtigen der drei Hebel finden.'), M('fass', 'Fünfzig Liter Verantwortung', 'Vom Lieferhof zur Poolbar, bergauf.', 'Wenn das Bier knapp wird, steht im Lieferhof Ersatz.'), M('haendler', 'Dosen-König', 'Sechs Dosen, sechs Freunde, ein Kurs.', 'Wenn das Bier alle ist, sechs Dosenbier verkaufen.'), M('anfuehrer', 'Stimme des Volkes', 'Siebzig Engländer, ein Bierdeckel, eine Unterschrift.', 'Beim Aufstand auf die Bierkiste steigen und verhandeln.'), M('frieden', 'Friedensvertrag von der Poolbar', 'Beide Seiten fühlten sich verstanden. Beide irrten.', 'Beim Aufstand vermitteln, ohne Sprecher zu sein.'), M('gestanden', 'Ehrlich währt am teuersten', 'Alles zugegeben. Mit Quittung.', 'Am Tag danach sucht Frau Costa den Schuldigen.'),
      M('flug', 'Weiter als Herr Brinkmann', 'Mehr als 64 Meter an einem Sonnenschirm.', 'Bei Sturm am Schirm hängen und die Böe abwarten.'), M('insel', 'Die verschollene Badeinsel', 'Seit 1998 vermisst. Von euch aus der Luft gefunden.', 'Vor dem Strand, weit draußen. Schwimmend kommt man nicht hin.'), M('tablett', 'Haltungsnote gut', 'Zweiundzwanzig Punkte auf einem Serviertablett.', 'Auf nassem Lobbyboden eine Bahn mit gutem Trick fahren.'), M('uhr', 'Eine Stunde geschenkt', 'Das ganze Hotel kam entspannt zu spät.', 'Bei Hochwasser hängt die Lobbyuhr auf Augenhöhe.'), M('keller', 'Tauchgang im Lager', 'Kaltes Dosenbier aus warmer Tiefe.', 'Wenn das Lager vollgelaufen ist, dahinten blubbert etwas.'), M('ehrlich', 'Ehrliche Finder', 'Etwas zurückgegeben, das man hätte behalten können.', 'Manches Strandgut hat einen Besitzer.')],
      belohnung: [{ ab: 4, wirkung: { sats: 1000, laune: 6, sagt: 'Vier Katastrophen überstanden. Christian nennt es Erfahrung.' } }, { alle: true, wirkung: { sats: 5000, sagt: 'Ihr wart überall dabei. Das Haus überlegt, euch beim nächsten Mal vorher zu fragen.' } }] },
    'chaos-hebel': { name: 'Finger drangehabt', text: 'Zehn Stellen im Resort, an denen „nicht anfassen“ steht.', eintraege: [['sicherung', 'Hauptschalter', 'Im Personalgang hinter der Rezeption.'], ['melder', 'Feuermelder', 'In der Lobby, am Durchgang.'], ['haupthahn', 'Haupthahn', 'Im Wirtschaftshof.'], ['zapfhebel', 'Zapfhahn', 'An der Bossa Bar.'], ['regler', 'Regler auf elf', 'An der großen Bühne.'], ['pumpe', 'Poolpumpe', 'Eine Klappe am großen Pool.'], ['pruefhahn', 'Prüfhahn', 'Hinter einer Säule an der Lobbybar.'], ['mikrofon', 'Durchsage', 'Auf der Theke der Rezeption.'], ['kuehlhaus', 'Stecker der Kühlwand', 'In der Hauptküche.'], ['klima', 'Klimaanlage', 'Auf dem Dach der Lobby.']].map(([id, name, hinweis]) => L(`${id}-e`, name, hinweis)), belohnung: [{ ab: 5, wirkung: { laune: 10, sagt: 'Fünf Hebel. Manolo kauft Vorhängeschlösser im Dutzend.' } }, { alle: true, wirkung: { sats: 4000, sagt: 'Alle zehn. Manolo hat gekündigt und ist aus Neugier zurückgekommen.' } }] },
    'chaos-landungen': { name: 'Gelandet und gefahren', text: 'Mit dem Schirm herunter, mit dem Tablett hindurch, mit dem Sofa obenauf.', eintraege: [L('l-dach', 'Auf dem Dach der Lobby', 'Mit dem Schirm.'), L('l-balkon', 'Auf einem fremden Balkon', 'Mit dem Schirm.'), L('l-insel', 'Auf der Badeinsel', 'Mit dem Schirm, weit hinaus.'), L('l-hof', 'Hinter der Mauer', 'Mit dem Schirm in einen Hof.'), L('l-pool', 'Im Pool', 'Mit dem Schirm.'), L('l-meer', 'Im Meer', 'Mit dem Schirm.'), L('l-hecke', 'In der Hecke', 'Mit dem Schirm. Unfreiwillig.'), ...[1, 2, 3].map(i => L(`b-${i}`, ['Flurbahn', 'Salinas-Slalom', 'Hoteltour'][i - 1], 'Auf dem Tablett.')), ...['koffer', 'sofa', 'kuebel'].map((id, i) => L(`k-${id}`, ['Im Koffer', 'Auf dem Sofa', 'Im Blumenkübel'][i], 'Als Boot, bei Hochwasser in der Lobby.'))], belohnung: [{ ab: 6, wirkung: { sats: 1200, sagt: 'Sechs Landungen. Die Hausordnung bekommt eine zweite Seite.' } }, { alle: true, wirkung: { sats: 4000, sagt: 'Luft, Wasser, Fliesen. Alles befahren.' } }] } },
};
