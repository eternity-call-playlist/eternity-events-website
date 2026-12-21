#!/usr/bin/env bash
set -euo pipefail
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:?Android SDK not set}}"
BT="$SDK/build-tools/35.0.0"
PLATFORM="$SDK/platforms/android-35/android.jar"
mkdir -p out/classes out/dex
"$BT/aapt2" link -o out/unsigned.apk -I "$PLATFORM" --manifest app/AndroidManifest.xml -A app/assets
javac -encoding UTF-8 -source 8 -target 8 -classpath "$PLATFORM" -d out/classes app/src/com/eternityevents/ads/MainActivity.java
"$BT/d8" --min-api 23 --lib "$PLATFORM" --output out/dex $(find out/classes -name '*.class')
(cd out/dex && zip -q -j ../unsigned.apk classes.dex)
"$BT/zipalign" -f 4 out/unsigned.apk out/aligned.apk
keytool -genkeypair -keystore out/debug.jks -storepass android -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 365 -dname "CN=Android Debug,O=Android,C=US" -noprompt
"$BT/apksigner" sign --ks out/debug.jks --ks-pass pass:android --key-pass pass:android --out out/Eternity-Events-Ads-Android-Test.apk out/aligned.apk
"$BT/apksigner" verify --verbose out/Eternity-Events-Ads-Android-Test.apk
"$BT/aapt2" dump badging out/Eternity-Events-Ads-Android-Test.apk
