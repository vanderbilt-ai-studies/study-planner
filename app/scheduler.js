// Scheduler core (issue #3). Plain JS, no DOM, no network.
// Time is in absolute minutes; day d starts at d*1440.
//
// schedule(input) -> { blocks: [{taskId, start, end}], atRisk: [{taskId, shortfall}] }
// input = { now, window: {start, end} (minutes of day), busy: [{start, end}],
//           tasks: [{id, title, due, estimate}],
//           settings: {buffer, dailyMax, minBlock, maxBlock, minLeftover, breakMin} }
var Scheduler = (function () {
  var STEP = 5;

  function paddedMinutes(estimate, buffer) { return Math.ceil(estimate * buffer / STEP) * STEP; }

  // Split padded time into even, focus-sized blocks (25-60 min).
  function splitEven(total, s) {
    if (total < s.minBlock) return [total];
    var n = Math.ceil(total / s.maxBlock), units = total / STEP, base = Math.floor(units / n), extra = units - base * n, out = [];
    for (var i = 0; i < n; i++) out.push((base + (i < extra ? 1 : 0)) * STEP);
    return out;
  }

  function schedule(input) {
    var s = input.settings, blocks = [], atRisk = [], load = {};
    var dayOf = function (t) { return Math.floor(t / 1440); };

    function fits(start, len, task) {
      var end = start + len, d = dayOf(start);
      if (start < input.now || end > task.due) return false;
      if (start - d * 1440 < input.window.start || end - d * 1440 > input.window.end) return false;
      if ((load[d] || 0) + len > s.dailyMax) return false;
      for (var i = 0; i < input.busy.length; i++) { var b = input.busy[i]; if (start < b.end && end > b.start) return false; }
      for (var j = 0; j < blocks.length; j++) {
        var x = blocks[j];
        if (start < x.end + s.breakMin && end + s.breakMin > x.start) return false; // overlap or no break
      }
      return true;
    }
    function earliestInDay(d, len, task) {
      var from = Math.max(input.now, d * 1440 + input.window.start);
      from = Math.ceil(from / STEP) * STEP;
      var to = Math.min(task.due, d * 1440 + input.window.end) - len;
      for (var t = from; t <= to; t += STEP) if (fits(t, len, task)) return t;
      return -1;
    }
    function place(task, len, start) {
      blocks.push({ taskId: task.id, start: start, end: start + len });
      load[dayOf(start)] = (load[dayOf(start)] || 0) + len;
    }

    var tasks = input.tasks.slice().sort(function (a, b) { return a.due - b.due; }); // earliest deadline first
    tasks.forEach(function (task) {
      var need = paddedMinutes(task.estimate, s.buffer), remaining = need, perDay = {};
      var firstDay = dayOf(input.now), lastDay = dayOf(task.due);
      // Pass 1: even blocks, spread one-per-day round robin.
      // v2 (issue #6): among those, prefer the LEAST-LOADED day (tie -> earliest),
      // so the daily cap is a limit, not a target.
      splitEven(need, s).forEach(function (len) {
        var days = [];
        for (var d = firstDay; d <= lastDay; d++) days.push(d);
        days.sort(function (a, b) { return ((perDay[a] || 0) - (perDay[b] || 0)) || ((load[a] || 0) - (load[b] || 0)) || (a - b); });
        for (var i = 0; i < days.length; i++) {
          var t = earliestInDay(days[i], len, task);
          if (t >= 0) { place(task, len, t); perDay[days[i]] = (perDay[days[i]] || 0) + 1; remaining -= len; return; }
        }
      });
      // Pass 2: squeeze leftover into any smaller gaps (>=25, plus one 15-24 leftover).
      var usedLeftover = false;
      while (remaining > 0) {
        var placed = false, maxLen = Math.min(remaining, s.maxBlock);
        var minLen = remaining < s.minBlock ? (usedLeftover ? s.minBlock : Math.max(s.minLeftover, Math.min(remaining, s.minBlock))) : s.minBlock;
        if (need < s.minBlock) minLen = need; // tiny task: one block of its full length
        for (var len = maxLen; len >= minLen && !placed; len -= STEP) {
          if (remaining - len > 0 && remaining - len < s.minLeftover && remaining - len < s.minBlock) continue; // avoid an unplaceable crumb
          for (var d = firstDay; d <= lastDay && !placed; d++) {
            var t = earliestInDay(d, len, task);
            if (t >= 0) { place(task, len, t); remaining -= len; placed = true; if (len < s.minBlock) usedLeftover = true; }
          }
        }
        if (!placed) break;
      }
      if (remaining > 0) atRisk.push({ taskId: task.id, shortfall: remaining });
    });
    blocks.sort(function (a, b) { return a.start - b.start; });
    return { blocks: blocks, atRisk: atRisk };
  }

  return { schedule: schedule, paddedMinutes: paddedMinutes };
})();
