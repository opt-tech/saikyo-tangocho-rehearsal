// 単語帳：一覧と、1冊の中身（単語のリスト）を見る。
VocabApp.registerFeature({
  id: "decks",
  title: "単語帳",
  icon: "📚",
  order: 20,
  css: [
    ".deck-word { padding: 12px 16px; }",
    ".deck-word strong { font-size: 17px; }",
    ".deck-word .muted { display: block; }"
  ].join("\n"),
  render: function (container, params) {
    var el = VocabApp.el;
    var deck = params.deck ? VocabApp.decks.get(params.deck) : null;

    // 単語帳を選んでいないときは一覧を出す。
    if (!deck) {
      var list = el("ul", { class: "list" });
      VocabApp.decks.list().forEach(function (d) {
        list.appendChild(el("li", {}, [
          el("button", {
            type: "button",
            class: "list-button",
            onclick: function () { VocabApp.navigate("decks", { deck: d.id }); }
          }, [
            el("span", { text: d.title }),
            el("span", { class: "muted", text: d.words.length + " 語 ›" })
          ])
        ]));
      });
      container.appendChild(list);
      return;
    }

    container.appendChild(el("h2", { text: deck.title }));
    container.appendChild(el("div", { class: "btn-row" }, [
      el("button", {
        type: "button",
        class: "btn btn-primary",
        text: "カード",
        disabled: deck.words.length === 0,
        onclick: function () { VocabApp.navigate("flashcards", { deck: deck.id }); }
      }),
      el("button", {
        type: "button",
        class: "btn",
        text: "クイズ",
        disabled: deck.words.length === 0,
        onclick: function () { VocabApp.navigate("quiz", { deck: deck.id }); }
      }),
      el("button", {
        type: "button",
        class: "btn",
        text: "＋追加",
        onclick: function () { VocabApp.navigate("add-word", { deck: deck.id }); }
      })
    ]));

    if (deck.words.length === 0) {
      container.appendChild(el("p", { class: "notice", text: "まだ単語がありません。「＋追加」から足してください。" }));
      return;
    }

    var words = el("ul", { class: "list" });
    deck.words.forEach(function (word) {
      words.appendChild(el("li", { class: "deck-word" }, [
        el("strong", { text: word.term }),
        el("span", { class: "muted", text: word.meaning })
      ]));
    });
    container.appendChild(words);
  }
});
