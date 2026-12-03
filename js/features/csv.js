// 共有：単語帳を CSV ファイルに書き出して友達に渡す。もらった CSV を読み込む。
// サーバーを使わずに「共有」を実現するため、ファイルの受け渡しにしている。
VocabApp.registerFeature({
  id: "csv",
  title: "共有",
  icon: "📤",
  order: 70,
  css: ".csv-message { min-height: 1.6em; font-weight: 600; }",
  render: function (container) {
    var el = VocabApp.el;
    var HEADER = ["term", "meaning", "example", "exampleJa"];
    var decks = VocabApp.decks.list();
    var message = el("p", { class: "csv-message", role: "status" });

    function deckSelect() {
      return el("select", {}, decks.map(function (deck) {
        return el("option", { value: deck.id, text: deck.title + "（" + deck.words.length + " 語）" });
      }));
    }

    // カンマや改行が入った文字は " で囲む。" 自体は "" と書くのが CSV の決まり。
    function cell(value) {
      var text = String(value || "");
      return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
    }

    function parse(text) {
      var rows = [], row = [], value = "", quoted = false;
      text = text.replace(/^﻿/, "");
      for (var i = 0; i < text.length; i += 1) {
        var c = text[i];
        if (quoted) {
          if (c === '"' && text[i + 1] === '"') { value += '"'; i += 1; }
          else if (c === '"') quoted = false;
          else value += c;
        } else if (c === '"') quoted = true;
        else if (c === ",") { row.push(value); value = ""; }
        else if (c === "\n" || c === "\r") {
          if (c === "\r" && text[i + 1] === "\n") i += 1;
          row.push(value); rows.push(row); row = []; value = "";
        } else value += c;
      }
      if (value || row.length) { row.push(value); rows.push(row); }
      return rows.filter(function (r) { return r.join("").trim() !== ""; });
    }

    // 書き出し
    var exportSelect = deckSelect();
    container.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "書き出す" }),
      el("label", { class: "field" }, [el("span", { text: "どの単語帳？" }), exportSelect]),
      el("button", {
        type: "button",
        class: "btn btn-primary btn-block",
        text: "CSV ファイルを保存",
        onclick: function () {
          var deck = VocabApp.decks.get(exportSelect.value);
          var lines = [HEADER.join(",")].concat(deck.words.map(function (word) {
            return HEADER.map(function (key) { return cell(word[key]); }).join(",");
          }));
          // 先頭に BOM を付けると、Excel で開いても日本語が文字化けしない。
          var blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv" });
          var link = el("a", { href: URL.createObjectURL(blob), download: deck.id + ".csv" });
          document.body.appendChild(link);
          link.click();
          link.remove();
          message.textContent = "「" + deck.title + "」を書き出しました。";
        }
      })
    ]));

    // 読み込み
    var importSelect = deckSelect();
    var file = el("input", { type: "file", accept: ".csv,text/csv" });
    container.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "読み込む" }),
      el("label", { class: "field" }, [el("span", { text: "どの単語帳に足す？" }), importSelect]),
      el("label", { class: "field" }, [el("span", { text: "CSV ファイル" }), file]),
      el("button", {
        type: "button",
        class: "btn btn-block",
        text: "読み込んで追加",
        onclick: function () {
          if (!file.files[0]) { message.textContent = "CSV ファイルを選んでください。"; return; }
          var reader = new FileReader();
          reader.onload = function () {
            var text;
            // Excel で保存し直した CSV は Shift_JIS になっていることがあるので、UTF-8 で読めなければ読み直す。
            try { text = new TextDecoder("utf-8", { fatal: true }).decode(reader.result); }
            catch (e) { text = new TextDecoder("shift_jis").decode(reader.result); }
            var rows = parse(text);
            if (rows.length && rows[0][0].trim().toLowerCase() === "term") rows.shift();
            var count = 0;
            rows.forEach(function (r) {
              if (!r[0] || !r[1]) return;
              if (VocabApp.decks.addWord(importSelect.value, { term: r[0], meaning: r[1], example: r[2], exampleJa: r[3] })) count += 1;
            });
            message.textContent = count + " 語を追加しました。";
          };
          reader.readAsArrayBuffer(file.files[0]);
        }
      })
    ]));

    container.appendChild(message);
  }
});
