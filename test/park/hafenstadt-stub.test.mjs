// Park-Welt, Paket „hafenstadt“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/hafenstadt-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket hafenstadt: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('hafenstadt'));
