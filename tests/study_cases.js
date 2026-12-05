// C16 study-mode cases (issue #10), written BEFORE any study code exists.
// Uses T(), WINDOW, DEFAULT_SETTINGS, weekly() from tests/scenarios.js.
// Day 0 = Sunday 2026-11-29.
//
// Contract for app code:
//   A task may be { id, title, due, kind: "study", perDay: minutes } (no estimate).
//   Scheduler.schedule(...) gives it, on every ELIGIBLE day, exactly perDay
//   minutes of blocks (pieces 15-60 min, 10-min breaks, inside window, before due,
//   daily max respected). No buffer. Load leveling never moves a study block.
//   Eligible day d (from day of now to day of due): the free span
//     min(due, d*1440 + window.end) - max(now, d*1440 + window.start)
//   is at least perDay + breakMin * (pieces - 1), pieces = ceil(perDay / 60).
//   Ineligible days get no study minutes for that task.
//   If an eligible day gets less than perDay (busy, cap, other work), the task is
//   in atRisk with shortfall = sum over eligible days of (perDay - scheduled).
//   Assignments (no kind) behave as before: scheduled + shortfall = padded estimate.
//
//   Learning.bufferFor ignores history entries with kind: "study" (Alexa's decision, #10).

var STUDY_SCENARIOS = [
  {
    name: "alexa_physics_real_use", expectFull: false,
    note: "Real use 12/5: Sat 3 pm, AI lab (3 h) due tonight, study physics 30 min/day until Wed",
    // CORRECTED after study-v1 run (issue #10): this case first said expectFull: true, which was
    // impossible: AI lab = 225 padded min, + 30 study = 255 > the 240 daily max on Saturday.
    // The planner flagged exactly the 30 missing minutes, which is what C16 requires. Standard unchanged.
    input: { now: T(6, 15, 0), window: WINDOW, settings: DEFAULT_SETTINGS, busy: [],
      tasks: [
        { id: "ailab", title: "do ai lab", due: T(6, 23, 59), estimate: 180 },
        { id: "phys", title: "study for physics", due: T(10, 23, 59), kind: "study", perDay: 30 }
      ] }
  },
  {
    name: "morning_test_no_study_on_test_day", expectFull: true,
    input: { now: T(1, 10, 0), window: WINDOW, settings: DEFAULT_SETTINGS, busy: [],
      tasks: [{ id: "chem", title: "study chem", due: T(5, 9, 0), kind: "study", perDay: 45 }] }
  },
  {
    name: "long_daily_session_split", expectFull: true,
    input: { now: T(1, 9, 0), window: WINDOW, settings: DEFAULT_SETTINGS, busy: [],
      tasks: [{ id: "hod", title: "study hod", due: T(4, 23, 59), kind: "study", perDay: 90 }] }
  },
  {
    name: "late_now_today_ineligible", expectFull: true,
    input: { now: T(2, 21, 50), window: WINDOW, settings: DEFAULT_SETTINGS, busy: [],
      tasks: [{ id: "bio", title: "study bio", due: T(5, 23, 59), kind: "study", perDay: 30 }] }
  },
  {
    name: "fully_busy_day_flagged", expectFull: false,
    input: { now: T(1, 9, 0), window: WINDOW, settings: DEFAULT_SETTINGS,
      busy: [{ start: T(2, 9, 0), end: T(2, 22, 0) }],
      tasks: [{ id: "econ", title: "study econ", due: T(4, 23, 59), kind: "study", perDay: 40 }] }
  },
  {
    name: "two_study_tasks_tight_cap", expectFull: false,
    input: { now: T(1, 9, 0), window: WINDOW,
      settings: { buffer: 1.25, dailyMax: 60, minBlock: 25, maxBlock: 60, minLeftover: 15, breakMin: 10 }, busy: [],
      tasks: [
        { id: "s1", title: "study a", due: T(3, 23, 59), kind: "study", perDay: 45 },
        { id: "s2", title: "study b", due: T(3, 23, 59), kind: "study", perDay: 45 }
      ] }
  },
  {
    name: "realistic_week_plus_two_tests", expectFull: true,
    input: { now: T(0, 10, 0), window: WINDOW, settings: DEFAULT_SETTINGS,
      busy: [].concat(weekly([1, 3, 5], 10, 0, 11, 50, 10), weekly([2, 4], 13, 0, 14, 15, 10), weekly([2, 4], 17, 0, 20, 0, 10)),
      tasks: [
        { id: "bio", title: "Bio lab report", due: T(4, 23, 59), estimate: 180 },
        { id: "hodr", title: "HOD reading response", due: T(2, 23, 59), estimate: 60 },
        { id: "econ", title: "Econ problem set", due: T(5, 17, 0), estimate: 150 },
        { id: "physT", title: "study physics test", due: T(5, 9, 0), kind: "study", perDay: 30 },
        { id: "chemT", title: "study chem test", due: T(3, 12, 0), kind: "study", perDay: 45 }
      ] }
  }
];

// Study history must not move the learned buffer.
var STUDY_HISTORY_CASES = [
  { name: "only study history -> default", cls: "phys",
    history: [{ cls: "phys", kind: "study", estimate: 30, actual: 90 }, { cls: "phys", kind: "study", estimate: 30, actual: 90 }, { cls: "phys", kind: "study", estimate: 30, actual: 90 }],
    expect: { buffer: 1.25, source: "default", n: 0 } },
  { name: "study entries skipped, assignments counted", cls: "bio",
    history: [{ cls: "bio", estimate: 100, actual: 150 }, { cls: "bio", kind: "study", estimate: 30, actual: 120 }, { cls: "bio", estimate: 100, actual: 160 }, { cls: "bio", estimate: 100, actual: 170 }],
    expect: { buffer: 1.43, source: "class", n: 3 } }
];
