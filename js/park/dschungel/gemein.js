// Park-Welt, Paket „dschungel“: was leute.js, tiere.js und pfad.js gemeinsam brauchen
import { SCHRITT, ZIELE } from '../bild/dschungel.js';

export const parkName = k => (k.s.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane');
export const schritt = k => k.s.flags[SCHRITT] || 0;
export const chef = k => (k.s.tasche.generalschluessel || 0) > 0; // Christian leitet den Park, sein Schlüssel macht aus einer Frage eine Anweisung
export const hatte = (k, album, id) => k.s.alben[album]?.[id] != null;
export const zahl = (k, album) => Object.keys(k.s.alben[album] || {}).length;
export const gestern = (k, flag) => k.s.flags[flag] != null && k.s.flags[flag] < k.l.tag; // Merker mit Tagesnummer: ist es schon einen Urlaubstag her?
export const heute = flag => k => k.s.flags[flag] === k.l.tag;
export const tagZu = flag => k => { k.s.flags[flag] = k.l.tag; };

// Das Forscherbuch: Schritt 1 bis 5 mit dem Ort, zu dem die goldene Spur führt, dem Rätsel und dem Satz, der es auflöst
export const SEITEN = [null,
  { name: 'Die Sonne', ort: 'park.weg-der-vergessene-tempel-2', wo: 'am Bogen mit der goldenen Scheibe, links unter dem Lager', vers: 'Die Sonne hat Durst.', hilfe: 'Die Scheibe am Bogen lässt sich drehen. Richtung Wasser.' },
  { name: 'Der Frosch', ort: 'park.weg-der-vergessene-tempel-1', wo: 'am Steinfrosch vor dem kleinen Wasserfall', vers: 'Der Frosch redet nur mit vollem Mund.', hilfe: 'Am Teich steht eine Kalebasse. Wasser holen, dem Frosch ins Maul.' },
  { name: 'Die Katze', ort: 'park.weg-pfad-der-ahnen-3', wo: 'an der schwarzen Statue neben dem Expeditionscafé', vers: 'Wer sie anfasst, hat verloren.', hilfe: 'Nicht anfassen. Hinstellen und zurückstarren, bis sie nachgibt.' },
  { name: 'Die Trommel', ort: 'park.weg-pfad-der-ahnen-4', wo: 'an der Tür in den Wurzeln des Riesenbaums', vers: 'Klopf an, wie sie trommeln.', hilfe: 'Kurz, kurz, lang. Die Trommler machen es vor.' },
  { name: 'Das Idol', ort: 'park.weg-der-vergessene-tempel-4', wo: 'in der Nische rechts vom Lager', vers: 'Einer muss es wecken.', hilfe: 'Hand auf die Stirn.' }];
export const ziel = n => (SEITEN[n] ? { flag: { 'ziel-ort': SEITEN[n].ort }, kennt: SEITEN[n].ort } : {});
export const zeigSchritt = k => { const n = schritt(k), S = SEITEN[n]; return S ? `Zeichen ${n} von 5, ${S.name}: „${S.vers}“ Zu finden ${S.wo}.` : n > 5 ? 'Alle fünf Seiten sind voll. Das Idol war wach. Hinten im Buch steht: „Wiederholen erlaubt, einmal am Tag.“' : 'Noch leer. Die Professorin im Forscherlager weiß, wie es anfängt.'; };
export const weiterZu = n => ({ flag: { [SCHRITT]: n, ...(SEITEN[n] ? { 'ziel-ort': SEITEN[n].ort } : {}) }, ...(SEITEN[n] ? { kennt: SEITEN[n].ort } : {}) });
export { SCHRITT, ZIELE };
export const mitte = ([x, y]) => [x - 0.5, y - 0.5]; // Punkte zählen Felder (der Rahmen nimmt deren Mitte), die Motive der Karte sind auf den Bildpunkt gemessen

// Figuren stehen auf festen Feldern: Der eigene Plan sagt nur, wann sie da sind, der Anhang wo (docs/ibiza-welt.md, „anhang“: ohne von geht der Eintrag vor, solange sein wenn gilt)
export const steht = (figur, ...tag) => ({ figur, tag });
export const DA = (von, bis, ort, platz = 'treff', x = {}) => [{ von: '05:30', weg: true }, { von, ort, platz, ...x }, { von: bis, weg: true }];
export const TROCKEN = { nicht: { wetter: 'gewitter' } };
export const rhythmus = [{ f: 190, f2: 120, type: 'triangle', t: 0.11, g: 0.2 }, { f: 190, f2: 120, type: 'triangle', t: 0.24, g: 0.2 }, { f: 92, f2: 54, type: 'sine', t: 0.5, g: 0.3 }];
