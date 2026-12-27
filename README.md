# 🧮 Pi Finder C++

[![CI](https://github.com/Castle-A/pi_finder_cpp/actions/workflows/ci.yml/badge.svg)](https://github.com/Castle-A/pi_finder_cpp/actions/workflows/ci.yml)

**Pi Finder C++** demonstriert die Verwendung von Mehrpräzisionsbibliotheken (MPFR/GMP) und schnellen Suchalgorithmen (KMP), um Dezimalstellen von π zu berechnen und darin nach Zahlenfolgen — z. B. einem Geburtsdatum im Format TTMMJJJJ — zu suchen.

Kurz: das Programm berechnet viele Dezimalstellen von π, sucht nach einer eingegebenen Ziffernfolge und gibt Position plus Kontext aus.

---

## 🚀 Funktionen
- Hochpräzise Berechnung von π mit MPFR/GMP  
- Schnelle Suche mittels Knuth–Morris–Pratt (KMP)  
- Ergebnisanzeige mit Position und Kontext (z. B. ...1234 [5678] 9012...)  
- Interaktive Konsolenoberfläche  
- Build und Tests für Linux und macOS via GitHub Actions (Windows über vcpkg, nicht in der CI getestet)  
- Automatische Tests mit bekannten Dezimalstellen von π (z. B. Feynman-Punkt an Position 762)

---

## ⚙️ Voraussetzungen
- CMake, ein C++-Compiler (g++, clang++)  
- Entwicklungs-Bibliotheken: libmpfr-dev, libgmp-dev (Linux)  
- Optional: vcpkg (Windows)

---

## 🔧 Lokale Kompilierung

### Linux / macOS (Ubuntu Beispiel)
```bash
sudo apt-get update
sudo apt-get install -y cmake build-essential pkg-config libmpfr-dev libgmp-dev
cmake -B build -S .
cmake --build build --config Release
./build/pi_finder
```

Unter macOS: `brew install cmake pkgconf mpfr gmp`, danach dieselben `cmake`-Befehle.

### Tests
```bash
ctest --test-dir build --output-on-failure
```

### Windows (vcpkg)
```powershell
vcpkg install mpfr gmp
cmake -B build -S . -DCMAKE_TOOLCHAIN_FILE="C:\vcpkg\scripts\buildsystems\vcpkg.cmake"
cmake --build build --config Release
.\build\Release\pi_finder.exe
```

---

## 🧩 Beispiel (Programmstart)
```
$ ./build/pi_finder
👋 Hallo!
π (Pi) hat unendliche und nicht periodische Dezimalstellen...
Wähle: 1) Ziffernfolge  2) Geburtsdatum
→ Gib dein Datum im Format 26101995 ein

✅ Die Geburtsdatum-Sequenz "26101995" erscheint an Position 15 480 der Dezimalstellen von π (nach dem 3.).
Kontext:
...4679 [26101995] 5852...
```

Hinweis: Geburtsdatum im Format TTMMJJJJ (z. B. 26101995); Trennzeichen wie in 26/10/1995 werden ignoriert.

---

## 🧠 Lehrziele
- Einsatz von Mehrpräzisionsarithmetik (MPFR/GMP)  
- Implementierung und Nutzung effizienter Suchalgorithmen (KMP)  
- Demonstration von Build- und Test-Automatisierung (CI)

---

## 🔑 Lizenz
MIT License — siehe LICENSE-Datei im Repository.

Viel Erfolg beim Ausprobieren und Erweitern!