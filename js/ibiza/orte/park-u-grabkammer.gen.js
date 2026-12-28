// Erzeugt von tools/ibiza/zusatz.py (Zusatzkarte „Grabkammer“). Nicht von Hand ändern.
export default {
  "park-u-grabkammer": {"name":"Grabkammer","map":"park-u-grabkammer","rect":[0,0,14,13],"kind":"unterkunft","tags":["park","versteckt","hoehle","dschungel"],"spots":{"geraet":[[13.5,3.5,"truhe"]],"statue":[[1.5,8.5],[13.5,8.5]],"frischluft":[[4.5,3.5]]}},
  "park-u-grabkammer.schlafplatz": {"name":"Grabkammer · Lager auf dem Sockel","map":"park-u-grabkammer","rect":[4,4,10,7],"kind":"schlafplatz","tags":["lichtschacht"],"teil":"park-u-grabkammer","spots":{"bett":[[7.5,6.0]],"morgen":[[6.5,7.5,"sonnenstrahl-im-lichtschacht"]],"brandmelder":[[7.5,7.5]]}},
  "park-u-grabkammer.beigaben": {"name":"Grabkammer · Grabbeigaben","map":"park-u-grabkammer","rect":[1,3,3,4],"kind":"beigaben","tags":["truhe"],"teil":"park-u-grabkammer","spots":{"geraet":[[1.5,3.5,"truhe"]],"notruf":[[2.5,3.5]],"notlicht":[[3.5,3.5]]}},
  "park-u-grabkammer.bad": {"name":"Grabkammer · Waschkammer","map":"park-u-grabkammer","rect":[1,11,4,12],"kind":"bad","tags":[],"teil":"park-u-grabkammer","spots":{"geraet":[[1.5,11.5,"waschbecken"]],"wc":[[1.5,12.5]],"regal":[[2.5,11.5,"towels"]]}},
  "park-u-grabkammer.zugang": {"name":"Grabkammer · Gang hinter der Steinwand","map":"park-u-grabkammer","rect":[5,9,9,12],"kind":"zugang","tags":[],"teil":"park-u-grabkammer","spots":{"zugang":[[7.5,12.5,"park-pyramide",10,46]],"tuer":[[7.5,13.5,"back"]]}},
  "park-u-grabkammer.fluchtweg": {"name":"Grabkammer · Scheintür zum Servicegang","map":"park-u-grabkammer","rect":[6,3,8,3],"kind":"fluchtweg","tags":[],"teil":"park-u-grabkammer","spots":{"fluchtweg":[[7.5,3.5,342,167]],"tuer":[[7.5,2.5,"park-gaenge"]]}},
};
