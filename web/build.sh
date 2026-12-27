#!/usr/bin/env bash
# Baut die Rechnung als WebAssembly: web/pi.js und web/pi.wasm. Braucht Emscripten, curl und m4.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
work=${WORK_DIR:-$root/build-web}
archive=gmp_6.3.0+dfsg.orig.tar.xz
sum=bd2966e6d277f79328e894a5a9f3ba3fbf2ed2be81def5f48623e30c23fb1572

mkdir -p "$work" && cd "$work"
if [ ! -f gmp/lib/libgmp.a ]; then
  [ -f "$archive" ] || curl -fsSL -o "$archive" "https://archive.ubuntu.com/ubuntu/pool/main/g/gmp/$archive"
  echo "$sum  $archive" | sha256sum -c -
  rm -rf source && mkdir source && tar xf "$archive" -C source --strip-components=1
  # Ubuntu entfernt die Dokumentation aus dem Archiv, configure erwartet sie trotzdem
  mkdir -p source/doc && printf 'all install:\n' >source/doc/Makefile.in
  # im Browser gibt es keinen Assembler: GMP rechnet dort mit reinem C
  (cd source && CC_FOR_BUILD=gcc emconfigure ./configure --host=none --disable-assembly --disable-shared --prefix="$work/gmp" CFLAGS=-O3 >configure.log &&
    emmake make -j"$(nproc)" >make.log 2>&1 && make install >install.log 2>&1)
fi
em++ "$root/src/web.cpp" -std=c++17 -O3 -I"$work/gmp/include" "$work/gmp/lib/libgmp.a" -o "$root/web/pi.js" \
  -sMODULARIZE=1 -sEXPORT_NAME=createPi -sENVIRONMENT=worker,node -sALLOW_MEMORY_GROWTH=1 \
  -sEXPORTED_RUNTIME_METHODS=ccall,UTF8ToString
ls -l "$root/web/pi.js" "$root/web/pi.wasm"
