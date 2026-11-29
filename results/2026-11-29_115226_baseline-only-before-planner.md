# Result: baseline-only-before-planner

- **Date:** 2026-11-29 11:52:26 PST
- **Commit tested:** `5997572`
- **Solution files loaded:** (none)
- **Inputs:** tests/scenarios.js tests/baseline.js tests/streak_cases.js tests/braindumps.js (54 scheduler scenarios, 13 streak/progress cases, 3 brain dumps)
- **Grader:** tests/check.js run with macOS JavaScriptCore (`jsc`)
- **Command:** `bash tests/run.sh baseline-only-before-planner`

## Raw output
```
=== Scheduler: 54 scenarios (4 hand-written + 50 seeded random) ===
C1 (scheduler)
    result:   no working Scheduler.schedule in app/scheduler.js
    standard: see SPEC
    => BLOCKED
C2 (scheduler)
    result:   no working Scheduler.schedule in app/scheduler.js
    standard: see SPEC
    => BLOCKED
C3 (scheduler)
    result:   no working Scheduler.schedule in app/scheduler.js
    standard: see SPEC
    => BLOCKED
C4 (scheduler)
    result:   no working Scheduler.schedule in app/scheduler.js
    standard: see SPEC
    => BLOCKED
C5 (scheduler)
    result:   no working Scheduler.schedule in app/scheduler.js
    standard: see SPEC
    => BLOCKED
C6 (scheduler)
    result:   no working Scheduler.schedule in app/scheduler.js
    standard: see SPEC
    => BLOCKED
C7 (scheduler)
    result:   no working Scheduler.schedule in app/scheduler.js
    standard: see SPEC
    => BLOCKED
C10 (scheduler)
    result:   no working Scheduler.schedule in app/scheduler.js
    standard: see SPEC
    => BLOCKED
baseline alone: C1 54/54 ok; C2 54/54; C3 3/4; C4 spread 37.6%; C5 4/54 within daily max; C6 0/54; C7 median start 0.942

=== C8 progress & streak ===
C8 Motivation features correct
    result:   no Progress object in app/
    standard: 100% of cases
    => BLOCKED

=== C9 brain dump ===
C9 Brain dump saves typing
    result:   no BrainDump object in app/ (stretch S1)
    standard: >= 80% of fields correct
    => BLOCKED

=== SUMMARY ===
C1 BLOCKED
C2 BLOCKED
C3 BLOCKED
C4 BLOCKED
C5 BLOCKED
C6 BLOCKED
C7 BLOCKED
C10 BLOCKED
C8 BLOCKED
C9 BLOCKED
```
