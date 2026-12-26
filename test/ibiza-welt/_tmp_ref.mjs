import * as K from '../../js/ibiza/index.js';
const { REG, ORTE } = K;
const pol = [...REG.figuren.values()].filter(f => f.tags?.includes('polizei'));
for (const f of pol) console.log('polizei:', f.id, f.paket, f.n || 1, JSON.stringify((f.tag || []).map(e => [e.von, e.ort || (e.weg ? 'weg' : ''), e.platz, e.wenn ? 'wenn' : ''].filter(Boolean).join(' '))).slice(0, 600));
for (const id of ['familie-hildegard', 'familie-christian', 'familie-micha', 'familie-ramona', 'familie-viktor', 'familie-maita', 'familie-joerg', 'familie-stefan', 'familie-moshe']) console.log(id, REG.figuren.has(id));
console.log('englaender', [...REG.figuren.values()].filter(f => f.tags?.includes('englaender')).map(f => f.id).join(','));
for (const d of ['liegen-broetchen']) console.log(d, REG.dinge.has(d));
for (const o of ['stadt.kai-ost', 'stadt.placa-parc', 'stadt.placa-constitucio', 'stadt-laden.hinten', 'stadt-laden.kasse']) console.log(o, !!ORTE[o], JSON.stringify(ORTE[o]?.spots?.sitz || ORTE[o]?.spots?.treff || '').slice(0, 120));
// wer spricht über Kleidung in der Stadt: Regeln mit traegt
const tagsBenutzt = new Set(); const walk = (v, pfad) => { if (!v || typeof v !== 'object') return; if (Array.isArray(v)) return v.forEach(x => walk(x, pfad)); for (const [k, x] of Object.entries(v)) { if (k === 'traegt') tagsBenutzt.add(`${pfad}: ${JSON.stringify(x)}`.slice(0, 160)); walk(x, pfad); } };
for (const [id, o] of REG.orte) if (id.startsWith('stadt')) walk(o, `ort ${id} (${o.paket})`);
console.log([...tagsBenutzt].join('\n'));
// was andere Pakete mit meinen Dingen/Merkmalen tun
