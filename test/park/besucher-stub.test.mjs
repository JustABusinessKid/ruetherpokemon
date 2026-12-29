// Park-Welt, Paket „besucher“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/besucher-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket besucher: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('besucher'));
