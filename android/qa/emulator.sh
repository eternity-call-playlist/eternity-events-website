#!/usr/bin/env bash
# Run from android/ on a fresh Ubuntu GitHub Actions runner, after assemblePreview.
set -euo pipefail

apk=dist/Eternity-Events-Preview.apk
[[ -s "$apk" ]] || { echo "Missing $apk" >&2; exit 1; }
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
: "${sdk:?Android SDK is required}"
export ANDROID_HOME="$sdk"
export PATH="$sdk/cmdline-tools/latest/bin:$sdk/platform-tools:$sdk/emulator:$PATH"
export ANDROID_SERIAL=emulator-5554
tmp=$(mktemp -d "${RUNNER_TEMP:-/tmp}/ee-avd-XXXXXX")
export ANDROID_AVD_HOME="$tmp"
mkdir -p shots
pid=""
cleanup() {
  local result=$?
  trap - EXIT
  if [[ -n "$pid" ]]; then
    if ((result != 0)); then
      tail -n 50 "$tmp/emulator.log" || true
      timeout 10 adb logcat -d -t 250 AndroidRuntime:E ActivityManager:E '*:S' || true
    fi
    timeout 10 adb emu kill >/dev/null 2>&1 || true
    kill "$pid" 2>/dev/null || true
    wait "$pid" 2>/dev/null || true
  fi
  rm -rf -- "$tmp"
  exit "$result"
}
trap cleanup EXIT
[[ -c /dev/kvm ]] || { echo 'Runner has no KVM device' >&2; exit 1; }
if [[ ! -r /dev/kvm || ! -w /dev/kvm ]]; then
  # Only adjust the ephemeral runner's device, never a developer machine.
  [[ "${GITHUB_ACTIONS:-}" == true && "${RUNNER_ENVIRONMENT:-github-hosted}" == github-hosted ]]
  if command -v setfacl >/dev/null; then
    sudo setfacl -m "u:$(id -u):rw" /dev/kvm
  else
    sudo chgrp "$(id -g)" /dev/kvm
    sudo chmod g+rw /dev/kvm
  fi
fi

image='system-images;android-35;default;x86_64'
# Runners already have SDK licences. Some SDK mirrors only list the Google APIs image.
if ! sdkmanager --install 'emulator' "$image"; then
  image='system-images;android-35;google_apis;x86_64'
  sdkmanager --install 'emulator' "$image"
fi
echo "Emulator image $image"
echo no | avdmanager create avd --force --name ee35 --package "$image" --device pixel_6
adb start-server
emulator -avd ee35 -port 5554 -accel on -cores 2 -memory 2048 \
  -no-window -no-audio -no-snapshot -no-boot-anim -no-metrics -gpu swiftshader \
  >"$tmp/emulator.log" 2>&1 &
pid=$!
deadline=$((SECONDS + 240))
until [[ "$(timeout 5 adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)" == 1 ]]; do
  if ! kill -0 "$pid" 2>/dev/null || ((SECONDS > deadline)); then
    echo 'Android emulator did not finish booting' >&2
    exit 1
  fi
  sleep 2
done
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell wm size 1080x1920
adb shell wm density 400
for key in window_animation_scale transition_animation_scale animator_duration_scale; do
  adb shell settings put global "$key" 0
done
adb shell settings put secure show_ime_with_hard_keyboard 0
adb shell wm size
adb shell wm density
adb install -r -t "$apk"
python3 -u qa/test_app.py
