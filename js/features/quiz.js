// 4択クイズ：10問出して、最後にスコアを出す。
VocabApp.registerFeature({
  id: "quiz",
  title: "クイズ",
  icon: "❓",
  order: 40,
  css: [
    ".quiz-term { font-size: 32px; font-weight: 700; text-align: center; overflow-wrap: anywhere; }",
    ".quiz-choice { justify-content: flex-start; text-align: left; }",
    ".quiz-choice.is-correct { background: var(--color-good-bg); border-color: var(--color-good); color: var(--color-good); }",
    ".quiz-choice.is-wrong { background: var(--color-bad-bg); border-color: var(--color-bad); color: var(--color-bad); }",
    ".quiz-score { font-size: 44px; font-weight: 700; text-align: center; color: var(--color-primary); }"
  ].join("\n"),
  render: function (container, params) {
    var el = VocabApp.el;
    var QUESTIONS = 10;
    var deck = params.deck ? VocabApp.decks.get(params.deck) : null;

    if (!deck || deck.words.length === 0) {
      VocabApp.deckPicker(container, "quiz");
      return;
    }
    // 選択肢を4つ作るには、意味の違う単語が4つ以上必要。
    if (deck.words.length < 4) {
      container.appendChild(el("p", { class: "notice", text: "クイズには単語が4つ以上必要です。単語を足してからもう一度どうぞ。" }));
      return;
    }

    function shuffle(list) {
      var copy = list.slice();
      for (var i = copy.length - 1; i > 0; i -= 1) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
      }
      return copy;
    }

    var questions = shuffle(deck.words).slice(0, QUESTIONS);
    var position = 0;
    var score = 0;

    function show() {
      container.textContent = "";

      if (position >= questions.length) {
        showResult();
        return;
      }

      var word = questions[position];
      // はずれの選択肢は、同じ単語帳のほかの単語から選ぶ。同じ意味が2つ並ばないようにする。
      var others = shuffle(deck.words.filter(function (w) { return w.id !== word.id && w.meaning !== word.meaning; })).slice(0, 3);
      var choices = shuffle([word].concat(others));
      var answered = false;

      container.appendChild(el("p", { class: "muted", text: "第 " + (position + 1) + " 問 / " + questions.length + " 問" }));
      container.appendChild(el("div", { class: "progress" }, [
        el("div", { style: "width:" + Math.round((position / questions.length) * 100) + "%" })
      ]));
      container.appendChild(el("section", { class: "card" }, [
        el("div", { class: "quiz-term", text: word.term })
      ]));

      var buttons = [];
      var next = el("button", {
        type: "button",
        class: "btn btn-primary btn-block",
        text: position + 1 === questions.length ? "結果を見る" : "次の問題へ",
        hidden: true,
        onclick: function () { position += 1; show(); }
      });

      choices.forEach(function (choice) {
        var button = el("button", {
          type: "button",
          class: "btn btn-block quiz-choice",
          text: choice.meaning,
          onclick: function () {
            if (answered) return; // 2回押しても記録が二重にならないようにする。
            answered = true;
            var correct = choice.id === word.id;
            if (correct) score += 1;
            VocabApp.records.add({ wordId: word.id, deckId: deck.id, correct: correct });
            buttons.forEach(function (b) {
              if (b.choice.id === word.id) b.node.classList.add("is-correct");
              else if (b.choice.id === choice.id) b.node.classList.add("is-wrong");
            });
            next.hidden = false;
          }
        });
        buttons.push({ node: button, choice: choice });
        container.appendChild(button);
      });

      container.appendChild(next);
    }

    function showResult() {
      container.appendChild(el("section", { class: "card" }, [
        el("p", { class: "muted", text: "スコア" }),
        el("div", { class: "quiz-score", text: score + " / " + questions.length })
      ]));
      container.appendChild(el("button", {
        type: "button",
        class: "btn btn-primary btn-block",
        text: "もう一度",
        onclick: function () { questions = shuffle(deck.words).slice(0, QUESTIONS); position = 0; score = 0; show(); }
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
