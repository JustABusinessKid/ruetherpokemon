// Ibiza-Welt: Oberfläche über der Quest-Bühne (nur Browser). Uhr und Phase, Zustände, Tasche, Tagebuch, Sammlungen, Gesprächsfenster,
// Karten, Aktivitäten, Missionsstart. Optik „Pixel-Kneipe“ (css/theme.css, css/ibiza/kern.css). Die Welt (welt.js) liefert fertige
// Modelle (blatt, hud); hier wird nur gezeichnet und geklickt. Pakete fassen diese Datei nie an.
import { esc } from '../ui.js';
import { REG, hhmm, TAG0, WT, rufWort, rufName } from './kern.js'; // rufWort, rufName: Notausgang liegen
import { PHASEN, WT_NAME } from './uhr.js';

const fmt = n => (Number(n) || 0).toLocaleString('de-DE');
const bild = b => (b.gesicht ? `<img class="iw-kopf" src="sprites/${esc(b.gesicht)}.png" alt="">` : b.bild ? `<img class="iw-kopf" src="art/${esc(b.bild)}.png" alt="">` : '');
const kopf = (titel, extra = '') => `<div class="iw-kopfzeile"><b>${esc(titel)}</b>${extra}<button data-a="zu" aria-label="Schließen">×</button></div>`;
const zeit = min => hhmm(min);

export function createUi(stage, welt) {
  const el = Object.assign(document.createElement('div'), { className: 'iw hidden' });
  el.innerHTML = `<div class="iw-hud"><div class="iw-uhr"><b class="iw-zeit"></b><span class="iw-phase"></span></div><div class="iw-ort"></div><button class="iw-raus hidden" data-a="raus">Aussteigen</button><div class="iw-zust"></div></div>
    <div class="iw-leiste"><button data-a="tasche">Tasche</button><button data-a="buch">Tagebuch</button><button data-a="alben">Album</button><button data-a="test" class="iw-testknopf">Test</button></div>
    <div class="iw-blatt hidden" role="dialog"></div>`;
  stage.appendChild(el);
  const $ = s => el.querySelector(s), blattEl = $('.iw-blatt');
  let root = null, hudKey = '', sichtKey = '', test = false;

  const RENDER = {
    rede: b => `<div class="iw-rede">${bild(b)}<div><b class="iw-name">${esc(b.name)}</b><p>${esc(b.text)}</p></div></div>
      <div class="iw-wahl">${b.wahl.length ? b.wahl.map((o, i) => `<button data-a="wahl" data-i="${i}" class="${o.aus ? 'aus' : ''}${o.mission ? ' gold' : ''}">${esc(o.text)}${o.aus && o.grund ? `<small>${esc(o.grund)}</small>` : ''}</button>`).join('') : `<button data-a="weiter" class="primary">${b.dann ? 'Weiter' : 'Alles klar'}</button>`}</div>`,
    // >>> ibiza:liegen  Warum: Ruf als Wort statt als nackte Zahl, sobald ein Paket Worte liefert (kern.js rufWort); hier und im Tagebuch
    karte: b => `${kopf(b.name, b.ruf != null ? `<span class="iw-ruf">Ruf: ${esc(rufWort(REG.karten.get(b.id)?.ruf, b.ruf))}</span>` : '')}${b.text ? `<p class="iw-text">${esc(b.text)}</p>` : ''}
      <ul class="iw-posten">${b.posten.map(p => `<li class="${p.aus ? 'aus' : ''}"><button data-a="bestell" data-id="${esc(p.id)}">${p.bild ? `<img src="art/${esc(p.bild)}.png" alt="">` : ''}<span><b>${esc(p.name)}${p.neu ? '<i class="iw-neu">neu</i>' : ''}</b><small>${esc(p.aus && p.grund ? p.grund : p.text)}</small></span><em>${p.nimmt ? esc(p.nimmt) : p.euro != null ? `${fmt(p.euro)} €<br>${fmt(p.sats)} Sats` : p.sats ? `${fmt(p.sats)} Sats` : p.rechnung ? `${fmt(p.rechnung)} Sats<br>aufs Zimmer` : 'inklusive'}</em></button></li>`).join('')}</ul>
      ${b.trinkgeld ? '<div class="iw-fuss"><button data-a="trinkgeld">Trinkgeld geben (100 Sats)</button></div>' : ''}`,
    // <<<
    warte: b => `${kopf(b.name)}<p class="iw-text">${esc(b.text)}</p><div class="iw-bar"><i></i></div>`,
    tasche: b => `${kopf('Tasche', `<span class="iw-band iw-band-${esc(b.band)}">Bändchen: ${esc(b.band)}</span>`)}
      ${b.dinge.length ? `<ul class="iw-posten">${b.dinge.map(d => `<li><button data-a="ding" data-id="${esc(d.id)}">${d.bild ? `<img src="art/${esc(d.bild)}.png" alt="">` : ''}<span><b>${esc(d.name)}${d.n > 1 ? ` ×${d.n}` : ''}${d.an ? '<i class="iw-neu">an</i>' : ''}</b><small>${esc(d.text)}</small></span><em>${d.platz ? (d.an ? 'Ausziehen' : 'Anziehen') : d.nutzbar ? 'Benutzen' : ''}</em></button></li>`).join('')}</ul>` : '<p class="iw-text">Leer. Wie der Kühlschrank zu Hause.</p>'}`,
    buch: b => `${kopf('Urlaubstagebuch')}
      <div class="iw-werte">${b.werte.map(w => `<span><b>${esc(w.name)}</b><span class="iw-bar klein"><i style="width:${w.v}%"></i></span></span>`).join('')}</div>
      ${b.zust.length ? `<div class="iw-zust frei">${b.zust.map(z => `<i class="${esc(z.art)}">${esc(z.name)}</i>`).join('')}</div>` : ''}
      ${b.ruf.length ? `<p class="iw-text">Ruf: ${b.ruf.map(([k, n]) => `${esc(rufName(k))}: ${esc(rufWort(k, n))}`).join(' · ')}</p>` : ''}
      <h4>Heute</h4>${b.heute.length ? `<ol class="iw-buch">${b.heute.map(e => `<li><b>${zeit(e.min)}</b> ${esc(e.text)}</li>`).join('')}</ol>` : '<p class="iw-text">Noch nichts. Der Tag ist jung.</p>'}
      ${b.gestern.length ? `<h4>Gestern</h4><ol class="iw-buch">${b.gestern.map(e => `<li><b>${zeit(e.min)}</b> ${esc(e.text)}</li>`).join('')}</ol>` : ''}`,
    alben: b => `${kopf('Sammlungen')}${b.liste.length ? `<ul class="iw-posten">${b.liste.map(a => `<li><button data-a="album" data-id="${esc(a.id)}">${a.bild ? `<img src="art/${esc(a.bild)}.png" alt="">` : ''}<span><b>${esc(a.name)}</b><small>${esc(a.text)}</small></span><em>${a.n}/${a.von}</em></button></li>`).join('')}</ul>` : ''}${b.rest ? `<p class="iw-text">${b.liste.length ? `Noch ${b.rest} unentdeckt.` : 'Noch keine Sammlung entdeckt. Einfach irgendwo anfangen.'}</p>` : ''}`,
    album: b => `${kopf(b.name, `<span class="iw-ruf">${b.n}/${b.von}</span>`)}${b.text ? `<p class="iw-text">${esc(b.text)}</p>` : ''}
      <ul class="iw-album">${b.eintraege.map(e => `<li class="${e.da ? 'da' : ''}">${e.bild ? `<img src="art/${esc(e.bild)}.png" alt="">` : '<span class="iw-leer"></span>'}<b>${esc(e.name)}</b><small>${esc(e.text)}</small></li>`).join('')}</ul>
      ${b.belohnung.map(x => `<p class="iw-lohn ${x.da ? 'da' : ''}">${esc(x.text)}</p>`).join('')}<div class="iw-fuss"><button data-a="alben">Alle Sammlungen</button></div>`,
    akt: b => `<div class="iw-kopfzeile"><b>${esc(b.name)}</b></div><p class="iw-text">${esc(b.text)}</p><p class="iw-text iw-stand"></p><div class="iw-bar"><i></i></div><div class="iw-fuss">${b.vor ? '<button data-a="akt" data-id="vor">Vordrängeln</button>' : ''}<button data-a="akt" data-id="ab">${b.form === 'anstehen' ? 'Gehen' : 'Abbrechen'}</button></div>`,
    platz: b => `${kopf(b.name)}<p class="iw-text">${esc(b.text)}${b.bis ? ` Bis ${esc(b.bis)}.` : ''}</p><div class="iw-fuss">${b.frei ? `<button data-a="platz" class="primary">${esc(b.knopf)}</button>` : ''}${b.nutzen ? `<button data-a="platz" data-id="nutzen" class="primary">${esc(b.nutzen)}</button>` : ''}${b.mein ? '<button data-a="platz">Freigeben</button>' : ''}${b.raeumen ? `<button data-a="platz" data-id="raeumen">${esc(b.raeumen)}</button>` : ''}${b.nehmen ? `<button data-a="platz" data-id="nehmen">${esc(b.nehmen)}</button>` : ''}</div>`,
    fahrzeug: b => `${kopf(b.name)}<p class="iw-text">${esc(b.text)}</p><div class="iw-fuss">${b.ok ? `<button data-a="einsteigen" class="primary">${esc(b.knopf)}${b.kostet ? ` (${esc(b.kostet)})` : ''}</button>` : ''}<button data-a="zu">Lieber nicht</button></div>`,
    mission: b => `${kopf(b.name)}<p class="iw-text">${esc(b.text)}</p>${b.ok ? `<p class="iw-text"><b>${fmt(b.sats)} Sats</b>${b.neu ? '' : ' (schon geschafft)'}</p><div class="iw-fuss"><button data-a="los" class="primary">Los</button><button data-a="zu">Später</button></div>` : ''}`,
    // >>> ibiza:weltlauf  Warum: Der Test-Knopf zeigte nur die ersten 40 Ereignisse; zusammen haben die Pakete mehr, und jedes seltene Ereignis muss anspringbar sein (ohne slice)
    test: () => { const L = welt.lage, s = welt.stand; return `${kopf('Welt stellen (Test)')}
      <p class="iw-text">${esc(WT_NAME[WT[L.wt]])}, ${esc(L.zeit)} · Tag ${L.tag} · ${esc(L.sig)}</p>
      <div class="iw-fuss">${PHASEN.map(p => `<button data-a="zeit" data-id="${p.von}">${esc(p.name)}</button>`).join('')}</div>
      <div class="iw-fuss">${WT.map(w => `<button data-a="tag" data-id="${w}">${w}</button>`).join('')}<button data-a="zeit" data-id="+60">+1 Std</button></div>
      <div class="iw-fuss">${['schoen', 'regen', 'flut', 'nachflut'].map(w => `<button data-a="wetter" data-id="${w}">${w}</button>`).join('')}<button data-a="wetter" data-id="">Wetter nach Plan</button></div>
      <div class="iw-werte regler">${[...REG.groessen].map(([id, G]) => `<label><b>${esc(G.name)}</b><input type="range" min="0" max="100" value="${Math.round(s.werte[id])}" data-wert="${esc(id)}"></label>`).join('')}</div>
      <div class="iw-fuss"><button data-a="gib">Alle Dinge +1</button><button data-a="band">Bändchen wechseln</button><button data-a="neu">Stand zurücksetzen</button></div>
      ${REG.ereignisse.size ? `<h4>Zum nächsten Ereignis springen</h4><div class="iw-fuss">${[...REG.ereignisse.values()].map(E => `<button data-a="ereignis" data-id="${esc(E.id)}">${esc(E.name || E.id)}</button>`).join('')}</div>` : ''}`; },
    // <<<
  };
  function zeigeBlatt(b) {
    test = false;
    blattEl.classList.toggle('hidden', !b);
    blattEl.className = `iw-blatt${b ? ` iw-b-${b.art}${b.form ? ` iw-f-${b.form}` : ''}` : ' hidden'}`;
    blattEl.innerHTML = b ? RENDER[b.art]?.(b) || '' : '';
  }
  const zeigeTest = () => { test = true; blattEl.className = 'iw-blatt iw-b-test'; blattEl.innerHTML = RENDER.test(); };
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a, id = b.dataset.id;
    if (a === 'zu') { if (test) { test = false; zeigeBlatt(null); } else welt.zu(); }
    else if (a === 'tasche') welt.tasche(); else if (a === 'buch') welt.buch(); else if (a === 'alben') welt.album(); else if (a === 'album') welt.album(id);
    else if (a === 'wahl') welt.waehle(+b.dataset.i); else if (a === 'weiter') welt.weiter();
    else if (a === 'bestell') welt.bestelle(id); else if (a === 'trinkgeld') welt.trinkgeld(100);
    else if (a === 'ding') welt.benutze(id); else if (a === 'akt') welt.aktKnopf(id); else if (a === 'platz') welt.platzKnopf(id || ''); else if (a === 'los') welt.missionLos();
    else if (a === 'einsteigen') welt.steigEin(); else if (a === 'raus') welt.steigAus();
    else if (a === 'test') zeigeTest();
    else { // Test-Blatt
      if (a === 'zeit') welt.stelle({ zeit: id === '+60' ? hhmm(Math.min(TAG0 + 1139, welt.lage.min + 60)) : id });
      else if (a === 'tag') welt.stelle({ tag: id }); else if (a === 'wetter') welt.stelle({ wetter: id || null });
      else if (a === 'gib') welt.stelle({ gib: Object.fromEntries([...REG.dinge.keys()].map(d => [d, 1])) });
      else if (a === 'band') welt.stelle({ band: welt.stand.band === 'gold' ? 'ohne' : welt.stand.band === 'blau' ? 'gold' : 'blau' });
      else if (a === 'neu') welt.stelle({ neu: true });
      else if (a === 'ereignis') welt.stelle({ ereignis: id });
      zeigeTest();
    }
  });
  el.addEventListener('input', e => { const g = e.target.dataset?.wert; if (g) welt.stelle({ werte: { [g]: +e.target.value } }); });
  for (const ev of ['pointerdown', 'pointerup', 'pointermove']) for (const x of [blattEl, $('.iw-raus')]) x.addEventListener(ev, e => e.stopPropagation()); // Tipps im Blatt sind keine Befehle auf der Karte

  return {
    an(r) { root = r; root.classList.add('q-welt'); el.classList.remove('hidden'); },
    aus() { el.classList.add('hidden'); zeigeBlatt(null); if (root) { root.classList.remove('q-welt', 'iw-schwankt', 'iw-bebt'); root.style.removeProperty('--iw-filter'); root.style.removeProperty('--iw-schwank'); } sichtKey = ''; },
    blatt: zeigeBlatt,
    fortschritt(k, t = null, vor = true) { const i = blattEl.querySelector('.iw-bar:not(.klein) i'); if (i) i.style.width = `${Math.round(Math.max(0, Math.min(1, k)) * 100)}%`; const s = t != null && blattEl.querySelector('.iw-stand'); if (s && s.textContent !== t) s.textContent = t; const v = blattEl.querySelector('[data-a="akt"][data-id="vor"]'); if (v) v.hidden = !vor; },
    bebt(ms = 500) { if (!root) return; root.classList.add('iw-bebt'); setTimeout(() => root?.classList.remove('iw-bebt'), ms); }, // Effekt „bebt“
    hud(h) {
      const key = JSON.stringify(h);
      if (key === hudKey) return;
      hudKey = key;
      $('.iw-zeit').textContent = `${h.tag.slice(0, 2)} ${h.zeit}`;
      $('.iw-phase').textContent = [h.thema || h.phase, h.wetter !== 'Sonne' ? h.wetter : ''].filter(Boolean).join(' · ');
      $('.iw-ort').textContent = h.akt || (h.fzg ? `${h.fzg} · ${h.ort}` : h.ort);
      $('.iw-raus').classList.toggle('hidden', !h.fzg);
      $('.iw-zust').innerHTML = h.zust.map(z => `<i class="${esc(z.art)}">${esc(z.name)}</i>`).join('');
    },
    // Wahrnehmung: das Bild schwankt (Pegel), Farben und Schärfe folgen dem Zustand (Kater blass und grell, Sonnenbrand, gute Laune satt)
    sicht(w) {
      const key = [w.schwank, w.saett, w.hell, w.kontrast, w.farbton, w.unscharf].map(x => Math.round(x * 20)).join(',');
      if (!root || key === sichtKey) return;
      sichtKey = key;
      const f = [w.saett !== 1 && `saturate(${w.saett.toFixed(2)})`, w.hell !== 1 && `brightness(${w.hell.toFixed(2)})`, w.kontrast !== 1 && `contrast(${w.kontrast.toFixed(2)})`, w.farbton && `hue-rotate(${Math.round(w.farbton)}deg)`, w.unscharf > 0.05 && `blur(${w.unscharf.toFixed(1)}px)`].filter(Boolean).join(' ');
      root.style.setProperty('--iw-filter', f || 'none');
      root.style.setProperty('--iw-schwank', w.schwank.toFixed(2));
      root.classList.toggle('iw-schwankt', w.schwank > 0.05);
    },
  };
}
