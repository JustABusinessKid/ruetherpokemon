// Park-Welt, Paket „dschungel“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/dschungel-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket dschungel: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('dschungel'));
