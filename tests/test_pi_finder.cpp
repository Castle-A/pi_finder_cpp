#include <iostream>
#include <string>
#include "../src/kmp.hpp"
#include "../src/pi_search.hpp"
#include "../src/util.hpp"

static int failures = 0;

template <typename A, typename B>
static void expect_eq(const char* what, const A& actual, const B& expected){
    if (actual == expected) return;
    ++failures;
    std::cerr << "FEHLER: " << what << ": erhalten " << actual << ", erwartet " << expected << "\n";
}

int main(){
    // Bekannte Dezimalstellen von π; die letzte Stelle darf nicht gerundet sein (…1415|9 -> 1415)
    expect_eq("50 Stellen", pi_decimals(50), std::string("14159265358979323846264338327950288419716939937510"));
    expect_eq("4 Stellen ohne Rundung", pi_decimals(4), std::string("1415"));
    expect_eq("Anzahl der Stellen", pi_decimals(100000).size(), std::size_t(100000));

    // Feynman-Punkt: sechs Neunen ab Position 762
    const Result feynman = find_in_pi("999999", 1000);
    expect_eq("Feynman-Punkt gefunden", feynman.found, true);
    expect_eq("Feynman-Punkt Position", feynman.pos, std::size_t(762));
    expect_eq("Kontext davor", feynman.before.substr(feynman.before.size() - 4), std::string("1134"));
    expect_eq("Kontext danach", feynman.after.substr(0, 4), std::string("8372"));

    expect_eq("Treffer am Anfang", find_in_pi("14159", 1000).pos, std::size_t(1));
    expect_eq("zu kurzer Bereich", find_in_pi("999999", 700).found, false);
    expect_eq("leere Suche", find_in_pi("", 1000).found, false);

    expect_eq("KMP mit Wiederholung", KMP("aabaaa").search_first("aabaabaaa"), 3LL);
    expect_eq("KMP ohne Treffer", KMP("abc").search_first("ababab"), -1LL);

    expect_eq("nur Ziffern", util::only_digits("01/02/2000"), std::string("01022000"));
    expect_eq("Tausender", util::nice_int(1234567), std::string("1 234 567"));

    if (failures == 0) std::cout << "Alle Tests bestanden.\n";
    return failures == 0 ? 0 : 1;
}
