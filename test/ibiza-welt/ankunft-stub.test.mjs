import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket ankunft besteht die Pflichtprüfungen', () => { pruefePaket('ankunft', { ohneDateien: true }); });
