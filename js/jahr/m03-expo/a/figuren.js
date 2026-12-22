// Rabino Expo, Agent A: Gegnertypen der Missionen. Die drei Gast-Gurus sind ausgedacht (keine echten Influencer); die Witze gehen
// aufs Genre (Kurse, Gurus, Upsells), nie auf Personen. Niemand kämpft: alle quatschen fest (nofight). Moshe ist der vorhandene Typ
// 'moshe', Rüther als Hindernis die vorhandenen Typen mit echtem Gesicht; ihre Sprüche je Mission stehen an der Mission (lines).
import { A } from './karte.js';

const T = (name, sprite, sight, angle, speed, talks, lines, extra = {}) => ({ name, sight, angle, speed, hp: 80, dps: 4, sprite, opt: { talks }, lines, ...extra });

export const GEGNER = {
  'm03-lambo-guru': T('Der Lambo-Guru', A('q-lambo-guru'), 6, 80, 2.4, 7000, {
    sus: ['Moment, Bro. Bist du im Inner Circle?'],
    talk: ['Den Lambo hab ich mir mit 23 gekauft. Geleast. Gemietet. Für heute.', 'Arme Leute sparen. Reiche Leute leasen.', 'Mein Mindset hat 640 PS.', 'In Dubai kennt mich jeder. Vor allem der Autoverleih.'],
    take: ['Der Vertrag bleibt im Handschuhfach, Bro.'], calm: ['Egal. Ich muss eine Story drehen.'], wake: ['Wo ist mein Schlüssel?'], task: ['Gleich, Bro. Erst die Story.'],
  }, { special: true }),
  'm03-drop-guru': T('Der Dropshipping-Guru', A('q-drop-guru'), 6, 80, 2.4, 7000, {
    sus: ['Suchst du ein Winning Product?'],
    talk: ['Du brauchst kein Lager. Du brauchst nur meinen Kurs.', 'Lieferzeit sechs bis acht Wochen. Das nennt man Vorfreude.', 'Rückgabe ist ausgeschlossen. Steht im Kleingedruckten vom Kleingedruckten.', 'Den Shop hab ich gestern eröffnet. Den davor hab ich vorgestern geschlossen.'],
    take: ['Rückgabe ausgeschlossen. Das geht wieder raus.'], calm: ['Der kauft noch den Kurs.'], wake: ['Ist das Paket schon da?'], task: ['Moment. Ich eröffne nur schnell einen neuen Shop.'],
  }, { special: true }),
  'm03-bot-guru': T('Der Trading-Bot-Guru', A('q-bot-guru'), 6, 70, 2.2, 7000, {
    sus: ['Signal erkannt. Wer bist du?'],
    talk: ['Der Bot macht das im Schlaf. Also in meinem.', 'Tausendfacher Hebel. Was soll da schiefgehen?', 'Im Backtest war ich schon dreimal Millionär.', 'Komm in die Signalgruppe. Die ersten sieben Tage kosten fast nichts.'],
    reset: ['Wer hat den Bot abgeklemmt? Der war gerade im Plus!'], calm: ['Der Bot hängt. Moment.'], wake: ['Hat er gekauft oder verkauft?'], task: ['Sekunde. Der Bot rechnet.'],
  }, { special: true }),
  'm03-closer': T('Closer', 'q-berater', 6, 70, 2.4, 5000, {
    sus: ['Haben Sie schon unterschrieben?'],
    talk: ['Nur noch drei Plätze. Seit Montag.', 'Unterschreiben Sie hier. Und hier. Das Datum trag ich ein.', 'Ratenzahlung geht auch. In einer Rate.', 'Der Preis gilt nur, solange ich rede.'],
    take: ['Der Herr wollte gerade unterschreiben. Zurück an den Tisch.', 'Niemand verlässt den Saal ohne Premium-Zugang.'], help: ['Sie sehen aus wie jemand, der unterschreiben will.'],
    calm: ['Der kommt wieder. Die kommen alle wieder.'], wake: ['Wo ist mein Kugelschreiber?'], junge: ['Ja, Frau Rüther. Ich leg den Stift weg.'],
  }, { quits: true }),
  'm03-teilnehmer': T('Seminarteilnehmer', A('q-teilnehmer'), 3.5, 100, 1.6, 4000, {
    sus: ['Sind Sie auch im Gratis-Webinar?'],
    talk: ['Ich hab meinen Bausparvertrag gekündigt. Für das Mindset.', 'In vier Wochen bin ich Millionär. Heute ist Tag drei.', 'Haben Sie das Premium-Modul? Ich hab zwei.', 'Mein Schwager sagt, das ist Abzocke. Der hat halt kein Mindset.'],
    calm: ['Ich muss zurück. Gleich kommt der Teil mit dem Geld.'], wake: ['Hab ich das Geheimnis verpasst?'],
  }, { quits: true }),
  'm03-lagerist': T('Lagerarbeiter', A('q-lagerist'), 6, 80, 2.4, 4000, {
    sus: ['Ey. Wareneingang ist vorn.'],
    talk: ['Retouren nehmen wir nicht. Steht auf jedem Karton, nur klein.', 'Das geht alles nach Dubai, sagt der Lieferschein. Der Laster fährt nach Limassol.', 'Scannen, kleben, raus. Fragen stellt hier keiner.'],
    take: ['Rückgabe ausgeschlossen! Das nehmen Sie schön wieder mit.', 'Retoure? Kennen wir nicht. Zurück zum Absender.'], help: ['Hände zeigen. Nicht dass hier was zurückkommt.'],
    calm: ['Weiter. Die Palette packt sich nicht von selbst.'], wake: ['Schichtende?'],
  }, { quits: true }),
  'm03-crew': T('Filmcrew', A('q-crew'), 6, 80, 2.2, 5000, {
    sus: ['Ruhe am Set!'],
    talk: ['Nicht durchs Bild laufen. Die Villa ist frisch gestrichen.', 'Wir drehen Dubai. Bitte nicht nach hinten schauen.', 'Die Palme ist echt. Also echt aus Plastik.'],
    calm: ['Und bitte!'], wake: ['Läuft die Kamera?'],
  }, { quits: true }),
  'm03-trader': T('Mitglied der Signalgruppe', A('q-trader'), 3, 60, 1.8, 4000, {
    sus: ['Warte. Signal.'],
    talk: ['Der Guru hat „kaufen“ geschrieben. Oder „laufen“. Ich bin schon drin.', 'Ich bin seit Montag im Plus. Also auf dem Papier. Also im Chat.', 'Hast du das Signal gesehen? Ich hab den Ton aus.'],
    calm: ['Egal. Nächstes Signal.'], wake: ['Kam was?'],
  }, { quits: true }),
  'm03-vip': T('VIP-Gast', 'q-gast', 5, 80, 1.8, 6000, {
    sus: ['Sind Sie Gold oder Diamant?'],
    talk: ['Ich bin Diamant-Mitglied. Das Wasser kostet für mich nur das Doppelte.', 'Der Guru hat mich neulich fast gegrüßt.', 'Passives Einkommen. Ich warte noch, dass es aktiv wird.'],
    calm: ['Ich muss networken.'], wake: ['Gibt es noch Häppchen?'],
  }),
};
// Moshes Sprüche in den Missionen des Monats (Typ 'moshe'): Kurs und Shop, nie die Person
export const MOSHE = {
  sus: ['Haben Sie schon einen Platz? Es sind nur noch zwölf.'],
  talk: ['In vier Wochen zum Millionär. Das Webinar ist gratis.', 'Nur noch zwölf Plätze. Gestern waren es auch zwölf.', 'Das Premium-Modul bringt Ihnen den Titel Premium-Mitglied.', 'Ich bin gerade in meiner Villa in Dubai. Bitte nicht nach hinten schauen.'],
  alert: ['Ein Interessent! Kamera läuft!'], calm: ['Zurück zum Dreh.'], coffee: ['Hallo Freunde, heute Modul vier …', 'Drei Geheimnisse der Reichen …'], buzz: ['Schnitt. Weiter geht’s!'],
};
