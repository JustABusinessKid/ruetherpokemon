// Ibiza-Welt, Paket „coup“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/coup-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket coup: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('coup'));
