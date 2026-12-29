// Park-Welt, Paket „eigentuemer“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/eigentuemer-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket eigentuemer: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('eigentuemer'));
