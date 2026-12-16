/* 1手詰・3手詰・5手詰 詰将棋ドリル: 盤面クリックの採点・選択問題・復習 (localStorage)・ランダム練習・進捗表示 */
(function () {
  "use strict";
  var KEY = "tsumedrill.review.v1";   // { qid: {l: lessonId, box: 0-3, due: ms, miss: n} }
  var DONE = "tsumedrill.done.v1";    // { lessonId: {c: 正解数, n: 問題数, at: ms} }
  var DAY = 86400000;
  var INTERVALS = [1, 3, 7, 14];
  var SVGNS = "http://www.w3.org/2000/svg";
  var CELL = 36, OX = 4, OY = 22;
  var ZEN = "０１２３４５６７８９", KAN = "〇一二三四五六七八九";
  var CH = { FU: "歩", KY: "香", KE: "桂", GI: "銀", KI: "金", KA: "角", HI: "飛", OU: "玉", TO: "と", NY: "杏", NK: "圭", NG: "全", UM: "馬", RY: "竜" };
  var NAME = { FU: "歩", KY: "香", KE: "桂", GI: "銀", KI: "金", KA: "角", HI: "飛" };
  var PRO = { FU: "TO", KY: "NY", KE: "NK", GI: "NG", KA: "UM", HI: "RY" };
  var UNPRO = { TO: "FU", NY: "KY", NK: "KE", NG: "GI", UM: "KA", RY: "HI" };
  var USI = { FU: "P", KY: "L", KE: "N", GI: "S", KI: "G", KA: "B", HI: "R" };
  var USIR = { P: "FU", L: "KY", N: "KE", S: "GI", G: "KI", B: "KA", R: "HI" };
  var HAND_ORDER = ["HI", "KA", "KI", "GI", "KE", "KY", "FU"];
  var RANKS = "abcdefghi";

  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function record(q, lessonId, correct) {
    var st = load(KEY), now = Date.now(), e = st[q.id];
    if (!correct) {
      st[q.id] = { l: lessonId, box: 0, due: now, miss: (e ? e.miss : 0) + 1 };
    } else if (e) {
      if (e.due > now) { save(KEY, st); return; }
      if (e.box >= INTERVALS.length - 1) { delete st[q.id]; }
      else { e.due = now + INTERVALS[e.box] * DAY; e.box += 1; }
    }
    save(KEY, st);
  }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function sv(tag, attrs, text) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function sqKey(f, r) { return f + RANKS.charAt(r - 1); }

  // 局面: {b: {"5b": ["w","OU"]}, h: {KI: 1}}
  function makeState(start) {
    var b = {};
    start.b.forEach(function (x) { b[sqKey(x[0], x[1])] = [x[2], x[3]]; });
    var h = {};
    for (var k in start.h) h[k] = start.h[k];
    return { b: b, h: h };
  }
  function applyUsi(st, u, side) {
    if (u.charAt(1) === "*") {
      var p = USIR[u.charAt(0)], to = u.substr(2, 2);
      st.b[to] = [side, p];
      if (side === "b") { st.h[p] -= 1; if (!st.h[p]) delete st.h[p]; }
      return;
    }
    var fr = u.substr(0, 2), t = u.substr(2, 2), pc = st.b[fr];
    var cap = st.b[t];
    if (cap && side === "b") { var cp = UNPRO[cap[1]] || cap[1]; st.h[cp] = (st.h[cp] || 0) + 1; }
    delete st.b[fr];
    st.b[t] = [side, u.charAt(4) === "+" ? PRO[pc[1]] : pc[1]];
  }

  function drawBoard(svg, st, sel, targets, last) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.appendChild(sv("rect", { x: OX, y: OY, width: CELL * 9, height: CELL * 9, "class": "bg" }));
    var i, f, r;
    for (f = 1; f <= 9; f++) for (r = 1; r <= 9; r++) {
      var k = sqKey(f, r), x = OX + (9 - f) * CELL, y = OY + (r - 1) * CELL;
      var cls = "sq";
      if (last && last.indexOf(k) >= 0) cls += " last";
      if (sel === k) cls += " sel";
      if (targets && targets.indexOf(k) >= 0) cls += " tgt";
      var rect = sv("rect", { x: x, y: y, width: CELL, height: CELL, "class": cls, "data-sq": k });
      svg.appendChild(rect);
    }
    for (i = 0; i < 10; i++) {
      svg.appendChild(sv("line", { x1: OX, y1: OY + i * CELL, x2: OX + 9 * CELL, y2: OY + i * CELL, "class": "ln" }));
      svg.appendChild(sv("line", { x1: OX + i * CELL, y1: OY, x2: OX + i * CELL, y2: OY + 9 * CELL, "class": "ln" }));
    }
    for (f = 1; f <= 9; f++) svg.appendChild(sv("text", { x: OX + (9 - f) * CELL + CELL / 2, y: OY - 6, "class": "lb" }, ZEN.charAt(f)));
    for (r = 1; r <= 9; r++) svg.appendChild(sv("text", { x: OX + 9 * CELL + 11, y: OY + (r - 1) * CELL + CELL / 2 + 5, "class": "lb" }, KAN.charAt(r)));
    for (var key in st.b) {
      var ff = +key.charAt(0), rr = RANKS.indexOf(key.charAt(1)) + 1, pc = st.b[key];
      var cx = OX + (9 - ff) * CELL + CELL / 2, cy = OY + (rr - 1) * CELL + CELL / 2;
      var attrs = { x: cx, y: cy + 8, "class": "pc" + (UNPRO[pc[1]] ? " pro" : "") };
      if (pc[0] === "w") attrs.transform = "rotate(180 " + cx + " " + cy + ")";
      svg.appendChild(sv("text", attrs, CH[pc[1]]));
    }
  }

  function staticBoard(start, hl) {
    var fig = el("figure", "board");
    fig.appendChild(el("p", "hand-w", "△玉方の持駒: 残り全部"));
    var svg = sv("svg", { "class": "ban", viewBox: "0 0 " + (OX + CELL * 9 + 22) + " " + (OY + CELL * 9 + 6), role: "img", "aria-label": "問題の局面" });
    drawBoard(svg, makeState(start), null, null, hl ? [sqKey(hl[0], hl[1])] : null);
    fig.appendChild(svg);
    fig.appendChild(el("p", "hand-b", "▲攻め方の持駒: " + handText(start.h)));
    return fig;
  }
  function handText(h) {
    var s = [];
    HAND_ORDER.forEach(function (p) { if (h[p]) s.push(NAME[p] + (h[p] > 1 ? h[p] : "")); });
    return s.join(" ") || "なし";
  }

  // ---------------------------------------------------------------- 盤面クリックの問題
  function renderTsume(q, box, finish) {
    var st = makeState(q.start), step = 0, sel = null, last = null, done = false;
    var fig = el("figure", "board");
    fig.appendChild(el("p", "hand-w", "△玉方の持駒: 残り全部"));
    var svg = sv("svg", { "class": "ban play", viewBox: "0 0 " + (OX + CELL * 9 + 22) + " " + (OY + CELL * 9 + 6), role: "img", "aria-label": "問題の局面 (クリックして指す)" });
    fig.appendChild(svg);
    var handRow = el("div", "hand-b play");
    fig.appendChild(handRow);
    box.appendChild(fig);
    var log = el("p", "movelog");
    box.appendChild(log);
    var proRow = el("div", "opts pro-choice");
    box.appendChild(proRow);
    var played = [];

    function moves() { return q.steps[step].moves.split(" "); }
    function targetsFor(from) {
      var out = [];
      moves().forEach(function (u) {
        if (from.charAt(1) === "*" ? u.substr(0, 2) === from : (u.charAt(1) !== "*" && u.substr(0, 2) === from)) out.push(u.substr(2, 2));
      });
      return out;
    }
    function redraw() {
      drawBoard(svg, st, sel && sel.charAt(1) !== "*" ? sel : null, sel ? targetsFor(sel) : null, last);
      while (handRow.firstChild) handRow.removeChild(handRow.firstChild);
      handRow.appendChild(el("span", null, "▲攻め方の持駒: "));
      var any = false;
      HAND_ORDER.forEach(function (p) {
        if (!st.h[p]) return;
        any = true;
        var b = el("button", "hp" + (sel === USI[p] + "*" ? " sel" : ""), NAME[p] + (st.h[p] > 1 ? st.h[p] : ""));
        b.type = "button";
        b.disabled = done;
        b.addEventListener("click", function () { if (done) return; sel = (sel === USI[p] + "*") ? null : USI[p] + "*"; proRow.innerHTML = ""; redraw(); });
        handRow.appendChild(b);
      });
      if (!any) handRow.appendChild(el("span", null, "なし"));
    }
    svg.addEventListener("click", function (ev) {
      if (done) return;
      var t = ev.target.getAttribute && ev.target.getAttribute("data-sq");
      if (!t) return;
      proRow.innerHTML = "";
      if (sel && targetsFor(sel).indexOf(t) >= 0) {
        var base = sel.charAt(1) === "*" ? sel + t : sel + t;
        var ms = moves(), hasP = ms.indexOf(base + "+") >= 0, hasN = ms.indexOf(base) >= 0;
        if (hasP && hasN) {
          var bp = el("button", null, "成る"), bn = el("button", null, "成らない");
          bp.type = bn.type = "button";
          bp.addEventListener("click", function () { proRow.innerHTML = ""; play(base + "+"); });
          bn.addEventListener("click", function () { proRow.innerHTML = ""; play(base); });
          proRow.appendChild(bp); proRow.appendChild(bn);
        } else {
          play(hasP ? base + "+" : base);
        }
        return;
      }
      var pc = st.b[t];
      if (pc && pc[0] === "b" && targetsFor(t).length) sel = (sel === t ? null : t);
      else sel = null;
      redraw();
    });
    function play(u) {
      var s = q.steps[step];
      sel = null;
      applyUsi(st, u, "b");
      last = [u.substr(2, 2)];
      if (u === s.ans) {
        played.push(q.sol[played.length]);
        if (step + 1 < q.steps.length) {
          var rep = q.replies[step];
          applyUsi(st, rep.u, "w");
          played.push(rep.n);
          last = [rep.u.substr(2, 2)];
          step += 1;
          log.textContent = "ここまで: " + played.join(" ") + " — 続けて詰ませてください。";
          redraw();
          return;
        }
        done = true; redraw();
        log.textContent = "指した手順: " + played.join(" ");
        finish(true, "");
      } else {
        done = true; redraw();
        var why = s.why[u] || "その手は王手になっていません。詰将棋では攻め方は毎回王手をかけます。";
        finish(false, why);
      }
    }
    redraw();
  }

  function renderQ(q, lessonId, onDone, showSrc) {
    var box = el("div", "q"); box.setAttribute("data-qid", q.id);
    box.appendChild(el("div", "qt", q.q));
    if (showSrc && q.lessonTitle) box.appendChild(el("div", "src", "ページ: " + q.lessonTitle));
    var fb = el("div", "fb");
    var answered = false;
    function finishChoice(ok) {
      if (answered) return; answered = true;
      record(q, lessonId, ok);
      fb.className = "fb " + (ok ? "ok" : "ng");
      fb.textContent = (ok ? "正解！ " : "不正解。正解は「" + q.answer + "」。 ") + (q.explain || "");
      onDone(ok);
    }
    if (q.type === "choice") {
      if (q.board) box.appendChild(staticBoard(q.board, q.hl));
      var opts = el("div", "opts");
      shuffle(q.choices).forEach(function (c) {
        var b = el("button", null, c); b.type = "button";
        b.addEventListener("click", function () {
          if (answered) return;
          var ok = c === q.answer;
          Array.prototype.forEach.call(opts.children, function (x) {
            x.disabled = true;
            if (x.textContent === q.answer) x.className = "ok";
          });
          if (!ok) b.className = "ng";
          finishChoice(ok);
        });
        opts.appendChild(b);
      });
      box.appendChild(opts);
    } else if (q.type === "tsume") {
      renderTsume(q, box, function (ok, why) {
        if (answered) return; answered = true;
        record(q, lessonId, ok);
        fb.className = "fb " + (ok ? "ok" : "ng");
        fb.textContent = "";
        fb.appendChild(el("p", null, ok ? "正解！" : "不正解。" + why));
        fb.appendChild(el("p", "expl", q.explain));
        if (q["var"] && q["var"].length) fb.appendChild(el("p", "expl", "変化: " + q["var"].join("。") + "。"));
        onDone(ok);
      });
    }
    box.appendChild(fb);
    return box;
  }

  function lessonPage(data) {
    var root = document.getElementById("drills");
    var score = el("div", "score"), c = 0, n = 0, total = data.drills.length;
    function upd() {
      score.textContent = "採点: " + c + " / " + n + " 問正解 (全 " + total + " 問)";
      if (n === total) {
        score.textContent += " — 間違えた問題は復習ページに入りました";
        var d = load(DONE); d[data.lesson] = { c: c, n: total, at: Date.now() }; save(DONE, d);
      }
    }
    data.drills.forEach(function (q) {
      root.appendChild(renderQ(q, data.lesson, function (ok) { n++; if (ok) c++; upd(); }, false));
    });
    upd(); root.appendChild(score);
  }

  function reviewPage(all) {
    var root = document.getElementById("drills"), status = document.getElementById("review-status");
    var st = load(KEY), now = Date.now(), due = [], later = 0;
    Object.keys(st).forEach(function (id) {
      if (!all[id]) { delete st[id]; return; }
      if (st[id].due <= now) due.push(id); else later++;
    });
    save(KEY, st);
    due.sort(function (a, b) { return st[a].due - st[b].due; });
    if (!due.length) {
      status.textContent = later ? "今日復習する問題はありません。予約中: " + later + " 問。" :
        "復習リストは空です。各ページのドリルで間違えた問題がここに入ります。";
      return;
    }
    var c = 0, n = 0;
    status.textContent = "今日の復習: " + due.length + " 問 (予約中 " + later + " 問)";
    due.forEach(function (id) {
      var q = all[id];
      root.appendChild(renderQ(q, q.lesson, function (ok) {
        n++; if (ok) c++;
        status.textContent = "今日の復習: " + c + " / " + n + " 問正解 (全 " + due.length + " 問)";
      }, true));
    });
  }

  // ---------------------------------------------------------------- ランダム練習 (手数・手筋をまたいで1問ずつ)
  function randomPage(all) {
    var root = document.getElementById("drills"), status = document.getElementById("random-status");
    var filt = document.getElementById("random-filter"), nextBtn = document.getElementById("random-next");
    var ids = Object.keys(all).filter(function (id) { return all[id].type === "tsume"; });
    var kind = 0, deck = [], c = 0, n = 0, cur = null, answered = true;
    function pool() { return ids.filter(function (id) { return !kind || all[id].kind === kind; }); }
    function show() {
      if (!deck.length) deck = shuffle(pool());
      var id = deck.pop();
      cur = all[id]; answered = false;
      root.innerHTML = "";
      root.appendChild(renderQ(cur, cur.lesson, function (ok) {
        answered = true; n++; if (ok) c++;
        upd();
      }, true));
      upd();
    }
    function upd() {
      var label = kind ? kind + "手詰" : "1・3・5手詰";
      status.textContent = label + " から出題 (全 " + pool().length + " 問・このページでの正解 " + c + " / " + n + ")";
      nextBtn.textContent = answered ? "次の問題" : "この問題をとばす";
    }
    Array.prototype.forEach.call(filt.querySelectorAll("button"), function (b) {
      b.addEventListener("click", function () {
        kind = +b.getAttribute("data-kind");
        Array.prototype.forEach.call(filt.querySelectorAll("button"), function (x) { x.className = x === b ? "sel" : ""; });
        deck = [];
        show();
      });
    });
    nextBtn.addEventListener("click", show);
    show();
  }

  function markDone() {
    var d = load(DONE);
    Array.prototype.forEach.call(document.querySelectorAll("[data-lesson]"), function (li) {
      var r = d[li.getAttribute("data-lesson")];
      if (r) li.querySelector(".done").textContent = "済 " + r.c + "/" + r.n;
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var dd = document.getElementById("drill-data");
    if (dd) lessonPage(JSON.parse(dd.textContent));
    var rd = document.getElementById("review-data");
    if (rd) reviewPage(JSON.parse(rd.textContent));
    var rn = document.getElementById("random-data");
    if (rn) randomPage(JSON.parse(rn.textContent));
    var reset = document.getElementById("review-reset");
    if (reset) reset.addEventListener("click", function () {
      if (window.confirm("復習リストを空にしますか？")) { localStorage.removeItem(KEY); location.reload(); }
    });
    markDone();
  });
})();
