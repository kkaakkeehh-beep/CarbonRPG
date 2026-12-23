// =============================================================
// sprites.js — タイルとキャラクターをコードだけで描く（画像ファイルなし）
// 1 タイル = 16×16 の「ドット」。s はタイルの実寸ピクセル。
// =============================================================
const Sprites = (() => {
  const hash = (x, y, k = 0) => {
    let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // ドット単位で四角を塗る
  function dot(ctx, ox, oy, s, gx, gy, gw, gh, color) {
    const u = s / 16;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(ox + gx * u), Math.round(oy + gy * u), Math.ceil(gw * u), Math.ceil(gh * u));
  }
  function circle(ctx, ox, oy, s, gx, gy, r, fill, stroke) {
    const u = s / 16;
    ctx.beginPath();
    ctx.arc(ox + gx * u, oy + gy * u, r * u, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = Math.max(1, u); ctx.stroke(); }
  }
  function poly(ctx, ox, oy, s, pts, fill, stroke) {
    const u = s / 16;
    ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(ox + x * u, oy + y * u) : ctx.moveTo(ox + x * u, oy + y * u));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = Math.max(1, u); ctx.stroke(); }
  }

  // ---- タイル --------------------------------------------------
  const GRASS = '#3f8f3f';
  const PATHLIKE = new Set([',', '=', 'D', 'E', 'o', 'Q']);
  const ICE = new Set(['凍', '雪', '壁', '出', '閉', '石']);
  const WATERLIKE = new Set(['~', '=', 'p', '綱', '割']);
  function grassBase(ctx, x, y, s, tx, ty, base = GRASS) {
    dot(ctx, x, y, s, 0, 0, 16, 16, base);
    for (let i = 0; i < 5; i++) {
      const gx = Math.floor(hash(tx, ty, i) * 15), gy = Math.floor(hash(tx, ty, i + 9) * 15);
      dot(ctx, x, y, s, gx, gy, 1, 1, '#357a36');
    }
  }

  const TILE = {
    '.': (c, x, y, s, tx, ty) => grassBase(c, x, y, s, tx, ty),
    'g': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#2f7a35');
      for (let i = 0; i < 6; i++) {
        const gx = 1 + Math.floor(hash(tx, ty, i) * 13), gy = 3 + Math.floor(hash(tx, ty, i + 5) * 9);
        dot(c, x, y, s, gx, gy, 1, 4, '#5cb85c');
        dot(c, x, y, s, gx + 1, gy + 1, 1, 3, '#256b2c');
      }
    },
    ',': (c, x, y, s, tx, ty, nb) => {
      grassBase(c, x, y, s, tx, ty);
      const road = d => PATHLIKE.has(nb(...d));
      const N = road([0, -1]), S = road([0, 1]), W = road([-1, 0]), E = road([1, 0]);
      // 道の本体（つながっていない辺は 2 ドット内側に寄せる）
      const l = W ? 0 : 2, r = E ? 16 : 14, t = N ? 0 : 2, b = S ? 16 : 14;
      dot(c, x, y, s, l, t, r - l, b - t, '#c8a96b');
      // 角を丸める
      if (!N && !W) dot(c, x, y, s, l, t, 1, 1, GRASS);
      if (!N && !E) dot(c, x, y, s, r - 1, t, 1, 1, GRASS);
      if (!S && !W) dot(c, x, y, s, l, b - 1, 1, 1, GRASS);
      if (!S && !E) dot(c, x, y, s, r - 1, b - 1, 1, 1, GRASS);
      // ふちの影と、ところどころの小石
      if (!N) dot(c, x, y, s, l + 1, t, r - l - 2, 1, '#b39457');
      if (!W) dot(c, x, y, s, l, t + 1, 1, b - t - 2, '#b39457');
      for (let i = 0; i < 3; i++) dot(c, x, y, s, 3 + Math.floor(hash(tx, ty, i) * 10), 3 + Math.floor(hash(tx, ty, i + 3) * 10), 2, 1, '#a88a50');
      // 草がはみ出したふち
      for (const [side, on] of [['N', !N], ['S', !S], ['W', !W], ['E', !E]]) {
        if (!on) continue;
        for (let i = 0; i < 3; i++) {
          const k = 3 + Math.floor(hash(tx, ty, i + 20 + side.charCodeAt(0)) * 10);
          if (side === 'N') dot(c, x, y, s, k, t, 1, 1, '#4f9d4f');
          if (side === 'S') dot(c, x, y, s, k, b - 1, 1, 1, '#4f9d4f');
          if (side === 'W') dot(c, x, y, s, l, k, 1, 1, '#4f9d4f');
          if (side === 'E') dot(c, x, y, s, r - 1, k, 1, 1, '#4f9d4f');
        }
      }
    },
    'T': (c, x, y, s, tx, ty) => {
      grassBase(c, x, y, s, tx, ty);
      const ox = (hash(tx, ty, 31) - 0.5) * 2, r = 6.3 + hash(tx, ty, 32) * 1.4;
      const dark = hash(tx, ty, 33) < 0.5 ? '#1f5c2b' : '#1b5427';
      dot(c, x, y, s, 7 + ox, 11, 3, 5, '#6b4423');
      circle(c, x, y, s, 8 + ox, 7.2, r, dark);
      circle(c, x, y, s, 6 + ox, 5.4, r * 0.42, '#2e7d3a');
      circle(c, x, y, s, 10.5 + ox, 9, r * 0.25, '#246b31');
    },
    '~': (c, x, y, s, tx, ty, nb) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#2f6fbf');
      const o = Math.floor(hash(tx, ty) * 6);
      dot(c, x, y, s, 2 + o, 6, 5, 1, '#7fb2ee');
      dot(c, x, y, s, 8 - o / 2, 11, 5, 1, '#7fb2ee');
      const land = d => !WATERLIKE.has(nb(...d));
      if (land([0, -1])) { dot(c, x, y, s, 0, 0, 16, 2, '#2a5fa6'); dot(c, x, y, s, 0, 2, 16, 1, '#cfe6ff'); }
      if (land([0, 1])) { dot(c, x, y, s, 0, 13, 16, 1, '#cfe6ff'); dot(c, x, y, s, 0, 14, 16, 2, ICE.has(nb(0, 1)) ? '#8fbcd6' : '#5a8a4a'); }
      if (land([-1, 0])) dot(c, x, y, s, 0, 0, 1, 16, '#cfe6ff');
      if (land([1, 0])) dot(c, x, y, s, 15, 0, 1, 16, '#cfe6ff');
    },
    '=': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#2f6fbf');
      for (let i = 0; i < 4; i++) { dot(c, x, y, s, 2, i * 4, 12, 3, '#a8763f'); dot(c, x, y, s, 2, i * 4 + 3, 12, 1, '#7a5230'); }
      dot(c, x, y, s, 1, 0, 1, 16, '#5e3d1f'); dot(c, x, y, s, 14, 0, 1, 16, '#5e3d1f');
      for (const yy of [1, 7, 13]) { dot(c, x, y, s, 0, yy, 2, 2, '#4a2f16'); dot(c, x, y, s, 14, yy, 2, 2, '#4a2f16'); }
    },
    'f': (c, x, y, s, tx, ty) => {
      grassBase(c, x, y, s, tx, ty);
      const cols = ['#ff9ecb', '#ffe066', '#ffffff', '#c3a6ff'];
      for (let i = 0; i < 4; i++) {
        const gx = 1 + Math.floor(hash(tx, ty, i) * 12), gy = 1 + Math.floor(hash(tx, ty, i + 4) * 12);
        dot(c, x, y, s, gx, gy, 2, 2, cols[Math.floor(hash(tx, ty, i + 8) * 4)]);
      }
    },
    'm': (c, x, y, s, tx, ty) => {
      grassBase(c, x, y, s, tx, ty, '#4c6b55');
      c.fillStyle = 'rgba(200,205,215,0.35)'; c.fillRect(x, y, s, s);
    },
    'M': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#8d939e');
      circle(c, x, y, s, 5 + hash(tx, ty) * 6, 6, 4, '#b4bac4');
      circle(c, x, y, s, 10, 11, 3.5, '#a3a9b4');
    },
    'r': (c, x, y, s, tx, ty) => {
      grassBase(c, x, y, s, tx, ty);
      circle(c, x, y, s, 8, 9, 6, '#8a8f99');
      circle(c, x, y, s, 6, 7, 2.5, '#a9aeb7');
    },
    '#': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#3c4256');
      dot(c, x, y, s, 0, 0, 16, 3, '#555d78');
    },
    '_': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#cfd4de');
      dot(c, x, y, s, 0, 15, 16, 1, '#b5bbc8'); dot(c, x, y, s, 15, 0, 1, 16, '#b5bbc8');
    },
    'B': (c, x, y, s) => {
      TILE['_'](c, x, y, s);
      dot(c, x, y, s, 1, 2, 14, 13, '#6b4a2f');
      dot(c, x, y, s, 2, 3, 12, 11, '#f4f4f4');
      dot(c, x, y, s, 3, 4, 10, 3, '#cfd8ff');
    },
    'S': (c, x, y, s, tx, ty) => {
      TILE['_'](c, x, y, s);
      dot(c, x, y, s, 1, 1, 14, 14, '#7a5230');
      for (let r = 0; r < 3; r++) {
        dot(c, x, y, s, 2, 2 + r * 4.5, 12, 1, '#5a3a1e');
        for (let i = 0; i < 4; i++) {
          const col = ['#79c0ff', '#ff7b72', '#f2cc60', '#7ee787', '#d2a8ff'][Math.floor(hash(tx, ty, r * 4 + i) * 5)];
          dot(c, x, y, s, 2.5 + i * 3, 3 + r * 4.5, 2, 3, col);
        }
      }
    },
    'F': (c, x, y, s) => {
      TILE['_'](c, x, y, s);
      dot(c, x, y, s, 1, 1, 14, 14, '#8b93a3');
      dot(c, x, y, s, 2, 3, 12, 8, '#a8d8f0');
      dot(c, x, y, s, 2, 7, 12, 1, '#6e7686');
      dot(c, x, y, s, 2, 12, 12, 2, '#5d6474');
    },
    'W': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#d9c7a3');
      for (let r = 0; r < 4; r++) dot(c, x, y, s, 0, r * 4 + 3, 16, 1, '#b9a47c');
      dot(c, x, y, s, 5, 5, 6, 5, '#7fb2ee'); dot(c, x, y, s, 5, 5, 6, 1, '#5b88c4');
    },
    'R': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#9c3b2f');
      for (let r = 0; r < 4; r++) dot(c, x, y, s, 0, r * 4 + 3, 16, 1, '#7a2c22');
    },
    'h': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#a2763f');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, i * 4 + 3, 0, 1, 16, '#80592c');
    },
    'D': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#3c4256');
      dot(c, x, y, s, 2, 1, 12, 15, '#7a4b25');
      dot(c, x, y, s, 3, 2, 10, 13, '#94602f');
      dot(c, x, y, s, 11, 9, 1, 2, '#f2cc60');
    },
    'E': (c, x, y, s) => {
      TILE['h'](c, x, y, s);
      dot(c, x, y, s, 3, 3, 10, 13, '#5a3a1e');
      dot(c, x, y, s, 10, 9, 1, 2, '#f2cc60');
    },

    // ---- 第 2 章（港） ----
    'o': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#9a958c');
      for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) {
        const ox = (r % 2) * 4 + k * 8;
        dot(c, x, y, s, ox + 0.5, r * 4 + 0.5, 7, 3, hash(tx * 3 + k, ty * 5 + r) < 0.5 ? '#aaa59b' : '#b3ada2');
      }
    },
    's': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#e3cf9a');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, Math.floor(hash(tx, ty, i) * 15), Math.floor(hash(tx, ty, i + 4) * 15), 1, 1, '#c9b27a');
    },
    'p': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#2f6fbf');
      for (let i = 0; i < 4; i++) { dot(c, x, y, s, 0, i * 4, 16, 3, '#a8763f'); dot(c, x, y, s, 0, i * 4 + 3, 16, 1, '#7a5230'); }
      dot(c, x, y, s, 3, 0, 1, 16, '#8a5f33'); dot(c, x, y, s, 12, 0, 1, 16, '#8a5f33');
    },
    'O': (c, x, y, s) => {
      TILE['o'](c, x, y, s, 0, 0);
      circle(c, x, y, s, 8, 8, 7, '#8b93a3', '#555');
      circle(c, x, y, s, 8, 8, 5, '#5fa8e8');
      dot(c, x, y, s, 7, 3, 2, 6, '#cfe6ff');
    },
    'K': (c, x, y, s, tx, ty) => {
      TILE['o'](c, x, y, s, tx, ty);
      dot(c, x, y, s, 1, 6, 14, 9, '#7a5230');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, i * 4, 1, 4, 5, i % 2 ? '#f4f4f4' : '#d9534f');
      const cols = ['#f2cc60', '#7ee787', '#ff9b6a', '#d2a8ff'];
      for (let i = 0; i < 3; i++) circle(c, x, y, s, 4 + i * 4, 9, 1.6, cols[Math.floor(hash(tx, ty, i) * 4)]);
    },
    'G': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#5a4a3a');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, 1 + i * 4, 1, 2, 15, '#8a8f99');
      dot(c, x, y, s, 0, 6, 16, 2, '#6e7686');
    },
    'w': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#6d6a66');
      dot(c, x, y, s, 0, 15, 16, 1, '#5d5a56'); dot(c, x, y, s, 15, 0, 1, 16, '#5d5a56');
      if (hash(tx, ty) < 0.3) dot(c, x, y, s, 4, 6, 3, 1, '#5d5a56');
    },
    'X': (c, x, y, s, tx, ty) => {
      TILE['w'](c, x, y, s, tx, ty);
      dot(c, x, y, s, 1, 2, 14, 13, '#9a6a3a');
      dot(c, x, y, s, 1, 2, 14, 1, '#b98a52'); dot(c, x, y, s, 1, 8, 14, 1, '#6b4423');
      dot(c, x, y, s, 7, 2, 1, 13, '#6b4423');
    },
    'L': (c, x, y, s, tx, ty, nb) => {
      TILE['s'](c, x, y, s, tx, ty);
      const top = nb(0, -1) !== 'L';
      dot(c, x, y, s, 3, 0, 10, 16, '#f4f4f4');
      dot(c, x, y, s, 3, 5, 10, 3, '#d9534f'); dot(c, x, y, s, 3, 12, 10, 3, '#d9534f');
      if (top) { dot(c, x, y, s, 2, 0, 12, 4, '#3c4256'); dot(c, x, y, s, 5, 1, 6, 3, '#ffe066'); }
    },
    '>': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#3c3a37');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, 2 + i, 2 + i * 3, 12 - i * 2, 2, i % 2 ? '#7a756e' : '#8f8a82');
    },
    '<': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#3c3a37');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, 5 - i, 2 + i * 3, 6 + i * 2, 2, i % 2 ? '#8f8a82' : '#a6a199');
    },
    'c': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#7a2c3a');
      dot(c, x, y, s, 1, 1, 14, 14, '#923a4a');
      dot(c, x, y, s, 7, 7, 2, 2, '#f2cc60');
    },
    'k': (c, x, y, s) => {
      TILE['_'](c, x, y, s);
      dot(c, x, y, s, 1, 4, 14, 9, '#6b4423');
      dot(c, x, y, s, 1, 4, 14, 2, '#8a5f33');
      dot(c, x, y, s, 3, 2, 4, 3, '#f4f4f4'); dot(c, x, y, s, 10, 1, 2, 4, '#2a2a2a');
    },
    'd': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#5a4a3a');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, Math.floor(hash(tx, ty, i) * 15), Math.floor(hash(tx, ty, i + 4) * 15), 2, 1, '#4a3c2e');
    },
    'q': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#8b93a3');
      dot(c, x, y, s, 0, 0, 16, 1, '#a3abba'); dot(c, x, y, s, 0, 0, 1, 16, '#a3abba');
    },
    '|': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#1d2a4a');
      dot(c, x, y, s, 0, 6, 16, 2, '#c9ced8'); dot(c, x, y, s, 0, 12, 16, 2, '#c9ced8');
      for (let i = 0; i < 3; i++) dot(c, x, y, s, 1 + i * 6, 6, 2, 10, '#c9ced8');
    },
    'Y': (c, x, y, s) => {
      TILE['q'](c, x, y, s);
      circle(c, x, y, s, 8, 8, 6.5, '#3c4256', '#222');
      circle(c, x, y, s, 8, 8, 4, '#ffe066');
      circle(c, x, y, s, 8, 8, 2, '#fff8c8');
    },

    // ---- 第 3 章（芳香族の王国） ----
    'Z': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#d8d3c4');
      for (let r = 0; r < 4; r++) {
        dot(c, x, y, s, 0, r * 4 + 3, 16, 1, '#b7b09d');
        const off = (r + ty) % 2 ? 4 : 10;
        dot(c, x, y, s, off, r * 4, 1, 3, '#b7b09d');
      }
      dot(c, x, y, s, 0, 0, 16, 1, '#ece8dc');
      void tx;
    },
    'Q': (c, x, y, s, tx, ty, nb) => {
      TILE['b'](c, x, y, s, tx, ty);
      const wallL = nb(-1, 0) === 'Z', wallR = nb(1, 0) === 'Z';
      if (wallL) dot(c, x, y, s, 0, 0, 3, 16, '#c9c3b2');
      if (wallR) dot(c, x, y, s, 13, 0, 3, 16, '#c9c3b2');
      if (nb(0, -1) !== 'Q') { dot(c, x, y, s, 0, 0, 16, 3, '#c9c3b2'); for (let i = 0; i < 4; i++) dot(c, x, y, s, 1 + i * 4, 1, 2, 2, '#8a8f99'); }
    },
    'I': (c, x, y, s, tx, ty, nb) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#8d909c');
      for (let r = 0; r < 4; r++) dot(c, x, y, s, 0, r * 4 + 3, 16, 1, '#757885');
      if (nb(0, -1) !== 'I' && nb(0, -1) !== 'D') { dot(c, x, y, s, 0, 0, 16, 3, '#3a3d48'); for (let i = 0; i < 4; i++) dot(c, x, y, s, 1 + i * 4, 0, 2, 3, '#a5a8b3'); }
      if ((tx + ty) % 2) { dot(c, x, y, s, 6, 6, 4, 5, '#2a2c36'); dot(c, x, y, s, 7, 7, 2, 3, '#c9a7ff'); }
    },
    'l': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#b49a6a');
      for (let i = 0; i < 3; i++) {
        const gx = Math.floor(hash(tx, ty, i) * 12), gy = Math.floor(hash(tx, ty, i + 3) * 14);
        dot(c, x, y, s, gx, gy, 3, 1, '#957c4f'); dot(c, x, y, s, gx + 2, gy + 1, 1, 1, '#957c4f');
      }
    },
    // 王都の石畳は、六角形の敷石
    'b': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#e3ded0');
      const pts = [...Array(6)].map((_, i) => [8 + 6.2 * Math.cos(i * Math.PI / 3), 8 + 6.2 * Math.sin(i * Math.PI / 3)]);
      poly(c, x, y, s, pts, '#ebe7db', '#cfc8b6');
    },
    // ベンジル通り：環から側鎖が 1 本のびた敷石
    'n': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#bdb5a2');
      const pts = [...Array(6)].map((_, i) => [7 + 5 * Math.cos(i * Math.PI / 3), 8 + 5 * Math.sin(i * Math.PI / 3)]);
      poly(c, x, y, s, pts, '#c8c0ad', '#a39a85');
      dot(c, x, y, s, 12, 7.5, 4, 1, '#a39a85');
    },
    'J': (c, x, y, s) => gate(c, x, y, s, '#3d7dd8', 'o/p'),
    'V': (c, x, y, s) => gate(c, x, y, s, '#c0392b', 'm'),
    'N': (c, x, y, s) => gate(c, x, y, s, '#d4af37', 'p'),
    'i': (c, x, y, s, tx, ty, nb) => {
      TILE['b'](c, x, y, s, tx, ty);
      const vert = nb(0, -1) === 'Z' || nb(0, 1) === 'Z';
      if (vert) { dot(c, x, y, s, 0, 0, 2, 16, '#b7b09d'); dot(c, x, y, s, 14, 0, 2, 16, '#b7b09d'); }
      else { dot(c, x, y, s, 0, 0, 16, 2, '#b7b09d'); dot(c, x, y, s, 0, 14, 16, 2, '#b7b09d'); }
    },
    'U': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#3b5c9e');
      for (let r = 0; r < 4; r++) dot(c, x, y, s, 0, r * 4 + 3, 16, 1, '#2c4679');
    },
    'P': (c, x, y, s, tx) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#f4f1e8');
      dot(c, x, y, s, 0, 0, 16, 2, '#d4af37'); dot(c, x, y, s, 0, 14, 16, 2, '#c9b98f');
      if (tx % 2) { dot(c, x, y, s, 5, 4, 6, 8, '#7fb2ee'); dot(c, x, y, s, 5, 4, 6, 1, '#d4af37'); }
    },
    'A': (c, x, y, s, tx, ty, nb) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#2f4a8a');
      for (let r = 0; r < 4; r++) dot(c, x, y, s, 0, r * 4 + 3, 16, 1, '#243a6d');
      if (nb(0, -1) !== 'A') dot(c, x, y, s, 0, 0, 16, 2, '#d4af37');
      if (tx === 16 && nb(0, -1) !== 'A') {
        const pts = [...Array(6)].map((_, i) => [8 + 5 * Math.cos(Math.PI / 6 + i * Math.PI / 3), 9 + 5 * Math.sin(Math.PI / 6 + i * Math.PI / 3)]);
        poly(c, x, y, s, pts, null, '#d4af37'); circle(c, x, y, s, 8, 9, 2.6, null, '#d4af37');
      }
    },
    't': (c, x, y, s) => {
      TILE['_'](c, x, y, s);
      dot(c, x, y, s, 3, 1, 10, 14, '#3a3a44');
      dot(c, x, y, s, 4, 2, 8, 6, '#7a2c3a'); dot(c, x, y, s, 3, 9, 10, 3, '#5a5a66');
      dot(c, x, y, s, 3, 1, 10, 1, '#d4af37');
    },
    'u': (c, x, y, s, tx, ty) => {
      TILE['q'](c, x, y, s);
      c.fillStyle = 'rgba(180, 120, 255, 0.32)'; c.fillRect(x, y, s, s);
      if (hash(tx, ty) < 0.5) dot(c, x, y, s, 3 + Math.floor(hash(tx, ty, 2) * 9), 3 + Math.floor(hash(tx, ty, 3) * 9), 1, 1, '#f0e0ff');
    },
    'y': (c, x, y, s) => {
      TILE['q'](c, x, y, s);
      dot(c, x, y, s, 3, 9, 10, 6, '#3a3d48');
      c.save(); c.shadowColor = '#c08cff'; c.shadowBlur = s / 2;
      circle(c, x, y, s, 8, 7, 5.5, '#b48cff', '#6b3fb0');
      c.restore();
      circle(c, x, y, s, 8, 7, 2.5, '#f6eaff');
    },
    'e': (c, x, y, s, tx, ty) => {
      TILE['b'](c, x, y, s, tx, ty);
      dot(c, x, y, s, 1, 6, 14, 9, '#7a5230');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, i * 4, 1, 4, 5, i % 2 ? '#f4f4f4' : '#6b4fb0');
      const cols = ['#f2cc60', '#7ee787', '#ff9b6a'];
      for (let i = 0; i < 3; i++) {
        const pts = [...Array(6)].map((_, k) => [4 + i * 4 + 1.5 * Math.cos(k * Math.PI / 3), 9.5 + 1.5 * Math.sin(k * Math.PI / 3)]);
        poly(c, x, y, s, pts, cols[Math.floor(hash(tx, ty, i) * 3)]);
      }
    },
    'a': (c, x, y, s, tx, ty) => {
      TILE['b'](c, x, y, s, tx, ty);
      const hex = r => [...Array(6)].map((_, i) => [8 + r * Math.cos(Math.PI / 6 + i * Math.PI / 3), 8 + r * Math.sin(Math.PI / 6 + i * Math.PI / 3)]);
      poly(c, x, y, s, hex(7.5), '#a7adbb', '#6e7686');
      poly(c, x, y, s, hex(5.6), '#5fa8e8');
      circle(c, x, y, s, 8, 8, 3, null, '#cfe6ff');
      dot(c, x, y, s, 7.5, 2.5, 1, 5, '#e8f4ff');
    },

    // ---- 第 4 章（鏡の回廊） ----
    // 森の北の出口（第 4 章まで木でふさがっている。開くと道になる）
    'x': (c, x, y, s, tx, ty) => TILE['T'](c, x, y, s, tx, ty),
    // 山の岩肌
    'H': (c, x, y, s, tx, ty, nb) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#5f6472');
      for (let r = 0; r < 3; r++) dot(c, x, y, s, 0, 4 + r * 5 + Math.floor(hash(tx, ty, r) * 2), 16, 1, '#4d515e');
      for (let i = 0; i < 3; i++) dot(c, x, y, s, Math.floor(hash(tx, ty, i + 4) * 13), Math.floor(hash(tx, ty, i + 7) * 13), 3, 2, '#727786');
      if (nb(0, -1) !== 'H') { dot(c, x, y, s, 0, 0, 16, 2, '#8a8f9c'); dot(c, x, y, s, 0, 2, 16, 1, '#4d515e'); }
    },
    // 夜空（星が散らばる）
    '`': (c, x, y, s, tx, ty) => {
      const g = c.createLinearGradient(0, y, 0, y + s);
      g.addColorStop(0, ty < 2 ? '#070920' : '#11123a'); g.addColorStop(1, ty < 2 ? '#0d0f2e' : '#1b1846');
      c.fillStyle = g; c.fillRect(x, y, s, s);
      for (let i = 0; i < 3; i++) if (hash(tx, ty, i + 20) < 0.5) dot(c, x, y, s, Math.floor(hash(tx, ty, i) * 15), Math.floor(hash(tx, ty, i + 3) * 15), 1, 1, i ? '#cfd6ff' : '#ffffff');
      if (hash(tx, ty, 31) < 0.12) { dot(c, x, y, s, 7, 5, 1, 5, '#e8ecff'); dot(c, x, y, s, 5, 7, 5, 1, '#e8ecff'); }
    },
    // 白い大理石の壁
    'C': (c, x, y, s, tx, ty, nb) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#e9e6dc');
      for (let r = 0; r < 4; r++) { dot(c, x, y, s, 0, r * 4 + 3, 16, 1, '#cfcabb'); dot(c, x, y, s, (r + ty) % 2 ? 3 : 11, r * 4, 1, 3, '#cfcabb'); }
      if (nb(0, 1) !== 'C' && nb(0, 1) !== '1') dot(c, x, y, s, 0, 14, 16, 2, '#b9b3a2');
      if (nb(0, -1) !== 'C') { dot(c, x, y, s, 0, 0, 16, 2, '#d4af37'); }
      void tx;
    },
    // 大理石の床（金の象眼）
    '9': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, (tx + ty) % 2 ? '#dcd8cc' : '#e6e2d7');
      dot(c, x, y, s, 0, 0, 16, 1, '#cbc6b7'); dot(c, x, y, s, 0, 0, 1, 16, '#cbc6b7');
      circle(c, x, y, s, 0, 0, 1.4, '#d4af37');
    },
    // 柱（縦溝つき）
    '1': (c, x, y, s, tx, ty) => {
      TILE['9'](c, x, y, s, tx, ty);
      dot(c, x, y, s, 2, 0, 12, 2, '#d4af37'); dot(c, x, y, s, 3, 2, 10, 12, '#f7f5ef');
      for (let i = 0; i < 3; i++) dot(c, x, y, s, 5 + i * 2.5, 3, 1, 10, '#d9d4c6');
      dot(c, x, y, s, 3, 2, 2, 12, '#ffffff'); dot(c, x, y, s, 11, 2, 2, 12, '#cfc9b9');
      dot(c, x, y, s, 2, 14, 12, 2, '#b9b3a2');
    },
    // 柱廊の奥の暗がり
    '"': (c, x, y, s) => { const g = c.createLinearGradient(0, y, 0, y + s); g.addColorStop(0, '#15162e'); g.addColorStop(1, '#262849'); c.fillStyle = g; c.fillRect(x, y, s, s); },
    // 正面の大扉（飾り）
    '7': (c, x, y, s, tx, ty, nb) => {
      TILE['"'](c, x, y, s);
      dot(c, x, y, s, 2, 0, 12, 16, '#c9d3e6'); dot(c, x, y, s, 7.5, 0, 1, 16, '#8a96b0');
      dot(c, x, y, s, 2, 0, 1, 16, '#d4af37'); dot(c, x, y, s, 13, 0, 1, 16, '#d4af37');
      if (nb(0, -1) !== '7') dot(c, x, y, s, 2, 0, 12, 2, '#d4af37');
      circle(c, x, y, s, 6, 9, 0.8, '#d4af37'); circle(c, x, y, s, 10, 9, 0.8, '#d4af37');
    },
    // 大理石の階段
    '8': (c, x, y, s) => {
      for (let i = 0; i < 4; i++) { dot(c, x, y, s, 0, i * 4, 16, 3, '#f1eee6'); dot(c, x, y, s, 0, i * 4 + 3, 16, 1, '#bdb7a7'); }
    },
    // 青い炎のかがり火
    '+': (c, x, y, s, tx, ty) => {
      TILE['9'](c, x, y, s, tx, ty);
      dot(c, x, y, s, 6, 11, 4, 5, '#8a8f99'); poly(c, x, y, s, [[3, 8], [13, 8], [11, 12], [5, 12]], '#d4af37', '#8a6a1a');
      c.save(); c.shadowColor = '#7fd4ff'; c.shadowBlur = s / 2;
      poly(c, x, y, s, [[5, 8], [8, 0.5], [11, 8]], '#5fb8ff'); poly(c, x, y, s, [[6.5, 8], [8, 3.5], [9.5, 8]], '#e8f8ff');
      c.restore();
    },
    // 鏡の湖（波ひとつない水面。映り込みはマップの描画で重ねる）
    'v': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#0f1d3d');
      if (hash(tx, ty, 2) < 0.25) dot(c, x, y, s, Math.floor(hash(tx, ty) * 12), Math.floor(hash(tx, ty, 1) * 15), 4, 1, '#22386a');
    },
    // 湖に映った扉へ続く道（歩ける水面）
    'z': (c, x, y, s, tx, ty) => {
      TILE['v'](c, x, y, s, tx, ty);
      dot(c, x, y, s, 7, 2 + (ty % 2) * 6, 2, 2, '#9fd0ff');
    },
    // 鏡が割れたあとの湖（さざ波）
    'j': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#1d3b6e');
      for (let i = 0; i < 2; i++) { const gx = Math.floor(hash(tx, ty, i) * 10), gy = 3 + i * 7; dot(c, x, y, s, gx, gy, 5, 1, '#6f9bd8'); dot(c, x, y, s, gx + 1, gy - 1, 3, 1, '#b8d4ff'); }
    },
    // 鏡の広間：鏡の床・ガラスの壁・スイッチ・閉じた格子
    '%': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, (tx + ty) % 2 ? '#c4d0e4' : '#ccd8ea');
      dot(c, x, y, s, 0, 0, 16, 1, '#a9b6cd'); dot(c, x, y, s, 0, 0, 1, 16, '#a9b6cd');
      for (let i = 0; i < 3; i++) dot(c, x, y, s, 9 + i, 3 + i * 2, 4 - i, 1, 'rgba(255,255,255,.7)');
    },
    '!': (c, x, y, s, tx, ty) => {
      TILE['%'](c, x, y, s, tx, ty);
      c.fillStyle = 'rgba(150, 220, 255, 0.45)'; c.fillRect(x + s * 0.2, y, s * 0.6, s);
      dot(c, x, y, s, 4, 0, 1, 16, '#eaf8ff'); dot(c, x, y, s, 11, 0, 1, 16, '#7fb0d8');
      dot(c, x, y, s, 6, (ty * 5) % 12, 2, 3, 'rgba(255,255,255,.8)');
    },
    '$': (c, x, y, s, tx, ty) => {
      TILE['%'](c, x, y, s, tx, ty);
      c.save(); c.shadowColor = '#ffe58a'; c.shadowBlur = s / 3;
      circle(c, x, y, s, 8, 8, 5.5, '#f6f1d0', '#d4af37'); c.restore();
      circle(c, x, y, s, 8, 8, 3, null, '#d4af37'); dot(c, x, y, s, 7.5, 4, 1, 8, '#d4af37');
    },
    '[': (c, x, y, s, tx, ty) => mirrorGate(c, x, y, s, tx, ty),
    ']': (c, x, y, s, tx, ty) => mirrorGate(c, x, y, s, tx, ty),
    '}': (c, x, y, s, tx, ty) => mirrorGate(c, x, y, s, tx, ty),
    // 婚礼の間：赤いじゅうたん・長いす・祭壇
    '&': (c, x, y, s, tx, ty) => {
      TILE['9'](c, x, y, s, tx, ty);
      dot(c, x, y, s, 2, 0, 12, 16, '#9b1d2b'); dot(c, x, y, s, 2, 0, 1, 16, '#d4af37'); dot(c, x, y, s, 13, 0, 1, 16, '#d4af37');
      if (ty % 2) dot(c, x, y, s, 7, 7, 2, 2, '#d4af37');
    },
    ':': (c, x, y, s, tx, ty) => {
      TILE['9'](c, x, y, s, tx, ty);
      dot(c, x, y, s, 0, 3, 16, 4, '#7a4b2a'); dot(c, x, y, s, 0, 8, 16, 4, '#8f5a33'); dot(c, x, y, s, 0, 3, 16, 1, '#a8703f');
      dot(c, x, y, s, 1, 12, 2, 3, '#5a3519'); dot(c, x, y, s, 13, 12, 2, 3, '#5a3519');
    },
    '^': (c, x, y, s, tx, ty) => {
      TILE['9'](c, x, y, s, tx, ty);
      dot(c, x, y, s, 1, 5, 14, 11, '#f4f1e8'); dot(c, x, y, s, 1, 5, 14, 3, '#d4af37'); dot(c, x, y, s, 6, 8, 4, 8, '#e3d9b8');
      c.save(); c.shadowColor = '#ffd27a'; c.shadowBlur = s / 4;
      dot(c, x, y, s, 3, 1, 1.5, 4, '#f4f4f4'); dot(c, x, y, s, 11.5, 1, 1.5, 4, '#f4f4f4');
      circle(c, x, y, s, 3.75, 0.8, 0.8, '#ffd27a'); circle(c, x, y, s, 12.25, 0.8, 0.8, '#ffd27a');
      c.restore();
    },
    // 奥の院の大鏡（割れると ? になる）
    '@': (c, x, y, s, tx, ty, nb) => bigMirror(c, x, y, s, tx, ty, nb, false),
    '?': (c, x, y, s, tx, ty, nb) => bigMirror(c, x, y, s, tx, ty, nb, true),

    // ---- 第 5 章：廃液街 ----
    // 研究所のドラフト（奥に階段が隠れている）。開くと '>' になる
    '(': (c, x, y, s, tx, ty, nb) => { TILE['F'](c, x, y, s, tx, ty, nb); dot(c, x, y, s, 2, 13, 12, 1, '#555'); },
    // 廃液街の壁（コンクリートと配管）
    '0': (c, x, y, s, tx, ty, nb) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#2b3436');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, Math.floor(hash(tx, ty, i) * 14), Math.floor(hash(tx, ty, i + 4) * 14), 2, 1, '#3a4547');
      if (ty % 3 === 0) { dot(c, x, y, s, 0, 5, 16, 3, '#5d6b63'); dot(c, x, y, s, 0, 5, 16, 1, '#7d8c82'); if (tx % 4 === 0) dot(c, x, y, s, 6, 4, 3, 5, '#8a7a4a'); }
      if (nb(0, 1) !== '0') dot(c, x, y, s, 0, 14, 16, 2, '#1a2022');
      if (hash(tx, ty, 9) < 0.15) dot(c, x, y, s, 9, 8, 1, 6, '#5fd4a0');   // したたる液
    },
    // ぬれたコンクリートの床
    '2': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, (tx + ty) % 2 ? '#4a5552' : '#4f5a57');
      if (hash(tx, ty, 3) < 0.3) { c.fillStyle = 'rgba(95, 212, 160, .18)'; c.beginPath(); c.ellipse(x + s * 0.5, y + s * 0.6, s * 0.3, s * 0.12, 0, 0, Math.PI * 2); c.fill(); }
      dot(c, x, y, s, 0, 0, 16, 1, '#3e4846');
    },
    // 配管の橋（金網）
    '3': (c, x, y, s, tx, ty) => {
      TILE['4'](c, x, y, s, tx, ty);
      dot(c, x, y, s, 1, 2, 14, 12, '#6e7778');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, 1, 3 + i * 3, 14, 1, '#4a5253');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, 2 + i * 4, 2, 1, 12, '#4a5253');
      dot(c, x, y, s, 0, 1, 16, 1, '#a9b2b3'); dot(c, x, y, s, 0, 14, 16, 1, '#a9b2b3');
    },
    // うっすら光る液（通れない）
    '4': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#0f3b33');
      for (let i = 0; i < 2; i++) { const gx = Math.floor(hash(tx, ty, i) * 11), gy = 3 + i * 7; dot(c, x, y, s, gx, gy, 5, 1, '#2fae86'); }
      if (hash(tx, ty, 5) < 0.3) circle(c, x, y, s, 4 + hash(tx, ty, 6) * 8, 4 + hash(tx, ty, 7) * 8, 1, 'rgba(160, 255, 210, .6)');
    },
    // 古いタンク（さびた鉄）
    '5': (c, x, y, s, tx, ty, nb) => {
      TILE['2'](c, x, y, s, tx, ty);
      dot(c, x, y, s, 1, 0, 14, 16, '#6b5a48');
      dot(c, x, y, s, 1, 0, 3, 16, '#85705a'); dot(c, x, y, s, 12, 0, 3, 16, '#4e4235');
      if (nb(0, -1) !== '5') dot(c, x, y, s, 1, 0, 14, 2, '#9a8468');
      if (ty % 2) dot(c, x, y, s, 1, 8, 14, 1, '#3e342a');
      for (let i = 0; i < 3; i++) if (hash(tx, ty, i + 11) < 0.5) dot(c, x, y, s, 3 + i * 4, 3 + i * 3, 2, 2, '#a0522d');   // さび
    },
    // ホスフィンオキシドが結晶になる前の、液の切れ目（通れない）/ 結晶の足場
    '6': (c, x, y, s, tx, ty) => TILE['4'](c, x, y, s, tx, ty),
    '{': (c, x, y, s, tx, ty) => {
      TILE['4'](c, x, y, s, tx, ty);
      poly(c, x, y, s, [[1, 3], [15, 2], [14, 14], [2, 13]], '#e8f4ff', '#9ab4d0');
      for (let i = 0; i < 3; i++) dot(c, x, y, s, 3 + i * 4, 4 + i * 2, 3, 1, '#ffffff');
    },
    // 分液区：有機層（黄色がかった油）と水層（青い水）の床、漏斗のガラスの壁
    '*': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, (tx + ty) % 2 ? '#a08a3c' : '#a8913f');
      for (let i = 0; i < 2; i++) if (hash(tx, ty, i) < 0.5) circle(c, x, y, s, 3 + hash(tx, ty, i + 2) * 10, 3 + hash(tx, ty, i + 4) * 10, 1.4, 'rgba(255, 230, 140, .5)');
      dot(c, x, y, s, 0, 0, 16, 1, '#8a7632');
    },
    '-': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, (tx + ty) % 2 ? '#2f5f8f' : '#336697');
      dot(c, x, y, s, Math.floor(hash(tx, ty) * 10), 5 + Math.floor(hash(tx, ty, 1) * 6), 5, 1, '#5d93c7');
      dot(c, x, y, s, 0, 0, 16, 1, '#284f78');
    },
    '/': (c, x, y, s, tx, ty, nb) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#9fb8c8');
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + s * 0.15, y, s * 0.15, s);
      dot(c, x, y, s, 0, 0, 16, 1, '#e8f4ff'); dot(c, x, y, s, 0, 15, 16, 1, '#6d8696');
      if (nb(0, 1) !== '/') dot(c, x, y, s, 0, 13, 16, 3, '#6d8696');
    },
    // 星の床（右にねじれた結晶と、左にねじれた結晶が、別々のまま並んで育っている）
    ')': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#1c2a3e');
      const right = (tx + ty) % 2 === 0;
      c.save(); c.shadowColor = right ? '#9fe0ff' : '#ffc6f0'; c.shadowBlur = s / 6;
      poly(c, x, y, s, right ? [[5, 13], [8, 3], [11, 6], [9, 13]] : [[11, 13], [8, 3], [5, 6], [7, 13]], right ? '#cdeeff' : '#ffe0f6', right ? '#6fb8e0' : '#e08ac8');
      c.restore();
      dot(c, x, y, s, 0, 15, 16, 1, '#0f1826');
    },
    // 反応槽（大きな機械。通れない）
    "'": (c, x, y, s, tx, ty, nb) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#3a4446');
      dot(c, x, y, s, 2, 0, 12, 16, '#56625f');
      if (nb(0, -1) !== "'") dot(c, x, y, s, 0, 0, 16, 2, '#8a9692');
      c.save(); c.shadowColor = '#5fd4a0'; c.shadowBlur = s / 4;
      if ((tx + ty) % 3 === 0) dot(c, x, y, s, 6, 6, 4, 4, '#5fd4a0');
      c.restore();
      dot(c, x, y, s, 2, 0, 1, 16, '#6e7a77'); dot(c, x, y, s, 13, 0, 1, 16, '#2a3234');
    },

    // ---- 第 6 章（錆びる村） ----
    // 日の当たる地面（木箱が乗ると、温まって割れる）
    '陽': (c, x, y, s, tx, ty) => {
      grassBase(c, x, y, s, tx, ty, '#6fae4a');
      dot(c, x, y, s, 0, 0, 16, 16, 'rgba(255, 226, 120, .5)');
      for (let i = 0; i < 3; i++) dot(c, x, y, s, 2 + Math.floor(hash(tx, ty, i + 40) * 12), 2 + Math.floor(hash(tx, ty, i + 44) * 12), 1, 1, '#fff6c8');
    },
    // ランプのともった柱（まわりのマスが温かい）
    '灯': (c, x, y, s, tx, ty) => {
      grassBase(c, x, y, s, tx, ty);
      const g = c.createRadialGradient(x + s / 2, y + s * 0.3, 0, x + s / 2, y + s * 0.3, s * 0.7);
      g.addColorStop(0, 'rgba(255, 200, 90, .55)'); g.addColorStop(1, 'rgba(255, 200, 90, 0)');
      c.fillStyle = g; c.fillRect(x, y, s, s);
      dot(c, x, y, s, 7, 6, 2, 10, '#4a3a2a'); dot(c, x, y, s, 5, 14, 6, 2, '#3a2a1a');
      dot(c, x, y, s, 5, 1, 6, 6, '#2a2a2a'); dot(c, x, y, s, 6, 2, 4, 4, '#ffd36b'); dot(c, x, y, s, 7, 3, 2, 2, '#fff4c4');
    },
    // 氷室の入口（冷たくて暗い。木箱を入れると割れない）
    '氷': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#7f8b99');
      for (let r = 0; r < 4; r++) dot(c, x, y, s, 0, r * 4 + 3, 16, 1, '#66717e');
      dot(c, x, y, s, 2, 3, 12, 13, '#1c2a3e'); dot(c, x, y, s, 3, 4, 10, 12, '#243954');
      c.strokeStyle = '#cfe8ff'; c.lineWidth = Math.max(1, s / 20);
      for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(x + s * (0.5 - 0.2 * Math.cos(a)), y + s * (0.6 - 0.2 * Math.sin(a))); c.lineTo(x + s * (0.5 + 0.2 * Math.cos(a)), y + s * (0.6 + 0.2 * Math.sin(a))); c.stroke(); }
    },
    // 油倉の木戸（閉じている）
    '門': (c, x, y, s) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#4a3420');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, i * 4 + 1, 1, 3, 15, '#7a5230');
      dot(c, x, y, s, 0, 4, 16, 2, '#3a2814'); dot(c, x, y, s, 0, 11, 16, 2, '#3a2814');
      dot(c, x, y, s, 11, 7, 2, 2, '#c9a227');
    },
    // 木の柵（閉じている）
    '柵': (c, x, y, s, tx, ty) => {
      grassBase(c, x, y, s, tx, ty);
      for (let i = 0; i < 3; i++) dot(c, x, y, s, 1 + i * 6, 2, 2, 13, '#8a5f33');
      dot(c, x, y, s, 0, 5, 16, 2, '#a8763f'); dot(c, x, y, s, 0, 10, 16, 2, '#a8763f');
    },
    // 風車小屋の屋上のまわり：朝焼けの空と、木の手すり
    '風': (c, x, y, s, tx, ty, nb) => {
      const g = c.createLinearGradient(x, y, x, y + s);
      g.addColorStop(0, ty < 2 ? '#f7c88a' : '#9ec4e8'); g.addColorStop(1, ty < 2 ? '#f4dca8' : '#c4dcf0');
      c.fillStyle = g; c.fillRect(x, y, s, s);
      if (hash(tx, ty) < 0.3) dot(c, x, y, s, 3, 4, 6, 2, 'rgba(255,255,255,.7)');
      const roof = d => nb(...d) === '屋' || nb(...d) === '樽';
      if (roof([0, 1])) { dot(c, x, y, s, 0, 11, 16, 2, '#8a5f33'); dot(c, x, y, s, 2, 9, 2, 7, '#6b4423'); dot(c, x, y, s, 12, 9, 2, 7, '#6b4423'); }
      if (roof([0, -1])) { dot(c, x, y, s, 0, 2, 16, 2, '#8a5f33'); }
      if (roof([1, 0])) { dot(c, x, y, s, 12, 0, 2, 16, '#8a5f33'); }
      if (roof([-1, 0])) { dot(c, x, y, s, 2, 0, 2, 16, '#8a5f33'); }
    },
    // 風車小屋の屋上の板
    '屋': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#a8763f');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, 0, i * 4 + 3, 16, 1, '#80592c');
      if (hash(tx, ty) < 0.35) dot(c, x, y, s, 3 + Math.floor(hash(tx, ty, 2) * 8), 1 + Math.floor(hash(tx, ty, 3) * 3) * 4, 3, 1, '#6b4423');
    },
    // スチレンの樽（ふたが半分開いている）
    '樽': (c, x, y, s) => {
      TILE['屋'](c, x, y, s, 0, 0);
      dot(c, x, y, s, 2, 3, 12, 13, '#8a5f33'); dot(c, x, y, s, 2, 6, 12, 1, '#5e3d1f'); dot(c, x, y, s, 2, 12, 12, 1, '#5e3d1f');
      dot(c, x, y, s, 3, 1, 10, 3, '#d8ecf4'); dot(c, x, y, s, 3, 1, 5, 2, '#6b4423');
    },
    // 坂の低い岩（朝日が上を越えて差しこむ。影を落とさない）
    '岩': (c, x, y, s, tx, ty) => {
      grassBase(c, x, y, s, tx, ty, '#6fae4a');
      dot(c, x, y, s, 0, 0, 16, 16, 'rgba(255, 226, 120, .35)');
      circle(c, x, y, s, 8, 10.5, 5, '#9aa0a6', '#5f656b'); circle(c, x, y, s, 6.5, 9, 1.6, '#c4c9ce');
    },
    // 村の西の藪（第 6 章で、油の小道への抜け道になる）
    '藪': (c, x, y, s, tx, ty) => {
      grassBase(c, x, y, s, tx, ty);
      for (let i = 0; i < 4; i++) circle(c, x, y, s, 3 + i * 3.4, 7 + (i % 2) * 3, 3.4, '#2d6b2f', '#1e4d22');
    },
    // ---- 第 7 章：結ばない港 ----
    '凍': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#cfe4f0');
      if (hash(tx, ty) < 0.55) { const a = 2 + hash(tx, ty, 3) * 8, b = 3 + hash(tx, ty, 4) * 9; dot(c, x, y, s, a, b, 4, 1, '#f2fafe'); dot(c, x, y, s, a + 1, b + 1, 2, 1, '#b4d2e4'); }
    },
    '雪': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#f6fafd');
      for (let i = 0; i < 5; i++) dot(c, x, y, s, hash(tx, ty, i) * 14, hash(tx, ty, i + 7) * 14, 2, 1, '#d5e2ee');
    },
    '壁': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#6f9fbe');
      const k = hash(tx, ty, 2) * 3;
      poly(c, x, y, s, [[0, 5 + k], [5, 1], [9 + k, 5], [13, 2], [16, 6], [16, 16], [0, 16]], '#8fbcd6');
      poly(c, x, y, s, [[5, 1], [9 + k, 5], [6, 16], [1, 16]], '#b6d8e9');
      dot(c, x, y, s, 0, 14, 16, 2, '#4f7f9f');
    },
    '割': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#0e2440');
      poly(c, x, y, s, [[2, 3], [7, 2], [6, 6], [3, 7]], '#a9c6da'); poly(c, x, y, s, [[9, 9], [14, 8], [13, 13], [8, 13]], '#a9c6da');
      dot(c, x, y, s, 3 + hash(tx, ty) * 6, 8, 4, 1, '#38608f');
    },
    '綱': (c, x, y, s, tx, ty, nb) => {
      TILE['~'](c, x, y, s, tx, ty, nb);
      for (let i = 0; i < 8; i++) dot(c, x, y, s, 7 + (i % 2), i * 2, 2, 2, i % 2 ? '#c9a05a' : '#a8803f');
    },
    '白': (c, x, y, s, tx, ty, nb) => {
      if (nb && (nb(0, 1) === '白' || nb(0, 1) === '戸')) {                             // 屋根（雪がのっている）
        const L = nb(-1, 0) !== '白', R = nb(1, 0) !== '白';
        dot(c, x, y, s, 0, 0, 16, 16, '#7f97ab'); dot(c, x, y, s, L ? 1 : 0, 0, 16 - (L ? 1 : 0) - (R ? 1 : 0), 9, '#fbfdff');
        dot(c, x, y, s, 2 + (tx % 3) * 2, 9, 5, 2, '#fbfdff'); dot(c, x, y, s, 0, 14, 16, 2, '#5f778b');
        return;
      }
      dot(c, x, y, s, 0, 0, 16, 16, '#e9eef2'); dot(c, x, y, s, 0, 0, 16, 3, '#fbfdff'); dot(c, x, y, s, 0, 13, 16, 3, '#b9c6d2'); dot(c, x, y, s, 0, 7, 16, 0.6, '#d3dce4');
    },
    '戸': (c, x, y, s) => { TILE['白'](c, x, y, s); dot(c, x, y, s, 4, 4, 8, 12, '#7f97ab'); dot(c, x, y, s, 5, 5, 6, 11, '#a9bfd0'); dot(c, x, y, s, 9.5, 10, 1, 1.5, '#4f6679'); },
    '石': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#5f6b7c'); dot(c, x, y, s, 0, 0, 16, 1, '#8391a4'); dot(c, x, y, s, 0, 8, 16, 1, '#465163');
      dot(c, x, y, s, 5 + (tx % 2) * 4, 1, 1, 7, '#465163'); dot(c, x, y, s, 9 - (ty % 2) * 4, 9, 1, 7, '#465163');
    },
    '床': (c, x, y, s, tx, ty) => { dot(c, x, y, s, 0, 0, 16, 16, '#4b3a3e'); for (let i = 0; i < 4; i++) dot(c, x, y, s, 0, i * 4, 16, 0.6, '#38292e'); dot(c, x, y, s, hash(tx, ty) * 14, Math.floor(hash(tx, ty, 1) * 4) * 4, 0.7, 4, '#38292e'); },
    '台': (c, x, y, s, tx, ty, nb) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#a8713f'); for (let i = 0; i < 4; i++) dot(c, x, y, s, i * 4, 0, 0.6, 16, '#8a5a30');
      if (nb(0, 1) !== '台') { dot(c, x, y, s, 0, 11, 16, 5, '#6a4322'); dot(c, x, y, s, 0, 10, 16, 1, '#f2cc60'); }
    },
    '席': (c, x, y, s) => { TILE['床'](c, x, y, s, 3, 3); dot(c, x, y, s, 3, 3, 10, 8, '#8a2436'); dot(c, x, y, s, 3, 10, 10, 4, '#a93347'); dot(c, x, y, s, 2, 8, 1.5, 6, '#5d1a24'); dot(c, x, y, s, 12.5, 8, 1.5, 6, '#5d1a24'); },
    '幕': (c, x, y, s) => { dot(c, x, y, s, 0, 0, 16, 16, '#7a1b2c'); for (let i = 0; i < 4; i++) { dot(c, x, y, s, i * 4, 0, 1.4, 16, '#58101e'); dot(c, x, y, s, i * 4 + 2.4, 0, 0.8, 16, '#a5324a'); } dot(c, x, y, s, 0, 14.5, 16, 1.5, '#d4af37'); },
    '扉': (c, x, y, s) => { TILE['幕'](c, x, y, s); dot(c, x, y, s, 3, 2, 10, 14, '#3a2a22'); dot(c, x, y, s, 4, 3, 8, 13, '#6a4a34'); dot(c, x, y, s, 10, 9, 1, 2, '#d4af37'); },
    '閉': (c, x, y, s) => { dot(c, x, y, s, 0, 0, 16, 16, '#7d3040'); dot(c, x, y, s, 7.5, 0, 1, 16, '#4a1522'); dot(c, x, y, s, 0, 0, 16, 2, '#d4af37'); for (const [a, b] of [[1, 3], [5, 5], [9, 3], [13, 6]]) poly(c, x, y, s, [[a, 2], [a + 2.4, 2], [a + 1.2, b + 5]], '#cfeaf7'); dot(c, x, y, s, 0, 13, 16, 3, 'rgba(210,236,248,.8)'); },
    '出': (c, x, y, s) => { dot(c, x, y, s, 0, 0, 16, 16, '#5d6a78'); dot(c, x, y, s, 2, 0, 12, 16, '#8fa3b4'); dot(c, x, y, s, 2, 0, 12, 2, '#3b4654'); },
    // 水路（溶媒ごとに色がちがう。名前は game.js が書く）
    '水': (c, x, y, s) => canal(c, x, y, s, '#2563a8', '#7fb2ee'),
    '醚': (c, x, y, s) => canal(c, x, y, s, '#857427', '#d9c86a'),
    '酢': (c, x, y, s) => canal(c, x, y, s, '#2c7a4c', '#7fd09c'),
    // ---- 第 8 章：群れの谷 ----
    '崖': (c, x, y, s, tx, ty, nb) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#544c58');
      const a = hash(tx, ty) * 5, b = hash(tx, ty, 2) * 4;
      poly(c, x, y, s, [[0, 4 + b], [5 + a, 1], [12, 5], [9, 12], [1, 11]], '#6d6472'); poly(c, x, y, s, [[9, 12], [12, 5], [16, 8], [16, 16], [6, 16]], '#473f4b');
      if (nb && nb(0, 1) !== '崖') dot(c, x, y, s, 0, 13, 16, 3, '#38313c');
    },
    '土': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#a8906a');
      if (hash(tx, ty) < 0.6) dot(c, x, y, s, 2 + hash(tx, ty, 3) * 10, 3 + hash(tx, ty, 4) * 9, 2, 1, '#8f7853');
      if (hash(tx, ty, 5) < 0.3) dot(c, x, y, s, 2 + hash(tx, ty, 6) * 10, 3 + hash(tx, ty, 7) * 9, 1.4, 1.4, '#c4ad84');
    },
    '礫': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#8d8680');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, hash(tx, ty, i) * 14, hash(tx, ty, i + 9) * 14, 1.6, 1.2, i % 2 ? '#a8a19a' : '#746d68');
    },
    '焦': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#2f282a');
      for (let i = 0; i < 3; i++) dot(c, x, y, s, hash(tx, ty, i) * 13, hash(tx, ty, i + 5) * 14, 3, 1, i ? '#1d181a' : '#4a4042');
    },
    // 谷の低い草地。森の草より青みがある
    '草': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#6b9a5e');
      if (hash(tx, ty) < 0.5) { const a = 2 + hash(tx, ty, 3) * 10, b = 3 + hash(tx, ty, 4) * 9; dot(c, x, y, s, a, b, 1, 3, '#557f4a'); dot(c, x, y, s, a + 1.6, b + 1, 1, 2, '#86b577'); }
    },
    // 低い石垣（またげる高さ）
    '垣': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#5d6156');
      for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) dot(c, x, y, s, i * 6 - (r + ty) % 2 * 3, r * 5.2 + 0.6, 5.4, 4.4, hash(tx * 3 + i, ty * 3 + r) < 0.5 ? '#8d9184' : '#a0a497');
      dot(c, x, y, s, 0, 0, 16, 1, '#c3c6ba');
    },
    // 石垣の、風穴の口（石の栓は map.paint が描く）
    '穴': (c, x, y, s, tx, ty) => { TILE['垣'](c, x, y, s, tx, ty); circle(c, x, y, s, 8, 8, 7, '#17161d', '#c3c6ba'); },
    // 段々畑のうね（歩けないが、手は上を通る）
    '畝': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#7a5836'); for (let i = 0; i < 4; i++) dot(c, x, y, s, 0, i * 4 + 3, 16, 1, '#5f4227');
      for (let i = 0; i < 3; i++) { const a = 2 + i * 5; poly(c, x, y, s, [[a, 5], [a + 1.5, 1.5], [a + 3, 5]], '#8fc05a'); poly(c, x, y, s, [[a, 12], [a + 1.5, 8.5], [a + 3, 12]], '#76a848'); }
    },
    '敷': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#a59a8a');
      dot(c, x, y, s, 0, 7.5, 16, 0.8, '#8a7f70'); dot(c, x, y, s, 0, 15.2, 16, 0.8, '#8a7f70'); dot(c, x, y, s, 4 + (tx % 2) * 5, 0, 0.8, 7.5, '#8a7f70'); dot(c, x, y, s, 10 - (tx % 2) * 5, 8, 0.8, 7.5, '#8a7f70');
    },
    // 谷の家：下が道なら窓のある壁、それ以外は屋根
    '家': (c, x, y, s, tx, ty, nb) => {
      if (nb && nb(0, 1) !== '家') {
        dot(c, x, y, s, 0, 0, 16, 16, '#d9c3a0'); dot(c, x, y, s, 0, 0, 16, 2, '#7b4a3a'); dot(c, x, y, s, 0, 14, 16, 2, '#8a7356');
        dot(c, x, y, s, 4, 4, 8, 7, '#5e4630'); dot(c, x, y, s, 5, 5, 2.6, 5, '#ffd58a'); dot(c, x, y, s, 8.4, 5, 2.6, 5, '#ffd58a');
        return;
      }
      dot(c, x, y, s, 0, 0, 16, 16, '#a35b45'); for (let i = 0; i < 4; i++) { dot(c, x, y, s, 0, i * 4 + 3, 16, 1, '#824534'); dot(c, x, y, s, (i % 2) * 4 + 2, i * 4, 1, 3, '#824534'); dot(c, x, y, s, (i % 2) * 4 + 10, i * 4, 1, 3, '#824534'); }
    },
    // 通りの突きあたりの大きな戸（6 人がかりで開く） / 坂へ続く木戸
    '重': (c, x, y, s) => { dot(c, x, y, s, 0, 0, 16, 16, '#4a2c12'); dot(c, x, y, s, 1, 0, 14, 16, '#8a5a2c'); for (let i = 1; i < 4; i++) dot(c, x, y, s, 1 + i * 3.5, 0, 0.7, 16, '#5e3a18'); dot(c, x, y, s, 1, 3, 14, 1.6, '#3b4048'); dot(c, x, y, s, 1, 11, 14, 1.6, '#3b4048'); },
    '木': (c, x, y, s) => { TILE['敷'](c, x, y, s, 0, 0); for (let i = 0; i < 4; i++) dot(c, x, y, s, 1 + i * 4, 3, 2, 12, '#7d5731'); dot(c, x, y, s, 0, 6, 16, 1.6, '#5e3f20'); dot(c, x, y, s, 0, 11, 16, 1.6, '#5e3f20'); },
    // 宿と仲人所の中
    '板': (c, x, y, s, tx, ty, nb) => {
      if (nb && nb(0, 1) !== '板') { dot(c, x, y, s, 0, 0, 16, 16, '#b98e62'); dot(c, x, y, s, 0, 0, 16, 3, '#6b4630'); dot(c, x, y, s, 0, 13, 16, 3, '#7d5438'); dot(c, x, y, s, 7.6, 3, 0.8, 10, '#a37a50'); }
      else { dot(c, x, y, s, 0, 0, 16, 16, '#6b4630'); dot(c, x, y, s, 2, 2, 12, 12, '#7d5438'); }
    },
    '間': (c, x, y, s, tx, ty) => { dot(c, x, y, s, 0, 0, 16, 16, '#c69c68'); for (let i = 0; i < 4; i++) dot(c, x, y, s, 0, i * 4, 16, 0.6, '#a67f50'); dot(c, x, y, s, hash(tx, ty) * 14, Math.floor(hash(tx, ty, 1) * 4) * 4, 0.7, 4, '#a67f50'); },
    '机': (c, x, y, s, tx, ty, nb) => {
      TILE['間'](c, x, y, s, tx, ty); const L = nb && nb(-1, 0) === '机' ? 0 : 1, R = nb && nb(1, 0) === '机' ? 16 : 15;
      dot(c, x, y, s, L, 3, R - L, 9, '#8a5a34'); dot(c, x, y, s, L, 3, R - L, 1.4, '#ab7748'); dot(c, x, y, s, L, 12, R - L, 2, '#5e3a1e');
      if ((tx + ty) % 2) { circle(c, x, y, s, 8, 7.4, 2.6, '#f4efe4', '#b9ad97'); circle(c, x, y, s, 8, 7.4, 1.3, '#ffd27a'); }
    },
    '寝': (c, x, y, s) => { TILE['間'](c, x, y, s, 1, 1); dot(c, x, y, s, 2, 1, 12, 14, '#7d5438'); dot(c, x, y, s, 3, 2, 10, 12, '#f1ede2'); dot(c, x, y, s, 3, 7, 10, 7, '#7f9fc9'); dot(c, x, y, s, 4.5, 3, 7, 3, '#ffffff'); },
    // ---- 第 9 章：窒素の抜ける坑道 ----
    // 坑道の床 / 掘った壁（下が床なら、丸太の支えが見える） / 出入口
    '坑': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#857a66');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, hash(tx, ty, i) * 14, hash(tx, ty, i + 9) * 14, 1.6, 1, i % 2 ? '#9a8f7a' : '#6f6554');
    },
    '掘': (c, x, y, s, tx, ty, nb) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#3a3036');
      const a = hash(tx, ty) * 5, b = hash(tx, ty, 2) * 5;
      poly(c, x, y, s, [[0, 5 + b], [5 + a, 2], [12, 5], [10, 11], [2, 12]], '#4a3f46'); poly(c, x, y, s, [[9, 12], [13, 7], [16, 9], [16, 16], [7, 16]], '#2f262c');
      if (nb && !['掘', undefined].includes(nb(0, 1))) { dot(c, x, y, s, 0, 11, 16, 5, '#2a2126'); if ((tx + ty) % 3 === 0) { dot(c, x, y, s, 6, 1, 4, 15, '#7d5731'); dot(c, x, y, s, 6, 1, 1.2, 15, '#a87a48'); } dot(c, x, y, s, 0, 1, 16, 2.4, '#6b4a2b'); dot(c, x, y, s, 0, 1, 16, 0.8, '#94693d'); }
    },
    '洞': (c, x, y, s) => { dot(c, x, y, s, 0, 0, 16, 16, '#6b4a2b'); dot(c, x, y, s, 0, 0, 16, 2, '#94693d'); dot(c, x, y, s, 2.4, 2, 11.2, 14, '#5e5546'); dot(c, x, y, s, 2.4, 2, 11.2, 3, '#2a2126'); },
    // 磨いた岩の壁と床（ジアゾの部屋） / 厚いガラス / 奥の戸（ジアゾが出ていったあとは、あいている）
    '磨': (c, x, y, s, tx, ty, nb) => { dot(c, x, y, s, 0, 0, 16, 16, '#8494a6'); poly(c, x, y, s, [[2, 0], [7, 0], [1, 16], [0, 16], [0, 6]], '#9fb0c0'); if (nb && nb(0, 1) !== '磨') { dot(c, x, y, s, 0, 13, 16, 3, '#5c6b7c'); } },
    '滑': (c, x, y, s, tx, ty) => { dot(c, x, y, s, 0, 0, 16, 16, '#b7c4d2'); poly(c, x, y, s, [[9, 0], [13, 0], [5, 16], [1, 16]], '#cbd6e1'); if ((tx + ty) % 2) dot(c, x, y, s, 0, 0, 16, 16, 'rgba(120,140,165,.12)'); },
    '硝': (c, x, y, s, tx, ty) => { TILE['滑'](c, x, y, s, tx, ty); dot(c, x, y, s, 0, 3, 16, 11, 'rgba(150,225,240,.72)'); dot(c, x, y, s, 0, 2, 16, 1.4, '#eefcff'); dot(c, x, y, s, 0, 13, 16, 1.6, '#5fa4b6'); poly(c, x, y, s, [[4, 4], [7, 4], [4, 13], [1, 13]], 'rgba(255,255,255,.55)'); },
    '扇': (c, x, y, s, tx, ty) => { TILE['硝'](c, x, y, s, tx, ty); dot(c, x, y, s, 1, 2, 1.4, 13, '#48606e'); dot(c, x, y, s, 13.6, 2, 1.4, 13, '#48606e'); dot(c, x, y, s, 11, 8, 1.4, 2.4, '#2d3d48'); },
    '奥': (c, x, y, s) => { dot(c, x, y, s, 0, 0, 16, 16, '#5c6b7c'); dot(c, x, y, s, 2, 2, 12, 14, '#2f3a48'); dot(c, x, y, s, 3, 3, 10, 13, '#48586a'); dot(c, x, y, s, 11, 9, 1.4, 1.8, '#e0c060'); },
    // 霜のついた床（冷たい坑）
    '霜': (c, x, y, s, tx, ty) => { TILE['坑'](c, x, y, s, tx, ty); dot(c, x, y, s, 0, 0, 16, 16, 'rgba(190,222,245,.6)'); for (let i = 0; i < 4; i++) { const a = 1 + hash(tx, ty, i + 20) * 12, b = 1 + hash(tx, ty, i + 26) * 12; dot(c, x, y, s, a, b, 3, 0.7, '#f4fbff'); dot(c, x, y, s, a + 1.1, b - 1.1, 0.7, 3, '#f4fbff'); } },
    // 風の来ない、まっ暗な部屋 / ざらざらの岩 / 光る石（ダイヤモンド）
    '暗': (c, x, y, s, tx, ty) => { dot(c, x, y, s, 0, 0, 16, 16, '#171926'); if (hash(tx, ty) < 0.4) dot(c, x, y, s, hash(tx, ty, 3) * 13, hash(tx, ty, 4) * 13, 2, 1, '#242738'); },
    '粗': (c, x, y, s, tx, ty) => { dot(c, x, y, s, 0, 0, 16, 16, '#84695a'); for (let i = 0; i < 7; i++) { const a = hash(tx, ty, i) * 13, b = hash(tx, ty, i + 11) * 13; poly(c, x, y, s, [[a, b + 2], [a + 1.4, b], [a + 3, b + 2.2]], i % 2 ? '#a08372' : '#5f4a3f'); } },
    '晶': (c, x, y, s, tx, ty) => { TILE['掘'](c, x, y, s, tx, ty); poly(c, x, y, s, [[8, 3], [12, 7], [8, 13], [4, 7]], '#d9f6ff', '#7fc4d8'); poly(c, x, y, s, [[8, 3], [9.5, 7], [8, 13], [6.5, 7]], '#ffffff'); dot(c, x, y, s, 4, 6.6, 8, 0.7, '#9fd8e8'); },
    // 北の山道の、岩のすきま（第 9 章から通れる）
    '隙': (c, x, y, s, tx, ty, nb) => TILE['H'](c, x, y, s, tx, ty, nb),
    // ---- 第 10 章：燃える空 ----（黒い岩・黒い山道・枯れ草の道・空・浮き氷の海・青い炎・静かな氷・かまど・大きな天びん）
    '黒': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#1b1c25'); dot(c, x, y, s, 0, 3, 16, 11, '#2b2e3a');
      const a = hash(tx, ty) * 5; dot(c, x, y, s, a, 2, 9, 5, '#3d4252'); dot(c, x, y, s, a + 1, 2, 6, 1, '#59607a');
      dot(c, x, y, s, 8 - a, 8, 8, 4, '#353a49'); dot(c, x, y, s, 9 - a, 8, 5, 0.8, '#4e556b'); dot(c, x, y, s, 0, 14, 16, 2, '#14151c');
    },
    '林': (c, x, y, s, tx, ty, nb) => TILE['T'](c, x, y, s, tx, ty, nb),
    '道': (c, x, y, s, tx, ty) => { dot(c, x, y, s, 0, 0, 16, 16, '#57535a'); for (let i = 0; i < 6; i++) { const a = hash(tx, ty, i) * 13, b = hash(tx, ty, i + 11) * 14; dot(c, x, y, s, a, b, 3, 1, i % 2 ? '#6b666f' : '#444049'); } },
    '枯': (c, x, y, s, tx, ty) => { dot(c, x, y, s, 0, 0, 16, 16, '#6e5c3a'); for (let i = 0; i < 6; i++) { const a = hash(tx, ty, i) * 14, b = 2 + hash(tx, ty, i + 7) * 10; dot(c, x, y, s, a, b, 1, 3, i % 2 ? '#a08a4c' : '#88733f'); } },
    '空': (c, x, y, s) => dot(c, x, y, s, 0, 0, 16, 16, '#1c1a2a'),
    '浮': (c, x, y, s, tx, ty) => { dot(c, x, y, s, 0, 0, 16, 16, '#0d2a4a'); const a = hash(tx, ty) * 6, b = 2 + hash(tx, ty, 2) * 6; dot(c, x, y, s, a, b, 8, 4, '#3b6f92'); dot(c, x, y, s, a + 1, b, 6, 1.4, '#8ec0da'); dot(c, x, y, s, 12 - a, 13, 5, 1, '#1f4a74'); },
    '炎': (c, x, y, s, tx, ty) => {
      dot(c, x, y, s, 0, 0, 16, 16, '#17357f');
      for (let i = 0; i < 3; i++) { const a = 3 + i * 5 + hash(tx, ty, i) * 2, h = 7 + hash(tx, ty, i + 4) * 6; poly(c, x, y, s, [[a - 3, 16], [a - 2.4, 16 - h * 0.5], [a, 16 - h], [a + 2.4, 16 - h * 0.5], [a + 3, 16]], '#3d74ff'); poly(c, x, y, s, [[a - 1.5, 16], [a, 16 - h * 0.55], [a + 1.5, 16]], '#c4efff'); }
    },
    '凪': (c, x, y, s, tx, ty) => { dot(c, x, y, s, 0, 0, 16, 16, '#a9d3ea'); const a = hash(tx, ty) * 9, b = hash(tx, ty, 2) * 13; dot(c, x, y, s, a, b, 6, 1, '#d8f0fb'); dot(c, x, y, s, 9 - a, 14 - b, 4, 0.8, '#7fb4d6'); },
    '火': (c, x, y, s) => { dot(c, x, y, s, 0, 0, 16, 16, '#c69c68'); dot(c, x, y, s, 1, 2, 14, 13, '#a65a40'); dot(c, x, y, s, 1, 2, 14, 2.4, '#c67a58'); dot(c, x, y, s, 4, 7, 8, 7, '#1c1210'); poly(c, x, y, s, [[8, 7.4], [11, 11.6], [10, 14], [6, 14], [5, 11.6]], '#ff8a2c'); poly(c, x, y, s, [[8, 10], [9.6, 12.6], [8.6, 14], [7.4, 14], [6.4, 12.6]], '#ffe27a'); },
    '秤': (c, x, y, s, tx, ty, nb) => {
      TILE['q'](c, x, y, s, tx, ty, nb); const l = nb(-1, 0) === '秤', r = nb(1, 0) === '秤';
      dot(c, x, y, s, l ? 0 : 8, 3, l && r ? 16 : 8, 1.4, '#c9a24a');
      if (l && r) { dot(c, x, y, s, 7, 1, 2, 12, '#a07c30'); dot(c, x, y, s, 4, 13, 8, 2, '#8a6826'); circle(c, x, y, s, 8, 2.4, 1.8, '#ffe39a', '#8a6826'); }
      else { const a = l ? 6 : 8; for (const k of [-3, 3]) { c.strokeStyle = '#d8c48a'; c.lineWidth = Math.max(1, s / 24); c.beginPath(); c.moveTo(x + (a + 1) * s / 16, y + 4 * s / 16); c.lineTo(x + (a + 1 + k) * s / 16, y + 10 * s / 16); c.stroke(); } dot(c, x, y, s, a - 3, 10, 8, 1.6, '#e0bd62'); dot(c, x, y, s, a - 2, 11.6, 6, 1, '#a07c30'); }
    },
    '階': (c, x, y, s) => { for (let i = 0; i < 4; i++) { dot(c, x, y, s, 0, i * 4, 16, 3, i % 2 ? '#d9c39a' : '#cbb287'); dot(c, x, y, s, 0, i * 4 + 3, 16, 1, '#8d7450'); } },
    '口': (c, x, y, s) => { dot(c, x, y, s, 0, 0, 16, 16, '#5b3d2a'); dot(c, x, y, s, 2, 0, 12, 16, '#d8b47c'); dot(c, x, y, s, 2, 0, 12, 2, '#8a6a42'); },
    '棚': (c, x, y, s, tx) => { dot(c, x, y, s, 0, 0, 16, 16, '#5e4030'); for (let r = 0; r < 3; r++) { dot(c, x, y, s, 1, r * 5 + 1, 14, 4, '#3a2519'); for (let i = 0; i < 4; i++) dot(c, x, y, s, 2 + i * 3.2, r * 5 + 1.6, 2, 3, ['#e8dcc0', '#cfd8e2', '#e2c9a0', '#d5c3d8'][(i + r + tx) % 4]); } },
    '窓': (c, x, y, s) => { dot(c, x, y, s, 0, 0, 16, 16, '#6b4630'); dot(c, x, y, s, 2, 2, 12, 11, '#f4ead2'); dot(c, x, y, s, 3, 3, 10, 9, '#17254d'); dot(c, x, y, s, 7.5, 3, 1, 9, '#f4ead2'); dot(c, x, y, s, 5, 5, 1, 1, '#fff'); dot(c, x, y, s, 11, 7, 1, 1, '#fff'); },
  };
  function canal(c, x, y, s, a, b) { dot(c, x, y, s, 0, 0, 16, 16, a); dot(c, x, y, s, 2, 2, 5, 1, b); dot(c, x, y, s, 9, 13, 5, 1, b); }
  // 鏡の広間の格子（閉じている）
  function mirrorGate(c, x, y, s, tx, ty) {
    TILE['C'](c, x, y, s, tx, ty, () => 'C');
    dot(c, x, y, s, 2, 1, 12, 15, '#20223f');
    for (let i = 0; i < 4; i++) dot(c, x, y, s, 3 + i * 3, 1, 1, 15, '#c4d0e4');
    dot(c, x, y, s, 2, 7, 12, 1, '#d4af37');
  }
  // 大きな鏡。となりのタイルを見て、金の縁を外側だけに描く
  function bigMirror(c, x, y, s, tx, ty, nb, broken) {
    const isM = d => nb(...d) === '@' || nb(...d) === '?';
    const g = c.createLinearGradient(x, y, x + s, y + s);
    g.addColorStop(0, broken ? '#6a7690' : '#e8f2ff'); g.addColorStop(1, broken ? '#3a4258' : '#8fa8cc');
    c.fillStyle = g; c.fillRect(x, y, s, s);
    if (!broken) { dot(c, x, y, s, (tx * 3) % 10, 2, 2, 12, 'rgba(255,255,255,.55)'); }
    else {
      c.strokeStyle = '#e8f2ff'; c.lineWidth = Math.max(1, s / 16);
      c.beginPath(); c.moveTo(x + s * 0.5, y); c.lineTo(x + s * 0.3, y + s * 0.45); c.lineTo(x + s * 0.7, y + s * 0.6); c.lineTo(x + s * 0.45, y + s);
      c.moveTo(x + s * 0.3, y + s * 0.45); c.lineTo(x, y + s * 0.35); c.moveTo(x + s * 0.7, y + s * 0.6); c.lineTo(x + s, y + s * 0.75); c.stroke();
    }
    if (!isM([0, -1])) dot(c, x, y, s, 0, 0, 16, 2, '#d4af37');
    if (!isM([0, 1])) dot(c, x, y, s, 0, 14, 16, 2, '#d4af37');
    if (!isM([-1, 0])) dot(c, x, y, s, 0, 0, 2, 16, '#d4af37');
    if (!isM([1, 0])) dot(c, x, y, s, 14, 0, 2, 16, '#d4af37');
  }
  // 配向性の門（閉じている）。色の旗で、どの紋章が要るかを示す
  function gate(c, x, y, s, color) {
    TILE['Z'](c, x, y, s, 0, 0);
    dot(c, x, y, s, 2, 2, 12, 14, '#4a3a2a');
    for (let i = 0; i < 3; i++) dot(c, x, y, s, 3 + i * 4, 2, 2, 14, '#8a8f99');
    dot(c, x, y, s, 2, 7, 12, 1, '#6e7686');
    dot(c, x, y, s, 5, 3, 6, 3, color);
  }
  const SOLID = new Set(['T', '~', 'M', 'r', '#', 'B', 'S', 'F', 'W', 'R', 'h', 'E', 'O', 'K', 'G', 'X', 'L', 'k', '|', 'Y',
    'Z', 'I', 'J', 'V', 'N', 'U', 'P', 'A', 't', 'y', 'e', 'a',
    'x', 'H', '`', 'C', '1', '"', '7', '+', 'v', 'j', '!', '[', ']', '}', ':', '^', '@', '?',
    '(', '0', '4', '5', '6', '/', "'",
    '灯', '氷', '門', '柵', '風', '樽', '藪', '岩',
    '壁', '割', '綱', '白', '戸', '席', '幕', '扉', '閉',
    '崖', '垣', '穴', '畝', '家', '重', '木', '板', '机', '寝', '棚', '窓',
    '掘', '磨', '硝', '扇', '奥', '暗', '晶', '隙',
    '黒', '空', '浮', '炎', '火', '秤', '林']);

  // nb(dx, dy) はとなりのタイルの文字を返す（マップの外は木とみなす）
  function drawTile(ctx, ch, x, y, s, tx, ty, nb = () => '.') { (TILE[ch] || TILE['.'])(ctx, x, y, s, tx, ty, nb); }

  // ---- キャラクター ---------------------------------------------
  // 人型の基本形
  function person(c, x, y, s, o) {
    dot(c, x, y, s, 5, 14, 2, 2, '#2a2a2a'); dot(c, x, y, s, 9, 14, 2, 2, '#2a2a2a');
    if (o.dress) poly(c, x, y, s, [[8, 7], [13, 15], [3, 15]], o.cloth);
    else dot(c, x, y, s, 4, 8, 8, 6, o.cloth);
    if (o.coat) { dot(c, x, y, s, 4, 8, 2, 7, o.coat); dot(c, x, y, s, 10, 8, 2, 7, o.coat); }
    dot(c, x, y, s, 5, 2, 6, 6, o.skin || '#f1c27d');
    if (o.hair) { dot(c, x, y, s, 5, 1, 6, 2, o.hair); if (o.long) { dot(c, x, y, s, 4, 2, 1, 7, o.hair); dot(c, x, y, s, 11, 2, 1, 7, o.hair); } }
    if (o.mask) {
      dot(c, x, y, s, 5, 2, 6, 6, '#f4f4f4');
      dot(c, x, y, s, 6, 4, 1, 2, '#111'); dot(c, x, y, s, 9, 4, 1, 2, '#111');
      dot(c, x, y, s, 8, 2, 0.5, 6, '#9a9a9a'); // 鏡面
      dot(c, x, y, s, 4, 0, 8, 2, o.cloth);
    } else {
      dot(c, x, y, s, 6, 4, 1, 1, '#222'); dot(c, x, y, s, 9, 4, 1, 1, '#222');
    }
    if (o.glasses) { dot(c, x, y, s, 5.5, 3.6, 2, 1.6, 'rgba(255,255,255,.6)'); dot(c, x, y, s, 8.5, 3.6, 2, 1.6, 'rgba(255,255,255,.6)'); dot(c, x, y, s, 7.5, 4, 1, .5, '#222'); }
    if (o.fan) poly(c, x, y, s, [[12, 9], [16, 6], [16, 12]], '#f2cc60', '#b08d2a');
    if (o.helmet) dot(c, x, y, s, 4, 0, 8, 3, '#8a8f99');
  }

  // 正多角形（ベンゼン環・七角形など）
  function ring(c, x, y, s, gx, gy, r, n, fill, stroke, rot = 0) {
    poly(c, x, y, s, [...Array(n)].map((_, i) => { const a = -Math.PI / 2 + rot + i * 2 * Math.PI / n; return [gx + r * Math.cos(a), gy + r * Math.sin(a)]; }), fill, stroke);
  }
  // 銀のふちの石（日の当たる側が黒ずむ）
  function halideStone(c, x, y, s, col, dark) {
    poly(c, x, y, s, [[2, 13], [3, 8], [7, 5], [12, 6.5], [14, 11], [12.5, 14.5], [4, 14.5]], col, '#c3ccd6');
    poly(c, x, y, s, [[9, 6], [12, 6.5], [14, 11], [12.5, 14.5], [10.5, 14.5]], dark);
    dot(c, x, y, s, 4.5, 8.5, 3, 1, 'rgba(255,255,255,.8)');
  }
  // 銀の舟。船べりは、手をほどくたびに削れている
  function boat7(c, x, y, s, k) {
    const u = s * k / 16, X = x - (s * k - s) / 2, Y = y - (s * k - s) * 0.8;
    c.beginPath(); c.moveTo(X + u, Y + 8 * u); c.lineTo(X + 4 * u, Y + 9.4 * u); c.lineTo(X + 5 * u, Y + 8.6 * u); c.lineTo(X + 8 * u, Y + 9.8 * u); c.lineTo(X + 11 * u, Y + 8.8 * u); c.lineTo(X + 15 * u, Y + 7.4 * u);
    c.quadraticCurveTo(X + 13 * u, Y + 14.5 * u, X + 8 * u, Y + 14.5 * u); c.quadraticCurveTo(X + 3 * u, Y + 14.5 * u, X + u, Y + 8 * u); c.closePath();
    c.fillStyle = '#c9d3de'; c.fill(); c.strokeStyle = '#f4f8fc'; c.lineWidth = Math.max(1, u * 0.7); c.stroke();
    c.fillStyle = '#8b99aa'; c.fillRect(X + 4 * u, Y + 12 * u, 8 * u, u);
  }

  // 分子っぽい丸いキャラ
  function blob(c, x, y, s, fill, eyes = true, ry = 5.5) {
    const u = s / 16;
    c.beginPath(); c.ellipse(x + 8 * u, y + (15 - ry) * u, 6 * u, ry * u, 0, 0, Math.PI * 2);
    c.fillStyle = fill; c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = u; c.stroke();
    if (eyes) { dot(c, x, y, s, 6, 15 - ry - 1, 1, 2, '#111'); dot(c, x, y, s, 9, 15 - ry - 1, 1, 2, '#111'); }
  }

  // 第 8 章：背中合わせの 6 人（まんなかにリチウム）。smoke: 袖から煙が上がっている
  function bunch(c, x, y, s, smoke) {
    const u = s / 16, P = [[8, -3.4], [14.2, -0.2], [14.2, 6.6], [8, 9.8], [1.8, 6.6], [1.8, -0.2]], col = ['#d86f9b', '#5fa8d8', '#8fc05a', '#d86f9b', '#5fa8d8', '#8fc05a'];
    circle(c, x, y, s, 8, 5.6, 9.6, 'rgba(30,22,50,.28)');
    for (const i of [0, 1, 5, 2, 4, 3]) { c.save(); c.translate(x + (P[i][0] - 4.2) * u, y + (P[i][1] - 1.4) * u); person(c, 0, 0, s * 0.54, { cloth: col[i], hair: i === 0 ? '#7a5a3a' : '#8a6848', skin: '#ffe0c2' }); c.restore(); }
    for (let i = 0; i < 6; i++) circle(c, x, y, s, 8 + 2.7 * Math.cos(i * Math.PI / 3), 6.6 + 2.2 * Math.sin(i * Math.PI / 3), 0.9, '#b9a7e8', '#5a4c96');
    if (smoke) for (const [a, b, r] of [[1, -5, 1.8], [2.6, -8, 1.3], [14, -5, 2], [12.4, -8.4, 1.4], [8, -7.4, 1.6]]) circle(c, x, y, s, a, b, r, 'rgba(230,230,238,.75)');
  }
  function ashBlock(c, x, y, s) {
    poly(c, x, y, s, [[1, 6], [5, 2.6], [15, 2.6], [11, 6]], '#ffffff', '#b8bcc4'); poly(c, x, y, s, [[1, 6], [11, 6], [11, 15], [1, 15]], '#eceef1', '#b8bcc4'); poly(c, x, y, s, [[11, 6], [15, 2.6], [15, 11.4], [11, 15]], '#cfd3da', '#b8bcc4');
    for (let i = 1; i < 4; i++) { dot(c, x, y, s, 1 + i * 2.5, 6, 0.3, 9, '#c6cad2'); dot(c, x, y, s, 1, 6 + i * 2.25, 10, 0.3, '#c6cad2'); }
  }
  function plugStone(c, x, y, s) { circle(c, x, y, s, 8, 8.4, 6.6, '#8b857c', '#4e4943'); circle(c, x, y, s, 6.2, 6.4, 2.2, '#a8a298'); dot(c, x, y, s, 9.4, 10, 3, 0.8, '#6b655d'); }
  const CHAR = {
    // ---- 第 8 章：群れの谷 ----
    // 手が 3 本になって、平らになったカーボ（上から見た形）。横に 3 人、前とうしろがあいている
    heroFlat(c, x, y, s, o = {}) {
      const u = s / 16, a = { up: -Math.PI / 2, right: 0, down: Math.PI / 2, left: Math.PI }[o.dir || 'down'], cols = o.colors || ['#888', '#888', '#888'];
      const at = (t, r) => [8 + r * Math.cos(a + t), 8.4 + r * Math.sin(a + t)];
      for (const t of [0, Math.PI]) { const [p, q] = at(t, 6.6); c.save(); c.setLineDash([u * 1.2, u]); c.strokeStyle = 'rgba(150,220,255,.95)'; c.lineWidth = Math.max(1, u * 0.7); c.beginPath(); c.arc(x + p * u, y + q * u, 1.7 * u, 0, Math.PI * 2); c.stroke(); c.restore(); }
      [-Math.PI / 2, Math.PI / 2 - 0.42, Math.PI / 2 + 0.42].forEach((t, i) => { const [p, q] = at(t, 6.1); c.strokeStyle = '#ddd'; c.lineWidth = u; c.beginPath(); c.moveTo(x + 8 * u, y + 8.4 * u); c.lineTo(x + p * u, y + q * u); c.stroke(); circle(c, x, y, s, p, q, 1.9, cols[i], '#111'); });
      circle(c, x, y, s, 8, 8.4, 4.4, '#2b2f3a', '#fff');
      const [ex, ey] = at(0, 1.6), nx = -Math.sin(a) * 1.5, ny = Math.cos(a) * 1.5;
      for (const k of [1, -1]) dot(c, x, y, s, ex + nx * k - 0.5, ey + ny * k - 0.8, 1, 1.6, '#fff');
    },
    // 〈脱離〉：ひとりのときの姿。色と文字は、いまの〈脱離〉のもの
    mate8(c, x, y, s, o = {}) {
      const u = s / 16, m = o.lv || { color: '#d2a8ff', group: 'I' }, d = o.dir || 'down', ex = d === 'left' ? -1.4 : d === 'right' ? 1.4 : 0;
      dot(c, x, y, s, 5, 14, 2, 2, '#2a2a2a'); dot(c, x, y, s, 9, 14, 2, 2, '#2a2a2a');
      circle(c, x, y, s, 8, 8, 6.2, '#10131f', m.color);
      if (d !== 'up') { dot(c, x, y, s, 5.4 + ex, 4.6, 1.3, 2, m.color); dot(c, x, y, s, 9.4 + ex, 4.6, 1.3, 2, m.color); }
      c.fillStyle = m.color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${(m.group.length > 3 ? 3.4 : 4.8) * u}px monospace`; c.fillText(m.group, x + 8 * u, y + (d === 'up' ? 8.2 : 10) * u); c.textBaseline = 'alphabetic';
    },
    naLamp(c, x, y, s) { circle(c, x, y, s, 8, 9, 6, 'rgba(255,205,70,.28)'); circle(c, x, y, s, 8, 9, 3.4, 'rgba(255,214,90,.6)'); circle(c, x, y, s, 8, 9, 2.2, '#fff3c4', '#e0a51c'); },
    // テメダ：両腕のとても長い、宿の主人
    temeda(c, x, y, s) {
      const u = s / 16; c.strokeStyle = '#3f7f8c'; c.lineWidth = 2 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 5 * u, y + 9 * u); c.lineTo(x + 0.8 * u, y + 12 * u); c.lineTo(x + 2.4 * u, y + 15 * u); c.moveTo(x + 11 * u, y + 9 * u); c.lineTo(x + 15.2 * u, y + 12 * u); c.lineTo(x + 13.6 * u, y + 15 * u); c.stroke(); c.lineCap = 'butt';
      person(c, x, y, s, { cloth: '#3f7f8c', hair: '#8a4a2a', skin: '#e8b98a' }); dot(c, x, y, s, 5.5, 9, 5, 5, '#f3ead8'); circle(c, x, y, s, 8, 0.9, 1.6, '#8a4a2a');
      circle(c, x, y, s, 2.4, 15, 1.2, '#e8b98a'); circle(c, x, y, s, 13.6, 15, 1.2, '#e8b98a');
    },
    // ギルマン：銅のボタンの仲人
    gilman(c, x, y, s) { person(c, x, y, s, { cloth: '#39323f', hair: '#4b4550' }); dot(c, x, y, s, 7, 8, 2, 6, '#f1ece2'); for (const b of [9, 11, 13]) { dot(c, x, y, s, 5.4, b, 1, 1, '#d98245'); dot(c, x, y, s, 9.6, b, 1, 1, '#d98245'); } dot(c, x, y, s, 7, 8, 2, 1.2, '#d98245'); dot(c, x, y, s, 6, 6.2, 4, 0.7, '#4b4550'); },
    // フロギストン：青い炎の人。輪郭がゆらぎ、影がない
    phlog(c, x, y, s) {
      poly(c, x, y, s, [[8, -1], [11, 3], [13.5, 2], [13, 7], [15.5, 9], [13, 12], [14, 15.5], [8, 14.2], [2, 15.5], [3, 12], [0.5, 9], [3, 7], [2.5, 2], [5, 3]], 'rgba(70,140,255,.5)');
      poly(c, x, y, s, [[8, 1], [11, 6], [12.6, 15], [8, 13.6], [3.4, 15], [5, 6]], '#2f6fe0'); poly(c, x, y, s, [[8, 7], [10, 14], [8, 13], [6, 14]], '#a9d4ff');
      dot(c, x, y, s, 5.4, 2.4, 5.2, 5.4, '#dfeeff'); poly(c, x, y, s, [[5, 3.4], [6.4, 0], [8, 2.2], [9.8, -0.6], [11, 3.4]], '#5aa6ff');
      dot(c, x, y, s, 6.4, 4.4, 1, 1.2, '#1c3a7a'); dot(c, x, y, s, 9, 4.4, 1, 1.2, '#1c3a7a'); dot(c, x, y, s, 7, 6.6, 2, 0.5, '#4a78c0');
    },
    aoFire(c, x, y, s) { poly(c, x, y, s, [[8, 0], [11, 6], [13, 5], [12.4, 12], [8, 15.4], [3.6, 12], [3, 5], [5.4, 7]], 'rgba(70,140,255,.75)'); poly(c, x, y, s, [[8, 6], [10.4, 11], [8, 15], [5.6, 11]], '#d3eaff'); },
    // LDA のじいさん：枝分かれした、分厚い上着
    lda(c, x, y, s) {
      for (const [a, b, r] of [[2.6, 9, 2.8], [13.4, 9, 2.8], [2.8, 13, 2.8], [13.2, 13, 2.8], [8, 12.5, 4.6]]) circle(c, x, y, s, a, b, r, '#7f6b4e', '#4f412d');
      circle(c, x, y, s, 8, 6, 4.4, '#e9d3b8', '#4f412d'); dot(c, x, y, s, 4.4, 1.4, 7.2, 2.2, '#f1f1ee'); dot(c, x, y, s, 5.8, 5.2, 1.4, 0.8, '#222'); dot(c, x, y, s, 8.8, 5.2, 1.4, 0.8, '#222');
      poly(c, x, y, s, [[4.6, 7.4], [11.4, 7.4], [9.6, 12], [8, 13], [6.4, 12]], '#f1f1ee');
    },
    // 谷の住人。dir の向きへ、まっすぐ手をのばしている（手の線は valley.js が描く）
    vfolk(c, x, y, s, o = {}) {
      const d = typeof o.dir === 'number' ? ['up', 'right', 'down', 'left'][o.dir] : 'down', ex = d === 'left' ? -1.5 : d === 'right' ? 1.5 : 0;
      dot(c, x, y, s, 5, 14, 2, 2, '#2a2a2a'); dot(c, x, y, s, 9, 14, 2, 2, '#2a2a2a'); dot(c, x, y, s, 4, 8, 8, 6, 'rgba(0,0,0,.4)'); dot(c, x, y, s, 4.5, 8, 7, 5.6, o.col || '#4c8bd0');
      dot(c, x, y, s, 5, 2, 6, 6, '#f1c27d'); dot(c, x, y, s, 5, 1, 6, 2.2, o.pink ? '#8a3560' : '#5a4632'); if (o.pink) { dot(c, x, y, s, 3.6, 2, 1.4, 6, '#8a3560'); dot(c, x, y, s, 11, 2, 1.4, 6, '#8a3560'); }
      if (d === 'up') dot(c, x, y, s, 5, 2, 6, 5, o.pink ? '#8a3560' : '#5a4632'); else { dot(c, x, y, s, 6 + ex, 4.4, 1, 1.2, '#222'); dot(c, x, y, s, 9 + ex, 4.4, 1, 1.2, '#222'); }
    },
    vfolk2(c, x, y, s) { CHAR.vfolk(c, x, y, s, { col: '#6b8fa8' }); }, vfolk3(c, x, y, s) { CHAR.vfolk(c, x, y, s, { col: '#5aa37a' }); }, vpink(c, x, y, s) { CHAR.vfolk(c, x, y, s, { col: '#e0609a', pink: true }); },
    mechi(c, x, y, s) { c.save(); c.translate(x + s * 0.14, y + s * 0.26); person(c, 0, 0, s * 0.74, { cloth: '#f0b429', hair: '#a8432a' }); c.restore(); circle(c, x, y, s, 12.8, 7.2, 1.9, '#9fd68a', '#4f8a35'); },
    // 臭化ベンジル：背中の札（臭素）を揺らす、旅の商人
    bnbr(c, x, y, s) { dot(c, x, y, s, 1.4, 3.6, 5, 9, '#a5462a'); dot(c, x, y, s, 2.2, 4.4, 3.4, 5, '#f4e6c8'); person(c, x, y, s, { cloth: '#7a8f3c', hair: '#2f2a22' }); ring(c, x, y, s, 11.8, 11.6, 3, 6, 'rgba(255,240,200,.95)', '#6b4a2f'); dot(c, x, y, s, 4, 0, 8, 1.8, '#6b4a2f'); dot(c, x, y, s, 2.4, 1.4, 11.2, 1, '#6b4a2f'); },
    // ブチリチ：背中合わせの 6 人の輪。bu1 は顔（会話用）、buchi3 は向かいあって座る 3 組
    bu1(c, x, y, s) { person(c, x, y, s, { cloth: '#8f7fd0', hair: '#7a5a3a', long: true, skin: '#ffe0c2' }); circle(c, x, y, s, 8, 10.6, 1.7, '#b9a7e8', '#5a4c96'); },
    buchi6(c, x, y, s) { bunch(c, x, y, s, false); },
    buchi6b(c, x, y, s) { bunch(c, x, y, s, true); },
    buchi3(c, x, y, s) { for (const [a, b, col] of [[-0.42, -0.34, '#d86f9b'], [0.42, -0.34, '#5fa8d8'], [0, 0.24, '#8fc05a']]) for (const k of [0, 1]) { c.save(); c.translate(x + s * (a + k * 0.4 + 0.02), y + s * b + s * 0.2); person(c, 0, 0, s * 0.56, { cloth: col, hair: '#7a5a3a', skin: '#ffe0c2' }); c.restore(); } },
    // 白い灰：角のそろった、大きなかたまり / 荷車 / きのこの木
    ash8(c, x, y, s) { ashBlock(c, x - s * 0.35, y - s * 0.5, s * 1.7); },
    cart8(c, x, y, s) { ashBlock(c, x - s * 0.1, y - s * 0.62, s * 1.2); dot(c, x, y, s, -2, 9, 20, 3, '#7d5731'); dot(c, x, y, s, -2, 9, 20, 0.8, '#a87a48'); for (const a of [1.6, 14.4]) { circle(c, x, y, s, a, 12.6, 3, '#4a3320', '#a87a48'); circle(c, x, y, s, a, 12.6, 0.9, '#d9c39a'); } },
    kinoko(c, x, y, s) { dot(c, x, y, s, 0, 9, 16, 5, '#6b4a30'); dot(c, x, y, s, 0, 9, 16, 1.2, '#8a6444'); circle(c, x, y, s, 15, 11.5, 2.4, '#c9a578', '#6b4a30'); for (let i = 0; i < 4; i++) { dot(c, x, y, s, 1.6 + i * 3.4, 8.4 - i * 1.4, 1.2, 2 + i * 1.2, '#f1e4cc'); circle(c, x, y, s, 2.2 + i * 3.4, 8 - i * 1.4, 1.9, '#d8734a', '#8a3f22'); } },
    plug8(c, x, y, s) { plugStone(c, x, y, s); },
    // ---- 第 9 章：窒素の抜ける坑道 ----
    // 二人組：手をつないだ、そっくりな 2 人（N₂）
    pair9(c, x, y, s) { for (const k of [0, 1]) { c.save(); c.translate(x + s * (k ? 0.42 : -0.06), y + s * 0.3); person(c, 0, 0, s * 0.66, { cloth: '#8d96a6', hair: '#5f6878', skin: '#dfe3ea' }); c.restore(); } dot(c, x, y, s, 6.2, 11.4, 4, 1.4, '#dfe3ea'); },
    // 黄色い子（ジアゾメタンの、いちばん下のきょうだい）
    dzkid(c, x, y, s) { circle(c, x, y, s, 8, 9.6, 6.4, 'rgba(255,222,70,.35)'); c.save(); c.translate(x + s * 0.18, y + s * 0.32); person(c, 0, 0, s * 0.66, { cloth: '#f4c81f', hair: '#e8a800', skin: '#ffe9c0' }); c.restore(); },
    // ジアゾ：黄色い上着。二人組が抜けたあとは、透きとおっている
    diazo(c, x, y, s) { person(c, x, y, s, { cloth: '#f4c81f', hair: '#e8a800', skin: '#ffe3bd' }); dot(c, x, y, s, 4, 8, 8, 1.2, '#fff0a0'); dot(c, x, y, s, 7.6, 8, 0.9, 6, '#b98a08'); dot(c, x, y, s, 6.4, 6.2, 3.2, 0.7, '#b0503a'); dot(c, x, y, s, 5, 0, 1.4, 1.4, '#e8a800'); dot(c, x, y, s, 9.4, -0.4, 1.4, 1.8, '#e8a800'); },
    diazoC(c, x, y, s) { c.save(); c.globalAlpha *= 0.62; person(c, x, y, s, { cloth: '#d6e6f2', hair: '#e6f0f7', skin: '#f3f8fc' }); dot(c, x, y, s, 4, 8, 8, 1.2, '#f6fbff'); dot(c, x, y, s, 7, 6.6, 2, 0.6, '#8aa0b4'); c.restore(); },
    // ジアゾと、となりの二人組
    diazoP(c, x, y, s) { CHAR.pair9(c, x + s * 0.95, y + s * 0.06, s * 0.94); CHAR.diazo(c, x, y, s); },
    // ロジ：保安係。灰色の作業服と、ヘルメットの灯
    roji(c, x, y, s) { person(c, x, y, s, { cloth: '#6c7480', hair: '#3c424c', skin: '#d9b08c' }); dot(c, x, y, s, 4, 0, 8, 2.4, '#b9c2cc'); dot(c, x, y, s, 3, 2, 10, 0.8, '#8b949f'); circle(c, x, y, s, 8, 1.2, 1.1, '#ffe27a', '#8b949f'); dot(c, x, y, s, 4, 9.4, 8, 1, '#e0a030'); dot(c, x, y, s, 6.4, 6.4, 3, 0.6, '#6b4030'); },
    rojiDown(c, x, y, s) { c.save(); c.translate(x, y + s); c.rotate(-Math.PI / 2); CHAR.roji(c, 0, 0, s); c.restore(); },
    // クルチ：小柄なおばあさん
    kuruchi(c, x, y, s) { c.save(); c.translate(x + s * 0.09, y + s * 0.18); person(c, 0, 0, s * 0.82, { cloth: '#5a6e8f', dress: true, hair: '#e9e9ee', skin: '#e8c3a0' }); c.restore(); circle(c, x, y, s, 8, 2.8, 1.7, '#e9e9ee'); dot(c, x, y, s, 5.8, 9.6, 4.6, 4.4, '#ece6d6'); },
    // アシル（若い坑夫）とミグ
    acyl(c, x, y, s) { person(c, x, y, s, { cloth: '#a0522d', hair: '#3a2418' }); dot(c, x, y, s, 4, 0, 8, 2, '#c9a24a'); dot(c, x, y, s, 5.6, 8, 1, 6, '#6b3318'); dot(c, x, y, s, 9.4, 8, 1, 6, '#6b3318'); },
    migu(c, x, y, s) { person(c, x, y, s, { cloth: '#4f7a6a', hair: '#8a5a3a', long: true }); dot(c, x, y, s, 4, 8, 8, 1.6, '#e6dcc4'); },
    // 坑夫。o.col: 上着の色、o.sit: 暗がりに座りこんでいる
    kofu(c, x, y, s, o = {}) { const g = o.sit, k = g ? 0.14 : 0; person(c, x, y + s * k, s * (1 - k), { cloth: g ? '#66708f' : o.col || '#7f8a5a', hair: g ? '#2b3045' : '#4a3424', skin: g ? '#a9b0c8' : '#eabf94' }); if (!g) dot(c, x, y, s, 4, 0, 8, 1.8, '#c9a24a'); },
    kofu2(c, x, y, s) { CHAR.kofu(c, x, y, s, { col: '#8a6b52' }); }, kofu3(c, x, y, s) { CHAR.kofu(c, x, y, s, { col: '#5f7f8f' }); },
    // 眠っている坑夫（寝床の上の毛布）
    neru9(c, x, y, s) { circle(c, x, y, s, 8, 4.6, 2.7, '#eabf94', '#4a3424'); dot(c, x, y, s, 5.4, 1.6, 5.2, 1.8, '#4a3424'); dot(c, x, y, s, 3, 7.4, 10, 7, '#a0522d'); dot(c, x, y, s, 3, 7.4, 10, 1, '#c98a5a'); dot(c, x, y, s, 6.2, 4.6, 1.2, 0.5, '#4a3424'); dot(c, x, y, s, 8.8, 4.6, 1.2, 0.5, '#4a3424'); },
    // 広場の人たち：ウォル（α-ジアゾケトン）、アリール（ジアゾニウム塩。氷の箱のそば）、ホフ（N-ブロモアミド）
    uoru(c, x, y, s) { person(c, x, y, s, { cloth: '#c98a2e', hair: '#6b3f22', long: true, dress: true }); circle(c, x, y, s, 11.6, 9.4, 1.4, '#e2574c', '#7a1f18'); },
    aryl9(c, x, y, s) { ring(c, x, y, s, 8, 5.4, 6.6, 6, 'rgba(150,205,240,.4)', '#7fb2d8'); person(c, x, y, s, { cloth: '#4f8fc0', hair: '#23405e' }); dot(c, x, y, s, 4, 7, 8, 1.8, '#eaf6ff'); poly(c, x, y, s, [[11, 12], [15, 12], [15, 15.6], [11, 15.6]], '#d6f0ff', '#7fb2d8'); },
    hof9(c, x, y, s) { person(c, x, y, s, { cloth: '#7a3a2a', hair: '#1f1a18', skin: '#d8a880' }); dot(c, x, y, s, 5.4, 8, 5.2, 1.2, '#d99a6a'); },
    // イミダ：両どなりに窒素。暗がりの中で、静かに座っている
    imida(c, x, y, s) { ring(c, x, y, s, 8, 8, 7.6, 5, 'rgba(150,130,220,.28)', '#8f7fd8'); circle(c, x, y, s, 1.6, 10, 1.9, '#4f73d8', '#c9d6ff'); circle(c, x, y, s, 14.4, 10, 1.9, '#4f73d8', '#c9d6ff'); person(c, x, y, s, { cloth: '#3d3a63', dress: true, hair: '#b9b2e6', long: true, skin: '#ddd6ee' }); },
    // 大きなはかり / 戸の輪 / 発破の箱
    scale9(c, x, y, s) { dot(c, x, y, s, 0, 11, 16, 3.4, '#6c7480'); dot(c, x, y, s, 0, 11, 16, 1, '#a9b3bf'); dot(c, x, y, s, 7, 3, 2, 8, '#59616e'); circle(c, x, y, s, 8, 3.4, 3.4, '#f4f0e2', '#59616e'); dot(c, x, y, s, 7.8, 1.2, 0.6, 2.6, '#b3261e'); dot(c, x, y, s, 1, 14.4, 2, 1.6, '#3b424d'); dot(c, x, y, s, 13, 14.4, 2, 1.6, '#3b424d'); },
    wheel9(c, x, y, s) { const u = s / 16; dot(c, x, y, s, 6.6, 8, 2.8, 8, '#4a515c'); c.strokeStyle = '#2a2f38'; c.lineWidth = 3 * u; c.beginPath(); c.arc(x + 8 * u, y + 6.4 * u, 5.2 * u, 0, 7); c.stroke(); c.strokeStyle = '#c0504a'; c.lineWidth = 1.7 * u; c.stroke(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(x + (8 - 5 * Math.cos(a)) * u, y + (6.4 - 5 * Math.sin(a)) * u); c.lineTo(x + (8 + 5 * Math.cos(a)) * u, y + (6.4 + 5 * Math.sin(a)) * u); c.stroke(); } circle(c, x, y, s, 8, 6.4, 1.5, '#e8d8c8', '#2a2f38'); },
    box9(c, x, y, s) { dot(c, x, y, s, 1, 5, 14, 10, '#8f3a28'); dot(c, x, y, s, 1, 5, 14, 1.6, '#b8543c'); dot(c, x, y, s, 1, 9.6, 14, 1, '#5e2418'); poly(c, x, y, s, [[8, 6.6], [11.4, 12.8], [4.6, 12.8]], '#ffd54a', '#3a1a10'); dot(c, x, y, s, 7.6, 8.6, 0.9, 2.2, '#3a1a10'); dot(c, x, y, s, 7.6, 11.3, 0.9, 0.9, '#3a1a10'); },
    // もうひとりの蔵番（窒素は、二人で一組）
    n2keeper2(c, x, y, s) { oilRes(c, x, y, s, { cloth: '#5a6a8a', hair: '#9aa0aa', mark: 'N≡N' }); },
    // 坑道の敵：ジアゾ酢酸エチル / アジ化ベンゾイル / ケテン / ジクロロカルベン / フェニルニトレン / ブロモアミド
    c9Eda(c, x, y, s) { blob(c, x, y, s, '#f2cf3a'); poly(c, x, y, s, [[11, 6], [15.6, 3], [15, 8.6]], '#8d96a6', '#4a5262'); circle(c, x, y, s, 3, 4.4, 2, '#e2574c', '#7a1f18'); },
    c9Benz(c, x, y, s) { ring(c, x, y, s, 8, 9, 6.6, 6, '#d8e4f4', '#44608c'); dot(c, x, y, s, 5.4, 8, 1.4, 1.8, '#1d2b45'); dot(c, x, y, s, 9.4, 8, 1.4, 1.8, '#1d2b45'); [[11.4, 3], [13.6, 1.6], [15.4, 0]].forEach(([a, b]) => circle(c, x, y, s, a, b, 1.5, '#4f73d8', '#c9d6ff')); },
    c9Ket(c, x, y, s) { for (const [a, k] of [[3, '#4a4f5c'], [8, '#4a4f5c'], [13, '#e2574c']]) circle(c, x, y, s, a, 9, 3, k, '#fff'); dot(c, x, y, s, 5, 8, 1.4, 0.8, '#fff'); dot(c, x, y, s, 5, 9.6, 1.4, 0.8, '#fff'); dot(c, x, y, s, 7, 8, 0.8, 1.6, '#fff'); dot(c, x, y, s, 9, 8, 0.8, 1.6, '#fff'); poly(c, x, y, s, [[1, 4], [3, 6.4], [0.4, 6.8]], '#cfd6e4'); },
    c9Dicl(c, x, y, s) { circle(c, x, y, s, 8, 8, 4.6, '#2b2f3a', '#fff'); circle(c, x, y, s, 2.8, 12.4, 3, '#5fb84a', '#1f5a14'); circle(c, x, y, s, 13.2, 12.4, 3, '#5fb84a', '#1f5a14'); dot(c, x, y, s, 6, 7, 1.2, 2, '#ff8a7a'); dot(c, x, y, s, 9, 7, 1.2, 2, '#ff8a7a'); circle(c, x, y, s, 7, 1.8, 0.9, '#8fd0ff'); circle(c, x, y, s, 9.2, 1.8, 0.9, '#8fd0ff'); },
    c9Nitr(c, x, y, s) { ring(c, x, y, s, 8, 10.4, 5.4, 6, '#e6d8f4', '#6a4a94'); circle(c, x, y, s, 8, 3.4, 2.9, '#4f73d8', '#c9d6ff'); dot(c, x, y, s, 6.4, 2.6, 1, 1.6, '#fff'); dot(c, x, y, s, 8.8, 2.6, 1, 1.6, '#fff'); circle(c, x, y, s, 3.6, 2.6, 0.9, '#ffb08a'); circle(c, x, y, s, 12.4, 2.6, 0.9, '#ffb08a'); },
    c9Brom(c, x, y, s) { blob(c, x, y, s, '#9a4a2c'); circle(c, x, y, s, 12.6, 4, 2.8, '#7a1f12', '#f0a080'); circle(c, x, y, s, 4, 5, 1.8, '#4f73d8', '#c9d6ff'); },
    // ---- 第 10 章：燃える空 ----
    // 峠の旅の人 / 茶屋のおかみ（D-グルコース）
    tabi(c, x, y, s) { person(c, x, y, s, { cloth: '#6d86a8', hair: '#4a3a30', long: true }); dot(c, x, y, s, 4, 7.6, 8, 1.8, '#c8503c'); dot(c, x, y, s, 10, 9, 1.8, 3.4, '#c8503c'); },
    kami10(c, x, y, s) { person(c, x, y, s, { cloth: '#8a4a5e', hair: '#5a3a24', dress: true }); dot(c, x, y, s, 5.6, 9.6, 4.8, 4.6, '#fff4e4'); dot(c, x, y, s, 4.6, 0.8, 6.8, 2, '#fff4e4'); ring(c, x, y, s, 8, 0.6, 2.4, 6, '#ffd9ea', '#d56a9a'); },
    // オーツ（酸素）：手をつないだ、赤い上着の二人組。もう片方の手が、ひとつずつあいている
    otsu(c, x, y, s) {
      for (const k of [0, 1]) { c.save(); c.translate(x + s * (k ? 0.42 : -0.06), y + s * 0.3); person(c, 0, 0, s * 0.66, { cloth: '#d8473c', hair: '#7a221c', skin: '#ffe3d2' }); c.restore(); }
      dot(c, x, y, s, 6.2, 11.4, 4, 1.4, '#ffe3d2');
      for (const [a, b] of [[-0.4, 7.4], [15, 7.4]]) { dot(c, x, y, s, a, b + 1.6, 1.3, 3.4, '#d8473c'); dot(c, x, y, s, a, b, 1.4, 1.8, '#ffe3d2'); }
    },
    // スイ（水素）：そろいの帽子の二人組。足首に石。頭の上に風船
    sui(c, x, y, s) {
      const u = s / 16; c.strokeStyle = '#dfe8f2'; c.lineWidth = Math.max(1, u * 0.4); c.beginPath(); c.moveTo(x + 8 * u, y + 8 * u); c.lineTo(x + 8.6 * u, y + 2.6 * u); c.stroke(); circle(c, x, y, s, 8.6, 0.8, 2.3, '#ff9ec4', '#c85a8a');
      for (const k of [0, 1]) { c.save(); c.translate(x + s * (k ? 0.42 : -0.06), y + s * 0.28); person(c, 0, 0, s * 0.66, { cloth: '#f2f6fb', hair: '#b9cbe0', skin: '#fff0e2' }); dot(c, 0, 0, s * 0.66, 4, 0, 8, 2, '#7cc4e8'); c.restore(); }
      dot(c, x, y, s, 6.2, 11, 4, 1.3, '#fff0e2'); for (const a of [1.6, 12.4]) circle(c, x, y, s, a + 0.6, 15, 1.2, '#7d838f', '#4a4f5a');
    },
    // しずくの子（水）
    shizuku(c, x, y, s) {
      circle(c, x, y, s, 3.4, 12.6, 1.9, '#f7fbff', '#8ea3b5'); circle(c, x, y, s, 12.6, 12.6, 1.9, '#f7fbff', '#8ea3b5');
      poly(c, x, y, s, [[8, 1.6], [11.4, 7], [12.8, 10.6], [11.4, 14], [8, 15.4], [4.6, 14], [3.2, 10.6], [4.6, 7]], '#7cc8f0', '#2f7fb4'); dot(c, x, y, s, 6, 6.4, 1.2, 2.4, '#d8f2ff');
      dot(c, x, y, s, 6, 9.6, 1.1, 1.8, '#1d3a55'); dot(c, x, y, s, 9, 9.6, 1.1, 1.8, '#1d3a55'); dot(c, x, y, s, 7, 12.2, 2, 0.7, '#e07a7a');
    },
    // ダイヤ：透きとおった、きちんとした人 / ロジが背負っているところ / グラファ：黒くてつやつや。いつも寝そべっている
    daiya(c, x, y, s) { poly(c, x, y, s, [[8, -1], [14.6, 6], [8, 16], [1.4, 6]], 'rgba(200,236,255,.35)', '#a8dcf4'); person(c, x, y, s, { cloth: '#d6f0fb', hair: '#ffffff', skin: '#eefaff', long: true }); poly(c, x, y, s, [[8, 8], [10.4, 10.4], [8, 13.4], [5.6, 10.4]], '#ffffff', '#8cc8e4'); },
    rojiDaiya(c, x, y, s) { CHAR.daiya(c, x + s * 0.26, y - s * 0.12, s * 0.86); CHAR.roji(c, x - s * 0.06, y + s * 0.06, s * 0.94); },
    grafa(c, x, y, s) {
      for (const [a, k] of [[14.2, '#14151b'], [12.4, '#2f323d']]) { dot(c, x, y, s, 0, a, 16, 1.5, k); dot(c, x, y, s, 1, a, 5, 0.4, '#7d8396'); }
      c.save(); c.translate(x, y + s * 0.92); c.rotate(-Math.PI / 2); person(c, 0, 0, s, { cloth: '#30333f', hair: '#0f1015', skin: '#9aa0ae' }); c.restore(); dot(c, x, y, s, 8.4, 5, 5, 0.7, '#8d94a8');
    },
    // 氷の子（メタンハイドレートの中のメタン）：氷の檻の中で、丸くなって眠っている
    korikko(c, x, y, s) {
      dot(c, x, y, s, 0.6, 0.6, 14.8, 14.8, '#5fa4c8'); dot(c, x, y, s, 1.4, 1.4, 13.2, 13.2, '#a9dcf2');
      circle(c, x, y, s, 8, 6.8, 3.2, '#ffe3cc', '#5a4632'); dot(c, x, y, s, 5, 3.4, 6, 1.8, '#5a4632'); dot(c, x, y, s, 4.6, 9.6, 6.8, 3.8, '#8fb7a6'); dot(c, x, y, s, 6, 7, 1.4, 0.5, '#4a3626'); dot(c, x, y, s, 8.6, 7, 1.4, 0.5, '#4a3626');
      dot(c, x, y, s, 2.6, 2.6, 1, 5, '#f2fbff'); dot(c, x, y, s, 2.6, 2.6, 4, 1, '#f2fbff');
    },
    // フロギストン：声のない炎 / 小さくなった姿 / 影のできた姿
    honoo10(c, x, y, s) {
      poly(c, x, y, s, [[8, -2], [11.4, 3], [14.4, 1], [14, 7], [16.4, 9.4], [13.6, 12], [14.6, 15.8], [8, 14.8], [1.4, 15.8], [2.4, 12], [-0.4, 9.4], [2, 7], [1.6, 1], [4.6, 3]], 'rgba(70,140,255,.55)');
      poly(c, x, y, s, [[8, 0], [11.6, 6], [13, 12], [11, 15.4], [5, 15.4], [3, 12], [4.4, 6]], '#2f6fe0'); poly(c, x, y, s, [[8, 5], [10.6, 10], [10, 15], [6, 15], [5.4, 10]], '#8fc4ff'); poly(c, x, y, s, [[8, 9], [9.4, 12.6], [8, 15], [6.6, 12.6]], '#f0faff');
    },
    phlogS(c, x, y, s) { c.save(); c.globalAlpha *= 0.72; CHAR.phlog(c, x + s * 0.15, y + s * 0.28, s * 0.7); c.restore(); },
    phlogW(c, x, y, s) { poly(c, x, y, s, [[3, 15], [13, 15], [17, 17.6], [7, 17.6]], 'rgba(10,20,50,.45)'); CHAR.phlog(c, x + s * 0.1, y + s * 0.18, s * 0.8); },
    // 浜の大きなかまど（夕方の港）
    kamado10(c, x, y, s) { circle(c, x, y, s, 8, 9, 9, 'rgba(255,180,80,.28)'); dot(c, x, y, s, 1, 9, 14, 6.6, '#8a5a48'); dot(c, x, y, s, 1, 9, 14, 1.4, '#b87a60'); poly(c, x, y, s, [[8, 0], [11.6, 5], [12, 9.4], [4, 9.4], [4.4, 5]], '#ff8a2c'); poly(c, x, y, s, [[8, 4], [10, 7], [9.6, 9.4], [6.4, 9.4], [6, 7]], '#ffe27a'); },
    // 居眠りをするテンポとトコ
    neru10(c, x, y, s) { CHAR.tempo(c, x - s * 0.24, y + s * 0.1, s * 0.9); CHAR.toko(c, x + s * 0.3, y + s * 0.1, s * 0.9); c.fillStyle = '#e8f2ff'; c.font = `bold ${Math.round(s * 0.3)}px sans-serif`; c.fillText('z', x + s * 0.5, y); },
    // 敵：すす / 木炭 / 過酸化水素 / ヒドロキシルラジカル / オゾン / 一酸化炭素
    c10Susu(c, x, y, s) { for (const [a, b, r] of [[5, 10, 4], [11, 10.6, 3.6], [8, 5.6, 3.6], [3, 5.4, 1.6], [13.6, 5, 1.4]]) circle(c, x, y, s, a, b, r, '#26282f', '#555a68'); dot(c, x, y, s, 5.6, 8.4, 1.4, 1.8, '#ffd23c'); dot(c, x, y, s, 9.2, 8.4, 1.4, 1.8, '#ffd23c'); },
    c10Sumi(c, x, y, s) { poly(c, x, y, s, [[2, 6], [8, 3], [14, 6], [14, 13], [8, 16], [2, 13]], '#33353e', '#0f1014'); poly(c, x, y, s, [[2, 6], [8, 9], [8, 16], [2, 13]], '#262830'); dot(c, x, y, s, 3.6, 9, 1.4, 1.6, '#ff8a4a'); dot(c, x, y, s, 9.6, 9.4, 1.4, 1.6, '#ff8a4a'); dot(c, x, y, s, 11.4, 12, 2, 0.8, '#ff5a2a'); },
    c10Aba(c, x, y, s) { blob(c, x, y, s, '#8fd6e4'); for (const [a, b, r] of [[3, 4, 1.7], [12.6, 3, 2.2], [8, 1.4, 1.3], [14.4, 7.4, 1]]) circle(c, x, y, s, a, b, r, 'rgba(235,252,255,.75)', '#4f9fb4'); },
    c10OH(c, x, y, s) { poly(c, x, y, s, [[8, 0], [9.6, 4.4], [14, 2.4], [12, 7], [16, 9], [11.6, 10.6], [13, 15], [8.6, 12.4], [5, 15.6], [4.6, 11], [0, 10], [4, 7.4], [2, 3], [6.4, 4.6]], '#ffd23c', '#c8501c'); circle(c, x, y, s, 8, 8.2, 3.6, '#e2574c', '#7a1f18'); dot(c, x, y, s, 6.4, 7.2, 1.1, 1.6, '#fff'); dot(c, x, y, s, 8.8, 7.2, 1.1, 1.6, '#fff'); circle(c, x, y, s, 13.4, 12.6, 1.6, '#f7fbff', '#8ea3b5'); },
    c10O3(c, x, y, s) { for (const [a, b] of [[3.4, 11], [8, 6.4], [12.6, 11]]) circle(c, x, y, s, a, b, 3.5, '#5f8fe8', '#dfeaff'); dot(c, x, y, s, 6.6, 5.4, 1.1, 1.6, '#fff'); dot(c, x, y, s, 8.8, 5.4, 1.1, 1.6, '#fff'); dot(c, x, y, s, 7, 8, 2, 0.7, '#fff'); },
    c10CO(c, x, y, s) { c.save(); c.globalAlpha *= 0.62; circle(c, x, y, s, 5.4, 9, 4, '#4a4f5c', '#fff'); circle(c, x, y, s, 11.4, 9, 3.6, '#e2574c', '#fff'); c.restore(); dot(c, x, y, s, 3.8, 8.4, 1.6, 0.6, '#fff'); dot(c, x, y, s, 6.4, 8.4, 1.6, 0.6, '#fff'); },
    // ---- 第 7 章：結ばない港 ----
    // アンチモン：白い長衣。まわりを 6 つのフッ素が囲む（8 面体）。手はぜんぶ埋まっている
    antimon(c, x, y, s) {
      const u = s / 16;
      for (const [a, b] of [[8, 0.9], [1.6, 5], [14.4, 5], [1.6, 11.5], [14.4, 11.5]]) {
        c.strokeStyle = 'rgba(150,200,215,.7)'; c.lineWidth = Math.max(1, u * 0.7); c.beginPath(); c.moveTo(x + 8 * u, y + 8 * u); c.lineTo(x + a * u, y + b * u); c.stroke();
        circle(c, x, y, s, a, b, 1.3, '#bdeedd', '#5aa793');
      }
      person(c, x, y, s, { cloth: '#eef3f6', dress: true, hair: '#b9c4d2', long: true, skin: '#e7dccf' });
      dot(c, x, y, s, 7.3, 9, 1.4, 5, '#a8bccb');
    },
    // マジック：シルクハットと、黄色い裏地のマント
    magic(c, x, y, s) {
      poly(c, x, y, s, [[8, 7], [15, 15], [1, 15]], '#2b2140'); poly(c, x, y, s, [[8, 8], [12, 15], [4, 15]], '#e0b53a');
      person(c, x, y, s, { cloth: '#1d1a2c', hair: '#1d1a2c' });
      dot(c, x, y, s, 7.5, 8, 1, 2, '#d8344a');
      dot(c, x, y, s, 3.5, 1.4, 9, 1.2, '#15121f'); dot(c, x, y, s, 5, -2.4, 6, 4, '#15121f'); dot(c, x, y, s, 5, 0.4, 6, 1, '#d8344a');
      dot(c, x, y, s, 6, 6, 1.6, 0.6, '#1d1a2c'); dot(c, x, y, s, 8.4, 6, 1.6, 0.6, '#1d1a2c');
    },
    // 水の中のマジック（帽子なし）
    magicWet(c, x, y, s) {
      person(c, x, y, s, { cloth: '#2f3a5a', hair: '#1d1a2c' });
      dot(c, x, y, s, 0, 10, 16, 6, '#2f6fbf'); dot(c, x, y, s, 1, 10, 5, 0.8, '#cfe6ff'); dot(c, x, y, s, 9, 12, 5, 0.8, '#7fb2ee');
      dot(c, x, y, s, 2, 8.6, 2, 2, '#f1c27d'); dot(c, x, y, s, 12, 8.6, 2, 2, '#f1c27d');
    },
    chloro(c, x, y, s) { person(c, x, y, s, { cloth: '#8bc34a', hair: '#4f7a1f' }); dot(c, x, y, s, 11.6, 9, 3, 1.6, '#f1c27d'); dot(c, x, y, s, 4, 8, 8, 1, '#5f8f2c'); },
    clman(c, x, y, s) { person(c, x, y, s, { cloth: '#b9dc8b', hair: '#6b7f45' }); },
    // セカンド：青いマフラー / サード：顔も背たけも似ているが、髪の色と目の感じが違う。マフラーはちぎれている
    second(c, x, y, s) { person(c, x, y, s, { cloth: '#5b6b86', hair: '#6b4a2f' }); dot(c, x, y, s, 4, 7, 8, 2, '#2f7fe0'); dot(c, x, y, s, 10, 8, 2, 5, '#2f7fe0'); dot(c, x, y, s, 10, 12.4, 2, 0.8, '#9cc8ff'); },
    third(c, x, y, s) { person(c, x, y, s, { cloth: '#5b6b86', hair: '#c9a37a', long: true }); dot(c, x, y, s, 4, 7, 6, 2, '#2f7fe0'); dot(c, x, y, s, 6, 5, 1, 0.8, '#222'); dot(c, x, y, s, 9, 5, 1, 0.8, '#222'); },
    // 住人たち：それぞれの支えを背負っている
    kumil(c, x, y, s) { ring(c, x, y, s, 8, 5.2, 6, 6, 'rgba(120,150,220,.35)', '#7f9ad8'); person(c, x, y, s, { cloth: '#9a6fc0', hair: '#4a3560', long: true }); },
    trityl(c, x, y, s) {
      for (const [a, b, r] of [[8, 2.4, 0.5], [2.6, 10.5, 0], [13.4, 10.5, 0]]) ring(c, x, y, s, a, b, 3.1, 6, 'rgba(255,190,90,.75)', '#b0741c', r);
      person(c, x, y, s, { cloth: '#e07a3a', hair: '#7a3a14' });
    },
    tropy(c, x, y, s) { ring(c, x, y, s, 8, 7.2, 7.4, 7, 'rgba(110,200,170,.35)', '#3f9f82'); person(c, x, y, s, { cloth: '#3f7f6d', hair: '#e4e4e4', skin: '#e3b98a' }); dot(c, x, y, s, 6, 6.4, 4, 2, '#e4e4e4'); dot(c, x, y, s, 13, 6, 1, 10, '#7a5a34'); },
    adaman(c, x, y, s) {
      person(c, x, y, s, { cloth: '#59677c', hair: '#23293a' });
      const u = s / 16, L = [[3, 4], [8, 1], [13, 4], [13, 11], [8, 14.4], [3, 11]];
      c.strokeStyle = 'rgba(190,220,245,.95)'; c.lineWidth = Math.max(1, u * 0.8); c.beginPath();
      L.forEach(([a, b], i) => i ? c.lineTo(x + a * u, y + b * u) : c.moveTo(x + a * u, y + b * u)); c.closePath();
      for (const i of [0, 2, 4]) { c.moveTo(x + L[i][0] * u, y + L[i][1] * u); c.lineTo(x + 8 * u, y + 8.4 * u); } c.stroke();
    },
    // ブチルの四つ子：箱に入る前は、まっすぐ・途中から・枝わかれ・いちばん枝の多い形（帽子の形が違う）。出てくると、みんな同じ
    butN(c, x, y, s) { person(c, x, y, s, { cloth: '#d88', hair: '#6b4a2f' }); dot(c, x, y, s, 4, 0, 8, 1.6, '#c0392b'); },
    butS(c, x, y, s) { person(c, x, y, s, { cloth: '#8bd', hair: '#6b4a2f' }); poly(c, x, y, s, [[4, 2], [12, 2], [6, -2]], '#2f7fe0'); },
    butI(c, x, y, s) { person(c, x, y, s, { cloth: '#8c8', hair: '#6b4a2f' }); poly(c, x, y, s, [[4, 2], [12, 2], [12, -1.5], [8, 0.8], [4, -1.5]], '#2f9f5a'); },
    butT(c, x, y, s) { person(c, x, y, s, { cloth: '#dc8', hair: '#6b4a2f' }); circle(c, x, y, s, 8, 0.6, 2.4, '#e0b53a'); },
    butyl(c, x, y, s) { person(c, x, y, s, { cloth: '#c9c9d4', hair: '#6b4a2f' }); },
    butyl4(c, x, y, s) { for (const [a, b] of [[0, 0], [0.5, 0], [0.02, 0.44], [0.52, 0.44]]) { c.save(); c.translate(x + s * a, y + s * b); person(c, 0, 0, s * 0.52, { cloth: '#c9c9d4', hair: '#6b4a2f' }); c.restore(); } },
    hkid(c, x, y, s) { circle(c, x, y, s, 8, 8.5, 5.4, '#f7fbff', '#8ea3b5'); dot(c, x, y, s, 6, 7.4, 1, 2, '#234'); dot(c, x, y, s, 9, 7.4, 1, 2, '#234'); dot(c, x, y, s, 7.2, 10.6, 1.7, 0.7, '#e07a7a'); },
    metman(c, x, y, s) { person(c, x, y, s, { cloth: '#7a5ac0', hair: '#3a2a5a' }); dot(c, x, y, s, 1, 14.5, 14, 1.5, '#c79655'); },
    rafter(c, x, y, s) { person(c, x, y, s, { cloth: '#7a5ac0', hair: '#c79655' }); circle(c, x, y, s, 2.4, 6, 1.8, '#f7fbff', '#8ea3b5'); circle(c, x, y, s, 13.6, 6, 1.8, '#f7fbff', '#8ea3b5'); },
    amine(c, x, y, s) { person(c, x, y, s, { cloth: '#2f4fc4', hair: '#1a2c6a', helmet: true }); circle(c, x, y, s, 5, -0.6, 1.1, '#cfe0ff'); circle(c, x, y, s, 11, -0.6, 1.1, '#cfe0ff'); },
    crowdA(c, x, y, s) { person(c, x, y, s, { cloth: '#6a7fa5', hair: '#33415c', long: true }); },
    crowdB(c, x, y, s) { person(c, x, y, s, { cloth: '#8f6a92', hair: '#4a2f4c' }); },
    // アンチモンの一族の灯（対になる陰イオン）
    sbLamp(c, x, y, s) { circle(c, x, y, s, 8, 9, 5.6, 'rgba(190,240,225,.28)'); circle(c, x, y, s, 8, 9, 2.6, '#e6fff6', '#7fcab4'); for (let i = 0; i < 6; i++) circle(c, x, y, s, 8 + 4.4 * Math.cos(i * Math.PI / 3), 9 + 4.4 * Math.sin(i * Math.PI / 3), 0.8, '#bdeedd'); },
    stoneW: (c, x, y, s) => halideStone(c, x, y, s, '#f4f4f2', '#77717d'),
    stoneC: (c, x, y, s) => halideStone(c, x, y, s, '#f0e2b4', '#b9a877'),
    stoneY: (c, x, y, s) => halideStone(c, x, y, s, '#ead24a', '#a98f22'),
    silverBoat(c, x, y, s) { boat7(c, x, y, s, 1.7); },
    silverBoat2(c, x, y, s) { boat7(c, x, y, s, 1.15); },
    // 敵
    c7Proton(c, x, y, s) { circle(c, x, y, s, 8, 9, 6.4, 'rgba(150,215,255,.28)'); circle(c, x, y, s, 8, 9, 4.2, '#a9e4ff', '#2f8fc4'); dot(c, x, y, s, 7.4, 1.2, 1.2, 3.4, '#fff'); dot(c, x, y, s, 6.3, 2.3, 3.4, 1.2, '#fff'); dot(c, x, y, s, 6, 8, 1, 2, '#123'); dot(c, x, y, s, 9, 8, 1, 2, '#123'); },
    c7HF(c, x, y, s) { blob(c, x, y, s, '#a8e08a'); circle(c, x, y, s, 13, 4.6, 2.2, '#f7fbff', '#8ea3b5'); dot(c, x, y, s, 6, 12, 4, 0.8, '#2f5a20'); },
    c7BF3(c, x, y, s) {
      for (const a of [-90, 30, 150]) { const r = a * Math.PI / 180; circle(c, x, y, s, 8 + 5 * Math.cos(r), 9 + 5 * Math.sin(r), 2.2, '#a8e08a', '#4f8a35'); }
      circle(c, x, y, s, 8, 9, 3.6, '#f2b7a0', '#a5563a'); dot(c, x, y, s, 6.4, 8, 1, 1.8, '#111'); dot(c, x, y, s, 8.8, 8, 1, 1.8, '#111');
    },
    hero(c, x, y, s, o = {}) {
      const cols = o.colors || ['#888', '#888', '#888', '#888'];
      const u = s / 16;
      // 4 本の手（上・左下・右下・右）
      const hands = [[8, 1.6], [2.2, 13], [13.8, 13.2], [14.4, 6.5]];
      hands.forEach(([hx, hy], i) => {
        c.strokeStyle = '#ddd'; c.lineWidth = u; c.beginPath(); c.moveTo(x + 8 * u, y + 8.5 * u); c.lineTo(x + hx * u, y + hy * u); c.stroke();
        circle(c, x, y, s, hx, hy, 1.8, cols[i], '#111');
      });
      circle(c, x, y, s, 8, 8.5, 5, o.body || '#2b2f3a', o.rim || '#fff');
      const d = o.dir || 'down';
      const ex = d === 'left' ? -1.2 : d === 'right' ? 1.2 : 0, ey = d === 'up' ? -1.5 : 0;
      if (d !== 'up') { dot(c, x, y, s, 6 + ex, 7.5 + ey, 1, 2, o.eye || '#fff'); dot(c, x, y, s, 9 + ex, 7.5 + ey, 1, 2, o.eye || '#fff'); }
      else { c.fillStyle = '#fff'; c.font = `${Math.round(5 * u)}px sans-serif`; c.textAlign = 'center'; c.fillText('C', x + 8 * u, y + 10.3 * u); }
    },
    prof: (c, x, y, s) => person(c, x, y, s, { cloth: '#3b5ba5', coat: '#f0f0f0', hair: '#b8b8b8', glasses: true }),
    guard: (c, x, y, s) => person(c, x, y, s, { cloth: '#3f7d4a', helmet: true }),
    shop(c, x, y, s) {
      person(c, x, y, s, { cloth: '#d97b3f', hair: '#5a3a1e', long: true });
      dot(c, x, y, s, 5, 9, 6, 5, '#f4f4f4'); dot(c, x, y, s, 7, 10, 2, 1, '#d97b3f');
    },
    model(c, x, y, s) {
      // 球棒模型（中心の炭素と 4 本の結合）
      const u = s / 16;
      [[8, 2.5], [2.5, 12], [13.5, 12], [12.5, 5]].forEach(([gx, gy]) => {
        c.strokeStyle = '#bbb'; c.lineWidth = 1.4 * u; c.beginPath(); c.moveTo(x + 8 * u, y + 8.5 * u); c.lineTo(x + gx * u, y + gy * u); c.stroke();
        circle(c, x, y, s, gx, gy, 2, '#f4f4f4', '#777');
      });
      circle(c, x, y, s, 8, 8.5, 3.6, '#30343f', '#111');
      dot(c, x, y, s, 6.8, 7.6, 0.8, 1.2, '#fff'); dot(c, x, y, s, 8.6, 7.6, 0.8, 1.2, '#fff');
    },
    meso: (c, x, y, s) => person(c, x, y, s, { cloth: '#4b3a6b', mask: true }),
    mesoDuo(c, x, y, s) {
      CHAR.meso(c, x - s * 0.28, y, s);
      c.save(); c.translate(x + s * 1.28, y); c.scale(-1, 1); CHAR.meso(c, 0, 0, s); c.restore();
    },
    cation: (c, x, y, s) => person(c, x, y, s, { cloth: '#c0392b', dress: true, hair: '#7b1f1f', long: true, fan: true }),
    cation2(c, x, y, s) {
      [[2, 3], [14, 3], [8, -0.5]].forEach(([gx, gy]) => circle(c, x, y, s, gx, gy, 1.6, '#ffcc66', '#b07d1c'));
      person(c, x, y, s, { cloth: '#ff4d3d', dress: true, hair: '#a32020', long: true, fan: true });
    },
    elder(c, x, y, s) {
      const u = s / 16;
      const pts = [...Array(6)].map((_, i) => [8 + 6.5 * Math.cos(Math.PI / 6 + i * Math.PI / 3), 8 + 6.5 * Math.sin(Math.PI / 6 + i * Math.PI / 3)]);
      poly(c, x, y, s, pts, '#e9e2c9', '#5a4a2a');
      circle(c, x, y, s, 8, 8, 3.6, null, '#5a4a2a');
      dot(c, x, y, s, 6, 6, 1, 1, '#222'); dot(c, x, y, s, 9, 6, 1, 1, '#222');
      poly(c, x, y, s, [[5.5, 9.5], [10.5, 9.5], [8, 15.5]], '#ffffff', '#bbb');
      void u;
    },
    carvoneR(c, x, y, s) { blob(c, x, y, s, '#6fcf7f'); circle(c, x, y, s, 8, 10, 2.4, null, '#2e6b37'); dot(c, x, y, s, 11, 2, 3, 2, '#2e9e45'); },
    carvoneS(c, x, y, s) { blob(c, x, y, s, '#c49a6c'); circle(c, x, y, s, 8, 10, 2.4, null, '#6b4a2a'); dot(c, x, y, s, 2, 2, 3, 2, '#8a6239'); },
    victim(c, x, y, s) { blob(c, x, y, s, '#9aa0aa', true, 2.6); },
    lumber(c, x, y, s) {
      [[3, 5], [13, 5], [8, 2]].forEach(([gx, gy]) => circle(c, x, y, s, gx, gy, 1.8, '#d6d6d6', '#555'));
      blob(c, x, y, s, '#c9a27a');
    },
    methane(c, x, y, s) {
      [[8, 3.5], [3.5, 9], [12.5, 9], [8, 14.8]].forEach(([gx, gy]) => circle(c, x, y, s, gx, gy, 1.6, '#f4f4f4', '#777'));
      circle(c, x, y, s, 8, 9, 3.6, '#4a4f5e', '#222');
      dot(c, x, y, s, 6.5, 8, 1, 1, '#fff'); dot(c, x, y, s, 8.5, 8, 1, 1, '#fff');
    },
    water(c, x, y, s) {
      circle(c, x, y, s, 3.5, 12.5, 2.4, '#f4f4f4', '#777'); circle(c, x, y, s, 12.5, 12.5, 2.4, '#f4f4f4', '#777');
      circle(c, x, y, s, 8, 8, 4.8, '#e05a50', '#7a1d18');
      dot(c, x, y, s, 6, 7, 1, 1.5, '#fff'); dot(c, x, y, s, 9, 7, 1, 1.5, '#fff');
    },
    sign(c, x, y, s) { dot(c, x, y, s, 7, 8, 2, 8, '#6b4423'); dot(c, x, y, s, 2, 3, 12, 6, '#a2763f'); dot(c, x, y, s, 3, 5, 10, 1, '#6b4423'); },
    chest(c, x, y, s) { dot(c, x, y, s, 2, 6, 12, 9, '#9a6a3a'); dot(c, x, y, s, 2, 6, 12, 3, '#7a4b25'); dot(c, x, y, s, 7, 8, 2, 3, '#f2cc60'); },
    chestOpen(c, x, y, s) { dot(c, x, y, s, 2, 9, 12, 6, '#9a6a3a'); dot(c, x, y, s, 2, 4, 12, 3, '#7a4b25'); dot(c, x, y, s, 3, 9, 10, 2, '#3a2412'); },

    // ---- 第 2 章 ----
    ketoh(c, x, y, s) {
      person(c, x, y, s, { cloth: '#6b4a2f', hair: '#3a2a1a' });
      dot(c, x, y, s, 4, 0, 8, 2, '#1a1a1a'); dot(c, x, y, s, 5, -2, 6, 2, '#1a1a1a'); // シルクハット
      circle(c, x, y, s, 9.5, 4.5, 1.4, null, '#f2cc60');                               // 片眼鏡
      dot(c, x, y, s, 7, 8, 2, 4, '#f4f4f4');
    },
    ketohNoMono(c, x, y, s) {
      person(c, x, y, s, { cloth: '#6b4a2f', hair: '#3a2a1a' });
      dot(c, x, y, s, 4, 0, 8, 2, '#1a1a1a'); dot(c, x, y, s, 5, -2, 6, 2, '#1a1a1a');
      dot(c, x, y, s, 7, 8, 2, 4, '#f4f4f4');
    },
    thief(c, x, y, s) {
      poly(c, x, y, s, [[3, 7], [13, 7], [15, 15], [1, 15]], '#1a1a2e');
      person(c, x, y, s, { cloth: '#2a2a40', hair: '#1a1a1a' });
      dot(c, x, y, s, 5, 3.5, 6, 2, '#111'); dot(c, x, y, s, 6, 4, 1, 1, '#ffe066'); dot(c, x, y, s, 9, 4, 1, 1, '#ffe066');
      dot(c, x, y, s, 4, 0, 8, 2, '#1a1a2e');
    },
    kidA(c, x, y, s) { c.save(); c.translate(x + s * 0.15, y + s * 0.3); person(c, 0, 0, s * 0.7, { cloth: '#f2cc60', hair: '#7a4b25', long: true }); c.restore(); },
    kidB(c, x, y, s) { c.save(); c.translate(x + s * 0.15, y + s * 0.3); person(c, 0, 0, s * 0.7, { cloth: '#79c0ff', hair: '#2a2a2a' }); c.restore(); },
    director: (c, x, y, s) => person(c, x, y, s, { cloth: '#6a7fb5', hair: '#9a9a9a', long: true, glasses: true }),
    grignard(c, x, y, s) {
      person(c, x, y, s, { cloth: '#f4f4f4', hair: '#3a2a1a' });
      for (let i = 0; i < 3; i++) dot(c, x, y, s, 4, 8.5 + i * 2, 8, 1, '#2f6fbf');
      dot(c, x, y, s, 4, 0, 8, 2, '#2f6fbf');
    },
    granny: (c, x, y, s) => { person(c, x, y, s, { cloth: '#7a5aa0', hair: '#d0d0d0' }); dot(c, x, y, s, 5, 9, 6, 5, '#f4f4f4'); },
    twins(c, x, y, s) {
      c.save(); c.translate(x - s * 0.05, y + s * 0.25); person(c, 0, 0, s * 0.72, { cloth: '#7ee787', hair: '#5a3a1e' }); c.restore();
      c.save(); c.translate(x + s * 0.4, y + s * 0.25); person(c, 0, 0, s * 0.72, { cloth: '#7ee787', hair: '#5a3a1e' }); c.restore();
    },
    menthone: (c, x, y, s) => person(c, x, y, s, { cloth: '#4fa86a', dress: true, hair: '#c9a27a', long: true }),
    methylBoss: (c, x, y, s) => { person(c, x, y, s, { cloth: '#a0522d', hair: '#2a2a2a' }); dot(c, x, y, s, 3, 8, 10, 3, '#a0522d'); },
    keeper(c, x, y, s) {
      person(c, x, y, s, { cloth: '#3b4a6b', hair: '#f4f4f4' });
      poly(c, x, y, s, [[5.5, 6], [10.5, 6], [8, 9.5]], '#f4f4f4');
      dot(c, x, y, s, 12, 9, 3, 4, '#ffe066'); dot(c, x, y, s, 12, 8, 3, 1, '#555');
    },
    innkeeper: (c, x, y, s) => { person(c, x, y, s, { cloth: '#b5651d', hair: '#2a2a2a' }); dot(c, x, y, s, 5, 9, 6, 5, '#f4f4f4'); },
    iodo(c, x, y, s) {
      const u = s / 16;
      poly(c, x, y, s, [[8, 1], [14, 5], [14, 12], [8, 15.5], [2, 12], [2, 5]], '#f2d43c', '#b8961a');
      poly(c, x, y, s, [[8, 1], [14, 5], [8, 8], [2, 5]], '#fbe77a');
      dot(c, x, y, s, 5.5, 8.5, 1.2, 2, '#3a2a00'); dot(c, x, y, s, 9.5, 8.5, 1.2, 2, '#3a2a00');
      void u;
    },
    iodoTrio(c, x, y, s) {
      c.save(); c.translate(x - s * 0.35, y + s * 0.15); CHAR.iodo(c, 0, 0, s * 0.8); c.restore();
      c.save(); c.translate(x + s * 0.55, y + s * 0.15); CHAR.iodo(c, 0, 0, s * 0.8); c.restore();
      CHAR.iodo(c, x + s * 0.1, y - s * 0.05, s * 0.85);
    },
    achiral(c, x, y, s) {
      poly(c, x, y, s, [[8, 6], [13.5, 16], [2.5, 16]], '#f4f4f4', '#bbb');
      dot(c, x, y, s, 5, 2, 6, 6, '#f1e4d0');
      dot(c, x, y, s, 5, 1, 6, 2, '#e8e8e8');
      dot(c, x, y, s, 6, 4, 1, 1, '#222'); dot(c, x, y, s, 9, 4, 1, 1, '#222');
      dot(c, x, y, s, 7.75, 1, 0.5, 15, '#c8c8c8');                 // 鏡面
      dot(c, x, y, s, 6.5, 9, 3, 2.5, '#f1e4d0');                    // 合わせた両手
    },
    // 白い船（4×3 タイル分。原点は左上）。正面から見た、左右完全対称の船。灯りはひとつもない
    ship(c, x, y, s) {
      const u = s / 16, X = v => x + v * u, Y = v => y + v * u;
      const P = (pts, fill, stroke, lw = 1) => {
        c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(X(a), Y(b)) : c.moveTo(X(a), Y(b))); c.closePath();
        if (fill) { c.fillStyle = fill; c.fill(); }
        if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw * u; c.stroke(); }
      };
      // 水面の影と霧
      c.fillStyle = 'rgba(0, 0, 20, .35)'; c.beginPath(); c.ellipse(X(32), Y(46), 30 * u, 4 * u, 0, 0, Math.PI * 2); c.fill();
      c.save(); c.shadowColor = 'rgba(200, 220, 255, .9)'; c.shadowBlur = 10 * u;
      // 3 本のマスト（中央と、鏡に映したような左右）
      for (const mx of [12, 32, 52]) { c.fillStyle = '#e8ecf4'; c.fillRect(X(mx - 0.8), Y(mx === 32 ? -14 : -4), 1.6 * u, (mx === 32 ? 44 : 34) * u); }
      // 帆（左右対称に広がる）
      P([[32, -12], [22, -2], [24, 14], [32, 12]], '#f7f9fc', '#b8c2d6');
      P([[32, -12], [42, -2], [40, 14], [32, 12]], '#f7f9fc', '#b8c2d6');
      P([[12, -2], [5, 6], [6, 18], [12, 16]], '#f2f5fa', '#b8c2d6');
      P([[52, -2], [59, 6], [58, 18], [52, 16]], '#f2f5fa', '#b8c2d6');
      // 船体（台形）と舷側の帯
      P([[2, 30], [62, 30], [50, 45], [14, 45]], '#f4f6fa', '#9aa6bd', 1.2);
      c.restore();
      P([[4, 31.5], [60, 31.5], [58.6, 34], [5.4, 34]], '#cfd6e4');
      c.fillStyle = '#b8c2d6'; c.fillRect(X(31.6), Y(34), 0.8 * u, 11 * u);                 // 竜骨（鏡面）
      // 神殿のような船室
      P([[20, 30], [44, 30], [44, 19], [20, 19]], '#fbfcff', '#9aa6bd');
      P([[18, 19], [46, 19], [32, 9]], '#fbfcff', '#9aa6bd');
      for (const wx of [23, 27, 35, 39]) {                                                       // 灯りのない窓
        P([[wx, 29], [wx + 2.4, 29], [wx + 2.4, 23], [wx + 1.2, 21.6], [wx, 23]], '#1b2133');
      }
      // 扉と、鏡面の紋章（円を縦の線が二分する）
      P([[30, 30], [34, 30], [34, 24], [32, 22.4], [30, 24]], '#2a3247');
      c.strokeStyle = '#7f8aa3'; c.lineWidth = 1 * u;
      c.beginPath(); c.arc(X(32), Y(15), 2.8 * u, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(X(32), Y(11.6)); c.lineTo(X(32), Y(18.4)); c.stroke();
      // 船べりの霧
      c.fillStyle = 'rgba(220, 230, 245, .35)';
      for (const [fx, fr] of [[10, 5], [22, 6], [42, 6], [54, 5]]) { c.beginPath(); c.ellipse(X(fx), Y(45), fr * u, 2 * u, 0, 0, Math.PI * 2); c.fill(); }
    },

    // ---- 第 3 章 ----
    // グリニャの小舟（2×2 タイル分）。帆に、グリニャの青い縞
    boat(c, x, y, s) {
      poly(c, x, y, s, [[1, 22], [31, 22], [27, 29], [5, 29]], '#8a5f33', '#5e3d1f');
      dot(c, x, y, s, 2, 22, 28, 1.5, '#a8763f');
      dot(c, x, y, s, 15.3, 2, 1.4, 20, '#5e3d1f');
      poly(c, x, y, s, [[16.5, 3], [28, 19], [16.5, 19]], '#f4f4f4', '#bbb');
      for (let i = 0; i < 3; i++) dot(c, x, y, s, 17, 9 + i * 3, 6 + i * 2.5, 1, '#2f6fbf');
    },
    // BHT の衛兵：両肩に、かさ高い t-ブチル基
    bht(c, x, y, s) {
      person(c, x, y, s, { cloth: '#c9a227', helmet: true });
      for (const gx of [3, 13]) { circle(c, x, y, s, gx, 8.5, 2.6, '#9aa0aa', '#555'); [[-1.4, -1.6], [1.6, -1.2], [0, 1.9]].forEach(([a, b]) => circle(c, x, y, s, gx + a, 8.5 + b, 0.9, '#f4f4f4')); }
      dot(c, x, y, s, 14, 2, 1, 13, '#6b4423'); poly(c, x, y, s, [[13, 2], [16, 2], [14.5, 0]], '#c9ced8');
    },
    naphtha(c, x, y, s) {
      CHAR.naphthaNoCrown(c, x, y, s);
      // 2 つの六角形が並んだ、鉄の冠
      for (const cx of [6, 10]) {
        const pts = [...Array(6)].map((_, i) => [cx + 2.2 * Math.cos(i * Math.PI / 3), 0.6 + 2.2 * Math.sin(i * Math.PI / 3)]);
        poly(c, x, y, s, pts, '#3a3a44', '#d4af37');
      }
    },
    naphthaNoCrown(c, x, y, s) {
      poly(c, x, y, s, [[3, 8], [13, 8], [15, 16], [1, 16]], '#2c3e8f');
      person(c, x, y, s, { cloth: '#f4f1e8', hair: '#c8c8c8' });
      dot(c, x, y, s, 5.5, 6.5, 5, 1.5, '#e0e0e0');
      dot(c, x, y, s, 7, 9, 2, 4, '#d4af37');
    },
    aniHead(c, x, y, s) {
      person(c, x, y, s, { cloth: '#3d7dd8', hair: '#2a2a2a' });
      dot(c, x, y, s, 5.5, 5.8, 5, 1, '#2a2a2a');                       // ひげ
      dot(c, x, y, s, 4, 8, 2, 2, '#9fd0ff'); dot(c, x, y, s, 10, 8, 2, 2, '#9fd0ff');
    },
    metaCount(c, x, y, s) {
      person(c, x, y, s, { cloth: '#7a1f2e', coat: '#3a1018', hair: '#5a5a5a' });
      dot(c, x, y, s, 5, -1, 6, 3, '#2a2a2a'); dot(c, x, y, s, 4, 1.5, 8, 1, '#2a2a2a');
      dot(c, x, y, s, 5, 8, 6, 1.5, '#f4f4f4');                            // 高い襟
    },
    nitra(c, x, y, s) {
      c.save(); c.translate(x + s * 0.15, y + s * 0.3);
      person(c, 0, 0, s * 0.7, { cloth: '#f2d43c', hair: '#5a3a1e', long: true, dress: true });
      c.restore();
      dot(c, x, y, s, 6, 4, 4, 2, '#ffe066'); circle(c, x, y, s, 8, 5, 1, '#f2b705');   // 黄色いリボン
    },
    aniBoy(c, x, y, s) { c.save(); c.translate(x + s * 0.15, y + s * 0.3); person(c, 0, 0, s * 0.7, { cloth: '#79c0ff', hair: '#2a2a2a' }); c.restore(); },
    aniBoyBr(c, x, y, s) {
      CHAR.aniBoy(c, x, y, s);
      [[4, 6], [12, 6], [8, 3.5]].forEach(([gx, gy]) => circle(c, x, y, s, gx, gy, 1.4, '#a5402a', '#5a1a10'));
    },
    pyridine(c, x, y, s) {
      person(c, x, y, s, { cloth: '#2a8a8a', hair: '#2a2a2a' });
      dot(c, x, y, s, 4, 0, 8, 3, '#f4f4f4'); circle(c, x, y, s, 8, 1.5, 1, '#79c0ff');   // ターバンと青い石（窒素）
    },
    ibu(c, x, y, s) {
      person(c, x, y, s, { cloth: '#f4f4f4', hair: '#3a2a1a', long: true });
      dot(c, x, y, s, 7, 9, 2, 2, '#d9534f'); dot(c, x, y, s, 7.5, 8.5, 1, 3, '#d9534f');   // 薬師の印
    },
    // オクタ：桶の形の家から抜け出してきたような、桶をはいた少女
    octa(c, x, y, s) {
      c.save(); c.translate(x + s * 0.15, y + s * 0.1);
      person(c, 0, 0, s * 0.7, { cloth: '#7ee787', hair: '#c9772a', long: true });
      c.restore();
      poly(c, x, y, s, [[2.5, 10], [13.5, 10], [12, 16], [4, 16]], '#a2763f', '#6b4423');
      dot(c, x, y, s, 2.5, 12, 11, 1, '#6b4423');
    },
    tempo(c, x, y, s) {
      person(c, x, y, s, { cloth: '#4a6b5a', hair: '#f4f4f4' });
      poly(c, x, y, s, [[5.5, 6], [10.5, 6], [8, 11]], '#f4f4f4');                    // ひげ
      c.save(); c.shadowColor = '#ff6b6b'; c.shadowBlur = s / 5; circle(c, x, y, s, 12.5, 9, 1.2, '#ff6b6b'); c.restore();   // 不対電子
    },
    methylGuard(c, x, y, s) {
      circle(c, x, y, s, 8, 10, 4.5, '#6e7480', '#333');
      [[4, 6], [12, 6], [8, 15]].forEach(([gx, gy]) => circle(c, x, y, s, gx, gy, 1.6, '#f4f4f4', '#777'));
      dot(c, x, y, s, 6.5, 9, 1, 1, '#fff'); dot(c, x, y, s, 8.5, 9, 1, 1, '#fff');
    },
    bromosuc(c, x, y, s) {
      person(c, x, y, s, { cloth: '#555c6b', coat: '#f0f0f0', hair: '#2a2a2a', glasses: true });
      dot(c, x, y, s, 12.5, 6, 1.2, 5, '#cfe6ff'); dot(c, x, y, s, 12.3, 5, 1.6, 1.4, '#3a3a44'); dot(c, x, y, s, 12.8, 11, 0.8, 1, '#a5402a');   // スポイトと臭素の 1 滴
    },
    radika(c, x, y, s, o = {}) {
      const glow = o.glow === undefined ? 1 : o.glow;
      c.save(); c.translate(x + s * 0.12, y + s * 0.22);
      person(c, 0, 0, s * 0.76, { cloth: '#e0663a', hair: '#ffb347' });
      c.restore();
      [[5, 1.5], [7.5, 0.6], [10, 1.5]].forEach(([gx, gy]) => poly(c, x, y, s, [[gx - 1.2, gy + 2.5], [gx + 1.2, gy + 2.5], [gx, gy - 1]], '#ffb347'));   // とがった髪
      if (glow > 0) { c.save(); c.shadowColor = '#ffe066'; c.shadowBlur = s / 3 * glow; circle(c, x, y, s, 14, 10, 1.4 + glow * 0.5, '#ffe066'); c.restore(); }   // 空いた片手の不対電子
      else circle(c, x, y, s, 14, 10, 1.2, '#a89a6a');
    },
    radika2(c, x, y, s) {
      c.fillStyle = 'rgba(180, 120, 255, .25)'; c.beginPath(); c.arc(x + s / 2, y + s / 2, s * 0.55, 0, Math.PI * 2); c.fill();
      CHAR.radika(c, x, y, s, { glow: 2 });
    },
    radika3(c, x, y, s) { CHAR.radika(c, x, y, s, { glow: 0 }); },
    pillarOn(c, x, y, s) {
      c.save(); c.shadowColor = '#a8c8ff'; c.shadowBlur = s / 3;
      dot(c, x, y, s, 5, 2, 6, 13, '#f4f6fb');
      c.restore();
      dot(c, x, y, s, 4, 1, 8, 2, '#d4af37'); dot(c, x, y, s, 4, 14, 8, 2, '#c9b98f');
      c.strokeStyle = '#7fa6ff'; c.lineWidth = s / 16; c.beginPath(); c.ellipse(x + s / 2, y + s * 0.45, s * 0.36, s * 0.12, 0, 0, Math.PI * 2); c.stroke();
    },
    pillarOff(c, x, y, s) {
      dot(c, x, y, s, 5, 2, 6, 13, '#9a9da6');
      dot(c, x, y, s, 4, 1, 8, 2, '#7a7d86'); dot(c, x, y, s, 4, 14, 8, 2, '#6e7180');
      [[6, 5], [9, 8], [6.5, 11], [9.5, 3.5]].forEach(([gx, gy]) => circle(c, x, y, s, gx, gy, 0.9, '#8fd16a'));   // 付加した塩素
    },
    // 置換でクロロベンゼンになった長老（環の角に、緑の Cl）
    elderCl(c, x, y, s) {
      CHAR.elder(c, x, y, s);
      dot(c, x, y, s, 13.5, 2.5, 1.6, 1, '#555');
      circle(c, x, y, s, 15, 1.6, 1.8, '#8fd16a', '#3d7a2a');
    },
    fruit(c, x, y, s) { person(c, x, y, s, { cloth: '#e08a2e', hair: '#5a3a1e' }); dot(c, x, y, s, 5, 9, 6, 5, '#f4f4f4'); },
    butler(c, x, y, s) { person(c, x, y, s, { cloth: '#1f1f28', hair: '#9a9a9a' }); dot(c, x, y, s, 7, 8, 2, 3, '#f4f4f4'); dot(c, x, y, s, 7.3, 8, 1.4, 1, '#c0392b'); },
    student(c, x, y, s) { person(c, x, y, s, { cloth: '#6a7fb5', hair: '#3a2a1a', glasses: true }); dot(c, x, y, s, 10, 9, 4, 5, '#c0392b'); dot(c, x, y, s, 10.5, 9.5, 3, 4, '#f4f4f4'); },

    // ---- 第 4 章 ----
    // 影のカーボ：カーボを左右反転して、暗い色で描く（o.colors は仲間の色）
    shadow(c, x, y, s, o = {}) {
      const dark = (o.colors || ['#888', '#888', '#888', '#888']).map(col => col + '99');
      c.save(); c.translate(x + s, y); c.scale(-1, 1);
      c.shadowColor = '#b48cff'; c.shadowBlur = s / 5;
      CHAR.hero(c, 0, 0, s, { colors: dark, dir: 'down', body: '#120a1e', rim: '#b48cff', eye: '#ff5c8a' });
      c.restore();
    },
    // ブルバレン：会うたびに（時間とともに）形が変わる。3 つの形
    bull0(c, x, y, s) { bullvalene(c, x, y, s, 0); },
    bull1(c, x, y, s) { bullvalene(c, x, y, s, 1); },
    bull2(c, x, y, s) { bullvalene(c, x, y, s, 2); },
    priest(c, x, y, s) {
      person(c, x, y, s, { cloth: '#f4f1e8', mask: true, dress: true });
      poly(c, x, y, s, [[4.5, 2], [11.5, 2], [10, -2.5], [8, -4], [6, -2.5]], '#f4f1e8', '#d4af37');   // 高い帽子
      dot(c, x, y, s, 7.5, -3, 1, 5, '#d4af37');
      dot(c, x, y, s, 7.5, 8, 1, 7, '#d4af37');
    },
    // 花婿シクロペンタジエン（五角形。蝶ネクタイ）
    cpd(c, x, y, s) {
      const pts = [...Array(5)].map((_, i) => [8 + 6 * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / 5), 8.5 + 6 * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / 5)]);
      poly(c, x, y, s, pts, '#6fb3e0', '#2c5f86');
      dot(c, x, y, s, 6, 7, 1, 2, '#111'); dot(c, x, y, s, 9, 7, 1, 2, '#111');
      poly(c, x, y, s, [[5.5, 11], [8, 12.2], [5.5, 13.4]], '#111'); poly(c, x, y, s, [[10.5, 11], [8, 12.2], [10.5, 13.4]], '#111');
    },
    // 花嫁の無水マレイン酸（環とベール）
    maleic(c, x, y, s) {
      poly(c, x, y, s, [[8, 0.5], [14, 5], [15, 16], [1, 16], [2, 5]], 'rgba(255,255,255,.75)', '#e8e8f4');   // ベール
      const pts = [...Array(5)].map((_, i) => [8 + 5 * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / 5), 9.5 + 5 * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / 5)]);
      poly(c, x, y, s, pts, '#ffd1dc', '#c46a86');
      circle(c, x, y, s, 3, 12.5, 1.6, '#ff7b72'); circle(c, x, y, s, 13, 12.5, 1.6, '#ff7b72');   // 2 つの C=O
      dot(c, x, y, s, 6, 8.5, 1, 2, '#111'); dot(c, x, y, s, 9, 8.5, 1, 2, '#111');
    },
    // ジシクロ兄弟（勝手にくっついた 2 つの五角形）
    dicyclo(c, x, y, s) {
      [[5, '#7fb88a'], [11, '#6aa877']].forEach(([cx, col]) => {
        const pts = [...Array(5)].map((_, i) => [cx + 4.2 * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / 5), 10 + 4.2 * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / 5)]);
        poly(c, x, y, s, pts, col, '#2f5e3a');
        dot(c, x, y, s, cx - 1.5, 9, 1, 1.5, '#111'); dot(c, x, y, s, cx + 0.5, 9, 1, 1.5, '#111');
      });
    },
    // ラセマイザー：フードと、鏡の仮面
    racemizer(c, x, y, s) {
      poly(c, x, y, s, [[8, 0], [14, 6], [14.5, 16], [1.5, 16], [2, 6]], '#2a1a3f', '#6b4fb0');
      const g = c.createLinearGradient(x + s * 0.3, y + s * 0.15, x + s * 0.7, y + s * 0.6);
      g.addColorStop(0, '#f4f8ff'); g.addColorStop(0.5, '#a9b8d6'); g.addColorStop(1, '#e6eeff');
      c.fillStyle = g; c.beginPath(); c.ellipse(x + s * 0.5, y + s * 0.36, s * 0.2, s * 0.24, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#d4af37'; c.lineWidth = Math.max(1, s / 16); c.stroke();
      dot(c, x, y, s, 6, 3, 1, 4, 'rgba(255,255,255,.9)');
      dot(c, x, y, s, 7.75, 11, 0.5, 5, '#6b4fb0');
    },
    // アキラル：光を浴びた姿 / 手をほどいた姿
    achiralLit(c, x, y, s) {
      CHAR.achiral(c, x, y, s);
      c.save(); c.globalAlpha = 0.35; c.fillStyle = '#b48cff'; c.beginPath(); c.arc(x + s / 2, y + s / 2, s * 0.55, 0, Math.PI * 2); c.fill(); c.restore();
      dot(c, x, y, s, 7.75, 1, 0.5, 15, '#ff9bd2');                // 鏡面がゆらぐ
    },
    achiralOpen(c, x, y, s) {
      poly(c, x, y, s, [[8, 6], [13.5, 16], [2.5, 16]], '#f4f4f4', '#bbb');
      poly(c, x, y, s, [[8, 6], [13.5, 16], [11, 16], [8, 9]], '#d8d8d8');   // 裂けたローブ
      dot(c, x, y, s, 5, 2, 6, 6, '#f1e4d0'); dot(c, x, y, s, 5, 1, 6, 2, '#e8e8e8');
      dot(c, x, y, s, 6, 4, 1, 1, '#222'); dot(c, x, y, s, 9, 4, 1, 1, '#222');
      dot(c, x, y, s, 2.5, 10, 2.5, 2, '#f1e4d0'); dot(c, x, y, s, 11, 10, 2.5, 2, '#f1e4d0');   // ほどいた両手
    },
    // 回転の扉（左のハンドル・扉・右のハンドル）
    rotDoorL(c, x, y, s) { rotHandle(c, x, y, s); },
    rotDoorR(c, x, y, s) { rotHandle(c, x, y, s); },
    rotDoorC(c, x, y, s) {
      dot(c, x, y, s, 0, 0, 16, 16, '#c9d3e6'); dot(c, x, y, s, 0, 0, 16, 2, '#d4af37'); dot(c, x, y, s, 0, 14, 16, 2, '#d4af37');
      circle(c, x, y, s, 8, 8, 5, null, '#6b7896'); circle(c, x, y, s, 8, 8, 2.5, '#8fa8cc', '#d4af37');
      poly(c, x, y, s, [[3, 6], [5, 3], [6, 6.5]], '#6b7896'); poly(c, x, y, s, [[13, 10], [11, 13], [10, 9.5]], '#6b7896');
    },
    // 回廊の小部屋の分子（鏡面を持つ cis 体 / C₂ だけの trans 体）
    molMeso(c, x, y, s) { ringWithMethyls(c, x, y, s, false); },
    molChiral(c, x, y, s) { ringWithMethyls(c, x, y, s, true); },

    // ---- 第 5 章 ----
    // ボーカ：カーボを鏡に映した姿。仲間の色の並びも左右が逆。縁は紫
    boka(c, x, y, s, o = {}) {
      c.save(); c.translate(x + s, y); c.scale(-1, 1);
      CHAR.hero(c, 0, 0, s, { colors: o.colors, dir: { left: 'right', right: 'left' }[o.dir] || o.dir || 'down', body: '#241a36', rim: '#c9a8ff', eye: '#ffffff' });
      c.restore();
    },
    // 仮面にひびの入ったラセマイザー
    racemizerCrack(c, x, y, s) {
      CHAR.racemizer(c, x, y, s);
      c.strokeStyle = '#2a1a3f'; c.lineWidth = Math.max(1, s / 14);
      c.beginPath(); c.moveTo(x + s * 0.5, y + s * 0.13); c.lineTo(x + s * 0.44, y + s * 0.32); c.lineTo(x + s * 0.56, y + s * 0.42); c.lineTo(x + s * 0.48, y + s * 0.6);
      c.moveTo(x + s * 0.44, y + s * 0.32); c.lineTo(x + s * 0.34, y + s * 0.3); c.stroke();
    },
    // ラセミ団員：鏡の仮面（半分が反転した色）
    racemi(c, x, y, s) {
      person(c, x, y, s, { cloth: '#3a4f5f', mask: true });
      c.fillStyle = 'rgba(120, 200, 255, .45)'; c.fillRect(x + s * 0.5, y + s * 0.125, s * 0.19, s * 0.375);
    },
    racemiDuo(c, x, y, s) {
      CHAR.racemi(c, x - s * 0.28, y, s);
      c.save(); c.translate(x + s * 1.28, y); c.scale(-1, 1); CHAR.racemi(c, 0, 0, s); c.restore();
    },
    // 油状のオイル：結晶にならなかった、とろりとした人
    oil(c, x, y, s) {
      const u = s / 16;
      c.fillStyle = '#d9b44a'; c.beginPath(); c.ellipse(x + 8 * u, y + 10.5 * u, 6 * u, 5 * u, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(x + 8 * u, y + 6.5 * u, 4 * u, 4 * u, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255, 245, 200, .7)'; c.beginPath(); c.ellipse(x + 6.5 * u, y + 5 * u, 1.4 * u, 0.9 * u, 0, 0, Math.PI * 2); c.fill();
      dot(c, x, y, s, 3, 14, 1.5, 2, '#d9b44a'); dot(c, x, y, s, 11.5, 14.5, 1.5, 1.5, '#d9b44a');   // したたり
      dot(c, x, y, s, 6.2, 6.4, 1, 1, '#4a3a10'); dot(c, x, y, s, 8.8, 6.4, 1, 1, '#4a3a10');
    },
    // L-グルコースの子（六員環の帽子をかぶった小さな子）
    glucose(c, x, y, s) {
      c.save(); c.translate(x + s * 0.15, y + s * 0.3); person(c, 0, 0, s * 0.7, { cloth: '#ff9ec4', hair: '#f4e3c0', long: true, dress: true }); c.restore();
      const pts = [...Array(6)].map((_, i) => [8 + 3 * Math.cos(i * Math.PI / 3), 3.2 + 1.6 * Math.sin(i * Math.PI / 3)]);
      poly(c, x, y, s, pts, '#fff4fa', '#d56a9a');
    },
    // D-アミノ酸の子どもたち
    aminoKids(c, x, y, s) {
      c.save(); c.translate(x - s * 0.05, y + s * 0.3); person(c, 0, 0, s * 0.66, { cloth: '#8fd16a', hair: '#3a2a1a' }); c.restore();
      c.save(); c.translate(x + s * 0.42, y + s * 0.34); person(c, 0, 0, s * 0.62, { cloth: '#6ac0d1', hair: '#7a4b25', long: true }); c.restore();
    },
    // (R)-イブプロフェン（薬師イブと同じ形で、色が逆）
    ibuR(c, x, y, s) {
      person(c, x, y, s, { cloth: '#3a2a1a', hair: '#f4f4f4', long: true });
      dot(c, x, y, s, 7, 9, 2, 2, '#9aa0aa'); dot(c, x, y, s, 7.5, 8.5, 1, 3, '#9aa0aa');
    },
    // ホスフィンオキシド（P=O のまわりに、3 つのベンゼン環）
    tppo(c, x, y, s) {
      for (const [cx, cy] of [[3.5, 11], [12.5, 11], [8, 3.5]]) {
        const pts = [...Array(6)].map((_, i) => [cx + 3 * Math.cos(Math.PI / 6 + i * Math.PI / 3), cy + 3 * Math.sin(Math.PI / 6 + i * Math.PI / 3)]);
        poly(c, x, y, s, pts, '#eef0f4', '#6b7280');
      }
      circle(c, x, y, s, 8, 9.5, 2.6, '#ffa657', '#8a4a1a');
      circle(c, x, y, s, 8, 14.6, 1.4, '#ff7b72', '#8a1d18');                 // P=O の O
      dot(c, x, y, s, 7, 9, 0.8, 0.8, '#111'); dot(c, x, y, s, 8.4, 9, 0.8, 0.8, '#111');
    },
    // シクロブタジエンの双子（くっついて離れられない 2 つの四角）
    cbd(c, x, y, s) {
      poly(c, x, y, s, [[1, 6], [7, 6], [7, 12], [1, 12]], '#ffb3a7', '#a8463a');
      poly(c, x, y, s, [[9, 6], [15, 6], [15, 12], [9, 12]], '#ffb3a7', '#a8463a');
      dot(c, x, y, s, 7, 8.5, 2, 1, '#a8463a');
      dot(c, x, y, s, 3, 8, 1, 1.5, '#111'); dot(c, x, y, s, 5, 8, 1, 1.5, '#111'); dot(c, x, y, s, 11, 8, 1, 1.5, '#111'); dot(c, x, y, s, 13, 8, 1, 1.5, '#111');
    },
    // フェニルエチルアミンの姉 (R) と弟 (S)。アミンの青い手が、左右逆についている
    peaR(c, x, y, s) { pea(c, x, y, s, true); },
    peaS(c, x, y, s) { pea(c, x, y, s, false); },
    // クレゾールのおじさん（フェノール類。のんびり屋）
    cresol(c, x, y, s) {
      person(c, x, y, s, { cloth: '#8a6a4a', hair: '#9a9a9a' });
      const pts = [...Array(6)].map((_, i) => [8 + 2.6 * Math.cos(Math.PI / 6 + i * Math.PI / 3), 11 + 2.6 * Math.sin(Math.PI / 6 + i * Math.PI / 3)]);
      poly(c, x, y, s, pts, '#f4f1e8', '#5a4a2a');
      circle(c, x, y, s, 12.5, 9, 1.2, '#ff7b72');   // OH
    },
    // マンデル酸の番人（鍵穴の番をして、動かない）
    mandel(c, x, y, s) {
      person(c, x, y, s, { cloth: '#7a3a6a', coat: '#4a1f40', hair: '#2a2a2a', helmet: true });
      circle(c, x, y, s, 12.5, 9, 1.4, '#ff7b72', '#8a1d18');   // COOH
      dot(c, x, y, s, 2, 6, 1, 9, '#d4af37');                    // 番人の杖
    },
    // 廃液街の、結晶の街灯
    lamp(c, x, y, s) {
      dot(c, x, y, s, 7, 7, 2, 9, '#5d6b63'); dot(c, x, y, s, 5, 14, 6, 2, '#3a4547');
      c.save(); c.shadowColor = '#9fe0ff'; c.shadowBlur = s / 2;
      poly(c, x, y, s, [[8, 0], [11, 4], [8, 8], [5, 4]], '#d8f4ff', '#7fc4e8');
      c.restore();
      dot(c, x, y, s, 7, 2, 1, 3, '#ffffff');
    },
    // pH のポンプ（酸・弱い塩基・強い塩基で色が違う）
    pumpAcid(c, x, y, s) { pump(c, x, y, s, '#ff6b6b', 'HCl'); },
    pumpBicarb(c, x, y, s) { pump(c, x, y, s, '#8fd16a', 'HCO₃'); },
    pumpBase(c, x, y, s) { pump(c, x, y, s, '#79c0ff', 'NaOH'); },
    // 飽和食塩水の蛇口
    brineTap(c, x, y, s) {
      dot(c, x, y, s, 4, 6, 8, 9, '#c9d3e6'); dot(c, x, y, s, 4, 6, 8, 2, '#f4f8ff');
      dot(c, x, y, s, 11, 9, 4, 2, '#8a96b0'); dot(c, x, y, s, 13.5, 11, 1, 2, '#9fd0ff');
      dot(c, x, y, s, 6, 2, 4, 4, '#8a96b0'); dot(c, x, y, s, 5, 1, 6, 1.5, '#5a6680');
      c.fillStyle = '#2a3247'; c.font = `bold ${Math.round(s * 0.28)}px sans-serif`; c.textAlign = 'center'; c.fillText('Na', x + s * 0.5, y + s * 0.82);
    },
    // 界面のはしご（泡がたまると使えない）
    // 宛名のない封筒（赤い封蝋）
    letter(c, x, y, s) {
      dot(c, x, y, s, 2, 6, 12, 7, '#f2efe4'); dot(c, x, y, s, 2, 6, 12, 1, '#c9c2ae'); dot(c, x, y, s, 2, 12, 12, 1, '#a9a28e');
      poly(c, x, y, s, [[2, 6], [8, 10.5], [14, 6]], null, '#a9a28e');
      circle(c, x, y, s, 8, 10, 1.6, '#c0392b', '#7a1f16');
    },
    ladder(c, x, y, s) { ladderArt(c, x, y, s, false); },
    ladderFoam(c, x, y, s) { ladderArt(c, x, y, s, true); },
    // 分液区：有機層では下の水層へ下りる穴、水層では上の有機層へ伸びるはしご
    ladderDown(c, x, y, s) { ladderArt(c, x, y, s, false, 'down'); },
    ladderDownFoam(c, x, y, s) { ladderArt(c, x, y, s, true, 'down'); },
    ladderUp(c, x, y, s) { ladderArt(c, x, y, s, false, 'up'); },
    ladderUpFoam(c, x, y, s) { ladderArt(c, x, y, s, true, 'up'); },
    // キラルな鍵穴の扉（鍵穴の形で、合う分子がわかる）
    lockS(c, x, y, s) { lockDoor(c, x, y, s, '#79c0ff', false); },
    lockR(c, x, y, s) { lockDoor(c, x, y, s, '#ff9ec4', true); },
    lockIbu(c, x, y, s) { lockDoor(c, x, y, s, '#9aa0aa', true); },
    lockOwn(c, x, y, s) { lockDoor(c, x, y, s, '#ffe066', null); },

    // ---- 第 6 章 ----
    // ペルオ（過酸化ベンゾイル）：白い服の細い若者。胸に O–O、体にひび
    peruo(c, x, y, s) {
      person(c, x, y, s, { cloth: '#eef0f4', hair: '#c9ced8', skin: '#f4e6d6' });
      dot(c, x, y, s, 4, 8, 1, 6, '#c9ced8'); dot(c, x, y, s, 11, 8, 1, 6, '#c9ced8');
      circle(c, x, y, s, 6.6, 10.5, 1.3, '#ff7b72', '#8a1d18'); circle(c, x, y, s, 9.4, 10.5, 1.3, '#ff7b72', '#8a1d18');   // O–O
      dot(c, x, y, s, 7.6, 10.2, 0.8, 0.6, '#8a1d18');
      c.strokeStyle = '#7a8090'; c.lineWidth = Math.max(1, s / 24);
      c.beginPath(); c.moveTo(x + s * 0.62, y + s * 0.14); c.lineTo(x + s * 0.55, y + s * 0.3); c.lineTo(x + s * 0.6, y + s * 0.42); c.stroke();
    },
    // ペルオ（朝日を浴びて、ひびが全身に広がった姿）
    peruoCrack(c, x, y, s) {
      c.save(); c.shadowColor = '#ffe08a'; c.shadowBlur = s / 3; CHAR.peruo(c, x, y, s); c.restore();
      c.strokeStyle = '#ffb347'; c.lineWidth = Math.max(1, s / 20);
      c.beginPath();
      c.moveTo(x + s * 0.3, y + s * 0.55); c.lineTo(x + s * 0.42, y + s * 0.7); c.lineTo(x + s * 0.36, y + s * 0.86);
      c.moveTo(x + s * 0.7, y + s * 0.52); c.lineTo(x + s * 0.6, y + s * 0.66); c.lineTo(x + s * 0.68, y + s * 0.8);
      c.moveTo(x + s * 0.45, y + s * 0.2); c.lineTo(x + s * 0.38, y + s * 0.32); c.stroke();
    },
    // トコ（α-トコフェロール）：薬草屋の女の人。髪に、クロマンの環の髪飾り
    toko(c, x, y, s) {
      person(c, x, y, s, { cloth: '#7a9a4a', hair: '#8a5a2a', long: true, dress: true });
      dot(c, x, y, s, 6, 9, 4, 5, '#f4efe0');                                                                 // 前かけ
      const pts = [...Array(6)].map((_, i) => [11 + 1.8 * Math.cos(Math.PI / 6 + i * Math.PI / 3), 2.2 + 1.8 * Math.sin(Math.PI / 6 + i * Math.PI / 3)]);
      poly(c, x, y, s, pts, '#ffe9a8', '#b08d2a');
      circle(c, x, y, s, 13.6, 4.2, 0.9, '#ff7b72');                                                         // フェノールの OH
    },
    // 菓子屋のおばあさん（ベンズアルデヒド。アーモンドの香り）
    candy(c, x, y, s) {
      person(c, x, y, s, { cloth: '#c98a5a', hair: '#e0e0e0' });
      dot(c, x, y, s, 5, 9, 6, 5, '#f8f0e0');
      poly(c, x, y, s, [[8, 9.5], [10, 11.5], [8, 13.5], [6, 11.5]], '#b07a4a', '#6b4423');                  // アーモンド
    },
    // 灯台守の使いの子（手紙の入ったかばん）
    messenger(c, x, y, s) {
      c.save(); c.translate(x + s * 0.15, y + s * 0.3); person(c, 0, 0, s * 0.7, { cloth: '#5a8ad8', hair: '#3a2a1a' }); c.restore();
      dot(c, x, y, s, 9, 10, 4, 3, '#a8763f'); dot(c, x, y, s, 9.5, 9.5, 3, 1, '#f4f4f4');
    },
    // 油の小道の住人。胸の印は、二重結合の数（取られやすい水素のヒント）
    oilLamp(c, x, y, s) { oilRes(c, x, y, s, { cloth: '#e0b030', hair: '#5a3a1e', mark: 'C=C×2' }); dot(c, x, y, s, 12, 9, 3, 4, '#ffd36b'); dot(c, x, y, s, 12.5, 8, 2, 1, '#4a3a2a'); },
    oilPainter(c, x, y, s) { oilRes(c, x, y, s, { cloth: '#7a6ab8', hair: '#3a2a1a', long: true, mark: 'C=C×3' }); dot(c, x, y, s, 4, 0.5, 8, 2, '#c0392b'); dot(c, x, y, s, 13, 8, 1, 6, '#a8763f'); dot(c, x, y, s, 12.5, 7, 2, 1.5, '#4a9be8'); },
    oilCook(c, x, y, s) { oilRes(c, x, y, s, { cloth: '#f0f0f0', hair: '#5a3a1e', mark: 'C=C×2' }); dot(c, x, y, s, 4.5, -0.5, 7, 3, '#ffffff'); dot(c, x, y, s, 4.5, 2, 7, 1, '#d8d8d8'); },
    oilJoiner(c, x, y, s) { oilRes(c, x, y, s, { cloth: '#8a5f33', hair: '#2a1a0a', mark: 'C=C×2' }); dot(c, x, y, s, 1.5, 9, 2, 5, '#6b4423'); },
    oilFisher(c, x, y, s) { oilRes(c, x, y, s, { cloth: '#3f6f8f', hair: '#e8e8e8', mark: 'C=C×6' }); dot(c, x, y, s, 11.5, 10, 4, 2, '#c9d3e6'); dot(c, x, y, s, 15, 9.5, 1, 3, '#c9d3e6'); },
    oilGas(c, x, y, s) { oilRes(c, x, y, s, { cloth: '#4a4f5e', hair: '#2a2a2a', mark: 'CH₄' }); dot(c, x, y, s, 13, 3, 1, 11, '#2a2a2a'); circle(c, x, y, s, 13.5, 3, 1.6, '#8fd0ff', '#2f5f8f'); },
    oilOlive(c, x, y, s) { oilRes(c, x, y, s, { cloth: '#7f9a3a', hair: '#5a3a1e', long: true, mark: 'C=C×1' }); circle(c, x, y, s, 13, 11, 1.4, '#3f5a1a'); },
    oilSun(c, x, y, s) { oilRes(c, x, y, s, { cloth: '#e8c030', hair: '#7a4a1e', mark: 'C=C×2' }); circle(c, x, y, s, 13.2, 3.5, 2, '#ffd84a', '#c08a10'); circle(c, x, y, s, 13.2, 3.5, 0.8, '#6b4423'); },
    oilPerilla(c, x, y, s) { oilRes(c, x, y, s, { cloth: '#5a8a5a', hair: '#3a2a1a', long: true, mark: 'C=C×3' }); },
    // 地下の油蔵の蔵番（窒素）
    n2keeper(c, x, y, s) { oilRes(c, x, y, s, { cloth: '#5a6a8a', hair: '#9aa0aa', mark: 'N≡N' }); dot(c, x, y, s, 12.5, 6, 1, 8, '#c9a227'); circle(c, x, y, s, 13, 5.5, 1.3, '#c9a227'); },
    // 樽（W スチレン・S 重合の始まった樽・M メタクリル酸メチル・I トルエン。Open はふたが開いている）
    barrelWOpen(c, x, y, s) { barrel(c, x, y, s, '#5fae5f', 'St', true); },
    barrelWShut(c, x, y, s) { barrel(c, x, y, s, '#5fae5f', 'St', false); },
    barrelSOpen(c, x, y, s) { barrel(c, x, y, s, '#5fae5f', 'St', true); },
    barrelSShut(c, x, y, s) { barrel(c, x, y, s, '#5fae5f', 'St', false); },
    barrelMOpen(c, x, y, s) { barrel(c, x, y, s, '#5f8fd8', 'MMA', true); },
    barrelMShut(c, x, y, s) { barrel(c, x, y, s, '#5f8fd8', 'MMA', false); },
    barrelIOpen(c, x, y, s) { barrel(c, x, y, s, '#a0a4aa', 'Tol', true); },
    barrelIShut(c, x, y, s) { barrel(c, x, y, s, '#a0a4aa', 'Tol', false); },
    // 坂の木箱：白い札は過酸化ベンゾイル（ペルオのかけら）、青い札はジ-tert-ブチルペルオキシド
    crateBPO(c, x, y, s) {
      crateBase(c, x, y, s);
      dot(c, x, y, s, 3, 6, 10, 5, '#f8f8f8'); dot(c, x, y, s, 3, 6, 10, 1, '#c9ced8');
      poly(c, x, y, s, [[4, 4], [5.5, 1], [7, 4]], '#f4f4f4', '#9aa0aa'); poly(c, x, y, s, [[9.5, 4], [11, 0.5], [12.5, 4]], '#f4f4f4', '#9aa0aa');
      dot(c, x, y, s, 5, 8, 6, 1, '#8a1d18');
    },
    crateDTBP(c, x, y, s) {
      crateBase(c, x, y, s);
      dot(c, x, y, s, 3, 6, 10, 5, '#4a7ab0'); dot(c, x, y, s, 3, 6, 10, 1, '#2f5a8a');
      dot(c, x, y, s, 5, 8, 6, 1, '#e8f4ff');
    },
    // 連鎖を運ぶペルオキシルラジカル（ROO•）と、古いヒドロペルオキシド（ROOH）
    peroxyl(c, x, y, s) {
      blob(c, x, y, s, '#c9a0e8');
      circle(c, x, y, s, 5, 3.5, 2.2, '#ff7b72', '#8a1d18'); circle(c, x, y, s, 10, 3.5, 2.2, '#ff7b72', '#8a1d18');
      c.save(); c.shadowColor = '#ffe066'; c.shadowBlur = s / 4; circle(c, x, y, s, 13.5, 1.8, 1.1, '#ffe066'); c.restore();
    },
    hydroperox(c, x, y, s) {
      blob(c, x, y, s, '#d8c48a');
      circle(c, x, y, s, 5, 3.5, 2.2, '#ff7b72', '#8a1d18'); circle(c, x, y, s, 10, 3.5, 2.2, '#ff7b72', '#8a1d18');
      circle(c, x, y, s, 13.6, 2.4, 1.3, '#f4f4f4', '#777');
    },
  };
  // 油の小道の住人（人の形。胸に印）
  function oilRes(c, x, y, s, o) {
    person(c, x, y, s, { cloth: o.cloth, hair: o.hair, long: o.long, dress: o.long });
    const w = o.mark.length > 3 ? 11 : 7;
    dot(c, x, y, s, 8 - w / 2, 9, w, 3.6, 'rgba(255,255,255,.88)');
    c.fillStyle = '#1a1a1a'; c.font = `bold ${Math.round(s * (o.mark.length > 3 ? 0.15 : 0.2))}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(o.mark, x + s * 0.5, y + s * 0.68); c.textBaseline = 'alphabetic';
  }
  function barrel(c, x, y, s, col, label, open) {
    dot(c, x, y, s, 2, 3, 12, 13, '#8a5f33'); dot(c, x, y, s, 1.5, 5, 13, 9, '#9a6a3a');
    dot(c, x, y, s, 1.5, 5, 13, 1, '#5e3d1f'); dot(c, x, y, s, 1.5, 13, 13, 1, '#5e3d1f');
    dot(c, x, y, s, 3.5, 7.5, 9, 4, col);
    c.fillStyle = '#10181a'; c.font = `bold ${Math.round(s * (label.length > 2 ? 0.17 : 0.21))}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(label, x + s * 0.5, y + s * 0.6); c.textBaseline = 'alphabetic';
    if (open) {
      dot(c, x, y, s, 3, 1.5, 10, 2.5, '#2a3a3a'); dot(c, x, y, s, 4, 2, 8, 1, '#5a7a7a');      // 中の液が見える
      poly(c, x, y, s, [[9, 1.5], [15, -0.5], [15.5, 1], [10, 3]], '#a8763f', '#6b4423');        // ずらしたふた
    } else {
      dot(c, x, y, s, 2.5, 1, 11, 3, '#a8763f'); dot(c, x, y, s, 2.5, 3.5, 11, 0.8, '#6b4423'); dot(c, x, y, s, 7, 1.5, 2, 1, '#c9a227');
    }
  }
  function crateBase(c, x, y, s) {
    dot(c, x, y, s, 1, 3, 14, 12, '#9a6a3a'); dot(c, x, y, s, 1, 3, 14, 1, '#b98a52'); dot(c, x, y, s, 1, 14, 14, 1, '#6b4423');
    dot(c, x, y, s, 1, 3, 1, 12, '#6b4423'); dot(c, x, y, s, 14, 3, 1, 12, '#6b4423');
  }
  function pea(c, x, y, s, right) {
    c.save(); c.translate(x + s * 0.12, y + s * 0.22);
    person(c, 0, 0, s * 0.76, right ? { cloth: '#ff9ec4', hair: '#5a3a1e', long: true, dress: true } : { cloth: '#79c0ff', hair: '#5a3a1e' });
    c.restore();
    circle(c, x, y, s, right ? 13.5 : 2.5, 9.5, 1.5, '#79c0ff', '#2f5f8f');   // NH₂ の手（姉は右、弟は左）
  }
  function pump(c, x, y, s, col, letter) {
    dot(c, x, y, s, 3, 3, 10, 12, '#5d6b6e'); dot(c, x, y, s, 3, 3, 10, 2, '#8a9692');
    c.save(); c.shadowColor = col; c.shadowBlur = s / 5; dot(c, x, y, s, 5, 6, 6, 5, col); c.restore();
    dot(c, x, y, s, 7, 0, 2, 3, '#8a9692'); dot(c, x, y, s, 6, 0, 4, 1, '#c9d3e6');
    c.fillStyle = '#10181a'; c.font = `bold ${Math.round(s * (letter.length > 3 ? 0.2 : 0.24))}px sans-serif`; c.textAlign = 'center'; c.fillText(letter, x + s * 0.5, y + s * 0.64);
  }
  function ladderArt(c, x, y, s, foam, way) {
    if (way === 'down') {
      // 床にあいた穴。のぞくと青い水層が見え、はしごが奥へ細くなっていく
      dot(c, x, y, s, 1, 1, 14, 14, '#2a2410'); dot(c, x, y, s, 2, 2, 12, 12, '#0f2a44'); dot(c, x, y, s, 3, 9, 10, 5, '#2f6f9f');
      dot(c, x, y, s, 4, 2, 1.2, 12, '#c9a227'); dot(c, x, y, s, 10.8, 2, 1.2, 12, '#c9a227');
      for (let i = 0; i < 3; i++) dot(c, x, y, s, 4 + i * 0.8, 4 + i * 4, 8 - i * 1.6, 1, i ? '#a8862a' : '#e6c75a');
      poly(c, x, y, s, [[5, 0.5], [11, 0.5], [8, 4]], '#ffd75e', '#3a2a00');      // ▼
    } else if (way === 'up') {
      // 上の有機層へ伸びるはしご。上から黄色い光が差す
      dot(c, x, y, s, 2, 0, 12, 5, 'rgba(255, 226, 138, .35)');
      dot(c, x, y, s, 3, 3, 1.5, 13, '#c9a227'); dot(c, x, y, s, 11.5, 3, 1.5, 13, '#c9a227');
      for (let i = 0; i < 3; i++) dot(c, x, y, s, 3, 6 + i * 4, 10, 1.2, '#e6c75a');
      poly(c, x, y, s, [[8, 0.2], [11.5, 4], [4.5, 4]], '#ffd75e', '#3a2a00');    // ▲
    } else {
      dot(c, x, y, s, 3, 0, 1.5, 16, '#c9a227'); dot(c, x, y, s, 11.5, 0, 1.5, 16, '#c9a227');
      for (let i = 0; i < 4; i++) dot(c, x, y, s, 3, 2 + i * 4, 10, 1.2, '#e6c75a');
    }
    if (foam) for (let i = 0; i < 7; i++) circle(c, x, y, s, 2 + (i * 5) % 12, 3 + (i * 7) % 11, 2 + (i % 3) * 0.6, 'rgba(250, 250, 255, .9)', '#c9d3e6');
  }
  function lockDoor(c, x, y, s, col, right) {
    dot(c, x, y, s, 0, 0, 16, 16, '#3a4446'); dot(c, x, y, s, 1, 1, 14, 15, '#56625f');
    dot(c, x, y, s, 1, 1, 14, 1, col);
    c.save(); c.shadowColor = col; c.shadowBlur = s / 5;
    circle(c, x, y, s, 8, 6.5, 2.6, '#10181a', col);
    if (right === null) poly(c, x, y, s, [[8, 8], [10.5, 14], [5.5, 14]], '#10181a', col);           // カーボの形（4 本の手）
    else poly(c, x, y, s, right ? [[7, 8], [11.5, 13.5], [7, 14]] : [[9, 8], [4.5, 13.5], [9, 14]], '#10181a', col);   // 右向き・左向きの鍵穴
    c.restore();
  }
  function bullvalene(c, x, y, s, k) {
    // 3 本の腕（形が変わるたびに、二重結合の位置が回る）
    const base = [[8, 2], [2.5, 12.5], [13.5, 12.5]];
    circle(c, x, y, s, 8, 9, 3, '#c79bff', '#5a3a8a');
    base.forEach(([bx, by], i) => {
      c.strokeStyle = (i === k) ? '#ffe066' : '#8a6abf'; c.lineWidth = Math.max(1, s / 8);
      c.beginPath(); c.moveTo(x + 8 * s / 16, y + 9 * s / 16); c.lineTo(x + bx * s / 16, y + by * s / 16); c.stroke();
      circle(c, x, y, s, bx, by, 2, '#a07ae0', '#5a3a8a');
    });
    dot(c, x, y, s, 6.5, 8.5, 1, 0.6, '#111'); dot(c, x, y, s, 8.5, 8.5, 1, 0.6, '#111');   // 眠そうな目
  }
  function rotHandle(c, x, y, s) {
    dot(c, x, y, s, 0, 0, 16, 16, '#8a96b0'); dot(c, x, y, s, 0, 0, 16, 2, '#d4af37'); dot(c, x, y, s, 0, 14, 16, 2, '#d4af37');
    circle(c, x, y, s, 8, 8, 5.5, null, '#d4af37');
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; c.strokeStyle = '#d4af37'; c.lineWidth = Math.max(1, s / 12); c.beginPath(); c.moveTo(x + s / 2, y + s / 2); c.lineTo(x + s / 2 + Math.cos(a) * s * 0.34, y + s / 2 + Math.sin(a) * s * 0.34); c.stroke(); }
    circle(c, x, y, s, 8, 8, 1.6, '#f2cc60');
  }
  function ringWithMethyls(c, x, y, s, trans) {
    const pts = [...Array(6)].map((_, i) => [8 + 5 * Math.cos(Math.PI / 6 + i * Math.PI / 3), 9 + 5 * Math.sin(Math.PI / 6 + i * Math.PI / 3)]);
    poly(c, x, y, s, pts, '#e8f0ff', '#6b7896');
    circle(c, x, y, s, 3.5, 4, 1.6, '#ffb347');
    circle(c, x, y, s, trans ? 12.5 : 12.5, trans ? 14 : 4, 1.6, '#ffb347');
    if (!trans) dot(c, x, y, s, 7.75, 1, 0.5, 15, 'rgba(120,140,190,.6)');    // 鏡面
    dot(c, x, y, s, 6.5, 8.5, 1, 1, '#111'); dot(c, x, y, s, 8.5, 8.5, 1, 1, '#111');
  }

  function drawChar(ctx, id, x, y, s, o) { (CHAR[id] || CHAR.victim)(ctx, x, y, s, o); }

  return { drawTile, drawChar, SOLID, TILE_IDS: Object.keys(TILE), CHAR_IDS: Object.keys(CHAR) };
})();
