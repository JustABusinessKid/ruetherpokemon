// Ibiza-Welt, Paket „fahndung“: Fahndung, Verhör und Strafe. Bausteine und Kennungen: docs/ibiza-welt.md
export default { id: 'fahndung',
  punkte: [{ id: 'fahndung-versteck-waesche', ort: 'personal.waescherei', platz: 'geraet', was: 'waeschewagen', i: 0, name: 'Wäschewagen', zeichen: 'hand', ohneMerk: true, jagd: true, tun: { wirkung: { zustand: { versteckt: 30 }, sagt: 'Zwischen den Laken. Es riecht nach Weichspüler und Freiheit.' } } }] };
