// ホーム：今日どれだけやったかと、これまでの正答率を出す。
VocabApp.registerFeature({
  id: "home",
  title: "ホーム",
  icon: "🏠",
  order: 10,
  css: [
    ".home-stats { display: flex; gap: 12px; }",
    ".home-stat { flex: 1; text-align: center; }",
    ".home-stat strong { display: block; font-size: 32px; line-height: 1.3; color: var(--color-primary); }"
  ].join("\n"),
  render: function (container) {
    var el = VocabApp.el;
    var records = VocabApp.records.all();

    // 「今日」は、その端末の時計で今日の 0 時から数える。
    var midnight = new Date();
    midnight.setHours(0, 0, 0, 0);
    var today = records.filter(function (r) { return r.at >= midnight.getTime(); }).length;
    var correct = records.filter(function (r) { return r.correct; }).length;
    var rate = records.length ? Math.round((correct / records.length) * 100) + "%" : "—";

    container.appendChild(el("section", { class: "card home-stats" }, [
      el("div", { class: "home-stat" }, [
        el("span", { class: "muted", text: "今日の学習" }),
        el("strong", { text: today + " 問" })
      ]),
      el("div", { class: "home-stat" }, [
        el("span", { class: "muted", text: "これまでの正答率" }),
        el("strong", { text: rate })
      ])
    ]));

    container.appendChild(el("button", {
      type: "button",
      class: "btn btn-primary btn-block",
      text: "カードで覚える",
      onclick: function () { VocabApp.navigate("flashcards"); }
    }));
    container.appendChild(el("button", {
      type: "button",
      class: "btn btn-block",
      text: "4択クイズに挑戦",
      onclick: function () { VocabApp.navigate("quiz"); }
    }));

    // ほかの機能が registerHomeCard で足したカードは、ここに並ぶ。
    VocabApp.renderHomeCards(container);
  }
});
