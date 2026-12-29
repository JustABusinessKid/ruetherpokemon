// Verkehr in den Gängen rund um die Gruppe: Karts, Transporter, Reinigungsmaschinen, bei Störfall die Rettung. Die Simulation rechnet Fahrten mit 750 Metern je Parkminute,
// das sind 150 m in der Sekunde; was man sieht, fährt darum hier mit echten 45 km/h. Von der Simulation kommt nur, wie viel und welche Klasse unterwegs ist.
// Ohne Bild und ohne Welt: test/park/gaenge-fahren.test.mjs
import { ZUGAENGE, weg, amGang, stelle, punkt } from './netz.js';
import { neu, schritt, ARTEN, RECHTS } from './fahren.js';

export const NAH = 62, WEIT = 95; // so weit weg (Felder) taucht einer auf, ab hier ist er vergessen
// Wer wann fährt: Anteile je Klasse. Zur Anlieferung und am Morgen Ware, nachts Reinigung, tagsüber Technik
export function mischung(min, tore = false) {
  const m = min % 1440, nachts = m < 330 || m >= 1290, frueh = m >= 300 && m < 570;
  return tore ? { technik: 2, sicherheit: 2 } : nachts ? { reinigung: 5, technik: 3, sicherheit: 2 } : frueh ? { ware: 6, technik: 2, reinigung: 2 } : { technik: 4, ware: 4, sicherheit: 1, reinigung: 1 };
}
export const menge = min => { const m = min % 1440; return m >= 300 && m < 570 ? 8 : m >= 570 && m < 1230 ? 6 : 4; };
const ART = { technik: 'kart', sicherheit: 'kart', ware: 'transporter', reinigung: 'kehr', rettung: 'rettung' };
const zieh = (anteile, r) => { let s = 0; for (const n of Object.values(anteile)) s += n; r *= s; for (const [k, n] of Object.entries(anteile)) if ((r -= n) < 0) return k; return Object.keys(anteile)[0]; };

export function verkehr(zufall) { // zufall() → 0 bis 1
  const V = { autos: [], ab: 0, nr: 0, ruf: null }; // ruf: Klasse des Fahrzeugs, das jemand bestellt hat
  // Eine Fahrt, die an p vorbeiführt: Start gut außer Sicht, sonst sähe man ihn erscheinen
  function fahrt(p, gesperrt, klasse) {
    const hier = amGang(p).kante;
    for (let n = 0; n < 8; n++) {
      const a = ZUGAENGE[Math.floor(zufall() * ZUGAENGE.length)], b = ZUGAENGE[Math.floor(zufall() * ZUGAENGE.length)], w = a !== b && weg(a.at, b.at, gesperrt);
      if (!w || !w.stuecke.includes(hier)) continue;
      let s0 = -1; for (let s = 0; s < w.len; s += 2) { const [x, y] = punkt(w, s), d = Math.hypot(x - p[0], y - p[1]); if (d < NAH) { s0 = d > 24 ? s : -1; break; } if (d >= NAH) s0 = s; }
      if (s0 < 0) continue;
      const art = ART[klasse], q = stelle(w, s0, RECHTS); if (V.autos.some(o => Math.hypot(o.x - q.x, o.y - q.y) < 9)) continue;
      return neu(art, klasse, w, { s: s0, v: ARTEN[art].v * 0.7, nr: ++V.nr, farbe: Math.floor(zufall() * 4), fahrer: Math.floor(zufall() * 997) });
    }
    return null;
  }
  /** Ein Bild weiter. um: { p: [x, y], min, eigen (das Kart der Gruppe), steht: [abgestellte], leute, zu(nr), gesperrt: [Gangstücke], einsatz: Rettung fährt } → was die anderen dabei taten: [{ auto, was }] */
  V.takt = (dt, um) => {
    V.autos = V.autos.filter(f => !f.da && Math.hypot(f.x - um.p[0], f.y - um.p[1]) < WEIT);
    V.ab -= dt;
    const rettung = V.autos.some(f => f.klasse === 'rettung');
    if (V.ab <= 0) {
      const f = V.autos.length < menge(um.min) || (um.einsatz && !rettung) || V.ruf ? fahrt(um.p, um.gesperrt || [], um.einsatz && !rettung ? 'rettung' : V.ruf || zieh(mischung(um.min, um.tore), zufall())) : null;
      if (f) { V.autos.push(f); if (f.klasse === V.ruf) V.ruf = null; } V.ab = f ? 2 + zufall() * 4 : 0.7;
    }
    const alle = [...V.autos, ...(um.eigen ? [um.eigen] : []), ...(um.steht || [])], aus = [];
    for (const f of V.autos) if (f.raus > 0) { f.raus -= dt; f.v = 0; } /* ausgestiegen, besieht den Schaden */ else for (const was of schritt(f, dt, { andere: alle, zu: um.zu, leute: um.leute, weste: um.weste })) { if (was === 'da') f.da = true; aus.push({ auto: f, was }); }
    for (const f of V.autos) if (f.still > 25 && Math.hypot(f.x - um.p[0], f.y - um.p[1]) > 24) f.da = true; // steht außer Sicht fest: vergessen
    return aus;
  };
  return V;
}
