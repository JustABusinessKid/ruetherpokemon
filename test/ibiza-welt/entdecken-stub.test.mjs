// Ibiza-Welt, Paket „entdecken“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/entdecken-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket entdecken: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('entdecken'));
