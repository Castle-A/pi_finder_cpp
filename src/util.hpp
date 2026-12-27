#pragma once
#include <cstddef>
#include <cstdio>
#include <string>

namespace util {
inline bool only_digits(const std::string& s) { return !s.empty() && s.find_first_not_of("0123456789") == std::string::npos; }

inline std::string trim(const std::string& s) {
    const std::size_t a = s.find_first_not_of(" \t\n\r");
    return a == std::string::npos ? "" : s.substr(a, s.find_last_not_of(" \t\n\r") - a + 1);
}

/** 1234567 -> 1.234.567 */
inline std::string nice_int(std::size_t n) {
    std::string s = std::to_string(n);
    for (int i = static_cast<int>(s.size()) - 3; i > 0; i -= 3) s.insert(static_cast<std::size_t>(i), 1, '.');
    return s;
}

/** 0.0951 -> "9,5 %" */
inline std::string percent(double share) {
    if (share > 0.999) return "über 99,9 %";
    char out[32];
    std::snprintf(out, sizeof out, share < 0.01 ? "%.2f %%" : "%.1f %%", share * 100);
    std::string s = out;
    if (const auto dot = s.find('.'); dot != std::string::npos) s[dot] = ',';
    return s;
}
}  // namespace util
