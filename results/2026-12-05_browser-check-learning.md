# Result: browser check of timer + learning (issue #9)

- **Date:** 2026-12-05 15:30 CST
- **Grader:** person-run procedure. The agent drove the real page in the Claude desktop app's built-in browser (Chromium) and read state from localStorage.
- **Environment:** `python3 -m http.server 8765 --directory app`, page at http://localhost:8765, Sat 2026-12-05 ~15:30
- **Important:** to avoid waiting hours, timer sessions for the 3 practice tasks were **backdated** by writing start/stop events into localStorage (96, 100 and 90 min for 1-hour estimates). Everything else used the real buttons. This checks the page's wiring, **not** real student behavior. Real use is still pending (C13 person part).

## Run 1: commit `a09f399`
1. Added "Bio reading 1" (class Bio, 1 h). The task showed "×1.25: default starting buffer". ✅
2. **▶ Start** → the row switched to "⏱ 0 min ⏸ Pause ⏹ Stop" ✅. **⏸ Pause** → back to ▶ Start; stored events `start, pause` ✅.
3. **Gap found:** the task had a block today and one tomorrow. Only today's block can be checked, so **you couldn't finish a task early** and its time could never be learned. → Added a **✓ Finished** button.
4. With ✓ Finished, after 3 backdated bio tasks, a new "Bio lab report" (2 h) showed **×1.43: your last 3 bio tasks took about 1.6× your estimate; blended with the ×1.25 start**, planned **175 min** (not 150). "Econ problem set" correctly fell back: "across all classes ... not enough econ tasks timed yet". ✅
5. **Bug found:** ✓ Finished marked the task's *future* blocks as done, so they still took up time (Sunday showed 3.7 h of finished tasks).

## Run 2 (after fix): commit `b0a35f9`
Fresh storage. Same 3 backdated bio tasks, finished with the ✓ Finished button, then added "Bio lab report" (Bio, 2 h):
```
blocks left:  Bio lab report 12/5 3:30 PM | 12/6 9:00 AM | 12/7 9:00 AM   (60 + 60 + 55 = 175 min)
history:      Bio reading 1 60->96 | Bio reading 2 60->100 | Bio reading 3 60->90
streak:       🔥 1-day streak
learned panel: bio · 3 timed tasks · ×1.43 ...
```
Finished tasks' leftover blocks are removed ✅; the learned buffer is applied ✅; the streak counts the finishes ✅.

## Not covered
- A real (non-backdated) multi-hour timer session; a timer left running across a reload (logic covered by C15 cases, not live)
- The typed-hours fallback prompt (browser prompt dialogs not exercised)
- Phone width, Safari
