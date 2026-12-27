#pragma once
#include <cstddef>
#include <cstring>
#include <string>
#include <utility>
#include <gmp.h>
#ifndef __EMSCRIPTEN__
#include <future>
#endif

/**
 * π nach der Reihe der Brüder Chudnovsky (1988), ausgewertet mit binärer Aufspaltung:
 *
 *   1/π = 12 · Σ (-1)^k (6k)! (13591409 + 545140134 k) / ((3k)! (k!)³ 640320^(3k + 3/2))
 *
 * Jedes Glied liefert gut 14 Dezimalstellen. GMP übernimmt nur die Arithmetik mit großen ganzen Zahlen.
 */
namespace chudnovsky {

/** Große ganze Zahl von GMP, die sich selbst aufräumt. */
struct Big {
    mpz_t v;
    Big() { mpz_init(v); }
    ~Big() { mpz_clear(v); }
    Big(Big&& other) noexcept { mpz_init(v); mpz_swap(v, other.v); }
    Big& operator=(Big&& other) noexcept { mpz_swap(v, other.v); return *this; }
    Big(const Big&) = delete;
    Big& operator=(const Big&) = delete;
};

struct Part { Big p, q, t; };

constexpr double DIGITS_PER_TERM = 14.181647462725477;

/** Ein einzelnes Glied der Reihe. */
inline Part term(unsigned long k) {
    Part r;
    if (k == 0) {
        mpz_set_ui(r.p.v, 1);
        mpz_set_ui(r.q.v, 1);
    } else {
        mpz_set_ui(r.p.v, 6 * k - 5);
        mpz_mul_ui(r.p.v, r.p.v, 2 * k - 1);
        mpz_mul_ui(r.p.v, r.p.v, 6 * k - 1);
        // k³ · 640320³ / 24, in Faktoren, die auch in 32 Bit passen
        mpz_set_ui(r.q.v, k);
        mpz_mul_ui(r.q.v, r.q.v, k);
        mpz_mul_ui(r.q.v, r.q.v, k);
        mpz_mul_ui(r.q.v, r.q.v, 640320);
        mpz_mul_ui(r.q.v, r.q.v, 640320);
        mpz_mul_ui(r.q.v, r.q.v, 26680);
    }
    mpz_set_ui(r.t.v, 545140134);
    mpz_mul_ui(r.t.v, r.t.v, k);
    mpz_add_ui(r.t.v, r.t.v, 13591409);
    mpz_mul(r.t.v, r.t.v, r.p.v);
    if (k % 2 == 1) mpz_neg(r.t.v, r.t.v);
    return r;
}

/** Glieder [from, to) zu einem Bruch zusammengefasst. `threads`: so viele Kerne dürfen mitrechnen. */
inline Part split(unsigned long from, unsigned long to, unsigned threads, bool need_p = true) {
    if (to - from == 1) return term(from);
    const unsigned long middle = from + (to - from) / 2;
    Part left, right;
#ifndef __EMSCRIPTEN__
    if (threads > 1) {
        auto other = std::async(std::launch::async, split, from, middle, threads / 2, true);
        right = split(middle, to, threads - threads / 2, need_p);
        left = other.get();
    } else
#endif
    {
        left = split(from, middle, 1);
        right = split(middle, to, 1, need_p);
    }
    // t = q_rechts · t_links + p_links · t_rechts
    mpz_mul(left.t.v, left.t.v, right.q.v);
    mpz_mul(right.t.v, right.t.v, left.p.v);
    mpz_add(left.t.v, left.t.v, right.t.v);
    mpz_set_ui(right.t.v, 0);
    mpz_mul(left.q.v, left.q.v, right.q.v);
    if (need_p) mpz_mul(left.p.v, left.p.v, right.p.v);
    return left;
}

/** Die Abschnitte der Rechnung, in dieser Reihenfolge. */
enum class Stage { series, root, division, text };

/** Die ersten `digits` Dezimalstellen von π, ohne "3." davor. `begin` erfährt, welcher Abschnitt gerade anfängt. */
inline std::string decimals(std::size_t digits, unsigned threads = 1, void (*begin)(Stage) = [](Stage) {}) {
    // Reserveziffern: Die letzten Stellen sind ungenau und werden abgeschnitten.
    const unsigned long total = static_cast<unsigned long>(digits) + 20;
    const auto terms = static_cast<unsigned long>(total / DIGITS_PER_TERM) + 2;
    begin(Stage::series);
    Part sum = split(0, terms, threads, false);
    { Big empty; mpz_swap(sum.p.v, empty.v); }

    // π · 10^total = 426880 · √(10005 · 10^(2·total)) · q / t
    begin(Stage::root);
    Big pi;
    mpz_ui_pow_ui(pi.v, 10, 2 * total);
    mpz_mul_ui(pi.v, pi.v, 10005);
    mpz_sqrt(pi.v, pi.v);
    begin(Stage::division);
    mpz_mul_ui(pi.v, pi.v, 426880);
    mpz_mul(pi.v, pi.v, sum.q.v);
    { Big empty; mpz_swap(sum.q.v, empty.v); }
    mpz_tdiv_q(pi.v, pi.v, sum.t.v);
    { Big empty; mpz_swap(sum.t.v, empty.v); }

    begin(Stage::text);
    std::string text(mpz_sizeinbase(pi.v, 10) + 2, '\0');
    mpz_get_str(&text[0], 10, pi.v);
    text.resize(std::strlen(text.c_str()));
    text.erase(0, 1);
    text.resize(digits);
    return text;
}

}  // namespace chudnovsky
