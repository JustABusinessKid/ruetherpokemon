// Erzeugt von tools/ibiza/zusatz.py (Zusatzkarte „Reserveraum 2“). Nicht von Hand ändern.
export default {
  "park-u-reserve-2": {"name":"Reserveraum 2","map":"park-u-reserve-2","rect":[0,0,11,9],"kind":"unterkunft","tags":["park","versteckt","reserve","polar"],"spots":{}},
  "park-u-reserve-2.rohbau": {"name":"Reserveraum 2 · Rohbau mit Anschlüssen","map":"park-u-reserve-2","rect":[1,3,9,8],"kind":"rohbau","tags":["leer"],"teil":"park-u-reserve-2","spots":{"brandmelder":[[1.5,7.5]],"notruf":[[1.5,3.5]],"notlicht":[[2.5,3.5]],"frischluft":[[3.5,3.5]],"anschluss":[[4.5,3.5,"kaelte"],[6.5,6.5,"strom"],[7.5,6.5,"wasser"],[8.5,6.5,"abwasser"],[9.5,6.5,"luft"]]}},
  "park-u-reserve-2.zugang": {"name":"Reserveraum 2 · Bautür","map":"park-u-reserve-2","rect":[2,7,3,8],"kind":"zugang","tags":[],"teil":"park-u-reserve-2","spots":{"zugang":[[3.5,8.5,"park-gaenge",379,230]],"tuer":[[3.5,9.5,"back"]]}},
  "park-u-reserve-2.fluchtweg": {"name":"Reserveraum 2 · Tür zum Servicegang","map":"park-u-reserve-2","rect":[1,5,2,5],"kind":"fluchtweg","tags":[],"teil":"park-u-reserve-2","spots":{"fluchtweg":[[1.5,5.5,375,235]],"tuer":[[0.5,5.5,"park-gaenge"]]}},
};
