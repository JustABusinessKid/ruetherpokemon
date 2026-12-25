// Ibiza-Welt, Paket „nachts“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/nachts-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket nachts: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('nachts'));
