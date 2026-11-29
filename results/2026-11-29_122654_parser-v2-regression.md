# Result: parser-v2-regression

- **Date:** 2026-11-29 12:26:54 PST
- **Commit tested:** `518c00b`
- **Solution files loaded:** app/scheduler.js app/progress.js app/braindump.js
- **Inputs:** tests/scenarios.js tests/baseline.js tests/streak_cases.js tests/braindumps.js tests/braindump_heldout.js (54 scheduler scenarios, 13 streak/progress cases, 3 brain dumps)
- **Grader:** tests/check.js run with macOS JavaScriptCore (`jsc`)
- **Command:** `bash tests/run.sh parser-v2-regression`

## Raw output
```
=== Scheduler: 54 scenarios (4 hand-written + 50 seeded random) ===
C1 Feasible
    result:   planner: 54/54 scenarios with 0 violations
              baseline: 54/54
    standard: 0 violations in 100% of scenarios
    => PASS
C2 Complete or honest
    result:   planner: 54/54 scenarios fully correct; 21/312 tasks flagged at risk
              baseline: 54/54; 1/312 flagged
    standard: 100% of tasks fully scheduled or correctly flagged
    => PASS
C3 Overload caught, no false alarms
    result:   planner: 4/4 hand-written scenarios correct
              baseline: 3/4
    standard: 100% of overload scenarios flagged
    => PASS
C4 Spread, not crammed
    result:   planner: 186/194 eligible tasks on >=2 days (95.9%)
              baseline: 73/194 (37.6%)
    standard: >= 90% and better than baseline
    => PASS
C5 Sustainable days
    result:   planner: 54/54 scenarios within daily max
              baseline: 4/54
    standard: never above daily max (240 min) in 100% of scenarios
    => PASS
C6 Focus-sized blocks
    result:   planner: 54/54 scenarios all blocks 25-60 (one 15-24 leftover allowed)
              baseline: 0/54
    standard: 100% of blocks in range
    => PASS
C7 Starts early
    result:   planner median first-block position: 0.290 of available time
              baseline: 0.942
    standard: median < 0.5 (first half) and earlier than baseline
    => PASS
C12 Even load (added issue #6)
    result:   planner: 34/44 feasible scenarios balanced (77.3%); realistic_week peak 160 min vs mean 129 ok
      random_2: peak 175 min vs mean 101
      random_4: peak 165 min vs mean 108
      random_11: peak 195 min vs mean 106
      random_14: peak 170 min vs mean 108
      random_22: peak 165 min vs mean 96
      ... 5 more
              baseline: 1/53 (1.9%)
    standard: peak day <= max(1.5 x mean over workable days, 120 min) in >= 90% of feasible scenarios, and realistic_week passes
    => FAIL
C10 Fast (scheduler part)
    result:   average 0.1 ms over 20 runs, 10 tasks
    standard: < 200 ms (planning-time vs paper part is a person-graded test, see results/)
    => PASS
info: spec rule 2.4 '10-min break between blocks' - same-day gaps under 10 min: planner 0, baseline 110 (no standard; informational)

=== C8 progress & streak ===
C8 Motivation features correct
    result:   13/13 cases correct
    standard: 100% of cases
    => PASS

=== C9 brain dump ===
C9 Brain dump saves typing
    result:   51/51 fields correct (100.0%)
    standard: >= 80% of fields correct
    => PASS

=== C9 held-out (written by Alexa) ===
  parser output: [{"title":"scedule meeting w doctor at sopme point","dueDay":0,"estimate":null},{"title":"finish ai lab","dueDay":5,"estimate":null},{"title":"edit classed","dueDay":0,"estimate":null},{"title":"do concept map","dueDay":0,"estimate":null}]
C9-alexa_heldout_1(seen) Brain dump - SEEN before fix, not held-out evidence
    result:   10/12 fields correct (83.3%)
      #1 title 'scedule meeting w doctor at sopme point' vs 'schedule meeting w doctor'
      #3 title 'edit classed' vs 'edit classes'
    standard: >= 80% of fields correct (same rule as C9)
    => PASS

=== SUMMARY ===
C1 PASS
C2 PASS
C3 PASS
C4 PASS
C5 PASS
C6 PASS
C7 PASS
C12 FAIL
C10 PASS
C8 PASS
C9 PASS
C9-alexa_heldout_1(seen) PASS
```
