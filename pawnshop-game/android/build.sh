#!/bin/bash
# Bouwt zonder Android Studio de APK (zelf installeren) en de AAB (voor de Play Store).
# Nodig (Ubuntu): apt-get install apksigner zipalign default-jdk python3. De rest haalt onderdelen.py één keer op.
# KEYSTORE wijst naar je eigen sleutel; zonder sleutel wordt er een testsleutel gemaakt in build/.
set -euo pipefail
cd "$(dirname "$0")"
O=build/onderdelen; W=build/werk; JAR=$O/android16.jar
KEY=${KEYSTORE:-build/test.keystore}; PASS=${KEYSTORE_PASS:-android}
[ -f "$KEY" ] || { mkdir -p build; keytool -genkeypair -keystore "$KEY" -storepass "$PASS" -alias lommerd -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=De Lommerd"; }
python3 onderdelen.py $O
bash zalen.sh
rm -rf $W build/*.apk build/*.aab; mkdir -p $W/lib $W/res $W/gen $W/classes $W/dex
# bibliotheken uitpakken: code, manifest, plaatjes en teksten
CP=; MAN=; PKG=; PRO=(--pg-conf houden.pro)
for a in $O/aar/*; do
  n=$(basename "$a"); d=$W/lib/${n%.*}; mkdir "$d"
  if [[ $a == *.jar ]]; then cp "$a" "$d/classes.jar"; else unzip -qo "$a" -d "$d"; fi
  while read -r j; do CP+=:$j; done < <(find "$d" -name '*.jar' -not -name lint.jar)
  if [ -f "$d/AndroidManifest.xml" ] && [ -s "$d/R.txt" ]; then PKG+=:$(grep -o 'package="[^"]*"' "$d/AndroidManifest.xml" | cut -d'"' -f2); fi
  [ -f "$d/AndroidManifest.xml" ] && MAN+=:$d/AndroidManifest.xml
  [ -f "$d/proguard.txt" ] && PRO+=(--pg-conf "$d/proguard.txt")
  [ -n "$(find "$d/res" -type f 2>/dev/null | head -1)" ] && $O/aapt2 compile --dir "$d/res" -o "$W/res/${n%.*}.zip"
done
CP=${CP#:}
java -cp $O/manifestmerger.jar com.android.manifmerger.Merger --main AndroidManifest.xml --libs "${MAN#:}" --remove-tools-declarations --placeholder applicationId=com.paraclipper.lommerd --out $W/AndroidManifest.xml --log ERROR
$O/aapt2 compile --dir res -o $W/eigen.zip
$O/aapt2 link -I $JAR --manifest $W/AndroidManifest.xml -A ../web --java $W/gen --proguard $W/manifest.pro --extra-packages "${PKG#:}" --auto-add-overlay --min-sdk-version 24 --target-sdk-version 36 --no-version-vectors -o $W/raw.apk $(printf -- '-R %s ' $W/res/*.zip) -R $W/eigen.zip
javac -nowarn --release 11 -cp "$JAR:$CP" -d $W/classes MainActivity.java $(find $W/gen -name '*.java') 2>&1 | grep -v '^Note\|^warning\|JAVA_OPTIONS' || true
jar cf $W/app.jar -C $W/classes .
JDK=$(dirname "$(dirname "$(readlink -f "$(command -v javac)")")")  # de Java-basis zit niet in het Android-bestand
java -Xmx3g -cp $O/r8.jar com.android.tools.r8.R8 --release --min-api 24 --lib "$JDK" --lib $JAR --pg-conf $W/manifest.pro "${PRO[@]}" --output $W/dex $W/app.jar ${CP//:/ } 2>&1 | grep -v 'JAVA_OPTIONS\|^Info in\|EnclosingMethod\|JAVA_TOOL\|^Warning: Resource' || true
[ -f $W/dex/classes.dex ]
python3 controle.py $W/AndroidManifest.xml $W/dex/classes*.dex
# Play Store: dezelfde inhoud, anders ingepakt
$O/aapt2 convert --output-format proto -o $W/proto.apk $W/raw.apk
mkdir -p $W/basis/manifest; (cd $W/basis && unzip -qo ../proto.apk && mv AndroidManifest.xml manifest/ && mkdir dex && cp ../dex/classes*.dex dex/ && zip -q -r -0 ../basis.zip .)
java -jar $O/bundletool.jar build-bundle --modules=$W/basis.zip --output=build/pawnshop.aab 2>&1 | grep -v JAVA_ || true
jarsigner -keystore "$KEY" -storepass "$PASS" -sigalg SHA256withRSA -digestalg SHA-256 build/pawnshop.aab lommerd >/dev/null 2>&1
(cd $W/dex && zip -q ../raw.apk classes*.dex)
zipalign -f 4 $W/raw.apk build/lommerd.apk
apksigner sign --ks "$KEY" --ks-pass "pass:$PASS" build/lommerd.apk
rm $W/raw.apk
echo "Klaar: $PWD/build/lommerd.apk en pawnshop.aab"
