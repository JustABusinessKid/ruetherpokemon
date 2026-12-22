// Ibiza-Welt, Paket „gaeste“, Punkt 26: der Wochenplan der Animation als Daten. Daraus entstehen die Ereignisse (animation.js), die
// Tafeln mit dem Programm von heute und die Auskünfte der Figuren („Wann ist Bingo?“).
import { WT, minuten } from '../kern.js';

const ALLE = [...WT], SONNE = { wetter: 'schoen' };
// tage: Wochentage der Welt · um: Beginn · dauer: Urlaubsminuten · wo: für die Tafel · wenn: Bedingung der Welt (Wetter)
export const PROGRAMM = [
  { id: 'gaeste-fruehsport', name: 'Strandgymnastik', tage: ALLE, um: '08:15', dauer: 30, wo: 'Strand vor dem Palace', wenn: SONNE, text: 'Guten Morgen! Strandgymnastik, jetzt, am Strand. Wer liegt, verliert.' },
  { id: 'gaeste-bogenschiessen', name: 'Bogenschießen', tage: ['di', 'do', 'sa'], um: '10:00', dauer: 50, wo: 'Multisportplatz', wenn: SONNE, text: 'Bogenschießen am Multisportplatz! Die Schirme sind versichert.' },
  { id: 'gaeste-boccia', name: 'Boccia', tage: ['mo', 'mi', 'fr'], um: '10:00', dauer: 50, wo: 'Sand am Volleyballfeld', wenn: SONNE, text: 'Boccia im Sand am Volleyballfeld. Ruhige Kugel, harte Bandagen.' },
  { id: 'gaeste-minigolf', name: 'Minigolf-Turnier', tage: ['so'], um: '10:00', dauer: 60, wo: 'Minigolf hinter White Island', wenn: SONNE, text: 'Sonntag ist Turniertag: Minigolf, sechs Bahnen, ein Pokal.' },
  { id: 'gaeste-wassergymnastik', name: 'Wassergymnastik', tage: ALLE, um: '11:00', dauer: 40, wo: 'Pool Palace', wenn: SONNE, text: 'Elf Uhr! Wassergymnastik im Palace-Pool. Alle rein, auch die hinten!' },
  { id: 'gaeste-trockengym', name: 'Gymnastik ohne Wasser', tage: ALLE, um: '11:00', dauer: 40, wo: 'Salinas-Halle', wenn: { wetter: 'nass' }, text: 'Der Pool hat heute zu. Die Gymnastik nicht: Salinas-Halle, jetzt, ohne Wasser.' },
  { id: 'gaeste-arschbombe', name: 'Arschbomben-Wettbewerb', tage: ['mi', 'sa'], um: '14:30', dauer: 30, wo: 'Pool Palace', wenn: SONNE, text: 'Arschbomben-Wettbewerb am Palace-Pool! Erste Reihe auf eigene Gefahr.' },
  { id: 'gaeste-dart', name: 'Dartturnier', tage: ['mo', 'do'], um: '15:30', dauer: 60, wo: 'Xtra Time, beim Billard', text: 'Dartturnier im Xtra Time. Bitte nur auf die Scheibe.' },
  { id: 'gaeste-aquajogging', name: 'Aquajogging', tage: ['mo', 'mi', 'fr'], um: '16:15', dauer: 30, wo: 'ovaler Pool', wenn: SONNE, text: 'Aquajogging im ovalen Pool. Laufen, ohne anzukommen.' },
  { id: 'gaeste-volleyball', name: 'Beachvolleyball', tage: ['di', 'do', 'sa', 'so'], um: '16:15', dauer: 40, wo: 'Volleyballfeld am Strand', wenn: SONNE, text: 'Beachvolleyball am Strand! Wir brauchen noch einen. Ja, dich.' },
  { id: 'gaeste-bingo', name: 'Bingo', tage: ['mo', 'mi', 'fr', 'so'], um: '17:15', dauer: 45, wo: 'Salinas-Halle', text: 'Bingo in der Salinas-Halle! Karten gibt es vorn. Die erste Reihe ist seit vier besetzt.' },
  { id: 'gaeste-tanzkurs', name: 'Tanzkurs', tage: ['di', 'do', 'sa'], um: '18:00', dauer: 30, wo: 'Theater (bei Regen: Salinas-Bühne)', text: 'Tanzkurs! Eins, zwei, drei, Hüfte. Im Theater, bei Regen auf der Salinas-Bühne.' },
  { id: 'gaeste-quiz', name: 'Quiz', tage: ['mo', 'mi', 'sa'], um: '21:45', dauer: 45, wo: 'Salinas-Halle', text: 'Quizabend in der Salinas-Halle. Handys bleiben in der Tasche. Auch deins, Micha.' },
];
export const PROGRAMM_BY_ID = Object.fromEntries(PROGRAMM.map(p => [p.id, p]));
const TAGNAME = { mo: 'Montag', di: 'Dienstag', mi: 'Mittwoch', do: 'Donnerstag', fr: 'Freitag', sa: 'Samstag', so: 'Sonntag' };

// Das Programm von heute als Text für Tafel, Rezeption und Animateur (was vorbei ist, steht nicht mehr darin)
export function heuteText(k) {
  const wt = WT[k.l.wt], rest = PROGRAMM.filter(p => p.tage.includes(wt) && minuten(p.um) + p.dauer > k.l.min && p.id !== (k.l.wetter?.schoen ? 'gaeste-trockengym' : 'gaeste-wassergymnastik'));
  if (!rest.length) return `${TAGNAME[wt]}: Für heute ist die Animation durch. Morgen um Viertel nach acht geht es am Strand weiter.`;
  return `${TAGNAME[wt]}: ${rest.map(p => `${p.um} ${p.name} (${p.wo})`).join(' · ')}${k.l.wetter?.schoen ? '' : ' · Bei dem Wetter fällt aus, was draußen ist.'}`;
}
// „Wann ist Bingo?“ → heute um …, sonst der nächste Wochentag
export function wann(id, k) {
  const p = PROGRAMM_BY_ID[id], wt = k.l.wt;
  if (p.tage.includes(WT[wt]) && minuten(p.um) + p.dauer > k.l.min) return minuten(p.um) <= k.l.min ? `${p.name} läuft gerade: ${p.wo}.` : `${p.name} ist heute um ${p.um}: ${p.wo}.`;
  for (let i = 1; i <= 7; i++) { const t = WT[(wt + i) % 7]; if (p.tage.includes(t)) return `${p.name} ist wieder ${i === 1 ? 'morgen' : `am ${TAGNAME[t]}`} um ${p.um}: ${p.wo}.`; }
  return '';
}
