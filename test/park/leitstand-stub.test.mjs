// Park-Welt, Paket „leitstand“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/leitstand-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket leitstand: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('leitstand'));
