// C13 / C14 cases (issue #9), written BEFORE app/learning.js exists.
//
// Contract for app code:
//   Learning.bufferFor(history, cls, defaultBuffer) -> {buffer, source, n, cls}
//     history: [{cls, estimate, actual}] oldest first (minutes)
//     source: "class" | "all" | "default"; n = number of tasks the median used
//     m = median(actual/estimate) of last 5 in same class if >= 3 there,
//         else of last 5 overall if >= 3; if neither, buffer = defaultBuffer.
//     v2 (Alexa's decision, #9): buffer = (n*m + 3*defaultBuffer) / (n + 3)
//         -- the default counts as 3 tasks; then clamped to [1.0, 2.5],
//         rounded to 2 decimals. Expected values below were recomputed by hand
//         (independent Python check) for this rule; the C13 standard is unchanged.
//   Learning.explain(result) -> string that contains the buffer (2 decimals,
//     trailing zeros trimmed, e.g. "1.6"), n (when not default), and the class
//     name, or "all classes", or "default".

function H(cls, ratios) { return ratios.map(function (r) { return { cls: cls, estimate: 100, actual: Math.round(100 * r) }; }); }

var BUFFER_CASES = [
  { name: "no history -> default", history: [], cls: "bio", expect: { buffer: 1.25, source: "default", n: 0 } },
  { name: "only 2 tasks -> default", history: H("bio", [2, 2]), cls: "bio", expect: { buffer: 1.25, source: "default", n: 0 } },
  { name: "3 bio tasks -> class median", history: H("bio", [1.5, 1.6, 1.7]), cls: "bio", expect: { buffer: 1.43, source: "class", n: 3 } },
  { name: "1 bio + 3 econ -> all-classes median", history: H("econ", [1.1, 1.2, 1.0]).concat(H("bio", [2.0])), cls: "bio", expect: { buffer: 1.19, source: "all", n: 4 } },
  { name: "high (blend keeps it under the 2.5 cap)", history: H("hod", [3, 3.5, 4]), cls: "hod", expect: { buffer: 2.38, source: "class", n: 3 } },
  { name: "clamped low", history: H("hod", [0.5, 0.6, 0.7]), cls: "hod", expect: { buffer: 1.0, source: "class", n: 3 } },
  { name: "only last 5 count", history: H("bio", [3, 3, 3, 1.2, 1.2, 1.2, 1.2, 1.2]), cls: "bio", expect: { buffer: 1.22, source: "class", n: 5 } },
  { name: "one outlier ignored by median", history: H("bio", [1.3, 1.3, 5, 1.3, 1.3]), cls: "bio", expect: { buffer: 1.28, source: "class", n: 5 } }
];

// Simulated students for C13. Each has a hidden underestimation per class
// (x0.9 - x2.0, SPEC assumption A5) and +/-20% noise on every task.
function makeStudents(count, seed, fixedBias) {
  var s = seed;
  function rnd() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
  var classes = ["bio", "econ", "hod"], out = [];
  for (var k = 0; k < count; k++) {
    var bias = {};
    classes.forEach(function (c) { bias[c] = fixedBias || (0.9 + rnd() * 1.1); });
    var tasks = [];
    for (var i = 0; i < 20; i++) {
      var c = classes[Math.floor(rnd() * 3)], est = (6 + Math.floor(rnd() * 55)) * 5;
      var noise = fixedBias ? 1 + (rnd() - 0.5) * 0.4 : 0.8 + rnd() * 0.4;
      tasks.push({ cls: c, estimate: est, actual: Math.round(est * bias[c] * noise) });
    }
    out.push({ name: (fixedBias ? "noharm_" : "student_") + k, bias: bias, tasks: tasks });
  }
  return out;
}
var SIM_STUDENTS = makeStudents(40, 4242, null);
var NOHARM_STUDENTS = makeStudents(5, 777, 1.25);

// C15 timer cases (Alexa's Start/Pause/Stop design, #9 comment).
// Contract: Timer.elapsedMinutes(events, nowMs) -> whole minutes (rounded)
//   events: [{type: "start"|"pause"|"stop", t: ms}] in time order.
//   "start" begins a session (ignored if already running; also how you resume);
//   "pause"/"stop" end the running session (ignored if not running);
//   a session still running counts up to nowMs.
// Timer.isRunning(events) -> true if a session is open.
var MIN = 60000;
var TIMER_CASES = [
  { name: "one session", events: [{ type: "start", t: 0 }, { type: "stop", t: 45 * MIN }], now: 99 * MIN, expect: 45, running: false },
  { name: "pause then resume", events: [{ type: "start", t: 0 }, { type: "pause", t: 20 * MIN }, { type: "start", t: 30 * MIN }, { type: "stop", t: 55 * MIN }], now: 99 * MIN, expect: 45, running: false },
  { name: "still running counts to now", events: [{ type: "start", t: 0 }], now: 12 * MIN, expect: 12, running: true },
  { name: "paused, never stopped", events: [{ type: "start", t: 0 }, { type: "pause", t: 10 * MIN }], now: 60 * MIN, expect: 10, running: false },
  { name: "double start ignored", events: [{ type: "start", t: 0 }, { type: "start", t: 5 * MIN }, { type: "stop", t: 30 * MIN }], now: 99 * MIN, expect: 30, running: false },
  { name: "stop without start ignored", events: [{ type: "stop", t: 5 * MIN }, { type: "start", t: 10 * MIN }, { type: "stop", t: 25 * MIN }], now: 99 * MIN, expect: 15, running: false },
  { name: "several days of sessions", events: [{ type: "start", t: 0 }, { type: "stop", t: 50 * MIN }, { type: "start", t: 1440 * MIN }, { type: "pause", t: 1470 * MIN }, { type: "start", t: 1475 * MIN }, { type: "stop", t: 1500 * MIN }], now: 3000 * MIN, expect: 105, running: false },
  { name: "no events", events: [], now: 10 * MIN, expect: 0, running: false }
];

// C17 runaway-timer cases (issue #11, found in real use: ai lab timed 1279 min for a 3 h task).
// Contract: Timer.longestSessionMinutes(events, nowMs) -> whole minutes (rounded) of the longest
//   single session (start -> pause/stop, or start -> now if still running). Same event rules as C15.
//   The page treats a session over 240 min as "probably left running".
var LONGEST_CASES = [
  { name: "no events", events: [], now: 10 * MIN, expect: 0 },
  { name: "one session", events: [{ type: "start", t: 0 }, { type: "stop", t: 45 * MIN }], now: 99 * MIN, expect: 45 },
  { name: "longest of several", events: [{ type: "start", t: 0 }, { type: "pause", t: 20 * MIN }, { type: "start", t: 30 * MIN }, { type: "stop", t: 80 * MIN }], now: 99 * MIN, expect: 50 },
  { name: "left running overnight (real use)", events: [{ type: "start", t: 0 }, { type: "pause", t: 40 * MIN }, { type: "start", t: 60 * MIN }], now: (60 + 1239) * MIN, expect: 1239 },
  { name: "stopped after 21 h", events: [{ type: "start", t: 0 }, { type: "stop", t: 1279 * MIN }], now: 2000 * MIN, expect: 1279 },
  { name: "double start ignored", events: [{ type: "start", t: 0 }, { type: "start", t: 5 * MIN }, { type: "stop", t: 30 * MIN }], now: 99 * MIN, expect: 30 }
];
