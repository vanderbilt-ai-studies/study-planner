# Instructions for AI agents working on this repo

- `SPEC.md` is the source of truth. Read it before any change. If evidence suggests the spec is wrong, propose a change in an issue; do not silently work around it.
- Work only on what an open GitHub issue asks for. Each commit message says what changed and references or closes the issue (`Closes #N`).
- **Do not edit `tests/` while working on the solution (`app/`).** Tests and standards are changed only through an issue labeled `evaluation`, with the reason recorded. Never weaken a standard to make a test pass.
- No network calls, analytics, or outside services in `app/` (SPEC boundary). Data stays in `localStorage`.
- Keep the scheduler logic in `app/scheduler.js` as plain JavaScript with no DOM access, so it runs both in the browser and under `jsc` for tests.
- Run tests with: `bash tests/run.sh` (writes a result file to `results/`). Every result file must list its inputs, the commit it ran against, and raw output.
- Record a blocked or failed run as blocked or failed, never as a pass.
