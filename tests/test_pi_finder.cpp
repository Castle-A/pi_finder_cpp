#include <cmath>
#include <filesystem>
#include <iostream>
#include <sstream>
#include <string>
#include <mpfr.h>
#include "../src/chudnovsky.hpp"
#include "../src/cli.hpp"
#include "../src/digits_store.hpp"
#include "../src/pi_search.hpp"

static int failures = 0;

template <typename A, typename B>
static void expect_eq(const char* what, const A& actual, const B& expected) {
    if (actual == expected) return;
    ++failures;
    std::cerr << "FEHLER: " << what << ": erhalten " << actual << ", erwartet " << expected << "\n";
}

/** Unabhängige Vergleichswerte aus der Bibliothek MPFR. */
static std::string mpfr_decimals(std::size_t digits) {
    mpfr_t pi;
    mpfr_init2(pi, static_cast<mpfr_prec_t>(static_cast<double>(digits + 30) * 3.3219280948873626) + 64);
    mpfr_const_pi(pi, MPFR_RNDN);
    mpfr_exp_t exponent = 0;
    char* text = mpfr_get_str(nullptr, &exponent, 10, digits + 20, pi, MPFR_RNDN);
    const std::string result(text + 1, digits);
    mpfr_free_str(text);
    mpfr_clear(pi);
    return result;
}

static Result find(const std::string& digits, const std::string& text, std::size_t limit) {
    std::istringstream in(text);
    return find_in_stream(in, digits, limit);
}

static bool rejects(const std::vector<std::string>& args) {
    try {
        parse_options(args);
        return false;
    } catch (const UsageError&) {
        return true;
    }
}

int main() {
    const std::string pi = chudnovsky::decimals(1'000'000, 4);
    expect_eq("erste Stellen", pi.substr(0, 50), std::string("14159265358979323846264338327950288419716939937510"));
    expect_eq("eine Million Stellen wie MPFR", pi == mpfr_decimals(1'000'000), true);
    for (std::size_t n : {1, 4, 14, 15, 99, 1000}) expect_eq("Stellen nie gerundet", chudnovsky::decimals(n), pi.substr(0, n));

    // Feynman-Punkt: sechs Neunen ab Position 762
    const Result feynman = find("999999", pi, 1000);
    expect_eq("Feynman-Punkt", feynman.pos, std::size_t(762));
    expect_eq("Kontext davor", feynman.before, pi.substr(752, 9));
    expect_eq("Kontext danach", feynman.after, pi.substr(767, 9));
    expect_eq("Treffer am Anfang", find("14159", pi, 1000).pos, std::size_t(1));
    expect_eq("Datum", find("26101995", pi, 100'000).pos, std::size_t(15'480));
    expect_eq("Grenze wird eingehalten", find("999999", pi, 766).found, false);
    expect_eq("leere Suche", find("", pi, 1000).found, false);

    // Treffer genau auf der Grenze zwischen zwei Blöcken zu 1 MiB
    std::string zeros(3 << 20, '0');
    zeros.replace((1 << 20) - 3, 6, "123456");
    const Result border = find("123456", zeros, zeros.size());
    expect_eq("Blockgrenze", border.pos, std::size_t((1 << 20) - 2));
    expect_eq("Blockgrenze davor", border.before, std::string("000000000"));

    expect_eq("KMP mit Wiederholung", KMP("aabaaa").search_first("aabaabaaa"), 3LL);
    expect_eq("KMP ohne Treffer", KMP("abc").search_first("ababab"), -1LL);

    expect_eq("Chance bei 8 Ziffern", std::abs(chance(8, 10'000'000) - 0.0952) < 0.0001, true);
    expect_eq("Chance bei 6 Ziffern", chance(6, 10'000'000) > 0.9999, true);

    expect_eq("Datum mit Punkten", long_form(*parse_date("26.10.1995")), std::string("26101995"));
    expect_eq("Datum mit einer Ziffer", long_form(*parse_date("1/2/2000")), std::string("01022000"));
    expect_eq("Kurzform", short_form(*parse_date("26101995")), std::string("261095"));
    for (const char* wrong : {"29.02.1900", "31.04.2000", "26.10.95", "26.10.1995x", "26.13.1995", "", "abc"})
        expect_eq(wrong, parse_date(wrong).has_value(), false);
    expect_eq("Schalttag", parse_date("29.02.2000").has_value(), true);

    expect_eq("Stellen aus der Kommandozeile", parse_options({"--folge", "42", "--stellen", "5000"}).digits, std::size_t(5000));
    expect_eq("unbekannte Option", rejects({"--foo"}), true);
    expect_eq("fehlender Wert", rejects({"--datum"}), true);
    expect_eq("negative Anzahl", rejects({"--stellen", "-5"}), true);
    expect_eq("Datum und Folge", rejects({"--datum", "26.10.1995", "--folge", "1"}), true);

    const auto folder = std::filesystem::temp_directory_path() / "pi_finder_test";
    std::filesystem::remove_all(folder);
    const DigitsStore store(folder / "pi.txt");
    store.ensure(5000);
    store.ensure(1000);
    expect_eq("Datei bleibt so lang wie nötig", store.size(), std::size_t(5000));
    std::filesystem::remove_all(folder);

    expect_eq("Tausender", util::nice_int(1234567), std::string("1.234.567"));
    expect_eq("Prozent", util::percent(0.0951), std::string("9,5 %"));

    if (failures == 0) std::cout << "Alle Tests bestanden.\n";
    return failures == 0 ? 0 : 1;
}
