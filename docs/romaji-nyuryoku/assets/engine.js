/* ローマ字入力の判定エンジン (JavaScript 版)。engine.py と同じ規則。表は build.py が data/table.py から埋め込む。 */
var RomajiEngine = (function () {
  "use strict";
  var DATA = {"units": {"あ": ["a"], "い": ["i"], "う": ["u"], "え": ["e"], "お": ["o"], "か": ["ka", "ca"], "き": ["ki"], "く": ["ku", "cu"], "け": ["ke"], "こ": ["ko", "co"], "さ": ["sa"], "し": ["shi", "si", "ci"], "す": ["su"], "せ": ["se", "ce"], "そ": ["so"], "た": ["ta"], "ち": ["chi", "ti"], "つ": ["tsu", "tu"], "て": ["te"], "と": ["to"], "な": ["na"], "に": ["ni"], "ぬ": ["nu"], "ね": ["ne"], "の": ["no"], "は": ["ha"], "ひ": ["hi"], "ふ": ["fu", "hu"], "へ": ["he"], "ほ": ["ho"], "ま": ["ma"], "み": ["mi"], "む": ["mu"], "め": ["me"], "も": ["mo"], "や": ["ya"], "ゆ": ["yu"], "よ": ["yo"], "ら": ["ra"], "り": ["ri"], "る": ["ru"], "れ": ["re"], "ろ": ["ro"], "わ": ["wa"], "を": ["wo"], "が": ["ga"], "ぎ": ["gi"], "ぐ": ["gu"], "げ": ["ge"], "ご": ["go"], "ざ": ["za"], "じ": ["ji", "zi"], "ず": ["zu"], "ぜ": ["ze"], "ぞ": ["zo"], "だ": ["da"], "ぢ": ["di"], "づ": ["du"], "で": ["de"], "ど": ["do"], "ぢゃ": ["dya"], "ぢゅ": ["dyu"], "ぢょ": ["dyo"], "ば": ["ba"], "び": ["bi"], "ぶ": ["bu"], "べ": ["be"], "ぼ": ["bo"], "ぱ": ["pa"], "ぴ": ["pi"], "ぷ": ["pu"], "ぺ": ["pe"], "ぽ": ["po"], "きゃ": ["kya"], "きゅ": ["kyu"], "きょ": ["kyo"], "しゃ": ["sha", "sya"], "しゅ": ["shu", "syu"], "しょ": ["sho", "syo"], "ちゃ": ["cha", "tya", "cya"], "ちゅ": ["chu", "tyu", "cyu"], "ちょ": ["cho", "tyo", "cyo"], "にゃ": ["nya"], "にゅ": ["nyu"], "にょ": ["nyo"], "ひゃ": ["hya"], "ひゅ": ["hyu"], "ひょ": ["hyo"], "みゃ": ["mya"], "みゅ": ["myu"], "みょ": ["myo"], "りゃ": ["rya"], "りゅ": ["ryu"], "りょ": ["ryo"], "ぎゃ": ["gya"], "ぎゅ": ["gyu"], "ぎょ": ["gyo"], "じゃ": ["ja", "zya", "jya"], "じゅ": ["ju", "zyu", "jyu"], "じょ": ["jo", "zyo", "jyo"], "びゃ": ["bya"], "びゅ": ["byu"], "びょ": ["byo"], "ぴゃ": ["pya"], "ぴゅ": ["pyu"], "ぴょ": ["pyo"], "ぁ": ["xa", "la"], "ぃ": ["xi", "li"], "ぅ": ["xu", "lu"], "ぇ": ["xe", "le"], "ぉ": ["xo", "lo"], "ゃ": ["xya", "lya"], "ゅ": ["xyu", "lyu"], "ょ": ["xyo", "lyo"], "ゎ": ["xwa", "lwa"], "ー": ["-"], "、": [","], "。": ["."], "「": ["["], "」": ["]"], "・": ["/"], "しぇ": ["she", "sye"], "ちぇ": ["che", "tye", "cye"], "じぇ": ["je", "zye", "jye"], "ふぁ": ["fa"], "ふぃ": ["fi"], "ふぇ": ["fe"], "ふぉ": ["fo"], "ふゅ": ["fyu"], "ゔぁ": ["va"], "ゔぃ": ["vi"], "ゔ": ["vu"], "ゔぇ": ["ve"], "ゔぉ": ["vo"], "てぃ": ["thi"], "でぃ": ["dhi"], "てゅ": ["thu"], "でゅ": ["dhu"], "とぅ": ["twu"], "どぅ": ["dwu"], "うぃ": ["wi"], "うぇ": ["we"], "うぉ": ["who"], "いぇ": ["ye"], "つぁ": ["tsa"], "つぃ": ["tsi"], "つぇ": ["tse"], "つぉ": ["tso"], "くぁ": ["qa", "kwa"], "くぃ": ["qi"], "くぇ": ["qe"], "くぉ": ["qo"], "ぐぁ": ["gwa"]}, "n": ["nn", "n'"], "sokuon": ["xtu", "ltu"], "double": "bcdfghjkprstvz", "nsingle": "bcdfghjklmpqrstvwxz"};
  var UNITS = DATA.units, N_CANDS = DATA.n, SOKUON_CANDS = DATA.sokuon;
  var DOUBLE = DATA.double, N_SINGLE_NEXT = DATA.nsingle, MAXLEN = 2;

  function normalize(kana) {
    var out = "";
    for (var idx = 0; idx < kana.length; idx++) {
      var o = kana.charCodeAt(idx);
      out += (o >= 0x30A1 && o <= 0x30F6) ? String.fromCharCode(o - 0x60) : kana.charAt(idx);
    }
    return out;
  }
  function has(str, c) { return c !== "" && str.indexOf(c) >= 0; }
  function startsAt(s, r, j) { return s.substr(j, r.length) === r; }

  function unitsAt(k, i) {
    var res = [];
    for (var L = MAXLEN; L >= 1; L--) {
      var u = k.substr(i, L);
      if (u.length === L && Object.prototype.hasOwnProperty.call(UNITS, u)) res.push([L, UNITS[u]]);
    }
    return res;
  }

  function firstLetters(k, i) {
    var set = {};
    if (i >= k.length) return set;
    var ch = k.charAt(i);
    if (ch === "ん") { set.n = true; return set; }
    if (ch === "っ") {
      SOKUON_CANDS.forEach(function (r) { set[r.charAt(0)] = true; });
      var f = firstLetters(k, i + 1);
      Object.keys(f).forEach(function (c) { if (has(DOUBLE, c)) set[c] = true; });
      return set;
    }
    unitsAt(k, i).forEach(function (u) { u[1].forEach(function (r) { set[r.charAt(0)] = true; }); });
    return set;
  }

  function match(k, s, prefix) {
    var n = k.length, m = s.length, memo = {};
    function go(i, j) {
      var key = i + "," + j;
      if (key in memo) return memo[key];
      var v = go2(i, j);
      memo[key] = v;
      return v;
    }
    function tryCands(cands, i, j, L) {
      for (var a = 0; a < cands.length; a++) {
        var r = cands[a];
        if (startsAt(s, r, j) && go(i + L, j + r.length)) return true;
        if (prefix && m - j < r.length && r.indexOf(s.substr(j)) === 0) return true;
      }
      return false;
    }
    function go2(i, j) {
      if (j === m) return i === n || prefix;
      if (i === n) return false;
      var ch = k.charAt(i);
      if (ch === "ん") {
        if (tryCands(N_CANDS, i, j, 1)) return true;
        if (s.charAt(j) === "n" && j + 1 < m && has(N_SINGLE_NEXT, s.charAt(j + 1)) && i + 1 < n && go(i + 1, j + 1)) return true;
        return false;
      }
      if (ch === "っ") {
        if (tryCands(SOKUON_CANDS, i, j, 1)) return true;
        var c = s.charAt(j);
        if (has(DOUBLE, c) && i + 1 < n) {
          if (j + 1 < m) { if (s.charAt(j + 1) === c && go(i + 1, j + 1)) return true; }
          else if (prefix && firstLetters(k, i + 1)[c]) return true;
        }
        return false;
      }
      var us = unitsAt(k, i);
      for (var b = 0; b < us.length; b++) if (tryCands(us[b][1], i, j, us[b][0])) return true;
      return false;
    }
    return go(0, 0);
  }

  function accepts(kana, s) { return match(normalize(kana), s.toLowerCase(), false); }
  function isPrefix(kana, s) { return match(normalize(kana), s.toLowerCase(), true); }

  /* s0 で始まり kana を打ち切る打ち方を、[仮名の字数, 打つ文字] の列で返す (誤りなら null) */
  function completeParts(kana, s0) {
    var k = normalize(kana), s = (s0 || "").toLowerCase(), n = k.length, m = s.length, memo = {};
    if (!match(k, s, true)) return null;
    function options(i) {
      var ch = k.charAt(i), res = [];
      if (ch === "ん") return [["n1", 1], ["nn", 1], ["n'", 1]];
      if (ch === "っ") { res.push(["dbl", 1]); SOKUON_CANDS.forEach(function (r) { res.push([r, 1]); }); return res; }
      unitsAt(k, i).forEach(function (u) { u[1].forEach(function (r) { res.push([r, u[0]]); }); });
      return res;
    }
    function go(i, j, need) {
      var key = i + "," + j + "," + (need === null ? "" : need);
      if (key in memo) return memo[key];
      var v = go2(i, j, need);
      memo[key] = v;
      return v;
    }
    function first(p) { return p.length ? p[0][1].charAt(0) : ""; }
    function go2(i, j, need) {
      if (i === n) return (j >= m && need === null) ? [] : null;
      var rest = s.substr(j), opts = options(i);
      for (var a = 0; a < opts.length; a++) {
        var r = opts[a][0], L = opts[a][1], nxt;
        if (r === "n1") {
          if (i + 1 >= n) continue;
          if (rest && rest.charAt(0) !== "n") continue;
          if (need !== null && !has(need, "n")) continue;
          nxt = go(i + 1, Math.min(j + 1, m), N_SINGLE_NEXT);
          if (nxt !== null) return [[1, "n"]].concat(nxt);
          continue;
        }
        if (r === "dbl") {
          if (i + 1 >= n) continue;
          if (!rest) {
            var pref = go(i + 1, m, null), pc = pref ? first(pref) : "";
            if (pref && has(DOUBLE, pc) && (need === null || has(need, pc))) return [[1, pc]].concat(pref);
          }
          var cs = rest ? [rest.charAt(0)] : DOUBLE.split("");
          for (var b = 0; b < cs.length; b++) {
            var c = cs[b];
            if (!has(DOUBLE, c) || (need !== null && !has(need, c))) continue;
            nxt = go(i + 1, Math.min(j + 1, m), c);
            if (nxt !== null) return [[1, c]].concat(nxt);
          }
          continue;
        }
        if (need !== null && !has(need, r.charAt(0))) continue;
        if (rest && !(rest.indexOf(r) === 0 || r.indexOf(rest) === 0)) continue;
        nxt = go(i + L, Math.min(j + r.length, m), null);
        if (nxt !== null) return [[L, r]].concat(nxt);
      }
      return null;
    }
    var res = go(0, 0, null);
    if (res === null) return null;
    var str = res.map(function (p) { return p[1]; }).join("");
    if (str.indexOf(s) !== 0 || !accepts(k, str)) return null;
    return res;
  }
  function complete(kana, s0) {
    var p = completeParts(kana, s0);
    return p === null ? null : p.map(function (x) { return x[1]; }).join("");
  }

  function enumerateAll(kana, limit) {
    var k = normalize(kana), n = k.length, memo = {};
    limit = limit || 200000;
    function gen(i) {
      if (i in memo) return memo[i];
      var out = {}, rest, ch;
      if (i === n) { out[""] = true; memo[i] = out; return out; }
      ch = k.charAt(i);
      if (ch === "ん" || ch === "っ") {
        rest = Object.keys(gen(i + 1));
        (ch === "ん" ? N_CANDS : SOKUON_CANDS).forEach(function (r) { rest.forEach(function (g) { out[r + g] = true; }); });
        if (i + 1 < n) rest.forEach(function (g) {
          if (ch === "ん" && g && has(N_SINGLE_NEXT, g.charAt(0))) out["n" + g] = true;
          if (ch === "っ" && g && has(DOUBLE, g.charAt(0))) out[g.charAt(0) + g] = true;
        });
      } else {
        unitsAt(k, i).forEach(function (u) {
          var rs = Object.keys(gen(i + u[0]));
          u[1].forEach(function (r) { rs.forEach(function (g) { out[r + g] = true; }); });
        });
      }
      if (Object.keys(out).length > limit) throw new Error("overflow");
      memo[i] = out;
      return out;
    }
    try { return Object.keys(gen(0)).sort(); } catch (e) { return null; }
  }

  /* 入力中の s (正しい途中) で、何文字目の仮名まで打ち終えたか (表示用) */
  function doneKana(kana, s) {
    var p = completeParts(kana, s), pos = 0, done = 0;
    if (p === null) return 0;
    for (var i = 0; i < p.length; i++) {
      pos += p[i][1].length;
      if (pos <= s.length) done += p[i][0]; else break;
    }
    return done;
  }

  return { normalize: normalize, accepts: accepts, isPrefix: isPrefix, complete: complete, completeParts: completeParts,
           enumerateAll: enumerateAll, doneKana: doneKana, data: DATA };
})();
if (typeof window !== "undefined") window.RomajiEngine = RomajiEngine;
