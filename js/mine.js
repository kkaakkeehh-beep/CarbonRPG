// =============================================================
// mine.js — 第 9 章「窒素の抜ける坑道」の 2 つの仕掛け（決まり・全探索・配置・絵）
// LAMP: ふたつの灯（カーボとボーカ）/ LINE: つなぐ列（カーボ）
// 設計図は CarbonRPG-story/design/ch9.html。search は tests.html が、どこからでも解けることを確かめるのに使う
// =============================================================
const Mine=(()=>{
const DIR=[[0,-1],[1,0],[0,1],[-1,0]];
// ================= 仕掛け 1：ふたつの灯 =================
// grid: '#' 壁 / '.' 床 / 'S' 入口（風の来る所。いつも風がある） / 'O' 縦穴（風の出口） / 'E' 奥の戸口（いつも風がある）
//       'a'〜'c' と 'A'〜'C' は同じ色の戸。小文字があいているとき、大文字は閉まっている
// K: 灯のもつ歩数。風のない所にいる人の灯は、どちらかが 1 歩あるくたびに 1 ずつ減り、0 で消える
// 状態 s: {p:[カーボ,ボーカ], l:[灯,灯], d: 戸}（場所は y*幅+x）
const LAMP=(()=>{
  function prep(L){if(L._)return L._;const W=L.grid[0].length,g=L.grid.join(''),N=g.length,D=[-W,1,W,-1];
    const col=[...g].map(c=>/[a-d]/i.test(c)?'abcd'.indexOf(c.toLowerCase()):-1),up=[...g].map(c=>/[A-D]/.test(c));
    return L._={W,N,g,D,col,up,S:g.indexOf('S'),O:g.indexOf('O'),nc:Math.max(...col)+1,w:[]}}
  const open=(e,d,c)=>c>=0&&c<e.N&&e.g[c]!=='#'&&(e.col[c]<0||!!(d>>e.col[c]&1)===e.up[c]);
  // 風：入口 S から縦穴 O まで、引き返さずに通りぬけられる道の上だけに流れる
  function wind(L,d){const e=prep(L);if(e.w[d])return e.w[d];const w=new Uint8Array(e.N),num=new Int32Array(e.N),low=new Int32Array(e.N),st=[];let t=0;
    const adj=v=>{const r=e.D.map(x=>v+x).filter(c=>open(e,d,c));if(v===e.S)r.unshift(e.O);if(v===e.O)r.push(e.S);return r};
    const go=(v,p)=>{num[v]=low[v]=++t;for(const u of adj(v)){if(u===p){p=-1;continue}
      if(!num[u]){const k=st.length;st.push([v,u]);go(u,v);low[v]=Math.min(low[v],low[u]);
        if(low[u]>=num[v]){const c=st.splice(k),s=new Set(c.flat());if(s.has(e.S)&&s.has(e.O)&&s.size>2)s.forEach(x=>w[x]=1)}}
      else if(num[u]<num[v]){st.push([v,u]);low[v]=Math.min(low[v],num[u])}}};
    go(e.S,-1);for(let c=0;c<e.N;c++)if(e.g[c]==='S'||e.g[c]==='E')w[c]=1;return e.w[d]=w}
  const init=L=>{const e=prep(L);return{p:[e.S,e.S],l:[L.K,L.K],d:0}};
  const safe=(L,s)=>{const w=wind(L,s.d);return!!(w[s.p[0]]&&w[s.p[1]])};
  const won=(L,s)=>{const e=prep(L);return e.g[s.p[0]]==='E'&&e.g[s.p[1]]==='E'};
  function step(L,s,i,d){const e=prep(L),n=s.p[i]+e.D[d];if(!open(e,s.d,n))return null;
    const p=[...s.p];p[i]=n;const w=wind(L,s.d),l=p.map((c,j)=>w[c]?L.K:s.l[j]-1);return{s:{p,l,d:s.d},out:l[0]<=0||l[1]<=0}}
  // 向き d の戸を動かす。同じ色の戸口に人がいるあいだは、動かせない
  function turn(L,s,i,d){const e=prep(L),n=s.p[i]+e.D[d];if(n<0||n>=e.N||e.col[n]<0)return null;const k=e.col[n];
    if(s.p.some(c=>e.col[c]===k))return{busy:true};const nd=s.d^1<<k,w=wind(L,nd);return{k,s:{p:[...s.p],l:s.l.map((v,j)=>w[s.p[j]]?L.K:v),d:nd}}}
  // 全探索。1 歩を 1、戸を動かすのを wt と数えて、いちばん安い道を探す
  function search(L,wt=6,cap=3e6,quick=false){const e=prep(L),id=[],fl=[];for(let c=0;c<e.N;c++){id[c]=-1;if(e.g[c]!=='#'){id[c]=fl.length;fl.push(c)}}
    const n=fl.length,K=L.K+1,tot=n*n*K*K<<e.nc;if(tot>4e7)return null;
    const enc=s=>(((s.d*K+s.l[0])*K+s.l[1])*n+id[s.p[0]])*n+id[s.p[1]];
    const dec=u=>{const b=u%n;u=(u-b)/n;const a=u%n;u=(u-a)/n;const y=u%K;u=(u-y)/K;const x=u%K;return{p:[fl[a],fl[b]],l:[x,y],d:(u-x)/K}};
    const D=new Int32Array(tot).fill(-1),F=new Int32Array(tot),H=new Uint8Array(tot),B=[[]],S=[],ed=[],goal=[],blk=[];
    const put=(u,c,f,h)=>{if(D[u]<0||D[u]>c){if(D[u]<0)S.push(u);D[u]=c;F[u]=f;H[u]=h;(B[c]||(B[c]=[])).push(u)}};put(enc(init(L)),0,-1,0);
    for(let c=0;c<B.length&&!(quick&&goal.length);c++)for(const u of B[c]||[]){if(D[u]!==c)continue;const s=dec(u);if(won(L,s)){goal.push(u);if(quick)break;continue}if(S.length>cap)return null;let bl=false;
      for(let i=0;i<2;i++)for(let d=0;d<4;d++){const r=step(L,s,i,d);if(r){if(r.out)bl=true;else{const v=enc(r.s);if(!quick)ed.push(u,v);put(v,c+1,u,i*8+d)}}
        const t=turn(L,s,i,d);if(t&&t.s){const v=enc(t.s);if(!quick)ed.push(u,v);put(v,c+wt,u,i*8+4+d)}}if(bl)blk.push(u)}
    if(!goal.length)return{best:Infinity,states:S.length};
    const rev=new Map();if(!quick)for(let i=0;i<ed.length;i+=2){const a=rev.get(ed[i+1]);a?a.push(ed[i]):rev.set(ed[i+1],[ed[i]])}
    const flood=q=>{const ok=new Set(q);q=[...q];while(q.length)for(const p of rev.get(q.pop())||[])if(!ok.has(p)){ok.add(p);q.push(p)}return ok};
    const ok=flood(goal),ok2=flood([...goal,...blk]);let dead=0,stuck=0;if(!quick)for(const u of S){if(!ok.has(u)&&safe(L,dec(u)))dead++;if(!ok2.has(u))stuck++}
    const way=[];for(let u=goal[0];F[u]>=0;u=F[u])way.unshift(H[u]);
    let s=init(L),sw=0,turns=0,dark=0,cut=0,lowest=L.K,pw=-1;for(const h of way){const i=h>>3,d=h&3,w0=wind(L,s.d);if(pw>=0&&pw!==i)sw++;pw=i;
      if(h&4){turns++;s=turn(L,s,i,d).s;const w=wind(L,s.d);if(w0[s.p[1-i]]&&!w[s.p[1-i]])cut++}else{s=step(L,s,i,d).s;if(s.l[1-i]<L.K)dark++;lowest=Math.min(lowest,...s.l)}}
    return{best:D[goal[0]],states:S.length,dead,stuck,way,steps:way.length-turns,turns,sw,dark,cut,lowest}}
  return{prep,open,wind,init,safe,won,step,turn,search};
})();
// ================= 仕掛け 2：つなぐ列 =================
// grid: '#' 岩 / '.' 床 / 'S' いちばん奥の人（列のはじまり） / 'P' 座っている人 / 'D' 縦穴の戸
//       'M' 二人組を見送った人。となりの 'o'（空いた席）に立つと、ひとつ隣へ移ってくる（mig: [[M の場所, o の場所], …]）
// R: 手の届く長さ。人から人（戸も）まで、R 歩いない
// 状態 s: 通った場所の並び（はじめは [S]）。来た道へ戻ると、線もほどける
const LINE=(()=>{
  function prep(L){if(L._)return L._;const W=L.grid[0].length,g=L.grid.join(''),N=g.length,who=new Int32Array(N).fill(-1);let n=0;const seat=new Map();
    [...g].forEach((c,i)=>{if(c==='P'||c==='M')who[i]=n++});(L.mig||[]).forEach(([m,o])=>{const a=m[1]*W+m[0],b=o[1]*W+o[0];who[b]=who[a];seat.set(b,a);seat.set(a,b)});
    return L._={W,N,g,D:[-W,1,W,-1],S:g.indexOf('S'),E:g.indexOf('D'),who,n,seat}}
  const init=L=>[prep(L).S];
  // いまの列：つないだ人（ビット）と、最後の人からの歩数
  function info(L,s){const e=prep(L);let m=0,gap=0;s.forEach((c,i)=>{if(i)gap++;const w=e.who[c];if(w>=0&&!(m>>w&1)){m|=1<<w;gap=0}});return{m,gap,left:e.n-pop(m)}}
  const pop=m=>{let k=0;for(;m;m&=m-1)k++;return k};
  function step(L,s,d){const e=prep(L),c=s[s.length-1],n=c+e.D[d];if(c===e.E&&s[s.length-2]!==n)return{res:'wall'};if(n<0||n>=e.N||e.g[n]==='#')return{res:'wall'};
    if(s.length>1&&s[s.length-2]===n)return{res:'back',s:s.slice(0,-1)};if(s.includes(n))return{res:'cross'};
    const q=info(L,s),w=e.who[n],nw=w>=0&&!(q.m>>w&1);if(n===e.E){if(q.left)return{res:'few',left:q.left};return q.gap+1<=L.R?{res:'win',s:[...s,n]}:{res:'far'}}
    if(!nw&&q.gap+1>=L.R)return{res:'far'};return{res:nw?(e.g[n]==='o'?'mig':'join'):'go',s:[...s,n],w}}
  // 全部の解きかたを数える（lim で打ちきり）。tries: 調べた道の数　near: あと 1 人まで行って、行きづまる道の数
  function search(L,lim=50,cap=4e6){const e=prep(L),on=new Uint8Array(e.N),path=[e.S];on[e.S]=1;let tries=0,near=0;const sol=[],full=(1<<e.n)-1;
    const go=(c,m,gap)=>{if(sol.length>=lim||++tries>cap)return;let any=false;for(let d=0;d<4;d++){const n=c+e.D[d];if(e.g[n]===undefined||e.g[n]==='#'||on[n])continue;
        if(n===e.E){if(m===full&&gap+1<=L.R)sol.push([...path,n]);continue}const w=e.who[n],nw=w>=0&&!(m>>w&1);if(!nw&&gap+1>=L.R)continue;
        any=true;on[n]=1;path.push(n);go(n,nw?m|1<<w:m,nw?0:gap+1);path.pop();on[n]=0}
      if(!any&&pop(m)>=e.n-1&&m!==full)near++};go(e.S,0,0);return{sol,tries,near,over:tries>cap}}
  // 道の違いを、人をつなぐ順番で見る
  const order=(L,p)=>{const e=prep(L);let m=0;return p.map(c=>e.who[c]>=0&&!(m>>e.who[c]&1)?(m|=1<<e.who[c],e.g[c]==='o'?e.who[c]+'o':e.who[c]+''):null).filter(x=>x!=null).join(',')};
  return{prep,init,info,step,search,order};
})();
// ================= 配置 =================
const LAMPS={
  // 風の道（シーン 3）
  a1:{K:6,grid:['#########','#..O..#E#','#.###b#a#','#.a...#.#','#.#.#.#.#','#..SB.A.#','#########']},
  // 熱い坑（シーン 9）
  a2:{K:6,grid:['###########','#...A...bE#','#c#B###.#A#','#O..C.#...#','###a#.###.#','#....S..#.#','###########']},
  // 発破場への道（シーン 9）
  a3:{K:6,grid:['###########','#...B...#E#','#.###.#.#b#','#O..C.A.a.#','#.#a#####c#','#.....#...#','#.###B#.#.#','#S#...#...#','###########']}};
const LINES={
  // 宿の前（シーン 8）
  b1:{R:4,mig:[],grid:['#########','##P.DP..#','#..P....#','#P###P.P#','#.#.#.P##','#P...####','#...P.###','##..S...#','#########']},
  // 坑道の奥（シーン 8）
  b2:{R:4,mig:[[[6,5],[6,6]],[[5,5],[5,4]]],grid:['###########','#...P.###D#','#....P#P..#','#..P..P..P#','##..Po.P#.#','#..#.MM.#.#','#...#.o.P.#','###..#.####','###.S.....#','###########']}};
// ================= 絵 =================
const DRAW=(()=>{
  const T=32,DC=['#f0893c','#57a8f2','#c98af0'],MARK=['●','▲','■'],COAT=['#7f8a5a','#8a6b52','#5f7f8f','#87607c','#6d6da0','#a07a45','#5c8a72','#8f5d55'];
  const box=(g,x,y,w,h,c,r=4)=>{g.fillStyle=c;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()};
  const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  const txt=(g,t,x,y,c='#fff',s=12,w=60,line=true)=>{g.font=`bold ${s}px sans-serif`;g.textAlign='center';g.textBaseline='middle';if(line){g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.6)';g.strokeText(t,x,y,w)}g.fillStyle=c;g.fillText(t,x,y,w);g.textBaseline='alphabetic'};
  // 縦穴までの、風の道のり（矢印の向きに使う）
  function flow(L,d){const e=LAMP.prep(L),w=LAMP.wind(L,d),m=new Map([[e.O,0]]),q=[e.O];for(const c of q)for(const x of e.D){const n=c+x;if(w[n]&&LAMP.open(e,d,n)&&!m.has(n)){m.set(n,m.get(c)+1);q.push(n)}}return m}
  // 戸。まわりが左右に続く道なら、縦に閉まる
  function door(g,L,x,y,k,op,o){const side=c=>c!==undefined&&c!=='#',h=side(L.grid[y][x-1])||side(L.grid[y][x+1]);g.save();g.translate(x*T+16,y*T+16);if(!h)g.rotate(Math.PI/2);
    if(op){box(g,-16,-16,32,6,'#1b1410',1);box(g,-16,-15,32,4,DC[k],1);if(!o.prop){g.strokeStyle=DC[k];g.setLineDash([3,3]);g.lineWidth=2;g.beginPath();g.moveTo(0,-9);g.lineTo(0,15);g.stroke();g.setLineDash([])}}
    else{box(g,-7,-16,14,32,'#1b1410',2);box(g,-5,-15,10,30,DC[k],2);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;for(const a of[-6,3]){g.beginPath();g.moveTo(-5,a);g.lineTo(5,a);g.stroke()}}g.restore();
    if(o.prop)return;const mx=x*T+(op&&!h?22:16),my=y*T+(op&&h?10:16);dot(g,mx,my,8,'#1b1410');txt(g,MARK[k],mx,my+.5,op?DC[k]:'#fff',11,20,false)}
  // 坑道の床の上：風のない所は暗く、風の所には矢印。戸・入口・縦穴・奥へ。o: {t: 訳, prop: 仕掛けは終わり（戸はあけたまま）}
  function lampFloor(g,L,s,o={}){const e=LAMP.prep(L),t=o.t||(x=>x),w=LAMP.wind(L,s.d),fl=flow(L,s.d);
    L.grid.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='#')return;const n=y*e.W+x,X=x*T,Y=y*T;
      if(!o.prop&&!w[n]){g.fillStyle='rgba(10,12,38,.66)';g.fillRect(X,Y,T,T)}
      if(!o.prop&&w[n]&&fl.has(n)&&c!=='O'){const k=[0,1,2,3].find(k=>fl.get(n+e.D[k])===fl.get(n)-1);if(k!=null){g.save();g.translate(X+16,Y+16);g.rotate(k*Math.PI/2);g.strokeStyle='rgba(214,244,255,.8)';g.lineWidth=2;g.lineCap='round';for(const a of[-9,9]){g.beginPath();g.moveTo(a,9);g.lineTo(a,-5);g.moveTo(a-3,-1);g.lineTo(a,-6);g.lineTo(a+3,-1);g.stroke()}g.restore()}}
      if(c==='S'&&!o.prop)txt(g,t('入口'),X+16,Y+26,'#fff2c9',10,30);
      if(c==='O'){dot(g,X+16,Y+15,13,'#14161f');dot(g,X+16,Y+15,10,'#a8dcff');dot(g,X+13,Y+12,4,'#e4f5ff');txt(g,t('縦穴'),X+16,Y+27,'#fff',10,30)}
      if(c==='E'&&!o.prop){g.fillStyle='rgba(255,196,70,.8)';g.fillRect(X+1,Y+1,30,30);txt(g,t('奥へ'),X+16,Y+17,'#2a1a00',12,28,false)}
      if(e.col[n]>=0)door(g,L,x,y,e.col[n],o.prop||LAMP.open(e,s.d,n),o)}))}
  // 手にした灯と、残りの歩数。at: 2 人の場所 [x, y]（動いている途中）
  // glow: 灯のまわりの明かり（人の下に描く） / lamps: 灯と数字（人の上に描く）
  function glow(g,L,s,at){at.forEach(([x,y],i)=>{const X=x*T+16,Y=y*T+16,l=s.l[i],k=l/L.K,q=g.createRadialGradient(X,Y,2,X,Y,14+30*k);q.addColorStop(0,`rgba(255,214,120,${.2+.4*k})`);q.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=q;g.fillRect(X-48,Y-48,96,96)})}
  function lamps(g,L,s,at,who){const w=LAMP.wind(L,s.d);at.forEach(([x,y],i)=>{const X=x*T+16,Y=y*T+16,l=s.l[i],lx=X+(i?12:-12);if(i===who){g.strokeStyle='#ffe27a';g.lineWidth=2.5;g.beginPath();g.ellipse(X,Y+13,13,4.5,0,0,7);g.stroke()}
      box(g,lx-4.5,Y+1,9,11,'#2a2118',2);dot(g,lx,Y+6.5,1.2+2.4*l/L.K,l<=2?'#ff7a4a':'#ffd76a');
      if(!w[s.p[i]]){box(g,X-8,Y-30,16,14,l<=2?'#b3261e':'#1a2233',4);txt(g,String(l),X,Y-22.5,'#fff',12,16,false)}})}
  const seated=(g,x,y,o)=>Sprites.drawChar(g,'kofu',x*T,y*T,T,o);
  // まっ暗な坑道：戸・空いた席・つないだ手の列・座っている人。at: 先頭の場所（動いている途中）、k: 動きの進み（0〜1）
  function line(g,L,s,o={}){const e=LINE.prep(L),t=o.t||(x=>x),q=LINE.info(L,s),head=s[s.length-1],P=c=>[c%e.W,c/e.W|0],at=o.at||P(head);
    L.grid.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='D')return;const X=x*T+16,Y=y*T+16;box(g,X-15,Y-15,30,30,'#59616e',3);g.strokeStyle='#c9d3df';g.lineWidth=3;g.beginPath();g.arc(X,Y,9,0,7);g.stroke();g.lineWidth=2;for(const a of[0,1,2]){g.beginPath();g.moveTo(X-9*Math.cos(a*1.05),Y-9*Math.sin(a*1.05));g.lineTo(X+9*Math.cos(a*1.05),Y+9*Math.sin(a*1.05));g.stroke()}txt(g,t('戸'),X,Y+9,'#fff',11,28)}));
    const done=new Map();s.forEach(c=>{const w=e.who[c];if(w>=0&&!done.has(w))done.set(w,c)});
    (L.mig||[]).forEach(([m,p])=>{const w=e.who[m[1]*e.W+m[0]],b=p[1]*e.W+p[0],j=done.get(w);if(j!==b){g.setLineDash([4,3]);g.strokeStyle='#9fd0ff';g.lineWidth=2;g.strokeRect(p[0]*T+5,p[1]*T+5,22,22);g.setLineDash([])}
      if(j==null){const dx=Math.sign(p[0]-m[0]),dy=Math.sign(p[1]-m[1]),X=(m[0]+p[0])/2*T+16,Y=(m[1]+p[1])/2*T+16;g.fillStyle='#9fd0ff';g.beginPath();g.moveTo(X+dx*7,Y+dy*7);g.lineTo(X-dx*4+dy*6,Y-dy*4+dx*6);g.lineTo(X-dx*4-dy*6,Y-dy*4-dx*6);g.fill()}});
    g.lineCap=g.lineJoin='round';const pts=s.map(P);if(o.at&&o.back)pts.push(at);else pts[pts.length-1]=at;for(const[c,w]of[['#20130c',9],['#f3b98a',5]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x*T+16,y*T+21):g.moveTo(x*T+16,y*T+21));g.stroke()}
    [...e.g].forEach((c,i)=>{if(c!=='P'&&c!=='M')return;const w=e.who[i],j=done.get(w);let[x,y]=P(j??i);if(j!=null&&j!==i&&j===head&&o.k<1){const[a,b]=P(i);x=a+(x-a)*o.k;y=b+(y-b)*o.k}
      seated(g,x,y,j!=null?{col:COAT[w%8]}:{sit:true});if(j==null)txt(g,'…',x*T+26,y*T+5,'#cfd6ea',13,20)});
    const[sx,sy]=P(e.S);seated(g,sx,sy,{col:'#a07a45'});return{head:at,left:L.R-q.gap}}
  const count=(g,x,y,n)=>{box(g,x*T+7,y*T-14,18,14,n<=1?'#b3261e':'#1a2233',4);txt(g,String(n),x*T+16,y*T-6.5,'#fff',12,16,false)};
  return{lampFloor,glow,lamps,line,count,box,dot,txt,MARK,DC,COAT};
})();
return{DIR,LAMP,LINE,LAMPS,LINES,DRAW};
})();
