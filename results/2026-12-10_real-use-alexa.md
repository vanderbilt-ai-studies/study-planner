# Result: Alexa's real use, Dec 5-10 (C13 real use, reported not graded)

- **Date read:** 2026-12-10
- **Source:** three screenshots of Alexa's own planner in Chrome (Tasks list and "What the planner has learned about you"). Her data stays in her browser; these numbers were copied by hand from the screenshots.
- **App version she used:** study-mode version (commit `0bf95d4`), before the #11 fixes
- **Standard (pre-registered in SPEC):** "reported, not graded (small n)"

## Raw data
Finished assignments that saved a real time (history, oldest first):
| Task | Class saved | Estimate (min) | Timer (min) | Actual ÷ estimate | Error of fixed ×1.25 plan |
|---|---|---|---|---|---|
| concept map | physics | 30 | 21 | 0.70 | 79% (planned 40) |
| marketing assignment | physics *(wrong label, see #11)* | 90 | 152 | 1.69 | 26% (planned 115) |
| marketing assignment | (none) | 60 | 44 | 0.73 | 70% (planned 75) |

Other tasks shown:
- concept map (due 12/6), orginize mid terms: finished by checking blocks, not timed, so no real time was saved.
- clean room: added as a study task, finished.
- physics test (study, 30 min/day): "studied 1244 min", 75% of blocks done. Most likely the **timer was left on** (study time is not used for learning).
- ai lab (3 h, class AI): "timed 1279 min", 53%, not finished. Also most likely **left on**. Planned at 180 min, because the learned buffer is ×1.0.
- Streak: 3 days.

Learned buffer after these 3: median of last 3 ratios = 0.73. Blended: (3 × 0.73 + 3 × 1.25) ÷ 6 = 0.99 → clamped to **×1.0** (source "all classes": not enough tasks in any one class).

## What this shows
1. **Learning ran on real data.** After 3 timed tasks, the planner switched from ×1.25 to ×1.0, and the next real task (ai lab) was planned at 180 min instead of 225.
2. **My estimates were not one-way optimistic.** I overestimated 2 small tasks (about 0.7×) and underestimated 1 larger one (1.7×). The fixed ×1.25 buffer was off by 26-79%. With n = 3 this can't show whether learning improves accuracy for me: the learned buffer only applies to tasks after these 3, and none has been finished and timed yet.
3. **Two real-use problems** the simulations could not show: a timer left running (21 h for a 3 h task) would have been saved as real time and distorted the learned buffer, and the Class box kept "physics" for a marketing task. Both fixed in #11 (C17).

## Not covered
- Real-use accuracy comparison (needs more timed tasks after the 3rd).
- C11 (motivation): a 3-day streak is shown, but nothing was measured against a no-app week.

## Update, 2026-12-10 evening: ai lab finished (4th task)
- The timer had been left on (1279 min), so it was **not** used. Alexa said it took "slightly more" than her 3 h estimate; the agent entered **195 min** for that (her recollection, rounded by the agent, *not* timer-measured). Entered with a one-line console fix because the copy of the page she had open could not edit it.
- ai lab was the **first real task planned with the learned buffer** (×1.0 → 180 min).
  - learned plan 180 vs actual 195: off by **8%**
  - fixed ×1.25 plan would have been 225: off by **15%**
- n = 1, and the actual is approximate, so this is an encouraging example, **not** evidence that learning is better for me.
- History now has 4 tasks (ratios 0.70, 1.69, 0.73, 1.08), median 0.91, blended buffer **×1.05** (screenshot shows "×1.05: your last 4 tasks across all classes took about 0.91× your estimate").
