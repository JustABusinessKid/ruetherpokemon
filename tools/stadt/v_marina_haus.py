"""Häuser des Viertels „marina“, eines je Zeile: Geschosse, Putz, Dach, Front im Erdgeschoss (None = Wohnhaus mit Tür), Farbe der Fensterläden, Dachzeug.
Von Hand gepflegt (zuerst nach Zonen und Gassen gesetzt, dann einzeln berichtigt). Kennungen: python tools/stadt/bake.py haeuser marina.
Zonen: kern = alte Ladengassen · markt = Häuser am Hippiemarkt und an der Plaça de sa Tertúlia · mauer = Zeile unter der Stadtmauer, Plaça de sa Font ·
poblenou = Es Poble Nou de la Marina (Raster des 19. Jahrhunderts, höher, Balkone) · riba = Fischerhäuser an der Plaça de sa Riba."""

#   Kennung      Geschosse  Putz          Dach        Front        Läden          Dachzeug (None = gewürfelt)
HAEUSER = {
    # ---- kern
    # Carrer d'Antoni Marí Ribas
    1066921165:   (4, 'kalk',        'flach',     None,        'gruen',       None),   # x 274–284 y 214–223
    1066880016:   (3, 'weiss',       'flach',     None,        'holz',        None),   # x 285–290 y 215–224
    1066880017:   (3, 'weiss',       'flach',     'mode',      'holz',        None),   # x 286–292 y 220–227
    1066921139:   (4, 'weiss',       'flach',     None,        'blau',        None),   # x 287–291 y 233–238
    1066880018:   (4, 'kalk',        'terrasse',  None,        'tuerkis',     None),   # x 288–294 y 223–230
    1066880019:   (3, 'weiss',       'flach',     'bodega',    'blau',        None),   # x 290–296 y 227–233
    # Carrer d'Emili Pou
    1066792511:   (4, 'lachs',       'flach',     None,        'blau',        None),   # x 221–229 y 246–252
    1066792512:   (3, 'weiss',       'terrasse',  None,        'holz',        None),   # x 221–228 y 251–254
    1066792513:   (3, 'ocker',       'ziegel',    None,        'gruen',       None),   # x 222–226 y 254–256
    # Carrer d'Obrador
    1066880051:   (3, 'lachs',       'flach',     None,        'blau',        None),   # x 269–274 y 260–264
    1066880050:   (2, 'kalk',        'flach',     'leder',     'gruen',       None),   # x 273–275 y 260–264
    # Carrer de Castelar
    1066921154:   (3, 'lachs',       'terrasse',  'galerie',   'blau',        None),   # x 269–278 y 239–247
    1066921142:   (3, 'sand',        'terrasse',  None,        'gruen',       None),   # x 272–276 y 249–254
    1066921153:   (3, 'lachs',       'terrasse',  None,        'blau',        None),   # x 272–278 y 237–242
    1066921152:   (3, 'ocker',       'flach',     None,        'tuerkis',     None),   # x 273–279 y 234–240
    325053394:    (3, 'weiss',       'flach',     None,        'holz',        None),   # x 273–280 y 220–224
    1066921166:   (3, 'kalk',        'flach',     None,        'tuerkis',     None),   # x 277–284 y 212–216
    1066880038:   (4, 'weiss',       'terrasse',  None,        'blau',        None),   # x 278–283 y 260–265
    1066921162:   (2, 'weiss',       'flach',     None,        'blau',        None),   # x 279–281 y 223–226
    325053320:    (4, 'kalk',        'terrasse',  None,        'gruen',       None),   # x 282–288 y 228–237
    # Carrer de Guillem de Montgrí
    1066880015:   (2, 'kalk',        'flach',     None,        'tuerkis',     None),   # x 287–291 y 217–222
    # Carrer de Josep Verdera
    326419415:    (3, 'ocker',       'terrasse',  'mode',      'tuerkis',     None),   # x 224–230 y 236–240
    1066921176:   (4, 'kalk',        'ziegel',    'schmuck',   'gruen',       None),   # x 236–242 y 231–241
    1066921175:   (3, 'weiss',       'flach',     'mode',      'blau',        None),   # x 238–241 y 236–241
    1066921174:   (3, 'kalk',        'terrasse',  'leder',     'gruen',       None),   # x 241–243 y 236–241
    1066921177:   (3, 'weiss',       'flach',     None,        'holz',        None),   # x 241–243 y 227–234
    1066921180:   (4, 'kalk',        'flach',     None,        'gruen',       None),   # x 243–248 y 227–234
    1066921173:   (3, 'weiss',       'flach',     'decke',     'holz',        None),   # x 243–248 y 234–241
    1066921172:   (4, 'sand',        'terrasse',  None,        'gruen',       None),   # x 247–253 y 233–240
    # Carrer de Manuel Sorà
    326419424:    (3, 'lachs',       'flach',     None,        'blau',        None),   # x 227–230 y 210–217
    # Carrer de Mar
    173542980:    (3, 'weiss',       'ziegel',    None,        'dunkelholz',  False),   # x 244–257 y 245–264 · Església de Sant Elm: Rumpf; Turm, Portal, First zeichnet v_marina_kirche
    1066796733:   (3, 'weiss',       'terrasse',  'mode',      'tuerkis',     None),   # x 256–263 y 232–242
    1066796736:   (3, 'kalk',        'ziegel',    None,        'tuerkis',     None),   # x 256–261 y 230–237
    1066796737:   (3, 'weiss',       'terrasse',  None,        'blau',        None),   # x 258–266 y 225–230 · der große Souvenirladen (Tür stadt-laden an der linken Wand)
    1066796734:   (3, 'weiss',       'flach',     None,        'blau',        None),   # x 259–265 y 228–233
    1066796738:   (3, 'weiss',       'flach',     None,        'blau',        None),   # x 261–268 y 220–227
    1066921144:   (3, 'weiss',       'terrasse',  None,        'gruen',       None),   # x 261–267 y 244–248
    1066921148:   (3, 'weiss',       'terrasse',  None,        'holz',        None),   # x 262–268 y 242–246
    1066796740:   (3, 'sand',        'terrasse',  None,        'tuerkis',     None),   # x 263–268 y 217–221
    1066921149:   (3, 'kalk',        'terrasse',  None,        'tuerkis',     None),   # x 263–269 y 239–243
    325053161:    (4, 'weiss',       'flach',     None,        'tuerkis',     None),   # x 264–273 y 212–220
    1066796739:   (2, 'weiss',       'flach',     'mode',      'blau',        None),   # x 266–270 y 219–222
    # Carrer de Plàcid Pereira
    1066921138:   (4, 'kalk',        'ziegel',    'keramik',   'gruen',       None),   # x 281–288 y 236–246
    1066921137:   (4, 'weiss',       'flach',     'likör',     'gruen',       None),   # x 284–291 y 238–246
    1066921136:   (4, 'weiss',       'flach',     'mode',      'holz',        None),   # x 289–294 y 237–247
    # Carrer de Sant Elm
    325422960:    (4, 'weiss',       'flach',     None,        'holz',        None),   # x 236–241 y 253–259
    325422959:    (4, 'lachs',       'flach',     None,        'blau',        None),   # x 236–241 y 247–254
    # Carrer de sa Creu
    1066921147:   (3, 'weiss',       'terrasse',  'schmuck',   'blau',        None),   # x 258–264 y 249–254
    1066921143:   (3, 'sand',        'terrasse',  None,        'gruen',       None),   # x 260–271 y 246–251
    1066921145:   (4, 'weiss',       'flach',     'mode',      'blau',        None),   # x 262–268 y 248–255
    1066921146:   (3, 'kalk',        'flach',     'decke',     'tuerkis',     None),   # x 265–270 y 249–256
    1066921155:   (3, 'weiss',       'flach',     None,        'holz',        None),   # x 266–272 y 243–248
    1066921141:   (3, 'kalk',        'ziegel',    None,        'gruen',       None),   # x 268–273 y 248–257
    1066921140:   (3, 'weiss',       'flach',     None,        'gruen',       None),   # x 271–276 y 253–257
    1066921134:   (3, 'kalk',        'terrasse',  'souvenir',  'gruen',       None),   # x 279–282 y 248–256
    1066921133:   (3, 'weiss',       'flach',     'galerie',   'blau',        None),   # x 281–284 y 249–257
    1066921132:   (3, 'lachs',       'flach',     'mode',      'holz',        None),   # x 283–287 y 249–257
    1066921131:   (3, 'kalk',        'flach',     'leder',     'tuerkis',     None),   # x 286–289 y 249–257
    1066880032:   (3, 'ocker',       'ziegel',    None,        'tuerkis',     None),   # x 287–292 y 261–266
    325053129:    (3, 'lachs',       'flach',     'hut',       'blau',        None),   # x 288–294 y 250–258
    # Carrer de sa Drassana
    1066792510:   (4, 'weiss',       'terrasse',  'decke',     'blau',        None),   # x 229–233 y 247–257
    1066792509:   (3, 'weiss',       'flach',     'leder',     'blau',        None),   # x 233–236 y 247–257
    # Carrer de sa Xeringa
    1066921170:   (4, 'sand',        'terrasse',  None,        'gruen',       None),   # x 248–250 y 227–233
    1066921171:   (4, 'lachs',       'terrasse',  None,        'holz',        None),   # x 249–254 y 231–236
    325053130:    (4, 'kalk',        'terrasse',  None,        'tuerkis',     None),   # x 252–260 y 210–215
    1066921167:   (2, 'weiss',       'flach',     'souvenir',  'blau',        None),   # x 256–259 y 215–219
    1066796735:   (2, 'kalk',        'flach',     None,        'gruen',       None),   # x 258–260 y 228–231
    # Carrer del Mestre Joan Mayans
    326419417:    (3, 'weiss',       'terrasse',  None,        'holz',        None),   # x 224–231 y 232–236
    326419419:    (3, 'sand',        'terrasse',  None,        'tuerkis',     None),   # x 225–231 y 229–233
    326419420:    (4, 'weiss',       'flach',     None,        'holz',        None),   # x 226–232 y 226–230
    326419421:    (4, 'kalk',        'flach',     None,        'gruen',       None),   # x 226–232 y 217–227
    1066921179:   (3, 'weiss',       'flach',     None,        'blau',        None),   # x 236–239 y 228–231
    1066921178:   (3, 'weiss',       'flach',     None,        'blau',        None),   # x 239–241 y 227–234
    # Carrer des Paraires
    1066921156:   (3, 'lachs',       'terrasse',  None,        'blau',        None),   # x 265–270 y 236–241
    1066921157:   (3, 'weiss',       'flach',     'hut',       'holz',        None),   # x 266–271 y 234–238
    1066921158:   (3, 'weiss',       'flach',     'mode',      'holz',        None),   # x 267–273 y 231–235
    1066921150:   (2, 'lachs',       'flach',     None,        'blau',        None),   # x 268–271 y 241–244
    1066921159:   (2, 'kalk',        'flach',     'souvenir',  'gruen',       None),   # x 268–273 y 229–232
    1066921160:   (4, 'ocker',       'ziegel',    None,        'gruen',       None),   # x 269–274 y 227–231
    1066921161:   (3, 'weiss',       'flach',     None,        'blau',        None),   # x 270–276 y 223–229
    1066921164:   (4, 'weiss',       'flach',     'decke',     'gruen',       None),   # x 272–279 y 221–232
    1066921163:   (4, 'weiss',       'flach',     'hut',       'holz',        None),   # x 276–281 y 225–232
    # Plaça de la Constitució
    326419422:    (3, 'sand',        'terrasse',  None,        'tuerkis',     None),   # x 230–233 y 212–218
    # ---- markt
    # Carrer d'Emili Pou
    1066792514:   (3, 'ocker',       'flach',     None,        'gruen',       None),   # x 222–227 y 256–260
    1066792515:   (4, 'lachs',       'terrasse',  None,        'blau',        None),   # x 222–227 y 260–264
    # Carrer d'Obrador
    1066880048:   (3, 'weiss',       'terrasse',  None,        'tuerkis',     None),   # x 262–266 y 268–273
    1066880054:   (3, 'lachs',       'ziegel',    None,        'tuerkis',     None),   # x 262–267 y 258–265
    1066880049:   (4, 'ocker',       'terrasse',  None,        'tuerkis',     None),   # x 263–267 y 267–270
    1066880053:   (3, 'lachs',       'terrasse',  None,        'gruen',       None),   # x 264–268 y 263–268
    1066880052:   (3, 'ocker',       'ziegel',    None,        'gruen',       None),   # x 265–270 y 259–264
    # Carrer de Josep Pidal
    1066880047:   (3, 'sand',        'terrasse',  'tapas',     'blau',        ['pergola', 'tisch', 'toepfe', 'waesche', 'beet']),   # x 257–265 y 264–278
    # Carrer de Mar
    1066735247:   (3, 'weiss',       'flach',     'eis',       'tuerkis',     None),   # x 244–250 y 263–266
    1066880045:   (3, 'weiss',       'terrasse',  None,        'gruen',       None),   # x 252–258 y 264–269
    1066880046:   (4, 'weiss',       'terrasse',  None,        'gruen',       None),   # x 253–261 y 262–267
    1066880055:   (3, 'lachs',       'terrasse',  None,        'gruen',       None),   # x 254–262 y 260–265
    1066880057:   (3, 'ocker',       'terrasse',  None,        'gruen',       None),   # x 255–261 y 256–262
    # Carrer de Sant Elm
    1066792506:   (4, 'weiss',       'terrasse',  None,        'tuerkis',     None),   # x 236–242 y 258–265
    325053162:    (3, 'weiss',       'terrasse',  None,        'gruen',       None),   # x 244–249 y 258–263
    # Carrer de sa Creu
    1066880056:   (3, 'lachs',       'terrasse',  None,        'tuerkis',     None),   # x 260–264 y 258–263
    # Carrer de sa Drassana
    1066792516:   (4, 'weiss',       'terrasse',  None,        'blau',        None),   # x 226–231 y 253–263
    1066792508:   (3, 'sand',        'terrasse',  None,        'tuerkis',     None),   # x 236–240 y 265–270
    # Plaça d'Antoni Riquer
    325422961:    (4, 'weiss',       'flach',     'pizza',     'blau',        None),   # x 223–228 y 262–273
    1066792517:   (3, 'weiss',       'terrasse',  'fisch',     'gruen',       ['pergola', 'schirmtisch', 'toepfe', 'liegestuhl', 'beet']),   # x 228–233 y 262–274
    1066792507:   (3, 'ocker',       'ziegel',    'paella',    'blau',        None),   # x 236–243 y 261–276 · Plaça d'Antoni Riquer: das ockerfarbene Lokal am Markt
    # Plaça de sa Tertúlia
    1066735248:   (3, 'sand',        'terrasse',  None,        'blau',        None),   # x 245–248 y 265–270
    325053482:    (4, 'weiss',       'terrasse',  'cocktail',  'tuerkis',     ['schirmtisch', 'pergola', 'toepfe', 'liegestuhl']),   # x 250–256 y 267–273
    # ---- mauer
    # Carrer d'Anníbal
    323505926:    (2, 'kalk',        'ziegel',    'bodega',    'dunkelholz',  None),   # x 289–296 y 202–209 · Plaça de sa Font: Bodega am Brunnen
    1066924047:   (2, 'weiss',       'terrasse',  'bäckerei',  'dunkelholz',  None),   # x 293–298 y 200–207
    1066924046:   (2, 'sand',        'flach',     None,        'dunkelholz',  None),   # x 295–300 y 199–206
    1066924045:   (3, 'ocker',       'terrasse',  None,        'blau',        None),   # x 297–302 y 197–204
    1066924044:   (2, 'weiss',       'ziegel',    'tapas',     'blau',        None),   # x 299–305 y 196–204
    1066924043:   (2, 'weiss',       'terrasse',  'markt',     'blau',        None),   # x 302–308 y 194–202
    1066924042:   (3, 'weiss',       'terrasse',  'keramik',   'dunkelholz',  None),   # x 305–311 y 193–200
    1066924041:   (2, 'kalk',        'flach',     'pizza',     'blau',        None),   # x 307–313 y 191–199
    # Carrer d'Antoni Palau
    1066921183:   (2, 'weiss',       'ziegel',    'likör',     'gruen',       None),   # x 257–263 y 198–206
    1066921182:   (3, 'weiss',       'terrasse',  'markt',     'gruen',       None),   # x 262–269 y 199–206
    1066921181:   (2, 'weiss',       'terrasse',  'bäckerei',  'blau',        None),   # x 268–275 y 201–207
    107994801:    (3, 'weiss',       'flach',     None,        'gruen',       None),   # x 274–280 y 202–208 · Plaça de sa Font: der Wandbrunnen steht an dieser Fassade
    # Carrer del Bisbe Cardona
    943878877:    (3, 'weiss',       'ziegel',    None,        'dunkelholz',  None),   # x 304–310 y 206–213
    943878878:    (2, 'weiss',       'terrasse',  None,        'dunkelholz',  None),   # x 308–318 y 202–212
    # Plaça de la Constitució
    326419425:    (2, 'sand',        'flach',     None,        'dunkelholz',  None),   # x 228–233 y 206–210
    # ---- poblenou
    # Carrer d'Antoni Marí Ribas
    1066880020:   (3, 'ocker',       'terrasse',  None,        'weiss',       None),   # x 292–297 y 231–235
    1066880021:   (3, 'weiss',       'flach',     None,        'gruen',       None),   # x 294–298 y 234–237
    325053213:    (3, 'sand',        'grau',      'tapas',     'dunkelholz',  None),   # x 295–300 y 236–242
    1066880022:   (3, 'weiss',       'flach',     None,        'gruen',       None),   # x 297–304 y 247–253
    325053128:    (3, 'sand',        'grau',      None,        'weiss',       None),   # x 298–303 y 244–248
    # Carrer de Guillem de Montgrí
    943878887:    (4, 'sand',        'grau',      None,        'weiss',       None),   # x 292–298 y 212–219
    943878886:    (4, 'lachs',       'terrasse',  None,        'dunkelholz',  None),   # x 295–300 y 211–218
    943878888:    (3, 'weiss',       'flach',     'mode',      'gruen',       None),   # x 295–301 y 218–226
    943878893:    (4, 'sand',        'terrasse',  None,        'dunkelholz',  None),   # x 300–309 y 227–234
    943878892:    (4, 'lachs',       'grau',      None,        'weiss',       None),   # x 301–307 y 232–239
    1066880023:   (3, 'sand',        'grau',      None,        'weiss',       None),   # x 302–305 y 250–254
    1066880024:   (3, 'weiss',       'terrasse',  None,        'gruen',       None),   # x 304–307 y 254–257
    943878894:    (4, 'lachs',       'grau',      None,        'dunkelholz',  None),   # x 307–313 y 245–252
    # Carrer de Plàcid Pereira
    1066921135:   (3, 'sand',        'terrasse',  'galerie',   'weiss',       None),   # x 293–296 y 242–247
    # Carrer de Riambau
    323686487:    (4, 'ocker',       'terrasse',  'bäckerei',  'weiss',       None),   # x 309–320 y 248–259
    943859227:    (3, 'weiss',       'flach',     'mode',      'gruen',       None),   # x 321–326 y 246–253
    # Carrer de sa Creu
    1066880027:   (4, 'sand',        'grau',      'mode',      'dunkelholz',  None),   # x 296–300 y 253–259
    1066880026:   (4, 'weiss',       'flach',     'leder',     'gruen',       None),   # x 300–304 y 253–260
    1066880025:   (3, 'himmel',      'flach',     'hut',       'gruen',       None),   # x 304–308 y 257–260
    # Carrer del Bisbe Azara
    943878885:    (4, 'sand',        'grau',      None,        'gruen',       ['solarstrom', 'klima', 'aufbau', 'antenne', 'wassertank']),   # x 298–306 y 209–224
    943878889:    (4, 'sand',        'grau',      'imbiss',    'weiss',       None),   # x 298–303 y 218–225
    943878875:    (4, 'weiss',       'terrasse',  'mode',      'gruen',       None),   # x 311–318 y 211–218
    # Carrer del Bisbe Cardona
    943878891:    (4, 'lachs',       'grau',      None,        'dunkelholz',  None),   # x 306–312 y 230–237
    943878876:    (3, 'weiss',       'terrasse',  'fein',      'gruen',       None),   # x 306–314 y 212–220
    323686488:    (4, 'ocker',       'terrasse',  None,        'weiss',       None),   # x 310–317 y 243–250
    943859233:    (4, 'weiss',       'flach',     None,        'gruen',       None),   # x 312–316 y 224–230
    943859234:    (4, 'himmel',      'flach',     'mode',      'gruen',       None),   # x 314–319 y 230–236
    943859232:    (3, 'ocker',       'grau',      None,        'dunkelholz',  None),   # x 314–322 y 221–229
    943859228:    (3, 'weiss',       'terrasse',  None,        'gruen',       None),   # x 318–322 y 240–245
    # Carrer del Bisbe Torres
    943878890:    (4, 'ocker',       'grau',      'fein',      'dunkelholz',  None),   # x 304–313 y 235–243
    943859235:    (4, 'lachs',       'terrasse',  None,        'dunkelholz',  None),   # x 316–321 y 228–235
    # ---- riba
    # Carrer de la Mare de Déu
    328797111:    (3, 'weiss',       'terrasse',  'fisch',     'blau',        ['pergola', 'schirmtisch', 'toepfe', 'waesche']),   # x 80–90 y 245–253 · Sa Riba: Fischlokal am Platz
    326894186:    (2, 'blausockel',  'flach',     'pub',       'gruen',       None),   # x 82–90 y 252–259
    326894188:    (3, 'blausockel',  'ziegel',    'souvenir',  'gruen',       None),   # x 89–93 y 251–256
    326894189:    (2, 'blausockel',  'flach',     'tapas',     'gruen',       None),   # x 92–96 y 249–254
    326894190:    (3, 'weiss',       'ziegel',    'markt',     'gruen',       None),   # x 94–98 y 248–253
    326894192:    (2, 'kalk',        'flach',     'fisch',     'blau',        None),   # x 97–102 y 246–252
}
