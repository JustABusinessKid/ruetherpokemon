// Ibiza-Welt, Paket „markt“, Punkt 6: die Razzia. Geplant wird sie morgens (selten, öfter je genauer das Haus hinsieht) oder mitten am Tag, wenn viel Geld fließt
// oder Dave telefoniert. Wer aufpasst, sieht sie 25 Minuten vorher kommen: Ware in die Kiste, Tafel umdrehen. Sonst: öffnen, schmieren, reden oder rennen.
import { rnd, hat, nimm, wirke, hhmm, REG } from '../kern.js';
import { P, sag, michaMeldet, heiz, buche, stufe, POOL, KISTE } from './stand.js';
import { heissWare } from './handel.js';
import { laeuft, raeume } from './verleih.js';

export const RAZZIA = 'markt-razzia', DAUER = 45, VORHER = 25, DURCH = 'markt-razzia-durch';
export const kommt = k => { const z = P(k).razzia; return z.um > 0 && !z.da && k.l.min < z.um; };
export const gewarnt = k => kommt(k) && P(k).razzia.warn === 1;
export function plane(k, um) { const z = P(k).razzia; if (z.um || k.l.min > 1200) return false; P(k).razzia = { tag: k.l.tag, um: Math.round(um), warn: 0, da: 0, pause: 0 }; return true; } // höchstens eine am Tag
export function neuerTag(k) {
  const p = P(k);
  p.razzia = { tag: k.l.tag, um: 0, warn: 0, da: 0, pause: 0 };
  if (p.gesamt > 0 && rnd(k.l.tag, 4711) < 0.1 + p.hitze / 140) plane(k, 660 + rnd(k.l.tag, 4712) * 360);
}
export function minute(k) {
  const p = P(k), min = k.l.min;
  if (!p.razzia.um && p.heute > 900 && p.hitze > 45) plane(k, min + 40);
  const z = p.razzia;
  if (!z.um || z.da) return;
  if (!z.warn && min >= z.um - VORHER && min < z.um) {
    z.warn = 1;
    if (p.dave.st === 'partner') sag(k, `Dave kommt gelaufen: „Inspection, mate! ${hhmm(z.um)}!“ Ware in die Kiste, Tafel umdrehen.`);
    else if (stufe(k) >= 2) michaMeldet(k, `„Kontrolle am Pool, ${hhmm(z.um)}. Von mir hast du das nicht.“ Ware in die Kiste, Tafel umdrehen.`);
  } else if (min >= z.um) {
    z.da = 1;
    if (min > z.um + DAUER) return; // in der Zwischenzeit war keiner da: Die Kontrolle auch nicht mehr
    wirke({ loese: { [RAZZIA]: DAUER } }, k);
    if (!laeuft(k)) return;
    if (z.pause) return sag(k, 'An der Tafel steht „Familientreffen“. Die Kontrolle zählt zehn Verwandte und geht weiter.');
    const weg = Math.round(p.miete.kasse * 0.4); p.miete.kasse -= weg;
    raeume(k, 9, `Die Kontrolle räumt deine freien Liegen ab${weg ? ` und nimmt ${weg} Sats aus der Dose mit. Als Beweis` : ''}.`);
    if (weg) buche(k, `Razzia: ${weg} aus der Kasse beschlagnahmt`);
  }
}
const wert = k => heissWare(k).reduce((s, id) => s + (REG.dinge.get(id).hehler || 15) * hat(k.s, id), 0);
const zieheEin = k => { const n = heissWare(k).reduce((s, id) => s + hat(k.s, id), 0); for (const id of heissWare(k)) nimm(k.s, id, hat(k.s, id)); if (n) buche(k, `Razzia: ${n} Stück beschlagnahmt`); heiz(k, -40); return n; };
const oeffne = k => {
  const w = wert(k), n = zieheEin(k);
  if (!n) return wirke({ ruf: { personal: 1 }, laune: 2 }, k);
  const busse = Math.min(200, 50 + Math.round(w / 4)); buche(k, 'Razzia: Bußgeld', -busse); wirke({ laune: -5, ruf: { personal: -2 } }, k);
  if (w >= 400) wirke({ festnahme: 'Hehlerei' }, k);
};
const gefasst = k => { zieheEin(k); wirke({ laune: -6 }, k); };
const wache = { id: 'markt-razzia-wache', name: 'Kontrolle', tags: ['markt-kontrolle'], r: 5, frist: 1.5, pause: 120, ruft: 'Kontrolle! Taschen auf, bitte.', wenn: { ereignis: RAZZIA, einmal: DURCH }, ausser: { zustand: 'versteckt' },
  folge: { wirkung: { einmal: DURCH, zaehle: 'markt-kontrolliert' }, rede: [{ sagt: k => `Reine Routine. Im Haus fehlen Sachen, und am Pool werden Liegen vermietet. ${heissWare(k).length ? 'In deiner Tasche klappert es.' : 'Deine Taschen sind leer. Ein gutes Gefühl.'}`, wahl: [
    { text: 'Taschen öffnen', wirkung: k => { P(k).hand = heissWare(k).length ? 'heiss' : ''; oeffne(k); }, sagt: k => (P(k).hand === 'heiss' ? 'Alles auf den Tisch. Es wird ein voller Tisch. Eingezogen, dazu ein Bußgeld.' : 'Nichts. Eine Zimmerkarte und Krümel. „Schönen Urlaub noch.“') },
    { text: 'Ein Schein im Klemmbrett (150 Sats)', kostet: { sats: 150 }, chance: { kunst: 'handeln', basis: 0.55, ruf: { personal: 0.01 } }, gut: { sagt: '„Das Klemmbrett ist heute sehr schwer. Ich gehe mal.“', wirkung: k => { heiz(k, -30); wirke({ zaehle: 'markt-geschmiert' }, k); } }, schlecht: { sagt: '„Ist das für mich? Kollege! Der wollte mir Geld geben!“', wirkung: k => { gefasst(k); wirke({ festnahme: 'Bestechung', fahndung: 10 }, k); } } },
    { text: '„Das gehört alles meiner Mutter.“', wenn: k => heissWare(k).length > 0, chance: { kunst: 'bluff', basis: 0.45, traegt: { kittel: 0.2 } }, gut: { sagt: '„Zwei Aschenbecher?“ „Sie hat Besuch.“ Er schreibt es wirklich auf.', wirkung: k => heiz(k, -20) }, schlecht: { sagt: '„Dann rufen wir Ihre Mutter an.“ Das will keiner. Eingezogen.', wirkung: gefasst } },
    { text: 'Weglaufen', sagt: 'Es klappert bei jedem Schritt.', wirkung: { tat: { was: 'Vor der Razzia geflüchtet', schwere: 15, zeuge: true }, jagd: { von: ['markt-kontrolle', 'security'], n: 2, ruft: 'Halt! Kontrolle!', sek: 9, grund: 'Razzia', gefasst, entkommen: k => { heiz(k, -10); wirke({ laune: 8, tagebuch: 'Einer Razzia davongelaufen. Mit vollen Taschen.' }, k); } } } }] }] } };

const kontrolleure = { id: 'markt-kontrolle', name: 'Kontrolleur', n: 2, look: { haut: '#E0B088', haar: '#1E1E24', hemd: '#22303C', hose: '#1E1E24', hut: 'kappe', hand: 'klemmbrett' }, tags: ['personal', 'security', 'markt-kontrolle'], verteilt: true,
  tag: [{ von: '05:30', weg: true }, { von: '05:31', runde: [POOL, 'bossa', KISTE, POOL], takt: 15, tut: 'kontrolliert Taschen', wenn: { ereignis: RAZZIA } }],
  rede: [{ sagt: 'Wir suchen Hoteleigentum. Sie glauben nicht, was alles in einen Strandbeutel passt.' }] };
const wagen = { id: 'markt-streife', at: [36, 107], name: 'Golfwagen mit Klemmbrettern', bild: 'ibiza-welt/markt/streife', ohneMerk: true, wenn: k => gewarnt(k) || k.l.ereignisse.includes(RAZZIA), rede: [
  { wenn: { ereignis: RAZZIA }, sagt: 'Der Golfwagen ist leer. Die beiden sind schon unterwegs und schauen in Taschen.' },
  { sagt: k => `Zwei Klemmbretter auf dem Sitz. Oben steht: „Kontrolle Pool Palace, ${hhmm(P(k).razzia.um)}. Hehlerei, Liegen.“ Noch ist keiner da.`, wahl: [
    { text: 'Den Weg zur Kiste zeigen', wirkung: { flag: { 'ziel-ort': KISTE } }, sagt: 'Heiße Ware hinein, Deckel zu. Die Tafel lässt sich umdrehen.' }, { text: 'Danke' }] }] };
const security = { tags: ['security'], nah: [{ wenn: gewarnt, r: 3, sagt: k => `Um ${hhmm(P(k).razzia.um)} sind wir am Pool. Ich habe nichts gesagt.` }] };

export default { figuren: [kontrolleure], punkte: [wagen], wachen: [wache], anhang: [security],
  ereignisse: [{ id: RAZZIA, name: 'Razzia am Pool', text: 'Kontrolle am Pool Palace. „Reine Routine“, sagt die Security. Zu zweit.', chance: 0, dauer: DAUER }] };
