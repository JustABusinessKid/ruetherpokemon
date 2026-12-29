// Park-Welt, Paket „maschinen“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/maschinen-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket maschinen: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('maschinen'));
