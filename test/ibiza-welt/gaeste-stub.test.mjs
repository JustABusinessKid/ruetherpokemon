// Ibiza-Welt, Paket „gaeste“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/gaeste-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket gaeste: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('gaeste'));
