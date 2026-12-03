// カード：タップでめくって、「覚えた／まだ」を記録する。
VocabApp.registerFeature({
  id: "flashcards",
  title: "カード",
  icon: "🃏",
  order: 30,
  css: [
    ".flash-card { min-height: 240px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; cursor: pointer; user-select: none; }",
    ".flash-term { font-size: 34px; font-weight: 700; line-height: 1.3; overflow-wrap: anywhere; }",
    ".flash-meaning { font-size: 24px; font-weight: 700; color: var(--color-primary); margin-top: 12px; }",
    ".flash-example { margin-top: 12px; }",
    ".flash-count { text-align: right; }"
  ].join("\n"),
  render: function (container, params) {
    var el = VocabApp.el;
    var deck = params.deck ? VocabApp.decks.get(params.deck) : null;

    if (!deck || deck.words.length === 0) {
      VocabApp.deckPicker(container, "flashcards");
      return;
    }

    var cards = deck.words.slice();
    var position = 0;
    var remembered = 0;
    var flipped = false;

    function show() {
      container.textContent = "";

      if (position >= cards.length) {
        showResult();
        return;
      }

      var word = cards[position];
      container.appendChild(el("p", { class: "muted flash-count", text: (position + 1) + " / " + cards.length }));
      container.appendChild(el("div", { class: "progress" }, [
        el("div", { style: "width:" + Math.round((position / cards.length) * 100) + "%" })
      ]));

      var face = [el("div", { class: "flash-term", text: word.term })];
      if (flipped) {
        face.push(el("div", { class: "flash-meaning", text: word.meaning }));
        if (word.example) face.push(el("div", { class: "flash-example", text: word.example }));
        if (word.exampleJa) face.push(el("div", { class: "muted", text: word.exampleJa }));
      } else {
        face.push(el("div", { class: "muted", text: "タップして答えを見る" }));
      }

      container.appendChild(el("div", {
        class: "card flash-card",
        role: "button",
        tabindex: "0",
        onclick: flip,
        onkeydown: function (event) {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); flip(); }
        }
      }, face));

      // 答えを見る前に「覚えた」を押せると記録の意味がなくなるので、めくってからボタンを出す。
      if (flipped) {
        container.appendChild(el("div", { class: "btn-row" }, [
          el("button", { type: "button", class: "btn btn-bad", text: "まだ", onclick: function () { answer(false); } }),
          el("button", { type: "button", class: "btn btn-good", text: "覚えた", onclick: function () { answer(true); } })
        ]));
      }
    }

    function flip() {
      flipped = !flipped;
      show();
    }

    function answer(correct) {
      var word = cards[position];
      VocabApp.records.add({ wordId: word.id, deckId: deck.id, correct: correct });
      if (correct) remembered += 1;
      position += 1;
      flipped = false;
      show();
    }

    function showResult() {
      container.appendChild(el("section", { class: "card" }, [
        el("h2", { text: "おつかれさまでした" }),
        el("p", { text: cards.length + " 枚のうち " + remembered + " 枚を覚えました。" })
      ]));
      container.appendChild(el("button", {
        type: "button",
        class: "btn btn-primary btn-block",
        text: "もう一度",
        onclick: function () { position = 0; remembered = 0; flipped = false; show(); }
      }));
      container.appendChild(el("button", {
        type: "button",
        class: "btn btn-block",
        text: "ホームに戻る",
        onclick: function () { VocabApp.navigate("home"); }
      }));
    }

    show();
  }
});
