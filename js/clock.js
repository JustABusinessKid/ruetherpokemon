// v18: die eine Uhr für alles Saisonale (Spec §2). Alle Event-Abfragen laufen über now() bzw. seasonNow(), nie über new Date().
// Test-Modus: setClock(Datum) verschiebt die Uhr (sie läuft von dort weiter), setClock(null) stellt sie zurück.
import { season } from './season.js';

let offset = 0;
export const now = () => new Date(Date.now() + offset);
export const seasonNow = () => season(now());
export function setClock(d) { offset = d instanceof Date && !Number.isNaN(d.getTime()) ? d.getTime() - Date.now() : 0; }
export const clockShifted = () => offset !== 0;
// ?date=2026-12-24T18:00 gilt nur zusammen mit ?debug=1. Gibt das gesetzte Datum zurück oder null.
export function clockFromUrl(search) {
  const q = new URLSearchParams(search || ''), d = new Date(q.get('date') || '');
  if (q.get('debug') !== '1' || Number.isNaN(d.getTime())) return null;
  setClock(d);
  return d;
}
