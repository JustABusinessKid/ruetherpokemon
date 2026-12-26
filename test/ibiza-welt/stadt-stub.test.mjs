// Ibiza-Welt, Paket „stadt“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests stehen in test/ibiza-welt/stadt-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket stadt: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('stadt'));
