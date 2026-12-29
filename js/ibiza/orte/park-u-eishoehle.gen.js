// Erzeugt von tools/ibiza/zusatz.py (Zusatzkarte „Eishöhle“). Nicht von Hand ändern.
export default {
  "park-u-eishoehle": {"name":"Eishöhle","map":"park-u-eishoehle","rect":[0,0,14,10],"kind":"unterkunft","tags":["park","versteckt","hoehle","polar"],"spots":{}},
  "park-u-eishoehle.schlafplatz": {"name":"Eishöhle · Geheiztes Bett unter dem Polarlicht","map":"park-u-eishoehle","rect":[3,3,8,6],"kind":"schlafplatz","tags":["polarlicht","glasdecke"],"teil":"park-u-eishoehle","spots":{"morgen":[[6.5,3.5,"polarlicht-ueber-dem-bett"]],"bett":[[6.0,5.0]],"brandmelder":[[7.5,6.5]],"notruf":[[6.5,3.5]],"notlicht":[[7.5,3.5]],"frischluft":[[8.5,3.5]],"aussicht":[[4.5,5.5,"polarlicht"],[6.5,3.5,"polarlicht"],[7.5,5.5,"polarlicht"]]}},
  "park-u-eishoehle.station": {"name":"Eishöhle · Messplatz","map":"park-u-eishoehle","rect":[9,4,13,6],"kind":"station","tags":["funk"],"teil":"park-u-eishoehle","spots":{"geraet":[[10.0,5.5,"funkgeraet"],[12.5,5.5,"thermoskanne"]],"sitz":[[10.0,6.25]]}},
  "park-u-eishoehle.bad": {"name":"Eishöhle · Waschecke","map":"park-u-eishoehle","rect":[11,7,13,7],"kind":"bad","tags":[],"teil":"park-u-eishoehle","spots":{"geraet":[[12.5,7.5,"waschbecken"]],"wc":[[13.5,7.5]]}},
  "park-u-eishoehle.zugang": {"name":"Eishöhle · Luke in die Halle","map":"park-u-eishoehle","rect":[2,8,6,9],"kind":"zugang","tags":[],"teil":"park-u-eishoehle","spots":{"geraet":[[5.5,8.5,"truhe"]],"zugang":[[4.5,9.5,"park-polarhalle",81,80]],"tuer":[[4.5,10.5,"back"]]}},
  "park-u-eishoehle.fluchtweg": {"name":"Eishöhle · Kühlraumtür zum Servicegang","map":"park-u-eishoehle","rect":[1,6,2,6],"kind":"fluchtweg","tags":[],"teil":"park-u-eishoehle","spots":{"fluchtweg":[[1.5,6.5,437,357]],"tuer":[[0.5,6.5,"park-gaenge"]]}},
};
