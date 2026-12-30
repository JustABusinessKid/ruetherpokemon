// Park-Welt: drei Knöpfe im Blatt „Mehr“ (weltDef().mehr, js/ibiza/ui.js): Oberfläche ausblenden, Bildstufe Hoch oder Mobil, Bildschirmfoto.
// Die Bildstufe gehört dem Gerät, nicht dem Spielstand. „Mobil“: Figuren und Wetter in halber Auflösung (dichte, js/quest/view.js), Flammen, Dampf und Möwen stehen (bild/leben.js sanft).
import { hhmm } from '../ibiza/kern.js';

const FACH = 'bildstufe', fach = () => { try { return globalThis.localStorage ?? null; } catch { return null; } }; // gesperrter Speicher: Die Wahl gilt dann bis zum Neuladen
let stufe = null;
export const mobil = () => (stufe ??= fach()?.getItem(FACH) === 'mobil' ? 'mobil' : 'hoch') === 'mobil';
export function setMobil(an) { stufe = an ? 'mobil' : 'hoch'; try { fach()?.setItem(FACH, stufe); } catch { /* voll oder gesperrt */ } }
export const dichte = () => (mobil() ? 1 : 2);

// Was im Bild übereinanderliegt (Karte, Figuren, Kronen, Nacht, Regen), sind eigene Flächen. Hier kommen sie auf eine: gleiche Reihenfolge, Deckkraft, Mischung. Knöpfe und Blätter gehören nicht dazu
export function fotografiere(buehne, d = Math.min(2, globalThis.devicePixelRatio || 1)) {
  const B = buehne.getBoundingClientRect(), cv = Object.assign(document.createElement('canvas'), { width: Math.round(B.width * d), height: Math.round(B.height * d) }), g = cv.getContext('2d');
  const geh = (e, a) => {
    const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || (a *= +c.opacity) < 0.01) return;
    const r = e.getBoundingClientRect(), x = r.left - B.left, y = r.top - B.top, bild = /^(IMG|CANVAS)$/.test(e.tagName) && (e.naturalWidth ?? e.width) > 0 && (e.naturalHeight ?? e.height) > 0;
    if (r.width && r.height && x < B.width && y < B.height && x + r.width > 0 && y + r.height > 0) {
      g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = a; g.globalCompositeOperation = c.mixBlendMode === 'normal' ? 'source-over' : c.mixBlendMode; g.imageSmoothingEnabled = c.imageRendering !== 'pixelated'; if ('filter' in g) g.filter = c.filter;
      if (c.backgroundColor !== 'rgba(0, 0, 0, 0)') { g.fillStyle = c.backgroundColor; g.fillRect(x, y, r.width, r.height); }
      if (bild) g.drawImage(e, x, y, r.width, r.height);
    }
    for (const k of e.children) geh(k, a);
  };
  geh(buehne.querySelector('.q-bild'), 1); return cv;
}
async function gib(cv, name) { // über den Teilen-Dialog, sonst als Datei
  const blob = await new Promise(r => cv.toBlob(r, 'image/png')); if (!blob) return 'Das Bild ist nichts geworden.';
  const datei = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [datei] })) try { await navigator.share({ files: [datei] }); return 'Geteilt.'; } catch (e) { if (e?.name === 'AbortError') return ''; }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10_000); return 'Bild gespeichert.';
}
function verstecke(el) {
  const b = Object.assign(document.createElement('button'), { className: 'pw-ansicht-zeig', textContent: 'Anzeige' });
  b.addEventListener('click', e => { e.stopPropagation(); el.classList.remove('pw-ansicht-leer'); b.remove(); }); el.append(b); el.classList.add('pw-ansicht-leer');
}
/** Knöpfe im Blatt „Mehr“: [{ name, tu(el, welt) }], el = die Oberfläche der Welt */
export const mehr = () => [
  { name: 'Oberfläche ausblenden', tu(el, welt) { welt.zu(); verstecke(el); } },
  { name: `Bildstufe: ${mobil() ? 'Mobil' : 'Hoch'}`, tu(el, welt) { setMobil(!mobil()); welt.mehr(); } },
  { name: 'Bildschirmfoto', async tu(el, welt) { welt.zu(); let t; try { t = await gib(fotografiere(el.parentNode), `ruether-go-${hhmm(welt.lage.min).replace(':', '-')}.png`); } catch { t = 'Das Bild ist nichts geworden.'; } if (t) welt.tun({ sagt: t }); } },
];
