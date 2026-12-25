// Ibiza-Welt, Paket „gegner“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/gegner-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket gegner: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('gegner'));
