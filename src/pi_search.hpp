#pragma once
#include <algorithm>
#include <cmath>
#include <cstddef>
#include <istream>
#include <string>
#include <vector>
#include "kmp.hpp"

/** Fundstelle in den Dezimalstellen von π: Position (ab 1 gezählt) und einige Ziffern davor und danach. */
struct Result { bool found = false; std::size_t pos = 0; std::string before, mid, after; };

constexpr std::size_t CONTEXT = 9;

/** Sucht `digits` in den ersten `limit` Zeichen eines Datenstroms, Block für Block. */
inline Result find_in_stream(std::istream& in, const std::string& digits, std::size_t limit) {
    if (digits.empty()) return {};
    KMP kmp(digits);
    std::vector<char> block(1 << 20);
    std::string recent;  // Ende des vorigen Blocks, für die Ziffern vor dem Treffer
    std::size_t read = 0;
    while (read < limit) {
        in.read(block.data(), static_cast<std::streamsize>(std::min(block.size(), limit - read)));
        const auto count = static_cast<std::size_t>(in.gcount());
        if (count == 0) break;
        for (std::size_t i = 0; i < count; ++i) {
            if (!kmp.feed(block[i])) continue;
            recent.append(block.data(), i + 1);
            const std::size_t start = recent.size() - digits.size();
            const std::size_t from = start > CONTEXT ? start - CONTEXT : 0;
            std::string after(block.data() + i + 1, std::min(CONTEXT, count - i - 1));
            if (after.size() < CONTEXT) {
                std::string rest(CONTEXT - after.size(), '\0');
                in.read(&rest[0], static_cast<std::streamsize>(rest.size()));
                after.append(rest, 0, static_cast<std::size_t>(in.gcount()));
            }
            return {true, read + i + 2 - digits.size(), recent.substr(from, start - from), digits, after};
        }
        recent.append(block.data(), count);
        recent.erase(0, recent.size() - std::min(recent.size(), digits.size() + CONTEXT));
        read += count;
    }
    return {};
}

/** Wahrscheinlichkeit, eine Folge aus `length` Ziffern in `digits` Stellen zu finden, wenn π sich wie Zufall verhält. */
inline double chance(std::size_t length, std::size_t digits) {
    if (length == 0 || digits < length) return 0;
    const double places = static_cast<double>(digits - length + 1);
    return -std::expm1(places * std::log1p(-std::pow(10.0, -static_cast<double>(length))));
}
