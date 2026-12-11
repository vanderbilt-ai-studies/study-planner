// Learn each student's real time (issue #9, SPEC 2.7, criteria C13-C15).
// Plain JS, no DOM, no network.

// Timer: Start / Pause / Stop (Alexa's design). State is a list of timestamped
// events, so it survives a page reload.
var Timer = (function () {
  function sessions(events, now) {
    var total = 0, openAt = null, longest = 0;
    events.forEach(function (e) {
      if (e.type === "start") { if (openAt === null) openAt = e.t; }
      else if (e.type === "pause" || e.type === "stop") { if (openAt !== null) { total += e.t - openAt; longest = Math.max(longest, e.t - openAt); openAt = null; } }
    });
    var open = openAt !== null ? Math.max(0, now - openAt) : 0;
    return { ms: total + open, running: openAt !== null, longest: Math.max(longest, open) };
  }
  return {
    elapsedMinutes: function (events, now) { return Math.round(sessions(events, now).ms / 60000); },
    isRunning: function (events) { return sessions(events, 0).running; },
    // #11 (real use): one very long session usually means the timer was left on.
    longestSessionMinutes: function (events, now) { return Math.round(sessions(events, now).longest / 60000); }
  };
})();

// Learning: personal planning-fallacy buffer per class.
var Learning = (function () {
  var MIN_TASKS = 3, WINDOW = 5, LOW = 1.0, HIGH = 2.5, PRIOR = 3;

  function median(a) {
    var s = a.slice().sort(function (x, y) { return x - y; }), m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function ratios(list) { return list.slice(-WINDOW).map(function (h) { return h.actual / h.estimate; }); }

  // history: [{cls, estimate, actual}] oldest first.
  function bufferFor(history, cls, defaultBuffer) {
    // #10: study sessions have no real estimate, so they never change the buffer (Alexa's decision).
    var valid = history.filter(function (h) { return h.kind !== "study" && h.estimate > 0 && h.actual > 0; });
    var mine = valid.filter(function (h) { return (h.cls || "") === (cls || ""); });
    var used, source;
    if (cls && mine.length >= MIN_TASKS) { used = ratios(mine); source = "class"; }
    else if (valid.length >= MIN_TASKS) { used = ratios(valid); source = "all"; }
    else return { buffer: defaultBuffer, source: "default", n: 0, cls: cls || "" };
    // v2 (Alexa's decision, #9): blend with the default, which counts as PRIOR tasks.
    // "The more you time, the more it trusts your data."
    var med = median(used), n = used.length;
    var b = Math.min(HIGH, Math.max(LOW, (n * med + PRIOR * defaultBuffer) / (n + PRIOR)));
    return { buffer: round2(b), source: source, n: n, cls: cls || "", median: round2(med) };
  }

  function round2(x) { return Math.round((x + 1e-9) * 100) / 100; }
  function fmt(b) { return String(round2(b)); }

  function explain(r) {
    if (r.source === "class") return "×" + fmt(r.buffer) + ": your last " + r.n + " " + r.cls + " tasks took about " + fmt(r.median) + "× your estimate; blended with the ×1.25 start (trusts you more as you time more)";
    if (r.source === "all") return "×" + fmt(r.buffer) + ": your last " + r.n + " tasks across all classes took about " + fmt(r.median) + "× your estimate (not enough " + (r.cls || "unlabeled") + " tasks timed yet); blended with the ×1.25 start";
    return "×" + fmt(r.buffer) + ": default starting buffer (time at least 3 tasks so the planner can learn yours)";
  }

  return { bufferFor: bufferFor, explain: explain };
})();
