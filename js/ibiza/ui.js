// Ibiza-Welt: Oberfläche über der Quest-Bühne (nur Browser). Uhr und Phase, Zustände, Tasche, Tagebuch, Sammlungen, Gesprächsfenster,
// Karten, Aktivitäten, Missionsstart. Optik „Pixel-Kneipe“ (css/theme.css, css/ibiza/kern.css). Die Welt (welt.js) liefert fertige
// Modelle (blatt, hud); hier wird nur gezeichnet und geklickt. Pakete fassen diese Datei nie an.
import { esc } from '../ui.js';
import { REG, hhmm, TAG1, WT, rufWort, rufName, filterFuer, tonFuer, weltWort, weltDef } from './kern.js'; // rufWort, rufName: Notausgang liegen · weltWort: feste Wörter, die eine zweite Welt anders nennt
import { PHASEN, WT_NAME, phaseName } from './uhr.js';
import { ARTEN, male as maleZeichen } from './zeichen.js';
import { notBild } from './kleider.js';
import { kartenKlein } from '../quest/boden.js';
import { maleDing } from './figuren.js';

const fmt = n => (Number(n) || 0).toLocaleString('de-DE');
const bild = b => (b.gesicht ? `<img class="iw-kopf" src="sprites/${esc(b.gesicht)}.png" alt="">` : b.bild ? `<img class="iw-kopf" src="art/${esc(b.bild)}.png" alt="">` : '');
// >>> ibiza:fahndung  Warum: Das Phantombild entsteht erst beim Zeichnen (aus dem echten Gesicht, nichts davon liegt als Datei da). male(canvas) an der Quelle eines Gesprächs malt statt gesicht und bild in eine Zeichenfläche
const gemalt = b => (b.knoten?.quelle?.male ? b.knoten.quelle.breit /* ein Foto über die ganze Breite des Blatts */ ? '<canvas class="iw-gemalt iw-breit" width="768" height="576"></canvas>' : '<canvas class="iw-kopf iw-gemalt" width="128" height="176"></canvas>' : bild(b));
// <<<
const kopf = (titel, extra = '') => `<div class="iw-kopfzeile"><b>${esc(titel)}</b>${extra}<button data-a="zu" aria-label="Schließen">×</button></div>`;
const zeit = min => hhmm(min);

// Dieselben Zeichen wie über den Stellen, als kleine Bilder in den Blättern
const symbole = new Map();
function symbol(art) {
  if (!symbole.has(art)) { const c = Object.assign(document.createElement('canvas'), { width: 32, height: 34 }); maleZeichen(c.getContext('2d'), { art, stufe: art === 'geheim' ? 'glitzer' : 'voll', geht: true, neu: true }, 16, art === 'geheim' ? 24 : 36, art === 'geheim' ? 315 - 16 * 11.7 : 0); symbole.set(art, c.toDataURL()); }
  return symbole.get(art);
}
// Eigenleben: das Ding, mit dem einer beschäftigt ist, klein am Gesicht
const dingBild = (form, f) => { const key = `ding:${form}:${f}`; if (!symbole.has(key)) { const c = Object.assign(document.createElement('canvas'), { width: 18, height: 18 }); maleDing(c.getContext('2d'), form, f, 9, 9, 2); symbole.set(key, c.toDataURL()); } return symbole.get(key); };
const gesicht = id => `<img class="iw-mg" src="sprites/${esc(id)}.png" alt="">`;
const farbe = c => (/^(#[0-9a-f]{3,8}|rgb\([\d, ]+\))$/i.test(c || '') ? c : '#9AA0A6');
const ikon = i => (!i ? '' : i.gesicht || i.bild ? `<img class="iw-ikon" src="${i.gesicht ? 'sprites' : 'art'}/${esc(i.gesicht || i.bild)}.png" alt="">` : i.look ? `<i class="iw-ikon iw-mini" style="--haar:${farbe(i.look.haar)};--haut:${farbe(i.look.haut)};--hemd:${farbe(i.look.hemd)}"></i>` : `<img class="iw-ikon blank" src="${symbol(ARTEN[i.art] ? i.art : 'ansehen')}" alt="">`);

// Ebenen über dem Plan (wege.js planEbenen): je eingeschalteter Ebene ihre Linienzüge und Punkte in ihrer Farbe mit dunklem Rand. Koordinaten in Feldern, k = Plan-Pixel je Feld
export function maleEbenen(g, ebenen, an, k) {
  for (const e of ebenen || []) {
    if (!e.immer && !an.has(e.id)) continue;
    const c = farbe(e.farbe);
    for (const [breite, f] of [[7, '#1E2A22'], [3, c]]) { g.lineWidth = breite; g.strokeStyle = f; g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (const l of e.linien || []) l.forEach(([x, y], i) => (i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k))); g.stroke(); }
    for (const [x, y] of e.punkte || []) { g.fillStyle = '#1E2A22'; g.fillRect(x * k - 7, y * k - 7, 14, 14); g.fillStyle = c; g.fillRect(x * k - 4, y * k - 4, 8, 8); }
  }
}
/** Aufschriften der eingeschalteten Ebenen, über den Zeichen der Orte. e.texte: [[x, y, 'Aufschrift', erst herangeholt?], …], das Wichtigste zuerst; was auf einer anderen läge, bleibt weg */
export function maleTexte(g, ebenen, an, k, nah, W = Infinity) {
  const voll = []; for (const e of ebenen || []) if (an.has(e.id)) for (const [x, y, t, erst] of e.texte || []) { if (erst && !nah) continue;
    g.font = '900 20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(t).width / 2 + 5, X = Math.max(w, Math.min(W - w, x * k)), Y = y * k; if (voll.some(q => Math.abs(q[0] - X) < q[2] + w && Math.abs(q[1] - Y) < 24)) continue;
    voll.push([X, Y, w]); g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#1E2A22'; g.strokeText(t, X, Y); g.fillStyle = farbe(e.farbe); g.fillText(t, X, Y);
  }
}

export function createUi(stage, welt) {
  const el = Object.assign(document.createElement('div'), { className: 'iw hidden' });
  el.innerHTML = `<div class="iw-hud"><button class="iw-uhr" data-a="heute" aria-label="Tagesprogramm"><b class="iw-zeit"></b><span class="iw-phase"></span><small class="iw-naechstes"></small></button><div class="iw-ort"></div><div class="iw-jagd hidden" role="status"></div><button class="iw-wegzu hidden" data-a="wegweg"></button><button class="iw-raus hidden" data-a="raus">Aussteigen</button><button class="iw-zust" data-a="zustaende" aria-label="Wie geht es uns?"></button></div>
    <div class="iw-leute hidden" role="group" aria-label="Wen steuerst du?"></div>
    <div class="iw-leiste"><button data-a="heute">Heute</button><button data-a="plan">Plan</button><button data-a="umschau">Umschauen</button><button data-a="tasche">${esc(weltWort('tasche', 'Tasche'))}</button><button data-a="mehr" aria-label="Mehr">Mehr</button></div>
    <div class="iw-blatt hidden" role="dialog"></div>`;
  stage.appendChild(el);
  // App weg, Tab weg, neu geladen: genau hier weiter (sonst gingen bis zu zehn Sekunden Weg verloren, beim Warten eine Urlaubsstunde)
  document.addEventListener('visibilitychange', () => { if (document.hidden) welt.sichern(); });
  window.addEventListener('pagehide', () => welt.sichern());
  const $ = s => el.querySelector(s), blattEl = $('.iw-blatt');
  let root = null, hudKey = '', leuteAlt = '', sichtKey = '', test = false;
  let suche = ''; // Suchwort im Plan: bleibt, bis ein Ort gewählt ist
  let planNah = false; // Plan herangeholt: Der Ausschnitt lässt sich schieben
  const ebenenAn = new Set(); // eingeschaltete Plan-Ebenen: bleiben, solange die Welt offen ist

  const RENDER = {
    rede: b => `${b.knoten?.quelle?.breit ? gemalt(b) : ''}<div class="iw-rede">${b.knoten?.quelle?.breit ? '' : gemalt(b)}<div><b class="iw-name">${esc(b.name)}</b><p>${esc(b.text)}</p></div>${b.auswahl || b.wahl.length > 4 ? '<button data-a="zu" aria-label="Schließen">×</button>' : '' /* „Umschauen“ hat kein „Schon gut“, in einer langen Liste läge es unter dem Rand */}</div>
      <div class="iw-wahl">${b.wahl.length ? b.wahl.map((o, i) => `<button data-a="wahl" data-i="${i}" class="${o.aus ? 'aus' : ''}${o.mission ? ' gold' : ''}${o.icon ? ' mit' : ''}">${ikon(o.icon)}<span>${esc(o.text)}${o.klein ? `<small>${esc(o.klein)}</small>` : ''}${o.aus && o.grund ? `<small>${esc(o.grund)}</small>` : ''}</span></button>`).join('') : `<button data-a="weiter" class="primary">${b.dann ? 'Weiter' : 'Alles klar'}</button>`}</div>`,
    // >>> ibiza:liegen  Warum: Ruf als Wort statt als nackte Zahl, sobald ein Paket Worte liefert (kern.js rufWort); hier und im Tagebuch
    karte: b => `${kopf(b.name, b.ruf != null ? `<span class="iw-ruf">Ruf: ${esc(rufWort(REG.karten.get(b.id)?.ruf, b.ruf))}</span>` : '')}${b.text ? `<p class="iw-text">${esc(b.text)}</p>` : ''}
      <ul class="iw-posten">${b.posten.map(p => `<li class="${p.aus ? 'aus' : ''}"><button data-a="bestell" data-id="${esc(p.id)}">${p.bild ? `<img src="art/${esc(p.bild)}.png" alt="">` : ''}<span><b>${esc(p.name)}${p.neu ? '<i class="iw-neu">neu</i>' : ''}</b><small>${esc(p.aus && p.grund ? p.grund : p.text)}</small></span><em>${p.nimmt ? esc(p.nimmt) : p.euro != null ? `${p.euro.toLocaleString('de-DE', { minimumFractionDigits: p.euro % 1 ? 2 : 0 })} €<br>${p.sats || p.rechnung ? `${fmt(p.sats || p.rechnung)} Sats` : esc(REG.karten.get(b.id)?.zettel || '')}` : p.sats ? `${fmt(p.sats)} Sats` : p.rechnung ? `${fmt(p.rechnung)} Sats<br>${/* >>> ibiza:lokale  Warum: In der Stadt läuft die Bestellung auf den Zettel am Tisch, nicht aufs Zimmer. karte.zettel: 'auf den Zettel' = Text unter dem Preis eines Postens mit rechnung */ esc(REG.karten.get(b.id)?.zettel || 'aufs Zimmer') /* <<< */}` : 'inklusive'}</em></button></li>`).join('')}</ul>
      ${b.trinkgeld ? `<div class="iw-fuss"><button data-a="trinkgeld">${esc(b.trinkgeld === true ? 'Trinkgeld geben (100 Sats)' : b.trinkgeld)}</button></div>` : ''}`,
    // <<<
    warte: b => `${kopf(b.name)}<p class="iw-text">${esc(b.text)}</p><div class="iw-bar"><i></i></div>`,
    tasche: b => `${kopf(weltWort('tasche', 'Tasche'), `<span class="iw-band iw-band-${esc(b.band)}">${esc(weltWort('band', 'Bändchen'))}: ${esc(b.band)}</span>`)}
      ${b.pflege ? `<div class="iw-fuss iw-pflege"><button data-a="pflege">Kleidung: ${esc(b.pflege)}</button></div>` : ''}
      ${b.dinge.length ? `<ul class="iw-posten">${b.dinge.map(d => `<li><button data-a="${d.wen ? 'wen' : 'ding'}" data-id="${esc(d.id)}"${d.wen ? ` aria-expanded="${!!d.leute}"` : ''}>${d.bild ? `<img src="art/${esc(d.bild)}.png" alt="">` : ''}<span><b>${esc(d.name)}${d.n > 1 ? ` ×${d.n}` : ''}${d.an && !d.wen ? '<i class="iw-neu">an</i>' : ''}${d.stoff ? `<i class="iw-neu iw-stoff">${esc(d.stoff)}</i>` : ''}</b><small>${esc(d.text)}</small></span><em>${d.wen ? d.traeger.map(gesicht).join('') || 'Für wen?' : d.platz ? (d.an ? 'Ausziehen' : 'Anziehen') : d.nutzbar ? 'Benutzen' : ''}</em></button>${d.leute ? `<div class="iw-wen" role="group" aria-label="Für wen?"><b>Für wen?</b>${d.leute.map(l => `<button data-a="fuer" data-id="${esc(d.id)}" data-wer="${esc(l.id)}" class="${l.an ? 'gold' : ''}" aria-label="${esc(l.name)}">${gesicht(l.id)}<small>${esc(l.tut || l.name)}</small></button>`).join('')}${d.alle ? `<button data-a="fuer" data-id="${esc(d.id)}" data-wer="alle"><span>Alle</span><small>${esc(d.alle)}</small></button>` : ''}</div>` : ''}</li>`).join('')}</ul>` : '<p class="iw-text">Leer. Wie der Kühlschrank zu Hause.</p>'}`,
    buch: b => `${kopf(weltWort('tagebuch', 'Urlaubstagebuch'))}
      <div class="iw-werte">${b.werte.map(w => `<span><b>${esc(w.name)}</b><span class="iw-bar klein"><i style="width:${w.v}%"></i></span></span>`).join('')}</div>
      ${b.zust.length ? `<div class="iw-zust frei">${b.zust.map(z => `<i class="${esc(z.art)}">${esc(z.name)}</i>`).join('')}</div>` : ''}
      ${b.ruf.length ? `<p class="iw-text">Ruf: ${b.ruf.map(([k, n]) => `${esc(rufName(k))}: ${esc(rufWort(k, n))}`).join(' · ')}</p>` : ''}
      <h4>Heute</h4>${b.heute.length ? `<ol class="iw-buch">${b.heute.map(e => `<li><b>${zeit(e.min)}</b> ${esc(e.text)}</li>`).join('')}</ol>` : '<p class="iw-text">Noch nichts. Der Tag ist jung.</p>'}
      ${b.gestern.length ? `<h4>Gestern</h4><ol class="iw-buch">${b.gestern.map(e => `<li><b>${zeit(e.min)}</b> ${esc(e.text)}</li>`).join('')}</ol>` : ''}`,
    alben: b => `${kopf('Sammlungen')}${b.liste.length ? `<ul class="iw-posten">${b.liste.map(a => `<li><button data-a="album" data-id="${esc(a.id)}">${a.bild ? `<img src="art/${esc(a.bild)}.png" alt="">` : ''}<span><b>${esc(a.name)}</b><small>${esc(a.text)}</small></span><em>${a.n}/${a.von}</em></button></li>`).join('')}</ul>` : ''}${b.rest ? `<p class="iw-text">${b.liste.length ? `Noch ${b.rest} unentdeckt.` : 'Noch keine Sammlung entdeckt. Einfach irgendwo anfangen.'}</p>` : ''}`,
    album: b => `${kopf(b.name, `<span class="iw-ruf">${b.n}/${b.von}</span>`)}${b.text ? `<p class="iw-text">${esc(b.text)}</p>` : ''}
      <ul class="iw-album">${b.eintraege.map(e => `<li class="${e.da ? 'da' : ''}">${e.male ? '<canvas class="iw-foto" width="384" height="288"></canvas>' : e.bild ? `<img src="art/${esc(e.bild)}.png" alt="">` : '<span class="iw-leer"></span>'}<b>${esc(e.name)}</b><small>${esc(e.text)}</small></li>`).join('')}</ul>
      ${b.belohnung.map(x => `<p class="iw-lohn ${x.da ? 'da' : ''}">${esc(x.text)}</p>`).join('')}<div class="iw-fuss"><button data-a="alben">Alle Sammlungen</button></div>`,
    akt: b => `<div class="iw-kopfzeile"><b>${esc(b.name)}</b></div><p class="iw-text">${esc(b.text)}</p><p class="iw-text iw-stand"></p><div class="iw-bar"><i></i></div>${b.anruf ? `<p class="iw-text iw-anruf"><b>${esc(b.anruf.name)}:</b> ${esc(b.anruf.text)}</p>` : ''}<div class="iw-fuss">${b.anruf ? '<button data-a="antworten" class="primary">Antworten</button>' : ''}${b.vor ? `<button data-a="akt" data-id="schnell" class="${b.schnell ? 'gold' : ''}">${b.schnell ? 'Zeit läuft schneller' : 'Warten'}</button><button data-a="akt" data-id="vor">Vordrängeln</button>` : ''}${b.streich ? '<button data-a="akt" data-id="streich">Streich spielen</button>' : ''}<button data-a="akt" data-id="ab">${b.nick ? 'Aufwecken' : b.ab ? esc(b.ab) : b.form === 'anstehen' || b.schau ? 'Gehen' : 'Abbrechen'}</button></div>`,
    tafel: b => `${kopf(b.titel, b.neben)}${b.html}`, // Oberfläche eines Pakets (welt.js tafel): Das Paket liefert fertiges html und maskiert selbst
    platz: b => `${kopf(b.name)}<p class="iw-text">${esc(b.text)}${b.bis ? ` Bis ${esc(b.bis)}.` : ''}</p><div class="iw-fuss">${b.frei ? `<button data-a="platz" class="primary">${esc(b.knopf)}</button>` : ''}${b.nutzen ? `<button data-a="platz" data-id="nutzen" class="primary">${esc(b.nutzen)}</button>` : ''}${b.mein ? '<button data-a="platz">Freigeben</button>' : ''}${b.raeumen ? `<button data-a="platz" data-id="raeumen">${esc(b.raeumen)}</button>` : ''}${b.nehmen ? `<button data-a="platz" data-id="nehmen">${esc(b.nehmen)}</button>` : ''}</div>`,
    fahrzeug: b => `${kopf(b.name)}<p class="iw-text">${esc(b.text)}</p><div class="iw-fuss">${b.ok ? `<button data-a="einsteigen" class="primary">${esc(b.knopf)}${b.kostet ? ` (${esc(b.kostet)})` : ''}</button>` : ''}<button data-a="zu">Lieber nicht</button></div>`,
    mission: b => `${kopf(b.name)}<p class="iw-text">${esc(b.text)}</p>${b.ok ? `${b.sats || !b.neu ? `<p class="iw-text">${b.sats ? `<b>${fmt(b.sats)} Sats</b>` : ''}${b.neu ? '' : ' (schon geschafft)'}</p>` : ''}<div class="iw-fuss"><button data-a="los" class="primary">Los</button><button data-a="zu">Später</button></div>` : ''}`,
    heute: b => `${kopf(`${b.tag}, ${b.zeit}`, `<span class="iw-ruf">${esc(b.wetter)}</span>${b.warten.length ? '<button data-a="runter">Warten</button>' : ''}`)}
      ${b.gehoert?.length ? `<h4>Man hört</h4><ul class="iw-prog iw-hoert">${b.gehoert.map(g => `<li class="${g.jetzt ? 'laeuft' : ''}"><b>${g.jetzt ? 'jetzt' : 'dann'}</b><span>${esc(g.text)}<small>${esc([g.wo, g.wann].filter(Boolean).join(' · '))}</small></span>${g.ort ? `<button data-a="hin" data-id="${esc(g.ort)}" data-ev="${esc(g.id)}">Hin</button>` : '' /* ohne Ort kein Weg */}</li>`).join('')}</ul><h4>Programm</h4>` : '' /* ibiza:missionen */}
      ${b.punkte.length ? `<ul class="iw-prog">${b.punkte.map(p => `<li class="${p.aus ? 'aus' : p.laeuft ? 'laeuft' : ''}"><b>${esc(p.von)}</b><span>${p.aus ? `<s>${esc(p.name)}</s>` : esc(p.name)}<small>${p.ausfall ? `<em>${esc(p.ausfall)}</em>${p.wo && !p.aus ? ` · ${esc(p.wo)}` : ''}` : `${p.laeuft ? `läuft bis ${esc(p.bis)}` : `bis ${esc(p.bis)}`}${p.auch ? `, auch ${esc(p.auch)}` : ''}${p.wo ? ` · ${esc(p.wo)}` : ''}`}</small></span>${p.laeuft || p.aus ? '' : `<button data-a="merken" data-id="${esc(p.id)}" class="${p.merkt ? 'gold' : ''}" aria-label="Erinnern">${p.merkt ? 'Gemerkt' : 'Merken'}</button>`}${p.ort && !p.aus ? `<button data-a="hin" data-id="${esc(p.ort)}" data-ev="${esc(p.id)}">Hin</button>` : ''}</li>`).join('')}</ul>${b.spaeter > 0 ? `<p class="iw-text">Dazu ${b.spaeter} weitere${b.spaeter > 1 ? '' : 'r'} Termin${b.spaeter > 1 ? 'e' : ''} hinter den Kulissen oder später.</p>` : ''}` : `<p class="iw-text">${esc(weltWort('programm-leer', 'Für heute ist alles gelaufen. Bett oder Bar.'))}</p>`}
      ${b.warten.length ? `<h4>Zeit vergehen lassen</h4><p class="iw-text">${esc(weltWort('warteorte', 'Auf Bank, Liege oder am Tresen.'))}</p><div class="iw-fuss">${b.warten.map(w => `<button data-a="warten" data-id="${w.min}">${esc(w.text)}</button>`).join('')}</div>` : ''}`,
    plan: b => { const w = b.orte.find(o => o.ort === b.wahl); return `${kopf(b.titel || weltWort('plan', 'Hotelplan'))}<div class="iw-planbox${planNah ? ' nah' : ''}"></div>${weltWort('plan-suche') ? `<div class="iw-fuss"><button data-a="plannah" aria-pressed="${planNah}">${planNah ? 'Ganzer Plan' : 'Näher heran'}</button></div>` : ''}${b.ebenen?.some(e => !e.immer) ? `<div class="iw-fuss iw-ebenen" role="group" aria-label="Ebenen">${b.ebenen.filter(e => !e.immer).map(e => `<button data-a="ebene" data-id="${esc(e.id)}" class="${ebenenAn.has(e.id) ? 'gold' : ''}" aria-pressed="${ebenenAn.has(e.id)}"><i style="background:${farbe(e.farbe)}"></i>${esc(e.name)}</button>`).join('')}</div>` : '' /* Schalterzeile: eine Ebene je Knopf (wege.js planEbenen) */}
      ${w ? `<div class="iw-planwahl"><p><b>${esc(w.name)}</b>${w.zeit ? ` · ${esc(w.zeit)}` : ''} · ${w.m} m</p><div class="iw-fuss"><button data-a="hin" data-id="${esc(w.ort)}" class="primary">Hinlaufen</button><button data-a="zeigweg" data-id="${esc(w.ort)}">Weg zeigen</button></div></div>` : `<p class="iw-text">${b.orte.length ? 'Ort antippen: auf dem Plan oder in der Liste.' : 'Noch leer. Der Plan füllt sich mit jedem Ort, den ihr seht.'}</p>`}
      ${weltWort('plan-suche') ? `<input class="iw-suche" type="search" data-suche placeholder="${esc(weltWort('plan-suche'))}" aria-label="${esc(weltWort('plan-suche'))}" value="${esc(suche)}">` : '' /* nur, wo die Welt es nennt: Der Parkplan hat 122 Orte */}
      <ul class="iw-orte">${b.orte.map(o => `<li><button data-a="planort" data-id="${esc(o.ort)}" class="${o.ort === b.wahl ? 'gold' : ''}"><i style="background:${farbe(o.farbe)}"></i><span>${esc(o.name)}</span><small>${esc(o.zeit)}</small></button></li>`).join('')}</ul>${weltWort('plan-suche') ? '<p class="iw-text" data-leer hidden>Kein Ort heißt so.</p>' : ''}${b.rest ? `<p class="iw-text">${b.rest} Orte fehlen noch. ${b.ohneZug ? 'Hingehen oder fragen.' : 'Hingehen, fragen oder Bummelzug fahren.'}</p>` : ''}`; },
    zustaende: b => {
      const lage = l => (l.length ? `<ul class="iw-lage">${l.map(z => `<li class="${esc(z.art)}"><b>${b.leute.some(p => p.an && p.not === z.id) ? notBild(z.id) : ''}${esc(z.name)}</b><p>${esc(z.text)}</p>${z.hilft?.length ? `<div class="iw-fuss">${z.hilft.map(d => `<button data-a="fuer" data-id="${esc(d.id)}" data-wer="${esc(b.wer)}" class="gold">Geben: ${esc(d.name)}</button>`).join('')}</div>` : ''}</li>`).join('')}</ul>` : ''), balken = l => `<div class="iw-werte">${l.map(w => `<span><b>${esc(w.name)}</b><span class="iw-bar klein"><i style="width:${w.v}%"></i></span></span>`).join('')}</div>`;
      return `${kopf(b.leute.length ? `Wie geht es ${b.name}?` : 'Wie geht es uns?')}${b.leute.length ? `<div class="iw-reiter" role="tablist">${b.leute.map(l => `<button data-a="befinden" data-wer="${esc(l.id)}" role="tab" aria-selected="${l.an}" aria-label="${esc(l.name)}" class="${l.an ? 'gold' : ''}">${gesicht(l.id)}${l.not ? notBild(l.not) : ''}</button>`).join('')}</div>` : ''}
        ${balken(b.werte)}<p class="iw-text iw-traegt">${b.an.length ? `Trägt: ${esc(b.an.join(', '))}` : 'Trägt: das, womit man angekommen ist.'}</p>${lage(b.liste) || '<p class="iw-text">Ganz normal. Verdächtig normal.</p>'}
        <h4>Wir alle</h4>${balken(b.gemein.werte)}${lage(b.gemein.liste)}`; },
    eigen: b => REG.blaetter.get(b.form).html(b, { esc, kopf, fmt }), // Blatt eines Pakets (kern.js blaetter)
    mehr: () => `${kopf('Mehr')}<div class="iw-wahl"><button data-a="buch">Tagebuch</button><button data-a="alben">Album</button><button data-a="zustaende">Wie geht es uns?</button>${welt.laut ? `<button data-a="laut" aria-pressed="${!!welt.laut()}">${welt.laut() ? 'Ton ausschalten' : 'Ton einschalten'}</button>` : ''}${(weltDef().mehr?.() || []).map((q, i) => `<button data-a="ansicht" data-id="${i}">${esc(q.name)}</button>`).join('') /* eigene Knöpfe einer zweiten Welt */}<button data-a="abreise">${esc(weltWort('abreise', 'Abreisen (zurück zur Karte)'))}</button>${globalThis.__welt ? '<button data-a="test" class="iw-testknopf">Test</button>' : '' /* nur mit ?debug=1 (js/app.js) */}</div>`,
    wartet: b => `<div class="iw-kopfzeile"><b>${esc(b.name)} bis ${esc(b.bis)}</b></div><p class="iw-text">${esc(b.text)}</p><p class="iw-text iw-stand"></p><div class="iw-bar"><i></i></div><div class="iw-fuss"><button data-a="wartenaus">Aufstehen</button></div>`,
    reise: b => `<div class="iw-kopfzeile"><b>${b.zug ? 'Bummelzug' : 'Unterwegs'}: ${esc(b.name)}</b></div><div class="iw-fuss"><button data-a="reiseaus">${b.zug ? 'Hier aussteigen' : 'Anhalten'}</button></div>`,
    // >>> ibiza:weltlauf  Warum: Der Test-Knopf zeigte nur die ersten 40 Ereignisse; zusammen haben die Pakete mehr, und jedes seltene Ereignis muss anspringbar sein (ohne slice)
    test: () => { const L = welt.lage, s = welt.stand; return `${kopf('Welt stellen (Test)')}
      <p class="iw-text">${esc(WT_NAME[WT[L.wt]])}, ${esc(L.zeit)} · Tag ${L.tag} · ${esc(L.sig)}</p>
      <div class="iw-fuss">${PHASEN.map(p => `<button data-a="zeit" data-id="${p.von}">${esc(phaseName(p.id))}</button>`).join('')}</div>
      <div class="iw-fuss">${WT.map(w => `<button data-a="tag" data-id="${w}">${w}</button>`).join('')}<button data-a="zeit" data-id="+60">+1 Std</button></div>
      <div class="iw-fuss">${['schoen', 'regen', 'flut', 'nachflut', ...(weltDef().festwetter || [])].map(w => `<button data-a="wetter" data-id="${w}">${w}</button>`).join('')}<button data-a="wetter" data-id="">Wetter nach Plan</button></div>
      <div class="iw-werte regler">${[...REG.groessen].map(([id, G]) => `<label><b>${esc(G.name)}</b><input type="range" min="0" max="100" value="${Math.round(s.werte[id])}" data-wert="${esc(id)}"></label>`).join('')}</div>
      <div class="iw-fuss"><button data-a="gib">Alle Dinge +1</button><button data-a="band">Bändchen wechseln</button><button data-a="neu">Stand zurücksetzen</button></div>
      ${REG.ereignisse.size ? `<h4>Zum nächsten Ereignis springen</h4><div class="iw-fuss">${[...REG.ereignisse.values()].map(E => `<button data-a="ereignis" data-id="${esc(E.id)}">${esc(E.name || E.id)}</button>`).join('')}</div>` : ''}`; },
    // <<<
  };
  function zeigeBlatt(b) {
    test = false;
    const bleibt = b?.art === 'eigen' && blattEl.dataset.seite === `${b.form}:${b.seite}` ? blattEl.scrollTop : 0; // dieselbe Seite, nur eine Minute später: nicht nach oben springen
    blattEl.dataset.seite = b?.art === 'eigen' ? `${b.form}:${b.seite}` : '';
    blattEl.classList.toggle('hidden', !b);
    blattEl.className = `iw-blatt${b ? ` iw-b-${b.art}${b.form ? ` iw-f-${b.form}` : ''}` : ' hidden'}`;
    if (b?.wahl && b.art === 'plan') suche = ''; // vor dem Zeichnen: Das Feld zeigt sonst noch das alte Wort
    blattEl.innerHTML = b ? RENDER[b.art]?.(b) || '' : '';
    blattEl.querySelector('.iw-wen')?.scrollIntoView({ block: 'nearest' }); // „Für wen?“ klappt unter dem Ding auf: nie unter dem Rand
    if (b?.art === 'plan') { if (suche) siebe(); malePlan(b); }
    if (b?.art === 'eigen') { REG.blaetter.get(b.form).male?.(blattEl, b); blattEl.scrollTop = bleibt; }
    b?.knoten?.quelle?.male?.(blattEl.querySelector('.iw-gemalt')); // ibiza:fahndung, siehe gemalt
    if (b?.art === 'album') { const l = b.eintraege.filter(e => e.male); blattEl.querySelectorAll('.iw-foto').forEach((cv, i) => l[i].male(cv)); }
  }
  // Hotelplan: die gröbste Stufe der gebackenen Karte als Bilder im Layout (boden.js, wie die Laufkarte: Firefox auf Android zerlegt große Bilder in einer
  // Zeichenfläche), darüber eine durchsichtige Zeichenfläche mit den bekannten Orten, den Haltestellen und der Gruppe. Bleibt über alle Blätter bestehen
  let plan = null;
  const kopfbild = new Map(), lade = src => { if (!kopfbild.has(src)) { const im = new Image(); im.src = src; kopfbild.set(src, im.decode().then(() => im, () => { kopfbild.delete(src); return null; })); } return kopfbild.get(src); };
  async function malePlan(b) {
    if (!plan) {
      const el = document.createElement('div');
      el.className = 'iw-plan'; el.innerHTML = '<canvas width="640" height="640"></canvas>';
      plan = { el, cv: el.firstChild, karte: kartenKlein(el) };
      new ResizeObserver(() => { const p = plan.b, h = p.h || p.b; if (el.clientWidth) plan.karte.zeige(p.bilder, p.b * 32, h * 32, el.clientWidth * p.b / Math.max(p.b, h)); }).observe(el); // meldet sich auch beim Einhängen
    }
    const { el, cv } = plan, g = cv.getContext('2d'), soll = planNah ? 1600 : 640; if (cv.width !== soll) cv.width = cv.height = soll; // herangeholt: Die Zeichen bleiben klein und rücken auseinander
    const W = cv.width, B = Math.max(b.b, b.h || b.b) /* nicht quadratische Karten (Stadtplan) liegen oben links im Quadrat */, k = W / B;
    plan.b = b;
    const box = blattEl.querySelector('.iw-planbox'); box.append(el);
    if (planNah) { const z = b.orte.find(o => o.ort === b.wahl) || b.leute.at(-1); if (z) { box.scrollLeft = z.x / B * box.scrollWidth - box.clientWidth / 2; box.scrollTop = z.y / B * box.scrollHeight - box.clientHeight / 2; } }
    const kasten = (x, y, r, c) => { g.fillStyle = '#1E2A22'; g.fillRect(x - r - 3, y - r - 3, 2 * r + 6, 2 * r + 6); g.fillStyle = c; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
    const belag = (b.ebenen || []).flatMap(e => (e.immer || ebenenAn.has(e.id) ? e.bilder || [] : [])), [im, bl] = await Promise.all([Promise.all(b.leute.map(l => lade(`sprites/${l.id}.png`))), Promise.all(belag.map(q => lade(q[0])))]);
    if (plan.b !== b) return; // inzwischen neu gewählt
    g.clearRect(0, 0, W, W); belag.forEach(([, x, y, w, h], i) => bl[i] && g.drawImage(bl[i], x * k, y * k, w * k, h * k));
    maleEbenen(g, b.ebenen, ebenenAn, k);
    for (const o of b.orte) if (o.ort !== b.wahl) kasten(o.x * k, o.y * k, 6, farbe(o.farbe));
    const w = b.orte.find(o => o.ort === b.wahl);
    maleTexte(g, b.ebenen, ebenenAn, k, planNah, W);
    if (w) { kasten(w.x * k, w.y * k, 11, '#B03B2B'); kasten(w.x * k, w.y * k, 4, '#F2C94C'); }
    b.leute.forEach((l, i) => { kasten(l.x * k, l.y * k, 17, i === b.leute.length - 1 ? '#F2C94C' : '#F4E8C8'); if (im[i]) g.drawImage(im[i], l.x * k - 15, l.y * k - 15, 30, 30); }); // der Gesteuerte liegt oben, golden
    cv.onclick = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * B, y = (e.clientY - r.top) / r.height * B, o = [...b.orte].sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0]; if (o && Math.hypot(o.x - x, o.y - y) < 14) welt.plan(o.ort); };
  }
  const zeigeTest = () => { test = true; root?.classList.add('iw-testan'); blattEl.className = 'iw-blatt iw-b-test'; blattEl.innerHTML = RENDER.test(); };
  // Ein Tipp auf die Karte öffnet das Blatt schon beim Loslassen. Der Klick danach trifft den Knopf, der gerade unter dem Finger erschienen ist: Er zählt nicht
  let drin = true;
  document.addEventListener('pointerdown', e => { drin = el.contains(e.target); }, true);
  el.addEventListener('click', e => {
    if (e.detail && !drin) return;
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a, id = b.dataset.id;
    if (a === 'zu') { if (test) { test = false; zeigeBlatt(null); } else welt.zu(); }
    else if (a === 'tasche') welt.tasche(); else if (a === 'buch') welt.buch(); else if (a === 'alben') welt.album(); else if (a === 'album') welt.album(id);
    else if (a === 'wer') welt.waehleWer(+b.dataset.i); else if (a === 'alle') welt.sammle(); else if (a === 'bleib') welt.bleibHier();
    else if (a === 'tafel') welt.tafel(id); else if (a === 'wahl') welt.waehle(+b.dataset.i); else if (a === 'weiter') welt.weiter();
    else if (a === 'bestell') welt.bestelle(id); else if (a === 'trinkgeld') welt.trinkgeld(100);
    else if (a === 'ding') welt.benutze(id); else if (a === 'wen') welt.tasche(welt.blatt?.offen === id ? null : id); else if (a === 'fuer') welt.benutze(id, b.dataset.wer); else if (a === 'pflege') welt.pflege(); else if (a === 'befinden') welt.zustaende(b.dataset.wer); else if (a === 'akt') welt.aktKnopf(id); else if (a === 'platz') welt.platzKnopf(id || ''); else if (a === 'los') welt.missionLos();
    else if (a === 'einsteigen') welt.steigEin(); else if (a === 'antworten') welt.antworten(); else if (a === 'raus') welt.steigAus();
    else if (a === 'test') zeigeTest();
    else if (a === 'heute') welt.heute(); else if (a === 'plan') welt.plan(); else if (a === 'plannah') { planNah = !planNah; welt.plan(plan?.b?.wahl ?? null); } else if (a === 'planort') welt.plan(id); else if (a === 'umschau') welt.umschauen(); else if (a === 'zustaende') welt.zustaende();
    else if (a === 'mehr') welt.mehr(); else if (a === 'laut') { welt.laut(!welt.laut()); welt.mehr(); } else if (a === 'ansicht') weltDef().mehr()[id].tu(el, welt); else if (a === 'hin') { if (b.dataset.ev) welt.reiseZum(b.dataset.ev, id); else welt.reiseNach(id); } else if (a === 'zeigweg') welt.zeigWeg(id); else if (a === 'wegweg') welt.wegWeg(); else if (a === 'merken') welt.merken(id);
    else if (a === 'runter') blattEl.scrollTop = 1e6;
    else if (a === 'eigen') welt.eigenTu(id, b.dataset.w ?? null);
    else if (a === 'ebene') { if (!ebenenAn.delete(id)) ebenenAn.add(id); if (plan?.b) zeigeBlatt(plan.b); } // Ebene an oder aus: Schalter und Plan neu
    else if (a === 'warten') welt.warteBis(+id); else if (a === 'wartenaus') welt.wartenAus(); else if (a === 'reiseaus') welt.reiseAus();
    else if (a === 'abreise') { welt.zu(); root?.querySelector('.q-quit')?.click(); }
    else { // Test-Blatt
      if (a === 'zeit') welt.stelle({ zeit: id === '+60' ? hhmm(Math.min(TAG1 - 1, welt.lage.min + 60)) : id });
      else if (a === 'tag') welt.stelle({ tag: id }); else if (a === 'wetter') welt.stelle({ wetter: id || null });
      else if (a === 'gib') welt.stelle({ gib: Object.fromEntries([...REG.dinge.keys()].map(d => [d, 1])) });
      else if (a === 'band') welt.stelle({ band: welt.stand.band === 'gold' ? 'ohne' : welt.stand.band === 'blau' ? 'gold' : 'blau' });
      else if (a === 'neu') welt.stelle({ neu: true });
      else if (a === 'ereignis') welt.stelle({ ereignis: id });
      zeigeTest();
    }
  });
  const siebe = () => { const w = suche.trim().toLowerCase(), l = [...blattEl.querySelectorAll('.iw-orte li')]; for (const li of l) li.hidden = !!w && !li.textContent.toLowerCase().includes(w); const leer = blattEl.querySelector('[data-leer]'); if (leer) leer.hidden = !w || l.some(li => !li.hidden); };
  el.addEventListener('input', e => { if (e.target.dataset?.suche != null) { suche = e.target.value; siebe(); } const g = e.target.dataset?.wert; if (g) welt.stelle({ werte: { [g]: +e.target.value } }); });
  for (const ev of ['pointerdown', 'pointerup', 'pointermove']) for (const x of [blattEl, $('.iw-raus'), $('.iw-uhr'), $('.iw-zust'), $('.iw-wegzu'), $('.iw-leute')]) x.addEventListener(ev, e => e.stopPropagation()); // Tipps im Blatt sind keine Befehle auf der Karte

  return {
    an(r) { root = r; root.classList.add('q-welt'); el.classList.remove('hidden'); },
    aus() { el.classList.add('hidden'); zeigeBlatt(null); plan?.karte.weg(); if (root) { root.classList.remove('q-welt', 'iw-schwankt', 'iw-bebt', 'iw-testan'); root.style.removeProperty('--iw-filter'); root.style.removeProperty('--iw-ton'); root.style.removeProperty('--iw-schwank'); } sichtKey = ''; },
    blatt: zeigeBlatt,
    gedrueckt: () => !!blattEl.querySelector('button:active'), // ein Finger liegt auf einem Knopf: jetzt nicht neu zeichnen
    uhr(t, lauf) { const z = $('.iw-zeit'); if (z.textContent !== t) z.textContent = t; z.classList.toggle('lauf', lauf); }, // im Zeitraffer sieht man die Minuten laufen
    fortschritt(k, t = null, vor = true) { const i = blattEl.querySelector('.iw-bar:not(.klein) i'); if (i) i.style.width = `${Math.round(Math.max(0, Math.min(1, k)) * 100)}%`; const s = t != null && blattEl.querySelector('.iw-stand'); if (s && s.textContent !== t) s.textContent = t; const v = blattEl.querySelector('[data-a="akt"][data-id="vor"]'); if (v) v.hidden = !vor; },
    bebt(ms = 500) { if (!root) return; root.classList.add('iw-bebt'); setTimeout(() => root?.classList.remove('iw-bebt'), ms); }, // Effekt „bebt“
    hud(h) {
      const key = JSON.stringify([h, welt.knoepfe?.()]); // auch ein Knopf allein ist eine Änderung (sonst fehlt er nach einem Blatt bis zur nächsten Minute)
      if (key === hudKey) return;
      hudKey = key;
      // Wen man steuert: Gold = gewählt, Balken = so weit ist er, Ausrufezeichen = etwas wartet auf ihn. „Alle“ holt die Gruppe zusammen
      const einzeln = h.leute.some(l => !l.an), bleib = h.leute.some(l => l.an && l.bleib), leute = $('.iw-leute');
      leute.classList.toggle('hidden', !h.leute.length);
      const html = h.leute.map(l => `<button data-a="wer" data-i="${l.i}" class="${l.an ? 'an' : l.fort ? 'fort' : ''}" aria-pressed="${l.an}" aria-label="${esc(l.name)}${l.fort ? ', sitzt an der Rezeption' : l.ruf ? ', wartet auf dich' : l.schl ? ', schläft' : ''}${l.tut ? `, ${esc(l.tut.text)}` : ''}${l.not ? `, ${esc(REG.zustaende.get(l.not).name)}` : ''}"><img src="sprites/${esc(l.id)}.png" alt=""><i class="iw-weit${l.k == null ? ' hidden' : ''}"><i></i></i>${l.ruf ? '<b class="ruf">!</b>' : l.geht ? '<b>›</b>' : ''}${l.schl ? '<b class="schl">z</b>' : ''}${l.not ? notBild(l.not) : ''}${l.tut ? `<u title="${esc(l.tut.text)}">${l.tut.bleib ? '' : `<img src="${dingBild(l.tut.form, l.tut.farbe)}" alt="">`}</u>` : ''}</button>`).join('') + (h.leute.length ? `<button data-a="alle" class="iw-alle${einzeln ? '' : ' an'}" ${einzeln ? '' : 'aria-pressed="true"'}>Alle</button>` : '') + (h.leute.some(l => !l.an && !l.fort) ? `<button data-a="bleib" class="iw-alle iw-bleib${bleib ? ' an' : ''}" aria-pressed="${bleib}">Bleib hier</button>` : '');
      if (html !== leuteAlt) leute.innerHTML = leuteAlt = html; // nur bei echter Änderung neu: Ein Knopf, der unter dem Finger ersetzt wird, verliert den Tipp
      h.leute.forEach((l, i) => { leute.children[i].querySelector('.iw-weit i').style.width = `${l.k || 0}%`; });
      $('.iw-zeit').textContent = `${h.tag.slice(0, 2)} ${h.zeit}`;
      $('.iw-phase').textContent = [h.los ? h.phase : h.thema || h.phase, h.wetter !== 'Sonne' ? h.wetter : ''].filter(Boolean).join(' · ');
      $('.iw-ort').textContent = h.akt || (h.fzg ? `${h.fzg} · ${h.ort}` : h.ort);
      $('.iw-raus').classList.toggle('hidden', !h.fzg);
      // >>> ibiza:tauchen  Warum: Knöpfe der Pakete (welt.knoepfe: Abtauchen, Auftauchen) stehen neben „Aussteigen“ im selben Kleid; neu gebaut nur bei Änderung, Tipps darauf gehen nicht auf die Karte durch
      { let kn = $('.iw-knoepfe'); if (!kn) { $('.iw-raus').insertAdjacentHTML('afterend', '<span class="iw-knoepfe" style="display:contents"></span>'); kn = $('.iw-knoepfe'); for (const ev of ['pointerdown', 'pointerup', 'pointermove']) kn.addEventListener(ev, e => e.stopPropagation()); kn.addEventListener('click', e => { const b = e.target.closest('button'); e.stopPropagation(); if (b) welt.knopf?.(b.dataset.k); }); }
        const html = (welt.knoepfe?.() || []).map(x => `<button class="iw-raus" data-k="${esc(x.id)}">${esc(x.name)}</button>`).join(''); if (kn.dataset.h !== html) { kn.dataset.h = html; kn.innerHTML = html; } }
      // <<<
      $('.iw-naechstes').textContent = h.naechstes ? `dann ${h.naechstes}` : '';
      $('.iw-phase').classList.toggle('los', h.los);
      const j = $('.iw-jagd'); j.classList.toggle('hidden', !h.jagd); if (h.jagd) { j.classList.toggle('blind', !h.jagd.sicht); j.textContent = h.jagd.kommt ? 'Verstärkung ist unterwegs' : h.jagd.sicht ? `${h.jagd.n > 1 ? `${h.jagd.n} Mann` : 'Einer'} hinter dir · ${h.jagd.m} m` : `Sie suchen dich · noch ${h.jagd.rest}`; }
      const wz = $('.iw-wegzu'); wz.classList.toggle('hidden', !h.ziel); wz.textContent = h.ziel ? `Weg: ${h.ziel} ×` : '';
      // Die zwei wichtigsten stehen da, der Rest als Zahl; ein neuer blinkt kurz auf, auch wenn er sonst nicht dabei wäre
      const nots = h.leute.filter(p => p.an).map(p => p.not); // dasselbe Zeichen wie am Gesicht: So liest man, was es heißt
      const l = h.zust, vorn = [...l.slice(0, 2), ...l.slice(2).filter(z => h.neu.includes(z.id)).slice(0, 1)];
      $('.iw-zust').classList.toggle('hidden', !l.length);
      $('.iw-zust').innerHTML = `${vorn.map(z => `<i class="${esc(z.art)}${h.neu.includes(z.id) ? ' neu' : ''}">${nots.includes(z.id) ? notBild(z.id) : ''}${esc(z.name)}</i>`).join('')}${l.length > vorn.length ? `<i class="mehr">+${l.length - vorn.length}</i>` : ''}`;
    },
    // Wahrnehmung: das Bild schwankt (Pegel), Farben und Schärfe folgen dem Zustand (Kater blass und grell, Sonnenbrand, gute Laune satt)
    sicht(w) {
      const key = [w.schwank, w.saett, w.hell, w.kontrast, w.farbton, w.unscharf].map(x => Math.round(x * 20)).join(',');
      if (!root || key === sichtKey) return;
      sichtKey = key;
      root.style.setProperty('--iw-filter', filterFuer(w));
      root.style.setProperty('--iw-ton', tonFuer(w));
      root.style.setProperty('--iw-schwank', w.schwank.toFixed(2));
      root.classList.toggle('iw-schwankt', w.schwank > 0.05);
    },
  };
}
