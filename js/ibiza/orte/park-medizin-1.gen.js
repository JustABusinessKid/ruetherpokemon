// Erzeugt von tools/ibiza/zusatz.py (Zusatzkarte „Medizinische Station 1“). Nicht von Hand ändern.
export default {
  "park-medizin-1": {"name":"Medizinische Station 1","map":"park-medizin-1","rect":[0,0,11,9],"kind":"sanitaet","tags":["park","eingang","medizin"],"spots":{"tuer":[[5.5,1.5,"back"]]}},
  "park-medizin-1.anmeldung": {"name":"Anmeldung","map":"park-medizin-1","rect":[1,2,4,4],"kind":"empfang","tags":["medizin"],"teil":"park-medizin-1","spots":{"theke":[[2.5,4.5,"empfang"]],"personal":[[2.5,2.81,"empfang"]],"regal":[[2.0,2.5,"medizin"]]}},
  "park-medizin-1.behandlung": {"name":"Behandlungsraum","map":"park-medizin-1","rect":[1,5,5,7],"kind":"behandlung","tags":["medizin","liegen"],"teil":"park-medizin-1","spots":{"personal":[[3.5,5.5,"sanitaeter"]],"bett":[[2.0,5.53,"liege"],[2.0,7.53,"liege"]],"geraet":[[3.5,5.5,"verbandwagen"],[4.5,5.5,"waschbecken"]]}},
  "park-medizin-1.notfall": {"name":"Notfallplatz","map":"park-medizin-1","rect":[6,4,9,7],"kind":"behandlung","tags":["medizin","notfall"],"teil":"park-medizin-1","spots":{"personal":[[7.0,4.5,"sanitaeter"]],"bett":[[8.0,5.53,"liege"]],"geraet":[[6.5,5.5,"infusion"],[9.5,5.5,"ueberwachung"],[9.5,6.5,"defibrillator"],[6.0,7.5,"medikamente"],[8.0,7.5,"notfallrucksack"],[9.5,7.5,"sauerstoff"]]}},
  "park-medizin-1.anfahrt": {"name":"Liegendanfahrt · Notarztwagen","map":"park-medizin-1","rect":[6,2,9,3],"kind":"anfahrt","tags":["medizin","notarzt"],"teil":"park-medizin-1","spots":{"bett":[[9.0,3.53,"trage"]],"anfahrt":[[8.0,2.5,"notarztwagen"]]}},
};
