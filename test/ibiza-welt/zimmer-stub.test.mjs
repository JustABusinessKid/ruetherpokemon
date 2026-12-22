// Ibiza-Welt, Paket „zimmer“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/zimmer-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket zimmer: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('zimmer'));
