// Park-Welt, Paket „gaenge“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/gaenge-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket gaenge: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('gaenge'));
