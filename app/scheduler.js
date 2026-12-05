// Scheduler core (issue #3). Plain JS, no DOM, no network.
// Time is in absolute minutes; day d starts at d*1440.
//
// schedule(input) -> { blocks: [{taskId, start, end}], atRisk: [{taskId, shortfall}] }
// input = { now, window: {start, end} (minutes of day), busy: [{start, end}],
//           tasks: [{id, title, due, estimate}  or  {id, title, due, kind: "study", perDay}],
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
      // #10: "study for a test" = the same minutes every day until the test. No estimate, no buffer.
      if (task.kind === "study") {
        var pieces = splitEven(task.perDay, s), missing = 0;
        for (var sd = Math.max(dayOf(input.now), dayOf(task.from || 0)); sd <= dayOf(task.due); sd++) { // from: page skips today if today's study is done
          var span = Math.min(task.due, sd * 1440 + input.window.end) - Math.max(input.now, sd * 1440 + input.window.start);
          if (span < task.perDay + s.breakMin * (pieces.length - 1)) continue; // no room at all today (e.g. test this morning)
          pieces.forEach(function (len) {
            var st = earliestInDay(sd, len, task);
            if (st >= 0) place(task, len, st); else missing += len;
          });
        }
        if (missing > 0) atRisk.push({ taskId: task.id, shortfall: missing });
        return;
      }
      // #9: a task may carry its own learned buffer; otherwise the global one (unchanged default behavior).
      var need = paddedMinutes(task.estimate, task.buffer || s.buffer), remaining = need, perDay = {};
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

    // Pass 3 (v3, issue #6): level the load. Repeatedly move a block off the
    // heaviest day to a lighter day when that lowers the peak and every rule
    // (deadline, window, busy, breaks, daily max) still holds.
    var taskById = {}; input.tasks.forEach(function (t) { taskById[t.id] = t; });
    function daysOfTask(id) { var o = {}; blocks.forEach(function (b) { if (b.taskId === id) o[dayOf(b.start)] = 1; }); return Object.keys(o).length; }
    for (var iter = 0; iter < 500; iter++) {
      var dayKeys = Object.keys(load).map(Number).filter(function (d) { return load[d] > 0; });
      if (!dayKeys.length) break;
      dayKeys.sort(function (a, b) { return load[b] - load[a]; });
      var peakDay = dayKeys[0], peak = load[peakDay], moved = false;
      var onPeak = blocks.filter(function (b) { return dayOf(b.start) === peakDay && taskById[b.taskId].kind !== "study"; }); // #10: study blocks stay on their day
      onPeak.sort(function (a, b) { return (b.end - b.start) - (a.end - a.start); });
      for (var k = 0; k < onPeak.length && !moved; k++) {
        var blk = onPeak[k], len = blk.end - blk.start, task = taskById[blk.taskId];
        var spreadBefore = daysOfTask(blk.taskId);
        var idx = blocks.indexOf(blk); blocks.splice(idx, 1); load[peakDay] -= len;
        var targets = [];
        for (var d = dayOf(input.now); d <= dayOf(task.due); d++) if (d !== peakDay && (load[d] || 0) + len < peak) targets.push(d);
        targets.sort(function (a, b) { return ((load[a] || 0) - (load[b] || 0)) || (a - b); });
        for (var q = 0; q < targets.length && !moved; q++) {
          var t = earliestInDay(targets[q], len, task);
          if (t >= 0) {
            place(task, len, t);
            if (spreadBefore >= 2 && daysOfTask(blk.taskId) < 2) { blocks.pop(); load[targets[q]] -= len; continue; }
            moved = true;
          }
        }
        if (!moved) { blocks.splice(idx, 0, blk); load[peakDay] += len; }
      }
      if (!moved) break;
    }
    blocks.sort(function (a, b) { return a.start - b.start; });
    return { blocks: blocks, atRisk: atRisk };
  }

  return { schedule: schedule, paddedMinutes: paddedMinutes };
})();
