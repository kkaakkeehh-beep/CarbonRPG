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
  function goalOf(f, here) {
    if (!f.started) return null;
    if (here && f.ch3 && !f.c3_boss && MAPS[here] && MAPS[here].ch !== 3) return G('グリニャの船で、王国へ戻る', ['port', 12, 15]);
    // 第 3 章のあと、王国に残っているときは、まず船で港へ戻る
    if (here && f.clear3 && !f.c4_boss && MAPS[here] && MAPS[here].ch === 3) return G('グリニャの船で、港へ戻る', ['shore', 12, 17]);
    // いまの章。前の章の記録が欠けていても（古いセーブなど）、先の章の記録を優先して、前の章の目的に戻らない
    const stage = (f.clear4 || f.ch5 || f.clear5 || f.ch6) ? 5 : (f.clear3 || f.ch4) ? 4 : (f.ch3 || f.c2_boss || f.clear2) ? 3 : (f.clear || f.ch2 || f.c2_arrive) ? 2 : 1;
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
    if (!f.c5_boss && !f.clear5 && !f.ch6) {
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
    if (!f.ch6) return f.clear5 ? G('研究所へ戻る（第 6 章が始まる）', ['town', 5, 11], ['lab', 5, 3]) : null;
    if (!f.c6_boss) {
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
      onEnter: [{ flag: 'ch6', when: f => f.clear5, scene: 'c6_start' }, { flag: 'c6_tempo', when: f => f.c6_elder, scene: 'c6_tempo' }],
      night6: true,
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
        { x: 5, y: 3, sprite: 'prof', on: 'bump', when: f => !f.ch5 || f.c5_boss, scene: f => f.c6_boss ? 'lab_prof_c6end' : f.c6_peruo1 ? 'lab_prof_c6c' : f.c6_tempo ? 'lab_prof_c6b' : f.ch6 ? 'lab_prof_c6' : f.c5_boss ? 'lab_prof_c5end' : f.clear4 ? 'c5_start' : f.c4_boss ? 'lab_prof_c4end' : f.ch4 ? 'lab_prof_c4' : f.clear3 ? 'c4_start' : f.c3_boss ? 'lab_prof_c3end' : f.ch3 ? 'lab_prof_c3' : f.c2_boss ? 'lab_prof_c2end' : f.clear ? 'lab_prof3' : f.elder ? 'lab_prof2' : 'lab_prof' },
        { x: 5, y: 8, on: 'step', warp: { map: 'town', x: 5, y: 12, dir: 'down' } },
        { x: 2, y: 1, on: 'step', when: f => f.ch5, warp: { map: 'gesui', x: 5, y: 1, dir: 'down' } },
        // 第 5 章：地下へ行っているあいだ、灯台守とグリニャが研究所で待っている
        { x: 8, y: 3, sprite: 'keeper', on: 'bump', when: f => (f.clear4 || f.ch5) && !f.c5_boss, scene: 'c5_lab_keeper' },
        { x: 9, y: 3, sprite: 'grignard', on: 'bump', when: f => (f.clear4 || f.ch5) && !f.c5_boss, scene: 'c5_lab_grignard' },
        { x: 8, y: 4, sprite: 'ketohNoMono', when: f => f.clear4 && !f.ch5 },
        { x: 9, y: 6, sprite: 'achiralOpen', when: f => f.clear4 && !f.ch5 },
        // 第 5 章のあと：窓辺のボーカ。ベッドのそばの封筒（続編への伏線）
        { x: 7, y: 6, sprite: 'boka', on: 'bump', when: f => f.c5_boss, scene: f => f.c6_boss ? 'c6_lab_boka_end' : f.ch6 ? 'c6_lab_boka' : 'c5_lab_boka' },
        // 第 6 章：長老に会ったあとで戻ると、教授の机のそばにテンポがいる。章のあとも、研究所に残っている
        { x: 4, y: 3, sprite: 'tempo', on: 'bump', when: f => (f.c6_elder && !f.c6_tempo) || f.c6_boss, scene: 'c6_lab_tempo_end' },
        { x: 10, y: 2, sprite: 'letter', on: 'bump', when: f => f.c5_boss, scene: 'c5_epi_letter' },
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
        { x: 9, y: 8, sprite: 'glucose', on: 'bump', when: f => f.c5_boss, scene: 'c5_epi_glucose' },
        { x: 3, y: 12, sprite: 'shop', on: 'bump', shop: true },
        { x: 21, y: 5, on: 'step', eastGate: true },
        { x: 3, y: 11, sprite: 'sign', on: 'bump', text: '購買部　コーヒー・エナジードリンク・参考書あります' },
        // 第 6 章：薬草屋のトコ（小道へ出かけているあいだは、店にいない）と、菓子屋のおばあさん
        { x: 15, y: 11, sprite: 'toko', on: 'bump', when: f => f.ch6 && (!f.c6_toko || f.c6_boss), scene: f => f.c6_boss ? 'c6_toko_end' : f.c6_tempo ? 'c6_toko' : 'c6_toko_early' },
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
        'TssssssssssssssssssssssssssssssT',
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
      passable: { G: f => f.night },
      blockedText: { G: () => '倉庫街の門は閉まっている。夜にならないと開かないようだ。' },
      events: [
        { x: 0, y: 5, on: 'step', warp: { map: 'town', x: 20, y: 5, dir: 'left' } },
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
        { x: 12, y: 15, sprite: 'grignard', on: 'bump', when: f => (!f.night || f.ch3) && !((f.clear4 || f.ch5) && !f.c5_boss), scene: f => f.ch3 ? 'c3_ferry' : f.c2_boss ? 'c3_board' : 'c2_grignard' },
        { x: 23, y: 20, sprite: 'keeper', on: 'bump', when: f => f.c5_boss, scene: 'c5_epi_keeper' },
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
        { x: 12, y: 17, sprite: 'grignard', on: 'bump', when: f => !((f.clear4 || f.ch5) && !f.c5_boss), scene: f => f.c3_boss ? 'c3_grignard_end' : 'c3_grignard' },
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
        'HHT.....,,HHHHH.gg..HH',
        'HH.....,,..HHH......HH',
        'HH..ggg,,.......ggg.HH',
        'HHH.ggg.,,......ggg.HH',
        'HHHT.....,,..T.....HHH',
        'HHHHT.....,,...THHHHHH',
        'HHHHHHT...,,..THHHHHHH',
        'HHHHHHHHHH,,HHHHHHHHHH',
      ],
      onEnter: { flag: 'c4_mount', scene: 'c4_mount' },
      encounters: { tiles: ['g'], when: f => f.ch4 && !f.c4_boss, enemies: ['c4Mountain', 'c4Mountain', 'c4Decalin'] },
      inspect: { H: '切り立った岩肌だ。上のほうが、鏡のように光っている。', r: '大きな岩だ。' },
      events: [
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
        { x: 9, y: 10, sprite: 'achiralOpen', on: 'bump', when: f => f.c4_boss && (!f.clear4 || f.c5_boss), scene: f => f.c5_boss ? 'c5_epi_akiral' : 'c4_akiral_end' },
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
      name: '油の小道', ch: 6, night6: true,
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
        { x: 15, y: 1, sprite: 'n2keeper', on: 'bump', scene: f => f.c6_chika ? 'c6_keeper_after' : 'c6_keeper' },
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
  };

  return { MAPS, pillarsLit, goalOf, EXTRACT, CHAIN, SLOPE };
})();
