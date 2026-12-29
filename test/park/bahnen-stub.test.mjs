// Park-Welt, Paket „bahnen“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/bahnen-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket bahnen: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('bahnen'));
