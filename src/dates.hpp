#pragma once
#include <cstdio>
#include <optional>
#include <string>

struct Date { int day, month, year; };

inline int days_in(int month, int year) {
    if (month == 2) return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0 ? 29 : 28;
    return month == 4 || month == 6 || month == 9 || month == 11 ? 30 : 31;
}

inline bool is_valid(const Date& d) {
    return d.year >= 1000 && d.year <= 9999 && d.month >= 1 && d.month <= 12 && d.day >= 1 && d.day <= days_in(d.month, d.year);
}

/** Liest 26.10.1995, 26/10/1995, 26-10-1995 oder 26101995. Kein Ergebnis bei einem Datum, das es nicht gibt. */
inline std::optional<Date> parse_date(const std::string& text) {
    Date d{};
    int end = -1;
    if (std::sscanf(text.c_str(), "%2d%*1[./-]%2d%*1[./-]%4d%n", &d.day, &d.month, &d.year, &end) != 3)
        if (end = -1; std::sscanf(text.c_str(), "%2d%2d%4d%n", &d.day, &d.month, &d.year, &end) != 3) return std::nullopt;
    if (end != static_cast<int>(text.size()) || !is_valid(d)) return std::nullopt;
    return d;
}

/** TTMMJJJJ */
inline std::string long_form(const Date& d) {
    char out[32];
    std::snprintf(out, sizeof out, "%02d%02d%04d", d.day, d.month, d.year);
    return out;
}

/** TTMMJJ */
inline std::string short_form(const Date& d) { return long_form(d).erase(4, 2); }
