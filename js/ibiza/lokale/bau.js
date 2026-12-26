// Ibiza-Welt, Paket „lokale“: Baukasten für die Lokale von Ibiza-Stadt. Nichts hier kennt ein bestimmtes Lokal.
// Zettel (was am Tisch aufläuft) im eigenen Teil des Spielstands; alles, was andere fragen dürfen, als Merker:
//   lokale-verbot-<nn> Hausverbot · lokale-schuld-<nn> geprellte Sats · lokale-geprellt Zahl der geprellten Zechen · lokale-stamm-<nn> Stammgast ab 2
import { REG, TAG0, TAG1, minuten, hhmm, gilt, wirke, karte, serviere, zugang } from '../kern.js';
import { ORTE } from '../orte.gen.js';

export const L = id => `lokale-${id}`, ORT = nn => `stadt.lokal-${nn}`, WIRT = nn => L(`wirt-${nn}`), KELLNER = nn => L(`k-${nn}`);
export const BILD = 'ibiza-welt/lokale/';
export const fmt = n => Math.round(n).toLocaleString('de-DE');
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const sats = k => k.env?.sats?.get?.() ?? 0, text = (t, k) => (typeof t === 'function' ? t(k) : t);
export const flag = (k, f) => +k.s.flags[f] || 0;

// ---------- Spielstand ----------
export function clean(raw) {
  const r = plain(raw) ? raw : {}, zettel = {};
  for (const [nn, l] of Object.entries(plain(r.zettel) ? r.zettel : {})) {
    if (!/^\d\d$/.test(nn) || !Array.isArray(l)) continue;
    const z = l.filter(p => Array.isArray(p) && typeof p[0] === 'string' && Number.isFinite(+p[1])).slice(-16).map(p => [p[0].slice(0, 48), Math.max(0, Math.min(99_999, Math.round(+p[1])))]);
    if (z.length) zettel[nn] = z;
  }
  return { zettel };
}
export const st = k => (k.s.pakete.lokale ||= clean());
export const zettel = (k, nn) => st(k).zettel[nn] || [];
export const summe = (k, nn) => zettel(k, nn).reduce((n, p) => n + p[1], 0);
export const streiche = (k, nn, test) => { const l = zettel(k, nn), weg = l.filter(test); if (weg.length) st(k).zettel[nn] = l.filter(p => !test(p)); if (!zettel(k, nn).length) delete st(k).zettel[nn]; return weg.reduce((n, p) => n + p[1], 0); };
export const stamm = (k, nn) => flag(k, L(`stamm-${nn}`)) >= 2;
export const verbot = (k, nn) => !!k.s.flags[L(`verbot-${nn}`)];
// Wer zweimal geprellt hat und noch irgendwo Hausverbot hat, hängt im Fenster: Alle Wirte nehmen Risikozuschlag
export const gezeichnet = k => flag(k, L('geprellt')) >= 2 && Object.keys(k.s.flags).some(f => f.startsWith('lokale-verbot-'));

// ---------- Preise ----------
// Grundpreis mal Lage: Kreuzfahrttag am Hafen, Zettel im Fenster, Stammgast, Eigenheit des Lokals (faktor)
export function preis(k, Lk, grund) {
  let f = 1;
  if (Lk.viertel === 'hafen' && gilt({ ereignis: 'hafen-kreuzfahrt' }, k)) f *= 1.25;
  if (gezeichnet(k)) f *= 1.3;
  if (stamm(k, Lk.nn)) f *= 0.85;
  if (Lk.faktor) f *= Lk.faktor(k);
  return Math.round(grund * f / 10) * 10;
}
function schreibAn(k, Lk, name, grund) {
  const z = (st(k).zettel[Lk.nn] ||= []);
  if (Lk.gedeck && z.every(p => p[0] === 'Platzgebühr')) z.push(...Lk.gedeck(k)); // steht ab dem ersten Teller auf dem Zettel (auch nach der Platzgebühr des Schleppers); sehen tut man es erst auf der Rechnung
  z.push([name, preis(k, Lk, grund)]);
  if (z.length > 16) z.splice(0, z.length - 16, ['Übertrag', z.slice(0, z.length - 15).reduce((n, p) => n + p[1], 0)]);
}
// Posten: po(Lk, 'kennung', 'Name', 'Text', Sats, Wirkung, { wenn, sperre, sagt, dauert, insel: '<eintrag>', bild })
// Am Tisch (Lk.tab) läuft er auf den Zettel, an der Theke wird sofort gezahlt. Jeder Posten zählt für „Durch die Stadt gegessen“.
const VOLL = 'Für dich nur noch Wasser. Auch das kostet hier.';
// Wer keinen eigenen Satz zum Servieren hat, bekommt einen des Hauses
const SERVIERT = (Lk, name) => [`${name}. ${Lk.wirt.name} stellt es hin und ist schon wieder weg.`, `${name}. Heiß, sagt ${Lk.wirt.name}. Es stimmt.`, `${name}. Am Nebentisch schaut einer, was du bekommen hast.`, `${name}. Dazu eine Serviette aus Papier, dünn wie ein Versprechen.`];
export function po(Lk, id, name, text, grund, wirkung, x = {}) {
  const { insel, dazu = [], ...r } = x, alk = wirkung.pegel >= 10;
  const w = [{ wirkung }, { wirkung: { sammle: { 'lokale-gegessen': insel ? [L(`in-${Lk.nn}`), L(`g-${insel}`)] : L(`in-${Lk.nn}`) }, zaehle: 'lokale-bestellt' } }, ...dazu];
  return { id: L(`${Lk.nn}-${id}`), name, text, sagt: SERVIERT(Lk, name.replace(/^\d+ · |^\w+: /, '')), ...r, ...(alk && { wenn: r.wenn ? { alle: [r.wenn, { ohne: 'voll' }] } : { ohne: 'voll' }, sperre: r.sperre || VOLL }),
    ...(Lk.tab ? { rechnung: k => preis(k, Lk, grund), wirkung: [...w, { wirkung: k => schreibAn(k, Lk, name, grund) }] } : { preis: grund, wirkung: w }) };
}

// ---------- Zahlen, Trinkgeld, Stammgast ----------
// Nach dem Zahlen: Zettel weg, Besuch gezählt; großzügig = ein Schritt zum Stammgast. Stammgäste bekommen einmal am Tag einen aufs Haus.
function bezahlt(k, Lk, gross) {
  const nn = Lk.nn, war = stamm(k, nn);
  delete st(k).zettel[nn];
  wirke({ flag: { [L(`besuch-${nn}`)]: '+1' }, zaehle: 'lokale-bezahlt', merkeBei: { [WIRT(nn)]: { gezahlt: '+1' } } }, k);
  if (gross) wirke({ flag: { [L(`stamm-${nn}`)]: `+${gross}` }, ruf: { wirte: 3 }, zaehle: 'trinkgeld', laune: 3 }, k);
  let t = gross ? Lk.wirt.dank || 'Das merkt man sich hier.' : 'Der Bon kommt auf einem Tellerchen. Das Tellerchen bleibt.';
  if (!war && stamm(k, nn)) { t += ` ${Lk.wirt.name}: „Ab jetzt hast du hier einen Tisch. Den guten.“`; wirke({ tagebuch: `Stammgast: ${Lk.name}.`, effekt: { art: 'steigt', was: 'stern', gruppe: true, n: 6 }, ton: 'levelup' }, k); }
  if (stamm(k, nn) && gilt({ einmal: L(`haus-${nn}`) }, k)) { t += ` ${Lk.haus || 'Dazu ein Kräuterlikör aufs Haus.'}`; wirke({ einmal: L(`haus-${nn}`), pegel: 8, laune: 6, zaehle: 'lokale-aufs-haus' }, k); }
  return t;
}
const zahle = (k, Lk, mal = 1, gross = 0) => { const n = Math.round(summe(k, Lk.nn) * mal); if (sats(k) < n) return (k.zt = 'Das Konto sagt nein.'); wirke({ sats: -n }, k); k.zt = bezahlt(k, Lk, gross); };
// Rechnung als Satz: jede Zeile, dann die Summe
const liste = (k, nn) => { const z = zettel(k, nn); return `${z.slice(-6).map(([n, s]) => `${n} ${fmt(s)}`).join(', ')}${z.length > 6 ? ' und der Rest von vorhin' : ''}. Macht ${fmt(summe(k, nn))} Sats.`; };

// ---------- Zeche prellen ----------
// Tat mit Zeuge, der Kellner rennt hinterher, Hausverbot, die Schuld bleibt stehen. x.von: wer rennt (Vorgabe: der Wirt des Lokals), x.vorher: Wirkung vor der Jagd
export function prelle(k, Lk, x = {}) {
  const nn = Lk.nn, n = summe(k, nn);
  delete st(k).zettel[nn];
  wirke({ flag: { [L(`verbot-${nn}`)]: true, [L(`schuld-${nn}`)]: `+${n}`, [L('geprellt')]: '+1' }, merkeBei: { [WIRT(nn)]: { geprellt: '+1' } }, ruf: { wirte: -6 }, zaehle: 'lokale-geprellt',
    tat: { was: `Zeche geprellt (${Lk.name})`, schwere: n >= 3000 ? 15 : 10, zeuge: x.zeuge ?? true }, tagebuch: `${Lk.name}: gegangen, ohne zu zahlen. ${fmt(n)} Sats.` }, k);
  if (flag(k, L('geprellt')) === 2) wirke({ tagebuch: 'In den Fenstern der Lokale hängt jetzt ein Zettel. Mit Zeichnung.' }, k);
  if (x.vorher) wirke(x.vorher, k);
  if (x.jagd !== false) wirke({ jagd: { von: x.von || [KELLNER(nn)], n: x.n || 1, ruft: Lk.wirt.ruft || 'La cuenta! Die Rechnung!', sek: 8, grund: 'Zechprellerei',
    entkommen: { laune: 8, erholung: -4, zaehle: 'lokale-entwischt', tagebuch: `Dem Kellner vom ${Lk.name} davongelaufen.` }, gefasst: kk => gestellt(kk, Lk) } }, k);
}
function gestellt(k, Lk) { // eingeholt: doppelt zahlen, so weit es reicht. Das Hausverbot bleibt, bis man sich beim Wirt entschuldigt
  const nn = Lk.nn, n = flag(k, L(`schuld-${nn}`)), z = Math.min(sats(k), n * 2);
  wirke({ sats: -z, laune: -8, zaehle: 'lokale-gestellt', sagt: `${Lk.wirt.name} hat dich. Das kostet ${fmt(z)} Sats und deinen Stolz.`, ...(z >= n * 2 ? { flagWeg: L(`schuld-${nn}`) } : {}) }, k);
}
// Beim Wirt: Schuld doppelt zahlen, dann ist das Hausverbot weg
const suehne = (k, Lk) => { const nn = Lk.nn, n = Math.max(200, flag(k, L(`schuld-${nn}`)) * 2); if (sats(k) < n) return (k.zt = 'So viel hast du nicht. Er wartet. Er hat Zeit.'); wirke({ sats: -n, flagWeg: [L(`verbot-${nn}`), L(`schuld-${nn}`)], ruf: { wirte: 3 }, tagebuch: `${Lk.name}: Schuld beglichen. Man darf wieder hinein.` }, k); k.zt = Lk.wirt.vergibt || 'Er zählt nach. Zweimal. „Gut. Setz dich. Aber da, wo ich dich sehe.“'; };
const suehneWahl = Lk => ({ text: k => `Schuld begleichen und entschuldigen (${fmt(Math.max(200, flag(k, L(`schuld-${Lk.nn}`)) * 2))} Sats)`, wirkung: k => suehne(k, Lk), sagt: k => k.zt });

// ---------- Die Rüthers am Tisch ----------
// Jeder bestellt auf seine Art, wenn man ihn lässt: Er sucht selbst aus der Karte aus, es wird serviert wie bestellt (und läuft auf den Zettel).
const satt = p => Math.max(0, ...[].concat(p.wirkung).map(w => +(w?.wirkung?.satt ?? w?.satt) || 0));
const WAEHLT = {
  hildegard: l => [...l].sort((a, b) => a.sats - b.sats)[0],                                               // das Billigste
  viktor: l => [...l].sort((a, b) => satt(b.p) - satt(a.p))[0],                                           // das Größte
  christian: l => [...l].filter(q => satt(q.p) > 0).sort((a, b) => satt(b.p) / b.sats - satt(a.p) / a.sats)[0] || l[0], // die beste Rendite
  micha: (l, k) => l[(k.l.tag * 7 + 6) % l.length],                                                         // „die Sieben“
  ramona: l => [...l].sort((a, b) => b.sats - a.sats)[Math.min(1, l.length - 1)],                           // das Zweitteuerste: Das Teuerste ist für Angeber
};
const SAGT = {
  hildegard: (p, s) => `Hildegard: „${p}. Und Leitungswasser.“ Der Kellner: „Wasser kostet.“ Hildegard: „Hier kostet das Wasser Geld.“ Sie steckt das Brot ein.`,
  viktor: (p, s) => `Viktor: „${p}. Die große Portion. Und ich stehe heute nicht mehr auf.“ Er meint es.`,
  christian: (p, s) => `Christian: „${p}, ${fmt(s)} Sats. Das ist die beste Rendite auf der Karte. Ich habe alle durchgerechnet.“`,
  micha: (p, s) => `Micha: „Ich nehm die Sieben. Ohne alles.“ Die Sieben ist: ${p}. Er fragt nach dem WLAN.`,
  ramona: (p, s) => `Ramona zeigt auf den Nachbartisch: „Das da.“ Es ist: ${p}. Sie rechnet schon mit.`,
};
const NEBENBEI = { hildegard: { gib: { 'liegen-broetchen': 1 }, laune: 2 }, viktor: { erholung: 4 }, christian: { laune: 3 }, micha: { laune: 2 }, ramona: { laune: 2 } };
function lass(k, Lk, wer, kid0) {
  const kid = typeof kid0 === 'function' ? kid0(k) : kid0, l = (karte(kid, k)?.posten || []).filter(q => !q.aus).map(q => ({ p: q.p, sats: q.rechnung || q.sats || 1 }));
  const q = l.length && WAEHLT[wer](l, k), r = q && serviere(kid, q.p.id, k);
  if (!r?.ok) return (k.zt = 'Die Küche winkt ab. Gerade gibt es nichts.');
  wirke({ ...NEBENBEI[wer], zaehle: L(`bestellt-${wer}`) }, k);
  k.zt = SAGT[wer](q.p.name, q.sats);
}
const NAME = { hildegard: 'Hildegard', viktor: 'Viktor', christian: 'Christian', micha: 'Micha', ramona: 'Ramona' };
const lassWahl = (Lk, kid) => Object.keys(NAME).map(wer => ({ text: `${NAME[wer]} bestellen lassen`, wenn: { team: wer }, wirkung: k => lass(k, Lk, wer, kid), sagt: k => k.zt }));
// … und jeder hat an der Rechnung seinen eigenen Zug (je einmal am Tag)
const einmalHeute = (key, o) => ({ ...o, wenn: { alle: [o.wenn, { einmal: key }] }, wirkung: [{ wirkung: { einmal: key } }, { wirkung: o.wirkung }] });
const rechnungZuege = Lk => { const nn = Lk.nn, extra = p => !!Lk.gedeck && (Lk.gedeckNamen || []).includes(p[0]); return [
  einmalHeute(L('zug-hildegard'), { text: 'Hildegard feilscht', wenn: { team: 'hildegard' }, dauert: 5, wirkung: k => { const z = zettel(k, nn), i = z.reduce((b, p, j) => (p[1] > z[b][1] ? j : b), 0), n = Math.min(z[i]?.[1] || 0, Math.round(summe(k, nn) * 0.1 / 10) * 10); if (z[i]) z[i][1] -= n; k.zt = `Hildegard: „In D-Mark wäre das ein Mittagessen für vier.“ Der Kellner streicht ${fmt(n)} Sats. Damit sie aufhört.`; }, sagt: k => k.zt }),
  einmalHeute(L('zug-viktor'), { text: 'Viktor verlangt den Preisaushang', wenn: { team: 'viktor' }, dauert: 10, wirkung: k => { const n = streiche(k, nn, extra); k.zt = n ? `Viktor: „Was nicht angeschrieben steht, ist nicht geschuldet.“ Er hat recht. ${fmt(n)} Sats verschwinden vom Zettel.` : 'Viktor liest den Aushang. Ganz. „Alles rechtens“, sagt er. Es klingt enttäuscht.'; }, sagt: k => k.zt }),
  einmalHeute(L('zug-ramona'), { text: 'Ramona rechnet nach', wenn: { team: 'ramona' }, dauert: 5, wirkung: k => { const n = streiche(k, nn, p => p[0] === 'Rundung'); k.zt = n ? `Ramona: „Die Summe stimmt nicht.“ Sie zeigt mit dem Finger darauf. ${fmt(n)} Sats „Rundung“ sind weg.` : 'Ramona rechnet nach. „Stimmt auf den Sat.“ Das ärgert sie fast.'; }, sagt: k => k.zt }),
  einmalHeute(L('zug-micha'), { text: 'Micha repariert das Kartengerät', wenn: { team: 'micha' }, dauert: 10, chance: { kunst: 'technik', basis: 0.45 },
    gut: { sagt: 'Micha hat es aus- und wieder eingeschaltet. Das Gerät piept zum ersten Mal seit März. Fünfzehn Prozent Nachlass, und man kennt ihn jetzt.', wirkung: k => { for (const p of zettel(k, nn)) p[1] = Math.round(p[1] * 0.85 / 10) * 10; wirke({ flag: { [L(`stamm-${nn}`)]: '+1' } }, k); }, weiter: 'rechnung' },
    schlecht: { sagt: 'Jetzt piept es dauernd. „Nur bar“, sagt der Kellner. Er sagt es zu Micha.', wirkung: { ruf: { wirte: -1 } }, weiter: 'rechnung' }, wirkung: {} }),
  { text: k => `Christian gibt Trinkgeld nach Formel (${fmt(summe(k, nn) * 1.07)} Sats)`, wenn: { alle: [{ team: 'christian' }, k => sats(k) >= summe(k, nn) * 1.07] }, wirkung: k => { zahle(k, Lk, 1.07); wirke({ ruf: { wirte: 1 }, zaehle: 'trinkgeld' }, k); k.zt = `Christian: „Sieben Prozent. Mehr gibt der Markt nicht her.“ ${k.zt}`; }, sagt: k => k.zt }, // reicht für ein Nicken, nicht für den Stammtisch
]; };

// ---------- Tisch ----------
// tisch(Lk, { id, ort, platz, karte, gruss: [statt der Sätze des Wirts], wahl: [eigene Optionen], rechnung: [eigene Optionen an der Rechnung], prellen: { text, wahl } })
export function tischRede(Lk, x = {}) {
  const nn = Lk.nn, ort = x.ort || ORT(nn), kid = x.karte || L(nn), offen = k => zugang(ort, k), W = Lk.wirt;
  return [
    { wenn: k => verbot(k, nn), sagt: W.verbot || `${W.name} stellt sich vor den Tisch. „Für dich ist hier zu. Du weißt, warum.“`, wahl: [suehneWahl(Lk), { text: 'Gehen.' }] },
    { wenn: k => !offen(k).ok && !summe(k, nn), sagt: k => offen(k).grund || Lk.zu },
    { sagt: k => `${stamm(k, nn) ? (W.stamm || 'Ah. Der gute Tisch ist frei. Für dich immer.') : text([].concat(x.gruss || W.gruss)[k.l.tag % [].concat(x.gruss || W.gruss).length], k)}${summe(k, nn) ? ` Auf dem Zettel: ${fmt(summe(k, nn))} Sats.` : ''}`,
      wirkung: [{ wenn: k => stamm(k, nn), wirkung: { zustand: { 'lokale-stammtisch': 90 } } }],
      wahl: [
        ...(x.karten || [{ text: 'Die Karte, bitte.', tun: { karte: kid } }]),
        { text: 'Die Rechnung, bitte.', wenn: k => summe(k, nn) > 0, zeige: 'immer', sperre: 'Noch steht nichts auf dem Zettel.', ...(x.rechnungDauert && { dauert: x.rechnungDauert }), weiter: 'rechnung' },
        ...(x.wahl || []), ...lassWahl(Lk, kid),
        { text: 'Aufstehen und gehen', wenn: k => !summe(k, nn) },
        { text: 'Aufstehen und gehen (der Zettel liegt noch da)', wenn: k => summe(k, nn) > 0, weiter: 'prellen' },
      ] },
    { id: 'rechnung', nur: true, sagt: k => (summe(k, nn) ? `${W.name}: „${liste(k, nn)}“` : 'Der Zettel ist leer. So gefällt er dir am besten.'), wahl: [
      { text: k => `Zahlen (${fmt(summe(k, nn))} Sats)`, wenn: k => summe(k, nn) > 0 && sats(k) >= summe(k, nn), zeige: 'immer', sperre: 'Dafür reicht es nicht.', wirkung: k => zahle(k, Lk), sagt: k => k.zt },
      { text: k => `Zahlen, „stimmt so“ (${fmt(summe(k, nn) * 1.2)} Sats)`, wenn: k => summe(k, nn) > 0 && sats(k) >= summe(k, nn) * 1.2, wirkung: k => zahle(k, Lk, 1.2, 1), sagt: k => k.zt },
      ...(x.rechnung || []), ...rechnungZuege(Lk),
      { text: 'Ich habe nicht genug dabei.', wenn: k => summe(k, nn) > 0 && sats(k) < summe(k, nn), dauert: 60, wirkung: k => { k.zt = `${W.name} zeigt auf die Spüle. Eine Stunde später sind die Teller sauber und der Zettel auch.`; delete st(k).zettel[nn]; wirke({ erholung: -12, laune: -6, nass: 15, zaehle: 'lokale-abwasch', tagebuch: `${Lk.name}: Zeche abgespült.` }, k); }, sagt: k => k.zt },
      { text: 'Zeche prellen', wenn: k => summe(k, nn) > 0, weiter: 'prellen' }, { text: 'Noch nicht.' }] },
    { id: 'prellen', nur: true, sagt: k => x.prellen?.text || `Auf dem Zettel stehen ${fmt(summe(k, nn))} Sats. ${W.name} schaut gerade woandershin. Wer jetzt geht, sollte schnell gehen.`, wahl: [
      ...(x.prellen?.wahl || [{ text: 'Rennen!', wirkung: k => prelle(k, Lk), sagt: 'Der Stuhl fällt um. Das war das Startsignal.' }]),
      { text: 'Doch lieber zahlen.', weiter: 'rechnung' }] },
  ];
}
export const tisch = (Lk, x = {}) => ({ id: x.id || L(`${Lk.nn}-tisch`), ort: x.ort || ORT(Lk.nn), platz: x.platz || 'sitz', jede: true, klein: true, name: `Tisch · ${Lk.name}`, zeichen: 'teller', ohneMerk: true, rede: tischRede(Lk, x) });

// Der Zettel im Fenster: hängt an jedem Lokal mit Hausverbot, sobald man zweimal geprellt hat
export const fensterZettel = Lk => ({ id: L(`${Lk.nn}-zettel`), ort: ORT(Lk.nn), platz: 'tuer', name: 'Zettel im Fenster', zeichne: { form: 'brief', farbe: '#F4EFD8' }, wenn: k => gezeichnet(k) && verbot(k, Lk.nn) && gilt({ einmal: L(`ab-${Lk.nn}`) }, k),
  rede: [{ sagt: k => `Im Fenster hängt ein Zettel: „Diese Gäste zahlen nicht.“ Darunter eine Zeichnung. ${k.team.map(w => NAME[w] || w).join(', ')}: gut getroffen. Alle Wirte der Stadt nehmen jetzt Risikozuschlag.`, wahl: [
    { text: 'Abreißen', wirkung: { einmal: L(`ab-${Lk.nn}`), tat: { was: 'Aushang abgerissen', schwere: 5, r: 6 }, laune: 3 }, sagt: 'Weg. Morgen hängt ein neuer. Er hat einen Kopierer.' },
    { text: 'Hängen lassen' }] }] });

// ---------- Wirt ----------
// Steht 20 Minuten vor dem Öffnen an seinem Platz und geht 10 Minuten nach Schluss. Lk.wirt: { name, look, gruss, haus (Sprüche), tipp, wahl, rede, nah, plausch, ruft, dank, stamm, verbot }
const LOS = [['hafen-kreuzfahrt', 'Wenn ein Kreuzfahrtschiff am Kai liegt, kostet unten am Hafen alles ein Viertel mehr.'], ['nachtleben-parade', 'Um zehn zieht die Parade durch La Marina zum Hafen.'], ['altstadt-sonnenuntergang', 'Zum Sonnenuntergang stehen alle oben auf dem Bollwerk.'], ['stadtleute-siesta', 'Von zwei bis fünf ist Siesta. Dann haben die Läden zu, die Küchen bis vier offen.'], ['ausflug-letzter-bus', 'Der letzte Bus fährt zehn nach zwölf. Danach wird es teuer.']];
export const KLATSCH = [
  ['In der Bodega an Sa Carrossa gibt es zwei Karten. Sag „Unes herbes, sense gel“. Dann holt sie die richtige.', 'lokale-wissen-herbes'],
  ['Pep von der Barca Vella kocht dir, was du selbst mitbringst. Die Fischer am Kai verkaufen bis zehn.', null],
  ['Im Mirador am Kai steht das Gedeck erst auf der Rechnung. Lass Viktor nach dem Aushang fragen.', null],
  ['Der Koch vom Bastió raucht immer um halb im Weinkeller. Dann ist die Küche leer und das Fenster offen. Ich sag das nur so.', 'lokale-wissen-fenster'],
  ['Bei Vicent gibt es keine Karte. Es gibt, was es gibt. Wer fragt, was es sonst gibt, isst woanders.', null],
  ['Der Mitternachtsofen nimmt nach zwölf Nachtzuschlag. Wer vorher bestellt, zahlt den alten Preis.', null],
  ['Im Café an der Vara de Rey kommt die Rechnung nie von selbst. Die Alten legen das Geld einfach auf den Tisch.', null],
];
function klatsch(k, Lk) {
  const los = LOS.filter(([id]) => REG.ereignisse.has(id)), i = (k.l.tag + +Lk.nn) % KLATSCH.length, [text, wissen] = KLATSCH[i], a = los.length ? los[(k.l.tag + +Lk.nn) % los.length][1] : 'Heute ist nichts. Das ist hier auch etwas.';
  wirke({ ...(wissen && { flag: { [wissen]: true } }), zaehle: 'lokale-klatsch' }, k);
  return `${Lk.wirt.name} beugt sich vor. „${a} Und: ${text}“`;
}
const zeiten = Lk => { const t = []; for (const [a, b] of Lk.offen) { const von = Math.max(TAG0, minuten(a) - 20); t.push({ von: hhmm(von), ort: ORT(Lk.nn), platz: 'personal', was: 'kellner', tut: 'bedient' }); if (minuten(b) + 10 < TAG1) t.push({ von: hhmm(minuten(b) + 10), weg: true }); } return t[0].von === '05:30' ? t : [{ von: '05:30', weg: true }, ...t]; };
export function wirt(Lk) {
  const nn = Lk.nn, W = Lk.wirt;
  return { id: WIRT(nn), name: W.name, zeigName: true, tags: ['wirt', 'lokale-kellner', KELLNER(nn)], look: { hemd: '#FFFFFF', hose: '#28282F', kurz: false, ...W.look }, tag: zeiten(Lk),
    nah: [...(W.nah || []), { wenn: k => verbot(k, nn), r: 4, sagt: 'Du nicht.', einmal: 'besuch' }, { wenn: k => stamm(k, nn), r: 3, sagt: W.stammNah || 'Der übliche Tisch?', einmal: 'tag' }, { wenn: { zustand: 'hungrig' }, r: 3, sagt: W.hunger || 'Du siehst hungrig aus. Das ist hier heilbar.', einmal: 'tag' }],
    ...(W.plausch && { plausch: W.plausch }),
    rede: [...(W.rede || []),
      { wenn: k => verbot(k, nn), sagt: W.verbot || '„Du. Die Rechnung von neulich liegt noch bei mir. Sie ist nicht kleiner geworden.“', wahl: [suehneWahl(Lk), { text: 'Gehen.' }] },
      { sagt: W.haus, wahl: [
        ...(Lk.tab ? [{ text: 'Einen Tisch, bitte.', sagt: 'Such dir einen aus. Ich komme. Die Tische draußen haben die Karte.' }] : Lk.ohneKarte ? [] : [{ text: 'Die Karte, bitte.', tun: { karte: L(nn) } }]),
        ...(W.wahl || []),
        { text: 'Was empfiehlst du?', sagt: W.tipp },
        { text: 'Was ist los in der Stadt?', wenn: k => stamm(k, nn), zeige: 'immer', sperre: 'Das erzählt man hier nur Stammgästen. Großzügiges Trinkgeld hilft.', sagt: k => klatsch(k, Lk) },
        { text: 'Nichts, danke.' }] }] };
}
// Ein ganzes Lokal aus seiner Beschreibung: Ort (Name, Zeiten, Hausverbot), Karte, Wirt, Tische oder Theke, Zettel im Fenster.
// Theke mit ein paar Stühlen davor (ohne tab): Am Platz wird bestellt und gezahlt wie an der Theke
export function lokal(Lk) {
  const nn = Lk.nn, kid = L(nn), tab = !!Lk.tab;
  return {
    orte: { [ORT(nn)]: { name: Lk.name, offen: Lk.offen, zu: Lk.zu, zugang: [{ wenn: k => !verbot(k, nn), sonst: `Hausverbot im ${Lk.name}. Die Schuld beim Wirt begleichen hilft.`, wer: WIRT(nn) }, ...(Lk.zugang || [])], ...(Lk.klang && { klang: Lk.klang }) } },
    karten: { [kid]: { name: Lk.name, text: Lk.text, ort: ORT(nn), warte: Lk.warte ?? (tab ? 3 : 1.2), ruf: 'wirte', art: 'essen', bringt: [KELLNER(nn)], zettel: 'auf den Zettel', ...(tab && { platz: 'sitz' }), ...Lk.karte, posten: Lk.posten } },
    figuren: [wirt(Lk)],
    punkte: [...(tab ? [tisch(Lk, Lk.tisch), fensterZettel(Lk)] : ORTE[ORT(nn)]?.spots?.sitz?.length ? [{ id: L(`${nn}-platz`), ort: ORT(nn), platz: 'sitz', jede: true, klein: true, name: `Platz · ${Lk.name}`, zeichen: 'teller', tun: { karte: kid } }] : []), ...(Lk.theke === false ? [] : [{ id: L(`${nn}-theke`), ort: ORT(nn), platz: 'theke', i: 0, name: Lk.name, zeichen: tab ? 'glas' : 'teller', ...(Lk.thekeTun ? { tun: Lk.thekeTun } : tab ? { rede: [{ sagt: `An der Theke von ${Lk.wirt.name} wird nicht bestellt. Dafür gibt es die Tische. Und ihn.` , wahl: [{ text: 'Zum Tisch gehen' }, { text: 'Den Aushang lesen', sagt: Lk.aushang || `Im Fenster: „${Lk.name}“. Darunter die Zeiten, mit Kreide nachgebessert.`, wirkung: { kennt: ORT(nn) } }] }] } : { tun: { karte: kid } }) }])],
  };
}
