// Park-Welt, Paket „bekannte“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/bekannte-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket bekannte: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('bekannte'));
