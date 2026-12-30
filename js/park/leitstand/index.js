// Park-Welt, Paket „leitstand“: die Zentrale als Oberfläche. Dieselbe Tafel (tafel.js, seiten.js) steht im Büro des Eigentümers, in der Suite, in der
// Sicherheitszentrale und im Besprechungsraum der Verwaltung, und sie steckt als Ding in der Tasche. Wer sie überreicht: Paket eigentuemer (Ding leitstand-tafel).
import { park } from '../simwelt.js';
import { stunde } from '../einzug/schritt.js';
import { TAFEL, aufSeite } from './tafel.js';
import { FLUG, flug, schicht } from './flug.js';
import { planEbenen } from './plan.js';
import { bestelle } from '../wetter.js';
import { WETTER } from './seiten.js';

const auf = { tafel: TAFEL }, wand = (id, ort, platz, name, mehr = {}) => ({ id: `leitstand-${id}`, ort, platz, name, zeichen: 'karte', art: 'machen', tun: auf, ...mehr }); // art: Ein Schaltpult probiert man aus, es trägt nicht dasselbe Auge wie die Urkunde daneben
const offen = k => park(k)?.lies('leitung')?.entscheidungen.length ?? 0;
// Knopf im Kopf der Welt, solange die Tafel in der Tasche steckt; steht etwas an, sagt er es
const knopf = (id, name, wenn) => ({ id: `leitstand-${id}`, name, wenn: { alle: [{ hat: 'leitstand-tafel' }, wenn] }, wirkung: { tun: auf } });

export default {
  id: 'leitstand', on: { minute: k => { const [tag, name] = String(k.s.flags[WETTER] ?? '').split(':'); if (tag && +tag !== k.l.tag) delete k.s.flags[WETTER]; bestelle(+tag, name); } }, aktivitaeten: { [FLUG]: flug }, schichten: [schicht], planEbenen,
  dinge: { 'leitstand-tafel': { name: 'Leitstand-Tafel', text: 'Der ganze Park auf einer Glasplatte. Christian wischt sie öfter ab, als er sie benutzt.', zeichne: { form: 'karte', farbe: '#7FE0F0' }, benutzen: { name: 'Leitstand öffnen', wirkung: { tun: auf }, bleibt: true } } },
  punkte: [
    wand('buero', 'park-gaenge.buero', 'leitstand', 'Leitstand', { wenn: { hat: 'leitstand-tafel' } }),
    wand('pult', 'park-gaenge.buero', 'leitstand', 'Leitstand', { wenn: { nicht: { hat: 'leitstand-tafel' } }, tun: undefined, rede: [{ id: 'pult', sagt: 'Vier Bildschirme, ein Stuhl, und im Pult steckt eine Glasplatte. Sie zeigt dasselbe, nur kleiner.',
      wahl: [{ text: 'Glasplatte einstecken', wirkung: [{ gib: { 'leitstand-tafel': 1 } }, { tun: auf }] }, { text: 'Nur kurz schauen', wirkung: { tun: auf } }] }] }),
    wand('suite', 'park-hafenhotel-og5.suite-buero', 'geraet', 'Leitstand', { was: 'leitstand', wenn: k => !stunde(k) || stunde(k) > 2 }), // vorher steht Herr Klemm davor (einzug-pult-suite)
    wand('zentrale', 'park-gaenge.sicherheitszentrale', 'bildschirm', 'Lagewand', { tun: { tafel: aufSeite('sicherheit') } }),
    wand('verwaltung', 'park-zentrale-og1.besprechung', 'dashboard', 'Kennzahlen', { tun: { tafel: aufSeite('umsatz') } }),
  ],
  knoepfe: [knopf('offen', 'Leitstand', k => !offen(k)), knopf('dringend', 'Leitstand: Entscheidung', k => offen(k) > 0)],
};
