#pragma once
#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <stdexcept>
#include <string>
#include <thread>
#include "chudnovsky.hpp"

/** Einmal berechnete Dezimalstellen bleiben als Textdatei liegen, damit jede weitere Suche sofort beginnt. */
class DigitsStore {
public:
    explicit DigitsStore(std::filesystem::path file) : file_(std::move(file)) {}

    static std::filesystem::path default_file() {
        const auto from = [](const char* name) { const char* value = std::getenv(name); return std::string(value ? value : ""); };
        std::filesystem::path base = from("XDG_CACHE_HOME");
        if (base.empty()) base = from("LOCALAPPDATA");
        if (base.empty() && !from("HOME").empty()) base = std::filesystem::path(from("HOME")) / ".cache";
        if (base.empty()) base = std::filesystem::temp_directory_path();
        return base / "pi_finder" / "pi.txt";
    }

    std::size_t size() const {
        std::error_code missing;
        const auto bytes = std::filesystem::file_size(file_, missing);
        return missing ? 0 : static_cast<std::size_t>(bytes);
    }

    /** Sorgt dafür, dass mindestens `digits` Stellen vorliegen. */
    void ensure(std::size_t digits) const {
        if (size() >= digits) return;
        const std::string decimals = chudnovsky::decimals(digits, std::max(1u, std::thread::hardware_concurrency()));
        std::error_code ignored;
        std::filesystem::create_directories(file_.parent_path(), ignored);
        // erst vollständig schreiben, dann umbenennen: Ein Abbruch hinterlässt nie eine halbe Datei
        const std::filesystem::path draft = file_.string() + ".neu";
        {
            std::ofstream out(draft, std::ios::binary);
            out << decimals;
            if (!out.flush()) throw std::runtime_error("Datei kann nicht geschrieben werden: " + draft.string());
        }
        std::filesystem::rename(draft, file_);
    }

    std::ifstream open() const { return std::ifstream(file_, std::ios::binary); }
    const std::filesystem::path& file() const { return file_; }

private:
    std::filesystem::path file_;
};
