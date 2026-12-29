// Park-Welt, Paket „kueche“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/kueche-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket kueche: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('kueche'));
