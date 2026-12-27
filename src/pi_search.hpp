#pragma once
#include <algorithm>
#include <cstddef>
#include <string>
#include <mpfr.h>
#include "kmp.hpp"

/** Fundstelle in den Dezimalstellen von π: Position (ab 1 gezählt) und bis zu 20 Ziffern davor und danach. */
struct Result { bool found; std::size_t pos; std::string before, mid, after; };

/** Die ersten `ndigits` Dezimalstellen von π, ohne "3." davor. */
inline std::string pi_decimals(std::size_t ndigits){
    // Reserveziffern: Die letzten Stellen sind gerundet und werden abgeschnitten.
    const std::size_t guard = 20;
    const std::size_t total = ndigits + 1 + guard;
    const double LOG2_10 = 3.3219280948873626;

    mpfr_t pi;
    mpfr_init2(pi, (mpfr_prec_t)((double)total * LOG2_10) + 64);
    mpfr_const_pi(pi, MPFR_RNDN);
    mpfr_exp_t exp10 = 0;
    char* str = mpfr_get_str(nullptr, &exp10, 10, total, pi, MPFR_RNDN);
    std::string mantissa(str ? str : "");
    if (str) mpfr_free_str(str);
    mpfr_clear(pi);
    return mantissa.size() > ndigits ? mantissa.substr(1, ndigits) : std::string();
}

/** Sucht `digits` in den ersten `nd` Dezimalstellen von π. */
inline Result find_in_pi(const std::string& digits, std::size_t nd){
    if (digits.empty()) return {false, 0, {}, {}, {}};
    const std::string dec = pi_decimals(nd);
    const long long found = KMP(digits).search_first(dec);
    if (found < 0) return {false, 0, {}, {}, {}};

    const std::size_t idx = (std::size_t)found;
    const std::size_t start = idx >= 20 ? idx - 20 : 0;
    return {true, idx + 1, dec.substr(start, idx - start), digits, dec.substr(idx + digits.size(), 20)};
}
