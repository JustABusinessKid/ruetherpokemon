// Ibiza-Welt, Paket „weltlauf“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/weltlauf-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket weltlauf: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('weltlauf'));
