#include <cstddef>
#include <string>
#include <emscripten/emscripten.h>
#include "chudnovsky.hpp"
#include "kmp.hpp"

/** Schnittstelle für die Webseite: dieselbe Berechnung und dieselbe Suche, als WebAssembly im Browser. */
static std::string decimals;

/** Meldet der Seite den Abschnitt, während die Rechnung noch läuft. In Node hört niemand zu. */
static void tell(chudnovsky::Stage stage) {
    EM_ASM({ if (typeof postMessage === "function") postMessage(({ stage: $0 })); }, static_cast<int>(stage));
}

extern "C" {

EMSCRIPTEN_KEEPALIVE void pi_compute(int digits) { decimals = chudnovsky::decimals(static_cast<std::size_t>(digits), 1, tell); }

EMSCRIPTEN_KEEPALIVE const char* pi_digits() { return decimals.c_str(); }

/** Position ab 1 gezählt, 0 ohne Treffer. */
EMSCRIPTEN_KEEPALIVE int pi_find(const char* digits) { return static_cast<int>(KMP(digits).search_first(decimals) + 1); }
}
