#!/usr/bin/env bash
# SYSTEM — Standalone Offline Android APK Build & Verification Pipeline
# Generates native Android directory via Expo Prebuild (with SQLCipher enabled)
# and compiles a self-contained offline APK using Gradle (:app:assembleRelease).

set -euo pipefail

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

echo "============================================================"
echo " [SYSTEM] Step 1/4: Running Offline SQLite & Engine Tests..."
echo "============================================================"
node --test tests/system.test.ts

echo "============================================================"
echo " [SYSTEM] Step 2/4: Running Strict TypeScript Verification..."
echo "============================================================"
./node_modules/.bin/tsc -p tsconfig.json --noEmit

echo "============================================================"
echo " [SYSTEM] Step 3/4: Checking Native Android Prebuild..."
echo "============================================================"
if [ ! -d "android" ]; then
  echo " -> Generating native Android directory via 'npx expo prebuild --platform android'..."
  npx expo prebuild --platform android
fi

echo "============================================================"
echo " [SYSTEM] Step 4/4: Building Standalone Offline Android APK..."
echo "============================================================"
if [ -d "android" ] && [ -f "android/gradlew" ]; then
  cd android
  ./gradlew assembleRelease
  echo " -> APK built at: android/app/build/outputs/apk/release/app-release.apk"
else
  echo " -> Run 'npx expo prebuild --platform android' once Android SDK is connected to compile APK."
fi
