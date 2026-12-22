// Ibiza-Welt, Paket „familie“: Bauhilfen. Ein Tag wird als Zeilen geschrieben (Zeit, Varianten nach Wetter und Wochentag), dazu
// Überlagerungen (Ereignisse werfen den Tag um). Jeder Planeintrag trägt seinen Spruch gleich mit: Daraus entsteht je Ort und Phase
// ein eigener Gesprächseinstieg (rede mit wenn: { tut }).
const min = z => { const [h, m] = z.split(':').map(Number), v = h * 60 + m; return v < 330 ? v + 1440 : v; };

// Wetter in Tagesabläufen
export const SCHOEN = { wetter: 'schoen' }, REGEN = { wetter: 'regen' }, FLUT = { wetter: 'flut' }, NACHFLUT = { wetter: 'nachflut' }, NASS = { wetter: 'nass' };
export const an = (tag, wetter) => ({ tag, ...(wetter && { wetter }) });

// plan(zeilen, ueber): zeilen = [[von, eintrag | [eintrag, …]], …] (bei gleicher Zeit gilt der erste, dessen wenn passt) ·
// ueber = [{ …eintrag mit wenn, ab?, bis? }]: steht in jedem Zeitfenster (ab bis bis) vor den Zeilen, gilt also, sobald sein Ereignis läuft
export function plan(zeilen, ueber = []) {
  const slots = new Map(zeilen.map(([von, e]) => [von, [].concat(e).sort((a, b) => (b.wenn === FLUT) - (a.wenn === FLUT))])); // bei Flut regnet es auch: Der Eintrag für die Flut geht vor
  for (const u of ueber) if (u.ab && !slots.has(u.ab)) slots.set(u.ab, []);
  const out = [];
  for (const [von, liste] of [...slots].sort((a, b) => min(a[0]) - min(b[0]))) {
    if (liste.some(e => e.weg && !e.wenn)) { for (const e of liste) out.push({ ...e, von }); continue; } // wer schläft, bleibt weg
    for (const { ab, bis, ...u } of ueber) if (min(von) >= min(ab || '05:30') && min(von) < min(bis || '00:30')) out.push({ ...u, von });
    for (const e of liste) out.push({ ...e, von });
  }
  return out;
}

// figur({ …, tag, vorweg, wahl, sonst }): nimmt die Sprüche aus dem Plan und baut das Gespräch: erst vorweg (Gedächtnis, Folgen), dann je
// Planeintrag sein Spruch (wenn: { tut }) mit der gemeinsamen Auswahl, zuletzt der Notnagel. Jedes tut gehört zu genau einem Spruch.
export function figur({ tag, vorweg = [], wahl = [], sonst = '…', ...rest }) {
  const seen = new Map(), orte = [];
  const sauber = tag.map(({ spruch, ...e }) => {
    if (!e.weg && (!e.tut || !spruch)) throw new Error(`familie: ${rest.id} ${e.von} ohne tut oder spruch`);
    if (e.tut) { if (seen.has(e.tut) && seen.get(e.tut) !== spruch) throw new Error(`familie: ${rest.id} „${e.tut}“ doppelt`); if (!seen.has(e.tut)) { seen.set(e.tut, spruch); orte.push({ wenn: { tut: e.tut }, sagt: spruch, wahl }); } }
    return e;
  });
  return { ...rest, tag: sauber, rede: [...vorweg, ...orte, { sagt: sonst, wahl }] };
}

// Gedächtnis mit Tagesbezug: merkTag('x') schreibt den heutigen Urlaubstag, war('figur', 'x', 1) fragt „gestern“ (0 = heute)
export const merkTag = (id, key) => k => { (k.s.merk[id] ||= {})[key] = k.l.tag; };
export const war = (id, key, vor = 0) => k => k.s.merk[id]?.[key] === k.l.tag - vor;
export const TSCHUESS = { text: 'Bis später.' };
// weitere Bilder einer gezeichneten Figur (Haltung sitzt/liegt, Ding in der Hand): art/ibiza-welt/familie/<wer>-<name>.png
export const bilder = (wer, ...namen) => Object.fromEntries(namen.map(n => [n, `ibiza-welt/familie/${wer}-${n}`]));
