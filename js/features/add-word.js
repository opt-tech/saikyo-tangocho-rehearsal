// 単語の追加：自分の単語を、好きな単語帳に足す。
VocabApp.registerFeature({
  id: "add-word",
  title: "追加",
  icon: "➕",
  order: 50,
  css: [
    ".add-message { min-height: 1.6em; font-weight: 600; }",
    ".add-message.is-good { color: var(--color-good); }",
    ".add-message.is-bad { color: var(--color-bad); }"
  ].join("\n"),
  render: function (container, params) {
    var el = VocabApp.el;
    var decks = VocabApp.decks.list();

    function field(label, input) {
      return el("label", { class: "field" }, [el("span", { text: label }), input]);
    }

    var deckSelect = el("select", { name: "deck" }, decks.map(function (deck) {
      // 何も選んでいなければ「じぶんの単語帳」に足すのがいちばん自然。
      var selected = params.deck ? deck.id === params.deck : deck.id === "my";
      return el("option", { value: deck.id, selected: selected, text: deck.title });
    }));
    var term = el("input", { name: "term", type: "text", autocomplete: "off", autocapitalize: "none", placeholder: "例: curious" });
    var meaning = el("input", { name: "meaning", type: "text", autocomplete: "off", placeholder: "例: 好奇心が強い" });
    var example = el("input", { name: "example", type: "text", autocomplete: "off", placeholder: "例: I'm curious about AI." });
    var exampleJa = el("input", { name: "exampleJa", type: "text", autocomplete: "off", placeholder: "例: AI に興味があります。" });
    var message = el("p", { class: "add-message", role: "status" });

    var form = el("form", {
      class: "card",
      onsubmit: function (event) {
        event.preventDefault();
        if (!term.value.trim() || !meaning.value.trim()) {
          message.className = "add-message is-bad";
          message.textContent = "単語と意味を入れてください。";
          return;
        }
        var added = VocabApp.decks.addWord(deckSelect.value, {
          term: term.value,
          meaning: meaning.value,
          example: example.value,
          exampleJa: exampleJa.value
        });
        if (!added) {
          message.className = "add-message is-bad";
          message.textContent = "保存できませんでした。端末の空き容量を確認してください。";
          return;
        }
        message.className = "add-message is-good";
        message.textContent = "「" + added.term + "」を追加しました。";
        // 続けて入力しやすいよう、単語帳の選択だけ残して入力欄を空にする。
        term.value = ""; meaning.value = ""; example.value = ""; exampleJa.value = "";
        term.focus();
      }
    }, [
      field("どの単語帳に足す？", deckSelect),
      field("単語", term),
      field("意味", meaning),
      field("例文（なくてもOK）", example),
      field("例文の訳（なくてもOK）", exampleJa),
      el("button", { type: "submit", class: "btn btn-primary btn-block", text: "追加する" }),
      message
    ]);

    container.appendChild(form);
  }
});
