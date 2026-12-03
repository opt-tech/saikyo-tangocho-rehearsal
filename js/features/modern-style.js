// モダンな見た目：アプリ全体を、やわらかい影・丸み・すりガラス風のナビで今風にする。
// 画面（ナビのボタン）は増やさない。読み込まれるだけで全体の見た目が変わる。
// css/base.css は書き換えず、ここで「後から上書き」している。
// あとから読み込まれた <style> の方が勝つので、base.css と同じ強さのセレクタで十分。
// .btn.is-correct のような、ほかの機能が使っている強いセレクタには勝たないようにして、
// クイズの正解・不正解の色はそのまま残している。
(function () {
  // 色や丸みは CSS 変数で変える（CLAUDE.md のルール）。
  // --color-primary は「色」の機能が選んだ色を使うので、ここでは触らない。
  var root = document.documentElement.style;
  root.setProperty("--color-bg", "#f3f4f8");
  root.setProperty("--color-text", "#14161f");
  root.setProperty("--color-muted", "#6b7085");
  root.setProperty("--color-line", "#e4e6ee");
  root.setProperty("--radius", "20px");

  // color-mix に対応していない古いブラウザでは、その行だけ無視されて元の見た目に戻る。
  // そのため、先に対応していない場合の書き方を置き、次の行で上書きしている。
  var css = [
    // 背景：真っ平らにせず、上の方だけ主役の色をうっすら混ぜて奥行きを出す。
    "body { background: var(--color-bg); background-attachment: fixed; letter-spacing: 0.01em; -webkit-font-smoothing: antialiased; }",
    "body { background-image: radial-gradient(120% 60% at 50% -10%, color-mix(in srgb, var(--color-primary) 14%, transparent), transparent 70%); }",

    // 見出しの帯：色のベタ塗りをやめ、主役の色のグラデーションにする。
    ".app-header { background: var(--color-primary); padding-bottom: 14px; box-shadow: 0 6px 24px rgba(20, 22, 31, 0.12); }",
    ".app-header { background: linear-gradient(135deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 60%, #7a3cff)); }",
    ".app-header h1 { font-size: 20px; font-weight: 800; letter-spacing: 0.04em; }",

    "h2 { font-size: 20px; font-weight: 800; letter-spacing: 0.02em; }",

    // カード：線で囲むより、影で浮かせた方が今風に見える。
    ".card, .list > li { border-color: transparent; box-shadow: 0 1px 2px rgba(20, 22, 31, 0.04), 0 8px 24px rgba(20, 22, 31, 0.06); }",
    ".card { padding: 20px; }",
    ".list > li { transition: transform 0.15s, box-shadow 0.15s; }",
    ".list > li:active { transform: scale(0.98); }",

    // ボタン：角を丸くし、押したときに少し縮ませて「押した感じ」を出す。
    ".btn { min-height: 52px; border-radius: 16px; font-weight: 700; letter-spacing: 0.02em; transition: transform 0.12s, box-shadow 0.15s, background-color 0.15s; box-shadow: 0 1px 2px rgba(20, 22, 31, 0.06); }",
    ".btn:active { transform: scale(0.97); }",
    ".btn:focus-visible, .list-button:focus-visible, .app-nav button:focus-visible { outline: 3px solid color-mix(in srgb, var(--color-primary) 45%, transparent); outline-offset: 2px; }",
    ".btn-primary { background: linear-gradient(135deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 60%, #7a3cff)); border-color: transparent; }",
    ".btn-primary { box-shadow: 0 8px 20px color-mix(in srgb, var(--color-primary) 35%, transparent); }",

    // 下のナビ：すりガラス風にして、今いる画面のアイコンの後ろに丸い印を出す。
    ".app-nav { background: rgba(255, 255, 255, 0.82); -webkit-backdrop-filter: blur(16px) saturate(180%); backdrop-filter: blur(16px) saturate(180%); border-top-color: rgba(20, 22, 31, 0.06); }",
    ".app-nav button { transition: color 0.15s; }",
    ".app-nav button .nav-icon { width: 44px; margin: 0 auto 2px; border-radius: 999px; transition: background-color 0.2s, transform 0.2s; }",
    ".app-nav button[aria-current='page'] .nav-icon { background: rgba(53, 84, 209, 0.12); transform: translateY(-1px); }",
    ".app-nav button[aria-current='page'] .nav-icon { background: color-mix(in srgb, var(--color-primary) 14%, transparent); }",

    // 入力欄：選んでいる欄が分かるよう、主役の色でふちを光らせる。
    ".field input, .field select, .field textarea { border-radius: 14px; background: #f8f9fc; transition: border-color 0.15s, box-shadow 0.15s; }",
    ".field input:focus, .field select:focus, .field textarea:focus { outline: none; background: var(--color-surface); border-color: var(--color-primary); box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-primary) 18%, transparent); }",

    // 進み具合のバー：太めにして、グラデーションにする。
    ".progress { height: 10px; border-radius: 999px; }",
    ".progress > div { border-radius: 999px; background: linear-gradient(90deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 55%, #7a3cff)); }",

    // 画面が切り替わったとき、中身がふわっと出てくるようにする。
    "@keyframes modern-style-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }",
    ".app-main > * { animation: modern-style-in 0.25s ease-out both; }",

    // 動きが苦手な人の設定（OS の「視差効果を減らす」）が入っていたら、動きを止める。
    "@media (prefers-reduced-motion: reduce) { .app-main > *, .btn, .list > li, .app-nav button .nav-icon { animation: none; transition: none; } }"
  ].join("\n");

  VocabApp.registerFeature({
    id: "modern-style",
    title: "見た目",
    icon: "✨",
    nav: false, // 見た目を変えるだけなので、ナビのボタンは増やさない。
    css: css,
    render: function (container) {
      container.appendChild(VocabApp.el("p", { class: "notice", text: "アプリ全体の見た目をモダンにしています。" }));
    }
  });
})();
