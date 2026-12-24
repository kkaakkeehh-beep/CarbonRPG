// =============================================================
// fire.js — 第 10 章のアクション「火の先まわり」：決まり・面の形・絵
// 決まりの部分は CarbonRPG-story/design/ch10-act-engine.js と同じ。50 ミリ秒ずつ進む
// マスの記号：#岩 .土（厚い氷） g枯れ草（うすい氷） H小屋（氷の子） Kかまど k火の入ったかまど F火 A灰 T旅の人 S開始 w海 c割れかけの氷
// up: 終わったあとに、次へ進む出口の列
// =============================================================
const Fire = (() => {
  const ACT={DT:50,STEP:140,SPREAD:850,ASH:350,WARN:1300,ROOF:4500,WALL:1300,HAND:3600,CRACK:700,STUCK:700,D:[[0,-1],[1,0],[0,1],[-1,0]],
    init(L){const c=L.grid.join('').split(''),W=L.grid[0].length,p=c.indexOf('S');c[p]='.';const age={};c.forEach((v,i)=>{if(v==='F')age[i]=0});return{c,W,age,p,from:p,mv:0,dir:2,t:0,hut:{},end:'',ev:[],hand:0,crack:{},stuck:0,done:c.includes('K')?1e9:0,cold:L.freeze||0,wall:L.wall||ACT.WALL,spread:L.spread||ACT.SPREAD}},
    near(s,i){const W=s.W,x=i%W,o=[];if(x>0)o.push(i-1);if(x<W-1)o.push(i+1);if(i>=W)o.push(i-W);if(i+W<s.c.length)o.push(i+W);return o},
    to(s,d){const[x,y]=ACT.D[d],nx=s.p%s.W+x,ny=(s.p/s.W|0)+y;return nx<0||ny<0||nx>=s.W||ny*s.W>=s.c.length?-1:ny*s.W+nx},
    solid:v=>'#HKkFTw'.includes(v),
    // 火がふれたとき。地面の火（wall）は、屋根に落ちた火より、ずっと速く小屋に回る
    touch(s,i,wall){const v=s.c[i];if(v==='g'){s.c[i]='F';s.age[i]=0}else if(v==='K')ACT.light(s,i);else if(v==='H'&&(s.hut[i]==null||wall)){s.hut[i]=wall?Math.min(s.wall,s.hut[i]??9e9):ACT.ROOF;s.ev.push('roof')}},
    light(s,i){s.c[i]='k';s.ev.push('stove');s.last=i;if(!s.c.includes('K'))s.done=s.t},
    // 空の火。loop のある面では、かまどが全部つくまで、くり返し落ちてくる
    embers(L,s){const o=L.rain.map(([t,x,y])=>({t,i:y*s.W+x}));if(L.loop)for(let n=1;n<12;n++)for(const[t,x,y]of L.rain)if(t>=L.loop[0])o.push({t:t+n*L.loop[1],i:y*s.W+x});return L.loop?o.filter(e=>e.t-ACT.WARN<s.done):o},
    // held：押している向き（なければ -1）。slow：火だけがゆっくりになる倍率
    update(L,s,held,slow=1){if(s.end)return s;const dt=ACT.DT,ft=dt*slow,t0=s.t;s.t+=ft;
      const em=ACT.embers(L,s);for(const e of em)if(e.t>t0&&e.t<=s.t)ACT.touch(s,e.i);
      const go=[];for(const k in s.age){const i=+k,a=s.age[i],b=s.age[i]+=ft;if(a<s.spread&&b>=s.spread)go.push(i);if(b>=s.spread+ACT.ASH){s.c[i]=L.ice?'w':'A';delete s.age[i]}}
      for(const i of go)for(const j of ACT.near(s,i))if(j!==s.p)ACT.touch(s,j,true);
      if(s.hand>0&&(s.hand-=ft)<=0){s.hand=0;s.ev.push('gone')}
      for(const k in s.crack)if(+k!==s.p&&(s.crack[k]-=dt)<=0){delete s.crack[k];s.c[k]='w';s.ev.push('break')}
      if(s.mv>0)s.mv-=dt;
      if(s.mv<=0&&held>=0){s.dir=held;const q=ACT.to(s,held),v=s.c[q];
        if(q>=0&&!ACT.solid(v)){s.from=s.p;s.p=q;s.mv+=ACT.STEP;
          if(v==='g'){if(s.hand>0){s.c[q]='F';s.age[q]=0;s.ev.push('spill')}else{s.c[q]=L.ice?'c':'.';s.ev.push('cut')}}
          if(L.ice&&s.c[q]==='c')s.crack[q]=ACT.CRACK}
        else{s.mv=0;if(L.carry&&v==='k'&&s.hand<ACT.HAND-400){s.hand=ACT.HAND;s.ev.push('take')}else if(v==='K'&&s.hand>0)ACT.light(s,q)}
      }else if(s.mv<0)s.mv=0;
      for(const k in s.hut){if(ACT.near(s,s.p).includes(+k)&&s.mv<ACT.STEP/2){delete s.hut[k];s.ev.push('save')}else if((s.hut[k]-=ft)<=0){s.end='lost';s.lost=+k;return s}}
      if(L.freeze&&s.c.includes('K')&&(s.cold-=ft)<=0){s.end='cold';return s}
      if(L.ice&&s.c[s.p]!=='.'&&!ACT.near(s,s.p).some(j=>!ACT.solid(s.c[j]))){if((s.stuck+=dt)>=ACT.STUCK){s.end='stuck';return s}}else s.stuck=0;
      if(!ACT.embers(L,s).some(e=>e.t>s.t)&&!s.c.includes('F')&&!Object.keys(s.hut).length){if(!s.c.includes('K'))s.end='win';else if(!L.carry)s.end='cold'}return s}
  };
  // rain：空の火が落ちる [時刻, x, y]。はじめの火も、空から落ちてくる
  const STAGES=[
   {up:7,place:'黒い峠',name:'せまい道',grid:["ggggg#ggggg","ggggg#ggggg","ggggg#gggHg","ggggggggggg","ggggggggggg","ggggg#ggggg","ggggg#ggggg","ggSgg#ggggg"],rain:[[1500,0,1],[7000,9,2]]},
   {up:5,place:'黒い峠',name:'三つの小屋',grid:["gggggggggHg","gHggggggggg","##g###g##g#","##g###g##g#","ggggggggggg","gggggHggggg","ggggggggggg","gggggSggggg"],rain:[[1500,0,7],[1500,10,7],[6000,1,1],[8000,9,0],[10500,5,0],[12500,5,5],[15500,1,1],[17500,9,0],[18200,1,1],[19000,5,5]]},
   {up:8,place:'黒い峠',name:'冷えたかまど',grid:["gggg#gggggg","gHgg#gggggg","gggg#ggHggg","ggggggggggg","#gg##.##gg#","ggggggggggg","gggg#gggggg","gHTK#ggggSg"],rain:[[1500,10,0],[6000,7,2],[7500,1,1],[10000,3,5],[12500,1,7],[15000,7,2],[16200,3,6],[17500,1,1],[20000,1,7]]},
   {up:4,place:'茶屋の先',name:'火をもらう',carry:true,freeze:30000,loop:[4000,9000],grid:["g.ggg#ggg..",".k.gg#gg.KT","g.ggg#ggg..","ggggggggggg","ggggggggggg","ggHgg#gg..g","ggggg#g.KTg","gggSg#gg..g"],rain:[[4500,2,5],[8500,8,4],[11500,2,5]]},
   {up:4,place:'茶屋の先',name:'三つのかまど',carry:true,freeze:42000,loop:[4000,11000],grid:["TK.ggggHg..","..ggg#gg.KT","ggHgg#ggg..","##g###g##g#","gg.gggggggg","g.k.ggggggg","gg.ggggHg..","ggggSggg.KT"],rain:[[5000,2,2],[8000,7,6],[10000,5,4],[12500,7,0]]},
   {up:7,place:'燃える氷の海',name:'うすい氷',ice:true,wall:1100,spread:1100,grid:["ggggwwggggg","gHggggggggg","g.gggggggHg","g.ggwwggg.g","g.........g","ggggg.ggggg","gggwgSggwgg","ggggggggggg"],rain:[[1500,0,7],[7000,5,1],[11500,1,1],[14000,9,2]]},
   {up:3,place:'燃える氷の海',name:'青い火の中',ice:true,wall:1100,spread:1100,grid:["wHgggwwwHgg","w.gggwgg..g","g.gggggg..g","g........gg","ggggg.ggggg","wggg......g","ggggSgggg.w","gggggwgggHw"],rain:[[1500,0,6],[7000,10,4],[10500,1,0],[13500,9,7],[16500,8,0],[19500,1,0],[21000,9,7]]}
  ];
  // ================= 絵 =================
  // 1 マス = 40 の大きさで描き、ゲームの 32 ドットに合わせて 0.8 倍する。面は、15×11 のマップの (2, 2) から 11×8
  const T = 40, K = 0.8, OX = 2, OY = 2, W0 = 15, H0 = 11;
  let g = null, ICE = false, still = false;
  const box = (x, y, w, h, c, r = 4) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const tri = (a, c) => { g.fillStyle = c; g.beginPath(); a.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
  const rn = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); };
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const CALM = calm();
  const FC = () => ICE ? ['#3d74ff', '#c4efff'] : ['#ff8a2c', '#ffe27a'];
  function flame(x, y, r, c = FC()[0], i = FC()[1]) {
    for (const [k, q] of [[c, 1], [i, .55]]) { g.fillStyle = k; g.beginPath(); g.moveTo(x, y - r * 1.5 * q); g.quadraticCurveTo(x + r * 1.2 * q, y - r * .1, x + r * .7 * q, y + r * .6 * q); g.quadraticCurveTo(x, y + r * 1.05 * q, x - r * .7 * q, y + r * .6 * q); g.quadraticCurveTo(x - r * 1.2 * q, y - r * .1, x, y - r * 1.5 * q); g.fill(); }
  }
  const fires = (i, x, y, t) => { const f = Math.sin(t / 90 + i * 2), X = x * T + 20, Y = y * T + 20; flame(X - 9, Y + 5 + f, 9 + f); flame(X + 9, Y + 6 - f, 8 - f); flame(X, Y + 1, 13 + f * 1.6); };
  // 1 マス。lost: 間に合わなかった小屋・'warm' / 'cold': 旅の人のようす
  function cell(v, x, y, i, t, hot, lost) {
    const X = x * T, Y = y * T, cx = X + T / 2, cy = Y + T / 2;
    if (ICE) return iceCell(v, X, Y, cx, cy, i, t, hot, lost);
    g.fillStyle = v === 'A' ? '#25232c' : v === '#' ? '#15171f' : '#4e3f33'; g.fillRect(X, Y, T, T);
    if (v === '#') { box(X + 1, Y + 5, T - 2, T - 6, '#2c303d', 9); box(X + 4, Y + 4, T - 9, T - 17, '#434959', 8); g.fillStyle = '#5d6579'; g.fillRect(X + 10, Y + 9, 13, 2); g.fillRect(X + 16, Y + 15, 10, 2); }
    if (v === '.') for (let k = 0; k < 4; k++) dot(X + 6 + rn(i, k) * 28, Y + 6 + rn(i, k + 9) * 28, 1.5, '#7b6750');
    if (v === 'A') for (let k = 0; k < 5; k++) dot(X + 5 + rn(i, k) * 30, Y + 5 + rn(i, k + 9) * 30, 1.7, k % 2 ? '#4a4750' : '#3a3740');
    if (v === 'g' || v === 'F') {
      const b = v === 'F'; g.fillStyle = b ? '#5a2412' : hot ? '#7d4a22' : rn(i, 40) > .5 ? '#857040' : '#8b7543'; g.fillRect(X, Y, T, T); g.lineWidth = 2; g.lineCap = 'round';
      for (let k = 0; k < 5; k++) { const a = X + 7 + (k % 2) * 17 + rn(i, k) * 8, q = Y + 14 + k * 5.4; for (let n = -1; n < 2; n++) { g.strokeStyle = b ? '#2f140c' : hot ? (n ? '#ff9a3c' : '#ffc46a') : n ? '#b2944c' : '#dcc278'; g.beginPath(); g.moveTo(a, q); g.quadraticCurveTo(a + n * 1.5, q - 6, a + n * 5, q - (n ? 9 : 12)); g.stroke(); } }
      if (b && !still) fires(i, x, y, t);
    }
    if (v === 'T') {
      const warm = lost === 'warm', sh = warm || CALM ? 0 : Math.sin(t / 35) * 1.1;
      Sprites.drawChar(g, 'tabi', X + sh, Y, T);
      g.font = 'bold 11px sans-serif'; g.textAlign = 'center';
      if (warm) { g.fillStyle = '#ffd98a'; g.fillText(tr('ほっ'), cx, Y + 1); }
      else { g.strokeStyle = '#cfe4ff'; g.lineWidth = 1.6; for (const k of [-1, 1]) for (const n of [0, 1]) { g.beginPath(); g.arc(cx + k * (14 + n * 4) + sh, cy, 5, k < 0 ? 2.4 : -.75, k < 0 ? 3.9 : .75); g.stroke(); } }
    }
    if (v === 'H') {
      if (lost) { flame(cx - 10, cy - 2, 13); flame(cx + 11, cy - 2, 12); }
      box(X + 6, Y + 17, 28, 20, '#b98a5a', 2); tri([[X + 1, Y + 19], [cx, Y + 3], [X + 39, Y + 19]], '#8c3f3a'); box(cx - 5, Y + 24, 10, 13, '#4a3020', 2);
      if (lost) flame(cx, cy - 3, 12 + Math.sin(t / 80) * 2); else zzz(X + 32, Y + 10, i, t);
    }
    if (v === 'K' || v === 'k') {
      const f = v === 'k';
      if (f) { const r = g.createRadialGradient(cx, cy, 4, cx, cy, 34); r.addColorStop(0, 'rgba(255,180,80,.55)'); r.addColorStop(1, 'rgba(255,180,80,0)'); g.fillStyle = r; g.fillRect(X - T, Y - T, T * 3, T * 3); }
      box(X + 4, Y + 8, 32, 29, '#a65a40', 6); box(X + 4, Y + 6, 32, 7, '#c67a58', 3); box(X + 11, Y + 18, 18, 16, '#1c1210', 8);
      if (f) flame(cx, Y + 27, 6.5 + Math.sin(t / 90)); else for (const k of [14, 20, 26]) box(X + k - 3, Y + 29, 7, 3, '#6b6460', 1);
    }
  }
  function zzz(x, y, i, t) { g.fillStyle = '#e8f2ff'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; for (let k = 0; k < 2; k++) { const q = (t / 1800 + k * .5 + i * .13) % 1; g.globalAlpha = 1 - q; g.fillText('z', x + q * 5, y - q * 9); g.globalAlpha = 1; } }
  function iceCell(v, X, Y, cx, cy, i, t, hot, lost) {
    const crack = (c, w, n) => { g.strokeStyle = c; g.lineWidth = w; for (let k = 0; k < n; k++) { const a = rn(i, k) * 6.28; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9); g.lineTo(cx + Math.cos(a + .5) * 19, cy + Math.sin(a + .5) * 19); g.stroke(); } };
    if (v === 'w') { g.fillStyle = '#0d2a4a'; g.fillRect(X, Y, T, T); g.strokeStyle = '#1f4a74'; g.lineWidth = 2; for (const k of [0, 1]) { const x = X + 8 + rn(i, k) * 14, y = Y + 12 + k * 15; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 5, y - 4, x + 10, y); g.stroke(); } return; }
    if (v === '.') { g.fillStyle = '#c3d6e2'; g.fillRect(X, Y, T, T); g.fillStyle = '#dfeaf1'; for (let k = 0; k < 3; k++) g.fillRect(X + 4 + rn(i, k) * 22, Y + 5 + rn(i, k + 5) * 27, 9, 2); return; }
    if ('gFc'.includes(v)) {
      g.fillStyle = '#0d2a4a'; g.fillRect(X, Y, T, T); box(X + 1.5, Y + 1.5, T - 3, T - 3, v === 'F' ? '#2c4fa8' : hot ? '#5d8df0' : v === 'c' ? '#3f7196' : '#4d86ab', 5);
      g.fillStyle = hot ? '#a9ccff' : '#79aecb'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(X + 8 + rn(i, k) * 24, Y + 8 + rn(i, k + 7) * 24, 1.6 + rn(i, k + 3) * 2.2, 0, 7); g.fill(); }
      if (v === 'c') crack('#dff4ff', 2, 4); else crack('rgba(200,230,245,.35)', 1, 1);
      if (v === 'F' && !still) fires(i, X / T, Y / T, t);
      return;
    }
    if (v === 'H') {
      g.fillStyle = '#2f6488'; g.fillRect(X, Y, T, T); box(X + 3, Y + 3, T - 6, T - 6, 'rgba(170,220,245,.55)', 9);
      const up = lost === true;
      dot(cx, cy - 3, 8, '#5a4632'); dot(cx, cy - 2, 7, '#ffe3cc'); g.fillStyle = '#5a4632'; g.beginPath(); g.arc(cx, cy - 4, 7.2, Math.PI, 0); g.fill(); box(cx - 8, cy + 4, 16, 9, '#8fb7a6', 5);
      g.strokeStyle = '#4a3626'; g.lineWidth = 1.4; for (const k of [-3, 3]) { if (up) dot(cx + k, cy - 1, 1.5, '#1a2433'); else { g.beginPath(); g.arc(cx + k, cy - 1.5, 1.8, .2, 2.9); g.stroke(); } }
      g.strokeStyle = 'rgba(235,250,255,.9)'; g.lineWidth = 2; g.beginPath(); g.roundRect(X + 3, Y + 3, T - 6, T - 6, 9); g.stroke(); g.beginPath(); g.moveTo(X + 9, Y + 14); g.lineTo(X + 15, Y + 8); g.stroke();
      if (!up) zzz(X + 33, Y + 9, i, t);
    }
  }
  // 地面は、変わったマスだけ描きなおす
  let BG = null, bg = null, keys = [];
  function ground(s, hot) {
    const w = s.W, h = s.c.length / w;
    if (!BG) { BG = document.createElement('canvas'); BG.width = 11 * T * K; BG.height = 8 * T * K; bg = BG.getContext('2d'); bg.setTransform(K, 0, 0, K, 0, 0); }
    const o = g; g = bg; still = true;
    s.c.forEach((v, i) => { const u = '#.AgFcw'.includes(v) ? v : '.', hh = hot.has(i), k = u + ICE + hh; if (keys[i] !== k) { keys[i] = k; cell(u, i % w, i / w | 0, i, 0, hh); } });
    still = false; g = o; g.drawImage(BG, 0, 0, w * T, h * T);
  }
  const ringAt = (x, y, q, c, rr = 23) => { g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.stroke(); g.strokeStyle = c; g.beginPath(); g.arc(x, y, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, q)); g.stroke(); };
  // 面ぜんたい。o: { px, py, hero(g, x, y, size), em, dark }
  function board(s, t, o = {}) {
    const w = s.W, hot = new Set(), { px, py, em = [] } = o, at = i => [i % w * T + 20, (i / w | 0) * T + 20];
    s.c.forEach((v, i) => { if (v === 'F') for (const j of ACT.near(s, i)) if (s.c[j] === 'g') hot.add(j); });
    const one = (v, i) => cell(v, i % w, i / w | 0, i, t, hot.has(i), v === 'T' ? (ACT.near(s, i).some(j => s.c[j] === 'k') ? 'warm' : 'cold') : s.end === 'lost' && s.lost === i);
    if (o.fig) s.c.forEach((v, i) => { if (!'Kk'.includes(v)) one(v, i); });
    else { ground(s, hot); s.c.forEach((v, i) => { if (v === 'F') fires(i, i % w, i / w | 0, t); else if ('HT'.includes(v)) one(v, i); }); }
    s.c.forEach((v, i) => { if ('Kk'.includes(v)) one(v, i); });
    if (px != null) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(px * T + 20, py * T + 36, 12, 4, 0, 0, 7); g.fill(); o.hero(g, px * T, py * T - (s.mv > 0 ? Math.abs(Math.sin(s.mv / ACT.STEP * Math.PI)) * 3 : 0), T); }
    if (px != null && s.hand > 0) flame(px * T + 34, py * T + 14, 5 + s.hand / ACT.HAND * 7 + Math.sin(t / 70));
    if (o.dark) night(s, t, px, py, em);
    if (px != null && s.hand > 0) { const q = s.hand / ACT.HAND; ringAt(px * T + 20, py * T + 20, q, q < .35 ? '#ff5a4a' : '#ffb04a', 22); }
    if (s.cold > 0 && s.frz && !s.end) s.c.forEach((v, i) => { if (v === 'T' && ACT.near(s, i).some(j => s.c[j] === 'K')) ringAt(...at(i), s.cold / s.frz, s.cold / s.frz < .3 ? '#ff5a4a' : '#8fd0ff', 19); });
    for (const k in s.hut) { const [x, y] = at(+k), q = Math.min(1, s.hut[k] / ACT.ROOF); flame(x - 7, y - 9, 8 + Math.sin(t / 80)); flame(x + 7, y - 8, 7 - Math.sin(t / 80)); ringAt(x, y, q, q < .4 ? '#ff5a4a' : '#ffd76a'); }
    // 落ちてくる火と、落ちる場所の「！」
    for (const e of em) {
      const [x, y] = at(e.i), q = e.q; g.fillStyle = `rgba(0,0,0,${.2 + q * .35})`; g.beginPath(); g.ellipse(x, y + 8, 6 + q * 12, 3 + q * 5, 0, 0, 7); g.fill();
      const top = -OY * T + 18, ey = top + (y - top) * q * q;
      for (let k = 5; k > 0; k--) { g.globalAlpha = .5 - k * .08; dot(x + Math.sin(t / 60 + k) * 2, ey - k * 9 * q, 9 - k * 1.2, ICE ? '#5f9bff' : '#ff9a3c'); g.globalAlpha = 1; }
      flame(x, ey, 11);
      if (CALM || Math.sin(t / 70) > -.3) { const my = Math.max(-8, y - 26); tri([[x - 13, my + 9], [x, my - 13], [x + 13, my + 9]], '#1a2030'); tri([[x - 10, my + 7], [x, my - 9], [x + 10, my + 7]], '#ffd23c'); g.fillStyle = '#8a1f10'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText('!', x, my + 6); }
    }
  }
  // 夜の暗さ。火と人のまわりだけ明るい
  let NT = null, LT, GO, GB;
  const spot = c => { const o = document.createElement('canvas'); o.width = o.height = 96; const n = o.getContext('2d'), q = n.createRadialGradient(48, 48, 6, 48, 48, 48); q.addColorStop(0, `rgba(${c},1)`); q.addColorStop(1, `rgba(${c},0)`); n.fillStyle = q; n.fillRect(0, 0, 96, 96); return o; };
  function night(s, t, px, py, em) {
    const w = W0 * T, h = H0 * T, k = .25, dx = OX * T, dy = OY * T;
    if (!NT) { NT = document.createElement('canvas'); NT.width = w * k; NT.height = h * k; LT = spot('0,0,0'); GO = spot('255,120,30'); GB = spot('60,130,255'); }
    const n = NT.getContext('2d'); n.setTransform(k, 0, 0, k, dx * k, dy * k); n.globalAlpha = 1; n.globalCompositeOperation = 'source-over'; n.clearRect(-dx, -dy, w, h); n.fillStyle = 'rgba(12,14,52,.36)'; n.fillRect(-dx, -dy, w, h); n.globalCompositeOperation = 'destination-out';
    const lit = (x, y, r, a) => { n.globalAlpha = a; n.drawImage(LT, x - r, y - r, r * 2, r * 2); }, at = i => [i % s.W * T + 20, (i / s.W | 0) * T + 20], glow = [];
    if (px != null) lit(px * T + 20, py * T + 18, s.hand > 0 ? 120 : 74, .85);
    s.c.forEach((v, i) => { const [x, y] = at(i); if (v === 'F') { lit(x, y, 78 + Math.sin(t / 110 + i) * 5, .62); glow.push([x, y, 52, .16]); } else if (v === 'k') { lit(x, y, 125, .95); glow.push([x, y, 95, .32]); } else if (v === 'H') lit(x, y, s.hut[i] != null ? 90 : 36, .75); else if (v === 'K' || v === 'T') lit(x, y, 34, .6); });
    for (const e of em) lit(...at(e.i), 30 + e.q * 45, e.q);
    g.drawImage(NT, -dx, -dy, w, h); g.globalCompositeOperation = 'lighter';
    for (const [x, y, r, a] of glow) { g.globalAlpha = a; g.drawImage(ICE && a < .3 ? GB : GO, x - r, y - r, r * 2, r * 2); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  // 燃えている空（マップのいちばん上の 1 行）
  function sky(c, t, ice, w = W0) {
    const o = g, H = 34; g = c; const a = g.createLinearGradient(0, 0, 0, H);
    a.addColorStop(0, ice ? '#1f55c8' : '#c8401c'); a.addColorStop(.55, ice ? '#1c2f6a' : '#5a2230'); a.addColorStop(1, '#1c1a2a'); g.fillStyle = a; g.fillRect(0, 0, w * 32, 32);
    g.save(); g.beginPath(); g.rect(0, 0, w * 32, 32); g.clip();
    for (let i = 0; i < w * 2; i++) { g.save(); g.translate(i * 16 + 8, 0); g.scale(1, -1); flame(0, -5, 6 + rn(i, 3) * 5 + (CALM ? 0 : Math.sin(t / 160 + i * 1.7) * 1.6), ...(ice ? ['#3d74ff', '#a9e2ff'] : ['#ff7a2c', '#ffd76a'])); g.restore(); }
    g.restore(); g = o;
  }
  // ---- 動いているあいだの、しるしと言葉 ----
  let tr = x => x;
  const label = (s, X, Y, f, c) => { g.font = `bold ${f}px sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = '#1a2030'; const w = g.measureText(s).width / 2 + 5; X = Math.min((W0 - OX) * T - w, Math.max(w - OX * T, X)); g.strokeText(s, X, Y); g.fillStyle = c; g.fillText(s, X, Y); };
  // R: 動かしている面 { L, s, on, tEnd, acc, slow, sparks, pops, shake, bub, bubT, banner:[大きい字, 小さい字] }
  function scene(c, R, t, hero, tt) {
    const { L, s } = R, W = s.W, ac = R.on && !s.end ? R.acc : 0, q = Math.max(0, s.mv - ac) / ACT.STEP;
    const x = s.p % W + (s.from % W - s.p % W) * q, y = (s.p / W | 0) + ((s.from / W | 0) - (s.p / W | 0)) * q, em = falling(R);
    tr = tt; ICE = !!L.ice; g = c;
    if (R.keysOf !== R) { R.keysOf = R; keys = []; }
    const sx = R.shake && !CALM ? Math.sin(t / 14) * R.shake / 60 : 0;
    c.save(); c.translate(OX * 32 + sx, OY * 32); c.scale(K, K);
    board(s, t, { px: x, py: y, hero, em, dark: true });
    if (!CALM) s.c.forEach((v, i) => { if (v === 'F' && Math.random() < .05) R.sparks.push([i % W * T + 20 + Math.random() * 20 - 10, (i / W | 0) * T + 10, 1, ICE ? '#9fd0ff' : '#ffc46a', 0, -.9]); });
    R.sparks = R.sparks.filter(p => (p[0] += p[4], p[1] += p[5], p[5] !== -.9 && (p[5] += .12), p[2] -= .025) > 0);
    for (const p of R.sparks) { g.globalAlpha = p[2]; dot(p[0], p[1], 1.9, p[3]); g.globalAlpha = 1; }
    if (R.on && !s.end && s.c.includes('K')) s.c.forEach((v, i) => {
      const yy = (i / W | 0) * T - 3 + (CALM ? 0 : Math.sin(t / 200) * 2);
      if (v === 'K' && (!L.carry || s.hand > 0)) label(tr('ここへ火を'), i % W * T + 20, yy, 13, '#9fd8ff'); else if (v === 'k' && L.carry && s.hand <= 0) label(tr('火をもらう'), i % W * T + 20, yy, 13, '#ffd98a');
    });
    if (!s.end) for (const k in s.hut) label(tr('となりへ走れ！'), k % W * T + 20, Math.max(-20, (k / W | 0) * T - 22), 16, '#ffe3a3');
    for (const p of R.pops) { g.globalAlpha = Math.min(1, p.a); label(tr(p.t), p.x, Math.max(18, p.y - (1 - p.a) * 18), 18, '#fff3c8'); g.globalAlpha = 1; }
    const mid = W * T / 2;
    if (R.bubT > 0 && R.on && !s.end) { g.font = 'bold 17px sans-serif'; const w = g.measureText(R.bub).width + 24; box(mid - w / 2, -OY * T + 6, w, 32, 'rgba(16,24,40,.92)', 8); g.fillStyle = '#dff0ff'; g.textAlign = 'center'; g.fillText(R.bub, mid, -OY * T + 28); }
    if (R.banner) {
      const [a, ...b] = R.banner, h = 48 + b.length * 27, y0 = 160 - h / 2;
      g.globalAlpha = s.end ? Math.min(1, (t - R.tEnd) / 300) : 1; g.font = 'bold 24px sans-serif'; let w = g.measureText(a).width; g.font = '18px sans-serif'; for (const l of b) w = Math.max(w, g.measureText(l).width);
      w = Math.min(W0 * T - 12, Math.max(280, w + 36)); box(mid - w / 2, y0, w, h, 'rgba(16,24,40,.93)', 10); g.textAlign = 'center'; g.fillStyle = '#ffe3a3'; g.font = 'bold 24px sans-serif'; g.fillText(a, mid, y0 + 33, w - 16);
      g.font = '18px sans-serif'; b.forEach((l, i) => { g.fillStyle = i === b.length - 1 ? '#8fd3ff' : '#d3dcea'; g.fillText(l, mid, y0 + 62 + i * 27, w - 16); }); g.globalAlpha = 1;
    }
    c.restore();
  }
  // もうすぐ落ちてくる火（落ちる場所と、どこまで近づいたか）
  const falling = R => { const s = R.s, now = s.t + (R.on && !s.end ? R.acc * R.slow : 0); return R.on ? ACT.embers(R.L, s).filter(e => now >= e.t - ACT.WARN && s.t < e.t).map(e => ({ i: e.i, t: e.t, q: Math.min(1, 1 - (e.t - now) / ACT.WARN) })) : []; };
  // 終わったあとの面（ふつうに歩くとき）。cells: 終わったときの形
  let restKey = '';
  function rest(c, L, cells, t, tt) {
    const s = ACT.init(L); if (cells && cells.length === s.c.length) s.c = [...cells]; else if (!L.ice) s.c = s.c.map(v => v === 'K' ? 'k' : v);
    if (L.ice) s.c = s.c.map(v => v === 'w' || v === 'c' ? 'g' : v);
    tr = tt; ICE = !!L.ice; g = c; if (restKey !== L.name) { restKey = L.name; keys = []; }
    c.save(); c.translate(OX * 32, OY * 32); c.scale(K, K); board(s, t); c.restore();
  }
  // 説明の絵（4×2 マス）。gr: 形、o: { px, py, dir, hand, hut, cold, em }
  function fig(c, gr, o, ice, hero, tt) {
    tr = tt; ICE = ice; g = c; c.save(); c.scale(c.canvas.width / (4 * T), c.canvas.width / (4 * T));
    board({ W: 4, p: 0, mv: 0, end: '', hut: o.hut || {}, hand: o.hand || 0, cold: o.cold || 0, frz: 1, c: gr.join('').split('') }, 300, { fig: true, px: o.px, py: o.py, hero, em: o.em || [] });
    c.restore();
  }
  // マップの形（15×11）。いちばん上は燃える空、上と下の岩に出入口。中の 11×8 が、面
  function grid(L) {
    const [ro, go] = L.ice ? ['浮', '凍'] : ['黒', '枯'], S = start(L), side = n => ro.repeat(n), row = (x) => [...Array(W0)].map((_, i) => i === x ? go : ro).join('');
    return ['空'.repeat(W0), row(L.up + OX), ...L.grid.map(r => side(OX) + [...r].map(v => '#HKkFT'.includes(v) ? ro : go).join('') + side(OX)), row(S[0])];
  }
  const start = L => { const i = L.grid.join('').indexOf('S'), W = L.grid[0].length; return [i % W + OX, (i / W | 0) + OY]; };
  const place = (s, i) => { const x = i % s.W, y = i / s.W | 0, H = s.c.length / s.W, a = x < s.W * .36 ? '左' : x >= s.W * .64 ? '右' : '', b = y < H * .36 ? '上' : y >= H * .64 ? '下' : ''; return a && b ? a + b : a || b ? (a || b) + 'のほう' : 'まん中'; };

  // ---- 絵つきの「歩き方」：場所ごとに 4 枚。[形, 絵の設定, 説明] ----
  const RULES = {
    '黒い峠': [
      [['Fg.g', 'gg.g'], { px: 2, py: 1, dir: 'down' }, '歩いた所の枯れ草は、土になる。火は、土を通れない。'],
      [['gggg', 'gggg'], { em: [{ i: 6, q: 0.8 }] }, '「！」の所に、空から火が落ちてくる。草に落ちると、燃えひろがる。'],
      [['.gg.', '.H..'], { px: 2, py: 1, dir: 'left', hut: { 5: 2900 } }, '屋根に落ちたら、黄色い輪がなくなる前に、小屋のとなりへ走る。着けば、はたいて消せる。'],
      [['ggFK', 'H.gg'], {}, 'かまどがある所では、かまどに火を届ける。全部止めると、旅の人がこごえてしまう。']],
    '茶屋の先': [
      [['..gg', '.k.g'], { px: 2, py: 1, dir: 'left', hand: 3400 }, '火の入ったかまどに向かって押すと、火をもらえる。だいだいの輪がなくなると、消える。'],
      [['.TK.', '....'], { px: 3, py: 0, dir: 'left', hand: 1300, cold: 0.55 }, '冷えたかまどに向かって押すと、火がつく。青い輪がなくなる前に、全部つける。'],
      [['gF.g', 'gg.g'], { px: 1, py: 0, dir: 'left', hand: 2400 }, '火を持って草に入ると、草が燃える。先に歩いて、土の道を作っておく。'],
      [['.gg.', '.H..'], { px: 2, py: 1, dir: 'left', hut: { 5: 2900 } }, '小屋に火が落ちたら、となりへ走って消す。これは、黒い峠と同じ。']],
    '燃える氷の海': [
      [['gwcg', 'gggg'], { px: 3, py: 0, dir: 'right' }, 'うすい氷は、走ったあと、割れて海になる。火は海を渡れない。でも、自分も戻れない。'],
      [['....', 'gg.g'], { px: 2, py: 0, dir: 'down' }, '白くて厚い氷は、割れない。燃えない。ここへ帰ってくる。'],
      [['Fg.g', 'gg.g'], {}, 'うすい氷は、青い火で燃える。燃えたあとも、海になる。'],
      [['.gg.', '.H..'], { px: 2, py: 1, dir: 'left', hut: { 5: 2900 } }, '眠っている子に火がついたら、輪がなくなる前に、となりへ走って消す。']],
  };

  // ================= 仕掛け 1「ちがいは、ひとつだけ」 =================
  // 瓶は 4 けたの文字：中身（0 鉄・1 銅）、空気（0 ふつう・1 窒素だけ）、熱（0 熱する・1 熱しない）、量るとき（0 ふたをあけて・1 したまま）
  const JAR = (() => {
    const L = { shelf: ['0100', '0010', '1100', '1011'], want: [3, 1, 2], k: 2 };
    const all = Array.from({ length: 16 }, (_, i) => i.toString(2).padStart(4, '0'));
    const up = j => j.slice(1) === '000';                                  // 重くなるか
    const diff = (a, b) => [0, 1, 2, 3].filter(i => a[i] !== b[i]);
    // 2 本をくらべて言えること。ちがいが 1 つで、結果もちがうときだけ（中身は、両方とも重くなったときだけ）
    function judge(a, b) {
      const d = diff(a, b); if (!d.length) return { res: 'same' }; if (d.length > 1) return { res: 'many', d };
      const i = d[0], u = up(a), v = up(b);
      return { res: (i ? u !== v : u && v) ? 'ok' : 'none', i };
    }
    const FAC = [['中身', '鉄', '銅'], ['空気', 'ふつうの空気', '窒素だけ'], ['熱', '熱する', '熱しない'], ['量るとき', 'ふたをあけて', 'ふたをしたまま']];
    const SAY = {
      0: ['', '鉄でも、銅でも、重くなる。……鉄だけの話じゃない'],
      1: ['窒素だけでは、起こらない', '窒素だけの瓶では、火がつかない。……蔵番さんたちじゃない。空気の、残りのほうだ'],
      2: ['熱くしないと、はじまらない', 'ちがうのは、熱だけ。……熱は、きっかけだ'],
      3: ['重さは、外から入ってくる', 'あけたら、重くなった。……出ていったんじゃない。入ってきたんだ'],
    };
    return { ...L, all, up, diff, judge, FAC, SAY };
  })();
  // 瓶の絵。hot: 熱かったことを思い出したとき（シーン 8）の湯気
  function jar(c, j, x, y, k = 1, o = {}) {
    const p = g; g = c; g.save(); g.translate(x, y); g.scale(k, k); const w = 38, h = 48, b = 30, u = o.burnt != null ? o.burnt : JAR.up(j);
    g.fillStyle = 'rgba(180,220,240,.16)'; g.strokeStyle = '#cfe9f7'; g.lineWidth = 2; g.beginPath(); g.roundRect(-w / 2, b - h, w, h, 7); g.fill(); g.stroke();
    for (let i = 0; i < 11; i++) { const px = -w / 2 + 6 + (i * 13) % (w - 11), py = b - h + 7 + (i * 17) % (h - 20), red = j[1] === '0' && i % 5 === 2; if (!(red && o.burnt)) dot(px, py, 2.2, red ? '#ff8d8d' : '#7db4ff'); }
    for (let i = 0; i < 4; i++) dot(-9 + i * 6, b - 5 - (i % 2) * 3, 3.6, j[0] === '0' ? (u ? '#6b4a44' : '#a9b1ba') : (u ? '#3a3230' : '#d98a55'));
    if (j[3] === '1') box(-w / 2 - 2, b - h - 6, w + 4, 7, '#8a5a30', 2); else { g.save(); g.translate(w / 2 + 2, b - h - 3); g.rotate(.6); box(-8, -7, w * .8, 6, '#8a5a30', 2); g.restore(); }
    if (j[2] === '0' && !o.noFire) for (const f of [-7, 0, 7]) flame(f, b + 9, 4, '#ff8a2c', '#ffe27a');
    if (o.hot) for (const f of [-13, 0, 13]) { g.strokeStyle = '#ffb46a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(f, b - h - 12); g.bezierCurveTo(f - 6, b - h - 18, f + 6, b - h - 22, f, b - h - 29); g.stroke(); }
    g.restore(); g = p;
  }

  return { ACT, STAGES, RULES, JAR, OX, OY, T, W: W0, H: H0, grid, start, place, falling, scene, sky, rest, fig, jar };
})();
