// Ibiza-Welt, Paket „lokale“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests stehen in test/ibiza-welt/lokale-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket lokale: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('lokale'));
