/* keydown の判定 (lib.py の match_event と同じ規則。verify.py が同じテストケースで両方を照合する) */
(function (root) {
  "use strict";
  var MOD_KEYS = ["Control", "Shift", "Alt", "Meta", "OS", "Fn", "AltGraph", "CapsLock", "Hyper", "Super"];
  var KEY_VALUES = {Backspace: ["Backspace"], Del: ["Delete"], Esc: ["Escape"], Tab: ["Tab"], Enter: ["Enter"],
    Return: ["Enter"], Space: [" "], Left: ["ArrowLeft"], Right: ["ArrowRight"], Up: ["ArrowUp"], Down: ["ArrowDown"],
    Home: ["Home"], PgDn: ["PageDown"], PrtScn: ["PrintScreen"], Semicolon: [";"], Colon: [":"], Comma: [","],
    Period: ["."], Slash: ["/"], Minus: ["-"], Plus: ["+"], Backquote: ["`"], BracketLeft: ["["], BracketRight: ["]"]};
  var KEY_CODES = {Semicolon: "Semicolon", Comma: "Comma", Period: "Period", Slash: "Slash", Minus: "Minus",
    Backquote: "Backquote", BracketLeft: "BracketLeft", BracketRight: "BracketRight", Space: "Space"};
  var FLAGS = ["ctrl", "alt", "shift", "meta"];

  function keyMatches(ev, k) {
    var key = ev.key || "", code = ev.code || "";
    if (/^[A-Z]$/.test(k)) {
      if (/^[A-Za-z]$/.test(key)) return key.toUpperCase() === k;
      return code === "Key" + k;
    }
    if (/^[0-9]$/.test(k)) {
      if (/^[0-9]$/.test(key)) return key === k;
      return code === "Digit" + k;
    }
    if (/^F[0-9]{1,2}$/.test(k)) return key === k || code === k;
    var vals = KEY_VALUES[k];
    if (!vals) return false;
    if (vals.indexOf(key) >= 0) return true;
    var c = KEY_CODES[k];
    return c !== undefined && code === c && !/^[A-Za-z0-9]$/.test(key);
  }

  function match(ev, sp) {
    if (MOD_KEYS.indexOf(ev.key || "") >= 0) return "wait";
    for (var i = 0; i < FLAGS.length; i++) {
      if (!!ev[FLAGS[i] + "Key"] !== !!sp[FLAGS[i]]) return "ng";
    }
    return keyMatches(ev, sp.key) ? "ok" : "ng";
  }

  root.KeyMatch = {match: match};
})(this);
