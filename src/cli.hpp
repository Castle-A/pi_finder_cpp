#pragma once
#include <optional>
#include <stdexcept>
#include <string>
#include <vector>
#include "dates.hpp"
#include "util.hpp"

struct Options {
    std::optional<Date> date;
    std::string sequence;
    std::size_t digits = 10'000'000;
    std::string file;
    bool help = false;
};

struct UsageError : std::runtime_error { using std::runtime_error::runtime_error; };

inline const char* const USAGE =
    "Pi Finder: Wo steht dein Geburtsdatum in den Dezimalstellen von π?\n\n"
    "  pi_finder                       fragt nach einem Datum\n"
    "  pi_finder --datum 26.10.1995    sucht TTMMJJJJ und TTMMJJ\n"
    "  pi_finder --folge 999999        sucht eine beliebige Ziffernfolge\n\n"
    "Optionen\n"
    "  --stellen N    so viele Dezimalstellen durchsuchen (Standard: 10000000)\n"
    "  --datei PFAD   Datei für die berechneten Stellen\n"
    "  --hilfe        diese Hilfe\n\n"
    "Rückgabewert: 0 gefunden, 1 nicht gefunden, 2 falsche Eingabe.\n";

constexpr std::size_t MIN_DIGITS = 1'000;
constexpr std::size_t MAX_DIGITS = 1'000'000'000;

inline Date date_or_throw(const std::string& text) {
    if (const auto date = parse_date(text)) return *date;
    throw UsageError("Kein gültiges Datum: \"" + text + "\". Beispiel: 26.10.1995");
}

inline Options parse_options(const std::vector<std::string>& args) {
    Options o;
    for (std::size_t i = 0; i < args.size(); ++i) {
        const std::string& name = args[i];
        if (name == "--hilfe" || name == "--help" || name == "-h") { o.help = true; continue; }
        if (name != "--datum" && name != "--folge" && name != "--stellen" && name != "--datei") throw UsageError("Unbekannte Option: " + name);
        if (++i == args.size()) throw UsageError("Nach " + name + " fehlt ein Wert.");
        const std::string& value = args[i];
        if (name == "--datum") {
            o.date = date_or_throw(value);
        } else if (name == "--folge") {
            if (!util::only_digits(value)) throw UsageError("Eine Folge besteht nur aus Ziffern: \"" + value + "\"");
            o.sequence = value;
        } else if (name == "--datei") {
            o.file = value;
        } else {
            if (!util::only_digits(value) || value.size() > 10) throw UsageError("Keine gültige Anzahl: \"" + value + "\"");
            o.digits = static_cast<std::size_t>(std::stoull(value));
            if (o.digits < MIN_DIGITS || o.digits > MAX_DIGITS)
                throw UsageError("Möglich sind " + util::nice_int(MIN_DIGITS) + " bis " + util::nice_int(MAX_DIGITS) + " Stellen.");
        }
    }
    if (o.date && !o.sequence.empty()) throw UsageError("Entweder --datum oder --folge, nicht beides.");
    return o;
}
