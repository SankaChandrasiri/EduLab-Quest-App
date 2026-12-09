#!/usr/bin/env bash
# Runs on macOS: boots an iPhone simulator, installs the test build, waits for the self-test, saves the log and screenshots.
set -u
out=test-results; mkdir -p $out
app=$(find ios/App/build -name 'App.app' -path '*iphonesimulator*' | head -1)
dev=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];print(next(x['udid'] for k in sorted(d,reverse=True) if 'iOS' in k for x in d[k] if 'iPhone' in x['name']))")
xcrun simctl boot "$dev"; xcrun simctl bootstatus "$dev" -b
xcrun simctl install "$dev" "$app"
xcrun simctl launch --console-pty "$dev" lk.olapp.quest > $out/ios-console.txt 2>&1 &
sleep 20; xcrun simctl io "$dev" screenshot $out/ios-launch.png
for i in $(seq 1 180); do grep -q 'SELFTEST DONE' $out/ios-console.txt && break; sleep 10; done
xcrun simctl io "$dev" screenshot $out/ios-progress.png
grep -o 'SELFTEST.*' $out/ios-console.txt | tee $out/ios-summary.txt
grep -q 'SELFTEST DONE pass=[1-9][0-9]* fail=0 errors=0' $out/ios-console.txt
