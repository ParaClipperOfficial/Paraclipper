#!/bin/bash
# Bouwt de APK zonder Android Studio.
# Nodig (Ubuntu): apt-get install aapt apksigner zipalign dalvik-exchange libandroid-23-java
# KEYSTORE wijst naar je eigen sleutel; zonder sleutel wordt er een testsleutel gemaakt in build/.
set -euo pipefail
cd "$(dirname "$0")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
KEY=${KEYSTORE:-build/test.keystore}; PASS=${KEYSTORE_PASS:-android}
mkdir -p build; rm -rf build/classes build/*.apk build/classes.dex; mkdir build/classes
[ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass "$PASS" -alias lommerd -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=De Lommerd"
javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -d build/classes MainActivity.java
dalvik-exchange --dex --output=build/classes.dex build/classes
aapt package -f -M AndroidManifest.xml -S res -A ../web -I "$JAR" -F build/raw.apk
(cd build && aapt add raw.apk classes.dex)
zipalign -f 4 build/raw.apk build/lommerd.apk
apksigner sign --ks "$KEY" --ks-pass "pass:$PASS" build/lommerd.apk
rm build/raw.apk
echo "Klaar: $PWD/build/lommerd.apk"
