// Ibiza-Welt, Bildschicht. Sonnenschirme: morgens auf, abends und bei Regen zu. Schnittstelle: ./index.js
export default { id: 'schirme', karten: ['out'] };
// Ist der Schirm an dieser Stelle gerade offen? Morgens von Reihe zu Reihe auf, abends zu, bei Regen und Sturm zu (für beide Spieler gleich)
export const schirmOffen = (L, x = 0, y = 0) => { const v = (Math.abs(Math.floor(x) * 7 + Math.floor(y) * 3) % 40); return L.min >= 435 + v && L.min < 1095 + v && !L.wetter?.regen && !L.wetter?.flut && (L.wind?.st ?? 0) < 3; };
