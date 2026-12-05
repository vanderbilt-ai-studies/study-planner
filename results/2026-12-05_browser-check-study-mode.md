# Result: browser check of study mode (issue #10)

- **Date:** 2026-12-05, ~4 pm Central (Saturday)
- **Commit tested:** working tree on top of `717a9f6` (study-mode changes, committed right after this check)
- **Page:** `app/index.html` served by `python3 -m http.server 8765 --directory app`, built-in browser, localStorage cleared before each part
- **Inputs:** Alexa's real brain dump from 12/5, shortened: `do ai lab today` / `study for physics by weds` / `orginize room today`; default settings (9:00-22:00, 240 min/day, ×1.25)
- **Driver:** scripted clicks and field values through the page's own buttons (JavaScript in the page), plus a screenshot

## Raw observations

1. **Brain dump drafts.** "study for physics" came up as kind **study**, 30 min/day, due Wed 12/9 23:59. "do ai lab" and "orginize room" came up as **assignment** with an empty hrs box.
2. **Real-use example.** Added AI lab (3 h) and physics (30 min/day). Blocks per day:
   - do ai lab: Sat 12/5 225 min
   - study for physics: Sun 30, Mon 30, Tue 30, Wed 30
   - warning: "study for physics: 30 min of daily study could not fit (those days are full)". Saturday's 240-min cap is used by the AI lab (225 min).
   - Before the fix, the same day planned **2250 min** for physics and warned about 1290 min.
3. **Hours guard.** Typed 30 in the hours box for an assignment. The page asked: "That's 30 HOURS for "physics notecards". Did you mean 30 minutes? OK = 30 minutes · Cancel = keep 30 hours". OK → stored estimate 30 min.
4. **No double booking after check-off.** Study task (30 min/day, due in 3 days) → today 1 block of 30 min. Checked it off, then added another task (forces re-plan). Today now has the 30-min checked physics block + a 20-min email block; **no second physics block today**. Physics days: Sat (done), Sun, Mon, Tue, 30 min each. Task not marked complete; history stays empty (study is not learned from).
5. **Labels.** Choosing "Study for a test" changes the field to "Minutes per day", default 30. The task list shows "📚 study 30 min every day until the test" and "study time is not used for learning (no estimate to compare)".

## Verdict
PASS for the page behavior in 2.8. Code criteria: see `results/2026-12-05_155123_study-v1-with-page.md` (C16 PASS; C1-C15 unchanged; C12 and C9-heldout-2 still fail as before).

## Not covered
Alexa has not used it on her own data yet. Her saved plan still has the old 30-hour physics task: she needs to **remove** it and add it again as "Study for a test".
