// Erzeugt von tools/ibiza/zusatz.py (Zusatzkarte „Information Hafen“). Nicht von Hand ändern.
export default {
  "park-info-ha": {"name":"Information Hafen","map":"park-info-ha","rect":[0,0,9,7],"kind":"information","tags":["park","hafen","info","erste-hilfe","schatzsuche"],"spots":{"vorhang":[[4.5,3.5],[4.5,5.5]],"gratis":[[5.5,2.5,"sonnencreme"]],"tuer":[[5.5,1.5,"park-info-ha-og1"]]}},
  "park-info-ha.info": {"name":"Information Hafen · Theke","map":"park-info-ha","rect":[5,3,7,5],"kind":"information","tags":["park","hafen","info"],"teil":"park-info-ha","spots":{"personal":[[5.5,5.5,"info"],[6.5,5.5,"info"]],"gratis":[[5.5,3.5,"pflaster"],[6.5,3.5,"ladekabel"],[7.5,3.5,"regenponcho"]],"theke":[[5.5,5.5],[5.5,3.5],[6.5,5.5],[6.5,3.5]],"tuer":[[8.5,3.5,"back"]]}},
  "park-info-ha.schatzsuche": {"name":"Information Hafen · Start der Schatzsuche","map":"park-info-ha","rect":[6,0,7,2],"kind":"information","tags":["park","hafen","schatzsuche"],"teil":"park-info-ha","spots":{"schatzsuche":[[6.5,2.5]]}},
  "park-info-ha.erste-hilfe": {"name":"Information Hafen · Erste-Hilfe-Raum","map":"park-info-ha","rect":[2,0,3,5],"kind":"erste-hilfe","tags":["park","hafen","medizin"],"teil":"park-info-ha","spots":{"geraet":[[2.5,2.5,"waschbecken"],[2.5,5.0,"trage"]],"liege":[[2.5,5.0,0]],"personal":[[3.5,4.5,"sanitaeter"]]}},
};
