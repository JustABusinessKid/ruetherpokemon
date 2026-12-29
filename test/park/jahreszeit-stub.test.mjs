// Park-Welt, Paket „jahreszeit“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/jahreszeit-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket jahreszeit: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('jahreszeit'));
