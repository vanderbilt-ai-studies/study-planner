// Rule-based brain dump parser (issue #5, stretch S1, criterion C9).
// No AI, no network: decision log #1, choice 3.
// parse(text, today) -> [{title, dueDay, estimate}]
var BrainDump = (function () {
  var DAYS = [
    [0, /\b(sunday|sun)\b/i], [1, /\b(monday|mon)\b/i], [2, /\b(tuesday|tues|tue)\b/i],
    [3, /\b(wednesday|weds|wed)\b/i], [4, /\b(thursday|thurs|thur|thu)\b/i],
    [5, /\b(friday|fri)\b/i], [6, /\b(saturday|sat)\b/i]
  ];
  var EST = /~?\s*(\d+(?:\.\d+)?)\s*(hours|hour|hrs|hr|h|minutes|mins|min|m)\b/i;
  var DATE = /\b(\d{1,2})\/(\d{1,2})\b/;

  function parseLine(line, today) {
    var rest = line.replace(/^\s*[-*•]+\s*/, "");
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
    // Title cleanup: filler lead-ins, "due"/"by", leftover punctuation and empty parentheses.
    rest = rest.replace(/^\s*(ok(ay)?\s*,?\s*(so)?\s*)?(i\s+)?(need to|have to|gotta|should|must)\s+/i, "")
      .replace(/\b(due|by|prob|probably|like|about)\s*$/i, " ")
      .replace(/\(\s*(due)?\s*\)/gi, " ")
      .replace(/\b(due|by)\b(?=\s*[,)]|\s*$)/gi, " ")
      .replace(/,?\s*\b(prob|probably)\s+(like\s+)?(?=[,\s]*$)/i, " ")
      .replace(/[!?]+/g, " ")
      .replace(/\s+[-—–,]+(\s+|$)/g, " ")
      .replace(/\s+/g, " ").trim()
      .replace(/[,\-—–\s]+$/, "")
      .replace(/\s+(due|by|prob|probably|like)$/i, "")
      .replace(/,?\s+(prob|probably)(\s+like)?$/i, "");
    item.title = rest.trim();
    return item;
  }

  function parse(text, today) {
    return String(text).split(/\r?\n/).filter(function (l) { return l.replace(/^\s*[-*•]+\s*/, "").trim(); })
      .map(function (l) { return parseLine(l, today); });
  }
  return { parse: parse };
})();
