// 効果音：正解したら「ピンポン」、まちがえたら「ブブー」と鳴らす。ホームのカードで ON / OFF できる。
(function () {
  var KEY = "sound:on";
  var audio = null;

  // 音声ファイルを置くと読み込みが増え、file:// で開いたときに読めないこともあるので、
  // ブラウザの Web Audio でその場で音を作る。
  function context() {
    if (audio) return audio;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null; // 古いブラウザでは音なしで動き続ける。
    audio = new Ctx();
    return audio;
  }

  // 高さ（Hz）・始まる時刻（秒後）・長さ（秒）・音色 を指定して1音鳴らす。
  function tone(ctx, freq, start, length, type) {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    var t = ctx.currentTime + start;
    osc.type = type;
    osc.frequency.value = freq;
    // いきなり鳴らして止めると「プツッ」と雑音が出るので、音量を少しずつ上げ下げする。
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length + 0.05);
  }

  function play(correct) {
    if (!VocabApp.storage.get(KEY, true)) return;
    try {
      var ctx = context();
      if (!ctx) return;
      // スマホでは、止まった状態で作られることがある。ボタンを押した直後なので、ここで動かせる。
      if (ctx.state === "suspended") ctx.resume();
      if (correct) {
        tone(ctx, 880, 0, 0.15, "sine");      // ピン
        tone(ctx, 1320, 0.12, 0.3, "sine");   // ポン
      } else {
        tone(ctx, 150, 0, 0.4, "square");     // ブブー
      }
    } catch (e) {
      // 音が出なくても勉強は続けられるので、エラーは表に出さない。
    }
  }

  // クイズやカードのファイルを書き換えずに済むよう、学習記録を残す瞬間に合わせて鳴らす。
  // （正解・不正解はどの機能でも VocabApp.records.add を通るので、ここ1か所で全部に効く）
  var originalAdd = VocabApp.records.add;
  VocabApp.records.add = function (record) {
    var result = originalAdd.apply(this, arguments);
    play(record && record.correct);
    return result;
  };

  VocabApp.registerHomeCard({
    id: "sound",
    order: 90,
    render: function (container) {
      var el = VocabApp.el;
      var on = VocabApp.storage.get(KEY, true);
      container.appendChild(el("span", { class: "muted", text: "効果音" }));
      container.appendChild(el("button", {
        type: "button",
        class: "btn btn-block",
        "aria-pressed": on ? "true" : "false",
        text: on ? "🔊 効果音 ON（押すと OFF）" : "🔇 効果音 OFF（押すと ON）",
        onclick: function () {
          VocabApp.storage.set(KEY, !on);
          if (!on) play(true); // ON にしたとき、どんな音か試しに鳴らす。
          VocabApp.navigate("home");
        }
      }));
    }
  });
})();
