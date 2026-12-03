// 色を選べる：アプリの色を自分の好きな色に変える。
// 共通の見た目（css/base.css）は書き換えず、色の変数だけを上書きする。
(function () {
  var THEMES = [
    { id: "blue", name: "ブルー", color: "#3554d1" },
    { id: "green", name: "グリーン", color: "#1f7a4d" },
    { id: "pink", name: "ピンク", color: "#c2417a" },
    { id: "orange", name: "オレンジ", color: "#b8540f" },
    { id: "black", name: "ブラック", color: "#2b2f3a" }
  ];

  function apply(id) {
    var theme = THEMES.filter(function (t) { return t.id === id; })[0] || THEMES[0];
    document.documentElement.style.setProperty("--color-primary", theme.color);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme.color);
    return theme;
  }

  // アプリを開いた瞬間に前回の色に戻すため、画面を出す前に一度あてておく。
  apply(VocabApp.storage.get("theme:id", "blue"));

  VocabApp.registerFeature({
    id: "theme",
    title: "色",
    icon: "🎨",
    order: 60,
    css: [
      ".theme-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 12px; }",
      ".theme-swatch { flex-direction: column; min-height: 96px; }",
      ".theme-swatch i { width: 40px; height: 40px; border-radius: 50%; display: block; }",
      ".theme-swatch[aria-pressed='true'] { border-width: 3px; border-color: var(--color-primary); }"
    ].join("\n"),
    render: function (container) {
      var el = VocabApp.el;
      var current = VocabApp.storage.get("theme:id", "blue");
      container.appendChild(el("p", { class: "muted", text: "好きな色をえらんでください。" }));
      var list = el("div", { class: "theme-list" });
      THEMES.forEach(function (theme) {
        list.appendChild(el("button", {
          type: "button",
          class: "btn theme-swatch",
          "aria-pressed": theme.id === current ? "true" : "false",
          onclick: function () {
            VocabApp.storage.set("theme:id", theme.id);
            apply(theme.id);
            VocabApp.navigate("theme");
          }
        }, [
          el("i", { style: "background:" + theme.color }),
          el("span", { text: theme.name })
        ]));
      });
      container.appendChild(list);
    }
  });
})();
