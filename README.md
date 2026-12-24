# CarbonRPG — 炭素の勇者 / Hero of Carbon

> **English:** An organic chemistry RPG for people who know their chemistry. Carbo, an sp³ carbon with four hands, bonds with friends to become a stereocenter and takes on the Meso Order with chemistry questions: answer right to damage the enemy, answer wrong and you take the hit. All 10 chapters, 883 questions and the full story are available in English, Simplified Chinese and Korean. Play it here or on [itch.io](https://takato-yoda.itch.io/carbonrpg). Switch languages with the buttons at the top right of the title screen (if your browser isn't set to Japanese, the game starts in Chinese or Korean for those browsers and in English otherwise).
>
> **简体中文：** 面向懂化学的人的有机化学 RPG。全 10 章、883 道题和全部剧情都有简体中文版。可以在标题画面右上角切换语言。
>
> **한국어:** 화학을 아는 사람을 위한 유기화학 RPG. 전 10장, 883문제와 모든 스토리를 한국어로 즐길 수 있습니다. 타이틀 화면 오른쪽 위에서 언어를 바꿀 수 있습니다.

有機化学 RPG です。主人公は 4 本の手を持つ sp³ 炭素「カーボ」。
仲間と結合して不斉炭素になり、世界から「利き手」を消そうとする闇の組織 **メソ教団** に、有機化学の問題で挑みます。

**第1章「求核の森」**、**第2章「カルボニル港」**、**第3章「芳香族の王国」**、**第4章「鏡の回廊」**、**第5章「廃液街」**、**第6章「錆びる村」**、**第7章「結ばない港」**、**第8章「群れの谷」**、**第9章「窒素の抜ける坑道」**、**第10章「燃える空」** の全 10 章を遊べます。章をクリアすると、クリア画面から次の章へ進めます。最後の章をクリアしたあとも、その後の世界を歩けます。

- 遊ぶ: https://kkaakkeehh-beep.github.io/CarbonRPG/（英語・中国語・韓国語で始めるリンク：[en/](https://kkaakkeehh-beep.github.io/CarbonRPG/en/)・[zh/](https://kkaakkeehh-beep.github.io/CarbonRPG/zh/)・[ko/](https://kkaakkeehh-beep.github.io/CarbonRPG/ko/)。共有するとプレビューもその言語で出る）
- itch.io: https://takato-yoda.itch.io/carbonrpg（同じゲームを itch.io の中で遊べる）
- 手元で遊ぶ: `index.html` をブラウザで開くだけ（ビルド不要）
- 言語：日本語 / English / 简体中文 / 한국어。タイトル画面の右上で切り替える（ブラウザの言語が日本語でなければ、中国語・韓国語のブラウザではその言語、それ以外では英語ではじまる）。物語・問題・画面のすべてに英語版・中国語版・韓国語版がある

## 遊び方

1. **難易度を選ぶ**：学部前半 / 学部後半 / 院試 / 博士（鬼）。バトルで出る問題が変わる
2. **仲間を 4 人選ぶ**（6 人から）。4 人の置換基の CIP 順位で、カーボが (R) か (S) かが決まる
   - (R)-カーボ：攻撃型。続けて正解するほどダメージが上がる
   - (S)-カーボ：防御型。最大 HP +10、間違えたときのダメージ −25%
   - 選ばなかった仲間は、あとで売店で紹介料（1,500 円）を払うと迎えられる。メニューの「仲間を付け替える」で、いつでも結合しなおせる（技のレベルは仲間ごとに残る）。カーボの R/S は物語で決まっているので変わらない（逆の向きになる並びなら、くさびと破線の仲間が自動で入れ替わる）
   - 売店だけで迎えられる高額な仲間もいる：シリル（SiMe₃、3,000 円、間違えても 1 度だけ答え直せる「保護基」）、スズ（SnBu₃、5,000 円、正解するたびに HP が戻る「連鎖」）
3. **マップを歩く**：村の人と話し、宝箱を開け、森の奥へ。草むらではメソ団員が襲ってくる
   - 会話では、話している人の胸から上が、会話の窓の上に大きく出る（仲間は原子の顔）
   - 画面上の「目的」に次にやることが出て、行き先には黄色い矢印がつく（昼と夜が合わないときは、宿で休むよう案内する）
   - 第2章の港は、宿屋で休むと **昼と夜が切り替わる**。夜だけ開く倉庫街、地下のダンジョン、灯台の島がある
   - 第3章の王都は六角形。**配向性の門**（オルト・パラの紋章、メタの紋章）で、行ける地区が変わる。話が進むと、王国を守る 6 本の柱の光が 1 本ずつ消えていく。港と王国の浜は、グリニャの船で行き来できる
   - 第4章は、湖に映った神殿「鏡の回廊」。**回転の扉**（「4π・熱」などの刻印を読み、両端のハンドルを同旋か逆旋に回す）と、**鏡の広間**（ガラスの向こうの影が左右逆に動く。2 つのスイッチを同時に踏む）がある
   - 第5章は、研究所の地下の「廃液街」。**分液区**は有機層と水層の 2 枚のマップで、pH のポンプ（HCl・NaHCO₃・NaOH）を動かすと、カルボン酸・フェノール・アミンの住人が、立っている場所のまま層を移る。キラルな鍵穴の扉は、合う形の住人が前に立つと開く
4. **問題バトル**：正解すると敵にダメージ、間違えると自分がダメージを受ける。答えたあとは必ず解説が出る（問題の分野も、答えたあとに表示する）
   - 選択肢が構造式の問題もある（生成物の構造を選ぶ、立体を見分ける）
   - 問題文や選択肢に化合物の名前が出てくるときは、名前といっしょに構造式も表示する
   - 仲間の技：選択肢を 2 つ消す、ダメージ 1.5 倍、ミスを無効、時間延長など
   - どうぐ：コーヒー・エナジードリンク（HP 回復）、参考書（選択肢を 1 つ消す）
5. **成長**：倒すと経験値と研究費が手に入る。レベルが上がるたびに、強化する仲間の技を 1 つ選ぶ（各技 Lv5 まで）
6. **購買部**：村や港の宿、王都の商人から、研究費でどうぐを買い、仲間を迎えられる
7. **復習ノート**：間違えた問題が解説つきでたまる。分野ごとの正答率も見られる。「分子模型くん」と練習して正解すると、ノートから消える

BGM と効果音はコードで鳴らしています（音声ファイルなし）。画面の「♪ 音」ボタンで消せます。

### 操作

| | キーボード | スマホ |
|---|---|---|
| 移動 | 矢印キー / WASD | 画面下の十字ボタン |
| 話す・調べる・会話を送る | Z / Enter / Space | 「話す・調べる」ボタン、会話の窓をタップ |
| メニュー | X / Esc | 「メニュー」ボタン |
| 選択肢を選ぶ | 1〜4 | タップ |
| レベルアップで強化する技を選ぶ | 1〜4 | タップ |

進行は自動でセーブされます（ブラウザの localStorage）。研究所のベッドで休むと HP が全回復します。

## ファイル構成

```
index.html        画面の骨組み
style.css         ドット絵風 UI
js/game.js        画面の切り替え・マップ探索・会話・問題バトル・セーブ
js/maps.js        マップとイベント（文字で描いたタイル）
js/story.js       第1章〜第10章の台本
js/sprites.js     タイルとキャラクターの描画（画像ファイルなし）
js/data.js        仲間・敵・アイテム・レベル
js/sound.js       BGM と効果音（Web Audio）
js/questions.js   問題（883 問。第1章 83 問、第2〜4章 88 問ずつ、第5章 88 問＋物語の中の決まった問題 8 問、第6章 88 問、第7章 88 問、第8章 88 問、第9章 88 問、第10章 88 問。各章・各難易度 20 問以上。構造式で答える問題を含む）
js/mol.js         構造式の描画（SmilesDrawer）
js/i18n.js        言語の切り替え（中身は日本語のまま持ち、画面に出す直前に訳す）
js/lang/          訳（en-*：英語、zh-*：中国語、ko-*：韓国語。…-ui：画面・名前・敵・マップ、…-storyN：第N章の台本、…-qN：第N章の問題）
lib/              SmilesDrawer 2.1.7（MIT License）
tests.html        問題データ・マップ・台本のテスト
og.png            リンクを共有したときのプレビュー画像（タイトル画面から作った 1200×630）。og-en / og-zh / og-ko.png はその言語の版
en/ zh/ ko/       その言語で始まるゲームのページ（題名・説明・プレビュー・検索向けの情報がその言語）。ゲームの共有ボタンは、いまの言語のページを共有する
sitemap.xml       検索エンジン向けの、4 つの言語のページの一覧
favicon.ico       タブのアイコン（カーボのドット絵。16・32・48 px）。icon-192.png・apple-touch-icon.png はスマホのホーム画面用
tools/lang_pages.py  index.html から en/ zh/ ko/ と sitemap.xml を作る（index.html を直したら走らせなおす）
tools/itch_zip.py    itch.io にアップロードする ZIP（dist/CarbonRPG-itch.zip）を作る
```

## テスト

```bash
py -m http.server 8765
```

で起動して `http://localhost:8765/tests.html` を開くと、61 件のテストが走ります。英語・中国語・韓国語の訳がそろっていること（名前・セリフ・マップの文字・分野、台本の行の数、問題の選択肢の数、正解だけが長い選択肢がないこと）も、言語ごとに検査します。
問題データの形式と構造式、章・分野ごとの問題数、マップの形とイベントの参照先、キャラクターの絵、台本の参照先、BGM のデータ、「目的」の案内が最後まで途切れないこと、仲間の順位と技、話者の顔、鏡の広間の部屋と分液区の部屋がどれも解けること、言語ごとのページが index.html とずれていないことを検査します。

## クレジット

- 構造式の描画: [SmilesDrawer](https://github.com/reymond-group/smilesDrawer)（MIT License, © Reymond Research Group）
- フォント: [DotGothic16](https://fonts.google.com/specimen/DotGothic16)（SIL Open Font License）
- 中国語のフォント: [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font)（12px Proportional SC、SIL Open Font License 1.1、© TakWolf。Fontsource のパッケージを jsDelivr から読み込む）
- 韓国語のフォント: [Galmuri11](https://github.com/quiple/galmuri)（SIL Open Font License 1.1、© Minseo Lee。npm のパッケージを jsDelivr から読み込む）
