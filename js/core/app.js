// 最強の単語帳の土台。
// 機能（js/features/）と単語帳（js/data/）は、ここに「登録」するだけで動く。
// 土台を触らなくても機能を足せるようにしてあるのは、何人もが同時に別の機能を作ってもぶつからないようにするため。
(function () {
  "use strict";

  var PREFIX = "vocab:";
  var BUST = window.VOCAB_BUST || "";

  var features = [];
  var homeCards = [];
  var builtinDecks = [];
  var loading = 0;          // 読み込み中のファイルの数
  var manifestDone = false; // 読み込み一覧を最後まで読んだか
  var booted = false;

  // ---- 保存（localStorage） ----
  // 保存データが壊れていたり、容量がいっぱいでも、画面が真っ白にならないよう必ず try で囲む。
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  // ---- 画面の部品を作る ----
  // 文字は必ず textContent に入れる。利用者が入力した文字をそのまま HTML として解釈させないため。
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (name) {
      var value = attrs[name];
      if (name === "text") {
        node.textContent = value;
      } else if (name === "class") {
        node.className = value;
      } else if (name.indexOf("on") === 0 && typeof value === "function") {
        node.addEventListener(name.slice(2), value);
      } else if (value === true) {
        node.setAttribute(name, "");
      } else if (value !== false && value !== null && value !== undefined) {
        node.setAttribute(name, value);
      }
    });
    (children || []).forEach(function (child) {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  // ---- 単語帳 ----
  // 最初から入っている単語（js/data/）は書き換えず、利用者の変更（追加・修正・削除）だけを別に保存する。
  // こうしておくと、あとで最初の単語が更新されても、利用者が足した単語は消えない。
  function changesOf(deckId) {
    var saved = read("deck:" + deckId, null) || {};
    return {
      added: Array.isArray(saved.added) ? saved.added : [],
      removed: Array.isArray(saved.removed) ? saved.removed : [],
      edited: saved.edited && typeof saved.edited === "object" ? saved.edited : {}
    };
  }

  function cleanWord(word, id) {
    return {
      id: id,
      term: String(word.term || "").trim(),
      meaning: String(word.meaning || "").trim(),
      example: String(word.example || "").trim(),
      exampleJa: String(word.exampleJa || "").trim()
    };
  }

  var decks = {
    list: function () {
      return builtinDecks.map(function (deck) { return decks.get(deck.id); });
    },
    get: function (deckId) {
      var base = builtinDecks.filter(function (deck) { return deck.id === deckId; })[0];
      if (!base) return null;
      var changes = changesOf(deckId);
      var words = base.words
        .filter(function (word) { return changes.removed.indexOf(word.id) === -1; })
        .map(function (word) { return changes.edited[word.id] || word; })
        .concat(changes.added);
      return { id: base.id, title: base.title, words: words };
    },
    addWord: function (deckId, word) {
      var changes = changesOf(deckId);
      var id = "u-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
      var added = cleanWord(word, id);
      changes.added.push(added);
      return write("deck:" + deckId, changes) ? added : null;
    },
    updateWord: function (deckId, word) {
      var changes = changesOf(deckId);
      var updated = cleanWord(word, word.id);
      var index = changes.added.map(function (w) { return w.id; }).indexOf(word.id);
      if (index >= 0) changes.added[index] = updated;
      else changes.edited[word.id] = updated;
      return write("deck:" + deckId, changes);
    },
    removeWord: function (deckId, wordId) {
      var changes = changesOf(deckId);
      var before = changes.added.length;
      changes.added = changes.added.filter(function (w) { return w.id !== wordId; });
      if (changes.added.length === before && changes.removed.indexOf(wordId) === -1) changes.removed.push(wordId);
      return write("deck:" + deckId, changes);
    }
  };

  // ---- 学習記録 ----
  var MAX_RECORDS = 5000; // 保存場所には上限があるので、古い記録から捨てる。

  var records = {
    add: function (record) {
      var all = records.all();
      all.push({
        wordId: record.wordId,
        deckId: record.deckId,
        correct: !!record.correct,
        at: Date.now()
      });
      if (all.length > MAX_RECORDS) all = all.slice(all.length - MAX_RECORDS);
      return write("records", all);
    },
    all: function () {
      var all = read("records", []);
      return Array.isArray(all) ? all : [];
    }
  };

  // ---- 画面の切り替え ----
  // URL の # 以降（例: #/quiz?deck=business）で、どの画面を出すかを決める。
  // こうしておくと、ブラウザの「戻る」がそのまま使える。
  function currentRoute() {
    var hash = location.hash.replace(/^#\/?/, "");
    var parts = hash.split("?");
    var params = {};
    (parts[1] || "").split("&").forEach(function (pair) {
      if (!pair) return;
      var kv = pair.split("=");
      try {
        params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || "");
      } catch (e) { /* 壊れた URL は無視する */ }
    });
    return { id: parts[0] || "home", params: params };
  }

  function findFeature(id) {
    return features.filter(function (feature) { return feature.id === id; })[0] || null;
  }

  function navigate(featureId, params) {
    params = params || {};
    var query = Object.keys(params)
      .filter(function (key) { return params[key] !== undefined && params[key] !== null; })
      .map(function (key) { return encodeURIComponent(key) + "=" + encodeURIComponent(params[key]); })
      .join("&");
    var next = "#/" + featureId + (query ? "?" + query : "");
    if (location.hash === next) render();
    else location.hash = next;
  }

  function render() {
    var main = document.getElementById("app-main");
    var route = currentRoute();
    var feature = findFeature(route.id) || findFeature("home") || features[0] || null;

    main.textContent = "";
    window.scrollTo(0, 0);
    document.getElementById("app-title").textContent = feature ? feature.title : "最強の単語帳";
    renderNav(feature ? feature.id : "");

    if (!feature) {
      main.appendChild(el("p", { class: "notice", text: "表示できる画面がありません。" }));
      return;
    }
    try {
      feature.render(main, route.params);
    } catch (error) {
      // 1つの機能が壊れていても、ほかの画面は使い続けられるようにする。
      console.error("機能「" + feature.id + "」の表示に失敗しました", error);
      main.textContent = "";
      main.appendChild(el("p", { class: "notice", text: "この機能は表示できませんでした。" }));
    }
  }

  function renderNav(activeId) {
    var nav = document.getElementById("app-nav");
    nav.textContent = "";
    features
      .filter(function (feature) { return feature.nav !== false; })
      .forEach(function (feature) {
        nav.appendChild(el("button", {
          type: "button",
          "aria-current": feature.id === activeId ? "page" : false,
          onclick: function () { navigate(feature.id); }
        }, [
          el("span", { class: "nav-icon", "aria-hidden": "true", text: feature.icon || "•" }),
          el("span", { text: feature.title })
        ]));
      });
  }

  // ---- 登録 ----
  function byOrder(a, b) { return (a.order || 100) - (b.order || 100); }

  function registerFeature(feature) {
    if (!feature || !feature.id || typeof feature.render !== "function") return;
    features = features.filter(function (f) { return f.id !== feature.id; });
    features.push(feature);
    features.sort(byOrder);
    if (feature.css) {
      var style = document.createElement("style");
      style.setAttribute("data-feature", feature.id);
      style.textContent = feature.css;
      document.head.appendChild(style);
    }
  }

  function registerHomeCard(card) {
    if (!card || !card.id || typeof card.render !== "function") return;
    homeCards = homeCards.filter(function (c) { return c.id !== card.id; });
    homeCards.push(card);
    homeCards.sort(byOrder);
  }

  // ホーム画面が呼ぶ。カードが1枚壊れていても、ほかのカードは出す。
  function renderHomeCards(container) {
    homeCards.forEach(function (card) {
      var box = el("section", { class: "card", "data-home-card": card.id });
      try {
        card.render(box);
        container.appendChild(box);
      } catch (error) {
        console.error("ホームのカード「" + card.id + "」の表示に失敗しました", error);
      }
    });
  }

  function registerDeck(deck) {
    if (!deck || !deck.id || !Array.isArray(deck.words)) return;
    builtinDecks = builtinDecks.filter(function (d) { return d.id !== deck.id; });
    builtinDecks.push({ id: deck.id, title: deck.title || deck.id, words: deck.words });
  }

  // 「どの単語帳で始める？」は、カードでもクイズでも使うので土台に置いてある。
  function deckPicker(container, featureId) {
    container.appendChild(el("p", { class: "muted", text: "どの単語帳で始めますか？" }));
    var list = el("ul", { class: "list" });
    decks.list().forEach(function (deck) {
      list.appendChild(el("li", {}, [
        el("button", {
          type: "button",
          class: "list-button",
          disabled: deck.words.length === 0,
          onclick: function () { navigate(featureId, { deck: deck.id }); }
        }, [
          el("span", { text: deck.title }),
          el("span", { class: "muted", text: deck.words.length + " 語" })
        ])
      ]));
    });
    container.appendChild(list);
  }

  // ---- 読み込みと起動 ----
  // js/manifest.js に書かれたファイルを全部読み終えてから、画面を出す。
  function use(path) {
    loading += 1;
    var script = document.createElement("script");
    script.src = "js/" + path + ".js" + BUST;
    // 読み終わった順ではなく一覧に書いた順で実行させる。単語帳の並びが開くたびに変わらないようにするため。
    script.async = false;
    script.onload = finishLoading;
    script.onerror = function () {
      console.error("読み込めませんでした: js/" + path + ".js");
      finishLoading();
    };
    document.head.appendChild(script);
  }

  function finishLoading() {
    loading -= 1;
    boot();
  }

  function start() {
    manifestDone = true;
    boot();
  }

  function boot() {
    if (booted || !manifestDone || loading > 0 || document.readyState === "loading") return;
    booted = true;
    window.addEventListener("hashchange", render);
    render();
  }

  document.addEventListener("DOMContentLoaded", boot);

  window.VocabApp = {
    use: use,
    start: start,
    registerFeature: registerFeature,
    registerHomeCard: registerHomeCard,
    renderHomeCards: renderHomeCards,
    registerDeck: registerDeck,
    decks: decks,
    records: records,
    storage: { get: read, set: write },
    navigate: navigate,
    el: el,
    deckPicker: deckPicker
  };
})();
