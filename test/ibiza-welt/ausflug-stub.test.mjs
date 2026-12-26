// Ibiza-Welt, Paket „ausflug“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/ausflug-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket ausflug: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('ausflug'));
