// =============================================================
// game.js — 画面の切り替え、マップ探索、台本の再生、問題バトル、
//           成長と購買部、復習ノート、セーブ
// =============================================================
(() => {
  const { COMPANIONS, SKILL_MAX, ITEMS, SHOP, COMP_PRICE, ENEMIES, RANDOM_ENEMIES, expToNext, HP_PER_LV } = GameData;
  const { MAPS } = Maps;
  const { SCENES } = Story;
  // 画面に出す文字は、ここを通して選んだ言語にする（中身は日本語のまま）
  const { tr, T, say } = I18N;
  // 1 行を訳す。行ごとの訳がなければ、「名前「台詞」」は名前と台詞に分けて訳す
  const trLine = l => {
    const v = tr(l);
    if (v !== l || typeof l !== 'string') return v;
    const m = !l.startsWith('（') && l.match(/^([^「]+)「([\s\S]*)」$/);
    return m ? say(tr(m[1]), tr(m[2])) : l;
  };
  const TILE = 32, VW = 15, VH = 11, STEP_MS = 140;
  const SAVE_KEY = 'carbonrpg-save-v2';
  const BASE_HP = 30;
  const GAME_URL = 'https://kkaakkeehh-beep.github.io/CarbonRPG/';
  // 共有するリンク：日本語以外は、その言語のプレビューが出るページ（en/ など）。開くとその言語でゲームが始まる
  const shareUrl = () => GAME_URL + (I18N.lang === 'ja' ? '' : `${I18N.lang}/`);
  const app = document.getElementById('app');

  let S = null;   // セーブされる状態
  const UI = { screen: 'title', scene: null, msg: null, menu: false, shop: false, battle: null, move: null, held: null, steps: 0, fx: [] };

  // ---- 小物 -----------------------------------------------------
  const comp = id => COMPANIONS.find(c => c.id === id);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const unesc = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const opp = c => c === 'R' ? 'S' : 'R';
  // 〈脱離〉：パーティーの中で、いちばんよい脱離基の仲間（続編で最初に離れていく仲間）
  // 〈自分〉〈逆〉〈脱離〉を埋める。f（[立体, 離れる仲間]）を渡すと、そのときの状態で埋める（会話ログ用）
  // 第 7 章のあいだは、章のはじめに決まった 1 人（S.c7lv）のまま変わらない
  const in7 = () => !!(S && S.flags.ch7 && !S.flags.c7_boss);
  // 第 8 章のあいだも、章のはじめに決まった 1 人（S.c8lv）のまま変わらない。
  // apart8: 手をほどいてから、また結ぶまで。そのあいだ、カーボは平らで 3 人連れ（flat8）、または〈脱離〉がひとり（solo8）。どちらを動かしているかは、物語の進み具合で決まる
  const in8 = () => !!(S && S.flags.ch8 && !S.flags.c8_boss);
  // 第 9 章のあいだも、章のはじめに決まった 1 人（S.c9lv）のまま変わらない。4 人とも、手をつないでいる
  const in9 = () => !!(S && S.flags.ch9 && !S.flags.c9_boss);
  // 第 10 章のあいだも同じ（S.c10lv）
  const in10 = () => !!(S && S.flags.ch10 && !S.flags.c10_boss);
  const apart8 = () => in8() && !!S.flags.c8_cleave && !S.flags.c8_bond;
  const solo8 = () => { const f = S && S.flags; return apart8() && (!f.c8_out || !!(f.c8_tabi && !f.c8_urad) || !!(f.c8_kusa && !f.c8_hai) || !!(f.c8_hen && !f.c8_kane)); };
  const flat8 = () => apart8() && !solo8();
  // mates: カーボとつながっている仲間 / team: いま動かしている側の仲間（バトルの技・メニュー）
  const mates = () => apart8() ? S.party.filter(id => id !== leaveId()) : S.party;
  const team = () => solo8() ? [leaveId()] : mates();
  // 電子を貸せる仲間（非共有電子対のある人）
  const lender = () => ['oxy', 'azy', 'thio', 'iodo', 'phos', 'buto'].find(id => mates().includes(id));
  // いまの主人公の絵：ふだんのカーボ / 平らなカーボ / 〈脱離〉
  const heroLook = dir => solo8() ? ['mate8', { lv: comp(leaveId()), dir }] : [flat8() ? 'heroFlat' : 'hero', { colors: mates().length ? mates().map(id => comp(id).color) : null, dir }];
  const leaveId = () => (in7() && S.c7lv) || (in8() && S.c8lv) || (in9() && S.c9lv) || (in10() && S.c10lv) || LEAVE_ORDER.find(x => S.party.includes(x));
  // 身軽：結ばない港の中では、〈脱離〉の技が 1 回多く使える（港が崩れると、元に戻る）
  const light7 = id => in7() && !!MAPS[S.map].harbor && !S.flags.c7_sb && id === leaveId();
  const snap = () => S ? [S.cfg, leaveId()] : [];
  const fill = (t, f = snap()) => { const [cfg, lv] = f;
    return t.replace(/〈自分〉/g, cfg ? `(${cfg})` : '').replace(/〈逆〉/g, cfg ? `(${opp(cfg)})` : '').replace(/〈脱離〉/g, () => tr(lv ? comp(lv).name : '仲間')); };
  const resolve = (v, ...a) => typeof v === 'function' ? v(...a) : v;
  const map = () => MAPS[S.map];
  const heroName = () => solo8() ? tr(comp(leaveId()).name) : S.cfg && !flat8() ? `(${S.cfg})-${tr('カーボ')}` : tr('カーボ');
  // 脱離能の順（共役酸の pKa の小さい順：HI < HN₃ < MeSH < H₂O < t-BuOH < Ph₂PH。ケイ素とスズは陰イオンとしてはほとんど離れない）
  const LEAVE_ORDER = ['iodo', 'azy', 'thio', 'oxy', 'buto', 'phos', 'tin', 'tms'];
  const yen = n => T('{0} 円', n);

  function freshState(diff) {
    return {
      diff, party: [], owned: [], cfg: null, hp: BASE_HP, maxHp: BASE_HP, lv: 1, exp: 0, money: 0, skillLv: {},
      items: { coffee: 1, energy: 0, book: 0 }, map: 'lab', x: 5, y: 5, dir: 'up',
      flags: {}, used: {}, stats: { correct: 0, total: 0 }, chStats: {}, notebook: {}, topics: {}, ch: 1,
      flip5: true,   // 第 5 章のマップを折り返したあとのセーブ（fixDistrict）
    };
  }
  // 古いセーブにない項目を補う
  function normalize(s) {
    const d = freshState(s.diff || 2);
    for (const k of Object.keys(d)) if (s[k] === undefined && k !== 'flip5') s[k] = d[k];
    for (const id of s.party) if (!s.skillLv[id]) s.skillLv[id] = 1;
    for (const id of s.party) if (!s.owned.includes(id)) s.owned.push(id);
    for (const id of Object.keys(ITEMS)) if (s.items[id] === undefined) s.items[id] = 0;
    // 問題の ID が変わったときに、ノートや出題の記録に残った古い ID を消す（練習で読み込めず止まらないように）
    const ids = new Set(Questions.LIST.map(q => q.id));
    for (const book of [s.notebook, s.used]) for (const id of Object.keys(book)) if (!ids.has(id)) delete book[id];
    // ボスに勝ったあと、クリア画面が出る前に閉じたセーブ：クリアの印がないと、次の章が始まらない
    if (s.flags.boss) s.flags.clear = true;
    for (let n = 2; n <= 10; n++) if (s.flags[`c${n}_boss`]) s.flags[`clear${n}`] = true;
    if (s.flags.ch7 && !s.flags.c7_boss && !s.party.includes(s.c7lv)) s.c7lv = LEAVE_ORDER.find(x => s.party.includes(x));
    if (s.flags.ch8 && !s.flags.c8_boss && !s.party.includes(s.c8lv)) s.c8lv = LEAVE_ORDER.find(x => s.party.includes(x));
    if (s.flags.ch9 && !s.flags.c9_boss && !s.party.includes(s.c9lv)) s.c9lv = LEAVE_ORDER.find(x => s.party.includes(x));
    if (s.flags.ch10 && !s.flags.c10_boss && !s.party.includes(s.c10lv)) s.c10lv = LEAVE_ORDER.find(x => s.party.includes(x));
    fixDistrict(s);
    unstick(s);
    return s;
  }
  // マップに建物を足したあとの古いセーブで、カーボが壁の中にいたら、いちばん近い歩ける場所へ動かす
  function unstick(s) {
    const m = MAPS[s.map];
    if (!m) { Object.assign(s, { map: 'lab', x: 5, y: 5 }); return; }
    const R = Maps.RAFTS[s.map], rs = R && (s.c7r && s.c7r[s.map] ? Maps.RAFT.unpack(s.c7r[s.map]) : R.start());
    const open = (x, y) => { const ch = m.grid[y] && m.grid[y][x]; if (!ch) return false; if (R && ch === '~') return !!Maps.RAFT.tile(R, rs, x, y).walk; const p = m.passable && m.passable[ch]; return p ? p(s.flags) : !Sprites.SOLID.has(ch); };
    if (open(s.x, s.y)) return;
    const seen = new Set([s.x + ',' + s.y]), q = [[s.x, s.y]];
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
        if (seen.has(k) || !(m.grid[ny] && m.grid[ny][nx])) continue;
        if (open(nx, ny)) { s.x = nx; s.y = ny; return; }
        seen.add(k); q.push([nx, ny]);
      }
    }
  }
  // 第 5 章のマップを上下（タンクは左右）に折り返す前のセーブ：住人やカーボが、壁・閉じた扉・別の部屋に入ってしまう。
  // おかしな場所にいたら、位置を折り返す。それでも合わない住人の部屋は、はじめに戻す
  const FLIP5 = { boeki: 14, bridge5: 12, orgL: 15, aqL: 15, haikan: 14, hiroba: 13, hoshi: 11, hannou: 13 };
  function fixDistrict(s) {
    const E = Maps.EXTRACT, solidAt = (mid, x, y) => { const ch = MAPS[mid].grid[y] && MAPS[mid].grid[y][x]; return !ch || Sprites.SOLID.has(ch); };
    const okAt = (id, p) => {
      const mid = E.maps[p.layer];
      return !solidAt(mid, p.x, p.y) && E.roomAt(p.y) === E.residents[id].room
        && !MAPS[mid].events.some(e => e.x === p.x && e.y === p.y && e.on === 'bump' && (!e.when || e.when(s.flags)));
    };
    const first = !s.flip5; s.flip5 = true;
    if (first && MAPS[s.map] && solidAt(s.map, s.x, s.y)) {
      if (FLIP5[s.map] && !solidAt(s.map, s.x, FLIP5[s.map] - 1 - s.y)) s.y = FLIP5[s.map] - 1 - s.y;
      else if (s.map === 'tank5' && !solidAt(s.map, 12 - s.x, s.y)) s.x = 12 - s.x;
    }
    if (!s.c5x) return;
    const res = Object.entries(s.c5x.res);
    if (first && !res.every(([id, p]) => okAt(id, p))) {
      const flipped = res.map(([id, p]) => [id, { x: p.x, y: 14 - p.y, layer: p.layer }]);
      if (flipped.every(([id, p]) => okAt(id, p))) { s.c5x.res = Object.fromEntries(flipped); s.c5x.follow = null; }
    }
    for (const r of E.rooms) if (Object.entries(s.c5x.res).some(([id, p]) => E.residents[id].room === r.id && !okAt(id, p))) E.resetRoom(s.c5x, r.id);
  }
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 保存できない環境でも遊べる */ } }
  function loadSave() { try { const j = localStorage.getItem(SAVE_KEY); return j ? JSON.parse(j) : null; } catch (e) { return null; } }

  const maxHpFor = (lv, cfg) => BASE_HP + (lv - 1) * HP_PER_LV + (cfg === 'S' ? 10 : 0);
  const skillLv = id => S.skillLv[id] || 1;
  const priceOf = c => c.price || COMP_PRICE;
  // 付け替えでは R/S を変えない（物語で決まっている）。逆になる並びなら、くさびと破線の仲間を入れ替える
  const keepCfg = () => { if (UI.swap && UI.pick.length === 4 && heroCfg(UI.pick) !== S.cfg) [UI.pick[2], UI.pick[3]] = [UI.pick[3], UI.pick[2]]; };
  const skillAt = (id, lv = skillLv(id)) => comp(id).skill.lv[lv - 1];

  // ---- カーボの立体（CIP） ----------------------------------------
  // スロット: 0 上(紙面) / 1 左下(紙面) / 2 くさび(手前) / 3 破線(奥)
  const SLOT3D = [[0, 1, 0], [-0.943, -0.333, 0], [0.471, -0.333, 0.816], [0.471, -0.333, -0.816]];
  const cmpRank = (x, y) => (x[0] - y[0]) || (x[1] - y[1]);
  function heroCfg(party) {
    if (party.length < 4) return null;
    const order = [0, 1, 2, 3].sort((a, b) => cmpRank(comp(party[b]).rank, comp(party[a]).rank));
    const v = order.map(i => SLOT3D[i]);
    const d = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    const a = d(v[0], v[3]), b = d(v[1], v[3]), c = d(v[2], v[3]);
    const det = a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
    return det < 0 ? 'R' : 'S';
  }
  const heroFormula = party => 'C' + [...party].sort((a, b) => cmpRank(comp(b).rank, comp(a).rank)).map(id => `(${comp(id).group})`).join('');

  function heroSvg(party, size = 220) {
    const P = [[110, 22], [28, 150], [170, 170], [196, 92]];
    const C = [110, 110];
    const bond = i => {
      const [x, y] = P[i];
      const ex = C[0] + (x - C[0]) * 0.72, ey = C[1] + (y - C[1]) * 0.72;
      if (i < 2) return `<line x1="${C[0]}" y1="${C[1]}" x2="${ex}" y2="${ey}" stroke="#fff" stroke-width="3"/>`;
      const dx = ex - C[0], dy = ey - C[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      if (i === 2) return `<polygon points="${C[0]},${C[1]} ${ex + nx * 8},${ey + ny * 8} ${ex - nx * 8},${ey - ny * 8}" fill="#fff"/>`;
      let s = '';
      for (let t = 0.15; t <= 1.001; t += 0.14) {
        const px = C[0] + dx * t, py = C[1] + dy * t, w = 8 * t;
        s += `<line x1="${px + nx * w}" y1="${py + ny * w}" x2="${px - nx * w}" y2="${py - ny * w}" stroke="#fff" stroke-width="2"/>`;
      }
      return s;
    };
    const node = i => {
      const c = party[i] ? comp(party[i]) : null, [x, y] = P[i];
      if (!c) return `<g><circle cx="${x}" cy="${y}" r="20" fill="#000" stroke="#666" stroke-dasharray="4 3" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" fill="#666" font-size="${tr('空').length > 2 ? 10 : 14}">${tr('空')}</text></g>`;
      return `<g class="unbond" data-act="unbond" data-arg="${i}" style="cursor:pointer;color:${c.color}"><circle cx="${x}" cy="${y}" r="21" fill="#000" stroke="currentColor" stroke-width="2.5"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="currentColor" font-size="${c.group.length > 3 ? 10 : 13}">${c.group}</text></g>`;
    };
    return `<svg class="hero" viewBox="0 0 220 220" width="${size}" height="${size}" role="img" aria-label="${T('カーボと4つの結合')}">
      ${[0, 1, 2, 3].map(bond).join('')}
      <circle cx="${C[0]}" cy="${C[1]}" r="22" fill="#111" stroke="#fff" stroke-width="3"/>
      <text x="${C[0]}" y="${C[1] + 7}" text-anchor="middle" fill="#fff" font-size="22">C</text>
      ${[0, 1, 2, 3].map(node).join('')}
    </svg>`;
  }

  // =================================================================
  // 画面
  // =================================================================
  function render() {
    stopTyping();
    const fn = { title: vTitle, diff: vDiff, dev: vDev, party: vParty, world: vWorld, battle: vBattle, over: vOver, clear: vClear, note: vNote, ending: vEnding }[UI.screen];
    app.innerHTML = fn();
    // タイトル画面の下の紹介は、タイトル画面のときだけ見せる
    document.body.classList.toggle('in-game', UI.screen !== 'title');
    if (UI.screen === 'world') { setupCanvas(); renderOverlay(); }
    if (UI.screen === 'battle') { drawEnemy(); drawTalkFaces(); startTyping(); }
    if (UI.screen === 'ending') drawEnding();
    Mol.drawAll(app);
    applyFx();
    Sound.bgm(musicFor());
  }
  function musicFor() {
    if (UI.screen === 'battle') return UI.battle && ENEMIES[UI.battle.key].quiet ? null : UI.battle && ENEMIES[UI.battle.key].boss ? 'boss' : UI.battle && UI.battle.key === 'practice' ? 'town' : 'battle';
    if (UI.screen === 'world') {
      if (night6()) return 'night';
      if (S.map === 'lab' && skyOf() === 'night') return 'night';
      if (MAPS[S.map].bgm) return resolve(MAPS[S.map].bgm, S.flags);
      if (S.map === 'forest') return S.flags.boss ? 'town' : 'forest';
      if (MAPS[S.map].ch === 2) return S.flags.night ? 'night' : 'port';
      if (MAPS[S.map].ch === 3) return 'kingdom';
      return 'town';
    }
    if (UI.screen === 'ending') return UI.pic ? null : 'mirror';
    if (UI.screen === 'over' || UI.screen === 'clear') return null;
    return 'town';
  }
  // 第 6 章：研究所のベッドで休んでから、油倉でペルオと会うまでは夜
  const night6 = () => !!(S && MAPS[S.map] && MAPS[S.map].night6 && S.flags.c6_night && !S.flags.c6_peruo1);
  // 第 7 章のマップの空：night / dusk / dawn
  const SKY = { night: 'rgba(10, 18, 52, 0.55)', dusk: 'rgba(120, 52, 40, 0.26)', dawn: 'rgba(38, 48, 96, 0.38)', hot: 'rgba(150, 48, 16, 0.2)', ao: 'rgba(50, 96, 230, 0.2)', aodusk: 'rgba(70, 56, 170, 0.32)', aoyoru: 'rgba(12, 24, 84, 0.46)' };
  const skyOf = () => resolve(map().sky, S.flags) || null;
  const win = (inner, cls = '') => `<section class="win ${cls}">${inner}</section>`;
  const muteLabel = () => (Sound.isMuted() ? T('♪ 音: OFF') : T('♪ 音: ON'));
  const muteBtn = () => `<button class="btn small-btn" data-act="mute">${muteLabel()}</button>`;

  function vTitle() {
    const sv = loadSave();
    const fl = (sv && sv.flags) || {};
    const star = fl.clear10 ? T('★ 第 10 章クリア　') : fl.clear9 && !fl.ch10 ? T('★ 新しい章（第 10 章）があります　') : fl.clear9 ? T('★ 第 9 章クリア　') : fl.clear8 && !fl.ch9 ? T('★ 新しい章（第 9 章）があります　') : fl.clear8 ? T('★ 第 8 章クリア　') : fl.clear7 && !fl.ch8 ? T('★ 新しい章（第 8 章）があります　') : fl.clear6 && !fl.ch7 ? T('★ 新しい章（第 7 章）があります　') : '';
    const where = sv && MAPS[sv.map] ? `${star}${tr(MAPS[sv.map].name)}　Lv${sv.lv || 1}` : '';
    return `<div class="title-screen">
      <div class="lang-btns" role="group" aria-label="Language">${Object.entries(I18N.LANGS).map(([k, n]) =>
        `<button class="btn small-btn${I18N.lang === k ? ' dev-on' : ''}" data-act="lang" data-arg="${k}" lang="${k}" aria-pressed="${I18N.lang === k}">${n}</button>`).join('')}</div>
      <div class="title-hero">
        <canvas id="tcv" width="320" height="168" aria-hidden="true"></canvas>
        <div class="title-logo" data-act="devTap">
          <h1 class="logo" data-text="CarbonRPG">CarbonRPG</h1>
          <p class="logo-sub">${T('炭 素 の 勇 者')}</p>
        </div>
      </div>
      <p class="title-chapter">${T('第 1〜10 章')}<br>${['求核の森', 'カルボニル港', '芳香族の王国', '鏡の回廊', '廃液街', '錆びる村', '結ばない港', '群れの谷', '窒素の抜ける坑道', '燃える空'].map(n => `<span class="nowrap">${tr(n)}</span>`).join(T('・'))}</p>
      <div class="title-menu">
        <button class="tbtn" data-act="newGame">${T('はじめから')}</button>
        ${sv ? `<button class="tbtn" data-act="continue">${T('つづきから')}<small>${esc(where)}</small></button>` : ''}
      </div>
      ${win(['炭素の国カルボニア。原子たちは手を取り合い、分子となって穏やかに暮らしていた。',
        'ところがある日、森の分子たちが次々と「平ら」にされ、利き手を失いはじめた。',
        '闇の組織「メソ教団」。その名が、ささやかれている。'].map(l => `<p class="story">${tr(l)}</p>`).join(''), 'msg title-story')}
      <div class="center">${muteBtn()}</div>
      <p class="small dim center">${T('化学がわかる人向けの有機化学 RPG。問題に正解すると敵にダメージ、間違えると自分がダメージを受けます。')}</p>
    </div>`;
  }

  // ---- タイトルの絵（夜空に回る sp³ の正四面体と、これまでの章の景色） ----
  const TITLE_COLORS = ['#ff7b72', '#79c0ff', '#f2cc60', '#d2a8ff'];
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 幹部の絵は、一度だけ描いて取っておく（色を夜空になじませ、下へ行くほど消える）
  let villainCv = null;
  function titleVillains(W, H) {
    if (villainCv) return villainCv;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    for (const [id, x, y, sz] of [['cation', 2, 14, 64], ['thief', 56, 44, 48], ['radika', 214, 44, 48], ['achiral', 250, 4, 72]])
      Sprites.drawChar(g, id, x, y, sz, { colors: TITLE_COLORS, dir: 'down' });
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(70, 40, 130, .42)'; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-in';
    const fade = g.createLinearGradient(0, 0, 0, H);
    fade.addColorStop(0, 'rgba(0,0,0,.78)'); fade.addColorStop(0.55, 'rgba(0,0,0,.68)'); fade.addColorStop(0.82, 'rgba(0,0,0,0)');
    g.fillStyle = fade; g.fillRect(0, 0, W, H);
    villainCv = c;
    return c;
  }
  function drawTitle(now) {
    const c = document.getElementById('tcv');
    if (!c) return;
    const g = c.getContext('2d'), W = c.width, H = c.height, t = reduceMotion ? 4 : now / 1000;
    g.imageSmoothingEnabled = false;
    const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    // 夜空
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#05071a'); sky.addColorStop(0.55, '#16113a'); sky.addColorStop(1, '#2b1a4f');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + rnd(i + 99)) + i));
      g.fillStyle = `rgba(255,255,255,${a * (rnd(i + 7) < 0.15 ? 1 : 0.6)})`;
      g.fillRect(Math.floor(rnd(i) * W), Math.floor(rnd(i + 50) * H * 0.7), rnd(i + 7) < 0.15 ? 2 : 1, 1);
    }
    // メソ教団の幹部（第 4 章の総帥まで。ラセマイザーと、怪盗の正体は伏せる）：夜空に大きく、紫がかって薄く浮かぶ
    g.drawImage(titleVillains(W, H), 0, 0);
    // 漂う小さな六角形（芳香族のかけら）
    for (let i = 0; i < 9; i++) {
      const x = (rnd(i + 300) * W + t * 4 * (0.5 + rnd(i + 310))) % W, y = H - ((t * 6 * (0.4 + rnd(i + 320)) + rnd(i + 330) * H) % H);
      g.strokeStyle = `rgba(170,190,255,${0.12 + 0.1 * rnd(i)})`; g.lineWidth = 1;
      g.beginPath();
      for (let k = 0; k <= 6; k++) { const an = k * Math.PI / 3 + t * 0.3; const px = x + 3 * Math.cos(an), py = y + 3 * Math.sin(an); k ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.stroke();
    }
    // 正四面体（中心の炭素と、4 本の手）
    const cx = W / 2, cy = 60, R = 34, ay = t * 0.7, ax = 0.42;
    const V = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(v => v.map(n => n / Math.sqrt(3)));
    const P = V.map(([x, y, z]) => {
      const x1 = x * Math.cos(ay) + z * Math.sin(ay), z1 = -x * Math.sin(ay) + z * Math.cos(ay);
      const y2 = y * Math.cos(ax) - z1 * Math.sin(ax), z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
      const k = 1 + z2 * 0.18;
      return { x: cx + x1 * R * k, y: cy - y2 * R * k, z: z2 };
    });
    const glow = g.createRadialGradient(cx, cy, 2, cx, cy, 46);
    glow.addColorStop(0, 'rgba(255,215,94,.35)'); glow.addColorStop(1, 'rgba(255,215,94,0)');
    g.fillStyle = glow; g.fillRect(cx - 50, cy - 50, 100, 100);
    // 4 つの手の先どうしを結ぶ、うっすらした辺
    g.strokeStyle = 'rgba(200,210,255,.18)'; g.lineWidth = 1;
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { g.beginPath(); g.moveTo(P[i].x, P[i].y); g.lineTo(P[j].x, P[j].y); g.stroke(); }
    const order = [0, 1, 2, 3].sort((a, b) => P[a].z - P[b].z);
    const atom = i => {
      const p = P[i], r = 5 + p.z * 1.6;
      g.fillStyle = TITLE_COLORS[i]; g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(Math.round(p.x - r / 2), Math.round(p.y - r / 2), 2, 2);
    };
    const bond = i => { g.strokeStyle = `rgba(255,255,255,${0.55 + P[i].z * 0.4})`; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(P[i].x, P[i].y); g.stroke(); };
    order.filter(i => P[i].z < 0).forEach(i => { bond(i); atom(i); });
    g.fillStyle = '#151a28'; g.beginPath(); g.arc(cx, cy, 8, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('C', cx, cy + 0.5);
    order.filter(i => P[i].z >= 0).forEach(i => { bond(i); atom(i); });
    // 遠くの丘
    const hill = (base, amp, col, seed) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) g.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x / 37 + seed)) - amp * 0.4 * Math.sin(x / 13 + seed * 2));
      g.lineTo(W, H); g.closePath(); g.fill();
    };
    hill(126, 10, '#141a3a', 1);
    // 第 1 章：求核の森（左）
    for (let i = 0; i < 9; i++) {
      const x = 8 + i * 9 + rnd(i + 400) * 4, h = 14 + rnd(i + 410) * 10, y = 130;
      g.fillStyle = '#0d2a2a'; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + 7, y); g.lineTo(x - 7, y); g.closePath(); g.fill();
    }
    // 第 2 章：灯台と、回る光（中央右）
    // 光は回転しているので、左右に伸び縮みして見える
    const lx = 236, ly = 132, top = ly - 31, len = 70 * Math.cos(t * 0.8);
    const bg = g.createLinearGradient(lx, 0, lx + len, 0);
    bg.addColorStop(0, 'rgba(255,236,160,.45)'); bg.addColorStop(1, 'rgba(255,236,160,0)');
    g.fillStyle = bg; g.beginPath(); g.moveTo(lx, top); g.lineTo(lx + len, top - 7); g.lineTo(lx + len, top + 7); g.closePath(); g.fill();
    g.fillStyle = '#3a4060'; g.fillRect(lx - 3, ly - 28, 6, 28);
    g.fillStyle = '#7a3a4a'; g.fillRect(lx - 3, ly - 21, 6, 3); g.fillRect(lx - 3, ly - 11, 6, 3);
    g.fillStyle = '#ffe58a'; g.fillRect(lx - 2, ly - 33, 4, 4);
    // 第 3 章：六角形の城と、6 本の光の柱（右）
    const hx = 292, hy = 126;
    for (let k = 0; k < 6; k++) {
      const px = hx - 15 + k * 6, a = 0.2 + 0.14 * Math.sin(t * 1.4 + k);
      const pg = g.createLinearGradient(0, hy - 80, 0, hy - 14);
      pg.addColorStop(0, 'rgba(170,200,255,0)'); pg.addColorStop(1, `rgba(170,200,255,${a})`);
      g.fillStyle = pg; g.fillRect(px, hy - 80, 2, 66);
    }
    g.fillStyle = '#262c55'; g.beginPath();
    for (let k = 0; k < 6; k++) { const an = Math.PI / 6 + k * Math.PI / 3; const px = hx + 22 * Math.cos(an), py = hy - 6 + 8 * Math.sin(an); k ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.closePath(); g.fill();
    g.fillRect(hx - 7, hy - 24, 14, 18); g.fillRect(hx - 2, hy - 31, 4, 7);
    g.fillStyle = '#ffd75e';
    for (const [wx, wy] of [[-4, -19], [2, -19], [-1, -13], [-14, -7], [11, -7]]) g.fillRect(hx + wx, hy + wy, 2, 2);
    // 第 4 章：鏡の湖と、左右対称の神殿（左寄り）。湖面に逆さまに映る
    const tx = 118, ty = 118;
    const temple = (sgn, alpha) => {
      g.save(); g.globalAlpha = alpha; g.translate(tx, ty); g.scale(1, sgn);
      g.fillStyle = '#c9cde0'; g.beginPath(); g.moveTo(-13, -14); g.lineTo(0, -21); g.lineTo(13, -14); g.closePath(); g.fill();   // 破風
      g.fillRect(-13, -14, 26, 2); g.fillRect(-14, -1, 28, 1);
      for (let k = 0; k < 5; k++) g.fillRect(-11 + k * 5, -12, 2, 11);                                                    // 柱
      g.fillStyle = '#ffe9a8'; g.fillRect(-1, -19, 2, 2);                                                                   // 丸い鏡の窓
      g.restore();
    };
    g.fillStyle = '#15204a'; g.fillRect(tx - 24, ty, 48, 9);
    temple(1, 1); temple(-1, 0.32);
    g.fillStyle = 'rgba(190,210,255,.25)';
    for (let k = 0; k < 3; k++) g.fillRect(tx - 18 + ((k * 13 + Math.floor(t * 6)) % 36), ty + 3 + k * 2, 6, 1);           // さざ波
    // 第 6 章：丘の上の風車小屋。羽根がゆっくり回る
    const wx = 178, wy = 124;
    g.fillStyle = '#2e2a48'; g.beginPath(); g.moveTo(wx - 7, wy); g.lineTo(wx - 4, wy - 20); g.lineTo(wx + 4, wy - 20); g.lineTo(wx + 7, wy); g.closePath(); g.fill();
    g.fillStyle = '#ffd36b'; g.fillRect(wx - 1, wy - 12, 2, 3);
    g.strokeStyle = 'rgba(200, 190, 230, .7)'; g.lineWidth = 1.5;
    for (let k = 0; k < 4; k++) { const an = t * 0.5 + k * Math.PI / 2; g.beginPath(); g.moveTo(wx, wy - 20); g.lineTo(wx + 13 * Math.cos(an), wy - 20 + 13 * Math.sin(an)); g.stroke(); }
    // 手前の丘と、カーボ
    hill(148, 6, '#0b0f24', 4);
    // 第 5 章：地面の下から伸びる配管。先が、ぼんやり光る（廃液街）
    for (const [px, ph] of [[34, 9], [44, 6], [272, 8]]) {
      g.fillStyle = '#2a3348'; g.fillRect(px, 150 - ph, 3, ph + 18);
      const a = 0.35 + 0.25 * Math.sin(t * 1.7 + px);
      const pg = g.createRadialGradient(px + 1.5, 150 - ph, 0, px + 1.5, 150 - ph, 7);
      pg.addColorStop(0, `rgba(120,255,200,${a})`); pg.addColorStop(1, 'rgba(120,255,200,0)');
      g.fillStyle = pg; g.fillRect(px - 6, 143 - ph, 15, 15);
    }
    const bob = reduceMotion ? 0 : Math.round(Math.sin(t * 2.2));
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(cx - 9, 145, 18, 2);
    Sprites.drawChar(g, 'hero', cx - 16, 112 + bob, 32, { colors: TITLE_COLORS, dir: 'down' });
  }

  function vDiff() {
    // セーブがあるときは、消す前に確かめる
    const s = UI.diffAsk && loadSave();
    if (s) return `<h2 class="screen-title">${T('はじめから')}</h2>
      ${win(`<p class="center">${T('いまのセーブデータ（第 {0} 章・Lv{1}）は消えます。はじめから遊びますか？', s.ch || 1, s.lv || 1)}</p>
        <div class="center"><button class="btn" data-act="newGame">${T('もどる')}</button><button class="btn bad-btn" data-act="pickDiff" data-arg="${UI.diffAsk}">${T('消して、はじめから遊ぶ')}</button></div>`)}`;
    return `<h2 class="screen-title">${T('難易度を選ぶ')}</h2>
      <p class="center dim small">${T('バトルで出る問題の難しさが変わります。あとから変えることはできません。')}</p>
      <div class="diff-list">${[1, 2, 3, 4].map(d => `<button class="diff-btn" data-act="pickDiff" data-arg="${d}">
        <span class="diff-name">${tr(Questions.DIFFS[d].name)}</span><span class="small dim">${tr(Questions.DIFFS[d].desc)}</span></button>`).join('')}</div>
      <div class="center"><button class="btn" data-act="toTitle">${T('もどる')}</button></div>`;
  }

  // ---- 開発者用：章を選んで始める（タイトルのロゴを 2 秒以内に 5 回タップ） ----
  const DEV_CH = { 1: '第1章「求核の森」', 2: '第2章「カルボニル港」', 3: '第3章「芳香族の王国」', 4: '第4章「鏡の回廊」', 5: '第5章「廃液街」', 6: '第6章「錆びる村」', 7: '第7章「結ばない港」', 8: '第8章「群れの谷」', 9: '第9章「窒素の抜ける坑道」', 10: '第10章「燃える空」', 11: '第 10 章クリアのあと' };
  // 開発者メニューで選んだ結合相手（はじめは DevStart.party）
  const devParty = () => UI.dev.party || (UI.dev.party = [...DevStart.party]);
  // 技のレベルと研究費：決めていなければ（自動）、ふつうに遊んだときの値
  const devSk = () => UI.dev.sk || (UI.dev.sk = {});
  const DEV_MONEY_MAX = 999999;
  const devMoney = n => UI.dev.money ?? (n === 1 ? 0 : DevStart.money[n - 1]);
  const devNote = n => n === 1 ? T('はじめから') + (UI.dev.money == null ? '' : `　${T('研究費 {0}', yen(devMoney(1)))}`)
    : `${n === 11 ? T('研究所から。Lv{0}', DevStart.lv[10]) : `Lv${DevStart.lv[n - 1]}`}　${T('研究費 {0}', yen(devMoney(n)))}`;
  function vDev() {
    const D = UI.dev, dp = devParty(), pick = (act, v, on, label) => `<button class="btn${on ? ' dev-on' : ''}" data-act="${act}" data-arg="${v}">${label}</button>`;
    return `<h2 class="screen-title">${T('開発者メニュー')}</h2>
      <p class="center dim small">${T('選んだ章のはじめから遊べます。前の章までは、クリアしたことになります（レベル・研究費・仲間も、ふつうに遊んだときに合わせる）。')}<br>${T('いまのセーブは上書きされます。')}</p>
      <div class="dev-row">${T('難易度')}　${[1, 2, 3, 4].map(d => pick('devDiff', d, D.diff === d, tr(Questions.DIFFS[d].name))).join('')}</div>
      <div class="dev-row">${T('立体')}　${['R', 'S'].map(c => pick('devCfg', c, D.cfg === c, `(${c})`)).join('')}<span class="small dim">${T('（第1章は仲間選びで決まる）')}</span></div>
      <div class="dev-row">${T('結合相手')}　${COMPANIONS.map(c => pick('devComp', c.id, dp.includes(c.id), `${tr(c.name)} ${c.group}`)).join('')}
        <span class="small dim">${T('{0}/4 結合', dp.length)}${dp.length === 4 ? T('　〈脱離〉は {0}', tr(comp(LEAVE_ORDER.find(x => dp.includes(x))).name)) : T('　4 人選ぶと始められます')}</span></div>
      <div class="dev-row">${T('技のレベル')}<div class="dev-lv">${[...(dp.length > 1 ? [null] : []), ...dp].map(id => {
        const lv = x => devSk()[x] || 0, v = id ? lv(id) : dp.every(x => lv(x) === lv(dp[0])) ? lv(dp[0]) : -1;
        return `<span>${id ? tr(comp(id).name) : T('全員')}</span><span>${[0, 1, 2, 3, 4, 5].map(l => pick('devSkill', `${id || 'all'}:${l}`, v === l, l || T('自動'))).join('')}</span>`; }).join('')}</div></div>
      <div class="dev-row">${T('研究費')}　<input id="dev-money" class="dev-money" type="number" inputmode="numeric" min="0" max="${DEV_MONEY_MAX}" aria-label="${T('研究費')}" placeholder="${T('自動')}" value="${D.money ?? ''}">
        ${pick('devMoney', '', D.money == null, T('自動'))}${[0, 10000, 100000].map(m => pick('devMoney', m, D.money === m, yen(m))).join('')}</div>
      <div class="diff-list">${Object.entries(DEV_CH).map(([n, t]) => `<button class="diff-btn" data-act="devStart" data-arg="${n}" ${n !== '1' && dp.length !== 4 ? 'disabled' : ''}>
        <span class="diff-name">${tr(t)}</span><span class="small dim" data-devnote="${n}">${devNote(+n)}</span></button>`).join('')}</div>
      <div class="center"><button class="btn" data-act="toTitle">${T('もどる')}</button></div>`;
  }
  // 第 n 章のはじめ（n = 11 は第 10 章クリアのあと）の状態をつくる
  function devState(n, diff, cfg) {
    const s = freshState(diff), done = n - 1;
    for (let c = 1; c <= done; c++) for (const f of DevStart.flags[c]) s.flags[f] = true;
    s.lv = DevStart.lv[done]; s.money = devMoney(n); s.items = { ...s.items, ...DevStart.items };
    const party = [...devParty()];
    if (heroCfg(party) !== cfg) [party[2], party[3]] = [party[3], party[2]];
    s.party = party; s.owned = [...party]; s.cfg = heroCfg(party);
    s.maxHp = s.hp = maxHpFor(s.lv, s.cfg);
    // レベルアップのたびに技を 1 つ強くしたことにする（4 人に順に）
    party.forEach(id => { s.skillLv[id] = 1; });
    for (let i = 0; i < s.lv - 1; i++) { const id = party[i % 4]; s.skillLv[id] = Math.min(SKILL_MAX, s.skillLv[id] + 1); }
    party.forEach(id => { if (devSk()[id]) s.skillLv[id] = devSk()[id]; });
    s.ch = Math.min(10, n);
    return s;
  }

  function vParty() {
    const cfg = heroCfg(UI.pick);
    const trait = cfg === 'R' ? T('攻撃型: 続けて正解するほどダメージが上がる') : cfg === 'S' ? T('防御型: 最大 HP +10、間違えたときのダメージ −25%') : '';
    // 付け替え（UI.swap）のときは、迎えた仲間だけを選べる。技はいまのレベルで見せる
    // 売店でしか迎えられない仲間（price つき）は、最初の仲間選びには出さない
    const list = COMPANIONS.filter(c => UI.swap || !c.price).map(c => {
      const on = UI.pick.includes(c.id), locked = UI.swap && !S.owned.includes(c.id);
      const sk = UI.swap && !locked ? ` Lv${skillLv(c.id)}: ${tr(skillAt(c.id).desc)}` : `: ${tr(c.skill.lv[0].desc)}`;
      return `<button class="comp ${on ? 'on' : ''} ${locked ? 'locked' : ''}" style="--ac:${c.color}" data-act="toggleComp" data-arg="${c.id}" ${locked ? 'disabled' : ''}>
        <span class="comp-atom">${c.group}</span>
        <span class="comp-name">${tr(c.name)}<small>${tr(c.role)}</small></span>
        <span class="comp-cards">${T('技「{0}」', tr(c.skill.name))}${sk}</span>
        <span class="comp-line">${locked ? T('まだ仲間になっていない（売店で紹介料 {0} を払うと迎えられる）', yen(priceOf(c))) : tr(c.bond)}</span>
      </button>`;
    }).join('');
    const done = UI.swap
      ? `<button class="btn big" data-act="bondDone" ${UI.pick.length === 4 ? '' : 'disabled'}>${T('▶ この 4 人と結合しなおす')}</button><button class="btn" data-act="cancelSwap">${T('やめる')}</button>`
      : `<button class="btn big" data-act="bondDone" ${UI.pick.length === 4 ? '' : 'disabled'}>${T('▶ この 4 人と結合する')}</button>`;
    return `<h2 class="screen-title">${UI.swap ? T('結合する仲間を付け替える') : T('4 本の手に、仲間を結ぶ')}</h2>
    <div class="party-grid">
      ${win(`<div class="hero-wrap">${heroSvg(UI.pick)}</div>
        <p class="center">${T('{0}/4 結合', UI.pick.length)}</p>
        ${UI.pick.length ? `<p class="center small dim">${T('丸を押すと、その仲間を外せる')}</p>` : ''}
        ${cfg ? `<p class="center big-cfg">(${cfg})-${tr('カーボ')}</p><p class="center small">${heroFormula(UI.pick)}</p><p class="center small accent">${trait}</p>
          ${UI.swap ? `<p class="center small dim">${T('カーボの向き（{0}）は変わらない。逆の向きになる並びのときは、くさびと破線の仲間が自動で入れ替わる。', S.cfg)}</p>`
            : `<div class="center"><button class="btn" data-act="swap">${T('くさびと破線を入れ替える（R/S 反転）')}</button></div>`}`
        : `<p class="center small dim">${T('4 人そろうと、置換基の CIP 順位からカーボの R/S が決まる。')}</p>`}`, 'hero-win')}
      <div>
        <div class="comp-list">${list}</div>
        <p class="small dim">${T('仲間の技は、バトルごとに使える。レベルが上がるたびに、強化する技を 1 つ選べる。')}${UI.swap ? T('外した仲間の技のレベルは、そのまま残る。') : ''}</p>
        <div class="center party-done">${done}</div>
      </div>
    </div>`;
  }

  function hpBar(cur, max, cls) { return `<div class="bar ${cls}"><div style="width:${Math.max(0, Math.min(100, cur / max * 100))}%"></div></div>`; }
  const hudStatus = () => `${heroName()} Lv${S.lv}　HP ${Math.max(0, S.hp)}/${S.maxHp} ${hpBar(S.hp, S.maxHp, 'hp')}`;

  // 第 2 章は昼と夜、第 3 章は残っている柱の数をマップ名に添える
  const mapTitle = () => tr(map().name) + (S.map === 'port' && in10() ? (S.flags.c10_yugata || S.flags.c10_otsu && !S.flags.c10_yoru ? T('（夕方）') : S.flags.c10_yoru ? T('（夜）') : T('（昼）')) : map().ch === 2 ? (S.flags.night ? T('（夜）') : T('（昼）'))
    : map().ch === 3 && !S.flags.c3_boss ? T('　柱 {0}/6', Maps.pillarsLit(S.flags))
    : chainOn() ? chainHud()
    : S.map === 'slope' && S.flags.c6_peruo1 && !S.flags.c6_boxes ? T('　氷室 {0}/{1}', box().filter(b => b.done).length, box().filter(b => b.k === 'B').length)
    : S.map === 'ura' && !S.flags.c7_zdoor ? `　${tr(LAMP.lights[lamp().l])}`
    : raftOn() ? raftState()
    : night6() ? T('（夜）') : '');
  // いまの目的（どこへ行けばよいかを HUD に出す）
  const goalText = () => { const g = Maps.goalOf(S.flags, S.map); return g ? tr(g.t) : ''; };
  // 絵つきの説明があるところ（いかだ・谷の仕掛け）
  const vkey = () => v8key() || v9key(), hist = () => v9key() ? UI.hist9 : UI.hist8, two9 = () => (v9key() || '')[0] === 'a';
  const helpOn = () => raftOn() || !!vkey() || actKey() != null, helpName = () => actKey() != null ? T('決まり') : vkey() ? T('歩き方') : T('渡り方');
  const slowName = () => T(S.slow10 ? '火をゆっくり ON' : '火をゆっくり OFF');
  function vWorld() {
    const gt = goalText();
    return `<div class="world">
      <div class="hud">
        <span><b class="mapname">${mapTitle()}</b></span>
        <span class="hp-box">${hudStatus()}</span>
        <span class="hud-btns"><span class="money">${T('研究費 {0}', yen(S.money))}</span>${muteBtn()}<button class="btn small-btn act-btn slow-btn${S.slow10 ? ' dev-on' : ''}" data-act="slow10"${actKey() == null ? ' hidden' : ''}>${slowName()}</button><button class="btn small-btn act-btn" data-act="redo10"${actKey() == null ? ' hidden' : ''}>${T('はじめから')}</button><button class="btn small-btn boka-btn" data-act="boka10"${actKey() == null || miss10(actKey()) < SKIP10 ? ' hidden' : ''}>${T('ボーカにまかせる')}</button><button class="btn small-btn undo-btn" data-act="undo8"${vkey() ? '' : ' hidden'}>${T('1 手もどす')}</button><button class="btn small-btn swap-btn" data-act="swap9"${two9() ? '' : ' hidden'}>${T('交代')}</button><button class="btn small-btn glow raft-btn" data-act="raftHelp"${helpOn() ? '' : ' hidden'}>${helpName()}</button><button class="btn small-btn" data-act="log">${T('ログ')}</button><button class="btn small-btn" data-act="menu">${T('メニュー')}</button></span>
        <span class="goal"${gt ? '' : ' hidden'}><b>${T('目的')}</b><span class="goal-t">${esc(gt)}</span></span>
      </div>
      <div class="stage">
        <canvas id="cv" width="${VW * TILE}" height="${VH * TILE}"></canvas>
        <div id="overlay"></div>
      </div>
      <div class="pad" aria-label="${T('操作パッド')}">
        <div class="dpad">
          <button class="pd up" data-dir="up" aria-label="${T('上')}">▲</button>
          <button class="pd left" data-dir="left" aria-label="${T('左')}">◀</button>
          <button class="pd right" data-dir="right" aria-label="${T('右')}">▶</button>
          <button class="pd down" data-dir="down" aria-label="${T('下')}">▼</button>
        </div>
        <button class="pd sbtn" data-key="c"${two9() ? '' : ' hidden'}>${T('交代')}</button>
        <button class="pd abtn" data-key="a">${T('話す<br>調べる')}</button>
      </div>
      <p class="keys small dim">${T('矢印キー / WASD: 移動　Z・Enter・Space: 話す・調べる・送る　X・Esc: メニュー　L: 会話ログ')}</p>
    </div>`;
  }

  // ---- オーバーレイ（会話・メッセージ・メニュー・購買部） ----------
  function renderOverlay() {
    const ov = document.getElementById('overlay');
    if (!ov) return;
    stopTyping();
    if (UI.log) { ov.innerHTML = vLog(); const el = document.getElementById('log'); if (el) el.scrollTop = el.scrollHeight; return; }
    if (UI.help && actKey() != null) { ov.innerHTML = vHelp10(); drawHelp10(); return; }
    if (UI.help) { if (v9key()) { ov.innerHTML = vHelp9(); drawHelp9(); } else if (v8key()) { ov.innerHTML = vHelp8(); drawHelp8(); } else { ov.innerHTML = vRaftHelp(); drawRaftHelp(); } return; }
    if (UI.menu) { ov.innerHTML = vMenu(); return; }
    if (UI.jar) { const el0 = document.getElementById('log'), y = el0 && !UI.jarHelp ? el0.scrollTop : 0; ov.innerHTML = vJar(); drawJars(); const el = document.getElementById('log'); if (el) el.scrollTop = y; return; }
    if (UI.note) { ov.innerHTML = vPick10(); drawPick10(); return; }
    if (UI.shop) { ov.innerHTML = vShop(); return; }
    if (UI.choice) {
      ov.innerHTML = `<div class="dialog choice-box">${UI.choice.map((o, i) => `<button class="btn" data-act="choose" data-arg="${i}">${i + 1}. ${esc(tr(o.t))}</button>`).join('')}</div>`;
      return;
    }
    const line = currentLine();
    if (!line) { ov.innerHTML = ''; return; }
    // 同じ行を描きなおすこと（ログを閉じたときなど）があるので、何番目の行かで見分ける
    const ref = UI.msg || UI.scene, n = UI.msg ? UI.msg.length : UI.scene.i;
    if (!logMark || logMark.ref !== ref || logMark.n !== n) { logMark = { ref, n }; logPush(line.raw); }
    ov.innerHTML = `<div class="dialog${line.face ? ' has-face' : ''}" data-act="advance">
      ${line.face ? '<canvas class="face" id="face" width="96" height="96" aria-hidden="true"></canvas>' : ''}
      ${line.w ? `<div class="speaker">${esc(line.w)}</div>` : ''}
      <div class="dtext" id="dtext" data-full="${esc(line.t)}"></div>
      <div class="dnext">▼</div></div>`;
    if (line.face) drawFace(document.getElementById('face'), line.face);
    startTyping();
  }

  // 話している人の、胸から上（16 マスの絵のうち上の 11 マスほど）を大きく描く。仲間は原子の顔で描く
  // 人の形でない絵（分子のかたまりなど）は全身、子どもの絵は小さく描かれているので、見せる範囲 [上端の行, 行数] を変える
  const FACE_FRAME = {
    otsu: [2, 14], sui: [-2, 17], shizuku: [0.6, 15.4], grafa: [0, 16], korikko: [0, 16], honoo10: [-2.4, 19], daiya: [-1.4, 13],
    hero: [0, 16], heroFlat: [0, 16], temeda: [-0.9, 12], phlog: [-1.4, 12], bnbr: [-0.4, 12], lda: [0, 16], mechi: [3.4, 10], elder: [0, 16], elderCl: [0, 16], carvoneR: [0, 16], carvoneS: [0, 16], victim: [6, 10], lumber: [0, 16], twins: [3, 12],
    methane: [1, 15], water: [1, 15], iodo: [0, 16], kidA: [4.6, 8.4], kidB: [4.6, 8.4], aniBoy: [4.6, 8.4], nitra: [3.4, 9.6],
    boka: [0, 16], oil: [0, 16], tppo: [0, 16], cbd: [2, 14], glucose: [3.4, 9.6], aminoKids: [3.4, 11], peaR: [3.4, 9.6], peaS: [3.4, 9.6],
    magic: [-2.8, 13], antimon: [-0.6, 14.4], hkid: [1.5, 14], trityl: [-1, 15], tropy: [-0.6, 15.4], adaman: [0.2, 15.2], kumil: [-1.2, 13],
  };
  function drawFace(cv, face) {
    const g = cv.getContext('2d'), W = cv.width;
    g.imageSmoothingEnabled = false;
    const bg = g.createLinearGradient(0, 0, 0, W);
    bg.addColorStop(0, '#1d2652'); bg.addColorStop(1, '#090c1f');
    g.fillStyle = bg; g.fillRect(0, 0, W, W);
    if (face.comp) {
      const c = comp(face.comp), cx = W / 2, cy = W * 0.56, r = W * 0.36;
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = '#000'; g.fill();
      g.lineWidth = 5; g.strokeStyle = c.color; g.stroke();
      g.fillStyle = c.color;
      g.fillRect(cx - 12, cy - r * 0.5, 5, 8); g.fillRect(cx + 7, cy - r * 0.5, 5, 8);
      g.font = `bold ${c.group.length > 3 ? 15 : 20}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(c.group, cx, cy + r * 0.28);
      return;
    }
    const id = face.hero ? (flat8() ? 'heroFlat' : 'hero') : face.id, [top, rows] = FACE_FRAME[id] || [-0.66, 11];
    const sz = W * 16 / rows;
    const o = id === 'heroFlat' ? heroLook('down')[1] : (face.hero || id === 'shadow' || id === 'boka') ? { colors: S.party.length ? S.party.map(p => comp(p).color) : null, dir: 'down' } : undefined;
    Sprites.drawChar(g, id, Math.round((W - sz) / 2), Math.round(-top * sz / 16), sz, o);
  }

  let typeTimer = null;
  function startTyping() {
    const el = document.getElementById('dtext');
    if (!el) return;
    const full = unesc(el.dataset.full);
    let i = 0;
    el.textContent = '';
    el.dataset.done = '0';
    typeTimer = setInterval(() => {
      i += I18N.cjk ? 2 : 4;
      el.textContent = full.slice(0, i);
      if (i >= full.length) { el.dataset.done = '1'; stopTyping(); }
    }, 22);
  }
  function stopTyping() { if (typeTimer) { clearInterval(typeTimer); typeTimer = null; } }
  function finishTyping() {
    const el = document.getElementById('dtext');
    if (el && el.dataset.done !== '1') {
      stopTyping();
      el.textContent = unesc(el.dataset.full);
      el.dataset.done = '1';
      return true;
    }
    return false;
  }

  function currentLine() {
    if (UI.msg) return { t: fill(trLine(UI.msg[0])), raw: { m: UI.msg[0] } };
    const sc = UI.scene;
    if (!sc) return null;
    const st = sc.steps[sc.i];
    if (!st || st.do) return null;
    let w = st.w || null, face = null;
    if (w && w.startsWith('@')) {
      // 仲間の台詞は順番に割り振る。ただし無口なブトキ（いつも「……」）には割り振らない
      // 第 7 章では、〈脱離〉は自分の台詞だけを話す
      const talkers = S.party.filter(id => id !== 'buto' && !((in7() || in8() || in9() || in10()) && id === leaveId()));
      const id = w === '@e' ? lender() : talkers.length ? talkers[(+w.slice(1)) % talkers.length] : null;
      w = id ? comp(id).name : '仲間';
      if (id) face = { comp: id };
    } else if (w === '〈脱離〉') { const id = leaveId(); w = comp(id).name; face = { comp: id }; }
    else if (w === '〈住人〉') { w = UI.who8 || 'アリルさん'; face = faceFor(w); }
    else if (w) face = faceFor(w);
    // 顔は日本語の名前で決めて、出すときに訳す。台本の行は、その言語の台本（tt）があればそれを使う
    return { w: w && tr(w), t: fill(st.tt || tr(st.t)), face, raw: { w, t: st.t, s: sc.id, k: st.k } };
  }
  // 話者の名前 → 顔（バトル中は、いま戦っている相手の名前なら、いまの姿の絵を使う）
  function faceFor(w, B) {
    const base = n => n.replace(/（.*）$/, '');
    if (w === 'カーボ') return { hero: true };
    if (B && base(w) === base(B.name)) return { id: B.sprite };
    const c = COMPANIONS.find(x => x.name === w);
    if (c) return { comp: c.id };
    const f = Story.FACES[w] || Story.FACES[base(w)];
    return f ? { id: resolve(f, S.flags) } : null;
  }

  // ---- 会話ログ（読んだ台詞を、あとから見返せるように残す） ----
  // 訳す前の日本語で残し、見るときにいまの言語へ訳す（途中で言語を変えても混ざらない）。残すのはいまの章の分だけで、新しく始めたときと次の章へ進んだときに消す
  // 1 行の形: { w, t, s, k } 台本の行（s は場面、k は場面の中の何行目か）, { m } メッセージ, { r } バトルの会話, { c } 選んだ選択肢
  // f は、〈自分〉などを埋めるための、そのときの状態
  const LOG_KEY = 'carbonrpg-log', LOG_MAX = 300;
  let LOG = [], logMark = null;
  try { LOG = JSON.parse(localStorage.getItem(LOG_KEY)) || []; } catch (e) { /* 読めなければ空から */ }
  function logPush(e) {
    LOG.push({ ...e, f: snap() });
    if (LOG.length > LOG_MAX) LOG.splice(0, LOG.length - LOG_MAX);
    try { localStorage.setItem(LOG_KEY, JSON.stringify(LOG)); } catch (e) { /* 保存できなくても、開いている間は見られる */ }
  }
  const logRaw = l => { if (l.trim() !== '---') logPush({ r: l }); };
  function logView(e) {
    const f = t => fill(t, e.f);
    if (e.c) return { c: tr(e.c) };
    if (e.m) return { t: f(trLine(e.m)) };
    if (e.r) {
      // バトルの会話（「名前「台詞」」）は、話者と台詞に分ける
      const v = tr(e.r), m = v === e.r && !e.r.startsWith('（') && e.r.match(/^([^「]+)「([\s\S]*)」$/);
      return m ? { w: tr(m[1]), t: f(tr(m[2])) } : { t: f(v) };
    }
    const tl = e.s && I18N.scene(e.s);
    return { w: e.w && tr(e.w), t: f(tl && tl[e.k] != null ? tl[e.k] : tr(e.t)) };
  }
  function clearLog() { LOG = []; logMark = null; try { localStorage.removeItem(LOG_KEY); } catch (e) { /* 何もしない */ } }
  function vLog() {
    const rows = LOG.map(logView).map(e => e.c ? `<p class="log-choice">▶ ${esc(e.c)}</p>`
      : e.w ? `<p><span class="log-who">${esc(e.w)}</span><br>${esc(e.t)}</p>` : `<p class="log-narr">${esc(e.t)}</p>`).join('');
    return `<div class="menu win log-win">
      <h3>${T('会話ログ')}</h3>
      <div class="log" id="log">${rows || `<p class="dim">${T('まだ会話はない')}</p>`}</div>
      <div class="center"><button class="btn" data-act="log">${T('とじる')}</button></div>
    </div>`;
  }

  function vMenu() {
    const party = team().map(id => { const c = comp(id), lv = skillLv(id);
      return `<li><b style="color:${c.color}">${tr(c.name)}</b>${T('（{0}）', c.group)}${T('技「{0}」', tr(c.skill.name))}Lv${lv}: ${tr(skillAt(id).desc)}${light7(id) ? T('（身軽：1 回多く使える）') : ''}</li>`; }).join('');
    const items = Object.entries(S.items).filter(([, n]) => n > 0).map(([id, n]) =>
      `<li>${tr(ITEMS[id].name)} ×${n} <span class="dim small">${tr(ITEMS[id].desc)}</span>${ITEMS[id].heal ? ` <button class="btn small-btn" data-act="drink" data-arg="${id}" ${S.hp >= S.maxHp ? 'disabled' : ''}>${T('飲む')}</button>` : ''}</li>`).join('') || `<li class="dim">${T('なし')}</li>`;
    const st = S.stats.total ? T('{0}/{1} 問正解（{2}%）', S.stats.correct, S.stats.total, Math.round(S.stats.correct / S.stats.total * 100)) : T('まだ問題に答えていない');
    const nb = Object.keys(S.notebook).length;
    return `<div class="menu win">
      <h3>${heroName()}　Lv${S.lv}　HP ${S.hp}/${S.maxHp}</h3>
      <p class="small">${T('次のレベルまで 経験値 {0}', expToNext(S.lv) - S.exp)}　｜　${T('研究費 {0}', yen(S.money))}</p>
      <p class="small">${T('難易度: {0}', tr(Questions.DIFFS[S.diff].name))}　｜　${st}</p>
      ${goalText() ? `<p class="small accent">${T('目的: {0}', esc(goalText()))}</p>` : ''}
      ${S.party.length ? `<p class="small">${solo8() ? comp(leaveId()).group : heroFormula(mates()) + (flat8() ? '⁺' : '')}</p><ul class="mlist">${party}</ul>` : ''}
      <h3>${T('どうぐ')}</h3><ul class="mlist">${items}</ul>
      <div class="center">
        ${slopeOn() ? `<button class="btn" data-act="slopeRestart">${T('木箱を坂の上に戻す（入口から）')}</button>` : ''}
        ${raftOn() ? `<button class="btn" data-act="raftHelp">${T('いかだの渡り方を見る')}</button><button class="btn" data-act="raftRestart">${T('いかだを、はじめの形に戻す（手前の岸から）')}</button>` : ''}
        ${S.map === 'ura' && !S.flags.c7_zdoor ? `<button class="btn" data-act="lampRestart">${T('はじめからやり直す（扉も閉じる）')}</button>` : ''}
        ${actKey() != null ? `<button class="btn" data-act="raftHelp">${T('決まりを見る')}</button><button class="btn" data-act="redo10">${T('はじめからやり直す')}</button><button class="btn" data-act="back10">${T('ひとつ前の場所へ戻る')}</button>` : ''}
        ${vkey() ? `<button class="btn" data-act="raftHelp">${T('歩き方を見る')}</button><button class="btn" data-act="restart8">${T('はじめからやり直す（入口から）')}</button>` : ''}
        ${apart8() ? '' : `<button class="btn" data-act="openSwap">${T('仲間を付け替える（{0} 人）', S.owned.length)}</button>`}
        <button class="btn" data-act="openNote">${T('復習ノート（{0}）', nb)}</button>
        <button class="btn" data-act="saveNow">${T('セーブ')}</button>
        <button class="btn" data-act="menu">${T('とじる')}</button>
      </div>
    </div>`;
  }

  function vShop() {
    const rows = SHOP.map(id => { const it = ITEMS[id], can = S.money >= it.price;
      return `<li class="shop-row"><span><b>${tr(it.name)}</b>　${yen(it.price)}<br><span class="small dim">${tr(it.desc)}${T('（持っている数: {0}）', S.items[id] || 0)}</span></span>
        <button class="btn small-btn" data-act="buy" data-arg="${id}" ${can ? '' : 'disabled'}>${T('買う')}</button></li>`; }).join('');
    // まだ仲間になっていない人を、紹介料を払って迎える
    const cands = COMPANIONS.filter(c => !S.owned.includes(c.id));
    const comps = cands.map(c => `<li class="shop-row"><span><b style="color:${c.color}">${tr(c.name)}</b>${T('（{0}）', c.group)}　${yen(priceOf(c))}<br>
        <span class="small dim">${T('{0}。技「{1}」: {2}', tr(c.role), tr(c.skill.name), tr(c.skill.lv[0].desc))}</span></span>
        <button class="btn small-btn" data-act="buyComp" data-arg="${c.id}" ${S.money >= priceOf(c) ? '' : 'disabled'}>${T('迎える')}</button></li>`).join('');
    return `<div class="menu win">
      <div class="menu-head"><h3>${esc(tr(UI.shopInfo.name))}</h3><button class="btn small-btn" data-act="closeShop">${T('とじる')}</button></div>
      <p class="small">${esc(tr(UI.shopInfo.line))}</p>
      <p>${T('研究費 {0}', `<b class="accent">${yen(S.money)}</b>`)}</p>
      <ul class="shop-list">${rows}</ul>
      ${cands.length ? `<h3>${T('仲間を迎える（紹介料）')}</h3><p class="small dim">${T('迎えた仲間は、メニューの「仲間を付け替える」で結合できる。')}</p><ul class="shop-list">${comps}</ul>` : ''}
      <div class="center"><button class="btn" data-act="closeShop">${T('とじる')}</button></div>
    </div>`;
  }

  // ---- 台本の再生 ------------------------------------------------
  function playScene(id, onDone, hold) {
    // lv / lvNot: 〈脱離〉がその仲間のとき／でないときだけの台詞（第 7 章）
    // hold: 前の場面（do: 'go'）から、保存を持ちこしている
    // need: その仲間がパーティにいるときだけの台詞
    // if: そのフラグのときだけの台詞
    // その言語の台本は、t のある行を順に並べた配列。need / if で行を落とす前に、行ごとに割り当てる
    const tl = I18N.scene(id);
    let k = 0;
    const steps = SCENES[id].map(x => { const y = { ...x }; if (typeof x.t === 'string') { if (tl && tl[k] != null) y.tt = tl[k]; y.k = k++; } return y; });
    UI.scene = { id, steps: steps.filter(x => (!x.need || mates().includes(x.need)) && (!x.needNot || !mates().includes(x.needNot)) && (!x.ln || (x.ln === 'buto') === (lender() === 'buto')) && (!x.if || x.if(S.flags)) && (!x.lv || [].concat(x.lv).includes(leaveId())) && (!x.lvNot || x.lvNot !== leaveId())), i: 0, onDone, hold };
    UI.held = null;
    runCommands();
  }
  function runCommands() {
    const sc = UI.scene;
    while (sc && sc.i < sc.steps.length && sc.steps[sc.i].do) {
      const st = sc.steps[sc.i];
      if (st.do === 'flag') { S.flags[st.f] = true; if (st.hold) sc.hold = true; else save(); sc.i++; continue; }
      // 続けて別の場面へ / マップに入ったときの出来事を起こす / ランタンの灯
      if (st.do === 'go') return playScene(st.id, sc.onDone, sc.hold);
      if (st.do === 'enter') { UI.scene = null; save(); renderOverlay(); refreshHud(); return enterScene(); }
      // 場面が終わったら、絵つきの説明を開く
      if (st.do === 'help') { sc.help = true; sc.i++; continue; }
      if (st.do === 'lamp') { lamp().l = st.l; sc.i++; continue; }
      if (st.do === 'heal') { S.hp = S.maxHp; sc.i++; continue; }
      // 章を始める（第 6 章は、クリア画面からでも、あとから研究所に入っても、ここから始まる）
      if (st.do === 'chapter') { S.ch = Math.max(S.ch || 1, st.n); if (st.n >= 7) S[`c${st.n}lv`] = LEAVE_ORDER.find(x => S.party.includes(x)); S.hp = S.maxHp; UI.clearCh = null; clearLog(); save(); sc.i++; continue; }
      if (st.do === 'se') { Sound.se(st.s); sc.i++; continue; }
      if (st.do === 'night' || st.do === 'day') { S.flags.night = st.do === 'night'; sc.i++; save(); if (UI.screen === 'world') render(); continue; }
      if (st.do === 'warp') { S.map = st.map; S.x = st.x; S.y = st.y; S.dir = st.dir || S.dir; UI.move = null; UI.trail = null; sc.i++; if (st.hold) sc.hold = true; else save(); render(); continue; }
      if (st.do === 'choice') { sc.i++; UI.choice = st.opts; renderOverlay(); return; }
      // 手帳から証拠を選ぶ（正しいものを選ぶまで、先へ進まない）
      if (st.do === 'note') { UI.note = { ...st }; UI.held = null; renderOverlay(); return; }
      if (st.do === 'bond') {
        const lines = S.party.map(id => ({ w: comp(id).name, t: comp(id).bond }));
        sc.steps.splice(sc.i, 1, ...lines);
        continue;
      }
      if (st.do === 'party') { sc.i++; UI.pick = []; UI.screen = 'party'; render(); return; }
      // chance があれば、その確率でだけバトルになる（回転の扉を回し損ねたときなど）
      if (st.do === 'battle') { sc.i++; if (st.chance && Math.random() > st.chance) continue; startBattle(st.e, false); return; }
      // 第 5 章：分液区の部屋をやり直す / はしごの泡を消す / 最後の一枚絵
      if (st.do === 'resetRoom') { const room = Maps.EXTRACT.roomAt(S.y); if (room) Maps.EXTRACT.resetRoom(ex(), room); save(); sc.i++; continue; }
      if (st.do === 'brine') {
        const had = S.flags.c5foam; S.flags.c5foam = false; ex().pumps = 0; save();
        sc.steps.splice(sc.i, 1, { t: had ? '（飽和食塩水を入れた。泡のかたまりが、すっと消えた。（塩析））' : '（飽和食塩水を入れた。……泡は、もともとたまっていなかった）' });
        continue;
      }
      if (st.do === 'ending') { sc.i++; UI.pic = null; UI.screen = 'ending'; render(); return; }
      if (st.do === 'pic') { sc.i++; UI.pic = st.id; UI.screen = 'ending'; render(); return; }
      if (st.do === 'clear') {
        sc.i++; UI.scene = null;
        const ch = st.ch || MAPS[S.map].ch || 1;
        S.flags[ch === 1 ? 'clear' : `clear${ch}`] = true; UI.clearCh = ch;
        save(); UI.screen = 'clear'; render(); Sound.se('clear'); return;
      }
      sc.i++;
    }
    if (sc && sc.i >= sc.steps.length) {
      UI.scene = null;
      if (sc.hold) save();
      if (sc.onDone) sc.onDone();
      if (sc.help && helpOn() && !UI.scene) UI.help = true;
    }
    if (UI.screen === 'world') { renderOverlay(); refreshHud(); }
  }
  function advance() {
    if (UI.choice || UI.note) return;
    if (finishTyping()) return;
    if (UI.msg) { UI.msg.shift(); if (!UI.msg.length) { const cb = UI.msgDone; UI.msg = null; UI.msgDone = null; if (cb) cb(); } renderOverlay(); return; }
    if (UI.scene) { UI.scene.i++; runCommands(); }
  }
  function message(lines, done) { UI.msg = Array.isArray(lines) ? [...lines] : [lines]; UI.msgDone = done || null; UI.held = null; renderOverlay(); }
  const busy = () => !!(UI.scene || UI.msg || UI.menu || UI.shop || UI.choice || UI.log || UI.help || UI.note || UI.jar);
  const SHOP_DEFAULT = { name: '購買部', line: '「いらっしゃい！ 研究費はちゃんと残しておくんだよ」' };
  function openShop(info) {
    UI.shopInfo = typeof info === 'object' ? info : SHOP_DEFAULT;
    UI.shop = true; UI.held = null; Sound.se('blip');
    renderOverlay();
  }
  function choose(i) {
    const o = UI.choice && UI.choice[+i];
    if (!o) return;
    UI.choice = null;
    logPush({ c: o.t });
    if (o.fn) { renderOverlay(); return o.fn(); }
    if (o.shop) { UI.scene = null; return openShop(o.shop); }
    const sc = UI.scene; UI.scene = null;
    if (o.go) playScene(o.go, sc && sc.onDone, sc && sc.hold);
    else { renderOverlay(); if (sc && sc.onDone) sc.onDone(); }
  }

  function refreshHud() {
    const hp = document.querySelector('.hud .hp-box');
    if (hp) hp.innerHTML = hudStatus();
    const m = document.querySelector('.hud .money');
    if (m) m.textContent = T('研究費 {0}', yen(S.money));
    const nm = document.querySelector('.hud .mapname');
    if (nm) nm.textContent = mapTitle();
    const rb = document.querySelector('.hud .raft-btn');
    if (rb) { rb.hidden = !helpOn(); rb.textContent = helpName(); }
    const ak = actKey();
    document.querySelectorAll('.hud .act-btn').forEach(b => { b.hidden = ak == null; });
    const sb = document.querySelector('.hud .slow-btn'), bb = document.querySelector('.hud .boka-btn');
    if (sb) { sb.textContent = slowName(); sb.classList.toggle('dev-on', !!S.slow10); }
    if (bb) bb.hidden = ak == null || miss10(ak) < SKIP10;
    const ub = document.querySelector('.hud .undo-btn');
    if (ub) { ub.hidden = !vkey(); ub.disabled = !(hist() && hist().length); }
    document.querySelectorAll('.swap-btn, .sbtn').forEach(b => { b.hidden = !two9(); });
    const gl = document.querySelector('.hud .goal');
    if (gl) { const gt = goalText(); gl.hidden = !gt; gl.querySelector('.goal-t').textContent = gt; }
  }

  // =================================================================
  // マップ
  // =================================================================
  let cv = null, ctx = null, mapCache = { key: '', canvas: null };

  function setupCanvas() {
    cv = document.getElementById('cv');
    ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
  }
  function tileAt(x, y) { const g = map().grid; return (g[y] && g[y][x]) || 'T'; }
  function passableTile(ch) {
    const p = map().passable && map().passable[ch];
    if (p) return p(S.flags);
    return !Sprites.SOLID.has(ch);
  }
  const activeEvents = () => (map().events || []).filter(e => !e.when || e.when(S.flags)).concat(resEvents(), chainEvents(), palEvents(), lampEvents());

  // ---- 第 5 章：分液区 ----
  const ex = () => { if (!S.c5x) S.c5x = Maps.EXTRACT.init(); return S.c5x; };
  // いまの層にいる住人を、話しかけられる人として出す
  function resEvents() {
    const m = map();
    if (!m.layer) return [];
    const st = ex();
    return Object.entries(Maps.EXTRACT.residents).filter(([id]) => st.res[id].layer === m.layer)
      .map(([id, r]) => { const p = st.res[id]; return { x: p.x, y: p.y, sprite: r.sprite, on: 'bump', res: id, fx: p.fx, fy: p.fy, mt: p.mt }; });
  }
  const resName = id => Maps.EXTRACT.residents[id].name;
  function talkResident(id) {
    const r = Maps.EXTRACT.residents[id];
    if (!S.flags['c5t_' + id] && r.talk) return playScene(r.talk, () => { S.flags['c5t_' + id] = true; save(); if (!r.fixed) followToggle(id); });
    if (r.fixed) return message(say(tr(r.name), tr(r.stay)));
    followToggle(id);
  }
  function followToggle(id) {
    const st = ex();
    if (st.follow === id) { st.follow = null; message(say(tr(resName(id)), tr('ここで待ってるね'))); }
    else { st.follow = id; message(say(tr(resName(id)), tr('ついていくね'))); }
    save();
  }
  // 扉や出口の上（ついてくる住人は、ここから先へは来ない）
  const onThreshold = (x, y) => Maps.EXTRACT.thresholds.some(([tx, ty, layer]) => tx === x && ty === y && layer === map().layer);
  // カーボが歩くと、ついてくる住人はカーボのいた場所に入る。扉や出口の上では、そこで待つ
  function moveFollower(ox, oy) {
    const m = map();
    if (!m.layer) return;
    const st = ex(), id = st.follow;
    if (!id) return;
    const p = st.res[id];
    if (p.layer !== m.layer || Math.abs(p.x - ox) + Math.abs(p.y - oy) > 1) { st.follow = null; return; }
    if (onThreshold(S.x, S.y)) { st.follow = null; flash(T('{0}は、ここで待っている', tr(resName(id)))); return; }
    Object.assign(p, { fx: p.x, fy: p.y, mt: UI.move ? UI.move.t0 : 0, x: ox, y: oy });
    checkLocks();
  }
  // 鍵になる住人が、その層で扉の前に立つと開く
  function checkLocks() {
    const st = ex();
    for (const L of Maps.EXTRACT.locks) {
      if (S.flags[L.flag]) continue;
      const p = st.res[L.key];
      if (p.layer === L.layer && p.x === L.front[0] && p.y === L.front[1]) {
        S.flags[L.flag] = true; save();
        if (st.follow === L.key) st.follow = null;
        UI.held = null; playScene(L.scene);
        return true;
      }
    }
    return false;
  }
  // 鍵になる住人を連れて扉にぶつかっても開く（扉の前に立たせなくてよい）
  function openWithFollower(ev) {
    const m = map(), st = m.layer && ex();
    const L = st && Maps.EXTRACT.locks.find(l => l.layer === m.layer && l.at[0] === ev.x && l.at[1] === ev.y && !S.flags[l.flag]);
    if (!L || st.follow !== L.key || st.res[L.key].layer !== L.layer) return false;
    S.flags[L.flag] = true; st.follow = null; save();
    UI.held = null; playScene(L.scene);
    return true;
  }
  // 住人が移れる場所か（壁・人や物・カーボのいる場所には移れない）
  function freeIn(layer, x, y) {
    const mid = Maps.EXTRACT.maps[layer], m = MAPS[mid], ch = m.grid[y] && m.grid[y][x];
    if (!ch || Sprites.SOLID.has(ch)) return false;
    if (m.events.some(e => e.x === x && e.y === y && e.on === 'bump' && (!e.when || e.when(S.flags)))) return false;
    if (map().layer === layer && S.x === x && S.y === y) return false;
    return true;
  }
  const PUMP = { acid: '酸（HCl）', bicarb: '弱い塩基（NaHCO₃）', base: '強い塩基（NaOH）' };
  const INTO = { amine: 'アンモニウム塩になって', acid: 'カルボキシラートになって', phenol: 'フェノキシドになって' };
  // ポンプは、入れるかどうかを聞いてから（歩いてぶつかっただけで何度も入らないように）
  function askPump(ev) {
    const E = Maps.EXTRACT, room = ex().ph[ev.room];
    UI.held = null;
    message([T('{0}のポンプだ。（この部屋はいま {1}）', tr(PUMP[ev.pump]), tr(E.PH[room]))], () => {
      UI.choice = [{ t: T('{0}を入れる', tr(PUMP[ev.pump])), fn: () => usePump(ev) }, { t: 'やめておく' }];
      renderOverlay();
    });
  }
  function usePump(ev) {
    const E = Maps.EXTRACT, st = ex();
    const moved = E.applyPh(st, ev.room, ev.pump, freeIn);
    if (moved.includes(st.follow)) st.follow = null;
    st.pumps++;
    const lines = [T('{0}を入れた。この部屋は {1} になった。', tr(PUMP[ev.pump]), tr(E.PH[ev.pump]))];
    for (const id of moved) {
      const r = E.residents[id], down = st.res[id].layer === 'aq';
      lines.push(down ? T('{0}が、{1}、水層へ下りた。', tr(r.name), tr(INTO[r.type])) : T('{0}が、もとの形に戻って、有機層へ上がった。', tr(r.name)));
    }
    if (!moved.length) lines.push('……誰も、層を移らなかった。');
    if (st.pumps >= 4 && !S.flags.c5foam) {
      S.flags.c5foam = true;
      lines.push('振りすぎた！ はしごのまわりに、泡のかたまり（エマルション）がたまった。', '【ヒント】飽和食塩水の蛇口で、泡を消せる。');
    }
    save(); Sound.se('transform'); UI.held = null;
    message(lines, () => checkLocks());
  }
  // はしご：上る（有機層へ）か下りる（水層へ）かを聞いてから。押しっぱなしで行ったり来たりしないように
  function askLadder() {
    const m = map(), down = m.layer === 'org';
    UI.held = null;
    if (S.flags.c5foam) return useLadder();
    message([down ? 'はしごだ。▼ 下の水層へ続いている。' : 'はしごだ。▲ 上の有機層へ続いている。'], () => {
      UI.choice = [{ t: down ? '▼ 下の水層へ下りる' : '▲ 上の有機層へ上る', fn: useLadder }, { t: 'やめておく' }];
      renderOverlay();
    });
  }
  function useLadder() {
    const m = map(), st = ex(), other = m.layer === 'org' ? 'aq' : 'org', tw = MAPS[m.twin];
    if (S.flags.c5foam) return message(['はしごのまわりに、泡のかたまり（エマルション）がたまっていて、通れない。', '【ヒント】飽和食塩水の蛇口で、泡を消せる。']);
    if (Sprites.SOLID.has(tw.grid[S.y][S.x])) return message('ここからは、はしごを使えない。はしごの横に立とう。');
    if (Object.values(st.res).some(p => p.layer === other && p.x === S.x && p.y === S.y)) return message('はしごの先に、誰かいる。少し場所を変えよう。');
    if (tw.events.some(e => e.x === S.x && e.y === S.y && e.on === 'bump' && (!e.when || e.when(S.flags)))) return message('はしごの先は、閉じた扉だ。まだ下りられない。');
    st.follow = null; st.pumps = 0;
    Sound.se('blip'); UI.held = null;
    warp({ map: m.twin, x: S.x, y: S.y, dir: S.dir });
    flash(other === 'aq' ? T('▼ はしごを下りて、下の水層に来た') : T('▲ はしごを上って、上の有機層に来た'));
  }
  // 外から分液区に入ったら、まだ扉の開いていない部屋は、はじめに戻す（詰まないように）
  function enterDistrict() {
    const E = Maps.EXTRACT, st = ex();
    for (const r of E.rooms) if (!S.flags[r.lock]) E.resetRoom(st, r.id);
    st.follow = null; st.pumps = 0; S.flags.c5foam = false;
  }
  const eventAt = (x, y, on) => activeEvents().find(e => e.x === x && e.y === y && (!on || e.on === on));

  // ---- 第 6 章：連鎖を止める（油の小道・地下の油蔵・油倉の前庭） ----
  // 小瓶を 1 本渡すたびに、連鎖が「ひと息」広がる。歩いたり話を聞いたりしているあいだは、広がらない
  const CH = Maps.CHAIN;
  const chainKey = () => CH.byMap(S.map);
  const chainArea = () => { const k = chainKey(); return k ? CH.areas[k] : null; };
  // その場所の仕掛けが動いているか（前の場所を片づけたあとで、まだ止めていない）
  const chainOn = () => { const A = chainArea(); return !!(A && S.flags[A.after] && !S.flags[A.flag]); };
  const chainSt = () => { const k = chainKey(); S.c6c = S.c6c || {}; if (!S.c6c[k]) S.c6c[k] = CH.init(CH.areas[k]); return S.c6c[k]; };
  function chainEvents() {
    const A = chainArea();
    if (!A || !S.flags.ch6) return [];
    return Object.entries(A.nodes).map(([id, n]) => { const [x, y] = id.split(',').map(Number); return { x, y, sprite: n.sprite, on: 'bump', chain: id }; });
  }
  const UNIT = A => A.people ? { caught: 'のまれた', who: '人' } : { caught: '固まりはじめた', who: '樽' };
  const nodeName = n => tr(n.name);
  // 連鎖の数の表示（マップ名のとなり）
  function chainHud() {
    const A = chainArea(), st = chainSt(), v = [];
    if (A.bht) v.push(T('BHT {0}', st.b));
    if (A.tempo) v.push(T('テンポの小瓶 {0}', st.t));
    return '　' + v.join('　') + '　' + T(A.people ? 'のまれた人 {0}/{1}' : '固まった樽 {0}/{1}', st.red.length, A.limit);
  }
  function chainTalk(id) {
    const A = chainArea(), n = A.nodes[id], st = chainSt(), name = nodeName(n);
    const lines = n.barrel ? n.talk.slice() : n.talk.map(t => say(name, tr(t).replace(/。$/, '')));
    UI.held = null;
    if (!chainOn()) {
      if (S.flags[A.flag]) return message(n.barrel ? T('{0}だ。熱は、もう引いている。', name) : n.kind === 'S' ? say(name, tr('……熱が、引いた。ありがとう')) : n.kind === 'I' ? say(name, tr('ぼくは、ずっと平気だったよ')) : T('（{0}は、もう落ち着いている）', name));
      return message(lines.slice(0, 1));
    }
    if (st.red.includes(id)) return message([...lines.slice(0, 1), n.kind === 'S' ? (A.people ? '（この人が、いま連鎖を運んでいる）' : '（この樽から、重合が始まっている）') : T('（{0}は、連鎖に{1}しまった）', name, tr(A.people ? 'のまれて' : '巻きこまれて'))]);
    if (st.prot[id]) return message([...lines, T(n.barrel ? '（{0}が入っている）' : '（{0}を持っている）', tr(CH.vial[st.prot[id]]))]);
    if (n.kind === 'I') return message([...lines, A.people ? '（この人には、連鎖はうつらない）' : '（この樽には、連鎖はうつらない）']);
    const opts = [];
    const verb = n.barrel ? '入れる' : '渡す';
    if (st.b) opts.push({ t: T('BHT の小瓶を{0}（残り {1}）', tr(verb), st.b), fn: () => chainGive(id, 'b') });
    if (st.t) opts.push({ t: T('テンポの小瓶を{0}（残り {1}）', tr(verb), st.t), fn: () => chainGive(id, 't') });
    if (!opts.length) return message(lines);
    opts.push({ t: 'やめておく' });
    message(lines, () => { UI.choice = opts; renderOverlay(); });
  }
  function chainGive(id, v) {
    const A = chainArea(), n = A.nodes[id], st = chainSt(), name = nodeName(n);
    // 合わない小瓶は、トコかテンポが止める（小瓶は減らない。連鎖も進まない）
    if (!CH.fits(A, id, v)) {
      return message(v === 'b'
        ? ['トコ「待って。' + (n.barrel ? 'その樽はふたが閉まっていて、中に酸素がほとんどないの' : 'そこには、酸素がないの') + '。わたしの BHT は、酸素のラジカルにしか効かないわ」']
        : ['テンポ「待つんじゃ。' + (n.barrel ? 'その樽はふたが開いておる。中の連鎖は、もう酸素のラジカルになっておる' : 'ここは空気の中じゃ。連鎖は、酸素のラジカルで進んでおる') + '。わしの一族では、捕まえきれん」']);
    }
    const before = st.red.length;
    const res = CH.give(A, st, id, v);
    // 決着がついたときは、やり直しか、止まったあとの場面が済むまで保存しない（途中で閉じても、続きができるように）
    if (!res.result) save();
    Sound.se('heal'); refreshHud();
    const U = UNIT(A), lines = [T(n.barrel ? '{0}に、{1}を入れた。' : '{0}に、{1}を渡した。', name, tr(CH.vial[v]))];
    // うつった相手の名前（樽は種類ごとに数える）
    const names = c => {
      if (!A.people) { const cnt = {}; c.forEach(k => { const nm = nodeName(A.nodes[k]); cnt[nm] = (cnt[nm] || 0) + 1; }); return Object.entries(cnt).map(([nm, k]) => k > 1 ? T('{0} {1} つ', nm, k) : nm).join(T('・')); }
      return c.map(k => nodeName(A.nodes[k])).join(T('・'));
    };
    res.caught.forEach((c, i) => {
      if (i === 1) lines.push('（小瓶は、もう残っていない。連鎖は、止まるところまで一気に進む……）');
      lines.push(c.length ? T('（ひと息。{0}に、連鎖がうつった）', names(c)) : A.people ? '（ひと息。……誰にも、うつらなかった）' : '（ひと息。……どの樽にも、うつらなかった）');
    });
    if (st.red.length > before) Sound.se('ng');
    if (res.result === 'lose') {
      lines.push(T('{0}{1}が、多すぎる……！（{2}/{3}）', tr(U.caught), tr(U.who), st.red.length, A.limit));
      lines.push(A.people ? 'トコ「いったん、みんなの手当てをして、やり直しましょう」' : 'テンポ「いったん冷やして、やり直しじゃ」');
      return message(lines, () => chainReset());
    }
    if (res.result === 'win') return message(lines, () => playScene(A.done, () => { save(); refreshHud(); }));
    message(lines);
  }
  // やり直した回数（小瓶を使ってからのやり直しだけ）。増えるほど、テンポのヒントが具体的になる
  const chainTries = k => (S.c6f && S.c6f[k]) || 0;
  function chainRestart(k) {
    const used = S.c6c && S.c6c[k] && Object.keys(S.c6c[k].prot).length > 0;
    S.c6c = S.c6c || {}; S.c6c[k] = CH.init(CH.areas[k]);
    if (used) { S.c6f = S.c6f || {}; S.c6f[k] = chainTries(k) + 1; }
    return used && chainTries(k) < HINT[k].length;   // 新しいヒントが増えたか
  }
  function chainReset() {
    const more = chainRestart(chainKey());
    save(); refreshHud(); render();
    message([chainArea().people ? '（トコがみんなに紅茶を配って、はじめに戻った）' : '（樽を冷やして、はじめに戻った）', ...(more ? ['テンポ「ひとつ、気づいたことがある。困ったら、わしに話しかけるんじゃ」'] : [])]);
  }
  // テンポとトコ：第 6 章のあいだ、カーボのうしろを歩く。仕掛けの場所では、入口に立つ
  // カチオーネ（第 7 章）：研究所から浜まで。銀の舟で先に行き、港で合流する。マジックに勝つと、広場の人たちを見に行く
  const cation7 = f => !!(f.c7_go && !f.c7_boat) || !!(f.c7_in && !f.c7_magic);
  // 第 8 章：山道と夜の谷ではグリニャとボーカ。灯は、〈脱離〉のそばに黄色いナトリウム、カーボのうしろにアンチモンの一族。仕掛けの中では、線が見えにくいので出さない
  const pals8 = f => v8key() ? [] : solo8() ? ['naLamp'] : flat8() && f.c8_out ? [...(f.c8_yama && !f.c8_tabi ? ['grignard', 'boka'] : f.c8_kane && !f.c8_wa ? ['boka', 'grignard'] : f.c8_naka && !f.c8_kuruma ? ['boka'] : []), 'sbLamp'] : [];
  // 第 9 章：ボーカが、ずっとついてくる。仕掛けの中と、カーボがジアゾのとなりに座るあいだは、出さない
  const pals9 = f => f.c9_go && !f.c9_kura && !v9key() && !(f.c9_karui && !f.c9_sayo) ? ['boka'] : [];
  // 第 10 章：ボーカが、ずっとついてくる。火の先まわりの面と、灯台の階段・岬の岩かげにひとりでいるあいだは、出さない
  const pals10 = f => f.c10_kita && actKey() == null && !(f.c10_yoru && !f.c10_kai) && !(f.c10_misaki && !f.c10_note) && !(f.c10_toto && S.map === 'lab') ? ['boka'] : [];
  const pals = () => in10() ? pals10(S.flags) : in9() ? pals9(S.flags) : in8() ? pals8(S.flags) : S.flags.ch6 && !S.flags.c6_boss ? ['tempo', 'toko'].filter(id => S.flags['c6_' + id]) : in7() && cation7(S.flags) ? ['cation'] : [];
  const standAt = () => chainOn() ? chainArea().stand : S.map === 'slope' && S.flags.c6_peruo1 && !S.flags.c6_boxes ? map().stand : null;
  function palEvents() {
    const st = standAt();
    return st ? pals().map(id => ({ x: st[id][0], y: st[id][1], sprite: id, on: 'bump', pal: id })) : [];
  }
  const HINT = {
    // 連鎖の 3 か所：やり直した回数ごとのヒント（最後は、小瓶を渡す順番をぜんぶ教える。maps.js の answer と同じ）
    lane: [['テンポ「『!』の出ている人は、次のひと息でうつる。……じゃが、その先に誰がおるかも、見ておくんじゃ」', 'テンポ「二重結合が 1 つだけの人は、ひと息ぶん、もちこたえる。急ぐのは、どちらかの？」'],
      ['テンポ「うつっても、その先に誰もおらん人がおる。その人は、トコに手当てを任せるんじゃ」'],
      ['テンポ「1 本目は、アマニ油の絵描きじゃ。あの人の先には、料理人と家具職人が並んでおる」'],
      ['テンポ「1 本目は、アマニ油の絵描き。2 本目は、オリーブ油売りじゃ」', 'テンポ「干物屋のおじいさんは、のまれても、その先に誰もおらん。トコが手当てしてくれる」']],
    chika: [['テンポ「トルエンの樽は、壁になる。半分だけの壁でも、残りの半分をふさげば、そこで止まる」', 'テンポ「メタクリル酸メチルの樽は、ひと息ぶん遅い。その遅れを、うまく使うんじゃ」'],
      ['テンポ「トルエンの樽の真上に小瓶を入れてみよ。上と下の段が、いっぺんにふさがる」'],
      ['テンポ「1 本目は、上の段じゃ。赤い樽の、すぐ左に入れるんじゃ」'],
      ['テンポ「1 本目は、上の段の、赤い樽のすぐ左」', 'テンポ「2 本目は、下の段のトルエンのうち、左のほうの真上」', 'テンポ「3 本目は、下の段の、左から 2 番目じゃ」']],
    kuramae: [['テンポ「ふたの開いた樽にはトコの BHT、閉じた樽にはわしの一族じゃ。数が足りるように、どこでふさぐかを先に決めるんじゃ」', 'テンポ「『!』が出てからでは、間に合わんこともある。先回りして渡してもよいのじゃぞ」'],
      ['テンポ「『!』の樽だけを追っても、間に合わん。2 本目は、まだ『!』の出ておらん樽に、先回りじゃ」'],
      ['テンポ「1 本目は、上の段じゃ。赤い樽のすぐ右に、わしの小瓶を入れるんじゃ」'],
      ['テンポ「1 本目は、上の段の、赤い樽のすぐ右に、わしの小瓶」', 'テンポ「2 本目は、下の段の、左から 5 番目に、トコの BHT」', 'テンポ「3 本目は、下の段の、トルエンのすぐ左に、わしの小瓶じゃ」']],
    slope: ['テンポ「朝日は東から差しておる。木と木箱の西どなりは、影になるの」', 'テンポ「青い札の箱は、日なたに置いても割れん。……日よけになると思わんか」'],
  };
  function palTalk(id) {
    UI.held = null;
    const k = S.map === 'slope' ? 'slope' : chainKey();
    if (id === 'tempo') return message(k === 'slope' ? HINT.slope : HINT[k][Math.min(chainTries(k), HINT[k].length - 1)]);
    if (k === 'slope') return askSlopeReset();
    message('トコ「はじめから、やり直す？」', () => { UI.choice = [{ t: 'はじめからやり直す', fn: chainReset }, { t: 'このまま続ける' }]; renderOverlay(); });
  }
  // カーボの歩いたあとを、テンポとトコがたどる（ぶつからない）
  function palStep(ox, oy) {
    UI.trailFrom = UI.trail ? UI.trail.slice() : null;
    UI.trail = [[ox, oy], ...(UI.trail || [[ox, oy]])].slice(0, 3);
  }
  function drawPals(camX, camY, colors) {
    const ids = pals();
    if (!ids.length || standAt()) return;
    if (!UI.trail) { UI.trail = [[S.x, S.y], [S.x, S.y]]; UI.trailFrom = null; }
    const t = UI.move ? Math.min(1, (performance.now() - UI.move.t0) / STEP_MS) : 1;
    ids.slice().reverse().forEach(id => {
      const i = ids.indexOf(id), p = UI.trail[i] || UI.trail[UI.trail.length - 1], q = (UI.trailFrom && UI.move && UI.trailFrom[i]) || p;
      const x = q[0] + (p[0] - q[0]) * t, y = q[1] + (p[1] - q[1]) * t;
      Sprites.drawChar(ctx, id, (x - camX) * TILE, (y - camY) * TILE + (onRaft(x) ? sway() : 0), TILE, { colors });
    });
  }
  // 連鎖の印：赤い相手、次のひと息でうつる相手（!）、小瓶を持っている相手
  function drawChain(camX, camY) {
    if (!chainArea() || !chainOn()) return;
    const A = chainArea(), st = chainSt(), th = CH.threat(A, st), t = performance.now() / 1000;
    for (const id of Object.keys(A.nodes)) {
      const [x, y] = id.split(',').map(Number), px = (x - camX) * TILE, py = (y - camY) * TILE;
      if (st.red.includes(id)) {
        ctx.fillStyle = `rgba(255, 70, 50, ${0.28 + 0.12 * Math.sin(t * 5)})`; ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
        ctx.strokeStyle = `rgba(255, 90, 60, ${0.6 + 0.3 * Math.sin(t * 5)})`; ctx.lineWidth = 2; ctx.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2);
      } else if (st.ex.includes(id)) {
        ctx.fillStyle = 'rgba(255, 150, 60, .22)'; ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
      }
      if (st.prot[id]) {
        const blue = st.prot[id] === 'b';
        ctx.fillStyle = '#e8f4ff'; ctx.fillRect(px + TILE - 9, py + 1, 7, 10);
        ctx.fillStyle = blue ? '#4a7ab0' : '#3aa08a'; ctx.fillRect(px + TILE - 8, py + 5, 5, 5);
        ctx.fillStyle = '#2a3a4a'; ctx.fillRect(px + TILE - 8, py, 5, 2);
      }
      if (th.includes(id) && !busy()) {
        const bob = reduceMotion ? 0 : Math.round(Math.sin(t * 6) * 1.5);
        ctx.save(); ctx.font = `bold ${Math.round(TILE * 0.45)}px sans-serif`; ctx.textAlign = 'center';
        ctx.lineWidth = 3; ctx.strokeStyle = '#3a0a00'; ctx.strokeText('!', px + TILE / 2, py + TILE * 0.32 + bob);
        ctx.fillStyle = '#ffd75e'; ctx.fillText('!', px + TILE / 2, py + TILE * 0.32 + bob); ctx.restore();
      }
    }
  }

  // ---- 第 6 章：風車小屋への坂（白い札の木箱を、坂の下の氷室へ） ----
  const SL = Maps.SLOPE;
  const box = () => { if (!S.c6box || !S.c6box.every(b => b.k)) S.c6box = SL.init(); return S.c6box; };
  const crateAt = (x, y) => S.map === 'slope' ? box().find(b => !b.done && b.x === x && b.y === y) : null;
  // 割れた箱は、はじめの場所に戻す（ほかの箱やカーボがいたら、坂の上の空いている場所へ）
  function crateHome(b) {
    const i = box().indexOf(b), h = SL.crates[i];
    const free = (x, y) => !box().some(o => o !== b && !o.done && o.x === x && o.y === y) && !(S.x === x && S.y === y) && passableTile(tileAt(x, y)) && !eventAt(x, y);
    // 代わりの場所は、四方から押せる 2 段目を先に探す（すみや壁ぎわに置くと、動かせなくなる）
    const spots = [[h.x, h.y], ...[2, 3, 1].flatMap(y => [...Array(7)].map((_, k) => [k + 2, y]))];
    const p = spots.find(([x, y]) => free(x, y));
    if (p) [b.x, b.y] = p;
  }
  // つかんでいる木箱（目の前にあるあいだだけ。横を向く・箱が割れる・氷室に入ると、はなす）
  const frontCrate = () => crateAt(S.x + DIRS[S.dir][0], S.y + DIRS[S.dir][1]);
  const grabbed = () => { if (UI.grab && UI.grab !== frontCrate()) UI.grab = null; return UI.grab || null; };
  // 木箱を置けないマス（壁・ほかの箱・出口や人・坂の入口）
  const crateStop = (x, y) => !passableTile(tileAt(x, y)) || crateAt(x, y) || eventAt(x, y) || (map().noCrate || []).some(([a, b]) => a === x && b === y);
  function toggleGrab(b) {
    UI.grab = grabbed() ? null : b; Sound.se('blip');
    if (UI.grab && (UI.grabTip = (UI.grabTip || 0) + 1) <= 2) flash('木箱をつかんだ。うしろへ進むと、引っ張れる');   // 案内は、はじめの 2 回だけ
  }
  // うしろへ 1 マス下がりながら、目の前の箱を引く。向きは変えない
  function pullCrate(b, dx, dy) {
    const nx = S.x + dx, ny = S.y + dy;
    if (!passableTile(tileAt(nx, ny)) || crateAt(nx, ny) || eventAt(nx, ny) || crateStop(S.x, S.y)) { UI.held = null; return flash('ここでは、これ以上引っ張れない', 'bad'); }
    const ox = S.x, oy = S.y;
    UI.move = { fx: ox, fy: oy, t0: performance.now() };
    UI.slide = { b, fx: b.x, fy: b.y, t0: UI.move.t0 };
    b.x = ox; b.y = oy; S.x = nx; S.y = ny;
    palStep(ox, oy);
    checkCrates();
    save();
  }
  // 箱を動かしたあと：日よけがなくなって日に当たる箱も、ここで割れる
  function checkCrates() {
    const broken = SL.broken(map(), box());
    if (!broken.length) return;
    UI.held = null; UI.grab = null; Sound.se('hurt');
    const where = broken.some(o => SL.hot(map(), o.x, o.y)) ? 'ランプのそばで' : '日に当たって';
    message([T('白い札の木箱が{0}温まり、中のかけらが割れた！', tr(where)), broken.length > 1 ? T('（{0} 箱。つんとしたにおいが広がる。……箱は、坂の上に戻された）', broken.length) : '（つんとしたにおいが広がる。……箱は、坂の上に戻された）'],
      () => { broken.forEach(o => { o.x = -1; }); broken.forEach(crateHome); save(); });
  }
  function pushCrate(b, dx, dy) {
    const bx = b.x + dx, by = b.y + dy, ch = tileAt(bx, by);
    if (ch === '氷') {
      if (b.k === 'D') { UI.held = null; message('トコ「青い札の箱は、冷やさなくても平気よ。氷室は、白い札の箱のためにあけておきましょう」'); return false; }
      b.done = true;
      const all = box().filter(o => o.k === 'B'), n = all.filter(o => o.done).length;
      if (n === all.length) S.flags.c6_boxes = true;   // 場面の途中で閉じても、柵が開いたままになるように
      Sound.se('chest'); save(); refreshHud();
      if (n === all.length) { UI.held = null; playScene('c6_boxes_done', () => refreshHud()); }
      else { flash(T('白い札の木箱を、氷室に入れた（{0}/{1}）', n, all.length)); checkCrates(); }
      return true;
    }
    if (crateStop(bx, by)) {
      if (UI.held) { UI.held = null; flash('これ以上は押せない。「話す・調べる」でつかむと、引っ張れる', 'bad'); }
      return false;
    }
    UI.slide = { b, fx: b.x, fy: b.y, t0: 0 };
    b.x = bx; b.y = by;
    checkCrates();
    save();
    return true;
  }
  function askSlopeReset() {
    UI.held = null;
    if (S.flags.c6_boxes) return message('トコ「氷室の中は、冷たくて暗いわ。……ペルオさんのかけらは、もう割れない」');
    message('トコ「箱を、みんな坂の上に戻しましょうか？（氷室に入れた箱は、そのまま）」', () => {
      UI.choice = [{ t: '戻してもらう', fn: () => { slopeHome(); save(); render(); message('（木箱を、坂の上に戻した）'); } }, { t: 'このまま続ける' }];
      renderOverlay();
    });
  }
  // 箱に囲まれてトコのところへ行けないときのために、メニューからも戻せる。カーボは入口に立つ
  function slopeRestart() {
    [S.x, S.y] = [11, 2]; S.dir = 'left'; UI.move = null; UI.held = null; UI.grab = null;
    slopeHome(); save(); render(); message('（トコに頼んで、木箱を坂の上に戻してもらった）');
  }
  const slopeOn = () => S.map === 'slope' && S.flags.c6_peruo1 && !S.flags.c6_boxes;
  function slopeHome() { const bs = box().filter(b => !b.done); bs.forEach(b => { b.x = -1; }); bs.forEach(crateHome); }
  // 坂：日なたのうち、木と木箱の影になっているマスを暗くする。ランプのとなりは赤く。木箱を描く
  function drawSlope(camX, camY) {
    const m = map(), bs = box();
    for (let y = 0; y < m.grid.length; y++) for (let x = 0; x < m.grid[y].length; x++) {
      const px = (x - camX) * TILE, py = (y - camY) * TILE;
      if (m.grid[y][x] === '陽' && !SL.sunny(m, bs, x, y)) { ctx.fillStyle = 'rgba(20, 40, 30, .42)'; ctx.fillRect(px, py, TILE, TILE); }
      if (SL.hot(m, x, y) && !Sprites.SOLID.has(m.grid[y][x])) { ctx.fillStyle = 'rgba(255, 170, 70, .32)'; ctx.fillRect(px, py, TILE, TILE); }
    }
    const sl = UI.slide && UI.move && UI.slide.t0 === UI.move.t0 ? UI.slide : null, t = sl ? Math.min(1, (performance.now() - sl.t0) / STEP_MS) : 1, held = grabbed();
    for (const b of bs) if (!b.done) {
      const mv = sl && sl.b === b, px = ((mv ? sl.fx + (b.x - sl.fx) * t : b.x) - camX) * TILE, py = ((mv ? sl.fy + (b.y - sl.fy) * t : b.y) - camY) * TILE;
      Sprites.drawChar(ctx, b.k === 'B' ? 'crateBPO' : 'crateDTBP', px, py, TILE);
      if (b === held) { ctx.strokeStyle = '#ffd75e'; ctx.lineWidth = 3; ctx.strokeRect(px + 1.5, py + 1.5, TILE - 3, TILE - 3); }
    }
  }

  // ---- 第 7 章：いかだ（論理は maps.js の RAFT） ----
  const { RAFT, RAFTS, LAMP } = Maps;
  const raftOn = () => !!RAFTS[S.map] && !(RAFTS[S.map].gone && S.flags[RAFTS[S.map].flag]);
  function raft() {
    const R = RAFTS[S.map], all = S.c7r || (S.c7r = {});
    if (!all[S.map]) all[S.map] = { ...RAFT.pack(R.start()), asked: false };
    return { R, s: RAFT.unpack(all[S.map]), rec: all[S.map] };
  }
  const walkAt = (x, y) => {
    if (raftOn() && tileAt(x, y) === '~') { const { R, s } = raft(); return !!RAFT.tile(R, s, x, y).walk; }
    return passableTile(tileAt(x, y));
  };
  function raftMove(r, to) {
    Object.assign(r.rec, RAFT.pack(to.s));
    // うしろのカチオーネが、板のないところに取り残されないように
    if (UI.trail) UI.trail = UI.trail.map(([x, y]) => walkAt(x, y) ? [x, y] : [S.x, S.y]);
    save(); refreshHud(); Sound.se(r.R.night ? null : 'blip');
    return RAFT.bridged(r.R, to.s) && !RAFT.bridged(r.R, r.s);
  }
  const YES = ['いいよ！', 'はーい、詰めまーす。', 'そっち空いてる？ いくね。', 'いいよー。', 'さっきもどいたのに。……いいよ！'];
  // 板の上で、向いている席に話しかける。岸や渡し板の上では何も起きない（false）
  function raftAct() {
    const r = raft(), { R, s } = r, i = ['up', 'right', 'down', 'left'].indexOf(S.dir), [ax, ay] = RAFT.pos(R, R.an);
    const [dx, dy] = DIRS[S.dir], here = RAFT.tile(R, s, S.x, S.y).plank;
    if (R.night && ((S.x + dx === ax && S.y + dy === ay && !here) || (here === R.an && S.dir === 'left'))) return message('（青い、やわらかい布だ。どこかで見た気がする）');
    if (!here) return RAFT.tile(R, s, S.x, S.y).walk ? message('（板の上に立って、話しかけよう）') : undefined;
    const to = RAFT.talk(R, s, here, i);
    if (to.s) {
      if (R.night) {
        if (!r.rec.asked) return raftAsk(r, to);
        const ok = raftMove(r, to);
        return message('（返事がない）', ok ? () => playScene('c7_bridge') : null);
      }
      r.rec.n = (r.rec.n || 0) + 1;
      const ok = raftMove(r, to);
      return message([to.kind === 'H' ? `水素の子「${YES[(r.rec.n - 1) % YES.length]}」` : r.rec.n % 2 ? 'メチルの板「よっこらしょ。動きますよ」' : 'メチルの板「はいはい。足もと、お気をつけて」',
        ...(ok ? ['（橋がかかって、揺れが止まった。渡れる！）'] : [])]);
    }
    if (R.night) return message({
      empty: '（青い空席だ。ゆっくり、明るくなったり暗くなったりしている）', path: '（となりの板へ、つながっている）',
      self: '（返事がない。この板には、もう空席がある。動かせるのは、この板とつながった板の人だ）',
      far: '（返事がない。ここは、空席のある板とつながっていない）',
      end: '（返事がない。ここは端の板だ。端の板には、空席をつくれない）',
      thin: '（返事がない。この人が抜けると、足もとの板が端になる。端の板には、空席をつくれない）',
      narrow: '（返事がない。空席の先に、板の入る場所がない）',
    }[to.no]);
    message({
      empty: '（青く光る空席だ。となりの板の子が、ここへ移れる）', path: '（となりの板へ、つながっている）',
      self: '水素の子「ぼくのとなりが、その空席だよ。同じ板の中では、動いても意味がないんだ」',
      far: to.kind === 'M' ? 'メチルの板「空席のとなりの板についていないと、動けませんよ」' : '水素の子「ぼくは、いまは動けないよ。空席のある板と、つながってる板の子に、声をかけて」',
      end: '（端の板は、岸の綱につながっている。席は空けられない）',
      thin: 'メチルの板「わたしが抜けると、この板が端っこになっちゃう。端の板は、空席を持てないんです」',
      narrow: 'メチルの板「空席の先に、わたしの入る場所がありません。別の席を空けてくださいな」',
    }[to.no]);
  }
  // 夜のいかだの、最初の 1 手。何度やめてもよい。動かしたことは記録して、もう聞かない
  function raftAsk(r, to) {
    const ask = () => message('（返事がない。それでも、動かす？）', () => {
      UI.choice = [{ t: 'やめておく', fn: () => playScene('c7_still') },
        { t: '動かす', fn: () => { r.rec.asked = true; const ok = raftMove(r, to); playScene('c7_move', ok ? () => playScene('c7_bridge') : null); } }];
      renderOverlay();
    });
    if (r.rec.seen) return ask();
    r.rec.seen = true;
    playScene('c7_noreply', ask);
  }
  // 向こう岸に着いた
  function raftOver() {
    if (!raftOn()) return false;
    const R = RAFTS[S.map];
    if (S.x < RAFT.right(R) || S.flags[R.flag]) return false;
    S.flags[R.flag] = true; UI.held = null; refreshHud();
    // 会話の途中で閉じても、いかだの上からやり直せるように、保存は会話の終わりに（hold）
    // 会話のないいかだは、ここでは保存しない（すぐ次のマップへ移って、そこで保存する。出口のマスの上で再開しないように）
    if (!R.over) return false;
    playScene(R.over, null, true); return true;
  }
  function raftRestart() {
    const r = raft();
    Object.assign(r.rec, RAFT.pack(r.R.start()));
    [S.x, S.y] = [r.R.l, 5]; S.dir = 'right'; UI.move = null; UI.held = null; UI.trail = null;
    save(); render(); message('（いかだを、はじめの形に戻した）');
  }
  // 揺れ（空席が第二級のあいだ）。いかだと、その上のカーボがいっしょに動く
  const sway = () => raftOn() && !reduceMotion && !RAFT.stable(raft().s) ? Math.sin(performance.now() / 385) * 2.4 : 0;
  const onRaft = x => raftOn() && x > RAFTS[S.map].l && x < RAFT.right(RAFTS[S.map]);
  function drawRaft(camX, camY) {
    const { R, s } = raft();
    paintGoal(ctx, R, s, camX, camY, performance.now() / 1000);
    ctx.save(); ctx.translate(0, sway());
    paintRaft(ctx, R, s, camX, camY, performance.now() / 1000);
    ctx.restore();
  }
  // 橋をかける場所のしるし（白い点線）。板が届いたら、向こう岸までの渡し板のところだけに出す
  function paintGoal(ctx, R, s, camX, camY, t) {
    if (!R.g || RAFT.bridged(R, s)) return;
    const [gx, gy] = RAFT.pos(R, R.g), x = (gx - camX) * TILE + 16, y = (gy - camY) * TILE + 16;
    ctx.save();
    ctx.globalAlpha = (R.night ? 0.55 : 0.8) + 0.2 * Math.sin(t * 3); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    if (!RAFT.planks(s).has(R.g)) ctx.strokeRect(x - 15, y - 15, 30, 30);
    ctx.strokeRect(x + 19, y - 8, (RAFT.right(R) - gx) * TILE - 38, 16);
    ctx.restore();
  }
  // いかだの絵。マップと、渡り方の図の両方で使う
  function paintRaft(ctx, R, s, camX, camY, t) {
    const N = R.night, st = RAFT.stable(s), ga = RAFT.bridged(R, s), l = R.l, r = RAFT.right(R);
    const px = c => (RAFT.pos(R, c)[0] - camX) * TILE + 16, py = c => (RAFT.pos(R, c)[1] - camY) * TILE + 16, X = x => (x - camX) * TILE;
    const box = (x, y, w, h, col, rad = 0) => { ctx.fillStyle = col; ctx.beginPath(); if (rad && ctx.roundRect) ctx.roundRect(x, y, w, h, rad); else ctx.rect(x, y, w, h); ctx.fill(); };
    const ball = (x, y, rr, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill(); };
    const gold = () => { ctx.strokeStyle = '#ffc83d'; ctx.lineWidth = 2.5; ctx.stroke(); };
    const wood = N ? '#3b3326' : '#a9773f', edge = N ? '#2a241a' : '#7d5427';
    box(X(l + 1), py(R.an) - 9, TILE + 6, 18, wood, 2);                               // 岸の綱につないだ渡し板
    if (ga) box(X(r - 1) - 6, py(R.g) - 9, TILE + 6, 18, N ? '#6a7f94' : '#e0b060', 2);   // 橋
    for (const e of s.B) {
      const [a, b] = e.split('|');
      for (const [w, col] of [[19, edge], [16, wood]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(px(a), py(a)); ctx.lineTo(px(b), py(b)); ctx.stroke(); }
    }
    for (const c of RAFT.planks(s)) {
      const x0 = px(c), y0 = py(c), end = c !== R.an && RAFT.nb(s, c).length === 1;
      box(x0 - 15, y0 - 15, 30, 30, edge, 5); box(x0 - 14, y0 - 14, 28, 28, end ? (N ? '#4b4030' : '#c79655') : wood, 4);
      if (!N && !end) for (const k of [-5, 4]) box(x0 - 12, y0 + k, 24, 1.2, edge);
      if (N && c === R.an) { box(x0 - 11, y0 + 3, 12, 6, '#2f7fe0', 2); box(x0 - 2, y0 + 6, 5, 7, '#2f7fe0', 1); }      // 青い布の切れはし
      for (let i = 0; i < 4; i++) {
        if (s.B.has(RAFT.bond(c, RAFT.at(c, i))) || (c === R.an && i === 3) || (ga && c === R.g && i === 1 && !(c === s.A && i === s.h))) continue;
        const x = x0 + RAFT.D[i][0] * 22, y = y0 + RAFT.D[i][1] * 22;
        if (c === s.A && i === s.h) {                                                 // 空席。夜は約 4 秒で、息をするように明滅する
          const k = st && N ? 0.75 : 0.55 + 0.45 * Math.sin(t * (N ? 1.57 : 3));
          ctx.save(); ctx.globalAlpha = 0.35 + 0.6 * Math.max(0, k); ball(x, y, 9, '#3aa0ff'); ball(x, y, 5, '#c8ecff'); ctx.restore();
          continue;
        }
        ball(x, y, 7, N ? '#1c2836' : '#f7fbff');
        if (!N) {
          ctx.strokeStyle = '#8ea3b5'; ctx.lineWidth = 1; ctx.stroke();
          if (RAFT.talk(R, s, c, i).s) gold();
          ball(x - 2.4, y - 0.5, 1.1, '#234'); ball(x + 2.4, y - 0.5, 1.1, '#234');
        }
      }
      if (end && !(ga && c === R.g)) {                                                // 端の 1 枚板（メチル）に乗っている人
        const n = RAFT.nb(s, c)[0], i = [0, 1, 2, 3].find(k => RAFT.at(n, k) === c);
        if (N) { ball(x0, y0 - 6, 5, '#2f3b49'); box(x0 - 6, y0 - 2, 12, 12, '#26313e', 3); }
        else { Sprites.drawChar(ctx, 'metman', x0 - 13, y0 - 14, 26); if (RAFT.talk(R, s, n, i).s) { ctx.beginPath(); ctx.rect(x0 - 14, y0 - 14, 28, 28); gold(); } }
      }
    }
  }
  // いまのいかだに足りないもの（マップ名のうしろに出す）
  function raftState() {
    const { R, s } = raft();
    if (RAFT.bridged(R, s)) return T('　橋がかかった。渡れる');
    return RAFT.planks(s).has(R.g) ? T('　板は届いた・まだ揺れている') : RAFT.stable(s) ? T('　板が届いていない・揺れは止まった') : T('　板が届いていない・揺れている');
  }
  // ---- いかだの渡り方。図は、ほんもののいかだと同じ決まり（RAFT）と同じ絵で描く ----
  // hero: カーボの立つ板、to: 話しかける向き、g: 点線の場所
  const RAFT_FIG = {
    h: { B: [['0,1', '1,1', '2,1', '3,1']], A: '1,1', h: 0, hero: '2,1', to: 0, W: 288, H: 96 },
    m: { B: [['0,1', '1,1', '2,1'], ['1,1', '1,2'], ['2,1', '2,2']], A: '2,1', h: 1, hero: '1,1', to: 2, W: 288, H: 152 },
    s2: { B: [['0,1', '1,1', '2,1']], A: '1,1', h: 0, W: 208, H: 152, num: true },
    s3: { B: [['0,1', '1,1', '2,1'], ['1,1', '1,2']], A: '1,1', h: 0, W: 208, H: 152, num: true },
  };
  function vRaftHelp() {
    const N = raft().R.night, fig = (k, after) => `<canvas data-fig="${k}"${after ? ' data-after="1"' : ''} width="${RAFT_FIG[k].W}" height="${RAFT_FIG[k].H}" aria-hidden="true"></canvas>`;
    const move = k => `<div class="raft-fig raft-move">${fig(k)}<b>→</b>${fig(k, true)}</div>`;
    return `<div class="menu win log-win">
      <h3>${T('いかだの渡り方')}</h3>
      <div class="log raft-help" id="log">
        ${N ? `<p class="accent">${T('夜も、決まりは昼と同じ。ただし、暗くて返事もないので、動ける相手に金色のふちはつかない。')}</p>` : ''}
        <h4>${T('1. めあて')}</h4>
        <p>${T('次の 2 つがそろうと、橋がかかって、向こう岸へ渡れる。')}</p>
        <ul><li>${T('右の <b>白い点線</b> のところまで、板が届いている')}</li><li>${T('いかだの <b>揺れ</b> が止まっている')}</li></ul>
        <h4>${T('2. 動かし方')}</h4>
        <p>${T('<b class="raft-blue">青い空席</b> のある板と、つながっている板に乗る。そこから、水素の子か、端の板の人のほうを向いて「話す・調べる」。金色のふちの相手が、いま動ける。')}</p>
        <p>${T('<b>{0}</b>：{1}', T('水素の子'), T('空席へ移る。もといた席が、新しい空席になる。板の形は変わらない。空席を運びたいときに使う。'))}</p>
        ${move('h')}
        <p>${T('<b>{0}</b>：{1}', T('端の板（メチル）'), T('板ごと、空席の向いている先へ移る。板の形が変わる。橋をのばすときに使う。'))}</p>
        ${move('m')}
        <h4>${T('3. 揺れの止め方')}</h4>
        <p>${T('空席のある板に、つながっている板の数で決まる。橋をのばしたら、空席を、3 枚とつながった板へ運ぶ。')}</p>
        <div class="raft-fig"><figure>${fig('s2')}<figcaption>${T('2 枚（第二級）：揺れる')}</figcaption></figure><figure>${fig('s3')}<figcaption>${T('3 枚（第三級）：止まる')}</figcaption></figure></div>
        <h4>${T('4. こまったとき')}</h4>
        <ul><li>${T('点線のとなりの板で、点線のほうを向いた席を空席にする。そのあと端の板を動かすと、点線のところへ入る。')}</li>
          <li>${T('端の板には、空席をつくれない（第一級カチオンは不安定）。')}</li>
          <li>${T('どう動かしても、逆に動かせば元に戻る。メニューから、はじめの形にも戻せる。')}</li></ul>
      </div>
      <div class="center"><button class="btn" data-act="raftHelp">${T('とじる')}</button></div>
    </div>`;
  }
  function drawRaftHelp() {
    document.querySelectorAll('canvas[data-fig]').forEach(c => {
      const F = RAFT_FIG[c.dataset.fig], g = c.getContext('2d'), after = !!c.dataset.after;
      const R = { w: 4, h: 3, l: 0, an: '0,1', g: c.dataset.fig === 'm' ? '3,1' : null }, s0 = { B: RAFT.make(...F.B), A: F.A, h: F.h };
      const s = after ? RAFT.talk(R, s0, F.hero, F.to).s : s0, camX = 1, camY = 3.75, P = (k, i) => { const [x, y] = RAFT.pos(R, k); return [(x - camX) * TILE + 16 + (i == null ? 0 : RAFT.D[i][0] * 22), (y - camY) * TILE + 16 + (i == null ? 0 : RAFT.D[i][1] * 22)]; };
      g.imageSmoothingEnabled = false;
      g.fillStyle = '#1f4e6e'; g.fillRect(0, 0, c.width, c.height);
      if (R.g && !after) { const [x, y] = P(R.g); g.strokeStyle = '#fff'; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(x - 15, y - 15, 30, 30); g.setLineDash([]); }
      paintRaft(g, R, s, camX, camY, 0.5);
      if (F.hero) { const [x, y] = P(F.hero); Sprites.drawChar(g, 'hero', x - 16, y - 16, TILE, { colors: S.party.map(id => comp(id).color), dir: ['up', 'right', 'down', 'left'][F.to] }); }
      if (F.hero && !after) {
        // 動く相手から、行き先への矢印
        const m = c.dataset.fig === 'm', a = m ? P(RAFT.at(F.hero, F.to)) : P(F.hero, F.to), b = m ? P(R.g) : P(F.A, F.h), y = m ? 0 : -14;
        const from = m ? [a[0] + 14, a[1] + 14] : [a[0] - 4, a[1] - 8], to = m ? [b[0], b[1] + 18] : [b[0] + 5, b[1] - 9], q = m ? [b[0], a[1] + 26] : [(a[0] + b[0]) / 2, a[1] + y - 8];
        g.strokeStyle = g.fillStyle = '#ffc83d'; g.lineWidth = 3; g.beginPath(); g.moveTo(...from); g.quadraticCurveTo(...q, ...to); g.stroke();
        const an = Math.atan2(to[1] - q[1], to[0] - q[0]); g.save(); g.translate(...to); g.rotate(an); g.beginPath(); g.moveTo(5, 0); g.lineTo(-6, -6); g.lineTo(-6, 6); g.fill(); g.restore();
      }
      if (F.num) RAFT.nb(s, s.A).sort((a, b) => P(a)[0] - P(b)[0] || P(a)[1] - P(b)[1]).forEach((k, i) => {
        const [x, y] = P(k), bx = x + 13, by = y - 13;
        g.fillStyle = '#ffc83d'; g.beginPath(); g.arc(bx, by, 9, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#000'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, bx, by + 1);
      });
    });
  }

  // ---- 第 7 章：プロトンの灯（論理は maps.js の LAMP） ----
  const lamp = () => S.c7l || (S.c7l = LAMP.init());
  const doorOpen = k => !!lamp().open[k] || (k === '6,0' && !!S.flags.c7_zdoor);
  function lampEvents() {
    if (S.map !== LAMP.map) return [];
    const [sx, sy] = LAMP.spring, [gx, gy] = LAMP.guard, [mx, my] = LAMP.magic;
    return [
      ...Object.keys(LAMP.doors).filter(k => !doorOpen(k)).map(k => { const [x, y] = k.split(',').map(Number); return { x, y, on: 'bump', lamp: 'door', k }; }),
      { x: sx, y: sy, on: 'bump', lamp: 'spring' },
      { x: gx, y: gy, on: 'bump', sprite: 'amine', lamp: 'guard' },
      ...(S.flags.c7_zdoor ? [] : [{ x: mx, y: my, on: 'bump', sprite: 'magic', lamp: 'magic' }]),
    ];
  }
  function lampAct(ev) {
    UI.held = null;
    const st = lamp();
    if (ev.lamp === 'spring') { st.l = 4; save(); refreshHud(); Sound.se('heal'); return message('（ランタンに、青白い灯がともった）'); }
    if (ev.lamp === 'guard') return message('アミンの見張り「プロトンの匂いがする……」');
    if (ev.lamp === 'magic') return message('マジック「扉の札に、誰にプロトンをつければ開くか、書いてございます」');
    const nm = tr(LAMP.name[LAMP.doors[ev.k][0]]), was = st.l, r = LAMP.tryDoor(st, ev.k, ['up', 'right', 'down', 'left'].indexOf(S.dir));
    if (r === 'back') return message('（扉の裏側だ。こちらには札がない。反対側からしか開けられない）');
    if (r === 'dark') return message(T('（札には「{0}」。灯がないと開かない）', nm));
    if (r === 'weak') return message(T('（札には「{0}」。{1}では弱すぎて、プロトンがつかない）', nm, tr(LAMP.lights[was])));
    if (ev.k === '6,0') S.flags.c7_zdoor = true;
    save(); refreshHud(); Sound.se('chest');
    message(ev.k === '6,0' ? '（ベンゼンの扉が開いた！ 奥に、小さな舞台が見える）' : T('（{0}の扉が開いた。もう閉じない）', nm));
  }
  // 1 歩ごとに、水路と見張りを確かめる
  function lampStep() {
    if (S.map !== LAMP.map || S.flags.c7_zdoor) return false;
    const r = LAMP.enter(map(), lamp(), S.x, S.y);
    if (!r) return false;
    UI.held = null; save(); refreshHud();
    if (r === 'steal') { Sound.se('ng'); message(['アミンの見張り「プロトン。……いただき。はい、交代ー」', '（灯を持っていかれた。泉で、ともし直そう）']); return true; }
    Sound.se('blip');
    if (!S.flags.c7_l2) { S.flags.c7_l2 = true; playScene('c7_l2'); return true; }
    message(T('（{0}の水路に入った。灯が、{1}に変わった）', tr(LAMP.canal[tileAt(S.x, S.y)][1]), tr(LAMP.lights[lamp().l])));
    return true;
  }
  function lampRestart() {
    S.c7l = LAMP.init(); lamp().l = 4;
    [S.x, S.y] = [7, 11]; S.dir = 'up'; UI.move = null; UI.held = null; UI.trail = null;
    save(); render(); message('（はじめから、やり直した）');
  }
  function drawLamp(camX, camY) {
    const g = map().grid, X = x => (x - camX) * TILE, Y = y => (y - camY) * TILE;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y].length; x++) {
      const c = LAMP.canal[g[y][x]];
      if (c) { ctx.font = 'bold 11px sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.fillStyle = '#fff'; ctx.strokeText(tr(c[1]), X(x) + 16, Y(y) + 17, TILE - 2); ctx.fillText(tr(c[1]), X(x) + 16, Y(y) + 17, TILE - 2); }
      if (Math.abs(x - LAMP.guard[0]) + Math.abs(y - LAMP.guard[1]) === 1 && !Sprites.SOLID.has(g[y][x])) { ctx.fillStyle = 'rgba(80, 110, 255, .3)'; ctx.fillRect(X(x), Y(y), TILE, TILE); }
    }
    for (const [k, [kind, plate]] of Object.entries(LAMP.doors)) {
      const [x, y] = k.split(',').map(Number), px = X(x), py = Y(y);
      if (doorOpen(k)) { ctx.fillStyle = '#5b3d1e'; ctx.fillRect(px, py, 4, TILE); ctx.fillRect(px + TILE - 4, py, 4, TILE); continue; }
      ctx.fillStyle = '#5b3d1e'; ctx.fillRect(px, py, TILE, TILE); ctx.fillStyle = '#a8713a'; ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
      // 札（白い四角）のある側からしか、開けられない
      const [dx, dy] = RAFT.D[plate];
      ctx.fillStyle = '#fff'; ctx.fillRect(px + 16 + dx * 13 - (dx ? 3 : 12), py + 16 + dy * 13 - (dy ? 3 : 12), dx ? 6 : 24, dy ? 6 : 24);
      ctx.fillStyle = '#1b1208'; ctx.font = 'bold 10px sans-serif'; ctx.fillText(tr(LAMP.name[kind]), px + 16 - dx * 3, py + 17 - dy * 3, TILE - 9);
    }
    const [sx, sy] = LAMP.spring, k = reduceMotion ? 0 : Math.sin(performance.now() / 300);
    for (const [rr, col] of [[14, '#33506a'], [9 + k, '#a9e4ff'], [4, '#fff']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(sx) + 16, Y(sy) + 16, rr, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  // カチオーネのランタン
  function drawLantern(camX, camY) {
    if (S.map !== LAMP.map || S.flags.c7_zdoor || !UI.trail) return;
    const t = UI.move ? Math.min(1, (performance.now() - UI.move.t0) / STEP_MS) : 1, p = UI.trail[0], q = (UI.trailFrom && UI.move && UI.trailFrom[0]) || p;
    const x = (q[0] + (p[0] - q[0]) * t - camX) * TILE + 26, y = (q[1] + (p[1] - q[1]) * t - camY) * TILE + 18, l = lamp().l;
    if (l) { ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = LAMP.col[l]; ctx.beginPath(); ctx.arc(x - 6, y, 38, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#e8edf2'; ctx.fillRect(x - 5, y - 7, 10, 14); ctx.fillStyle = LAMP.col[l]; ctx.fillRect(x - 3, y - 4, 6, 8);
  }

  // ---- 第 8 章：谷の仕掛け（決まりと配置は valley.js。side: 横顔で通る / six: 6 人で歩く） ----
  const { SIDE, SIX } = Valley, DIR4 = ['up', 'right', 'down', 'left'];
  const v8key = () => (S && MAPS[S.map] && MAPS[S.map].v8 && MAPS[S.map].v8(S.flags)) || null;
  // いまの仕掛け。s の書きかえは S.c8v に残る（セーブにも入る）。カーボの場所と合わないとき（入りなおしたとき）は、入口から
  function v8() {
    const key = v8key();
    if (!key) return null;
    const side = key[0] === 'a', L = side ? Valley.SIDES[key] : Valley.SIXES[key], W = L.grid[0].length;
    const v = { key, side, L, W, get s() { return S.c8v[key]; }, set s(n) { S.c8v[key] = n; const p = side ? n.p : n.w; S.x = p % W; S.y = p / W | 0; } };
    S.c8v = S.c8v || {};
    if (UI.v8k !== key) { UI.v8k = key; UI.hist8 = []; UI.link8 = null; UI.anim8 = null; }
    const s = S.c8v[key];
    if (!s) v.s = side ? SIDE.init(L) : SIX.init(L);
    else if ((side ? s.p : s.w) !== S.y * W + S.x) { v.s = side ? SIDE.back(L, s) : SIX.init(L); UI.hist8 = []; UI.link8 = null; }
    return v;
  }
  const keep8 = v => { UI.hist8.push({ s: JSON.stringify(v.s), dir: S.dir }); if (UI.hist8.length > 400) UI.hist8.shift(); refreshHud(); };
  function undo8() {
    const v = v8();
    if (!v || busy() || !settle() || !v8()) return;
    const h = UI.hist8.pop();
    if (!h) return flash(T('これより前には、もどせない'), 'bad');
    v.s = JSON.parse(h.s); S.dir = h.dir; UI.link8 = null; UI.anim8 = null; UI.held = null;
    save(); refreshHud(); Sound.se('blip');
  }
  function restart8() {
    const v = v8();
    if (!v) return;
    v.s = v.side ? SIDE.init(v.L) : SIX.init(v.L);
    Object.assign(UI, { hist8: [], link8: null, anim8: null, move: null, held: null }); S.dir = 'up';
    save(); render(); message('（はじめから、やり直した）');
  }
  function move8(v, dir) { S.dir = dir; return v.side ? sideMove(v, DIR4.indexOf(dir)) : sixMove(v, DIR4.indexOf(dir)); }
  const slide8 = o => { UI.move = { fx: S.x, fy: S.y, t0: performance.now() }; UI.anim8 = { t0: UI.move.t0, ...o }; };
  const mate8 = i => { const m = mates().filter(id => id !== 'buto'); return m.length ? tr(comp(m[i % m.length]).name) : tr('仲間'); };
  // カーボをつかんだ人（同じ向きの手が届いている人）
  const owner8 = (v, s, p, d) => v.L.folk.findIndex((f, i) => !(s.g >> i & 1) && SIDE.dirOf(v.L, s, i) % 2 === d % 2 && Valley.DRAW.handCells(v.L, s, i).some(c => c[1] * v.W + c[0] === p));
  function sideMove(v, d) {
    const r = SIDE.step(v.L, v.s, d);
    if (r.res === 'turn') { if (r.who) UI.held = null; return; }
    keep8(v);
    if (r.res === 'go') { slide8({ lda: v.s.l }); v.s = r.s; return; }
    const i = owner8(v, r.s || v.s, r.at, d), name = i < 0 ? tr('谷の人') : tr(v.L.folk[i][3]), first = !UI.hit8;
    if (r.s) v.s = r.s;
    UI.held = null; UI.hit8 = (UI.hit8 || 0) + 1; Sound.se('ng');
    const home = () => { v.s = SIDE.back(v.L, v.s); S.dir = 'up'; save(); flash(v.L.lda && !v.L.fixed ? T('入口まで戻った。じいさんも、元の席へ。手の向きは、そのまま') : v.L.calm ? T('坂の下まで戻った。下りていった人は、そのまま') : T('入口まで戻った。手の向きは、そのまま'), 'bad'); };
    message(v.L.calm ? [T('（{0}の手が、カーボの空いた席にのびる。……仲間が、あわてて引き戻す）', name)]
      : [say(name, tr('あら、あいてる。はい、どうぞ')), ...(first ? [say(mate8(0), tr('危なかった！ つながったら、もう、ほどけないんだから！'))] : [])], home);
  }
  function sixMove(v, d) {
    const e = SIX.prep(v.L), s = v.s, i = UI.link8, no = t => { UI.held = null; flash(tr(t), 'bad'); };
    if (i == null) {
      const c = s.w + e.d[d];
      if (!SIX.blocked(v.L, s, c)) { slide8({ ps: s.ps }); v.s = { ...s, w: c }; return; }
      if (e.door[c] && !s.open) return no('重い戸だ。ひとりでは、びくともしない');
      if (e.gate[c] && !(SIX.press(v.L, s) & e.gate[c])) return no('はね戸だ。同じ色の踏み石に、2 人組が乗ると開く');
      if (e.out[c]) return no('6 人を置いては、行けない');
      return;
    }
    const r = SIX.drag(v.L, s, i, d), S6 = s.six;
    if (r.no) {
      const gate = SIX.cells(v.L, s.ps[i], S6).some(c => e.gate[c + e.d[d]]);
      return no(r.no === 'door' ? '重い戸には、6 人がまっすぐ並んで当たらないと、力が入らない' : r.no === 'heavy' ? 'ブチリチ「重いの」「ふたりじゃ、だめなの」' : r.no === 'me' ? '自分のほうが、つかえてしまう'
        : r.no === 'hold' ? 'ブチリチ「まだ、下りられないの」「戸口に、人がいるの」' : S6 ? (gate ? '6 人の輪では、はね戸は通れない' : '6 人の輪では、ここは通れない') : gate ? 'はね戸が閉まっている。ほかの組に、踏み石へ乗ってもらおう' : 'この組では、ここは通れない');
    }
    keep8(v);
    if (r.door) {
      v.s = r.s; UI.link8 = null; UI.held = null; Sound.se('chest');
      if (v.L.goalDoor) return playScene('c8_tobira');
      save();
      return message(['ブチリチ「せーの」', 'ブチリチ「せーの」', '（重い戸が開いた。もう閉まらない）']);
    }
    const pm = SIX.press(v.L, s);
    slide8({ ps: r.ev ? null : s.ps }); v.s = r.s;
    const q = SIX.press(v.L, r.s);
    if (q & ~pm) { Sound.se('blip'); flash(T('踏み石が沈んで、はね戸が上がった')); } else if (pm & ~q) flash(T('踏み石が戻って、はね戸が閉まった'), 'bad');
    if (SIX.isGoal(v.L, r.s)) { UI.link8 = null; UI.held = null; UI.move = null; return playScene(v.key === 'b1' ? 'c8_urad' : 'c8_hai0'); }
    if (!r.ev) return;
    UI.link8 = null; UI.held = null; Sound.se('transform'); save();
    flash(r.ev === 'split' ? T('輪がほどけて、2 人ずつの 3 組になった') : T('3 組がそろって、また 6 人に戻った'));
    const talk = v.key !== 'b3' ? null : r.ev === 'split' ? 'c8_nee' : S.flags.c8_nee ? 'c8_nee2' : null;
    if (talk && !S.flags[talk]) { S.flags[talk] = true; UI.move = null; playScene(talk); }
  }
  // 「話す・調べる」。相手がいたら true
  function act8(v) {
    if (v.side) return sideAct(v);
    if (UI.link8 != null) { UI.link8 = null; save(); flash(tr('ブチリチ「待ってるの」')); return true; }
    const c = v.s.w + SIX.prep(v.L).d[DIR4.indexOf(S.dir)], i = v.s.ps.findIndex(p => SIX.cells(v.L, p, v.s.six).includes(c));
    if (i < 0) return false;
    UI.link8 = i; save(); Sound.se('blip'); flash(tr(v.s.six ? 'ブチリチ「いっしょに」「歩くの」' : 'ブチリチ「ふたりで、行くの」'));
    return true;
  }
  const once8 = (f, id) => { if (S.flags[f]) return false; S.flags[f] = true; save(); playScene(id); return true; };
  function sideAct(v) {
    const r = SIDE.talk(v.L, v.s, DIR4.indexOf(S.dir));
    if (!r) return false;
    UI.held = null;
    const name = r.i == null ? '' : v.L.folk[r.i][3], nm = tr(name), LDA = tr('LDA のじいさん');
    if (r.res === 'follow' && once8('c8_lda', 'c8_lda')) return true;
    if (r.s) { keep8(v); v.s = r.s; save(); Sound.se('blip'); }
    if (r.res === 'follow') flash(say(LDA, tr('どれ、うしろをついていくかのう')));
    else if (r.res === 'wait') flash(say(LDA, tr('ここに座っとればええのか？ ええよ。ひまじゃから')));
    else if (r.res === 'lda') message(say(LDA, tr('わしは丈夫なほうじゃ。ここで、みんなの壁になっとるよ。……行くんなら、はよう')));
    else if (r.res === 'danger') message(say(mate8(1), T('待って。今{0}が動くと、手がこっちに届いちゃう', nm)));
    else if (r.res === 'flip') { UI.who8 = name; if (!once8('c8_allyl', 'c8_allyl')) flash(say(nm, tr('あら。……こっちのはしから、出ちゃった'))); }
    else if (r.res === 'calm') { if (S.flags.c8_calm) flash(T('{0}が、手を下ろして、谷のほうへ下りていった', nm)); else { S.flags.c8_calm = true; message([say(tr('カーボ'), tr('横から、すみません。……手、下ろせそうですか')), say(nm, tr('……うん。声が聞こえたら、動けた')), T('（{0}が、手を下ろして、谷のほうへ下りていった）', nm)]); } }
    else if (name === 'ビニルさん' && once8('c8_vinyl', 'c8_vinyl') || name === 'フェニルさん' && once8('c8_phenyl', 'c8_phenyl')) return true;
    else message(say(nm, tr('いい日和ねえ。手をのばしてると、気持ちがいいの')));
    return true;
  }
  // ボタンの文字（いま話しかけると、どうなるか）
  function label8() {
    const v = v8();
    if (!v || busy()) return '';
    if (v.side) return v.s.k ? '待ってもらう' : '';
    if (UI.link8 != null) return '待ってもらう';
    const c = v.s.w + SIX.prep(v.L).d[DIR4.indexOf(S.dir)];
    return v.s.ps.some(p => SIX.cells(v.L, p, v.s.six).includes(c)) ? 'いっしょに歩く' : '';
  }
  function drawV8(camX, camY) {
    const m = map(), v = m.v8 ? v8() : null;
    if (!m.v8 || (!v && !m.v8L)) return;
    const t = UI.move && UI.anim8 && UI.anim8.t0 === UI.move.t0 ? Math.min(1, (performance.now() - UI.move.t0) / STEP_MS) : 1, A = UI.anim8 || {};
    const D = Valley.DRAW, at = (a, b, W) => [(a == null ? b % W : a % W + (b % W - a % W) * t), (a == null ? b / W | 0 : (a / W | 0) + ((b / W | 0) - (a / W | 0)) * t)];
    ctx.save(); ctx.translate(Math.round(-camX * TILE), Math.round(-camY * TILE));
    if (m.v8L) { const L = Valley.SIXES[m.v8L]; D.fixed(ctx, L, v && !v.side ? { open: v.s.open, pm: SIX.press(L, v.s), t: tr } : { open: true, prop: true, pm: 3, t: tr }); }
    if (v && v.side) D.side(ctx, v.L, v.s, { lda: v.L.lda && at(t < 1 ? A.lda : null, v.s.l, v.W) });
    if (v && !v.side) D.people(ctx, v.s.ps.map((p, i) => at(t < 1 && A.ps ? A.ps[i] : null, p, v.W)), v.s.six, UI.link8);
    ctx.restore();
  }
  // 絵のついた「歩き方」。ほんものの仕掛けと同じ決まり・同じ絵で描く
  const FIG8 = () => {
    const v = v8(), G = (w, h, ch = '.') => Array.from({ length: h }, () => ch.repeat(w));
    if (v.side) {
      // まわりを壁で囲む（手の線は壁で止まる）。描くときに、壁の 1 マスぶんずらす
      const M = (folk, lda) => ({ grid: ['#######', '#.....#', '#.....#', '#.....#', '#######'], start: [1, 1], folk: folk.map(([x, y, ...r]) => [x + 1, y + 1, ...r]), ...(lda ? { lda: [lda[0] + 1, lda[1] + 1] } : {}) });
      const B = M([[0, 1, 1, '']]), P = M([[1, 1, 1, '', true]]), O = M([[0, 1, 1, '']], [2, 1]), C = M([[1, 0, 1, '']]);
      return [
        [B, [2, 1], 0, {}, '○', '手の線を横切るのは平気。横には、仲間がいる。'],
        [B, [3, 1], 3, {}, '×', '線に向かって歩いたり、背を向けて離れたりすると、つかまって入口に戻る。線の上では曲がれない。'],
        [P, [1, 2], 0, {}, '', 'ピンクの服の人は、声をかけると、手が反対のはし（点線の丸）へ移る。何度でも変えられる。'],
        ...(v.L.lda && !v.L.fixed ? [[O, [4, 1], 3, {}, '', 'LDA のじいさんは、手の線をさえぎる。声をかけると、うしろをついてくる。もう一度で、その場に座る。'],
          [O, [3, 1], 1, { k: 1 }, '○', 'じいさんがすぐうしろにいれば、背中は守られる。']] : []),
        ...(v.L.calm ? [[C, [1, 1], 0, {}, '', 'ほかの人は、横（線のないほう）から声をかけると、手を下ろして谷へ下りていく。いなくなると、その人がさえぎっていた手が、先までのびることがある。']] : []),
      ].map(([L, p, d, o, mk, cap]) => ({ side: true, L, p, d, o, mk, cap }));
    }
    const Z = { grass: [], pole: [], goal: [0, 0], plates: [], start: [0, 0], walker: [0, 0] };
    return [
      { L: { ...Z, grid: G(5, 3), pole: [[2, 0]] }, six: false, ps: [2, 7, 12], w: 5, d: 1, cap: '6 人を、オレンジの「柱」の場所まで連れていくと、2 人ずつの 3 組にほどける。' },
      { L: { ...Z, grid: ['#####', '.....', '#####'] }, six: false, ps: [6], w: 8, d: 3, link: 0, cap: '2 人組なら、せまい道も通れる。うしろから押しても、先に立って引いてもいい。' },
      { L: { ...Z, grid: G(5, 3).map(r => r.slice(0, 4) + 'D'), grass: [[2, 0]] }, six: true, ps: [2], w: 6, d: 1, cap: '緑の「草地」に 3 組がそろうと、6 人に戻る。重い戸は、6 人でないと押せない。' },
      ...(v.L.plates ? [{ L: { ...Z, grid: ['..#..', '..a..', '..#..'], plates: [[0, 2, 1]] }, six: false, ps: [3], w: 0, d: 2, cap: 'はね戸は、ふだん閉まっている。〈脱離〉ひとりでは、踏み石は沈まない。' },
        { L: { ...Z, grid: ['..#..', '..a..', '..#..'], plates: [[0, 2, 1]] }, six: false, ps: [5, 10], w: 3, d: 3, cap: '同じ色の踏み石に 2 人組が乗っているあいだだけ、はね戸が開く。' }] : []),
    ];
  };
  function vHelp8() {
    const v = v8();
    return `<div class="menu win log-win">
      <h3>${v.side ? T('手の線を、横顔で通る') : T('6 人で歩く')}</h3>
      <div class="log raft-help" id="log">
        <p>${v.side ? T('カーボは、前とうしろがあいている。のびている手の前では、横を向いて通る。') : T('6 人（または 2 人組）のほうを向いて「話す・調べる」で、いっしょに歩く。もう一度で、そこで待ってもらう。')}</p>
        ${FIG8().map((F, i) => `<div class="val-fig"><figure><canvas data-fig8="${i}" width="160" height="96" aria-hidden="true"></canvas><figcaption>${esc(fill(tr(F.cap)))}</figcaption></figure></div>`).join('')}
        <h4>${T('こまったとき')}</h4>
        <ul><li>${T('上の「1 手もどす」（U キー）で、何手でも戻せる。')}</li><li>${T('メニューから、はじめからやり直せる。')}</li></ul>
      </div>
      <div class="center"><button class="btn" data-act="raftHelp">${T('とじる')}</button></div>
    </div>`;
  }
  function drawHelp8() {
    const F8 = FIG8(), k = SIDE_TILE();
    document.querySelectorAll('canvas[data-fig8]').forEach(c => {
      const F = F8[+c.dataset.fig8], g = c.getContext('2d'), D = Valley.DRAW;
      g.imageSmoothingEnabled = false;
      if (F.side) g.translate(-TILE, -TILE);
      F.L.grid.forEach((r, y) => [...r].forEach((ch, x) => Sprites.drawTile(g, ch === '#' ? k[0] : k[1], x * TILE, y * TILE, TILE, x, y, () => k[0])));
      let x, y;
      if (F.side) { [x, y] = [F.p[0] + 1, F.p[1] + 1]; D.side(g, F.L, { ...SIDE.init(F.L), p: y * 7 + x, ...F.o }); }
      else { const s = { six: F.six, ps: F.ps, w: F.w, open: false }; D.fixed(g, F.L, { open: false, pm: SIX.press(F.L, s), t: tr }); D.people(g, F.ps.map(p => [p % 5, p / 5 | 0]), F.six, F.link); [x, y] = [F.w % 5, F.w / 5 | 0]; }
      const [id, o] = heroLook(DIR4[F.d]); Sprites.drawChar(g, id, x * TILE, y * TILE, TILE, o);
      if (F.mk) D.txt(g, F.mk, 5.5 * TILE, 1.55 * TILE, F.mk === '○' ? '#9dff9d' : '#ff9a8a', 24);
    });
  }
  const SIDE_TILE = () => (S.map === 'machi' ? ['家', '敷'] : S.map === 'hiroma' || S.map === 'kusa' ? ['垣', '草'] : ['垣', '土']);
  // 風穴の栓を、外から押しこむ。3 つ戻すと、残りの 1 つは……
  function plug8(i) {
    S.flags['c8_k' + i] = true; Sound.se('hit'); UI.held = null; save(); refreshHud();
    const n = Maps.PLUGS.filter((_, k) => S.flags['c8_k' + k]).length;
    message(T('（石を、風穴へ押しこんだ。……はまった。{0} つ目）', n), n < 3 ? null : () => playScene('c8_yon'));
  }

  // ---- 第 9 章：坑道の仕掛け（決まりと配置は mine.js。a: ふたつの灯 / b: つなぐ列） ----
  const { LAMP: TWO, LINE: ROW } = Mine, MARK9 = Mine.DRAW.MARK;
  const v9key = () => (S && MAPS[S.map] && MAPS[S.map].v9 && MAPS[S.map].v9(S.flags)) || null;
  // 灯: s = { p: [カーボ, ボーカ], l: 灯, d: 戸, who: 動かしている人, f: 向き, ck: ふたりとも灯がついていた、さいごの状態 } / 列: s = { path }
  function v9() {
    const key = v9key();
    if (!key) return null;
    const two = key[0] === 'a', L = two ? Mine.LAMPS[key] : Mine.LINES[key], W = L.grid[0].length;
    const at = s => two ? s.p[s.who] : s.path[s.path.length - 1];
    const v = { key, two, L, W, at, get s() { return S.c9v[key]; }, set s(n) { S.c9v[key] = n; const p = at(n); S.x = p % W; S.y = p / W | 0; } };
    S.c9v = S.c9v || {};
    if (UI.v9k !== key) { UI.v9k = key; UI.hist9 = []; UI.anim9 = null; }
    if (!v.s || at(v.s) !== S.y * W + S.x) { v.s = init9(v); UI.hist9 = []; }
    return v;
  }
  const snap9 = s => ({ p: [...s.p], l: [...s.l], d: s.d });
  function init9(v) { if (!v.two) return { path: ROW.init(v.L) }; const s = TWO.init(v.L); return { ...s, who: 0, f: [0, 0], ck: snap9(s) }; }
  const keep9 = v => { UI.hist9.push({ s: JSON.stringify(v.s), dir: S.dir }); if (UI.hist9.length > 600) UI.hist9.shift(); };
  function undo9() {
    if (!v9() || busy() || !settle()) return;
    const v = v9(), h = v && UI.hist9.pop();
    if (!v) return;
    if (!h) return flash(T('これより前には、もどせない'), 'bad');
    v.s = JSON.parse(h.s); S.dir = h.dir; UI.anim9 = null; UI.held = null;
    save(); refreshHud(); Sound.se('blip');
  }
  function restart9() {
    const v = v9();
    if (!v) return;
    v.s = init9(v);
    Object.assign(UI, { hist9: [], anim9: null, move: null, held: null }); S.dir = 'up';
    save(); render(); message('（はじめから、やり直した）');
  }
  const NAME9 = i => tr(i ? 'ボーカ' : 'カーボ');
  const slide9 = o => { UI.move = { fx: S.x, fy: S.y, t0: performance.now() }; UI.anim9 = { t0: UI.move.t0, ...o }; };
  function win9(v) {
    UI.held = null; UI.move = null; UI.anim9 = null; UI.hist9 = [];
    if (v.key === 'a2') flash('ふたりとも、奥へ着いた');
    playScene({ a1: 'c9_a1', a2: 'c9_a2', a3: 'c9_a3', b1: 'c9_b1', b2: 'c9_b2' }[v.key]);
  }
  function move9(v, dir) {
    S.dir = dir;
    const d = DIR4.indexOf(dir), s = v.s;
    if (!v.two) return lineMove(v, d);
    s.f[s.who] = d;
    const r = TWO.step(v.L, s, s.who, d);
    if (!r) {
      const e = TWO.prep(v.L), k = e.col[s.p[s.who] + e.D[d]];
      if (k >= 0) { UI.held = null; flash(T('{0}の戸が閉まっている。「戸を動かす」で、同じ印の戸がいっせいに動く', MARK9[k]), 'bad'); }
      return;
    }
    keep9(v); slide9(); after9(v, r);
  }
  // 1 歩あるいたあと・戸を動かしたあと（turned: 動かした戸の印）
  function after9(v, r, turned) {
    const s0 = v.s, w0 = TWO.wind(v.L, s0.d), me = s0.who, j = 1 - me;
    v.s = { ...s0, ...r.s };
    const s = v.s, w = TWO.wind(v.L, s.d);
    refreshHud();
    if (r.out) {
      const i = s.l[0] <= 0 ? 0 : 1;
      UI.held = null; UI.move = null; Sound.se('ng');
      return message([T('（{0}の灯が、消えた）', NAME9(i)), i === me ? '（走って、風の来る所まで戻る）' : say(NAME9(me), T('{0}！', NAME9(i))) + tr('（あわてて引き返す）'), '（ふたりとも、灯がついていた所まで戻った）'],
        () => { v.s = { ...v.s, ...snap9(s0.ck) }; S.dir = DIR4[v.s.f[me]]; save(); });
    }
    if (TWO.safe(v.L, s)) s.ck = snap9(s);
    if (TWO.won(v.L, s)) return win9(v);
    if (turned != null) {
      Sound.se('hit'); save();
      return flash(w0[s.p[j]] && !w[s.p[j]] ? say(NAME9(j), tr('……こっちの風、止まった')) : !w0[s.p[j]] && w[s.p[j]] ? say(NAME9(j), tr('あ。風、来た')) : T('{0}の戸が、いっせいに動いた', MARK9[turned]), w0[s.p[j]] && !w[s.p[j]] ? 'bad' : 'good');
    }
    if (!w[s.p[j]] && s.l[j] <= 2 && s.l[j] < s0.l[j]) { UI.held = null; return flash(say(NAME9(j), T('灯が、小さくなってる。……あと {0} 歩で消える', s.l[j])), 'bad'); }
    if (!w[s.p[me]] && s.l[me] <= 2) { UI.held = null; flash(T('手もとの灯が、小さくなってきた。あと {0} 歩', s.l[me]), 'bad'); }
  }
  // 向いているほうの戸を先に。なければ、となりの戸
  const door9 = v => { const s = v.s, f = s.f[s.who]; for (const d of [f, 0, 1, 2, 3]) { const r = TWO.turn(v.L, s, s.who, d); if (r) return { d, r }; } return null; };
  // 「話す・調べる」。灯の仕掛けの中では「戸を動かす」
  function act9(v) {
    if (!v.two) return true;
    const t = door9(v);
    if (!t) { flash('そばに、戸がない', 'bad'); return true; }
    if (t.r.busy) { flash('同じ印の戸口に、人がいる。いまは動かせない', 'bad'); return true; }
    keep9(v); v.s.f[v.s.who] = t.d; S.dir = DIR4[t.d]; UI.held = null; after9(v, t.r, t.r.k);
    return true;
  }
  function swap9() {
    if (!v9() || busy() || !settle()) return;
    const v = v9();
    if (!v || !v.two) return;
    keep9(v); const s = v.s; s.f[s.who] = DIR4.indexOf(S.dir); s.who = 1 - s.who; v.s = s; S.dir = DIR4[s.f[s.who]];
    UI.held = null; UI.anim9 = null; save(); refreshHud(); Sound.se('blip'); flash(T('{0}を動かす', NAME9(s.who)));
  }
  function lineMove(v, d) {
    const p = v.s.path, r = ROW.step(v.L, p, d);
    if (r.s) { keep9(v); slide9({ back: r.res === 'back' }); v.s = { path: [...r.s] }; refreshHud(); }
    if (r.res === 'win') return win9(v);
    if (['cross', 'far', 'few'].includes(r.res)) {
      UI.held = null;
      return flash(r.res === 'cross' ? T('つないだ手の列が、道をふさいでいる。またぐことはできない') : r.res === 'far' ? T('手が、いっぱいにのびている。これ以上はなれると、ほどけてしまう') : T('まだ、つながっていない人が {0} 人いる。みんなで引かないと、戸は動かない', r.left), 'bad');
    }
    if (r.res !== 'join' && r.res !== 'mig') return;
    UI.held = null; Sound.se('blip'); save();
    const left = ROW.info(v.L, v.s.path).left;
    flash(!left ? T('これで、全員だ。戸まで行こう') : r.res === 'mig' ? T('となりの人が、ひとつ隣へ移ってきた。手は、一度も放していない') : T('手を、にぎった。あと {0} 人', left));
  }
  const label9 = () => { const v = v9(); return v && v.two && !busy() && door9(v) ? '戸を<br>動かす' : ''; };
  // 仕掛けの床（人の下）。終わったあとの道にも、戸と縦穴を描く
  function drawV9(camX, camY) {
    const m = map(), v = m.v9 ? v9() : null, L = v ? v.L : m.v9L && Mine.LAMPS[m.v9L];
    if (!L) return;
    const t = UI.move && UI.anim9 && UI.anim9.t0 === UI.move.t0 ? Math.min(1, (performance.now() - UI.move.t0) / STEP_MS) : 1, D = Mine.DRAW;
    ctx.save(); ctx.translate(Math.round(-camX * TILE), Math.round(-camY * TILE));
    if (!v) D.lampFloor(ctx, L, { d: 0 }, { prop: true, t: tr });
    else if (!v.two) D.line(ctx, L, v.s.path, { t: tr, at: heroPos(), k: t, back: t < 1 && UI.anim9.back });
    else {
      const j = 1 - v.s.who, at = at9(v), [id, o] = look9(j, DIR4[v.s.f[j]]);
      D.lampFloor(ctx, L, v.s, { t: tr }); D.glow(ctx, L, v.s, at);
      Sprites.drawChar(ctx, id, at[j][0] * TILE, at[j][1] * TILE, TILE, o);
    }
    ctx.restore();
  }
  // ふたりの場所（動いている途中も）。同じマスにいるときは、待っているほうを少し横へずらす
  const at9 = v => { const h = heroPos(), W = v.W, p = v.s.p, me = v.s.who; return [0, 1].map(i => i === me ? h : [p[i] % W + (p[0] === p[1] ? 0.34 : 0), p[i] / W | 0]); };
  const look9 = (i, dir) => [i ? 'boka' : 'hero', { colors: mates().map(id => comp(id).color), dir }];
  // 灯と、頭の上の数字（人の上）
  function drawTop9(camX, camY) {
    const v = v9();
    if (!v) return;
    const D = Mine.DRAW, h = heroPos();
    ctx.save(); ctx.translate(Math.round(-camX * TILE), Math.round(-camY * TILE));
    if (v.two) D.lamps(ctx, v.L, v.s, at9(v), v.s.who);
    else D.count(ctx, h[0], h[1], v.L.R - ROW.info(v.L, v.s.path).gap);
    ctx.restore();
  }
  // 縦穴の戸の輪：決定ボタンで 7 回まわす。閉めるときは 3 回目できしみ、5 回目で風の音が細くなる。あけるときは、はじめの 2 回は動かない
  const WHEEL9 = 7, wheelAt = () => { const [dx, dy] = DIRS[S.dir], ev = eventAt(S.x + dx, S.y + dy, 'bump'); return ev && ev.wheel ? ev : null; };
  function wheel9() {
    const shut = !S.flags.c9_shime, n = S.c9w = (S.c9w || 0) + 1;
    UI.held = null;
    if (n >= WHEEL9) { S.c9w = 0; return playScene(shut ? 'c9_shime' : 'c9_ake'); }
    const stuck = !shut && n <= 2;
    Sound.se(stuck ? 'ng' : 'hit');
    flash(shut ? (n === 3 ? '（きしむ音がする）' : n === 5 ? '（風の音が、細くなる）' : '（重い輪が、少し回った）') : stuck ? '（動かない）' : n === 3 ? '（うしろの手が、ぐっと強くなる。きしむ音）' : '（輪が、少しずつ、反対へ回る）', stuck ? 'bad' : 'good');
  }
  function drawWheel9(camX, camY) {
    const ev = !busy() && S.map === 'tateana' && activeEvents().find(e => e.wheel);
    if (!ev || !S.c9w) return;
    const x = (ev.x - camX + 0.5) * TILE, y = (ev.y - camY) * TILE - 26;   // 目的の矢印の上
    for (let i = 0; i < WHEEL9; i++) { ctx.beginPath(); ctx.arc(x + (i - 3) * 8, y, 3, 0, 7); ctx.fillStyle = i < S.c9w ? '#ffd75e' : '#2a2f3c'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#fff'; ctx.stroke(); }
  }
  // 絵のついた「歩き方」。ほんものと同じ決まり・同じ絵で描く
  const FIG9 = v => {
    const G = (...grid) => ({ grid, K: 6, R: 4, mig: [] }), c = (x, y) => y * 5 + x;
    if (v.two) {
      const A = G('S..aO', '.###.', '..A..'), B = G('S...O', '#.###', '#...#');
      return [
        [G('#####', 'S...O', '#####'), { p: [c(1, 1), c(2, 1)], l: [6, 6], d: 0 }, 0, '', '風は、入口から縦穴まで、通りぬけられる道だけに流れる（白い矢印）。風の所では、灯は減らない。入口と「奥へ」には、いつも風がある。'],
        [B, { p: [c(2, 2), c(2, 0)], l: [3, 6], d: 0 }, 0, '', '行き止まりには、風が来ない。風のない所では、どちらかが 1 歩あるくたびに、灯が 1 ずつ減る。頭の上の数字が、残りの歩数。'],
        [A, { p: [c(2, 0), c(1, 0)], l: [6, 6], d: 0 }, 0, '', '同じ印の戸は、いっせいに動く。あいている戸は閉まり、閉まっている戸はあく。そばに立って「戸を動かす」。'],
        [A, { p: [c(1, 2), c(2, 0)], l: [6, 5], d: 1 }, 0, '', '戸を動かすと、風の道が変わる。上の道にいた相手の風は、止まってしまう。'],
        [B, { p: [c(3, 2), c(2, 0)], l: [1, 6], d: 0 }, 0, '×', 'どちらかの灯が 0 になると、ふたりとも、灯がついていた所まで戻る。ふたりとも「奥へ」着けば完成。'],
      ].map(([L, s, who, mk, cap]) => ({ two: true, L, s, who, mk, cap }));
    }
    const M = { ...G('.....', 'S..o.', '...M.'), mig: [[[3, 2], [3, 1]]] };
    return [
      [G('.....', 'S.P..', '.....'), [[0, 1], [1, 1], [2, 1], [3, 1]], 1, '', '座っている人のいる所を通ると、手をつなぐ。歩いた道に、手の列が残る。'],
      [G('.PP..', 'S..P.', '.....'), [[0, 1], [0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [2, 1]], 3, '×', '手の列は、またげない。どの順番で回るかを考える。来た道を戻れば、列もほどける。'],
      [G('.....', 'S...P', '.....'), [[0, 1], [1, 1], [2, 1], [3, 1]], 1, '', '手をのばせるのは、人から人まで 4 歩。頭の上の数字が、あと何歩か。戸までも 4 歩。'],
      ...(v.L.mig.length ? [[M, [[0, 1], [1, 1]], 1, '', '点線の席は、二人組が抜けた所。となりの人は、この席へひとつ移ってこられる。'],
        [M, [[0, 1], [1, 1], [2, 1], [3, 1]], 1, '', '席のほうに立つと、その人が移ってきて、手がつながる。もとの場所のほうへ行って、つないでもいい。どちらか片方だけ。']] : []),
    ].map(([L, p, d, mk, cap]) => ({ L, s: p.map(q => c(...q)), d, mk, cap }));
  };
  function vHelp9() {
    const v = v9();
    return `<div class="menu win log-win">
      <h3>${v.two ? T('ふたつの灯') : T('つなぐ列')}</h3>
      <div class="log raft-help" id="log">
        <p>${v.two ? T('カーボとボーカが、灯を 1 つずつ持っている。「交代」（C キー）で動かす人を替えながら、ふたりとも「奥へ」着けば完成。') : T('座りこんだ人の手を順番に取って、全員を 1 本の列にする。そのまま、車輪のついた「戸」まで行けば完成。')}</p>
        ${FIG9(v).map((F, i) => `<div class="val-fig"><figure><canvas data-fig9="${i}" width="160" height="96" aria-hidden="true"></canvas><figcaption>${esc(tr(F.cap))}</figcaption></figure></div>`).join('')}
        <h4>${T('こまったとき')}</h4>
        <ul><li>${T('上の「1 手もどす」（U キー）で、何手でも戻せる。')}</li><li>${T('メニューから、はじめからやり直せる。')}</li></ul>
      </div>
      <div class="center"><button class="btn" data-act="raftHelp">${T('とじる')}</button></div>
    </div>`;
  }
  function drawHelp9() {
    const F9 = FIG9(v9()), D = Mine.DRAW;
    document.querySelectorAll('canvas[data-fig9]').forEach(cv9 => {
      const F = F9[+cv9.dataset.fig9], g = cv9.getContext('2d'), L = F.L, P = c => [c % 5, c / 5 | 0];
      g.imageSmoothingEnabled = false;
      L.grid.forEach((r, y) => [...r].forEach((ch, x) => Sprites.drawTile(g, ch === '#' ? '掘' : '坑', x * TILE, y * TILE, TILE, x, y, (dx, dy) => (L.grid[y + dy] && L.grid[y + dy][x + dx] || '#') === '#' ? '掘' : '坑')));
      if (F.two) {
        D.lampFloor(g, L, F.s, { t: tr }); D.glow(g, L, F.s, F.s.p.map(P));
        F.s.p.forEach((c, i) => { const [x, y] = P(c), [id, o] = look9(i, 'right'); Sprites.drawChar(g, id, x * TILE, y * TILE, TILE, o); });
        D.lamps(g, L, F.s, F.s.p.map(P), F.who);
      } else {
        g.fillStyle = SKY.night; g.fillRect(0, 0, 160, 96);
        D.line(g, L, F.s, { t: tr, k: 1 });
        const [x, y] = P(F.s[F.s.length - 1]), [id, o] = look9(0, DIR4[F.d]);
        Sprites.drawChar(g, id, x * TILE, y * TILE, TILE, o); D.count(g, x, y, L.R - ROW.info(L, F.s).gap);
      }
      if (F.mk) D.txt(g, F.mk, 4.5 * TILE, (F.two ? 1.5 : 2.5) * TILE, '#ff9a8a', 24);
    });
  }

  // ---- 第 10 章「火の先まわり」：いまの場所で、面が動いているか（絵と決まりは fire.js） ----
  const { ACT, JAR } = Fire, SLOW10 = 0.4, SKIP10 = 5;
  const actKey = () => { const a = S && MAPS[S.map] && MAPS[S.map].act, i = a ? a(S.flags) : null; return i == null ? null : i; };
  const miss10 = i => (S.c10n && S.c10n[i]) || 0;
  const hero10 = (g, x, y, s) => { const [id, o] = heroLook(S.dir); Sprites.drawChar(g, id, x, y, s, o); };
  function act10() {
    const i = UI.screen === 'world' ? actKey() : null;
    if (i == null) { if (UI.screen === 'world') UI.act = null; return null; }
    if (!UI.act || UI.act.i !== i) startAct(i);
    return UI.act;
  }
  // 面のはじめ。矢印を押すまでは、時間が止まっている
  function startAct(i, go) {
    const L = Fire.STAGES[i], s = ACT.init(L), [x, y] = Fire.start(L);
    s.frz = L.freeze || 0; s.dir = 0;
    Object.assign(S, { x, y, dir: 'up' }); UI.move = null; UI.trail = null;
    UI.act = { i, L, s, on: !!go, tEnd: 0, acc: 0, last: performance.now(), buf: -1, slow: S.slow10 ? SLOW10 : 1, sparks: [], pops: [], shake: 0, bub: '', bubT: 0, seen: new Set(), banner: go ? null : [T('矢印を押すと、はじまる')] };
    return UI.act;
  }
  // 矢印を押したとき：はじめる・もう一度・次の 1 歩をおぼえる（短く押しても、1 歩は動く）
  function press10(dir) {
    let R = act10();
    if (!R || busy()) return;
    if (R.s.end) { if (R.s.end === 'win' || performance.now() - R.tEnd < 700) return; R = startAct(R.i, true); }
    if (!R.on) { R.on = true; R.banner = null; R.acc = 0; }
    R.buf = DIR4.indexOf(dir);
  }
  const call10 = (R, t, ms = 1700) => { R.bub = trLine(t); R.bubT = ms; };
  function events10(R) {
    const { s, L } = R, at = i => [i % s.W * 40 + 20, (i / s.W | 0) * 40], pop = (i, t) => { const [x, y] = at(i); R.pops.push({ x, y, a: 1, t }); };
    const spark = (i, n, c) => { const [x, y] = at(i); for (let k = 0; k < n; k++) R.sparks.push([x, y + 20, 1, c, Math.random() * 4 - 2, -Math.random() * 3]); };
    for (const e of s.ev.splice(0)) {
      if (e === 'cut') { Sound.se(L.ice ? 'step10' : 'cut'); spark(s.p, 3, L.ice ? '#dff4ff' : '#dcc278'); }
      else if (e === 'break') Sound.se('crack');
      else if (e === 'take') { Sound.se('take'); pop(s.p, 'もらった！'); }
      else if (e === 'gone') { Sound.se('gone'); pop(s.p, '消えた……'); call10(R, 'ボーカ「かまどへ戻って、もらい直そう」'); }
      else if (e === 'spill') { if (!R.spill) { R.spill = true; call10(R, 'ボーカ「草に火が！ 土の上を走って！」'); } Sound.se('land'); }
      else if (e === 'save') { Sound.se('save'); pop(s.p, '消した！'); spark(s.p, 10, '#e8f6ff'); }
      else if (e === 'stove') { Sound.se('stove'); pop(s.last, '火が入った！'); call10(R, '旅の人「……ああ。あったかい」', 2200); }
    }
  }
  // 落ちてくる火を、ボーカが知らせる（1 つにつき 1 回）。落ちたら、地面がゆれる
  function embers10(R) {
    const { s, L } = R;
    for (const e of Fire.falling(R)) {
      const k = `${e.t}:${e.i}`; if (R.seen.has(k)) continue;
      R.seen.add(k); Sound.se('warn');
      const p = tr(Fire.place(s, e.i)), hut = s.c[e.i] === 'H';
      const t = e.t < 2000 ? (L.ice ? T('来た！ 氷が燃える！') : T('来た！ 草に火がつく！')) : hut ? (L.ice ? T('{0}の子に落ちる！', p) : T('{0}の小屋に落ちる！', p))
        : R.i === 2 && e.i % s.W === 3 ? T('かまどの近くだ。その火は、通して！') : T('{0}に落ちる！', p);
      R.bub = say(tr('ボーカ'), t); R.bubT = 1700;
    }
    for (const k of R.seen) { const [t, i] = k.split(':').map(Number); if (s.t >= t && !R.seen.has('x' + k) && k[0] !== 'x') { R.seen.add('x' + k); Sound.se('land'); R.shake = 170; for (let n = 0; n < 14; n++) R.sparks.push([i % s.W * 40 + 20, (i / s.W | 0) * 40 + 20, 1, L.ice ? '#9fd0ff' : '#ffc46a', Math.random() * 5 - 2.5, -Math.random() * 4]); } }
  }
  function over10(R, now) {
    const { s, L, i } = R; R.tEnd = now; R.bubT = 0; UI.held = null;
    if (s.end === 'win') { R.banner = [T(L.freeze || i === 2 ? 'みんな、あったかい' : 'まもった！')]; Sound.se('win'); return; }
    S.c10n = S.c10n || {}; S.c10n[i] = miss10(i) + 1;
    const [a, ...b] = s.end === 'lost' ? ['まにあわなかった……', ...(L.ice ? ['（氷がとけて、中の子が目をさました）', '氷の子「……まぶしい」'] : ['（小屋の人が、とび起きて逃げだした。けがはない）'])]
      : s.end === 'stuck' ? ['とりのこされた……', '（スイたちが、ふわりと引き上げてくれた）', 'ボーカ「白くて厚い氷へ、戻れるように走ろう」']
        : ['かまどが、冷たいまま……', L.carry ? 'ボーカ「青い輪がなくなる前に、かまどをぜんぶつけよう」' : 'ボーカ「止めすぎた。火の通り道を、残しておかないと」'];
    R.banner = [tr(a), ...b.map(trLine), ...(miss10(i) >= 2 && !S.slow10 ? [T('（上の「火をゆっくり」で、火だけが遅くなる）')] : []), T('矢印を押すと、もう一度')];
    Sound.se('gone'); save(); refreshHud();
  }
  // 1 コマぶん進める。会話やメニューが開いているあいだは、止まる
  function tick10(now) {
    const R = act10();
    if (!R) return false;
    const dt = Math.min(100, Math.max(0, now - R.last)); R.last = now;
    if (busy()) return true;
    R.shake = Math.max(0, R.shake - dt); R.bubT -= dt;
    R.pops = R.pops.filter(p => (p.a -= dt / 900) > 0);
    const s = R.s;
    if (R.on && !s.end) {
      R.acc += dt; embers10(R);
      while (R.acc >= ACT.DT && !s.end) {
        R.acc -= ACT.DT;
        const was = s.mv, held = UI.held ? DIR4.indexOf(UI.held) : -1;
        ACT.update(R.L, s, held >= 0 ? held : R.buf, R.slow);
        if (was <= ACT.DT) R.buf = -1;
        events10(R);
      }
      embers10(R); S.dir = DIR4[s.dir];
      if (s.end) over10(R, now);
    } else if (s.end === 'win' && now - R.tEnd > 1100) win10(R);
    else if (s.end && s.end !== 'win' && miss10(R.i) === SKIP10 && !R.asked && now - R.tEnd > 900) { R.asked = true; ask10(); }
    return true;
  }
  function win10(R, cells = R.s.c) {
    S.c10f = S.c10f || {}; S.c10f[R.i] = cells ? cells.join('') : '';
    if (cells) { S.x = R.s.p % R.s.W + Fire.OX; S.y = (R.s.p / R.s.W | 0) + Fire.OY; }
    UI.held = null; UI.act = null; S.flags[`c10_f${R.i + 1}`] = true;
    playScene(`c10_w${R.i + 1}`);
  }
  // 5 回失敗したら、ボーカが代わりに走ると言ってくれる
  function ask10() {
    message('ボーカ「……ここは、僕が走ろうか。カーボは、見ていて」', () => { UI.choice = [{ t: 'もう一度、自分で走る' }, { t: 'ボーカにまかせる', fn: boka10 }]; renderOverlay(); });
  }
  function boka10() { const R = act10(); if (R) message(['（ボーカが、手帳をしまって、走りだす）', '（……しばらくして、戻ってきた）', 'ボーカ「ただいま。……けっこう、熱いね」'], () => win10(R, null)); }
  function draw10() {
    const m = map(), now = performance.now(), day = !!S.flags.c10_boss, L = Fire.STAGES[m.actL], R = act10();
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(mapCanvas(), 0, 0);
    if (R) { Fire.scene(ctx, R, now, hero10, tr); Fire.sky(ctx, now, L.ice); return true; }
    Fire.rest(ctx, L, S.c10f && S.c10f[m.actL] ? S.c10f[m.actL].split('') : null, now, tr);
    if (day) { const q = ctx.createLinearGradient(0, 0, 0, TILE); q.addColorStop(0, '#6fb4e8'); q.addColorStop(1, '#cfe6f2'); ctx.fillStyle = q; ctx.fillRect(0, 0, cv.width, TILE); } else Fire.sky(ctx, now, L.ice);
    return false;
  }
  // 燃える空の下：画面の上のほうから、青い光がさす
  // 画面より小さい外のマップ：まわりを、海や岩で続けて見せる（out: 場所 → マスの種類）
  let outCache = { map: '', cv: null };
  function drawOut(m, camX, camY) {
    if (outCache.map !== S.map) {
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = (VW + 2) * TILE; c.height = (VH + 2) * TILE;
      const x0 = Math.floor(camX), y0 = Math.floor(camY), at = (x, y) => (m.grid[y] && m.grid[y][x]) || m.out(x, y);
      for (let y = 0; y < VH + 2; y++) for (let x = 0; x < VW + 2; x++) Sprites.drawTile(g, at(x0 + x, y0 + y), x * TILE, y * TILE, TILE, x0 + x, y0 + y, (dx, dy) => at(x0 + x + dx, y0 + y + dy));
      outCache = { map: S.map, cv: c, x0, y0 };
    }
    ctx.drawImage(outCache.cv, Math.round((outCache.x0 - camX) * TILE), Math.round((outCache.y0 - camY) * TILE));
  }
  // 第 10 章の最後の夕方だけ、雪がちらちら降る
  function drawSnow() {
    if (!resolve(map().snow, S.flags)) return;
    const t = reduceMotion ? 0 : performance.now() / 1000, W = cv.width, H = cv.height;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < 34; i++) { const r = i % 3 ? 2 : 3; ctx.fillRect(Math.round((i * 97.3 + Math.sin(t * 0.8 + i) * 10) % W), Math.round((i * 61.7 + t * (16 + i % 5 * 5)) % H), r, r); }
  }
  function drawAo() {
    if (!resolve(map().ao, S.flags)) return;
    const t = reduceMotion ? 0 : performance.now(), q = ctx.createLinearGradient(0, 0, 0, 120), a = 0.4 + 0.05 * Math.sin(t / 260) + 0.03 * Math.sin(t / 97);
    q.addColorStop(0, `rgba(96, 156, 255, ${a})`); q.addColorStop(1, 'rgba(60, 110, 255, 0)');
    ctx.fillStyle = q; ctx.fillRect(0, 0, cv.width, 120);
  }
  function vHelp10() {
    const L = Fire.STAGES[actKey()];
    return `<div class="menu win log-win">
      <h3>${T('火の先まわり')}</h3>
      <div class="log raft-help" id="log">
        <p>${L.ice ? T('空から落ちてくる火に先まわりして、眠っている子を守る。') : T('空から落ちてくる火に先まわりして、小屋の人を守る。')}${L.carry ? T('冷えたかまどにも、火を運ぶ。') : ''}</p>
        ${Fire.RULES[L.place].map(([, , cap], i) => `<div class="val-fig"><figure><canvas data-fig10="${i}" width="320" height="160" aria-hidden="true"></canvas><figcaption>${esc(tr(cap))}</figcaption></figure></div>`).join('')}
        <h4>${T('操作')}</h4>
        <ul><li>${T('矢印を押しているあいだ、走りつづける。消すのも、火をもらうのも、となりへ走るだけでよい。')}</li><li>${T('失敗しても、HP は減らない。何度でも、やりなおせる。')}</li><li>${T('上の「火をゆっくり」で、火だけが遅くなる。')}</li></ul>
      </div>
      <div class="center"><button class="btn" data-act="raftHelp">${T('とじる')}</button></div>
    </div>`;
  }
  function drawHelp10() {
    const L = Fire.STAGES[actKey()], F = Fire.RULES[L.place];
    document.querySelectorAll('canvas[data-fig10]').forEach(c => {
      const [gr, o] = F[+c.dataset.fig10], d = S.dir;
      S.dir = o.dir || 'down'; Fire.fig(c.getContext('2d'), gr, o, !!L.ice, hero10, tr); S.dir = d;
    });
  }

  // ---- 第 10 章：手帳から証拠を選ぶ（まちがえても、HP は減らない） ----
  const NOTE10 = { tyou: '錆びた蝶番　重くなった', hai: '燃えた灰　重くなった', miokuri: '見送った人　軽くなった', heya: '火も息もない部屋　灯が消えた', aketa: 'ふたをあけた瓶　重くなった', shita: 'ふたをした瓶　変わらない',
    omosa: '重さ', netsu: '熱さ', nakami: '中に入っている物の量', hai2: 'はい', iie: 'いいえ', otsu: 'オーツ（酸素）', moeru: '燃える物', atsui: '熱' };
  const opts10 = n => n.opts || ['tyou', 'hai', 'miokuri', 'heya', 'aketa'];
  function vPick10() {
    const n = UI.note, sc = UI.scene, i = sc.steps.slice(0, sc.i).map(x => typeof x.t === 'string').lastIndexOf(true), q = sc.steps[i] || { t: '' }, used = n.used || [];
    const t = fill(q.tt || tr(q.t));
    return `<div class="menu win log-win pick10"><div class="log">
      <p class="pick-q">${q.w ? `<b class="accent">${esc(tr(q.w))}</b><br>` : ''}${esc(t)}</p>
      ${n.bin ? `<div class="pick-bin"><figure><canvas data-bin="0" width="240" height="200" aria-hidden="true"></canvas><figcaption>${T('燃やす前')}</figcaption></figure><b>→</b><figure><canvas data-bin="1" width="240" height="200" aria-hidden="true"></canvas><figcaption>${T('燃やしたあと')}</figcaption></figure></div>` : ''}
      <h3>${n.any || n.bin || n.opts && !n.opts.includes('hai') ? T('どう答える？') : T('手帳から、合う証拠を選ぶ')}</h3>
      <div class="pick-list">${opts10(n).map((id, k) => `<button class="btn" data-act="pick10" data-arg="${id}" ${used.includes(id) ? 'disabled' : ''}>${k + 1}. ${esc(tr(NOTE10[id]))}${used.includes(id) ? ' ✓' : ''}</button>`).join('')}</div>
      ${n.miss ? `<p class="pick-miss"><b class="accent">${esc(tr('ボーカ'))}</b>　${esc(tr(n.miss))}</p>` : ''}
    </div></div>`;
  }
  function drawPick10() {
    document.querySelectorAll('canvas[data-bin]').forEach(c => { const g = c.getContext('2d'), b = c.dataset.bin === '1'; Fire.jar(g, '0001', 120, 104, 2.5, { noFire: true, burnt: b, hot: b }); });
  }
  function pick10(id) {
    const n = UI.note, sc = UI.scene;
    if (!n || !sc || !opts10(n).includes(id) || (n.used || []).includes(id)) return;
    if (!n.any && id !== n.ans) { n.miss = (n.bad && n.bad[id]) || '……それは、この話の証拠にならない。'; Sound.se('ng'); return renderOverlay(); }
    logPush({ c: NOTE10[id] }); Sound.se(n.any ? 'blip' : 'ok');
    UI.note = null; sc.i++; runCommands();
  }

  // ---- 第 10 章：瓶をくらべる「ちがいは、ひとつだけ」 ----
  const j10 = () => S.c10j || (S.c10j = { made: [], ok: [], pick: [], set: '0000', msg: '' });
  const jarAll = J => [...JAR.shelf, ...J.made], jarDone = J => JAR.want.every(i => J.ok.includes(i));
  const jarSay = l => { j10().msg = l; };
  const CLAIM = i => tr(JAR.SAY[i][0]);
  function openJar() { UI.held = null; if (!j10().seen) { j10().seen = true; UI.jarHelp = true; } UI.jar = true; Sound.se('blip'); renderOverlay(); }
  function vJar() {
    const J = j10(), n = JAR.k - J.made.length;
    if (UI.jarHelp) return `<div class="menu win log-win"><h3>${T('ちがいは、ひとつだけ')}</h3><div class="log raft-help" id="log">
      ${['瓶を 2 本選んで、くらべる。ちがいが 1 つだけで、結果もちがえば、「そのせいだ」と言える。この 2 本は、空気だけがちがう。', 'ちがいが 2 つ以上あると、どれのせいか、わからない。この 2 本は、中身も空気もちがう。', 'どちらも変わらない 2 本からは、何も言えない。', '足りない瓶は、作れる。作れるのは、2 本まで。洗えば、何度でもやりなおせる。']
        .map((cap, i) => `<div class="val-fig"><figure><canvas data-jarfig="${i}" width="320" height="192" aria-hidden="true"></canvas><figcaption>${esc(tr(cap))}</figcaption></figure></div>`).join('')}
      </div><div class="center"><button class="btn" data-act="jarHelp">${T('はじめる')}</button></div></div>`;
    return `<div class="menu win log-win jar10">
      <div class="menu-head"><h3>${T('ちがいは、ひとつだけ')}</h3><span><button class="btn small-btn" data-act="jarHelp">${T('決まり')}</button><button class="btn small-btn" data-act="jarClose">${T('とじる')}</button></span></div>
      <div class="log" id="log">
        <ul class="jar-want">${JAR.want.map(i => `<li class="${J.ok.includes(i) ? 'accent' : 'dim'}">${J.ok.includes(i) ? '✓' : '・'} ${esc(CLAIM(i))}</li>`).join('')}</ul>
        <p class="jar-msg">${esc((J.msg || 'ボーカ「あと 2 本作れば、3 つのことが言える。……くらべる瓶を、2 本選ぼう」').split('\n').map(trLine).join('\n'))}</p>
        ${jarDone(J) ? `<div class="center"><button class="btn big" data-act="jarEnd">${T('▶ 答えを、手帳に書く')}</button></div>` : ''}
        <div class="jars">${jarAll(J).map((j, i) => `<button class="jar${J.pick.includes(j) ? ' on' : ''}${i >= JAR.shelf.length ? ' new' : ''}" data-act="jarPick" data-arg="${j}" aria-pressed="${J.pick.includes(j)}"><canvas data-jar="${j}" width="150" height="150" aria-hidden="true"></canvas>
          <b class="${JAR.up(j) ? 'up' : ''}">${JAR.up(j) ? T('重くなった') : T('変わらない')}</b>${[...j].map((v, k) => `<span class="${k ? '' : 'jar-nm'}">${esc(tr(JAR.FAC[k][1 + +v]))}</span>`).join('')}</button>`).join('')}</div>
        ${jarDone(J) ? '' : `<h3>${T('新しい瓶を作る（あと {0} 本）', n)}</h3>
        <div class="jar-set">${JAR.FAC.map(([f, a, b], i) => `<button class="btn" data-act="jarFlip" data-arg="${i}"><small>${esc(tr(f))}</small>${esc(tr(+J.set[i] ? b : a))}</button>`).join('')}</div>
        <div class="center"><button class="btn" data-act="jarMake" ${n > 0 ? '' : 'disabled'}>${T('この瓶を作って、量る')}</button><button class="btn" data-act="jarWash" ${J.made.length ? '' : 'disabled'}>${T('作った瓶を洗う')}</button></div>`}
      </div></div>`;
  }
  function drawJars() {
    document.querySelectorAll('canvas[data-jar]').forEach(c => Fire.jar(c.getContext('2d'), c.dataset.jar, 75, 72, 1.75));
    document.querySelectorAll('canvas[data-jarfig]').forEach(c => {
      const g = c.getContext('2d'), i = +c.dataset.jarfig, L = [['0000', '0100'], ['0000', '1100'], ['0100', '0101'], ['0000']][i];
      L.forEach((j, k) => { const x = L.length === 1 ? 160 : 84 + k * 152; Fire.jar(g, j, x, 84, 2.5); g.font = "bold 24px sans-serif"; g.textAlign = 'center'; g.fillStyle = JAR.up(j) ? '#ffb469' : '#9db3c9'; g.fillText(JAR.up(j) ? tr('重い') : '＝', x, 184); });
    });
  }
  const jarActs = {
    jarHelp() { UI.jarHelp = !UI.jarHelp; Sound.se('blip'); },
    jarClose() { UI.jar = false; UI.jarHelp = false; save(); },
    jarFlip(i) { const J = j10(); i = +i; J.set = J.set.slice(0, i) + (1 - J.set[i]) + J.set.slice(i + 1); Sound.se('blip'); },
    jarWash() { const J = j10(); J.made = []; J.pick = []; J.ok = []; jarSay('（作った瓶を洗って、空にした。もう一度、はじめから 2 本作れる）'); Sound.se('blip'); },
    jarMake() {
      const J = j10(), j = J.set;
      if (J.made.length >= JAR.k) return;
      if (jarAll(J).includes(j)) return jarSay('ボーカ「その瓶は、もうある」');
      J.made.push(j); J.pick = []; Sound.se(JAR.up(j) ? 'gone' : 'blip');
      jarSay(JAR.up(j) ? '（ふたをあける。しゅっ、と音がして、瓶が空気を吸いこむ。はかりが、ゆっくり傾く）\nボーカ「……重くなった」'
        : j.slice(1) === '001' ? '（瓶の中で、赤く光る。光がおさまる。教授が、ふたから手をはなす）\n鏡野教授「あつっ」\nボーカ「だいじょうぶですか」\n鏡野教授「ああ。何でもない。瓶が、熱くなっていただけだ」\nボーカ「閉めたまま。重さは、変わらない」' : 'ボーカ「……変わらない」');
    },
    jarPick(j) {
      const J = j10();
      if (jarDone(J) || !jarAll(J).includes(j)) return;
      J.pick = J.pick.includes(j) ? J.pick.filter(x => x !== j) : [...J.pick.slice(-1), j];
      Sound.se('blip');
      if (J.pick.length < 2) return;
      const r = JAR.judge(...J.pick), F = i => tr(JAR.FAC[i][0]);
      if (r.res === 'many') return jarSay(T('ボーカ「ちがいが、{0} つある（{1}）。……これだと、どれのせいか、わからない」', r.d.length, r.d.map(F).join(tr('・'))));
      if (r.res === 'none') return jarSay(T('ボーカ「ちがいは、{0}だけ。……でも、どちらも重くならなかった。これだけじゃ、何も言えない」', F(r.i)));
      const l = `ボーカ「${JAR.SAY[r.i][1]}」`;
      if (!JAR.want.includes(r.i)) return jarSay(l + '\nボーカ「……でも、いま知りたいのは、それじゃない」');
      if (!J.ok.includes(r.i)) J.ok.push(r.i);
      J.pick = []; Sound.se('ok'); jarSay(l + (jarDone(J) ? '\nボーカ「……3 つ、そろった」' : ''));
    },
  };

  function mapCanvas() {
    // openTile: 通れるようになった門を、開いた絵に差し替える
    const open = m0 => Object.keys(m0.openTile || {}).map(c => passableTile(c) ? 1 : 0).join('');
    // swap: フラグで見た目だけを差し替える（割れた鏡、さざ波の立った湖など）
    const swapOf = (m0, ch) => (m0.swap && m0.swap[ch] && m0.swap[ch](S.flags)) || null;
    const m = map(), key = S.map + (S.flags.duo ? 1 : 0) + open(m)
      + (m.swap ? Object.keys(m.swap).map(c => swapOf(m, c) || '-').join('') : '') + (m.paintKey ? m.paintKey(S.flags) : '');
    if (mapCache.key === key) return mapCache.canvas;
    const W = m.grid[0].length, H = m.grid.length;
    const c = document.createElement('canvas');
    c.width = W * TILE; c.height = H * TILE;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let ch = m.grid[y][x];
      if (ch === 'M' && passableTile('M')) ch = 'm';
      if (m.openTile && m.openTile[ch] && passableTile(ch)) ch = m.openTile[ch];
      ch = swapOf(m, ch) || ch;
      Sprites.drawTile(g, ch, x * TILE, y * TILE, TILE, x, y, (dx, dy) => (m.grid[y + dy] && m.grid[y + dy][x + dx]) || (m.ch >= 7 ? ch : 'T'));
    }
    if (m.paint) m.paint(g, TILE, S.flags);
    // 湖の水面に、上の景色を上下逆さまに映す（axis の行が水ぎわ）
    const r = m.reflect;
    if (r && r.when(S.flags)) {
      const copy = document.createElement('canvas');
      copy.width = c.width; copy.height = c.height; copy.getContext('2d').drawImage(c, 0, 0);
      const x0 = r.x0 * TILE, y0 = r.y0 * TILE, w = (r.x1 - r.x0 + 1) * TILE, h = (r.y1 - r.y0 + 1) * TILE;
      g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
      g.globalAlpha = 0.62; g.translate(0, (2 * r.axis + 1) * TILE); g.scale(1, -1); g.drawImage(copy, 0, 0);
      g.restore();
      g.save(); g.fillStyle = 'rgba(14, 32, 80, 0.36)'; g.fillRect(x0, y0, w, h);
      g.fillStyle = 'rgba(210, 230, 255, 0.10)'; for (let yy = y0 + 5; yy < y0 + h; yy += 11) g.fillRect(x0, yy, w, 1);
      g.fillStyle = 'rgba(255, 255, 255, 0.25)'; g.fillRect(x0, y0, w, 2);
      g.restore();
    }
    mapCache = { key, canvas: c };
    return c;
  }

  // ---- 鏡の広間：影は、カーボと左右だけ逆に動く。壁にぶつかると止まる ----
  // map.mirror = { axis: ガラスの壁の列, rooms: [[上の行, 下の行, 解いたときのフラグ], ...] }
  const mirrorRoom = (m, y) => m.mirror.rooms.findIndex(([a, b]) => y >= a && y <= b);
  function syncShadow() {
    const m = map();
    if (!m.mirror) { UI.shadow = null; return; }
    const room = mirrorRoom(m, S.y);
    // 部屋と部屋のあいだ（格子の上）にいるあいだは「部屋の外」。入り直すと、影は入口の鏡の位置に戻る
    if (room < 0) { if (UI.shadow) UI.shadow.room = -1; return; }
    // カーボのいる部屋が変わったら、影を鏡の位置に置き直す
    if (!UI.shadow || UI.shadow.map !== S.map || UI.shadow.room !== room) UI.shadow = { map: S.map, room, x: 2 * m.mirror.axis - S.x, y: S.y, px: null, py: null };
  }
  function moveShadow(dx, dy) {
    const m = map(), sh = UI.shadow;
    if (!m.mirror || !sh || sh.map !== S.map || sh.room < 0) return;
    const [a, b] = m.mirror.rooms[sh.room], nx = sh.x - dx, ny = sh.y + dy, ch = tileAt(nx, ny);
    sh.px = sh.x; sh.py = sh.y;
    if (nx > m.mirror.axis && ny >= a && ny <= b && (ch === '%' || ch === '$')) { sh.x = nx; sh.y = ny; }
  }
  // カーボと影が、同時にスイッチを踏んだら解ける。最後の部屋を解くと、影が出てくる
  function checkMirror() {
    const m = map(), sh = UI.shadow;
    if (!m.mirror || !sh || sh.map !== S.map || sh.room < 0 || mirrorRoom(m, S.y) !== sh.room) return false;
    const fl = m.mirror.rooms[sh.room][2];
    if (S.flags[fl] || tileAt(S.x, S.y) !== '$' || tileAt(sh.x, sh.y) !== '$') return false;
    S.flags[fl] = true; save(); Sound.se('chest'); UI.held = null;
    if (sh.room === m.mirror.rooms.length - 1) { playScene('c4_shadow'); return true; }
    message(['カーボと影が、同時に金のスイッチを踏んだ。', '床の鏡が光り、上の格子が開いた！']);
    return true;
  }

  function heroPos() {
    if (!UI.move) return [S.x, S.y];
    const t = Math.min(1, (performance.now() - UI.move.t0) / STEP_MS);
    return [UI.move.fx + (S.x - UI.move.fx) * t, UI.move.fy + (S.y - UI.move.fy) * t];
  }

  function draw() {
    if (UI.screen !== 'world' || !ctx) return;
    const m = map(), W = m.grid[0].length, H = m.grid.length;
    const [hx, hy] = heroPos();
    if (m.actL != null && draw10()) { const ab = document.querySelector('.abtn'); if (ab && ab.dataset.label) { ab.dataset.label = ''; ab.innerHTML = T('話す<br>調べる'); } return; }
    let camX = hx - (VW - 1) / 2, camY = hy - (VH - 1) / 2;
    camX = W <= VW ? -(VW - W) / 2 : Math.max(0, Math.min(W - VW, camX));
    camY = H <= VH ? -(VH - H) / 2 : Math.max(0, Math.min(H - VH, camY));
    if (m.actL == null) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
      if (m.out) drawOut(m, camX, camY);
      ctx.drawImage(mapCanvas(), Math.round(-camX * TILE), Math.round(-camY * TILE));
    }
    if ((S.flags.night && m.ch === 2) || night6()) { ctx.fillStyle = 'rgba(10, 18, 52, 0.55)'; ctx.fillRect(0, 0, cv.width, cv.height); }
    const sky = skyOf();
    if (sky) { ctx.fillStyle = SKY[sky]; ctx.fillRect(0, 0, cv.width, cv.height); }
    drawAo();
    drawSnow();
    if (raftOn()) drawRaft(camX, camY);
    if (S.map === LAMP.map) drawLamp(camX, camY);
    drawV8(camX, camY);
    drawV9(camX, camY);
    // 第 3 章：柱の光が消えるほど、外の景色が暗く沈む
    if (m.dim && !S.flags.c3_boss) {
      const dark = 6 - Maps.pillarsLit(S.flags);
      if (dark) { ctx.fillStyle = `rgba(40, 20, 70, ${dark * 0.05})`; ctx.fillRect(0, 0, cv.width, cv.height); }
    }
    const colors = S.party.length ? S.party.map(id => comp(id).color) : null;
    // 分液区：もう片方の層にいる住人は、ガラス越しに透けて見える
    if (m.layer) {
      const st = ex();
      ctx.save(); ctx.globalAlpha = 0.28;
      for (const [id, r] of Object.entries(Maps.EXTRACT.residents)) {
        const p = st.res[id];
        if (p.layer !== m.layer) Sprites.drawChar(ctx, r.sprite, (p.x - camX) * TILE, (p.y - camY) * TILE, TILE, { colors });
      }
      for (const e of MAPS[m.twin].events) {
        if (!e.sprite || e.pump || e.ladder || e.tap || (e.when && !e.when(S.flags))) continue;
        if (m.events.some(o => o.x === e.x && o.y === e.y && o.sprite)) continue;
        Sprites.drawChar(ctx, resolve(e.sprite, S.flags), (e.x - camX) * TILE, (e.y - camY) * TILE, TILE, { colors });
      }
      ctx.restore();
    }
    for (const e of activeEvents()) {
      if (!e.sprite) continue;
      let px = e.x, py = e.y;
      if (e.res && UI.move && e.mt === UI.move.t0) { const t = Math.min(1, (performance.now() - UI.move.t0) / STEP_MS); px = e.fx + (e.x - e.fx) * t; py = e.fy + (e.y - e.fy) * t; }
      const sx = (px - camX) * TILE, sy = (py - camY) * TILE;
      const id = e.chest && S.flags[e.chest.flag] ? 'chestOpen' : resolve(e.sprite, S.flags);
      if (e.mirror) { ctx.save(); ctx.translate(sx + TILE, sy); ctx.scale(-1, 1); Sprites.drawChar(ctx, id, 0, 0, TILE, { colors }); ctx.restore(); }
      else Sprites.drawChar(ctx, id, sx, sy, TILE, id === 'mate8' ? { lv: comp(leaveId()) } : { colors });
    }
    if (m.mirror) {
      if (!UI.shadow || UI.shadow.map !== S.map) syncShadow();
      const sh = UI.shadow, last = m.mirror.rooms.length - 1;
      if (sh && sh.map === S.map && !(sh.room === last && S.flags[m.mirror.rooms[last][2]])) {
        const t = UI.move && sh.px !== null ? Math.min(1, (performance.now() - UI.move.t0) / STEP_MS) : 1;
        const ox = sh.px === null ? sh.x : sh.px + (sh.x - sh.px) * t, oy = sh.py === null ? sh.y : sh.py + (sh.y - sh.py) * t;
        Sprites.drawChar(ctx, 'shadow', (ox - camX) * TILE, (oy - camY) * TILE, TILE, { colors });
      }
    }
    drawChain(camX, camY);
    if (S.map === 'slope') drawSlope(camX, camY);
    // 木箱の前では、ボタンの文字を「つかむ／はなす」に替える
    const ab = document.querySelector('.abtn'), al = v9key() ? label9() : v8key() ? label8() : !busy() && wheelAt() ? '輪を<br>回す' : busy() || !frontCrate() ? '' : grabbed() ? 'はなす' : 'つかむ';
    if (ab && (ab.dataset.label || '') !== al) { ab.dataset.label = al; ab.innerHTML = T(al || '話す<br>調べる'); }
    drawPals(camX, camY, colors);
    drawLantern(camX, camY);
    const [look, lookO] = two9() ? look9(v9().s.who, S.dir) : heroLook(S.dir);
    Sprites.drawChar(ctx, look, (hx - camX) * TILE, (hy - camY) * TILE + (onRaft(hx) ? sway() : 0), TILE, lookO);
    drawTop9(camX, camY); drawWheel9(camX, camY);
    drawGoalMarks(camX, camY);
    // 分液区：いまどちらの層にいるかを、左上に出す
    if (m.layer) {
      const label = m.layer === 'org' ? T('▲ 上の層（有機層）') : T('▼ 下の層（水層）');
      ctx.save(); ctx.font = 'bold 15px sans-serif'; const tw = ctx.measureText(label).width;
      const bx = Math.round((cv.width - tw) / 2) - 7;   // 画面の端は狭い画面で切れるので、上の真ん中に出す
      ctx.fillStyle = 'rgba(0, 0, 0, .65)'; ctx.fillRect(bx, 4, tw + 14, 24);
      ctx.fillStyle = m.layer === 'org' ? '#ffe28a' : '#9fd0ff'; ctx.textBaseline = 'middle'; ctx.fillText(label, bx + 7, 16.5);
      ctx.restore();
    }
  }
  // 目的の場所に、上下に揺れる黄色い矢印を出す（会話中は出さない）
  function drawGoalMarks(camX, camY) {
    const g = Maps.goalOf(S.flags, S.map);
    if (!g || busy()) return;
    const bob = reduceMotion ? 0 : Math.round(Math.sin(performance.now() / 180) * 2);
    for (const [mp, x, y] of g.at) {
      if (mp !== S.map || (x === S.x && y === S.y)) continue;
      // 画面の外にあるときは、画面の端に、その方向を向いた矢印を出す
      const px = (x - camX + 0.5) * TILE, py = (y - camY + 0.5) * TILE;
      if (px < 0 || px > cv.width || py < 0 || py > cv.height) {
        const M = 18, ex = Math.min(cv.width - M, Math.max(M, px)), ey = Math.min(cv.height - M, Math.max(M, py));
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(Math.atan2(py - ey, px - ex)); ctx.translate(bob, 0);
        ctx.beginPath(); ctx.moveTo(-7, -9); ctx.lineTo(9, 0); ctx.lineTo(-7, 9); ctx.closePath();
        ctx.fillStyle = '#ffd75e'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#3a2a00'; ctx.stroke(); ctx.restore();
        continue;
      }
      // 画面のいちばん上の行（村の北の門など）でも矢印が見えるように、上端で止める
      const cx = (x - camX) * TILE + TILE / 2, ty = Math.max(10, (y - camY) * TILE - 6) + bob;
      ctx.beginPath(); ctx.moveTo(cx - 6, ty - 8); ctx.lineTo(cx + 6, ty - 8); ctx.lineTo(cx, ty); ctx.closePath();
      ctx.fillStyle = '#ffd75e'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#3a2a00'; ctx.stroke();
    }
  }

  function loop() {
    if (UI.screen === 'world') {
      if (!tick10(performance.now())) {
        if (UI.move && performance.now() - UI.move.t0 >= STEP_MS) { UI.move = null; afterStep(); }
        if (!UI.move && UI.held && !busy()) tryMove(UI.held);
      }
      draw();
    }
    if (UI.screen === 'title') drawTitle(performance.now());
    requestAnimationFrame(loop);
  }

  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function tryMove(dir) {
    const v = v8();
    if (v) return move8(v, dir);
    const m9 = v9();
    if (m9) return move9(m9, dir);
    // 木箱をつかんでいるとき：うしろへは引く。前へは押す。横へ動くと、はなす
    const gr = grabbed();
    if (gr && DIRS[dir][0] === -DIRS[S.dir][0] && DIRS[dir][1] === -DIRS[S.dir][1]) return pullCrate(gr, ...DIRS[dir]);
    if (gr && dir !== S.dir) UI.grab = null;
    const prevDir = S.dir;
    S.dir = dir;
    const [dx, dy] = DIRS[dir], nx = S.x + dx, ny = S.y + dy;
    const ev = eventAt(nx, ny, 'bump');
    // 分液区：ついてくる住人のほうへ進むと、まずそちらを向く（「話す」で待ってもらえる）。
    // 向いたままもう一度進むと、場所を入れ替わる（せまい所で動けなくならないように）
    if (ev && ev.res && map().layer && ex().follow === ev.res && prevDir !== dir) { UI.held = null; return; }
    if (ev && ev.res && map().layer && ex().follow === ev.res && !onThreshold(S.x, S.y)) {
      const p = ex().res[ev.res], ox = S.x, oy = S.y;
      UI.move = { fx: S.x, fy: S.y, t0: performance.now() };
      S.x = nx; S.y = ny;
      Object.assign(p, { fx: p.x, fy: p.y, mt: UI.move.t0, x: ox, y: oy });
      checkLocks();
      return;
    }
    if (ev && ev.wheel) { UI.held = null; return; }   // 輪は、決定ボタンでだけ回る
    if (ev) { UI.held = null; return trigger(ev); }
    const cr = crateAt(nx, ny);
    // 横から木箱のほうへ進むと、まずそちらを向く（向きを変えるつもりで、日なたへ押してしまわないように）
    if (cr && prevDir !== dir) { UI.held = null; return; }
    if (cr) {
      if (!pushCrate(cr, dx, dy)) return;
    }
    const ch = tileAt(nx, ny);
    if (!walkAt(nx, ny)) {
      const bt = map().blockedText && map().blockedText[ch];
      if (bt) message(resolve(bt, S.flags));
      return;
    }
    UI.move = { fx: S.x, fy: S.y, t0: performance.now() };
    if (cr && UI.slide) UI.slide.t0 = UI.move.t0;
    const ox = S.x, oy = S.y;
    S.x = nx; S.y = ny;
    moveShadow(dx, dy);
    moveFollower(ox, oy);
    palStep(ox, oy);
  }

  function afterStep() {
    syncShadow();
    if (checkMirror()) return;
    if (raftOver() || lampStep()) return;
    const ev = eventAt(S.x, S.y, 'step');
    if (ev) { UI.held = null; return trigger(ev); }
    const enc = map().encounters;
    if (enc && enc.tiles.includes(tileAt(S.x, S.y)) && (!enc.when || enc.when(S.flags))) {
      UI.steps++;
      if (UI.steps > 4 && Math.random() < 1 / 10) {
        UI.steps = 0; UI.held = null;
        const list = enc.enemies || RANDOM_ENEMIES;
        startBattle(list[Math.floor(Math.random() * list.length)], true);
      }
    }
  }

  // 歩いている途中（1 歩の動きのあいだ）にボタンが押されたら、その 1 歩を先に終わらせる。
  // 着いた先で出来事（会話・移動・戦い）が起きたら false（押されたボタンは、なかったことにする）
  function settle() {
    if (!UI.move) return true;
    const m = S.map;
    UI.move = null; afterStep();
    return !busy() && UI.screen === 'world' && S.map === m;
  }
  function action() {
    if (UI.log) return actions.log();
    if (UI.help) return actions.raftHelp();
    if (UI.menu || UI.shop || UI.note || UI.jar) return;
    if (UI.scene || UI.msg) return advance();
    if (actKey() != null) return;
    if (UI.choice || !settle()) return;
    const [dx, dy] = DIRS[S.dir], fx = S.x + dx, fy = S.y + dy;
    const ev = eventAt(fx, fy, 'bump');
    if (ev) return trigger(ev);
    const v = v8();
    if (v && act8(v)) return;
    const m9 = v9();
    if (m9) return act9(m9);
    const cr = crateAt(fx, fy);
    if (cr) return toggleGrab(cr);
    if (raftOn() && (RAFT.tile(raft().R, raft().s, S.x, S.y).walk || S.x === RAFTS[S.map].l)) return raftAct();
    const ins = resolve(map().inspect && map().inspect[tileAt(fx, fy)], S.flags);
    if (ins) {
      if (ins.rest) {
        S.hp = S.maxHp; save(); refreshHud(); Sound.se('heal');
        if (S.flags.c6_kuramae && !S.flags.c6_night) return playScene('c6_night', () => render());
        if (S.flags.c8_flat && !S.flags.c8_san) return playScene('c8_san', () => render());
        if (S.map === 'yado9' && S.flags.c9_yak && !S.flags.c9_yoru) return playScene('c9_yoru', () => render());
        return message(ins.lines || ['ベッドで仮眠をとった。', 'HP が全回復した。（セーブしました）']);
      }
      return message(ins);
    }
  }

  function trigger(ev) {
    if (ev.res) return talkResident(ev.res);
    if (ev.chain) return chainTalk(ev.chain);
    if (ev.pal) return palTalk(ev.pal);
    if (openWithFollower(ev)) return;
    if (ev.pump) return askPump(ev);
    if (ev.ladder) return askLadder();
    if (ev.tap) return playScene('c5_tap');
    if (ev.lamp) return lampAct(ev);
    if (ev.jar) return openJar();
    if (ev.wheel) return wheel9();
    if (ev.plug !== undefined) return plug8(ev.plug);
    if (ev.once) S.flags[ev.once] = true;
    if (ev.scene) return playScene(resolve(ev.scene, S.flags));
    if (ev.text) return message(resolve(ev.text, S.flags));
    if (ev.shop) return openShop(ev.shop);
    if (ev.chest) {
      if (S.flags[ev.chest.flag]) return message('宝箱はからっぽだ。');
      S.flags[ev.chest.flag] = true;
      S.items[ev.chest.item] = (S.items[ev.chest.item] || 0) + 1;
      save();
      Sound.se('chest');
      return message(T('宝箱を開けた！ {0}を手に入れた。', tr(ITEMS[ev.chest.item].name)));
    }
    if (ev.gate) {
      if (S.flags.elder) return warp({ map: 'forest', x: 15, y: 22, dir: 'up' });
      return playScene('gate_block', () => { S.y = 1; S.dir = 'down'; });
    }
    if (ev.eastGate) {
      if (S.flags.clear) { S.ch = Math.max(S.ch || 1, 2); return warp({ map: 'port', x: 1, y: 5, dir: 'right' }); }
      return message('東の街道は、森の件が片づいてからにしよう。');
    }
    if (ev.warp) return warp(ev.warp);
  }

  function warp(w) {
    const from = S.map;
    S.map = w.map; S.x = w.x; S.y = w.y; S.dir = w.dir || S.dir;
    if (MAPS[S.map].layer && !MAPS[from].layer) enterDistrict();
    if (MAPS[from].layer && !MAPS[S.map].layer && S.c5x) S.c5x.follow = null;
    // 連鎖の仕掛けは、入りなおすとはじめから。坂の箱は、坂の上に戻す
    if (from !== S.map && chainOn()) chainRestart(chainKey());
    if (S.map === 'slope' && from !== 'slope' && !S.flags.c6_boxes) slopeHome();
    UI.move = null; UI.steps = 0; UI.shadow = null; UI.trail = null; UI.grab = null; UI.slide = null; UI.act = null;
    save();
    render();
    enterScene();
  }
  // マップに入ったときの出来事（1 回だけ。when があれば、その条件のときだけ）
  function enterScene() {
    const oe = [].concat(map().onEnter || []).find(o => !S.flags[o.flag] && (!o.when || o.when(S.flags)));
    if (oe) { S.flags[oe.flag] = true; playScene(oe.scene); }
    // はじめていかだの水面に来たときに 1 回だけ、渡り方を開く
    else if (raftOn() && !busy()) { raft(); const rs = Object.values(S.c7r); if (!rs.some(r => r.help)) { raft().rec.help = true; UI.help = true; UI.held = null; save(); renderOverlay(); } }
  }

  // =================================================================
  // 問題バトル
  // =================================================================
  // ds: 出題する難易度（省くと、いまの難易度と、ボスは 1 つ上・ほかは 1 つ下）
  function questionPool(B, ds) {
    const E = ENEMIES[B.key], d = S.diff, ch = E.ch || 1;
    const diffs = ds || (E.boss ? [d, Math.min(4, d + 1)] : B.key === 'duo' ? [d] : [d, Math.max(1, d - 1)]);
    // chs があれば、その章の問題から出す（物語の中の決まった問題 special は混ぜない）。'5:synth' は、その章のその tag だけ
    const chs = E.chs || [ch];
    let pool = Questions.LIST.filter(q => !q.special && !I18N.skipQ(q.id) && (chs.includes(q.ch) || chs.includes(`${q.ch}:${q.tag}`)) && diffs.includes(q.diff));
    // ボスの形態・段階や中ボスの得意分野に合わせて絞る（足りなければ絞らない）
    const tag = B.form ? E.forms[B.form].tag : (stageOf(B, E).tag || E.tag);
    if (tag) { const t = pool.filter(q => q.tag === tag); if (t.length >= 4) pool = t; }
    return pool;
  }
  // 段階のあるボス（ラジカ）は、いまの段階の出題分野と台詞を使う
  const stageOf = (B, E) => (E.stages ? E.stages[Math.min(B.phase, E.stages.length - 1)] : {});
  const voiceOf = (B, E) => (B.form ? E.forms[B.form] : { ...E, ...stageOf(B, E) });
  function pickQuestion(B) {
    if (B.queue) { const id = B.queue.shift(); return Questions.LIST.find(q => q.id === id); }
    // 決まった順に出す段階（ボーカの最後の出題）
    const sg = stageOf(B, ENEMIES[B.key]);
    if (sg.queue) { if (!B.squeue) { B.squeue = [...sg.queue]; B.hp = Math.max(B.hp, B.squeue.length); } const id = B.squeue.shift(); return Questions.LIST.find(q => q.id === id); }
    const pool = questionPool(B);
    // いまの難易度の問題を優先し、未出題のものから選ぶ
    const fresh = q => !S.used[q.id] && !B.asked.has(q.id);
    let cand = pool.filter(q => fresh(q) && q.diff === S.diff);
    if (!cand.length) cand = pool.filter(fresh);
    // 中ボスなどの得意分野は、未出題のものがあれば優先する
    const E = ENEMIES[B.key], topics = stageOf(B, E).topics || E.topics;
    if (topics) {
      let pref = pool.filter(q => fresh(q) && topics.includes(q.topic));
      // 段階のあるボスは、ほかのバトルで出た問題でも、その段階の分野を優先する（同じバトルの中では重ねない）
      if (!pref.length && E.stages) pref = pool.filter(q => topics.includes(q.topic) && !B.asked.has(q.id));
      if (pref.length) cand = pref;
    }
    if (!cand.length) { pool.forEach(q => delete S.used[q.id]); cand = pool.filter(q => !B.asked.has(q.id)); }
    // このバトルで出しつくしたら、となりの難易度から足す（同じ問題を、同じバトルで 2 度出さない）
    if (!cand.length) cand = questionPool(B, [S.diff === 4 ? 3 : S.diff + 1]).filter(q => !B.asked.has(q.id));
    if (!cand.length) cand = pool;
    const q = cand[Math.floor(Math.random() * cand.length)];
    S.used[q.id] = true; B.asked.add(q.id);
    return q;
  }

  function startBattle(key, random, queue) {
    const E = ENEMIES[key];
    // queue を渡すのは復習ノートの練習。物語の中の決まった問題（E.queue）は、ノートには戻らない
    const fromNote = !!queue;
    if (!queue && E.queue) queue = E.queue;
    const hp = queue ? queue.length * 10 : E.hp;
    UI.battle = {
      key, random, name: E.name, sprite: E.sprite, hp, maxHp: hp, atk: E.atk, phase: 0,
      state: 'intro', lines: [T('{0}があらわれた！', tr(E.name)), say(tr(E.name), tr(E.start))],
      q: null, order: [], removed: new Set(), asked: new Set(), streak: 0, power: 0, guard: 0, stink: 0, dr: 0,
      uses: Object.fromEntries(team().map(id => [id, skillAt(id).uses + (light7(id) ? 1 : 0)])),
      timeMax: S.diff >= 4 ? 120 : 90, timeLeft: 0, queue: queue ? [...queue] : null, fromNote, levels: 0,
    };
    if (fromNote) UI.battle.lines = [say(tr(E.name), tr(E.start)), T('ノートの問題 {0} 問に挑戦する。', queue.length)];
    else if (E.note) UI.battle.lines.push(tr(E.note));
    if (E.intro) UI.battle.lines = E.intro.map(l => tr(l));
    if (E.tokoShield && !fromNote) UI.battle.toko = E.tokoShield;
    else if (E.queue) UI.battle.lines = [tr(E.start)];
    // エノラスとアキラルの戦い：カーボではなく 2 人の HP で受ける（0 にはならない）
    if (E.duo) Object.assign(UI.battle, { allyHp: E.ally.hp, allyMax: E.ally.hp });
    if (!random && !fromNote) { if (E.queue) logRaw(E.start); else logPush({ w: E.name, t: E.start }); }
    // ボーカ：特性はカーボの逆
    if (E.oppTrait) Object.assign(UI.battle, { shadowCfg: S.cfg ? opp(S.cfg) : null, missStreak: 0 });
    if (E.forms) { const F = E.forms.keto; Object.assign(UI.battle, { form: 'keto', name: F.name, sprite: F.sprite, answered: 0 }); }
    // 影のカーボ：HP はカーボの最大 HP の 2 倍、攻撃力はカーボが正解したときのダメージの 3/4。R/S は逆
    if (E.mirror) Object.assign(UI.battle, { hp: S.maxHp * 2, maxHp: S.maxHp * 2, atk: Math.round((10 + (S.lv - 1)) * 0.75), shadowCfg: S.cfg ? opp(S.cfg) : null, missStreak: 0 });
    UI.screen = 'battle';
    if (!queue) Sound.se('encounter');
    render();
  }

  let qTimer = null;
  function stopTimer() { if (qTimer) { clearInterval(qTimer); qTimer = null; } }
  function nextQuestion() {
    const B = UI.battle;
    B.q = pickQuestion(B);
    // ボーカの問いは、選択肢を書いた順のまま出す。制限時間もない
    const idx = B.q.choices.map((_, i) => i);
    B.order = B.q.anyOk ? idx : shuffle(idx);
    B.removed = new Set();
    B.timeLeft = B.timeCap = B.timeMax;
    B.state = 'q';
    render();
    if (B.q.anyOk) stopTimer(); else runTimer(B);
  }
  function runTimer(B) {
    stopTimer();
    qTimer = setInterval(() => {
      B.timeLeft -= 0.25;
      const bar = document.getElementById('qtime');
      if (bar) bar.style.width = `${Math.max(0, B.timeLeft / B.timeCap * 100)}%`;
      const num = document.getElementById('qtnum');
      if (num) num.textContent = Math.ceil(Math.max(0, B.timeLeft));
      if (B.timeLeft <= 0) { stopTimer(); answer(-1); }
    }, 250);
  }

  // 声のない相手（燃える空）は、（　）の行をそのまま出す
  const barb = (B, l) => l.startsWith('（') ? tr(l) : say(tr(B.name), tr(l));
  const taunt = arr => arr[Math.floor(Math.random() * arr.length)];

  function answer(choice) {
    const B = UI.battle, E = ENEMIES[B.key], q = B.q;
    if (B.state !== 'q') return;
    stopTimer();
    // ボーカの問い（anyOk）には、正解も不正解もない
    const ok = q.anyOk ? choice >= 0 : choice === q.a;
    const sg = stageOf(B, E), counts = !E.practice && !q.special;
    // シリルの保護基：間違えても 1 度だけ、ダメージなしで答え直せる（この 1 回は正答率に数えず、ノートには書く）
    if (!ok && B.retry && counts) {
      B.retry = false; B.streak = 0; B.retried = q.id;
      S.notebook[q.id] = (S.notebook[q.id] || 0) + 1;
      if (choice >= 0) B.removed.add(choice);
      else { B.timeLeft = 30; B.timeCap = Math.max(B.timeCap, 30); }
      Sound.se('ng'); render();
      flash(choice < 0 ? T('シリルの保護基が外れて、身代わりになった！ 30 秒で答え直せる') : T('シリルの保護基が外れて、身代わりになった！ もう一度答え直せる'));
      return runTimer(B);
    }
    const lines = [], talk = [], pending = [];
    if (counts) {
      S.stats.total++;
      const cs = S.chStats[E.ch || 1] || (S.chStats[E.ch || 1] = { c: 0, t: 0 }); cs.t++; if (ok) cs.c++;
      const tp = S.topics[q.topic] || (S.topics[q.topic] = { c: 0, t: 0 });
      tp.t++; if (ok) tp.c++;
    }
    // ジアゾの後半：戦いではない。1 問ごとに時間が減り、正解すると少しのびて、次の言葉が聞ける
    if (E.last) {
      if (ok) { if (counts) S.stats.correct++; B.right = (B.right || 0) + 1; talk.push(...E.last[B.right - 1].split('\n')); if (S.notebook[q.id]) { delete S.notebook[q.id]; lines.push(T('復習ノートの問題を克服した！')); } }
      else if (counts) { S.notebook[q.id] = (S.notebook[q.id] || 0) + 1; lines.push(T('この問題を復習ノートに書きとめた。')); }
      B.hp = Math.max(0, B.hp - E.step + (ok ? E.plus : 0));
      lines.unshift(ok ? T('正解！ もう少しだけ、話せる。') : (choice < 0 ? T('時間切れ。') : T('不正解。')) + T('（時間だけが、過ぎていく）'));
      Sound.se(ok ? 'ok' : 'blip');
      Object.assign(B, { result: { ok, choice, lines }, talk, pending, state: 'result' });
      return render();
    }
    // アキラルの鏡面の結界のあいだは、カーボの R/S の特性が効かない
    const trait = !(E.barrier && B.phase < 1) && !apart8();
    if (ok) {
      if (counts) S.stats.correct++;
      let dmg = E.practice ? 10 : 10 + (S.lv - 1) + (S.cfg === 'R' && trait ? Math.min(B.streak, 3) * 4 : 0);
      if (B.power && !E.practice) { dmg = Math.round(dmg * B.power); B.power = 0; lines.push(T('アジーの背面攻撃が決まった！')); }
      if (B.shadowCfg === 'S') dmg = Math.round(dmg * 0.75);    // (S) の影は守りが固い
      if (sg.def) dmg = Math.max(1, Math.round(dmg * sg.def));   // 6 人の輪のあいだは固い
      if (E.fixedDmg) dmg = E.fixedDmg;
      // 決まった順の段階は、残りの問題で HP をちょうど使いきる（最後の問いで 0 になる）
      if (sg.queue) { const rem = (B.squeue ? B.squeue.length : 0) + 1; dmg = rem <= 1 ? B.hp : Math.max(1, Math.floor(B.hp / rem)); }
      B.streak++; B.missStreak = 0;
      // 最後に決まった順の段階があるボスは、その段階に入るまで HP が 0 にならない
      const lastQ = E.stages && E.stages[E.stages.length - 1].queue;
      B.hp = lastQ && B.phase < E.stages.length - 1 ? Math.max(1, B.hp - dmg) : Math.max(0, B.hp - dmg);
      if (q.anyOk) lines.push(say(tr(B.name), I18N.qv(q).replies[choice]));
      else lines.push(T('正解！ {0}に {1} のダメージ！', tr(B.name), dmg) + (S.cfg === 'R' && trait && B.streak > 1 && !E.practice ? T('（{0} 連続正解）', B.streak) : ''));
      // スズの連鎖：正解するたびに HP が戻る
      if (B.drain && !E.practice && S.hp < S.maxHp) { const v = Math.min(B.drain, S.maxHp - S.hp); S.hp += v; lines.push(T('スズの連鎖で、HP が {0} 回復した。', v)); UI.fx.push({ t: 'heroHeal', v }); }
      // 答え直しで正解した問題は、ノートに残す
      if (S.notebook[q.id] && B.retried !== q.id) { delete S.notebook[q.id]; lines.push(T('復習ノートの問題を克服した！')); }
      if (B.hp > 0 && !q.anyOk) lines.push(barb(B, taunt(voiceOf(B, E).hit)));
      // ボーカの問いは攻撃ではないので、ダメージの数字も効果音も出さない
      if (!q.anyOk) { UI.fx.push({ t: 'enemyHit', v: dmg }); Sound.se('ok'); setTimeout(() => Sound.se('hit'), 120); } else Sound.se('blip');
      for (const [i, ph] of (E.phases || []).entries()) {
        if (B.phase < i + 1 && B.hp / B.maxHp <= ph.at && B.hp > 0) {
          B.phase = i + 1;
          talk.push(...ph.text.split('\n'));
          if (ph.transform) pending.push(() => { B.sprite = ph.transform; B.name = ph.name; B.atk += ph.atkUp || 0; UI.fx.push({ t: 'transform' }); });
        }
      }
    } else {
      B.streak = 0;
      if (counts) S.notebook[q.id] = (S.notebook[q.id] || 0) + 1;
      // 物語の中の決まった問題は、間違えたら後ろに回して、もう一度出す
      if (B.queue && !B.fromNote) B.queue.push(q.id);
      if (sg.queue) {
        const i = B.squeue.findIndex(id => (Questions.LIST.find(x => x.id === id) || {}).anyOk);
        if (i < 0) B.squeue.push(q.id); else B.squeue.splice(i, 0, q.id);
      }
      if (E.practice) {
        lines.push((choice < 0 ? T('時間切れ。') : T('不正解。')) + (B.fromNote ? T('（練習なのでダメージはない）') : T('（ダメージはない。あとで、もう一度）')));
      } else {
        let dmg = Math.max(1, B.atk - B.stink - B.dr);
        if (B.shadowCfg === 'R') dmg += Math.min(B.missStreak || 0, 3) * 4;    // (R) の影は、続けて間違えるほど強くなる
        if (B.shadowCfg) B.missStreak = (B.missStreak || 0) + 1;
        if (S.cfg === 'S' && trait) dmg = Math.max(1, Math.round(dmg * 0.75));
        if (B.guard) { dmg = 0; B.guard--; lines.push(T('ブトキが立ちはだかった！')); }
        else if (B.toko) { dmg = 0; B.toko--; lines.push(T('トコが、水素を差し出した！ ダメージを肩代わりしてくれた。')); }
        // 手が 3 本のあいだ：1 回の戦いに 1 度だけ、残った仲間の電子がダメージを半分にする
        if (dmg > 1 && flat8() && !B.lent) { B.lent = true; dmg = Math.ceil(dmg / 2); lines.push(T('{0}が、電子を貸してくれた！ ダメージが半分になった。', tr(comp(lender()).name))); }
        if (E.duo) {
          B.allyHp = Math.max(1, B.allyHp - dmg);
          lines.push((choice < 0 ? T('時間切れ！ ') : T('不正解……。')) + T('{0}は {1} のダメージを受けた。', tr(E.ally.name), dmg));
        } else {
          // 負けない段階（ボーカの最後の出題）では、HP は 1 より下がらない
          S.hp = sg.noLose ? Math.max(1, S.hp - dmg) : Math.max(0, S.hp - dmg);
          lines.push((choice < 0 ? T('時間切れ！ ') : T('不正解……。')) + (solo8() ? T('{0}は {1} のダメージを受けた。', heroName(), dmg) : T(E.missText || 'カーボは {0} のダメージを受けた。', dmg)));
        }
        if (counts) lines.push(T('この問題を復習ノートに書きとめた。'));
        if (dmg > 0) UI.fx.push({ t: 'heroHit', v: dmg });
      }
      lines.push(barb(B, taunt(voiceOf(B, E).miss)));
      Sound.se('ng'); if (!E.practice) setTimeout(() => Sound.se('hurt'), 150);
    }
    // ケト形とエノール形の入れ替わり（数問ごと）
    if (E.forms && B.hp > 0 && S.hp > 0 && ++B.answered % E.switchEvery === 0) {
      B.form = B.form === 'keto' ? 'enol' : 'keto';
      const F = E.forms[B.form];
      talk.push(`${F.name}「${F.into}」`, `（エノラスの姿が変わった。出題の分野が変わる）`);
      pending.push(() => { B.name = F.name; B.sprite = F.sprite; UI.fx.push({ t: 'swap' }); });
    }
    // 弁が全開の段階：問題ごとに、ボーカの攻撃力が上がる
    if (sg.atkRise) B.atk = Math.min(E.atk + (sg.atkRiseMax || 99), B.atk + sg.atkRise);
    // 港に残った 3 人の声が、1 問ごとに 1 人ずつ届いて、炎が弱まる
    if (E.helpers && B.phase >= 1 && !talk.length && S.hp > 0 && B.hp > B.maxHp * E.until && (B.help || 0) < E.helpers.length) {
      talk.push(E.helpers[B.help = B.help || 0], '（港から、声が届いた。炎が弱まって、受けるダメージが減った）'); B.help++;
      pending.push(() => { B.atk = Math.max(4, B.atk - 3); });
    }
    B.result = { ok, choice, lines };
    B.talk = talk; B.pending = pending;
    B.state = 'result';
    render();
  }

  function battleNext() {
    const B = UI.battle, E = ENEMIES[B.key];
    if (B.state === 'intro') return nextQuestion();
    if (B.state === 'result') {
      if (S.hp <= 0) { B.state = 'lose'; Sound.se('lose'); return render(); }
      const practiceDone = B.queue && !B.queue.length;
      // until: HP がその割合まで減ったら終わる / last: 最後の言葉を聞いてから終わる
      if (E.until && B.hp <= B.maxHp * E.until) return winBattle();
      if ((B.hp <= 0 || practiceDone) && !(E.last && B.talk.length)) return winBattle();
      // 形態変化などのセリフがあれば、次の問題の前に、問題と同じ場所に出す
      if (B.talk && B.talk.length) {
        // 長い会話は「---」の行でページに分けて、1 ページずつ出す
        const pages = [[]];
        for (const l of B.talk) { if (l.trim() === '---') pages.push([]); else pages[pages.length - 1].push(l); }
        B.talk.forEach(logRaw);
        B.talk = pages.shift(); B.talkPages = pages.filter(p => p.length);
        B.state = 'talk'; B.pending.forEach(fn => fn()); B.pending = []; return render();
      }
      return nextQuestion();
    }
    if (B.state === 'talk') {
      if (B.talkPages && B.talkPages.length) { B.talk = B.talkPages.shift(); return render(); }
      B.talk = null; return E.last && (B.hp <= 0 || B.right >= E.last.length) ? winBattle() : nextQuestion();
    }
    if (B.state === 'win') return B.levels > 0 ? (B.state = 'levelup', render()) : endBattle(true);
    if (B.state === 'levelup') return; // 技を選ぶまで進まない
    if (B.state === 'lose') return endBattle(false);
  }

  function winBattle() {
    const B = UI.battle, E = ENEMIES[B.key];
    if (E.last) return endBattle(true);
    B.state = 'win';
    B.lines = E.winLines ? E.winLines.map(trLine) : [say(tr(B.name), tr(E.win))];
    if (!B.random && !B.fromNote) { if (E.winLines) E.winLines.forEach(logRaw); else logPush({ w: B.name, t: E.win }); }
    if (!E.practice) {
      if (!E.winLines) B.lines.push(T('{0}をたおした！', tr(B.name)));
      if (E.exp || E.money) B.lines.push(E.money ? T('経験値 {0} と、研究費 {1} を手に入れた。', E.exp, yen(E.money)) : T('経験値 {0} を手に入れた。', E.exp));
      S.exp += E.exp; S.money += E.money;
      while (S.exp >= expToNext(S.lv)) {
        S.exp -= expToNext(S.lv); S.lv++;
        S.maxHp += HP_PER_LV; S.hp = Math.min(S.maxHp, S.hp + HP_PER_LV);
        B.levels++;
        B.lines.push(T('レベルが上がった！ カーボは Lv{0} になった。最大 HP +{1}', S.lv, HP_PER_LV));
      }
      Sound.se(B.levels ? 'level' : 'win');
    }
    render();
  }

  function upgradeSkill(id) {
    const B = UI.battle;
    if (!B || B.state !== 'levelup') return;
    if (id && skillLv(id) < SKILL_MAX) {
      S.skillLv[id] = skillLv(id) + 1;
      flash(T('{0}の「{1}」が Lv{2} になった！', tr(comp(id).name), tr(comp(id).skill.name), S.skillLv[id]));
      Sound.se('heal');
    }
    B.levels--;
    if (B.levels > 0) return render();
    endBattle(true);
  }

  function endBattle(won) {
    stopTimer();
    const B = UI.battle;
    UI.battle = null;
    if (!won) { UI.scene = null; UI.screen = 'over'; return render(); }
    save();
    if (B && B.fromNote) { UI.screen = 'note'; return render(); }
    UI.screen = 'world';
    render();
    if (UI.scene) { runCommands(); }
  }

  function useSkill(id) {
    const B = UI.battle;
    if (B.state !== 'q' || !(B.uses[id] > 0)) return;
    const c = comp(id), sk = c.skill.id, L = skillAt(id);
    if (sk === 'heal' && S.hp >= S.maxHp) return flash(T('HP は満タンだ'));
    // もう効いている技や、消す選択肢がないときは、回数を減らさない（〈脱離〉は港で 2 回使える）
    if (sk === 'power' && B.power || sk === 'retry' && B.retry || sk === 'drain' && B.drain) return flash(T('{0}の「{1}」は、もう効いている', tr(c.name), tr(c.skill.name)), 'bad');
    if (sk === 'fifty' && !wrongLeft().length) return flash(T('間違いの選択肢は、もう残っていない'), 'bad');
    B.uses[id]--;
    // 悪臭の 2 回目は、半分の強さで重なる
    const more = sk === 'stink' && B.stink ? Math.ceil(L.v / 2) : 0;
    flash(more ? T('{0}の「{1}」！ 敵の攻撃力が、さらに {2} 下がった', tr(c.name), tr(c.skill.name), more) : T('{0}の「{1}」！ {2}', tr(c.name), tr(c.skill.name), tr(L.desc)));
    if (sk === 'heal') { S.hp = Math.min(S.maxHp, S.hp + L.v); Sound.se('heal'); UI.fx.push({ t: 'heroHeal', v: L.v }); }
    else Sound.se('blip');
    if (sk === 'power') B.power = L.v;
    if (sk === 'stink') B.stink += more || L.v;
    if (sk === 'guard') { B.guard++; B.dr = Math.max(B.dr, L.v); }
    if (sk === 'time') { B.timeLeft += L.v; B.timeCap = Math.max(B.timeCap, B.timeLeft); }
    if (sk === 'retry') { B.retry = true; if (L.t) { B.timeLeft += L.t; B.timeCap = Math.max(B.timeCap, B.timeLeft); } }
    if (sk === 'drain') B.drain = L.v;
    if (sk === 'fifty') { removeWrong(L.v); if (L.t) { B.timeLeft += L.t; B.timeCap = Math.max(B.timeCap, B.timeLeft); } }
    render();
  }
  // まだ消えていない、間違いの選択肢
  const wrongLeft = () => { const B = UI.battle; return [0, 1, 2, 3].filter(i => i !== B.q.a && !B.removed.has(i)); };
  function removeWrong(n) { shuffle(wrongLeft()).slice(0, n).forEach(i => UI.battle.removed.add(i)); }
  function useItem(id) {
    const B = UI.battle, it = ITEMS[id];
    if (B.state !== 'q' || !S.items[id]) return;
    if (it.heal) { if (S.hp >= S.maxHp) return; S.hp = Math.min(S.maxHp, S.hp + it.heal); Sound.se('heal'); UI.fx.push({ t: 'heroHeal', v: it.heal }); }
    if (id === 'book' && !wrongLeft().length) return flash(T('間違いの選択肢は、もう残っていない'), 'bad');
    if (id === 'book') { removeWrong(1); Sound.se('blip'); }
    flash(T('{0}を使った！ {1}', tr(it.name), tr(it.desc)));
    S.items[id]--;
    render();
  }

  function flash(text, cls = 'good') {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const el = document.createElement('div');
    el.className = `toast ${cls}`; el.textContent = tr(text);
    const bar = UI.screen === 'battle' && document.querySelector('.hero-bar'), r = bar && bar.getBoundingClientRect();
    if (r && r.top < innerHeight && r.bottom > innerHeight - 60) el.style.bottom = `${Math.round(innerHeight - r.top + 8)}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  // ---- 演出（ダメージの数字・揺れ・変身の光） ----------------------
  function applyFx() {
    const list = UI.fx; UI.fx = [];
    if (!list.length) return;
    const pop = (target, text, cls) => {
      if (!target) return;
      const el = document.createElement('div');
      el.className = `dmg ${cls}`; el.textContent = text;
      target.appendChild(el);
      setTimeout(() => el.remove(), 1100);
    };
    for (const f of list) {
      if (f.t === 'enemyHit') {
        const box = document.querySelector('.enemy-box');
        pop(box, `−${f.v}`, 'to-enemy');
        const c = document.getElementById('ecv');
        if (c) { c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); }
      }
      if (f.t === 'heroHit') {
        pop(document.querySelector('.hero-bar'), `−${f.v}`, 'to-hero');
        const b = document.querySelector('.battle');
        if (b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
      }
      if (f.t === 'heroHeal') pop(document.querySelector('.hero-bar'), `+${f.v}`, 'heal');
      if (f.t === 'swap') {
        const w = document.createElement('div');
        w.className = 'whiteout soft';
        document.body.appendChild(w);
        setTimeout(() => w.remove(), 700);
        Sound.se('encounter');
      }
      if (f.t === 'transform') {
        const w = document.createElement('div');
        w.className = 'whiteout';
        document.body.appendChild(w);
        setTimeout(() => w.remove(), 900);
        Sound.se('transform');
      }
    }
  }

  // ---- バトル画面 -------------------------------------------------
  // 選択肢 1 つ分の中身（構造式の問題なら構造式、結果表示では名前も添える）
  // 問題文に出てくる化合物の構造式（名前つきで並べる）
  const narrow = () => window.matchMedia && window.matchMedia('(max-width: 560px)').matches;
  const molsRow = (q, maxW = 300) => q.mols ? `<div class="q-mols">${q.mols.map(([label, smi]) =>
    `<figure>${narrow() ? Mol.autoTag(smi, '', 96, Math.min(maxW, 170)) : Mol.autoTag(smi, '', 120, maxW)}<figcaption>${esc(label)}</figcaption></figure>`).join('')}</div>` : '';
  // 問題を出すときは、いまの言語の形にする（正解の判定や記録には、元の問題を使う）
  const qShow = q => I18N.qv(q);
  function choiceInner(q, i, reveal) {
    const smi = q.cs && q.cs[i];
    // cm: 名前はそのまま見せて、構造式を添える
    if (!smi && q.cm && q.cm[i]) return `<span class="c-text">${esc(q.choices[i])}</span>${narrow() ? Mol.autoTag(q.cm[i], 'c-mol', 96, 200) : Mol.autoTag(q.cm[i], 'c-mol', 110, 260)}`;
    if (!smi) return esc(q.choices[i]);
    const note = q.cl && q.cl[i] ? `<span class="c-note">${esc(q.cl[i])}</span>` : '';
    return `${narrow() ? Mol.svgTag(smi, 140, 80) : Mol.svgTag(smi, 170, 100)}${note}${reveal ? `<span class="c-name">${esc(q.choices[i])}</span>` : ''}`;
  }

  function vBattle() {
    const B = UI.battle, E = ENEMIES[B.key];
    let body = '';
    if (B.state === 'talk') {
      // 「名前「台詞」」は話者と台詞に分け、（　）はト書きとして出す
      const rows = B.talk.map((l, i) => {
        const m = !l.startsWith('（') && l.match(/^([^「]+)「([\s\S]*)」$/);
        if (!m) return `<p class="t-narr">${esc(fill(tr(l)))}</p>`;
        return `<div class="t-line">${faceFor(m[1], B) ? `<canvas class="t-face" data-i="${i}" width="96" height="96"></canvas>` : ''}<div><div class="speaker">${esc(tr(m[1]))}</div><div class="t-text">${esc(fill(tr(m[2])))}</div></div></div>`;
      }).join('');
      body = win(`<div class="talk">${rows}</div><div class="center"><button class="btn big" data-act="bNext">${T('つぎへ')}</button></div>`, 'qwin talkwin');
    } else if (B.state === 'intro' || B.state === 'win' || B.state === 'lose') {
      const lines = B.state === 'lose' ? [solo8() ? T('{0}は力尽きた……', heroName()) : T('カーボは力尽きた……')] : B.lines;
      body = win(`${lines.map(l => `<p>${esc(l)}</p>`).join('')}<div class="center"><button class="btn big" data-act="bNext">${B.state === 'intro' ? (E.practice || E.last ? T('はじめる') : T('たたかう')) : T('つぎへ')}</button>
        ${B.state === 'intro' && B.random ? `<button class="btn" data-act="run">${T('にげる')}</button>` : ''}</div>`, 'msg');
    } else if (B.state === 'levelup') {
      const opts = team().map((id, k) => {
        const c = comp(id), lv = skillLv(id), max = lv >= SKILL_MAX;
        return `<button class="skill up" style="--ac:${c.color}" data-act="upgrade" data-arg="${id}" ${max ? 'disabled' : ''}>
          <span class="sk-name"><span class="sk-key">${k + 1}</span>${T('{0}「{1}」', tr(c.name), tr(c.skill.name))} Lv${lv}${max ? T('（最大）') : ` → Lv${lv + 1}`}</span>
          <span class="sk-desc">${T('いま: {0}', esc(tr(skillAt(id).desc)))}</span>
          ${max ? '' : `<span class="sk-desc accent">${T('強化後: {0}', esc(tr(skillAt(id, lv + 1).desc)))}</span>`}</button>`;
      }).join('');
      const allMax = team().every(id => skillLv(id) >= SKILL_MAX);
      body = win(`<h3>${T('レベルアップ！ 強化する技を 1 つ選ぶ')}</h3>
        <p class="small dim">Lv${S.lv}　${T('最大 HP {0}', S.maxHp)}${B.levels > 1 ? T('　（あと {0} 回選べる）', B.levels) : ''}</p>
        <div class="skills">${opts}</div>
        ${allMax ? `<div class="center"><button class="btn" data-act="upgrade" data-arg="">${T('技はすべて最大。つぎへ')}</button></div>` : ''}`, 'msg');
    } else {
      const q = qShow(B.q);
      // 分野の名前がそのまま正解になる問題があるので、分野は答えたあとに見せる
      const head = `<div class="q-head">${q.special ? '' : `<span class="chip dim">${esc(tr(Questions.DIFFS[q.diff].name))}</span>`}${B.state === 'q' && !q.special ? '' : `<span class="chip ${q.anyOk ? 'ok' : 'dim'}">${esc(q.topic)}</span>`}${q.cs ? `<span class="chip ok">${T('構造式で答える')}</span>` : ''}${S.notebook[q.id] ? `<span class="chip bad">${T('復習ノートの問題')}</span>` : ''}</div>`;
      const qbox = `${head}<p class="q-text">${esc(q.q)}</p>${q.smiles ? `<div class="q-mol">${Mol.svgTag(q.smiles, 220, 130, 'big')}</div>` : ''}${molsRow(q)}`;
      const grid = q.cs ? 'choices struct' : q.cm ? 'choices withmol' : 'choices';
      if (B.state === 'q') {
        const choices = B.order.map((i, k) => `<button class="choice" data-act="answer" data-arg="${i}" ${B.removed.has(i) ? 'disabled' : ''}><span class="c-key">${k + 1}</span>${choiceInner(q, i, false)}</button>`).join('');
        const skills = team().map(id => { const c = comp(id), L = skillAt(id), left = B.uses[id];
          return `<button class="skill" style="--ac:${c.color}" data-act="skill" data-arg="${id}" ${left > 0 ? '' : 'disabled'}>
            <span class="sk-name">${T('{0}「{1}」', tr(c.name), tr(c.skill.name))} Lv${skillLv(id)}${left > 0 ? (L.uses > 1 || left > 1 ? `<span class="sk-used">${T('あと {0} 回', left)}</span>` : '') : `<span class="sk-used">${T('使用済み')}</span>`}</span>
            <span class="sk-desc">${esc(tr(L.desc))}</span></button>`; }).join('') + (flat8() ? `<button class="skill" disabled><span class="sk-name">${T('（空席）')}</span><span class="sk-desc">${T('ここにいた仲間の技は、いまは使えない')}</span></button>` : '');
        const items = Object.keys(ITEMS).filter(id => S.items[id]).map(id => {
          const full = ITEMS[id].heal && S.hp >= S.maxHp;
          return `<button class="skill item" data-act="item" data-arg="${id}" ${full ? 'disabled' : ''}>
            <span class="sk-name">${tr(ITEMS[id].name)} ×${S.items[id]}${full ? `<span class="sk-used">${T('HP 満タン')}</span>` : ''}</span>
            <span class="sk-desc">${esc(tr(ITEMS[id].desc))}</span></button>`; }).join('');
        const flags = E.last ? '' : [B.power ? T('背面攻撃 準備中') : '', B.guard ? T('立体障害で守っている') : '', B.dr ? T('被ダメージ −{0}', B.dr) : '', B.stink ? T('悪臭で敵がひるんでいる（−{0}）', B.stink) : '', B.retry ? T('保護基で守っている（1 回答え直せる）') : '', B.drain ? T('連鎖：正解するたびに HP +{0}', B.drain) : '',
          E.barrier && B.phase < 1 ? T('鏡面の結界：R/S の特性が効かない') : '', B.shadowCfg ? T('{0}は ({1})：{2}', E.mirror ? T('影') : tr(B.name), B.shadowCfg, B.shadowCfg === 'S' ? T('こちらの与えるダメージ −25%') : T('続けて間違えるほど、攻撃が上がる')) : '',
          stageOf(B, E).atkRise ? T(E.riseText || '弁が全開：問題ごとに攻撃が強くなる') : '', stageOf(B, E).def ? T(E.defText) : '', flat8() ? (B.lent ? T('手が 3 本：R/S の特性が効かない') : T('手が 3 本：R/S の特性が効かない。1 度だけ、3 人の電子がダメージを半分にする')) : ''].filter(Boolean).map(t => `<span class="chip ok">${t}</span>`).join('');
        const timer = q.anyOk ? '' : `<div class="timer"><div class="bar time"><div id="qtime" style="width:${B.timeLeft / B.timeCap * 100}%"></div></div><span id="qtnum" class="small">${Math.ceil(B.timeLeft)}</span></div>`;
        body = win(`${qbox}${timer}`, 'qwin')
          + `<div class="${grid}">${choices}</div>`
          + (E.practice || E.noSkills || q.anyOk ? '' : `<div class="skills-head small dim">${T('仲間の技・どうぐ')}</div><div class="skills">${skills}${items}</div>`)
          + (flags && !q.anyOk ? `<div class="status">${flags}</div>` : '');
      } else {
        const r = B.result;
        // ボーカの問いは、選んだ答えだけを示す（正解も不正解もない）
        const right = q.anyOk ? r.choice : q.a;
        const choices = B.order.map(i => `<div class="choice shown ${i === right ? 'right' : i === r.choice ? 'wrong' : ''}"><span class="c-key">${i === right ? '○' : i === r.choice ? '×' : '　'}</span>${choiceInner(q, i, true)}</div>`).join('');
        body = win(qbox, 'qwin') + `<div class="${grid}">${choices}</div>`
          + win(`${q.anyOk ? '' : `<p class="${r.ok ? 'accent' : 'bad-text'}"><b>${r.ok ? T('正解！') : r.choice < 0 ? T('時間切れ') : T('不正解')}</b></p><p class="explain">${esc(q.explain)}</p>`}
              <div class="dlog" id="dtext" data-full="${esc(r.lines.join('\n'))}"></div>
              <div class="center"><button class="btn big" data-act="bNext">${T('つぎへ')}</button></div>`, 'msg');
      }
    }
    return `<div class="battle">
      <div class="enemy-box win">
        <canvas id="ecv" width="128" height="128"></canvas>
        <div class="enemy-info"><h3>${esc(tr(B.name))}</h3>${E.last ? `<div class="small">${T('ここにいられる時間')}</div>` : ''}${hpBar(B.hp, B.maxHp, E.last ? 'yield' : 'enemy')}<div class="small dim">${E.last ? T('何をしても、時間は止まりません。正解すると、少しだけ長く話せます') : E.practice ? T('残り {0} 問', B.queue ? B.queue.length + (B.state === 'q' ? 1 : 0) : 0) : E.duo ? T('仮面のひび {0}%', Math.round((1 - B.hp / B.maxHp) * 100)) : E.missText ? T('攻撃はしてこない') : T('攻撃力 {0}', Math.max(1, B.atk - B.stink))}</div></div>
        <div class="b-mute">${muteBtn()}</div>
      </div>
      ${body}
      <div class="hero-bar win small">${E.duo ? `${tr(E.ally.name)}　HP ${B.allyHp}/${B.allyMax} ${hpBar(B.allyHp, B.allyMax, 'hp')}` : `${heroName()} Lv${S.lv}　HP ${Math.max(0, S.hp)}/${S.maxHp} ${hpBar(S.hp, S.maxHp, 'hp')}${S.cfg === 'R' && B.streak && !apart8() ? `<span class="chip ok">${T('{0} 連続正解', B.streak)}</span>` : ''}`}</div>
    </div>`;
  }

  // バトルのセリフの画面の顔
  function drawTalkFaces() {
    const B = UI.battle;
    if (!B || B.state !== 'talk') return;
    document.querySelectorAll('.t-face').forEach(cv => {
      const m = B.talk[+cv.dataset.i].match(/^([^「]+)「/), face = m && faceFor(m[1], B);
      if (face) drawFace(cv, face);
    });
  }
  function drawEnemy() {
    const c = document.getElementById('ecv');
    if (!c || !UI.battle) return;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, c.width, c.height);
    const duo = UI.battle.sprite === 'mesoDuo', s = duo ? 80 : /^buchi6/.test(UI.battle.sprite) ? 78 : 112;   // ブチリチは、頭と煙が上にはみ出す
    Sprites.drawChar(g, UI.battle.sprite, (c.width - s) / 2, c.height - s, s, { colors: S.party.map(id => comp(id).color) });
  }

  // ---- 復習ノート --------------------------------------------------
  function vNote() {
    const ids = Object.keys(S.notebook);
    const qs = ids.map(id => Questions.LIST.find(q => q.id === id)).filter(Boolean).map(qShow);
    const topics = Object.entries(S.topics).sort((a, b) => (a[1].c / a[1].t) - (b[1].c / b[1].t));
    const trows = topics.map(([t, v]) => { const r = Math.round(v.c / v.t * 100);
      return `<tr><td>${esc(tr(t))}</td><td class="num">${v.c}/${v.t}</td><td class="rate"><div class="bar ${r >= 70 ? 'hp' : r >= 40 ? 'yield' : 'enemy'}"><div style="width:${r}%"></div></div></td><td class="num">${r}%</td></tr>`; }).join('');
    const cards = qs.map(q => `<details class="note-q">
        <summary><span class="chip dim">${esc(q.topic)}</span><span class="chip dim">${esc(tr(Questions.DIFFS[q.diff].name))}</span> ${esc(q.q)} <span class="small bad-text">×${S.notebook[q.id]}</span></summary>
        ${q.smiles ? `<div class="q-mol">${Mol.svgTag(q.smiles, 200, 120)}</div>` : ''}${molsRow(q, 240)}
        <p>${T('正解: {0}', `<b class="accent">${esc(q.choices[q.a])}</b>`)}</p>
        ${(q.cs && q.cs[q.a]) || (q.cm && q.cm[q.a]) ? `<div class="q-mol">${Mol.svgTag((q.cs && q.cs[q.a]) || q.cm[q.a], 180, 100)}</div>` : ''}
        <p class="explain">${esc(q.explain)}</p>
      </details>`).join('');
    return `<h2 class="screen-title">${T('復習ノート')}</h2>
      ${win(`<h3>${T('分野ごとの正答率')}</h3>${topics.length ? `<table class="results"><tbody>${trows}</tbody></table>` : `<p class="dim">${T('まだ問題に答えていない。')}</p>`}`)}
      ${win(`<h3>${T('間違えた問題（{0} 問）', qs.length)}</h3>
        <p class="small dim">${T('バトルや練習で正解すると、ノートから消える。タップで解説を開く。')}</p>
        ${qs.length ? cards : `<p class="dim">${T('いまは間違えた問題がない。')}</p>`}
        <div class="center">${qs.length ? `<button class="btn big" data-act="practice">${T('分子模型くんと練習する（{0} 問）', Math.min(10, qs.length))}</button>` : ''}
        <button class="btn" data-act="closeNote">${T('もどる')}</button></div>`)}`;
  }

  // ---- 最後の一枚絵：棚に並んだ 2 本の瓶。文字はアルファベットと数字だけ ----
  function vEnding() {
    const label = UI.pic ? T(PIC_LABEL[UI.pic]) : `(${S.cfg})-carbo / (${opp(S.cfg)})-obrac`;
    return `<div class="ending" data-act="endingNext"><canvas id="endcv" width="960" height="600" role="img" aria-label="${esc(label)}"></canvas><div class="end-next">▶</div></div>`;
  }
  const PIC_LABEL = { c6_shards: '朝日の中に、白いかけらが舞っている', c6_poly: '樽の中の、透明なかたまり',
    c7_ikada: '夜の海に浮かぶいかだは、眠っている人の形をしている', c7_yubi: '向かいあったふたりの手。指の先だけが、ふれている', c7_yuka: '月明かりの床。封筒は、もうない',
    c8_asa: '朝日の谷。平らなカーボの左からボーカが手のひらを合わせ、右から仲間が電子を 2 つのせた手をのばしている', c8_tegami: '月明かりの窓辺の便箋。最後の行に「だから、帰ります。」',
    c10_sora: '空ぜんたいが青い炎。桟橋に集まった人たちの影が、くっきりと長くのびている。海の上に立っていた人は、もういない', c10_hi: 'にぎりあった手のあいだに、小さな灯。小さくなったフロギストンが、のぞきこんでいる。足もとに、はじめて影がある', c10_te: '夜の窓辺で、カーボとボーカが手のひらを合わせている。そのあいだから、灯の色がもれている',
    c9_tamaru: '閉まった鉄の戸の下で、手をつないだ灰色の二人組が何十組も、だまって上を見ている。手前で、カーボの灯が消えかけている', c9_iki: '夜の窓辺。カーボが目をとじて息を吸う。その風の中を、手をつないだ小さな二人組が、いくつも通りすぎていく' };
  // 第 6 章のシーン 9 の一枚絵（文字は入れない）
  function drawPic(g, W, H, id) {
    const rnd = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    if (id.startsWith('c7_')) return drawPic7(g, W, H, id, rnd);
    if (id.startsWith('c8_')) return drawPic8(g, W, H, id, rnd);
    if (id.startsWith('c9_')) return drawPic9(g, W, H, id, rnd);
    if (id.startsWith('c10_')) return drawPic10(g, W, H, id, rnd);
    if (id === 'c6_shards') {
      // 朝焼けの空、昇る日、風車の羽根の影、屋上の板。白いかけらが光の中に舞う。人の形は、もうない
      const sky = g.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#f6b26b'); sky.addColorStop(0.55, '#fbe0a8'); sky.addColorStop(1, '#fff3d6');
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      const sun = g.createRadialGradient(W * 0.78, H * 0.62, 4, W * 0.78, H * 0.62, H * 0.55);
      sun.addColorStop(0, 'rgba(255, 255, 240, 1)'); sun.addColorStop(0.12, 'rgba(255, 244, 200, .9)'); sun.addColorStop(1, 'rgba(255, 220, 150, 0)');
      g.fillStyle = sun; g.fillRect(0, 0, W, H);
      g.save(); g.translate(W * 0.2, H * 0.42); g.rotate(0.35); g.fillStyle = 'rgba(90, 60, 40, .55)';
      for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillRect(-6, 0, 12, H * 0.5); g.fillRect(6, H * 0.12, 22, H * 0.36); }
      g.restore();
      g.fillStyle = 'rgba(70, 45, 30, .7)'; g.beginPath(); g.arc(W * 0.2, H * 0.42, 9, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#8a5f33'; g.fillRect(0, H * 0.8, W, H * 0.2);
      for (let i = 0; i < 4; i++) g.fillStyle = '#6b4423', g.fillRect(0, H * 0.8 + i * 15 + 6, W, 2);
      g.fillStyle = '#5e3d1f'; g.fillRect(0, H * 0.8, W, 3);
      for (let i = 0; i < 70; i++) {
        const x = W * (0.25 + 0.7 * rnd(i)), y = H * (0.08 + 0.75 * rnd(i, 1)), r = 2 + 4 * rnd(i, 2), a = rnd(i, 3) * Math.PI;
        g.save(); g.translate(x, y); g.rotate(a);
        g.fillStyle = `rgba(255, 255, 255, ${0.55 + 0.45 * rnd(i, 4)})`; g.strokeStyle = 'rgba(190, 196, 210, .8)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(-r, r * 0.6); g.lineTo(0, -r); g.lineTo(r * 0.8, r * 0.4); g.closePath(); g.fill(); g.stroke();
        if (rnd(i, 5) < 0.2) { g.fillStyle = 'rgba(255, 250, 220, .9)'; g.fillRect(-0.5, -r * 1.8, 1, r * 3.6); g.fillRect(-r * 1.8, -0.5, r * 3.6, 1); }
        g.restore();
      }
      return;
    }
    // 屋根裏の窓からの光。樽の中の透明なかたまり。その奥に、つながった鎖の影
    g.fillStyle = '#2a1e14'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255, 236, 190, .22)';
    g.beginPath(); g.moveTo(W * 0.12, 0); g.lineTo(W * 0.32, 0); g.lineTo(W * 0.68, H); g.lineTo(W * 0.36, H); g.closePath(); g.fill();
    g.fillStyle = '#fbe6b8'; g.fillRect(W * 0.12, 8, W * 0.2, 34);
    g.fillStyle = '#5e3d1f'; g.fillRect(W * 0.12, 24, W * 0.2, 3); g.fillRect(W * 0.215, 8, 3, 34);
    // 樽（ふくらんだ胴・たが）。ふたは、そばに立てかけてある
    const cx = W * 0.5, top = H * 0.36, rw = W * 0.17, rh = rw * 0.34, bot = H * 0.98;
    g.fillStyle = '#6b4423';
    g.beginPath(); g.moveTo(cx - rw, top); g.quadraticCurveTo(cx - rw * 1.18, (top + bot) / 2, cx - rw * 0.95, bot);
    g.lineTo(cx + rw * 0.95, bot); g.quadraticCurveTo(cx + rw * 1.18, (top + bot) / 2, cx + rw, top); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(40, 24, 10, .6)'; g.lineWidth = 1;
    for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(cx + k * rw / 3.5, top); g.quadraticCurveTo(cx + k * rw / 3.0, (top + bot) / 2, cx + k * rw / 3.6, bot); g.stroke(); }
    g.strokeStyle = '#3a2a1a'; g.lineWidth = 4;
    for (const t of [0.22, 0.75]) { const y = top + (bot - top) * t; g.beginPath(); g.ellipse(cx, y, rw * 1.12, rh * 0.8, 0, 0, Math.PI); g.stroke(); }
    g.fillStyle = '#8a5f33'; g.save(); g.translate(cx + rw * 1.6, H * 0.62); g.rotate(-0.25); g.beginPath(); g.ellipse(0, 0, rw * 0.42, rw * 0.95, 0, 0, Math.PI * 2); g.fill(); g.restore();
    // 口：上からのぞくと、透明で硬いかたまり。光が当たって、奥に鎖のような影が見える気がする
    g.fillStyle = '#4a2f18'; g.beginPath(); g.ellipse(cx, top, rw + 3, rh + 3, 0, 0, Math.PI * 2); g.fill();
    const glass = g.createRadialGradient(cx - rw * 0.3, top - rh * 0.3, 2, cx, top, rw);
    glass.addColorStop(0, 'rgba(255, 255, 255, .95)'); glass.addColorStop(0.35, 'rgba(214, 236, 250, .85)'); glass.addColorStop(1, 'rgba(150, 180, 205, .9)');
    g.fillStyle = glass; g.beginPath(); g.ellipse(cx, top, rw, rh, 0, 0, Math.PI * 2); g.fill();
    g.save(); g.beginPath(); g.ellipse(cx, top, rw - 2, rh - 2, 0, 0, Math.PI * 2); g.clip();
    g.strokeStyle = 'rgba(110, 140, 170, .35)'; g.lineWidth = 1;
    for (let k = -8; k <= 8; k++) { const x = cx + k * 7, y = top + Math.sin(k * 0.9) * rh * 0.45; g.beginPath(); g.ellipse(x, y, 4.2, 2.2, k % 2 ? 0.6 : -0.6, 0, Math.PI * 2); g.stroke(); }
    g.restore();
    g.strokeStyle = 'rgba(255, 255, 255, .8)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, top, rw, rh, 0, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
  }
  // 第 7 章の一枚絵 3 枚
  function drawPic7(g, W, H, id, rnd) {
    const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    const ball = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
    if (id === 'c7_ikada') {
      // 上から見た夜の海。眠っている人が、そのままいかだになっている。胸のカチオン（第二級）へ、隣の肩から腕（メチル基）が 1 歩移り、
      // 肩に第三級カチオンが残る（1,2-メチル移動。最短の渡り方の 2 手目）。移った腕の先が、突堤に届いて橋になった。
      // 動く前の腕は破線で残し、炭素の骨格と原子の名前を重ねる。遊んだ人の渡り方によらず、同じ絵
      g.fillStyle = '#050a16'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(120, 160, 210, ${0.05 + 0.12 * rnd(i, 2)})`; g.fillRect(W * rnd(i), H * rnd(i, 1), 14 + 30 * rnd(i, 3), 1.2); }
      const glow = g.createRadialGradient(W * 0.45, H * 0.45, 10, W * 0.45, H * 0.45, W * 0.55);
      glow.addColorStop(0, 'rgba(130, 170, 220, .30)'); glow.addColorStop(1, 'rgba(130, 170, 220, 0)');
      g.fillStyle = glow; g.fillRect(0, 0, W, H);
      const k = Math.min(W / 480, H / 300), path = (d, col) => { g.fillStyle = col; g.fill(new Path2D(d)); };
      const oval = (x, y, rx, ry, col, a = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); g.fill(); };
      const grad = (x0, x1, ...cs) => { const c = g.createLinearGradient(x0, 0, x1, 0); cs.forEach((v, i) => c.addColorStop(i / (cs.length - 1), v)); return c; };
      const shine = (x, y, r, ...cs) => { const c = g.createRadialGradient(x, y, 1, x, y, r); cs.forEach(([t, v]) => c.addColorStop(t, v)); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); };
      g.save(); g.translate(W / 2 - 240 * k, H / 2 - 150 * k); g.scale(k, k); g.translate(10, -34);
      const OUT = '#0e121c', TORSO = 'M120 114 Q132 105 154 112 L216 112 Q230 114 231 150 Q230 186 216 188 L154 188 Q132 195 120 186 Q110 150 120 114 Z';
      const LEGS = [[[214, 131], [280, 116], [352, 112]], [[214, 169], [280, 175], [352, 176]]], ARM = [[190, 169], [235, 213], [284, 261]], REST = [[136, 121], [166, 93], [186, 119]];
      // 突堤（右下）と灯。そばに、振り返ったカーボ
      path('M306 252 L480 238 L480 322 L306 316 Z', '#53677c'); path('M306 252 L480 238 L480 247 L306 261 Z', '#7f97ad'); for (const x of [344, 384, 424, 464]) { g.fillStyle = 'rgba(14, 20, 32, .5)'; g.fillRect(x, 262 - (x - 306) * .08, 1.4, 58); }
      shine(424, 272, 44, [0, 'rgba(255, 224, 150, .95)'], [1, 'rgba(255, 224, 150, 0)']); path('M419 264 L429 264 L431 281 L417 281 Z', '#fff0c0'); line([[417, 263], [431, 263]], 2.5, '#2a3140'); line([[416, 282], [432, 282]], 2.5, '#2a3140');
      oval(372, 299, 13, 4, 'rgba(5, 10, 24, .45)');
      for (const [dx, dy, col] of [[-12, -5, '#e2574c'], [12, -5, '#4aa3e0'], [-9, 9, '#58c7b0'], [9, 9, '#a879d8']]) { line([[372, 285], [372 + dx, 285 + dy]], 2.5, '#2a3140'); ball(372 + dx, 285 + dy, 3.4, col); }
      ball(372, 285, 10.5, '#e8eef6'); ball(372, 285, 9.3, '#20242e'); line([[366.5, 284], [366.5, 286.5]], 2.2, '#fff'); line([[371.5, 284], [371.5, 286.5]], 2.2, '#fff');
      // 水に落ちる影
      g.save(); g.translate(4, 8); g.globalAlpha = 0.5; path(TORSO, '#000'); for (const l of LEGS) line(l, 30, '#000'); line(ARM, 26, '#000'); oval(84, 150, 30, 32, '#000'); g.restore();
      // 板の継ぎ目（手足が、いかだの板になっている）
      const seams = (pts, n, w) => { for (let i = 1; i <= n; i++) { const t = 2 * i / (n + 1), j = t < 1 ? 0 : 1, [p, q] = [pts[j], pts[j + 1]], f = t - j, x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f, L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / L * w, ny = (q[0] - p[0]) / L * w; line([[x - nx, y - ny], [x + nx, y + ny]], 1.5, 'rgba(20, 14, 8, .5)'); } };
      // 脚 2 本
      for (const l of LEGS) {
        const [x, y] = l[2];
        oval(x + 14, y, 13, 11, OUT); oval(x + 14, y, 11, 9, '#4a3524');                                   // 靴
        line(l, 28, OUT); line(l, 25, grad(214, 352, '#36405a', '#4a4650', '#6d5334')); seams(l, 4, 11);
      }
      // 移ってきた腕。袖の色のまま、手が突堤に届いている
      line(ARM, 26, OUT); line(ARM, 23, grad(180, 284, '#5b6b86', '#7488ad', '#7488ad')); seams(ARM, 5, 10);
      g.save(); g.translate(292, 269); g.rotate(0.55); line([[-3, -9], [-3, 9]], 5, '#9cb2d6');
      for (const [dy, len] of [[-7, 20], [-2.4, 24], [2.4, 24], [7, 19]]) line([[7, dy], [7 + len, dy * 1.5]], 5, '#d3a67c');
      line([[4, -7], [13, -17]], 5.5, '#d3a67c'); oval(9, 0, 11, 10.5, '#d3a67c'); g.restore();
      // 胴
      path(TORSO, '#5b6b86'); g.strokeStyle = OUT; g.lineWidth = 1.6; g.stroke(new Path2D(TORSO));
      // 動く前の腕の跡（肩から）
      g.save(); g.translate(150, 184); g.rotate(1.27); g.strokeStyle = '#7cc4ff'; g.lineWidth = 2; g.setLineDash([5, 5]); g.fillStyle = 'rgba(58, 160, 255, .14)';
      const old = new Path2D('M8 -13 L62 -13 A13 13 0 0 1 62 13 L8 13'); g.fill(old); g.stroke(old); g.restore();
      // おなかに置いた腕（画面の上）
      oval(190, 129, 8, 9, '#d3a67c', 0.2); line(REST, 24, OUT); line(REST, 21, '#7488ad');
      // 頭と、青いマフラー
      line([[102, 150], [110, 150]], 20, '#c39a72');
      oval(76, 150, 28, 30, '#4d3522'); oval(85, 150, 21, 23, '#d3a67c');
      path('M70 122 Q88 128 81 140 Q84 148 78 153 Q83 163 76 170 Q74 176 70 178 Q50 170 50 150 Q50 130 70 122 Z', '#5a3f29');
      g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.8; g.stroke(new Path2D('M88 137 Q91.5 141 88 145 M88 155 Q91.5 159 88 163 M99 146.5 Q100.5 150 99 153.5'));
      line([[115, 134], [119, 150], [115, 166]], 15, '#2f7fe0'); line([[115, 164], [100, 188], [104, 212]], 12, '#2f7fe0'); line([[101, 214], [107, 211]], 12, '#9cc8ff');
      g.strokeStyle = 'rgba(16, 50, 110, .5)'; g.lineWidth = 1.5; g.stroke(new Path2D('M113 134 Q116 150 112 166'));
      // 炭素の骨格。肩の C⁺ は、頭・残った腕・胸の 3 つとつながる第三級
      const P = { head: [64, 150], sh: [142, 150], arm: [166, 95], chest: [175, 150], belly: [201, 150], hip: [226, 150], k1: [284, 116], f1: [346, 112], k2: [284, 175], f2: [346, 176], br: [274, 251], old: [167, 233] };
      shine(...P.sh, 28, [0, 'rgba(215, 242, 255, 1)'], [0.35, 'rgba(58, 160, 255, .75)'], [1, 'rgba(58, 160, 255, 0)']);
      const bond = (a, b, w, col) => { line([P[a], P[b]], w + 2, 'rgba(6, 12, 28, .4)'); line([P[a], P[b]], w, col); };
      for (const [a, b] of [['chest', 'belly'], ['belly', 'hip'], ['hip', 'k1'], ['k1', 'f1'], ['hip', 'k2'], ['k2', 'f2'], ['chest', 'br']]) bond(a, b, 1.7, 'rgba(255, 255, 255, .6)');
      for (const b of ['head', 'arm', 'chest']) bond('sh', b, 3, '#8cd7ff');
      g.save(); g.setLineDash([5, 6]); line([P.sh, P.old], 2.2, '#bfe4ff'); g.restore();
      // 原子の名前。水素の数は、4 から結合の数（カチオンはさらに 1）を引いたもの。全体で C₁₁H₂₃⁺
      const text = (t, x, y, size, col) => { g.font = `bold ${size}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 3.2; g.strokeStyle = 'rgba(6, 12, 28, .9)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
      for (const [q, t] of [['head', 'CH₃'], ['arm', 'CH₃'], ['belly', 'CH₂'], ['hip', 'CH'], ['k1', 'CH₂'], ['f1', 'CH₃'], ['k2', 'CH₂'], ['f2', 'CH₃'], ['br', 'CH₃']]) text(t, ...P[q], ['belly', 'hip'].includes(q) ? 9.5 : 11.5, '#fff');
      text('CH₃', ...P.old, 11.5, '#cfe9ff');
      // もとのカチオン（いまは CH）と、いまのカチオン
      ball(...P.chest, 8.6, 'rgba(30, 60, 120, .85)'); g.save(); g.setLineDash([3, 3]); g.strokeStyle = '#bee1ff'; g.lineWidth = 1.4; g.beginPath(); g.arc(...P.chest, 8.6, 0, Math.PI * 2); g.stroke(); g.restore(); text('CH', P.chest[0], P.chest[1] + .5, 9.5, '#dcefff');
      ball(...P.sh, 12, '#fff'); ball(...P.sh, 10.3, '#1a5fdc'); text('C⁺', P.sh[0] + .6, P.sh[1] + .5, 13.5, '#fff');
      // 腕の移った向き
      g.strokeStyle = '#7cc4ff'; g.lineWidth = 4; g.lineCap = 'round'; g.stroke(new Path2D('M190 251 C204 264 222 264 233 251')); path('M245 239 L240 257 L227 246 Z', '#7cc4ff');
      g.restore();
      return;
    }
    if (id === 'c7_yubi') {
      const sky = g.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#b9d6ea'); sky.addColorStop(0.5, '#fbe7c8'); sky.addColorStop(0.62, '#f6cf9a');
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      g.fillStyle = '#7fb0cc'; g.fillRect(0, H * 0.6, W, H * 0.2); g.fillStyle = 'rgba(255, 255, 255, .7)';
      for (let i = 0; i < 16; i++) g.fillRect(W * rnd(i), H * (0.62 + 0.16 * rnd(i, 1)), 18 + 30 * rnd(i, 2), 1.4);
      g.fillStyle = '#ead9b0'; g.fillRect(0, H * 0.8, W, H * 0.2);
      // 左の緑の袖がクロロ、右の青灰色の袖がサード（手首に、ちぎれた青いマフラーの端がかかっている）。人さし指の先だけがふれる
      const hand = (k, sleeve, skin, dark) => {
        const X = v => W / 2 + k * v, y = H * 0.46;
        line([[X(-W * 0.52), y + 34], [X(-118), y + 12]], 58, sleeve); line([[X(-126), y - 14], [X(-120), y + 38]], 10, dark);
        line([[X(-104), y + 9], [X(-72), y + 5]], 34, skin);
        line([[X(-66), y - 4], [X(-34), y - 5], [X(-5), y]], 10, skin);                                            // 人さし指
        line([[X(-66), y + 8], [X(-40), y + 13], [X(-26), y + 24]], 10, skin); line([[X(-70), y + 17], [X(-50), y + 26], [X(-42), y + 36]], 9, skin);
        line([[X(-84), y - 8], [X(-62), y - 24], [X(-48), y - 26]], 9, skin);                                      // 親指
      };
      hand(1, '#8bc34a', '#f1c27d', '#5f8f2c'); hand(-1, '#5b6b86', '#e6bd93', '#46536b');
      line([[W / 2 + 150, H * 0.46 - 22], [W / 2 + 146, H * 0.46 + 66], [W / 2 + 158, H * 0.46 + 84]], 12, '#2f7fe0');
      const t = g.createRadialGradient(W / 2, H * 0.46, 1, W / 2, H * 0.46, 26); t.addColorStop(0, 'rgba(255, 255, 255, .85)'); t.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = t; g.fillRect(W / 2 - 26, H * 0.46 - 26, 52, 52);
      return;
    }
    // 月明かりの床。ベッドのそば。いつも封筒が落ちていたところに、何もない
    g.fillStyle = '#10162a'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#1a2138' : '#1d253e'; g.fillRect(0, i * H / 9, W, H / 9); g.fillStyle = '#0c1122'; g.fillRect(0, i * H / 9, W, 1.5); g.fillRect(W * (0.15 + 0.7 * rnd(i)), i * H / 9, 1.5, H / 9); }
    g.fillStyle = 'rgba(178, 204, 245, .34)';
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = W * (0.42 + a * 0.2 - b * 0.07), y = H * (0.2 + b * 0.33); g.beginPath(); g.moveTo(x, y); g.lineTo(x + W * 0.18, y); g.lineTo(x + W * 0.115, y + H * 0.3); g.lineTo(x - W * 0.065, y + H * 0.3); g.closePath(); g.fill(); }
    g.fillStyle = '#5b3d24'; g.fillRect(0, 0, W * 0.27, H); g.fillStyle = '#dfe6f2'; g.fillRect(0, 0, W * 0.24, H); g.fillStyle = '#3c5fa3'; g.fillRect(0, H * 0.32, W * 0.255, H * 0.68);   // ベッドの端
    g.fillStyle = 'rgba(6, 10, 26, .45)'; g.fillRect(0, 0, W * 0.27, H); g.fillStyle = 'rgba(0, 0, 0, .35)'; g.fillRect(W * 0.27, 0, 14, H);
  }
  // 第 8 章の一枚絵 2 枚（輪郭線のある、平らな塗りの絵）
  function drawPic8(g, W, H, id, rnd) {
    const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    const OUT = '#1b1f2e', ball = (x, y, r, col, rim = OUT, w = 3) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); if (w) { g.strokeStyle = rim; g.lineWidth = w; g.stroke(); } };
    const glow = (x, y, r, c0) => { const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, c0); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
    const arm = (pts, w, col) => { line(pts, w + 5, OUT); line(pts, w, col); };
    const k = Math.min(W / 480, H / 300);
    if (id === 'c8_asa') {
      // 朝日の谷。カーボは横から見た形：3 本の手が 1 枚の面（薄い円）に並び、左右の面が 2 つともあいている。
      // 左の面にはボーカの手のひら、右の面へは〈脱離〉が 2 つの電子をのせた手をのばす
      const sky = g.createLinearGradient(0, 0, 0, H * 0.72); sky.addColorStop(0, '#8fb8dc'); sky.addColorStop(0.55, '#fbd9a6'); sky.addColorStop(1, '#fff0cf');
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      g.save(); g.translate(W / 2 - 240 * k, H / 2 - 150 * k); g.scale(k, k);
      const X0 = -(W / k - 480) / 2 - 4, X1 = 480 - X0;
      glow(240, 128, 190, 'rgba(255, 246, 205, 1)'); ball(240, 128, 30, '#fff6d2', '', 0);
      poly([[X0, 84], [60, 74], [118, 118], [176, 150], [240, 168], [X0, 230]], '#7d7790'); poly([[X1, 78], [424, 70], [360, 116], [306, 148], [240, 168], [X1, 230]], '#6f6a85');
      poly([[X0, 146], [84, 142], [170, 176], [240, 188], [310, 176], [396, 140], [X1, 146], [X1, 306], [X0, 306]], '#8fb57a'); poly([[X0, 222], [120, 206], [240, 214], [360, 206], [X1, 222], [X1, 306], [X0, 306]], '#6b9a5e');
      for (let i = 0; i < 26; i++) { const x = X0 + (X1 - X0) * rnd(i), y = 224 + 64 * rnd(i, 1); line([[x, y], [x + 2, y - 7]], 1.6, i % 2 ? '#557f4a' : '#8fc07f'); }
      // 並んで浮かぶ、黄色い灯と白い灯
      glow(216, 46, 26, 'rgba(255, 205, 70, .95)'); ball(216, 46, 6, '#fff3c4', '#e0a51c', 2); glow(250, 40, 26, 'rgba(255, 255, 255, .95)'); ball(250, 40, 6, '#ffffff', '#9aa6bd', 2);
      for (const [x, w] of [[74, 62], [240, 52], [406, 62]]) { g.fillStyle = 'rgba(20, 40, 24, .28)'; g.beginPath(); g.ellipse(x, 262, w, 9, 0, 0, Math.PI * 2); g.fill(); }
      const face = (x, y, r, col, rim, eye, dx) => { ball(x, y, r, col, OUT, 9); ball(x, y, r, col, rim, 4); for (const e of [-1, 1]) { g.fillStyle = eye; g.beginPath(); g.ellipse(x + dx + e * r * 0.2, y - r * 0.08, r * 0.075, r * 0.17, 0, 0, Math.PI * 2); g.fill(); } g.strokeStyle = eye; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.arc(x + dx, y + r * 0.2, r * 0.17, 0.25, Math.PI - 0.25); g.stroke(); };
      const cols = mates().map(m => comp(m).color);
      // ボーカ（左）：手のひらを、カーボの左の面に合わせる
      for (const [a, b, i] of [[46, 142, 0], [36, 238, 1], [98, 246, 2]]) { arm([[74, 196], [a, b]], 5, '#e8e2f4'); ball(a, b, 10, cols[i] || '#888'); }
      arm([[92, 190], [140, 182], [186, 180]], 9, '#c9a8ff');
      face(74, 196, 36, '#241a36', '#c9a8ff', '#fff', 9);
      // 〈脱離〉（右）：色と文字と大きさは、その人のもの
      const lv = comp(leaveId()), R = { I: 47, S: 41, N: 36, O: 36 }[lv.atom] || 38, lx = 408, ly = 196;
      arm([[lx - R + 6, 194], [342, 188], [306, 184]], 9, lv.color);
      if (lv.id === 'buto') for (const [a, b] of [[448, 158], [456, 200], [444, 238]]) { arm([[lx, ly], [a, b]], 5, '#e8e8ee'); ball(a, b, 12, '#3a4052'); }
      if (lv.id === 'azy') for (const [a, b] of [[438, 156], [462, 122]]) { arm([[lx, ly], [a, b]], 5, '#dfeaff'); ball(a, b, 14, '#2c4c78'); }
      if (lv.id === 'thio') { arm([[lx, ly], [450, 154]], 5, '#efe6c8'); ball(450, 154, 13, '#3a4052'); }
      if (lv.id === 'oxy') { arm([[lx, ly], [444, 162]], 5, '#ffe2de'); ball(444, 162, 9, '#f4f4f4'); }
      face(lx, ly, R, '#141826', lv.color, lv.color, -9);
      g.fillStyle = lv.color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${lv.group.length > 3 ? 13 : 16}px Arial, sans-serif`; g.fillText(lv.group, lx, ly + R * 0.62);
      // カーボ：3 本の手の面を、薄い円で示す
      g.save(); g.fillStyle = 'rgba(190, 226, 255, .42)'; g.strokeStyle = 'rgba(70, 120, 180, .7)'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.ellipse(240, 184, 21, 76, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
      for (const [a, b, i] of [[248, 246, 2], [240, 112, 0]]) { arm([[240, 184], [a, b]], 6, '#fff'); ball(a, b, 11, cols[i] || '#888'); }
      ball(240, 184, 29, '#2b2f3a', OUT, 9); ball(240, 184, 29, '#2b2f3a', '#fff', 4);
      g.fillStyle = '#fff'; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(247 + e * 6, 181, 2.4, 5, 0, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.beginPath(); g.arc(247, 190, 5, 0.25, Math.PI - 0.25); g.stroke();
      arm([[232, 196], [226, 240]], 6, '#fff'); ball(226, 242, 12, cols[1] || '#888');
      // 合わせた手のひら（左）と、2 つの電子をのせた手（右）
      const palm = (x, y, s, col) => { for (const [a, b] of [[-9, -17], [-3, -20], [3, -19], [9, -14]]) line([[x + a * 0.35 * s, y], [x + a * 0.55 * s, y + b]], 8.5, OUT); for (const [a, b] of [[-9, -17], [-3, -20], [3, -19], [9, -14]]) line([[x + a * 0.35 * s, y], [x + a * 0.55 * s, y + b]], 5, col); ball(x, y + 3, 9, col, OUT, 2.4); };
      palm(194, 182, 1, '#c9a8ff');
      ball(303, 188, 10, lv.color, OUT, 2.4); for (const d of [-7, 7]) line([[303 + d * 0.4, 190], [294 + d * 1.5, 184]], 4.5, lv.color);
      glow(296, 168, 24, 'rgba(255, 255, 255, .95)'); for (const d of [-7, 7]) ball(296 + d, 168, 4.6, '#2f7fe0', '#fff', 2);
      g.restore();
      return;
    }
    // 窓辺の便箋。月明かり
    g.fillStyle = '#182038'; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2 - 240 * k, H / 2 - 150 * k); g.scale(k, k);
    const X0 = -(W / k - 480) / 2 - 4, wd = 480 - 2 * X0;
    g.fillStyle = '#0d1530'; g.fillRect(150, -10, 180, 112); for (let i = 0; i < 20; i++) { g.fillStyle = `rgba(255, 255, 255, ${0.4 + 0.6 * rnd(i, 2)})`; g.fillRect(156 + 168 * rnd(i), 92 * rnd(i, 1), 1.6, 1.6); }
    glow(292, 30, 52, 'rgba(225, 235, 255, .8)'); ball(292, 30, 15, '#f5f1dc', '', 0);
    line([[150, -10], [150, 102], [330, 102], [330, -10]], 9, '#5b4634'); line([[240, -10], [240, 102]], 5, '#5b4634');
    g.fillStyle = '#6a4a30'; g.fillRect(X0, 112, wd, 200); g.fillStyle = '#80593a'; g.fillRect(X0, 112, wd, 6); for (let i = 1; i < 5; i++) { g.fillStyle = 'rgba(30, 18, 10, .35)'; g.fillRect(X0, 112 + i * 42, wd, 2); }
    poly([[168, 112], [318, 112], [404, 306], [70, 306]], 'rgba(190, 212, 250, .28)');
    // 便箋（少しかたむけて）
    g.translate(236, 206); g.rotate(-0.045);
    g.fillStyle = 'rgba(10, 8, 16, .4)'; g.fillRect(-143, -80, 294, 172); g.fillStyle = '#fbf8ef'; g.strokeStyle = OUT; g.lineWidth = 2; g.fillRect(-148, -86, 294, 172); g.strokeRect(-148, -86, 294, 172);
    const L = ['寒くありませんでした。', 'どこも、痛くありませんでした。', 'ひとりで、ちゃんと立っていられました。', 'だから、帰ります。'];
    L.forEach((t, i) => {
      const y = -56 + i * 34 + (i === 3 ? 6 : 0); g.fillStyle = '#c9d3e6'; g.fillRect(-134, y + 12, 266, 1);
      g.fillStyle = i === 3 ? '#1a2f6e' : '#3a3f52'; g.textAlign = i === 3 ? 'right' : 'left'; g.textBaseline = 'middle'; let z = 14; const s = T(t), F = () => { g.font = `${i === 3 ? 'bold ' : ''}${z}px "Yu Mincho", "Hiragino Mincho ProN", "Noto Serif", serif`; }; F(); while (g.measureText(s).width > 262 && z > 8) { z -= 0.5; F(); }
      g.fillText(s, i === 3 ? 130 : -132, y);
    });
    g.textBaseline = 'alphabetic';
    // ペン
    line([[158, -34], [178, 62]], 8, OUT); line([[158, -34], [178, 62]], 5, comp(leaveId()).color); line([[179, 66], [181, 76]], 3, '#e8d28a');
    g.restore();
  }
  // 第 9 章の一枚絵 2 枚
  function drawPic9(g, W, H, id, rnd) {
    const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    const OUT = '#12151f', ball = (x, y, r, col, rim = OUT, w = 3) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); if (w) { g.strokeStyle = rim; g.lineWidth = w; g.stroke(); } };
    const glow = (x, y, r, c0) => { const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, c0); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
    const arm = (pts, w, col) => { line(pts, w + 5, OUT); line(pts, w, col); };
    const k = Math.min(W / 480, H / 300), X0 = -(W / k - 480) / 2 - 4, X1 = 480 - X0, cols = mates().map(m => comp(m).color);
    // 二人組：手をつないだ、そっくりな 2 人。h: 背の高さ、up: 上を見ている
    const pair = (x, y, h, body, skin, hair, up) => {
      for (const d of [-1, 1]) {
        const cx = x + d * h * 0.24;
        poly([[cx - h * 0.13, y - h * 0.62], [cx + h * 0.13, y - h * 0.62], [cx + h * 0.19, y], [cx - h * 0.19, y]], body);
        ball(cx, y - h * 0.76, h * 0.15, skin, OUT, Math.max(1, h * 0.03));
        g.fillStyle = hair; g.beginPath(); g.arc(cx, y - h * (up ? 0.74 : 0.79), h * 0.15, up ? 0.15 : Math.PI, up ? Math.PI - 0.15 : 0); g.fill();
        g.fillStyle = OUT; for (const e of [-1, 1]) g.fillRect(cx + e * h * 0.055 - h * 0.012, y - h * (up ? 0.85 : 0.76), Math.max(1, h * 0.028), Math.max(1, h * 0.045));
      }
      line([[x - h * 0.13, y - h * 0.5], [x, y - h * 0.32], [x + h * 0.13, y - h * 0.5]], h * 0.09, OUT); line([[x - h * 0.13, y - h * 0.5], [x, y - h * 0.32], [x + h * 0.13, y - h * 0.5]], h * 0.055, skin);
    };
    if (id === 'c9_tamaru') {
      // 閉まった鉄の戸（天井）を、何十組もの二人組が、だまって見上げている。手前で、カーボの灯が消えかけている
      g.fillStyle = '#0b0d17'; g.fillRect(0, 0, W, H);
      g.save(); g.translate(W / 2 - 240 * k, H / 2 - 150 * k); g.scale(k, k);
      poly([[X0, -6], [96, -6], [128, 66], [70, 122], [X0, 150]], '#1c1a26'); poly([[X1, -6], [384, -6], [352, 66], [410, 122], [X1, 150]], '#191722');
      poly([[128, 66], [352, 66], [410, 122], [X1, 150], [X1, 306], [X0, 306], [X0, 150], [70, 122]], '#171a28');
      // 鉄の戸：2 枚の扉が、まんなかで合わさっている
      poly([[112, -6], [368, -6], [334, 54], [146, 54]], '#05060a'); poly([[118, -6], [362, -6], [330, 50], [150, 50]], '#4b5362'); poly([[118, -6], [238, -6], [238, 50], [150, 50]], '#535c6c');
      line([[240, -6], [240, 50]], 3.5, '#0a0c12'); line([[131, 17], [349, 17]], 3, '#343b48'); line([[142, 36], [338, 36]], 3, '#343b48');
      for (let i = 0; i < 9; i++) { ball(140 + i * 25, 8, 2, '#8a94a6', '', 0); ball(155 + i * 21, 44, 1.8, '#8a94a6', '', 0); }
      // 奥から手前へ、6 列
      for (let r = 0; r < 6; r++) {
        const y = 92 + r * 24 + r * r * 2.6, h = 30 + r * 8.5, n = 13 - r, gap = 30 + r * 10, a = 0.45 + r * 0.1;
        const mix = (c0, c1) => `rgb(${c0.map((v, i) => Math.round(v + (c1[i] - v) * a)).join(',')})`;
        for (let i = 0; i < n; i++) {
          const x = 240 + (i - (n - 1) / 2) * gap + (rnd(i, r) - 0.5) * 7;
          if (r === 5 && Math.abs(x - 240) < 74) continue;
          pair(x, y, h, mix([34, 38, 54], [92, 101, 120]), mix([50, 55, 72], [178, 186, 202]), mix([24, 27, 40], [62, 69, 88]), true);
        }
      }
      // カーボ（うしろ姿）と、豆つぶのような火
      glow(292, 176, 78, 'rgba(255, 190, 90, .5)');
      for (const [a, b, i] of [[194, 226, 0], [206, 284, 1], [272, 284, 2]]) { arm([[240, 250], [a, b]], 6, '#fff'); ball(a, b, 11, cols[i] || '#888'); }
      arm([[252, 236], [276, 212], [290, 196]], 7, '#fff');
      ball(240, 250, 32, '#2b2f3a', OUT, 9); ball(240, 250, 32, '#2b2f3a', '#fff', 4);
      g.fillStyle = '#4a3a2a'; g.fillRect(281, 166, 22, 28); g.fillStyle = '#1a1410'; g.fillRect(284, 170, 16, 20); line([[284, 166], [292, 156], [300, 166]], 2.5, '#8a7a5a');
      ball(292, 185, 2.6, '#ffd76a', '#ff9a3a', 1.4);
      ball(290, 199, 9, cols[3] || '#888');
      g.restore();
      return;
    }
    // c9_iki：夜の窓辺。目をとじて、深く息を吸う。風の中を、二人組が通りすぎていく。カーボには、見えていない
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0d1433'); sky.addColorStop(1, '#2a3a6e');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2 - 240 * k, H / 2 - 150 * k); g.scale(k, k);
    for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * rnd(i, 2)})`; g.fillRect(X0 + (340 - X0) * rnd(i), 150 * rnd(i, 1), 2, 2); }
    poly([[X0, 206], [50, 186], [130, 204], [210, 182], [300, 206], [340, 200], [340, 306], [X0, 306]], '#141c3c');
    // 部屋の壁と、あけた窓
    poly([[330, -6], [X1, -6], [X1, 306], [330, 306]], '#40364e'); poly([[X0, 248], [X1, 248], [X1, 306], [X0, 306]], '#40364e'); poly([[X0, 240], [344, 240], [344, 256], [X0, 256]], '#8a6a4a'); poly([[X0, 240], [344, 240], [344, 244], [X0, 244]], '#b58d62');
    poly([[322, -6], [336, -6], [336, 240], [322, 240]], '#8a6a4a'); poly([[322, -6], [326, -6], [326, 240], [322, 240]], '#b58d62');
    // 風の流れ：窓の外から、カーボの口もとへ
    const wind = (a, u) => { const y0 = 34 + a * 40; return [X0 + (352 - X0) * u, y0 + (188 - y0) * u * u * (3 - 2 * u) + Math.sin(u * 7 + a) * 6]; };
    for (let a = 0; a < 5; a++) line([...Array(25)].map((_, i) => wind(a, i / 24)), 2.2, 'rgba(190, 220, 255, .26)');
    for (let a = 0; a < 5; a++) for (let i = 0; i < 6; i++) {
      const u = 1 - Math.pow(1 - (i + 0.35 + 0.5 * rnd(i, a + 5)) / 6.4, 0.8) - 0.02, [x, y] = wind(a, u), h = 25 - 9 * u;
      g.save(); g.globalAlpha = 0.5 + 0.35 * rnd(a, i); g.translate(x, y); g.rotate((rnd(i, a) - 0.5) * 0.7); pair(0, h * 0.45, h, '#c4d4ee', '#eef4ff', '#8fa6cf', false); g.restore();
    }
    // カーボ：目をとじている
    for (const [a, b, i] of [[420, 122, 0], [438, 218, 1], [396, 244, 2]]) { arm([[386, 178], [a, b]], 6, '#fff'); ball(a, b, 13, cols[i] || '#888'); }
    arm([[372, 190], [344, 222]], 6, '#fff'); ball(342, 226, 13, cols[3] || '#888');
    ball(386, 178, 38, '#2b2f3a', OUT, 9); ball(386, 178, 38, '#2b2f3a', '#fff', 4);
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; for (const e of [364, 382]) { g.beginPath(); g.arc(e, 171, 5, 0.25, Math.PI - 0.25); g.stroke(); }
    ball(369, 190, 3.4, '#0d1020', '#fff', 2.2);
    g.restore();
  }
  // 第 10 章の一枚絵
  function drawPic10(g, W, H, id, rnd) {
    const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    const OUT = '#12151f', ball = (x, y, r, col, rim = OUT, w = 3) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); if (w) { g.strokeStyle = rim; g.lineWidth = w; g.stroke(); } };
    const glow = (x, y, r, c0) => { const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, c0); q.addColorStop(1, c0.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
    const arm = (pts, w, col) => { line(pts, w + 5, OUT); line(pts, w, col); };
    const grad = (y0, y1, cs) => { const q = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), c)); return q; };
    // 炎の舌。h が負なら、下向き
    const tongue = (x, y, w, h, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * 1.1, y - h * 0.45, x - w * 0.15, y - h * 0.5, x + w * 0.15, y - h); g.bezierCurveTo(x + w * 0.4, y - h * 0.6, x + w * 1.15, y - h * 0.4, x + w, y); g.closePath(); g.fill(); };
    const k = Math.min(W / 480, H / 300), X0 = -(W / k - 480) / 2 - 4, X1 = 480 - X0, cols = mates().map(m => comp(m).color);
    const open = () => { g.save(); g.translate(W / 2 - 240 * k, H / 2 - 150 * k); g.scale(k, k); };
    if (id === 'c10_sora') {
      // 空ぜんたいが、青い炎。桟橋の人たちの影だけが、くっきりと、こちらへ長くのびている。海の上には、だれもいない
      open();
      g.fillStyle = grad(0, 170, ['#0f2f9a', '#2f6bea', '#a9dcff']); g.fillRect(X0, -6, X1 - X0, 182);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 17; i++) {
        const x = X0 + (X1 - X0) * (i + rnd(i, r)) / 17, h = (150 - r * 24) * (0.6 + 0.55 * rnd(i, r + 9)), w = 24 - r * 4;
        g.globalAlpha = 0.5; tongue(x, 172, w, h, ['#1f55d8', '#3f80f4', '#7fb8ff', '#dcf4ff'][r]);
      }
      g.globalAlpha = 1; glow(240, 166, 190, 'rgba(240, 252, 255, .9)');
      // 海
      g.fillStyle = grad(170, 306, ['#7fbcf6', '#2459b4', '#0e2a66']); g.fillRect(X0, 170, X1 - X0, 136);
      for (let i = 0; i < 60; i++) { const y = 174 + 128 * rnd(i, 2) ** 1.4, w = 8 + (y - 170) * 0.35; g.fillStyle = `rgba(225, 244, 255, ${0.2 + 0.4 * rnd(i, 4)})`; g.fillRect(X0 + (X1 - X0) * rnd(i, 3), y, w, 1.5); }
      // 桟橋（こちらへ広がる）
      poly([[192, 190], [288, 190], [430, 306], [50, 306]], '#5d6c8e'); poly([[192, 190], [288, 190], [290, 193], [190, 193]], '#e6f4ff');
      for (let i = 1; i < 9; i++) { const y = 190 + 116 * (i / 9) ** 1.5, q = (y - 190) / 116; line([[192 - 142 * q, y], [288 + 142 * q, y]], 1 + q * 1.6, '#3a4666'); }
      // 人（うしろ姿）と、長い影
      const man = (x, y, h, hair) => {
        const q = (x - 240) / 48, L = 250 - y * 0.35;
        g.globalAlpha = 0.86; poly([[x - h * 0.17, y], [x + h * 0.17, y], [x + q * L * 0.62 + h * 0.62, y + L], [x + q * L * 0.62 - h * 0.62, y + L]], '#060a1c'); g.globalAlpha = 1;
        poly([[x - h * 0.12, y - h * 0.68], [x + h * 0.12, y - h * 0.68], [x + h * 0.19, y], [x - h * 0.19, y]], '#0c1230'); ball(x, y - h * 0.8, h * 0.135, hair, '', 0);
        line([[x - h * 0.13, y - h * 0.62], [x - h * 0.18, y - h * 0.05]], 1.2, '#a8d6ff'); line([[x + h * 0.13, y - h * 0.62], [x + h * 0.18, y - h * 0.05]], 1.2, '#a8d6ff');
      };
      for (const [x, y, h] of [[208, 198, 25], [226, 196, 23], [246, 197, 26], [270, 198, 22], [196, 209, 31], [284, 210, 30], [262, 212, 17], [220, 214, 32]]) man(x, y, h, '#0a0e24');
      g.restore();
      return;
    }
    if (id === 'c10_hi') {
      // にぎりあった手のあいだに、小さな灯。小さくなったフロギストンが、のぞきこんでいる。足もとに、はじめて影
      g.fillStyle = grad(0, H, ['#0b1740', '#1a357c', '#2a4f96']); g.fillRect(0, 0, W, H); open();
      for (let i = 0; i < 26; i++) { g.globalAlpha = 0.2; tongue(X0 + (X1 - X0) * (i + rnd(i)) / 26, 212, 17, 80 + 80 * rnd(i, 2), i % 2 ? '#3f74e0' : '#2a56bc'); } g.globalAlpha = 1;
      g.fillStyle = grad(206, 306, ['#cfe8f6', '#86b2d6']); g.fillRect(X0, 208, X1 - X0, 98);
      for (let i = 0; i < 18; i++) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(X0 + (X1 - X0) * rnd(i, 6), 214 + 84 * rnd(i, 7), 18, 1.6); }
      const fx = 272, fy = 168; glow(fx, fy, 190, 'rgba(255, 238, 190, .75)');
      // フロギストン：影は、灯と反対のほうへのびる
      poly([[84, 246], [142, 250], [44, 284], [X0, 288], [X0, 262]], 'rgba(14, 28, 70, .6)');
      g.fillStyle = grad(96, 250, ['#8fc0ff', '#3b6fd8', '#2a55b4']); g.beginPath(); g.moveTo(112, 128); g.bezierCurveTo(80, 150, 78, 214, 74, 250); g.lineTo(150, 250); g.bezierCurveTo(152, 208, 146, 158, 130, 130); g.closePath(); g.fill(); g.strokeStyle = OUT; g.lineWidth = 3; g.stroke();
      arm([[128, 160], [160, 186], [188, 190]], 9, '#5f94ee'); ball(191, 190, 7, '#eef6ff');
      ball(130, 108, 30, '#eef6ff');
      g.fillStyle = '#7db2ff'; g.beginPath(); g.moveTo(100, 112); g.bezierCurveTo(92, 88, 100, 70, 112, 58); g.bezierCurveTo(112, 68, 118, 70, 124, 60); g.bezierCurveTo(126, 72, 136, 70, 142, 62); g.bezierCurveTo(146, 74, 158, 80, 158, 92); g.bezierCurveTo(140, 88, 122, 92, 112, 112); g.closePath(); g.fill(); g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke();
      for (const e of [134, 150]) { g.fillStyle = OUT; g.beginPath(); g.ellipse(e, 110, 3.4, 5.4, 0, 0, 7); g.fill(); g.fillStyle = '#ffe9b0'; g.fillRect(e + 0.4, 106, 2, 3); }
      g.fillStyle = OUT; g.beginPath(); g.ellipse(145, 125, 3, 3.6, 0, 0, 7); g.fill();
      // 手：左からスイ（白いそで）、右からオーツ（赤いそで）
      const hand = (sx, sleeve, y, sy = y + 44) => { const d = sx < fx ? 1 : -1; arm([[sx, sy], [fx - d * 34, y + 8]], 17, sleeve); arm([[fx - d * 32, y + 7], [fx - d * 12, y + 1]], 12, '#ffe6d4'); for (let i = 0; i < 3; i++) arm([[fx - d * 12, y - 5 + i * 6], [fx + d * 4, y - 6 + i * 6]], 4.4, '#ffe6d4'); };
      hand(X1, '#d8473c', 206); hand(188, '#f2f6fb', 214, 322);
      glow(fx, fy + 16, 46, 'rgba(255, 246, 214, .95)');
      tongue(fx, 200, 15, 58, '#ff9a3c'); tongue(fx, 200, 10, 42, '#ffd75e'); tongue(fx, 200, 5.4, 25, '#fffbe8');
      g.restore();
      return;
    }
    // c10_te：夜の窓辺。右手と左手を、鏡に当てたように合わせている。あいだから、灯の色
    g.fillStyle = grad(0, H, ['#0d1433', '#28376c']); g.fillRect(0, 0, W, H); open();
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * rnd(i, 2)})`; g.fillRect(X0 + (X1 - X0) * rnd(i), 150 * rnd(i, 1), 2, 2); }
    poly([[X0, 214], [60, 196], [150, 212], [250, 192], [360, 210], [X1, 198], [X1, 306], [X0, 306]], '#121a38');
    // 遠くの灯台。もう青くない
    poly([[418, 200], [430, 200], [427, 164], [421, 164]], '#3a4468'); glow(424, 158, 44, 'rgba(255, 214, 110, .8)'); g.fillStyle = '#ffe39a'; g.fillRect(420, 154, 8, 8);
    poly([[X0, 262], [X1, 262], [X1, 306], [X0, 306]], '#8a6a4a'); poly([[X0, 262], [X1, 262], [X1, 267], [X0, 267]], '#b58d62');
    glow(240, 158, 130, 'rgba(255, 196, 96, .75)');
    const who = (cx, d, body, rim, eye) => {
      const m = cols;
      for (const [a, b, i] of [[-34, -50, 0], [-58, 6, 1], [-34, 52, 2], [18, 60, 3]]) { if (!m[i]) continue; arm([[cx, 178], [cx + d * a, 178 + b]], 6, rim); ball(cx + d * a, 178 + b, 14, m[i] || '#888'); }
      arm([[cx + d * 24, 172], [240 - d * 26, 164]], 9, rim);
      ball(cx, 178, 40, body, OUT, 9); ball(cx, 178, 40, body, rim, 4);
      for (const e of [6, 24]) { g.fillStyle = eye; g.beginPath(); g.ellipse(cx + d * e, 170, 3.6, 5.6, 0, 0, 7); g.fill(); }
      g.strokeStyle = eye; g.lineWidth = 2.6; g.beginPath(); g.arc(cx + d * 15, 183, 6, 0.3, Math.PI - 0.3); g.stroke();
    };
    who(128, 1, '#2b2f3a', '#fff', '#fff'); who(352, -1, '#241a36', '#c9a8ff', '#fff');
    // 手のひら：指を上にして、ぴったり合わせる
    const palm = (d, c) => { const x = 240 - d * 11; for (let i = 0; i < 4; i++) { const u = i - 1.5; arm([[x + d * 1, 150], [x + d * (1.5 - Math.abs(u)), 118 + Math.abs(u) * 5 + i * 1.5]], 6, c); } g.fillStyle = c; g.strokeStyle = OUT; g.lineWidth = 2.6; g.beginPath(); g.roundRect(x - 9, 140, 18, 40, 8); g.fill(); g.stroke(); arm([[x - d * 5, 166], [x - d * 17, 150]], 5, c); };
    palm(1, '#f4f6fb'); palm(-1, '#dcc8ff');
    g.globalCompositeOperation = 'lighter'; const q = g.createLinearGradient(228, 0, 252, 0); q.addColorStop(0, 'rgba(255,170,60,0)'); q.addColorStop(0.5, 'rgba(255,214,120,.95)'); q.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = q; g.fillRect(228, 112, 24, 70); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 9; i++) line([[240 + (rnd(i) - 0.5) * 10, 104 - i * 1.5], [240 + (rnd(i) - 0.5) * 90, 84 - 40 * rnd(i, 3)]], 1.6, 'rgba(255, 214, 130, .45)');
    g.restore();
  }

  function drawEnding() {
    const c = document.getElementById('endcv');
    if (!c) return;
    const g = c.getContext('2d'), W = c.width / 2, H = c.height / 2;
    g.imageSmoothingEnabled = false;
    g.setTransform(2, 0, 0, 2, 0, 0);
    if (UI.pic) return drawPic(g, W, H, UI.pic);
    // 朝の光の研究所の壁と、窓の光
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#f7e7c4'); bg.addColorStop(1, '#d9c39a');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255, 250, 230, .55)';
    g.beginPath(); g.moveTo(W * 0.62, 0); g.lineTo(W * 0.86, 0); g.lineTo(W * 0.66, H); g.lineTo(W * 0.38, H); g.closePath(); g.fill();
    // 棚板
    g.fillStyle = '#8a5f33'; g.fillRect(30, 222, W - 60, 14);
    g.fillStyle = '#a8763f'; g.fillRect(30, 222, W - 60, 4);
    g.fillStyle = '#5e3d1f'; g.fillRect(30, 236, W - 60, 4);
    const date = (() => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; })();
    const me = S.cfg || 'R', other = opp(me);
    // 2 本の瓶（左が carbo、右が obrac。中の結晶は鏡合わせ）
    [[W / 2 - 110, `(${me})-carbo`, 1], [W / 2 + 14, `(${other})-obrac`, -1]].forEach(([x, label, twist]) => {
      const y = 88, w = 96, h = 134;
      g.fillStyle = 'rgba(0, 0, 0, .12)'; g.fillRect(x + 6, y + h - 4, w, 6);                  // 影
      g.fillStyle = 'rgba(230, 245, 255, .55)'; g.fillRect(x, y + 22, w, h - 22);              // 瓶
      g.fillStyle = 'rgba(255, 255, 255, .7)'; g.fillRect(x + 6, y + 30, 6, h - 40);
      g.strokeStyle = '#7f98ad'; g.lineWidth = 3; g.strokeRect(x, y + 22, w, h - 22);
      g.fillStyle = '#2f3a48'; g.fillRect(x + 8, y, w - 16, 24);                                // ふた
      g.fillStyle = '#4a5868'; g.fillRect(x + 8, y, w - 16, 6);
      // 結晶（ねじれの向きが逆）
      const cx = x + w / 2, cy = y + h - 30;
      g.save(); g.translate(cx, cy); g.scale(twist * 1.3, 1.3);
      g.fillStyle = twist > 0 ? '#bfe8ff' : '#ffd9f2'; g.strokeStyle = twist > 0 ? '#5aa8d8' : '#d878b8'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-12, 16); g.lineTo(-4, -22); g.lineTo(12, -10); g.lineTo(6, 16); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255, 255, 255, .8)'; g.fillRect(-4, -12, 3, 18);
      g.restore();
      // ラベル（手書き風。アルファベットと数字だけ）
      g.fillStyle = '#fbf8ef'; g.fillRect(x + 4, y + 30, w - 8, 40);
      g.strokeStyle = '#c9bfa6'; g.lineWidth = 1; g.strokeRect(x + 4, y + 30, w - 8, 40);
      g.fillStyle = '#2a2a3a'; g.textAlign = 'center';
      g.font = 'italic bold 15px "Courier New", monospace'; g.fillText(label, x + w / 2, y + 48);
      g.font = '12px "Courier New", monospace'; g.fillText(date, x + w / 2, y + 64);
    });
  }

  // ---- ゲームオーバー・クリア・シェア --------------------------------
  function vOver() {
    return `<h2 class="screen-title">${solo8() ? T('{0}は倒れた……', heroName()) : T('カーボは倒れた……')}</h2>
      ${win(`<p class="story">${solo8() ? T('……気を失っていたらしい。目を開けると、黄色い灯が、すぐそばで待っていた。') : T('……気を失っていたらしい。仲間たちが手を引いて、最後に休んだ場所まで連れ戻してくれた。')}</p>`, 'msg')}
      <div class="center"><button class="btn big" data-act="continue">${T('最後のセーブから再開')}</button><button class="btn" data-act="toTitle">${T('タイトルへ')}</button></div>`;
  }

  const TITLES = [[90, '不斉の勇者'], [75, '求核の剣士'], [60, '見習い化学者'], [0, 'ラセミの迷い子']];
  const CHAPTERS = { 1: '第1章「求核の森」', 2: '第2章「カルボニル港」', 3: '第3章「芳香族の王国」', 4: '第4章「鏡の回廊」', 5: '第5章「廃液街」', 6: '第6章「錆びる村」', 7: '第7章「結ばない港」', 8: '第8章「群れの谷」', 9: '第9章「窒素の抜ける坑道」', 10: '第10章「燃える空」' };
  const NEXT = { 1: '第2章「カルボニル港」', 2: '第3章「芳香族の王国」', 3: '第4章「鏡の回廊」', 4: '第5章「廃液街」', 5: '第6章「錆びる村」', 6: '第7章「結ばない港」', 7: '第8章「群れの谷」', 8: '第9章「窒素の抜ける坑道」', 9: '第10章「燃える空」' };
  const NEXT_ACT = { 1: 'toCh2', 2: 'toCh3', 3: 'toCh4', 4: 'toCh5', 5: 'toCh6', 6: 'toCh7', 7: 'toCh8', 8: 'toCh9', 9: 'toCh10' };
  const clearCh = () => UI.clearCh || (S.flags.clear10 ? 10 : S.flags.clear9 ? 9 : S.flags.clear8 ? 8 : S.flags.clear7 ? 7 : S.flags.clear6 ? 6 : S.flags.clear5 ? 5 : S.flags.clear4 ? 4 : S.flags.clear3 ? 3 : S.flags.clear2 ? 2 : 1);
  function clearResult() {
    const ch = clearCh();
    const cs = S.chStats[ch], st = cs ? { correct: cs.c, total: cs.t } : S.stats;
    const rate = st.total ? Math.round(st.correct / st.total * 100) : 0;
    const title = tr(TITLES.find(([th]) => rate >= th)[1]);
    return { st, rate, title };
  }
  // ネタバレを含まない共有用の文面
  function shareText() {
    const { st, rate, title } = clearResult();
    return T('CarbonRPG {0}をクリア！', tr(CHAPTERS[clearCh()])) + '\n'
      + T('難易度：{0}／正答率 {1}%（{2}/{3} 問）', tr(Questions.DIFFS[S.diff].name), rate, st.correct, st.total) + '\n'
      + T('称号：{0}', title) + (S.cfg ? `　${heroName()} Lv${S.lv}` : '') + '\n' + T('#CarbonRPG #有機化学');
  }
  function vClear() {
    const { st, rate, title } = clearResult();
    const text = shareText();
    const xUrl = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl())}`;
    const lineUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl())}&text=${encodeURIComponent(text)}`;
    const ch = clearCh();
    return `<h2 class="screen-title">${T('{0}クリア！', tr(CHAPTERS[ch]))}</h2>
      ${win(`<p class="center">${T('難易度: {0}', tr(Questions.DIFFS[S.diff].name))}</p>
        <p class="center big-cfg">${T('正答率 {0}%', rate)}</p><p class="center small">${T('{0} / {1} 問正解', st.correct, st.total)}</p>
        <p class="center">${T('称号「{0}」', `<span class="accent">${title}</span>`)}</p>
        <p class="center small dim">${S.cfg ? `${heroName()} Lv${S.lv}　${heroFormula(S.party)}` : ''}</p>`, 'msg')}
      ${win(`<h3>${T('結果をシェアする')}</h3>
        <pre class="share-text">${esc(text)}\n${shareUrl()}</pre>
        <div class="share-btns">
          ${navigator.share ? `<button class="btn" data-act="shareNative">${T('共有…')}</button>` : ''}
          <a class="btn" href="${xUrl}" target="_blank" rel="noopener noreferrer">${T('X でポスト')}</a>
          <a class="btn" href="${lineUrl}" target="_blank" rel="noopener noreferrer">${T('LINE で送る')}</a>
          <button class="btn" data-act="shareCopy">${T('文面をコピー')}</button>
        </div>
        <p class="small dim">${T('ストーリーのネタバレは含まれません。')}</p>`)}
      ${NEXT_ACT[ch] ? `<div class="center"><button class="btn big" data-act="${NEXT_ACT[ch]}">${T('▶ {0}へ進む', tr(NEXT[ch]))}</button></div>`
        : `<p class="center accent">${T('第 10 章まで遊んでくれて、ありがとう。カーボとボーカの物語は、これでおしまいです。')}</p><div class="center"><button class="btn big" data-act="afterClear">${T('▶ その後の世界を歩く')}</button></div>`}
      <div class="center"><button class="btn" data-act="clearNote">${T('復習ノートを見る')}</button><button class="btn" data-act="toTitle">${T('タイトルへ')}</button></div>`;
  }
  function fallbackCopy(t) {
    const ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    if (!ok) flash(T('コピーできませんでした。上の文面を長押しでコピーしてください'), 'bad');
    return ok;
  }

  // =================================================================
  // 入力
  // =================================================================
  // 第 7・9・10 章のあいだは、〈脱離〉を外せない
  const held7 = id => { if (!UI.swap || !(in7() || in9() || in10()) || id !== leaveId() || !UI.pick.includes(id)) return false; Sound.se('ng'); flash(T('いまは、{0}とつないだ手を、はずしたくない。', tr(comp(id).name)), 'bad'); return true; };
  const actions = {
    newGame() { UI.diffAsk = 0; UI.screen = 'diff'; render(); },
    lang(l) { I18N.setLang(l); Sound.se('blip'); render(); },
    devTap() {
      const now = Date.now();
      UI.devTaps = [...(UI.devTaps || []).filter(t => now - t < 2000), now];
      if (UI.devTaps.length < 5 || typeof DevStart === 'undefined') return;
      UI.devTaps = []; UI.dev = UI.dev || { diff: 2, cfg: 'S' };
      Sound.se('level'); UI.screen = 'dev'; render();
    },
    devDiff(d) { UI.dev.diff = +d; render(); },
    devCfg(c) { UI.dev.cfg = c; render(); },
    devComp(id) {
      const p = devParty(), i = p.indexOf(id);
      if (i >= 0) p.splice(i, 1); else if (p.length < 4) p.push(id); else return flash(T('4 人まで。先に、だれかを外してください'), 'bad');
      Sound.se('blip'); render();
    },
    devSkill(v) {
      const [id, l] = v.split(':');
      (id === 'all' ? devParty() : [id]).forEach(x => { devSk()[x] = +l; });
      Sound.se('blip'); render();
    },
    devMoney(v) { UI.dev.money = v === '' ? null : +v; Sound.se('blip'); render(); },
    devStart(n) {
      n = +n;
      if (n === 1) {
        UI.diffAsk = +UI.dev.diff;   // 開発者メニューからは、確かめない
        actions.pickDiff(UI.dev.diff);
        // 第 1 章は、このあと仲間を選ぶ。レベルを決めた仲間を選べば、そのレベルではじまる
        if (UI.dev.money != null) S.money = UI.dev.money;
        devParty().forEach(id => { if (devSk()[id]) S.skillLv[id] = devSk()[id]; });
        return refreshHud();
      }
      if (devParty().length !== 4) return;
      S = devState(n, UI.dev.diff, UI.dev.cfg); clearLog();
      UI.shadow = null; UI.scene = null; UI.msg = null; UI.menu = false; UI.shop = false; UI.help = false; UI.clearCh = null; UI.note = null; UI.jar = false; UI.act = null; UI.choice = null;
      if (n <= 10) return actions[`toCh${n}`]();
      S.map = 'lab'; S.x = 5; S.y = 5; S.dir = 'up';
      save(); UI.screen = 'world'; render();
    },
    continue() {
      const s = loadSave();
      if (!s) return;
      S = normalize(s);
      if (S.hp <= 0 || UI.screen === 'over') S.hp = S.maxHp;
      UI.shadow = null;   // 鏡の広間の影は、読み込んだ位置に合わせて置き直す
      UI.scene = null; UI.msg = null; UI.menu = false; UI.shop = false; UI.help = false; UI.choice = null; UI.trail = null; UI.note = null; UI.jar = false; UI.act = null;
      UI.screen = 'world';
      render();
      if (!S.cfg) return playScene('prologue');
      if (S.flags.clear5 && !S.flags.ch6 && S.map !== 'lab') return message(['新しい章「第 6 章　錆びる村」が加わりました。', '研究所に入ると、第 6 章が始まります。']);
      if (S.flags.clear6 && !S.flags.ch7 && S.map !== 'lab') return message(['新しい章「第 7 章　結ばない港」が加わりました。', '研究所に入ると、第 7 章が始まります。']);
      if (S.flags.clear7 && !S.flags.ch8 && S.map !== 'lab') return message(['新しい章「第 8 章　群れの谷」が加わりました。', '研究所に入ると、第 8 章が始まります。']);
      if (S.flags.clear8 && !S.flags.ch9 && S.map !== 'lab') return message(['新しい章「第 9 章　窒素の抜ける坑道」が加わりました。', '研究所に入ると、第 9 章が始まります。']);
      if (S.flags.clear9 && !S.flags.ch10 && S.map !== 'lab') return message(['新しい章「第 10 章　燃える空」が加わりました。', '研究所に入ると、第 10 章が始まります。']);
      enterScene();
    },
    pickDiff(d) {
      if (UI.diffAsk !== +d && loadSave()) { UI.diffAsk = +d; return render(); }
      UI.diffAsk = 0;
      S = freshState(+d); clearLog();
      try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* 何もしない */ }
      UI.screen = 'world';
      render();
      playScene('prologue');
    },
    toggleComp(id) {
      if (UI.swap && !S.owned.includes(id)) return;
      if (held7(id)) return;
      const i = UI.pick.indexOf(id);
      if (i >= 0) UI.pick.splice(i, 1); else if (UI.pick.length < 4) UI.pick.push(id);
      keepCfg();
      Sound.se('blip');
      render();
    },
    unbond(i) { if (held7(UI.pick[+i])) return; UI.pick.splice(+i, 1); render(); },
    swap() { if (UI.pick.length === 4 && !UI.swap) { [UI.pick[2], UI.pick[3]] = [UI.pick[3], UI.pick[2]]; render(); } },
    bondDone() {
      if (UI.pick.length !== 4) return;
      if (UI.swap) {
        // 付け替え：R/S はそのまま（keepCfg で並びを合わせる）。技のレベルは仲間ごとに残る
        keepCfg();
        if (heroCfg(UI.pick) !== S.cfg || (in7() && !UI.pick.includes(leaveId()))) return;
        S.party = [...UI.pick];
        S.party.forEach(id => { if (!S.skillLv[id]) S.skillLv[id] = 1; });
        UI.swap = false; UI.screen = 'world';
        save(); render(); Sound.se('heal');
        flash(T('結合しなおした！ {0}　{1}', heroName(), heroFormula(S.party)));
        return;
      }
      S.party = [...UI.pick];
      S.owned = [...new Set([...S.owned, ...S.party])];
      S.cfg = heroCfg(S.party);
      S.maxHp = maxHpFor(S.lv, S.cfg);
      S.hp = S.maxHp;
      S.party.forEach(id => { if (!S.skillLv[id]) S.skillLv[id] = 1; });
      save();
      UI.screen = 'world';
      render();
      runCommands();
    },
    openSwap() { if (apart8()) return; UI.menu = false; UI.swap = true; UI.pick = [...S.party]; UI.screen = 'party'; render(); },
    cancelSwap() { UI.swap = false; UI.screen = 'world'; render(); },
    buyComp(id) {
      const c = comp(id);
      if (!c || S.owned.includes(id) || S.money < priceOf(c)) return;
      S.money -= priceOf(c); S.owned.push(id);
      if (!S.skillLv[id]) S.skillLv[id] = 1;
      Sound.se('level'); save(); refreshHud(); renderOverlay();
      flash(T('{0}が仲間になった！ メニューの「仲間を付け替える」で結合できる', tr(c.name)));
    },
    advance() { advance(); },
    log() { if (UI.shop) return; UI.log = !UI.log; UI.menu = false; UI.help = false; UI.held = null; Sound.se('blip'); renderOverlay(); },
    // 開いているメニューは、いつでも閉じられる
    // いかだの渡り方（図つき）。会話の途中では開かない
    raftHelp() {
      if (!UI.help && (!helpOn() || UI.scene || UI.msg || UI.shop || UI.choice || UI.log || UI.note || UI.jar || !settle() || !helpOn())) return;
      UI.help = !UI.help; UI.menu = false; UI.held = null; Sound.se('blip'); renderOverlay();
    },
    menu() { if (UI.help) return actions.raftHelp(); if (UI.jar) return actions[UI.jarHelp ? 'jarHelp' : 'jarClose'](); if (!UI.menu && (UI.note || UI.scene || UI.msg || UI.shop || UI.choice || !settle())) return; UI.menu = !UI.menu; Sound.se('blip'); renderOverlay(); },
    drink(id) {
      const it = ITEMS[id];
      if (S.items[id] > 0 && it.heal && S.hp < S.maxHp) { S.items[id]--; S.hp = Math.min(S.maxHp, S.hp + it.heal); Sound.se('heal'); save(); refreshHud(); renderOverlay(); }
    },
    buy(id) {
      const it = ITEMS[id];
      if (S.money < it.price) return;
      S.money -= it.price; S.items[id] = (S.items[id] || 0) + 1;
      Sound.se('coin'); save(); refreshHud(); renderOverlay();
      flash(T('{0}を買った！', tr(it.name)));
    },
    closeShop() { UI.shop = false; renderOverlay(); },
    saveNow() { save(); UI.menu = false; message('セーブしました。'); },
    openNote() { UI.menu = false; UI.screen = 'note'; render(); },
    closeNote() { UI.screen = 'world'; render(); },
    clearNote() { UI.noteFromClear = true; UI.screen = 'note'; render(); },
    choose(i) { choose(i); },
    toCh2() {
      S.ch = 2; S.hp = S.maxHp; UI.clearCh = null; clearLog();
      S.map = 'town'; S.x = 19; S.y = 5; S.dir = 'right';
      save(); UI.screen = 'world'; render();
      if (!S.flags.ch2) playScene('c2_start');
    },
    toCh3() {
      S.ch = 3; S.hp = S.maxHp; UI.clearCh = null; clearLog();
      S.map = 'port'; S.x = 13; S.y = 15; S.dir = 'left';
      save(); UI.screen = 'world'; render();
      if (!S.flags.ch3) playScene('c3_start');
    },
    toCh4() {
      S.ch = 4; S.hp = S.maxHp; UI.clearCh = null; clearLog();
      S.map = 'lab'; S.x = 5; S.y = 5; S.dir = 'up';
      save(); UI.screen = 'world'; render();
      if (!S.flags.ch4) playScene('c4_start');
    },
    toCh5() {
      S.ch = 5; S.hp = S.maxHp; UI.clearCh = null; clearLog();
      S.map = 'lab'; S.x = 5; S.y = 5; S.dir = 'up';
      save(); UI.screen = 'world'; render();
      if (!S.flags.ch5) playScene('c5_start');
    },
    // 第 5 章のクリア画面から：研究所で第 6 章が始まる（第 5 章のあとに研究所へ入ったときと同じ）
    toCh6() {
      S.ch = 6; S.hp = S.maxHp; UI.clearCh = null; clearLog();
      S.map = 'lab'; S.x = 5; S.y = 5; S.dir = 'up';
      save(); UI.screen = 'world'; render();
      enterScene();
    },
    // 第 6 章のクリア画面から：研究所で第 7 章が始まる
    toCh7() {
      S.ch = 7; S.hp = S.maxHp; UI.clearCh = null; clearLog();
      S.map = 'lab'; S.x = 5; S.y = 5; S.dir = 'up';
      save(); UI.screen = 'world'; render();
      enterScene();
    },
    // 第 7 章のクリア画面から：研究所で第 8 章が始まる
    toCh8() {
      S.ch = 8; S.hp = S.maxHp; UI.clearCh = null; clearLog();
      S.map = 'lab'; S.x = 5; S.y = 5; S.dir = 'up';
      save(); UI.screen = 'world'; render();
      enterScene();
    },
    // 第 8 章のクリア画面から：研究所で第 9 章が始まる
    toCh9() {
      S.ch = 9; S.hp = S.maxHp; UI.clearCh = null; clearLog();
      S.map = 'lab'; S.x = 5; S.y = 5; S.dir = 'up';
      save(); UI.screen = 'world'; render();
      enterScene();
    },
    // 第 9 章のクリア画面から：研究所で第 10 章が始まる
    toCh10() {
      S.ch = 10; S.hp = S.maxHp; UI.clearCh = null; clearLog();
      S.map = 'lab'; S.x = 5; S.y = 5; S.dir = 'up';
      save(); UI.screen = 'world'; render();
      enterScene();
    },
    // 火の先まわり：火の速さ / はじめから / ひとつ前の場所へ / ボーカにまかせる
    slow10() { if (actKey() == null) return; S.slow10 = !S.slow10; if (UI.act) UI.act.slow = S.slow10 ? SLOW10 : 1; Sound.se('blip'); save(); refreshHud(); },
    redo10() { if (actKey() == null || busy() && !UI.menu) return; UI.menu = false; startAct(actKey()); Sound.se('blip'); renderOverlay(); },
    back10() { if (actKey() == null) return; UI.menu = false; warp(map().events[0].warp); },
    boka10() { if (actKey() == null || busy() || miss10(actKey()) < SKIP10) return; boka10(); },
    // 手帳の証拠・瓶くらべ
    pick10(id) { pick10(id); },
    ...Object.fromEntries(Object.entries(jarActs).map(([k, fn]) => [k, a => { if (!UI.jar) return; fn(a); renderOverlay(); }])),
    jarEnd() { if (!UI.jar || !jarDone(j10())) return; UI.jar = false; playScene('c10_kotae'); },
    // 谷と坑道の仕掛け：1 手もどす / はじめから / 動かす人を替える
    undo8() { v9key() ? undo9() : undo8(); },
    restart8() { if (!vkey()) return; UI.menu = false; v9key() ? restart9() : restart8(); },
    swap9() { swap9(); },
    // 全章クリアのあと、その後の世界を歩く
    afterClear() { UI.clearCh = null; UI.screen = 'world'; render(); },
    // 最後の一枚絵から、クリア画面へ
    endingNext() { UI.screen = 'world'; UI.pic = null; render(); runCommands(); },
    practice() {
      const ids = shuffle(Object.keys(S.notebook)).slice(0, 10);
      if (ids.length) startBattle('practice', false, ids);
    },
    slopeRestart() { if (!slopeOn()) return; UI.menu = false; slopeRestart(); },
    raftRestart() { if (!raftOn()) return; UI.menu = false; raftRestart(); },
    lampRestart() { if (S.map !== LAMP.map || S.flags.c7_zdoor) return; UI.menu = false; lampRestart(); },
    bNext() { battleNext(); },
    answer(i) { answer(+i); },
    skill(id) { useSkill(id); },
    item(id) { useItem(id); },
    upgrade(id) { upgradeSkill(id); },
    run() { const B = UI.battle; if (B && B.random) { UI.battle = null; UI.screen = 'world'; render(); message('うまく にげきれた。'); } },
    mute() { Sound.setMuted(!Sound.isMuted()); document.querySelectorAll('[data-act=mute]').forEach(b => { b.textContent = muteLabel(); }); },
    toTitle() { stopTimer(); UI.screen = 'title'; UI.scene = null; UI.msg = null; render(); },
    shareNative() { navigator.share({ title: 'CarbonRPG', text: shareText(), url: shareUrl() }).catch(() => { /* 閉じられたときは何もしない */ }); },
    shareCopy() {
      const t = `${shareText()}\n${shareUrl()}`;
      const done = () => flash(T('文面をコピーしました'));
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, () => fallbackCopy(t) && done());
      else if (fallbackCopy(t)) done();
    },
  };
  // クリア画面から開いたノートは、閉じるとクリア画面に戻る
  const closeNote0 = actions.closeNote;
  actions.closeNote = () => { if (UI.noteFromClear) { UI.noteFromClear = false; UI.screen = 'clear'; render(); } else closeNote0(); };

  // 最初の操作で音を有効にする（ブラウザの自動再生の決まり）
  const unlock = () => Sound.init();
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);

  app.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = actions[el.dataset.act];
    if (fn) fn(el.dataset.arg);
  });

  // 開発者メニューの研究費。入力のたびに画面を描きなおすと入力欄から外れてしまうので、金額の表示だけを直す
  app.addEventListener('input', e => {
    if (e.target.id !== 'dev-money') return;
    const v = e.target.value.trim(), n = Math.min(DEV_MONEY_MAX, Math.max(0, Math.floor(+v)));
    UI.dev.money = v === '' || !Number.isFinite(n) ? null : n;
    if (UI.dev.money != null && String(n) !== v) e.target.value = n;
    document.querySelectorAll('[data-devnote]').forEach(el => { el.textContent = devNote(+el.dataset.devnote); });
    document.querySelectorAll('[data-act="devMoney"]').forEach(b => b.classList.toggle('dev-on', b.dataset.arg === (UI.dev.money == null ? '' : String(UI.dev.money))));
  });

  // 操作パッド（押している間は歩き続ける）
  app.addEventListener('pointerdown', e => {
    const b = e.target.closest('.pd');
    if (!b) return;
    e.preventDefault();
    if (b.dataset.dir) { if (!busy()) { UI.held = b.dataset.dir; press10(b.dataset.dir); } }
    else if (b.dataset.key === 'a') action();
    else if (b.dataset.key === 'c') swap9();
  });
  const release = () => { UI.held = null; };
  app.addEventListener('pointerup', release);
  app.addEventListener('pointercancel', release);
  app.addEventListener('pointerleave', release);

  const KEYDIR = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
  window.addEventListener('keydown', e => {
    // タイトル：上下キーでメニューを選び、Enter で決める（決定はボタンの標準の動き）
    if (UI.screen === 'title' && ['up', 'down'].includes(KEYDIR[e.key])) {
      const bs = [...document.querySelectorAll('.title-menu .tbtn')];
      if (!bs.length) return;
      e.preventDefault();
      const i = bs.indexOf(document.activeElement), d = KEYDIR[e.key] === 'up' ? -1 : 1;
      bs[(i < 0 ? 0 : i + d + bs.length) % bs.length].focus();
      Sound.se('blip');
      return;
    }
    if (UI.screen === 'battle') {
      const B = UI.battle;
      if (B && B.state === 'q' && ['1', '2', '3', '4'].includes(e.key)) { const i = B.order[+e.key - 1]; if (i !== undefined && !B.removed.has(i)) answer(i); }
      // レベルアップ：1〜4 キーで強化する技を選ぶ（技がすべて最大なら Enter で進む）
      else if (B && B.state === 'levelup' && !e.repeat) {
        const id = team()[+e.key - 1];
        if (id && skillLv(id) < SKILL_MAX) upgradeSkill(id);
        else if (['Enter', ' ', 'z', 'Z'].includes(e.key) && team().every(p => skillLv(p) >= SKILL_MAX)) { e.preventDefault(); upgradeSkill(''); }
      }
      else if (['Enter', ' ', 'z', 'Z'].includes(e.key) && B && !['q', 'levelup'].includes(B.state)) { e.preventDefault(); if (!finishTyping()) battleNext(); }
      return;
    }
    if (UI.screen === 'ending' && ['Enter', ' ', 'z', 'Z'].includes(e.key)) { e.preventDefault(); actions.endingNext(); return; }
    if (UI.screen !== 'world') return;
    // ログを開いているあいだ：上下キーで読み進め、ほかのキーで閉じる
    if (UI.log || UI.help) {
      const el = document.getElementById('log');
      if (['up', 'down'].includes(KEYDIR[e.key])) { e.preventDefault(); if (el) el.scrollTop += KEYDIR[e.key] === 'up' ? -60 : 60; }
      else if (['Enter', ' ', 'z', 'Z', 'x', 'X', 'Escape', 'l', 'L'].includes(e.key)) { e.preventDefault(); if (!e.repeat) UI.help ? actions.raftHelp() : actions.log(); }
      return;
    }
    if (['l', 'L'].includes(e.key) && !UI.shop) { e.preventDefault(); if (!e.repeat) actions.log(); return; }
    if (UI.choice && ['1', '2', '3', '4'].includes(e.key)) { choose(+e.key - 1); return; }
    if (UI.note && /^[1-9]$/.test(e.key)) { const id = opts10(UI.note)[+e.key - 1]; if (id) pick10(id); return; }
    if (['u', 'U', 'Backspace'].includes(e.key) && vkey()) { e.preventDefault(); actions.undo8(); return; }
    if (['c', 'C'].includes(e.key) && two9() && !e.ctrlKey && !e.metaKey) { e.preventDefault(); if (!e.repeat) swap9(); return; }
    if (KEYDIR[e.key]) { e.preventDefault(); if (!busy()) { UI.held = KEYDIR[e.key]; if (!e.repeat) press10(UI.held); } return; }
    if (['Enter', ' ', 'z', 'Z'].includes(e.key)) { e.preventDefault(); if (!e.repeat) action(); return; }
    if (['x', 'X', 'Escape'].includes(e.key)) { e.preventDefault(); if (UI.shop) actions.closeShop(); else actions.menu(); }
  });
  window.addEventListener('keyup', e => { if (KEYDIR[e.key] && UI.held === KEYDIR[e.key]) UI.held = null; });
  window.addEventListener('blur', release);

  render();
  requestAnimationFrame(loop);
  // 動作確認用（アニメーションを待たずに 1 歩進める）
  const debugStep = dir => { if (busy()) return; tryMove(dir); if (UI.move) { UI.move = null; afterStep(); } };
  window.__carbon = { get S() { return S; }, UI, actions, render, startBattle, warp, playScene, step: debugStep, action, v8, v9, undo8, undo9, swap9, mapCanvas, walkAt, events: activeEvents, draw, act: act10, tick: tick10, press: press10 };
})();
