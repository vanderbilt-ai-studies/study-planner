// Test scenarios for the scheduler (issue #2).
// Time is in absolute minutes. Day 0 = Sunday 2026-11-29, 00:00 local.
// day d, hour h, minute m  ->  d*1440 + h*60 + m
function T(d, h, m) { return d * 1440 + h * 60 + (m || 0); }

var DEFAULT_SETTINGS = {
  buffer: 1.25,      // decision log #1
  dailyMax: 240,     // decision log #2
  minBlock: 25, maxBlock: 60, minLeftover: 15, breakMin: 10
};
var WINDOW = { start: 9 * 60, end: 22 * 60 };

function weekly(days, h1, m1, h2, m2, horizon) {
  // repeat a busy event on given weekdays (0=Sun) for `horizon` days
  var out = [];
  for (var d = 0; d < horizon; d++) {
    if (days.indexOf(d % 7) >= 0) out.push({ start: T(d, h1, m1), end: T(d, h2, m2) });
  }
  return out;
}

var SCENARIOS = [];

// A realistic week for me: classes MWF + TTh, job Tue/Thu evenings, practice Mon/Wed.
SCENARIOS.push({
  name: "realistic_week",
  expectOverload: false,
  input: {
    now: T(0, 10), window: WINDOW, settings: DEFAULT_SETTINGS,
    busy: [].concat(
      weekly([1, 3, 5], 10, 0, 11, 50, 10),   // MWF classes
      weekly([2, 4], 13, 0, 14, 15, 10),      // TTh class
      weekly([2, 4], 17, 0, 20, 0, 10),       // job
      weekly([1, 3], 18, 0, 19, 30, 10)       // practice
    ),
    tasks: [
      { id: "bio",   title: "Bio lab report",       due: T(4, 23, 59), estimate: 180 },
      { id: "chem",  title: "Study for chem quiz",   due: T(3, 10, 0),  estimate: 120 },
      { id: "hod",   title: "HOD reading response",  due: T(2, 23, 59), estimate: 60 },
      { id: "econ",  title: "Econ problem set",      due: T(5, 17, 0),  estimate: 150 },
      { id: "essay", title: "Essay draft",           due: T(8, 9, 0),   estimate: 300 },
      { id: "email", title: "Email professor",       due: T(1, 12, 0),  estimate: 10 }
    ]
  }
});

// Light week: lots of time, few tasks.
SCENARIOS.push({
  name: "light_week",
  expectOverload: false,
  input: {
    now: T(0, 9), window: WINDOW, settings: DEFAULT_SETTINGS,
    busy: weekly([1, 3, 5], 10, 0, 11, 50, 10),
    tasks: [
      { id: "read",  title: "Read chapter 5",   due: T(3, 23, 59), estimate: 90 },
      { id: "paper", title: "Research paper",   due: T(7, 23, 59), estimate: 240 },
      { id: "ps",    title: "Problem set",      due: T(5, 12, 0),  estimate: 120 }
    ]
  }
});

// Overloaded: far more work than available hours. Must warn (C3).
SCENARIOS.push({
  name: "overloaded_week",
  expectOverload: true,
  input: {
    now: T(0, 9), window: WINDOW, settings: DEFAULT_SETTINGS,
    busy: [],
    tasks: [
      { id: "a", title: "Final project",    due: T(2, 9, 0), estimate: 300 },
      { id: "b", title: "Lab writeup",      due: T(2, 9, 0), estimate: 300 },
      { id: "c", title: "Essay",            due: T(2, 9, 0), estimate: 300 },
      { id: "d", title: "Study for exam",   due: T(2, 9, 0), estimate: 300 },
      { id: "e", title: "Group slides",     due: T(2, 9, 0), estimate: 300 }
    ]
  }
});

// Big task due tomorrow morning: cannot fit within daily max. Must warn.
SCENARIOS.push({
  name: "due_tomorrow",
  expectOverload: true,
  input: {
    now: T(0, 10), window: WINDOW, settings: DEFAULT_SETTINGS,
    busy: [],
    tasks: [ { id: "big", title: "Take-home exam prep", due: T(1, 12, 0), estimate: 360 } ]
  }
});

// 50 seeded random weeks (stress test). Overload status unknown in advance,
// so C3 is not applied; C2 (complete OR honest warning) still is.
function makeRandom(seed) {
  var s = seed;
  function rnd() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
  function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  var busy = [];
  for (var d = 0; d < 10; d++) {
    var n = ri(0, 3);
    for (var k = 0; k < n; k++) {
      var st = ri(9 * 12, 20 * 12) * 5; var len = ri(6, 36) * 5;
      busy.push({ start: d * 1440 + st, end: d * 1440 + Math.min(st + len, 22 * 60) });
    }
  }
  var tasks = []; var nt = ri(2, 10);
  for (var i = 0; i < nt; i++) {
    tasks.push({ id: "t" + i, title: "Task " + i, due: T(ri(1, 9), ri(9, 23), ri(0, 11) * 5), estimate: ri(1, 60) * 5 });
  }
  return { name: "random_" + seed, expectOverload: null, input: {
    now: T(0, ri(8, 14)), window: WINDOW, settings: DEFAULT_SETTINGS, busy: busy, tasks: tasks } };
}
for (var seed = 1; seed <= 50; seed++) SCENARIOS.push(makeRandom(seed));

// Speed scenario for C10: 10 tasks, busy week.
var SPEED_SCENARIO = makeRandom(9999);
(function () {
  var extra = makeRandom(8888).input.tasks.concat(makeRandom(7777).input.tasks);
  var t = SPEED_SCENARIO.input.tasks;
  for (var i = 0; t.length < 10; i++) { var x = extra[i]; t.push({ id: "x" + i, title: x.title, due: x.due, estimate: x.estimate }); }
  SPEED_SCENARIO.input.tasks = t.slice(0, 10);
  SPEED_SCENARIO.name = "speed_10_tasks";
})();
