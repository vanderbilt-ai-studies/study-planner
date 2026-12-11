// C9 brain dump cases (issue #2, stretch #5).
// Answer keys: drafted by the agent (Claude) in the style of student notes.
// Review by Alexa: DONE 2026-12-11. All 17 rows confirmed correct, no changes
// (incl. "next week" -> no due date, "by monday" -> Monday). Recorded in issue #2.
// Note: reviewed AFTER the parser was built and scored, so these keys are not held-out.
//
// Contract: BrainDump.parse(text, today) -> [{title, dueDay, estimate}]
//   today = {year, month (1-12), date, dow (0=Sun)}
//   dueDay = whole days after today (0 = today), or null if no clear due date
//   estimate = minutes, or null if none given
//   One item per non-empty line; bullets ("-", "*", "•") are not part of the title.
// Weekday names mean the NEXT such day after today. "next week" is too vague -> null.
var BD_TODAY = { year: 2026, month: 11, date: 29, dow: 0 }; // Sunday

var BRAINDUMPS = [
  { name: "dump1_tidy",
    text: "bio lab report due thurs 3h\nstudy for chem quiz wed ~2 hrs\nemail prof about extension\nHOD reading response tmrw 1h\necon pset due 12/4 2.5h",
    key: [
      { title: "bio lab report", dueDay: 4, estimate: 180 },
      { title: "study for chem quiz", dueDay: 3, estimate: 120 },
      { title: "email prof about extension", dueDay: null, estimate: null },
      { title: "HOD reading response", dueDay: 1, estimate: 60 },
      { title: "econ pset", dueDay: 5, estimate: 150 }
    ] },
  { name: "dump2_messy",
    text: "ok so i need to finish the essay draft by monday, prob like 5 hours\n- laundry\n- read ch 7 for psych (45 min) friday\ncall mom\n- group project slides tuesday 90m\n\n- register for spring classes TOMORROW!!",
    key: [
      { title: "finish the essay draft", dueDay: 1, estimate: 300 },
      { title: "laundry", dueDay: null, estimate: null },
      { title: "read ch 7 for psych", dueDay: 5, estimate: 45 },
      { title: "call mom", dueDay: null, estimate: null },
      { title: "group project slides", dueDay: 2, estimate: 90 },
      { title: "register for spring classes", dueDay: 1, estimate: null }
    ] },
  { name: "dump3_dates",
    text: "Stats hw 12/1 - 1.5 hours\nSpanish oral exam practice — Thursday, 30 mins\nlit essay outline (due 12/7) 2h\npick up package\nstudy for orgo midterm next week 6h\nreply to TA email tonight 10 min",
    key: [
      { title: "stats hw", dueDay: 2, estimate: 90 },
      { title: "spanish oral exam practice", dueDay: 4, estimate: 30 },
      { title: "lit essay outline", dueDay: 8, estimate: 120 },
      { title: "pick up package", dueDay: null, estimate: null },
      { title: "study for orgo midterm", dueDay: null, estimate: 360 },
      { title: "reply to TA email", dueDay: 0, estimate: 10 }
    ] }
];
