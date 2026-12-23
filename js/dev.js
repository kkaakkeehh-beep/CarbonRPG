// =============================================================
// dev.js — 開発者用：章を選んで始める
// タイトルのロゴを、2 秒以内に 5 回タップ（クリック）すると開く
//
// flags: その章のあいだに立つ物語のフラグ（自動の通しプレイで、章のクリア時に記録したもの）
//        第 N 章から始めるときは、第 1〜N−1 章のフラグを立てる
// lv / money: その章をクリアしたときのレベルと研究費（同じ通しプレイ。学部後半・正答率 75%）
// =============================================================
const DevStart = {
  flags: {
    1: ['started', 'elder', 'f_entry', 'sisters', 'duo', 'boss', 'clear'],
    2: ['ch2', 'c2_arrive', 'c2_met', 'c2_lens', 'c2_pier', 'c2_kidnap', 'c2_rescued', 'c2_clue2', 'c2_clue3', 'c2_chase', 'c2_reveal', 'c2_top', 'c2_boss', 'clear2'],
    3: ['ch3', 'c3_arrive', 'c3_gate', 'c3_king1', 'c3_radika1', 'c3_duel1', 'c3_emblem', 'c3_mid', 'c3_king2', 'c3_octa', 'c3_tempo', 'c3_lastpillar', 'c3_tower', 'c3_top', 'c3_boss', 'clear3'],
    4: ['ch4', 'c4_mount', 'c4_lake', 'c4_bull', 'c4_in', 'c4_door1', 'c4_door2', 'c4_door3', 'c4_c2talk', 'c4_door4', 'c4_mhall', 'c4_mh1', 'c4_mh2', 'c4_mh3',
      'c4_shadow', 'c4_wed', 'c4_guards', 'c4_racem', 'c4_shatter', 'c4_boss', 'clear4'],
    5: ['ch5', 'c5_gesui', 'c5_boeki', 'c5_ambush', 'c5_confess', 'c5_bunEki', 'c5t_amS', 'c5_d1', 'c5t_ibu', 'c5_d2', 'c5t_amR', 'c5_d3', 'c5_d5',
      'c5_tppo', 'c5_cation', 'c5_star', 'c5_starGone', 'c5_boss', 'clear5'],
    6: ['ch6', 'c6_elder', 'c6_tempo', 'c6_toko', 'c6_lane_in', 'c6_lane', 'c6_chika_in', 'c6_chika', 'c6_kuramae_in', 'c6_kuramae', 'c6_night', 'c6_kura', 'c6_peruo1', 'c6_slope', 'c6_boxes', 'c6_top', 'c6_boss', 'clear6'],
    7: ['ch7', 'c7_go', 'c7_hama', 'c7_white', 'c7_kuro', 'c7_yoru', 'c7_boat', 'c7_ice', 'c7_port', 'c7_in', 'c7_ask', 'c7_meet', 'c7_raftgo', 'c7_r1', 'c7_r2', 'c7_show', 'c7_quad', 'c7_box',
      'c7_melt', 'c7_decide', 'c7_ura', 'c7_l1', 'c7_l2', 'c7_l3', 'c7_zdoor', 'c7_oku', 'c7_mtalk', 'c7_magic', 'c7_oki', 'c7_r3', 'c7_saw', 'c7_sb', 'c7_k1', 'c7_k2', 'c7_k3', 'c7_k4', 'c7_k5',
      'c7_k6', 'c7_left', 'c7_deck', 'c7_asa', 'c7_lab', 'c7_cleave', 'c7_boss', 'clear7'],
    8: ['ch8', 'c8_cleave', 'c8_rouka', 'c8_out', 'c8_flat', 'c8_san', 'c8_yama', 'c8_neta', 'c8_yama2', 'c8_fuchi', 'c8_tabi', 'c8_t1', 'c8_t2', 'c8_shou', 'c8_nj', 'c8_mi',
      'c8_yado', 'c8_yoru', 'c8_ura', 'c8_urad', 'c8_dan', 'c8_lda', 'c8_naka', 'c8_gil', 'c8_kusa', 'c8_tobira', 'c8_saka', 'c8_nee', 'c8_nee2', 'c8_hai0', 'c8_tm', 'c8_hai',
      'c8_to', 'c8_kuruma', 'c8_niwa', 'c8_hen', 'c8_neru', 'c8_kara', 'c8_kane', 'c8_saka2', 'c8_calm', 'c8_ue', 'c8_win', 'c8_k0', 'c8_k1', 'c8_k2', 'c8_yon', 'c8_fg', 'c8_flo',
      'c8_wa', 'c8_bond', 'c8_dg', 'c8_boss', 'clear8'],
    9: ['ch9', 'c9_ko', 'c9_ageta', 'c9_go', 'c9_iri', 'c9_hakari', 'c9_tate', 'c9_nobo', 'c9_okuri', 'c9_kaze', 'c9_a1', 'c9_dia', 'c9_sen', 'c9_yu', 'c9_yak', 'c9_yoru', 'c9_roji', 'c9_shime', 'c9_kie', 'c9_te', 'c9_b1',
      'c9_b2', 'c9_ake', 'c9_itta', 'c9_tei', 'c9_lv', 'c9_atsu', 'c9_a2', 'c9_imi', 'c9_a3in', 'c9_a3', 'c9_happa', 'c9_karui', 'c9_sayo', 'c9_kabe', 'c9_deta', 'c9_flo', 'c9_kuru', 'c9_kaeri', 'c9_moto', 'c9_kura', 'c9_boss', 'clear9'],
    10: ['ch10', 'c10_kita', 'c10_sui', 'c10_pier', 'c10_tika', 'c10_jar', 'c10_otsu', 'c10_shoko', 'c10_yoru', 'c10_nige', 'c10_kai', 'c10_deru', 'c10_i1', 'c10_f1', 'c10_i2', 'c10_f2', 'c10_i3', 'c10_f3', 'c10_chaya', 'c10_i4', 'c10_f4',
      'c10_i5', 'c10_f5', 'c10_ue', 'c10_graf', 'c10_misaki', 'c10_note', 'c10_kane', 'c10_umi', 'c10_ko', 'c10_i6', 'c10_f6', 'c10_i7', 'c10_f7', 'c10_man', 'c10_katta', 'c10_uma', 'c10_yugata', 'c10_toto', 'c10_boss', 'clear10'],
  },
  lv: { 1: 3, 2: 5, 3: 7, 4: 10, 5: 11, 6: 12, 7: 13, 8: 14, 9: 15, 10: 16 },
  money: { 1: 430, 2: 1130, 3: 1960, 4: 3310, 5: 3660, 6: 4380, 7: 4900, 8: 5320, 9: 5800, 10: 6900 },
  // 最初の仲間選びで選べる 4 人（R/S は並びで決まる）
  party: ['oxy', 'azy', 'iodo', 'buto'],
  items: { coffee: 3, energy: 1, book: 1 },
};
