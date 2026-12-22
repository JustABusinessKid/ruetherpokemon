// Ibiza-Welt, Paket „missionen“, Gruppe „verkauf“: „Strandverkauf“ (Micha) und „Unlimited Credits“ (Ramona).
// Beide Missionen haben eine eigene Mechanik über mission.regeln/mission.bild; Übergabe: docs/ibiza/missionen-verkauf.md
import { strandverkauf, enemies as strandLeute, A } from './verkauf/strand.js';
import { credits, enemies as ladenLeute } from './verkauf/boutique.js';

const W1 = 'missionen-strandverkauf', W2 = 'missionen-credits';

export default {
  starts: [{
    id: W1, mission: 'iw-strandverkauf', name: 'Strandverkauf', karte: 'out', at: [67.5, 161.5],
    text: 'Hinter den Büschen vor dem Portofino steht ein Bollerwagen mit achtzehn PS3. Micha klebt Bitcoin-Zeichen drauf: „Hardware-Wallets. Zehn Stück muss ich loswerden. Die Strandstreife darf nichts sehen.“',
    wenn: { zeit: ['10:00', '19:00'], wetter: 'schoen' }, sperre: 'Unter der Plane liegen achtzehn PS3. Ein Zettel: „Verkauf nur bei Sonne, 10 bis 19 Uhr. Kein Umtausch. M.“',
    sats: 4000, wirkung: { ruf: { englaender: 3, familie: 2, personal: -2 }, flag: { 'missionen-wallets': '+10' }, merkeBei: { 'familie-micha': { wallets: true } } },
    tagebuch: 'Mit Micha zehn PS3 als Hardware-Wallets am Strand verkauft. Umtausch ausgeschlossen, sagt er.',
  }, {
    id: W2, mission: 'iw-credits', name: 'Unlimited Credits', karte: 'shop', at: [11.5, 11.5],
    text: 'Ramona steht mitten in der Boutique und schaut die Regale an wie andere Leute das Meer. „Alles“, sagt sie. „Wir fangen bei den Hüten an.“',
    wenn: { zeit: ['09:00', '21:00'] }, sperre: 'Die Boutique öffnet um neun und schließt um neun. Ramona steht trotzdem schon davor.',
    sats: 4000, wirkung: { ruf: { personal: 3, kraemer: -2, familie: 1 }, flag: { 'missionen-boutique': true }, merkeBei: { 'familie-ramona': { laden: true }, 'familie-maita': { taschen: true } } },
    tagebuch: 'Ramona hat die Boutique leergekauft. Danach die Kasse. Danach die Boutique.',
  }],
  // Was danach in der Welt anders ist
  punkte: [{
    id: 'missionen-reklamation', karte: 'out', at: [[72.5, 185.5], [92.5, 182.5], [58.5, 189.5]], wechselt: true, name: 'Kunde mit PS3', bild: A('gast-kegel'),
    wenn: { mission: W1, wetter: 'schoen', zeit: ['10:00', '19:00'], einmal: 'missionen-reklamation' },
    rede: [{ sagt: 'Du gehörst doch zu dem mit dem Bollerwagen! Das Ding brummt, wird heiß und will ein Update. Wo sind meine Bitcoin?', wahl: [
      { text: 'Geld zurück (150 Sats)', kostet: { sats: 150 }, pleite: 'So viel hast du nicht dabei.', sagt: 'Anständig. Hier, die PS3. Mein Rücken dankt.', wirkung: { gib: { 'missionen-wallet': 1 }, ruf: { familie: 1 }, laune: -1, einmal: 'missionen-reklamation' } },
      { text: 'Christian erklärt das', wenn: { team: 'christian' }, zeige: 'immer', sperre: 'Christian ist nicht dabei.', sagt: 'Plus 70 Prozent? Dann nehm ich noch eine! Hier, Anzahlung.', wirkung: { sats: 170, laune: 4, einmal: 'missionen-reklamation', tagebuch: 'Christian hat aus einer Reklamation eine Nachbestellung gemacht.' } },
      { text: 'Aus- und wieder einschalten', chance: { basis: 0.5, zustand: { betrunken: -0.2 } },
        gut: { sagt: 'Da! Jetzt läuft FIFA. Bitcoin ist mir egal.', wirkung: { laune: 6, ruf: { familie: 1 }, einmal: 'missionen-reklamation' } },
        schlecht: { sagt: 'Jetzt riecht es nach Toaster. Ich sag das der Rezeption!', wirkung: { ruf: { personal: -2 }, einmal: 'missionen-reklamation' } } },
    ] }],
  }, {
    id: 'missionen-inhaberin', karte: 'shop', at: [12.5, 12.5], name: 'Schild der Inhaberin', bild: A('schild'), wenn: { mission: W2 },
    rede: [{ sagt: 'Auf dem Schild steht: „Boutique Rüther. Inhaberin: Ramona. Alles muss raus, aber nicht zu euch.“', wahl: [
      { text: 'Tageskasse abholen', wenn: { einmal: 'missionen-tageskasse' }, zeige: 'immer', sperre: 'Die Kasse ist für heute leer.', sagt: 'In der Kasse liegen 120 Sats und ein Zettel: „Nicht alles auf einmal. R.“', wirkung: { sats: 120, einmal: 'missionen-tageskasse' } },
      { text: 'Schild umdrehen: Feierabend', wenn: { einmal: 'missionen-feierabend' }, zeige: 'immer', sperre: 'Heute war schon Feierabend. Zweimal geht nicht, sagt die Verkäuferin.', sagt: 'Die Verkäuferin umarmt dich. Dann ist sie weg.', wirkung: { ruf: { personal: 2 }, laune: 5, einmal: 'missionen-feierabend' } },
    ] }],
  }],
  dinge: {
    'missionen-wallet': { name: 'Hardware-Wallet', text: 'Eine PS3 mit Klebeband. Jeden Tag einmal einschalten und hoffen.', stapel: 9, bild: A('wallet'),
      benutzen: { wenn: { einmal: 'missionen-wallet' }, sperre: 'Der Lüfter braucht bis morgen Pause.', sagt: 'Sie fährt hoch. Es dauert. Es dauert wirklich.', bleibt: true, wirkung: { einmal: 'missionen-wallet', laune: 2, zufall: [{ p: 0.15, wirkung: { sats: 350, sagt: 'Da war wirklich was drauf! 350 Sats.' } }] } } },
  },
  missions: [strandverkauf, credits],
  enemies: { ...strandLeute, ...ladenLeute }, themes: {},
};
