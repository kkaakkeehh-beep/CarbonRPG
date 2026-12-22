// =============================================================
// mol.js — SmilesDrawer で構造式を描く
// 描画対象: <svg data-smiles="..." width="W" height="H">
// =============================================================
const Mol = (() => {
  const THEME = {
    C: '#f4f4f4', O: '#ff7b72', N: '#79c0ff', F: '#7ee787', CL: '#7ee787', BR: '#ffa657',
    I: '#d2a8ff', P: '#ffa657', S: '#f2cc60', B: '#ffa657', SI: '#ffa657', H: '#c9d1d9',
    BACKGROUND: '#000000',
  };

  function svgTag(smiles, w, h, cls = '') {
    return `<svg class="mol ${cls}" data-smiles="${smiles}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"></svg>`;
  }
  // 原子の数に合わせて描く枠の大きさを決める（大きな分子が小さく潰れないように）
  function autoTag(smiles, cls = '', minW = 120, maxW = 300) {
    const n = (smiles.replace(/\[[^\]]*\]/g, 'X').match(/Cl|Br|[A-Z]|[cnosp]/g) || []).length;
    const w = Math.round(Math.min(maxW, Math.max(minW, 40 + n * 13)));
    const h = Math.round(Math.min(150, Math.max(70, w * 0.55)));
    return svgTag(smiles, w, h, cls);
  }

  // SmilesDrawer は正方形の viewBox を作るので、横に長い分子が小さくなる。
  // 描いた範囲にぴったり合わせ、小さな分子は大きくしすぎない（最大 1.6 倍）
  function fitView(el, w, h) {
    let b;
    try { b = el.getBBox(); } catch (e) { return; }
    if (!b || !b.width || !b.height) return;
    const pad = 4, bw = b.width + pad * 2, bh = b.height + pad * 2;
    const scale = Math.min(w / bw, h / bh, 1.6);
    const vw = w / scale, vh = h / scale;
    el.setAttribute('viewBox', `${b.x + b.width / 2 - vw / 2} ${b.y + b.height / 2 - vh / 2} ${vw} ${vh}`);
  }

  // SmilesDrawer は、共役した二重結合（C/C=C/C=C\C など）の E/Z を描き違えることがある。
  // 配置が済んだあとで、SMILES の / \ と描いた形を比べ、逆なら片側を二重結合の軸で折り返す
  function fixEZ(g) {
    const V = g.vertices, flip = c => (c === '/' ? '\\' : '/');
    // x の隣（other 以外）で / \ の結合を持つ原子。before：その原子が x より先に書かれている
    const dirOf = (x, other) => {
      for (const n of V[x].neighbours) {
        const e = n !== other && g.getEdge(x, n);
        if (e && (e.bondType === '/' || e.bondType === '\\')) return { n, c: e.bondType, before: e.sourceId === n };
      }
    };
    for (const e of g.edges) {
      if (e.bondType !== '=') continue;
      const a = e.sourceId, b = e.targetId, p = dirOf(a, b), q = dirOf(b, a);
      if (!p || !q) continue;
      // 左から右へ読んだときの向きにそろえる。同じ向きなら trans
      const trans = (p.before ? p.c : flip(p.c)) === (q.before ? flip(q.c) : q.c);
      const A = V[a].position, B = V[b].position, dx = B.x - A.x, dy = B.y - A.y;
      const side = i => Math.sign(dx * (V[i].position.y - A.y) - dy * (V[i].position.x - A.x));
      if (trans === (side(p.n) !== side(q.n))) continue;
      // b の側（a を通らずにたどれる原子）を折り返す。環の中の二重結合はそのまま
      const seen = new Set([b]), st = [b];
      let ring = false;
      while (st.length && !ring) {
        const x = st.pop();
        for (const n of V[x].neighbours) {
          if (n === a) { if (x !== b) ring = true; continue; }
          if (!seen.has(n)) { seen.add(n); st.push(n); }
        }
      }
      if (ring) continue;
      const L = dx * dx + dy * dy;
      for (const i of seen) {
        const P = V[i].position, t = ((P.x - A.x) * dx + (P.y - A.y) * dy) / L;
        P.x = 2 * (A.x + t * dx) - P.x; P.y = 2 * (A.y + t * dy) - P.y;
      }
    }
  }
  // SmilesDrawer は、自前の簡単な CIP 順位で R/S を決めてくさびを付けるので、ときどき逆に描く（(R)-1-フェニルエチルアミンなど）。
  // SMILES の @ / @@ と、描いた位置・くさびから立体を求め直し、逆ならその中心のくさびを裏返す
  // SMILES での隣の順：前の原子 → [ ] の中の H → 環の閉じの番号（書いた順）→ うしろに続く原子（書いた順）
  function stereoCheck(g) {
    const V = g.vertices, out = [], open = {}, rings = {};
    for (const v of V) for (const rb of v.value.ringbonds || []) {
      rings[v.id] = rings[v.id] || [];
      if (open[rb.id] == null) { open[rb.id] = v.id; rings[v.id].push({ k: rb.id, partner: null }); }
      else { const o = open[rb.id]; delete open[rb.id]; rings[o].find(s => s.k === rb.id && s.partner === null).partner = v.id; rings[v.id].push({ k: rb.id, partner: o }); }
    }
    for (const v of V) {
      const ch = v.value.bracket && v.value.bracket.chirality;
      if (!ch || !v.value.isStereoCenter) continue;
      const nb = v.neighbours, isH = id => V[id].value.element === 'H', hId = nb.find(isH), order = [];
      if (v.parentVertexId != null && nb.includes(v.parentVertexId) && !isH(v.parentVertexId)) order.push(v.parentVertexId);
      if (v.value.bracket.hcount) order.push(hId != null ? hId : 'h');
      for (const s of rings[v.id] || []) order.push(s.partner);
      for (const c of nb.filter(n => !order.includes(n) && !isH(n)).sort((a, b) => a - b)) order.push(c);
      if (order.length !== 4) continue;
      const P = v.position;
      const vs = order.map(n => {
        if (n === 'h') return null;
        const q = V[n].position, e = g.getEdge(v.id, n);
        return [q.x - P.x, -(q.y - P.y), e && e.wedge ? (e.wedge === 'up' ? 1 : -1) : 0];
      });
      const hi = vs.indexOf(null);
      if (hi >= 0) { const o = vs.filter(Boolean); vs[hi] = [0, 1, 2].map(k => -(o[0][k] + o[1][k] + o[2][k])); }
      // 最初の隣から見て、残り 3 つが時計回り（@@）か反時計回り（@）か
      const [n0, a, b, c] = vs, sub = u => u.map((x, k) => x - n0[k]), A = sub(a), B = sub(b), C = sub(c);
      const det = A[0] * (B[1] * C[2] - B[2] * C[1]) - A[1] * (B[0] * C[2] - B[2] * C[0]) + A[2] * (B[0] * C[1] - B[1] * C[0]);
      out.push({ v, ok: Math.abs(det) > 1e-6 && Math.sign(det) === (ch === '@@' ? 1 : -1) });
    }
    return out;
  }
  function fixStereo(g) {
    for (const { v, ok } of stereoCheck(g)) {
      if (ok) continue;
      const es = v.neighbours.map(n => g.getEdge(v.id, n)).filter(e => e && e.wedge);
      // ほかの立体中心とのあいだのくさびは、なるべく触らない
      const own = es.filter(e => !g.vertices[e.sourceId === v.id ? e.targetId : e.sourceId].value.isStereoCenter);
      for (const e of own.length ? own : es) e.wedge = e.wedge === 'up' ? 'down' : 'up';
    }
  }
  // SmilesDrawer は、骨格の角の炭素の電荷を描かない（tert-ブチルカチオンがイソブタンと同じ絵になる）。
  // 結合のいちばん空いている向きに、+ / − を書き足す。書いた原子の番号を返す
  function drawCarbonCharges(drawer) {
    const V = drawer.preprocessor.graph.vertices, W = drawer.svgWrapper, done = [];
    if (V.length < 3) return done;                                      // 原子が 1〜2 個の分子は、元素記号と電荷がそのまま描かれる
    for (const v of V) {
      const A = v.value, q = A.bracket && A.bracket.charge;
      if (!q || A.element !== 'C' || !A.isDrawn || A.drawExplicit) continue;
      const P = v.position, ang = v.neighbours.filter(n => V[n].value.isDrawn).map(n => Math.atan2(V[n].position.y - P.y, V[n].position.x - P.x)).sort((x, y) => x - y);
      let best = 0, dir = 0;
      ang.forEach((x, i) => { const gap = (i + 1 < ang.length ? ang[i + 1] : ang[0] + 2 * Math.PI) - x; if (gap > best + 1e-6) { best = gap; dir = x + gap / 2; } });
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text'), R = best > 2.2 ? 7 : 8.5;
      for (const [k, x] of Object.entries({ x: P.x + R * Math.cos(dir), y: P.y + R * Math.sin(dir), 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'mol-charge', fill: q > 0 ? '#ffd84a' : '#79c0ff' })) t.setAttribute(k, x);
      t.setAttribute('style', 'font: bold 10px sans-serif');
      t.textContent = (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−');
      W.vertices.push(t); done.push(v.id);
    }
    return done;
  }
  function newDrawer(opts) {
    const drawer = new SmilesDrawer.SvgDrawer(opts), pre = drawer.preprocessor, run = pre.processGraph.bind(pre);
    pre.processGraph = () => { run(); fixEZ(pre.graph); fixStereo(pre.graph); };
    const verts = drawer.drawVertices.bind(drawer);
    drawer.drawVertices = debug => { verts(debug); drawCarbonCharges(drawer); };
    return drawer;
  }

  function drawAll(root) {
    const els = root.querySelectorAll('svg[data-smiles]');
    if (!window.SmilesDrawer) {
      els.forEach(el => { el.outerHTML = `<code class="mol-fallback">${el.dataset.smiles}</code>`; });
      return;
    }
    els.forEach(el => {
      const smi = el.dataset.smiles;
      const w = +el.getAttribute('width'), h = +el.getAttribute('height');
      const drawer = newDrawer({
        width: w, height: h, padding: 6, bondThickness: 1.2, bondLength: 22,
        fontSizeLarge: 9, fontSizeSmall: 6, compactDrawing: false,
        themes: { dq: THEME },
      });
      SmilesDrawer.parse(smi,
        tree => {
          drawer.draw(tree, el, 'dq');
          el.setAttribute('width', w); el.setAttribute('height', h);
          el.style.width = w + 'px'; el.style.height = h + 'px';
          fitView(el, w, h);
        },
        () => { el.outerHTML = `<code class="mol-fallback">${smi}</code>`; });
    });
  }

  return { svgTag, autoTag, drawAll, newDrawer, stereoCheck };
})();
