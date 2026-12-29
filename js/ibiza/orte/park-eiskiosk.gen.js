// Erzeugt von tools/ibiza/zusatz.py (Zusatzkarte „Eiskiosk am Leuchtturm“). Nicht von Hand ändern.
export default {
  "park-eiskiosk": {"name":"Eiskiosk am Leuchtturm","map":"park-eiskiosk","rect":[0,0,7,7],"kind":"kiosk","tags":["park","hafen","gastro","eis"],"spots":{}},
  "park-eiskiosk.ausgabe": {"name":"Eiskiosk · Ausgabe","map":"park-eiskiosk","rect":[3,2,5,5],"kind":"kiosk","tags":["park","hafen","eis","getraenke"],"teil":"park-eiskiosk","spots":{"klappe":[[3.5,5.5]],"verkauf":[[4.5,4.5,"eis"],[5.5,3.5,"getraenke"]],"theke":[[3.5,5.5],[4.5,4.5]],"tuer":[[5.5,1.5,"back"]]}},
  "park-eiskiosk.kueche": {"name":"Eiskiosk · Küche","map":"park-eiskiosk","rect":[2,1,2,5],"kind":"kueche","tags":["park","hafen","nur-personal"],"teil":"park-eiskiosk","spots":{"personal":[[2.5,4.3,"eis"]],"kuehlzelle":[[2.5,3.5]],"aufzug":[[2.3,4.6,"warenaufzug"]],"muellschleuse":[[2.25,5.4]],"spuele":[[2.6,5.7]],"theke":[[2.5,3.5],[2.5,4.5]]}},
  "park-eiskiosk.kanalkuehlung": {"name":"Eiskiosk · Kühlung im Kanalwasser","map":"park-eiskiosk","rect":[5,4,6,4],"kind":"kiosk","tags":["park","hafen","kanalwasser"],"teil":"park-eiskiosk","spots":{"geraet":[[6.0,4.5,"kanalkuehlung"]]}},
  "park-eiskiosk.abholfenster": {"name":"Eiskiosk · Abholfenster","map":"park-eiskiosk","rect":[3,2,4,3],"kind":"abholung","tags":["park","hafen","vorbestellung"],"teil":"park-eiskiosk","spots":{"abholung":[[4.5,3.5]],"theke":[[4.5,3.5]]}},
  "park-eiskiosk.sitzplatz": {"name":"Eiskiosk · Bank","map":"park-eiskiosk","rect":[4,5,5,5],"kind":"kiosk","tags":["park","hafen"],"teil":"park-eiskiosk","spots":{"sitz":[[5.5,5.5]]}},
};
