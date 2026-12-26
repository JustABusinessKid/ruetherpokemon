// Ibiza-Welt, Paket „altstadt“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/altstadt-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';
import './altstadt-hilfe.mjs';

test('Paket altstadt: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('altstadt'));
