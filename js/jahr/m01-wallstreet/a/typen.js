// Rüther GO × Wall Street, Agent A: Gegnertypen der Missionen. Alle quatschen fest (Missionen sind nofight), keiner kämpft.
// Rüther als Hindernis (Hildegard, Christian, Viktor, Ramona) und Stefan sind die vorhandenen Typen, ihre Sprüche stehen je Mission
// unter lines. Bilder: art/jahr/m01-wallstreet/a/ (gezeichnet, zeichnen.py); wo eine vorhandene Figur passt, wird sie wiederverwendet.
const A = 'jahr/m01-wallstreet/a/';

export const ENEMIES = {
  'm01-security': {
    name: 'Security', sight: 7, angle: 60, speed: 2.5, hp: 90, dps: 6, sprite: `${A}q-security`, quits: true, opt: { talks: 5000 },
    lines: {
      sus: ['Sir? Stehen bleiben.', 'Moment. Sie stehen nicht auf der Liste.'],
      talk: ['Ihren Ausweis. Den anderen. Den echten.', 'Hier ist gesperrt. Da drüben auch.', 'Ich bringe Sie zurück. Das steht so im Schichtplan.', 'Sind Sie Gast oder Problem?'],
      calm: ['Alles ruhig. Wie immer um die Zeit.', 'Zentrale, Fehlalarm.'], wake: ['Zentrale? Hört mich wer?'],
    },
  },
  'm01-detektiv': {
    name: 'Kaufhausdetektiv', sight: 6, angle: 80, speed: 2.6, hp: 70, dps: 5, sprite: 'q-detektiv', quits: true, opt: { talks: 6000 },
    lines: {
      sus: ['Moment, Ma’am. Was ist in den Tüten?', 'Die kenn ich doch. Aus sechs Läden.'],
      talk: ['Den Kassenbon, bitte. Für jede Tüte einzeln.', 'So viele Tüten und kein einziger Bon?', 'Wir haben Sie auf Kamera. Sie winken auf jeder.', 'Unlimited Credits? Das sagen sie alle.'],
      calm: ['Die kauft wirklich. Unglaublich.', 'Ich behalt die im Auge.'], wake: ['Wo ist meine Zeitung?'],
    },
  },
  'm01-tourist': {
    name: 'Tourist', sight: 4, angle: 120, speed: 1.6, hp: 60, dps: 2, sprite: 'q-kunde', opt: { talks: 4000 },
    lines: {
      sus: ['Entschuldigung! Sprechen Sie Deutsch?'],
      talk: ['Können Sie ein Foto von uns machen? Mit dem Taxi drauf.', 'Wo geht es hier zum Times Square? Wir stehen drauf? Ach.', 'Wir sind aus Leverkusen. Und Sie?', 'Noch eins. Hochkant. Und eins mit Blitz.'],
      calm: ['Danke! Das wird das Profilbild.'], wake: ['Wo ist der Reiseführer?'],
    },
  },
  'm01-page': {
    name: 'Hotelpage', sight: 6, angle: 80, speed: 2.4, hp: 80, dps: 4, sprite: 'q-kellner', quits: true, opt: { talks: 5000 },
    lines: {
      sus: ['Darf ich Ihnen helfen? Ich helfe gern. Sehr gern.'],
      talk: ['Ihr Gepäck trage ich. Das macht zwanzig Dollar. Pro Stück.', 'Die Zimmernummer, bitte. Ihre, nicht meine.', 'Der Herr mit dem Geruch gehört zu Ihnen? Dachte ich mir.', 'Frühstück gibt es bis zehn. Trinkgeld immer.'],
      calm: ['Sehr wohl.', 'Ich bin am Empfang, falls Sie Trinkgeld haben.'], wake: ['Hat es geklingelt?'],
    },
  },
  'm01-empfang': {
    name: 'Empfang', sight: 6, angle: 90, speed: 2, hp: 70, dps: 3, sprite: `${A}q-empfang`, opt: { talks: 6000 },
    lines: {
      sus: ['Guten Morgen. Zu wem möchten Sie?'],
      talk: ['Der Name steht nicht im Kalender. In keinem.', 'Bitte tragen Sie sich ein. Vorname, Nachname, Grund, Blutgruppe.', 'Der Vorstand ist im Meeting. Bis Donnerstag.', 'Vice President? Davon haben wir vierhundert. Welcher sind Sie?'],
      calm: ['Deutsche Bank New York, Sie sprechen mit dem Empfang.'], wake: ['Das Telefon. Schon wieder.'],
    },
  },
  'm01-assistent': {
    name: 'Assistent', sight: 5, angle: 90, speed: 2.4, hp: 70, dps: 3, sprite: `${A}q-assistent`, quits: true, opt: { talks: 5000 },
    lines: {
      sus: ['Sind Sie der neue Praktikant?'],
      talk: ['Der Kaffee ist für den Vorstand. Finger weg.', 'Dann kopieren Sie das mal. Vierzigmal, doppelseitig.', 'Ich hab seit Dienstag nicht geschlafen. Ist heute Dienstag?', 'Die Folien sind final. Version 38.'],
      reset: ['Das ist die falsche Folie. Die richtige hat ein Minus davor.', 'Plus 70 Prozent? Das steht in keinem Bericht.'],
      calm: ['Ich muss weiter. Der Vorstand hat Durst.'], wake: ['Version 39?'],
    },
  },
  'm01-banker': {
    name: 'Vorstand', sight: 6, angle: 70, speed: 2, hp: 90, dps: 4, sprite: 'q-chef', opt: { talks: 8000 },
    lines: {
      sus: ['Rüther? Ich dachte, Sie wären nicht mehr bei uns.'],
      talk: ['Rüther! Setzen Sie sich. Wir reden über Ihre Ziele von 2019.', 'Wir sind hier kein Geringverdiener. Merken Sie sich das.', 'Bitcoin? Dafür haben wir ein Formular. Es ist rot.', 'Kurzes Feedback: Nein.'],
      calm: ['Wo waren wir? Seite 112.'], wake: ['Synergien!'],
    },
  },
  'm01-analyst': {
    name: 'Analyst', sight: 5, angle: 80, speed: 2.2, hp: 70, dps: 3, sprite: `${A}q-analyst`, quits: true, opt: { talks: 6000 },
    lines: {
      sus: ['Lieferant? Der Lastenaufzug ist hinten.'],
      talk: ['Hast du zwei Minuten für mein Modell? Es hat 40 Tabs.', 'Das ist kein Karton. Das ist ein Klumpenrisiko.', 'Ich short gerade alles. Dich auch.', 'Eine PS3 als Wallet? Das muss ich modellieren. Bleib stehen.'],
      calm: ['Zurück an die Tabelle.', 'Zelle F4 stimmt wieder nicht.'], wake: ['Hat der Markt schon auf?'],
    },
  },
  // riecht rundum (angle 360) statt nach vorn zu schauen: nur die Deo-Spender (Deckung) verdecken Viktor
  'm01-spuerhund': {
    name: 'Spürhund', sight: 5, angle: 360, speed: 3, hp: 40, dps: 3, bark: true, sprite: `${A}q-hund`, opt: { talks: 5000 },
    lines: {
      sus: ['*schnüffel*', '*schnüffel schnüffel*'],
      talk: ['WUFF! WUFF!', '*setzt sich hin und zeigt auf Viktor*', '*jault und hält sich die Pfote vor die Nase*'],
      calm: ['*niest*', '*schüttelt sich*'], wake: ['*winsel*'],
    },
  },
  'm01-broker': {
    name: 'Broker', sight: 5, angle: 100, speed: 2.8, hp: 70, dps: 4, sprite: `${A}q-broker`, quits: true, opt: { talks: 4000 },
    lines: {
      sus: ['Kaufen oder verkaufen? Schnell!'],
      talk: ['VERKAUFEN! Alles! Hier, halt mal die Zettel.', 'Ich hab zweihundert Verkaufszettel und nur zwei Hände.', 'Du siehst aus wie ein Käufer. Unterschreib hier.', 'Keine Zeit! Der Markt schließt in vier Stunden!'],
      take: ['Den nehm ich. Der Junge ist überbewertet.', 'Leerverkauft! Der ist erst mal weg.'], help: ['Halt mal. Nur bis zum Schlusskurs.'],
      calm: ['Markt geschlossen. Für dich.'], wake: ['Wie steht der Dow?'],
    },
  },
  // Der Wolf vom Parkett (ausgedachter Broker, wie der Arena-Boss): ist am Telefon, dreht Penny-Stocks an (kostet Sats)
  'm01-wolf': {
    name: 'Der Wolf vom Parkett', sight: 7, angle: 80, speed: 2.6, hp: 150, dps: 5, sprite: `${A}q-wolf`, special: true, opt: { talks: 9000, cost: 500 },
    lines: {
      sus: ['Moment, ich hab da einen am Apparat …', 'Bleib dran. Nicht du. Doch, du.'],
      talk: ['Ich bin gerade am Telefon. Mit dir. Hör zu: Penny-Stocks.', 'Die Aktie kostet fast nichts. Deshalb brauchst du viele.', 'Unterschreib, bevor du es verstehst. So machen es die Profis.', 'Champagner? Geht auf dich.'],
      calm: ['Der ruft zurück. Die rufen alle zurück.'], wake: ['Wer hat aufgelegt?'],
    },
  },
  'm01-demonstrant': {
    name: 'Demonstrant', sight: 5, angle: 110, speed: 1.8, hp: 60, dps: 3, sprite: `${A}q-demonstrant`, opt: { talks: 5000 },
    lines: {
      sus: ['Hey! Kommst du zum Plenum?'],
      talk: ['Wir sind die 99 Prozent! Du auch. Setz dich.', 'Unterschreib mal. Gegen alles.', 'Stefan hat das Plenum einberufen. Es dauert noch.', 'Erst wird abgestimmt, ob wir abstimmen.'],
      calm: ['Dann eben ohne dich. Solidarisch.'], wake: ['Ist das Plenum vorbei?'],
    },
  },
};

// Stefan im Occupy-Camp: redet über das Camp, Kieser, Bulletproof Coffee und die Prüfung, nie über Viktors Geruch
export const STEFAN_OCCUPY = {
  sus: ['Halt. Hier beginnt die befreite Zone.', 'Genosse? Oder Banker?'],
  talk: ['Wir besetzen die Wall Street. Seit heute früh. Nach Kieser.', 'Setz dich ins Plenum. Es gibt Bulletproof Coffee für alle.', 'Zur dritten Prüfung bin ich nicht hin. Aus Protest. Gegen die Prüfung.', 'Die Börse ist auch nur ein Kieser-Studio für Geld.'],
  calm: ['Erst mal ’n Bulletproof Coffee. Fair gehandelt.', 'Das Plenum vertagt sich.'], wake: ['Wo ist mein Megafon?'],
};
