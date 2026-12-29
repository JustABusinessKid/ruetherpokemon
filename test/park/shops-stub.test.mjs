// Park-Welt, Paket „shops“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/shops-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket shops: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('shops'));
