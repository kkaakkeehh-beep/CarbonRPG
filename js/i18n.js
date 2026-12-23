// =============================================================
// i18n.js — 表示する言語の切り替え（日本語 / English / 简体中文 / 한국어）
//
// ゲームの中身（セーブ・フラグ・分野の名前など）は、すべて日本語のまま持つ。
// 画面に出す直前に、ここで選んだ言語に置き換える。訳がないところは日本語のまま出す。
//
//   I18N.tr(s)           日本語の文字列 → いまの言語（辞書 text にあれば置き換える）
//   I18N.T(key, ...a)    tr(key) の {0} {1} … を a で埋める（画面の決まり文句）
//   I18N.say(w, t)       「名前「台詞」」の形（英語では Name: "line"、中国語では 名前：“台詞”）
//   I18N.scene(id)       台本 id の、その言語のセリフ（t のある行を順に並べた配列）
//   I18N.qv(q)           問題を、いまの言語で見せる形にしたもの（中身の判定には元の q を使う）
//
// 訳の本体は js/lang/en-*.js・zh-*.js・ko-*.js が I18N.add('en', { text, scenes, q }) の形で足す。
// =============================================================
const I18N = (() => {
  const KEY = 'carbonrpg-lang';
  const LANGS = { ja: '日本語', en: 'English', zh: '简体中文', ko: '한국어' };
  const packs = {};
  let lang = 'ja';
  // 選んだことがなければ、ブラウザの言語に合わせる（日本語・中国語・韓国語でなければ英語）
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* 何もしない */ }
  // en/ zh/ ko/ のページ（<html data-lang="en"> など）は、その言語で始めて、選んだ言語として覚える
  const forced = typeof document !== 'undefined' ? document.documentElement.getAttribute('data-lang') : null;
  if (LANGS[forced]) { lang = forced; try { localStorage.setItem(KEY, forced); } catch (e) { /* 何もしない */ } }
  else if (LANGS[saved]) lang = saved;
  // 検索エンジンには、ブラウザの言語に合わせず、そのページの言語（日本語のページは日本語）を見せる
  else if (typeof navigator !== 'undefined' && !/bot|crawl|spider|slurp|Google-InspectionTool|Lighthouse/i.test(navigator.userAgent || '')
    && navigator.language && !/^ja/i.test(navigator.language)) lang = /^zh/i.test(navigator.language) ? 'zh' : /^ko/i.test(navigator.language) ? 'ko' : 'en';

  const pack = () => (lang === 'ja' ? null : packs[lang]);
  function add(l, p) {
    const d = packs[l] || (packs[l] = { text: {}, scenes: {}, q: {} });
    for (const k of ['text', 'scenes', 'q']) if (p[k]) Object.assign(d[k], p[k]);
  }
  function tr(s) {
    const p = pack();
    if (!p || typeof s !== 'string') return s;
    const v = p.text[s];
    return v === undefined ? s : v;
  }
  const T = (key, ...a) => tr(key).replace(/\{(\d)\}/g, (m, i) => (a[i] === undefined ? m : a[i]));
  const say = (w, t) => (lang === 'ja' ? `${w}「${t}」` : lang === 'zh' ? `${w}：“${t}”` : `${w}: “${t}”`);
  const scene = id => { const p = pack(); return (p && p.scenes[id]) || null; };
  // 英語にない問題（日本語の名前の付け方を問うものなど）は、その言語では出さない
  const skipQ = id => { const p = pack(); return !!(p && p.q[id] && p.q[id].skip); };
  function qv(q) {
    const p = pack(), e = p && p.q[q.id];
    if (!p) return q;
    const v = { ...q, topic: tr(q.topic) };
    if (!e) return v;
    for (const k of ['q', 'choices', 'explain', 'cl', 'replies']) if (e[k]) v[k] = e[k];
    if (q.mols) v.mols = q.mols.map(([n, smi], i) => [(e.mols && e.mols[i]) || tr(n), smi]);
    return v;
  }
  function setLang(l) {
    if (!LANGS[l]) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* 何もしない */ }
    showLang();
  }
  // ページの言語と、タブの題名
  // tools/lang_pages.py の題名と同じ（検索結果に出る題名）
  const TITLE = { ja: 'CarbonRPG — 炭素の勇者｜有機化学のクイズ RPG', en: 'CarbonRPG — Hero of Carbon | Organic Chemistry Quiz RPG', zh: 'CarbonRPG — 碳之勇者｜有机化学答题 RPG', ko: 'CarbonRPG — 탄소의 용사 | 유기화학 퀴즈 RPG' };
  const HTML_LANG = { zh: 'zh-Hans' };
  // 下の紹介文（.about）は、ページごとにその言語で書いてある。ほかの言語を選んだら隠す
  const PAGE = LANGS[forced] ? forced : 'ja';
  function showLang() { if (typeof document === 'undefined') return; const ab = document.querySelector('.about'); if (ab) ab.hidden = lang !== PAGE; document.documentElement.lang = HTML_LANG[lang] || lang; if (document.getElementById('app')) document.title = TITLE[lang] || TITLE.ja; }
  showLang();
  // 漢字・かな・ハングルの言語（1 文字に詰まっているので、会話の文字送りを遅くする）
  return { LANGS, add, tr, T, say, scene, skipQ, qv, setLang, packs, get lang() { return lang; }, get cjk() { return lang === 'ja' || lang === 'zh' || lang === 'ko'; } };
})();
