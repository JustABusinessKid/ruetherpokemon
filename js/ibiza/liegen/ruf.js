// Ibiza-Welt, Paket „liegen“, Punkt 27: Trinkgeld und Ruf für die ganze Anlage.
// Drei Schichten: der Ruf im Kreis personal (gilt überall, sechs Stufen), das Ansehen bei jeder Abteilung (Merker liegen-abt-<tag>, wirkt sofort und
// nur dort) und der Funk (Merker liegen-funk: was sich erst herumsprechen muss; jede Urlaubsstunde ein Teil, über Nacht der Rest).
// Andere Pakete zahlen ein über die Wirkung ruf: { personal } (sofort) und die Zähler in ZAHLT (spricht sich herum). Liste: docs/ibiza/liegen.md.
import { REG, hat, wirke, gilt } from '../kern.js';
import { P, sag, fl, flPlus, buch, rufStufe, zuf } from './hilfe.js';
import { vorn } from './liegen.js';

export const ABT = ['kellner', 'poolboy', 'putzkolonne', 'rezeption', 'security', 'animateur'];
export const abtVon = f => { const tags = f?.tags || REG.figuren.get(f?.id)?.tags; return ABT.find(a => tags?.includes(a)) || 'haus'; }; // bei einer Wache kommt die Figur ohne tags an
const abt = (k, f = k.f) => fl(k, `liegen-abt-${abtVon(f)}`);
const abtPlus = (k, a, d) => { const v = Math.max(-12, Math.min(20, fl(k, `liegen-abt-${a}`) + d)); if (v) k.s.flags[`liegen-abt-${a}`] = v; else delete k.s.flags[`liegen-abt-${a}`]; };
const merk = (k, key) => +k.s.merk[k.f?.id]?.[key] || 0;
export const funk = (k, d) => flPlus(k, 'liegen-funk', d);

// ---------- Was sich herumspricht: Zähler → Funk ----------
// [Zähler, Gewicht, höchstens so viele je Urlaubstag, was am Schwarzen Brett steht]
export const ZAHLT = [
  ['daneben', -1, 8, '„3102 hat sich danebenbenommen. Schon wieder etwas mit Handtüchern oder Brötchen.“'],
  ['erwischt', -1, 5, '„3102 stand, wo Gäste nicht stehen. Hat gesagt, er sucht das Fundbüro.“'],
  ['nett', 1, 8, '„3102 hat mit angefasst. Freiwillig. Foto hängt nicht aus, glaubt sonst keiner.“'],
  ['trinkgeld', 0.5, 6, '„3102 gibt Trinkgeld. In die Hand, nicht in den Blumentopf.“'],
];
// Danebenbenehmen, das kein Paket meldet, weil es einfach passiert (je einmal am Urlaubstag)
const BENIMM = [
  ['voll', { zustand: 'voll', ort: ['kind:lobby', 'kind:restaurant', 'kind:pool', 'kind:rezeption'] }, 'Du hältst dich an einer Palme fest. Die Palme ist Personal. Das spricht sich herum.'],
  ['tropft', { zustand: 'nass', ort: 'lobby-palace', wetter: 'schoen' }, 'Tropfnass durch die Lobby. Hinter dir läuft jemand mit einem Mopp. Schweigend.'],
];

// ---------- Trinkgeld ----------
export function gebeTg(k, stufe) { // stufe 1 = 100 Sats, 3 = 500 Sats; die Sats sind schon bezahlt (kostet der Option)
  const a = abtVon(k.f);
  if (a !== 'haus') abtPlus(k, a, stufe);
  wirke({ merke: { tg: `+${stufe}` }, zaehle: 'trinkgeld', laune: 2, effekt: { art: 'steigt', was: 'stern', n: 2 + stufe } }, k);
  P(k).zk.trinkgeld = k.s.zaehler.trinkgeld; // zählt unten nicht ein zweites Mal
  funk(k, stufe * 0.5);
}
const DANK = {
  kellner: ['Danke. Der Tisch am Fenster wackelt übrigens nicht. Die anderen schon.', 'Schon wieder! Ab jetzt sehe ich Sie, bevor Sie winken.', 'Für Sie läuft der Kaffee immer schon.'],
  poolboy: ['Danke. Ich habe Ihr Handtuch nie gesehen. Also wenn es zu lange liegt.', 'Sie wieder. Reihe eins ist morgens um sechs am schönsten.', 'Für Sie rücke ich die Liege auch nachmittags noch in die Sonne.'],
  putzkolonne: ['Oh. Das gibt hier sonst keiner. Danke.', 'Sie sind das mit den Brötchen. Ich habe nur den Schrank gesehen, nicht den Inhalt.', 'Ihr Zimmer mache ich zuerst. Und zuletzt noch mal.'],
  rezeption: ['Sehr freundlich. Ich notiere das. Diesmal auf der guten Seite.', 'Zimmer 3102, die gute Seite wird voll.', 'Für Sie gibt es kein „leider“.'],
  security: ['Ich darf das nicht annehmen. Danke.', 'Ich habe nichts gesehen. Auch das hier nicht.', 'Laufen Sie ruhig. Ich gucke gerade woandershin.'],
  animateur: ['Wuhu! Trinkgeld! Das ruft sonst keiner!', 'Applaus für 3102!', 'Ihr seid die Einzigen, die beim Winken zurückwinken.'],
  haus: ['Danke. Das merkt man sich hier.', 'Wieder Sie. Danke.', 'Man kennt Sie. Im guten Sinn.'],
};
const danke = k => { const n = merk(k, 'tg'); return DANK[abtVon(k.f)][n >= 8 ? 2 : n >= 3 ? 1 : 0]; };

// ---------- Unter vier Augen: was der Einzelne von der Gruppe weiß ----------
const KENNT = [ // höchste zuerst; [ab Ansehen, Text je Abteilung]
  [8, { kellner: 'Setzen Sie sich, ich bringe schon mal das, was Sie gleich bestellen.', poolboy: 'Ah, 3102. Ihre Liege habe ich heute früh persönlich abgewischt.', putzkolonne: 'Bei Ihnen putze ich gern. Bis auf den Schrank.', rezeption: 'Zimmer 3102, meine Lieblingsnummer.', security: 'Alles ruhig. Und wenn nicht, waren Sie es nicht.', animateur: 'Da ist mein Stammpublikum!', haus: 'Für Sie immer.' }],
  [3, { kellner: 'Sie sind die, die nicht schnipsen. Das fällt auf.', poolboy: 'Sie legen Ihr Handtuch wenigstens gerade hin.', putzkolonne: 'Sie sagen Guten Morgen. Das macht der Flügel 4000 nicht.', rezeption: 'Sie sind die ohne Beschwerde. Bis jetzt.', security: 'Sie kenne ich. Weitergehen.', animateur: 'Ihr macht mit. Ihr seid der ganze Applaus.', haus: 'Man kennt sich.' }],
  [-2.99, { kellner: 'Unter vier Augen? Ich habe acht Tische.', poolboy: 'Ich höre. Aber ich rücke dabei weiter.', putzkolonne: 'Vorsicht, nass. Was gibt es?', rezeption: 'Was kann ich für Sie tun? Kurz.', security: 'Ja?', animateur: 'Hallo-ho! Was gibt es?', haus: 'Ja, bitte?' }],
  [-99, { kellner: 'Ihr Getränk dauert. Das hat nichts mit Ihnen zu tun. Doch.', poolboy: 'Sie. Das Handtuch. Ich weiß es noch.', putzkolonne: 'Ich habe Ihren Zettel auf dem Wagen. Es ist kein netter Zettel.', rezeption: 'Zimmer 3102. Ich habe da eine Akte.', security: 'Sie behalte ich im Auge. Beide.', animateur: 'Wuhu. Ach, Sie.', haus: 'Ach. Sie.' }],
];
const ALLG = ['Im Personalraum hängt ein Zettel über Sie. Er ist lang.', 'Man hört so einiges über 3102.', '', 'Man hört Gutes über 3102.', 'Die Kollegen reden von Ihnen. Nett sogar.', 'Der Direktor hat nach Ihnen gefragt. Lächelnd.'];
const kennt = k => { const a = abt(k), t = KENNT.find(z => a >= z[0])[1][abtVon(k.f)], b = merk(k, 'brot'); return [t, ALLG[rufStufe(k) + 2], b ? (b > 2 ? `Und das mit den Brötchen: Ich habe ${b} Mal nichts gesagt.` : 'Und keine Brötchen heute, ja?') : ''].filter(Boolean).join(' '); };

// Tipps: je Abteilung echte Dinge aus der Anlage. Jeder Tipp schärft die Augen (Fundglück) und hat eine eigene Folge.
const TIPP = {
  kellner: ['Der Brotwagen vor der Küche. Wenn die Tür schwingt, zählen Sie bis drei. In drei ist keiner da.', 'liegen-tipp-brot', 'Der Kellner hat verraten, wann niemand auf den Brotwagen guckt.'],
  poolboy: ['Abends rücke ich die Liegen. Wer mithilft, steht am nächsten Morgen auf meiner Liste. Die Liste ist kurz.', null, 'Der Poolboy führt eine Liste. Sie ist kurz und handgeschrieben.'],
  putzkolonne: ['Wir gehen immer dieselbe Runde. Wer hinter uns läuft, dem kommt keiner entgegen.', 'liegen-tipp-flur', 'Die Putzkolonne hat ihre Runde verraten. Dahinter ist man unsichtbar.'],
  rezeption: ['Im Personalbereich gibt es eine Treppe. Die geht aufs Dach. Das haben Sie nicht von mir, das steht im Brandschutzplan.', null, 'Die Rezeption hat eine Treppe erwähnt, die es offiziell nicht gibt.'],
  security: ['Am Lieferhof steht immer jemand. Fast immer. Ich trinke um diese Zeit gern Kaffee.', 'liegen-auge', 'Die Security trinkt Kaffee. Sie hat gesagt, wann.'],
  animateur: ['Auf der Bühne liegt immer etwas herum. Requisiten. Verlorenes. Einmal ein Gebiss.', null, 'Die Animation weiß, wo die Leute ihre Sachen liegen lassen.'],
  haus: ['Gehen Sie mal dahin, wo kein Prospekt hinzeigt. Da ist es am schönsten.', null, 'Ein Tipp vom Haus: dahin gehen, wo kein Prospekt hinzeigt.'],
};
const gebeTipp = k => { const a = abtVon(k.f), T = TIPP[a]; wirke({ einmal: `liegen-tipp-${a}`, zustand: { 'liegen-tipp': 180, ...(T[1] && { [T[1]]: 120 }) }, sammle: { 'liegen-haus': 'liegen-post-tipp' }, tagebuch: T[2] }, k); };
const heuteNoch = (k, key) => k.s.einmal[key] !== k.l.tag;
const beliebt = k => abt(k) >= 4 || rufStufe(k) >= 2;

// Gefallen: einmal am Tag je Abteilung, für Leute, die man hier mag
const GEFALLEN = {
  kellner: ['Geht heute etwas aufs Haus?', k => aufsHaus(k, true), 'Es steht schon da. Fragen Sie nicht, wer es bezahlt. Keiner.'],
  poolboy: ['Ist vorn noch eine Liege frei?', k => vorn(k), k => (hat(k.s, 'handtuch') ? 'Moment.' : 'Vorn schon. Aber ohne Handtuch kann ich nichts für Sie tun. Das ist Physik.')],
  putzkolonne: ['Können Sie auch größere Tiere falten?', k => { k.s.flags['liegen-tier'] = k.l.tag; }, 'Größere? Da brauche ich alle Handtücher vom Flur. Gehen Sie mal in einer Weile aufs Zimmer.'],
  rezeption: ['Kriegen wir einen guten Tisch?', { einmal: 'liegen-tisch', zustand: { 'liegen-tisch': 240 } }, 'Ich setze Sie auf die Liste. Die andere Liste. Man wird Sie erwarten.'],
  security: ['Können Sie mal kurz woandershin gucken?', { zustand: { 'liegen-auge': 90 }, sammle: { 'liegen-haus': 'liegen-post-auge' } }, 'Ich habe da hinten eine Palme, die muss ich bewachen. Dauert ungefähr anderthalb Stunden.'],
  animateur: ['Macht mal Stimmung für uns!', { laune: 12, zaehle: 'nett', effekt: [{ art: 'jubelt', gruppe: true, r: 8 }, { art: 'steigt', was: 'note', gruppe: true }] }, 'Und jetzt alle: Dreitausend-einhundert-zwei! Drei Leute machen mit. Einer davon ist Viktor. Fast.'],
  haus: ['Drückst du heute ein Auge zu?', { zustand: { 'liegen-auge': 45 } }, 'Eins. Das linke.'],
};
export function aufsHaus(k, still = false) {
  const x = zuf(k, [['Ein kaltes Dosenbier, das auf keiner Rechnung steht.', { gib: { dosenbier: 1 } }], ['Ein Teller Oliven. Sie standen „zufällig“ herum.', { satt: 10, laune: 4 }, 10], ['Ein Eiskaffee mit zu viel Eis und einem Schirmchen.', { kater: -12, laune: 6 }, 10]]);
  wirke({ ...x[1], sammle: { 'liegen-haus': 'liegen-post-getraenk' }, tagebuch: `Aufs Haus: ${x[0]}` }, k);
  if (!still) sag(k, `Aufs Haus. ${x[0]}`); else if (x[2]) wirke({ dauert: x[2] }, k); // erbeten: gleich verzehrt. Von selbst kommt es zur Bestellung dazu
}
const brauchtGnade = k => rufStufe(k) < 0 || abt(k) < 0;
function verzeihung(k, gut) {
  const a = abtVon(k.f);
  wirke({ einmal: `liegen-sorry-${a}` }, k);
  if (!gut) return wirke({ laune: -2 }, k);
  if (a !== 'haus') abtPlus(k, a, 3);
  wirke({ zaehle: 'nett', tagebuch: 'Beim Personal entschuldigt. Es hat keiner geklatscht, aber einer genickt.' }, k);
}
const VIER_AUGEN = { id: 'liegen-haus', nur: true, sagt: kennt, wahl: [
  { text: 'Großzügig sein (500 Sats)', wenn: { sats: 500 }, zeige: 'immer', sperre: 'Großzügig fängt bei 500 Sats an.', kostet: { sats: 500 }, sagt: k => `${danke(k)} Das war viel. Das erzähle ich herum.`, wirkung: k => gebeTg(k, 3), weiter: 'liegen-haus' },
  { text: k => GEFALLEN[abtVon(k.f)][0], wenn: k => beliebt(k) && heuteNoch(k, `liegen-gefallen-${abtVon(k.f)}`), zeige: 'immer', sperre: 'Heute nicht. Gefallen gibt es einmal am Tag, und nur für Leute, die man hier mag.', sagt: k => { const t = GEFALLEN[abtVon(k.f)][2]; return typeof t === 'function' ? t(k) : t; }, wirkung: k => { const a = abtVon(k.f); wirke({ einmal: `liegen-gefallen-${a}` }, k); wirke(GEFALLEN[a][1], k); } },
  { text: 'Was steht nicht im Prospekt?', wenn: k => (rufStufe(k) >= 1 || abt(k) >= 3) && heuteNoch(k, `liegen-tipp-${abtVon(k.f)}`), zeige: 'immer', sperre: 'Heute gibt es hier keinen Tipp für dich. Tipps gibt es für Leute, die man kennt.', sagt: k => TIPP[abtVon(k.f)][0], wirkung: gebeTipp, weiter: 'liegen-haus' },
  { text: 'Entschuldigung sagen', wenn: k => brauchtGnade(k) && heuteNoch(k, `liegen-sorry-${abtVon(k.f)}`), chance: { basis: 0.6, traegt: { schick: 0.15 }, zustand: { betrunken: -0.3, voll: -0.5 }, hat: { 'liegen-dankkarte': 0.2 } },
    gut: { sagt: '„Na gut. Aber ab jetzt ordentlich.“ Der Blick wird eine Spur wärmer.', wirkung: k => verzeihung(k, true) }, schlecht: { sagt: '„Das hat der Letzte auch gesagt.“ Heute wird das nichts mehr.', wirkung: k => verzeihung(k, false) } },
  { text: 'Tabletts tragen helfen', wenn: k => abtVon(k.f) === 'kellner' && heuteNoch(k, 'liegen-tabletts'), sagt: 'Wirklich? Dann das hier. Und das. Und nicht zittern.', tun: { aktivitaet: 'liegen-tabletts' } },
  { text: 'Schon gut' }] };

// ---------- Reaktionen, ungefragt (Sprechblasen, höchstens 60 Zeichen) ----------
const NAH = {
  kellner: ['Ah, 3102! Das Übliche?', 'Wieder ohne Tüte? Schade. Ich meine: gut.', 'Sie warten hier. Lange.'],
  poolboy: ['Reihe eins hat nach Ihnen gefragt.', 'Kein Brot auf die Liegen, bitte.', 'Handtuch. Ich zähle mit.'],
  putzkolonne: ['Ihr Zimmer ist schon fertig. Mit Liebe.', 'Ich weiß, was in Ihrem Schrank ist.', 'Schuhe. Boden. Danke.'],
  rezeption: ['Willkommen zurück, 3102!', 'Krümel in der Lobby. Zufall?', 'Ihr Bändchen sitzt locker.'],
  security: ['Alles gut. Ich sehe Sie gar nicht.', 'Taschen heute leer?', 'Ich habe Sie im Blick.'],
  animateur: ['Da sind meine Lieblinge! Wuhu!', 'Brot ist kein Wurfgerät!', 'Heute mal mitmachen? Nein? Dachte ich.'],
};
const nahPersonal = ABT.map(a => ({ tags: [a], nah: [
  { wenn: k => brauchtGnade(k) && rufStufe(k) < 0, r: 3.2, sagt: NAH[a][2], einmal: 'tag', wirkung: { laune: -1 } },
  { wenn: { merk: { brot: 1 } }, r: 3, sagt: NAH[a][1], einmal: 'tag' },
  { wenn: k => abt(k) >= 3 || rufStufe(k) >= 2, r: 3.5, sagt: NAH[a][0], einmal: 'tag', wirkung: { laune: 2 } }] }));

// ---------- Besitzer von Handtüchern reden mit ----------
const zuletzt = k => merk(k, 'liege') + merk(k, 'versteckt') + merk(k, 'getauscht') + merk(k, 'gemeldet');
const quitt = { merke: { liege: 0, versteckt: 0, getauscht: 0, gemeldet: 0 }, zaehle: 'nett' };
const englaender = { tags: ['englaender'], nah: [
  { wenn: { merk: { liege: 1 } }, r: 3.5, sagt: 'Oi! My towel was there. At six!', einmal: 'tag', wirkung: { laune: -3 } },
  { wenn: { merk: { versteckt: 1 } }, r: 3.5, sagt: 'Have you seen a towel? Behind a hedge, maybe?', einmal: 'tag', wirkung: { laune: -1 } },
  { wenn: { merk: { gemeldet: 1 } }, r: 3, sagt: 'Someone told the pool boy. Someone German.', einmal: 'tag', wirkung: { laune: -1 } }],
  wahl: [{ text: 'Wegen der Liege …', wenn: k => zuletzt(k) > 0, weiter: 'liegen-eng' }],
  rede: [{ id: 'liegen-eng', nur: true, sagt: k => (merk(k, 'liege') ? '„That was my sunbed, mate. Front row. I set an alarm for it.“' : merk(k, 'versteckt') ? '„My towel vanished. Lovely towel. Had a lion on it.“' : '„Funny thing happened to my towel today.“'), wahl: [
    { text: 'Dosenbier als Friedensangebot', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Ohne Dosenbier wird hier nicht verhandelt.', kostet: { dosenbier: 1 }, sagt: '„Cheers. What sunbed?“ Der Handtuch-Frieden von Playa Rüther ist geschlossen.', wirkung: k => { wirke({ ...quitt, ruf: { englaender: 5 }, flagWeg: 'liegen-rache', tagebuch: 'Handtuch-Frieden mit den Engländern. Preis: ein Dosenbier.' }, k); } },
    { text: '„Hinter der Hecke. Links.“', wenn: k => merk(k, 'versteckt') > 0, sagt: '„Behind the … right. Honest man.“ Er meint es ernst. Er holt sogar das Handtuch und lacht.', wirkung: { ruf: { englaender: 2 }, merke: { versteckt: 0 }, zaehle: 'nett' } },
    { text: '„Wer zuerst liegt, liegt zuerst.“', sagt: '„Fair enough“, sagt er. Dann sagt er etwas zu den anderen. Alle gucken.', wirkung: { ruf: { englaender: -2 }, laune: 3, flag: { 'liegen-rache': 'englaender' } } },
    { text: 'Weitergehen' }] }] };
const kraemer = { tags: ['kraemer'], nah: [
  { wenn: { merk: { liege: 1 } }, r: 3.5, sagt: 'Vier. Es waren vier Liegen. Ich zähle.', einmal: 'tag', wirkung: { laune: -3 } },
  { wenn: { merk: { gemeldet: 1 } }, r: 3, sagt: 'Der Poolboy hat uns angesprochen. Uns!', einmal: 'tag', wirkung: { laune: 2 } }],
  wahl: [{ text: 'Wegen der vier Liegen …', wenn: k => zuletzt(k) > 0, weiter: 'liegen-kra' }],
  rede: [{ id: 'liegen-kra', nur: true, sagt: '„Eine für Jörg, eine für mich, eine für Jana, eine für die Taschen. Jetzt liegen die Taschen auf dem Boden. Auf dem Boden!“', wahl: [
    { text: 'Den Taschen eine Liege besorgen (400 Sats)', kostet: { sats: 400 }, pleite: 'Für eine Taschenliege reicht es gerade nicht.', zeige: 'immer', sagt: '„Na also. Geht doch.“ Die Taschen liegen wieder. In der Sonne. Eingecremt.', wirkung: { ...quitt, ruf: { kraemer: 5 }, flagWeg: 'liegen-rache-kra', tagebuch: 'Krämers Taschen haben wieder eine eigene Liege. 400 Sats.' }, dauert: 5 },
    { text: '„Hildegard hat gesagt, ich darf.“', chance: { basis: 0.4, ruf: { familie: 0.02 } }, gut: { sagt: '„Ach. Hildegard.“ Lange Pause. „Dann grüß sie.“', wirkung: { ...quitt, ruf: { kraemer: 1 } } }, schlecht: { sagt: '„Hildegard ist nicht meine Vorgesetzte.“ Doch. Ein bisschen.', wirkung: { ruf: { kraemer: -2 }, merkeBei: { 'familie-hildegard': { vorgeschoben: '+1' } } } } },
    { text: '„Wie viele Hintern habt ihr denn?“', sagt: 'Jana lacht. Maita nicht. Das wird an der Rezeption ein Thema.', wirkung: { ruf: { kraemer: -3 }, laune: 5, flag: 'liegen-rache-kra' } },
    { text: 'Rückzug' }] }] };

// ---------- Schwarzes Brett, Kaffeekasse, Handtuch-Tier ----------
const BRETT_KOPF = ['Oben, rot umrandet: „ZIMMER 3102: WARTEN LASSEN.“', 'Ein Zettel: „3102 im Auge behalten. Beide Augen.“', 'Dienstplan, Kantine, ein Fahrrad zu verkaufen. Über 3102 steht hier nichts Besonderes.', 'Ein kleiner Zettel: „3102: nett.“ Einmal unterstrichen.', 'Ein Zettel: „3102 zuerst bedienen.“ Zweimal unterstrichen.', 'In der Mitte ein Foto der Gruppe. Darunter: „Gäste des Monats“. Jemand hat ein Herz gemalt.'];
const brettText = k => { const t = P(k).tratsch.slice(-2).map(x => ZAHLT.find(z => z[0] === x)?.[3]).filter(Boolean), f = fl(k, 'liegen-funk'); return ['Das Schwarze Brett im Personalraum.', BRETT_KOPF[rufStufe(k) + 2], t.length ? `Darunter, frisch: ${[...new Set(t)].join(' ')}` : '', f <= -2 ? 'Es klebt noch mehr daran, was nicht alle gelesen haben.' : f >= 2 ? 'Die Neuigkeit ist noch nicht bei allen angekommen. Sie ist gut.' : ''].filter(Boolean).join(' '); };
const punkte = [
  { id: 'liegen-brett', karte: 'personal', at: [30.5, 2.3], name: 'Schwarzes Brett', bild: 'ibiza-welt/liegen/brett', ohneZeichen: true, klein: true, rede: [{ id: 'brett', sagt: brettText, wahl: [
    { text: 'Zettel über 3102 abreißen', wenn: k => (fl(k, 'liegen-funk') < 0 || rufStufe(k) < 0) && heuteNoch(k, 'liegen-brett'), chance: { basis: 0.55, traegt: { kittel: 0.3 }, zustand: { betrunken: -0.2 } },
      gut: { sagt: 'Der Zettel ist weg. Was keiner liest, erzählt keiner.', wirkung: k => { if (fl(k, 'liegen-funk') < 0) delete k.s.flags['liegen-funk']; wirke({ einmal: 'liegen-brett', ruf: { personal: 1 }, tagebuch: 'Im Personalraum fehlt ein Zettel. Er war über uns.' }, k); } },
      schlecht: { sagt: 'Der Zettel reißt genau in der Mitte. Übrig bleibt: „3102 ist“. Den Rest denkt sich jetzt jeder selbst.', wirkung: { einmal: 'liegen-brett', zaehle: 'daneben' } } },
    { text: 'Dankeszettel anpinnen', wenn: { einmal: 'liegen-dank' }, zeige: 'immer', sperre: 'Einer am Tag reicht. Sonst wirkt es bestellt.', sagt: '„Danke an alle. Zimmer 3102.“ Mit Smiley. Gemalt, nicht gestempelt.', wirkung: { einmal: 'liegen-dank', zaehle: 'nett', flag: { 'liegen-funk': '+1' }, sammle: { 'liegen-haus': 'liegen-post-brett' } }, dauert: 3 },
    { text: 'Weitergehen, bevor jemand kommt' }] }] },
  { id: 'liegen-kaffeekasse', karte: 'lobby-palace', at: [25.7, 21], name: 'Kaffeekasse', bild: 'ibiza-welt/liegen/kasse', ohneZeichen: true, klein: true, rede: [{ id: 'kasse', sagt: k => ['Die Kaffeekasse des Personals. Jemand hat einen Zettel daran geklebt: „Auch 3102 darf.“', 'Die Kaffeekasse des Personals. Sie schaut dich an.', 'Die Kaffeekasse des Personals. Ein Schwein aus Porzellan, mit Sonnenbrille.', 'Die Kaffeekasse. Das Schwein lächelt. Tat es das gestern auch?', 'Die Kaffeekasse. Neben dem Schwein steht ein Kaffee. Für dich.', 'Die Kaffeekasse. Das Schwein trägt ein Schild: „3102 zahlt heute nicht.“'][rufStufe(k) + 2], wahl: [
    { text: '100 Sats einwerfen', kostet: { sats: 100 }, pleite: 'Es klimpert nichts mehr.', zeige: 'immer', sagt: 'Klonk. Hinter dem Tresen hebt sich ein Kopf.', wirkung: k => { wirke({ zaehle: 'trinkgeld', laune: 1 }, k); abtPlus(k, 'rezeption', 0.5); } , weiter: 'kasse' },
    { text: 'Runde für alle (1.500 Sats)', wenn: { einmal: 'liegen-runde' }, zeige: 'immer', sperre: 'Heute hat schon jeder einen Kaffee. Zwei machen zappelig.', kostet: { sats: 1500 }, pleite: '1.500 Sats sind gerade nicht drin.', sagt: 'Kaffee für das ganze Haus. In zehn Minuten weiß es die Küche, in zwanzig der Pool.', wirkung: k => { wirke({ einmal: 'liegen-runde', ruf: { personal: 2 }, zaehle: ['nett', 'liegen-runde'], tagebuch: 'Eine Runde Kaffee für das ganze Personal. Das spricht sich herum.' }, k); for (const a of ABT) abtPlus(k, a, 1); funk(k, 3); } },
    { text: 'Hineingreifen', chance: { basis: 0.3, zustand: { betrunken: -0.15 } }, gut: { sagt: '40 Sats. Und ein Knopf. Das Schwein guckt jetzt anders.', wirkung: { sats: 40, laune: -3, zaehle: 'liegen-kassengriff' } }, schlecht: { sagt: 'Das Schwein klemmt. Deine Hand steckt drin. Drei Leute von der Rezeption sehen zu.', wirkung: k => { wirke({ ruf: { personal: -4 }, zaehle: 'daneben', laune: -6, tagebuch: 'Mit der Hand in der Kaffeekasse gestanden. Wörtlich.', dauert: 5 }, k); abtPlus(k, 'rezeption', -4); } } },
    { text: 'Weitergehen' }] }] },
  // Größeres Handtuch-Tier im Zimmer (das tägliche auf dem Bett gehört dem Paket zimmer): bestellt, oder von selbst für Leute, die man mag
  { id: 'liegen-riesentier', ort: '@zimmer', at: [1, 22.9], name: 'Sehr großes Handtuch-Tier', bild: 'ibiza-welt/liegen/riesentier', ohneZeichen: true, wenn: k => grossesTier(k), rede: [{ sagt: 'Neben dem Bett sitzt ein Elefant aus sieben Handtüchern. Er trägt deine Sonnenbrille. Auf dem Bett hätte er nicht gepasst.', wahl: [
    { text: 'Bewundern', sagt: 'Man wünscht sich, zu Hause würde auch mal jemand einen Elefanten falten.', wirkung: k => { tierWeg(k); wirke({ laune: 10, erholung: 4 }, k); } },
    { text: 'Ein Handtuch herausziehen', wenn: k => hat(k.s, 'handtuch') < 3, zeige: 'immer', sperre: 'Drei Handtücher hast du schon. Lass den Elefanten.', sagt: 'Der Rüssel. Der Elefant ist jetzt ein Nilpferd. Aber du hast ein Handtuch, das keine Ausgabe gezählt hat.', wirkung: k => { tierWeg(k); wirke({ gib: { handtuch: 1 }, laune: 3 }, k); } }] }] },
  { id: 'liegen-lappen', ort: '@zimmer', at: [1, 22.9], name: 'Gefaltetes Handtuch', bild: 'ibiza-welt/liegen/lappen', ohneZeichen: true, wenn: k => rufStufe(k) < 0 && fl(k, 'liegen-abt-putzkolonne') < 4 && heuteNoch(k, 'liegen-lappen'), rede: [{ sagt: 'Neben dem Bett liegt ein Waschlappen. Einmal gefaltet. Es soll wohl ein Tier sein. Eine Flunder.', wahl: [
    { text: 'Zurückfalten und einen Zettel dazulegen', sagt: '„Sehr schöne Flunder. Danke.“ Die Putzkolonne wird das lesen. Und zweimal lesen.', wirkung: { einmal: 'liegen-lappen', zaehle: 'nett', flag: { 'liegen-abt-putzkolonne': '+1' } }, dauert: 3 },
    { text: 'Liegen lassen', sagt: 'Die Flunder bleibt. Sie urteilt.', wirkung: { einmal: 'liegen-lappen', laune: -2 } }] }] },
];
const grossesTier = k => heuteNoch(k, 'liegen-tier-gesehen') && (fl(k, 'liegen-tier') === k.l.tag && k.l.tag > 0 || rufStufe(k) >= 2 && k.l.tag % 2 === 0 || fl(k, 'liegen-abt-putzkolonne') >= 8);
const tierWeg = k => wirke({ einmal: 'liegen-tier-gesehen', flagWeg: 'liegen-tier', sammle: { 'liegen-haus': 'liegen-post-tier' } }, k);

// ---------- Kontrolle des Bändchens: nur für Leute, die man hier nicht mag ----------
const BAND = [{ sagt: k => (k.s.band === 'ohne' ? '„Das Bändchen, bitte.“ Pause. „Da ist keins.“ Lange Pause.' : `„Das Bändchen, bitte.“ Es ist ${k.s.band}. Es war auch gestern ${k.s.band}. „Darf ich mal ziehen?“`), wahl: [
  { text: 'Arm hinhalten', wenn: k => k.s.band !== 'ohne', sagt: 'Es wird gezogen, gedreht, gegen das Licht gehalten. „Scheint echt.“', wirkung: { laune: -2 } },
  { text: 'Umdrehen und gehen', wenn: { band: 'ohne' }, sagt: '„Zur Rezeption geht es da lang.“ Du wirst begleitet.', wirkung: { versetze: { ort: 'lobby-palace.rezeption', platz: 'theke' }, zaehle: 'daneben' } },
  { text: '„Das ist angewachsen.“', chance: { basis: 0.4, zustand: { betrunken: 0.1, voll: -0.3 }, wert: { laune: 0.002 } }, gut: { sagt: 'Ein Mundwinkel zuckt. Der erste seit Dienstag.', wirkung: k => { wirke({ laune: 4, zaehle: 'nett' }, k); const a = abtVon(k.f); if (a !== 'haus') abtPlus(k, a, 1); } }, schlecht: { sagt: '„Humor. Steht das in Ihrer Buchung?“ Jetzt will auch der Kollege noch mal gucken.', wirkung: { laune: -4, flag: { 'liegen-funk': '-1' } } } },
  { text: '200 Sats im Händedruck', kostet: { sats: 200 }, pleite: 'Der Händedruck wäre leer.', zeige: 'immer', sagt: '„Ein sehr schönes Bändchen.“', wirkung: k => gebeTg(k, 2) }] }];

// ---------- Stufen ----------
const STUFEN = { '-2': ['Beim Personal bist du jetzt unten durch. „Leider reserviert“ ist ab heute dein zweiter Vorname.', 'verrufen'], '-1': ['Das Personal wird kühl. Das Bier wird warm.', 'nicht gern gesehen'], 0: ['Beim Personal bist du wieder ein Gast wie jeder andere.', 'ein Gast wie jeder andere'],
  1: ['Das Personal grüßt jetzt zuerst.', 'gern gesehen'], 2: ['Stammgast. Es geht schneller, und keiner sagt, warum.', 'Stammgast'], 3: ['Liebling des Hauses. Der Direktor weiß, wie du heißt. Er sagt „Rüffer“.', 'Liebling des Hauses'] };
const zustand = (n, x) => ({ wenn: k => rufStufe(k) === n, ...x });
export const NACHTS = ['Über Nacht macht 3102 im Personalraum die Runde. Nicht im guten Sinn.', 'Im Personalraum fällt der Name 3102. Danach fällt eine Tür.', 'Im Personalraum redet keiner über 3102. Auch das ist Urlaub.', 'Beim Personal heißt es: 3102 ist in Ordnung.', 'Beim Personal heißt es: 3102 zuerst.', 'Im Personalraum hängt jetzt ein Foto. Von uns. Mit Rahmen.'];

export function minute(k) {
  const p = P(k), z = k.s.zaehler;
  // 1. Was gezählt wurde, geht in den Funk; Trinkgeld an einer Karte merkt sich, wer gerade in der Nähe ist
  for (const [key, w, max] of ZAHLT) {
    const neu = (z[key] || 0) - (p.zk[key] || 0);
    p.zk[key] = z[key] || 0;
    if (!(neu > 0)) continue;
    const heute = k.s.heute.n[key] || neu, n = Math.max(0, Math.min(neu, max - (heute - neu)));
    if (n) funk(k, w * n);
    p.tratsch = [...p.tratsch.filter(x => x !== key), key].slice(-4);
    if (key === 'trinkgeld') { const f = k.nahe?.(['personal'], 8), a = f ? abtVon(f) : 'kellner'; if (a !== 'haus') abtPlus(k, a, n); if (f) wirke({ merkeBei: { [f.id]: { tg: `+${n}` } } }, k); }
  }
  for (const [id, wenn, text] of BENIMM) if (heuteNoch(k, `liegen-b-${id}`) && gilt(wenn, k)) { wirke({ einmal: `liegen-b-${id}`, zaehle: 'daneben', tagebuch: text }, k); sag(k, text); }
  // 2. Das Personal redet: jede Urlaubsstunde kommt ein Teil an
  const std = Math.floor(k.l.min / 60);
  if (p.std !== std) { p.std = std; const f = fl(k, 'liegen-funk'); if (f) sprich(k, Math.sign(f) * Math.min(Math.abs(f), 1 + Math.floor(Math.abs(f) / 4))); }
  // 3. Bestellt: je nach Ruf kommt etwas aufs Haus oder es kommt warm
  const best = Object.entries(k.s.heute.n).reduce((n, [key, v]) => n + (key.startsWith('karte:') ? v : 0), 0);
  if (best > p.best) {
    const st = rufStufe(k), w = k.rng();
    if (st >= 1 && w < [0, 0.15, 0.25, 0.4][st]) aufsHaus(k);
    else if (st < 0 && w < (st < -1 ? 0.6 : 0.35)) { wirke({ laune: -4, zaehle: 'liegen-warm' }, k); sag(k, 'Es kommt warm. Lauwarm, mit Fingerabdruck. Beim Nachbartisch klirrt das Eis.'); if (heuteNoch(k, 'liegen-warmbier')) wirke({ einmal: 'liegen-warmbier', tagebuch: 'Warm serviert worden. Das war kein Versehen.' }, k); }
  }
  p.best = best;
  // 4. Stufenwechsel spürt man
  const st = rufStufe(k);
  if (p.st !== st) {
    sag(k, STUFEN[st][0]); buch(k, STUFEN[st][0]);
    if (st === 3) wirke({ sammle: { 'liegen-haus': 'liegen-post-brief' } }, k);
    if (st >= 2 && p.st < st) wirke({ laune: 5 }, k);
    p.st = st;
  }
}
const sprich = (k, d) => { wirke({ ruf: { personal: d } }, k); funk(k, -d); };
// Über Nacht redet das Personal zu Ende; alte Geschichten verblassen (in beide Richtungen, Schlechtes schneller)
export function nacht(k) {
  const f = fl(k, 'liegen-funk');
  if (f) sprich(k, f);
  const r = k.s.ruf.personal || 0;
  if (r < 0) wirke({ ruf: { personal: Math.min(-r, 1.5) } }, k); else if (r > 15) wirke({ ruf: { personal: -0.5 } }, k);
  const stufe = rufStufe(k); // nur wenn sich etwas geändert hat, nicht jeden Morgen derselbe Satz
  if ((k.s.flags['liegen-stufe'] ?? 0) !== stufe) { k.s.flags['liegen-stufe'] = stufe; buch(k, NACHTS[stufe + 2]); }
  P(k).best = 0;
}

export const ruf = {
  // Reihenfolge: Trinkgeld und „Unter vier Augen“ hängen an jeder Figur mit dem Merkmal personal, egal, welchem Paket sie gehört
  anhang: [
    { tags: ['personal'], wahl: [
      { text: 'Trinkgeld geben (100 Sats)', statt: 'rinkgeld', kostet: { sats: 100 }, pleite: 'Gerade ist nichts Kleines da. Auch nichts Großes.', zeige: 'immer', sagt: danke, wirkung: k => gebeTg(k, 1) },
      { text: 'Unter vier Augen …', weiter: 'liegen-haus' }], rede: [VIER_AUGEN] },
    ...nahPersonal, englaender, kraemer,
  ],
  rufworte: {
    personal: { name: 'Personal', stufen: [[30, 'Liebling des Hauses'], [15, 'Stammgast'], [5, 'gern gesehen'], [-4.999, 'ein Gast wie jeder andere'], [-14.999, 'nicht gern gesehen'], [-50, 'verrufen']] },
    englaender: { name: 'Engländer', stufen: [[20, 'mates'], [5, 'all right'], [-4.999, 'kennen sich vom Sehen'], [-14.999, 'Liegen-Krieg'], [-50, 'ewige Handtuch-Feindschaft']] },
    familie: { name: 'Familie', stufen: [[20, 'Lieblingskind'], [5, 'braver Junge'], [-4.999, 'wie immer'], [-14.999, 'Junge, Junge'], [-50, 'enterbt, bis zum Abendessen']] },
    kraemer: { name: 'Krämers', stufen: [[20, 'fast auf Augenhöhe'], [5, 'man grüßt'], [-4.999, 'man kennt sich'], [-14.999, 'man zählt nach'], [-50, 'man spricht mit dem Direktor']] },
  },
  zustaende: {
    'liegen-ruf-verrufen': zustand(-2, { name: 'Verrufen', art: 'schlecht', warte: 1.6, blick: 1.4, mal: { laune: 0.85 }, sprueche: { alle: ['Der Kellner hat gerade durch mich durchgeguckt.'], hildegard: ['Was habt ihr hier angestellt? Man grüßt mich nicht mehr!'], christian: ['Ruf ist auch ein Kurs. Unserer korrigiert gerade.'] } }),
    'liegen-ruf-unbeliebt': zustand(-1, { name: 'Nicht gern gesehen', art: 'schlecht', warte: 1.25, blick: 1.15, sprueche: { alle: ['Die lächeln hier nur noch mit dem Mund.'], micha: ['Mein Bier ist warm. Das von nebenan nicht. Das ist gezielt.'] } }),
    'liegen-ruf-gern': zustand(1, { name: 'Gern gesehen', art: 'gut', warte: 0.9, blick: 0.9 }),
    'liegen-ruf-stamm': zustand(2, { name: 'Stammgast', art: 'gut', warte: 0.75, blick: 0.75, sprueche: { alle: ['Der hat uns gegrüßt. Mit Namen. Fast richtig.'], ramona: ['Im Shop haben sie mir schon einen Stuhl hingestellt.'] } }),
    'liegen-ruf-liebling': zustand(3, { name: 'Liebling des Hauses', art: 'gut', warte: 0.6, blick: 0.55, fund: 1.1, wirkt: { laune: 2 }, sprueche: { alle: ['Ich glaube, die Palme hat sich gerade verbeugt.'], christian: ['Trinkgeld ist kein Aufwand. Das ist eine Position.'] } }),
    'liegen-tipp': { gruppe: true, name: 'Tipp vom Personal', art: 'gut', fund: 1.4 },
    'liegen-tipp-brot': { gruppe: true, name: 'Weiß, wann keiner guckt', art: 'gut' },
    'liegen-tipp-flur': { gruppe: true, name: 'Hinter der Putzkolonne', art: 'gut', blick: 0.75 },
    'liegen-auge': { gruppe: true, name: 'Auge zugedrückt', art: 'gut', blick: 0.4 },
    'liegen-tisch': { gruppe: true, name: 'Auf der guten Liste', art: 'gut', warte: 0.7 },
  },
  // „Leider reserviert“: Die Bestellrestaurants haben für Verrufene keinen Tisch, bis die Rezeption sie auf die Liste setzt oder man sich entschuldigt
  orte: Object.fromEntries(['dona-palazzo', 'portofino', 'first-wine'].map(o => [o, { zugang: [{ wenn: { eins: [{ ohne: 'liegen-ruf-verrufen' }, { nicht: { einmal: 'liegen-tisch' } }] }, sonst: 'Leider alles reserviert. Morgen auch. Es liegt nicht an Ihnen. Doch. Fragen Sie die Kaffeekasse.', wer: 'gaeste-kellner' }] }])),
  punkte,
  aktivitaeten: {
    'liegen-tabletts': { form: 'dauer', name: 'Tabletts tragen', text: 'Vier Gläser, ein Arm, kein Geländer.', min: 25, sek: 8, haltung: 'steht', wirkt: { erholung: -10, satt: -4 },
      ende: k => { wirke({ einmal: 'liegen-tabletts', zaehle: 'nett', ruf: { personal: 1 }, tagebuch: 'Tabletts getragen. Nur eins ist gefallen. Es war das teure.' }, k); abtPlus(k, 'kellner', 3); sag(k, 'Der Kellner klopft dir auf die Schulter. „Zwei Hände wären Standard. Aber gut.“'); }, abbruch: { laune: -1 } },
  },
  dinge: { 'liegen-dankkarte': { name: 'Dankeskarte', text: '„Für das beste Team der Insel.“ Vorgedruckt, aber ehrlich gemeint. Hilft beim Entschuldigen.', stapel: 1, bild: 'ibiza-welt/liegen/dankkarte' } },
  wachen: [{ id: 'liegen-bandkontrolle', name: 'Personal', tags: ['kellner', 'security', 'rezeption'], orte: ['kind:restaurant', 'kind:bar', 'kind:poolbar', 'kind:lobby', 'kind:pool'], wenn: { zustand: ['liegen-ruf-unbeliebt', 'liegen-ruf-verrufen'], einmal: 'liegen-bandkontrolle' }, r: 5, frist: 1.5, pause: 60, ruft: 'Kleinen Moment. Bändchen.', folge: { wirkung: { einmal: 'liegen-bandkontrolle' }, rede: BAND } }],
  sammlungen: { 'liegen-haus': { name: 'Aufs Haus', text: 'Was es nur für Leute gibt, die man hier mag.', eintraege: [
    { id: 'liegen-post-getraenk', name: 'Aufs Haus', text: 'Kam ungefragt. Stand auf keiner Rechnung.', hinweis: 'Wer Trinkgeld gibt, bekommt irgendwann etwas zurück.' },
    { id: 'liegen-post-bettkarte', name: 'Die Bettkarte', text: 'Ein Tagesbett mit Dach. Für Stammgäste.', hinweis: 'Der Poolboy vergibt sie. Nicht an jeden.', bild: 'ibiza-welt/liegen/bettkarte' },
    { id: 'liegen-post-reihe', name: 'Reihe eins, persönlich', text: 'Der Poolboy hat die Liege freigehalten. Mit dem eigenen Ellbogen.', hinweis: 'Den Poolboy unter vier Augen fragen.' },
    { id: 'liegen-post-tier', name: 'Der Elefant', text: 'Sieben Handtücher. Mit Sonnenbrille.', hinweis: 'Die Putzkolonne kann auch groß falten.', bild: 'ibiza-welt/liegen/riesentier' },
    { id: 'liegen-post-tipp', name: 'Nicht im Prospekt', text: 'Ein Tipp, den es offiziell nicht gibt.', hinweis: 'Das Personal weiß mehr, als an der Tür steht.' },
    { id: 'liegen-post-auge', name: 'Ein Auge zugedrückt', text: 'Die Security hat eine Palme bewacht. Anderthalb Stunden.', hinweis: 'Auch Security ist käuflich. Mit Freundlichkeit.' },
    { id: 'liegen-post-brett', name: 'Am Schwarzen Brett', text: 'Der Dankeszettel hängt. Jemand hat zurückgeschrieben: „Gern.“', hinweis: 'Im Personalraum gibt es ein Brett.', bild: 'ibiza-welt/liegen/brett' },
    { id: 'liegen-post-brief', name: 'Brief vom Direktor', text: '„Sehr geehrte Familie Rüffer, Sie sind uns die Liebsten.“', hinweis: 'Wenn das ganze Haus dich mag.', geheim: true }],
    belohnung: [{ ab: 2, text: 'Zwei Einträge: eine Dankeskarte', wirkung: { gib: { 'liegen-dankkarte': 1 } } }, { ab: 5, text: 'Fünf Einträge', wirkung: { sats: 1200 } }, { alle: true, text: 'Alles: das goldene Bändchen, vom Direktor persönlich', wirkung: { band: 'gold', sats: 2000 } }] } },
  nacht: [{ wirkung: nacht }],
  sprueche: [
    { wenn: { heute: { trinkgeld: 3 } }, wer: 'christian', sagt: 'Drei Trinkgelder heute. Ich buche das als Marketing.' },
    { wenn: { heute: { trinkgeld: 1 } }, wer: 'hildegard', sagt: 'Trinkgeld gibt man am letzten Tag, Junge. Und dann wenig.' },
    { wenn: { heute: { daneben: 2 } }, wer: 'hildegard', sagt: 'Was sollen denn die Leute denken!' },
  ],
  // Für die Prüfung des Rahmens sichtbar: diese Einträge vergibt der Code oben (jeder ist in test/ibiza-welt/liegen-ruf.test.mjs erspielt)
  daten: { gefallen: Object.values(GEFALLEN).map(g => g[1]).filter(w => typeof w === 'object'), tipps: ['liegen-tipp', 'liegen-tipp-brot', 'liegen-tipp-flur', 'liegen-auge'].map(zustand => ({ zustand })), haus: { sammle: { 'liegen-haus': ['liegen-post-getraenk', 'liegen-post-reihe', 'liegen-post-tier', 'liegen-post-tipp', 'liegen-post-auge', 'liegen-post-brief'] } } },
};
