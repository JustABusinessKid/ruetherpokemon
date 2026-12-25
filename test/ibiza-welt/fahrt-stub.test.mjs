// Ibiza-Welt, Paket „fahrt“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/fahrt-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket fahrt: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('fahrt'));
