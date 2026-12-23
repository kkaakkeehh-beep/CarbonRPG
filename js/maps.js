// =============================================================
// maps.js — マップとイベント
//
// タイル: . 草 / g 草むら / , 道 / T 木 / ~ 水 / = 橋 / f 花 / m 霧 / M 濃い霧
//         r 岩 / # 壁 / _ 床 / B ベッド / S 棚 / F ドラフト / W 建物の壁 / R 屋根
//         h 小屋の壁 / E 小屋の入口 / D ドア
//         （第 2 章）o 石畳 / s 砂浜 / p 桟橋 / O 噴水 / K 屋台 / G 倉庫街の門 / w 倉庫の床 / X 木箱
//         L 灯台 / > 下り階段 / < 上り階段 / c じゅうたん / k 机 / d 土の床 / q 石の床 / | 手すり / Y 灯台の灯
//         （第 3 章）Z 城壁 / Q 城門 / I 塔 / l 荒れ地 / b 王都の石畳 / n ベンジル通りの石畳
//         J オルト・パラの門 / V メタの門 / N パラ区の門 / i 開いた門 / U 青い屋根 / P 王宮の壁 / A 王宮の屋根
//         t 玉座 / u 紫の光が当たる床 / y 紫外線ランプ / e 王都の屋台 / a 六角形の噴水
// イベント:
//   sprite があれば人や物として描く（関数なら f を受け取って sprite を返す）。on: 'bump'（ぶつかる・話しかける）/ 'step'（踏む）
//   when(f): 表示・発動の条件（f はフラグ）
//   scene: 台本の ID（関数なら f を受け取って ID を返す）/ warp / chest / text
// =============================================================
const Maps = (() => {
  // 章が進むと台詞が変わる住人：id に _2（森の霧が晴れたあと）/ _3（港の灯台のあと）/ _4（王国のあと）/ _5（神殿のあと）/ _6（廃液街のあと）を
  // つけた台本があれば、いまの章までのうち、いちばん新しいものを使う
  // 第 6 章のあいだは _7（村の異変の台詞）、第 6 章のあとは _8。_8 がなければ、異変の台詞（_7）は飛ばして _6 から探す
  const staged = (id, f) => {
    const st = f.clear6 ? 8 : f.ch6 ? 7 : f.c5_boss ? 6 : f.c4_boss ? 5 : f.c3_boss ? 4 : f.c2_boss ? 3 : f.boss ? 2 : 1;
    for (let s = st; s >= 2; s--) if (!(s === 7 && st === 8) && Story.SCENES[`${id}_${s}`]) return `${id}_${s}`;
    return id;
  };
  // 子どもたちは、ケトー卿の居場所をそれとなく教えてくれる
  const kidsScene = f => f.c2_boss ? staged('c2_kids2', f) : f.c2_reveal ? 'c2_kids2' : f.c2_chase ? 'c2_kids_home' : (f.c2_lens && !f.c2_pier) ? 'c2_kids_pier' : 'c2_kids';

  // 第 3 章：王国の 6 本の柱。話が進むと 1 本ずつ消え、戦いのあとで戻る
  const pillarsLit = f => f.c3_boss ? 6 : f.c3_lastpillar ? 1 : 6 - [f.c3_mid, f.c3_king2, f.c3_tempo].filter(Boolean).length;
  const pillar = n => f => n < pillarsLit(f) ? 'pillarOn' : 'pillarOff';
  const pillarText = n => f => f.c3_boss ? '柱に光が戻っている。表面には、塩素の小さな傷が残っている。'
    : n < pillarsLit(f) ? '王国を守る柱だ。π 電子の光が、柱のまわりを静かに巡っている。'
    : ['柱の光が消えている。', '表面に、塩素がびっしりと付加している……。'];
  // 家督争い：アニリン家に勝ったあとで負けても、メタ伯爵からやり直せる
  const familyScene = f => f.c3_emblem ? (f.c3_boss ? 'c3_family_end' : 'c3_family_after') : f.c3_duel1 ? 'c3_family2' : 'c3_family';

  // ---- いまの目的（HUD に出す文と、マップの上に印をつける場所 [map, x, y]） ----
  const G = (t, ...at) => ({ t, at, to: at });
  // 場所を台詞で言われていない目的：印は出さない。to は実際の場所（テストと自動プレイだけが使う）
  const V = (t, ...to) => ({ t, at: [], to });
  const INN = ['port', 19, 4];
  // 第 2 章は昼と夜で出来事が変わる。時間が合わないときは、宿の主人に印をつける
  const atNight = (f, t, ...at) => f.night ? G(t, ...at) : G(`${t}（宿で夜まで休む）`, INN);
  const atDay = (f, t, ...at) => f.night ? G(`${t}（宿で朝まで休む）`, INN) : G(t, ...at);
  // here: いまいるマップ。第 3 章のあいだに港や村へ戻ったときは、船で王国へ戻るよう案内する
  // 坂を離れて村へ戻ったときの、坂までの道
  const TO_SLOPE = [['town', 0, 12], ['nomichi', 0, 4], ['lane', 0, 3], ['kuramae', 8, 1], ['kura', 0, 4]];
  // 第 8 章のあいだの目的。カーボと〈脱離〉を、かわるがわる動かす
  const PLUGS = [3, 5, 11, 13];   // 風穴の列（向こう側のふち）
  function goal8(f, here) {
    if (!f.ch8) return G('研究所へ戻る（第 8 章が始まる）', ['town', 5, 11], ['lab', 5, 3]);
    if (f.c8_boss || f.clear8) return null;
    if (!f.c8_cleave) return G('封筒を持った仲間の、話を聞く', ['town', 5, 11], ['lab', 4, 5]);
    if (!f.c8_out) return G('廊下を、外へ', ['rouka', 12, 1]);
    if (!f.c8_san) return G('研究所のベッドで休む', ['lab', 9, 1]);
    if (!f.c8_fuchi) return G('グリニャの故郷の、谷へ向かう', ['touge', 19, 2]);
    if (!f.c8_tabi) return G('谷へ下りる', ['fuchi', 8, 0]);
    if (!f.c8_mi) return G('ひとりで、峠を越える', ['touge', ...(!f.c8_t1 ? [5, 2] : !f.c8_t2 ? [9, 3] : !f.c8_shou ? [14, 1] : [17, 2])]);
    if (!f.c8_yado) return G('ひとりで、谷へ下りる', ['touge', 19, 2]);
    if (!f.c8_ura) return G('食堂の、まんなかの席に座る', ['yado1', 6, 4]);
    if (!f.c8_urad) return G('6 人を、裏庭の出口まで連れ出す', ['hiroma', 13, 3]);
    if (!f.c8_naka) return here === 'machi' ? G('谷底の町の、通りの突きあたりへ', ['machi', 7, 0]) : G('段々畑を抜けて、谷底の町へ', ['dan', 7, 0], ['machi', 7, 0]);
    if (!f.c8_gil) return G('仲人所のあるじと話す', ['nakodo', 5, 3]);
    if (!f.c8_tobira) return G('6 人といっしょに、町へ出る重い戸を開ける', ['kusa', 14, 3]);
    if (!f.c8_hai0) return G('6 人といっしょに、ふちへの坂を上る', ['saka', 10, 0]);
    if (!f.c8_hai) return G('石垣の外の、白いかたまりを見に行く', ['muko', 8, 2]);
    if (!f.c8_kuruma) return G('通りの大きな戸の先にある、テメダの宿へ', ['machi', 0, 5], ['kusa', 10, 8]);
    if (!f.c8_niwa) return G('庭のすみの、ボーカのところへ', ['kusa', 12, 9]);
    if (!f.c8_kara) return G('階段を下りて、広間の前を通る', ['yado2', 7, 3], ['yado1', 4, 0]);
    if (!f.c8_ue) return G('向こう側のふちへ急ぐ', ['yado1', 14, 4], ['kusa', 14, 3], ['machi', 11, 0], ['saka', 10, 0]);
    if (!f.c8_win) return G('ブチリチの 6 人と、向きあう', ['muko', 8, 6]);
    if (!f.c8_yon) return G('石垣をまたいで、栓の石を風穴に戻す', ...PLUGS.map((x, i) => [x, i]).filter(([, i]) => !f['c8_k' + i]).map(([x]) => ['muko', x, 4]));
    if (!f.c8_flo) return G('フロギストンと話す', ['muko', 8, 4]);
    if (!f.c8_wa) return G('6 人のところへ行く', ['muko', 5, 7]);
    if (!f.c8_bond) return G('戻ってきた仲間と、話す', ['muko', 11, 7]);
    return G('研究所へ帰る', ['lab', 5, 3]);
  }
  // 第 9 章のあいだの目的
  function goal9(f, here) {
    const TO_MINE = [['town', 10, 0], ['town', 11, 0], ['forest', 14, 0], ['forest', 15, 0], ['mount', 12, 14]];
    // 広場から底へ下りる道
    const DOWN = [...TO_MINE, ['koguchi', 6, 0], ['yado9', 12, 3], ['tateana', 6, 0], ['kaze', 7, 0], ['garasu', 2, 0]];
    if (!f.ch9) return G('研究所へ戻る（第 9 章が始まる）', ['town', 5, 11], ['lab', 5, 3]);
    if (f.c9_boss || f.clear9) return null;
    if (!f.c9_go) return G('遊びに来た (R)-イブプロフェンと話す', ['town', 5, 11], ['lab', 4, 5]);
    if (!f.c9_iri) return G('村の北の山道から、山の下の坑道へ', ['lab', 5, 8], ...TO_MINE);
    if (!f.c9_hakari) return G('ロジの言うとおり、大きなはかりに乗る', ...TO_MINE, ['koguchi', 7, 3]);
    if (!f.c9_okuri) return G('坑道の中へ入る', ...TO_MINE, ['koguchi', 6, 0]);
    if (!f.c9_a1) return G(here === 'kaze' ? '灯を消さないように、ふたりとも「奥へ」着く' : '風の道を通って、下のガラスの部屋へ', ...TO_MINE, ['koguchi', 6, 0], ['tateana', 6, 0], ['kaze', 7, 1]);
    if (!f.c9_dia) return G('奥の、ガラスの部屋へ', ...TO_MINE, ['koguchi', 6, 0], ['tateana', 6, 0], ['kaze', 7, 0]);
    if (!f.c9_yu) return G('縦穴の広場へ戻る', ...TO_MINE, ['koguchi', 6, 0], ['garasu', 5, 6], ['kaze', 3, 6]);
    const YADO = [...TO_MINE, ['koguchi', 6, 0], ['garasu', 5, 6], ['kaze', 3, 6], ['tateana', 0, 4]];
    if (!f.c9_yak) return G('冷たい坑にいる、若い坑夫と話す', ...YADO, ['yado9', 2, 2]);
    if (!f.c9_yoru) return G('宿の寝床で休む', ...YADO, ['yado9', 7, 1]);
    if (!f.c9_roji) return G('縦穴の戸の前の、ロジと向きあう', ['tateana', 8, 3]);
    if (!f.c9_shime) return G('戸の輪の前で決定ボタンを押して、輪を回す', ['tateana', 8, 2]);
    if (!f.c9_b2) return G('座りこんだ人たちの手をつないで、縦穴の戸まで行く', ['kura1', 5, 1], ['kura2', 9, 1]);
    if (!f.c9_ake) return G('みんなで引いて、輪を反対へ回す（決定ボタン）', ['tateana', 8, 2]);
    if (!f.c9_lv) return G('ジアゾを追って、ガラスの部屋から坑道の底へ', ...DOWN);
    if (!f.c9_a2) return G(here === 'atsu' ? '灯を消さないように、ふたりとも「奥へ」着く' : 'ガラスの部屋の奥から、坑道の底へ', ...DOWN, ['atsu', 9, 1]);
    if (!f.c9_imi) return G('さらに奥へ進む', ...DOWN, ['atsu', 9, 0]);
    if (!f.c9_a3) return G(here === 'michi3' ? '灯を消さないように、ふたりとも「奥へ」着く' : 'いちばん底の、発破場へ', ...DOWN, ['atsu', 9, 0], ['imida', 6, 0], ['michi3', 9, 1]);
    if (!f.c9_happa) return G('いちばん底の、発破場へ', ...DOWN, ['atsu', 9, 0], ['imida', 6, 0], ['michi3', 9, 0]);
    if (!f.c9_sayo) return G('ジアゾと向きあう', ...DOWN, ['atsu', 9, 0], ['imida', 6, 0], ['michi3', 9, 0], f.c9_karui ? ['happa', 8, 4] : ['happa', 6, 6]);
    if (!f.c9_flo) return G('入口の外の、青い服の人と話す', ['tateana', 6, 6], ['koguchi', 10, 2]);
    if (!f.c9_kuru) return G('帰る前に、広場のクルチにあいさつする', ['koguchi', 6, 0], ['yado9', 12, 3], ['garasu', 5, 6], ['kaze', 3, 6], ['tateana', 9, 3]);
    if (!f.c9_kaeri) return G('坑道を出て、村へ帰る', ['tateana', 6, 6], ['koguchi', 5, 5]);
    return G('地下の油蔵の、蔵番に会いに行く', ['town', 0, 12], ['nomichi', 0, 4], ['lane', 0, 5], ['chika', 15, 1]);
  }
  // 第 10 章のあいだの目的
  function goal10(f, here) {
    const DOOR = ['port', 25, 20], PASS = [...[['todai', 6, 7], ['port', 31, 13], ['fumoto', 4, 0]], ...[0, 1, 2].map(i => up10(i)), ['chaya', 9, 0], up10(3), up10(4)];
    if (!f.ch10) return G('研究所へ戻る（第 10 章が始まる）', ['town', 5, 11], ['lab', 5, 3]);
    if (f.c10_boss || f.clear10) return null;
    if (!f.c10_sui) return G('桟橋の手前で、風船を配っている人と話す', ['port', 9, 13]);
    if (!f.c10_pier) return G('桟橋の先へ行く', ['port', 7, 17]);
    if (!f.c10_tika) return G('灯台の地下を借りる', DOOR, ['todai', 1, 6]);
    if (!f.c10_otsu) return G('大きな天びんで、瓶をくらべる', DOOR, ['todai', 1, 6], ['tika10', 5, 3]);
    if (!f.c10_yoru) return G('桟橋の先で、答えを伝える', ['tika10', 9, 1], ['todai', 6, 7], ['port', 7, 17]);
    if (!f.c10_kai) return G('灯台の階段の、ボーカと話す', ['port', 25, 20], ['todai', 10, 4]);
    if (!f.c10_deru) return G('グリニャに、行き方を聞く', ['todai', 7, 6]);
    for (let i = 0; i < 5; i++) if (!f[`c10_f${i + 1}`]) return G(MAPS[here] && MAPS[here].act && MAPS[here].act(f) === i ? GOAL10[i] : i > 2 ? '茶屋の先の、山道を進む' : /^(touge|fumoto)/.test(here) ? '黒い峠を、先へ進む' : '浜の東のはしから、黒い峠を越える', ...PASS);
    if (!f.c10_graf) return G('峠の上で、道をふさいでいる人と話す', ...PASS, ['ue10', 9, 3]);
    if (!f.c10_misaki) return G('峠を下りて、岬の先へ', ...PASS, ['ue10', 10, 3]);
    const CAPE = [...PASS, ['ue10', 10, 3]];
    if (!f.c10_note) return G('岩かげで手帳を見ている、ボーカと話す', ...CAPE, ['misaki10', 4, 2]);
    if (!f.c10_kane) return G('岩かげの、スイたちと話す', ...CAPE, ['misaki10', 2, 3]);
    const SHIP = [...CAPE, ['misaki10', 8, 2]];
    if (!f.c10_umi) return G('グリニャの船に乗る', ...SHIP);
    if (!f.c10_f6 || !f.c10_f7) { const i = f.c10_f6 ? 6 : 5; return G(MAPS[here] && MAPS[here].act && MAPS[here].act(f) === i ? GOAL10[i] : '燃える氷の海を、渡る', ...SHIP, ['koori', 5, 0], up10(5), up10(6)); }
    if (!f.c10_uma) return G(f.c10_katta ? 'フロギストンに、聞く' : '炎の真ん中の、フロギストンに会う', ...SHIP, ['koori', 5, 0], up10(5), up10(6), ['mannaka', 6, 2]);
    if (!f.c10_yugata) return G('氷のふちの、フロギストンと話す', ['koori', 5, 1]);
    if (!f.c10_toto) return G('かまどのそばの、トトと話す', ['port', 14, 12]);
    return G('研究所へ帰る', ['port', 0, 5]);
  }
  const GOAL10 = ['先まわりして、小屋の人を守る', '先まわりして、小屋の人を守る', '小屋を守りながら、かまどに火を届ける', '火をもらって、冷えたかまどへ運ぶ', '火をもらって、3 つのかまどへ運ぶ', 'うすい氷を割って、氷の子を守る', 'うすい氷を割って、氷の子を守る'];
  // 火の先まわりの面（fire.js）から、マップを作る。id と、次へ進む出口の場所
  const ID10 = ['touge1', 'touge2', 'touge3', 'saki1', 'saki2', 'umi1', 'umi2'];
  const up10 = i => [ID10[i], Fire.STAGES[i].up + Fire.OX, 1];
  // prev: 前の場所の、出てくる所 / next: 次の場所の、入った所（up10 の出口と、下の出口）
  function act10(i, name, prev, next, more = {}) {
    const L = Fire.STAGES[i], W = L.grid[0].length, sx = Fire.start(L)[0], fl = `c10_f${i + 1}`;
    const TALK = { H: L.ice ? '（氷の中で、小さな子が眠っている）' : '（小屋の人は、ぐっすり眠っている）', T: '旅の人「……ああ。あったかい」', K: 'かまどの火が、ぱちぱちと鳴っている。', k: 'かまどの火が、ぱちぱちと鳴っている。' };
    return {
      name, ch: 10, act: f => f.ch10 && !f[fl] ? i : null, actL: i, grid: Fire.grid(L),
      bgm: f => f.c10_boss ? 'forest' : f[fl] ? 'sora' : 'hashiru', sky: f => f.c10_boss ? null : 'aoyoru',
      ...more,
      events: [
        { x: sx, y: 10, on: 'step', warp: prev }, { x: up10(i)[1], y: 1, on: 'step', warp: next },
        ...L.grid.join('').split('').flatMap((v, k) => TALK[v] ? [{ x: k % W + Fire.OX, y: (k / W | 0) + Fire.OY, on: 'bump', text: TALK[v] }] : []),
        ...(more.events || []),
      ],
    };
  }
  // 面の入口（下）と、出口のすぐ下（上から戻ってきたとき）
  const low10 = i => ({ map: ID10[i], x: Fire.start(Fire.STAGES[i])[0], y: 9, dir: 'up' }), high10 = i => ({ map: ID10[i], x: up10(i)[1], y: 2, dir: 'down' });

  // 仕掛けの配置（valley.js）から、マップの形を作る。over: 'x,y' ごとの差しかえ、inn: この列までは建物の中
  const tiles8 = (L, T, over = {}, inn = -1) => L.grid.map((r, y) => [...r].map((c, x) => over[`${x},${y}`] || (x <= inn ? { '#': '板', '.': '間' }[c] : T[c])).join(''));

  // 坑道の仕掛け（mine.js）から、マップの形を作る。exits: 仕掛けが終わったあとに使う出入口
  const tiles9 = (L, exits = []) => L.grid.map((r, y) => [...r].map((c, x) => exits.some(([a, b]) => a === x && b === y) ? '洞' : c === '#' ? '掘' : '坑').join(''));
  // 縦穴の下：戸があいているあいだは、空の光が落ちる。閉まると、鉄の戸の影になる
  const shaft9 = (g, T, f) => {
    const shut = f.c9_shime && !f.c9_ake, x = 5 * T, y = 2 * T, w = 3 * T, h = 2 * T;
    g.save();
    if (shut) { g.fillStyle = 'rgba(12,12,22,.6)'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(150,160,175,.5)'; g.lineWidth = 3; g.strokeRect(x + 4, y + 4, w - 8, h - 8); g.beginPath(); g.moveTo(x + w / 2, y + 4); g.lineTo(x + w / 2, y + h - 4); g.stroke(); }
    else { const q = g.createRadialGradient(x + w / 2, y + h / 2, 6, x + w / 2, y + h / 2, w * 0.62); q.addColorStop(0, f.c9_yu && !f.c9_deta ? 'rgba(150,175,235,.75)' : 'rgba(225,244,255,.95)'); q.addColorStop(1, 'rgba(190,225,250,0)'); g.fillStyle = q; g.fillRect(x - T, y - T / 2, w + 2 * T, h + T); }
    g.restore();
  };
  // ジアゾの部屋の壁の線。5 本ずつの束が 65（325 本）。はじめて会うまでは最後の 1 本がなく、さいごに 1 本ふえる
  const tally9 = (g, T, f) => {
    g.save(); g.strokeStyle = '#22303f'; g.lineWidth = 1; g.beginPath();
    const n = 324 + (f.c9_sen ? 1 : 0) + (f.c9_kabe ? 1 : 0);
    for (let i = 0; i < n; i++) { const b = i / 5 | 0, k = i % 5, x = 3.1 * T + (b % 22) * 9.2, y = 4 + (b / 22 | 0) * 9; if (k < 4) { g.moveTo(x + k * 1.8, y); g.lineTo(x + k * 1.8, y + 6); } else { g.moveTo(x - 1, y + 5); g.lineTo(x + 6.6, y + 1); } }
    g.stroke(); g.restore();
  };

  function goalOf(f, here) {
    if (!f.started) return null;
    if (f.ch10 || f.clear9) return goal10(f, here);
    if (f.ch9 || f.clear8) return goal9(f, here);
    if (f.ch8 || f.clear7) return goal8(f, here);
    if (here && f.ch3 && !f.c3_boss && MAPS[here] && MAPS[here].ch !== 3) return G('グリニャの船で、王国へ戻る', ['port', 12, 15]);
    // 第 3 章のあと、王国に残っているときは、まず船で港へ戻る
    if (here && f.clear3 && !f.c4_boss && MAPS[here] && MAPS[here].ch === 3) return G('グリニャの船で、港へ戻る', ['shore', 12, 17]);
    // いまの章。前の章の記録が欠けていても（古いセーブなど）、先の章の記録を優先して、前の章の目的に戻らない
    const stage = (f.clear4 || f.ch5 || f.clear5 || f.ch6 || f.clear6 || f.ch7) ? 5 : (f.clear3 || f.ch4) ? 4 : (f.ch3 || f.c2_boss || f.clear2) ? 3 : (f.clear || f.ch2 || f.c2_arrive) ? 2 : 1;
    // 目的の文は、台詞で「どこへ行け」と言われた分だけ書く。言われていないときは場所を書かず、印もつけない
    // 第 1 章
    if (stage === 1 && !f.elder) return G('村の東の庵で、長老ベンゼンに会う', ['town', 16, 4]);
    if (stage === 1 && !f.f_entry) return G('村の北の、求核の森へ', ['town', 10, 0], ['town', 11, 0]);
    if (stage === 1 && !f.boss) {
      if (!f.sisters) return V('森の奥へ進む', ['forest', 5, 4], ['forest', 6, 4]);
      if (!f.duo) return V('霧の奥へ進む', ['forest', 14, 8], ['forest', 15, 8]);
      return V('森の奥で、幹部カチオーネを探す', ['forest', 14, 3]);
    }
    // 第 2 章
    if (stage <= 2 && !f.c2_boss) {
      if (!f.c2_arrive) return G('村の東の街道から、カルボニル港へ', ['town', 21, 5]);
      if (!f.c2_met) return V('港町を歩いて、話を聞く', ['port', 14, 7]);
      if (!f.c2_lens) return atNight(f, '夜の倉庫街を調べる', ['port', 23, 8]);
      if (!f.c2_pier) return atDay(f, '昼、白い船のことをケトー卿に知らせる', ['port', 6, 15]);
      if (!f.c2_kidnap) return atDay(f, '市場の騒ぎを見に行く', ['port', 6, 8]);
      if (!f.c2_rescued) return atNight(f, '夜、倉庫街の奥の階段から地下へ', ['port', 28, 10], ['cellar', 17, 11]);
      if (!f.c2_clue2) return atNight(f, '夜の双子に、話を聞く', ['port', 13, 7]);
      if (!f.c2_clue3) return atDay(f, '昼、灯台守に話を聞く', ['port', 23, 20]);
      if (!f.c2_chase) return atNight(f, '夜、灯台へ', ['port', 24, 21]);
      if (!f.c2_reveal) return atDay(f, '昼、ケトー卿の屋敷へ', ['port', 12, 3], ['mansion', 6, 3]);
      return atNight(f, '夜、灯台の頂上へ', ['port', 25, 20], ['top', 4, 2]);
    }
    // 第 3 章
    if (stage <= 3 && !f.ch3) return G('グリニャの船で、芳香族の王国へ', ['port', 12, 15]);
    if (stage <= 3 && !f.c3_boss) {
      if (!f.c3_gate) return G('北の坂の上の城門へ', ['shore', 14, 1], ['shore', 15, 1]);
      if (!f.c3_radika1) return G('南の城門区で、話を聞く', ['capital', 16, 21]);
      if (!f.c3_emblem) return V('城門区の人たちに、話を聞いて回る', ['capital', 25, 26]);
      if (!f.c3_mid) return { ...V('メタ区で、臭素の匂いのもとを探す', ['capital', 10, 8], ['capital', 5, 4], ['workshop', 5, 2]), at: [['capital', 10, 8]] };
      if (!f.c3_king2) return G('王宮で、ナフタ王に話を聞く', ['capital', 16, 12], ['palace', 6, 2]);
      if (!f.c3_tempo) return G('城の外の東、テンポの塔へ', ['capital', 16, 29], ['shore', 27, 5], ['tempo', 4, 3]);
      if (!f.c3_lastpillar) return G('王宮の北、パラ区の門へ', ['shore', 14, 1], ['capital', 16, 5]);
      return G('光の塔を登って、光を止める', ['capital', 16, 3], ['ltower', 1, 1], ['ltop', 4, 3]);
    }
    // 第 4 章
    if (stage < 4) return null;
    if (stage === 4 && !f.c4_boss) {
      if (!f.ch4) return G('研究所へ戻る', ['town', 5, 11], ['lab', 5, 3]);
      if (!f.c4_mount) return G('森の北の端から、山道へ', ['town', 10, 0], ['town', 11, 0], ['forest', 14, 0], ['forest', 15, 0]);
      if (!f.c4_lake) return G('山道を登る', ['mount', 10, 0], ['mount', 11, 0]);
      if (!f.c4_bull) return V('湖の岸の門番を探す', ['lake', 13, 21]);
      if (!f.c4_in) return V('神殿の入口を探す', ['lake', 12, 14]);
      for (const [n, y] of [[1, 22], [2, 16], [3, 10], [4, 4]]) if (!f['c4_door' + n]) return V('回転の扉を開けて、回廊の奥へ', ['lake', 12, 14], ['kairo', 6, y]);
      for (const [fl, [lx, ly], [rx, ry]] of [['c4_mh1', [1, 13], [13, 13]], ['c4_mh2', [1, 7], [8, 7]], ['c4_mh3', [1, 1], [11, 1]]]) if (!f[fl]) return V('鏡の広間を抜ける', ['kairo', 6, 0], ['mhall', rx, ry], ['mhall', lx, ly]);
      if (!f.c4_shadow) return V('ガラスの向こうの影と、向き合う', ['mhall', 7, 3]);
      if (!f.c4_wed) return V('開いた格子の先へ', ['mhall', 3, 0], ['chapel', 8, 9]);
      if (!f.c4_guards) return G('祭壇の奥の扉から、奥の院へ', ['chapel', 8, 0], ['oku', 7, 13]);
      return G('奥の院で、総帥アキラルと向き合う', ['oku', 7, 4]);
    }
    // 第 5 章
    if (stage < 5) return null;
    if (!f.c5_boss && !f.clear5 && !f.ch6 && !f.clear6 && !f.ch7) {
      if (!f.ch5) return G('研究所で、教授たちと話す', ['town', 5, 11], ['lab', 5, 3]);
      if (!f.c5_gesui) return G('ドラフトの奥の階段から、地下へ', ['lab', 2, 1]);
      if (!f.c5_ambush) return V('地下の街の奥へ進む', ['lab', 2, 1], ['gesui', 5, 8], ['boeki', 10, 13], ['bridge5', 7, 5]);
      if (!f.c5_d5) return V('分液区を抜ける', ['boeki', 19, 8], ['tank5', 6, 9]);
      if (!f.c5_tppo) return V('配管の通路を抜ける', ['aqL', 7, 14], ['haikan', 4, 9]);
      if (!f.c5_cation) return G('母液の広場へ', ['haikan', 5, 13], ['hiroba', 7, 9]);
      if (!f.c5_star) return V('さらに下へ', ['hiroba', 7, 11]);
      return G('反応槽で、ボーカを止める', ['hiroba', 7, 11], ['hoshi', 6, 10], ['hannou', 7, 7]);
    }
    // 第 6 章（第 5 章をクリアしたセーブは、研究所に入ると始まる）
    if (!f.ch6 && !f.clear6 && !f.ch7) return f.clear5 ? G('研究所へ戻る（第 6 章が始まる）', ['town', 5, 11], ['lab', 5, 3]) : null;
    if (!f.c6_boss && !f.clear6 && !f.ch7) {
      if (!f.c6_elder) return G('村の様子を見て回り、長老ベンゼンにも話を聞く', ['town', 16, 4]);
      if (!f.c6_tempo) return G('研究所へ戻って、教授に知らせる', ['town', 5, 11], ['lab', 5, 3]);
      if (!f.c6_toko) return G('村の南の薬草屋へ', ['town', 15, 11]);
      if (!f.c6_lane) return G('村の西の、油の小道で連鎖を止める', ['town', 0, 12], ['nomichi', 0, 4], ['lane', 8, 4]);
      if (!f.c6_chika) return G(here === 'chika' ? '地下の油蔵の、樽の重合を止める' : '小道の奥から、地下の油蔵へ', ['town', 0, 12], ['nomichi', 0, 4], ['lane', 0, 5], ['chika', 5, 2]);
      if (!f.c6_kuramae) return G('油倉の前庭の樽を止める', ['town', 0, 12], ['nomichi', 0, 4], ['lane', 0, 5], ['chika', 0, 3], ['kuramae', 8, 3]);
      if (!f.c6_night) return G('研究所のベッドで、夜まで休む', ['kuramae', 16, 2], ['nomichi', 15, 4], ['town', 5, 11], ['lab', 9, 1]);
      if (!f.c6_peruo1) return G('夜の油倉へ', ['town', 0, 12], ['nomichi', 0, 4], ['lane', 0, 3], ['kuramae', 8, 1], ['kura', 2, 4]);
      if (!f.c6_boxes) return G('白い札の木箱を、坂の下の氷室へ運ぶ', ...TO_SLOPE, ['slope', 4, 10], ['slope', 5, 10]);
      return G('風車小屋の上へ', ...TO_SLOPE, ['slope', 5, 0], ['slope', 6, 0], ['fusha', 4, 2]);
    }
    // 第 7 章（第 6 章をクリアしたセーブは、研究所に入ると始まる）
    if (!f.ch7) return f.clear6 ? G('研究所へ戻る（第 7 章が始まる）', ['town', 5, 11], ['lab', 5, 3]) : null;
    if (!f.c7_boss) {
      const W4 = ['minato', 20, 6];
      // 劇場の裏の扉が開いたあと、引き返しても道が分かるように
      const ON = [['tana', 7, 0], W4, ['watashi', 14, 8], ['gekijo', 15, 0], ['ura', 6, 0]];
      if (!f.c7_go) return G('カチオーネに声をかける', ['town', 5, 11], ['lab', 8, 6]);
      if (!f.c7_kuro) return G('カルボニル港の、西の外れの浜へ', ['lab', 5, 8], ['town', 21, 5], ['port', 0, 13], ['hama', 15, 2]);
      if (!f.c7_ice) return G('灯台守と、浜で夜を待つ', ['port', 0, 13], ['hama', 3, 3]);
      if (!f.c7_port) return G('氷の棚を越えて、その先の港へ', ['tana', 7, 0]);
      if (!f.c7_ask) return V('港の人たちに話を聞いて、セカンドを探す', ['tana', 7, 0], ['minato', 10, 2]);
      if (!f.c7_meet) return G('渡し場にいる、セカンドと話す', ['tana', 7, 0], W4, ['watashi', 8, 4]);
      if (!f.c7_raftgo) return G('もう一度、セカンドと話す', ['tana', 7, 0], W4, ['watashi', 8, 4]);
      if (!f.c7_show) return G('いかだで、水の上を劇場へ', ['tana', 7, 0], W4, ['watashi', 14, 3], ['ikada1', 14, 5], ['ikada2', 15, 5]);
      if (!f.c7_melt) return G('表の門から、劇場の外へ', ['gekijo', 0, 8]);
      if (!f.c7_decide) return G('渡し場で、セカンドと話す', ['gekijo', 0, 8], ['tana', 7, 0], W4, ['watashi', 8, 4]);
      if (!f.c7_zdoor) return G(here === 'ura' ? '泉の灯を弱らせずに、いちばん奥の扉まで運ぶ' : '劇場の裏から、沖の突堤へ', ['tana', 7, 0], W4, ['watashi', 14, 8], ['gekijo', 15, 0], ['ura', 6, 0]);
      if (!f.c7_magic) return G('奥の小さな舞台へ', ...ON, ['oku7', 5, 2]);
      if (!f.c7_r3) return G('沖の突堤へ', ...ON, ['oku7', 5, 0], ['ikada3', 14, 5]);
      if (!f.c7_sb) return G('突堤の先へ', ...ON, ['oku7', 5, 0], ['ikada3', 14, 5], ['tottei', 5, 2]);
      const ask = [['c7_k1', 4, 4], ['c7_k2', 7, 8], ['c7_k3', 14, 4], ['c7_k4', 16, 7]].filter(([k]) => !f[k]).map(([, x, y]) => ['minato', x, y]);
      if (ask.length) return G('港の人たちに、どうしたいかを聞く', ['watashi', 0, 5], ...ask);
      if (!f.c7_k5 || !f.c7_k6) return G('劇場の門の前へ', W4, ...[['c7_k5', 12, 9], ['c7_k6', 13, 8]].filter(([k]) => !f[k]).map(([, x, y]) => ['watashi', x, y]));
      if (!f.c7_deck) return G('銀の舟のそばの、アンチモンと話す', W4, ['watashi', 6, 0]);
      return G('目を開けた人と話す', ['kanpan', 5, 2]);
    }
    return null;
  }

  // ---- 第 6 章：連鎖を止める（油の小道・地下の油蔵・油倉の前庭） ----
  // 小瓶を 1 本渡すたびに、連鎖が「ひと息」広がる。歩いているあいだは広がらない
  // ひと息ごとに、赤い人（樽）の上下左右のとなりの相手へうつる。kind：W 弱い水素（次のひと息でうつる）、
  // M 少し強い水素（赤い相手にふれて 2 回目のひと息でうつる）、I うつらない（壁になる）、S はじまり（はじめから赤い）
  // air：空気がある相手には BHT、ない相手にはテンポの小瓶（TEMPO）だけが効く
  const BARREL = {
    W: { name: 'スチレンの樽', talk: ['スチレンの樽だ。ビニル基を持つモノマー。温まると、ひとりでに重合を始める。'] },
    S: { name: 'スチレンの樽', talk: ['スチレンの樽だ。中で、重合が始まっている。ふたのすき間から、熱気が上がる。'] },
    M: { name: 'メタクリル酸メチルの樽', talk: ['メタクリル酸メチルの樽だ。スチレンより、ひとりでには重合しにくい。温まるのに、少し時間がかかりそうだ。'] },
    I: { name: 'トルエンの樽', talk: ['トルエンの樽だ。重合はしない溶媒。熱が来ても、ここで止まる。'] },
  };
  const CHAIN = {
    vial: { b: 'BHT の小瓶', t: 'テンポの小瓶' },
    // answer：テンポが最後に教える渡し方（game.js の HINT と同じ）
    areas: {
      // 5-1 油の小道（人。空気あり）
      lane: {
        answer: [['8,3', 'b'], ['8,5', 'b']],
        map: 'lane', flag: 'c6_lane', after: 'c6_toko', bht: 2, tempo: 0, limit: 2, people: true, done: 'c6_lane_done',
        stand: { tempo: [16, 4], toko: [16, 6] },
        nodes: {
          '8,4': { kind: 'S', sprite: 'oilLamp', name: 'ランプ油売り',
            talk: ['あつい……。わしの水素は、2 つの二重結合のあいだにある。いちばん、取られやすいんじゃ……'] },
          '8,3': { kind: 'W', sprite: 'oilPainter', name: 'アマニ油の絵描き',
            talk: ['絵の具はね、空気で酸化して乾くの。だから、酸化は嫌いじゃない。……でも、わたしまで乾くのは嫌。', 'わたしの水素は、二重結合にはさまれてるの。それも、2 か所。となりの料理人さんとは、いつも肩がくっついちゃう。'] },
          '9,3': { kind: 'W', sprite: 'oilCook', name: 'ベニバナ油の料理人',
            talk: ['うちの油は、二重結合にはさまれた水素がたっぷりでね。揚げ物にはいいんだが。'] },
          '10,3': { kind: 'W', sprite: 'oilJoiner', name: 'クルミ油の家具職人',
            talk: ['クルミの油で、家具をみがくんだ。乾くと固い膜になる。……人がかたまるのは困るな。'] },
          '7,4': { kind: 'W', sprite: 'oilFisher', name: '干物屋のおじいさん',
            talk: ['わしの脂は、二重結合だらけじゃ。誰より、取られやすい。', 'じゃが、わしのまわりには、ランプ油売りのほかに誰もおらん。干物は、ひとりで干すもんじゃ。'] },
          '9,4': { kind: 'I', sprite: 'oilGas', name: 'メタンのガス灯守り',
            talk: ['ぼくの水素は、取られないよ。ここに立ってれば、壁のかわりになる。'] },
          '8,5': { kind: 'M', sprite: 'oilOlive', name: 'オリーブ油売り',
            talk: ['わたしの二重結合は、1 つだけ。となりの水素は、リノール酸さんほど取られやすくないわ。……ひと息くらいは、もつと思う。'] },
          '8,6': { kind: 'W', sprite: 'oilSun', name: 'ヒマワリ油の種屋',
            talk: ['オリーブさんの向こうに、ぼくらがいる。……オリーブさんが頼りだ。'] },
          '9,6': { kind: 'W', sprite: 'oilPerilla', name: 'エゴマ油の炒り屋',
            talk: ['ヒマワリさんと、背中あわせなの。わたしの油も、二重結合にはさまれた水素だらけ。'] },
        },
      },
      // 5-2 地下の油蔵（樽。空気なし）
      chika: {
        answer: [['4,2', 't'], ['7,2', 't'], ['3,3', 't']],
        map: 'chika', flag: 'c6_chika', after: 'c6_lane', bht: 0, tempo: 3, limit: 5, done: 'c6_chika_done',
        stand: { tempo: [12, 5], toko: [11, 5] },
        origin: [2, 2], rows: ['wwwswwmwimwww', 'wwwwwiwwwiwww'],
      },
      // 5-3 油倉の前庭（樽。大文字はふたの開いた樽＝空気あり、小文字はふたの閉じた樽＝空気なし）
      kuramae: {
        answer: [['9,3', 't'], ['6,4', 'b'], ['10,4', 't']],
        map: 'kuramae', flag: 'c6_kuramae', after: 'c6_chika', bht: 1, tempo: 2, limit: 6, done: 'c6_kuramae_done',
        stand: { tempo: [13, 6], toko: [14, 6] },
        origin: [2, 3], rows: ['WWWIWWSwwwwww', 'WWWWWWwMwiwww'],
      },
    },
  };
  // 樽の並びから、樽を作る
  for (const A of Object.values(CHAIN.areas)) {
    if (!A.rows) continue;
    A.nodes = {};
    A.rows.forEach((row, dy) => [...row].forEach((c, dx) => {
      const k = c.toUpperCase(), air = c === k, B = BARREL[k];
      A.nodes[(A.origin[0] + dx) + ',' + (A.origin[1] + dy)] = { kind: k, air, sprite: 'barrel' + k + (air ? 'Open' : 'Shut'), name: B.name,
        talk: [...B.talk, air ? '（ふたが開いている。中に空気が入っている）' : '（ふたが閉じている。中の空気は少ない）'], barrel: true };
    }));
  }
  for (const A of Object.values(CHAIN.areas)) for (const n of Object.values(A.nodes)) if (n.air === undefined) n.air = true;
  CHAIN.byMap = id => Object.keys(CHAIN.areas).find(k => CHAIN.areas[k].map === id);
  CHAIN.nb = (A, id) => { const [x, y] = id.split(',').map(Number); return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => (x + dx) + ',' + (y + dy)).filter(k => A.nodes[k]); };
  CHAIN.init = A => ({ red: Object.keys(A.nodes).filter(k => A.nodes[k].kind === 'S'), ex: [], prot: {}, b: A.bht, t: A.tempo });
  // うつる相手か（うつらない相手・赤い相手・小瓶を持っている相手は、もううつらない）
  CHAIN.open = (A, st, id) => A.nodes[id].kind !== 'I' && !st.red.includes(id) && !st.prot[id];
  const touchesRed = (A, st, id) => CHAIN.nb(A, id).some(k => st.red.includes(k));
  // ひと息：新しく赤くなった相手を返し、st を書きかえる
  CHAIN.breathe = (A, st) => {
    const caught = [], ex = [...st.ex];
    for (const id of Object.keys(A.nodes)) {
      if (!CHAIN.open(A, st, id) || !touchesRed(A, st, id)) continue;
      if (A.nodes[id].kind === 'M' && !st.ex.includes(id)) ex.push(id); else caught.push(id);
    }
    st.red = st.red.concat(caught); st.ex = ex.filter(id => !st.red.includes(id));
    return caught;
  };
  // 次のひと息でうつる相手（「!」を出す）
  CHAIN.threat = (A, st) => Object.keys(A.nodes).filter(id => CHAIN.open(A, st, id) && touchesRed(A, st, id) && (A.nodes[id].kind !== 'M' || st.ex.includes(id)));
  // まだ広がる先があるか
  CHAIN.live = (A, st) => Object.keys(A.nodes).some(id => CHAIN.open(A, st, id) && touchesRed(A, st, id));
  // 小瓶が合うか（空気のある相手には BHT、ない相手にはテンポの小瓶）
  CHAIN.fits = (A, id, v) => (v === 'b') === A.nodes[id].air;
  // 小瓶を渡して、ひと息。小瓶がなくなったら、止まるまで一気に進める。結果：'win' | 'lose' | null（続く）
  CHAIN.give = (A, st, id, v) => {
    st.prot[id] = v; st[v]--;
    const caught = [CHAIN.breathe(A, st)];
    if (st.red.length <= A.limit && CHAIN.live(A, st) && !st.b && !st.t) while (CHAIN.live(A, st) && st.red.length <= A.limit) caught.push(CHAIN.breathe(A, st));
    return { caught, result: st.red.length > A.limit ? 'lose' : !CHAIN.live(A, st) ? 'win' : null };
  };

  // ---- 第 6 章：風車小屋への坂（白い札の木箱を、坂の下の氷室へ） ----
  // B：過酸化ベンゾイル（ペルオのかけら）。日なたとランプのとなりで割れる。D：ジ-tert-ブチルペルオキシド。割れない
  // 朝日は東から差す。木と木箱の西どなりのマスは、影になる（岩は低くて、影を落とさない）
  const SLOPE = {
    crates: [{ x: 2, y: 2, k: 'B' }, { x: 5, y: 2, k: 'B' }, { x: 8, y: 2, k: 'B' }, { x: 5, y: 3, k: 'D' }],
    hot(m, x, y) { const ch = (xx, yy) => m.grid[yy] && m.grid[yy][xx]; return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => ch(x + dx, y + dy) === '灯'); },
    // 日の当たるマスか（crates：いまある木箱）
    sunny(m, crates, x, y) {
      if (!m.grid[y] || m.grid[y][x] !== '陽') return false;
      return !(m.grid[y][x + 1] === 'T' || crates.some(c => !c.done && c.x === x + 1 && c.y === y));
    },
    breaks(m, crates, c) { return c.k === 'B' && !c.done && (SLOPE.hot(m, c.x, c.y) || SLOPE.sunny(m, crates, c.x, c.y)); },
    // 割れる箱をみんな返す。割れた箱は坂の上へ戻って影も消えるので、その影にいた箱も続けて割れる
    broken(m, crates) {
      const out = [];
      for (let more = true; more;) { const rest = crates.filter(c => !out.includes(c)), hit = rest.filter(c => SLOPE.breaks(m, rest, c)); out.push(...hit); more = hit.length > 0; }
      return out;
    },
    init: () => SLOPE.crates.map(c => ({ ...c, done: false })),
  };

  // ---- 第 5 章：分液区（有機層と水層の 2 枚のマップ。pH で、酸と塩基の住人が層を移る） ----
  // 住人は、いま立っている場所のまま、上の層（有機層）と下の層（水層）を移る。移った先が壁や人なら、移らない
  const EXTRACT = {
    maps: { org: 'orgL', aq: 'aqL' },
    rooms: [{ id: 1, y0: 1, y1: 3, lock: 'c5_d1' }, { id: 2, y0: 5, y1: 8, lock: 'c5_d2' }, { id: 3, y0: 10, y1: 13, lock: 'c5_d3' }],
    residents: {
      amS: { name: 'フェニルエチルアミンの弟', sprite: 'peaS', type: 'amine', room: 1, at: [3, 2], talk: 'c5_res_amS' },
      ibu: { name: '(R)-イブプロフェン', sprite: 'ibuR', type: 'acid', room: 2, at: [10, 6], talk: 'c5_res_ibu' },
      // fixed：ついて歩かない（pH でだけ動く）
      cres: { name: 'クレゾールのおじさん', sprite: 'cresol', type: 'phenol', room: 2, at: [4, 8], fixed: true, talk: 'c5_res_cres',
        stay: 'わしは、のんびり屋でな。歩くのは好かん。……NaOH なら、ちと考えるがの' },
      amR: { name: 'フェニルエチルアミンの姉', sprite: 'peaR', type: 'amine', room: 3, at: [3, 11], talk: 'c5_res_amR' },
      mand: { name: 'マンデル酸の番人', sprite: 'mandel', type: 'acid', room: 3, at: [7, 11], fixed: true, talk: 'c5_res_mand',
        stay: 'わたしは、ここを動けない。この鍵穴の番をしているからな。……pH には逆らえんが' },
    },
    // 鍵穴の扉：鍵になる住人が、その層で扉の前（front）に立つと開く
    locks: [
      { flag: 'c5_d1', layer: 'aq', at: [7, 4], front: [7, 3], key: 'amS', scene: 'c5_d1_open' },
      { flag: 'c5_d2', layer: 'aq', at: [4, 9], front: [4, 8], key: 'ibu', scene: 'c5_d2_open' },
      { flag: 'c5_d3', layer: 'aq', at: [7, 12], front: [7, 11], key: 'amR', scene: 'c5_d3_open' },
    ],
    // ついてくる住人は、扉や出口の上までは来ない（部屋の外へは出ない）
    thresholds: [[7, 4, 'aq'], [4, 9, 'aq'], [7, 12, 'aq'], [7, 13, 'aq'], [7, 14, 'aq'], [7, 0, 'org']],
    PH: { neutral: '中性', acid: '酸性（HCl）', bicarb: '弱い塩基性（NaHCO₃）', base: '強い塩基性（NaOH）' },
    TYPE: { amine: 'アミン', acid: 'カルボン酸', phenol: 'フェノール類' },
    // その pH で、どちらの層に溶けるか
    layerFor(type, ph) {
      if (type === 'amine') return ph === 'acid' ? 'aq' : 'org';           // アンモニウム塩は水へ
      if (type === 'acid') return (ph === 'bicarb' || ph === 'base') ? 'aq' : 'org';   // カルボキシラートは水へ
      if (type === 'phenol') return ph === 'base' ? 'aq' : 'org';          // フェノキシドは NaOH でだけ
      return 'org';
    },
    roomAt(y) { const r = this.rooms.find(r => y >= r.y0 && y <= r.y1); return r ? r.id : 0; },
    init() {
      const st = { ph: { 1: 'neutral', 2: 'neutral', 3: 'neutral' }, res: {}, follow: null, pumps: 0 };
      for (const [id, r] of Object.entries(this.residents)) st.res[id] = { x: r.at[0], y: r.at[1], layer: this.layerFor(r.type, 'neutral') };
      return st;
    },
    resetRoom(st, room) {
      st.ph[room] = 'neutral';
      for (const [id, r] of Object.entries(this.residents)) if (r.room === room) st.res[id] = { x: r.at[0], y: r.at[1], layer: this.layerFor(r.type, 'neutral') };
      if (st.follow && this.residents[st.follow].room === room) st.follow = null;
    },
    // pH を変える。free(layer, x, y) はその場所に移れるか（壁でない・カーボがいない）。移った住人の ID を返す
    applyPh(st, room, ph, free) {
      st.ph[room] = ph;
      const want = {};
      for (const [id, r] of Object.entries(this.residents)) {
        if (r.room !== room) continue;
        const cur = st.res[id], to = this.layerFor(r.type, ph);
        if (to !== cur.layer) want[id] = to;
      }
      // 同時に動かす（同じ場所で層を入れ替えるのは、ぶつからない）
      const moved = [];
      for (const [id, to] of Object.entries(want)) {
        const cur = st.res[id];
        const blocked = !free(to, cur.x, cur.y) || Object.entries(st.res).some(([o, p]) => o !== id && p.x === cur.x && p.y === cur.y
          && (want[o] || p.layer) === to);
        if (!blocked) moved.push(id);
      }
      for (const id of moved) st.res[id].layer = want[id];
      return moved;
    },
  };

  // ---- 第 4 章：鏡の回廊の外観（タイルの上に、1 枚の絵として描く。湖への映り込みは game.js で重ねる） ----
  // 中心は x = 12.5 タイル。破風・丸い鏡の窓・金の帯・柱廊・大扉・左右の塔・月
  function paintTemple(g, T, f) {
    const P = n => n * T, cx = P(12.5);
    const marble = (y0, y1) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#fdfcf8'); gr.addColorStop(1, '#d6d0c0'); return gr; };
    g.save();
    // 月（神殿は左右対称、月だけが右に寄っている）
    g.save(); g.shadowColor = '#fff6d0'; g.shadowBlur = T * 0.9;
    g.fillStyle = '#fff4cf'; g.beginPath(); g.arc(P(20.6), P(0.95), T * 0.5, 0, Math.PI * 2); g.fill(); g.restore();
    g.fillStyle = '#efe1b0'; g.beginPath(); g.arc(P(20.75), P(0.85), T * 0.12, 0, Math.PI * 2); g.fill();
    // 左右の塔
    for (const tx of [2, 21]) {
      const x0 = P(tx) + T * 0.1, w = T * 1.8;
      g.fillStyle = marble(P(2.4), P(10)); g.fillRect(x0, P(2.4), w, P(10) - P(2.4));
      g.fillStyle = '#cdc6b4'; g.fillRect(x0 + w - T * 0.25, P(2.4), T * 0.25, P(10) - P(2.4));
      g.fillStyle = '#d4af37'; g.fillRect(x0 - T * 0.1, P(2.4), w + T * 0.2, T * 0.14); g.fillRect(x0 - T * 0.1, P(6), w + T * 0.2, T * 0.1);
      g.beginPath(); g.moveTo(x0 - T * 0.15, P(2.45)); g.lineTo(x0 + w / 2, P(0.55)); g.lineTo(x0 + w + T * 0.15, P(2.45)); g.closePath();
      g.fillStyle = '#e9e5d8'; g.fill(); g.strokeStyle = '#d4af37'; g.lineWidth = 2; g.stroke();
      g.save(); g.shadowColor = '#9fd0ff'; g.shadowBlur = T * 0.4; g.fillStyle = '#cfe8ff';
      g.beginPath(); g.arc(x0 + w / 2, P(0.5), T * 0.13, 0, Math.PI * 2); g.fill();
      for (const wy of [3.3, 4.6, 7.2]) { g.fillStyle = '#7fc4ff'; g.fillRect(x0 + w / 2 - T * 0.12, P(wy), T * 0.24, T * 0.6); }
      g.restore();
    }
    // 破風（三角形の屋根）
    const L = P(4.6), R = P(20.4), base = P(5.05), top = P(1.0);
    g.beginPath(); g.moveTo(L, base); g.lineTo(cx, top); g.lineTo(R, base); g.closePath();
    g.fillStyle = marble(top, base); g.fill(); g.strokeStyle = '#d4af37'; g.lineWidth = 3; g.stroke();
    const k = 0.78, iL = cx - (cx - L) * k, iR = cx + (R - cx) * k, iTop = base - (base - top) * k;
    g.beginPath(); g.moveTo(iL, base - T * 0.12); g.lineTo(cx, iTop); g.lineTo(iR, base - T * 0.12); g.closePath();
    g.fillStyle = '#ece8dc'; g.fill(); g.strokeStyle = '#c9b98f'; g.lineWidth = 1.5; g.stroke();
    // 破風の飾り：鏡に映したように左右に広がる金の線
    g.strokeStyle = '#d4af37'; g.lineWidth = 1.5;
    for (const sgn of [-1, 1]) for (let i = 1; i <= 3; i++) {
      g.beginPath(); g.moveTo(cx + sgn * T * (0.9 + i * 0.9), base - T * 0.25); g.quadraticCurveTo(cx + sgn * T * (0.6 + i * 0.6), P(3.4) - i * 2, cx + sgn * T * 1.0, P(3.45)); g.stroke();
    }
    // 丸い鏡の窓（バラ窓）
    const ry = P(3.45), rr = T * 0.95;
    const rg = g.createRadialGradient(cx - rr * 0.3, ry - rr * 0.3, rr * 0.1, cx, ry, rr);
    rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.5, '#b9d2f2'); rg.addColorStop(1, '#55709f');
    g.save(); g.shadowColor = '#bfe0ff'; g.shadowBlur = T * 0.6; g.fillStyle = rg; g.beginPath(); g.arc(cx, ry, rr, 0, Math.PI * 2); g.fill(); g.restore();
    g.strokeStyle = '#d4af37'; g.lineWidth = 3; g.beginPath(); g.arc(cx, ry, rr, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 1; g.strokeStyle = 'rgba(212,175,55,.8)';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * rr * 0.35, ry + Math.sin(a) * rr * 0.35); g.lineTo(cx + Math.cos(a) * rr, ry + Math.sin(a) * rr); g.stroke(); }
    g.beginPath(); g.arc(cx, ry, rr * 0.35, 0, Math.PI * 2); g.stroke();
    if (f.c4_boss) {    // 鏡が割れたあと
      g.strokeStyle = '#2a3150'; g.lineWidth = 1.5; g.beginPath();
      g.moveTo(cx - rr * 0.2, ry - rr); g.lineTo(cx + rr * 0.1, ry - rr * 0.1); g.lineTo(cx - rr * 0.4, ry + rr * 0.5);
      g.moveTo(cx + rr * 0.1, ry - rr * 0.1); g.lineTo(cx + rr * 0.8, ry + rr * 0.3); g.stroke();
    } else { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(cx - rr * 0.38, ry - rr * 0.4, rr * 0.18, rr * 0.08, -0.6, 0, Math.PI * 2); g.fill(); }
    // てっぺんと両端の飾り
    g.fillStyle = '#d4af37';
    for (const [ax, ay] of [[cx, top], [L, base], [R, base]]) { g.beginPath(); g.moveTo(ax, ay - T * 0.45); g.lineTo(ax + T * 0.18, ay); g.lineTo(ax - T * 0.18, ay); g.closePath(); g.fill(); }
    // 金の帯（鏡に映した三角形が並ぶ）
    const fg = g.createLinearGradient(0, P(5.05), 0, P(6));
    fg.addColorStop(0, '#f2d27a'); fg.addColorStop(1, '#a8841f');
    g.fillStyle = fg; g.fillRect(L, P(5.05), R - L, P(6) - P(5.05));
    g.fillStyle = '#7a5f14';
    for (let i = 0; i < 16; i++) {
      const x0 = L + (R - L) * i / 16, w = (R - L) / 16;
      g.beginPath(); g.moveTo(x0 + w * 0.15, P(5.25)); g.lineTo(x0 + w * 0.5, P(5.55)); g.lineTo(x0 + w * 0.15, P(5.85)); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x0 + w * 0.85, P(5.25)); g.lineTo(x0 + w * 0.5, P(5.55)); g.lineTo(x0 + w * 0.85, P(5.85)); g.closePath(); g.fill();
    }
    // 柱廊の奥の暗がりと、大扉
    const dg = g.createLinearGradient(0, P(6), 0, P(9));
    dg.addColorStop(0, '#0d0e22'); dg.addColorStop(1, '#2a2c52');
    g.fillStyle = dg; g.fillRect(P(5), P(6), P(15), P(3));
    const doorL = P(11.3), doorR = P(13.7), doorTop = P(6.7);
    g.save(); g.shadowColor = '#9fd0ff'; g.shadowBlur = T * 0.7;
    const sg = g.createLinearGradient(doorL, 0, doorR, 0);
    sg.addColorStop(0, '#9aa9c6'); sg.addColorStop(0.5, f.c4_boss ? '#7b86a0' : '#eef4ff'); sg.addColorStop(1, '#9aa9c6');
    g.fillStyle = sg; g.beginPath(); g.moveTo(doorL, P(9)); g.lineTo(doorL, doorTop + T * 0.4); g.quadraticCurveTo(cx, doorTop - T * 0.5, doorR, doorTop + T * 0.4); g.lineTo(doorR, P(9)); g.closePath(); g.fill();
    g.restore();
    g.strokeStyle = '#d4af37'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#7b86a0'; g.fillRect(cx - 1, doorTop, 2, P(9) - doorTop);
    g.fillStyle = '#d4af37'; g.beginPath(); g.arc(cx - T * 0.2, P(8.1), 2.5, 0, Math.PI * 2); g.arc(cx + T * 0.2, P(8.1), 2.5, 0, Math.PI * 2); g.fill();
    // 柱（縦溝・柱頭・柱礎）
    for (const colX of [5.15, 6.5, 8.5, 10.5, 14.5, 16.5, 18.5, 19.85]) {
      const xL = P(colX) - T * 0.31, w = T * 0.62;
      g.fillStyle = marble(P(6), P(9)); g.fillRect(xL, P(6.15), w, P(9) - P(6.15));
      g.fillStyle = '#cfc9b9'; g.fillRect(xL + w * 0.72, P(6.15), w * 0.28, P(9) - P(6.15));
      g.fillStyle = '#ffffff'; g.fillRect(xL + w * 0.08, P(6.15), w * 0.14, P(9) - P(6.15));
      g.fillStyle = '#ddd7c8'; for (let i = 1; i < 4; i++) g.fillRect(xL + w * i / 4, P(6.3), 1, P(8.8) - P(6.3));
      g.fillStyle = '#d4af37'; g.fillRect(xL - T * 0.1, P(6), w + T * 0.2, T * 0.18);
      g.fillStyle = '#b9b3a2'; g.fillRect(xL - T * 0.08, P(8.85), w + T * 0.16, T * 0.15);
    }
    // かがり火の光
    for (const bx of [4.5, 20.5]) {
      const gl = g.createRadialGradient(P(bx), P(10.3), 1, P(bx), P(10.3), T * 1.6);
      gl.addColorStop(0, 'rgba(127,212,255,.35)'); gl.addColorStop(1, 'rgba(127,212,255,0)');
      g.fillStyle = gl; g.fillRect(P(bx) - T * 1.6, P(10.3) - T * 1.6, T * 3.2, T * 3.2);
    }
    g.restore();
  }

  // ================= 第 7 章：空席のいかだ =================
  // s = { B: つながりの集合（'x,y|x,y'）, A: 空席の板, h: 空席の向き（0 上 / 1 右 / 2 下 / 3 左） }
  // R = { w, h: 板を置ける範囲, an: 岸の綱につないだ板, g: 向こう岸のとなり, l: 手前の岸の右はしの列, flag: 渡ったフラグ }
  // 板はマップ上で 1 マスおきに並び、あいだのマスに水素の子が座る。どの手も、逆に動かせば元に戻せる（テストで全部の状態を確かめている）
  const RAFT = (() => {
    const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const key = (x, y) => x + ',' + y, P = k => k.split(',').map(Number);
    const bond = (a, b) => a < b ? a + '|' + b : b + '|' + a;
    const nb = (s, c) => { const o = []; for (const e of s.B) { const [a, b] = e.split('|'); if (a === c) o.push(b); else if (b === c) o.push(a); } return o; };
    const planks = s => { const o = new Set(); for (const e of s.B) e.split('|').forEach(c => o.add(c)); return o; };
    const at = (c, i) => { const [x, y] = P(c); return key(x + D[i][0], y + D[i][1]); };
    // 板 n に立って、向き i の相手に話しかける。動けば { s: 新しい状態, kind }、動けなければ { no: 理由 }
    function talk(R, s, n, i) {
      const q = at(n, i), bonded = s.B.has(bond(n, q)), N = nb(s, n);
      if (n === s.A) return i === s.h ? { no: 'empty' } : { no: bonded && (q === R.an || nb(s, q).length > 1) ? 'path' : 'self' };
      if (bonded && (q === R.an || nb(s, q).length > 1)) return { no: 'path' };
      if (!nb(s, s.A).includes(n)) return { no: 'far', kind: bonded ? 'M' : 'H' };
      if (!bonded) return N.length >= 2 ? { s: { B: s.B, A: n, h: i }, kind: 'H' } : { no: 'end' };      // 水素が移る。端の板は、空席を持てない
      if (N.length - 1 < 2) return { no: 'thin' };
      const t = at(s.A, s.h), [tx, ty] = P(t);
      if (t !== q && (planks(s).has(t) || tx < 0 || ty < 0 || tx >= R.w || ty >= R.h)) return { no: 'narrow' };
      const B = new Set(s.B); B.delete(bond(n, q)); B.add(bond(s.A, t));                                  // メチルが、板ごと移る
      return { s: { B, A: n, h: i }, kind: 'M' };
    }
    const stable = s => nb(s, s.A).length === 3;                                                          // 第三級なら、揺れない
    const bridged = (R, s) => stable(s) && planks(s).has(R.g);
    const make = (...ch) => { const B = new Set(); for (const c of ch) for (let i = 1; i < c.length; i++) B.add(bond(c[i - 1], c[i])); return B; };
    // 板の場所 → マップのマス
    const pos = (R, c) => { const [a, b] = P(c); return [R.l + 2 + 2 * a, 3 + 2 * b]; };
    const right = R => R.l + 2 * R.w + 2;
    // そのマスを歩けるか。板の上なら plank
    function tile(R, s, x, y) {
      const l = R.l, r = right(R), ga = bridged(R, s);
      if (x <= l || x >= r) return {};
      if (x === l + 1) return y === pos(R, R.an)[1] ? { walk: true } : {};
      if (x === r - 1) return y === pos(R, R.g)[1] && ga ? { walk: true } : {};
      const a = (x - l - 2) / 2, b = (y - 3) / 2, pl = planks(s), int = Number.isInteger;
      const end = c => c !== R.an && !(ga && c === R.g) && nb(s, c).length === 1;
      if (int(a) && int(b)) { const c = key(a, b); return pl.has(c) && !end(c) ? { walk: true, plank: c } : {}; }
      if (int(a) === int(b)) return {};
      const u = int(a) ? [key(a, b - 0.5), key(a, b + 0.5)] : [key(a - 0.5, b), key(a + 0.5, b)];
      return s.B.has(bond(...u)) && !end(u[0]) && !end(u[1]) ? { walk: true } : {};
    }
    const pack = s => ({ B: [...s.B], A: s.A, h: s.h }), unpack = r => ({ B: new Set(r.B), A: r.A, h: r.h });
    return { D, nb, planks, at, bond, talk, stable, bridged, make, pos, right, tile, pack, unpack };
  })();
  const RAFTS = {
    ikada1: { w: 5, h: 3, l: 1, an: '0,1', g: '4,1', flag: 'c7_r1', over: 'c7_over1',
      start: () => ({ B: RAFT.make(['0,1', '1,1', '2,1', '3,1', '3,0', '4,0'], ['2,1', '2,2']), A: '3,0', h: 0 }) },
    // gone: 渡り終えたあとは、人の姿に戻っている（いかだはない）
    ikada2: { w: 6, h: 3, l: 1, an: '0,1', g: '5,1', flag: 'c7_r2', over: 'c7_over2', gone: true,
      start: () => ({ B: RAFT.make(['0,1', '1,1', '2,1', '3,1', '4,1', '4,2', '3,2'], ['2,1', '2,2']), A: '4,1', h: 0 }) },
    // 夜：はじめの形は、寝ている人の形。橋がかかって揺れが止まる形は、どれもはじめと別の骨格になる
    ikada3: { w: 6, h: 3, l: 0, an: '0,1', g: '5,1', flag: 'c7_r3', night: true,
      start: () => ({ B: RAFT.make(['0,1', '1,1', '2,1', '3,1', '4,1', '4,0', '5,0'], ['1,0', '1,1', '1,2'], ['4,1', '4,2', '5,2']), A: '3,1', h: 0 }) },
  };

  // ================= 第 7 章：プロトンの灯 =================
  // 灯の強さ 4（泉のまま）> 3（酢酸の水路を通った）> 2（エーテル）> 1（水）> 0（灯なし）。水路に入ると、その溶媒の強さまで下がる（水平化効果）
  // 扉は、札のある側（plate の向き）からしか開けられない。開いた扉は閉じない
  const LAMP = {
    map: 'ura', spring: [6, 10], guard: [7, 4], magic: [10, 11],
    lights: ['灯なし', '赤い灯', '黄色の灯', '緑の灯', '青白い灯'], col: ['#445', '#ff5a4a', '#ffd84a', '#57e08a', '#a9e4ff'],
    canal: { 水: [1, '水'], 醚: [2, 'エーテル'], 酢: [3, '酢酸'] },
    need: { a: 1, l: 2, e: 3, z: 4 }, name: { a: 'アミド', l: 'アルコール', e: 'エーテル', z: 'ベンゼン' },
    doors: { '5,2': ['l', 1], '2,4': ['e', 2], '12,4': ['e', 2], '5,6': ['a', 1], '7,8': ['a', 0], '6,0': ['z', 2] },
    init: () => ({ l: 0, open: {} }),
    // マス (x, y) に入ったあとの灯。取られたら steal
    enter(m, st, x, y) {
      const ch = m.grid[y][x], c = LAMP.canal[ch], was = st.l;
      if (c && st.l > c[0]) st.l = c[0];
      const near = Math.abs(x - LAMP.guard[0]) + Math.abs(y - LAMP.guard[1]) === 1;
      if (near && st.l) { st.l = 0; return 'steal'; }
      return st.l < was ? 'weak' : null;
    },
    // 扉 k を、向き dir（0 上 / 1 右 / 2 下 / 3 左）へ向いて調べる
    tryDoor(st, k, dir) {
      const [kind, plate] = LAMP.doors[k];
      if ((dir + 2) % 4 !== plate) return 'back';
      if (st.l < LAMP.need[kind]) return st.l ? 'weak' : 'dark';
      st.open[k] = 1; return 'open';
    },
  };

  const MAPS = {
    lab: {
      name: 'カルボニア中央研究所',
      grid: [
        '############',
        '#F(__SS__BB#',
        '#__________#',
        '#__________#',
        '#__________#',
        '#SS______FF#',
        '#__________#',
        '#__________#',
        '#####D######',
      ],
      // 第 5 章をクリアしたセーブは、研究所に入ると第 6 章が始まる。長老に会ったあとで戻ると、テンポが来ている
      onEnter: [{ flag: 'ch6', when: f => f.clear5, scene: 'c6_start' }, { flag: 'c6_tempo', when: f => f.c6_elder, scene: 'c6_tempo' }, { flag: 'ch7', when: f => f.clear6, scene: 'c7_start' }, { flag: 'ch8', when: f => f.clear7, scene: 'c8_start' }, { flag: 'ch9', when: f => f.clear8, scene: 'c9_start' }, { flag: 'ch10', when: f => f.clear9, scene: 'c10_start' }, { flag: 'c10_kita', when: f => f.ch10, scene: 'c10_asa' }],
      night6: true, sky: f => f.c7_lab && !f.c7_boss || f.c8_flat && !f.c8_san || f.c8_dg && !f.c8_boss || f.c9_kura && !f.c9_boss || f.c10_toto && !f.c10_boss ? 'night' : null,
      // ドラフトの奥の板を外すと、廃液街へ下りる階段がある（第 5 章から）
      passable: { '(': f => f.ch5 },
      openTile: { '(': '>' },
      inspect: {
        F: 'ドラフトのファンが、静かに回っている。',
        '(': 'ドラフトのファンが、静かに回っている。……奥の板が、少しだけ浮いている。',
        S: f => f.c6_boss ? ['試薬棚だ。いちばん見やすい段に、小さな瓶が 2 本、隣り合わせに並んでいる。', 'その隣に、透明で硬いかたまりが 1 つ。ラベルには、ボーカの字で今日の日付。']
          : f.c5_boss ? ['試薬棚だ。いちばん見やすい段に、小さな瓶が 2 本、隣り合わせに並んでいる。', 'ラベルには、アルファベットと、今日の日付。'] : '試薬棚だ。NaN₃、TsCl、PBr₃……見慣れた瓶が並んでいる。',
        B: { rest: true },
      },
      events: [
        { x: 5, y: 3, sprite: 'prof', on: 'bump', when: f => (!f.ch5 || f.c5_boss) && !(f.c10_pier && !f.c10_toto), scene: f => f.c10_boss ? 'lab_prof_c10end' : f.c9_boss ? 'lab_prof_c9end' : f.ch9 ? 'lab_prof_c9' : f.c8_boss ? 'lab_prof_c8end' : f.c8_flat ? 'lab_prof_c8' : f.c7_boss ? 'lab_prof_c7end' : f.ch7 ? 'lab_prof_c7' : f.c6_boss ? 'lab_prof_c6end' : f.c6_peruo1 ? 'lab_prof_c6c' : f.c6_tempo ? 'lab_prof_c6b' : f.ch6 ? 'lab_prof_c6' : f.c5_boss ? 'lab_prof_c5end' : f.clear4 ? 'c5_start' : f.c4_boss ? 'lab_prof_c4end' : f.ch4 ? 'lab_prof_c4' : f.clear3 ? 'c4_start' : f.c3_boss ? 'lab_prof_c3end' : f.ch3 ? 'lab_prof_c3' : f.c2_boss ? 'lab_prof_c2end' : f.clear ? 'lab_prof3' : f.elder ? 'lab_prof2' : 'lab_prof' },
        { x: 5, y: 8, on: 'step', warp: { map: 'town', x: 5, y: 12, dir: 'down' } },
        { x: 2, y: 1, on: 'step', when: f => f.ch5, warp: { map: 'gesui', x: 5, y: 1, dir: 'down' } },
        // 第 5 章：地下へ行っているあいだ、灯台守とグリニャが研究所で待っている
        { x: 8, y: 3, sprite: 'keeper', on: 'bump', when: f => (f.clear4 || f.ch5) && !f.c5_boss, scene: 'c5_lab_keeper' },
        { x: 9, y: 3, sprite: 'grignard', on: 'bump', when: f => (f.clear4 || f.ch5) && !f.c5_boss, scene: 'c5_lab_grignard' },
        { x: 8, y: 4, sprite: 'ketohNoMono', when: f => f.clear4 && !f.ch5 },
        { x: 9, y: 6, sprite: 'achiralOpen', when: f => f.clear4 && !f.ch5 },
        // 第 5 章のあと：窓辺のボーカ。ベッドのそばの封筒（続編への伏線）
        { x: 7, y: 6, sprite: 'boka', on: 'bump', when: f => f.c5_boss && !(f.c8_san && !f.c8_dg) && !(f.c9_go && !f.c9_kura) && !(f.ch10 && !f.c10_boss), scene: f => f.c10_boss ? 'c10_lab_boka_end' : f.c9_boss ? 'c9_lab_boka_end' : f.c8_boss ? 'c8_lab_boka_end' : f.c8_flat ? 'c8_lab_boka' : f.c7_boss ? 'c7_lab_boka_end' : f.ch7 ? 'c7_lab_boka' : f.c6_boss ? 'c6_lab_boka_end' : f.ch6 ? 'c6_lab_boka' : 'c5_lab_boka' },
        // 第 6 章：長老に会ったあとで戻ると、教授の机のそばにテンポがいる。章のあとも、研究所に残っている
        { x: 4, y: 3, sprite: 'tempo', on: 'bump', when: f => (f.c6_elder && !f.c6_tempo) || f.c6_boss && !(f.c10_yoru && !f.c10_boss), scene: 'c6_lab_tempo_end' },
        // 封筒は、第 7 章の終わりの夜に、なくなる
        { x: 10, y: 2, sprite: 'letter', on: 'bump', when: f => f.c5_boss && !f.c7_boss, scene: 'c5_epi_letter' },
        // 第 7 章：カチオーネと、使いの子
        { x: 8, y: 6, sprite: 'cation', on: 'bump', when: f => (f.ch7 && !f.c7_go) || (f.c7_lab && !f.c7_cleave), scene: 'c7_go' },
        { x: 5, y: 7, sprite: 'messenger', when: f => f.ch7 && !f.c7_go },
        // 第 8 章：封筒を持った〈脱離〉。平らになった夜は、外へ出ずに休む。三日後の朝、グリニャが来る
        { x: 4, y: 5, sprite: 'mate8', on: 'bump', when: f => f.ch8 && !f.c8_cleave, scene: 'c8_te' },
        { x: 8, y: 5, sprite: 'cation', when: f => f.c8_out && !f.c8_flat || f.c8_dg && !f.c8_boss },
        { x: 4, y: 6, sprite: 'grignard', when: f => f.c8_san && !f.c8_yama },
        { x: 5, y: 8, on: 'bump', when: f => f.ch8 && !f.c8_san, text: f => f.c8_flat ? '外は、もう暗い。……足もとも、ふらつく。今日は休もう。' : '（まだ、話を聞いていない）' },
        { x: 2, y: 1, on: 'bump', when: f => f.ch8 && !f.c8_san, text: '（いまは、下りる気になれない）' },
        // 第 10 章の終わりの夜：流しで瓶をふくボーカ
        { x: 6, y: 3, sprite: 'boka', when: f => f.c10_toto && !f.c10_boss },
        // 第 9 章：遊びに来た (R)-イブプロフェンと、窓から入ってきた黄色い子
        { x: 4, y: 5, sprite: 'ibuR', on: 'bump', when: f => f.ch9 && !f.c9_go, scene: 'c9_asa' },
        { x: 3, y: 5, sprite: 'dzkid', when: f => f.c9_ko && !f.c9_ageta },
        { x: 5, y: 8, on: 'bump', when: f => f.ch9 && !f.c9_go, text: '（まだ、話の途中だ）' },
        { x: 2, y: 1, on: 'bump', when: f => f.ch9 && !f.c9_go, text: '（まだ、話の途中だ）' },
      ],
    },

    town: {
      name: 'カルボニアの村',
      grid: [
        'TTTTTTTTTT,,TTTTTTTTTT',
        'T.........,,.........T',
        'T..ff.....,,...RRRR..T',
        'T..ff.....,,...hhhh..T',
        'T.........,,...hEhh..T',
        'T.........,,,,,,,,,,,,',
        'T..~~~....,,.........T',
        'T..~~~....,,...ggg...T',
        'T.........,,.........T',
        'T...RRRR..,,..RRR.RRRT',
        'T...WWWW..,,..hhh.hhhT',
        'T...WDWW..,,..hEh.hEhT',
        '藪...,,,,,,,,.........T',
        'T....................T',
        'TTTTTTTTTTTTTTTTTTTTTT',
      ],
      night6: true,
      // 西の藪は、第 6 章から油の小道への抜け道になる
      passable: { '藪': f => f.ch6 },
      openTile: { '藪': ',' },
      events: [
        { x: 16, y: 4, sprite: f => f.c3_lastpillar ? 'elderCl' : 'elder', on: 'bump', when: f => !f.ch3 || f.clear3, scene: f => f.c6_boss ? 'elder_c6end' : f.c6_elder ? 'c6_elder_after' : f.ch6 ? 'c6_elder' : f.c5_boss ? 'elder_c5end' : f.c4_boss ? 'elder_c4end' : f.c3_boss ? 'elder_c3' : f.boss ? 'elder_after2' : f.elder ? 'elder_after' : 'elder' },
        { x: 5, y: 11, on: 'step', warp: { map: 'lab', x: 5, y: 7, dir: 'up' } },
        { x: 10, y: 0, on: 'step', gate: true },
        { x: 11, y: 0, on: 'step', gate: true },
        { x: 13, y: 1, sprite: 'guard', on: 'bump', scene: f => f.boss ? staged('guard3', f) : f.elder ? 'guard2' : 'guard' },
        { x: 6, y: 6, sprite: 'water', on: 'bump', scene: f => staged('water', f) },
        { x: 8, y: 8, sprite: 'methane', on: 'bump', scene: f => staged('methane', f) },
        { x: 9, y: 8, sprite: 'glucose', on: 'bump', when: f => f.c5_boss, scene: f => f.c10_boss ? 'c10_glu_end' : 'c5_epi_glucose' },
        { x: 2, y: 11, sprite: 'shop', on: 'bump', shop: true },
        { x: 21, y: 5, on: 'step', eastGate: true },
        { x: 3, y: 11, sprite: 'sign', on: 'bump', text: '購買部　コーヒー・エナジードリンク・参考書あります' },
        // 第 6 章：薬草屋のトコ（小道へ出かけているあいだは、店にいない）と、菓子屋のおばあさん
        { x: 15, y: 11, sprite: 'toko', on: 'bump', when: f => f.ch6 && (!f.c6_toko || f.c6_boss) && !(f.c10_yoru && !f.c10_boss), scene: f => f.c6_boss ? 'c6_toko_end' : f.c6_tempo ? 'c6_toko' : 'c6_toko_early' },
        { x: 19, y: 11, sprite: 'candy', on: 'bump', when: f => f.ch6, scene: f => f.c6_boss ? 'c6_candy_end' : 'c6_candy' },
        { x: 0, y: 12, on: 'step', when: f => f.ch6, warp: { map: 'nomichi', x: 14, y: 4, dir: 'left' } },
      ],
    },

    forest: {
      name: '求核の森',
      encounters: { tiles: ['g'], when: f => f.f_entry && !f.boss, enemies: ['meso', 'meso', 'mesoTartaric', 'mesoCis'] },
      grid: [
        'TTTTTTTTTTTTTTxxTTTTTTTTTTTTTT',
        'TTTTTTTTTTTmmmmmmmmTTTTTTTTTTT',
        'TTTTTTTTTTmmmmmmmmmmTTTTTTTTTT',
        'T.....fffTmmmmmmmmmmT..ggggg.T',
        'T..ffffffTmmmmmmmmmmT..ggggg.T',
        'T..ffffffTTmmmmmmmmTT........T',
        'T...ffff..TTmmmmmmTT...ggg...T',
        'T.....,...TTTmmmmTTT...ggg...T',
        'T..ggg,....TTMMMMTT..........T',
        'T..ggg,,,,,,,,,,,,,,,,,,,....T',
        'T...........,TTTT..,..TTT....T',
        'TTT...ggg...,TTTT..,..TTT.r..T',
        'T~~~~~~~~~~~=~~~~~~=~~~~~~~~~T',
        'T.....,,,,,,,......,.........T',
        'T..gggg.....,..ggg.,....gggg.T',
        'T..gggg.....,..ggg.,....gggg.T',
        'T...........,,,,,,,,.........T',
        'TTTT....TTT....,.....TTTT....T',
        'T.......TTT....,.....TTTT....T',
        'T..ggg.........,.............T',
        'T..ggg.........,......ggg....T',
        'T..............,......ggg....T',
        'TTTTTTTTTTTTTT,,,TTTTTTTTTTTTT',
        'TTTTTTTTTTTTTT,,,TTTTTTTTTTTTT',
      ],
      onEnter: { flag: 'f_entry', scene: 'forest_entry' },
      // 濃い霧 M は、2 人組を倒すまで通れない
      passable: { M: f => f.duo, x: f => f.ch4 },
      openTile: { x: ',' },
      blockedText: { M: f => f.sisters ? '霧が濃くて進めない。' : '霧が濃くて進めない。西の花畑のほうから、すすり泣く声が聞こえる……' },
      events: [
        { x: 14, y: 23, on: 'step', warp: { map: 'town', x: 10, y: 1, dir: 'down' } },
        // 第 4 章：霧が晴れた先の、北の山道へ
        { x: 14, y: 0, on: 'step', when: f => f.ch4, warp: { map: 'mount', x: 10, y: 20, dir: 'up' } },
        { x: 15, y: 0, on: 'step', when: f => f.ch4, warp: { map: 'mount', x: 11, y: 20, dir: 'up' } },
        { x: 15, y: 23, on: 'step', warp: { map: 'town', x: 11, y: 1, dir: 'down' } },
        { x: 16, y: 23, on: 'step', warp: { map: 'town', x: 11, y: 1, dir: 'down' } },
        { x: 13, y: 18, sprite: 'sign', on: 'bump', text: '↑ 霧の奥　　← 花畑' },
        { x: 5, y: 4, sprite: 'carvoneR', on: 'bump', scene: f => f.c5_boss ? 'sisters_c5end' : f.c4_boss ? 'sisters_c4end' : (f.ch4 && !f.c4_boss) ? 'c4_sisters' : f.boss ? 'sisters_after2' : f.sisters ? 'sisters_after' : 'sisters' },
        { x: 6, y: 4, sprite: 'carvoneS', on: 'bump', scene: f => f.c5_boss ? 'sisters_c5end' : f.c4_boss ? 'sisters_c4end' : (f.ch4 && !f.c4_boss) ? 'c4_sisters' : f.boss ? 'sisters_after2' : f.sisters ? 'sisters_after' : 'sisters' },
        { x: 25, y: 9, sprite: 'victim', on: 'bump', scene: f => staged('victim', f) },
        { x: 5, y: 13, sprite: 'lumber', on: 'bump', scene: f => staged('lumber', f) },
        { x: 25, y: 5, sprite: 'chest', on: 'bump', chest: { item: 'coffee', flag: 'chest1' } },
        { x: 9, y: 15, sprite: 'chest', on: 'bump', chest: { item: 'book', flag: 'chest2' } },
        { x: 27, y: 18, sprite: 'chest', on: 'bump', chest: { item: 'coffee', flag: 'chest3' } },
        { x: 14, y: 8, sprite: 'meso', on: 'bump', when: f => f.sisters && !f.duo, scene: 'duo' },
        { x: 15, y: 8, sprite: 'meso', on: 'bump', when: f => f.sisters && !f.duo, scene: 'duo', mirror: true },
        { x: 14, y: 3, sprite: 'cation', on: 'bump', when: f => !f.boss, scene: 'boss' },
      ],
    },

    // ================= 第 2 章 =================
    port: {
      name: 'カルボニル港', ch: 2,
      grid: [
        'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
        'T.RRRRR..RRRRRRR..RRRRR........T',
        'T.WWWWW..WWWWWWW..WWWWW........T',
        'T.WWDWW..WWWDWWW..WWDWW........T',
        'Tooooooooooooooooooooo#########T',
        'oooooooooooooooooooooo#wwwwwww#T',
        'Tooooooooooooooooooooo#wXXwwwX#T',
        'ToKoKoKoKooooooooooooo#wwwwXww#T',
        'ToooooooooooooooooooooGwwwwwww#T',
        'TooooooooooooooOoooooo#wwwXXww#T',
        'Tooooooooooooooooooooo#wXwww>w#T',
        'Tooooooooooooooooooooo#wwXwwww#T',
        'Tooooooooooooooooooooo#########T',
        '藪ssssssssssssssssssssssssssssss林',
        '~~~~~~pp~~~~pp~~~~~~~~~~=~~~~~~~',
        '~~~~~~pp~~~~pp~~~~~~~~~~=~~~~~~~',
        '~~~~~~pp~~~~pp~~~~~~~~~~=~~~~~~~',
        '~~~~~~pp~~~~~~~~~~~~ssssssssss~~',
        '~~~~~~pp~~~~~~~~~~~~sssssLssss~~',
        '~~~~~~~~~~~~~~~~~~~~sssssLssss~~',
        '~~~~~~~~~~~~~~~~~~~~sssssDssss~~',
        '~~~~~~~~~~~~~~~~~~~~ssssssssss~~',
        '~~~~~~~~~~~~~~~~~~~~ssssssssss~~',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      ],
      onEnter: { flag: 'c2_arrive', scene: 'c2_arrive' },
      encounters: { tiles: ['w'], when: f => f.night && f.c2_lens, enemies: ['nightMeso', 'mesoAldol'] },
      // 倉庫街の門は夜だけ開く
      // 西の藪は、第 7 章で、港の外れの浜への抜け道になる
      passable: { G: f => f.night, '藪': f => f.ch7, '林': f => f.c10_deru },   // 東のはしの林は、第 10 章の夜から、黒い峠への道になる
      openTile: { '藪': 's', '林': '道' },
      blockedText: { G: () => '倉庫街の門は閉まっている。夜にならないと開かないようだ。' },
      events: [
        { x: 0, y: 5, on: 'step', warp: { map: 'town', x: 20, y: 5, dir: 'left' } },
        { x: 0, y: 13, on: 'step', when: f => f.ch7, warp: { map: 'hama', x: 15, y: 2, dir: 'left' } },
        // 建物
        { x: 20, y: 3, on: 'bump', scene: f => (f.c2_met || f.c2_boss) ? 'c2_inn' : 'c2_inn_first' },
        { x: 12, y: 3, on: 'step', when: f => !f.night, warp: { map: 'mansion', x: 6, y: 7, dir: 'up' } },
        { x: 12, y: 3, on: 'bump', when: f => f.night, text: '屋敷の門は、固く閉ざされている。' },
        { x: 4, y: 3, on: 'bump', scene: f => f.night ? 'c2_orph_night' : f.c2_boss ? staged('c2_director2', f) : f.c2_reveal ? 'c2_director2' : 'c2_director' },
        // 昼の人びと
        // 第 5 章のあと：昼の広場に、夜の顔のままのエノラス
        { x: 14, y: 7, sprite: 'thief', on: 'bump', when: f => f.c5_boss && !f.night, scene: 'c5_epi_enolas' },
        { x: 14, y: 7, sprite: f => f.c2_lens ? 'ketohNoMono' : 'ketoh', on: 'bump', when: f => !f.night && !f.c2_reveal && !f.c2_chase && !(f.c2_lens && !f.c2_pier), scene: f => f.c2_met ? 'c2_ketoh2' : 'c2_ketoh' },
        { x: 6, y: 15, sprite: 'ketohNoMono', on: 'bump', when: f => !f.night && f.c2_lens && !f.c2_pier, scene: 'c2_pier' },
        { x: 16, y: 10, sprite: 'kidA', on: 'bump', when: f => !f.night, scene: kidsScene },
        { x: 17, y: 10, sprite: 'kidB', on: 'bump', when: f => !f.night, scene: kidsScene },
        { x: 6, y: 4, sprite: 'director', on: 'bump', when: f => !f.night, scene: f => f.c2_boss ? staged('c2_director2', f) : f.c2_reveal ? 'c2_director2' : 'c2_director' },
        { x: 2, y: 8, sprite: 'menthone', on: 'bump', when: f => !f.night, scene: f => f.c2_boss ? staged('c2_menthone2', f) : f.c2_reveal ? 'c2_menthone2' : 'c2_menthone' },
        { x: 4, y: 8, sprite: 'methylBoss', on: 'bump', when: f => !f.night && !(f.c2_pier && !f.c2_kidnap), scene: f => f.c2_boss ? staged('c2_methyl2', f) : f.c2_reveal ? 'c2_methyl2' : 'c2_methyl' },
        { x: 6, y: 8, sprite: 'methylBoss', on: 'bump', when: f => !f.night && f.c2_pier && !f.c2_kidnap, scene: 'c2_kidnap' },
        { x: 6, y: 8, sprite: 'granny', on: 'bump', when: f => !f.night && (!f.c2_kidnap || f.c2_rescued), scene: f => f.c2_boss ? staged('c2_granny2', f) : f.c2_rescued ? 'c2_granny2' : 'c2_granny' },
        { x: 8, y: 8, sprite: 'twins', on: 'bump', when: f => !f.night, scene: f => staged('c2_twins_day', f) },
        // 第 3 章が始まったあとも、グリニャの船で港と王国の浜を行き来できる
        { x: 12, y: 15, sprite: 'grignard', on: 'bump', when: f => (!f.night || f.ch3) && !((f.clear4 || f.ch5) && !f.c5_boss) && !(f.c7_yoru && !f.c7_boss) && !(f.c8_san && !f.c8_boss), scene: f => f.ch3 ? 'c3_ferry' : f.c2_boss ? 'c3_board' : 'c2_grignard' },
        { x: 23, y: 20, sprite: 'keeper', on: 'bump', when: f => f.c5_boss && !f.ch7, scene: 'c5_epi_keeper' },
        { x: 23, y: 20, sprite: 'keeper', on: 'bump', when: f => !f.night && !f.c2_boss, scene: f => (f.c2_clue2 && !f.c2_clue3) ? 'c2_lecture' : 'c2_keeper' },
        { x: 19, y: 4, sprite: 'innkeeper', on: 'bump', scene: f => (f.c2_met || f.c2_boss) ? 'c2_inn' : 'c2_inn_first' },
        // 夜
        { x: 23, y: 8, on: 'step', when: f => f.night && !f.c2_lens, scene: 'c2_warehouse' },
        { x: 21, y: 9, sprite: 'guard', on: 'bump', when: f => f.night, scene: f => f.c2_lens ? 'c2_guard_night' : 'c2_guard_night0' },
        { x: 13, y: 7, sprite: 'twins', on: 'bump', when: f => f.night, scene: f => (f.c2_rescued && !f.c2_clue2) ? 'c2_twins_clue' : 'c2_twins_night' },
        { x: 28, y: 10, on: 'step', when: f => f.night && f.c2_kidnap && !f.c2_rescued, warp: { map: 'cellar', x: 2, y: 1, dir: 'right' } },
        { x: 24, y: 21, sprite: 'thief', on: 'bump', when: f => f.night && f.c2_clue3 && !f.c2_chase, scene: 'c2_chase' },
        // 灯台の扉（夜、正体が分かったあとだけ開く）
        { x: 25, y: 20, on: 'step', when: f => f.night && f.c2_reveal && !f.c2_boss, warp: { map: 'top', x: 4, y: 6, dir: 'up' } },
        { x: 25, y: 20, on: 'bump', when: f => !(f.night && f.c2_reveal && !f.c2_boss), text: '灯台の扉には、鍵がかかっている。' },
        // 白い船（夜だけ湾に停まる。正体が分かったあとは灯台の島のそばへ）
        { x: 8, y: 19, sprite: 'ship', when: f => f.night && f.c2_lens && !f.c2_reveal },
        { x: 15, y: 19, sprite: 'ship', when: f => f.night && f.c2_reveal && !f.c2_boss },
      ],
    },

    mansion: {
      name: 'ケトー卿の屋敷', ch: 2,
      grid: [
        '#############',
        '#SS_______SS#',
        '#___________#',
        '#____ccc____#',
        '#____ckc____#',
        '#____ccc____#',
        '#___________#',
        '#___________#',
        '######D######',
      ],
      inspect: {
        S: '本棚だ。『カルボニル化学』『港の歴史』……孤児院の帳簿もある。',
        k: f => f.c2_reveal ? '机の上に、子どもの絵が 1 枚。片眼鏡の紳士と、マントの怪盗が、手をつないで笑っている。' : 'きちんと片づいた机だ。孤児院への寄付の書類が置いてある。',
      },
      events: [
        { x: 6, y: 8, on: 'step', warp: { map: 'port', x: 12, y: 4, dir: 'down' } },
        { x: 6, y: 3, sprite: 'ketohNoMono', on: 'bump', when: f => !f.night && f.c2_chase && !f.c2_reveal, scene: 'c2_reveal' },
      ],
    },

    cellar: {
      name: '倉庫街の地下', ch: 2,
      grid: [
        '####################',
        '#<dddddXdddddddXddd#',
        '#dXXXddXddXXXddXdXd#',
        '#ddddXddddXddddddXd#',
        '#XXddXdXXdXdXXXXdXd#',
        '#ddddddXddddXddddXd#',
        '#dXXXXdXdXXXXdXXdXd#',
        '#dddddXddddddXddddd#',
        '#XXXdXXXdXXdXXXXdXX#',
        '#ddddddddXddddddddd#',
        '#dXXXXXddXdXXXXXXdd#',
        '#dddddddXXddddddddd#',
        '#ddXXXdddddddXddddd#',
        '####################',
      ],
      encounters: { tiles: ['d'], when: f => !f.c2_rescued, enemies: ['cellarMeso', 'mesoAldol'] },
      events: [
        { x: 1, y: 1, on: 'step', warp: { map: 'port', x: 28, y: 9, dir: 'down' } },
        { x: 12, y: 3, sprite: 'chest', on: 'bump', chest: { item: 'energy', flag: 'c2_chest1' } },
        { x: 17, y: 11, sprite: 'iodo', on: 'bump', when: f => !f.c2_rescued, scene: 'c2_iodo' },
        { x: 18, y: 11, sprite: 'granny', on: 'bump', when: f => f.c2_kidnap && !f.c2_rescued, scene: 'c2_iodo' },
      ],
    },

    top: {
      name: '灯台の頂上', ch: 2,
      grid: [
        '|||||||||',
        '|qqqqqqq|',
        '|qqqqqqq|',
        '|qqqqqqq|',
        '|qqqYqqq|',
        '|qqqqqqq|',
        '|qqqqqqq|',
        '|qqq<qqq|',
        '|||||||||',
      ],
      onEnter: { flag: 'c2_top', scene: 'c2_boss' },
      events: [
        { x: 4, y: 7, on: 'step', warp: { map: 'port', x: 25, y: 21, dir: 'down' } },
        { x: 4, y: 2, sprite: 'thief', on: 'bump', when: f => !f.c2_boss, scene: 'c2_boss' },
      ],
    },

    // ================= 第 3 章 =================
    shore: {
      name: '王国の浜', ch: 3, dim: true,
      grid: [
        'TTTZZZZZZZZZZZQQZZZZZZZZZZZTTT',
        'TTTZZZZZZZZZZZQQZZZZZZZZZZZTTT',
        'T.............,,..........IIIT',
        'T.ggg.........,,..........IIIT',
        'T.ggg.........,,..........IIIT',
        'T.............,,..........IDIT',
        'T..lRRRl......,,,,,,,,,,,,,,.T',
        'T..lhhhl......,,.....ggg.....T',
        'T..lhEhl......,,.....ggg.....T',
        'T..lllll,,,,,,,,.............T',
        'T..lllll......,,......gggg...T',
        'T.ggg.........,,......gggg...T',
        'T.ggg.........,,.............T',
        'T.............,,.............T',
        'TssssssssssssssssssssssssssssT',
        '~~~~~~~~~~~~pp~~~~~~~~~~~~~~~~',
        '~~~~~~~~~~~~pp~~~~~~~~~~~~~~~~',
        '~~~~~~~~~~~~pp~~~~~~~~~~~~~~~~',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      ],
      // 王宮で真相を聞いたあと、城の外へ出るとオクタが待っている（小屋で先に会っていれば何もない）
      onEnter: [{ flag: 'c3_octa', scene: 'c3_octa_gate', when: f => f.c3_king2 }],
      encounters: { tiles: ['g'], when: f => f.c3_king1 && !f.c3_boss, enemies: ['c3Meso', 'c3Radical'] },
      // テンポの塔の扉は、王の告白を聞くまで開かない
      passable: { D: f => f.c3_king2 },
      blockedText: { D: () => ['古い石の塔だ。扉は固く閉ざされている。', '上のほうから、かすかに茶の香りがする。'] },
      inspect: {
        E: '桶のような形をした、小さな家だ。',
        I: '古い石の塔だ。窓のひとつに、小さな灯りがともっている。',
        Z: '六角形の城壁だ。白い石が、すきまなく組まれている。',
      },
      events: [
        { x: 14, y: 1, on: 'step', when: f => !f.c3_gate, scene: 'c3_gate' },
        { x: 15, y: 1, on: 'step', when: f => !f.c3_gate, scene: 'c3_gate' },
        { x: 14, y: 1, on: 'step', when: f => f.c3_gate, warp: { map: 'capital', x: 16, y: 28, dir: 'up' } },
        { x: 15, y: 1, on: 'step', when: f => f.c3_gate, warp: { map: 'capital', x: 16, y: 28, dir: 'up' } },
        { x: 13, y: 2, sprite: 'bht', on: 'bump', scene: f => f.c3_boss ? 'c3_guard_end' : 'c3_guard' },
        { x: 16, y: 2, sprite: 'bht', on: 'bump', scene: f => f.c3_boss ? 'c3_guard_end' : 'c3_guard' },
        { x: 27, y: 5, on: 'step', warp: { map: 'tempo', x: 4, y: 6, dir: 'up' } },
        { x: 5, y: 9, sprite: 'octa', on: 'bump', scene: f => f.c3_boss ? 'c3_octa_end' : f.c3_octa ? 'c3_octa2' : 'c3_octa' },
        { x: 12, y: 17, sprite: 'grignard', on: 'bump', when: f => !((f.clear4 || f.ch5) && !f.c5_boss) && !(f.c7_yoru && !f.c7_boss) && !(f.c8_san && !f.c8_boss), scene: f => f.c3_boss ? 'c3_grignard_end' : 'c3_grignard' },
        { x: 14, y: 16, sprite: 'boat' },
        // 戦いのあと、テンポとラジカは塔の前にいる
        // 第 6 章からは、テンポは船でカルボニアへ来ている（研究所にいる）
        { x: 26, y: 7, sprite: 'tempo', on: 'bump', when: f => f.c3_boss && !f.c6_elder, scene: 'c3_tempo_end' },
        { x: 27, y: 7, sprite: 'radika3', on: 'bump', when: f => f.c3_boss, scene: 'c3_radika_end' },
      ],
    },

    capital: {
      name: '王都アロマ', ch: 3, dim: true,
      grid: [
        'ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ',
        'ZbbbbbbbbbZbbbbIIIbbbbZbbbbbbbbbZ',
        'ZbbUUUUUbbZbbbbIIIbbbbZbbUUUUUbbZ',
        'ZbbWWWWWbbZbbbbIDIbbbbZbbWWWWWbbZ',
        'ZbbWWDWWbbZbbbbbbbbbbbZbbWWWWWbbZ',
        'ZbbbbbbbbbZZZZZZNZZZZZZbbbbbbbbbZ',
        'ZbbbbbbbbbZbbbbbbbbbbbZbbbbbbbbbZ',
        'ZbbbbbbbbbZbbbbbbbbbbbZbbbbbbbbbZ',
        'ZbbbbbbbbbVbbAAAAAAAbbVbbbbbbbbbZ',
        'ZbbbbbbbbbZbbAAAAAAAbbZbbbbbbbbbZ',
        'ZbbbbbbbbbZbbPPPPPPPbbZbbbbbbbbbZ',
        'ZZZZZZZZZZZbbPPPPPPPbbZZZZZZZZZZZ',
        'ZnnnnnnnnnZbbPPPDPPPbbZbbbbbbbbbZ',
        'ZnUUUnUUUnZbbbbbbbbbbbZbbUUUUUbbZ',
        'ZnWWWnWWWnZbbT.bbb.TbbZbbWWWWWbbZ',
        'ZnnnnnnnnnZbb.fbbbf.bbZbbWWWWWbbZ',
        'ZnnnnnnnnnJbbf.bbb.fbbJbbbbbbbbbZ',
        'ZnUUUnnnnnZbb.fbbbf.bbZbbbbbbbbbZ',
        'ZnWWWnnnnnZbbT.bbb.TbbZbbbbbbbbbZ',
        'ZnnnnnnnnnZbbbbbbbbbbbZbbbbbbbbbZ',
        'ZnnnnnnnnnZbbbbbbbbbbbZbbbbbbbbbZ',
        'ZZZZZZZZZZZZZZbbbbbZZZZZZZZZZZZZZ',
        'ZbbUUUUUbbbbbbbbbbbbbbbbbUUUUUbbZ',
        'ZbbWWWWWbbeebbbbbbbbbeebbWWWWWbbZ',
        'ZbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbZ',
        'ZbbbbbbbbbbbbbbbabbbbbbbbbbbbbbbZ',
        'ZbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbZ',
        'ZbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbZ',
        'ZbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbZ',
        'ZZZZZZZZZZZZZZZQQQZZZZZZZZZZZZZZZ',
      ],
      // 配向性の門。城門区から見て、オルト区（2・6）とパラ区（4）はオルト・パラの紋章、メタ区（3・5）はメタの紋章で通れる
      passable: { J: f => f.c3_emblem, V: f => f.c3_emblem, N: f => f.c3_tempo },
      openTile: { J: 'i', V: 'i', N: 'i' },
      blockedText: {
        J: () => ['「オルト区の門」と書かれている。', '門番「オルト・パラの紋章を持たぬ者は、通すことができません」'],
        V: () => ['「メタ区の門」と書かれている。', '門番「メタの紋章を持たぬ者は、通すことができません」'],
        N: f => f.c3_king2 ? ['長老ベンゼン「光の塔へ行く前に、テンポに会え。城の外の、東の古い塔じゃ」']
          : ['「パラ区の門」と書かれている。固く閉ざされていて、王の許しがなければ開かないようだ。'],
      },
      encounters: { tiles: ['n'], when: f => f.c3_emblem && !f.c3_boss, enemies: ['c3Radical', 'c3Benzyl'] },
      inspect: {
        Z: '白い城壁だ。六角形の王都を、環のように囲んでいる。',
        I: '光の塔だ。てっぺんから、紫色の光が王国を照らしている。',
        P: '王宮の壁だ。金の縁どりが、六角形の模様を描いている。',
        a: '六角形の噴水だ。水が、環の上をぐるぐると巡っている。',
        e: '屋台だ。六角形の果物が並んでいる。',
      },
      events: [
        // 出入り口
        { x: 15, y: 29, on: 'step', warp: { map: 'shore', x: 14, y: 2, dir: 'down' } },
        { x: 16, y: 29, on: 'step', warp: { map: 'shore', x: 15, y: 2, dir: 'down' } },
        { x: 17, y: 29, on: 'step', warp: { map: 'shore', x: 15, y: 2, dir: 'down' } },
        { x: 16, y: 12, on: 'step', warp: { map: 'palace', x: 6, y: 7, dir: 'up' } },
        { x: 5, y: 4, on: 'step', warp: { map: 'workshop', x: 5, y: 6, dir: 'up' } },
        { x: 16, y: 3, on: 'step', when: f => f.c3_lastpillar && !f.c3_boss, warp: { map: 'ltower', x: 2, y: 11, dir: 'right' } },
        { x: 16, y: 3, on: 'step', when: f => f.c3_boss, text: '光の塔の扉は閉ざされている。もう、紫の光は差していない。' },
        // 6 本の柱（n は消える順の逆。0 番＝パラ区の柱が最後まで残る）
        { x: 13, y: 3, n: 0, sprite: pillar(0), on: 'bump', text: pillarText(0) },
        { x: 12, y: 26, n: 1, sprite: pillar(1), on: 'bump', text: pillarText(1) },
        { x: 30, y: 19, n: 2, sprite: pillar(2), on: 'bump', text: pillarText(2) },
        { x: 30, y: 9, n: 3, sprite: pillar(3), on: 'bump', text: pillarText(3) },
        { x: 2, y: 20, n: 4, sprite: pillar(4), on: 'bump', text: pillarText(4) },
        { x: 2, y: 9, n: 5, sprite: pillar(5), on: 'bump', text: pillarText(5) },
        // 城門区（1）
        { x: 14, y: 21, on: 'step', when: f => f.c3_king1 && !f.c3_radika1, scene: 'c3_radika1' },
        { x: 15, y: 21, on: 'step', when: f => f.c3_king1 && !f.c3_radika1, scene: 'c3_radika1' },
        { x: 16, y: 21, on: 'step', when: f => f.c3_king1 && !f.c3_radika1, scene: 'c3_radika1' },
        { x: 17, y: 21, on: 'step', when: f => f.c3_king1 && !f.c3_radika1, scene: 'c3_radika1' },
        { x: 18, y: 21, on: 'step', when: f => f.c3_king1 && !f.c3_radika1, scene: 'c3_radika1' },
        { x: 5, y: 24, sprite: 'innkeeper', on: 'bump', scene: 'c3_inn' },
        { x: 10, y: 24, sprite: 'pyridine', on: 'bump', scene: f => f.c3_boss ? 'c3_pyridine_end' : f.c3_pyr ? 'c3_pyridine2' : 'c3_pyridine' },
        { x: 22, y: 24, sprite: 'fruit', on: 'bump', scene: f => f.c3_boss ? 'c3_fruit_end' : f.c3_radika1 ? 'c3_fruit2' : 'c3_fruit' },
        { x: 8, y: 26, sprite: f => f.c3_aniboy ? 'aniBoyBr' : 'aniBoy', on: 'bump', scene: f => f.c3_aniboy ? 'c3_aniboy2' : 'c3_aniboy' },
        { x: 19, y: 26, sprite: 'sign', on: 'bump', text: ['「王都案内」　中央に王宮。まわりを 6 つの地区が環のように囲む。',
          '「城門区から見て、オルト区（2・6）とパラ区（4）へは、オルト・パラの紋章を持つ者のみ通行を許す」',
          '「メタ区（3・5）へは、メタの紋章を持つ者のみ通行を許す」'] },
        { x: 24, y: 26, sprite: 'aniHead', on: 'bump', scene: familyScene },
        { x: 25, y: 26, sprite: 'nitra', on: 'bump', scene: familyScene },
        { x: 26, y: 26, sprite: 'metaCount', on: 'bump', scene: familyScene },
        { x: 14, y: 28, sprite: 'bht', on: 'bump', scene: f => f.c3_boss ? 'c3_guard_end' : 'c3_guard' },
        { x: 18, y: 28, sprite: 'bht', on: 'bump', scene: f => f.c3_boss ? 'c3_guard_end' : 'c3_guard' },
        // オルト区（2）：ベンジル通り
        { x: 5, y: 16, sprite: 'ibu', on: 'bump', scene: f => f.c3_boss ? 'c3_ibu_end' : 'c3_ibu' },
        { x: 8, y: 19, sprite: 'victim', on: 'bump', scene: f => f.c3_boss ? 'c3_resident_end' : 'c3_resident' },
        { x: 4, y: 19, sprite: 'meso', on: 'bump', when: f => !f.c3_bmeso, scene: 'c3_bmeso' },
        { x: 8, y: 15, sprite: 'chest', on: 'bump', chest: { item: 'energy', flag: 'c3_chest1' } },
        // オルト区（6）：アニリン家
        { x: 24, y: 17, sprite: 'granny', on: 'bump', scene: 'c3_phenol' },
        { x: 31, y: 12, sprite: 'chest', on: 'bump', chest: { item: 'book', flag: 'c3_chest2' } },
        // メタ区（3）：臭素工房
        { x: 8, y: 6, sprite: 'prof', on: 'bump', scene: f => f.c3_mid ? 'c3_apprentice2' : 'c3_apprentice' },
        { x: 8, y: 1, sprite: 'chest', on: 'bump', chest: { item: 'coffee', flag: 'c3_chest3' } },
        // メタ区（5）：メタ伯爵邸
        { x: 27, y: 5, sprite: 'butler', on: 'bump', scene: 'c3_butler' },
        { x: 24, y: 8, sprite: 'student', on: 'bump', scene: 'c3_student' },
        { x: 31, y: 1, sprite: 'chest', on: 'bump', chest: { item: 'energy', flag: 'c3_chest4' } },
        // パラ区（4）：最後の柱
        { x: 16, y: 5, on: 'step', when: f => f.c3_tempo && !f.c3_lastpillar, scene: 'c3_lastpillar' },
        { x: 13, y: 4, sprite: 'elder', on: 'bump', when: f => f.c3_lastpillar && !f.c3_boss, scene: 'c3_hold' },
        { x: 14, y: 4, sprite: 'naphthaNoCrown', on: 'bump', when: f => f.c3_lastpillar && !f.c3_boss, scene: 'c3_hold_king' },
        { x: 12, y: 4, sprite: 'elderCl', on: 'bump', when: f => f.c3_boss && !f.clear3, scene: 'c3_elder_end' },
      ],
    },

    palace: {
      name: '王宮・玉座の間', ch: 3,
      grid: [
        '#############',
        '#S____t____S#',
        '#____ccc____#',
        '#_____c_____#',
        '#_____c_____#',
        '#_____c_____#',
        '#_____c_____#',
        '#_____c_____#',
        '######D######',
      ],
      inspect: {
        S: '本棚だ。『芳香族の系譜』『ヒュッケル則の書』……『追放者名簿』という古い帳面もある。',
        t: '鉄の玉座だ。2 つの六角形が並んだ紋章が彫られている。',
      },
      events: [
        { x: 6, y: 8, on: 'step', warp: { map: 'capital', x: 16, y: 13, dir: 'down' } },
        { x: 6, y: 2, sprite: f => f.c3_lastpillar ? 'naphthaNoCrown' : 'naphtha', on: 'bump', when: f => !f.c3_lastpillar || f.c3_boss,
          scene: f => f.c3_boss ? 'c3_king_end' : f.c3_king2 ? 'c3_king_after' : f.c3_mid ? 'c3_king2' : 'c3_king_idle' },
      ],
    },

    workshop: {
      name: '臭素工房', ch: 3,
      grid: [
        '###########',
        '#FF_SSS_FF#',
        '#_________#',
        '#___kkk___#',
        '#_________#',
        '#_________#',
        '#_________#',
        '#####D#####',
      ],
      inspect: {
        F: 'ドラフトの中で、赤茶色の液体が 1 滴ずつ、几帳面に滴下されている。',
        S: 'NBS、AIBN、過酸化ベンゾイル……ラジカル開始剤の瓶が、ラベルの向きまでそろえて並んでいる。',
        k: '作業台だ。滴下速度を記録した帳面が、びっしりと埋まっている。',
      },
      events: [
        { x: 5, y: 7, on: 'step', warp: { map: 'capital', x: 5, y: 5, dir: 'down' } },
        { x: 5, y: 2, sprite: 'bromosuc', on: 'bump', scene: f => f.c3_mid ? 'c3_bromo_after' : 'c3_bromo' },
      ],
    },

    tempo: {
      name: 'テンポの塔', ch: 3,
      grid: [
        '#########',
        '#qqqqqqq#',
        '#qqqkqqq#',
        '#qqqqqqq#',
        '#qqqqqqq#',
        '#qqqqqqq#',
        '#qqqqqqq#',
        '####D####',
      ],
      inspect: { k: '小さな卓だ。湯気の立つ茶碗が 2 つ置いてある。' },
      events: [
        { x: 4, y: 7, on: 'step', warp: { map: 'shore', x: 27, y: 6, dir: 'down' } },
        { x: 4, y: 3, sprite: 'tempo', on: 'bump', when: f => !f.c3_tempo, scene: 'c3_tempo' },
        { x: 2, y: 2, sprite: 'methylGuard', on: 'bump', text: '……（メチル基の護衛が、無言で立っている）' },
        { x: 6, y: 2, sprite: 'methylGuard', on: 'bump', text: '……（メチル基の護衛が、無言で立っている）' },
        { x: 2, y: 4, sprite: 'methylGuard', on: 'bump', text: '……（メチル基の護衛が、無言で立っている）' },
        { x: 6, y: 4, sprite: 'methylGuard', on: 'bump', text: f => f.c3_tempo ? '……（護衛は、主人の帰りを静かに待っている）' : '……（メチル基の護衛が、無言で立っている）' },
      ],
    },

    ltower: {
      name: '光の塔', ch: 3, bgm: 'tower',
      grid: [
        '###############',
        '#<qqquuuuuu#qq#',
        '###q#####u##qq#',
        '#qqq#uuu#u#uuq#',
        '#q###u#u#u#u###',
        '#quuuu#uuuuuuq#',
        '#####u#####u#u#',
        '#uuuuu#qqq#u#u#',
        '#u###u#q#q#u#u#',
        '#u#qqq#q#quuuu#',
        '#uuq####q######',
        '#>qqqqqqqqqqqq#',
        '###############',
      ],
      // 紫の光が当たる床（u）では、ラジカルが生まれやすい
      encounters: { tiles: ['u'], when: f => !f.c3_boss, enemies: ['c3Tower', 'c3Radical'] },
      onEnter: { flag: 'c3_tower', scene: 'c3_tower' },
      events: [
        { x: 1, y: 11, on: 'step', warp: { map: 'capital', x: 16, y: 4, dir: 'down' } },
        { x: 1, y: 1, on: 'step', warp: { map: 'ltop', x: 4, y: 6, dir: 'up' } },
        { x: 13, y: 1, sprite: 'chest', on: 'bump', chest: { item: 'energy', flag: 'c3_chest5' } },
        { x: 9, y: 7, sprite: 'chest', on: 'bump', chest: { item: 'coffee', flag: 'c3_chest6' } },
      ],
    },

    ltop: {
      name: '光の塔の頂上', ch: 3, bgm: 'tower',
      grid: [
        '|||||||||',
        '|qqqyqqq|',
        '|qqqqqqq|',
        '|qqqqqqq|',
        '|qqqqqqq|',
        '|qqqqqqq|',
        '|qqqqqqq|',
        '|qqq>qqq|',
        '|||||||||',
      ],
      onEnter: { flag: 'c3_top', scene: 'c3_boss' },
      inspect: { y: '巨大な紫外線ランプだ。' },
      events: [
        { x: 4, y: 7, on: 'step', warp: { map: 'ltower', x: 2, y: 1, dir: 'right' } },
        { x: 4, y: 3, sprite: 'radika', on: 'bump', when: f => !f.c3_boss, scene: 'c3_boss' },
      ],
    },
    // ================= 第 4 章 =================
    mount: {
      name: '北の山道', ch: 4, bgm: 'forest',
      grid: [
        'HHHHHHHHHH,,HHHHHHHHHH',
        'HHHTT....,,.....TTHHHH',
        'HHT..gg..,,..gg....THH',
        'HH...gg,,,,..gg.....HH',
        'HH....,,HHHH.......HHH',
        'HHH...,,HHHHH..ggg..HH',
        'HH.....,,,,,,,.ggg..HH',
        'HH..ggg....HH,,.....HH',
        'HHH.ggg....HH.,,,...HH',
        'HHHH.......HHH..,,..HH',
        'HHHHHH..rr...H..,,.HHH',
        'HHH....rr.....,,,..HHH',
        'HH..gg....,,,,,....THH',
        'HH..gg...,,HHH..gg..HH',
        'HHT.....,,HH隙HH.gg..HH',
        'HH.....,,..H隙H......HH',
        'HH..ggg,,.......ggg.HH',
        'HHH.ggg.,,......ggg.HH',
        'HHHT.....,,..T.....HHH',
        'HHHHT.....,,...THHHHHH',
        'HHHHHHT...,,..THHHHHHH',
        'HHHHHHHHHH,,HHHHHHHHHH',
      ],
      onEnter: { flag: 'c4_mount', scene: 'c4_mount' },
      encounters: { tiles: ['g'], when: f => f.ch4 && !f.c4_boss, enemies: ['c4Mountain', 'c4Mountain', 'c4Decalin'] },
      inspect: { H: '切り立った岩肌だ。上のほうが、鏡のように光っている。', 隙: '切り立った岩肌だ。……岩と岩のあいだから、ぬるい風が吹いてくる。', r: '大きな岩だ。' },
      // 岩のすきまは、第 9 章から通れる（坑道の入口へ）
      passable: { '隙': f => f.c9_go },
      openTile: { '隙': ',' },
      events: [
        { x: 12, y: 14, on: 'step', when: f => f.c9_go, warp: { map: 'koguchi', x: 5, y: 4, dir: 'up' } },
        { x: 13, y: 16, sprite: 'sign', on: 'bump', when: f => f.c9_go, text: '↑ 坑道の入口' },
        { x: 10, y: 21, on: 'step', warp: { map: 'forest', x: 14, y: 1, dir: 'down' } },
        { x: 11, y: 21, on: 'step', warp: { map: 'forest', x: 15, y: 1, dir: 'down' } },
        { x: 10, y: 0, on: 'step', warp: { map: 'lake', x: 12, y: 22, dir: 'up' } },
        { x: 11, y: 0, on: 'step', warp: { map: 'lake', x: 12, y: 22, dir: 'up' } },
        { x: 13, y: 19, sprite: 'sign', on: 'bump', text: '↑ 鏡の湖' },
        { x: 3, y: 2, sprite: 'chest', on: 'bump', chest: { item: 'energy', flag: 'c4_chest1' } },
      ],
    },

    lake: {
      name: '鏡の湖', ch: 4, bgm: 'mirror',
      grid: [
        '`````````````````````````',
        '`````````````````````````',
        '``CC`````````````````CC``',
        '``CC`````````````````CC``',
        'HHCC`````````````````CCHH',
        'HHCCHCCCCCCCCCCCCCCCHCCHH',
        'HHCCHC1"1"1"""1"1"1CHCCHH',
        'HHCCHC1"1"1"7"1"1"1CHCCHH',
        'HHCCHC1"1"1"7"1"1"1CHCCHH',
        'TTCC.888888888888888.CCTT',
        'T...+999999999999999+...T',
        'T99999999999999999999999T',
        'T..vvvvvvvvvzvvvvvvvvv..T',
        'T..vvvvvvvvvzvvvvvvvvv..T',
        'T..vvvvvvvvvzvvvvvvvvv..T',
        'T..vvvvvvvvvvvvvvvvvvv..T',
        'T..vvvvvvvvvvvvvvvvvvv..T',
        'T..vvvvvvvvvvvvvvvvvvv..T',
        'T..vvvvvvvvvvvvvvvvvvv..T',
        'T..vvvvvvvvvvvvvvvvvvv..T',
        'T..vvvvvvvvvvvvvvvvvvv..T',
        'T.......................T',
        'TTTTTTTTTTT,,,TTTTTTTTTTT',
        'TTTTTTTTTTT,,,TTTTTTTTTTT',
      ],
      onEnter: { flag: 'c4_lake', scene: 'c4_lake' },
      // 神殿の前の石段（水ぎわ）から、湖に映った逆さまの石段を下りて、映った扉へ入る。
      // 映った神殿は水ぎわから下へぶら下がっているので、入口は水ぎわのすぐ下（映った扉 = 22 − 扉の行）。
      // この水面は、門番に話を聞いてから歩ける。鏡が割れたあとは、もう映っていない
      passable: { z: f => f.c4_bull && !f.c4_boss },
      blockedText: {
        z: f => f.c4_boss ? '湖には、もう神殿は映っていない。さざ波が立っている。' : ['湖の水面だ。神殿が、逆さまにくっきりと映っている。', '……踏み出しても、大丈夫だろうか。'],
        v: f => f.c4_boss ? '湖に、さざ波が立っている。' : f.c4_bull ? ['湖の水面だ。逆さまの神殿の、柱のあたりが映っている。', '……足を乗せたら、沈みそうだ。'] : '湖の水面だ。波ひとつなく、神殿が逆さまに映っている。',
        7: f => f.c4_bull ? ['正面の大扉だ。……びくともしない。', '見上げると、扉の上の飾りが、夜空のほうを向いている。'] : ['正面の大扉だ。……びくともしない。'],
      },
      inspect: { '+': '青い炎のかがり火だ。近づいても、ちっとも熱くない。', C: '白い大理石の神殿だ。左右が寸分違わず対称に組まれている。' },
      reflect: { when: f => !f.c4_boss, x0: 3, x1: 21, y0: 12, y1: 20, axis: 11 },
      swap: { v: f => f.c4_boss ? 'j' : null, z: f => f.c4_boss ? 'j' : null },
      paintKey: f => (f.c4_boss ? 1 : 0),
      paint: (g, T, f) => paintTemple(g, T, f),
      events: [
        { x: 11, y: 23, on: 'step', warp: { map: 'mount', x: 10, y: 1, dir: 'down' } },
        { x: 12, y: 23, on: 'step', warp: { map: 'mount', x: 11, y: 1, dir: 'down' } },
        { x: 13, y: 23, on: 'step', warp: { map: 'mount', x: 11, y: 1, dir: 'down' } },
        { x: 13, y: 21, sprite: () => 'bull' + (Math.floor(Date.now() / 1500) % 3), on: 'bump', when: f => !f.c4_in || f.c4_boss, scene: f => f.c4_boss ? 'c4_bull_end' : f.c4_bull ? 'c4_bull_again' : 'c4_bull' },
        { x: 12, y: 14, on: 'step', when: f => f.c4_bull && !f.c4_in, scene: 'c4_enter' },
        { x: 12, y: 14, on: 'step', when: f => f.c4_in && !f.c4_boss, warp: { map: 'kairo', x: 6, y: 27, dir: 'up' } },
        { x: 9, y: 10, sprite: 'achiralOpen', on: 'bump', when: f => f.c4_boss && (!f.clear4 || f.c5_boss) && !(f.c10_yugata && !f.c10_boss), scene: f => f.c5_boss ? 'c5_epi_akiral' : 'c4_akiral_end' },
      ],
    },

    kairo: {
      name: '鏡の回廊', ch: 4, bgm: 'mirror',
      grid: [
        'CCCCCC9CCCCCC',
        'C19999999991C',
        'C19999999991C',
        'C19999999991C',
        'CCCCC999CCCCC',
        'C19999999991C',
        'C99999999999C',
        'C99999999999C',
        'C99999999999C',
        'C19999999991C',
        'CCCCC999CCCCC',
        'C19999999991C',
        'C19999999991C',
        'C19999999991C',
        'C19999999991C',
        'C19999999991C',
        'CCCCC999CCCCC',
        'C19999999991C',
        'C19999999991C',
        'C19999999991C',
        'C19999999991C',
        'C19999999991C',
        'CCCCC999CCCCC',
        'C19999999991C',
        'C19999999991C',
        'C19999999991C',
        'C19999999991C',
        'C19999999991C',
        'CCCCCC9CCCCCC',
      ],
      onEnter: { flag: 'c4_kairo', scene: 'c4_kairo' },
      encounters: { tiles: ['9'], when: f => !f.c4_boss, enemies: ['c4Temple', 'c4Decalin'] },
      inspect: { C: '白い壁だ。左右の壁の模様が、鏡に映したようにそろっている。', 1: '柱だ。反対側にも、まったく同じ柱が立っている。' },
      events: [
        { x: 6, y: 28, on: 'step', warp: { map: 'lake', x: 12, y: 11, dir: 'down' } },
        { x: 6, y: 0, on: 'step', warp: { map: 'mhall', x: 3, y: 17, dir: 'up' } },
        ...[[1, 22], [2, 16], [3, 10], [4, 4]].flatMap(([n, y]) => [5, 6, 7].map((x, i) => (
          { x, y, sprite: ['rotDoorL', 'rotDoorC', 'rotDoorR'][i], on: 'bump', when: f => !f['c4_door' + n], scene: 'c4_door' + n }))),
        { x: 3, y: 25, sprite: () => 'bull' + (Math.floor(Date.now() / 1500) % 3), on: 'bump', when: f => !f.c4_door4 && !f.c4_boss, scene: 'c4_bull2' },
        { x: 1, y: 7, sprite: 'molMeso', on: 'bump', text: ['逆旋で閉じた、cis 体の分子たちだ。', '2 つのメチル基が同じ側にある。分子の真ん中に、鏡面が通っている（メソ体）。'] },
        { x: 11, y: 7, sprite: 'molChiral', on: 'bump', text: ['同旋で閉じた、trans 体の分子たちだ。', '2 つのメチル基が反対側にある。鏡面はないが、180° 回すと自分に重なる（C₂ 軸）。'] },
        ...[5, 6, 7].map(x => ({ x, y: 9, on: 'step', when: f => f.c4_door3 && !f.c4_c2talk, scene: 'c4_c2talk' })),
        { x: 9, y: 2, sprite: () => 'bull' + (Math.floor(Date.now() / 1500) % 3), on: 'bump', when: f => f.c4_door4 && !f.c4_wed && !f.c4_boss, scene: 'c4_bull3' },
        { x: 3, y: 13, sprite: 'chest', on: 'bump', chest: { item: 'coffee', flag: 'c4_chest2' } },
      ],
    },

    // 鏡の広間：左の部屋をカーボが、右の部屋を影が歩く。影は左右だけ逆に動く（game.js の mirror の処理）
    mhall: {
      name: '鏡の広間', ch: 4, bgm: 'mirror',
      grid: [
        'CCC}CCCCCCCCCCC',
        'C$%%%%%!%%%$%%C',
        'C%1%%%%!%%1%%%C',
        'C1%1%1%!11%%%1C',
        'C1%%%%%!1%%%%1C',
        'C%%%%%%!%%%%%%C',
        'CCC]CCCCCCCCCCC',
        'C$%%%%%!$%%%%%C',
        'C%%%%%%!%1%%%1C',
        'C1%1%%%!%%%%%%C',
        'C%%%%%%!%%%%%%C',
        'C%%%%%%!%%%%%%C',
        'CCC[CCCCCCCCCCC',
        'C$%%%%%!%%%%%$C',
        'C%%%%%%!%%%%%%C',
        'C%%%%%%!%%%%%%C',
        'C%%%%%%!%%%%%%C',
        'C%%%%%%!%%%%%%C',
        'CCC9CCCCCCCCCCC',
      ],
      mirror: { axis: 7, startX: 3, rooms: [[13, 17, 'c4_mh1'], [7, 11, 'c4_mh2'], [1, 5, 'c4_mh3']] },
      onEnter: { flag: 'c4_mhall', scene: 'c4_mhall' },
      passable: { '[': f => f.c4_mh1, ']': f => f.c4_mh2, '}': f => f.c4_shadow },
      openTile: { '[': '%', ']': '%', '}': '%' },
      blockedText: {
        '[': () => ['銀の格子が閉じている。', '【ヒント】カーボと影が、それぞれの部屋の金のスイッチを同時に踏むと開く。'],
        ']': () => ['銀の格子が閉じている。', '【ヒント】影は、壁にぶつかると止まる。止まっているあいだも、カーボは動ける。'],
        '}': () => ['銀の格子が閉じている。ガラスの向こうから、影がこちらを見ている……。'],
      },
      inspect: { '!': ['ガラスの壁だ。向こうの部屋で、左右が逆の自分が、同じようにこちらを見ている。', '【ヒント】部屋を出て入り直すと、影も入口の位置に戻る。'] },
      events: [
        { x: 3, y: 18, on: 'step', warp: { map: 'kairo', x: 6, y: 1, dir: 'down' } },
        { x: 3, y: 0, on: 'step', when: f => f.c4_shadow, warp: { map: 'chapel', x: 8, y: 12, dir: 'up' } },
        { x: 7, y: 3, sprite: 'shadow', on: 'bump', when: f => f.c4_mh3 && !f.c4_shadow, scene: 'c4_shadow' },
      ],
    },

    chapel: {
      name: '婚礼の間', ch: 4, bgm: 'mirror',
      grid: [
        'CCCCCCCCDCCCCCCCC',
        'CCCCCCCC9CCCCCCCC',
        'C999999^9^999999C',
        'Cff99999999999ffC',
        'C9::::::&::::::9C',
        'C9999999&9999999C',
        'C9::::::&::::::9C',
        'C9999999&9999999C',
        'C9::::::&::::::9C',
        'C9999999&9999999C',
        'C9999999&9999999C',
        'C9999999&9999999C',
        'C9999999&9999999C',
        'CCCCCCCCDCCCCCCCC',
      ],
      inspect: { ':': '長いすだ。左右に同じ数ずつ、きっちり並んでいる。', '^': '祭壇だ。左右に 1 本ずつ、ろうそくが灯っている。' },
      events: [
        { x: 8, y: 13, on: 'step', warp: { map: 'mhall', x: 3, y: 1, dir: 'down' } },
        { x: 8, y: 0, on: 'step', when: f => f.c4_wed, warp: { map: 'oku', x: 7, y: 18, dir: 'up' } },
        { x: 8, y: 2, sprite: 'priest', on: 'bump', when: f => !f.c4_wed, scene: 'c4_wedding' },
        { x: 8, y: 9, on: 'step', when: f => !f.c4_wed, scene: 'c4_wedding' },
        { x: 7, y: 3, sprite: 'cpd', on: 'bump', scene: f => f.c4_wed ? 'c4_couple2' : 'c4_couple' },
        { x: 9, y: 3, sprite: 'maleic', on: 'bump', scene: f => f.c4_wed ? 'c4_couple2' : 'c4_couple' },
        { x: 3, y: 5, sprite: 'dicyclo', on: 'bump', scene: 'c4_dicyclo' },
        { x: 4, y: 7, sprite: 'meso', on: 'bump', text: ['参列者「対称！ 対称！ ……あ、今日はお祝いだった。おめでとう！」'] },
        { x: 12, y: 7, sprite: 'meso', on: 'bump', text: ['参列者「新郎新婦の席の数も、左右で同じにしてあるのです」'] },
      ],
    },

    oku: {
      name: '奥の院', ch: 4, bgm: 'mirror',
      grid: [
        'CCCCCCCCCCCCCCC',
        'CCCC@@@@@@@CCCC',
        'CCCC@@@@@@@CCCC',
        'C9999999999999C',
        'C1999999999991C',
        'C1999999999991C',
        'C1999999999991C',
        'C1999999999991C',
        'C1999999999991C',
        'CCCC8888888CCCC',
        'CCCC8888888CCCC',
        'CCCC8888888CCCC',
        'C9999999999999C',
        'C9999999999999C',
        'C1999999999991C',
        'C9999999999999C',
        'C1999999999991C',
        'C9999999999999C',
        'C9999999999999C',
        'CCCCCCCDCCCCCCC',
      ],
      swap: { '@': f => f.c4_shatter ? '?' : null },
      inspect: { '@': f => f.c4_shatter ? '粉々に割れた大鏡だ。かけらの 1 枚 1 枚に、自分の顔が小さく映っている。' : '天井まで届く大きな鏡だ。のぞきこむと、自分の顔が映る。' },
      events: [
        { x: 7, y: 19, on: 'step', warp: { map: 'chapel', x: 8, y: 1, dir: 'down' } },
        // ボスの前の休み場所（ブルバレンが茶を出してくれる）
        { x: 2, y: 17, sprite: () => 'bull' + (Math.floor(Date.now() / 1500) % 3), on: 'bump', when: f => f.c4_wed && !f.c4_boss, scene: 'c4_rest' },
        // 階段の手前の 1 行すべて（端を回りこんで見張りを避けられないように）
        ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(x => ({ x, y: 13, on: 'step', when: f => !f.c4_guards, scene: 'c4_okumae' })),
        { x: 5, y: 11, sprite: 'meso', on: 'bump', when: f => !f.c4_guards, scene: 'c4_okumae' },
        { x: 9, y: 11, sprite: 'meso', on: 'bump', when: f => !f.c4_guards, scene: 'c4_okumae' },
        { x: 7, y: 4, sprite: f => f.c4_shatter ? 'achiralOpen' : 'achiral', on: 'bump', when: f => !f.c4_boss, scene: 'c4_boss' },
        ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(x => ({ x, y: 7, on: 'step', when: f => f.c4_guards && !f.c4_boss, scene: 'c4_boss' })),
        { x: 7, y: 3, sprite: 'racemizer', when: f => f.c4_racem && !f.c4_shatter },
      ],
    },

    // ================= 第 5 章：廃液街 =================
    gesui: {
      name: '地下の階段', ch: 5, bgm: 'waste',
      grid: [
        '00000<00000',
        '02222222220',
        '02222222220',
        '00002220000',
        '00002220000',
        '02222222220',
        '02222222220',
        '02222222220',
        '00000>00000',
      ],
      onEnter: { flag: 'c5_gesui', scene: 'c5_gesui' },
      events: [
        { x: 5, y: 0, on: 'step', warp: { map: 'lab', x: 2, y: 2, dir: 'down' } },
        { x: 5, y: 8, on: 'step', warp: { map: 'boeki', x: 9, y: 1, dir: 'down' } },
        { x: 1, y: 1, sprite: 'sign', on: 'bump', text: '看板：「有機廃液（ハロゲン）」' },
        { x: 9, y: 1, sprite: 'sign', on: 'bump', text: '看板：「有機廃液（非ハロゲン）」' },
        { x: 1, y: 6, sprite: 'sign', on: 'bump', text: '看板：「水系廃液」' },
        { x: 9, y: 6, sprite: 'sign', on: 'bump', text: '看板：「混ぜるな危険」' },
      ],
    },

    boeki: {
      name: '母液通り', ch: 5, bgm: 'waste',
      grid: [
        '000000000<0000000000',
        '02222222222222222220',
        '02222222222222222220',
        '02222222222222222220',
        '02055022222222055020',
        '02000022222222000020',
        '02222222222222222220',
        '04444422222222444440',
        '02222222222222222226',
        '02055022222222055020',
        '02055022222222055020',
        '02000022222222000020',
        '02222222223222222220',
        '00000000003000000000',
      ],
      onEnter: { flag: 'c5_boeki', scene: 'c5_boeki' },
      // 東の通路（20 年前のタンクへ）は、配管橋のあとで通れる
      passable: { '6': f => f.c5_ambush },
      openTile: { '6': '2' },
      blockedText: { '6': '東へ続く通路だ。光る液があふれていて、今は通れない。', '4': '光る液の水路だ。底が見えない。', '5': '古いタンクを家にしているらしい。中から、話し声がする。' },
      events: [
        { x: 9, y: 0, on: 'step', warp: { map: 'gesui', x: 5, y: 7, dir: 'up' } },
        { x: 10, y: 13, on: 'step', when: f => !f.c5_ambush, warp: { map: 'bridge5', x: 7, y: 1, dir: 'down' } },
        { x: 10, y: 13, on: 'step', when: f => f.c5_ambush, text: '配管の橋は、光る液に沈んでいる。もう渡れない。' },
        { x: 19, y: 8, on: 'step', when: f => f.c5_ambush, warp: { map: 'tank5', x: 1, y: 6, dir: 'right' } },
        { x: 4, y: 3, sprite: 'oil', on: 'bump', when: f => !f.c5_bunEki || f.c5_boss, scene: f => f.c5t_oil ? 'c5_oil2' : 'c5_oil' },
        ...[[1, 12], [18, 12], [1, 1], [18, 1]].map(([x, y]) => ({ x, y, sprite: 'lamp', on: 'bump', text: '結晶の街灯だ。透きとおった結晶が、ぼんやり光っている。' })),
        { x: 7, y: 2, sprite: 'glucose', on: 'bump', when: f => !f.c5_ambush, scene: 'c5_glucose' },
        { x: 12, y: 2, sprite: 'aminoKids', on: 'bump', scene: 'c5_amino' },
        { x: 15, y: 3, sprite: 'ibuR', on: 'bump', when: f => !f.c5_ambush, scene: 'c5_ibuR' },
        { x: 3, y: 6, sprite: 'tppo', on: 'bump', when: f => !f.c5_ambush, scene: 'c5_tppo' },
        { x: 16, y: 6, sprite: 'cbd', on: 'bump', scene: 'c5_cbd' },
        { x: 9, y: 12, sprite: 'sign', on: 'bump', text: '看板：「この先　配管橋」' },
      ],
    },

    bridge5: {
      name: '配管橋', ch: 5, bgm: 'waste',
      grid: [
        '000000020000000',
        '444444434444444',
        '444444434444444',
        '444444434444444',
        '444444434444444',
        '444444434444444',
        '444444434444444',
        '444444434444444',
        '444444434444444',
        '444444434444444',
        '444444434444444',
        '000000020000000',
      ],
      // 待ち伏せのあとは、橋が光る液に沈む
      passable: { '3': f => !f.c5_ambush },
      swap: { '3': f => f.c5_ambush ? '4' : null },
      blockedText: { '3': '光る液があふれて、配管の橋は渡れない。', '4': '深い槽だ。光る液が、ゆっくり渦を巻いている。' },
      events: [
        { x: 7, y: 0, on: 'step', warp: { map: 'boeki', x: 10, y: 12, dir: 'up' } },
        { x: 7, y: 5, on: 'step', when: f => !f.c5_ambush, scene: 'c5_ambush' },
        { x: 7, y: 9, sprite: 'racemizer', when: f => !f.c5_ambush },
        { x: 6, y: 8, sprite: 'racemi', when: f => !f.c5_ambush },
        { x: 8, y: 8, sprite: 'racemi', when: f => !f.c5_ambush, mirror: true },
      ],
    },

    tank5: {
      name: '20 年前のタンク', ch: 5, bgm: 'waste',
      grid: [
        '0000000000000',
        '0222222222220',
        '0222222555220',
        '0222222555220',
        '0222222555220',
        '0222222222220',
        '2222222222220',
        '0222222222220',
        '0222222222220',
        '0000002000000',
      ],
      inspect: { '5': ['古いタンクだ。錆びたラベルに、かすれた文字。', 'ラベル：「母液　20 年前の日付　有機廃液（非ハロゲン）」'] },
      events: [
        { x: 0, y: 6, on: 'step', warp: { map: 'boeki', x: 18, y: 8, dir: 'left' } },
        { x: 6, y: 9, on: 'step', when: f => f.c5_confess, warp: { map: 'orgL', x: 7, y: 1, dir: 'down' } },
      ],
    },

    // 分液区：有機層（上の層）と水層（下の層）は同じ大きさ。はしごで、同じ場所のまま行き来する
    orgL: {
      name: '分液区　▲ 上の層（有機層）', ch: 5, bgm: 'waste', layer: 'org', twin: 'aqL',
      grid: [
        '///////*///////',
        '/*************/',
        '/*************/',
        '/*************/',
        '///////////////',
        '/*************/',
        '/*************/',
        '/*************/',
        '/*************/',
        '///////////////',
        '/*************/',
        '/*************/',
        '/*************/',
        '/*************/',
        '///////////////',
      ],
      onEnter: { flag: 'c5_bunEki', scene: 'c5_bunEki' },
      inspect: { '/': ['分液漏斗のガラスの壁だ。下の水層が、青く透けて見える。'] },
      events: [
        { x: 7, y: 0, on: 'step', warp: { map: 'tank5', x: 6, y: 8, dir: 'up' } },
        { x: 10, y: 1, sprite: 'oil', on: 'bump', when: f => !f.c5_boss, scene: 'c5_oil_ex' },
        ...[[1, 3, 'acid', 1], [1, 1, 'base', 1], [1, 8, 'acid', 2], [1, 7, 'bicarb', 2], [1, 6, 'base', 2], [1, 11, 'acid', 3], [1, 10, 'base', 3]].map(([x, y, pump, room]) =>
          ({ x, y, sprite: { acid: 'pumpAcid', bicarb: 'pumpBicarb', base: 'pumpBase' }[pump], on: 'bump', pump, room })),
        ...[[13, 2], [13, 7], [6, 10], [8, 12]].map(([x, y]) => ({ x, y, sprite: f => f.c5foam ? 'ladderDownFoam' : 'ladderDown', on: 'bump', ladder: true })),
        ...[[13, 3], [13, 5], [5, 11]].map(([x, y]) => ({ x, y, sprite: 'brineTap', on: 'bump', tap: true })),
      ],
    },
    aqL: {
      name: '分液区　▼ 下の層（水層）', ch: 5, bgm: 'waste', layer: 'aq', twin: 'orgL',
      grid: [
        '///////////////',
        '/-------------/',
        '/-------------/',
        '/-------------/',
        '///////-///////',
        '/-------------/',
        '/-------------/',
        '/-------------/',
        '/-------------/',
        '////-//////////',
        '/------////////',
        '/-----/-///////',
        '///////-///////',
        '///////-///////',
        '///////-///////',
      ],
      inspect: { '/': ['分液漏斗のガラスの壁だ。上の有機層が、黄色く透けて見える。'] },
      events: [
        { x: 7, y: 14, on: 'step', warp: { map: 'haikan', x: 5, y: 1, dir: 'down' } },
        { x: 7, y: 4, sprite: 'lockS', on: 'bump', when: f => !f.c5_d1, text: ['扉に、キラルな鍵穴がある。左向きの、アミンの手の形だ。', '【ヒント】鍵穴に合う分子を、水層で連れてくると開く。扉の前に立たせても開く。'] },
        { x: 4, y: 9, sprite: 'lockIbu', on: 'bump', when: f => !f.c5_d2, text: ['扉に、キラルな鍵穴がある。(R) の、カルボン酸の形だ。', '【ヒント】鍵穴に合う分子を、水層で連れてくると開く。扉の前に立たせても開く。'] },
        { x: 7, y: 12, sprite: 'lockR', on: 'bump', when: f => !f.c5_d3, text: ['扉に、キラルな鍵穴がある。右向きの、アミンの手の形だ。', '【ヒント】鍵穴に合う分子を、水層で連れてくると開く。扉の前に立たせても開く。'] },
        { x: 7, y: 13, sprite: 'lockOwn', on: 'bump', when: f => !f.c5_d5, scene: 'c5_ownDoor' },
        { x: 10, y: 3, sprite: 'glucose', on: 'bump', when: f => f.c5_ambush && !f.c5_boss, scene: f => !f.c5_d1 ? 'c5_hint1' : !f.c5_d2 ? 'c5_hint2' : !f.c5_d3 ? 'c5_hint3' : 'c5_hint4' },
        ...[[1, 3, 'acid', 1], [1, 1, 'base', 1], [1, 8, 'acid', 2], [1, 7, 'bicarb', 2], [1, 6, 'base', 2], [1, 11, 'acid', 3], [1, 10, 'base', 3]].map(([x, y, pump, room]) =>
          ({ x, y, sprite: { acid: 'pumpAcid', bicarb: 'pumpBicarb', base: 'pumpBase' }[pump], on: 'bump', pump, room })),
        ...[[13, 2], [13, 7], [6, 10], [8, 12]].map(([x, y]) => ({ x, y, sprite: f => f.c5foam ? 'ladderUpFoam' : 'ladderUp', on: 'bump', ladder: true })),
        ...[[13, 3], [13, 5], [5, 11]].map(([x, y]) => ({ x, y, sprite: 'brineTap', on: 'bump', tap: true })),
      ],
    },

    haikan: {
      name: '配管の通路', ch: 5, bgm: 'waste',
      grid: [
        '00000200000',
        '02222222220',
        '02222222220',
        '02222222220',
        '00022222000',
        '00022222000',
        '02222222220',
        '02222222220',
        '02222222220',
        '00222222200',
        '00444644400',
        '00222222200',
        '00022222000',
        '00000200000',
      ],
      encounters: { tiles: ['2'], when: f => !f.c5_boss, enemies: ['c5Racemi', 'c5Racemi', 'c5RacemiDuo'] },
      // ホスフィンオキシドが結晶になって、液の切れ目に足場ができる
      passable: { '6': f => f.c5_tppo },
      openTile: { '6': '{' },
      blockedText: { '6': ['光る液の切れ目だ。向こうへ渡る足場がない……。'], '4': '光る液だ。底が見えない。' },
      events: [
        { x: 5, y: 0, on: 'step', warp: { map: 'aqL', x: 7, y: 13, dir: 'up' } },
        { x: 5, y: 13, on: 'step', warp: { map: 'hiroba', x: 7, y: 1, dir: 'down' } },
        { x: 4, y: 9, sprite: 'tppo', on: 'bump', when: f => f.c5_ambush && !f.c5_tppo, scene: 'c5_tppo_bridge' },
      ],
    },

    hiroba: {
      name: '母液の広場', ch: 5, bgm: 'waste',
      grid: [
        '000000020000000',
        '022222222222220',
        '022222222222220',
        '022222222222220',
        '022222222222220',
        '022222222222220',
        '022224444422220',
        '022224444422220',
        '022224444422220',
        '022222222222220',
        '022222222222220',
        '0000000>0000000',
        '000000000000000',
      ],
      blockedText: { '4': '噴水の代わりに、光る液がゆっくり渦を巻いている。' },
      events: [
        { x: 7, y: 0, on: 'step', warp: { map: 'haikan', x: 5, y: 12, dir: 'up' } },
        ...[[1, 10], [13, 10], [1, 1], [13, 1]].map(([x, y]) => ({ x, y, sprite: 'lamp', on: 'bump', text: '結晶の街灯だ。透きとおった結晶が、ぼんやり光っている。' })),
        { x: 7, y: 11, on: 'step', when: f => f.c5_cation, warp: { map: 'hoshi', x: 6, y: 1, dir: 'down' } },
        { x: 7, y: 9, sprite: 'cation', on: 'bump', when: f => !f.c5_boss, scene: f => f.c5_cation ? 'c5_cation_rest' : 'c5_cation' },
        // 広場を横切る 1 行（おかみの前を素通りできないように）
        ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(x => ({ x, y: 4, on: 'step', when: f => !f.c5_cation, scene: 'c5_cation' })),
      ],
    },

    hoshi: {
      name: '星の床', ch: 5, bgm: 'mirror',
      grid: [
        '0000002000000',
        '0)))))))))))0',
        '0)))))))))))0',
        '0)))))))))))0',
        '0)))))))))))0',
        '0)))))))))))0',
        '0)))))))))))0',
        '0)))))))))))0',
        '0)))))))))))0',
        '0)))))))))))0',
        '0000002000000',
      ],
      onEnter: { flag: 'c5_star', scene: 'c5_star' },
      inspect: { ')': ['透きとおった結晶だ。右にねじれたものと、左にねじれたもの。', '混ざらず、別々の結晶のまま、隣どうしに並んでいる。'] },
      events: [
        { x: 6, y: 0, on: 'step', warp: { map: 'hiroba', x: 7, y: 10, dir: 'up' } },
        { x: 6, y: 10, on: 'step', warp: { map: 'hannou', x: 7, y: 1, dir: 'down' } },
        { x: 6, y: 7, sprite: 'boka', when: f => f.c5_star && !f.c5_starGone },
      ],
    },

    hannou: {
      name: '反応槽', ch: 5, bgm: f => f.c5_boss ? 'waste' : 'tower',
      grid: [
        '000000020000000',
        '022222222222220',
        '022222222222220',
        '022222222222220',
        '022222222222220',
        '022222222222220',
        '022222222222220',
        '022222222222220',
        '044222222222440',
        "044'''''''''440",
        "000'''''''''000",
        "000'''''''''000",
        '000000000000000',
      ],
      inspect: { "'": f => f.c5_boss ? '反応槽だ。もう、うなっていない。' : ['巨大な反応槽だ。低くうなっている。', '何本もの配管が、天井を突き抜けて地上へ伸びている。'] },
      blockedText: { '4': '光る液だ。' },
      events: [
        { x: 7, y: 0, on: 'step', warp: { map: 'hoshi', x: 6, y: 9, dir: 'up' } },
        { x: 2, y: 9, sprite: 'ketohNoMono', when: f => !f.c5_boss },
        { x: 12, y: 9, sprite: 'achiralOpen', when: f => !f.c5_boss },
        { x: 7, y: 7, sprite: 'boka', on: 'bump', when: f => !f.c5_boss && (!f.c5_star || f.c5_starGone), scene: 'c5_boss' },
        ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(x => ({ x, y: 4, on: 'step', when: f => !f.c5_boss, scene: 'c5_boss' })),
      ],
    },

    // ================= 第 6 章 =================
    nomichi: {
      name: '西の野道', ch: 6, night6: true,
      encounters: { tiles: ['g'], when: f => f.c6_toko && !f.c6_boss, enemies: ['c6Peroxyl', 'c6Peroxyl', 'c6Hydro'] },
      grid: [
        'TTTTTTTTTTTTTTTT',
        'T..gg....ggg...T',
        'T..ggg..gggg...T',
        'T.....,,,,.....T',
        ',,,,,,,..,,,,,,,',
        'T..ggg.....gg..T',
        'T.gggg....ggg..T',
        'T.....fff......T',
        'TTTTTTTTTTTTTTTT',
      ],
      events: [
        { x: 15, y: 4, on: 'step', warp: { map: 'town', x: 1, y: 12, dir: 'right' } },
        { x: 0, y: 4, on: 'step', warp: { map: 'lane', x: 17, y: 5, dir: 'left' } },
        { x: 7, y: 3, sprite: 'sign', on: 'bump', text: '← 油の小道　　村 →' },
      ],
    },
    lane: {
      name: '油の小道', ch: 6, night6: true, sky: f => f.c9_kaeri && !f.c9_kura ? 'dusk' : null,
      grid: [
        'RRRRRRRRRRRRRRRRRRR',
        'hhhEhhhEhhhEhhhEhhh',
        'T.................T',
        '柵.................T',
        'T.................T',
        '門.................,',
        'T.................T',
        'T.................T',
        'T.................T',
        'hhhEhhhEhhhEhhhEhhh',
        'TTTTTTTTTTTTTTTTTTT',
      ],
      onEnter: { flag: 'c6_lane_in', when: f => f.c6_toko, scene: 'c6_lane_in' },
      // 地下の油蔵への戸（0,5）は、小道の連鎖を止めると開く。前庭へ抜ける木戸（0,3）は、前庭を片づけると、向こう側から開く
      passable: { '門': f => f.c6_lane, '柵': f => f.c6_kuramae },
      openTile: { '門': '>', '柵': ',' },
      blockedText: { '柵': '油倉の前庭へ抜ける木戸だ。向こう側から、かんぬきがかかっている。', '門': '地下の油蔵への戸だ。……先に、小道の連鎖を止めよう。' },
      events: [
        { x: 18, y: 5, on: 'step', warp: { map: 'nomichi', x: 1, y: 4, dir: 'right' } },
        { x: 0, y: 5, on: 'step', when: f => f.c6_lane, warp: { map: 'chika', x: 15, y: 3, dir: 'left' } },
        { x: 0, y: 3, on: 'step', when: f => f.c6_kuramae, warp: { map: 'kuramae', x: 15, y: 2, dir: 'left' } },
      ],
    },
    chika: {
      name: '地下の油蔵', ch: 6, night6: true, bgm: 'waste',
      grid: [
        '#################',
        '#wwwwwwwwwwwwwww#',
        '#wwwwwwwwwwwwwww#',
        '門wwwwwwwwwwwwwww>',
        '#wwwwwwwwwwwwwww#',
        '#wwwwwwwwwwwwwww#',
        '#################',
      ],
      onEnter: { flag: 'c6_chika_in', when: f => f.c6_lane, scene: 'c6_chika_in' },
      passable: { '門': f => f.c6_chika },
      openTile: { '門': '>' },
      blockedText: { '門': '上の前庭へ続く階段の戸だ。……先に、樽の重合を止めよう。' },
      events: [
        { x: 16, y: 3, on: 'step', warp: { map: 'lane', x: 1, y: 5, dir: 'right' } },
        { x: 0, y: 3, on: 'step', when: f => f.c6_chika, warp: { map: 'kuramae', x: 15, y: 5, dir: 'left' } },
        { x: 15, y: 1, sprite: 'n2keeper', on: 'bump', when: f => !(f.c10_yoru && !f.c10_boss), scene: f => f.c9_boss ? 'c9_keeper_after' : f.c9_kaeri ? 'c9_kura' : f.c6_chika ? 'c6_keeper_after' : 'c6_keeper' },
        // 第 9 章で分かる：蔵番は、二人で一組
        { x: 14, y: 1, sprite: 'n2keeper2', on: 'bump', when: f => f.c9_moto && !(f.c10_yugata && !f.c10_boss), scene: 'c9_keeper2' },
      ],
    },
    kuramae: {
      name: '油倉の前庭', ch: 6, night6: true,
      grid: [
        'RRRRRRRRRRRRRRRRR',
        'hhhhhhhh門hhhhhhhh',
        'T...............柵',
        'T...............T',
        'T...............T',
        'T...............>',
        'T...............T',
        'TTTTTTTTTTTTTTTTT',
      ],
      onEnter: { flag: 'c6_kuramae_in', when: f => f.c6_chika, scene: 'c6_kuramae_in' },
      // 油倉の戸は、夜だけ開く。小道へ抜ける木戸は、前庭の樽を止めると開く
      passable: { '門': f => f.c6_kuramae && (f.c6_night || f.c6_peruo1), '柵': f => f.c6_kuramae },
      openTile: { '柵': ',' },
      blockedText: {
        '門': f => f.c6_kuramae ? ['油倉の戸だ。しんとしている。', 'トコ「昼のあいだは、出てこないわ。……研究所のベッドで、夜まで休みましょう」'] : '油倉の戸だ。……先に、前庭の樽を止めよう。',
        '柵': '小道へ抜ける木戸だ。……先に、前庭の樽を止めよう。',
      },
      events: [
        { x: 16, y: 5, on: 'step', warp: { map: 'chika', x: 1, y: 3, dir: 'right' } },
        { x: 16, y: 2, on: 'step', when: f => f.c6_kuramae, warp: { map: 'lane', x: 1, y: 3, dir: 'right' } },
        { x: 8, y: 1, on: 'step', when: f => f.c6_kuramae && (f.c6_night || f.c6_peruo1), warp: { map: 'kura', x: 5, y: 6, dir: 'up' } },
      ],
    },
    kura: {
      name: '油倉', ch: 6, night6: true, bgm: f => f.c6_peruo1 ? 'town' : 'night',
      grid: [
        '###########',
        '#XXwwXwwXX#',
        '#wwwwwwwww#',
        '#wwXwwwXww#',
        '門wwwwwwwww#',
        '#wXXwwwXXw#',
        '#wwwwwwwww#',
        '#####,#####',
      ],
      onEnter: { flag: 'c6_kura', when: f => f.c6_night && !f.c6_peruo1, scene: 'c6_kura' },
      passable: { '門': f => f.c6_peruo1 },
      openTile: { '門': ',' },
      blockedText: { '門': '裏口の戸だ。……今は、開かない。' },
      events: [
        { x: 5, y: 7, on: 'step', warp: { map: 'kuramae', x: 8, y: 2, dir: 'down' } },
        { x: 0, y: 4, on: 'step', when: f => f.c6_peruo1, warp: { map: 'slope', x: 11, y: 2, dir: 'left' } },
        { x: 2, y: 4, sprite: 'peruo', on: 'bump', when: f => !f.c6_peruo1, scene: 'c6_kura' },
      ],
    },
    slope: {
      name: '風車小屋への坂', ch: 6,
      grid: [
        'TTTTT柵柵TTTTTT',
        'T.........T.T',
        'T...........,',
        'T.........T.T',
        'TT.TTT.TT.TTT',
        '岩陽陽陽陽陽陽陽陽陽岩TT',
        'TT.TTT.TTTTTT',
        'T.灯.......TTT',
        'T.........TTT',
        '岩陽陽陽陽陽陽陽陽陽岩TT',
        'TTTT氷氷TTTTTTT',
      ],
      onEnter: { flag: 'c6_slope', when: f => f.c6_peruo1, scene: 'c6_slope' },
      // 白い札の箱を全部氷室に入れると、風車小屋への柵が開く
      passable: { '柵': f => f.c6_boxes },
      openTile: { '柵': ',' },
      blockedText: { '柵': '木の柵だ。白い札の木箱をみんな氷室に入れたら、通してもらおう。', '氷': '氷室の入口だ。中は、冷たくて暗い。（白い札の木箱を押して入れる）', '岩': '低い岩だ。朝日が、その上を越えて差しこんでいる。' },
      inspect: { '灯': 'ランプがともっている。まわりが、ほんのり温かい。' },
      events: [
        { x: 12, y: 2, on: 'step', warp: { map: 'kura', x: 1, y: 4, dir: 'right' } },
        { x: 5, y: 0, on: 'step', when: f => f.c6_boxes, warp: { map: 'fusha', x: 4, y: 5, dir: 'up' } },
        { x: 6, y: 0, on: 'step', when: f => f.c6_boxes, warp: { map: 'fusha', x: 5, y: 5, dir: 'up' } },
      ],
      // テンポとトコは、坂の入口に立つ。2 人のあいだと、その手前には、木箱を押せない（話しかけられなくなり、出口もふさがるので）
      noCrate: [[10, 2], [11, 2]],
      stand: { tempo: [11, 1], toko: [11, 3] },
    },
    fusha: {
      name: '風車小屋の上', ch: 6, bgm: f => f.c6_boss ? 'town' : 'tower',
      grid: [
        '風風風風風風風風風',
        '風屋屋屋屋屋屋屋風',
        '風屋屋屋屋屋屋屋風',
        '風屋樽屋屋屋屋屋風',
        '風屋屋屋屋屋屋屋風',
        '風屋屋屋屋屋屋屋風',
        '風風風風>>風風風',
      ],
      onEnter: { flag: 'c6_top', scene: 'c6_boss' },
      inspect: { '樽': f => f.c6_boss ? '樽の中に、透明で硬いかたまりが残っている。' : '屋根裏の窓の奥の、スチレンの樽だ。ふたが半分開いている。' },
      events: [
        { x: 4, y: 6, on: 'step', warp: { map: 'slope', x: 5, y: 1, dir: 'down' } },
        { x: 5, y: 6, on: 'step', warp: { map: 'slope', x: 6, y: 1, dir: 'down' } },
        { x: 4, y: 2, sprite: 'peruo', on: 'bump', when: f => !f.c6_boss, scene: 'c6_boss' },
      ],
    },

    // ================= 第 7 章 =================
    // harbor: 結ばない港の中（〈脱離〉の技が 1 回多く使える） / sky: 'night'（夜）・'dusk'（夕方）・'dawn'（夜明け前）
    hama: {
      name: '港の外れの浜', ch: 7, bgm: f => f.c7_yoru && !f.c7_asa ? 'night' : 'port', sky: f => f.c7_yoru && !f.c7_asa ? 'night' : null,
      grid: [
        'TTTTTTTTTTTTTTTTT',
        'T..f....TT...f..T',
        'Tssssssssssssssss',
        'TsssssssssssssssT',
        'TsssssssssssssssT',
        'TsssssssssssssssT',
        'TsssssssssssssssT',
        'TssssssssssssppsT',
        '~~~~~~~~~~~~~pp~~',
        '~~~~~~~~~~~~~pp~~',
        '~~~~~~~~~~~~~pp~~',
      ],
      onEnter: { flag: 'c7_hama', when: f => f.ch7, scene: 'c7_hama' },
      events: [
        { x: 16, y: 2, on: 'step', warp: { map: 'port', x: 1, y: 13, dir: 'right' } },
        { x: 3, y: 3, sprite: 'keeper', on: 'bump', when: f => f.ch7 && !f.ch10, scene: f => f.c7_boss ? 'c7_keeper_end' : 'c7_wait' },
        // 石：白は塩素、クリーム色は臭素、黄色はヨウ素の人。白い石は、アンモニア水で溶ける
        ...[4, 6].flatMap(y => [...'wwcwywwcwy'].map((k, i) => ({ x: 2 + i, y, sprite: { w: 'stoneW', c: 'stoneC', y: 'stoneY' }[k], on: 'bump',
          when: k === 'w' ? f => !f.c7_white : (y === 4 || k === 'y') && i > 3 ? null : f => !f.c7_asa,
          text: { w: '白い石だ。日の当たる側だけが、黒ずんでいる。', c: '淡いクリーム色の石だ。……臭素の人が、眠っている。', y: '黄色い石だ。……ヨウ素の人が、眠っている。' }[k] }))),
        ...[[3, 5], [6, 5], [8, 6], [10, 3]].map(([x, y]) => ({ x, y, sprite: 'clman', on: 'bump', when: f => f.c7_white && !f.c7_yoru, scene: 'c7_clpeople' })),
        { x: 12, y: 5, sprite: 'chloro', on: 'bump', when: f => f.c7_kuro && !f.c7_ice || f.c7_asa, scene: f => f.c7_boss ? 'c7_kuro_end' : 'c7_kuro2' },
        { x: 13, y: 5, sprite: 'third', on: 'bump', when: f => f.c7_asa, scene: 'c7_third_end' },
        { x: 9, y: 3, sprite: 'kumil', on: 'bump', when: f => f.c7_asa, scene: 'c7_kumil_end' },
        { x: 6, y: 8, sprite: 'silverBoat', when: f => f.c7_yoru && !f.c7_boat },
        { x: 13, y: 9, sprite: 'grignard', when: f => f.c7_boat && !f.c7_ice || f.c7_asa && !f.c7_boss },
      ],
    },
    tana: {
      name: '氷の棚', ch: 7, bgm: 'harbor', harbor: true,
      // 白い雪のマスでだけ、敵が出る。氷の上だけを歩けば、避けて抜けられる
      encounters: { tiles: ['雪'], when: f => !f.c7_sb, enemies: ['c7Proton', 'c7Proton', 'c7HF', 'c7BF3'] },
      grid: [
        '壁壁壁壁壁壁凍凍凍壁壁壁壁壁壁',
        '壁雪雪雪凍凍凍凍凍凍雪雪雪雪壁',
        '壁雪雪凍~~~凍凍雪雪雪~~壁',
        '壁凍凍凍~~~凍凍凍雪雪~~壁',
        '壁凍雪雪雪~~~~凍凍凍凍凍壁',
        '壁凍雪雪雪雪~~~~~凍雪雪壁',
        '壁凍凍凍凍雪雪雪凍凍凍凍雪雪壁',
        '壁~~~凍凍雪雪凍~~~雪雪壁',
        '壁~~~~凍凍凍凍~~~~凍壁',
        '壁雪雪凍凍凍凍凍凍凍凍凍凍凍壁',
        '~~~~~~凍凍凍~~~~~~',
      ],
      events: [
        ...[6, 7, 8].map(x => ({ x, y: 0, on: 'step', warp: { map: 'minato', x: x + 3, y: 11, dir: 'up' } })),
        ...[6, 7, 8].map(x => ({ x, y: 10, on: 'step', text: 'グリニャの船は、もう見えない。……帰りは、旗を振る約束だ。' })),
        { x: 1, y: 9, sprite: 'chest', on: 'bump', chest: { item: 'energy', flag: 'chest7a' } },
      ],
    },
    minato: {
      name: '結ばない港', ch: 7, bgm: f => f.c7_sb ? null : 'harbor', harbor: true, sky: f => f.c7_sb ? 'dawn' : f.c7_decide ? 'night' : f.c7_melt ? 'dusk' : null,
      // 割：アンチモンに勝ったあと、割れて海の水になるところ
      grid: [
        '壁壁壁壁壁壁壁壁壁壁壁壁壁壁壁壁壁壁壁壁壁',
        '壁白白白白凍凍凍凍凍凍凍凍凍凍凍白白白白壁',
        '壁白戸白白凍凍凍凍凍凍凍凍凍凍凍白白戸白壁',
        '壁凍凍凍凍凍割割凍凍凍凍割凍凍凍凍凍凍凍壁',
        '壁凍凍凍凍凍割割凍凍凍凍割割凍凍凍凍割凍壁',
        '壁割凍凍凍凍凍凍凍割割凍凍割凍凍凍割割凍壁',
        '壁割割凍凍凍凍凍割割割割凍凍凍凍凍凍凍凍凍',
        '壁割割割凍凍凍凍凍割割凍凍凍凍凍凍凍凍割壁',
        '壁凍割凍凍割凍凍凍凍凍凍凍割割凍凍割割割壁',
        '壁白白白白割割凍凍凍凍凍割割割凍白白白白壁',
        '壁白白戸白凍割凍凍凍凍凍凍割凍凍白戸白白壁',
        '壁凍凍凍凍凍凍凍凍凍凍凍凍凍凍凍凍凍凍凍壁',
        '壁壁壁壁壁壁壁壁壁凍凍凍壁壁壁壁壁壁壁壁壁',
      ],
      onEnter: { flag: 'c7_port', scene: 'c7_port' },
      passable: { 割: f => !f.c7_sb }, openTile: { 割: '凍' },
      blockedText: { 割: '氷が割れて、黒い海の水が見えている。' },
      inspect: { 戸: { rest: true, lines: ['空いている部屋だ。冷たくて、静かで、よく眠れた。', 'HP が全回復した。（セーブしました）'] }, 白: '白い建物だ。窓にも器にも、ガラスがない。' },
      events: [
        ...[9, 10, 11].map(x => ({ x, y: 12, on: 'step', when: f => !f.c7_sb, warp: { map: 'tana', x: x - 3, y: 1, dir: 'down' } })),
        ...[9, 10, 11].map(x => ({ x, y: 12, on: 'step', when: f => f.c7_sb, text: '氷の棚のほうは、もう海の水だ。' })),
        { x: 20, y: 6, on: 'bump', when: f => !f.c7_ask, text: ['この先は、水辺へ続いているらしい。', '（……まずは、広場の人たちに話を聞いてみよう。奥には、アンチモンもいる）'] },
        { x: 20, y: 6, on: 'step', when: f => f.c7_ask, warp: { map: 'watashi', x: 1, y: 5, dir: 'right' } },
        { x: 10, y: 2, sprite: 'antimon', on: 'bump', when: f => !f.c7_decide, scene: f => f.c7_ask ? 'c7_sbtalk2' : 'c7_sbtalk' },
        { x: 12, y: 2, sprite: 'cation', when: f => f.c7_port && !f.c7_in },
        { x: 4, y: 4, sprite: 'kumil', on: 'bump', when: f => !f.c7_k1, scene: f => f.c7_sb ? 'c7_ask1' : 'c7_kumil' },
        { x: 7, y: 8, sprite: 'trityl', on: 'bump', when: f => !f.c7_k2, scene: f => f.c7_sb ? 'c7_ask2' : 'c7_tori' },
        { x: 14, y: 4, sprite: 'tropy', on: 'bump', when: f => !f.c7_k3, scene: f => f.c7_sb ? 'c7_ask3' : 'c7_tropy' },
        { x: 16, y: 7, sprite: 'adaman', on: 'bump', when: f => !f.c7_k4, scene: f => f.c7_sb ? 'c7_ask4' : 'c7_ada' },
        // 住人のそばの小さな灯（対になる陰イオン）。いつも 2 歩はなれている。住人が船へ行くと、ついていく
        ...[[2, 4, 'c7_k1'], [7, 10, 'c7_k2'], [14, 2, 'c7_k3'], [18, 7, 'c7_k4']].map(([x, y, k]) => ({ x, y, sprite: 'sbLamp', on: 'bump', when: f => !f[k],
          text: 'アンチモンの一族の灯だ。住人の少し離れたところで、静かに光っている。近づきすぎず、遠すぎない。' })),
      ],
    },
    watashi: {
      name: '渡し場', ch: 7, bgm: f => f.c7_sb ? null : 'harbor', harbor: true, sky: f => f.c7_sb ? 'dawn' : f.c7_decide ? 'night' : f.c7_melt ? 'dusk' : null,
      // 閉：劇場の表の門。ショーのあと、氷がゆるんで開く
      grid: [
        '~~~~~~綱綱~~~~~~~',
        '~~~~~~割割~~~~~~~',
        '壁凍凍凍凍凍凍凍凍凍凍~~~~',
        '壁凍凍凍凍凍凍凍凍凍凍凍凍凍凍',
        '壁凍凍凍凍凍凍凍凍凍凍~~~~',
        '凍凍凍凍凍凍凍凍凍凍凍~~~~',
        '壁凍凍凍凍凍凍凍凍凍凍~~~~',
        '壁凍凍凍凍凍凍凍凍凍凍~~~~',
        '壁凍凍凍凍凍凍凍凍凍凍凍凍凍閉',
        '壁凍凍凍凍凍凍凍凍凍凍~~~~',
        '壁壁壁壁壁壁壁壁壁壁壁壁壁壁壁',
      ],
      onEnter: { flag: 'c7_melt', when: f => f.c7_show, scene: 'c7_melt' },
      passable: { 割: f => !f.c7_decide || f.c7_sb, 閉: f => f.c7_show }, openTile: { 割: '凍', 閉: '出' }, swap: { 綱: f => f.c7_sb ? '凍' : null },
      blockedText: {
        綱: '綱の先は、沖へ続いている。', 割: '氷が割れて、黒い水面が広がっている。もう、歩いては渡れない。',
        閉: '劇場の表の門だ。凍りついていて、開かない。……水の上を回って、横の入口から入るしかなさそうだ。',
      },
      events: [
        { x: 0, y: 5, on: 'step', warp: { map: 'minato', x: 19, y: 6, dir: 'left' } },
        { x: 8, y: 4, sprite: 'second', on: 'bump', when: f => !f.c7_decide, scene: f => f.c7_melt ? 'c7_dusk' : f.c7_raftgo ? 'c7_second3' : f.c7_meet ? 'c7_second2' : 'c7_second' },
        { x: 14, y: 3, on: 'bump', when: f => !f.c7_raftgo, text: ['水辺だ。向こうの氷に、赤い幕の劇場が見える。', '（渡るには、セカンドに頼むしかなさそうだ）'] },
        { x: 14, y: 3, on: 'step', when: f => f.c7_raftgo && !f.c7_show, warp: { map: 'ikada1', x: 1, y: 5, dir: 'right' } },
        { x: 14, y: 3, on: 'bump', when: f => f.c7_show, text: 'いかだ組の子らは、もう帰ったあとだ。' },
        { x: 14, y: 8, on: 'step', when: f => f.c7_show && !f.c7_sb, warp: { map: 'gekijo', x: 1, y: 8, dir: 'right' } },
        // 港が崩れはじめたあと
        { x: 12, y: 9, sprite: 'magicWet', on: 'bump', when: f => f.c7_sb, scene: f => f.c7_k5 ? 'c7_ask5b' : 'c7_ask5' },
        { x: 13, y: 8, sprite: 'butyl4', on: 'bump', when: f => f.c7_sb, scene: f => f.c7_k6 ? 'c7_ask6b' : 'c7_ask6' },
        { x: 6, y: 0, sprite: 'antimon', on: 'bump', when: f => f.c7_k1 && f.c7_k2 && f.c7_k3 && f.c7_k4 && f.c7_k5 && f.c7_k6 && !f.c7_left, scene: 'c7_bye' },
        { x: 7, y: 0, sprite: 'silverBoat2', when: f => f.c7_k1 && f.c7_k2 && f.c7_k3 && f.c7_k4 && f.c7_k5 && f.c7_k6 && !f.c7_left },
      ],
    },
    ikada1: {
      name: '渡し場の水面', ch: 7, bgm: 'harbor', harbor: true,
      grid: ['壁壁~~~~~~~~~~~壁壁', ...Array(4).fill('壁凍~~~~~~~~~~~凍壁'), '凍凍~~~~~~~~~~~凍凍', ...Array(4).fill('壁凍~~~~~~~~~~~凍壁'), '壁壁~~~~~~~~~~~壁壁'],
      events: [
        { x: 0, y: 5, on: 'step', warp: { map: 'watashi', x: 13, y: 3, dir: 'left' } },
        { x: 14, y: 5, on: 'step', warp: { map: 'ikada2', x: 1, y: 5, dir: 'right' } },
      ],
    },
    ikada2: {
      name: '劇場の横の水面', ch: 7, bgm: 'harbor', harbor: true,
      grid: ['壁壁~~~~~~~~~~~~~壁', ...Array(4).fill('壁凍~~~~~~~~~~~~~凍'), '凍凍~~~~~~~~~~~~~凍', ...Array(4).fill('壁凍~~~~~~~~~~~~~凍'), '壁壁~~~~~~~~~~~~~壁'],
      events: [
        { x: 0, y: 5, on: 'step', warp: { map: 'ikada1', x: 13, y: 5, dir: 'left' } },
        { x: 1, y: 4, sprite: 'rafter', when: f => f.c7_r2 },
      ],
    },
    ikada3: {
      name: '夜の沖', ch: 7, bgm: () => null, harbor: true, sky: () => 'night',
      grid: ['壁~~~~~~~~~~~~~壁', ...Array(9).fill('凍~~~~~~~~~~~~~凍'), '凍~~~~~~~~~~~~~壁'],
      onEnter: { flag: 'c7_oki', scene: 'c7_oki' },
      events: [
        { x: 0, y: 10, on: 'step', warp: { map: 'oku7', x: 5, y: 1, dir: 'down' } },
        { x: 14, y: 5, on: 'step', warp: { map: 'tottei', x: 1, y: 8, dir: 'right' } },
      ],
    },
    gekijo: {
      // 西の壁の入口は 2 つ。上（0,4）はいかだの着く水辺の入口、下（0,8）は渡し場へ続く表の門
      name: 'マジックの劇場', ch: 7, bgm: f => f.c7_melt ? 'harbor' : 'show', harbor: true,
      grid: [
        '幕幕幕幕幕幕幕幕幕幕幕幕幕幕幕扉幕',
        '幕幕台台台台台台台台台台台幕幕床幕',
        '幕幕台台台台台台台台台台台幕幕床幕',
        '幕床床床床床床床床床床床床床床床幕',
        '出床席床床席床床席床床席床床席床幕',
        '幕床床床床床床床床床床床床床床床幕',
        '幕床席床床席床床席床床席床床席床幕',
        '幕床床床床床床床床床床床床床床床幕',
        '閉床床床床床床床床床床床床床床床幕',
        '幕床床床床床床床床床床床床床床床幕',
        '幕幕幕幕幕幕幕幕幕幕幕幕幕幕幕幕幕',
      ],
      onEnter: { flag: 'c7_show', scene: 'c7_show' },
      passable: { 扉: f => f.c7_decide, 閉: f => f.c7_show }, openTile: { 扉: '出', 閉: '出' },
      blockedText: { 扉: '劇場の裏への扉だ。……いまは、用がない。' },
      inspect: { 席: '客席だ。2 席ずつ、間を空けて座るようになっている。' },
      events: [
        { x: 0, y: 8, on: 'step', warp: { map: 'watashi', x: 13, y: 8, dir: 'left' } },
        { x: 0, y: 4, on: 'bump', text: '水辺の入口だ。……いかだは、もう帰ったあとだ。' },
        { x: 15, y: 0, on: 'step', when: f => f.c7_decide, warp: { map: 'ura', x: 7, y: 11, dir: 'up' } },
        { x: 7, y: 2, sprite: 'magic', on: 'bump', when: f => !f.c7_decide, scene: 'c7_show2' },
        // 変身の箱：入る前は 4 人とも違う形。出てくると、みんな同じ姿
        ...['butN', 'butS', 'butI', 'butT'].map((k, i) => ({ x: 9 + i, y: 1, sprite: f => f.c7_box ? 'butyl' : k, on: 'bump', when: f => f.c7_quad && !f.c7_decide, scene: 'c7_quad2' })),
        ...[[2, 4, 'crowdA'], [8, 4, 'crowdB'], [14, 4, 'crowdA'], [5, 6, 'crowdB'], [11, 6, 'crowdA']].map(([x, y, sprite]) => ({ x, y, sprite, on: 'bump', when: f => !f.c7_decide, text: '客席の人は、まだ舞台のほうを見ている。' })),
      ],
    },
    // プロトンの灯。3 × 3 の部屋。扉・泉・見張りは game.js が LAMP から出す
    ura: {
      name: '劇場の裏', ch: 7, bgm: 'harbor', harbor: true,
      grid: [
        '幕幕幕幕幕幕床幕幕幕幕幕幕幕幕幕',
        '幕床床床床幕床床床床幕床床床床幕',
        '幕床床床床床床床床床醚床床床床幕',
        '幕床床床床幕床床床床幕床床床床幕',
        '幕幕床幕幕幕幕床幕幕幕幕床幕幕幕',
        '幕床床床床幕床床床床幕床床床床幕',
        '幕床床床床床床床床床酢床床床床幕',
        '幕床床床床幕床床床床幕床床床床幕',
        '幕幕酢幕幕幕幕床幕幕幕幕水幕幕幕',
        '幕床床床床幕床床床床幕床床床床幕',
        '幕床床床床幕床床床床水床床床床幕',
        '幕床床床床幕床床床床幕床床床床幕',
        '幕幕幕幕幕幕幕床幕幕幕幕幕幕幕幕',
      ],
      onEnter: { flag: 'c7_ura', scene: 'c7_ura' },
      events: [
        { x: 7, y: 12, on: 'step', warp: { map: 'gekijo', x: 15, y: 1, dir: 'down' } },
        { x: 6, y: 0, on: 'step', when: f => f.c7_zdoor, warp: { map: 'oku7', x: 5, y: 6, dir: 'up' } },
        { x: 1, y: 11, sprite: 'chest', on: 'bump', chest: { item: 'book', flag: 'chest7b' } },
        { x: 9, y: 10, on: 'step', when: f => !f.c7_l1, scene: 'c7_l1', once: 'c7_l1' },
        ...[[7, 7], [6, 6], [9, 6]].map(([x, y]) => ({ x, y, on: 'step', when: f => !f.c7_l3, scene: 'c7_l3', once: 'c7_l3' })),
      ],
    },
    oku7: {
      name: '奥の小さな舞台', ch: 7, bgm: 'harbor', harbor: true,
      grid: [
        '幕幕幕幕幕閉幕幕幕幕幕',
        '幕台台台台台台台台台幕',
        '幕台台台台台台台台台幕',
        '幕台台台台台台台台台幕',
        '幕床床床床床床床床床幕',
        '幕床席床席床席床席床幕',
        '幕床床床床床床床床床幕',
        '幕幕幕幕幕床幕幕幕幕幕',
      ],
      onEnter: { flag: 'c7_oku', scene: 'c7_oku' },
      passable: { 閉: f => f.c7_magic }, openTile: { 閉: '出' },
      blockedText: { 閉: '沖へ出る戸だ。' }, inspect: { 席: '客席には、誰もいない。' },
      events: [
        { x: 5, y: 7, on: 'step', warp: { map: 'ura', x: 6, y: 1, dir: 'down' } },
        { x: 5, y: 0, on: 'step', when: f => f.c7_magic, warp: { map: 'ikada3', x: 0, y: 9, dir: 'up' } },
        { x: 5, y: 2, sprite: 'magic', on: 'bump', when: f => f.c7_zdoor && !f.c7_magic, scene: f => f.c7_mtalk ? 'c7_mretry' : 'c7_oku' },
      ],
    },
    tottei: {
      name: '沖の突堤', ch: 7, bgm: () => null, harbor: true, sky: () => 'night',
      grid: [
        '~~~~~~~~~~~',
        '~~~~石石石~~~~',
        '~~~~石石石~~~~',
        '~~~~石石石~~~~',
        '~~~~~石~~~~~',
        '~~~~~石~~~~~',
        '~~~~~石~~~~~',
        '~~~~~石~~~~~',
        '石石石石石石~~~~~',
        '~~~~~~~~~~~',
        '~~~~~~~~~~~',
      ],
      events: [
        { x: 0, y: 8, on: 'step', warp: { map: 'ikada3', x: 14, y: 6, dir: 'left' } },
        { x: 5, y: 4, on: 'step', when: f => !f.c7_saw, scene: 'c7_tottei' },
        { x: 5, y: 2, sprite: 'antimon', on: 'bump', when: f => f.c7_magic && !f.c7_sb, scene: f => f.c7_saw ? 'c7_sretry' : 'c7_tottei' },
      ],
    },
    kanpan: {
      name: 'グリニャの船', ch: 7, bgm: () => null, sky: () => 'dawn',
      grid: [
        '~~~~~~~~~~~',
        '~ppppppppp~',
        '~pppppppppp',
        '~pppppppppp',
        '~ppppppppp~',
        '~~~~~~~~~~~',
      ],
      events: [
        { x: 5, y: 2, sprite: 'third', on: 'bump', when: f => f.c7_deck && !f.c7_asa, scene: 'c7_third' },
        { x: 9, y: 3, sprite: 'grignard', on: 'bump', when: f => f.c7_deck && !f.c7_asa, text: 'グリニャは、黙って舵を握っている。' },
        { x: 6, y: 1, sprite: 'cation', on: 'bump', when: f => f.c7_deck && !f.c7_asa, text: 'カチオーネが、毛布をたたんでいる。……目を開けた人のほうを、そっと指さした。' },
        ...[[2, 2, 'kumil'], [2, 4, 'trityl'], [7, 4, 'rafter'], [8, 1, 'tropy']].map(([x, y, sprite]) => ({ x, y, sprite, on: 'bump', when: f => f.c7_deck && !f.c7_asa, text: '（黙って、沖のほうを見ている）' })),
        ...[[1, 3], [3, 1], [9, 4]].map(([x, y]) => ({ x, y, sprite: 'sbLamp', when: f => f.c7_deck && !f.c7_asa })),
      ],
    },
    // ================= 第 8 章：群れの谷 =================
    // 仕掛けのあるマップ（dan / machi / hiroma / kusa / saka）の形は、valley.js の配置から作る。v8 は、いま動いている仕掛け（key は配置の名前）
    // 動いているあいだの歩き方は valley.js の決まりで決まるので、出入口のほかの passable は、仕掛けのないときだけ効く
    rouka: {
      name: '研究所の廊下', ch: 8,
      grid: ['#'.repeat(13), 'D' + '_'.repeat(11) + 'D', '#'.repeat(13)],
      bgm: () => null,
      events: [
        { x: 0, y: 1, on: 'bump', text: '（……呼ぶ声は、しない）' },
        { x: 6, y: 1, on: 'step', once: 'c8_rouka', when: f => !f.c8_rouka, scene: 'c8_rouka' },
        { x: 12, y: 1, on: 'step', scene: 'c8_tai' },
      ],
    },
    touge: {
      name: '峠道', ch: 8, bgm: 'forest', sky: f => f.c8_shou && !f.c8_nj ? 'night' : null,
      grid: [
        'TTTTTTTTTTTTTTTT崖崖崖崖',
        'T........T..TT.T.崖崖崖',
        'T.,,,,,,,..T,,,,,,,,',
        'T.,....T,,,,,TTTT.崖崖',
        ',,,.T........TTTT崖崖崖',
        'T.....T....T.TTTT崖崖崖',
        'TTTTTTTTTTTTTTTTTTTT',
      ],
      events: [
        { x: 0, y: 4, on: 'step', text: '来た道だ。……今は、先へ進もう。' },
        { x: 4, y: 1, sprite: 'kinoko', on: 'bump', text: f => f.c8_tabi ? '倒れた木に、きのこが階段みたいに並んでいる。' : ['倒れた木に、きのこが階段みたいに並んでいる。', '（根もとの草に、誰かが立ち止まったあとがある）'] },
        { x: 10, y: 2, sprite: 'sign', on: 'bump', text: f => ['「求核の森　出口はうしろ」', '（下に、小さく書き足してある。「前から来た人には、前です」）', ...(f.c8_tabi ? [] : ['（……書いた人の、笑った顔が見えるようだ）'])] },
        // カーボたち（二日後に、同じ道を通る）
        { x: 15, y: 2, on: 'step', once: 'c8_neta', when: f => f.c8_san && !f.c8_tabi && !f.c8_neta, scene: 'c8_neta' },
        { x: 18, y: 2, on: 'step', once: 'c8_yama2', when: f => f.c8_san && !f.c8_tabi && !f.c8_yama2, scene: 'c8_yama2' },
        // ひとりの旅
        ...[1, 2, 3, 4, 5].map(y => ({ x: 5, y, on: 'step', once: 'c8_t1', when: f => f.c8_tabi && !f.c8_t1, scene: 'c8_t1' })),
        ...[2, 3, 4, 5].map(y => ({ x: 9, y, on: 'step', once: 'c8_t2', when: f => f.c8_tabi && f.c8_t1 && !f.c8_t2, scene: 'c8_t2' })),
        { x: 14, y: 1, sprite: 'bnbr', on: 'bump', when: f => f.c8_tabi && !f.c8_shou, scene: 'c8_shou' },
        ...[13, 15].map(x => ({ x, y: 2, on: 'step', when: f => f.c8_tabi && !f.c8_shou, scene: 'c8_shou' })),
        { x: 17, y: 2, on: 'step', once: 'c8_mi', when: f => f.c8_shou && !f.c8_mi, scene: 'c8_mi' },
        { x: 19, y: 2, on: 'step', when: f => !f.c8_tabi, warp: { map: 'fuchi', x: 1, y: 3, dir: 'right' } },
        { x: 19, y: 2, on: 'step', when: f => f.c8_mi, scene: 'c8_yado' },
      ],
    },
    fuchi: {
      name: '谷のふち', ch: 8, bgm: f => f.c8_fuchi ? 'valley' : 'forest',
      grid: [
        'TT崖崖崖崖崖崖土土崖崖崖崖崖崖崖崖TT',
        'T崖草草草草草草土土草草草草草草崖崖TT',
        '垣垣垣垣垣垣垣垣土土垣垣垣垣垣垣垣垣垣垣',
        ',,,,,,,,,,.........崖',
        '崖..................崖',
        'T.................TT',
        'TTTTTTTTTTTTTTTTTTTT',
      ],
      onEnter: { flag: 'c8_fuchi', scene: 'c8_fuchi' },
      inspect: { 垣: '低い石垣だ。その気になれば、誰でもまたげる。' },
      events: [
        { x: 0, y: 3, on: 'step', text: '来た道だ。' },
        { x: 5, y: 4, sprite: 'gilman', when: f => f.c8_bond && !f.c8_dg },
        ...[[6, 3, 'vfolk2'], [4, 3, 'vpink'], [12, 3, 'temeda'], [13, 4, 'mechi'], [14, 3, 'lda'], [11, 5, 'grignard'], [7, 5, 'boka']].map(([x, y, sprite]) => ({ x, y, sprite, when: f => f.c8_bond && !f.c8_dg })),
      ],
    },
    dan: {
      name: '段々畑', ch: 8, bgm: 'valley', v8: f => f.c8_dan && !f.c8_naka ? 'a1' : null,
      grid: tiles8(Valley.SIDES.a1, { '#': '垣', '.': '土', w: '畝', G: '土' }),
      events: [
        { x: 7, y: 10, on: 'step', text: '来た道だ。……今は、下の町へ行こう。' },
        { x: 7, y: 0, on: 'step', warp: { map: 'machi', x: 3, y: 9, dir: 'up' } },
      ],
    },
    machi: {
      name: '谷底の町', ch: 8, bgm: f => f.c8_kane ? 'night' : 'valley', sky: f => f.c8_kane ? 'night' : f.c8_hai ? 'dusk' : null, v8: f => f.c8_dan && !f.c8_naka ? 'a2' : null,
      grid: tiles8(Valley.SIDES.a2, { '#': '家', '.': '敷', G: '口' }, { '0,4': '重', '0,5': '重', '0,6': '重', '11,0': '木', '12,0': '木' }),
      passable: { 重: f => f.c8_tobira, 木: f => f.c8_tobira }, openTile: { 重: '敷', 木: '敷' },
      blockedText: { 重: '大きな、重い戸だ。……押しても、びくともしない。', 木: '坂へ続く木戸だ。' },
      events: [
        { x: 3, y: 10, on: 'step', text: '段々畑のほうへ戻る道だ。……今は、先へ進もう。' },
        { x: 7, y: 0, on: 'step', when: f => f.c8_dan && !f.c8_naka, scene: 'c8_naka' },
        { x: 7, y: 0, on: 'bump', when: f => f.c8_hai, text: '仲人所の戸は、もう閉まっている。' },
        { x: 6, y: 1, sprite: 'lda', on: 'bump', when: f => f.c8_naka && !f.c8_kane, text: 'LDA のじいさん「ええ夕方じゃのう。……六人、通っていったぞ」' },
        ...[4, 5, 6].map((y, i) => ({ x: 0, y, on: 'step', when: f => f.c8_hai, warp: { map: 'kusa', x: 13, y: 2 + i, dir: 'left' } })),
        ...[4, 5, 6].map(y => ({ x: 1, y, on: 'step', once: 'c8_to', when: f => f.c8_hai && !f.c8_to, scene: 'c8_to' })),
        ...[11, 12].map(x => ({ x, y: 0, on: 'bump', when: f => f.c8_hai && !f.c8_kane, text: 'ふちへの坂だ。……まずは、テメダさんの宿を探そう。' })),
        ...[11, 12].map(x => ({ x, y: 0, on: 'step', when: f => f.c8_kane, warp: { map: 'saka', x: 10, y: 9, dir: 'up' } })),
        // 夜明け前：谷底まで逃げてきた人たち
        ...[[2, 4, 'vfolk2'], [5, 6, 'vfolk3'], [9, 6, 'mechi']].map(([x, y, sprite], i) => ({ x, y, sprite, on: 'bump', when: f => f.c8_kane && !f.c8_bond, text: ['谷の人「空気が来るの。……上は、もう、あぶないの」', '谷の人「坂の途中で、動けなくなってる人たちがいるんだ」', 'メチマグ「黄色い灯の人が、だっこして下ろしてくれたの」'][i] })),
      ],
    },
    nakodo: {
      name: '仲人所', ch: 8, bgm: 'valley',
      grid: ['板板板板板板板板板板板', '板棚棚棚間間間棚棚棚板', '板間間間間間間間間間板', '板間間机机机机机間間板', '板間間間間間間間間間板', '板間間間間間間間間間板', '板板板板板口板板板板板'],
      inspect: { 棚: '名前の札が、ぎっしり並んでいる。どの札にも、「空席あり」と書いてある。', 机: '台帳だ。感じのよさそうな名前が、ずらりと並んでいる。' },
      events: [
        { x: 5, y: 2, sprite: 'gilman', when: f => !f.c8_bond },
        { x: 5, y: 3, on: 'bump', scene: 'c8_gil' },
        { x: 5, y: 6, on: 'step', text: '（ギルマンが、返事を待っている）' },
      ],
    },
    yado1: {
      name: 'テメダの宿', ch: 8, bgm: f => f.c8_kane ? 'night' : 'valley', sky: f => f.c8_kane || f.c8_hen || f.c8_yoru && !f.c8_ura ? 'night' : f.c8_yado && !f.c8_ura ? 'dusk' : null,
      grid: ['板板板板口板板板板板板板板板板', '板階間間間間棚棚棚間間間間間板', '板間間間間間間間間間間間間間板', '板間間机机間間机机間間間間間板', '板間間間間間間間間間間間間間口', '板間間机机間間机机間間寝間寝板', '板間間間間間間間間間間間間間板', '板板板板板板板板板板板板板板板'],
      inspect: { 寝: { rest: true, lines: ['少しだけ、横になった。', 'HP が全回復した。（セーブしました）'] }, 棚: '皿と、カップの棚だ。水さしは、ひとつもない。', 机: '食卓だ。電灯の光で、皿がぴかぴかしている。' },
      events: [
        { x: 1, y: 1, on: 'bump', when: f => !f.c8_hen, text: '2 階へ上がる階段だ。' },
        { x: 1, y: 1, on: 'step', when: f => f.c8_hen && !f.c8_kara, warp: { map: 'yado2', x: 6, y: 3, dir: 'left' } },
        { x: 1, y: 1, on: 'bump', when: f => f.c8_kane, text: '2 階は、しんとしている。' },
        { x: 4, y: 0, on: 'step', when: f => f.c8_hen && !f.c8_kara, warp: { map: 'hiroma', x: 3, y: 5, dir: 'up' } },
        { x: 4, y: 0, on: 'bump', when: f => !f.c8_hen || f.c8_kara, text: f => f.c8_kane ? '広間には、もう誰もいない。' : '裏庭に面した広間だ。……6 人組の部屋らしい。' },
        { x: 14, y: 4, on: 'bump', when: f => !f.c8_hen, text: '外は、もう暗くなる。……今日は、ここに泊まろう。' },
        { x: 14, y: 4, on: 'bump', when: f => f.c8_hen && !f.c8_kara, text: '出ていく前に、広間の前を通ろう。……6 人の明かりが、気になる。' },
        { x: 14, y: 4, on: 'step', when: f => f.c8_kane, warp: { map: 'kusa', x: 8, y: 9, dir: 'right' } },
        { x: 7, y: 2, sprite: 'temeda', on: 'bump', when: f => f.c8_yado && !f.c8_ura, text: 'テメダ「まんなかの席が、あいてるよ。ごはんにしよう」' },
        // 食堂の人たち：炭素と、リチウムやマグネシウムの相方
        ...[[3, 2, 'vfolk2'], [4, 4, 'vpink'], [8, 4, 'vfolk3'], [9, 5, 'mechi']].map(([x, y, sprite], i) => ({ x, y, sprite, on: 'bump', when: f => f.c8_yado && !f.c8_ura, text: ['谷の人「相方が、どんどんよそってくれるの。……もう、おなかいっぱい」', '谷の人「マグネシウムの人は、気前がいいの。止めないと、ずっとよそってる」', '谷の人「もらってばかりでね。誰かに、分けたくてしかたないんだ」', 'メチマグ「おかわり！ ……あ、もう来た」'][i] })),
        { x: 6, y: 3, sprite: 'buchi6', when: f => f.c8_yoru && !f.c8_ura },
        ...[5, 6].map(x => ({ x, y: 4, on: 'step', when: f => f.c8_yado && !f.c8_yoru, scene: 'c8_buchi' })),
        ...[5, 6].map(x => ({ x, y: 4, on: 'bump', when: f => f.c8_yoru && !f.c8_ura, scene: 'c8_buchi' })),
      ],
    },
    yado2: {
      name: 'テメダの宿・2 階', ch: 8, bgm: 'valley', sky: () => 'night',
      grid: ['板板板窓板板板板板', '板寝間間間机間間板', '板間間間間間間間板', '板間間間間間間階板', '板板板板板板板板板'],
      inspect: { 机: '便箋が 1 枚。……最後の 1 行は、まだ書いていない。', 窓: '広間の明かりは、もう消えている。山のふちが、黒く見える。', 寝: '寝ていない。……眠くも、ない。' },
      events: [
        { x: 7, y: 3, on: 'step', warp: { map: 'yado1', x: 2, y: 1, dir: 'right' } },
        { x: 5, y: 2, sprite: 'temeda', when: f => f.c8_hen && !f.c8_neru },
      ],
    },
    hiroma: {
      name: '宿の広間と裏庭', ch: 8, bgm: f => f.c8_hen ? null : 'valley', sky: f => f.c8_hen ? 'night' : null, v8: f => f.c8_ura && !f.c8_urad ? 'b1' : null, v8L: 'b1',
      grid: tiles8(Valley.SIXES.b1, { '#': '垣', '.': '草', E: '草' }, { '3,6': '口', '2,4': '机', '2,5': '机' }, 7),
      onEnter: { flag: 'c8_kara', when: f => f.c8_hen, scene: 'c8_kara' },
      events: [
        { x: 3, y: 6, on: 'step', when: f => f.c8_hen, text: '食堂へ戻る戸だ。' },
      ],
    },
    kusa: {
      name: '草地と宿の庭', ch: 8, bgm: f => f.c8_kane ? 'night' : 'valley', sky: f => f.c8_kane ? 'night' : f.c8_hai ? 'dusk' : null, v8: f => f.c8_kusa && !f.c8_tobira ? 'b2' : null, v8L: 'b2',
      grid: tiles8(Valley.SIXES.b2, { '#': '垣', '.': '草', D: '草', a: '草' }, { '7,9': '階' }),
      events: [
        ...[2, 3, 4].map((y, i) => ({ x: 14, y, on: 'step', when: f => f.c8_hai, warp: { map: 'machi', x: 1, y: 4 + i, dir: 'right' } })),
        { x: 7, y: 9, on: 'bump', when: f => f.c8_hai && !f.c8_kane, text: '宿の戸口だ。……2 階の窓に、黄色い明かりがともっている。' },
        { x: 7, y: 9, on: 'step', when: f => f.c8_kane, warp: { map: 'yado1', x: 13, y: 4, dir: 'left' } },
        { x: 10, y: 8, sprite: 'cart8', on: 'bump', when: f => f.c8_hai && !f.c8_hen, scene: f => f.c8_kuruma ? 'c8_kuruma2' : 'c8_kuruma' },
        { x: 9, y: 9, sprite: 'temeda', on: 'bump', when: f => f.c8_hai && !f.c8_hen, scene: f => f.c8_kuruma ? 'c8_kuruma2' : 'c8_kuruma' },
        { x: 12, y: 9, sprite: 'boka', on: 'bump', when: f => f.c8_kuruma && !f.c8_kane, scene: 'c8_niwa' },
      ],
    },
    saka: {
      name: 'ふちへの坂', ch: 8, bgm: f => f.c8_kane ? null : 'valley', sky: f => f.c8_kane ? 'night' : null, v8: f => f.c8_saka && !f.c8_hai0 ? 'b3' : f.c8_kane && !f.c8_ue ? 'a3' : null, v8L: 'b3',
      grid: tiles8(Valley.SIXES.b3, { '#': '崖', '.': '土', E: '土', D: '土', a: '土', b: '土' }),
      onEnter: { flag: 'c8_saka2', when: f => f.c8_kane, scene: 'c8_saka2' },
      events: [
        ...[10, 11].map(x => ({ x, y: 10, on: 'step', when: f => f.c8_kane, warp: { map: 'machi', x: x + 1, y: 1, dir: 'down' } })),
        ...[10, 11].map(x => ({ x, y: 0, on: 'step', when: f => f.c8_kane, warp: { map: 'muko', x: x - 2, y: 8, dir: 'up' } })),
      ],
    },
    muko: {
      name: '向こう側のふち', ch: 8, bgm: f => f.c8_flo ? 'valley' : null, sky: f => f.c8_flo ? 'dawn' : f.c8_kane ? 'night' : null,
      grid: [
        '崖崖崖崖崖崖崖崖崖崖崖崖崖崖崖崖崖',
        '崖礫礫礫礫礫礫焦焦焦礫礫礫礫礫礫崖',
        '崖礫礫礫礫礫焦焦焦焦焦礫礫礫礫礫崖',
        '崖礫礫礫礫礫礫焦焦焦礫礫礫礫礫礫崖',
        '崖礫礫礫礫礫礫礫礫礫礫礫礫礫礫礫崖',
        '垣垣垣穴垣穴垣垣垣垣垣穴垣穴垣垣垣',
        '崖土土土土土土土土土土土土土土土崖',
        '崖土土土土土土土土土土土土土土土崖',
        '崖崖土土土土土土土土土土土土土崖崖',
        '崖崖崖崖崖崖崖崖土土崖崖崖崖崖崖崖',
      ],
      onEnter: { flag: 'c8_ue', when: f => f.c8_kane, scene: 'c8_ue' },
      // 石垣は、用のあるときだけまたぐ
      passable: { 垣: f => f.c8_hai0 && !f.c8_hai || f.c8_win && !f.c8_yon },
      blockedText: { 垣: f => f.c8_win ? '石垣の外は、空気だ。……今は、中にいよう。' : '低い石垣だ。' },
      // 風穴：昼は栓がしてある。夜、6 人が内側から押し出す。戻した栓は、c8_k の番号で数える
      paint: (g, T, f) => PLUGS.forEach((x, i) => { if (!f.c8_kane || f['c8_k' + i] || f.c8_yon) Sprites.drawChar(g, 'plug8', x * T, 5 * T, T); }),
      paintKey: f => 'p' + PLUGS.map((x, i) => !f.c8_kane || f['c8_k' + i] || f.c8_yon ? 1 : 0).join(''),
      events: [
        ...[8, 9].map(x => ({ x, y: 9, on: 'step', text: '坂へ戻る道だ。……今は、ここでやることがある。' })),
        { x: 8, y: 2, sprite: 'ash8', on: 'bump', when: f => f.c8_hai0 && !f.c8_hai, scene: 'c8_hai' },
        { x: 14, y: 2, sprite: 'aoFire', when: f => f.c8_hai0 && !f.c8_hai || f.c8_kane && !f.c8_fg },
        { x: 6, y: 6, sprite: 'cart8', when: f => f.c8_tm && !f.c8_hai },
        { x: 7, y: 6, sprite: 'temeda', when: f => f.c8_tm && !f.c8_hai },
        { x: 5, y: 7, sprite: 'buchi6', on: 'bump', when: f => f.c8_hai0 && !f.c8_hai, text: ['ブチリチ「見てきて」', 'ブチリチ「わたしたちの、かわりに」'] },
        { x: 8, y: 6, sprite: f => f.c8_win ? 'buchi6b' : 'buchi6', on: 'bump', when: f => f.c8_ue && !f.c8_fg, scene: f => f.c8_win ? 'c8_kesu' : 'c8_sai' },
        // 外に転がっている、栓の石
        ...PLUGS.map((x, i) => ({ x, y: 4, sprite: 'plug8', on: 'bump', plug: i, when: f => f.c8_kane && !f['c8_k' + i] && !f.c8_yon })),
        ...PLUGS.map((x, i) => ({ x, y: 3, sprite: 'mate8', when: f => f.c8_yon && !f.c8_fg && !f['c8_k' + i] })),
        { x: 8, y: 4, sprite: 'phlog', when: f => f.c8_fg && !f.c8_flo },
        { x: 5, y: 7, sprite: f => f.c8_wa ? 'buchi3' : 'buchi6b', on: 'bump', when: f => f.c8_fg && !f.c8_bond, scene: f => f.c8_wa ? 'c8_wa2' : 'c8_wa' },
        { x: 3, y: 7, sprite: 'temeda', on: 'bump', when: f => f.c8_wa && !f.c8_bond, text: 'テメダ「あっちで、待ってるよ。……あんたの番さ」' },
        { x: 11, y: 7, sprite: 'mate8', on: 'bump', when: f => f.c8_fg && !f.c8_bond, scene: f => f.c8_wa ? 'c8_samishi' : 'c8_mada' },
      ],
    },
    // ================= 第 9 章：窒素の抜ける坑道 =================
    // 仕掛けのあるマップ（kaze / atsu / michi3 / kura1 / kura2）の形は、mine.js の配置から作る。v9 は、いま動いている仕掛け、v9L は、終わったあとも描く戸の配置
    // 夜（c9_yoru）から、戸をあけなおす（c9_ake）までは、広場から出られない
    koguchi: {
      name: '坑道の入口', ch: 9, bgm: f => f.c9_deta && !f.c9_flo ? null : 'forest', sky: f => f.c9_deta && !f.c9_flo ? 'dawn' : null,
      grid: [
        'HHHHHH洞HHHHHH',
        'HHHHH,,HHHHHH',
        'T....,,...HHT',
        'T....,,.....T',
        'T....,......T',
        'TTTTT,TTTTTTT',
      ],
      onEnter: { flag: 'c9_iri', when: f => f.c9_go, scene: 'c9_iri' },
      inspect: { H: '切り立った岩だ。' },
      events: [
        { x: 5, y: 5, on: 'bump', when: f => f.c9_deta && !f.c9_flo, text: '（……あの青い人に、言わなきゃいけないことがある）' },
        { x: 5, y: 5, on: 'bump', when: f => f.c9_flo && !f.c9_kuru, text: '（帰る前に、クルチさんにあいさつしよう）' },
        { x: 5, y: 5, on: 'step', when: f => f.c9_kuru && !f.c9_kaeri, scene: 'c9_kaeri' },
        { x: 5, y: 5, on: 'step', when: f => !f.c9_deta || f.c9_kaeri, warp: { map: 'mount', x: 12, y: 15, dir: 'down' } },
        { x: 6, y: 0, on: 'bump', when: f => !f.c9_hakari, text: 'ロジ「乗れ。……はかりだ」' },
        { x: 6, y: 0, on: 'bump', when: f => f.c9_deta && !f.c9_flo, text: '（……あの青い人に、言わなきゃいけないことがある）' },
        { x: 6, y: 0, on: 'step', warp: { map: 'tateana', x: 6, y: 5, dir: 'up' } },
        { x: 4, y: 2, sprite: 'roji', on: 'bump', when: f => !f.c9_yoru || f.c9_deta, text: f => !f.c9_hakari ? 'ロジ「乗れ。……はかりだ」' : f.c9_flo ? 'ロジ「……灯は、返せ。……いや。持っていけ」' : 'ロジ「消えたら、走れ。……風の来る所までだ」' },
        { x: 7, y: 3, sprite: 'scale9', on: 'bump', scene: f => f.c9_hakari ? 'c9_hakari2' : 'c9_hakari' },
        { x: 10, y: 2, sprite: 'phlog', on: 'bump', when: f => f.c9_deta && !f.c9_flo, scene: 'c9_flo' },
        { x: 8, y: 3, sprite: 'acyl', when: f => f.c9_deta && !f.c9_flo },
        { x: 8, y: 4, sprite: 'migu', when: f => f.c9_deta && !f.c9_flo },
      ],
    },
    tateana: {
      name: '縦穴の広場', ch: 9, bgm: f => f.c9_yoru && !f.c9_itta ? null : 'mine', sky: f => f.c9_kie && !f.c9_itta ? 'night' : null,
      grid: ['掘掘掘掘掘掘洞掘掘掘掘掘掘', '掘坑坑坑坑坑坑坑坑坑坑坑掘', '掘坑坑坑坑坑坑坑坑坑坑坑掘', '掘坑坑坑坑坑坑坑坑坑坑坑掘', '洞坑坑坑坑坑坑坑坑坑坑坑掘', '掘坑坑坑坑坑坑坑坑坑坑坑掘', '掘掘掘掘掘掘洞掘掘掘掘掘掘'],
      paint: (g, T, f) => shaft9(g, T, f), paintKey: f => `t${f.c9_shime && !f.c9_ake ? 1 : 0}${f.c9_yu && !f.c9_deta ? 1 : 0}`,
      onEnter: [{ flag: 'c9_tate', when: f => f.c9_hakari, scene: 'c9_tate' }, { flag: 'c9_yu', when: f => f.c9_dia, scene: 'c9_yu' }],
      events: [
        ...[[6, 0], [6, 6], [0, 4]].map(([x, y]) => ({ x, y, on: 'bump', when: f => f.c9_yoru && !f.c9_ake, text: '（いまは、縦穴の戸のことが先だ）' })),
        { x: 6, y: 0, on: 'step', warp: { map: 'kaze', x: 3, y: 5, dir: 'up' } },
        { x: 6, y: 6, on: 'bump', when: f => f.c9_ake && !f.c9_sayo, text: '（帰るのは、ジアゾさんを見つけてからだ）' },
        { x: 6, y: 6, on: 'step', warp: { map: 'koguchi', x: 6, y: 1, dir: 'down' } },
        { x: 0, y: 4, on: 'bump', when: f => !f.c9_yu, text: 'クルチ「そっちは、坑夫の宿だよ。黄色い子のことなら、風の道の先の、ガラスの部屋へお行き」' },
        { x: 0, y: 4, on: 'step', warp: { map: 'yado9', x: 11, y: 3, dir: 'left' } },
        // 見送りの人だかり
        { x: 6, y: 3, sprite: 'kofu', when: f => f.c9_tate && !f.c9_okuri }, { x: 7, y: 3, sprite: 'pair9', when: f => f.c9_tate && !f.c9_nobo },
        { x: 4, y: 3, sprite: 'kofu2', when: f => f.c9_tate && !f.c9_okuri }, { x: 5, y: 4, sprite: 'kofu3', when: f => f.c9_tate && !f.c9_okuri },
        // 縦穴の戸の輪。ロジが、前に立っている
        { x: 8, y: 2, sprite: 'wheel9', on: 'bump', wheel: true, when: f => f.c9_roji && !f.c9_shime || f.c9_b2 && !f.c9_ake },
        { x: 8, y: 2, sprite: 'wheel9', on: 'bump', when: f => !(f.c9_roji && !f.c9_shime || f.c9_b2 && !f.c9_ake), text: '縦穴の戸を動かす、大きな輪だ。戸は、あいている。' },
        { x: 8, y: 3, sprite: 'roji', on: 'bump', when: f => f.c9_yoru && !f.c9_roji, scene: 'c9_roji' },
        { x: 9, y: 2, sprite: f => f.c9_roji && !f.c9_ake ? 'rojiDown' : 'roji', on: 'bump', when: f => f.c9_roji && !f.c9_deta, text: f => f.c9_ake ? 'ロジ「底だ。……あの黄色いのを、たのむ」' : 'ロジ「……閉めるな」' },
        { x: 9, y: 3, sprite: 'kuruchi', on: 'bump', scene: f => f.c9_flo && !f.c9_kuru ? 'c9_kuru' : f.c9_kuru ? 'c9_kuru3' : f.c9_roji && !f.c9_ake ? 'c9_kuru2' : 'c9_kuru1' },
        { x: 3, y: 2, sprite: 'uoru', on: 'bump', when: f => !f.c9_yoru || f.c9_itta, scene: f => f.c9_ake ? 'c9_uoru2' : 'c9_uoru' },
        { x: 2, y: 5, sprite: 'aryl9', on: 'bump', when: f => !f.c9_yoru || f.c9_itta, scene: f => f.c9_ake ? 'c9_aryl2' : 'c9_aryl' },
        { x: 10, y: 5, sprite: 'hof9', on: 'bump', when: f => !f.c9_yoru || f.c9_itta, scene: f => f.c9_ake ? 'c9_hof2' : 'c9_hof' },
        // 戸を閉めた夜：アシル・二人組・ミグ
        { x: 5, y: 3, sprite: 'acyl', when: f => f.c9_shime && !f.c9_kie }, { x: 6, y: 3, sprite: 'pair9', when: f => f.c9_shime && !f.c9_kie }, { x: 7, y: 3, sprite: 'migu', when: f => f.c9_shime && !f.c9_kie },
        // 灯が消えたあと：行けなかった二人組が、戸の下にたまっている
        ...[[4, 2], [5, 2], [6, 2], [7, 2], [4, 3], [5, 3], [6, 3], [7, 3], [4, 1], [5, 1], [6, 1], [7, 1]].map(([x, y]) => ({ x, y, sprite: 'pair9', when: f => f.c9_kie && !f.c9_itta })),
        // 手をつないだ列。いちばん前が、カーボ
        ...[[8, 4, 'kofu'], [8, 5, 'aryl9'], [7, 5, 'kofu2'], [6, 5, 'uoru'], [5, 5, 'kofu3'], [4, 5, 'kofu'], [3, 5, 'hof9'], [2, 5, 'kofu2']].map(([x, y, sprite]) => ({ x, y, sprite, when: f => f.c9_b2 && !f.c9_itta })),
        { x: 3, y: 4, sprite: 'acyl', on: 'bump', when: f => f.c9_b2 && !f.c9_deta || f.c9_flo, text: '（アシルは、ミグと手をつないでいる）' },
        { x: 4, y: 4, sprite: 'migu', on: 'bump', when: f => f.c9_itta && !f.c9_deta || f.c9_flo, text: '（ミグが、小さくうなずく）' },
      ],
    },
    kaze: {
      name: '風の道', ch: 9, bgm: 'mine', v9: f => f.c9_kaze && !f.c9_a1 ? 'a1' : null, v9L: 'a1',
      grid: tiles9(Mine.LAMPS.a1, [[7, 0], [3, 6]]),
      onEnter: { flag: 'c9_kaze', when: f => f.c9_okuri, scene: 'c9_kaze' },
      encounters: { tiles: ['坑'], when: f => f.c9_dia && !f.c9_sayo, enemies: ['c9Eda', 'c9Benz', 'c9Ket'] },
      events: [
        { x: 7, y: 0, on: 'step', warp: { map: 'garasu', x: 5, y: 5, dir: 'up' } },
        { x: 3, y: 6, on: 'step', warp: { map: 'tateana', x: 6, y: 1, dir: 'down' } },
      ],
    },
    garasu: {
      name: 'ガラスの部屋', ch: 9, bgm: f => f.c9_tei ? null : 'mine',
      grid: ['磨磨奥磨磨磨磨磨磨磨磨', '磨滑滑滑滑滑滑滑滑滑磨', '磨滑滑滑滑滑滑滑滑滑磨', '磨硝扇硝硝硝硝硝硝硝磨', '磨滑滑滑滑滑滑滑滑滑磨', '磨滑滑滑滑滑滑滑滑滑磨', '磨磨磨磨磨洞磨磨磨磨磨'],
      paint: (g, T, f) => tally9(g, T, f), paintKey: f => `g${f.c9_sen ? 1 : 0}${f.c9_kabe ? 1 : 0}`,
      onEnter: [{ flag: 'c9_dia', when: f => f.c9_a1, scene: 'c9_dia' }, { flag: 'c9_lv', when: f => f.c9_tei, scene: 'c9_lv' }],
      // ジアゾが出ていったあとは、ガラスの戸も、奥の戸も、あいたまま
      passable: { 扇: f => f.c9_tei, 奥: f => f.c9_tei }, openTile: { 扇: '滑', 奥: '洞' },
      inspect: { 硝: '厚いガラスだ。', 扇: 'ガラスの戸だ。内側から閉まっている。', 磨: '壁に、短い線がびっしり引いてある。5 本ずつ、束になっている。' },
      events: [
        { x: 5, y: 6, on: 'step', warp: { map: 'kaze', x: 7, y: 1, dir: 'down' } },
        { x: 2, y: 0, on: 'step', when: f => f.c9_tei, warp: { map: 'atsu', x: 5, y: 5, dir: 'up' } },
        { x: 5, y: 2, sprite: 'diazoP', when: f => !f.c9_tei },
        ...[4, 5, 6].map(x => ({ x, y: 3, on: 'bump', when: f => f.c9_dia && !f.c9_tei, scene: 'c9_dia2' })),
      ],
    },
    yado9: {
      name: '冷たい坑と、坑夫の宿', ch: 9, bgm: f => f.c9_yak && !f.c9_ake ? 'night' : 'mine',
      grid: ['掘掘掘掘掘掘掘掘掘掘掘掘掘', '掘霜霜霜霜霜掘寝間寝間寝掘', '掘霜霜霜霜霜掘間間間間間掘', '掘霜霜霜霜霜坑間間間間間洞', '掘霜霜霜霜霜掘寝間机間寝掘', '掘掘掘掘掘掘掘掘掘掘掘掘掘'],
      inspect: { 寝: { rest: true, lines: ['坑夫の宿の寝床で、少し眠った。', 'HP が全回復した。（セーブしました）'] }, 机: '坑夫たちの机だ。……カップが、どれも 3 つずつ並んでいる。' },
      events: [
        { x: 12, y: 3, on: 'step', warp: { map: 'tateana', x: 1, y: 4, dir: 'right' } },
        ...[[2, 'acyl'], [3, 'pair9'], [4, 'migu']].map(([x, sprite]) => ({ x, y: 2, sprite, on: 'bump', when: f => !f.c9_yoru, scene: f => f.c9_yak ? 'c9_yak2' : 'c9_yak' })),
      ],
    },
    kura1: { name: 'まっ暗な坑道', ch: 9, bgm: () => null, v9: f => f.c9_te && !f.c9_b1 ? 'b1' : null, grid: tiles9(Mine.LINES.b1), sky: () => 'night', events: [] },
    kura2: { name: 'まっ暗な坑道の奥', ch: 9, bgm: () => null, v9: f => f.c9_b1 && !f.c9_b2 ? 'b2' : null, grid: tiles9(Mine.LINES.b2), sky: () => 'night', events: [] },
    atsu: {
      name: '熱い坑', ch: 9, bgm: 'mine', sky: () => 'hot', v9: f => f.c9_atsu && !f.c9_a2 ? 'a2' : null, v9L: 'a2',
      grid: tiles9(Mine.LAMPS.a2, [[9, 0], [5, 6]]),
      onEnter: { flag: 'c9_atsu', when: f => f.c9_lv, scene: 'c9_atsu' },
      encounters: { tiles: ['坑'], when: f => f.c9_a2 && !f.c9_sayo, enemies: ['c9Dicl', 'c9Nitr', 'c9Brom'] },
      events: [
        { x: 9, y: 0, on: 'step', warp: { map: 'imida', x: 5, y: 3, dir: 'up' } },
        { x: 5, y: 6, on: 'step', warp: { map: 'garasu', x: 2, y: 1, dir: 'down' } },
      ],
    },
    imida: {
      name: 'イミダの部屋の前', ch: 9, bgm: () => null,
      grid: ['掘掘掘掘掘掘洞掘掘掘掘', '掘暗暗暗暗坑坑坑坑坑掘', '掘暗暗暗暗坑坑寝寝寝掘', '掘暗暗暗暗坑坑坑坑坑掘', '掘掘掘掘掘洞掘掘掘掘掘'],
      onEnter: { flag: 'c9_imi', when: f => f.c9_a2, scene: 'c9_imi' },
      inspect: { 寝: '助けられた坑夫が、毛布をかけられて眠っている。……息は、している。' },
      events: [
        { x: 5, y: 4, on: 'step', warp: { map: 'atsu', x: 9, y: 1, dir: 'down' } },
        { x: 6, y: 0, on: 'step', warp: { map: 'michi3', x: 1, y: 7, dir: 'up' } },
        { x: 3, y: 2, sprite: 'imida' },
        ...[1, 2, 3].map(y => ({ x: 4, y, on: 'bump', text: ['イミダ「息をしないからね。ひとりだし、静かでいいよ」', '（ここから先は、風が一度も届いたことのない部屋だ。灯が、すぐに小さくなる）'] })),
        ...[7, 8, 9].map(x => ({ x, y: 2, sprite: 'neru9' })),
      ],
    },
    michi3: {
      name: '発破場への道', ch: 9, bgm: 'mine', v9: f => f.c9_a3in && !f.c9_a3 ? 'a3' : null, v9L: 'a3',
      grid: tiles9(Mine.LAMPS.a3, [[9, 0], [1, 8]]),
      onEnter: { flag: 'c9_a3in', when: f => f.c9_imi, scene: 'c9_a3in' },
      events: [
        { x: 9, y: 0, on: 'step', warp: { map: 'happa', x: 6, y: 7, dir: 'up' } },
        { x: 1, y: 8, on: 'step', warp: { map: 'imida', x: 6, y: 1, dir: 'down' } },
      ],
    },
    happa: {
      name: '発破場', ch: 9, bgm: () => null,
      grid: ['掘掘掘掘掘掘掘掘掘掘掘掘掘', '掘粗粗晶粗粗粗粗粗晶粗粗掘', '掘粗粗粗粗滑滑滑粗粗粗粗掘', '掘晶粗粗粗滑滑滑粗粗粗晶掘', '掘粗粗粗粗滑滑滑粗粗粗粗掘', '掘粗粗粗粗粗粗粗粗粗粗粗掘', '掘粗粗硝硝硝硝硝硝硝粗粗掘', '掘粗粗粗粗粗粗粗粗粗粗粗掘', '掘掘掘掘掘掘洞掘掘掘掘掘掘'],
      onEnter: { flag: 'c9_happa', when: f => f.c9_a3, scene: 'c9_happa' },
      inspect: { 晶: '透明な石が、光っている。……ダイヤモンドだ。', 硝: 'ガラスのついたてだ。' },
      events: [
        { x: 6, y: 8, on: 'bump', when: f => f.c9_karui && !f.c9_sayo, text: '（ジアゾさんを、ひとりにはできない）' },
        { x: 6, y: 8, on: 'step', warp: { map: 'michi3', x: 9, y: 1, dir: 'down' } },
        { x: 6, y: 3, sprite: 'diazo', on: 'bump', when: f => !f.c9_karui, scene: 'c9_sai' }, { x: 7, y: 3, sprite: 'pair9', on: 'bump', when: f => !f.c9_karui, scene: 'c9_sai' },
        ...[3, 4, 5, 6, 7, 8, 9].map(x => ({ x, y: 6, on: 'bump', when: f => !f.c9_karui, scene: 'c9_sai' })),
        { x: 4, y: 3, sprite: 'box9' }, { x: 8, y: 3, sprite: 'box9' },
        // カーボがとなりに座っているあいだ、仲間たちは、ついたての裏で手をのばしている
        { x: 5, y: 7, sprite: 'boka', when: f => f.c9_karui && !f.c9_sayo },
        // 二人組が抜けたあと
        { x: 8, y: 4, sprite: 'diazoC', on: 'bump', when: f => f.c9_karui && !f.c9_sayo, scene: 'c9_ushiro' },
        { x: 10, y: 5, sprite: 'pair9', when: f => f.c9_karui && !f.c9_sayo },
      ],
    },
    // ---- 第 10 章：燃える空 ----（配置：CarbonRPG-story/design/ch10.html と ch10-act.html）
    todai: {
      name: '灯台の中', ch: 10, bgm: f => f.c10_yoru && !f.c10_boss ? 'sora' : 'port',
      grid: ['#############', '#窓q窓q窓q窓q窓q窓#', '#qqqqqqqqqqq#', '#qqqqqqqqq<<#', '#qqqqqqqqq<<#', '#qqqqqqqqqqq#', '#>qqqqqqqqqq#', '######D######'],
      inspect: { 窓: f => f.c10_boss ? '海が見える。沖は、しずかだ。' : f.c10_yoru ? '窓の外が、真昼より明るい。桟橋の先が、燃えている。' : '沖の空が、青く燃えている。' },
      onEnter: { flag: 'c10_nige', when: f => f.c10_yoru && !f.c10_boss, scene: 'c10_nige' },
      events: [
        { x: 6, y: 7, on: 'bump', when: f => f.c10_yoru && !f.c10_deru, text: '（外は、火の海だ。いまは、出られない）' },
        { x: 6, y: 7, on: 'step', warp: { map: 'port', x: 25, y: 21, dir: 'down' } },
        { x: 1, y: 6, on: 'bump', when: f => f.c10_yoru && !f.c10_boss, text: '（地下は、荷物でいっぱいだ）' },
        { x: 1, y: 6, on: 'step', warp: { map: 'tika10', x: 9, y: 2, dir: 'down' } },
        { x: 10, y: 4, sprite: 'boka', on: 'bump', when: f => f.c10_yoru && !f.c10_kai, scene: 'c10_kai' },
        ...[[10, 3], [11, 3], [10, 4], [11, 4]].map(([x, y]) => ({ x, y, on: 'bump', text: '上は、灯のある部屋だ。いまは、上がる用はない。' })),
        // 夜：町の人の避難所
        ...[[3, 2, 'director', 'c10_yo_incho'], [2, 2, 'kidA', 'c10_yo_mina'], [4, 2, 'kidB', 'c10_yo_toto'], [8, 2, 'thief', 'c10_yo_enolas'], [3, 5, 'sui', 'c10_yo_sui'], [4, 5, 'sui', 'c10_yo_sui'], [9, 5, 'prof', 'c10_yo_prof'],
          [7, 6, 'grignard', 'c10_iku'], [6, 2, 'granny', 'c10_yo_machi'], [1, 3, 'innkeeper', 'c10_inn'], [10, 1, 'otsu', 'c10_yo_otsu']]
          .map(([x, y, sprite, scene]) => ({ x, y, sprite, on: 'bump', when: f => f.c10_yoru && !f.c10_yugata && !f.c10_boss && !(sprite === 'sui' && f.c10_misaki) && !(sprite === 'otsu' && f.c10_deru) && !(sprite === 'grignard' && f.c10_deru), scene: scene === 'c10_iku' ? f => f.c10_kai ? 'c10_iku' : 'c10_yo_guri' : scene })),
      ],
    },
    tika10: {
      name: '灯台の地下', ch: 10, bgm: () => 'mirror',
      grid: ['###########', '#棚棚棚q棚棚棚q<#', '#qqqqqqqqq#', '#qqq秤秤秤qqq#', '#qqqqqqqqq#', '#qqqqqqqqq#', '###########'],
      onEnter: { flag: 'c10_tika', when: f => f.c10_pier && !f.c10_boss, scene: 'c10_tika' },
      inspect: { 棚: f => f.c10_otsu ? '灯台守の瓶が並んでいる。' : '棚に、灯台守がためした瓶が 4 本。大きな天びんで、くらべてみよう。' },
      events: [
        { x: 9, y: 1, on: 'step', warp: { map: 'todai', x: 2, y: 6, dir: 'right' } },
        ...[4, 5, 6].flatMap(x => [{ x, y: 3, on: 'bump', jar: true, when: f => f.c10_tika && !f.c10_otsu }, { x, y: 3, on: 'bump', when: f => !(f.c10_tika && !f.c10_otsu), text: '大きな天びんだ。よく磨かれている。' }]),
        { x: 7, y: 4, sprite: 'prof', on: 'bump', when: f => f.c10_tika && !f.c10_yoru, scene: f => f.c10_otsu ? 'c10_prof2' : 'c10_prof1' },
        { x: 8, y: 2, sprite: 'keeper', on: 'bump', when: f => f.c10_pier && !f.c10_yoru, scene: f => f.c10_otsu ? 'c10_keeper2' : 'c10_keeper1' },
        { x: 3, y: 4, sprite: 'otsu', on: 'bump', when: f => f.c10_otsu && !f.c10_yoru, scene: 'c10_otsu2' },
      ],
    },
    // 港の東のはしと、峠のあいだ。左から入って、上へのぼる
    fumoto: {
      name: '黒い峠のふもと', ch: 10, out: () => '黒', bgm: f => f.c10_boss ? 'port' : 'sora', sky: f => f.c10_boss ? null : 'aoyoru', ao: f => f.c10_boss ? null : true,
      grid: ['黒黒黒黒道黒黒', '黒黒枯道道枯黒', '道道道道道枯黒', '黒枯枯道枯枯黒', '黒黒黒黒黒黒黒'],
      events: [
        { x: 0, y: 2, on: 'step', warp: { map: 'port', x: 30, y: 13, dir: 'left' } }, { x: 4, y: 0, on: 'step', warp: low10(0) },
        { x: 2, y: 1, sprite: 'sign', on: 'bump', text: '（木の札）「この先、黒い峠。小屋と、茶屋あり」' },
      ],
    },
    touge1: act10(0, '黒い峠・せまい道', { map: 'fumoto', x: 4, y: 1, dir: 'down' }, low10(1), {
      onEnter: { flag: 'c10_i1', when: f => f.ch10 && !f.c10_f1, scene: 'c10_i1' }, encounters: { tiles: ['枯'], when: f => f.c10_chaya && !f.c10_umi, enemies: ['c10Susu', 'c10Sumi'] },
    }),
    touge2: act10(1, '黒い峠・三つの小屋', high10(0), low10(2), {
      onEnter: { flag: 'c10_i2', when: f => f.ch10 && !f.c10_f2, scene: 'c10_i2' }, encounters: { tiles: ['枯'], when: f => f.c10_chaya && !f.c10_umi, enemies: ['c10Susu', 'c10Sumi'] },
    }),
    touge3: act10(2, '黒い峠・茶屋の前', high10(1), { map: 'chaya', x: 1, y: 5, dir: 'up' }, {
      onEnter: { flag: 'c10_i3', when: f => f.ch10 && !f.c10_f3, scene: 'c10_i3' }, encounters: { tiles: ['枯'], when: f => f.c10_chaya && !f.c10_umi, enemies: ['c10Susu', 'c10Sumi'] },
    }),
    chaya: {
      name: '峠の茶屋', ch: 10, out: () => '黒', bgm: f => f.c10_boss ? 'port' : 'sora', sky: f => f.c10_boss ? null : 'aoyoru',
      grid: ['黒黒黒黒黒黒黒黒黒道黒', '黒RRRRRRR道道黒', '黒W間火間机間W道道黒', '黒W間間間間間W道道黒', '黒WWWDWWW道道黒', '黒道道道道道道道道道黒', '黒道黒黒黒黒黒黒黒黒黒'],
      onEnter: { flag: 'c10_chaya', when: f => f.c10_f3 && !f.c10_boss, scene: 'c10_chaya' },
      encounters: { tiles: ['道'], when: f => f.c10_f4 && !f.c10_umi, enemies: ['c10Susu', 'c10Sumi', 'c10CO'] },
      inspect: { 火: { rest: true, lines: ['かまどの火にあたって、少し休んだ。', 'HP が全回復した。（セーブしました）'] }, 机: '湯気の立つ湯のみが、並んでいる。' },
      events: [
        { x: 1, y: 6, on: 'step', warp: high10(2) }, { x: 9, y: 0, on: 'step', warp: low10(3) },
        { x: 6, y: 3, sprite: 'kami10', on: 'bump', scene: f => f.c10_boss ? 'c10_kami_end' : 'c10_kami' },
        { x: 2, y: 3, sprite: 'tabi', on: 'bump', text: '旅の人「……ああ。生き返る」' },
        { x: 8, y: 2, sprite: 'otsu', on: 'bump', when: f => f.c10_chaya && !f.c10_ue, text: 'オーツ「僕らは、ここでいいよ。……かまどには、近づかないほうが、いいから」' },
      ],
    },
    saki1: act10(3, '茶屋の先・火をもらう', { map: 'chaya', x: 9, y: 1, dir: 'down' }, low10(4), {
      onEnter: { flag: 'c10_i4', when: f => f.ch10 && !f.c10_f4, scene: 'c10_i4' }, encounters: { tiles: ['枯'], when: f => f.c10_ue && !f.c10_umi, enemies: ['c10Sumi', 'c10CO'] },
    }),
    saki2: act10(4, '茶屋の先・三つのかまど', high10(3), { map: 'ue10', x: 2, y: 4, dir: 'up' }, {
      onEnter: { flag: 'c10_i5', when: f => f.ch10 && !f.c10_f5, scene: 'c10_i5' }, encounters: { tiles: ['枯'], when: f => f.c10_ue && !f.c10_umi, enemies: ['c10Sumi', 'c10CO'] },
    }),
    ue10: {
      name: '峠の上', ch: 10, out: () => '黒', bgm: f => f.c10_boss ? 'valley' : 'sora', sky: f => f.c10_boss ? null : 'aoyoru', ao: f => f.c10_boss ? null : true,
      grid: ['黒黒黒黒黒黒黒黒黒黒黒', '黒道道道道道道道道道黒', '黒道道道道道道道道道黒', '黒道道道道道道道道道道', '黒道道道道道道道道道黒', '黒黒道黒黒黒黒黒黒黒黒'],
      onEnter: { flag: 'c10_ue', when: f => f.c10_f5 && !f.c10_boss, scene: 'c10_ue' },
      encounters: { tiles: ['道'], when: f => f.c10_graf && !f.c10_umi, enemies: ['c10Sumi', 'c10CO', 'c10OH'] },
      events: [
        { x: 2, y: 5, on: 'step', warp: high10(4) }, { x: 10, y: 3, on: 'step', warp: { map: 'misaki10', x: 1, y: 1, dir: 'right' } },
        { x: 3, y: 1, sprite: 'rojiDaiya', on: 'bump', when: f => f.c10_f5 && !f.c10_uma, scene: f => f.c10_graf ? 'c10_daiya2' : 'c10_daiya1' },
        { x: 9, y: 3, sprite: 'grafa', on: 'bump', when: f => !f.c10_graf, scene: 'c10_graf' },
        { x: 9, y: 4, sprite: 'grafa', on: 'bump', when: f => f.c10_graf && !(f.c10_uma && !f.c10_boss), scene: f => f.c10_boss ? 'c10_yu_grafa' : 'c10_graf2' },
      ],
    },
    misaki10: {
      name: '岬', ch: 10, out: (x, y) => x < 5 && y < 5 ? '黒' : '~', bgm: f => f.c10_boss ? 'valley' : 'sora', sky: f => f.c10_boss ? null : 'aoyoru', ao: f => f.c10_boss ? null : true,
      grid: ['黒黒黒黒黒....~~', '道道.......~~', '黒.......pp~', '黒.......~~~', '黒黒.....~~~~', '~~~~~~~~~~~'],
      onEnter: { flag: 'c10_misaki', when: f => f.c10_graf && !f.c10_boss, scene: 'c10_misaki' },
      encounters: { tiles: ['.'], when: f => f.c10_note && !f.c10_umi, enemies: ['c10OH', 'c10O3', 'c10Aba'] },
      events: [
        { x: 0, y: 1, on: 'step', warp: { map: 'ue10', x: 9, y: 3, dir: 'left' } },
        { x: 8, y: 2, on: 'bump', when: f => !f.c10_kane, text: '（グリニャの船は、まだ来ていない）' },
        { x: 8, y: 2, on: 'bump', when: f => f.c10_boss, text: '（船は、もう港へ帰った）' },
        { x: 8, y: 2, on: 'step', when: f => f.c10_umi, warp: { map: 'koori', x: 5, y: 3, dir: 'up' } },
        { x: 8, y: 2, on: 'step', when: f => !f.c10_umi, scene: 'c10_fune' },
        { x: 9, y: 2, sprite: 'boat', when: f => f.c10_kane && !f.c10_boss },
        { x: 4, y: 2, sprite: 'boka', on: 'bump', when: f => f.c10_misaki && !f.c10_note, scene: 'c10_note' },
        { x: 7, y: 0, sprite: 'otsu', on: 'bump', when: f => f.c10_misaki && !f.c10_umi, scene: f => f.c10_kane ? 'c10_mi_otsu2' : 'c10_mi_otsu' },
        { x: 2, y: 3, sprite: 'sui', on: 'bump', when: f => f.c10_note && !f.c10_umi, scene: f => f.c10_kane ? 'c10_mi_sui' : 'c10_kane' }, { x: 3, y: 3, sprite: 'sui', on: 'bump', when: f => f.c10_note && !f.c10_umi, scene: f => f.c10_kane ? 'c10_mi_sui' : 'c10_kane' },
        // 終わったあと
        { x: 4, y: 3, sprite: 'antimon', on: 'bump', when: f => f.c10_boss, scene: 'c10_sb_end' },
      ],
    },
    koori: {
      name: '氷のふち', ch: 10, out: () => '~', bgm: f => f.c10_uma ? 'harbor' : 'sora', sky: f => f.c10_uma ? 'dawn' : 'aoyoru', ao: f => f.c10_uma ? null : true,
      grid: ['~~~凍凍凍凍凍~~~', '~~凍凍凍凍凍凍凍~~', '~~凍凍凍凍凍凍凍~~', '~~~凍凍凍凍凍~~~', '~~~~ppp~~~~', '~~~~~~~~~~~'],
      encounters: { tiles: ['凍'], when: f => f.c10_ko && !f.c10_f7, enemies: ['c10OH', 'c10O3', 'c10Aba'] },
      events: [
        { x: 5, y: 0, on: 'bump', when: f => f.c10_uma, text: '（炎のあった所は、しずかな海に戻っている）' },
        { x: 5, y: 0, on: 'step', warp: low10(5) },
        { x: 5, y: 4, on: 'bump', when: f => f.c10_uma, text: '（まだ、話がすんでいない）' },
        { x: 5, y: 4, on: 'step', warp: { map: 'misaki10', x: 7, y: 2, dir: 'left' } },
        { x: 6, y: 4, sprite: 'grignard', on: 'bump', when: f => f.c10_umi && !f.c10_yugata, scene: f => f.c10_uma ? 'c10_asa_guri' : 'c10_ko_guri' }, { x: 4, y: 4, sprite: 'boat', when: f => f.c10_umi && !f.c10_yugata },
        ...[2, 3, 4, 5, 6, 7, 8].map(x => ({ x, y: 1, on: 'step', when: f => !f.c10_ko, scene: 'c10_ko' })),
        { x: 1, y: 2, sprite: 'silverBoat2', when: f => !f.c10_uma }, { x: 2, y: 2, sprite: 'antimon', on: 'bump', when: f => !f.c10_uma, scene: 'c10_ko_sb' },
        { x: 4, y: 1, sprite: 'korikko', on: 'bump', text: '（氷の中で、小さな子が眠っている）' }, { x: 8, y: 2, sprite: 'korikko', on: 'bump', text: '（氷の中で、小さな子が眠っている）' },
        // 朝
        { x: 5, y: 1, sprite: 'phlogW', on: 'bump', when: f => f.c10_uma, scene: 'c10_mata' },
        { x: 2, y: 1, sprite: 'shizuku', on: 'bump', when: f => f.c10_uma, text: 'しずくの子「下だ！」' }, { x: 2, y: 2, sprite: 'shizuku', on: 'bump', when: f => f.c10_uma, text: 'しずくの子「下だねえ！」' },
      ],
    },
    umi1: act10(5, '燃える氷の海・うすい氷', { map: 'koori', x: 5, y: 1, dir: 'down' }, low10(6), {
      onEnter: { flag: 'c10_i6', when: f => f.ch10 && !f.c10_f6, scene: 'c10_i6' },
    }),
    umi2: act10(6, '燃える氷の海・青い火の中', high10(5), { map: 'mannaka', x: 6, y: 5, dir: 'up' }, {
      onEnter: { flag: 'c10_i7', when: f => f.ch10 && !f.c10_f7, scene: 'c10_i7' },
    }),
    mannaka: {
      name: '炎の真ん中', ch: 10, out: () => '炎', bgm: () => null, sky: () => 'ao',
      grid: ['炎炎炎炎炎炎炎炎炎炎炎炎炎', '炎炎炎炎凪凪凪凪凪炎炎炎炎', '炎炎凪凪凪凪凪凪凪凪凪炎炎', '炎凪凪凪凪凪凪凪凪凪凪凪炎', '炎炎凪凪凪凪凪凪凪凪凪炎炎', '炎炎炎炎凪凪凪凪凪炎炎炎炎', '炎炎炎炎炎炎凪炎炎炎炎炎炎'],
      onEnter: { flag: 'c10_man', when: f => f.c10_f7, scene: 'c10_man' },
      blockedText: { 炎: '青い炎の壁だ。熱くて、近づけない。' },
      events: [
        { x: 6, y: 6, on: 'bump', when: f => f.c10_katta, text: '（まだ、聞いていないことがある）' },
        { x: 6, y: 6, on: 'step', warp: high10(6) },
        { x: 6, y: 2, sprite: f => f.c10_katta ? 'phlogS' : 'phlog', on: 'bump', scene: f => f.c10_katta ? 'c10_kiku' : 'c10_tataka' },
        { x: 3, y: 4, sprite: 'otsu', on: 'bump', when: f => f.c10_katta, text: 'オーツ「……来たよ。自分で」' },
        { x: 9, y: 4, sprite: 'sui', on: 'bump', when: f => f.c10_katta, text: 'スイ「わたしたちも、ここにいます」' }, { x: 10, y: 4, sprite: 'sui', on: 'bump', when: f => f.c10_katta, text: 'スイ「わたしたちも、ここにいます」' },
      ],
    },
  };

  // ---- 第 10 章：港のようす ----（朝 → 昼 → 夕方 → 夜 → 次の日の夕方。港の外へは、章が終わるまで出ない）
  {
    const P = MAPS.port, on = f => f.ch10 && !f.c10_boss, yoru = f => on(f) && f.c10_yoru && !f.c10_yugata, yu = f => on(f) && f.c10_yugata, hiru = f => on(f) && !f.c10_yoru;
    // 章のあいだの台詞：もとからいる人たち（夜と、次の日の夕方は、いない）
    const SAY = { kidA: f => f.c10_sui ? 'c10_mina' : 'c10_kids0', kidB: f => f.c10_sui ? 'c10_toto2' : 'c10_kids0', director: 'c10_incho', menthone: 'c10_menthone', methylBoss: 'c10_methyl', granny: 'c10_granny', twins: 'c10_twins', thief: 'c10_enolas', grignard: 'c10_guri', innkeeper: 'c10_inn' };
    for (const e of P.events) {
      if (e.sprite && SAY[e.sprite]) {
        const w = e.when, s = e.scene, me = e.sprite, t = SAY[me];
        e.when = f => (!w || w(f)) && !yoru(f) && !(yu(f) && me !== 'innkeeper') && !(me === 'grignard' && on(f) && !f.c10_pier);
        e.scene = f => on(f) ? (typeof t === 'function' ? t(f) : t) : f.c10_boss && me === 'kidA' ? 'c10_mina_end' : f.c10_boss && me === 'kidB' ? 'c10_toto_end' : typeof s === 'function' ? s(f) : s;
      } else if (e.x === 25 && e.y === 20) { const w = e.when; e.when = f => (!f.ch10 || on(f) && (!f.c10_pier || f.c10_yugata)) && w(f); }
    }
    const HOUSE = [[4, 3], [12, 3], [20, 3]];
    P.events.unshift(
      { x: 0, y: 5, on: 'step', when: f => yu(f) && f.c10_toto, scene: 'c10_kaeri' }, { x: 0, y: 5, on: 'bump', when: f => yu(f) && !f.c10_toto, text: '（帰る前に、トトと話そう）' },
      { x: 0, y: 5, on: 'bump', when: f => on(f) && !yu(f), text: '（いまは、港をはなれられない）' }, { x: 0, y: 13, on: 'bump', when: on, text: '（いまは、港をはなれられない）' },
      ...HOUSE.map(([x, y]) => ({ x, y, on: 'bump', when: yoru, text: '（だれもいない。みんな、灯台へ逃げている）' })),
      ...HOUSE.slice(0, 2).map(([x, y]) => ({ x, y, on: 'bump', when: yu, text: '（みんな、浜のかまどに集まっている）' })),
      { x: 4, y: 3, on: 'bump', when: hiru, scene: 'c10_incho' }, { x: 20, y: 3, on: 'bump', when: on, scene: 'c10_inn' },
      { x: 31, y: 13, on: 'step', when: f => f.c10_deru && !yu(f), warp: { map: 'fumoto', x: 1, y: 2, dir: 'right' } }, { x: 31, y: 13, on: 'bump', when: yu, text: '（峠は、もう越えてきた。いまは、港にいよう）' },
      // 灯台：港の人に場所を借りてから、あいている
      { x: 25, y: 20, on: 'step', when: f => f.c10_boss || f.c10_pier && !f.c10_yugata, warp: { map: 'todai', x: 6, y: 6, dir: 'up' } },
      { x: 23, y: 20, sprite: 'keeper', on: 'bump', when: f => !!f.c10_boss, scene: 'c10_keeper_end' },
      { x: 19, y: 12, sprite: 'keeper', on: 'bump', when: f => on(f) && !f.c10_pier, scene: 'c10_keeper0' },
      // 風船屋のスイたち・桟橋の人・海の上のフロギストン
      ...[9, 10].map(x => ({ x, y: 13, sprite: 'sui', on: 'bump', when: hiru, scene: f => f.c10_otsu ? 'c10_sui3' : f.c10_sui ? 'c10_sui2' : 'c10_sui' })),
      { x: 6, y: 15, sprite: 'crowdA', on: 'bump', when: hiru, scene: f => f.c10_pier ? 'c10_hito2' : 'c10_hito' },
      { x: 6, y: 20, sprite: 'phlog', when: hiru },
      ...[6, 7].flatMap(x => [{ x, y: 17, on: 'step', when: f => hiru(f) && f.c10_sui && !f.c10_pier, scene: 'c10_pier' }, { x, y: 17, on: 'step', when: f => hiru(f) && f.c10_otsu, scene: 'c10_kotaeru' }]),
      ...[[1, 22], [3, 21], [10, 22], [13, 21], [16, 22], [18, 20], [31, 21], [30, 23]].map(([x, y]) => ({ x, y, sprite: 'aoFire', when: hiru })),
      // 夜：桟橋が燃えている
      ...[[6, 17], [7, 17], [6, 18], [7, 18], [6, 16], [7, 16]].map(([x, y]) => ({ x, y, sprite: 'aoFire', on: 'bump', when: yoru, text: '（桟橋が、燃えている）' })),
      ...[[1, 18], [3, 16], [4, 20], [9, 19], [11, 21], [14, 18], [16, 20], [18, 16], [22, 23], [28, 16], [31, 19], [30, 22], [2, 22], [9, 16]].map(([x, y]) => ({ x, y, sprite: 'aoFire', when: yoru })),
      { x: 5, y: 13, sprite: 'tempo', on: 'bump', when: yoru, scene: 'c10_yo_tempo' }, { x: 6, y: 13, sprite: 'n2keeper', on: 'bump', when: yoru, scene: 'c10_yo_kura' }, { x: 8, y: 13, sprite: 'toko', on: 'bump', when: yoru, scene: 'c10_yo_toko' },
      // 次の日の夕方：桟橋の先は、焼け落ちている。浜に、大きなかまど
      ...[6, 7].map(x => ({ x, y: 17, on: 'bump', when: yu, text: '（桟橋の先は、焼け落ちている）' })),
      ...[[15, 12, 'kamado10', 'c10_yu_kama'], [14, 12, 'kidB', 'c10_toto'], [14, 10, 'kidA', 'c10_yu_mina'], [16, 10, 'director', 'c10_yu_incho'], [17, 12, 'neru10', 'c10_yu_neru'], [6, 15, 'thief', 'c10_yu_enolas'], [6, 16, 'achiralOpen', 'c10_yu_achiral'],
        [12, 15, 'grignard', 'c10_yu_guri'], [12, 16, 'shizuku', 'c10_yu_shizu'], [13, 16, 'shizuku', 'c10_yu_shizu'], [19, 10, 'n2keeper', 'c10_yu_kura'], [20, 10, 'n2keeper2', 'c10_yu_kura'], [18, 8, 'rojiDaiya', 'c10_yu_daiya'], [21, 8, 'grafa', 'c10_yu_grafa'], [11, 10, 'granny', 'c10_yu_machi']]
        .map(([x, y, sprite, scene]) => ({ x, y, sprite, on: 'bump', when: yu, scene: scene === 'c10_toto' ? f => f.c10_toto ? 'c10_toto3' : 'c10_toto' : scene })),
    );
    P.bgm = f => yoru(f) ? 'sora' : f.night ? 'night' : 'port';
    P.sky = f => !on(f) ? null : yu(f) ? 'dusk' : yoru(f) ? 'aoyoru' : f.c10_otsu ? 'aodusk' : 'ao';
    P.ao = f => on(f) && !yu(f);
    P.paintKey = f => yu(f) ? 'yu' : '';
    P.paint = (g, T, f) => { if (!yu(f)) return; g.fillStyle = '#1d4f86'; g.fillRect(6 * T, 17 * T, 2 * T, 2 * T); g.fillStyle = '#2a1d18'; for (const [x, w, h] of [[6.1, 0.3, 0.5], [6.6, 0.25, 0.3], [7.2, 0.3, 0.6], [7.65, 0.25, 0.35]]) g.fillRect(x * T, 17 * T, w * T, h * T); };
  }

  return { MAPS, PLUGS, pillarsLit, goalOf, EXTRACT, CHAIN, SLOPE, RAFT, RAFTS, LAMP };
})();
