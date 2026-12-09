#!/usr/bin/env bash
# Makes the bundled web files of a native test build run the self-test on launch. Never used for store builds.
# Usage: test-build.sh <folder with index.html> [sample|all]
set -e
f="$1/index.html"; mode="${2:-sample}"
grep -q QUEST_SELFTEST "$f" || sed -i.bak "s#<script src=\"selftest.js\"></script>#<script>window.QUEST_SELFTEST='$mode'</script><script src=\"selftest.js\"></script>#" "$f"
rm -f "$f.bak"; grep -c QUEST_SELFTEST "$f"
