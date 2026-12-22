// Rabino Expo: die vier Module der Masterclass als Daten (Gurus, Stände, Missionen, Titel, E-Books). Rein, ohne DOM.
const A = 'art/jahr/m03-expo/b/';
export const GURUS = ['Der Lambo-Guru', 'Der Dropshipping-Guru', 'Der Trading-Bot-Guru', 'Moshe Hillel'];
export const BILDER = [`${A}boss-lambo.png`, `${A}boss-dropshipping.png`, `${A}boss-bot.png`, 'art/boss-moshe.png'];
export const STAENDE = ['m03-stand-lambo', 'm03-stand-dropshipping', 'm03-stand-bot', 'm03-stand-moshe'];
// Missionen je Modul (Agent A legt sie an; feste Kennungen laut docs/jahr-2027.md)
export const MODUL_MISSIONEN = [['m03-lambo', 'm03-teilnehmer'], ['m03-zypern', 'm03-paketflut'], ['m03-bot', 'm03-insider'], ['m03-kulisse', 'm03-masterclass']];
// So viele Module sind abgeschlossen (done = api.done bzw. c.done). Ein Modul = beide Missionen seiner Woche.
export const moduleFertig = done => MODUL_MISSIONEN.filter(ids => ids.every(id => done(id))).length;
// Titel für Rangliste und Zertifikat als Zahl: 1 = Premium-Mitglied (gekauft), 2 = Zertifizierter Rabino Coach (alle Module)
export const titelText = n => [n & 2 ? 'Zertifizierter Rabino Coach' : '', n & 1 ? 'Premium-Mitglied' : ''].filter(Boolean).join(' · ');
// hat(name) = Besitz im Inventar des Monats, done(mission) = geschafft
export const titelOf = (hat, done) => (hat('premium') ? 1 : 0) | (moduleFertig(done) === 4 ? 2 : 0);
// Das Glücksrad der Gratis-Webinar-Stände gibt Sats oder eins davon
export const EBOOKS = ['Reich im Schlaf', 'Die 4-Minuten-Woche', 'Denke nach und werde Coach', 'Passives Einkommen für Aktive', 'Mindset: das Arbeitsheft zum Hörbuch', 'Vom Tellerwäscher zum Webinar'];
