// Ibiza-Welt, Paket „chaos“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/chaos-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket chaos: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('chaos'));
