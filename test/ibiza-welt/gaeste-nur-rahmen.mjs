// Leert die Registry bis auf das Grundpaket. Für die Tests des Rahmens (figuren, probe): Sie prüfen genaue Zahlen und Plätze des
// Probe-Pakets und gingen davon aus, dass alle anderen Pakete leere Stubs sind. Vor K.installiere(probe) aufrufen.
import { REG, installPaket, PAKETE } from '../../js/ibiza/index.js';
export function nurRahmen() {
  for (const v of Object.values(REG)) { if (v instanceof Map) v.clear(); else if (Array.isArray(v)) v.length = 0; }
  for (const wt of Object.keys(REG.themen)) delete REG.themen[wt];
  installPaket(PAKETE.find(p => p.id === 'basis'));
}
