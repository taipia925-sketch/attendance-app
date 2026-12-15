#!/bin/bash
# Crea l'app Android di Attendance (Attendance.apk) a partire dall'index.html del progetto.
# Uso: bash tools/android/build.sh <cartella-di-lavoro>
# Serve: apt-get install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 (+ JDK con javac/keytool).
# La chiave di firma sta in android-key/ (ignorata da git): va conservata, altrimenti gli aggiornamenti
# dell'app richiedono di disinstallarla (e i dati salvati andrebbero persi).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"
W="${1:?indica una cartella di lavoro}"; mkdir -p "$W"; cd "$W"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar      # per le risorse (aapt)
# per compilare il Java con le API recenti (targetSdk 36): android-all 16 da Maven Central, es.
#   curl -o android-all-16.jar https://repo1.maven.org/maven2/org/robolectric/android-all/16-robolectric-13921718/android-all-16-robolectric-13921718.jar
# e poi: ANDROID_JAR_NEW=/percorso/android-all-16.jar bash tools/android/build.sh <cartella>
JAR_NEW="${ANDROID_JAR_NEW:-$JAR}"
KD="$REPO/android-key"; KS="$KD/attendance.jks"; KP="$KD/password.txt"
if [ ! -f "$KS" ]; then
  mkdir -p "$KD"; python3 -c "import secrets; print(secrets.token_urlsafe(24))" > "$KP"
  keytool -genkeypair -keystore "$KS" -alias attendance -keyalg RSA -keysize 2048 -validity 15000 \
    -storepass "$(cat "$KP")" -keypass "$(cat "$KP")" -dname "CN=Attendance, O=Attendance, C=IT" 2>/dev/null
fi
rm -rf apk && mkdir -p apk/classes apk/assets/www && cd apk
cp "$REPO/index.html" "$REPO/icon-192.png" "$REPO/icon-512.png" assets/www/
JOUT="$(javac -encoding UTF-8 -nowarn -source 8 -target 8 -cp "$JAR_NEW" -d classes $(find "$HERE/src" -name '*.java') 2>&1 | grep -v "JAVA_TOOL_OPTIONS" || true)"
if echo "$JOUT" | grep -q "error"; then echo "$JOUT"; echo "ERRORE DI COMPILAZIONE"; exit 1; fi
dalvik-exchange --dex --min-sdk-version=24 --output=classes.dex classes
aapt package -f -M "$HERE/AndroidManifest.xml" -S "$HERE/res" -A assets -I "$JAR" -F unsigned.apk
aapt add unsigned.apk classes.dex >/dev/null
zipalign -f -p 4 unsigned.apk aligned.apk
apksigner sign --ks "$KS" --ks-pass "file:$KP" --out Attendance.apk aligned.apk
apksigner verify Attendance.apk && echo "firma ok"
ls -la "$W/apk/Attendance.apk"

# Con PUBLISH_APK=1 il file e il suo numero di versione vanno nel sito (cartella app/): l'app li usa per «Verifica aggiornamenti».
if [ "${PUBLISH_APK:-0}" = "1" ]; then
  mkdir -p "$REPO/app"; cp "$W/apk/Attendance.apk" "$REPO/app/attendance.apk"
  python3 - "$HERE/AndroidManifest.xml" "$REPO/app" <<'PY'
import re,sys,json,hashlib,os
m=open(sys.argv[1]).read(); d=sys.argv[2]
code=int(re.search(r'android:versionCode="(\d+)"',m).group(1)); name=re.search(r'android:versionName="([^"]+)"',m).group(1)
b=open(os.path.join(d,'attendance.apk'),'rb').read()
json.dump({"versionCode":code,"versionName":name,"apk":"attendance.apk","size":len(b),"sha256":hashlib.sha256(b).hexdigest()},open(os.path.join(d,'version.json'),'w'),indent=1)
print("pubblicato app/version.json:",code,name)
PY
fi
