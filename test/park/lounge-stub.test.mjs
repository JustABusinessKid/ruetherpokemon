// Park-Welt, Paket „lounge“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/lounge-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket lounge: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('lounge'));
