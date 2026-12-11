# SPEC: Study Planner

This is the working document the project runs on. Every revision is listed in the **Revision log** at the bottom with the issue or result that caused it.

## 1. User and need

**User:** A college student with 4–6 courses plus other commitments (clubs, job, practice). They usually know *what* is due but not *when* they will do it.

**Specific need:** Turn a list of assignments (with due dates) into a realistic plan of work blocks that fit the student's free time and finish before each deadline. Then make it rewarding to actually follow the plan.

**What success makes possible:** The student stops discovering the night before that an assignment needs 5 hours. Work is spread across days, and checking off blocks gives visible progress that keeps them going.

**Why this design (behavioral science, my expertise):**
| Idea | Design consequence |
|---|---|
| Planning fallacy: people underestimate task time | Estimates are padded by a visible buffer (default ×1.25) and the user sees it |
| Present bias: future deadlines feel less urgent | Big tasks are split into blocks that start *now*, not near the deadline |
| Implementation intentions: specific when/where plans raise follow-through | Every block has an exact day and time |
| Small wins / progress feedback | Check-off, progress bar per task, daily streak |

## 2. Intended behavior

1. **Add tasks**: title, course (optional), due date and time, estimated time (minutes or hours).
2. **Brain dump**: a free-text box. Each line becomes a draft task. The parser picks up a due day ("thurs", "Friday", "12/3", "tomorrow") and an estimate ("2h", "45m", "90 min") when present. The user reviews and edits drafts before adding them.
3. **Set availability**: daily work window (default 9:00–22:00), busy events (class, work, practice) with start and end times, maximum study minutes per day (default 240).
4. **Schedule**: the scheduler creates work blocks:
   - padded estimate = estimate × buffer (default 1.25), rounded up to 5 minutes;
   - blocks are 25–60 minutes (a final leftover block may be 15–24 minutes), with a 10-minute break between blocks;
   - earliest deadline first;
   - work for big tasks is spread across available days instead of crammed at the end;
   - no block overlaps a busy event or another block, and every block ends before its task's due time and inside the work window;
   - if a task cannot fit, it is **flagged as at risk with the number of minutes that did not fit**. It is never silently dropped.
5. **Do the work**: a "Today" view shows today's blocks. Checking off a block updates that task's progress bar. Completing all blocks completes the task.
6. **Streak**: the number of consecutive days (ending today, or yesterday if nothing is done yet today) on which at least one block was checked off.
7. **Learn real time** *(added 2026-12-05, issue #9, stretch S3)*: each task has an optional **class**. Each block in Today has a **timer: Start / Pause / Stop** *(Alexa's design, #9 comment)*. The real time for a task is the sum of its timed sessions; timer state is saved with timestamps, so it survives a reload. When all of a task's blocks are checked, it saves {class, estimate, actual}. If the task was never timed, the page asks for hours as a fallback (skipping is allowed). The planner takes the **median** of actual ÷ estimate over the last 5 finished tasks **in the same class** if there are at least 3; otherwise over the last 5 in **any** class if there are at least 3; otherwise it uses the default ×1.25. **v2 (Alexa's decision, #9):** that median is **blended** with the default, which counts as 3 tasks: buffer = (n × median + 3 × 1.25) ÷ (n + 3). "The more you time, the more it trusts your data." The result is clamped to ×1.0–×2.5. Each task shows a plain-language reason (e.g. "×1.6: your last 4 bio tasks took 1.6× your estimate").
8. **Two kinds of tasks** *(added 2026-12-05, issue #10, found in real use; Alexa's design)*: an **assignment** has an end and an estimate; it is scheduled and learned as in 2.4 and 2.7. **Study for a test** is open-ended: the user picks **minutes per day**, and the planner puts that much study time on **every day from today until the test** (pieces of at most 60 min with breaks). No estimate and no buffer. Load leveling never moves a study block to another day. A day with no room is flagged with the missing minutes. Timed study is shown ("studied X min") but **does not change the learned buffer** (Alexa's decision: there is no estimate to compare it with). Spacing study over days follows distributed-practice research. An assignment estimate over 12 h asks "Did you mean N minutes?" before it is added.

## 3. Inputs, sources, assumptions, environment

- **Inputs:** typed by the user. Nothing is imported automatically.
- **Sources:** behavioral science concepts above (see README *Sources*); test scenarios written by me from a realistic student week.
- **Assumptions (labeled as assumptions):**
  - A1. Default buffer of ×1.25 is a reasonable starting correction for the planning fallacy. *Assumption*, not measured on users. Configurable. Source check: Buehler, Griffin & Ross (1994) confirm students' completion-time predictions are too optimistic (direction), but the abstract gives no correction size, so the 1.25 value itself is still unsupported. **Update (issue #9):** the learned buffer replaces this guess once a student has logged 3+ tasks; ×1.25 remains the starting default.
  - A5. Simulated students (hidden per-class underestimation between ×0.9 and ×2.0, with ±20% noise per task) are a reasonable stand-in for real students when testing C13. *Assumption*: the range is loosely based on the planning-fallacy finding that predictions are too optimistic, not on measured data. Real use by Alexa is reported separately.
  - A2. 25–60 minute blocks fit how students focus. *Assumption* based on common focus-session practice, configurable.
  - A3. 240 minutes per day max is a sustainable default outside class. *Assumption*.
  - A4. The user's own time estimate is the starting point; the app does not invent estimates.
- **Environment:** a single web page that runs in a modern browser (Chrome/Safari). No install, no account, no server. Data stays in the browser's `localStorage`.

## 4. Boundaries: what it will NOT do

- It will not send any data to an outside service (no AI API, no analytics).
- It will not sync with Google Calendar in the core (stretch goal only).
- It will not move a block into the past or after a deadline to "make it fit".
- It will not hide an overloaded week: if the work does not fit, it says so.
- It will not judge the quality of the student's work, only whether planned time was done.

## 5. Evaluation (answers to the Nov 19 seven questions)

1. **Who is it for?** The college student described in section 1 (and me as a real user).
2. **What should it do?** Produce a feasible, spread-out plan of work blocks before deadlines, and make progress visible.
3. **What does a good result look like?** Every task has enough time scheduled, nothing overlaps, nothing is after a deadline, big tasks start early, no day is overloaded.
4. **What does good enough mean?** The standards in the table below.
5. **What will I look at and compare with?** The generated plans for realistic and randomized weeks, compared with a **baseline**: the "night-before" approach most students use today (work on each task in one sitting just before its deadline), implemented as `crammingBaseline()` and run on the same inputs.
6. **A result that looks good but isn't:** a full-looking calendar where blocks quietly overlap a class, end after the deadline, or a task simply got fewer minutes than needed with no warning.
7. **A score that could mislead me:** "100% of tasks scheduled" on easy weeks only. So tests include overloaded weeks where the right answer is a warning, and the score counts warnings as correct only when the shortfall is real.

### Criteria and standards

Criteria and standards are committed **before** any results exist.

| # | Criterion | Source | Measure | Standard (pass rule) | Grader |
|---|---|---|---|---|---|
| C1 | **Feasible**: plan can actually be followed | The thing itself | Blocks ending after due, outside window, or overlapping busy events/other blocks | 0 violations in 100% of test scenarios | Code |
| C2 | **Complete or honest**: every task gets its time, or a correct warning | User value (no surprises) | Scheduled minutes vs padded estimate; flagged shortfall | Each task is fully scheduled, OR flagged with shortfall that equals padded estimate minus scheduled minutes. 100% of tasks | Code |
| C3 | **Overload is caught**: impossible weeks are flagged, not hidden | User value | In scenarios built to be impossible, is at least one task flagged? | 100% of overload scenarios | Code |
| C4 | **Spread, not crammed** | Expert (present bias, spacing) | For tasks with ≥ 2 h padded work and ≥ 3 days available: number of distinct days with blocks | ≥ 2 days for ≥ 90% of such tasks, and better than the baseline | Code |
| C5 | **Sustainable days** | Expert / user well-being | Study minutes per day | Never above the daily max in 100% of scenarios | Code |
| C6 | **Focus-sized blocks** | Expert (focus) | Block length | 100% of blocks 25–60 min, except one leftover of 15–24 min per task (a task under 25 min in total gets one block of its full length) | Code |
| C7 | **Starts early** | Expert (present bias) | Hours between first block and deadline, as a share of available time | Median first block in the first half of the available time; baseline comparison reported | Code |
| C8 | **Motivation features are correct** | User value | Progress % and streak count on scripted check-off histories | 100% of streak/progress cases correct | Code |
| C9 | **Brain dump saves typing** | User value | Fields correctly extracted (title, due day, estimate) from 3 realistic dumps vs my hand-labeled answer key | ≥ 80% of fields correct | Code vs answer key labeled by me |
| C10 | **Fast** | User value (cost/speed) | Scheduler run time on a busy week (10 tasks); my time to plan a week in the app vs on paper | Scheduler < 200 ms; app planning time less than paper planning time | Code (timer) + Person (me, timed) |
| C11 | **Actually motivating** | User value | Do I follow more of the plan with streaks/check-offs? | *Cannot be measured in one day.* Recorded as an open question, not a pass | Person (future) |
| C12 | **Even load** *(added after v1, issue #6)* | Expert (depletion, task-switching cost) | Peak day minutes vs mean minutes per workable day, in plans with nothing at risk | Peak ≤ max(1.5 × mean, 120 min) in ≥ 90% of such scenarios, AND `realistic_week` passes | Code |
| C13 | **Learns real time** *(added before results, issue #9)* | Expert (planning fallacy, Buehler et al. 1994) + user value (plans that fit *me*) | Mean absolute % error of padded estimate vs actual time, tasks 6–20, on 40 seeded simulated students; baseline = fixed ×1.25 | Learned error ≤ 75% of fixed error (pooled) AND lower for ≥ 80% of students; no harm: for students whose true bias = ×1.25, learned error ≤ 1.15× fixed | Code |
| C14 | **Explainable** *(issue #9)* | User value (trust; Alexa must be able to explain it) | Reason text vs the buffer actually used | 100% of unit cases state the buffer used, the number of tasks, and the class (or "all classes" / "default") | Code |
| C15 | **Timer accurate** *(issue #9, Alexa's timer design)* | The thing itself (learning depends on it) | Minutes from scripted start/pause/resume/stop event lists | 100% of cases correct, including several sessions, pause without stop, a still-running timer, and duplicate presses | Code |
| C16 | **Study mode** *(added before code, issue #10)* | User value (studying has no fixed length; found in real use) + expert (distributed practice) | Study minutes per day and block placement in study scenarios; learning with study history | 100% of study cases: each day from today to the last day before the test gets exactly the chosen minutes (or the missing minutes are flagged), no buffer, all blocks before the test, no study block moved by leveling; all C1-C15 still pass; study history never changes the buffer | Code |
| C17 | **Runaway timer caught** *(added before code, issue #11, found in real use)* | The thing itself (learning depends on real times) | Longest single timer session on scripted event lists; page behavior when a session > 240 min | 100% of unit cases; finishing such a task asks for the real hours instead of saving the timer time (browser check) | Code + browser check |

### Test cases linked to criteria
| Test case file | Purpose | Criteria |
|---|---|---|
| `tests/scenarios.js` → `realistic_week` | My actual kind of week: 6 tasks, classes and a job | C1, C2, C4, C5, C6, C7, C12 |
| `tests/scenarios.js` → `light_week` | Few tasks, lots of time | C1, C2, C4, C7 |
| `tests/scenarios.js` → `overloaded_week` | More work than hours (must warn) | C2, C3 |
| `tests/scenarios.js` → `due_tomorrow` | Big task due very soon | C1, C2, C3 |
| `tests/scenarios.js` → `random_*` (50 seeded random weeks) | Stress test, many runs | C1, C2, C5, C6 |
| `tests/streak_cases.js` | Scripted check-off histories | C8 |
| `tests/braindumps.js` (3 dumps + answer keys) | Realistic brain dumps | C9 |
| `tests/learning_cases.js` (40 simulated students, 5 "no harm" students, explanation cases, timer cases) | Learned buffer vs fixed ×1.25; timer math | C13, C14, C15 |
| `tests/study_cases.js` | Study-for-a-test tasks alone and mixed with assignments; Alexa's physics example | C16 |
| Alexa's real logged tasks (week of Dec 5) | Real-use evidence | C13 (person, reported only) |

**About repeated runs:** the scheduler does not call an AI model at run time; it is deterministic. Variation therefore comes from inputs, so each criterion is checked across many scenarios (4 hand-written + 50 seeded random weeks) instead of rerunning one input.

## 6. Useful core and stretch goals

**Core:** sections 2.1, 2.3, 2.4, 2.5, 2.6 (add tasks → schedule blocks → check off → progress and streak).

**Stretch (kept visible, reported honestly):**
- S1. Rule-based brain dump parser (2.2). **Status: not achieved.** It passes on agent-written dumps (51/51) but failed both of Alexa's held-out dumps: 33% before the fix and 25% after (#5, #8). Each real dump showed new patterns. Drafts must still be reviewed before they become tasks, so failures are safe.
- S2. AI brain dump parsing with a language model. *Conflicts with boundary "no outside services"*; would need an API key and a data notice. Not attempted. **Open trade-off (from #8):** this is the likely fix for S1, but it costs privacy. Revising the boundary is Alexa's decision.
- S3. Learn from actual time: compare estimate vs actual and adjust the buffer. **Started 2026-12-05 (issue #9), chosen after the consult:** easy to use and explain, and it replaces the ×1.25 guess with measured, per-class data. See 2.7, C13, C14.
- S4. Google Calendar import/export.

## Revision log
| Date | Change | Caused by |
|---|---|---|
| 2026-11-29 | First version | Proposal README |
| 2026-11-29 | C6 clarified: a task whose whole padded time is under 25 min gets one block of exactly that length. Brain dump cases moved to `tests/braindumps.js`. The "10-min break" rule is reported as info (no standard). Made **before** any results. | Writing graders, issue #2 |
| 2026-11-29 | **Added C12 Even load.** v1 passed every criterion, but its realistic plan put ~4 h of 5 subjects on day 1 and ~1 h/day at the end. The criteria were missing balance. Added **after** seeing v1 results (Alexa's decision); v1 result kept and scored against C12 before any fix. | Issue #6, `results/*_scheduler-v1.md` |
| 2026-11-29 | C9 gets **held-out** checks: brain dumps written by Alexa, keys committed before running, scored separately; a dump seen during a fix is labeled "seen". S1 marked not achieved; S2 trade-off recorded. 80% standard unchanged. | Issues #5, #8; `results/*_heldout-braindump.md`, `results/*_heldout2-after-parser-v2.md` |
| 2026-11-29 | A1 now cites a checked source (Buehler, Griffin & Ross 1994) for the *direction* of the buffer; its *size* (×1.25) is still labeled an assumption. | Alexa's source check (README Sources) |
| 2026-11-29 | Implementation-intentions design choice now cites a checked source (Gollwitzer 1999). Noted gap: the research is about self-made plans, while the app assigns times, so the effect is uncertain (folded into C11). | Alexa's source check (README Sources) |
| 2026-12-05 | Added behavior 2.7 (learn real time per class), criteria C13 and C14, assumption A5, and new test cases. Standards committed **before** any code or results. | Consult with Ryan Li (project approved; Alexa chose stretch S3 as the depth feature), issue #9 |
| 2026-12-05 | 2.7 changed from typing the real time to a **Start/Pause/Stop timer**; added C15. Before any code. | Alexa's correction, issue #9 comment |
| 2026-12-05 | 2.7 learning rule changed from pure median to **median blended with the default** (default counts as 3 tasks; blend strength fixed before rerunning). C14 expected values recomputed for the new rule; **C13 standard unchanged**. | v1 failed C13's no-harm check (ratio 1.22 vs ≤ 1.15): with only 3 noisy tasks it chased noise. `results/2026-12-05_152633_learning-v1.md`; Alexa's choice, issue #9 |
| 2026-12-05 | Consult outcome recorded: Ryan Li first judged the project too simple ("just a scheduler"). Alexa argued that students lack any tool that tells them how long an assignment takes, and that psychology plus motivation make it more than scheduling. Approved. This is why S3 (learning real time, 2.7) became the depth feature. | Consult with Ryan Li; issue #9 |
| 2026-12-05 | Added behavior 2.8 (two kinds of tasks: assignment vs study for a test) and criterion C16, before any code. | Real use: "study for physics each day" got 30 h planned (2250 min) and a 1290-min warning; Alexa: studying is open-ended, so it needs daily blocks, not an estimate. Issue #10 |
| 2026-12-10 | Added C17 (runaway timer) and the rule that the Class box clears after adding a task, before code. Real-use results (3 timed tasks) recorded. | Alexa's real use Dec 5-10: ai lab timed 1279 min for a 3 h task (timer left on); a marketing task saved under "physics". Issue #11 |
