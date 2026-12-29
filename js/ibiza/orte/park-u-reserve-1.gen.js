// Erzeugt von tools/ibiza/zusatz.py (Zusatzkarte „Reserveraum 1“). Nicht von Hand ändern.
export default {
  "park-u-reserve-1": {"name":"Reserveraum 1","map":"park-u-reserve-1","rect":[0,0,10,7],"kind":"unterkunft","tags":["park","versteckt","reserve","hafen"],"spots":{"brandmelder":[[5.5,6.5]]}},
  "park-u-reserve-1.rohbau": {"name":"Reserveraum 1 · Rohbau mit Anschlüssen","map":"park-u-reserve-1","rect":[1,3,9,5],"kind":"rohbau","tags":["leer"],"teil":"park-u-reserve-1","spots":{"anschluss":[[1.5,3.5,"wasser"],[2.5,3.5,"strom"],[6.5,3.5,"daten"],[7.5,3.5,"luft"],[8.5,3.5,"abwasser"]],"notruf":[[3.5,3.5]],"notlicht":[[4.5,3.5]],"frischluft":[[5.5,3.5]]}},
  "park-u-reserve-1.zugang": {"name":"Reserveraum 1 · Bautür","map":"park-u-reserve-1","rect":[1,6,4,6],"kind":"zugang","tags":[],"teil":"park-u-reserve-1","spots":{"zugang":[[3.5,6.5,"park-gaenge",206,154]],"tuer":[[3.5,7.5,"back"]]}},
  "park-u-reserve-1.fluchtweg": {"name":"Reserveraum 1 · Tür zum Servicegang","map":"park-u-reserve-1","rect":[8,4,9,4],"kind":"fluchtweg","tags":[],"teil":"park-u-reserve-1","spots":{"fluchtweg":[[9.5,4.5,207,159]],"tuer":[[10.5,4.5,"park-gaenge"]]}},
};
