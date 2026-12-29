"""Bereich „hafen“ der Parkkarte: Hafenstadt des 19. Jahrhunderts. Felder x 105 bis 258, y 62 bis 267.
Nordeuropäischer Hafen: Holz, Backstein, Laternen, Netze, Taue, Masten und Takelage über den Gassen. Hier stehen nur die Wahl der Stile und die Reihenfolge; gezeichnet wird in
    v_hafen_haus      Hafenhäuser (Fassaden, Giebel, Gauben, Dachsachen) aus den Körpern von k_bau        v_hafen_boden    Pflaster, Kai, Hansaplatz, Wasser, Wildwasser
    v_hafen_dinge     Fässer, Netze, Anker, Schuppen, Masten, Gespanntes                                  v_hafen_boote    Kähne, Schuten, Rundfahrtboote, Kutter, Briggs
    v_hafen_regeln    was an Wänden, in Höfen, über Gassen und in Kanälen von selbst steht                v_hafen_bauten   Grotte, Leuchtturm, Dachrestaurant, Dachschilder
    v_hafen_szenen    Becken, Brücken, Sturmbucht, Hansaplatz, Schmugglertor, Übergang zum Wurzeltunnel
Prüfen: python tools/park/v_hafen_regeln.py (nichts Festes auf Feldmitten) · Ansehen: python tools/park/bake.py view X Y W H [zoom] datei.png [plan]"""
import v_hafen_boden, v_hafen_boote                                               # noqa: F401  tragen Beläge und Boote ein
import k_hafen as KF
import v_hafen_haus as VH, v_hafen_dinge as VD, v_hafen_regeln as VR, v_hafen_bauten as VB, v_hafen_szenen as VS

S = VH.stil
PIRATEN = [("hf_piraten", 0, -.2), "schornstein", "hf_moewe"]
STIL = dict(
    boden=dict(pflaster="hf_gasse", gruen="hf_hof", hof="hf_hof", wasser="hf_wasser"),
    flaechen=[([(152, 176), (166, 172), (196, 172), (212, 186), (212, 204), (203, 219), (190, 229), (160, 229), (150, 217), (149, 196)], "hf_kai", "pflaster"), ("hansaplatz", "hf_hansa"), ((108, 214, 156, 264), "hf_wild", "wasser")],
    bewuchs=dict(gruen=None, hof=None), geschosse=(3, 4),
    stile={"ziegel": tuple(S(n) for n in ("fach_creme", "speicher", "putz_creme", "fach_sand", "falun", "fach_weiss", "putz_blau", "speicher", "fach_blau", "putz_ocker", "speicher_gelb", "putz_weiss", "fach_creme")),
           "schiefer": tuple(S(n) for n in ("putz_weiss", "speicher_dunkel", "fach_creme", "holz_blau", "putz_salbei", "fach_blau", "holz_teer", "speicher", "putz_creme"))},
    laterne="doppel", stand="obst", tisch="fass",
    haus={153: dict(stil=S("hotel_creme"), geschosse=4, tueren=[155.5], tuer_y=140 * 32, schild=(36, 70, 104), zeug=["schornstein", ("hf_schild_schiff", .2, -.3)]),        # Eingang des Hafenhotels
          341: dict(stil=S("schmuggler"), geschosse=2), 324: dict(stil=S("schmuggler", ton=VH.TON["falun"]), geschosse=2),
          364: dict(zeug=PIRATEN), 379: dict(zeug=PIRATEN), 413: dict(zeug=PIRATEN), 425: dict(zeug=PIRATEN), 388: dict(zeug=PIRATEN), 396: dict(zeug=PIRATEN), 447: dict(zeug=PIRATEN), 357: dict(zeug=PIRATEN)})
WC = lambda ton, **o: dict(stil=S("wc", ton=VH.TON[ton]), dach="schiefer", schild=(36, 70, 104), zeug=[("hf_schild_wc", 0, -.1), ("schornstein", .7, -.5)], **o)
GEBAEUDE = {
    "hafenhotel": dict(stile=tuple(S(n) for n in ("hotel_weiss", "hotel_stein", "hotel_fach", "hotel_creme", "hotel_blau")), daecher=("schiefer", "schiefer", "rotziegel", "rotziegel", "schiefer"), hoehe=112),
    "kapitaenskajuete": dict(stil=S("kajuete"), dach="flach", form="flach", hoehe=92, zeug=False), "markthalle": dict(stil=S("markthalle"), dach="glas", hoehe=62, zeug=["oberlicht", "oberlicht", ("hf_schild_fisch", 0, .55)]),
    "hafenkneipe": dict(stil=S("kneipe"), dach="rotziegel", hoehe=84, zeug=["schornstein", "schornstein", ("hf_schild_krug", -.2, .45), "hf_netz"]), "schiffskammer": dict(stil=S("schiffskammer"), dach="rotziegel", hoehe=82, zeug=["hf_ausguck", ("hf_schild_schiff", -.55, -.4), "schornstein", "hf_moewe"]),
    "kontorhaus": dict(stil=S("kontorhaus"), dach="schiefer", hoehe=98, zeug=["schornstein", ("hf_schild_kompass", 0, .4), "hf_wetterfahne", "hf_altan"]), "rafting-station": dict(stil=S("bootshaus"), dach="schiefer", hoehe=62, zeug=["schornstein", ("hf_schild_schiff", .1, -.35), "hf_netz"]),
    "eiskiosk": dict(stil=S("kiosk"), dach="schiefer", hoehe=40, zeug=[("hf_schild_eis", 0, -.1), "hf_moewe"]), "info-ha": dict(stil=S("info"), dach="rotziegel", hoehe=66, zeug=[("hf_schild_info", .2, -.2), "schornstein", "uhr"]),
    "wc-ha": WC("blau"), "wc-ha2": WC("weiss"), "wc-ha3": WC("creme"), "wc-ha4": WC("salbei"), "wc-ha5": WC("sand"),
    "tor-hafen": dict(stil=S("torbau"), dach="schiefer", hoehe=78), "schmugglergrotte": VB.grotte, "leuchtturm": VB.insel}
DINGE = VR.flaches() + VR.wandkram() + VR.hofkram()
LICHT = []
WEG = []


def ZEICHNE(base, top, fenster):
    fe = fenster; VS.kanalkante(base, top, fe); VS.sturmbucht(base, top, fe)
    for x, y, g, art, L, s in VR.boote():
        if fe.drin(x, y, 4): KF.boot(base, top, *fe.px(x, y), L, "rechts", art, s, dreh=g)
    VS.bruecken(base, top, fe); VS.becken(base, top, fe); VB.turm(base, top, fe); VB.dachrestaurant(base, top, fe); VS.hansaplatz(base, top, fe); VS.tor(base, top, fe); VS.wurzeln(base, top, fe); VS.luken(base, top, fe); VS.hoteleingang(base, top, fe)
    for x, y, hoehe, enden, s in VR.masten():
        if fe.drin(x, y, 9): VD.mast(base, top, *fe.px(x, y), seed=s, hoehe=hoehe, punkte=[fe.px(*e) for e in enden])
    for p, q, art, s in VR.leinen():
        if not fe.drin(p[0], p[1], 12): continue
        VD.spann(base, top, fe.px(*p), fe.px(*q), art, s)
        if art == "laternen": fe.leuchte(*p, "kette", "warm", nach=q)
