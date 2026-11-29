// C8 cases (issue #2). Contract for app code:
//   Progress.computeStreak(daysWithCheckoff: int[], today: int) -> int
//     consecutive days with >=1 checked-off block, ending today; if nothing is
//     checked off today yet, ending yesterday (streak not broken until a day is missed).
//   Progress.taskProgress(blocks: [{id,start,end}], done: {id:true}) -> int 0..100
//     percent of the task's scheduled MINUTES that are checked off, rounded; 0 if no blocks.
var STREAK_CASES = [
  { name: "no history",                     days: [],                 today: 10, expect: 0 },
  { name: "only today",                     days: [10],               today: 10, expect: 1 },
  { name: "three days ending today",        days: [8, 9, 10],         today: 10, expect: 3 },
  { name: "yesterday counts until missed",  days: [7, 8, 9],          today: 10, expect: 3 },
  { name: "gap resets",                     days: [5, 6, 8, 9, 10],   today: 10, expect: 3 },
  { name: "missed yesterday and today",     days: [6, 7, 8],          today: 10, expect: 0 },
  { name: "duplicates and unsorted",        days: [10, 9, 9, 10, 8],  today: 10, expect: 3 },
  { name: "future days ignored",            days: [9, 10, 11],        today: 10, expect: 2 }
];
var PROGRESS_CASES = [
  { name: "no blocks", blocks: [], done: {}, expect: 0 },
  { name: "none done", blocks: [{ id: "a", start: 0, end: 60 }], done: {}, expect: 0 },
  { name: "all done",  blocks: [{ id: "a", start: 0, end: 60 }], done: { a: true }, expect: 100 },
  { name: "weighted by minutes", blocks: [{ id: "a", start: 0, end: 60 }, { id: "b", start: 100, end: 130 }], done: { b: true }, expect: 33 },
  { name: "rounding", blocks: [{ id: "a", start: 0, end: 25 }, { id: "b", start: 30, end: 55 }, { id: "c", start: 60, end: 85 }], done: { a: true, b: true }, expect: 67 }
];
