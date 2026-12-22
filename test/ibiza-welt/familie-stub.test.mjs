// Ibiza-Welt, Paket „familie“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/familie-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket familie: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('familie'));
