// Learn each student's real time (issue #9, SPEC 2.7, criteria C13-C15).
// Plain JS, no DOM, no network.

// Timer: Start / Pause / Stop (Alexa's design). State is a list of timestamped
// events, so it survives a page reload.
var Timer = (function () {
  function sessions(events, now) {
    var total = 0, openAt = null;
    events.forEach(function (e) {
      if (e.type === "start") { if (openAt === null) openAt = e.t; }
      else if (e.type === "pause" || e.type === "stop") { if (openAt !== null) { total += e.t - openAt; openAt = null; } }
    });
    return { ms: total + (openAt !== null ? Math.max(0, now - openAt) : 0), running: openAt !== null };
  }
  return {
    elapsedMinutes: function (events, now) { return Math.round(sessions(events, now).ms / 60000); },
    isRunning: function (events) { return sessions(events, 0).running; }
  };
})();

// Learning: personal planning-fallacy buffer per class.
var Learning = (function () {
  var MIN_TASKS = 3, WINDOW = 5, LOW = 1.0, HIGH = 2.5;

  function median(a) {
    var s = a.slice().sort(function (x, y) { return x - y; }), m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function ratios(list) { return list.slice(-WINDOW).map(function (h) { return h.actual / h.estimate; }); }

  // history: [{cls, estimate, actual}] oldest first.
  function bufferFor(history, cls, defaultBuffer) {
    var valid = history.filter(function (h) { return h.estimate > 0 && h.actual > 0; });
    var mine = valid.filter(function (h) { return (h.cls || "") === (cls || ""); });
    var used, source;
    if (cls && mine.length >= MIN_TASKS) { used = ratios(mine); source = "class"; }
    else if (valid.length >= MIN_TASKS) { used = ratios(valid); source = "all"; }
    else return { buffer: defaultBuffer, source: "default", n: 0, cls: cls || "" };
    var b = Math.min(HIGH, Math.max(LOW, median(used)));
    return { buffer: Math.round(b * 100) / 100, source: source, n: used.length, cls: cls || "" };
  }

  function fmt(b) { return String(Math.round(b * 100) / 100); }

  function explain(r) {
    if (r.source === "class") return "×" + fmt(r.buffer) + ": your last " + r.n + " " + r.cls + " tasks took about " + fmt(r.buffer) + "× your estimate (middle value)";
    if (r.source === "all") return "×" + fmt(r.buffer) + ": based on your last " + r.n + " tasks across all classes (not enough " + (r.cls || "unlabeled") + " tasks timed yet)";
    return "×" + fmt(r.buffer) + ": default starting buffer (time at least 3 tasks so the planner can learn yours)";
  }

  return { bufferFor: bufferFor, explain: explain };
})();
