// Ibiza-Welt, Paket „wetten“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/wetten-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';
import './wetten-hilfe.mjs';

test('Paket wetten: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('wetten'));
