// Jahresplan 2027: fertige Muster für die Online-Arten der Monate (welt.js online.kinds). Rein, ohne Imports.
// Eine Art ist { clean(d) → d | null, apply(fach, { id, t, d }, { players }) }. Der Rahmen (js/online-merge.js) nimmt nur signierte
// Nachrichten bekannter Spieler, je Spieler nur neuere (jede Nachricht wirkt genau einmal, auch beim erneuten Mergen) und deckelt das
// Fach bei EXT_MAX Zeichen. Senden im Spiel: api.online.send('m07-bombe', { … }), lesen: api.online.fach('m07-bombe').
// Jede Nachricht kostet ntfy-Kontingent (250 am Tag je IP): gebündelt und selten senden, nie im Sekundentakt.
const ID = /^[\w-]{43}$/;
const int = (v, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.floor(n))) : min; };
// Tag in fester Zeit UTC+1 (wie beim Wichteln), damit Geräte und Action gleich zählen
export const tagOf = t => Math.floor((t + 3_600_000) / 86_400_000);

// 1) Ein Wert je Spieler, der letzte gewinnt (Rangliste: Depotwert, Kilometer der Woche): fach[id] = { ...d, t }
export const jeSpieler = clean => ({ clean, apply(fach, { id, t, d }) { fach[id] = { ...d, t }; } });

// 2) Gemeinsame Summe (gemeinsamer Bau, gemeinsames Schmücken): Nachricht { feld: n, … } zählt dazu.
//    felder = { name: Höchstwert je Nachricht }; fach = { sum: { feld: n }, von: { id: { feld: n } } } (von = Beitrag je Spieler, für die
//    Beitrags-Rangliste). max = Deckel der Summe je Feld.
export function summe(felder, { max = 1e9 } = {}) {
  const names = Object.keys(felder);
  return {
    clean(d) { const o = {}; for (const k of names) { const n = int(d?.[k], 0, felder[k]); if (n > 0) o[k] = n; } return Object.keys(o).length ? o : null; },
    apply(fach, { id, d }) {
      const sum = (fach.sum ||= {}), mine = ((fach.von ||= {})[id] ||= {});
      for (const k of names) { const n = Math.min(d[k] || 0, max - (sum[k] || 0)); if (n > 0) { sum[k] = (sum[k] || 0) + n; mine[k] = (mine[k] || 0) + n; } }
    },
  };
}

// 3) Gemeinsame Merker, einmal gesetzt bleiben sie (Stadtteil am Netz, Bauplan freigeschaltet): Nachricht { k: 'haspe' };
//    fach = { haspe: { von: id, t } }. erlaubt = Liste der Namen.
export const merker = erlaubt => ({
  clean: d => (erlaubt.includes(d?.k) ? { k: d.k } : null),
  apply(fach, { id, t, d }) { fach[d.k] ||= { von: id, t }; },
});

// 4) Postfach: Geschenk an einen anderen Spieler (Wasserbombe, Postkarte, Gratulation). Nachricht { to: Kennung, ...inhalt };
//    fach = { box: { [to]: [{ from, t, ...inhalt }] }, n: { [from]: [tag, anzahl] } }. cleanInhalt(d) → Inhalt | null,
//    max = so viele hebt das Fach je Empfänger auf (die ältesten fallen raus), proTag = Limit je Absender und Tag.
//    Der Empfänger merkt sich in seinem Spielstand, bis zu welchem t er ausgepackt hat (neu = alle mit größerem t).
export function postfach(cleanInhalt, { max = 20, proTag = 1e9 } = {}) {
  return {
    clean(d) { const c = ID.test(d?.to) ? cleanInhalt(d) : null; return c ? { ...c, to: d.to } : null; },
    apply(fach, { id, t, d }, { players }) {
      if (d.to === id || !Object.hasOwn(players, d.to)) return; // nur an andere, bekannte Spieler
      const n = (fach.n ||= {}), day = tagOf(t), mine = n[id]?.[0] === day ? n[id][1] : 0;
      if (mine >= proTag) return;
      n[id] = [day, mine + 1];
      const { to, ...inhalt } = d, box = ((fach.box ||= {})[to] ||= []);
      box.push({ ...inhalt, from: id, t });
      box.splice(0, box.length - max);
    },
  };
}
// Was im Postfach für mich liegt und neuer ist als seit (Zeitpunkt der zuletzt ausgepackten Nachricht)
export const post = (fach, me, seit = 0) => (fach?.box?.[me] || []).filter(x => x.t > seit);
