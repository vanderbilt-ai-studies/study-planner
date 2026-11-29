# Result: browser check of the planner page (issue #7)

- **Date:** 2026-11-29 12:00 PST
- **Grader:** person-run procedure (agent driving the real page in the Claude desktop app's built-in browser, Chromium), state read from localStorage
- **Environment:** `python3 -m http.server 8765 --directory app`, page at http://localhost:8765
- **Inputs:** brain dump `bio lab report due thurs 3h` / `study for chem quiz wed ~2 hrs` (+ `email prof about extension` in the before run); today = Sun 2026-11-29 ~12:00

## Procedure
1. Clear localStorage, reload.
2. Type the brain dump → "Sort it into tasks" → add the drafts.
3. Check off today's first block.
4. Reload twice; record all block times.
5. Add task "Econ problem set", 3 h, due Tue 12/1 23:59 (forces a re-plan around the done block).

## Before: commit `afeb7d7`
- Steps 1–4: the brain dump gave 3 drafts (bio: due 12/3, 3 h; chem: due 12/2, 2 h; email: no date or estimate, so the user must fill these in, as intended). Check-off: streak 0 → **1-day**, bio progress → **24%**, cheer message shown. Data survived reload. ✅
- **Bug 1 ✗:** after reload, a new bio block was placed at **1:55–2:50 PM**, directly after the done 1:00–1:55 block (0-min break).
- **Bug 2 ✗:** the page re-planned on every load, so unchecked blocks could move.

## After: commit `43a4571`
Block times after the check-off, identical after **2 reloads** ✅:
```
11/29 1:00–1:55 PM DONE | 11/30 9:00–9:50 AM | 11/30 10:00–10:55 AM | 12/1 9:00–9:50 AM | 12/1 10:00–10:50 AM | 12/2 9:00–10:00 AM | 12/3 9:00–9:55 AM
```
After step 5 (re-plan), Sunday:
```
study for chem quiz 12:00–12:50 PM | bio lab report 1:00–1:55 PM DONE | Econ problem set 2:05–3:05 PM
```
Smallest same-day gap: **10 min** ✅. Streak still "🔥 1-day streak" ✅. No at-risk warnings.

## Not covered
Phone-width layout and Safari were not checked. Streak over multiple real days was checked only by unit tests (C8), not live.
