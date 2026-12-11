# Study Planner That Actually Gets Used

Project Lead: Alexa Blumenthal, alexa.b.blumenthal@vanderbilt.edu

A study planner that tells a student **when** to do each assignment, not just when it is due, **learns how long that student's work really takes, per class**, and makes finishing feel rewarding. AI 1010 final project, solo: Alexa Blumenthal.

**Latest tested version:** tag [`tested-2026-12-10`](../../tree/tested-2026-12-10) (commit `a06d01f`, full run: [result](results/2026-12-10_204517_final-2026-12-10.md), browser: [result](results/2026-12-10_browser-check-runaway-timer.md)) · [SPEC.md](SPEC.md) · [results/](results/) · [tests/](tests/) · [issues](../../issues?q=is%3Aissue)

## Start here: my most important decisions

| # | Decision | What I chose and why | Where it shows |
|---|---|---|---|
| 1 | **Write the tests before the scheduler, and don't let the builder edit them** | Standards can't be bent to fit results | [#2](../../issues/2), commit `5997572` (tests) comes before `0a04f8f` (scheduler), [CLAUDE.md](CLAUDE.md) |
| 2 | **Planning-fallacy buffer ×1.25, 4 h/day max, rule-based brain dump (no AI API)** | Chose these over ×1.5 / 6 h / sending text to an AI service. The AI option would send personal schedule text to an outside service | [Decision log #1](../../issues/1), SPEC assumptions A1, A3 |
| 3 | **v1 passed every test, but I rejected it** | Reading the real plan showed 4 h of 5 subjects on day 1 and ~1 h/day at the end. I added a balance criterion (C12), *admitting it came after seeing results*, and kept the v1 evidence | [#6](../../issues/6), SPEC revision log, commit `e32c217` |
| 4 | **Stopped the fix loop with C12 still failing** instead of lowering the standard | 27% → 68% → 77% balanced; 4 of the remaining failures are forced by deadlines | [#6 comment](../../issues/6) |
| 6 | **Didn't trust a 100% score, so I tested with my own brain dump** | Wrote my own messy dump and answer key; key committed before running. Result: 33%, so the stretch goal is recorded as not achieved | [#5](../../issues/5), [result](results/2026-11-29_120512_heldout-braindump.md) |
| 7 | **Corrected the agent's design: a Start/Pause/Stop timer instead of typing "how long did it take"** | Less effort and more accurate, because remembered durations are biased too, the same planning fallacy this feature measures | [#9 comment](../../issues/9), SPEC 2.7, C15 |
| 8 | **Learning v1 failed the "no harm" test, so I chose to blend learned data with the default** | Chose "blend gradually" over "wait for 5 tasks" or "record the fail". The blend strength was fixed *before* rerunning: no harm went from 1.22 ❌ to 1.10 ✅, students helped from 32/40 to 38/40 | [#9](../../issues/9), SPEC revision log |
| 9 | **Using my own app showed studying needs a different mode** | Real use on 12/5: "study for physics each day" got 2250 min planned (30 h × 1.25) and a 1290-min warning. Studying has no fixed length, so I split tasks into **assignments** (estimate + learned time) and **study for a test** (minutes every day until the test). I chose minutes per day, and that study time does **not** change the learned buffer. Added a "did you mean minutes?" guard. Test case expectation corrected once (it was impossible under the 4 h cap), recorded in the file | [#10](../../issues/10), SPEC 2.8, C16, [browser check](results/2026-12-05_browser-check-study-mode.md) |
| 10 | **My real data didn't match the textbook, and showed a gap the simulations couldn't** | 3 timed tasks: I *over*estimated 2 small ones (0.7×) and underestimated 1 (1.7×), so the planner moved my buffer from ×1.25 to ×1.0 and planned the next task shorter. I also left the timer on (21 h for a 3 h task), which would have corrupted the learning. I added a check that asks for the real time instead | [#11](../../issues/11), C17, [real-use result](results/2026-12-10_real-use-alexa.md) |
| 5 | **Browser test overruled passing unit tests** | Found 2 bugs (no break after a done block; plan reshuffled on reload) that break the "specific time" idea. Fixed and re-checked | [#7](../../issues/7), [browser result](results/2026-11-29_browser-check-issue7.md) |

**Consult (Ryan Li):** Ryan's first reaction was that the project was **too simple**, just a scheduler. I argued that students usually have **nothing that tells them how long an assignment will take**, that psychology (the planning fallacy) is central to that problem, and that the motivation features add a second layer. He agreed that this makes it complex enough and **approved** it. Following that discussion, I made time estimation the center of the project: the planner now **learns each student's real time per class** (stretch S3, [#9](../../issues/9)).

## The ambition

**What it makes possible:** A student types in assignments, or just dumps everything on their mind, and gets a realistic plan: each assignment's time is padded for underestimation and placed in specific work blocks before the deadline. Check-offs, progress bars and a streak make doing the work feel rewarding.

**For whom:** College students juggling several classes, clubs and jobs, who know *what* is due but not *when* they'll do it. I'm one of them.

**Why it matters:** Planners list deadlines and leave the hard part (estimating time and finding it) to the student. That's where procrastination starts.

**What made it a stretch:** realistic time estimates that **learn from each student's own timed work**, a schedule that fits around real commitments without overlaps or missed deadlines, turning messy notes into tasks, and using motivation psychology in a way that helps follow-through.

## The opportunity, and the expertise I bring

**AI:** AI coding agents (Claude Code) made it realistic for me to build and test a working app solo in a day. My job was the decisions, the standards and checking the evidence.

**My expertise:** I study Human and Organizational Development (how people make decisions and why they act or don't), did research on motivation and decision making at UCLA, have a background in behavioral economics, and took psychology in high school. Each design choice comes from that:
- **Planning fallacy** → estimates are padded, starting at ×1.25. The planner then **learns each student's own underestimation per class** from a built-in timer, and explains every number it uses.
- **Present bias** → big tasks become small blocks that start soon, not near the deadline.
- **Implementation intentions** → every block has an exact day and time, so the plan must stay stable (see #7).
- **Small wins, depletion, task-switching** → check-offs, progress bars and streaks, 25–60 min blocks, a daily cap, and (after #6) an even daily load.

## Try it

No install or account needed. You need Python 3, which macOS already has.
```bash
git clone https://github.com/vanderbilt-ai-studies/study-planner.git
```
```bash
cd study-planner && python3 -m http.server 8765 --directory app
```
Then open http://localhost:8765. You can also just double-click `app/index.html`.

1. Type a brain dump (one item per line, e.g. `bio lab report due thurs 3h`) → **Sort it into tasks** → fill in any blanks → **add**.
2. Or use **Add a task**. Pick **What kind?**: an **Assignment** gets an estimate in hours; **Study for a test** gets minutes per day, and the planner gives you that much study time every day until the test. Optionally open **My schedule & settings** to add classes or a job.
3. Give each task a **class**. In **Today**, press **▶ Start** when you begin, **⏸ Pause** for breaks, **⏹ Stop** when you're done. Check off blocks, or press **✓ Finished** on a task, to fill progress bars and build your streak.
4. Forgot to stop the timer? If one session runs over 4 hours, the task shows ⚠️, and finishing it asks for the real time instead of learning from the wrong number.
5. After 3 timed assignments, see **What the planner has learned about you**: each class gets its own buffer, with the reason in plain words.

Run the tests (macOS): `bash tests/run.sh mylabel` writes a result file to `results/`.

## How I evaluated it

Full criteria, standards and the seven evaluation questions are in [SPEC.md §5](SPEC.md#5-evaluation-answers-to-the-nov-19-seven-questions). Standards were committed before any results, except C12, which is labeled as added afterwards.

- **Baseline:** the "night-before" approach most students use today (`tests/baseline.js`): each task's work goes in the latest free time before its deadline. It gets the same padded hours, so the comparison isolates *when* work happens.
- **Graders:** code for C1–C10 and C12–C15 (`tests/check.js`); **40 simulated students** with hidden per-class underestimation for C13 (baseline = fixed ×1.25); a person-run browser procedure for the real page ([result](results/2026-11-29_browser-check-issue7.md)); a person for C11 (not yet done).
- **Many runs:** the scheduler is deterministic (no AI at run time), so variety comes from inputs: 4 hand-written weeks and 50 seeded random weeks (312 tasks).

### Results (latest: [final run](results/2026-12-10_204517_final-2026-12-10.md), commit `a06d01f`; C1–C12 unchanged since the Nov 29 runs)

| Criterion | Standard | Planner | Baseline (cramming) | |
|---|---|---|---|---|
| C1 Feasible (no overlaps, before deadline, in window) | 0 violations, 100% | 54/54 | 54/54 | ✅ |
| C2 Complete, or honest warning | 100% | 54/54 (21 tasks flagged) | 54/54 | ✅ |
| C3 Overload caught, no false alarms | 100% | 4/4 | 3/4 | ✅ |
| C4 Big tasks spread over ≥ 2 days | ≥ 90% and > baseline | 95.9% | 37.6% | ✅ |
| C5 Never over 4 h/day | 100% | 54/54 | 4/54 | ✅ |
| C6 Focus-sized blocks (25–60 min) | 100% | 54/54 | 0/54 | ✅ |
| C7 Starts early (median position of first block) | < 0.5 and < baseline | 0.290 | 0.942 | ✅ |
| C8 Streak and progress correct | 100% | 13/13 | — | ✅ |
| C9 Brain dump fields correct (dumps the agent wrote; keys confirmed by me on 12/11, after scoring) | ≥ 80% | 51/51 | — | ✅ *not trustworthy, see next row* |
| C9 held-out #1: **my own** brain dump (parser v1) | ≥ 80% | **4/12 (33%)** ([result](results/2026-11-29_120512_heldout-braindump.md)) | — | ❌ |
| C9 held-out #2: a **new** dump of mine, after the fix (parser v2) | ≥ 80% | **3/12 (25%)** ([result](results/2026-11-29_123027_heldout2-after-parser-v2.md)) | — | ❌ |
| C10 Scheduler speed | < 200 ms | ~0.1 ms | — | ✅ (person part not done) |
| C11 Actually motivating | person test | not measured | — | ⏳ open |
| **C12 Even daily load** *(added after v1)* | ≥ 90% of feasible weeks | **77.3%** | 1.9% | ❌ |
| **C13 Learns real time** (40 simulated students) | error ≤ 75% of fixed ×1.25, better for ≥ 80%, no harm ≤ 1.15 | error 15.6% vs 22.8% (0.68), better for **38/40**, no harm **1.10** | fixed ×1.25 | ✅ (v1 failed no-harm, see [#9](../../issues/9)) |
| C14 Explains its numbers | 100% | 8/8 | — | ✅ |
| C15 Timer accurate | 100% | 8/8 | — | ✅ |
| C16 Study mode | 100% | 7/7 study scenarios (13 tasks), 2/2 history cases | — | ✅ |
| C17 Runaway timer caught *(added from real use)* | 100% + browser check | 6/6, browser ✅ ([result](results/2026-12-10_browser-check-runaway-timer.md)) | — | ✅ |
| C13 real use (me, Dec 5–10) | reported, not graded (small n) | 3 timed tasks: 0.70×, 1.69×, 0.73× my estimate → buffer ×1.25 → **×1.0**. The next task (ai lab) was planned at 180 min and took about 195 (8% off; fixed ×1.25 would have been 15% off). n = 1 and that time is from memory, so it is not proof ([result](results/2026-12-10_real-use-alexa.md)) | fixed ×1.25 was off by 26–79% on the first 3 | 📋 reported |

### Verdict

**The core works and beats the way students plan today.** On every week tested, it produces a plan you could actually follow, and it warns instead of hiding work that doesn't fit. Compared with night-before cramming, it spreads big tasks over several days (96% vs 38%), keeps days under 4 hours (54/54 weeks vs 4/54), and starts work early (29% of the way to the deadline vs 94%).

**The learning feature works on simulated students** and in the real page ([browser result](results/2026-12-05_browser-check-learning.md)): it cut estimate error by about a third compared with the fixed 25% buffer and helped 38 of 40 simulated students. Blending with the default protects students whose estimates are already fine. **In my own real use (3 timed tasks), it adjusted as designed:** my buffer went from ×1.25 to ×1.0, because I overestimated two small tasks. On the next task it planned (ai lab), it was 8% off where the fixed buffer would have been 15% off. That is one task, timed from memory, from one person, so it shows the feature works, not that it makes my plans more accurate. Real use also caught a problem no simulation would: a timer left running for 21 hours.

**How I weighed criteria that pull apart:** balancing the load (C12) made work start a bit later (C7 went from 0.09 to 0.29). I chose balance, because a 4-hour, 5-subject day is what makes people abandon a plan. C7 still passes easily.

**What fails or remains uncertain:**
- **C12 fails** (77% vs 90%). Four of the failing weeks can't pass because of their deadlines, so my standard may be too strict for very front-loaded weeks. I didn't lower it ([#6](../../issues/6)).
- **The brain dump doesn't work reliably on real input.** It scored 100% on dumps the agent wrote, but only **33%** on a brain dump I wrote myself, with my answer key committed before the run. It misses numbered lists, two tasks on one line, typos like "todya", short forms like "tn", and "end of week." I fixed those general problems with no regressions ([#8](../../issues/8)), then wrote a **new** dump. It scored **25%**, because it brought new patterns: sentences separated by periods, "tmro", and one task spread over two days. The page makes you review every draft, so it fails safely, but this stretch goal is **not achieved**. Two lessons: a test written by the same agent that writes the code can't show the code works, and a rule-based parser patched after each failure only catches up with the last example. An AI model would likely parse better but would send what students type to an outside service. That privacy trade-off is recorded in SPEC (S2).
- **No evidence yet that it motivates anyone (C11),** or that it's faster than paper (C10, person part). That needs real use over several days.
- The ×1.25 *starting* buffer and 4 h cap are **assumptions**. The learned buffer replaces the ×1.25 for a student after 3 timed tasks.

## Iteration record
1. **v1** ([result](results/2026-11-29_115323_scheduler-v1.md)): passed all tests, but the plan was front-loaded → added C12 → v1 scored 27% ([result](results/2026-11-29_115543_v1-before-fix-C12.md)).
2. **v2** (least-loaded day): 68% ([result](results/2026-11-29_115553_v2-after-fix.md)). **v3** (leveling pass): 77%, no regressions ([result](results/2026-11-29_115634_v3-after-fix.md)). Stopped with an honest FAIL ([#6](../../issues/6)).
3. **Browser test** found 2 page bugs → fixed → retested before and after, plus a regression run ([#7](../../issues/7)).
4. **Brain dump:** held-out test of mine 33% → diagnosed 5 general causes → parser v2 (no regressions) → **new** held-out test of mine 25% → stopped per the stopping rule; stretch goal recorded as not achieved ([#5](../../issues/5), [#8](../../issues/8)).
5. **Learning (S3):** tests written first (C13–C15) → v1 passed C14/C15 but **failed C13's no-harm check** (1.22) → I chose to blend → v2 passes, no regressions ([v1](results/2026-12-05_152633_learning-v1.md) → [v2](results/2026-12-05_152812_learning-v2.md)). The browser test then found 2 more gaps: no way to finish a task early, and finished tasks still holding future time. Both fixed and re-checked ([#9](../../issues/9)).
6. **Study mode** (real use 12/5): "study physics" got 30 h planned → split tasks into assignments and study-for-a-test → C16 written first, one impossible test expectation corrected and recorded ([#10](../../issues/10)).
7. **Real use Dec 5–10:** 3 timed tasks moved my buffer to ×1.0; found a timer left on for 21 h and a class label that carried over → C17 written first → fixed and browser-checked ([#11](../../issues/11)).

## Limits and what's unfinished
- Stretch goals not done: AI brain-dump parsing (S2, deliberately not attempted, see boundary) and Google Calendar sync (S4). Learning from actual time (S3) **is built, tested on 40 simulated students, and used for real on 4 of my tasks** (too few to show it improves my accuracy).
- The timer is per task, not per block. If you forget to stop it, the planner catches it only when you finish the task (it asks for the real time); there is no reminder while it runs.
- My 3 real tasks were saved before the class-label fix, so one marketing task is labeled "physics" in my own data.
- Busy times can only be weekly repeats. One-off events aren't supported.
- Checked in Chromium (desktop width) only. Not checked on a phone or in Safari.
- Missed blocks get rescheduled automatically, but there's no "I'm behind" message yet.

## Data notice
Everything you type, **including your timer sessions and learned times**, is saved **only in your browser's localStorage on your device**. The page makes **no network requests**: no server, no AI service, no analytics. Clearing your browser data deletes your plan. If you run it with `python3 -m http.server`, that server runs on your own computer and only serves the files.

## Sources and credit
| Source | Why I used it | What I checked | Status |
|---|---|---|---|
| Planning fallacy: Buehler, Griffin & Ross (1994), *Exploring the "planning fallacy"*, J. Personality and Social Psychology; background: Kahneman & Tversky (1979) | Basis for padding estimates | **Checked by me (2026-11-29), abstract:** participants' "predictions of their completion times were too optimistic" for academic and nonacademic tasks. This confirms the direction (students underestimate), so padding is justified. **Missing:** the abstract doesn't give a size of error that maps to a correction factor, so ×1.25 stays an *assumption* (SPEC A1) | ✅ abstract checked; Kahneman & Tversky not re-checked |
| Present bias: Laibson (1997); O'Donoghue & Rabin (1999) | Why to start big tasks early | Became criterion C7, measured against the cramming baseline | Passage not yet re-checked |
| Implementation intentions: Gollwitzer (1999), *Implementation intentions: Strong effects of simple plans*, American Psychologist 54(7) ([PDF, Univ. of Konstanz](https://www.socmot.uni-konstanz.de/sites/default/files/99_Gollwitzer_Implementation_Intentions.pdf)) | Why blocks need fixed times | **Checked by me (2026-11-29), abstract:** "Goals or resolutions stand a better chance of being realized" when plans link a specific opportunity (when/where) to the intended action. Supports exact block times and keeping them stable (#7). **Gap I found:** in the research, people form *their own* plans. My app *assigns* the times, so whether an assigned block works like a self-made plan is unknown. That is part of the open motivation question (C11) | ✅ abstract checked |
| Progress principle: Amabile & Kramer (2011); task-switching costs: Rubinstein, Meyer & Evans (2001) | Check-offs and streaks; balanced days | C8 and C12 | Passage not yet re-checked |
| Test scenarios | Realistic student weeks | Written from my own kind of week (`realistic_week`) plus seeded random weeks | — |

No outside code libraries are used. The page is plain HTML and JavaScript.

## AI use note
- **Tools:** Claude Code (desktop app) running Claude Opus 5.5, on 2026-11-29, 2026-12-05 and 2026-12-10/11. Claude in Chrome was tried once to fix my saved data and could not open a local file; I used a one-line console fix instead (recorded in the real-use result).
- **What I asked it to do:** draft the README, SPEC and issues from my idea and answers; write the tests, baseline, scheduler, page and brain-dump parser; run tests; drive the page in a browser; and write result files.
- **What I decided:** the project idea, the target user, the buffer, daily cap and no-AI brain dump ([#1](../../issues/1)); rejecting the passing-but-front-loaded v1 and adding C12 ([#6](../../issues/6)); stopping with C12 failing instead of lowering it; after the consult, choosing the learning feature (S3), replacing the agent's "type the time" idea with a Start/Pause/Stop timer, and choosing to blend learned data with the default ([#9](../../issues/9)); after using the app myself, splitting studying from assignments and choosing minutes-per-day with no learning from study time ([#10](../../issues/10)); and fixing the problems my real use exposed ([#11](../../issues/11)).
- **What I kept or changed:** I kept the generated code after checking it against tests and in the browser. I corrected the brain-dump answer keys' label from "reviewed by me" to "review pending," because I hadn't reviewed them yet (commit `9752e36`). I reviewed all 17 rows on 12/11 and confirmed them with no changes ([#2](../../issues/2)). One study-mode test expectation was wrong (impossible under the 4 h cap); it was corrected openly with a comment in the test file, without changing the standard ([#10](../../issues/10)).
- **Validation record:** [tests/](tests/) and [results/](results/). Each result file names its inputs, the commit tested and the raw output.
