// Park-Simulation, Modul sicherheit: Störfälle kommen von selbst. Zeitplan eines Parktags aus Seed, Tag, Gewittertagen und Verschleiß.
import { PLAN, zufall, zwischen } from './regeln.js';

export const SCHWER = { bahn: 1, medizin: 1, gewitter: 1, strom: 1, raeumung: 1 };

/**
 * Mittlerer Verschleiß (0 bis 1) aus der lage eines anderen Moduls: alle Zahlen unter einem Schlüssel „verschleiss“, bis drei Ebenen tief.
 * Eine Lage rechnet in einer Einheit: ganze Zahlen sind Prozent (so liefert sie netze, eine 1 ist 1 %), sonst sind es Anteile von 0 bis 1.
 */
export function verschleiss(lage) {
  const werte = [];
  (function such(o, tiefe) {
    if (!o || typeof o !== 'object' || tiefe > 3) return;
    for (const [k, v] of Object.entries(o)) {
      if (/verschlei(ss|ß)/i.test(k) && Number.isFinite(v)) werte.push(v);
      else such(v, tiefe + 1);
    }
  })(lage, 0);
  if (!werte.length) return null;
  const teiler = werte.some((v) => v > 1) || werte.every(Number.isInteger) ? 100 : 1;
  return Math.max(0, Math.min(1, werte.reduce((a, b) => a + b, 0) / werte.length / teiler));
}

/** Je 28 Tage ein fester Tag für jeden seltenen Fall und vier Gewittertage: Jeder Ablauf kommt im Monat mindestens einmal vor. */
export function monatsplan(seed, monat) {
  const r = zufall(seed, 'monat', monat), tage = [];
  for (let t = 3; t <= 26; t++) tage.push(t);
  for (let i = tage.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [tage[i], tage[k]] = [tage[k], tage[i]]; }
  return { strom: tage[0], rohrbruch: tage[1], kaelte: tage[2], raeumung: tage[3], gewitter: tage.slice(4, 4 + PLAN.gewitterTageJe28) };
}

/** Anzahl aus einer erwarteten Zahl: 0, 1 oder 2. */
function anzahl(r, erwartet) {
  const p = r(), p0 = Math.exp(-erwartet);
  return p < p0 ? 0 : p < p0 + erwartet * p0 ? 1 : 2;
}

/**
 * Plan für einen Tag: { plan: Liste { minute, art, nr } nach Zeit, klein: Meldungen der Technik }. Höchstens PLAN.hoechstens Fälle, Anfänge mindestens PLAN.abstandMin auseinander,
 * nach einem schweren Fall bleibt seine Reserve frei von schweren Fällen.
 * eingang: { gewitter: true/false/null (null = eigener Gewittertag), bahnen, netze: Verschleiß 0 bis 1 oder null }
 */
export function tagesplan(seed, tag, eingang = {}) {
  const r = zufall(seed, 'tag', tag), monat = Math.floor((tag - 1) / 28), imMonat = ((tag - 1) % 28) + 1, fest = monatsplan(seed, monat);
  const faktor = (modul) => 0.4 + 1.8 * (eingang[modul] ?? PLAN.verschleissMittel);
  const liste = [];
  // Die Reihenfolge der Züge ist fest: Gleicher Seed, gleicher Tag, gleiche Eingänge geben denselben Plan.
  for (const art of Object.keys(PLAN.rate)) {
    const n = anzahl(r, PLAN.rate[art] * (PLAN.technik[art] ? faktor(PLAN.technik[art]) : 1));
    for (let i = 0; i < 2; i++) { const m = zwischen(r, PLAN.von, PLAN.bis - 60); if (i < n) liste.push({ art, minute: m, pflicht: false }); }
  }
  for (const art of ['strom', 'rohrbruch', 'kaelte', 'raeumung']) { const m = zwischen(r, PLAN.von + 40, PLAN.bis - 120); if (fest[art] === imMonat) liste.push({ art, minute: m, pflicht: true }); }
  const gewitterMinute = zwischen(r, 780, 1020);
  if (eingang.gewitter ?? fest.gewitter.includes(imMonat)) liste.push({ art: 'gewitter', minute: gewitterMinute, pflicht: true });

  // Zu viele: zuerst fallen die leichten ohne festen Tag.
  liste.sort((a, b) => a.minute - b.minute);
  const gewicht = (e) => (e.pflicht ? 2 : 0) + (SCHWER[e.art] ? 1 : 0);
  while (liste.length > PLAN.hoechstens) {
    let weg = 0;
    liste.forEach((e, i) => { if (gewicht(e) < gewicht(liste[weg]) || (gewicht(e) === gewicht(liste[weg]) && i > weg)) weg = i; });
    liste.splice(weg, 1);
  }
  // Abstände und Reserve: nach hinten schieben, was zu dicht liegt; was nicht mehr in den Tag passt, entfällt.
  const plan = [];
  let frei = 0, schwerFrei = 0;
  for (const e of liste) {
    const minute = Math.max(e.minute, frei, SCHWER[e.art] ? schwerFrei : 0);
    if (minute > PLAN.bis) continue;
    plan.push({ minute, art: e.art, nr: plan.length });
    frei = minute + PLAN.abstandMin;
    if (SCHWER[e.art]) schwerFrei = minute + PLAN.reserveMin[e.art];
  }
  // Kleine Meldungen der Technik, die niemand entscheiden muss: eigene Züge nach dem Plan, damit sie ihn nicht verschieben.
  const klein = [];
  for (let i = 0, n = zwischen(r, 0, 3); i < 3; i++) { const e = { minute: zwischen(r, 420, 1380), was: ['gegenstand', 'sturz', 'tuer', 'zaun'][zwischen(r, 0, 3)], nr: i }; if (i < n) klein.push(e); }
  return { plan, klein: klein.sort((x, y) => x.minute - y.minute) };
}
