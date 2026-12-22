// Missionsgruppe „pool“: Gegnertypen. Alle gezeichnet (art/ibiza-welt/missionen/pool/zeichne.py); niemand kämpft.
import { A } from './gemeinsam.js';

const T = (name, bild, sight, angle, speed, talks, lines, extra = {}) => ({ name, sight, angle, speed, hp: 80, dps: 3, sprite: A(bild), opt: talks ? { talks } : {}, lines, ...extra });

export const GEGNER = {
  'iw-tuchtrupp': T('Handtuchtrupp', 'q-tuchtrupp', 6, 80, 1.7, 4000, {
    sus: ['Oi. Is that my towel?', 'Moment, mate.'], talk: ['Wir waren um sechs hier, mate. Um sechs!', 'Das ist unsere Liege. Wir liegen da nie. Aber es ist unsere.', 'Towel down, chair taken. That’s the law.'],
    take: ['That’s MY towel, mate!', 'Gib her. Das ist von der Oma.'], help: ['Alles klar, mate?'], reset: ['Da ist ja wieder Platz. Zack, Handtuch.', 'Wer legt hier denn Handtücher hin? Frechheit.'],
    calm: ['Never mind. Ich brauch ein Bier.'], wake: ['Hab ich gewonnen?'], task: ['Oi! Free beer!'], taskEnd: ['Cheers. Wo war ich?'],
  }),
  'iw-poolboy': T('Poolboy', 'q-poolboy', 6, 70, 2.1, 4000, {
    sus: ['Entschuldigung. Ist das Ihr Handtuch?'], talk: ['Handtücher bitte nur am Wagen tauschen.', 'Reservieren ist verboten. Steht auf dem Schild unter den Handtüchern.'], take: ['Das bringe ich zurück. Der Herr lag da. Also sein Handtuch.', 'Fremdes Handtuch. Das kommt wieder auf die Liege.'],
    help: ['Alles in Ordnung bei Ihnen?'], calm: ['Der Chlorwert ist auch schon wieder zu hoch.'], wake: ['Wo ist mein Kescher?'],
  }),
  // Zentropia: Der Blickkegel ist ein Wasserstrahl (sauna.js)
  'iw-spa': T('Spa-Mitarbeiterin mit Schlauch', 'q-spa', 5, 46, 1.8, 0, {
    sus: ['Haben Sie schon geduscht?'], talk: ['Einmal stillhalten, bitte!', 'Sie sind ja ganz trocken!', 'Das ist nur Wasser!', 'Erst duschen, dann schwitzen!'],
    calm: ['Der war doch noch trocken.', 'Ich krieg den noch nass.'], wake: ['Wer hat mir den Schlauch abgeknickt?'], heard: ['Tropft da was? Nein. Leider.'],
  }),
  'iw-saunameister': T('Saunameister', 'q-saunameister', 4, 70, 1.7, 0, {
    sus: ['In meine Sauna? So?'], talk: ['Kaltwasser! Der Klassiker!', 'Der Kübel ist auch ein Aufguss!', 'In meiner Sauna wird geduscht!'],
    calm: ['Ich mach neuen Kübel.'], wake: ['Mein Kübel ist leer!'],
  }),
  // Kongresszentrum: die Closer und die vier Gruppen, die einem nachlaufen (masterclass.js; Sprüche mit, da, verloren, leer, heim)
  'iw-moshe': { name: 'Moshe Hillel', sight: 5.5, angle: 76, speed: 1.8, hp: 150, dps: 3, face: 'moshe', opt: { talks: 6000 }, lines: { wake: ['Wo ist mein Mikrofon?'], task: ['Moment, ich bin auf Sendung.'], taskEnd: ['Das kommt nicht ins Video.'] } }, // echtes Gesicht, Sprüche an der Mission
  'iw-closer': T('Closer', 'q-closer', 5, 64, 2, 4500, {
    sus: ['Sind das Ihre Leute?'], talk: ['Sie bringen eine Gruppe mit? Dann bekommen Sie Provision. Von sich selbst.', 'Haben Sie kurz sechs Stunden?', 'Der Preis gilt nur, solange ich rede.'], greift: ['Sie sehen aus wie jemand mit Potenzial!', 'Moment! Sie wollten doch gerade reich werden!'],
    calm: ['Kein Mindset, die Leute.'], wake: ['Wo ist mein Kugelschreiber?'], task: ['Networking! Endlich!'],
  }, { quits: true }),
  'iw-einlass': T('Einlass', 'q-closer', 5, 90, 2, 4500, {
    sus: ['Stehen die alle auf der Liste?'], talk: ['Name? Wie schreibt man Kegelclub?', 'Ohne Namensschild kein Reichtum. Hausregel.'], greift: ['Moment, Sie stehen nicht auf der Liste!'],
    calm: ['Liste, Liste, Liste.'], wake: ['Wer hat die Liste?'], task: ['Bin gleich wieder da!'],
  }),
  'iw-kegler': T('Kegelbruder', 'q-kegler', 1, 10, 2.5, 0, { mega: ['Der hat ein Megafon, der muss es wissen!'], mit: ['Geht’s zur Bahn?', 'Der weiß, wo’s langgeht!'], da: ['Wo ist hier die Bahn?', 'Schöner Saal. Wenig Kegel.'], verloren: ['Wo ist der hin?'], heim: ['Ich hab jetzt einen Vertrag. Was ist ein Funnel?'], calm: ['Gut Holz!'], wake: ['Alle neune!'] }),
  'iw-busgast': T('Reisegruppe', 'q-busgast', 1, 10, 2.3, 0, { mega: ['Das ist der Reiseleiter! Hinterher!'], mit: ['Sind Sie der Reiseleiter?', 'Endlich einer, der vorangeht!'], da: ['Ist hier das Klo?', 'Bitte ein Foto von allen!'], verloren: ['Reiseleiter? Hallo?'], heim: ['Ich hab nur gefragt, wo das Klo ist.'], calm: ['Wann fährt der Bus?'], wake: ['Sind wir da?'] }),
  'iw-dame': T('Dame der Wassergymnastik', 'q-dame', 1, 10, 2, 0, { mega: ['Mädels, eine Polonaise!'], mit: ['Ist das Mandelkuchen?', 'Mädels, der hat Kuchen!'], da: ['Und wer schneidet jetzt an?', 'Hier zieht es. Aber der Kuchen ist gut.'], verloren: ['Der Kuchen ist weg!'], leer: ['Ohne Kuchen geh ich nirgendwo hin.'], heim: ['Ein netter junger Mann. Ich besitze jetzt ein Modul.'], calm: ['Und die Arme!'], wake: ['Ist schon Aqua?'] }),
  'iw-englaender': T('Engländer', 'q-englaender', 1, 10, 2.2, 0, { mega: ['Conga line, lads!'], mit: ['Oi! He’s got beer!', 'Follow the can, lads!'], da: ['Is this the bar?', 'Football’s coming home!'], verloren: ['Where’s the beer gone?'], leer: ['No beer, no walking, mate.'], heim: ['Mate, ich hab was unterschrieben. Glaub ich.'], calm: ['Cheers.'], wake: ['What time is it?'] }),
};
