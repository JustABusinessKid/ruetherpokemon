// Park-Welt, Paket „einzug“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/einzug-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket einzug: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('einzug'));
