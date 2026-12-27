#pragma once
#include <cstddef>
#include <string>
#include <utility>
#include <vector>

/**
 * Suche nach Knuth, Morris und Pratt. Jede Ziffer wird genau einmal gelesen, es gibt kein Zurückspringen:
 * So lässt sich auch eine Datei durchsuchen, die nicht in den Speicher passt.
 */
class KMP {
public:
    explicit KMP(std::string pattern) : pattern_(std::move(pattern)), border_(pattern_.size(), 0) {
        std::size_t length = 0;
        for (std::size_t i = 1; i < pattern_.size(); ++i) {
            while (length > 0 && pattern_[i] != pattern_[length]) length = border_[length - 1];
            if (pattern_[i] == pattern_[length]) ++length;
            border_[i] = length;
        }
    }

    /** Liest das nächste Zeichen. `true`, sobald damit ein Treffer endet. */
    bool feed(char next) {
        if (pattern_.empty()) return false;
        if (matched_ == pattern_.size()) matched_ = border_[matched_ - 1];
        while (matched_ > 0 && next != pattern_[matched_]) matched_ = border_[matched_ - 1];
        if (next == pattern_[matched_]) ++matched_;
        return matched_ == pattern_.size();
    }

    /** Index des ersten Treffers im Text, sonst -1. */
    long long search_first(const std::string& text) {
        matched_ = 0;
        for (std::size_t i = 0; i < text.size(); ++i)
            if (feed(text[i])) return static_cast<long long>(i + 1 - pattern_.size());
        return -1;
    }

private:
    std::string pattern_;
    std::vector<std::size_t> border_;
    std::size_t matched_ = 0;
};
