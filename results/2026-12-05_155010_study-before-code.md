# Result: study-before-code

- **Date:** 2026-12-05 15:50:10 CST
- **Commit tested:** `717a9f6` (with uncommitted changes in app/ or tests/)
- **Solution files loaded:** app/scheduler.js app/progress.js app/braindump.js app/learning.js
- **Inputs:** tests/scenarios.js tests/baseline.js tests/streak_cases.js tests/braindumps.js tests/braindump_heldout.js tests/learning_cases.js tests/study_cases.js (54 scheduler scenarios, 13 streak/progress cases, 3 brain dumps)
- **Grader:** tests/check.js run with macOS JavaScriptCore (`jsc`)
- **Command:** `bash tests/run.sh study-before-code`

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
  parser output: [{"title":"study for hod test like and tmro. send email to micro teacher today","dueDay":0,"estimate":120},{"title":"study for phys test test on","dueDay":5,"estimate":null}]
C9-alexa_heldout_2 Brain dump - held-out
    result:   3/12 fields correct (25.0%)
      2 items, expected 4
      #1 title 'study for hod test like and tmro. send email to micro teacher today' vs 'study for hod test'
      #2 dueDay 5 vs 1
      #2 estimate null vs 120
      #3 title 'undefined' vs 'send email to micro teacher'
      #3 dueDay undefined vs 0
      #3 estimate undefined vs null
      #4 title 'undefined' vs 'study for phys test'
      #4 dueDay undefined vs 5
      #4 estimate undefined vs null
    standard: >= 80% of fields correct (same rule as C9)
    => FAIL

=== C13-C15 learn real time ===
C13 Learns real time
    result:   simulated students (n=40): mean error learned 15.6% vs fixed x1.25 22.8% (ratio 0.68); learned better for 38/40
              no-harm students (true bias x1.25, n=5): learned 12.1% vs fixed 11.0% (ratio 1.10)
    standard: ratio <= 0.75 AND better for >= 80% of students AND no-harm ratio <= 1.15
    => PASS
C14 Explainable (and buffer rule correct)
    result:   8/8 cases
    standard: 100% of cases
    => PASS
C15 Timer accurate
    result:   8/8 cases
    standard: 100% of cases
    => PASS

=== C16 study mode ===
C16 Study mode
    result:   study scenarios 0/7 (13 tasks checked)
      'alexa_physics_real_use': phys: shortfall reported 0, missing 150; phys: expected full plan, missing 150
      'morning_test_no_study_on_test_day': chem: shortfall reported 0, missing 180; chem: expected full plan, missing 180
      'long_daily_session_split': hod: shortfall reported 0, missing 360; hod: expected full plan, missing 360
      'late_now_today_ineligible': bio: shortfall reported 0, missing 90; bio: expected full plan, missing 90
      'fully_busy_day_flagged': econ: shortfall reported 0, missing 160; expected a flag, none given
      ... 2 more
              study history ignored by learning: 0/2
      'only study history -> default': got {"buffer":2.13,"source":"class","n":3,"cls":"phys","median":3}, expected {"buffer":1.25,"source":"default","n":0}
      'study entries skipped, assignments counted': got {"buffer":1.48,"source":"class","n":4,"cls":"bio","median":1.65}, expected {"buffer":1.43,"source":"class","n":3}
    standard: 100% of study cases; C1-C15 still pass
    => FAIL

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
C9-alexa_heldout_2 FAIL
C13 PASS
C14 PASS
C15 PASS
C16 FAIL
```
