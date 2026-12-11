# Result: browser check of the runaway-timer guard and class reset (issue #11)

- **Date:** 2026-12-10
- **Commit tested:** working tree on top of `902c894` (the #11 changes, committed right after)
- **Page:** `app/index.html` via `python3 -m http.server 8765 --directory app`, built-in browser, fresh localStorage
- **Inputs:** copied from Alexa's real case: "ai lab", class AI, estimate 3 h; timer started 1279 min ago and never stopped
- **Driver:** page buttons clicked by script; the prompt answered "3.5"

## Raw observations
1. After **Add task**, the Class box was empty (`""`).
2. Task list line: "your estimate 3h · planned 225 min · timed 1279 min ⚠️ timer may have been left on; you'll be asked for the real time when you finish · 0%"
3. ✓ Finished → prompt: "The timer for "ai lab" ran 21.3 hours in one go. Did you forget to stop it? How many hours did it really take? (leave empty to skip; it won't be used for learning)"
4. Answered 3.5 → history saved `{cls: "ai", estimate: 180, actual: 210}` (not 1279).

## Verdict
PASS (C17 page part). Unit part: see `results/2026-12-10_204416_c17-v1.md`.
