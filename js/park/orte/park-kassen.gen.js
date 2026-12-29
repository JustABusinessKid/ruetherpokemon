// Erzeugt von tools/ibiza/zusatz.py (Zusatzkarte „Kassen · Gästeservice“). Nicht von Hand ändern.
export default {
  "park-kassen": {"name":"Kassen · Gästeservice","map":"park-kassen","rect":[0,0,11,9],"kind":"kasse","tags":["park","eingang","service"],"spots":{"geraet":[[2.5,7.53,"planschrank"]],"tuer":[[6.5,1.5,"back"]]}},
  "park-kassen.kasse": {"name":"Kassen","map":"park-kassen","rect":[3,5,6,7],"kind":"kasse","tags":["eingang","tickets"],"teil":"park-kassen","spots":{"personal":[[4.0,7.38,"kasse"],[6.0,7.38,"kasse"]],"kasse":[[4.0,5.5,"kasse"],[6.0,5.5,"kasse"]]}},
  "park-kassen.gaesteservice": {"name":"Gästeservice","map":"park-kassen","rect":[7,5,10,7],"kind":"service","tags":["eingang","service"],"teil":"park-kassen","spots":{"theke":[[8.0,5.5,"service"]],"personal":[[8.0,7.38,"service"]],"geraet":[[10.5,7.5,"prospekte"]]}},
  "park-kassen.verleih": {"name":"Rollstuhl- und Bollerwagenverleih","map":"park-kassen","rect":[2,3,2,5],"kind":"verleih","tags":["eingang","verleih"],"teil":"park-kassen","spots":{"verleih":[[2.5,3.5,"rollstuhl"],[2.5,4.5,"bollerwagen"],[2.5,5.5,"bollerwagen"]]}},
  "park-kassen.schliessfaecher": {"name":"Schließfächer","map":"park-kassen","rect":[2,2,4,2],"kind":"schliessfach","tags":["eingang"],"teil":"park-kassen","spots":{"verleih":[[2.5,2.5,"rollstuhl"]],"spind":[[2.5,2.4],[3.5,2.4],[4.5,2.4],[3.5,2.5]]}},
  "park-kassen.fundbuero": {"name":"Fundbüro","map":"park-kassen","rect":[7,2,10,4],"kind":"fundbuero","tags":["eingang","fundbuero"],"teil":"park-kassen","spots":{"theke":[[9.5,4.5,"fund"]],"personal":[[9.5,2.81,"fund"]],"regal":[[10.0,2.5,"fund"]]}},
};
