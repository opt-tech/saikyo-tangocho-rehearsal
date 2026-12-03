// 連続記録：何日続けて勉強しているかを、ホームに出す。
VocabApp.registerHomeCard({
  id: "streak",
  order: 10,
  render: function (container) {
    var el = VocabApp.el;
    // 学習した日を「2026-12-04」の形にして集める。
    function dayKey(time) {
      var d = new Date(time);
      return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    }
    var days = {};
    VocabApp.records.all().forEach(function (r) { days[dayKey(r.at)] = true; });

    // 今日から1日ずつさかのぼって、途切れるまで数える。
    var streak = 0;
    var cursor = new Date();
    if (!days[dayKey(cursor)]) cursor.setDate(cursor.getDate() - 1); // 今日まだやっていなくても、昨日までの記録は消さない。
    while (days[dayKey(cursor)]) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    container.appendChild(el("span", { class: "muted", text: "連続記録" }));
    container.appendChild(el("p", { style: "font-size:28px;font-weight:700;margin:0", text: "🔥 " + streak + " 日" }));
    container.appendChild(el("p", { class: "muted", text: streak ? "この調子で続けましょう。" : "今日の1問目から始めましょう。" }));
  }
});
