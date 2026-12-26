// Ibiza-Welt, Paket „einbruch“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests stehen in test/ibiza-welt/einbruch-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket einbruch: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('einbruch'));
