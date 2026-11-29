// Rule-based brain dump parser (issue #5, stretch S1, criterion C9).
// No AI, no network: decision log #1, choice 3.
// v2 (issue #8): numbered items, two tasks per line, typo-tolerant time words,
// "end of week", filler phrases.
// parse(text, today) -> [{title, dueDay, estimate}]
var BrainDump = (function () {
  var DAYS = [
    [0, /\b(sunday|sun)\b/i], [1, /\b(monday|mon)\b/i], [2, /\b(tuesday|tues|tue)\b/i],
    [3, /\b(wednesday|weds|wed)\b/i], [4, /\b(thursday|thurs|thur|thu)\b/i],
    [5, /\b(friday|fri)\b/i], [6, /\b(saturday|sat)\b/i]
  ];
  var EST = /~?\s*(\d+(?:\.\d+)?)\s*(hours|hour|hrs|hr|h|minutes|mins|min|m)\b/i;
  var DATE = /\b(\d{1,2})\/(\d{1,2})\b/;
  var BULLET = /^\s*(?:[-*•]+|\d{1,2}[.)])\s*/;

  // --- (3) typo-tolerant time words ---
  var FUZZY = ["today", "tonight", "tomorrow", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  var SHORT = { tn: "tonight", tonite: "tonight", "2nite": "tonight", tdy: "today", "2day": "today", "2morrow": "tomorrow", eow: "end of week" };
  function dist1(a, b) { // true if Damerau-Levenshtein distance <= 1
    if (a === b) return true;
    var la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    if (la === lb) {
      var diff = [];
      for (var i = 0; i < la; i++) if (a[i] !== b[i]) diff.push(i);
      if (diff.length === 1) return true;
      return diff.length === 2 && diff[1] === diff[0] + 1 && a[diff[0]] === b[diff[1]] && a[diff[1]] === b[diff[0]];
    }
    var s = la < lb ? a : b, l = la < lb ? b : a;
    for (var j = 0; j < l.length; j++) if (l.slice(0, j) + l.slice(j + 1) === s) return true;
    return false;
  }
  function canonical(line) {
    return line.replace(/[A-Za-z0-9]+/g, function (w) {
      var lw = w.toLowerCase();
      if (SHORT[lw]) return SHORT[lw];
      if (lw.length >= 4 && FUZZY.indexOf(lw) < 0) {
        for (var i = 0; i < FUZZY.length; i++) if (dist1(lw, FUZZY[i])) return FUZZY[i];
      }
      return w;
    });
  }

  // --- (2) split one line into several tasks ---
  var VERBS = "do|finish|edit|study|read|write|email|text|call|submit|review|start|schedule|practice|pick|buy|make|work|prep|prepare|clean|register|reply|send|print|meet|book|fill|turn|plan|outline|draft|watch|go|get|pay";
  var TIMEWORD = "today|tonight|tomorrow|tmrw|tmr|sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|tues|wed|weds|thu|thur|thurs|fri|sat|end of week|\\d{1,2}\\/\\d{1,2}";
  var SPLIT_AFTER_TIME = new RegExp("\\b(" + TIMEWORD + ")\\b[,.]?\\s+(?=(?:" + VERBS + ")\\b\\s+\\S)", "ig");
  var SPLIT_WORDS = new RegExp("\\s*;\\s*|\\s+and then\\s+|\\s*,?\\s+then\\s+(?=(?:" + VERBS + ")\\b)", "i");
  function splitTasks(line) {
    var parts = canonical(line).split(SPLIT_WORDS);
    var out = [];
    parts.forEach(function (p) {
      out = out.concat(p.replace(SPLIT_AFTER_TIME, "$1\u0000").split("\u0000"));
    });
    return out;
  }

  function parseLine(line, today) {
    var rest = line.replace(BULLET, "");
    var item = { title: "", dueDay: null, estimate: null };

    var e = rest.match(EST);
    if (e) {
      var n = parseFloat(e[1]);
      item.estimate = /^h/i.test(e[2]) ? Math.round(n * 60) : Math.round(n);
      rest = rest.replace(e[0], " ");
    }
    var m;
    if ((m = rest.match(/\b(tomorrow|tmrw|tmr)\b/i))) { item.dueDay = 1; rest = rest.replace(m[0], " "); }
    else if ((m = rest.match(/\b(today|tonight)\b/i))) { item.dueDay = 0; rest = rest.replace(m[0], " "); }
    else if ((m = rest.match(/\b(by\s+|before\s+)?(the\s+)?end of (the\s+)?week\b/i))) { // (4)
      item.dueDay = ((5 - today.dow + 7) % 7);
      if (today.dow === 6) item.dueDay = 6; // Saturday: next Friday
      rest = rest.replace(m[0], " ");
    }
    else if ((m = rest.match(DATE))) {
      var t0 = Date.UTC(today.year, today.month - 1, today.date);
      var t1 = Date.UTC(today.year, +m[1] - 1, +m[2]);
      if (t1 < t0) t1 = Date.UTC(today.year + 1, +m[1] - 1, +m[2]);
      item.dueDay = Math.round((t1 - t0) / 86400000);
      rest = rest.replace(m[0], " ");
    } else {
      for (var i = 0; i < DAYS.length; i++) {
        if ((m = rest.match(DAYS[i][1]))) {
          item.dueDay = ((DAYS[i][0] - today.dow + 7) % 7) || 7;
          rest = rest.replace(m[0], " ");
          break;
        }
      }
    }
    rest = rest.replace(/\bnext week\b/i, " "); // too vague to pick a day
    // (5) filler phrases
    rest = rest.replace(/\b(at\s+)?some\s*point\b/ig, " ").replace(/\bsome\s*time\b/ig, " ").replace(/\bsometime\b/ig, " ");
    // Title cleanup: filler lead-ins, "due"/"by", leftover punctuation and empty parentheses.
    rest = rest.replace(/^\s*(ok(ay)?\s*,?\s*(so)?\s*)?(i\s+)?(need to|have to|gotta|should|must)\s+/i, "")
      .replace(/\b(due|by|prob|probably|like|about)\s*$/i, " ")
      .replace(/\(\s*(due)?\s*\)/gi, " ")
      .replace(/\b(due|by)\b(?=\s*[,)]|\s*$)/gi, " ")
      .replace(/,?\s*\b(prob|probably)\s+(like\s+)?(?=[,\s]*$)/i, " ")
      .replace(/[!?]+/g, " ")
      .replace(/\s+[-—–,]+(\s+|$)/g, " ")
      .replace(/\s+/g, " ").trim()
      .replace(/[,.\-—–\s]+$/, "")
      .replace(/\s+(due|by|before|at|prob|probably|like)$/i, "")
      .replace(/,?\s+(prob|probably)(\s+like)?$/i, "");
    item.title = rest.trim();
    return item;
  }

  function parse(text, today) {
    var lines = [];
    String(text).split(/\r?\n/).forEach(function (l) {
      // (1) several numbered items typed on one line: "1. x 2. y"
      l.split(/\s+(?=\d{1,2}[.)]\s)/).forEach(function (seg) {
        var body = seg.replace(BULLET, "");
        if (!body.trim()) return;
        splitTasks(body).forEach(function (t) { if (t.trim()) lines.push(t); });
      });
    });
    return lines.map(function (l) { return parseLine(l, today); });
  }
  return { parse: parse };
})();
