// Ibiza-Welt, Paket „fahndung“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/fahndung-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket fahndung: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('fahndung'));
