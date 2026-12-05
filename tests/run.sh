#!/bin/bash
# Runs all graders against the current app code and writes a result file.
# Usage: bash tests/run.sh [label]
cd "$(dirname "$0")/.." || exit 1
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
LABEL="${1:-run}"
STAMP=$(date +%Y-%m-%d_%H%M%S)
COMMIT=$(git rev-parse --short HEAD)
DIRTY=$(git status --porcelain -- app tests | grep -q . && echo " (with uncommitted changes in app/ or tests/)")
mkdir -p results
OUTFILE="results/${STAMP}_${LABEL}.md"

APP_FILES=""
for f in app/scheduler.js app/progress.js app/braindump.js app/learning.js; do [ -f "$f" ] && APP_FILES="$APP_FILES $f"; done
TEST_FILES="tests/scenarios.js tests/baseline.js tests/streak_cases.js tests/braindumps.js tests/braindump_heldout.js tests/learning_cases.js tests/study_cases.js"

RAW=$($JSC $TEST_FILES $APP_FILES tests/check.js 2>&1)

{
  echo "# Result: $LABEL"
  echo
  echo "- **Date:** $(date '+%Y-%m-%d %H:%M:%S %Z')"
  echo "- **Commit tested:** \`$COMMIT\`$DIRTY"
  echo "- **Solution files loaded:**${APP_FILES:- (none)}"
  echo "- **Inputs:** $TEST_FILES (54 scheduler scenarios, $(grep -c 'name: "' tests/streak_cases.js) streak/progress cases, 3 brain dumps)"
  echo "- **Grader:** tests/check.js run with macOS JavaScriptCore (\`jsc\`)"
  echo "- **Command:** \`bash tests/run.sh $LABEL\`"
  echo
  echo "## Raw output"
  echo '```'
  echo "$RAW"
  echo '```'
} > "$OUTFILE"

echo "$RAW"
echo
echo "Saved: $OUTFILE"
