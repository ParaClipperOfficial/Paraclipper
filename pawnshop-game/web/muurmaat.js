'use strict';
/** De vorm van alles wat aan de muur hangt: [draaiing, x, y, breed, hoog] in de tekening van 100 bij 100. Zwaarden hangen plat, gitaren rechtop; de lijst krijgt dezelfde vorm. */
const MUURMAAT = {
  gitaar: [-38, 29, -10, 42, 105], viool: [-31, 34, -1, 48, 98], schilderij: [0, 5, 14, 90, 73], affiche: [0, 19, 6, 62, 89], masker: [0, 16, 7, 68, 86], shirt: [0, 6, 12, 88, 78],
  egitaar: [-35, 31, -7, 42, 111], sabel: [-53, -2, 30, 111, 34], graffiti: [0, 8, 12, 85, 74], neon: [0, 7, 8, 86, 85], zwaard: [52, -9, 29, 122, 44], kaart: [0, 8, 16, 84, 69],
  kindertek: [0, 5, 10, 90, 81], stilleven: [0, 5, 10, 90, 81], portret: [0, 5, 10, 90, 81], zeestuk: [0, 5, 10, 90, 81], abstract: [0, 5, 10, 90, 81], zonnebloem: [0, 5, 10, 90, 81],
  nachtstuk: [0, 5, 10, 90, 81], meesterwerk: [0, 5, 10, 90, 81], jack: [0, 7, 12, 86, 75], propeller: [32, -3, 38, 105, 23], gitaar59: [-40, 25, -11, 52, 119], kruisboog: [0, 13, 6, 84, 83],
  musket: [39, -14, 28, 120, 37], contract: [0, 14, 4, 72, 93], ukelele: [-38, 30, -3, 41, 105], koekoek: [0, 6, 4, 88, 97], spoorklok: [0, 7, 0, 86, 97], beddenpan: [-40, 26, -14, 52, 108],
  opnummer: [0, 5, 10, 90, 81], hert: [0, 5, 10, 90, 81], hondportret: [0, 5, 10, 90, 81], molen: [0, 5, 10, 90, 81], bergmeer: [0, 5, 10, 90, 81], koeien: [0, 5, 10, 90, 81],
  zelfkat: [0, 5, 10, 90, 81], smeltklok: [0, 5, 10, 90, 81], ijspret: [0, 5, 10, 90, 81], lelies: [0, 5, 10, 90, 81], schutters: [0, 5, 10, 90, 81], mozaiek: [0, 5, 6, 90, 89],
  glasinlood: [0, 13, 2, 74, 95], banaan: [0, 5, 6, 90, 89], houtzwaard: [50, 3, 28, 114, 44], boemerang: [0, 5, 12, 92, 76], blaaspijp: [36, -3, 34, 115, 42], handboog: [0, 3, 0, 95, 101],
  harpoen: [51, -15, 42, 132, 27], strijdbijl: [62, -2, 11, 96, 64], ridderschild: [0, 8, 4, 84, 94], malien: [0, 4, 8, 92, 89], drietand: [54, -13, 21, 116, 53], katana: [45, -11, 36, 132, 30],
  maestroviool: [0, 3, 1, 93, 100], e_staf: [0, 20, 4, 77, 95], s_drietand: [72, 1, 14, 102, 72], st_tennis: [0, 20, 0, 60, 99], st_dart: [0, 3, 3, 94, 95], st_fiets: [0, 4, 6, 92, 89],
  st_honkknup: [45, 0, 39, 96, 22], fi_poster: [0, 11, 2, 78, 97], fi_zweep: [0, -2, 15, 91, 73], fi_vampier: [0, 4, 3, 92, 91], fi_schild: [0, 3, 3, 94, 95], fi_jurk: [0, 2, 6, 97, 86],
  fi_zwaard: [50, 1, 41, 107, 18], mo_sjaal: [0, 19, 5, 62, 94], mo_leer: [0, 2, 8, 97, 85], mo_kimono: [0, 1, 6, 98, 91], mo_showpak: [0, 2, 4, 96, 94], mo_tiarabruid: [0, 2, 0, 96, 97],
  mo_keizer: [0, 2, 8, 96, 92], ru_kaart: [0, 2, 12, 96, 76], x_cairo1: [0, 5, 4, 90, 92], x_istanbul2: [0, -5, 26, 110, 50], x_athene3: [0, -1, 8, 102, 86], x_mumbai2: [-26, 28, -7, 42, 105],
  x_sydney1: [0, 7, 7, 86, 86], x_sydney2: [52, -9, 36, 119, 28], x_rio2: [0, 0, -4, 101, 88], r_gladius: [50, -4, 34, 121, 32], r_mozaiek: [0, 3, 4, 94, 93], wo_zwaard: [52, -7, 22, 129, 56],
  wo_kaart: [0, 5, 6, 90, 88], n_microgoud: [0, 3, 4, 94, 93], n_luit: [-33, 25, -13, 52, 112], n_naaldwerk: [0, 3, 4, 94, 93], n_barometer: [0, 16, 4, 68, 95], n_macrame: [0, 9, 4, 82, 98],
  n_wandbord: [0, 2, 2, 96, 96], n_droomvanger: [0, 18, 2, 64, 99], n_houtmasker: [0, 5, 4, 90, 93], n_poezen: [0, 5, 10, 90, 81], n_clown: [0, 5, 10, 90, 81], n_vuurtoren: [0, 5, 10, 90, 81],
  n_boeket: [0, 5, 10, 90, 81], n_regenstad: [0, 5, 10, 90, 81], n_wijnproever: [0, 5, 10, 90, 81], n_trein: [0, 5, 10, 90, 81], n_balletles: [0, 5, 10, 90, 81], n_kubus: [0, 5, 10, 90, 81],
  n_stippen: [0, 5, 10, 90, 81], n_vuurwerk: [0, 5, 10, 90, 81], n_kus: [0, 5, 10, 90, 81], n_maarten: [0, 5, 10, 90, 81], n_golf: [0, 5, 10, 90, 81], n_schreeuw: [0, 5, 10, 90, 81],
  n_glimlach: [0, 5, 10, 90, 81], n_kookklok: [0, 3, 10, 92, 81], n_vlinderdasklok: [0, 3, 3, 94, 95], n_waterklok: [0, 2, 2, 96, 97], n_bijl: [68, 1, 12, 98, 48], n_ploertendoder: [58, 1, 22, 100, 56],
  n_goedendag: [0, 10, 9, 95, 90], n_wandelstok: [60, -5, 36, 121, 33], n_donderbus: [19, -2, 20, 108, 45], n_pijlengoud: [0, -4, 1, 106, 99], n_zeis: [55, -8, 23, 117, 54], n_jadezwaard: [55, -13, 28, 124, 44],
  n_koptelefoontje: [0, 4, 16, 93, 68], n_bokslegende: [0, 0, 18, 101, 64], n_gitaarbrand: [-32, 30, -17, 44, 115], n_grondwet: [0, 5, 2, 90, 97], vi_runen: [66, -7, 33, 117, 34], ju_quetzal: [0, -6, 2, 112, 90],
  n_rallyhandschoen: [0, 2, 24, 96, 55], n_roeiriem: [52, -13, 37, 137, 26], n_cupschaal: [0, 3, 3, 94, 95], n_boterham: [0, 1, 24, 98, 54], n_smeerolie: [0, 2, 8, 96, 88], n_supercape: [0, 8, 5, 84, 89],
  n_korset: [0, 16, 7, 68, 89], n_cocktail: [0, 18, 6, 64, 91], n_uniform: [0, 4, 6, 92, 92], n_kruidenrek: [0, 3, 6, 94, 89], n_kookboek: [0, 2, 5, 96, 77], n_stamboek: [0, 12, 4, 78, 92],
  n_atlaszee: [0, 12, 4, 78, 92], n_trexhart: [0, 5, 6, 91, 91], x_haven4: [0, 2, 3, 96, 93], x_parijs5: [0, 12, 2, 79, 97], x_newyork5: [0, 3, 5, 94, 97], x_athene6: [0, 10, 6, 80, 92],
  x_mumbai6: [0, 3, 16, 94, 68], x_sydney6: [0, 4, 4, 92, 93], x_rio5: [0, 4, 8, 92, 87], x_lasvegas4: [0, 5, 4, 90, 93], x_lasvegas6: [0, 10, 1, 86, 96], wo_spiegel: [0, 7, -6, 86, 107],
  gr_dolfijn: [0, 3, 4, 94, 93], gr_kaart: [0, 3, 14, 94, 73], gv_bijl: [63, -1, 40, 106, 53], gs_mantel: [0, 1, 22, 98, 64]
};
/** Hoeveel ruimte elk stuk op de showvloer in zijn eigen beeld vult: [links, boven, breed, hoog]. Samen met de echte centimeters (cmOf) geeft dat de juiste grootte naast een klant. */
const VLOERVORM = {
  skateboard: [6,44,88,39], step: [9,13,79,78], synth: [4,30,93,49], telescoop: [7,10,90,85], stoel: [24,8,59,83], stofzuiger: [5,10,91,84], kettingzaag: [1,16,97,74], detector: [3,8,93,83], arcade: [18,6,65,89],
  drumstel: [3,19,94,75], saxofoon: [18,5,80,86], kanon: [1,26,94,68], vertrekbord: [3,14,94,73], paraplu: [6,10,88,85], skis: [17,0,66,101], surf: [24,6,52,89], kinderwagen: [12,8,84,88], golf: [20,1,72,94],
  trouwjurk: [12,10,76,82], harnas: [6,-1,88,98], bbq: [10,4,80,93], poppenhuis: [8,4,83,88], designstoel: [12,7,77,90], kruiwagen: [3,29,94,66], ladder: [12,2,77,97], grasmaaier: [7,3,94,92], blaasbalg: [-2,26,101,55],
  draaibank: [5,29,89,65], flipperkast: [9,2,85,99], harp: [13,4,76,93], jukebox: [14,4,73,91], vleugel: [6,4,88,94], spinnewiel: [3,15,92,84], staandeklok: [26,2,47,94], secretaire: [2,6,96,94], mobiel: [-1,4,102,92],
  piekeraar: [15,7,67,90], koningszwaard: [10,-1,80,102], flamingo: [1,14,87,80], mascotte: [4,5,93,96], dinoschedel: [4,12,93,83], sarcofaag: [16,0,68,98], v_draak: [18,-1,80,99], sp_hobbel: [2,8,96,87], fi_stoel: [11,7,79,91],
  fi_lantaarn: [31,1,38,92], fi_hoverboard: [5,31,91,63], fi_haai: [4,10,92,83], mo_koffer: [4,13,92,80], dr_peper: [33,1,33,97], ru_satelliet: [0,12,87,88], ru_parachute: [3,4,94,94], ru_pak: [10,-1,80,100],
  ru_capsule: [8,10,85,87], ru_vlag: [3,2,93,98], fo_mammoet: [1,8,94,91], fo_zeemonster: [4,19,93,66], fo_skelet: [3,9,95,88], x_haven3: [1,1,90,98], x_parijs2: [9,0,82,99], x_tokio3: [10,1,80,96], x_cairo2: [26,3,66,94],
  x_newyork2: [9,2,81,93], x_newyork3: [2,10,90,88], x_lasvegas2: [12,3,87,91], e_wagen: [3,4,94,93], e_troon: [11,4,79,91], e_kist: [14,0,72,99], ju_scepter: [12,-2,82,105], wo_viool: [12,3,76,96], n_hangmat: [6,11,88,90],
  n_parasol: [4,1,93,101], n_popcorn: [13,5,74,95], n_bierfiets: [-2,24,104,62], n_teleurdraai: [2,-2,92,104], n_kermis: [11,0,78,97], n_superpc: [15,4,69,93], n_doedel: [12,-3,86,107], n_contrabas: [21,-1,58,98],
  n_hoorn: [-2,3,94,94], n_celesta: [10,-1,80,98], n_haardplaat: [9,4,81,93], n_bidet: [4,3,93,95], n_wieg: [4,13,92,83], n_tapijtkast: [7,2,87,97], n_automaton: [20,8,73,89], n_troon: [12,-2,77,101], n_etalagepop: [26,0,49,101],
  n_naakt: [19,3,61,97], n_paard: [18,-1,65,101], n_calen: [3,3,94,94], n_meettrap: [14,5,79,91], n_tafelzaag: [4,8,84,88], n_drukkerij: [1,12,97,83], n_stoompers: [8,6,95,91], n_heimachine: [16,-3,70,102],
  n_hooivork: [23,-1,54,105], n_piek: [27,-2,66,108], n_hellebaard: [22,-5,68,111], n_schietstoel: [21,4,76,94], n_zeppelin: [1,8,99,70], n_supersonisch: [-6,29,106,53], n_cello: [19,-1,61,105], n_auto1: [1,19,98,73],
  n_loopfiets: [8,9,97,79], n_poppenkast: [6,5,88,92], n_grijper: [14,4,73,93], n_schaakturk: [9,4,81,93], n_springschans: [16,-4,67,109], n_schermen: [18,1,72,94], n_polsstok: [27,-5,46,111], n_tourbeker: [30,1,38,98],
  n_schoteltje: [19,-2,79,103], n_dinopoot: [18,-6,74,106], n_reuzenvoet: [3,25,94,72], n_toverring: [-6,-2,112,99], n_marsman: [-5,21,102,66], n_piratenkist: [4,7,102,86], n_droomjurk: [8,4,85,94], n_wijnpers: [9,0,90,101],
  n_telescoop: [1,12,85,89], n_toiletruimte: [18,6,80,89], n_zonnepaneel: [-1,2,102,77], n_raketmotor: [7,2,87,98], n_maanwagen: [1,1,98,98], n_vleugel: [5,6,91,90], n_mammoetbaby: [4,6,94,91], x_haven5: [0,6,100,91],
  x_parijs6: [-1,12,103,85], x_newyork6: [23,-4,53,104], x_istanbul6: [8,0,91,98], x_cairo6: [8,7,85,93], x_lasvegas5: [1,2,97,96], wo_boot: [-2,24,104,65], wo_bliksem: [0,-4,104,108], wo_poort: [12,2,77,96], gv_slee: [0,22,101,61],
  gs_zwaard: [8,-6,87,105], gj_pijl: [1,-1,90,95], gj_kano: [0,8,101,71], gm_stoel: [-4,19,102,74], ge_boot: [-2,6,104,82], ge_waaier: [-6,-6,112,107], ge_troon: [8,2,85,96], gz_wachter: [12,-6,74,107], co_koffie: [9,12,81,85],
  co_vlieger: [4,-2,93,92], co_tiki: [16,-2,67,99], co_pauw: [8,2,85,95], co_giraf: [28,-3,55,104], co_motor: [1,6,92,91], co_schild: [21,-4,57,109], co_olifant: [3,14,88,77], co_voetbal: [-4,10,108,88], co_moai: [18,4,64,93],
  co_anker: [1,1,97,97], co_gong: [-1,6,102,94], co_taiko: [4,-1,93,98], co_leeuw: [0,-1,101,102], co_draak: [-1,1,101,95], co_rum: [10,5,80,91], co_boeddha: [5,-2,90,99], co_fris: [18,2,65,98], co_pomp: [23,-1,66,100],
  co_espresso: [1,3,97,92], co_cel: [19,6,61,95], co_scherm: [1,4,100,94], co_duik: [16,1,68,99], co_deur: [14,0,73,101], co_kroon: [8,-2,83,100], co_ijsbeer: [2,23,98,74], co_samoerai: [5,-5,89,101], co_lens: [16,6,67,93],
  co_troon: [6,0,88,99]
};
/** De schuine beelden voor de showvloer (render/pakschuin.py): [links, boven, breed, hoog] van het stuk, als deel van het beeld. */
const VLOERBEELD = {
  arcade: [.217,.133,.552,.785], bbq: [.158,.122,.680,.805], co_cel: [.230,.140,.520,.828], dinoschedel: [.145,.190,.728,.675], dr_peper: [.345,.102,.292,.795], drumstel: [.110,.255,.787,.632], e_wagen: [.168,.125,.695,.743], fi_lantaarn: [.328,.095,.338,.767],
  fi_stoel: [.180,.140,.632,.812], flipperkast: [.160,.102,.700,.882], fo_skelet: [.122,.163,.743,.780], fo_zeemonster: [.147,.253,.720,.562], golf: [.220,.100,.613,.830], grasmaaier: [.168,.125,.757,.775], harnas: [.122,.085,.735,.843], harp: [.215,.120,.605,.755],
  kinderwagen: [.168,.158,.713,.757], koningszwaard: [.223,.092,.570,.855], ladder: [.235,.107,.547,.810], mo_koffer: [.115,.182,.770,.748], paraplu: [.177,.175,.662,.688], piekeraar: [.230,.152,.522,.760], poppenhuis: [.145,.125,.703,.780], ru_capsule: [.160,.168,.682,.730],
  ru_pak: [.158,.092,.667,.843], sarcofaag: [.198,.092,.595,.830], skateboard: [.172,.422,.675,.375], spinnewiel: [.150,.212,.705,.743], staandeklok: [.270,.107,.435,.818], step: [.215,.198,.588,.667], stoel: [.263,.147,.510,.743], stofzuiger: [.175,.182,.672,.665],
  vertrekbord: [.158,.195,.710,.645], x_cairo2: [.297,.117,.535,.770], x_tokio3: [.190,.092,.620,.810]
};
