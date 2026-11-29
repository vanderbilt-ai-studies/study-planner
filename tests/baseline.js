// Baseline (issue #2): the "night-before" approach most students use today.
// Each task's work goes into the LATEST free time before its deadline, in one
// continuous sitting where possible, with no daily cap. It still avoids busy
// events and stays in the work window, so it is a fair (feasible) baseline.
// It gets the same padded minutes as the planner, so the comparison isolates
// WHEN work is scheduled, not how much.
function baselinePadded(est, buffer) { return Math.ceil(est * buffer / 5) * 5; }

function crammingBaseline(input) {
  var STEP = 5, taken = {}, blocks = [], atRisk = [];
  function free(t) {
    var mod = ((t % 1440) + 1440) % 1440;
    if (mod < input.window.start || mod + STEP > input.window.end) return false;
    if (taken[t]) return false;
    for (var i = 0; i < input.busy.length; i++) {
      var b = input.busy[i]; if (t < b.end && t + STEP > b.start) return false;
    }
    return true;
  }
  var tasks = input.tasks.slice().sort(function (a, b) { return a.due - b.due; });
  tasks.forEach(function (task) {
    var need = baselinePadded(task.estimate, input.settings.buffer), slots = [];
    var t = Math.floor(task.due / STEP) * STEP - STEP;
    while (need > 0 && t >= input.now) {
      if (free(t)) { slots.push(t); taken[t] = true; need -= STEP; }
      t -= STEP;
    }
    slots.sort(function (a, b) { return a - b; });
    for (var i = 0; i < slots.length; i++) {
      var last = blocks[blocks.length - 1];
      if (last && last.taskId === task.id && last.end === slots[i]) last.end += STEP;
      else blocks.push({ taskId: task.id, start: slots[i], end: slots[i] + STEP });
    }
    if (need > 0) atRisk.push({ taskId: task.id, shortfall: need });
  });
  return { blocks: blocks, atRisk: atRisk };
}
