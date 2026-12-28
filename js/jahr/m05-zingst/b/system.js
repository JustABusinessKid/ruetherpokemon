// Ostsee-Kur in Zingst (m05-zingst): das System. Eigener Teil im Spielstand (save.jahr['m05-zingst'].sys): „Stefan ruft: Heute Abend
// Küstenbengel?“, dauerhaft ab dem Start der Kur nach jeder dritten Mission. Der Rahmen ruft on.quest und tick erst, wenn der Monat
// begonnen hat (js/jahr/kern.js emit, tick), und danach für immer.
// Tests: test/jahr/m05-zingst-b-system.test.mjs. Optik der Szene: css/jahr/m05-zingst.css.
export const RUF = { jede: 3, sats: 300 }; // Stefan ruft nach jeder dritten Mission, höchstens einmal am Tag
const int = (v, min, max) => (Number.isFinite(+v) ? Math.max(min, Math.min(max, Math.floor(+v))) : min);

export function clean(raw) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return { rufZ: int(r.rufZ, 0, 1e9), zusagen: int(r.zusagen, 0, 1e6) };
}

export async function stefanRuft(api) {
  const html = '<div class="m05z-szene"><img src="art/boss-stefan.png" alt=""><p>„Heute Abend Küstenbengel? Die Rubberts haben schon reserviert.“</p></div>';
  const ja = (await api.popup({ title: 'Stefan ruft', html, buttons: [{ label: 'Ja', primary: true }, { label: 'Nein' }] })) === 0;
  if (ja) { api.state.zusagen++; api.sats.add(RUF.sats); api.sfx('coin'); api.toast(`Stefan: „Stark. Ich bestell für alle die Empfehlung des Hauses.“ +${RUF.sats} Sats`, { icon: 'coin', kind: 'sats' }); }
  else api.toast('Stefan: „Schade. Dann nehm ich deine Portion mit.“');
  api.save();
  return ja;
}

let rufOffen = false; // Stefan will fragen, sobald Ruhe ist (nur im Speicher)
export const system = {
  clean,
  tick(api) { if (rufOffen) { rufOffen = false; stefanRuft(api); } }, // fasst den Spielstand nur an, wenn etwas zu tun ist
  on: {
    quest(e, api) { // die Frage kommt, sobald Ruhe ist
      const st = api.state;
      st.rufZ++;
      if (st.rufZ % RUF.jede === 0 && api.einmalAmTag('ruf')) rufOffen = true;
    },
  },
};
