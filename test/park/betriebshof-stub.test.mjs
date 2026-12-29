// Park-Welt, Paket „betriebshof“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/betriebshof-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket betriebshof: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('betriebshof'));
