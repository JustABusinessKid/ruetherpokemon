// Zusatzkarten der Ibiza-Welt: Karten außerhalb von js/quest/ibiza.js (Ibiza-Stadt, Dach, Tunnel, Meer, einzelne Räume). Je Karte eine Datei
// js/quest/karten/<id>.gen.js (Missionsobjekt wie ein Eintrag in INTERIORS, dazu welt: { frei, massstab, name, hin, zurueck, tuer }) und hier genau
// eine Importzeile und eine Eintragszeile. Geschrieben von tools/ibiza/zusatz.py (docs/ibiza-welt.md „Zusatzkarten: so geht es“), nicht von Hand.

import k_stadt from './stadt.gen.js';
import k_stadt_club from './stadt-club.gen.js';
import k_stadt_kathedrale from './stadt-kathedrale.gen.js';
import k_stadt_laden from './stadt-laden.gen.js';
import k_stadt_lokal from './stadt-lokal.gen.js';
import k_stadt_museum from './stadt-museum.gen.js';
import k_stadt_yacht from './stadt-yacht.gen.js';
import k_dach from './dach.gen.js';
import k_hinterzimmer from './hinterzimmer.gen.js';
import k_meer from './meer.gen.js';
import k_tunnel from './tunnel.gen.js';
import k_park from './park.gen.js';
import k_park_gaenge from './park-gaenge.gen.js';
import k_park_kassen from './park-kassen.gen.js';
import k_park_medizin_1 from './park-medizin-1.gen.js';
import k_park_info_ma from './park-info-ma.gen.js';
import k_park_premium_lounge from './park-premium-lounge.gen.js';
import k_park_mechanikerladen from './park-mechanikerladen.gen.js';
import k_park_schornstein_lounge from './park-schornstein-lounge.gen.js';
import k_park_dampfkessel from './park-dampfkessel.gen.js';
import k_park_kesselhaus from './park-kesselhaus.gen.js';
import k_park_kesselhaus_og1 from './park-kesselhaus-og1.gen.js';
import k_park_warte_mlc from './park-warte-mlc.gen.js';
import k_park_warte_dive from './park-warte-dive.gen.js';
import k_park_giesshalle from './park-giesshalle.gen.js';
import k_park_turbinenhalle from './park-turbinenhalle.gen.js';
import k_park_schornstein_lounge_og1 from './park-schornstein-lounge-og1.gen.js';
import k_park_warte_dive_og1 from './park-warte-dive-og1.gen.js';
import k_park_info_ha from './park-info-ha.gen.js';
import k_park_info_ha_og1 from './park-info-ha-og1.gen.js';
import k_park_eiskiosk from './park-eiskiosk.gen.js';
import k_park_rafting_station from './park-rafting-station.gen.js';
import k_park_kontorhaus from './park-kontorhaus.gen.js';
import k_park_schiffskammer from './park-schiffskammer.gen.js';
import k_park_hafenkneipe from './park-hafenkneipe.gen.js';
import k_park_markthalle from './park-markthalle.gen.js';
import k_park_kapitaenskajuete from './park-kapitaenskajuete.gen.js';
import k_park_kapitaenskajuete_og1 from './park-kapitaenskajuete-og1.gen.js';
import k_park_leuchtturm from './park-leuchtturm.gen.js';
import k_park_leuchtturm_gondel from './park-leuchtturm-gondel.gen.js';
import k_park_leuchtturm_og1 from './park-leuchtturm-og1.gen.js';
import k_park_schmugglergrotte from './park-schmugglergrotte.gen.js';
import k_park_hafenhotel from './park-hafenhotel.gen.js';
import k_park_hafenhotel_og1 from './park-hafenhotel-og1.gen.js';
import k_park_hafenhotel_og2 from './park-hafenhotel-og2.gen.js';
import k_park_hafenhotel_og3 from './park-hafenhotel-og3.gen.js';
import k_park_hafenhotel_og4 from './park-hafenhotel-og4.gen.js';
import k_park_hafenhotel_og5 from './park-hafenhotel-og5.gen.js';
import k_park_pyramide from './park-pyramide.gen.js';
import k_park_pyramide_ug from './park-pyramide-ug.gen.js';
import k_park_inka_station from './park-inka-station.gen.js';
import k_park_familien_station from './park-familien-station.gen.js';
import k_park_schweber_station from './park-schweber-station.gen.js';
import k_park_dschungelcamp from './park-dschungelcamp.gen.js';
import k_park_expeditionscafe from './park-expeditionscafe.gen.js';
import k_park_info_ds from './park-info-ds.gen.js';
import k_park_medizin_2 from './park-medizin-2.gen.js';
import k_park_arktisches_cafe from './park-arktisches-cafe.gen.js';
import k_park_arktisstation from './park-arktisstation.gen.js';
import k_park_polarimbiss from './park-polarimbiss.gen.js';
import k_park_info_po from './park-info-po.gen.js';
import k_park_forschungsstation from './park-forschungsstation.gen.js';
import k_park_forschungsstation_og1 from './park-forschungsstation-og1.gen.js';
import k_park_forschungsstation_og2 from './park-forschungsstation-og2.gen.js';
import k_park_polarhalle from './park-polarhalle.gen.js';
import k_park_forschungsstation_ug from './park-forschungsstation-ug.gen.js';
import k_park_polarhotel from './park-polarhotel.gen.js';
import k_park_polarhotel_og1 from './park-polarhotel-og1.gen.js';
import k_park_polarhotel_og2 from './park-polarhotel-og2.gen.js';
import k_park_polarhotel_og3 from './park-polarhotel-og3.gen.js';
import k_park_zentrale from './park-zentrale.gen.js';
import k_park_zentrale_og1 from './park-zentrale-og1.gen.js';
import k_park_zentrale_og2 from './park-zentrale-og2.gen.js';
import k_park_kantine from './park-kantine.gen.js';
import k_park_werkstatt from './park-werkstatt.gen.js';
import k_park_sanitaet from './park-sanitaet.gen.js';
import k_park_lager from './park-lager.gen.js';
import k_park_energie from './park-energie.gen.js';
import k_park_wc from './park-wc.gen.js';
import k_park_lounge from './park-lounge.gen.js';
import k_park_u_maschinenkammer from './park-u-maschinenkammer.gen.js';
import k_park_u_dschungelversteck from './park-u-dschungelversteck.gen.js';
import k_park_u_unterwasserkapsel from './park-u-unterwasserkapsel.gen.js';
import k_park_u_wasserfall from './park-u-wasserfall.gen.js';
import k_park_u_herz_der_pyramide from './park-u-herz-der-pyramide.gen.js';
import k_park_u_untergrundgrotte from './park-u-untergrundgrotte.gen.js';
import k_park_u_kanalgrotte from './park-u-kanalgrotte.gen.js';
import k_park_u_wurzelhoehle from './park-u-wurzelhoehle.gen.js';
import k_park_u_wasserfallgrotte from './park-u-wasserfallgrotte.gen.js';
import k_park_u_grabkammer from './park-u-grabkammer.gen.js';
import k_park_u_eishoehle from './park-u-eishoehle.gen.js';
import k_park_u_reserve_1 from './park-u-reserve-1.gen.js';
import k_park_u_reserve_2 from './park-u-reserve-2.gen.js';
export const KARTEN = {
  'stadt': k_stadt,
  'stadt-club': k_stadt_club,
  'stadt-kathedrale': k_stadt_kathedrale,
  'stadt-laden': k_stadt_laden,
  'stadt-lokal': k_stadt_lokal,
  'stadt-museum': k_stadt_museum,
  'stadt-yacht': k_stadt_yacht,
  'dach': k_dach,
  'hinterzimmer': k_hinterzimmer,
  'meer': k_meer,
  'tunnel': k_tunnel,
  'park': k_park,
  'park-gaenge': k_park_gaenge,
  'park-kassen': k_park_kassen,
  'park-medizin-1': k_park_medizin_1,
  'park-info-ma': k_park_info_ma,
  'park-premium-lounge': k_park_premium_lounge,
  'park-mechanikerladen': k_park_mechanikerladen,
  'park-schornstein-lounge': k_park_schornstein_lounge,
  'park-dampfkessel': k_park_dampfkessel,
  'park-kesselhaus': k_park_kesselhaus,
  'park-kesselhaus-og1': k_park_kesselhaus_og1,
  'park-warte-mlc': k_park_warte_mlc,
  'park-warte-dive': k_park_warte_dive,
  'park-giesshalle': k_park_giesshalle,
  'park-turbinenhalle': k_park_turbinenhalle,
  'park-schornstein-lounge-og1': k_park_schornstein_lounge_og1,
  'park-warte-dive-og1': k_park_warte_dive_og1,
  'park-info-ha': k_park_info_ha,
  'park-info-ha-og1': k_park_info_ha_og1,
  'park-eiskiosk': k_park_eiskiosk,
  'park-rafting-station': k_park_rafting_station,
  'park-kontorhaus': k_park_kontorhaus,
  'park-schiffskammer': k_park_schiffskammer,
  'park-hafenkneipe': k_park_hafenkneipe,
  'park-markthalle': k_park_markthalle,
  'park-kapitaenskajuete': k_park_kapitaenskajuete,
  'park-kapitaenskajuete-og1': k_park_kapitaenskajuete_og1,
  'park-leuchtturm': k_park_leuchtturm,
  'park-leuchtturm-gondel': k_park_leuchtturm_gondel,
  'park-leuchtturm-og1': k_park_leuchtturm_og1,
  'park-schmugglergrotte': k_park_schmugglergrotte,
  'park-hafenhotel': k_park_hafenhotel,
  'park-hafenhotel-og1': k_park_hafenhotel_og1,
  'park-hafenhotel-og2': k_park_hafenhotel_og2,
  'park-hafenhotel-og3': k_park_hafenhotel_og3,
  'park-hafenhotel-og4': k_park_hafenhotel_og4,
  'park-hafenhotel-og5': k_park_hafenhotel_og5,
  'park-pyramide': k_park_pyramide,
  'park-pyramide-ug': k_park_pyramide_ug,
  'park-inka-station': k_park_inka_station,
  'park-familien-station': k_park_familien_station,
  'park-schweber-station': k_park_schweber_station,
  'park-dschungelcamp': k_park_dschungelcamp,
  'park-expeditionscafe': k_park_expeditionscafe,
  'park-info-ds': k_park_info_ds,
  'park-medizin-2': k_park_medizin_2,
  'park-arktisches-cafe': k_park_arktisches_cafe,
  'park-arktisstation': k_park_arktisstation,
  'park-polarimbiss': k_park_polarimbiss,
  'park-info-po': k_park_info_po,
  'park-forschungsstation': k_park_forschungsstation,
  'park-forschungsstation-og1': k_park_forschungsstation_og1,
  'park-forschungsstation-og2': k_park_forschungsstation_og2,
  'park-polarhalle': k_park_polarhalle,
  'park-forschungsstation-ug': k_park_forschungsstation_ug,
  'park-polarhotel': k_park_polarhotel,
  'park-polarhotel-og1': k_park_polarhotel_og1,
  'park-polarhotel-og2': k_park_polarhotel_og2,
  'park-polarhotel-og3': k_park_polarhotel_og3,
  'park-zentrale': k_park_zentrale,
  'park-zentrale-og1': k_park_zentrale_og1,
  'park-zentrale-og2': k_park_zentrale_og2,
  'park-kantine': k_park_kantine,
  'park-werkstatt': k_park_werkstatt,
  'park-sanitaet': k_park_sanitaet,
  'park-lager': k_park_lager,
  'park-energie': k_park_energie,
  'park-wc': k_park_wc,
  'park-lounge': k_park_lounge,
  'park-u-maschinenkammer': k_park_u_maschinenkammer,
  'park-u-dschungelversteck': k_park_u_dschungelversteck,
  'park-u-unterwasserkapsel': k_park_u_unterwasserkapsel,
  'park-u-wasserfall': k_park_u_wasserfall,
  'park-u-herz-der-pyramide': k_park_u_herz_der_pyramide,
  'park-u-untergrundgrotte': k_park_u_untergrundgrotte,
  'park-u-kanalgrotte': k_park_u_kanalgrotte,
  'park-u-wurzelhoehle': k_park_u_wurzelhoehle,
  'park-u-wasserfallgrotte': k_park_u_wasserfallgrotte,
  'park-u-grabkammer': k_park_u_grabkammer,
  'park-u-eishoehle': k_park_u_eishoehle,
  'park-u-reserve-1': k_park_u_reserve_1,
  'park-u-reserve-2': k_park_u_reserve_2,
};
