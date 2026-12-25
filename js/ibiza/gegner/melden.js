// Ibiza-Welt, Paket „gegner“, Teil 3: anonym melden. Wahr ist ein Vorwurf, wenn der andere es wirklich getan hat (Kerbholz im Fach); wissen kann man
// das nur, wer nachgesehen oder gehorcht hat. An der Rezeption lässt sich auch bluffen, im Kasten zählt nur die Wahrheit. Was nicht geglaubt wird,
// fällt auf einen selbst zurück. Den Besuch beim Gemeldeten macht faelle.js.
import { wirke } from '../kern.js';
import { GRUENDE } from './tafeln.js';
import { P, feind, sende, sperre, anfuehrer, rechnung, vz } from './hilfe.js';

const weiss = (k, g) => { const w = P(k).weiss; return w.id === feind(k).id && w.m >> g & 1; };
const beweis = k => k.s.zust['gegner-beweis'] > k.l.ms;
function melde(k, g, theke) {
  const F = feind(k), wahr = !!(F.m >> g & 1) || beweis(k), geglaubt = wahr || (theke && k.rng() < 0.25 + (k.s.ruf.personal || 0) * 0.015 + (rechnung(F) ? 0.15 : 0));
  if (!sende(k, { a: 'meld', g, o: geglaubt ? 1 : 0, s: theke ? 0b011 : 0b101, r: anfuehrer(k) })) return void (k.zt = 'Der Stift schreibt nicht.');
  wirke({ zaehle: 'gegner-meldung', dauert: 5 }, k);
  if (geglaubt) { wirke({ ende: 'gegner-beweis', laune: 3, tagebuch: `${F.name} anonym gemeldet. Es wurde geglaubt.` }, k); k.zt = theke ? `„Wir sehen uns das an. Diskret.“ Drei Leute sehen auf. ${F.name} ${vz(F, 'bekommt', 'bekommen')} Besuch.` : `Der Zettel fällt durch den Schlitz. Es klingt, als würde ihn jemand auffangen. ${F.name} ${vz(F, 'bekommt', 'bekommen')} Besuch.`; }
  else { wirke({ fahndung: 12, zustand: { 'gegner-verleumder': 600 }, ruf: { personal: -2 }, laune: -3, tagebuch: `${F.name} gemeldet. Es stimmte nicht. Jetzt interessieren sie sich für dich.` }, k); k.zt = `${theke ? '„Aha.“ Sie blättert.' : 'Hinter dem Schlitz lacht jemand.'} „Darüber wissen wir nichts. Aber über Sie steht hier etwas.“ Das war ein Bumerang.`; }
}
const blatt = (id, theke) => ({ id, nur: true, sagt: k => `${feind(k).name}, Zimmer ${feind(k).zimmer.slice(-4)}. Was genau? ${theke ? 'Was stimmt, wird geglaubt. Den Rest muss man gut erzählen, und die Dame merkt sich Gesichter.' : 'Im Kasten zählt nur, was stimmt. Dafür sieht dich keiner.'}${beweis(k) ? ' Du hast einen Beweis: Heute stimmt alles.' : P(k).weiss.id === feind(k).id && P(k).weiss.m ? '' : ' Was stimmt, erfährt man an der Zimmertür oder dahinter.'}`, wahl: [
  ...GRUENDE.map((G, g) => ({ text: k => `${G.text}${weiss(k, g) ? ' (weißt du sicher)' : ''}`, wirkung: k => melde(k, g, theke), sagt: k => k.zt })), { text: 'Doch nichts' }] });
const kann = k => P(k).los && !sperre(k, 'meld') && !(k.s.zust['gegner-verleumder'] > k.l.ms);
export const REZEPTION = { wahl: [{ text: 'Ich möchte vertraulich etwas melden', wenn: kann, weiter: 'gegner-melden' }], rede: [blatt('gegner-melden', true)] };
export const punkteMelden = [{ id: 'gegner-kasten', karte: 'lobby-palace', at: [27, 25], name: 'Beschwerdekasten', zeichen: 'karte', ohneMerk: true, zeichne: { form: 'schild', farbe: '#C9A24A' }, wenn: k => P(k).los, rede: [
  { wenn: k => !kann(k), sagt: k => `Der Beschwerdekasten. ${k.s.zust['gegner-verleumder'] > k.l.ms ? 'Nach deiner letzten Meldung hat jemand deinen Namen auf den Schlitz geschrieben. Morgen ist das wieder ab.' : sperre(k, 'meld')}`, wahl: [{ text: 'Weitergehen' }] },
  { sagt: 'Der Beschwerdekasten. „Anonym“ steht darauf. Darüber hängt eine Kamera, sie ist aus Pappe.', wahl: [{ text: 'Etwas melden', weiter: 'gegner-melden-kasten' }, { text: 'Weitergehen' }] }, blatt('gegner-melden-kasten', false)] }];
