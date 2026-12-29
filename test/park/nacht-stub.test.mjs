// Park-Welt, Paket „nacht“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/nacht-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket nacht: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('nacht'));
