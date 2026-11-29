// Progress and streak logic (issue #4, criterion C8). Plain JS, no DOM.
var Progress = (function () {
  // Consecutive days with >= 1 checked-off block, ending today -
  // or ending yesterday if nothing is checked off yet today.
  function computeStreak(daysWithCheckoff, today) {
    var set = {};
    daysWithCheckoff.forEach(function (d) { if (d <= today) set[d] = true; });
    var d = set[today] ? today : today - 1, n = 0;
    while (set[d]) { n++; d--; }
    return n;
  }
  // Percent of the task's scheduled minutes that are checked off.
  function taskProgress(blocks, done) {
    var total = 0, got = 0;
    blocks.forEach(function (b) { var m = b.end - b.start; total += m; if (done[b.id]) got += m; });
    return total ? Math.round(100 * got / total) : 0;
  }
  return { computeStreak: computeStreak, taskProgress: taskProgress };
})();
