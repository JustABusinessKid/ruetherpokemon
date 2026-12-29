// Park-Welt, Paket „polar“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/polar-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket polar: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('polar'));
