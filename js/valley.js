// =============================================================
// valley.js — 第 8 章「群れの谷」の 2 つの仕掛け（決まり・全探索・配置・絵）
// SIDE: 横顔で通る（カーボ）/ SIX: 6 人で歩く（〈脱離〉）
// 設計図は CarbonRPG-story/design/ch8.html。search は tests.html が、どこからでも解けることを確かめるのに使う
// =============================================================
const Valley=(()=>{
const DIR=[[0,-1],[1,0],[0,1],[-1,0]];
// ================= 仕掛け 1：横顔で通る =================
// grid: '#' 壁 / 'w' 花壇（歩けないが、手は上を通る） / '.' 床 / 'G' 出口
// folk: [x, y, 向き, 名前, アリル型か]　アリル型は、声をかけると手が反対のはしへ移る
// lda: [x, y] じいさん。声をかけると、うしろをついてくる（fixed: 動かない）　calm: アリル型でない人は、横から声をかけると手を下ろして去る
// 状態 s: {p: カーボ, l: じいさん, k: ついてきているか, t: アリル型の向き, g: 去った人}（場所は y*幅+x）
const SIDE=(()=>{
  function prep(L){if(L._)return L._;const W=L.grid[0].length,g=L.grid.join(''),N=g.length;
    return L._={W,N,g,D:[-W,1,W,-1],st:L.start[1]*W+L.start[0],l0:L.lda?L.lda[1]*W+L.lda[0]:N,f:L.folk.map(f=>f[1]*W+f[0]),c:new Map()}}
  const init=L=>{const e=prep(L);return{p:e.st,l:e.l0,k:0,t:0,g:0}};
  const dirOf=(L,s,i)=>L.folk[i][4]&&s.t>>i&1?(L.folk[i][2]+2)%4:L.folk[i][2];
  function beams(L,s){const e=prep(L),key=(s.g*4096+s.t)*256+s.l;let r=e.c.get(key);if(r)return r;
    const B=new Uint8Array(e.N),o=new Uint8Array(e.N+1);e.f.forEach((c,i)=>{if(!(s.g>>i&1))o[c]=i+1});o[s.l]=255;
    e.f.forEach((c,i)=>{if(s.g>>i&1)return;const d=dirOf(L,s,i);for(let x=c+e.D[d];x>=0&&x<e.N&&e.g[x]!=='#'&&!o[x];x+=e.D[d])B[x]|=d%2?2:1}); // 1: たて 2: よこ
    r={B,o};e.c.set(key,r);return r}
  // 1 歩。res: 'go' 進む / 'turn' 向くだけ / 'caught' つかまる
  function step(L,s,d){const e=prep(L),{B,o}=beams(L,s),ax=d%2?2:1;if(B[s.p]&ax)return{res:'caught',at:s.p};
    const n=s.p+e.D[d];if(n<0||n>=e.N)return{res:'turn'};
    if(o[n]&&!(s.k&&n===s.l))return{res:'turn',who:o[n]};
    if(e.g[n]==='#'||e.g[n]==='w')return{res:'turn'};
    const r={...s,p:n,l:s.k?s.p:s.l};if(beams(L,r).B[n]&ax)return{res:'caught',at:n,s:r};return{res:'go',s:r}}
  // 向き d の相手に声をかける。じいさんがついてきているときは、待ってもらう
  function talk(L,s,d){if(s.k)return{res:'wait',s:{...s,k:0}};
    const e=prep(L),n=s.p+e.D[d],w=n>=0&&n<e.N?beams(L,s).o[n]:0;if(!w)return null;if(beams(L,s).B[s.p]&(d%2?2:1))return null;
    if(w===255)return L.fixed?{res:'lda'}:{res:'follow',s:{...s,k:1}};
    const i=w-1,r=L.folk[i][4]?{...s,t:s.t^1<<i}:L.calm?{...s,g:s.g|1<<i}:null;if(!r)return{res:'chat',i};
    if(beams(L,r).B[s.p]&(d%2?2:1))return{res:'danger',i};return{res:L.folk[i][4]?'flip':'calm',i,s:r}}
  // つかまったとき：入口へ戻る。じいさんも元の席へ。変えた手の向きと、下りていった人は、そのまま
  const back=(L,s)=>({...s,p:prep(L).st,l:prep(L).l0,k:0});
  // 全探索。1 歩を 1、声をかけるのを wt と数えて、いちばん安い道を探す
  let D0=new Int32Array(0),V=new Int32Array(0),F0,H0,ver=0;
  function search(L,wt=1,full=false){const e=prep(L),T=1<<L.folk.length,N=e.N,S=[],B=[[]],ed=[];ver++;
    const nl=L.lda&&!L.fixed?N:1,tot=N*nl*2*T,al=L.folk.reduce((a,f,i)=>f[4]?a|1<<i:a,0);
    if(V.length<tot){V=new Int32Array(tot);D0=new Int32Array(tot);F0=new Int32Array(tot);H0=new Uint8Array(tot);ver=1}
    const id=s=>(((s.g|s.t)*2+s.k)*nl+(nl>1?s.l:0))*N+s.p;
    const un=u=>{const p=u%N;u=(u-p)/N;const l=nl>1?u%nl:e.l0;u=nl>1?(u-l)/nl:u;const k=u%2;u=(u-k)/2;return{p,l,k,t:u&al,g:u&~al}};
    const put=(u,c,f,h)=>{if(V[u]!==ver||D0[u]>c){if(V[u]!==ver)S.push(u);V[u]=ver;D0[u]=c;F0[u]=f;H0[u]=h;(B[c]||(B[c]=[])).push(u)}};
    put(id(init(L)),0,-1,0);const goals=[];
    for(let c=0;c<B.length;c++)for(const u of B[c]||[]){if(D0[u]!==c)continue;const s=un(u);if(e.g[s.p]==='G'){goals.push(u);if(!full)return fin(u);continue}
      const go=(n,w,h)=>{const v=id(n);if(full)ed.push(u,v);put(v,c+w,u,h)};let tk=false;
      for(let d=0;d<4;d++){const r=step(L,s,d);if(r.res==='go')go(r.s,1,d);else if(r.res==='caught')go(back(L,s),1,9);
        if(r.who&&!s.k||s.k&&!tk){tk=true;const t=talk(L,s,d);if(t&&t.s)go(t.s,wt,4+d)}}}
    function fin(g){const way=[];for(let u=g;F0[u]>=0;u=F0[u])way.unshift(H0[u]);return{best:D0[g],states:S.length,way,talks:way.filter(h=>h>3&&h<9).length,steps:way.filter(h=>h<4).length,hits:way.filter(h=>h===9).length}}
    if(!goals.length)return{best:Infinity,states:S.length};
    const rev=new Map();for(let i=0;i<ed.length;i+=2)(rev.get(ed[i+1])||rev.set(ed[i+1],[]).get(ed[i+1])).push(ed[i]);
    const ok=new Set(goals),st=[...goals];while(st.length)for(const p of rev.get(st.pop())||[])if(!ok.has(p)){ok.add(p);st.push(p)}
    return{...fin(goals[0]),dead:S.length-ok.size}}
  return{prep,init,dirOf,beams,step,talk,back,search};
})();
// ================= 仕掛け 2：6 人で歩く =================
// grid: '#' 壁 / '.' 床 / 'D' 重い戸 / 'P' 柱 / 'E' 出口（6 人がそろっていないと入れない） / 'a','b' はね戸（plates の石に 2 人組が乗っているあいだだけ開く。いま動かしている組は数えない）　pole: ほどける場所の左上　grass: 6 人に戻る場所の左上　goal: 6 人の左上がここに来たら終わり
const SIX=(()=>{
  const W=L=>L.grid[0].length;
  const cells=(L,p,six)=>{const w=W(L);return six?[p,p+1,p+w,p+w+1,p+2*w,p+2*w+1]:[p,p+1]};
  function prep(L){if(L._)return L._;const w=W(L),wall=[],door=[],out=[],gate=[];L.grid.forEach((r,y)=>[...r].forEach((c,x)=>{wall[y*w+x]=c==='#'||c==='P';out[y*w+x]=c==='E';door[y*w+x]=c==='D';gate[y*w+x]=c==='a'?1:c==='b'?2:0}));
    return L._={w,wall,door,out,gate,plates:(L.plates||[]).map(([x,y,k])=>[y*w+x,k]),d:[-w,1,w,-1],pole:new Set(L.pole.map(([x,y])=>y*w+x)),grass:L.grass.map(([x,y])=>y*w+x),goal:L.goal[1]*w+L.goal[0]}}
  const init=L=>{const w=W(L);return{six:true,ps:[L.start[1]*w+L.start[0]],open:false,w:L.walker[1]*w+L.walker[0]}};
  // 開いているはね戸（ビットで）。skip は、いま動かしている組
  const press=(L,s,skip)=>{const e=prep(L);let m=0;for(const[c,k]of e.plates)for(let i=0;i<s.ps.length;i++)if(i!==skip){const o=c-s.ps[i];if(o===0||s.six&&(o===e.w||o===2*e.w))m|=k}return m};
  const blocked=(L,s,c,skip)=>{const e=prep(L);if(e.gate[c]&&!(press(L,s,skip)&e.gate[c])&&!(skip!==undefined&&cells(L,s.ps[skip],s.six).includes(c)))return true;if(c<0||c>=e.wall.length||e.wall[c]||e.door[c]&&!s.open||e.out[c]&&!(s.six&&skip!==undefined))return true;for(let i=0;i<s.ps.length;i++)if(i!==skip&&cells(L,s.ps[i],s.six).includes(c))return true;return false};
  // 組 i と、となりにいる人が、いっしょに向き d へ 1 歩
  function drag(L,s,i,d){
    const e=prep(L),dd=e.d[d],cs=cells(L,s.ps[i],s.six).map(c=>c+dd);let open=s.open;
    if(s.six&&!open){const hit=cs.filter(c=>e.door[c]);if(hit.length){const need=e.door.filter(Boolean).length;if(hit.length===need&&!cs.some(c=>e.wall[c]))return{door:true,s:{...s,open:true}};return{no:'door'}}}
    if(!s.six&&!open&&cs.some(c=>e.door[c]))return{no:'heavy'};
    if(cs.some(c=>blocked(L,s,c,i)))return{no:'wall'};
    const nw=s.w+dd;if(e.out[nw]||blocked(L,s,nw,i))return{no:'me'};
    let ps=s.ps.slice(),six=s.six,ev;ps[i]+=dd;
    if(six&&e.pole.has(ps[0])){const p=ps[0];ps=[p,p+e.w,p+2*e.w];six=false;ev='split'}
    else if(!six){const o=ps.slice().sort((a,b)=>a-b);if(o[1]===o[0]+e.w&&o[2]===o[1]+e.w&&e.grass.includes(o[0])){ps=[o[0]];six=true;ev='join'}}
    // 戸口に誰かがいるあいだは、石から下りられない（取り残されて解けなくなるのを防ぐ）
    const t={six,ps,open,w:nw};if(e.plates.length&&!six){const all=press(L,t);if(e.gate[nw]&~all)return{no:'hold'};
      for(let j=0;j<ps.length;j++)for(const c of cells(L,ps[j],false))if(e.gate[c]&&!(press(L,t,j)&e.gate[c]))return{no:'hold'}}
    return{s:t,ev};
  }
  function reach(L,s){const e=prep(L),pm=press(L,s),occ=new Uint8Array(e.wall.length),seen=new Uint8Array(e.wall.length),q=[s.w];for(const p of s.ps)for(const c of cells(L,p,s.six))occ[c]=1;
    seen[s.w]=1;let min=s.w;for(let k=0;k<q.length;k++)for(const d of e.d){const n=q[k]+d;if(!seen[n]&&!occ[n]&&!e.wall[n]&&!e.out[n]&&!(e.door[n]&&!s.open)&&!(e.gate[n]&~pm)){seen[n]=1;q.push(n);if(n<min)min=n}}
    return{seen,min}}
  const isGoal=(L,s)=>L.goalDoor?s.open:s.six&&s.ps[0]===prep(L).goal;
  // 全探索。人の位置は「歩いて行ける範囲」でまとめる
  function search(L,limit=4e5){
    const e=prep(L),w=e.w,N=e.wall.length,D=e.d,s0=init(L),ids=new Map(),P=[],from=[],dist=[],ef=[],et=[],goals=[];
    const wall=Uint8Array.from(e.wall,(v,i)=>v?1:e.door[i]?2:e.out[i]?3:0),occ=new Uint8Array(N),seen=new Uint32Array(N),Q=new Int32Array(N);let mark=0;
    const nd=e.door.filter(Boolean).length,S6=[0,1,w,w+1,2*w,2*w+1],S2=[0,1];
    const fill=(s,v)=>{const S=s.six?S6:S2;for(const p of s.ps)for(const c of S)occ[p+c]=v};
    const flood=(from,open,pm)=>{mark++;let n=1,min=from;Q[0]=from;seen[from]=mark;for(let k=0;k<n;k++)for(let j=0;j<4;j++){const c=Q[k]+D[j];if(c>=0&&c<N&&seen[c]!==mark&&!occ[c]&&(wall[c]===0||wall[c]===2&&open)&&!(e.gate[c]&~pm)){seen[c]=mark;Q[n++]=c;if(c<min)min=c}}return min};
    const put=(s,p,h)=>{fill(s,1);const m=flood(s.w,s.open,press(L,s));fill(s,0);const o=s.ps.length>1?s.ps.slice().sort((a,b)=>a-b):s.ps;let k=(s.six?1:0)+(s.open?2:0);k=((k*256+o[0])*256+(o[1]||0))*256+(o[2]||0);k=k*256+m;
      let i=ids.get(k);if(i===undefined){i=P.length;ids.set(k,i);P.push(s);from.push(h?[p,h]:null);dist.push(p<0?0:dist[p]+1)}if(p>=0){ef.push(p);et.push(i)}};
    put(s0,-1,null);
    for(let k=0;k<P.length;k++){if(P.length>limit)return{over:true};const s=P[k];if(isGoal(L,s)){goals.push(k);continue}
      const S=s.six?S6:S2;fill(s,1);flood(s.w,s.open,press(L,s));const can=[];
      for(let i=0;i<s.ps.length;i++){const p=s.ps[i],pm=press(L,s,i),mine=c=>{for(const q of S)if(p+q===c)return true;return false};
        const okd=[0,1,2,3].filter(j=>{let dn=0;for(const q of S){const c=p+q+D[j];if(c<0||c>=N)return false;if(wall[c]===1||wall[c]===3&&!s.six||occ[c]&&!mine(c)||e.gate[c]&~pm&&!mine(c))return false;if(wall[c]===2&&!s.open)dn++}return dn===0||s.six&&dn===nd});if(!okd.length)continue;
        const adj=[];for(const q of S)for(let j=0;j<4;j++){const c=p+q+D[j];if(seen[c]===mark&&!adj.includes(c))adj.push(c)}
        for(const a of adj)for(const d of okd){const n=a+D[d];if(wall[n]===1||wall[n]===3||wall[n]===2&&!s.open||occ[n]&&!mine(n)||e.gate[n]&~pm&&!mine(n))continue;can.push([a,i,d])}}
      fill(s,0);for(const h of can){const r=drag(L,{...s,w:h[0]},h[1],h[2]);if(r.s)put(r.s,k,h)}}
    if(!goals.length)return{best:Infinity,states:P.length};
    const n=P.length,head=new Int32Array(n).fill(-1),nx=new Int32Array(ef.length);for(let i=0;i<ef.length;i++){nx[i]=head[et[i]];head[et[i]]=i}
    const ok=new Uint8Array(n),st=goals.slice();let good=goals.length;goals.forEach(g=>ok[g]=1);while(st.length)for(let i=head[st.pop()];i>=0;i=nx[i])if(!ok[ef[i]]){ok[ef[i]]=1;good++;st.push(ef[i])}
    const g=goals.reduce((a,b)=>dist[a]<=dist[b]?a:b),way=[];let u=g;while(from[u]){way.unshift(from[u][1]);u=from[u][0]}
    return{best:dist[g],states:n,dead:n-good,way};
  }
  // 持ちかえの最少回数。1 回つかんで、好きなだけ歩いて、はなすまでを 1 と数える
  function grips(L,limit=1e9){
    const e=prep(L),N=e.wall.length,D=e.d,num=(s)=>{const o=s.ps.length>1?s.ps.slice().sort((a,b)=>a-b):s.ps;return((((s.six?1:0)+(s.open?2:0))*256+o[0])*256+(o[1]||0))*256+(o[2]||0)};
    const occ=new Uint8Array(N),seen=new Uint32Array(N),Q=new Int32Array(N);let mark=0;
    const flood=s=>{occ.fill(0);for(const p of s.ps)for(const c of cells(L,p,s.six))occ[c]=1;const pm=press(L,s);mark++;let n=1,min=s.w;Q[0]=s.w;seen[s.w]=mark;
      for(let k=0;k<n;k++)for(let j=0;j<4;j++){const c=Q[k]+D[j];if(c>=0&&c<N&&seen[c]!==mark&&!occ[c]&&!e.wall[c]&&!e.out[c]&&(!e.door[c]||s.open)&&!(e.gate[c]&~pm)){seen[c]=mark;Q[n++]=c;if(c<min)min=c}}return min};
    const s0=init(L),free=new Set([num(s0)*256+flood(s0)]),hold=new Set();let cur=[{s:s0,p:null}],n=0;
    while(cur.length){n++;if(free.size>limit)return{n:-1,over:true};const next=[];
      for(const f of cur){flood(f.s);const g=[];
        f.s.ps.forEach((p,i)=>{const cs=cells(L,p,f.s.six);for(const c of cs)for(const d of D)if(seen[c+d]===mark&&!cs.includes(c+d))g.push([c+d,i])});
        for(const[a,i]of g){const hk=(s,i)=>num(s)*65536+s.ps[i]*256+s.w,t0={...f.s,w:a};if(hold.has(hk(t0,i)))continue;hold.add(hk(t0,i));const q=[[t0,null]];
          for(let k=0;k<q.length;k++)for(let d=0;d<4;d++){const r=drag(L,q[k][0],i,d);if(!r.s)continue;const node=[r.s,q[k],d];
            if(!r.ev&&!r.door){const h=hk(r.s,i);if(hold.has(h))continue;hold.add(h);q.push(node)}
            const u=num(r.s)*256+flood(r.s);if(free.has(u))continue;free.add(u);const x={s:r.s,p:f,a,i,node};next.push(x);
            if(isGoal(L,r.s)){const way=[];for(let y=x;y.p;y=y.p){const h=[];for(let z=y.node;z[1];z=z[1])h.unshift(z[2]);way.unshift([y.a,y.i,h])}return{n,way}}}
          flood(f.s)}}
      cur=next}
    return{n:Infinity}}
  return{grips,W,cells,prep,init,press,blocked,drag,reach,isGoal,search};
})();
// ================= 6 つの配置 =================
const SIDES={
 // 段々畑（シーン 5・昼）
 a1:{start:[7,9],
  grid:["#######G#######","#.............#","#..w..wwww....#","#.............#","#wwww.w.w.w...#","#.............#","#.w..w.ww...ww#","#.............#","#w...wwwww.www#","#.............#","#######.#######"],
  folk:[[2,3,1,'アリルさん',true],[2,7,1,'ビニルさん'],[11,5,3,'クロチルさん',true],[5,1,3,'プレニルさん',true],[11,4,3,'フェニルさん']]},
 // 谷底の町の通り（シーン 5・昼）
 a2:{start:[3,9],lda:[7,5],
  grid:["#######G#######","###..#...#....#","###.#.........#","#..###..###...#","#.............#","#.............#","#.............#","#.####..##..#.#","#..###.##..#..#","#...##.#..##.##","###.###########"],
  folk:[[13,1,3,'ヘキシルさん'],[7,3,0,'シクロヘキシルさん'],[10,2,3,'メタリルさん',true],[6,9,0,'ペンチルさん'],[11,7,0,'シンナミルさん',true]]},
 // ふちへの坂（シーン 9・夜明け前）
 a3:{start:[10,9],lda:[13,8],fixed:true,calm:true,night:true,
  grid:["##########GG###","#######......##","#...#........##","#.......##....#","#...######.#..#","#..############","#...##.##...#.#","#...#..##...#.#","#...........#.#","#..#...##.....#","##########..###"],
  folk:[[11,8,3,'フェニルさん'],[11,6,2,'エチルさん'],[1,3,1,'ビニルさん'],[1,2,2,'アリルさん',true],[2,9,0,'プロピルさん'],[1,6,2,'クロチルさん',true],[1,4,1,'ペンチルさん'],[5,8,0,'ヘキシルさん'],[13,6,2,'イソプロピルさん']]},
};
const SIXES={
 // 宿の広間と裏庭（シーン 4・朝）
 b1:{grid:["###############","#.....###..#..#","#......###....E","#.............E","#.#..####.....E","#.#..####.##..#","###############"],
  start:[1,1],walker:[3,5],pole:[[3,3]],grass:[[12,3]],goal:[13,2]},
 // 草地と宿の庭（シーン 6・昼）
 b2:{grid:["###############","#.....##......#","#......#......D","#......a..#...D","#......#..#...D","#......#.#....#","#....#######.##","########......#","#######.......#","#######.......#","########......#","###############"],
  start:[1,2],walker:[1,1],pole:[[5,2]],grass:[[11,2]],goal:[0,0],goalDoor:true,plates:[[3,4,1],[8,1,1]]},
 // ふちへの坂（シーン 6・昼）
 b3:{grid:["##########EE###","#######......##","#...#b.......##","#.......##....#","#...######.#..#","#DD############","#...##.##...#.#","#...#..##...#.#","#......a....#.#","#..#...##.....#","##########..###"],
  start:[10,7],walker:[12,9],pole:[[9,7],[2,2]],grass:[[1,7],[11,1]],goal:[10,0],plates:[[12,9,1],[4,9,1],[1,4,2],[7,1,2]]},
};
// ================= 絵（ゲームの画面と、「決まり」の図の両方で使う） =================
const DRAW=(()=>{
  const T=32,PAIR=['#d86f9b','#5fa8d8','#8fc05a'],GC=['','#e8564a','#4a9be8'],FOLK=['#4c8bd0','#6b8fa8','#5aa37a','#c98a3e','#7a70c8','#3e9aa0'];
  const box=(g,x,y,w,h,c,r=4)=>{g.fillStyle=c;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()};
  const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  const txt=(g,t,x,y,c='#fff',s=12,w=60)=>{g.font=`bold ${s}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.55)';g.strokeText(t,x,y,w);g.fillStyle=c;g.fillText(t,x,y,w)};
  // 手の届いているマス
  function handCells(L,s,i){const e=SIDE.prep(L),{o}=SIDE.beams(L,s),d=SIDE.dirOf(L,s,i),r=[];for(let c=e.f[i]+e.D[d];c>=0&&c<e.N&&e.g[c]!=='#'&&!o[c];c+=e.D[d])r.push([c%e.W,c/e.W|0]);return r}
  // のびている手の線と人。lda: じいさんの描く場所（動いている途中）
  function side(g,L,s,o={}){
    const W=L.grid[0].length;
    L.folk.forEach((f,i)=>{if(s.g>>i&1)return;const cs=handCells(L,s,i);if(!cs.length)return;const d=SIDE.dirOf(L,s,i),[ex,ey]=cs[cs.length-1],x=ex*T+16+DIR[d][0]*8,y=ey*T+16+DIR[d][1]*8;
      for(const[w,c]of[[8,'rgba(90,40,10,.55)'],[5,'rgba(255,186,110,.95)']]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(f[0]*T+16,f[1]*T+16);g.lineTo(x,y);g.stroke()}
      dot(g,x,y,6.5,'rgba(90,40,10,.55)');dot(g,x,y,5,'#ffe0b8')});
    if(L.lda){const[x,y]=o.lda||[s.l%W,s.l/W|0];if(s.k){g.strokeStyle='#ffe27a';g.lineWidth=2;g.strokeRect(x*T+1.5,y*T+1.5,29,29)}Sprites.drawChar(g,'lda',x*T,y*T,T)}
    L.folk.forEach((f,i)=>{if(s.g>>i&1)return;const d=SIDE.dirOf(L,s,i);
      if(f[4]){const b=(d+2)%4;g.setLineDash([3,2]);g.strokeStyle='#ffd9e8';g.lineWidth=2;g.beginPath();g.arc(f[0]*T+16+DIR[b][0]*15,f[1]*T+16+DIR[b][1]*15,5,0,7);g.stroke();g.setLineDash([])}
      Sprites.drawChar(g,'vfolk',f[0]*T,f[1]*T,T,{col:f[4]?'#e0609a':FOLK[i%6],pink:!!f[4],dir:d})})}
  const at=(L,ch)=>{const r=[];L.grid.forEach((row,y)=>[...row].forEach((c,x)=>{if(ch.includes(c))r.push([x,y,c])}));return r};
  // 動かないもの：柱・草地・踏み石・はね戸・重い戸。o: {open: 重い戸が開いている, pm: 開いているはね戸（ビット）, prop: 仕掛けは終わり（はね戸につっかい棒。文字や囲みは出さない）}
  function fixed(g,L,o){const t=o.t||(x=>x);
    const mark=(x,y,c,s)=>{g.setLineDash([6,4]);g.strokeStyle=c;g.lineWidth=2;g.strokeRect(x*T+3,y*T+3,2*T-6,3*T-6);g.setLineDash([]);txt(g,s,x*T+32,y*T+48,c,12)};
    if(!o.prop){
    L.grass.forEach(([x,y])=>{g.fillStyle='rgba(150,225,100,.35)';g.fillRect(x*T,y*T,2*T,3*T);mark(x,y,'#d6ffae',t('草地'))});
    L.pole.forEach(([x,y])=>{g.fillStyle='rgba(255,157,46,.28)';g.fillRect(x*T,y*T,2*T,3*T);mark(x,y,'#ffd09a',t('柱'));box(g,x*T-5,y*T-4,10,T+6,'#5e3d1f',3);box(g,x*T-3,y*T-2,6,T+2,'#e9b071',2);box(g,x*T-9,y*T-8,18,8,'#c98a3e',3)});
    (L.plates||[]).forEach(([x,y,k])=>{const dn=o.pm&k&&!o.prop;box(g,x*T+2,y*T+5,60,22,'#4b4e56',5);box(g,x*T+3,y*T+(dn?8:4),58,20,dn?'#7b7f88':'#9a9ea8',5);g.strokeStyle=GC[k];g.lineWidth=3;g.strokeRect(x*T+7,y*T+(dn?11:7),50,14);if(!dn)txt(g,t('踏み石'),x*T+32,y*T+14.5,'#fff',11,46)});
    }
    at(L,'ab').forEach(([x,y,c])=>{const k=c==='a'?1:2,X=x*T,Y=y*T;
      if(o.pm&k||o.prop){box(g,X,Y,32,5,'#3a3f47',1);box(g,X,Y+1,32,3,GC[k],1);if(o.prop){g.strokeStyle='#c99a55';g.lineWidth=4;g.beginPath();g.moveTo(X+4,Y+30);g.lineTo(X+12,Y+4);g.stroke()}}
      else{g.fillStyle='#2f333b';g.fillRect(X,Y,32,32);for(let i=0;i<4;i++)box(g,X+3+i*7,Y+2,5,28,GC[k],2);box(g,X,Y+13,32,5,'#c9ced6',1)}});
    const D=at(L,'D');if(D.length&&!o.noDoor){D.forEach(([x,y])=>{if(o.open){box(g,x*T+(L.goalDoor?26:0),y*T,L.goalDoor?6:4,32,'#5b3d1e',1);return}g.fillStyle='#4a2c12';g.fillRect(x*T,y*T,32,32);box(g,x*T+2,y*T+2,28,28,'#8a5a2c',2);for(let i=0;i<3;i++)box(g,x*T+4+i*9,y*T+3,1.5,26,'#5e3a18',0);box(g,x*T+2,y*T+6,28,3,'#3b4048',1);box(g,x*T+2,y*T+23,28,3,'#3b4048',1)});
      if(!o.open){const n=D.length;txt(g,t('重い戸'),D.reduce((a,p)=>a+p[0],0)/n*T+16,D.reduce((a,p)=>a+p[1],0)/n*T+16,'#ffe9c8',12,n>1&&D[0][1]===D[1][1]?60:30)}}}
  // 1 人ぶん（ブチリチ）。k: 向き（-1 左 / 1 右）、p: 組の色
  function one(g,x,y,k,c){dot(g,x,y-5,8,'rgba(0,0,0,.35)');dot(g,x,y-5,7,'#ffe0c2');g.fillStyle='#7a5a3a';g.beginPath();g.arc(x,y-6,7,Math.PI,0);g.fill();box(g,x-7.5,y+1,15,11,'rgba(0,0,0,.35)',4);box(g,x-6.5,y+1,13,10,c,3);dot(g,x+k*3.4,y-4,1.5,'#123')}
  // ps: 組の左上のマス [x, y]。link: つかんでいる組
  function people(g,ps,six,link){ps.forEach(([px,py],i)=>{const x=px*T,y=py*T,h=six?3:1;box(g,x+1,y+1,2*T-2,h*T-2,link===i?'#ffd54a':'rgba(20,14,8,.6)',9);box(g,x+4,y+4,2*T-8,h*T-8,'rgba(239,227,207,.92)',7);
    for(let j=0;j<h;j++){const c=PAIR[six?j:i%3];one(g,x+19,y+j*T+17,-1,c);one(g,x+45,y+j*T+17,1,c);dot(g,x+T,y+j*T+18,6,'#5a4c96');dot(g,x+T,y+j*T+18,5,'#b9a7e8');txt(g,'Li',x+T,y+j*T+18.5,'#fff',7,9)}})}
  return{side,fixed,people,one,handCells,PAIR,GC,txt,box,dot};
})();
return{DIR,SIDE,SIX,SIDES,SIXES,DRAW};
})();
