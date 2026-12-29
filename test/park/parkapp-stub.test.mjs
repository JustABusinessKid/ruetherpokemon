// Park-Welt, Paket „parkapp“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/parkapp-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket parkapp: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('parkapp'));
