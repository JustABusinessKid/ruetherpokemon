// Park-Welt, Paket „belegschaft“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/belegschaft-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket belegschaft: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('belegschaft'));
