// Erzeugt von tools/ibiza/zusatz.py (Zusatzkarte „Polarimbiss · Forscherlunch“). Nicht von Hand ändern.
export default {
  "park-polarimbiss": {"name":"Polarimbiss · Forscherlunch","map":"park-polarimbiss","rect":[0,0,10,10],"kind":"imbiss","tags":["park","polar","essen"],"spots":{}},
  "park-polarimbiss.gastraum": {"name":"Polarimbiss · Gastraum","map":"park-polarimbiss","rect":[6,3,8,8],"kind":"imbiss","tags":["essen","warm"],"teil":"park-polarimbiss","spots":{"kasse":[[6.5,3.5]],"theke":[[6.5,4.5],[6.5,5.5],[6.5,6.5]],"sitz":[[8.5,4.5],[8.5,5.5],[6.5,8.5],[7.5,8.5]],"waerme":[[7.5,5.62]],"schlange":[[6.5,5.5],[6.5,6.5],[6.5,7.5],[7.5,7.5]],"tuer":[[7.5,2.5,"back"]]}},
  "park-polarimbiss.kueche": {"name":"Polarimbiss · Küche","map":"park-polarimbiss","rect":[2,2,5,7],"kind":"kueche","tags":["kueche","personal"],"teil":"park-polarimbiss","spots":{"personal":[[4.5,5.5,"ausgabe"],[3.5,5.5,"koch"],[3.5,6.5,"spueler"]],"geraet":[[2.5,6.0,"suppenkessel"]],"abholung":[[4.5,2.5,361,242]],"aufzug":[[3.5,2.5]]}},
  "park-polarimbiss.spuelkueche": {"name":"Polarimbiss · Spülküche","map":"park-polarimbiss","rect":[2,7,3,7],"kind":"kueche","tags":["spuelkueche","personal"],"teil":"park-polarimbiss","spots":{"geraet":[[3.0,7.5,"spuele"]]}},
  "park-polarimbiss.kuehlzelle": {"name":"Polarimbiss · Kühlzelle","map":"park-polarimbiss","rect":[2,4,2,4],"kind":"lager","tags":["kuehlzelle","personal"],"teil":"park-polarimbiss","spots":{"kuehlzelle":[[2.5,4.5]]}},
  "park-polarimbiss.personal": {"name":"Polarimbiss · Treppe zum Servicegang","map":"park-polarimbiss","rect":[8,6,10,6],"kind":"personal","tags":["personal","servicegang"],"teil":"park-polarimbiss","spots":{"kulissentuer":[[8.5,6.5,"personal"]],"muellschleuse":[[9.5,6.5]],"tuer":[[10.5,6.5,"park-gaenge"]]}},
};
