#!/usr/bin/env bash
# Makes the bundled web files of a native TEST build run the self-test on launch, and lets that build
# print console logs even when it is a release build. Never used for store builds.
# Usage: test-build.sh <folder with index.html> [sample|all]
set -e
f="$1/index.html"; mode="${2:-sample}"; cfg="$1/../capacitor.config.json"
grep -q QUEST_SELFTEST "$f" || sed -i.bak "s#<script src=\"selftest.js\"></script>#<script>window.QUEST_SELFTEST='$mode'</script><script src=\"selftest.js\"></script>#" "$f"
rm -f "$f.bak"; grep -c QUEST_SELFTEST "$f"
if [ -f "$cfg" ]; then python3 - "$cfg" <<'PY'
import json, sys
p = sys.argv[1]; c = json.load(open(p)); c['loggingBehavior'] = 'production'; json.dump(c, open(p, 'w'), indent=2)
print('console logging on in', p)
PY
fi
