// Ibiza-Welt, Paket „dach“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests stehen in test/ibiza-welt/dach-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket dach: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('dach'));
