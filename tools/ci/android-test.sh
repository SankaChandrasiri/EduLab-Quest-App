#!/usr/bin/env bash
# Runs inside the Android emulator job: installs the test APK, waits for the self-test, saves logcat and screenshots.
set -u
out=test-results; mkdir -p $out
adb install -r -g EduLab-Quest-selftest.apk
adb logcat -c
adb shell am start -n lk.olapp.quest/.MainActivity
sleep 12; adb exec-out screencap -p > $out/android-launch.png
for i in $(seq 1 300); do
  adb logcat -d -s Capacitor/Console:* chromium:* > $out/android-logcat.txt
  grep -q 'SELFTEST DONE' $out/android-logcat.txt && break
  if ! adb shell pidof lk.olapp.quest >/dev/null; then echo 'SELFTEST FAIL the app closed during the test' >> $out/android-logcat.txt; break; fi
  [ $((i % 6)) = 0 ] && grep -o 'SELFTEST [A-Z]* .*' $out/android-logcat.txt | tail -1
  sleep 10
done
adb exec-out screencap -p > $out/android-progress.png
adb logcat -d > $out/android-logcat-full.txt
grep -o 'SELFTEST.*' $out/android-logcat.txt | tee $out/android-summary.txt
grep -q 'SELFTEST DONE pass=[1-9][0-9]* fail=0 errors=0' $out/android-logcat.txt
