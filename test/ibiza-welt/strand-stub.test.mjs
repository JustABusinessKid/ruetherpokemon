// Ibiza-Welt, Paket „strand“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/strand-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket strand: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('strand'));
