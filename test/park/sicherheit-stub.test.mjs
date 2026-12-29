// Park-Welt, Paket „sicherheit“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/sicherheit-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket sicherheit: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('sicherheit'));
