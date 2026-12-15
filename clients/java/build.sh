#!/bin/sh
set -eu
cd "$(dirname "$0")"

version=2.13.2
digest=dd0ce1b55a3ed2080cb70f9c655850cda86c206862310009dcb5e5c95265a5e0
mkdir -p build
if [ ! -f build/gson.jar ]; then
    curl --fail --silent --show-error --max-time 60 \
        "https://repo.maven.apache.org/maven2/com/google/code/gson/gson/$version/gson-$version.jar" \
        --output build/gson.jar
fi
echo "$digest  build/gson.jar" | shasum -a 256 -c -
javac --release 17 -encoding UTF-8 -cp build/gson.jar -d build Cryptanio.java Health.java CryptanioTest.java
