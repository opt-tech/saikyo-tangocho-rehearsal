// ナビのアイコン：絵文字のアイコンを、線で描いたシンプルなアイコンに差し替える。
// 色は「主役の色（--color-primary）」を1か所だけうすく塗る。色を増やさないことで、ミニマルなまま地味になりすぎないようにした。
// 主役の色を使うので、「色」の画面で色を変えるとアイコンの色もいっしょに変わる。
//
// 土台（app.js）はアイコンを文字（textContent）として出す作りなので、絵が描けない。
// 土台や各機能のファイルは書き換えない決まりなので、ナビが作り直されるたびにこのファイルが後から絵に差し替えている。
(function () {
  var SVG_NS = "http://www.w3.org/2000/svg";

  // 各機能の絵文字 → アイコンの形。
  // 機能の id はナビのボタンから分からないため、各機能が登録している絵文字を目印にしている。
  // 1つのアイコンは「線（line）」と「うすい色の面（fill）」の組み合わせ。面は1か所だけにする。
  var ICONS = {
    "🏠": [ // ホーム
      { fill: "path", d: "M9.5 21v-5.5h5V21z" },
      { line: "path", d: "M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z" }
    ],
    "📚": [ // 単語帳
      { fill: "path", d: "M10 3.5h4.5v7l-2.25-1.6L10 10.5z" },
      { line: "path", d: "M5 5a1.5 1.5 0 0 1 1.5-1.5H19v14.5H6.5A1.5 1.5 0 0 0 5 19.5z" },
      { line: "path", d: "M5 19.5A1.5 1.5 0 0 0 6.5 21H19" }
    ],
    "🃏": [ // カード
      { fill: "rect", x: 8.5, y: 3, width: 11.5, height: 14.5, rx: 2 },
      { line: "rect", x: 4, y: 6.5, width: 11.5, height: 14.5, rx: 2 }
    ],
    "❓": [ // クイズ
      { fill: "circle", cx: 12, cy: 12, r: 9 },
      { line: "circle", cx: 12, cy: 12, r: 9 },
      { line: "path", d: "M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.5" },
      { line: "path", d: "M12 16.9v.2" }
    ],
    "➕": [ // 追加
      { fill: "rect", x: 3.5, y: 3.5, width: 17, height: 17, rx: 5 },
      { line: "rect", x: 3.5, y: 3.5, width: 17, height: 17, rx: 5 },
      { line: "path", d: "M12 8v8M8 12h8" }
    ],
    "🎨": [ // 色
      { fill: "circle", cx: 15.5, cy: 9, r: 2 },
      { line: "path", d: "M12 3.5a8.5 8.5 0 1 0 0 17c1 0 1.5-.7 1.5-1.5 0-.9-.7-1.3-.7-2.1 0-.9.7-1.6 1.6-1.6H16a4.5 4.5 0 0 0 4.5-4.5c0-4-3.8-7.3-8.5-7.3z" },
      { line: "path", d: "M7.5 12v.1M9.5 8v.1" }
    ],
    "📤": [ // 共有
      { fill: "path", d: "M4 14.5h16V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" },
      { line: "path", d: "M4 14.5V19a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4.5" },
      { line: "path", d: "M12 15V4M8 8l4-4 4 4" }
    ]
  };

  function makeIcon(shapes) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    shapes.forEach(function (shape) {
      var kind = shape.fill ? "fill" : "line";
      var node = document.createElementNS(SVG_NS, shape[kind]);
      node.setAttribute("class", "nav-icons-" + kind);
      Object.keys(shape).forEach(function (name) {
        if (name !== kind) node.setAttribute(name, shape[name]);
      });
      svg.appendChild(node);
    });
    return svg;
  }

  function decorate(nav) {
    var spans = nav.querySelectorAll(".nav-icon");
    for (var i = 0; i < spans.length; i++) {
      var span = spans[i];
      if (span.getAttribute("data-nav-icons")) continue;
      var shapes = ICONS[span.textContent.trim()];
      if (shapes) {
        span.textContent = "";
        span.appendChild(makeIcon(shapes));
        span.setAttribute("data-nav-icons", "svg");
      } else {
        // あとから足された機能の絵文字は、知らない形なのでそのまま残す。
        // ただし色が浮かないよう、CSS で白黒にして周りのアイコンになじませる。
        span.setAttribute("data-nav-icons", "emoji");
      }
    }
  }

  function start() {
    var nav = document.getElementById("app-nav");
    if (!nav) return;
    decorate(nav);
    // 土台は画面を移るたびにナビを丸ごと作り直すので、そのたびに差し替える。
    // 見張るのはナビの直下（ボタンの出し入れ）だけにして、自分の差し替えで何度も呼ばれないようにしている。
    new MutationObserver(function () { decorate(nav); }).observe(nav, { childList: true });
  }

  // このファイルはページの本文より先に読み込まれることがあるので、ナビができるのを待つ。
  if (document.getElementById("app-nav")) {
    start();
  } else {
    document.addEventListener("DOMContentLoaded", start);
  }

  VocabApp.registerFeature({
    id: "nav-icons",
    title: "アイコン",
    icon: "•",
    nav: false, // 見た目を変えるだけなので、ナビのボタンは増やさない。
    css: [
      ".app-nav button .nav-icon[data-nav-icons] { display: flex; align-items: center; justify-content: center; height: 30px; margin-left: auto; margin-right: auto; }",
      ".nav-icon svg { display: block; width: 24px; height: 24px; overflow: visible; }",
      // 線は文字と同じ色（ふだんは灰色、今いる画面は主役の色）。
      ".nav-icons-line { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }",
      // 面は主役の色をうすく。今いる画面だけ少し濃くして、どこにいるか分かりやすくする。
      ".nav-icons-fill { fill: var(--color-primary); opacity: 0.22; transition: opacity 0.2s; }",
      ".app-nav button[aria-current='page'] .nav-icons-fill { opacity: 0.45; }",
      ".nav-icon[data-nav-icons='emoji'] { filter: grayscale(1); opacity: 0.75; font-size: 20px; }",
      ".app-nav button[aria-current='page'] .nav-icon[data-nav-icons='emoji'] { filter: none; opacity: 1; }"
    ].join("\n"),
    render: function (container) {
      container.appendChild(VocabApp.el("p", { class: "notice", text: "下のナビのアイコンを、シンプルな線のアイコンにしています。" }));
    }
  });
})();
